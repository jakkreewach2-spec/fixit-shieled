const http = require("http");
const crypto = require("crypto");

let server = null;
let bridgeState = {
  running: false,
  port: 0,
  token: "",
  url: "",
  pcIp: "",
  hasWifi: false,
  hasEthernet: false,
  pairedDevice: null,
  checkedFiles: [],
  lastAdbIpReport: ""
};

let eventCallbacks = {
  onPaired: null,
  onFileChecked: null,
  onAdbIpReported: null,
  onChecklistUpdated: null
};

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function parseAndroidFromUa(ua) {
  const s = String(ua || "");
  const verMatch = s.match(/Android\s+([0-9.]+)/i);
  const modelMatch = s.match(/Android\s+[0-9.]+;\s*([^)]+?)(?:\s+Build\/|\))/i);
  const isMobile = /Android|Mobile|iPhone|iPad/i.test(s);
  let brandModel = modelMatch ? modelMatch[1].trim() : "";
  if (brandModel === "K") brandModel = "Android Phone (Privacy UA)";
  return {
    os: verMatch ? `Android ${verMatch[1]}` : (isMobile ? "Mobile Browser" : "Browser"),
    model: brandModel || (isMobile ? "มือถือ Android" : "อุปกรณ์ผ่านเบราว์เซอร์")
  };
}

function readJsonBody(req, maxBytes = 65536) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        req.destroy();
        reject(new Error("Payload too large"));
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch (_) {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(body);
}

function buildCompanionHtml(token, pcIp) {
  const safeTok = escapeHtml(token);
  const safeIp = escapeHtml(pcIp || "PC");
  return `<!doctype html>
<html lang="th">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Fixit Shield Pro — เชื่อมต่อผ่าน Wi-Fi/LAN (ไม่ต้องเปิด Debug)</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#060c1a;color:#e5eefc;padding:14px}
  .card{background:#0f1930;border:1px solid #24385f;border-radius:16px;padding:14px;margin-bottom:12px}
  h1{margin:0 0 4px;font-size:18px;color:#7dd3fc}
  h2{margin:0 0 8px;font-size:14px;color:#6ee7b7}
  p{margin:4px 0;font-size:12px;color:#cbd5e1;line-height:1.5}
  .badge{display:inline-block;padding:3px 9px;border-radius:999px;background:#064e3b;color:#a7f3d0;font-size:11px;font-weight:700}
  input,button{width:100%;padding:10px 12px;border-radius:12px;font-size:13px;border:1px solid #2c4575;background:#080e1c;color:#fff;margin-top:8px}
  button{background:linear-gradient(90deg,#0284c7,#059669);border:none;font-weight:700;cursor:pointer}
  button.sec{background:#1e293b;border:1px solid #334155}
  .ok{color:#6ee7b7;font-size:12px;margin-top:8px}
  .err{color:#fda4af;font-size:12px;margin-top:8px}
  .item{background:#080e1c;border:1px solid #1e2e4d;border-radius:10px;padding:8px 10px;margin-top:6px;font-size:12px}
</style>
</head>
<body>
  <div class="card">
    <span class="badge">FixitShieldPro-WiFi • สแกน QR เชื่อมต่ออัตโนมัติ</span>
    <h1>Fixit Shield Pro V2.9</h1>
    <p>คอมพิวเตอร์ PC: <strong>${safeIp}</strong> • ใช้งานผ่าน Wi-Fi/LAN วงเดียวกันได้แม้คอมไม่มีการ์ด Wi-Fi และแม้เครื่องติดล็อกรายเดือน</p>
    <div id="pairStatus" class="ok">กำลังยืนยันการเชื่อมต่อและส่งข้อมูลเครื่องเข้าคอมพิวเตอร์...</div>
    <button id="retryPairBtn" type="button" class="sec" style="display:none">↻ ลองเชื่อมต่อใหม่อีกครั้ง</button>
    <div id="devInfoBox" class="item" style="display:none;color:#cbd5e1;margin-top:8px"></div>
  </div>

  <div class="card">
    <h2>1) ตรวจความเสี่ยงไฟล์ APK (ไม่ต้องเปิด Debug)</h2>
    <p>เลือกไฟล์ APK หรือไฟล์ต้องสงสัยในเครื่องเพื่อส่ง <strong>ชื่อ/นามสกุล/ขนาดไฟล์</strong> ให้ Fixit Shield Pro บน PC ตรวจความเสี่ยง (ไม่อัปโหลดไฟล์จริงออกจากเครื่อง)</p>
    <input id="apkFileInput" type="file" multiple />
    <button id="checkFileBtn" type="button">ตรวจไฟล์ต้องสงสัย &amp; ส่งผลเข้าคอม</button>
    <div id="fileResult"></div>
  </div>

  <div class="card">
    <h2>2) ลบไวรัสโฆษณาบนเครื่องติดล็อกรายเดือน (Safe Mode)</h2>
    <p>ไม่ต้องปลดล็อกค่างวด/MDM — ทำตามทีละข้อเพื่อลบแอพโฆษณาเด้ง ไฟฉาย/Cleaner ปลอม และ Push Adware ออกจากเครื่องลูกค้า</p>
    <div id="brandBtns" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">
      <button type="button" class="sec" style="width:auto;padding:6px 10px;font-size:11px;margin:0" data-b="samsung">Samsung</button>
      <button type="button" class="sec" style="width:auto;padding:6px 10px;font-size:11px;margin:0" data-b="oppo">OPPO/realme</button>
      <button type="button" class="sec" style="width:auto;padding:6px 10px;font-size:11px;margin:0" data-b="vivo">vivo/iQOO</button>
      <button type="button" class="sec" style="width:auto;padding:6px 10px;font-size:11px;margin:0" data-b="xiaomi">Xiaomi/Redmi</button>
      <button type="button" class="sec" style="width:auto;padding:6px 10px;font-size:11px;margin:0" data-b="honor">HONOR/Infinix</button>
    </div>
    <div id="brandTip" class="item" style="color:#a7f3d0;margin-top:8px">เข้า Safe Mode: กดปุ่มเปิดเครื่องค้าง → แตะค้างที่ 'ปิดเครื่อง' → เลือก 'โหมดปลอดภัย (Safe Mode)'</div>
    <div id="safeSteps" style="margin-top:8px"></div>
    <div id="safeCount" class="ok">ทำแล้ว 0/6 ขั้นตอน (ซิงค์เข้าคอมอัตโนมัติ)</div>
  </div>

  <div class="card">
    <h2>3) ส่ง IP:Port ของ Wireless Debugging เข้า PC อัตโนมัติ</h2>
    <p>หากเครื่องยังเปิด Wireless Debugging ได้ ให้กรอก <strong>IP:Port</strong> (เช่น 192.168.1.50:41234) เพื่อส่งเข้าช่องเชื่อมต่อบน PC ทันที</p>
    <input id="adbIpInput" type="text" placeholder="เช่น 192.168.1.50:41234" />
    <button id="sendAdbIpBtn" type="button" class="sec">ส่ง IP:Port ไปที่คอมพิวเตอร์</button>
    <div id="adbIpStatus"></div>
  </div>

<script>
const TOKEN = "${safeTok}";
async function postJson(path, body) {
  const r = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(Object.assign({ token: TOKEN }, body || {}))
  });
  return await r.json();
}
async function pairNow() {
  try {
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const res = await postJson("/api/pair", {
      screen: screen.width + "x" + screen.height,
      lang: navigator.language || "th",
      cores: navigator.hardwareConcurrency || 0,
      memoryGb: navigator.deviceMemory || 0,
      networkType: conn && conn.effectiveType ? conn.effectiveType : ""
    });
    const el = document.getElementById("pairStatus");
    const infoEl = document.getElementById("devInfoBox");
    const retryBtn = document.getElementById("retryPairBtn");
    if (res && res.ok) {
      if (retryBtn) retryBtn.style.display = "none";
      el.className = "ok";
      el.textContent = "เชื่อมต่อกับ FixitShieldPro-WiFi สำเร็จแล้ว (" + (res.model || "Android") + " • " + (res.os || "") + ") ✓";
      if (infoEl) {
        infoEl.style.display = "block";
        const parts = [
          "รุ่น: " + (res.model || "-"),
          "ระบบ: " + (res.os || "-"),
          "จอ: " + (res.screen || "-"),
          "IP: " + (res.ip || "-")
        ];
        if (res.cores) parts.push("CPU: " + res.cores + " cores");
        if (res.memoryGb) parts.push("RAM: ~" + res.memoryGb + " GB");
        infoEl.textContent = parts.join(" • ");
      }
    } else {
      if (retryBtn) retryBtn.style.display = "block";
      el.className = "err";
      el.textContent = (res && res.message) || "จับคู่ไม่สำเร็จ กรุณาสแกนหรือเปิดลิงก์ใหม่อีกครั้ง";
    }
  } catch (e) {
    const retryBtn = document.getElementById("retryPairBtn");
    if (retryBtn) retryBtn.style.display = "block";
    document.getElementById("pairStatus").className = "err";
    document.getElementById("pairStatus").textContent = "ติดต่อคอมพิวเตอร์ไม่สำเร็จ: " + e.message;
  }
}
document.getElementById("retryPairBtn")?.addEventListener("click", pairNow);
document.getElementById("checkFileBtn").addEventListener("click", async () => {
  const inp = document.getElementById("apkFileInput");
  const out = document.getElementById("fileResult");
  if (!inp.files || inp.files.length === 0) {
    out.innerHTML = '<div class="err">กรุณาเลือกไฟล์อย่างน้อย 1 ไฟล์ก่อน</div>';
    return;
  }
  const files = Array.from(inp.files).slice(0, 20).map(f => ({ name: f.name, size: f.size, folder: "Phone Browser" }));
  const res = await postJson("/api/check-file", { files });
  if (!res || !res.ok) {
    out.innerHTML = '<div class="err">' + ((res && res.message) || "ตรวจไม่สำเร็จ") + '</div>';
    return;
  }
  out.innerHTML = (res.results || []).map(item =>
    '<div class="item"><strong>' + item.name.replace(/[<>]/g, "") + '</strong> — ' +
    (item.riskPercent >= 85 ? 'เสี่ยงสูง ' + item.riskPercent + '%' : item.riskPercent >= 50 ? 'เสี่ยง ' + item.riskPercent + '%' : 'ปลอดภัย/ไม่ใช่ไฟล์ติดตั้ง') +
    '<br/>' + (item.reason || "").replace(/[<>]/g, "") + '</div>'
  ).join("");
});
document.getElementById("sendAdbIpBtn").addEventListener("click", async () => {
  const ipPort = (document.getElementById("adbIpInput").value || "").trim();
  const el = document.getElementById("adbIpStatus");
  const res = await postJson("/api/report-adb-ip", { ipPort });
  el.className = res && res.ok ? "ok" : "err";
  el.textContent = (res && res.message) || "-";
});
const SAFE_TIPS = {
  samsung: "Samsung: กดปุ่มเปิดเครื่องค้าง → แตะค้าง 'ปิดเครื่อง' บนจอ → เลือก 'โหมดปลอดภัย (Safe Mode)' (ไม่กระทบ Knox Guard/Finance+)",
  oppo: "OPPO / realme: กดปุ่มเปิดเครื่องค้าง → แตะค้าง 'ปิดเครื่อง' หรือ 'รีสตาร์ท' → ยืนยันเข้า Safe Mode",
  vivo: "vivo / iQOO: กดปุ่มเปิดเครื่องค้าง → แตะค้าง 'ปิดเครื่อง' บนจอ → กดตกลงเข้า Safe Mode",
  xiaomi: "Xiaomi / Redmi: รีสตาร์ทเครื่อง → พอขึ้นโลโก้ MIUI/HyperOS ให้กดปุ่ม 'ลดเสียง' ค้างจนบูตเสร็จ",
  honor: "HONOR / Infinix: กดปุ่มเปิดเครื่องค้าง → แตะค้าง 'ปิดเครื่อง' หรือกด 'ลดเสียง' ค้างตอนบูตเข้า Safe Mode"
};
const SAFE_LIST = [
  "1. บูตเครื่องเข้า Safe Mode เพื่อหยุดโฆษณาเด้งชั่วคราว",
  "2. การตั้งค่า → ความปลอดภัย → แอพผู้ดูแลอุปกรณ์ → ปิดสิทธิ์แอพแปลกปลอม",
  "3. ปิดสิทธิ์ Accessibility & แสดงทับแอพอื่นของแอพ Cleaner/ไฟฉายปลอม",
  "4. ลบเฉพาะแอปโฆษณาเด้ง/ไอคอนใสไร้ชื่อ (ห้ามลบแอปธนาคารทุกแอป รวมถึง TrueMoney, แอปกล้องวงจรปิด และแอปจาก Play Store/Store อื่นๆ โดยเด็ดขาด)",
  "5. คืนค่า Launcher ระบบเดิม (One UI / System Launcher แท้)",
  "6. ล้างการแจ้งเตือนเว็บโฆษณาใน Chrome แล้วรีสตาร์ทออกจาก Safe Mode"
];
const checkedIdx = new Set();
function drawSafeSteps() {
  document.getElementById("safeSteps").innerHTML = SAFE_LIST.map((t, i) =>
    '<label class="item" style="display:flex;gap:8px;align-items:flex-start;cursor:pointer">' +
    '<input type="checkbox" style="width:auto;margin:2px 0 0" data-i="' + i + '"' + (checkedIdx.has(i) ? ' checked' : '') + '/>' +
    '<span>' + t + '</span></label>'
  ).join("");
  document.getElementById("safeCount").textContent = "ทำแล้ว " + checkedIdx.size + "/6 ขั้นตอน (ซิงค์เข้าคอมอัตโนมัติ)";
}
document.getElementById("brandBtns").addEventListener("click", (e) => {
  const b = e.target.getAttribute("data-b");
  if (b && SAFE_TIPS[b]) document.getElementById("brandTip").textContent = SAFE_TIPS[b];
});
document.getElementById("safeSteps").addEventListener("change", async (e) => {
  const i = Number(e.target.getAttribute("data-i"));
  if (!Number.isNaN(i)) {
    if (e.target.checked) checkedIdx.add(i); else checkedIdx.delete(i);
    drawSafeSteps();
    try { await postJson("/api/report-checklist", { completed: Array.from(checkedIdx) }); } catch (_) {}
  }
});
drawSafeSteps();
pairNow();
</script>
</body>
</html>`;
}

function tryListen(portList, idx, cb) {
  const port = portList[idx] !== undefined ? portList[idx] : 0;
  const s = http.createServer(handleRequest);
  s.once("error", (err) => {
    if ((err.code === "EADDRINUSE" || err.code === "EACCES") && idx < portList.length) {
      tryListen(portList, idx + 1, cb);
      return;
    }
    cb(err, null);
  });
  s.listen(port, "0.0.0.0", () => {
    const addr = s.address();
    cb(null, { srv: s, port: addr && addr.port ? addr.port : port });
  });
}

let deps = {
  getLocalLanInfo: () => ({ pcIp: "", pcSubnet: "192.168.1.", hasWifi: false, hasEthernet: false, adapters: [] }),
  classifyMtpFile: () => null,
  isValidIpPort: () => false
};

async function handleRequest(req, res) {
  try {
    const reqUrl = new URL(req.url || "/", "http://127.0.0.1");
    const pathname = reqUrl.pathname;

    if (req.method === "GET" && pathname === "/api/ping") {
      const lan = deps.getLocalLanInfo();
      return sendJson(res, 200, {
        ok: true,
        wifiName: "FixitShieldPro-WiFi",
        version: "V2.9",
        pcIp: lan.pcIp || bridgeState.pcIp || ""
      });
    }

    if (req.method === "GET" && pathname === "/") {
      const t = (reqUrl.searchParams.get("t") || "").trim().toUpperCase();
      if (!t || t !== bridgeState.token) {
        res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Invalid pairing token. Please open the exact link shown inside Fixit Shield Pro.");
        return;
      }
      const lan = deps.getLocalLanInfo();
      const html = buildCompanionHtml(bridgeState.token, lan.pcIp || bridgeState.pcIp);
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
      res.end(html);
      return;
    }

    if (req.method === "POST" && pathname === "/api/pair") {
      const body = await readJsonBody(req);
      if (String(body.token || "").trim().toUpperCase() !== bridgeState.token) {
        return sendJson(res, 403, { ok: false, message: "รหัสจับคู่ไม่ถูกต้อง" });
      }
      const remoteRaw = String(req.socket.remoteAddress || "").replace(/^::ffff:/, "");
      const uaInfo = parseAndroidFromUa(req.headers["user-agent"] || "");
      const cores = Number(body.cores) || 0;
      const memoryGb = Number(body.memoryGb) || 0;
      bridgeState.pairedDevice = {
        ip: remoteRaw,
        model: uaInfo.model,
        os: uaInfo.os,
        screen: String(body.screen || "").slice(0, 32),
        lang: String(body.lang || "").slice(0, 16),
        cores: cores > 0 && cores <= 64 ? cores : 0,
        memoryGb: memoryGb > 0 && memoryGb <= 64 ? memoryGb : 0,
        networkType: String(body.networkType || "").slice(0, 16),
        wifiName: "FixitShieldPro-WiFi",
        pairedAt: new Date().toLocaleTimeString("th-TH")
      };
      if (typeof eventCallbacks.onPaired === "function") {
        eventCallbacks.onPaired(bridgeState.pairedDevice);
      }
      return sendJson(res, 200, { ok: true, ...bridgeState.pairedDevice });
    }

    if (req.method === "POST" && pathname === "/api/check-file") {
      const body = await readJsonBody(req);
      if (String(body.token || "").trim().toUpperCase() !== bridgeState.token) {
        return sendJson(res, 403, { ok: false, message: "รหัสจับคู่ไม่ถูกต้อง" });
      }
      const files = Array.isArray(body.files) ? body.files.slice(0, 20) : [];
      const results = files.map((f) => {
        const name = String((f && f.name) || "").slice(0, 180);
        const size = Number((f && f.size) || 0);
        const folder = String((f && f.folder) || "Phone Browser").slice(0, 64);
        const info = deps.classifyMtpFile(name, folder);
        return {
          name,
          size,
          riskPercent: info ? info.riskPercent : 0,
          risk: info ? info.risk : "CLEAN",
          reason: info ? info.reason : "ไม่ใช่ไฟล์ติดตั้งแอพ (.apk/.exe/.bat)"
        };
      });
      bridgeState.checkedFiles = [...results, ...bridgeState.checkedFiles].slice(0, 30);
      if (typeof eventCallbacks.onFileChecked === "function") {
        eventCallbacks.onFileChecked({ results, checkedAt: new Date().toLocaleTimeString("th-TH") });
      }
      return sendJson(res, 200, { ok: true, results });
    }

    if (req.method === "POST" && pathname === "/api/report-adb-ip") {
      const body = await readJsonBody(req);
      if (String(body.token || "").trim().toUpperCase() !== bridgeState.token) {
        return sendJson(res, 403, { ok: false, message: "รหัสจับคู่ไม่ถูกต้อง" });
      }
      const ipPort = String(body.ipPort || "").trim();
      if (!deps.isValidIpPort(ipPort)) {
        return sendJson(res, 400, { ok: false, message: "รูปแบบ IP:Port ไม่ถูกต้อง (เช่น 192.168.1.50:41234)" });
      }
      bridgeState.lastAdbIpReport = ipPort;
      if (typeof eventCallbacks.onAdbIpReported === "function") {
        eventCallbacks.onAdbIpReported({ ipPort, reportedAt: new Date().toLocaleTimeString("th-TH") });
      }
      return sendJson(res, 200, { ok: true, message: `ส่ง ${ipPort} เข้าคอมพิวเตอร์ PC แล้ว ✓` });
    }

    if (req.method === "POST" && pathname === "/api/report-checklist") {
      const body = await readJsonBody(req);
      if (String(body.token || "").trim().toUpperCase() !== bridgeState.token) {
        return sendJson(res, 403, { ok: false, message: "รหัสจับคู่ไม่ถูกต้อง" });
      }
      const completed = Array.isArray(body.completed)
        ? body.completed.map((n) => Number(n)).filter((n) => Number.isInteger(n) && n >= 0 && n <= 5)
        : [];
      if (typeof eventCallbacks.onChecklistUpdated === "function") {
        eventCallbacks.onChecklistUpdated({ completed: Array.from(new Set(completed)) });
      }
      return sendJson(res, 200, { ok: true, count: completed.length });
    }

    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  } catch (err) {
    sendJson(res, 400, { ok: false, message: err.message || "Bad request" });
  }
}

function startNoDebugBridge(options = {}) {
  return new Promise((resolve) => {
    if (options.getLocalLanInfo) deps.getLocalLanInfo = options.getLocalLanInfo;
    if (options.classifyMtpFile) deps.classifyMtpFile = options.classifyMtpFile;
    if (options.isValidIpPort) deps.isValidIpPort = options.isValidIpPort;
    if (options.onPaired) eventCallbacks.onPaired = options.onPaired;
    if (options.onFileChecked) eventCallbacks.onFileChecked = options.onFileChecked;
    if (options.onAdbIpReported) eventCallbacks.onAdbIpReported = options.onAdbIpReported;
    if (options.onChecklistUpdated) eventCallbacks.onChecklistUpdated = options.onChecklistUpdated;

    stopNoDebugBridge();
    const lan = deps.getLocalLanInfo();
    const token = crypto.randomBytes(3).toString("hex").toUpperCase();
    const ports = [47832, 47833, 47834, 47835, 0];

    tryListen(ports, 0, (err, info) => {
      if (err || !info) {
        bridgeState = {
          running: false,
          port: 0,
          token: "",
          url: "",
          pcIp: lan.pcIp || "",
          hasWifi: Boolean(lan.hasWifi),
          hasEthernet: Boolean(lan.hasEthernet),
          pairedDevice: null,
          checkedFiles: [],
          lastAdbIpReport: "",
          error: err ? err.message : "start failed"
        };
        return resolve({ ...bridgeState });
      }
      server = info.srv;
      const host = lan.pcIp || "127.0.0.1";
      bridgeState = {
        running: true,
        port: info.port,
        token,
        url: `http://${host}:${info.port}/?t=${token}`,
        pcIp: lan.pcIp || "",
        hasWifi: Boolean(lan.hasWifi),
        hasEthernet: Boolean(lan.hasEthernet),
        pairedDevice: null,
        checkedFiles: [],
        lastAdbIpReport: ""
      };
      resolve({ ...bridgeState });
    });
  });
}

function getNoDebugBridgeStatus() {
  const lan = deps.getLocalLanInfo();
  const host = lan.pcIp || bridgeState.pcIp || "";
  const url = bridgeState.running && bridgeState.port && bridgeState.token && host
    ? `http://${host}:${bridgeState.port}/?t=${bridgeState.token}`
    : "";
  return {
    ...bridgeState,
    pcIp: host,
    reachableLan: Boolean(host),
    hasWifi: Boolean(lan.hasWifi),
    hasEthernet: Boolean(lan.hasEthernet),
    url
  };
}

function stopNoDebugBridge() {
  if (server) {
    try { server.close(); } catch (_) {}
    server = null;
  }
  bridgeState.running = false;
}

module.exports = {
  startNoDebugBridge,
  getNoDebugBridgeStatus,
  stopNoDebugBridge
};

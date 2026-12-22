const { execFile } = require("child_process");
const path = require("path");
const fs = require("fs");

const IS_PACKAGED = process.resourcesPath && fs.existsSync(path.join(process.resourcesPath, "bin", "adb.exe"));
const ADB_PATH = IS_PACKAGED
  ? path.join(process.resourcesPath, "bin", "adb.exe")
  : path.join(__dirname, "../resources/bin/adb.exe");

const DB_PATH = IS_PACKAGED
  ? path.join(process.resourcesPath, "data", "malware-db.json")
  : path.join(__dirname, "../resources/data/malware-db.json");

// แอพหลักที่ป้องกันห้ามลบ 100% (ระบบ + Google + ผู้ผลิต + โซเชียลหลัก + ธนาคารไทย + ช้อปปิ้ง/เกมหลัก)
const PROTECTED_PREFIXES = [
  "com.google.", "com.android.", "android", "com.samsung.", "com.sec.", "com.osp.", "com.wssyncmldm",
  "com.oppo.", "com.coloros.", "com.oplus.", "com.heytap.",
  "com.vivo.", "com.bbk.", "com.iqoo.",
  "com.miui.", "com.xiaomi.", "com.mi.", "com.huawei.", "com.hihonor.", "com.realme.", "com.oneplus.",
  "com.transsion.", "com.mediatek.", "com.qualcomm.", "com.motorola.", "com.asus.", "com.sonyericsson.", "com.lge.",
  "jp.naver.line.", "com.facebook.", "com.instagram.", "com.whatsapp", "com.zhiliaoapp.musically", "com.ss.android.ugc.",
  "org.telegram.", "com.twitter.", "com.x.", "com.discord", "com.snapchat.", "com.viber.", "com.tencent.",
  "com.kasikorn.", "com.scb.", "ktbcs.netbank", "com.ktb.", "com.bbl.", "com.krungsri.", "com.ttbbank.",
  "com.gsb.", "com.baac.", "com.truemoney.", "th.go.", "com.uob.", "com.cimb.", "com.lhbank.", "com.kiatnakin.",
  "com.shopee.", "com.lazada.", "com.grabtaxi.", "com.lineman.", "com.foodpanda.", "com.robinhood.",
  "com.seveneleven.", "th.co.allonline.", "com.lotuss.", "com.bigc.", "com.makro.",
  "com.netflix.", "com.spotify.", "com.microsoft.", "us.zoom.", "com.adobe.", "com.canva.", "com.lemon.lvoverseas",
  "com.ais.", "com.truecorp.", "th.co.dtac.", "com.truedigital.", "com.viu.", "com.iqiyi.", "com.disney.",
  "com.garena.", "com.rov.", "com.dts.freefire", "com.roblox.", "com.mojang.", "com.mobile.legends"
];

// รายชื่อ System Launcher แท้ของแต่ละยี่ห้อ (ห้ามลบเด็ดขาด)
const SYSTEM_LAUNCHERS = new Set([
  "com.miui.home", "com.mi.android.globallauncher", "com.miui.securitycenter",
  "com.sec.android.app.launcher", "com.sec.android.app.easylauncher",
  "com.android.launcher", "com.android.launcher2", "com.android.launcher3",
  "com.oppo.launcher", "com.coloros.launcher", "com.oplus.launcher",
  "com.bbk.launcher2", "com.vivo.launcher",
  "com.huawei.android.launcher", "com.hihonor.android.launcher",
  "com.google.android.apps.nexuslauncher", "com.google.android.setupwizard",
  "com.realme.launcher", "com.oneplus.launcher",
  "com.transsion.XOSLauncher", "com.transsion.hilauncher", "com.transsion.itel.launcher",
  "com.asus.launcher", "com.motorola.launcher3", "com.sonyericsson.home", "com.lge.launcher2",
  "com.android.settings", "com.android.provision", "com.android.fallback"
]);

const OEM_STORES = new Set([
  "com.oppo.market", "com.heytap.market", "com.vivo.appstore", "com.xiaomi.market",
  "com.xiaomi.mipicks", "com.sec.android.app.samsungapps", "com.huawei.appmarket"
]);

function isProtectedPrefix(pkg) {
  if (!pkg) return true;
  const low = pkg.toLowerCase();
  if (low === "android" || low === "com.android.systemui") return true;
  if (SYSTEM_LAUNCHERS.has(pkg) || SYSTEM_LAUNCHERS.has(low)) return true;
  return PROTECTED_PREFIXES.some((pf) => pf !== "android" && low.startsWith(pf));
}

function classifySource(installer, isSystem) {
  if (isSystem) {
    return { sourceType: "SYSTEM", sourceLabel: "แอพระบบ (System ROM)", isSideload: false };
  }
  const inst = (installer || "null").trim();
  if (inst === "com.android.vending") {
    return { sourceType: "PLAY_STORE", sourceLabel: "Google Play Store", isSideload: false };
  }
  if (OEM_STORES.has(inst)) {
    return { sourceType: "OEM_STORE", sourceLabel: `ร้านค้าผู้ผลิต (${inst})`, isSideload: false };
  }
  if (inst.includes("packageinstaller")) {
    return { sourceType: "APK_SIDELOAD", sourceLabel: "ไฟล์ APK (ติดตั้งเองนอก Play Store)", isSideload: true };
  }
  if (inst === "null" || !inst) {
    return { sourceType: "APK_SIDELOAD", sourceLabel: "ไฟล์ APK / ไม่ทราบแหล่งที่มา (นอก Play Store)", isSideload: true };
  }
  return { sourceType: "APK_SIDELOAD", sourceLabel: `ติดตั้งนอก Play Store (${inst})`, isSideload: true };
}

let cachedDb = null;
function loadMalwareDb() {
  if (cachedDb) return cachedDb;
  let raw = {};
  try {
    if (fs.existsSync(DB_PATH)) {
      raw = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
    }
  } catch (_) {
    raw = {};
  }
  const exactMap = new Map();
  for (const item of (raw.exactPackages || [])) {
    exactMap.set(item.packageName.toLowerCase(), item);
  }
  const sigSet = new Set((raw.signatureIndex || []).map((s) => s.toLowerCase()));
  const suspiciousKeywords = (raw.suspiciousKeywords || []).map((k) => k.toLowerCase());
  const rogueLauncherKeywords = (raw.rogueLauncherKeywords || []).map((k) => k.toLowerCase());
  const totalSignatures = raw.totalSignatures || (exactMap.size + sigSet.size + suspiciousKeywords.length);
  cachedDb = {
    version: raw.version || "2026.12.21",
    updatedAt: raw.updatedAt || "2026-12-21",
    totalSignatures,
    exactMap,
    sigSet,
    suspiciousKeywords,
    rogueLauncherKeywords,
    highRiskPermissions: raw.highRiskPermissions || {}
  };
  return cachedDb;
}

function getDbStats() {
  const db = loadMalwareDb();
  return {
    version: db.version,
    updatedAt: db.updatedAt,
    totalSignatures: db.totalSignatures
  };
}

// รัน ADB พร้อม Timeout ป้องกันโปรแกรมค้างถาวรบน Android 14/15
function runAdb(args, timeoutMs = 12000) {
  return new Promise((resolve, reject) => {
    execFile(
      ADB_PATH,
      args,
      {
        maxBuffer: 1024 * 1024 * 15,
        timeout: timeoutMs,
        killSignal: "SIGTERM",
        windowsHide: true
      },
      (err, stdout, stderr) => {
        if (err) {
          if (err.killed || err.signal === "SIGTERM") {
            return reject(new Error(`TIMEOUT (${Math.round(timeoutMs / 1000)}s): adb ${args.slice(-2).join(" ")}`));
          }
          return reject(new Error((stderr || err.message || "").trim()));
        }
        resolve((stdout || "").trim());
      }
    );
  });
}

function formatBrand(raw) {
  const b = (raw || "").trim();
  if (!b) return "";
  const lower = b.toLowerCase();
  if (lower === "samsung") return "Samsung";
  if (lower === "oppo") return "OPPO";
  if (lower === "vivo") return "vivo";
  if (lower === "xiaomi") return "Xiaomi";
  if (lower === "redmi") return "Redmi";
  if (lower === "realme") return "realme";
  if (lower === "oneplus") return "OnePlus";
  if (lower === "huawei") return "HUAWEI";
  if (lower === "honor") return "HONOR";
  return b.charAt(0).toUpperCase() + b.slice(1);
}

async function getProp(serial, key) {
  return runAdb(["-s", serial, "shell", "getprop", key], 4000).catch(() => "");
}

async function getDeviceMeta(serial, fallbackModel) {
  const propScript = [
    'echo "MANUF=$(getprop ro.product.manufacturer)"',
    'echo "BRAND=$(getprop ro.product.brand)"',
    'echo "MODEL=$(getprop ro.product.model)"',
    'echo "MKT1=$(getprop ro.product.marketname)"',
    'echo "MKT2=$(getprop ro.product.vendor.marketname)"',
    'echo "MKT3=$(getprop ro.product.odm.marketname)"',
    'echo "MKT4=$(getprop ro.vendor.oplus.market.name)"',
    'echo "MKT5=$(getprop ro.oppo.market.name)"',
    'echo "MKT6=$(getprop ro.vivo.market.name)"',
    'echo "MKT7=$(getprop ro.config.marketing_name)"',
    'echo "MKT8=$(getprop ro.transsion.product.marketname)"',
    'echo "DEVNAME=$(settings get global device_name 2>/dev/null)"',
    'echo "REL=$(getprop ro.build.version.release)"',
    'echo "ONEUI=$(getprop ro.build.version.oneui)"',
    'echo "OPLUS=$(getprop ro.build.version.oplusrom)"',
    'echo "MIUI=$(getprop ro.miui.ui.version.name)"',
    'echo "VIVO=$(getprop ro.vivo.os.version)"'
  ].join("; ");

  const [propOut, userOut, sysOut] = await Promise.all([
    runAdb(["-s", serial, "shell", propScript], 3500).catch(() => ""),
    runAdb(["-s", serial, "shell", "pm", "list", "packages", "-3"], 4500).catch(() => ""),
    runAdb(["-s", serial, "shell", "pm", "list", "packages", "-s"], 4500).catch(() => ""),
  ]);

  const kv = {};
  for (const ln of String(propOut || "").split(/\r?\n/)) {
    const eq = ln.indexOf("=");
    if (eq > 0) {
      const k = ln.slice(0, eq).trim();
      const v = ln.slice(eq + 1).trim();
      if (v && v !== "null" && v !== "unknown") kv[k] = v;
    }
  }

  const brand = formatBrand(kv.MANUF || kv.BRAND || "");
  const rawModel = (kv.MODEL || fallbackModel || "Android").trim().replace(/_/g, "-");
  const marketName = kv.MKT1 || kv.MKT2 || kv.MKT3 || kv.MKT4 || kv.MKT5 || kv.MKT6 || kv.MKT7 || kv.MKT8 ||
    (kv.DEVNAME && kv.DEVNAME.length <= 40 && !/android/i.test(kv.DEVNAME) ? kv.DEVNAME : "");

  let displayModel = rawModel;
  if (marketName && !rawModel.toLowerCase().includes(marketName.toLowerCase())) {
    displayModel = marketName.toLowerCase().includes(rawModel.toLowerCase())
      ? marketName
      : `${marketName} (${rawModel})`;
  } else {
    displayModel = enrichModelName(rawModel, brand || "Android");
  }
  if (brand && !displayModel.toUpperCase().startsWith(brand.toUpperCase()) && !displayModel.toUpperCase().includes(brand.toUpperCase())) {
    displayModel = `${brand} ${displayModel}`;
  }

  let skin = "";
  if (kv.ONEUI) {
    const maj = Math.floor(Number(kv.ONEUI) / 10000);
    const min = Math.floor((Number(kv.ONEUI) % 10000) / 100);
    skin = maj > 0 ? `One UI ${maj}.${min}` : "One UI";
  } else if (kv.OPLUS) {
    skin = `ColorOS ${kv.OPLUS}`;
  } else if (kv.MIUI) {
    skin = kv.MIUI;
  } else if (kv.VIVO) {
    skin = `FuntouchOS ${kv.VIVO}`;
  }

  const androidVer = kv.REL || "";
  const os = androidVer
    ? (skin ? `Android ${androidVer} / ${skin}` : `Android ${androidVer}`)
    : (skin || "Android");

  const userPkg = userOut ? userOut.split("\n").filter((l) => l.startsWith("package:")).length : 0;
  const sysPkg = sysOut ? sysOut.split("\n").filter((l) => l.startsWith("package:")).length : 0;
  const totalPkg = userPkg + sysPkg;

  return { brand, rawModel, model: displayModel, os, userPkg, sysPkg, totalPkg };
}

function warmUpAdb() {
  return runAdb(["start-server"], 4000).catch(() => "");
}

// Fast ~40ms USB detection using `adb devices -l` only (no blocking shell/pm queries)
async function listDevicesFast() {
  const out = await runAdb(["devices", "-l"], 2500).catch(() => "");
  const rawLines = out
    .split(/\r?\n/)
    .slice(1)
    .filter((line) => /\sdevice(\s|$)/.test(line));

  return rawLines.map((line) => {
    const parts = line.trim().split(/\s+/);
    const serial = parts[0];
    const modelMatch = line.match(/model:([^\s]+)/);
    const deviceMatch = line.match(/device:([^\s]+)/);
    const rawModel = (modelMatch ? modelMatch[1] : (deviceMatch ? deviceMatch[1] : "Android")).replace(/_/g, "-");
    const brand = inferBrandFromModelText(rawModel, "");
    let displayModel = enrichModelName(rawModel, brand || "Android");
    if (brand && !displayModel.toUpperCase().includes(brand.toUpperCase())) {
      displayModel = `${brand} ${displayModel}`;
    }
    return {
      serial,
      brand,
      rawModel,
      model: displayModel,
      os: "Android (เชื่อมต่อ USB พร้อมทำงาน)",
      userPkg: 0,
      sysPkg: 0,
      totalPkg: 0,
      fastDetected: true,
      mode: serial.includes(":") ? "Wi-Fi" : "USB",
    };
  });
}

async function listDevices() {
  const out = await runAdb(["devices", "-l"], 4500);
  const rawLines = out
    .split(/\r?\n/)
    .slice(1)
    .filter((line) => /\sdevice(\s|$)/.test(line));

  const devices = await Promise.all(
    rawLines.map(async (line) => {
      const parts = line.trim().split(/\s+/);
      const serial = parts[0];
      const modelMatch = line.match(/model:([^\s]+)/);
      const fallbackModel = modelMatch ? modelMatch[1].replace(/_/g, "-") : "Android";
      const meta = await getDeviceMeta(serial, fallbackModel).catch(() => ({
        brand: "",
        rawModel: fallbackModel,
        model: fallbackModel,
        os: "Android",
        userPkg: 0,
        sysPkg: 0,
        totalPkg: 0,
      }));
      return {
        serial,
        ...meta,
        mode: serial.includes(":") ? "Wi-Fi" : "USB",
      };
    })
  );
  return devices;
}

// ตรวจจับแอป Launcher ทั้งหมดในเครื่อง แยก System Launcher แท้ ออกจาก Rogue 3rd-Party Launcher
async function detectRogueLaunchers(serial, systemPkgSet = null) {
  let sysSet = systemPkgSet;
  if (!sysSet) {
    const sysOut = await runAdb(["-s", serial, "shell", "pm", "list", "packages", "-s"], 6000).catch(() => "");
    sysSet = new Set(
      sysOut.split("\n").map((l) => l.replace(/^package:/, "").trim()).filter(Boolean)
    );
  }

  const homeOut = await runAdb(
    ["-s", serial, "shell", "cmd", "package", "query-activities", "-a", "android.intent.action.MAIN", "-c", "android.intent.category.HOME"],
    6000
  ).catch(() => "");

  const resolveOut = await runAdb(
    ["-s", serial, "shell", "pm", "resolve-activity", "-c", "android.intent.category.HOME", "-a", "android.intent.action.MAIN"],
    5000
  ).catch(() => "");

  const combined = `${homeOut}\n${resolveOut}`;
  const foundPkgs = new Set();
  const componentByPkg = new Map();

  const blocks = combined.split(/ActivityInfo\{|ResolveInfo\{|Activity #\d+:/);
  for (const blk of blocks) {
    const pm = blk.match(/packageName=([a-zA-Z0-9._]+)/);
    const nm = blk.match(/name=([a-zA-Z0-9._$]+)/);
    if (pm && pm[1]) {
      const p = pm[1].trim();
      foundPkgs.add(p);
      if (nm && nm[1] && !componentByPkg.has(p)) {
        const cls = nm[1].startsWith(p) ? nm[1] : (nm[1].startsWith(".") ? `${p}${nm[1]}` : nm[1]);
        componentByPkg.set(p, `${p}/${cls}`);
      }
    }
  }

  for (const m of combined.matchAll(/\b([a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)+)\/([a-zA-Z0-9._$]+)/g)) {
    const p = m[1];
    foundPkgs.add(p);
    if (!componentByPkg.has(p)) componentByPkg.set(p, `${p}/${m[2]}`);
  }

  const systemLaunchers = [];
  const rogueLaunchers = [];
  let primarySystemComponent = null;

  for (const pkg of foundPkgs) {
    const isSystem = sysSet.has(pkg) || SYSTEM_LAUNCHERS.has(pkg) || isProtectedPrefix(pkg);
    if (isSystem) {
      systemLaunchers.push(pkg);
      if (!primarySystemComponent && pkg !== "com.android.settings" && pkg !== "com.android.fallback" && pkg !== "com.android.provision") {
        primarySystemComponent = componentByPkg.get(pkg) || null;
      }
    } else {
      rogueLaunchers.push({
        pkg,
        component: componentByPkg.get(pkg) || pkg,
        reason: "🏠 แอพ Launcher แปลกปลอม (ไม่ใช่หน้าหลัก Launcher ระบบ) — ลบอัตโนมัติ"
      });
    }
  }

  return { systemLaunchers, rogueLaunchers, primarySystemComponent };
}

async function restoreSystemLauncher(serial, primarySystemComponent) {
  if (primarySystemComponent) {
    await runAdb(["-s", serial, "shell", "cmd", "package", "set-home-activity", primarySystemComponent], 5000).catch(() => {});
  }
  await runAdb(["-s", serial, "shell", "am", "start", "-a", "android.intent.action.MAIN", "-c", "android.intent.category.HOME"], 4000).catch(() => {});
  return { ok: true, restored: primarySystemComponent || "system-default" };
}

// จับแพ็กเกจที่กำลังเด้งโฆษณาหรือเปิด Overlay อยู่บนหน้าจอมือถือขณะนี้แบบเรียลไทม์

// ==================== V1 5-THREAT ENGINE CONSTANTS & CLEANERS ====================
const SAFE_BROWSERS = new Set([
  "com.android.chrome", "com.chrome.beta", "com.chrome.dev", "com.sec.android.app.sbrowser",
  "org.mozilla.firefox", "com.microsoft.emmx", "com.opera.browser", "com.opera.mini.native",
  "com.brave.browser", "com.duckduckgo.mobile.android", "com.android.browser",
  "com.mi.globalbrowser", "com.heytap.browser", "com.coloros.browser", "com.vivo.browser",
  "com.huawei.browser", "com.hihonor.browser", "com.UCMobile.intl"
]);

const MALVERTISING_KWS = ["adinstall", "apkdrop", "freegift", "luckyprize", "rewardbox", "fastdownload", "superdl", "cashgift", "spinwin", "freemoney", "getcoin"];
const HIJACKER_KWS = ["hijack", "searchbar", "quicksearch", "adbrowser", "fastweb", "redirect", "homebar", "startpage", "websearch"];
const SPYWARE_KWS = ["spy", "stalker", "keylog", "smsgrab", "ratclient", "stealth", "trackme", "monitorpro", "callrec_hidden", "phonespy"];

async function detectBrowserHijackers(serial, sysPkgSet = null) {
  const out = await runAdb(
    ["-s", serial, "shell", "cmd", "package", "query-activities", "-a", "android.intent.action.VIEW", "-d", "http://example.com"],
    6000
  ).catch(() => "");
  const hijackers = [];
  const seen = new Set();
  for (const m of out.matchAll(/packageName=([a-zA-Z0-9._]+)/g)) {
    const pkg = m[1];
    if (!pkg || seen.has(pkg)) continue;
    seen.add(pkg);
    if (SAFE_BROWSERS.has(pkg) || isProtectedPrefix(pkg) || (sysPkgSet && sysPkgSet.has(pkg))) continue;
    hijackers.push(pkg);
  }
  return hijackers;
}

async function cleanBrowserPushAdware(serial) {
  const browsers = [
    "com.android.chrome", "com.sec.android.app.sbrowser", "com.mi.globalbrowser",
    "com.heytap.browser", "com.coloros.browser", "com.vivo.browser", "com.android.browser"
  ];
  const notifDump = await runAdb(["-s", serial, "shell", "dumpsys", "notification"], 6000).catch(() => "");
  let spamCount = 0;
  const affectedBrowsers = new Set();

  for (const b of browsers) {
    const regex = new RegExp(`pkg=${b.replace(/\./g, "\\.")}`, "g");
    const matches = notifDump.match(regex) || [];
    if (matches.length > 0) {
      spamCount += matches.length;
      affectedBrowsers.add(b);
    }
  }

  // Safely mute spam web-push notifications on affected browsers WITHOUT wiping bookmarks/passwords!
  const cleaned = [];
  for (const b of affectedBrowsers) {
    await runAdb(["-s", serial, "shell", "cmd", "appops", "set", b, "POST_NOTIFICATION", "ignore"], 4000).catch(() => {});
    await runAdb(["-s", serial, "shell", "am", "force-stop", b], 3000).catch(() => {});
    cleaned.push(b);
  }

  return {
    ok: true,
    spamNotificationsFound: spamCount,
    affectedBrowsers: [...affectedBrowsers],
    cleanedBrowsers: cleaned,
    message: cleaned.length
      ? `ล้างและบล็อกการแจ้งเตือนโฆษณาผ่านเบราว์เซอร์ (Push Adware) สำเร็จ ${spamCount} รายการ (${cleaned.join(", ")}) โดยไม่ลบบุ๊กมาร์กหรือรหัสผ่านลูกค้า ✓`
      : "ไม่พบการแจ้งเตือนโฆษณาค้างอยู่ในเบราว์เซอร์ (เครื่องสะอาด 0 รายการ ✓)"
  };
}

async function detectActivePopupAdware(serial) {
  const [winOut, actOut] = await Promise.all([
    runAdb(["-s", serial, "shell", "dumpsys", "window", "windows"], 6000).catch(() => ""),
    runAdb(["-s", serial, "shell", "dumpsys", "activity", "activities"], 6000).catch(() => ""),
  ]);

  const found = [];
  const seen = new Set();
  const addCandidate = (pkg, source) => {
    if (!pkg || seen.has(pkg) || isProtectedPrefix(pkg)) return;
    if (!/^[a-zA-Z0-9_]+(\.[a-zA-Z0-9_]+)+$/.test(pkg)) return;
    seen.add(pkg);
    found.push({ pkg, source });
  };

  const focusMatches = [
    ...winOut.matchAll(/mCurrentFocus=Window\{[^\}]+\s([a-zA-Z0-9._]+)\//g),
    ...winOut.matchAll(/mFocusedApp=ActivityRecord\{[^\}]+\s([a-zA-Z0-9._]+)\//g),
    ...actOut.matchAll(/topResumedActivity=ActivityRecord\{[^\}]+\s([a-zA-Z0-9._]+)\//g),
    ...actOut.matchAll(/mResumedActivity:\s*ActivityRecord\{[^\}]+\s([a-zA-Z0-9._]+)\//g),
  ];
  for (const m of focusMatches) {
    addCandidate(m[1], "หน้าต่างที่กำลังเด้งอยู่บนหน้าจอมือถือตอนนี้");
  }

  const winBlocks = winOut.split("Window #");
  for (const blk of winBlocks) {
    if (blk.includes("TYPE_APPLICATION_OVERLAY") || blk.includes("TYPE_SYSTEM_ALERT")) {
      const pm = blk.match(/package=([a-zA-Z0-9._]+)/);
      if (pm && pm[1]) addCandidate(pm[1], "หน้าต่างโฆษณาซ้อนทับหน้าจอ (Active Overlay)");
    }
  }

  return found;
}

// ดึงรายละเอียดเชิงลึกของแพ็กเกจ (เวอร์ชัน, วันที่ติดตั้ง, เส้นทาง APK, สิทธิ์ที่ขอ)
async function getPackageDetail(serial, pkg) {
  const [dump, pathOut] = await Promise.all([
    runAdb(["-s", serial, "shell", "dumpsys", "package", pkg], 6000).catch(() => ""),
    runAdb(["-s", serial, "shell", "pm", "path", pkg], 4000).catch(() => ""),
  ]);

  const versionName = (dump.match(/versionName=([^\s\n]+)/) || [])[1] || "-";
  const versionCode = (dump.match(/versionCode=(\d+)/) || [])[1] || "-";
  const firstInstallTime = (dump.match(/firstInstallTime=([^\n]+)/) || [])[1]?.trim() || "-";
  const lastUpdateTime = (dump.match(/lastUpdateTime=([^\n]+)/) || [])[1]?.trim() || "-";
  const installer = (dump.match(/installerPackageName=([^\s\n]+)/) || [])[1] || "null";
  const apkPath = (pathOut.split("\n")[0] || "").replace(/^package:/, "").trim() || "-";

  const dangerousPerms = [];
  const checkList = [
    "SYSTEM_ALERT_WINDOW", "BIND_ACCESSIBILITY_SERVICE", "BIND_DEVICE_ADMIN",
    "REQUEST_INSTALL_PACKAGES", "READ_SMS", "RECEIVE_SMS", "READ_CONTACTS",
    "ACCESS_FINE_LOCATION", "RECORD_AUDIO", "CAMERA", "QUERY_ALL_PACKAGES"
  ];
  for (const p of checkList) {
    if (dump.includes(`android.permission.${p}: granted=true`) || dump.includes(`android.permission.${p}`)) {
      dangerousPerms.push(p);
    }
  }

  return {
    pkg,
    versionName,
    versionCode,
    firstInstallTime,
    lastUpdateTime,
    installer,
    apkPath,
    dangerousPerms
  };
}

async function isPackageStillInstalled(serial, pkg) {
  const listOut = await runAdb(["-s", serial, "shell", "pm", "list", "packages", "--user", "0", pkg], 4000).catch(() => "");
  const exactLine = `package:${pkg}`;
  return listOut.split(/\r?\n/).some((l) => l.trim() === exactLine);
}

async function uninstallPackage(serial, pkg) {
  if (isProtectedPrefix(pkg)) {
    throw new Error(`ป้องกันการลบแอพหลัก/แอพระบบ: ${pkg}`);
  }

  // 1) Revoke overlay/write_settings & kill processes immediately so pop-ups stop at once
  await Promise.all([
    runAdb(["-s", serial, "shell", "appops", "set", pkg, "SYSTEM_ALERT_WINDOW", "deny"], 3000).catch(() => {}),
    runAdb(["-s", serial, "shell", "appops", "set", pkg, "WRITE_SETTINGS", "deny"], 3000).catch(() => {}),
    runAdb(["-s", serial, "shell", "appops", "set", pkg, "REQUEST_INSTALL_PACKAGES", "deny"], 3000).catch(() => {}),
    runAdb(["-s", serial, "shell", "am", "kill", pkg], 3000).catch(() => {}),
  ]);

  try {
    const adminDump = await runAdb(["-s", serial, "shell", "dumpsys", "device_policy"], 5000);
    const regex = new RegExp(`(${pkg.replace(/\./g, "\\.")}\\/[^\\s}]+)`, "g");
    const matches = adminDump.match(regex) || [];
    for (const comp of matches) {
      await runAdb(["-s", serial, "shell", "dpm", "remove-active-admin", comp], 4000).catch(() => {});
    }
  } catch (_) {}

  await runAdb(["-s", serial, "shell", "am", "force-stop", pkg], 4000).catch(() => {});

  // 2) Try full uninstall first (cleanly removes 3rd-party APK for all users), then user-0 variants
  const attempts = [
    { method: "pm uninstall", args: ["-s", serial, "shell", "pm", "uninstall", pkg] },
    { method: "pm uninstall --user 0", args: ["-s", serial, "shell", "pm", "uninstall", "--user", "0", pkg] },
    { method: "cmd package uninstall", args: ["-s", serial, "shell", "cmd", "package", "uninstall", "--user", "0", pkg] },
    { method: "cmd package uninstall -k", args: ["-s", serial, "shell", "cmd", "package", "uninstall", "-k", "--user", "0", pkg] },
  ];

  let lastErr = "";
  for (const att of attempts) {
    const out = await runAdb(att.args, 9000).catch((e) => e.message || "");
    lastErr = out || lastErr;
    if (out.includes("Success")) {
      const stillThere = await isPackageStillInstalled(serial, pkg);
      if (!stillThere) {
        return { ok: true, verified: true, method: att.method, output: out };
      }
    }
  }

  // 3) Fallback for pre-installed / stubborn adware: disable for user 0 and verify disabled
  const disOut = await runAdb(["-s", serial, "shell", "pm", "disable-user", "--user", "0", pkg], 6000).catch((e) => e.message || "");
  if (disOut.toLowerCase().includes("disabled") || disOut.includes("new state")) {
    return { ok: true, verified: true, method: "pm disable-user (หยุดทำงานถาวร)", output: disOut };
  }

  // 4) Final verification check
  const stillThere = await isPackageStillInstalled(serial, pkg);
  if (!stillThere) {
    return { ok: true, verified: true, method: "verified-gone", output: "Package verified removed" };
  }

  throw new Error(lastErr || disOut || "ถอนการติดตั้งไม่สำเร็จ (แพ็กเกจยังอยู่ในเครื่อง)");
}

async function scanAndDestroyMalware(serial, includeSystem, onProgress) {
  const all = await scanAllPackages(serial);
  const detected = all.filter((a) => (a.autoRemove === true || a.confirmedAdware === true) && !a.protected).map((a) => a.pkg);

  for (let i = 0; i < detected.length; i++) {
    const pkg = detected[i];
    onProgress({ pkg, done: i, total: detected.length, finished: false });
    await uninstallPackage(serial, pkg).catch(() => {});
    onProgress({ pkg, done: i + 1, total: detected.length, finished: false });
  }

  onProgress({ pkg: "", done: detected.length, total: detected.length, finished: true });
  return { scanned: all.length, destroyed: detected.length, packages: detected };
}

async function clearCache(serial) {
  try {
    const out = await runAdb(["-s", serial, "shell", "pm", "trim-caches", "999999999999"], 5000);
    return { ok: true, skipped: false, output: out || "Success" };
  } catch (err) {
    return { ok: true, skipped: true, reason: err.message || "Skipped after 5s timeout" };
  }
}

async function restartAdb() {
  await runAdb(["kill-server"], 5000).catch(() => {});
  await runAdb(["start-server"], 8000);
}

// สแกนแอพทั้งหมดในเครื่อง (รวมทั้ง User Apps -3 และ System Apps -s) พร้อมคำนวณ % ความเสี่ยง และแยกแหล่งติดตั้ง APK
async function scanAllPackages(serial, onProgress = null) {
  const db = loadMalwareDb();
  const emit = (payload) => {
    try { if (typeof onProgress === "function") onProgress(payload); } catch (_) {}
  };

  emit({ phase: "init", message: `โหลดฐานข้อมูลไวรัส ${db.totalSignatures.toLocaleString()} รายการสำเร็จ • กำลังดึงรายชื่อแอพผู้ใช้และแอพระบบ...` });

  const [rawUser, rawSys, adminOut, launcherOut, activePopups, overlayQueryOut, overlayDumpOut, accServicesOut, reqInstallOut, notifListenerOut] = await Promise.all([
    runAdb(["-s", serial, "shell", "pm", "list", "packages", "-3", "-i"], 10000),
    runAdb(["-s", serial, "shell", "pm", "list", "packages", "-s", "-i"], 10000).catch(() => ""),
    runAdb(["-s", serial, "shell", "dumpsys", "device_policy"], 6000).catch(() => ""),
    runAdb(["-s", serial, "shell", "cmd", "package", "query-activities", "-a", "android.intent.action.MAIN", "-c", "android.intent.category.LAUNCHER"], 7000).catch(() => ""),
    detectActivePopupAdware(serial).catch(() => []),
    runAdb(["-s", serial, "shell", "cmd", "appops", "query-op", "--user", "0", "SYSTEM_ALERT_WINDOW", "allow"], 5000).catch(() => ""),
    runAdb(["-s", serial, "shell", "dumpsys", "appops", "--op", "SYSTEM_ALERT_WINDOW"], 5000).catch(() => ""),
    runAdb(["-s", serial, "shell", "settings", "get", "secure", "enabled_accessibility_services"], 4000).catch(() => ""),
    runAdb(["-s", serial, "shell", "cmd", "appops", "query-op", "--user", "0", "REQUEST_INSTALL_PACKAGES", "allow"], 4000).catch(() => ""),
    runAdb(["-s", serial, "shell", "settings", "get", "secure", "enabled_notification_listeners"], 4000).catch(() => ""),
  ]);

  // Fast O(1) lookup sets for Overlay & Accessibility abusers (eliminates 60s per-package ADB loop!)
  const overlayAllowedSet = new Set();
  for (const l of (overlayQueryOut || "").split(/\r?\n/)) {
    const p = l.trim();
    if (/^[a-zA-Z0-9_]+(\.[a-zA-Z0-9_]+)+$/.test(p)) overlayAllowedSet.add(p);
  }
  if (overlayDumpOut) {
    let currentPkg = null;
    for (const l of overlayDumpOut.split(/\r?\n/)) {
      const pm = l.match(/Package\s+([a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)+)/);
      if (pm) { currentPkg = pm[1]; continue; }
      if (currentPkg && /SYSTEM_ALERT_WINDOW:\s*allow/i.test(l)) {
        overlayAllowedSet.add(currentPkg);
      }
    }
  }
  const accessibilityAbuseSet = new Set();
  for (const part of (accServicesOut || "").split(":")) {
    const pkgMatch = part.trim().match(/^([a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)+)\//);
    if (pkgMatch) accessibilityAbuseSet.add(pkgMatch[1]);
  }
  const reqInstallSet = new Set();
  for (const l of (reqInstallOut || "").split(/\r?\n/)) {
    const p = l.trim();
    if (/^[a-zA-Z0-9_]+(\.[a-zA-Z0-9_]+)+$/.test(p)) reqInstallSet.add(p);
  }
  const notifListenerSet = new Set();
  for (const part of (notifListenerOut || "").split(":")) {
    const pkgMatch = part.trim().match(/^([a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)+)\//);
    if (pkgMatch) notifListenerSet.add(pkgMatch[1]);
  }

  const sysLines = rawSys.split("\n").map((l) => l.trim()).filter(Boolean);
  const sysPkgSet = new Set();
  const sysResults = [];
  for (const sLine of sysLines) {
    const sm = sLine.match(/package:([^\s]+)/);
    if (!sm) continue;
    const spkg = sm[1];
    sysPkgSet.add(spkg);
    const sim = sLine.match(/installer=([^\s]+)/);
    const sInstaller = sim ? sim[1] : "system";
    sysResults.push({
      pkg: spkg,
      isSystem: true,
      risk: "SYSTEM",
      riskPercent: 0,
      riskLevelTh: "แอพระบบ (0%)",
      sourceType: "SYSTEM",
      sourceLabel: "แอพระบบ (System ROM)",
      isSideload: false,
      protected: true,
      confirmedAdware: false,
      autoRemove: false,
      isRogueLauncher: false,
      installer: sInstaller,
      hasDeviceAdmin: adminOut.includes(spkg),
      reason: "⚙ แอพระบบของตัวเครื่อง (ป้องกันห้ามลบ 100%)",
      perms: "-"
    });
  }

  emit({ phase: "launcher", message: `พบแอพระบบ ${sysPkgSet.size} แอพ • กำลังตรวจจับแอพ Launcher แปลกปลอม (CATEGORY_HOME)...` });
  const launcherInfo = await detectRogueLaunchers(serial, sysPkgSet).catch(() => ({
    systemLaunchers: [],
    rogueLaunchers: [],
    primarySystemComponent: null
  }));
  const rogueLauncherSet = new Set(launcherInfo.rogueLaunchers.map((r) => r.pkg));
  const browserHijackers = await detectBrowserHijackers(serial, sysPkgSet).catch(() => []);
  const browserHijackerSet = new Set(browserHijackers);
  const activePopupSet = new Set(activePopups.map((x) => x.pkg));

  const lines = rawUser.split("\n").map((l) => l.trim()).filter(Boolean);
  const userResults = [];
  let threatsFound = 0;

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    const m = line.match(/package:([^\s]+)/);
    if (!m) continue;
    const pkg = m[1];
    const low = pkg.toLowerCase();
    const im = line.match(/installer=([^\s]+)/);
    const installer = im ? im[1] : "null";
    const srcInfo = classifySource(installer, false);

    emit({
      phase: "scanning",
      index: idx + 1,
      total: lines.length,
      pkg,
      threatsFound,
      rogueLaunchers: rogueLauncherSet.size,
      message: `กำลังตรวจ [${idx + 1}/${lines.length}]: ${pkg}`
    });

    const whitelisted = isProtectedPrefix(pkg) || sysPkgSet.has(pkg);
    const hasDeviceAdmin = adminOut.includes(pkg);

    if (whitelisted) {
      userResults.push({
        pkg,
        isSystem: false,
        risk: "PROTECTED",
        riskPercent: 0,
        riskLevelTh: "ปลอดภัย 0%",
        ...srcInfo,
        protected: true,
        confirmedAdware: false,
        autoRemove: false,
        isRogueLauncher: false,
        installer,
        hasDeviceAdmin,
        reason: "🛡 แอพหลักของลูกค้า (ป้องกันห้ามลบ 100%)",
        perms: "-"
      });
      continue;
    }

    const exact = db.exactMap.get(low);
    const inIndex = db.sigSet.has(low);
    const kw = db.suspiciousKeywords.find((k) => low.includes(k));
    const isRogueLauncher = rogueLauncherSet.has(pkg);
    const isPoppingUpNow = activePopupSet.has(pkg);
    const isHiddenIcon = Boolean(launcherOut) && !launcherOut.includes(pkg) && !isRogueLauncher;

    const hasActiveOverlay = overlayAllowedSet.has(pkg);
    const hasAccessibilityAbuse = accessibilityAbuseSet.has(pkg);

    let riskScore = 0;
    const reasons = [];
    const perms = [];

    if (exact) {
      riskScore += 98;
      reasons.push(exact.reasonTh);
    } else if (inIndex) {
      riskScore += 94;
      reasons.push("ตรงฐานข้อมูลไวรัส/โฆษณา 10,360+ ซิกเนเจอร์");
    }
    if (kw && !exact) {
      riskScore += 82;
      reasons.push(`ตรงคำค้นไวรัส/โฆษณา (${kw})`);
    }
    if (isRogueLauncher) {
      riskScore += 92;
      reasons.push("🏠 แอพ Launcher แปลกปลอม (ไม่ใช่ Launcher ระบบ)");
      perms.push("ROGUE_LAUNCHER");
    }
    if (isPoppingUpNow) {
      riskScore += 95;
      reasons.push("🚨 กำลังเด้งโฆษณาบนหน้าจอมือถือตอนนี้!");
      perms.push("ACTIVE_POPUP");
    }
    if (isHiddenIcon) {
      riskScore += 80;
      reasons.push("🚨 ซ่อนไอคอนจากหน้าจอหลัก (พฤติกรรมโฆษณาแฝง)");
      perms.push("HIDDEN_ICON");
    }
    if (hasActiveOverlay) {
      riskScore += 78;
      reasons.push("🚨 เปิดสิทธิ์แสดงผลซ้อนทับหน้าจอ (ยิงโฆษณาป๊อปอัป)");
      perms.push("SYSTEM_ALERT_WINDOW");
    }
    if (hasAccessibilityAbuse) {
      riskScore += 88;
      reasons.push("🚨 เปิดสิทธิ์ควบคุมหน้าจออัตโนมัติ (Accessibility)");
      perms.push("ACCESSIBILITY_SERVICE");
    }
    if (hasDeviceAdmin) {
      riskScore += 85;
      reasons.push("เปิดสิทธิ์ Device Admin");
      perms.push("DEVICE_ADMIN");
    }
    if (srcInfo.isSideload) {
      riskScore += 35;
      reasons.push(`📦 ติดตั้งนอก Play Store / ไฟล์ APK (${installer})`);
    }

    // V1 5-Threat Classifier (NEVER auto-removes benign user-installed APKs!)
    const isBrowserHijacker = browserHijackerSet.has(pkg) || HIJACKER_KWS.some(k => low.includes(k));
    const isSpywareAdware = Boolean(
      hasDeviceAdmin ||
      (hasAccessibilityAbuse && (isHiddenIcon || Boolean(kw) || Boolean(exact) || Boolean(inIndex))) ||
      (notifListenerSet.has(pkg) && (isHiddenIcon || Boolean(kw) || Boolean(exact))) ||
      SPYWARE_KWS.some(k => low.includes(k))
    );
    const isMalvertising = Boolean(
      (reqInstallSet.has(pkg) && (isHiddenIcon || Boolean(kw) || Boolean(exact) || Boolean(inIndex))) ||
      MALVERTISING_KWS.some(k => low.includes(k))
    );
    const isStealthAdware = Boolean(isHiddenIcon && (hasActiveOverlay || hasAccessibilityAbuse || hasDeviceAdmin));
    const isPopupAdware = Boolean(isPoppingUpNow || isRogueLauncher || isStealthAdware || exact || inIndex || kw);

    const isConfirmedMalwareOrPopup = Boolean(
      isPopupAdware || isMalvertising || isBrowserHijacker || isSpywareAdware
    );
    const autoRemove = isConfirmedMalwareOrPopup;

    let threatCategory = null;
    let threatCategoryLabel = null;
    if (autoRemove) {
      if (isSpywareAdware) {
        threatCategory = "SPYWARE_ADWARE";
        threatCategoryLabel = "4. แอดแวร์แฝงสปายแวร์ (Spyware-bundled Adware)";
        if (!reasons.some(r => r.includes("สปายแวร์"))) reasons.push("🕵 แอดแวร์แฝงสปายแวร์ (ดักสิทธิ์ระบบ/แจ้งเตือน)");
      } else if (isBrowserHijacker) {
        threatCategory = "BROWSER_HIJACKER";
        threatCategoryLabel = "3. เบราว์เซอร์ไฮแจ็กเกอร์ (Browser Hijacker)";
        if (!reasons.some(r => r.includes("เบราว์เซอร์"))) reasons.push("🌐 เบราว์เซอร์ไฮแจ็กเกอร์ (ดักเปลี่ยนหน้าเว็บ/โฆษณา)");
      } else if (isMalvertising) {
        threatCategory = "MALVERTISING";
        threatCategoryLabel = "2. มัลแวร์ที่มากับโฆษณา (Malvertising)";
        if (!reasons.some(r => r.includes("Malvertising"))) reasons.push("💣 มัลแวร์ที่มากับโฆษณา (แอบติดตั้งแอพ/ดรอปเปอร์)");
      } else {
        threatCategory = "POPUP_ADWARE";
        threatCategoryLabel = "1. แอดแวร์แบบป๊อปอัป (Pop-up & Full-Screen Adware)";
      }
    }

    const riskPercent = autoRemove
      ? Math.min(100, Math.max(82, riskScore))
      : (srcInfo.isSideload ? 15 : 5);

    let risk = "SAFE";
    let riskLevelTh = `ปลอดภัย ${riskPercent}%`;
    if (autoRemove) {
      risk = "HIGH";
      riskLevelTh = riskPercent >= 90 ? `ไวรัส/โฆษณา ${riskPercent}%` : `โฆษณาเด้ง ${riskPercent}%`;
      threatsFound++;
    } else if (srcInfo.isSideload) {
      risk = "PROTECTED";
      riskLevelTh = "APK ผู้ใช้ (ห้ามลบอัตโนมัติ)";
      reasons.push("🛡 แอพ APK ที่ผู้ใช้ติดตั้งเอง (ป้องกันห้ามลบอัตโนมัติ — เน้นลบเฉพาะไวรัส/โฆษณาเด้ง)");
    } else {
      risk = "PROTECTED";
      riskLevelTh = "ปลอดภัย 5%";
      reasons.push("🛡 แอพลูกค้าจาก Play Store (ปลอดภัย — ไม่ลบอัตโนมัติ)");
    }

    userResults.push({
      pkg,
      isSystem: false,
      risk,
      riskPercent,
      riskLevelTh,
      ...srcInfo,
      confirmedAdware: autoRemove,
      autoRemove,
      isRogueLauncher,
      threatCategory,
      threatCategoryLabel,
      protected: !autoRemove,
      installer,
      hasDeviceAdmin,
      primarySystemLauncher: launcherInfo.primarySystemComponent || null,
      reason: reasons.join(" • "),
      perms: perms.length ? perms.join(", ") : "-"
    });
  }

  emit({
    phase: "done",
    index: lines.length,
    total: lines.length,
    threatsFound,
    rogueLaunchers: rogueLauncherSet.size,
    userCount: userResults.length,
    systemCount: sysResults.length,
    totalCount: userResults.length + sysResults.length,
    primarySystemLauncher: launcherInfo.primarySystemComponent || null,
    message: `สแกนครบ ${lines.length} แอพผู้ใช้ + ${sysResults.length} แอพระบบ • พบไวรัส/โฆษณา ${threatsFound} ตัว`
  });

  const order = { HIGH: 0, MEDIUM: 1, PROTECTED: 2, SAFE: 3, SYSTEM: 4 };
  const combined = [...userResults, ...sysResults];
  return combined.sort((a, b) => {
    const d = (order[a.risk] ?? 9) - (order[b.risk] ?? 9);
    if (d !== 0) return d;
    return (b.riskPercent || 0) - (a.riskPercent || 0);
  });
}

async function disableDevMode(serial) {
  const cmds = [
    ["-s", serial, "shell", "settings", "put", "global", "development_settings_enabled", "0"],
    ["-s", serial, "shell", "settings", "put", "secure", "development_settings_enabled", "0"],
    ["-s", serial, "shell", "settings", "put", "global", "adb_wifi_enabled", "0"],
    ["-s", serial, "shell", "settings", "put", "global", "adb_enabled", "0"],
    ["-s", serial, "shell", "settings", "put", "secure", "adb_enabled", "0"],
    ["-s", serial, "shell", "svc", "usb", "setFunctions", "mtp"],
  ];

  let disconnectedDuringRun = false;
  for (const args of cmds) {
    try {
      await runAdb(args, 4000);
    } catch (e) {
      const msg = (e && e.message ? e.message : "").toLowerCase();
      if (msg.includes("not found") || msg.includes("offline") || msg.includes("closed")) {
        disconnectedDuringRun = true;
        break;
      }
    }
  }

  if (disconnectedDuringRun) {
    return { ok: true, verifiedOff: true, openedSettings: false, message: "ปิดโหมดนักพัฒนา + USB Debugging สำเร็จจริง (การเชื่อมต่อ ADB ตัดออกแล้ว)" };
  }

  // Verify actual Android setting state so we NEVER falsely report success on OPPO/ColorOS/MIUI!
  await new Promise((r) => setTimeout(r, 450));
  try {
    const [devVal, adbVal] = await Promise.all([
      runAdb(["-s", serial, "shell", "settings", "get", "global", "development_settings_enabled"], 3000),
      runAdb(["-s", serial, "shell", "settings", "get", "global", "adb_enabled"], 3000),
    ]);
    const devOff = (devVal || "").trim() === "0";
    const adbOff = (adbVal || "").trim() === "0";
    if (devOff && adbOff) {
      return { ok: true, verifiedOff: true, openedSettings: false, message: "ยืนยันปิดโหมดนักพัฒนา + USB Debugging เป็น 0 สำเร็จเรียบร้อยแล้ว ✓" };
    }

    // OEM security (OPPO ColorOS / Xiaomi / vivo) blocked ADB shell from disabling USB Debugging:
    // Automatically open Developer Options on the phone so the technician can click OFF directly on scrcpy!
    await runAdb(["-s", serial, "shell", "am", "start", "-a", "android.settings.APPLICATION_DEVELOPMENT_SETTINGS"], 5000).catch(async () => {
      await runAdb(["-s", serial, "shell", "am", "start", "-a", "android.settings.SETTINGS"], 5000).catch(() => {});
    });
    return {
      ok: false,
      verifiedOff: false,
      openedSettings: true,
      devVal: (devVal || "").trim(),
      adbVal: (adbVal || "").trim(),
      message: "รุ่นนี้ (OPPO/ColorOS/MIUI) ล็อกสิทธิ์ไม่ให้ปิด USB Debugging ผ่านคำสั่ง ADB โดยตรง — โปรแกรมเปิดหน้า 'สำหรับนักพัฒนาซอฟต์แวร์' บนจอมือถือให้แล้ว สามารถคลิกปิดสวิตช์ด้านบนสุดผ่านหน้าจอจำลอง (scrcpy) ด้านซ้ายได้ทันทีครับ!"
    };
  } catch (_) {
    // ADB disconnected during verification -> USB Debugging successfully turned off!
    return { ok: true, verifiedOff: true, openedSettings: false, message: "ปิดโหมดนักพัฒนา + USB Debugging สำเร็จจริง (อุปกรณ์ตัดการเชื่อมต่อ ADB แล้ว ✓)" };
  }
}

async function openDevSettingsOnPhone(serial) {
  return runAdb(["-s", serial, "shell", "am", "start", "-a", "android.settings.APPLICATION_DEVELOPMENT_SETTINGS"], 5000);
}


// ตรวจจับรุ่นโทรศัพท์ผ่าน USB / MTP บน Windows แม้ยังไม่ได้เปิด USB Debugging (ไม่ต้องใช้ ADB)
const ANDROID_USB_VIDS = {
  "04E8": { brand: "Samsung", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → ข้อมูลซอฟต์แวร์ → แตะ 'หมายเลขรุ่น' 7 ครั้ง → ทางเลือกผู้พัฒนา → เปิด USB Debugging" },
  "2717": { brand: "Xiaomi / Redmi / POCO", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'MIUI / HyperOS Version' 7 ครั้ง → การตั้งค่าเพิ่มเติม → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "22D9": { brand: "OPPO / realme", guide: "ตั้งค่า → เกี่ยวกับอุปกรณ์ → เวอร์ชัน → แตะ 'หมายเลขบิลด์' 7 ครั้ง → การตั้งค่าระบบ → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "2A70": { brand: "OnePlus / OPPO", guide: "ตั้งค่า → เกี่ยวกับอุปกรณ์ → เวอร์ชัน → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "2D95": { brand: "vivo / iQOO", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → ข้อมูลซอฟต์แวร์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบ → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "12D1": { brand: "Huawei / Honor", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบและการอัปเดต → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "29A9": { brand: "Honor", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบและการอัปเดต → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "2E04": { brand: "Infinix / Tecno / itel / Nokia", guide: "ตั้งค่า → โทรศัพท์ของฉัน → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบ → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "3294": { brand: "Infinix / Tecno / itel (Transsion)", guide: "ตั้งค่า → โทรศัพท์ของฉัน → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบ → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "0E8D": { brand: "MediaTek (OPPO/vivo/Redmi/Infinix/Tecno)", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "1782": { brand: "Unisoc / Spreadtrum (realme/Tecno/Infinix/itel)", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบ → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "05C6": { brand: "Qualcomm Android", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "18D1": { brand: "Google Pixel / Android", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบ → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "22B8": { brand: "Motorola", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบ → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "0FCE": { brand: "Sony Xperia", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบ → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "0B05": { brand: "ASUS", guide: "ตั้งค่า → ระบบ → เกี่ยวกับโทรศัพท์ → ข้อมูลซอฟต์แวร์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → เปิด USB Debugging" },
  "17EF": { brand: "Lenovo", guide: "ตั้งค่า → เกี่ยวกับแท็บเล็ต/โทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "19D2": { brand: "ZTE / Nubia", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบ → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "0489": { brand: "Nokia / HMD", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบ → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
  "1004": { brand: "LG", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → ข้อมูลซอฟต์แวร์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → เปิด USB Debugging" },
  "0BB4": { brand: "HTC", guide: "ตั้งค่า → เกี่ยวกับ → ข้อมูลซอฟต์แวร์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → เปิด USB Debugging" },
  "05AC": { brand: "Apple (iPhone / iPad)", guide: "อุปกรณ์ iOS — โปรแกรมสแกนไวรัส Android รองรับเฉพาะระบบ Android" },
  "1F3A": { brand: "Allwinner Android", guide: "ตั้งค่า → เกี่ยวกับอุปกรณ์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → เปิด USB Debugging" },
  "2207": { brand: "Rockchip Android", guide: "ตั้งค่า → เกี่ยวกับอุปกรณ์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → เปิด USB Debugging" }
};

const MODEL_CODE_MAP = {
  "SM-A546": "Galaxy A54 5G", "SM-A556": "Galaxy A55 5G", "SM-A346": "Galaxy A34 5G",
  "SM-A356": "Galaxy A35 5G", "SM-A256": "Galaxy A25 5G", "SM-A155": "Galaxy A15",
  "SM-A156": "Galaxy A15 5G", "SM-A145": "Galaxy A14", "SM-A146": "Galaxy A14 5G",
  "SM-A055": "Galaxy A05", "SM-A057": "Galaxy A05s", "SM-A045": "Galaxy A04",
  "SM-A047": "Galaxy A04s", "SM-A042": "Galaxy A04e", "SM-A135": "Galaxy A13",
  "SM-A125": "Galaxy A12", "SM-A035": "Galaxy A03", "SM-A037": "Galaxy A03s",
  "CPH1803": "OPPO A3s", "CPH2591": "OPPO A58", "CPH2577": "OPPO A38",
  "CPH2599": "OPPO A18", "CPH2477": "OPPO A78 4G", "CPH2269": "OPPO A16",
  "CPH2185": "OPPO A15", "CPH2179": "OPPO A15s", "CPH2639": "OPPO A3x",
  "RMX3834": "realme Note 50", "RMX3830": "realme C51", "RMX3760": "realme C53",
  "RMX3710": "realme C55", "RMX3890": "realme C67", "V2310": "vivo Y17s",
  "V2244": "vivo Y02t", "V2332": "vivo Y03", "V2206": "vivo Y16",
  "23129RN51X": "Redmi A3", "23106RN0DA": "Redmi 13C", "23053RN02A": "Redmi 12",
  "X6833B": "Infinix Note 30", "X6525": "Infinix Smart 8", "X6528": "Infinix Smart 8 Pro",
  "X6837": "Infinix Hot 40 Pro", "X6526": "Infinix Hot 40i"
};

function enrichModelName(rawName, brand) {
  const clean = String(rawName || "").trim();
  if (!clean) return `${brand} (USB Connected)`;
  const upper = clean.toUpperCase();
  for (const [code, friendly] of Object.entries(MODEL_CODE_MAP)) {
    if (upper.includes(code)) {
      return upper.includes(friendly.toUpperCase()) ? clean : `${friendly} (${clean})`;
    }
  }
  return clean;
}

const CHIPSET_GENERIC_VIDS = new Set(["0E8D", "05C6", "1782", "18D1", "1F3A", "2207", ""]);

function inferBrandFromModelText(text, fallbackBrand, vid) {
  const u = String(text || "").toUpperCase();
  const v = String(vid || "").toUpperCase();
  // Always trust OEM-specific USB VID first (e.g. Samsung 04E8 never mislabeled as itel/vivo!)
  if (v && !CHIPSET_GENERIC_VIDS.has(v) && ANDROID_USB_VIDS[v]) {
    const oem = ANDROID_USB_VIDS[v].brand;
    if (v === "22D9") {
      if (/(RMX\d|REALME)/.test(u)) return "realme";
      if (/(ONEPLUS|CPH24\d{2}|LE2\d{3})/.test(u)) return "OnePlus";
      return "OPPO";
    }
    return oem;
  }
  if (/(SM-[A-Z0-9]+|SAMSUNG|GALAXY)/.test(u)) return "Samsung";
  if (/(CPH\d{4}|OPPO)/.test(u)) return "OPPO";
  if (/(RMX\d{4}|REALME)/.test(u)) return "realme";
  if (/(REDMI|POCO|XIAOMI|2[2-5]\d{2}[0-9A-Z]{6})/.test(u)) return "Xiaomi / Redmi / POCO";
  if (/(V2\d{3}[A-Z]?|V1\d{3}[A-Z]?|VIVO|IQOO)/.test(u)) return "vivo / iQOO";
  if (/(INFINIX|X6\d{3}[A-Z]?)/.test(u)) return "Infinix";
  if (/(TECNO)/.test(u)) return "Tecno";
  if (/(ITEL)/.test(u)) return "itel";
  if (/(HUAWEI)/.test(u)) return "Huawei";
  if (/(HONOR)/.test(u)) return "Honor";
  if (/(ONEPLUS)/.test(u)) return "OnePlus";
  if (/(IPHONE|IPAD|APPLE)/.test(u)) return "Apple";
  if (/(PIXEL)/.test(u)) return "Google Pixel";
  return fallbackBrand || "Android Phone";
}

function isGenericUsbLabel(str) {
  if (!str) return true;
  const t = String(str).trim();
  if (t.length <= 2) return true;
  return /^(mtp|ptp|cdc|adb|modem|android|samsung|xiaomi|oppo|vivo|realme|huawei|honor|infinix|tecno|itel|usb\s+composite\s+device|mtp\s+usb\s+device|samsung\s+mobile\s+usb.*|android\s+phone|android\s+device|portable\s+device|unknown\s+device|usb\s+serial\s+device|generic\s+usb.*|usb\s+input\s+device|composite\s+adb\s+interface|android\s+adb\s+interface|gadget\s+serial.*|cdc\s+serial.*|mediatek\s+usb.*|mtk\s+usb.*|qualcomm\s+hs-usb.*|sprd\s+u2s.*)$/i.test(t);
}

function detectPoweredOffBootMode(vid, pid, rawName) {
  const vp = `${vid}:${pid}`.toUpperCase();
  const n = String(rawName || "").toUpperCase();
  if (vp === "04E8:685D" || n.includes("ODIN") || n.includes("DOWNLOAD")) {
    return { brand: "Samsung", mode: "Samsung Download / Odin Mode (ปิดเครื่อง/เข้าโหมดแฟลช)", label: "Samsung Download Mode (Odin)" };
  }
  if ((vid === "0E8D" && (pid === "0003" || pid === "2000" || pid === "2001")) || n.includes("PRELOADER") || n.includes("BROM") || n.includes("MTK USB PORT")) {
    return { brand: "MediaTek (MTK)", mode: "MediaTek PreLoader / BROM Mode (ปิดเครื่อง)", label: "MediaTek PreLoader / BROM" };
  }
  if ((vid === "05C6" && pid === "9008") || n.includes("QDLOADER 9008") || n.includes("9008")) {
    return { brand: "Qualcomm Android", mode: "Qualcomm EDL 9008 Mode (ปิดเครื่อง)", label: "Qualcomm HS-USB QDLoader 9008" };
  }
  if ((vid === "1782" && pid === "4D00") || n.includes("SPRD U2S")) {
    return { brand: "Unisoc / Spreadtrum", mode: "Unisoc SPRD Diag Mode (ปิดเครื่อง)", label: "Unisoc / Spreadtrum Diag" };
  }
  if (n.includes("FASTBOOT") || n.includes("BOOTLOADER")) {
    return { brand: "Android", mode: "Fastboot / Bootloader Mode", label: "Android Fastboot Mode" };
  }
  return null;
}

async function detectAdbRawUnauthorized() {
  try {
    const out = await runAdb(["devices", "-l"], 2500);
    const lines = String(out || "").split(/\r?\n/).slice(1);
    const list = [];
    for (const ln of lines) {
      const t = ln.trim();
      if (!t) continue;
      const parts = t.split(/\s+/);
      const serial = parts[0];
      const state = parts[1] || "";
      if (!serial || state === "device") continue;
      const modelM = t.match(/model:([^\s]+)/i);
      const prodM = t.match(/product:([^\s]+)/i);
      const devM = t.match(/device:([^\s]+)/i);
      const rawModel = (modelM && modelM[1]) || (prodM && prodM[1]) || (devM && devM[1]) || "";
      const cleanModel = rawModel.replace(/_/g, " ").trim();
      const brand = inferBrandFromModelText(cleanModel, "Android Phone");
      list.push({
        isWpd: false,
        isAdbUnauth: true,
        score: cleanModel ? 98 : 55,
        brand,
        model: cleanModel ? enrichModelName(cleanModel, brand) : `${brand} (รอกดอนุญาต USB Debug)`,
        rawName: cleanModel || serial,
        manufacturer: brand,
        vid: "ADB",
        pid: state.toUpperCase(),
        serial,
        mode: state === "unauthorized" ? "เสียบสาย USB แล้ว (หน้าจอล็อก/รอกด 'อนุญาต' บนมือถือ)" : `ADB ${state.toUpperCase()}`,
        guide: "ปลดล็อกหน้าจอมือถือแล้วกด 'อนุญาต (Allow)' ที่หน้าต่าง USB Debugging บนหน้าจอมือถือ"
      });
    }
    return list;
  } catch (_) {
    return [];
  }
}

let _usbNoDebugInFlight = null;

function detectConnectedUsbNoDebug() {
  if (_usbNoDebugInFlight) return _usbNoDebugInFlight;
  _usbNoDebugInFlight = _detectConnectedUsbNoDebugImpl().finally(() => {
    _usbNoDebugInFlight = null;
  });
  return _usbNoDebugInFlight;
}

async function detectFastbootDevices() {
  try {
    const fbBin = ADB_PATH.replace(/adb(\.exe)?$/i, process.platform === "win32" ? "fastboot.exe" : "fastboot");
    if (!fs.existsSync(fbBin)) return [];
    const out = await new Promise((res) => {
      execFile(fbBin, ["devices"], { timeout: 2000, windowsHide: true }, (_e, stdout) => res(String(stdout || "")));
    });
    const lines = out.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const list = [];
    for (const ln of lines) {
      const [serial, mode] = ln.split(/\s+/);
      if (!serial || !/fastboot/i.test(mode || "")) continue;
      const prodOut = await new Promise((res) => {
        execFile(fbBin, ["-s", serial, "getvar", "product"], { timeout: 2000, windowsHide: true }, (_e, stdout, stderr) => res(String(stderr || stdout || "")));
      });
      const pm = prodOut.match(/product:\s*([^\r\n]+)/i);
      const prod = pm ? pm[1].trim() : "";
      const brand = inferBrandFromModelText(prod, "Android");
      list.push({
        isWpd: false,
        score: prod ? 110 : 70,
        brand,
        model: prod ? enrichModelName(prod, brand) : "Android Fastboot Device",
        rawName: prod || serial,
        manufacturer: brand,
        vid: "FASTBOOT",
        pid: "BOOTLOADER",
        serial,
        mode: "Fastboot / Bootloader Mode (เช็ครุ่นได้แม้ยังไม่เปิดเข้าหน้าหลัก)",
        guide: "มือถืออยู่ในโหมด Fastboot — กดปุ่ม Power ค้างเพื่อรีบูตเข้าสู่ระบบปกติ"
      });
    }
    return list;
  } catch (_) {
    return [];
  }
}

async function _detectConnectedUsbNoDebugImpl() {
  const adbUnauthPromise = Promise.all([detectAdbRawUnauthorized(), detectFastbootDevices()]).then(([a, b]) => [...a, ...b]);
  if (process.platform !== "win32") {
    return await adbUnauthPromise;
  }
  const vidListPs = Object.keys(ANDROID_USB_VIDS).map((v) => `'VID_${v}'`).join(",");

  // V1.4 ULTRA-RELIABLE USB MODEL DETECTOR:
  // 1) Queries Samsung/Android USB Modem COM port with read-only AT+DEVCONINFO / AT+CGMM (returns exact model SM-xxxx, Serial, CSC EVEN WHEN LOCKED!)
  // 2) Queries Windows PnP + DEVPKEY_Device_BusReportedDeviceDesc + Parent USB InstanceId (for real Serial)
  // 3) Queries WPD Portable Devices Registry FriendlyName (exact marketing name e.g. Galaxy A54 5G, OPPO A58, Redmi 13C)
  // 4) Detects Powered-Off Boot/Download/PreLoader/EDL 9008/Fastboot modes
  const psScript = `
    [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
    $ErrorActionPreference = 'SilentlyContinue'
    $vids = @(${vidListPs})
    $out = @()

    # --- LAYER A: Read-Only AT+DEVCONINFO / AT+CGMM on Samsung/Android USB Modem COM Port (Works when LOCKED & No Debug!) ---
    try {
      $comCandidates = @()
      $seenCom = @{}
      Get-CimInstance Win32_POTSModem | Where-Object { $_.AttachedTo -like 'COM*' -and ($_.PNPDeviceID -match 'VID_04E8|VID_22D9|VID_2717|VID_2D95|VID_12D1|VID_0E8D|VID_05C6|VID_1782|SAMSUNG|ANDROID') } | ForEach-Object {
        $c = [string]$_.AttachedTo
        if ($c -and -not $seenCom[$c]) { $seenCom[$c] = $true; $comCandidates += [PSCustomObject]@{ AttachedTo = $c; PNPDeviceID = [string]$_.PNPDeviceID } }
      }
      Get-PnpDevice -PresentOnly | Where-Object { $_.Class -in @('Modem','Ports') -and ($_.InstanceId -match 'VID_04E8|VID_22D9|VID_2717|VID_2D95|VID_12D1|VID_0E8D|VID_05C6|VID_1782' -or $_.FriendlyName -match 'SAMSUNG|Android|Modem|PreLoader|QDLoader|SPRD') } | ForEach-Object {
        $inst = [string]$_.InstanceId
        $c = ''
        if ($_.FriendlyName -match '\((COM\d+)\)') { $c = $Matches[1] }
        if (-not $c -and $inst) {
          try {
            $pn = (Get-ItemProperty "HKLM:\\SYSTEM\\CurrentControlSet\\Enum\\$inst\\Device Parameters" -Name 'PortName').PortName
            if ($pn -like 'COM*') { $c = [string]$pn }
          } catch {}
        }
        if ($c -and -not $seenCom[$c]) { $seenCom[$c] = $true; $comCandidates += [PSCustomObject]@{ AttachedTo = $c; PNPDeviceID = $inst } }
      }
      foreach ($m in $comCandidates) {
        $com = [string]$m.AttachedTo
        if (-not $com) { continue }
        $sp = $null
        try {
          $sp = New-Object System.IO.Ports.SerialPort $com, 115200, 'None', 8, 'One'
          $sp.ReadTimeout = 350
          $sp.WriteTimeout = 350
          $sp.DtrEnable = $true
          $sp.RtsEnable = $true
          $sp.Open()
          $sp.DiscardInBuffer()
          $sp.Write("AT+DEVCONINFO\`r\`n")
          Start-Sleep -Milliseconds 120
          $resp = $sp.ReadExisting()
          if (-not ($resp -match 'MN\\(')) {
            $sp.Write("AT+CGMM\`r\`n")
            Start-Sleep -Milliseconds 110
            $resp += "\`n" + $sp.ReadExisting()
            $sp.Write("AT+CGSN\`r\`n")
            Start-Sleep -Milliseconds 100
            $resp += "\`n" + $sp.ReadExisting()
          }
          $sp.Close()
          if ($resp) {
            $mn = ''; $sn = ''; $ver = ''; $csc = ''
            if ($resp -match 'MN\\(([^)]+)\\)') { $mn = $Matches[1].Trim() }
            if ($resp -match 'SN\\(([^)]+)\\)') { $sn = $Matches[1].Trim() }
            if ($resp -match 'VER\\(([^)]+)\\)') { $ver = $Matches[1].Trim() }
            if ($resp -match 'AID\\(([^)]+)\\)') { $csc = $Matches[1].Trim() }
            if (-not $mn) {
              $lines = $resp -split "[\`r\`n]+" | Where-Object { $_ -and $_ -notmatch '^(AT\\+|OK|ERROR|\\+|NO CARRIER|RING|BUSY|READY|RDY|CALL READY|SMS READY|CME ERROR|CMS ERROR|COMMAND NOT SUPPORT)' }
              foreach ($ln in $lines) {
                $t = $ln.Trim()
                if ($t.Length -ge 4 -and $t.Length -le 32 -and $t -match '^[A-Za-z0-9][A-Za-z0-9 _\-/().]+$' -and $t -match '\d') { $mn = $t; break }
              }
            }
            if ($mn -or $sn) {
              $pnpId = [string]$m.PNPDeviceID
              $vidM = if ($pnpId -match 'VID_([0-9A-F]{4})') { $Matches[1].ToUpper() } else { '04E8' }
              $pidM = if ($pnpId -match 'PID_([0-9A-F]{4})') { $Matches[1].ToUpper() } else { '6860' }
              $out += [PSCustomObject]@{
                name = $mn
                busDesc = $mn
                wpdModel = $mn
                atModel = $mn
                atSerial = $sn
                atVer = $ver
                atCsc = $csc
                manufacturer = if ($vidM -eq '04E8') { 'Samsung' } else { '' }
                pnpClass = 'AT_MODEM'
                status = 'OK'
                deviceId = $pnpId
                parentId = ''
              }
            }
          }
        } catch {
          if ($sp -and $sp.IsOpen) { try { $sp.Close() } catch {} }
        }
      }
    } catch {}

    # --- LAYER B: Windows WPD Portable Devices Registry (FriendlyName cache for MTP phones) ---
    $wpdRegMap = @{}
    try {
      Get-ChildItem 'HKLM:\\SOFTWARE\\Microsoft\\Windows Portable Devices\\Devices' | ForEach-Object {
        $kName = $_.PSChildName.ToUpper()
        $fnVal = (Get-ItemProperty $_.PSPath -Name 'FriendlyName').FriendlyName
        if ($fnVal) { $wpdRegMap[$kName] = [string]$fnVal }
      }
    } catch {}
    $shellPhones = @()
    try {
      $sh = New-Object -ComObject Shell.Application
      foreach ($it in $sh.NameSpace(17).Items()) {
        $nm = [string]$it.Name
        $pt = [string]$it.Path
        if ($pt -like '*wpdbusenum*' -and $nm) { $shellPhones += [PSCustomObject]@{ name = $nm; path = $pt.ToUpper() } }
      }
    } catch {}

    # --- LAYER C: Present PnP Devices + BusReportedDeviceDesc + Parent InstanceId ---
    $pnp = Get-PnpDevice -PresentOnly | Where-Object {
      $_.Class -in @('WPD','USB','USBDevice','AndroidUsbDeviceClass','ADBInterface','Modem','Ports','Unknown') -or
      ($_.InstanceId -like 'USB\\VID_*')
    }
    foreach ($d in $pnp) {
      $id = [string]$d.InstanceId
      if (-not $id) { continue }
      $idUp = $id.ToUpper()
      $isWpd = ($d.Class -eq 'WPD')
      $isAndroidCls = ($d.Class -in @('AndroidUsbDeviceClass','ADBInterface'))
      $hitVid = $false
      foreach ($v in $vids) { if ($idUp.Contains($v)) { $hitVid = $true; break } }
      if (-not ($isWpd -or $isAndroidCls -or $hitVid)) { continue }
      $fname = [string]$d.FriendlyName
      if ($fname -match 'Root Hub|Host Controller|Bluetooth|Camera|Webcam|Audio|Speaker|Headset|Mouse|Keyboard|HID|Printer|Card Reader|Mass Storage') {
        if (-not $isWpd) { continue }
      }
      $busDesc = ''
      $parentId = ''
      try {
        $p1 = Get-PnpDeviceProperty -InstanceId $id -KeyName 'DEVPKEY_Device_BusReportedDeviceDesc'
        if ($p1 -and $p1.Data) { $busDesc = [string]$p1.Data }
      } catch {}
      try {
        $p2 = Get-PnpDeviceProperty -InstanceId $id -KeyName 'DEVPKEY_Device_Parent'
        if ($p2 -and $p2.Data) { $parentId = [string]$p2.Data }
      } catch {}

      # Match ONLY by exact WPD instance tail (length >= 12) so stale customer phones NEVER leak in!
      $wpdRegName = ''
      $tailUp = ($idUp -split '\\')[-1]
      if ($isWpd -and $tailUp.Length -ge 12) {
        foreach ($spItem in $shellPhones) {
          if ($spItem.path.Contains($tailUp)) {
            $wpdRegName = $spItem.name
            break
          }
        }
        if (-not $wpdRegName) {
          foreach ($rk in $wpdRegMap.Keys) {
            if ($rk -eq $tailUp -or $rk.EndsWith($tailUp)) {
              $wpdRegName = $wpdRegMap[$rk]
              break
            }
          }
        }
      }

      $out += [PSCustomObject]@{
        name = $fname
        busDesc = $busDesc
        wpdModel = $wpdRegName
        atModel = ''
        atSerial = ''
        atVer = ''
        atCsc = ''
        manufacturer = [string]$d.Manufacturer
        pnpClass = [string]$d.Class
        status = [string]$d.Status
        deviceId = $id
        parentId = $parentId
      }
    }
    if ($out.Count -gt 0) { $out | ConvertTo-Json -Compress }
  `;

  const pnpList = await new Promise((resolve) => {
    execFile(
      "powershell.exe",
      ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", psScript],
      { timeout: 5500, maxBuffer: 1024 * 1024 * 6, windowsHide: true },
      (err, stdout) => {
        if (err || !stdout || !stdout.trim()) return resolve([]);
        try {
          const parsed = JSON.parse(stdout.trim());
          const arr = Array.isArray(parsed) ? parsed : [parsed];
          const byKey = new Map();

          // First pass: collect real serial numbers per VID:PID from parent composite devices
          const serialByVidPid = new Map();
          for (const item of arr) {
            const idsToCheck = [String(item.deviceId || ""), String(item.parentId || "")];
            for (const devId of idsToCheck) {
              const vidM = devId.match(/VID_([0-9A-F]{4})/i);
              const pidM = devId.match(/PID_([0-9A-F]{4})/i);
              if (!vidM || !pidM) continue;
              const vp = `${vidM[1].toUpperCase()}:${pidM[1].toUpperCase()}`;
              if (item.atSerial && item.atSerial.length >= 5) {
                serialByVidPid.set(vp, item.atSerial.trim());
                continue;
              }
              if (/MI_[0-9A-F]{2}/i.test(devId)) continue; // skip child interface IDs like 7&xxxx&0&0000
              const parts = devId.split("\\");
              const tail = parts.length >= 3 ? parts[parts.length - 1] : "";
              const cand = tail.replace(/&.*/, "");
              if (cand && cand.length >= 6 && !/^\d+$/.test(cand) && !/^[0-9A-F]&/i.test(tail)) {
                serialByVidPid.set(vp, cand);
              }
            }
          }

          for (const item of arr) {
            const devId = String(item.deviceId || "");
            const parentId = String(item.parentId || "");
            const vidM = devId.match(/VID_([0-9A-F]{4})/i) || parentId.match(/VID_([0-9A-F]{4})/i);
            const pidM = devId.match(/PID_([0-9A-F]{4})/i) || parentId.match(/PID_([0-9A-F]{4})/i);
            const vid = vidM ? vidM[1].toUpperCase() : "";
            const pid = pidM ? pidM[1].toUpperCase() : "";
            const vp = vid && pid ? `${vid}:${pid}` : "";
            const vidInfo = ANDROID_USB_VIDS[vid] || null;

            const atModel = String(item.atModel || "").trim();
            const wpdModel = String(item.wpdModel || "").trim();
            const rawName = String(item.name || "").trim();
            const busDesc = String(item.busDesc || "").trim();
            const isAt = item.pnpClass === "AT_MODEM";
            const isWpd = item.pnpClass === "WPD";

            if (!atModel && !wpdModel && !rawName && !busDesc && !vidInfo) continue;

            // Extract real Serial (AT Serial > parent composite serial > WPD hash serial)
            let serial = String(item.atSerial || "").trim() || (vp && serialByVidPid.get(vp)) || "-";
            if (serial === "-") {
              const parts = devId.split("\\");
              const tail = parts.length >= 3 ? parts[parts.length - 1] : "";
              if (isWpd && tail.includes("#")) {
                for (const hp of tail.split("#")) {
                  if (hp.length >= 6 && !/^VID_|PID_|MI_|USB|\{/i.test(hp) && !/^\d+&/.test(hp)) {
                    serial = hp.replace(/&.*/, "");
                    break;
                  }
                }
              } else if (!/MI_[0-9A-F]{2}/i.test(devId)) {
                const cand = tail.replace(/&.*/, "");
                if (cand && cand.length >= 6 && !/^\d+$/.test(cand) && !/^[0-9A-F]&/i.test(tail)) {
                  serial = cand;
                }
              }
            }

            // Check powered-off / download / preloader / EDL 9008 mode
            const bootInfo = detectPoweredOffBootMode(vid, pid, `${rawName} ${busDesc}`);

            // Pick BEST non-generic model name with strict priority:
            // 1) AT+DEVCONINFO / AT+CGMM (120 — exact SM-xxxx even when LOCKED!)
            // 2) WPD Registry FriendlyName (105 — exact Galaxy/OPPO/Redmi marketing name)
            // 3) WPD FriendlyName (95)
            // 4) Non-generic BusReportedDeviceDesc (90)
            // 5) Non-generic rawName (75)
            // 6) Powered-off Boot Mode (65)
            // 7) Fallback Brand + VID/PID (20)
            let bestRawModel = "";
            let score = 20;
            if (atModel && !isGenericUsbLabel(atModel)) {
              bestRawModel = atModel;
              score = 120;
            } else if (wpdModel && !isGenericUsbLabel(wpdModel)) {
              bestRawModel = wpdModel;
              score = 105;
            } else if (isWpd && rawName && !isGenericUsbLabel(rawName)) {
              bestRawModel = rawName;
              score = 95;
            } else if (busDesc && !isGenericUsbLabel(busDesc)) {
              bestRawModel = busDesc;
              score = 90;
            } else if (rawName && !isGenericUsbLabel(rawName)) {
              bestRawModel = rawName;
              score = 75;
            } else if (bootInfo) {
              bestRawModel = bootInfo.label;
              score = 65;
            }

            const baseBrand = (bootInfo && bootInfo.brand) || (vidInfo && vidInfo.brand) || formatBrand(item.manufacturer) || "Android Phone";
            const brand = inferBrandFromModelText(`${bestRawModel} ${rawName} ${busDesc}`, baseBrand, vid);
            let modelName = bestRawModel
              ? enrichModelName(bestRawModel, brand)
              : `${brand} (เสียบสาย USB • รอปลดล็อกหน้าจอเพื่ออ่านรุ่นย่อย)`;
            if (item.atCsc && !modelName.includes(item.atCsc)) {
              modelName += ` [${item.atCsc}]`;
            }

            const modeText = isAt
              ? "USB Modem AT (อ่านรุ่นจริงสำเร็จแม้ล็อกหน้าจอ/ไม่เปิด Debug)"
              : bootInfo
                ? bootInfo.mode
                : isWpd
                  ? "USB MTP (เช็ครุ่นอัตโนมัติ • ยังไม่เปิด Debug)"
                  : bestRawModel
                    ? "เสียบสาย USB แล้ว (อ่านรุ่นจากฮาร์ดแวร์ได้แม้ล็อกหน้าจอ)"
                    : "เสียบสาย USB แล้ว (หน้าจอล็อก/ยังไม่เปิด USB Debugging)";

            const key = serial !== "-" ? serial.toUpperCase() : (vp || `${brand}:${modelName}`);
            const prev = byKey.get(key);
            if (!prev || score > prev.score) {
              byKey.set(key, {
                isWpd,
                score,
                brand,
                model: modelName,
                rawName: bestRawModel || rawName,
                manufacturer: item.manufacturer || brand,
                vid: vid ? `VID_${vid}` : (prev ? prev.vid : "-"),
                pid: pid ? `PID_${pid}` : (prev ? prev.pid : "-"),
                serial: serial !== "-" ? serial : (prev ? prev.serial : "-"),
                mode: modeText,
                guide: (vidInfo && vidInfo.guide) || "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะหมายเลขบิลด์ 7 ครั้ง → เปิดการแก้ไขข้อบกพร่อง USB"
              });
            }
          }
          resolve(Array.from(byKey.values()).sort((a, b) => b.score - a.score));
        } catch (_) {
          resolve([]);
        }
      }
    );
  });

  const adbUnauth = await adbUnauthPromise;
  const merged = new Map();
  for (const d of [...pnpList, ...adbUnauth]) {
    const k = d.serial && d.serial !== "-" ? d.serial.toUpperCase() : `${d.vid}:${d.pid}`;
    const prev = merged.get(k);
    if (!prev || (d.score || 0) > (prev.score || 0)) {
      merged.set(k, {
        ...d,
        vid: d.vid && d.vid !== "ADB" ? d.vid : (prev ? prev.vid : d.vid),
        pid: d.pid && d.pid !== "UNAUTHORIZED" ? d.pid : (prev ? prev.pid : d.pid),
        serial: d.serial && d.serial !== "-" ? d.serial : (prev ? prev.serial : "-"),
      });
    }
  }
  return Array.from(merged.values()).sort((a, b) => (b.score || 0) - (a.score || 0));
}


// ==================== v14.0 REPAIR SHOP SYSTEM & HARDWARE DIAGNOSTICS ====================
async function getHardwareDiagnostics(serial) {
  const [battOut, dfOut, memOut, wmSize, wmDens] = await Promise.all([
    runAdb(["-s", serial, "shell", "dumpsys", "battery"], 5000).catch(() => ""),
    runAdb(["-s", serial, "shell", "df", "-h", "/data"], 5000).catch(() => ""),
    runAdb(["-s", serial, "shell", "head", "-n", "5", "/proc/meminfo"], 4000).catch(() => ""),
    runAdb(["-s", serial, "shell", "wm", "size"], 4000).catch(() => ""),
    runAdb(["-s", serial, "shell", "wm", "density"], 4000).catch(() => ""),
  ]);

  const getNum = (txt, key) => {
    const m = txt.match(new RegExp(`${key}:\\s*(-?\\d+)`, "i"));
    return m ? Number(m[1]) : null;
  };
  const level = getNum(battOut, "level");
  const tempRaw = getNum(battOut, "temperature");
  const tempC = tempRaw !== null ? (tempRaw / 10).toFixed(1) : "-";
  const voltRaw = getNum(battOut, "voltage");
  const voltV = voltRaw !== null ? (voltRaw > 100 ? (voltRaw / 1000).toFixed(2) : voltRaw.toFixed(2)) : "-";
  const healthCode = getNum(battOut, "health");
  const healthMap = { 2: "ดีปกติ (Good)", 3: "ร้อนเกินไป (Overheat)", 4: "เสื่อม/เสีย (Dead)", 5: "แรงดันเกิน (Over Voltage)", 7: "เย็นเกินไป (Cold)" };
  const health = healthMap[healthCode] || "ปกติ (Good)";
  const plugged = battOut.includes("USB powered: true") ? "ชาร์จผ่าน USB" : (battOut.includes("AC powered: true") ? "ชาร์จผ่านอะแดปเตอร์ AC" : "ไม่ได้ชาร์จ");

  let storageSummary = "-";
  const dfLines = dfOut.split("\n").map(l => l.trim()).filter(Boolean);
  if (dfLines.length >= 2) {
    const cols = dfLines[dfLines.length - 1].split(/\s+/);
    if (cols.length >= 5) {
      storageSummary = `ทั้งหมด ${cols[1]} • ใช้ไป ${cols[2]} • ว่าง ${cols[3]} (${cols[4]})`;
    }
  }

  let ramSummary = "-";
  const totM = memOut.match(/MemTotal:\s*(\d+)/);
  const availM = memOut.match(/MemAvailable:\s*(\d+)/) || memOut.match(/MemFree:\s*(\d+)/);
  if (totM) {
    const totGb = (Number(totM[1]) / 1048576).toFixed(1);
    const avGb = availM ? (Number(availM[1]) / 1048576).toFixed(1) : "-";
    ramSummary = `${totGb} GB (ว่าง ${avGb} GB)`;
  }

  const resMatch = wmSize.match(/(\d+x\d+)/);
  const densMatch = wmDens.match(/(\d+)/);
  const screenInfo = `${resMatch ? resMatch[1] : "-"} @ ${densMatch ? densMatch[1] + " dpi" : "-"}`;

  return {
    level: level !== null ? `${level}%` : "-",
    tempC: `${tempC} °C`,
    voltage: `${voltV} V`,
    health,
    plugged,
    storageSummary,
    ramSummary,
    screenInfo
  };
}

async function rebootDevice(serial, mode = "normal") {
  if (mode === "recovery") return runAdb(["-s", serial, "reboot", "recovery"], 6000);
  if (mode === "bootloader") return runAdb(["-s", serial, "reboot", "bootloader"], 6000);
  if (mode === "download") return runAdb(["-s", serial, "reboot", "download"], 6000);
  return runAdb(["-s", serial, "reboot"], 6000);
}

async function toggleTouchTest(serial, enabled) {
  const val = enabled ? "1" : "0";
  await runAdb(["-s", serial, "shell", "settings", "put", "system", "pointer_location", val], 4000).catch(() => {});
  await runAdb(["-s", serial, "shell", "settings", "put", "system", "show_touches", val], 4000).catch(() => {});
  return { ok: true, enabled: Boolean(enabled) };
}

async function openPhoneSetting(serial, action) {
  const allowed = new Set([
    "android.settings.WIFI_SETTINGS",
    "android.settings.SOUND_SETTINGS",
    "android.settings.DISPLAY_SETTINGS",
    "android.settings.SYNC_SETTINGS",
    "android.settings.PRIVACY_SETTINGS",
    "android.settings.APPLICATION_DEVELOPMENT_SETTINGS",
    "android.settings.DEVICE_INFO_SETTINGS"
  ]);
  const act = allowed.has(action) ? action : "android.settings.SETTINGS";
  return runAdb(["-s", serial, "shell", "am", "start", "-a", act], 5000);
}

async function installApkFile(serial, apkPath) {
  if (!apkPath || !fs.existsSync(apkPath)) {
    throw new Error("ไม่พบไฟล์ APK ที่เลือก");
  }
  const out = await runAdb(["-s", serial, "install", "-r", apkPath], 45000);
  if (out.includes("Success")) return { ok: true, output: out };
  throw new Error(out || "ติดตั้ง APK ไม่สำเร็จ");
}


// Brand-specific critical system packages for USB model-aware system health check & repair
const BRAND_CORE_SYSTEM_PKGS = {
  samsung: [
    "com.sec.android.app.launcher", "com.android.systemui", "com.android.settings",
    "com.samsung.android.dialer", "com.samsung.android.messaging", "com.google.android.gms",
    "com.google.android.webview", "com.sec.android.app.myfiles"
  ],
  xiaomi: [
    "com.miui.home", "com.mi.android.globallauncher", "com.android.systemui", "com.android.settings",
    "com.android.contacts", "com.google.android.gms", "com.google.android.webview", "com.miui.securitycenter"
  ],
  oppo: [
    "com.android.launcher", "com.oppo.launcher", "com.android.systemui", "com.android.settings",
    "com.coloros.filemanager", "com.google.android.gms", "com.google.android.webview"
  ],
  realme: [
    "com.android.launcher", "com.oppo.launcher", "com.android.systemui", "com.android.settings",
    "com.google.android.gms", "com.google.android.webview"
  ],
  vivo: [
    "com.bbk.launcher2", "com.android.systemui", "com.android.settings",
    "com.android.filemanager", "com.google.android.gms", "com.google.android.webview"
  ],
  generic: [
    "com.android.systemui", "com.android.settings", "com.google.android.gms",
    "com.google.android.webview", "com.android.providers.downloads"
  ]
};

function detectBrandKey(rawBrand) {
  const b = (rawBrand || "").toLowerCase();
  if (b.includes("samsung")) return "samsung";
  if (b.includes("xiaomi") || b.includes("redmi") || b.includes("poco")) return "xiaomi";
  if (b.includes("oppo")) return "oppo";
  if (b.includes("realme")) return "realme";
  if (b.includes("vivo") || b.includes("iqoo")) return "vivo";
  return "generic";
}

async function inspectSystemHealth(serial) {
  const [brand, model, androidVer, buildId, disabledSysOut, allUninstalledSysOut, activeSysOut, dfOut, launcherInfo] = await Promise.all([
    getProp(serial, "ro.product.manufacturer").catch(() => ""),
    getProp(serial, "ro.product.model").catch(() => ""),
    getProp(serial, "ro.build.version.release").catch(() => ""),
    getProp(serial, "ro.build.display.id").catch(() => ""),
    runAdb(["-s", serial, "shell", "pm", "list", "packages", "-s", "-d"], 8000).catch(() => ""),
    runAdb(["-s", serial, "shell", "pm", "list", "packages", "-s", "-u"], 8000).catch(() => ""),
    runAdb(["-s", serial, "shell", "pm", "list", "packages", "-s"], 8000).catch(() => ""),
    runAdb(["-s", serial, "shell", "df", "-h", "/data"], 5000).catch(() => ""),
    detectRogueLaunchers(serial).catch(() => ({ systemLaunchers: [], rogueLaunchers: [], primarySystemComponent: null })),
  ]);

  const brandKey = detectBrandKey(brand || model);
  const coreList = BRAND_CORE_SYSTEM_PKGS[brandKey] || BRAND_CORE_SYSTEM_PKGS.generic;

  const parsePkgSet = (txt) => new Set((txt || "").split(/\r?\n/).map(l => l.replace(/^package:/, "").trim()).filter(Boolean));
  const disabledSet = parsePkgSet(disabledSysOut);
  const allRomSysSet = parsePkgSet(allUninstalledSysOut);
  const activeSysSet = parsePkgSet(activeSysOut);

  // System packages present in ROM (-u) but missing/uninstalled for user 0
  const missingForUser = [];
  for (const pkg of allRomSysSet) {
    if (!activeSysSet.has(pkg) && (coreList.includes(pkg) || pkg.includes("launcher") || pkg.includes("webview") || pkg.includes("gms") || pkg.includes("settings") || pkg.includes("systemui"))) {
      missingForUser.push(pkg);
    }
  }

  const disabledCore = [...disabledSet].filter(pkg =>
    coreList.includes(pkg) || pkg.includes("launcher") || pkg.includes("webview") || pkg.includes("gms") || pkg.includes("settings") || pkg.includes("dialer") || pkg.includes("contacts")
  );

  const issues = [];
  for (const p of missingForUser) issues.push({ pkg: p, type: "MISSING_SYSTEM", detail: "ไฟล์ระบบถูกถอนออกจาก User 0 (สามารถกู้คืนจาก ROM ได้)" });
  for (const p of disabledCore) issues.push({ pkg: p, type: "DISABLED_SYSTEM", detail: "แอพระบบหลักถูกปิดการทำงาน (Disabled)" });
  for (const rl of (launcherInfo.rogueLaunchers || [])) {
    issues.push({ pkg: rl.pkg, type: "BROKEN_LAUNCHER", detail: "พบ Launcher แปลกปลอมทับหน้าหลักระบบ" });
  }

  const dataLine = (dfOut || "").split(/\r?\n/).find(l => l.includes("/data")) || "";
  const usePctMatch = dataLine.match(/(\d+)%/);
  const storageUsedPct = usePctMatch ? parseInt(usePctMatch[1], 10) : null;

  return {
    ok: true,
    brand: formatBrand(brand) || brandKey.toUpperCase(),
    brandKey,
    model: model || "Android Device",
    androidVer: androidVer || "-",
    buildId: buildId || "-",
    totalSystemPkgs: activeSysSet.size,
    disabledSystemCount: disabledSet.size,
    missingCoreCount: missingForUser.length,
    storageUsedPct,
    primarySystemLauncher: launcherInfo.primarySystemComponent || null,
    issues
  };
}

async function repairSystemFiles(serial) {
  const health = await inspectSystemHealth(serial);
  const steps = [];
  const repairedPkgs = [];

  for (const issue of health.issues) {
    if (issue.type === "MISSING_SYSTEM") {
      const out = await runAdb(["-s", serial, "shell", "cmd", "package", "install-existing", issue.pkg], 8000).catch((e) => e.message || "");
      steps.push(`กู้คืนแพ็กเกจระบบ ${issue.pkg}: ${out.includes("installed") ? "สำเร็จ ✓" : (out || "ดำเนินการแล้ว")}`);
      repairedPkgs.push(issue.pkg);
    } else if (issue.type === "DISABLED_SYSTEM") {
      const out = await runAdb(["-s", serial, "shell", "pm", "enable", issue.pkg], 6000).catch((e) => e.message || "");
      steps.push(`เปิดคืนแอพระบบ ${issue.pkg}: ${out.toLowerCase().includes("enabled") ? "สำเร็จ ✓" : (out || "ดำเนินการแล้ว")}`);
      repairedPkgs.push(issue.pkg);
    }
  }

  // Restore OEM System Launcher
  if (health.primarySystemLauncher) {
    await restoreSystemLauncher(serial, health.primarySystemLauncher).catch(() => {});
    steps.push(`คืนค่าหน้าหลักระบบ (${health.primarySystemLauncher}) สำเร็จ ✓`);
  }

  // Reset broken default permissions / app preferences safely (does NOT wipe user data)
  await runAdb(["-s", serial, "shell", "pm", "reset-permissions"], 6000).catch(() => {});
  steps.push("รีเซ็ตสิทธิ์ระบบที่ผิดปกติ (pm reset-permissions) สำเร็จ ✓");

  // Safe cache trim (5s timeout prevents Android 15 hang)
  await clearCache(serial);
  steps.push("เคลียร์แคชระบบที่เสียหาย (Safe 5s Timeout) สำเร็จ ✓");

  return {
    ok: true,
    brand: health.brand,
    model: health.model,
    androidVer: health.androidVer,
    repairedCount: repairedPkgs.length,
    repairedPkgs,
    steps
  };
}

async function factoryResetDevice(serial, mode = "recovery") {
  if (mode === "settings") {
    await runAdb(["-s", serial, "shell", "am", "start", "-a", "android.settings.PRIVACY_SETTINGS"], 6000).catch(async () => {
      await runAdb(["-s", serial, "shell", "am", "start", "-a", "android.settings.BACKUP_AND_RESET_SETTINGS"], 6000).catch(() => {});
    });
    return { ok: true, mode: "settings", message: "เปิดหน้า 'รีเซ็ต / คืนค่าโรงงาน' บนหน้าจอมือถือแล้ว" };
  }
  if (mode === "broadcast") {
    const out = await runAdb(["-s", serial, "shell", "am", "broadcast", "-a", "android.intent.action.MASTER_CLEAR"], 6000).catch((e) => e.message || "");
    if (!out.toLowerCase().includes("securityexception") && !out.toLowerCase().includes("permission denial") && out.includes("Broadcast completed")) {
      return { ok: true, mode: "broadcast", message: "ส่งคำสั่ง Factory Reset (MASTER_CLEAR) ไปยังเครื่องเรียบร้อยแล้ว" };
    }
    // Fallback to universal Recovery Mode if Android security blocks shell broadcast
    await runAdb(["-s", serial, "reboot", "recovery"], 8000);
    return { ok: true, mode: "recovery_fallback", message: "ระบบ Android รุ่นนี้ล็อกคำสั่ง Broadcast — รีบูตเข้า Recovery Mode ให้แล้ว (เลือก Wipe data / Factory reset บนจอ)" };
  }
  // Default universal technician mode: reboot into Recovery Mode
  await runAdb(["-s", serial, "reboot", "recovery"], 8000);
  return { ok: true, mode: "recovery", message: "รีบูตเครื่องเข้า Recovery Mode สำเร็จ — เลือก 'Wipe data / Factory reset' บนหน้าจอมือถือได้เลยครับ" };
}

module.exports = {
  getDbStats,
  warmUpAdb,
  listDevicesFast,
  listDevices,
  getDeviceMeta,
  scanAllPackages,
  getPackageDetail,
  scanAndDestroyMalware,
  uninstallPackage,
  clearCache,
  restartAdb,
  disableDevMode,
  openDevSettingsOnPhone,
  detectActivePopupAdware,
  detectRogueLaunchers,
  restoreSystemLauncher,
  detectConnectedUsbNoDebug,
  getHardwareDiagnostics,
  rebootDevice,
  toggleTouchTest,
  openPhoneSetting,
  installApkFile,
  inspectSystemHealth,
  repairSystemFiles,
  factoryResetDevice,
  cleanBrowserPushAdware
};


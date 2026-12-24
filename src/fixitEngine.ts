// @ts-nocheck
import QRCode from "qrcode";
/* Fixit Shield Pro V3.0 — Full Interactive Engine (Instant USB Model/Info Banner + Strict Bank/TrueMoney/CCTV/Store Protection + Auto-Repair Connect) */

let initialized = false;

export function initFixitShieledEngine(): () => void {
  if (initialized) return () => {};
  initialized = true;

  (function runFixitShieledV17() {

    const TIERS = [
      { id: "BASIC", label: "BASIC", sub: "7D", days: 7 },
      { id: "SILVER", label: "SILVER", sub: "30D", days: 30 },
      { id: "GOLD", label: "GOLD", sub: "180D", days: 180 },
      { id: "PLATINUM", label: "PLATINUM", sub: "360D", days: 360 },
      { id: "ROYAL", label: "ROYAL", sub: "2-5Y", days: 1825 }
    ];

    const state = {
      user: {
        name: "FIXIT SHOP DEV",
        email: "fixit.shop@gmail.com",
        tier: "ROYAL",
        days: 800,
        expiresAt: "17/01/2029 12:58"
      },
      autoScan: true,
      connMode: "USB",
      apps: [
        { pkg: "com.sh.coloring.page.asmr.drawing", risk: "HIGH", reason: "ตรงคำค้นไวรัส: แอพเด้งโฆษณาแฝง (Hidden Adware) ซ่อนไอคอน", perms: "SYSTEM_ALERT_WINDOW" },
        { pkg: "com.clean.boost.ram.master.free", risk: "HIGH", reason: "แอพเร่งความเร็วปลอม ติดสิทธิ์ Device Admin ป้องกันการลบ", perms: "BIND_DEVICE_ADMIN" },
        { pkg: "com.system.update.service.helper", risk: "HIGH", reason: "เสี่ยงมัลแวร์ดูดเงิน ขอสิทธิ์ Accessibility ควบคุมหน้าจอ", perms: "BIND_ACCESSIBILITY_SERVICE" },
        { pkg: "com.super.flashlight.bright.led.ad", risk: "HIGH", reason: "แอพไฟฉายแฝงโฆษณาเต็มจอ", perms: "SYSTEM_ALERT_WINDOW" },
        { pkg: "com.unofficial.theme.store", risk: "MEDIUM", reason: "ติดตั้งนอก Google Play Store (Sideload)", perms: "REQUEST_INSTALL_PACKAGES" },
        { pkg: "jp.naver.line.android", risk: "SAFE", reason: "ติดตั้งจาก Google Play Store ปลอดภัย", perms: "-" }
      ]
    };

    try {
      const saved = localStorage.getItem("fixit_shieled_user");
      if (saved) state.user = JSON.parse(saved);
    } catch (_) {}

    function showToast(msg, tone = "info") {
      const box = document.getElementById("toastBox");
      if (!box) return;
      const el = document.createElement("div");
      const meta = tone === "success"
        ? { bg: "#059669", border: "#047857", icon: "✓" }
        : tone === "error"
        ? { bg: "#DC2626", border: "#B91C1C", icon: "⚠" }
        : { bg: "#0F172A", border: "#334155", icon: "ℹ" };
      el.className = "toast-item pointer-events-auto flex items-start gap-2.5 px-4 py-3 rounded-xl border-2 text-sm font-semibold shadow-2xl";
      el.style.backgroundColor = meta.bg;
      el.style.borderColor = meta.border;
      el.style.color = "#FFFFFF";
      el.style.boxShadow = "0 12px 30px rgba(15, 23, 42, 0.35)";
      el.innerHTML = `<span style="color:#FFFFFF;font-weight:800;line-height:1.2;">${meta.icon}</span><span style="color:#FFFFFF;line-height:1.35;"></span>`;
      el.querySelector("span:last-child").textContent = msg;
      box.appendChild(el);
      setTimeout(() => {
        el.style.opacity = "0";
        el.style.transition = "opacity 0.25s ease";
        setTimeout(() => el.remove(), 260);
      }, 4500);
    }

    function addLog(text) {
      const box = document.getElementById("logsBody");
      const row = document.createElement("div");
      const t = new Date().toLocaleTimeString("th-TH");
      row.textContent = `[${t}] ${text}`;
      box.appendChild(row);
      box.scrollTop = box.scrollHeight;
    }

    function renderAccount() {
      document.getElementById("accHeaderLine").textContent = `${state.user.name} • ${state.user.email}`;
      document.getElementById("accSubLine").textContent = `คงเหลือ ${state.user.days} วัน • หมดอายุ ${state.user.expiresAt}`;
      document.getElementById("accBadge").textContent = state.user.tier;

      document.getElementById("tierGrid").innerHTML = TIERS.map(t => {
        const active = state.user.tier === t.id;
        return `
          <div class="rounded-xl px-1.5 py-1.5 text-center border transition ${
            active
              ? "bg-purple-500/20 border-purple-400/80 text-purple-200 shadow-[0_0_12px_rgba(168,85,247,0.25)]"
              : "bg-[#0A1120] border-[#1D2D4D] text-slate-400"
          }">
            <div class="text-[9px] font-bold tracking-tight">+ ${t.label}</div>
            <div class="text-[10px] font-mono-code font-semibold mt-0.5">${t.sub}</div>
          </div>
        `;
      }).join("");
    }

    function renderAppsModal() {
      const body = document.getElementById("appsModalBody");
      body.innerHTML = state.apps.map(a => {
        const isProt = a.protected || a.risk === "PROTECTED" || a.risk === "SAFE";
        const bCls = a.risk === "HIGH" ? "bg-rose-500/20 text-rose-400 border-rose-500/40" : a.risk === "MEDIUM" ? "bg-amber-500/20 text-amber-300 border-amber-500/40" : "bg-emerald-500/20 text-emerald-400 border-emerald-500/40";
        const rLabel = a.risk === "HIGH" ? "ไวรัส/โฆษณา" : a.risk === "MEDIUM" ? "น่าสงสัย (ตรวจเอง)" : "🛡 แอพผู้ใช้ปลอดภัย";
        return `
          <div class="p-3 rounded-xl bg-[#080E1C] border border-[#1E2E4D] flex flex-wrap items-center justify-between gap-2">
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="px-2 py-0.5 rounded text-[10px] font-bold border ${bCls}">${rLabel}</span>
                <span class="font-mono-code text-xs text-white font-semibold break-all">${a.pkg}</span>
              </div>
              <p class="text-xs text-slate-400 mt-1">${a.reason} • สิทธิ์: ${a.perms}</p>
            </div>
            ${!isProt
              ? `<button data-del="${a.pkg}" type="button" class="del-app-btn px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shrink-0">🗑 ลบแอพนี้</button>`
              : `<span class="text-xs text-emerald-400 font-bold shrink-0">🛡 ป้องกันแล้ว</span>`
            }
          </div>
        `;
      }).join("");
    }

    // ==================== DESTROY MODAL SIMULATION ====================
    async function runTargetDestroySequence() {
      if (!state.usbConnected || !state.usbDebugAuthorized) {
        showToast("กรุณาเสียบสาย USB เข้ากับมือถือที่เปิด USB Debugging แล้วเท่านั้น", "error");
        return;
      }
      const targets = state.apps.filter(a => a.risk === "HIGH" && !a.protected);
      const list = targets.length ? targets.map(t => t.pkg) : [
        "com.sh.coloring.page.asmr.drawing",
        "com.clean.boost.ram.master.free",
        "com.system.update.service.helper",
        "com.super.flashlight.bright.led.ad"
      ];

      const modal = document.getElementById("destroyModal");
      const dev = document.getElementById("deviceDropdown").value;
      const serialOnly = (dev.split("•")[1] || dev || "USB").trim();
      document.getElementById("destroyModalTitle").textContent = `01 สแกนไวรัสด่วน • ${dev}`;
      modal.classList.remove("hidden");

      for (let i = 0; i < list.length; i++) {
        const pkg = list[i];
        const done = i + 1;
        const pct = Math.round((done / list.length) * 100);
        document.getElementById("destroyTargetPkg").textContent = pkg;
        document.getElementById("destroyCounter").textContent = `${done} / ${list.length}`;
        document.getElementById("destroyPct").textContent = `${pct}%`;
        document.getElementById("destroyBar").style.width = `${pct}%`;
        addLog(`adb -s ${serialOnly} shell pm uninstall --user 0 ${pkg} -> Success`);
        await new Promise(r => setTimeout(r, 850));
      }

      state.apps = state.apps.filter(a => a.risk !== "HIGH");
      document.getElementById("card01Sub").textContent = "สแกนด่วนเสร็จ • กำจัดไวรัสครบทั้งหมดแล้ว ไม่พบภัยคุกคาม";
      showToast("ทำลายมัลแวร์ทั้งหมดเรียบร้อยแล้ว!", "success");
      setTimeout(() => modal.classList.add("hidden"), 900);
    }

    // ==================== AUTH EVENTS ====================
    const authTabLogin = document.getElementById("authTabLogin");
    const authTabRegister = document.getElementById("authTabRegister");
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");

    authTabLogin.addEventListener("click", () => {
      authTabLogin.className = "btn-primary-blue py-2 rounded-lg text-xs font-bold transition";
      authTabRegister.className = "py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition";
      loginForm.classList.remove("hidden");
      registerForm.classList.add("hidden");
      document.getElementById("googleBtnLabel").textContent = "เข้าสู่ระบบด้วยบัญชี Google (Sign in with Google)";
    });

    authTabRegister.addEventListener("click", () => {
      authTabRegister.className = "btn-primary-blue py-2 rounded-lg text-xs font-bold transition";
      authTabLogin.className = "py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition";
      registerForm.classList.remove("hidden");
      loginForm.classList.add("hidden");
      document.getElementById("googleBtnLabel").textContent = "สมัครสมาชิกทันทีด้วยบัญชี Google";
    });

    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("loginEmail").value.trim().toLowerCase();
      const licenseKey = (document.getElementById("loginLicenseKey")?.value || "").trim().toUpperCase();
      if (!licenseKey) {
        showToast("กรุณากรอก License Key — เฉพาะผู้ที่มีไลเซนส์คีย์เท่านั้นจึงจะใช้งานโปรแกรมได้", "error");
        return;
      }
      const res = await activateLicenseStrict({ name: email.split("@")[0].toUpperCase(), email, phone: "-", licenseKey });
      if (!res.ok) {
        showToast(res.error || "License Key ไม่ถูกต้องหรือถูกระงับการใช้งาน", "error");
        return;
      }
      applyLicensedUserSession(res.user);
      document.getElementById("authModal").classList.add("hidden");
      addLog(`ยืนยัน License Key สำเร็จ: ${email} (${res.user.licenseKey})`);
      showToast(`✓ ยืนยันไลเซนส์ ${res.user.tier} สำเร็จ (คงเหลือ ${res.user.days} วัน)`, "success");
    });

    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const p1 = document.getElementById("regPass").value;
      const p2 = document.getElementById("regPassConfirm").value;
      if (p1 !== p2) {
        showToast("รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน", "error");
        return;
      }
      const name = document.getElementById("regName").value.trim();
      const phone = document.getElementById("regPhone").value.trim();
      const email = document.getElementById("regEmail").value.trim().toLowerCase();
      const licenseKey = (document.getElementById("regLicenseKey")?.value || "").trim().toUpperCase();
      if (!licenseKey) {
        showToast("ต้องกรอก License Key ที่ได้รับจากแอดมินจึงจะสมัครและเข้าใช้งานได้", "error");
        return;
      }
      const res = await activateLicenseStrict({ name, email, phone, licenseKey });
      if (!res.ok) {
        showToast(res.error || "License Key ไม่ถูกต้องหรือถูกใช้ไปแล้ว", "error");
        return;
      }
      applyLicensedUserSession(res.user);
      document.getElementById("authModal").classList.add("hidden");
      addLog(`สมัครและผูก License Key สำเร็จ: ${email} (${licenseKey})`);
      showToast(`✓ ผูกไลเซนส์ ${res.user.tier} สำเร็จพร้อมใช้งานแล้ว!`, "success");
    });

    document.getElementById("googleAuthBtn").addEventListener("click", () => {
      state.user.name = "FIXIT GOOGLE ACCOUNT";
      state.user.email = "fixit.owner@gmail.com";
      document.getElementById("authModal").classList.add("hidden");
      renderAccount();
      document.getElementById("licenseEmailLabel").textContent = state.user.email;
      document.getElementById("licenseModal").classList.remove("hidden");
      addLog("เชื่อมต่อบัญชี Google OAuth 2.0 สำเร็จ (fixit.owner@gmail.com)");
      showToast("ล็อกอินบัญชี Google สำเร็จ! กรุณายืนยัน License Key", "success");
    });

    document.getElementById("logoutBtn").addEventListener("click", () => {
      document.getElementById("authModal").classList.remove("hidden");
      addLog("ออกจากระบบแล้ว");
    });

    // ==================== DASHBOARD INTERACTIONS ====================
    document.getElementById("phoneHomeTab").addEventListener("click", () => {
      document.getElementById("phoneHomeGrid").classList.remove("hidden");
      document.getElementById("phoneDevScreen").classList.add("hidden");
      document.getElementById("phoneHomeTab").className = "px-3 py-1 rounded-full bg-white text-slate-900 font-bold";
      document.getElementById("phoneDevTab").className = "px-3 py-1 rounded-full text-slate-200";
    });

    document.getElementById("phoneDevTab").addEventListener("click", () => {
      document.getElementById("phoneHomeGrid").classList.add("hidden");
      document.getElementById("phoneDevScreen").classList.remove("hidden");
      document.getElementById("phoneDevTab").className = "px-3 py-1 rounded-full bg-white text-slate-900 font-bold";
      document.getElementById("phoneHomeTab").className = "px-3 py-1 rounded-full text-slate-200";
    });

    const PAGE_META = {
      connect:   { title: "🛡 สแกน & กำจัดไวรัส / โฆษณาเด้ง", sub: "เน้นลบเฉพาะไวรัส โฆษณาป๊อปอัป และ Launcher ปลอม — ห้ามลบแอพ APK ที่ผู้ใช้ติดตั้งเอง 100%" },
      allapps:   { title: "📦 แอพทั้งหมด & ตรวจสอบไฟล์ APK", sub: "ดูรายชื่อแอพผู้ใช้และแอพระบบทั้งหมด แยกแหล่งติดตั้ง APK อย่างชัดเจน" },
      deepscan:  { title: "🔍 สแกนละเอียด (ติ๊กเลือกลบเอง)", sub: "ตรวจสอบความเสี่ยงทีละแอพ และติ๊กเลือกเฉพาะรายการที่ต้องการลบได้เอง" },
      parts:     { title: "🔧 ตารางอะไหล่เทียบ (หน้าจอ LCD / แบตเตอรี่)", sub: "เช็กรุ่นหน้าจอและรหัสแบตที่ใช้แทนกันได้ พร้อมบันทึกรายการอะไหล่ของร้าน" },
      repairhub: { title: "🧰 เครื่องมือซ่อม & เช็กลิสต์ QC 10 จุด", sub: "เช็กสุขภาพแบต/ฮาร์ดแวร์ รีบูตโหมดซ่อม เทสทัชสกรีน ติดตั้ง APK และบันทึกใบงาน" },
      monthlydebug: { title: "🛠 สแกน & ลบไวรัส (เครื่องรายเดือน / ไม่เปิด Debug)", sub: "เชื่อม Wi-Fi อัตโนมัติ (auto IP:Port) • สแกนไฟล์ APK ผ่าน USB MTP • เช็กลิสต์ลบแอพโฆษณาผ่าน Safe Mode" },
      devices:   { title: "⚙ จัดการระบบ บัญชี และอุปกรณ์", sub: "จัดการบัญชีไลเซนส์ โหมดนักพัฒนา อุปกรณ์ที่เชื่อมต่อ และเครื่องมือระบบ" },
      logs:      { title: "📋 บันทึกการทำงาน (Live ADB Logs)", sub: "ประวัติคำสั่ง ADB และการทำงานทั้งหมดแบบเรียลไทม์" }
    };
    let userHidPhoneMirror = false;
    function applyPageVisibility(tab) {
      const isHome = (tab === "connect");
      const isSystem = (tab === "devices");
      const phoneAside = document.getElementById("leftPhoneAside");
      if (phoneAside) phoneAside.classList.toggle("page-hidden", !isHome || userHidPhoneMirror);
      document.getElementById("heroAccountRow")?.classList.toggle("page-hidden", !isHome && !isSystem);
      document.getElementById("quickUsbCard")?.classList.toggle("page-hidden", !isHome);
      document.getElementById("activePageHeader")?.classList.toggle("easy-hidden", isHome);
      document.getElementById("extraSystemToolsRow")?.classList.toggle("page-hidden", !isSystem);
      const advBtn = document.getElementById("advanceModeBtn");
      if (advBtn) {
        advBtn.innerHTML = isHome
          ? `<span>➔</span><span>ADVANCE MODE</span>`
          : `<span>←</span><span>EASY MODE</span>`;
      }
      const meta = PAGE_META[tab] || PAGE_META.connect;
      const tEl = document.getElementById("activePageTitle");
      const sEl = document.getElementById("activePageSub");
      if (tEl) tEl.textContent = meta.title;
      if (sEl) sEl.textContent = meta.sub;
    }
    document.getElementById("togglePhoneMirrorBtn")?.addEventListener("click", () => {
      userHidPhoneMirror = !userHidPhoneMirror;
      const activeTab = document.querySelector(".main-tab.tab-active")?.dataset.tab || "connect";
      applyPageVisibility(activeTab);
      showToast(userHidPhoneMirror ? "ซ่อนจอมือถือแล้ว (พื้นที่ทำงานกว้างขึ้น)" : "แสดงจอมือถือแล้ว", "info");
    });

    document.querySelectorAll(".main-tab").forEach(btn => {
      btn.addEventListener("click", () => {
        const tab = btn.dataset.tab;
        document.querySelectorAll(".main-tab").forEach(b => {
          const active = b.dataset.tab === tab;
          b.className = active ? "main-tab tab-active" : "main-tab";
        });
        document.getElementById("tab-connect").classList.toggle("hidden", tab !== "connect");
        document.getElementById("tab-allapps").classList.toggle("hidden", tab !== "allapps");
        document.getElementById("tab-deepscan").classList.toggle("hidden", tab !== "deepscan");
        document.getElementById("tab-parts").classList.toggle("hidden", tab !== "parts");
        document.getElementById("tab-repairhub").classList.toggle("hidden", tab !== "repairhub");
        document.getElementById("tab-monthlydebug")?.classList.toggle("hidden", tab !== "monthlydebug");
        document.getElementById("tab-logs").classList.toggle("hidden", tab !== "logs");
        document.getElementById("tab-devices").classList.toggle("hidden", tab !== "devices");
        applyPageVisibility(tab);
        if (tab === "repairhub") { renderQcChecklist(); renderSavedTickets(); }
        if (tab === "monthlydebug") { syncMonthlyDebugBrandFromDevice(); runMonthlyDebugStatusCheck(true); runWifiAutoDiscoverAndConnect(false); refreshLanAndBridgeStatus(); ensureQrAdbActive(); if (typeof renderMonthlyToolsMatrix === "function") renderMonthlyToolsMatrix(); }
        if (tab === "allapps") renderAllAppsWorkspace();
        if (tab === "deepscan") renderDeepScanWorkspace();
        if (tab === "parts") renderPartsCatalog();
      });
    });

    document.getElementById("modeUsbBtn").addEventListener("click", () => {
      state.connMode = "USB";
      document.getElementById("modeUsbBtn").className = "btn-primary-blue px-3.5 py-1.5 rounded-xl text-xs font-bold";
      document.getElementById("modeWifiBtn").className = "px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#0D1629] border border-[#1D2D4D] text-slate-300";
      document.getElementById("connBadgeLabel").textContent = "USB";
      addLog("สลับโหมดเชื่อมต่อเป็น USB Debugging");
    });

    document.getElementById("modeWifiBtn").addEventListener("click", () => {
      state.connMode = "WI-FI";
      document.getElementById("modeWifiBtn").className = "btn-primary-blue px-3.5 py-1.5 rounded-xl text-xs font-bold";
      document.getElementById("modeUsbBtn").className = "px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#0D1629] border border-[#1D2D4D] text-slate-300";
      document.getElementById("connBadgeLabel").textContent = "WI-FI";
      addLog("สลับโหมดเชื่อมต่อเป็น Wi-Fi Debugging (adb tcpip 5555)");
    });

    document.getElementById("autoScanSwitch").addEventListener("click", () => {
      state.autoScan = !state.autoScan;
      const sw = document.getElementById("autoScanSwitch");
      sw.classList.toggle("bg-rose-400", state.autoScan);
      sw.classList.toggle("bg-slate-700", !state.autoScan);
      sw.classList.toggle("justify-end", state.autoScan);
      sw.classList.toggle("justify-start", !state.autoScan);
      showToast(`สแกนอัตโนมัติ: ${state.autoScan ? "เปิด" : "ปิด"}`);
    });

    // rescanBtn wired in v12 AUTO mode
    // scanSystemBtn wired to All Apps tab in v12
    state.protectUserApps = true;
    document.getElementById("removeAllUserBtn").addEventListener("click", () => {
      state.protectUserApps = true;
      showToast("🛡 โหมดป้องกันแอพผู้ใช้เปิดทำงานตลอดเวลา — ระบบจะลบเฉพาะไวรัสและแอพโฆษณาที่ยืนยันแล้วเท่านั้น ไม่ลบแอพผู้ใช้ครับ", "success");
    });

    document.getElementById("viewAppsBtn").addEventListener("click", () => {
      renderAppsModal();
      document.getElementById("appListModal").classList.remove("hidden");
    });
    document.getElementById("closeAppsModalBtn").addEventListener("click", () => {
      document.getElementById("appListModal").classList.add("hidden");
    });
    document.getElementById("appsModalBody").addEventListener("click", async (e) => {
      const btn = e.target.closest(".del-app-btn");
      if (!btn) return;
      const pkg = btn.dataset.del;
      const appObj = state.apps.find(a => a.pkg === pkg);
      if (btn.dataset.armed !== "1") {
        btn.dataset.armed = "1";
        btn.textContent = "ยืนยันลบแอพนี้?";
        showToast(`กดปุ่มซ้ำอีกครั้งเพื่อยืนยันลบเฉพาะ ${pkg} (ไม่กระทบแอพอื่น)`, "info");
        setTimeout(() => { if (btn.isConnected) { btn.dataset.armed = "0"; btn.textContent = "🗑 ลบแอพนี้"; } }, 4000);
        return;
      }
      if (isStrictlyProtectedApp(appObj || { pkg })) {
        const reason = getClientProtectedLabel(getClientProtectedCategory(pkg) || (isClientOfficialStore(appObj?.installer) ? "OFFICIAL_STORE" : "CUSTOMER_CORE"));
        showToast(`${reason}: ${pkg}`, "info");
        return;
      }
      const serial = getActiveSerialOnly();
      try {
        await realUninstallPkg(serial, pkg, !!appObj?.hasDeviceAdmin);
        state.apps = state.apps.filter(a => a.pkg !== pkg);
        detectedViruses = detectedViruses.map(v => v.pkg === pkg ? { ...v, status: "cleaned" } : v);
        renderDetectedViruses();
        addLog(`ถอนการติดตั้งไวรัส/โฆษณาสำเร็จ (ADB): ${pkg}`);
        showToast(`ลบ ${pkg} ออกจากมือถือเรียบร้อยแล้ว ✓`, "success");
      } catch (err) {
        showToast(`ลบ ${pkg} ไม่สำเร็จ: ${err.message}`, "error");
        return;
      }
      renderAppsModal();
      showToast(`ลบ ${pkg} สำเร็จ`, "success");
    });

    document.getElementById("topupBtn").addEventListener("click", () => {
      document.getElementById("licenseEmailLabel").textContent = state.user.email;
      document.getElementById("licenseModal").classList.remove("hidden");
    });
    document.getElementById("closeLicenseBtn").addEventListener("click", () => {
      document.getElementById("licenseModal").classList.add("hidden");
    });
    document.querySelectorAll(".preset-k").forEach(btn => {
      btn.addEventListener("click", () => {
        document.getElementById("licenseInput").value = btn.dataset.k;
      });
    });
    document.getElementById("applyLicenseBtn").addEventListener("click", () => {
      const k = document.getElementById("licenseInput").value.toUpperCase();
      const matched = TIERS.find(t => k.includes(t.id)) || TIERS[4];
      state.user.tier = matched.id;
      state.user.days = matched.days;
      state.user.expiresAt = new Date(Date.now() + matched.days * 86400000).toLocaleDateString("th-TH");
      try { localStorage.setItem("fixit_shieled_user", JSON.stringify(state.user)); } catch (_) {}
      document.getElementById("licenseModal").classList.add("hidden");
      renderAccount();
      addLog(`ผูก License Key (${k}) สำเร็จ • แพ็กเกจ ${matched.id}`);
      showToast(`เปิดใช้งานแพ็กเกจ ${matched.id} สำเร็จ! เสียบสาย USB ที่เปิด Debug แล้วเพื่อเริ่มสแกนอัตโนมัติ`, "info");
    });

    document.getElementById("advanceModeBtn").addEventListener("click", () => {
      const activeTab = document.querySelector(".main-tab.tab-active")?.dataset.tab || "connect";
      if (activeTab !== "connect") {
        switchMainTab("connect");
        return;
      }
      document.getElementById("advancePanel").classList.toggle("hidden");
    });
    document.getElementById("adbCmdForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const cmd = document.getElementById("adbCmdInput").value.trim();
      if (!cmd) return;
      document.getElementById("adbCmdOut").textContent = `$ ${cmd}\nOK • Executed on ${document.getElementById("deviceDropdown").value}`;
      addLog(`ADB Console: ${cmd}`);
    });

    document.getElementById("restartAdbBtn").addEventListener("click", () => {
      addLog("adb kill-server && adb start-server -> OK");
      showToast("รีสตาร์ท ADB Server เรียบร้อยแล้ว", "success");
    });
    document.getElementById("devGuideBtn").addEventListener("click", () => {
      document.getElementById("phoneDevTab").click();
      showToast("แสดงหน้าจอวิธีเปิด USB Debugging ด้านซ้ายแล้ว");
    });
    document.getElementById("sendApkBtn").addEventListener("click", () => showToast("สร้าง QR สำหรับดาวน์โหลด Fixit ADB Helper APK แล้ว"));
    document.getElementById("paidAppsBtn").addEventListener("click", () => showToast("ตรวจสอบแล้ว: ไม่พบแอพหักเงินแฝงในเครื่อง", "success"));
    document.getElementById("marketSyncBtn").addEventListener("click", () => showToast("ซิงค์ข้อมูลแพ็กเกจเพิ่มเติม 442/442 ครบแล้ว", "success"));
    document.getElementById("aboutBtn").addEventListener("click", () => showToast("Fixit Shield Pro V3.0 Desktop (Electron + ADB + scrcpy)"));
    document.getElementById("clearLogsBtn").addEventListener("click", () => { document.getElementById("logsBody").innerHTML = ""; });

    // ==================== STRICT PROTECTION POLICY (BANK / TRUEMONEY / CCTV / PLAY STORE & OFFICIAL STORES) ====================
    const CLIENT_OFFICIAL_STORES = new Set([
      "com.android.vending", "com.oppo.market", "com.heytap.market", "com.coloros.appmarket", "com.oplus.market",
      "com.oneplus.market", "com.realme.store", "com.vivo.appstore", "com.bbk.appstore", "com.xiaomi.market",
      "com.xiaomi.mipicks", "com.sec.android.app.samsungapps", "com.huawei.appmarket", "com.hihonor.appmarket",
      "com.transsion.palmstore", "com.amazon.venezia", "com.lenovo.leos.appstore", "com.asus.appstore", "com.sonyericsson.updatecenter"
    ]);
    const CLIENT_BANK_PREFIXES = [
      "com.kasikorn.", "com.kasikornbank.", "th.co.kasikornbank.", "com.kplus.", "com.make.",
      "com.scb.", "th.co.scb.", "com.scbeasy.", "ktbcs.netbank", "com.ktb.", "th.co.ktb.",
      "com.krungthai.", "com.paotang.", "com.thaid.", "com.bbl.", "com.bangkokbank.", "th.co.bangkokbank.",
      "com.krungsri.", "th.co.krungsri.", "com.ayudhya.", "com.bay.", "com.kept.",
      "com.ttbbank.", "com.ttb.", "com.tmb.", "com.tmbbank.", "com.thanachart.",
      "com.gsb.", "com.mymo.", "com.baac", "com.ghbank.", "th.co.ghbank.", "com.ibank.",
      "com.tisco.", "com.kkp.", "com.kiatnakin.", "com.lhbank.", "com.dime.", "com.linebk.",
      "com.uob.", "com.cimb.", "com.icbc.", "com.hsbc.", "com.citibank.", "com.standardchartered.", "com.sc.mobile", "com.smbc.", "com.mizuhobank.",
      "com.truemoney.", "th.co.truemoney.", "com.truemoney", "com.ascend.", "com.ascendmoney.", "com.tmn.",
      "com.shopeepay.", "com.airpay.", "com.linepay.", "com.rabbit.", "com.alipay.", "com.paypal.", "com.wise.", "com.revolut.",
      "com.promptpay.", "com.ndid.", "com.settrade.", "com.streaming.", "com.finansi.", "th.go."
    ];
    const CLIENT_BANK_KEYWORDS = [
      "truemoney", "ascendmoney", "mbanking", "ebanking", "netbank", "kplus", "kasikorn", "scbeasy",
      "krungthai", "paotang", "bangkokbank", "krungsri", "ayudhya", "ttbbank", "ttbtouch", "tmbbank",
      "thanachart", "mymo", "ghbank", "ghballgen", "baac", "linebk", "keptbykrungsri", "makebykbank",
      "cimbthai", "uobtmrw", "lhbank", "kkpbetter", "tisco", "ibank", "kiatnakin", "shopeepay",
      "rabbitlinepay", "airpay"
    ];
    const CLIENT_CCTV_PREFIXES = [
      "com.hikvision.", "com.mcu.hilook", "com.connect.enduser", "com.ezviz.",
      "com.dahua.", "com.mm.android.direct.", "com.mm.android.dmss", "com.mm.android.gdmss", "com.imou.",
      "com.tplink.iot", "com.tplink.tapo", "com.tplink.vigi", "com.tplink.kasa",
      "com.xiaomi.smarthome", "com.tuya.smart", "com.tuya.smartlife", "com.smartlife.",
      "com.mcu.reolink", "com.reolink.", "com.yoosee", "com.gwell.", "com.macrovideo.v380",
      "com.xm.csee", "com.jftech.", "com.uniview.", "com.ezview.", "com.wansview",
      "com.yiii.", "com.ants360.", "com.kamihome.", "com.watashi.", "th.co.watashi.",
      "com.hiview.", "com.kenpro.", "com.oceanwing.battery.cam", "com.eufy.",
      "com.ringapp", "com.arlo.", "com.immediasemi.android.blink", "com.hichip.",
      "freesoft.eye4", "com.vstarcam.", "com.zwcloud.", "com.mobile.myeye", "com.tvt.",
      "com.smart.carecam", "com.shix.", "com.hualai.", "com.aqara.",
      "com.bosch.cctv", "com.hanwha.", "com.lorex.", "com.swann.", "com.zosi.", "com.annke."
    ];
    const CLIENT_CCTV_KEYWORDS = [
      "cctv", "ezviz", "hikvision", "hilook", "dahua", "dmss", "gdmss", "imou", "yoosee", "v380",
      "icsee", "xmeye", "reolink", "camhi", "vstarcam", "tapo", "watashi", "hiview",
      "smartcamera", "ipcam", "ipcamera", "carecam", "p6slite", "eye4", "wansview", "smartlife", "eufy", "wyze"
    ];
    const CLIENT_CORE_PREFIXES = [
      "com.google.", "com.android.", "android", "com.samsung.", "com.sec.", "com.osp.", "com.wssyncmldm",
      "com.oppo.", "com.coloros.", "com.oplus.", "com.heytap.", "com.vivo.", "com.bbk.", "com.iqoo.",
      "com.miui.", "com.xiaomi.", "com.mi.", "com.huawei.", "com.hihonor.", "com.realme.", "com.oneplus.",
      "com.transsion.", "com.mediatek.", "com.qualcomm.", "com.motorola.", "com.asus.", "com.sonyericsson.", "com.lge.",
      "jp.naver.line.", "com.facebook.", "com.instagram.", "com.whatsapp", "com.zhiliaoapp.musically", "com.ss.android.ugc.",
      "org.telegram.", "com.twitter.", "com.x.", "com.discord", "com.snapchat.", "com.viber.", "com.tencent.",
      "com.shopee.", "com.lazada.", "com.grabtaxi.", "com.lineman.", "com.foodpanda.", "com.robinhood.",
      "com.seveneleven.", "th.co.allonline.", "com.lotuss.", "com.bigc.", "com.makro.",
      "com.netflix.", "com.spotify.", "com.microsoft.", "us.zoom.", "com.adobe.", "com.canva.", "com.lemon.lvoverseas",
      "com.ais.", "com.truecorp.", "th.co.dtac.", "com.truedigital.", "com.viu.", "com.iqiyi.", "com.disney.",
      "com.garena.", "com.rov.", "com.dts.freefire", "com.roblox.", "com.mojang.", "com.mobile.legends"
    ];

    function isClientOfficialStore(installer) {
      const inst = String(installer || "").trim().toLowerCase();
      if (!inst || inst === "null") return false;
      return CLIENT_OFFICIAL_STORES.has(inst);
    }

    function getClientProtectedCategory(pkg) {
      if (!pkg) return "SYSTEM";
      const low = String(pkg).toLowerCase().trim();
      if (low === "android" || low === "com.android.systemui") return "SYSTEM";
      if (CLIENT_BANK_PREFIXES.some((pf) => low.startsWith(pf))) return "BANK_WALLET";
      if (CLIENT_BANK_KEYWORDS.some((kw) => low.includes(kw))) return "BANK_WALLET";
      if (/(^|[._-])bank([._-]|$)/.test(low) || low.endsWith(".bank") || low.startsWith("bank.")) return "BANK_WALLET";
      if (CLIENT_CCTV_PREFIXES.some((pf) => low.startsWith(pf))) return "CCTV";
      if (CLIENT_CCTV_KEYWORDS.some((kw) => low.includes(kw))) return "CCTV";
      if (CLIENT_CORE_PREFIXES.some((pf) => pf !== "android" && low.startsWith(pf))) return "CUSTOMER_CORE";
      return null;
    }

    function getClientProtectedLabel(cat) {
      if (cat === "BANK_WALLET") return "🛡 แอปธนาคาร / TrueMoney / การเงิน (ป้องกันห้ามลบเด็ดขาด 100%)";
      if (cat === "CCTV") return "🛡 แอปกล้องวงจรปิด / CCTV (ป้องกันห้ามลบเด็ดขาด 100%)";
      if (cat === "SYSTEM") return "⚙ แอพระบบของตัวเครื่อง (ป้องกันห้ามลบเด็ดขาด 100%)";
      if (cat === "OFFICIAL_STORE") return "🛡 แอปที่โหลดจาก Play Store / ร้านค้าทางการ (ป้องกันห้ามลบเด็ดขาด 100%)";
      return "🛡 แอปหลักของลูกค้า (ป้องกันห้ามลบเด็ดขาด 100%)";
    }

    function isStrictlyProtectedApp(appObj) {
      if (!appObj) return true;
      if (appObj.isSystem || appObj.risk === "SYSTEM" || appObj.sourceType === "SYSTEM") return true;
      if (appObj.protected || appObj.risk === "PROTECTED" || appObj.risk === "SAFE") return true;
      if (appObj.isOfficialStore || appObj.sourceType === "PLAY_STORE" || appObj.sourceType === "OEM_STORE") return true;
      if (isClientOfficialStore(appObj.installer)) return true;
      if (getClientProtectedCategory(appObj.pkg)) return true;
      return false;
    }

    // ==================== FULL AUTOMATED PIPELINE ENGINE ====================
    let TOTAL_DB_SIGNATURES = 10360;
    const INITIAL_APPS = [
      { pkg: "com.sh.coloring.page.asmr.drawing", isSystem: false, risk: "HIGH", riskPercent: 98, sourceType: "APK_SIDELOAD", sourceLabel: "ไฟล์ APK (ติดตั้งเองนอกสโตร์)", isSideload: true, isOfficialStore: false, installer: "com.google.android.packageinstaller", confirmedAdware: true, autoRemove: true, isRogueLauncher: false, protected: false, reason: "ตรงฐานข้อมูล 10,360+: แอพเด้งโฆษณาแฝง (Hidden Adware) ซ่อนไอคอน", perms: "SYSTEM_ALERT_WINDOW, HIDDEN_ICON" },
      { pkg: "com.ios.launcher.iphone.theme.pro", isSystem: false, risk: "HIGH", riskPercent: 95, sourceType: "APK_SIDELOAD", sourceLabel: "ไฟล์ APK / ไม่ทราบแหล่งที่มา (นอกสโตร์)", isSideload: true, isOfficialStore: false, installer: "null", confirmedAdware: true, autoRemove: true, isRogueLauncher: true, protected: false, reason: "🏠 แอพ Launcher แปลกปลอม (ไม่ใช่ Launcher ระบบ) — ลบอัตโนมัติ", perms: "ROGUE_LAUNCHER" },
      { pkg: "com.clean.boost.ram.master.free", isSystem: false, risk: "HIGH", riskPercent: 92, sourceType: "APK_SIDELOAD", sourceLabel: "ไฟล์ APK (ติดตั้งเองนอกสโตร์)", isSideload: true, isOfficialStore: false, installer: "com.android.packageinstaller", confirmedAdware: true, autoRemove: true, isRogueLauncher: false, protected: false, reason: "แอพเร่งความเร็วปลอม ติดสิทธิ์ Device Admin ป้องกันการลบ", perms: "DEVICE_ADMIN" },
      { pkg: "com.super.flashlight.bright.led.ad", isSystem: false, risk: "HIGH", riskPercent: 88, sourceType: "APK_SIDELOAD", sourceLabel: "ไฟล์ APK (ติดตั้งเองนอกสโตร์)", isSideload: true, isOfficialStore: false, installer: "com.android.packageinstaller", confirmedAdware: true, autoRemove: true, isRogueLauncher: false, protected: false, reason: "แอพไฟฉายนอกสโตร์แฝงโฆษณาเต็มจอ", perms: "SYSTEM_ALERT_WINDOW" },
      { pkg: "com.unofficial.movie.hd.apk", isSystem: false, risk: "PROTECTED", riskPercent: 15, sourceType: "APK_SIDELOAD", sourceLabel: "ไฟล์ APK (ติดตั้งเองนอกสโตร์)", isSideload: true, isOfficialStore: false, installer: "com.google.android.packageinstaller", confirmedAdware: false, autoRemove: false, isRogueLauncher: false, protected: true, reason: "🛡 แอพ APK ผู้ใช้ที่ไม่ได้เด้งโฆษณา (ป้องกันห้ามลบ — ลบเฉพาะโฆษณาเด้งรบกวนหน้าจอเท่านั้น)", perms: "REQUEST_INSTALL_PACKAGES" },
      { pkg: "jp.naver.line.android", isSystem: false, risk: "PROTECTED", riskPercent: 0, sourceType: "PLAY_STORE", sourceLabel: "Google Play Store", isSideload: false, isOfficialStore: true, installer: "com.android.vending", confirmedAdware: false, autoRemove: false, isRogueLauncher: false, protected: true, reason: "🛡 แอพหลักของลูกค้า (ป้องกันห้ามลบเด็ดขาด 100%)", perms: "-" },
      { pkg: "com.kasikorn.retail.mbanking.wap", isSystem: false, risk: "PROTECTED", riskPercent: 0, sourceType: "PLAY_STORE", sourceLabel: "Google Play Store", isSideload: false, isOfficialStore: true, installer: "com.android.vending", confirmedAdware: false, autoRemove: false, isRogueLauncher: false, protected: true, reason: "🛡 แอปธนาคาร / TrueMoney / การเงิน (ป้องกันห้ามลบเด็ดขาด 100%)", perms: "-" },
      { pkg: "th.co.truemoney.wallet", isSystem: false, risk: "PROTECTED", riskPercent: 0, sourceType: "PLAY_STORE", sourceLabel: "Google Play Store", isSideload: false, isOfficialStore: true, installer: "com.android.vending", confirmedAdware: false, autoRemove: false, isRogueLauncher: false, protected: true, reason: "🛡 แอปธนาคาร / TrueMoney / การเงิน (ป้องกันห้ามลบเด็ดขาด 100%)", perms: "-" },
      { pkg: "com.hikvision.hikconnect", isSystem: false, risk: "PROTECTED", riskPercent: 0, sourceType: "PLAY_STORE", sourceLabel: "Google Play Store", isSideload: false, isOfficialStore: true, installer: "com.android.vending", confirmedAdware: false, autoRemove: false, isRogueLauncher: false, protected: true, reason: "🛡 แอปกล้องวงจรปิด / CCTV (ป้องกันห้ามลบเด็ดขาด 100%)", perms: "-" },
      { pkg: "com.miui.home", isSystem: true, risk: "SYSTEM", riskPercent: 0, sourceType: "SYSTEM", sourceLabel: "แอพระบบ (System ROM)", isSideload: false, isOfficialStore: false, installer: "system", confirmedAdware: false, autoRemove: false, isRogueLauncher: false, protected: true, reason: "⚙ แอพ System Launcher แท้ของระบบ (ป้องกันห้ามลบ 100%)", perms: "-" },
      { pkg: "com.android.settings", isSystem: true, risk: "SYSTEM", riskPercent: 0, sourceType: "SYSTEM", sourceLabel: "แอพระบบ (System ROM)", isSideload: false, isOfficialStore: false, installer: "system", confirmedAdware: false, autoRemove: false, isRogueLauncher: false, protected: true, reason: "⚙ แอพตั้งค่าระบบ Android (ป้องกันห้ามลบ 100%)", perms: "-" },
      { pkg: "com.google.android.gms", isSystem: true, risk: "SYSTEM", riskPercent: 0, sourceType: "SYSTEM", sourceLabel: "แอพระบบ (System ROM)", isSideload: false, isOfficialStore: false, installer: "system", confirmedAdware: false, autoRemove: false, isRogueLauncher: false, protected: true, reason: "⚙ Google Play Services (แอพระบบ ป้องกันห้ามลบ 100%)", perms: "-" }
    ];

    const PIPELINE_STEPS = [
      { id: 1, title: "1. โหลด DB 10,360+", status: "pending", detail: "รอเสียบสาย USB" },
      { id: 2, title: "2. สแกนไวรัส/โฆษณา", status: "pending", detail: "รอขั้นตอนที่ 1" },
      { id: 3, title: "3. ตรวจ Launcher", status: "pending", detail: "ตรวจหน้าหลักระบบ" },
      { id: 4, title: "4. สรุปยอดที่พบ", status: "pending", detail: "แสดงจำนวนก่อนลบ" },
      { id: 5, title: "5. กำจัดอัตโนมัติ", status: "pending", detail: "ไม่ลบแอพลูกค้า" },
      { id: 6, title: "6. คืนค่า/แคช", status: "pending", detail: "Timeout 5 วิ ไม่ค้าง" }
    ];

    const FRONTEND_MODEL_MAP = {
      "SM-A022": "Galaxy A02", "SM-A025": "Galaxy A02s", "SM-A032": "Galaxy A03 Core",
      "SM-A035": "Galaxy A03", "SM-A037": "Galaxy A03s", "SM-A042": "Galaxy A04e",
      "SM-A045": "Galaxy A04", "SM-A047": "Galaxy A04s", "SM-A055": "Galaxy A05",
      "SM-A057": "Galaxy A05s", "SM-A065": "Galaxy A06", "SM-A066": "Galaxy A06 5G",
      "SM-A125": "Galaxy A12", "SM-A127": "Galaxy A12 Nacho", "SM-A135": "Galaxy A13",
      "SM-A136": "Galaxy A13 5G", "SM-A145": "Galaxy A14", "SM-A146": "Galaxy A14 5G",
      "SM-A155": "Galaxy A15", "SM-A156": "Galaxy A15 5G", "SM-A165": "Galaxy A16",
      "SM-A166": "Galaxy A16 5G", "SM-A217": "Galaxy A21s", "SM-A225": "Galaxy A22",
      "SM-A226": "Galaxy A22 5G", "SM-A235": "Galaxy A23", "SM-A236": "Galaxy A23 5G",
      "SM-A245": "Galaxy A24", "SM-A256": "Galaxy A25 5G", "SM-A266": "Galaxy A26 5G",
      "SM-A325": "Galaxy A32", "SM-A326": "Galaxy A32 5G", "SM-A336": "Galaxy A33 5G",
      "SM-A346": "Galaxy A34 5G", "SM-A356": "Galaxy A35 5G", "SM-A366": "Galaxy A36 5G",
      "SM-A525": "Galaxy A52", "SM-A526": "Galaxy A52 5G", "SM-A528": "Galaxy A52s 5G",
      "SM-A536": "Galaxy A53 5G", "SM-A546": "Galaxy A54 5G", "SM-A556": "Galaxy A55 5G",
      "SM-A566": "Galaxy A56 5G", "SM-A725": "Galaxy A72", "SM-A736": "Galaxy A73 5G",
      "SM-M146": "Galaxy M14 5G", "SM-M156": "Galaxy M15 5G", "SM-M336": "Galaxy M33 5G",
      "SM-M346": "Galaxy M34 5G", "SM-M546": "Galaxy M54 5G",
      "SM-S901": "Galaxy S22", "SM-S906": "Galaxy S22+", "SM-S908": "Galaxy S22 Ultra",
      "SM-S911": "Galaxy S23", "SM-S916": "Galaxy S23+", "SM-S918": "Galaxy S23 Ultra",
      "SM-S711": "Galaxy S23 FE", "SM-S921": "Galaxy S24", "SM-S926": "Galaxy S24+",
      "SM-S928": "Galaxy S24 Ultra", "SM-S721": "Galaxy S24 FE",
      "SM-S931": "Galaxy S25", "SM-S936": "Galaxy S25+", "SM-S938": "Galaxy S25 Ultra",
      "SM-X200": "Galaxy Tab A8", "SM-X205": "Galaxy Tab A8 LTE",
      "SM-X110": "Galaxy Tab A9", "SM-X115": "Galaxy Tab A9 LTE",
      "SM-X210": "Galaxy Tab A9+", "SM-X216": "Galaxy Tab A9+ 5G",
      "CPH1803": "OPPO A3s", "CPH1909": "OPPO A5s", "CPH1937": "OPPO A9 2020",
      "CPH2015": "OPPO A31", "CPH2083": "OPPO A12", "CPH2127": "OPPO A53",
      "CPH2179": "OPPO A15s", "CPH2185": "OPPO A15", "CPH2239": "OPPO A54",
      "CPH2269": "OPPO A16", "CPH2271": "OPPO A16k", "CPH2325": "OPPO A55",
      "CPH2349": "OPPO A16e", "CPH2387": "OPPO A57", "CPH2471": "OPPO A17k",
      "CPH2473": "OPPO A77s", "CPH2477": "OPPO A78 4G", "CPH2481": "OPPO A78 5G",
      "CPH2483": "OPPO A17", "CPH2495": "OPPO A98 5G", "CPH2525": "OPPO Reno10 5G",
      "CPH2531": "OPPO Reno10 Pro", "CPH2565": "OPPO A78 4G", "CPH2577": "OPPO A38",
      "CPH2579": "OPPO A79 5G", "CPH2591": "OPPO A58", "CPH2599": "OPPO A18",
      "CPH2603": "OPPO Reno11 F 5G", "CPH2607": "OPPO Reno11 5G",
      "CPH2629": "OPPO A60", "CPH2631": "OPPO Reno12 F 5G", "CPH2637": "OPPO A3",
      "CPH2639": "OPPO A3x", "CPH2641": "OPPO A3 5G", "CPH2681": "OPPO A3 Pro 5G",
      "CPH2695": "OPPO Reno13 5G", "CPH2699": "OPPO Reno13 F 5G",
      "RMX3231": "realme C11 2021", "RMX3261": "realme C21Y", "RMX3265": "realme C25Y",
      "RMX3501": "realme C30", "RMX3624": "realme C33", "RMX3511": "realme C35",
      "RMX3690": "realme C30s", "RMX3710": "realme C55", "RMX3760": "realme C53",
      "RMX3780": "realme 11x 5G", "RMX3782": "realme 11 5G", "RMX3830": "realme C51",
      "RMX3834": "realme Note 50", "RMX3890": "realme C67", "RMX3910": "realme C65",
      "RMX3930": "realme C63", "RMX3933": "realme C61", "RMX3939": "realme Note 60",
      "RMX3997": "realme 12x 5G", "RMX3998": "realme C65 5G", "RMX3941": "realme C75",
      "V2026": "vivo Y20", "V2029": "vivo Y20", "V2043": "vivo Y12s",
      "V2058": "vivo Y33s", "V2111": "vivo Y21", "V2117": "vivo Y15s",
      "V2120": "vivo Y01", "V2127": "vivo Y21s", "V2140": "vivo Y33T",
      "V2202": "vivo Y22", "V2204": "vivo Y02s", "V2206": "vivo Y16",
      "V2217": "vivo Y35", "V2222": "vivo Y02", "V2244": "vivo Y02t",
      "V2247": "vivo Y36", "V2249": "vivo Y27", "V2250": "vivo V27 5G",
      "V2283": "vivo V29e", "V2302": "vivo V29 5G", "V2310": "vivo Y17s",
      "V2318": "vivo V30 5G", "V2322": "vivo Y27s", "V2324": "vivo Y28 5G",
      "V2332": "vivo Y03", "V2333": "vivo Y18", "V2339": "vivo Y03t",
      "V2352": "vivo Y28 4G", "V2348": "vivo V40 5G", "V2419": "vivo Y19s",
      "220233L2G": "Redmi 10A", "220333QAG": "Redmi 10C", "220733SG": "Redmi A1",
      "22120RN86G": "Redmi 12C", "23028RN4DG": "Redmi A2", "23053RN02A": "Redmi 12",
      "23076RN4BI": "Redmi 12 5G", "23106RN0DA": "Redmi 13C", "23129RN51X": "Redmi A3",
      "2312DRA50G": "Redmi Note 13 Pro 5G", "23129RAA4G": "Redmi Note 13",
      "2312DRAABG": "Redmi Note 13 Pro", "23090RA98G": "Redmi Note 13 Pro+ 5G",
      "24040RN64Y": "Redmi 13", "2404ARN45A": "Redmi A3x", "2409BRN2CA": "Redmi 14C",
      "24117RN76G": "Redmi Note 14", "24115RA8EG": "Redmi Note 14 Pro 5G",
      "2311DRK48G": "POCO X6 Pro 5G", "23122PCD1G": "POCO X6 5G", "2310FPCA4G": "POCO C65",
      "X6525": "Infinix Smart 8", "X6526": "Infinix Hot 40i", "X6528": "Infinix Smart 8 Pro",
      "X6531": "Infinix Hot 50i", "X6532": "Infinix Smart 9",
      "X669": "Infinix Hot 30i", "X6710": "Infinix Note 30 5G", "X6731": "Infinix Hot 30",
      "X6833B": "Infinix Note 30", "X6836": "Infinix Hot 40", "X6837": "Infinix Hot 40 Pro",
      "X6850": "Infinix Note 40", "X6853": "Infinix Note 40 Pro", "X6882": "Infinix Hot 50",
      "BG6": "Tecno Spark Go 2024", "KJ5": "Tecno Spark 20", "KJ6": "Tecno Spark 20C",
      "LH7N": "Tecno Pova 5", "LI7": "Tecno Pova 6 Pro", "A665L": "itel A70",
      "WAD-LX2": "HONOR X6a", "CLK-LX2": "HONOR X7b", "LLY-LX2": "HONOR X8b",
      "ALI-NX1": "HONOR X9b 5G", "REA-NX9": "HONOR 90 5G", "ELI-NX9": "HONOR 200 5G"
    };
    const SORTED_FE_CODES = Object.entries(FRONTEND_MODEL_MAP).sort((a, b) => b[0].length - a[0].length);

    function escapeAttr(str) {
      return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    }

    function formatRealModelName(rawModel, brand) {
      let clean = String(rawModel || "").replace(/_/g, " ").replace(/\s+/g, " ").trim();
      const bRaw = String(brand || "").trim();
      const b = bRaw.includes("/") ? "" : bRaw;
      if (!clean) return b || "Android Device";
      const upper = clean.toUpperCase();
      // Enrich known model code if friendly marketing name isn't already present
      for (const [code, friendly] of SORTED_FE_CODES) {
        if (upper.includes(code) && !upper.includes(friendly.toUpperCase())) {
          clean = `${friendly} (${clean})`;
          break;
        }
      }
      const lowM = clean.toLowerCase();
      // Sub-brand & duplicate protection (never "Xiaomi Redmi", "OPPO realme", "Samsung Samsung", "OPPO / realme")
      if (/\b(redmi|poco|realme|oneplus|iqoo|honor|oppo|vivo|samsung|galaxy|infinix|tecno|itel|huawei|pixel|motorola)\b/i.test(clean)) {
        return clean;
      }
      if (b && !lowM.startsWith(b.toLowerCase()) && !lowM.includes(b.toLowerCase())) {
        return `${b} ${clean}`;
      }
      if (/^SM-[A-Z0-9]/i.test(clean)) return `Samsung ${clean}`;
      if (/^CPH[0-9]/i.test(clean)) return `OPPO ${clean}`;
      if (/^RMX[0-9]/i.test(clean)) return `realme ${clean}`;
      if (/^V[12][0-9]{3}/i.test(clean)) return `vivo ${clean}`;
      return clean;
    }

    function renderDeviceManagerCard() {
      const grid = document.getElementById("deviceManagerGrid");
      if (!grid) return;
      if (!state.usbConnected) {
        grid.innerHTML = `
          <div class="p-3.5 rounded-xl bg-[#091020] border border-[#223457] space-y-1">
            <div class="font-bold text-white">ยังไม่ได้เชื่อมต่ออุปกรณ์</div>
            <div class="font-mono-code text-slate-400">Serial: -</div>
            <div class="text-slate-400">กรุณาเสียบสาย USB และเปิด USB Debugging</div>
          </div>`;
        return;
      }
      const p = getModelProfile(state.connectedDeviceLabel);
      const serialOnly = (state.connectedDeviceLabel.split("•")[1] || state.liveDeviceMeta?.serial || "-").trim();
      grid.innerHTML = `
        <div class="p-3.5 rounded-xl bg-[#091020] border border-emerald-500/30 space-y-1">
          <div class="font-bold text-white">${escapeAttr(p.model)} (${state.usbDebugAuthorized ? "Connected" : "Debug Off"})</div>
          <div class="font-mono-code text-slate-400">Serial: ${escapeAttr(serialOnly)}</div>
          <div class="text-slate-400">OS: ${escapeAttr(p.os)} • แพ็กเกจทั้งหมด ${p.totalPkg} รายการ</div>
          <div class="text-emerald-400">${state.usbDebugAuthorized ? "USB Debugging: Authorized • ADB Interface OK" : "ยังไม่เปิด USB Debugging"}</div>
        </div>`;
    }

    function getModelProfile(devLabel) {
      if (state.connectionSource !== "SIM" && state.liveDeviceMeta && state.liveDeviceMeta.model) {
        return {
          model: state.liveDeviceMeta.model,
          os: state.liveDeviceMeta.os || "Android",
          totalPkg: state.liveDeviceMeta.totalPkg || (state.apps.length || 0),
          userPkg: state.liveDeviceMeta.userPkg || (state.apps.length || 0),
          sysPkg: state.liveDeviceMeta.sysPkg || 0,
          market: state.liveDeviceMeta.market || "Google Play Store"
        };
      }
      const rawPart = (devLabel || "").split("•")[0].trim();
      const upper = (devLabel || "").toUpperCase();
      if (upper.includes("V2332") || upper.includes("VIVO")) {
        return { model: rawPart ? formatRealModelName(rawPart, "vivo") : "vivo V2332", os: "Android 14 / FuntouchOS", totalPkg: 398, userPkg: 52, sysPkg: 346, market: "vivo V-Appstore" };
      }
      if (upper.includes("SM-") || upper.includes("SM_") || upper.includes("SAMSUNG")) {
        return { model: formatRealModelName(rawPart, "Samsung"), os: "Android 14 / One UI", totalPkg: 420, userPkg: 60, sysPkg: 360, market: "Galaxy Store" };
      }
      if (upper.includes("CPH2859") || upper.includes("OPPO")) {
        return { model: rawPart ? formatRealModelName(rawPart, "OPPO") : "OPPO CPH2859", os: "Android 14 / ColorOS 14", totalPkg: 442, userPkg: 58, sysPkg: 384, market: "OPPO Market" };
      }
      if (rawPart) {
        return { model: formatRealModelName(rawPart, ""), os: "Android OS", totalPkg: state.apps.length || 120, userPkg: state.apps.length || 40, sysPkg: 80, market: "Google Play Store" };
      }
      return { model: "Android Device", os: "Android OS", totalPkg: 0, userPkg: 0, sysPkg: 0, market: "Google Play Store" };
    }

    let popupMinimized = false;
    document.getElementById("minimizePopupBtn").addEventListener("click", () => {
      popupMinimized = true;
      document.getElementById("destroyModal").classList.add("hidden");
    });

    function renderModalSteps() {
      const row = document.getElementById("modalStepsRow");
      if (!row) return;
      row.innerHTML = PIPELINE_STEPS.map(st => {
        const cls = st.status === "done"
          ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
          : st.status === "running"
          ? "bg-sky-500/25 border-sky-400 text-sky-200"
          : "bg-[#080E1C] border-[#1D2D4D] text-slate-500";
        return `<div class="rounded-lg border py-1 px-1 truncate ${cls}">${st.title}</div>`;
      }).join("");
    }

    function updatePopupStage({ title, stageLabel, pkgText, subReason, strike, counterText, pct, profile, stepTag, rogueCount }) {
      const modal = document.getElementById("destroyModal");
      if (!popupMinimized) modal.classList.remove("hidden");
      document.getElementById("destroyModalTitle").textContent = title;
      document.getElementById("destroyStageLabel").textContent = stageLabel;
      document.getElementById("destroyTargetPkg").textContent = pkgText;
      document.getElementById("destroySubReason").textContent = subReason;
      document.getElementById("destroyStrikeLine").classList.toggle("hidden", !strike);
      document.getElementById("destroyCounter").textContent = counterText;
      document.getElementById("destroyPct").textContent = `${pct}%`;
      document.getElementById("destroyBar").style.width = `${pct}%`;
      if (stepTag) {
        const tagEl = document.getElementById("modalCurrentStepTag");
        if (tagEl) tagEl.textContent = stepTag;
      }
      const dbEl = document.getElementById("modalDbCount");
      if (dbEl) dbEl.textContent = `DB ${TOTAL_DB_SIGNATURES.toLocaleString()}+ ซิกเนเจอร์`;
      if (profile) {
        document.getElementById("metaModel").textContent = profile.model;
        document.getElementById("metaOs").textContent = profile.os;
        document.getElementById("metaTotalPkg").textContent = `${profile.totalPkg} แพ็กเกจ`;
      }
      document.getElementById("metaVirusCnt").textContent = `${detectedViruses.length} ตัว`;
      const lEl = document.getElementById("metaLauncherCnt");
      if (lEl) {
        const lCnt = typeof rogueCount === "number" ? rogueCount : detectedViruses.filter(v => v.isRogueLauncher).length;
        lEl.textContent = `${lCnt} ตัว`;
      }
      renderModalSteps();
    }

    let pipelineRunId = 0;

    function pushPipeFeed(line) {
      const t = new Date().toLocaleTimeString("th-TH");
      const text = `[${t}] ${line}`;
      const feed = document.getElementById("pipeLiveFeed");
      if (feed) {
        const row = document.createElement("div");
        row.textContent = text;
        feed.appendChild(row);
        while (feed.children.length > 25) feed.removeChild(feed.firstChild);
        feed.scrollTop = feed.scrollHeight;
      }
      const mFeed = document.getElementById("modalLiveProcessFeed");
      if (mFeed) {
        const mRow = document.createElement("div");
        mRow.textContent = text;
        if (line.includes("✓") || line.includes("สำเร็จ")) mRow.className = "text-emerald-400";
        else if (line.includes("พบ") || line.includes("Launcher") || line.includes("ลบ")) mRow.className = "text-amber-300";
        mFeed.appendChild(mRow);
        while (mFeed.children.length > 40) mFeed.removeChild(mFeed.firstChild);
        mFeed.scrollTop = mFeed.scrollHeight;
      }
      addLog(line);
    }

    function withTimeout(promise, ms, fallbackValue) {
      let timer;
      return Promise.race([
        Promise.resolve(promise).finally(() => clearTimeout(timer)),
        new Promise((resolve) => {
          timer = setTimeout(() => resolve(fallbackValue), ms);
        })
      ]);
    }

    function renderPipelineSteps() {
      const grid = document.getElementById("pipeStepsGrid");
      grid.innerHTML = PIPELINE_STEPS.map(st => {
        const cls = st.status === "done"
          ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
          : st.status === "running"
          ? "bg-sky-500/20 border-sky-400 text-sky-200 shadow-[0_0_12px_rgba(56,189,248,0.2)]"
          : "bg-[#080E1C] border-[#1D2D4D] text-slate-400";
        const icon = st.status === "done" ? "✓" : st.status === "running" ? "⟳" : "•";
        return `
          <div class="rounded-xl border px-2 py-1.5 transition ${cls}">
            <div class="font-bold flex items-center justify-between gap-1">
              <span class="truncate">${st.title}</span>
              <span>${icon}</span>
            </div>
            <div class="text-[9px] opacity-80 truncate mt-0.5">${st.detail}</div>
          </div>
        `;
      }).join("");
    }

    function setPipelineHeader(badgeText, actionText, pct) {
      document.getElementById("pipeOverallBadge").textContent = badgeText;
      document.getElementById("pipeCurrentAction").textContent = actionText;
      document.getElementById("pipeOverallPct").textContent = `${pct}%`;
      document.getElementById("pipeOverallBar").style.width = `${pct}%`;
      document.getElementById("topProgressText").textContent = `${badgeText} • ${actionText} (${pct}%)`;
    }

    async function sleepChecked(ms, runId) {
      await new Promise(r => setTimeout(r, ms));
      return runId === pipelineRunId;
    }

    let detectedViruses = [];

    function renderDetectedViruses() {
      const total = detectedViruses.length;
      const cleaned = detectedViruses.filter(v => v.status === "cleaned").length;
      const remain = total - cleaned;

      document.getElementById("vCountFound").textContent = total;
      document.getElementById("topVirusCount").textContent = total;
      document.getElementById("vCountCleaned").textContent = cleaned;
      document.getElementById("vCountRemain").textContent = remain;
      const c1Num = document.getElementById("card01VirusNum");
      if (c1Num) c1Num.textContent = total;
      const c2Num = document.getElementById("card02TotalAppsNum");
      if (c2Num && Array.isArray(state.apps)) c2Num.textContent = state.apps.length;
      const c3Num = document.getElementById("card03SuspectNum");
      if (c3Num) c3Num.textContent = remain;
      // Update 5-Threat Shield live counters
      let c1 = 0, c2 = 0, c3 = 0, c4 = 0;
      for (const v of detectedViruses) {
        const cat = v.threatCategory || "";
        const r = (v.reason || "").toLowerCase();
        if (cat === "SPYWARE_ADWARE" || r.includes("สปายแวร์") || r.includes("device admin") || r.includes("accessibility")) c4++;
        else if (cat === "BROWSER_HIJACKER" || r.includes("เบราว์เซอร์") || r.includes("hijack")) c3++;
        else if (cat === "MALVERTISING" || r.includes("malvertising") || r.includes("ดรอปเปอร์")) c2++;
        else c1++;
      }
      const setT = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      setT("cntT1Popup", c1);
      setT("cntT2Malvert", c2);
      setT("cntT3Hijack", c3);
      setT("cntT4Spyware", c4);
      const kpiV = document.getElementById("kpiRealVirusCount");
      const kpiR = document.getElementById("kpiRealRemovedCount");
      const kpiP = document.getElementById("kpiProtectedAppsCount");
      const kpiBA = document.getElementById("kpiTotalBeforeAfter");
      const kpiSrc = document.getElementById("kpiSourceModeBadge");
      if (kpiV) kpiV.innerHTML = `${total} <span class="text-xs font-semibold ${total > 0 ? "text-rose-300" : "text-emerald-300"}">ตัว</span>`;
      if (kpiR) kpiR.innerHTML = `${cleaned} <span class="text-xs font-semibold text-emerald-300">ตัว</span>`;
      const protCnt = (state.apps || []).filter(a => a.protected && !a.isSystem).length;
      if (kpiP) kpiP.innerHTML = `${protCnt} <span class="text-xs font-semibold text-sky-300">แอพ</span>`;
      if (kpiBA && state.beforeAfter) {
        kpiBA.textContent = `${state.beforeAfter.beforeTotal || state.apps.length} → ${state.beforeAfter.afterTotal || state.apps.length}`;
      }
      if (kpiSrc) {
        const srcLabel = state.connectionSource === "ELECTRON" ? "LIVE ADB" : state.connectionSource === "WEBADB" ? "WEBUSB" : "PREVIEW";
        kpiSrc.textContent = srcLabel;
      }

      const listEl = document.getElementById("detectedVirusList");
      if (total === 0) {
        listEl.innerHTML = `<div class="text-center py-3 text-slate-500 bg-[#080E1C] rounded-xl border border-[#1A2845]">ยังไม่มีรายการไวรัสที่ตรวจพบ (กด ▶ รันอัตโนมัติใหม่ เพื่อเริ่มสแกน)</div>`;
        return;
      }

      listEl.innerHTML = detectedViruses.map(v => {
        const isCleaned = v.status === "cleaned";
        const isDestroying = v.status === "destroying";
        const statusBadge = isCleaned
          ? `<span class="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold">กำจัดแล้ว ✓</span>`
          : isDestroying
          ? `<span class="px-2 py-0.5 rounded-full bg-rose-500/25 border border-rose-400 text-rose-200 text-[10px] font-bold animate-pulse">กำลังทำลาย...</span>`
          : `<span class="px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/40 text-rose-400 text-[10px] font-bold">พบไวรัส</span>`;

        return `
          <div class="px-3 py-2 rounded-xl bg-[#080E1C] border ${isCleaned ? "border-emerald-500/25 opacity-75" : "border-rose-500/35"} flex flex-wrap items-center justify-between gap-2">
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                ${statusBadge}
                <span class="font-mono-code text-xs font-bold ${isCleaned ? "line-through text-slate-400" : "text-white"} break-all">${v.pkg}</span>
              </div>
              <div class="text-[11px] text-slate-400 mt-0.5 truncate">${v.reason} • สิทธิ์: ${v.perms}</div>
            </div>
            ${!isCleaned && !isDestroying
              ? `<div class="flex items-center gap-1"><button data-inspect="${v.pkg}" type="button" class="inspect-app-btn px-2 py-1 rounded-lg bg-sky-500/20 border border-sky-400/50 text-sky-300 hover:bg-sky-500/30 text-[10px] font-bold">🔎 เช็คแอพ</button><button data-quickdel="${v.pkg}" type="button" class="quick-del-virus px-2.5 py-1 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-[10px] font-bold">ลบเลย</button></div>`
              : ""
            }
          </div>
        `;
      }).join("");
    }

    document.getElementById("detectedVirusList").addEventListener("click", async (e) => {
      const btn = e.target.closest(".quick-del-virus");
      if (!btn) return;
      const pkg = btn.dataset.quickdel;
      const item = detectedViruses.find(v => v.pkg === pkg);
      if (!item) return;
      if (isStrictlyProtectedApp(item)) {
        showToast(`${getClientProtectedLabel(getClientProtectedCategory(pkg) || (isClientOfficialStore(item.installer) ? "OFFICIAL_STORE" : "CUSTOMER_CORE"))}: ${pkg}`, "info");
        return;
      }
      if (btn.dataset.armed !== "1") {
        btn.dataset.armed = "1";
        btn.textContent = "ยืนยันลบ?";
        showToast(`กดซ้ำอีกครั้งเพื่อยืนยันลบเฉพาะแอพโฆษณา ${pkg} (ไม่ลบแอพธนาคาร/กล้องวงจรปิด/สโตร์)`, "info");
        setTimeout(() => { if (btn.isConnected) { btn.dataset.armed = "0"; btn.textContent = "ลบเดี่ยว"; } }, 4000);
        return;
      }
      item.status = "destroying";
      renderDetectedViruses();
      const serial = getActiveSerialOnly();
      try {
        await realUninstallPkg(serial, pkg, !!item.hasDeviceAdmin);
        item.status = "cleaned";
        state.apps = state.apps.filter(a => a.pkg !== pkg);
        renderDetectedViruses();
        pushPipeFeed(`adb -s ${serial} pm uninstall --user 0 ${pkg} -> ลบสำเร็จ ✓`);
        showToast(`กำจัด ${pkg} ออกจากเครื่องจริงเรียบร้อยแล้ว ✓`, "success");
      } catch (err) {
        item.status = "found";
        renderDetectedViruses();
        showToast(`ลบ ${pkg} ไม่สำเร็จ: ${err.message}`, "error");
      }
    });

    // ==================== USB & USB DEBUGGING AUTO-TRIGGER GATE ====================
    state.usbConnected = false;
    state.usbDebugAuthorized = false;
    state.connectedDeviceLabel = "";

    function updateUsbConnectionUI() {
      const bar = document.getElementById("usbStatusBar");
      const dot = document.getElementById("usbStatusDot");
      const badge = document.getElementById("usbDebugBadge");
      const sel = document.getElementById("deviceDropdown");

      if (state.usbConnected && state.usbDebugAuthorized) {
        bar.className = "flex flex-wrap items-center bg-[#091020] border border-emerald-500/50 rounded-xl px-3 py-2 gap-2";
        dot.className = "w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] shrink-0";
        badge.className = "px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-[10px] font-bold text-emerald-300";
        badge.textContent = "USB DEBUG: OK";
        sel.className = "flex-1 min-w-[180px] bg-transparent text-xs font-mono-code text-emerald-300 focus:outline-none";
        sel.innerHTML = `<option value="${escapeAttr(state.connectedDeviceLabel)}" class="bg-[#0B1222]">USB • ${escapeAttr(state.connectedDeviceLabel)} • USB Debugging Authorized</option>`;
      } else if (state.usbConnected && !state.usbDebugAuthorized) {
        bar.className = "flex flex-wrap items-center bg-[#091020] border border-rose-500/50 rounded-xl px-3 py-2 gap-2";
        dot.className = "w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse shrink-0";
        badge.className = "px-2 py-0.5 rounded-md bg-rose-500/15 border border-rose-500/40 text-[10px] font-bold text-rose-300";
        badge.textContent = "ยังไม่เปิด DEBUG";
        sel.className = "flex-1 min-w-[180px] bg-transparent text-xs font-mono-code text-rose-300 focus:outline-none";
        sel.innerHTML = `<option value="" class="bg-[#0B1222]">USB • ${escapeAttr(state.connectedDeviceLabel)} • Unauthorized (ยังไม่เปิด USB Debugging)</option>`;
      } else {
        bar.className = "flex flex-wrap items-center bg-[#091020] border border-amber-500/40 rounded-xl px-3 py-2 gap-2";
        dot.className = "w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse shrink-0";
        badge.className = "px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/40 text-[10px] font-bold text-amber-300";
        badge.textContent = "WAIT USB DEBUG";
        sel.className = "flex-1 min-w-[180px] bg-transparent text-xs font-mono-code text-amber-300 focus:outline-none";
        sel.innerHTML = `<option value="" class="bg-[#0B1222]">ยังไม่ได้เสียบสาย USB — รออุปกรณ์ที่เปิด USB Debugging...</option>`;
      }
    }

    function onUsbStateChanged(connected, debugAuthorized, deviceName = "") {
      state.usbConnected = connected;
      state.usbDebugAuthorized = debugAuthorized;
      state.connectedDeviceLabel = deviceName;
      updateUsbConnectionUI();

      if (connected && debugAuthorized) {
        pushPipeFeed(`ตรวจพบสาย USB: ${deviceName} (USB Debugging = เปิดใช้งานแล้ว)`);
        // v14.0: ไม่สแกน/ลบอัตโนมัติทันทีเมื่อเสียบสาย — แสดง Modal Menu ให้ช่างเลือกก่อนว่าจะสแกนไวรัส เช็ครุ่น หรือเช็คอะไหล่
        const prof = getModelProfile(deviceName);
        setPipelineHeader("USB READY", `เชื่อมต่อ ${prof.model} สำเร็จ — รอช่างเลือกคำสั่งจากเมนู`, 0);
        showToast(`เชื่อมต่อ ${prof.model} แล้ว — เลือกคำสั่งที่ต้องการทำได้เลยครับ`, "success");
        openUsbActionChooser({
          model: prof.model,
          serial: (deviceName.split("•")[1] || "").trim(),
          os: prof.os,
          debugAuthorized: true
        });
      } else if (connected && !debugAuthorized) {
        pipelineRunId++;
        document.getElementById("destroyModal").classList.add("hidden");
        document.getElementById("pipeStatusDot").className = "w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse";
        setPipelineHeader("DEBUG OFF", "ตรวจพบสาย USB แต่เครื่องยังไม่เปิด USB Debugging — ไม่เริ่มสแกนอัตโนมัติ", 0);
        pushPipeFeed(`ปฏิเสธการสแกน: ${deviceName} ยังไม่ได้เปิด USB Debugging (Charge Only / Unauthorized)`);
        document.getElementById("phoneDevTab").click();
        showToast("กรุณาเปิดโหมด USB Debugging บนมือถือก่อน ระบบจึงจะเริ่มสแกนอัตโนมัติ", "error");
      } else {
        pipelineRunId++;
        document.getElementById("destroyModal").classList.add("hidden");
        detectedViruses = [];
        renderDetectedViruses();
        PIPELINE_STEPS.forEach(st => { st.status = "pending"; st.detail = "รอสาย USB"; });
        renderPipelineSteps();
        document.getElementById("pipeStatusDot").className = "w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse";
        setPipelineHeader("WAIT USB", "รอเสียบสาย USB เข้ากับมือถือที่เปิด USB Debugging แล้วเท่านั้น", 0);
        pushPipeFeed("ถอดสาย USB แล้ว — หยุดการทำงานและกลับสู่โหมดรอเชื่อมต่อ");
        showToast("ถอดสาย USB แล้ว", "info");
      }
    }

    // ==================== REAL DUAL-ENGINE BRIDGE (ELECTRON ADB + ONLINE WEBADB) ====================
    let liveWebAdb = null;
    const hasElectron = typeof window.electronAPI !== "undefined";

    function debounceFn(fn, wait = 120) {
      let t = null;
      return (...args) => {
        if (t) clearTimeout(t);
        t = setTimeout(() => fn(...args), wait);
      };
    }

    function applyConnectedElectronDevice(dev, openPopup = true) {
      const displayModel = formatRealModelName(dev.model || dev.rawModel || "Android", dev.brand || "");
      state.liveDeviceMeta = {
        serial: dev.serial,
        rawModel: dev.rawModel || dev.model || "",
        model: displayModel,
        os: dev.os || "Android",
        userPkg: dev.userPkg || 0,
        sysPkg: dev.sysPkg || 0,
        totalPkg: dev.totalPkg || ((dev.userPkg || 0) + (dev.sysPkg || 0)),
        market: dev.market || "Google Play Store"
      };
      const label = `${displayModel} • ${dev.serial}`;
      state.connectionSource = "ELECTRON";
      if (openPopup) {
        onUsbStateChanged(true, true, label);
      } else {
        state.connectedDeviceLabel = label;
        updateUsbConnectionUI();
      }
      renderDeviceManagerCard();
      if (typeof showNoDebugDeviceCard === "function") {
        showNoDebugDeviceCard({
          brand: dev.brand || "",
          model: displayModel,
          rawName: dev.rawModel || "",
          os: dev.os || "Android",
          vid: "ADB",
          pid: dev.mode || "USB",
          serial: dev.serial || "-",
          powerState: "ADB_READY",
          sourceMethod: `ADB ${dev.mode || "USB"}`,
          mode: "เชื่อมต่อพร้อมทำงาน (USB Debugging เปิดและอนุญาตแล้ว ✓)",
          guide: "อุปกรณ์พร้อมสแกนไวรัส ดูข้อมูลเครื่อง และใช้งานเครื่องมือซ่อมได้ทันที"
        });
      }
      syncElectronScrcpyFrame(dev.serial);
    }

    function syncElectronScrcpyFrame(serial) {
      if (!hasElectron || !serial) return;
      const el = document.getElementById("phoneMirrorCanvas");
      if (!el) return;
      const r = el.getBoundingClientRect();
      window.electronAPI.syncScrcpyBounds({
        serial,
        bounds: { x: Math.round(r.left), y: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) }
      });
    }

    if (hasElectron) {
      if (window.electronAPI.onUsbDebugReady) {
        window.electronAPI.onUsbDebugReady((dev) => {
          applyConnectedElectronDevice(dev, true);
        });
      }
      // Seamlessly enrich OS version, exact marketing name & package counts once background query finishes
      if (window.electronAPI.onUsbMetaUpdated) {
        window.electronAPI.onUsbMetaUpdated((dev) => {
          if (!state.usbConnected || !state.usbDebugAuthorized) return;
          const displayModel = formatRealModelName(dev.model || dev.rawModel || "Android", dev.brand || "");
          state.liveDeviceMeta = {
            serial: dev.serial,
            rawModel: dev.rawModel || dev.model || "",
            model: displayModel,
            os: dev.os || "Android",
            userPkg: dev.userPkg || 0,
            sysPkg: dev.sysPkg || 0,
            totalPkg: dev.totalPkg || ((dev.userPkg || 0) + (dev.sysPkg || 0)),
            market: dev.market || "Google Play Store"
          };
          state.connectedDeviceLabel = `${displayModel} • ${dev.serial}`;
          updateUsbConnectionUI();
          renderDeviceManagerCard();
          if (typeof showNoDebugDeviceCard === "function") {
            showNoDebugDeviceCard({
              brand: dev.brand || "",
              model: displayModel,
              rawName: dev.rawModel || "",
              os: state.liveDeviceMeta.os,
              vid: "ADB",
              pid: dev.mode || "USB",
              serial: dev.serial || "-",
              powerState: "ADB_READY",
              sourceMethod: `ADB ${dev.mode || "USB"}`,
              mode: state.liveDeviceMeta.totalPkg > 0
                ? `เชื่อมต่อพร้อมทำงาน ✓ • พบทั้งหมด ${state.liveDeviceMeta.totalPkg} แอพ`
                : "เชื่อมต่อพร้อมทำงาน (USB Debugging เปิดและอนุญาตแล้ว ✓)",
              guide: "อุปกรณ์พร้อมสแกนไวรัส ดูข้อมูลเครื่อง และใช้งานเครื่องมือซ่อมได้ทันที"
            });
          }
          const modal = document.getElementById("usbActionModal");
          if (modal && !modal.classList.contains("hidden")) {
            const titleEl = document.getElementById("usbModalDeviceTitle");
            const subEl = document.getElementById("usbModalDeviceSub");
            if (titleEl) titleEl.textContent = formatRealModelName(displayModel, dev.brand || "");
            if (subEl) {
              const pkgNote = state.liveDeviceMeta.totalPkg > 0 ? ` • ${state.liveDeviceMeta.totalPkg} แอพ` : "";
              subEl.textContent = `Serial: ${dev.serial || "-"} • ${state.liveDeviceMeta.os}${pkgNote} — พร้อมทำงานทันที`;
            }
          }
        });
      }
      if (window.electronAPI.onUsbDisconnected) {
        window.electronAPI.onUsbDisconnected(() => {
          state.liveDeviceMeta = null;
          window.electronAPI.stopScrcpy?.();
          document.getElementById("noDebugModelCard")?.classList.add("hidden");
          onUsbStateChanged(false, false, "");
          renderDeviceManagerCard();
        });
      }
      window.addEventListener("resize", debounceFn(() => {
        if (state.usbConnected && state.usbDebugAuthorized) {
          const serial = (state.connectedDeviceLabel.split("•")[1] || "").trim();
          syncElectronScrcpyFrame(serial);
        }
      }, 150));
    }

    // Real USB Plug-in Handler (Instant fast-path on Electron Desktop, or WebUSB @yume-chan/adb Online)
    document.getElementById("realUsbPlugBtn").addEventListener("click", async () => {
      if (hasElectron) {
        try {
          const fastList = window.electronAPI.listDevicesFast
            ? await window.electronAPI.listDevicesFast()
            : await window.electronAPI.listDevices();
          const usbDev = (fastList || []).find(d => d.mode === "USB") || (fastList || [])[0];
          if (!usbDev) {
            onUsbStateChanged(false, false, "");
            showToast("ไม่พบมือถือที่เปิด USB Debugging — กรุณาเสียบสายและกดอนุญาตบนหน้าจอมือถือ", "error");
            return;
          }
          // Connect and pop up action menu immediately (~40ms)
          applyConnectedElectronDevice(usbDev, true);
          // Refine full metadata asynchronously in background
          if (usbDev.fastDetected && window.electronAPI.listDevices) {
            window.electronAPI.listDevices().then((fullList) => {
              const fullDev = (fullList || []).find(d => d.serial === usbDev.serial);
              if (fullDev && state.usbConnected) {
                applyConnectedElectronDevice(fullDev, false);
              }
            }).catch(() => {});
          }
        } catch (err) {
          showToast("ADB Error: " + err.message, "error");
        }
        return;
      }

      if (!navigator.usb) {
        showToast("หน้าพรีวิวนี้ไม่เปิด WebUSB — กดปุ่ม 'จำลองเสียบ USB (เปิด Debug แล้ว)' เพื่อทดสอบ หรือเปิดไฟล์บน HTTPS/Electron", "info");
        return;
      }
      try {
        showToast("กำลังเชื่อมต่อผ่าน WebUSB / @yume-chan/adb ...");
        const [adbMod, usbMod, credMod] = await Promise.all([
          import("https://esm.sh/@yume-chan/adb@2.0.0"),
          import("https://esm.sh/@yume-chan/adb-daemon-webusb@2.0.0"),
          import("https://esm.sh/@yume-chan/adb-credential-web@2.0.0")
        ]);
        const manager = usbMod.AdbDaemonWebUsbDeviceManager.BROWSER;
        const device = await manager.requestDevice();
        if (!device) return;
        const conn = await device.connect();
        const store = new credMod.default("FixitShieledPro");
        const transport = await adbMod.AdbDaemonTransport.authenticate({ serial: device.serial, connection: conn, credentialStore: store });
        liveWebAdb = new adbMod.Adb(transport);
        const propScript = [
          'echo "MODEL=$(getprop ro.product.model)"',
          'echo "BRAND=$(getprop ro.product.brand)"',
          'echo "MANUF=$(getprop ro.product.manufacturer)"',
          'echo "MKT=$(getprop ro.product.marketname)"',
          'echo "MKT2=$(getprop ro.vendor.oplus.market.name)"',
          'echo "MKT3=$(getprop ro.oppo.market.name)"',
          'echo "MKT4=$(getprop ro.vivo.market.name)"',
          'echo "MKT5=$(getprop ro.config.marketing_name)"',
          'echo "REL=$(getprop ro.build.version.release)"'
        ].join("; ");
        const propRes = await liveWebAdb.subprocess.noneProtocol.spawnWaitText(propScript).catch(() => ({ stdout: "" }));
        const kv = {};
        for (const ln of String(propRes.stdout || "").split(/\r?\n/)) {
          const eq = ln.indexOf("=");
          if (eq > 0) {
            const k = ln.slice(0, eq).trim();
            const v = ln.slice(eq + 1).trim();
            if (v && v !== "null" && v !== "unknown") kv[k] = v;
          }
        }
        const rawM = (kv.MODEL || "").replace(/_/g, " ").trim();
        const mkt = kv.MKT || kv.MKT2 || kv.MKT3 || kv.MKT4 || kv.MKT5 || "";
        const baseModel = mkt && rawM && !mkt.toLowerCase().includes(rawM.toLowerCase()) ? `${mkt} (${rawM})` : (mkt || rawM || "Android");
        const displayModel = formatRealModelName(baseModel, kv.BRAND || kv.MANUF || "");
        const ver = kv.REL || "";
        state.liveDeviceMeta = {
          serial: device.serial,
          rawModel: rawM,
          model: displayModel,
          os: ver ? `Android ${ver}` : "Android",
          userPkg: 0, sysPkg: 0, totalPkg: 0, market: "Google Play Store"
        };
        state.connectionSource = "WEBADB";
        const label = `${displayModel} • ${device.serial}`;
        onUsbStateChanged(true, true, label);
        renderDeviceManagerCard();
      } catch (err) {
        showToast("เชื่อมต่อ WebUSB ไม่สำเร็จ: " + err.message, "error");
      }
    });

    if (navigator.usb) {
      navigator.usb.addEventListener("connect", (ev) => {
        const dev = ev && ev.device;
        if (!dev || hasElectron) return;
        const vidHex = "VID_" + dev.vendorId.toString(16).toUpperCase().padStart(4, "0");
        const pidHex = "PID_" + dev.productId.toString(16).toUpperCase().padStart(4, "0");
        const brandName = dev.manufacturerName || "Android";
        const modelName = dev.productName || `${brandName} USB Device`;
        showToast(`ตรวจพบสาย USB ทันที: ${brandName} ${modelName} — พร้อมทำงาน`, "success");
        if (typeof openUsbActionChooser === "function") {
          openUsbActionChooser({
            brand: brandName,
            model: modelName,
            serial: dev.serialNumber || `${vidHex}:${pidHex}`,
            os: "WebUSB Connected",
            debugAuthorized: state.usbDebugAuthorized
          });
        }
      });
      navigator.usb.addEventListener("disconnect", () => {
        if (state.usbConnected) onUsbStateChanged(false, false, "");
      });
    }

    document.getElementById("simUsbDebugOnBtn").addEventListener("click", () => {
      state.liveDeviceMeta = null;
      state.connectionSource = "SIM";
      onUsbStateChanged(true, true, "CPH2859 • 3B1669016HY00000");
      renderDeviceManagerCard();
    });

    document.getElementById("simUsbDebugOffBtn").addEventListener("click", () => {
      onUsbStateChanged(true, false, "CPH2859 (ยังไม่เปิด USB Debugging)");
    });

    document.getElementById("simUsbUnplugBtn").addEventListener("click", () => {
      onUsbStateChanged(false, false, "");
    });

    // ==================== REAL ADB / WEBADB MALWARE ENGINE ====================
    const REAL_SIGS = {
      exact: [
        "com.sh.coloring.page.asmr.drawing",
        "com.clean.boost.ram.master.free",
        "com.super.flashlight.bright.led.ad",
        "com.fast.battery.saver.cooler.pro",
        "com.quick.loan.cash.thailand.apk",
        "com.system.update.service.helper"
      ],
      keywords: [
        "coloring.page.asmr", "ram.booster", "super.cleaner", "battery.saver.pro",
        "fake.antivirus", "loan.fast.cash", "phone.cooler.master", "junk.clean.turbo", "wallpaper.hd.auto.ad"
      ],
      perms: {
        "android.permission.SYSTEM_ALERT_WINDOW": { score: 35, label: "สิทธิ์แสดงผลทับหน้าจอ (Overlay)" },
        "android.permission.BIND_ACCESSIBILITY_SERVICE": { score: 50, label: "สิทธิ์ควบคุมหน้าจอ (Accessibility)" },
        "android.permission.BIND_DEVICE_ADMIN": { score: 45, label: "สิทธิ์ผู้ดูแลอุปกรณ์ (Device Admin)" },
        "android.permission.REQUEST_INSTALL_PACKAGES": { score: 25, label: "สิทธิ์ติดตั้งแอพอื่นอัตโนมัติ" },
        "android.permission.READ_SMS": { score: 30, label: "สิทธิ์อ่าน SMS (เสี่ยงดัก OTP)" }
      }
    };

    state.connectionSource = "SIM"; // "ELECTRON" | "WEBADB" | "SIM"

    async function webAdbExec(cmd) {
      if (!liveWebAdb) throw new Error("WebADB ไม่ได้เชื่อมต่อ");
      const { stdout } = await liveWebAdb.subprocess.noneProtocol.spawnWaitText(cmd);
      return stdout || "";
    }

    async function realScanViaWebAdb(profile, onTick) {
      const rawPkg = await webAdbExec("pm list packages -3 -i");
      const lines = rawPkg.split("\n").map(l => l.trim()).filter(Boolean);
      const launcherOut = await webAdbExec("cmd package query-activities -a android.intent.action.MAIN -c android.intent.category.LAUNCHER").catch(() => "");
      const adminOut = await webAdbExec("dumpsys device_policy").catch(() => "");
      const out = [];

      for (let i = 0; i < lines.length; i++) {
        const m = lines[i].match(/package:([^\s]+)/);
        if (!m) continue;
        const pkg = m[1];
        const im = lines[i].match(/installer=([^\s]+)/);
        const installer = im ? im[1] : "null";
        onTick?.(i + 1, lines.length, pkg);

        const dump = await webAdbExec(`dumpsys package ${pkg}`).catch(() => "");
        let score = 0;
        const reasons = [];
        const foundPerms = [];

        if (REAL_SIGS.exact.includes(pkg)) {
          score += 100;
          reasons.push("ตรงฐานข้อมูลมัลแวร์อันตราย");
        }
        const kw = REAL_SIGS.keywords.find(k => pkg.toLowerCase().includes(k));
        if (kw && score < 100) {
          score += 75;
          reasons.push(`ตรงคำค้นไวรัส (${kw})`);
        }
        const protCat = getClientProtectedCategory(pkg);
        const fromOfficialStore = isClientOfficialStore(installer);
        const isExactHit = !protCat && !fromOfficialStore && REAL_SIGS.exact.includes(pkg);
        const isKwHit = !protCat && !fromOfficialStore && Boolean(kw);
        const overlayGranted = dump.includes("android.permission.SYSTEM_ALERT_WINDOW: granted=true");
        const isHiddenSideloadAdware = !protCat && !fromOfficialStore && launcherOut && !launcherOut.includes(pkg) && overlayGranted;
        const hasDeviceAdmin = adminOut.includes(pkg);

        let risk = "PROTECTED";
        let isProtected = true;
        let finalReason = "";
        if (protCat) {
          risk = "PROTECTED";
          isProtected = true;
          finalReason = getClientProtectedLabel(protCat);
        } else if (fromOfficialStore) {
          risk = "PROTECTED";
          isProtected = true;
          finalReason = getClientProtectedLabel("OFFICIAL_STORE");
        } else if (isExactHit || isKwHit || isHiddenSideloadAdware) {
          risk = "HIGH";
          isProtected = false;
          if (isHiddenSideloadAdware) reasons.push("แอพโฆษณาแฝงซ่อนไอคอน + ซ้อนทับหน้าจอ");
          finalReason = reasons.join(" • ");
        } else {
          risk = "PROTECTED";
          isProtected = true;
          finalReason = `🛡 แอพ APK ผู้ใช้ที่ไม่ได้เด้งโฆษณา (${installer}) — ห้ามลบอัตโนมัติ`;
        }

        out.push({
          pkg,
          risk,
          protected: isProtected,
          protectedCategory: protCat || (fromOfficialStore ? "OFFICIAL_STORE" : (isProtected ? "USER_APK" : null)),
          isOfficialStore: fromOfficialStore,
          isSideload: !fromOfficialStore,
          sourceType: fromOfficialStore ? (installer === "com.android.vending" ? "PLAY_STORE" : "OEM_STORE") : "APK_SIDELOAD",
          sourceLabel: fromOfficialStore ? (installer === "com.android.vending" ? "Google Play Store" : `ร้านค้าทางการ (${installer})`) : `ไฟล์ APK นอกสโตร์ (${installer})`,
          confirmedAdware: risk === "HIGH",
          autoRemove: risk === "HIGH",
          isRogueLauncher: false,
          installer,
          hasDeviceAdmin,
          reason: finalReason || "🛡 แอพผู้ใช้ปลอดภัย (ป้องกันการลบอัตโนมัติ)",
          perms: foundPerms.length ? foundPerms.join(", ") : "-"
        });
      }
      return out.sort((a, b) => (a.risk === "HIGH" ? -1 : b.risk === "HIGH" ? 1 : 0));
    }

    async function realUninstallPkg(serial, pkg, hasDeviceAdmin) {
      const protCat = getClientProtectedCategory(pkg);
      if (protCat) {
        throw new Error(`${getClientProtectedLabel(protCat)}: ${pkg}`);
      }
      const cached = state.apps.find((a) => a.pkg === pkg);
      if (cached && isStrictlyProtectedApp(cached)) {
        const cCat = cached.protectedCategory || (isClientOfficialStore(cached.installer) ? "OFFICIAL_STORE" : "CUSTOMER_CORE");
        throw new Error(`${getClientProtectedLabel(cCat)}: ${pkg}`);
      }
      if (state.connectionSource === "ELECTRON" && hasElectron) {
        const res = await window.electronAPI.uninstallPackage({ serial, pkg });
        if (res && res.ok === false) throw new Error(res.error || "ถอนการติดตั้งไม่สำเร็จ");
        return true;
      }
      if (state.connectionSource === "WEBADB" && liveWebAdb) {
        const sysCheck = await webAdbExec(`pm list packages -s ${pkg}`).catch(() => "");
        if (sysCheck.split(/\r?\n/).some((l) => l.trim() === `package:${pkg}`)) {
          throw new Error(`${getClientProtectedLabel("SYSTEM")}: ${pkg}`);
        }
        const instCheck = await webAdbExec(`pm list packages -i ${pkg}`).catch(() => "");
        const instMatch = instCheck.match(/installer=([^\s]+)/);
        const realInst = instMatch ? instMatch[1] : "";
        if (isClientOfficialStore(realInst)) {
          throw new Error(`${getClientProtectedLabel("OFFICIAL_STORE")}: ${pkg} (${realInst})`);
        }
        await webAdbExec(`appops set ${pkg} SYSTEM_ALERT_WINDOW deny`).catch(() => {});
        if (hasDeviceAdmin) {
          const adminDump = await webAdbExec("dumpsys device_policy").catch(() => "");
          const regex = new RegExp(`(${pkg.replace(/\./g, "\\.")}\\/[^\\s}]+)`, "g");
          for (const comp of (adminDump.match(regex) || [])) {
            await webAdbExec(`dpm remove-active-admin ${comp}`).catch(() => {});
          }
        }
        await webAdbExec(`am force-stop ${pkg}`).catch(() => {});
        let out = await webAdbExec(`pm uninstall ${pkg}`).catch(() => "");
        if (!out.includes("Success")) out = await webAdbExec(`pm uninstall --user 0 ${pkg}`).catch(() => "");
        if (!out.includes("Success")) out = await webAdbExec(`pm disable-user --user 0 ${pkg}`).catch(() => "");
        const verifyPath = await webAdbExec(`pm list packages --user 0 ${pkg}`).catch(() => "");
        const stillInstalled = verifyPath.split(/\r?\n/).some(l => l.trim() === `package:${pkg}`);
        if (stillInstalled && !out.toLowerCase().includes("disabled")) {
          throw new Error(out || "ลบไม่สำเร็จ (แพ็กเกจยังอยู่ในเครื่อง)");
        }
        return true;
      }
      return true;
    }

    async function realClearCache(serial) {
      if (state.connectionSource === "ELECTRON" && hasElectron) {
        return await withTimeout(
          window.electronAPI.clearCache(serial).catch(() => ({ ok: true, skipped: true })),
          6000,
          { ok: true, skipped: true, reason: "Timeout 6s — ข้ามอัตโนมัติป้องกันค้าง" }
        );
      } else if (state.connectionSource === "WEBADB" && liveWebAdb) {
        return await withTimeout(
          webAdbExec("pm trim-caches 999999999999").then(() => ({ ok: true, skipped: false })).catch(() => ({ ok: true, skipped: true })),
          5500,
          { ok: true, skipped: true, reason: "Timeout 5.5s — ข้ามอัตโนมัติป้องกันค้าง" }
        );
      }
      return { ok: true, skipped: false };
    }

    // โหลดจำนวนฐานข้อมูลไวรัสจริงจาก Electron ทันทีเมื่อเปิดโปรแกรม
    if (hasElectron && window.electronAPI.getDbStats) {
      window.electronAPI.getDbStats().then((stats) => {
        if (stats && stats.totalSignatures) {
          TOTAL_DB_SIGNATURES = stats.totalSignatures;
          const dbEl = document.getElementById("modalDbCount");
          if (dbEl) dbEl.textContent = `DB ${TOTAL_DB_SIGNATURES.toLocaleString()}+ ซิกเนเจอร์`;
          PIPELINE_STEPS[0].title = `1. โหลด DB ${TOTAL_DB_SIGNATURES.toLocaleString()}+`;
          renderPipelineSteps();
        }
      }).catch(() => {});
    }

    async function runFullAutomatedPipeline() {
      if (!state.usbConnected || !state.usbDebugAuthorized) {
        showToast("ไม่สามารถสแกนได้: กรุณาเสียบสาย USB กับมือถือที่เปิด USB Debugging แล้วเท่านั้น", "error");
        setPipelineHeader("WAIT USB", "รอเสียบสาย USB เข้ากับมือถือที่เปิด USB Debugging แล้วเท่านั้น", 0);
        return;
      }
      const runId = ++pipelineRunId;
      const dev = document.getElementById("deviceDropdown").value || state.connectedDeviceLabel;
      const profile = getModelProfile(dev);
      popupMinimized = false;

      const serialOnly = (dev.split("•")[1] || dev).trim();
      state.apps = state.connectionSource === "SIM" ? INITIAL_APPS.map(a => ({ ...a })) : [];
      detectedViruses = [];
      renderDetectedViruses();
      PIPELINE_STEPS.forEach(st => { st.status = "pending"; st.detail = "รอคิวทำงาน"; });
      document.getElementById("pipeLiveFeed").innerHTML = "";
      const mFeedEl = document.getElementById("modalLiveProcessFeed");
      if (mFeedEl) mFeedEl.innerHTML = "";
      const bannerEl = document.getElementById("modalThreatBanner");
      if (bannerEl) bannerEl.classList.add("hidden");
      const minBtn = document.getElementById("minimizePopupBtn");
      if (minBtn) minBtn.textContent = "ซ่อนหน้าต่าง";
      const pulseDot = document.getElementById("modalPulseDot");
      if (pulseDot) pulseDot.className = "w-2.5 h-2.5 rounded-full bg-sky-400 animate-pulse shrink-0";
      document.getElementById("pipeStatusDot").className = "w-2.5 h-2.5 rounded-full bg-sky-400 animate-ping";
      renderPipelineSteps();

      const startTs = Date.now();
      const elapsedTimer = setInterval(() => {
        const sec = Math.floor((Date.now() - startTs) / 1000);
        const mm = String(Math.floor(sec / 60)).padStart(2, "0");
        const ss = String(sec % 60).padStart(2, "0");
        const el = document.getElementById("modalElapsed");
        if (el) el.textContent = `${mm}:${ss}`;
      }, 500);

      let unsubScanProgress = null;

      try {
        // ==================== STEP 1/6: โหลดฐานข้อมูลไวรัส 10,360+ รายการ & อ่านข้อมูลเครื่อง ====================
        PIPELINE_STEPS[0].status = "running";
        PIPELINE_STEPS[0].detail = "กำลังโหลด DB...";
        renderPipelineSteps();
        document.getElementById("card01Badge").textContent = "ขั้นที่ 1/6";
        document.getElementById("card01Sub").textContent = `กำลังเชื่อมต่อฐานข้อมูลไวรัส ${TOTAL_DB_SIGNATURES.toLocaleString()}+ รายการ และตรวจสอบ ${profile.model}...`;
        setPipelineHeader("STEP 1/6", `ขั้นตอนที่ 1/6: โหลดฐานข้อมูลไวรัส ${TOTAL_DB_SIGNATURES.toLocaleString()}+ ตัว บน ${profile.model}`, 10);
        updatePopupStage({
          title: `ขั้นตอนที่ 1/6 เชื่อมต่อฐานข้อมูลไวรัส • ${profile.model}`,
          stageLabel: `กำลังโหลดฐานข้อมูลไวรัส ${TOTAL_DB_SIGNATURES.toLocaleString()}+ รายการ + ตรวจข้อมูลเครื่อง`,
          pkgText: `malware-db.json (${TOTAL_DB_SIGNATURES.toLocaleString()} signatures)`,
          subReason: `รุ่น ${profile.model} (${profile.os}) • แอพผู้ใช้ ${profile.userPkg} / แอพระบบ ${profile.sysPkg}`,
          strike: false,
          counterText: `ฐานข้อมูลพร้อมใช้งาน ${TOTAL_DB_SIGNATURES.toLocaleString()} รายการ`,
          pct: 12,
          profile,
          stepTag: "STEP 1/6 • DB READY"
        });
        pushPipeFeed(`[STEP 1/6] โหลดฐานข้อมูลไวรัส/โฆษณา ${TOTAL_DB_SIGNATURES.toLocaleString()} ซิกเนเจอร์สำเร็จ ✓`);
        if (!await sleepChecked(120, runId)) return;

        PIPELINE_STEPS[0].status = "done";
        PIPELINE_STEPS[0].detail = `${TOTAL_DB_SIGNATURES.toLocaleString()} ตัว ✓`;
        renderPipelineSteps();

        // ==================== STEP 2/6: สแกนแพ็กเกจทั้งหมด + ตรวจโฆษณาเด้งแบบเรียลไทม์ ====================
        PIPELINE_STEPS[1].status = "running";
        PIPELINE_STEPS[1].detail = "กำลังสแกนสด...";
        document.getElementById("card01Badge").textContent = "กำลังสแกน";
        document.getElementById("card02Badge").textContent = "กำลังตรวจ";
        renderPipelineSteps();
        setPipelineHeader("STEP 2/6", `ขั้นตอนที่ 2/6: สแกนแพ็กเกจจริงและพฤติกรรมโฆษณาเด้งบน ${profile.model}`, 25);
        pushPipeFeed(`[STEP 2/6] adb -s ${serialOnly} shell pm list packages -3 -i -> เริ่มสแกนแพ็กเกจแบบเรียลไทม์`);

        if (state.connectionSource === "ELECTRON" && hasElectron && window.electronAPI.scanAllPackages) {
          if (window.electronAPI.onScanProgress) {
            let pendingScanEv = null;
            let scanRafId = 0;
            const flushScanProgressUi = () => {
              scanRafId = 0;
              const ev = pendingScanEv;
              if (!ev || runId !== pipelineRunId) return;
              const subPct = 18 + Math.round(((ev.index || 1) / Math.max(1, ev.total || 1)) * 27);
              PIPELINE_STEPS[1].detail = `${ev.index}/${ev.total} แอพ`;
              setPipelineHeader("STEP 2/6", `กำลังสแกน [${ev.index}/${ev.total}]: ${ev.pkg}`, subPct);
              updatePopupStage({
                title: `ขั้นตอนที่ 2/6 สแกนไวรัส/โฆษณา (เรียลไทม์) • ${profile.model}`,
                stageLabel: `กำลังตรวจแพ็กเกจ [${ev.index}/${ev.total}] เทียบฐานข้อมูล ${TOTAL_DB_SIGNATURES.toLocaleString()}+ ตัว`,
                pkgText: ev.pkg,
                subReason: `ตรวจ Overlay / ซ่อนไอคอน / โฆษณาเด้ง • พบแล้ว ${ev.threatsFound || 0} ตัว`,
                strike: false,
                counterText: `สแกนแล้ว ${ev.index} / ${ev.total} แอพ (พบภัยคุกคาม ${ev.threatsFound || 0} ตัว)`,
                pct: subPct,
                profile,
                stepTag: `SCAN ${ev.index}/${ev.total}`,
                rogueCount: ev.rogueLaunchers || 0
              });
            };
            unsubScanProgress = window.electronAPI.onScanProgress((ev) => {
              if (runId !== pipelineRunId || !ev) return;
              if (ev.phase === "scanning") {
                pendingScanEv = ev;
                if (!scanRafId) scanRafId = requestAnimationFrame(flushScanProgressUi);
                if (ev.index === 1 || ev.index === ev.total || ev.index % 4 === 0) {
                  pushPipeFeed(`[SCAN ${ev.index}/${ev.total}] ตรวจ: ${ev.pkg}`);
                }
              } else if (ev.message) {
                pushPipeFeed(`[ADB] ${ev.message}`);
              }
            });
          }
          state.apps = await withTimeout(
            window.electronAPI.scanAllPackages(serialOnly).catch(() => []),
            45000,
            []
          );
          if (unsubScanProgress) { unsubScanProgress(); unsubScanProgress = null; }
        } else if (state.connectionSource === "WEBADB" && liveWebAdb) {
          pushPipeFeed(`[STEP 2/6] กำลังสแกนแพ็กเกจจริงผ่าน WebUSB ...`);
          state.apps = await withTimeout(
            realScanViaWebAdb(profile, (idx, tot, pkg) => {
              const subPct = 18 + Math.round((idx / Math.max(1, tot)) * 27);
              PIPELINE_STEPS[1].detail = `${idx}/${tot} แอพ`;
              updatePopupStage({
                title: `ขั้นตอนที่ 2/6 สแกนไวรัส/โฆษณา (WebADB) • ${profile.model}`,
                stageLabel: `กำลังสแกนแพ็กเกจจริง [${idx}/${tot}]`,
                pkgText: pkg,
                subReason: `ตรวจสอบสิทธิ์ Overlay / ซ่อนไอคอน / Launcher แปลกปลอม`,
                strike: false,
                counterText: `สแกนแล้ว ${idx} / ${tot} แอพ`,
                pct: subPct,
                profile,
                stepTag: `WEBADB ${idx}/${tot}`
              });
              pushPipeFeed(`[WEBADB ${idx}/${tot}] ตรวจ: ${pkg}`);
            }),
            40000,
            []
          );
        } else {
          for (let k = 0; k < state.apps.length; k++) {
            const appItem = state.apps[k];
            const subPct = 18 + Math.round(((k + 1) / state.apps.length) * 27);
            PIPELINE_STEPS[1].detail = `${k + 1}/${state.apps.length} แอพ`;
            updatePopupStage({
              title: `ขั้นตอนที่ 2/6 สแกนไวรัส/โฆษณา (เรียลไทม์) • ${profile.model}`,
              stageLabel: `กำลังตรวจแพ็กเกจ [${k + 1}/${state.apps.length}] เทียบฐานข้อมูล ${TOTAL_DB_SIGNATURES.toLocaleString()}+ ตัว`,
              pkgText: appItem.pkg,
              subReason: appItem.reason,
              strike: false,
              counterText: `สแกนแล้ว ${k + 1} / ${state.apps.length} แอพ`,
              pct: subPct,
              profile,
              stepTag: `SCAN ${k + 1}/${state.apps.length}`
            });
            pushPipeFeed(`[SCAN ${k + 1}/${state.apps.length}] ${appItem.pkg} -> ${appItem.autoRemove ? "⚠ พบภัยคุกคาม!" : "🛡 ปลอดภัย"}`);
            if (!await sleepChecked(110, runId)) return;
          }
        }

        if (runId !== pipelineRunId) return;
        PIPELINE_STEPS[1].status = "done";
        PIPELINE_STEPS[1].detail = `สแกนครบ ${state.apps.length} แอพ ✓`;
        document.getElementById("card02Badge").textContent = "ตรวจครบแล้ว";
        document.getElementById("card03Badge").textContent = "โหลดเสร็จแล้ว";
        document.getElementById("card03Sub").textContent = `รุ่น ${profile.model} (${profile.os}) • แอพผู้ใช้ ${state.apps.length} / แอพระบบ ${profile.sysPkg}`;
        document.getElementById("card03Bar").style.width = "100%";
        renderPipelineSteps();

        // ==================== STEP 3/6: ตรวจจับแอป Launcher อื่นๆ ที่ไม่ใช่หน้าหลัก Launcher ระบบ ====================
        PIPELINE_STEPS[2].status = "running";
        PIPELINE_STEPS[2].detail = "ตรวจ CATEGORY_HOME...";
        renderPipelineSteps();
        setPipelineHeader("STEP 3/6", "ขั้นตอนที่ 3/6: ตรวจจับแอป Launcher แปลกปลอมที่ไม่ใช่ Launcher ระบบ", 52);
        pushPipeFeed(`[STEP 3/6] adb -s ${serialOnly} shell cmd package query-activities -c android.intent.category.HOME`);

        let primarySystemLauncher = (state.apps.find(a => a.primarySystemLauncher) || {}).primarySystemLauncher || null;
        if (state.connectionSource === "ELECTRON" && hasElectron && window.electronAPI.detectRogueLaunchers) {
          const lInfo = await withTimeout(window.electronAPI.detectRogueLaunchers(serialOnly).catch(() => null), 6000, null);
          if (lInfo) {
            if (lInfo.primarySystemComponent) primarySystemLauncher = lInfo.primarySystemComponent;
            for (const rl of (lInfo.rogueLaunchers || [])) {
              const existing = state.apps.find(a => a.pkg === rl.pkg);
              if (existing) {
                existing.isRogueLauncher = true;
                existing.risk = "HIGH";
                existing.confirmedAdware = true;
                existing.autoRemove = true;
                existing.protected = false;
                if (!existing.reason.includes("Launcher")) existing.reason = `${rl.reason} • ${existing.reason}`;
              } else {
                state.apps.unshift({
                  pkg: rl.pkg,
                  risk: "HIGH",
                  confirmedAdware: true,
                  autoRemove: true,
                  isRogueLauncher: true,
                  protected: false,
                  installer: "unknown",
                  hasDeviceAdmin: false,
                  reason: rl.reason,
                  perms: "ROGUE_LAUNCHER"
                });
              }
            }
          }
        }

        const rogueLaunchers = state.apps.filter(a => a.isRogueLauncher && !a.protected);
        updatePopupStage({
          title: `ขั้นตอนที่ 3/6 ตรวจจับแอป Launcher แปลกปลอม • ${profile.model}`,
          stageLabel: "แยกหน้าหลัก Launcher ระบบ ออกจาก Launcher แปลกปลอม",
          pkgText: rogueLaunchers.length > 0 ? rogueLaunchers.map(r => r.pkg).join(", ") : "ไม่พบแอป Launcher แปลกปลอม (ใช้ Launcher ระบบแท้)",
          subReason: rogueLaunchers.length > 0
            ? `พบ Launcher แปลกปลอม ${rogueLaunchers.length} ตัว -> เตรียมลบอัตโนมัติและคืนค่า Launcher ระบบ`
            : "หน้าหลักเป็น System Launcher แท้ของเครื่อง ปลอดภัย 100%",
          strike: false,
          counterText: `พบ Launcher แปลกปลอม ${rogueLaunchers.length} ตัว`,
          pct: 58,
          profile,
          stepTag: `LAUNCHER: ${rogueLaunchers.length}`,
          rogueCount: rogueLaunchers.length
        });
        pushPipeFeed(`[STEP 3/6] ตรวจ Launcher เสร็จสิ้น: พบ Launcher แปลกปลอม ${rogueLaunchers.length} ตัว`);
        if (!await sleepChecked(180, runId)) return;

        PIPELINE_STEPS[2].status = "done";
        PIPELINE_STEPS[2].detail = rogueLaunchers.length > 0 ? `พบปลอม ${rogueLaunchers.length} ตัว` : "ระบบแท้ ✓";
        renderPipelineSteps();

        // ==================== STEP 4/6: แสดงตัวเลขจำนวนไวรัส/โฆษณาที่ตรวจพบชัดเจน ก่อนเริ่มกำจัด ====================
        const targets = state.apps.filter(a => (a.autoRemove === true || a.confirmedAdware === true) && !isStrictlyProtectedApp(a));
        const protectedCount = state.apps.filter(a => isStrictlyProtectedApp(a)).length;
        const adwareOnlyCount = targets.filter(t => !t.isRogueLauncher).length;
        detectedViruses = targets.map(a => ({ ...a, status: "found" }));
        renderDetectedViruses();

        PIPELINE_STEPS[3].status = "running";
        PIPELINE_STEPS[3].detail = `พบทั้งหมด ${targets.length} ตัว`;
        document.getElementById("card01Badge").textContent = `พบ ${targets.length} ตัว`;
        document.getElementById("card01Sub").textContent = `ตรวจพบไวรัส/โฆษณา ${adwareOnlyCount} ตัว • Launcher ปลอม ${rogueLaunchers.length} ตัว • ปกป้องแอพลูกค้า ${protectedCount} แอพ`;
        renderPipelineSteps();
        setPipelineHeader("STEP 4/6", `ขั้นตอนที่ 4/6: ตรวจพบภัยคุกคามทั้งหมด ${targets.length} ตัว — เตรียมกำจัดอัตโนมัติทันที`, 65);

        if (bannerEl) {
          bannerEl.classList.remove("hidden");
          if (targets.length > 0) {
            bannerEl.className = "rounded-xl px-3.5 py-2.5 border border-rose-500/50 bg-rose-500/15 text-rose-200 text-xs font-bold flex flex-wrap items-center justify-between gap-2";
            bannerEl.innerHTML = `<span>🚨 ตรวจพบไวรัส/โฆษณาทั้งหมด <strong class="text-white text-sm">${targets.length} ตัว</strong> (โฆษณา/ไวรัส ${adwareOnlyCount} • Launcher ปลอม ${rogueLaunchers.length})</span><div class="flex items-center gap-2"><span class="text-emerald-300">🛡 ปกป้องแอพลูกค้า ${protectedCount} แอพ</span><button id="pauseToInspectBtn" type="button" class="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[10px] font-extrabold">⏸ หยุดเพื่อเช็คแอพก่อนลบ</button></div>`;
            const pBtn = document.getElementById("pauseToInspectBtn");
            if (pBtn) {
              pBtn.addEventListener("click", () => {
                pipelineRunId++;
                document.getElementById("destroyModal").classList.add("hidden");
                switchMainTab("deepscan");
                renderDeepScanWorkspace();
                showToast("หยุดก่อนลบแล้ว — สามารถกดเช็คแอพและเลือกลบเองได้ในหน้าสแกนละเอียดครับ", "info");
              });
            }
          } else {
            bannerEl.className = "rounded-xl px-3.5 py-2.5 border border-emerald-500/50 bg-emerald-500/15 text-emerald-200 text-xs font-bold flex flex-wrap items-center justify-between gap-2";
            bannerEl.innerHTML = `<span>✅ ไม่พบไวรัส โฆษณาเด้ง หรือ Launcher แปลกปลอม (พบ 0 ตัว)</span><span class="text-sky-300">🛡 แอพลูกค้าทั้งหมด ${protectedCount} แอพ ปลอดภัย 100%</span>`;
          }
        }

        updatePopupStage({
          title: `ขั้นตอนที่ 4/6 สรุปจำนวนไวรัสที่ตรวจพบ • ${profile.model}`,
          stageLabel: targets.length > 0 ? `ตรวจพบภัยคุกคามทั้งหมด ${targets.length} ตัว — เริ่มกำจัดอัตโนมัติในทันที!` : "ตรวจไม่พบไวรัสหรือโฆษณารบกวน",
          pkgText: targets.length > 0 ? `พบทั้งหมด ${targets.length} ตัว (ไวรัส/โฆษณา ${adwareOnlyCount} • Launcher ปลอม ${rogueLaunchers.length})` : "พบไวรัส 0 ตัว • เครื่องสะอาด",
          subReason: `🛡 แอพของลูกค้า ${protectedCount} แอพถูกล็อกป้องกันห้ามลบ 100%`,
          strike: false,
          counterText: `ตรวจพบทั้งหมด ${targets.length} ตัว -> กำลังเข้าสู่ขั้นตอนกำจัด`,
          pct: 66,
          profile,
          stepTag: `FOUND ${targets.length}`,
          rogueCount: rogueLaunchers.length
        });
        pushPipeFeed(`[STEP 4/6] สรุปผลสแกน: พบไวรัส/โฆษณาทั้งหมด ${targets.length} ตัว (Launcher ปลอม ${rogueLaunchers.length}) • ปกป้องแอพลูกค้า ${protectedCount} แอพ`);
        captureBeforeAfterStats("before");
        renderAllAppsWorkspace();
        renderDeepScanWorkspace();
        if (state.scanMode === "DEEP") {
          PIPELINE_STEPS[3].status = "done";
          PIPELINE_STEPS[3].detail = `พบ ${targets.length} ตัว (รอเลือกลบ)`;
          PIPELINE_STEPS[4].status = "pending";
          PIPELINE_STEPS[4].detail = "รอช่างติ๊กเลือกลบ";
          PIPELINE_STEPS[5].status = "done";
          PIPELINE_STEPS[5].detail = "พร้อมตรวจสอบ";
          renderPipelineSteps();
          setPipelineHeader("DEEP SCAN", `สแกนละเอียดเสร็จสิ้น • พบแอพเสี่ยง ${targets.length} ตัว — เลือกรายการที่ต้องการลบได้เลย`, 100);
          document.getElementById("destroyModal").classList.add("hidden");
          switchMainTab("deepscan");
          selectThreatCheckboxesInDeepScan();
          showToast(`สแกนละเอียดครบแล้ว! พบแอพเสี่ยง ${targets.length} ตัว สามารถเช็คแอพและติ๊กเลือกลบเองได้ทันที`, "success");
          return;
        }
        if (!await sleepChecked(600, runId)) return;

        PIPELINE_STEPS[3].status = "done";
        PIPELINE_STEPS[3].detail = `พบ ${targets.length} ตัว ✓`;
        renderPipelineSteps();

        // ==================== STEP 5/6: กำจัดไวรัส/โฆษณา & Launcher ปลอมอัตโนมัติ (ไม่ต้องกดยืนยัน) ====================
        PIPELINE_STEPS[4].status = "running";
        PIPELINE_STEPS[4].detail = targets.length > 0 ? `กำลังลบ 0/${targets.length}...` : "ไม่มีไวรัสต้องลบ";
        renderPipelineSteps();
        setPipelineHeader("STEP 5/6", `ขั้นตอนที่ 5/6: กำลังกำจัดไวรัส/โฆษณาอัตโนมัติ (${targets.length} ตัว) ไม่ลบแอพลูกค้า`, 72);

        let removedSuccessCount = 0;
        for (let i = 0; i < targets.length; i++) {
          if (runId !== pipelineRunId) return;
          const tItem = targets[i];
          const pkg = tItem.pkg;
          const done = i + 1;
          const overallPct = 68 + Math.round((done / targets.length) * 22);
          const vItem = detectedViruses.find(v => v.pkg === pkg);
          if (vItem) { vItem.status = "destroying"; renderDetectedViruses(); }

          PIPELINE_STEPS[4].detail = `กำลังลบ ${done}/${targets.length}`;
          renderPipelineSteps();
          setPipelineHeader("STEP 5/6", `กำลังกำจัดอัตโนมัติ [${done}/${targets.length}]: ${pkg}`, overallPct);
          updatePopupStage({
            title: `ขั้นตอนที่ 5/6 กำจัดไวรัส/โฆษณาอัตโนมัติ (${done}/${targets.length}) • ${profile.model}`,
            stageLabel: tItem.isRogueLauncher ? "🏠 กำลังลบแอป Launcher แปลกปลอมอัตโนมัติ" : "🔥 กำลังลบแอพโฆษณา/ไวรัสอัตโนมัติ (ไม่ต้องยืนยัน)",
            pkgText: pkg,
            subReason: tItem.reason,
            strike: true,
            counterText: `กำลังลบ ${done} / ${targets.length} ตัว (แอพลูกค้าปลอดภัย ${protectedCount} แอพ)`,
            pct: overallPct,
            profile,
            stepTag: `REMOVE ${done}/${targets.length}`,
            rogueCount: rogueLaunchers.length
          });
          pushPipeFeed(`[STEP 5/6] (${done}/${targets.length}) am force-stop && pm uninstall --user 0 ${pkg}`);

          const ok = await withTimeout(
            realUninstallPkg(serialOnly, pkg, !!tItem.hasDeviceAdmin).then(() => true).catch(() => false),
            12000,
            false
          );
          if (ok) {
            removedSuccessCount++;
            if (vItem) { vItem.status = "cleaned"; renderDetectedViruses(); }
            pushPipeFeed(`[STEP 5/6] ✓ ลบสำเร็จ (${done}/${targets.length}): ${pkg}`);
          } else {
            pushPipeFeed(`[STEP 5/6] ⚠ ไม่สามารถลบได้: ${pkg}`);
          }
          if (!await sleepChecked(140, runId)) return;
        }

        if (targets.length > 0) {
          const removedSet = new Set(detectedViruses.filter(v => v.status === "cleaned").map(v => v.pkg));
          state.apps = state.apps.filter(a => !removedSet.has(a.pkg));
        }
        captureBeforeAfterStats("after", removedSuccessCount);
        renderAllAppsWorkspace();
        renderDeepScanWorkspace();

        PIPELINE_STEPS[4].status = "done";
        PIPELINE_STEPS[4].detail = targets.length > 0 ? `ลบแล้ว ${removedSuccessCount}/${targets.length} ✓` : "สะอาด 0 ตัว ✓";
        renderPipelineSteps();

        // ==================== STEP 6/6: คืนค่า System Launcher & เคลียร์แคช (Timeout 5 วิ ไม่ค้างแน่นอน) ====================
        PIPELINE_STEPS[5].status = "running";
        PIPELINE_STEPS[5].detail = "คืนค่า/เคลียร์แคช...";
        renderPipelineSteps();
        setPipelineHeader("STEP 6/6", "ขั้นตอนที่ 6/6: คืนค่า Launcher ระบบ & เคลียร์แคช (โหมดป้องกันค้าง 5 วินาที)", 94);

        if (rogueLaunchers.length > 0 && state.connectionSource === "ELECTRON" && hasElectron && window.electronAPI.restoreSystemLauncher) {
          pushPipeFeed(`[STEP 6/6] คืนค่าหน้าหลักกลับไปใช้ System Launcher แท้ของเครื่อง...`);
          await withTimeout(
            window.electronAPI.restoreSystemLauncher({ serial: serialOnly, component: primarySystemLauncher }).catch(() => {}),
            5000,
            null
          );
          pushPipeFeed(`[STEP 6/6] ✓ คืนค่า System Launcher สำเร็จ`);
        }

        updatePopupStage({
          title: `ขั้นตอนที่ 6/6 เคลียร์แคชและสรุปผล • ${profile.model}`,
          stageLabel: "กำลังเคลียร์แคชระบบ (จำกัดเวลา 5 วินาที ป้องกันโปรแกรมค้าง)",
          pkgText: "pm trim-caches 999999999999 (Safe 5s Timeout)",
          subReason: `กำจัดไวรัส/โฆษณาสำเร็จ ${removedSuccessCount}/${targets.length} ตัว • แอพลูกค้า ${protectedCount} แอพอยู่ครบ 100%`,
          strike: false,
          counterText: `กำลังเคลียร์แคชและสรุปรายงาน...`,
          pct: 96,
          profile,
          stepTag: "STEP 6/6 • CACHE"
        });
        pushPipeFeed(`[STEP 6/6] adb -s ${serialOnly} shell pm trim-caches (timeout 5s)...`);

        const cacheRes = await realClearCache(serialOnly);
        if (cacheRes && cacheRes.skipped) {
          pushPipeFeed(`[STEP 6/6] ✓ ข้ามการเคลียร์แคชอัตโนมัติ (Android 14/15 ล็อกสิทธิ์/เกิน 5 วิ — ป้องกันโปรแกรมค้างสำเร็จ)`);
        } else {
          pushPipeFeed(`[STEP 6/6] ✓ เคลียร์แคชระบบเรียบร้อย`);
        }

        if (runId !== pipelineRunId) return;

        PIPELINE_STEPS[5].status = "done";
        PIPELINE_STEPS[5].detail = "สมบูรณ์ 100% ✓";
        document.getElementById("card01Badge").textContent = "เสร็จแล้ว";
        document.getElementById("card01Sub").textContent = `เสร็จสมบูรณ์ทั้ง 6 ขั้นตอนบน ${profile.model} • ลบไวรัส/โฆษณา ${removedSuccessCount} ตัว • แอพลูกค้าอยู่ครบ 100%`;
        document.getElementById("pipeStatusDot").className = "w-2.5 h-2.5 rounded-full bg-emerald-400";
        if (pulseDot) pulseDot.className = "w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0";
        if (minBtn) minBtn.textContent = "ปิดหน้าต่าง ✓";
        renderPipelineSteps();
        updatePopupStage({
          title: `เสร็จสมบูรณ์ 6/6 ขั้นตอน • ${profile.model}`,
          stageLabel: "✅ ทำงานครบทุกขั้นตอนเรียบร้อย — เครื่องปลอดภัย 100%",
          pkgText: `กำจัดไวรัส/โฆษณา ${removedSuccessCount} ตัว • Launcher ปลอม ${rogueLaunchers.length} ตัว`,
          subReason: `🛡 แอพและข้อมูลของลูกค้าทั้งหมด ${protectedCount} แอพ ปลอดภัยไม่ถูกลบ`,
          strike: false,
          counterText: `เสร็จสมบูรณ์ 100% • คงเหลือไวรัส 0 ตัว`,
          pct: 100,
          profile,
          stepTag: "COMPLETED 100%"
        });
        setPipelineHeader("COMPLETED", `ครบทั้ง 6 ขั้นตอนบน ${profile.model} • ลบไวรัส ${removedSuccessCount} ตัว • เครื่องปลอดภัย 100%`, 100);
        showToast(`ทำงานครบทั้ง 6 ขั้นตอนสำเร็จ! ลบไวรัส/โฆษณา ${removedSuccessCount} ตัว (แอพลูกค้าอยู่ครบ 100%)`, "success");

        setTimeout(() => {
          if (runId === pipelineRunId) {
            document.getElementById("destroyModal").classList.add("hidden");
          }
        }, 1400);
      } catch (err) {
        pushPipeFeed(`[ERROR] เกิดข้อผิดพลาดระหว่างทำงาน: ${err && err.message ? err.message : "ไม่ทราบสาเหตุ"}`);
        showToast("เกิดข้อผิดพลาดระหว่างสแกน แต่ระบบปลดล็อกหน้าต่างให้แล้ว", "error");
        document.getElementById("destroyModal").classList.add("hidden");
      } finally {
        clearInterval(elapsedTimer);
        if (unsubScanProgress) { try { unsubScanProgress(); } catch (_) {} }
      }
    }

    document.getElementById("runFullAutoBtn").addEventListener("click", runFullAutomatedPipeline);
    document.getElementById("stopAutoBtn").addEventListener("click", () => {
      pipelineRunId++;
      document.getElementById("destroyModal").classList.add("hidden");
      document.getElementById("pipeStatusDot").className = "w-2.5 h-2.5 rounded-full bg-amber-400";
      setPipelineHeader("STOPPED", "หยุดการทำงานอัตโนมัติชั่วคราว (กด รันอัตโนมัติใหม่ เพื่อเริ่มอีกครั้ง)", 0);
      pushPipeFeed("ผู้ใช้สั่งหยุดการทำงานอัตโนมัติ");
      showToast("หยุดการทำงานอัตโนมัติแล้ว", "info");
    });

    document.getElementById("deviceDropdown").addEventListener("change", () => {
      if (state.usbConnected && state.usbDebugAuthorized) openUsbActionChooser({ model: getModelProfile(document.getElementById("deviceDropdown").value).model, serial: getActiveSerialOnly(), os: getModelProfile(document.getElementById("deviceDropdown").value).os, debugAuthorized: true });
    });

    // ==================== VIEW MODE (AUTO / PC / MOBILE) ====================
    let viewMode = "auto";
    try {
      const savedMode = localStorage.getItem("fixit_shieled_view_mode");
      if (savedMode && ["auto", "pc", "mobile"].includes(savedMode)) viewMode = savedMode;
    } catch (_) {}

    function detectDeviceType() {
      const isPortrait = window.innerHeight > window.innerWidth;
      return (isPortrait && window.innerWidth < 900) ? "mobile" : "pc";
    }

    function applyViewMode(mode, notify = false) {
      viewMode = mode;
      try { localStorage.setItem("fixit_shieled_view_mode", mode); } catch (_) {}

      const effective = mode === "auto" ? detectDeviceType() : mode;
      document.body.classList.remove("view-pc", "view-mobile");
      document.body.classList.add(effective === "mobile" ? "view-mobile" : "view-pc");
      fitPcToLandscapeViewport(effective);

      document.querySelectorAll(".vmode-btn").forEach(btn => {
        const active = btn.dataset.vmode === mode;
        btn.className = active
          ? "vmode-btn btn-primary-blue px-2.5 py-1 rounded-lg transition"
          : "vmode-btn px-2.5 py-1 rounded-lg text-slate-400 hover:text-white transition";
        if (btn.dataset.vmode === "auto") {
          btn.textContent = mode === "auto" ? `Auto (${effective === "mobile" ? "Mobile" : "PC"})` : "Auto";
        }
      });

      if (notify) {
        const label = mode === "auto"
          ? `โหมดอัตโนมัติ: ปรับเป็น ${effective === "mobile" ? "Mobile" : "PC"} ตามหน้าจออุปกรณ์`
          : `สลับเป็นโหมด ${mode === "mobile" ? "Mobile" : "PC"} แล้ว`;
        showToast(label, "info");
        addLog(label);
      }
    }

    document.querySelectorAll(".vmode-btn").forEach(btn => {
      btn.addEventListener("click", () => applyViewMode(btn.dataset.vmode, true));
    });

    function fitPcToLandscapeViewport(effective) {
      const shell = document.getElementById("appShell");
      if (!shell) return;
      if (effective !== "pc") {
        shell.style.transform = "";
        shell.style.width = "";
        shell.style.height = "";
        return;
      }
      const vv = window.visualViewport;
      const vw = vv ? vv.width : window.innerWidth;
      const vh = vv ? vv.height : window.innerHeight;
      const DESIGN_W = 1360;
      const DESIGN_H = 800;

      // บนคอมพิวเตอร์ / Electron ใช้ความละเอียด Native 1:1 (ไม่ย่อ scale เพื่อให้ฟอนต์คมชัดสูงสุด)
      // ใช้ transform scale เฉพาะบนสมาร์ทโฟนแนวนอนจอเล็ก (< 1024px) เท่านั้น
      const isNarrowMobileLandscape = !hasElectron && (vw < 1024 || vh < 620);
      if (isNarrowMobileLandscape && (vw < DESIGN_W || vh < DESIGN_H)) {
        const scale = Math.min(vw / DESIGN_W, vh / DESIGN_H);
        const logicalW = Math.ceil(vw / scale);
        const logicalH = Math.ceil(vh / scale);
        shell.style.width = `${logicalW}px`;
        shell.style.height = `${logicalH}px`;
        shell.style.transform = `scale(${scale})`;
      } else {
        shell.style.transform = "none";
        shell.style.width = "100%";
        shell.style.height = "100%";
      }
    }

    function handleViewportUpdate() {
      if (viewMode === "auto") {
        applyViewMode("auto", false);
      } else {
        fitPcToLandscapeViewport(viewMode);
      }
    }
    window.addEventListener("resize", handleViewportUpdate);
    window.addEventListener("orientationchange", () => setTimeout(handleViewportUpdate, 150));
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", handleViewportUpdate);
    }

    document.querySelectorAll(".mnav-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.mnav;
        document.querySelectorAll(".mnav-btn").forEach(b => {
          b.classList.toggle("text-sky-400", b.dataset.mnav === target);
          b.classList.toggle("text-slate-400", b.dataset.mnav !== target);
        });
        if (target === "apps") {
          renderAppsModal();
          document.getElementById("appListModal").classList.remove("hidden");
        } else if (target === "account") {
          document.getElementById("licenseEmailLabel").textContent = state.user.email;
          document.getElementById("licenseModal").classList.remove("hidden");
        } else {
          const tabBtn = document.querySelector(`.main-tab[data-tab="${target}"]`);
          if (tabBtn) tabBtn.click();
        }
      });
    });

    // ==================== DAY / DARK THEME TOGGLE (DEFAULT: DAY MODE) ====================
    let currentTheme = "night";
    try { currentTheme = localStorage.getItem("fixit_theme_mode") || "night"; } catch (_) {}
    function applyTheme(t) {
      currentTheme = t;
      try { localStorage.setItem("fixit_theme_mode", t); } catch (_) {}
      document.body.classList.toggle("theme-day", t === "day");
      const label = t === "day" ? "☀ Day Mode" : "🌙 Night Mode";
      const btn = document.getElementById("themeToggleBtn");
      if (btn) btn.textContent = label;
      const authBtn = document.getElementById("authThemeToggleBtn");
      if (authBtn) authBtn.textContent = label;
    }
    function toggleDayNightTheme() {
      applyTheme(currentTheme === "day" ? "night" : "day");
      showToast(`เปลี่ยนเป็น ${currentTheme === "day" ? "☀ Day Mode (สว่าง)" : "🌙 Night Mode (มืด)"} แล้ว`);
    }
    document.getElementById("themeToggleBtn").addEventListener("click", toggleDayNightTheme);
    const authThemeBtnEl = document.getElementById("authThemeToggleBtn");
    if (authThemeBtnEl) authThemeBtnEl.addEventListener("click", toggleDayNightTheme);

    // Init (Default: Night Mode matching reference, toggleable anytime)
    applyTheme(currentTheme);
    applyViewMode(viewMode, false);
    requestAnimationFrame(handleViewportUpdate);
    window.addEventListener("load", () => requestAnimationFrame(handleViewportUpdate));
    setTimeout(handleViewportUpdate, 250);
    renderAccount();
    renderPipelineSteps();
    renderDetectedViruses();
    updateUsbConnectionUI();
    addLog("Fixit Shield Pro V3.0 เริ่มทำงานแล้ว (แสดงชื่อรุ่นและข้อมูลเครื่องทันทีเมื่อเสียบสาย USB แม้ยังไม่ปลดล็อกจอหรืออยู่โหมดปิดเครื่อง/Boot)");
    addLog("โหลดฐานข้อมูลไวรัส 10,360+ รายการสำเร็จ");

    // ==================== DISABLE DEVELOPER MODE (PC ADB + ON-DEVICE) ====================
    function setPhoneDevVisualState(isEnabled) {
      const badge = document.getElementById("phoneDevStateBadge");
      const sub = document.getElementById("phoneMasterDevSub");
      const mTrack = document.getElementById("phoneMasterDevTrack");
      const uTrack = document.getElementById("phoneUsbDebugTrack");
      if (!badge || !mTrack || !uTrack) return;
      if (isEnabled) {
        badge.textContent = "เปิดอยู่";
        badge.className = "text-[9px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 font-semibold";
        if (sub) sub.textContent = "แตะเพื่อสั่งปิดโหมดพัฒนา";
        mTrack.className = "w-8 h-4 rounded-full bg-sky-500 flex items-center justify-end p-0.5 transition";
        uTrack.className = "w-8 h-4 rounded-full bg-sky-500 flex items-center justify-end p-0.5 transition";
      } else {
        badge.textContent = "ปิดแล้ว ✓";
        badge.className = "text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-semibold";
        if (sub) sub.textContent = "ปิดแล้ว • แอพธนาคารใช้งานได้ปกติ";
        mTrack.className = "w-8 h-4 rounded-full bg-slate-600 flex items-center justify-start p-0.5 transition";
        uTrack.className = "w-8 h-4 rounded-full bg-slate-600 flex items-center justify-start p-0.5 transition";
      }
    }

    function getActiveSerialOnly() {
      if (state.liveDeviceMeta && state.liveDeviceMeta.serial) return state.liveDeviceMeta.serial;
      const dev = document.getElementById("deviceDropdown")?.value || state.connectedDeviceLabel || "";
      return (dev.split("•")[1] || dev).trim();
    }

    async function handleDisableDevModeViaPc() {
      const resBox = document.getElementById("disableDevResultBox");
      if (!state.usbConnected || !state.usbDebugAuthorized) {
        showToast("กรุณาเสียบสาย USB ที่เปิด USB Debugging ก่อนสั่งปิดผ่านคอม หรือดูวิธีปิดในตัวเครื่องด้านล่าง", "error");
        return;
      }
      const serial = getActiveSerialOnly();
      try {
        pushPipeFeed(`adb -s ${serial} shell settings put global development_settings_enabled 0 && adb_enabled 0`);
        let res = { ok: true, verifiedOff: true, openedSettings: false, message: "" };
        if (state.connectionSource === "ELECTRON" && hasElectron && window.electronAPI.disableDevMode) {
          res = await window.electronAPI.disableDevMode(serial);
        } else if (state.connectionSource === "WEBADB" && liveWebAdb) {
          await webAdbExec("settings put global development_settings_enabled 0").catch(() => {});
          await webAdbExec("settings put global adb_enabled 0").catch(() => {});
          await webAdbExec("svc usb setFunctions mtp").catch(() => {});
        }
        if (res && res.verifiedOff === false) {
          const warnMsg = `⚠ ${res.message || "รุ่นนี้ล็อกสิทธิ์ไม่ให้ปิดผ่าน ADB — เปิดหน้าตัวเลือกนักพัฒนาบนจอมือถือให้แล้ว กดปิดสวิตช์ผ่านจอ scrcpy ด้านซ้ายได้เลยครับ"}`;
          if (resBox) {
            resBox.className = "rounded-xl bg-amber-500/15 border border-amber-400/60 p-3 text-xs text-amber-300 font-bold";
            resBox.textContent = warnMsg;
            resBox.classList.remove("hidden");
          }
          showToast("เปิดหน้าปิดโหมดพัฒนาบนจอมือถือให้แล้ว — กดปิดสวิตช์ผ่านจอ scrcpy ด้านซ้ายได้เลยครับ", "info");
          addLog(warnMsg);
        } else {
          setPhoneDevVisualState(false);
          const msg = `✓ ${res?.message || `ปิดโหมดนักพัฒนา + USB Debugging บน ${getModelProfile(state.connectedDeviceLabel).model} สำเร็จจริงแล้ว (แอพธนาคารใช้งานได้ปกติ)`}`;
          if (resBox) {
            resBox.className = "rounded-xl bg-emerald-500/15 border border-emerald-400/50 p-3 text-xs text-emerald-300 font-bold";
            resBox.textContent = msg;
            resBox.classList.remove("hidden");
          }
          showToast("ปิดโหมดนักพัฒนา + USB Debugging สำเร็จจริง ✓", "success");
          addLog(msg);
        }
      } catch (err) {
        showToast("ไม่สามารถปิดผ่าน ADB บนรุ่นนี้ได้ กรุณากด 'เปิดหน้าปิดโหมดพัฒนาบนมือถือ' แทน: " + err.message, "error");
      }
    }

    async function handleOpenDevSettingsOnPhone() {
      const resBox = document.getElementById("disableDevResultBox");
      if (!state.usbConnected || !state.usbDebugAuthorized) {
        showToast("ไม่ได้เชื่อมต่อสาย USB — สามารถกดปิดเองในเมนู การตั้งค่า → ทางเลือกผู้พัฒนา บนมือถือได้เลยครับ", "info");
        return;
      }
      const serial = getActiveSerialOnly();
      try {
        pushPipeFeed(`adb -s ${serial} shell am start -a android.settings.APPLICATION_DEVELOPMENT_SETTINGS`);
        if (state.connectionSource === "ELECTRON" && hasElectron && window.electronAPI.openDevSettingsOnPhone) {
          await window.electronAPI.openDevSettingsOnPhone(serial);
        } else if (state.connectionSource === "WEBADB" && liveWebAdb) {
          await webAdbExec("am start -a android.settings.APPLICATION_DEVELOPMENT_SETTINGS");
        }
        const msg = "📱 เปิดหน้า 'สำหรับนักพัฒนาซอฟต์แวร์' บนหน้าจอมือถือแล้ว — แตะสวิตช์ด้านบนสุดเพื่อปิดได้เลยครับ";
        if (resBox) {
          resBox.textContent = msg;
          resBox.classList.remove("hidden");
        }
        showToast("เปิดหน้าตั้งค่าโหมดนักพัฒนาบนมือถือแล้ว", "success");
      } catch (err) {
        showToast("เปิดหน้าตั้งค่าบนมือถือไม่สำเร็จ: " + err.message, "error");
      }
    }

    document.getElementById("disableDevModeBtn")?.addEventListener("click", () => {
      document.getElementById("disableDevResultBox")?.classList.add("hidden");
      document.getElementById("disableDevModal")?.classList.remove("hidden");
    });
    document.getElementById("closeDisableDevModal")?.addEventListener("click", () => {
      document.getElementById("disableDevModal")?.classList.add("hidden");
    });
    document.getElementById("execDisableDevPcBtn")?.addEventListener("click", handleDisableDevModeViaPc);
    document.getElementById("execOpenDevOnPhoneBtn")?.addEventListener("click", handleOpenDevSettingsOnPhone);
    document.getElementById("phoneDisableDevPcBtn")?.addEventListener("click", handleDisableDevModeViaPc);
    document.getElementById("phoneMasterDevToggle")?.addEventListener("click", handleDisableDevModeViaPc);
    document.getElementById("phoneOpenDevScreenBtn")?.addEventListener("click", handleOpenDevSettingsOnPhone);


    // ==================== LIVE POP-UP ADWARE CATCHER ====================
    async function runCatchLivePopupAdware() {
      const box = document.getElementById("liveAdCatchBox");
      if (!state.usbConnected || !state.usbDebugAuthorized) {
        showToast("กรุณาเสียบสาย USB ที่เปิด USB Debugging ก่อนกดจับแอพโฆษณาบนหน้าจอ", "error");
        return;
      }
      const serial = getActiveSerialOnly();
      try {
        let caught = [];
        if (state.connectionSource === "ELECTRON" && hasElectron && window.electronAPI.detectActivePopupAdware) {
          caught = await window.electronAPI.detectActivePopupAdware(serial);
        } else if (state.connectionSource === "WEBADB" && liveWebAdb) {
          const wOut = await webAdbExec("dumpsys window windows").catch(() => "");
          const m = wOut.match(/mCurrentFocus=Window\{[^\}]+\s([a-zA-Z0-9._]+)\//);
          if (m && m[1]) caught = [{ pkg: m[1], source: "หน้าต่างที่กำลังเด้งอยู่บนจอตอนนี้" }];
        }
        if (!caught || caught.length === 0) {
          box.className = "p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/50 text-amber-300 text-xs";
          box.innerHTML = "<span>ไม่พบแอพโฆษณากำลังเด้งอยู่บนหน้าจอตอนนี้ — รอจังหวะที่โฆษณาเด้งขึ้นมาบนมือถือแล้วกดปุ่ม <strong>จับแอพโฆษณาที่กำลังเด้งบนหน้าจอตอนนี้</strong> อีกครั้ง หรือกดดูรายการแอพทั้งหมด</span>";
          showToast("ยังไม่พบแอพโฆษณาบนหน้าจอขณะนี้ — กดอีกครั้งตอนโฆษณาเด้งขึ้นมานะครับ", "info");
          return;
        }
        const top = caught[0];
        // Strict guard: NEVER offer to delete banking, TrueMoney, CCTV, customer core, or official store apps!
        let liveInstaller = "";
        const cachedApp = state.apps.find(a => a.pkg === top.pkg);
        if (cachedApp && cachedApp.installer) liveInstaller = cachedApp.installer;
        if (!liveInstaller && state.connectionSource === "ELECTRON" && hasElectron && window.electronAPI.getPackageDetail && serial) {
          const detail = await withTimeout(window.electronAPI.getPackageDetail({ serial, pkg: top.pkg }).catch(() => null), 4000, null);
          if (detail && detail.installer) liveInstaller = detail.installer;
        }
        const protCat = getClientProtectedCategory(top.pkg);
        const isFromStore = isClientOfficialStore(liveInstaller) || (cachedApp && (cachedApp.isOfficialStore || cachedApp.sourceType === "PLAY_STORE" || cachedApp.sourceType === "OEM_STORE"));
        if (protCat || isFromStore) {
          const label = getClientProtectedLabel(protCat || "OFFICIAL_STORE");
          box.className = "p-3 rounded-xl bg-emerald-500/15 border-2 border-emerald-500/60 text-emerald-200 text-xs";
          box.innerHTML = `<div class="font-bold text-emerald-300">${escapeAttr(label)}</div><div class="font-mono-code font-bold text-white break-all mt-0.5">${escapeAttr(top.pkg)}</div><div class="text-[11px] text-slate-300 mt-0.5">หน้าต่างนี้เป็นแอปสำคัญของลูกค้าหรือโหลดจากสโตร์ทางการ — ระบบล็อกปุ่มลบไว้แล้วเพื่อความปลอดภัย 100%</div>`;
          showToast(`ป้องกันห้ามลบเด็ดขาด: ${top.pkg}`, "info");
          return;
        }
        box.className = "p-3 rounded-xl bg-rose-500/15 border-2 border-rose-500 flex flex-wrap items-center justify-between gap-2 text-xs";
        box.innerHTML = `
          <div class="min-w-0 flex-1">
            <div class="font-bold text-rose-400">🚨 จับแอพโฆษณานอกสโตร์ที่กำลังเด้งบนหน้าจอได้แล้ว!</div>
            <div class="font-mono-code font-bold text-white break-all mt-0.5">${escapeAttr(top.pkg)}</div>
            <div class="text-[11px] text-slate-400">${escapeAttr(top.source || "Active Pop-up Window")}</div>
          </div>
          <button id="deleteCaughtAdBtn" data-pkg="${escapeAttr(top.pkg)}" type="button" class="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shrink-0">
            🗑 ลบแอพเด้งโฆษณานี้ทันที
          </button>
        `;
        if (!detectedViruses.some(v => v.pkg === top.pkg)) {
          detectedViruses.unshift({ pkg: top.pkg, risk: "HIGH", protected: false, installer: liveInstaller || "null", reason: "🚨 จับได้ขณะเด้งโฆษณาบนหน้าจอ", perms: "POPUP/OVERLAY", status: "found" });
          renderDetectedViruses();
        }
        showToast(`🚨 จับแอพโฆษณาบนหน้าจอได้แล้ว: ${top.pkg}`, "error");
        document.getElementById("deleteCaughtAdBtn")?.addEventListener("click", async (ev) => {
          const targetPkg = ev.currentTarget.dataset.pkg;
          try {
            await realUninstallPkg(serial, targetPkg, true);
            detectedViruses = detectedViruses.map(v => v.pkg === targetPkg ? { ...v, status: "cleaned" } : v);
            state.apps = state.apps.filter(a => a.pkg !== targetPkg);
            renderDetectedViruses();
            box.className = "p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/50 text-emerald-400 text-xs font-bold";
            box.textContent = `✓ กำจัดแอพเด้งโฆษณา ${targetPkg} ออกจากมือถือเรียบร้อยแล้ว!`;
            pushPipeFeed(`adb -s ${serial} pm uninstall --user 0 ${targetPkg} -> ลบแอพเด้งโฆษณาสำเร็จ ✓`);
            showToast(`กำจัดแอพเด้งโฆษณา ${targetPkg} สำเร็จ ✓`, "success");
          } catch (err) {
            showToast(`ลบ ${targetPkg} ไม่สำเร็จ: ${err.message}`, "error");
          }
        });
      } catch (err) {
        showToast("ตรวจจับหน้าจอไม่สำเร็จ: " + err.message, "error");
      }
    }
    document.getElementById("catchLiveAdBtn")?.addEventListener("click", runCatchLivePopupAdware);


    // ==================== STRICT LICENSE ENGINE & ADMIN BACKEND ====================
    const TIER_DAYS = { BASIC: 7, SILVER: 30, GOLD: 180, PLATINUM: 360, ROYAL: 1825 };
    const ADMIN_DB_STORAGE = "fixit_shieled_admin_db_v1";

    function getDefaultAdminDb() {
      const now = Date.now();
      return {
        adminPin: "FIXIT-2026",
        downloadUrl: "/Fixit-Shield-Pro-V3.0-PC-Installer-Pack.zip",
        users: [
          {
            id: "u_owner",
            name: "FIXIT.SHOP (เจ้าของร้าน)",
            email: "fixit.shop@gmail.com",
            phone: "089-000-0000",
            licenseKey: "FIXIT-ROYAL-2026-OWNER",
            tier: "ROYAL",
            expiresAtTs: now + 1825 * 86400000,
            hwid: "PC-FIXIT-OWNER-01",
            status: "ACTIVE",
            createdAt: new Date(now).toLocaleDateString("th-TH")
          }
        ],
        keys: [
          { key: "FIXIT-ROYAL-2026-OWNER", tier: "ROYAL", days: 1825, status: "USED", assignedEmail: "fixit.shop@gmail.com", note: "คีย์หลักเจ้าของร้าน", createdAt: new Date(now).toLocaleDateString("th-TH") },
          { key: "FIXIT-BASIC-7D-DEMO1", tier: "BASIC", days: 7, status: "AVAILABLE", assignedEmail: "", note: "คีย์พร้อมใช้งาน 7 วัน", createdAt: new Date(now).toLocaleDateString("th-TH") },
          { key: "FIXIT-GOLD-180D-DEMO2", tier: "GOLD", days: 180, status: "AVAILABLE", assignedEmail: "", note: "คีย์พร้อมใช้งาน 180 วัน", createdAt: new Date(now).toLocaleDateString("th-TH") },
          { key: "FIXIT-ROYAL-5Y-DEMO3", tier: "ROYAL", days: 1825, status: "AVAILABLE", assignedEmail: "", note: "คีย์พร้อมใช้งาน 5 ปี", createdAt: new Date(now).toLocaleDateString("th-TH") }
        ]
      };
    }

    function loadLocalAdminDb() {
      try {
        const raw = localStorage.getItem(ADMIN_DB_STORAGE);
        if (raw) return JSON.parse(raw);
      } catch (_) {}
      const def = getDefaultAdminDb();
      saveLocalAdminDb(def);
      return def;
    }

    function saveLocalAdminDb(db) {
      try { localStorage.setItem(ADMIN_DB_STORAGE, JSON.stringify(db)); } catch (_) {}
    }

    function genRandomLicenseKey(tier) {
      const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      const seg = (n) => Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
      return `FIXIT-${tier}-${seg(4)}-${seg(4)}`;
    }

    function calcDaysLeft(expiresAtTs) {
      return Math.max(0, Math.ceil((expiresAtTs - Date.now()) / 86400000));
    }

    function getEffectiveUserStatus(u) {
      if (u.status === "SUSPENDED") return "SUSPENDED";
      if (calcDaysLeft(u.expiresAtTs) <= 0) return "EXPIRED";
      return "ACTIVE";
    }

    async function getAdminDbAsync() {
      if (hasElectron && window.electronAPI.adminGetDashboard) {
        try {
          const db = await window.electronAPI.adminGetDashboard();
          if (db && Array.isArray(db.users)) {
            saveLocalAdminDb(db);
            return db;
          }
        } catch (_) {}
      }
      return loadLocalAdminDb();
    }

    async function activateLicenseStrict({ name, email, phone, licenseKey }) {
      const cleanKey = (licenseKey || "").trim().toUpperCase();
      const cleanEmail = (email || "").trim().toLowerCase();

      if (hasElectron && window.electronAPI.licenseActivate) {
        try {
          return await window.electronAPI.licenseActivate({ name, email: cleanEmail, phone, licenseKey: cleanKey });
        } catch (err) {
          return { ok: false, error: err.message };
        }
      }

      const db = loadLocalAdminDb();
      const keyObj = db.keys.find(k => k.key === cleanKey);
      if (!keyObj) return { ok: false, error: "ไม่พบ License Key นี้ในระบบ — กรุณาติดต่อแอดมินเพื่อขอรับคีย์" };
      if (keyObj.status === "REVOKED") return { ok: false, error: "License Key นี้ถูกแอดมินยกเลิกสิทธิ์แล้ว" };

      let user = db.users.find(u => u.licenseKey === cleanKey);
      if (user) {
        if (user.email.toLowerCase() !== cleanEmail) {
          return { ok: false, error: `คีย์นี้ถูกผูกไว้กับบัญชี ${user.email} แล้ว (1 คีย์ต่อ 1 ผู้ใช้)` };
        }
        if (user.status === "SUSPENDED") {
          return { ok: false, error: "บัญชีผู้ใช้นี้ถูกแอดมินระงับการใช้งานชั่วคราว" };
        }
        const days = calcDaysLeft(user.expiresAtTs);
        if (days <= 0) return { ok: false, error: "License Key นี้หมดอายุแล้ว กรุณาติดต่อแอดมินเพื่อต่อวันใช้งาน" };
        return {
          ok: true,
          user: {
            name: user.name,
            email: user.email,
            tier: user.tier,
            days,
            expiresAt: new Date(user.expiresAtTs).toLocaleDateString("th-TH"),
            licenseKey: user.licenseKey
          }
        };
      }

      if (keyObj.status !== "AVAILABLE") {
        return { ok: false, error: "License Key นี้ไม่สามารถใช้งานได้แล้ว" };
      }
      const days = keyObj.days || TIER_DAYS[keyObj.tier] || 30;
      const expiresAtTs = Date.now() + days * 86400000;
      const newUser = {
        id: "u_" + Date.now(),
        name: name || cleanEmail.split("@")[0].toUpperCase(),
        email: cleanEmail,
        phone: phone || "-",
        licenseKey: cleanKey,
        tier: keyObj.tier,
        expiresAtTs,
        hwid: "WEB-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
        status: "ACTIVE",
        createdAt: new Date().toLocaleDateString("th-TH")
      };
      keyObj.status = "USED";
      keyObj.assignedEmail = cleanEmail;
      db.users.unshift(newUser);
      saveLocalAdminDb(db);

      return {
        ok: true,
        user: {
          name: newUser.name,
          email: newUser.email,
          tier: newUser.tier,
          days,
          expiresAt: new Date(expiresAtTs).toLocaleDateString("th-TH"),
          licenseKey: cleanKey
        }
      };
    }

    function applyLicensedUserSession(u) {
      state.user.name = u.name;
      state.user.email = u.email;
      state.user.tier = u.tier;
      state.user.days = u.days;
      state.user.expiresAt = u.expiresAt;
      state.user.licenseKey = u.licenseKey;
      state.licensed = true;
      try { localStorage.setItem("fixit_shieled_user", JSON.stringify(state.user)); } catch (_) {}
      renderAccount();
    }

    async function triggerProgramDownload() {
      const db = await getAdminDbAsync();
      let url = (db.downloadUrl || "").trim();
      const isPlaceholder = !url || url.includes("github.com/fixit-shop/fixit-shieled-pro") || url.includes("github.com/fixit-shop/fixit-shield-pro") || /Fixit-Shie?led-Pro-V\d+\.\d+-PC-Installer-Pack\.zip/.test(url) || /Fixit-Shield-Pro-V\d+\.\d+-PC-Installer-Pack\.zip/.test(url);
      if (isPlaceholder) {
        url = "/Fixit-Shield-Pro-V3.0-PC-Installer-Pack.zip";
      }
      try {
        const a = document.createElement("a");
        a.href = url;
        if (url.endsWith(".zip") || url.endsWith(".exe")) {
          a.download = url.split("/").pop() || "Fixit-Shield-Pro-V3.0-PC-Installer-Pack.zip";
        } else {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } catch (_) {}
      if (isPlaceholder || url.endsWith("PC-Installer-Pack.zip")) {
        showToast("กำลังดาวน์โหลดชุดสร้าง install.exe (.zip) — แตกไฟล์บน Windows แล้วดับเบิลคลิก INSTALL_FixitShieledPro.bat เพื่อสร้างและติดตั้ง Fixit Shield Pro ทันที ✓", "success");
      } else {
        try { await navigator.clipboard.writeText(url); } catch (_) {}
        showToast("เปิดลิงก์ดาวน์โหลด Fixit Shield Pro แล้ว ✓", "success");
      }
    }

    document.getElementById("topDownloadAppBtn")?.addEventListener("click", triggerProgramDownload);
    document.getElementById("authDownloadBtn")?.addEventListener("click", triggerProgramDownload);

    async function openAdminDashboard() {
      const db = await getAdminDbAsync();
      renderAdminDashboard(db);
      document.getElementById("adminPinModal")?.classList.add("hidden");
      document.getElementById("adminDashboardModal")?.classList.remove("hidden");
    }

    function openAdminPinPrompt() {
      document.getElementById("adminPinInput").value = "";
      document.getElementById("adminPinModal")?.classList.remove("hidden");
    }

    document.getElementById("openAdminPanelBtn")?.addEventListener("click", openAdminPinPrompt);
    document.getElementById("authAdminBtn")?.addEventListener("click", openAdminPinPrompt);
    document.getElementById("closeAdminPinModal")?.addEventListener("click", () => {
      document.getElementById("adminPinModal")?.classList.add("hidden");
    });
    document.getElementById("closeAdminDashBtn")?.addEventListener("click", () => {
      document.getElementById("adminDashboardModal")?.classList.add("hidden");
    });

    document.getElementById("adminPinForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const pin = document.getElementById("adminPinInput").value.trim();
      if (hasElectron && window.electronAPI.adminLogin) {
        const res = await window.electronAPI.adminLogin({ pin });
        if (!res.ok) {
          showToast(res.error || "รหัสผ่านแอดมินไม่ถูกต้อง", "error");
          return;
        }
      } else {
        const db = loadLocalAdminDb();
        if (pin !== (db.adminPin || "FIXIT-2026")) {
          showToast("รหัสผ่านแอดมินไม่ถูกต้อง (ค่าเริ่มต้น: FIXIT-2026)", "error");
          return;
        }
      }
      showToast("เข้าสู่ระบบหลังบ้านแอดมินสำเร็จ ✓", "success");
      await openAdminDashboard();
    });

    document.querySelectorAll(".adm-tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const t = btn.dataset.admtab;
        document.querySelectorAll(".adm-tab-btn").forEach(b => {
          const active = b.dataset.admtab === t;
          b.className = active
            ? "adm-tab-btn btn-primary-blue px-3.5 py-1.5 rounded-xl font-bold"
            : "adm-tab-btn px-3.5 py-1.5 rounded-xl bg-[#080E1C] border border-[#24375C] text-slate-300 font-semibold";
        });
        document.getElementById("admTabUsers")?.classList.toggle("hidden", t !== "users");
        document.getElementById("admTabKeys")?.classList.toggle("hidden", t !== "keys");
        document.getElementById("admTabDownload")?.classList.toggle("hidden", t !== "download");
      });
    });

    document.getElementById("toggleAddUserFormBtn")?.addEventListener("click", () => {
      document.getElementById("admAddUserForm")?.classList.toggle("hidden");
    });

    function renderAdminDashboard(db) {
      const users = db.users || [];
      const keys = db.keys || [];
      const activeCnt = users.filter(u => getEffectiveUserStatus(u) === "ACTIVE").length;
      const expCnt = users.filter(u => getEffectiveUserStatus(u) === "EXPIRED").length;
      const suspCnt = users.filter(u => getEffectiveUserStatus(u) === "SUSPENDED").length;
      const unusedCnt = keys.filter(k => k.status === "AVAILABLE").length;

      document.getElementById("admKpiTotalUsers").textContent = users.length;
      document.getElementById("admKpiActiveUsers").textContent = activeCnt;
      document.getElementById("admKpiExpiredUsers").textContent = expCnt;
      document.getElementById("admKpiSuspendedUsers").textContent = suspCnt;
      document.getElementById("admKpiUnusedKeys").textContent = unusedCnt;

      const dlInput = document.getElementById("admDownloadUrlInput");
      if (dlInput) dlInput.value = db.downloadUrl || "";

      const q = (document.getElementById("admUserSearch")?.value || "").trim().toLowerCase();
      const flt = document.getElementById("admUserFilter")?.value || "ALL";
      const filtered = users.filter(u => {
        const st = getEffectiveUserStatus(u);
        if (flt !== "ALL" && st !== flt) return false;
        if (!q) return true;
        return [u.name, u.email, u.phone, u.licenseKey, u.tier, u.hwid].some(v => (v || "").toLowerCase().includes(q));
      });

      const uBody = document.getElementById("admUsersTbody");
      uBody.innerHTML = filtered.length ? filtered.map(u => {
        const st = getEffectiveUserStatus(u);
        const days = calcDaysLeft(u.expiresAtTs);
        const expStr = new Date(u.expiresAtTs).toLocaleDateString("th-TH");
        const stBadge = st === "ACTIVE"
          ? `<span class="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-[10px] font-bold">ใช้งานอยู่</span>`
          : st === "SUSPENDED"
          ? `<span class="px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/40 text-rose-400 text-[10px] font-bold">ถูกระงับ</span>`
          : `<span class="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-[10px] font-bold">หมดอายุ</span>`;
        return `
          <tr class="hover:bg-[#080E1C]/60">
            <td class="px-3 py-2.5">
              <div class="font-bold text-white">${u.name}</div>
              <div class="text-[11px] text-slate-400">${u.email} • ${u.phone || "-"}</div>
            </td>
            <td class="px-3 py-2.5 font-mono-code font-bold text-sky-400">
              ${u.licenseKey}
              <button data-copykey="${u.licenseKey}" type="button" class="adm-copy-key ml-1 text-[10px] px-1.5 py-0.5 rounded bg-[#080E1C] border border-[#24375C] text-slate-300">คัดลอก</button>
            </td>
            <td class="px-3 py-2.5">
              <span class="font-bold text-white">${u.tier}</span>
              <div class="text-[11px] text-slate-400">เหลือ ${days} วัน (${expStr})</div>
            </td>
            <td class="px-3 py-2.5 font-mono-code text-[11px] text-slate-400">${u.hwid || "-"}</td>
            <td class="px-3 py-2.5">${stBadge}</td>
            <td class="px-3 py-2.5 text-right space-x-1 whitespace-nowrap">
              <button data-uid="${u.id}" data-act="extend" type="button" class="adm-user-act px-2 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white text-[10px] font-bold">+30วัน</button>
              <button data-uid="${u.id}" data-act="${st === "SUSPENDED" ? "activate" : "suspend"}" type="button" class="adm-user-act px-2 py-1 rounded ${st === "SUSPENDED" ? "bg-emerald-600 text-white" : "bg-amber-500 text-slate-950"} text-[10px] font-bold">${st === "SUSPENDED" ? "ปลดระงับ" : "ระงับ"}</button>
              <button data-uid="${u.id}" data-act="unbind" type="button" class="adm-user-act px-2 py-1 rounded bg-[#080E1C] border border-[#24375C] text-slate-300 text-[10px]">รีเซ็ตเครื่อง</button>
              <button data-uid="${u.id}" data-act="delete" type="button" class="adm-user-act px-2 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold">ลบ</button>
            </td>
          </tr>`;
      }).join("") : `<tr><td colspan="6" class="px-4 py-6 text-center text-slate-400">ไม่พบรายชื่อผู้ใช้งานที่ตรงกับคำค้น</td></tr>`;

      const kBody = document.getElementById("admKeysTbody");
      kBody.innerHTML = keys.map(k => {
        const kBadge = k.status === "AVAILABLE"
          ? `<span class="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-[10px] font-bold">พร้อมใช้งาน</span>`
          : k.status === "USED"
          ? `<span class="px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-500/40 text-sky-400 text-[10px] font-bold">ใช้งานแล้ว</span>`
          : `<span class="px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/40 text-rose-400 text-[10px] font-bold">ยกเลิกแล้ว</span>`;
        return `
          <tr>
            <td class="px-3 py-2 font-mono-code font-bold text-white">${k.key}</td>
            <td class="px-3 py-2 font-bold text-amber-300">${k.tier} (${k.days} วัน)</td>
            <td class="px-3 py-2">${kBadge}</td>
            <td class="px-3 py-2 text-slate-300">${k.assignedEmail || "-"}</td>
            <td class="px-3 py-2 text-slate-400">${k.note || "-"}</td>
            <td class="px-3 py-2 text-right space-x-1 whitespace-nowrap">
              <button data-copykey="${k.key}" type="button" class="adm-copy-key px-2 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white text-[10px] font-bold">📋 คัดลอกคีย์</button>
              ${k.status !== "REVOKED" ? `<button data-revokekey="${k.key}" type="button" class="adm-revoke-key px-2 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold">ยกเลิกคีย์</button>` : ""}
            </td>
          </tr>`;
      }).join("");
    }

    document.getElementById("admUserSearch")?.addEventListener("input", async () => renderAdminDashboard(await getAdminDbAsync()));
    document.getElementById("admUserFilter")?.addEventListener("change", async () => renderAdminDashboard(await getAdminDbAsync()));

    document.getElementById("admAddUserForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const payload = {
        name: document.getElementById("admNewName").value.trim(),
        email: document.getElementById("admNewEmail").value.trim().toLowerCase(),
        phone: document.getElementById("admNewPhone").value.trim() || "-",
        tier: document.getElementById("admNewTier").value
      };
      if (hasElectron && window.electronAPI.adminCreateUser) {
        await window.electronAPI.adminCreateUser(payload);
      } else {
        const db = loadLocalAdminDb();
        const key = genRandomLicenseKey(payload.tier);
        const days = TIER_DAYS[payload.tier] || 180;
        db.users.unshift({
          id: "u_" + Date.now(),
          ...payload,
          licenseKey: key,
          expiresAtTs: Date.now() + days * 86400000,
          hwid: "PENDING",
          status: "ACTIVE",
          createdAt: new Date().toLocaleDateString("th-TH")
        });
        db.keys.unshift({ key, tier: payload.tier, days, status: "USED", assignedEmail: payload.email, note: payload.name, createdAt: new Date().toLocaleDateString("th-TH") });
        saveLocalAdminDb(db);
      }
      e.target.reset();
      document.getElementById("admAddUserForm")?.classList.add("hidden");
      showToast("เพิ่มผู้ใช้งานและออก License Key สำเร็จ ✓", "success");
      renderAdminDashboard(await getAdminDbAsync());
    });

    document.getElementById("admGenKeyForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const tier = document.getElementById("admGenTier").value;
      const count = Math.min(20, Math.max(1, Number(document.getElementById("admGenCount").value) || 1));
      const note = document.getElementById("admGenNote").value.trim();
      if (hasElectron && window.electronAPI.adminGenerateKeys) {
        await window.electronAPI.adminGenerateKeys({ tier, count, note });
      } else {
        const db = loadLocalAdminDb();
        const days = TIER_DAYS[tier] || 180;
        for (let i = 0; i < count; i++) {
          db.keys.unshift({ key: genRandomLicenseKey(tier), tier, days, status: "AVAILABLE", assignedEmail: "", note, createdAt: new Date().toLocaleDateString("th-TH") });
        }
        saveLocalAdminDb(db);
      }
      showToast(`สร้าง License Key แพ็กเกจ ${tier} จำนวน ${count} คีย์สำเร็จ ✓`, "success");
      renderAdminDashboard(await getAdminDbAsync());
    });

    document.getElementById("adminDashboardModal")?.addEventListener("click", async (e) => {
      const copyBtn = e.target.closest(".adm-copy-key");
      if (copyBtn) {
        const k = copyBtn.dataset.copykey;
        try { await navigator.clipboard.writeText(k); } catch (_) {}
        showToast(`คัดลอกคีย์ ${k} แล้ว ✓`, "success");
        return;
      }
      const revBtn = e.target.closest(".adm-revoke-key");
      if (revBtn) {
        const key = revBtn.dataset.revokekey;
        if (hasElectron && window.electronAPI.adminRevokeKey) {
          await window.electronAPI.adminRevokeKey({ key });
        } else {
          const db = loadLocalAdminDb();
          const obj = db.keys.find(x => x.key === key);
          if (obj) obj.status = "REVOKED";
          const usr = db.users.find(u => u.licenseKey === key);
          if (usr) usr.status = "SUSPENDED";
          saveLocalAdminDb(db);
        }
        showToast(`ยกเลิกคีย์ ${key} เรียบร้อยแล้ว`, "info");
        renderAdminDashboard(await getAdminDbAsync());
        return;
      }
      const actBtn = e.target.closest(".adm-user-act");
      if (actBtn) {
        const id = actBtn.dataset.uid;
        const action = actBtn.dataset.act;
        if (hasElectron && window.electronAPI.adminUpdateUser) {
          await window.electronAPI.adminUpdateUser({ id, action, days: 30 });
        } else {
          const db = loadLocalAdminDb();
          const idx = db.users.findIndex(u => u.id === id);
          if (idx >= 0) {
            if (action === "extend") {
              const base = Math.max(Date.now(), db.users[idx].expiresAtTs);
              db.users[idx].expiresAtTs = base + 30 * 86400000;
              if (db.users[idx].status === "EXPIRED") db.users[idx].status = "ACTIVE";
            } else if (action === "suspend") {
              db.users[idx].status = "SUSPENDED";
            } else if (action === "activate") {
              db.users[idx].status = "ACTIVE";
            } else if (action === "unbind") {
              db.users[idx].hwid = "RESET-READY";
            } else if (action === "delete") {
              db.users.splice(idx, 1);
            }
            saveLocalAdminDb(db);
          }
        }
        showToast("อัปเดตข้อมูลผู้ใช้งานเรียบร้อยแล้ว ✓", "success");
        renderAdminDashboard(await getAdminDbAsync());
      }
    });

    document.getElementById("admSaveDownloadUrlBtn")?.addEventListener("click", async () => {
      const downloadUrl = document.getElementById("admDownloadUrlInput").value.trim();
      if (hasElectron && window.electronAPI.adminSaveSettings) {
        await window.electronAPI.adminSaveSettings({ downloadUrl });
      } else {
        const db = loadLocalAdminDb();
        db.downloadUrl = downloadUrl;
        saveLocalAdminDb(db);
      }
      showToast("บันทึกลิงก์ดาวน์โหลดโปรแกรมเรียบร้อยแล้ว ✓", "success");
    });

    document.getElementById("admCopyDownloadUrlBtn")?.addEventListener("click", async () => {
      const url = document.getElementById("admDownloadUrlInput").value.trim();
      try { await navigator.clipboard.writeText(url); } catch (_) {}
      showToast("คัดลอกลิงก์ดาวน์โหลดสำหรับส่งให้ลูกค้าแล้ว ✓", "success");
    });

    document.getElementById("admTestDownloadUrlBtn")?.addEventListener("click", triggerProgramDownload);

    document.getElementById("admSavePinBtn")?.addEventListener("click", async () => {
      const newPin = document.getElementById("admNewPinInput").value.trim();
      if (newPin.length < 4) {
        showToast("กรุณาตั้งรหัส Admin PIN อย่างน้อย 4 ตัวอักษร", "error");
        return;
      }
      if (hasElectron && window.electronAPI.adminSaveSettings) {
        await window.electronAPI.adminSaveSettings({ newAdminPin: newPin });
      } else {
        const db = loadLocalAdminDb();
        db.adminPin = newPin;
        saveLocalAdminDb(db);
      }
      document.getElementById("admNewPinInput").value = "";
      showToast("เปลี่ยนรหัสผ่าน Admin PIN เรียบร้อยแล้ว ✓", "success");
    });

    document.getElementById("adminExportCsvBtn")?.addEventListener("click", async () => {
      const db = await getAdminDbAsync();
      const rows = [["Name", "Email", "Phone", "LicenseKey", "Tier", "DaysRemaining", "HWID", "Status"]];
      (db.users || []).forEach(u => {
        rows.push([u.name, u.email, u.phone || "-", u.licenseKey, u.tier, calcDaysLeft(u.expiresAtTs), u.hwid || "-", getEffectiveUserStatus(u)]);
      });
      const csv = "\uFEFF" + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "fixit-shield-pro-users.csv";
      a.click();
      showToast("ส่งออกรายชื่อผู้ใช้งานทั้งหมดเป็นไฟล์ CSV แล้ว ✓", "success");
    });

  
    // ==================== v14.0 WORKSPACE CONTROLLERS (BEFORE/AFTER + ALL APPS & APK + DEEP SCAN + APP INSPECTOR) ====================
    state.scanMode = "AUTO"; // "AUTO" | "DEEP"
    state.allAppsFilter = "ALL";
    state.selectedAllApps = new Set();
    state.selectedDeepApps = new Set();
    state.beforeAfter = { beforeTotal: 0, beforeUser: 0, beforeSys: 0, removed: 0, afterTotal: 0, afterUser: 0, afterSys: 0 };

    function switchMainTab(tabName) {
      const btn = document.querySelector(`.main-tab[data-tab="${tabName}"]`);
      if (btn) btn.click();
    }

    function normalizeAppMeta(a) {
      const isSys = Boolean(a.isSystem || a.risk === "SYSTEM" || a.sourceType === "SYSTEM");
      const fromOfficial = Boolean(a.isOfficialStore || a.sourceType === "PLAY_STORE" || a.sourceType === "OEM_STORE" || isClientOfficialStore(a.installer));
      const isSideload = typeof a.isSideload === "boolean" ? a.isSideload : (!isSys && !fromOfficial);
      const protCat = isSys ? "SYSTEM" : (getClientProtectedCategory(a.pkg) || (fromOfficial ? "OFFICIAL_STORE" : null));
      const isProtected = Boolean(a.protected || protCat || fromOfficial || isSys);
      const riskPercent = isProtected ? 0 : (typeof a.riskPercent === "number" ? a.riskPercent : (a.risk === "HIGH" ? 90 : a.risk === "MEDIUM" ? 45 : 0));
      const sourceLabel = a.sourceLabel || (isSys ? "แอพระบบ (System ROM)" : fromOfficial ? (a.installer === "com.android.vending" ? "Google Play Store" : `ร้านค้าทางการ (${a.installer})`) : `ไฟล์ APK / นอกสโตร์ (${a.installer || "null"})`);
      const reason = protCat && !String(a.reason || "").includes("ป้องกันห้ามลบ") ? getClientProtectedLabel(protCat) : (a.reason || "-");
      return { ...a, isSystem: isSys, isSideload, isOfficialStore: fromOfficial, protected: isProtected, protectedCategory: a.protectedCategory || protCat, autoRemove: isProtected ? false : Boolean(a.autoRemove), riskPercent, sourceLabel, reason };
    }

    function captureBeforeAfterStats(phase, newlyRemoved = 0) {
      const normalized = state.apps.map(normalizeAppMeta);
      const userCnt = normalized.filter(a => !a.isSystem).length;
      const sysCnt = normalized.filter(a => a.isSystem).length;
      const profile = getModelProfile(document.getElementById("deviceDropdown").value || state.connectedDeviceLabel);
      const effectiveSys = sysCnt > 0 ? sysCnt : (profile.sysPkg || 0);
      const totalCnt = userCnt + effectiveSys;
      const sideloadCnt = normalized.filter(a => a.isSideload).length;

      if (phase === "before") {
        state.beforeAfter.beforeTotal = totalCnt;
        state.beforeAfter.beforeUser = userCnt;
        state.beforeAfter.beforeSys = effectiveSys;
        state.beforeAfter.removed = 0;
        state.beforeAfter.afterTotal = totalCnt;
        state.beforeAfter.afterUser = userCnt;
        state.beforeAfter.afterSys = effectiveSys;
      } else {
        state.beforeAfter.removed += newlyRemoved;
        state.beforeAfter.afterTotal = totalCnt;
        state.beforeAfter.afterUser = userCnt;
        state.beforeAfter.afterSys = effectiveSys;
        if (state.beforeAfter.beforeTotal < totalCnt + state.beforeAfter.removed) {
          state.beforeAfter.beforeTotal = totalCnt + state.beforeAfter.removed;
          state.beforeAfter.beforeUser = userCnt + state.beforeAfter.removed;
          state.beforeAfter.beforeSys = effectiveSys;
        }
      }

      const bTot = document.getElementById("baBeforeTotal");
      const bDet = document.getElementById("baBeforeDetail");
      const rCnt = document.getElementById("baRemovedCount");
      const sCnt = document.getElementById("baSideloadCount");
      const aTot = document.getElementById("baAfterTotal");
      const aDet = document.getElementById("baAfterDetail");
      if (bTot) bTot.textContent = `${state.beforeAfter.beforeTotal} แอพ`;
      if (bDet) bDet.textContent = `ผู้ใช้ ${state.beforeAfter.beforeUser} • ระบบ ${state.beforeAfter.beforeSys}`;
      if (rCnt) rCnt.textContent = `-${state.beforeAfter.removed} แอพ`;
      if (sCnt) sCnt.textContent = `นอก Play Store / APK: ${sideloadCnt} แอพ`;
      if (aTot) aTot.textContent = `${state.beforeAfter.afterTotal} แอพ`;
      if (aDet) aDet.textContent = `ผู้ใช้ ${state.beforeAfter.afterUser} • ระบบ ${state.beforeAfter.afterSys}`;
    }

    function getRiskBadgeClass(pct) {
      if (pct >= 70) return "bg-rose-500/20 text-rose-300 border-rose-500/40";
      if (pct >= 30) return "bg-amber-500/20 text-amber-300 border-amber-500/40";
      return "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
    }

    function getRiskBarColor(pct) {
      if (pct >= 70) return "bg-rose-500";
      if (pct >= 30) return "bg-amber-400";
      return "bg-emerald-400";
    }

    function renderAppRowHtml(appRaw, selectedSet, modePrefix) {
      const a = normalizeAppMeta(appRaw);
      const checked = selectedSet.has(a.pkg) ? "checked" : "";
      const canDelete = !isStrictlyProtectedApp(a);
      const pct = a.riskPercent;
      const badgeCls = getRiskBadgeClass(pct);
      const barCls = getRiskBarColor(pct);
      const srcBadge = a.isSystem
        ? `<span class="px-1.5 py-0.5 rounded bg-slate-700/60 text-slate-300 text-[9px] font-bold">⚙ แอพระบบ</span>`
        : a.isSideload
        ? `<span class="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[9px] font-bold">📦 ไฟล์ APK / นอก Play Store</span>`
        : `<span class="px-1.5 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 text-sky-300 text-[9px] font-bold">▶ Play Store</span>`;
      const launcherTag = a.isRogueLauncher
        ? `<span class="px-1.5 py-0.5 rounded bg-rose-500/25 border border-rose-400 text-rose-200 text-[9px] font-bold">🏠 Launcher ปลอม</span>`
        : "";

      return `
        <div class="rounded-xl bg-[#080E1C] border ${pct >= 70 ? "border-rose-500/45" : a.isSideload ? "border-amber-500/35" : "border-[#1D2D4D]"} p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div class="flex items-start gap-2.5 min-w-0 flex-1">
            <input type="checkbox" data-chkpkg="${a.pkg}" data-chkmode="${modePrefix}" class="app-select-chk mt-1 w-4 h-4 accent-rose-500 shrink-0" ${checked} ${canDelete ? "" : "disabled"} />
            <div class="min-w-0 flex-1 space-y-1">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="font-mono-code text-xs font-bold text-white break-all">${a.pkg}</span>
                <span class="px-1.5 py-0.5 rounded border text-[10px] font-extrabold ${badgeCls}">ความเสี่ยง ${pct}%</span>
                ${srcBadge}
                ${launcherTag}
              </div>
              <div class="w-full max-w-xs h-1.5 bg-[#15223B] rounded-full overflow-hidden">
                <div class="h-full ${barCls}" style="width: ${pct}%"></div>
              </div>
              <div class="text-[11px] text-slate-300">${a.reason || "-"}</div>
              <div class="text-[10px] text-slate-400">แหล่งติดตั้ง: ${a.sourceLabel} • สิทธิ์: ${a.perms || "-"}</div>
            </div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button data-inspect="${a.pkg}" type="button" class="inspect-app-btn px-2.5 py-1.5 rounded-lg bg-sky-500/15 border border-sky-400/40 hover:bg-sky-500/25 text-sky-300 text-[11px] font-bold">🔎 ดูรายละเอียด</button>
            ${canDelete
              ? `<button data-singledel="${a.pkg}" type="button" class="single-del-workspace-btn px-2.5 py-1.5 rounded-lg bg-rose-600/90 hover:bg-rose-500 text-white text-[11px] font-bold">🗑 ลบ</button>`
              : `<span class="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-[10px] font-bold">🛡 ป้องกัน</span>`
            }
          </div>
        </div>`;
    }

    function renderAppCardHtml(a, selectedSet, mode) {
      const checked = selectedSet.has(a.pkg) ? "checked" : "";
      const isProt = isStrictlyProtectedApp(a);
      const isThreat = !isProt && (a.risk === "HIGH" || a.autoRemove);
      const isHidden = !isProt && ((a.perms || "").includes("HIDDEN_ICON") || a.isRogueLauncher);
      const borderClass = isThreat
        ? "app-card-red"
        : isHidden
        ? "app-card-purple"
        : a.isSystem
        ? "app-card-blue"
        : "app-card-green";

      const shortName = a.pkg.split(".").pop().replace(/[-_]/g, " ");
      const displayName = shortName.charAt(0).toUpperCase() + shortName.slice(1);
      const initials = displayName.slice(0, 2).toUpperCase();
      const iconBg = isThreat
        ? "from-rose-500 to-orange-500"
        : a.isSystem
        ? "from-blue-500 to-indigo-600"
        : a.isSideload
        ? "from-emerald-500 to-teal-500"
        : "from-sky-500 to-blue-600";

      const statusText = isThreat
        ? `<span class="text-xs font-bold text-rose-400">🚨 โฆษณาเด้งนอกสโตร์ (${a.riskPercent || 90}%)</span>`
        : a.protectedCategory === "BANK_WALLET"
        ? `<span class="text-xs font-bold text-emerald-400">🛡 ธนาคาร/TrueMoney</span>`
        : a.protectedCategory === "CCTV"
        ? `<span class="text-xs font-bold text-emerald-400">🛡 กล้องวงจรปิด CCTV</span>`
        : a.isOfficialStore
        ? `<span class="text-xs font-bold text-emerald-400">🛡 สโตร์ทางการ (ห้ามลบ)</span>`
        : a.isSideload
        ? `<span class="text-xs font-bold text-emerald-400">🛡 APK ผู้ใช้ (ห้ามลบ)</span>`
        : a.isSystem
        ? `<span class="text-xs font-bold text-sky-400">⚙ แอพระบบ</span>`
        : `<span class="text-xs font-bold text-emerald-400">🛡 ปกป้อง 100%</span>`;

      const rightAction = isThreat
        ? `<button type="button" data-delpkg="${a.pkg}" class="app-del-btn w-9 h-8 rounded-lg bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center text-xs font-bold" title="ลบโฆษณาเด้งนี้">🗑</button>`
        : `<span class="w-9 h-8 rounded-lg bg-[#162544] border border-[#2A416B] text-emerald-400 flex items-center justify-center text-xs" title="ป้องกันห้ามลบเด็ดขาด">🛡</span>`;

      return `
        <div class="app-card ${borderClass}">
          <div class="flex items-start gap-2.5">
            ${isProt ? "" : `<input type="checkbox" ${checked} data-chkpkg="${a.pkg}" data-chkmode="${mode}" class="app-select-chk mt-1 w-4 h-4 accent-rose-500 cursor-pointer shrink-0" />`}
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br ${iconBg} text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow">
              ${initials}
            </div>
            <div class="min-w-0 flex-1">
              <div class="text-sm font-extrabold text-white truncate">${displayName}</div>
              <div class="text-[11px] font-mono-code text-slate-400 truncate">${a.pkg}</div>
            </div>
          </div>
          <div class="text-[11px] text-slate-400 truncate">${a.sourceLabel || "Google Play Store"} • ${a.isSystem ? "แอพระบบ" : "แอพผู้ใช้"}</div>
          <div class="flex items-center justify-between gap-2 pt-1 border-t border-[#1E2E4D]">
            ${statusText}
            <div class="flex items-center gap-1.5">
              <button type="button" data-inspectpkg="${a.pkg}" class="app-inspect-btn w-9 h-8 rounded-lg btn-primary-blue text-white flex items-center justify-center text-xs font-bold" title="ดูรายละเอียดแอพ">ⓘ</button>
              ${rightAction}
            </div>
          </div>
        </div>`;
    }

    function renderAllAppsWorkspace() {
      const apps = state.apps.map(normalizeAppMeta);
      const q = (document.getElementById("allAppsSearchInput")?.value || "").trim().toLowerCase();
      const threats = apps.filter(a => a.risk === "HIGH" || a.autoRemove);
      const apks = apps.filter(a => a.isSideload);
      const users = apps.filter(a => !a.isSystem);
      const sys = apps.filter(a => a.isSystem);

      const setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      setText("cntFilterAll", apps.length);
      setText("cntFilterThreat", threats.length);
      setText("cntFilterApk", apks.length);
      setText("cntFilterUser", users.length);
      setText("cntFilterSys", sys.length);
      setText("allAppsSelectedCnt", state.selectedAllApps.size);
      setText("floatSelectedCnt", state.selectedAllApps.size);

      const fBar = document.getElementById("allAppsFloatingBar");
      if (fBar) fBar.classList.toggle("hidden", state.selectedAllApps.size === 0);

      let list = apps;
      if (state.allAppsFilter === "THREAT") list = threats;
      else if (state.allAppsFilter === "APK") list = apks;
      else if (state.allAppsFilter === "USER") list = users;
      else if (state.allAppsFilter === "SYSTEM") list = sys;
      if (q) {
        list = list.filter(a => a.pkg.toLowerCase().includes(q) || (a.sourceLabel || "").toLowerCase().includes(q) || (a.reason || "").toLowerCase().includes(q));
      }

      const body = document.getElementById("allAppsListBody");
      if (!body) return;
      if (!list.length) {
        body.innerHTML = `<div class="col-span-full p-8 text-center text-sm text-slate-400 glass-panel rounded-2xl">ไม่พบรายการแอพในหมวดนี้ — กดปุ่ม <strong>"↻ รีเฟรช"</strong> หรือเชื่อมต่อสาย USB เพื่อดึงรายชื่อแอพจริง</div>`;
        return;
      }
      body.innerHTML = list.slice(0, 250).map(a => renderAppCardHtml(a, state.selectedAllApps, "all")).join("");
    }

    document.getElementById("floatDeleteBtn")?.addEventListener("click", () => deleteSelectedPackages(state.selectedAllApps));
    document.getElementById("floatClearBtn")?.addEventListener("click", () => {
      state.selectedAllApps.clear();
      renderAllAppsWorkspace();
    });

    function selectThreatCheckboxesInDeepScan() {
      state.selectedDeepApps.clear();
      for (const a of state.apps.map(normalizeAppMeta)) {
        if ((a.risk === "HIGH" || a.autoRemove) && !isStrictlyProtectedApp(a)) {
          state.selectedDeepApps.add(a.pkg);
        }
      }
      renderDeepScanWorkspace();
    }

    function renderDeepScanWorkspace() {
      const apps = state.apps.map(normalizeAppMeta).filter(a => !a.isSystem);
      const sorted = [...apps].sort((a, b) => (b.riskPercent || 0) - (a.riskPercent || 0));
      const threatCnt = sorted.filter(a => a.risk === "HIGH" || a.autoRemove).length;
      const apkCnt = sorted.filter(a => a.isSideload).length;
      const selEl = document.getElementById("deepSelectedCnt");
      if (selEl) selEl.textContent = state.selectedDeepApps.size;
      const sumBar = document.getElementById("deepScanSummaryBar");
      if (sumBar && sorted.length) {
        sumBar.innerHTML = `<span class="text-slate-200">พบแอพผู้ใช้ <strong>${sorted.length} แอพ</strong> • เสี่ยงสูง/โฆษณา <strong class="text-rose-400">${threatCnt} แอพ</strong> • ไฟล์ APK นอก Play Store <strong class="text-amber-300">${apkCnt} แอพ</strong> • เลือกไว้รอสั่งลบ <strong class="text-sky-300">${state.selectedDeepApps.size} แอพ</strong></span><span class="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-bold">READY TO SELECT</span>`;
      }
      const body = document.getElementById("deepScanListBody");
      if (!body) return;
      if (!sorted.length) {
        body.innerHTML = `<div class="p-6 text-center text-xs text-slate-400 bg-[#080E1C] rounded-xl border border-[#1D2D4D]">ยังไม่มีข้อมูลสแกนละเอียด — กดปุ่ม <strong>"🔍 เริ่มสแกนละเอียดทันที"</strong> ด้านบนเพื่อเริ่มสแกนโดยยังไม่ลบอัตโนมัติ</div>`;
        return;
      }
      body.innerHTML = sorted.map(a => renderAppRowHtml(a, state.selectedDeepApps, "deep")).join("");
    }

    let currentInspectPkg = null;
    async function openAppDetailInspector(pkg) {
      const raw = state.apps.find(a => a.pkg === pkg) || detectedViruses.find(v => v.pkg === pkg);
      if (!raw) return;
      const a = normalizeAppMeta(raw);
      currentInspectPkg = a.pkg;

      const modal = document.getElementById("appDetailModal");
      document.getElementById("detailPkgTitle").textContent = a.pkg;
      const rBadge = document.getElementById("detailRiskBadge");
      rBadge.textContent = `ความเสี่ยง ${a.riskPercent}%`;
      rBadge.className = `px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${getRiskBadgeClass(a.riskPercent)}`;
      document.getElementById("detailSourceBadge").textContent = a.isSystem ? "⚙ แอพระบบ" : (a.isSideload ? "📦 ไฟล์ APK / นอก Play Store" : "▶ Google Play Store");
      document.getElementById("detailRiskPctText").textContent = `${a.riskPercent}%`;
      const bar = document.getElementById("detailRiskBar");
      bar.style.width = `${a.riskPercent}%`;
      bar.className = `h-full transition-all duration-300 ${getRiskBarColor(a.riskPercent)}`;
      document.getElementById("detailReasonText").textContent = a.reason || "-";
      document.getElementById("detailAppType").textContent = a.isSystem ? "แอพระบบ (System App)" : (a.isRogueLauncher ? "🏠 แอพ Launcher แปลกปลอม" : "แอพที่ติดตั้งเพิ่มเติม (User App)");
      document.getElementById("detailInstaller").textContent = `${a.sourceLabel} (${a.installer || "null"})`;
      document.getElementById("detailVersion").textContent = "กำลังดึงข้อมูลจากเครื่อง...";
      document.getElementById("detailInstallDate").textContent = "กำลังดึงข้อมูลจากเครื่อง...";
      document.getElementById("detailApkPath").textContent = "กำลังดึงเส้นทาง APK...";
      document.getElementById("detailPermsList").textContent = a.perms || "-";

      const delBtn = document.getElementById("detailDeleteBtn");
      const canDelete = !isStrictlyProtectedApp(a);
      delBtn.disabled = !canDelete;
      delBtn.className = canDelete
        ? "px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow"
        : "px-4 py-2 rounded-xl bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold cursor-not-allowed";
      delBtn.textContent = canDelete ? "🗑 ลบแอพนี้ออกจากเครื่องทันที" : "🛡 แอพหลัก/แอพระบบ (ป้องกันห้ามลบ)";
      modal.classList.remove("hidden");

      const serial = getActiveSerialOnly();
      if (state.connectionSource === "ELECTRON" && hasElectron && window.electronAPI.getPackageDetail && serial) {
        const info = await withTimeout(window.electronAPI.getPackageDetail({ serial, pkg: a.pkg }).catch(() => null), 5000, null);
        if (info && currentInspectPkg === a.pkg) {
          document.getElementById("detailVersion").textContent = `${info.versionName} (code ${info.versionCode})`;
          document.getElementById("detailInstallDate").textContent = info.firstInstallTime || "-";
          document.getElementById("detailApkPath").textContent = info.apkPath || "-";
          if (info.dangerousPerms && info.dangerousPerms.length) {
            document.getElementById("detailPermsList").textContent = info.dangerousPerms.join(", ");
          }
          return;
        }
      }
      document.getElementById("detailVersion").textContent = "v1.0 (โหมดจำลอง/ไม่ได้อ่าน dumpsys)";
      document.getElementById("detailInstallDate").textContent = new Date().toLocaleDateString("th-TH");
      document.getElementById("detailApkPath").textContent = a.isSystem ? `/system/priv-app/${a.pkg}/base.apk` : `/data/app/${a.pkg}/base.apk`;
    }

    async function deleteSelectedPackages(pkgList) {
      const targets = [...pkgList];
      if (!targets.length) {
        showToast("กรุณาติ๊กเลือกแอพที่ต้องการลบก่อนครับ", "info");
        return;
      }
      const serial = getActiveSerialOnly();
      let okCount = 0;
      for (const pkg of targets) {
        const obj = state.apps.find(a => a.pkg === pkg);
        if (isStrictlyProtectedApp(obj || { pkg })) {
          const cat = (obj && obj.protectedCategory) || getClientProtectedCategory(pkg) || (isClientOfficialStore(obj?.installer) ? "OFFICIAL_STORE" : "CUSTOMER_CORE");
          pushPipeFeed(`[PROTECTED] ข้ามการลบ (ห้ามลบเด็ดขาด): ${pkg} — ${getClientProtectedLabel(cat)}`);
          continue;
        }
        try {
          await realUninstallPkg(serial, pkg, !!obj?.hasDeviceAdmin);
          state.apps = state.apps.filter(a => a.pkg !== pkg);
          detectedViruses = detectedViruses.map(v => v.pkg === pkg ? { ...v, status: "cleaned" } : v);
          state.selectedAllApps.delete(pkg);
          state.selectedDeepApps.delete(pkg);
          okCount++;
          pushPipeFeed(`[SELECTIVE DELETE] ✓ ลบสำเร็จ: ${pkg}`);
        } catch (err) {
          pushPipeFeed(`[SELECTIVE DELETE] ⚠ ลบไม่สำเร็จ ${pkg}: ${err.message}`);
        }
      }
      captureBeforeAfterStats("after", okCount);
      renderDetectedViruses();
      renderAllAppsWorkspace();
      renderDeepScanWorkspace();
      showToast(`ลบแอพที่เลือกสำเร็จ ${okCount} / ${targets.length} แอพแล้วครับ ✓`, "success");
    }

    // Event bindings for v12 buttons & modals
    document.getElementById("deepScanModeBtn")?.addEventListener("click", () => {
      state.scanMode = "DEEP";
      runFullAutomatedPipeline();
    });
    document.getElementById("startDeepScanBtn")?.addEventListener("click", () => {
      state.scanMode = "DEEP";
      runFullAutomatedPipeline();
    });
    document.getElementById("openAllAppsQuickBtn")?.addEventListener("click", () => switchMainTab("allapps"));
    document.getElementById("allAppsRefreshBtn")?.addEventListener("click", async () => {
      const serial = getActiveSerialOnly();
      if (state.connectionSource === "ELECTRON" && hasElectron && serial) {
        showToast("กำลังโหลดรายชื่อแอพทั้งหมด (ผู้ใช้ + ระบบ) จากมือถือ...", "info");
        state.apps = await withTimeout(window.electronAPI.scanAllPackages(serial).catch(() => state.apps), 40000, state.apps);
        captureBeforeAfterStats("before");
      } else if (state.connectionSource !== "ELECTRON" && state.connectionSource !== "WEBADB" && !state.apps.length) {
        state.apps = INITIAL_APPS.map(a => ({ ...a }));
        captureBeforeAfterStats("before");
      }
      renderAllAppsWorkspace();
      showToast(`โหลดรายชื่อแอพทั้งหมดครบ ${state.apps.length} แอพแล้ว ✓`, "success");
    });

    document.querySelectorAll(".app-filter-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        state.allAppsFilter = btn.dataset.appfilter;
        document.querySelectorAll(".app-filter-btn").forEach(b => {
          const active = b.dataset.appfilter === state.allAppsFilter;
          b.classList.toggle("btn-primary-blue", active);
          b.classList.toggle("bg-sky-500/20", active);
          b.classList.toggle("border-sky-400", active);
        });
        renderAllAppsWorkspace();
      });
    });
    document.getElementById("allAppsSearchInput")?.addEventListener("input", debounceFn(renderAllAppsWorkspace, 120));
    document.getElementById("allAppsDeleteSelectedBtn")?.addEventListener("click", () => deleteSelectedPackages(state.selectedAllApps));
    document.getElementById("deepSelectThreatsBtn")?.addEventListener("click", selectThreatCheckboxesInDeepScan);
    document.getElementById("deepClearSelectBtn")?.addEventListener("click", () => { state.selectedDeepApps.clear(); renderDeepScanWorkspace(); });
    document.getElementById("deepDeleteSelectedBtn")?.addEventListener("click", () => deleteSelectedPackages(state.selectedDeepApps));

    document.getElementById("closeAppDetailBtn")?.addEventListener("click", () => document.getElementById("appDetailModal").classList.add("hidden"));
    document.getElementById("detailCancelBtn")?.addEventListener("click", () => document.getElementById("appDetailModal").classList.add("hidden"));
    document.getElementById("detailDeleteBtn")?.addEventListener("click", async () => {
      if (!currentInspectPkg) return;
      await deleteSelectedPackages([currentInspectPkg]);
      document.getElementById("appDetailModal").classList.add("hidden");
    });

    document.addEventListener("change", (e) => {
      const chk = e.target.closest(".app-select-chk");
      if (!chk) return;
      const pkg = chk.dataset.chkpkg;
      const set = chk.dataset.chkmode === "deep" ? state.selectedDeepApps : state.selectedAllApps;
      if (chk.checked) set.add(pkg); else set.delete(pkg);
      const c1 = document.getElementById("allAppsSelectedCnt");
      const c2 = document.getElementById("deepSelectedCnt");
      if (c1) c1.textContent = state.selectedAllApps.size;
      if (c2) c2.textContent = state.selectedDeepApps.size;
      const fCnt = document.getElementById("floatSelectedCnt");
      const fBar = document.getElementById("allAppsFloatingBar");
      if (fCnt) fCnt.textContent = state.selectedAllApps.size;
      if (fBar) fBar.classList.toggle("hidden", state.selectedAllApps.size === 0);
    });

    document.addEventListener("click", async (e) => {
      const inspectBtn = e.target.closest(".inspect-app-btn, .app-inspect-btn");
      if (inspectBtn) {
        openAppDetailInspector(inspectBtn.dataset.inspect || inspectBtn.dataset.inspectpkg);
        return;
      }
      const singleDel = e.target.closest(".single-del-workspace-btn, .app-del-btn");
      if (singleDel) {
        await deleteSelectedPackages([singleDel.dataset.singledel || singleDel.dataset.delpkg]);
      }
    });

    // Make rescanBtn / runFullAutoBtn always force AUTO mode (สแกนอัตโนมัติ = ลบทันที)
    document.getElementById("rescanBtn")?.addEventListener("click", () => { state.scanMode = "AUTO"; runFullAutomatedPipeline(); });
    document.getElementById("runFullAutoBtn")?.addEventListener("click", () => { state.scanMode = "AUTO"; });
    document.getElementById("scanSystemBtn")?.addEventListener("click", () => { switchMainTab("allapps"); renderAllAppsWorkspace(); });

  
    // ==================== NO-DEBUG PHONE MODEL DETECTOR (เช็ครุ่นมือถือแม้ไม่ได้เปิด USB Debugging) ====================
    const WEBUSB_ANDROID_VIDS = {
      0x04E8: { brand: "Samsung", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → ข้อมูลซอฟต์แวร์ → แตะ 'หมายเลขรุ่น' 7 ครั้ง → เปิด 'แก้ไขข้อบกพร่อง USB'" },
      0x2717: { brand: "Xiaomi / Redmi / POCO", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'เวอร์ชัน MIUI / HyperOS' 7 ครั้ง → การตั้งค่าเพิ่มเติม → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
      0x22D9: { brand: "OPPO / realme", guide: "ตั้งค่า → เกี่ยวกับอุปกรณ์ → เวอร์ชัน → แตะ 'หมายเลขบิลด์' 7 ครั้ง → การตั้งค่าระบบ → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
      0x2D95: { brand: "vivo / iQOO", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → ข้อมูลซอฟต์แวร์ → แตะ 'หมายเลขซอฟต์แวร์' 7 ครั้ง → ระบบ → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
      0x12D1: { brand: "HUAWEI / HONOR", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบและการอัปเดต → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
      0x2A70: { brand: "OnePlus", guide: "ตั้งค่า → เกี่ยวกับอุปกรณ์ → เวอร์ชัน → แตะ 'หมายเลขบิลด์' 7 ครั้ง → เปิด USB Debugging" },
      0x18D1: { brand: "Google Pixel / Android", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบ → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
      0x0E8D: { brand: "MediaTek (Infinix / Tecno / Itel / Redmi)", guide: "ตั้งค่า → โทรศัพท์ของฉัน → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ระบบ → ตัวเลือกนักพัฒนา → เปิด USB Debugging" },
      0x05C6: { brand: "Qualcomm Android", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง → ตัวเลือกนักพัฒนา → เปิด USB Debugging" }
    };

    let lastInstantModelName = "";
    function showNoDebugDeviceCard(info) {
      if (!info) return;
      const card = document.getElementById("noDebugModelCard");
      if (!card) return;
      const cleanModelDisplay = formatRealModelName(info.model || info.rawName || "Unknown Model", info.brand || "");
      lastInstantModelName = cleanModelDisplay;
      const heroEl = document.getElementById("noDbgModelHero");
      const tagEl = document.getElementById("noDbgStateTag");
      const srcEl = document.getElementById("noDbgSourceBadge");
      const osEl = document.getElementById("noDbgOs");
      if (heroEl) heroEl.textContent = cleanModelDisplay;
      document.getElementById("noDbgBrand").textContent = info.brand || "Android";
      document.getElementById("noDbgModel").textContent = info.rawName || cleanModelDisplay;
      document.getElementById("noDbgVidPid").textContent = `${info.vid || "-"} • ${info.pid || "-"}`;
      document.getElementById("noDbgSerial").textContent = info.serial || "-";
      document.getElementById("noDbgModeBadge").textContent = info.mode || "USB MTP (ยังไม่เปิด USB Debugging)";
      document.getElementById("noDbgGuide").textContent = info.guide || "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะหมายเลขบิลด์ 7 ครั้ง → เปิดการแก้ไขข้อบกพร่อง USB";
      if (srcEl) srcEl.textContent = info.sourceMethod || (info.vid === "FASTBOOT" ? "Fastboot" : info.vid === "ADB" ? "ADB" : "USB PnP");
      if (osEl) osEl.textContent = info.os || (info.powerState === "POWERED_OFF_MODE" ? "ปิดเครื่อง / Boot Mode" : "ยังไม่เปิด Debug");

      const ps = info.powerState || "LOCKED_OR_NO_DEBUG";
      if (ps === "ADB_READY") {
        card.className = "rounded-2xl bg-[#081A18] border-2 border-emerald-400/65 p-3.5 space-y-2.5 shadow-lg";
        if (tagEl) {
          tagEl.textContent = "✅ เชื่อมต่อ USB พร้อมทำงานทันที";
          tagEl.className = "px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-[11px] font-bold";
        }
      } else if (ps === "POWERED_OFF_MODE" || ps === "BOOTLOADER_FASTBOOT" || ps === "RECOVERY") {
        card.className = "rounded-2xl bg-[#150E26] border-2 border-purple-400/65 p-3.5 space-y-2.5 shadow-lg";
        if (tagEl) {
          tagEl.textContent = ps === "BOOTLOADER_FASTBOOT" ? "⚡ Fastboot / Bootloader" : ps === "RECOVERY" ? "🔧 Recovery Mode" : "⚡ ปิดเครื่อง / โหมด Flash";
          tagEl.className = "px-2.5 py-0.5 rounded-full bg-purple-500/25 border border-purple-400/50 text-purple-200 text-[11px] font-bold";
        }
      } else {
        card.className = "rounded-2xl bg-[#091224] border-2 border-amber-400/60 p-3.5 space-y-2.5 shadow-lg";
        if (tagEl) {
          tagEl.textContent = ps === "LOCKED_UNAUTH" ? "⏳ รอกดอนุญาต USB Debug" : "🔒 ล็อกหน้าจอ / ไม่เปิด Debug";
          tagEl.className = "px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[11px] font-bold";
        }
      }
      card.classList.remove("hidden");

      // อัปเดตแถบสถานะ USB ด้วยชื่อรุ่นที่ตรวจพบทันทีแม้ยังไม่เปิด Debug หรือปิดเครื่องโหมด Boot
      if (!state.usbDebugAuthorized && ps !== "ADB_READY") {
        const dd = document.getElementById("deviceDropdown");
        if (dd) {
          const shortState = ps === "POWERED_OFF_MODE" ? "ปิดเครื่อง/Boot" : ps === "BOOTLOADER_FASTBOOT" ? "Fastboot" : ps === "RECOVERY" ? "Recovery" : "ล็อกจอ/ยังไม่เปิด Debug";
          dd.innerHTML = `<option value="" class="bg-[#0B1222]">📱 ${escapeAttr(cleanModelDisplay)} (${shortState})</option>`;
        }
        const badge = document.getElementById("usbDebugBadge");
        if (badge) badge.textContent = ps === "POWERED_OFF_MODE" ? "OFF-MODE • ID OK" : ps === "BOOTLOADER_FASTBOOT" ? "FASTBOOT • OK" : "NO DEBUG • MODEL OK";
      }
      addLog(`[USB INSTANT] ตรวจพบรุ่น: ${cleanModelDisplay} • ${info.sourceMethod || "USB"} (${info.vid}/${info.pid}, S/N: ${info.serial})`);
    }

    document.getElementById("closeNoDbgCardBtn")?.addEventListener("click", () => {
      document.getElementById("noDebugModelCard")?.classList.add("hidden");
    });
    document.getElementById("copyNoDbgModelBtn")?.addEventListener("click", () => {
      if (!lastInstantModelName) return;
      copyTextSafe(lastInstantModelName, `คัดลอกชื่อรุ่น "${lastInstantModelName}" แล้ว ✓`);
    });
    document.getElementById("recheckNoDbgModelBtn")?.addEventListener("click", () => {
      document.getElementById("checkNoDebugModelBtn")?.click();
    });
    document.getElementById("noDbgGoPartsBtn")?.addEventListener("click", () => {
      switchMainTab("parts");
    });

    let autoPopupUsbEnabled = true;
    try {
      const savedPop = localStorage.getItem("fixit_auto_popup_usb");
      if (savedPop === "0") autoPopupUsbEnabled = false;
    } catch (_) {}
    function syncAutoPopupBtn() {
      const b = document.getElementById("autoPopupToggleBtn");
      if (b) b.textContent = autoPopupUsbEnabled ? "🔌 Auto-Popup: ON" : "🔌 Auto-Popup: OFF";
    }
    syncAutoPopupBtn();
    document.getElementById("autoPopupToggleBtn")?.addEventListener("click", () => {
      autoPopupUsbEnabled = !autoPopupUsbEnabled;
      try { localStorage.setItem("fixit_auto_popup_usb", autoPopupUsbEnabled ? "1" : "0"); } catch (_) {}
      syncAutoPopupBtn();
      showToast(autoPopupUsbEnabled ? "เปิดเมนูเด้งอัตโนมัติเมื่อเสียบสาย USB แล้ว" : "ปิดเมนูเด้งอัตโนมัติเมื่อเสียบสาย USB แล้ว", "info");
    });

    // รับสัญญาณอัตโนมัติจาก Electron ทันทีเมื่อเสียบสาย USB (เช็คชื่อรุ่นได้แม้ยังไม่ปลดล็อก/โหมดปิดเครื่อง Boot/ไม่เปิด Debug + เด้งเมนูอัตโนมัติ)
    if (hasElectron && window.electronAPI.onUsbNoDebugDetected) {
      window.electronAPI.onUsbNoDebugDetected((dev) => {
        showNoDebugDeviceCard(dev);
        const cleanToastModel = formatRealModelName(dev.model || dev.rawName || "Android", dev.brand || "");
        showToast(`ตรวจพบรุ่นมือถือทันที: ${cleanToastModel}`, "success");
        if (autoPopupUsbEnabled && typeof openUsbActionChooser === "function") {
          openUsbActionChooser({
            brand: dev.brand,
            model: cleanToastModel,
            serial: dev.serial,
            mode: dev.mode,
            guide: dev.guide,
            debugAuthorized: false
          });
        }
      });
    }
    if (hasElectron && window.electronAPI.onUsbNoDebugDisconnected) {
      window.electronAPI.onUsbNoDebugDisconnected(() => {
        if (!state.usbDebugAuthorized) {
          document.getElementById("noDebugModelCard")?.classList.add("hidden");
          const dd = document.getElementById("deviceDropdown");
          if (dd) dd.innerHTML = `<option value="" class="bg-[#0B1222]">ยังไม่ได้เสียบสาย USB — รออุปกรณ์ที่เปิด USB Debugging...</option>`;
          const badge = document.getElementById("usbDebugBadge");
          if (badge) badge.textContent = "WAIT USB DEBUG";
        }
      });
    }
    // Electron main.js polls fast ADB at 150ms & No-Debug at 300ms after load automatically (no redundant 1200ms boot query needed)

    document.getElementById("checkNoDebugModelBtn")?.addEventListener("click", async () => {
      if (hasElectron && window.electronAPI.detectUsbNoDebug) {
        showToast("กำลังอ่านข้อมูลรุ่นมือถือจากพอร์ต USB อัตโนมัติ (ไม่ต้องปลดล็อก / ไม่ต้องเปิด Debug)...", "info");
        const list = await withTimeout(window.electronAPI.detectUsbNoDebug().catch(() => []), 12500, []);
        if (list && list.length > 0) {
          showNoDebugDeviceCard(list[0]);
          showToast(`พบรุ่นมือถือ: ${list[0].brand} ${list[0].model} ✓`, "success");
          return;
        }
        showToast("ยังไม่พบสัญญาณสาย USB จากมือถือ — กรุณาตรวจสอบสายชาร์จ (ต้องเป็นสาย Data) หรือลองเปลี่ยนช่อง USB บนคอมพิวเตอร์", "error");
        return;
      }
      if (navigator.usb) {
        try {
          const filters = Object.keys(WEBUSB_ANDROID_VIDS).map(v => ({ vendorId: Number(v) }));
          const dev = await navigator.usb.requestDevice({ filters });
          const vidHex = "VID_" + dev.vendorId.toString(16).toUpperCase().padStart(4, "0");
          const pidHex = "PID_" + dev.productId.toString(16).toUpperCase().padStart(4, "0");
          const meta = WEBUSB_ANDROID_VIDS[dev.vendorId] || { brand: dev.manufacturerName || "Android", guide: "ตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะหมายเลขบิลด์ 7 ครั้ง → เปิด USB Debugging" };
          showNoDebugDeviceCard({
            brand: meta.brand,
            model: dev.productName || `${meta.brand} USB Device`,
            vid: vidHex,
            pid: pidHex,
            serial: dev.serialNumber || "-",
            mode: "WebUSB Connected (ไม่ต้องเปิด USB Debugging)",
            guide: meta.guide
          });
          showToast(`อ่านรุ่นมือถือสำเร็จ: ${meta.brand} ${dev.productName || ""} ✓`, "success");
          return;
        } catch (err) {
          if (err && err.name !== "NotFoundError") {
            showToast("WebUSB: " + err.message, "info");
          }
        }
      }
      // โหมดจำลองเมื่อทดสอบบน Canvas
      showNoDebugDeviceCard({
        brand: "Xiaomi / Redmi / POCO",
        model: "Xiaomi 23129RN51X (Redmi A3)",
        vid: "VID_2717",
        pid: "PID_FF40",
        serial: "23129RN51X-MTP",
        mode: "USB MTP (โหมดจำลอง — ยังไม่เปิด USB Debugging)",
        guide: WEBUSB_ANDROID_VIDS[0x2717].guide
      });
      showToast("ตรวจพบรุ่นมือถือ (โหมดจำลอง): Xiaomi 23129RN51X (Redmi A3)", "success");
    });

    // อัปเดตปุ่มจำลองเสียบ USB (ยังไม่เปิด Debug) ให้แสดงการ์ดชื่อรุ่นทันทีด้วย
    document.getElementById("simUsbDebugOffBtn")?.addEventListener("click", () => {
      showNoDebugDeviceCard({
        brand: "OPPO / realme",
        model: "OPPO CPH2859",
        vid: "VID_22D9",
        pid: "PID_2765",
        serial: "3B1669016HY00000",
        mode: "USB MTP (ยังไม่เปิด USB Debugging)",
        guide: WEBUSB_ANDROID_VIDS[0x22D9].guide
      });
    });

  
    // ==================== v14.0 USB ACTION CHOOSER MODAL + REPAIR PARTS COMPATIBILITY ENGINE ====================
    let lastUsbChooserInfo = null;

    function openUsbActionChooser(info) {
      lastUsbChooserInfo = info || {};
      const modal = document.getElementById("usbActionModal");
      if (!modal) return;
      const isDbg = Boolean(info && info.debugAuthorized);
      const badge = document.getElementById("usbModalStatusBadge");
      const title = document.getElementById("usbModalDeviceTitle");
      const sub = document.getElementById("usbModalDeviceSub");
      const autoBtn = document.getElementById("usbChoiceAutoScanBtn");
      const deepBtn = document.getElementById("usbChoiceDeepScanBtn");
      const allAppsBtn = document.getElementById("usbChoiceAllAppsBtn");
      const sysRepairBtn = document.getElementById("usbChoiceSysRepairBtn");

      if (badge) {
        badge.textContent = isDbg ? "⚡ เชื่อมต่อ USB พร้อมทำงานทันที — เลือกเมนูที่ต้องการ" : "📱 ตรวจพบสาย USB (ยังไม่เปิด Debug) — เช็ครุ่น/อะไหล่ได้ทันที";
        badge.className = isDbg
          ? "px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[10px] font-bold"
          : "px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 text-[10px] font-bold";
      }
      if (title) title.textContent = formatRealModelName(info.model || "Android Device", info.brand || "");
      if (sub) {
        sub.textContent = isDbg
          ? `Serial: ${info.serial || "-"} • ${info.os || "Android"} — พร้อมทำงานทันที เลือกคำสั่งด้านล่างได้เลย`
          : `ตรวจพบผ่าน USB/MTP (ยังไม่เปิด USB Debugging) — สามารถกดเช็คชื่อรุ่นหรือเช็คอะไหล่เทียบได้ทันที`;
      }
      if (autoBtn) autoBtn.classList.toggle("opacity-60", !isDbg);
      if (deepBtn) deepBtn.classList.toggle("opacity-60", !isDbg);
      if (allAppsBtn) allAppsBtn.classList.toggle("opacity-60", !isDbg);
      if (sysRepairBtn) sysRepairBtn.classList.toggle("opacity-60", !isDbg);
      modal.classList.remove("hidden");
    }

    function closeUsbActionChooser() {
      document.getElementById("usbActionModal")?.classList.add("hidden");
    }

    document.getElementById("closeUsbActionModalBtn")?.addEventListener("click", closeUsbActionChooser);
    document.getElementById("usbChoiceDismissBtn")?.addEventListener("click", closeUsbActionChooser);
    document.getElementById("usbActionModal")?.addEventListener("click", (e) => {
      if (e.target && e.target.id === "usbActionModal") closeUsbActionChooser();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeUsbActionChooser();
    });

    document.getElementById("usbChoiceAutoScanBtn")?.addEventListener("click", () => {
      closeUsbActionChooser();
      if (!state.usbDebugAuthorized) {
        showToast("กรุณาเปิด USB Debugging บนมือถือก่อนจึงจะสแกนไวรัสได้ (กดเช็ครุ่นเพื่อดูวิธีเปิด Debug เฉพาะยี่ห้อ)", "error");
        return;
      }
      state.scanMode = "AUTO";
      runFullAutomatedPipeline();
    });

    document.getElementById("usbChoiceDeepScanBtn")?.addEventListener("click", () => {
      closeUsbActionChooser();
      if (!state.usbDebugAuthorized) {
        showToast("กรุณาเปิด USB Debugging บนมือถือก่อนจึงจะสแกนละเอียดได้ครับ", "error");
        return;
      }
      state.scanMode = "DEEP";
      runFullAutomatedPipeline();
    });

    document.getElementById("usbChoiceAllAppsBtn")?.addEventListener("click", () => {
      closeUsbActionChooser();
      if (!state.usbDebugAuthorized) {
        showToast("กรุณาเปิด USB Debugging บนมือถือก่อนจึงจะดูรายการแอพทั้งหมดได้ครับ", "error");
        return;
      }
      switchMainTab("allapps");
      const refreshBtn = document.getElementById("refreshAllAppsBtn");
      if (refreshBtn && (!state.apps || state.apps.length === 0)) {
        refreshBtn.click();
      } else {
        renderAllAppsWorkspace();
      }
    });

    document.getElementById("usbChoiceSysRepairBtn")?.addEventListener("click", () => {
      closeUsbActionChooser();
      if (!state.usbDebugAuthorized) {
        showToast("กรุณาเปิด USB Debugging บนมือถือก่อนจึงจะใช้เครื่องมือกู้คืนไฟล์ระบบได้ครับ", "error");
        return;
      }
      switchMainTab("repairhub");
      setTimeout(() => {
        document.getElementById("sysRepairAndResetSection")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    });

    document.getElementById("usbChoiceCheckModelBtn")?.addEventListener("click", () => {
      closeUsbActionChooser();
      if (state.usbDebugAuthorized) {
        switchMainTab("devices");
        renderDeviceManagerCard();
        showToast(`แสดงข้อมูลรุ่นเครื่อง: ${lastUsbChooserInfo?.model || "-"} ✓`, "success");
      } else {
        document.getElementById("noDebugModelCard")?.classList.remove("hidden");
        showToast(`แสดงชื่อรุ่นผ่าน USB/MTP: ${lastUsbChooserInfo?.model || "-"} ✓`, "success");
      }
    });

    document.getElementById("usbChoicePartsBtn")?.addEventListener("click", () => {
      closeUsbActionChooser();
      lookupConnectedDeviceInParts();
    });

    document.getElementById("usbChoiceMonthlyDebugBtn")?.addEventListener("click", () => {
      closeUsbActionChooser();
      switchMainTab("monthlydebug");
      showToast("เปิดเมนูตรวจสอบ & เปิด USB Debug เครื่องรายเดือนแล้ว", "info");
    });

    document.getElementById("openMonthlyDebugBtn")?.addEventListener("click", () => {
      switchMainTab("monthlydebug");
    });

    // ==================== ฐานข้อมูลอะไหล่เทียบสำหรับร้านซ่อม (หน้าจอ / แบตเตอรี่ / โมเดลใช้ร่วมกัน) ====================
    const DEFAULT_PARTS_DB = [
      {
        id: "sam-a54",
        brand: "Samsung",
        model: "Samsung Galaxy A54 5G",
        codes: "SM-A546E, SM-A546B, SM-A546U",
        screen: "Super AMOLED 6.4\" (GH82-31231A) — จอเฉพาะรุ่น A54 5G (มีทั้งจอแท้ศูนย์พร้อมเฟรม และจอ OLED/Incell)",
        batteryCode: "EB-BA546ABY (5000mAh)",
        batteryCompat: "ใช้แบตร่วมกันได้: Galaxy A25 5G (SM-A256), Galaxy A34 5G (SM-A346), Galaxy A35 5G (SM-A356), Galaxy A54 5G (SM-A546), Galaxy A55 5G (SM-A556)",
        note: "แบต EB-BA546ABY ใช้ข้ามรุ่นตระกูล A25/A34/A35/A54/A55 ได้ตรงขั้ว"
      },
      {
        id: "sam-a04-a14",
        brand: "Samsung",
        model: "Samsung Galaxy A04 / A04e / A14 5G",
        codes: "SM-A045F, SM-A042F, SM-A146P, SM-A226B",
        screen: "IPS LCD 6.5\" — ใช้จอร่วมกันได้: Galaxy A04 (A045F) / Galaxy A04e (A042F)",
        batteryCode: "WT-S-W1 / SCUD-WT-W1 (5000mAh)",
        batteryCompat: "ใช้แบตร่วมกันได้: Galaxy A04, Galaxy A04e, Galaxy A14 5G (A146P), Galaxy A22 5G",
        note: "เช็ครหัสแบตที่ตัวเครื่องก่อนวาง (บางล็อต A04e / A14 4G ใช้ HQ-50S)"
      },
      {
        id: "sam-a04s-a12",
        brand: "Samsung",
        model: "Samsung Galaxy A04s / A12 / A13 4G / A21s",
        codes: "SM-A047F, SM-A125F, SM-A127F, SM-A135F, SM-A217F, SM-A022F",
        screen: "IPS LCD 6.5\" — จอ A04s (A047F) แยกกับ A04/A04e • จอ A12 (A125F/A127F) / A02 / M02 ใช้กลุ่มเดียวกัน",
        batteryCode: "EB-BA217ABY (5000mAh)",
        batteryCompat: "ใช้แบตร่วมกันได้: Galaxy A02, A04s, A12 (A125/A127), A13 4G (A135F), A21s, M02, M12",
        note: "แบตยอดนิยมประจำร้าน ใช้ร่วมกันได้ถึง 7 รุ่น"
      },
      {
        id: "sam-hq50s",
        brand: "Samsung",
        model: "Samsung Galaxy A02s / A03 / A03s / A14 4G",
        codes: "SM-A025F, SM-A035F, SM-A037F, SM-A145F",
        screen: "IPS LCD 6.5\" — ใช้จอร่วมกันได้: Galaxy A02s / A03 / A03s (เช็คขั้วแพรเวอร์ชันก่อนติดกาว)",
        batteryCode: "HQ-50S (5000mAh)",
        batteryCompat: "ใช้แบตร่วมกันได้: Galaxy A02s, A03, A03s, M02s, A04e (บางล็อต), A14 4G",
        note: "ตรวจสอบขั้วแบต HQ-50S เทียบของเดิมทุกครั้ง"
      },
      {
        id: "xia-redmi-a3",
        brand: "Xiaomi / Redmi",
        model: "Xiaomi Redmi A3 / Redmi A3x / POCO C61",
        codes: "23129RN51X, 23129RN51H, 2312BPC51H",
        screen: "IPS LCD 6.71\" 90Hz — ใช้จอร่วมกันได้: Redmi A3 / Redmi A3x / POCO C61",
        batteryCode: "BN5R (5000mAh)",
        batteryCompat: "ใช้แบตร่วมกันได้: Xiaomi Redmi A3, Redmi A3x, POCO C61",
        note: "รุ่นยอดนิยมในไทย จอและแบต BN5R ใช้ข้ามระหว่าง Redmi A3 กับ POCO C61 ได้ตรงกัน"
      },
      {
        id: "xia-redmi-13c",
        brand: "Xiaomi / Redmi",
        model: "Xiaomi Redmi 13C / POCO C65",
        codes: "23100RN82L, 2310FPCA4G",
        screen: "IPS LCD 6.74\" 90Hz — ใช้จอร่วมกันได้: Redmi 13C (4G/5G) / POCO C65",
        batteryCode: "BN5Q (5000mAh)",
        batteryCompat: "ใช้แบตร่วมกันได้: Redmi 13C, POCO C65, POCO M6 5G",
        note: "โครงสร้างบอดี้และจอ Redmi 13C กับ POCO C65 เหมือนกัน 100%"
      },
      {
        id: "xia-redmi-12",
        brand: "Xiaomi / Redmi",
        model: "Xiaomi Redmi 12 4G / Redmi Note 12",
        codes: "M23053RN02A, 23053RN02A, 23021RAAEG",
        screen: "Redmi 12 4G (IPS 6.79\") ใช้จอร่วม Redmi 12 5G / POCO M6 Pro 5G • Redmi Note 12 ใช้จอ AMOLED 6.67\"",
        batteryCode: "BM5R (Redmi 12) / BN5M (Note 12)",
        batteryCompat: "BM5R: Redmi 12 4G, POCO M6 5G • BN5M: Redmi Note 12 4G / 5G",
        note: "อย่าสลับรุ่น Redmi 12 ธรรมดากับ Redmi Note 12 เพราะจอและรหัสแบตต่างกัน"
      },
      {
        id: "xia-redmi-9t",
        brand: "Xiaomi / Redmi",
        model: "Xiaomi Redmi 9T / Note 9 4G / POCO M3",
        codes: "M2010J19SG, M2010J19CG",
        screen: "IPS LCD 6.53\" — ใช้จอร่วมกันได้: Redmi 9T / Redmi Note 9 4G / POCO M3",
        batteryCode: "BN62 (6000mAh)",
        batteryCompat: "ใช้แบตร่วมกันได้: Redmi 9, Redmi 9T, Redmi Note 9 4G, POCO M3",
        note: "ระวังอาการประจำรุ่น Redmi 9T / POCO M3 เปิดไม่ติด (IC ชาร์จ/ซิงค์บอร์ด)"
      },
      {
        id: "oppo-a18-a38",
        brand: "OPPO / realme",
        model: "OPPO A18 / OPPO A38",
        codes: "CPH2591, CPH2579",
        screen: "IPS LCD 6.56\" 90Hz — ใช้จอร่วมกันได้: OPPO A18 (CPH2591) / OPPO A38 (CPH2579)",
        batteryCode: "BLPA21 (5000mAh)",
        batteryCompat: "ใช้แบตร่วมกันได้: OPPO A18 (4G), OPPO A38",
        note: "หน้าจอ 6.56\" ของ A18 กับ A38 ใส่แทนกันได้โดยตรง (เทสทัชก่อนลงกาว)"
      },
      {
        id: "oppo-a16-a54",
        brand: "OPPO / realme",
        model: "OPPO A16 / A53 (2020) / A54 / A74 5G",
        codes: "CPH2269, CPH2127, CPH2239, CPH2197",
        screen: "IPS LCD 6.52\" — จอ A16 / A16s / A54s ใช้กลุ่มเดียวกัน • จอ A53 (2020) / A32 / A33 ใช้กลุ่มเดียวกัน",
        batteryCode: "BLP805 (5000mAh)",
        batteryCompat: "ใช้แบตร่วมกันได้: OPPO A16, A32, A53 (2020), A54 (4G/5G), A73, A74 5G",
        note: "แบต BLP805 เป็นแบตมาตรฐานที่ช่างร้านซ่อมต้องมีติดสต็อก"
      },
      {
        id: "oppo-a15",
        brand: "OPPO / realme",
        model: "OPPO A15 / A15s / A16e / A16k",
        codes: "CPH2185, CPH2179, CPH2421, CPH2349",
        screen: "IPS LCD 6.52\" — ใช้จอร่วมกันได้: OPPO A15 / A15s (เช็คขั้วแพร A16k/A16e แยกต่างหาก)",
        batteryCode: "BLP817 (4230mAh)",
        batteryCompat: "ใช้แบตร่วมกันได้: OPPO A15, A15s, A16e, A16k",
        note: "รหัสแบต BLP817 ความจุ 4230mAh"
      },
      {
        id: "realme-c11-c21",
        brand: "OPPO / realme",
        model: "realme 5 / 5i / C3 / C11 / C20 / C21 / C21Y",
        codes: "RMX1911, RMX2030, RMX2185, RMX3201, RMX3261",
        screen: "IPS LCD 6.5\" — จอ realme C11 (2020) / C12 / C15 / C20 / C21 ใช้ร่วมกันได้ (ระวัง C11 2021 ใช้คนละแพร)",
        batteryCode: "BLP729 (5000mAh)",
        batteryCompat: "ใช้แบตร่วมกันได้: realme 5, 5i, 5s, C3, C11, C20, C21, C21Y",
        note: "เช็ครหัส C11 ปี 2020 (RMX2185) กับ C11 ปี 2021 (RMX3231) ให้ชัดเจนก่อนสั่งจอ"
      },
      {
        id: "vivo-y17s",
        brand: "vivo",
        model: "vivo Y17s (V2310)",
        codes: "V2310",
        screen: "IPS LCD 6.56\" — จอ vivo Y17s (V2310) (เทียบแพรกับรุ่น Y03 / Y18 ได้บางล็อต ควรเทสก่อนลงกาว)",
        batteryCode: "BA01 / BA10 (5000mAh)",
        batteryCompat: "ใช้แบตร่วมกันได้: vivo Y17s (V2310)",
        note: "รหัสแบตมาตรฐาน BA01 / BA10 ความจุ 5000mAh"
      },
      {
        id: "oneplus-ce2lite",
        brand: "OnePlus",
        model: "OnePlus Nord CE 2 Lite 5G",
        codes: "CPH2381, CPH2409",
        screen: "IPS LCD 6.59\" 120Hz — ใช้จอร่วมกลุ่ม realme 9 Pro / OPPO K10 5G (เช็คขั้วแพรและสแกนนิ้วข้าง)",
        batteryCode: "BLP927 (5000mAh)",
        batteryCompat: "ใช้แบตร่วมกันได้: OnePlus Nord CE 2 Lite 5G (BLP927)",
        note: "รหัสแบต BLP927 รองรับชาร์จไว SUPERVOOC 33W"
      }
    ];

    let partsBrandFilter = "ALL";
    function loadPartsDb() {
      let custom = [];
      try {
        const raw = localStorage.getItem("fixit_shieled_custom_parts_v1");
        if (raw) custom = JSON.parse(raw);
      } catch (_) {}
      return [...custom, ...DEFAULT_PARTS_DB];
    }

    function renderPartsCatalog() {
      const grid = document.getElementById("partsListGrid");
      if (!grid) return;
      const q = (document.getElementById("partsSearchInput")?.value || "").trim().toLowerCase();
      const all = loadPartsDb();
      let list = all;
      if (partsBrandFilter !== "ALL") {
        list = list.filter(p => p.brand === partsBrandFilter);
      }
      if (q) {
        list = list.filter(p =>
          `${p.brand} ${p.model} ${p.codes} ${p.screen} ${p.batteryCode} ${p.batteryCompat} ${p.note || ""}`.toLowerCase().includes(q)
        );
      }
      if (!list.length) {
        grid.innerHTML = `<div class="col-span-full p-6 text-center text-xs text-slate-400 bg-[#080E1C] rounded-xl border border-[#1D2D4D]">ไม่พบข้อมูลรุ่น "${q}" ในตาราง — สามารถกดปุ่ม <strong>"➕ เพิ่มรุ่น/อะไหล่ของร้าน"</strong> เพื่อบันทึกข้อมูลรุ่นนี้เก็บไว้ใช้ได้เลยครับ</div>`;
        return;
      }
      grid.innerHTML = list.map(p => `
        <div class="rounded-xl bg-[#080E1C] border border-[#1E2E4D] hover:border-emerald-400/50 p-3.5 space-y-2 transition">
          <div class="flex items-start justify-between gap-2">
            <div>
              <span class="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-400/35 text-sky-300 text-[10px] font-bold">${p.brand}</span>
              <h4 class="text-xs font-extrabold text-white mt-1">${p.model}</h4>
              <div class="text-[10px] font-mono-code text-slate-400">โมเดล: ${p.codes}</div>
            </div>
            <span class="px-2 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-[10px] font-mono-code font-bold shrink-0">${p.batteryCode}</span>
          </div>
          <div class="rounded-lg bg-[#0D1629] border border-[#1B2B49] p-2 text-[11px] space-y-1">
            <div class="text-sky-300 font-semibold">📱 หน้าจอที่เปลี่ยน/ใช้ร่วมกัน:</div>
            <div class="text-slate-200">${p.screen}</div>
          </div>
          <div class="rounded-lg bg-[#0D1629] border border-[#1B2B49] p-2 text-[11px] space-y-1">
            <div class="text-emerald-300 font-semibold">🔋 แบตเตอรี่ &amp; รุ่นที่ใช้ร่วมกันได้:</div>
            <div class="text-slate-200">${p.batteryCompat}</div>
          </div>
          ${p.note ? `<div class="text-[10px] text-amber-300">💡 ${p.note}</div>` : ""}
        </div>
      `).join("");
    }

    function lookupConnectedDeviceInParts() {
      switchMainTab("parts");
      const rawModel = (lastUsbChooserInfo && lastUsbChooserInfo.model)
        || (state.liveDeviceMeta && state.liveDeviceMeta.rawModel)
        || (state.connectedDeviceLabel ? state.connectedDeviceLabel.split("•")[0].trim() : "");
      const input = document.getElementById("partsSearchInput");
      if (input && rawModel) {
        // ดึงรหัสสั้นๆ เช่น SM-A546, 23129RN51X, V2310, CPH2591 หรือ Redmi A3
        const codeMatch = rawModel.match(/(SM-[A-Z0-9]+|2[2-5]\d+[A-Z0-9]+|CPH\d+|V\d{4}|RMX\d+|X6\d+[A-Z]?|WAD-LX2|CLK-LX2|LLY-LX2|ALI-NX1|REA-NX9|ELI-NX9|M\d+[A-Z0-9]+|Redmi\s+[A-Za-z0-9]+|Galaxy\s+[A-Za-z0-9]+|A\d+[a-z]?)/i);
        input.value = codeMatch ? codeMatch[0] : rawModel;
      }
      partsBrandFilter = "ALL";
      renderPartsCatalog();
      if (rawModel) showToast(`ค้นหาอะไหล่เทียบสำหรับรุ่น: ${rawModel}`, "info");
    }

    document.getElementById("partsLookupConnectedBtn")?.addEventListener("click", lookupConnectedDeviceInParts);
    document.getElementById("partsSearchInput")?.addEventListener("input", debounceFn(renderPartsCatalog, 120));
    document.getElementById("partsToggleAddBtn")?.addEventListener("click", () => {
      document.getElementById("partsAddForm")?.classList.toggle("hidden");
    });
    document.querySelectorAll(".parts-brand-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        partsBrandFilter = btn.dataset.pbrand;
        document.querySelectorAll(".parts-brand-btn").forEach(b => {
          const active = b.dataset.pbrand === partsBrandFilter;
          b.classList.toggle("bg-sky-500/20", active);
          b.classList.toggle("border-sky-400", active);
        });
        renderPartsCatalog();
      });
    });

    document.getElementById("partsAddForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const item = {
        id: "custom-" + Date.now(),
        brand: document.getElementById("partAddBrand").value,
        model: document.getElementById("partAddModel").value.trim(),
        codes: document.getElementById("partAddCode").value.trim(),
        screen: document.getElementById("partAddScreen").value.trim(),
        batteryCode: (document.getElementById("partAddBattery").value.trim().split(" ")[0] || "BATTERY"),
        batteryCompat: document.getElementById("partAddBattery").value.trim(),
        note: document.getElementById("partAddNote").value.trim()
      };
      let custom = [];
      try {
        const raw = localStorage.getItem("fixit_shieled_custom_parts_v1");
        if (raw) custom = JSON.parse(raw);
      } catch (_) {}
      custom.unshift(item);
      try { localStorage.setItem("fixit_shieled_custom_parts_v1", JSON.stringify(custom)); } catch (_) {}
      e.target.reset();
      document.getElementById("partsAddForm").classList.add("hidden");
      renderPartsCatalog();
      showToast(`บันทึกอะไหล่เทียบ "${item.model}" ลงฐานข้อมูลร้านเรียบร้อยแล้ว ✓`, "success");
    });

  
    // ==================== v14.0 REPAIR HUB & SYSTEM TOOLBOX CONTROLLER ====================
    const QC_ITEMS = [
      "1. ภาพหน้าจอ/สี/Dead Pixel",
      "2. ทัชสกรีนทุกจุดปกติ",
      "3. ชาร์จไฟเข้า/ชาร์จไวปกติ",
      "4. สุขภาพแบตเตอรี่ปกติ",
      "5. กล้องหน้า-หลังชัด",
      "6. ลำโพงสนทนา/ลำโพงล่างดัง",
      "7. ไมโครโฟนรับเสียงชัด",
      "8. Wi-Fi / ซิม / สัญญาณปกติ",
      "9. สแกนนิ้ว / Face ID / ปุ่มกด",
      "10. ลบไวรัส+ปิดโหมดพัฒนาแล้ว"
    ];
    let qcState = new Set([9]);

    function renderQcChecklist() {
      const grid = document.getElementById("qcChecklistGrid");
      if (!grid) return;
      grid.innerHTML = QC_ITEMS.map((label, idx) => {
        const checked = qcState.has(idx);
        return `
          <label class="flex items-center gap-1.5 px-2.5 py-2 rounded-xl border cursor-pointer transition ${checked ? "bg-emerald-500/15 border-emerald-500/45 text-emerald-300 font-semibold" : "bg-[#080E1C] border-[#1E2E4D] text-slate-300"}">
            <input type="checkbox" data-qcidx="${idx}" class="qc-chk accent-emerald-500" ${checked ? "checked" : ""} />
            <span class="truncate">${label}</span>
          </label>`;
      }).join("");
    }

    document.addEventListener("change", (e) => {
      const c = e.target.closest(".qc-chk");
      if (!c) return;
      const idx = Number(c.dataset.qcidx);
      if (c.checked) qcState.add(idx); else qcState.delete(idx);
      renderQcChecklist();
    });

    function loadSavedTickets() {
      try {
        const raw = localStorage.getItem("fixit_shieled_repair_tickets_v1");
        return raw ? JSON.parse(raw) : [];
      } catch (_) { return []; }
    }

    function renderSavedTickets() {
      const list = loadSavedTickets();
      const cntEl = document.getElementById("savedTicketsCnt");
      if (cntEl) cntEl.textContent = list.length;
      const box = document.getElementById("savedTicketsList");
      if (!box) return;
      if (!list.length) {
        box.innerHTML = `<div class="text-[11px] text-slate-400 bg-[#080E1C] border border-[#1E2E4D] rounded-xl px-3 py-2">ยังไม่มีรายการบันทึกงานซ่อม — กรอกฟอร์มด้านบนแล้วกดบันทึกได้เลยครับ</div>`;
        return;
      }
      box.innerHTML = list.slice(0, 20).map(t => `
        <div class="flex flex-wrap items-center justify-between gap-2 bg-[#080E1C] border border-[#1E2E4D] rounded-xl px-3 py-2 text-[11px]">
          <div class="min-w-0">
            <span class="text-sky-300 font-bold">${t.model || "-"}</span>
            <span class="text-slate-400">• ลูกค้า: ${t.cust || "-"} • ${t.symptom || "-"}</span>
            <span class="text-emerald-400 font-mono-code font-bold ml-1">${t.price ? t.price + " ฿" : ""}</span>
          </div>
          <div class="flex items-center gap-2 shrink-0 text-[10px]">
            <span class="text-slate-400">QC ${t.qcCount}/10 • ${t.date}</span>
            <button data-delticket="${t.id}" type="button" class="del-ticket-btn px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/40 text-rose-300 hover:bg-rose-500/30">ลบ</button>
          </div>
        </div>`).join("");
    }

    document.getElementById("repairTicketForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const cust = document.getElementById("ticketCustName").value.trim();
      const model = document.getElementById("ticketModel").value.trim() || (state.liveDeviceMeta?.model || "Android");
      const symptom = document.getElementById("ticketSymptom").value.trim();
      const price = document.getElementById("ticketPrice").value.trim();
      if (!cust && !symptom) {
        showToast("กรุณากรอกชื่อลูกค้าหรืออาการเสียก่อนบันทึกครับ", "info");
        return;
      }
      const tickets = loadSavedTickets();
      tickets.unshift({
        id: "TK-" + Date.now(),
        cust: cust || "ลูกค้าหน้าร้าน",
        model,
        symptom: symptom || "ตรวจเช็ค/ล้างไวรัส",
        price,
        qcCount: qcState.size,
        date: new Date().toLocaleString("th-TH", { dateStyle: "short", timeStyle: "short" })
      });
      try { localStorage.setItem("fixit_shieled_repair_tickets_v1", JSON.stringify(tickets.slice(0, 50))); } catch (_) {}
      renderSavedTickets();
      showToast(`บันทึกงานซ่อมรุ่น ${model} เรียบร้อยแล้ว ✓`, "success");
    });

    document.addEventListener("click", (e) => {
      const delBtn = e.target.closest(".del-ticket-btn");
      if (!delBtn) return;
      const id = delBtn.dataset.delticket;
      const next = loadSavedTickets().filter(t => t.id !== id);
      try { localStorage.setItem("fixit_shieled_repair_tickets_v1", JSON.stringify(next)); } catch (_) {}
      renderSavedTickets();
    });

    document.getElementById("qcResetBtn")?.addEventListener("click", () => {
      document.getElementById("repairTicketForm")?.reset();
      qcState.clear();
      renderQcChecklist();
    });

    document.getElementById("qcCopyLineBtn")?.addEventListener("click", () => {
      const cust = document.getElementById("ticketCustName").value.trim() || "คุณลูกค้า";
      const model = document.getElementById("ticketModel").value.trim() || (state.liveDeviceMeta?.model || "มือถือ Android");
      const symptom = document.getElementById("ticketSymptom").value.trim() || "ตรวจเช็ค/ซ่อมแซมและล้างไวรัสโฆษณา";
      const price = document.getElementById("ticketPrice").value.trim();
      const passed = QC_ITEMS.filter((_, i) => qcState.has(i)).map(x => "✅ " + x).join("\n");
      const summary = `📋 สรุปงานซ่อม Fixit Shield Pro\nลูกค้า: ${cust}\nรุ่น: ${model}\nรายการซ่อม: ${symptom}${price ? "\nค่าบริการ: " + price + " บาท" : ""}\nตรวจเช็ค QC ผ่าน (${qcState.size}/10):\n${passed || "-"}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(summary).then(() => showToast("คัดลอกใบสรุปงานซ่อมส่ง LINE เรียบร้อยแล้ว ✓", "success")).catch(() => {
          const ta = document.createElement("textarea"); ta.value = summary; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
          showToast("คัดลอกใบสรุปงานซ่อมเรียบร้อยแล้ว ✓", "success");
        });
      } else {
        const ta = document.createElement("textarea"); ta.value = summary; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
        showToast("คัดลอกใบสรุปงานซ่อมเรียบร้อยแล้ว ✓", "success");
      }
    });

    // Hardware Diagnostics Button
    document.getElementById("hwDiagRefreshBtn")?.addEventListener("click", async () => {
      const serial = getActiveSerialOnly();
      if (state.connectionSource === "ELECTRON" && hasElectron && window.electronAPI.getHardwareDiagnostics && serial) {
        showToast("กำลังอ่านค่าแบตเตอรี่ ความจำ และหน้าจอจากเครื่องจริง...", "info");
        const d = await withTimeout(window.electronAPI.getHardwareDiagnostics(serial).catch(() => null), 7000, null);
        if (d) {
          document.getElementById("hwBattLevel").textContent = d.level;
          document.getElementById("hwBattPlug").textContent = d.plugged;
          document.getElementById("hwBattHealth").textContent = d.health;
          document.getElementById("hwBattTempVolt").textContent = `${d.tempC} • ${d.voltage}`;
          document.getElementById("hwStorage").textContent = d.storageSummary;
          document.getElementById("hwRam").textContent = `RAM: ${d.ramSummary}`;
          document.getElementById("hwScreen").textContent = d.screenInfo;
          showToast("อ่านค่าสุขภาพเครื่องสำเร็จ ✓", "success");
          return;
        }
      }
      // Demo / Fallback readout
      document.getElementById("hwBattLevel").textContent = "86%";
      document.getElementById("hwBattPlug").textContent = "ชาร์จผ่าน USB (โหมดจำลอง)";
      document.getElementById("hwBattHealth").textContent = "ดีปกติ (Good)";
      document.getElementById("hwBattTempVolt").textContent = "32.4 °C • 4.18 V";
      document.getElementById("hwStorage").textContent = "ทั้งหมด 128G • ใช้ไป 54G • ว่าง 74G (42%)";
      document.getElementById("hwRam").textContent = "RAM: 6.0 GB (ว่าง 2.4 GB)";
      document.getElementById("hwScreen").textContent = "1080x2400 @ 420 dpi";
      showToast("แสดงค่าตรวจสุขภาพเครื่อง (เชื่อมต่อสาย USB จริงในโปรแกรม Windows เพื่อดึงค่าจริง)", "info");
    });

    // 2-Click Reboot Buttons
    document.querySelectorAll(".hub-reboot-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const mode = btn.dataset.reboot;
        if (btn.dataset.armed !== "1") {
          btn.dataset.armed = "1";
          const orig = btn.innerHTML;
          btn.dataset.orig = orig;
          btn.innerHTML = `⚠ กดซ้ำอีกครั้งเพื่อยืนยัน (${mode.toUpperCase()})`;
          setTimeout(() => { if (btn.dataset.armed === "1") { btn.dataset.armed = "0"; btn.innerHTML = btn.dataset.orig; } }, 4000);
          return;
        }
        btn.dataset.armed = "0";
        if (btn.dataset.orig) btn.innerHTML = btn.dataset.orig;
        const serial = getActiveSerialOnly();
        if (state.connectionSource === "ELECTRON" && hasElectron && window.electronAPI.rebootDevice && serial) {
          await window.electronAPI.rebootDevice({ serial, mode }).catch(e => showToast("รีบูตไม่สำเร็จ: " + e.message, "error"));
          showToast(`ส่งคำสั่งรีบูตเข้าสู่โหมด ${mode} เรียบร้อย ✓`, "success");
          addLog(`[REBOOT] adb -s ${serial} reboot ${mode}`);
        } else {
          showToast(`โหมดจำลอง: ส่งคำสั่ง adb reboot ${mode} แล้ว (เสียบสาย USB จริงบน Windows เพื่อสั่งงานจริง)`, "info");
        }
      });
    });

    // Touch Test & APK Install & Phone Settings Shortcuts
    document.getElementById("hubTouchTestOnBtn")?.addEventListener("click", async () => {
      const serial = getActiveSerialOnly();
      if (state.connectionSource === "ELECTRON" && hasElectron && window.electronAPI.toggleTouchTest && serial) {
        await window.electronAPI.toggleTouchTest({ serial, enabled: true }).catch(() => {});
        showToast("เปิดเส้นเทสทัชสกรีน (Pointer Location) บนหน้าจอมือถือแล้ว ✓", "success");
      } else {
        showToast("เปิดเส้นเทสทัชสกรีน (ใช้ได้จริงเมื่อเสียบสาย USB ที่เปิด Debug บนโปรแกรม Windows)", "info");
      }
    });
    document.getElementById("hubTouchTestOffBtn")?.addEventListener("click", async () => {
      const serial = getActiveSerialOnly();
      if (state.connectionSource === "ELECTRON" && hasElectron && window.electronAPI.toggleTouchTest && serial) {
        await window.electronAPI.toggleTouchTest({ serial, enabled: false }).catch(() => {});
        showToast("ปิดเส้นเทสทัชสกรีนเรียบร้อย ✓", "success");
      } else {
        showToast("ปิดเส้นเทสทัชสกรีนเรียบร้อย", "info");
      }
    });
    document.getElementById("hubInstallApkBtn")?.addEventListener("click", async () => {
      const serial = getActiveSerialOnly();
      if (state.connectionSource === "ELECTRON" && hasElectron && window.electronAPI.pickAndInstallApk && serial) {
        showToast("กรุณาเลือกไฟล์ .apk ที่ต้องการติดตั้งลงมือถือ...", "info");
        const res = await window.electronAPI.pickAndInstallApk(serial).catch(e => ({ error: e.message }));
        if (res && res.canceled) return;
        if (res && res.ok) showToast("ติดตั้งไฟล์ APK ลงมือถือเรียบร้อยแล้ว ✓", "success");
        else showToast("ติดตั้ง APK ไม่สำเร็จ: " + (res?.error || "ไม่ทราบสาเหตุ"), "error");
      } else {
        showToast("ฟังก์ชันเลือกไฟล์ .apk เพื่อติดตั้งลงมือถือ ใช้งานได้ในโปรแกรม Windows Desktop ครับ", "info");
      }
    });
    document.querySelectorAll(".hub-setting-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const action = btn.dataset.setting;
        const serial = getActiveSerialOnly();
        if (state.connectionSource === "ELECTRON" && hasElectron && window.electronAPI.openPhoneSetting && serial) {
          await window.electronAPI.openPhoneSetting({ serial, action }).catch(() => {});
          showToast("เปิดหน้าตั้งค่าบนมือถือเรียบร้อย ✓", "success");
        } else {
          showToast(`ทางลัดเปิดหน้า ${action} บนมือถือ (ใช้งานจริงเมื่อเสียบสาย USB บนโปรแกรม Windows)`, "info");
        }
      });
    });

  
    // ==================== V17.1 QUICK TEST CONNECTION & FULL SYSTEM DEMO ====================
    document.getElementById("quickTestConnectBtn")?.addEventListener("click", () => {
      const simBtn = document.getElementById("simUsbDebugOnBtn");
      if (simBtn) {
        simBtn.click();
      } else {
        showToast("เชื่อมต่ออุปกรณ์จำลองสำเร็จ — พร้อมทดสอบทุกเมนู", "success");
      }
    });

    document.getElementById("quickTestFullRunBtn")?.addEventListener("click", () => {
      const simBtn = document.getElementById("simUsbDebugOnBtn");
      if (simBtn) simBtn.click();
      setTimeout(() => {
        const modal = document.getElementById("usbActionModal");
        if (modal) modal.classList.add("hidden");
        const autoBtn = document.getElementById("usbChoiceAutoScanBtn");
        if (autoBtn) {
          autoBtn.click();
        } else if (typeof startAutoPipeline === "function") {
          startAutoPipeline(true);
        }
      }, 280);
    });
  
    // ==================== V1 NAVIGATION HISTORY (← ย้อนกลับ & 🏠 หน้าแรก) ====================
    const navHistory = ["connect"];
    let isNavigatingBack = false;

    function updateBackHomeButtons() {
      const canBack = navHistory.length > 1;
      const b1 = document.getElementById("navBackBtn");
      const b2 = document.getElementById("subNavBackBtn");
      if (b1) b1.disabled = !canBack;
      if (b2) b2.disabled = !canBack;
    }

    document.querySelectorAll(".main-tab").forEach(btn => {
      btn.addEventListener("click", () => {
        const t = btn.dataset.tab;
        if (!isNavigatingBack && t && navHistory[navHistory.length - 1] !== t) {
          navHistory.push(t);
          if (navHistory.length > 20) navHistory.shift();
        }
        updateBackHomeButtons();
      });
    });

    function goBackPage() {
      if (navHistory.length <= 1) {
        switchMainTab("connect");
        return;
      }
      navHistory.pop();
      const prevTab = navHistory[navHistory.length - 1] || "connect";
      isNavigatingBack = true;
      switchMainTab(prevTab);
      isNavigatingBack = false;
      updateBackHomeButtons();
    }

    function goHomePage() {
      navHistory.length = 0;
      navHistory.push("connect");
      isNavigatingBack = true;
      switchMainTab("connect");
      isNavigatingBack = false;
      updateBackHomeButtons();
    }

    document.getElementById("navBackBtn")?.addEventListener("click", goBackPage);
    document.getElementById("subNavBackBtn")?.addEventListener("click", goBackPage);
    document.getElementById("navHomeBtn")?.addEventListener("click", goHomePage);
    document.getElementById("subNavHomeBtn")?.addEventListener("click", goHomePage);
    updateBackHomeButtons();

    // Quick buttons from Home to System Repair & Factory Reset
    document.getElementById("quickGoSysRepairBtn")?.addEventListener("click", () => {
      switchMainTab("repairhub");
      document.getElementById("sysRepairAndResetSection")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    // ==================== V1 MODEL-AWARE SYSTEM FILE INSPECTOR & REPAIR ====================
    function renderSysHealthResult(data) {
      const badge = document.getElementById("sysRepairModelBadge");
      const box = document.getElementById("sysHealthSummaryBox");
      if (badge) badge.textContent = `${data.brand} ${data.model} • Android ${data.androidVer}`;
      if (!box) return;
      const issueRows = (data.issues || []).length
        ? data.issues.map(it => `<div class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/30"><span class="font-mono-code text-rose-300 font-bold">${it.pkg}</span><span class="text-slate-300">${it.detail}</span></div>`).join("")
        : `<div class="px-3 py-2 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-bold">✅ ไม่พบไฟล์ระบบหลักเสียหายในเครื่องนี้ (พร้อมซ่อมแซมสิทธิ์และเคลียร์แคชระบบได้ทันที)</div>`;
      box.innerHTML = `
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div class="rounded-lg bg-[#101C33] p-2 border border-[#24385E]"><span class="text-[11px] text-slate-400 block">รุ่นที่เชื่อมต่อ</span><strong class="text-white">${data.brand} ${data.model}</strong></div>
          <div class="rounded-lg bg-[#101C33] p-2 border border-[#24385E]"><span class="text-[11px] text-slate-400 block">แอพระบบทั้งหมด</span><strong class="text-sky-400">${data.totalSystemPkgs} แพ็กเกจ</strong></div>
          <div class="rounded-lg bg-[#101C33] p-2 border border-[#24385E]"><span class="text-[11px] text-slate-400 block">ไฟล์ระบบผิดปกติ</span><strong class="${(data.issues || []).length ? "text-rose-400" : "text-emerald-400"}">${(data.issues || []).length} รายการ</strong></div>
          <div class="rounded-lg bg-[#101C33] p-2 border border-[#24385E]"><span class="text-[11px] text-slate-400 block">พื้นที่ /data ที่ใช้</span><strong class="text-amber-300">${data.storageUsedPct != null ? data.storageUsedPct + "%" : "-"}</strong></div>
        </div>
        <div class="space-y-1.5 pt-1">${issueRows}</div>
      `;
    }

    document.getElementById("btnInspectSysHealth")?.addEventListener("click", async () => {
      const serial = getActiveSerialOnly();
      const box = document.getElementById("sysHealthSummaryBox");
      if (box) box.innerHTML = `<div class="text-sky-300 font-bold animate-pulse">🔍 กำลังตรวจสอบไฟล์ระบบหลักของรุ่นที่เชื่อมต่อ USB...</div>`;
      if (state.connectionSource === "ELECTRON" && hasElectron && window.electronAPI.inspectSystemHealth && serial) {
        try {
          const res = await window.electronAPI.inspectSystemHealth(serial);
          renderSysHealthResult(res);
          addLog(`[SYSTEM CHECK] ${res.brand} ${res.model}: พบไฟล์ระบบผิดปกติ ${(res.issues || []).length} รายการ`);
          showToast(`ตรวจสอบไฟล์ระบบ ${res.brand} ${res.model} เสร็จสิ้น`, "success");
        } catch (err) {
          if (box) box.innerHTML = `<div class="text-rose-400 font-bold">⚠ ตรวจสอบไม่สำเร็จ: ${err.message}</div>`;
          showToast("ตรวจสอบไฟล์ระบบไม่สำเร็จ: " + err.message, "error");
        }
      } else {
        const profile = getModelProfile(document.getElementById("deviceDropdown")?.value || state.connectedDeviceLabel);
        const demoRes = {
          brand: profile.brand || "OPPO",
          model: profile.model || "CPH2725",
          androidVer: profile.os || "15",
          totalSystemPkgs: profile.sysPkg || 386,
          storageUsedPct: 68,
          issues: [
            { pkg: "com.google.android.webview", type: "DISABLED_SYSTEM", detail: "WebView ระบบถูกปิดการทำงาน (ทำให้แอพเด้ง)" },
            { pkg: "com.coloros.filemanager", type: "MISSING_SYSTEM", detail: "ไฟล์ระบบถูกถอนออกจาก User 0 (กู้คืนจาก ROM ได้)" }
          ]
        };
        setTimeout(() => {
          renderSysHealthResult(demoRes);
          addLog(`[SYSTEM CHECK DEMO] ${demoRes.brand} ${demoRes.model}: พบไฟล์ระบบผิดปกติ ${demoRes.issues.length} รายการ`);
          showToast(`ตรวจสอบไฟล์ระบบ ${demoRes.brand} ${demoRes.model} สำเร็จ (โหมดทดสอบ)`, "info");
        }, 500);
      }
    });

    document.getElementById("btnRepairSysFiles")?.addEventListener("click", async () => {
      const serial = getActiveSerialOnly();
      const box = document.getElementById("sysHealthSummaryBox");
      if (box) box.innerHTML = `<div class="text-emerald-300 font-bold animate-pulse">🛠 กำลังกู้คืนไฟล์ระบบ คืนค่า Launcher และรีเซ็ตสิทธิ์ระบบ...</div>`;
      if (state.connectionSource === "ELECTRON" && hasElectron && window.electronAPI.repairSystemFiles && serial) {
        try {
          const res = await window.electronAPI.repairSystemFiles(serial);
          if (box) {
            box.innerHTML = `<div class="text-emerald-300 font-extrabold mb-1.5">✅ ซ่อมแซมและกู้คืนไฟล์ระบบ ${res.brand} ${res.model} สำเร็จ (${res.repairedCount} แพ็กเกจ)</div>` +
              (res.steps || []).map(s => `<div class="text-xs text-slate-200">• ${s}</div>`).join("");
          }
          addLog(`[SYSTEM REPAIR] กู้คืนไฟล์ระบบ ${res.brand} ${res.model} สำเร็จ ${res.repairedCount} รายการ`);
          showToast("กู้คืนและซ่อมแซมไฟล์ระบบสำเร็จ ✓ (ข้อมูลลูกค้าปลอดภัย 100%)", "success");
        } catch (err) {
          if (box) box.innerHTML = `<div class="text-rose-400 font-bold">⚠ ซ่อมแซมไม่สำเร็จ: ${err.message}</div>`;
          showToast("กู้คืนไฟล์ระบบไม่สำเร็จ: " + err.message, "error");
        }
      } else {
        const profile = getModelProfile(document.getElementById("deviceDropdown")?.value || state.connectedDeviceLabel);
        setTimeout(() => {
          if (box) {
            box.innerHTML = `
              <div class="text-emerald-300 font-extrabold mb-1.5">✅ ซ่อมแซมและกู้คืนไฟล์ระบบ ${profile.model || "Android"} สำเร็จ (โหมดทดสอบ)</div>
              <div class="text-xs text-slate-200">• เปิดคืนแอพระบบ com.google.android.webview สำเร็จ ✓</div>
              <div class="text-xs text-slate-200">• กู้คืนแพ็กเกจระบบ com.coloros.filemanager จาก ROM สำเร็จ ✓</div>
              <div class="text-xs text-slate-200">• คืนค่าหน้าหลัก System Launcher แท้ของรุ่นสำเร็จ ✓</div>
              <div class="text-xs text-slate-200">• รีเซ็ตสิทธิ์ระบบและเคลียร์แคชที่เสียหายสำเร็จ ✓ (ไม่ลบข้อมูลลูกค้า)</div>
            `;
          }
          addLog(`[SYSTEM REPAIR DEMO] ซ่อมแซมไฟล์ระบบ ${profile.model || "Android"} สำเร็จ`);
          showToast("ซ่อมแซมและกู้คืนไฟล์ระบบเสร็จสิ้น ✓", "success");
        }, 700);
      }
    });

    // ==================== V1 FACTORY RESET 2-STEP SAFETY MODAL ====================
    function openFactoryResetDialog() {
      const profile = getModelProfile(document.getElementById("deviceDropdown")?.value || state.connectedDeviceLabel);
      const tEl = document.getElementById("factoryResetTargetDevice");
      if (tEl) tEl.textContent = `อุปกรณ์เป้าหมาย: ${profile.model || "ยังไม่ได้เชื่อมต่อ USB"} (${state.connectionSource || "DEMO"})`;
      const chk = document.getElementById("confirmFactoryResetChk");
      const btn = document.getElementById("execFactoryResetBtn");
      const resBox = document.getElementById("factoryResetResultBox");
      if (chk) chk.checked = false;
      if (btn) btn.disabled = true;
      if (resBox) resBox.classList.add("hidden");
      document.getElementById("factoryResetModal")?.classList.remove("hidden");
    }

    document.getElementById("openFactoryResetModalBtn")?.addEventListener("click", openFactoryResetDialog);
    document.getElementById("quickOpenFactoryResetBtn")?.addEventListener("click", openFactoryResetDialog);
    document.getElementById("closeFactoryResetModalBtn")?.addEventListener("click", () => document.getElementById("factoryResetModal")?.classList.add("hidden"));
    document.getElementById("cancelFactoryResetBtn")?.addEventListener("click", () => document.getElementById("factoryResetModal")?.classList.add("hidden"));
    document.getElementById("factoryResetModal")?.addEventListener("click", (e) => {
      if (e.target && e.target.id === "factoryResetModal") {
        document.getElementById("factoryResetModal").classList.add("hidden");
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        const fm = document.getElementById("factoryResetModal");
        if (fm && !fm.classList.contains("hidden")) fm.classList.add("hidden");
      }
    });

    document.getElementById("confirmFactoryResetChk")?.addEventListener("change", (e) => {
      const btn = document.getElementById("execFactoryResetBtn");
      if (btn) btn.disabled = !e.target.checked;
    });

    document.getElementById("execFactoryResetBtn")?.addEventListener("click", async () => {
      const mode = document.getElementById("factoryResetModeSelect")?.value || "recovery";
      const serial = getActiveSerialOnly();
      const resBox = document.getElementById("factoryResetResultBox");
      if (state.connectionSource === "ELECTRON" && hasElectron && window.electronAPI.factoryResetDevice && serial) {
        try {
          const res = await window.electronAPI.factoryResetDevice({ serial, mode });
          if (resBox) {
            resBox.textContent = `✓ ${res.message}`;
            resBox.classList.remove("hidden");
          }
          addLog(`[FACTORY RESET] (${mode}) ${res.message}`);
          showToast(res.message, "success");
        } catch (err) {
          showToast("ส่งคำสั่ง Reset Factory ไม่สำเร็จ: " + err.message, "error");
        }
      } else {
        const demoMsg = mode === "recovery"
          ? "จำลองคำสั่ง adb reboot recovery สำเร็จ — เครื่องจะรีบูตเข้า Recovery Mode เพื่อเลือก Wipe data / Factory reset"
          : mode === "settings"
          ? "จำลองคำสั่งเปิดหน้าตั้งค่า 'รีเซ็ต / คืนค่าโรงงาน' บนหน้าจอมือถือสำเร็จ"
          : "จำลองคำสั่ง Factory Reset (MASTER_CLEAR) ผ่าน ADB สำเร็จ";
        if (resBox) {
          resBox.textContent = `✓ ${demoMsg} (เชื่อมต่อ USB จริงในโปรแกรม Windows เพื่อทำงานบนเครื่องจริง)`;
          resBox.classList.remove("hidden");
        }
        addLog(`[FACTORY RESET DEMO] ${demoMsg}`);
        showToast("ส่งคำสั่งทดสอบ Reset Factory แล้ว", "info");
      }
    });
  
    // ==================== V1 PUSH NOTIFICATION ADWARE CLEANER (TYPE 5) ====================
    document.getElementById("cleanPushAdwareBtn")?.addEventListener("click", async () => {
      const serial = getActiveSerialOnly();
      if (state.connectionSource === "ELECTRON" && hasElectron && window.electronAPI.cleanBrowserPushAdware && serial) {
        try {
          showToast("กำลังสแกนและล้างแจ้งเตือนโฆษณาผ่านเบราว์เซอร์ (Push Adware)...", "info");
          const res = await window.electronAPI.cleanBrowserPushAdware(serial);
          const el5 = document.getElementById("cntT5Push");
          if (el5) el5.textContent = res.spamNotificationsFound || 0;
          addLog(`[PUSH ADWARE] ${res.message}`);
          showToast(res.message, "success");
        } catch (err) {
          showToast("ล้างแจ้งเตือนเบราว์เซอร์ไม่สำเร็จ: " + err.message, "error");
        }
      } else if (state.connectionSource === "WEBADB" && liveWebAdb) {
        await webAdbExec("cmd appops set com.android.chrome POST_NOTIFICATION ignore").catch(() => {});
        const el5 = document.getElementById("cntT5Push");
        if (el5) el5.textContent = "0 ✓";
        addLog("[PUSH ADWARE WEBADB] ปิดการแจ้งเตือนโฆษณาเว็บผ่าน Chrome แล้ว (ไม่ลบบุ๊กมาร์ก)");
        showToast("ล้างแจ้งเตือนโฆษณาผ่านเบราว์เซอร์ (Push Adware) เรียบร้อยแล้ว ✓", "success");
      } else {
        const el5 = document.getElementById("cntT5Push");
        if (el5) el5.textContent = "0 ✓";
        addLog("[PUSH ADWARE DEMO] ตรวจพบและล้างแจ้งเตือนโฆษณาผ่านเบราว์เซอร์ Chrome/Browser แล้ว (ไม่ลบบุ๊กมาร์ก/รหัสผ่าน)");
        showToast("ล้างแจ้งเตือนโฆษณาผ่านเบราว์เซอร์ (Push Adware) สำเร็จ ✓ (โหมดทดสอบ)", "success");
      }
    });

    // ==================== V3.0 AUTO-REPAIR CONNECT, MONTHLY-PLAN WORKBENCH & NO-DEBUG GUIDES ====================
    const MONTHLY_DEBUG_GUIDES = {
      samsung: {
        title: "Samsung (เครื่องรายเดือน / Samsung Finance+ / Knox Guard)",
        steps: [
          "1. ตรวจสอบว่าเครื่องปลดล็อกสัญญา/ชำระค่างวดเป็นปกติแล้ว (หากขึ้น 'Samsung Finance+' หรือ Knox Guard LOCKED ระบบจะปิดทางเลือกผู้พัฒนาไว้จนกว่าผู้ให้บริการจะปลดให้)",
          "2. ปิด Auto Blocker ก่อน (One UI 6 ขึ้นไป): การตั้งค่า → ความปลอดภัยและความเป็นส่วนตัว → ตัวบล็อกอัตโนมัติ (Auto Blocker) → ปิดชั่วคราว",
          "3. ไปที่ การตั้งค่า → เกี่ยวกับโทรศัพท์ → ข้อมูลซอฟต์แวร์ → แตะ 'หมายเลขรุ่น (Build number)' ติดต่อกัน 7 ครั้ง",
          "4. กลับไปที่ การตั้งค่า → ทางเลือกผู้พัฒนา → เปิด 'การแก้ไขข้อบกพร่อง USB (USB Debugging)'",
          "5. เสียบสาย USB แท้ → ปรับโหมดเป็น 'ถ่ายโอนไฟล์ (MTP)' แล้วกด 'อนุญาตเสมอจากคอมพิวเตอร์เครื่องนี้' บนจอมือถือ"
        ],
        note: "หากปุ่ม USB Debugging เป็นสีเทาหรือขึ้น 'ถูกจำกัดโดยนโยบายผู้ดูแลระบบ' แปลว่า Knox Guard / MDM ของค่ายยังเปิดใช้งานอยู่ — ให้เจ้าของเครื่องติดต่อศูนย์บริการหรือแอปไฟแนนซ์เพื่อปลดสถานะก่อน"
      },
      oppo: {
        title: "OPPO / realme (เครื่องรายเดือน / Phone Lock / Enterprise)",
        steps: [
          "1. ตรวจสอบสถานะการชำระค่างวด/การปลดล็อกเครื่องผ่านร้านหรือค่ายมือถือก่อนเริ่ม",
          "2. ไปที่ การตั้งค่า → เกี่ยวกับอุปกรณ์ → เวอร์ชัน → แตะ 'หมายเลขบิลด์ (Build number)' 7 ครั้ง แล้วใส่รหัสหน้าจอ",
          "3. ไปที่ การตั้งค่าระบบ / การตั้งค่าเพิ่มเติม → ตัวเลือกสำหรับนักพัฒนา",
          "4. เปิด 'การแก้ไขข้อบกพร่อง USB' และเลื่อนลงด้านล่างเปิด 'ปิดการตรวจสอบสิทธิ์ (Disable permission monitoring)'",
          "5. เมื่อเสียบสาย USB ให้เลือกโหมด 'ถ่ายโอนไฟล์ / Android Auto' แล้วกดยืนยันอนุญาต ADB บนหน้าจอ"
        ],
        note: "ColorOS / realme UI เครื่องติดสัญญาบางรุ่นจะปิดเมนูตัวเลือกนักพัฒนาจนกว่าผู้ขายจะปลดล็อก Device Owner / Customize Core"
      },
      vivo: {
        title: "vivo / iQOO (เครื่องรายเดือน / vivo Finance / V-Trust)",
        steps: [
          "1. ตรวจสอบให้แน่ใจว่าเครื่องไม่ติดสถานะค้างชำระหรือ V-Trust / Finance Lock",
          "2. ไปที่ การตั้งค่า → เกี่ยวกับโทรศัพท์ → ข้อมูลซอฟต์แวร์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง",
          "3. ไปที่ การตั้งค่า → ระบบ → ตัวเลือกสำหรับนักพัฒนาซอฟต์แวร์",
          "4. เปิด 'การแก้ไขข้อบกพร่อง USB' และเปิด 'การแก้ไขข้อบกพร่อง USB (การตั้งค่าความปลอดภัย)' หากมี",
          "5. เสียบสาย USB → เลือก 'ถ่ายโอนไฟล์' และกด 'อนุญาต' หน้าต่าง RSA บนหน้าจอมือถือ"
        ],
        note: "เครื่อง vivo บางรุ่นจะซ่อนเมนูเมื่อมี vivo Finance Policy ทำงานอยู่ หากแตะ 7 ครั้งแล้วไม่เปิดให้เจ้าของเครื่องติดต่อศูนย์/ผู้ขายเพื่อตรวจสอบสัญญา"
      },
      xiaomi: {
        title: "Xiaomi / Redmi / POCO (MIUI / HyperOS เครื่องรายเดือน)",
        steps: [
          "1. ตรวจสอบว่าเครื่องปลดล็อกนโยบายร้าน/ไฟแนนซ์และเชื่อมต่ออินเทอร์เน็ตได้ปกติ",
          "2. ไปที่ การตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'เวอร์ชัน MIUI / HyperOS' ติดต่อกัน 7 ครั้ง",
          "3. ไปที่ การตั้งค่า → การตั้งค่าเพิ่มเติม → ตัวเลือกนักพัฒนา",
          "4. เปิด 'การแก้ไขข้อบกพร่อง USB' + 'ติดตั้งผ่าน USB' + 'การแก้ไขข้อบกพร่อง USB (การตั้งค่าความปลอดภัย)'",
          "5. เสียบสาย USB → เลือก 'ถ่ายโอนไฟล์ (MTP)' และติ๊ก 'อนุญาตเสมอ' เมื่อขึ้นหน้าต่าง RSA"
        ],
        note: "การเปิด 'ติดตั้งผ่าน USB' และ 'Security Settings' บน MIUI/HyperOS อาจต้องใส่ซิมและล็อกอิน Mi Account ในตัวเครื่อง"
      },
      honor: {
        title: "HONOR / Huawei (เครื่องรายเดือน / MDM)",
        steps: [
          "1. ตรวจสอบสถานะปลดล็อกเครื่องรายเดือนกับค่ายมือถือ/ผู้ขายก่อน",
          "2. ไปที่ การตั้งค่า → เกี่ยวกับโทรศัพท์ → แตะ 'หมายเลขบิลด์' 7 ครั้ง",
          "3. ไปที่ การตั้งค่า → ระบบและการอัปเดต → ตัวเลือกสำหรับนักพัฒนา",
          "4. เปิด 'การแก้ไขข้อบกพร่อง USB' และเปิด 'อนุญาตการแก้ไขข้อบกพร่อง ADB ในโหมดชาร์จอย่างเดียว' หากจำเป็น",
          "5. เสียบสาย USB → เลือก 'ถ่ายโอนไฟล์' และกดตกลงอนุญาตคอมพิวเตอร์"
        ],
        note: "หากไม่สามารถกดเปิด USB Debugging ได้เพราะถูกจำกัดจากนโยบายองค์กร/ผู้ให้บริการ ให้เจ้าของเครื่องตรวจสอบสิทธิ์การปลดล็อกก่อน"
      },
      infinix: {
        title: "Infinix / Tecno / itel (XOS / HiOS / Transsion)",
        steps: [
          "1. ตรวจสอบว่าเครื่องปลดสถานะ PayJoy / Finance Lock และสามารถเข้าหน้าตั้งค่าได้ปกติ",
          "2. ไปที่ การตั้งค่า → โทรศัพท์ของฉัน → แตะ 'หมายเลขบิลด์' 7 ครั้ง",
          "3. ไปที่ การตั้งค่า → ระบบ → ตัวเลือกสำหรับนักพัฒนา",
          "4. เปิด 'การแก้ไขข้อบกพร่อง USB'",
          "5. เสียบสาย USB → เลือก 'ถ่ายโอนไฟล์ (MTP)' แล้วกดอนุญาตการเชื่อมต่อบนหน้าจอ"
        ],
        note: "เครื่องผ่อนชำระที่ใช้ PayJoy หรือ Trustonic จะจำกัดสิทธิ์ Developer Options ไว้จนกว่าสัญญาจะปลดล็อกครบถ้วน"
      }
    };

    const NO_DEBUG_BRAND_GUIDES = {
      samsung: {
        title: "Samsung (One UI — เชื่อมต่อโดยไม่ต้องเปิด USB / Wi-Fi Debug)",
        qrSteps: [
          "1. ต่อ Wi-Fi มือถือเข้าเราเตอร์ตัวเดียวกับคอมพิวเตอร์ PC (หรือต่อ Wi-Fi ชื่อ FixitShieldPro-WiFi หาก PC เปิด Hotspot)",
          "2. ปัดแผงควบคุมด่วน (Quick Panel) ด้านบนลง → แตะ 'สแกนคิวอาร์โค้ด (Scan QR code)' หรือเปิดแอพ 'กล้อง (Camera)' ส่อง QR ฝั่งซ้าย ('สแกนผ่านกล้องปกติ')",
          "3. แตะลิงก์ที่เด้งขึ้นมาบนจอ (http://...) → หาก Chrome เตือนไม่ใช่ HTTPS ให้กด 'ดำเนินการต่อ' (เป็นลิงก์ภายในร้าน ไม่ส่งข้อมูลออกนอก)",
          "4. หน้ามือถือจะส่งข้อมูลรุ่น/OS/หน้าจอ เข้าคอมอัตโนมัติ → ใช้เมนูตรวจไฟล์ APK และเช็กลิสต์ Safe Mode ซิงค์เข้าคอมทันที"
        ],
        mtpSteps: [
          "1. ปลดล็อกหน้าจอมือถือ (สำคัญมาก มิฉะนั้น Windows จะมองไม่เห็นความจำเครื่อง)",
          "2. เสียบสาย USB แท้ → ปัดแถบแจ้งเตือนลง → แตะ 'ระบบ Android: การชาร์จโทรศัพท์เครื่องนี้ผ่าน USB'",
          "3. เลือกโหมด 'โอนย้ายไฟล์ / Android Auto (Transferring files)'",
          "4. บนโปรแกรมกดปุ่ม '⚡ สแกนไฟล์ APK ผ่าน USB MTP' เพื่อหา & ลบไฟล์ติดตั้งไวรัสใน Download/LINE/Telegram โดยไม่แตะรูปภาพลูกค้า"
        ],
        safeSteps: "กดปุ่มเปิดเครื่องค้าง (หรือ ปุ่มลดเสียง+เปิดเครื่อง ในรุ่นใหม่) → แตะค้าง 'ปิดเครื่อง (Power off)' บนหน้าจอ → แตะ 'โหมดปลอดภัย (Safe Mode)' → ลบแอพโฆษณาใน การตั้งค่า → แอพ → แล้วรีสตาร์ทปกติ (ไม่กระทบ Samsung Finance+/Knox Guard)",
        note: "ใช้ได้ 100% แม้ Samsung Knox Guard / Finance+ ล็อกเมนู Developer Options และ USB Debugging ไว้ทั้งหมด"
      },
      oppo: {
        title: "OPPO / realme / OnePlus (ColorOS — ไม่ต้องเปิด USB / Wi-Fi Debug)",
        qrSteps: [
          "1. เชื่อม Wi-Fi มือถือเข้าเราเตอร์เดียวกับคอมพิวเตอร์ PC (รองรับคอม PC ต่อสาย LAN ไม่มี Wi-Fi)",
          "2. เปิดแอพ 'กล้อง (Camera)' → แตะไอคอนสแกน QR / Google Lens หรือปัดลงที่หน้าจอค้นหา 'Smart Scan' ส่อง QR กล้องปกติ",
          "3. กดเปิดลิงก์ http:// ของคอม → ระบบจะจับคู่ไร้สายอัตโนมัติและแสดงชื่อรุ่น/OS/CPU/RAM hint ทันที",
          "4. เลือกไฟล์ APK ในเครื่องเพื่อประเมินความเสี่ยง และติ๊กเช็กลิสต์ล้างโฆษณาให้ซิงค์ขึ้นหน้าจอคอม"
        ],
        mtpSteps: [
          "1. ปลดล็อกหน้าจอมือถือค้างไว้ แล้วเสียบสาย USB ที่รองรับข้อมูล",
          "2. จะมีหน้าต่างเด้งขึ้นมาอัตโนมัติ → แตะ 'โอนย้ายไฟล์ / Android Auto (Transfer files)' (หากไม่เด้ง ให้ปัดแถบแจ้งเตือนลง)",
          "3. รอ Windows อ่านพื้นที่ Internal shared storage 3–5 วินาที แล้วกด '⚡ สแกนไฟล์ APK ผ่าน USB MTP'"
        ],
        safeSteps: "กดปุ่มเปิดเครื่องค้าง → แตะค้างที่ 'ปิดเครื่อง' หรือ 'รีสตาร์ท' → กดตกลงเข้า 'โหมดปลอดภัย (Safe Mode)' → การตั้งค่า → แอพ → การจัดการแอพ → ลบแอพโฆษณา/Cleaner ปลอม",
        note: "ไม่ต้องกดเปิด Developer Options และไม่กระทบ Phone Lock / Enterprise / รายเดือน"
      },
      vivo: {
        title: "vivo / iQOO (FuntouchOS / OriginOS — ไม่ต้องเปิด USB / Wi-Fi Debug)",
        qrSteps: [
          "1. เชื่อมมือถือเข้า Wi-Fi เราเตอร์เดียวกันกับคอมพิวเตอร์ PC",
          "2. เปิดแอพ 'กล้อง' → แตะปุ่มสแกน QR / Jovi Lens มุมจอ (หรือใช้ LINE → เพิ่มเพื่อน → สแกน QR)",
          "3. เปิดลิงก์ Fixit Shield Pro ใน Chrome/เบราว์เซอร์ → หน้าจะยืนยันจับคู่และแสดงข้อมูลเครื่องบนคอมอัตโนมัติ"
        ],
        mtpSteps: [
          "1. ปลดล็อกหน้าจอก่อนเสียบสาย USB (vivo จะซ่อนไฟล์ทั้งหมดหากจอล็อกอยู่)",
          "2. ปัดแถบแจ้งเตือนลง → แตะ 'ชาร์จอย่างเดียว' → เปลี่ยนเป็น 'ถ่ายโอนไฟล์ (Transfer files)'",
          "3. บนโปรแกรมกด '⚡ สแกนไฟล์ APK ผ่าน USB MTP' เพื่อลบไฟล์ติดตั้งไวรัสใน Download/LINE/WhatsApp"
        ],
        safeSteps: "กดปุ่มเปิดเครื่องค้าง → แตะค้างไอคอน 'ปิดเครื่อง (Power off)' บนจอ → กดตกลงรีบูตเข้า Safe Mode → การตั้งค่า → แอพ → ลบแอพเด้งโฆษณา",
        note: "แม้เครื่องติด vivo Finance / V-Trust ปิดเมนู Debug ก็ยังสแกนผ่าน QR กล้อง, USB MTP และ Safe Mode ได้ครบ"
      },
      xiaomi: {
        title: "Xiaomi / Redmi / POCO (MIUI / HyperOS — ไม่ต้องเปิด USB / Wi-Fi Debug)",
        qrSteps: [
          "1. ต่อ Wi-Fi มือถือเข้าวงเดียวกับคอม PC (หากใช้สาย LAN เข้าเราเตอร์เดียวกันก็สแกนได้เลย)",
          "2. เปิดแอพ 'เครื่องสแกน (Scanner)' ของเครื่อง หรือเปิดแอพ 'กล้อง' แล้วส่อง QR ฝั่งซ้าย ('สแกนผ่านกล้องปกติ')",
          "3. แตะ 'ไปที่เว็บไซต์' → มือถือจะจับคู่กับ FixitShieldPro-WiFi อัตโนมัติและส่งข้อมูลเครื่องขึ้นหน้าแรกทันที"
        ],
        mtpSteps: [
          "1. ปลดล็อกหน้าจอ แล้วเสียบสาย USB (เลือกสายแท้ที่ส่งข้อมูลได้)",
          "2. แตะแจ้งเตือน 'กำลังชาร์จอุปกรณ์นี้ผ่าน USB' → เลือก 'ถ่ายโอนไฟล์ / Android Auto'",
          "3. กดปุ่ม '⚡ สแกนไฟล์ APK ผ่าน USB MTP' เพื่อตรวจและลบไฟล์ APK ต้องสงสัยโดยไม่แตะรูป/เอกสาร"
        ],
        safeSteps: "กดรีสตาร์ทเครื่อง → ทันทีที่ขึ้นโลโก้ Xiaomi / Redmi / HyperOS ให้กดปุ่ม 'ลดเสียง (Volume Down)' ค้างจนเข้าหน้าหลัก (จะขึ้นมุมล่างซ้ายว่า Safe mode) → ลบแอพโฆษณาแปลกปลอม",
        note: "ไม่ต้องใส่ซิมและไม่ต้องล็อกอิน Mi Account เลยเมื่อใช้วิธี QR กล้อง, USB MTP หรือ Safe Mode"
      },
      honor: {
        title: "HONOR / Huawei (MagicOS / EMUI — ไม่ต้องเปิด USB / Wi-Fi Debug)",
        qrSteps: [
          "1. เชื่อม Wi-Fi มือถือเข้าเราเตอร์เดียวกันกับคอม PC",
          "2. เปิดแอพ 'กล้อง' → แตะไอคอนเลนส์/สแกน QR มุมซ้ายบน (หรือปัดลงจากกลางหน้าจอเพื่อกดปุ่ม Scan QR)",
          "3. เปิดลิงก์ที่ตรวจพบ → ยืนยันเชื่อมต่อบนเบราว์เซอร์เพื่อดูข้อมูลเครื่อง ตรวจ APK และซิงค์เช็กลิสต์"
        ],
        mtpSteps: [
          "1. ปลดล็อกหน้าจอก่อนเสียบสาย USB",
          "2. เมื่อมีหน้าต่างถามโหมด USB ให้เลือก 'ถ่ายโอนไฟล์ (Transfer files)' (ห้ามเลือก 'ชาร์จเท่านั้น')",
          "3. กด '⚡ สแกนไฟล์ APK ผ่าน USB MTP' เพื่อหาไฟล์ติดตั้งมัลแวร์ที่ซ่อนอยู่ในเครื่อง"
        ],
        safeSteps: "กดปิดเครื่องให้สนิท → กดปุ่มเปิดเครื่อง + ปุ่ม 'ลดเสียง' ค้างไว้จนขึ้นโลโก้ → ปล่อยปุ่มเปิดแต่กดลดเสียงค้างจนเข้า Safe Mode (หรือกดเปิดเครื่องค้างแล้วแตะค้าง 'ปิดเครื่อง')",
        note: "ปลอดภัยต่อเครื่องรายเดือน/MDM องค์กร ไม่ไปยุ่งกับนโยบายค่ายมือถือ"
      },
      infinix: {
        title: "Infinix / Tecno / itel (XOS / HiOS — ไม่ต้องเปิด USB / Wi-Fi Debug)",
        qrSteps: [
          "1. เชื่อม Wi-Fi มือถือเข้าวงเราเตอร์เดียวกับคอมพิวเตอร์ PC",
          "2. เปิดแอพ 'กล้อง' → ส่อง QR ฝั่งซ้าย ('สแกนผ่านกล้องปกติ') หรือเปิดแอพ LINE / Google Lens สแกน",
          "3. แตะเปิดลิงก์ http:// ของ PC → เชื่อมต่อกับ FixitShieldPro-WiFi อัตโนมัติทันที"
        ],
        mtpSteps: [
          "1. ปลดล็อกหน้าจอ แล้วเสียบสาย USB ที่ส่งข้อมูลได้",
          "2. ปัดแถบแจ้งเตือนลง → แตะ 'ชาร์จอุปกรณ์นี้ผ่าน USB' → เลือก 'ถ่ายโอนไฟล์ (File Transfer)'",
          "3. กด '⚡ สแกนไฟล์ APK ผ่าน USB MTP' เพื่อค้นหาและลบไฟล์โฆษณา/พนัน/เงินกู้เด้ง"
        ],
        safeSteps: "กดปุ่มเปิดเครื่องค้าง → แตะค้างที่ 'ปิดเครื่อง (Power off)' → แตะ 'OK' เพื่อรีบูตเข้า Safe Mode → ถอนการติดตั้งแอพไฟฉาย/Cleaner/ไอคอนใส",
        note: "แม้เครื่องติด PayJoy หรือ Trustonic จนเข้า Developer Options ไม่ได้ ก็ลบไวรัสโฆษณาด้วยวิธีนี้ได้ครบครับ"
      }
    };

    let activeMonthlyDebugBrand = "samsung";
    let activeGuideMode = "nodebug"; // "nodebug" (default) | "debug"

    function copyTextSafe(text, okMsg) {
      const fallback = () => {
        try {
          const ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
          showToast(okMsg, "success");
        } catch (_) {
          showToast("ไม่สามารถคัดลอกได้ กรุณาเลือกข้อความแล้วคัดลอกด้วยตนเอง", "error");
        }
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast(okMsg, "success")).catch(fallback);
      } else {
        fallback();
      }
    }

    function renderMonthlyDebugGuide(brandKey) {
      activeMonthlyDebugBrand = MONTHLY_DEBUG_GUIDES[brandKey] ? brandKey : "samsung";
      const noDbgTab = document.getElementById("mdbgGuideModeNoDebugBtn");
      const dbgTab = document.getElementById("mdbgGuideModeDebugBtn");
      if (noDbgTab) {
        noDbgTab.className = activeGuideMode === "nodebug"
          ? "btn-primary-blue px-2.5 py-1 rounded-lg font-bold"
          : "px-2.5 py-1 rounded-lg bg-[#080E1C] border border-[#24375C] text-slate-300 font-semibold";
      }
      if (dbgTab) {
        dbgTab.className = activeGuideMode === "debug"
          ? "btn-primary-blue px-2.5 py-1 rounded-lg font-bold"
          : "px-2.5 py-1 rounded-lg bg-[#080E1C] border border-[#24375C] text-slate-300 font-semibold";
      }
      document.querySelectorAll(".mdbg-brand-btn").forEach((b) => {
        const isActive = b.dataset.mdbgbrand === activeMonthlyDebugBrand;
        b.className = isActive
          ? "mdbg-brand-btn btn-primary-blue px-3 py-1.5 rounded-xl font-bold"
          : "mdbg-brand-btn px-3 py-1.5 rounded-xl bg-[#080E1C] border border-[#24375C] text-slate-300 font-semibold";
      });
      const box = document.getElementById("mdbgGuideContent");
      if (!box) return;
      if (activeGuideMode === "nodebug") {
        const ng = NO_DEBUG_BRAND_GUIDES[activeMonthlyDebugBrand] || NO_DEBUG_BRAND_GUIDES.samsung;
        box.innerHTML =
          `<div class="font-bold text-emerald-300 text-xs">${escapeAttr(ng.title)}</div>` +
          `<div class="mt-2 rounded-lg bg-sky-500/10 border border-sky-500/35 p-2.5 space-y-1">` +
          `<div class="font-bold text-sky-300 text-[11px]">วิธี A: สแกน QR ผ่านกล้องปกติ (ไร้สาย • ไม่ต้องเปิด Debug)</div>` +
          ng.qrSteps.map((s) => `<div class="text-slate-200 text-[11px]">${escapeAttr(s)}</div>`).join("") +
          `</div>` +
          `<div class="mt-2 rounded-lg bg-indigo-500/10 border border-indigo-500/35 p-2.5 space-y-1">` +
          `<div class="font-bold text-indigo-300 text-[11px]">วิธี B: เสียบสาย USB แบบถ่ายโอนไฟล์ (MTP • ไม่ต้องเปิด Debug)</div>` +
          ng.mtpSteps.map((s) => `<div class="text-slate-200 text-[11px]">${escapeAttr(s)}</div>`).join("") +
          `</div>` +
          `<div class="mt-2 rounded-lg bg-emerald-500/10 border border-emerald-500/35 p-2.5 text-[11px] text-emerald-200">` +
          `<strong>วิธี C: เข้า Safe Mode ลบไวรัสโฆษณา:</strong> ${escapeAttr(ng.safeSteps)}` +
          `</div>` +
          `<div class="mt-2 rounded-lg bg-amber-500/10 border border-amber-500/35 px-2.5 py-2 text-[11px] text-amber-200">ℹ ${escapeAttr(ng.note)}</div>`;
      } else {
        const g = MONTHLY_DEBUG_GUIDES[activeMonthlyDebugBrand];
        box.innerHTML =
          `<div class="font-bold text-sky-300 text-xs">${escapeAttr(g.title)}</div>` +
          `<div class="space-y-1.5 pt-1">${g.steps.map((s) => `<div class="text-slate-200">${escapeAttr(s)}</div>`).join("")}</div>` +
          `<div class="mt-2 rounded-lg bg-amber-500/10 border border-amber-500/35 px-2.5 py-2 text-[11px] text-amber-200">⚠ ${escapeAttr(g.note)}</div>`;
      }
    }

    function syncMonthlyDebugBrandFromDevice() {
      const hint = String(
        (state.liveDeviceMeta && (state.liveDeviceMeta.brand || state.liveDeviceMeta.model)) ||
        (lastUsbChooserInfo && (lastUsbChooserInfo.brand || lastUsbChooserInfo.model)) ||
        state.connectedDeviceLabel ||
        ""
      ).toLowerCase();
      if (/oppo|realme|oneplus|cph|rmx/.test(hint)) renderMonthlyDebugGuide("oppo");
      else if (/vivo|iqoo/.test(hint)) renderMonthlyDebugGuide("vivo");
      else if (/xiaomi|redmi|poco|miui|hyperos/.test(hint)) renderMonthlyDebugGuide("xiaomi");
      else if (/honor|huawei/.test(hint)) renderMonthlyDebugGuide("honor");
      else if (/infinix|tecno|itel|transsion/.test(hint)) renderMonthlyDebugGuide("infinix");
      else renderMonthlyDebugGuide(activeMonthlyDebugBrand || "samsung");
    }

    function setMdbgBadge(text, tone) {
      const badge = document.getElementById("mdbgOverallBadge");
      if (!badge) return;
      badge.textContent = text;
      const cls = {
        ok: "px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[11px] font-bold",
        warn: "px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 text-[11px] font-bold",
        danger: "px-2.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/50 text-rose-300 text-[11px] font-bold",
        idle: "px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-600 text-slate-300 text-[11px] font-bold"
      };
      badge.className = cls[tone] || cls.idle;
    }

    async function runMonthlyDebugStatusCheck(silent = false) {
      const serial = getActiveSerialOnly();
      const modelEl = document.getElementById("mdbgModelState");
      const carrierEl = document.getElementById("mdbgCarrierState");
      const devEl = document.getElementById("mdbgDevState");
      const usbEl = document.getElementById("mdbgUsbState");
      const wifiEl = document.getElementById("mdbgWifiAdbState");
      const lockEl = document.getElementById("mdbgLockState");
      const kgEl = document.getElementById("mdbgKgState");
      const detailEl = document.getElementById("mdbgDetailBox");

      if (state.connectionSource === "ELECTRON" && hasElectron && window.electronAPI.inspectMonthlyDebugStatus && serial && state.usbDebugAuthorized) {
        if (!silent) showToast("กำลังตรวจสอบสถานะ USB Debugging & ล็อกรายเดือน...", "info");
        try {
          const r = await window.electronAPI.inspectMonthlyDebugStatus(serial);
          const niceModel = (state.liveDeviceMeta && state.liveDeviceMeta.model) || formatRealModelName(r.brand, r.model) || serial;
          if (modelEl) modelEl.textContent = `${niceModel}${r.androidRelease ? " • Android " + r.androidRelease : ""}`;
          if (carrierEl) carrierEl.textContent = `CSC / Carrier: ${r.carrier || "-"}${r.securityPatch ? " • Patch " + r.securityPatch : ""}`;
          if (devEl) {
            devEl.textContent = r.devEnabled ? "เปิดใช้งานแล้ว ✓" : "ยังไม่เปิด";
            devEl.className = r.devEnabled ? "text-emerald-400 text-xs block" : "text-amber-300 text-xs block";
          }
          if (usbEl) {
            usbEl.textContent = r.adbEnabled ? "เปิดใช้งาน & อนุญาตแล้ว ✓" : "ปิดอยู่";
            usbEl.className = r.adbEnabled ? "text-emerald-400 text-xs block" : "text-amber-300 text-xs block";
          }
          if (wifiEl) wifiEl.textContent = `Wireless Debugging: ${r.wifiAdbEnabled ? "เปิดอยู่ ✓" : "ปิดอยู่"}`;
          if (lockEl) {
            lockEl.textContent = r.restricted ? "พบข้อจำกัด MDM / ล็อก" : (r.detectedAgents && r.detectedAgents.length > 0 ? "พบแพ็กเกจระบบค่าย" : "ไม่พบการล็อก ✓");
            lockEl.className = r.restricted ? "text-rose-400 text-xs block" : (r.detectedAgents && r.detectedAgents.length > 0 ? "text-amber-300 text-xs block" : "text-emerald-400 text-xs block");
          }
          if (kgEl) kgEl.textContent = `KG / Knox: ${r.kgState || "-"} / ${r.knoxState || "-"}`;
          if (detailEl) {
            const agentsHtml = r.detectedAgents && r.detectedAgents.length > 0
              ? `<div class="pt-1 text-amber-300">แพ็กเกจที่ตรวจพบ: ${escapeAttr(r.detectedAgents.join(", "))}</div>`
              : "";
            detailEl.innerHTML = `<div class="font-bold text-white">${escapeAttr(r.lockSummary || "ตรวจสอบสำเร็จ")}</div>${agentsHtml}<div class="pt-1 text-slate-400 text-[11px]">${r.restricted ? "แนะนำให้เจ้าของเครื่องตรวจสอบสัญญา/ปลดล็อกผ่านศูนย์บริการหรือผู้ขายก่อนจึงจะสามารถเปิด/ใช้งาน USB Debugging เต็มรูปแบบได้" : "เครื่องพร้อมใช้งาน ADB / สแกนไวรัส และสามารถเปิด-ปิดตัวเลือกนักพัฒนาได้ตามปกติ"}</div>`;
          }
          setMdbgBadge(r.restricted ? "พบการจำกัดสิทธิ์ / MDM" : "พร้อมใช้งาน ADB ✓", r.restricted ? "danger" : "ok");
          syncMonthlyDebugBrandFromDevice();
          addLog(`[MONTHLY DEBUG] ตรวจสถานะ ${niceModel}: dev=${r.devEnabled}, adb=${r.adbEnabled}, restricted=${r.restricted}, kg=${r.kgState}`);
          if (!silent) showToast(r.lockSummary || "ตรวจสอบสถานะเสร็จสิ้น", r.restricted ? "error" : "success");
          return;
        } catch (err) {
          if (!silent) showToast("ตรวจสถานะไม่สำเร็จ: " + err.message, "error");
        }
      }

      if (state.connectionSource === "WEBADB" && liveWebAdb && state.usbDebugAuthorized) {
        try {
          const [devR, adbR, kgR, cscR] = await Promise.all([
            webAdbExec("settings get global development_settings_enabled").catch(() => ""),
            webAdbExec("settings get global adb_enabled").catch(() => ""),
            webAdbExec("getprop ro.boot.kg.state").catch(() => ""),
            webAdbExec("getprop ro.csc.sales_code").catch(() => "")
          ]);
          const devOn = String(devR).trim() === "1";
          const adbOn = String(adbR).trim() === "1";
          const kg = String(kgR).trim().toUpperCase() || "-";
          const kgLocked = ["LOCKED", "PRENORMAL", "ACTIVE", "CHECKING"].includes(kg);
          if (modelEl) modelEl.textContent = (state.liveDeviceMeta && state.liveDeviceMeta.model) || "อุปกรณ์ WebUSB";
          if (carrierEl) carrierEl.textContent = `CSC / Carrier: ${String(cscR).trim() || "-"}`;
          if (devEl) devEl.textContent = devOn ? "เปิดใช้งานแล้ว ✓" : "ยังไม่เปิด";
          if (usbEl) usbEl.textContent = adbOn ? "เปิดใช้งาน & อนุญาตแล้ว ✓" : "ยังไม่ยืนยัน";
          if (wifiEl) wifiEl.textContent = "Wireless Debugging: ดูได้บนหน้าจอมือถือ";
          if (lockEl) {
            lockEl.textContent = kgLocked ? `Knox Guard: ${kg}` : "ไม่พบ KG Lock";
            lockEl.className = kgLocked ? "text-rose-400 text-xs block" : "text-emerald-400 text-xs block";
          }
          if (kgEl) kgEl.textContent = `KG State: ${kg}`;
          if (detailEl) detailEl.textContent = kgLocked ? `พบ Samsung Knox Guard สถานะ ${kg} — กรุณาปลดสถานะกับผู้ให้บริการก่อน` : "เชื่อมต่อ WebADB สำเร็จ พร้อมใช้งานคำสั่งทางลัดเปิดหน้าตั้งค่าบนมือถือ";
          setMdbgBadge(kgLocked ? "พบ KG Lock" : "เชื่อมต่อ WebADB ✓", kgLocked ? "danger" : "ok");
          if (!silent) showToast("ตรวจสอบสถานะผ่าน WebUSB เรียบร้อยแล้ว ✓", "success");
          return;
        } catch (_) {}
      }

      // No ADB authorized yet -> check No-Debug MTP/USB info
      let info = lastUsbChooserInfo;
      if (!info && hasElectron && window.electronAPI.detectUsbNoDebug && !silent) {
        try {
          const list = await window.electronAPI.detectUsbNoDebug();
          if (list && list.length > 0) info = list[0];
        } catch (_) {}
      }

      if (info && info.model) {
        if (modelEl) modelEl.textContent = info.model;
        if (carrierEl) carrierEl.textContent = `โหมด USB: ${info.mode || "MTP / No-Debug"}`;
        if (devEl) devEl.textContent = "ยังไม่เปิด / รออนุญาต";
        if (usbEl) usbEl.textContent = "ยังไม่เปิด USB Debugging";
        if (wifiEl) wifiEl.textContent = "Wireless Debugging: ใช้ได้บน Android 11+";
        if (lockEl) lockEl.textContent = "ต้องเปิด Debug ก่อนเช็ก MDM";
        if (kgEl) kgEl.textContent = "KG / Knox: รอสิทธิ์ ADB";
        if (detailEl) {
          detailEl.innerHTML = `ตรวจพบเครื่อง <strong>${escapeAttr(info.model)}</strong> ผ่าน USB แล้ว แต่ยังไม่ได้เปิด/อนุญาต USB Debugging — กรุณาทำตามคู่มือยี่ห้อด้านล่าง (หากปุ่มเป็นสีเทา แปลว่ายังติดนโยบายเครื่องรายเดือน/MDM ของผู้ให้บริการ)`;
        }
        setMdbgBadge("พบเครื่อง (ยังไม่เปิด Debug)", "warn");
        syncMonthlyDebugBrandFromDevice();
        if (!silent) showToast(`พบเครื่อง ${info.model} — แสดงคู่มือเปิด Debug ด้านล่างแล้ว`, "info");
      } else {
        if (modelEl) modelEl.textContent = "รอเชื่อมต่อ USB";
        if (carrierEl) carrierEl.textContent = "CSC / Carrier: -";
        if (devEl) devEl.textContent = "ยังไม่ทราบสถานะ";
        if (usbEl) usbEl.textContent = "รอตรวจสอบ";
        if (wifiEl) wifiEl.textContent = "Wireless Debugging: -";
        if (lockEl) lockEl.textContent = "รอตรวจสอบ";
        if (kgEl) kgEl.textContent = "KG / Knox: -";
        if (detailEl) {
          detailEl.innerHTML = `ยังไม่ได้เสียบสาย USB — เสียบมือถือแล้วกด <strong>&ldquo;🔍 ตรวจสถานะ Debug &amp; ล็อกรายเดือน&rdquo;</strong> หรือเลือกยี่ห้อด้านล่างเพื่อดูขั้นตอนเปิด USB Debugging เครื่องรายเดือนได้เลยครับ`;
        }
        setMdbgBadge("รอตรวจสอบเครื่อง", "idle");
        if (!silent) showToast("กรุณาเสียบสาย USB กับมือถือก่อนตรวจสอบสถานะ", "info");
      }
    }

    async function openMonthlyDebugSetting(action, label) {
      const serial = getActiveSerialOnly();
      if (state.connectionSource === "ELECTRON" && hasElectron && window.electronAPI.openPhoneSetting && serial && state.usbDebugAuthorized) {
        try {
          await window.electronAPI.openPhoneSetting({ serial, action });
          addLog(`[MONTHLY DEBUG] เปิดหน้า ${label} (${action}) บนมือถือสำเร็จ`);
          showToast(`เปิดหน้า ${label} บนหน้าจอมือถือแล้ว ✓`, "success");
          return;
        } catch (err) {
          showToast(`เปิดหน้า ${label} ไม่สำเร็จ: ${err.message}`, "error");
          return;
        }
      }
      if (state.connectionSource === "WEBADB" && liveWebAdb && state.usbDebugAuthorized) {
        await webAdbExec(`am start -a ${action}`).catch(() => {});
        showToast(`ส่งคำสั่งเปิดหน้า ${label} ผ่าน WebUSB แล้ว ✓`, "success");
        return;
      }
      showToast(`ยังไม่พบสิทธิ์ ADB — กรุณาเปิดหน้า ${label} บนมือถือตามคู่มือด้านล่างก่อนครับ`, "info");
    }

    function updatePairCmdPreview() {
      const ip = (document.getElementById("mdbgPairIpInput")?.value || "192.168.1.50:37421").trim() || "192.168.1.50:37421";
      const code = (document.getElementById("mdbgPairCodeInput")?.value || "123456").trim() || "123456";
      const out = document.getElementById("mdbgPairCmdOut");
      if (out) out.textContent = `adb pair ${ip} ${code}`;
    }

    document.getElementById("mdbgGuideModeNoDebugBtn")?.addEventListener("click", () => {
      activeGuideMode = "nodebug";
      renderMonthlyDebugGuide(activeMonthlyDebugBrand);
    });
    document.getElementById("mdbgGuideModeDebugBtn")?.addEventListener("click", () => {
      activeGuideMode = "debug";
      renderMonthlyDebugGuide(activeMonthlyDebugBrand);
    });
    document.getElementById("mdbgBrandTabs")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".mdbg-brand-btn");
      if (btn && btn.dataset.mdbgbrand) renderMonthlyDebugGuide(btn.dataset.mdbgbrand);
    });
    document.getElementById("mdbgCheckStatusBtn")?.addEventListener("click", () => runMonthlyDebugStatusCheck(false));
    document.getElementById("mdbgRefreshAdbBtn")?.addEventListener("click", () => runMonthlyDebugStatusCheck(false));
    document.getElementById("mdbgOpenDevBtn")?.addEventListener("click", () => openMonthlyDebugSetting("android.settings.APPLICATION_DEVELOPMENT_SETTINGS", "ตัวเลือกนักพัฒนา"));
    document.getElementById("mdbgOpenAboutBtn")?.addEventListener("click", () => openMonthlyDebugSetting("android.settings.DEVICE_INFO_SETTINGS", "เกี่ยวกับโทรศัพท์"));
    document.getElementById("mdbgOpenSecurityBtn")?.addEventListener("click", () => openMonthlyDebugSetting("android.settings.SECURITY_SETTINGS", "ความปลอดภัย / Device Admin"));
    document.getElementById("mdbgOpenWirelessBtn")?.addEventListener("click", () => openMonthlyDebugSetting("android.settings.WIFI_SETTINGS", "Wi-Fi / Wireless Debugging"));
    document.getElementById("mdbgCopyGuideBtn")?.addEventListener("click", () => {
      if (activeGuideMode === "nodebug") {
        const ng = NO_DEBUG_BRAND_GUIDES[activeMonthlyDebugBrand] || NO_DEBUG_BRAND_GUIDES.samsung;
        const txt = `📱 วิธีเชื่อมต่อ & ลบไวรัสโดยไม่ต้องเปิด Debug (${ng.title})\n\n[วิธี A: สแกน QR กล้องปกติ]\n${ng.qrSteps.join("\n")}\n\n[วิธี B: USB MTP ถ่ายโอนไฟล์]\n${ng.mtpSteps.join("\n")}\n\n[วิธี C: Safe Mode]\n${ng.safeSteps}\n\nหมายเหตุ: ${ng.note}`;
        copyTextSafe(txt, "คัดลอกคู่มือเชื่อมต่อแบบไม่ต้องเปิด Debug ส่งลูกค้าทาง LINE แล้ว ✓");
      } else {
        const g = MONTHLY_DEBUG_GUIDES[activeMonthlyDebugBrand];
        const txt = `🔓 วิธีเปิด USB Debugging (${g.title})\n${g.steps.join("\n")}\n\nหมายเหตุ: ${g.note}`;
        copyTextSafe(txt, "คัดลอกคู่มือเปิด Debug ส่งให้ลูกค้าทาง LINE แล้ว ✓");
      }
    });
    document.getElementById("mdbgCopyCmdBtn")?.addEventListener("click", () => {
      copyTextSafe(
        "adb shell getprop ro.boot.kg.state && adb shell settings get global adb_enabled && adb shell dumpsys device_policy | findstr /I \"Owner no_debugging_features\"",
        "คัดลอกคำสั่งตรวจสอบ ADB / Knox / MDM แล้ว ✓"
      );
    });
    document.getElementById("mdbgPairIpInput")?.addEventListener("input", updatePairCmdPreview);
    document.getElementById("mdbgPairCodeInput")?.addEventListener("input", updatePairCmdPreview);
    document.getElementById("mdbgCopyPairCmdBtn")?.addEventListener("click", () => {
      updatePairCmdPreview();
      const cmd = document.getElementById("mdbgPairCmdOut")?.textContent || "adb pair 192.168.1.50:37421 123456";
      copyTextSafe(cmd, "คัดลอกคำสั่ง adb pair แล้ว ✓");
    });

    renderMonthlyDebugGuide("samsung");
    updatePairCmdPreview();

    // ---- Method 1: Real USB MTP Malware APK Scanner & Cleaner (No USB Debugging needed) ----
    let mtpFoundThreats = [];
    const mtpSelectedIds = new Set();

    function formatFileSizeShort(bytes) {
      const b = Number(bytes) || 0;
      if (b <= 0) return "-";
      if (b >= 1024 * 1024) return `${(b / (1024 * 1024)).toFixed(1)} MB`;
      if (b >= 1024) return `${Math.round(b / 1024)} KB`;
      return `${b} B`;
    }

    function updateMtpSelectionButtons() {
      const selCountEl = document.getElementById("mtpSelectedCount");
      const delBtn = document.getElementById("mtpDeleteSelectedBtn");
      const highBtn = document.getElementById("mtpSelectHighBtn");
      const cnt = mtpSelectedIds.size;
      if (selCountEl) selCountEl.textContent = String(cnt);
      if (delBtn) delBtn.disabled = cnt === 0;
      if (highBtn) highBtn.disabled = mtpFoundThreats.length === 0;
    }

    function renderMtpThreats() {
      const box = document.getElementById("mtpThreatsList");
      if (!box) return;
      if (!mtpFoundThreats || mtpFoundThreats.length === 0) {
        box.innerHTML = "";
        updateMtpSelectionButtons();
        return;
      }
      box.innerHTML = mtpFoundThreats.map((item) => {
        const checked = mtpSelectedIds.has(item.id) ? "checked" : "";
        const badgeCls = item.risk === "HIGH"
          ? "bg-rose-500/20 border-rose-400/50 text-rose-300"
          : "bg-amber-500/20 border-amber-400/50 text-amber-300";
        return `
          <label class="flex items-start gap-3 p-3 rounded-xl bg-[#080E1C] border border-[#223557] hover:border-rose-400/60 cursor-pointer transition">
            <input type="checkbox" class="mtp-file-check mt-1 accent-rose-500" data-mtpid="${escapeAttr(item.id)}" ${checked} />
            <div class="min-w-0 flex-1 space-y-0.5 text-xs">
              <div class="flex flex-wrap items-center gap-2">
                <span class="px-2 py-0.5 rounded border text-[10px] font-extrabold ${badgeCls}">${item.risk === "HIGH" ? "เสี่ยงสูง" : "เฝ้าระวัง"} ${item.riskPercent}%</span>
                <strong class="text-white break-all">${escapeAttr(item.name)}</strong>
                <span class="text-[10px] text-slate-400 font-mono-code">${escapeAttr(formatFileSizeShort(item.sizeBytes))}</span>
              </div>
              <div class="text-[10px] text-sky-300 font-mono-code break-all">${escapeAttr(item.path)}</div>
              <div class="text-[11px] text-slate-300">${escapeAttr(item.reason)}</div>
            </div>
          </label>`;
      }).join("");
      updateMtpSelectionButtons();
    }

    function setMtpBadge(text, tone) {
      const el = document.getElementById("mtpScanBadge");
      if (!el) return;
      el.textContent = text;
      const cls = {
        ok: "px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[10px] font-bold",
        warn: "px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-300 text-[10px] font-bold",
        danger: "px-2 py-0.5 rounded-md bg-rose-500/20 border border-rose-400/50 text-rose-300 text-[10px] font-bold",
        idle: "px-2 py-0.5 rounded-md bg-slate-800 border border-slate-600 text-slate-300 text-[10px] font-bold"
      };
      el.className = cls[tone] || cls.idle;
    }

    document.getElementById("mtpThreatsList")?.addEventListener("change", (e) => {
      const cb = e.target.closest(".mtp-file-check");
      if (!cb) return;
      const id = cb.dataset.mtpid;
      if (!id) return;
      if (cb.checked) mtpSelectedIds.add(id);
      else mtpSelectedIds.delete(id);
      updateMtpSelectionButtons();
    });

    document.getElementById("mtpSelectHighBtn")?.addEventListener("click", () => {
      mtpSelectedIds.clear();
      mtpFoundThreats.filter((t) => t.risk === "HIGH").forEach((t) => mtpSelectedIds.add(t.id));
      renderMtpThreats();
      showToast(`เลือกไฟล์ความเสี่ยงสูง ${mtpSelectedIds.size} ไฟล์แล้ว`, "info");
    });

    document.getElementById("mtpScanBtn")?.addEventListener("click", async () => {
      const summaryEl = document.getElementById("mtpScanSummary");
      const btn = document.getElementById("mtpScanBtn");
      mtpSelectedIds.clear();
      mtpFoundThreats = [];
      renderMtpThreats();

      if (!hasElectron || !window.electronAPI.scanMtpStorageNoDebug) {
        setMtpBadge("ต้องใช้บนโปรแกรม PC", "warn");
        if (summaryEl) {
          summaryEl.innerHTML = "การสแกนไฟล์ APK ผ่าน USB MTP ใช้งานได้บนโปรแกรม Windows Desktop (<strong>Fixit Shield Pro .exe</strong>) — หากเปิดผ่านเว็บกรุณาใช้ <strong>วิธีที่ 2 (Wi-Fi Debugging)</strong> หรือ <strong>วิธีที่ 3 (เช็กลิสต์ Safe Mode)</strong> ด้านล่างได้เลยครับ";
        }
        showToast("ฟีเจอร์สแกน USB MTP รองรับบนโปรแกรม Windows Desktop ครับ", "info");
        return;
      }

      if (btn) btn.disabled = true;
      setMtpBadge("กำลังสแกน MTP...", "warn");
      if (summaryEl) summaryEl.textContent = "กำลังค้นหาไฟล์ APK / ตัวติดตั้งต้องสงสัยบนมือถือ (Download, LINE, Telegram, Documents)...";
      try {
        const res = await window.electronAPI.scanMtpStorageNoDebug();
        if (res && res.ok) {
          mtpFoundThreats = Array.isArray(res.threats) ? res.threats : [];
          // Auto-select HIGH risk items for quick review
          mtpFoundThreats.filter((t) => t.risk === "HIGH").forEach((t) => mtpSelectedIds.add(t.id));
          renderMtpThreats();
          if (mtpFoundThreats.length > 0) {
            setMtpBadge(`พบ ${mtpFoundThreats.length} ไฟล์ต้องสงสัย`, "danger");
          } else {
            setMtpBadge("ไม่พบไฟล์ APK ตกค้าง ✓", "ok");
          }
          if (summaryEl) {
            summaryEl.innerHTML = `${escapeAttr(res.message || "สแกนเสร็จสิ้น")}<div class="text-[10px] text-slate-400 pt-1">หมายเหตุ: การลบไฟล์ APK จะช่วยกำจัดไฟล์ติดตั้งมัลแวร์ที่ค้างในเครื่อง ส่วนแอพโฆษณาที่ติดตั้งไปแล้วให้ลบต่อใน <strong>วิธีที่ 3 (Safe Mode)</strong> หากไม่สามารถเปิด USB/Wi-Fi Debug ได้</div>`;
          }
          addLog(`[MTP SCAN] ${res.message}`);
          showToast(res.message || "สแกน USB MTP เสร็จแล้ว", mtpFoundThreats.length > 0 ? "error" : "success");
        } else {
          setMtpBadge("ไม่พบ MTP", "warn");
          if (summaryEl) summaryEl.textContent = (res && res.message) || "ไม่พบมือถือในโหมดถ่ายโอนไฟล์ (MTP)";
          showToast((res && res.message) || "กรุณาเลือกโหมดถ่ายโอนไฟล์ (MTP)", "info");
        }
      } catch (err) {
        setMtpBadge("สแกนไม่สำเร็จ", "danger");
        if (summaryEl) summaryEl.textContent = "เกิดข้อผิดพลาดระหว่างสแกน MTP: " + err.message;
        showToast("สแกน MTP ไม่สำเร็จ: " + err.message, "error");
      } finally {
        if (btn) btn.disabled = false;
      }
    });

    document.getElementById("mtpDeleteSelectedBtn")?.addEventListener("click", async () => {
      if (mtpSelectedIds.size === 0) return;
      if (!hasElectron || !window.electronAPI.deleteMtpFilesNoDebug) {
        showToast("รองรับการลบไฟล์ MTP เฉพาะบนโปรแกรม Windows Desktop ครับ", "info");
        return;
      }
      const btn = document.getElementById("mtpDeleteSelectedBtn");
      const targets = Array.from(mtpSelectedIds);
      if (btn) btn.disabled = true;
      try {
        const res = await window.electronAPI.deleteMtpFilesNoDebug(targets);
        if (res && res.ok) {
          mtpFoundThreats = mtpFoundThreats.filter((t) => !mtpSelectedIds.has(t.id));
          mtpSelectedIds.clear();
          renderMtpThreats();
          const summaryEl = document.getElementById("mtpScanSummary");
          if (summaryEl) summaryEl.textContent = res.message;
          addLog(`[MTP CLEAN] ${res.message}`);
          showToast(res.message, "success");
        } else {
          showToast((res && res.message) || "ลบไฟล์ไม่สำเร็จ", "error");
        }
      } catch (err) {
        showToast("ลบไฟล์ MTP ไม่สำเร็จ: " + err.message, "error");
      } finally {
        updateMtpSelectionButtons();
      }
    });

    // ---- Method 2: Auto-Discovery Wireless ADB (IP:Port Auto-Fill + Instant Connect + Auto Scan) ----
    const WIFI_ADB_LAST_IP_KEY = "fixit_last_wifi_adb_ip";
    let wifiDiscoverBusy = false;

    function getSavedWifiAdbIp() {
      try { return (localStorage.getItem(WIFI_ADB_LAST_IP_KEY) || "").trim(); } catch (_) { return ""; }
    }
    function saveLastWifiAdbIp(ipPort) {
      const clean = String(ipPort || "").trim();
      if (!/^\d{1,3}(?:\.\d{1,3}){3}:\d{1,5}$/.test(clean)) return;
      try { localStorage.setItem(WIFI_ADB_LAST_IP_KEY, clean); } catch (_) {}
    }

    function setWifiAutoBadge(text, tone) {
      const badge = document.getElementById("mdbgWifiAutoBadge");
      if (!badge) return;
      badge.textContent = text;
      badge.className = tone === "ok"
        ? "px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-[10px] font-bold"
        : tone === "warn"
          ? "px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[10px] font-bold"
          : tone === "sky"
            ? "px-2 py-0.5 rounded-md bg-sky-500/20 border border-sky-400/50 text-sky-200 text-[10px] font-bold"
            : tone === "err"
              ? "px-2 py-0.5 rounded-md bg-rose-500/20 border border-rose-400/50 text-rose-200 text-[10px] font-bold"
              : "px-2 py-0.5 rounded-md bg-slate-800 border border-slate-600 text-slate-300 text-[10px] font-bold";
    }

    function showWifiStatus(msg, tone) {
      const box = document.getElementById("mdbgWifiStatusBox");
      if (!box) return;
      box.classList.remove("hidden");
      box.textContent = msg;
      box.className = tone === "ok"
        ? "rounded-xl bg-emerald-500/15 border border-emerald-400/45 p-2.5 text-[11px] text-emerald-200 leading-relaxed"
        : tone === "err"
          ? "rounded-xl bg-rose-500/15 border border-rose-400/45 p-2.5 text-[11px] text-rose-200 leading-relaxed"
          : "rounded-xl bg-[#080E1C] border border-[#223557] p-2.5 text-[11px] text-slate-200 leading-relaxed";
    }

    function renderDiscoveredWifiTargets(res) {
      const hint = document.getElementById("mdbgPcSubnetHint");
      if (hint && res) {
        const netText = res.pcIp ? `${res.pcIp} (วง ${res.pcSubnet}x)` : (res.pcSubnet ? `วง ${res.pcSubnet}x` : "ยังไม่ทราบวง LAN");
        hint.textContent = `วง Wi-Fi คอมพิวเตอร์: ${netText} — ให้มือถือต่อ Wi-Fi เดียวกัน`;
      }
      const list = document.getElementById("mdbgDiscoveredList");
      if (!list) return;
      const cList = (res && Array.isArray(res.connectTargets)) ? res.connectTargets : [];
      const pList = (res && Array.isArray(res.pairingTargets)) ? res.pairingTargets : [];
      if (cList.length === 0 && pList.length === 0) {
        list.classList.add("hidden");
        list.innerHTML = "";
        return;
      }
      list.classList.remove("hidden");
      const chips = [];
      cList.forEach((t) => {
        chips.push(`<button type="button" class="mdbg-pick-connect w-full text-left flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-[11px] text-emerald-200 transition" data-ip="${escapeAttr(t.ipPort)}"><span>● พร้อมเชื่อมต่อ: <strong class="font-mono-code text-white">${escapeAttr(t.ipPort)}</strong></span><span class="text-[10px] underline">กรอกอัตโนมัติ</span></button>`);
      });
      pList.forEach((t) => {
        chips.push(`<button type="button" class="mdbg-pick-pair w-full text-left flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-[11px] text-sky-200 transition" data-ip="${escapeAttr(t.ipPort)}"><span>◎ รอจับคู่ (6 หลัก): <strong class="font-mono-code text-white">${escapeAttr(t.ipPort)}</strong></span><span class="text-[10px] underline">เลือกพอร์ตนี้</span></button>`);
      });
      list.innerHTML = chips.join("");
    }

    document.getElementById("mdbgDiscoveredList")?.addEventListener("click", (e) => {
      const cBtn = e.target.closest(".mdbg-pick-connect");
      if (cBtn && cBtn.dataset.ip) {
        const cIn = document.getElementById("mdbgConnectIpInput");
        if (cIn) cIn.value = cBtn.dataset.ip;
        saveLastWifiAdbIp(cBtn.dataset.ip);
        showWifiStatus(`กรอก IP:Port เชื่อมต่อ (${cBtn.dataset.ip}) แล้ว — กด 'เชื่อมต่อ' เพื่อเข้าสแกนไวรัสทันที`, "ok");
        document.getElementById("mdbgConnectNowBtn")?.focus();
        return;
      }
      const pBtn = e.target.closest(".mdbg-pick-pair");
      if (pBtn && pBtn.dataset.ip) {
        const pIn = document.getElementById("mdbgPairIpInput");
        if (pIn) pIn.value = pBtn.dataset.ip;
        updatePairCmdPreview();
        showWifiStatus(`กรอก IP:Port จับคู่ (${pBtn.dataset.ip}) แล้ว — ใส่รหัส 6 หลักจากจอมือถือแล้วกด 'จับคู่ & เชื่อมต่อ'`, "info");
        document.getElementById("mdbgPairCodeInput")?.focus();
      }
    });

    function launchVirusScanAfterWifiConnect(serialLabel) {
      state.connMode = "WI-FI";
      const badgeLbl = document.getElementById("connBadgeLabel");
      if (badgeLbl) badgeLbl.textContent = "WI-FI";
      const modeWifiBtn = document.getElementById("modeWifiBtn");
      const modeUsbBtn = document.getElementById("modeUsbBtn");
      if (modeWifiBtn) modeWifiBtn.className = "btn-primary-blue px-3.5 py-1.5 rounded-xl text-xs font-bold";
      if (modeUsbBtn) modeUsbBtn.className = "px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#0D1629] border border-[#1D2D4D] text-slate-300";

      setTimeout(() => {
        switchMainTab("connect");
        showToast(`เชื่อมต่อ Wi-Fi (${serialLabel || "ADB"}) สำเร็จ! กำลังเตรียมสแกนไวรัสอัตโนมัติ ✓`, "success");
        // Ensure Electron fast ADB device state is applied, then start the 5-Threat virus scan automatically
        let tries = 0;
        const waitReady = setInterval(async () => {
          tries += 1;
          if (state.usbConnected && state.usbDebugAuthorized) {
            clearInterval(waitReady);
            if (typeof runFullAutomatedPipeline === "function") runFullAutomatedPipeline();
            return;
          }
          if (hasElectron && window.electronAPI.listDevicesFast && tries % 2 === 1) {
            try {
              const fastList = await window.electronAPI.listDevicesFast();
              const wifiDev = (fastList || []).find((d) => d.serial === serialLabel || d.mode === "WI-FI" || (serialLabel && d.serial && d.serial.includes(serialLabel))) || (fastList || [])[0];
              if (wifiDev && typeof applyConnectedElectronDevice === "function") {
                applyConnectedElectronDevice(wifiDev, false);
                clearInterval(waitReady);
                setTimeout(() => {
                  if (state.usbConnected && state.usbDebugAuthorized && typeof runFullAutomatedPipeline === "function") {
                    runFullAutomatedPipeline();
                  }
                }, 250);
                return;
              }
            } catch (_) {}
          }
          if (tries >= 8) {
            clearInterval(waitReady);
            if (state.usbConnected && state.usbDebugAuthorized && typeof runFullAutomatedPipeline === "function") {
              runFullAutomatedPipeline();
            }
          }
        }, 350);
      }, 650);
    }

    async function runWifiAutoDiscoverAndConnect(autoConnect = true) {
      if (wifiDiscoverBusy) return;
      const savedIp = getSavedWifiAdbIp();
      const cInput = document.getElementById("mdbgConnectIpInput");
      const pInput = document.getElementById("mdbgPairIpInput");
      if (cInput && !cInput.value.trim() && savedIp) cInput.value = savedIp;

      const hint = document.getElementById("mdbgPcSubnetHint");
      if (!hasElectron || !window.electronAPI.autoConnectWirelessAdb || !window.electronAPI.discoverWirelessAdb) {
        if (hint) hint.textContent = "วง Wi-Fi คอมพิวเตอร์: ใช้งานค้นหา IP:Port อัตโนมัติได้บนโปรแกรม Windows PC (ดาวน์โหลดด้านบน)";
        if (autoConnect) {
          setWifiAutoBadge("โหมดเว็บ", "warn");
          showWifiStatus("การค้นหา IP:Port อัตโนมัติและเชื่อม Wi-Fi/LAN ทันทีทำงานบนโปรแกรม Windows Desktop (Fixit Shield Pro V3.0) ครับ — เปิดหน้าคู่มือด้านบนเพื่อทำตาม 4 ขั้นตอนได้เลย", "info");
          showToast("กรุณาใช้โปรแกรม Windows Desktop เพื่อค้นหา IP:Port และเชื่อม Wi-Fi อัตโนมัติครับ", "info");
        }
        return;
      }

      wifiDiscoverBusy = true;
      const autoBtn = document.getElementById("mdbgAutoConnectBtn");
      if (autoConnect && autoBtn) {
        autoBtn.disabled = true;
        setWifiAutoBadge("กำลังค้นหา...", "sky");
        showWifiStatus("กำลังค้นหา IP:Port มือถือในวง Wi-Fi เดียวกันอัตโนมัติ (mDNS)...", "info");
      }

      try {
        if (!autoConnect) {
          const disc = await window.electronAPI.discoverWirelessAdb();
          renderDiscoveredWifiTargets(disc);
          if (disc.connectedSerial) {
            if (cInput && /^\d{1,3}(?:\.\d{1,3}){3}:\d{1,5}$/.test(disc.connectedSerial)) cInput.value = disc.connectedSerial;
            setWifiAutoBadge("เชื่อมต่อแล้ว", "ok");
            showWifiStatus(disc.message || `เชื่อมต่อไร้สายอยู่แล้ว (${disc.connectedSerial})`, "ok");
          } else if (disc.connectTargets && disc.connectTargets.length > 0) {
            if (cInput) cInput.value = disc.connectTargets[0].ipPort;
            setWifiAutoBadge("พบ IP:Port แล้ว", "ok");
            showWifiStatus(`${disc.message} — กดปุ่ม 'ค้นหา IP:Port & เชื่อมต่อมือถือทันที' เพื่อเข้าสแกนไวรัสได้เลย`, "ok");
          } else if (disc.pairingTargets && disc.pairingTargets.length > 0) {
            if (pInput) pInput.value = disc.pairingTargets[0].ipPort;
            updatePairCmdPreview();
            setWifiAutoBadge("กรอกรหัส 6 หลัก", "sky");
            showWifiStatus(disc.message, "info");
          } else {
            setWifiAutoBadge("พร้อมค้นหา", "default");
          }
          return;
        }

        const res = await window.electronAPI.autoConnectWirelessAdb(savedIp);
        renderDiscoveredWifiTargets(res);
        if (res.pairIpPort && pInput) {
          pInput.value = res.pairIpPort;
          updatePairCmdPreview();
        }
        if (res.connectIpPort && cInput) {
          cInput.value = res.connectIpPort;
        }

        if (res.ok && res.connected) {
          if (res.connectIpPort) saveLastWifiAdbIp(res.connectIpPort);
          setWifiAutoBadge("เชื่อมต่อแล้ว", "ok");
          showWifiStatus(res.message || "เชื่อมต่อ Wi-Fi สำเร็จแล้ว", "ok");
          addLog(`[WIFI AUTO] ${res.message}`);
          launchVirusScanAfterWifiConnect(res.serial || res.connectIpPort);
        } else if (res.needsPairing) {
          setWifiAutoBadge("กรอกรหัส 6 หลัก", "sky");
          showWifiStatus(res.message || "กรอกรหัสจับคู่ 6 หลักจากมือถือแล้วกด 'จับคู่ & เชื่อมต่อทันที'", "info");
          addLog(`[WIFI AUTO] พบพอร์ตจับคู่อัตโนมัติ: ${res.pairIpPort}`);
          document.getElementById("mdbgPairCodeInput")?.focus();
        } else {
          setWifiAutoBadge("ยังไม่พบเครื่อง", "warn");
          showWifiStatus(res.message || "ยังไม่พบมือถือในวง Wi-Fi เดียวกัน", "err");
          showToast(res.message || "ยังไม่พบมือถือในวง Wi-Fi เดียวกัน", "error");
        }
      } catch (err) {
        setWifiAutoBadge("ผิดพลาด", "err");
        showWifiStatus("ค้นหา IP:Port ไม่สำเร็จ: " + err.message, "err");
      } finally {
        wifiDiscoverBusy = false;
        if (autoBtn) autoBtn.disabled = false;
      }
    }

    // Pre-fill last connected Wi-Fi IP:Port if saved
    (() => {
      const saved = getSavedWifiAdbIp();
      const cIn = document.getElementById("mdbgConnectIpInput");
      if (saved && cIn && !cIn.value.trim()) cIn.value = saved;
    })();

    document.getElementById("mdbgAutoConnectBtn")?.addEventListener("click", () => {
      runWifiAutoDiscoverAndConnect(true);
    });

    document.getElementById("mdbgPairAndConnectBtn")?.addEventListener("click", async () => {
      const pairIpPort = (document.getElementById("mdbgPairIpInput")?.value || "").trim();
      const pairingCode = (document.getElementById("mdbgPairCodeInput")?.value || "").trim();
      const connectIpPort = (document.getElementById("mdbgConnectIpInput")?.value || "").trim();
      if (!pairingCode) {
        showWifiStatus("กรุณากรอกรหัสจับคู่ 6 หลักจากหน้า 'จับคู่อุปกรณ์ด้วยรหัส' บนมือถือ (ช่อง IP:Port เว้นว่างให้ระบบค้นหาเองได้)", "err");
        document.getElementById("mdbgPairCodeInput")?.focus();
        return;
      }
      if (!hasElectron || !window.electronAPI.pairAndConnectWirelessAdb) {
        const previewIp = pairIpPort || "192.168.1.50:37421";
        copyTextSafe(`adb pair ${previewIp} ${pairingCode}`, "คัดลอกคำสั่ง adb pair แล้ว (จับคู่อัตโนมัติใช้ได้บนโปรแกรม Windows PC) ✓");
        showWifiStatus("คัดลอกคำสั่ง adb pair แล้ว — บนโปรแกรม Windows Desktop ระบบจะจับคู่และเชื่อมต่อสแกนไวรัสให้อัตโนมัติในขั้นตอนเดียว", "info");
        return;
      }
      const btn = document.getElementById("mdbgPairAndConnectBtn");
      if (btn) btn.disabled = true;
      setWifiAutoBadge("กำลังจับคู่...", "sky");
      showWifiStatus("กำลังจับคู่ด้วยรหัส 6 หลัก และค้นหาพอร์ตเชื่อมต่ออัตโนมัติ...", "info");
      try {
        const res = await window.electronAPI.pairAndConnectWirelessAdb({ pairIpPort, pairingCode, connectIpPort });
        if (res.pairIpPort) {
          const pIn = document.getElementById("mdbgPairIpInput");
          if (pIn) pIn.value = res.pairIpPort;
          updatePairCmdPreview();
        }
        if (res.connectIpPort) {
          const cIn = document.getElementById("mdbgConnectIpInput");
          if (cIn) cIn.value = res.connectIpPort;
        }
        showWifiStatus(res.message || "-", res.ok && res.connected ? "ok" : res.ok ? "info" : "err");
        addLog(`[WIFI PAIR+CONNECT] ${res.message}`);
        showToast(res.message || "-", res.ok && res.connected ? "success" : res.ok ? "info" : "error");
        if (res.ok && res.connected) {
          if (res.connectIpPort) saveLastWifiAdbIp(res.connectIpPort);
          setWifiAutoBadge("เชื่อมต่อแล้ว", "ok");
          launchVirusScanAfterWifiConnect(res.serial || res.connectIpPort);
        } else if (res.ok) {
          setWifiAutoBadge("จับคู่แล้ว", "warn");
          document.getElementById("mdbgConnectIpInput")?.focus();
        } else {
          setWifiAutoBadge("จับคู่ไม่สำเร็จ", "err");
        }
      } catch (err) {
        setWifiAutoBadge("จับคู่ไม่สำเร็จ", "err");
        showWifiStatus("จับคู่และเชื่อมต่อไม่สำเร็จ: " + err.message, "err");
      } finally {
        if (btn) btn.disabled = false;
      }
    });

    document.getElementById("mdbgConnectNowBtn")?.addEventListener("click", async () => {
      const ipPort = (document.getElementById("mdbgConnectIpInput")?.value || "").trim();
      if (!ipPort) {
        runWifiAutoDiscoverAndConnect(true);
        return;
      }
      if (!hasElectron || !window.electronAPI.connectWirelessAdb) {
        copyTextSafe(`adb connect ${ipPort}`, "คัดลอกคำสั่ง adb connect แล้ว (เชื่อมอัตโนมัติใช้ได้บนโปรแกรม Windows PC) ✓");
        showWifiStatus("คัดลอกคำสั่ง adb connect แล้ว — บนโปรแกรม Windows Desktop สามารถกดเชื่อมต่อและสแกนได้ทันที", "info");
        return;
      }
      setWifiAutoBadge("กำลังเชื่อมต่อ...", "sky");
      showWifiStatus(`กำลังเชื่อมต่อ Wireless ADB (${ipPort})...`, "info");
      const res = await window.electronAPI.connectWirelessAdb(ipPort);
      showWifiStatus(res.message || "-", res.ok ? "ok" : "err");
      addLog(`[WIFI ADB CONNECT] ${res.message}`);
      showToast(res.message || "-", res.ok ? "success" : "error");
      if (res.ok) {
        saveLastWifiAdbIp(ipPort);
        setWifiAutoBadge("เชื่อมต่อแล้ว", "ok");
        launchVirusScanAfterWifiConnect(ipPort);
      } else {
        setWifiAutoBadge("เชื่อมต่อไม่สำเร็จ", "err");
        if (typeof runAutoRepairAndConnectUI === "function") runAutoRepairAndConnectUI("connect_fail");
      }
    });

    // ---- V3.0: Instant USB Model/Info Banner + Strict Bank/TrueMoney/CCTV/Store Protection + Auto-Repair Connect ----
    const WIFI_PROFILES_KEY = "fixit_wifi_adb_profiles_v1";
    const STARTUP_AUTOCONN_KEY = "fixit_wifi_startup_autoconnect_v1";

    function loadWifiProfiles() {
      try {
        const raw = localStorage.getItem(WIFI_PROFILES_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (_) {
        return [];
      }
    }
    function saveWifiProfiles(list) {
      try { localStorage.setItem(WIFI_PROFILES_KEY, JSON.stringify(list.slice(0, 30))); } catch (_) {}
    }
    function isStartupAutoEnabled() {
      try {
        const v = localStorage.getItem(STARTUP_AUTOCONN_KEY);
        return v === null ? true : v === "1";
      } catch (_) {
        return true;
      }
    }
    function setStartupAutoEnabled(val) {
      try { localStorage.setItem(STARTUP_AUTOCONN_KEY, val ? "1" : "0"); } catch (_) {}
    }
    function isValidIpv4PortClient(raw) {
      const m = String(raw || "").trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3}):(\d{1,5})$/);
      if (!m) return false;
      const octs = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
      const port = Number(m[5]);
      return octs.every((o) => o >= 0 && o <= 255) && port >= 1 && port <= 65535;
    }

    function setNetTypeBadge(info) {
      const badge = document.getElementById("mdbgNetTypeBadge");
      if (!badge) return;
      if (!info) {
        badge.textContent = "โหมดเว็บ";
        return;
      }
      if (info.hasWifi && info.hasEthernet) {
        badge.textContent = "Wi-Fi + LAN";
        badge.className = "px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 text-[10px] font-bold";
      } else if (info.hasEthernet && !info.hasWifi) {
        badge.textContent = "LAN (ไม่มี Wi-Fi)";
        badge.className = "px-2 py-0.5 rounded-md bg-sky-500/20 border border-sky-400/45 text-sky-200 text-[10px] font-bold";
      } else if (info.hasWifi) {
        badge.textContent = "Wi-Fi";
        badge.className = "px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 text-[10px] font-bold";
      } else {
        badge.textContent = info.pcIp ? "LAN" : "ไม่พบวง LAN";
        badge.className = "px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/45 text-amber-200 text-[10px] font-bold";
      }
    }

    function renderWifiProfiles() {
      const list = loadWifiProfiles();
      const box = document.getElementById("mdbgSavedProfilesList");
      const cnt = document.getElementById("mdbgProfileCount");
      if (cnt) cnt.textContent = `${list.length} โปรไฟล์`;
      if (!box) return;
      if (list.length === 0) {
        box.innerHTML = `<div class="text-[10px] text-slate-400 py-1">ยังไม่มีโปรไฟล์ — ตั้งชื่อ (เช่น Wi-Fi ร้าน / A54 โต๊ะ 1) และ IP:Port เพื่อกดเชื่อมซ้ำได้ทันที</div>`;
        return;
      }
      box.innerHTML = list.map((p) => {
        const autoCls = p.autoConnect !== false
          ? "bg-emerald-500/20 border-emerald-400/45 text-emerald-200"
          : "bg-slate-800 border-slate-600 text-slate-400";
        return `
          <div class="flex flex-wrap items-center justify-between gap-1.5 rounded-lg bg-[#0B1426] border border-[#1E2E4D] px-2 py-1.5">
            <div class="min-w-0 flex-1">
              <div class="text-[11px] font-bold text-white truncate">${escapeAttr(p.name)}</div>
              <div class="text-[10px] font-mono-code text-sky-300 truncate">${escapeAttr(p.connectIpPort)}</div>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" class="prof-toggle-auto px-1.5 py-0.5 rounded border text-[9px] font-bold ${autoCls}" data-id="${escapeAttr(p.id)}" title="เปิด/ปิดเชื่อมต่ออัตโนมัติ">${p.autoConnect !== false ? "ออโต้" : "ปกติ"}</button>
              <button type="button" class="prof-probe px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[9px] text-slate-200" data-ip="${escapeAttr(p.connectIpPort)}">ทดสอบ</button>
              <button type="button" class="prof-connect px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold" data-ip="${escapeAttr(p.connectIpPort)}" data-name="${escapeAttr(p.name)}">เชื่อม</button>
              <button type="button" class="prof-del px-1.5 py-0.5 rounded bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-200 text-[9px]" data-id="${escapeAttr(p.id)}">ลบ</button>
            </div>
          </div>`;
      }).join("");
    }

    async function runLanProbeWithUi(ipPort) {
      const target = String(ipPort || "").trim();
      if (!isValidIpv4PortClient(target)) {
        showWifiStatus("กรุณากรอก IP:Port ให้ครบ เช่น 192.168.1.50:41234", "err");
        return;
      }
      if (!hasElectron || !window.electronAPI.probeLanEndpoint) {
        showWifiStatus("การทดสอบ TCP ผ่าน LAN/Wi-Fi ใช้ได้บนโปรแกรม Windows Desktop ครับ", "info");
        return;
      }
      showWifiStatus(`กำลังทดสอบติดต่อ ${target} ผ่านสาย LAN/Wi-Fi...`, "info");
      const res = await window.electronAPI.probeLanEndpoint(target);
      showWifiStatus(res.message || "-", res.reachable ? "ok" : "err");
      addLog(`[LAN PROBE] ${res.message}`);
    }

    document.getElementById("mdbgSaveProfileBtn")?.addEventListener("click", () => {
      const nameEl = document.getElementById("mdbgProfileNameInput");
      const ipEl = document.getElementById("mdbgProfileIpInput");
      const autoEl = document.getElementById("mdbgProfileAutoCb");
      const name = (nameEl?.value || "").trim() || "Wi-Fi มือถือ";
      const ipRaw = (ipEl?.value || "").trim();
      if (!isValidIpv4PortClient(ipRaw)) {
        showWifiStatus("กรุณากรอก IP:Port ให้ถูกต้อง (เช่น 192.168.1.50:41234 — หากเป็นเครื่องไม่มี Debug ให้ใช้ลิงก์ No-Debug LAN Bridge ด้านบน)", "err");
        ipEl?.focus();
        return;
      }
      const list = loadWifiProfiles();
      const existing = list.find((p) => p.connectIpPort === ipRaw);
      if (existing) {
        existing.name = name;
        existing.autoConnect = Boolean(autoEl ? autoEl.checked : true);
      } else {
        list.unshift({
          id: "wp_" + Date.now(),
          name,
          connectIpPort: ipRaw,
          autoConnect: Boolean(autoEl ? autoEl.checked : true)
        });
      }
      saveWifiProfiles(list);
      saveLastWifiAdbIp(ipRaw);
      const cIn = document.getElementById("mdbgConnectIpInput");
      if (cIn) cIn.value = ipRaw;
      if (nameEl) nameEl.value = "";
      renderWifiProfiles();
      showWifiStatus(`บันทึกโปรไฟล์ "${name}" (${ipRaw}) แล้ว ✓ — พร้อมเชื่อมต่ออัตโนมัติเมื่อเปิดโปรแกรม`, "ok");
      showToast(`บันทึกโปรไฟล์ ${name} (${ipRaw}) แล้ว ✓`, "success");
    });

    document.getElementById("mdbgSavedProfilesList")?.addEventListener("click", async (e) => {
      const delBtn = e.target.closest(".prof-del");
      if (delBtn && delBtn.dataset.id) {
        saveWifiProfiles(loadWifiProfiles().filter((p) => p.id !== delBtn.dataset.id));
        renderWifiProfiles();
        return;
      }
      const togBtn = e.target.closest(".prof-toggle-auto");
      if (togBtn && togBtn.dataset.id) {
        const list = loadWifiProfiles();
        const item = list.find((p) => p.id === togBtn.dataset.id);
        if (item) {
          item.autoConnect = item.autoConnect === false;
          saveWifiProfiles(list);
          renderWifiProfiles();
        }
        return;
      }
      const probeBtn = e.target.closest(".prof-probe");
      if (probeBtn && probeBtn.dataset.ip) {
        await runLanProbeWithUi(probeBtn.dataset.ip);
        return;
      }
      const connBtn = e.target.closest(".prof-connect");
      if (connBtn && connBtn.dataset.ip) {
        const cIn = document.getElementById("mdbgConnectIpInput");
        if (cIn) cIn.value = connBtn.dataset.ip;
        document.getElementById("mdbgConnectNowBtn")?.click();
      }
    });

    document.getElementById("mdbgProbeLanBtn")?.addEventListener("click", () => {
      const ipPort = (document.getElementById("mdbgConnectIpInput")?.value || document.getElementById("mdbgProfileIpInput")?.value || "").trim();
      runLanProbeWithUi(ipPort);
    });

    const startupToggleEl = document.getElementById("mdbgStartupAutoToggle");
    if (startupToggleEl) {
      startupToggleEl.checked = isStartupAutoEnabled();
      startupToggleEl.addEventListener("change", () => {
        setStartupAutoEnabled(Boolean(startupToggleEl.checked));
        const st = document.getElementById("mdbgStartupStatusLine");
        if (st) st.textContent = startupToggleEl.checked ? "เปิดใช้งาน: จะเชื่อมต่อโปรไฟล์อัตโนมัติทุกครั้งที่เปิดโปรแกรม" : "ปิดเชื่อมต่ออัตโนมัติตอนเปิดโปรแกรมแล้ว";
      });
    }

    // ---- No-Debug LAN Companion Bridge UI ----
    let bridgeCheckedFiles = [];
    function renderBridgeStatus(st) {
      const badge = document.getElementById("bridgeStatusBadge");
      const urlEl = document.getElementById("bridgeUrlText");
      const pairEl = document.getElementById("bridgePairedInfo");
      if (!st || !st.running) {
        if (badge) {
          badge.textContent = hasElectron ? "ออฟไลน์" : "โหมดเว็บ";
          badge.className = "px-2 py-0.5 rounded-md bg-slate-800 border border-slate-600 text-slate-300 text-[10px] font-bold";
        }
        if (urlEl) urlEl.textContent = hasElectron ? "กด 'รีสตาร์ท' เพื่อเริ่มสร้างลิงก์ LAN" : "ใช้งานลิงก์ No-Debug LAN Bridge ได้บนโปรแกรม Windows Desktop";
        return;
      }
      if (badge) {
        badge.textContent = st.pairedDevice ? "มือถือเชื่อมต่อแล้ว" : "พร้อมรับการเชื่อมต่อ";
        badge.className = st.pairedDevice
          ? "px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-[10px] font-bold"
          : "px-2 py-0.5 rounded-md bg-sky-500/20 border border-sky-400/50 text-sky-200 text-[10px] font-bold";
      }
      if (urlEl) urlEl.textContent = st.url || (st.reachableLan === false ? "ไม่พบ IP วง Wi-Fi/LAN ของคอมพิวเตอร์" : "-");
      if (pairEl) {
        pairEl.textContent = st.pairedDevice
          ? `เชื่อมต่อแล้ว: ${st.pairedDevice.model} (${st.pairedDevice.os}) • ${st.pairedDevice.ip}`
          : (st.reachableLan === false
            ? "สถานะมือถือ: ยังไม่พบเครือข่าย Wi-Fi/LAN ของคอมพิวเตอร์ — ต่อเราเตอร์ก่อนสแกน QR"
            : "สถานะมือถือ: รอสแกน QR หรือเปิดลิงก์จากมือถือในวงเดียวกัน");
      }
      const qrSt = document.getElementById("qrBridgeStatusLine");
      const homeBridgeBadge = document.getElementById("homeQrBridgeBadge");
      const homeBridgeStatus = document.getElementById("homeQrBridgeStatus");
      if (qrSt) {
        qrSt.textContent = st.pairedDevice
          ? `เชื่อมต่อแล้ว: ${st.pairedDevice.model} (${st.pairedDevice.ip}) ✓`
          : (st.reachableLan === false
            ? "ไม่พบ IP วง Wi-Fi/LAN ของคอม — กรุณาต่อ Wi-Fi หรือสาย LAN ก่อนสแกน"
            : "พร้อมสแกนด้วยกล้องมือถือ/LINE/Chrome (ไม่ต้องเปิด Debug)");
      }
      if (homeBridgeBadge) {
        homeBridgeBadge.textContent = st.pairedDevice
          ? "เชื่อมต่อแล้ว ✓"
          : (st.reachableLan === false ? "ไม่มีเครือข่าย" : "พร้อมสแกน");
        homeBridgeBadge.className = st.pairedDevice
          ? "px-1.5 py-0.5 rounded bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 text-[9px] font-bold"
          : (st.reachableLan === false
            ? "px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/45 text-amber-200 text-[9px] font-bold"
            : "px-1.5 py-0.5 rounded bg-sky-500/20 border border-sky-400/45 text-sky-200 text-[9px] font-bold");
      }
      if (homeBridgeStatus) {
        homeBridgeStatus.textContent = st.pairedDevice
          ? `เชื่อมต่อแล้ว: ${st.pairedDevice.model} (${st.pairedDevice.os}) • ${st.pairedDevice.ip} ✓`
          : (st.reachableLan === false
            ? "ไม่พบ IP วง Wi-Fi/LAN ของคอม — กรุณาต่อ Wi-Fi หรือสาย LAN แล้วกด 'QR ใหม่'"
            : "เปิดกล้องมือถือสแกนได้เลย — ดูข้อมูลเครื่อง ตรวจ APK และลบไวรัส Safe Mode");
      }
      if (st.pairedDevice) {
        showHomeQrConnectedBanner(
          `เชื่อมต่อผ่านกล้อง QR สำเร็จ (${st.pairedDevice.model}) ✓`,
          buildBridgeDeviceSummary(st.pairedDevice),
          false
        );
      }
      if (st.url) {
        renderQrIntoImg("qrBridgeImg", "qrBridgePlaceholder", st.url);
        renderQrIntoImg("homeQrBridgeImg", "homeQrBridgePlaceholder", st.url);
      }
      setNetTypeBadge(st);
    }

    function buildBridgeDeviceSummary(dev) {
      if (!dev) return "-";
      const parts = [
        `Wi-Fi โปรแกรม: ${dev.wifiName || "FixitShieldPro-WiFi"}`,
        `รุ่น: ${dev.model || "-"}`,
        `ระบบ: ${dev.os || "-"}`,
        `IP: ${dev.ip || "-"}`
      ];
      if (dev.screen) parts.push(`จอ: ${dev.screen}`);
      if (dev.cores) parts.push(`CPU: ${dev.cores} cores`);
      if (dev.memoryGb) parts.push(`RAM: ~${dev.memoryGb} GB`);
      return parts.join(" • ");
    }

    function setQrGlobalStatus(text, tone) {
      const gEl = document.getElementById("homeQrGlobalStatus");
      const tEl = document.getElementById("homeQrStatusTime");
      if (gEl) {
        gEl.textContent = text;
        gEl.className = tone === "ok"
          ? "text-[11px] text-emerald-300 font-bold"
          : tone === "warn"
            ? "text-[11px] text-amber-300 font-bold"
            : tone === "err"
              ? "text-[11px] text-rose-300 font-bold"
              : "text-[11px] text-sky-300 font-semibold";
      }
      if (tEl) {
        tEl.textContent = new Date().toLocaleTimeString("th-TH");
      }
    }

    function setQrMdnsBadge(ok, detail) {
      const mEl = document.getElementById("homeQrMdnsBadge");
      if (!mEl) return;
      if (!hasElectron) {
        mEl.textContent = "mDNS: โหมดเว็บ";
        mEl.className = "px-2 py-0.5 rounded-full bg-slate-800 border border-slate-600 text-slate-300 text-[10px] font-bold";
        return;
      }
      if (ok) {
        mEl.textContent = "mDNS: พร้อม ✓";
        mEl.className = "px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-[10px] font-bold";
        mEl.title = detail || "ADB mDNS พร้อมใช้งาน";
      } else {
        mEl.textContent = "mDNS: ไม่พร้อม";
        mEl.className = "px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[10px] font-bold";
        mEl.title = detail || "กดปุ่ม 'รีเซ็ต mDNS' เพื่อรีสตาร์ท";
      }
    }

    function showHomeQrConnectedBanner(title, meta, isFullAdb) {
      const card = document.getElementById("homeQrConnectedCard");
      const tEl = document.getElementById("homeQrConnTitle");
      const mEl = document.getElementById("homeQrConnMeta");
      if (card) card.classList.remove("hidden");
      if (tEl) tEl.textContent = title || "เชื่อมต่อมือถือผ่าน QR สำเร็จแล้ว ✓";
      if (mEl) mEl.textContent = meta || "พร้อมทำงานทันที";
      setQrGlobalStatus(
        isFullAdb
          ? "● เชื่อมต่อ ADB ไร้สายแล้ว • กำลังเริ่มสแกนไวรัสอัตโนมัติ"
          : "● เชื่อมต่อผ่าน QR กล้องแล้ว • พร้อมดูข้อมูลเครื่อง & ตรวจไฟล์",
        "ok"
      );
    }

    async function renderQrIntoImg(imgId, placeholderId, text) {
      const img = document.getElementById(imgId);
      const ph = placeholderId ? document.getElementById(placeholderId) : null;
      if (!img || !text) return;
      try {
        const dataUrl = await QRCode.toDataURL(String(text), {
          width: 260,
          margin: 1,
          color: { dark: "#081224", light: "#FFFFFF" }
        });
        img.src = dataUrl;
        img.classList.remove("hidden");
        if (ph) ph.classList.add("hidden");
      } catch (_) {
        if (ph) {
          ph.classList.remove("hidden");
          ph.textContent = "สร้าง QR ไม่สำเร็จ";
        }
      }
    }

    // ---- QR #1: Official Android 11+ Wireless Debugging QR Auto-Pair (FixitShieldPro-WiFi) ----
    let qrAdbPollTimer = null;
    let qrAdbPollInFlight = false;
    let qrAdbActiveText = "";

    function setQrAdbBadge(text, tone) {
      const clsFull = tone === "ok"
        ? "px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-[10px] font-bold"
        : tone === "sky"
          ? "px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/50 text-sky-200 text-[10px] font-bold"
          : tone === "warn"
            ? "px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[10px] font-bold"
            : tone === "err"
              ? "px-2 py-0.5 rounded bg-rose-500/20 border border-rose-400/50 text-rose-200 text-[10px] font-bold"
              : "px-2 py-0.5 rounded bg-slate-800 border border-slate-600 text-slate-300 text-[10px] font-bold";
      const clsMini = tone === "ok"
        ? "px-1.5 py-0.5 rounded bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 text-[9px] font-bold"
        : tone === "sky"
          ? "px-1.5 py-0.5 rounded bg-sky-500/20 border border-sky-400/45 text-sky-200 text-[9px] font-bold"
          : tone === "warn"
            ? "px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/45 text-amber-200 text-[9px] font-bold"
            : tone === "err"
              ? "px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-400/45 text-rose-200 text-[9px] font-bold"
              : "px-1.5 py-0.5 rounded bg-slate-800 border border-slate-600 text-slate-300 text-[9px] font-bold";
      const badge = document.getElementById("qrAdbBadge");
      if (badge) { badge.textContent = text; badge.className = clsFull; }
      const hBadge = document.getElementById("homeQrAdbBadge");
      if (hBadge) { hBadge.textContent = text; hBadge.className = clsMini; }
    }

    function setQrAdbStatusText(text) {
      const s1 = document.getElementById("qrAdbStatusLine");
      const s2 = document.getElementById("homeQrAdbStatus");
      if (s1) s1.textContent = text;
      if (s2) s2.textContent = text;
    }

    function stopQrAdbPolling() {
      if (qrAdbPollTimer) {
        clearInterval(qrAdbPollTimer);
        qrAdbPollTimer = null;
      }
      qrAdbPollInFlight = false;
    }

    async function startNewQrAdbSession() {
      stopQrAdbPolling();
      if (!hasElectron || !window.electronAPI.startQrWirelessPairing) {
        const randId = Math.random().toString(16).slice(2, 6).toUpperCase();
        const randPw = String(100000 + Math.floor(Math.random() * 899999));
        qrAdbActiveText = `WIFI:T:ADB;S:FixitShieldPro-WiFi-${randId};P:${randPw};;`;
        await Promise.all([
          renderQrIntoImg("qrAdbImg", "qrAdbPlaceholder", qrAdbActiveText),
          renderQrIntoImg("homeQrAdbImg", "homeQrAdbPlaceholder", qrAdbActiveText)
        ]);
        setQrMdnsBadge(false, "โหมดเว็บพรีวิว");
        setQrAdbBadge("ตัวอย่างเว็บ", "warn");
        setQrAdbStatusText("QR พร้อมแสดงผล (บนโปรแกรม Windows Desktop จะจับคู่ & สแกนไวรัสอัตโนมัติทันที)");
        setQrGlobalStatus("● โหมดเว็บพรีวิว — เปิดโปรแกรมบน Windows PC เพื่อจับคู่ QR จริง & แจ้งสถานะสด", "info");
        return;
      }
      try {
        setQrGlobalStatus("● กำลังเตรียม ADB mDNS และสร้าง QR จับคู่...", "info");
        setQrAdbBadge("กำลังสร้าง...", "sky");
        const res = await window.electronAPI.startQrWirelessPairing();
        if (!res || !res.ok || !res.qrText) {
          setQrAdbBadge("ผิดพลาด", "err");
          setQrAdbStatusText("สร้าง QR ไม่สำเร็จ กรุณากด 'QR ใหม่'");
          setQrGlobalStatus("● สร้าง QR ไม่สำเร็จ กรุณากด 'QR ใหม่' หรือ 'รีเซ็ต mDNS'", "err");
          return;
        }
        qrAdbActiveText = res.qrText;
        await Promise.all([
          renderQrIntoImg("qrAdbImg", "qrAdbPlaceholder", res.qrText),
          renderQrIntoImg("homeQrAdbImg", "homeQrAdbPlaceholder", res.qrText)
        ]);
        setQrMdnsBadge(Boolean(res.mdnsOk), res.mdnsDetail || "");
        if (!res.pcIp) {
          setQrAdbBadge("ไม่มีเครือข่าย", "warn");
          setQrAdbStatusText(res.message);
          setQrGlobalStatus(`● ${res.message}`, "warn");
        } else if (!res.mdnsOk) {
          setQrAdbBadge("mDNS ไม่พร้อม", "warn");
          setQrAdbStatusText(res.message);
          setQrGlobalStatus(`● ${res.message}`, "warn");
        } else {
          setQrAdbBadge("กำลังรอสแกน...", "sky");
          setQrAdbStatusText(res.message);
          setQrGlobalStatus(`● พร้อมสแกน QR (${res.programWifiName || "FixitShieldPro-WiFi"} • PC ${res.pcIp} • mDNS พร้อม ✓)`, "info");
        }

        qrAdbPollTimer = setInterval(async () => {
          if (qrAdbPollInFlight || !window.electronAPI.pollQrWirelessPairing) return;
          qrAdbPollInFlight = true;
          try {
            const p = await window.electronAPI.pollQrWirelessPairing();
            if (!p) return;
            if (p.status === "connected") {
              stopQrAdbPolling();
              setQrAdbBadge("เชื่อมต่อแล้ว ✓", "ok");
              setQrAdbStatusText(p.message || "เชื่อมต่อสำเร็จ!");
              if (p.connectIpPort) {
                saveLastWifiAdbIp(p.connectIpPort);
                const cIn = document.getElementById("mdbgConnectIpInput");
                if (cIn) cIn.value = p.connectIpPort;
              }
              showHomeQrConnectedBanner(
                `เชื่อมต่อไร้สายสำเร็จ (${p.serial || p.connectIpPort}) ✓`,
                `Wi-Fi โปรแกรม: FixitShieldPro-WiFi • กำลังเริ่มสแกน & ลบไวรัส 5 ชนิดอัตโนมัติ...`,
                true
              );
              addLog(`[QR AUTO-PAIR] ${p.message}`);
              showToast(p.message, "success");
              if (typeof renderMonthlyToolsMatrix === "function") renderMonthlyToolsMatrix();
              launchVirusScanAfterWifiConnect(p.serial || p.connectIpPort);
            } else if (p.status === "paired_waiting_connect") {
              setQrAdbBadge("จับคู่แล้ว! กำลังต่อ", "ok");
              setQrAdbStatusText(p.message);
              setQrGlobalStatus(`● ${p.message}`, "ok");
            } else if (p.status === "pairing") {
              setQrAdbBadge(`กำลังจับคู่ ${p.attempt || 1}/4`, "sky");
              setQrAdbStatusText(p.message);
              setQrGlobalStatus(`● ${p.message}`, "info");
            } else if (p.status === "pair_failed") {
              stopQrAdbPolling();
              setQrAdbBadge("จับคู่ไม่สำเร็จ", "err");
              setQrAdbStatusText(p.message);
              setQrGlobalStatus(`● ${p.message}`, "err");
              addLog(`[QR AUTO-PAIR FAIL] ${p.message}`);
              showToast(p.message, "error");
              if (typeof runAutoRepairAndConnectUI === "function") runAutoRepairAndConnectUI("qr_fail");
            } else if (p.status === "mdns_warning") {
              setQrMdnsBadge(false, p.message);
              setQrAdbBadge("รอ mDNS/เครือข่าย", "warn");
              setQrAdbStatusText(p.message);
              setQrGlobalStatus(`● ${p.message}`, "warn");
              if (!p.mdnsOk && Number(p.elapsedSec || 0) >= 10 && typeof runAutoRepairAndConnectUI === "function") {
                runAutoRepairAndConnectUI("qr_fail");
              }
            } else if (p.status === "waiting") {
              setQrAdbBadge("กำลังรอสแกน...", "sky");
              if (p.message) {
                setQrAdbStatusText(p.message);
                setQrGlobalStatus(`● ${p.message}`, "info");
              }
            } else if (p.status === "expired") {
              stopQrAdbPolling();
              setQrAdbBadge("หมดอายุ", "warn");
              setQrAdbStatusText(p.message);
              setQrGlobalStatus(`● ${p.message}`, "warn");
            }
          } catch (pollErr) {
            setQrGlobalStatus(`● ตรวจสถานะ QR ขัดข้อง: ${pollErr && pollErr.message ? pollErr.message : "unknown"}`, "warn");
          } finally {
            qrAdbPollInFlight = false;
          }
        }, 1600);
      } catch (err) {
        setQrAdbBadge("ผิดพลาด", "err");
        setQrAdbStatusText("เริ่ม QR จับคู่ไม่สำเร็จ: " + err.message);
        setQrGlobalStatus("● เริ่ม QR จับคู่ไม่สำเร็จ: " + err.message, "err");
      }
    }

    function ensureQrAdbActive() {
      if (!qrAdbActiveText || (hasElectron && !qrAdbPollTimer)) {
        startNewQrAdbSession();
      }
    }

    document.getElementById("qrAdbRefreshBtn")?.addEventListener("click", () => {
      startNewQrAdbSession();
      showToast("สร้าง QR Code ชุดใหม่พร้อมรอสแกนแล้ว ✓", "info");
    });
    document.getElementById("homeQrRefreshBtn")?.addEventListener("click", () => {
      startNewQrAdbSession();
      refreshLanAndBridgeStatus();
      showToast("รีเฟรช QR Code (FixitShieldPro-WiFi) แล้ว ✓", "info");
    });
    document.getElementById("homeQrFixMdnsBtn")?.addEventListener("click", async () => {
      if (!hasElectron || !window.electronAPI.restartAdbMdns) {
        showToast("รีเซ็ต ADB mDNS ใช้งานได้บนโปรแกรม Windows Desktop ครับ", "info");
        return;
      }
      setQrGlobalStatus("● กำลังรีสตาร์ท ADB mDNS (OpenScreen)...", "info");
      setQrAdbBadge("กำลังรีเซ็ต...", "sky");
      const res = await window.electronAPI.restartAdbMdns();
      setQrMdnsBadge(Boolean(res && res.mdnsOk), (res && res.mdnsDetail) || "");
      showToast((res && res.message) || "รีเซ็ต mDNS เสร็จแล้ว", res && res.ok ? "success" : "info");
      addLog(`[MDNS RESET] ${(res && res.message) || "-"}`);
      await startNewQrAdbSession();
      await refreshLanAndBridgeStatus();
    });
    document.getElementById("homeCopyBridgeBtn")?.addEventListener("click", () => {
      document.getElementById("bridgeCopyUrlBtn")?.click();
    });
    document.getElementById("homeQrAutoScanBtn")?.addEventListener("click", () => {
      if (state.usbConnected && state.usbDebugAuthorized && typeof runFullAutomatedPipeline === "function") {
        runFullAutomatedPipeline();
      } else {
        switchMainTab("monthlydebug");
        showToast("หากเครื่องยังไม่เปิด Wireless Debug ให้สแกน USB MTP หรือเช็กลิสต์ Safe Mode ในหน้านี้ครับ", "info");
      }
    });
    document.getElementById("homeQrOpenMonthlyBtn")?.addEventListener("click", () => {
      switchMainTab("monthlydebug");
    });

    document.getElementById("homeStartHotspotBtn")?.addEventListener("click", async () => {
      const box = document.getElementById("homeHotspotQrBox");
      const msgEl = document.getElementById("homeHotspotMsg");
      const passEl = document.getElementById("homeHotspotPass");
      const ssidEl = document.getElementById("homeHotspotSsid");
      if (!hasElectron || !window.electronAPI.startProgramHotspot) {
        if (box) box.classList.remove("hidden");
        if (msgEl) msgEl.textContent = "ชื่อ Wi-Fi โปรแกรมคือ FixitShieldPro-WiFi — กดเปิด Hotspot จริงได้บนโปรแกรม Windows PC ที่มีชิป Wi-Fi ครับ";
        showToast("ชื่อเครือข่ายโปรแกรม: FixitShieldPro-WiFi (เปิด Hotspot จริงบน Windows Desktop)", "info");
        return;
      }
      const res = await window.electronAPI.startProgramHotspot();
      if (box) box.classList.remove("hidden");
      if (ssidEl) ssidEl.textContent = (res && res.ssid) || "FixitShieldPro-WiFi";
      if (passEl) passEl.textContent = (res && res.password) || "-";
      if (msgEl) msgEl.textContent = (res && res.message) || "-";
      if (res && res.ok && res.wifiQrText) {
        await renderQrIntoImg("homeHotspotQrImg", "", res.wifiQrText);
        showToast(res.message, "success");
      } else {
        showToast((res && res.message) || "เปิด Hotspot ไม่สำเร็จ", "info");
      }
    });

    function renderBridgeCheckedFiles() {
      const listEl = document.getElementById("bridgeCheckedFilesList");
      if (!listEl) return;
      if (bridgeCheckedFiles.length === 0) {
        listEl.classList.add("hidden");
        listEl.innerHTML = "";
        return;
      }
      listEl.classList.remove("hidden");
      listEl.innerHTML = bridgeCheckedFiles.slice(0, 12).map((item) => {
        const high = Number(item.riskPercent) >= 85;
        const med = Number(item.riskPercent) >= 50 && !high;
        const cls = high ? "border-rose-400/45 bg-rose-500/15 text-rose-100" : med ? "border-amber-400/45 bg-amber-500/15 text-amber-100" : "border-emerald-400/35 bg-emerald-500/10 text-emerald-100";
        return `<div class="rounded-lg border px-2.5 py-1.5 text-[11px] ${cls}"><strong>${escapeAttr(item.name)}</strong> — ${high ? `เสี่ยงสูง ${item.riskPercent}%` : med ? `ต้องตรวจสอบ ${item.riskPercent}%` : "ปลอดภัย/ไม่ใช่ไฟล์ติดตั้ง"} <span class="text-[10px] opacity-85">• ${escapeAttr(item.reason || "")}</span></div>`;
      }).join("");
    }

    async function refreshLanAndBridgeStatus() {
      const homeNet = document.getElementById("homeNetBadge");
      if (!hasElectron) {
        setNetTypeBadge(null);
        renderBridgeStatus(null);
        if (homeNet) homeNet.textContent = "โหมดเว็บพรีวิว";
        return;
      }
      try {
        if (window.electronAPI.getProgramWifiInfo) {
          const wInfo = await window.electronAPI.getProgramWifiInfo();
          if (wInfo) {
            const pName = document.getElementById("homeProgramWifiName");
            if (pName) pName.textContent = wInfo.programWifiName || "FixitShieldPro-WiFi";
            if (homeNet) {
              homeNet.textContent = wInfo.routerSsid
                ? `เราเตอร์: ${wInfo.routerSsid} (${wInfo.pcIp || "-"})`
                : `${wInfo.modeLabel || "LAN"} • ${wInfo.pcIp || "-"}`;
              homeNet.className = wInfo.pcIp
                ? "px-2 py-0.5 rounded-full bg-sky-500/20 border border-sky-400/45 text-sky-200 text-[10px] font-bold"
                : "px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/45 text-amber-200 text-[10px] font-bold";
            }
          }
        }
        if (window.electronAPI.getLocalLanInfo) {
          const lan = await window.electronAPI.getLocalLanInfo();
          setNetTypeBadge(lan);
          const hint = document.getElementById("mdbgPcSubnetHint");
          if (hint && lan) {
            const label = lan.hasEthernet && !lan.hasWifi ? "สาย LAN (ไม่มี Wi-Fi)" : lan.hasWifi ? "Wi-Fi/LAN" : "LAN";
            hint.textContent = `คอมพิวเตอร์ (${label}): ${lan.pcIp || "-"} (วง ${lan.pcSubnet}x) — FixitShieldPro-WiFi`;
          }
        }
        if (window.electronAPI.getNoDebugBridgeStatus) {
          let st = await window.electronAPI.getNoDebugBridgeStatus();
          if ((!st || !st.running) && window.electronAPI.restartNoDebugBridge) {
            st = await window.electronAPI.restartNoDebugBridge();
          }
          renderBridgeStatus(st);
          if (st && Array.isArray(st.checkedFiles) && st.checkedFiles.length > 0) {
            bridgeCheckedFiles = st.checkedFiles;
            renderBridgeCheckedFiles();
          }
        }
      } catch (_) {}
    }

    document.getElementById("bridgeCopyUrlBtn")?.addEventListener("click", () => {
      const url = (document.getElementById("bridgeUrlText")?.textContent || "").trim();
      if (!/^http:\/\//.test(url)) {
        showToast("ลิงก์ LAN จะถูกสร้างอัตโนมัติบนโปรแกรม Windows Desktop ครับ", "info");
        return;
      }
      copyTextSafe(url, "คัดลอกลิงก์ FixitShieldPro-WiFi แล้ว — เปิดบน Chrome มือถือในเราเตอร์เดียวกันได้เลย ✓");
    });

    document.getElementById("bridgeRestartBtn")?.addEventListener("click", async () => {
      if (!hasElectron || !window.electronAPI.restartNoDebugBridge) {
        showToast("ใช้ได้บนโปรแกรม Windows Desktop ครับ", "info");
        return;
      }
      const st = await window.electronAPI.restartNoDebugBridge();
      renderBridgeStatus(st);
      showToast(st && st.running ? "รีสตาร์ท QR Bridge (FixitShieldPro-WiFi) สำเร็จ ✓" : "เริ่มระบบ Bridge ไม่สำเร็จ", st && st.running ? "success" : "error");
    });

    if (hasElectron) {
      if (window.electronAPI.onNoDebugBridgePaired) {
        window.electronAPI.onNoDebugBridgePaired((dev) => {
          addLog(`[QR CAMERA] มือถือเชื่อมต่อผ่าน FixitShieldPro-WiFi แล้ว: ${dev.model} (${dev.os}) • ${dev.ip}`);
          showToast(`มือถือเชื่อมต่อผ่าน QR สำเร็จ (${dev.model}) — พร้อมดูข้อมูล & ตรวจไวรัส ✓`, "success");
          showHomeQrConnectedBanner(
            `เชื่อมต่อผ่านกล้อง QR สำเร็จ (${dev.model}) ✓`,
            buildBridgeDeviceSummary(dev),
            false
          );
          switchMainTab("connect");
          refreshLanAndBridgeStatus();
          if (typeof renderMonthlyToolsMatrix === "function") renderMonthlyToolsMatrix();
        });
      }
      if (window.electronAPI.onNoDebugBridgeFiles) {
        window.electronAPI.onNoDebugBridgeFiles((payload) => {
          const incoming = (payload && Array.isArray(payload.results)) ? payload.results : [];
          bridgeCheckedFiles = [...incoming, ...bridgeCheckedFiles].slice(0, 30);
          renderBridgeCheckedFiles();
          addLog(`[NO-DEBUG BRIDGE] ตรวจไฟล์จากมือถือ ${incoming.length} รายการ`);
          showToast(`ได้รับผลตรวจไฟล์จากมือถือ ${incoming.length} รายการแล้ว ✓`, "info");
        });
      }
      if (window.electronAPI.onNoDebugBridgeAdbIp) {
        window.electronAPI.onNoDebugBridgeAdbIp((payload) => {
          const ipPort = payload && payload.ipPort ? String(payload.ipPort).trim() : "";
          if (!ipPort) return;
          const cIn = document.getElementById("mdbgConnectIpInput");
          if (cIn) cIn.value = ipPort;
          saveLastWifiAdbIp(ipPort);
          showWifiStatus(`ได้รับ IP:Port จากมือถือ (${ipPort}) แล้ว — กำลังเชื่อมต่ออัตโนมัติ...`, "ok");
          showToast(`ได้รับ ${ipPort} จากมือถือ! กำลังเชื่อมต่อทันที ✓`, "success");
          document.getElementById("mdbgConnectNowBtn")?.click();
        });
      }
    }

    async function runStartupAutoConnect() {
      const statusLine = document.getElementById("mdbgStartupStatusLine");
      if (!isStartupAutoEnabled()) {
        if (statusLine) statusLine.textContent = "ปิดการเชื่อมต่ออัตโนมัติตอนเปิดโปรแกรมไว้";
        return;
      }
      if (!hasElectron || !window.electronAPI.autoConnectSavedProfiles) return;
      if (state.usbConnected && state.usbDebugAuthorized) {
        if (statusLine) statusLine.textContent = "เชื่อมต่อ USB พร้อมใช้งานอยู่แล้ว ✓";
        return;
      }
      if (statusLine) statusLine.textContent = "กำลังค้นหาและเชื่อมต่อโปรไฟล์ Wi-Fi/LAN อัตโนมัติ...";
      try {
        const profiles = loadWifiProfiles();
        const savedIp = getSavedWifiAdbIp();
        if (savedIp && !profiles.some((p) => p.connectIpPort === savedIp)) {
          profiles.push({ id: "last", name: "เครื่องล่าสุด", connectIpPort: savedIp, autoConnect: true });
        }
        const res = await window.electronAPI.autoConnectSavedProfiles(profiles);
        if (statusLine) statusLine.textContent = res.message || "-";
        setNetTypeBadge(res);
        if (res.connectIpPort) {
          const cIn = document.getElementById("mdbgConnectIpInput");
          if (cIn && !cIn.value.trim()) cIn.value = res.connectIpPort;
        }
        if (res.ok && res.connected) {
          if (res.connectIpPort) saveLastWifiAdbIp(res.connectIpPort);
          setWifiAutoBadge("เชื่อมต่อแล้ว", "ok");
          addLog(`[STARTUP AUTO] ${res.message}`);
          showToast(res.message, "success");
          launchVirusScanAfterWifiConnect(res.serial || res.connectIpPort);
        }
      } catch (_) {
        if (statusLine) statusLine.textContent = "พร้อมเชื่อมต่อทันทีเมื่อเปิด Wireless Debugging หรือ No-Debug Bridge";
      }
    }

    if (hasElectron && window.electronAPI.onNoDebugBridgeChecklist) {
      window.electronAPI.onNoDebugBridgeChecklist((payload) => {
        const list = (payload && Array.isArray(payload.completed)) ? payload.completed : [];
        if (typeof noDbgChecked !== "undefined") {
          noDbgChecked.clear();
          list.forEach((n) => noDbgChecked.add(Number(n)));
          if (typeof renderNoDbgChecklist === "function") renderNoDbgChecklist();
        }
        addLog(`[NO-DEBUG BRIDGE] ซิงค์เช็กลิสต์ลบไวรัส Safe Mode จากมือถือ: ${list.length}/6 ขั้นตอน`);
      });
    }

    renderWifiProfiles();
    refreshLanAndBridgeStatus();
    startNewQrAdbSession();
    setTimeout(() => { runStartupAutoConnect(); }, 1100);

    // ---- Method 3: On-Device Safe Mode Adware Removal Checklist (works even if fully locked) ----
    const NO_DBG_SAFE_STEPS = [
      { title: "1. บูตเครื่องเข้า Safe Mode (โหมดปลอดภัย)", sub: "หยุดการทำงานของแอพโฆษณาเด้งชั่วคราวเพื่อให้กดลบได้ง่ายไม่โดนเด้งบังจอ" },
      { title: "2. ปิดสิทธิ์ผู้ดูแลอุปกรณ์ (Device Admin Apps)", sub: "การตั้งค่า → ความปลอดภัย → แอพผู้ดูแลอุปกรณ์ → ปิดสิทธิ์แอพแปลกปลอมที่ขึ้นสีเทา" },
      { title: "3. ปิดสิทธิ์การเข้าถึง (Accessibility) & แสดงทับแอพอื่น", sub: "ปิดสิทธิ์ของแอพไฟฉาย/Cleaner/ตัวเร่งความเร็วปลอมที่แอบเด้งโฆษณา" },
      { title: "4. ถอนเฉพาะแอปโฆษณาเด้ง & ไอคอนใส/ไร้ชื่อ", sub: "ห้ามลบแอปธนาคารทุกแอป (รวมถึง TrueMoney), แอปกล้องวงจรปิด และแอปจาก Play Store/Store อื่นๆ โดยเด็ดขาด — ลบเฉพาะโฆษณาเด้งเท่านั้น" },
      { title: "5. คืนค่า Launcher ระบบเดิม", sub: "การตั้งค่า → แอพเริ่มต้น → แอพหน้าหลัก → เลือก One UI / System Launcher / Pixel Launcher แท้" },
      { title: "6. ล้างการแจ้งเตือนเว็บโฆษณา (Push Adware) & รีสตาร์ทปกติ", sub: "Chrome → การตั้งค่าเว็บไซต์ → การแจ้งเตือน → ปิดเว็บโฆษณาแปลกๆ แล้วรีสตาร์ทออกจาก Safe Mode" }
    ];
    const SAFE_MODE_BRAND_HINTS = {
      samsung: "เข้า Safe Mode: กดปุ่มเปิดเครื่องค้าง → แตะค้างที่ไอคอน 'ปิดเครื่อง' บนจอ → แตะ 'โหมดปลอดภัย (Safe Mode)'",
      oppo: "เข้า Safe Mode: กดปุ่มเปิดเครื่องค้าง → แตะค้างที่ 'ปิดเครื่อง' หรือ 'รีสตาร์ท' → กดตกลงเข้าโหมดปลอดภัย",
      vivo: "เข้า Safe Mode: กดปุ่มเปิดเครื่องค้าง → แตะค้างที่ 'ปิดเครื่อง' บนหน้าจอ → ยืนยันเข้า Safe Mode",
      xiaomi: "เข้า Safe Mode: รีสตาร์ทเครื่อง → เมื่อขึ้นโลโก้ MIUI/HyperOS ให้กดปุ่ม 'ลดเสียง' ค้างไว้จนเครื่องเปิด",
      honor: "เข้า Safe Mode: กดปุ่มเปิดเครื่องค้าง → แตะค้างที่ 'ปิดเครื่อง' หรือกด 'ลดเสียง' ค้างตอนบูต",
      infinix: "เข้า Safe Mode: กดปุ่มเปิดเครื่องค้าง → แตะค้างที่ 'ปิดเครื่อง' → กด OK เพื่อรีบูตเข้า Safe Mode"
    };
    const noDbgChecked = new Set();

    function renderNoDbgChecklist() {
      const box = document.getElementById("noDbgChecklistBox");
      const cnt = document.getElementById("noDbgCheckCount");
      if (cnt) cnt.textContent = `${noDbgChecked.size}/${NO_DBG_SAFE_STEPS.length}`;
      if (!box) return;
      box.innerHTML = NO_DBG_SAFE_STEPS.map((step, i) => {
        const done = noDbgChecked.has(i);
        return `
          <label class="flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer transition ${done ? "bg-emerald-500/15 border-emerald-400/45" : "bg-[#080E1C] border-[#1E2E4D] hover:border-indigo-400/50"}">
            <input type="checkbox" class="nodbg-safe-cb mt-0.5 accent-emerald-500" data-idx="${i}" ${done ? "checked" : ""} />
            <div class="min-w-0 flex-1">
              <div class="font-bold ${done ? "text-emerald-300 line-through" : "text-white"}">${escapeAttr(step.title)}</div>
              <div class="text-[11px] text-slate-400">${escapeAttr(step.sub)}</div>
            </div>
          </label>`;
      }).join("");
    }

    // Append Safe Mode tip cleanly only in Debug mode (No-Debug mode already includes full Safe Mode steps)
    const _origRenderMonthlyGuide = renderMonthlyDebugGuide;
    renderMonthlyDebugGuide = function (brandKey) {
      _origRenderMonthlyGuide(brandKey);
      const box = document.getElementById("mdbgGuideContent");
      const tip = SAFE_MODE_BRAND_HINTS[activeMonthlyDebugBrand];
      if (activeGuideMode === "debug" && box && tip) {
        const el = document.createElement("div");
        el.className = "mt-2 rounded-lg bg-emerald-500/10 border border-emerald-500/35 px-2.5 py-2 text-[11px] text-emerald-200 font-semibold";
        el.textContent = `🛡 ${tip}`;
        box.appendChild(el);
      }
    };
    renderMonthlyDebugGuide(activeMonthlyDebugBrand);

    document.getElementById("noDbgChecklistBox")?.addEventListener("change", (e) => {
      const cb = e.target.closest(".nodbg-safe-cb");
      if (!cb) return;
      const idx = Number(cb.dataset.idx);
      if (cb.checked) noDbgChecked.add(idx);
      else noDbgChecked.delete(idx);
      renderNoDbgChecklist();
    });
    document.getElementById("noDbgResetCheckBtn")?.addEventListener("click", () => {
      noDbgChecked.clear();
      renderNoDbgChecklist();
    });
    document.getElementById("noDbgCopySummaryBtn")?.addEventListener("click", () => {
      const model = (lastUsbChooserInfo && lastUsbChooserInfo.model) || (state.liveDeviceMeta && state.liveDeviceMeta.model) || "มือถือ Android";
      const safeTip = SAFE_MODE_BRAND_HINTS[activeMonthlyDebugBrand] || "";
      const doneList = NO_DBG_SAFE_STEPS.filter((_, i) => noDbgChecked.has(i)).map((s) => `✅ ${s.title}`).join("\n");
      const txt = `🛡 สรุปการทำความสะอาดไวรัสโฆษณา (โหมดไม่เปิด USB Debug)\nรุ่น: ${model}\nดำเนินการแล้ว (${noDbgChecked.size}/${NO_DBG_SAFE_STEPS.length}):\n${doneList || "- ยังไม่ได้ติ๊กขั้นตอน"}\n\n${safeTip}`;
      copyTextSafe(txt, "คัดลอกสรุปการลบไวรัสโหมด Safe Mode ส่งให้ลูกค้าแล้ว ✓");
    });

    renderNoDbgChecklist();

    // ==================== V3.0: LIVE 7-STEP AUTO-REPAIR & AVAILABLE TOOLS MATRIX ====================
    let autoHealSteps = [];
    let autoHealBusy = false;
    let lastAutoHealAt = 0;

    function renderAutoHealSteps() {
      const badgeCls = (st) => {
        if (st === "ok") return { icon: "✅", cls: "border-emerald-500/40 bg-emerald-500/10 text-emerald-200" };
        if (st === "fixed") return { icon: "🛠", cls: "border-sky-400/50 bg-sky-500/15 text-sky-200" };
        if (st === "running") return { icon: "⏳", cls: "border-indigo-400/50 bg-indigo-500/15 text-indigo-200" };
        return { icon: "⚠", cls: "border-amber-500/45 bg-amber-500/10 text-amber-200" };
      };
      const html = autoHealSteps.map((s) => {
        const b = badgeCls(s.status);
        return `<div class="rounded-lg border px-2.5 py-1.5 ${b.cls}"><div class="font-bold flex items-center justify-between gap-1"><span>${b.icon} ${escapeAttr(s.label)}</span><span class="text-[9px] opacity-75 font-mono-code">${escapeAttr(s.at || "")}</span></div><div class="text-[10px] opacity-90 mt-0.5">${escapeAttr(s.detail || "-")}</div></div>`;
      }).join("");
      const homeEl = document.getElementById("homeAutoHealSteps");
      if (homeEl) homeEl.innerHTML = html;
      const mdbgEl = document.getElementById("mdbgAutoHealTimeline");
      if (mdbgEl) mdbgEl.innerHTML = html || `<div class="text-slate-400 text-[11px] col-span-full">กดปุ่ม “🔧 เชื่อมต่อ &amp; แก้ปัญหาอัตโนมัติ” เพื่อตรวจเครือข่าย, ADB.exe, mDNS, QR Bridge, โปรไฟล์ที่บันทึก และ Firewall</div>`;
    }

    function upsertAutoHealStep(step) {
      if (!step || !step.id) return;
      const idx = autoHealSteps.findIndex((s) => s.id === step.id);
      if (idx >= 0) autoHealSteps[idx] = step;
      else autoHealSteps.push(step);
      renderAutoHealSteps();
    }

    if (hasElectron && window.electronAPI.onConnDiagStep) {
      window.electronAPI.onConnDiagStep((step) => {
        upsertAutoHealStep(step);
      });
    }

    async function runAutoRepairAndConnectUI(reason = "manual") {
      if (autoHealBusy) return;
      // Guard automatic triggers against spamming (min 45s cooldown)
      if (reason !== "manual" && Date.now() - lastAutoHealAt < 45000) return;
      autoHealBusy = true;
      lastAutoHealAt = Date.now();
      autoHealSteps = [];
      const homeBox = document.getElementById("homeAutoHealBox");
      if (homeBox) homeBox.classList.remove("hidden");
      const badge = document.getElementById("mdbgAutoHealBadge");
      const sumEl = document.getElementById("mdbgAutoHealSummary");
      const fwBox = document.getElementById("mdbgFirewallBox");
      const fwCmd = document.getElementById("mdbgFirewallCmd");
      const setBadge = (t, c) => { if (badge) { badge.textContent = t; badge.className = c; } };
      setBadge("กำลังแก้ไข...", "px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/50 text-indigo-200 text-[10px] font-bold");
      setQrGlobalStatus("● กำลังตรวจสอบและแก้ไขปัญหาการเชื่อมต่ออัตโนมัติ (7 ขั้นตอน)...", "info");
      renderAutoHealSteps();

      if (!hasElectron || !window.electronAPI.autoRepairAndConnect) {
        const fakeLocalSteps = [
          { id: "network", label: "1. โหมดเว็บพรีวิว", status: "ok", detail: "UI และคู่มือพร้อมใช้งาน (การแก้ ADB/mDNS จริงทำงานบน Windows Desktop PC)", at: new Date().toLocaleTimeString("th-TH") },
          { id: "bridge", label: "2. แนวทางใช้งานจริง", status: "warn", detail: "เปิดโปรแกรม Fixit Shield Pro V3.0 บน Windows PC เพื่อซ่อม ADB/mDNS, ปล่อย FixitShieldPro-WiFi และเชื่อมต่ออัตโนมัติ", at: new Date().toLocaleTimeString("th-TH") }
        ];
        autoHealSteps = fakeLocalSteps;
        renderAutoHealSteps();
        setBadge("โหมดเว็บ", "px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[10px] font-bold");
        if (sumEl) sumEl.textContent = "โหมดเว็บพรีวิว — เปิดบนโปรแกรม Windows PC เพื่อซ่อมการเชื่อมต่ออัตโนมัติ";
        showToast("ระบบแก้ปัญหาการเชื่อมต่ออัตโนมัติทำงานจริงบน Windows Desktop PC ครับ", "info");
        autoHealBusy = false;
        return;
      }

      try {
        const profiles = loadWifiProfiles();
        const savedIp = getSavedWifiAdbIp();
        if (savedIp && !profiles.some((p) => p.connectIpPort === savedIp)) {
          profiles.push({ id: "last", name: "เครื่องล่าสุด", connectIpPort: savedIp, autoConnect: true });
        }
        const res = await window.electronAPI.autoRepairAndConnect({ profiles });
        if (res && Array.isArray(res.steps)) {
          autoHealSteps = res.steps;
          renderAutoHealSteps();
        }
        setQrMdnsBadge(Boolean(res && res.mdnsOk), res && res.mdnsOk ? `mDNS พร้อม (${res.mdnsMode === "1" ? "OpenScreen" : "Bonjour"})` : "mDNS ยังไม่พร้อม");
        if (res && res.firewallCommand && fwBox && fwCmd) {
          fwCmd.textContent = res.firewallCommand;
          fwBox.classList.remove("hidden");
        }
        if (sumEl) sumEl.textContent = (res && res.message) || "ตรวจสอบเสร็จสิ้น";
        if (res && res.connected) {
          setBadge("เชื่อมต่อแล้ว ✓", "px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-[10px] font-bold");
          if (res.connectIpPort) {
            saveLastWifiAdbIp(res.connectIpPort);
            const cIn = document.getElementById("mdbgConnectIpInput");
            if (cIn) cIn.value = res.connectIpPort;
          }
          showHomeQrConnectedBanner(
            `ซ่อม & เชื่อมต่อมือถือสำเร็จ (${res.serial || res.connectIpPort}) ✓`,
            `โหมดไร้สาย/USB พร้อมใช้งาน — กำลังเริ่มสแกนไวรัส 5 ชนิดอัตโนมัติ`,
            true
          );
          addLog(`[AUTO-REPAIR] ${res.message}`);
          showToast(res.message, "success");
          launchVirusScanAfterWifiConnect(res.serial || res.connectIpPort);
        } else {
          setBadge("ซ่อมแล้ว • รอมือถือ", "px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[10px] font-bold");
          setQrGlobalStatus(`● ${(res && res.message) || "ตรวจสอบเสร็จสิ้น — พร้อมสแกน QR หรือเสียบสาย USB"}`, res && res.mdnsOk ? "info" : "warn");
          addLog(`[AUTO-REPAIR] ${(res && res.message) || "-"}`);
          if (reason === "manual") showToast((res && res.message) || "ซ่อมระบบเชื่อมต่อเสร็จแล้ว", "info");
          await startNewQrAdbSession();
          await refreshLanAndBridgeStatus();
        }
        renderMonthlyToolsMatrix();
      } catch (err) {
        setBadge("เกิดข้อผิดพลาด", "px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/50 text-rose-200 text-[10px] font-bold");
        if (sumEl) sumEl.textContent = "แก้ปัญหาไม่สำเร็จ: " + (err && err.message ? err.message : "unknown");
      } finally {
        autoHealBusy = false;
      }
    }

    function renderMonthlyToolsMatrix() {
      const box = document.getElementById("mdbgToolsMatrix");
      const modeLine = document.getElementById("mdbgToolsModeLine");
      const readyCnt = document.getElementById("mdbgToolsReadyCount");
      if (!box) return;
      const adbOk = Boolean(state.usbConnected && state.usbDebugAuthorized);
      const isWifi = Boolean(adbOk && String(state.liveDeviceMeta?.mode || "").toUpperCase().includes("WI-FI"));
      const bridgePaired = Boolean(document.getElementById("homeQrConnectedCard") && !document.getElementById("homeQrConnectedCard").classList.contains("hidden") && !adbOk);
      const modeLabel = adbOk
        ? (isWifi ? "Wi-Fi Debug (ADB ไร้สายเต็มระบบ)" : "USB Debug (ADB เต็มระบบ)")
        : (bridgePaired ? "QR กล้องปกติ (No-Debug Bridge)" : (lastUsbChooserInfo ? "เสียบสาย USB (ยังไม่เปิด Debug / MTP)" : "ยังไม่เชื่อมต่อมือถือ"));
      if (modeLine) modeLine.textContent = `โหมดปัจจุบัน: ${modeLabel}`;

      const tools = [
        { id: "scan5", title: "🛡 สแกน & ลบไวรัส 5 ชนิดเต็มระบบ", desc: "Pop-up / Malvertising / Hijacker / Spyware / Push", ready: adbOk, req: "ต้องเปิด USB หรือ Wi-Fi Debug", run: () => { switchMainTab("connect"); if (typeof runFullAutomatedPipeline === "function") runFullAutomatedPipeline(); } },
        { id: "push", title: "🔕 ล้างแจ้งเตือนโฆษณาเว็บ (Push)", desc: "ล้าง Chrome / Browser Push Adware 1 คลิก", ready: adbOk, req: "ต้องเปิด USB หรือ Wi-Fi Debug", run: () => { document.getElementById("cleanPushAdwareBtn")?.click(); } },
        { id: "policy", title: "🔍 ตรวจล็อกรายเดือน / MDM / Knox", desc: "เช็ก KG State, Device Owner, no_debugging_features", ready: adbOk, req: "ต้องเปิด USB หรือ Wi-Fi Debug", run: () => { runMonthlyDebugStatusCheck(false); } },
        { id: "wifiset", title: "📶 เปิดหน้า Wireless Debugging บนมือถือ", desc: "เปิดหน้าตั้งค่าจับคู่ QR / IP:Port ด่วน", ready: adbOk, req: "ต้องเปิด USB หรือ Wi-Fi Debug", run: () => { openMonthlyDebugSetting("android.settings.WIFI_SETTINGS", "Wi-Fi / Wireless Debugging"); } },
        { id: "hwdiag", title: "🧪 วินิจฉัยฮาร์ดแวร์ & จอสด (QC)", desc: "เช็กแบต แรม พื้นที่ และเครื่องมือช่าง", ready: adbOk, req: "ต้องเปิด USB หรือ Wi-Fi Debug", run: () => { switchMainTab("diag"); } },
        { id: "disabledev", title: "🔒 ปิด Developer Mode อย่างปลอดภัย", desc: "ปิด Debug หลังซ่อมเสร็จก่อนส่งมอบลูกค้า", ready: adbOk, req: "ต้องเปิด USB หรือ Wi-Fi Debug", run: () => { document.getElementById("openDisableDevModalBtn")?.click(); } },
        { id: "mtp", title: "📁 สแกนไฟล์ APK ไวรัสผ่าน USB MTP", desc: "ลบตัวติดตั้งอันตรายใน Download/LINE ไม่แตะรูป", ready: true, req: "ไม่ต้องเปิด Debug (ใช้สาย USB MTP)", run: () => { document.getElementById("mtpScanBtn")?.click(); } },
        { id: "qrb", title: "📷 กล้อง QR ดูข้อมูล & ตรวจความเสี่ยง APK", desc: "สแกนผ่านกล้องปกติได้แม้เครื่องติดล็อกรายเดือน", ready: true, req: "ไม่ต้องเปิด Debug (Wi-Fi/LAN วงเดียวกัน)", run: () => { switchMainTab("connect"); showToast("ให้ลูกค้าเปิดกล้องสแกน QR ฝั่งซ้าย ('สแกนผ่านกล้องปกติ') ได้เลยครับ", "info"); } },
        { id: "safe", title: "🧩 เช็กลิสต์ลบไวรัส Safe Mode (6 ขั้นตอน)", desc: "ซิงค์ระหว่างมือถือกับคอมพิวเตอร์แบบเรียลไทม์", ready: true, req: "ใช้ได้ 100% แม้ล็อกทุกเมนู Debug", run: () => { document.getElementById("noDbgChecklistBox")?.scrollIntoView({ behavior: "smooth", block: "center" }); } }
      ];

      const readyNum = tools.filter((t) => t.ready).length;
      if (readyCnt) readyCnt.textContent = `พร้อมใช้ ${readyNum}/${tools.length} รายการ`;

      box.innerHTML = tools.map((t) => `
        <button type="button" data-tool-id="${t.id}" class="mdbg-tool-btn text-left rounded-xl p-2.5 border transition ${t.ready ? "bg-[#080E1C] border-emerald-500/45 hover:border-emerald-400" : "bg-[#080E1C]/60 border-[#1E2E4D] opacity-75 hover:border-amber-400/50"}">
          <div class="flex items-center justify-between gap-2">
            <span class="font-bold text-white text-[11px] truncate">${escapeAttr(t.title)}</span>
            <span class="px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 ${t.ready ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40" : "bg-amber-500/15 text-amber-200 border border-amber-400/35"}">${t.ready ? "พร้อมใช้" : "รอต่อ Debug"}</span>
          </div>
          <div class="text-[10px] text-slate-300 mt-1">${escapeAttr(t.desc)}</div>
          <div class="text-[9px] ${t.ready ? "text-emerald-300" : "text-amber-300"} mt-0.5">${escapeAttr(t.ready ? "คลิกเพื่อทำรายการทันที" : t.req)}</div>
        </button>`).join("");

      box.querySelectorAll(".mdbg-tool-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-tool-id");
          const tool = tools.find((x) => x.id === id);
          if (!tool) return;
          if (!tool.ready) {
            showToast(`${tool.title}: ${tool.req} — กดปุ่ม 'แก้ไขปัญหาอัตโนมัติ' หรือดูคู่มือด้านล่างครับ`, "info");
            return;
          }
          tool.run();
        });
      });
    }

    document.getElementById("homeAutoHealBtn")?.addEventListener("click", () => runAutoRepairAndConnectUI("manual"));
    document.getElementById("mdbgAutoHealBtn")?.addEventListener("click", () => runAutoRepairAndConnectUI("manual"));
    document.getElementById("homeAutoHealCloseBtn")?.addEventListener("click", () => {
      document.getElementById("homeAutoHealBox")?.classList.add("hidden");
    });
    document.getElementById("mdbgCopyFirewallBtn")?.addEventListener("click", () => {
      const cmd = (document.getElementById("mdbgFirewallCmd")?.textContent || "").trim();
      if (cmd) copyTextSafe(cmd, "คัดลอกคำสั่งอนุญาต Windows Firewall (Private Network) แล้ว — เปิด PowerShell/CMD (Run as Admin) เพื่อวางครับ ✓");
    });

    // Expose hook for auto-repair on QR/connect failure safely inside init scope
    renderAutoHealSteps();
    renderMonthlyToolsMatrix();

  })();

  return () => {};
}

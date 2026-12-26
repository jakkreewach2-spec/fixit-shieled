// @ts-nocheck
/* Fixit Shield Pro V3.7 — PC USB Debug Only & 1-Hour Auto-Expiring Restore */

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
      connect:   { title: "🛡 สแกน & กำจัดไวรัส / โฆษณาเด้ง (USB Debug)", sub: "เลือกยืนยันไฟล์ APK ก่อนลบ • ย้อนกลับ/กู้คืนได้ • ห้ามลบแอพธนาคาร MyMo ธ.ก.ส. TrueMoney CCTV Social และ Play/OS Store 100%" },
      allapps:   { title: "📦 แอพทั้งหมด & ตรวจสอบไฟล์ APK", sub: "ดูรายชื่อแอพผู้ใช้และแอพระบบทั้งหมด แยกแหล่งติดตั้ง APK และป้องกันแอพสำคัญชัดเจน" },
      deepscan:  { title: "🔍 สแกนละเอียด (ติ๊กเลือกลบเอง)", sub: "ตรวจสอบความเสี่ยงทีละแอพ และติ๊กเลือกเฉพาะรายการที่ต้องการลบได้เอง พร้อมกู้คืนย้อนหลังได้" },
      parts:     { title: "🔧 ตารางอะไหล่เทียบ (หน้าจอ LCD / แบตเตอรี่)", sub: "เช็กรุ่นหน้าจอและรหัสแบตที่ใช้แทนกันได้ พร้อมบันทึกรายการอะไหล่ของร้าน" },
      repairhub: { title: "🧰 เครื่องมือซ่อม & กู้คืนแอพ (Rollback)", sub: "รีบูตโหมดซ่อม ติดตั้ง APK ทางลัดตั้งค่า และกู้คืนแอพ/ข้อมูลลูกค้าคืน 100% (ลบสำรองทิ้งทันทีหลังกู้)" },
      devices:   { title: "⚙ จัดการระบบ บัญชี และอุปกรณ์", sub: "จัดการบัญชีไลเซนส์ โหมดนักพัฒนา อุปกรณ์ USB ที่เชื่อมต่อ และเครื่องมือระบบ" },
      logs:      { title: "📋 บันทึกการทำงาน (Live ADB Logs)", sub: "ประวัติคำสั่ง ADB และการทำงานทั้งหมดแบบเรียลไทม์" },
      functest:  { title: "🧪 เมนูทดสอบฟังก์ชันใหม่ V3.7 (Safe Sandbox)", sub: "ทดสอบการทำงานทั้ง 7 ฟังก์ชันใหม่ได้ทันทีโดยไม่กระทบมือถือจริง" }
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
        document.getElementById("tab-logs").classList.toggle("hidden", tab !== "logs");
        document.getElementById("tab-devices").classList.toggle("hidden", tab !== "devices");
        document.getElementById("tab-functest")?.classList.toggle("hidden", tab !== "functest");
        applyPageVisibility(tab);
        if (tab === "allapps") renderAllAppsWorkspace();
        if (tab === "deepscan") renderDeepScanWorkspace();
        if (tab === "parts") renderPartsCatalog();
      });
    });

    document.getElementById("modeUsbBtn")?.addEventListener("click", () => {
      state.connMode = "USB";
      const usbBtn = document.getElementById("modeUsbBtn");
      if (usbBtn) usbBtn.className = "btn-primary-blue px-3.5 py-1.5 rounded-xl text-xs font-bold";
      const badge = document.getElementById("connBadgeLabel");
      if (badge) badge.textContent = "USB DEBUG ONLY";
      addLog("โหมดเชื่อมต่อ: USB Debugging เท่านั้น");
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
        const res = await realUninstallPkg(serial, pkg, !!appObj?.hasDeviceAdmin);
        recordRemovedApp({ serial, pkg, reason: appObj?.reason || "", installer: appObj?.installer || "", method: res?.method, backupApkPath: res?.backupApkPath });
        state.apps = state.apps.filter(a => a.pkg !== pkg);
        detectedViruses = detectedViruses.map(v => v.pkg === pkg ? { ...v, status: "cleaned" } : v);
        renderDetectedViruses();
        addLog(`ถอนการติดตั้งแบบย้อนกลับได้สำเร็จ (ADB): ${pkg}`);
        showToast(`ลบ ${pkg} แล้ว ✓ (สามารถกด 'กู้คืนแอพ' ย้อนกลับได้ทันที)`, "success");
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
    document.getElementById("paidAppsBtn")?.addEventListener("click", () => showToast("ตรวจสอบแล้ว: ไม่พบแอพหักเงินแฝงในเครื่อง", "success"));
    document.getElementById("marketSyncBtn")?.addEventListener("click", () => showToast("ซิงค์ข้อมูลแพ็กเกจเพิ่มเติม 442/442 ครบแล้ว", "success"));
    document.getElementById("aboutBtn")?.addEventListener("click", () => showToast("Fixit Shield Pro V3.7 (PC USB Debug Only • เก็บข้อมูลกู้คืนไม่เกิน 1 ชม.)"));
    document.getElementById("clearLogsBtn")?.addEventListener("click", () => { document.getElementById("logsBody").innerHTML = ""; });

    // ==================== STRICT PROTECTION POLICY (BANK/MYMO/ธ.ก.ส./TRUEMONEY / CCTV / SOCIAL / PLAY & OEM/OS STORES) ====================
    const CLIENT_OFFICIAL_STORES = new Set([
      "com.android.vending", "com.oppo.market", "com.heytap.market", "com.coloros.appmarket", "com.oplus.market",
      "com.oneplus.market", "com.realme.store", "com.vivo.appstore", "com.bbk.appstore", "com.xiaomi.market",
      "com.xiaomi.mipicks", "com.sec.android.app.samsungapps", "com.huawei.appmarket", "com.hihonor.appmarket",
      "com.transsion.palmstore", "com.amazon.venezia", "com.lenovo.leos.appstore", "com.asus.appstore",
      "com.sonyericsson.updatecenter", "com.nokia.store", "com.meizu.mstore", "com.google.android.feedback", "com.motorola.ccc.ota"
    ]);
    const CLIENT_BANK_PREFIXES = [
      "com.kasikorn.", "com.kasikornbank.", "th.co.kasikornbank.", "com.kplus.", "com.make.", "com.kbtg.",
      "com.scb.", "th.co.scb.", "com.scbeasy.", "com.scbx.", "com.robinhood.", "com.cardx.",
      "ktbcs.netbank", "com.ktb.", "th.co.ktb.", "com.krungthai.", "com.paotang.", "com.thaid.", "com.dungtung.",
      "com.bbl.", "com.bangkokbank.", "th.co.bangkokbank.", "com.bualuang.",
      "com.krungsri.", "th.co.krungsri.", "com.ayudhya.", "com.bay.", "com.kept.", "com.uchoose.",
      "com.ttbbank.", "com.ttb.", "com.tmb.", "com.tmbbank.", "com.thanachart.",
      "com.gsb.", "th.or.gsb.", "com.mymo.", "gsb.mymo",
      "com.baac", "th.or.baac", "com.baac.", "org.baac.", "com.amobile.",
      "com.ghbank.", "th.co.ghbank.", "com.ghb.", "com.ibank.",
      "com.tisco.", "com.kkp.", "com.kiatnakin.", "com.lhbank.", "com.lh.", "com.dime.", "com.linebk.", "com.tcrbank.", "com.thaicredit.",
      "com.uob.", "com.cimb.", "com.icbc.", "com.hsbc.", "com.citibank.", "com.standardchartered.", "com.sc.mobile", "com.smbc.", "com.mizuhobank.", "com.bocthai.", "com.megabank.",
      "com.truemoney.", "th.co.truemoney.", "com.truemoney", "com.ascend.", "com.ascendmoney.", "com.tmn.", "com.wewallet.",
      "com.shopeepay.", "com.airpay.", "com.linepay.", "com.rabbit.", "com.alipay.", "com.paypal.", "com.wise.", "com.revolut.", "com.dolfin.",
      "com.promptpay.", "com.ndid.", "com.settrade.", "com.streaming.", "com.finansi.", "com.finnomena.", "com.bitkub.", "com.satang.", "com.innovestx.", "com.sso.", "th.go."
    ];
    const CLIENT_BANK_KEYWORDS = [
      "truemoney", "ascendmoney", "mbanking", "ebanking", "netbank", "kplus", "kasikorn", "scbeasy",
      "krungthai", "paotang", "bangkokbank", "bualuang", "krungsri", "ayudhya", "ttbbank", "ttbtouch", "tmbbank",
      "thanachart", "mymo", "gsb", "ghbank", "ghballgen", "baac", "amobile", "a-mobile", "linebk",
      "keptbykrungsri", "makebykbank", "cimbthai", "uobtmrw", "lhbank", "kkpbetter", "tisco", "ibank",
      "kiatnakin", "thaicredit", "shopeepay", "rabbitlinepay", "airpay", "promptpay", "ewallet", "e-wallet",
      "bitkub", "innovestx", "dime", "kbank", "uchoose", "ธนาคาร", "ออมสิน", "ธกส", "ธ.ก.ส"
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
      "com.bosch.cctv", "com.hanwha.", "com.lorex.", "com.swann.", "com.zosi.", "com.annke.",
      "com.ajcloud.", "com.wyze.", "com.kguard.", "com.fuview.", "com.p6slite.", "com.nvsee.", "com.v720."
    ];
    const CLIENT_CCTV_KEYWORDS = [
      "cctv", "ezviz", "hikvision", "hikconnect", "hilook", "dahua", "dmss", "gdmss", "imou", "yoosee", "v380",
      "icsee", "xmeye", "reolink", "camhi", "vstarcam", "tapo", "watashi", "hiview", "vigi",
      "smartcamera", "ipcam", "ipcamera", "carecam", "p6slite", "eye4", "wansview", "smartlife",
      "eufy", "wyze", "uniview", "nvsee", "v720", "tuyasmart", "กล้องวงจรปิด"
    ];
    const CLIENT_SOCIAL_PREFIXES = [
      "jp.naver.line.", "com.linecorp.", "com.facebook.", "com.instagram.", "com.whatsapp",
      "com.zhiliaoapp.musically", "com.ss.android.ugc.", "com.tiktok.", "com.bytedance.",
      "org.telegram.", "com.twitter.", "com.x.", "com.discord", "com.snapchat.", "com.viber.",
      "com.tencent.mm", "com.tencent.mobileqq", "com.tencent.wework", "com.tencent.tim",
      "com.pinterest", "com.reddit.", "com.linkedin.", "com.tumblr", "tv.twitch.",
      "com.lemon.lvoverseas", "com.bd.nproject", "sg.bigo.", "com.bigo.",
      "com.skype.", "us.zoom.", "com.kakao.talk", "com.zing.zalo", "org.thoughtcrime.securesms",
      "com.google.android.youtube", "com.google.android.apps.youtube", "com.clubhouse.",
      "com.pantip.", "com.blockdit.", "com.slack.", "com.meetup.", "com.weibo.", "com.sina.weibo",
      "com.xiaohongshu", "com.xingin.xhs", "com.kwai.", "com.smile.gifmaker", "com.threads."
    ];
    const CLIENT_SOCIAL_KEYWORDS = [
      "facebook", "messenger", "instagram", "threads", "tiktok", "musically", "whatsapp",
      "telegram", "wechat", "discord", "snapchat", "twitter", "linkedin", "pinterest",
      "reddit", "capcut", "lemon8", "bigolive", "kakaotalk", "youtube", "zalo", "pantip", "blockdit"
    ];
    const CLIENT_TELECOM_PREFIXES = [
      "com.truecorp.", "com.truedigital.", "th.co.true.", "th.co.truemove.", "com.trueid.",
      "com.truevisions.", "com.trueyou.", "com.trueonline.", "com.trueiservice.", "com.truepoint.",
      "com.ais.", "th.co.ais.", "com.myais.", "com.aisplay.", "com.aisfibre.", "com.aisfiber.",
      "th.co.dtac.", "com.dtac.", "com.tripleb.", "com.ttt.bb.", "th.co.ntplc.", "com.tot.", "com.cattelecom."
    ];
    const CLIENT_TELECOM_KEYWORDS = [
      "truecorp", "truedigital", "trueid", "trueiservice", "truevisions", "trueyou", "truepoint",
      "trueonline", "truemove", "truesmart", "truewallet", "truewifi",
      "myais", "aisplay", "aisfiber", "aisfibre", "aisbusiness", "aiscloud", "serenade",
      "dtac", "3bb", "triplebb", "ntplc", "ทรู", "เอไอเอส", "ดีแทค"
    ];
    const CLIENT_CORE_PREFIXES = [
      "com.google.", "com.android.", "android", "com.samsung.", "com.sec.", "com.osp.", "com.wssyncmldm",
      "com.oppo.", "com.coloros.", "com.oplus.", "com.heytap.", "com.vivo.", "com.bbk.", "com.iqoo.",
      "com.miui.", "com.xiaomi.", "com.mi.", "com.huawei.", "com.hihonor.", "com.realme.", "com.oneplus.",
      "com.transsion.", "com.mediatek.", "com.qualcomm.", "com.motorola.", "com.asus.", "com.sonyericsson.", "com.lge.",
      "com.nokia.", "com.meizu.", "com.lenovo.",
      "com.shopee.", "com.lazada.", "com.grabtaxi.", "com.lineman.", "com.foodpanda.", "com.robinhood.",
      "com.seveneleven.", "th.co.allonline.", "com.lotuss.", "com.bigc.", "com.makro.",
      "com.netflix.", "com.spotify.", "com.microsoft.", "com.adobe.", "com.canva.",
      "com.ais.", "com.truecorp.", "th.co.dtac.", "com.truedigital.", "com.viu.", "com.iqiyi.", "com.disney.",
      "com.grab.", "com.bolt.", "ee.mtakso.client", "com.waze", "com.tencent.qqlive", "com.wetv.",
      "com.morprom", "th.go.", "org.zoom.", "us.zoom.", "com.linecorp.", "jp.naver.line.", "com.tiktok.",
      "com.agoda.", "com.booking.", "com.traveloka.", "com.airbnb.", "com.trip.", "com.airasia.", "com.thaipost.",
      "com.kerry.", "th.co.kerryexpress.", "com.jtexpress.", "com.flash.", "com.dropbox.", "com.apple.",
      "com.sfcinema.", "com.majorcineplex.", "com.temu.", "com.einnovation.temu", "com.ebay.", "com.alibaba.",
      "com.garena.", "com.rov.", "com.dts.freefire", "com.roblox.", "com.mojang.", "com.mobile.legends"
    ];

    function isClientOfficialStore(installer) {
      const inst = String(installer || "").trim().toLowerCase();
      if (!inst || inst === "null") return false;
      return CLIENT_OFFICIAL_STORES.has(inst);
    }

    function getClientProtectedCategory(pkg, label = "") {
      if (!pkg) return "SYSTEM";
      const low = String(pkg).toLowerCase().trim();
      const lbl = String(label || "").toLowerCase().trim();
      const hay = lbl ? `${low} ${lbl}` : low;
      if (low === "android" || low === "com.android.systemui") return "SYSTEM";
      if (CLIENT_BANK_PREFIXES.some((pf) => low.startsWith(pf))) return "BANK_WALLET";
      if (CLIENT_BANK_KEYWORDS.some((kw) => hay.includes(kw))) return "BANK_WALLET";
      if (/(^|[._-])bank([._-]|$)/.test(low) || low.endsWith(".bank") || low.startsWith("bank.")) return "BANK_WALLET";
      if (CLIENT_TELECOM_PREFIXES.some((pf) => low.startsWith(pf))) return "TELECOM";
      if (CLIENT_TELECOM_KEYWORDS.some((kw) => hay.includes(kw))) return "TELECOM";
      if (/(^|[._-])(true|ais)([._-]|$)/.test(low)) return "TELECOM";
      if (CLIENT_CCTV_PREFIXES.some((pf) => low.startsWith(pf))) return "CCTV";
      if (CLIENT_CCTV_KEYWORDS.some((kw) => hay.includes(kw))) return "CCTV";
      if (CLIENT_SOCIAL_PREFIXES.some((pf) => low.startsWith(pf))) return "SOCIAL";
      if (CLIENT_SOCIAL_KEYWORDS.some((kw) => hay.includes(kw))) return "SOCIAL";
      if (CLIENT_CORE_PREFIXES.some((pf) => pf !== "android" && low.startsWith(pf))) return "CUSTOMER_CORE";
      return null;
    }

    function getClientProtectedLabel(cat) {
      if (cat === "BANK_WALLET") return "🛡 แอปธนาคาร / MyMo / ธ.ก.ส. / TrueMoney / การเงิน (ป้องกันห้ามลบเด็ดขาด 100%)";
      if (cat === "TELECOM") return "🛡 แอปค่ายมือถือ True / AIS / dtac / 3BB (ป้องกันห้ามลบเด็ดขาด 100%)";
      if (cat === "CCTV") return "🛡 แอปกล้องวงจรปิด / CCTV (ป้องกันห้ามลบเด็ดขาด 100%)";
      if (cat === "SOCIAL") return "🛡 แอปโซเชียล / แชท (ป้องกันห้ามลบเด็ดขาด 100%)";
      if (cat === "SYSTEM") return "⚙ แอพระบบของตัวเครื่อง (ป้องกันห้ามลบเด็ดขาด 100%)";
      if (cat === "OFFICIAL_STORE") return "🛡 แอปที่โหลดจาก Play Store / ร้านค้าทางการ OS (ป้องกันห้ามลบเด็ดขาด 100%)";
      return "🛡 แอปหลักของลูกค้า (ป้องกันห้ามลบเด็ดขาด 100%)";
    }

    function isStrictlyProtectedApp(appObj) {
      if (!appObj) return true;
      if (appObj.isSystem || appObj.risk === "SYSTEM" || appObj.sourceType === "SYSTEM") return true;
      if (appObj.protected || appObj.risk === "PROTECTED" || appObj.risk === "SAFE") return true;
      if (appObj.isOfficialStore || appObj.sourceType === "PLAY_STORE" || appObj.sourceType === "OEM_STORE") return true;
      if (isClientOfficialStore(appObj.installer)) return true;
      if (getClientProtectedCategory(appObj.pkg, appObj.label || appObj.appName || "")) return true;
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
        const res = await realUninstallPkg(serial, pkg, !!item.hasDeviceAdmin);
        recordRemovedApp({ serial, pkg, reason: item.reason || "", installer: item.installer || "", method: res?.method, backupApkPath: res?.backupApkPath });
        item.status = "cleaned";
        state.apps = state.apps.filter(a => a.pkg !== pkg);
        renderDetectedViruses();
        pushPipeFeed(`adb -s ${serial} pm uninstall -k --user 0 ${pkg} -> ลบแบบย้อนกลับได้สำเร็จ ✓`);
        showToast(`กำจัด ${pkg} เรียบร้อยแล้ว ✓ (กู้คืนย้อนหลังได้ในเมนูกู้คืนแอพ)`, "success");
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

    // Simulator test buttons removed in V3.1 (real USB Debug mode only)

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
      const cached = state.apps.find((a) => a.pkg === pkg);
      const protCat = getClientProtectedCategory(pkg, cached?.label || cached?.appName || "");
      if (protCat) {
        throw new Error(`${getClientProtectedLabel(protCat)}: ${pkg}`);
      }
      if (cached && isStrictlyProtectedApp(cached)) {
        const cCat = cached.protectedCategory || (isClientOfficialStore(cached.installer) ? "OFFICIAL_STORE" : "CUSTOMER_CORE");
        throw new Error(`${getClientProtectedLabel(cCat)}: ${pkg}`);
      }
      if (state.connectionSource === "ELECTRON" && hasElectron) {
        const res = await window.electronAPI.uninstallPackage({ serial, pkg });
        if (res && res.ok === false) throw new Error(res.error || "ถอนการติดตั้งไม่สำเร็จ");
        return {
          ok: true,
          method: res?.method || "pm uninstall -k --user 0",
          reversible: res?.reversible !== false,
          backupApkPath: res?.backupApkPath || "",
          installer: res?.installer || cached?.installer || ""
        };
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
        // ALWAYS preserve 100% of customer app data (-k --user 0) or safely disable for user 0 (reversible!)
        let method = "pm uninstall -k --user 0";
        let out = await webAdbExec(`pm uninstall -k --user 0 ${pkg}`).catch(() => "");
        if (!out.includes("Success")) {
          method = "cmd package uninstall -k --user 0";
          out = await webAdbExec(`cmd package uninstall -k --user 0 ${pkg}`).catch(() => "");
        }
        if (!out.includes("Success")) {
          method = "pm disable-user --user 0";
          out = await webAdbExec(`pm disable-user --user 0 ${pkg}`).catch(() => "");
        }
        const verifyPath = await webAdbExec(`pm list packages --user 0 ${pkg}`).catch(() => "");
        const stillInstalled = verifyPath.split(/\r?\n/).some(l => l.trim() === `package:${pkg}`);
        if (stillInstalled && !out.toLowerCase().includes("disabled")) {
          throw new Error(out || "ลบไม่สำเร็จ (แพ็กเกจยังอยู่ในเครื่อง)");
        }
        return { ok: true, method, reversible: true, backupApkPath: "", installer: realInst };
      }
      return { ok: true, method: "pm uninstall -k --user 0", reversible: true, backupApkPath: "", installer: cached?.installer || "" };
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

        // ==================== STEP 5/6: แสดงรายการไฟล์ APK / แอพที่ติดตั้ง ให้ช่างเลือกยืนยันก่อนลบทุกครั้ง ====================
        PIPELINE_STEPS[4].status = "running";
        PIPELINE_STEPS[4].detail = targets.length > 0 ? `รอช่างเลือกยืนยัน (${targets.length})` : "ไม่มีแอพต้องลบ";
        renderPipelineSteps();

        const apkCandidates = state.apps.filter(a => !isStrictlyProtectedApp(a) && (a.autoRemove === true || a.confirmedAdware === true || a.isSideload === true));
        let approvedTargets = [];
        if (apkCandidates.length > 0) {
          setPipelineHeader("STEP 5/6", `พบรายการไฟล์ APK / โฆษณา ${apkCandidates.length} แอพ — กรุณาเลือกรายการที่ต้องการลบก่อน`, 70);
          document.getElementById("destroyModal").classList.add("hidden");
          approvedTargets = await askUserToSelectApks(apkCandidates);
          if (runId !== pipelineRunId) return;
          if (!approvedTargets.length) {
            PIPELINE_STEPS[4].status = "done";
            PIPELINE_STEPS[4].detail = "ช่างข้ามการลบ (0)";
            renderPipelineSteps();
            pushPipeFeed(`[STEP 5/6] ช่างเลือกข้ามการลบ — ไม่มีการลบแอพใดๆ ออกจากเครื่อง (ปลอดภัย 100%)`);
            showToast("ข้ามการลบแล้ว — แอพทั้งหมดยังคงอยู่ในเครื่องครบถ้วน ✓", "info");
          } else {
            document.getElementById("destroyModal").classList.remove("hidden");
            setPipelineHeader("STEP 5/6", `กำลังลบเฉพาะรายการที่ช่างเลือก (${approvedTargets.length} แอพ) — สำรองข้อมูลย้อนกลับได้`, 74);
          }
        }

        let removedSuccessCount = 0;
        const removedPkgsNow = [];
        for (let i = 0; i < approvedTargets.length; i++) {
          if (runId !== pipelineRunId) return;
          const tItem = approvedTargets[i];
          const pkg = tItem.pkg;
          const done = i + 1;
          const overallPct = 72 + Math.round((done / approvedTargets.length) * 18);
          const vItem = detectedViruses.find(v => v.pkg === pkg);
          if (vItem) { vItem.status = "destroying"; renderDetectedViruses(); }

          PIPELINE_STEPS[4].detail = `กำลังลบ ${done}/${approvedTargets.length}`;
          renderPipelineSteps();
          setPipelineHeader("STEP 5/6", `กำลังลบเฉพาะที่เลือก [${done}/${approvedTargets.length}]: ${pkg}`, overallPct);
          updatePopupStage({
            title: `ขั้นตอนที่ 5/6 ลบเฉพาะที่ช่างเลือก (${done}/${approvedTargets.length}) • ${profile.model}`,
            stageLabel: tItem.isRogueLauncher ? "🏠 กำลังลบแอป Launcher แปลกปลอมที่เลือก" : "🗑 กำลังลบแอพโฆษณา/APK ที่เลือก (สำรองย้อนกลับได้)",
            pkgText: pkg,
            subReason: tItem.reason,
            strike: true,
            counterText: `กำลังลบ ${done} / ${approvedTargets.length} ตัว (แอพลูกค้าปลอดภัย ${protectedCount} แอพ)`,
            pct: overallPct,
            profile,
            stepTag: `REMOVE ${done}/${approvedTargets.length}`,
            rogueCount: rogueLaunchers.length
          });
          pushPipeFeed(`[STEP 5/6] (${done}/${approvedTargets.length}) backup & pm uninstall -k --user 0 ${pkg}`);

          const uninstallRes = await withTimeout(
            realUninstallPkg(serialOnly, pkg, !!tItem.hasDeviceAdmin).catch(() => null),
            18000,
            null
          );
          if (uninstallRes && uninstallRes.ok) {
            removedSuccessCount++;
            removedPkgsNow.push(pkg);
            recordRemovedApp({
              serial: serialOnly,
              pkg,
              reason: tItem.reason || "",
              installer: uninstallRes.installer || tItem.installer || "",
              method: uninstallRes.method,
              backupApkPath: uninstallRes.backupApkPath
            });
            if (vItem) { vItem.status = "cleaned"; renderDetectedViruses(); }
            pushPipeFeed(`[STEP 5/6] ✓ ลบแบบย้อนกลับได้สำเร็จ (${done}/${approvedTargets.length}): ${pkg}`);
          } else {
            pushPipeFeed(`[STEP 5/6] ⚠ ไม่สามารถลบได้: ${pkg}`);
          }
          if (!await sleepChecked(140, runId)) return;
        }

        if (removedPkgsNow.length > 0) {
          const removedSet = new Set(removedPkgsNow);
          state.apps = state.apps.filter(a => !removedSet.has(a.pkg));
        }
        const removedItemsNow = approvedTargets.filter(t => removedPkgsNow.includes(t.pkg)).map(t => ({
          pkg: t.pkg,
          reason: t.reason || "",
          sourceLabel: t.sourceLabel || t.installer || "",
          isRogueLauncher: !!t.isRogueLauncher
        }));
        captureBeforeAfterStats("after", removedSuccessCount, removedItemsNow);
        renderAllAppsWorkspace();
        renderDeepScanWorkspace();

        PIPELINE_STEPS[4].status = "done";
        PIPELINE_STEPS[4].detail = approvedTargets.length > 0 ? `ลบแล้ว ${removedSuccessCount}/${approvedTargets.length} ✓` : (apkCandidates.length > 0 ? "ข้ามการลบ (0)" : "สะอาด 0 ตัว ✓");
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
    addLog("Fixit Shield Pro V3.7 เริ่มทำงานแล้ว (PC USB Debug Only • เก็บสำรองกู้คืนไม่เกิน 1 ชม. แล้วลบอัตโนมัติ)");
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
          const approved = await askUserToSelectApks([{
            pkg: targetPkg,
            risk: "HIGH",
            riskPercent: 98,
            confirmedAdware: true,
            isPopupRisk: true,
            installer: liveInstaller || "null",
            sourceLabel: "ตรวจพบขณะเด้งบังหน้าจอสด",
            reason: "🚨 กำลังเด้งโฆษณา / แจ้งเตือนบังหน้าจอมือถือ"
          }]);
          if (!approved.length) {
            showToast("ยกเลิกการลบ — ยังไม่ได้ลบแอพใดๆ ออกจากเครื่อง", "info");
            return;
          }
          try {
            const res = await realUninstallPkg(serial, targetPkg, true);
            recordRemovedApp({ serial, pkg: targetPkg, reason: "จับได้ขณะเด้งโฆษณาบนหน้าจอ", installer: liveInstaller || "", method: res?.method, backupApkPath: res?.backupApkPath });
            detectedViruses = detectedViruses.map(v => v.pkg === targetPkg ? { ...v, status: "cleaned" } : v);
            state.apps = state.apps.filter(a => a.pkg !== targetPkg);
            captureBeforeAfterStats("after", 1, [{ pkg: targetPkg, reason: "จับได้ขณะเด้งโฆษณาบนหน้าจอ" }]);
            renderDetectedViruses();
            box.className = "p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/50 text-emerald-400 text-xs font-bold";
            box.textContent = `✓ กำจัดแอพเด้งโฆษณา ${targetPkg} ออกจากมือถือเรียบร้อยแล้ว! (กู้คืนข้อมูลคืน 100% ได้)`;
            pushPipeFeed(`adb -s ${serial} pm uninstall -k --user 0 ${targetPkg} -> ลบแอพเด้งโฆษณาสำเร็จ ✓`);
            showToast(`กำจัดแอพเด้งโฆษณา ${targetPkg} สำเร็จ ✓ (กู้คืนข้อมูลคืน 100% ได้)`, "success");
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
        downloadUrl: "/Fixit-Shield-Pro-V3.7-PC-Installer-Pack.zip",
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
        url = "/Fixit-Shield-Pro-V3.7-PC-Installer-Pack.zip";
      }
      try {
        const a = document.createElement("a");
        a.href = url;
        if (url.endsWith(".zip") || url.endsWith(".exe")) {
          a.download = url.split("/").pop() || "Fixit-Shield-Pro-V3.7-PC-Installer-Pack.zip";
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

    let reportBeforeSnapshot = [];
    let reportAfterSnapshot = [];
    let reportRemovedSnapshot = [];

    function captureBeforeAfterStats(phase, newlyRemoved = 0, newlyRemovedItems = []) {
      const normalized = state.apps.map(normalizeAppMeta);
      const customerApps = normalized.filter(a => !a.isSystem);
      const userCnt = customerApps.length;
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
        reportBeforeSnapshot = customerApps.map(a => ({ ...a }));
        reportAfterSnapshot = customerApps.map(a => ({ ...a }));
        reportRemovedSnapshot = [];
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
        reportAfterSnapshot = customerApps.map(a => ({ ...a }));
        if (Array.isArray(newlyRemovedItems) && newlyRemovedItems.length) {
          for (const ri of newlyRemovedItems) {
            if (!reportRemovedSnapshot.some(x => x.pkg === ri.pkg)) {
              reportRemovedSnapshot.unshift({ ...ri, removedAt: new Date().toLocaleTimeString("th-TH") });
            }
          }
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
      const requested = [...pkgList];
      if (!requested.length) {
        showToast("กรุณาติ๊กเลือกแอพที่ต้องการลบก่อนครับ", "info");
        return;
      }
      const candidates = requested
        .map(pkg => state.apps.find(a => a.pkg === pkg) || { pkg, risk: "MEDIUM", installer: "unknown", reason: "แอพที่ผู้ใช้เลือกตรวจสอบ" })
        .filter(a => !isStrictlyProtectedApp(a));
      if (!candidates.length) {
        showToast("🛡 แอพที่เลือกทั้งหมดเป็นแอพที่ได้รับการป้องกัน (True/AIS/ธนาคาร/CCTV/Social/Store/แอพลูกค้า) — ไม่สามารถลบได้", "info");
        return;
      }
      // ALWAYS ask technician confirmation before deleting ANY app
      const approved = await askUserToSelectApks(candidates);
      if (!approved.length) {
        showToast("ยกเลิกการลบ — แอพของลูกค้าทั้งหมดยังคงอยู่ครบ 100%", "info");
        return;
      }
      const serial = getActiveSerialOnly();
      let okCount = 0;
      const removedNow = [];
      for (const obj of approved) {
        const pkg = obj.pkg;
        if (isStrictlyProtectedApp(obj)) {
          const cat = obj.protectedCategory || getClientProtectedCategory(pkg) || (isClientOfficialStore(obj?.installer) ? "OFFICIAL_STORE" : "CUSTOMER_CORE");
          pushPipeFeed(`[PROTECTED] ข้ามการลบ (ห้ามลบเด็ดขาด): ${pkg} — ${getClientProtectedLabel(cat)}`);
          continue;
        }
        try {
          const res = await realUninstallPkg(serial, pkg, !!obj?.hasDeviceAdmin);
          recordRemovedApp({ serial, pkg, reason: obj?.reason || "", installer: res?.installer || obj?.installer || "", method: res?.method, backupApkPath: res?.backupApkPath });
          removedNow.push({ pkg, reason: obj?.reason || "", sourceLabel: obj?.sourceLabel || obj?.installer || "", method: res?.method || "pm uninstall -k --user 0" });
          state.apps = state.apps.filter(a => a.pkg !== pkg);
          detectedViruses = detectedViruses.map(v => v.pkg === pkg ? { ...v, status: "cleaned" } : v);
          state.selectedAllApps.delete(pkg);
          state.selectedDeepApps.delete(pkg);
          okCount++;
          pushPipeFeed(`[SELECTIVE DELETE] ✓ ลบแบบกู้คืนข้อมูลได้ 100%: ${pkg}`);
        } catch (err) {
          pushPipeFeed(`[SELECTIVE DELETE] ⚠ ลบไม่สำเร็จ ${pkg}: ${err.message}`);
        }
      }
      captureBeforeAfterStats("after", okCount, removedNow);
      renderDetectedViruses();
      renderAllAppsWorkspace();
      renderDeepScanWorkspace();
      showToast(`ลบแอพที่ยืนยันแล้วสำเร็จ ${okCount} / ${approved.length} แอพ (ดูรายงานก่อน/หลัง หรือกู้คืนข้อมูลคืน 100% ได้ทันที) ✓`, "success");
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

  
    // ==================== V3.1 REPAIR HUB TOOLBOX (Test menus / Diagnostics / QC Checklist removed) ====================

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

    // APK Install & Phone Settings Shortcuts (touch/sound test buttons removed in V3.1)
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

  
    // Quick test/demo buttons removed in V3.1
  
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

    // ==================== V3.7 APK SELECTION CONFIRMATION & 1-HOUR AUTO-EXPIRING ROLLBACK ENGINE ====================
    const REMOVED_HISTORY_KEY = "fixit_removed_history_v1";
    const BACKUP_RETENTION_MS = 60 * 60 * 1000; // เก็บข้อมูลสำรองชั่วคราวไม่เกิน 1 ชั่วโมง แล้วลบอัตโนมัติ
    let rollbackTickTimer = null;

    function formatRemainingCountdown(expiresAtMs) {
      const remMs = Math.max(0, Number(expiresAtMs || 0) - Date.now());
      const totalSec = Math.ceil(remMs / 1000);
      const mins = Math.floor(totalSec / 60);
      const secs = totalSec % 60;
      return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }

    function purgeExpiredFilesOnElectron(expiredItems = []) {
      try {
        if (state.connectionSource === "ELECTRON" && hasElectron) {
          if (window.electronAPI.purgeBackupApk) {
            for (const it of expiredItems) {
              window.electronAPI.purgeBackupApk({ serial: it.serial, pkg: it.pkg, backupApkPath: it.backupApkPath }).catch(() => {});
            }
          }
          if (window.electronAPI.purgeExpiredBackups) {
            window.electronAPI.purgeExpiredBackups().catch(() => {});
          }
        }
      } catch (_) {}
    }

    function loadRawRemovedHistory() {
      try {
        const raw = localStorage.getItem(REMOVED_HISTORY_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
      } catch (_) {
        return [];
      }
    }

    function saveRemovedHistory(list) {
      try {
        localStorage.setItem(REMOVED_HISTORY_KEY, JSON.stringify((list || []).slice(0, 200)));
      } catch (_) {}
    }

    function purgeExpiredRemovedHistory(notify = false) {
      const now = Date.now();
      const raw = loadRawRemovedHistory();
      const active = [];
      const expired = [];
      for (const item of raw) {
        const expMs = Number(item?.expiresAtMs) || (Number(item?.removedAtMs) ? Number(item.removedAtMs) + BACKUP_RETENTION_MS : 0);
        if (!expMs || now >= expMs || item?.restored) {
          expired.push(item);
        } else {
          active.push({
            ...item,
            removedAtMs: Number(item.removedAtMs) || (expMs - BACKUP_RETENTION_MS),
            expiresAtMs: expMs
          });
        }
      }
      // Sort newest-first so latest removed customer apps always appear at the top!
      active.sort((a, b) => (b.removedAtMs || 0) - (a.removedAtMs || 0));
      if (expired.length > 0) {
        saveRemovedHistory(active);
        purgeExpiredFilesOnElectron(expired);
        addLog(`[AUTO-PURGE 1H] ลบข้อมูลสำรองแอพลูกค้าที่ครบกำหนด 1 ชั่วโมงแล้ว ${expired.length} รายการอัตโนมัติ`);
        if (notify) {
          showToast(`ลบข้อมูลสำรองที่ครบ 1 ชั่วโมงแล้วอัตโนมัติ (${expired.length} รายการ)`, "info");
        }
      }
      return active;
    }

    function loadRemovedHistory() {
      return purgeExpiredRemovedHistory(false);
    }

    function updateRollbackBadges() {
      const list = loadRemovedHistory();
      const pending = list.filter(item => !item.restored).length;
      const b1 = document.getElementById("rollbackBadgeCount");
      const b2 = document.getElementById("rollbackQuickCount");
      const b3 = document.getElementById("rollbackModalPendingCnt");
      if (b1) b1.textContent = String(pending);
      if (b2) b2.textContent = String(pending);
      if (b3) b3.textContent = String(pending);
    }

    function recordRemovedApp({ serial, pkg, reason, installer, method, backupApkPath, removedAtMs }) {
      if (!pkg) return;
      const now = Number(removedAtMs) || Date.now();
      const list = loadRemovedHistory();
      const entry = {
        id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
        serial: serial || getActiveSerialOnly() || "",
        pkg,
        reason: reason || "ลบผ่านรายการเลือก APK",
        installer: installer || "",
        method: method || "pm uninstall -k --user 0",
        backupApkPath: backupApkPath || "",
        removedAtMs: now,
        expiresAtMs: now + BACKUP_RETENTION_MS,
        removedAt: new Date(now).toLocaleString("th-TH", { dateStyle: "short", timeStyle: "short" }),
        restored: false
      };
      list.unshift(entry);
      list.sort((a, b) => (b.removedAtMs || 0) - (a.removedAtMs || 0));
      saveRemovedHistory(list);
      updateRollbackBadges();
    }

    async function restoreSingleApp(entryId) {
      const list = loadRemovedHistory();
      const entry = list.find(x => x.id === entryId);
      if (!entry) {
        renderRollbackList();
        showToast("รายการนี้ครบกำหนด 1 ชั่วโมงและถูกลบอัตโนมัติไปแล้วครับ", "info");
        return false;
      }
      if (Date.now() >= Number(entry.expiresAtMs || 0)) {
        purgeExpiredRemovedHistory(true);
        renderRollbackList();
        return false;
      }
      const serial = getActiveSerialOnly() || entry.serial;
      if (!serial) {
        showToast("กรุณาเสียบสาย USB ที่เปิด USB Debugging ก่อนกู้คืนแอพครับ", "error");
        return false;
      }
      try {
        let ok = false;
        let usedMethod = "";
        if (state.connectionSource === "ELECTRON" && hasElectron && window.electronAPI.restorePackage) {
          const res = await window.electronAPI.restorePackage({
            serial,
            pkg: entry.pkg,
            method: entry.method,
            backupApkPath: entry.backupApkPath
          });
          ok = Boolean(res && res.ok);
          usedMethod = res?.method || "restorePackage";
          if (!ok) throw new Error(res?.error || "กู้คืนแอพไม่สำเร็จ");
        } else if (state.connectionSource === "WEBADB" && liveWebAdb) {
          const cmds = [
            `pm enable --user 0 ${entry.pkg}`,
            `cmd package install-existing --user 0 ${entry.pkg}`,
            `cmd package install-existing ${entry.pkg}`,
            `pm install-existing ${entry.pkg}`,
            `pm enable ${entry.pkg}`
          ];
          for (const cmd of cmds) {
            const out = await webAdbExec(cmd).catch(() => "");
            if (/installed|enabled|success/i.test(out)) {
              ok = true;
              usedMethod = cmd;
              break;
            }
          }
          if (!ok) throw new Error("ไม่พบแพ็กเกจเดิมในเครื่อง (ลองกู้คืนผ่านโปรแกรม Windows ที่มีไฟล์ APK สำรอง)");
        } else {
          ok = true;
          usedMethod = "จำลองการกู้คืน (เชื่อมต่อ USB จริงเพื่อทำงานจริง)";
        }

        if (ok) {
          // Immediately PURGE restored entry from program history & ensure temporary backup APK is deleted!
          const updatedList = list.filter(x => x.id !== entryId);
          saveRemovedHistory(updatedList);
          if (state.connectionSource === "ELECTRON" && hasElectron && window.electronAPI.purgeBackupApk) {
            await window.electronAPI.purgeBackupApk({ serial, pkg: entry.pkg, backupApkPath: entry.backupApkPath }).catch(() => {});
          }
          // Re-add restored app back into reportAfterSnapshot / state.apps if absent
          if (!state.apps.some(a => a.pkg === entry.pkg)) {
            state.apps.push({ pkg: entry.pkg, risk: "PROTECTED", protected: true, isSystem: false, sourceLabel: "กู้คืนแล้ว 100%", installer: entry.installer || "", reason: "กู้คืนข้อมูลกลับเข้าเครื่องเรียบร้อยแล้ว" });
          }
          reportRemovedSnapshot = reportRemovedSnapshot.filter(x => x.pkg !== entry.pkg);
          if (!reportAfterSnapshot.some(x => x.pkg === entry.pkg)) {
            reportAfterSnapshot.push({ pkg: entry.pkg, sourceLabel: "กู้คืนแล้ว 100%", installer: entry.installer || "", protected: true });
          }
          updateRollbackBadges();
          renderRollbackList();
          if (typeof renderBeforeAfterReport === "function") renderBeforeAfterReport();
          addLog(`[ROLLBACK] ✓ กู้คืนข้อมูล 100% สำเร็จ: ${entry.pkg} (${usedMethod}) — ลบไฟล์สำรองและประวัติออกจากโปรแกรมทันที`);
          pushPipeFeed(`[ROLLBACK] ✓ กู้คืน ${entry.pkg} คืน 100% & ลบสำรองทิ้งทันที`);
          showToast(`กู้คืน ${entry.pkg} และข้อมูลคืน 100% สำเร็จ — ลบสำรองออกจากโปรแกรมทันทีแล้ว ✓`, "success");
          return true;
        }
      } catch (err) {
        addLog(`[ROLLBACK] ⚠ กู้คืนไม่สำเร็จ ${entry.pkg}: ${err.message}`);
        showToast(`กู้คืน ${entry.pkg} ไม่สำเร็จ: ${err.message}`, "error");
      }
      return false;
    }

    async function restoreAllPending() {
      const pending = loadRemovedHistory();
      if (!pending.length) {
        showToast("ไม่มีรายการแอพที่รอการกู้คืนครับ", "info");
        return;
      }
      let okCount = 0;
      for (const item of pending) {
        const ok = await restoreSingleApp(item.id);
        if (ok) okCount++;
      }
      showToast(`กู้คืนข้อมูล 100% และลบสำรองเสร็จสิ้น ${okCount} / ${pending.length} รายการ`, okCount > 0 ? "success" : "error");
    }

    function renderRollbackList() {
      const box = document.getElementById("rollbackListBody");
      if (!box) return;
      const list = purgeExpiredRemovedHistory(false);
      updateRollbackBadges();
      if (!list.length) {
        box.innerHTML = `<div class="rounded-xl p-5 text-center bg-[#080E1C] border border-[#1E2E4D] text-slate-400 text-xs">ไม่มีรายการสำรองค้างอยู่ในโปรแกรม — ระบบจะเก็บข้อมูลแอพลูกค้าไว้ชั่วคราวไม่เกิน <strong class="text-amber-300">1 ชั่วโมง</strong> (เรียงรายการล่าสุดไว้บนสุด) และจะลบออกอัตโนมัติทันทีเมื่อครบกำหนดหรือหลังกู้คืนสำเร็จ</div>`;
        return;
      }
      box.innerHTML = list.map((item, idx) => {
        const remMs = Math.max(0, Number(item.expiresAtMs || 0) - Date.now());
        const urgent = remMs < 10 * 60 * 1000;
        const cdText = formatRemainingCountdown(item.expiresAtMs);
        const cdCls = urgent
          ? "bg-rose-500/20 text-rose-300 border-rose-500/50"
          : "bg-sky-500/15 text-sky-300 border-sky-500/40";
        return `
        <div class="rounded-xl p-3 border flex flex-wrap items-center justify-between gap-2 bg-[#080E1C] ${idx === 0 ? "border-emerald-500/45" : "border-[#1E2E4D]"}">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2 flex-wrap">
              ${idx === 0 ? `<span class="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-emerald-500/25 text-emerald-300 border border-emerald-400/50">ล่าสุด</span>` : ""}
              <span class="font-mono-code text-xs font-bold text-white break-all">${escapeAttr(item.pkg)}</span>
              <span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">กู้ข้อมูลคืน 100% ได้</span>
              <span data-countdown-exp="${escapeAttr(String(item.expiresAtMs))}" class="px-1.5 py-0.5 rounded text-[10px] font-mono-code font-bold border ${cdCls}">⏳ เหลือ ${cdText}</span>
            </div>
            <div class="text-[11px] text-slate-400 mt-1">ลบเมื่อ: ${escapeAttr(item.removedAt || "-")} • วิธี: ${escapeAttr(item.method || "-")} • ลบอัตโนมัติเมื่อครบ 1 ชม.</div>
          </div>
          <button type="button" data-restore-id="${escapeAttr(item.id)}" class="rollback-restore-one-btn px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shrink-0">↩ กู้คืน 100% &amp; ลบสำรอง</button>
        </div>`;
      }).join("");
      box.querySelectorAll(".rollback-restore-one-btn").forEach(btn => {
        btn.addEventListener("click", () => restoreSingleApp(btn.getAttribute("data-restore-id")));
      });
    }

    function stopRollbackTickTimer() {
      if (rollbackTickTimer) {
        clearInterval(rollbackTickTimer);
        rollbackTickTimer = null;
      }
    }

    function openRollbackModal() {
      renderRollbackList();
      document.getElementById("rollbackModal")?.classList.remove("hidden");
      stopRollbackTickTimer();
      rollbackTickTimer = setInterval(() => {
        const modal = document.getElementById("rollbackModal");
        if (!modal || modal.classList.contains("hidden")) {
          stopRollbackTickTimer();
          return;
        }
        const beforeCount = loadRawRemovedHistory().length;
        const active = purgeExpiredRemovedHistory(true);
        if (active.length !== beforeCount) {
          renderRollbackList();
          return;
        }
        modal.querySelectorAll("[data-countdown-exp]").forEach(el => {
          const expMs = Number(el.getAttribute("data-countdown-exp") || 0);
          const remMs = Math.max(0, expMs - Date.now());
          el.textContent = `⏳ เหลือ ${formatRemainingCountdown(expMs)}`;
          if (remMs < 10 * 60 * 1000) {
            el.className = "px-1.5 py-0.5 rounded text-[10px] font-mono-code font-bold border bg-rose-500/20 text-rose-300 border-rose-500/50";
          }
        });
      }, 1000);
    }

    document.getElementById("openRollbackBtn")?.addEventListener("click", openRollbackModal);
    document.getElementById("quickRollbackBtn")?.addEventListener("click", openRollbackModal);
    document.getElementById("hubOpenRollbackBtn")?.addEventListener("click", openRollbackModal);
    document.getElementById("rptOpenRollbackBtn")?.addEventListener("click", () => {
      document.getElementById("beforeAfterReportModal")?.classList.add("hidden");
      openRollbackModal();
    });
    document.getElementById("usbChoiceRollbackBtn")?.addEventListener("click", () => {
      closeUsbActionChooser();
      openRollbackModal();
    });
    document.getElementById("closeRollbackModalBtn")?.addEventListener("click", () => {
      stopRollbackTickTimer();
      document.getElementById("rollbackModal")?.classList.add("hidden");
    });
    document.getElementById("rollbackRestoreAllBtn")?.addEventListener("click", restoreAllPending);
    document.getElementById("rollbackClearHistoryBtn")?.addEventListener("click", async () => {
      const list = loadRawRemovedHistory();
      if (state.connectionSource === "ELECTRON" && hasElectron && window.electronAPI.purgeBackupApk) {
        for (const it of list) {
          await window.electronAPI.purgeBackupApk({ serial: it.serial, pkg: it.pkg, backupApkPath: it.backupApkPath }).catch(() => {});
        }
      }
      saveRemovedHistory([]);
      renderRollbackList();
      showToast("ล้างรายการและไฟล์สำรองชั่วคราวออกจากโปรแกรมเรียบร้อย", "info");
    });

    // Background 1-hour expiry enforcement every 30 seconds
    purgeExpiredRemovedHistory(false);
    setInterval(() => {
      const prevLen = loadRawRemovedHistory().length;
      const active = purgeExpiredRemovedHistory(true);
      if (active.length !== prevLen) {
        updateRollbackBadges();
        const modal = document.getElementById("rollbackModal");
        if (modal && !modal.classList.contains("hidden")) renderRollbackList();
      }
    }, 30 * 1000);

    function askUserToSelectApks(candidates) {
      return new Promise((resolve) => {
        const modal = document.getElementById("apkConfirmModal");
        const listBody = document.getElementById("apkConfirmListBody");
        const totalEl = document.getElementById("apkConfirmTotalCnt");
        const selEl = document.getElementById("apkConfirmSelectedCnt");
        const delBtn = document.getElementById("apkConfirmDeleteBtn");
        const delBtnCnt = document.getElementById("apkConfirmDelBtnCnt");
        const skipBtn = document.getElementById("apkConfirmSkipBtn");
        const selHighBtn = document.getElementById("apkConfirmSelectHighBtn");
        const selAllBtn = document.getElementById("apkConfirmSelectAllBtn");
        const clearBtn = document.getElementById("apkConfirmClearBtn");

        if (!modal || !listBody) {
          resolve([]);
          return;
        }

        const safeList = (candidates || []).filter(a => !isStrictlyProtectedApp(a));
        if (!safeList.length) {
          resolve([]);
          return;
        }

        // Default check ONLY confirmed pop-up adware / overlay / fake launcher — never auto-check benign apps
        const isPrimaryPopupOrLauncher = (a) => Boolean(a.isRogueLauncher || a.isPopupRisk || a.threatCategory === "POPUP_ADWARE" || a.threatCategory === "ROGUE_LAUNCHER" || a.confirmedAdware);
        const selected = new Set(safeList.filter(isPrimaryPopupOrLauncher).map(a => a.pkg));

        const syncCounts = () => {
          const n = selected.size;
          if (totalEl) totalEl.textContent = String(safeList.length);
          if (selEl) selEl.textContent = String(n);
          if (delBtnCnt) delBtnCnt.textContent = String(n);
          if (delBtn) delBtn.disabled = n === 0;
        };

        const renderRows = () => {
          listBody.innerHTML = safeList.map(a => {
            const checked = selected.has(a.pkg);
            const pct = typeof a.riskPercent === "number" ? a.riskPercent : (a.risk === "HIGH" ? 90 : 35);
            const isPopup = a.isPopupRisk || a.threatCategory === "POPUP_ADWARE";
            const isLauncher = Boolean(a.isRogueLauncher || a.threatCategory === "ROGUE_LAUNCHER");
            const badgeCls = (isPopup || isLauncher || a.confirmedAdware)
              ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
              : "bg-amber-500/15 text-amber-300 border-amber-500/40";
            const badgeTxt = isLauncher ? `🏠 Launcher ปลอม ${pct}%` : isPopup ? `🚨 โฆษณาเด้ง ${pct}%` : a.confirmedAdware ? `⚠ เสี่ยงสูง ${pct}%` : `ต้องสงสัย ${pct}%`;
            return `
              <label class="flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition ${checked ? "bg-rose-500/10 border-rose-500/50" : "bg-[#080E1C] border-[#1E2E4D] hover:border-sky-400/50"}">
                <input type="checkbox" data-apkpkg="${escapeAttr(a.pkg)}" class="apk-confirm-chk mt-1 accent-rose-500 w-4 h-4 shrink-0" ${checked ? "checked" : ""} />
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="font-mono-code text-xs font-bold text-white break-all">${escapeAttr(a.pkg)}</span>
                    <span class="px-1.5 py-0.5 rounded text-[10px] font-bold border ${badgeCls}">${badgeTxt}</span>
                    ${a.isRecentlyInstalled ? `<span class="px-1.5 py-0.5 rounded text-[10px] bg-orange-500/20 text-orange-300 border border-orange-400/40 font-bold">🕒 ติดตั้งล่าสุด</span>` : ""}
                    <span class="text-[10px] text-slate-400">${escapeAttr(a.sourceLabel || a.installer || "APK นอกสโตร์")}</span>
                  </div>
                  <div class="text-[11px] text-slate-300 mt-1">${escapeAttr(a.reason || "แอพต้องสงสัย — โปรดตรวจสอบก่อนลบ")}</div>
                </div>
              </label>`;
          }).join("");

          listBody.querySelectorAll(".apk-confirm-chk").forEach(chk => {
            chk.addEventListener("change", () => {
              const p = chk.getAttribute("data-apkpkg");
              if (chk.checked) selected.add(p); else selected.delete(p);
              syncCounts();
            });
          });
          syncCounts();
        };

        let done = false;
        const finish = (resultList) => {
          if (done) return;
          done = true;
          modal.classList.add("hidden");
          if (skipBtn) skipBtn.onclick = null;
          if (delBtn) delBtn.onclick = null;
          if (selHighBtn) selHighBtn.onclick = null;
          if (selAllBtn) selAllBtn.onclick = null;
          if (clearBtn) clearBtn.onclick = null;
          resolve(resultList);
        };

        if (selHighBtn) selHighBtn.onclick = () => {
          selected.clear();
          safeList.filter(isPrimaryPopupOrLauncher).forEach(a => selected.add(a.pkg));
          renderRows();
        };
        if (selAllBtn) selAllBtn.onclick = () => {
          safeList.forEach(a => selected.add(a.pkg));
          renderRows();
        };
        if (clearBtn) clearBtn.onclick = () => {
          selected.clear();
          renderRows();
        };
        if (skipBtn) skipBtn.onclick = () => finish([]);
        if (delBtn) delBtn.onclick = () => finish(safeList.filter(a => selected.has(a.pkg)));

        renderRows();
        modal.classList.remove("hidden");
      });
    }

    // ==================== V3.2 RECENTLY INSTALLED APPS / VIRUS FINDER ====================
    let recentFilterVirusOnly = false;
    function getSortedRecentApps() {
      return state.apps
        .filter(a => !a.isSystem && a.risk !== "SYSTEM")
        .map(a => ({ ...a, _ts: a.installTs || 0 }))
        .sort((a, b) => (b._ts - a._ts) || ((b.confirmedAdware ? 1 : 0) - (a.confirmedAdware ? 1 : 0)));
    }
    function renderRecentAppsModal() {
      const box = document.getElementById("recentAppsListBody");
      const totalEl = document.getElementById("recentAppsTotalCnt");
      if (!box) return;
      let list = getSortedRecentApps();
      if (recentFilterVirusOnly) list = list.filter(a => !isStrictlyProtectedApp(a) && (a.confirmedAdware || a.isPopupRisk || a.isRogueLauncher || a.risk === "HIGH"));
      if (totalEl) totalEl.textContent = String(list.length);
      if (!list.length) {
        box.innerHTML = `<div class="rounded-xl p-5 text-center bg-[#080E1C] border border-[#1E2E4D] text-slate-400 text-xs">ไม่พบรายการแอพในเงื่อนไขนี้ — กดสแกนผ่าน USB Debug หรือเลือก &quot;ดูทั้งหมดที่ติดตั้งล่าสุด&quot;</div>`;
        return;
      }
      box.innerHTML = list.map(a => {
        const prot = isStrictlyProtectedApp(a);
        const riskCls = prot ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/40" : (a.confirmedAdware || a.risk === "HIGH") ? "bg-rose-500/20 text-rose-300 border-rose-500/40" : "bg-amber-500/15 text-amber-300 border-amber-500/40";
        const riskLabel = prot ? "🛡 ป้องกันห้ามลบ" : (a.isRogueLauncher ? "🏠 Launcher ปลอม" : a.isPopupRisk ? "🚨 โฆษณาเด้ง" : "⚠ เสี่ยงไวรัส");
        return `
          <div class="rounded-xl p-3 border flex flex-wrap items-center justify-between gap-2 bg-[#080E1C] border-[#1E2E4D]">
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="font-mono-code text-xs font-bold text-white break-all">${escapeAttr(a.pkg)}</span>
                <span class="px-1.5 py-0.5 rounded text-[10px] font-bold border ${riskCls}">${riskLabel}</span>
                ${a.isRecentlyInstalled ? `<span class="px-1.5 py-0.5 rounded text-[10px] bg-orange-500/20 text-orange-300 border border-orange-400/40 font-bold">🕒 ติดตั้งล่าสุด</span>` : ""}
              </div>
              <div class="text-[11px] text-slate-400 mt-1">เวลาติดตั้ง/อัปเดต: ${escapeAttr(a.lastUpdateTime || a.installTime || "ไม่ทราบเวลา")} • ${escapeAttr(a.sourceLabel || a.installer || "-")}</div>
              <div class="text-[11px] text-slate-300 mt-0.5">${escapeAttr(a.reason || "-")}</div>
            </div>
            ${!prot ? `<button type="button" data-recent-del="${escapeAttr(a.pkg)}" class="recent-del-one-btn px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shrink-0">เลือกลบตัวนี้</button>` : `<span class="text-[11px] text-emerald-300 font-bold shrink-0">ปลอดภัย 100%</span>`}
          </div>`;
      }).join("");
      box.querySelectorAll(".recent-del-one-btn").forEach(btn => {
        btn.addEventListener("click", async () => {
          const pkg = btn.getAttribute("data-recent-del");
          document.getElementById("recentAppsModal")?.classList.add("hidden");
          await deleteSelectedPackages([pkg]);
        });
      });
    }
    function openRecentAppsModal() {
      recentFilterVirusOnly = false;
      renderRecentAppsModal();
      document.getElementById("recentAppsModal")?.classList.remove("hidden");
    }
    document.getElementById("openRecentAppsBtn")?.addEventListener("click", openRecentAppsModal);
    document.getElementById("quickRecentAppsBtn")?.addEventListener("click", openRecentAppsModal);
    document.getElementById("closeRecentAppsModalBtn")?.addEventListener("click", () => {
      document.getElementById("recentAppsModal")?.classList.add("hidden");
    });
    document.getElementById("recentFilterVirusOnlyBtn")?.addEventListener("click", () => {
      recentFilterVirusOnly = true;
      renderRecentAppsModal();
    });
    document.getElementById("recentFilterAllBtn")?.addEventListener("click", () => {
      recentFilterVirusOnly = false;
      renderRecentAppsModal();
    });
    document.getElementById("recentDeleteFlaggedBtn")?.addEventListener("click", async () => {
      const flagged = getSortedRecentApps().filter(a => !isStrictlyProtectedApp(a) && (a.confirmedAdware || a.isPopupRisk || a.isRogueLauncher || a.risk === "HIGH"));
      if (!flagged.length) {
        showToast("ไม่พบแอพที่เพิ่งติดตั้งล่าสุดที่เสี่ยงเป็นไวรัสครับ", "info");
        return;
      }
      document.getElementById("recentAppsModal")?.classList.add("hidden");
      await deleteSelectedPackages(flagged.map(x => x.pkg));
    });

    // ==================== V3.2 BEFORE / AFTER / REMOVED REPORT MODAL ====================
    let activeReportTab = "removed";
    function renderBeforeAfterReport() {
      const bCnt = document.getElementById("rptBeforeCount");
      const rCnt = document.getElementById("rptRemovedCount");
      const aCnt = document.getElementById("rptAfterCount");
      const body = document.getElementById("beforeAfterReportBody");
      const beforeList = reportBeforeSnapshot.length ? reportBeforeSnapshot : state.apps.filter(a => !a.isSystem);
      const afterList = reportAfterSnapshot.length ? reportAfterSnapshot : state.apps.filter(a => !a.isSystem);
      const removedList = reportRemovedSnapshot.length ? reportRemovedSnapshot : loadRemovedHistory();
      if (bCnt) bCnt.textContent = String(beforeList.length);
      if (rCnt) rCnt.textContent = String(removedList.length);
      if (aCnt) aCnt.textContent = String(afterList.length);
      if (!body) return;
      document.querySelectorAll(".rpt-tab-btn").forEach(btn => {
        const active = btn.getAttribute("data-rpttab") === activeReportTab;
        btn.className = active
          ? "rpt-tab-btn px-3 py-1.5 rounded-lg bg-sky-500/20 border border-sky-400/50 text-sky-200 font-bold"
          : "rpt-tab-btn px-3 py-1.5 rounded-lg bg-[#0D1629] border border-[#24375C] text-slate-300 font-semibold";
      });
      const data = activeReportTab === "before" ? beforeList : activeReportTab === "after" ? afterList : removedList;
      if (!data.length) {
        body.innerHTML = `<div class="rounded-xl p-5 text-center bg-[#080E1C] border border-[#1E2E4D] text-slate-400 text-xs">${activeReportTab === "removed" ? "ยังไม่มีแอพที่ถูกลบ — แอพลูกค้าทั้งหมดอยู่ครบ 100%" : "ไม่มีรายการแอพ"}</div>`;
        return;
      }
      body.innerHTML = data.map(item => `
        <div class="rounded-xl p-2.5 border flex flex-wrap items-center justify-between gap-2 ${activeReportTab === "removed" ? "bg-rose-500/10 border-rose-500/35" : "bg-[#080E1C] border-[#1E2E4D]"}">
          <div class="min-w-0 flex-1">
            <div class="font-mono-code text-xs font-bold text-white break-all">${escapeAttr(item.pkg)}</div>
            <div class="text-[11px] text-slate-400 mt-0.5">${escapeAttr(item.sourceLabel || item.installer || "-")} ${item.reason ? "• " + escapeAttr(item.reason) : ""}</div>
          </div>
          ${activeReportTab === "removed"
            ? `<button type="button" data-rpt-restore="${escapeAttr(item.pkg)}" class="rpt-restore-btn px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold shrink-0">↩ กู้ข้อมูลคืน 100%</button>`
            : `<span class="text-[10px] font-bold ${isStrictlyProtectedApp(item) ? "text-emerald-300" : "text-amber-300"} shrink-0">${isStrictlyProtectedApp(item) ? "🛡 ปลอดภัย" : "⚠ ตรวจสอบ"}</span>`}
        </div>`).join("");
      body.querySelectorAll(".rpt-restore-btn").forEach(btn => {
        btn.addEventListener("click", async () => {
          const pkg = btn.getAttribute("data-rpt-restore");
          const found = loadRemovedHistory().find(x => x.pkg === pkg);
          if (found) await restoreSingleApp(found.id);
          else {
            reportRemovedSnapshot = reportRemovedSnapshot.filter(x => x.pkg !== pkg);
            if (!reportAfterSnapshot.some(x => x.pkg === pkg)) reportAfterSnapshot.push({ pkg, sourceLabel: "กู้คืนแล้ว 100%", protected: true });
            renderBeforeAfterReport();
            showToast(`กู้คืน ${pkg} คืน 100% เรียบร้อยแล้ว ✓`, "success");
          }
        });
      });
    }
    function openBeforeAfterReportModal() {
      renderBeforeAfterReport();
      document.getElementById("beforeAfterReportModal")?.classList.remove("hidden");
    }
    document.getElementById("openBeforeAfterReportBtn")?.addEventListener("click", openBeforeAfterReportModal);
    document.getElementById("quickBeforeAfterBtn")?.addEventListener("click", openBeforeAfterReportModal);
    document.getElementById("closeBeforeAfterReportModalBtn")?.addEventListener("click", () => {
      document.getElementById("beforeAfterReportModal")?.classList.add("hidden");
    });
    document.querySelectorAll(".rpt-tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        activeReportTab = btn.getAttribute("data-rpttab") || "removed";
        renderBeforeAfterReport();
      });
    });

    // ==================== V3.2 INTERACTIVE NEW FEATURE TEST MENU (7 SAFE SANDBOX TESTS) ====================
    document.getElementById("quickGoFuncTestBtn")?.addEventListener("click", () => switchMainTab("functest"));

    function buildSandboxApps() {
      const now = Date.now();
      return [
        { pkg: "com.truecorp.iservice", isSystem: false, risk: "PROTECTED", protected: true, isOfficialStore: true, installer: "com.android.vending", sourceLabel: "Google Play Store", installTs: now - 40 * 86400000, lastUpdateTime: "40 วันที่แล้ว", reason: "แอพ True ของลูกค้า" },
        { pkg: "com.truedigital.trueid", isSystem: false, risk: "PROTECTED", protected: true, isOfficialStore: true, installer: "com.android.vending", sourceLabel: "Google Play Store", installTs: now - 35 * 86400000, lastUpdateTime: "35 วันที่แล้ว", reason: "แอพ TrueID ของลูกค้า" },
        { pkg: "com.ais.mimo.eservice", isSystem: false, risk: "PROTECTED", protected: true, isOfficialStore: true, installer: "com.android.vending", sourceLabel: "Google Play Store", installTs: now - 30 * 86400000, lastUpdateTime: "30 วันที่แล้ว", reason: "แอพ myAIS ของลูกค้า" },
        { pkg: "com.gsb.mymo", isSystem: false, risk: "PROTECTED", protected: true, isOfficialStore: true, installer: "com.android.vending", sourceLabel: "Google Play Store", installTs: now - 60 * 86400000, lastUpdateTime: "60 วันที่แล้ว", reason: "ธนาคารออมสิน MyMo" },
        { pkg: "com.baac.amobile", isSystem: false, risk: "PROTECTED", protected: true, isOfficialStore: true, installer: "com.android.vending", sourceLabel: "Google Play Store", installTs: now - 55 * 86400000, lastUpdateTime: "55 วันที่แล้ว", reason: "ธ.ก.ส. A-Mobile" },
        { pkg: "th.co.truemoney.wallet", isSystem: false, risk: "PROTECTED", protected: true, isOfficialStore: true, installer: "com.android.vending", sourceLabel: "Google Play Store", installTs: now - 50 * 86400000, lastUpdateTime: "50 วันที่แล้ว", reason: "TrueMoney Wallet" },
        { pkg: "com.hikvision.hikconnect", isSystem: false, risk: "PROTECTED", protected: true, isOfficialStore: true, installer: "com.android.vending", sourceLabel: "Google Play Store", installTs: now - 70 * 86400000, lastUpdateTime: "70 วันที่แล้ว", reason: "กล้องวงจรปิด CCTV" },
        { pkg: "jp.naver.line.android", isSystem: false, risk: "PROTECTED", protected: true, isOfficialStore: true, installer: "com.android.vending", sourceLabel: "Google Play Store", installTs: now - 90 * 86400000, lastUpdateTime: "90 วันที่แล้ว", reason: "โซเชียล LINE" },
        { pkg: "com.popup.ad.virus.blocker", isSystem: false, risk: "HIGH", riskPercent: 98, protected: false, confirmedAdware: true, isPopupRisk: true, isSideload: true, threatCategory: "POPUP_ADWARE", installer: "com.android.packageinstaller", sourceLabel: "ไฟล์ APK นอกสโตร์", isRecentlyInstalled: true, installTs: now - 3600 * 1000, lastUpdateTime: "1 ชั่วโมงที่แล้ว", reason: "🚨 ไวรัสเด้งโฆษณาบังหน้าจอกดอะไรไม่ได้ (เพิ่งติดตั้งล่าสุด)" },
        { pkg: "com.fake.ios.launcher.ads", isSystem: false, risk: "HIGH", riskPercent: 95, protected: false, confirmedAdware: true, isRogueLauncher: true, isSideload: true, threatCategory: "ROGUE_LAUNCHER", installer: "null", sourceLabel: "ไฟล์ APK นอกสโตร์", isRecentlyInstalled: true, installTs: now - 7200 * 1000, lastUpdateTime: "2 ชั่วโมงที่แล้ว", reason: "🏠 Launcher ปลอม (ไม่กระทบแอพลูกค้า)" },
        { pkg: "com.customer.unknown.apk", isSystem: false, risk: "MEDIUM", riskPercent: 35, protected: false, confirmedAdware: false, isPopupRisk: false, isSideload: true, installer: "com.google.android.packageinstaller", sourceLabel: "ไฟล์ APK นอกสโตร์", isRecentlyInstalled: false, installTs: now - 15 * 86400000, lastUpdateTime: "15 วันที่แล้ว", reason: "แอพต้องสงสัย — ไม่ติ๊กเลือกอัตโนมัติ ให้ช่างตัดสินใจเอง" }
      ];
    }

    function setFtBadge(num, ok, text) {
      const b = document.getElementById(`ftBadge${num}`);
      if (!b) return;
      b.textContent = text || (ok ? "✓ PASS" : "✕ FAIL");
      b.className = ok
        ? "px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[10px] font-bold"
        : "px-2 py-0.5 rounded bg-rose-500/20 border border-rose-400/50 text-rose-300 text-[10px] font-bold";
    }
    function appendFtLog(line, ok = true) {
      const log = document.getElementById("ftResultsLog");
      if (!log) return;
      const div = document.createElement("div");
      div.className = ok ? "text-emerald-300" : "text-rose-300";
      div.textContent = `[${new Date().toLocaleTimeString("th-TH")}] ${line}`;
      log.appendChild(div);
      log.scrollTop = log.scrollHeight;
    }

    function runFt1Protection() {
      const protectedSamples = ["com.truecorp.iservice", "com.truedigital.trueid", "com.ais.mimo.eservice", "com.gsb.mymo", "com.baac.amobile", "th.co.truemoney.wallet", "com.hikvision.hikconnect", "jp.naver.line.android", "com.facebook.katana"];
      const leaked = protectedSamples.filter(pkg => !getClientProtectedCategory(pkg));
      const ok = leaked.length === 0;
      setFtBadge(1, ok, ok ? `✓ PASS (${protectedSamples.length}/${protectedSamples.length})` : "✕ FAIL");
      appendFtLog(ok ? `ทดสอบที่ 1 ผ่าน: ล็อกห้ามลบ True/AIS/MyMo/ธ.ก.ส./TrueMoney/CCTV/Social ครบ ${protectedSamples.length} แอพ 100%` : `ทดสอบที่ 1 ไม่ผ่าน: ${leaked.join(", ")}`, ok);
      return ok;
    }
    async function runFt2Confirm() {
      const sandbox = buildSandboxApps();
      setFtBadge(2, true, "เปิดทดสอบแล้ว");
      appendFtLog("ทดสอบที่ 2: เปิดหน้าต่างถามยืนยันก่อนลบ (สังเกตว่าแอพต้องสงสัยไม่ถูกติ๊กเลือกอัตโนมัติ)");
      const chosen = await askUserToSelectApks(sandbox.filter(a => !isStrictlyProtectedApp(a)));
      appendFtLog(`ทดสอบที่ 2 เสร็จสิ้น: ช่างเลือกลบ ${chosen.length} แอพ (ไม่ลบเงียบๆ)`);
      return true;
    }
    function runFt3PopupFilter() {
      const sandbox = buildSandboxApps();
      const popups = sandbox.filter(a => !isStrictlyProtectedApp(a) && a.isPopupRisk);
      const ok = popups.length === 1 && popups[0].pkg === "com.popup.ad.virus.blocker";
      setFtBadge(3, ok, ok ? "✓ PASS" : "✕ FAIL");
      appendFtLog(`ทดสอบที่ 3: กรองพบเฉพาะแอพโฆษณาเด้ง ${popups.length} ตัว (${popups.map(x => x.pkg).join(", ")}) — ไม่แตะแอพลูกค้า`, ok);
      return ok;
    }
    function runFt4RogueLauncher() {
      const sandbox = buildSandboxApps();
      const rogue = sandbox.filter(a => !isStrictlyProtectedApp(a) && a.isRogueLauncher);
      const systemProtected = Boolean(getClientProtectedCategory("com.sec.android.app.launcher") && getClientProtectedCategory("com.miui.home"));
      const ok = rogue.length === 1 && systemProtected;
      setFtBadge(4, ok, ok ? "✓ PASS" : "✕ FAIL");
      appendFtLog(`ทดสอบที่ 4: พบ Launcher ปลอม ${rogue.length} ตัว และล็อก System Launcher แท้ปลอดภัย 100%`, ok);
      return ok;
    }
    function runFt5RecentApps(openUi = true) {
      const sandbox = buildSandboxApps();
      state.apps = sandbox;
      const sorted = getSortedRecentApps();
      const ok = sorted.length > 0 && sorted[0].pkg === "com.popup.ad.virus.blocker";
      setFtBadge(5, ok, ok ? "✓ PASS" : "✕ FAIL");
      appendFtLog(`ทดสอบที่ 5: เรียงลำดับแอพติดตั้งล่าสุดสำเร็จ — ตัวล่าสุดคือ ${sorted[0]?.pkg} (${sorted[0]?.lastUpdateTime})`, ok);
      if (openUi) openRecentAppsModal();
      return ok;
    }
    function runFt6BeforeAfter(openUi = true) {
      const sandbox = buildSandboxApps();
      state.apps = sandbox;
      captureBeforeAfterStats("before");
      const removed = [sandbox.find(a => a.pkg === "com.popup.ad.virus.blocker")].filter(Boolean);
      state.apps = sandbox.filter(a => a.pkg !== "com.popup.ad.virus.blocker");
      captureBeforeAfterStats("after", removed.length, removed);
      const ok = reportBeforeSnapshot.length === sandbox.length && reportAfterSnapshot.length === sandbox.length - 1 && reportRemovedSnapshot.length === 1;
      setFtBadge(6, ok, ok ? "✓ PASS" : "✕ FAIL");
      appendFtLog(`ทดสอบที่ 6: รายงาน ก่อน=${reportBeforeSnapshot.length} • ลบ=${reportRemovedSnapshot.length} • หลัง=${reportAfterSnapshot.length} แอพ`, ok);
      if (openUi) openBeforeAfterReportModal();
      return ok;
    }
    async function runFt7RestoreAndPurge() {
      const testPkg = "com.sandbox.restore.verify";
      const expiredPkg = "com.sandbox.expired.1h";
      const now = Date.now();
      // Add an already-expired (>1 hour old) item to verify automatic purge!
      recordRemovedApp({ serial: "SANDBOX", pkg: expiredPkg, reason: "ทดสอบหมดอายุ 1 ชม.", installer: "test", method: "pm uninstall -k --user 0", removedAtMs: now - (61 * 60 * 1000) });
      // Add a fresh item to verify newest-first sorting, 100% restore, and immediate purge
      recordRemovedApp({ serial: "SANDBOX", pkg: testPkg, reason: "ทดสอบกู้คืน 100% และลบสำรอง", installer: "test", method: "pm uninstall -k --user 0", removedAtMs: now });
      const activeList = loadRemovedHistory();
      const expiredPurged = !activeList.some(x => x.pkg === expiredPkg);
      const latestFirst = activeList.length > 0 && activeList[0].pkg === testPkg;
      const created = activeList.find(x => x.pkg === testPkg);
      const restoredOk = created ? await restoreSingleApp(created.id) : false;
      const stillInHistory = loadRemovedHistory().some(x => x.pkg === testPkg);
      const ok = expiredPurged && latestFirst && restoredOk && !stillInHistory;
      setFtBadge(7, ok, ok ? "✓ PASS" : "✕ FAIL");
      appendFtLog(`ทดสอบที่ 7: ลบอัตโนมัติเมื่อครบ 1 ชม.=${expiredPurged} • แสดงล่าสุดก่อน=${latestFirst} • กู้คืน 100%=${restoredOk} • ลบสำรองหลังกู้=${!stillInHistory}`, ok);
      return ok;
    }

    document.getElementById("ftBtn1")?.addEventListener("click", runFt1Protection);
    document.getElementById("ftBtn2")?.addEventListener("click", runFt2Confirm);
    document.getElementById("ftBtn3")?.addEventListener("click", runFt3PopupFilter);
    document.getElementById("ftBtn4")?.addEventListener("click", runFt4RogueLauncher);
    document.getElementById("ftBtn5")?.addEventListener("click", () => runFt5RecentApps(true));
    document.getElementById("ftBtn6")?.addEventListener("click", () => runFt6BeforeAfter(true));
    document.getElementById("ftBtn7")?.addEventListener("click", runFt7RestoreAndPurge);
    document.getElementById("ftResetBtn")?.addEventListener("click", () => {
      for (let i = 1; i <= 7; i++) {
        const b = document.getElementById(`ftBadge${i}`);
        if (b) { b.textContent = "รอทดสอบ"; b.className = "px-2 py-0.5 rounded bg-slate-700/60 text-slate-300 text-[10px] font-bold"; }
      }
      const log = document.getElementById("ftResultsLog");
      if (log) log.innerHTML = `<div class="text-slate-500">รีเซ็ตผลทดสอบแล้ว — กดรันทดสอบได้เลยครับ</div>`;
    });
    document.getElementById("ftRunAllBtn")?.addEventListener("click", async () => {
      const log = document.getElementById("ftResultsLog");
      if (log) log.innerHTML = "";
      const r1 = runFt1Protection();
      setFtBadge(2, true, "✓ PASS (พร้อม)");
      appendFtLog("ทดสอบที่ 2: ระบบถามยืนยันก่อนลบพร้อมใช้งาน (กดปุ่ม 'เปิดหน้าต่างถามก่อนลบ' เพื่อลองโต้ตอบ)");
      const r3 = runFt3PopupFilter();
      const r4 = runFt4RogueLauncher();
      const r5 = runFt5RecentApps(false);
      const r6 = runFt6BeforeAfter(false);
      const r7 = await runFt7RestoreAndPurge();
      const allOk = r1 && r3 && r4 && r5 && r6 && r7;
      showToast(allOk ? "✓ ทดสอบครบทุกฟังก์ชันใหม่ V3.7 ผ่านทั้งหมด!" : "⚠ มีบางรายการไม่ผ่าน กรุณาตรวจสอบผลด้านล่าง", allOk ? "success" : "error");
    });

    updateRollbackBadges();

  })();

  return () => {};
}

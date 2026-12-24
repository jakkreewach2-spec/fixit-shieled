import { useEffect } from "react";
import { initFixitShieledEngine } from "./fixitEngine";

function FixitShieldLogo({ idPrefix, className = "w-7 h-7" }: { idPrefix: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${idPrefix}Rim`} x1="10" y1="4" x2="54" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="45%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
        <linearGradient id={`${idPrefix}BodyL`} x1="8" y1="6" x2="34" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="55%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id={`${idPrefix}BodyR`} x1="32" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E40AF" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id={`${idPrefix}Check`} x1="20" y1="22" x2="45" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#A7F3D0" />
        </linearGradient>
      </defs>
      {/* Classic Curved Security Shield — Left Light Facet */}
      <path
        d="M32 5C24.5 10.2 15.8 12.6 10.4 13.4C9.6 13.5 9 14.2 9 15V30.8C9 45.2 18.8 55.1 31.3 59.4C31.5 59.5 31.8 59.5 32 59.5V5Z"
        fill={`url(#${idPrefix}BodyL)`}
      />
      {/* Classic Curved Security Shield — Right Deep Facet */}
      <path
        d="M32 5C39.5 10.2 48.2 12.6 53.6 13.4C54.4 13.5 55 14.2 55 15V30.8C55 45.2 45.2 55.1 32.7 59.4C32.5 59.5 32.2 59.5 32 59.5V5Z"
        fill={`url(#${idPrefix}BodyR)`}
      />
      {/* Metallic Outer Bevel Rim */}
      <path
        d="M32 5C24.5 10.2 15.8 12.6 10.4 13.4C9.6 13.5 9 14.2 9 15V30.8C9 45.2 18.8 55.1 31.3 59.4C31.8 59.6 32.2 59.6 32.7 59.4C45.2 55.1 55 45.2 55 30.8V15C55 14.2 54.4 13.5 53.6 13.4C48.2 12.6 39.5 10.2 32 5Z"
        stroke={`url(#${idPrefix}Rim)`}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Subtle Inner Shield Trim */}
      <path
        d="M32 10.4C26 14.4 19.2 16.5 14.5 17.2V30.6C14.5 41.8 22 49.8 32 53.6C42 49.8 49.5 41.8 49.5 30.6V17.2C44.8 16.5 38 14.4 32 10.4Z"
        stroke="#93C5FD"
        strokeOpacity="0.45"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Crisp Classic Verified Protection Checkmark */}
      <path
        d="M21.5 32.5L28.5 39.5L43.5 24"
        stroke={`url(#${idPrefix}Check)`}
        strokeWidth="4.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function App() {
  useEffect(() => {
    return initFixitShieledEngine();
  }, []);

  return (
    <>
{/* Toast Container */}
  <div id="toastBox" className="fixed bottom-5 right-5 z-[999] flex flex-col gap-2.5 max-w-md pointer-events-none"></div>

  {/* ==================== DESKTOP WINDOW SHELL ==================== */}
  <div id="appShell" className="min-h-screen flex flex-col">
    {/* Native Desktop Title Bar */}
    <div id="desktopTitleBar" className="h-8 bg-[#060B16] border-b border-slate-800/80 px-3 flex items-center justify-between text-[11px] text-slate-400">
      <div className="flex items-center gap-2 font-mono-code tracking-wide">
        <span className="w-2 h-2 rounded-full bg-sky-400"></span>
        <span>FIXIT SHIELD PRO • V3.0 — ANTI-VIRUS ANDROID SUITE</span>
      </div>
      <div className="flex items-center gap-3 text-slate-500">
        <span className="hover:text-slate-200 cursor-pointer">—</span>
        <span className="hover:text-slate-200 cursor-pointer">□</span>
        <span className="hover:text-rose-400 cursor-pointer">×</span>
      </div>
    </div>

    {/* Top Navigation Bar (Matches Reference Image) */}
    <header className="bg-[#0B1222] border-b border-[#1A2845] px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2">
      {/* Left: Logo + SERVER: OK */}
      <div className="flex items-center gap-2.5">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1E3A8A]/90 to-[#0B1528] border border-sky-400/40 shadow-[0_4px_16px_rgba(56,189,248,0.28)] flex items-center justify-center shrink-0">
          <FixitShieldLogo idPrefix="hdrShield" className="w-7 h-7 drop-shadow-[0_2px_6px_rgba(56,189,248,0.45)]" />
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0F192E] border border-[#223457] text-xs font-mono-code">
          <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]"></span>
          <span className="text-slate-300">SERVER :</span>
          <span className="text-emerald-400 font-bold">OK</span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs font-bold text-rose-300">
          <span>พบไวรัส:</span>
          <strong id="topVirusCount" className="text-rose-400 font-mono-code text-sm">0</strong>
        </div>
        <div className="flex items-center gap-1.5 ml-1">
          <button id="navBackBtn" type="button" className="btn-tone-soft px-3 py-1.5 rounded-xl text-xs disabled:opacity-40" title="ย้อนกลับหน้าก่อนหน้า">← ย้อนกลับ</button>
          <button id="navHomeBtn" type="button" className="btn-tone-soft px-3 py-1.5 rounded-xl text-xs" title="กลับหน้าแรก">🏠 หน้าแรก</button>
        </div>
      </div>

      {/* Center: Real-time Progress Pill */}
      <div id="topProgressBar" className="hidden xl:flex flex-1 max-w-2xl mx-2 items-center gap-2.5 px-4 py-1.5 rounded-xl bg-[#0F192E] border border-[#223457] text-xs text-slate-300">
        <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse shrink-0"></span>
        <span id="topProgressText" className="truncate">2/3 เฝ้าตรวจจับแอพ • 3/3 โหลดข้อมูลแอพเพิ่มเติม 442/442 • อ่านได้ 140</span>
      </div>

      {/* Right: View Mode (Auto / PC / Mobile) + ADVANCE MODE + Info + Logout */}
      <div className="flex flex-wrap items-center gap-2">
        <div id="viewModeGroup" className="inline-flex items-center bg-[#080E1C] border border-[#223457] rounded-xl p-0.5 text-[11px] font-bold">
          <button data-vmode="auto" type="button" className="vmode-btn btn-primary-blue px-2.5 py-1 rounded-lg transition">Auto</button>
          <button data-vmode="pc" type="button" className="vmode-btn px-2.5 py-1 rounded-lg text-slate-400 hover:text-white transition">PC</button>
          <button data-vmode="mobile" type="button" className="vmode-btn px-2.5 py-1 rounded-lg text-slate-400 hover:text-white transition">Mobile</button>
        </div>
        <button id="autoPopupToggleBtn" type="button" className="btn-tone-soft px-2.5 py-1.5 rounded-xl text-xs" title="เด้งเมนูอัตโนมัติเมื่อเสียบสาย USB">🔌 Auto-Popup: ON</button>
        <button id="themeToggleBtn" type="button" className="px-2.5 py-1.5 rounded-xl bg-[#0F192E] border border-[#223457] hover:border-sky-400 text-xs font-bold transition">
          ☀ Day
        </button>
        <button id="advanceModeBtn" type="button" className="btn-primary-blue px-4 py-1.5 rounded-xl text-xs font-bold tracking-wide shadow-lg shadow-indigo-500/20 flex items-center gap-1.5 transition">
          <span>➔</span>
          <span>ADVANCE MODE</span>
        </button>
        <button id="aboutBtn" type="button" className="w-8 h-8 rounded-xl bg-[#0F192E] border border-[#223457] hover:border-sky-400 text-slate-300 text-xs flex items-center justify-center">
          i
        </button>
        <button id="topDownloadAppBtn" type="button" className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 hover:bg-emerald-500/25 text-xs font-bold text-emerald-400 transition">⬇ ดาวน์โหลด</button>
        <button id="openAdminPanelBtn" type="button" className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/45 hover:bg-amber-500/25 text-xs font-bold text-amber-300 transition">👑 แอดมิน</button>
        <button id="logoutBtn" type="button" className="px-3 py-1.5 rounded-xl bg-[#0F192E] border border-[#223457] hover:border-rose-400/60 text-slate-200 hover:text-rose-300 text-xs font-medium flex items-center gap-1.5 transition">
          <span>⏻</span>
          <span>ออกจากระบบ</span>
        </button>
      </div>
    </header>

    {/* Main 2-Column Workspace (Left ~28% Phone Mirror / Right ~72% Scanner) */}
    <main id="mainWorkspace" className="flex-1 flex flex-col lg:flex-row p-3 sm:p-4 gap-4 max-w-[1720px] w-full mx-auto">

      {/* V16.0 DEDICATED LEFT SIDEBAR NAVIGATION (SEPARATED PAGES — ZERO CLUTTER) */}
      <nav id="sideNavRail" className="glass-panel shrink-0" aria-label="เมนูหลัก">
        <div className="nav-section-label">🛡 งานสแกนไวรัส</div>
        <button data-tab="connect" type="button" className="main-tab tab-active">
          <span className="text-lg">🛡</span><span>สแกน & กำจัดไวรัส</span>
        </button>
        <button data-tab="allapps" type="button" className="main-tab">
          <span className="text-lg">📦</span><span>แอพทั้งหมด & APK</span>
        </button>
        <button data-tab="deepscan" type="button" className="main-tab">
          <span className="text-lg">🔍</span><span>สแกนละเอียด (เลือกลบ)</span>
        </button>

        <div className="nav-section-label mt-2">🔧 งานซ่อมมือถือ</div>
        <button data-tab="parts" type="button" className="main-tab">
          <span className="text-lg">📱</span><span>อะไหล่เทียบ (จอ/แบต)</span>
        </button>
        <button data-tab="repairhub" type="button" className="main-tab">
          <span className="text-lg">🧰</span><span>เครื่องมือซ่อม & QC</span>
        </button>
        <button data-tab="monthlydebug" type="button" className="main-tab">
          <span className="text-lg">🛠</span><span>สแกนไม่เปิด Debug / รายเดือน</span>
        </button>

        <div className="nav-section-label mt-2">⚙ ระบบ & บัญชี</div>
        <button data-tab="devices" type="button" className="main-tab">
          <span className="text-lg">⚙</span><span>จัดการระบบ & บัญชี</span>
        </button>
        <button data-tab="logs" type="button" className="main-tab">
          <span className="text-lg">📋</span><span>บันทึกการทำงาน (Logs)</span>
        </button>

        <div className="mt-auto pt-3 border-t border-[#24385E] hidden lg:block">
          <button id="togglePhoneMirrorBtn" type="button" className="w-full px-3 py-2.5 rounded-xl bg-sky-500/15 border border-sky-400/40 text-sky-400 font-bold text-xs hover:bg-sky-500/25 transition">
            📱 ซ่อน/แสดงจอมือถือ
          </button>
          <div className="mt-2 px-2 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[11px] text-emerald-400 font-semibold leading-snug">
            🛡 ห้ามลบเด็ดขาด: แอปธนาคารทุกแอป (รวม TrueMoney) • กล้องวงจรปิด • แอปจาก Play Store/Store อื่นๆ — ลบเฉพาะโฆษณาเด้งเท่านั้น
          </div>
        </div>
      </nav>

      {/* LEFT COLUMN: Exact 9:19.2 Smartphone Aspect Ratio Mirror (scrcpy Frame) */}
      <aside id="leftPhoneAside" className="w-full flex flex-col rounded-[18px] border-[1.5px] border-[#2A416B] bg-[#070C17] overflow-hidden shadow-2xl">
        {/* Live Android Screen / scrcpy Embed Target */}
        <div id="phoneMirrorCanvas" className="flex-1 relative bg-gradient-to-br from-[#4A224B] via-[#2B1B42] to-[#171636] p-2.5 flex flex-col justify-between">
          {/* Android Status Bar */}
          <div className="phone-status-bar flex items-center justify-between text-[11px] font-mono-code text-white/85 px-1.5 pt-0.5">
            <span>08:27</span>
            <div className="flex items-center gap-1.5">
              <span>5G</span>
              <span className="px-1.5 rounded bg-emerald-500/85 text-[10px] font-medium text-white">96%</span>
            </div>
          </div>

          {/* Top Pill Switch inside Phone */}
          <div className="flex justify-center mt-2">
            <div className="phone-pill-wrap inline-flex bg-black/30 rounded-full p-0.5 text-[11px]">
              <button id="phoneHomeTab" type="button" className="px-3 py-1 rounded-full bg-white text-slate-900 font-medium">หน้าจอหลัก</button>
              <button id="phoneDevTab" type="button" className="px-3 py-1 rounded-full text-slate-200 font-normal">นักพัฒนา</button>
            </div>
          </div>

          {/* Phone View 1: Brand Standby Showcase (Logo + Program Name, replaces fake app icons) */}
          <div id="phoneHomeGrid" className="my-auto py-8 px-3 flex flex-col items-center justify-center text-center gap-4">
            <div className="relative w-24 h-24 rounded-full bg-gradient-to-b from-sky-500/20 via-blue-600/15 to-emerald-500/10 border border-sky-400/35 shadow-[0_12px_36px_rgba(37,99,235,0.35)] flex items-center justify-center">
              <div className="absolute inset-2 rounded-full bg-sky-400/10 blur-md"></div>
              <FixitShieldLogo idPrefix="phoneShield" className="relative w-16 h-16 drop-shadow-[0_6px_18px_rgba(56,189,248,0.5)]" />
            </div>
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#6284FF]/15 border border-[#6284FF]/40 text-[#6284FF] text-[10px] font-medium tracking-widest uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>INSTANT USB / SCRCPY</span>
              </div>
              <div className="phone-brand-title text-xl font-bold tracking-tight text-white">
                Fixit Shield Pro
              </div>
              <div className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-gradient-to-r from-[#2563EB] to-[#10B981] text-white shadow-sm">
                V3.0
              </div>
              <p className="phone-brand-sub text-xs font-light text-slate-300/85 pt-2 leading-relaxed">
                เสียบสาย USB แล้วพร้อมทำงานทันที<br/>ตรวจจับรุ่นไว &amp; แสดงจอมือถือแบบเรียลไทม์
              </p>
            </div>
          </div>

          {/* Phone View 2: Developer Options (with PC + On-Device Disable) */}
          <div id="phoneDevScreen" className="hidden my-auto bg-[#0D0F14] rounded-2xl p-3 space-y-2 border border-slate-800 text-xs">
            <div className="font-bold text-white border-b border-slate-800 pb-1.5 flex items-center justify-between">
              <span>‹ สำหรับนักพัฒนาซอฟต์แวร์</span>
              <span id="phoneDevStateBadge" className="text-[9px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 font-semibold">เปิดอยู่</span>
            </div>
            <button id="phoneMasterDevToggle" type="button" className="w-full text-left p-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-rose-400 flex justify-between items-center gap-2">
              <div>
                <div className="font-semibold text-white text-[11px]">ใช้งานโหมดนักพัฒนา</div>
                <div id="phoneMasterDevSub" className="text-[9px] text-slate-400">แตะเพื่อสั่งปิดโหมดพัฒนา</div>
              </div>
              <span id="phoneMasterDevTrack" className="w-8 h-4 rounded-full bg-sky-500 flex items-center justify-end p-0.5 transition"><span className="w-3 h-3 rounded-full bg-white"></span></span>
            </button>
            <div className="p-2 rounded-xl bg-slate-900 border border-sky-500/40 flex justify-between items-center gap-2">
              <div>
                <div className="font-semibold text-white text-[11px]">การแก้ไขข้อบกพร่อง USB</div>
                <div className="text-[9px] text-slate-400">USB Debugging</div>
              </div>
              <span id="phoneUsbDebugTrack" className="w-8 h-4 rounded-full bg-sky-500 flex items-center justify-end p-0.5 transition"><span className="w-3 h-3 rounded-full bg-white"></span></span>
            </div>
            <div className="pt-1 space-y-1.5">
              <button id="phoneDisableDevPcBtn" type="button" className="w-full py-1.5 px-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold">
                ⛔ ปิดโหมดพัฒนาผ่านคอม (ADB)
              </button>
              <button id="phoneOpenDevScreenBtn" type="button" className="w-full py-1.5 px-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-[10px] font-semibold">
                📱 เปิดหน้าปิดในตัวเครื่อง
              </button>
            </div>
          </div>

          {/* Android Bottom Nav Bar */}
          <div className="space-y-2">
            <div className="phone-nav-hint bg-white/10 backdrop-blur rounded-full px-3 py-1.5 text-[11px] font-light text-white/70 flex items-center justify-between">
              <span>🛡 โหมดปลอดภัย • 5-Threat Shield</span>
              <span>V3.0</span>
            </div>
            <div className="phone-nav-icons flex items-center justify-around text-white/50 text-xs pt-1">
              <span>▢</span><span>○</span><span>◁</span>
            </div>
          </div>
        </div>

        {/* Bottom Status Strip inside Left Frame */}
        <div className="px-3 py-1.5 bg-[#080E1C] border-t border-[#1D2D4F] text-[11px] text-slate-300 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            การแสดงภาพแบบเรียลไทม์ (scrcpy)
          </span>
          <span className="text-[10px] text-slate-500 font-mono-code">30 FPS</span>
        </div>
      </aside>

      {/* RIGHT COLUMN: Control Panel & Scanner */}
      <section id="rightControlSection" className="w-full lg:w-[73%] flex flex-col gap-3.5">

        {/* Row 1: Hero Title + PREMIUM ACCOUNT Card */}
        <div id="heroAccountRow" className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
          {/* Left Hero Brand Logo + Program Name (Replaces 'สแกนไวรัสง่ายๆ เพียงแค่เชื่อมต่อเรา') */}
          <div className="xl:col-span-6 flex items-center gap-4 px-1 py-1.5">
            <div className="relative w-18 h-18 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-[#1E3A8A]/85 via-[#0F1E3F] to-[#09142B] border border-sky-400/40 shadow-[0_10px_28px_rgba(37,99,235,0.38)] flex items-center justify-center shrink-0">
              <FixitShieldLogo idPrefix="heroShield" className="w-13 h-13 sm:w-14 sm:h-14 drop-shadow-[0_4px_14px_rgba(56,189,248,0.55)]" />
            </div>
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-widest text-sky-400 uppercase mb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>INSTANT USB SHIELD</span>
              </div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-none text-white">
                  Fixit Shield Pro
                </h1>
                <span className="pro-badge-vibrant px-3 py-0.5 rounded-full text-xs font-extrabold tracking-wider bg-gradient-to-r from-[#2563EB] to-[#10B981] text-white shadow">
                  V3.0
                </span>
              </div>
              <p className="text-xs sm:text-sm font-medium text-slate-400 mt-2">
                เสียบสาย USB ปุ๊บ เชื่อมต่อไว แสดงเมนูพร้อมทำงานทันที
              </p>
            </div>
          </div>

          {/* Right PREMIUM ACCOUNT Card (Matches Reference) */}
          <div className="xl:col-span-6 glass-panel rounded-2xl p-4 flex flex-col justify-between shadow-lg">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-sky-400 uppercase">
                  <span>☆</span>
                  <span>PREMIUM ACCOUNT</span>
                </div>
                <div id="accHeaderLine" className="text-sm font-bold text-white mt-1 truncate">
                  FIXIT SHOP DEV • owner@gmail.com
                </div>
                <div id="accSubLine" className="text-[11px] text-slate-400 mt-0.5">
                  คงเหลือ 180 วัน • หมดอายุ 15/06/2027
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button id="topupBtn" type="button" className="btn-primary-blue px-3 py-1.5 rounded-xl text-xs font-bold shadow">
                  เติมวัน
                </button>
                <span id="accBadge" className="px-2.5 py-1.5 rounded-xl bg-[#0B1222] border border-[#2C426E] text-[10px] font-bold text-slate-200 tracking-wider">
                  GOLD
                </span>
              </div>
            </div>

            {/* 5 Tier Boxes */}
            <div id="tierGrid" className="grid grid-cols-5 gap-1.5 mt-3 pt-3 border-t border-[#1D2D4D]"></div>
          </div>
        </div>

        {/* Row 1.5: V15.0 Live Virus & Device Telemetry Strip */}
        <div id="liveTelemetryStrip" className="grid grid-cols-2 xl:grid-cols-4 gap-2.5">
          <div id="kpiCardVirus" className="kpi-card kpi-rose flex items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold text-rose-400">ไวรัสจริงในเครื่อง</span>
                <span id="kpiSourceModeBadge" className="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-slate-900/60 text-sky-300 border border-sky-400/40">PREVIEW</span>
              </div>
              <div id="kpiRealVirusCount" className="text-2xl font-extrabold text-white mt-0.5 leading-none">0 <span className="text-xs font-semibold text-rose-300">ตัว</span></div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-rose-500/25 border border-rose-400/50 flex items-center justify-center text-lg">🦠</div>
          </div>
          <div className="kpi-card kpi-emerald flex items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold text-emerald-400">กำจัดสำเร็จจริง (ยืนยันแล้ว)</div>
              <div id="kpiRealRemovedCount" className="text-2xl font-extrabold text-white mt-0.5 leading-none">0 <span className="text-xs font-semibold text-emerald-300">ตัว</span></div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/25 border border-emerald-400/50 flex items-center justify-center text-lg">✅</div>
          </div>
          <div className="kpi-card kpi-blue flex items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold text-sky-400">แอพลูกค้าปลอดภัย 100%</div>
              <div id="kpiProtectedAppsCount" className="text-2xl font-extrabold text-white mt-0.5 leading-none">0 <span className="text-xs font-semibold text-sky-300">แอพ</span></div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-sky-500/25 border border-sky-400/50 flex items-center justify-center text-lg">🛡</div>
          </div>
          <div className="kpi-card kpi-violet flex items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold text-indigo-300">แอพทั้งหมด (ก่อน → หลัง)</div>
              <div id="kpiTotalBeforeAfter" className="text-xl font-extrabold text-white mt-0.5 leading-none">0 → 0</div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-indigo-500/25 border border-indigo-400/50 flex items-center justify-center text-lg">📦</div>
          </div>
        </div>

        {/* V16.0 Page Title Banner (Cleanly shows current active page name) */}
        <div id="activePageHeader" className="easy-hidden glass-panel rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="activePageTitle" className="text-lg sm:text-xl font-extrabold text-white">🛡 สแกน & กำจัดไวรัส / โฆษณาเด้ง</h2>
            <p id="activePageSub" className="text-xs text-slate-300 mt-0.5">ลบเฉพาะโฆษณาที่เด้งรบกวนหน้าจอเท่านั้น — ห้ามลบแอปธนาคาร (รวม TrueMoney) กล้องวงจรปิด และแอปจาก Play Store/Store อื่นๆ 100%</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button id="subNavBackBtn" type="button" className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#162544] border border-[#355285] hover:border-sky-400 text-slate-200">← ย้อนกลับ</button>
            <button id="subNavHomeBtn" type="button" className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600/20 border border-emerald-400/50 hover:bg-emerald-600/30 text-emerald-300">🏠 หน้าแรก</button>
            <button id="modeUsbBtn" type="button" className="btn-primary-blue px-3.5 py-2 rounded-xl text-xs font-bold">USB</button>
            <button id="modeWifiBtn" type="button" className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#162544] border border-[#355285] text-slate-200 hover:text-white">WI-FI</button>
            <button id="restartAdbBtn" type="button" className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#162544] border border-[#355285] hover:border-sky-400 text-slate-200">↻ รีสตาร์ท ADB</button>
          </div>
        </div>

        {/* V16.0 Compact USB Bar (Visible ONLY on Scanner page) */}
        <div id="quickUsbCard" className="glass-panel rounded-2xl p-3.5 space-y-2.5">
          {/* Inline Compact Nav Strip (Matches 69476.jpg) */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#1E2E4D]">
            <div className="flex flex-wrap items-center gap-1.5">
              <button data-tab="connect" type="button" className="main-tab tab-active">การเชื่อมต่ออุปกรณ์</button>
              <button data-tab="allapps" type="button" className="main-tab">⊞ รายการแอพทั้งหมด</button>
              <button data-tab="deepscan" type="button" className="main-tab">🔍 สแกนละเอียด</button>
              <button data-tab="parts" type="button" className="main-tab">🔧 อะไหล่เทียบ</button>
              <button data-tab="repairhub" type="button" className="main-tab">🧰 เครื่องมือซ่อม</button>
              <button data-tab="monthlydebug" type="button" className="main-tab">🔓 Debug รายเดือน</button>
              <button data-tab="logs" type="button" className="main-tab">📋 Logs</button>
              <button data-tab="devices" type="button" className="main-tab">⚙ Device Manager</button>
            </div>
          </div>
          {/* Line 3: USB Debug Gate & Connected Device Selector */}
          <div id="usbStatusBar" className="flex flex-wrap items-center bg-[#091020] border border-amber-500/40 rounded-xl px-3 py-2 gap-2">
            <span id="usbStatusDot" className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse shrink-0"></span>
            <select id="deviceDropdown" className="flex-1 min-w-[180px] bg-transparent text-xs font-mono-code text-amber-300 focus:outline-none">
              <option value="" className="bg-[#0B1222]">ยังไม่ได้เสียบสาย USB — รออุปกรณ์ที่เปิด USB Debugging...</option>
            </select>
            <span id="usbDebugBadge" className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/40 text-[10px] font-bold text-amber-300">WAIT USB DEBUG</span>
            <span id="connBadgeLabel" className="text-[10px] font-mono-code text-sky-400 font-bold">USB</span>
          </div>

          
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button id="realUsbPlugBtn" type="button" className="btn-primary-blue px-3.5 py-2 rounded-xl text-xs">
              🔌 เชื่อมต่อสาย USB จริง
            </button>
            <button id="checkNoDebugModelBtn" type="button" className="btn-tone-soft px-3.5 py-2 rounded-xl text-xs">
              📱 เช็ครุ่น (ไม่เปิด Debug)
            </button>
            <button id="openMonthlyDebugBtn" type="button" className="px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-400/50 hover:bg-amber-500/25 text-amber-300 text-xs font-bold transition">
              🛠 สแกนไม่เปิด Debug / รายเดือน
            </button>
            <button id="quickTestConnectBtn" type="button" className="btn-tone-soft px-3.5 py-2 rounded-xl text-xs">
              🧪 ทดสอบเชื่อมต่อ (Demo)
            </button>
            <button id="quickTestFullRunBtn" type="button" className="btn-tone-soft px-3.5 py-2 rounded-xl text-xs">
              ⚡ ทดสอบระบบทั้งหมด
            </button>
            <button id="quickGoSysRepairBtn" type="button" className="btn-tone-soft px-3.5 py-2 rounded-xl text-xs">
              🛠 กู้คืนไฟล์ระบบ
            </button>
            <button id="quickOpenFactoryResetBtn" type="button" className="btn-tone-danger px-3.5 py-2 rounded-xl text-xs">
              ⚠ Reset Factory
            </button>
            <button id="disableDevModeBtn" type="button" className="btn-tone-danger px-3.5 py-2 rounded-xl text-xs">
              ⛔ ปิดโหมดนักพัฒนา
            </button>
          </div>
          {/* INSTANT USB DEVICE INFO & EXACT MODEL NAME BANNER (แสดงทันทีแม้ล็อกหน้าจอ / ปิดเครื่องโหมด Boot/Flash / ไม่เปิด Debug) */}
          <div id="noDebugModelCard" className="hidden rounded-2xl bg-[#091224] border-2 border-indigo-400/60 p-3.5 space-y-2.5 shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span id="noDbgStateTag" className="px-2.5 py-0.5 rounded-full bg-indigo-500/25 border border-indigo-400/50 text-indigo-200 text-[11px] font-bold">📱 ตรวจพบสาย USB ทันที</span>
                <span id="noDbgModeBadge" className="text-[11px] text-amber-300 font-semibold">กำลังตรวจสอบสถานะ...</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button id="recheckNoDbgModelBtn" type="button" className="text-[11px] text-sky-300 hover:text-white px-2.5 py-1 rounded-lg bg-[#0D1629] border border-sky-400/40 font-semibold">↻ อ่านรุ่นซ้ำ</button>
                <button id="copyNoDbgModelBtn" type="button" className="text-[11px] text-emerald-300 hover:text-white px-2.5 py-1 rounded-lg bg-[#0D1629] border border-emerald-400/40 font-semibold">📋 คัดลอกชื่อรุ่น</button>
                <button id="noDbgGoPartsBtn" type="button" className="text-[11px] text-amber-300 hover:text-white px-2.5 py-1 rounded-lg bg-[#0D1629] border border-amber-400/40 font-semibold">🔧 อะไหล่เทียบ</button>
                <button id="closeNoDbgCardBtn" type="button" className="text-[11px] text-slate-400 hover:text-white px-2 py-1 rounded-lg bg-[#0D1629] border border-[#1E2E4D]">ซ่อน</button>
              </div>
            </div>
            <div className="rounded-xl bg-[#0D1830] border border-[#2A406B] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide">ชื่อรุ่นมือถือที่ตรวจพบ (Exact Model Name)</div>
                <div id="noDbgModelHero" className="text-lg sm:text-xl font-extrabold text-white tracking-tight break-words">-</div>
              </div>
              <span id="noDbgSourceBadge" className="px-2.5 py-1 rounded-lg bg-sky-500/15 border border-sky-400/40 text-sky-300 text-[11px] font-bold shrink-0">USB PnP</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
              <div className="bg-[#0D1629] rounded-lg px-2.5 py-1.5 border border-[#1E2E4D]">
                <span className="text-[10px] text-slate-400 block">ยี่ห้อ (Brand)</span>
                <strong id="noDbgBrand" className="text-sky-300">-</strong>
              </div>
              <div className="bg-[#0D1629] rounded-lg px-2.5 py-1.5 border border-[#1E2E4D]">
                <span className="text-[10px] text-slate-400 block">รหัสรุ่น / รุ่นย่อย</span>
                <strong id="noDbgModel" className="text-white truncate block">-</strong>
              </div>
              <div className="bg-[#0D1629] rounded-lg px-2.5 py-1.5 border border-[#1E2E4D]">
                <span className="text-[10px] text-slate-400 block">OS / Firmware</span>
                <strong id="noDbgOs" className="text-indigo-300 truncate block">-</strong>
              </div>
              <div className="bg-[#0D1629] rounded-lg px-2.5 py-1.5 border border-[#1E2E4D]">
                <span className="text-[10px] text-slate-400 block">รหัส USB (VID / PID)</span>
                <strong id="noDbgVidPid" className="text-emerald-400 font-mono-code">-</strong>
              </div>
              <div className="bg-[#0D1629] rounded-lg px-2.5 py-1.5 border border-[#1E2E4D] col-span-2 sm:col-span-1">
                <span className="text-[10px] text-slate-400 block">Serial / Device ID</span>
                <strong id="noDbgSerial" className="text-amber-300 font-mono-code truncate block">-</strong>
              </div>
            </div>
            <div className="text-[11px] text-slate-300 bg-[#0D1629] rounded-lg px-3 py-2 border border-amber-500/30">
              <strong className="text-amber-300">คำแนะนำ / วิธีเปิด Debug สำหรับรุ่นนี้:</strong> <span id="noDbgGuide">-</span>
            </div>
          </div>
        
        </div>

        {/* V16.0 Separated System & Developer Tools (Visible ONLY on ⚙ จัดการระบบ & บัญชี page) */}
        <div id="extraSystemToolsRow" className="page-hidden glass-panel rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#24385E]">
            <div>
              <h3 className="text-base font-extrabold text-white">⚙ เครื่องมือตั้งค่าโหมดนักพัฒนา & ทดสอบการเชื่อมต่อ</h3>
              <p className="text-xs text-slate-300">แยกออกจากหน้าสแกนหลักเพื่อไม่ให้รกหน้าจอ</p>
            </div>
            <button id="devGuideBtn" type="button" className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-400/50 hover:bg-amber-500/30">⚙ คู่มือเปิดโหมดนักพัฒนา</button>
          </div>
          {/* Line 2: Send APK helper + Paid Apps Check */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <button id="sendApkBtn" type="button" className="px-3 py-1.5 rounded-xl bg-[#0D1629] border border-[#223457] hover:border-sky-400 text-xs text-slate-200 font-medium">
                📲 ส่ง FIXIT ADB ไปมือถือ
              </button>
              <span className="text-[11px] text-slate-400">สแกน QR เพื่อดาวน์โหลด APK • ใช้ได้แม้ยังไม่เชื่อม ADB</span>
            </div>
            <button id="paidAppsBtn" type="button" className="px-3 py-1.5 rounded-xl bg-[#0D1629] border border-[#223457] hover:border-sky-400 text-xs text-slate-300">
              📱 ตรวจรายการแอพเสียเงิน
            </button>
          </div>

          
          <div className="pt-2 border-t border-[#24385E]">
            <div className="text-xs font-bold text-sky-400 mb-2">🧪 เครื่องมือจำลองเสียบสาย USB (สำหรับทดสอบโปรแกรม)</div>
            <div className="flex flex-wrap items-center gap-2">
              {/* USB Plug-in / Real WebUSB & Simulation Test Controls */}
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            
            
            <button id="simUsbDebugOnBtn" type="button" className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 hover:bg-emerald-500/25 text-emerald-300 text-[11px] font-bold transition">
              ✓ จำลองเสียบ USB (เปิด Debug แล้ว)
            </button>
            <button id="simUsbDebugOffBtn" type="button" className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 hover:bg-amber-500/25 text-amber-300 text-[11px] font-semibold transition">
              ⚠ จำลองเสียบ USB (ยังไม่เปิด Debug)
            </button>
            <button id="simUsbUnplugBtn" type="button" className="px-2.5 py-1.5 rounded-xl bg-[#0D1629] border border-[#223457] hover:border-rose-400 text-slate-300 hover:text-rose-300 text-[11px] font-medium transition">
              ⏏ ถอดสาย USB
            </button>
          </div>

          
            </div>
          </div>
        </div>

        {/* TAB CONTENT: Home QR Wireless Connect Hub + 3-Step Cards + Live Auto Pipeline */}
        <div id="tab-connect" className="space-y-3">
          {/* HOME SCREEN AUTO QR CONNECT HUB (FixitShieldPro-WiFi) */}
          <div id="homeQrConnectHub" className="glass-panel rounded-2xl p-3.5 space-y-2.5 border-emerald-500/40 bg-gradient-to-br from-[#0A182D] via-[#0B162C] to-[#081222]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-[11px] font-extrabold">
                  📶 ชื่อ Wi-Fi โปรแกรม: <span id="homeProgramWifiName" className="font-mono-code text-white">FixitShieldPro-WiFi</span>
                </span>
                <span id="homeNetBadge" className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-600 text-slate-300 text-[10px] font-bold">กำลังตรวจเครือข่าย...</span>
                <span id="homeQrMdnsBadge" className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-600 text-slate-300 text-[10px] font-bold">mDNS: กำลังตรวจ</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <button id="homeStartHotspotBtn" type="button" className="px-2.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-bold shadow">📶 เปิด Wi-Fi โปรแกรม</button>
                <button id="homeAutoHealBtn" type="button" className="px-2.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold shadow">🔧 แก้ปัญหาอัตโนมัติ</button>
                <button id="homeQrFixMdnsBtn" type="button" className="px-2.5 py-1.5 rounded-xl bg-amber-600/90 hover:bg-amber-500 text-white text-[11px] font-bold shadow">🛠 รีเซ็ต mDNS</button>
                <button id="homeQrRefreshBtn" type="button" className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold shadow">↻ QR ใหม่</button>
                <button id="homeCopyBridgeBtn" type="button" className="btn-tone-soft px-2.5 py-1.5 rounded-xl text-[11px]">📋 คัดลอกลิงก์</button>
              </div>
            </div>
            <div className="rounded-xl bg-[#080E1C]/90 border border-sky-500/25 px-3 py-1.5 flex flex-wrap items-center justify-between gap-2">
              <span id="homeQrGlobalStatus" className="text-[11px] text-sky-300 font-semibold">● กำลังเตรียม QR Code และตรวจสอบสถานะการเชื่อมต่อ...</span>
              <span id="homeQrStatusTime" className="text-[10px] text-slate-400 font-mono-code"></span>
            </div>
            <div id="homeAutoHealBox" className="hidden rounded-xl bg-[#080E1C] border border-indigo-400/40 p-2.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-indigo-300">🔧 สถานะแก้ไขการเชื่อมต่ออัตโนมัติ (7 ขั้นตอน)</span>
                <button id="homeAutoHealCloseBtn" type="button" className="text-[10px] text-slate-400 hover:text-white">ซ่อน</button>
              </div>
              <div id="homeAutoHealSteps" className="grid grid-cols-1 md:grid-cols-2 gap-1 text-[10px] text-slate-200"></div>
            </div>

            {/* Live Connected Device Banner (shown automatically as soon as phone scans either QR) */}
            <div id="homeQrConnectedCard" className="hidden rounded-xl bg-emerald-500/15 border border-emerald-400/50 p-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
                  <strong id="homeQrConnTitle" className="text-xs font-extrabold text-emerald-200">เชื่อมต่อมือถือผ่าน QR สำเร็จแล้ว ✓</strong>
                </div>
                <div id="homeQrConnMeta" className="text-[11px] text-slate-200 mt-0.5 truncate">กำลังอ่านข้อมูลเครื่อง...</div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <button id="homeQrAutoScanBtn" type="button" className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold shadow">🛡 สแกนไวรัสทันที</button>
                <button id="homeQrOpenMonthlyBtn" type="button" className="btn-tone-soft px-2.5 py-1.5 rounded-xl text-[11px]">🛠 Safe Mode / MTP</button>
              </div>
            </div>

            {/* Optional Windows Hotspot Join QR (FixitShieldPro-WiFi) */}
            <div id="homeHotspotQrBox" className="hidden rounded-xl bg-[#080E1C] border border-sky-400/45 p-2.5 flex flex-wrap items-center gap-3">
              <div className="bg-white p-1.5 rounded-lg shrink-0 w-24 h-24 flex items-center justify-center">
                <img id="homeHotspotQrImg" alt="FixitShieldPro-WiFi Hotspot QR" className="w-20 h-20 object-contain hidden" />
              </div>
              <div className="min-w-0 flex-1 text-xs space-y-1">
                <div className="font-bold text-sky-300">📶 Wi-Fi โปรแกรมพร้อมใช้งาน: <span id="homeHotspotSsid" className="text-white font-mono-code">FixitShieldPro-WiFi</span></div>
                <div className="text-[11px] text-slate-200">รหัสผ่าน Wi-Fi: <strong id="homeHotspotPass" className="font-mono-code text-emerald-300">-</strong> (สแกน QR เพื่อต่อ Wi-Fi นี้ได้เลย)</div>
                <div id="homeHotspotMsg" className="text-[10px] text-slate-400"></div>
              </div>
            </div>

            {/* Compact Dual Scannable QR Cards right on Home Screen */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {/* Camera QR (Regular Phone Info & No-Debug Cleanup) */}
              <div className="rounded-xl bg-[#080E1C] border border-sky-500/35 p-2.5 flex items-center gap-3">
                <div className="bg-white p-1.5 rounded-xl shrink-0 w-24 h-24 flex items-center justify-center shadow">
                  <img id="homeQrBridgeImg" alt="สแกนด้วยกล้องปกติ" className="w-20 h-20 object-contain hidden" />
                  <span id="homeQrBridgePlaceholder" className="text-[9px] text-slate-600 text-center font-bold">สร้างบน<br/>Windows PC</span>
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="px-1.5 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 text-sky-200 text-[9px] font-bold">สแกนผ่านกล้องปกติ</span>
                    <span id="homeQrBridgeBadge" className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-600 text-slate-300 text-[9px] font-bold">รอสแกน</span>
                  </div>
                  <div className="text-xs font-extrabold text-white">ดูข้อมูลเครื่อง &amp; ตรวจไฟล์ APK ไร้สาย</div>
                  <div id="homeQrBridgeStatus" className="text-[10px] text-slate-300 leading-snug">เปิดกล้องมือถือสแกนได้เลย — ไม่ต้องเปิด USB Debug (รองรับคอมไม่มี Wi-Fi)</div>
                </div>
              </div>

              {/* Wireless Debugging QR (Full 5-Threat Virus Scan & Removal) */}
              <div className="rounded-xl bg-[#080E1C] border border-emerald-500/35 p-2.5 flex items-center gap-3">
                <div className="bg-white p-1.5 rounded-xl shrink-0 w-24 h-24 flex items-center justify-center shadow">
                  <img id="homeQrAdbImg" alt="Wireless Debugging QR" className="w-20 h-20 object-contain hidden" />
                  <span id="homeQrAdbPlaceholder" className="text-[9px] text-slate-600 text-center font-bold">กำลังสร้าง<br/>QR...</span>
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[9px] font-bold">ลบไวรัสไร้สายเต็มระบบ</span>
                    <span id="homeQrAdbBadge" className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-600 text-slate-300 text-[9px] font-bold">กำลังรอสแกน</span>
                  </div>
                  <div className="text-xs font-extrabold text-white">จับคู่ Wireless Debug &amp; สแกนอัตโนมัติ</div>
                  <div id="homeQrAdbStatus" className="text-[10px] text-slate-300 leading-snug">Android 11+: Wireless Debugging → จับคู่ด้วย QR Code (สแกนปุ๊บเริ่มสแกนไวรัสทันที)</div>
                </div>
              </div>
            </div>
          </div>

          {/* AVA5-STYLE 3-STEP ACTION STACK (Exact Match to Reference) */}
          <div id="avaActionStack" className="ava-stack-shell rounded-2xl p-3 space-y-2.5">
            {/* Card 01: สแกนไวรัสด่วน */}
            <div className="ava-step-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                <div className="w-11 h-11 rounded-full bg-amber-500/10 border-2 border-amber-400/75 text-amber-400 flex items-center justify-center text-lg font-extrabold shrink-0 shadow-[0_0_14px_rgba(245,158,11,0.2)]">
                  ✓
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-extrabold text-white">สแกนไวรัสด่วน</h3>
                    <span id="card01Badge" className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-400 text-[10px] font-bold">เสร็จแล้ว</span>
                    <button id="autoScanSwitch" type="button" aria-label="สแกนอัตโนมัติ" className="w-9 h-5 rounded-full bg-rose-400 p-0.5 flex items-center justify-end transition">
                      <span className="w-4 h-4 rounded-full bg-[#0B1222] shadow"></span>
                    </button>
                    <span className="text-[11px] text-slate-400">สแกนอัตโนมัติ</span>
                  </div>
                  <p id="card01Sub" className="text-xs text-slate-400 mt-0.5 truncate">ลบเฉพาะโฆษณาเด้งเท่านั้น • ห้ามลบแอปธนาคาร (รวม TrueMoney) กล้องวงจรปิด และแอปจาก Play Store/Store อื่นๆ 100%</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <div className="text-right pr-1">
                  <div id="card01VirusNum" className="text-2xl font-extrabold text-amber-400 leading-none font-mono-code">0</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">ไวรัสที่พบ</div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button id="rescanBtn" type="button" className="btn-tone-soft px-3.5 py-2 rounded-xl text-xs">
                    ↻ สแกนอีกครั้ง
                  </button>
                  <button id="scanSystemBtn" type="button" className="btn-tone-soft px-3.5 py-2 rounded-xl text-xs">
                    ⚙ สแกนแอพระบบ
                  </button>
                  <button id="deepScanModeBtn" type="button" className="btn-tone-soft px-3.5 py-2 rounded-xl text-xs">
                    🔍 สแกนละเอียด
                  </button>
                </div>
              </div>
            </div>

            {/* Card 02: โหลดข้อมูลแอพเพิ่มเติม */}
            <div className="ava-step-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3 relative overflow-hidden">
              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                <div id="card03StatusBox" className="w-11 h-11 rounded-full bg-[#132240] border border-[#3B5998] text-[#6D8BFF] flex items-center justify-center text-sm font-extrabold font-mono-code shrink-0">
                  02
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-extrabold text-white">โหลดข้อมูลแอพเพิ่มเติม</h3>
                    <span id="card03Badge" className="px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/40 text-sky-300 text-[10px] font-bold">พร้อมใช้งาน</span>
                  </div>
                  <p id="card03Sub" className="text-xs text-slate-400 mt-0.5 truncate">อ่านรายละเอียดแอพทั้งหมดในเครื่อง • แยกกลุ่มแอพผู้ใช้ แอพระบบ และไวรัส</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <div className="text-right pr-1">
                  <div id="card02TotalAppsNum" className="text-2xl font-extrabold text-[#6284FF] leading-none font-mono-code">0</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">แอพทั้งหมด</div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button id="marketSyncBtn" type="button" className="btn-tone-soft px-3.5 py-2 rounded-xl text-xs">
                    ⏻ ปิดใช้งาน OPPO Market
                  </button>
                  <button id="viewAppsBtn" type="button" className="btn-primary-blue px-4 py-2 rounded-xl text-xs font-bold shadow transition">
                    ⊞ ดูรายการแอพ
                  </button>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#162544]">
                <div id="card03Bar" className="h-full bg-gradient-to-r from-[#6284FF] via-[#38BDF8] to-[#34D399] transition-all duration-300" style={{ width: "0%" }}></div>
              </div>
            </div>

            {/* Card 03: ตรวจจับแอพน่าสงสัย (Active Glowing Blue Border) */}
            <div className="ava-step-card-active rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                <div id="card02StatusBox" className="w-11 h-11 rounded-full bg-[#162B54] border-2 border-[#6284FF] text-[#8EA6FF] flex items-center justify-center text-sm font-extrabold font-mono-code shrink-0 shadow-[0_0_16px_rgba(98,132,255,0.35)]">
                  03
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-extrabold text-white">ตรวจจับแอพน่าสงสัย</h3>
                    <span id="card02Badge" className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-400 text-[10px] font-bold">เฝ้าตรวจอยู่</span>
                  </div>
                  <p id="card02Sub" className="text-xs text-emerald-400 mt-0.5 truncate">• กำลังเฝ้าตรวจ • แอพที่ขึ้นบนสุดและไม่อยู่ใน Protect</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button id="removeAllUserBtn" type="button" className="btn-tone-soft px-3 py-1.5 rounded-xl text-[11px]">
                  🛡 ป้องกันธนาคาร/TrueMoney/CCTV/Store 100%
                </button>
                <div className="text-right pr-1">
                  <div id="card03SuspectNum" className="text-2xl font-extrabold text-amber-400 leading-none font-mono-code">0</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">รายการล่าสุด</div>
                </div>
              </div>
            </div>
          </div>

          {/* V1.1 5-THREAT SHIELD ENGINE (5 ชนิดไวรัสและโฆษณาเป้าหมายหลัก) */}
          <div id="fiveThreatShieldPanel" className="glass-panel rounded-2xl p-3 space-y-2 border-[#223557]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#6284FF]/20 border border-[#6284FF]/45 text-[#8EA6FF] text-xs font-extrabold">🛡 5-THREAT SHIELD V3.0</span>
                <span className="text-xs font-bold text-white">ระบบตรวจจับและกำจัดไวรัสโฆษณา 5 ชนิดอัตโนมัติ</span>
              </div>
              <button id="cleanPushAdwareBtn" type="button" className="btn-primary-blue px-3.5 py-1.5 rounded-xl text-xs font-bold shadow transition">
                🔔 ล้างแจ้งเตือนโฆษณาเบราว์เซอร์ (Push Adware)
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <div className="threat-mini-card rounded-xl px-3 py-2 flex items-center justify-between gap-1.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-slate-200 truncate"><span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0"></span>1. ป๊อปอัปเต็มจอ</div>
                  <div className="text-[10.5px] font-light text-slate-400 truncate pl-3">Pop-up Adware</div>
                </div>
                <strong id="cntT1Popup" className="text-base font-semibold text-white shrink-0 font-mono-code">0</strong>
              </div>
              <div className="threat-mini-card rounded-xl px-3 py-2 flex items-center justify-between gap-1.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-slate-200 truncate"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0"></span>2. มัลแวร์โฆษณา</div>
                  <div className="text-[10.5px] font-light text-slate-400 truncate pl-3">Malvertising</div>
                </div>
                <strong id="cntT2Malvert" className="text-base font-semibold text-white shrink-0 font-mono-code">0</strong>
              </div>
              <div className="threat-mini-card rounded-xl px-3 py-2 flex items-center justify-between gap-1.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-slate-200 truncate"><span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0"></span>3. ไฮแจ็กเว็บ</div>
                  <div className="text-[10.5px] font-light text-slate-400 truncate pl-3">Browser Hijacker</div>
                </div>
                <strong id="cntT3Hijack" className="text-base font-semibold text-white shrink-0 font-mono-code">0</strong>
              </div>
              <div className="threat-mini-card rounded-xl px-3 py-2 flex items-center justify-between gap-1.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-slate-200 truncate"><span className="w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0"></span>4. แฝงสปายแวร์</div>
                  <div className="text-[10.5px] font-light text-slate-400 truncate pl-3">Spyware Adware</div>
                </div>
                <strong id="cntT4Spyware" className="text-base font-semibold text-white shrink-0 font-mono-code">0</strong>
              </div>
              <div className="threat-mini-card rounded-xl px-3 py-2 flex items-center justify-between gap-1.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-slate-200 truncate"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>5. แจ้งเตือนเว็บ</div>
                  <div className="text-[10.5px] font-light text-slate-400 truncate pl-3">Push Adware</div>
                </div>
                <strong id="cntT5Push" className="text-base font-semibold text-white shrink-0 font-mono-code">0</strong>
              </div>
            </div>
          </div>

          {/* BEFORE vs AFTER APP COUNT COMPARISON STRIP */}
          <div id="beforeAfterStrip" className="glass-panel rounded-2xl p-3 border-emerald-500/30">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white">📊 สรุปจำนวนแอพในเครื่อง (ก่อนกำจัดไวรัส → หลังกำจัดไวรัส)</span>
              </div>
              <button id="openAllAppsQuickBtn" type="button" className="px-2.5 py-1 rounded-lg bg-[#0D1629] border border-[#24375C] hover:border-sky-400 text-[11px] font-semibold text-sky-300">
                📦 กดดูรายละเอียดแอพทั้งหมด (ระบบ + ผู้ใช้ + APK)
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="rounded-xl bg-[#080E1C] border border-[#1E2E4D] px-3 py-2">
                <div className="text-[10px] text-slate-400">ก่อนกำจัดไวรัส (ทั้งหมด)</div>
                <div id="baBeforeTotal" className="text-base font-extrabold text-sky-300 font-mono-code">0 แอพ</div>
                <div id="baBeforeDetail" className="text-[10px] text-slate-400">ผู้ใช้ 0 • ระบบ 0</div>
              </div>
              <div className="rounded-xl bg-[#080E1C] border border-rose-500/35 px-3 py-2">
                <div className="text-[10px] text-slate-400">กำจัดไวรัส/โฆษณาออกแล้ว</div>
                <div id="baRemovedCount" className="text-base font-extrabold text-rose-400 font-mono-code">0 แอพ</div>
                <div id="baSideloadCount" className="text-[10px] text-amber-300">นอก Play Store / APK: 0</div>
              </div>
              <div className="rounded-xl bg-[#080E1C] border border-emerald-500/40 px-3 py-2">
                <div className="text-[10px] text-slate-400">หลังกำจัดไวรัส (คงเหลือ)</div>
                <div id="baAfterTotal" className="text-base font-extrabold text-emerald-400 font-mono-code">0 แอพ</div>
                <div id="baAfterDetail" className="text-[10px] text-slate-400">ผู้ใช้ 0 • ระบบ 0</div>
              </div>
              <div className="rounded-xl bg-[#080E1C] border border-indigo-500/35 px-3 py-2">
                <div className="text-[10px] text-slate-400">สถานะแอพลูกค้า</div>
                <div id="baProtectedCount" className="text-base font-extrabold text-indigo-300 font-mono-code">ปลอดภัย 100%</div>
                <div className="text-[10px] text-emerald-400">ไม่ลบแอพลูกค้าและข้อมูล</div>
              </div>
            </div>
          </div>

          {/* Live Pipeline & Detected Virus Report (Balanced 2-column row below 3-step cards) */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 items-stretch">
          {/* LIVE AUTOMATED SYSTEM PIPELINE MONITOR */}
          <div id="autoPipelineBox" className="glass-panel rounded-2xl p-3.5 space-y-3 border-sky-500/35">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span id="pipeStatusDot" className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-xs font-bold text-white">ระบบทำงานอัตโนมัติทุกขั้นตอน (Live System Pipeline)</span>
                <span id="pipeOverallBadge" className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[10px] font-mono-code font-bold">WAIT USB</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button id="runFullAutoBtn" type="button" className="btn-primary-blue px-3 py-1 rounded-lg text-[11px] font-bold shadow">▶ รันอัตโนมัติใหม่</button>
                <button id="stopAutoBtn" type="button" className="px-2.5 py-1 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-300 hover:bg-rose-500/25 text-[11px] font-semibold">■ หยุด</button>
              </div>
            </div>

            {/* 5-Step Status Stepper */}
            <div id="pipeStepsGrid" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 text-[10px]"></div>

            {/* Active Step Detail & Overall Progress Bar */}
            <div className="bg-[#080E1C] border border-[#1D2D4D] rounded-xl p-2.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span id="pipeCurrentAction" className="text-amber-300 font-medium truncate">รอเสียบสาย USB เข้ากับมือถือที่เปิด USB Debugging แล้วเท่านั้น (จะเริ่มสแกนอัตโนมัติทันที)</span>
                <span id="pipeOverallPct" className="text-emerald-400 font-mono-code font-bold shrink-0">0%</span>
              </div>
              <div className="w-full h-1.5 bg-[#15223B] rounded-full overflow-hidden">
                <div id="pipeOverallBar" className="h-full bg-gradient-to-r from-sky-500 via-indigo-400 to-emerald-400 transition-all duration-300" style={{ width: "0%" }}></div>
              </div>
              <div id="pipeLiveFeed" className="font-mono-code text-[10px] text-slate-400 space-y-0.5 max-h-28 overflow-y-auto pt-1">
                <div>[SYSTEM] รอคำสั่งเริ่มต้นการทำงานอัตโนมัติ...</div>
              </div>
            </div>
          </div>

          {/* DETECTED VIRUS SUMMARY & LIST (แสดงจำนวนไวรัสและรายชื่อไวรัสที่พบ) */}
          <div id="detectedVirusBox" className="glass-panel rounded-2xl p-3.5 space-y-2.5 border-rose-500/35">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-[0_0_8px_#f43f5e]"></span>
                <h3 className="text-xs font-bold text-white">รายงานไวรัสและแอพโฆษณาที่ตรวจพบ</h3>
              </div>
              <button id="catchLiveAdBtn" type="button" className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold shadow-md transition">
                🎯 จับแอพโฆษณาที่กำลังเด้งบนหน้าจอตอนนี้
              </button>
            </div>
            <div id="liveAdCatchBox" className="hidden p-2.5 rounded-xl bg-rose-500/15 border-2 border-rose-500 flex flex-wrap items-center justify-between gap-2 text-xs"></div>
            {/* Big Prominent Virus Count KPI Cards */}
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-rose-500/10 border border-rose-500/40 px-3 py-2 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-rose-200">จำนวนไวรัสที่พบ</span>
                <strong id="vCountFound" className="text-xl font-extrabold font-mono-code text-rose-400">0</strong>
              </div>
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/40 px-3 py-2 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-emerald-200">กำจัดแล้ว</span>
                <strong id="vCountCleaned" className="text-xl font-extrabold font-mono-code text-emerald-400">0</strong>
              </div>
              <div className="rounded-xl bg-amber-500/10 border border-amber-500/40 px-3 py-2 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-amber-200">ไวรัสคงเหลือ</span>
                <strong id="vCountRemain" className="text-xl font-extrabold font-mono-code text-amber-300">0</strong>
              </div>
            </div>
            <div id="detectedVirusList" className="space-y-1.5 max-h-44 overflow-y-auto pr-1 text-xs">
              <div className="text-center py-3 text-slate-500 bg-[#080E1C] rounded-xl border border-[#1A2845]">
                กำลังรอผลการสแกนไวรัส...
              </div>
            </div>
          </div>

          </div>

          {/* Advance Mode Panel */}
          <div id="advancePanel" className="hidden glass-panel rounded-2xl p-4 space-y-2 border-indigo-500/40">
            <div className="text-xs font-bold text-indigo-300">ADVANCE MODE — ADB Command Console</div>
            <form id="adbCmdForm" className="flex gap-2">
              <input id="adbCmdInput" type="text" placeholder="adb shell pm list packages -3" className="flex-1 bg-[#080E1C] border border-[#24375C] rounded-xl px-3 py-2 text-xs font-mono-code text-emerald-300 focus:outline-none focus:border-sky-400" />
              <button type="submit" className="btn-primary-blue px-4 py-2 rounded-xl text-xs font-bold">Execute</button>
            </form>
            <pre id="adbCmdOut" className="bg-[#080E1C] border border-[#1A2845] rounded-xl p-2.5 text-[11px] font-mono-code text-slate-300 max-h-28 overflow-y-auto">พร้อมรับคำสั่ง ADB (Desktop Engine)</pre>
          </div>
        </div>

        {/* TAB CONTENT: Logs */}
        {/* TAB CONTENT: ALL APPS & APK INSPECTOR (แอพทั้งหมดในเครื่อง ทั้งระบบ + ผู้ใช้ + APK) */}
        <div id="tab-allapps" className="hidden space-y-4 pb-16 relative">
          {/* Top Title + Wide Search Bar (Matches 69477.jpg) */}
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white shrink-0">รายการแอพทั้งหมด</h2>
            <div className="flex-1 flex items-center gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
                <input id="allAppsSearchInput" type="text" placeholder="ค้นหาชื่อแอพหรือแพ็กเกจ..." className="w-full rounded-xl pl-10 pr-4 py-2.5 text-sm border focus:outline-none focus:border-sky-400" />
              </div>
              <button id="allAppsRefreshBtn" type="button" className="px-4 py-2.5 rounded-xl bg-[#101C33] border border-[#2B426D] hover:border-sky-400 text-xs font-bold text-sky-300 shrink-0">↻ รีเฟรช</button>
              <button id="allAppsDeleteSelectedBtn" type="button" className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow shrink-0">🗑 ลบที่เลือก (<span id="allAppsSelectedCnt">0</span>)</button>
            </div>
          </div>

          {/* Filter Tabs + Color Border Legend (Matches 69477.jpg!) */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div id="allAppsFilterBar" className="flex flex-wrap items-center gap-1.5">
              <button data-appfilter="USER" type="button" className="app-filter-btn btn-primary-blue px-3.5 py-2 rounded-xl text-xs font-bold">⊞ USER APP <span id="cntFilterUser">0</span></button>
              <button data-appfilter="SYSTEM" type="button" className="app-filter-btn px-3.5 py-2 rounded-xl bg-[#101C33] border border-[#24385E] text-slate-200 text-xs font-bold">⚙ SYSTEM APP <span id="cntFilterSys">0</span></button>
              <button data-appfilter="APK" type="button" className="app-filter-btn px-3.5 py-2 rounded-xl bg-[#101C33] border border-emerald-500/40 text-emerald-300 text-xs font-bold">📦 APK ผู้ใช้ <span id="cntFilterApk">0</span></button>
              <button data-appfilter="THREAT" type="button" className="app-filter-btn px-3.5 py-2 rounded-xl bg-[#101C33] border border-rose-500/45 text-rose-400 text-xs font-bold">🚨 ไวรัส/โฆษณา <span id="cntFilterThreat">0</span></button>
              <button data-appfilter="ALL" type="button" className="app-filter-btn px-3.5 py-2 rounded-xl bg-[#101C33] border border-[#24385E] text-slate-300 text-xs font-bold">ทั้งหมด <span id="cntFilterAll">0</span></button>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="text-slate-400">กรอบสี:</span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/15 border border-rose-500 text-rose-400">● ขอบแดง: ไวรัส</span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400 text-emerald-400">● ขอบเขียว: ปกป้อง/APK</span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-500/15 border border-blue-500 text-sky-400">● ขอบน้ำเงิน: แอพระบบ</span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-500/15 border border-purple-500 text-purple-300">● ขอบม่วง: ซ่อนไอคอน</span>
            </div>
          </div>

          {/* 4-Column Color-Bordered App Cards Grid */}
          <div id="allAppsListBody" className="app-card-grid"></div>

          {/* Floating Bottom Multi-Select Action Bar (Matches 69477.jpg!) */}
          <div id="allAppsFloatingBar" className="hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-40 glass-panel rounded-2xl px-4 py-2.5 flex items-center gap-3 shadow-[0_12px_36px_rgba(0,0,0,0.6)] border-sky-400/50">
            <span className="text-xs font-bold text-white">เลือกแล้ว <strong id="floatSelectedCnt" className="text-sky-400">0</strong> แอพ</span>
            <button id="floatDeleteBtn" type="button" className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold">🗑 ลบที่เลือก</button>
            <button id="floatClearBtn" type="button" className="px-2.5 py-1.5 rounded-xl bg-[#162544] text-slate-200 hover:text-white text-xs font-bold">✕</button>
          </div>
        </div>

        {/* TAB CONTENT: DEEP SCAN & SELECTIVE DELETE (สแกนละเอียด เลือกรายการแอพที่จะลบ) */}
        <div id="tab-deepscan" className="hidden glass-panel rounded-2xl p-4 space-y-3 border-amber-500/35">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white">🔍 โหมดสแกนละเอียด (Deep Scan & Selective Delete)</h3>
              <p className="text-[11px] text-slate-400">สแกนครบทุกแอพโดยยังไม่ลบอัตโนมัติ — แสดงเปอร์เซ็นต์ความเสี่ยง (0-100%) และแหล่งติดตั้ง APK เพื่อให้ช่างเช็คแอพและติ๊กเลือกลบเฉพาะตัวที่ต้องการ</p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button id="startDeepScanBtn" type="button" className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold shadow">🔍 เริ่มสแกนละเอียดทันที</button>
              <button id="deepSelectThreatsBtn" type="button" className="px-3 py-1.5 rounded-xl bg-[#0D1629] border border-rose-500/40 text-rose-300 text-xs font-semibold">☑ ติ๊กเฉพาะแอพเสี่ยงสูง</button>
              <button id="deepClearSelectBtn" type="button" className="px-3 py-1.5 rounded-xl bg-[#0D1629] border border-[#24375C] text-slate-300 text-xs font-semibold">☐ ล้างการเลือก</button>
              <button id="deepDeleteSelectedBtn" type="button" className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow">🗑 ลบแอพที่ติ๊กเลือก (<span id="deepSelectedCnt">0</span>)</button>
            </div>
          </div>

          <div id="deepScanSummaryBar" className="rounded-xl bg-[#080E1C] border border-[#1E2E4D] px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
            <span className="text-slate-300">กดปุ่ม <strong>"🔍 เริ่มสแกนละเอียดทันที"</strong> เพื่อตรวจสอบทุกแอพพร้อมคำนวณเปอร์เซ็นต์ความเสี่ยงก่อนเลือกลบ</span>
            <span id="deepScanStatusBadge" className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[10px] font-bold">READY</span>
          </div>

          <div id="deepScanListBody" className="space-y-2 max-h-[520px] overflow-y-auto pr-1"></div>
        </div>

        {/* TAB CONTENT: REPAIR PARTS & CROSS-MODEL COMPATIBILITY (เมนูซ่อมแซม & เช็คอะไหล่เทียบ หน้าจอ / แบต / โมเดลใช้ร่วมกัน) */}
        <div id="tab-parts" className="hidden glass-panel rounded-2xl p-4 space-y-3 border-emerald-500/35">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white">🔧 เมนูซ่อมแซม & ตารางเทียบอะไหล่ (หน้าจอ / แบตเตอรี่ / โมเดลที่ใช้ร่วมกันได้)</h3>
              <p className="text-[11px] text-slate-400">ค้นหาด้วยชื่อรุ่น รหัสโมเดล (เช่น SM-A546, 23129RN51X, CPH2591, V2310) หรือรหัสแบต (EB-BA546ABY, BN5R, BLP805, BA01)</p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button id="partsLookupConnectedBtn" type="button" className="btn-primary-blue px-3 py-1.5 rounded-xl text-xs font-bold shadow">📱 ดึงรุ่นจากเครื่องที่เสียบสาย</button>
              <button id="partsToggleAddBtn" type="button" className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/50 hover:bg-emerald-500/25 text-emerald-300 text-xs font-bold">➕ เพิ่มรุ่น/อะไหล่ของร้าน</button>
            </div>
          </div>

          {/* Add Custom Shop Part Form */}
          <form id="partsAddForm" className="hidden rounded-xl bg-[#080E1C] border border-emerald-500/40 p-3 space-y-2 text-xs">
            <div className="font-bold text-emerald-300">➕ เพิ่มข้อมูลอะไหล่เทียบของร้าน (บันทึกถาวรในเครื่อง)</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select id="partAddBrand" className="bg-[#0D1629] border border-[#24375C] rounded-lg px-2.5 py-1.5 text-white">
                <option value="Samsung">Samsung</option>
                <option value="Xiaomi / Redmi">Xiaomi / Redmi</option>
                <option value="OPPO / realme">OPPO / realme</option>
                <option value="vivo">vivo</option>
                <option value="OnePlus">OnePlus</option>
                <option value="อื่นๆ">อื่นๆ (Infinix / Tecno / iPhone)</option>
              </select>
              <input id="partAddModel" type="text" required placeholder="ชื่อรุ่นหลัก เช่น Redmi A3" className="bg-[#0D1629] border border-[#24375C] rounded-lg px-2.5 py-1.5 text-white" />
              <input id="partAddCode" type="text" required placeholder="รหัสโมเดล เช่น 23129RN51X" className="bg-[#0D1629] border border-[#24375C] rounded-lg px-2.5 py-1.5 text-white font-mono-code" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input id="partAddScreen" type="text" required placeholder="📱 หน้าจอที่ใช้ร่วมกันได้ เช่น Redmi A3 / A3x / POCO C61 (IPS 6.71)" className="bg-[#0D1629] border border-[#24375C] rounded-lg px-2.5 py-1.5 text-white" />
              <input id="partAddBattery" type="text" required placeholder="🔋 รหัสแบต & รุ่นใช้ร่วมกัน เช่น BN5R (5000mAh) • Redmi A3 / POCO C61" className="bg-[#0D1629] border border-[#24375C] rounded-lg px-2.5 py-1.5 text-white" />
            </div>
            <div className="flex items-center justify-between gap-2">
              <input id="partAddNote" type="text" placeholder="หมายเหตุช่าง (เช่น ระวังแพรจอ / เช็คขั้วแบตก่อนวาง)" className="flex-1 bg-[#0D1629] border border-[#24375C] rounded-lg px-2.5 py-1.5 text-white" />
              <button type="submit" className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold">บันทึกข้อมูล</button>
            </div>
          </form>

          {/* Search + Brand Filters */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div id="partsBrandFilterBar" className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <button data-pbrand="ALL" type="button" className="parts-brand-btn px-2.5 py-1 rounded-lg bg-sky-500/20 border border-sky-400 text-sky-300 font-bold">ทั้งหมด</button>
              <button data-pbrand="Samsung" type="button" className="parts-brand-btn px-2.5 py-1 rounded-lg bg-[#0D1629] border border-[#24375C] text-slate-300 font-semibold">Samsung</button>
              <button data-pbrand="Xiaomi / Redmi" type="button" className="parts-brand-btn px-2.5 py-1 rounded-lg bg-[#0D1629] border border-[#24375C] text-slate-300 font-semibold">Xiaomi / Redmi</button>
              <button data-pbrand="OPPO / realme" type="button" className="parts-brand-btn px-2.5 py-1 rounded-lg bg-[#0D1629] border border-[#24375C] text-slate-300 font-semibold">OPPO / realme</button>
              <button data-pbrand="vivo" type="button" className="parts-brand-btn px-2.5 py-1 rounded-lg bg-[#0D1629] border border-[#24375C] text-slate-300 font-semibold">vivo</button>
              <button data-pbrand="OnePlus" type="button" className="parts-brand-btn px-2.5 py-1 rounded-lg bg-[#0D1629] border border-[#24375C] text-slate-300 font-semibold">OnePlus</button>
            </div>
            <input id="partsSearchInput" type="text" placeholder="ค้นหารุ่น / รหัสโมเดล / รหัสแบต / หน้าจอ..." className="w-full sm:w-72 bg-[#080E1C] border border-[#24375C] rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-400" />
          </div>

          {/* Parts Compatibility Cards Grid */}
          <div id="partsListGrid" className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[520px] overflow-y-auto pr-1"></div>
        </div>

        {/* TAB CONTENT: REPAIR HUB & SYSTEM TOOLBOX (เมนูรวมระบบ จัดการเครื่องมือ และใบรับซ่อม/QC 10 จุด) */}
        <div id="tab-repairhub" className="hidden space-y-3">
          {/* V1 SYSTEM FILE REPAIR (MODEL-AWARE) & FACTORY RESET PANEL */}
          <div id="sysRepairAndResetSection" className="grid grid-cols-1 xl:grid-cols-12 gap-3.5">
            {/* Left (7 cols): Model-Aware System File Inspector & Repair */}
            <div className="xl:col-span-7 rounded-2xl bg-[#0B1324] border border-cyan-500/45 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-base font-extrabold text-cyan-300">🛠 กู้คืนไฟล์ระบบตามรุ่นที่เชื่อมต่อ USB (System File Repair)</h4>
                  <p className="text-xs text-slate-300 mt-0.5">ตรวจสอบไฟล์ระบบที่เสียหาย/ถูกปิด/ถอนออกจาก User 0 แยกตามยี่ห้อ (Samsung, Xiaomi, OPPO, realme, vivo) และซ่อมแซมโดยไม่ลบข้อมูลลูกค้า</p>
                </div>
                <span id="sysRepairModelBadge" className="px-3 py-1 rounded-xl bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-xs font-bold">รอเชื่อมต่อ USB</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button id="btnInspectSysHealth" type="button" className="btn-primary-blue px-4 py-2 rounded-xl text-xs font-bold shadow">🔍 1. ตรวจสอบไฟล์ระบบที่เสียหาย</button>
                <button id="btnRepairSysFiles" type="button" className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow">🛠 2. กู้คืนและซ่อมแซมระบบทันที</button>
              </div>

              <div id="sysHealthSummaryBox" className="rounded-xl bg-[#080E1C] border border-[#223557] p-3 text-xs text-slate-300 space-y-2">
                <div>กดปุ่ม <strong>"🔍 1. ตรวจสอบไฟล์ระบบที่เสียหาย"</strong> เพื่อตรวจเช็กไฟล์ระบบหลัก Launcher ระบบ WebView และความจุของรุ่นที่เสียบสาย USB</div>
              </div>
            </div>

            {/* Right (5 cols): Factory Reset (2-Step Safe Protection) */}
            <div className="xl:col-span-5 rounded-2xl bg-[#160B14] border border-rose-500/50 p-4 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-base font-extrabold text-rose-400">⚠ Reset Factory คืนค่าโรงงาน</h4>
                  <span className="px-2 py-0.5 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-300 text-[10px] font-bold">ยืนยัน 2 ขั้นตอน</span>
                </div>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                  ล้างเครื่องกลับสู่ค่าเริ่มต้นจากโรงงานผ่านสาย USB รองรับการรีบูตเข้า <strong>Recovery Mode</strong>, เปิดหน้า <strong>Factory Reset บนมือถือ</strong>, หรือส่งคำสั่งรีเซ็ตผ่าน ADB
                </p>
                <div className="mt-2.5 rounded-xl bg-rose-500/10 border border-rose-500/35 px-3 py-2 text-xs text-rose-300 font-semibold">
                  🚨 คำเตือน: การคืนค่าโรงงานจะลบข้อมูล รูปภาพ และแอพทั้งหมดในเครื่อง กรุณาสำรองข้อมูลลูกค้าก่อนทุกครั้ง
                </div>
              </div>
              <button id="openFactoryResetModalBtn" type="button" className="w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-extrabold shadow-lg transition">
                ⚠ เปิดหน้าต่าง Reset Factory คืนค่าโรงงาน
              </button>
            </div>
          </div>

          {/* Row A: Hardware & Battery Diagnostics */}
          <div className="glass-panel rounded-2xl p-4 space-y-3 border-sky-500/35">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white">🔋 ศูนย์ตรวจสุขภาพเครื่อง แบตเตอรี่ ความจำ และหน้าจอ (Hardware Diagnostics)</h3>
                <p className="text-[11px] text-slate-400">ดึงค่าจริงจากตัวเครื่องผ่าน ADB เพื่อตรวจสอบก่อนและหลังซ่อม</p>
              </div>
              <button id="hwDiagRefreshBtn" type="button" className="btn-primary-blue px-3.5 py-1.5 rounded-xl text-xs font-bold shadow">⚡ อ่านค่าฮาร์ดแวร์จากเครื่อง</button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="rounded-xl bg-[#080E1C] border border-[#1E2E4D] p-2.5">
                <span className="text-[10px] text-slate-400 block">แบตเตอรี่ & สถานะชาร์จ</span>
                <strong id="hwBattLevel" className="text-emerald-400 text-sm font-mono-code">-</strong>
                <div id="hwBattPlug" className="text-[10px] text-slate-400">รออ่านค่า</div>
              </div>
              <div className="rounded-xl bg-[#080E1C] border border-[#1E2E4D] p-2.5">
                <span className="text-[10px] text-slate-400 block">สุขภาพแบต / อุณหภูมิ / โวลต์</span>
                <strong id="hwBattHealth" className="text-sky-300 text-xs">-</strong>
                <div id="hwBattTempVolt" className="text-[10px] text-amber-300 font-mono-code">- °C • - V</div>
              </div>
              <div className="rounded-xl bg-[#080E1C] border border-[#1E2E4D] p-2.5">
                <span className="text-[10px] text-slate-400 block">พื้นที่ความจำ (/data)</span>
                <strong id="hwStorage" className="text-white text-[11px]">-</strong>
                <div id="hwRam" className="text-[10px] text-indigo-300">RAM: -</div>
              </div>
              <div className="rounded-xl bg-[#080E1C] border border-[#1E2E4D] p-2.5">
                <span className="text-[10px] text-slate-400 block">ความละเอียดหน้าจอ & DPI</span>
                <strong id="hwScreen" className="text-sky-300 font-mono-code text-xs">-</strong>
                <div className="text-[10px] text-slate-400">ขนาดจอจริงของเครื่อง</div>
              </div>
            </div>
          </div>

          {/* Row B: 2-Column Toolbox (Reboot/Boot Modes + Touch Test / APK / Shortcuts) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {/* Reboot & Repair Modes */}
            <div className="glass-panel rounded-2xl p-4 space-y-2.5 border-amber-500/35">
              <h4 className="text-xs font-bold text-amber-300">🔄 เมนูรีบูต & เข้าโหมดซ่อมแซม (กด 2 ครั้งเพื่อยืนยัน)</h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button data-reboot="normal" type="button" className="hub-reboot-btn px-3 py-2.5 rounded-xl bg-[#080E1C] border border-[#24375C] hover:border-sky-400 text-slate-200 font-semibold text-left">🔄 รีสตาร์ทเครื่องปกติ<span className="block text-[10px] text-slate-400 font-normal">adb reboot</span></button>
                <button data-reboot="recovery" type="button" className="hub-reboot-btn px-3 py-2.5 rounded-xl bg-[#080E1C] border border-amber-500/40 hover:border-amber-400 text-amber-300 font-semibold text-left">🛠 เข้าโหมด Recovery<span className="block text-[10px] text-slate-400 font-normal">adb reboot recovery</span></button>
                <button data-reboot="bootloader" type="button" className="hub-reboot-btn px-3 py-2.5 rounded-xl bg-[#080E1C] border border-indigo-500/40 hover:border-indigo-400 text-indigo-300 font-semibold text-left">⚡ เข้า Fastboot / Bootloader<span className="block text-[10px] text-slate-400 font-normal">adb reboot bootloader</span></button>
                <button data-reboot="download" type="button" className="hub-reboot-btn px-3 py-2.5 rounded-xl bg-[#080E1C] border border-sky-500/40 hover:border-sky-400 text-sky-300 font-semibold text-left">🛡 เข้า Download Mode<span className="block text-[10px] text-slate-400 font-normal">Samsung Odin Mode</span></button>
              </div>
            </div>

            {/* Hardware QC & Technician Shortcuts */}
            <div className="glass-panel rounded-2xl p-4 space-y-2.5 border-emerald-500/35">
              <h4 className="text-xs font-bold text-emerald-300">📱 เครื่องมือเทสจอ / ติดตั้ง APK & ทางลัดตั้งค่าบนมือถือ</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                <button id="hubTouchTestOnBtn" type="button" className="px-2.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/40 hover:bg-emerald-500/25 text-emerald-300 font-bold">👆 เปิดเส้นเทสทัช</button>
                <button id="hubTouchTestOffBtn" type="button" className="px-2.5 py-2 rounded-xl bg-[#080E1C] border border-[#24375C] hover:border-slate-400 text-slate-300 font-semibold">✕ ปิดเส้นเทสทัช</button>
                <button id="hubInstallApkBtn" type="button" className="px-2.5 py-2 rounded-xl bg-sky-500/15 border border-sky-400/45 hover:bg-sky-500/25 text-sky-300 font-bold">📲 ติดตั้งไฟล์ APK</button>
                <button data-setting="android.settings.WIFI_SETTINGS" type="button" className="hub-setting-btn px-2.5 py-2 rounded-xl bg-[#080E1C] border border-[#24375C] hover:border-sky-400 text-slate-200 font-medium">🌐 หน้าตั้งค่า Wi-Fi</button>
                <button data-setting="android.settings.SOUND_SETTINGS" type="button" className="hub-setting-btn px-2.5 py-2 rounded-xl bg-[#080E1C] border border-[#24375C] hover:border-sky-400 text-slate-200 font-medium">🔊 เทสเสียง/ลำโพง</button>
                <button data-setting="android.settings.SYNC_SETTINGS" type="button" className="hub-setting-btn px-2.5 py-2 rounded-xl bg-[#080E1C] border border-[#24375C] hover:border-amber-400 text-amber-300 font-medium">👤 จัดการบัญชี Google</button>
              </div>
            </div>
          </div>

          {/* Row C: 10-Point Repair QC Checklist & Quick Repair Ticket */}
          <div className="glass-panel rounded-2xl p-4 space-y-3 border-indigo-500/35">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-white">📋 ใบรับซ่อมด่วน & เช็คลิสต์ตรวจรับ-ส่งมอบเครื่อง 10 จุด (QC Checklist)</h4>
                <p className="text-[11px] text-slate-400">บันทึกอาการเสีย ราคาซ่อม ติ๊กตรวจเช็ค 10 จุด และคัดลอกสรุปส่งให้ลูกค้าทาง LINE ได้ในคลิกเดียว</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button id="qcCopyLineBtn" type="button" className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow">📋 คัดลอกสรุปส่ง LINE</button>
                <button id="qcResetBtn" type="button" className="px-3 py-1.5 rounded-xl bg-[#080E1C] border border-[#24375C] text-slate-300 text-xs font-semibold">ล้างแบบฟอร์ม</button>
              </div>
            </div>

            <form id="repairTicketForm" className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
              <input id="ticketCustName" type="text" placeholder="ชื่อลูกค้า / เบอร์โทร" className="bg-[#080E1C] border border-[#24375C] rounded-xl px-3 py-2 text-white" />
              <input id="ticketModel" type="text" placeholder="รุ่นมือถือ (เช่น Redmi A3)" className="bg-[#080E1C] border border-[#24375C] rounded-xl px-3 py-2 text-white" />
              <input id="ticketSymptom" type="text" placeholder="อาการเสีย / งานซ่อม (เช่น เปลี่ยนจอ+ลบไวรัส)" className="bg-[#080E1C] border border-[#24375C] rounded-xl px-3 py-2 text-white" />
              <div className="flex gap-1.5">
                <input id="ticketPrice" type="text" placeholder="ราคา (บาท)" className="w-28 bg-[#080E1C] border border-[#24375C] rounded-xl px-3 py-2 text-white font-mono-code" />
                <button type="submit" className="flex-1 btn-primary-blue rounded-xl px-3 py-2 font-bold">💾 บันทึกงานซ่อม</button>
              </div>
            </form>

            {/* 10-Point QC Checkboxes */}
            <div id="qcChecklistGrid" className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-[11px]"></div>

            {/* Saved Recent Repair Tickets */}
            <div className="space-y-1.5 pt-1 border-t border-[#1D2D4D]">
              <div className="text-[11px] font-bold text-slate-300">🗂 ประวัติงานซ่อมล่าสุดในเครื่อง (<span id="savedTicketsCnt">0</span> รายการ)</div>
              <div id="savedTicketsList" className="space-y-1.5 max-h-40 overflow-y-auto"></div>
            </div>
          </div>
        </div>

        {/* TAB CONTENT: NO-DEBUG & MONTHLY-PLAN VIRUS SCANNER (สแกนและลบไวรัสเครื่องรายเดือน / ไม่เปิด USB Debug) */}
        <div id="tab-monthlydebug" className="hidden space-y-3">
          {/* Top Overview + Real MTP Scan CTA */}
          <div className="glass-panel rounded-2xl p-4 border-amber-500/45 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 text-[11px] font-bold">🛠 NO-DEBUG &amp; MONTHLY-PLAN CLEANER</span>
                  <span id="mdbgOverallBadge" className="px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-600 text-slate-300 text-[11px] font-bold">พร้อมทำงาน</span>
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-white">สแกนและลบไวรัสสำหรับเครื่องรายเดือน / เครื่องที่เปิด USB Debugging ไม่ได้</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  รวม 3 วิธีที่ใช้งานได้จริงโดยไม่ต้องปลด/แคร็กล็อกค่างวด: (1) สแกนและลบไฟล์ APK มัลแวร์ผ่านโหมดถ่ายโอนไฟล์ <strong>USB MTP</strong> (2) เชื่อมต่อไร้สาย <strong>Wi-Fi Debugging</strong> เพื่อสแกนเต็มระบบ (3) คู่มือ &amp; เช็กลิสต์ลบแอพโฆษณาหน้าเครื่องใน <strong>Safe Mode</strong>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button id="mdbgAutoHealBtn" type="button" className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow">🔧 เชื่อมต่อ &amp; แก้ปัญหาอัตโนมัติ</button>
                <button id="mdbgCheckStatusBtn" type="button" className="btn-primary-blue px-4 py-2 rounded-xl text-xs font-bold shadow">🔍 ตรวจสถานะ Debug &amp; ล็อกรายเดือน</button>
                <button id="mdbgRefreshAdbBtn" type="button" className="btn-tone-soft px-3 py-2 rounded-xl text-xs">↻ รีเช็ก USB</button>
              </div>
            </div>

            {/* 4 Diagnostic KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5 text-xs">
              <div className="rounded-xl bg-[#080E1C] border border-[#1E2E4D] p-3 space-y-1">
                <span className="text-[10px] text-slate-400 block">รุ่นเครื่อง / ระบบปฏิบัติการ</span>
                <strong id="mdbgModelState" className="text-white text-xs block truncate">รอเชื่อมต่อ USB</strong>
                <div id="mdbgCarrierState" className="text-[10px] text-sky-300 truncate">CSC / Carrier: -</div>
              </div>
              <div className="rounded-xl bg-[#080E1C] border border-[#1E2E4D] p-3 space-y-1">
                <span className="text-[10px] text-slate-400 block">โหมดนักพัฒนา (Developer Options)</span>
                <strong id="mdbgDevState" className="text-slate-200 text-xs block">ยังไม่ทราบสถานะ</strong>
                <div className="text-[10px] text-slate-400">เปิดโดยแตะเลขรุ่น / Build 7 ครั้ง</div>
              </div>
              <div className="rounded-xl bg-[#080E1C] border border-[#1E2E4D] p-3 space-y-1">
                <span className="text-[10px] text-slate-400 block">USB Debugging / Wireless ADB</span>
                <strong id="mdbgUsbState" className="text-amber-300 text-xs block">รอตรวจสอบ</strong>
                <div id="mdbgWifiAdbState" className="text-[10px] text-slate-400">Wireless Debugging: -</div>
              </div>
              <div className="rounded-xl bg-[#080E1C] border border-[#1E2E4D] p-3 space-y-1">
                <span className="text-[10px] text-slate-400 block">สถานะล็อกรายเดือน / MDM / Knox</span>
                <strong id="mdbgLockState" className="text-emerald-300 text-xs block">รอตรวจสอบ</strong>
                <div id="mdbgKgState" className="text-[10px] text-slate-400">KG / Knox: -</div>
              </div>
            </div>

            <div id="mdbgDetailBox" className="rounded-xl bg-[#080E1C] border border-[#223557] p-3 text-xs text-slate-300 leading-relaxed">
              หากเครื่องติดสัญญา/เปิด USB Debugging ไม่ได้ ให้เริ่มจาก <strong>วิธีที่ 1: สแกนไฟล์ APK ผ่าน USB MTP</strong> หรือ <strong>QR กล้องปกติ</strong> ด้านล่างได้เลยครับ — หากเชื่อมต่อไม่ตอบสนอง ให้กด <strong>&ldquo;🔧 เชื่อมต่อ &amp; แก้ปัญหาอัตโนมัติ&rdquo;</strong>
            </div>

            {/* Live 7-Step Auto-Repair Timeline */}
            <div id="mdbgAutoHealPanel" className="rounded-xl bg-[#080E1C] border border-indigo-500/40 p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-indigo-300">🩺 ขั้นตอนตรวจสอบ &amp; แก้ปัญหาการเชื่อมต่ออัตโนมัติ</span>
                  <span id="mdbgAutoHealBadge" className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-600 text-slate-300 text-[10px] font-bold">พร้อมทำงาน</span>
                </div>
                <span id="mdbgAutoHealSummary" className="text-[10px] text-slate-400">กดปุ่มแก้ไขด้านบนเมื่อเชื่อมต่อ/จับคู่ QR ไม่ได้</span>
              </div>
              <div id="mdbgAutoHealTimeline" className="grid grid-cols-1 md:grid-cols-2 gap-1.5 text-[11px] text-slate-300"></div>
              <div id="mdbgFirewallBox" className="hidden rounded-lg bg-amber-500/10 border border-amber-400/40 p-2 flex flex-wrap items-center justify-between gap-2 text-[10px]">
                <code id="mdbgFirewallCmd" className="text-amber-200 font-mono-code break-all flex-1"></code>
                <button id="mdbgCopyFirewallBtn" type="button" className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold shrink-0">📋 คัดลอกคำสั่ง Firewall</button>
              </div>
            </div>
          </div>

          {/* AVAILABLE TOOLS MATRIX (Monthly-Plan Debug USB/Wi-Fi + No-Debug Tools) */}
          <div className="glass-panel rounded-2xl p-4 border-emerald-500/40 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm sm:text-base font-extrabold text-white">🧰 เครื่องมือที่สามารถทำรายการได้ตอนนี้ (ตามสถานะการเชื่อมต่อจริง)</h4>
                <p id="mdbgToolsModeLine" className="text-[11px] text-sky-300">โหมดปัจจุบัน: กำลังตรวจสอบการเชื่อมต่อ...</p>
              </div>
              <span id="mdbgToolsReadyCount" className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 text-[10px] font-bold">พร้อมใช้ 0 รายการ</span>
            </div>
            <div id="mdbgToolsMatrix" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2 text-xs"></div>
          </div>

          {/* METHOD 1: REAL USB MTP MALWARE APK SCANNER (WORKS WITHOUT USB DEBUGGING!) */}
          <div className="glass-panel rounded-2xl p-4 border-rose-500/45 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-rose-500/20 border border-rose-400/45 text-rose-300 text-[10px] font-extrabold">วิธีที่ 1 • ไม่ต้องเปิด USB Debug</span>
                  <span id="mtpScanBadge" className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-600 text-slate-300 text-[10px] font-bold">รอสแกน MTP</span>
                </div>
                <h4 className="text-sm sm:text-base font-extrabold text-white mt-1">🔍 สแกน &amp; ลบไฟล์ APK มัลแวร์ผ่าน USB MTP (Download / LINE / Telegram / Documents)</h4>
                <p className="text-[11px] text-slate-300">ตรวจหาไฟล์ติดตั้งต้องสงสัย ไฟล์ปลอมนามสกุลซ้อน แอพเงินกู้/พนัน/โฆษณาเด้งที่ค้างในความจำเครื่อง และลบทิ้งได้ทันทีโดยไม่แตะรูปภาพหรือเอกสารลูกค้า</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button id="mtpScanBtn" type="button" className="btn-primary-blue px-4 py-2 rounded-xl text-xs font-bold shadow">⚡ สแกนไฟล์ APK ผ่าน USB MTP</button>
                <button id="mtpSelectHighBtn" type="button" className="btn-tone-soft px-3 py-2 rounded-xl text-xs" disabled>เลือกเสี่ยงสูงทั้งหมด</button>
                <button id="mtpDeleteSelectedBtn" type="button" className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white text-xs font-bold shadow" disabled>🗑 ลบไฟล์ที่เลือก (<span id="mtpSelectedCount">0</span>)</button>
              </div>
            </div>

            <div id="mtpScanSummary" className="rounded-xl bg-[#080E1C] border border-[#1E2E4D] px-3 py-2 text-xs text-slate-300">
              ปลดล็อกหน้าจอมือถือ → เสียบสาย USB → เลือกโหมด <strong>&ldquo;ถ่ายโอนไฟล์ (File Transfer / MTP)&rdquo;</strong> แล้วกดปุ่ม <strong>&ldquo;⚡ สแกนไฟล์ APK ผ่าน USB MTP&rdquo;</strong>
            </div>

            <div id="mtpThreatsList" className="space-y-2 max-h-64 overflow-y-auto"></div>
          </div>

          {/* AUTO QR CODE PAIRING HUB (1: WIRELESS DEBUG AUTO-PAIR QR + 2: NO-DEBUG MONTHLY-PLAN BRIDGE QR) */}
          <div className="glass-panel rounded-2xl p-4 space-y-3 border-sky-500/45 bg-gradient-to-br from-[#0B1730] to-[#081224]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 text-[10px] font-extrabold">📷 สแกน QR Code อัตโนมัติ • รองรับคอมไม่มี Wi-Fi</span>
                  <span id="bridgeStatusBadge" className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-600 text-slate-300 text-[10px] font-bold">กำลังเริ่มระบบ...</span>
                </div>
                <h4 className="text-sm font-extrabold text-white mt-1">📱 สแกน QR เพื่อจับคู่ &amp; ลบไวรัส (ใช้ได้ทั้งเครื่องปกติและเครื่องติดล็อกรายเดือน)</h4>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button id="qrAdbRefreshBtn" type="button" className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow">↻ สร้าง QR ใหม่</button>
                <button id="bridgeCopyUrlBtn" type="button" className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow">📋 คัดลอกลิงก์</button>
                <button id="bridgeRestartBtn" type="button" className="btn-tone-soft px-3 py-1.5 rounded-xl text-xs">↻ รีสตาร์ท</button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {/* QR #1: Official Android 11+ Wireless Debugging QR Auto-Pair */}
              <div className="rounded-xl bg-[#080E1C] border border-emerald-500/40 p-3 flex flex-col sm:flex-row items-center gap-3">
                <div className="bg-white p-2 rounded-xl shadow shrink-0 w-36 h-36 flex items-center justify-center">
                  <img id="qrAdbImg" alt="Wireless Debugging Auto-Pair QR" className="w-32 h-32 object-contain hidden" />
                  <span id="qrAdbPlaceholder" className="text-[10px] text-slate-600 text-center font-semibold">กำลังสร้าง QR...</span>
                </div>
                <div className="min-w-0 flex-1 space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-bold">QR ที่ 1 • ลบไวรัสเต็มระบบ (ADB)</span>
                    <span id="qrAdbBadge" className="px-2 py-0.5 rounded bg-slate-800 border border-slate-600 text-slate-300 text-[10px] font-bold">รอสแกน</span>
                  </div>
                  <div className="font-bold text-white">สแกนในหน้า Wireless Debugging</div>
                  <div className="text-[11px] text-slate-300 leading-snug">
                    เปิด <strong>การแก้ไขข้อบกพร่องแบบไร้สาย</strong> → แตะ <strong>&ldquo;จับคู่อุปกรณ์ด้วยรหัส QR&rdquo;</strong> แล้วส่อง QR นี้ ระบบจะจับคู่ เชื่อมต่อ และ <strong>สแกนลบไวรัส 5 ชนิดอัตโนมัติ</strong> (ไม่ต้องพิมพ์ IP/รหัส!)
                  </div>
                  <div id="qrAdbStatusLine" className="text-[10px] text-emerald-300 font-semibold">กำลังสร้างรหัสจับคู่อัตโนมัติ...</div>
                </div>
              </div>

              {/* QR #2: No-Debug Monthly-Plan LAN Bridge QR */}
              <div className="rounded-xl bg-[#080E1C] border border-sky-500/40 p-3 flex flex-col sm:flex-row items-center gap-3">
                <div className="bg-white p-2 rounded-xl shadow shrink-0 w-36 h-36 flex items-center justify-center">
                  <img id="qrBridgeImg" alt="No-Debug LAN Bridge QR" className="w-32 h-32 object-contain hidden" />
                  <span id="qrBridgePlaceholder" className="text-[10px] text-slate-600 text-center font-semibold">สร้างบน PC<br/>Windows</span>
                </div>
                <div className="min-w-0 flex-1 space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 text-sky-300 text-[10px] font-bold">QR ที่ 2 • เครื่องติดล็อกรายเดือน / ไม่เปิด Debug</span>
                  </div>
                  <div className="font-bold text-white">สแกนด้วยกล้องมือถือปกติ / LINE / Chrome</div>
                  <div className="text-[11px] text-slate-300 leading-snug">
                    <strong>ไม่ต้องเปิด USB หรือ Wi-Fi Debug!</strong> เปิดหน้าตรวจไฟล์ APK และเช็กลิสต์ลบแอพโฆษณาใน Safe Mode ตรงบนจอมือถือ (ซิงค์เข้าคอมอัตโนมัติ แม้คอมต่อสาย LAN ไม่มี Wi-Fi)
                  </div>
                  <div id="qrBridgeStatusLine" className="text-[10px] text-sky-300 font-semibold">รอเปิดจากมือถือในวง LAN/Wi-Fi เดียวกัน</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 text-xs">
              <div className="lg:col-span-7 rounded-xl bg-[#080E1C] border border-[#223557] px-3 py-2 flex items-center gap-2 min-w-0">
                <span className="text-[10px] text-slate-400 shrink-0">URL มือถือ:</span>
                <code id="bridgeUrlText" className="text-sky-300 font-mono-code text-[11px] truncate flex-1">กำลังสร้างลิงก์ LAN ในโปรแกรม Windows Desktop...</code>
              </div>
              <div id="bridgePairedInfo" className="lg:col-span-5 rounded-xl bg-[#080E1C] border border-[#223557] px-3 py-2 text-[11px] text-slate-300 truncate">
                สถานะมือถือ: รอสแกน QR หรือเปิดลิงก์จากมือถือในวงเดียวกัน
              </div>
            </div>
            <div id="bridgeCheckedFilesList" className="hidden space-y-1.5 max-h-40 overflow-y-auto"></div>
            <div className="text-[10px] text-slate-400 leading-snug">
              หมายเหตุ: สำหรับ <strong>เครื่องติดล็อกรายเดือน/MDM</strong> ที่ปิดตายเมนู Debug ระบบจะไม่แคร็กหรือหลบเลี่ยงล็อกค่างวด — ให้สแกน <strong>QR ที่ 2</strong> เพื่อตรวจไฟล์ APK และลบไวรัสโฆษณาผ่าน Safe Mode (หรือสแกนไฟล์ APK ผ่าน USB MTP ด้านบน) ส่วนเครื่องที่เปิด Wireless Debugging ได้ให้สแกน <strong>QR ที่ 1</strong> เพื่อลบไวรัสเต็มระบบอัตโนมัติครับ
            </div>
          </div>

          {/* METHOD 2: LIVE WIRELESS / LAN ADB (WITH SAVED PROFILES & STARTUP AUTO-CONNECT) + METHOD 3: SAFE MODE CHECKLIST */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-3">
            {/* Method 2: Wireless/LAN Debugging + Saved Profiles + Startup Auto-Connect */}
            <div className="xl:col-span-5 glass-panel rounded-2xl p-4 space-y-3 border-emerald-500/45">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/45 text-emerald-300 text-[10px] font-extrabold">วิธีที่ 2 • Wi-Fi / LAN (คอมไม่มี Wi-Fi ใช้ได้)</span>
                  <span id="mdbgWifiAutoBadge" className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-600 text-slate-300 text-[10px] font-bold">ค้นหาอัตโนมัติ</span>
                  <span id="mdbgNetTypeBadge" className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-600 text-slate-300 text-[10px] font-bold">LAN/Wi-Fi</span>
                </div>
                <h4 className="text-sm font-extrabold text-emerald-300 mt-1">📶 ตั้งค่าชื่อ Wi-Fi / IP:Port &amp; เชื่อมต่ออัตโนมัติ</h4>
                <p className="text-[11px] text-slate-300">สร้างโปรไฟล์เก็บชื่อและ <strong>IP:Port</strong> ของมือถือแต่ละเครื่อง/แต่ละโต๊ะ ใช้ได้ทั้งคอมมี Wi-Fi และ <strong>คอม PC ไม่มี Wi-Fi (ต่อสาย LAN เข้าเราเตอร์เดียวกัน)</strong></p>
              </div>

              {/* Startup Auto-Connect Switch */}
              <label className="flex items-center justify-between gap-2 rounded-xl bg-[#080E1C] border border-emerald-500/35 px-3 py-2 cursor-pointer">
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-emerald-200">⚡ เชื่อมต่ออัตโนมัติเมื่อเปิดโปรแกรม</div>
                  <div id="mdbgStartupStatusLine" className="text-[10px] text-slate-400 truncate">พร้อมตรวจสอบโปรไฟล์และมือถือในวง LAN/Wi-Fi ทันทีเมื่อเปิดแอพ</div>
                </div>
                <input id="mdbgStartupAutoToggle" type="checkbox" defaultChecked className="accent-emerald-500 w-4 h-4 shrink-0" />
              </label>

              {/* Saved Wi-Fi / IP:Port Profile Manager */}
              <div className="rounded-xl bg-[#080E1C] border border-[#223557] p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-sky-300">💾 สร้างชื่อ Wi-Fi / โปรไฟล์ IP:Port</span>
                  <span id="mdbgProfileCount" className="text-[10px] text-slate-400">0 โปรไฟล์</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                  <input id="mdbgProfileNameInput" type="text" placeholder="ชื่อ เช่น Wi-Fi ร้าน / A54 โต๊ะ 1" className="bg-[#0B1426] border border-[#24375C] rounded-lg px-2.5 py-1.5 text-white text-[11px] focus:outline-none focus:border-sky-400" />
                  <input id="mdbgProfileIpInput" type="text" placeholder="IP:Port เช่น 192.168.1.50:41234" className="bg-[#0B1426] border border-[#24375C] rounded-lg px-2.5 py-1.5 text-white font-mono-code text-[11px] focus:outline-none focus:border-sky-400" />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="flex items-center gap-1.5 text-[10px] text-slate-300 cursor-pointer">
                    <input id="mdbgProfileAutoCb" type="checkbox" defaultChecked className="accent-emerald-500" />
                    <span>เชื่อมต่ออัตโนมัติตอนเปิดโปรแกรม</span>
                  </label>
                  <button id="mdbgSaveProfileBtn" type="button" className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-bold">＋ บันทึกโปรไฟล์</button>
                </div>
                <div id="mdbgSavedProfilesList" className="space-y-1.5 max-h-36 overflow-y-auto"></div>
              </div>

              {/* 4-Step Thai Connection Guide (including No-Wi-Fi PC LAN) */}
              <div className="rounded-xl bg-[#080E1C] border border-sky-500/35 p-2.5 text-[11px] text-slate-200 space-y-1 leading-snug">
                <div className="font-bold text-sky-300">📖 วิธีเชื่อมมือถือกับคอมไม่มี Wi-Fi (สาย LAN)</div>
                <div>1. เสียบสาย <strong>LAN จากคอม PC</strong> เข้าเราเตอร์ตัวเดียวกับที่มือถือต่อ <strong>Wi-Fi</strong></div>
                <div>2. ดู <strong>IP Address</strong> จากตัวมือถือ (ตั้งค่า → Wi-Fi → รายละเอียด หรือ Wireless Debugging)</div>
                <div>3. กรอกชื่อและ <strong>IP:Port</strong> ด้านบนแล้วกด <strong>&ldquo;บันทึกโปรไฟล์&rdquo;</strong> หรือกดค้นหาอัตโนมัติ</div>
                <div>4. หากมือถือไม่ได้เปิด Debug เลย ให้ใช้ <strong>ลิงก์ No-Debug Bridge</strong> ด้านบน หรือ USB MTP แทน</div>
              </div>

              {/* One-Click Auto-Discover & Connect */}
              <button id="mdbgAutoConnectBtn" type="button" className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-sky-600 to-emerald-600 hover:from-sky-500 hover:to-emerald-500 text-white text-xs font-extrabold shadow-lg transition">
                🔎 ค้นหา IP:Port &amp; เชื่อมต่อมือถือทันที (Auto Wi-Fi / LAN)
              </button>
              <div id="mdbgPcSubnetHint" className="text-[10px] text-slate-400 font-mono-code">วงเครือข่ายคอมพิวเตอร์: กำลังตรวจสอบ...</div>
              <div id="mdbgDiscoveredList" className="hidden space-y-1.5"></div>

              <div className="space-y-2 text-xs pt-1 border-t border-[#1E2E4D]">
                <label className="block text-[11px] text-slate-300">1) IP:Port หน้าจับคู่ (กรอกให้อัตโนมัติ) + รหัส 6 หลัก</label>
                <div className="flex gap-2">
                  <input id="mdbgPairIpInput" type="text" placeholder="ค้นหาอัตโนมัติ หรือ 192.168.1.50:37421" className="flex-1 min-w-0 bg-[#080E1C] border border-[#24375C] rounded-xl px-3 py-2 text-white font-mono-code focus:outline-none focus:border-emerald-400" />
                  <input id="mdbgPairCodeInput" type="text" maxLength={8} placeholder="รหัส 6 หลัก" className="w-24 bg-[#080E1C] border border-[#24375C] rounded-xl px-2 py-2 text-white font-mono-code text-center focus:outline-none focus:border-emerald-400" />
                </div>
                <button id="mdbgPairAndConnectBtn" type="button" className="w-full py-2 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow">⚡ จับคู่ &amp; เชื่อมต่อสแกนไวรัสทันที (ขั้นตอนเดียว)</button>

                <label className="block text-[11px] text-slate-300 pt-1">2) IP:Port เชื่อมต่อหลัก (หรือทดสอบติดต่อผ่าน LAN)</label>
                <div className="flex gap-1.5">
                  <input id="mdbgConnectIpInput" type="text" placeholder="192.168.1.50:41234" className="flex-1 min-w-0 bg-[#080E1C] border border-[#24375C] rounded-xl px-3 py-2 text-white font-mono-code focus:outline-none focus:border-emerald-400" />
                  <button id="mdbgProbeLanBtn" type="button" className="btn-tone-soft px-2.5 py-2 rounded-xl text-[11px] shrink-0">ทดสอบ LAN</button>
                  <button id="mdbgConnectNowBtn" type="button" className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow shrink-0">เชื่อมต่อ</button>
                </div>
              </div>

              <div id="mdbgWifiStatusBox" className="hidden rounded-xl bg-[#080E1C] border border-[#223557] p-2.5 text-[11px] text-slate-200 leading-relaxed"></div>

              <div className="rounded-lg bg-amber-500/10 border border-amber-500/35 px-2.5 py-2 text-[10px] text-amber-200 leading-snug">
                ⚠ กรณีเครื่องติดล็อกรายเดือน/MDM ที่ <strong>ปิดตายทั้ง USB &amp; Wireless Debugging</strong> ระบบจะไม่แคร็กหรือหลบเลี่ยงล็อกค่างวด — ให้ใช้ <strong>ลิงก์ No-Debug LAN Bridge</strong>, <strong>USB MTP</strong> และ <strong>Safe Mode</strong> แทนครับ
              </div>

              <div id="mdbgPairCmdOut" className="rounded-xl bg-[#080E1C] border border-[#1E2E4D] p-2 text-[10px] font-mono-code text-sky-300 break-all">
                adb pair 192.168.1.50:37421 123456
              </div>
              <div className="flex gap-2">
                <button id="mdbgCopyPairCmdBtn" type="button" className="flex-1 btn-tone-soft py-1.5 rounded-xl text-[11px]">📋 คัดลอกคำสั่ง pair</button>
                <button id="mdbgCopyCmdBtn" type="button" className="flex-1 btn-tone-soft py-1.5 rounded-xl text-[11px]">📋 คัดลอกคำสั่งตรวจ</button>
              </div>
            </div>

            {/* Method 3: On-Device Safe Mode Adware Removal Checklist (100% works even if fully locked) */}
            <div className="xl:col-span-7 glass-panel rounded-2xl p-4 space-y-3 border-indigo-500/40">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="px-2 py-0.5 rounded-md bg-indigo-500/20 border border-indigo-400/45 text-indigo-300 text-[10px] font-extrabold">วิธีที่ 3 • ใช้ได้ 100% แม้ล็อกทั้ง USB &amp; Wi-Fi Debug</span>
                  <h4 className="text-sm font-extrabold text-white mt-1">🛡 เช็กลิสต์ลบไวรัสโฆษณาหน้าเครื่อง (Safe Mode) — ทำแล้ว <span id="noDbgCheckCount" className="text-emerald-400">0/6</span> ขั้นตอน</h4>
                </div>
                <div className="flex gap-1.5">
                  <button id="noDbgCopySummaryBtn" type="button" className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold shadow">📋 คัดลอกส่งลูกค้า</button>
                  <button id="noDbgResetCheckBtn" type="button" className="btn-tone-soft px-2.5 py-1.5 rounded-xl text-[11px]">ล้างติ๊ก</button>
                </div>
              </div>
              <div id="noDbgChecklistBox" className="space-y-1.5 text-xs"></div>
              <div className="pt-2 border-t border-[#1E2E4D] space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[11px] font-bold text-sky-300">📖 คู่มือขั้นตอนการเชื่อมต่อแต่ละรุ่นอย่างละเอียด</div>
                  <div id="mdbgGuideModeTabs" className="flex gap-1.5 text-[10px]">
                    <button id="mdbgGuideModeNoDebugBtn" type="button" className="btn-primary-blue px-2.5 py-1 rounded-lg font-bold">ไม่ต้องเปิด USB/Wi-Fi Debug</button>
                    <button id="mdbgGuideModeDebugBtn" type="button" className="px-2.5 py-1 rounded-lg bg-[#080E1C] border border-[#24375C] text-slate-300 font-semibold">เปิด USB/Wi-Fi Debug</button>
                  </div>
                </div>
                <div id="mdbgBrandTabs" className="flex flex-wrap gap-1.5 text-[11px]">
                  <button data-mdbgbrand="samsung" type="button" className="mdbg-brand-btn btn-primary-blue px-2.5 py-1 rounded-lg font-bold">Samsung</button>
                  <button data-mdbgbrand="oppo" type="button" className="mdbg-brand-btn px-2.5 py-1 rounded-lg bg-[#080E1C] border border-[#24375C] text-slate-300 font-semibold">OPPO / realme</button>
                  <button data-mdbgbrand="vivo" type="button" className="mdbg-brand-btn px-2.5 py-1 rounded-lg bg-[#080E1C] border border-[#24375C] text-slate-300 font-semibold">vivo / iQOO</button>
                  <button data-mdbgbrand="xiaomi" type="button" className="mdbg-brand-btn px-2.5 py-1 rounded-lg bg-[#080E1C] border border-[#24375C] text-slate-300 font-semibold">Xiaomi / Redmi</button>
                  <button data-mdbgbrand="honor" type="button" className="mdbg-brand-btn px-2.5 py-1 rounded-lg bg-[#080E1C] border border-[#24375C] text-slate-300 font-semibold">HONOR / Huawei</button>
                  <button data-mdbgbrand="infinix" type="button" className="mdbg-brand-btn px-2.5 py-1 rounded-lg bg-[#080E1C] border border-[#24375C] text-slate-300 font-semibold">Infinix / Tecno</button>
                </div>
                <div id="mdbgGuideContent" className="rounded-xl bg-[#080E1C] border border-[#1E2E4D] p-3 text-xs text-slate-200 space-y-1.5 leading-relaxed"></div>
                <div className="flex flex-wrap gap-1.5 justify-between items-center">
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    <button id="mdbgOpenDevBtn" type="button" className="btn-tone-soft px-2.5 py-1 rounded-lg">⚙ ตัวเลือกนักพัฒนา</button>
                    <button id="mdbgOpenAboutBtn" type="button" className="btn-tone-soft px-2.5 py-1 rounded-lg">📱 เกี่ยวกับโทรศัพท์</button>
                    <button id="mdbgOpenSecurityBtn" type="button" className="btn-tone-soft px-2.5 py-1 rounded-lg">🛡 ความปลอดภัย/Admin</button>
                    <button id="mdbgOpenWirelessBtn" type="button" className="btn-tone-soft px-2.5 py-1 rounded-lg">📶 Wi-Fi Debug</button>
                  </div>
                  <button id="mdbgCopyGuideBtn" type="button" className="btn-tone-soft px-2.5 py-1 rounded-lg text-[11px]">📋 คัดลอกคู่มือยี่ห้อนี้</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div id="tab-logs" className="hidden glass-panel rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-sky-400">ADB & Scanner Real-time Logs</span>
            <button id="clearLogsBtn" type="button" className="text-xs text-slate-400 hover:text-white">ล้างบันทึก</button>
          </div>
          <div id="logsBody" className="bg-[#080E1C] border border-[#1A2845] rounded-xl p-3 h-64 overflow-y-auto font-mono-code text-xs space-y-1.5 text-slate-300"></div>
        </div>

        {/* TAB CONTENT: Device Manager */}
        <div id="tab-devices" className="hidden glass-panel rounded-2xl p-4 space-y-3">
          <div className="text-xs font-bold text-sky-400">Device Manager — อุปกรณ์ Android ที่เชื่อมต่อ</div>
          <div id="deviceManagerGrid" className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-[#091020] border border-[#223457] space-y-1">
              <div className="font-bold text-white">ยังไม่ได้เชื่อมต่ออุปกรณ์</div>
              <div className="font-mono-code text-slate-400">Serial: -</div>
              <div className="text-slate-400">กรุณาเสียบสาย USB และเปิด USB Debugging</div>
            </div>
          </div>
        </div>
      </section>
    </main>

    {/* Mobile Sticky Bottom Navigation (Shown in Mobile Mode) */}
    <nav id="mobileBottomNav" className="hidden fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] bg-[#0B1222]/95 backdrop-blur border-t border-[#1E2E4D] px-2 py-2 z-40 items-center justify-around text-[11px] font-semibold">
      <button data-mnav="connect" type="button" className="mnav-btn flex flex-col items-center gap-0.5 text-sky-400"><span>🛡</span><span>สแกน</span></button>
      <button data-mnav="apps" type="button" className="mnav-btn flex flex-col items-center gap-0.5 text-slate-400"><span>⊞</span><span>รายการแอพ</span></button>
      <button data-mnav="logs" type="button" className="mnav-btn flex flex-col items-center gap-0.5 text-slate-400"><span>≡</span><span>Logs</span></button>
      <button data-mnav="account" type="button" className="mnav-btn flex flex-col items-center gap-0.5 text-slate-400"><span>★</span><span>บัญชี</span></button>
    </nav>
  </div>

  {/* ==================== LOGIN / REGISTER / GOOGLE AUTH MODAL ==================== */}
  <div id="authModal" className="fixed inset-0 bg-[#050914]/85 backdrop-blur-md flex items-center justify-center p-4 z-50">
    <div className="relative w-full max-w-md glass-panel rounded-2xl p-7 shadow-[0_0_60px_rgba(98,132,255,0.25)] border-[#2B406B]">
      <button id="authThemeToggleBtn" type="button" className="absolute top-4 right-4 px-3 py-1 rounded-xl bg-[#0F192E] border border-[#2B426D] hover:border-[#6284FF] text-xs font-bold text-slate-200 transition">
        🌙 Night Mode
      </button>
      <div className="text-center mb-5">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-[#1E3A8A]/90 via-[#0F1E3F] to-[#09142B] border border-sky-400/40 shadow-[0_8px_24px_rgba(37,99,235,0.4)] flex items-center justify-center mb-3">
          <FixitShieldLogo idPrefix="authShield" className="w-11 h-11 drop-shadow-[0_3px_10px_rgba(56,189,248,0.5)]" />
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-400 text-[11px] font-mono-code font-bold mb-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          SERVER : OK • V3.0
        </div>
        <h2 className="text-2xl font-extrabold text-white tracking-tight">Fixit Shield Pro <span className="text-sky-400">V3.0</span></h2>
        <p className="text-xs text-slate-300 mt-1">ระบบสแกนและกำจัดไวรัส Android ทุกรุ่น + เครื่องมือซ่อม (ADB + scrcpy)</p>
      </div>

      {/* Mode Switcher Tabs: Login / Register */}
      <div className="grid grid-cols-2 gap-1 p-1 bg-[#080E1C] border border-[#1E2E4D] rounded-xl mb-5">
        <button id="authTabLogin" type="button" className="btn-primary-blue py-2 rounded-lg text-xs font-bold transition">เข้าสู่ระบบ (Login)</button>
        <button id="authTabRegister" type="button" className="py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition">สมัครสมาชิก (Register)</button>
      </div>

      {/* Google OAuth Button (Works for both Login & Register) */}
      <button id="googleAuthBtn" type="button" className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-100 text-slate-900 font-bold py-2.5 px-4 rounded-xl text-xs sm:text-sm transition shadow-lg mb-4">
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24"><path fill="#EA4335" d="M12 5.04c1.94 0 3.51.68 4.75 1.81l3.48-3.48C18.08 1.37 15.27 0 12 0 7.31 0 3.25 2.69 1.25 6.63l4.06 3.15C6.28 6.89 8.91 5.04 12 5.04z"/><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.72 2.89c2.18-2.01 3.7-4.96 3.7-8.71z"/><path fill="#FBBC05" d="M5.31 14.22A7.12 7.12 0 0 1 4.94 12c0-.77.14-1.52.37-2.22L1.25 6.63A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.25 5.37l4.06-3.15z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.72-2.89c-1.08.72-2.45 1.16-4.21 1.16-3.09 0-5.72-1.85-6.69-4.74l-4.06 3.15C3.25 21.31 7.31 24 12 24z"/></svg>
        <span id="googleBtnLabel">เข้าสู่ระบบ / สมัครด้วยบัญชี Google</span>
      </button>

      <div className="flex items-center gap-3 my-4 text-[11px] text-slate-500">
        <div className="h-px flex-1 bg-[#1E2E4D]"></div>
        <span>หรือดำเนินการด้วยอีเมล</span>
        <div className="h-px flex-1 bg-[#1E2E4D]"></div>
      </div>

      {/* Login Form */}
      <form id="loginForm" className="space-y-3">
        <div>
          <label className="block text-[11px] text-slate-400 mb-1">อีเมลบัญชีสมาชิก</label>
          <input id="loginEmail" type="email" defaultValue="fixit.shop@gmail.com" required className="w-full bg-[#080E1C] border border-[#24375C] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-400" />
        </div>
        <div>
          <label className="block text-[11px] text-slate-400 mb-1">รหัสผ่าน</label>
          <input id="loginPassword" type="password" defaultValue="12345678" required className="w-full bg-[#080E1C] border border-[#24375C] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-400" />
        </div>
        <div>
          <label className="block text-[11px] text-amber-300 font-semibold mb-1">🔑 ไลเซนส์คีย์ (License Key — จำเป็นต้องมีจึงจะใช้งานได้)</label>
          <input id="loginLicenseKey" type="text" defaultValue="FIXIT-ROYAL-2026-OWNER" placeholder="เช่น FIXIT-GOLD-XXXX-XXXX" required className="w-full bg-[#080E1C] border border-amber-500/50 rounded-xl px-3.5 py-2.5 text-xs font-mono-code uppercase text-white focus:outline-none focus:border-amber-400" />
        </div>
        <button type="submit" className="btn-primary-blue w-full py-2.5 rounded-xl text-xs font-bold shadow-lg mt-1">
          🔓 ยืนยันไลเซนส์และเข้าสู่ระบบ
        </button>
      </form>

      {/* Register Form (Hidden by default) */}
      <form id="registerForm" className="hidden space-y-3">
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">ชื่อผู้ใช้ / ชื่อร้าน</label>
            <input id="regName" type="text" placeholder="เช่น Fixit Shop" required className="w-full bg-[#080E1C] border border-[#24375C] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400" />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">เบอร์โทรศัพท์</label>
            <input id="regPhone" type="tel" placeholder="08X-XXX-XXXX" required className="w-full bg-[#080E1C] border border-[#24375C] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400" />
          </div>
        </div>
        <div>
          <label className="block text-[11px] text-slate-400 mb-1">อีเมล (สำหรับผูก License Key)</label>
          <input id="regEmail" type="email" placeholder="yourname@gmail.com" required className="w-full bg-[#080E1C] border border-[#24375C] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400" />
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">รหัสผ่าน</label>
            <input id="regPass" type="password" required minLength={6} placeholder="อย่างน้อย 6 ตัวอักษร" className="w-full bg-[#080E1C] border border-[#24375C] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400" />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">ยืนยันรหัสผ่าน</label>
            <input id="regPassConfirm" type="password" required minLength={6} placeholder="กรอกอีกครั้ง" className="w-full bg-[#080E1C] border border-[#24375C] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400" />
          </div>
        </div>
        <div>
          <label className="block text-[11px] text-amber-300 font-semibold mb-1">🔑 ไลเซนส์คีย์สำหรับเปิดสิทธิ์ใช้งาน (รับจากแอดมิน)</label>
          <input id="regLicenseKey" type="text" placeholder="เช่น FIXIT-GOLD-180D-DEMO2" required className="w-full bg-[#080E1C] border border-amber-500/50 rounded-xl px-3 py-2 text-xs font-mono-code uppercase text-white focus:outline-none focus:border-amber-400" />
        </div>
        <button type="submit" className="btn-primary-blue w-full py-2.5 rounded-xl text-xs font-bold shadow-lg">
          🔓 สมัครสมาชิกและผูก License Key
        </button>
      </form>
      <div className="mt-4 pt-3 border-t border-[#1E2E4D] flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <button id="authDownloadBtn" type="button" className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 font-bold hover:bg-emerald-500/25">
          ⬇ ดาวน์โหลดโปรแกรม (install.exe)
        </button>
        <button id="authAdminBtn" type="button" className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-300 font-bold hover:bg-amber-500/25">
          👑 หลังบ้านแอดมิน
        </button>
      </div>
    </div>
  </div>

  {/* ==================== ALL-STEP LIVE EXECUTION & PACKAGE DETAIL POP-UP MODAL (v11 REAL-TIME) ==================== */}
  <div id="destroyModal" className="hidden fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
    <div className="w-full max-w-2xl bg-[#0F182B] border border-[#3B5998] rounded-2xl p-5 shadow-[0_0_60px_rgba(15,23,42,0.92)] space-y-3">
      {/* Top Info Bar */}
      <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
        <div className="flex items-center gap-2 min-w-0">
          <span id="modalPulseDot" className="w-2.5 h-2.5 rounded-full bg-sky-400 animate-pulse shrink-0"></span>
          <span id="destroyModalTitle" className="font-bold text-white truncate">ขั้นตอนที่ 1/6 โหลดฐานข้อมูลไวรัส 10,360+ รายการ</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span id="modalDbCount" className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold">DB 10,360+ ซิกเนเจอร์</span>
          <span id="modalElapsed" className="font-mono-code text-[10px] text-sky-300">00:00</span>
          <button id="minimizePopupBtn" type="button" className="px-2.5 py-0.5 rounded-lg bg-[#080E1C] border border-[#24375C] hover:border-sky-400 text-[10px] text-slate-200 font-semibold">ซ่อนหน้าต่าง</button>
        </div>
      </div>

      {/* 6-Step Real-Time Stepper inside Pop-up */}
      <div id="modalStepsRow" className="grid grid-cols-3 sm:grid-cols-6 gap-1 text-[10px] text-center font-bold"></div>

      {/* Threat Summary Banner (Shown prominently after scan BEFORE auto-destruction) */}
      <div id="modalThreatBanner" className="hidden rounded-xl px-3.5 py-2.5 border text-xs font-semibold flex flex-wrap items-center justify-between gap-2"></div>

      {/* Inner Target / Package Detail Display Box */}
      <div className="relative bg-[#091020] border border-[#24375C] rounded-xl py-4 px-4 text-center overflow-hidden">
        <div className="target-bracket tb-tl"></div>
        <div className="target-bracket tb-tr"></div>
        <div className="target-bracket tb-bl"></div>
        <div className="target-bracket tb-br"></div>

        <div id="destroyStageLabel" className="text-[11px] font-bold text-sky-400 mb-1">กำลังเตรียมการสแกนแบบเรียลไทม์</div>

        {/* Strike-through line (Active during Step 5 Destruction) */}
        <div className="relative flex items-center justify-center my-1.5">
          <div id="destroyStrikeLine" className="hidden absolute inset-x-0 h-[2px] bg-rose-400/95"></div>
          <span id="destroyTargetPkg" className="relative px-2 font-mono-code text-sm sm:text-base font-bold text-white drop-shadow break-all">
            กำลังเชื่อมต่ออุปกรณ์...
          </span>
        </div>

        <div id="destroySubReason" className="text-[11px] text-slate-300 mt-1">ระบบกำลังอ่านแพ็กเกจจริงจากมือถือ</div>

        {/* Real-Time Device & Threat Counters */}
        <div id="modalPkgMetaGrid" className="mt-3 pt-2.5 border-t border-[#1D2D4D] grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-[10px] text-left">
          <div className="bg-[#0D1629] rounded-lg px-2 py-1 border border-[#1E2E4D]"><span className="text-slate-400 block">รุ่นอุปกรณ์</span><strong id="metaModel" className="text-sky-300 truncate block">-</strong></div>
          <div className="bg-[#0D1629] rounded-lg px-2 py-1 border border-[#1E2E4D]"><span className="text-slate-400 block">ระบบปฏิบัติการ</span><strong id="metaOs" className="text-white truncate block">-</strong></div>
          <div className="bg-[#0D1629] rounded-lg px-2 py-1 border border-[#1E2E4D]"><span className="text-slate-400 block">แพ็กเกจทั้งหมด</span><strong id="metaTotalPkg" className="text-emerald-400">0 แพ็กเกจ</strong></div>
          <div className="bg-[#0D1629] rounded-lg px-2 py-1 border border-[#1E2E4D]"><span className="text-slate-400 block">ไวรัส/โฆษณาที่พบ</span><strong id="metaVirusCnt" className="text-rose-400">0 ตัว</strong></div>
          <div className="bg-[#0D1629] rounded-lg px-2 py-1 border border-[#1E2E4D]"><span className="text-slate-400 block">Launcher ปลอม</span><strong id="metaLauncherCnt" className="text-amber-400">0 ตัว</strong></div>
        </div>
      </div>

      {/* Real-Time Process Stream Terminal */}
      <div className="bg-[#060B16] border border-[#1D2D4D] rounded-xl p-2.5">
        <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
          <span className="font-bold text-sky-300">⚡ Real-Time Process Monitor (กำลังทำงานแบบสด)</span>
          <span id="modalCurrentStepTag" className="font-mono-code text-emerald-400">READY</span>
        </div>
        <div id="modalLiveProcessFeed" className="font-mono-code text-[10px] text-slate-300 space-y-0.5 max-h-24 overflow-y-auto text-left leading-relaxed">
          <div>[SYSTEM] พร้อมเริ่มการทำงานแบบเรียลไทม์...</div>
        </div>
      </div>

      {/* Counter & Green Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span id="destroyCounterLabel" className="text-slate-300">ความคืบหน้า: <strong id="destroyCounter" className="text-white font-bold">0 / 0</strong></span>
          <span id="destroyPct" className="text-emerald-400 font-mono-code font-bold">0%</span>
        </div>
        <div className="w-full h-2.5 bg-[#1A2742] rounded-full overflow-hidden">
          <div id="destroyBar" className="h-full bg-gradient-to-r from-sky-500 via-emerald-500 to-green-400 transition-all duration-200" style={{ width: "0%" }}></div>
        </div>
      </div>
    </div>
  </div>

  {/* ==================== LICENSE KEY MODAL ==================== */}
  <div id="licenseModal" className="hidden fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
    <div className="w-full max-w-md glass-panel rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-white">เติมวันใช้งาน / ผูก License Key</h3>
        <button id="closeLicenseBtn" type="button" className="text-xs text-slate-400 hover:text-white">ปิด</button>
      </div>
      <p className="text-xs text-slate-400">บัญชี Google ที่ผูกสิทธิ์: <span id="licenseEmailLabel" className="text-sky-400 font-semibold"></span></p>
      <input id="licenseInput" type="text" defaultValue="ROYAL-2026-FIXIT-PRO" className="w-full bg-[#080E1C] border border-[#2A406B] rounded-xl px-4 py-2.5 text-xs font-mono-code text-center uppercase text-white focus:outline-none focus:border-emerald-400" />
      <div className="grid grid-cols-5 gap-1 text-[10px] font-bold">
        <button data-k="BASIC-7D-FIXIT" type="button" className="preset-k py-1.5 rounded bg-[#080E1C] border border-[#223457] hover:border-sky-400">BASIC</button>
        <button data-k="SILVER-30D-FIXIT" type="button" className="preset-k py-1.5 rounded bg-[#080E1C] border border-[#223457] hover:border-sky-400">SILVER</button>
        <button data-k="GOLD-180D-FIXIT" type="button" className="preset-k py-1.5 rounded bg-[#080E1C] border border-[#223457] hover:border-sky-400">GOLD</button>
        <button data-k="PLATINUM-360D-FIXIT" type="button" className="preset-k py-1.5 rounded bg-[#080E1C] border border-[#223457] hover:border-sky-400">PLATINUM</button>
        <button data-k="ROYAL-5Y-FIXIT" type="button" className="preset-k py-1.5 rounded bg-purple-500/20 border border-purple-400 text-purple-300">ROYAL</button>
      </div>
      <button id="applyLicenseBtn" type="button" className="btn-primary-blue w-full py-2.5 rounded-xl text-xs font-bold">ยืนยันเปิดใช้งานคีย์</button>
    </div>
  </div>

  {/* ==================== APP LIST MODAL ==================== */}
  <div id="appListModal" className="hidden fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
    <div className="w-full max-w-2xl max-h-[82vh] glass-panel rounded-2xl flex flex-col overflow-hidden">
      <div className="p-4 border-b border-[#1E2E4D] flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-white">รายการแอพทั้งหมดในเครื่อง (442 แพ็กเกจ)</h3>
          <p className="text-[11px] text-slate-400">แบ่งระดับความเสี่ยง: แดง = อันตรายสูง • เหลือง = น่าสงสัย • เขียว = ปลอดภัย</p>
        </div>
        <button id="closeAppsModalBtn" type="button" className="px-3 py-1 rounded-lg bg-[#0D1629] border border-[#24375C] text-xs">ปิด</button>
      </div>
      <div id="appsModalBody" className="p-4 overflow-y-auto space-y-2.5"></div>
    </div>
  </div>


  {/* ==================== USB PLUG-IN ACTION CHOOSER MODAL (เลือกทำงานเมื่อเสียบสาย USB — ไม่สแกน/ลบเองอัตโนมัติ) ==================== */}
  <div id="usbActionModal" className="hidden fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-[65]">
    <div className="w-full max-w-lg bg-[#0F182B] border border-[#3B5998] rounded-2xl p-5 shadow-2xl space-y-4">
      <div className="flex items-start justify-between gap-3 border-b border-[#1E2E4D] pb-3">
        <div>
          <span id="usbModalStatusBadge" className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[10px] font-bold">🔌 ตรวจพบการเชื่อมต่อสาย USB แล้ว</span>
          <h3 id="usbModalDeviceTitle" className="text-base font-extrabold text-white mt-1.5">Samsung SM-A546E</h3>
          <p id="usbModalDeviceSub" className="text-[11px] text-slate-400 mt-0.5">กรุณาเลือกคำสั่งที่ต้องการทำกับมือถือเครื่องนี้ (ระบบจะยังไม่สแกนหรือลบแอพจนกว่าช่างจะเลือก)</p>
        </div>
        <button id="closeUsbActionModalBtn" type="button" className="px-2.5 py-1 rounded-lg bg-[#080E1C] border border-[#24375C] text-xs text-slate-300 hover:text-white">✕</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button id="usbChoiceAutoScanBtn" type="button" className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/45 hover:bg-rose-500/25 text-left transition space-y-1">
          <div className="text-xs font-extrabold text-rose-300">⚡ สแกนและกำจัดไวรัสอัตโนมัติ</div>
          <div className="text-[10px] text-slate-300">สแกนฐานข้อมูล 10,360+ ตัว + ลบแอพโฆษณาและ Launcher ปลอมทันที (ไม่ลบแอพลูกค้า)</div>
        </button>

        <button id="usbChoiceDeepScanBtn" type="button" className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-500/45 hover:bg-amber-500/25 text-left transition space-y-1">
          <div className="text-xs font-extrabold text-amber-300">🔍 สแกนละเอียด (เลือกลบเอง)</div>
          <div className="text-[10px] text-slate-300">สแกนแอพทั้งหมด + APK นอก Play Store พร้อมแสดง % ความเสี่ยงให้ช่างเช็คก่อนลบ</div>
        </button>

        <button id="usbChoiceAllAppsBtn" type="button" className="p-3.5 rounded-xl bg-indigo-500/15 border border-indigo-400/45 hover:bg-indigo-500/25 text-left transition space-y-1">
          <div className="text-xs font-extrabold text-indigo-300">📦 ดูรายการแอพทั้งหมด &amp; APK</div>
          <div className="text-[10px] text-slate-300">เปิดตารางแอพผู้ใช้ + แอพระบบแบบการ์ด 4 คอลัมน์ พร้อมเช็คสิทธิ์และเลือกลบ</div>
        </button>

        <button id="usbChoiceSysRepairBtn" type="button" className="p-3.5 rounded-xl bg-cyan-500/15 border border-cyan-400/45 hover:bg-cyan-500/25 text-left transition space-y-1">
          <div className="text-xs font-extrabold text-cyan-300">🛠 กู้คืนไฟล์ระบบ / เครื่องมือซ่อม</div>
          <div className="text-[10px] text-slate-300">ตรวจเช็คและซ่อมแซมไฟล์ระบบหลัก แบตเตอรี่ ฮาร์ดแวร์ และ Reset Factory</div>
        </button>

        <button id="usbChoiceCheckModelBtn" type="button" className="p-3.5 rounded-xl bg-sky-500/15 border border-sky-500/45 hover:bg-sky-500/25 text-left transition space-y-1">
          <div className="text-xs font-extrabold text-sky-300">📱 เช็คชื่อรุ่น &amp; ข้อมูลเครื่อง</div>
          <div className="text-[10px] text-slate-300">แสดงชื่อรุ่น ยี่ห้อ ระบบปฏิบัติการ Serial และสถานะเครื่อง (ใช้ได้แม้ไม่เปิด Debug)</div>
        </button>

        <button id="usbChoicePartsBtn" type="button" className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/45 hover:bg-emerald-500/25 text-left transition space-y-1">
          <div className="text-xs font-extrabold text-emerald-300">🔧 เช็คอะไหล่เทียบ (จอ/แบต)</div>
          <div className="text-[10px] text-slate-300">ค้นหาหน้าจอ แบตเตอรี่ และรหัสโมเดลอื่นที่ใช้ร่วมกับเครื่องนี้ได้ทันที</div>
        </button>

        <button id="usbChoiceMonthlyDebugBtn" type="button" className="sm:col-span-2 p-3.5 rounded-xl bg-amber-500/15 border border-amber-400/50 hover:bg-amber-500/25 text-left transition space-y-1">
          <div className="text-xs font-extrabold text-amber-300">🛠 สแกน &amp; ลบไวรัส (เครื่องรายเดือน / ไม่เปิด USB Debug)</div>
          <div className="text-[10px] text-slate-300">สแกนไฟล์ APK มัลแวร์ผ่านโหมดถ่ายโอนไฟล์ USB MTP, เชื่อมต่อ Wi-Fi Debugging หรือลบผ่าน Safe Mode</div>
        </button>
      </div>

      <div className="flex items-center justify-between pt-1 text-[11px]">
        <span className="text-emerald-400 font-semibold">⚡ พร้อมทำงานทันทีเมื่อเสียบสาย USB • ปลอดภัย 100%</span>
        <button id="usbChoiceDismissBtn" type="button" className="px-3 py-1.5 rounded-lg bg-[#080E1C] border border-[#24375C] text-slate-300 hover:text-white font-semibold">ปิดหน้าต่างนี้</button>
      </div>
    </div>
  </div>

  {/* ==================== APP DETAIL INSPECTOR MODAL (เช็คแอพก่อนลบ / ดูรายละเอียดแอพระบบและ APK) ==================== */}
  <div id="appDetailModal" className="hidden fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
    <div className="w-full max-w-xl bg-[#0F182B] border border-[#3B5998] rounded-2xl p-5 shadow-2xl space-y-3.5">
      <div className="flex items-start justify-between gap-3 border-b border-[#1E2E4D] pb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span id="detailRiskBadge" className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-rose-500/20 text-rose-300 border border-rose-500/40">ความเสี่ยง 95%</span>
            <span id="detailSourceBadge" className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">ไฟล์ APK</span>
          </div>
          <h3 id="detailPkgTitle" className="text-sm font-mono-code font-bold text-white mt-1.5 break-all">-</h3>
        </div>
        <button id="closeAppDetailBtn" type="button" className="px-2.5 py-1 rounded-lg bg-[#080E1C] border border-[#24375C] text-xs text-slate-300 hover:text-white shrink-0">✕ ปิด</button>
      </div>

      {/* Risk Percentage Bar */}
      <div className="bg-[#080E1C] border border-[#1E2E4D] rounded-xl p-3 space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-300 font-semibold">ระดับความเสี่ยงของแอพนี้</span>
          <strong id="detailRiskPctText" className="font-mono-code text-rose-400">0%</strong>
        </div>
        <div className="w-full h-2.5 bg-[#15223B] rounded-full overflow-hidden">
          <div id="detailRiskBar" className="h-full bg-rose-500 transition-all duration-300" style={{ width: "0%" }}></div>
        </div>
        <p id="detailReasonText" className="text-[11px] text-slate-300 pt-1">-</p>
      </div>

      {/* Detailed Metadata Grid */}
      <div className="grid grid-cols-2 gap-2 text-[11px]">
        <div className="bg-[#080E1C] border border-[#1E2E4D] rounded-xl p-2.5">
          <span className="text-slate-400 block text-[10px]">ประเภทแอพ</span>
          <strong id="detailAppType" className="text-white">-</strong>
        </div>
        <div className="bg-[#080E1C] border border-[#1E2E4D] rounded-xl p-2.5">
          <span className="text-slate-400 block text-[10px]">แหล่งที่มาการติดตั้ง</span>
          <strong id="detailInstaller" className="text-amber-300 break-all">-</strong>
        </div>
        <div className="bg-[#080E1C] border border-[#1E2E4D] rounded-xl p-2.5">
          <span className="text-slate-400 block text-[10px]">เวอร์ชัน (Version)</span>
          <strong id="detailVersion" className="text-sky-300 font-mono-code">-</strong>
        </div>
        <div className="bg-[#080E1C] border border-[#1E2E4D] rounded-xl p-2.5">
          <span className="text-slate-400 block text-[10px]">วันที่ติดตั้งครั้งแรก</span>
          <strong id="detailInstallDate" className="text-slate-200 font-mono-code">-</strong>
        </div>
      </div>

      <div className="bg-[#080E1C] border border-[#1E2E4D] rounded-xl p-2.5 text-[11px] space-y-1">
        <span className="text-slate-400 block text-[10px]">เส้นทางไฟล์ APK (Path)</span>
        <div id="detailApkPath" className="font-mono-code text-[10px] text-slate-300 break-all">-</div>
      </div>

      <div className="bg-[#080E1C] border border-[#1E2E4D] rounded-xl p-2.5 text-[11px] space-y-1">
        <span className="text-slate-400 block text-[10px]">สิทธิ์อันตรายที่ตรวจพบ (Permissions)</span>
        <div id="detailPermsList" className="font-mono-code text-[10px] text-rose-300 break-all">-</div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-1">
        <button id="detailCancelBtn" type="button" className="px-3.5 py-2 rounded-xl bg-[#080E1C] border border-[#24375C] text-xs font-semibold text-slate-300 hover:text-white">ปิดหน้าต่าง</button>
        <button id="detailDeleteBtn" type="button" className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow">🗑 ลบแอพนี้ทันที</button>
      </div>
    </div>
  </div>

  {/* Disable Developer Mode Modal (PC ADB + On-Device) */}
  <div id="disableDevModal" className="hidden fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
    <div className="w-full max-w-lg rounded-2xl bg-[#0B1222] border border-[#223457] p-5 space-y-4 shadow-2xl">
      <div className="flex items-center justify-between border-b border-[#1A2845] pb-3">
        <div>
          <h3 className="text-sm font-bold text-white">⛔ ปิดโหมดนักพัฒนา (Developer Options)</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">ปิดเพื่อใช้งานแอพธนาคาร (K PLUS, SCB, เป๋าตัง) ได้ปกติหลังสแกนเสร็จ</p>
        </div>
        <button id="closeDisableDevModal" type="button" className="text-slate-400 hover:text-white text-sm px-2 py-1">✕</button>
      </div>

      <div className="space-y-2.5 text-xs">
        <div className="p-3.5 rounded-xl bg-[#080E1C] border border-rose-500/35 space-y-2">
          <div className="font-bold text-rose-400">วิธีที่ 1: สั่งปิดผ่านคอมพิวเตอร์ทันที (ADB 1-Click)</div>
          <p className="text-[11px] text-slate-400">ส่งคำสั่งปิด <code>{"development_settings_enabled = 0"}</code> และ <code>{"adb_enabled = 0"}</code> ไปยังมือถือที่เสียบสาย USB อยู่ตอนนี้ (สาย USB Debugging จะตัดการเชื่อมต่อทันทีเมื่อปิดสำเร็จ)</p>
          <button id="execDisableDevPcBtn" type="button" className="w-full py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs">
            💻 สั่งปิดโหมดนักพัฒนาผ่านคอมทันที
          </button>
        </div>

        <div className="p-3.5 rounded-xl bg-[#080E1C] border border-amber-500/35 space-y-2">
          <div className="font-bold text-amber-400">วิธีที่ 2: เปิดหน้าปิดโหมดพัฒนาในตัวเครื่องมือถือ</div>
          <p className="text-[11px] text-slate-400">สั่งเปิดหน้า <strong>"ทางเลือกผู้พัฒนา"</strong> บนหน้าจอมือถือให้กดปิดสวิตช์เอง (ใช้ได้กับทุกรุ่นแม้รุ่นที่ล็อกคำสั่ง ADB)</p>
          <button id="execOpenDevOnPhoneBtn" type="button" className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs">
            📱 เปิดหน้าปิดโหมดพัฒนาบนมือถือทันที
          </button>
          <div className="pt-1.5 border-t border-[#1A2845] text-[11px] text-slate-400 space-y-1">
            <div className="font-semibold text-slate-300">วิธีปิดเองในตัวเครื่อง (กรณีถอดสาย USB แล้ว):</div>
            <div>• <strong>Samsung:</strong> การตั้งค่า → ทางเลือกผู้พัฒนา (ล่างสุด) → กดปิดสวิตช์ด้านบน</div>
            <div>• <strong>OPPO / realme:</strong> การตั้งค่า → การตั้งค่าระบบ → ตัวเลือกสำหรับนักพัฒนา → ปิด</div>
            <div>• <strong>vivo / Xiaomi:</strong> การตั้งค่า → ระบบ / การตั้งค่าเพิ่มเติม → ตัวเลือกนักพัฒนา → ปิด</div>
          </div>
        </div>
      </div>

      <div id="disableDevResultBox" className="hidden p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-medium"></div>
    </div>
  </div>


  {/* Admin PIN Login Modal */}
  <div id="adminPinModal" className="hidden fixed inset-0 z-[90] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
    <div className="w-full max-w-sm rounded-2xl bg-[#0B1222] border border-amber-500/40 p-5 space-y-4 shadow-2xl">
      <div className="flex items-center justify-between border-b border-[#1A2845] pb-2.5">
        <div>
          <h3 className="text-sm font-bold text-white">👑 เข้าสู่ระบบหลังบ้านแอดมิน</h3>
          <p className="text-[11px] text-slate-400">จัดการไลเซนส์คีย์และรายชื่อผู้ใช้งานทั้งหมด</p>
        </div>
        <button id="closeAdminPinModal" type="button" className="text-slate-400 hover:text-white text-sm px-2">✕</button>
      </div>
      <form id="adminPinForm" className="space-y-3">
        <div>
          <label className="block text-[11px] text-slate-400 mb-1">รหัสผ่านแอดมิน (Admin PIN)</label>
          <input id="adminPinInput" type="password" placeholder="กรอก Admin PIN (ค่าเริ่มต้น: FIXIT-2026)" required className="w-full bg-[#080E1C] border border-[#24375C] rounded-xl px-3.5 py-2.5 text-xs font-mono-code text-white focus:outline-none focus:border-amber-400" />
        </div>
        <button type="submit" className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs shadow-lg">
          🔓 เข้าสู่หลังบ้านแอดมิน
        </button>
      </form>
    </div>
  </div>

  {/* Full Admin Backend Dashboard Modal */}
  <div id="adminDashboardModal" className="hidden fixed inset-0 z-[95] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
    <div className="w-full max-w-5xl max-h-[92vh] rounded-2xl bg-[#0B1222] border border-[#223457] shadow-2xl flex flex-col overflow-hidden">
      <div className="px-5 py-3.5 border-b border-[#1A2845] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-lg">👑</span>
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-white">ระบบหลังบ้านแอดมิน — Fixit Shield Pro</h2>
            <p className="text-[11px] text-slate-400">ออก License Key • จัดการผู้ใช้งานทั้งหมด • ตั้งค่าลิงก์ดาวน์โหลดโปรแกรม</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button id="adminExportCsvBtn" type="button" className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold">⬇ ส่งออกรายชื่อ CSV</button>
          <button id="closeAdminDashBtn" type="button" className="px-3 py-1.5 rounded-xl bg-[#080E1C] border border-[#24375C] text-slate-300 hover:text-white text-xs font-bold">✕ ปิด</button>
        </div>
      </div>

      <div className="px-5 pt-3.5 grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
        <div className="p-3 rounded-xl bg-[#080E1C] border border-[#1E2E4D]">
          <div className="text-[10px] text-slate-400">ผู้ใช้งานทั้งหมด</div>
          <div id="admKpiTotalUsers" className="text-xl font-extrabold text-white font-mono-code mt-0.5">0</div>
        </div>
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/35">
          <div className="text-[10px] text-emerald-300">กำลังใช้งาน (Active)</div>
          <div id="admKpiActiveUsers" className="text-xl font-extrabold text-emerald-400 font-mono-code mt-0.5">0</div>
        </div>
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/35">
          <div className="text-[10px] text-amber-300">หมดอายุ</div>
          <div id="admKpiExpiredUsers" className="text-xl font-extrabold text-amber-300 font-mono-code mt-0.5">0</div>
        </div>
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/35">
          <div className="text-[10px] text-rose-300">ถูกระงับสิทธิ์</div>
          <div id="admKpiSuspendedUsers" className="text-xl font-extrabold text-rose-400 font-mono-code mt-0.5">0</div>
        </div>
        <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/35">
          <div className="text-[10px] text-sky-300">คีย์พร้อมใช้งาน</div>
          <div id="admKpiUnusedKeys" className="text-xl font-extrabold text-sky-400 font-mono-code mt-0.5">0</div>
        </div>
      </div>

      <div className="px-5 pt-3 flex flex-wrap gap-2 border-b border-[#1A2845] pb-2.5 text-xs">
        <button data-admtab="users" type="button" className="adm-tab-btn btn-primary-blue px-3.5 py-1.5 rounded-xl font-bold">👥 รายชื่อผู้ใช้งานทั้งหมด</button>
        <button data-admtab="keys" type="button" className="adm-tab-btn px-3.5 py-1.5 rounded-xl bg-[#080E1C] border border-[#24375C] text-slate-300 font-semibold">🔑 สร้างและจัดการ License Key</button>
        <button data-admtab="download" type="button" className="adm-tab-btn px-3.5 py-1.5 rounded-xl bg-[#080E1C] border border-[#24375C] text-slate-300 font-semibold">⬇ ลิงก์ดาวน์โหลดโปรแกรม & ตั้งค่า</button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        <div id="admTabUsers" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <input id="admUserSearch" type="text" placeholder="ค้นหาชื่อร้าน, อีเมล, เบอร์โทร หรือ License Key..." className="flex-1 min-w-[200px] bg-[#080E1C] border border-[#24375C] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400" />
              <select id="admUserFilter" className="bg-[#080E1C] border border-[#24375C] rounded-xl px-3 py-2 text-xs text-white">
                <option value="ALL">สถานะทั้งหมด</option>
                <option value="ACTIVE">ใช้งานอยู่</option>
                <option value="EXPIRED">หมดอายุ</option>
                <option value="SUSPENDED">ถูกระงับ</option>
              </select>
            </div>
            <button id="toggleAddUserFormBtn" type="button" className="btn-primary-blue px-3.5 py-2 rounded-xl text-xs font-bold">+ เพิ่มผู้ใช้งานและออกคีย์</button>
          </div>

          <form id="admAddUserForm" className="hidden p-3.5 rounded-xl bg-[#080E1C] border border-sky-500/40 grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
            <input id="admNewName" type="text" placeholder="ชื่อผู้ใช้ / ชื่อร้าน" required className="bg-[#0B1222] border border-[#24375C] rounded-lg px-2.5 py-2 text-white" />
            <input id="admNewEmail" type="email" placeholder="อีเมล" required className="bg-[#0B1222] border border-[#24375C] rounded-lg px-2.5 py-2 text-white" />
            <input id="admNewPhone" type="text" placeholder="เบอร์โทร" className="bg-[#0B1222] border border-[#24375C] rounded-lg px-2.5 py-2 text-white" />
            <select id="admNewTier" defaultValue="GOLD" className="bg-[#0B1222] border border-[#24375C] rounded-lg px-2.5 py-2 text-white">
              <option value="BASIC">BASIC (7 วัน)</option>
              <option value="SILVER">SILVER (30 วัน)</option>
              <option value="GOLD">GOLD (180 วัน)</option>
              <option value="PLATINUM">PLATINUM (360 วัน)</option>
              <option value="ROYAL">ROYAL (5 ปี / 1825 วัน)</option>
            </select>
            <button type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg px-3 py-2">บันทึก + ออกคีย์</button>
          </form>

          <div className="overflow-x-auto rounded-xl border border-[#1E2E4D]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#080E1C] text-slate-400 border-b border-[#1E2E4D]">
                <tr>
                  <th className="px-3 py-2.5">ผู้ใช้งาน / ร้าน</th>
                  <th className="px-3 py-2.5">License Key</th>
                  <th className="px-3 py-2.5">แพ็กเกจ / วันคงเหลือ</th>
                  <th className="px-3 py-2.5">รหัสเครื่อง (HWID)</th>
                  <th className="px-3 py-2.5">สถานะ</th>
                  <th className="px-3 py-2.5 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody id="admUsersTbody" className="divide-y divide-[#1A2845]"></tbody>
            </table>
          </div>
        </div>

        <div id="admTabKeys" className="hidden space-y-4">
          <form id="admGenKeyForm" className="p-4 rounded-xl bg-[#080E1C] border border-amber-500/40 grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs items-end">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">แพ็กเกจไลเซนส์</label>
              <select id="admGenTier" defaultValue="GOLD" className="w-full bg-[#0B1222] border border-[#24375C] rounded-lg px-2.5 py-2 text-white">
                <option value="BASIC">BASIC — 7 วัน</option>
                <option value="SILVER">SILVER — 30 วัน</option>
                <option value="GOLD">GOLD — 180 วัน</option>
                <option value="PLATINUM">PLATINUM — 360 วัน</option>
                <option value="ROYAL">ROYAL — 5 ปี (1825 วัน)</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">จำนวนคีย์ที่ต้องการสร้าง</label>
              <input id="admGenCount" type="number" min="1" max="20" defaultValue="1" className="w-full bg-[#0B1222] border border-[#24375C] rounded-lg px-2.5 py-2 text-white" />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">หมายเหตุลูกค้า (ถ้ามี)</label>
              <input id="admGenNote" type="text" placeholder="เช่น ลูกค้าร้านมือถือบุรีรัมย์" className="w-full bg-[#0B1222] border border-[#24375C] rounded-lg px-2.5 py-2 text-white" />
            </div>
            <button type="submit" className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-lg px-3 py-2">⚡ สร้าง License Key</button>
          </form>

          <div className="overflow-x-auto rounded-xl border border-[#1E2E4D]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#080E1C] text-slate-400 border-b border-[#1E2E4D]">
                <tr>
                  <th className="px-3 py-2.5">License Key</th>
                  <th className="px-3 py-2.5">แพ็กเกจ</th>
                  <th className="px-3 py-2.5">สถานะ</th>
                  <th className="px-3 py-2.5">ผู้ใช้งานที่ผูก</th>
                  <th className="px-3 py-2.5">หมายเหตุ</th>
                  <th className="px-3 py-2.5 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody id="admKeysTbody" className="divide-y divide-[#1A2845]"></tbody>
            </table>
          </div>
        </div>

        <div id="admTabDownload" className="hidden space-y-4 text-xs">
          <div className="p-4 rounded-xl bg-[#080E1C] border border-emerald-500/40 space-y-3">
            <div className="font-bold text-emerald-400 text-sm">⬇ ลิงก์ดาวน์โหลดโปรแกรม Fixit Shield Pro (สำหรับส่งให้ลูกค้า)</div>
            <p className="text-[11px] text-slate-400">ใส่ลิงก์ดาวน์โหลดไฟล์ตัวติดตั้ง <code>install.exe</code> (เช่น ลิงก์ GitHub Releases, Google Drive หรือเว็บของร้าน) ระบบจะแสดงปุ่มดาวน์โหลดให้ลูกค้าอัตโนมัติทั้งหน้าล็อกอินและแถบเมนูด้านบน</p>
            <div className="flex flex-wrap gap-2">
              <input id="admDownloadUrlInput" type="url" placeholder="https://github.com/your-org/fixit-shield-pro/releases/latest/download/install.exe" className="flex-1 min-w-[260px] bg-[#0B1222] border border-[#24375C] rounded-xl px-3 py-2 text-xs font-mono-code text-white" />
              <button id="admSaveDownloadUrlBtn" type="button" className="btn-primary-blue px-4 py-2 rounded-xl font-bold">บันทึกลิงก์</button>
              <button id="admCopyDownloadUrlBtn" type="button" className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold">📋 คัดลอกลิงก์ส่งลูกค้า</button>
              <button id="admTestDownloadUrlBtn" type="button" className="px-3.5 py-2 rounded-xl bg-[#0B1222] border border-[#24375C] text-slate-200 font-semibold">เปิดลิงก์</button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#080E1C] border border-amber-500/35 space-y-3">
            <div className="font-bold text-amber-300 text-sm">🔐 เปลี่ยนรหัสผ่านหลังบ้านแอดมิน (Admin PIN)</div>
            <div className="flex flex-wrap gap-2">
              <input id="admNewPinInput" type="text" placeholder="ตั้งรหัสผ่าน Admin PIN ใหม่ (อย่างน้อย 4 ตัวอักษร)" className="flex-1 min-w-[220px] bg-[#0B1222] border border-[#24375C] rounded-xl px-3 py-2 text-xs font-mono-code text-white" />
              <button id="admSavePinBtn" type="button" className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 rounded-xl font-extrabold">เปลี่ยนรหัสแอดมิน</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  

  {/* ==================== V1 FACTORY RESET 2-STEP SAFETY MODAL ==================== */}
  <div id="factoryResetModal" className="hidden fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
    <div className="w-full max-w-lg glass-panel rounded-2xl p-6 border-2 border-rose-500/70 shadow-[0_0_50px_rgba(244,63,94,0.3)] space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/50 text-rose-300 text-xs font-extrabold">⚠ คำเตือนระดับสูง</span>
          <h3 className="text-xl font-extrabold text-white mt-1.5">Reset Factory คืนค่าโรงงาน</h3>
          <p id="factoryResetTargetDevice" className="text-xs text-amber-300 font-bold mt-0.5">อุปกรณ์เป้าหมาย: รอตรวจสอบรุ่นที่เชื่อมต่อ</p>
        </div>
        <button id="closeFactoryResetModalBtn" type="button" className="px-2.5 py-1 rounded-lg bg-[#162544] text-slate-300 hover:text-white text-xs font-bold">✕</button>
      </div>

      <div className="rounded-xl bg-rose-500/15 border border-rose-500/45 p-3.5 text-xs text-rose-200 space-y-1">
        <div className="font-extrabold text-rose-300">การดำเนินการนี้จะล้างข้อมูลทั้งหมดในเครื่องโทรศัพท์:</div>
        <div>• รูปภาพ วิดีโอ แชต LINE/WhatsApp บัญชี Google และแอพที่ติดตั้งไว้จะหายทั้งหมด</div>
        <div>• แนะนำให้ออกจากบัญชี Google (FRP) ก่อนคืนค่าโรงงานเพื่อไม่ให้ติดล็อกบัญชี</div>
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-bold text-slate-200">เลือกวิธีการคืนค่าโรงงาน:</label>
        <select id="factoryResetModeSelect" className="w-full rounded-xl px-3 py-2.5 text-xs font-bold border">
          <option value="recovery">1. รีบูตเข้า Recovery Mode (แนะนำ — รองรับ Samsung/Xiaomi/OPPO/vivo ทุกรุ่น)</option>
          <option value="settings">2. เปิดหน้า 'รีเซ็ต / คืนค่าโรงงาน' บนหน้าจอมือถือโดยตรง</option>
          <option value="broadcast">3. ส่งคำสั่ง Factory Reset ผ่าน ADB (MASTER_CLEAR / สำรองเข้า Recovery)</option>
        </select>
      </div>

      <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#091121] border border-[#2B426D] cursor-pointer">
        <input id="confirmFactoryResetChk" type="checkbox" className="mt-1 w-4 h-4 accent-rose-500 shrink-0" />
        <span className="text-xs text-slate-200 font-semibold">ฉันยืนยันว่าได้แจ้งลูกค้าและสำรองข้อมูลสำคัญเรียบร้อยแล้ว ต้องการคืนค่าโรงงานเครื่องนี้จริง</span>
      </label>

      <div id="factoryResetResultBox" className="hidden rounded-xl bg-emerald-500/15 border border-emerald-400/45 p-3 text-xs text-emerald-300 font-semibold"></div>

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#223557]">
        <button id="cancelFactoryResetBtn" type="button" className="px-4 py-2 rounded-xl bg-[#162544] border border-[#355285] text-slate-200 text-xs font-bold">ยกเลิก</button>
        <button id="execFactoryResetBtn" type="button" disabled className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-extrabold shadow">⚠ ยืนยัน Reset Factory</button>
      </div>
    </div>
  </div>
    </>
  );
}

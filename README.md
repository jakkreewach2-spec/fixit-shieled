# Fixit Shield Pro (V3.0)

All-in-One Android Anti-Adware/Malware Scanner & Phone Repair Shop Suite (Windows Desktop Electron + ADB + scrcpy + WebUSB).

## Key Features
- **Instant USB Device Info & Exact Model Name Display (New in V3.0)**:
  - **Plug-in & Show Immediately**: As soon as a phone is plugged in via USB, Fixit Shield Pro detects and displays a prominent device info banner with the **exact model name**, brand, firmware/mode, `VID:PID`, serial, and detection source — **even while the screen is locked, screen is off, USB Debugging is unauthorized/disabled, or the phone is in powered-off/boot/flash mode**.
  - **Multi-Mode Powered-Off & Boot Detection**: Identifies **Samsung Download/Odin & Recovery**, **MediaTek PreLoader / BROM / Meta**, **Qualcomm EDL 9008 / Diag 900E / QHSUSB 9006**, **Unisoc SPRD**, **HUAWEI USB COM 1.0**, **Fastboot / Bootloader** (queries `product`, `model`, `sku`, `version-bootloader` live), and **ADB Recovery / Sideload / Unauthorized / Offline** states.
  - **Faster Auto-Polling & Live Metadata Upgrade**: Tightened USB polling (`900ms`) with faster initial detection (`200–300ms`) and automatic live upgrades when generic PnP names resolve into exact WPD / AT Modem / Fastboot / ADB model names. (Note: Completely dead phones emitting zero USB electrical signal cannot expose a model name over USB.)
- **Strict Zero-Deletion Customer App Protection (V2.9)**:
  - **100% Protected Categories (Hard-Locked in Scan & Uninstall)**: Never deletes **any banking apps** (KBank/K-PLUS, SCB EASY, Krungthai NEXT, Paotang, Bangkok Bank, Krungsri/Kept, ttb, GSB/MyMo, BAAC, GHB, TISCO, KKP, LH Bank, UOB, CIMB, LINE BK, MAKE by KBank, Dime!, etc.), **TrueMoney / AscendMoney / e-Wallets**, **CCTV / Security Camera apps** (Hikvision, HiLook, EZVIZ, Dahua/DMSS/gDMSS, IMOU, TP-Link Tapo/Vigi, Tuya/Smart Life, Reolink, Yoosee, V380, iCSee, XMEye, Watashi, HiView, VStarcam, etc.), or core customer apps.
  - **Official App Store Hard Guard**: Blocks deletion of **any app downloaded from Google Play Store or official OEM stores** (Galaxy Store, OPPO/realme/OnePlus App Market, vivo V-Appstore, Xiaomi GetApps/Mi Picks, Huawei AppGallery, HONOR App Market, Transsion Palm Store, Amazon Appstore, Lenovo/ASUS/Sony stores) — verified live via Android package installer checks inside both Electron ADB and WebADB before every uninstall.
  - **Pop-up Adware Only**: Only non-store/sideloaded pop-up adware and rogue fake launchers can be removed; Live Pop-up Catcher, Deep Scan, All Apps, and Safe Mode guides all enforce the same protection policy.
- **7-Step Automatic Connection Repair & Self-Healing**:
  - **Auto-Repair & Auto-Connect (`autoRepairAndConnect()`)**: Runs automatically if QR pairing or Wi-Fi connection fails (and available via 1-click button on Home & Monthly-Plan tabs). Checks PC LAN/Wi-Fi, ADB binary, restarts ADB server cleanly, automatically switches mDNS backend (**OpenScreen ↔ Bonjour/Legacy**), probes saved profiles, restarts No-Debug QR Bridge, and checks Windows Firewall with a safe copyable `profile=private` rule.
  - **Stuck-Busy Watchdog & Live Step-by-Step Timeline**: Streams every diagnostic step (`network`, `adb_bin`, `adb_server`, `mdns`, `discover`, `profiles`, `bridge`) live to the UI so technicians can see exactly what happened and what was repaired.
  - **Monthly-Plan Debug Workbench & Available Tools Matrix**: Dedicated tab showing live device info, connection status, and a real-time 9-tool matrix (`พร้อมใช้` vs `รอต่อ Debug`) with 1-click launch buttons.
  - **Detailed Per-Brand No-Debug Connection Guides**: Step-by-step instructions to connect and clean monthly-plan phones **without enabling USB Debug or Wi-Fi Debug** (Camera QR Bridge, USB MTP file transfer, and Safe Mode) for Samsung, OPPO/realme, vivo/iQOO, Xiaomi/Redmi/POCO, HONOR/Huawei, and Infinix/Tecno/itel — plus a quick toggle to USB/Wi-Fi Debug guides.
- **Reliable Wi-Fi QR Pairing & Live Status Tracking**:
  - **ADB mDNS Check & 1-Click Reset (`🛠 รีเซ็ต mDNS`)**: Automatically checks `adb mdns check` before generating Wireless Debugging QR codes, restarts the ADB server with `ADB_MDNS_OPENSCREEN=1` when needed, and shows a live `mDNS` status badge on the Home Screen.
  - **Full Live Connection Status**: Shows real-time stage updates (`กำลังรอสแกน` → `พบมือถือ / กำลังจับคู่ 1/4` → `จับคู่แล้ว กำลังเชื่อมต่อ` → `เชื่อมต่อแล้ว เริ่มสแกนไวรัสอัตโนมัติ`) plus clear warnings if PC network/mDNS/Firewall needs attention.
  - **Smarter QR Auto-Pair & Bridge Startup**: Flexible mDNS parser, OEM-friendly pairing target matching with retry limit, same-IP connect prioritization, awaited Bridge startup before window load, `/api/ping` health check, Retry button on mobile companion page, and Windows 10/11 WinRT Mobile Hotspot fallback for `FixitShieldPro-WiFi`.
- **Home Screen QR Wireless Connect Hub & Auto-Start**:
  - Placed directly on the **Home Screen** so regular phones can connect by scanning with their normal **Camera** (to inspect real device info, screen/CPU/RAM hint, suspicious APKs & Safe Mode guide) or via **Android 11+ Wireless Debugging QR** (to auto-pair, auto-connect, display live status, and **automatically launch the 5-Threat virus scan**).
  - **Fixed Windows QR Pairing Bugs**: Enables `ADB_MDNS_OPENSCREEN=1` for reliable Windows mDNS QR discovery, detects both `IP:Port` and `_adb-tls-connect` wireless serials consistently, and supports alphanumeric QR pairing passwords safely.
  - **Program Wi-Fi Name (`FixitShieldPro-WiFi`)**: Brands QR pairing services, Home Screen badge, and mobile companion page as `FixitShieldPro-WiFi`. Includes a real Windows Mobile Hotspot helper (`netsh wlan set hostednetwork`) for Wi-Fi-capable PCs, with an honest LAN-router fallback for Ethernet-only desktop PCs without a Wi-Fi card.
- **Dual Auto QR Code Pairing Hub**: Generates two crisp offline QR codes automatically using `qrcode`:
  1. **QR #1 — Android 11+ Wireless Debugging Auto-Pair (`WIFI:T:ADB;S:...;P:...;;`)**: Scan directly in Android Settings → Wireless Debugging → Pair device with QR code. Auto-pairs via mDNS, auto-connects, and immediately launches the 5-Threat virus scanner (no typing IP/port/6-digit code!).
  2. **QR #2 — Monthly-Plan / No-Debug LAN Bridge QR**: Scan with the normal camera/LINE/Chrome (NO USB or Wireless Debug required, works even on Ethernet-only PCs without Wi-Fi). Opens the mobile companion page to inspect suspicious APK metadata, read brand-specific Safe Mode virus removal guides, and sync the 6-step cleanup checklist directly back to PC.
- **Wi-Fi / LAN Saved Profiles, Ethernet-Only PC Support & Startup Auto-Connect**: Create named profiles (e.g. `Wi-Fi ร้าน`, `A54 โต๊ะ 1`) with `IP:Port`, supports desktop PCs with **no Wi-Fi adapter** (Ethernet LAN cable plugged into the same router as the phone's Wi-Fi), includes direct TCP LAN reachability testing (`ทดสอบ LAN`), and automatically connects saved profiles on program startup.
- **5-Threat Anti-Adware/Malware Engine**: Pop-up Adware (`SYSTEM_ALERT_WINDOW`), Malvertising (`REQUEST_INSTALL_PACKAGES`), Browser Hijacker, Spyware-bundled Adware (Accessibility/Notification Listeners), and 1-Click Browser Push Adware Cleaner — while strictly protecting customer apps and user-installed APKs.
- **No-Debug & Monthly-Plan Malware Scanner**: 3 real workflows for monthly-contract phones or devices that cannot enable USB Debugging (no lock/finance bypass):
  1. **USB MTP Malware APK Scanner & Cleaner**: Scans `Download`, `Documents`, `LINE`, `Telegram`, `WhatsApp`, `Pictures`, and `DCIM` over File Transfer (MTP) to detect and safely remove suspicious installers without touching customer photos or documents.
  2. **Dual Auto QR Pairing + No-Debug LAN Bridge + Saved Wi-Fi/LAN Profiles**.
  3. **On-Device Safe Mode Removal Checklist**: Brand-specific Safe Mode + USB Debug guides (Samsung, OPPO/realme, vivo/iQOO, Xiaomi/Redmi/POCO, HONOR/Huawei, Infinix/Tecno/itel), interactive 6-step checklist synced between phone & PC, and LINE summary copy button.
- **Exact USB Model Detection & Auto-Popup Menu**: Expanded 100+ Thai-market model database, reads 15 OEM market-name properties, prevents duplicate/slash brand prefixes, validates customer device names against model codes, and fixes corrupted regex word boundaries & PowerShell/WPD/AT-modem escapes.
- **Classic Shield Logo & Modern Day/Night UI**: Redesigned classic curved royal security shield with checkmark emblem across all screens, Midnight Sapphire Night Mode & Zero-Black Daylight Mode.
- **Ultra-Fast USB Ready & Reliable Windows Installer (`install.exe` / `.bat`)**: Pre-warmed ADB daemon, decoupled non-blocking USB watcher, Windows `cmd.exe` CRLF line endings, flattened `if/goto` flow, interactive NSIS setup wizard (`oneClick: false`), disabled code-sign discovery errors, and hardened Electron startup.
- **Repair Shop Tools**: Live `scrcpy` screen mirror, Model-Aware System File Inspector & Repair, Verified Disable USB Debugging, 2-Step Confirmed Factory Reset, Repair Parts Compatibility, Hardware Diagnostics, and 10-Point QC Checklist.

## Quick Install on Windows
1. Extract the folder and double-click `INSTALL_FixitShieledPro.bat`.
2. The installer automatically closes any running instance, builds, and installs **Fixit Shield Pro**.

## How to Push Updates to GitHub
1. Create a new repository on [GitHub](https://github.com/new) (e.g. `fixit-shield-pro`).
2. Double-click `PUSH_TO_GITHUB.bat` inside this folder.
3. Paste your GitHub repository URL (first time only) and enter your commit message (e.g. `Release V3.0`).

## Versioning Rule
Increment by `+0.1` on every update (`V1` → `V1.1` → ... → `V2.3` → `V2.4` → `V2.5` → `V2.6` → `V2.7` → `V2.8` → `V2.9` → `V3.0`). Every update bumps `README.md` to the latest version and prepares the repo for pushing to GitHub (which automatically builds `install.exe` via GitHub Actions).

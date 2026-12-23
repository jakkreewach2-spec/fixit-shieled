# Fixit Shield Pro (V2.3)

All-in-One Android Anti-Adware/Malware Scanner & Phone Repair Shop Suite (Windows Desktop Electron + ADB + scrcpy + WebUSB).

## Key Features
- **5-Threat Anti-Adware/Malware Engine**: Pop-up Adware (`SYSTEM_ALERT_WINDOW`), Malvertising (`REQUEST_INSTALL_PACKAGES`), Browser Hijacker, Spyware-bundled Adware (Accessibility/Notification Listeners), and 1-Click Browser Push Adware Cleaner — while strictly protecting customer apps and user-installed APKs.
- **Auto Wi-Fi Debugging IP:Port Discovery & Instant Connect (New in V2.3)**: Uses `adb mdns services` to automatically detect Android 11+ Wireless Debugging devices on the same Wi-Fi network, auto-fills pairing/connect `IP:Port`, pairs & connects in one step (auto-grabbing the second connect port!), remembers the last connected IP, includes a 4-step Thai connection guide, and immediately launches the full 5-Threat virus scan over Wi-Fi without needing a USB Debug cable.
- **No-Debug & Monthly-Plan Malware Scanner**: 3 real workflows for monthly-contract phones or devices that cannot enable USB Debugging (no lock/finance bypass):
  1. **USB MTP Malware APK Scanner & Cleaner**: Scans `Download`, `Documents`, `LINE`, `Telegram`, `WhatsApp`, `Pictures`, and `DCIM` over File Transfer (MTP) to detect and safely remove suspicious `.apk`/`.xapk`/`.exe`/double-extension installers without touching customer photos or documents.
  2. **Auto Wireless Debugging (`mdns` + `adb pair` & `adb connect`)**: Connects Android 11+ devices over Wi-Fi automatically with no manual IP typing required.
  3. **On-Device Safe Mode Removal Checklist**: Brand-specific Safe Mode + USB Debug guides (Samsung, OPPO/realme, vivo/iQOO, Xiaomi/Redmi/POCO, HONOR/Huawei, Infinix/Tecno/itel), interactive 6-step checklist, and LINE summary copy button.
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
3. Paste your GitHub repository URL (first time only) and enter your commit message (e.g. `Release V2.3`).

## Versioning Rule
Increment by `+0.1` on every update (`V1` → `V1.1` → ... → `V2.1` → `V2.2` → `V2.3`). Every update bumps `README.md` to the latest version and prepares the repo for pushing to GitHub (which automatically builds `install.exe` via GitHub Actions).

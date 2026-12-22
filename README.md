# Fixit Shieled Pro (V1.9)

All-in-One Android Anti-Adware/Malware Scanner & Phone Repair Shop Suite (Windows Desktop Electron + ADB + scrcpy + WebUSB).

## Key Features
- **5-Threat Anti-Adware/Malware Engine**: Pop-up Adware (`SYSTEM_ALERT_WINDOW`), Malvertising (`REQUEST_INSTALL_PACKAGES`), Browser Hijacker, Spyware-bundled Adware (Accessibility/Notification Listeners), and 1-Click Browser Push Adware Cleaner — while strictly protecting customer apps and user-installed APKs.
- **Auto USB Model Detection & Auto-Popup Menu**: Reads exact brand, model name, and serial via ADB `getprop`, Windows WPD/PnP, Samsung/Android Modem `AT+DEVCONINFO`, Fastboot, and powered-off boot modes (Download/Odin, MediaTek PreLoader/BROM, Qualcomm EDL 9008, Unisoc Diag).
- **Classic Shield Logo & Modern Day/Night UI**: Redesigned classic curved royal security shield with checkmark emblem across all screens, Midnight Sapphire Night Mode & Zero-Black Daylight Mode.
- **Ultra-Fast USB Ready & Instant 6-Action Popup**: Pre-warmed ADB daemon and decoupled non-blocking USB watcher detect plugged-in phones in under 0.5 seconds, launching the instant 6-action chooser menu (Auto Scan, Deep Scan, All Apps & APK, System Repair, Check Model, Parts Compatibility) immediately while enriching OS/package metadata in the background.
- **Optimized Performance**: Streamlined scan pipeline with `requestAnimationFrame` progress coalescing, debounced app & parts search, and tightened PowerShell/AT-modem timeouts.
- **Reliable Windows Installer (`install.exe` / `.bat`)**: Fixed Windows `cmd.exe` syntax crash (CRLF line endings, flattened `if/goto` flow, escaped `&`/parentheses), switched NSIS to interactive setup wizard (`oneClick: false`), disabled code-sign discovery errors, and hardened Electron startup against missing optional modules.
- **Repair Shop Tools**: Live `scrcpy` screen mirror, Model-Aware System File Inspector & Repair, Verified Disable USB Debugging, 2-Step Confirmed Factory Reset, Repair Parts Compatibility, Hardware Diagnostics, and 10-Point QC Checklist.

## Quick Install on Windows
1. Extract the folder and double-click `INSTALL_FixitShieledPro.bat`.
2. The installer automatically closes any running instance, builds, and installs **Fixit Shieled Pro**.

## How to Push Updates to GitHub
1. Create a new repository on [GitHub](https://github.com/new) (e.g. `fixit-shieled-pro`).
2. Double-click `PUSH_TO_GITHUB.bat` inside this folder.
3. Paste your GitHub repository URL (first time only) and enter your commit message (e.g. `Release V1.9`).

## Versioning Rule
Increment by `+0.1` on every update (`V1` → `V1.1` → `V1.2` → ... → `V1.8` → `V1.9`). Every update bumps `README.md` to the latest version and prepares the repo for pushing to GitHub (which automatically builds `install.exe` via GitHub Actions).

@echo off
title Fixit Shieled Pro - 1-Click PC Installer Builder (install.exe)
cd /d "%~dp0"

echo ========================================================
echo   Fixit Shieled Pro V1.8 - Auto Build & Install (PC)
echo ========================================================
echo.

if not exist "package.json" goto NO_EXTRACT

echo [0/4] Closing old Fixit Shieled Pro / ADB / scrcpy processes...
taskkill /F /IM "Fixit Shieled Pro.exe" >nul 2>&1
taskkill /F /IM "adb.exe" >nul 2>&1
taskkill /F /IM "scrcpy.exe" >nul 2>&1
timeout /t 1 /nobreak >nul

where node >nul 2>nul
if not errorlevel 1 goto NODE_OK

echo [1/4] Node.js not found. Installing Node.js LTS automatically...
where winget >nul 2>nul
if errorlevel 1 goto NO_WINGET

winget install -e --id OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements
set "PATH=%PATH%;C:\Program Files\nodejs;%LOCALAPPDATA%\Programs\nodejs"
where node >nul 2>nul
if errorlevel 1 goto RESTART_AFTER_NODE

:NODE_OK
echo [1/4] Node.js is ready.
node -v

echo.
echo [2/4] Checking ADB & scrcpy binaries in resources\bin ...
if not exist "resources\bin" mkdir "resources\bin"
if not exist "resources\bin\adb.exe" (
  echo       Downloading official Google Android Platform-Tools (adb.exe)...
  powershell -NoProfile -ExecutionPolicy Bypass -Command "try { Invoke-WebRequest -Uri 'https://dl.google.com/android/repository/platform-tools-latest-windows.zip' -OutFile 'pt.zip' -UseBasicParsing; Expand-Archive -Path 'pt.zip' -DestinationPath 'pt_tmp' -Force; Copy-Item 'pt_tmp\platform-tools\adb.exe','pt_tmp\platform-tools\fastboot.exe','pt_tmp\platform-tools\AdbWinApi.dll','pt_tmp\platform-tools\AdbWinUsbApi.dll' 'resources\bin\' -Force; Remove-Item 'pt.zip','pt_tmp' -Recurse -Force } catch { Write-Host 'Warning: Could not auto-download ADB, continuing...' }"
)
if not exist "resources\bin\scrcpy.exe" (
  echo       Downloading official scrcpy Windows binaries...
  powershell -NoProfile -ExecutionPolicy Bypass -Command "try { Invoke-WebRequest -Uri 'https://github.com/Genymobile/scrcpy/releases/download/v2.7/scrcpy-win64-v2.7.zip' -OutFile 'sc.zip' -UseBasicParsing; Expand-Archive -Path 'sc.zip' -DestinationPath 'sc_tmp' -Force; $d = Get-ChildItem 'sc_tmp' -Directory | Select-Object -First 1; Copy-Item (Join-Path $d.FullName '*') 'resources\bin\' -Recurse -Force; Remove-Item 'sc.zip','sc_tmp' -Recurse -Force } catch { Write-Host 'Warning: Could not auto-download scrcpy, continuing...' }"
)

if exist "node_modules" goto SKIP_NPM
echo.
echo [3/4] Installing Electron & electron-builder packages - please wait 1-2 minutes...
call npm install
if errorlevel 1 goto NPM_FAIL
goto BUILD_EXE

:SKIP_NPM
echo [3/4] Packages already installed.

:BUILD_EXE
echo.
echo [4/4] Building Windows installer (release\install.exe) - please wait 2-3 minutes...
call npm run build:win
if errorlevel 1 goto BUILD_FAIL

echo.
echo ========================================================
echo   SUCCESS! Created release\install.exe
echo ========================================================
taskkill /F /IM "Fixit Shieled Pro.exe" >nul 2>&1
taskkill /F /IM "adb.exe" >nul 2>&1
taskkill /F /IM "scrcpy.exe" >nul 2>&1
if exist "%~dp0release\install.exe" (
  start "" "%~dp0release\install.exe"
) else (
  start explorer "%~dp0release"
)
echo.
echo Done! You can close this window after installation finishes.
pause
exit /b 0

:NO_EXTRACT
echo [ERROR] package.json not found!
echo Please right-click the ZIP file and select "Extract All..." first.
echo Do NOT run this file directly inside the ZIP archive.
echo.
pause
exit /b 1

:NO_WINGET
echo [ERROR] Please install Node.js LTS from https://nodejs.org
echo After installing Node.js, double-click INSTALL_FixitShieledPro.bat again.
start https://nodejs.org
echo.
pause
exit /b 1

:RESTART_AFTER_NODE
echo [INFO] Node.js installation finished.
echo Please close this window and double-click INSTALL_FixitShieledPro.bat one more time.
echo.
pause
exit /b 0

:NPM_FAIL
echo.
echo [ERROR] npm install failed. Please check your internet connection and try again.
echo.
pause
exit /b 1

:BUILD_FAIL
echo.
echo [ERROR] Building install.exe failed.
echo Tip: You can still run the app immediately by double-clicking START_NOW.bat
echo.
pause
exit /b 1

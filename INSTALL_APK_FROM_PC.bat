@echo off
setlocal EnableExtensions
title Fixit Shield Mobile V3.5 - Download and Install APK via PC
echo =======================================================================
echo   Fixit Shield Mobile V3.5 - Download and Install APK on PC / Phone
echo =======================================================================
echo.
set "APK_FILE="

if exist "FixitShieldMobile-V3.5.apk" set "APK_FILE=%CD%\FixitShieldMobile-V3.5.apk"
if not defined APK_FILE if exist "android-mobile\out\FixitShieldMobile-V3.5.apk" set "APK_FILE=%CD%\android-mobile\out\FixitShieldMobile-V3.5.apk"
if not defined APK_FILE if exist "%USERPROFILE%\Downloads\FixitShieldMobile-V3.5.apk" set "APK_FILE=%USERPROFILE%\Downloads\FixitShieldMobile-V3.5.apk"
if not defined APK_FILE (
  for %%F in ("*.apk") do (
    if not defined APK_FILE set "APK_FILE=%%~fF"
  )
)
if not defined APK_FILE if exist "%USERPROFILE%\Downloads\*.apk" (
  for %%F in ("%USERPROFILE%\Downloads\FixitShield*.apk") do (
    if not defined APK_FILE set "APK_FILE=%%~fF"
  )
)

if defined APK_FILE goto :FOUND_APK

:ASK_DOWNLOAD
echo [INFO] FixitShieldMobile-V3.5.apk was not found on this PC yet.
echo.
echo   Choose an option:
echo   [1] Download from GitHub Releases - enter user/repo or repo URL
echo   [2] Paste a direct .apk download URL
echo   [3] Exit - drag your .apk file into this folder and run again
echo.
set "CHOICE="
set /p CHOICE=Select 1, 2, or 3: 
if "%CHOICE%"=="1" goto :DL_GH
if "%CHOICE%"=="2" goto :DL_URL
goto :END

:DL_GH
echo.
set "GH_REPO="
set /p GH_REPO=Enter GitHub Repo - example user/fixit-shield-pro: 
if not defined GH_REPO goto :END
set "GH_REPO=%GH_REPO:https://github.com/=%"
set "GH_REPO=%GH_REPO:http://github.com/=%"
set "GH_REPO=%GH_REPO:.git=%"
if "%GH_REPO:~-1%"=="/" set "GH_REPO=%GH_REPO:~0,-1%"
set "APK_URL=https://github.com/%GH_REPO%/releases/download/mobile-v3.5-latest/FixitShieldMobile-V3.5.apk"
echo.
echo [INFO] Downloading from %APK_URL% ...
where curl.exe >nul 2>nul
if %errorlevel% equ 0 (
  curl.exe -L -f -o "FixitShieldMobile-V3.5.apk" "%APK_URL%"
) else (
  powershell -NoProfile -ExecutionPolicy Bypass -Command "try { Invoke-WebRequest -Uri '%APK_URL%' -OutFile 'FixitShieldMobile-V3.5.apk' -UseBasicParsing } catch { exit 1 }"
)
if exist "FixitShieldMobile-V3.5.apk" set "APK_FILE=%CD%\FixitShieldMobile-V3.5.apk"
goto :AFTER_DL

:DL_URL
echo.
set "APK_URL="
set /p APK_URL=Paste direct .apk URL: 
if not defined APK_URL goto :END
echo.
echo [INFO] Downloading from %APK_URL% ...
where curl.exe >nul 2>nul
if %errorlevel% equ 0 (
  curl.exe -L -f -o "FixitShieldMobile-V3.5.apk" "%APK_URL%"
) else (
  powershell -NoProfile -ExecutionPolicy Bypass -Command "try { Invoke-WebRequest -Uri '%APK_URL%' -OutFile 'FixitShieldMobile-V3.5.apk' -UseBasicParsing } catch { exit 1 }"
)
if exist "FixitShieldMobile-V3.5.apk" set "APK_FILE=%CD%\FixitShieldMobile-V3.5.apk"
goto :AFTER_DL

:AFTER_DL
if not defined APK_FILE goto :DL_FAILED
goto :FOUND_APK

:DL_FAILED
echo.
echo [ERROR] Download failed or release tag mobile-v3.5-latest does not exist yet.
echo [TIP]   1. Push your project to GitHub first using PUSH_TO_GITHUB.bat
echo         2. Wait for GitHub Actions build-android-apk.yml to finish ~3-5 min
echo         3. Download from GitHub Releases or Actions Artifacts tab
goto :END

:FOUND_APK
echo.
echo [OK] Found APK file: "%APK_FILE%"
echo.
echo   Choose how to install:
echo   [1] Install via USB / Emulator ADB - phone, BlueStacks, LDPlayer
echo   [2] Open folder containing .apk file - drag and drop into Emulator
echo.
set "MODE="
set /p MODE=Select 1 or 2 [default 1]: 
if "%MODE%"=="2" goto :OPEN_FOLDER

set "ADB_BIN="
if exist "resources\bin\adb.exe" set "ADB_BIN=%CD%\resources\bin\adb.exe"
if not defined ADB_BIN (
  where adb.exe >nul 2>nul && set "ADB_BIN=adb.exe"
)
if not defined ADB_BIN if exist "%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe" set "ADB_BIN=%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe"
if not defined ADB_BIN if exist "C:\platform-tools\adb.exe" set "ADB_BIN=C:\platform-tools\adb.exe"
if defined ADB_BIN goto :HAVE_ADB

echo.
echo [INFO] adb.exe not found - downloading Google Platform-Tools...
powershell -NoProfile -ExecutionPolicy Bypass -Command "try { Invoke-WebRequest -Uri 'https://dl.google.com/android/repository/platform-tools-latest-windows.zip' -OutFile '%TEMP%\platform-tools.zip' -UseBasicParsing; Expand-Archive -Path '%TEMP%\platform-tools.zip' -DestinationPath 'C:\' -Force; Remove-Item '%TEMP%\platform-tools.zip' -Force } catch { exit 1 }"
if %errorlevel% neq 0 goto :ADB_DL_FAIL
if exist "C:\platform-tools\adb.exe" set "ADB_BIN=C:\platform-tools\adb.exe"
if not defined ADB_BIN goto :ADB_DL_FAIL
goto :HAVE_ADB

:ADB_DL_FAIL
echo [ERROR] Could not download ADB. Opening APK folder for manual drag-and-drop.
goto :OPEN_FOLDER

:HAVE_ADB
echo.
echo [INFO] Using ADB: %ADB_BIN%
echo [INFO] Checking connected Android phone / Emulator...
"%ADB_BIN%" start-server
"%ADB_BIN%" devices
echo.
echo [INFO] Installing "%APK_FILE%" ...
"%ADB_BIN%" install -r -d "%APK_FILE%"
if %errorlevel% neq 0 goto :INSTALL_FAIL

echo.
echo =======================================================================
echo   SUCCESS! Fixit Shield Mobile V3.5 installed cleanly.
echo =======================================================================
goto :END

:INSTALL_FAIL
echo.
echo [ERROR] Install failed. Please check:
echo   - Phone is connected via USB Data cable with USB Debugging ALLOWED
echo   - For BlueStacks/LDPlayer, enable ADB Debugging in Emulator settings
echo   - Or run again and pick option 2 to drag and drop .apk into Emulator
goto :END

:OPEN_FOLDER
explorer.exe /select,"%APK_FILE%"
goto :END

:END
echo.
pause

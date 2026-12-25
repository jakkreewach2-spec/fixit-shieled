@echo off
chcp 65001 >nul
setlocal
title Fixit Shield Mobile V3.5 - Download and Install APK via Windows PC
echo =======================================================================
echo   Fixit Shield Mobile V3.5 - ดาวน์โหลดและติดตั้งไฟล์ .APK บนคอม / มือถือ
echo =======================================================================
echo.
set "APK_FILE="

REM 1) Search for downloaded APK in current folder, android-mobile\out, or Downloads
if exist "FixitShieldMobile-V3.5.apk" set "APK_FILE=%CD%\FixitShieldMobile-V3.5.apk"
if not defined APK_FILE if exist "android-mobile\out\FixitShieldMobile-V3.5.apk" set "APK_FILE=%CD%\android-mobile\out\FixitShieldMobile-V3.5.apk"
if not defined APK_FILE if exist "%USERPROFILE%\Downloads\FixitShieldMobile-V3.5.apk" set "APK_FILE=%USERPROFILE%\Downloads\FixitShieldMobile-V3.5.apk"
if not defined APK_FILE (
  for %%F in ("*.apk") do if not defined APK_FILE set "APK_FILE=%%~fF"
)
if not defined APK_FILE (
  for %%F in ("%USERPROFILE%\Downloads\FixitShield*.apk") do if not defined APK_FILE set "APK_FILE=%%~fF"
)

if defined APK_FILE goto :FOUND_APK

:ASK_DOWNLOAD
echo [INFO] ยังไม่พบไฟล์ FixitShieldMobile-V3.5.apk ในเครื่องคอมนี้
echo.
echo   เลือกวิธี:
echo   [1] ดาวน์โหลดจาก GitHub Releases อัตโนมัติ - กรอก user/repo หรือ URL
echo   [2] วางลิงก์ไฟล์ .apk โดยตรง - Direct Download URL
echo   [3] ออกจากโปรแกรมแล้วลากไฟล์ .apk มาวางในโฟลเดอร์นี้
echo.
set "CHOICE="
set /p CHOICE=เลือก 1, 2 หรือ 3: 
if "%CHOICE%"=="1" goto :DL_GH
if "%CHOICE%"=="2" goto :DL_URL
goto :END

:DL_GH
echo.
set "GH_REPO="
set /p GH_REPO=กรอก GitHub Repo เช่น user/fixit-shield-pro: 
if not defined GH_REPO goto :END
set "GH_REPO=%GH_REPO:https://github.com/=%"
set "GH_REPO=%GH_REPO:http://github.com/=%"
set "GH_REPO=%GH_REPO:.git=%"
if "%GH_REPO:~-1%"=="/" set "GH_REPO=%GH_REPO:~0,-1%"
echo.
echo [INFO] กำลังดาวน์โหลดจาก https://github.com/%GH_REPO%/releases/download/mobile-v3.5-latest/FixitShieldMobile-V3.5.apk ...
curl.exe -L -f -o "FixitShieldMobile-V3.5.apk" "https://github.com/%GH_REPO%/releases/download/mobile-v3.5-latest/FixitShieldMobile-V3.5.apk"
if exist "FixitShieldMobile-V3.5.apk" set "APK_FILE=%CD%\FixitShieldMobile-V3.5.apk"
goto :AFTER_DL

:DL_URL
echo.
set "APK_URL="
set /p APK_URL=วางลิงก์ URL ของไฟล์ .apk: 
if not defined APK_URL goto :END
echo.
echo [INFO] กำลังดาวน์โหลดจาก %APK_URL% ...
curl.exe -L -f -o "FixitShieldMobile-V3.5.apk" "%APK_URL%"
if exist "FixitShieldMobile-V3.5.apk" set "APK_FILE=%CD%\FixitShieldMobile-V3.5.apk"
goto :AFTER_DL

:AFTER_DL
if not defined APK_FILE goto :DL_FAILED
goto :FOUND_APK

:DL_FAILED
echo.
echo [ERROR] ดาวน์โหลดไม่สำเร็จ หรือยังไม่มี Release tag mobile-v3.5-latest บน GitHub
echo [TIP]   1. กด Push โค้ดขึ้น GitHub ด้วย PUSH_TO_GITHUB.bat ก่อน
echo         2. รอ GitHub Actions build-android-apk.yml รันจบประมาณ 3-5 นาที
echo         3. แล้วดาวน์โหลดจากแท็บ Releases หรือ Actions Artifacts
goto :END

:FOUND_APK
echo.
echo [OK] พบไฟล์ APK: %APK_FILE%
echo.
echo   ต้องการติดตั้งไฟล์นี้แบบใด?
echo   [1] ติดตั้งลงมือถือที่เสียบสาย USB หรือ Emulator บนคอม BlueStacks/LDPlayer
echo   [2] เปิดโฟลเดอร์ไฟล์ .apk สำหรับลากวางใส่ Emulator โดยตรง
echo.
set "MODE="
set /p MODE=เลือก 1 หรือ 2 [ค่าเริ่มต้น 1]: 
if "%MODE%"=="2" goto :OPEN_FOLDER

REM 3) Find adb.exe
set "ADB_BIN="
if exist "resources\bin\adb.exe" set "ADB_BIN=%CD%\resources\bin\adb.exe"
if not defined ADB_BIN (
  where adb.exe >nul 2>nul && set "ADB_BIN=adb.exe"
)
if not defined ADB_BIN if exist "%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe" set "ADB_BIN=%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe"
if not defined ADB_BIN if exist "C:\platform-tools\adb.exe" set "ADB_BIN=C:\platform-tools\adb.exe"
if defined ADB_BIN goto :HAVE_ADB

echo.
echo [INFO] ไม่พบ adb.exe บนคอม - กำลังดาวน์โหลด Google Platform-Tools อัตโนมัติ...
curl.exe -L -f -o "%TEMP%\platform-tools.zip" "https://dl.google.com/android/repository/platform-tools-latest-windows.zip"
if %errorlevel% neq 0 goto :ADB_DL_FAIL
powershell -NoProfile -Command "Expand-Archive -Path '%TEMP%\platform-tools.zip' -DestinationPath 'C:\' -Force"
del /f /q "%TEMP%\platform-tools.zip" >nul 2>nul
if exist "C:\platform-tools\adb.exe" set "ADB_BIN=C:\platform-tools\adb.exe"
if not defined ADB_BIN goto :ADB_DL_FAIL
goto :HAVE_ADB

:ADB_DL_FAIL
echo [ERROR] ดาวน์โหลด ADB ไม่สำเร็จ กรุณาต่ออินเทอร์เน็ต หรือลากไฟล์ .apk ใส่ Emulator แทน
goto :OPEN_FOLDER

:HAVE_ADB
echo.
echo [INFO] ใช้ ADB: %ADB_BIN%
echo [INFO] กำลังค้นหามือถือ / Emulator ที่เชื่อมต่ออยู่...
"%ADB_BIN%" start-server
"%ADB_BIN%" devices
echo.
echo [INFO] กำลังติดตั้ง %APK_FILE% ...
"%ADB_BIN%" install -r -d "%APK_FILE%"
if %errorlevel% neq 0 goto :INSTALL_FAIL

echo.
echo =======================================================================
echo   สำเร็จ! ติดตั้ง Fixit Shield Mobile V3.5 เรียบร้อยแล้ว
echo =======================================================================
goto :END

:INSTALL_FAIL
echo.
echo [ERROR] ติดตั้งไม่สำเร็จ กรุณาตรวจสอบ:
echo   - เสียบสาย USB Data แล้วกด อนุญาต Allow USB Debugging บนจอมือถือ
echo   - หากใช้ BlueStacks/LDPlayer ให้เปิด ADB Debugging ในตั้งค่า Emulator
echo   - หรือรันใหม่แล้วเลือก 2 เพื่อลากไฟล์ .apk วางใส่ Emulator โดยตรง
goto :END

:OPEN_FOLDER
explorer /select,"%APK_FILE%"
goto :END

:END
echo.
pause

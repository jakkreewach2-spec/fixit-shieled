@echo off
chcp 65001 >nul
title Fixit Shield Mobile V3.5 - Download & Install APK via Windows PC
echo =======================================================================
echo   Fixit Shield Mobile V3.5 - ดาวน์โหลดและติดตั้งไฟล์ .APK บนคอม / มือถือ
echo =======================================================================
echo.
set "APK_FILE="

REM 1) Search for downloaded APK in current folder, android-mobile\out, or Downloads
if exist "FixitShieldMobile-V3.5.apk" set "APK_FILE=FixitShieldMobile-V3.5.apk"
if "%APK_FILE%"=="" if exist "android-mobile\out\FixitShieldMobile-V3.5.apk" set "APK_FILE=android-mobile\out\FixitShieldMobile-V3.5.apk"
if "%APK_FILE%"=="" if exist "%USERPROFILE%\Downloads\FixitShieldMobile-V3.5.apk" set "APK_FILE=%USERPROFILE%\Downloads\FixitShieldMobile-V3.5.apk"
if "%APK_FILE%"=="" (
  for %%F in ("*.apk" "%USERPROFILE%\Downloads\FixitShield*.apk") do (
    if "%APK_FILE%"=="" set "APK_FILE=%%~fF"
  )
)

REM 2) If APK not found locally, offer direct download from GitHub Releases
if "%APK_FILE%"=="" (
  echo [INFO] ยังไม่พบไฟล์ FixitShieldMobile-V3.5.apk ในเครื่องคอมนี้
  echo.
  echo   เลือกวิธี:
  echo   [1] ดาวน์โหลดจาก GitHub Releases อัตโนมัติ (กรอกชื่อ user/repo ของคุณ)
  echo   [2] วางลิงก์ไฟล์ .apk โดยตรง (Direct Download URL)
  echo   [3] ออกจากโปรแกรมแล้วลากไฟล์ .apk มาวางในโฟลเดอร์นี้
  echo.
  set /p CHOICE=เลือก (1/2/3): 
  if "%CHOICE%"=="1" (
    set /p GH_REPO=กรอก GitHub Repo เช่น user/fixit-shield-pro : 
    if "%GH_REPO%"=="" goto :END
    echo กำลังดาวน์โหลด https://github.com/%GH_REPO%/releases/download/mobile-v3.5-latest/FixitShieldMobile-V3.5.apk ...
    curl.exe -L -f -o "FixitShieldMobile-V3.5.apk" "https://github.com/%GH_REPO%/releases/download/mobile-v3.5-latest/FixitShieldMobile-V3.5.apk"
    if exist "FixitShieldMobile-V3.5.apk" set "APK_FILE=FixitShieldMobile-V3.5.apk"
  ) else if "%CHOICE%"=="2" (
    set /p APK_URL=วางลิงก์ URL ของไฟล์ .apk : 
    if "%APK_URL%"=="" goto :END
    curl.exe -L -f -o "FixitShieldMobile-V3.5.apk" "%APK_URL%"
    if exist "FixitShieldMobile-V3.5.apk" set "APK_FILE=FixitShieldMobile-V3.5.apk"
  ) else (
    goto :END
  )
)

if "%APK_FILE%"=="" (
  echo.
  echo [ERROR] ดาวน์โหลดไม่สำเร็จ หรือยังไม่มี Release tag mobile-v3.5-latest บน GitHub
  echo [TIP]   1. กด Push โค้ดขึ้น GitHub ด้วย PUSH_TO_GITHUB.bat ก่อน
  echo         2. รอ GitHub Actions (build-android-apk.yml) รันจบประมาณ 3-5 นาที
  echo         3. แล้วดาวน์โหลดจากแท็บ Releases หรือ Actions -^> Artifacts
  goto :END
)

echo.
echo [OK] พบไฟล์ APK: %APK_FILE%
echo.
echo   ต้องการติดตั้งไฟล์นี้แบบใด?
echo   [1] ติดตั้งลงมือถือที่เสียบสาย USB (เปิด USB Debugging) หรือ BlueStacks/LDPlayer บนคอม
echo   [2] เปิดโฟลเดอร์ไฟล์ .apk (สำหรับลากวางใส่ BlueStacks / LDPlayer / Nox)
echo.
set /p MODE=เลือก (1/2) [ค่าเริ่มต้น 1]: 
if "%MODE%"=="" set MODE=1
if "%MODE%"=="2" (
  explorer /select,"%APK_FILE%"
  goto :END
)

REM 3) Find adb.exe
set "ADB_BIN="
if exist "resources\bin\adb.exe" set "ADB_BIN=resources\bin\adb.exe"
if "%ADB_BIN%"=="" (
  where adb.exe >nul 2>nul
  if %errorlevel% equ 0 set "ADB_BIN=adb.exe"
)
if "%ADB_BIN%"=="" if exist "%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe" set "ADB_BIN=%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe"
if "%ADB_BIN%"=="" if exist "C:\platform-tools\adb.exe" set "ADB_BIN=C:\platform-tools\adb.exe"

if "%ADB_BIN%"=="" (
  echo [INFO] ไม่พบ adb.exe บนคอม — กำลังดาวน์โหลด Google Platform-Tools อัตโนมัติ...
  curl.exe -L -f -o "%TEMP%\platform-tools.zip" "https://dl.google.com/android/repository/platform-tools-latest-windows.zip"
  if %errorlevel% neq 0 (
    echo [ERROR] ดาวน์โหลด ADB ไม่สำเร็จ กรุณาต่ออินเทอร์เน็ตหรือเปิดโฟลเดอร์เพื่อลากใส่ Emulator แทน
    explorer /select,"%APK_FILE%"
    goto :END
  )
  powershell -NoProfile -Command "Expand-Archive -Path '%TEMP%\platform-tools.zip' -DestinationPath 'C:\' -Force"
  del /f /q "%TEMP%\platform-tools.zip" >nul 2>nul
  if exist "C:\platform-tools\adb.exe" set "ADB_BIN=C:\platform-tools\adb.exe"
)

echo.
echo [INFO] ใช้ ADB: %ADB_BIN%
echo [INFO] กำลังค้นหามือถือ / Emulator ที่เชื่อมต่ออยู่...
"%ADB_BIN%" start-server
"%ADB_BIN%" devices
echo.
echo [INFO] กำลังติดตั้ง %APK_FILE% ...
"%ADB_BIN%" install -r -d "%APK_FILE%"
if %errorlevel% equ 0 (
  echo.
  echo =======================================================================
  echo   สำเร็จ! ติดตั้ง Fixit Shield Mobile V3.5 เรียบร้อยแล้ว
  echo =======================================================================
) else (
  echo.
  echo [ERROR] ติดตั้งไม่สำเร็จ กรุณาตรวจสอบ:
  echo   - เสียบสาย USB Data แล้วกด "อนุญาต" (Allow USB Debugging) บนจอมือถือ
  echo   - หากใช้ BlueStacks/LDPlayer ให้เปิด "ADB Debugging" ในตั้งค่า Emulator
  echo   - หรือกด [2] เพื่อเปิดโฟลเดอร์แล้วลากไฟล์ .apk วางใส่ Emulator โดยตรง
)

:END
echo.
pause

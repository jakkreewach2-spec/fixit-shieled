@echo off
chcp 65001 >nul
title Fixit Shield Mobile V3.5 - Android APK Builder
echo =====================================================================
echo   Fixit Shield Mobile V3.5 - Build APK for Wireless Wi-Fi Debug
echo =====================================================================
echo.
if not exist "android-mobile\settings.gradle.kts" (
  echo [ERROR] Folder android-mobile not found!
  pause
  exit /b 1
)
where gradle >nul 2>nul
if %errorlevel% neq 0 goto :NO_GRADLE
cd /d android-mobile
echo Building FixitShieldMobile-V3.5.apk ...
call gradle assembleDebug --no-daemon --stacktrace
if %errorlevel% neq 0 goto :BUILD_FAIL
mkdir out 2>nul
copy /Y app\build\outputs\apk\debug\app-debug.apk out\FixitShieldMobile-V3.5.apk >nul
echo.
echo [OK] APK Ready: android-mobile\out\FixitShieldMobile-V3.5.apk
pause
exit /b 0

:NO_GRADLE
echo [INFO] Local Gradle not found on this PC.
echo [TIP]  Run PUSH_TO_GITHUB.bat to auto-build FixitShieldMobile-V3.5.apk
echo        on GitHub Actions - download from Releases or Actions Artifacts.
pause
exit /b 0

:BUILD_FAIL
echo [ERROR] Gradle build failed. Make sure Java 17 and Android SDK 34 are installed.
pause
exit /b 1

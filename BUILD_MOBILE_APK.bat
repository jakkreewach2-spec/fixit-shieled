@echo off
chcp 65001 >nul
title Fixit Shield Mobile V3.3 - Android APK Builder
echo =====================================================================
echo   Fixit Shield Mobile V3.3 - Build APK for Wireless Wi-Fi Debug
echo =====================================================================
echo.
if not exist "android-mobile\settings.gradle.kts" (
  echo [ERROR] Folder android-mobile not found!
  pause
  exit /b 1
)
where gradle >nul 2>nul
if %errorlevel% neq 0 (
  echo [INFO] Local Gradle not found on this PC.
  echo [TIP]  Recommended: Open android-mobile in Android Studio, OR
  echo        run PUSH_TO_GITHUB.bat and download FixitShieldMobile-V3.3.apk
  echo        from GitHub Actions Artifact: Fixit-Shield-Pro-Mobile-V3.3-apk
  pause
  exit /b 0
)
cd /d android-mobile
echo Building FixitShieldMobile-V3.3.apk ...
call gradle assembleDebug --no-daemon
if %errorlevel% equ 0 (
  echo.
  echo [OK] APK Ready: android-mobile\app\build\outputs\apk\debug\FixitShieldMobile-V3.3.apk
) else (
  echo [ERROR] Gradle build failed. Make sure Java 17 and Android SDK 34 are installed.
)
pause

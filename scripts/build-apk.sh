#!/usr/bin/env bash
set -euo pipefail

# Fixit Shield Pro V.1.0.1 — Android APK Build & Install Script
MODE="${1:-debug}"

echo "=== Building Fixit Shield Pro V.1.0.1 APK ($MODE) ==="
if [ -x "./gradlew" ]; then
  GRADLE_CMD="./gradlew"
else
  GRADLE_CMD="gradle"
fi

if [ "$MODE" = "release" ]; then
  "$GRADLE_CMD" :app:assembleRelease
  APK_PATH="app/build/outputs/apk/release/app-release.apk"
else
  "$GRADLE_CMD" :app:assembleDebug
  APK_PATH="app/build/outputs/apk/debug/app-debug.apk"
fi

echo ""
echo "APK built successfully: $APK_PATH"
ls -lh "$APK_PATH"

if command -v adb >/dev/null 2>&1; then
  echo ""
  echo "To install directly to a connected device (USB or Wi-Fi Debug):"
  echo "  adb install -r \"$APK_PATH\""
fi

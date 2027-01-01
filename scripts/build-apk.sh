#!/usr/bin/env bash
set -euo pipefail

# Fixit Shield Pro V.1.0.2 — Android APK Build & Install Script
MODE="${1:-debug}"

echo "=== Building Fixit Shield Pro V.1.0.2 APK ($MODE) ==="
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

mkdir -p dist-apk
cp "$APK_PATH" "dist-apk/Fixit-Shield-Pro-V1.0.2.apk"
(cd dist-apk && zip -9 Fixit-Shield-Pro-V1.0.2-APK.zip Fixit-Shield-Pro-V1.0.2.apk) || true

echo ""
echo "APK built successfully: dist-apk/Fixit-Shield-Pro-V1.0.2.apk"
ls -lh dist-apk/Fixit-Shield-Pro-V1.0.2*

if command -v adb >/dev/null 2>&1; then
  echo ""
  echo "To install directly to a connected device (USB or Wi-Fi Debug):"
  echo "  adb install -r \"$APK_PATH\""
fi

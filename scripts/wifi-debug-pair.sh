#!/usr/bin/env bash
set -euo pipefail

# Fixit Shield Pro V.1.0.2 — Wireless Wi-Fi Debugging Helper
# Usage: ./scripts/wifi-debug-pair.sh <PAIR_IP:PORT> <6_DIGIT_CODE> [CONNECT_IP:PORT]

if [ "$#" -lt 2 ]; then
  echo "Usage: $0 <PAIR_IP:PORT> <PAIRING_CODE> [CONNECT_IP:PORT]"
  echo "Example: $0 192.168.1.42:37895 482910 192.168.1.42:41234"
  exit 1
fi

PAIR_ENDPOINT="$1"
PAIR_CODE="$2"
CONNECT_ENDPOINT="${3:-}"
APK_PATH="app/build/outputs/apk/debug/app-debug.apk"

echo "[1/3] Pairing with device at $PAIR_ENDPOINT..."
adb pair "$PAIR_ENDPOINT" "$PAIR_CODE"

if [ -n "$CONNECT_ENDPOINT" ]; then
  echo "[2/3] Connecting wirelessly to $CONNECT_ENDPOINT..."
  adb connect "$CONNECT_ENDPOINT"
else
  echo "[2/3] Discovering wireless devices (mDNS)..."
  adb mdns services || true
fi

if [ -f "$APK_PATH" ]; then
  echo "[3/3] Installing $APK_PATH..."
  adb install -r "$APK_PATH"
  echo "Launching Fixit Shield Pro..."
  adb shell am start -n com.aistudio.fixitshield.krmqvx/com.example.MainActivity
else
  echo "APK not found at $APK_PATH — run ./scripts/build-apk.sh first."
fi

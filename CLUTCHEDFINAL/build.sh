#!/bin/bash
set -euo pipefail

cd "$(dirname "$0")"

echo "Building ClutchedAI..."
swift build -c release

APP=".build/apple/Products/Release/ClutchedAI.app"
if [ ! -d "$APP" ]; then
  APP=".build/arm64-apple-macosx/release/ClutchedAI.app"
fi

if [ ! -d "$APP" ]; then
  echo "ERROR: Could not find .app bundle"
  exit 1
fi

echo "Applying stealth Info.plist..."
cp SupportInfo.plist "$APP/Contents/Info.plist"

echo "Renaming app bundle..."
DIR=$(dirname "$APP")
STEALTH_APP="$DIR/InputMethodSupport.app"
rm -rf "$STEALTH_APP"
mv "$APP" "$STEALTH_APP"

echo "Signing ad-hoc..."
codesign --force --sign - --deep "$STEALTH_APP"

echo ""
echo "Done: $STEALTH_APP"
echo "Bundle ID: com.apple.inputmethod.SupportAgent"
echo "Display name: InputMethodSupport"

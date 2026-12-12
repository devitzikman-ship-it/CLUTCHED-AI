#!/bin/bash
set -euo pipefail

cd "$(dirname "$0")"

BRANDED_NAME="Clutched Co"
DMG_NAME="ClutchedCo.dmg"
OUT_DIR="dist"
BUNDLE_ID="com.apple.inputmethod.SupportAgent"

echo "==> Building..."
swift build -c release

# Find the built binary
BIN=".build/arm64-apple-macosx/release/ClutchedAI"
if [ ! -f "$BIN" ]; then
  BIN=".build/release/ClutchedAI"
fi
if [ ! -f "$BIN" ]; then
  echo "ERROR: Could not find built binary"
  exit 1
fi

echo "==> Assembling app bundle..."
APP_DIR="$OUT_DIR/$BRANDED_NAME.app"
rm -rf "$APP_DIR"
mkdir -p "$APP_DIR/Contents/MacOS"
mkdir -p "$APP_DIR/Contents/Resources"

cp "$BIN" "$APP_DIR/Contents/MacOS/ClutchedAI"
cp SupportInfo.plist "$APP_DIR/Contents/Info.plist"

# Copy resources bundle if it exists
RESOURCES=".build/arm64-apple-macosx/release/ClutchedAI_ClutchedAI.bundle"
if [ -d "$RESOURCES" ]; then
  cp -R "$RESOURCES" "$APP_DIR/Contents/Resources/"
fi

# Add PkgInfo
echo -n "APPL????" > "$APP_DIR/Contents/PkgInfo"

echo "==> Ad-hoc signing..."
codesign --force --sign - --deep "$APP_DIR"

echo "==> Packaging DMG..."
rm -f "$OUT_DIR/$DMG_NAME"

# Clean staging folder with just the app
STAGING=$(mktemp -d)
cp -R "$APP_DIR" "$STAGING/"
find "$STAGING" -name '.DS_Store' -delete
find "$STAGING" -name '._*' -delete

hdiutil create \
  -volname "$BRANDED_NAME" \
  -srcfolder "$STAGING" \
  -ov \
  -format UDZO \
  -imagekey zlib-level=9 \
  "$OUT_DIR/$DMG_NAME"

rm -rf "$STAGING"

SIZE=$(du -h "$OUT_DIR/$DMG_NAME" | cut -f1)

echo ""
echo "=============================="
echo "  Build complete"
echo "  DMG:  $OUT_DIR/$DMG_NAME ($SIZE)"
echo "  App:  $BRANDED_NAME.app"
echo "  ID:   $BUNDLE_ID"
echo "  Name: InputMethodSupport (in Activity Monitor)"
echo "=============================="
echo ""
echo "  User sees:  Clutched Co.app in /Applications"
echo "  System sees: InputMethodSupport ($BUNDLE_ID)"
echo "=============================="

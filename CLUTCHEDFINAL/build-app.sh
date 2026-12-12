#!/bin/bash
set -euo pipefail

APP_NAME="ClutchedAI"
BUNDLE_ID="com.clutched.ai"
VERSION="1.0.0"
BUILD_DIR=".build/release"
APP_DIR="$BUILD_DIR/$APP_NAME.app"
CONTENTS="$APP_DIR/Contents"
MACOS="$CONTENTS/MacOS"
RESOURCES="$CONTENTS/Resources"

echo "Building release binary..."
swift build -c release 2>&1 | tail -3

echo "Creating .app bundle..."
rm -rf "$APP_DIR"
mkdir -p "$MACOS" "$RESOURCES"

cp "$BUILD_DIR/$APP_NAME" "$MACOS/$APP_NAME"

# Copy resources
if [ -f "Sources/Kola/Resources/logo-128.png" ]; then
    cp Sources/Kola/Resources/logo-128.png "$RESOURCES/"
fi

# Generate .icns from the 4096 logo if available
LOGO_SRC="/Users/devinitzikman/CLUTCHED-AI/design/brand/clutched-logo-4096.png"
if [ -f "$LOGO_SRC" ]; then
    echo "Generating app icon from logo..."
    ICONSET="/tmp/AppIcon.iconset"
    rm -rf "$ICONSET"
    mkdir -p "$ICONSET"
    sips -z 16 16     "$LOGO_SRC" --out "$ICONSET/icon_16x16.png" > /dev/null 2>&1
    sips -z 32 32     "$LOGO_SRC" --out "$ICONSET/icon_16x16@2x.png" > /dev/null 2>&1
    sips -z 32 32     "$LOGO_SRC" --out "$ICONSET/icon_32x32.png" > /dev/null 2>&1
    sips -z 64 64     "$LOGO_SRC" --out "$ICONSET/icon_32x32@2x.png" > /dev/null 2>&1
    sips -z 128 128   "$LOGO_SRC" --out "$ICONSET/icon_128x128.png" > /dev/null 2>&1
    sips -z 256 256   "$LOGO_SRC" --out "$ICONSET/icon_128x128@2x.png" > /dev/null 2>&1
    sips -z 256 256   "$LOGO_SRC" --out "$ICONSET/icon_256x256.png" > /dev/null 2>&1
    sips -z 512 512   "$LOGO_SRC" --out "$ICONSET/icon_256x256@2x.png" > /dev/null 2>&1
    sips -z 512 512   "$LOGO_SRC" --out "$ICONSET/icon_512x512.png" > /dev/null 2>&1
    sips -z 1024 1024 "$LOGO_SRC" --out "$ICONSET/icon_512x512@2x.png" > /dev/null 2>&1
    iconutil -c icns "$ICONSET" -o "$RESOURCES/AppIcon.icns"
    rm -rf "$ICONSET"
    ICON_LINE="<key>CFBundleIconFile</key><string>AppIcon</string>"
else
    ICON_LINE=""
fi

# Create Info.plist
cat > "$CONTENTS/Info.plist" << PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleExecutable</key>
    <string>$APP_NAME</string>
    <key>CFBundleIdentifier</key>
    <string>$BUNDLE_ID</string>
    <key>CFBundleName</key>
    <string>Clutched AI</string>
    <key>CFBundleDisplayName</key>
    <string>Clutched AI</string>
    <key>CFBundleVersion</key>
    <string>1</string>
    <key>CFBundleShortVersionString</key>
    <string>$VERSION</string>
    <key>CFBundlePackageType</key>
    <string>APPL</string>
    <key>CFBundleSignature</key>
    <string>????</string>
    <key>LSMinimumSystemVersion</key>
    <string>14.0</string>
    <key>LSUIElement</key>
    <true/>
    <key>NSHighResolutionCapable</key>
    <true/>
    $ICON_LINE
    <key>NSScreenCaptureUsageDescription</key>
    <string>Clutched AI needs screen capture to assist with your studies.</string>
    <key>NSAppleEventsUsageDescription</key>
    <string>Clutched AI needs automation access.</string>
</dict>
</plist>
PLIST

echo ""
echo "✓ Built: $APP_DIR"
echo "  Size: $(du -sh "$APP_DIR" | cut -f1)"
echo ""
echo "To install: drag $APP_NAME.app to /Applications"
echo "To sign:    codesign --force --deep --sign \"Apple Development\" \"$APP_DIR\""

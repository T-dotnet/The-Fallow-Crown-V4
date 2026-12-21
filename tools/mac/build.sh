#!/bin/bash
set -eu
cd "$(dirname "$0")/../.."
work=$(mktemp -d /private/tmp/crown-build.XXXXXX)
app="$work/The Fallow Crown 3D.app"
base="$app/Contents"
res="$base/Resources"
mkdir -p "$base/MacOS" "$res" "$work/Crown.iconset"
flags=(-sdk /Library/Developer/CommandLineTools/SDKs/MacOSX26.5.sdk -target arm64-apple-macosx14.0 -module-cache-path /private/tmp/fallow-modules)
swiftc "${flags[@]}" tools/mac/main.swift -o "$base/MacOS/FallowCrown"
swiftc "${flags[@]}" tools/mac/icon.swift -o "$work/icon"
"$work/icon" "$work/Crown.iconset"
iconutil -c icns "$work/Crown.iconset" -o "$res/Crown.icns"
cp -R dist "$res/"
/usr/bin/python3 tools/mac/paths.py "$res/dist"
sed -i '' 's|https://fallow-crown-cinema.lagpostadi.chatgpt.site/|/screens/|g' "$res/dist/screens/index.html"
cat > "$base/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>The Fallow Crown 3D</string>
<key>CFBundleDisplayName</key><string>The Fallow Crown 3D</string>
<key>CFBundleExecutable</key><string>FallowCrown</string>
<key>CFBundleIdentifier</key><string>local.fallowcrown.desktop3d</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleIconFile</key><string>Crown.icns</string>
<key>CFBundleShortVersionString</key><string>1.0</string>
<key>CFBundleVersion</key><string>1</string>
<key>LSMinimumSystemVersion</key><string>14.0</string>
<key>NSHighResolutionCapable</key><true/>
<key>NSAppTransportSecurity</key><dict><key>NSAllowsLocalNetworking</key><true/></dict>
</dict></plist>
PLIST
codesign --force --sign - "$app"
codesign --verify --deep --strict "$app"
echo "$app"

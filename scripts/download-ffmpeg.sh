#!/bin/bash

BINARIES_DIR="binaries"
mkdir -p "$BINARIES_DIR"

# macOS ARM64 (M1/M2/M3)
echo "Downloading FFmpeg for macOS ARM64..."
curl -L "https://evermeet.cx/ffmpeg/getrelease/ffmpeg/zip" \
  -o ffmpeg-darwin-arm64.zip
unzip -q ffmpeg-darwin-arm64.zip -d "$BINARIES_DIR/darwin-arm64/"
rm ffmpeg-darwin-arm64.zip

# macOS x64
echo "Downloading FFmpeg for macOS x64..."
curl -L "https://evermeet.cx/ffmpeg/getrelease/ffmpeg/zip" \
  -o ffmpeg-darwin-x64.zip
unzip -q ffmpeg-darwin-x64.zip -d "$BINARIES_DIR/darwin-x64/"
rm ffmpeg-darwin-x64.zip

# Linux x64
echo "Downloading FFmpeg for Linux x64..."
mkdir -p "$BINARIES_DIR/linux-x64"
curl -L "https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-amd64-static.tar.xz" \
  -o ffmpeg-linux-x64.tar.xz
tar -xf ffmpeg-linux-x64.tar.xz
mv ffmpeg-*-amd64-static/ffmpeg "$BINARIES_DIR/linux-x64/"
rm -rf ffmpeg-*-amd64-static* ffmpeg-linux-x64.tar.xz

# Linux ARM64
echo "Downloading FFmpeg for Linux ARM64..."
mkdir -p "$BINARIES_DIR/linux-arm64"
curl -L "https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-arm64-static.tar.xz" \
  -o ffmpeg-linux-arm64.tar.xz
tar -xf ffmpeg-linux-arm64.tar.xz
mv ffmpeg-*-arm64-static/ffmpeg "$BINARIES_DIR/linux-arm64/"
rm -rf ffmpeg-*-arm64-static* ffmpeg-linux-arm64.tar.xz

# Windows x64
echo "Downloading FFmpeg for Windows x64..."
mkdir -p "$BINARIES_DIR/win32-x64"
curl -L "https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-win64-gpl.zip" \
  -o ffmpeg-win64.zip
unzip -q ffmpeg-win64.zip
mv ffmpeg-master-latest-win64-gpl/bin/ffmpeg.exe "$BINARIES_DIR/win32-x64/"
rm -rf ffmpeg-master-latest-win64-gpl* ffmpeg-win64.zip

# Windows ARM64 - Sử dụng BtbN builds (experimental)
# Note: Windows ARM64 FFmpeg builds are rare, skip if not available
echo "Windows ARM64 FFmpeg builds not available, skipping..."
mkdir -p "$BINARIES_DIR/win32-arm64"
echo "# Windows ARM64 not supported yet" > "$BINARIES_DIR/win32-arm64/.placeholder"

# Set executable permissions
chmod +x "$BINARIES_DIR/"*/ffmpeg 2>/dev/null || true

echo "✓ FFmpeg binaries downloaded successfully"
echo "Platforms: darwin-arm64, darwin-x64, linux-x64, linux-arm64, win32-x64"

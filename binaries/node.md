project/
├── binaries/
│   ├── darwin-arm64/     # macOS Apple Silicon (M1/M2/M3)
│   │   └── ffmpeg
│   ├── darwin-x64/       # macOS Intel
│   │   └── ffmpeg
│   ├── linux-x64/        # Linux x64
│   │   └── ffmpeg
│   ├── linux-arm64/      # Linux ARM (Raspberry Pi, etc.)
│   │   └── ffmpeg
│   ├── win32-x64/        # Windows x64
│   │   └── ffmpeg.exe
│   └── win32-arm64/      # Windows ARM
│       └── ffmpeg.exe
├── src/
│   └── infrastructure/
│       └── ffmpeg/
│           ├── BinaryManager.ts
│           └── PlatformDetector.ts
└── package.json

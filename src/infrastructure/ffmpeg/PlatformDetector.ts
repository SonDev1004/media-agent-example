import { platform, arch } from 'os'

export interface PlatformInfo {
  platform: 'darwin' | 'win32' | 'linux'
  arch: 'x64' | 'arm64'
  binaryName: string
  binaryPath: string
}

export class PlatformDetector {

  // Static method
  static detect(): PlatformInfo {
    const osPlatform = platform()
    const osArch = arch()

    // Normalize platform
    let normalizedPlatform: PlatformInfo['platform']
    switch (osPlatform) {
      case 'darwin':
        normalizedPlatform = 'darwin'
        break
      case 'win32':
        normalizedPlatform = 'win32'
        break
      case 'linux':
        normalizedPlatform = 'linux'
        break
      default:
        throw new Error(`Unsupported platform: ${osPlatform}`)
    }

    // Normalize architecture
    let normalizedArch: PlatformInfo['arch']
    switch (osArch) {
      case 'x64':
        normalizedArch = 'x64'
        break
      case 'arm64':
        normalizedArch = 'arm64'
        break
      default:
        throw new Error(`Unsupported architecture: ${osArch}`)
    }

    // Determine binary name and path
    const binaryName = normalizedPlatform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg'
    const binaryPath = `${normalizedPlatform}-${normalizedArch}`

    return {
      platform: normalizedPlatform,
      arch: normalizedArch,
      binaryName,
      binaryPath
    }
  }
}

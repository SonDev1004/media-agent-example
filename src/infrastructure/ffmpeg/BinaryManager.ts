import { execFile } from 'node:child_process'
import { chmodSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { PlatformDetector } from '~/infrastructure/ffmpeg/PlatformDetector.js'

const execFileAsync = promisify(execFile)

export interface HardwareInfo {
  hwaccel?: string
  encoder?: string
}

export class BinaryManager {
  private static instance: BinaryManager
  private binaryPath: string
  private isSystemFfmpeg: boolean
  private hwaccel?: string
  private encoder?: string

  private constructor() {
    const info = PlatformDetector.detect()
    const rootPath = process.cwd()

    this.binaryPath = join(rootPath, 'binaries', info.binaryPath, info.binaryName)
    this.isSystemFfmpeg = false

    // Verify binary exists
    if (!existsSync(this.binaryPath)) {
      // Fallback to system ffmpeg
      const systemFfmpeg = info.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg'

      console.warn(
        `Platform-specific FFmpeg binary not found: ${this.binaryPath}\n` +
          ` Platform: ${info.platform}-${info.arch}\n` +
          ` Falling back to system FFmpeg...`
      )

      this.binaryPath = systemFfmpeg
      this.isSystemFfmpeg = true
    }

    // Ensure executable on Unix-like systems
    if (info.platform !== 'win32') {
      try {
        chmodSync(this.binaryPath, 0o755)
      } catch (error) {
        console.warn('Failed to chmod ffmpeg binary:', error)
      }
    }
  }

  static getInstance(): BinaryManager {
    if (!BinaryManager.instance) {
      BinaryManager.instance = new BinaryManager()
    }

    return BinaryManager.instance
  }

  getBinaryPath(): string {
    return this.binaryPath
  }

  async detectHardware(): Promise<HardwareInfo> {
    if (this.hwaccel !== undefined && this.encoder !== undefined) {
      return { hwaccel: this.hwaccel, encoder: this.encoder }
    }

    try {
      const { stdout: hwaccels } = await execFileAsync(this.binaryPath, ['-hwaccels'])
      const { stdout: encoders } = await execFileAsync(this.binaryPath, ['-encoders'])

      const info = PlatformDetector.detect()

      if (info.platform === 'darwin') {
        if (hwaccels.includes('videotoolbox')) {
          this.hwaccel = 'videotoolbox'
          this.encoder = 'h264_videotoolbox'
        }
      } else if (info.platform === 'win32') {
        if (encoders.includes('h264_nvenc') && hwaccels.includes('cuda')) {
          this.hwaccel = 'cuda'
          this.encoder = 'h264_nvenc'
        } else if (hwaccels.includes('d3d11va')) {
          this.hwaccel = 'd3d11va'
          this.encoder = encoders.includes('h264_qsv') ? 'h264_qsv' : 'h264_amf'
        }
      } else if (info.platform === 'linux') {
        if (encoders.includes('h264_nvenc') && hwaccels.includes('cuda')) {
          this.hwaccel = 'cuda'
          this.encoder = 'h264_nvenc'
        } else if (hwaccels.includes('vaapi')) {
          this.hwaccel = 'vaapi'
          this.encoder = 'h264_vaapi'
        }
      }

      const result: HardwareInfo = {}
      if (this.hwaccel !== undefined) result.hwaccel = this.hwaccel
      if (this.encoder !== undefined) result.encoder = this.encoder
      return result
    } catch (error) {
      console.error('Failed to detect hardware:', error)
      return {}
    }
  }

  async spawn(args: string[]): Promise<any> {
    const { spawn } = await import('node:child_process')
    return spawn(this.binaryPath, args)
  }
}

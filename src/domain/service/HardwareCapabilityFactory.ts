import { HardwareAccelerator } from '~/domain/valueObject/HardwareAccelerator.js'
import { VideoEncoder } from '~/domain/valueObject/VideoEncoder.js'
import type { GpuType } from '~/domain/valueObject/GpuType.js'
import { HardwareCapability } from '~/domain/entity/HardwareCapability.js'

export interface EncoderSelection {
  hwaccel: HardwareAccelerator
  encoder: VideoEncoder
}

export class HardwareCapabilityFactory {
  selectBestEncoder(
    gpuType: GpuType,
    hwaccels: HardwareAccelerator[],
    encoders: VideoEncoder[],
    platform: NodeJS.Platform = process.platform
  ): EncoderSelection | null {
    const candidates = this.getEncoderCandidates(platform)

    for (const candidate of candidates) {
      const hasHwaccel = hwaccels.some((h) => h.getValue() === candidate.hwaccel)
      const hasEncoder = encoders.some((e) => e.getValue() === candidate.encoder)

      if (hasHwaccel && hasEncoder) {
        return {
          hwaccel: HardwareAccelerator.create(candidate.hwaccel),
          encoder: VideoEncoder.create(candidate.encoder)
        }
      }
    }

    return null
  }

  private getEncoderCandidates(platform: NodeJS.Platform) {
    const candidates = [
      // macOS
      { os: 'darwin', hwaccel: 'videotoolbox', encoder: 'h264_videotoolbox' },
      { os: 'darwin', hwaccel: 'videotoolbox', encoder: 'hevc_videotoolbox' },
      // Windows
      { os: 'win32', hwaccel: 'cuda', encoder: 'h264_nvenc' },
      { os: 'win32', hwaccel: 'cuda', encoder: 'hevc_nvenc' },
      { os: 'win32', hwaccel: 'qsv', encoder: 'h264_qsv' },
      { os: 'win32', hwaccel: 'qsv', encoder: 'hevc_qsv' },
      { os: 'win32', hwaccel: 'd3d11va', encoder: 'h264_mf' },
      { os: 'win32', hwaccel: 'd3d11va', encoder: 'hevc_mf' },
      { os: 'win32', hwaccel: 'amf', encoder: 'h264_amf' },
      { os: 'win32', hwaccel: 'amf', encoder: 'hevc_amf' },
      // Linux
      { os: 'linux', hwaccel: 'cuda', encoder: 'h264_nvenc' },
      { os: 'linux', hwaccel: 'cuda', encoder: 'hevc_nvenc' },
      { os: 'linux', hwaccel: 'qsv', encoder: 'h264_qsv' },
      { os: 'linux', hwaccel: 'qsv', encoder: 'hevc_qsv' },
      { os: 'linux', hwaccel: 'vaapi', encoder: 'h264_vaapi' },
      { os: 'linux', hwaccel: 'vaapi', encoder: 'hevc_vaapi' }
    ]

    return candidates.filter((c) => c.os === platform)
  }

  createCapability(gpuType: GpuType, hwaccels: HardwareAccelerator[], encoders: VideoEncoder[]): HardwareCapability {
    const selection = this. selectBestEncoder(gpuType, hwaccels, encoders)

    return HardwareCapability.create({
      gpuType,
      hwaccels,
      encoders,
      bestEncoder: selection?.encoder ?? null,
      bestHwaccel: selection?.hwaccel ?? null,
      detectedAt: new Date()
    })
  }
}

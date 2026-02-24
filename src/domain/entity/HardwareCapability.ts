import type { GpuType } from '~/domain/valueObject/GpuType.js'
import type { HardwareAccelerator } from '~/domain/valueObject/HardwareAccelerator.js'
import type { VideoEncoder } from '~/domain/valueObject/VideoEncoder.js'

export interface HardwareCapabilityProps {
  gpuType: GpuType
  hwaccels: HardwareAccelerator[]
  encoders: VideoEncoder[]
  bestEncoder: VideoEncoder | null
  bestHwaccel: HardwareAccelerator | null
  detectedAt: Date
}

export class HardwareCapability {
  private constructor(private readonly props: HardwareCapabilityProps) {}

  static create(props: HardwareCapabilityProps): HardwareCapability {
    return new HardwareCapability(props)
  }

  getGpuType(): GpuType {
    return this.props.gpuType
  }

  getHwaccels(): HardwareAccelerator[] {
    return this.props.hwaccels
  }

  getEncoders(): VideoEncoder[] {
    return this.props.encoders
  }

  getBestEncoder(): VideoEncoder | null {
    return this.props.bestEncoder
  }

  getBestHwaccel(): HardwareAccelerator | null {
    return this.props.bestHwaccel
  }

  getDetectedAt(): Date {
    return this.props.detectedAt
  }

  hasHardwareAcceleration(): boolean {
    return !this.props.gpuType.isCpu() && this.props.bestEncoder !== null
  }

  supportsEncoder(encoder: VideoEncoder): boolean {
    return this.props.encoders.some((e) => e.equals(encoder))
  }

  supportsHwaccel(hwaccel: HardwareAccelerator): boolean {
    return this.props.hwaccels.some((h) => h.equals(hwaccel))
  }
}

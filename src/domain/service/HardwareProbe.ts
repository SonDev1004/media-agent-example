import type { GpuType } from '~/domain/valueObject/GpuType.js'
import type { HardwareAccelerator } from '~/domain/valueObject/HardwareAccelerator.js'
import { VideoEncoder } from '~/domain/valueObject/VideoEncoder.js'


export interface HardwareProbeResult {
  gpuType: GpuType
  hwaccels: HardwareAccelerator[]
  encoders: VideoEncoder[]
}

export interface HardwareProbe {
  detect(): Promise<HardwareProbeResult>
}
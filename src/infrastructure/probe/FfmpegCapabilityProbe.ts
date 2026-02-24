import type { HardwareAccelerator } from '~/domain/valueObject/HardwareAccelerator.js'
import type { VideoEncoder } from '~/domain/valueObject/VideoEncoder.js'


export interface FfmpegCapabilityProbe{
  detectHwaccels(): Promise<HardwareAccelerator[]>
  detectEncoders(): Promise<VideoEncoder[]>
}
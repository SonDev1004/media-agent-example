import type { GpuType } from '~/domain/valueObject/GpuType.js'


export interface SystemHardwareProbe{
  detectGpuType(): Promise<GpuType>
}
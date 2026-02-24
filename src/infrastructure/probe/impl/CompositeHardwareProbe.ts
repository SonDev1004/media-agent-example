import type { HardwareProbe, HardwareProbeResult } from '~/domain/service/HardwareProbe.js'
import type { SystemHardwareProbe } from '~/infrastructure/probe/SystemHardwareProbe.js'
import type { FfmpegCapabilityProbe } from '~/infrastructure/probe/FfmpegCapabilityProbe.js'

export class CompositeHardwareProbe implements HardwareProbe {
  constructor(
    private readonly systemProbe: SystemHardwareProbe,
    private readonly ffmpegProbe: FfmpegCapabilityProbe
  ) {}

  async detect(): Promise<HardwareProbeResult> {
    const [gpuType, hwaccels, encoders] = await Promise.all([
      this.systemProbe.detectGpuType(),
      this.ffmpegProbe.detectHwaccels(),
      this.ffmpegProbe.detectEncoders()
    ])

    return {
      gpuType,
      hwaccels,
      encoders
    }
  }
}

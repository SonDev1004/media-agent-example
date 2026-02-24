import type { HardwareCapabilityDomainRepository } from '~/domain/repository/HardwareCapbilityDomainRepository.js'
import type { HardwareCapabilityFactory } from '~/domain/service/HardwareCapabilityFactory.js'
import type { HardwareCapability } from '~/domain/entity/HardwareCapability.js'
import type { HardwareProbe } from '~/domain/service/HardwareProbe.js'

export interface DetectHardwareCapabilityAppInput {
  saveToRepository?: boolean
}

export class DetectHardwareCapabilityAppService {
  constructor(
    private readonly probe: HardwareProbe,
    private readonly repository: HardwareCapabilityDomainRepository,
    private readonly factory: HardwareCapabilityFactory
  ) {}

  async execute(input: DetectHardwareCapabilityAppInput = {}): Promise<HardwareCapability> {
    const { saveToRepository = true } = input

    const probeResult = await this.probe.detect()
    const capability = this.factory.createCapability(probeResult.gpuType, probeResult.hwaccels, probeResult.encoders)

    if (saveToRepository) {
      await this.repository.save(capability)
    }

    return capability
  }
}

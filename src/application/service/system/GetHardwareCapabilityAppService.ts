import type { HardwareCapabilityDomainRepository } from '~/domain/repository/HardwareCapbilityDomainRepository.js'
import type { HardwareCapability } from '~/domain/entity/HardwareCapability.js'

export class GetHardwareCapabilityAppService {
  constructor(private readonly repository: HardwareCapabilityDomainRepository) {}

  async execute(): Promise<HardwareCapability | null> {
    return await this.repository.get()
  }
}

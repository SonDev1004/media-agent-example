import type { HardwareCapabilityDomainRepository } from '~/domain/repository/HardwareCapbilityDomainRepository.js'


export class ClearHardwareCapabilityCacheAppService{
  constructor(
    private readonly repository: HardwareCapabilityDomainRepository
  ) {
  }

  async execute(): Promise<void> {
    await this.repository.clear()
  }
}
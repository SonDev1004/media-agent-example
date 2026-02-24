import type { HardwareCapability } from '~/domain/entity/HardwareCapability.js'

export interface HardwareCapabilityDomainRepository {
  save(capability: HardwareCapability): Promise<void>
  get(): Promise<HardwareCapability | null>
  clear(): Promise<void>
}

import type { StreamDomainRepository } from '~/domain/repository/StreamDomainRepository.js'
import { HeartbeatDomainService } from '~/domain/service/HeartbeatDomainService.js'
import type { HeartbeatRepository } from '~/domain/repository/HeartbeatRepository.js'

export class HeartbeatAppService {
  constructor(
    private readonly streamDomainRepository: StreamDomainRepository,
    private readonly heartbeatDomainService: HeartbeatDomainService,
    private readonly heartbeatRepository: HeartbeatRepository
  ) {}

  async execute(): Promise<void> {
    try {
      // 1. Lấy tất cả streams đang running
      const streams = await this.streamDomainRepository.findAll()
      const runningStreamIds = streams.filter((s) => s.status === 'running').map((s) => s.id.toString())

      // 2. Build payload từ domain service
      const payload = this.heartbeatDomainService.buildPayload(runningStreamIds)

      // 3. Gửi heartbeat lên control API
      await this.heartbeatRepository.send(payload)

      console.log(`[Heartbeat] Sent: ${runningStreamIds.length} streams running`)
    } catch (error) {
      console.error('[Heartbeat] Error:', error instanceof Error ? error.message : error)
      // Không throw error để heartbeat không làm crash app
    }
  }
}

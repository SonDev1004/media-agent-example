import type { HeartbeatRepository } from '../../../domain/repository/HeartbeatRepository.js'
import type { HeartbeatPayload } from '../../../domain/service/HeartbeatDomainService.js'

export class HttpHeartbeatInfraRepository implements HeartbeatRepository {
  constructor(private readonly controlApiUrl: string) {}

  async send(payload: HeartbeatPayload): Promise<void> {
    try {
      const response = await fetch(this.controlApiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (!response.ok) {
        console.warn(`[HeartbeatRepository] Control server returned ${response.status}: ${response.statusText}`)
        return
      }
      console.log(`[HeartbeatRepository] Heartbeat sent successfully`)
    } catch (error) {
      console.warn(
        `[HeartbeatRepository] Failed to reach control server:`,
        error instanceof Error ? error.message : error
      )
    }
  }
}

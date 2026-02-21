import type { HeartbeatPayload } from '../service/HeartbeatDomainService.js'

export interface HeartbeatRepository {
  send(payload: HeartbeatPayload): Promise<void>
}

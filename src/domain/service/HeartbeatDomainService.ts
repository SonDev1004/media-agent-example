export class HeartbeatDomainService {
  constructor(private readonly nodeId: string) {}

  buildPayload(streamIds: string[]): HeartbeatPayload {
    return {
      nodeId: this.nodeId,
      streams: streamIds,
      timestamp: new Date().toISOString()
    }
  }
}

export interface HeartbeatPayload {
  nodeId: string
  streams: string[]
  timestamp: string
}

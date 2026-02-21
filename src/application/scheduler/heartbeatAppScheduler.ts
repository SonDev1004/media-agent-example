import { HeartbeatAppService } from '../service/stream/HeartbeatAppService.js'

export class HeartbeatAppScheduler {
  private intervalId: NodeJS.Timeout | null = null

  constructor(
    private readonly heartbeatAppService: HeartbeatAppService,
    private readonly intervalMs: number = 5000 // Default 5 giây
  ) {}

  start(): void {
    if (this.intervalId) {
      console.warn('[HeartbeatScheduler] Already running')
      return
    }

    console.log(`[HeartbeatScheduler] Starting heartbeat every ${this.intervalMs}ms`)

    // Gửi heartbeat ngay lập tức
    this.heartbeatAppService.execute().catch((e) => console.error('[HeartbeatScheduler] Initial heartbeat failed:', e))

    // Sau đó gửi định kỳ
    this.intervalId = setInterval(() => {
      this.heartbeatAppService.execute().catch((e) => console.error('[HeartbeatScheduler] Heartbeat failed:', e))
    }, this.intervalMs)
  }

  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
      console.log('[HeartbeatScheduler] Stopped')
    }
  }
}

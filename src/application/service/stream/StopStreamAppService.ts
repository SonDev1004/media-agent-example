import type { StreamId } from '../../../domain/valueObject/StreamId.js'
import type { StreamDomainRepository } from '../../../domain/repository/StreamDomainRepository.js'
import type { StartStreamAppService } from './StartStreamAppService.js'

/**
 * Application Service - Stop streaming workflow
 *
 * Responsibilities:
 * - Stop both HLS and Recording processes
 * - Update domain status
 */
export class StopStreamAppService {
  constructor(
    private readonly streamDomainRepository: StreamDomainRepository,
    private readonly startStreamService: StartStreamAppService
  ) {}

  async execute(streamId: StreamId): Promise<void> {
    const stream = await this.streamDomainRepository.findById(streamId)
    if (!stream) throw new Error('Stream not found')

    // 1. Get running processes from StartStreamAppService
    const processes = this.startStreamService.getRunningProcesses().get(streamId.toString())

    if (processes) {
      // 2. Stop both HLS and Recording processes
      processes.hls.kill('SIGTERM')
      processes.recording.kill('SIGTERM')

      // 3. Remove from running processes
      this.startStreamService.getRunningProcesses().delete(streamId.toString())
    }

    // 4. Update domain status
    stream.stop()

    // 5. Save metadata to repository
    await this.streamDomainRepository.save(stream)
  }
}

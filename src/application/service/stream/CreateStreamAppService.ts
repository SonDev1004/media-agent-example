import type { StreamDomainRepository } from '~/domain/repository/StreamDomainRepository.js'
import type { StreamId } from '~/domain/valueObject/StreamId.js'
import { Stream } from '~/domain/entity/Stream.js'
import { StreamOutputPath } from '~/domain/valueObject/StreamOutputPath.js'
import { StreamConfig } from '~/domain/valueObject/StreamConfig.js'

/**
 * ✅ Application Service (Use Case)
 * - Là CONCRETE CLASS (không phải interface)
 * - Orchestrate business flow
 * - Gọi Domain Repository & Domain Service
 */
export class CreateStreamAppService {
  constructor(private readonly streamDomainRepository: StreamDomainRepository) {}

  async execute(params: {
    id: StreamId
    rtspUrl: string
    outputPath: string
    recordingPath?: string
    config?: {
      segmentDuration?: number
      segmentsToRetain?: number
      recordingChunkDuration?: number
    }
  }): Promise<void> {
    const { id, rtspUrl, outputPath, recordingPath, config } = params

    // 1. Check existence (business rule)
    const existed = await this.streamDomainRepository.findById(id)
    if (existed) {
      throw new Error('Stream already exists')
    }

    // 2. Create entity
    // TODO: Nên dùng Factory pattern để tạo entity
    // const stream = streamFactory.create(id, rtspUrl, outputPath);

    const streamOutputPath = new StreamOutputPath(outputPath, recordingPath || `tmp/recordings/${id.toString()}`)
    const streamConfig = new StreamConfig(
      config?.segmentDuration || 6, // 6 seconds per HLS segment
      config?.segmentsToRetain || 10, // Giữ 10 segments (60s)
      config?.recordingChunkDuration || 180 // 180 seconds per recording
    )

    const stream = new Stream(
      id,
      rtspUrl,
      streamOutputPath,
      streamConfig,
      'idle', // status
      new Date() // createdAt
    )

    // 3. Persist
    await this.streamDomainRepository.save(stream)
  }
}

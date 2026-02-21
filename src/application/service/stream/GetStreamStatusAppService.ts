import type { StreamDomainRepository } from '../../../domain/repository/StreamDomainRepository.js'
import type { StreamId } from '../../../domain/valueObject/StreamId.js'
import type { Stream } from '../../../domain/entity/Stream.js'

export class GetStreamStatusAppService {
  constructor(private readonly streamDomainRepository: StreamDomainRepository) {}

  async execute(streamId: StreamId): Promise<Stream | null> {
    return this.streamDomainRepository.findById(streamId)
  }
}

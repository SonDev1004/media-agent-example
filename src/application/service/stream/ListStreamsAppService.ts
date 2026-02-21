import type { StreamDomainRepository } from '../../../domain/repository/StreamDomainRepository.js'
import type { Stream } from '../../../domain/entity/Stream.js'

export class ListStreamsAppService {
  constructor(private readonly streamDomainRepository: StreamDomainRepository) {}

  async execute(): Promise<Stream[]> {
    return this.streamDomainRepository.findAll()
  }
}

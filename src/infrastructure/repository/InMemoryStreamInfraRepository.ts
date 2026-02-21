import type { StreamDomainRepository } from '../../domain/repository/StreamDomainRepository.js'
import type { Stream } from '../../domain/entity/Stream.js'
import type { StreamId } from '../../domain/valueObject/StreamId.js'

export class InMemoryStreamInfraRepository implements StreamDomainRepository {
  private streams: Map<string, Stream> = new Map()

  async findById(id: StreamId): Promise<Stream | null> {
    return this.streams.get(id.toString()) || null
  }

  async save(stream: Stream): Promise<void> {
    this.streams.set(stream.id.toString(), stream)
  }

  async remove(id: StreamId): Promise<void> {
    this.streams.delete(id.toString())
  }

  async findAll(): Promise<Stream[]> {
    return Array.from(this.streams.values())
  }
}

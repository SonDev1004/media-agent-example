import type { StreamId } from '../valueObject/StreamId.js'
import type { Stream } from '../entity/Stream.js'

export interface StreamDomainRepository {
  findById(id: StreamId): Promise<Stream | null>

  save(stream: Stream): Promise<void>

  remove(id: StreamId): Promise<void>

  findAll(): Promise<Stream[]>
}

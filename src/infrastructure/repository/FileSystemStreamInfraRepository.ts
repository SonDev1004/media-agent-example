import * as fs from 'fs/promises'
import * as path from 'path'
import type { StreamDomainRepository } from '../../domain/repository/StreamDomainRepository.js'
import type { Stream } from '../../domain/entity/Stream.js'
import type { StreamId } from '../../domain/valueObject/StreamId.js'

const DATA_PATH = path.join(__dirname, 'streams.json')

export class FileSystemStreamInfraRepository implements StreamDomainRepository {
  private async load(): Promise<Record<string, Stream>> {
    try {
      const data = await fs.readFile(DATA_PATH, 'utf-8')
      return JSON.parse(data)
    } catch {
      return {}
    }
  }

  private async saveAll(streams: Record<string, Stream>): Promise<void> {
    await fs.writeFile(DATA_PATH, JSON.stringify(streams, null, 2))
  }

  async findById(id: StreamId): Promise<Stream | null> {
    const streams = await this.load()
    return streams[id.toString()] || null
  }

  async save(stream: Stream): Promise<void> {
    const streams = await this.load()
    streams[stream.id.toString()] = stream
    await this.saveAll(streams)
  }

  async remove(id: StreamId): Promise<void> {
    const streams = await this.load()
    delete streams[id.toString()]
    await this.saveAll(streams)
  }

  async findAll(): Promise<Stream[]> {
    const streams = await this.load()
    return Object.values(streams)
  }
}

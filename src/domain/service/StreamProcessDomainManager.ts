import type { Stream } from '../entity/Stream.js'
import type { StreamId } from '../valueObject/StreamId.js'

export interface StreamProcessDomainManager {
  startStream(stream: Stream): Promise<void>
  stopStream(stream: Stream): Promise<void>
  isRunning(streamId: StreamId): boolean
  getRunningStreams(): string[]
}

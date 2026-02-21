import type { StreamId } from '../valueObject/StreamId.js'
import type { StreamOutputPath } from '../valueObject/StreamOutputPath.js'
import type { StreamConfig } from '../valueObject/StreamConfig.js'

export class Stream {
  constructor(
    public readonly id: StreamId,
    public readonly rtspUrl: string,
    public readonly outputPath: StreamOutputPath,
    public readonly config: StreamConfig,
    public status: StreamStatus,
    public createdAt: Date = new Date(),
    public startedAt?: Date,
    public stoppedAt?: Date
  ) {}

  public start(): void {
    if (this.status === 'running') {
      throw new Error('Stream is already running')
    }
    this.status = 'running'
    this.startedAt = new Date()
  }

  public stop(): void {
    if (this.status === 'stopped') {
      throw new Error('Stream is already stopped')
    }
    this.status = 'stopped'
    this.stoppedAt = new Date()
  }

  public isRunning(): boolean {
    return this.status === 'running'
  }

  public toJSON() {
    return {
      id: this.id.toString(),
      rtspUrl: this.rtspUrl,
      status: this.status,
      outputPath: this.outputPath.toJSON(),
      config: this.config.toJSON(),
      createdAt: this.createdAt.toISOString(),
      startedAt: this.startedAt?.toISOString(),
      stoppedAt: this.stoppedAt?.toISOString()
    }
  }
}

export type StreamStatus = 'idle' | 'running' | 'stopped'

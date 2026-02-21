import type { StreamId } from '../../../domain/valueObject/StreamId.js'

/**
 * Application Service - Get playback information for a specific recording
 *
 * Use Case:
 * - User muốn playback một recording cụ thể
 * - Trả về URL, metadata để video player có thể phát
 */

export interface PlaybackInfo {
  streamId: string
  recordingId: string
  fileName: string
  url: string // MinIO presigned URL hoặc direct URL
  duration: number // seconds
  startTime: number // timestamp when recording started
  endTime: number // timestamp when recording ended
  format: string // mp4, hls, etc.
  size: number // bytes
}

export class GetPlaybackInfoAppService {
  constructor() {
    // TODO: Inject RecordingRepository khi implement MinIO
    // private readonly recordingRepository: RecordingDomainRepository
  }

  async execute(streamId: StreamId, recordingId: string): Promise<PlaybackInfo | null> {
    // TODO: Implement logic
    // 1. Query recording từ repository
    // 2. Generate presigned URL từ MinIO (nếu cần)
    // 3. Trả về PlaybackInfo

    // Placeholder implementation
    return null
  }
}

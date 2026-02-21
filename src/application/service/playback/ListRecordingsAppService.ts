import type { StreamId } from '../../../domain/valueObject/StreamId.js'

/**
 * Application Service - List all recordings for a stream
 *
 * Use Case:
 * - User muốn xem danh sách các recording đã lưu
 * - Hiển thị metadata: tên file, thời gian, size, url playback
 */

export interface RecordingInfo {
  fileName: string
  filePath: string
  timestamp: number
  duration: number // seconds
  size?: number // bytes
  url?: string // MinIO URL nếu đã upload
}

export class ListRecordingsAppService {
  constructor() {
    // TODO: Inject RecordingRepository khi implement MinIO
    // private readonly recordingRepository: RecordingDomainRepository
  }

  async execute(streamId: StreamId): Promise<RecordingInfo[]> {
    // TODO: Implement logic
    // 1. Query từ RecordingRepository (MinIO metadata hoặc local filesystem)
    // 2. Trả về danh sách recordings với metadata

    // Placeholder implementation
    return []
  }
}

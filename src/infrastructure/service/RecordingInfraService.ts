import type { Stream } from '../../domain/entity/Stream.js'
import { type ChildProcess, spawn } from 'child_process'
import * as fs from 'node:fs'
import path from 'node:path'

export class RecordingInfraService {
  startRecording(stream: Stream, outputDir: string): ChildProcess {
    // Tạo thư mục nếu chưa tồn tại
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true })
    }

    const args = [
      '-rtsp_transport',
      'tcp',
      '-i',
      stream.rtspUrl,
      '-c:v',
      'copy',
      '-c:a',
      'aac',
      '-b:a',
      '128k',

      // ✅ Segment options
      '-f',
      'segment', // Dùng segment muxer
      '-segment_time',
      '180', // 180 giây = 3 phút
      '-segment_format',
      'mp4', // Format MP4
      '-segment_atclocktime',
      '1', // Align với clock time
      '-reset_timestamps',
      '1', // Reset timestamp mỗi segment
      '-strftime',
      '1', // Enable strftime

      // ✅ Output pattern với timestamp
      path.join(outputDir, 'recording_%Y%m%d_%H%M%S.mp4')
    ]

    const process = spawn('ffmpeg', args, {
      stdio: ['ignore', 'ignore', 'pipe']
    })

    process.stderr?.on('data', (data: Buffer) => {
      console.log(`[Recording][${stream.id.toString()}] ${data.toString()}`)
    })

    process.on('error', (error) => {
      console.error(`[Recording][${stream.id.toString()}] Error:`, error)
    })

    process.on('exit', (code) => {
      console.log(`[Recording][${stream.id.toString()}] Exited with code ${code}`)
    })

    return process
  }
}

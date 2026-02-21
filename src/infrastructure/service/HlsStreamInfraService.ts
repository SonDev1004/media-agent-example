import type { Stream } from '~/domain/entity/Stream.js'
import { type ChildProcess, spawn } from 'child_process'
import * as fs from 'node:fs'

export class HlsStreamInfraService {
  /**
   * Detect and cache hardware acceleration capabilities
   * Should be called once during service initialization
   */
  async detectHardwareCapabilities(): Promise<void> {
    // No-op: Removed hardware detection logic
    console.log('Hardware detection has been removed. Using default codec copy mode.')
  }

  startHlsStream(stream: Stream): ChildProcess {
    if (!fs.existsSync(stream.outputPath.hlsPath)) {
      fs.mkdirSync(stream.outputPath.hlsPath, { recursive: true })
    }

    const args: string[] = []

    // Input configuration
    args.push('-rtsp_transport', 'tcp', '-fflags', '+genpts', '-use_wallclock_as_timestamps', '1', '-i', stream.rtspUrl)

    // Video codec: always use copy (no hardware encoding)
    args.push('-c:v', 'copy')

    // Audio codec
    args.push('-c:a', 'aac')

    // HLS output configuration
    args.push(
      '-f',
      'hls',
      '-hls_time',
      stream.config.segmentDuration.toString(),
      '-hls_list_size',
      stream.config.segmentsToRetain.toString(),
      '-hls_flags',
      'delete_segments+append_list',
      stream.outputPath.getHlsPlaylistPath()
    )

    console.log(`Starting FFmpeg with CPU (codec copy):`)
    console.log(`  Command: ffmpeg ${args.join(' ')}`)

    return spawn('ffmpeg', args, {
      stdio: ['ignore', 'ignore', 'pipe']
    })
  }
}

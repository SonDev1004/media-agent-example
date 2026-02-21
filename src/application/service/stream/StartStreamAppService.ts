import type { StreamId } from '~/domain/valueObject/StreamId.js'
import type { StreamDomainRepository } from '~/domain/repository/StreamDomainRepository.js'
import type { HlsStreamInfraService } from '~/infrastructure/service/HlsStreamInfraService.js'
import type { RecordingInfraService } from '~/infrastructure/service/RecordingInfraService.js'
import type { ChildProcess } from 'child_process'

/**
 * Application Service - Orchestrate business workflow
 *
 * Responsibilities:
 * - Coordinate between Domain and Infrastructure
 * - Orchestrate HLS streaming + Recording simultaneously
 * - Manage process lifecycle
 */
export class StartStreamAppService {
  private processes: Map<string, { hls: ChildProcess; recording: ChildProcess }> = new Map()

  constructor(
    private readonly streamDomainRepository: StreamDomainRepository,
    private readonly hlsStreamService: HlsStreamInfraService,
    private readonly recordingService: RecordingInfraService
  ) {}

  async execute(streamId: StreamId): Promise<void> {
    const stream = await this.streamDomainRepository.findById(streamId)
    if (!stream) throw new Error('Stream not found')

    // Check if already running
    if (this.processes.has(streamId.toString())) {
      return
    }

    // 1. Update domain status
    stream.start()

    // 2. Save metadata to repository
    await this.streamDomainRepository.save(stream)

    // 3. Orchestrate: Start both HLS and Recording simultaneously
    const hlsProcess = this.hlsStreamService.startHlsStream(stream)

    const recordingDir = stream.outputPath.recordingPath
    const recordingProcess = this.recordingService.startRecording(stream, recordingDir)

    // 4. Setup process handlers
    this.setupProcessHandlers(stream, hlsProcess, recordingProcess)

    // 5. Store processes for lifecycle management
    this.processes.set(streamId.toString(), {
      hls: hlsProcess,
      recording: recordingProcess
    })
  }

  private setupProcessHandlers(stream: any, hlsProcess: ChildProcess, recordingProcess: ChildProcess): void {
    hlsProcess.stderr?.on('data', (data: Buffer) => {
      console.log(`[HLS][${stream.id.toString()}] ${data.toString()}`)
    })

    hlsProcess.on('error', (error) => {
      console.error(`[HLS][${stream.id.toString()}] Error:`, error)
    })

    hlsProcess.on('exit', (code) => {
      console.log(`[HLS][${stream.id.toString()}] Exited with code ${code}`)
      this.processes.delete(stream.id.toString())
    })

    recordingProcess.stderr?.on('data', (data: Buffer) => {
      console.log(`[Recording][${stream.id.toString()}] ${data.toString()}`)
    })

    recordingProcess.on('error', (error) => {
      console.error(`[Recording][${stream.id.toString()}] Error:`, error)
    })

    recordingProcess.on('exit', (code) => {
      console.log(`[Recording][${stream.id.toString()}] Exited with code ${code}`)
    })
  }

  getRunningProcesses(): Map<string, { hls: ChildProcess; recording: ChildProcess }> {
    return this.processes
  }
}

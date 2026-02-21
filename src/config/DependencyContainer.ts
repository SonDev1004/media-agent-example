/**
 * Dependency Injection Container
 *
 * ✅ Giải pháp cho vấn đề Tight Coupling:
 * - Tập trung quản lý tất cả dependencies
 * - Presentation Layer KHÔNG biết Infrastructure implementation
 * - Dễ dàng swap implementation (InMemory → TypeORM, FFmpeg → AWS)
 * - Dễ test (mock dependencies)
 */

import type { StreamDomainRepository } from '../domain/repository/StreamDomainRepository.js'
import type { HeartbeatRepository } from '../domain/repository/HeartbeatRepository.js'

// Infrastructure implementations
import { InMemoryStreamInfraRepository } from '../infrastructure/repository/InMemoryStreamInfraRepository.js'
import { HttpHeartbeatInfraRepository } from '../infrastructure/repository/http/HttpHeartbeatInfraRepository.js'
import { HlsStreamInfraService } from '../infrastructure/service/HlsStreamInfraService.js'
import { RecordingInfraService } from '../infrastructure/service/RecordingInfraService.js'

// Application Services
import { CreateStreamAppService } from '../application/service/stream/CreateStreamAppService.js'
import { StartStreamAppService } from '../application/service/stream/StartStreamAppService.js'
import { StopStreamAppService } from '../application/service/stream/StopStreamAppService.js'
import { ListStreamsAppService } from '../application/service/stream/ListStreamsAppService.js'
import { GetStreamStatusAppService } from '../application/service/stream/GetStreamStatusAppService.js'
import { HeartbeatAppService } from '../application/service/stream/HeartbeatAppService.js'
import { ListRecordingsAppService } from '../application/service/playback/ListRecordingsAppService.js'
import { GetPlaybackInfoAppService } from '../application/service/playback/GetPlaybackInfoAppService.js'

// Domain Services
import { HeartbeatDomainService } from '../domain/service/HeartbeatDomainService.js'

import { AppConfig } from './AppConfig.js'

/**
 * DI Container - Singleton pattern
 *
 * Quản lý lifecycle của tất cả dependencies trong application
 */
export class DependencyContainer {
  private static instance: DependencyContainer
  private static initPromise?: Promise<void>

  // ========== Infrastructure Layer ==========
  private readonly _streamRepository: StreamDomainRepository
  private readonly _heartbeatRepository: HeartbeatRepository
  private readonly _hlsStreamService: HlsStreamInfraService
  private readonly _recordingService: RecordingInfraService

  // ========== Domain Services ==========
  private readonly _heartbeatDomainService: HeartbeatDomainService

  // ========== Application Services ==========
  private readonly _createStreamService: CreateStreamAppService
  private readonly _startStreamService: StartStreamAppService
  private readonly _stopStreamService: StopStreamAppService
  private readonly _listStreamsService: ListStreamsAppService
  private readonly _getStreamStatusService: GetStreamStatusAppService
  private readonly _heartbeatAppService: HeartbeatAppService
  private readonly _listRecordingsService: ListRecordingsAppService
  private readonly _getPlaybackInfoService: GetPlaybackInfoAppService

  private constructor() {
    // ========== 1. Khởi tạo Infrastructure (bottom layer) ==========
    this._streamRepository = new InMemoryStreamInfraRepository()
    this._heartbeatRepository = new HttpHeartbeatInfraRepository(AppConfig.control.apiUrl)
    this._hlsStreamService = new HlsStreamInfraService()
    this._recordingService = new RecordingInfraService()

    // ========== 2. Khởi tạo Domain Services ==========
    this._heartbeatDomainService = new HeartbeatDomainService(AppConfig.node.id)

    // ========== 3. Khởi tạo Application Services ==========
    this._createStreamService = new CreateStreamAppService(this._streamRepository)

    this._startStreamService = new StartStreamAppService(
      this._streamRepository,
      this._hlsStreamService,
      this._recordingService
    )

    this._stopStreamService = new StopStreamAppService(this._streamRepository, this._startStreamService)

    this._listStreamsService = new ListStreamsAppService(this._streamRepository)

    this._getStreamStatusService = new GetStreamStatusAppService(this._streamRepository)

    this._heartbeatAppService = new HeartbeatAppService(
      this._streamRepository,
      this._heartbeatDomainService,
      this._heartbeatRepository
    )

    // ========== Playback Services ==========
    this._listRecordingsService = new ListRecordingsAppService()
    this._getPlaybackInfoService = new GetPlaybackInfoAppService()
  }

  /**
   * Initialize async components (hardware detection, etc.)
   * Should be called after getInstance() and awaited
   */
  async initialize(): Promise<void> {
    if (DependencyContainer.initPromise) {
      return DependencyContainer.initPromise
    }

    DependencyContainer.initPromise = (async () => {
      try {
        console.log('Initializing hardware acceleration...')
        await this._hlsStreamService.detectHardwareCapabilities()
        console.log('Hardware acceleration initialized successfully')
      } catch (error) {
        console.error('Failed to initialize hardware detection:', error)
      }
    })()

    return DependencyContainer.initPromise
  }

  /**
   * Singleton pattern - chỉ có 1 container duy nhất
   */
  public static getInstance(): DependencyContainer {
    if (!DependencyContainer.instance) {
      DependencyContainer.instance = new DependencyContainer()
    }
    return DependencyContainer.instance
  }

  // ========== Public Getters cho Presentation Layer ==========
  // ✅ Presentation chỉ biết Application Services, KHÔNG biết Infrastructure

  public get createStreamService(): CreateStreamAppService {
    return this._createStreamService
  }

  public get startStreamService(): StartStreamAppService {
    return this._startStreamService
  }

  public get stopStreamService(): StopStreamAppService {
    return this._stopStreamService
  }

  public get listStreamsService(): ListStreamsAppService {
    return this._listStreamsService
  }

  public get getStreamStatusService(): GetStreamStatusAppService {
    return this._getStreamStatusService
  }

  public get heartbeatAppService(): HeartbeatAppService {
    return this._heartbeatAppService
  }

  public get listRecordingsService(): ListRecordingsAppService {
    return this._listRecordingsService
  }

  public get getPlaybackInfoService(): GetPlaybackInfoAppService {
    return this._getPlaybackInfoService
  }

  // ========== Getter cho Infrastructure (nếu cần) ==========
  // Chỉ dùng cho scheduler hoặc background jobs

  public get streamRepository(): StreamDomainRepository {
    return this._streamRepository
  }

  /**
   * Cleanup resources khi shutdown
   */
  public async dispose(): Promise<void> {
    // Cleanup connections, close processes, etc.
    console.log('Disposing DependencyContainer...')
    // TODO: Implement cleanup logic
  }
}

/**
 * ✅ CÁCH DÙNG:
 *
 * // Trong Controller:
 * const container = DependencyContainer.getInstance();
 * const service = container.createStreamService;
 * await service.execute(command);
 *
 * // KHÔNG cần biết:
 * // - Service được khởi tạo như thế nào
 * // - Repository là InMemory hay TypeORM
 * // - ProcessManager là FFmpeg hay AWS
 */

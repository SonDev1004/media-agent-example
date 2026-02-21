import { Router } from 'express'
import {
  createStream,
  getPlaybackInfor,
  getStreamStatus,
  listRecordings,
  listStream,
  startStream,
  stopStream
} from '~/presentation/api/StreamController.js'
import { wrapRequestHandler } from '~/presentation/middleware/wrapRequestHandler.js'

// --- ROUTER HANDLERS ---
// Khai báo router

const streamsRouter = Router()

// Stream management endpoints
streamsRouter.get('/', wrapRequestHandler(listStream))
streamsRouter.get('/:id', wrapRequestHandler(getStreamStatus))
streamsRouter.post('/', wrapRequestHandler(createStream))
streamsRouter.post('/:id/start', wrapRequestHandler(startStream))
streamsRouter.post('/:id/stop', wrapRequestHandler(stopStream))

// Playback endpoints
streamsRouter.get('/:id/recordings', wrapRequestHandler(listRecordings))
streamsRouter.get('/:id/recordings/:recordingId', wrapRequestHandler(getPlaybackInfor))

export default streamsRouter

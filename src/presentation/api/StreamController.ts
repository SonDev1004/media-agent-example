import { DependencyContainer } from '~/config/DependencyContainer.js'
import { type Request, type Response } from 'express'
import { StreamId } from '~/domain/valueObject/StreamId.js'

const container = DependencyContainer.getInstance()

export const listStream = async (req: Request, res: Response): Promise<void> => {
  const streams = await container.listStreamsService.execute()
  res.json(streams)
}

export const getStreamStatus = async (req: Request, res: Response) => {
  const id = req.params.id
  if (!id || Array.isArray(id)) return res.status(400).json({ error: 'Stream ID is required' })

  const stream = await container.getStreamStatusService.execute(new StreamId(id))
  if (!stream) return res.status(404).json({ error: 'Stream not found' })
  res.json(stream)
}

export const createStream = async (req: Request, res: Response) => {
  const { id, rtspUrl, outputPath } = req.body
  if (!id || !rtspUrl || !outputPath) {
    res.status(400).json({ error: 'Missing required fields: id, rtspUrl, outputPath' })
    return
  }
  await container.createStreamService.execute({
    id: new StreamId(id),
    rtspUrl,
    outputPath
  })
  res.status(201).json({ message: 'Stream created', id })
}

export const startStream = async (req: Request, res: Response) => {
  const id = req.params.id
  if (!id || Array.isArray(id)) {
    res.status(400).json({ error: 'Stream ID is required' })
    return
  }
  await container.startStreamService.execute(new StreamId(id))
  res.json({ message: 'Stream started', id })
}

export const stopStream = async (req: Request, res: Response) => {
  const id = req.params.id
  if (!id || Array.isArray(id)) {
    res.status(400).json({ error: 'Stream ID is required' })
    return
  }
  await container.stopStreamService.execute(new StreamId(id))
  res.status(200).json({ message: 'Stream stopped', id })
}

export const listRecordings = async (req: Request, res: Response) => {
  const id = req.params.id
  if (!id || Array.isArray(id)) {
    res.status(400).json({ error: 'Stream ID is required' })
    return
  }
  const recordings = await container.listRecordingsService.execute(new StreamId(id))
  res.json({
    streamId: id,
    count: recordings.length,
    recordings
  })
}

export const getPlaybackInfor = async (req: Request, res: Response) => {
  const id = req.params.id
  const recordingId = req.params.recordingId

  if (!id || Array.isArray(id)) {
    res.status(400).json({ error: 'Stream ID is required' })
    return
  }
  if (!recordingId || Array.isArray(recordingId)) {
    res.status(400).json({ error: 'Recording ID is required' })
    return
  }

  const playbackInfo = await container.getPlaybackInfoService.execute(new StreamId(id), recordingId)

  if (!playbackInfo) {
    res.status(404).json({ error: 'Recording not found' })
    return
  }

  res.json(playbackInfo)
}

// REMOVED: Hardware Info API
// export const getHardwareInfo = async (req: Request, res: Response): Promise<void> => {
//   try {
//     const hardwareInfo = await container.getHardwareInfoService.execute()
//     res.json(hardwareInfo)
//   } catch (error) {
//     res.status(500).json({ error: 'Failed to detect hardware capabilities' })
//   }
// }

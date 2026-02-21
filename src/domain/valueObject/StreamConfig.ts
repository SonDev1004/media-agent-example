export class StreamConfig {
  constructor(
    public readonly segmentDuration: number, // seconds per segment
    public readonly segmentsToRetain: number,
    public readonly recordingChunkDuration: number, // 180 seconds per recording chunk
    public readonly copyCodec: boolean = false // if true, copy codec without re-encoding
  ) {
    if (segmentDuration <= 0) throw new Error('Segment duration must be positive')
    if (recordingChunkDuration <= 0) throw new Error('Recording chunk duration must be positive')
  }

  static default(): StreamConfig {
    return new StreamConfig(4, 10, 180, false)
  }

  toJSON() {
    return {
      segmentDuration: this.segmentDuration,
      segmentsToRetain: this.segmentsToRetain,
      recordingChunkDuration: this.recordingChunkDuration,
      copyCodec: this.copyCodec
    }
  }
}

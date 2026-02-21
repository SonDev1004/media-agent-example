export class StreamOutputPath {
  constructor(
    public readonly hlsPath: string,
    public readonly recordingPath: string
  ) {}

  getHlsPlaylistPath(): string {
    return `${this.hlsPath}/index.m3u8`
  }

  getRecordingFilePath(timestamp: number): string {
    return `${this.recordingPath}/${timestamp}.mp4`
  }

  toJSON() {
    return {
      hlsPath: this.hlsPath,
      recordingPath: this.recordingPath
    }
  }
}

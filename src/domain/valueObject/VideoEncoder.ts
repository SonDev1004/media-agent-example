export class VideoEncoder {
  private constructor(private readonly value: string) {
  }

  static create(value: string): VideoEncoder {
    return new VideoEncoder(value)
  }
  getValue(): string {
    return this.value
  }

  equals(other: VideoEncoder): boolean {
    return this.value === other.value
  }
}
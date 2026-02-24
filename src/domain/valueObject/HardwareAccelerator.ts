export class HardwareAccelerator {
  private constructor(private readonly value: string) {}

  static create(value: string): HardwareAccelerator {
    return new HardwareAccelerator(value)
  }

  getValue(): string {
    return this.value
  }

  equals(other: HardwareAccelerator): boolean {
    return this.value === other.value
  }
}

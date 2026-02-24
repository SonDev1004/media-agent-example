export class GpuType {
  private constructor(private readonly value: string) {
    this.validate(value)
  }

  private validate(value: string) {
    const validTypes = ['nvidia', 'amd', 'cpu']
    if (!validTypes.includes(value.toLowerCase())) {
      throw new Error(`invalid GPU type: ${value}`)
    }
  }

  static create(value: string): GpuType {
    return new GpuType(value.toLowerCase())
  }

  getValue(): string {
    return this.value
  }

  isNvidia(): boolean {
    return this.value === 'nvidia'
  }

  isAmd(): boolean {
    return this.value === 'amd'
  }

  isCpu(): boolean {
    return this.value === 'cpu'
  }

  equals(other: GpuType):boolean {
    return this.value === other.value
  }
}

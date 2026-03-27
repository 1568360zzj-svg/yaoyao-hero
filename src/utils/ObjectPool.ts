export class ObjectPool<T> {
  private pool: T[] = []
  private createFn: () => T
  private resetFn: (obj: T) => void

  constructor(createFn: () => T, resetFn: (obj: T) => void, preloadCount = 0) {
    this.createFn = createFn
    this.resetFn = resetFn
    for (let i = 0; i < preloadCount; i++) {
      this.pool.push(this.createFn())
    }
  }

  get(): T {
    return this.pool.length > 0 ? this.pool.pop()! : this.createFn()
  }

  release(obj: T): void {
    this.resetFn(obj)
    this.pool.push(obj)
  }

  get size(): number {
    return this.pool.length
  }

  clear(): void {
    this.pool.length = 0
  }
}

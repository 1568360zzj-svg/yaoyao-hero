export class UIUpdateBatcher {
  private pending = new Map<string, () => void>()
  private scheduled = false

  schedule(key: string, updateFn: () => void): void {
    this.pending.set(key, updateFn)
    if (!this.scheduled) {
      this.scheduled = true
      requestAnimationFrame(() => this.flush())
    }
  }

  flush(): void {
    const updates = new Map(this.pending)
    this.pending.clear()
    this.scheduled = false
    updates.forEach(fn => fn())
  }
}

export const uiUpdateBatcher = new UIUpdateBatcher()

export class PerformanceMonitor {
  private fpsText: Phaser.GameObjects.Text | null = null
  private game: Phaser.Game | null = null
  private visible = false

  attach(game: Phaser.Game): void {
    if (!import.meta.env.DEV) return
    this.game = game
    this.visible = true

    game.events.once('ready', () => {
      const scene = game.scene.scenes[0]
      if (!scene) return

      scene.events.on('create', () => {
        this.createDisplay(scene)
      })
    })
  }

  private createDisplay(scene: Phaser.Scene): void {
    this.fpsText = scene.add.text(10, 10, '', {
      fontSize: '14px',
      color: '#00ff00',
      backgroundColor: 'rgba(0,0,0,0.5)',
      padding: { x: 6, y: 4 },
    }).setScrollFactor(0).setDepth(9999)

    scene.events.on('update', () => {
      if (!this.visible || !this.fpsText || !this.game) return
      const fps = Math.round(this.game.loop.actualFps)
      const mem = (performance as any).memory
        ? `${Math.round((performance as any).memory.usedJSHeapSize / 1048576)}MB`
        : 'N/A'
      this.fpsText.setText(`FPS: ${fps} | MEM: ${mem}`)
    })
  }

  toggle(): void {
    this.visible = !this.visible
    if (this.fpsText) this.fpsText.setVisible(this.visible)
  }
}

export const performanceMonitor = new PerformanceMonitor()

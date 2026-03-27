import Phaser from 'phaser'

export interface TutorialStep {
  id: string
  target: Phaser.GameObjects.GameObject | { x: number; y: number; width: number; height: number }
  text: string
  arrowDirection?: 'top' | 'bottom' | 'left' | 'right'
  highlightShape?: 'rect' | 'circle'
  onComplete: () => void
}

export default class TutorialManager {
  private scene: Phaser.Scene
  private mask: Phaser.GameObjects.Graphics
  private highlight: Phaser.GameObjects.Graphics
  private textBubble: Phaser.GameObjects.Container
  private arrow: Phaser.GameObjects.Graphics
  private currentStep: TutorialStep | null = null
  private steps: TutorialStep[] = []
  private currentStepIndex: number = 0

  constructor(scene: Phaser.Scene) {
    this.scene = scene
  }

  startTutorial(steps: TutorialStep[]): void {
    this.steps = steps
    this.currentStepIndex = 0
    this.createTutorialUI()
    this.showStep(0)
  }

  private createTutorialUI(): void {
    this.mask = this.scene.add.graphics()
    this.mask.fillStyle(0x000000, 0.6)
    this.mask.fillRect(0, 0, this.scene.scale.width, this.scene.scale.height)
    this.mask.setInteractive({ useHandCursor: true })

    this.highlight = this.scene.add.graphics()

    this.arrow = this.scene.add.graphics()

    this.textBubble = this.scene.add.container(0, 0)
  }

  private showStep(index: number): void {
    if (index >= this.steps.length) {
      this.endTutorial()
      return
    }

    this.currentStep = this.steps[index]
    this.updateHighlight()
    this.updateTextBubble()
    this.updateArrow()
  }

  private updateHighlight(): void {
    this.highlight.clear()

    if (!this.currentStep) return

    const target = this.currentStep.target
    let x: number, y: number, width: number, height: number

    if ('x' in target) {
      x = target.x
      y = target.y
      width = target.width
      height = target.height
    } else {
      const bounds = (target as Phaser.GameObjects.GameObject).getBounds()
      x = bounds.x + bounds.width / 2
      y = bounds.y + bounds.height / 2
      width = bounds.width
      height = bounds.height
    }

    const padding = 10

    if (this.currentStep.highlightShape === 'circle') {
      const radius = Math.max(width, height) / 2 + padding
      this.highlight.lineStyle(4, 0x00ff00, 1)
      this.highlight.strokeCircle(x, y, radius)
    } else {
      this.highlight.lineStyle(4, 0x00ff00, 1)
      this.highlight.strokeRect(x - width / 2 - padding, y - height / 2 - padding, width + padding * 2, height + padding * 2)
    }

    this.mask.clear()
    this.mask.fillStyle(0x000000, 0.6)
    this.mask.fillRect(0, 0, this.scene.scale.width, this.scene.scale.height)

    this.mask.clear()
    this.mask.fillStyle(0x000000, 0.6)
    this.mask.beginPath()
    this.mask.moveTo(0, 0)
    this.mask.lineTo(this.scene.scale.width, 0)
    this.mask.lineTo(this.scene.scale.width, this.scene.scale.height)
    this.mask.lineTo(0, this.scene.scale.height)
    this.mask.closePath()
    this.mask.fillPath()

    this.mask.clear()
    this.mask.fillStyle(0x000000, 0.6)
    this.mask.fillRect(0, 0, this.scene.scale.width, this.scene.scale.height)

    if (this.currentStep.highlightShape === 'circle') {
      const radius = Math.max(width, height) / 2 + padding
      this.mask.beginPath()
      this.mask.arc(x, y, radius, 0, Math.PI * 2, true)
      this.mask.fillPath()
    } else {
      this.mask.fillRect(x - width / 2 - padding, y - height / 2 - padding, width + padding * 2, height + padding * 2)
    }
  }

  private updateTextBubble(): void {
    this.textBubble.removeAll(true)

    if (!this.currentStep) return

    const bubbleWidth = this.scene.scale.width * 0.8
    const bubbleHeight = 150
    const bubbleX = this.scene.scale.width / 2
    const bubbleY = this.scene.scale.height - 200

    const bg = this.scene.add.graphics()
    bg.fillStyle(0x2a2a4e, 0.95)
    bg.lineStyle(2, 0x4a4a8e, 1)
    bg.fillRoundedRect(-bubbleWidth / 2, -bubbleHeight / 2, bubbleWidth, bubbleHeight, 12)
    bg.strokeRoundedRect(-bubbleWidth / 2, -bubbleHeight / 2, bubbleWidth, bubbleHeight, 12)

    const text = this.scene.add.text(0, 0, this.currentStep.text, {
      fontSize: '20px',
      color: '#ffffff',
      align: 'center',
      wordWrap: { width: bubbleWidth - 40 },
      lineSpacing: 8,
    })
    text.setOrigin(0.5)

    const nextButton = this.scene.add.text(bubbleWidth / 2 - 60, bubbleHeight / 2 - 25, '下一步', {
      fontSize: '18px',
      color: '#ffffff',
      backgroundColor: '#4CAF50',
      padding: { x: 15, y: 8 },
    })
    nextButton.setOrigin(0.5)
    nextButton.setInteractive({ useHandCursor: true })
    nextButton.on('pointerdown', () => {
      this.nextStep()
    })

    const skipButton = this.scene.add.text(bubbleWidth / 2 - 20, bubbleHeight / 2 - 25, '跳过', {
      fontSize: '18px',
      color: '#ffffff',
      backgroundColor: '#FF5722',
      padding: { x: 15, y: 8 },
    })
    skipButton.setOrigin(0.5)
    skipButton.setInteractive({ useHandCursor: true })
    skipButton.on('pointerdown', () => {
      this.endTutorial()
    })

    this.textBubble.add([bg, text, nextButton, skipButton])
    this.textBubble.setPosition(bubbleX, bubbleY)
  }

  private updateArrow(): void {
    this.arrow.clear()

    if (!this.currentStep || !this.currentStep.arrowDirection) return

    const target = this.currentStep.target
    let targetX: number, targetY: number

    if ('x' in target) {
      targetX = target.x
      targetY = target.y
    } else {
      const bounds = (target as Phaser.GameObjects.GameObject).getBounds()
      targetX = bounds.x + bounds.width / 2
      targetY = bounds.y + bounds.height / 2
    }

    const bubbleY = this.scene.scale.height - 200
    const arrowSize = 30
    const arrowLength = 60

    this.arrow.lineStyle(4, 0xFFD700, 1)

    let startX: number, startY: number, endX: number, endY: number

    switch (this.currentStep.arrowDirection) {
      case 'top':
        startX = targetX
        startY = targetY - 80
        endX = targetX
        endY = targetY - 30
        break
      case 'bottom':
        startX = targetX
        startY = targetY + 80
        endX = targetX
        endY = targetY + 30
        break
      case 'left':
        startX = targetX - 80
        startY = targetY
        endX = targetX - 30
        endY = targetY
        break
      case 'right':
        startX = targetX + 80
        startY = targetY
        endX = targetX + 30
        endY = targetY
        break
    }

    this.arrow.lineBetween(startX, startY, endX, endY)

    this.arrow.fillStyle(0xFFD700, 1)
    this.arrow.beginPath()

    switch (this.currentStep.arrowDirection) {
      case 'top':
        this.arrow.moveTo(endX, endY)
        this.arrow.lineTo(endX - arrowSize / 2, endY - arrowSize)
        this.arrow.lineTo(endX + arrowSize / 2, endY - arrowSize)
        break
      case 'bottom':
        this.arrow.moveTo(endX, endY)
        this.arrow.lineTo(endX - arrowSize / 2, endY + arrowSize)
        this.arrow.lineTo(endX + arrowSize / 2, endY + arrowSize)
        break
      case 'left':
        this.arrow.moveTo(endX, endY)
        this.arrow.lineTo(endX - arrowSize, endY - arrowSize / 2)
        this.arrow.lineTo(endX - arrowSize, endY + arrowSize / 2)
        break
      case 'right':
        this.arrow.moveTo(endX, endY)
        this.arrow.lineTo(endX + arrowSize, endY - arrowSize / 2)
        this.arrow.lineTo(endX + arrowSize, endY + arrowSize / 2)
        break
    }

    this.arrow.closePath()
    this.arrow.fillPath()
  }

  private nextStep(): void {
    if (this.currentStep && this.currentStep.onComplete) {
      this.currentStep.onComplete()
    }

    this.currentStepIndex++
    this.showStep(this.currentStepIndex)
  }

  private endTutorial(): void {
    this.mask.destroy()
    this.highlight.destroy()
    this.textBubble.destroy()
    this.arrow.destroy()
    this.currentStep = null
    this.steps = []
    this.currentStepIndex = 0
  }

  skipTutorial(): void {
    this.endTutorial()
  }

  isActive(): boolean {
    return this.currentStep !== null
  }
}

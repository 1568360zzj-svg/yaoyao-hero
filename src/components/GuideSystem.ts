/**
 * 引导系统组件
 * 提供引导遮罩、高亮区域、箭头和文字说明
 */
import BaseScene from '@scenes/BaseScene'

export interface GuideStep {
  target: Phaser.GameObjects.GameObject | { x: number; y: number; width: number; height: number }
  text: string
  arrowPosition?: 'top' | 'bottom' | 'left' | 'right'
  arrowOffset?: number
  highlightPadding?: number
}

export default class GuideSystem {
  private scene: BaseScene
  private guideContainer: Phaser.GameObjects.Container | null = null
  private overlay: Phaser.GameObjects.Graphics | null = null
  private highlightGraphics: Phaser.GameObjects.Graphics | null = null
  private arrow: Phaser.GameObjects.Triangle | null = null
  private guideText: Phaser.GameObjects.Text | null = null
  private skipButton: Phaser.GameObjects.Container | null = null
  private clickArea: Phaser.GameObjects.Graphics | null = null
  private currentStep: number = 0
  private steps: GuideStep[] = []
  private onStepComplete: ((step: number) => void) | null = null
  private onGuideComplete: (() => void) | null = null

  constructor(scene: BaseScene) {
    this.scene = scene
  }

  /**
   * 开始引导
   */
  public startGuide(
    steps: GuideStep[],
    onStepComplete?: (step: number) => void,
    onGuideComplete?: () => void,
  ): void {
    this.steps = steps
    this.currentStep = 0
    this.onStepComplete = onStepComplete || null
    this.onGuideComplete = onGuideComplete || null

    this.createGuideUI()
    this.showStep(0)
  }

  /**
   * 创建引导UI
   */
  private createGuideUI(): void {
    if (this.guideContainer) {
      return
    }

    const container = this.scene.add.container(0, 0)
    container.setDepth(9999)

    // 半透明遮罩（不设置interactive，让点击穿透）
    this.overlay = this.scene.add.graphics()
    this.overlay.fillStyle(0x000000, 0.6)
    this.overlay.fillRect(0, 0, this.scene.gameWidth, this.scene.gameHeight)

    // 高亮区域图形
    this.highlightGraphics = this.scene.add.graphics()

    // 可点击区域（用于点击遮罩进入下一步）
    this.clickArea = this.scene.add.graphics()
    this.clickArea.setInteractive()

    // 箭头
    this.arrow = this.scene.add.triangle(0, 0, 0, 0, 0, 0, 0, 0, 0xffffff)

    // 引导文字
    this.guideText = this.scene.add.text(0, 0, '', {
      fontSize: '28px',
      color: '#ffffff',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 4,
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      padding: { x: 20, y: 15 },
      fixedWidth: 400,
      align: 'center',
    })
    this.guideText.setOrigin(0.5)

    // 跳过按钮
    this.createSkipButton()

    container.add([this.overlay, this.highlightGraphics, this.clickArea, this.arrow, this.guideText, this.skipButton])
    this.guideContainer = container

    // 点击可点击区域进入下一步
    this.clickArea.on('pointerdown', () => {
      this.nextStep()
    })
  }

  /**
   * 创建跳过按钮
   */
  private createSkipButton(): void {
    const buttonWidth = 120
    const buttonHeight = 40
    const x = this.scene.gameWidth - buttonWidth / 2 - 20
    const y = buttonHeight / 2 + 20

    const bg = this.scene.add.graphics()
    bg.fillStyle(0xe74c3c, 0.9)
    bg.fillRoundedRect(-buttonWidth / 2, -buttonHeight / 2, buttonWidth, buttonHeight, 8)

    const text = this.scene.add.text(0, 0, '跳过', {
      fontSize: '16px',
      color: '#ffffff',
      fontStyle: 'bold',
    })
    text.setOrigin(0.5)

    const container = this.scene.add.container(x, y, [bg, text])
    container.setSize(buttonWidth, buttonHeight)
    container.setInteractive({ useHandCursor: true })

    container.on('pointerdown', () => {
      this.endGuide()
    })

    this.skipButton = container
  }

  /**
   * 显示指定步骤
   */
  private showStep(stepIndex: number): void {
    if (stepIndex >= this.steps.length) {
      this.endGuide()
      return
    }

    this.currentStep = stepIndex
    const step = this.steps[stepIndex]

    // 计算目标区域
    let targetX: number, targetY: number, targetWidth: number, targetHeight: number

    if (step.target instanceof Phaser.GameObjects.GameObject) {
      const bounds = (step.target as any).getBounds()
      targetX = bounds.x
      targetY = bounds.y
      targetWidth = bounds.width
      targetHeight = bounds.height
    } else {
      targetX = step.target.x
      targetY = step.target.y
      targetWidth = step.target.width
      targetHeight = step.target.height
    }

    const padding = step.highlightPadding || 10
    const highlightX = targetX - padding
    const highlightY = targetY - padding
    const highlightWidth = targetWidth + padding * 2
    const highlightHeight = targetHeight + padding * 2

    // 更新高亮区域（挖洞效果）
    if (this.highlightGraphics) {
      this.highlightGraphics.clear()
      this.highlightGraphics.fillStyle(0x000000, 0.6)
      this.highlightGraphics.fillRect(0, 0, this.scene.gameWidth, this.scene.gameHeight)

      // 使用destination模式挖洞
      this.highlightGraphics.setBlendMode(Phaser.BlendModes.DESTINATION_OUT)
      this.highlightGraphics.fillRoundedRect(highlightX, highlightY, highlightWidth, highlightHeight, 10)
      this.highlightGraphics.setBlendMode(Phaser.BlendModes.NORMAL)
    }

    // 更新可点击区域（只覆盖非高亮区域，使用4个矩形围绕高亮区域）
    if (this.clickArea) {
      this.clickArea.clear()
      this.clickArea.fillStyle(0x000000, 0.01)

      // 上方区域
      this.clickArea.fillRect(0, 0, this.scene.gameWidth, highlightY)
      // 下方区域
      this.clickArea.fillRect(0, highlightY + highlightHeight, this.scene.gameWidth, this.scene.gameHeight - (highlightY + highlightHeight))
      // 左侧区域
      this.clickArea.fillRect(0, highlightY, highlightX, highlightHeight)
      // 右侧区域
      this.clickArea.fillRect(highlightX + highlightWidth, highlightY, this.scene.gameWidth - (highlightX + highlightWidth), highlightHeight)
    }

    // 计算箭头和文字位置
    const arrowPosition = step.arrowPosition || 'top'
    const arrowOffset = step.arrowOffset || 50

    let arrowX: number, arrowY: number
    let textX: number, textY: number

    switch (arrowPosition) {
      case 'top':
        arrowX = targetX + targetWidth / 2
        arrowY = targetY - arrowOffset
        textX = arrowX
        textY = arrowY - 60
        break
      case 'bottom':
        arrowX = targetX + targetWidth / 2
        arrowY = targetY + targetHeight + arrowOffset
        textX = arrowX
        textY = arrowY + 60
        break
      case 'left':
        arrowX = targetX - arrowOffset
        arrowY = targetY + targetHeight / 2
        textX = arrowX - 200
        textY = arrowY
        break
      case 'right':
        arrowX = targetX + targetWidth + arrowOffset
        arrowY = targetY + targetHeight / 2
        textX = arrowX + 200
        textY = arrowY
        break
    }

    // 更新箭头
    if (this.arrow) {
      this.arrow.setPosition(arrowX, arrowY)
      this.arrow.setRotation(this.getArrowRotation(arrowPosition))
      this.arrow.setScale(1.5)

      // 箭头浮动动画
      this.scene.tweens.add({
        targets: this.arrow,
        y: arrowY + 10,
        duration: 500,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      })
    }

    // 更新文字
    if (this.guideText) {
      this.guideText.setPosition(textX, textY)
      this.guideText.setText(step.text)
    }

    // 触发步骤完成回调
    if (this.onStepComplete) {
      this.onStepComplete(stepIndex)
    }
  }

  /**
   * 获取箭头旋转角度
   */
  private getArrowRotation(position: string): number {
    switch (position) {
      case 'top':
        return Math.PI
      case 'bottom':
        return 0
      case 'left':
        return -Math.PI / 2
      case 'right':
        return Math.PI / 2
      default:
        return 0
    }
  }

  /**
   * 下一步
   */
  private nextStep(): void {
    this.showStep(this.currentStep + 1)
  }

  /**
   * 结束引导
   */
  private endGuide(): void {
    if (this.guideContainer) {
      this.guideContainer.destroy()
      this.guideContainer = null
    }

    this.overlay = null
    this.highlightGraphics = null
    this.arrow = null
    this.guideText = null
    this.skipButton = null
    this.clickArea = null

    if (this.onGuideComplete) {
      this.onGuideComplete()
    }
  }

  /**
   * 检查引导是否正在进行
   */
  public isGuideActive(): boolean {
    return this.guideContainer !== null
  }

  /**
   * 强制结束引导
   */
  public forceEndGuide(): void {
    if (this.guideContainer) {
      this.endGuide()
    }
  }
}

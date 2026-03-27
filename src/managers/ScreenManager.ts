/**
 * 屏幕管理器（单例模式）
 * 负责管理屏幕尺寸、缩放和横竖屏适配
 */
import Phaser from 'phaser'
import { SCREEN_CONFIG } from '@config/screen.config'
import { logger } from '@utils/Logger'

export class ScreenManager {
  private static instance: ScreenManager
  private game: Phaser.Game | null = null
  private currentOrientation: 'portrait' | 'landscape' = 'portrait'
  private scaleRatio: number = 1
  private landscapeWarning: Phaser.GameObjects.Container | null = null
  private isLandscape: boolean = false
  private orientationChangeHandler: (() => void) | null = null

  // 设计稿尺寸
  private readonly DESIGN_WIDTH: number = SCREEN_CONFIG.DESIGN_WIDTH
  private readonly DESIGN_HEIGHT: number = SCREEN_CONFIG.DESIGN_HEIGHT

  private constructor() {
    // 私有构造函数，确保单例
  }

  /**
   * 获取ScreenManager单例实例
   */
  public static getInstance(): ScreenManager {
    if (!ScreenManager.instance) {
      ScreenManager.instance = new ScreenManager()
    }
    return ScreenManager.instance
  }

  /**
   * 初始化屏幕管理器
   */
  public init(game: Phaser.Game): void {
    this.game = game
    this.updateScreenInfo()
    this.setupResizeListener()
    this.setupOrientationListener()
    logger.log('ScreenManager initialized')
    logger.log(`Design size: ${this.DESIGN_WIDTH}x${this.DESIGN_HEIGHT}`)
    logger.log(`Current scale ratio: ${this.scaleRatio}`)
  }

  /**
   * 更新屏幕信息
   */
  private updateScreenInfo(): void {
    if (!this.game) return

    const { width, height } = this.game.scale

    // 检测屏幕方向
    this.isLandscape = width > height
    this.currentOrientation = this.isLandscape ? 'landscape' : 'portrait'

    // 计算缩放比例（按宽度等比缩放）
    this.scaleRatio = width / this.DESIGN_WIDTH

    logger.log(`Screen size: ${width}x${height}`)
    logger.log(`Orientation: ${this.currentOrientation}`)
    logger.log(`Scale ratio: ${this.scaleRatio}`)
  }

  /**
   * 设置窗口resize监听
   */
  private setupResizeListener(): void {
    if (!this.game) return

    this.game.scale.on('resize', (gameSize: Phaser.Structs.Size) => {
      logger.log('Window resized:', gameSize.width, 'x', gameSize.height)
      this.updateScreenInfo()
      this.handleOrientationChange()
    })
  }

  /**
   * 设置屏幕方向监听
   */
  private setupOrientationListener(): void {
    if (typeof window !== 'undefined') {
      this.orientationChangeHandler = () => {
        logger.log('Orientation changed')
        // 延迟处理，等待浏览器完成方向切换
        setTimeout(() => {
          this.updateScreenInfo()
          this.handleOrientationChange()
        }, 100)
      }
      window.addEventListener('orientationchange', this.orientationChangeHandler)
    }
  }

  /**
   * 处理屏幕方向变化
   */
  private handleOrientationChange(): void {
    if (!this.game) return

    const scene = this.game.scene.getScene(this.game.scene.scenes[0].scene.key)
    if (!scene) return

    if (this.isLandscape) {
      this.showLandscapeWarning(scene)
    } else {
      this.hideLandscapeWarning()
    }
  }

  /**
   * 显示横屏警告
   */
  private showLandscapeWarning(scene: Phaser.Scene): void {
    if (this.landscapeWarning) return

    const { width, height } = scene.scale

    // 创建容器
    this.landscapeWarning = scene.add.container(width / 2, height / 2)
    this.landscapeWarning.setDepth(10000)

    // 创建半透明黑色遮罩
    const mask = scene.add.rectangle(0, 0, width, height, 0x000000, 0.9)
    this.landscapeWarning.add(mask)

    // 创建旋转图标（手机旋转动画）
    const phoneIcon = scene.add.graphics()
    phoneIcon.lineStyle(6, 0xffffff, 1)
    phoneIcon.strokeRect(-30, -50, 60, 100)
    phoneIcon.fillStyle(0xffffff, 1)
    phoneIcon.fillRect(-25, -45, 50, 10) // 屏幕

    // 添加旋转动画
    scene.tweens.add({
      targets: phoneIcon,
      angle: 90,
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Power2.easeInOut',
    })

    this.landscapeWarning.add(phoneIcon)

    // 创建提示文字
    const textStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontSize: `${SCREEN_CONFIG.LANDSCAPE_WARNING.fontSize}px`,
      color: SCREEN_CONFIG.LANDSCAPE_WARNING.textColor,
      fontFamily: 'Arial',
      fontStyle: 'bold',
    }

    const warningText = scene.add.text(
      0,
      80,
      SCREEN_CONFIG.LANDSCAPE_WARNING.text,
      textStyle
    )
    warningText.setOrigin(0.5)
    this.landscapeWarning.add(warningText)

    logger.log('Landscape warning displayed')
  }

  /**
   * 隐藏横屏警告
   */
  private hideLandscapeWarning(): void {
    if (this.landscapeWarning) {
      this.landscapeWarning.destroy()
      this.landscapeWarning = null
      logger.log('Landscape warning hidden')
    }
  }

  /**
   * 获取缩放比例
   */
  public getScaleRatio(): number {
    return this.scaleRatio
  }

  /**
   * 获取当前屏幕方向
   */
  public getOrientation(): 'portrait' | 'landscape' {
    return this.currentOrientation
  }

  /**
   * 检查是否为横屏
   */
  public isPortrait(): boolean {
    return this.currentOrientation === 'portrait'
  }

  /**
   * 检查是否为竖屏
   */
  public isLandscapeMode(): boolean {
    return this.currentOrientation === 'landscape'
  }

  /**
   * 获取设计稿宽度
   */
  public getDesignWidth(): number {
    return this.DESIGN_WIDTH
  }

  /**
   * 获取设计稿高度
   */
  public getDesignHeight(): number {
    return this.DESIGN_HEIGHT
  }

  /**
   * 将设计稿坐标转换为实际屏幕坐标（X轴）
   */
  public scaleX(designX: number): number {
    return designX * this.scaleRatio
  }

  /**
   * 将设计稿坐标转换为实际屏幕坐标（Y轴）
   */
  public scaleY(designY: number): number {
    return designY * this.scaleRatio
  }

  /**
   * 将设计稿尺寸转换为实际屏幕尺寸
   */
  public scaleSize(designSize: number): number {
    return designSize * this.scaleRatio
  }

  /**
   * 获取当前屏幕宽度
   */
  public getScreenWidth(): number {
    if (!this.game) return this.DESIGN_WIDTH
    return this.game.scale.width
  }

  /**
   * 获取当前屏幕高度
   */
  public getScreenHeight(): number {
    if (!this.game) return this.DESIGN_HEIGHT
    return this.game.scale.height
  }

  /**
   * 计算居中位置
   */
  public getCenterX(): number {
    return this.getScreenWidth() / 2
  }

  /**
   * 计算居中位置
   */
  public getCenterY(): number {
    return this.getScreenHeight() / 2
  }

  /**
   * 清理资源
   */
  public destroy(): void {
    this.hideLandscapeWarning()
    if (this.game) {
      this.game.scale.off('resize')
    }
    if (typeof window !== 'undefined' && this.orientationChangeHandler) {
      window.removeEventListener('orientationchange', this.orientationChangeHandler)
      this.orientationChangeHandler = null
    }
  }
}

// 导出单例实例
export const screenManager = ScreenManager.getInstance()

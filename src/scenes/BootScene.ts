/**
 * 启动场景
 * 负责初始化游戏和加载基础资源
 */
import BaseScene from './BaseScene'
import { SceneType } from '@/types/SceneType'
import { screenManager } from '@managers/ScreenManager'
import { dataManager } from '@utils/DataManager'
import { logger } from '@utils/Logger'
import { assetManager } from '@managers/AssetManager'

export default class BootScene extends BaseScene {
  private progressBar: Phaser.GameObjects.Rectangle | null = null
  private progressText: Phaser.GameObjects.Text | null = null
  private progressBackground: Phaser.GameObjects.Rectangle | null = null
  private loadingTips: string[] = [
    '正在初始化游戏资源...',
    '正在加载游戏配置...',
    '正在准备战斗系统...',
    '正在加载音效资源...',
    '即将完成...',
  ]
  private currentTipIndex: number = 0
  private tipText: Phaser.GameObjects.Text | null = null
  private tipTimer: Phaser.Time.TimerEvent | null = null

  constructor() {
    super('BootScene')
  }

  preload() {
    const width = this.scale.width
    const height = this.scale.height
    // preload阶段gameWidth还未赋值，直接用scale计算
    const scaleX = width / 750
    const scaleY = height / 1334
    const barWidth = Math.max(400 * scaleX, 100)
    const barHeight = Math.max(20 * scaleY, 8)
    const x = (width - barWidth) / 2
    const y = height / 2

    const centerX = width / 2
    const centerY = height / 2

    const titleText = this.add.text(centerX, centerY - 150, '英雄摇一摇', {
      fontSize: Math.round(48 * scaleX) + 'px',
      color: '#ffffff',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 4,
    })
    titleText.setOrigin(0.5)

    this.tweens.add({
      targets: titleText,
      scale: { from: 0.8, to: 1.2 },
      alpha: { from: 0.5, to: 1 },
      duration: 1000,
      ease: 'Power2',
      yoyo: true,
      repeat: -1,
    })

    this.tipText = this.add.text(centerX, centerY - 80, this.loadingTips[0], {
      fontSize: Math.round(20 * scaleX) + 'px',
      color: '#aaaaaa',
      fontStyle: 'italic',
    })
    this.tipText.setOrigin(0.5)

    this.tipTimer = this.time.addEvent({
      delay: 2000,
      callback: this.updateLoadingTip,
      callbackScope: this,
      loop: true,
    })

    this.progressBackground = this.add
      .rectangle(x, y, barWidth, barHeight, 0x1a1a2e)
      .setOrigin(0, 0.5)
      .setStrokeStyle(3, 0x4a4a6a)

    const gradientGraphics = this.add.graphics()
    gradientGraphics.fillGradientStyle(0x00d4ff, 0x00d4ff, 0x0099ff, 0x0099ff, 1)
    gradientGraphics.fillRect(0, 0, barWidth, barHeight)
    gradientGraphics.generateTexture('progressGradient', barWidth, barHeight)
    gradientGraphics.destroy()

    this.progressBar = this.add
      .image(x, y, 'progressGradient')
      .setOrigin(0, 0.5)
      .setScale(0, 1)

    this.progressText = this.add.text(centerX, y + 50, '0%', {
      fontSize: Math.round(28 * scaleX) + 'px',
      color: '#00d4ff',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 3,
    })
    this.progressText.setOrigin(0.5)

    this.tweens.add({
      targets: this.progressText,
      scale: { from: 1, to: 1.1 },
      duration: 500,
      ease: 'Power1',
      yoyo: true,
      repeat: -1,
    })

    this.load.on('progress', (progress: number) => {
      const percentage = Math.round(progress * 100)
      
      if (this.progressBar) {
        this.progressBar.setScale(progress, 1)
      }
      
      if (this.progressText) {
        this.progressText.setText(`${percentage}%`)
      }
      
      if (percentage % 10 === 0) {
        logger.log(`[BootScene] Loading progress: ${percentage}%`)
      }
    })

    this.load.on('fileprogress', (file: Phaser.Loader.File) => {
      logger.log(`[BootScene] Loading file: ${file.key}`)
    })

    this.load.on('complete', () => {
      logger.log('[BootScene] Loading complete: 100%')
      
      if (this.tipTimer) {
        this.tipTimer.remove()
        this.tipTimer = null
      }
      
      if (this.progressBackground) {
        this.progressBackground.setVisible(false)
      }
      if (this.progressBar) {
        this.progressBar.setVisible(false)
      }
      if (this.progressText) {
        this.progressText.setVisible(false)
      }
      if (this.tipText) {
        this.tipText.setVisible(false)
      }
    })

    this.load.on('loaderror', (file: Phaser.Loader.File) => {
      logger.error(`[BootScene] Failed to load file: ${file.key}`)
    })

    assetManager.initialize(this)
    assetManager.loadPriorityAssets(
      (progress) => {
        logger.log(`[BootScene] Asset loading progress: ${Math.round(progress * 100)}%`)
      },
      () => {
        logger.log('[BootScene] Priority assets loaded successfully')
      },
      (file) => {
        logger.error(`[BootScene] Asset loading error: ${file.key}`)
      }
    )
  }

  /**
   * 更新加载提示文本
   */
  private updateLoadingTip(): void {
    if (!this.tipText) return

    // 淡出 → 换文字 → 淡入
    this.tweens.add({
      targets: this.tipText,
      alpha: 0,
      duration: 200,
      ease: 'Power2',
      onComplete: () => {
        if (!this.tipText) return
        this.currentTipIndex = (this.currentTipIndex + 1) % this.loadingTips.length
        this.tipText.setText(this.loadingTips[this.currentTipIndex])
        this.tweens.add({
          targets: this.tipText,
          alpha: 1,
          duration: 200,
          ease: 'Power2',
        })
      },
    })
  }

  create() {
    super.create()

    // 隐藏HTML加载提示
    const loadingEl = document.getElementById('loading')
    if (loadingEl) loadingEl.style.display = 'none'

    logger.log('[BootScene] Initializing DataManager...')
    dataManager.initialize()

    const { width, height } = this.scale
    const centerX = width / 2
    const centerY = height / 2

    const versionText = this.add.text(centerX, centerY + 100, 'v1.0.0', {
      fontSize: this.getDesignSize(18, 18).width + 'px',
      color: '#666666',
    })
    versionText.setOrigin(0.5)

    const dataVersion = dataManager.getDataVersion()
    const lastSaveTime = dataManager.getLastSaveTime()
    const lastSaveDate = lastSaveTime > 0 ? new Date(lastSaveTime).toLocaleString() : '未保存'

    const debugInfo = [
      `数据版本: ${dataVersion}`,
      `最后保存: ${lastSaveDate}`,
    ]

    const debugInfoY = centerY + 140
    debugInfo.forEach((info, index) => {
      const infoText = this.add.text(centerX, debugInfoY + index * 25, info, {
        fontSize: this.getDesignSize(14, 14).width + 'px',
        color: '#444444',
      })
      infoText.setOrigin(0.5)
    })

    logger.log('Screen adaptation info:', {
      screenWidth: screenManager.getScreenWidth(),
      screenHeight: screenManager.getScreenHeight(),
      designWidth: screenManager.getDesignWidth(),
      designHeight: screenManager.getDesignHeight(),
      scaleRatio: screenManager.getScaleRatio(),
      orientation: screenManager.getOrientation(),
    })

    logger.log('Data info:', {
      dataVersion: dataManager.getDataVersion(),
      lastSaveTime: dataManager.getLastSaveTime(),
      playerData: dataManager.getPlayerData(),
      progressData: dataManager.getProgressData(),
    })

    // 延迟切换到菜单场景，确保BootScene完全初始化
    this.time.delayedCall(500, () => {
      this.cameras.main.fadeOut(500, 0, 0, 0)
      this.time.delayedCall(500, () => {
        this.goToScene(SceneType.MENU)
      })
    })
  }

  /**
   * 场景关闭时清理资源
   */
  shutdown(): void {
    logger.log('[BootScene] Shutting down...')

    if (this.tipTimer) {
      this.tipTimer.remove()
      this.tipTimer = null
    }

    logger.log('[BootScene] Shutdown complete')
  }
}

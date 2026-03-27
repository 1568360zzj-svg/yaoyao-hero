/**
 * 基础场景类
 * 所有场景的父类，提供通用功能
 */
import Phaser from 'phaser'
import { SceneType } from '@/types/SceneType'
import { TransitionOptions } from '@/types/TransitionType'
import { sceneManager } from '@managers/SceneManager'
import { audioManager } from '@managers/AudioManager'
import { SFXKey } from '@config/audio.config'
import { logger } from '@utils/Logger'

export default class BaseScene extends Phaser.Scene {
  public gameWidth: number
  public gameHeight: number

  constructor(key: string) {
    super(key)
  }

  create() {
    // 获取游戏尺寸
    this.gameWidth = this.scale.width
    this.gameHeight = this.scale.height

    // 计算缩放比例
    const scaleX = this.gameWidth / 750
    const scaleY = this.gameHeight / 1334

    logger.log(`Scene ${this.scene.key} created`)
    logger.log(`Game size: ${this.gameWidth}x${this.gameHeight}`)
    logger.log(`Scale: ${scaleX.toFixed(2)}x${scaleY.toFixed(2)}`)
  }

  /**
   * 获取设计稿尺寸对应的实际像素
   */
  getDesignSize(width: number, height: number): { width: number; height: number } {
    const scaleX = this.gameWidth / 750
    const scaleY = this.gameHeight / 1334
    return {
      width: width * scaleX,
      height: height * scaleY,
    }
  }

  /**
   * 获取X坐标（基于设计稿宽度750）
   */
  getX(x: number): number {
    const scaleX = this.gameWidth / 750
    return x * scaleX
  }

  /**
   * 获取Y坐标（基于设计稿高度1334）
   */
  getY(y: number): number {
    const scaleY = this.gameHeight / 1334
    return y * scaleY
  }

  /**
   * 切换到指定场景（带过渡动画）
   */
  protected goToScene(targetScene: SceneType, sceneData?: any, options?: TransitionOptions): void {
    logger.log(`[BaseScene] goToScene called: ${targetScene}`)
    logger.log(`[BaseScene] sceneManager exists: ${sceneManager ? 'yes' : 'no'}`)
    sceneManager.switchScene(targetScene, sceneData, options)
  }

  /**
   * 为 Container 提供稳定的矩形点击区域。
   * 某些 Phaser 版本下仅 setSize + setInteractive() 对 Container 的命中不稳定。
   */
  protected enableContainerInteraction(
    container: Phaser.GameObjects.Container,
    width: number,
    height: number,
    useHandCursor: boolean = true,
  ): void {
    container.setSize(width, height)
    container.setInteractive(
      new Phaser.Geom.Rectangle(-width / 2, -height / 2, width, height),
      Phaser.Geom.Rectangle.Contains,
    )

    if (useHandCursor && container.input) {
      container.input.cursor = 'pointer'
    }
  }

  /**
   * 创建文本对象
   */
  public createText(
    x: number,
    y: number,
    text: string,
    style: Phaser.Types.GameObjects.Text.TextStyle = {},
  ): Phaser.GameObjects.Text {
    const defaultStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontSize: '24px',
      color: '#ffffff',
      fontFamily: 'Arial',
    }
    const mergedStyle = { ...defaultStyle, ...style }
    return this.add.text(x, y, text, mergedStyle)
  }

  /**
   * 创建按钮
   */
  public createButton(
    x: number,
    y: number,
    text: string,
    width: number,
    height: number,
    onClick: () => void,
    style: {
      backgroundColor?: number
      hoverColor?: number
      textColor?: string
      fontSize?: string
      borderRadius?: number
      soundType?: 'normal' | 'confirm' | 'cancel'
    } = {},
  ): Phaser.GameObjects.Container {
    const {
      backgroundColor = 0x4a90e2,
      hoverColor = 0x357abd,
      textColor = '#ffffff',
      fontSize = '28px',
      borderRadius = 8,
      soundType = 'normal',
    } = style

    // 按钮背景
    const bg = this.add.graphics()
    bg.fillStyle(backgroundColor, 1)
    if (borderRadius > 0) {
      bg.fillRoundedRect(-width / 2, -height / 2, width, height, borderRadius)
    } else {
      bg.fillRect(-width / 2, -height / 2, width, height)
    }

    // 按钮文本
    const buttonText = this.createText(0, 0, text, {
      fontSize,
      color: textColor,
      fontStyle: 'bold',
    })
    buttonText.setOrigin(0.5)

    // 创建容器
    const container = this.add.container(x, y, [bg, buttonText])
    container.setDepth(100)
    this.enableContainerInteraction(container, width, height)

    // 悬停效果
    container.on('pointerover', () => {
      bg.clear()
      bg.fillStyle(hoverColor, 1)
      if (borderRadius > 0) {
        bg.fillRoundedRect(-width / 2, -height / 2, width, height, borderRadius)
      } else {
        bg.fillRect(-width / 2, -height / 2, width, height)
      }
    })

    container.on('pointerout', () => {
      bg.clear()
      bg.fillStyle(backgroundColor, 1)
      if (borderRadius > 0) {
        bg.fillRoundedRect(-width / 2, -height / 2, width, height, borderRadius)
      } else {
        bg.fillRect(-width / 2, -height / 2, width, height)
      }
    })

    // 点击事件
    container.on('pointerdown', () => {
      this.playClickSound(soundType)
      onClick()
    })

    return container
  }

  /**
   * 创建带图标的按钮
   */
  protected createIconButton(
    x: number,
    y: number,
    iconKey: string,
    text: string,
    width: number,
    height: number,
    onClick: () => void,
    style: {
      backgroundColor?: number
      hoverColor?: number
      textColor?: string
      fontSize?: string
      borderRadius?: number
      soundType?: 'normal' | 'confirm' | 'cancel'
    } = {},
  ): Phaser.GameObjects.Container {
    const {
      backgroundColor = 0x4a90e2,
      hoverColor = 0x357abd,
      textColor = '#ffffff',
      fontSize = '24px',
      borderRadius = 8,
      soundType = 'normal',
    } = style

    // 按钮背景
    const bg = this.add.graphics()
    bg.fillStyle(backgroundColor, 1)
    if (borderRadius > 0) {
      bg.fillRoundedRect(-width / 2, -height / 2, width, height, borderRadius)
    } else {
      bg.fillRect(-width / 2, -height / 2, width, height)
    }

    // 图标
    const icon = this.add.image(-width / 4, 0, iconKey)
    const iconSize = Math.min(width, height) * 0.5
    icon.setDisplaySize(iconSize, iconSize)

    // 按钮文本
    const buttonText = this.createText(width / 6, 0, text, {
      fontSize,
      color: textColor,
    })
    buttonText.setOrigin(0, 0.5)

    // 创建容器
    const container = this.add.container(x, y, [bg, icon, buttonText])
    this.enableContainerInteraction(container, width, height)

    // 悬停效果
    container.on('pointerover', () => {
      bg.clear()
      bg.fillStyle(hoverColor, 1)
      if (borderRadius > 0) {
        bg.fillRoundedRect(-width / 2, -height / 2, width, height, borderRadius)
      } else {
        bg.fillRect(-width / 2, -height / 2, width, height)
      }
    })

    container.on('pointerout', () => {
      bg.clear()
      bg.fillStyle(backgroundColor, 1)
      if (borderRadius > 0) {
        bg.fillRoundedRect(-width / 2, -height / 2, width, height, borderRadius)
      } else {
        bg.fillRect(-width / 2, -height / 2, width, height)
      }
    })

    // 点击事件
    container.on('pointerdown', () => {
      this.playClickSound(soundType)
      onClick()
    })

    return container
  }

  /**
   * 创建面板
   */
  protected createPanel(
    x: number,
    y: number,
    width: number,
    height: number,
    style: {
      backgroundColor?: number
      borderColor?: number
      borderWidth?: number
      borderRadius?: number
      alpha?: number
    } = {},
  ): Phaser.GameObjects.Graphics {
    const {
      backgroundColor = 0x2a2a4e,
      borderColor = 0x4a4a8e,
      borderWidth = 2,
      borderRadius = 12,
      alpha = 0.9,
    } = style

    const panel = this.add.graphics()

    // 背景
    panel.fillStyle(backgroundColor, alpha)
    if (borderRadius > 0) {
      panel.fillRoundedRect(-width / 2, -height / 2, width, height, borderRadius)
    } else {
      panel.fillRect(-width / 2, -height / 2, width, height)
    }

    // 边框
    if (borderWidth > 0) {
      panel.lineStyle(borderWidth, borderColor, 1)
      if (borderRadius > 0) {
        panel.strokeRoundedRect(-width / 2, -height / 2, width, height, borderRadius)
      } else {
        panel.strokeRect(-width / 2, -height / 2, width, height)
      }
    }

    panel.setPosition(x, y)
    return panel
  }

  /**
   * 创建进度条
   */
  protected createProgressBar(
    x: number,
    y: number,
    width: number,
    height: number,
    progress: number = 0,
    style: {
      backgroundColor?: number
      fillColor?: number
      borderColor?: number
      borderRadius?: number
    } = {},
  ): { container: Phaser.GameObjects.Container; updateProgress: (progress: number) => void } {
    const {
      backgroundColor = 0x333333,
      fillColor = 0x00ff00,
      borderColor = 0x666666,
      borderRadius = 4,
    } = style

    // 背景容器
    const bg = this.add.graphics()
    bg.fillStyle(backgroundColor, 1)
    if (borderRadius > 0) {
      bg.fillRoundedRect(-width / 2, -height / 2, width, height, borderRadius)
    } else {
      bg.fillRect(-width / 2, -height / 2, width, height)
    }

    // 边框
    if (borderColor) {
      bg.lineStyle(2, borderColor, 1)
      if (borderRadius > 0) {
        bg.strokeRoundedRect(-width / 2, -height / 2, width, height, borderRadius)
      } else {
        bg.strokeRect(-width / 2, -height / 2, width, height)
      }
    }

    // 进度条
    const progressBar = this.add.graphics()
    progressBar.fillStyle(fillColor, 1)
    if (borderRadius > 0) {
      progressBar.fillRoundedRect(-width / 2, -height / 2, width * progress, height, borderRadius)
    } else {
      progressBar.fillRect(-width / 2, -height / 2, width * progress, height)
    }

    const container = this.add.container(x, y, [bg, progressBar])

    // 更新进度方法
    const updateProgress = (newProgress: number) => {
      const clampedProgress = Math.max(0, Math.min(1, newProgress))
      progressBar.clear()
      progressBar.fillStyle(fillColor, 1)
      if (borderRadius > 0) {
        progressBar.fillRoundedRect(-width / 2, -height / 2, width * clampedProgress, height, borderRadius)
      } else {
        progressBar.fillRect(-width / 2, -height / 2, width * clampedProgress, height)
      }
    }

    return { container, updateProgress }
  }

  /**
   * 创建标签页
   */
  protected createTab(
    x: number,
    y: number,
    width: number,
    height: number,
    text: string,
    isActive: boolean = false,
    onClick: () => void,
    soundType: 'normal' | 'confirm' | 'cancel' = 'normal',
  ): Phaser.GameObjects.Container {
    const activeColor = 0x4a90e2
    const inactiveColor = 0x3a3a5e
    const activeTextColor = '#ffffff'
    const inactiveTextColor = '#aaaaaa'

    const bgColor = isActive ? activeColor : inactiveColor
    const textColor = isActive ? activeTextColor : inactiveTextColor

    // 背景
    const bg = this.add.graphics()
    bg.fillStyle(bgColor, 1)
    bg.fillRoundedRect(-width / 2, -height / 2, width, height, 8)

    // 文本
    const tabText = this.createText(0, 0, text, {
      fontSize: '24px',
      color: textColor,
      fontStyle: isActive ? 'bold' : 'normal',
    })
    tabText.setOrigin(0.5)

    // 容器
    const container = this.add.container(x, y, [bg, tabText])
    this.enableContainerInteraction(container, width, height)

    // 点击事件
    container.on('pointerdown', () => {
      this.playClickSound(soundType)
      onClick()
    })

    // 更新状态方法
    ;(container as any).setActive = (active: boolean) => {
      const newBgColor = active ? activeColor : inactiveColor
      const newTextColor = active ? activeTextColor : inactiveTextColor

      bg.clear()
      bg.fillStyle(newBgColor, 1)
      bg.fillRoundedRect(-width / 2, -height / 2, width, height, 8)

      tabText.setStyle({
        color: newTextColor,
        fontStyle: active ? 'bold' : 'normal',
      })
    }

    return container
  }

  /**
   * 播放按钮点击音效
   * @param type 按钮类型：'normal'（普通）、'confirm'（确认）、'cancel'（取消）
   */
  protected playClickSound(type: 'normal' | 'confirm' | 'cancel' = 'normal'): void {
    let sfxKey: SFXKey

    switch (type) {
      case 'confirm':
        sfxKey = 'SUCCESS'
        break
      case 'cancel':
        sfxKey = 'ERROR'
        break
      case 'normal':
      default:
        sfxKey = 'BUTTON_CLICK'
        break
    }

    audioManager.playSFX(sfxKey)
    logger.log(`[BaseScene] Playing click sound: ${type} (${sfxKey})`)
  }

  /**
   * 场景关闭时清理资源（子类可以覆盖此方法）
   */
  shutdown(): void {
    logger.log(`[BaseScene] Shutting down scene: ${this.scene.key}`)

    // 清理所有tween动画
    this.tweens.killAll()

    // 清理所有事件监听器
    this.events.removeAllListeners()

    logger.log(`[BaseScene] Scene ${this.scene.key} shutdown complete`)
  }
}

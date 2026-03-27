/**
 * 音频测试场景
 * 用于测试AudioManager的各项功能
 */
import BaseScene from './BaseScene'
import { audioManager } from '@managers/AudioManager'
import { logger } from '@utils/Logger'

export default class AudioTestScene extends BaseScene {
  constructor() {
    super('AudioTestScene')
  }

  create() {
    super.create()

    // 创建背景
    this.add.rectangle(
      this.gameWidth / 2,
      this.gameHeight / 2,
      this.gameWidth,
      this.gameHeight,
      0x1a1a2e,
    )

    // 创建标题
    const titleText = this.createText(this.gameWidth / 2, this.getY(80), '音频测试', {
      fontSize: '32px',
      color: '#ffffff',
      fontStyle: 'bold',
    })
    titleText.setOrigin(0.5)

    // 创建测试按钮
    this.createTestButtons()

    // 显示当前音量
    this.displayCurrentVolume()

    logger.log('AudioTestScene created successfully')
  }

  /**
   * 创建测试按钮
   */
  private createTestButtons(): void {
    const startY = this.getY(150)
    const gapY = this.getY(80)
    const buttonWidth = this.getX(300)
    const buttonHeight = this.getY(60)

    // BGM测试按钮
    this.createButton(
      this.gameWidth / 2,
      startY,
      '播放选关BGM',
      buttonWidth,
      buttonHeight,
      () => {
        audioManager.playBGM('MENU', true, 500)
        this.displayCurrentVolume()
      },
      {
        backgroundColor: 0x4CAF50,
        hoverColor: 0x388E3C,
      },
    )

    this.createButton(
      this.gameWidth / 2,
      startY + gapY,
      '播放战斗BGM',
      buttonWidth,
      buttonHeight,
      () => {
        audioManager.playBGM('BATTLE', true, 500)
        this.displayCurrentVolume()
      },
      {
        backgroundColor: 0x4CAF50,
        hoverColor: 0x388E3C,
      },
    )

    this.createButton(
      this.gameWidth / 2,
      startY + gapY * 2,
      '停止BGM',
      buttonWidth,
      buttonHeight,
      () => {
        audioManager.stopBGM()
      },
      {
        backgroundColor: 0xF44336,
        hoverColor: 0xD32F2F,
      },
    )

    this.createButton(
      this.gameWidth / 2,
      startY + gapY * 3,
      '淡出BGM',
      buttonWidth,
      buttonHeight,
      () => {
        audioManager.fadeOutBGM(1000)
      },
      {
        backgroundColor: 0xFF9800,
        hoverColor: 0xF57C00,
      },
    )

    this.createButton(
      this.gameWidth / 2,
      startY + gapY * 4,
      '暂停/恢复BGM',
      buttonWidth,
      buttonHeight,
      () => {
        if (audioManager.isBGMPlayingNow()) {
          audioManager.pauseBGM()
        } else {
          audioManager.resumeBGM()
        }
      },
      {
        backgroundColor: 0x2196F3,
        hoverColor: 0x1976D2,
      },
    )

    // SFX测试按钮
    const sfxStartY = startY + gapY * 5 + this.getY(50)

    this.createButton(
      this.gameWidth / 2,
      sfxStartY,
      '播放骰子音效',
      buttonWidth,
      buttonHeight,
      () => {
        audioManager.playSFX('DICE_ROLL')
      },
      {
        backgroundColor: 0x9C27B0,
        hoverColor: 0x7B1FA2,
      },
    )

    this.createButton(
      this.gameWidth / 2,
      sfxStartY + gapY,
      '播放攻击音效',
      buttonWidth,
      buttonHeight,
      () => {
        audioManager.playSFX('ATTACK')
      },
      {
        backgroundColor: 0x9C27B0,
        hoverColor: 0x7B1FA2,
      },
    )

    this.createButton(
      this.gameWidth / 2,
      sfxStartY + gapY * 2,
      '播放按钮音效',
      buttonWidth,
      buttonHeight,
      () => {
        audioManager.playSFX('BUTTON_CLICK')
      },
      {
        backgroundColor: 0x9C27B0,
        hoverColor: 0x7B1FA2,
      },
    )

    this.createButton(
      this.gameWidth / 2,
      sfxStartY + gapY * 3,
      '停止所有SFX',
      buttonWidth,
      buttonHeight,
      () => {
        audioManager.stopAllSFX()
      },
      {
        backgroundColor: 0xF44336,
        hoverColor: 0xD32F2F,
      },
    )

    // 音量控制按钮
    const volumeStartY = sfxStartY + gapY * 4 + this.getY(50)

    this.createButton(
      this.gameWidth / 2,
      volumeStartY,
      'BGM音量+10%',
      buttonWidth,
      buttonHeight,
      () => {
        const currentVolume = audioManager.getBGMVolume()
        audioManager.setBGMVolume(Math.min(1, currentVolume + 0.1))
        this.displayCurrentVolume()
      },
      {
        backgroundColor: 0x607D8B,
        hoverColor: 0x455A64,
      },
    )

    this.createButton(
      this.gameWidth / 2,
      volumeStartY + gapY,
      'BGM音量-10%',
      buttonWidth,
      buttonHeight,
      () => {
        const currentVolume = audioManager.getBGMVolume()
        audioManager.setBGMVolume(Math.max(0, currentVolume - 0.1))
        this.displayCurrentVolume()
      },
      {
        backgroundColor: 0x607D8B,
        hoverColor: 0x455A64,
      },
    )

    this.createButton(
      this.gameWidth / 2,
      volumeStartY + gapY * 2,
      'SFX音量+10%',
      buttonWidth,
      buttonHeight,
      () => {
        const currentVolume = audioManager.getSFXVolume()
        audioManager.setSFXVolume(Math.min(1, currentVolume + 0.1))
        this.displayCurrentVolume()
      },
      {
        backgroundColor: 0x607D8B,
        hoverColor: 0x455A64,
      },
    )

    this.createButton(
      this.gameWidth / 2,
      volumeStartY + gapY * 3,
      'SFX音量-10%',
      buttonWidth,
      buttonHeight,
      () => {
        const currentVolume = audioManager.getSFXVolume()
        audioManager.setSFXVolume(Math.max(0, currentVolume - 0.1))
        this.displayCurrentVolume()
      },
      {
        backgroundColor: 0x607D8B,
        hoverColor: 0x455A64,
      },
    )

    this.createButton(
      this.gameWidth / 2,
      volumeStartY + gapY * 4,
      '重置音量',
      buttonWidth,
      buttonHeight,
      () => {
        audioManager.resetToDefaults()
        this.displayCurrentVolume()
      },
      {
        backgroundColor: 0xFF5722,
        hoverColor: 0xE64A19,
      },
    )

    // 返回按钮
    this.createButton(
      this.gameWidth / 2,
      this.gameHeight - this.getY(100),
      '返回主菜单',
      buttonWidth,
      buttonHeight,
      () => {
        audioManager.stopBGM()
        this.goToScene('MenuScene')
      },
      {
        backgroundColor: 0x607D8B,
        hoverColor: 0x455A64,
      },
    )
  }

  /**
   * 显示当前音量
   */
  private displayCurrentVolume(): void {
    const bgmVolume = audioManager.getBGMVolume()
    const sfxVolume = audioManager.getSFXVolume()

    // 清除旧的音量显示
    const oldText = this.children.getByName('volumeDisplay')
    if (oldText) {
      oldText.destroy()
    }

    // 创建新的音量显示
    const volumeText = this.createText(
      this.gameWidth / 2,
      this.getY(120),
      `BGM: ${(bgmVolume * 100).toFixed(0)}% | SFX: ${(sfxVolume * 100).toFixed(0)}%`,
      {
        fontSize: '24px',
        color: '#00ff00',
        fontStyle: 'bold',
      },
    )
    volumeText.setOrigin(0.5)
    volumeText.setName('volumeDisplay')
  }
}

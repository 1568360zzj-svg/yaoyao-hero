/**
 * 战斗UI控制器
 * 负责战斗场景中的UI创建和管理（日志面板、设置面板、计时器、速度按钮等）
 */
import { audioManager } from '@managers/AudioManager'
import BaseScene from './BaseScene'
import { logger } from '@utils/Logger'

export class BattleUIController {
  private scene: BaseScene

  // 战斗日志UI
  battleLogPanel: Phaser.GameObjects.Container | null = null
  battleLogTexts: Phaser.GameObjects.Text[] = []
  battleLogContainer: Phaser.GameObjects.Container | null = null
  battleLogScrollMask: Phaser.GameObjects.Graphics | null = null
  isBattleLogExpanded: boolean = false

  // 设置面板UI
  settingsPanel: Phaser.GameObjects.Container | null = null
  settingsPanelVisible: boolean = false

  // 计时器UI
  timerText: Phaser.GameObjects.Text | null = null
  timerEnabled: boolean = true
  timerInterval: number = 0

  // 速度
  timeScale: number = 1.0
  speedButton: Phaser.GameObjects.Container | null = null
  settingsButton: Phaser.GameObjects.Container | null = null
  battleLogButton: Phaser.GameObjects.Container | null = null

  constructor(scene: BaseScene) {
    this.scene = scene
  }

  /**
   * 创建战斗日志UI
   */
  createBattleLogUI(): void {
    const scene = this.scene
    const panelWidth = scene.getX(600)
    const panelHeight = scene.getY(300)
    const panelX = scene.gameWidth / 2
    const panelY = scene.gameHeight - scene.getY(450)

    this.battleLogPanel = scene.add.container(panelX, panelY)
    this.battleLogPanel.setDepth(100)

    const panelBg = scene.add.graphics()
    panelBg.fillStyle(0x1a1a2e, 0.95)
    panelBg.fillRoundedRect(-panelWidth / 2, -panelHeight / 2, panelWidth, panelHeight, 12)
    panelBg.lineStyle(2, 0x4a4a8e, 1)
    panelBg.strokeRoundedRect(-panelWidth / 2, -panelHeight / 2, panelWidth, panelHeight, 12)

    const headerHeight = scene.getY(50)
    const headerBg = scene.add.graphics()
    headerBg.fillStyle(0x2a2a4e, 1)
    headerBg.fillRoundedRect(-panelWidth / 2, -panelHeight / 2, panelWidth, headerHeight, { tl: 12, tr: 12, bl: 0, br: 0 })

    const titleText = scene.createText(-panelWidth / 2 + scene.getX(20), -panelHeight / 2 + headerHeight / 2, '战斗日志', {
      fontSize: '20px',
      color: '#ffffff',
      fontStyle: 'bold',
    })
    titleText.setOrigin(0, 0.5)

    const toggleButton = scene.createButton(
      panelWidth / 2 - scene.getX(60),
      -panelHeight / 2 + headerHeight / 2,
      '▼',
      scene.getX(80),
      scene.getY(40),
      () => { this.toggleBattleLog() },
      { backgroundColor: 0x4a90e2, hoverColor: 0x357abd, fontSize: '18px' },
    )

    this.battleLogContainer = scene.add.container(0, headerHeight / 2 - scene.getY(20))

    this.battleLogScrollMask = scene.add.graphics()
    this.battleLogScrollMask.fillStyle(0xffffff, 1)
    this.battleLogScrollMask.fillRect(-panelWidth / 2 + scene.getX(10), -panelHeight / 2 + headerHeight + scene.getY(10), panelWidth - scene.getX(20), panelHeight - headerHeight - scene.getY(20))

    this.battleLogContainer.setMask(new Phaser.Display.Masks.GeometryMask(scene, this.battleLogScrollMask))

    this.battleLogPanel.add([panelBg, headerBg, titleText, toggleButton, this.battleLogContainer])

    this.battleLogPanel.setVisible(false)
    this.isBattleLogExpanded = false
  }

  /**
   * 切换战斗日志显示
   */
  toggleBattleLog(): void {
    if (!this.battleLogPanel) return

    this.isBattleLogExpanded = !this.isBattleLogExpanded

    if (this.isBattleLogExpanded) {
      this.battleLogPanel.setVisible(true)
      audioManager.playSFX('PANEL_OPEN')
    } else {
      this.battleLogPanel.setVisible(false)
      audioManager.playSFX('PANEL_CLOSE')
    }
  }

  /**
   * 添加战斗日志条目
   */
  addBattleLogEntry(entry: any): void {
    if (!this.battleLogContainer || !this.battleLogPanel || !this.isBattleLogExpanded) return

    const scene = this.scene
    const panelWidth = scene.getX(600)
    const maxLogs = 8

    const categoryColor = this.getCategoryColor(entry.category)
    const logText = scene.createText(
      -panelWidth / 2 + scene.getX(20),
      0,
      `[${entry.category}] ${entry.message}`,
      { fontSize: '16px', color: categoryColor },
    )
    logText.setOrigin(0, 0.5)

    this.battleLogTexts.push(logText)
    this.battleLogContainer.add(logText)

    while (this.battleLogTexts.length > maxLogs) {
      const oldText = this.battleLogTexts.shift()
      if (oldText) oldText.destroy()
    }

    this.rearrangeBattleLogs()
  }

  /**
   * 重新排列战斗日志
   */
  private rearrangeBattleLogs(): void {
    const logHeight = this.scene.getY(30)
    this.battleLogTexts.forEach((text, index) => {
      text.setY(-index * logHeight)
    })
  }

  /**
   * 获取日志分类颜色
   */
  private getCategoryColor(category: string): string {
    const colors: { [key: string]: string } = {
      DICE: '#FFD700',
      DAMAGE: '#FF6B6B',
      HEAL: '#4ECDC4',
      ENEMY: '#FF9800',
      PLAYER: '#4CAF50',
      SYSTEM: '#9E9E9E',
    }
    return colors[category] || '#ffffff'
  }

  /**
   * 创建设置面板UI
   */
  createSettingsPanelUI(): void {
    const scene = this.scene
    const panelWidth = scene.getX(500)
    const panelHeight = scene.getY(700)
    const panelX = scene.gameWidth / 2
    const panelY = scene.gameHeight / 2

    this.settingsPanel = scene.add.container(panelX, panelY)
    this.settingsPanel.setDepth(200)

    const panelBg = scene.add.graphics()
    panelBg.fillStyle(0x1a1a2e, 0.98)
    panelBg.fillRoundedRect(-panelWidth / 2, -panelHeight / 2, panelWidth, panelHeight, 16)
    panelBg.lineStyle(3, 0x4a4a8e, 1)
    panelBg.strokeRoundedRect(-panelWidth / 2, -panelHeight / 2, panelWidth, panelHeight, 16)

    const headerHeight = scene.getY(60)
    const headerBg = scene.add.graphics()
    headerBg.fillStyle(0x2a2a4e, 1)
    headerBg.fillRoundedRect(-panelWidth / 2, -panelHeight / 2, panelWidth, headerHeight, { tl: 16, tr: 16, bl: 0, br: 0 })

    const titleText = scene.createText(0, -panelHeight / 2 + headerHeight / 2, '设置', {
      fontSize: '28px',
      color: '#ffffff',
      fontStyle: 'bold',
    })
    titleText.setOrigin(0.5)

    const closeButton = scene.createButton(
      panelWidth / 2 - scene.getX(50),
      -panelHeight / 2 + headerHeight / 2,
      '✕',
      scene.getX(60),
      scene.getY(40),
      () => { this.toggleSettingsPanel() },
      { backgroundColor: 0xFF6B6B, hoverColor: 0xE55A5A, fontSize: '24px' },
    )

    this.createVolumeSlider(
      0,
      -panelHeight / 2 + headerHeight + scene.getY(100),
      panelWidth - scene.getX(80),
      'BGM音量',
      audioManager.getBGMVolume(),
      (value: number) => { audioManager.setBGMVolume(value) },
    )

    this.createVolumeSlider(
      0,
      -panelHeight / 2 + headerHeight + scene.getY(200),
      panelWidth - scene.getX(80),
      'SFX音量',
      audioManager.getSFXVolume(),
      (value: number) => { audioManager.setSFXVolume(value) },
    )

    this.createToggle(
      0,
      -panelHeight / 2 + headerHeight + scene.getY(300),
      panelWidth - scene.getX(80),
      '显示计时器',
      this.timerEnabled,
      (enabled: boolean) => {
        this.timerEnabled = enabled
        if (this.timerText) this.timerText.setVisible(enabled)
      },
    )

    this.createToggle(
      0,
      -panelHeight / 2 + headerHeight + scene.getY(400),
      panelWidth - scene.getX(80),
      '2倍速动画',
      this.timeScale === 2.0,
      (enabled: boolean) => {
        this.timeScale = enabled ? 2.0 : 1.0
        this.updateSpeedButton()
      },
    )

    this.createLanguageSelector(
      0,
      -panelHeight / 2 + headerHeight + scene.getY(500),
      panelWidth - scene.getX(80),
      '语言',
      'zh_CN',
      (language: string) => {
        logger.log('Language changed to:', language)
      },
    )

    this.settingsPanel.add([panelBg, headerBg, titleText, closeButton])

    this.settingsPanel.setVisible(false)
    this.settingsPanelVisible = false
  }

  /**
   * 切换设置面板显示
   */
  toggleSettingsPanel(): void {
    if (!this.settingsPanel) return

    this.settingsPanelVisible = !this.settingsPanelVisible

    if (this.settingsPanelVisible) {
      this.settingsPanel.setVisible(true)
      audioManager.playSFX('PANEL_OPEN')
    } else {
      this.settingsPanel.setVisible(false)
      audioManager.playSFX('PANEL_CLOSE')
    }
  }

  /**
   * 创建音量滑块
   */
  private createVolumeSlider(
    x: number,
    y: number,
    width: number,
    label: string,
    initialValue: number,
    onChange: (value: number) => void,
  ): void {
    const scene = this.scene
    const sliderHeight = scene.getY(40)
    const trackHeight = scene.getY(8)
    const knobSize = scene.getY(30)

    const labelText = scene.createText(x - width / 2, y - sliderHeight / 2, label, {
      fontSize: '18px',
      color: '#ffffff',
    })
    labelText.setOrigin(0, 0.5)

    const track = scene.add.graphics()
    track.fillStyle(0x333333, 1)
    track.fillRect(-width / 2, -trackHeight / 2, width, trackHeight)

    const fill = scene.add.graphics()
    fill.fillStyle(0x4a90e2, 1)
    fill.fillRect(-width / 2, -trackHeight / 2, width * initialValue, trackHeight)

    const knobX = -width / 2 + width * initialValue
    const knob = scene.add.graphics()
    knob.fillStyle(0x4a90e2, 1)
    knob.fillCircle(knobX, 0, knobSize / 2)
    knob.lineStyle(2, 0xffffff, 1)
    knob.strokeCircle(knobX, 0, knobSize / 2)

    const container = scene.add.container(x, y, [labelText, track, fill, knob])
    container.setSize(width, sliderHeight)
    container.setInteractive(
      new Phaser.Geom.Rectangle(-width / 2, -sliderHeight / 2, width, sliderHeight),
      Phaser.Geom.Rectangle.Contains,
    )
    if (container.input) {
      container.input.cursor = 'pointer'
    }

    let isDragging = false

    container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      isDragging = true
      this.updateSlider(pointer, container, fill, knob, width, onChange)
    })

    container.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (isDragging) this.updateSlider(pointer, container, fill, knob, width, onChange)
    })

    container.on('pointerup', () => { isDragging = false })
    container.on('pointerupoutside', () => { isDragging = false })

    if (this.settingsPanel) this.settingsPanel.add(container)
  }

  /**
   * 更新滑块位置
   */
  private updateSlider(
    pointer: Phaser.Input.Pointer,
    container: Phaser.GameObjects.Container,
    fill: Phaser.GameObjects.Graphics,
    knob: Phaser.GameObjects.Graphics,
    width: number,
    onChange: (value: number) => void,
  ): void {
    const scene = this.scene
    const localX = pointer.x - container.x
    const clampedX = Math.max(-width / 2, Math.min(width / 2, localX))
    const value = (clampedX + width / 2) / width

    fill.clear()
    fill.fillStyle(0x4a90e2, 1)
    fill.fillRect(-width / 2, -scene.getY(8) / 2, width * value, scene.getY(8))

    knob.clear()
    knob.fillStyle(0x4a90e2, 1)
    knob.fillCircle(clampedX, 0, scene.getY(30) / 2)
    knob.lineStyle(2, 0xffffff, 1)
    knob.strokeCircle(clampedX, 0, scene.getY(30) / 2)

    onChange(value)
  }

  /**
   * 创建开关
   */
  private createToggle(
    x: number,
    y: number,
    width: number,
    label: string,
    initialValue: boolean,
    onChange: (enabled: boolean) => void,
  ): void {
    const scene = this.scene
    const toggleHeight = scene.getY(40)
    const toggleWidth = scene.getY(80)
    const knobSize = scene.getY(30)

    const labelText = scene.createText(x - width / 2, y, label, {
      fontSize: '18px',
      color: '#ffffff',
    })
    labelText.setOrigin(0, 0.5)

    const toggleBg = scene.add.graphics()
    toggleBg.fillStyle(initialValue ? 0x4CAF50 : 0x666666, 1)
    toggleBg.fillRoundedRect(-toggleWidth / 2, -toggleHeight / 2, toggleWidth, toggleHeight, toggleHeight / 2)

    const knobX = initialValue ? toggleWidth / 2 - knobSize / 2 - scene.getY(5) : -toggleWidth / 2 + knobSize / 2 + scene.getY(5)
    const toggleKnob = scene.add.graphics()
    toggleKnob.fillStyle(0xffffff, 1)
    toggleKnob.fillCircle(knobX, 0, knobSize / 2)

    const container = scene.add.container(x, y, [labelText, toggleBg, toggleKnob])
    container.setSize(width, toggleHeight)
    container.setInteractive(
      new Phaser.Geom.Rectangle(-width / 2, -toggleHeight / 2, width, toggleHeight),
      Phaser.Geom.Rectangle.Contains,
    )
    if (container.input) {
      container.input.cursor = 'pointer'
    }

    container.on('pointerdown', () => {
      const newState = !initialValue
      onChange(newState)

      toggleBg.clear()
      toggleBg.fillStyle(newState ? 0x4CAF50 : 0x666666, 1)
      toggleBg.fillRoundedRect(-toggleWidth / 2, -toggleHeight / 2, toggleWidth, toggleHeight, toggleHeight / 2)

      const newKnobX = newState ? toggleWidth / 2 - knobSize / 2 - scene.getY(5) : -toggleWidth / 2 + knobSize / 2 + scene.getY(5)
      toggleKnob.clear()
      toggleKnob.fillStyle(0xffffff, 1)
      toggleKnob.fillCircle(newKnobX, 0, knobSize / 2)

      initialValue = newState

      audioManager.playSFX('TOGGLE_ON')
    })

    if (this.settingsPanel) this.settingsPanel.add(container)
  }

  /**
   * 创建计时器UI
   */
  createTimerUI(): void {
    const scene = this.scene
    const timerX = scene.gameWidth - scene.getX(80)
    const timerY = scene.getY(120)

    const timerBg = scene.add.graphics()
    timerBg.fillStyle(0x2a2a4e, 0.9)
    timerBg.fillRoundedRect(-scene.getX(60), -scene.getY(25), scene.getX(120), scene.getY(50), 8)
    timerBg.lineStyle(2, 0x4a4a8e, 1)
    timerBg.strokeRoundedRect(-scene.getX(60), -scene.getY(25), scene.getX(120), scene.getY(50), 8)

    this.timerText = scene.createText(0, 0, '00:00', {
      fontSize: '24px',
      color: '#ffffff',
      fontStyle: 'bold',
    })
    this.timerText.setOrigin(0.5)

    const container = scene.add.container(timerX, timerY, [timerBg, this.timerText])
    container.setDepth(50)

    this.startTimer()
  }

  /**
   * 启动计时器
   */
  private startTimer(): void {
    if (this.timerInterval > 0) clearInterval(this.timerInterval)

    let seconds = 0

    this.timerInterval = window.setInterval(() => {
      if (!this.timerEnabled) return

      seconds++
      const minutes = Math.floor(seconds / 60)
      const secs = seconds % 60

      if (this.timerText) {
        const timeString = `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
        this.timerText.setText(timeString)

        if (minutes >= 5) {
          this.timerText.setColor('#FF6B6B')
        } else if (minutes >= 3) {
          this.timerText.setColor('#FF9800')
        } else {
          this.timerText.setColor('#ffffff')
        }
      }

      if (secs === 0 && minutes > 0) {
        audioManager.playSFX('BUTTON_CLICK')
      }
    }, 1000)
  }

  /**
   * 创建动画加速按钮
   */
  createSpeedButton(): void {
    const scene = this.scene
    const buttonSize = scene.getY(60)
    const buttonX = scene.gameWidth - scene.getX(80)
    const buttonY = scene.gameHeight - scene.getY(80)

    this.speedButton = scene.createButton(
      buttonX,
      buttonY,
      '1x',
      buttonSize,
      buttonSize,
      () => { this.toggleSpeed() },
      { backgroundColor: 0x9E9E9E, hoverColor: 0x757575, fontSize: '20px', borderRadius: 8 },
    )

    this.settingsButton = scene.createButton(
      buttonX - scene.getY(80),
      buttonY,
      '⚙',
      buttonSize,
      buttonSize,
      () => { this.toggleSettingsPanel() },
      { backgroundColor: 0x607D8B, hoverColor: 0x455A64, fontSize: '24px', borderRadius: 8 },
    )

    this.battleLogButton = scene.createButton(
      buttonX - scene.getY(160),
      buttonY,
      '📜',
      buttonSize,
      buttonSize,
      () => { this.toggleBattleLog() },
      { backgroundColor: 0x795548, hoverColor: 0x5D4037, fontSize: '24px', borderRadius: 8 },
    )
  }

  /**
   * 切换动画速度
   */
  private toggleSpeed(): void {
    if (this.timeScale === 1.0) {
      this.timeScale = 2.0
    } else if (this.timeScale === 2.0) {
      this.timeScale = 1.0
    }

    this.updateSpeedButton()
    audioManager.playSFX('BUTTON_CLICK')
  }

  /**
   * 更新加速按钮
   */
  updateSpeedButton(): void {
    if (!this.speedButton) return

    const buttonText = this.speedButton.getAt(1) as Phaser.GameObjects.Text
    if (buttonText) buttonText.setText(`${this.timeScale}x`)

    const buttonBg = this.speedButton.getAt(0) as Phaser.GameObjects.Graphics
    if (buttonBg) {
      const scene = this.scene
      buttonBg.clear()
      buttonBg.fillStyle(this.timeScale === 2.0 ? 0xFF9800 : 0x9E9E9E, 1)
      buttonBg.fillRoundedRect(-scene.getY(30), -scene.getY(30), scene.getY(60), scene.getY(60), 8)
    }
  }

  /**
   * 创建语言选择器
   */
  private createLanguageSelector(
    x: number,
    y: number,
    width: number,
    label: string,
    initialValue: string,
    onChange: (language: string) => void,
  ): void {
    const scene = this.scene
    const selectorHeight = scene.getY(50)
    const languages = [
      { code: 'zh_CN', name: '简体中文' },
      { code: 'en_US', name: 'English' },
      { code: 'ja_JP', name: '日本語' },
    ]

    const labelText = scene.createText(x - width / 2, y - selectorHeight / 2, label, {
      fontSize: '18px',
      color: '#ffffff',
    })
    labelText.setOrigin(0, 0.5)

    const currentLanguage = languages.find(lang => lang.code === initialValue)
    const languageText = scene.createText(x + width / 2 - scene.getX(20), y, currentLanguage?.name || initialValue, {
      fontSize: '18px',
      color: '#4a90e2',
    })
    languageText.setOrigin(1, 0.5)

    const arrowText = scene.createText(x + width / 2 - scene.getX(5), y, '▼', {
      fontSize: '14px',
      color: '#ffffff',
    })
    arrowText.setOrigin(0, 0.5)

    const container = scene.add.container(x, y, [labelText, languageText, arrowText])
    container.setSize(width, selectorHeight)
    container.setInteractive(
      new Phaser.Geom.Rectangle(-width / 2, -selectorHeight / 2, width, selectorHeight),
      Phaser.Geom.Rectangle.Contains,
    )
    if (container.input) {
      container.input.cursor = 'pointer'
    }

    let currentIndex = languages.findIndex(lang => lang.code === initialValue)

    container.on('pointerdown', () => {
      currentIndex = (currentIndex + 1) % languages.length
      const selectedLanguage = languages[currentIndex]
      languageText.setText(selectedLanguage.name)
      onChange(selectedLanguage.code)
      audioManager.playSFX('BUTTON_CLICK')
    })

    if (this.settingsPanel) this.settingsPanel.add(container)
  }

  /**
   * 清理资源
   */
  destroy(): void {
    if (this.timerInterval > 0) {
      clearInterval(this.timerInterval)
      this.timerInterval = 0
    }

    if (this.settingsPanel) {
      this.settingsPanel.destroy()
      this.settingsPanel = null
    }

    if (this.battleLogPanel) {
      this.battleLogPanel.destroy()
      this.battleLogPanel = null
    }
  }
}

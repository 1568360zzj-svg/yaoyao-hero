/**
 * 设置场景
 * 音量/计时器/加速/语言设置
 */
import BaseScene from './BaseScene'
import { SceneType } from '@/types/SceneType'
import { dataManager } from '@utils/DataManager'
import { eventManager } from '@managers/EventManager'
import { EventType } from '@/types/EventType'
import { languageManager, LanguageCode } from '@managers/LanguageManager'
import { t } from '@managers/LanguageManager'
import { logger } from '@utils/Logger'

export default class SettingsScene extends BaseScene {
  private bgmVolume: number = 0.5
  private sfxVolume: number = 0.7
  private timerEnabled: boolean = true
  private speed2xEnabled: boolean = false
  private language: LanguageCode = 'zh_CN'

  constructor() {
    super('SettingsScene')
  }

  create() {
    super.create()

    // 从DataManager加载设置数据
    this.loadSettings()

    // 创建背景
    this.createBackground()

    // 创建顶部栏
    this.createTopBar()

    // 创建设置选项
    this.createSettingsOptions()

    // 创建底部按钮
    this.createBottomButtons()

    logger.log('SettingsScene created successfully')
  }

  /**
   * 创建背景
   */
  private createBackground(): void {
    this.add.rectangle(
      this.gameWidth / 2,
      this.gameHeight / 2,
      this.gameWidth,
      this.gameHeight,
      0x1a1a2e,
    )
  }

  /**
   * 创建顶部栏
   */
  private createTopBar(): void {
    // 返回按钮
    const backButton = this.createButton(
      this.getX(80),
      this.getY(60),
      t('common.back'),
      this.getX(120),
      this.getY(60),
      () => {
        this.goToScene(SceneType.MENU)
      },
      {
        backgroundColor: 0x607D8B,
        hoverColor: 0x455A64,
        fontSize: '24px',
      },
    )

    // 标题
    const titleText = this.createText(this.gameWidth / 2, this.getY(60), t('settings.title'), {
      fontSize: '32px',
      color: '#ffffff',
      fontStyle: 'bold',
    })
    titleText.setOrigin(0.5)
  }

  /**
   * 创建设置选项
   */
  private createSettingsOptions(): void {
    const startY = this.getY(180)
    const gapY = this.getY(120)

    // BGM音量设置
    this.createVolumeSetting(this.getX(150), startY, t('settings.bgm_volume'), this.bgmVolume, (value) => {
      const oldValue = this.bgmVolume
      this.bgmVolume = value
      this.saveSettings()

      // 触发音频设置改变事件
      eventManager.emit(EventType.AUDIO_SETTINGS_CHANGED, {
        type: 'bgm',
        oldValue,
        newValue: value,
      })

      // 触发设置改变事件
      eventManager.emit(EventType.SETTINGS_CHANGED, {
        type: 'bgmVolume',
        oldValue,
        newValue: value,
      })
    })

    // 音效音量设置
    this.createVolumeSetting(this.getX(150), startY + gapY, t('settings.sfx_volume'), this.sfxVolume, (value) => {
      const oldValue = this.sfxVolume
      this.sfxVolume = value
      this.saveSettings()

      // 触发音频设置改变事件
      eventManager.emit(EventType.AUDIO_SETTINGS_CHANGED, {
        type: 'sfx',
        oldValue,
        newValue: value,
      })

      // 触发设置改变事件
      eventManager.emit(EventType.SETTINGS_CHANGED, {
        type: 'sfxVolume',
        oldValue,
        newValue: value,
      })
    })

    // 决策计时器设置
    this.createToggleSetting(
      this.getX(150),
      startY + gapY * 2,
      t('settings.timer'),
      this.timerEnabled,
      (enabled) => {
        const oldValue = this.timerEnabled
        this.timerEnabled = enabled
        this.saveSettings()

        // 触发游戏设置改变事件
        eventManager.emit(EventType.GAME_SETTINGS_CHANGED, {
          type: 'timerEnabled',
          oldValue,
          newValue: enabled,
        })

        // 触发设置改变事件
        eventManager.emit(EventType.SETTINGS_CHANGED, {
          type: 'timerEnabled',
          oldValue,
          newValue: enabled,
        })
      },
    )

    // 永久2倍速设置
    this.createToggleSetting(
      this.getX(150),
      startY + gapY * 3,
      t('settings.speed_2x'),
      this.speed2xEnabled,
      (enabled) => {
        const oldValue = this.speed2xEnabled
        this.speed2xEnabled = enabled
        this.saveSettings()

        // 触发游戏设置改变事件
        eventManager.emit(EventType.GAME_SETTINGS_CHANGED, {
          type: 'speed2xEnabled',
          oldValue,
          newValue: enabled,
        })

        // 触发设置改变事件
        eventManager.emit(EventType.SETTINGS_CHANGED, {
          type: 'speed2xEnabled',
          oldValue,
          newValue: enabled,
        })
      },
    )

    // 语言设置
    this.createLanguageSetting(this.getX(150), startY + gapY * 4, t('settings.language'), this.language, (lang) => {
      const oldValue = this.language
      this.language = lang
      this.saveSettings()

      // 更新语言管理器
      languageManager.setLanguage(lang)

      // 触发设置改变事件
      eventManager.emit(EventType.SETTINGS_CHANGED, {
        type: 'language',
        oldValue,
        newValue: lang,
      })
    })
  }

  /**
   * 创建音量设置
   */
  private createVolumeSetting(
    x: number,
    y: number,
    label: string,
    value: number,
    onChange: (value: number) => void,
  ): void {
    // 标签
    const labelText = this.createText(x, y, label, {
      fontSize: '24px',
      color: '#ffffff',
    })
    labelText.setOrigin(0, 0.5)

    // 音量滑块
    const sliderWidth = this.getX(400)
    const sliderHeight = this.getY(20)
    const sliderX = this.gameWidth - this.getX(150) - sliderWidth
    const sliderY = y

    // 滑块背景
    const sliderBg = this.add.graphics()
    sliderBg.fillStyle(0x333333, 1)
    sliderBg.fillRoundedRect(0, -sliderHeight / 2, sliderWidth, sliderHeight, 10)

    // 滑块填充
    const sliderFill = this.add.graphics()
    sliderFill.fillStyle(0x4CAF50, 1)
    sliderFill.fillRoundedRect(0, -sliderHeight / 2, sliderWidth * value, sliderHeight, 10)

    // 滑块手柄
    const handleWidth = this.getX(40)
    const handle = this.add.rectangle(sliderWidth * value, 0, handleWidth, sliderHeight + 20, 0xffffff)
    handle.setInteractive({ useHandCursor: true })

    const container = this.add.container(sliderX, sliderY, [sliderBg, sliderFill, handle])

    // 滑块交互
    handle.on('pointerdown', () => {
      handle.on('pointermove', (pointer: Phaser.Input.Pointer) => {
        const localX = pointer.x - container.x
        const newValue = Math.max(0, Math.min(1, localX / sliderWidth))

        // 更新填充
        sliderFill.clear()
        sliderFill.fillStyle(0x4CAF50, 1)
        sliderFill.fillRoundedRect(0, -sliderHeight / 2, sliderWidth * newValue, sliderHeight, 10)

        // 更新手柄位置
        handle.x = sliderWidth * newValue

        // 触发回调
        onChange(newValue)
      })

      handle.on('pointerup', () => {
        handle.off('pointermove')
      })
    })

    // 音量值显示
    const valueText = this.createText(sliderX + sliderWidth + this.getX(30), sliderY, `${Math.round(value * 100)}%`, {
      fontSize: '20px',
      color: '#ffffff',
    })
    valueText.setOrigin(0, 0.5)

    // 更新音量值显示
    ;(container as any).updateValueText = (newValue: number) => {
      valueText.setText(`${Math.round(newValue * 100)}%`)
    }
  }

  /**
   * 创建开关设置
   */
  private createToggleSetting(
    x: number,
    y: number,
    label: string,
    enabled: boolean,
    onChange: (enabled: boolean) => void,
  ): void {
    // 标签
    const labelText = this.createText(x, y, label, {
      fontSize: '24px',
      color: '#ffffff',
    })
    labelText.setOrigin(0, 0.5)

    // 开关
    const toggleWidth = this.getX(80)
    const toggleHeight = this.getY(40)
    const toggleX = this.gameWidth - this.getX(150) - toggleWidth
    const toggleY = y

    const toggleBg = this.add.graphics()
    const toggleColor = enabled ? 0x4CAF50 : 0x666666
    toggleBg.fillStyle(toggleColor, 1)
    toggleBg.fillRoundedRect(-toggleWidth / 2, -toggleHeight / 2, toggleWidth, toggleHeight, 20)

    const toggleHandle = this.add.circle(enabled ? toggleWidth / 4 : -toggleWidth / 4, 0, toggleHeight / 2 - 4, 0xffffff)

    const container = this.add.container(toggleX, toggleY, [toggleBg, toggleHandle])
    this.enableContainerInteraction(container, toggleWidth, toggleHeight)

    // 开关交互
    container.on('pointerdown', () => {
      const newEnabled = !enabled

      // 更新开关颜色
      toggleBg.clear()
      const newColor = newEnabled ? 0x4CAF50 : 0x666666
      toggleBg.fillStyle(newColor, 1)
      toggleBg.fillRoundedRect(-toggleWidth / 2, -toggleHeight / 2, toggleWidth, toggleHeight, 20)

      // 更新手柄位置
      toggleHandle.x = newEnabled ? toggleWidth / 4 : -toggleWidth / 4

      // 触发回调
      onChange(newEnabled)
    })
  }

  /**
   * 创建语言设置
   */
  private createLanguageSetting(
    x: number,
    y: number,
    label: string,
    currentLang: string,
    onChange: (lang: string) => void,
  ): void {
    // 标签
    const labelText = this.createText(x, y, label, {
      fontSize: '24px',
      color: '#ffffff',
    })
    labelText.setOrigin(0, 0.5)

    // 语言选项
    const languages = [
      { code: 'zh_CN', name: '简体中文' },
      { code: 'en_US', name: 'English' },
      { code: 'ja_JP', name: '日本語' },
    ]

    const buttonWidth = this.getX(120)
    const buttonHeight = this.getY(50)
    const gap = this.getX(20)
    const totalWidth = languages.length * buttonWidth + (languages.length - 1) * gap
    const startX = this.gameWidth - this.getX(150) - totalWidth + buttonWidth / 2

    languages.forEach((lang, index) => {
      const buttonX = startX + index * (buttonWidth + gap)
      const isActive = lang.code === currentLang

      const button = this.createButton(
        buttonX,
        y,
        lang.name,
        buttonWidth,
        buttonHeight,
        () => {
          onChange(lang.code)
          this.createLanguageSetting(x, y, label, lang.code, onChange)
        },
        {
          backgroundColor: isActive ? 0x4CAF50 : 0x3a3a5e,
          hoverColor: isActive ? 0x388E3C : 0x4a4a8e,
          fontSize: '18px',
        },
      )
    })
  }

  /**
   * 创建底部按钮
   */
  private createBottomButtons(): void {
    const buttonWidth = this.getX(200)
    const buttonHeight = this.getY(80)
    const gap = this.getX(40)
    const startY = this.gameHeight - this.getY(150)

    // 重置进度按钮
    const resetButton = this.createButton(
      this.gameWidth / 2 - gap / 2,
      startY,
      t('settings.reset'),
      buttonWidth,
      buttonHeight,
      () => {
        this.confirmResetProgress()
      },
      {
        backgroundColor: 0xF44336,
        hoverColor: 0xD32F2F,
      },
    )
  }

  /**
   * 确认重置进度
   */
  private confirmResetProgress(): void {
    // 创建确认弹窗
    const modalWidth = this.getX(400)
    const modalHeight = this.getY(250)
    const modalX = this.gameWidth / 2
    const modalY = this.gameHeight / 2

    // 半透明遮罩
    const overlay = this.add.rectangle(
      this.gameWidth / 2,
      this.gameHeight / 2,
      this.gameWidth,
      this.gameHeight,
      0x000000,
      0.7,
    )
    overlay.setInteractive()

    // 弹窗背景
    const modalBg = this.createPanel(modalX, modalY, modalWidth, modalHeight, {
      backgroundColor: 0x2a2a4e,
      borderColor: 0x4a4a8e,
      borderRadius: 12,
    })

    // 确认文本
    const confirmText = this.createText(modalX, modalY - this.getY(50), t('settings.reset_confirm'), {
      fontSize: '24px',
      color: '#ffffff',
      fontStyle: 'bold',
    })
    confirmText.setOrigin(0.5)

    const warningText = this.createText(modalX, modalY, '此操作不可恢复！', {
      fontSize: '18px',
      color: '#FF5722',
    })
    warningText.setOrigin(0.5)

    // 确认按钮
    const confirmButton = this.createButton(
      modalX - this.getX(70),
      modalY + this.getY(70),
      t('common.confirm'),
      this.getX(120),
      this.getY(50),
      () => {
        this.resetProgress()
        overlay.destroy()
        modalBg.destroy()
        confirmText.destroy()
        warningText.destroy()
        confirmButton.destroy()
        cancelButton.destroy()
      },
      {
        backgroundColor: 0xF44336,
        hoverColor: 0xD32F2F,
      },
    )

    // 取消按钮
    const cancelButton = this.createButton(
      modalX + this.getX(70),
      modalY + this.getY(70),
      t('common.cancel'),
      this.getX(120),
      this.getY(50),
      () => {
        overlay.destroy()
        modalBg.destroy()
        confirmText.destroy()
        warningText.destroy()
        confirmButton.destroy()
        cancelButton.destroy()
      },
      {
        backgroundColor: 0x607D8B,
        hoverColor: 0x455A64,
      },
    )
  }

  /**
   * 重置进度
   */
  private resetProgress(): void {
    logger.log('Resetting all progress...')

    dataManager.resetToDefaults()
    this.scene.start('BootScene')
  }

  /**
   * 保存设置
   */
  private saveSettings(): void {
    const settings = {
      bgmVolume: this.bgmVolume,
      sfxVolume: this.sfxVolume,
      timerEnabled: this.timerEnabled,
      speed2xEnabled: this.speed2xEnabled,
      language: this.language,
    }

    dataManager.updateSettingsData(settings)
    logger.log('Settings saved:', settings)
  }

  /**
   * 加载设置
   */
  private loadSettings(): void {
    const settings = dataManager.getSettingsData()
    this.bgmVolume = settings.bgmVolume
    this.sfxVolume = settings.sfxVolume
    this.timerEnabled = settings.timerEnabled
    this.speed2xEnabled = settings.speed2xEnabled
    this.language = settings.language

    logger.log('Settings loaded:', settings)
  }

  /**
   * 场景关闭时清理资源
   */
  shutdown(): void {
    logger.log('[SettingsScene] Shutting down...')

    // 清理所有弹窗（如果有）
    // SettingsScene的弹窗是临时创建的，通常在关闭时已经销毁
    // 这里可以添加额外的清理逻辑

    logger.log('[SettingsScene] Shutdown complete')
  }
}

/**
 * 音频管理器（单例模式）
 * 管理BGM和SFX的播放、音量控制和持久化
 */
import Phaser from 'phaser'
import { BGM_CONFIG, SFX_CONFIG, AUDIO_DEFAULT_CONFIG, BGMKey, SFXKey } from '@config/audio.config'
import { AudioType } from '@types/AudioType'
import { logger } from '@utils/Logger'

/**
 * 音频设置接口
 */
interface AudioSettings {
  bgmVolume: number
  sfxVolume: number
}

/**
 * 音频管理器类
 */
export class AudioManager {
  private static instance: AudioManager

  private game: Phaser.Game | null = null
  private bgmSound: Phaser.Sound.BaseSound | null = null
  private sfxSounds: Map<string, Phaser.Sound.BaseSound> = new Map()
  private bgmVolume: number = AUDIO_DEFAULT_CONFIG.BGM_VOLUME
  private sfxVolume: number = AUDIO_DEFAULT_CONFIG.SFX_VOLUME
  private currentBGMKey: BGMKey | null = null
  private isBGMPlaying: boolean = false

  private constructor() {
    // 私有构造函数，确保单例
  }

  /**
   * 获取AudioManager单例实例
   */
  public static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager()
    }
    return AudioManager.instance
  }

  /**
   * 初始化AudioManager
   * @param game Phaser游戏实例
   */
  public init(game: Phaser.Game): void {
    this.game = game
    this.loadSettings()
    logger.log('AudioManager initialized with BGM volume:', this.bgmVolume, 'SFX volume:', this.sfxVolume)
  }

  /**
   * 加载音频设置
   */
  private loadSettings(): void {
    try {
      const savedSettings = localStorage.getItem('audioSettings')
      if (savedSettings) {
        const settings: AudioSettings = JSON.parse(savedSettings)
        this.bgmVolume = settings.bgmVolume
        this.sfxVolume = settings.sfxVolume
      }
    } catch (error) {
      logger.error('Failed to load audio settings:', error)
    }
  }

  /**
   * 保存音频设置
   */
  private saveSettings(): void {
    try {
      const settings: AudioSettings = {
        bgmVolume: this.bgmVolume,
        sfxVolume: this.sfxVolume,
      }
      localStorage.setItem('audioSettings', JSON.stringify(settings))
    } catch (error) {
      logger.error('Failed to save audio settings:', error)
    }
  }

  /**
   * 播放BGM
   * @param key BGM键名
   * @param fadeIn 是否淡入（默认false）
   * @param fadeInDuration 淡入时间（毫秒，默认500）
   */
  public playBGM(key: BGMKey, fadeIn: boolean = false, fadeInDuration: number = AUDIO_DEFAULT_CONFIG.BGM_FADE_DURATION): void {
    if (!this.game) {
      logger.error('AudioManager not initialized')
      return
    }

    // 如果已经在播放相同的BGM，不重复播放
    if (this.currentBGMKey === key && this.isBGMPlaying) {
      return
    }

    // 停止当前BGM
    this.stopBGM()

    // 创建新的BGM音效
    const bgmPath = BGM_CONFIG[key]
    this.bgmSound = this.game.sound.add(bgmPath, {
      loop: AUDIO_DEFAULT_CONFIG.BGM_LOOP,
      volume: fadeIn ? 0 : this.bgmVolume,
    })

    // 播放BGM
    this.bgmSound.play()
    this.currentBGMKey = key
    this.isBGMPlaying = true

    // 淡入效果
    if (fadeIn && this.bgmSound) {
      this.bgmSound.setVolume(0)
      this.game.tweens.add({
        targets: this.bgmSound,
        volume: this.bgmVolume,
        duration: fadeInDuration,
        ease: 'Linear',
      })
    }

    logger.log('Playing BGM:', key, 'with volume:', this.bgmVolume)
  }

  /**
   * 停止BGM
   */
  public stopBGM(): void {
    if (this.bgmSound && this.bgmSound.isPlaying) {
      this.bgmSound.stop()
      this.isBGMPlaying = false
      logger.log('BGM stopped')
    }
  }

  /**
   * 暂停BGM
   */
  public pauseBGM(): void {
    if (this.bgmSound && this.bgmSound.isPlaying) {
      this.bgmSound.pause()
      this.isBGMPlaying = false
      logger.log('BGM paused')
    }
  }

  /**
   * 恢复BGM
   */
  public resumeBGM(): void {
    if (this.bgmSound && !this.bgmSound.isPlaying) {
      this.bgmSound.resume()
      this.isBGMPlaying = true
      logger.log('BGM resumed')
    }
  }

  /**
   * 淡出BGM
   * @param duration 淡出时间（毫秒，默认500）
   */
  public fadeOutBGM(duration: number = AUDIO_DEFAULT_CONFIG.BGM_FADE_DURATION): void {
    if (!this.game || !this.bgmSound || !this.bgmSound.isPlaying) {
      return
    }

    this.game.tweens.add({
      targets: this.bgmSound,
      volume: 0,
      duration: duration,
      ease: 'Linear',
      onComplete: () => {
        this.stopBGM()
      },
    })

    logger.log('BGM fading out over', duration, 'ms')
  }

  /**
   * 淡入BGM
   * @param key BGM键名
   * @param duration 淡入时间（毫秒，默认500）
   */
  public fadeInBGM(key: BGMKey, duration: number = AUDIO_DEFAULT_CONFIG.BGM_FADE_DURATION): void {
    this.playBGM(key, true, duration)
  }

  /**
   * 播放SFX
   * @param key SFX键名
   * @param volumeOverride 音量覆盖（可选）
   */
  public playSFX(key: SFXKey, volumeOverride?: number): void {
    if (!this.game) {
      logger.error('AudioManager not initialized')
      return
    }

    // 检查音量是否为0
    const volume = volumeOverride !== undefined ? volumeOverride : this.sfxVolume
    if (volume <= 0) {
      return
    }

    // 创建SFX音效
    const sfxPath = SFX_CONFIG[key]
    
    // 检查音频文件是否存在
    if (!this.game.cache.audio.exists(sfxPath)) {
      logger.warn(`Audio file not found: ${sfxPath}, skipping SFX playback`)
      return
    }
    
    const sfxSound = this.game.sound.add(sfxPath, {
      loop: AUDIO_DEFAULT_CONFIG.SFX_LOOP,
      volume: volume,
    })
    
    // 播放SFX
    sfxSound.play()
    
    // 存储SFX音效以便后续管理
    const sfxId = `${key}_${Date.now()}`
    this.sfxSounds.set(sfxId, sfxSound)
    
    // 播放完成后自动清理
    sfxSound.once('complete', () => {
      this.sfxSounds.delete(sfxId)
    })
    
    logger.log('Playing SFX:', key, 'with volume:', volume)
  }

  /**
   * 停止指定SFX
   * @param key SFX键名
   */
  public stopSFX(key: SFXKey): void {
    // 查找并停止所有匹配的SFX
    for (const [sfxId, sfxSound] of this.sfxSounds) {
      if (sfxId.startsWith(key) && sfxSound.isPlaying) {
        sfxSound.stop()
        this.sfxSounds.delete(sfxId)
      }
    }
    logger.log('Stopped SFX:', key)
  }

  /**
   * 停止所有SFX
   */
  public stopAllSFX(): void {
    for (const [sfxId, sfxSound] of this.sfxSounds) {
      if (sfxSound.isPlaying) {
        sfxSound.stop()
      }
    }
    this.sfxSounds.clear()
    logger.log('Stopped all SFX')
  }

  /**
   * 设置BGM音量
   * @param volume 音量值（0-1）
   */
  public setBGMVolume(volume: number): void {
    // 限制音量范围在0-1之间
    this.bgmVolume = Math.max(0, Math.min(1, volume))

    // 如果有正在播放的BGM，立即更新音量
    if (this.bgmSound && this.bgmSound.isPlaying) {
      this.bgmSound.setVolume(this.bgmVolume)
    }

    // 保存设置
    this.saveSettings()

    logger.log('BGM volume set to:', this.bgmVolume)
  }

  /**
   * 设置SFX音量
   * @param volume 音量值（0-1）
   */
  public setSFXVolume(volume: number): void {
    // 限制音量范围在0-1之间
    this.sfxVolume = Math.max(0, Math.min(1, volume))

    // 保存设置
    this.saveSettings()

    logger.log('SFX volume set to:', this.sfxVolume)
  }

  /**
   * 获取BGM音量
   * @returns BGM音量值（0-1）
   */
  public getBGMVolume(): number {
    return this.bgmVolume
  }

  /**
   * 获取SFX音量
   * @returns SFX音量值（0-1）
   */
  public getSFXVolume(): number {
    return this.sfxVolume
  }

  /**
   * 获取当前播放的BGM键名
   * @returns 当前BGM键名，如果没有播放则返回null
   */
  public getCurrentBGMKey(): BGMKey | null {
    return this.currentBGMKey
  }

  /**
   * 检查BGM是否正在播放
   * @returns BGM是否正在播放
   */
  public isBGMPlayingNow(): boolean {
    return this.isBGMPlaying && this.bgmSound !== null && this.bgmSound.isPlaying
  }

  /**
   * 重置音频设置到默认值
   */
  public resetToDefaults(): void {
    this.setBGMVolume(AUDIO_DEFAULT_CONFIG.BGM_VOLUME)
    this.setSFXVolume(AUDIO_DEFAULT_CONFIG.SFX_VOLUME)
    logger.log('Audio settings reset to defaults')
  }

  /**
   * 清理资源
   */
  public destroy(): void {
    this.stopBGM()
    this.stopAllSFX()
    this.bgmSound = null
    this.sfxSounds.clear()
    logger.log('AudioManager destroyed')
  }
}

/**
 * 导出单例实例
 */
export const audioManager = AudioManager.getInstance()

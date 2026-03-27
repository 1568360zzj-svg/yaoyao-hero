/**
 * 语言管理器
 * 管理多语言支持和语言切换
 */
import { LanguageCode, LANGUAGE_PACKS, LanguagePack } from '@config/language.config'
import { eventManager } from '@managers/EventManager'
import { EventType } from '@types/EventType'
import { logger } from '@utils/Logger'

class LanguageManager {
  private currentLanguage: LanguageCode = 'zh_CN'
  private readonly STORAGE_KEY = 'game_language'

  constructor() {
    this.loadLanguage()
  }

  /**
   * 加载语言设置
   */
  private loadLanguage(): void {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY)
      if (saved && this.isValidLanguage(saved)) {
        this.currentLanguage = saved as LanguageCode
      } else {
        // 尝试检测浏览器语言
        const browserLang = navigator.language || 'zh-CN'
        if (browserLang.startsWith('zh')) {
          this.currentLanguage = 'zh_CN'
        } else if (browserLang.startsWith('en')) {
          this.currentLanguage = 'en_US'
        } else if (browserLang.startsWith('ja')) {
          this.currentLanguage = 'ja_JP'
        }
      }
    } catch (error) {
      logger.error('Failed to load language:', error)
    }
  }

  /**
   * 保存语言设置
   */
  private saveLanguage(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, this.currentLanguage)
    } catch (error) {
      logger.error('Failed to save language:', error)
    }
  }

  /**
   * 验证语言代码是否有效
   */
  private isValidLanguage(code: string): boolean {
    return code in LANGUAGE_PACKS
  }

  /**
   * 获取当前语言
   */
  public getCurrentLanguage(): LanguageCode {
    return this.currentLanguage
  }

  /**
   * 设置语言
   */
  public setLanguage(language: LanguageCode): void {
    if (!this.isValidLanguage(language)) {
      logger.error(`Invalid language code: ${language}`)
      return
    }

    if (this.currentLanguage === language) {
      return
    }

    this.currentLanguage = language
    this.saveLanguage()

    // 发送语言变更事件
    eventManager.emit(EventType.SETTINGS_CHANGED, {
      type: 'language',
      value: language,
    })

    logger.log(`Language changed to: ${language}`)
  }

  /**
   * 获取翻译文本
   */
  public getText(key: string, params?: Record<string, string | number>): string {
    const languagePack = LANGUAGE_PACKS[this.currentLanguage]
    let text = languagePack.texts[key] || key

    // 替换参数
    if (params) {
      Object.keys(params).forEach((paramKey) => {
        const placeholder = `{${paramKey}}`
        text = text.replace(new RegExp(placeholder, 'g'), String(params[paramKey]))
      })
    }

    return text
  }

  /**
   * 获取语言包
   */
  public getLanguagePack(): LanguagePack {
    return LANGUAGE_PACKS[this.currentLanguage]
  }

  /**
   * 获取所有支持的语言
   */
  public getSupportedLanguages(): LanguagePack[] {
    return Object.values(LANGUAGE_PACKS)
  }

  /**
   * 获取语言名称
   */
  public getLanguageName(language: LanguageCode): string {
    return LANGUAGE_PACKS[language]?.name || language
  }

  /**
   * 获取语言本地名称
   */
  public getLanguageNativeName(language: LanguageCode): string {
    return LANGUAGE_PACKS[language]?.nativeName || language
  }

  /**
   * 格式化数字
   */
  public formatNumber(number: number): string {
    return new Intl.NumberFormat(this.currentLanguage.replace('_', '-')).format(number)
  }

  /**
   * 格式化货币
   */
  public formatCurrency(amount: number, currency: string = 'CNY'): string {
    return new Intl.NumberFormat(this.currentLanguage.replace('_', '-'), {
      style: 'currency',
      currency: currency,
    }).format(amount)
  }

  /**
   * 格式化日期
   */
  public formatDate(date: Date): string {
    return new Intl.DateTimeFormat(this.currentLanguage.replace('_', '-')).format(date)
  }

  /**
   * 格式化时间
   */
  public formatTime(date: Date): string {
    return new Intl.DateTimeFormat(this.currentLanguage.replace('_', '-'), {
      hour: '2-digit',
      minute: '2-digit',
    }).format(date)
  }

  /**
   * 格式化日期时间
   */
  public formatDateTime(date: Date): string {
    return new Intl.DateTimeFormat(this.currentLanguage.replace('_', '-'), {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date)
  }

  /**
   * 获取复数形式
   */
  public getPlural(count: number, singular: string, plural: string): string {
    // 简化处理，实际应根据语言规则实现
    return count === 1 ? singular : plural
  }

  /**
   * 获取序数词
   */
  public getOrdinal(number: number): string {
    // 简化处理，实际应根据语言规则实现
    return `${number}`
  }
}

// 导出单例
export const languageManager = new LanguageManager()

// 导出便捷函数
export const t = (key: string, params?: Record<string, string | number>): string => {
  return languageManager.getText(key, params)
}

export const setLanguage = (language: LanguageCode): void => {
  languageManager.setLanguage(language)
}

export const getCurrentLanguage = (): LanguageCode => {
  return languageManager.getCurrentLanguage()
}

export const getSupportedLanguages = (): LanguagePack[] => {
  return languageManager.getSupportedLanguages()
}

import { Language, LanguageData } from '../types/LanguageType'
import { ZH_CN, EN_US, JA_JP } from '../config/language.config'
import { dataManager } from '../utils/DataManager'
import { logger } from '@utils/Logger'

export class LocalizationManager {
  private static instance: LocalizationManager
  private currentLanguage: Language
  private languagePacks: Map<Language, LanguageData>

  private constructor() {
    this.languagePacks = new Map([
      ['zh_CN', ZH_CN],
      ['en_US', EN_US],
      ['ja_JP', JA_JP],
    ])
    this.currentLanguage = this.loadLanguage()
  }

  public static getInstance(): LocalizationManager {
    if (!LocalizationManager.instance) {
      LocalizationManager.instance = new LocalizationManager()
    }
    return LocalizationManager.instance
  }

  private loadLanguage(): Language {
    const savedLanguage = localStorage.getItem('yaoyaoHero_language')
    if (savedLanguage && this.isValidLanguage(savedLanguage as Language)) {
      return savedLanguage as Language
    }

    const settings = dataManager.getSettingsData()
    if (settings.language && this.isValidLanguage(settings.language)) {
      return settings.language
    }

    const browserLanguage = navigator.language
    if (browserLanguage.startsWith('zh')) {
      return 'zh_CN'
    } else if (browserLanguage.startsWith('ja')) {
      return 'ja_JP'
    } else {
      return 'en_US'
    }
  }

  private isValidLanguage(language: string): language is Language {
    return ['zh_CN', 'en_US', 'ja_JP'].includes(language)
  }

  public getCurrentLanguage(): Language {
    return this.currentLanguage
  }

  public setLanguage(language: Language): void {
    if (!this.isValidLanguage(language)) {
      logger.error(`[LocalizationManager] Invalid language: ${language}`)
      return
    }

    if (this.currentLanguage === language) {
      logger.log(`[LocalizationManager] Language already set to: ${language}`)
      return
    }

    this.currentLanguage = language
    this.saveLanguage(language)

    const settings = dataManager.getSettingsData()
    settings.language = language
    dataManager.updateSettingsData(settings)

    logger.log(`[LocalizationManager] Language changed to: ${language}`)
    this.notifyLanguageChange(language)
  }

  private saveLanguage(language: Language): void {
    localStorage.setItem('yaoyaoHero_language', language)
  }

  private notifyLanguageChange(language: Language): void {
    const event = new CustomEvent('languageChanged', { detail: { language } })
    window.dispatchEvent(event)
  }

  public getText(key: string, ...args: (string | number)[]): string {
    const languagePack = this.languagePacks.get(this.currentLanguage)
    if (!languagePack) {
      logger.error(`[LocalizationManager] Language pack not found: ${this.currentLanguage}`)
      return key
    }

    const keys = key.split('.')
    let value: any = languagePack

    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k]
      } else {
        logger.error(`[LocalizationManager] Key not found: ${key}`)
        return key
      }
    }

    if (typeof value !== 'string') {
      logger.error(`[LocalizationManager] Value is not a string: ${key}`)
      return key
    }

    return this.formatString(value, args)
  }

  private formatString(template: string, args: (string | number)[]): string {
    return template.replace(/\{(\d+)\}/g, (match, index) => {
      const argIndex = parseInt(index, 10)
      return args[argIndex] !== undefined ? String(args[argIndex]) : match
    })
  }

  public getLanguagePack(language?: Language): LanguageData | undefined {
    return this.languagePacks.get(language || this.currentLanguage)
  }

  public getAvailableLanguages(): Language[] {
    return Array.from(this.languagePacks.keys())
  }

  public getLanguageName(language: Language): string {
    const names: Record<Language, string> = {
      zh_CN: '简体中文',
      en_US: 'English',
      ja_JP: '日本語',
    }
    return names[language] || language
  }

  public onLanguageChange(callback: (language: Language) => void): () => void {
    const handler = ((event: CustomEvent) => {
      callback(event.detail.language)
    }) as EventListener

    window.addEventListener('languageChanged', handler)

    return () => {
      window.removeEventListener('languageChanged', handler)
    }
  }

  public formatNumber(num: number): string {
    return new Intl.NumberFormat(this.currentLanguage).format(num)
  }

  public formatCurrency(amount: number, currency: string = 'CNY'): string {
    return new Intl.NumberFormat(this.currentLanguage, {
      style: 'currency',
      currency,
    }).format(amount)
  }

  public formatDate(date: Date): string {
    return new Intl.DateTimeFormat(this.currentLanguage).format(date)
  }

  public formatTime(date: Date): string {
    return new Intl.DateTimeFormat(this.currentLanguage, {
      hour: '2-digit',
      minute: '2-digit',
    }).format(date)
  }

  public formatDateTime(date: Date): string {
    return new Intl.DateTimeFormat(this.currentLanguage, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date)
  }

  public getDirection(): 'ltr' | 'rtl' {
    const rtlLanguages: Language[] = []
    return rtlLanguages.includes(this.currentLanguage) ? 'rtl' : 'ltr'
  }
}

export const localizationManager = LocalizationManager.getInstance()

export const t = (key: string, ...args: (string | number)[]): string => {
  return localizationManager.getText(key, ...args)
}

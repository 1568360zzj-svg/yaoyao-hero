/**
 * 月卡管理器
 * 管理月卡激活、领取、过期检查
 */
import { dataManager } from '../utils/DataManager'
import { MONTHLY_CARD_CONFIG } from '../config/commerce.config'
import { logger } from '@utils/Logger'

export interface MonthlyCardData {
  isActive: boolean
  startDate: number
  endDate: number
  lastClaimDate: number
  totalDays: number
  claimedDays: number
}

export class MonthlyCardManager {
  private static instance: MonthlyCardManager
  private cardData: MonthlyCardData

  private constructor() {
    this.cardData = this.loadCardData()
  }

  public static getInstance(): MonthlyCardManager {
    if (!MonthlyCardManager.instance) {
      MonthlyCardManager.instance = new MonthlyCardManager()
    }
    return MonthlyCardManager.instance
  }

  private loadCardData(): MonthlyCardData {
    const savedData = localStorage.getItem('yaoyaoHero_monthlyCard')
    if (savedData) {
      try {
        const data = JSON.parse(savedData)
        this.checkCardExpiry(data)
        return data
      } catch (error) {
        logger.error('[MonthlyCardManager] Failed to load card data:', error)
      }
    }

    return {
      isActive: false,
      startDate: 0,
      endDate: 0,
      lastClaimDate: 0,
      totalDays: MONTHLY_CARD_CONFIG.duration,
      claimedDays: 0,
    }
  }

  private saveCardData(): void {
    localStorage.setItem('yaoyaoHero_monthlyCard', JSON.stringify(this.cardData))
  }

  private checkCardExpiry(data: MonthlyCardData): void {
    if (!data.isActive) return

    const now = Date.now()
    if (now > data.endDate) {
      logger.log('[MonthlyCardManager] Card expired')
      data.isActive = false
      data.startDate = 0
      data.endDate = 0
      data.lastClaimDate = 0
      data.claimedDays = 0
      this.saveCardData()
    }
  }

  public activateCard(): { success: boolean; message: string } {
    if (this.cardData.isActive) {
      const remainingDays = this.getRemainingDays()
      if (remainingDays > 0) {
        return { success: false, message: `月卡已激活，剩余${remainingDays}天` }
      }
    }

    const now = Date.now()
    this.cardData.isActive = true
    this.cardData.startDate = now
    this.cardData.endDate = now + MONTHLY_CARD_CONFIG.duration * 24 * 60 * 60 * 1000
    this.cardData.lastClaimDate = 0
    this.cardData.claimedDays = 0

    this.saveCardData()
    logger.log('[MonthlyCardManager] Card activated')
    return { success: true, message: '月卡激活成功' }
  }

  public claimDailyReward(): { success: boolean; message: string; gems?: number } {
    if (!this.cardData.isActive) {
      return { success: false, message: '月卡未激活' }
    }

    if (this.isExpired()) {
      return { success: false, message: '月卡已过期' }
    }

    const today = this.getTodayStart()
    const lastClaim = this.getDayStart(this.cardData.lastClaimDate)

    if (lastClaim >= today) {
      return { success: false, message: '今日已领取' }
    }

    const gems = MONTHLY_CARD_CONFIG.dailyGems
    dataManager.addGems(gems)

    this.cardData.lastClaimDate = Date.now()
    this.cardData.claimedDays++
    this.saveCardData()

    console.log(`[MonthlyCardManager] Daily reward claimed: ${gems} gems`)
    return { success: true, message: `领取成功，获得${gems}宝石`, gems }
  }

  public canClaimToday(): boolean {
    if (!this.cardData.isActive || this.isExpired()) {
      return false
    }

    const today = this.getTodayStart()
    const lastClaim = this.getDayStart(this.cardData.lastClaimDate)

    return lastClaim < today
  }

  public getRemainingDays(): number {
    if (!this.cardData.isActive) {
      return 0
    }

    const now = Date.now()
    const remaining = Math.ceil((this.cardData.endDate - now) / (24 * 60 * 60 * 1000))
    return Math.max(0, remaining)
  }

  public getClaimedDays(): number {
    return this.cardData.claimedDays
  }

  public getTotalDays(): number {
    return this.cardData.totalDays
  }

  public getProgress(): { claimed: number; total: number; percentage: number } {
    return {
      claimed: this.cardData.claimedDays,
      total: this.cardData.totalDays,
      percentage: (this.cardData.claimedDays / this.cardData.totalDays) * 100,
    }
  }

  public isActive(): boolean {
    return this.cardData.isActive && !this.isExpired()
  }

  public isExpired(): boolean {
    if (!this.cardData.isActive) {
      return false
    }

    return Date.now() > this.cardData.endDate
  }

  public getStartDate(): number {
    return this.cardData.startDate
  }

  public getEndDate(): number {
    return this.cardData.endDate
  }

  public getLastClaimDate(): number {
    return this.cardData.lastClaimDate
  }

  private getTodayStart(): number {
    const now = new Date()
    now.setHours(0, 0, 0, 0)
    return now.getTime()
  }

  private getDayStart(timestamp: number): number {
    const date = new Date(timestamp)
    date.setHours(0, 0, 0, 0)
    return date.getTime()
  }

  public resetCard(): void {
    this.cardData = {
      isActive: false,
      startDate: 0,
      endDate: 0,
      lastClaimDate: 0,
      totalDays: MONTHLY_CARD_CONFIG.duration,
      claimedDays: 0,
    }
    this.saveCardData()
    console.log('[MonthlyCardManager] Card reset')
  }

  public getCardStatus(): {
    isActive: boolean
    isExpired: boolean
    canClaim: boolean
    remainingDays: number
    claimedDays: number
    totalDays: number
    startDate: number
    endDate: number
  } {
    return {
      isActive: this.cardData.isActive,
      isExpired: this.isExpired(),
      canClaim: this.canClaimToday(),
      remainingDays: this.getRemainingDays(),
      claimedDays: this.cardData.claimedDays,
      totalDays: this.cardData.totalDays,
      startDate: this.cardData.startDate,
      endDate: this.cardData.endDate,
    }
  }
}

export const monthlyCardManager = MonthlyCardManager.getInstance()

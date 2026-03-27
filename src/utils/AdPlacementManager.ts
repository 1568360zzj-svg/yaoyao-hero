import { adManager, AdReward } from '../managers/AdManager'
import { AD_PLACEMENTS, AD_LIMITS } from '../config/commerce.config'
import { dataManager } from '../utils/DataManager'
import { logger } from '@utils/Logger'

export class AdPlacementManager {
  private static instance: AdPlacementManager
  private adCounts: Map<string, number> = new Map()
  private lastAdTimes: Map<string, number> = new Map()

  private constructor() {
    this.initializeAdCounts()
  }

  public static getInstance(): AdPlacementManager {
    if (!AdPlacementManager.instance) {
      AdPlacementManager.instance = new AdPlacementManager()
    }
    return AdPlacementManager.instance
  }

  private initializeAdCounts(): void {
    Object.keys(AD_PLACEMENTS).forEach(placementId => {
      this.adCounts.set(placementId, 0)
      this.lastAdTimes.set(placementId, 0)
    })
  }

  public showBattleReviveAd(onReward: (reward: AdReward) => void): boolean {
    return this.showAd('BATTLE_REVIVE', onReward)
  }

  public showBattleRerollAd(onReward: (reward: AdReward) => void): boolean {
    return this.showAd('BATTLE_REROLL', onReward)
  }

  public showDailyGemsAd(onReward: (reward: AdReward) => void): boolean {
    return this.showAd('MENU_DAILY_GEMS', onReward)
  }

  public showDailyGoldAd(onReward: (reward: AdReward) => void): boolean {
    return this.showAd('MENU_DAILY_GOLD', onReward)
  }

  public showLevelCompleteAd(onClosed: () => void): boolean {
    const placementId = 'LEVEL_COMPLETE'
    const config = AD_PLACEMENTS[placementId]
    const limits = AD_LIMITS[placementId]

    if (!this.canShowAd(placementId, limits)) {
      logger.log(`[AdPlacementManager] Cannot show ad: ${placementId}`)
      return false
    }

    logger.log(`[AdPlacementManager] Showing ad: ${placementId}`)
    adManager.showInterstitialAd(config.placementId, () => {
      this.recordAdShown(placementId)
      onClosed()
    })

    return true
  }

  private showAd(placementId: string, onReward: (reward: AdReward) => void): boolean {
    const config = AD_PLACEMENTS[placementId]
    const limits = AD_LIMITS[placementId]

    if (!this.canShowAd(placementId, limits)) {
      logger.log(`[AdPlacementManager] Cannot show ad: ${placementId}`)
      return false
    }

    logger.log(`[AdPlacementManager] Showing ad: ${placementId}`)

    adManager.showRewardedAd(
      config.placementId,
      config,
      (reward) => {
        this.recordAdShown(placementId)
        this.giveReward(reward)
        onReward(reward)
      },
      () => {
        logger.log(`[AdPlacementManager] Ad failed: ${placementId}`)
      },
    )

    return true
  }

  private canShowAd(placementId: string, limits: { maxPerDay: number; cooldown: number }): boolean {
    const count = this.adCounts.get(placementId) || 0
    const lastTime = this.lastAdTimes.get(placementId) || 0
    const now = Date.now()

    if (count >= limits.maxPerDay) {
      logger.log(`[AdPlacementManager] Daily limit reached: ${placementId}`)
      return false
    }

    const timeSinceLastAd = now - lastTime
    if (timeSinceLastAd < limits.cooldown) {
      const remainingTime = Math.ceil((limits.cooldown - timeSinceLastAd) / 1000)
      console.log(`[AdPlacementManager] Cooldown active: ${placementId}, ${remainingTime}s remaining`)
      return false
    }

    return true
  }

  private recordAdShown(placementId: string): void {
    const count = this.adCounts.get(placementId) || 0
    this.adCounts.set(placementId, count + 1)
    this.lastAdTimes.set(placementId, Date.now())
    console.log(`[AdPlacementManager] Ad shown: ${placementId}, count: ${count + 1}`)
  }

  private giveReward(reward: AdReward): void {
    switch (reward.type) {
      case 'gems':
        dataManager.addGems(reward.amount)
        console.log(`[AdPlacementManager] Gave ${reward.amount} gems`)
        break
      case 'gold':
        dataManager.addGold(reward.amount)
        console.log(`[AdPlacementManager] Gave ${reward.amount} gold`)
        break
      case 'reroll':
        console.log(`[AdPlacementManager] Gave ${reward.amount} reroll`)
        break
      case 'revive':
        console.log(`[AdPlacementManager] Gave ${reward.amount} revive`)
        break
    }
  }

  public getRemainingAds(placementId: string): number {
    const limits = AD_LIMITS[placementId]
    const count = this.adCounts.get(placementId) || 0
    return Math.max(0, limits.maxPerDay - count)
  }

  public getCooldownRemaining(placementId: string): number {
    const limits = AD_LIMITS[placementId]
    const lastTime = this.lastAdTimes.get(placementId) || 0
    const now = Date.now()
    const timeSinceLastAd = now - lastTime
    return Math.max(0, limits.cooldown - timeSinceLastAd)
  }

  public resetDailyCounts(): void {
    Object.keys(AD_PLACEMENTS).forEach(placementId => {
      this.adCounts.set(placementId, 0)
    })
    console.log('[AdPlacementManager] Daily counts reset')
  }

  public getAdStatus(placementId: string): {
    canShow: boolean
    remaining: number
    cooldownRemaining: number
  } {
    const limits = AD_LIMITS[placementId]
    const canShow = this.canShowAd(placementId, limits)
    const remaining = this.getRemainingAds(placementId)
    const cooldownRemaining = this.getCooldownRemaining(placementId)

    return {
      canShow,
      remaining,
      cooldownRemaining,
    }
  }
}

export const adPlacementManager = AdPlacementManager.getInstance()

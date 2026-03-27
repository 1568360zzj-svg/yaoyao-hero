/**
 * 广告管理器
 * 管理激励视频广告的播放和回调
 */
import { eventManager } from '@managers/EventManager'
import { EventType } from '@types/EventType'
import { logger } from '@utils/Logger'

export interface AdReward {
  type: 'revive' | 'double_gold' | 'extra_reroll' | 'free_gems' | 'talent_discount'
  amount?: number
  onReward?: () => void
  onFail?: () => void
}

class AdManager {
  private isAdPlaying: boolean = false
  private isAdLoaded: boolean = false
  private adCount: number = 0
  private maxAdCount: number = 3
  private readonly STORAGE_KEY = 'ad_count'

  constructor() {
    this.loadAdCount()
    this.checkNetworkStatus()
  }

  /**
   * 加载广告次数
   */
  private loadAdCount(): void {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY)
      if (saved) {
        const today = new Date().toDateString()
        const data = JSON.parse(saved)
        if (data.date === today) {
          this.adCount = data.count || 0
        } else {
          // 新的一天，重置计数
          this.adCount = 0
          this.saveAdCount()
        }
      }
    } catch (error) {
      logger.error('Failed to load ad count:', error)
    }
  }

  /**
   * 保存广告次数
   */
  private saveAdCount(): void {
    try {
      const data = {
        date: new Date().toDateString(),
        count: this.adCount,
      }
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data))
    } catch (error) {
      logger.error('Failed to save ad count:', error)
    }
  }

  /**
   * 检查网络状态
   */
  private checkNetworkStatus(): void {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      logger.warn('Network is offline, ads may not be available')
    }
  }

  /**
   * 检查广告是否可用
   */
  public isAdAvailable(): boolean {
    if (!navigator.onLine) {
      return false
    }
    if (this.adCount >= this.maxAdCount) {
      return false
    }
    return true
  }

  /**
   * 获取剩余广告次数
   */
  public getRemainingAdCount(): number {
    return Math.max(0, this.maxAdCount - this.adCount)
  }

  /**
   * 加载激励视频广告
   */
  public loadRewardedAd(): void {
    // 模拟广告加载
    // 在实际项目中，这里会调用真实的广告SDK
    logger.log('Loading rewarded ad...')
    setTimeout(() => {
      this.isAdLoaded = true
      logger.log('Rewarded ad loaded successfully')
    }, 1000)
  }

  /**
   * 播放激励视频广告
   */
  public playRewardedAd(reward: AdReward): Promise<boolean> {
    return new Promise((resolve) => {
      if (!this.isAdAvailable()) {
        logger.warn('Ad is not available')
        if (reward.onFail) {
          reward.onFail()
        }
        resolve(false)
        return
      }

      if (this.isAdPlaying) {
        logger.warn('Ad is already playing')
        resolve(false)
        return
      }

      this.isAdPlaying = true

      // 模拟广告播放
      // 在实际项目中，这里会调用真实的广告SDK
      logger.log(`Playing rewarded ad for reward type: ${reward.type}`)

      // 模拟广告播放成功
      setTimeout(() => {
        this.isAdPlaying = false
        this.adCount++
        this.saveAdCount()

        // 发送广告观看事件
        eventManager.emit(EventType.AD_WATCHED, {
          type: reward.type,
          amount: reward.amount,
        })

        // 执行奖励回调
        if (reward.onReward) {
          reward.onReward()
        }

        logger.log('Rewarded ad completed successfully')
        resolve(true)
      }, 3000) // 模拟3秒广告
    })
  }

  /**
   * 复活广告
   */
  public playReviveAd(): Promise<boolean> {
    return this.playRewardedAd({
      type: 'revive',
      onReward: () => {
        eventManager.emit(EventType.PLAYER_REVIVE, { hpPercent: 50 })
      },
      onFail: () => {
        logger.log('Revive ad failed')
      },
    })
  }

  /**
   * 双倍金币广告
   */
  public playDoubleGoldAd(goldAmount: number): Promise<boolean> {
    return this.playRewardedAd({
      type: 'double_gold',
      amount: goldAmount,
      onReward: () => {
        eventManager.emit(EventType.GOLD_REWARD, { amount: goldAmount })
      },
      onFail: () => {
        logger.log('Double gold ad failed')
      },
    })
  }

  /**
   * 额外重掷广告
   */
  public playExtraRerollAd(): Promise<boolean> {
    return this.playRewardedAd({
      type: 'extra_reroll',
      onReward: () => {
        eventManager.emit(EventType.EXTRA_REROLL, { count: 1 })
      },
      onFail: () => {
        logger.log('Extra reroll ad failed')
      },
    })
  }

  /**
   * 免费宝石广告
   */
  public playFreeGemsAd(): Promise<boolean> {
    return this.playRewardedAd({
      type: 'free_gems',
      amount: 5,
      onReward: () => {
        eventManager.emit(EventType.GEMS_REWARD, { amount: 5 })
      },
      onFail: () => {
        logger.log('Free gems ad failed')
      },
    })
  }

  /**
   * 天赋折扣广告
   */
  public playTalentDiscountAd(): Promise<boolean> {
    return this.playRewardedAd({
      type: 'talent_discount',
      onReward: () => {
        eventManager.emit(EventType.TALENT_DISCOUNT, { discountPercent: 20 })
      },
      onFail: () => {
        logger.log('Talent discount ad failed')
      },
    })
  }

  /**
   * 重置广告次数（用于测试）
   */
  public resetAdCount(): void {
    this.adCount = 0
    this.saveAdCount()
    logger.log('Ad count has been reset')
  }

  /**
   * 设置最大广告次数
   */
  public setMaxAdCount(count: number): void {
    this.maxAdCount = count
  }

  /**
   * 获取广告统计信息
   */
  public getAdStats(): {
    todayCount: number
    maxCount: number
    remaining: number
    isAvailable: boolean
  } {
    return {
      todayCount: this.adCount,
      maxCount: this.maxAdCount,
      remaining: this.getRemainingAdCount(),
      isAvailable: this.isAdAvailable(),
    }
  }
}

// 导出单例
export const adManager = new AdManager()

/**
 * IAP管理器
 * 管理应用内购买流程和商品发放
 */
import { eventManager } from '@managers/EventManager'
import { EventType } from '@types/EventType'
import { IAPProduct, DICE_SKINS, MonthlyCardState, MONTHLY_CARD_CONFIG } from '@config/iap.config'
import { dataManager } from '@utils/DataManager'
import { logger } from '@utils/Logger'

class IAPManager {
  private isPurchaseInProgress: boolean = false
  private monthlyCardState: MonthlyCardState | null = null
  private readonly MONTHLY_CARD_STORAGE_KEY = 'monthly_card_state'

  constructor() {
    this.loadMonthlyCardState()
  }

  /**
   * 加载月卡状态
   */
  private loadMonthlyCardState(): void {
    try {
      const saved = localStorage.getItem(this.MONTHLY_CARD_STORAGE_KEY)
      if (saved) {
        this.monthlyCardState = JSON.parse(saved)
        this.checkMonthlyCardExpiration()
      }
    } catch (error) {
      logger.error('Failed to load monthly card state:', error)
    }
  }

  /**
   * 保存月卡状态
   */
  private saveMonthlyCardState(): void {
    if (this.monthlyCardState) {
      try {
        localStorage.setItem(this.MONTHLY_CARD_STORAGE_KEY, JSON.stringify(this.monthlyCardState))
      } catch (error) {
        logger.error('Failed to save monthly card state:', error)
      }
    }
  }

  /**
   * 检查月卡是否过期
   */
  private checkMonthlyCardExpiration(): void {
    if (this.monthlyCardState && this.monthlyCardState.isActive) {
      const now = Date.now()
      if (now > this.monthlyCardState.endDate) {
        this.monthlyCardState.isActive = false
        this.saveMonthlyCardState()
        logger.log('Monthly card has expired')
      }
    }
  }

  /**
   * 开始购买流程
   */
  public async purchaseProduct(productId: string): Promise<boolean> {
    if (this.isPurchaseInProgress) {
      logger.warn('Purchase is already in progress')
      return false
    }

    this.isPurchaseInProgress = true

    // 发送购买开始事件
    eventManager.emit(EventType.IAP_PURCHASE_START, { productId })

    try {
      // 模拟购买流程
      // 在实际项目中，这里会调用真实的IAP SDK
      logger.log(`Starting purchase for product: ${productId}`)

      await new Promise((resolve) => setTimeout(resolve, 2000))

      // 模拟购买成功
      const success = Math.random() > 0.1 // 90%成功率

      if (success) {
        await this.handlePurchaseSuccess(productId)
        eventManager.emit(EventType.IAP_PURCHASE_SUCCESS, { productId })
        logger.log(`Purchase successful for product: ${productId}`)
        return true
      } else {
        eventManager.emit(EventType.IAP_PURCHASE_FAILED, { productId })
        logger.log(`Purchase failed for product: ${productId}`)
        return false
      }
    } catch (error) {
      logger.error('Purchase error:', error)
      eventManager.emit(EventType.IAP_PURCHASE_FAILED, { productId })
      return false
    } finally {
      this.isPurchaseInProgress = false
    }
  }

  /**
   * 处理购买成功
   */
  private async handlePurchaseSuccess(productId: string): Promise<void> {
    const product = IAP_PRODUCTS.find((p) => p.id === productId)
    if (!product) {
      logger.error(`Product not found: ${productId}`)
      return
    }

    // 发放奖励
    if (product.rewards.gold) {
      dataManager.addGold(product.rewards.gold)
      eventManager.emit(EventType.GOLD_REWARD, { amount: product.rewards.gold })
    }

    if (product.rewards.gems) {
      dataManager.addGems(product.rewards.gems)
      eventManager.emit(EventType.GEMS_REWARD, { amount: product.rewards.gems })
    }

    if (product.rewards.removeAds) {
      dataManager.setRemoveAds(true)
    }

    if (product.rewards.monthlyCard) {
      this.activateMonthlyCard()
    }

    if (product.rewards.skin) {
      this.unlockSkin(product.rewards.skin)
    }

    // 发送商品获得事件
    eventManager.emit(EventType.IAP_PRODUCT_RECEIVED, { productId })
  }

  /**
   * 激活月卡
   */
  private activateMonthlyCard(): void {
    const now = Date.now()
    const endDate = now + MONTHLY_CARD_CONFIG.duration * 24 * 60 * 60 * 1000

    this.monthlyCardState = {
      isActive: true,
      startDate: now,
      endDate: endDate,
      lastClaimDate: 0,
      totalDays: MONTHLY_CARD_CONFIG.duration,
      claimedDays: 0,
    }

    this.saveMonthlyCardState()
    eventManager.emit(EventType.MONTHLY_CARD_PURCHASED, { endDate })
    logger.log('Monthly card activated')
  }

  /**
   * 检查是否可以领取月卡奖励
   */
  public canClaimMonthlyCardReward(): boolean {
    if (!this.monthlyCardState || !this.monthlyCardState.isActive) {
      return false
    }

    const now = Date.now()
    const today = new Date(now).toDateString()
    const lastClaimDate = new Date(this.monthlyCardState.lastClaimDate).toDateString()

    return today !== lastClaimDate && this.monthlyCardState.claimedDays < this.monthlyCardState.totalDays
  }

  /**
   * 领取月卡奖励
   */
  public claimMonthlyCardReward(): boolean {
    if (!this.canClaimMonthlyCardReward()) {
      return false
    }

    const now = Date.now()
    const gold = MONTHLY_CARD_CONFIG.dailyGold
    const gems = MONTHLY_CARD_CONFIG.dailyGems

    // 发放奖励
    dataManager.addGold(gold)
    dataManager.addGems(gems)

    eventManager.emit(EventType.GOLD_REWARD, { amount: gold })
    eventManager.emit(EventType.GEMS_REWARD, { amount: gems })

    // 更新状态
    if (this.monthlyCardState) {
      this.monthlyCardState.lastClaimDate = now
      this.monthlyCardState.claimedDays++
      this.saveMonthlyCardState()
    }

    eventManager.emit(EventType.MONTHLY_CARD_REWARD_CLAIMED, { gold, gems })
    logger.log(`Monthly card reward claimed: ${gold} gold, ${gems} gems`)
    return true
  }

  /**
   * 获取月卡状态
   */
  public getMonthlyCardState(): MonthlyCardState | null {
    return this.monthlyCardState ? { ...this.monthlyCardState } : null
  }

  /**
   * 解锁皮肤
   */
  public unlockSkin(skinId: string): boolean {
    const skin = DICE_SKINS.find((s) => s.id === skinId)
    if (!skin) {
      logger.error(`Skin not found: ${skinId}`)
      return false
    }

    if (skin.isUnlocked) {
      logger.log(`Skin already unlocked: ${skinId}`)
      return false
    }

    skin.isUnlocked = true
    this.saveSkinStates()
    eventManager.emit(EventType.SKIN_UNLOCKED, { skinId })
    logger.log(`Skin unlocked: ${skinId}`)
    return true
  }

  /**
   * 装备皮肤
   */
  public equipSkin(skinId: string): boolean {
    const skin = DICE_SKINS.find((s) => s.id === skinId)
    if (!skin) {
      logger.error(`Skin not found: ${skinId}`)
      return false
    }

    if (!skin.isUnlocked) {
      logger.log(`Skin not unlocked: ${skinId}`)
      return false
    }

    // 取消其他皮肤的装备状态
    DICE_SKINS.forEach((s) => {
      s.isEquipped = false
    })

    // 装备目标皮肤
    skin.isEquipped = true
    this.saveSkinStates()
    eventManager.emit(EventType.SKIN_EQUIPPED, { skinId })
    logger.log(`Skin equipped: ${skinId}`)
    return true
  }

  /**
   * 获取当前装备的皮肤
   */
  public getEquippedSkin(): string {
    const skin = DICE_SKINS.find((s) => s.isEquipped)
    return skin ? skin.id : 'default'
  }

  /**
   * 保存皮肤状态
   */
  private saveSkinStates(): void {
    try {
      const skinStates = DICE_SKINS.map((s) => ({
        id: s.id,
        isUnlocked: s.isUnlocked,
        isEquipped: s.isEquipped,
      }))
      localStorage.setItem('dice_skin_states', JSON.stringify(skinStates))
    } catch (error) {
      logger.error('Failed to save skin states:', error)
    }
  }

  /**
   * 加载皮肤状态
   */
  public loadSkinStates(): void {
    try {
      const saved = localStorage.getItem('dice_skin_states')
      if (saved) {
        const skinStates = JSON.parse(saved)
        skinStates.forEach((state: any) => {
          const skin = DICE_SKINS.find((s) => s.id === state.id)
          if (skin) {
            skin.isUnlocked = state.isUnlocked
            skin.isEquipped = state.isEquipped
          }
        })
      }
    } catch (error) {
      logger.error('Failed to load skin states:', error)
    }
  }

  /**
   * 获取所有商品
   */
  public getAllProducts(): IAPProduct[] {
    return [...IAP_PRODUCTS]
  }

  /**
   * 获取推荐商品
   */
  public getFeaturedProducts(): IAPProduct[] {
    return IAP_PRODUCTS.filter((p) => p.isFeatured)
  }

  /**
   * 获取所有皮肤
   */
  public getAllSkins(): typeof DICE_SKINS {
    return [...DICE_SKINS]
  }

  /**
   * 获取已解锁的皮肤
   */
  public getUnlockedSkins(): typeof DICE_SKINS {
    return DICE_SKINS.filter((s) => s.isUnlocked)
  }

  /**
   * 获取未解锁的皮肤
   */
  public getLockedSkins(): typeof DICE_SKINS {
    return DICE_SKINS.filter((s) => !s.isUnlocked)
  }

  /**
   * 检查购买是否正在进行
   */
  public isPurchasing(): boolean {
    return this.isPurchaseInProgress
  }
}

// 导出单例
export const iapManager = new IAPManager()

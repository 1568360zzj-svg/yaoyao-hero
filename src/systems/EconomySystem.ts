/**
 * 经济系统
 * 实现金币与宝石的获取、消耗、持久化
 */

import { PlayerBattleData } from '../types/BattleTypes'
import { EventManager } from '../managers/EventManager'
import { logger } from '@utils/Logger'

/**
 * 经济系统类
 */
export class EconomySystem {
  private eventManager: EventManager
  private player: PlayerBattleData | null
  private gold: number
  private gems: number

  constructor(eventManager: EventManager) {
    this.eventManager = eventManager
    this.player = null
    this.gold = 0
    this.gems = 0
    this.loadFromStorage()
  }

  /**
   * 设置玩家数据
   */
  public setPlayer(player: PlayerBattleData): void {
    this.player = player
    this.player.gold = this.gold
    this.player.gems = this.gems
  }

  /**
   * 从localStorage加载数据
   */
  private loadFromStorage(): void {
    try {
      const savedGold = localStorage.getItem('yaoyaoHero_gold')
      const savedGems = localStorage.getItem('yaoyaoHero_gems')

      if (savedGold) {
        this.gold = parseInt(savedGold, 10)
      }

      if (savedGems) {
        this.gems = parseInt(savedGems, 10)
      }

      logger.log(`Economy loaded: gold=${this.gold}, gems=${this.gems}`)
    } catch (error) {
      logger.error('Failed to load economy data:', error)
    }
  }

  /**
   * 保存到localStorage
   */
  private saveToStorage(): void {
    try {
      localStorage.setItem('yaoyaoHero_gold', this.gold.toString())
      localStorage.setItem('yaoyaoHero_gems', this.gems.toString())

      logger.log(`Economy saved: gold=${this.gold}, gems=${this.gems}`)
    } catch (error) {
      logger.error('Failed to save economy data:', error)
    }
  }

  /**
   * 获取金币
   */
  public getGold(): number {
    return this.gold
  }

  /**
   * 获取宝石
   */
  public getGems(): number {
    return this.gems
  }

  /**
   * 添加金币
   */
  public addGold(amount: number): void {
    const oldGold = this.gold
    this.gold += amount

    // 更新玩家数据
    if (this.player) {
      this.player.gold = this.gold
    }

    // 保存到localStorage
    this.saveToStorage()

    // 触发金币变化事件
    this.eventManager.emit('GOLD_CHANGED', {
      old_gold: oldGold,
      new_gold: this.gold,
      amount: amount,
      source: 'ECONOMY',
    })

    // 触发金币获得事件
    this.eventManager.emit('GOLD_GAINED', {
      amount: amount,
      current_gold: this.gold,
    })
  }

  /**
   * 扣除金币
   */
  public deductGold(amount: number): boolean {
    if (this.gold < amount) {
      logger.warn(`Not enough gold: ${this.gold} < ${amount}`)
      return false
    }

    const oldGold = this.gold
    this.gold -= amount

    // 更新玩家数据
    if (this.player) {
      this.player.gold = this.gold
    }

    // 保存到localStorage
    this.saveToStorage()

    // 触发金币变化事件
    this.eventManager.emit('GOLD_CHANGED', {
      old_gold: oldGold,
      new_gold: this.gold,
      amount: -amount,
      source: 'ECONOMY',
    })

    // 触发金币消耗事件
    this.eventManager.emit('GOLD_SPENT', {
      amount: amount,
      current_gold: this.gold,
    })

    return true
  }

  /**
   * 添加宝石
   */
  public addGems(amount: number): void {
    const oldGems = this.gems
    this.gems += amount

    // 更新玩家数据
    if (this.player) {
      this.player.gems = this.gems
    }

    // 保存到localStorage
    this.saveToStorage()

    // 触发宝石变化事件
    this.eventManager.emit('GEMS_CHANGED', {
      old_gems: oldGems,
      new_gems: this.gems,
      amount: amount,
      source: 'ECONOMY',
    })

    // 触发宝石获得事件
    this.eventManager.emit('GEMS_GAINED', {
      amount: amount,
      current_gems: this.gems,
    })
  }

  /**
   * 扣除宝石
   */
  public deductGems(amount: number): boolean {
    if (this.gems < amount) {
      logger.warn(`Not enough gems: ${this.gems} < ${amount}`)
      return false
    }

    const oldGems = this.gems
    this.gems -= amount

    // 更新玩家数据
    if (this.player) {
      this.player.gems = this.gems
    }

    // 保存到localStorage
    this.saveToStorage()

    // 触发宝石变化事件
    this.eventManager.emit('GEMS_CHANGED', {
      old_gems: oldGems,
      new_gems: this.gems,
      amount: -amount,
      source: 'ECONOMY',
    })

    // 触发宝石消耗事件
    this.eventManager.emit('GEMS_SPENT', {
      amount: amount,
      current_gems: this.gems,
    })

    return true
  }

  /**
   * 检查金币是否足够
   */
  public hasEnoughGold(amount: number): boolean {
    return this.gold >= amount
  }

  /**
   * 检查宝石是否足够
   */
  public hasEnoughGems(amount: number): boolean {
    return this.gems >= amount
  }

  /**
   * 计算通关关卡金币奖励
   */
  public calculateStageReward(stageId: string, isVictory: boolean): number {
    // 解析关卡ID（如"1-1"）
    const parts = stageId.split('-')
    const chapter = parseInt(parts[0], 10)
    const level = parseInt(parts[1], 10)

    // 基础奖励：20金
    let baseReward = 20

    // 根据关卡难度增加奖励
    baseReward += (chapter - 1) * 50
    baseReward += (level - 1) * 10

    // 精英关卡奖励+50%
    if (level === 9) {
      baseReward = Math.floor(baseReward * 1.5)
    }

    // Boss关卡奖励+100%
    if (level === 10) {
      baseReward = Math.floor(baseReward * 2)
    }

    // 失败时给予30%奖励
    if (!isVictory) {
      baseReward = Math.floor(baseReward * 0.3)
    }

    return baseReward
  }

  /**
   * 应用通关关卡奖励
   */
  public applyStageReward(stageId: string, isVictory: boolean): number {
    const reward = this.calculateStageReward(stageId, isVictory)

    if (isVictory) {
      this.addGold(reward)
    } else {
      // 失败时也给予奖励
      this.addGold(reward)
    }

    return reward
  }

  /**
   * 计算首次通关Boss关卡宝石奖励
   */
  public calculateBossFirstClearReward(stageId: string): number {
    // 解析关卡ID
    const parts = stageId.split('-')
    const chapter = parseInt(parts[0], 10)

    // 第1章Boss：10宝石
    // 第2章Boss：12宝石
    // 第3章Boss：14宝石
    // 第4章Boss：16宝石
    // 第5章Boss：18宝石
    return 10 + (chapter - 1) * 2
  }

  /**
   * 计算首次通关每章最终关宝石奖励
   */
  public calculateChapterFinalClearReward(stageId: string): number {
    // 每章最终关：20宝石
    return 20
  }

  /**
   * 应用首次通关Boss关卡宝石奖励
   */
  public applyBossFirstClearReward(stageId: string): number {
    const reward = this.calculateBossFirstClearReward(stageId)
    this.addGems(reward)
    return reward
  }

  /**
   * 应用首次通关每章最终关宝石奖励
   */
  public applyChapterFinalClearReward(stageId: string): number {
    const reward = this.calculateChapterFinalClearReward(stageId)
    this.addGems(reward)
    return reward
  }

  /**
   * 应用激励视频宝石奖励
   */
  public applyAdReward(): number {
    const reward = 5 // 每次观看激励视频奖励5宝石
    this.addGems(reward)
    return reward
  }

  /**
   * 计算天赋解锁金币消耗
   */
  public calculateTalentUnlockCost(talentId: string): number {
    // 根据天赋ID计算消耗
    // 这里需要从天赋配置中获取
    // 暂时返回默认值
    return 500
  }

  /**
   * 计算材质解锁金币消耗
   */
  public calculateMaterialUnlockCost(materialId: string): number {
    // 根据材质ID计算消耗
    // 这里需要从材质配置中获取
    // 暂时返回默认值
    return 1000
  }

  /**
   * 解锁天赋
   */
  public unlockTalent(talentId: string): boolean {
    const cost = this.calculateTalentUnlockCost(talentId)
    return this.deductGold(cost)
  }

  /**
   * 解锁材质
   */
  public unlockMaterial(materialId: string): boolean {
    const cost = this.calculateMaterialUnlockCost(materialId)
    return this.deductGold(cost)
  }

  /**
   * 重置经济系统
   */
  public reset(): void {
    this.gold = 0
    this.gems = 0

    // 保存到localStorage
    this.saveToStorage()

    // 更新玩家数据
    if (this.player) {
      this.player.gold = this.gold
      this.player.gems = this.gems
    }

    // 触发经济系统重置事件
    this.eventManager.emit('ECONOMY_SYSTEM_RESET', {})
  }

  /**
   * 调试：打印经济数据
   */
  public debugPrint(): void {
    logger.log('=== Economy System Debug ===')
    logger.log(`Gold: ${this.gold}`)
    logger.log(`Gems: ${this.gems}`)
    logger.log('============================')
  }
}

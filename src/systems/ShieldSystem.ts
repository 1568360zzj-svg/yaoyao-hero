/**
 * 护盾系统
 * 实现护盾获取、消耗、UI显示、特效等
 */

import { PlayerBattleData } from '../types/BattleTypes'
import { EventManager } from '../managers/EventManager'
import { logger } from '@utils/Logger'

/**
 * 护盾结果接口
 */
export interface ShieldResult {
  shield_gained: number
  shield_remaining: number
  max_shield: number
}

/**
 * 护盾系统类
 */
export class ShieldSystem {
  private eventManager: EventManager
  private player: PlayerBattleData | null

  constructor(eventManager: EventManager) {
    this.eventManager = eventManager
    this.player = null
  }

  /**
   * 设置玩家数据
   */
  public setPlayer(player: PlayerBattleData): void {
    this.player = player
  }

  /**
   * 计算最大护盾
   */
  public calculateMaxShield(): number {
    if (!this.player) {
      return 0
    }

    // 护盾上限为最大HP的50%
    return Math.floor(this.player.max_hp * 0.5)
  }

  /**
   * 添加护盾
   */
  public addShield(amount: number): ShieldResult | null {
    if (!this.player) {
      logger.warn('Player not set')
      return null
    }

    const maxShield = this.calculateMaxShield()
    const actualShield = Math.min(amount, maxShield - this.player.shield)

    if (actualShield <= 0) {
      logger.warn('Shield already at max capacity')
      return null
    }

    this.player.shield += actualShield

    const result: ShieldResult = {
      shield_gained: actualShield,
      shield_remaining: this.player.shield,
      max_shield: maxShield,
    }

    // 触发护盾获得事件
    this.eventManager.emit('SHIELD_GAINED', {
      amount: actualShield,
      current_shield: this.player.shield,
      max_shield: maxShield,
    })

    // 显示护盾获得特效
    this.showShieldGainEffect()

    return result
  }

  /**
   * 扣除护盾
   */
  public deductShield(amount: number): number {
    if (!this.player) {
      return 0
    }

    const actualDeduction = Math.min(this.player.shield, amount)
    this.player.shield -= actualDeduction

    // 检查护盾是否被击破
    if (this.player.shield === 0 && actualDeduction > 0) {
      // 触发护盾破碎事件
      this.eventManager.emit('SHIELD_BROKEN', {
        damage: actualDeduction,
      })

      // 显示护盾破碎特效
      this.showShieldBreakEffect()
    }

    return actualDeduction
  }

  /**
   * 获取当前护盾
   */
  public getCurrentShield(): number {
    if (!this.player) {
      return 0
    }
    return this.player.shield
  }

  /**
   * 获取最大护盾
   */
  public getMaxShield(): number {
    if (!this.player) {
      return 0
    }
    return this.calculateMaxShield()
  }

  /**
   * 获取护盾百分比
   */
  public getShieldPercent(): number {
    if (!this.player) {
      return 0
    }
    const maxShield = this.calculateMaxShield()
    if (maxShield === 0) {
      return 0
    }
    return (this.player.shield / maxShield) * 100
  }

  /**
   * 检查是否有护盾
   */
  public hasShield(): boolean {
    return this.getCurrentShield() > 0
  }

  /**
   * 检查护盾是否已满
   */
  public isShieldFull(): boolean {
    if (!this.player) {
      return false
    }
    return this.player.shield >= this.calculateMaxShield()
  }

  /**
   * 清除护盾
   */
  public clearShield(): void {
    if (!this.player) {
      return
    }

    this.player.shield = 0

    // 触发护盾清除事件
    this.eventManager.emit('SHIELD_CLEARED', {})
  }

  /**
   * 显示护盾获得特效
   */
  public showShieldGainEffect(): void {
    this.eventManager.emit('SHOW_SHIELD_GAIN_EFFECT', {})

    // 触发护盾获得特效事件
    this.eventManager.emit('SHIELD_GAIN_EFFECT_SHOWN', {})
  }

  /**
   * 显示护盾破碎特效
   */
  public showShieldBreakEffect(): void {
    this.eventManager.emit('SHOW_SHIELD_BREAK_EFFECT', {})

    // 触发护盾破碎特效事件
    this.eventManager.emit('SHIELD_BREAK_EFFECT_SHOWN', {})
  }

  /**
   * 显示护盾UI更新
   */
  public updateShieldUI(): void {
    const currentShield = this.getCurrentShield()
    const maxShield = this.getMaxShield()
    const shieldPercent = this.getShieldPercent()

    // 触发护盾UI更新事件
    this.eventManager.emit('SHIELD_UI_UPDATED', {
      current_shield: currentShield,
      max_shield: maxShield,
      shield_percent: shieldPercent,
    })
  }

  /**
   * 回合开始时应用护盾（L006效果）
   */
  public applyShieldOnTurnStart(): void {
    if (!this.player) {
      return
    }

    // L006护盾强化：回合开始获得护盾=最大HPx5%
    const shieldAmount = Math.floor(this.player.max_hp * 0.05)
    this.addShield(shieldAmount)
  }

  /**
   * 重置护盾系统
   */
  public reset(): void {
    if (this.player) {
      this.player.shield = 0
    }

    // 触发护盾系统重置事件
    this.eventManager.emit('SHIELD_SYSTEM_RESET', {})
  }
}

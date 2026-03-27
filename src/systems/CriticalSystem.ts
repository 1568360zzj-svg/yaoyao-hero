/**
 * 暴击系统
 * 实现暴击判定与表现
 */

import { PlayerBattleData } from '../types/BattleTypes'
import { EventManager } from '../managers/EventManager'

/**
 * 暴击结果接口
 */
export interface CriticalResult {
  is_critical: boolean
  damage_multiplier: number
  damage: number
}

/**
 * 暴击系统类
 */
export class CriticalSystem {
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
   * 计算暴击率
   */
  public calculateCritRate(): number {
    if (!this.player) {
      return 0
    }

    // 基础暴击率0%
    let critRate = this.player.crit_rate

    // 触发暴击率计算事件
    this.eventManager.emit('CRIT_RATE_CALCULATED', {
      crit_rate: critRate,
      sources: {
        base: 0,
        player_bonus: this.player.crit_rate,
      },
    })

    return critRate
  }

  /**
   * 检查暴击
   */
  public checkCritical(): boolean {
    const critRate = this.calculateCritRate()
    if (critRate <= 0) {
      return false
    }

    const roll = Math.random() * 100
    const isCritical = roll < critRate

    // 触发暴击检查事件
    this.eventManager.emit('CRIT_CHECKED', {
      crit_rate: critRate,
      roll: roll,
      is_critical: isCritical,
    })

    return isCritical
  }

  /**
   * 计算暴击伤害
   */
  public calculateCriticalDamage(baseDamage: number): CriticalResult {
    const isCritical = this.checkCritical()
    const damageMultiplier = isCritical ? this.player?.crit_multiplier || 2.0 : 1.0
    const damage = Math.floor(baseDamage * damageMultiplier)

    const result: CriticalResult = {
      is_critical: isCritical,
      damage_multiplier: damageMultiplier,
      damage: damage,
    }

    // 触发暴击伤害计算事件
    this.eventManager.emit('CRIT_DAMAGE_CALCULATED', {
      base_damage: baseDamage,
      result: result,
    })

    return result
  }

  /**
   * 获取暴击倍率
   */
  public getCritMultiplier(): number {
    if (!this.player) {
      return 2.0
    }
    return this.player.crit_multiplier
  }

  /**
   * 显示暴击跳字
   */
  public showCriticalDamageNumber(x: number, y: number, damage: number): void {
    this.eventManager.emit('SHOW_DAMAGE_NUMBER', {
      x: x,
      y: y,
      damage: damage,
      color: '#FF0000', // 红色
      is_critical: true,
      scale: 1.5,
      duration: 1200,
    })

    // 触发暴击跳字事件
    this.eventManager.emit('CRIT_DAMAGE_NUMBER_SHOWN', {
      x: x,
      y: y,
      damage: damage,
    })
  }

  /**
   * 显示暴击特效
   */
  public showCriticalEffect(x: number, y: number): void {
    this.eventManager.emit('SHOW_CRITICAL_EFFECT', {
      x: x,
      y: y,
    })

    // 触发暴击特效事件
    this.eventManager.emit('CRIT_EFFECT_SHOWN', {
      x: x,
      y: y,
    })
  }

  /**
   * 播放暴击音效
   */
  public playCriticalSound(): void {
    this.eventManager.emit('PLAY_CRITICAL_SOUND', {})

    // 触发暴击音效事件
    this.eventManager.emit('CRIT_SOUND_PLAYED', {})
  }

  /**
   * 屏幕边缘闪红光
   */
  public flashScreenRed(): void {
    this.eventManager.emit('FLASH_SCREEN_RED', {})

    // 触发屏幕闪红光事件
    this.eventManager.emit('SCREEN_RED_FLASHED', {})
  }

  /**
   * 屏幕震动
   */
  public shakeScreen(): void {
    this.eventManager.emit('SHAKE_SCREEN', {})

    // 触发屏幕震动事件
    this.eventManager.emit('SCREEN_SHAKEN', {})
  }

  /**
   * 完整暴击表现
   */
  public async performCriticalEffect(x: number, y: number, damage: number): Promise<void> {
    // 显示暴击跳字
    this.showCriticalDamageNumber(x, y, damage)

    // 显示暴击特效
    this.showCriticalEffect(x, y)

    // 播放暴击音效
    this.playCriticalSound()

    // 屏幕边缘闪红光
    this.flashScreenRed()

    // 屏幕震动
    this.shakeScreen()

    // 触发完整暴击表现事件
    this.eventManager.emit('CRIT_EFFECT_PERFORMED', {
      x: x,
      y: y,
      damage: damage,
    })
  }

  /**
   * 增加暴击率
   */
  public addCritRate(amount: number): void {
    if (!this.player) {
      return
    }

    this.player.crit_rate = Math.min(80, this.player.crit_rate + amount)

    // 触发暴击率增加事件
    this.eventManager.emit('CRIT_RATE_ADDED', {
      amount: amount,
      new_crit_rate: this.player.crit_rate,
    })
  }

  /**
   * 设置暴击倍率
   */
  public setCritMultiplier(multiplier: number): void {
    if (!this.player) {
      return
    }

    this.player.crit_multiplier = multiplier

    // 触发暴击倍率设置事件
    this.eventManager.emit('CRIT_MULTIPLIER_SET', {
      multiplier: multiplier,
    })
  }

  /**
   * 获取暴击率
   */
  public getCritRate(): number {
    if (!this.player) {
      return 0
    }
    return this.player.crit_rate
  }
}

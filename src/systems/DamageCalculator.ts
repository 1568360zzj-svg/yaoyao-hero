/**
 * 伤害计算系统
 * 实现伤害计算公式、暴击判定、护盾处理、伤害跳字显示
 */

import { Dice, PatternResult, EnemyInstance, PlayerBattleData } from '../types/BattleTypes'
import { EventManager } from '../managers/EventManager'

/**
 * 伤害结果接口
 */
export interface DamageResult {
  base_damage: number
  final_damage: number
  is_critical: boolean
  critical_multiplier: number
  damage_to_shield: number
  damage_to_hp: number
  shield_remaining: number
  hp_remaining: number
  is_lethal: boolean
}

/**
 * 伤害跳字配置
 */
export interface DamageNumberConfig {
  x: number
  y: number
  damage: number
  color: string
  is_critical: boolean
  scale: number
  duration: number
}

/**
 * 伤害计算系统类
 */
export class DamageCalculator {
  private eventManager: EventManager

  constructor(eventManager: EventManager) {
    this.eventManager = eventManager
  }

  /**
   * 计算伤害
   */
  public calculateDamage(
    player: PlayerBattleData,
    dice: Dice[],
    pattern: PatternResult | null,
    target: EnemyInstance
  ): DamageResult {
    // 1. 计算基础伤害（点数总和 x 骰型倍率）
    const diceSum = dice.reduce((sum, d) => sum + d.face, 0)
    const patternMultiplier = pattern ? pattern.multiplier : 1.0
    const baseDamage = Math.floor(diceSum * patternMultiplier)

    // 2. 应用攻击加成
    const atkBonus = player.atk_bonus_percent / 100
    const damageWithBonus = Math.floor(baseDamage * (1 + atkBonus))

    // 3. 减去敌人防御
    const damageAfterDef = Math.max(1, damageWithBonus - target.def)

    // 4. 检查暴击
    const isCritical = this.checkCritical(player.crit_rate)
    const criticalMultiplier = isCritical ? player.crit_multiplier : 1.0
    const damageAfterCrit = Math.floor(damageAfterDef * criticalMultiplier)

    // 5. 处理护盾
    const damageToShield = Math.min(target.shield, damageAfterCrit)
    const damageAfterShield = damageAfterCrit - damageToShield
    const damageToHp = Math.max(0, damageAfterShield)

    // 6. 计算最终伤害
    const finalDamage = damageToHp

    // 7. 检查是否致命
    const isLethal = damageToHp >= target.hp

    const result: DamageResult = {
      base_damage: baseDamage,
      final_damage: finalDamage,
      is_critical: isCritical,
      critical_multiplier: criticalMultiplier,
      damage_to_shield: damageToShield,
      damage_to_hp: damageToHp,
      shield_remaining: Math.max(0, target.shield - damageToShield),
      hp_remaining: Math.max(0, target.hp - damageToHp),
      is_lethal: isLethal,
    }

    // 触发伤害计算完成事件
    this.eventManager.emit('DAMAGE_CALCULATED', {
      player: player,
      dice: dice,
      pattern: pattern,
      target: target,
      result: result,
    })

    return result
  }

  /**
   * 计算玩家受到的伤害
   */
  public calculatePlayerDamage(
    player: PlayerBattleData,
    damage: number
  ): DamageResult {
    // 1. 减去玩家防御
    const damageAfterDef = Math.max(1, damage - player.def)

    // 2. 优先扣除护盾
    const damageToShield = Math.min(player.shield, damageAfterDef)
    const damageToHp = Math.max(0, damageAfterDef - damageToShield)

    // 3. 计算最终伤害
    const finalDamage = damageToHp

    // 4. 检查是否致命
    const isLethal = damageToHp >= player.hp

    const result: DamageResult = {
      base_damage: damage,
      final_damage: finalDamage,
      is_critical: false,
      critical_multiplier: 1.0,
      damage_to_shield: damageToShield,
      damage_to_hp: damageToHp,
      shield_remaining: Math.max(0, player.shield - damageToShield),
      hp_remaining: Math.max(0, player.hp - damageToHp),
      is_lethal: isLethal,
    }

    // 触发玩家受伤事件
    this.eventManager.emit('PLAYER_DAMAGED', {
      damage: damage,
      result: result,
    })

    return result
  }

  /**
   * 检查暴击
   */
  private checkCritical(critRate: number): boolean {
    if (critRate <= 0) return false
    const roll = Math.random() * 100
    return roll < critRate
  }

  /**
   * 应用伤害到敌人
   */
  public applyDamageToEnemy(
    target: EnemyInstance,
    damageResult: DamageResult
  ): void {
    target.hp = damageResult.hp_remaining

    if (damageResult.is_lethal) {
      target.is_alive = false
      this.eventManager.emit('ENEMY_KILLED', {
        enemy: target,
      })
    } else {
      this.eventManager.emit('ENEMY_DAMAGED', {
        enemy: target,
        damage: damageResult,
      })
    }
  }

  /**
   * 应用伤害到玩家
   */
  public applyDamageToPlayer(
    player: PlayerBattleData,
    damageResult: DamageResult
  ): void {
    player.shield = damageResult.shield_remaining
    player.hp = damageResult.hp_remaining

    if (damageResult.is_lethal) {
      this.eventManager.emit('PLAYER_DEAD', {
        player: player,
      })
    }
  }

  /**
   * 治疗玩家
   */
  public healPlayer(player: PlayerBattleData, healAmount: number): void {
    const actualHeal = Math.min(healAmount, player.max_hp - player.hp)
    player.hp += actualHeal

    this.eventManager.emit('PLAYER_HEALED', {
      heal_amount: actualHeal,
      current_hp: player.hp,
      max_hp: player.max_hp,
    })
  }

  /**
   * 完全恢复玩家HP（一一归元效果）
   */
  public fullHealPlayer(player: PlayerBattleData): void {
    const healAmount = player.max_hp - player.hp
    player.hp = player.max_hp

    this.eventManager.emit('PLAYER_FULL_HEALED', {
      heal_amount: healAmount,
      current_hp: player.hp,
      max_hp: player.max_hp,
    })
  }

  /**
   * 添加护盾
   */
  public addShield(player: PlayerBattleData, shieldAmount: number): void {
    const maxShield = Math.floor(player.max_hp * 0.5) // 护盾上限为最大HP的50%
    const actualShield = Math.min(shieldAmount, maxShield - player.shield)
    player.shield += actualShield

    this.eventManager.emit('SHIELD_GAINED', {
      shield_amount: actualShield,
      current_shield: player.shield,
      max_shield: maxShield,
    })
  }

  /**
   * 显示伤害跳字
   */
  public showDamageNumber(config: DamageNumberConfig): void {
    this.eventManager.emit('SHOW_DAMAGE_NUMBER', {
      x: config.x,
      y: config.y,
      damage: config.damage,
      color: config.color,
      is_critical: config.is_critical,
      scale: config.scale,
      duration: config.duration,
    })
  }

  /**
   * 获取伤害跳字颜色
   */
  public getDamageColor(damage: number, multiplier: number): string {
    if (multiplier >= 6.0) {
      return '#FF0000' // 红色（高倍率）
    } else if (multiplier >= 4.0) {
      return '#FF6600' // 橙色
    } else if (multiplier >= 2.0) {
      return '#FFCC00' // 黄色
    } else {
      return '#FFFFFF' // 白色（普通）
    }
  }

  /**
   * 获取伤害跳字缩放比例
   */
  public getDamageScale(multiplier: number): number {
    if (multiplier >= 6.0) {
      return 1.5
    } else if (multiplier >= 4.0) {
      return 1.3
    } else if (multiplier >= 2.0) {
      return 1.1
    } else {
      return 1.0
    }
  }

  /**
   * 获取伤害跳字持续时间
   */
  public getDamageDuration(isCritical: boolean): number {
    return isCritical ? 1200 : 800 // 暴击显示时间更长
  }

  /**
   * 创建伤害跳字配置
   */
  public createDamageNumberConfig(
    x: number,
    y: number,
    damage: number,
    multiplier: number,
    isCritical: boolean
  ): DamageNumberConfig {
    return {
      x: x,
      y: y,
      damage: damage,
      color: this.getDamageColor(damage, multiplier),
      is_critical: isCritical,
      scale: this.getDamageScale(multiplier),
      duration: this.getDamageDuration(isCritical),
    }
  }

  /**
   * 显示暴击特效
   */
  public showCriticalEffect(x: number, y: number): void {
    this.eventManager.emit('SHOW_CRITICAL_EFFECT', {
      x: x,
      y: y,
    })
  }

  /**
   * 显示护盾破碎特效
   */
  public showShieldBreakEffect(x: number, y: number): void {
    this.eventManager.emit('SHOW_SHIELD_BREAK_EFFECT', {
      x: x,
      y: y,
    })
  }

  /**
   * 显示治疗特效
   */
  public showHealEffect(x: number, y: number, healAmount: number): void {
    this.eventManager.emit('SHOW_HEAL_EFFECT', {
      x: x,
      y: y,
      heal_amount: healAmount,
    })
  }

  /**
   * 计算AOE伤害（铜质大锤效果）
   */
  public calculateAOEDamage(
    player: PlayerBattleData,
    dice: Dice[],
    pattern: PatternResult | null,
    targets: EnemyInstance[]
  ): Map<number, DamageResult> {
    const results = new Map<number, DamageResult>()

    targets.forEach(target => {
      const result = this.calculateDamage(player, dice, pattern, target)
      results.set(target.position, result)
    })

    return results
  }

  /**
   * 计算标记伤害（银质飞刃效果）
   */
  public calculateMarkDamage(
    target: EnemyInstance,
    marks: number,
    damageSum: number
  ): number {
    // 每层标记造成累积伤害的50%
    const markDamage = Math.floor(damageSum * 0.5 * marks)
    return markDamage
  }

  /**
   * 计算诅咒伤害（暗质诅咒效果）
   */
  public calculateCurseDamage(
    target: EnemyInstance,
    curseStacks: number
  ): number {
    // 每层诅咒降低10%防御，最低降到0
    const defReduction = Math.min(target.def, target.def * 0.1 * curseStacks)
    return Math.floor(defReduction)
  }
}

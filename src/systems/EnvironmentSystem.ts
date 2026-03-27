/**
 * 环境效果系统
 * 实现4种环境效果：洞窟黑暗、熔岩灼烧、冰冻、深渊侵蚀
 */

import { PlayerBattleData, EnemyInstance } from '../types/BattleTypes'
import { EventManager } from '../managers/EventManager'

/**
 * 环境效果类型枚举
 */
export enum EnvironmentType {
  NONE = 'NONE',
  CAVE_DARKNESS = 'CAVE_DARKNESS', // 洞窟黑暗
  LAVA_BURN = 'LAVA_BURN',         // 熔岩灼烧
  FREEZE = 'FREEZE',                 // 冰冻
  ABYSS_EROSION = 'ABYSS_EROSION', // 深渊侵蚀
}

/**
 * 环境效果配置接口
 */
export interface EnvironmentConfig {
  environment_type: EnvironmentType
  environment_name: string
  description: string
  player_effect: {
    type: string
    value: number
  }
  enemy_effect: {
    type: string
    value: number
  }
}

/**
 * 环境效果系统类
 */
export class EnvironmentSystem {
  private eventManager: EventManager
  private currentEnvironment: EnvironmentType
  private environmentConfigs: Map<EnvironmentType, EnvironmentConfig>
  private effectTurns: number

  constructor(eventManager: EventManager) {
    this.eventManager = eventManager
    this.currentEnvironment = EnvironmentType.NONE
    this.environmentConfigs = new Map()
    this.effectTurns = 0
    this.initEnvironmentConfigs()
  }

  /**
   * 初始化环境效果配置
   */
  private initEnvironmentConfigs(): void {
    // 洞窟黑暗：玩家命中率-20%，敌人攻击力+10%
    this.environmentConfigs.set(EnvironmentType.CAVE_DARKNESS, {
      environment_type: EnvironmentType.CAVE_DARKNESS,
      environment_name: '洞窟黑暗',
      description: '洞窟黑暗笼罩战场，玩家命中率降低，敌人攻击力提升',
      player_effect: {
        type: 'HIT_RATE_DOWN',
        value: -20,
      },
      enemy_effect: {
        type: 'ATK_UP',
        value: 0.1,
      },
    })

    // 熔岩灼烧：玩家每回合受到5点伤害，敌人每回合受到3点伤害
    this.environmentConfigs.set(EnvironmentType.LAVA_BURN, {
      environment_type: EnvironmentType.LAVA_BURN,
      environment_name: '熔岩灼烧',
      description: '熔岩灼烧着战场，双方每回合都会受到灼烧伤害',
      player_effect: {
        type: 'BURN_DAMAGE',
        value: 5,
      },
      enemy_effect: {
        type: 'BURN_DAMAGE',
        value: 3,
      },
    })

    // 冰冻：玩家重掷次数-1，敌人技能冷却+1
    this.environmentConfigs.set(EnvironmentType.FREEZE, {
      environment_type: EnvironmentType.FREEZE,
      environment_name: '冰冻',
      description: '冰冻环境使得重掷困难，敌人技能释放变慢',
      player_effect: {
        type: 'REROLL_COUNT_DOWN',
        value: -1,
      },
      enemy_effect: {
        type: 'SKILL_COoldown_UP',
        value: 1,
      },
    })

    // 深渊侵蚀：玩家防御力-10%，敌人防御力-10%
    this.environmentConfigs.set(EnvironmentType.ABYSS_EROSION, {
      environment_type: EnvironmentType.ABYSS_EROSION,
      environment_name: '深渊侵蚀',
      description: '深渊侵蚀着战场，双方防御力都会降低',
      player_effect: {
        type: 'DEF_DOWN',
        value: -0.1,
      },
      enemy_effect: {
        type: 'DEF_DOWN',
        value: -0.1,
      },
    })
  }

  /**
   * 设置当前环境效果
   */
  public setEnvironment(environmentType: EnvironmentType): void {
    const oldEnvironment = this.currentEnvironment
    this.currentEnvironment = environmentType
    this.effectTurns = 0

    // 触发环境效果变化事件
    this.eventManager.emit('ENVIRONMENT_CHANGED', {
      old_environment: oldEnvironment,
      new_environment: environmentType,
    })

    // 触发环境效果开始事件
    this.eventManager.emit('ENVIRONMENT_STARTED', {
      environment_type: environmentType,
    })
  }

  /**
   * 获取当前环境效果
   */
  public getCurrentEnvironment(): EnvironmentType {
    return this.currentEnvironment
  }

  /**
   * 获取环境效果配置
   */
  public getEnvironmentConfig(environmentType: EnvironmentType): EnvironmentConfig | null {
    return this.environmentConfigs.get(environmentType) || null
  }

  /**
   * 获取当前环境效果配置
   */
  public getCurrentEnvironmentConfig(): EnvironmentConfig | null {
    return this.getEnvironmentConfig(this.currentEnvironment)
  }

  /**
   * 回合开始时应用环境效果
   */
  public applyEnvironmentEffectOnTurnStart(
    player: PlayerBattleData,
    enemies: EnemyInstance[]
  ): void {
    if (this.currentEnvironment === EnvironmentType.NONE) {
      return
    }

    const config = this.environmentConfigs.get(this.currentEnvironment)
    if (!config) {
      return
    }

    this.effectTurns++

    // 应用玩家效果
    this.applyPlayerEffect(player, config)

    // 应用敌人效果
    this.applyEnemyEffect(enemies, config)

    // 触发环境效果回合开始事件
    this.eventManager.emit('ENVIRONMENT_TURN_START', {
      environment_type: this.currentEnvironment,
      turn: this.effectTurns,
    })
  }

  /**
   * 应用玩家效果
   */
  private applyPlayerEffect(player: PlayerBattleData, config: EnvironmentConfig): void {
    switch (config.player_effect.type) {
      case 'HIT_RATE_DOWN':
        // 玩家命中率降低
        // 这里需要在伤害计算时应用
        break

      case 'BURN_DAMAGE':
        // 玩家受到灼烧伤害
        const burnDamage = config.player_effect.value
        player.hp = Math.max(1, player.hp - burnDamage)

        this.eventManager.emit('PLAYER_BURNED', {
          damage: burnDamage,
          current_hp: player.hp,
        })
        break

      case 'REROLL_COUNT_DOWN':
        // 玩家重掷次数减少
        player.reroll_per_round = Math.max(0, player.reroll_per_round + config.player_effect.value)
        break

      case 'DEF_DOWN':
        // 玩家防御力降低
        player.def = Math.floor(player.def * (1 + config.player_effect.value))
        break
    }
  }

  /**
   * 应用敌人效果
   */
  private applyEnemyEffect(enemies: EnemyInstance[], config: EnvironmentConfig): void {
    enemies.forEach(enemy => {
      if (!enemy.is_alive) {
        return
      }

      switch (config.enemy_effect.type) {
        case 'ATK_UP':
          // 敌人攻击力提升
          enemy.atk = Math.floor(enemy.atk * (1 + config.enemy_effect.value))
          break

        case 'BURN_DAMAGE':
          // 敌人受到灼烧伤害
          const burnDamage = config.enemy_effect.value
          enemy.hp = Math.max(1, enemy.hp - burnDamage)

          this.eventManager.emit('ENEMY_BURNED', {
            enemy_id: enemy.enemy_id,
            damage: burnDamage,
            current_hp: enemy.hp,
          })
          break

        case 'SKILL_COoldown_UP':
          // 敌人技能冷却增加
          for (const skillId in enemy.skill_cooldowns) {
            enemy.skill_cooldowns[skillId] += config.enemy_effect.value
          }
          break

        case 'DEF_DOWN':
          // 敌人防御力降低
          enemy.def = Math.floor(enemy.def * (1 + config.enemy_effect.value))
          break
      }
    })
  }

  /**
   * 清除环境效果
   */
  public clearEnvironment(): void {
    const oldEnvironment = this.currentEnvironment
    this.currentEnvironment = EnvironmentType.NONE
    this.effectTurns = 0

    // 触发环境效果清除事件
    this.eventManager.emit('ENVIRONMENT_CLEARED', {
      old_environment: oldEnvironment,
    })
  }

  /**
   * 检查是否有环境效果
   */
  public hasEnvironment(): boolean {
    return this.currentEnvironment !== EnvironmentType.NONE
  }

  /**
   * 获取环境效果持续回合数
   */
  public getEffectTurns(): number {
    return this.effectTurns
  }

  /**
   * 重置环境效果系统
   */
  public reset(): void {
    this.currentEnvironment = EnvironmentType.NONE
    this.effectTurns = 0

    // 触发环境效果系统重置事件
    this.eventManager.emit('ENVIRONMENT_SYSTEM_RESET', {})
  }
}

/**
 * 升级系统
 * 实现Roguelike局内升级系统，包括经验值、升级选项池、权重动态修正等
 */

import { PlayerBattleData, UpgradeCategory, EnemyType } from '../types/BattleTypes'
import { EventManager } from '../managers/EventManager'
import { logger } from '@utils/Logger'

/**
 * 升级配置接口
 */
export interface UpgradeConfig {
  upgrade_id: string
  category: UpgradeCategory
  name: string
  desc: string
  effect: any
  weight: number
  max_pick: number
}

/**
 * 升级结果接口
 */
export interface UpgradeResult {
  upgrade_id: string
  category: UpgradeCategory
  name: string
  desc: string
  effect: any
}

/**
 * 升级系统类
 */
export class UpgradeSystem {
  private eventManager: EventManager
  private player: PlayerBattleData | null
  private upgradeConfigs: Map<string, UpgradeConfig>
  private materialUpgradeCounts: Map<string, number>

  constructor(eventManager: EventManager) {
    this.eventManager = eventManager
    this.player = null
    this.upgradeConfigs = new Map()
    this.materialUpgradeCounts = new Map()
    this.initUpgradeConfigs()
  }

  /**
   * 初始化升级配置
   */
  private initUpgradeConfigs(): void {
    // 基础强化选项（6个）
    this.addUpgradeConfig({
      upgrade_id: 'L001',
      category: UpgradeCategory.BASIC,
      name: '生命强化',
      desc: '最大HP+15%',
      effect: { type: 'MAX_HP_BONUS', value: 0.15 },
      weight: 10,
      max_pick: 3,
    })

    this.addUpgradeConfig({
      upgrade_id: 'L002',
      category: UpgradeCategory.BASIC,
      name: '攻击强化',
      desc: '基础攻击力+10%',
      effect: { type: 'ATK_BONUS', value: 0.1 },
      weight: 10,
      max_pick: 3,
    })

    this.addUpgradeConfig({
      upgrade_id: 'L003',
      category: UpgradeCategory.BASIC,
      name: '骰子解锁',
      desc: '骰子数量+1',
      effect: { type: 'DICE_COUNT', value: 1 },
      weight: 8,
      max_pick: 2,
    })

    this.addUpgradeConfig({
      upgrade_id: 'L004',
      category: UpgradeCategory.BASIC,
      name: '重掷强化',
      desc: '每回合重掷次数+1',
      effect: { type: 'REROLL_COUNT', value: 1 },
      weight: 10,
      max_pick: 3,
    })

    this.addUpgradeConfig({
      upgrade_id: 'L005',
      category: UpgradeCategory.BASIC,
      name: '暴击强化',
      desc: '暴击率+8%',
      effect: { type: 'CRIT_RATE', value: 8 },
      weight: 8,
      max_pick: 3,
    })

    this.addUpgradeConfig({
      upgrade_id: 'L006',
      category: UpgradeCategory.BASIC,
      name: '护盾强化',
      desc: '回合开始获得护盾=最大HPx5%',
      effect: { type: 'SHIELD_ON_TURN', value: 0.05 },
      weight: 8,
      max_pick: 3,
    })

    // 材质流派强化选项（12个）
    const materials = ['IRON', 'STEEL', 'COPPER', 'SILVER', 'GOLD', 'DARK']
    materials.forEach(material => {
      this.addUpgradeConfig({
        upgrade_id: `M001_${material}`,
        category: UpgradeCategory.MATERIAL,
        name: `${material}强化`,
        desc: `${material}材质效果+20%`,
        effect: { type: 'MATERIAL_BONUS', material: material, value: 0.2 },
        weight: 8,
        max_pick: 2,
      })

      this.addUpgradeConfig({
        upgrade_id: `M002_${material}`,
        category: UpgradeCategory.MATERIAL,
        name: `${material}精通`,
        desc: `${material}材质效果触发概率+10%`,
        effect: { type: 'MATERIAL_TRIGGER_BONUS', material: material, value: 0.1 },
        weight: 6,
        max_pick: 2,
      })
    })

    // 骰型专项强化选项（6个）
    const patterns = ['P001', 'P002', 'P003', 'P004', 'P005', 'P006']
    patterns.forEach(pattern => {
      this.addUpgradeConfig({
        upgrade_id: `P001_${pattern}`,
        category: UpgradeCategory.PATTERN,
        name: `${pattern}强化`,
        desc: `${pattern}骰型倍率+0.5`,
        effect: { type: 'PATTERN_BONUS', pattern: pattern, value: 0.5 },
        weight: 7,
        max_pick: 2,
      })
    })

    // 附魔选项（3个）
    this.addUpgradeConfig({
      upgrade_id: 'E101',
      category: UpgradeCategory.ENCHANT,
      name: '附魔槽位',
      desc: '所有骰子附魔槽位+1',
      effect: { type: 'ENCHANT_SLOT', value: 1 },
      weight: 5,
      max_pick: 1,
    })

    this.addUpgradeConfig({
      upgrade_id: 'E102',
      category: UpgradeCategory.ENCHANT,
      name: '附魔强化',
      desc: '所有附魔效果+15%',
      effect: { type: 'ENCHANT_BONUS', value: 0.15 },
      weight: 5,
      max_pick: 1,
    })

    this.addUpgradeConfig({
      upgrade_id: 'E103',
      category: UpgradeCategory.ENCHANT,
      name: '附魔触发',
      desc: '附魔触发概率+10%',
      effect: { type: 'ENCHANT_TRIGGER_BONUS', value: 0.1 },
      weight: 5,
      max_pick: 1,
    })
  }

  /**
   * 添加升级配置
   */
  private addUpgradeConfig(config: UpgradeConfig): void {
    this.upgradeConfigs.set(config.upgrade_id, config)
  }

  /**
   * 设置玩家数据
   */
  public setPlayer(player: PlayerBattleData): void {
    this.player = player
  }

  /**
   * 击杀敌人获得经验
   */
  public gainExp(enemyType: EnemyType): number {
    if (!this.player) {
      logger.warn('Player not set')
      return 0
    }

    let expGain = 0

    switch (enemyType) {
      case EnemyType.NORMAL:
        expGain = 10
        break
      case EnemyType.ELITE:
        expGain = 30
        break
      case EnemyType.BOSS:
        expGain = 100
        break
    }

    this.player.exp += expGain

    // 触发经验获得事件
    this.eventManager.emit('EXP_GAINED', {
      amount: expGain,
      current_exp: this.player.exp,
      exp_to_next: this.player.exp_to_next,
    })

    // 检查是否升级
    this.checkLevelUp()

    return expGain
  }

  /**
   * 检查是否升级
   */
  private checkLevelUp(): boolean {
    if (!this.player) {
      return false
    }

    if (this.player.exp >= this.player.exp_to_next) {
      this.player.exp -= this.player.exp_to_next
      this.player.level++
      this.player.exp_to_next = 50 + this.player.level * 30

      // 触发升级事件
      this.eventManager.emit('LEVEL_UP', {
        level: this.player.level,
        exp_to_next: this.player.exp_to_next,
      })

      return true
    }

    return false
  }

  /**
   * 获取升级选项
   */
  public getUpgradeOptions(count: number = 3): UpgradeConfig[] {
    const availableOptions = this.getAvailableUpgradeOptions()
    const weightedOptions = this.applyWeightModifiers(availableOptions)
    const selectedOptions = this.randomSelectOptions(weightedOptions, count)

    return selectedOptions
  }

  /**
   * 获取可用的升级选项
   */
  private getAvailableUpgradeOptions(): UpgradeConfig[] {
    const available: UpgradeConfig[] = []

    this.upgradeConfigs.forEach(config => {
      // 检查是否达到最大选择次数
      const currentPickCount = this.getCurrentPickCount(config.upgrade_id)
      if (currentPickCount >= config.max_pick) {
        return
      }

      // 检查是否满足条件
      if (this.checkUpgradeCondition(config)) {
        available.push(config)
      }
    })

    return available
  }

  /**
   * 检查升级条件
   */
  private checkUpgradeCondition(config: UpgradeConfig): boolean {
    if (!this.player) {
      return false
    }

    // 基础强化选项
    if (config.category === UpgradeCategory.BASIC) {
      return true
    }

    // 材质流派强化选项
    if (config.category === UpgradeCategory.MATERIAL) {
      return true
    }

    // 骰型专项强化选项
    if (config.category === UpgradeCategory.PATTERN) {
      return true
    }

    // 附魔选项
    if (config.category === UpgradeCategory.ENCHANT) {
      return true
    }

    return true
  }

  /**
   * 应用权重动态修正
   */
  private applyWeightModifiers(options: UpgradeConfig[]): UpgradeConfig[] {
    const modifiedOptions = options.map(option => {
      let modifiedWeight = option.weight

      // 材质强化权重修正：已选某材质强化>=2次时该材质权重x1.5
      if (option.category === UpgradeCategory.MATERIAL) {
        const material = option.effect.material
        const upgradeCount = this.materialUpgradeCounts.get(material) || 0
        if (upgradeCount >= 2) {
          modifiedWeight *= 1.5
        }
      }

      // 骰子数量权重修正：玩家骰子数量<推荐数量时L003权重x3.0
      if (option.upgrade_id === 'L003' && this.player) {
        if (this.player.max_dice_count < 4) {
          modifiedWeight *= 3.0
        }
      }

      // 重掷次数权重修正：玩家重掷次数<2时L004权重x2.0
      if (option.upgrade_id === 'L004' && this.player) {
        if (this.player.reroll_per_round < 2) {
          modifiedWeight *= 2.0
        }
      }

      // Boss关卡前1级时骰型专项强化权重x2.0
      if (option.category === UpgradeCategory.PATTERN) {
        // 这里需要检查是否Boss关卡前1级
        // 暂时不实现
      }

      // 玩家HP<30%时L001权重x2.0
      if (option.upgrade_id === 'L001' && this.player) {
        const hpPercent = this.player.hp / this.player.max_hp
        if (hpPercent < 0.3) {
          modifiedWeight *= 2.0
        }
      }

      return { ...option, weight: modifiedWeight }
    })

    return modifiedOptions
  }

  /**
   * 随机选择升级选项
   */
  private randomSelectOptions(options: UpgradeConfig[], count: number): UpgradeConfig[] {
    if (options.length <= count) {
      return options
    }

    const selected: UpgradeConfig[] = []
    const remainingOptions = [...options]

    for (let i = 0; i < count; i++) {
      const totalWeight = remainingOptions.reduce((sum, opt) => sum + opt.weight, 0)
      let random = Math.random() * totalWeight

      for (let j = 0; j < remainingOptions.length; j++) {
        random -= remainingOptions[j].weight
        if (random <= 0) {
          selected.push(remainingOptions[j])
          remainingOptions.splice(j, 1)
          break
        }
      }
    }

    return selected
  }

  /**
   * 应用升级效果
   */
  public applyUpgrade(upgradeId: string): UpgradeResult | null {
    const config = this.upgradeConfigs.get(upgradeId)
    if (!config || !this.player) {
      return null
    }

    // 应用升级效果
    switch (config.effect.type) {
      case 'MAX_HP_BONUS':
        this.player.max_hp = Math.floor(this.player.max_hp * (1 + config.effect.value))
        this.player.hp = Math.min(this.player.hp + Math.floor(this.player.max_hp * config.effect.value), this.player.max_hp)
        break

      case 'ATK_BONUS':
        this.player.atk_bonus_percent += Math.floor(config.effect.value * 100)
        break

      case 'DICE_COUNT':
        this.player.max_dice_count = Math.min(5, this.player.max_dice_count + config.effect.value)
        break

      case 'REROLL_COUNT':
        this.player.reroll_per_round += config.effect.value
        break

      case 'CRIT_RATE':
        this.player.crit_rate = Math.min(80, this.player.crit_rate + config.effect.value)
        break

      case 'SHIELD_ON_TURN':
        // 这里需要在回合开始时应用护盾
        // 暂时只记录效果
        break

      case 'MATERIAL_BONUS':
        // 材质强化效果
        const material = config.effect.material
        const currentCount = this.materialUpgradeCounts.get(material) || 0
        this.materialUpgradeCounts.set(material, currentCount + 1)
        break

      case 'MATERIAL_TRIGGER_BONUS':
        // 材质触发概率提升
        break

      case 'PATTERN_BONUS':
        // 骰型倍率提升
        this.player.pattern_multiplier_bonus[config.effect.pattern] =
          (this.player.pattern_multiplier_bonus[config.effect.pattern] || 0) + config.effect.value
        break

      case 'ENCHANT_SLOT':
        // 附魔槽位提升
        this.player.dice.forEach(dice => {
          dice.enchant_slots = Math.min(3, dice.enchant_slots + config.effect.value)
        })
        break

      case 'ENCHANT_BONUS':
        // 附魔效果提升
        break

      case 'ENCHANT_TRIGGER_BONUS':
        // 附魔触发概率提升
        break
    }

    // 触发升级应用事件
    this.eventManager.emit('UPGRADE_APPLIED', {
      upgrade_id: upgradeId,
      effect: config.effect,
    })

    return {
      upgrade_id: upgradeId,
      category: config.category,
      name: config.name,
      desc: config.desc,
      effect: config.effect,
    }
  }

  /**
   * 获取当前选择次数
   */
  private getCurrentPickCount(upgradeId: string): number {
    // 这里需要从玩家数据中获取已选次数
    // 暂时返回0
    return 0
  }

  /**
   * 获取升级配置
   */
  public getUpgradeConfig(upgradeId: string): UpgradeConfig | null {
    return this.upgradeConfigs.get(upgradeId) || null
  }

  /**
   * 获取所有升级配置
   */
  public getAllUpgradeConfigs(): UpgradeConfig[] {
    return Array.from(this.upgradeConfigs.values())
  }

  /**
   * 重置升级系统
   */
  public reset(): void {
    this.materialUpgradeCounts.clear()

    // 触发升级系统重置事件
    this.eventManager.emit('UPGRADE_SYSTEM_RESET', {})
  }
}

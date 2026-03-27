/**
 * 附魔系统
 * 实现12种附魔效果逻辑
 */

import { Enchant, EnchantRarity, EnchantTriggerType, Dice, PlayerBattleData } from '../types/BattleTypes'
import { EventManager } from '../managers/EventManager'
import { logger } from '@utils/Logger'

/**
 * 附魔配置接口
 */
export interface EnchantConfig {
  enchant_id: string
  enchant_name: string
  rarity: EnchantRarity
  trigger_type: EnchantTriggerType
  description: string
  unlock_condition: {
    type: string
    value: number
  }
  weight: number
}

/**
 * 附魔效果结果接口
 */
export interface EnchantEffectResult {
  enchant_id: string
  effect_type: string
  dice_index?: number
  new_face?: number
  damage_bonus?: number
  heal_amount?: number
  shield_amount?: number
  gold_bonus?: number
  reroll_returned?: boolean
}

/**
 * 附魔系统类
 */
export class EnchantSystem {
  private eventManager: EventManager
  private enchantConfigs: Map<string, EnchantConfig>
  private unlockedEnchants: Set<string>
  private rerollCount: number

  constructor(eventManager: EventManager) {
    this.eventManager = eventManager
    this.enchantConfigs = new Map()
    this.unlockedEnchants = new Set()
    this.rerollCount = 0
  }

  /**
   * 加载附魔配置
   */
  public loadEnchantConfigs(configs: EnchantConfig[]): void {
    configs.forEach(config => {
      this.enchantConfigs.set(config.enchant_id, config)
    })

    // 触发附魔配置加载完成事件
    this.eventManager.emit('ENCHANT_CONFIGS_LOADED', {
      count: this.enchantConfigs.size,
    })
  }

  /**
   * 触发附魔效果
   */
  public async triggerEnchantEffect(
    triggerType: EnchantTriggerType,
    dice: Dice,
    player: PlayerBattleData,
    allDice: Dice[],
    rerollCount: number
  ): Promise<EnchantEffectResult[]> {
    const results: EnchantEffectResult[] = []

    for (const enchant of dice.enchants) {
      if (enchant.trigger_type !== triggerType) {
        continue
      }

      if (enchant.is_triggered_this_turn) {
        continue
      }

      const result = await this.executeEnchantEffect(
        enchant,
        dice,
        player,
        allDice,
        rerollCount
      )

      if (result) {
        results.push(result)
        enchant.is_triggered_this_turn = true
      }
    }

    return results
  }

  /**
   * 执行附魔效果
   */
  private async executeEnchantEffect(
    enchant: Enchant,
    dice: Dice,
    player: PlayerBattleData,
    allDice: Dice[],
    rerollCount: number
  ): Promise<EnchantEffectResult | null> {
    switch (enchant.enchant_id) {
      case 'E001':
        return this.executeMagnetEffect(dice)
      case 'E002':
        return this.executeStepUpEffect(dice)
      case 'E003':
        return this.executeStepDownEffect(dice)
      case 'E004':
        return this.executeMirrorEffect(dice, allDice)
      case 'E005':
        return this.executeLockAnchorEffect(dice, player)
      case 'E006':
        return this.executeComboMarkEffect(dice)
      case 'E007':
        return this.executeCritDiceEffect(dice)
      case 'E008':
        return this.executeEchoEffect(dice, rerollCount)
      case 'E009':
        return this.executeGreedEffect(dice, player)
      case 'E010':
        return this.executeGuardianEffect(dice, player)
      case 'E011':
        return this.executeSacrificeEffect(dice, player)
      case 'E012':
        return this.executeCopyEffect(dice, allDice)
      default:
        return null
    }
  }

  /**
   * E001 磁铁：重掷时结果只会是1或6
   */
  private async executeMagnetEffect(dice: Dice): Promise<EnchantEffectResult> {
    const newFace = Math.random() < 0.5 ? 1 : 6
    dice.face = newFace

    this.eventManager.emit('ENCHANT_EFFECT_TRIGGERED', {
      enchant_id: 'E001',
      effect_type: 'MAGNET',
      dice_index: dice.index,
      new_face: newFace,
    })

    return {
      enchant_id: 'E001',
      effect_type: 'MAGNET',
      dice_index: dice.index,
      new_face: newFace,
    }
  }

  /**
   * E002 阶梯·上：重掷后点数只会>=当前点数
   */
  private async executeStepUpEffect(dice: Dice): Promise<EnchantEffectResult> {
    const currentFace = dice.last_face || dice.face
    const minFace = Math.max(currentFace, 1)
    const maxFace = 6
    const newFace = Math.floor(Math.random() * (maxFace - minFace + 1)) + minFace
    dice.face = newFace

    this.eventManager.emit('ENCHANT_EFFECT_TRIGGERED', {
      enchant_id: 'E002',
      effect_type: 'STEP_UP',
      dice_index: dice.index,
      new_face: newFace,
    })

    return {
      enchant_id: 'E002',
      effect_type: 'STEP_UP',
      dice_index: dice.index,
      new_face: newFace,
    }
  }

  /**
   * E003 阶梯·下：重掷后点数只会<=当前点数
   */
  private async executeStepDownEffect(dice: Dice): Promise<EnchantEffectResult> {
    const currentFace = dice.last_face || dice.face
    const minFace = 1
    const maxFace = Math.min(currentFace, 6)
    const newFace = Math.floor(Math.random() * (maxFace - minFace + 1)) + minFace
    dice.face = newFace

    this.eventManager.emit('ENCHANT_EFFECT_TRIGGERED', {
      enchant_id: 'E003',
      effect_type: 'STEP_DOWN',
      dice_index: dice.index,
      new_face: newFace,
    })

    return {
      enchant_id: 'E003',
      effect_type: 'STEP_DOWN',
      dice_index: dice.index,
      new_face: newFace,
    }
  }

  /**
   * E004 镜像：首次重掷时其他骰子同步
   */
  private async executeMirrorEffect(dice: Dice, allDice: Dice[]): Promise<EnchantEffectResult> {
    if (this.rerollCount !== 1) {
      return null
    }

    const newFace = dice.face
    allDice.forEach(d => {
      if (d.index !== dice.index && !d.is_locked) {
        d.face = newFace
      }
    })

    this.eventManager.emit('ENCHANT_EFFECT_TRIGGERED', {
      enchant_id: 'E004',
      effect_type: 'MIRROR',
      dice_index: dice.index,
      new_face: newFace,
    })

    return {
      enchant_id: 'E004',
      effect_type: 'MIRROR',
      dice_index: dice.index,
      new_face: newFace,
    }
  }

  /**
   * E005 锁定锚：回合开始自动锁定+点数+2
   */
  private async executeLockAnchorEffect(dice: Dice, player: PlayerBattleData): Promise<EnchantEffectResult> {
    dice.is_locked = true
    const newFace = Math.min(dice.face + 2, 6)
    dice.face = newFace

    this.eventManager.emit('ENCHANT_EFFECT_TRIGGERED', {
      enchant_id: 'E005',
      effect_type: 'LOCK_ANCHOR',
      dice_index: dice.index,
      new_face: newFace,
    })

    return {
      enchant_id: 'E005',
      effect_type: 'LOCK_ANCHOR',
      dice_index: dice.index,
      new_face: newFace,
    }
  }

  /**
   * E006 连击印记：材质效果额外触发1次
   */
  private async executeComboMarkEffect(dice: Dice): Promise<EnchantEffectResult> {
    this.eventManager.emit('ENCHANT_EFFECT_TRIGGERED', {
      enchant_id: 'E006',
      effect_type: 'COMBO_MARK',
      dice_index: dice.index,
    })

    return {
      enchant_id: 'E006',
      effect_type: 'COMBO_MARK',
      dice_index: dice.index,
    }
  }

  /**
   * E007 暴击骰：该骰子点数x1.5
   */
  private async executeCritDiceEffect(dice: Dice): Promise<EnchantEffectResult> {
    const damageBonus = Math.floor(dice.face * 0.5)

    this.eventManager.emit('ENCHANT_EFFECT_TRIGGERED', {
      enchant_id: 'E007',
      effect_type: 'CRIT_DICE',
      dice_index: dice.index,
      damage_bonus: damageBonus,
    })

    return {
      enchant_id: 'E007',
      effect_type: 'CRIT_DICE',
      dice_index: dice.index,
      damage_bonus: damageBonus,
    }
  }

  /**
   * E008 回响：重掷>=2次时攻击后返还1次
   */
  private async executeEchoEffect(dice: Dice, rerollCount: number): Promise<EnchantEffectResult | null> {
    if (rerollCount < 2) {
      return null
    }

    this.eventManager.emit('ENCHANT_EFFECT_TRIGGERED', {
      enchant_id: 'E008',
      effect_type: 'ECHO',
      dice_index: dice.index,
      reroll_returned: true,
    })

    return {
      enchant_id: 'E008',
      effect_type: 'ECHO',
      dice_index: dice.index,
      reroll_returned: true,
    }
  }

  /**
   * E009 贪婪：骰子为6时金币+50%
   */
  private async executeGreedEffect(dice: Dice, player: PlayerBattleData): Promise<EnchantEffectResult | null> {
    if (dice.face !== 6) {
      return null
    }

    const goldBonus = Math.floor(player.gold * 0.5)

    this.eventManager.emit('ENCHANT_EFFECT_TRIGGERED', {
      enchant_id: 'E009',
      effect_type: 'GREED',
      dice_index: dice.index,
      gold_bonus: goldBonus,
    })

    return {
      enchant_id: 'E009',
      effect_type: 'GREED',
      dice_index: dice.index,
      gold_bonus: goldBonus,
    }
  }

  /**
   * E010 守护：骰子偶数时获得护盾
   */
  private async executeGuardianEffect(dice: Dice, player: PlayerBattleData): Promise<EnchantEffectResult | null> {
    if (dice.face % 2 !== 0) {
      return null
    }

    const shieldAmount = Math.floor(player.max_hp * 0.05)

    this.eventManager.emit('ENCHANT_EFFECT_TRIGGERED', {
      enchant_id: 'E010',
      effect_type: 'GUARDIAN',
      dice_index: dice.index,
      shield_amount: shieldAmount,
    })

    return {
      enchant_id: 'E010',
      effect_type: 'GUARDIAN',
      dice_index: dice.index,
      shield_amount: shieldAmount,
    }
  }

  /**
   * E011 献祭：消耗10%HP，该骰子点数翻倍
   */
  private async executeSacrificeEffect(dice: Dice, player: PlayerBattleData): Promise<EnchantEffectResult> {
    const hpCost = Math.floor(player.max_hp * 0.1)
    player.hp = Math.max(1, player.hp - hpCost)

    const damageBonus = dice.face

    this.eventManager.emit('ENCHANT_EFFECT_TRIGGERED', {
      enchant_id: 'E011',
      effect_type: 'SACRIFICE',
      dice_index: dice.index,
      damage_bonus: damageBonus,
    })

    return {
      enchant_id: 'E011',
      effect_type: 'SACRIFICE',
      dice_index: dice.index,
      damage_bonus: damageBonus,
    }
  }

  /**
   * E012 复制：战斗开始时复制相邻骰子附魔
   */
  private async executeCopyEffect(dice: Dice, allDice: Dice[]): Promise<EnchantEffectResult> {
    const leftDice = allDice.find(d => d.index === dice.index - 1)
    const rightDice = allDice.find(d => d.index === dice.index + 1)

    if (leftDice && leftDice.enchants.length > 0) {
      const enchantToCopy = leftDice.enchants[0]
      if (dice.enchants.length < dice.enchant_slots) {
        dice.enchants.push({ ...enchantToCopy })
      }
    }

    if (rightDice && rightDice.enchants.length > 0) {
      const enchantToCopy = rightDice.enchants[0]
      if (dice.enchants.length < dice.enchant_slots) {
        dice.enchants.push({ ...enchantToCopy })
      }
    }

    this.eventManager.emit('ENCHANT_EFFECT_TRIGGERED', {
      enchant_id: 'E012',
      effect_type: 'COPY',
      dice_index: dice.index,
    })

    return {
      enchant_id: 'E012',
      effect_type: 'COPY',
      dice_index: dice.index,
    }
  }

  /**
   * 重置附魔触发状态
   */
  public resetEnchantTriggerState(dice: Dice): void {
    dice.enchants.forEach(enchant => {
      enchant.is_triggered_this_turn = false
    })
  }

  /**
   * 设置重掷次数
   */
  public setRerollCount(count: number): void {
    this.rerollCount = count
  }

  /**
   * 获取附魔配置
   */
  public getEnchantConfig(enchantId: string): EnchantConfig | null {
    return this.enchantConfigs.get(enchantId) || null
  }

  /**
   * 获取所有附魔配置
   */
  public getAllEnchantConfigs(): EnchantConfig[] {
    return Array.from(this.enchantConfigs.values())
  }

  /**
   * 检查附魔是否解锁
   */
  public isEnchantUnlocked(enchantId: string): boolean {
    return this.unlockedEnchants.has(enchantId)
  }

  /**
   * 解锁附魔
   */
  public unlockEnchant(enchantId: string): boolean {
    if (this.unlockedEnchants.has(enchantId)) {
      logger.warn(`Enchant already unlocked: ${enchantId}`)
      return false
    }

    this.unlockedEnchants.add(enchantId)

    this.eventManager.emit('ENCHANT_UNLOCKED', {
      enchant_id: enchantId,
    })

    return true
  }

  /**
   * 获取已解锁的附魔列表
   */
  public getUnlockedEnchants(): string[] {
    return Array.from(this.unlockedEnchants)
  }

  /**
   * 随机抽取附魔
   */
  public randomEnchant(): EnchantConfig | null {
    const unlockedEnchants = this.getUnlockedEnchants()
    if (unlockedEnchants.length === 0) {
      return null
    }

    // 根据权重随机抽取
    const weights = unlockedEnchants.map(id => {
      const config = this.enchantConfigs.get(id)
      return config ? config.weight : 1
    })

    const totalWeight = weights.reduce((sum, w) => sum + w, 0)
    let random = Math.random() * totalWeight

    for (let i = 0; i < unlockedEnchants.length; i++) {
      random -= weights[i]
      if (random <= 0) {
        return this.enchantConfigs.get(unlockedEnchants[i]) || null
      }
    }

    return this.enchantConfigs.get(unlockedEnchants[0]) || null
  }
}

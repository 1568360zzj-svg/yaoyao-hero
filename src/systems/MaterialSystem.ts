/**
 * 材质系统
 * 实现6种材质的攻击效果逻辑
 */

import { MaterialType, Dice, EnemyInstance, PlayerBattleData } from '../types/BattleTypes'
import { EventManager } from '../managers/EventManager'
import { DamageCalculator } from './DamageCalculator'
import { logger } from '@utils/Logger'

/**
 * 材质效果接口
 */
export interface MaterialEffect {
  type: 'DAMAGE' | 'HEAL' | 'SHIELD' | 'DEBUFF' | 'BUFF' | 'DOT' | 'AOE'
  value: number
  target: 'SINGLE' | 'ALL'
  duration?: number
}

/**
 * 材质配置接口
 */
export interface MaterialConfig {
  material_id: string
  material_name: string
  material_color: string
  material_description: string
  unlock_condition: {
    type: string
    value: number
  }
  unlock_cost: {
    gold: number
    gems: number
  }
  effect: {
    trigger_type: string
    damage_percent?: number
    damage_formula?: string
    damage_bonus_percent?: number
    aoe_damage_percent?: number
    mark_max_stacks?: number
    mark_damage_percent?: number
    heal_percent?: number
    heal_formula?: string
    def_reduction_percent?: number
    def_reduction_max_stacks?: number
    def_reduction_formula?: string
  }
  dice_images: {
    [key: string]: string
  }
  effect_vfx: string
}

/**
 * 材质效果结果接口
 */
export interface MaterialEffectResult {
  material_id: string
  effect_type: string
  damage?: number
  heal?: number
  target_ids?: string[]
  vfx?: string
}

/**
 * 材质系统类
 */
export class MaterialSystem {
  private eventManager: EventManager
  private damageCalculator: DamageCalculator
  private materialConfigs: Map<string, MaterialConfig>
  private unlockedMaterials: Set<string>
  private equippedMaterial: MaterialType

  constructor(eventManager: EventManager, damageCalculator: DamageCalculator) {
    this.eventManager = eventManager
    this.damageCalculator = damageCalculator
    this.materialConfigs = new Map()
    this.unlockedMaterials = new Set()
    this.equippedMaterial = MaterialType.IRON // 默认铁质

    // 默认解锁铁质
    this.unlockedMaterials.add('IRON')
  }

  /**
   * 加载材质配置
   */
  public loadMaterialConfigs(configs: MaterialConfig[]): void {
    configs.forEach(config => {
      this.materialConfigs.set(config.material_id, config)
    })

    // 触发材质配置加载完成事件
    this.eventManager.emit('MATERIAL_CONFIGS_LOADED', {
      count: this.materialConfigs.size,
    })
  }

  /**
   * 触发材质效果
   */
  public async triggerMaterialEffect(
    triggerType: string,
    dice: Dice,
    player: PlayerBattleData,
    target: EnemyInstance,
    allEnemies: EnemyInstance[],
    baseDamage: number
  ): Promise<MaterialEffectResult | null> {
    const materialId = dice.material
    const config = this.materialConfigs.get(materialId)

    if (!config) {
      logger.warn(`Material config not found: ${materialId}`)
      return null
    }

    // 检查触发类型是否匹配
    if (config.effect.trigger_type !== triggerType) {
      return null
    }

    // 根据材质类型触发不同的效果
    let result: MaterialEffectResult | null = null

    switch (materialId) {
      case 'IRON':
        result = await this.triggerIronEffect(dice, target, baseDamage)
        break
      case 'STEEL':
        result = await this.triggerSteelEffect(dice, target, baseDamage)
        break
      case 'COPPER':
        result = await this.triggerCopperEffect(dice, player, allEnemies, baseDamage)
        break
      case 'SILVER':
        result = await this.triggerSilverEffect(dice, target, baseDamage)
        break
      case 'GOLD':
        result = await this.triggerGoldEffect(dice, player, baseDamage)
        break
      case 'DARK':
        result = await this.triggerDarkEffect(dice, target, baseDamage)
        break
    }

    if (result) {
      // 触发材质效果触发事件
      this.eventManager.emit('MATERIAL_EFFECT_TRIGGERED', {
        material_id: materialId,
        effect_type: result.effect_type,
        result: result,
      })
    }

    return result
  }

  /**
   * 铁质·剑气效果：每次重掷后触发额外伤害
   */
  private async triggerIronEffect(
    dice: Dice,
    target: EnemyInstance,
    baseDamage: number
  ): Promise<MaterialEffectResult> {
    const config = this.materialConfigs.get('IRON')!
    const extraDamage = Math.floor(baseDamage * config.effect.damage_percent!)

    // 应用额外伤害
    target.hp = Math.max(0, target.hp - extraDamage)

    // 播放剑气特效
    this.eventManager.emit('SHOW_MATERIAL_VFX', {
      vfx: config.effect_vfx,
      target_id: target.enemy_id,
    })

    return {
      material_id: 'IRON',
      effect_type: 'EXTRA_DAMAGE',
      damage: extraDamage,
      target_ids: [target.enemy_id],
      vfx: config.effect_vfx,
    }
  }

  /**
   * 钢质·巨剑效果：达成骰型时伤害+50%
   */
  private async triggerSteelEffect(
    _dice: Dice,
    target: EnemyInstance,
    baseDamage: number
  ): Promise<MaterialEffectResult> {
    const config = this.materialConfigs.get('STEEL')!
    const bonusDamage = Math.floor(baseDamage * config.effect.damage_bonus_percent!)

    // 对目标造成额外伤害
    target.hp = Math.max(0, target.hp - bonusDamage)

    // 播放巨剑特效
    this.eventManager.emit('SHOW_MATERIAL_VFX', {
      vfx: config.effect_vfx,
      target_id: target.enemy_id,
    })

    return {
      material_id: 'STEEL',
      effect_type: 'DAMAGE_BONUS',
      damage: bonusDamage,
      target_ids: [target.enemy_id],
      vfx: config.effect_vfx,
    }
  }

  /**
   * 铜质·大锤效果：攻击时对全体敌人造成AOE伤害
   */
  private async triggerCopperEffect(
    _dice: Dice,
    _player: PlayerBattleData,
    allEnemies: EnemyInstance[],
    baseDamage: number
  ): Promise<MaterialEffectResult> {
    const config = this.materialConfigs.get('COPPER')!
    const aoeDamage = Math.floor(baseDamage * config.effect.aoe_damage_percent!)

    // 对所有非目标敌人造成AOE伤害
    const targetIds: string[] = []
    allEnemies.forEach(enemy => {
      if (enemy.is_alive) {
        enemy.hp = Math.max(0, enemy.hp - aoeDamage)
        targetIds.push(enemy.enemy_id)
      }
    })

    // 播放大锤特效
    this.eventManager.emit('SHOW_MATERIAL_VFX', {
      vfx: config.effect_vfx,
      target_ids: targetIds,
    })

    return {
      material_id: 'COPPER',
      effect_type: 'AOE_DAMAGE',
      damage: aoeDamage,
      target_ids: targetIds,
      vfx: config.effect_vfx,
    }
  }

  /**
   * 银质·飞刃效果：叠加标记，满3层引爆造成爆发伤害
   */
  private async triggerSilverEffect(
    _dice: Dice,
    target: EnemyInstance,
    baseDamage: number
  ): Promise<MaterialEffectResult | null> {
    const config = this.materialConfigs.get('COPPER')!

    // 叠加标记
    target.blade_marks++
    target.blade_damage_sum += baseDamage

    // 检查是否达到最大层数
    if (target.blade_marks >= config.effect.mark_max_stacks!) {
      // 引爆标记
      const markDamage = Math.floor(
        target.blade_damage_sum * config.effect.mark_damage_percent! * target.blade_marks
      )
      target.hp = Math.max(0, target.hp - markDamage)

      // 清除标记
      target.blade_marks = 0
      target.blade_damage_sum = 0

      // 播放引爆特效
      this.eventManager.emit('SHOW_MATERIAL_VFX', {
        vfx: 'vfx_silver_explode',
        target_id: target.enemy_id,
      })

      return {
        material_id: 'SILVER',
        effect_type: 'MARK_EXPLODE',
        damage: markDamage,
        target_ids: [target.enemy_id],
        vfx: 'vfx_silver_explode',
      }
    } else {
      // 播放飞刃特效
      this.eventManager.emit('SHOW_MATERIAL_VFX', {
        vfx: config.effect_vfx,
        target_id: target.enemy_id,
      })

      return {
        material_id: 'SILVER',
        effect_type: 'MARK_ADD',
        target_ids: [target.enemy_id],
        vfx: config.effect_vfx,
      }
    }
  }

  /**
   * 金质·圣光效果：攻击时回复玩家HP
   */
  private async triggerGoldEffect(
    _dice: Dice,
    player: PlayerBattleData,
    baseDamage: number
  ): Promise<MaterialEffectResult> {
    const config = this.materialConfigs.get('GOLD')!
    const healAmount = Math.floor(baseDamage * config.effect.heal_percent!)

    // 回复玩家HP
    this.damageCalculator.healPlayer(player, healAmount)

    // 播放圣光特效
    this.eventManager.emit('SHOW_MATERIAL_VFX', {
      vfx: config.effect_vfx,
      target_id: 'PLAYER',
    })

    return {
      material_id: 'GOLD',
      effect_type: 'HEAL',
      heal: healAmount,
      vfx: config.effect_vfx,
    }
  }

  /**
   * 暗质·诅咒效果：攻击时降低敌人DEF
   */
  private async triggerDarkEffect(
    _dice: Dice,
    target: EnemyInstance,
    _baseDamage: number
  ): Promise<MaterialEffectResult> {
    const config = this.materialConfigs.get('DARK')!

    // 降低敌人DEF
    const defReduction = Math.floor(target.def * config.effect.def_reduction_percent!)
    target.def_reduction += defReduction

    // 播放诅咒特效
    this.eventManager.emit('SHOW_MATERIAL_VFX', {
      vfx: config.effect_vfx,
      target_id: target.enemy_id,
    })

    return {
      material_id: 'DARK',
      effect_type: 'DEF_REDUCTION',
      target_ids: [target.enemy_id],
      vfx: config.effect_vfx,
    }
  }

  /**
   * 获取材质配置
   */
  public getMaterialConfig(materialId: string): MaterialConfig | null {
    return this.materialConfigs.get(materialId) || null
  }

  /**
   * 获取所有材质配置
   */
  public getAllMaterialConfigs(): MaterialConfig[] {
    return Array.from(this.materialConfigs.values())
  }

  /**
   * 检查材质是否解锁
   */
  public isMaterialUnlocked(materialId: string): boolean {
    return this.unlockedMaterials.has(materialId)
  }

  /**
   * 解锁材质
   */
  public unlockMaterial(materialId: string): boolean {
    if (this.unlockedMaterials.has(materialId)) {
      logger.warn(`Material already unlocked: ${materialId}`)
      return false
    }

    this.unlockedMaterials.add(materialId)

    // 触发材质解锁事件
    this.eventManager.emit('MATERIAL_UNLOCKED', {
      material_id: materialId,
    })

    return true
  }

  /**
   * 装备材质
   */
  public equipMaterial(materialId: string): boolean {
    if (!this.unlockedMaterials.has(materialId)) {
      logger.warn(`Material not unlocked: ${materialId}`)
      return false
    }

    this.equippedMaterial = materialId as MaterialType

    // 触发材质装备事件
    this.eventManager.emit('MATERIAL_EQUIPPED', {
      material_id: materialId,
    })

    return true
  }

  /**
   * 获取当前装备的材质
   */
  public getEquippedMaterial(): MaterialType {
    return this.equippedMaterial
  }

  /**
   * 获取已解锁的材质列表
   */
  public getUnlockedMaterials(): string[] {
    return Array.from(this.unlockedMaterials)
  }

  /**
   * 获取骰子图片路径
   */
  public getDiceImagePath(materialId: string, face: number): string {
    const config = this.materialConfigs.get(materialId)
    if (config) {
      return config.dice_images[face.toString()]
    }
    return ''
  }

  /**
   * 获取材质特效名称
   */
  public getMaterialVfx(materialId: string): string {
    const config = this.materialConfigs.get(materialId)
    if (config) {
      return config.effect_vfx
    }
    return ''
  }
}

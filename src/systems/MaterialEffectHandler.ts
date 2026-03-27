import { MaterialType, MaterialEffect, MaterialConfig } from './MaterialSystem'

export interface EffectResult {
  type: MaterialEffect['type']
  value: number
  targetId?: string
  duration?: number
  isSuccess: boolean
}

export interface MaterialAttackContext {
  materialType: MaterialType
  baseDamage: number
  materialLevel: number
  targetId: string
  targetHP: number
  targetMaxHP: number
  targetDefense: number
  isCrit: boolean
}

export class MaterialEffectHandler {
  private effectCallbacks: Map<string, ((...args: any[]) => void)[]> = new Map()
  private activeEffects: Map<string, ActiveEffect> = new Map()

  public applyMaterialEffects(context: MaterialAttackContext): EffectResult[] {
    const results: EffectResult[] = []

    const materialConfig = this.getMaterialConfig(context.materialType)

    for (const effect of materialConfig.effects) {
      const result = this.applySingleEffect(effect, context)
      results.push(result)
    }

    this.executeCallbacks('materialEffectsApplied', context, results)

    return results
  }

  private applySingleEffect(
    effect: MaterialEffect,
    context: MaterialAttackContext
  ): EffectResult {
    switch (effect.type) {
      case 'DAMAGE':
        return this.applyDamageEffect(effect, context)
      case 'HEAL':
        return this.applyHealEffect(effect, context)
      case 'SHIELD':
        return this.applyShieldEffect(effect, context)
      case 'DEBUFF':
        return this.applyDebuffEffect(effect, context)
      case 'BUFF':
        return this.applyBuffEffect(effect, context)
      case 'DOT':
        return this.applyDotEffect(effect, context)
      case 'AOE':
        return this.applyAoeEffect(effect, context)
      default:
        return {
          type: effect.type,
          value: 0,
          isSuccess: false,
        }
    }
  }

  private applyDamageEffect(
    effect: MaterialEffect,
    context: MaterialAttackContext
  ): EffectResult {
    const bonusDamage = Math.floor(context.baseDamage * effect.value)
    const isSuccess = Math.random() < 0.5

    if (isSuccess) {
      this.executeCallbacks('damageEffectTriggered', bonusDamage, context)
    }

    return {
      type: 'DAMAGE',
      value: bonusDamage,
      isSuccess,
    }
  }

  private applyHealEffect(
    effect: MaterialEffect,
    context: MaterialAttackContext
  ): EffectResult {
    const healAmount = Math.floor(effect.value * context.materialLevel)
    const isSuccess = Math.random() < 0.3

    if (isSuccess) {
      this.executeCallbacks('healEffectTriggered', healAmount, context)
    }

    return {
      type: 'HEAL',
      value: healAmount,
      isSuccess,
    }
  }

  private applyShieldEffect(
    effect: MaterialEffect,
    context: MaterialAttackContext
  ): EffectResult {
    const shieldAmount = Math.floor(effect.value * context.materialLevel)
    const isSuccess = Math.random() < 0.25

    if (isSuccess) {
      this.executeCallbacks('shieldEffectTriggered', shieldAmount, context)
    }

    return {
      type: 'SHIELD',
      value: shieldAmount,
      isSuccess,
    }
  }

  private applyDebuffEffect(
    effect: MaterialEffect,
    context: MaterialAttackContext
  ): EffectResult {
    const debuffAmount = effect.value
    const duration = effect.duration || 2
    const isSuccess = Math.random() < 0.4

    if (isSuccess) {
      this.addActiveEffect(context.targetId, {
        type: 'DEBUFF',
        value: debuffAmount,
        duration,
        remainingTurns: duration,
      })
      this.executeCallbacks('debuffEffectTriggered', debuffAmount, duration, context)
    }

    return {
      type: 'DEBUFF',
      value: debuffAmount,
      duration,
      isSuccess,
    }
  }

  private applyBuffEffect(
    effect: MaterialEffect,
    context: MaterialAttackContext
  ): EffectResult {
    const buffAmount = effect.value
    const duration = effect.duration || 2
    const isSuccess = Math.random() < 0.3

    if (isSuccess) {
      this.addActiveEffect(context.targetId, {
        type: 'BUFF',
        value: buffAmount,
        duration,
        remainingTurns: duration,
      })
      this.executeCallbacks('buffEffectTriggered', buffAmount, duration, context)
    }

    return {
      type: 'BUFF',
      value: buffAmount,
      duration,
      isSuccess,
    }
  }

  private applyDotEffect(
    effect: MaterialEffect,
    context: MaterialAttackContext
  ): EffectResult {
    const dotDamage = Math.floor(effect.value * context.materialLevel)
    const duration = effect.duration || 3
    const isSuccess = Math.random() < 0.35

    if (isSuccess) {
      this.addActiveEffect(context.targetId, {
        type: 'DOT',
        value: dotDamage,
        duration,
        remainingTurns: duration,
      })
      this.executeCallbacks('dotEffectTriggered', dotDamage, duration, context)
    }

    return {
      type: 'DOT',
      value: dotDamage,
      duration,
      isSuccess,
    }
  }

  private applyAoeEffect(
    effect: MaterialEffect,
    context: MaterialAttackContext
  ): EffectResult {
    const aoeDamage = Math.floor(context.baseDamage * effect.value)
    const isSuccess = Math.random() < 0.2

    if (isSuccess) {
      this.executeCallbacks('aoeEffectTriggered', aoeDamage, context)
    }

    return {
      type: 'AOE',
      value: aoeDamage,
      isSuccess,
    }
  }

  private addActiveEffect(targetId: string, effect: ActiveEffect): void {
    const key = `${targetId}_${effect.type}`
    this.activeEffects.set(key, effect)
  }

  public getActiveEffects(targetId: string): ActiveEffect[] {
    const effects: ActiveEffect[] = []
    this.activeEffects.forEach((effect, key) => {
      if (key.startsWith(targetId)) {
        effects.push(effect)
      }
    })
    return effects
  }

  public processTurnEffects(targetId: string): { damage: number; heal: number } {
    const effects = this.getActiveEffects(targetId)
    let totalDamage = 0
    let totalHeal = 0

    effects.forEach((effect) => {
      if (effect.type === 'DOT') {
        totalDamage += effect.value
        this.executeCallbacks('dotDamageApplied', effect.value, targetId)
      } else if (effect.type === 'BUFF') {
        totalHeal += effect.value
        this.executeCallbacks('buffHealApplied', effect.value, targetId)
      }

      effect.remainingTurns--

      if (effect.remainingTurns <= 0) {
        const key = `${targetId}_${effect.type}`
        this.activeEffects.delete(key)
        this.executeCallbacks('effectExpired', effect, targetId)
      }
    })

    return { damage: totalDamage, heal: totalHeal }
  }

  public clearEffects(targetId: string): void {
    const keysToDelete: string[] = []
    this.activeEffects.forEach((_effect, key) => {
      if (key.startsWith(targetId)) {
        keysToDelete.push(key)
      }
    })

    keysToDelete.forEach((key) => {
      const effect = this.activeEffects.get(key)
      this.activeEffects.delete(key)
      if (effect) {
        this.executeCallbacks('effectCleared', effect, targetId)
      }
    })
  }

  private getMaterialConfig(type: MaterialType): { type: MaterialType; name: string; description: string; color: string; baseDamageMultiplier: number; effects: MaterialEffect[]; unlockLevel: number; unlockCost: number } {
    const configs = {
      [MaterialType.FIRE]: {
        type: MaterialType.FIRE,
        name: '火焰',
        description: '造成额外火焰伤害，有几率燃烧敌人',
        color: '#FF5722',
        baseDamageMultiplier: 1.2,
        effects: [
          { type: 'DAMAGE', value: 0.2, target: 'SINGLE' },
          { type: 'DOT', value: 5, duration: 3, target: 'SINGLE' },
        ],
        unlockLevel: 1,
        unlockCost: 100,
      },
      [MaterialType.ICE]: {
        type: MaterialType.ICE,
        name: '冰霜',
        description: '造成额外冰霜伤害，有几率冻结敌人',
        color: '#2196F3',
        baseDamageMultiplier: 1.1,
        effects: [
          { type: 'DAMAGE', value: 0.1, target: 'SINGLE' },
          { type: 'DEBUFF', value: 0.3, duration: 2, target: 'SINGLE' },
        ],
        unlockLevel: 3,
        unlockCost: 200,
      },
      [MaterialType.LIGHTNING]: {
        type: MaterialType.LIGHTNING,
        name: '雷电',
        description: '造成额外雷电伤害，有几率麻痹敌人',
        color: '#FFC107',
        baseDamageMultiplier: 1.15,
        effects: [
          { type: 'DAMAGE', value: 0.15, target: 'SINGLE' },
          { type: 'AOE', value: 0.5, target: 'ALL' },
        ],
        unlockLevel: 5,
        unlockCost: 300,
      },
      [MaterialType.POISON]: {
        type: MaterialType.POISON,
        name: '剧毒',
        description: '造成额外毒素伤害，持续降低敌人防御',
        color: '#4CAF50',
        baseDamageMultiplier: 1.0,
        effects: [
          { type: 'DOT', value: 8, duration: 4, target: 'SINGLE' },
          { type: 'DEBUFF', value: 0.1, duration: 3, target: 'SINGLE' },
        ],
        unlockLevel: 7,
        unlockCost: 400,
      },
      [MaterialType.HOLY]: {
        type: MaterialType.HOLY,
        name: '神圣',
        description: '造成额外神圣伤害，有几率净化敌人',
        color: '#E91E63',
        baseDamageMultiplier: 1.25,
        effects: [
          { type: 'DAMAGE', value: 0.25, target: 'SINGLE' },
          { type: 'HEAL', value: 10, target: 'SINGLE' },
        ],
        unlockLevel: 9,
        unlockCost: 500,
      },
      [MaterialType.DARK]: {
        type: MaterialType.DARK,
        name: '黑暗',
        description: '造成额外暗影伤害，有几率吸取生命',
        color: '#9C27B0',
        baseDamageMultiplier: 1.3,
        effects: [
          { type: 'DAMAGE', value: 0.3, target: 'SINGLE' },
          { type: 'HEAL', value: 0.2, target: 'SINGLE' },
        ],
        unlockLevel: 11,
        unlockCost: 600,
      },
    }

    return configs[type]
  }

  public registerCallback(event: string, callback: (...args: any[]) => void): void {
    if (!this.effectCallbacks.has(event)) {
      this.effectCallbacks.set(event, [])
    }
    this.effectCallbacks.get(event)!.push(callback)
  }

  private executeCallbacks(event: string, ...args: any[]): void {
    const callbacks = this.effectCallbacks.get(event)
    if (callbacks) {
      callbacks.forEach((callback) => callback(...args))
    }
  }

  public reset(): void {
    this.activeEffects.clear()
    this.executeCallbacks('effectHandlerReset')
  }
}

interface ActiveEffect {
  type: 'DAMAGE' | 'HEAL' | 'SHIELD' | 'DEBUFF' | 'BUFF' | 'DOT' | 'AOE'
  value: number
  duration: number
  remainingTurns: number
}
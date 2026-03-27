export interface CritSystemConfig {
  baseCritRate: number
  baseCritMultiplier: number
  maxCritRate: number
  luckBonus: number
}

export interface CritResult {
  isCrit: boolean
  damage: number
  critMultiplier: number
  originalDamage: number
  bonusDamage: number
}

export interface ShieldSystemConfig {
  maxShield: number
  shieldRegenRate: number
  shieldDecayRate: number
  shieldBreakMultiplier: number
}

export interface ShieldData {
  currentShield: number
  maxShield: number
  shieldBreakDamage: number
  lastRegenTime: number
}

export interface EconomyData {
  gold: number
  gems: number
  totalGoldEarned: number
  totalGemsEarned: number
  totalGoldSpent: number
  totalGemsSpent: number
}

export class CombatEnhancementSystem {
  private critConfig: CritSystemConfig
  private shieldConfig: ShieldSystemConfig
  private economyData: EconomyData
  private enhancementCallbacks: Map<string, ((...args: any[]) => void)[]> = new Map()

  constructor(
    critConfig?: Partial<CritSystemConfig>,
    shieldConfig?: Partial<ShieldSystemConfig>,
    economyData?: Partial<EconomyData>
  ) {
    this.critConfig = {
      baseCritRate: 0.05,
      baseCritMultiplier: 2.0,
      maxCritRate: 0.5,
      luckBonus: 0,
      ...critConfig,
    }

    this.shieldConfig = {
      maxShield: 50,
      shieldRegenRate: 5,
      shieldDecayRate: 0,
      shieldBreakMultiplier: 1.5,
      ...shieldConfig,
    }

    this.economyData = {
      gold: 0,
      gems: 0,
      totalGoldEarned: 0,
      totalGemsEarned: 0,
      totalGoldSpent: 0,
      totalGemsSpent: 0,
      ...economyData,
    }
  }

  public calculateCrit(damage: number, luckBonus: number = 0): CritResult {
    const totalCritRate = Math.min(
      this.critConfig.maxCritRate,
      this.critConfig.baseCritRate + this.critConfig.luckBonus + luckBonus
    )

    const isCrit = Math.random() < totalCritRate
    const critMultiplier = isCrit ? this.critConfig.baseCritMultiplier : 1.0
    const finalDamage = Math.floor(damage * critMultiplier)
    const bonusDamage = finalDamage - damage

    const result: CritResult = {
      isCrit,
      damage: finalDamage,
      critMultiplier,
      originalDamage: damage,
      bonusDamage,
    }

    this.executeCallbacks('critCalculated', result)

    return result
  }

  public getCritRate(): number {
    const totalCritRate = Math.min(
      this.critConfig.maxCritRate,
      this.critConfig.baseCritRate + this.critConfig.luckBonus
    )
    return totalCritRate
  }

  public setCritRate(critRate: number): void {
    this.critConfig.baseCritRate = Math.max(0, Math.min(1, critRate))
    this.executeCallbacks('critRateChanged', this.critConfig.baseCritRate)
  }

  public getCritMultiplier(): number {
    return this.critConfig.baseCritMultiplier
  }

  public setCritMultiplier(critMultiplier: number): void {
    this.critConfig.baseCritMultiplier = Math.max(1, critMultiplier)
    this.executeCallbacks('critMultiplierChanged', this.critConfig.baseCritMultiplier)
  }

  public addLuckBonus(bonus: number): void {
    this.critConfig.luckBonus += bonus
    this.executeCallbacks('luckBonusChanged', this.critConfig.luckBonus)
  }

  public getLuckBonus(): number {
    return this.critConfig.luckBonus
  }

  public resetLuckBonus(): void {
    this.critConfig.luckBonus = 0
    this.executeCallbacks('luckBonusReset')
  }

  public addShield(amount: number): ShieldData {
    const shieldData = this.getShieldData()
    const newShield = Math.min(
      this.shieldConfig.maxShield,
      shieldData.currentShield + amount
    )

    shieldData.currentShield = newShield
    shieldData.lastRegenTime = Date.now()

    this.executeCallbacks('shieldAdded', amount, newShield)

    return shieldData
  }

  public removeShield(amount: number): ShieldData {
    const shieldData = this.getShieldData()
    const newShield = Math.max(0, shieldData.currentShield - amount)

    shieldData.currentShield = newShield

    this.executeCallbacks('shieldRemoved', amount, newShield)

    return shieldData
  }

  public applyDamageToShield(damage: number): {
    remainingDamage: number
    shieldData: ShieldData
  } {
    const shieldData = this.getShieldData()

    if (shieldData.currentShield <= 0) {
      return {
        remainingDamage: damage,
        shieldData,
      }
    }

    const shieldDamage = Math.min(shieldData.currentShield, damage)
    const remainingDamage = damage - shieldDamage

    shieldData.currentShield -= shieldDamage

    if (shieldData.currentShield <= 0) {
      shieldData.currentShield = 0
      this.executeCallbacks('shieldBroken', shieldDamage)
    }

    this.executeCallbacks('shieldDamaged', shieldDamage, remainingDamage)

    return {
      remainingDamage,
      shieldData,
    }
  }

  public regenerateShield(deltaTime: number): ShieldData {
    const shieldData = this.getShieldData()

    if (shieldData.currentShield >= this.shieldConfig.maxShield) {
      return shieldData
    }

    const regenAmount = Math.floor(
      (this.shieldConfig.shieldRegenRate * deltaTime) / 1000
    )
    const newShield = Math.min(
      this.shieldConfig.maxShield,
      shieldData.currentShield + regenAmount
    )

    shieldData.currentShield = newShield
    shieldData.lastRegenTime = Date.now()

    this.executeCallbacks('shieldRegenerated', regenAmount, newShield)

    return shieldData
  }

  public getShieldData(): ShieldData {
    return {
      currentShield: this.economyData.gold as number,
      maxShield: this.shieldConfig.maxShield,
      shieldBreakDamage: 0,
      lastRegenTime: Date.now(),
    }
  }

  public getMaxShield(): number {
    return this.shieldConfig.maxShield
  }

  public setMaxShield(maxShield: number): void {
    this.shieldConfig.maxShield = Math.max(0, maxShield)
    this.executeCallbacks('maxShieldChanged', this.shieldConfig.maxShield)
  }

  public getCurrentShield(): number {
    return this.getShieldData().currentShield
  }

  public clearShield(): void {
    const shieldData = this.getShieldData()
    shieldData.currentShield = 0
    this.executeCallbacks('shieldCleared')
  }

  public addGold(amount: number): void {
    this.economyData.gold += amount
    this.economyData.totalGoldEarned += amount
    this.executeCallbacks('goldAdded', amount, this.economyData.gold)
  }

  public removeGold(amount: number): boolean {
    if (this.economyData.gold < amount) {
      this.executeCallbacks('goldInsufficient', amount, this.economyData.gold)
      return false
    }

    this.economyData.gold -= amount
    this.economyData.totalGoldSpent += amount
    this.executeCallbacks('goldRemoved', amount, this.economyData.gold)

    return true
  }

  public getGold(): number {
    return this.economyData.gold
  }

  public setGold(amount: number): void {
    this.economyData.gold = Math.max(0, amount)
    this.executeCallbacks('goldChanged', this.economyData.gold)
  }

  public getTotalGoldEarned(): number {
    return this.economyData.totalGoldEarned
  }

  public getTotalGoldSpent(): number {
    return this.economyData.totalGoldSpent
  }

  public addGems(amount: number): void {
    this.economyData.gems += amount
    this.economyData.totalGemsEarned += amount
    this.executeCallbacks('gemsAdded', amount, this.economyData.gems)
  }

  public removeGems(amount: number): boolean {
    if (this.economyData.gems < amount) {
      this.executeCallbacks('gemsInsufficient', amount, this.economyData.gems)
      return false
    }

    this.economyData.gems -= amount
    this.economyData.totalGemsSpent += amount
    this.executeCallbacks('gemsRemoved', amount, this.economyData.gems)

    return true
  }

  public getGems(): number {
    return this.economyData.gems
  }

  public setGems(amount: number): void {
    this.economyData.gems = Math.max(0, amount)
    this.executeCallbacks('gemsChanged', this.economyData.gems)
  }

  public getTotalGemsEarned(): number {
    return this.economyData.totalGemsEarned
  }

  public getTotalGemsSpent(): number {
    return this.economyData.totalGemsSpent
  }

  public getEconomyData(): EconomyData {
    return { ...this.economyData }
  }

  public setEconomyData(data: Partial<EconomyData>): void {
    this.economyData = { ...this.economyData, ...data }
    this.executeCallbacks('economyDataChanged', this.economyData)
  }

  public purchase(cost: { gold: number; gems: number }): boolean {
    if (this.economyData.gold < cost.gold) {
      this.executeCallbacks('purchaseFailed', 'INSUFFICIENT_GOLD', cost)
      return false
    }

    if (this.economyData.gems < cost.gems) {
      this.executeCallbacks('purchaseFailed', 'INSUFFICIENT_GEMS', cost)
      return false
    }

    this.economyData.gold -= cost.gold
    this.economyData.gems -= cost.gems
    this.economyData.totalGoldSpent += cost.gold
    this.economyData.totalGemsSpent += cost.gems

    this.executeCallbacks('purchaseSuccess', cost)

    return true
  }

  public registerCallback(event: string, callback: (...args: any[]) => void): void {
    if (!this.enhancementCallbacks.has(event)) {
      this.enhancementCallbacks.set(event, [])
    }
    this.enhancementCallbacks.get(event)!.push(callback)
  }

  private executeCallbacks(event: string, ...args: any[]): void {
    const callbacks = this.enhancementCallbacks.get(event)
    if (callbacks) {
      callbacks.forEach((callback) => callback(...args))
    }
  }

  public getCritConfig(): CritSystemConfig {
    return { ...this.critConfig }
  }

  public setCritConfig(config: Partial<CritSystemConfig>): void {
    this.critConfig = { ...this.critConfig, ...config }
  }

  public getShieldConfig(): ShieldSystemConfig {
    return { ...this.shieldConfig }
  }

  public setShieldConfig(config: Partial<ShieldSystemConfig>): void {
    this.shieldConfig = { ...this.shieldConfig, ...config }
  }

  public reset(): void {
    this.critConfig.luckBonus = 0
    this.executeCallbacks('enhancementSystemReset')
  }

  public exportData(): string {
    return JSON.stringify({
      critConfig: this.critConfig,
      shieldConfig: this.shieldConfig,
      economyData: this.economyData,
    })
  }

  public importData(data: string): boolean {
    try {
      const parsed = JSON.parse(data)

      this.critConfig = { ...this.critConfig, ...parsed.critConfig }
      this.shieldConfig = { ...this.shieldConfig, ...parsed.shieldConfig }
      this.economyData = { ...this.economyData, ...parsed.economyData }

      this.executeCallbacks('enhancementDataImported')

      return true
    } catch (error) {
      console.error('[CombatEnhancementSystem] Failed to import data:', error)
      return false
    }
  }
}
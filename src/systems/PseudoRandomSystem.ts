export interface PseudoRandomConfig {
  badLuckProtection: boolean
  badLuckThreshold: number
  guaranteedGoodRollAfter: number
  historySize: number
}

export interface RollHistory {
  value: number
  timestamp: number
  context: string
}

export class PseudoRandomSystem {
  private config: PseudoRandomConfig
  private rollHistory: RollHistory[] = []
  private badLuckCounter: number = 0
  private randomCallbacks: Map<string, ((...args: any[]) => void)[]> = new Map()

  constructor(config?: Partial<PseudoRandomConfig>) {
    this.config = {
      badLuckProtection: true,
      badLuckThreshold: 0.2,
      guaranteedGoodRollAfter: 5,
      historySize: 100,
      ...config,
    }
  }

  public roll(min: number, max: number, context: string = 'default'): number {
    const value = this.rollInternal(min, max, context)

    this.recordRoll(value, context)

    return value
  }

  public rollDice(sides: number = 6, context: string = 'dice'): number {
    return this.roll(1, sides, context)
  }

  public rollChance(chance: number, context: string = 'chance'): boolean {
    return this.roll(0, 1, context) < chance
  }

  public rollInternal(min: number, max: number, context: string): number {
    if (this.config.badLuckProtection) {
      const protectedValue = this.applyBadLuckProtection(min, max, context)
      if (protectedValue !== null) {
        return protectedValue
      }
    }

    return Math.floor(Math.random() * (max - min + 1)) + min
  }

  private applyBadLuckProtection(
    min: number,
    max: number,
    context: string
  ): number | null {
    const recentRolls = this.getRecentRolls(context, this.config.guaranteedGoodRollAfter)

    if (recentRolls.length < this.config.guaranteedGoodRollAfter) {
      return null
    }

    const average = recentRolls.reduce((sum, r) => sum + r.value, 0) / recentRolls.length
    const expectedAverage = (min + max) / 2

    if (average >= expectedAverage * (1 - this.config.badLuckThreshold)) {
      return null
    }

    this.badLuckCounter++

    const guaranteedValue = this.calculateGuaranteedValue(min, max, recentRolls)
    this.executeCallbacks('badLuckProtectionTriggered', guaranteedValue, this.badLuckCounter)

    return guaranteedValue
  }

  private calculateGuaranteedValue(
    min: number,
    max: number,
    recentRolls: RollHistory[]
  ): number {
    const values = recentRolls.map((r) => r.value)
    const sortedValues = [...values].sort((a, b) => a - b)

    const midIndex = Math.floor(sortedValues.length / 2)
    const median = sortedValues[midIndex]

    if (median >= (min + max) / 2) {
      return Math.max(min, Math.min(max, median))
    }

    return Math.floor((min + max) / 2 + Math.random() * (max - min))
  }

  private recordRoll(value: number, context: string): void {
    const roll: RollHistory = {
      value,
      timestamp: Date.now(),
      context,
    }

    this.rollHistory.push(roll)

    if (this.rollHistory.length > this.config.historySize) {
      this.rollHistory.shift()
    }

    this.executeCallbacks('rollRecorded', roll)
  }

  private getRecentRolls(context: string, count: number): RollHistory[] {
    const contextRolls = this.rollHistory.filter((r) => r.context === context)
    return contextRolls.slice(-count)
  }

  public getRollHistory(context?: string): RollHistory[] {
    if (context) {
      return this.rollHistory.filter((r) => r.context === context)
    }
    return [...this.rollHistory]
  }

  public getRecentRollsByTime(milliseconds: number): RollHistory[] {
    const cutoff = Date.now() - milliseconds
    return this.rollHistory.filter((r) => r.timestamp >= cutoff)
  }

  public getAverageRoll(context?: string): number {
    const rolls = context ? this.getRollHistory(context) : this.rollHistory
    if (rolls.length === 0) {
      return 0
    }
    return rolls.reduce((sum, r) => sum + r.value, 0) / rolls.length
  }

  public getRollDistribution(context?: string): Map<number, number> {
    const rolls = context ? this.getRollHistory(context) : this.rollHistory
    const distribution = new Map<number, number>()

    rolls.forEach((r) => {
      const count = distribution.get(r.value) || 0
      distribution.set(r.value, count + 1)
    })

    return distribution
  }

  public getBadLuckCounter(): number {
    return this.badLuckCounter
  }

  public resetBadLuckCounter(): void {
    this.badLuckCounter = 0
    this.executeCallbacks('badLuckCounterReset')
  }

  public clearHistory(context?: string): void {
    if (context) {
      this.rollHistory = this.rollHistory.filter((r) => r.context !== context)
    } else {
      this.rollHistory = []
    }
    this.executeCallbacks('historyCleared', context)
  }

  public getConfig(): PseudoRandomConfig {
    return { ...this.config }
  }

  public setConfig(config: Partial<PseudoRandomConfig>): void {
    this.config = { ...this.config, ...config }
  }

  public isBadLuckProtectionEnabled(): boolean {
    return this.config.badLuckProtection
  }

  public enableBadLuckProtection(): void {
    this.config.badLuckProtection = true
    this.executeCallbacks('badLuckProtectionEnabled')
  }

  public disableBadLuckProtection(): void {
    this.config.badLuckProtection = false
    this.executeCallbacks('badLuckProtectionDisabled')
  }

  public registerCallback(event: string, callback: (...args: any[]) => void): void {
    if (!this.randomCallbacks.has(event)) {
      this.randomCallbacks.set(event, [])
    }
    this.randomCallbacks.get(event)!.push(callback)
  }

  private executeCallbacks(event: string, ...args: any[]): void {
    const callbacks = this.randomCallbacks.get(event)
    if (callbacks) {
      callbacks.forEach((callback) => callback(...args))
    }
  }

  public reset(): void {
    this.rollHistory = []
    this.badLuckCounter = 0
    this.executeCallbacks('pseudoRandomReset')
  }

  public exportData(): string {
    return JSON.stringify({
      config: this.config,
      rollHistory: this.rollHistory,
      badLuckCounter: this.badLuckCounter,
    })
  }

  public importData(data: string): boolean {
    try {
      const parsed = JSON.parse(data)

      this.config = { ...this.config, ...parsed.config }
      this.rollHistory = parsed.rollHistory || []
      this.badLuckCounter = parsed.badLuckCounter || 0

      this.executeCallbacks('pseudoRandomDataImported')

      return true
    } catch (error) {
      console.error('[PseudoRandomSystem] Failed to import data:', error)
      return false
    }
  }
}
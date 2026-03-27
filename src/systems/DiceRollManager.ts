import { DiceSystem, Dice } from './DiceSystem'
import { logger } from '@utils/Logger'

export interface RollConfig {
  animationDuration: number
  rerollCost: number
  maxRerolls: number
  currentRerolls: number
  isRolling: boolean
}

export interface RollResult {
  dice: Dice[]
  patterns: string[]
  totalDamage: number
  isReroll: boolean
}

export class DiceRollManager {
  private diceSystem: DiceSystem
  private config: RollConfig
  private rollCallbacks: Map<string, ((...args: any[]) => void)[]> = new Map()
  private rollHistory: RollResult[] = []

  constructor(diceSystem: DiceSystem, config: Partial<RollConfig> = {}) {
    this.diceSystem = diceSystem
    this.config = {
      animationDuration: 500,
      rerollCost: 1,
      maxRerolls: 3,
      currentRerolls: 3,
      isRolling: false,
      ...config,
    }
  }

  public async rollDice(): Promise<RollResult> {
    if (this.config.isRolling) {
      logger.warn('[DiceRollManager] Already rolling')
      return this.createEmptyResult(false)
    }

    this.config.isRolling = true
    this.executeCallbacks('rollStart')

    const dice = this.diceSystem.getDice()
    const animationPromises = dice.map((die) => this.animateDiceRoll(die))

    await Promise.all(animationPromises)

    this.diceSystem.rollAllDice()

    const result = this.createRollResult(this.diceSystem.getDice(), false)

    this.rollHistory.push(result)
    this.config.isRolling = false

    this.executeCallbacks('rollComplete', result)

    return result
  }

  public async rerollDice(): Promise<RollResult> {
    if (this.config.isRolling) {
      logger.warn('[DiceRollManager] Already rolling')
      return this.createEmptyResult(true)
    }

    if (this.config.currentRerolls <= 0) {
      logger.warn('[DiceRollManager] No rerolls remaining')
      this.executeCallbacks('rerollFailed', 'No rerolls remaining')
      return this.createEmptyResult(true)
    }

    this.config.isRolling = true
    this.config.currentRerolls--
    this.executeCallbacks('rerollStart', this.config.currentRerolls)

    const unlockedDice = this.diceSystem.getUnlockedDice()
    const animationPromises = unlockedDice.map((die) => this.animateDiceRoll(die))

    await Promise.all(animationPromises)

    this.diceSystem.rerollDice()

    const result = this.createRollResult(this.diceSystem.getDice(), true)

    this.rollHistory.push(result)
    this.config.isRolling = false

    this.executeCallbacks('rerollComplete', result)

    return result
  }

  private async animateDiceRoll(die: Dice): Promise<void> {
    return new Promise((resolve) => {
      const duration = this.config.animationDuration
      const startTime = Date.now()

      const animate = () => {
        const elapsed = Date.now() - startTime
        const progress = Math.min(elapsed / duration, 1)

        if (progress < 1) {
          const randomValue = Math.floor(Math.random() * 6) + 1
          this.executeCallbacks('diceRolling', die.id, randomValue, progress)
          requestAnimationFrame(animate)
        } else {
          this.executeCallbacks('diceRollComplete', die.id, die.value)
          resolve()
        }
      }

      animate()
    })
  }

  private createRollResult(dice: Dice[], isReroll: boolean): RollResult {
    return {
      dice: [...dice],
      patterns: [],
      totalDamage: 0,
      isReroll,
    }
  }

  private createEmptyResult(isReroll: boolean): RollResult {
    return {
      dice: [],
      patterns: [],
      totalDamage: 0,
      isReroll,
    }
  }

  public canRoll(): boolean {
    return !this.config.isRolling && !this.isMaxRerollsUsed()
  }

  public canReroll(): boolean {
    return !this.config.isRolling && this.config.currentRerolls > 0
  }

  public isMaxRerollsUsed(): boolean {
    return this.config.currentRerolls >= this.config.maxRerolls
  }

  public getCurrentRerolls(): number {
    return this.config.currentRerolls
  }

  public getMaxRerolls(): number {
    return this.config.maxRerolls
  }

  public addReroll(): void {
    this.config.currentRerolls = Math.min(
      this.config.currentRerolls + 1,
      this.config.maxRerolls
    )
    this.executeCallbacks('rerollAdded', this.config.currentRerolls)
  }

  public resetRerolls(): void {
    this.config.currentRerolls = this.config.maxRerolls
    this.executeCallbacks('rerollsReset', this.config.currentRerolls)
  }

  public setMaxRerolls(maxRerolls: number): void {
    this.config.maxRerolls = Math.max(0, maxRerolls)
    this.config.currentRerolls = Math.min(
      this.config.currentRerolls,
      this.config.maxRerolls
    )
    this.executeCallbacks('maxRerollsChanged', this.config.maxRerolls)
  }

  public isRolling(): boolean {
    return this.config.isRolling
  }

  public getRollHistory(): RollResult[] {
    return [...this.rollHistory]
  }

  public getLastRollResult(): RollResult | null {
    return this.rollHistory.length > 0
      ? this.rollHistory[this.rollHistory.length - 1]
      : null
  }

  public clearRollHistory(): void {
    this.rollHistory = []
    this.executeCallbacks('rollHistoryCleared')
  }

  public registerCallback(event: string, callback: (...args: any[]) => void): void {
    if (!this.rollCallbacks.has(event)) {
      this.rollCallbacks.set(event, [])
    }
    this.rollCallbacks.get(event)!.push(callback)
  }

  private executeCallbacks(event: string, ...args: any[]): void {
    const callbacks = this.rollCallbacks.get(event)
    if (callbacks) {
      callbacks.forEach((callback) => callback(...args))
    }
  }

  public getConfig(): RollConfig {
    return { ...this.config }
  }

  public setConfig(config: Partial<RollConfig>): void {
    this.config = { ...this.config, ...config }
  }

  public reset(): void {
    this.config.currentRerolls = this.config.maxRerolls
    this.config.isRolling = false
    this.rollHistory = []
    this.executeCallbacks('rollManagerReset')
  }
}
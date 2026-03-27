export enum BattleResult {
  VICTORY = 'VICTORY',
  DEFEAT = 'DEFEAT',
  DRAW = 'DRAW',
  TIMEOUT = 'TIMEOUT',
}

export interface BattleStats {
  totalRounds: number
  playerDamageDealt: number
  playerDamageTaken: number
  enemiesDefeated: number
  criticalHits: number
  patternsMatched: number
  rerollsUsed: number
  timeElapsed: number
}

export interface RewardConfig {
  gold: number
  exp: number
  gems: number
  items: string[]
  bonusMultiplier: number
}

export interface SettlementData {
  result: BattleResult
  chapter: number
  level: number
  stats: BattleStats
  rewards: RewardConfig
  isFirstClear: boolean
  rating: number
}

export interface VictoryCondition {
  type: 'DEFEAT_ALL_ENEMIES' | 'SURVIVE_ROUNDS' | 'DEFEAT_BOSS' | 'CUSTOM'
  check: () => boolean
  description: string
}

export interface DefeatCondition {
  type: 'PLAYER_DEAD' | 'ROUNDS_EXCEEDED' | 'TIMEOUT' | 'CUSTOM'
  check: () => boolean
  description: string
}

export class BattleSettlement {
  private victoryConditions: VictoryCondition[] = []
  private defeatConditions: DefeatCondition[] = []
  private stats: BattleStats
  private startTime: number = 0
  private endTime: number = 0
  private isBattleActive: boolean = false
  private settlementCallbacks: Map<string, ((...args: any[]) => void)[]> = new Map()

  constructor() {
    this.stats = {
      totalRounds: 0,
      playerDamageDealt: 0,
      playerDamageTaken: 0,
      enemiesDefeated: 0,
      criticalHits: 0,
      patternsMatched: 0,
      rerollsUsed: 0,
      timeElapsed: 0,
    }
    this.initializeDefaultConditions()
  }

  private initializeDefaultConditions(): void {
    this.addVictoryCondition({
      type: 'DEFEAT_ALL_ENEMIES',
      check: () => this.checkAllEnemiesDefeated(),
      description: '击败所有敌人',
    })

    this.addDefeatCondition({
      type: 'PLAYER_DEAD',
      check: () => this.checkPlayerDead(),
      description: '玩家死亡',
    })
  }

  public startBattle(): void {
    this.startTime = Date.now()
    this.isBattleActive = true
    this.resetStats()
    this.executeCallbacks('battleStarted')
  }

  public endBattle(): void {
    this.endTime = Date.now()
    this.isBattleActive = false
    this.stats.timeElapsed = this.endTime - this.startTime
    this.executeCallbacks('battleEnded', this.stats)
  }

  public checkBattleEnd(): BattleResult | null {
    if (!this.isBattleActive) {
      return null
    }

    for (const condition of this.defeatConditions) {
      if (condition.check()) {
        this.endBattle()
        const settlement = this.createSettlement(BattleResult.DEFEAT)
        this.executeCallbacks('defeatConditionMet', condition)
        return BattleResult.DEFEAT
      }
    }

    for (const condition of this.victoryConditions) {
      if (condition.check()) {
        this.endBattle()
        const settlement = this.createSettlement(BattleResult.VICTORY)
        this.executeCallbacks('victoryConditionMet', condition)
        return BattleResult.VICTORY
      }
    }

    return null
  }

  private checkAllEnemiesDefeated(): boolean {
    return this.stats.enemiesDefeated >= this.getTotalEnemyCount()
  }

  private checkPlayerDead(): boolean {
    return this.stats.playerDamageTaken >= this.getPlayerMaxHP()
  }

  private getTotalEnemyCount(): number {
    return 5
  }

  private getPlayerMaxHP(): number {
    return 100
  }

  private createSettlement(result: BattleResult): SettlementData {
    const rewards = this.calculateRewards(result)
    const rating = this.calculateRating(result)

    const settlement: SettlementData = {
      result,
      chapter: 1,
      level: 1,
      stats: { ...this.stats },
      rewards,
      isFirstClear: false,
      rating,
    }

    this.executeCallbacks('settlementCreated', settlement)

    return settlement
  }

  private calculateRewards(result: BattleResult): RewardConfig {
    const baseGold = result === BattleResult.VICTORY ? 50 : 10
    const baseExp = result === BattleResult.VICTORY ? 30 : 5

    const ratingBonus = this.calculateRating(result) / 5

    const gold = Math.floor(baseGold * (1 + ratingBonus * 0.5))
    const exp = Math.floor(baseExp * (1 + ratingBonus * 0.3))
    const gems = result === BattleResult.VICTORY ? Math.floor(5 * ratingBonus) : 0

    return {
      gold,
      exp,
      gems,
      items: [],
      bonusMultiplier: 1 + ratingBonus * 0.5,
    }
  }

  private calculateRating(result: BattleResult): number {
    if (result === BattleResult.DEFEAT) {
      return 0
    }

    let rating = 3

    if (this.stats.playerDamageTaken === 0) {
      rating += 2
    } else if (this.stats.playerDamageTaken < this.getPlayerMaxHP() * 0.3) {
      rating += 1
    }

    if (this.stats.totalRounds <= 10) {
      rating += 1
    }

    if (this.stats.criticalHits >= 5) {
      rating += 0.5
    }

    if (this.stats.patternsMatched >= 10) {
      rating += 0.5
    }

    if (this.stats.rerollsUsed === 0) {
      rating += 0.5
    }

    return Math.min(5, Math.max(1, rating))
  }

  public addVictoryCondition(condition: VictoryCondition): void {
    this.victoryConditions.push(condition)
  }

  public addDefeatCondition(condition: DefeatCondition): void {
    this.defeatConditions.push(condition)
  }

  public removeVictoryCondition(type: string): void {
    this.victoryConditions = this.victoryConditions.filter((c) => c.type !== type)
  }

  public removeDefeatCondition(type: string): void {
    this.defeatConditions = this.defeatConditions.filter((c) => c.type !== type)
  }

  public updateStat(stat: keyof BattleStats, value: number): void {
    this.stats[stat] = value
    this.executeCallbacks('statUpdated', stat, value)
  }

  public incrementStat(stat: keyof BattleStats, amount: number = 1): void {
    this.stats[stat] += amount
    this.executeCallbacks('statIncremented', stat, this.stats[stat])
  }

  public recordDamageDealt(damage: number): void {
    this.stats.playerDamageDealt += damage
    this.executeCallbacks('damageDealtRecorded', damage)
  }

  public recordDamageTaken(damage: number): void {
    this.stats.playerDamageTaken += damage
    this.executeCallbacks('damageTakenRecorded', damage)
  }

  public recordEnemyDefeated(): void {
    this.stats.enemiesDefeated++
    this.executeCallbacks('enemyDefeatedRecorded', this.stats.enemiesDefeated)
  }

  public recordCriticalHit(): void {
    this.stats.criticalHits++
    this.executeCallbacks('criticalHitRecorded', this.stats.criticalHits)
  }

  public recordPatternMatched(): void {
    this.stats.patternsMatched++
    this.executeCallbacks('patternMatchedRecorded', this.stats.patternsMatched)
  }

  public recordRerollUsed(): void {
    this.stats.rerollsUsed++
    this.executeCallbacks('rerollUsedRecorded', this.stats.rerollsUsed)
  }

  public recordRound(): void {
    this.stats.totalRounds++
    this.executeCallbacks('roundRecorded', this.stats.totalRounds)
  }

  public getStats(): BattleStats {
    return { ...this.stats }
  }

  public resetStats(): void {
    this.stats = {
      totalRounds: 0,
      playerDamageDealt: 0,
      playerDamageTaken: 0,
      enemiesDefeated: 0,
      criticalHits: 0,
      patternsMatched: 0,
      rerollsUsed: 0,
      timeElapsed: 0,
    }
    this.executeCallbacks('statsReset')
  }

  public getVictoryConditions(): VictoryCondition[] {
    return [...this.victoryConditions]
  }

  public getDefeatConditions(): DefeatCondition[] {
    return [...this.defeatConditions]
  }

  public isBattleActive(): boolean {
    return this.isBattleActive
  }

  public getTimeElapsed(): number {
    if (this.isBattleActive) {
      return Date.now() - this.startTime
    }
    return this.stats.timeElapsed
  }

  public registerCallback(event: string, callback: (...args: any[]) => void): void {
    if (!this.settlementCallbacks.has(event)) {
      this.settlementCallbacks.set(event, [])
    }
    this.settlementCallbacks.get(event)!.push(callback)
  }

  private executeCallbacks(event: string, ...args: any[]): void {
    const callbacks = this.settlementCallbacks.get(event)
    if (callbacks) {
      callbacks.forEach((callback) => callback(...args))
    }
  }

  public reset(): void {
    this.isBattleActive = false
    this.resetStats()
    this.startTime = 0
    this.endTime = 0
    this.executeCallbacks('settlementReset')
  }
}
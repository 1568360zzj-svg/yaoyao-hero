import { Dice } from '../types/BattleTypes'

export enum PatternType {
  FIVE_OF_A_KIND = 'FIVE_OF_A_KIND',
  FOUR_OF_A_KIND = 'FOUR_OF_A_KIND',
  FULL_HOUSE = 'FULL_HOUSE',
  LARGE_STRAIGHT = 'LARGE_STRAIGHT',
  SMALL_STRAIGHT = 'SMALL_STRAIGHT',
  THREE_OF_A_KIND = 'THREE_OF_A_KIND',
  TWO_PAIR = 'TWO_PAIR',
  ONE_PAIR = 'ONE_PAIR',
  ALL_ODD = 'ALL_ODD',
  ALL_EVEN = 'ALL_EVEN',
  HIGH_CARD = 'HIGH_CARD',
}

export interface PatternMatch {
  type: PatternType
  name: string
  multiplier: number
  dice: Dice[]
  matchedDice: number[]
}

export interface PatternConfig {
  [PatternType.FIVE_OF_A_KIND]: { multiplier: number; name: string }
  [PatternType.FOUR_OF_A_KIND]: { multiplier: number; name: string }
  [PatternType.FULL_HOUSE]: { multiplier: number; name: string }
  [PatternType.LARGE_STRAIGHT]: { multiplier: number; name: string }
  [PatternType.SMALL_STRAIGHT]: { multiplier: number; name: string }
  [PatternType.THREE_OF_A_KIND]: { multiplier: number; name: string }
  [PatternType.TWO_PAIR]: { multiplier: number; name: string }
  [PatternType.ONE_PAIR]: { multiplier: number; name: string }
  [PatternType.ALL_ODD]: { multiplier: number; name: string }
  [PatternType.ALL_EVEN]: { multiplier: number; name: string }
  [PatternType.HIGH_CARD]: { multiplier: number; name: string }
}

export class PatternMatcher {
  private config: PatternConfig
  private patternCallbacks: Map<string, ((...args: any[]) => void)[]> = new Map()

  constructor(config?: Partial<PatternConfig>) {
    this.config = {
      [PatternType.FIVE_OF_A_KIND]: { multiplier: 10, name: '五条' },
      [PatternType.FOUR_OF_A_KIND]: { multiplier: 7, name: '四条' },
      [PatternType.FULL_HOUSE]: { multiplier: 5, name: '葫芦' },
      [PatternType.LARGE_STRAIGHT]: { multiplier: 4, name: '大顺子' },
      [PatternType.SMALL_STRAIGHT]: { multiplier: 3, name: '小顺子' },
      [PatternType.THREE_OF_A_KIND]: { multiplier: 3, name: '三条' },
      [PatternType.TWO_PAIR]: { multiplier: 2, name: '两对' },
      [PatternType.ONE_PAIR]: { multiplier: 1.5, name: '一对' },
      [PatternType.ALL_ODD]: { multiplier: 2, name: '全奇数' },
      [PatternType.ALL_EVEN]: { multiplier: 2, name: '全偶数' },
      [PatternType.HIGH_CARD]: { multiplier: 1, name: '高牌' },
      ...config,
    }
  }

  public checkPatterns(dice: Dice[]): PatternMatch[] {
    const matches: PatternMatch[] = []

    if (dice.length === 0) {
      return matches
    }

    const values = dice.map((d) => d.value)
    const valueCounts = this.getValueCounts(values)

    if (this.checkFiveOfAKind(valueCounts)) {
      matches.push(this.createPatternMatch(PatternType.FIVE_OF_A_KIND, dice, this.getMatchedDice(dice, valueCounts, 5)))
    }

    if (this.checkFourOfAKind(valueCounts)) {
      matches.push(this.createPatternMatch(PatternType.FOUR_OF_A_KIND, dice, this.getMatchedDice(dice, valueCounts, 4)))
    }

    if (this.checkFullHouse(valueCounts)) {
      matches.push(this.createPatternMatch(PatternType.FULL_HOUSE, dice, this.getMatchedDiceForFullHouse(dice, valueCounts)))
    }

    if (this.checkLargeStraight(values)) {
      matches.push(this.createPatternMatch(PatternType.LARGE_STRAIGHT, dice, dice.map((d) => d.id)))
    }

    if (this.checkSmallStraight(values)) {
      matches.push(this.createPatternMatch(PatternType.SMALL_STRAIGHT, dice, this.getMatchedDiceForStraight(dice, values, 4)))
    }

    if (this.checkThreeOfAKind(valueCounts)) {
      matches.push(this.createPatternMatch(PatternType.THREE_OF_A_KIND, dice, this.getMatchedDice(dice, valueCounts, 3)))
    }

    if (this.checkTwoPair(valueCounts)) {
      matches.push(this.createPatternMatch(PatternType.TWO_PAIR, dice, this.getMatchedDiceForTwoPair(dice, valueCounts)))
    }

    if (this.checkOnePair(valueCounts)) {
      matches.push(this.createPatternMatch(PatternType.ONE_PAIR, dice, this.getMatchedDice(dice, valueCounts, 2)))
    }

    if (this.checkAllOdd(values)) {
      matches.push(this.createPatternMatch(PatternType.ALL_ODD, dice, dice.map((d) => d.id)))
    }

    if (this.checkAllEven(values)) {
      matches.push(this.createPatternMatch(PatternType.ALL_EVEN, dice, dice.map((d) => d.id)))
    }

    if (matches.length === 0) {
      const highestDice = this.getHighestDice(dice)
      matches.push(this.createPatternMatch(PatternType.HIGH_CARD, dice, [highestDice.id]))
    }

    this.executeCallbacks('patternsChecked', matches)

    return matches
  }

  public getBestPattern(dice: Dice[]): PatternMatch | null {
    const matches = this.checkPatterns(dice)

    if (matches.length === 0) {
      return null
    }

    return matches.reduce((best, current) => {
      return current.multiplier > best.multiplier ? current : best
    })
  }

  private getValueCounts(values: number[]): Map<number, number> {
    const counts = new Map<number, number>()
    values.forEach((value) => {
      counts.set(value, (counts.get(value) || 0) + 1)
    })
    return counts
  }

  private checkFiveOfAKind(valueCounts: Map<number, number>): boolean {
    return Array.from(valueCounts.values()).some((count) => count >= 5)
  }

  private checkFourOfAKind(valueCounts: Map<number, number>): boolean {
    return Array.from(valueCounts.values()).some((count) => count >= 4)
  }

  private checkFullHouse(valueCounts: Map<number, number>): boolean {
    const counts = Array.from(valueCounts.values())
    return counts.includes(3) && counts.includes(2)
  }

  private checkLargeStraight(values: number[]): boolean {
    const sorted = [...new Set(values)].sort((a, b) => a - b)
    if (sorted.length !== 5) return false

    for (let i = 0; i < sorted.length - 1; i++) {
      if (sorted[i + 1] - sorted[i] !== 1) {
        return false
      }
    }
    return true
  }

  private checkSmallStraight(values: number[]): boolean {
    const sorted = [...new Set(values)].sort((a, b) => a - b)
    if (sorted.length < 4) return false

    for (let i = 0; i <= sorted.length - 4; i++) {
      let isStraight = true
      for (let j = i; j < i + 3; j++) {
        if (sorted[j + 1] - sorted[j] !== 1) {
          isStraight = false
          break
        }
      }
      if (isStraight) return true
    }
    return false
  }

  private checkThreeOfAKind(valueCounts: Map<number, number>): boolean {
    return Array.from(valueCounts.values()).some((count) => count >= 3)
  }

  private checkTwoPair(valueCounts: Map<number, number>): boolean {
    const pairs = Array.from(valueCounts.values()).filter((count) => count >= 2)
    return pairs.length >= 2
  }

  private checkOnePair(valueCounts: Map<number, number>): boolean {
    return Array.from(valueCounts.values()).some((count) => count >= 2)
  }

  private checkAllOdd(values: number[]): boolean {
    return values.every((value) => value % 2 === 1)
  }

  private checkAllEven(values: number[]): boolean {
    return values.every((value) => value % 2 === 0)
  }

  private createPatternMatch(type: PatternType, dice: Dice[], matchedDice: number[]): PatternMatch {
    return {
      type,
      name: this.config[type].name,
      multiplier: this.config[type].multiplier,
      dice: [...dice],
      matchedDice,
    }
  }

  private getMatchedDice(dice: Dice[], valueCounts: Map<number, number>, count: number): number[] {
    for (const [value, countValue] of valueCounts.entries()) {
      if (countValue >= count) {
        return dice.filter((d) => d.value === value).map((d) => d.id)
      }
    }
    return []
  }

  private getMatchedDiceForFullHouse(dice: Dice[], valueCounts: Map<number, number>): number[] {
    const threeValue = Array.from(valueCounts.entries()).find(([_, count]) => count >= 3)?.[0]
    const twoValue = Array.from(valueCounts.entries()).find(([_, count]) => count >= 2 && _ !== threeValue)?.[0]

    const matchedDice: number[] = []
    if (threeValue !== undefined) {
      matchedDice.push(...dice.filter((d) => d.value === threeValue).slice(0, 3).map((d) => d.id))
    }
    if (twoValue !== undefined) {
      matchedDice.push(...dice.filter((d) => d.value === twoValue).slice(0, 2).map((d) => d.id))
    }
    return matchedDice
  }

  private getMatchedDiceForStraight(dice: Dice[], values: number[], length: number): number[] {
    const sorted = [...new Set(values)].sort((a, b) => a - b)

    for (let i = 0; i <= sorted.length - length; i++) {
      let isStraight = true
      for (let j = i; j < i + length - 1; j++) {
        if (sorted[j + 1] - sorted[j] !== 1) {
          isStraight = false
          break
        }
      }
      if (isStraight) {
        const straightValues = sorted.slice(i, i + length)
        return dice.filter((d) => straightValues.includes(d.value)).map((d) => d.id)
      }
    }
    return []
  }

  private getMatchedDiceForTwoPair(dice: Dice[], valueCounts: Map<number, number>): number[] {
    const pairs = Array.from(valueCounts.entries())
      .filter(([_, count]) => count >= 2)
      .sort((a, b) => b[0] - a[0])
      .slice(0, 2)

    const matchedDice: number[] = []
    pairs.forEach(([value, _]) => {
      matchedDice.push(...dice.filter((d) => d.value === value).slice(0, 2).map((d) => d.id))
    })
    return matchedDice
  }

  private getHighestDice(dice: Dice[]): Dice {
    return dice.reduce((highest, current) => {
      return current.value > highest.value ? current : highest
    })
  }

  public registerCallback(event: string, callback: (...args: any[]) => void): void {
    if (!this.patternCallbacks.has(event)) {
      this.patternCallbacks.set(event, [])
    }
    this.patternCallbacks.get(event)!.push(callback)
  }

  private executeCallbacks(event: string, ...args: any[]): void {
    const callbacks = this.patternCallbacks.get(event)
    if (callbacks) {
      callbacks.forEach((callback) => callback(...args))
    }
  }

  public getConfig(): PatternConfig {
    return { ...this.config }
  }

  public setConfig(config: Partial<PatternConfig>): void {
    this.config = { ...this.config, ...config }
  }

  public getPatternMultiplier(type: PatternType): number {
    return this.config[type]?.multiplier || 1
  }

  public getPatternName(type: PatternType): string {
    return this.config[type]?.name || 'Unknown'
  }
}
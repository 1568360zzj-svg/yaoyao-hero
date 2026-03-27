import { Dice } from './DiceSystem'
import { PatternType, PatternMatch } from './PatternMatcher'
import { logger } from '@utils/Logger'

export interface DiceExtensionConfig {
  minDiceCount: number
  maxDiceCount: number
  initialDiceCount: number
  unlockThresholds: Map<number, number>
}

export interface HighOrderPattern {
  type: 'FOUR_OF_A_KIND_FIVE' | 'FULL_HOUSE_FIVE' | 'LARGE_STRAIGHT_FIVE' | 'SMALL_STRAIGHT_FIVE'
  name: string
  multiplier: number
  condition: (dice: number[]) => boolean
}

export class DiceExtensionSystem {
  private config: DiceExtensionConfig
  private currentDiceCount: number
  private highOrderPatterns: HighOrderPattern[] = []
  private extensionCallbacks: Map<string, ((...args: any[]) => void)[]> = new Map()

  constructor(config?: Partial<DiceExtensionConfig>) {
    this.config = {
      minDiceCount: 2,
      maxDiceCount: 5,
      initialDiceCount: 3,
      unlockThresholds: new Map([
        [2, 1],
        [3, 3],
        [4, 7],
        [5, 15],
      ]),
      ...config,
    }
    this.currentDiceCount = this.config.initialDiceCount
    this.initializeHighOrderPatterns()
  }

  private initializeHighOrderPatterns(): void {
    this.highOrderPatterns = [
      {
        type: 'FOUR_OF_A_KIND_FIVE',
        name: '四条（五骰）',
        multiplier: 8,
        condition: (dice: number[]) => {
          const counts = this.getValueCounts(dice)
          return Object.values(counts).some((count) => count >= 4)
        },
      },
      {
        type: 'FULL_HOUSE_FIVE',
        name: '豪华葫芦（五骰）',
        multiplier: 6,
        condition: (dice: number[]) => {
          const counts = this.getValueCounts(dice)
          const values = Object.values(counts)
          return values.includes(3) && values.includes(2)
        },
      },
      {
        type: 'LARGE_STRAIGHT_FIVE',
        name: '大顺子（五骰）',
        multiplier: 5,
        condition: (dice: number[]) => {
          const unique = [...new Set(dice)].sort((a, b) => a - b)
          if (unique.length !== 5) return false
          for (let i = 0; i < unique.length - 1; i++) {
            if (unique[i + 1] - unique[i] !== 1) return false
          }
          return true
        },
      },
      {
        type: 'SMALL_STRAIGHT_FIVE',
        name: '小顺子（五骰）',
        multiplier: 4,
        condition: (dice: number[]) => {
          const unique = [...new Set(dice)].sort((a, b) => a - b)
          if (unique.length < 4) return false
          for (let i = 0; i < unique.length - 1; i++) {
            if (unique[i + 1] - unique[i] !== 1) return false
          }
          return true
        },
      },
    ]
  }

  public canIncreaseDiceCount(): boolean {
    return this.currentDiceCount < this.config.maxDiceCount
  }

  public canDecreaseDiceCount(): boolean {
    return this.currentDiceCount > this.config.minDiceCount
  }

  public increaseDiceCount(): boolean {
    if (!this.canIncreaseDiceCount()) {
      logger.warn('[DiceExtensionSystem] Cannot increase dice count')
      return false
    }

    const previousCount = this.currentDiceCount
    this.currentDiceCount++

    this.executeCallbacks('diceCountIncreased', this.currentDiceCount, previousCount)

    return true
  }

  public decreaseDiceCount(): boolean {
    if (!this.canDecreaseDiceCount()) {
      logger.warn('[DiceExtensionSystem] Cannot decrease dice count')
      return false
    }

    const previousCount = this.currentDiceCount
    this.currentDiceCount--

    this.executeCallbacks('diceCountDecreased', this.currentDiceCount, previousCount)

    return true
  }

  public setDiceCount(count: number): boolean {
    if (count < this.config.minDiceCount || count > this.config.maxDiceCount) {
      logger.warn(`[DiceExtensionSystem] Invalid dice count: ${count}`)
      return false
    }

    const previousCount = this.currentDiceCount
    this.currentDiceCount = count

    this.executeCallbacks('diceCountChanged', this.currentDiceCount, previousCount)

    return true
  }

  public getCurrentDiceCount(): number {
    return this.currentDiceCount
  }

  public getDiceCountForLevel(level: number): number {
    let diceCount = this.config.initialDiceCount

    this.config.unlockThresholds.forEach((threshold, count) => {
      if (level >= threshold) {
        diceCount = Math.max(diceCount, count)
      }
    })

    return Math.min(diceCount, this.config.maxDiceCount)
  }

  public unlockDiceCount(level: number): number | null {
    const newCount = this.getDiceCountForLevel(level)

    if (newCount > this.currentDiceCount) {
      this.setDiceCount(newCount)
      return newCount
    }

    return null
  }

  public checkHighOrderPatterns(dice: Dice[]): PatternMatch[] {
    const matches: PatternMatch[] = []

    if (dice.length < 4) {
      return matches
    }

    const values = dice.map((d) => d.value)

    this.highOrderPatterns.forEach((pattern) => {
      if (pattern.condition(values)) {
        matches.push({
          type: this.mapPatternType(pattern.type),
          name: pattern.name,
          multiplier: pattern.multiplier,
          dice: [...dice],
          matchedDice: dice.map((d) => d.id),
        })
      }
    })

    this.executeCallbacks('highOrderPatternsChecked', matches)

    return matches
  }

  private mapPatternType(highOrderType: HighOrderPattern['type']): PatternType {
    const mapping: Record<HighOrderPattern['type'], PatternType> = {
      'FOUR_OF_A_KIND_FIVE': PatternType.FOUR_OF_A_KIND,
      'FULL_HOUSE_FIVE': PatternType.FULL_HOUSE,
      'LARGE_STRAIGHT_FIVE': PatternType.LARGE_STRAIGHT,
      'SMALL_STRAIGHT_FIVE': PatternType.SMALL_STRAIGHT,
    }
    return mapping[highOrderType]
  }

  private getValueCounts(values: number[]): Record<number, number> {
    const counts: Record<number, number> = {}
    values.forEach((value) => {
      counts[value] = (counts[value] || 0) + 1
    })
    return counts
  }

  public getOptimalDiceLayout(count: number): {
    positions: Array<{ x: number; y: number }>
    width: number
    height: number
  } {
    const layouts: Array<{ positions: Array<{ x: number; y: number }>; width: number; height: number }> = []

    switch (count) {
      case 2:
        layouts.push({
          positions: [
            { x: -0.5, y: 0 },
            { x: 0.5, y: 0 },
          ],
          width: 2,
          height: 1,
        })
        break
      case 3:
        layouts.push({
          positions: [
            { x: -1, y: 0 },
            { x: 0, y: 0 },
            { x: 1, y: 0 },
          ],
          width: 3,
          height: 1,
        })
        break
      case 4:
        layouts.push({
          positions: [
            { x: -1.5, y: 0 },
            { x: -0.5, y: 0 },
            { x: 0.5, y: 0 },
            { x: 1.5, y: 0 },
          ],
          width: 4,
          height: 1,
        })
        break
      case 5:
        layouts.push({
          positions: [
            { x: -2, y: 0 },
            { x: -1, y: 0 },
            { x: 0, y: 0 },
            { x: 1, y: 0 },
            { x: 2, y: 0 },
          ],
          width: 5,
          height: 1,
        })
        layouts.push({
          positions: [
            { x: -1, y: 0.5 },
            { x: 1, y: 0.5 },
            { x: -1, y: -0.5 },
            { x: 1, y: -0.5 },
            { x: 0, y: 0 },
          ],
          width: 3,
          height: 2,
        })
        break
    }

    return layouts[0] || layouts[Math.floor(Math.random() * layouts.length)]
  }

  public registerCallback(event: string, callback: (...args: any[]) => void): void {
    if (!this.extensionCallbacks.has(event)) {
      this.extensionCallbacks.set(event, [])
    }
    this.extensionCallbacks.get(event)!.push(callback)
  }

  private executeCallbacks(event: string, ...args: any[]): void {
    const callbacks = this.extensionCallbacks.get(event)
    if (callbacks) {
      callbacks.forEach((callback) => callback(...args))
    }
  }

  public getConfig(): DiceExtensionConfig {
    return { ...this.config }
  }

  public setConfig(config: Partial<DiceExtensionConfig>): void {
    this.config = { ...this.config, ...config }
  }

  public reset(): void {
    this.currentDiceCount = this.config.initialDiceCount
    this.executeCallbacks('extensionSystemReset')
  }
}
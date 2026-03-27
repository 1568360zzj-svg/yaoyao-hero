/**
 * 骰型系统
 * 实现11种骰型判定算法，包括优先级判定
 */

import { Dice, PatternResult } from '../types/BattleTypes'
import { EventManager } from '../managers/EventManager'

/**
 * 骰型定义
 */
interface PatternDefinition {
  pattern_id: string
  pattern_name: string
  priority: number
  multiplier: number
  special_effect: string | null
  check: (dice: Dice[]) => PatternResult | null
}

/**
 * 骰型系统类
 */
export class PatternSystem {
  private eventManager: EventManager
  private patterns: PatternDefinition[]

  constructor(eventManager: EventManager) {
    this.eventManager = eventManager
    this.patterns = this.initPatterns()
  }

  /**
   * 初始化骰型定义
   */
  private initPatterns(): PatternDefinition[] {
    return [
      // 5骰骰型
      {
        pattern_id: 'P011',
        pattern_name: '满堂红',
        priority: 11,
        multiplier: 8.0,
        special_effect: null,
        check: (dice) => this.checkFullHouse(dice),
      },
      // 4骰骰型
      {
        pattern_id: 'P010',
        pattern_name: '长顺',
        priority: 10,
        multiplier: 6.0,
        special_effect: null,
        check: (dice) => this.checkLongStraight(dice),
      },
      {
        pattern_id: 'P009',
        pattern_name: '炸弹',
        priority: 9,
        multiplier: 5.0,
        special_effect: null,
        check: (dice) => this.checkBomb(dice),
      },
      {
        pattern_id: 'P008',
        pattern_name: '葫芦',
        priority: 8,
        multiplier: 4.0,
        special_effect: null,
        check: (dice) => this.checkFourOfAKind(dice),
      },
      {
        pattern_id: 'P007',
        pattern_name: '两对',
        priority: 7,
        multiplier: 3.0,
        special_effect: null,
        check: (dice) => this.checkTwoPairs(dice),
      },
      // 3骰骰型
      {
        pattern_id: 'P006',
        pattern_name: '顺子',
        priority: 6,
        multiplier: 3.0,
        special_effect: null,
        check: (dice) => this.checkStraight(dice),
      },
      {
        pattern_id: 'P005',
        pattern_name: '三条',
        priority: 5,
        multiplier: 3.0,
        special_effect: null,
        check: (dice) => this.checkThreeOfAKind(dice),
      },
      // 2骰骰型
      {
        pattern_id: 'P004',
        pattern_name: '一一归元',
        priority: 4,
        multiplier: 1.5,
        special_effect: 'HEAL_FULL',
        check: (dice) => this.checkAllOnes(dice),
      },
      {
        pattern_id: 'P003',
        pattern_name: '六六顺',
        priority: 3,
        multiplier: 2.5,
        special_effect: null,
        check: (dice) => this.checkAllSixes(dice),
      },
      {
        pattern_id: 'P002',
        pattern_name: '对子',
        priority: 2,
        multiplier: 2.0,
        special_effect: null,
        check: (dice) => this.checkPair(dice),
      },
      {
        pattern_id: 'P001',
        pattern_name: '高骰',
        priority: 1,
        multiplier: 1.0,
        special_effect: null,
        check: (dice) => this.checkHighDice(dice),
      },
    ]
  }

  /**
   * 判定骰型
   */
  public checkPattern(dice: Dice[]): PatternResult | null {
    // 按优先级从高到低检查
    for (const pattern of this.patterns) {
      const result = pattern.check(dice)
      if (result) {
        // 触发骰型匹配事件
        this.eventManager.emit('PATTERN_MATCHED', {
          pattern_id: pattern.pattern_id,
          pattern_name: pattern.pattern_name,
          multiplier: pattern.multiplier,
          matched_dice: result.matched_dice,
        })

        return result
      }
    }

    // 没有匹配的骰型
    this.eventManager.emit('PATTERN_FAILED', {
      dice: dice,
    })

    return null
  }

  /**
   * 检查满堂红（5颗骰子：3颗相同 + 2颗相同）
   */
  private checkFullHouse(dice: Dice[]): PatternResult | null {
    if (dice.length < 5) return null

    const distribution = this.getDistribution(dice)
    const counts = Array.from(distribution.values()).sort((a, b) => b - a)

    if (counts[0] === 3 && counts[1] === 2) {
      const threeOfAKindValue = this.findValueWithCount(distribution, 3)
      const pairValue = this.findValueWithCount(distribution, 2)

      return {
        pattern_id: 'P011',
        pattern_name: '满堂红',
        multiplier: 8.0,
        special_effect: null,
        matched_dice: this.getDiceIndicesByValue(dice, threeOfAKindValue).concat(
          this.getDiceIndicesByValue(dice, pairValue)
        ),
      }
    }

    return null
  }

  /**
   * 检查长顺（5颗骰子：连续5个点数）
   */
  private checkLongStraight(dice: Dice[]): PatternResult | null {
    if (dice.length < 5) return null

    const values = dice.map(d => d.face).sort((a, b) => a - b)
    const isStraight = this.isConsecutive(values)

    if (isStraight) {
      return {
        pattern_id: 'P010',
        pattern_name: '长顺',
        multiplier: 6.0,
        special_effect: null,
        matched_dice: dice.map(d => d.index),
      }
    }

    return null
  }

  /**
   * 检查炸弹（4颗骰子：4颗相同）
   */
  private checkBomb(dice: Dice[]): PatternResult | null {
    if (dice.length < 4) return null

    const distribution = this.getDistribution(dice)
    for (const [value, count] of distribution.entries()) {
      if (count >= 4) {
        return {
          pattern_id: 'P009',
          pattern_name: '炸弹',
          multiplier: 5.0,
          special_effect: null,
          matched_dice: this.getDiceIndicesByValue(dice, value).slice(0, 4),
        }
      }
    }

    return null
  }

  /**
   * 检查葫芦（4颗骰子：3颗相同 + 1颗任意）
   */
  private checkFourOfAKind(dice: Dice[]): PatternResult | null {
    if (dice.length < 4) return null

    const distribution = this.getDistribution(dice)
    for (const [value, count] of distribution.entries()) {
      if (count >= 3) {
        const indices = this.getDiceIndicesByValue(dice, value).slice(0, 3)
        // 找一个不同的骰子
        const otherDice = dice.find(d => d.face !== value)
        if (otherDice) {
          indices.push(otherDice.index)
          return {
            pattern_id: 'P008',
            pattern_name: '葫芦',
            multiplier: 4.0,
            special_effect: null,
            matched_dice: indices,
          }
        }
      }
    }

    return null
  }

  /**
   * 检查两对（4颗骰子：2个对子）
   */
  private checkTwoPairs(dice: Dice[]): PatternResult | null {
    if (dice.length < 4) return null

    const distribution = this.getDistribution(dice)
    const pairs: number[] = []

    for (const [value, count] of distribution.entries()) {
      if (count >= 2) {
        pairs.push(value)
      }
    }

    if (pairs.length >= 2) {
      const indices = this.getDiceIndicesByValue(dice, pairs[0]).slice(0, 2).concat(
        this.getDiceIndicesByValue(dice, pairs[1]).slice(0, 2)
      )
      return {
        pattern_id: 'P007',
        pattern_name: '两对',
        multiplier: 3.0,
        special_effect: null,
        matched_dice: indices,
      }
    }

    return null
  }

  /**
   * 检查顺子（3颗骰子：连续3个点数）
   */
  private checkStraight(dice: Dice[]): PatternResult | null {
    if (dice.length < 3) return null

    const values = dice.map(d => d.face).sort((a, b) => a - b)

    // 检查所有可能的3骰顺子
    for (let i = 0; i <= values.length - 3; i++) {
      const subset = values.slice(i, i + 3)
      if (this.isConsecutive(subset)) {
        const matchedIndices = dice
          .filter(d => subset.includes(d.face))
          .map(d => d.index)
          .slice(0, 3)

        return {
          pattern_id: 'P006',
          pattern_name: '顺子',
          multiplier: 3.0,
          special_effect: null,
          matched_dice: matchedIndices,
        }
      }
    }

    return null
  }

  /**
   * 检查三条（3颗骰子：3颗相同）
   */
  private checkThreeOfAKind(dice: Dice[]): PatternResult | null {
    if (dice.length < 3) return null

    const distribution = this.getDistribution(dice)
    for (const [value, count] of distribution.entries()) {
      if (count >= 3) {
        return {
          pattern_id: 'P005',
          pattern_name: '三条',
          multiplier: 3.0,
          special_effect: null,
          matched_dice: this.getDiceIndicesByValue(dice, value).slice(0, 3),
        }
      }
    }

    return null
  }

  /**
   * 检查一一归元（所有骰子都是1）
   */
  private checkAllOnes(dice: Dice[]): PatternResult | null {
    const allOnes = dice.every(d => d.face === 1)

    if (allOnes) {
      return {
        pattern_id: 'P004',
        pattern_name: '一一归元',
        multiplier: 1.5,
        special_effect: 'HEAL_FULL',
        matched_dice: dice.map(d => d.index),
      }
    }

    return null
  }

  /**
   * 检查六六顺（所有骰子都是6）
   */
  private checkAllSixes(dice: Dice[]): PatternResult | null {
    const allSixes = dice.every(d => d.face === 6)

    if (allSixes) {
      return {
        pattern_id: 'P003',
        pattern_name: '六六顺',
        multiplier: 2.5,
        special_effect: null,
        matched_dice: dice.map(d => d.index),
      }
    }

    return null
  }

  /**
   * 检查对子（2颗骰子：2颗相同）
   */
  private checkPair(dice: Dice[]): PatternResult | null {
    if (dice.length < 2) return null

    const distribution = this.getDistribution(dice)
    for (const [value, count] of distribution.entries()) {
      if (count >= 2) {
        return {
          pattern_id: 'P002',
          pattern_name: '对子',
          multiplier: 2.0,
          special_effect: null,
          matched_dice: this.getDiceIndicesByValue(dice, value).slice(0, 2),
        }
      }
    }

    return null
  }

  /**
   * 检查高骰（选择点数最高的骰子）
   */
  private checkHighDice(dice: Dice[]): PatternResult | null {
    if (dice.length === 0) return null

    const maxFace = Math.max(...dice.map(d => d.face))
    const highDiceIndices = dice
      .filter(d => d.face === maxFace)
      .map(d => d.index)

    return {
      pattern_id: 'P001',
      pattern_name: '高骰',
      multiplier: 1.0,
      special_effect: null,
      matched_dice: highDiceIndices.slice(0, 1), // 只取一颗
    }
  }

  /**
   * 获取骰子点数分布
   */
  private getDistribution(dice: Dice[]): Map<number, number> {
    const distribution = new Map<number, number>()
    dice.forEach(d => {
      const count = distribution.get(d.face) || 0
      distribution.set(d.face, count + 1)
    })
    return distribution
  }

  /**
   * 查找指定数量的点数值
   */
  private findValueWithCount(distribution: Map<number, number>, count: number): number {
    for (const [value, cnt] of distribution.entries()) {
      if (cnt === count) {
        return value
      }
    }
    return -1
  }

  /**
   * 获取指定点数的骰子索引
   */
  private getDiceIndicesByValue(dice: Dice[], value: number): number[] {
    return dice.filter(d => d.face === value).map(d => d.index)
  }

  /**
   * 检查数组是否连续
   */
  private isConsecutive(values: number[]): boolean {
    if (values.length < 2) return true

    for (let i = 1; i < values.length; i++) {
      if (values[i] !== values[i - 1] + 1) {
        return false
      }
    }
    return true
  }

  /**
   * 获取骰型定义
   */
  public getPatternDefinition(patternId: string): PatternDefinition | null {
    return this.patterns.find(p => p.pattern_id === patternId) || null
  }

  /**
   * 获取所有骰型定义
   */
  public getAllPatterns(): PatternDefinition[] {
    return this.patterns
  }

  /**
   * 获取骰型优先级
   */
  public getPatternPriority(patternId: string): number {
    const pattern = this.getPatternDefinition(patternId)
    return pattern ? pattern.priority : 0
  }

  /**
   * 获取骰型倍率
   */
  public getPatternMultiplier(patternId: string): number {
    const pattern = this.getPatternDefinition(patternId)
    return pattern ? pattern.multiplier : 1.0
  }

  /**
   * 获取骰型特殊效果
   */
  public getPatternSpecialEffect(patternId: string): string | null {
    const pattern = this.getPatternDefinition(patternId)
    return pattern ? pattern.special_effect : null
  }
}

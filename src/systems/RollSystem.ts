/**
 * 投掷系统
 * 管理骰子投掷与重掷机制，包括动画、次数管理等
 */

import { DiceSystem } from './DiceSystem'
import { EventManager } from '../managers/EventManager'
import { BattleState } from '../types/BattleTypes'
import { logger } from '@utils/Logger'

/**
 * 投掷系统类
 */
export class RollSystem {
  private diceSystem: DiceSystem
  private eventManager: EventManager
  private isRolling: boolean
  private rollDuration: number
  private rerollDuration: number
  private diceStopInterval: number
  private battleState: BattleState | null

  constructor(diceSystem: DiceSystem, eventManager: EventManager) {
    this.diceSystem = diceSystem
    this.eventManager = eventManager
    this.isRolling = false
    this.rollDuration = 800 // 投掷动画持续时间（毫秒）
    this.rerollDuration = 500 // 重掷动画持续时间（毫秒）
    this.diceStopInterval = 150 // 骰子停止间隔（毫秒）
    this.battleState = null
  }

  public setBattleState(state: BattleState): void {
    this.battleState = state
  }

  /**
   * 投掷所有骰子
   */
  public async rollAllDice(): Promise<void> {
    if (this.isRolling) {
      logger.warn('Already rolling, please wait')
      return
    }

    this.isRolling = true

    // 触发投掷开始事件
    this.eventManager.emit('ROLL_START', {
      type: 'ROLL_ALL',
      duration: this.rollDuration,
    })

    // 投掷所有骰子
    const dice = this.diceSystem.rollAllDice()

    // 模拟投掷动画（骰子依次停止）
    await this.simulateRollAnimation(dice, this.rollDuration)

    // 触发投掷完成事件
    this.eventManager.emit('ROLL_COMPLETE', {
      dice: dice,
      type: 'ROLL_ALL',
    })

    this.isRolling = false
  }

  /**
   * 重掷指定骰子
   */
  public async rerollDice(indices: number[]): Promise<void> {
    if (this.isRolling) {
      logger.warn('Already rolling, please wait')
      return
    }

    // 检查重掷次数
    const rerollLeft = this.getRerollCount()
    if (rerollLeft <= 0) {
      logger.warn('No reroll attempts left')
      this.eventManager.emit('REROLL_FAILED', {
        reason: 'NO_ATTEMPTS_LEFT',
      })
      return
    }

    this.isRolling = true

    // 扣除重掷次数
    this.decrementRerollCount()

    // 触发重掷开始事件
    this.eventManager.emit('REROLL_START', {
      indices: indices,
      duration: this.rerollDuration,
      reroll_left: this.getRerollCount(),
    })

    // 重掷骰子
    const dice = this.diceSystem.rerollDice(indices)

    // 模拟重掷动画
    await this.simulateRerollAnimation(dice, indices, this.rerollDuration)

    // 触发重掷完成事件
    this.eventManager.emit('REROLL_COMPLETE', {
      dice: dice,
      rerolled_indices: indices,
      reroll_left: this.getRerollCount(),
    })

    this.isRolling = false
  }

  /**
   * 重掷所有未锁定的骰子
   */
  public async rerollAllUnlocked(): Promise<void> {
    const unlockedDice = this.diceSystem.getUnlockedDice()
    const indices = unlockedDice.map(dice => dice.index)
    await this.rerollDice(indices)
  }

  /**
   * 模拟投掷动画
   */
  private async simulateRollAnimation(dice: any[], duration: number): Promise<void> {
    return new Promise(resolve => {
      const startTime = Date.now()
      const stopTimes: number[] = []

      // 计算每颗骰子的停止时间
      dice.forEach((_, index) => {
        stopTimes.push(startTime + (index + 1) * this.diceStopInterval)
      })

      // 模拟骰子滚动
      const interval = setInterval(() => {
        const currentTime = Date.now()

        // 更新仍在滚动的骰子
        dice.forEach((diceData, index) => {
          if (currentTime < stopTimes[index]) {
            // 骰子仍在滚动，随机显示点数
            diceData.display_face = Math.floor(Math.random() * 6) + 1
            this.eventManager.emit('DICE_ROLLING', {
              dice_index: index,
              display_face: diceData.display_face,
            })
          }
        })

        // 检查是否所有骰子都已停止
        if (currentTime >= stopTimes[stopTimes.length - 1]) {
          clearInterval(interval)

          // 显示最终点数
          dice.forEach((diceData, index) => {
            diceData.display_face = diceData.face
            this.eventManager.emit('DICE_STOPPED', {
              dice_index: index,
              face: diceData.face,
            })
          })

          resolve()
        }
      }, 50) // 每50毫秒更新一次
    })
  }

  /**
   * 模拟重掷动画
   */
  private async simulateRerollAnimation(
    dice: any[],
    rerolledIndices: number[],
    duration: number
  ): Promise<void> {
    return new Promise(resolve => {
      const startTime = Date.now()
      const stopTimes: number[] = []

      // 计算每颗重掷骰子的停止时间
      rerolledIndices.forEach((diceIndex, arrayIndex) => {
        stopTimes.push(startTime + (arrayIndex + 1) * this.diceStopInterval)
      })

      // 模拟骰子滚动
      const interval = setInterval(() => {
        const currentTime = Date.now()

        // 更新仍在滚动的骰子
        rerolledIndices.forEach((diceIndex, arrayIndex) => {
          if (currentTime < stopTimes[arrayIndex]) {
            // 骰子仍在滚动，随机显示点数
            dice[diceIndex].display_face = Math.floor(Math.random() * 6) + 1
            this.eventManager.emit('DICE_REROLLING', {
              dice_index: diceIndex,
              display_face: dice[diceIndex].display_face,
            })
          }
        })

        // 检查是否所有骰子都已停止
        if (currentTime >= stopTimes[stopTimes.length - 1]) {
          clearInterval(interval)

          // 显示最终点数
          rerolledIndices.forEach(diceIndex => {
            dice[diceIndex].display_face = dice[diceIndex].face
            this.eventManager.emit('DICE_STOPPED', {
              dice_index: diceIndex,
              face: dice[diceIndex].face,
            })
          })

          resolve()
        }
      }, 50) // 每50毫秒更新一次
    })
  }

  /**
   * 获取重掷次数
   */
  public getRerollCount(): number {
    return this.battleState ? this.battleState.player.reroll_left : 0
  }

  /**
   * 获取最大重掷次数
   */
  public getMaxRerollCount(): number {
    return this.battleState ? this.battleState.player.reroll_per_round : 0
  }

  /**
   * 扣除重掷次数
   */
  private decrementRerollCount(): void {
    if (this.battleState) {
      this.battleState.player.reroll_left -= 1
    }
    this.eventManager.emit('REROLL_COUNT_CHANGED', {
      reroll_count: this.getRerollCount(),
      max_reroll_count: this.getMaxRerollCount(),
    })
  }

  /**
   * 重置重掷次数
   */
  public resetRerollCount(): void {
    // 这里需要重置玩家数据中的重掷次数
    // 暂时只是触发事件
    this.eventManager.emit('REROLL_COUNT_RESET', {
      reroll_count: this.getMaxRerollCount(),
      max_reroll_count: this.getMaxRerollCount(),
    })
  }

  /**
   * 设置最大重掷次数
   */
  public setMaxRerollCount(count: number): void {
    // 这里需要更新玩家数据中的最大重掷次数
    // 暂时只是触发事件
    this.eventManager.emit('MAX_REROLL_COUNT_CHANGED', {
      max_reroll_count: count,
    })
  }

  /**
   * 检查是否正在投掷
   */
  public isRollingNow(): boolean {
    return this.isRolling
  }

  /**
   * 检查是否可以重掷
   */
  public canReroll(): boolean {
    return !this.isRolling && this.getRerollCount() > 0
  }

  /**
   * 获取投掷持续时间
   */
  public getRollDuration(): number {
    return this.rollDuration
  }

  /**
   * 获取重掷持续时间
   */
  public getRerollDuration(): number {
    return this.rerollDuration
  }

  /**
   * 设置投掷持续时间
   */
  public setRollDuration(duration: number): void {
    this.rollDuration = duration
  }

  /**
   * 设置重掷持续时间
   */
  public setRerollDuration(duration: number): void {
    this.rerollDuration = duration
  }

  /**
   * 设置骰子停止间隔
   */
  public setDiceStopInterval(interval: number): void {
    this.diceStopInterval = interval
  }
}

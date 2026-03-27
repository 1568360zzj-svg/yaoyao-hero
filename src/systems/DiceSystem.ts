/**
 * 骰子系统
 * 管理3~5颗骰子的生成、随机、选择和交互
 */

import { Dice, MaterialType, Enchant } from '../types/BattleTypes'
import { EventManager } from '../managers/EventManager'
import { logger } from '@utils/Logger'

/**
 * 骰子系统类
 */
export class DiceSystem {
  private eventManager: EventManager
  private dice: Dice[]
  private maxDiceCount: number

  constructor(eventManager: EventManager, maxDiceCount: number = 3) {
    this.eventManager = eventManager
    this.maxDiceCount = maxDiceCount
    this.dice = this.initializeDice(maxDiceCount)
  }

  /**
   * 初始化骰子
   */
  private initializeDice(count: number): Dice[] {
    const dice: Dice[] = []
    for (let i = 0; i < count; i++) {
      dice.push(this.createDice(i))
    }
    return dice
  }

  /**
   * 创建单个骰子
   */
  private createDice(index: number): Dice {
    return {
      index,
      face: this.rollFace(),
      is_selected: false,
      is_locked: false,
      is_cursed: false,
      material: MaterialType.IRON, // 默认铁质
      enchants: [],
      enchant_slots: 2, // 默认2个附魔槽
      luck_bias: 0,
      consecutive_same_count: 0,
      last_face: 0,
    }
  }

  /**
   * 随机生成骰子点数（1~6）
   */
  private rollFace(): number {
    return Math.floor(Math.random() * 6) + 1
  }

  /**
   * 投掷所有骰子
   */
  public rollAllDice(): Dice[] {
    this.dice.forEach(dice => {
      if (!dice.is_locked) {
        dice.last_face = dice.face
        dice.face = this.rollFace()

        // 更新连续相同计数
        if (dice.face === dice.last_face) {
          dice.consecutive_same_count++
        } else {
          dice.consecutive_same_count = 0
        }
      }
    })

    // 触发骰子投掷事件
    this.eventManager.emit('DICE_ROLLED', {
      dice: this.dice,
    })

    return this.dice
  }

  /**
   * 重掷指定骰子
   */
  public rerollDice(indices: number[]): Dice[] {
    indices.forEach(index => {
      if (index >= 0 && index < this.dice.length) {
        const dice = this.dice[index]
        if (!dice.is_locked) {
          dice.last_face = dice.face
          dice.face = this.rollFace()

          // 更新连续相同计数
          if (dice.face === dice.last_face) {
            dice.consecutive_same_count++
          } else {
            dice.consecutive_same_count = 0
          }
        }
      }
    })

    // 触发骰子重掷事件
    this.eventManager.emit('DICE_REROLLED', {
      dice: this.dice,
      rerolled_indices: indices,
    })

    return this.dice
  }

  /**
   * 选择骰子
   */
  public selectDice(index: number): boolean {
    if (index >= 0 && index < this.dice.length) {
      const dice = this.dice[index]
      dice.is_selected = !dice.is_selected

      // 触发骰子选择/取消选择事件
      if (dice.is_selected) {
        this.eventManager.emit('DICE_SELECTED', {
          dice_index: index,
          dice: dice,
        })
      } else {
        this.eventManager.emit('DICE_DESELECTED', {
          dice_index: index,
          dice: dice,
        })
      }

      return true
    }
    return false
  }

  /**
   * 锁定/解锁骰子
   */
  public toggleDiceLock(index: number): boolean {
    if (index >= 0 && index < this.dice.length) {
      const dice = this.dice[index]
      dice.is_locked = !dice.is_locked

      // 触发骰子锁定/解锁事件
      if (dice.is_locked) {
        this.eventManager.emit('DICE_LOCKED', {
          dice_index: index,
          dice: dice,
        })
      } else {
        this.eventManager.emit('DICE_UNLOCKED', {
          dice_index: index,
          dice: dice,
        })
      }

      return true
    }
    return false
  }

  /**
   * 解锁所有骰子
   */
  public unlockAllDice(): void {
    this.dice.forEach(dice => {
      dice.is_locked = false
    })

    // 触发所有骰子解锁事件
    this.eventManager.emit('ALL_DICE_UNLOCKED', {
      dice: this.dice,
    })
  }

  /**
   * 取消所有骰子的选择
   */
  public deselectAllDice(): void {
    this.dice.forEach(dice => {
      dice.is_selected = false
    })
  }

  /**
   * 获取所有骰子
   */
  public getDice(): Dice[] {
    return this.dice
  }

  /**
   * 获取指定骰子
   */
  public getDiceByIndex(index: number): Dice | null {
    if (index >= 0 && index < this.dice.length) {
      return this.dice[index]
    }
    return null
  }

  /**
   * 获取已选择的骰子
   */
  public getSelectedDice(): Dice[] {
    return this.dice.filter(dice => dice.is_selected)
  }

  /**
   * 获取未锁定的骰子
   */
  public getUnlockedDice(): Dice[] {
    return this.dice.filter(dice => !dice.is_locked)
  }

  /**
   * 获取骰子数量
   */
  public getDiceCount(): number {
    return this.dice.length
  }

  /**
   * 设置骰子数量（2~5颗）
   */
  public setDiceCount(count: number): boolean {
    if (count < 2 || count > 5) {
      logger.warn('Dice count must be between 2 and 5')
      return false
    }

    if (count > this.dice.length) {
      // 增加骰子
      for (let i = this.dice.length; i < count; i++) {
        this.dice.push(this.createDice(i))
      }
    } else if (count < this.dice.length) {
      // 减少骰子
      this.dice = this.dice.slice(0, count)
    }

    this.maxDiceCount = count

    // 触发骰子数量变化事件
    this.eventManager.emit('DICE_COUNT_CHANGED', {
      old_count: this.dice.length,
      new_count: count,
    })

    return true
  }

  /**
   * 设置骰子材质
   */
  public setDiceMaterial(index: number, material: MaterialType): boolean {
    if (index >= 0 && index < this.dice.length) {
      this.dice[index].material = material

      // 触发材质变化事件
      this.eventManager.emit('DICE_MATERIAL_CHANGED', {
        dice_index: index,
        material: material,
      })

      return true
    }
    return false
  }

  /**
   * 添加附魔到骰子
   */
  public addEnchant(index: number, enchant: Enchant): boolean {
    if (index >= 0 && index < this.dice.length) {
      const dice = this.dice[index]
      if (dice.enchants.length < dice.enchant_slots) {
        dice.enchants.push(enchant)

        // 触发附魔装备事件
        this.eventManager.emit('ENCHANT_EQUIPPED', {
          dice_index: index,
          enchant: enchant,
        })

        return true
      }
    }
    return false
  }

  /**
   * 移除骰子的附魔
   */
  public removeEnchant(diceIndex: number, enchantIndex: number): boolean {
    if (diceIndex >= 0 && diceIndex < this.dice.length) {
      const dice = this.dice[diceIndex]
      if (enchantIndex >= 0 && enchantIndex < dice.enchants.length) {
        const removedEnchant = dice.enchants.splice(enchantIndex, 1)[0]

        // 触发附魔移除事件
        this.eventManager.emit('ENCHANT_REMOVED', {
          dice_index: diceIndex,
          enchant: removedEnchant,
        })

        return true
      }
    }
    return false
  }

  /**
   * 设置骰子附魔槽位数
   */
  public setEnchantSlots(index: number, slots: number): boolean {
    if (index >= 0 && index < this.dice.length) {
      this.dice[index].enchant_slots = slots
      return true
    }
    return false
  }

  /**
   * 设置骰子诅咒状态
   */
  public setDiceCursed(index: number, cursed: boolean): boolean {
    if (index >= 0 && index < this.dice.length) {
      this.dice[index].is_cursed = cursed
      return true
    }
    return false
  }

  /**
   * 设置骰子点数（用于特殊效果）
   */
  public setDiceFace(index: number, face: number): boolean {
    if (index >= 0 && index < this.dice.length && face >= 1 && face <= 6) {
      this.dice[index].face = face
      return true
    }
    return false
  }

  /**
   * 获取骰子点数总和
   */
  public getDiceSum(): number {
    return this.dice.reduce((sum, dice) => sum + dice.face, 0)
  }

  /**
   * 获取骰子点数分布
   */
  public getDiceDistribution(): Map<number, number> {
    const distribution = new Map<number, number>()
    this.dice.forEach(dice => {
      const count = distribution.get(dice.face) || 0
      distribution.set(dice.face, count + 1)
    })
    return distribution
  }

  /**
   * 检查是否有骰子被锁定
   */
  public hasLockedDice(): boolean {
    return this.dice.some(dice => dice.is_locked)
  }

  /**
   * 检查是否有骰子被选择
   */
  public hasSelectedDice(): boolean {
    return this.dice.some(dice => dice.is_selected)
  }

  /**
   * 重置所有骰子状态
   */
  public resetAllDice(): void {
    this.dice.forEach(dice => {
      dice.is_selected = false
      dice.is_locked = false
      dice.consecutive_same_count = 0
      dice.last_face = 0
    })
  }

  /**
   * 克隆骰子系统
   */
  public clone(): DiceSystem {
    const cloned = new DiceSystem(this.eventManager, this.maxDiceCount)
    cloned.dice = JSON.parse(JSON.stringify(this.dice))
    return cloned
  }
}

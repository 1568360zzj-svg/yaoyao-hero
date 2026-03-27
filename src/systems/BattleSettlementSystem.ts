/**
 * 战斗结算系统
 * 实现胜利/失败判定与结算，包括通关进度更新
 */

import { BattleState, PlayerBattleData, EnemyInstance } from '../types/BattleTypes'
import { EventManager } from '../managers/EventManager'
import { dataManager } from '@utils/DataManager'

/**
 * 战斗结果枚举
 */
export enum BattleResult {
  VICTORY = 'VICTORY',
  DEFEAT = 'DEFEAT',
  TIMEOUT = 'TIMEOUT',
}

/**
 * 战斗结算数据接口
 */
export interface BattleSettlement {
  result: BattleResult
  stage_id: string
  stage_name: string
  rounds: number
  player_hp: number
  player_max_hp: number
  enemies_killed: number
  total_enemies: number
  gold_reward: number
  exp_reward: number
  gems_reward?: number
  is_first_clear: boolean
  is_boss_stage: boolean
}

/**
 * 战斗结算系统类
 */
export class BattleSettlementSystem {
  private eventManager: EventManager
  private battleState: BattleState | null
  private settlement: BattleSettlement | null

  constructor(eventManager: EventManager) {
    this.eventManager = eventManager
    this.battleState = null
    this.settlement = null
  }

  /**
   * 设置战斗状态
   */
  public setBattleState(state: BattleState): void {
    this.battleState = state
  }

  /**
   * 判定战斗结果
   */
  public determineBattleResult(): BattleResult {
    if (!this.battleState) {
      throw new Error('Battle state not set')
    }

    // 检查玩家是否死亡
    if (this.battleState.player.hp <= 0) {
      return BattleResult.DEFEAT
    }

    // 检查是否超过最大回合数
    if (this.battleState.current_round > this.battleState.max_round) {
      return BattleResult.TIMEOUT
    }

    // 检查所有敌人是否死亡
    const allEnemiesDead = this.battleState.enemies.every(enemy => !enemy.is_alive)
    if (allEnemiesDead) {
      return BattleResult.VICTORY
    }

    // 战斗仍在进行中
    throw new Error('Battle is still in progress')
  }

  /**
   * 计算战斗结算
   */
  public calculateSettlement(): BattleSettlement {
    if (!this.battleState) {
      throw new Error('Battle state not set')
    }

    const result = this.determineBattleResult()
    const isVictory = result === BattleResult.VICTORY

    // 计算击杀敌人数量
    const enemiesKilled = this.battleState.enemies.filter(e => !e.is_alive).length
    const totalEnemies = this.battleState.enemies.length

    // 计算金币奖励
    const goldReward = this.calculateGoldReward(result, enemiesKilled, totalEnemies)

    // 计算经验奖励
    const expReward = this.calculateExpReward(result, enemiesKilled, totalEnemies)

    // 计算宝石奖励（仅首次通关Boss关卡）
    const gemsReward = this.calculateGemsReward(result, isVictory)

    // 检查是否首次通关
    const isFirstClear = this.checkFirstClear(isVictory)

    // 检查是否Boss关卡
    const isBossStage = this.checkBossStage()

    const settlement: BattleSettlement = {
      result: result,
      stage_id: this.battleState.stage_id,
      stage_name: this.getStageName(this.battleState.stage_id),
      rounds: this.battleState.current_round,
      player_hp: this.battleState.player.hp,
      player_max_hp: this.battleState.player.max_hp,
      enemies_killed: enemiesKilled,
      total_enemies: totalEnemies,
      gold_reward: goldReward,
      exp_reward: expReward,
      gems_reward: gemsReward,
      is_first_clear: isFirstClear,
      is_boss_stage: isBossStage,
    }

    this.settlement = settlement

    // 触发结算计算完成事件
    this.eventManager.emit('SETTLEMENT_CALCULATED', {
      settlement: settlement,
    })

    return settlement
  }

  /**
   * 计算金币奖励
   */
  private calculateGoldReward(
    result: BattleResult,
    enemiesKilled: number,
    totalEnemies: number
  ): number {
    if (result !== BattleResult.VICTORY) {
      // 失败时给予30%奖励
      return Math.floor(100 * 0.3)
    }

    // 胜利时根据击杀比例给予奖励
    const killRatio = enemiesKilled / totalEnemies
    const baseReward = 100
    const bonusReward = Math.floor(baseReward * killRatio * 0.5)

    return baseReward + bonusReward
  }

  /**
   * 计算经验奖励
   */
  private calculateExpReward(
    result: BattleResult,
    enemiesKilled: number,
    totalEnemies: number
  ): number {
    if (result !== BattleResult.VICTORY) {
      // 失败时给予30%经验
      return Math.floor(50 * 0.3)
    }

    // 胜利时根据击杀比例给予经验
    const killRatio = enemiesKilled / totalEnemies
    const baseExp = 50
    const bonusExp = Math.floor(baseExp * killRatio * 0.5)

    return baseExp + bonusExp
  }

  /**
   * 计算宝石奖励
   */
  private calculateGemsReward(result: BattleResult, isVictory: boolean): number | undefined {
    if (!isVictory) {
      return undefined
    }

    // 检查是否首次通关Boss关卡
    const isFirstBossClear = this.checkFirstBossClear()
    if (isFirstBossClear) {
      return 10 // 首次通关Boss关卡奖励10宝石
    }

    // 检查是否首次通关每章最终关
    const isFirstChapterClear = this.checkFirstChapterClear()
    if (isFirstChapterClear) {
      return 20 // 首次通关每章最终关奖励20宝石
    }

    return undefined
  }

  /**
   * 检查是否首次通关
   */
  private checkFirstClear(isVictory: boolean): boolean {
    if (!isVictory || !this.battleState) {
      return false
    }

    return !dataManager.getProgressData().completedLevels.includes(this.battleState.stage_id)
  }

  /**
   * 检查是否Boss关卡
   */
  private checkBossStage(): boolean {
    if (!this.battleState) {
      return false
    }

    return this.battleState.stage_id.includes('boss')
  }

  /**
   * 检查是否精英关卡
   */
  private checkEliteStage(): boolean {
    if (!this.battleState) {
      return false
    }

    return this.battleState.stage_id.includes('elite')
  }

  /**
   * 检查是否首次通关Boss关卡
   */
  private checkFirstBossClear(): boolean {
    if (!this.battleState) {
      return false
    }

    // 检查是否Boss关卡且首次通关
    const isBossStage = this.checkBossStage()
    if (!isBossStage) {
      return false
    }

    // 这里需要从进度数据中检查是否首次通关
    // 暂时返回false
    return false
  }

  /**
   * 检查是否首次通关每章最终关
   */
  private checkFirstChapterClear(): boolean {
    if (!this.battleState) {
      return false
    }

    // 检查是否每章最终关（如1-10, 2-10等）
    const stageId = this.battleState.stage_id
    const isFinalStage = stageId.endsWith('-10')

    if (!isFinalStage) {
      return false
    }

    // 这里需要从进度数据中检查是否首次通关
    // 暂时返回false
    return false
  }

  /**
   * 获取关卡名称
   */
  private getStageName(stageId: string): string {
    // 这里需要从关卡配置中获取关卡名称
    // 暂时返回stageId
    return stageId
  }

  /**
   * 应用结算奖励
   */
  public applySettlementRewards(): void {
    if (!this.settlement) {
      throw new Error('Settlement not calculated')
    }

    const settlement = this.settlement

    // 应用金币奖励
    if (settlement.gold_reward > 0) {
      this.eventManager.emit('GOLD_REWARD', {
        amount: settlement.gold_reward,
        source: 'BATTLE',
      })
    }

    // 应用经验奖励
    if (settlement.exp_reward > 0) {
      this.eventManager.emit('EXP_REWARD', {
        amount: settlement.exp_reward,
        source: 'BATTLE',
      })
    }

    // 应用宝石奖励
    if (settlement.gems_reward && settlement.gems_reward > 0) {
      this.eventManager.emit('GEMS_REWARD', {
        amount: settlement.gems_reward,
        source: 'BATTLE',
      })
    }

    // 更新通关进度
    if (settlement.result === BattleResult.VICTORY) {
      this.updateProgress(settlement)
    }

    // 触发奖励应用完成事件
    this.eventManager.emit('SETTLEMENT_REWARDS_APPLIED', {
      settlement: settlement,
    })
  }

  /**
   * 更新通关进度
   */
  private updateProgress(settlement: BattleSettlement): void {
    // 触发进度更新事件
    this.eventManager.emit('PROGRESS_UPDATE', {
      stage_id: settlement.stage_id,
      is_first_clear: settlement.is_first_clear,
      is_boss_stage: settlement.is_boss_stage,
    })
  }

  /**
   * 显示胜利结算弹窗
   */
  public showVictorySettlement(): void {
    if (!this.settlement || this.settlement.result !== BattleResult.VICTORY) {
      throw new Error('Not a victory settlement')
    }

    // 触发显示胜利结算弹窗事件
    this.eventManager.emit('SHOW_VICTORY_SETTLEMENT', {
      settlement: this.settlement,
    })
  }

  /**
   * 显示失败结算弹窗
   */
  public showDefeatSettlement(): void {
    if (!this.settlement || this.settlement.result !== BattleResult.DEFEAT) {
      throw new Error('Not a defeat settlement')
    }

    // 触发显示失败结算弹窗事件
    this.eventManager.emit('SHOW_DEFEAT_SETTLEMENT', {
      settlement: this.settlement,
    })
  }

  /**
   * 显示超时结算弹窗
   */
  public showTimeoutSettlement(): void {
    if (!this.settlement || this.settlement.result !== BattleResult.TIMEOUT) {
      throw new Error('Not a timeout settlement')
    }

    // 触发显示超时结算弹窗事件
    this.eventManager.emit('SHOW_TIMEOUT_SETTLEMENT', {
      settlement: this.settlement,
    })
  }

  /**
   * 返回选关界面
   */
  public returnToMenu(): void {
    // 触发返回选关界面事件
    this.eventManager.emit('RETURN_TO_MENU', {})
  }

  /**
   * 重新挑战
   */
  public retryBattle(): void {
    if (!this.battleState) {
      throw new Error('Battle state not set')
    }

    // 触发重新挑战事件
    this.eventManager.emit('RETRY_BATTLE', {
      stage_id: this.battleState.stage_id,
    })
  }

  /**
   * 获取结算数据
   */
  public getSettlement(): BattleSettlement | null {
    return this.settlement
  }

  /**
   * 重置结算系统
   */
  public reset(): void {
    this.battleState = null
    this.settlement = null

    // 触发结算系统重置事件
    this.eventManager.emit('SETTLEMENT_SYSTEM_RESET', {})
  }
}

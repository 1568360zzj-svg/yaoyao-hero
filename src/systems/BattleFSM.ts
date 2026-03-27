/**
 * 战斗状态机
 * 管理战斗流程的12个状态及状态转移
 */

import { BattleStateType, BattleState, StateTransition } from '../types/BattleTypes'
import { EventManager } from '../managers/EventManager'
import { logger } from '@utils/Logger'

/**
 * 战斗状态机类
 */
export class BattleFSM {
  private currentState: BattleStateType
  private battleState: BattleState
  private eventManager: EventManager
  private transitions: StateTransition[]
  private stateHandlers: Map<BattleStateType, () => void>

  constructor(eventManager: EventManager, battleState: BattleState) {
    this.eventManager = eventManager
    this.battleState = battleState
    this.currentState = BattleStateType.BATTLE_INIT
    this.transitions = this.initTransitions()
    this.stateHandlers = this.initStateHandlers()
  }

  /**
   * 初始化状态转移表
   */
  private initTransitions(): StateTransition[] {
    return [
      // 战斗初始化 -> 玩家回合开始
      {
        from: BattleStateType.BATTLE_INIT,
        to: BattleStateType.PLAYER_TURN_START,
        condition: 'init_complete',
      },
      // 玩家回合开始 -> 骰子投掷
      {
        from: BattleStateType.PLAYER_TURN_START,
        to: BattleStateType.DICE_ROLL,
        condition: 'turn_start_complete',
      },
      // 骰子投掷 -> 骰子选择
      {
        from: BattleStateType.DICE_ROLL,
        to: BattleStateType.DICE_SELECT,
        condition: 'roll_complete',
      },
      // 骰子选择 -> 重掷选择
      {
        from: BattleStateType.DICE_SELECT,
        to: BattleStateType.REROLL_SELECT,
        condition: 'select_complete',
      },
      // 重掷选择 -> 重掷动画中（选择重掷）
      {
        from: BattleStateType.REROLL_SELECT,
        to: BattleStateType.REROLLING,
        condition: 'reroll_selected',
      },
      // 重掷动画中 -> 骰子选择（重掷完成）
      {
        from: BattleStateType.REROLLING,
        to: BattleStateType.DICE_SELECT,
        condition: 'reroll_complete',
      },
      // 重掷选择 -> 骰型判定（选择攻击）
      {
        from: BattleStateType.REROLL_SELECT,
        to: BattleStateType.PATTERN_CHECK,
        condition: 'attack_selected',
      },
      // 骰型判定 -> 攻击执行
      {
        from: BattleStateType.PATTERN_CHECK,
        to: BattleStateType.ATTACK_EXECUTE,
        condition: 'pattern_check_complete',
      },
      // 攻击执行 -> 敌人回合
      {
        from: BattleStateType.ATTACK_EXECUTE,
        to: BattleStateType.ENEMY_TURN,
        condition: 'attack_complete',
      },
      // 攻击执行 -> 战斗胜利（所有敌人死亡）
      {
        from: BattleStateType.ATTACK_EXECUTE,
        to: BattleStateType.BATTLE_VICTORY,
        condition: 'all_enemies_dead',
      },
      // 攻击执行 -> 战斗失败（玩家死亡）
      {
        from: BattleStateType.ATTACK_EXECUTE,
        to: BattleStateType.BATTLE_DEFEAT,
        condition: 'player_dead',
      },
      // 敌人回合 -> 波次切换（当前波次清空）
      {
        from: BattleStateType.ENEMY_TURN,
        to: BattleStateType.WAVE_TRANSITION,
        condition: 'wave_cleared',
      },
      // 敌人回合 -> 玩家回合开始（继续战斗）
      {
        from: BattleStateType.ENEMY_TURN,
        to: BattleStateType.PLAYER_TURN_START,
        condition: 'continue_battle',
      },
      // 敌人回合 -> 战斗失败（玩家死亡）
      {
        from: BattleStateType.ENEMY_TURN,
        to: BattleStateType.BATTLE_DEFEAT,
        condition: 'player_dead',
      },
      // 波次切换 -> 玩家回合开始（下一波）
      {
        from: BattleStateType.WAVE_TRANSITION,
        to: BattleStateType.PLAYER_TURN_START,
        condition: 'wave_transition_complete',
      },
      // 波次切换 -> 战斗胜利（所有波次清空）
      {
        from: BattleStateType.WAVE_TRANSITION,
        to: BattleStateType.BATTLE_VICTORY,
        condition: 'all_waves_cleared',
      },
      // 战斗胜利 -> 战斗结束
      {
        from: BattleStateType.BATTLE_VICTORY,
        to: BattleStateType.BATTLE_END,
        condition: 'victory_complete',
      },
      // 战斗失败 -> 战斗结束
      {
        from: BattleStateType.BATTLE_DEFEAT,
        to: BattleStateType.BATTLE_END,
        condition: 'defeat_complete',
      },
    ]
  }

  /**
   * 初始化状态处理器
   */
  private initStateHandlers(): Map<BattleStateType, () => void> {
    const handlers = new Map<BattleStateType, () => void>()

    handlers.set(BattleStateType.BATTLE_INIT, () => this.handleBattleInit())
    handlers.set(BattleStateType.PLAYER_TURN_START, () => this.handlePlayerTurnStart())
    handlers.set(BattleStateType.DICE_ROLL, () => this.handleDiceRoll())
    handlers.set(BattleStateType.DICE_SELECT, () => this.handleDiceSelect())
    handlers.set(BattleStateType.REROLL_SELECT, () => this.handleRerollSelect())
    handlers.set(BattleStateType.REROLLING, () => this.handleRerolling())
    handlers.set(BattleStateType.PATTERN_CHECK, () => this.handlePatternCheck())
    handlers.set(BattleStateType.ATTACK_EXECUTE, () => this.handleAttackExecute())
    handlers.set(BattleStateType.ENEMY_TURN, () => this.handleEnemyTurn())
    handlers.set(BattleStateType.WAVE_TRANSITION, () => this.handleWaveTransition())
    handlers.set(BattleStateType.BATTLE_VICTORY, () => this.handleBattleVictory())
    handlers.set(BattleStateType.BATTLE_DEFEAT, () => this.handleBattleDefeat())
    handlers.set(BattleStateType.BATTLE_END, () => this.handleBattleEnd())

    return handlers
  }

  /**
   * 转移到新状态
   */
  public transition(condition: string): boolean {
    const validTransition = this.transitions.find(
      t => t.from === this.currentState && t.condition === condition
    )

    if (!validTransition) {
      logger.warn(`Invalid transition from ${this.currentState} with condition ${condition}`)
      return false
    }

    logger.log(`State transition: ${this.currentState} -> ${validTransition.to} (${condition})`)

    // 执行转移前的清理
    this.onStateExit(this.currentState)

    // 更新状态
    this.currentState = validTransition.to
    this.battleState.fsm_state = validTransition.to

    // 触发状态转移事件
    this.eventManager.emit('FSM_STATE_CHANGED', {
      from: validTransition.from,
      to: validTransition.to,
      condition: condition,
    })

    // 执行转移后的初始化
    this.onStateEnter(validTransition.to)

    // 执行状态处理器
    const handler = this.stateHandlers.get(validTransition.to)
    if (handler) {
      handler()
    }

    return true
  }

  /**
   * 状态进入时的处理
   */
  private onStateEnter(state: BattleStateType): void {
    logger.log(`Entering state: ${state}`)
    // 可以在这里添加状态进入时的通用逻辑
  }

  /**
   * 状态退出时的处理
   */
  private onStateExit(state: BattleStateType): void {
    logger.log(`Exiting state: ${state}`)
    // 可以在这里添加状态退出时的通用逻辑
  }

  /**
   * 获取当前状态
   */
  public getCurrentState(): BattleStateType {
    return this.currentState
  }

  /**
   * 检查是否可以转移
   */
  public canTransition(condition: string): boolean {
    return this.transitions.some(
      t => t.from === this.currentState && t.condition === condition
    )
  }

  /**
   * 获取可用的转移条件
   */
  public getAvailableTransitions(): string[] {
    return this.transitions
      .filter(t => t.from === this.currentState)
      .map(t => t.condition)
  }

  // ==================== 状态处理器 ====================

  /**
   * 处理战斗初始化
   */
  private handleBattleInit(): void {
    logger.log('Battle Init: Initializing battle state')
    // 初始化玩家状态
    this.battleState.current_wave = 1
    this.battleState.current_round = 1
    this.battleState.rounds_without_pattern = 0
    this.battleState.pattern_result = null

    // 触发初始化完成
    setTimeout(() => {
      this.transition('init_complete')
    }, 500)
  }

  /**
   * 处理玩家回合开始
   */
  private handlePlayerTurnStart(): void {
    logger.log(`Player Turn Start: Round ${this.battleState.current_round}`)

    // 重置骰子锁定状态
    this.battleState.player.dice.forEach(dice => {
      dice.is_locked = false
      dice.is_selected = false
    })

    // 重置重掷次数（确保每次回合开始都有完整的重掷次数）
    if (this.battleState.player.reroll_per_round > 0) {
      this.battleState.player.reroll_left = this.battleState.player.reroll_per_round
    }

    // 触发回合开始事件
    this.eventManager.emit('PLAYER_TURN_START', {
      round: this.battleState.current_round,
      reroll_left: this.battleState.player.reroll_left,
    })

    // 触发回合开始完成
    setTimeout(() => {
      this.transition('turn_start_complete')
    }, 300)
  }

  /**
   * 处理骰子投掷
   */
  private handleDiceRoll(): void {
    logger.log('Dice Roll: Rolling all dice')
    // 触发投掷事件
    this.eventManager.emit('DICE_ROLL', {
      dice: this.battleState.player.dice,
    })

    // 投掷完成后自动转移（由外部调用transition）
  }

  /**
   * 处理骰子选择
   */
  private handleDiceSelect(): void {
    logger.log('Dice Select: Waiting for player to select dice')
    // 等待玩家选择骰子
    // 由外部调用transition('select_complete')
  }

  /**
   * 处理重掷选择
   */
  private handleRerollSelect(): void {
    logger.log('Reroll Select: Waiting for player to choose reroll or attack')
    // 等待玩家选择重掷或攻击
    // 由外部调用transition('reroll_selected')或transition('attack_selected')
  }

  /**
   * 处理重掷动画中状态
   */
  private handleRerolling(): void {
    logger.log('Rerolling: Dice are being rerolled, waiting for animation to complete')
    // 等待 RollSystem 动画完成，外部通过 transition('reroll_complete') 推进
  }

  /**
   * 处理骰型判定
   */
  private handlePatternCheck(): void {
    logger.log('Pattern Check: Checking dice patterns')
    // 触发骰型判定事件
    this.eventManager.emit('PATTERN_CHECK', {
      dice: this.battleState.player.dice,
    })

    // 判定完成后自动转移（由外部调用transition）
  }

  /**
   * 处理攻击执行
   */
  private handleAttackExecute(): void {
    logger.log('Attack Execute: Executing attack')
    // 触发攻击事件
    this.eventManager.emit('ATTACK_EXECUTE', {
      target_index: this.battleState.player.target_index,
      pattern_result: this.battleState.pattern_result,
    })

    // 攻击完成后自动转移（由外部调用transition）
  }

  /**
   * 处理敌人回合
   */
  private handleEnemyTurn(): void {
    logger.log('Enemy Turn: Enemies are acting')
    // 触发敌人回合事件
    this.eventManager.emit('ENEMY_TURN', {
      enemies: this.battleState.enemies,
    })

    // 敌人回合完成后自动转移（由外部调用transition）
  }

  /**
   * 处理波次切换
   */
  private async handleWaveTransition(): Promise<void> {
    logger.log(`Wave Transition: Wave ${this.battleState.current_wave} -> ${this.battleState.current_wave + 1}`)
    // 触发波次切换事件
    this.eventManager.emit('WAVE_TRANSITION', {
      current_wave: this.battleState.current_wave,
      total_waves: this.battleState.total_waves,
    })

    // 波次切换完成后自动转移（由外部调用transition）
    // 注意：实际的 nextWave() 切换由 BattleScene.performWaveTransition() 执行，
    // 这里只负责触发事件，状态转移由外部 await 完成后调用 transition()
  }

  /**
   * 处理战斗胜利
   */
  private handleBattleVictory(): void {
    logger.log('Battle Victory: Player wins!')
    // 触发胜利事件
    this.eventManager.emit('BATTLE_VICTORY', {
      stage_id: this.battleState.stage_id,
      rounds: this.battleState.current_round,
    })

    // 胜利结算完成后自动转移（由外部调用transition）
  }

  /**
   * 处理战斗失败
   */
  private handleBattleDefeat(): void {
    logger.log('Battle Defeat: Player loses!')
    // 触发失败事件
    this.eventManager.emit('BATTLE_DEFEAT', {
      stage_id: this.battleState.stage_id,
      rounds: this.battleState.current_round,
    })

    // 失败结算完成后自动转移（由外部调用transition）
  }

  /**
   * 处理战斗结束
   */
  private handleBattleEnd(): void {
    logger.log('Battle End: Cleaning up battle state')
    // 触发战斗结束事件
    this.eventManager.emit('BATTLE_END', {
      stage_id: this.battleState.stage_id,
      result: this.currentState === BattleStateType.BATTLE_VICTORY ? 'victory' : 'defeat',
    })

    // 战斗结束，清理资源
    // 返回选关界面
  }
}

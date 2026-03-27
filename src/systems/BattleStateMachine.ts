import { logger } from '@utils/Logger'

export enum BattleState {
  IDLE = 'IDLE',
  PLAYER_TURN = 'PLAYER_TURN',
  DICE_ROLLING = 'DICE_ROLLING',
  DICE_REROLLING = 'DICE_REROLLING',
  PATTERN_CHECKING = 'PATTERN_CHECKING',
  DAMAGE_CALCULATING = 'DAMAGE_CALCULATING',
  ENEMY_TURN = 'ENEMY_TURN',
  ENEMY_ACTION = 'ENEMY_ACTION',
  VICTORY = 'VICTORY',
  DEFEAT = 'DEFEAT',
  PAUSED = 'PAUSED',
}

export enum BattlePhase {
  PREPARE = 'PREPARE',
  PLAYER_ACTION = 'PLAYER_ACTION',
  ENEMY_ACTION = 'ENEMY_ACTION',
  RESULT = 'RESULT',
}

export interface BattleStateTransition {
  from: BattleState
  to: BattleState
  condition?: () => boolean
  onTransition?: () => void
}

export interface BattleStateData {
  chapter: number
  level: number
  currentRound: number
  maxRounds: number
  playerHP: number
  maxPlayerHP: number
  enemyHP: number
  maxEnemyHP: number
  currentWave: number
  maxWaves: number
}

export class BattleStateMachine {
  private currentState: BattleState = BattleState.IDLE
  private currentPhase: BattlePhase = BattlePhase.PREPARE
  private previousState: BattleState = BattleState.IDLE
  private stateHistory: BattleState[] = []
  private transitions: Map<string, BattleStateTransition[]> = new Map()
  private stateData: BattleStateData
  private stateChangeCallbacks: Map<BattleState, (() => void)[]> = new Map()

  constructor(initialData: BattleStateData) {
    this.stateData = initialData
    this.initializeTransitions()
  }

  private initializeTransitions(): void {
    this.addTransition(BattleState.IDLE, BattleState.PLAYER_TURN, () => {
      this.currentPhase = BattlePhase.PLAYER_ACTION
    })

    this.addTransition(BattleState.PLAYER_TURN, BattleState.DICE_ROLLING)

    this.addTransition(BattleState.DICE_ROLLING, BattleState.DICE_REROLLING, () => {
      this.stateData.currentRound++
    })

    this.addTransition(BattleState.DICE_ROLLING, BattleState.PATTERN_CHECKING)

    this.addTransition(BattleState.DICE_REROLLING, BattleState.PATTERN_CHECKING)

    this.addTransition(BattleState.PATTERN_CHECKING, BattleState.DAMAGE_CALCULATING)

    this.addTransition(BattleState.DAMAGE_CALCULATING, BattleState.ENEMY_TURN, () => {
      this.currentPhase = BattlePhase.ENEMY_ACTION
    })

    this.addTransition(BattleState.DAMAGE_CALCULATING, BattleState.VICTORY, () => {
      this.currentPhase = BattlePhase.RESULT
    })

    this.addTransition(BattleState.DAMAGE_CALCULATING, BattleState.DEFEAT, () => {
      this.currentPhase = BattlePhase.RESULT
    })

    this.addTransition(BattleState.ENEMY_TURN, BattleState.ENEMY_ACTION)

    this.addTransition(BattleState.ENEMY_ACTION, BattleState.PLAYER_TURN, () => {
      this.currentPhase = BattlePhase.PLAYER_ACTION
    })

    this.addTransition(BattleState.ENEMY_ACTION, BattleState.VICTORY, () => {
      this.currentPhase = BattlePhase.RESULT
    })

    this.addTransition(BattleState.ENEMY_ACTION, BattleState.DEFEAT, () => {
      this.currentPhase = BattlePhase.RESULT
    })

    this.addTransition(BattleState.PLAYER_TURN, BattleState.PAUSED)
    this.addTransition(BattleState.ENEMY_TURN, BattleState.PAUSED)
    this.addTransition(BattleState.DICE_ROLLING, BattleState.PAUSED)
    this.addTransition(BattleState.DICE_REROLLING, BattleState.PAUSED)
    this.addTransition(BattleState.PATTERN_CHECKING, BattleState.PAUSED)
    this.addTransition(BattleState.DAMAGE_CALCULATING, BattleState.PAUSED)
    this.addTransition(BattleState.ENEMY_ACTION, BattleState.PAUSED)

    this.addTransition(BattleState.PAUSED, BattleState.PLAYER_TURN, () => {
      this.currentPhase = BattlePhase.PLAYER_ACTION
    })
    this.addTransition(BattleState.PAUSED, BattleState.ENEMY_TURN, () => {
      this.currentPhase = BattlePhase.ENEMY_ACTION
    })
  }

  private addTransition(
    from: BattleState,
    to: BattleState,
    onTransition?: () => void,
    condition?: () => boolean
  ): void {
    const transition: BattleStateTransition = {
      from,
      to,
      condition,
      onTransition,
    }

    const key = from
    if (!this.transitions.has(key)) {
      this.transitions.set(key, [])
    }
    this.transitions.get(key)!.push(transition)
  }

  public canTransitionTo(newState: BattleState): boolean {
    const transitions = this.transitions.get(this.currentState)
    if (!transitions) return false

    return transitions.some((t) => t.to === newState && (!t.condition || t.condition()))
  }

  public transitionTo(newState: BattleState): boolean {
    if (!this.canTransitionTo(newState)) {
      logger.warn(`[BattleStateMachine] Cannot transition from ${this.currentState} to ${newState}`)
      return false
    }

    const transitions = this.transitions.get(this.currentState)!
    const transition = transitions.find((t) => t.to === newState)

    if (transition) {
      this.previousState = this.currentState
      this.stateHistory.push(this.currentState)
      this.currentState = newState

      if (transition.onTransition) {
        transition.onTransition()
      }

      this.executeStateCallbacks(newState)

      logger.log(`[BattleStateMachine] Transitioned: ${this.previousState} -> ${this.currentState}`)
      return true
    }

    return false
  }

  public registerStateCallback(state: BattleState, callback: () => void): void {
    if (!this.stateChangeCallbacks.has(state)) {
      this.stateChangeCallbacks.set(state, [])
    }
    this.stateChangeCallbacks.get(state)!.push(callback)
  }

  private executeStateCallbacks(state: BattleState): void {
    const callbacks = this.stateChangeCallbacks.get(state)
    if (callbacks) {
      callbacks.forEach((callback) => callback())
    }
  }

  public getCurrentState(): BattleState {
    return this.currentState
  }

  public getCurrentPhase(): BattlePhase {
    return this.currentPhase
  }

  public getPreviousState(): BattleState {
    return this.previousState
  }

  public getStateHistory(): BattleState[] {
    return [...this.stateHistory]
  }

  public getStateData(): BattleStateData {
    return { ...this.stateData }
  }

  public updateStateData(updates: Partial<BattleStateData>): void {
    this.stateData = { ...this.stateData, ...updates }
  }

  public reset(): void {
    this.currentState = BattleState.IDLE
    this.currentPhase = BattlePhase.PREPARE
    this.previousState = BattleState.IDLE
    this.stateHistory = []
  }

  public isPlayerTurn(): boolean {
    return this.currentState === BattleState.PLAYER_TURN
  }

  public isEnemyTurn(): boolean {
    return this.currentState === BattleState.ENEMY_TURN || this.currentState === BattleState.ENEMY_ACTION
  }

  public isDiceRolling(): boolean {
    return this.currentState === BattleState.DICE_ROLLING || this.currentState === BattleState.DICE_REROLLING
  }

  public isPaused(): boolean {
    return this.currentState === BattleState.PAUSED
  }

  public isBattleOver(): boolean {
    return this.currentState === BattleState.VICTORY || this.currentState === BattleState.DEFEAT
  }

  public canRollDice(): boolean {
    return this.currentState === BattleState.PLAYER_TURN
  }

  public canRerollDice(): boolean {
    return this.currentState === BattleState.DICE_ROLLING
  }

  public canPause(): boolean {
    return !this.isBattleOver() && !this.isPaused()
  }

  public canResume(): boolean {
    return this.isPaused()
  }
}
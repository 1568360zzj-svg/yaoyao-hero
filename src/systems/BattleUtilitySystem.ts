import { logger } from '@utils/Logger'

export interface TimerConfig {
  enabled: boolean
  duration: number
  warningThreshold: number
  autoActionOnTimeout: boolean
}

export interface TimerState {
  isRunning: boolean
  isPaused: boolean
  remainingTime: number
  totalTime: number
  startTime: number
  pauseTime: number
}

export interface SpeedConfig {
  currentSpeed: 1 | 2
  isSpeedLocked: boolean
  animationSpeedMultiplier: number
}

export class BattleUtilitySystem {
  private timerConfig: TimerConfig
  private timerState: TimerState
  private speedConfig: SpeedConfig
  private utilityCallbacks: Map<string, ((...args: any[]) => void)[]> = new Map()
  private timerInterval: number | null = null

  constructor(
    timerConfig?: Partial<TimerConfig>,
    speedConfig?: Partial<SpeedConfig>
  ) {
    this.timerConfig = {
      enabled: false,
      duration: 30000,
      warningThreshold: 5000,
      autoActionOnTimeout: false,
      ...timerConfig,
    }

    this.speedConfig = {
      currentSpeed: 1,
      isSpeedLocked: false,
      animationSpeedMultiplier: 1.0,
      ...speedConfig,
    }

    this.timerState = {
      isRunning: false,
      isPaused: false,
      remainingTime: this.timerConfig.duration,
      totalTime: this.timerConfig.duration,
      startTime: 0,
      pauseTime: 0,
    }
  }

  public startTimer(): void {
    if (!this.timerConfig.enabled) {
      logger.warn('[BattleUtilitySystem] Timer is disabled')
      return
    }

    if (this.timerState.isRunning) {
      logger.warn('[BattleUtilitySystem] Timer is already running')
      return
    }

    this.timerState.isRunning = true
    this.timerState.isPaused = false
    this.timerState.startTime = Date.now()
    this.timerState.remainingTime = this.timerConfig.duration

    this.startTimerInterval()

    this.executeCallbacks('timerStarted', this.timerState)
  }

  public pauseTimer(): void {
    if (!this.timerState.isRunning) {
      logger.warn('[BattleUtilitySystem] Timer is not running')
      return
    }

    if (this.timerState.isPaused) {
      logger.warn('[BattleUtilitySystem] Timer is already paused')
      return
    }

    this.timerState.isPaused = true
    this.timerState.pauseTime = Date.now()

    this.stopTimerInterval()

    this.executeCallbacks('timerPaused', this.timerState)
  }

  public resumeTimer(): void {
    if (!this.timerState.isRunning) {
      logger.warn('[BattleUtilitySystem] Timer is not running')
      return
    }

    if (!this.timerState.isPaused) {
      logger.warn('[BattleUtilitySystem] Timer is not paused')
      return
    }

    const pauseDuration = Date.now() - this.timerState.pauseTime
    this.timerState.startTime += pauseDuration
    this.timerState.isPaused = false

    this.startTimerInterval()

    this.executeCallbacks('timerResumed', this.timerState)
  }

  public stopTimer(): void {
    if (!this.timerState.isRunning) {
      logger.warn('[BattleUtilitySystem] Timer is not running')
      return
    }

    this.timerState.isRunning = false
    this.timerState.isPaused = false

    this.stopTimerInterval()

    this.executeCallbacks('timerStopped', this.timerState)
  }

  public resetTimer(): void {
    this.stopTimer()

    this.timerState.remainingTime = this.timerConfig.duration
    this.timerState.totalTime = this.timerConfig.duration
    this.timerState.startTime = 0
    this.timerState.pauseTime = 0

    this.executeCallbacks('timerReset', this.timerState)
  }

  private startTimerInterval(): void {
    if (this.timerInterval !== null) {
      return
    }

    const updateInterval = 1000 / this.speedConfig.currentSpeed

    this.timerInterval = window.setInterval(() => {
      this.updateTimer()
    }, updateInterval)
  }

  private stopTimerInterval(): void {
    if (this.timerInterval !== null) {
      clearInterval(this.timerInterval)
      this.timerInterval = null
    }
  }

  private updateTimer(): void {
    if (!this.timerState.isRunning || this.timerState.isPaused) {
      return
    }

    const elapsed = Date.now() - this.timerState.startTime
    this.timerState.remainingTime = Math.max(0, this.timerState.totalTime - elapsed)

    if (this.timerState.remainingTime <= this.timerConfig.warningThreshold) {
      this.executeCallbacks('timerWarning', this.timerState.remainingTime)
    }

    if (this.timerState.remainingTime <= 0) {
      this.handleTimeout()
    }

    this.executeCallbacks('timerUpdated', this.timerState)
  }

  private handleTimeout(): void {
    this.stopTimer()

    if (this.timerConfig.autoActionOnTimeout) {
      this.executeCallbacks('timerTimeoutAutoAction')
    }

    this.executeCallbacks('timerTimeout', this.timerState)
  }

  public addTime(amount: number): void {
    this.timerState.remainingTime += amount
    this.timerState.totalTime += amount
    this.executeCallbacks('timeAdded', amount, this.timerState)
  }

  public removeTime(amount: number): void {
    this.timerState.remainingTime = Math.max(0, this.timerState.remainingTime - amount)
    this.executeCallbacks('timeRemoved', amount, this.timerState)
  }

  public getRemainingTime(): number {
    return this.timerState.remainingTime
  }

  public getTotalTime(): number {
    return this.timerState.totalTime
  }

  public getTimeProgress(): number {
    if (this.timerState.totalTime === 0) {
      return 0
    }
    return 1 - this.timerState.remainingTime / this.timerState.totalTime
  }

  public isTimerRunning(): boolean {
    return this.timerState.isRunning
  }

  public isTimerPaused(): boolean {
    return this.timerState.isPaused
  }

  public setSpeed(speed: 1 | 2): void {
    if (this.speedConfig.isSpeedLocked) {
      logger.warn('[BattleUtilitySystem] Speed is locked')
      return
    }

    const previousSpeed = this.speedConfig.currentSpeed
    this.speedConfig.currentSpeed = speed
    this.speedConfig.animationSpeedMultiplier = speed

    if (this.timerState.isRunning && !this.timerState.isPaused) {
      this.stopTimerInterval()
      this.startTimerInterval()
    }

    this.executeCallbacks('speedChanged', speed, previousSpeed)
  }

  public getSpeed(): 1 | 2 {
    return this.speedConfig.currentSpeed
  }

  public getAnimationSpeedMultiplier(): number {
    return this.speedConfig.animationSpeedMultiplier
  }

  public toggleSpeed(): void {
    const newSpeed = this.speedConfig.currentSpeed === 1 ? 2 : 1
    this.setSpeed(newSpeed)
  }

  public lockSpeed(): void {
    this.speedConfig.isSpeedLocked = true
    this.executeCallbacks('speedLocked')
  }

  public unlockSpeed(): void {
    this.speedConfig.isSpeedLocked = false
    this.executeCallbacks('speedUnlocked')
  }

  public isSpeedLocked(): boolean {
    return this.speedConfig.isSpeedLocked
  }

  public getTimerConfig(): TimerConfig {
    return { ...this.timerConfig }
  }

  public setTimerConfig(config: Partial<TimerConfig>): void {
    this.timerConfig = { ...this.timerConfig, ...config }
  }

  public getSpeedConfig(): SpeedConfig {
    return { ...this.speedConfig }
  }

  public setSpeedConfig(config: Partial<SpeedConfig>): void {
    this.speedConfig = { ...this.speedConfig, ...config }
  }

  public registerCallback(event: string, callback: (...args: any[]) => void): void {
    if (!this.utilityCallbacks.has(event)) {
      this.utilityCallbacks.set(event, [])
    }
    this.utilityCallbacks.get(event)!.push(callback)
  }

  private executeCallbacks(event: string, ...args: any[]): void {
    const callbacks = this.utilityCallbacks.get(event)
    if (callbacks) {
      callbacks.forEach((callback) => callback(...args))
    }
  }

  public reset(): void {
    this.stopTimer()
    this.timerState = {
      isRunning: false,
      isPaused: false,
      remainingTime: this.timerConfig.duration,
      totalTime: this.timerConfig.duration,
      startTime: 0,
      pauseTime: 0,
    }
    this.speedConfig.currentSpeed = 1
    this.speedConfig.animationSpeedMultiplier = 1.0

    this.executeCallbacks('utilitySystemReset')
  }

  public exportData(): string {
    return JSON.stringify({
      timerConfig: this.timerConfig,
      timerState: this.timerState,
      speedConfig: this.speedConfig,
    })
  }

  public importData(data: string): boolean {
    try {
      const parsed = JSON.parse(data)

      this.timerConfig = { ...this.timerConfig, ...parsed.timerConfig }
      this.timerState = { ...this.timerState, ...parsed.timerState }
      this.speedConfig = { ...this.speedConfig, ...parsed.speedConfig }

      this.executeCallbacks('utilityDataImported')

      return true
    } catch (error) {
      console.error('[BattleUtilitySystem] Failed to import data:', error)
      return false
    }
  }
}
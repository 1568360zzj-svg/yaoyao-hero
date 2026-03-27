import { logger } from '@utils/Logger'

export interface Enemy {
  id: string
  name: string
  hp: number
  maxHp: number
  attack: number
  defense: number
  speed: number
  skills: string[]
  isBoss: boolean
  wave: number
  position: number
}

export interface WaveConfig {
  waveNumber: number
  enemies: Enemy[]
  spawnDelay: number
  isBossWave: boolean
}

export interface WaveSystemConfig {
  totalWaves: number
  currentWave: number
  autoSpawn: boolean
  spawnInterval: number
}

export class WaveSystem {
  private waves: WaveConfig[] = []
  private currentWaveIndex: number = 0
  private activeEnemies: Enemy[] = []
  private defeatedEnemies: Enemy[] = []
  private config: WaveSystemConfig
  private waveCallbacks: Map<string, ((...args: any[]) => void)[]> = new Map()
  private _isWaveActive: boolean = false

  constructor(config?: Partial<WaveSystemConfig>) {
    this.config = {
      totalWaves: 5,
      currentWave: 1,
      autoSpawn: true,
      spawnInterval: 2000,
      ...config,
    }
  }

  public initializeWaves(waves: WaveConfig[]): void {
    this.waves = waves
    this.currentWaveIndex = 0
    this.activeEnemies = []
    this.defeatedEnemies = []
    this.executeCallbacks('wavesInitialized', waves)
  }

  public addWave(wave: WaveConfig): void {
    this.waves.push(wave)
    this.executeCallbacks('waveAdded', wave)
  }

  public startWave(waveNumber?: number): boolean {
    const targetWaveIndex = waveNumber !== undefined
      ? waveNumber - 1
      : this.currentWaveIndex

    if (targetWaveIndex < 0 || targetWaveIndex >= this.waves.length) {
      logger.warn(`[WaveSystem] Invalid wave number: ${waveNumber}`)
      return false
    }

    if (this._isWaveActive) {
      logger.warn('[WaveSystem] A wave is already active')
      return false
    }

    this.currentWaveIndex = targetWaveIndex
    this._isWaveActive = true
    this.config.currentWave = targetWaveIndex + 1

    const wave = this.waves[this.currentWaveIndex]
    this.executeCallbacks('waveStarted', wave)

    if (this.config.autoSpawn) {
      this.spawnWaveEnemies(wave)
    }

    return true
  }

  private spawnWaveEnemies(wave: WaveConfig): void {
    wave.enemies.forEach((enemy, index) => {
      setTimeout(() => {
        this.spawnEnemy(enemy)
      }, index * wave.spawnDelay)
    })
  }

  public spawnEnemy(enemy: Enemy): void {
    if (!this._isWaveActive) {
      logger.warn('[WaveSystem] Cannot spawn enemy: no active wave')
      return
    }

    this.activeEnemies.push(enemy)
    this.executeCallbacks('enemySpawned', enemy)
  }

  public damageEnemy(enemyId: string, damage: number): boolean {
    const enemy = this.activeEnemies.find((e) => e.id === enemyId)
    if (!enemy) {
      logger.warn(`[WaveSystem] Enemy not found: ${enemyId}`)
      return false
    }

    enemy.hp = Math.max(0, enemy.hp - damage)

    this.executeCallbacks('enemyDamaged', enemy, damage)

    if (enemy.hp <= 0) {
      this.killEnemy(enemyId)
    }

    return true
  }

  public killEnemy(enemyId: string): boolean {
    const enemyIndex = this.activeEnemies.findIndex((e) => e.id === enemyId)
    if (enemyIndex === -1) {
      logger.warn(`[WaveSystem] Enemy not found: ${enemyId}`)
      return false
    }

    const enemy = this.activeEnemies.splice(enemyIndex, 1)[0]
    this.defeatedEnemies.push(enemy)

    this.executeCallbacks('enemyKilled', enemy)

    this.checkWaveCompletion()

    return true
  }

  private checkWaveCompletion(): void {
    if (this.activeEnemies.length === 0 && this._isWaveActive) {
      this.completeWave()
    }
  }

  private completeWave(): void {
    const wave = this.waves[this.currentWaveIndex]
    this._isWaveActive = false

    this.executeCallbacks('waveCompleted', wave)

    if (this.currentWaveIndex >= this.waves.length - 1) {
      this.completeAllWaves()
    }
  }

  private completeAllWaves(): void {
    this.executeCallbacks('allWavesCompleted', this.waves)
  }

  public nextWave(): boolean {
    if (this.currentWaveIndex >= this.waves.length - 1) {
      logger.warn('[WaveSystem] No more waves available')
      return false
    }

    return this.startWave(this.currentWaveIndex + 2)
  }

  public skipWave(): boolean {
    if (!this._isWaveActive) {
      logger.warn('[WaveSystem] No active wave to spawn enemies')
      return false
    }

    this.activeEnemies.forEach((enemy) => {
      this.killEnemy(enemy.id)
    })

    return true
  }

  public getCurrentWave(): WaveConfig | null {
    if (this.currentWaveIndex >= 0 && this.currentWaveIndex < this.waves.length) {
      return this.waves[this.currentWaveIndex]
    }
    return null
  }

  public getActiveEnemies(): Enemy[] {
    return [...this.activeEnemies]
  }

  public getDefeatedEnemies(): Enemy[] {
    return [...this.defeatedEnemies]
  }

  public getAllEnemies(): Enemy[] {
    return [...this.activeEnemies, ...this.defeatedEnemies]
  }

  public getEnemyById(enemyId: string): Enemy | null {
    return (
      this.activeEnemies.find((e) => e.id === enemyId) ||
      this.defeatedEnemies.find((e) => e.id === enemyId) ||
      null
    )
  }

  public getActiveEnemyCount(): number {
    return this.activeEnemies.length
  }

  public getTotalEnemyCount(): number {
    return this.waves.reduce((total, wave) => total + wave.enemies.length, 0)
  }

  public getDefeatedEnemyCount(): number {
    return this.defeatedEnemies.length
  }

  public getRemainingEnemyCount(): number {
    return this.getTotalEnemyCount() - this.getDefeatedEnemyCount()
  }

  public getCurrentWaveNumber(): number {
    return this.config.currentWave
  }

  public getTotalWaves(): number {
    return this.waves.length
  }

  public getRemainingWaves(): number {
    return this.waves.length - this.currentWaveIndex - 1
  }

  public isWaveActive(): boolean {
    return this.isWaveActive
  }

  public isAllWavesCompleted(): boolean {
    return (
      this.currentWaveIndex >= this.waves.length - 1 &&
      this.activeEnemies.length === 0
    )
  }

  public isBossWave(): boolean {
    const currentWave = this.getCurrentWave()
    return currentWave ? currentWave.isBossWave : false
  }

  public getBoss(): Enemy | null {
    return this.activeEnemies.find((e) => e.isBoss) || null
  }

  public updateEnemy(enemyId: string, updates: Partial<Enemy>): boolean {
    const enemy = this.activeEnemies.find((e) => e.id === enemyId)
    if (!enemy) {
      logger.warn(`[WaveSystem] Enemy not found: ${enemyId}`)
      return false
    }

    Object.assign(enemy, updates)
    this.executeCallbacks('enemyUpdated', enemy)

    return true
  }

  public healEnemy(enemyId: string, healAmount: number): boolean {
    const enemy = this.activeEnemies.find((e) => e.id === enemyId)
    if (!enemy) {
      logger.warn(`[WaveSystem] Enemy not found: ${enemyId}`)
      return false
    }

    enemy.hp = Math.min(enemy.maxHp, enemy.hp + healAmount)
    this.executeCallbacks('enemyHealed', enemy, healAmount)

    return true
  }

  public addShieldToEnemy(enemyId: string, shieldAmount: number): boolean {
    const enemy = this.activeEnemies.find((e) => e.id === enemyId)
    if (!enemy) {
      logger.warn(`[WaveSystem] Enemy not found: ${enemyId}`)
      return false
    }

    enemy.defense += shieldAmount
    this.executeCallbacks('enemyShieldAdded', enemy, shieldAmount)

    return true
  }

  public registerCallback(event: string, callback: (...args: any[]) => void): void {
    if (!this.waveCallbacks.has(event)) {
      this.waveCallbacks.set(event, [])
    }
    this.waveCallbacks.get(event)!.push(callback)
  }

  private executeCallbacks(event: string, ...args: any[]): void {
    const callbacks = this.waveCallbacks.get(event)
    if (callbacks) {
      callbacks.forEach((callback) => callback(...args))
    }
  }

  public getConfig(): WaveSystemConfig {
    return { ...this.config }
  }

  public setConfig(config: Partial<WaveSystemConfig>): void {
    this.config = { ...this.config, ...config }
  }

  public reset(): void {
    this.currentWaveIndex = 0
    this.activeEnemies = []
    this.defeatedEnemies = []
    this._isWaveActive = false
    this.config.currentWave = 1
    this.executeCallbacks('waveSystemReset')
  }

  public clearWaves(): void {
    this.waves = []
    this.reset()
    this.executeCallbacks('wavesCleared')
  }
}
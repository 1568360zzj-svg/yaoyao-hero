/**
 * 波次系统
 * 管理多波次敌人系统，包括波次配置、波次切换、敌人入场等
 */

import { EnemyInstance, EnemyType } from '../types/BattleTypes'
import { EventManager } from '../managers/EventManager'
import { logger } from '@utils/Logger'

/**
 * 波次配置接口
 */
export interface WaveConfig {
  wave_id: string
  wave_number: number
  enemies: WaveEnemyConfig[]
  environment_effect?: string
}

/**
 * 波次敌人配置接口
 */
export interface WaveEnemyConfig {
  enemy_id: string
  enemy_name: string
  type: EnemyType
  hp: number
  atk: number
  def: number
  skills: string[]
  position: number
}

/**
 * 波次系统类
 */
export class WaveManager {
  private eventManager: EventManager
  private waves: WaveConfig[]
  private currentWave: number
  private totalWaves: number
  private currentEnemies: EnemyInstance[]
  private isTransitioning: boolean

  constructor(eventManager: EventManager) {
    this.eventManager = eventManager
    this.waves = []
    this.currentWave = 0
    this.totalWaves = 0
    this.currentEnemies = []
    this.isTransitioning = false
  }

  /**
   * 加载波次配置
   */
  public loadWaves(waves: WaveConfig[]): void {
    this.waves = waves
    this.totalWaves = waves.length
    this.currentWave = 0
    this.currentEnemies = []

    // 触发波次配置加载事件
    this.eventManager.emit('WAVES_LOADED', {
      total_waves: this.totalWaves,
    })
  }

  /**
   * 开始第一波
   */
  public async startFirstWave(): Promise<void> {
    if (this.waves.length === 0) {
      console.error('No waves loaded')
      return
    }

    await this.loadWave(0)
  }

  /**
   * 加载指定波次
   */
  public async loadWave(waveIndex: number): Promise<void> {
    if (waveIndex < 0 || waveIndex >= this.waves.length) {
      console.error(`Invalid wave index: ${waveIndex}`)
      return
    }

    this.isTransitioning = true
    this.currentWave = waveIndex

    const waveConfig = this.waves[waveIndex]

    // 触发波次加载开始事件
    this.eventManager.emit('WAVE_LOAD_START', {
      wave_number: waveConfig.wave_number,
      total_waves: this.totalWaves,
    })

    // 创建敌人实例
    this.currentEnemies = waveConfig.enemies.map(config => this.createEnemyInstance(config))

    // 等待波次切换延迟
    await this.delay(500)

    // 播放敌人入场动画
    await this.playEnemyEntryAnimation()

    // 触发波次加载完成事件
    this.eventManager.emit('WAVE_LOAD_COMPLETE', {
      wave_number: waveConfig.wave_number,
      total_waves: this.totalWaves,
      enemies: this.currentEnemies,
    })

    this.isTransitioning = false
  }

  /**
   * 切换到下一波
   */
  public async nextWave(): Promise<void> {
    if (this.currentWave >= this.totalWaves - 1) {
      logger.warn('Already at the last wave')
      return
    }

    // 触发波次切换事件
    this.eventManager.emit('WAVE_TRANSITION_START', {
      current_wave: this.currentWave + 1,
      next_wave: this.currentWave + 2,
      total_waves: this.totalWaves,
    })

    // 等待波次切换延迟
    await this.delay(500)

    // 加载下一波
    await this.loadWave(this.currentWave + 1)
  }

  /**
   * 检查当前波次是否清空
   */
  public isWaveCleared(): boolean {
    return this.currentEnemies.every(enemy => !enemy.is_alive)
  }

  /**
   * 检查所有波次是否清空
   */
  public isAllWavesCleared(): boolean {
    return this.currentWave >= this.totalWaves - 1 && this.isWaveCleared()
  }

  /**
   * 获取当前波次
   */
  public getCurrentWave(): number {
    return this.currentWave + 1 // 返回1-based的波次编号
  }

  /**
   * 获取总波次数
   */
  public getTotalWaves(): number {
    return this.totalWaves
  }

  /**
   * 获取当前波次的敌人
   */
  public getCurrentEnemies(): EnemyInstance[] {
    return this.currentEnemies
  }

  /**
   * 获取存活的敌人
   */
  public getAliveEnemies(): EnemyInstance[] {
    return this.currentEnemies.filter(enemy => enemy.is_alive)
  }

  /**
   * 获取已死亡的敌人
   */
  public getDeadEnemies(): EnemyInstance[] {
    return this.currentEnemies.filter(enemy => !enemy.is_alive)
  }

  /**
   * 根据位置获取敌人
   */
  public getEnemyByPosition(position: number): EnemyInstance | null {
    return this.currentEnemies.find(enemy => enemy.position === position) || null
  }

  /**
   * 根据ID获取敌人
   */
  public getEnemyById(enemyId: string): EnemyInstance | null {
    return this.currentEnemies.find(enemy => enemy.enemy_id === enemyId) || null
  }

  /**
   * 创建敌人实例
   */
  private createEnemyInstance(config: WaveEnemyConfig): EnemyInstance {
    return {
      enemy_id: config.enemy_id,
      name: config.enemy_name,
      type: config.type,
      hp: config.hp,
      max_hp: config.hp,
      atk: config.atk,
      def: config.def,
      skills: config.skills,
      skill_cooldowns: {},
      boss_phase: 1,
      is_alive: true,
      position: config.position,
      blade_marks: 0,
      blade_damage_sum: 0,
      def_reduction: 0,
    }
  }

  /**
   * 播放敌人入场动画
   */
  private async playEnemyEntryAnimation(): Promise<void> {
    // 触发敌人入场动画事件
    this.eventManager.emit('ENEMY_ENTRY_ANIMATION', {
      enemies: this.currentEnemies,
      duration: 500,
    })

    // 等待动画完成
    await this.delay(500)
  }

  /**
   * 更新敌人技能冷却
   */
  public updateEnemySkillCooldowns(): void {
    this.currentEnemies.forEach(enemy => {
      if (!enemy.is_alive) return

      for (const skillId in enemy.skill_cooldowns) {
        if (enemy.skill_cooldowns[skillId] > 0) {
          enemy.skill_cooldowns[skillId]--
        }
      }
    })
  }

  /**
   * 设置敌人技能冷却
   */
  public setEnemySkillCooldown(enemyId: string, skillId: string, cooldown: number): void {
    const enemy = this.getEnemyById(enemyId)
    if (enemy) {
      enemy.skill_cooldowns[skillId] = cooldown
    }
  }

  /**
   * 获取敌人技能冷却
   */
  public getEnemySkillCooldown(enemyId: string, skillId: string): number {
    const enemy = this.getEnemyById(enemyId)
    if (enemy) {
      return enemy.skill_cooldowns[skillId] || 0
    }
    return 0
  }

  /**
   * 检查敌人技能是否可用
   */
  public isEnemySkillReady(enemyId: string, skillId: string): boolean {
    return this.getEnemySkillCooldown(enemyId, skillId) === 0
  }

  /**
   * 设置Boss阶段
   */
  public setBossPhase(enemyId: string, phase: number): void {
    const enemy = this.getEnemyById(enemyId)
    if (enemy && enemy.type === EnemyType.BOSS) {
      const oldPhase = enemy.boss_phase
      enemy.boss_phase = phase

      // 触发Boss阶段转换事件
      this.eventManager.emit('BOSS_PHASE_CHANGED', {
        enemy_id: enemyId,
        old_phase: oldPhase,
        new_phase: phase,
      })
    }
  }

  /**
   * 获取Boss阶段
   */
  public getBossPhase(enemyId: string): number {
    const enemy = this.getEnemyById(enemyId)
    if (enemy && enemy.type === EnemyType.BOSS) {
      return enemy.boss_phase
    }
    return 1
  }

  /**
   * 添加银质飞刃标记
   */
  public addBladeMark(enemyId: string): void {
    const enemy = this.getEnemyById(enemyId)
    if (enemy) {
      enemy.blade_marks++
    }
  }

  /**
   * 获取银质飞刃标记数
   */
  public getBladeMarks(enemyId: string): number {
    const enemy = this.getEnemyById(enemyId)
    if (enemy) {
      return enemy.blade_marks
    }
    return 0
  }

  /**
   * 清除银质飞刃标记
   */
  public clearBladeMarks(enemyId: string): void {
    const enemy = this.getEnemyById(enemyId)
    if (enemy) {
      enemy.blade_marks = 0
    }
  }

  /**
   * 添加银质飞刃累积伤害
   */
  public addBladeDamage(enemyId: string, damage: number): void {
    const enemy = this.getEnemyById(enemyId)
    if (enemy) {
      enemy.blade_damage_sum += damage
    }
  }

  /**
   * 获取银质飞刃累积伤害
   */
  public getBladeDamage(enemyId: string): number {
    const enemy = this.getEnemyById(enemyId)
    if (enemy) {
      return enemy.blade_damage_sum
    }
    return 0
  }

  /**
   * 清除银质飞刃累积伤害
   */
  public clearBladeDamage(enemyId: string): void {
    const enemy = this.getEnemyById(enemyId)
    if (enemy) {
      enemy.blade_damage_sum = 0
    }
  }

  /**
   * 添加暗质诅咒防御降低
   */
  public addDefReduction(enemyId: string, reduction: number): void {
    const enemy = this.getEnemyById(enemyId)
    if (enemy) {
      enemy.def_reduction += reduction
    }
  }

  /**
   * 获取暗质诅咒防御降低
   */
  public getDefReduction(enemyId: string): number {
    const enemy = this.getEnemyById(enemyId)
    if (enemy) {
      return enemy.def_reduction
    }
    return 0
  }

  /**
   * 清除暗质诅咒防御降低
   */
  public clearDefReduction(enemyId: string): void {
    const enemy = this.getEnemyById(enemyId)
    if (enemy) {
      enemy.def_reduction = 0
    }
  }

  /**
   * 重置波次系统
   */
  public reset(): void {
    this.currentWave = 0
    this.currentEnemies = []
    this.isTransitioning = false

    // 触发波次系统重置事件
    this.eventManager.emit('WAVE_SYSTEM_RESET', {})
  }

  /**
   * 检查是否正在切换波次
   */
  public isTransitioningNow(): boolean {
    return this.isTransitioning
  }

  /**
   * 延迟函数
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}

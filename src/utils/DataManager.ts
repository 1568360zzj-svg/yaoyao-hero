/**
 * 数据管理器（单例模式）
 * 管理所有游戏数据的读写、序列化、版本管理
 */
import { logger } from './Logger'
import { achievementSystem } from '@systems/AchievementSystem'
import {
  GameData,
  PlayerData,
  ProgressData,
  SettingsData,
  TalentData,
  MaterialData,
  EnchantData,
  TutorialData,
  AchievementData,
  DATA_VERSION,
  STORAGE_KEYS,
} from '../types/DataTypes'
import {
  DEFAULT_PLAYER_DATA,
  DEFAULT_PROGRESS_DATA,
  DEFAULT_SETTINGS_DATA,
  DEFAULT_TALENT_DATA,
  DEFAULT_MATERIAL_DATA,
  DEFAULT_ENCHANT_DATA,
  DEFAULT_TUTORIAL_DATA,
  DEFAULT_ACHIEVEMENT_DATA,
  mergeWithDefaults,
} from './DataDefaults'
import { registerAllMigrations, migrateData, needsMigration } from './DataMigration'

/**
 * DataManager单例类
 */
class DataManager {
  private static instance: DataManager | null = null
  private data: GameData | null = null
  private isInitialized: boolean = false

  private constructor() {
    // 私有构造函数，防止外部实例化
  }

  /**
   * 获取单例实例
   */
  public static getInstance(): DataManager {
    if (!DataManager.instance) {
      DataManager.instance = new DataManager()
    }
    return DataManager.instance
  }

  /**
   * 初始化数据管理器
   */
  public initialize(): void {
    if (this.isInitialized) {
      logger.warn('[DataManager] Already initialized')
      return
    }

    logger.log('[DataManager] Initializing...')

    // 注册所有数据迁移
    registerAllMigrations()

    // 加载数据
    this.loadAllData()

    this.isInitialized = true
    console.log('[DataManager] Initialized successfully')

    // 初始化成就系统（需要在DataManager初始化后）
    achievementSystem.initializeSystem()
  }

  /**
   * 加载所有数据
   */
  private loadAllData(): void {
    try {
      // 尝试从localStorage加载游戏数据
      const savedData = this.loadData(STORAGE_KEYS.GAME_DATA)

      if (savedData) {
        // 检查是否需要数据迁移
        const currentVersion = savedData.version || '0.0.0'
        if (needsMigration(currentVersion, DATA_VERSION)) {
          logger.log(`[DataManager] Migrating data from ${currentVersion} to ${DATA_VERSION}`)
          this.data = migrateData(savedData, DATA_VERSION)
          // 迁移后保存
          this.saveData(STORAGE_KEYS.GAME_DATA, this.data)
        } else {
          // 合并默认值，确保数据完整性
          this.data = this.mergeWithAllDefaults(savedData)
        }
      } else {
        // 没有保存的数据，使用默认值
        this.data = this.createDefaultData()
        logger.log('[DataManager] Created default data')
      }

      logger.log('[DataManager] Data loaded successfully')
    } catch (error) {
      logger.error('[DataManager] Failed to load data:', error)
      // 加载失败时使用默认数据
      this.data = this.createDefaultData()
    }
  }

  /**
   * 创建默认游戏数据
   */
  private createDefaultData(): GameData {
    return {
      version: DATA_VERSION,
      player: { ...DEFAULT_PLAYER_DATA },
      progress: { ...DEFAULT_PROGRESS_DATA },
      settings: { ...DEFAULT_SETTINGS_DATA },
      talent: { ...DEFAULT_TALENT_DATA },
      material: { ...DEFAULT_MATERIAL_DATA },
      enchant: { ...DEFAULT_ENCHANT_DATA },
      tutorial: { ...DEFAULT_TUTORIAL_DATA },
      achievement: { ...DEFAULT_ACHIEVEMENT_DATA },
      lastSaveTime: Date.now(),
    }
  }

  /**
   * 合并所有默认值
   */
  private mergeWithAllDefaults(userData: Partial<GameData>): GameData {
    return {
      version: userData.version || DATA_VERSION,
      player: mergeWithDefaults(userData.player || {}, DEFAULT_PLAYER_DATA),
      progress: mergeWithDefaults(userData.progress || {}, DEFAULT_PROGRESS_DATA),
      settings: mergeWithDefaults(userData.settings || {}, DEFAULT_SETTINGS_DATA),
      talent: mergeWithDefaults(userData.talent || {}, DEFAULT_TALENT_DATA),
      material: mergeWithDefaults(userData.material || {}, DEFAULT_MATERIAL_DATA),
      enchant: mergeWithDefaults(userData.enchant || {}, DEFAULT_ENCHANT_DATA),
      tutorial: mergeWithDefaults(userData.tutorial || {}, DEFAULT_TUTORIAL_DATA),
      achievement: mergeWithDefaults(userData.achievement || {}, DEFAULT_ACHIEVEMENT_DATA),
      lastSaveTime: userData.lastSaveTime || Date.now(),
    }
  }

  /**
   * 保存数据到localStorage
   */
  public saveData(key: string, data: any): boolean {
    try {
      const serialized = this.serialize(data)
      localStorage.setItem(key, serialized)
      logger.log(`[DataManager] Saved data to ${key}`)
      return true
    } catch (error) {
      logger.error(`[DataManager] Failed to save data to ${key}:`, error)
      return false
    }
  }

  /**
   * 从localStorage加载数据
   */
  public loadData<T>(key: string): T | null {
    try {
      const serialized = localStorage.getItem(key)
      if (!serialized) {
        return null
      }
      return this.deserialize<T>(serialized)
    } catch (error) {
      console.error(`[DataManager] Failed to load data from ${key}:`, error)
      return null
    }
  }

  /**
   * 删除localStorage中的数据
   */
  public removeData(key: string): boolean {
    try {
      localStorage.removeItem(key)
      console.log(`[DataManager] Removed data from ${key}`)
      return true
    } catch (error) {
      console.error(`[DataManager] Failed to remove data from ${key}:`, error)
      return false
    }
  }

  /**
   * 清空所有游戏数据
   */
  public clearAllData(): boolean {
    try {
      // 清空所有游戏相关的localStorage
      Object.values(STORAGE_KEYS).forEach((key) => {
        localStorage.removeItem(key)
      })
      console.log('[DataManager] Cleared all game data')

      // 重置为默认数据
      this.data = this.createDefaultData()

      return true
    } catch (error) {
      console.error('[DataManager] Failed to clear all data:', error)
      return false
    }
  }

  /**
   * 序列化对象为JSON字符串
   */
  private serialize(data: any): string {
    try {
      return JSON.stringify(data)
    } catch (error) {
      console.error('[DataManager] Serialization failed:', error)
      throw new Error('Failed to serialize data')
    }
  }

  /**
   * 反序列化JSON字符串为对象
   */
  private deserialize<T>(serialized: string): T {
    try {
      return JSON.parse(serialized) as T
    } catch (error) {
      console.error('[DataManager] Deserialization failed:', error)
      throw new Error('Failed to deserialize data')
    }
  }

  /**
   * 保存所有游戏数据
   */
  public saveAllData(): boolean {
    if (!this.data) {
      console.error('[DataManager] No data to save')
      return false
    }

    try {
      // 更新保存时间
      this.data.lastSaveTime = Date.now()

      // 保存游戏数据
      const success = this.saveData(STORAGE_KEYS.GAME_DATA, this.data)

      if (success) {
        console.log('[DataManager] All data saved successfully')
      }

      return success
    } catch (error) {
      console.error('[DataManager] Failed to save all data:', error)
      return false
    }
  }

  /**
   * 获取玩家数据
   */
  public getPlayerData(): PlayerData {
    if (!this.data) {
      throw new Error('[DataManager] Data not initialized')
    }
    return { ...this.data.player }
  }

  /**
   * 更新玩家数据
   */
  public updatePlayerData(updates: Partial<PlayerData>): void {
    if (!this.data) {
      throw new Error('[DataManager] Data not initialized')
    }
    this.data.player = { ...this.data.player, ...updates }
    this.saveAllData()
  }

  /**
   * 获取进度数据
   */
  public getProgressData(): ProgressData {
    if (!this.data) {
      throw new Error('[DataManager] Data not initialized')
    }
    return { ...this.data.progress }
  }

  /**
   * 更新进度数据
   */
  public updateProgressData(updates: Partial<ProgressData>): void {
    if (!this.data) {
      throw new Error('[DataManager] Data not initialized')
    }
    this.data.progress = { ...this.data.progress, ...updates }
    this.saveAllData()
  }

  /**
   * 获取设置数据
   */
  public getSettingsData(): SettingsData {
    if (!this.data) {
      throw new Error('[DataManager] Data not initialized')
    }
    return { ...this.data.settings }
  }

  /**
   * 更新设置数据
   */
  public updateSettingsData(updates: Partial<SettingsData>): void {
    if (!this.data) {
      throw new Error('[DataManager] Data not initialized')
    }
    this.data.settings = { ...this.data.settings, ...updates }
    this.saveAllData()
  }

  /**
   * 获取天赋数据
   */
  public getTalentData(): TalentData {
    if (!this.data) {
      throw new Error('[DataManager] Data not initialized')
    }
    return { ...this.data.talent }
  }

  /**
   * 更新天赋数据
   */
  public updateTalentData(updates: Partial<TalentData>): void {
    if (!this.data) {
      throw new Error('[DataManager] Data not initialized')
    }
    this.data.talent = { ...this.data.talent, ...updates }
    this.saveAllData()
  }

  /**
   * 获取材质数据
   */
  public getMaterialData(): MaterialData {
    if (!this.data) {
      throw new Error('[DataManager] Data not initialized')
    }
    return { ...this.data.material }
  }

  /**
   * 更新材质数据
   */
  public updateMaterialData(updates: Partial<MaterialData>): void {
    if (!this.data) {
      throw new Error('[DataManager] Data not initialized')
    }
    this.data.material = { ...this.data.material, ...updates }
    this.saveAllData()
  }

  /**
   * 获取附魔数据
   */
  public getEnchantData(): EnchantData {
    if (!this.data) {
      throw new Error('[DataManager] Data not initialized')
    }
    return { ...this.data.enchant }
  }

  /**
   * 更新附魔数据
   */
  public updateEnchantData(updates: Partial<EnchantData>): void {
    if (!this.data) {
      throw new Error('[DataManager] Data not initialized')
    }
    this.data.enchant = { ...this.data.enchant, ...updates }
    this.saveAllData()
  }

  /**
   * 获取引导数据
   */
  public getTutorialData(): TutorialData {
    if (!this.data) {
      throw new Error('[DataManager] Data not initialized')
    }
    return { ...this.data.tutorial }
  }

  /**
   * 更新引导数据
   */
  public updateTutorialData(updates: Partial<TutorialData>): void {
    if (!this.data) {
      throw new Error('[DataManager] Data not initialized')
    }
    this.data.tutorial = { ...this.data.tutorial, ...updates }
    this.saveAllData()
  }

  /**
   * 获取成就数据
   */
  public getAchievementData(): AchievementData {
    if (!this.data) {
      throw new Error('[DataManager] Data not initialized')
    }
    return { ...this.data.achievement }
  }

  /**
   * 更新成就数据
   */
  public updateAchievementData(updates: Partial<AchievementData>): void {
    if (!this.data) {
      throw new Error('[DataManager] Data not initialized')
    }
    this.data.achievement = { ...this.data.achievement, ...updates }
    this.saveAllData()
  }

  /**
   * 检查关卡是否已通关
   */
  public isLevelCompleted(chapter: number, level: number): boolean {
    const levelKey = `${chapter}-${level}`
    const progress = this.getProgressData()
    return progress.completedLevels.includes(levelKey)
  }

  /**
   * 标记关卡为已通关
   */
  public markLevelCompleted(chapter: number, level: number): void {
    const levelKey = `${chapter}-${level}`
    const progress = this.getProgressData()

    if (!progress.completedLevels.includes(levelKey)) {
      progress.completedLevels.push(levelKey)

      // 更新最高解锁关卡
      if (chapter > progress.maxUnlockedChapter) {
        progress.maxUnlockedChapter = chapter
        progress.maxUnlockedLevel = 1
      } else if (chapter === progress.maxUnlockedChapter && level >= progress.maxUnlockedLevel) {
        progress.maxUnlockedLevel = level + 1
      }

      this.updateProgressData(progress)
    }
  }

  /**
   * 检查关卡是否已解锁
   */
  public isLevelUnlocked(chapter: number, level: number): boolean {
    const progress = this.getProgressData()

    // 当前章节之前的所有章节都已解锁
    if (chapter < progress.maxUnlockedChapter) {
      return true
    }

    // 当前章节
    if (chapter === progress.maxUnlockedChapter) {
      return level <= progress.maxUnlockedLevel
    }

    // 未来章节未解锁
    return false
  }

  /**
   * 添加金币
   */
  public addGold(amount: number): void {
    const player = this.getPlayerData()
    player.gold = Math.max(0, player.gold + amount)
    this.updatePlayerData(player)
  }

  /**
   * 添加宝石
   */
  public addGems(amount: number): void {
    const player = this.getPlayerData()
    player.gems = Math.max(0, player.gems + amount)
    this.updatePlayerData(player)
  }

  /**
   * 添加经验值
   */
  public addExp(amount: number): boolean {
    const player = this.getPlayerData()
    player.exp += amount

    // 检查是否升级
    while (player.exp >= player.expToNext) {
      player.exp -= player.expToNext
      player.level++
      player.expToNext = 50 + (player.level - 1) * 30
      player.maxHp = Math.floor(100 * (1 + (player.level - 1) * 0.1))
      player.hp = player.maxHp

      console.log(`[DataManager] Player leveled up to ${player.level}`)
    }

    this.updatePlayerData(player)
    return true
  }

  /**
   * 获取数据版本
   */
  public getDataVersion(): string {
    return this.data?.version || DATA_VERSION
  }

  /**
   * 获取最后保存时间
   */
  public getLastSaveTime(): number {
    return this.data?.lastSaveTime || 0
  }

  /**
   * 导出数据（用于备份）
   */
  public exportData(): string {
    if (!this.data) {
      throw new Error('[DataManager] No data to export')
    }
    return this.serialize(this.data)
  }

  /**
   * 导入数据（用于恢复）
   */
  public importData(serializedData: string): boolean {
    try {
      const importedData = this.deserialize<GameData>(serializedData)

      // 检查数据版本
      const currentVersion = importedData.version || '0.0.0'
      if (needsMigration(currentVersion, DATA_VERSION)) {
        console.log(`[DataManager] Migrating imported data from ${currentVersion} to ${DATA_VERSION}`)
        this.data = migrateData(importedData, DATA_VERSION)
      } else {
        this.data = this.mergeWithAllDefaults(importedData)
      }

      this.saveAllData()
      console.log('[DataManager] Data imported successfully')
      return true
    } catch (error) {
      console.error('[DataManager] Failed to import data:', error)
      return false
    }
  }

  /**
   * 重置为默认数据
   */
  public resetToDefaults(): void {
    this.data = this.createDefaultData()
    this.saveAllData()
    console.log('[DataManager] Data reset to defaults')
  }
}

// 导出单例实例
export const dataManager = DataManager.getInstance()

// 默认导出DataManager类
export default DataManager

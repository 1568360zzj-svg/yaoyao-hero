/**
 * 单元测试：数据默认值处理
 * 测试DataManager的默认值处理和合并功能
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { dataManager } from '../src/utils/DataManager'
import {
  DEFAULT_PLAYER_DATA,
  DEFAULT_PROGRESS_DATA,
  DEFAULT_SETTINGS_DATA,
  mergeWithDefaults,
} from '../src/utils/DataDefaults'
import { PlayerData, ProgressData, SettingsData } from '../src/types/DataTypes'

describe('DataManager - 数据默认值处理测试', () => {
  beforeEach(() => {
    // 清空localStorage
    localStorage.clear()
    // 初始化DataManager
    dataManager.initialize()
  })

  afterEach(() => {
    // 清理
    localStorage.clear()
  })

  describe('默认值定义测试', () => {
    it('玩家数据默认值应该完整', () => {
      expect(DEFAULT_PLAYER_DATA).toBeDefined()
      expect(DEFAULT_PLAYER_DATA.hp).toBe(100)
      expect(DEFAULT_PLAYER_DATA.maxHp).toBe(100)
      expect(DEFAULT_PLAYER_DATA.shield).toBe(0)
      expect(DEFAULT_PLAYER_DATA.maxShield).toBe(50)
      expect(DEFAULT_PLAYER_DATA.def).toBe(0)
      expect(DEFAULT_PLAYER_DATA.maxDiceCount).toBe(3)
      expect(DEFAULT_PLAYER_DATA.rerollCount).toBe(3)
      expect(DEFAULT_PLAYER_DATA.maxRerollCount).toBe(3)
      expect(DEFAULT_PLAYER_DATA.gold).toBe(0)
      expect(DEFAULT_PLAYER_DATA.gems).toBe(0)
      expect(DEFAULT_PLAYER_DATA.level).toBe(1)
      expect(DEFAULT_PLAYER_DATA.exp).toBe(0)
      expect(DEFAULT_PLAYER_DATA.expToNext).toBe(50)
      expect(DEFAULT_PLAYER_DATA.critRate).toBe(0.05)
      expect(DEFAULT_PLAYER_DATA.critMultiplier).toBe(1.5)
    })

    it('进度数据默认值应该完整', () => {
      expect(DEFAULT_PROGRESS_DATA).toBeDefined()
      expect(DEFAULT_PROGRESS_DATA.completedLevels).toEqual([])
      expect(DEFAULT_PROGRESS_DATA.currentChapter).toBe(1)
      expect(DEFAULT_PROGRESS_DATA.currentLevel).toBe(1)
      expect(DEFAULT_PROGRESS_DATA.maxUnlockedChapter).toBe(1)
      expect(DEFAULT_PROGRESS_DATA.maxUnlockedLevel).toBe(5)
      expect(DEFAULT_PROGRESS_DATA.firstClears).toEqual({})
      expect(DEFAULT_PROGRESS_DATA.totalBattles).toBe(0)
      expect(DEFAULT_PROGRESS_DATA.wins).toBe(0)
      expect(DEFAULT_PROGRESS_DATA.losses).toBe(0)
    })

    it('设置数据默认值应该完整', () => {
      expect(DEFAULT_SETTINGS_DATA).toBeDefined()
      expect(DEFAULT_SETTINGS_DATA.bgmVolume).toBe(0.5)
      expect(DEFAULT_SETTINGS_DATA.sfxVolume).toBe(0.7)
      expect(DEFAULT_SETTINGS_DATA.timerEnabled).toBe(true)
      expect(DEFAULT_SETTINGS_DATA.speed2xEnabled).toBe(false)
      expect(DEFAULT_SETTINGS_DATA.language).toBe('zh_CN')
      expect(DEFAULT_SETTINGS_DATA.showDamageNumbers).toBe(true)
      expect(DEFAULT_SETTINGS_DATA.showBattleLog).toBe(false)
    })
  })

  describe('默认值合并测试', () => {
    it('应该合并部分玩家数据', () => {
      const partialData: Partial<PlayerData> = {
        hp: 80,
        gold: 500,
      }

      const mergedData = mergeWithDefaults(partialData, DEFAULT_PLAYER_DATA)

      expect(mergedData.hp).toBe(80)
      expect(mergedData.maxHp).toBe(100)
      expect(mergedData.gold).toBe(500)
      expect(mergedData.gems).toBe(0)
    })

    it('应该合并部分进度数据', () => {
      const partialData: Partial<ProgressData> = {
        completedLevels: ['1-1', '1-2'],
        wins: 5,
      }

      const mergedData = mergeWithDefaults(partialData, DEFAULT_PROGRESS_DATA)

      expect(mergedData.completedLevels).toEqual(['1-1', '1-2'])
      expect(mergedData.currentChapter).toBe(1)
      expect(mergedData.wins).toBe(5)
      expect(mergedData.losses).toBe(0)
    })

    it('应该合并部分设置数据', () => {
      const partialData: Partial<SettingsData> = {
        bgmVolume: 0.8,
        language: 'en_US',
      }

      const mergedData = mergeWithDefaults(partialData, DEFAULT_SETTINGS_DATA)

      expect(mergedData.bgmVolume).toBe(0.8)
      expect(mergedData.sfxVolume).toBe(0.7)
      expect(mergedData.language).toBe('en_US')
      expect(mergedData.timerEnabled).toBe(true)
    })

    it('应该处理空对象', () => {
      const partialData: Partial<PlayerData> = {}
      const mergedData = mergeWithDefaults(partialData, DEFAULT_PLAYER_DATA)

      expect(mergedData).toEqual(DEFAULT_PLAYER_DATA)
    })

    it('应该处理null值', () => {
      const partialData: Partial<PlayerData> = {
        hp: null as any,
        gold: 500,
      }

      const mergedData = mergeWithDefaults(partialData, DEFAULT_PLAYER_DATA)

      expect(mergedData.hp).toBe(100)
      expect(mergedData.gold).toBe(500)
    })

    it('应该处理undefined值', () => {
      const partialData: Partial<PlayerData> = {
        hp: undefined,
        gold: 500,
      }

      const mergedData = mergeWithDefaults(partialData, DEFAULT_PLAYER_DATA)

      expect(mergedData.hp).toBe(100)
      expect(mergedData.gold).toBe(500)
    })

    it('应该递归合并嵌套对象', () => {
      const defaults = {
        nested: {
          value1: 10,
          value2: 20,
        },
        array: [1, 2, 3],
      }

      const partial = {
        nested: {
          value1: 15,
        },
      }

      const merged = mergeWithDefaults(partial, defaults)

      expect(merged.nested.value1).toBe(15)
      expect(merged.nested.value2).toBe(20)
      expect(merged.array).toEqual([1, 2, 3])
    })

    it('应该处理数组覆盖', () => {
      const defaults = {
        array: [1, 2, 3],
      }

      const partial = {
        array: [4, 5],
      }

      const merged = mergeWithDefaults(partial, defaults)

      expect(merged.array).toEqual([4, 5])
    })
  })

  describe('DataManager默认值处理测试', () => {
    it('首次初始化应该使用默认值', () => {
      const playerData = dataManager.getPlayerData()

      expect(playerData).toEqual(DEFAULT_PLAYER_DATA)
    })

    it('应该正确处理部分保存的数据', () => {
      const partialData: Partial<PlayerData> = {
        hp: 80,
        gold: 500,
      }

      dataManager.updatePlayerData(partialData)

      const loadedData = dataManager.getPlayerData()

      expect(loadedData.hp).toBe(80)
      expect(loadedData.maxHp).toBe(100)
      expect(loadedData.gold).toBe(500)
      expect(loadedData.gems).toBe(0)
    })

    it('应该正确处理缺失的字段', () => {
      const partialData: Partial<PlayerData> = {
        hp: 80,
        gold: 500,
      }

      // 删除一些字段
      delete partialData.maxHp
      delete partialData.shield

      dataManager.updatePlayerData(partialData)

      const loadedData = dataManager.getPlayerData()

      expect(loadedData.hp).toBe(80)
      expect(loadedData.maxHp).toBe(100)
      expect(loadedData.shield).toBe(0)
      expect(loadedData.gold).toBe(500)
    })

    it('应该正确处理数值边界', () => {
      const boundaryData: Partial<PlayerData> = {
        hp: 0,
        maxHp: 999,
        gold: -100,
        gems: 999999,
      }

      dataManager.updatePlayerData(boundaryData)

      const loadedData = dataManager.getPlayerData()

      expect(loadedData.hp).toBe(0)
      expect(loadedData.maxHp).toBe(999)
      expect(loadedData.gold).toBe(0)
      expect(loadedData.gems).toBe(999999)
    })

    it('应该正确处理新字段', () => {
      // 模拟未来版本的新字段
      const partialData: Partial<PlayerData> = {
        hp: 80,
        gold: 500,
        // @ts-ignore - 模拟未来字段
        newField: 'new_value',
      }

      dataManager.updatePlayerData(partialData)

      const loadedData = dataManager.getPlayerData()

      expect(loadedData.hp).toBe(80)
      expect(loadedData.gold).toBe(500)
      // @ts-ignore
      expect(loadedData.newField).toBe('new_value')
    })
  })

  describe('数据完整性验证测试', () => {
    it('玩家数据应该包含所有必要字段', () => {
      const playerData = dataManager.getPlayerData()

      expect(playerData.hp).toBeDefined()
      expect(playerData.maxHp).toBeDefined()
      expect(playerData.shield).toBeDefined()
      expect(playerData.maxShield).toBeDefined()
      expect(playerData.def).toBeDefined()
      expect(playerData.maxDiceCount).toBeDefined()
      expect(playerData.rerollCount).toBeDefined()
      expect(playerData.maxRerollCount).toBeDefined()
      expect(playerData.gold).toBeDefined()
      expect(playerData.gems).toBeDefined()
      expect(playerData.level).toBeDefined()
      expect(playerData.exp).toBeDefined()
      expect(playerData.expToNext).toBeDefined()
      expect(playerData.critRate).toBeDefined()
      expect(playerData.critMultiplier).toBeDefined()
    })

    it('进度数据应该包含所有必要字段', () => {
      const progressData = dataManager.getProgressData()

      expect(progressData.completedLevels).toBeDefined()
      expect(progressData.currentChapter).toBeDefined()
      expect(progressData.currentLevel).toBeDefined()
      expect(progressData.maxUnlockedChapter).toBeDefined()
      expect(progressData.maxUnlockedLevel).toBeDefined()
      expect(progressData.firstClears).toBeDefined()
      expect(progressData.totalBattles).toBeDefined()
      expect(progressData.wins).toBeDefined()
      expect(progressData.losses).toBeDefined()
    })

    it('设置数据应该包含所有必要字段', () => {
      const settingsData = dataManager.getSettingsData()

      expect(settingsData.bgmVolume).toBeDefined()
      expect(settingsData.sfxVolume).toBeDefined()
      expect(settingsData.timerEnabled).toBeDefined()
      expect(settingsData.speed2xEnabled).toBeDefined()
      expect(settingsData.language).toBeDefined()
      expect(settingsData.showDamageNumbers).toBeDefined()
      expect(settingsData.showBattleLog).toBeDefined()
    })

    it('数值应该在合理范围内', () => {
      const playerData = dataManager.getPlayerData()

      expect(playerData.hp).toBeGreaterThanOrEqual(0)
      expect(playerData.maxHp).toBeGreaterThan(0)
      expect(playerData.shield).toBeGreaterThanOrEqual(0)
      expect(playerData.maxShield).toBeGreaterThanOrEqual(0)
      expect(playerData.def).toBeGreaterThanOrEqual(0)
      expect(playerData.maxDiceCount).toBeGreaterThanOrEqual(2)
      expect(playerData.maxDiceCount).toBeLessThanOrEqual(5)
      expect(playerData.rerollCount).toBeGreaterThanOrEqual(0)
      expect(playerData.gold).toBeGreaterThanOrEqual(0)
      expect(playerData.gems).toBeGreaterThanOrEqual(0)
      expect(playerData.level).toBeGreaterThan(0)
      expect(playerData.exp).toBeGreaterThanOrEqual(0)
      expect(playerData.expToNext).toBeGreaterThan(0)
      expect(playerData.critRate).toBeGreaterThanOrEqual(0)
      expect(playerData.critRate).toBeLessThanOrEqual(1)
      expect(playerData.critMultiplier).toBeGreaterThan(1)
    })
  })
})

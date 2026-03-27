/**
 * 单元测试：数据序列化/反序列化
 * 测试DataManager的序列化和反序列化功能
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { dataManager } from '../src/utils/DataManager'
import { GameData, PlayerData, ProgressData } from '../src/types/DataTypes'

describe('DataManager - 数据序列化/反序列化测试', () => {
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

  describe('数据序列化测试', () => {
    it('应该正确序列化玩家数据', () => {
      const playerData: PlayerData = {
        hp: 100,
        maxHp: 100,
        shield: 20,
        maxShield: 50,
        def: 10,
        maxDiceCount: 3,
        rerollCount: 3,
        maxRerollCount: 3,
        gold: 500,
        gems: 100,
        level: 5,
        exp: 250,
        expToNext: 200,
        critRate: 0.15,
        critMultiplier: 1.5,
      }

      dataManager.updatePlayerData(playerData)
      const exportedData = dataManager.exportData()

      expect(exportedData).toBeDefined()
      expect(typeof exportedData).toBe('string')

      const parsedData = JSON.parse(exportedData)
      expect(parsedData.player).toEqual(playerData)
    })

    it('应该正确序列化进度数据', () => {
      const progressData: ProgressData = {
        completedLevels: ['1-1', '1-2', '1-3'],
        currentChapter: 1,
        currentLevel: 4,
        maxUnlockedChapter: 1,
        maxUnlockedLevel: 5,
        firstClears: { '1-1': true, '1-2': true },
        totalBattles: 10,
        wins: 8,
        losses: 2,
      }

      dataManager.updateProgressData(progressData)
      const exportedData = dataManager.exportData()

      expect(exportedData).toBeDefined()
      expect(typeof exportedData).toBe('string')

      const parsedData = JSON.parse(exportedData)
      expect(parsedData.progress).toEqual(progressData)
    })

    it('应该正确序列化嵌套对象', () => {
      const testData = {
        nested: {
          deep: {
            value: 42,
          },
        },
        array: [1, 2, 3],
      }

      const serialized = JSON.stringify(testData)
      const deserialized = JSON.parse(serialized)

      expect(deserialized).toEqual(testData)
      expect(deserialized.nested.deep.value).toBe(42)
      expect(deserialized.array).toEqual([1, 2, 3])
    })
  })

  describe('数据反序列化测试', () => {
    it('应该正确反序列化玩家数据', () => {
      const playerData: PlayerData = {
        hp: 80,
        maxHp: 100,
        shield: 10,
        maxShield: 50,
        def: 5,
        maxDiceCount: 3,
        rerollCount: 2,
        maxRerollCount: 3,
        gold: 300,
        gems: 50,
        level: 3,
        exp: 150,
        expToNext: 110,
        critRate: 0.1,
        critMultiplier: 1.5,
      }

      const serialized = JSON.stringify({ version: '1.0.0', player: playerData })
      dataManager.importData(serialized)

      const loadedPlayerData = dataManager.getPlayerData()
      expect(loadedPlayerData).toEqual(playerData)
    })

    it('应该正确反序列化进度数据', () => {
      const progressData: ProgressData = {
        completedLevels: ['2-1', '2-2'],
        currentChapter: 2,
        currentLevel: 3,
        maxUnlockedChapter: 2,
        maxUnlockedLevel: 3,
        firstClears: { '2-1': true },
        totalBattles: 5,
        wins: 4,
        losses: 1,
      }

      const serialized = JSON.stringify({ version: '1.0.0', progress: progressData })
      dataManager.importData(serialized)

      const loadedProgressData = dataManager.getProgressData()
      expect(loadedProgressData).toEqual(progressData)
    })

    it('应该处理反序列化错误', () => {
      const invalidJson = '{ invalid json }'

      const result = dataManager.importData(invalidJson)
      expect(result).toBe(false)
    })

    it('应该处理空数据', () => {
      const emptyJson = '{}'

      const result = dataManager.importData(emptyJson)
      expect(result).toBe(true)
    })
  })

  describe('数据持久化测试', () => {
    it('应该正确保存数据到localStorage', () => {
      const playerData: PlayerData = {
        hp: 100,
        maxHp: 100,
        shield: 0,
        maxShield: 50,
        def: 0,
        maxDiceCount: 3,
        rerollCount: 3,
        maxRerollCount: 3,
        gold: 0,
        gems: 0,
        level: 1,
        exp: 0,
        expToNext: 50,
        critRate: 0.05,
        critMultiplier: 1.5,
      }

      dataManager.updatePlayerData(playerData)

      const savedData = localStorage.getItem('yaoyaoHero_gameData')
      expect(savedData).toBeDefined()

      const parsedData = JSON.parse(savedData!)
      expect(parsedData.player).toEqual(playerData)
    })

    it('应该正确从localStorage加载数据', () => {
      const testData: GameData = {
        version: '1.0.0',
        player: {
          hp: 100,
          maxHp: 100,
          shield: 0,
          maxShield: 50,
          def: 0,
          maxDiceCount: 3,
          rerollCount: 3,
          maxRerollCount: 3,
          gold: 0,
          gems: 0,
          level: 1,
          exp: 0,
          expToNext: 50,
          critRate: 0.05,
          critMultiplier: 1.5,
        },
        progress: {
          completedLevels: [],
          currentChapter: 1,
          currentLevel: 1,
          maxUnlockedChapter: 1,
          maxUnlockedLevel: 5,
          firstClears: {},
          totalBattles: 0,
          wins: 0,
          losses: 0,
        },
        settings: {
          bgmVolume: 0.5,
          sfxVolume: 0.7,
          timerEnabled: true,
          speed2xEnabled: false,
          language: 'zh_CN',
          showDamageNumbers: true,
          showBattleLog: false,
        },
        talent: {
          unlockedTalents: [],
          talentPoints: 0,
          fateMaxLayer: 0,
          battleMaxLayer: 0,
          materialMaxLayer: 0,
        },
        material: {
          unlockedMaterials: ['iron'],
          equippedMaterial: 'iron',
        },
        enchant: {
          unlockedEnchants: [],
          diceEnchants: {},
        },
        tutorial: {
          completedTutorials: [],
          currentTutorial: null,
          skipTutorial: false,
        },
        lastSaveTime: Date.now(),
      }

      localStorage.setItem('yaoyaoHero_gameData', JSON.stringify(testData))

      // 重新初始化DataManager以触发加载
      dataManager.initialize()

      const loadedPlayerData = dataManager.getPlayerData()
      expect(loadedPlayerData).toEqual(testData.player)
    })

    it('应该处理localStorage不可用的情况', () => {
      // 模拟localStorage不可用
      const originalSetItem = localStorage.setItem
      localStorage.setItem = () => {
        throw new Error('Storage quota exceeded')
      }

      const playerData: PlayerData = {
        hp: 100,
        maxHp: 100,
        shield: 0,
        maxShield: 50,
        def: 0,
        maxDiceCount: 3,
        rerollCount: 3,
        maxRerollCount: 3,
        gold: 0,
        gems: 0,
        level: 1,
        exp: 0,
        expToNext: 50,
        critRate: 0.05,
        critMultiplier: 1.5,
      }

      const result = dataManager.updatePlayerData(playerData)
      expect(result).toBe(false)

      // 恢复localStorage.setItem
      localStorage.setItem = originalSetItem
    })
  })
})

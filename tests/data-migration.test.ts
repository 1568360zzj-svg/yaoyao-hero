/**
 * 单元测试：数据版本迁移
 * 测试DataManager的数据版本迁移功能
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { dataManager } from '../src/utils/DataManager'
import { registerAllMigrations, migrateData, needsMigration } from '../src/utils/DataMigration'
import { GameData } from '../src/types/DataTypes'

describe('DataManager - 数据版本迁移测试', () => {
  beforeEach(() => {
    // 清空localStorage
    localStorage.clear()
    // 注册所有迁移
    registerAllMigrations()
    // 初始化DataManager
    dataManager.initialize()
  })

  afterEach(() => {
    // 清理
    localStorage.clear()
  })

  describe('版本比较测试', () => {
    it('应该正确比较版本号', () => {
      expect(needsMigration('0.9.0', '1.0.0')).toBe(true)
      expect(needsMigration('1.0.0', '1.0.0')).toBe(false)
      expect(needsMigration('1.1.0', '1.0.0')).toBe(false)
      expect(needsMigration('0.0.1', '0.0.2')).toBe(true)
    })

    it('应该正确处理多级版本号', () => {
      expect(needsMigration('1.0.0', '1.0.1')).toBe(true)
      expect(needsMigration('1.0.0', '1.1.0')).toBe(true)
      expect(needsMigration('1.0.0', '2.0.0')).toBe(true)
      expect(needsMigration('1.2.3', '1.2.4')).toBe(true)
    })

    it('应该正确处理相等版本号', () => {
      expect(needsMigration('1.0.0', '1.0.0')).toBe(false)
      expect(needsMigration('2.5.10', '2.5.10')).toBe(false)
    })
  })

  describe('数据迁移测试', () => {
    it('应该从0.9.0迁移到1.0.0', () => {
      const oldData: Partial<GameData> = {
        version: '0.9.0',
        player: {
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
        },
        progress: {
          completedLevels: ['1-1', '1-2'],
          currentChapter: 1,
          currentLevel: 3,
          maxUnlockedChapter: 1,
          maxUnlockedLevel: 3,
          firstClears: { '1-1': true },
          totalBattles: 5,
          wins: 4,
          losses: 1,
        },
      }

      const migratedData = migrateData(oldData, '1.0.0')

      expect(migratedData.version).toBe('1.0.0')
      expect(migratedData.player).toBeDefined()
      expect(migratedData.progress).toBeDefined()
      expect(migratedData.settings).toBeDefined()
      expect(migratedData.talent).toBeDefined()
      expect(migratedData.material).toBeDefined()
      expect(migratedData.enchant).toBeDefined()
      expect(migratedData.tutorial).toBeDefined()
    })

    it('应该保留原有数据', () => {
      const oldData: Partial<GameData> = {
        version: '0.9.0',
        player: {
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
        },
      }

      const migratedData = migrateData(oldData, '1.0.0')

      expect(migratedData.player.hp).toBe(80)
      expect(migratedData.player.maxHp).toBe(100)
      expect(migratedData.player.gold).toBe(300)
      expect(migratedData.player.gems).toBe(50)
      expect(migratedData.player.level).toBe(3)
    })

    it('应该添加缺失的字段', () => {
      const oldData: Partial<GameData> = {
        version: '0.9.0',
        player: {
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
        },
      }

      const migratedData = migrateData(oldData, '1.0.0')

      expect(migratedData.settings).toBeDefined()
      expect(migratedData.settings.bgmVolume).toBe(0.5)
      expect(migratedData.settings.sfxVolume).toBe(0.7)
      expect(migratedData.settings.timerEnabled).toBe(true)
    })

    it('应该处理空数据', () => {
      const oldData: Partial<GameData> = {
        version: '0.9.0',
      }

      const migratedData = migrateData(oldData, '1.0.0')

      expect(migratedData.version).toBe('1.0.0')
      expect(migratedData.player).toBeDefined()
      expect(migratedData.progress).toBeDefined()
      expect(migratedData.settings).toBeDefined()
    })

    it('应该处理缺少version字段的数据', () => {
      const oldData: Partial<GameData> = {
        player: {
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
        },
      }

      const migratedData = migrateData(oldData, '1.0.0')

      expect(migratedData.version).toBe('1.0.0')
    })

    it('应该处理无效版本号', () => {
      const oldData: Partial<GameData> = {
        version: 'invalid',
      }

      const migratedData = migrateData(oldData, '1.0.0')

      expect(migratedData.version).toBe('1.0.0')
    })
  })

  describe('DataManager迁移集成测试', () => {
    it('应该在初始化时自动迁移数据', () => {
      const oldData: Partial<GameData> = {
        version: '0.9.0',
        player: {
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
        },
      }

      // 保存旧版本数据
      localStorage.setItem('yaoyaoHero_gameData', JSON.stringify(oldData))

      // 重新初始化DataManager
      dataManager.initialize()

      // 检查数据是否已迁移
      const playerData = dataManager.getPlayerData()
      expect(playerData.hp).toBe(80)
      expect(playerData.gold).toBe(300)

      // 检查版本是否已更新
      const version = dataManager.getDataVersion()
      expect(version).toBe('1.0.0')
    })

    it('应该跳过不需要迁移的数据', () => {
      const currentData: GameData = {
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

      // 保存当前版本数据
      localStorage.setItem('yaoyaoHero_gameData', JSON.stringify(currentData))

      // 重新初始化DataManager
      dataManager.initialize()

      // 检查数据是否保持不变
      const playerData = dataManager.getPlayerData()
      expect(playerData).toEqual(currentData.player)

      // 检查版本是否保持不变
      const version = dataManager.getDataVersion()
      expect(version).toBe('1.0.0')
    })

    it('应该处理迁移失败的情况', () => {
      const corruptedData = '{ invalid json }'

      // 保存损坏的数据
      localStorage.setItem('yaoyaoHero_gameData', corruptedData)

      // 重新初始化DataManager
      dataManager.initialize()

      // 检查是否使用了默认数据
      const playerData = dataManager.getPlayerData()
      expect(playerData.hp).toBe(100)
      expect(playerData.gold).toBe(0)
    })
  })

  describe('数据导出导入测试', () => {
    it('应该正确导出和导入数据', () => {
      const originalData = dataManager.getPlayerData()

      // 导出数据
      const exportedData = dataManager.exportData()

      // 清空localStorage
      localStorage.clear()

      // 导入数据
      const result = dataManager.importData(exportedData)

      expect(result).toBe(true)

      // 检查导入的数据
      const importedData = dataManager.getPlayerData()
      expect(importedData).toEqual(originalData)
    })

    it('应该处理导出的数据迁移', () => {
      const oldData: Partial<GameData> = {
        version: '0.9.0',
        player: {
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
        },
      }

      const exportedData = JSON.stringify(oldData)

      // 导入数据
      const result = dataManager.importData(exportedData)

      expect(result).toBe(true)

      // 检查数据是否已迁移
      const playerData = dataManager.getPlayerData()
      expect(playerData.hp).toBe(80)
      expect(playerData.gold).toBe(300)

      // 检查版本是否已更新
      const version = dataManager.getDataVersion()
      expect(version).toBe('1.0.0')
    })
  })
})

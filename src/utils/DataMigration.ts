/**
 * 数据迁移系统
 * 处理数据版本升级时的数据迁移逻辑
 */
import { GameData } from '../types/DataTypes'
import { logger } from '@utils/Logger'

/**
 * 数据迁移函数类型
 */
type MigrationFunction = (data: any) => any

/**
 * 数据迁移记录
 */
interface MigrationRecord {
  version: string
  description: string
  migrate: MigrationFunction
}

/**
 * 数据迁移注册表
 */
const MIGRATIONS: MigrationRecord[] = []

/**
 * 注册数据迁移
 */
export function registerMigration(
  version: string,
  description: string,
  migrate: MigrationFunction
): void {
  MIGRATIONS.push({ version, description, migrate })

  // 按版本号排序
  MIGRATIONS.sort((a, b) => compareVersions(a.version, b.version))
}

/**
 * 比较版本号
 * 返回 -1 (a < b), 0 (a == b), 1 (a > b)
 */
function compareVersions(a: string, b: string): number {
  const aParts = a.split('.').map(Number)
  const bParts = b.split('.').map(Number)

  for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
    const aPart = aParts[i] || 0
    const bPart = bParts[i] || 0

    if (aPart < bPart) return -1
    if (aPart > bPart) return 1
  }

  return 0
}

/**
 * 执行数据迁移
 * 从旧版本迁移到新版本
 */
export function migrateData(data: any, targetVersion: string): any {
  let currentData = data
  let currentVersion = data.version || '0.0.0'

  logger.log(`[DataMigration] Starting migration from ${currentVersion} to ${targetVersion}`)

  // 找到所有需要执行的迁移
  const pendingMigrations = MIGRATIONS.filter(
    (migration) => compareVersions(migration.version, currentVersion) > 0 &&
                   compareVersions(migration.version, targetVersion) <= 0
  )

  logger.log(`[DataMigration] Found ${pendingMigrations.length} pending migrations`)

  // 依次执行迁移
  for (const migration of pendingMigrations) {
    try {
      logger.log(`[DataMigration] Applying migration ${migration.version}: ${migration.description}`)
      currentData = migration.migrate(currentData)
      currentVersion = migration.version

      logger.log(`[DataMigration] Migration ${migration.version} completed successfully`)
    } catch (error) {
      logger.error(`[DataMigration] Migration ${migration.version} failed`, error)
      // 迁移失败时，继续执行后续迁移（可能需要特殊处理）
    }
  }

  // 更新版本号
  currentData.version = targetVersion

  logger.log(`[DataMigration] Migration completed. Final version: ${currentVersion}`)

  return currentData
}

/**
 * 注册所有数据迁移
 * 在这里添加所有版本的数据迁移逻辑
 */
export function registerAllMigrations(): void {
  // 示例：从 0.9.0 迁移到 1.0.0
  registerMigration(
    '1.0.0',
    'Initial release migration',
    (data) => {
      // 添加新字段
      if (!data.player) {
        data.player = {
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
      }

      // 迁移进度数据
      if (!data.progress) {
        data.progress = {
          completedLevels: [],
          currentChapter: 1,
          currentLevel: 1,
          maxUnlockedChapter: 1,
          maxUnlockedLevel: 5,
          firstClears: {},
          totalBattles: 0,
          wins: 0,
          losses: 0,
        }
      }

      // 迁移设置数据
      if (!data.settings) {
        data.settings = {
          bgmVolume: 0.5,
          sfxVolume: 0.7,
          timerEnabled: true,
          speed2xEnabled: false,
          language: 'zh_CN',
          showDamageNumbers: true,
          showBattleLog: false,
        }
      }

      // 迁移天赋数据
      if (!data.talent) {
        data.talent = {
          unlockedTalents: [],
          talentPoints: 0,
          fateMaxLayer: 0,
          battleMaxLayer: 0,
          materialMaxLayer: 0,
        }
      }

      // 迁移材质数据
      if (!data.material) {
        data.material = {
          unlockedMaterials: ['iron'],
          equippedMaterial: 'iron',
        }
      }

      // 迁移附魔数据
      if (!data.enchant) {
        data.enchant = {
          unlockedEnchants: [],
          diceEnchants: {},
        }
      }

      // 迁移引导数据
      if (!data.tutorial) {
        data.tutorial = {
          completedTutorials: [],
          currentTutorial: null,
          skipTutorial: false,
        }
      }

      return data
    }
  )

  // 未来可以添加更多迁移
  // registerMigration('1.1.0', 'Add new feature', (data) => { ... })
  // registerMigration('1.2.0', 'Another feature', (data) => { ... })
}

/**
 * 检查数据是否需要迁移
 */
export function needsMigration(dataVersion: string, targetVersion: string): boolean {
  return compareVersions(dataVersion, targetVersion) < 0
}

/**
 * 获取所有已注册的迁移
 */
export function getAllMigrations(): MigrationRecord[] {
  return [...MIGRATIONS]
}

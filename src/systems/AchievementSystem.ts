/**
 * 成就系统
 * 管理成就的解锁、进度追踪和奖励发放
 */

import { dataManager } from '../utils/DataManager'
import { logger } from '../utils/Logger'

/**
 * 成就条件类型
 */
export type AchievementConditionType =
  | 'LEVEL_REACHED' // 达到指定等级
  | 'TOTAL_BATTLES' // 总战斗次数
  | 'TOTAL_WINS' // 总胜利次数
  | 'TOTAL_GOLD_EARNED' // 累计获得金币
  | 'TOTAL_GEMS_EARNED' // 累计获得宝石
  | 'LEVEL_COMPLETED' // 完成指定关卡
  | 'CHAPTER_COMPLETED' // 完成指定章节
  | 'BOSS_DEFEATED' // 击败指定Boss
  | 'STREAK_WINS' // 连续胜利次数
  | 'MAX_HP_REACHED' // 达到指定最大生命值
  | 'MAX_DICE_COUNT' // 达到指定最大骰子数量
  | 'TALENT_UNLOCKED' // 解锁指定天赋
  | 'MATERIAL_UNLOCKED' // 解锁指定材质
  | 'ENCHANT_UNLOCKED' // 解锁指定附魔
  | 'PATTERN_MATCHED' // 匹配指定骰型
  | 'CRITICAL_HIT' // 造成暴击
  | 'DAMAGE_DEALT' // 造成伤害总量

/**
 * 成就奖励类型
 */
export type AchievementRewardType = 'GOLD' | 'GEMS' | 'EXP' | 'TALENT_POINTS' | 'CUSTOM'

/**
 * 成就奖励接口
 */
export interface AchievementReward {
  type: AchievementRewardType
  amount: number
  description?: string
}

/**
 * 成就条件接口
 */
export interface AchievementCondition {
  type: AchievementConditionType
  target: number | string
  operator?: '==' | '>' | '>=' | '<' | '<='
  extraData?: any
}

/**
 * 成就配置接口
 */
export interface AchievementConfig {
  id: string
  name: string
  description: string
  icon: string
  rarity: 'COMMON' | 'UNCOMMON' | 'RARE' | 'EPIC' | 'LEGENDARY'
  condition: AchievementCondition
  reward: AchievementReward
  hidden?: boolean // 是否隐藏成就
  category?: 'BATTLE' | 'PROGRESS' | 'COLLECTION' | 'MILESTONE' // 成就分类
}

/**
 * 成就系统类
 */
export class AchievementSystem {
  private achievements: Map<string, AchievementConfig>
  private achievementProgress: Map<string, number>
  private unlockedAchievements: Set<string>
  private completionTimes: Map<string, number>
  private isInitialized: boolean = false

  constructor() {
    this.achievements = new Map()
    this.achievementProgress = new Map()
    this.unlockedAchievements = new Set()
    this.completionTimes = new Map()
    // 不在构造函数中初始化，延迟到DataManager初始化后
  }

  /**
   * 初始化成就系统（需要在DataManager初始化后调用）
   */
  public initializeSystem(): void {
    if (this.isInitialized) {
      logger.log('[AchievementSystem] Already initialized, skipping')
      return
    }

    this.initialize()
  }

  /**
   * 初始化成就系统
   */
  private initialize(): void {
    logger.log('[AchievementSystem] Initializing...')

    // 加载成就配置
    this.loadAchievementConfigs()

    // 加载已保存的成就数据
    this.loadAchievementData()

    this.isInitialized = true
    logger.log('[AchievementSystem] Initialized successfully')
  }

  /**
   * 加载成就配置
   */
  private loadAchievementConfigs(): void {
    // 定义所有成就配置
    const achievementConfigs: AchievementConfig[] = [
      // === 战斗成就 ===
      {
        id: 'first_battle',
        name: '初出茅庐',
        description: '完成第1场战斗',
        icon: 'achievement_first_battle',
        rarity: 'COMMON',
        category: 'BATTLE',
        condition: {
          type: 'TOTAL_BATTLES',
          target: 1,
          operator: '>=',
        },
        reward: {
          type: 'GOLD',
          amount: 50,
          description: '获得50金币',
        },
      },
      {
        id: 'battle_master',
        name: '战斗大师',
        description: '完成100场战斗',
        icon: 'achievement_battle_master',
        rarity: 'EPIC',
        category: 'BATTLE',
        condition: {
          type: 'TOTAL_BATTLES',
          target: 100,
          operator: '>=',
        },
        reward: {
          type: 'GEMS',
          amount: 50,
          description: '获得50宝石',
        },
      },
      {
        id: 'first_victory',
        name: '首战告捷',
        description: '获得第1次胜利',
        icon: 'achievement_first_victory',
        rarity: 'COMMON',
        category: 'BATTLE',
        condition: {
          type: 'TOTAL_WINS',
          target: 1,
          operator: '>=',
        },
        reward: {
          type: 'GOLD',
          amount: 100,
          description: '获得100金币',
        },
      },
      {
        id: 'veteran_warrior',
        name: '资深战士',
        description: '获得50次胜利',
        icon: 'achievement_veteran_warrior',
        rarity: 'RARE',
        category: 'BATTLE',
        condition: {
          type: 'TOTAL_WINS',
          target: 50,
          operator: '>=',
        },
        reward: {
          type: 'GEMS',
          amount: 30,
          description: '获得30宝石',
        },
      },
      {
        id: 'winning_streak_5',
        name: '连胜五场',
        description: '连续获得5次胜利',
        icon: 'achievement_streak_5',
        rarity: 'UNCOMMON',
        category: 'BATTLE',
        condition: {
          type: 'STREAK_WINS',
          target: 5,
          operator: '>=',
        },
        reward: {
          type: 'GOLD',
          amount: 200,
          description: '获得200金币',
        },
      },
      {
        id: 'winning_streak_10',
        name: '连胜十场',
        description: '连续获得10次胜利',
        icon: 'achievement_streak_10',
        rarity: 'RARE',
        category: 'BATTLE',
        condition: {
          type: 'STREAK_WINS',
          target: 10,
          operator: '>=',
        },
        reward: {
          type: 'GEMS',
          amount: 20,
          description: '获得20宝石',
        },
      },
      {
        id: 'critical_hitter',
        name: '暴击专家',
        description: '累计造成100次暴击',
        icon: 'achievement_critical',
        rarity: 'UNCOMMON',
        category: 'BATTLE',
        condition: {
          type: 'CRITICAL_HIT',
          target: 100,
          operator: '>=',
        },
        reward: {
          type: 'GOLD',
          amount: 300,
          description: '获得300金币',
        },
      },
      {
        id: 'damage_dealer',
        name: '伤害输出者',
        description: '累计造成100,000点伤害',
        icon: 'achievement_damage',
        rarity: 'RARE',
        category: 'BATTLE',
        condition: {
          type: 'DAMAGE_DEALT',
          target: 100000,
          operator: '>=',
        },
        reward: {
          type: 'GEMS',
          amount: 25,
          description: '获得25宝石',
        },
      },

      // === 进度成就 ===
      {
        id: 'level_5',
        name: '初露锋芒',
        description: '达到等级5',
        icon: 'achievement_level_5',
        rarity: 'COMMON',
        category: 'PROGRESS',
        condition: {
          type: 'LEVEL_REACHED',
          target: 5,
          operator: '>=',
        },
        reward: {
          type: 'GOLD',
          amount: 100,
          description: '获得100金币',
        },
      },
      {
        id: 'level_10',
        name: '小有名气',
        description: '达到等级10',
        icon: 'achievement_level_10',
        rarity: 'UNCOMMON',
        category: 'PROGRESS',
        condition: {
          type: 'LEVEL_REACHED',
          target: 10,
          operator: '>=',
        },
        reward: {
          type: 'GEMS',
          amount: 10,
          description: '获得10宝石',
        },
      },
      {
        id: 'level_20',
        name: '声名远扬',
        description: '达到等级20',
        icon: 'achievement_level_20',
        rarity: 'RARE',
        category: 'PROGRESS',
        condition: {
          type: 'LEVEL_REACHED',
          target: 20,
          operator: '>=',
        },
        reward: {
          type: 'GEMS',
          amount: 30,
          description: '获得30宝石',
        },
      },
      {
        id: 'level_50',
        name: '传奇英雄',
        description: '达到等级50',
        icon: 'achievement_level_50',
        rarity: 'LEGENDARY',
        category: 'PROGRESS',
        condition: {
          type: 'LEVEL_REACHED',
          target: 50,
          operator: '>=',
        },
        reward: {
          type: 'GEMS',
          amount: 100,
          description: '获得100宝石',
        },
      },
      {
        id: 'chapter_1_complete',
        name: '第一章征服者',
        description: '完成第一章所有关卡',
        icon: 'achievement_chapter_1',
        rarity: 'UNCOMMON',
        category: 'PROGRESS',
        condition: {
          type: 'CHAPTER_COMPLETED',
          target: '1',
          operator: '==',
        },
        reward: {
          type: 'GEMS',
          amount: 20,
          description: '获得20宝石',
        },
      },
      {
        id: 'chapter_5_complete',
        name: '第五章征服者',
        description: '完成第五章所有关卡',
        icon: 'achievement_chapter_5',
        rarity: 'EPIC',
        category: 'PROGRESS',
        condition: {
          type: 'CHAPTER_COMPLETED',
          target: '5',
          operator: '==',
        },
        reward: {
          type: 'GEMS',
          amount: 100,
          description: '获得100宝石',
        },
      },

      // === 经济成就 ===
      {
        id: 'gold_collector',
        name: '金币收藏家',
        description: '累计获得10,000金币',
        icon: 'achievement_gold_collector',
        rarity: 'UNCOMMON',
        category: 'MILESTONE',
        condition: {
          type: 'TOTAL_GOLD_EARNED',
          target: 10000,
          operator: '>=',
        },
        reward: {
          type: 'GEMS',
          amount: 15,
          description: '获得15宝石',
        },
      },
      {
        id: 'gold_magnate',
        name: '金币大亨',
        description: '累计获得100,000金币',
        icon: 'achievement_gold_magnate',
        rarity: 'LEGENDARY',
        category: 'MILESTONE',
        condition: {
          type: 'TOTAL_GOLD_EARNED',
          target: 100000,
          operator: '>=',
        },
        reward: {
          type: 'GEMS',
          amount: 100,
          description: '获得100宝石',
        },
      },
      {
        id: 'gem_collector',
        name: '宝石收藏家',
        description: '累计获得500宝石',
        icon: 'achievement_gem_collector',
        rarity: 'RARE',
        category: 'MILESTONE',
        condition: {
          type: 'TOTAL_GEMS_EARNED',
          target: 500,
          operator: '>=',
        },
        reward: {
          type: 'GOLD',
          amount: 5000,
          description: '获得5000金币',
        },
      },

      // === 收集成就 ===
      {
        id: 'max_hp_200',
        name: '生命强化',
        description: '最大生命值达到200',
        icon: 'achievement_hp_200',
        rarity: 'COMMON',
        category: 'COLLECTION',
        condition: {
          type: 'MAX_HP_REACHED',
          target: 200,
          operator: '>=',
        },
        reward: {
          type: 'GOLD',
          amount: 150,
          description: '获得150金币',
        },
      },
      {
        id: 'max_dice_4',
        name: '骰子大师',
        description: '最大骰子数量达到4',
        icon: 'achievement_dice_4',
        rarity: 'UNCOMMON',
        category: 'COLLECTION',
        condition: {
          type: 'MAX_DICE_COUNT',
          target: 4,
          operator: '>=',
        },
        reward: {
          type: 'GEMS',
          amount: 10,
          description: '获得10宝石',
        },
      },
      {
        id: 'max_dice_5',
        name: '骰子宗师',
        description: '最大骰子数量达到5',
        icon: 'achievement_dice_5',
        rarity: 'RARE',
        category: 'COLLECTION',
        condition: {
          type: 'MAX_DICE_COUNT',
          target: 5,
          operator: '>=',
        },
        reward: {
          type: 'GEMS',
          amount: 30,
          description: '获得30宝石',
        },
      },
    ]

    // 注册所有成就
    achievementConfigs.forEach((config) => {
      this.achievements.set(config.id, config)
    })

    logger.log(`[AchievementSystem] Loaded ${achievementConfigs.length} achievements`)
  }

  /**
   * 加载已保存的成就数据
   */
  private loadAchievementData(): void {
    try {
      const achievementData = dataManager.getAchievementData()

      // 加载已解锁的成就
      achievementData.unlockedAchievements.forEach((id) => {
        this.unlockedAchievements.add(id)
      })

      // 加载成就进度
      Object.entries(achievementData.progress).forEach(([id, progress]) => {
        this.achievementProgress.set(id, progress)
      })

      // 加载完成时间
      Object.entries(achievementData.completionTimes).forEach(([id, time]) => {
        this.completionTimes.set(id, time)
      })

      logger.log(
        `[AchievementSystem] Loaded ${this.unlockedAchievements.size} unlocked achievements`
      )
    } catch (error) {
      logger.error('[AchievementSystem] Failed to load achievement data:', error)
    }
  }

  /**
   * 保存成就数据
   */
  private saveAchievementData(): void {
    try {
      const achievementData = {
        unlockedAchievements: Array.from(this.unlockedAchievements),
        progress: Object.fromEntries(this.achievementProgress),
        completionTimes: Object.fromEntries(this.completionTimes),
      }

      dataManager.updateAchievementData(achievementData)
    } catch (error) {
      logger.error('[AchievementSystem] Failed to save achievement data:', error)
    }
  }

  /**
   * 检查成就条件
   */
  private checkCondition(condition: AchievementCondition, currentValue: number): boolean {
    const target = typeof condition.target === 'number' ? condition.target : 0
    const operator = condition.operator || '>='

    switch (operator) {
      case '==':
        return currentValue === target
      case '>':
        return currentValue > target
      case '>=':
        return currentValue >= target
      case '<':
        return currentValue < target
      case '<=':
        return currentValue <= target
      default:
        return currentValue >= target
    }
  }

  /**
   * 检查并更新成就进度
   */
  public updateProgress(
    conditionType: AchievementConditionType,
    value: number,
    extraData?: any
  ): string[] {
    const newlyUnlocked: string[] = []

    // 遍历所有成就
    for (const [achievementId, config] of this.achievements) {
      // 跳过已解锁的成就
      if (this.unlockedAchievements.has(achievementId)) {
        continue
      }

      // 检查条件类型是否匹配
      if (config.condition.type !== conditionType) {
        continue
      }

      // 检查额外数据是否匹配（如关卡ID、章节ID等）
      if (extraData && config.condition.extraData) {
        if (typeof config.condition.extraData === 'string') {
          if (extraData !== config.condition.extraData) {
            continue
          }
        } else if (Array.isArray(config.condition.extraData)) {
          if (!config.condition.extraData.includes(extraData)) {
            continue
          }
        }
      }

      // 获取当前进度
      const currentProgress = this.achievementProgress.get(achievementId) || 0

      // 更新进度
      const newProgress = currentProgress + value
      this.achievementProgress.set(achievementId, newProgress)

      // 检查是否达成条件
      const target = typeof config.condition.target === 'number' ? config.condition.target : 0
      if (this.checkCondition(config.condition, newProgress)) {
        // 解锁成就
        this.unlockAchievement(achievementId)
        newlyUnlocked.push(achievementId)
      }
    }

    // 保存数据
    if (newlyUnlocked.length > 0) {
      this.saveAchievementData()
    }

    return newlyUnlocked
  }

  /**
   * 解锁成就
   */
  private unlockAchievement(achievementId: string): void {
    const config = this.achievements.get(achievementId)
    if (!config) {
      logger.warn(`[AchievementSystem] Achievement not found: ${achievementId}`)
      return
    }

    if (this.unlockedAchievements.has(achievementId)) {
      logger.warn(`[AchievementSystem] Achievement already unlocked: ${achievementId}`)
      return
    }

    // 标记为已解锁
    this.unlockedAchievements.add(achievementId)

    // 记录完成时间
    this.completionTimes.set(achievementId, Date.now())

    // 记录日志
    logger.log(`[AchievementSystem] Achievement unlocked: ${config.name} (${achievementId})`)

    // 发放奖励
    this.grantReward(config)
  }

  /**
   * 发放成就奖励
   */
  private grantReward(config: AchievementConfig): void {
    const reward = config.reward

    switch (reward.type) {
      case 'GOLD':
        dataManager.addGold(reward.amount)
        logger.log(`[AchievementSystem] Granted ${reward.amount} gold for ${config.name}`)
        break

      case 'GEMS':
        dataManager.addGems(reward.amount)
        logger.log(`[AchievementSystem] Granted ${reward.amount} gems for ${config.name}`)
        break

      case 'EXP':
        dataManager.addExp(reward.amount)
        logger.log(`[AchievementSystem] Granted ${reward.amount} exp for ${config.name}`)
        break

      case 'TALENT_POINTS':
        const talentData = dataManager.getTalentData()
        talentData.talentPoints += reward.amount
        dataManager.updateTalentData(talentData)
        logger.log(`[AchievementSystem] Granted ${reward.amount} talent points for ${config.name}`)
        break

      case 'CUSTOM':
        logger.log(`[AchievementSystem] Custom reward for ${config.name}: ${reward.description}`)
        break

      default:
        logger.warn(`[AchievementSystem] Unknown reward type: ${reward.type}`)
    }
  }

  /**
   * 获取成就配置
   */
  public getAchievementConfig(achievementId: string): AchievementConfig | undefined {
    return this.achievements.get(achievementId)
  }

  /**
   * 获取所有成就配置
   */
  public getAllAchievements(): AchievementConfig[] {
    return Array.from(this.achievements.values())
  }

  /**
   * 获取指定分类的成就
   */
  public getAchievementsByCategory(
    category: 'BATTLE' | 'PROGRESS' | 'COLLECTION' | 'MILESTONE'
  ): AchievementConfig[] {
    return Array.from(this.achievements.values()).filter(
      (config) => config.category === category
    )
  }

  /**
   * 检查成就是否已解锁
   */
  public isUnlocked(achievementId: string): boolean {
    return this.unlockedAchievements.has(achievementId)
  }

  /**
   * 获取已解锁的成就列表
   */
  public getUnlockedAchievements(): string[] {
    return Array.from(this.unlockedAchievements)
  }

  /**
   * 获取未解锁的成就列表
   */
  public getLockedAchievements(): string[] {
    return Array.from(this.achievements.keys()).filter((id) => !this.unlockedAchievements.has(id))
  }

  /**
   * 获取成就进度
   */
  public getProgress(achievementId: string): number {
    return this.achievementProgress.get(achievementId) || 0
  }

  /**
   * 获取成就完成时间
   */
  public getCompletionTime(achievementId: string): number | undefined {
    return this.completionTimes.get(achievementId)
  }

  /**
   * 获取成就进度百分比
   */
  public getProgressPercentage(achievementId: string): number {
    const config = this.achievements.get(achievementId)
    if (!config) {
      return 0
    }

    const target = typeof config.condition.target === 'number' ? config.condition.target : 1
    const current = this.getProgress(achievementId)

    return Math.min(100, Math.floor((current / target) * 100))
  }

  /**
   * 获取成就统计信息
   */
  public getStatistics(): {
    total: number
    unlocked: number
    locked: number
    completionRate: number
  } {
    const total = this.achievements.size
    const unlocked = this.unlockedAchievements.size
    const locked = total - unlocked
    const completionRate = total > 0 ? Math.floor((unlocked / total) * 100) : 0

    return {
      total,
      unlocked,
      locked,
      completionRate,
    }
  }

  /**
   * 检查所有成就条件（用于调试或手动触发）
   */
  public checkAllAchievements(): string[] {
    const newlyUnlocked: string[] = []

    // 获取当前玩家数据
    const playerData = dataManager.getPlayerData()
    const progressData = dataManager.getProgressData()

    // 遍历所有成就
    for (const [achievementId, config] of this.achievements) {
      // 跳过已解锁的成就
      if (this.unlockedAchievements.has(achievementId)) {
        continue
      }

      let currentValue = 0

      // 根据条件类型获取当前值
      switch (config.condition.type) {
        case 'LEVEL_REACHED':
          currentValue = playerData.level
          break
        case 'TOTAL_BATTLES':
          currentValue = progressData.totalBattles
          break
        case 'TOTAL_WINS':
          currentValue = progressData.wins
          break
        case 'MAX_HP_REACHED':
          currentValue = playerData.maxHp
          break
        case 'MAX_DICE_COUNT':
          currentValue = playerData.maxDiceCount
          break
        default:
          // 其他类型需要从进度中获取
          currentValue = this.achievementProgress.get(achievementId) || 0
          break
      }

      // 更新进度
      this.achievementProgress.set(achievementId, currentValue)

      // 检查是否达成条件
      if (this.checkCondition(config.condition, currentValue)) {
        // 解锁成就
        this.unlockAchievement(achievementId)
        newlyUnlocked.push(achievementId)
      }
    }

    // 保存数据
    if (newlyUnlocked.length > 0) {
      this.saveAchievementData()
    }

    return newlyUnlocked
  }

  /**
   * 重置成就数据（用于调试）
   */
  public resetAchievements(): void {
    logger.warn('[AchievementSystem] Resetting all achievements')

    this.unlockedAchievements.clear()
    this.achievementProgress.clear()
    this.completionTimes.clear()

    this.saveAchievementData()
  }

  /**
   * 调试：打印成就系统状态
   */
  public debugPrint(): void {
    logger.log('=== Achievement System Debug ===')
    logger.log(`Total achievements: ${this.achievements.size}`)
    logger.log(`Unlocked: ${this.unlockedAchievements.size}`)
    logger.log(`Locked: ${this.achievements.size - this.unlockedAchievements.size}`)

    const stats = this.getStatistics()
    logger.log(`Completion rate: ${stats.completionRate}%`)

    logger.log('\nUnlocked achievements:')
    this.unlockedAchievements.forEach((id) => {
      const config = this.achievements.get(id)
      const completionTime = this.completionTimes.get(id)
      const date = completionTime ? new Date(completionTime).toLocaleString() : 'Unknown'
      logger.log(`  - ${config?.name} (${id}) - ${date}`)
    })

    logger.log('\nAchievement progress:')
    this.achievementProgress.forEach((progress, id) => {
      const config = this.achievements.get(id)
      const target = typeof config?.condition.target === 'number' ? config.condition.target : 0
      const percentage = target > 0 ? Math.floor((progress / target) * 100) : 0
      logger.log(`  - ${config?.name} (${id}): ${progress}/${target} (${percentage}%)`)
    })

    logger.log('===============================')
  }
}

// 导出单例实例
export const achievementSystem = new AchievementSystem()

// 默认导出AchievementSystem类
export default AchievementSystem

/**
 * 成就配置文件
 * 定义游戏中的所有成就及其条件、奖励
 */

import { logger } from '../utils/Logger'

/**
 * 成就类型枚举
 */
export enum AchievementType {
  /** 战斗相关成就 */
  BATTLE = 'BATTLE',
  /** 收集相关成就 */
  COLLECTION = 'COLLECTION',
  /** 通关相关成就 */
  PROGRESSION = 'PROGRESSION',
  /** 综合成就 */
  ACHIEVEMENT = 'ACHIEVEMENT',
}

/**
 * 成就稀有度枚举
 */
export enum AchievementRarity {
  /** 普通 */
  COMMON = 'COMMON',
  /** 稀有 */
  RARE = 'RARE',
  /** 史诗 */
  EPIC = 'EPIC',
  /** 传说 */
  LEGENDARY = 'LEGENDARY',
}

/**
 * 奖励类型枚举
 */
export enum RewardType {
  /** 金币 */
  GOLD = 'GOLD',
  /** 宝石 */
  GEMS = 'GEMS',
  /** 天赋点 */
  TALENT_POINTS = 'TALENT_POINTS',
  /** 骰子皮肤 */
  DICE_SKIN = 'DICE_SKIN',
  /** 特殊材质 */
  MATERIAL = 'MATERIAL',
}

/**
 * 成就条件接口
 */
export interface AchievementCondition {
  /** 条件类型 */
  type: string
  /** 目标值 */
  target: number
  /** 当前值（运行时更新） */
  current?: number
  /** 额外参数 */
  params?: Record<string, any>
}

/**
 * 成就奖励接口
 */
export interface AchievementReward {
  /** 奖励类型 */
  type: RewardType
  /** 奖励值 */
  value: number
  /** 奖励描述 */
  description: string
}

/**
 * 成就配置接口
 */
export interface AchievementConfig {
  /** 成就ID */
  id: string
  /** 成就名称 */
  name: string
  /** 成就描述 */
  description: string
  /** 成就类型 */
  type: AchievementType
  /** 成就稀有度 */
  rarity: AchievementRarity
  /** 成就条件 */
  condition: AchievementCondition
  /** 成就奖励 */
  reward: AchievementReward
  /** 图标资源键 */
  icon: string
  /** 是否隐藏成就 */
  isHidden: boolean
  /** 前置成就ID */
  prerequisite?: string
}

/**
 * 成就配置列表
 */
export const ACHIEVEMENT_CONFIGS: AchievementConfig[] = [
  // ========== 战斗成就 ==========
  {
    id: 'battle_first_win',
    name: '初战告捷',
    description: '获得第一次战斗胜利',
    type: AchievementType.BATTLE,
    rarity: AchievementRarity.COMMON,
    condition: {
      type: 'TOTAL_WINS',
      target: 1,
    },
    reward: {
      type: RewardType.GOLD,
      value: 100,
      description: '100金币',
    },
    icon: 'achievement_first_win',
    isHidden: false,
  },
  {
    id: 'battle_win_10',
    name: '战斗新手',
    description: '累计获得10次战斗胜利',
    type: AchievementType.BATTLE,
    rarity: AchievementRarity.COMMON,
    condition: {
      type: 'TOTAL_WINS',
      target: 10,
    },
    reward: {
      type: RewardType.GOLD,
      value: 300,
      description: '300金币',
    },
    icon: 'achievement_win_10',
    isHidden: false,
  },
  {
    id: 'battle_win_50',
    name: '战斗专家',
    description: '累计获得50次战斗胜利',
    type: AchievementType.BATTLE,
    rarity: AchievementRarity.RARE,
    condition: {
      type: 'TOTAL_WINS',
      target: 50,
    },
    reward: {
      type: RewardType.GEMS,
      value: 50,
      description: '50宝石',
    },
    icon: 'achievement_win_50',
    isHidden: false,
    prerequisite: 'battle_win_10',
  },
  {
    id: 'battle_no_damage',
    name: '完美战斗',
    description: '在不受到任何伤害的情况下完成一场战斗',
    type: AchievementType.BATTLE,
    rarity: AchievementRarity.EPIC,
    condition: {
      type: 'NO_DAMAGE_WIN',
      target: 1,
    },
    reward: {
      type: RewardType.GEMS,
      value: 100,
      description: '100宝石',
    },
    icon: 'achievement_no_damage',
    isHidden: false,
  },
  {
    id: 'battle_critical_100',
    name: '暴击大师',
    description: '单次战斗中造成100次暴击',
    type: AchievementType.BATTLE,
    rarity: AchievementRarity.LEGENDARY,
    condition: {
      type: 'CRITICAL_IN_BATTLE',
      target: 100,
    },
    reward: {
      type: RewardType.DICE_SKIN,
      value: 1,
      description: '特殊骰子皮肤：暴击大师',
    },
    icon: 'achievement_critical_100',
    isHidden: false,
  },

  // ========== 收集成就 ==========
  {
    id: 'collection_gold_1000',
    name: '小有积蓄',
    description: '累计获得1000金币',
    type: AchievementType.COLLECTION,
    rarity: AchievementRarity.COMMON,
    condition: {
      type: 'TOTAL_GOLD',
      target: 1000,
    },
    reward: {
      type: RewardType.GOLD,
      value: 200,
      description: '200金币',
    },
    icon: 'achievement_gold_1000',
    isHidden: false,
  },
  {
    id: 'collection_material_5',
    name: '材质收集家',
    description: '解锁5种不同的材质',
    type: AchievementType.COLLECTION,
    rarity: AchievementRarity.RARE,
    condition: {
      type: 'UNLOCKED_MATERIALS',
      target: 5,
    },
    reward: {
      type: RewardType.MATERIAL,
      value: 1,
      description: '特殊材质：星辰',
    },
    icon: 'achievement_material_5',
    isHidden: false,
  },
  {
    id: 'collection_enchant_10',
    name: '附魔大师',
    description: '解锁10种不同的附魔',
    type: AchievementType.COLLECTION,
    rarity: AchievementRarity.EPIC,
    condition: {
      type: 'UNLOCKED_ENCHANTS',
      target: 10,
    },
    reward: {
      type: RewardType.TALENT_POINTS,
      value: 3,
      description: '3天赋点',
    },
    icon: 'achievement_enchant_10',
    isHidden: false,
  },

  // ========== 通关成就 ==========
  {
    id: 'progression_chapter_1',
    name: '第一章征服者',
    description: '完成第一章所有关卡',
    type: AchievementType.PROGRESSION,
    rarity: AchievementRarity.COMMON,
    condition: {
      type: 'CHAPTER_COMPLETE',
      target: 1,
      params: { chapter: 1 },
    },
    reward: {
      type: RewardType.GOLD,
      value: 500,
      description: '500金币',
    },
    icon: 'achievement_chapter_1',
    isHidden: false,
  },
  {
    id: 'progression_chapter_3',
    name: '第三章征服者',
    description: '完成第三章所有关卡',
    type: AchievementType.PROGRESSION,
    rarity: AchievementRarity.RARE,
    condition: {
      type: 'CHAPTER_COMPLETE',
      target: 3,
      params: { chapter: 3 },
    },
    reward: {
      type: RewardType.GEMS,
      value: 200,
      description: '200宝石',
    },
    icon: 'achievement_chapter_3',
    isHidden: false,
    prerequisite: 'progression_chapter_1',
  },
  {
    id: 'progression_level_50',
    name: '等级达人',
    description: '角色达到50级',
    type: AchievementType.PROGRESSION,
    rarity: AchievementRarity.EPIC,
    condition: {
      type: 'PLAYER_LEVEL',
      target: 50,
    },
    reward: {
      type: RewardType.TALENT_POINTS,
      value: 5,
      description: '5天赋点',
    },
    icon: 'achievement_level_50',
    isHidden: false,
  },

  // ========== 综合成就 ==========
  {
    id: 'achievement_all_battle',
    name: '战斗全能',
    description: '完成所有战斗类成就',
    type: AchievementType.ACHIEVEMENT,
    rarity: AchievementRarity.LEGENDARY,
    condition: {
      type: 'COMPLETE_ACHIEVEMENT_TYPE',
      target: 1,
      params: { achievementType: AchievementType.BATTLE },
    },
    reward: {
      type: RewardType.DICE_SKIN,
      value: 1,
      description: '传说骰子皮肤：战神',
    },
    icon: 'achievement_all_battle',
    isHidden: false,
  },
  {
    id: 'achievement_all_common',
    name: '普通成就大师',
    description: '完成所有普通稀有度的成就',
    type: AchievementType.ACHIEVEMENT,
    rarity: AchievementRarity.EPIC,
    condition: {
      type: 'COMPLETE_RARITY',
      target: 1,
      params: { rarity: AchievementRarity.COMMON },
    },
    reward: {
      type: RewardType.GEMS,
      value: 300,
      description: '300宝石',
    },
    icon: 'achievement_all_common',
    isHidden: false,
  },
]

/**
 * 根据成就ID获取成就配置
 */
export function getAchievementConfig(id: string): AchievementConfig | undefined {
  return ACHIEVEMENT_CONFIGS.find((config) => config.id === id)
}

/**
 * 根据成就类型获取成就列表
 */
export function getAchievementsByType(type: AchievementType): AchievementConfig[] {
  return ACHIEVEMENT_CONFIGS.filter((config) => config.type === type)
}

/**
 * 根据稀有度获取成就列表
 */
export function getAchievementsByRarity(rarity: AchievementRarity): AchievementConfig[] {
  return ACHIEVEMENT_CONFIGS.filter((config) => config.rarity === rarity)
}

/**
 * 获取可见成就列表（排除隐藏成就）
 */
export function getVisibleAchievements(): AchievementConfig[] {
  return ACHIEVEMENT_CONFIGS.filter((config) => !config.isHidden)
}

/**
 * 检查成就的前置条件是否满足
 */
export function checkPrerequisite(achievementId: string, completedAchievements: string[]): boolean {
  const config = getAchievementConfig(achievementId)
  if (!config || !config.prerequisite) {
    return true
  }
  return completedAchievements.includes(config.prerequisite)
}

/**
 * 成就配置初始化
 */
export function initAchievementConfig(): void {
  logger.log('成就配置初始化完成')
  logger.log(`- 成就总数: ${ACHIEVEMENT_CONFIGS.length}`)
  logger.log(`- 战斗成就: ${getAchievementsByType(AchievementType.BATTLE).length}`)
  logger.log(`- 收集成就: ${getAchievementsByType(AchievementType.COLLECTION).length}`)
  logger.log(`- 通关成就: ${getAchievementsByType(AchievementType.PROGRESSION).length}`)
  logger.log(`- 综合成就: ${getAchievementsByType(AchievementType.ACHIEVEMENT).length}`)
  logger.log(`- 普通成就: ${getAchievementsByRarity(AchievementRarity.COMMON).length}`)
  logger.log(`- 稀有成就: ${getAchievementsByRarity(AchievementRarity.RARE).length}`)
  logger.log(`- 史诗成就: ${getAchievementsByRarity(AchievementRarity.EPIC).length}`)
  logger.log(`- 传说成就: ${getAchievementsByRarity(AchievementRarity.LEGENDARY).length}`)
}

// 自动初始化成就配置
initAchievementConfig()

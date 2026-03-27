/**
 * 数据默认值配置
 * 定义所有数据的默认值，用于初始化和加载失败时回退
 */
import {
  PlayerData,
  ProgressData,
  SettingsData,
  TalentData,
  MaterialData,
  EnchantData,
  TutorialData,
  AchievementData,
} from '../types/DataTypes'

/**
 * 玩家数据默认值
 */
export const DEFAULT_PLAYER_DATA: PlayerData = {
  // 基础属性
  hp: 100,
  maxHp: 100,
  shield: 0,
  maxShield: 50,
  def: 0,

  // 骰子相关
  maxDiceCount: 3,
  rerollCount: 3,
  maxRerollCount: 3,

  // 经济系统
  gold: 0,
  gems: 0,

  // 等级系统
  level: 1,
  exp: 0,
  expToNext: 50,

  // 战斗属性
  critRate: 0.05,
  critMultiplier: 1.5,
}

/**
 * 进度数据默认值
 */
export const DEFAULT_PROGRESS_DATA: ProgressData = {
  // 已通关关卡列表
  completedLevels: [],

  // 当前章节
  currentChapter: 1,

  // 当前关卡
  currentLevel: 1,

  // 最高解锁关卡
  maxUnlockedChapter: 1,
  maxUnlockedLevel: 5, // 默认解锁前5关

  // 首次通关标记
  firstClears: {},

  // 战斗统计
  totalBattles: 0,
  wins: 0,
  losses: 0,
}

/**
 * 设置数据默认值
 */
export const DEFAULT_SETTINGS_DATA: SettingsData = {
  // 音频设置
  bgmVolume: 0.5,
  sfxVolume: 0.7,

  // 游戏设置
  timerEnabled: true,
  speed2xEnabled: false,

  // 语言设置
  language: 'zh_CN',

  // UI设置
  showDamageNumbers: true,
  showBattleLog: false,
}

/**
 * 天赋数据默认值
 */
export const DEFAULT_TALENT_DATA: TalentData = {
  // 已解锁的天赋ID列表
  unlockedTalents: [],

  // 天赋点数
  talentPoints: 0,

  // 各条线的最高解锁层数
  fateMaxLayer: 0,
  battleMaxLayer: 0,
  materialMaxLayer: 0,
}

/**
 * 材质数据默认值
 */
export const DEFAULT_MATERIAL_DATA: MaterialData = {
  // 已解锁的材质类型（默认解锁铁质）
  unlockedMaterials: ['iron'],

  // 当前装备的材质
  equippedMaterial: 'iron',
}

/**
 * 附魔数据默认值
 */
export const DEFAULT_ENCHANT_DATA: EnchantData = {
  // 已解锁的附魔ID列表
  unlockedEnchants: [],

  // 骰子附魔配置
  diceEnchants: {},
}

/**
 * 引导数据默认值
 */
export const DEFAULT_TUTORIAL_DATA: TutorialData = {
  // 已完成的引导步骤
  completedTutorials: [],

  // 当前引导状态
  currentTutorial: null,

  // 是否跳过引导
  skipTutorial: false,
}

/**
 * 成就数据默认值
 */
export const DEFAULT_ACHIEVEMENT_DATA: AchievementData = {
  // 已解锁的成就ID列表
  unlockedAchievements: [],

  // 成就进度
  progress: {},

  // 成就完成时间
  completionTimes: {},
}

/**
 * 深度克隆对象
 */
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') {
    return obj
  }

  if (obj instanceof Date) {
    return new Date(obj.getTime()) as any
  }

  if (obj instanceof Array) {
    const copy: any = []
    for (let i = 0; i < obj.length; i++) {
      copy[i] = deepClone(obj[i])
    }
    return copy
  }

  if (obj instanceof Object) {
    const copy: any = {}
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        copy[key] = deepClone(obj[key])
      }
    }
    return copy
  }

  throw new Error('Unable to clone object')
}

/**
 * 合并默认值和用户数据
 * 确保数据完整性，添加缺失的字段
 */
export function mergeWithDefaults<T>(userData: Partial<T>, defaults: T): T {
  const result = deepClone(defaults)

  for (const key in userData) {
    if (userData.hasOwnProperty(key)) {
      const userValue = userData[key]
      const defaultValue = (result as any)[key]

      if (userValue !== undefined && userValue !== null) {
        // 如果是对象，递归合并
        if (typeof userValue === 'object' && typeof defaultValue === 'object' && !Array.isArray(userValue)) {
          (result as any)[key] = mergeWithDefaults(userValue, defaultValue)
        } else {
          (result as any)[key] = userValue
        }
      }
    }
  }

  return result
}

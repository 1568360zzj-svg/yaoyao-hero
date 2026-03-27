/**
 * 数据类型定义
 * 定义所有游戏数据的结构接口
 */

/**
 * 玩家数据接口
 */
export interface PlayerData {
  // 基础属性
  hp: number
  maxHp: number
  shield: number
  maxShield: number
  def: number

  // 骰子相关
  maxDiceCount: number
  rerollCount: number
  maxRerollCount: number

  // 经济系统
  gold: number
  gems: number

  // 等级系统
  level: number
  exp: number
  expToNext: number

  // 战斗属性
  critRate: number
  critMultiplier: number
}

/**
 * 进度数据接口
 */
export interface ProgressData {
  // 已通关关卡列表 (格式: "1-1", "1-2", ...)
  completedLevels: string[]

  // 当前章节
  currentChapter: number

  // 当前关卡
  currentLevel: number

  // 最高解锁关卡
  maxUnlockedChapter: number
  maxUnlockedLevel: number

  // 首次通关标记
  firstClears: {
    [key: string]: boolean
  }

  // 战斗统计
  totalBattles: number
  wins: number
  losses: number
}

/**
 * 设置数据接口
 */
export interface SettingsData {
  // 音频设置
  bgmVolume: number
  sfxVolume: number

  // 游戏设置
  timerEnabled: boolean
  speed2xEnabled: boolean

  // 语言设置
  language: 'zh_CN' | 'en_US' | 'ja_JP'

  // UI设置
  showDamageNumbers: boolean
  showBattleLog: boolean
}

/**
 * 天赋数据接口
 */
export interface TalentData {
  // 已解锁的天赋ID列表
  unlockedTalents: string[]

  // 天赋点数
  talentPoints: number

  // 各条线的最高解锁层数
  fateMaxLayer: number
  battleMaxLayer: number
  materialMaxLayer: number
}

/**
 * 材质数据接口
 */
export interface MaterialData {
  // 已解锁的材质类型
  unlockedMaterials: string[]

  // 当前装备的材质
  equippedMaterial: string | null
}

/**
 * 附魔数据接口
 */
export interface EnchantData {
  // 已解锁的附魔ID列表
  unlockedEnchants: string[]

  // 骰子附魔配置
  diceEnchants: {
    [diceIndex: number]: string[]
  }
}

/**
 * 引导数据接口
 */
export interface TutorialData {
  // 已完成的引导步骤
  completedTutorials: string[]

  // 当前引导状态
  currentTutorial: string | null

  // 是否跳过引导
  skipTutorial: boolean
}

/**
 * 成就数据接口
 */
export interface AchievementData {
  // 已解锁的成就ID列表
  unlockedAchievements: string[]

  // 成就进度（key: 成就ID, value: 进度值）
  progress: {
    [achievementId: string]: number
  }

  // 成就完成时间（key: 成就ID, value: 完成时间戳）
  completionTimes: {
    [achievementId: string]: number
  }
}

/**
 * 游戏数据总接口
 */
export interface GameData {
  version: string
  player: PlayerData
  progress: ProgressData
  settings: SettingsData
  talent: TalentData
  material: MaterialData
  enchant: EnchantData
  tutorial: TutorialData
  achievement: AchievementData
  lastSaveTime: number
}

/**
 * 数据版本信息
 */
export const DATA_VERSION = '1.0.0'

/**
 * 数据存储键名常量
 */
export const STORAGE_KEYS = {
  GAME_DATA: 'yaoyaoHero_gameData',
  SETTINGS: 'yaoyaoHero_settings',
  TEMP_DATA: 'yaoyaoHero_tempData',
} as const

/**
 * 战斗状态接口
 */
export interface BattleState {
  // 战斗阶段
  phase: 'PREPARATION' | 'PLAYER_TURN' | 'ENEMY_TURN' | 'WAVE_TRANSITION' | 'VICTORY' | 'DEFEAT'
  
  // 当前回合数
  currentRound: number
  
  // 最大回合数
  maxRound: number
  
  // 当前波次
  currentWave: number
  
  // 最大波次
  maxWave: number
  
  // 玩家状态
  player: {
    hp: number
    maxHp: number
    shield: number
    maxShield: number
    attack: number
    defense: number
    speed: number
    critRate: number
    critMultiplier: number
  }
  
  // 骰子状态
  dice: Dice[]
  
  // 敌人列表
  enemies: EnemyInstance[]
  
  // 已选择的骰子索引
  selectedDiceIndices: number[]
  
  // 当前骰型结果
  currentPattern: PatternResult | null
  
  // 战斗日志
  battleLog: BattleLogEntry[]
  
  // 是否暂停
  isPaused: boolean
  
  // 战斗开始时间
  battleStartTime: number
}

/**
 * 骰子接口
 */
export interface Dice {
  // 骰子索引
  index: number
  
  // 骰子点数 (1-6)
  value: number
  
  // 骰子材质
  material: string | null
  
  // 骰子附魔列表
  enchants: string[]
  
  // 是否已选中
  isSelected: boolean
  
  // 是否被诅咒
  isCursed: boolean
  
  // 骰子属性加成
  stats: {
    damage: number
    defense: number
    health: number
    critRate: number
    critMultiplier: number
    patternBonus: number
    elementalDamage: number
  }
}

/**
 * 敌人实例接口
 */
export interface EnemyInstance {
  // 敌人唯一ID
  instanceId: string
  
  // 敌人配置ID
  enemyId: string
  
  // 敌人名称
  name: string
  
  // 当前生命值
  hp: number
  
  // 最大生命值
  maxHp: number
  
  // 当前护盾值
  shield: number
  
  // 最大护盾值
  maxShield: number
  
  // 攻击力
  attack: number
  
  // 防御力
  defense: number
  
  // 速度
  speed: number
  
  // 攻击间隔（回合数）
  attackInterval: number
  
  // 攻击范围
  attackRange: number
  
  // 精灵资源键
  sprite: string
  
  // 缩放比例
  scale: number
  
  // 位置
  position: {
    x: number
    y: number
  }
  
  // 状态效果
  statusEffects: StatusEffect[]
  
  // 是否已死亡
  isDead: boolean
  
  // 是否被选中
  isSelected: boolean
  
  // 攻击计时器
  attackTimer: number
  
  // 奖励金币
  rewardGold: number
  
  // 奖励经验
  rewardExp: number
}

/**
 * 状态效果接口
 */
export interface StatusEffect {
  // 效果类型
  type: 'POISON' | 'BURN' | 'FREEZE' | 'SLOW' | 'STUN' | 'REGENERATE' | 'SHIELD'
  
  // 效果值
  value: number
  
  // 剩余持续时间（回合数）
  duration: number
  
  // 最大持续时间
  maxDuration: number
  
  // 效果来源
  source: string
}

/**
 * 骰型结果接口
 */
export interface PatternResult {
  // 骰型ID
  patternId: string
  
  // 骰型名称
  patternName: string
  
  // 骰型类型
  patternType: 'BASIC' | 'ADVANCED' | 'SPECIAL'
  
  // 稀有度
  rarity: 'COMMON' | 'UNCOMMON' | 'RARE' | 'EPIC' | 'LEGENDARY'
  
  // 伤害倍率
  damageMultiplier: number
  
  // 特殊效果
  effect: 'NONE' | 'HEAL' | 'CRITICAL' | 'GOLD_BONUS' | 'POISON' | 'FREEZE'
  
  // 效果值
  effectValue: number
  
  // 匹配的骰子索引
  matchedDiceIndices: number[]
  
  // 基础伤害
  baseDamage: number
  
  // 最终伤害
  finalDamage: number
  
  // 是否暴击
  isCritical: boolean
  
  // 暴击倍率
  critMultiplier: number
}

/**
 * 战斗日志条目接口
 */
export interface BattleLogEntry {
  // 日志ID
  id: string
  
  // 日志类型
  type: 'DAMAGE' | 'HEAL' | 'SKILL' | 'PATTERN' | 'WAVE' | 'VICTORY' | 'DEFEAT'
  
  // 时间戳
  timestamp: number
  
  // 来源
  source: string
  
  // 目标
  target: string
  
  // 数值
  value: number
  
  // 描述
  description: string
  
  // 是否是玩家行动
  isPlayerAction: boolean
}

/**
 * 技能实例接口
 */
export interface SkillInstance {
  // 技能ID
  skillId: string
  
  // 技能名称
  skillName: string
  
  // 当前冷却（回合数）
  currentCooldown: number
  
  // 最大冷却
  maxCooldown: number
  
  // 是否已解锁
  isUnlocked: boolean
  
  // 技能等级
  level: number
}

/**
 * 升级选项接口
 */
export interface UpgradeOption {
  // 选项ID
  optionId: string
  
  // 选项名称
  optionName: string
  
  // 选项类型
  optionType: 'STAT' | 'MATERIAL' | 'ENCHANT' | 'SPECIAL'
  
  // 图标
  icon: string
  
  // 稀有度
  rarity: 'COMMON' | 'UNCOMMON' | 'RARE' | 'EPIC' | 'LEGENDARY'
  
  // 权重
  weight: number
  
  // 效果
  effect: {
    type: string
    value: number | string
    isPercent: boolean
  }
  
  // 是否已选择
  isSelected: boolean
}

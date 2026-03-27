/**
 * 战斗类型定义
 * 定义战斗系统相关的所有数据结构
 */

/**
 * 战斗状态枚举
 */
export enum BattleStateType {
  BATTLE_INIT = 'BATTLE_INIT',           // 战斗初始化
  PLAYER_TURN_START = 'PLAYER_TURN_START', // 玩家回合开始
  DICE_ROLL = 'DICE_ROLL',               // 骰子投掷
  DICE_SELECT = 'DICE_SELECT',           // 骰子选择
  REROLL_SELECT = 'REROLL_SELECT',       // 重掷选择
  REROLLING = 'REROLLING',               // 重掷动画中
  PATTERN_CHECK = 'PATTERN_CHECK',       // 骰型判定
  ATTACK_EXECUTE = 'ATTACK_EXECUTE',     // 攻击执行
  ENEMY_TURN = 'ENEMY_TURN',             // 敌人回合
  WAVE_TRANSITION = 'WAVE_TRANSITION',   // 波次切换
  BATTLE_VICTORY = 'BATTLE_VICTORY',     // 战斗胜利
  BATTLE_DEFEAT = 'BATTLE_DEFEAT',       // 战斗失败
  BATTLE_END = 'BATTLE_END',             // 战斗结束
}

/**
 * 材质类型枚举
 */
export enum MaterialType {
  IRON = 'IRON',       // 铁质
  STEEL = 'STEEL',     // 钢质
  COPPER = 'COPPER',   // 铜质
  SILVER = 'SILVER',   // 银质
  GOLD = 'GOLD',       // 金质
  DARK = 'DARK',       // 暗质
}

/**
 * 附魔稀有度枚举
 */
export enum EnchantRarity {
  COMMON = 'COMMON',     // 普通
  RARE = 'RARE',         // 稀有
  EPIC = 'EPIC',         // 史诗
  LEGENDARY = 'LEGENDARY', // 传说
}

/**
 * 敌人类型枚举
 */
export enum EnemyType {
  NORMAL = 'NORMAL',     // 普通
  ELITE = 'ELITE',       // 精英
  BOSS = 'BOSS',         // Boss
}

/**
 * AI类型枚举
 */
export enum AIType {
  AGGRESSIVE = 'AGGRESSIVE', // 攻击型
  DEFENSIVE = 'DEFENSIVE',   // 防御型
  BALANCED = 'BALANCED',     // 平衡型
  SUPPORT = 'SUPPORT',       // 辅助型
}

/**
 * 天赋树类型枚举
 */
export enum TalentTreeType {
  FATE = 'FATE',       // 命运线
  BATTLE = 'BATTLE',   // 战斗线
  MATERIAL = 'MATERIAL', // 材质线
}

/**
 * 升级类别枚举
 */
export enum UpgradeCategory {
  BASIC = 'BASIC',         // 基础强化
  MATERIAL = 'MATERIAL',   // 材质流派
  PATTERN = 'PATTERN',     // 骰型专项
  ENCHANT = 'ENCHANT',     // 附魔
}

/**
 * 附魔触发时机枚举
 */
export enum EnchantTriggerType {
  ON_REROLL = 'ON_REROLL',           // 重掷时
  ON_TURN_START = 'ON_TURN_START',   // 回合开始时
  ON_MATERIAL_TRIGGER = 'ON_MATERIAL_TRIGGER', // 材质效果触发时
  ON_ATTACK = 'ON_ATTACK',           // 攻击时
  ON_ATTACK_END = 'ON_ATTACK_END',   // 攻击结束时
  ON_ATTACK_SETTLE = 'ON_ATTACK_SETTLE', // 攻击结算时
  ON_COMBAT_START = 'ON_COMBAT_START', // 战斗开始时
  PASSIVE = 'PASSIVE',               // 被动
}

/**
 * 骰子数据接口
 */
export interface Dice {
  index: number
  face: number
  is_selected: boolean
  is_locked: boolean
  is_cursed: boolean
  material: MaterialType
  enchants: Enchant[]
  enchant_slots: number
  luck_bias: number
  consecutive_same_count: number
  last_face: number
}

/**
 * 附魔数据接口
 */
export interface Enchant {
  enchant_id: string
  enchant_name: string
  rarity: EnchantRarity
  trigger_type: EnchantTriggerType
  is_triggered_this_turn: boolean
}

/**
 * 骰型结果接口
 */
export interface PatternResult {
  pattern_id: string
  pattern_name: string
  multiplier: number
  special_effect: string | null
  matched_dice: number[]
}

/**
 * 敌人实例接口
 */
export interface EnemyInstance {
  enemy_id: string
  name: string
  type: EnemyType
  hp: number
  max_hp: number
  atk: number
  def: number
  skills: string[]
  skill_cooldowns: Record<string, number>
  boss_phase: number
  is_alive: boolean
  position: number
  blade_marks: number
  blade_damage_sum: number
  def_reduction: number
  shield: number
  max_shield: number
}

/**
 * 玩家战斗数据接口
 */
export interface PlayerBattleData {
  hp: number
  max_hp: number
  dice: Dice[]
  reroll_left: number
  reroll_per_round: number
  max_dice_count: number
  target_index: number
  level: number
  exp: number
  exp_to_next: number
  atk_bonus_percent: number
  crit_rate: number
  crit_multiplier: number
  shield: number
  max_shield: number
  def: number
  gold: number
  gems: number
  pattern_multiplier_bonus: Record<string, number>
  material_upgrades: string[]
  has_wild_die: boolean
  wild_die_index: number
  straight_gap_allowed: boolean
  bomb_luck_bonus: number
  jackpot_damage_bonus: number
}

/**
 * 战斗状态接口
 */
export interface BattleState {
  stage_id: string
  current_wave: number
  total_waves: number
  current_round: number
  max_round: number
  fsm_state: BattleStateType
  player: PlayerBattleData
  enemies: EnemyInstance[]
  pattern_result: PatternResult | null
  rounds_without_pattern: number
  battle_log: LogEntry[]
}

/**
 * 日志条目接口
 */
export interface LogEntry {
  round: number
  timestamp: number
  type: string
  text: string
  color: string
}

/**
 * 天赋节点接口
 */
export interface TalentNode {
  talent_id: string
  talent_name: string
  talent_tree: TalentTreeType
  tier: number
  description: string
  effect_type: string
  effect_params: any
  cost_gold: number
  cost_gem: number
  prerequisites: string[]
  is_unlocked: boolean
}

/**
 * 升级选项接口
 */
export interface UpgradeOption {
  id: string
  category: UpgradeCategory
  name: string
  desc: string
  effect: any
  weight: number
  max_pick: number
}

/**
 * 状态转移接口
 */
export interface StateTransition {
  from: BattleStateType
  to: BattleStateType
  condition: string
  action?: string
}

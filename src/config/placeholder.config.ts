/**
 * 占位符配置文件
 * 定义游戏中所有占位符的样式、颜色和用途
 */

/**
 * 占位符类型
 */
export enum PlaceholderType {
  // 游戏对象占位符
  DICE = 'dice', // 骰子
  ENEMY = 'enemy', // 敌人
  PLAYER = 'player', // 玩家
  BOSS = 'boss', // Boss
  ELITE = 'elite', // 精英敌人

  // UI元素占位符
  BUTTON = 'button', // 按钮
  PROGRESS_BAR = 'progress_bar', // 进度条
  HP_BAR = 'hp_bar', // HP条
  SHIELD_BAR = 'shield_bar', // 护盾条
  EXP_BAR = 'exp_bar', // 经验条

  // 材质占位符
  MATERIAL_IRON = 'material_iron', // 铁质
  MATERIAL_STEEL = 'material_steel', // 钢质
  MATERIAL_COPPER = 'material_copper', // 铜质
  MATERIAL_SILVER = 'material_silver', // 银质
  MATERIAL_GOLD = 'material_gold', // 金质
  MATERIAL_DARK = 'material_dark', // 暗质

  // 图标占位符
  ICON_STAR = 'icon_star', // 星星图标
  ICON_LOCK = 'icon_lock', // 锁图标
  ICON_GEM = 'icon_gem', // 宝石图标
  ICON_GOLD = 'icon_gold', // 金币图标

  // 背景占位符
  BG_BATTLE = 'bg_battle', // 战斗背景
  BG_MENU = 'bg_menu', // 菜单背景
  BG_TALENT = 'bg_talent', // 天赋背景
  BG_SETTINGS = 'bg_settings', // 设置背景
}

/**
 * 占位符配置接口
 */
export interface PlaceholderConfig {
  type: PlaceholderType
  name: string
  description: string
  shape: 'circle' | 'rectangle' | 'rounded_rect' | 'triangle' | 'diamond'
  width?: number
  height?: number
  radius?: number
  fillColor: number
  strokeColor?: number
  strokeWidth?: number
  textColor?: number
  fontSize?: number
  text?: string
  useRealAsset?: boolean // 是否使用真实资源（当资源可用时）
  realAssetKey?: string // 真实资源的key
}

/**
 * 占位符配置集合
 */
export const placeholderConfigs: Record<PlaceholderType, PlaceholderConfig> = {
  // 骰子占位符
  [PlaceholderType.DICE]: {
    type: PlaceholderType.DICE,
    name: '骰子',
    description: '骰子占位符，显示骰子点数',
    shape: 'rounded_rect',
    width: 80,
    height: 80,
    radius: 10,
    fillColor: 0x3a3a5e,
    strokeColor: 0x5a5a8e,
    strokeWidth: 2,
    textColor: 0xffffff,
    fontSize: 36,
    text: '1',
    useRealAsset: false,
    realAssetKey: 'dice_default_1',
  },

  // 敌人占位符
  [PlaceholderType.ENEMY]: {
    type: PlaceholderType.ENEMY,
    name: '敌人',
    description: '普通敌人占位符',
    shape: 'circle',
    radius: 50,
    fillColor: 0x9E9E9E,
    strokeColor: 0x757575,
    strokeWidth: 2,
    textColor: 0xffffff,
    fontSize: 18,
    text: '敌人',
    useRealAsset: false,
    realAssetKey: 'enemy_goblin',
  },

  // 玩家占位符
  [PlaceholderType.PLAYER]: {
    type: PlaceholderType.PLAYER,
    name: '玩家',
    description: '玩家头像占位符',
    shape: 'circle',
    radius: 60,
    fillColor: 0x4CAF50,
    strokeColor: 0x388E3C,
    strokeWidth: 2,
    textColor: 0xffffff,
    fontSize: 24,
    text: '玩家',
    useRealAsset: false,
    realAssetKey: 'player_avatar',
  },

  // Boss占位符
  [PlaceholderType.BOSS]: {
    type: PlaceholderType.BOSS,
    name: 'Boss',
    description: 'Boss敌人占位符',
    shape: 'circle',
    radius: 60,
    fillColor: 0xFF5722,
    strokeColor: 0xE64A19,
    strokeWidth: 3,
    textColor: 0xffffff,
    fontSize: 24,
    text: 'Boss',
    useRealAsset: false,
    realAssetKey: 'enemy_goblin_boss',
  },

  // 精英敌人占位符
  [PlaceholderType.ELITE]: {
    type: PlaceholderType.ELITE,
    name: '精英',
    description: '精英敌人占位符',
    shape: 'circle',
    radius: 55,
    fillColor: 0xFF9800,
    strokeColor: 0xF57C00,
    strokeWidth: 2,
    textColor: 0xffffff,
    fontSize: 20,
    text: '精英',
    useRealAsset: false,
    realAssetKey: 'enemy_goblin_elite',
  },

  // 按钮占位符
  [PlaceholderType.BUTTON]: {
    type: PlaceholderType.BUTTON,
    name: '按钮',
    description: '通用按钮占位符',
    shape: 'rounded_rect',
    width: 200,
    height: 80,
    radius: 10,
    fillColor: 0x4CAF50,
    strokeColor: 0x388E3C,
    strokeWidth: 2,
    textColor: 0xffffff,
    fontSize: 32,
    text: '按钮',
    useRealAsset: false,
    realAssetKey: 'ui_button',
  },

  // 进度条占位符
  [PlaceholderType.PROGRESS_BAR]: {
    type: PlaceholderType.PROGRESS_BAR,
    name: '进度条',
    description: '通用进度条占位符',
    shape: 'rectangle',
    width: 400,
    height: 30,
    fillColor: 0x4CAF50,
    strokeColor: 0x2E7D32,
    strokeWidth: 2,
    useRealAsset: false,
    realAssetKey: 'ui_hp_bar',
  },

  // HP条占位符
  [PlaceholderType.HP_BAR]: {
    type: PlaceholderType.HP_BAR,
    name: 'HP条',
    description: 'HP条占位符',
    shape: 'rectangle',
    width: 400,
    height: 30,
    fillColor: 0x4CAF50,
    strokeColor: 0x2E7D32,
    strokeWidth: 2,
    useRealAsset: false,
    realAssetKey: 'ui_hp_bar',
  },

  // 护盾条占位符
  [PlaceholderType.SHIELD_BAR]: {
    type: PlaceholderType.SHIELD_BAR,
    name: '护盾条',
    description: '护盾条占位符',
    shape: 'rectangle',
    width: 400,
    height: 30,
    fillColor: 0x2196F3,
    strokeColor: 0x1976D2,
    strokeWidth: 2,
    useRealAsset: false,
    realAssetKey: 'ui_shield_bar',
  },

  // 经验条占位符
  [PlaceholderType.EXP_BAR]: {
    type: PlaceholderType.EXP_BAR,
    name: '经验条',
    description: '经验条占位符',
    shape: 'rectangle',
    width: 400,
    height: 30,
    fillColor: 0xFFEB3B,
    strokeColor: 0xFBC02D,
    strokeWidth: 2,
    useRealAsset: false,
    realAssetKey: 'ui_exp_bar',
  },

  // 铁质材质占位符
  [PlaceholderType.MATERIAL_IRON]: {
    type: PlaceholderType.MATERIAL_IRON,
    name: '铁质',
    description: '铁质材质占位符',
    shape: 'circle',
    radius: 30,
    fillColor: 0xA0A0A0,
    strokeColor: 0x757575,
    strokeWidth: 2,
    textColor: 0xffffff,
    fontSize: 14,
    text: '铁',
    useRealAsset: false,
    realAssetKey: 'material_iron',
  },

  // 钢质材质占位符
  [PlaceholderType.MATERIAL_STEEL]: {
    type: PlaceholderType.MATERIAL_STEEL,
    name: '钢质',
    description: '钢质材质占位符',
    shape: 'circle',
    radius: 30,
    fillColor: 0xC0C0C0,
    strokeColor: 0x9E9E9E,
    strokeWidth: 2,
    textColor: 0xffffff,
    fontSize: 14,
    text: '钢',
    useRealAsset: false,
    realAssetKey: 'material_steel',
  },

  // 铜质材质占位符
  [PlaceholderType.MATERIAL_COPPER]: {
    type: PlaceholderType.MATERIAL_COPPER,
    name: '铜质',
    description: '铜质材质占位符',
    shape: 'circle',
    radius: 30,
    fillColor: 0xB87333,
    strokeColor: 0x8B5A2B,
    strokeWidth: 2,
    textColor: 0xffffff,
    fontSize: 14,
    text: '铜',
    useRealAsset: false,
    realAssetKey: 'material_copper',
  },

  // 银质材质占位符
  [PlaceholderType.MATERIAL_SILVER]: {
    type: PlaceholderType.MATERIAL_SILVER,
    name: '银质',
    description: '银质材质占位符',
    shape: 'circle',
    radius: 30,
    fillColor: 0xE0E0E0,
    strokeColor: 0xBDBDBD,
    strokeWidth: 2,
    textColor: 0x333333,
    fontSize: 14,
    text: '银',
    useRealAsset: false,
    realAssetKey: 'material_silver',
  },

  // 金质材质占位符
  [PlaceholderType.MATERIAL_GOLD]: {
    type: PlaceholderType.MATERIAL_GOLD,
    name: '金质',
    description: '金质材质占位符',
    shape: 'circle',
    radius: 30,
    fillColor: 0xFFD700,
    strokeColor: 0xFFA000,
    strokeWidth: 2,
    textColor: 0x333333,
    fontSize: 14,
    text: '金',
    useRealAsset: false,
    realAssetKey: 'material_gold',
  },

  // 暗质材质占位符
  [PlaceholderType.MATERIAL_DARK]: {
    type: PlaceholderType.MATERIAL_DARK,
    name: '暗质',
    description: '暗质材质占位符',
    shape: 'circle',
    radius: 30,
    fillColor: 0x4B0082,
    strokeColor: 0x3E006F,
    strokeWidth: 2,
    textColor: 0xffffff,
    fontSize: 14,
    text: '暗',
    useRealAsset: false,
    realAssetKey: 'material_dark',
  },

  // 星星图标占位符
  [PlaceholderType.ICON_STAR]: {
    type: PlaceholderType.ICON_STAR,
    name: '星星',
    description: '星星图标占位符',
    shape: 'circle',
    radius: 15,
    fillColor: 0xFFD700,
    strokeColor: 0xFFA000,
    strokeWidth: 2,
    useRealAsset: false,
    realAssetKey: 'ui_star_icon',
  },

  // 锁图标占位符
  [PlaceholderType.ICON_LOCK]: {
    type: PlaceholderType.ICON_LOCK,
    name: '锁',
    description: '锁图标占位符',
    shape: 'circle',
    radius: 15,
    fillColor: 0x9E9E9E,
    strokeColor: 0x757575,
    strokeWidth: 2,
    useRealAsset: false,
    realAssetKey: 'ui_lock_icon',
  },

  // 宝石图标占位符
  [PlaceholderType.ICON_GEM]: {
    type: PlaceholderType.ICON_GEM,
    name: '宝石',
    description: '宝石图标占位符',
    shape: 'diamond',
    width: 30,
    height: 30,
    fillColor: 0x9C27B0,
    strokeColor: 0x7B1FA2,
    strokeWidth: 2,
    useRealAsset: false,
    realAssetKey: 'ui_gem_icon',
  },

  // 金币图标占位符
  [PlaceholderType.ICON_GOLD]: {
    type: PlaceholderType.ICON_GOLD,
    name: '金币',
    description: '金币图标占位符',
    shape: 'circle',
    radius: 15,
    fillColor: 0xFFD700,
    strokeColor: 0xFFA000,
    strokeWidth: 2,
    useRealAsset: false,
    realAssetKey: 'ui_gold_icon',
  },

  // 战斗背景占位符
  [PlaceholderType.BG_BATTLE]: {
    type: PlaceholderType.BG_BATTLE,
    name: '战斗背景',
    description: '战斗场景背景占位符',
    shape: 'rectangle',
    width: 1920,
    height: 1080,
    fillColor: 0x1a1a2e,
    useRealAsset: false,
    realAssetKey: 'battle_bg_chapter1',
  },

  // 菜单背景占位符
  [PlaceholderType.BG_MENU]: {
    type: PlaceholderType.BG_MENU,
    name: '菜单背景',
    description: '菜单场景背景占位符',
    shape: 'rectangle',
    width: 1920,
    height: 1080,
    fillColor: 0x0d1b2a,
    useRealAsset: false,
    realAssetKey: 'menu_bg',
  },

  // 天赋背景占位符
  [PlaceholderType.BG_TALENT]: {
    type: PlaceholderType.BG_TALENT,
    name: '天赋背景',
    description: '天赋场景背景占位符',
    shape: 'rectangle',
    width: 1920,
    height: 1080,
    fillColor: 0x1b263b,
    useRealAsset: false,
    realAssetKey: 'talent_bg',
  },

  // 设置背景占位符
  [PlaceholderType.BG_SETTINGS]: {
    type: PlaceholderType.BG_SETTINGS,
    name: '设置背景',
    description: '设置场景背景占位符',
    shape: 'rectangle',
    width: 1920,
    height: 1080,
    fillColor: 0x1b263b,
    useRealAsset: false,
    realAssetKey: 'settings_bg',
  },
}

/**
 * 获取占位符配置
 */
export function getPlaceholderConfig(type: PlaceholderType): PlaceholderConfig {
  return placeholderConfigs[type]
}

/**
 * 检查占位符是否应该使用真实资源
 */
export function shouldUseRealAsset(type: PlaceholderType): boolean {
  const config = getPlaceholderConfig(type)
  return config.useRealAsset || false
}

/**
 * 获取真实资源的key
 */
export function getRealAssetKey(type: PlaceholderType): string | undefined {
  const config = getPlaceholderConfig(type)
  return config.realAssetKey
}

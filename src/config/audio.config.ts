/**
 * 音频配置文件
 * 定义所有BGM和SFX路径，以及默认音量设置
 */

/**
 * BGM配置
 */
export const BGM_CONFIG = {
  // 选关界面BGM
  MENU: 'assets/audio/bgm/menu_bgm.mp3',

  // 战斗界面BGM
  BATTLE: 'assets/audio/bgm/battle_bgm.mp3',

  // 天赋界面BGM
  TALENT: 'assets/audio/bgm/talent_bgm.mp3',

  // 设置界面BGM
  SETTINGS: 'assets/audio/bgm/settings_bgm.mp3',

  // 胜利结算BGM
  VICTORY: 'assets/audio/bgm/victory_bgm.mp3',

  // 失败结算BGM
  DEFEAT: 'assets/audio/bgm/defeat_bgm.mp3',
} as const

/**
 * SFX配置
 */
export const SFX_CONFIG = {
  // 骰子音效
  DICE_ROLL: 'assets/audio/sfx/dice_roll.mp3',
  DICE_STOP: 'assets/audio/sfx/dice_stop.mp3',
  DICE_SELECT: 'assets/audio/sfx/dice_select.mp3',
  DICE_LOCK: 'assets/audio/sfx/dice_lock.mp3',

  // 骰型音效
  PAIR: 'assets/audio/sfx/pair.mp3',
  TRIPLE: 'assets/audio/sfx/triple.mp3',
  STRAIGHT: 'assets/audio/sfx/straight.mp3',
  BOMB: 'assets/audio/sfx/bomb.mp3',
  FULL_HOUSE: 'assets/audio/sfx/full_house.mp3',

  // 战斗音效
  ATTACK: 'assets/audio/sfx/attack.mp3',
  CRITICAL: 'assets/audio/sfx/critical.mp3',
  DEFEND: 'assets/audio/sfx/defend.mp3',
  HIT: 'assets/audio/sfx/hit.mp3',
  HEAL: 'assets/audio/sfx/heal.mp3',
  SHIELD: 'assets/audio/sfx/shield.mp3',
  ENEMY_ATTACK: 'assets/audio/sfx/enemy_attack.mp3',
  ENEMY_DEATH: 'assets/audio/sfx/enemy_death.mp3',

  // UI音效
  BUTTON_CLICK: 'assets/audio/sfx/button_click.mp3',
  BUTTON_HOVER: 'assets/audio/sfx/button_hover.mp3',
  SLIDER_CHANGE: 'assets/audio/sfx/slider_change.mp3',
  TOGGLE_ON: 'assets/audio/sfx/toggle_on.mp3',
  TOGGLE_OFF: 'assets/audio/sfx/toggle_off.mp3',
  PANEL_OPEN: 'assets/audio/sfx/panel_open.mp3',
  PANEL_CLOSE: 'assets/audio/sfx/panel_close.mp3',

  // 材质攻击音效
  IRON_SLASH: 'assets/audio/sfx/iron_slash.mp3',
  STEEL_CLEAVE: 'assets/audio/sfx/steel_cleave.mp3',
  COPPER_QUAKE: 'assets/audio/sfx/copper_quake.mp3',
  SILVER_BLADE: 'assets/audio/sfx/silver_blade.mp3',
  SILVER_EXPLODE: 'assets/audio/sfx/silver_explode.mp3',
  GOLD_HEAL: 'assets/audio/sfx/gold_heal.mp3',
  DARK_CHAIN: 'assets/audio/sfx/dark_chain.mp3',

  // 系统音效
  LEVEL_UP: 'assets/audio/sfx/level_up.mp3',
  UNLOCK: 'assets/audio/sfx/unlock.mp3',
  ERROR: 'assets/audio/sfx/error.mp3',
  SUCCESS: 'assets/audio/sfx/success.mp3',
  WARNING: 'assets/audio/sfx/warning.mp3',
} as const

/**
 * 音频默认配置
 */
export const AUDIO_DEFAULT_CONFIG = {
  // BGM默认音量
  BGM_VOLUME: 0.5,

  // SFX默认音量
  SFX_VOLUME: 0.7,

  // BGM淡入淡出时间（毫秒）
  BGM_FADE_DURATION: 500,

  // BGM循环播放
  BGM_LOOP: true,

  // SFX不循环
  SFX_LOOP: false,
} as const

/**
 * BGM类型
 */
export type BGMKey = keyof typeof BGM_CONFIG

/**
 * SFX类型
 */
export type SFXKey = keyof typeof SFX_CONFIG

/**
 * 资源清单配置文件
 * 定义游戏中所有资源的路径、类型和分组
 */
import { AssetType, AssetsConfig } from '@types/AssetType'

/**
 * 资源清单配置
 */
export const assetsConfig: AssetsConfig = {
  // 首屏资源（启动时优先加载）
  // 注意：资源文件尚未添加到 src/assets/，暂时清空避免加载失败卡住
  priorityAssets: [],

  // 各场景资源组
  scenes: [
    // BootScene资源
    {
      scene: 'BootScene',
      assets: [
        {
          key: 'logo',
          path: 'assets/images/logo.png',
          type: AssetType.IMAGE,
          isPriority: true,
        },
        {
          key: 'loading_bg',
          path: 'assets/images/loading_bg.png',
          type: AssetType.IMAGE,
          isPriority: true,
        },
      ],
    },

    // MenuScene资源
    {
      scene: 'MenuScene',
      assets: [
        // 背景
        {
          key: 'menu_bg',
          path: 'assets/images/backgrounds/menu_bg.png',
          type: AssetType.IMAGE,
        },
        // UI资源
        {
          key: 'ui_level_button',
          path: 'assets/images/ui/level_button.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_level_button_locked',
          path: 'assets/images/ui/level_button_locked.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_level_button_completed',
          path: 'assets/images/ui/level_button_completed.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_chapter_tab',
          path: 'assets/images/ui/chapter_tab.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_badge_normal',
          path: 'assets/images/ui/badge_normal.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_badge_elite',
          path: 'assets/images/ui/badge_elite.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_badge_boss',
          path: 'assets/images/ui/badge_boss.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_lock_icon',
          path: 'assets/images/ui/lock_icon.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_star_icon',
          path: 'assets/images/ui/star_icon.png',
          type: AssetType.IMAGE,
        },
        // 按钮
        {
          key: 'btn_talent',
          path: 'assets/images/ui/btn_talent.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'btn_settings',
          path: 'assets/images/ui/btn_settings.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'btn_help',
          path: 'assets/images/ui/btn_help.png',
          type: AssetType.IMAGE,
        },
        // 音频
        {
          key: 'bgm_menu',
          path: 'assets/audio/bgm/menu.mp3',
          type: AssetType.AUDIO,
        },
        {
          key: 'sfx_level_select',
          path: 'assets/audio/sfx/level_select.mp3',
          type: AssetType.AUDIO,
        },
      ],
    },

    // BattleScene资源
    {
      scene: 'BattleScene',
      assets: [
        // 背景
        {
          key: 'battle_bg_chapter1',
          path: 'assets/images/backgrounds/battle_bg_chapter1.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'battle_bg_chapter2',
          path: 'assets/images/backgrounds/battle_bg_chapter2.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'battle_bg_chapter3',
          path: 'assets/images/backgrounds/battle_bg_chapter3.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'battle_bg_chapter4',
          path: 'assets/images/backgrounds/battle_bg_chapter4.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'battle_bg_chapter5',
          path: 'assets/images/backgrounds/battle_bg_chapter5.png',
          type: AssetType.IMAGE,
        },
        // 骰子资源（默认材质）
        {
          key: 'dice_default_1',
          path: 'assets/images/dice/default/dice_1.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'dice_default_2',
          path: 'assets/images/dice/default/dice_2.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'dice_default_3',
          path: 'assets/images/dice/default/dice_3.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'dice_default_4',
          path: 'assets/images/dice/default/dice_4.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'dice_default_5',
          path: 'assets/images/dice/default/dice_5.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'dice_default_6',
          path: 'assets/images/dice/default/dice_6.png',
          type: AssetType.IMAGE,
        },
        // 骰子选中状态
        {
          key: 'dice_selected',
          path: 'assets/images/dice/dice_selected.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'dice_locked',
          path: 'assets/images/dice/dice_locked.png',
          type: AssetType.IMAGE,
        },
        // 敌人资源
        {
          key: 'enemy_goblin',
          path: 'assets/images/enemies/goblin.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'enemy_goblin_elite',
          path: 'assets/images/enemies/goblin_elite.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'enemy_goblin_boss',
          path: 'assets/images/enemies/goblin_boss.png',
          type: AssetType.IMAGE,
        },
        // UI资源
        {
          key: 'ui_hp_bar',
          path: 'assets/images/ui/hp_bar.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_shield_bar',
          path: 'assets/images/ui/shield_bar.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_exp_bar',
          path: 'assets/images/ui/exp_bar.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_reroll_button',
          path: 'assets/images/ui/reroll_button.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_reroll_button_disabled',
          path: 'assets/images/ui/reroll_button_disabled.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_reroll_dot',
          path: 'assets/images/ui/reroll_dot.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_reroll_dot_empty',
          path: 'assets/images/ui/reroll_dot_empty.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_wave_bg',
          path: 'assets/images/ui/wave_bg.png',
          type: AssetType.IMAGE,
        },
        // 材质图标
        {
          key: 'material_iron',
          path: 'assets/images/materials/iron.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'material_steel',
          path: 'assets/images/materials/steel.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'material_copper',
          path: 'assets/images/materials/copper.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'material_silver',
          path: 'assets/images/materials/silver.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'material_gold',
          path: 'assets/images/materials/gold.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'material_dark',
          path: 'assets/images/materials/dark.png',
          type: AssetType.IMAGE,
        },
        // 音频
        {
          key: 'bgm_battle',
          path: 'assets/audio/bgm/battle.mp3',
          type: AssetType.AUDIO,
        },
        {
          key: 'sfx_dice_roll',
          path: 'assets/audio/sfx/dice_roll.mp3',
          type: AssetType.AUDIO,
        },
        {
          key: 'sfx_dice_stop',
          path: 'assets/audio/sfx/dice_stop.mp3',
          type: AssetType.AUDIO,
        },
        {
          key: 'sfx_reroll',
          path: 'assets/audio/sfx/reroll.mp3',
          type: AssetType.AUDIO,
        },
        {
          key: 'sfx_attack',
          path: 'assets/audio/sfx/attack.mp3',
          type: AssetType.AUDIO,
        },
        {
          key: 'sfx_damage',
          path: 'assets/audio/sfx/damage.mp3',
          type: AssetType.AUDIO,
        },
        {
          key: 'sfx_critical',
          path: 'assets/audio/sfx/critical.mp3',
          type: AssetType.AUDIO,
        },
        {
          key: 'sfx_defeat',
          path: 'assets/audio/sfx/defeat.mp3',
          type: AssetType.AUDIO,
        },
        {
          key: 'sfx_victory',
          path: 'assets/audio/sfx/victory.mp3',
          type: AssetType.AUDIO,
        },
        // 精灵表（特效）
        {
          key: 'vfx_damage',
          path: 'assets/images/vfx/damage.png',
          type: AssetType.SPRITESHEET,
          config: {
            frameWidth: 64,
            frameHeight: 64,
          },
        },
        {
          key: 'vfx_critical',
          path: 'assets/images/vfx/critical.png',
          type: AssetType.SPRITESHEET,
          config: {
            frameWidth: 64,
            frameHeight: 64,
          },
        },
      ],
    },

    // TalentScene资源
    {
      scene: 'TalentScene',
      assets: [
        // 背景
        {
          key: 'talent_bg',
          path: 'assets/images/backgrounds/talent_bg.png',
          type: AssetType.IMAGE,
        },
        // UI资源
        {
          key: 'ui_talent_tree',
          path: 'assets/images/ui/talent_tree.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_talent_node',
          path: 'assets/images/ui/talent_node.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_talent_node_unlocked',
          path: 'assets/images/ui/talent_node_unlocked.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_talent_node_available',
          path: 'assets/images/ui/talent_node_available.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_talent_node_locked',
          path: 'assets/images/ui/talent_node_locked.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_talent_line',
          path: 'assets/images/ui/talent_line.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_talent_tab',
          path: 'assets/images/ui/talent_tab.png',
          type: AssetType.IMAGE,
        },
        // 音频
        {
          key: 'bgm_talent',
          path: 'assets/audio/bgm/talent.mp3',
          type: AssetType.AUDIO,
        },
        {
          key: 'sfx_talent_unlock',
          path: 'assets/audio/sfx/talent_unlock.mp3',
          type: AssetType.AUDIO,
        },
      ],
    },

    // SettingsScene资源
    {
      scene: 'SettingsScene',
      assets: [
        // 背景
        {
          key: 'settings_bg',
          path: 'assets/images/backgrounds/settings_bg.png',
          type: AssetType.IMAGE,
        },
        // UI资源
        {
          key: 'ui_slider_bg',
          path: 'assets/images/ui/slider_bg.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_slider_handle',
          path: 'assets/images/ui/slider_handle.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_toggle_on',
          path: 'assets/images/ui/toggle_on.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_toggle_off',
          path: 'assets/images/ui/toggle_off.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_language_flag_cn',
          path: 'assets/images/ui/language_flag_cn.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_language_flag_en',
          path: 'assets/images/ui/language_flag_en.png',
          type: AssetType.IMAGE,
        },
        {
          key: 'ui_language_flag_jp',
          path: 'assets/images/ui/language_flag_jp.png',
          type: AssetType.IMAGE,
        },
        // 音频
        {
          key: 'bgm_settings',
          path: 'assets/audio/bgm/settings.mp3',
          type: AssetType.AUDIO,
        },
      ],
    },
  ],
}

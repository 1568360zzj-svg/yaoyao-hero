/**
 * 游戏配置常量
 */
import Phaser from 'phaser'

export const GAME_CONFIG = {
  // 设计稿尺寸
  DESIGN_WIDTH: 750,
  DESIGN_HEIGHT: 1334,

  // 屏幕适配模式
  SCALE_MODE: Phaser.Scale.FIT,

  // 缩放配置
  SCALE_CONFIG: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 750,
    height: 1334,
    // 最小尺寸限制
    min: {
      width: 320,
      height: 480,
    },
    // 最大尺寸限制
    max: {
      width: 1920,
      height: 2560,
    },
    // 缩放模式：FIT_WIDTH（按宽度等比缩放）
    expandParent: true,
    resizeInterval: 100,
  },

  // 物理配置
  PHYSICS: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },

  // 游戏帧率
  FPS: 60,

  // 背景颜色
  BACKGROUND_COLOR: '#1a1a2e',

  // 音频配置
  AUDIO: {
    bgmVolume: 0.5,
    sfxVolume: 0.7,
  },
} as const

/**
 * 屏幕适配配置
 */
import Phaser from 'phaser'

export const SCREEN_CONFIG = {
  // 目标浏览器
  TARGET_BROWSERS: {
    CHROME_MIN_VERSION: 90,
    SAFARI_MIN_VERSION: 14,
  },

  // 屏幕适配模式
  SCALE_MODE: Phaser.Scale.FIT,

  // 设计稿尺寸
  DESIGN_WIDTH: 750,
  DESIGN_HEIGHT: 1334,

  // 屏幕适配策略
  SCALE_STRATEGY: 'FIT_WIDTH',

  // 横屏提示配置
  LANDSCAPE_WARNING: {
    enabled: true,
    backgroundColor: 0x000000,
    textColor: '#ffffff',
    fontSize: 32,
    text: '请旋转设备',
  },
} as const

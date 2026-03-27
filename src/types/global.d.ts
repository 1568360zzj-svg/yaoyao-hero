/**
 * 全局类型定义
 */

// 扩展Window接口
declare global {
  interface Window {
    game?: Phaser.Game
  }

  // 环境变量
  const __APP_VERSION__: string
}

export {}

import Phaser from 'phaser'
import BootScene from '@scenes/BootScene'
import MenuScene from '@scenes/MenuScene'
import BattleScene from '@scenes/BattleScene'
import TalentScene from '@scenes/TalentScene'
import SettingsScene from '@scenes/SettingsScene'
import SceneTransitionTestScene from '@scenes/SceneTransitionTestScene'
import PerformanceTestScene from '@scenes/PerformanceTestScene'
import { sceneManager } from '@managers/SceneManager'
import { screenManager } from '@managers/ScreenManager'
import { audioManager } from '@managers/AudioManager'
import { GAME_CONFIG } from '@config/game.config'
import { SCREEN_CONFIG } from '@config/screen.config'
import { logger } from '@utils/Logger'

// 游戏配置
const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: SCREEN_CONFIG.DESIGN_WIDTH,
  height: SCREEN_CONFIG.DESIGN_HEIGHT,
  parent: 'game-container',
  backgroundColor: GAME_CONFIG.BACKGROUND_COLOR,
  scale: GAME_CONFIG.SCALE_CONFIG,
  physics: GAME_CONFIG.PHYSICS,
  fps: {
    target: GAME_CONFIG.FPS,
    forceSetTimeOut: true,
    min: 30,
  },
  scene: [BootScene, MenuScene, BattleScene, TalentScene, SettingsScene, SceneTransitionTestScene, PerformanceTestScene],
}

// 初始化游戏
const game = new Phaser.Game(config)

game.events.once('ready', async () => {
  sceneManager.init(game)
  screenManager.init(game)
  audioManager.init(game)

  logger.log('所有场景已加载完成')
})

if (import.meta.env.DEV) {
  ;(window as any).game = game
  logger.log('Version:', __APP_VERSION__)
}

export default game

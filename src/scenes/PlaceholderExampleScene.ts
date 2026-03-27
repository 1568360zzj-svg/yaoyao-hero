/**
 * 占位符使用示例
 * 展示如何在游戏场景中使用PlaceholderGenerator
 */
import BaseScene from './BaseScene'
import PlaceholderGenerator, { PlaceholderType } from '@utils/PlaceholderGenerator'
import { logger } from '@utils/Logger'

/**
 * 占位符使用示例场景
 */
export default class PlaceholderExampleScene extends BaseScene {
  private placeholderGenerator: PlaceholderGenerator | null = null

  constructor() {
    super('PlaceholderExampleScene')
  }

  create() {
    super.create()

    // 初始化占位符生成器
    this.placeholderGenerator = new PlaceholderGenerator(this)

    logger.log('=== 占位符使用示例 ===')

    // 示例1：生成骰子占位符
    this.exampleGenerateDice()

    // 示例2：生成敌人占位符
    this.exampleGenerateEnemies()

    // 示例3：生成进度条占位符
    this.exampleGenerateProgressBars()

    // 示例4：生成按钮占位符
    this.exampleGenerateButtons()

    // 示例5：生成材质图标占位符
    this.exampleGenerateMaterialIcons()

    // 示例6：生成背景占位符
    this.exampleGenerateBackgrounds()

    logger.log('=== 占位符使用示例完成 ===')
  }

  /**
   * 示例1：生成骰子占位符
   */
  private exampleGenerateDice(): void {
    logger.log('示例1：生成骰子占位符')

    const diceY = this.getY(700)
    const diceCount = 5
    const diceSize = this.getX(80)
    const gap = this.getX(20)
    const totalWidth = diceCount * diceSize + (diceCount - 1) * gap
    const startX = this.gameWidth / 2 - totalWidth / 2 + diceSize / 2

    // 生成5个骰子
    for (let i = 0; i < diceCount; i++) {
      const diceX = startX + i * (diceSize + gap)

      // 使用占位符生成器创建骰子
      const dice = this.placeholderGenerator!.generateDice(
        i, // 骰子索引
        diceX, // X坐标
        diceY, // Y坐标
        i + 1, // 骰子点数
        i === 0, // 第一个骰子选中
        i === 4 // 最后一个骰子锁定
      )

      // 添加点击事件
      dice.on('pointerdown', () => {
        logger.log(`骰子 ${i} 被点击`)
      })
    }

    logger.log('骰子占位符生成完成')
  }

  /**
   * 示例2：生成敌人占位符
   */
  private exampleGenerateEnemies(): void {
    logger.log('示例2：生成敌人占位符')

    const enemyY = this.getY(450)
    const gap = this.getX(150)
    const startX = this.gameWidth - this.getX(100)

    // 生成普通敌人
    const enemy1 = this.placeholderGenerator!.generateEnemy(
      'normal',
      startX,
      enemyY,
      '哥布林'
    )

    // 生成精英敌人
    const enemy2 = this.placeholderGenerator!.generateEnemy(
      'elite',
      startX - gap,
      enemyY,
      '精英哥布林'
    )

    // 生成Boss
    const enemy3 = this.placeholderGenerator!.generateEnemy(
      'boss',
      startX - gap * 2,
      enemyY,
      '哥布林Boss'
    )

    logger.log('敌人占位符生成完成')
  }

  /**
   * 示例3：生成进度条占位符
   */
  private exampleGenerateProgressBars(): void {
    logger.log('示例3：生成进度条占位符')

    const barY = this.getY(250)
    const barWidth = this.getX(400)
    const barHeight = this.getY(30)
    const barX = this.getX(200)

    // HP条 (75%)
    const hpBar = this.placeholderGenerator!.generateProgressBar(
      PlaceholderType.HP_BAR,
      barX,
      barY,
      barWidth,
      barHeight,
      0.75
    )

    // 护盾条 (50%)
    const shieldBar = this.placeholderGenerator!.generateProgressBar(
      PlaceholderType.SHIELD_BAR,
      barX,
      barY + barHeight + this.getY(10),
      barWidth,
      barHeight,
      0.5
    )

    // 经验条 (60%)
    const expBar = this.placeholderGenerator!.generateProgressBar(
      PlaceholderType.EXP_BAR,
      barX,
      barY + (barHeight + this.getY(10)) * 2,
      barWidth,
      barHeight,
      0.6
    )

    logger.log('进度条占位符生成完成')
  }

  /**
   * 示例4：生成按钮占位符
   */
  private exampleGenerateButtons(): void {
    logger.log('示例4：生成按钮占位符')

    const buttonWidth = this.getX(200)
    const buttonHeight = this.getY(80)
    const gap = this.getX(40)
    const startY = this.gameHeight - this.getY(150)

    // 投掷按钮
    const rollButton = this.placeholderGenerator!.generateButton(
      '投掷',
      this.gameWidth / 2 - buttonWidth / 2 - gap / 2,
      startY,
      buttonWidth,
      buttonHeight,
      () => {
        logger.log('投掷按钮被点击')
      }
    )

    // 重掷按钮
    const rerollButton = this.placeholderGenerator!.generateButton(
      '重掷',
      this.gameWidth / 2 + buttonWidth / 2 + gap / 2,
      startY,
      buttonWidth,
      buttonHeight,
      () => {
        logger.log('重掷按钮被点击')
      }
    )

    logger.log('按钮占位符生成完成')
  }

  /**
   * 示例5：生成材质图标占位符
   */
  private exampleGenerateMaterialIcons(): void {
    logger.log('示例5：生成材质图标占位符')

    const materials = ['IRON', 'STEEL', 'COPPER', 'SILVER', 'GOLD', 'DARK']
    const iconY = this.getY(550)
    const gap = this.getX(80)
    const totalWidth = materials.length * gap
    const startX = this.gameWidth / 2 - totalWidth / 2 + gap / 2

    materials.forEach((material, index) => {
      const iconX = startX + index * gap

      const icon = this.placeholderGenerator!.generateMaterialIcon(
        material,
        iconX,
        iconY
      )

      // 添加点击事件
      icon.setInteractive({ useHandCursor: true })
      icon.on('pointerdown', () => {
        logger.log(`材质图标 ${material} 被点击`)
      })
    })

    logger.log('材质图标占位符生成完成')
  }

  /**
   * 示例6：生成背景占位符
   */
  private exampleGenerateBackgrounds(): void {
    logger.log('示例6：生成背景占位符')

    // 战斗背景
    const battleBg = this.placeholderGenerator!.generate(
      PlaceholderType.BG_BATTLE,
      this.gameWidth / 2,
      this.gameHeight / 2
    )

    logger.log('背景占位符生成完成')
  }

  /**
   * 场景关闭时清理资源
   */
  shutdown(): void {
    logger.log('PlaceholderExampleScene shutting down...')

    // 清理占位符生成器
    if (this.placeholderGenerator) {
      this.placeholderGenerator.cleanup()
      this.placeholderGenerator = null
    }

    logger.log('PlaceholderExampleScene shutdown complete')
  }
}

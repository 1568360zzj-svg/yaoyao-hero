/**
 * 资源生成器测试场景
 * 演示如何使用生成的资源在 Phaser 游戏中
 */
import Phaser from 'phaser'
import { BaseScene } from './BaseScene'
import { logger } from '../utils/Logger'

export class AssetGeneratorTestScene extends BaseScene {
  private diceSprites: Phaser.GameObjects.Image[] = []
  private currentDiceFace: number = 1
  private isRolling: boolean = false

  constructor() {
    super({ key: 'AssetGeneratorTestScene' })
  }

  preload() {
    logger.log('[AssetGeneratorTestScene] 开始加载生成的资源...')

    // 加载骰子资源
    for (let i = 1; i <= 6; i++) {
      this.load.image(`dice_default_${i}`, 'src/assets/generated/dice_default_${i}.png')
    }

    // 加载骰子状态
    this.load.image('dice_selected', 'src/assets/generated/dice_selected.png')
    this.load.image('dice_locked', 'src/assets/generated/dice_locked.png')

    // 加载敌人资源
    this.load.image('enemy_goblin', 'src/assets/generated/enemy_goblin.png')
    this.load.image('enemy_goblin_elite', 'src/assets/generated/enemy_goblin_elite.png')
    this.load.image('enemy_goblin_boss', 'src/assets/generated/enemy_goblin_boss.png')

    // 加载背景资源
    this.load.image('menu_bg', 'src/assets/generated/menu_bg.png')
    this.load.image('battle_bg_chapter1', 'src/assets/generated/battle_bg_chapter1.png')

    // 加载 UI 图标
    this.load.image('btn_talent', 'src/assets/generated/btn_talent.png')
    this.load.image('btn_settings', 'src/assets/generated/btn_settings.png')
    this.load.image('ui_badge_normal', 'src/assets/generated/ui_badge_normal.png')
    this.load.image('ui_badge_elite', 'src/assets/generated/ui_badge_elite.png')
    this.load.image('ui_badge_boss', 'src/assets/generated/ui_badge_boss.png')

    logger.log('[AssetGeneratorTestScene] 资源加载完成')
  }

  create() {
    logger.log('[AssetGeneratorTestScene] 创建场景...')

    const { width, height } = this.scale

    // 添加背景
    const bg = this.add.image(0, 0, 'menu_bg').setOrigin(0, 0)
    bg.setDisplaySize(width, height)

    // 添加标题
    const title = this.add.text(width / 2, 50, '资源生成器测试', {
      fontSize: '32px',
      color: '#FFFFFF',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 4,
    })
    title.setOrigin(0.5)

    // 创建骰子展示区域
    this.createDiceSection(width / 2, 200)

    // 创建敌人展示区域
    this.createEnemySection(width / 2, 400)

    // 创建 UI 图标展示区域
    this.createUISection(width / 2, 600)

    // 添加返回按钮
    const backBtn = this.add.text(width / 2, height - 50, '返回菜单', {
      fontSize: '24px',
      color: '#FFFFFF',
      backgroundColor: '#333333',
      padding: { x: 20, y: 10 },
    })
    backBtn.setOrigin(0.5)
    backBtn.setInteractive({ useHandCursor: true })
    backBtn.on('pointerdown', () => {
      this.scene.start('MenuScene')
    })

    logger.log('[AssetGeneratorTestScene] 场景创建完成')
  }

  /**
   * 创建骰子展示区域
   */
  private createDiceSection(x: number, y: number) {
    // 添加标题
    const title = this.add.text(x, y - 60, '骰子资源', {
      fontSize: '24px',
      color: '#FFFFFF',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 3,
    })
    title.setOrigin(0.5)

    // 创建 5 个骰子
    const diceSpacing = 140
    const startX = x - (diceSpacing * 2)

    for (let i = 0; i < 5; i++) {
      const dice = this.add.image(startX + i * diceSpacing, y, `dice_default_${i + 1}`)
      dice.setScale(1.5)
      dice.setInteractive({ useHandCursor: true })

      // 点击骰子切换面
      dice.on('pointerdown', () => {
        this.rollDice(dice)
      })

      this.diceSprites.push(dice)
    }

    // 添加说明文字
    const hint = this.add.text(x, y + 80, '点击骰子可以切换面', {
      fontSize: '16px',
      color: '#CCCCCC',
    })
    hint.setOrigin(0.5)
  }

  /**
   * 创建敌人展示区域
   */
  private createEnemySection(x: number, y: number) {
    // 添加标题
    const title = this.add.text(x, y - 60, '敌人资源', {
      fontSize: '24px',
      color: '#FFFFFF',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 3,
    })
    title.setOrigin(0.5)

    // 创建敌人
    const enemySpacing = 150
    const startX = x - enemySpacing

    // 普通哥布林
    const goblin = this.add.image(startX, y, 'enemy_goblin')
    goblin.setScale(2)
    goblin.setInteractive({ useHandCursor: true })

    const goblinLabel = this.add.text(startX, y + 50, '普通哥布林', {
      fontSize: '14px',
      color: '#FFFFFF',
      stroke: '#000000',
      strokeThickness: 2,
    })
    goblinLabel.setOrigin(0.5)

    // 精英哥布林
    const elite = this.add.image(x, y, 'enemy_goblin_elite')
    elite.setScale(2)
    elite.setInteractive({ useHandCursor: true })

    const eliteLabel = this.add.text(x, y + 50, '精英哥布林', {
      fontSize: '14px',
      color: '#FFFFFF',
      stroke: '#000000',
      strokeThickness: 2,
    })
    eliteLabel.setOrigin(0.5)

    // Boss 哥布林
    const boss = this.add.image(startX + enemySpacing * 2, y, 'enemy_goblin_boss')
    boss.setScale(2)
    boss.setInteractive({ useHandCursor: true })

    const bossLabel = this.add.text(startX + enemySpacing * 2, y + 50, 'Boss 哥布林', {
      fontSize: '14px',
      color: '#FFFFFF',
      stroke: '#000000',
      strokeThickness: 2,
    })
    bossLabel.setOrigin(0.5)

    // 添加敌人动画效果
    this.tweens.add({
      targets: [goblin, elite, boss],
      y: y - 10,
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })
  }

  /**
   * 创建 UI 图标展示区域
   */
  private createUISection(x: number, y: number) {
    // 添加标题
    const title = this.add.text(x, y - 60, 'UI 图标资源', {
      fontSize: '24px',
      color: '#FFFFFF',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 3,
    })
    title.setOrigin(0.5)

    // 创建 UI 图标
    const iconSpacing = 100
    const startX = x - (iconSpacing * 2)

    // 天赋按钮
    const talentBtn = this.add.image(startX, y, 'btn_talent')
    talentBtn.setScale(1.5)
    talentBtn.setInteractive({ useHandCursor: true })

    const talentLabel = this.add.text(startX, y + 50, '天赋', {
      fontSize: '14px',
      color: '#FFFFFF',
      stroke: '#000000',
      strokeThickness: 2,
    })
    talentLabel.setOrigin(0.5)

    // 设置按钮
    const settingsBtn = this.add.image(x, y, 'btn_settings')
    settingsBtn.setScale(1.5)
    settingsBtn.setInteractive({ useHandCursor: true })

    const settingsLabel = this.add.text(x, y + 50, '设置', {
      fontSize: '14px',
      color: '#FFFFFF',
      stroke: '#000000',
      strokeThickness: 2,
    })
    settingsLabel.setOrigin(0.5)

    // 徽章
    const badgeNormal = this.add.image(startX + iconSpacing * 2, y, 'ui_badge_normal')
    badgeNormal.setScale(1.5)
    badgeNormal.setInteractive({ useHandCursor: true })

    const badgeLabel = this.add.text(startX + iconSpacing * 2, y + 50, '徽章', {
      fontSize: '14px',
      color: '#FFFFFF',
      stroke: '#000000',
      strokeThickness: 2,
    })
    badgeLabel.setOrigin(0.5)

    // 精英徽章
    const badgeElite = this.add.image(startX + iconSpacing * 3, y, 'ui_badge_elite')
    badgeElite.setScale(1.5)
    badgeElite.setInteractive({ useHandCursor: true })

    const badgeEliteLabel = this.add.text(startX + iconSpacing * 3, y + 50, '精英', {
      fontSize: '14px',
      color: '#FFFFFF',
      stroke: '#000000',
      strokeThickness: 2,
    })
    badgeEliteLabel.setOrigin(0.5)

    // Boss 徽章
    const badgeBoss = this.add.image(startX + iconSpacing * 4, y, 'ui_badge_boss')
    badgeBoss.setScale(1.5)
    badgeBoss.setInteractive({ useHandCursor: true })

    const badgeBossLabel = this.add.text(startX + iconSpacing * 4, y + 50, 'Boss', {
      fontSize: '14px',
      color: '#FFFFFF',
      stroke: '#000000',
      strokeThickness: 2,
    })
    badgeBossLabel.setOrigin(0.5)

    // 添加按钮悬停效果
    const buttons = [talentBtn, settingsBtn]
    buttons.forEach(btn => {
      btn.on('pointerover', () => {
        btn.setScale(1.7)
      })
      btn.on('pointerout', () => {
        btn.setScale(1.5)
      })
    })

    // 添加徽章悬停效果
    const badges = [badgeNormal, badgeElite, badgeBoss]
    badges.forEach(badge => {
      badge.on('pointerover', () => {
        badge.setScale(1.7)
      })
      badge.on('pointerout', () => {
        badge.setScale(1.5)
      })
    })
  }

  /**
   * 骰子滚动效果
   */
  private rollDice(dice: Phaser.GameObjects.Image) {
    if (this.isRolling) return

    this.isRolling = true

    // 随机滚动次数
    const rollCount = Phaser.Math.Between(5, 10)
    let currentRoll = 0

    const rollInterval = setInterval(() => {
      // 随机切换面
      const randomFace = Phaser.Math.Between(1, 6)
      dice.setTexture(`dice_default_${randomFace}`)

      currentRoll++

      if (currentRoll >= rollCount) {
        clearInterval(rollInterval)

        // 最终面
        const finalFace = Phaser.Math.Between(1, 6)
        dice.setTexture(`dice_default_${finalFace}`)

        // 添加完成动画
        this.tweens.add({
          targets: dice,
          scaleX: 1.8,
          scaleY: 1.8,
          duration: 100,
          yoyo: true,
          onComplete: () => {
            this.isRolling = false
          },
        })

        logger.log(`[AssetGeneratorTestScene] 骰子滚动完成，最终面: ${finalFace}`)
      }
    }, 100)
  }
}

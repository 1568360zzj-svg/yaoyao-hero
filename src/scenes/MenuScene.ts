/**
 * 菜单场景
 * 选关场景，显示6章50关网格布局
 */
import BaseScene from './BaseScene'
import { SceneType } from '@/types/SceneType'
import { dataManager } from '@utils/DataManager'
import { logger } from '@utils/Logger'
import { achievementSystem } from '@systems/AchievementSystem'
import type { AchievementConfig } from '@systems/AchievementSystem'

// 关卡配置接口
interface StageConfig {
  stage_id: string
  stage_name: string
  stage_type: 'NORMAL' | 'ELITE' | 'BOSS'
  max_rounds: number
  waves: any[]
}

interface ChapterConfig {
  chapter_id: number
  chapter_name: string
  environment_effect: any
  stages: StageConfig[]
}

interface StageConfigData {
  chapters: ChapterConfig[]
}

export default class MenuScene extends BaseScene {
  private currentChapter: number = 1
  private totalChapters: number = 5
  private levelsPerChapter: number = 10
  private chapterTabs: Phaser.GameObjects.Container[] = []
  private levelButtons: Phaser.GameObjects.Container[] = []
  private tutorialModal: Phaser.GameObjects.Container | null = null
  private achievementModal: Phaser.GameObjects.Container | null = null
  private achievementUnlockModal: Phaser.GameObjects.Container | null = null
  private stageConfig: StageConfigData | null = null
  private currentAchievementCategory: 'BATTLE' | 'PROGRESS' | 'COLLECTION' | 'MILESTONE' = 'BATTLE'

  constructor() {
    super('MenuScene')
  }

  async create() {
    super.create()

    // 加载关卡配置
    await this.loadStageConfig()

    // 创建背景
    this.createBackground()

    // 创建标题
    this.createTitle()

    // 创建资源信息栏（金币、宝石）
    this.createResourceBar()

    // 创建操作说明按钮
    this.createTutorialButton()

    // 创建章节标签
    this.createChapterTabs()

    // 创建关卡网格
    this.createLevelGrid()

    // 创建底部按钮（天赋、设置）
    this.createBottomButtons()

    // 不再在菜单场景启动引导，引导将在战斗场景中启动
    logger.log('MenuScene created successfully')
  }

  /**
   * 创建资源信息栏
   */
  private createResourceBar(): void {
    const playerData = dataManager.getPlayerData()

    // 金币显示
    const goldText = this.createText(
      this.gameWidth - this.getX(150),
      this.getY(100),
      `金币: ${playerData.gold}`,
      {
        fontSize: '20px',
        color: '#FFD700',
        fontStyle: 'bold',
      },
    )
    goldText.setOrigin(1, 0.5)

    // 宝石显示
    const gemsText = this.createText(
      this.gameWidth - this.getX(150),
      this.getY(140),
      `宝石: ${playerData.gems}`,
      {
        fontSize: '20px',
        color: '#00BFFF',
        fontStyle: 'bold',
      },
    )
    gemsText.setOrigin(1, 0.5)
  }

  /**
   * 创建操作说明按钮
   */
  private createTutorialButton(): void {
    const buttonWidth = this.getX(160)
    const buttonHeight = this.getY(60)
    const x = this.getX(80)
    const y = this.getY(100)

    const button = this.createButton(
      x,
      y,
      '操作说明',
      buttonWidth,
      buttonHeight,
      () => {
        this.showTutorialModal()
      },
      {
        backgroundColor: 0x4CAF50,
        hoverColor: 0x388E3C,
      },
    )
  }

  /**
   * 显示玩法说明弹窗
   */
  private showTutorialModal(): void {
    if (this.tutorialModal) {
      return // 弹窗已存在
    }

    const modalWidth = this.gameWidth * 0.85
    const modalHeight = this.gameHeight * 0.7
    const modalX = this.gameWidth / 2
    const modalY = this.gameHeight / 2

    // 创建弹窗容器
    const container = this.add.container(modalX, modalY)
    container.setDepth(1000)

    // 半透明遮罩背景
    const overlay = this.add.rectangle(
      0,
      0,
      this.gameWidth,
      this.gameHeight,
      0x000000,
      0.6,
    )
    overlay.setInteractive()

    // 弹窗背景
    const modalBg = this.add.graphics()
    modalBg.fillStyle(0x2c3e50, 0.95)
    modalBg.fillRoundedRect(-modalWidth / 2, -modalHeight / 2, modalWidth, modalHeight, 20)
    modalBg.lineStyle(3, 0x3498db, 1)
    modalBg.strokeRoundedRect(-modalWidth / 2, -modalHeight / 2, modalWidth, modalHeight, 20)

    // 弹窗标题
    const titleText = this.createText(
      0,
      -modalHeight / 2 + this.getY(50),
      '游戏玩法说明',
      {
        fontSize: '32px',
        color: '#ffffff',
        fontStyle: 'bold',
      },
    )
    titleText.setOrigin(0.5)

    // 玩法说明内容
    const contentY = -modalHeight / 2 + this.getY(120)
    const lineHeight = this.getY(40)
    const tutorialTexts = [
      '1. 点击已解锁关卡开始战斗',
      '2. 战斗中投掷骰子，达成骰型提升伤害',
      '3. 每回合有3次重掷机会',
      '4. 长按骰子可锁定，锁定后不参与重掷',
      '5. 击败所有敌人即可通关',
      '6. 通关获得金币和经验，升级获得强化',
      '7. 精英关难度较高，Boss关有特殊机制',
      '8. 使用金币解锁天赋，提升战斗力',
    ]

    tutorialTexts.forEach((text, index) => {
      const textObj = this.createText(
        -modalWidth / 2 + this.getX(40),
        contentY + index * lineHeight,
        text,
        {
          fontSize: '18px',
          color: '#ecf0f1',
        },
      )
      textObj.setOrigin(0, 0)
    })

    // 关闭按钮
    const closeButtonWidth = this.getX(200)
    const closeButtonHeight = this.getY(60)
    const closeButtonY = modalHeight / 2 - this.getY(60)

    const closeButton = this.createButton(
      0,
      closeButtonY,
      '关闭',
      closeButtonWidth,
      closeButtonHeight,
      () => {
        this.hideTutorialModal()
      },
      {
        backgroundColor: 0xe74c3c,
        hoverColor: 0xc0392b,
      },
    )

    // 添加所有元素到容器
    container.add([overlay, modalBg, titleText, closeButton])

    // 添加文本元素（需要单独添加，因为createText返回的是Text对象）
    tutorialTexts.forEach((text, index) => {
      const textObj = this.createText(
        -modalWidth / 2 + this.getX(40),
        contentY + index * lineHeight,
        text,
        {
          fontSize: '18px',
          color: '#ecf0f1',
        },
      )
      textObj.setOrigin(0, 0)
      container.add(textObj)
    })

    // 弹窗入场动画
    container.setScale(0)
    this.tweens.add({
      targets: container,
      scaleX: 1,
      scaleY: 1,
      duration: 300,
      ease: 'Back.easeOut',
    })

    this.tutorialModal = container
  }

  /**
   * 隐藏玩法说明弹窗
   */
  private hideTutorialModal(): void {
    if (!this.tutorialModal) {
      return
    }

    this.tweens.add({
      targets: this.tutorialModal,
      scaleX: 0,
      scaleY: 0,
      duration: 200,
      ease: 'Back.easeIn',
      onComplete: () => {
        if (this.tutorialModal) {
          this.tutorialModal.destroy()
          this.tutorialModal = null
        }
      },
    })
  }

  /**
   * 加载关卡配置
   */
  private async loadStageConfig(): Promise<void> {
    try {
      const response = await fetch('./config/stage_config.json')
      this.stageConfig = await response.json()
      logger.log('[MenuScene] Stage config loaded:', this.stageConfig)
    } catch (error) {
      console.error('[MenuScene] Failed to load stage config:', error)
      this.stageConfig = null
    }
  }

  /**
   * 获取关卡配置
   */
  private getStageConfig(chapter: number, level: number): StageConfig | null {
    if (!this.stageConfig) {
      return null
    }

    const chapterConfig = this.stageConfig.chapters.find((ch) => ch.chapter_id === chapter)
    if (!chapterConfig) {
      return null
    }

    const stageConfig = chapterConfig.stages.find((stage) => stage.stage_id === `${chapter}-${level}`)
    return stageConfig || null
  }

  /**
   * 创建背景
   */
  private createBackground(): void {
    this.add.rectangle(
      this.gameWidth / 2,
      this.gameHeight / 2,
      this.gameWidth,
      this.gameHeight,
      0x1a1a2e,
    )
  }

  /**
   * 创建标题
   */
  private createTitle(): void {
    const titleText = this.add.text(this.gameWidth / 2, this.getY(100), '英雄摇一摇', {
      fontSize: '48px',
      color: '#ffffff',
      fontStyle: 'bold',
    })
    titleText.setOrigin(0.5)
  }

  /**
   * 创建章节标签
   */
  private createChapterTabs(): void {
    const tabWidth = this.getX(100)
    const tabHeight = this.getY(60)
    const startX = this.gameWidth / 2 - ((this.totalChapters - 1) * tabWidth) / 2
    const startY = this.getY(200)

    for (let i = 1; i <= this.totalChapters; i++) {
      // 获取章节名称
      const chapterName = this.getChapterName(i)
      const tabText = chapterName || `第${i}章`

      const tab = this.createTab(
        startX + (i - 1) * tabWidth,
        startY,
        tabWidth,
        tabHeight,
        tabText,
        i === this.currentChapter,
        () => {
          this.switchChapter(i)
        },
      )
      this.chapterTabs.push(tab)
    }
  }

  /**
   * 获取章节名称
   */
  private getChapterName(chapter: number): string | null {
    if (!this.stageConfig) {
      return null
    }

    const chapterConfig = this.stageConfig.chapters.find((ch) => ch.chapter_id === chapter)
    return chapterConfig?.chapter_name || null
  }

  /**
   * 切换章节
   */
  private switchChapter(chapter: number): void {
    this.currentChapter = chapter

    // 更新标签状态
    this.chapterTabs.forEach((tab, index) => {
      ;(tab as any).setActive(index + 1 === chapter)
    })

    // 重新创建关卡网格
    this.createLevelGrid()
  }

  /**
   * 创建关卡网格
   */
  private createLevelGrid(): void {
    // 清除旧的关卡按钮
    this.levelButtons.forEach((button) => {
      button.destroy()
    })
    this.levelButtons = []

    const gridCols = 5
    const gridRows = 10
    const buttonWidth = this.getX(120)
    const buttonHeight = this.getY(120)
    const gapX = this.getX(20)
    const gapY = this.getY(20)
    const startX = this.gameWidth / 2 - ((gridCols - 1) * (buttonWidth + gapX)) / 2
    const startY = this.getY(320)

    for (let row = 0; row < gridRows; row++) {
      for (let col = 0; col < gridCols; col++) {
        const levelNumber = row * gridCols + col + 1
        const x = startX + col * (buttonWidth + gapX)
        const y = startY + row * (buttonHeight + gapY)
        
        logger.log(`[MenuScene] Creating button for level ${levelNumber} at (${x}, ${y})`)
        
        const button = this.createLevelButton(x, y, buttonWidth, buttonHeight, levelNumber)
        this.levelButtons.push(button)
      }
    }
  }

  /**
   * 创建关卡按钮
   */
  private createLevelButton(
    x: number,
    y: number,
    width: number,
    height: number,
    levelNumber: number,
  ): Phaser.GameObjects.Container {
    // 从DataManager读取关卡解锁状态
    const isUnlocked = dataManager.isLevelUnlocked(this.currentChapter, levelNumber)
    const isCompleted = dataManager.isLevelCompleted(this.currentChapter, levelNumber)

    // 从关卡配置读取关卡信息
    const stageConfig = this.getStageConfig(this.currentChapter, levelNumber)
    const stageName = stageConfig?.stage_name || `关卡${levelNumber}`
    const stageType = stageConfig?.stage_type || 'NORMAL'

    // 根据配置判断关卡类型
    const isElite = stageType === 'ELITE'
    const isBoss = stageType === 'BOSS'

    // 按钮背景
    const bgColor = isUnlocked ? (isCompleted ? 0x4CAF50 : 0x2196F3) : 0x666666
    const bg = this.add.graphics()
    bg.fillStyle(bgColor, 1)
    bg.fillRoundedRect(-width / 2, -height / 2, width, height, 12)

    // 关卡编号
    const levelText = this.createText(0, -height / 4, `${this.currentChapter}-${levelNumber}`, {
      fontSize: '20px',
      color: '#ffffff',
      fontStyle: 'bold',
    })
    levelText.setOrigin(0.5)

    // 关卡状态
    let statusText = ''
    if (isCompleted) {
      statusText = '★已通关'
    } else if (isUnlocked) {
      statusText = '未通关'
    } else {
      statusText = '未解锁'
    }

    const statusObj = this.createText(0, height / 4, statusText, {
      fontSize: '16px',
      color: isCompleted ? '#FFD700' : '#ffffff',
    })
    statusObj.setOrigin(0.5)

    // 精英/Boss角标
    if (isElite || isBoss) {
      const badgeColor = isBoss ? 0xFF4444 : 0xFF9800
      const badge = this.add.graphics()
      badge.fillStyle(badgeColor, 1)
      badge.fillRoundedRect(-width / 2, -height / 2, 40, 24, 6)

      const badgeText = this.createText(-width / 2 + 20, -height / 2 + 12, isBoss ? 'BOSS' : '精英', {
        fontSize: '12px',
        color: '#ffffff',
        fontStyle: 'bold',
      })
      badgeText.setOrigin(0.5)

      const container = this.add.container(x, y, [bg, levelText, statusObj, badge, badgeText])
      container.setDepth(500)
      this.enableContainerInteraction(container, width, height)

      // 点击事件
      container.on('pointerdown', () => {
        if (isUnlocked) {
          this.startLevel(levelNumber)
        } else {
          this.showLockedAnimation(container)
        }
      })

      return container
    }

    const container = this.add.container(x, y, [bg, levelText, statusObj])
    container.setDepth(500)
    this.enableContainerInteraction(container, width, height)

    // 点击事件
    container.on('pointerdown', () => {
      logger.log(`[MenuScene] Button clicked: level ${levelNumber}, isUnlocked: ${isUnlocked}`)
      
      if (isUnlocked) {
        logger.log(`[MenuScene] Starting level ${levelNumber}`)
        this.startLevel(levelNumber)
      } else {
        logger.log(`[MenuScene] Level ${levelNumber} is locked, showing animation`)
        this.showLockedAnimation(container)
      }
    })

    return container
  }

  /**
   * 开始关卡
   */
  private startLevel(levelNumber: number): void {
    try {
      logger.log(`[MenuScene] Starting level ${this.currentChapter}-${levelNumber}`)
      
      // 检查关卡是否已解锁
      const isUnlocked = dataManager.isLevelUnlocked(this.currentChapter, levelNumber)
      logger.log(`[MenuScene] Level ${this.currentChapter}-${levelNumber} unlocked: ${isUnlocked}`)
      
      if (!isUnlocked) {
        logger.warn(`[MenuScene] Level ${this.currentChapter}-${levelNumber} is not unlocked`)
        return
      }

      // 获取关卡配置
      const stageConfig = this.getStageConfig(this.currentChapter, levelNumber)
      logger.log(`[MenuScene] Stage config:`, stageConfig)

      // 跳转到战斗场景，传递关卡配置
      logger.log(`[MenuScene] Switching to BattleScene with data:`, {
        chapter: this.currentChapter,
        level: levelNumber,
        stageConfig: stageConfig,
      })
      
      this.goToScene(SceneType.BATTLE, {
        chapter: this.currentChapter,
        level: levelNumber,
        stageConfig: stageConfig,
      })
    } catch (error) {
      logger.error('[MenuScene] Error in startLevel:', error)
    }
  }

  /**
   * 显示锁定动画
   */
  private showLockedAnimation(container: Phaser.GameObjects.Container): void {
    this.tweens.add({
      targets: container,
      x: container.x + 10,
      duration: 50,
      yoyo: true,
      repeat: 3,
      ease: 'Power2',
    })
  }

  /**
   * 创建底部按钮
   */
  private createBottomButtons(): void {
    const buttonWidth = this.getX(200)
    const buttonHeight = this.getY(80)
    const gap = this.getX(40)
    const startX = this.gameWidth / 2 - gap
    const startY = this.gameHeight - this.getY(150)

    // 天赋按钮
    const talentButton = this.createButton(
      startX - buttonWidth - gap,
      startY,
      '天赋',
      buttonWidth,
      buttonHeight,
      () => {
        this.goToScene(SceneType.TALENT)
      },
      {
        backgroundColor: 0x9C27B0,
        hoverColor: 0x7B1FA2,
      },
    )

    // 成就按钮
    const achievementButton = this.createButton(
      startX,
      startY,
      '成就',
      buttonWidth,
      buttonHeight,
      () => {
        this.showAchievementModal()
      },
      {
        backgroundColor: 0xFF9800,
        hoverColor: 0xF57C00,
      },
    )

    // 设置按钮
    const settingsButton = this.createButton(
      startX + buttonWidth + gap,
      startY,
      '设置',
      buttonWidth,
      buttonHeight,
      () => {
        this.goToScene(SceneType.SETTINGS)
      },
      {
        backgroundColor: 0x607D8B,
        hoverColor: 0x455A64,
      },
    )

    // 测试按钮（仅在开发模式下显示）
    if (import.meta.env.DEV) {
      const testButton = this.createButton(
        startX + buttonWidth * 2 + gap * 2,
        startY,
        '测试',
        buttonWidth,
        buttonHeight,
        () => {
          this.goToScene(SceneType.SCENE_TRANSITION_TEST)
        },
        {
          backgroundColor: 0xFF9800,
          hoverColor: 0xF57C00,
        },
      )

      // 添加场景切换测试按钮
      const transitionTestButton = this.createButton(
        startX + buttonWidth * 3 + gap * 3,
        startY,
        '场景测试',
        buttonWidth,
        buttonHeight,
        () => {
          this.runSceneTransitionTests()
        },
        {
          backgroundColor: 0x9C27B0,
          hoverColor: 0x7B1FA2,
        },
      )
    }
  }

  /**
   * 显示成就弹窗
   */
  private showAchievementModal(): void {
    if (this.achievementModal) {
      logger.log('[MenuScene] Achievement modal already exists, skipping')
      return // 弹窗已存在
    }

    logger.log('[MenuScene] Opening achievement modal')

    const modalWidth = this.gameWidth * 0.9
    const modalHeight = this.gameHeight * 0.8
    const modalX = this.gameWidth / 2
    const modalY = this.gameHeight / 2

    // 创建弹窗容器
    const container = this.add.container(modalX, modalY)
    container.setDepth(1000)

    // 半透明遮罩背景
    const overlay = this.add.rectangle(
      0,
      0,
      this.gameWidth,
      this.gameHeight,
      0x000000,
      0.7,
    )
    overlay.setInteractive()

    // 弹窗背景
    const modalBg = this.add.graphics()
    modalBg.fillStyle(0x1a1a2e, 0.98)
    modalBg.fillRoundedRect(-modalWidth / 2, -modalHeight / 2, modalWidth, modalHeight, 20)
    modalBg.lineStyle(3, 0xFF9800, 1)
    modalBg.strokeRoundedRect(-modalWidth / 2, -modalHeight / 2, modalWidth, modalHeight, 20)

    // 弹窗标题
    const titleText = this.createText(
      0,
      -modalHeight / 2 + this.getY(50),
      '成就系统',
      {
        fontSize: '36px',
        color: '#FF9800',
        fontStyle: 'bold',
      },
    )
    titleText.setOrigin(0.5)

    // 成就统计信息
    const stats = achievementSystem.getStatistics()
    const statsText = this.createText(
      0,
      -modalHeight / 2 + this.getY(100),
      `已完成: ${stats.unlocked}/${stats.total} (${stats.completionRate}%)`,
      {
        fontSize: '18px',
        color: '#ffffff',
      },
    )
    statsText.setOrigin(0.5)

    // 分类标签
    const categories = [
      { key: 'BATTLE', name: '战斗' },
      { key: 'PROGRESS', name: '进度' },
      { key: 'COLLECTION', name: '收集' },
      { key: 'MILESTONE', name: '里程碑' },
    ]

    const tabWidth = this.getX(120)
    const tabHeight = this.getY(50)
    const tabStartX = -modalWidth / 2 + this.getX(20)
    const tabY = -modalHeight / 2 + this.getY(160)

    categories.forEach((category, index) => {
      const tabX = tabStartX + index * (tabWidth + this.getX(10))
      const isActive = category.key === this.currentAchievementCategory

      const tabBg = this.add.graphics()
      const bgColor = isActive ? 0xFF9800 : 0x34495e
      tabBg.fillStyle(bgColor, 1)
      tabBg.fillRoundedRect(-tabWidth / 2, -tabHeight / 2, tabWidth, tabHeight, 8)

      const tabText = this.createText(0, 0, category.name, {
        fontSize: '16px',
        color: '#ffffff',
        fontStyle: isActive ? 'bold' : 'normal',
      })
      tabText.setOrigin(0.5)

      const tabContainer = this.add.container(tabX, tabY, [tabBg, tabText])
      this.enableContainerInteraction(tabContainer, tabWidth, tabHeight)

      tabContainer.on('pointerdown', () => {
        logger.log(`[MenuScene] Chapter tab clicked: ${category.name}`)
        this.switchAchievementCategory(category.key as any)
      })

      container.add(tabContainer)
    })

    // 成就列表容器
    const listContainer = this.add.container(0, 0)
    const listY = tabY + this.getY(80)
    const listHeight = modalHeight - this.getY(300)
    const listWidth = modalWidth - this.getX(80)

    // 显示当前分类的成就
    this.displayAchievementsInList(listContainer, listWidth, listHeight, listY)

    // 关闭按钮
    const closeButtonWidth = this.getX(150)
    const closeButtonHeight = this.getY(50)
    const closeButtonY = modalHeight / 2 - this.getY(60)

    const closeButton = this.createButton(
      0,
      closeButtonY,
      '关闭',
      closeButtonWidth,
      closeButtonHeight,
      () => {
        this.hideAchievementModal()
      },
      {
        backgroundColor: 0xe74c3c,
        hoverColor: 0xc0392b,
      },
    )

    // 添加所有元素到容器
    container.add([overlay, modalBg, titleText, statsText, listContainer, closeButton])

    // 弹窗入场动画
    container.setScale(0)
    this.tweens.add({
      targets: container,
      scaleX: 1,
      scaleY: 1,
      duration: 300,
      ease: 'Back.easeOut',
    })

    this.achievementModal = container
  }

  /**
   * 切换成就分类
   */
  private switchAchievementCategory(category: 'BATTLE' | 'PROGRESS' | 'COLLECTION' | 'MILESTONE'): void {
    logger.log(`[MenuScene] Switching achievement category to: ${category}`)
    logger.log(`[MenuScene] Current category: ${this.currentAchievementCategory}`)
    
    this.currentAchievementCategory = category
    
    // 重新显示成就弹窗
    this.hideAchievementModal()
    this.time.delayedCall(200, () => {
      this.showAchievementModal()
    })
  }

  /**
   * 在列表中显示成就
   */
  private displayAchievementsInList(
    container: Phaser.GameObjects.Container,
    width: number,
    height: number,
    startY: number,
  ): void {
    // 清空容器
    container.removeAll()

    const achievements = achievementSystem.getAchievementsByCategory(this.currentAchievementCategory)
    const itemHeight = this.getY(100)
    const gap = this.getY(15)
    const maxItems = Math.floor(height / (itemHeight + gap))

    // 滚动容器
    const scrollContainer = this.add.container(0, startY)

    achievements.forEach((achievement, index) => {
      if (index >= maxItems) return

      const itemY = index * (itemHeight + gap)
      const isUnlocked = achievementSystem.isUnlocked(achievement.id)
      const progress = achievementSystem.getProgress(achievement.id)
      const target = typeof achievement.condition.target === 'number' ? achievement.condition.target : 1
      const progressPercent = Math.min(100, Math.floor((progress / target) * 100))

      // 成就项背景
      const itemBg = this.add.graphics()
      const bgColor = isUnlocked ? 0x2ECC71 : 0x34495e
      itemBg.fillStyle(bgColor, 0.9)
      itemBg.fillRoundedRect(-width / 2, -itemHeight / 2, width, itemHeight, 10)

      // 稀有度边框
      const rarityColors = {
        COMMON: 0x95a5a6,
        UNCOMMON: 0x2ecc71,
        RARE: 0x3498db,
        EPIC: 0x9b59b6,
        LEGENDARY: 0xf39c12,
      }
      itemBg.lineStyle(3, rarityColors[achievement.rarity], 1)
      itemBg.strokeRoundedRect(-width / 2, -itemHeight / 2, width, itemHeight, 10)

      // 成就名称
      const nameText = this.createText(
        -width / 2 + this.getX(20),
        -itemHeight / 4,
        achievement.name,
        {
          fontSize: '20px',
          color: isUnlocked ? '#ffffff' : '#bdc3c7',
          fontStyle: 'bold',
        },
      )
      nameText.setOrigin(0, 0.5)

      // 成就描述
      const descText = this.createText(
        -width / 2 + this.getX(20),
        itemHeight / 4,
        achievement.description,
        {
          fontSize: '14px',
          color: isUnlocked ? '#ecf0f1' : '#7f8c8d',
        },
      )
      descText.setOrigin(0, 0.5)

      // 进度条背景
      const progressBarBg = this.add.graphics()
      progressBarBg.fillStyle(0x2c3e50, 1)
      progressBarBg.fillRoundedRect(
        -width / 2 + this.getX(20),
        itemHeight / 2 - this.getY(20),
        width - this.getX(180),
        this.getY(10),
        5,
      )

      // 进度条
      const progressBar = this.add.graphics()
      const progressColor = isUnlocked ? 0x2ECC71 : 0x3498db
      progressBar.fillStyle(progressColor, 1)
      progressBar.fillRoundedRect(
        -width / 2 + this.getX(20),
        itemHeight / 2 - this.getY(20),
        (width - this.getX(180)) * (progressPercent / 100),
        this.getY(10),
        5,
      )

      // 进度文本
      const progressText = this.createText(
        width / 2 - this.getX(20),
        itemHeight / 2 - this.getY(20),
        `${progress}/${target}`,
        {
          fontSize: '14px',
          color: '#ffffff',
        },
      )
      progressText.setOrigin(1, 0.5)

      // 奖励文本
      const rewardText = this.createText(
        width / 2 - this.getX(20),
        -itemHeight / 4,
        achievement.reward.description,
        {
          fontSize: '14px',
          color: '#f1c40f',
          fontStyle: 'bold',
        },
      )
      rewardText.setOrigin(1, 0.5)

      // 状态标签
      const statusText = this.createText(
        width / 2 - this.getX(20),
        itemHeight / 4,
        isUnlocked ? '已解锁' : `${progressPercent}%`,
        {
          fontSize: '14px',
          color: isUnlocked ? '#2ECC71' : '#e74c3c',
          fontStyle: 'bold',
        },
      )
      statusText.setOrigin(1, 0.5)

      const itemContainer = this.add.container(0, itemY, [
        itemBg,
        nameText,
        descText,
        progressBarBg,
        progressBar,
        progressText,
        rewardText,
        statusText,
      ])

      scrollContainer.add(itemContainer)
    })

    container.add(scrollContainer)
  }

  /**
   * 隐藏成就弹窗
   */
  private hideAchievementModal(): void {
    if (!this.achievementModal) {
      return
    }

    logger.log('[MenuScene] Closing achievement modal')

    this.tweens.add({
      targets: this.achievementModal,
      scaleX: 0,
      scaleY: 0,
      duration: 200,
      ease: 'Back.easeIn',
      onComplete: () => {
        if (this.achievementModal) {
          this.achievementModal.destroy()
          this.achievementModal = null
        }
      },
    })
  }

  /**
   * 显示成就解锁提示
   */
  public showAchievementUnlock(achievementId: string): void {
    const config = achievementSystem.getAchievementConfig(achievementId)
    if (!config) {
      logger.warn(`[MenuScene] Achievement config not found: ${achievementId}`)
      return
    }

    logger.log(`[MenuScene] Showing achievement unlock: ${config.name}`)

    // 如果已有解锁提示显示中，等待一段时间后再显示新的
    if (this.achievementUnlockModal) {
      this.time.delayedCall(3000, () => {
        this.showAchievementUnlock(achievementId)
      })
      return
    }

    const modalWidth = this.getX(400)
    const modalHeight = this.getY(150)
    const modalX = this.gameWidth / 2
    const modalY = this.getY(200)

    // 创建弹窗容器
    const container = this.add.container(modalX, modalY)
    container.setDepth(2000)

    // 弹窗背景
    const modalBg = this.add.graphics()
    modalBg.fillStyle(0x1a1a2e, 0.95)
    modalBg.fillRoundedRect(-modalWidth / 2, -modalHeight / 2, modalWidth, modalHeight, 15)

    // 稀有度边框
    const rarityColors = {
      COMMON: 0x95a5a6,
      UNCOMMON: 0x2ecc71,
      RARE: 0x3498db,
      EPIC: 0x9b59b6,
      LEGENDARY: 0xf39c12,
    }
    modalBg.lineStyle(4, rarityColors[config.rarity], 1)
    modalBg.strokeRoundedRect(-modalWidth / 2, -modalHeight / 2, modalWidth, modalHeight, 15)

    // 成就图标占位
    const iconBg = this.add.graphics()
    iconBg.fillStyle(rarityColors[config.rarity], 0.3)
    iconBg.fillCircle(-modalWidth / 2 + this.getY(60), 0, this.getY(40))

    // 成就名称
    const nameText = this.createText(
      -modalWidth / 2 + this.getY(120),
      -modalHeight / 4,
      '成就解锁！',
      {
        fontSize: '24px',
        color: '#FF9800',
        fontStyle: 'bold',
      },
    )
    nameText.setOrigin(0, 0.5)

    // 成就标题
    const titleText = this.createText(
      -modalWidth / 2 + this.getY(120),
      0,
      config.name,
      {
        fontSize: '20px',
        color: '#ffffff',
        fontStyle: 'bold',
      },
    )
    titleText.setOrigin(0, 0.5)

    // 奖励文本
    const rewardText = this.createText(
      -modalWidth / 2 + this.getY(120),
      modalHeight / 4,
      config.reward.description,
      {
        fontSize: '16px',
        color: '#f1c40f',
      },
    )
    rewardText.setOrigin(0, 0.5)

    // 添加所有元素到容器
    container.add([modalBg, iconBg, nameText, titleText, rewardText])

    // 弹窗入场动画
    container.setScale(0)
    container.setAlpha(0)
    this.tweens.add({
      targets: container,
      scaleX: 1,
      scaleY: 1,
      alpha: 1,
      duration: 400,
      ease: 'Back.easeOut',
    })

    // 3秒后自动关闭
    this.time.delayedCall(3000, () => {
      this.hideAchievementUnlock()
    })

    this.achievementUnlockModal = container
  }

  /**
   * 隐藏成就解锁提示
   */
  private hideAchievementUnlock(): void {
    if (!this.achievementUnlockModal) {
      return
    }

    this.tweens.add({
      targets: this.achievementUnlockModal,
      alpha: 0,
      y: this.achievementUnlockModal.y - this.getY(50),
      duration: 300,
      ease: 'Power2',
      onComplete: () => {
        if (this.achievementUnlockModal) {
          this.achievementUnlockModal.destroy()
          this.achievementUnlockModal = null
        }
      },
    })
  }

  /**
   * 场景关闭时清理资源
   */
  shutdown(): void {
    logger.log('[MenuScene] Shutting down...')

    // 清理弹窗
    if (this.tutorialModal) {
      this.tutorialModal.destroy()
      this.tutorialModal = null
    }

    // 清理成就弹窗
    if (this.achievementModal) {
      this.achievementModal.destroy()
      this.achievementModal = null
    }

    // 清理成就解锁提示
    if (this.achievementUnlockModal) {
      this.achievementUnlockModal.destroy()
      this.achievementUnlockModal = null
    }

    // 清理章节标签
    this.chapterTabs.forEach(tab => tab.destroy())
    this.chapterTabs = []

    // 清理关卡按钮
    this.levelButtons.forEach(button => button.destroy())
    this.levelButtons = []

    logger.log('[MenuScene] Shutdown complete')
  }

  /**
   * 运行场景切换测试
   */
  private async runSceneTransitionTests(): Promise<void> {
    logger.log('========== 开始场景切换测试 ==========')

    try {
      // 测试1: MenuScene -> BattleScene
      logger.log('测试1: MenuScene -> BattleScene (CIRCLE过渡)')
      await this.delay(1000)
      this.goToScene(SceneType.BATTLE, { chapter: 1, level: 1 }, {
        type: 'CIRCLE',
        duration: 500,
        ease: 'Cubic.easeInOut',
      })

      // 等待一段时间后返回
      await this.delay(2000)
    } catch (error) {
      logger.error(`场景切换测试错误: ${error}`)
    }
  }

  /**
   * 延迟函数
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => {
      this.time.delayedCall(ms, () => {
        resolve()
      })
    })
  }
}

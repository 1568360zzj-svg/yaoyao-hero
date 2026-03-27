/**
 * 天赋场景
 * 显示3条天赋树：命运、战斗、材质
 */
import BaseScene from './BaseScene'
import { SceneType } from '@/types/SceneType'
import { dataManager } from '@utils/DataManager'
import { logger } from '@utils/Logger'

export default class TalentScene extends BaseScene {
  private currentTab: string = 'fate' // fate, battle, material
  private tabs: Phaser.GameObjects.Container[] = []
  private talentNodes: Phaser.GameObjects.Container[] = []

  constructor() {
    super('TalentScene')
  }

  create() {
    super.create()

    // 创建背景
    this.createBackground()

    // 创建顶部栏
    this.createTopBar()

    // 创建标签页
    this.createTabs()

    // 创建天赋树
    this.createTalentTree()

    // 创建底部信息栏
    this.createBottomBar()

    logger.log('TalentScene created successfully')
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
   * 创建顶部栏
   */
  private createTopBar(): void {
    // 返回按钮
    const backButton = this.createButton(
      this.getX(80),
      this.getY(60),
      '返回',
      this.getX(120),
      this.getY(60),
      () => {
        this.goToScene(SceneType.MENU)
      },
      {
        backgroundColor: 0x607D8B,
        hoverColor: 0x455A64,
        fontSize: '24px',
      },
    )

    // 标题
    const titleText = this.createText(this.gameWidth / 2, this.getY(60), '天赋树', {
      fontSize: '32px',
      color: '#ffffff',
      fontStyle: 'bold',
    })
    titleText.setOrigin(0.5)

    // 天赋点数显示
    const talentData = dataManager.getTalentData()
    const talentPoints = talentData.talentPoints
    const pointsText = this.createText(
      this.gameWidth - this.getX(80),
      this.getY(60),
      `天赋点: ${talentPoints}`,
      {
        fontSize: '24px',
        color: '#FFD700',
        fontStyle: 'bold',
      },
    )
    pointsText.setOrigin(1, 0.5)
    pointsText.setName('talentPointsText')
  }

  /**
   * 创建标签页
   */
  private createTabs(): void {
    const tabWidth = this.getX(150)
    const tabHeight = this.getY(60)
    const gap = this.getX(20)
    const startX = this.gameWidth / 2 - ((3 - 1) * (tabWidth + gap)) / 2
    const startY = this.getY(150)

    const tabConfigs = [
      { key: 'fate', label: '命运', color: 0x9C27B0 },
      { key: 'battle', label: '战斗', color: 0xF44336 },
      { key: 'material', label: '材质', color: 0xFF9800 },
    ]

    tabConfigs.forEach((config, index) => {
      const tab = this.createTab(
        startX + index * (tabWidth + gap),
        startY,
        tabWidth,
        tabHeight,
        config.label,
        config.key === this.currentTab,
        () => {
          this.switchTab(config.key)
        },
      )
      this.tabs.push(tab)
    })
  }

  /**
   * 切换标签页
   */
  private switchTab(tabKey: string): void {
    this.currentTab = tabKey

    // 更新标签状态
    this.tabs.forEach((tab, index) => {
      const tabKeys = ['fate', 'battle', 'material']
      ;(tab as any).setActive(tabKeys[index] === tabKey)
    })

    // 重新创建天赋树
    this.createTalentTree()
  }

  /**
   * 创建天赋树
   */
  private createTalentTree(): void {
    // 清除旧的天赋节点
    this.talentNodes.forEach((node) => {
      node.destroy()
    })
    this.talentNodes = []

    const treeConfig = this.getTreeConfig()
    const nodeWidth = this.getX(100)
    const nodeHeight = this.getY(100)
    const gapX = this.getX(30)
    const gapY = this.getY(40)

    // 创建5层节点
    for (let layer = 0; layer < 5; layer++) {
      const nodesInLayer = treeConfig[layer]
      const layerWidth = nodesInLayer * nodeWidth + (nodesInLayer - 1) * gapX
      const startX = this.gameWidth / 2 - layerWidth / 2 + nodeWidth / 2
      const startY = this.getY(280) + layer * (nodeHeight + gapY)

      for (let i = 0; i < nodesInLayer; i++) {
        const x = startX + i * (nodeWidth + gapX)
        const y = startY

        const node = this.createTalentNode(x, y, nodeWidth, nodeHeight, layer, i)
        this.talentNodes.push(node)

        // 绘制连线（连接到上一层的节点）
        if (layer > 0) {
          this.drawConnection(x, y, layer, i, treeConfig, nodeWidth, nodeHeight, gapX, gapY)
        }
      }
    }
  }

  /**
   * 获取当前天赋树配置
   */
  private getTreeConfig(): number[] {
    switch (this.currentTab) {
      case 'fate':
        return [1, 2, 3, 4, 5] // 命运线：每层递增
      case 'battle':
        return [2, 3, 4, 3, 2] // 战斗线：中间多
      case 'material':
        return [1, 3, 5, 3, 1] // 材质线：中间最多
      default:
        return [1, 2, 3, 4, 5]
    }
  }

  /**
   * 创建天赋节点
   */
  private createTalentNode(
    x: number,
    y: number,
    width: number,
    height: number,
    layer: number,
    index: number,
  ): Phaser.GameObjects.Container {
    const talentData = dataManager.getTalentData()
    const talentId = `${this.currentTab}_${layer}_${index}`

    // 检查天赋是否已解锁
    const isUnlocked = talentData.unlockedTalents.includes(talentId)

    // 检查是否可以解锁
    const canUnlock = this.canUnlockTalent(layer, index)

    // 节点背景
    const bgColor = isUnlocked ? 0x4CAF50 : canUnlock ? 0x2196F3 : 0x666666
    const bg = this.add.graphics()
    bg.fillStyle(bgColor, 1)
    bg.fillCircle(0, 0, width / 2)

    // 节点边框
    if (isUnlocked || canUnlock) {
      bg.lineStyle(3, 0xFFD700, 1)
      bg.strokeCircle(0, 0, width / 2)
    }

    // 节点图标（这里用文本代替）
    const iconText = this.createText(0, 0, `${layer + 1}-${index + 1}`, {
      fontSize: '16px',
      color: '#ffffff',
      fontStyle: 'bold',
    })
    iconText.setOrigin(0.5)

    // 节点名称
    const nameText = this.createText(0, height / 2 + 20, `天赋${layer + 1}-${index + 1}`, {
      fontSize: '14px',
      color: '#ffffff',
    })
    nameText.setOrigin(0.5)

    // 花费显示
    const cost = this.getTalentCost(layer)
    const costText = this.createText(0, height / 2 + 40, `${cost}金币`, {
      fontSize: '12px',
      color: canUnlock ? '#FFD700' : '#888888',
    })
    costText.setOrigin(0.5)

    const container = this.add.container(x, y, [bg, iconText, nameText, costText])
    container.setSize(width, height)

    if (canUnlock) {
      this.enableContainerInteraction(container, nodeSize, nodeSize)
      container.on('pointerdown', () => {
        this.unlockTalent(layer, index, talentId, cost)
      })
    }

    return container
  }

  /**
   * 检查是否可以解锁天赋
   */
  private canUnlockTalent(layer: number, index: number): boolean {
    const talentData = dataManager.getTalentData()

    // 第0层总是可以解锁
    if (layer === 0) {
      return true
    }

    // 检查是否有足够的天赋点
    const cost = this.getTalentCost(layer)
    if (talentData.talentPoints < cost) {
      return false
    }

    // 检查前置天赋是否已解锁
    const treeConfig = this.getTreeConfig()
    const prevLayerNodes = treeConfig[layer - 1]

    // 简单实现：需要解锁前一层的任意一个天赋
    for (let i = 0; i < prevLayerNodes; i++) {
      const prevTalentId = `${this.currentTab}_${layer - 1}_${i}`
      if (talentData.unlockedTalents.includes(prevTalentId)) {
        return true
      }
    }

    return false
  }

  /**
   * 获取天赋花费
   */
  private getTalentCost(layer: number): number {
    return (layer + 1) * 10
  }

  /**
   * 解锁天赋
   */
  private unlockTalent(layer: number, index: number, talentId: string, cost: number): void {
    logger.log(`Unlocking talent ${talentId}`)

    const talentData = dataManager.getTalentData()
    const playerData = dataManager.getPlayerData()

    // 检查金币是否足够
    if (playerData.gold < cost) {
      logger.log('Not enough gold')
      return
    }

    // 扣除金币
    dataManager.addGold(-cost)

    // 添加到已解锁列表
    talentData.unlockedTalents.push(talentId)

    // 更新最高解锁层数
    switch (this.currentTab) {
      case 'fate':
        talentData.fateMaxLayer = Math.max(talentData.fateMaxLayer, layer + 1)
        break
      case 'battle':
        talentData.battleMaxLayer = Math.max(talentData.battleMaxLayer, layer + 1)
        break
      case 'material':
        talentData.materialMaxLayer = Math.max(talentData.materialMaxLayer, layer + 1)
        break
    }

    // 保存天赋数据
    dataManager.updateTalentData(talentData)

    // 刷新天赋树显示
    this.createTalentTree()

    // 刷新天赋点数显示
    this.updateTalentPointsDisplay()

    logger.log(`Talent ${talentId} unlocked successfully`)
  }

  /**
   * 更新天赋点数显示
   */
  private updateTalentPointsDisplay(): void {
    const talentData = dataManager.getTalentData()
    const pointsText = this.children.getByName('talentPointsText') as Phaser.GameObjects.Text
    if (pointsText) {
      pointsText.setText(`天赋点: ${talentData.talentPoints}`)
    }
  }

  /**
   * 绘制连线
   */
  private drawConnection(
    x: number,
    y: number,
    layer: number,
    index: number,
    treeConfig: number[],
    nodeWidth: number,
    nodeHeight: number,
    gapX: number,
    gapY: number,
  ): void {
    const prevLayerNodes = treeConfig[layer - 1]
    const prevLayerWidth = prevLayerNodes * nodeWidth + (prevLayerNodes - 1) * gapX
    const prevStartX = this.gameWidth / 2 - prevLayerWidth / 2 + nodeWidth / 2
    const prevY = y - (nodeHeight + gapY)

    // 连接到上一层的所有节点
    for (let i = 0; i < prevLayerNodes; i++) {
      const prevX = prevStartX + i * (nodeWidth + gapX)

      const line = this.add.graphics()
      line.lineStyle(2, 0x4a4a8e, 0.5)
      line.beginPath()
      line.moveTo(prevX, prevY + nodeHeight / 2)
      line.lineTo(x, y - nodeHeight / 2)
      line.strokePath()
    }
  }

  /**
   * 创建底部信息栏
   */
  private createBottomBar(): void {
    const panelWidth = this.gameWidth - this.getX(80)
    const panelHeight = this.getY(200)
    const panelX = this.gameWidth / 2
    const panelY = this.gameHeight - this.getY(150)

    // 面板背景
    const panel = this.createPanel(panelX, panelY, panelWidth, panelHeight, {
      backgroundColor: 0x2a2a4e,
      borderColor: 0x4a4a8e,
      borderRadius: 12,
    })

    // 天赋说明标题
    const titleText = this.createText(
      panelX - panelWidth / 2 + this.getX(30),
      panelY - panelHeight / 2 + this.getX(40),
      '天赋说明',
      {
        fontSize: '24px',
        color: '#ffffff',
        fontStyle: 'bold',
      },
    )
    titleText.setOrigin(0, 0.5)

    // 天赋说明内容
    const description = this.getTalentDescription()
    const descText = this.createText(
      panelX - panelWidth / 2 + this.getX(30),
      panelY - panelHeight / 2 + this.getX(80),
      description,
      {
        fontSize: '16px',
        color: '#cccccc',
        wordWrap: { width: panelWidth - this.getX(60) },
      },
    )
    descText.setOrigin(0, 0)
  }

  /**
   * 获取当前天赋树说明
   */
  private getTalentDescription(): string {
    switch (this.currentTab) {
      case 'fate':
        return '命运线天赋主要影响游戏全局机制，包括金币获取、经验值、暴击率等。'
      case 'battle':
        return '战斗线天赋主要影响战斗中的表现，包括伤害、防御、重掷次数等。'
      case 'material':
        return '材质线天赋主要强化各种材质的效果，提升骰子的战斗力。'
      default:
        return '选择一个天赋节点查看详细说明。'
    }
  }

  /**
   * 场景关闭时清理资源
   */
  shutdown(): void {
    logger.log('[TalentScene] Shutting down...')

    // 清理标签页
    this.tabs.forEach(tab => tab.destroy())
    this.tabs = []

    // 清理天赋节点
    this.talentNodes.forEach(node => node.destroy())
    this.talentNodes = []

    logger.log('[TalentScene] Shutdown complete')
  }
}

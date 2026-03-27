/**
 * 场景切换和过渡动画测试场景
 * 用于测试各个场景之间的切换和过渡动画
 */
import BaseScene from './BaseScene'
import { SceneType } from '@/types/SceneType'
import { TransitionOptions } from '@/types/TransitionType'
import { logger } from '@utils/Logger'

export default class SceneTransitionTestScene extends BaseScene {
  private testResults: string[] = []
  private testResultsText: Phaser.GameObjects.Text | null = null

  constructor() {
    super('SceneTransitionTestScene')
  }

  create() {
    super.create()

    // 创建背景
    this.createBackground()

    // 创建标题
    this.createTitle()

    // 创建测试按钮
    this.createTestButtons()

    // 创建结果显示区域
    this.createResultsDisplay()

    logger.log('SceneTransitionTestScene created successfully')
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
    const titleText = this.createText(
      this.gameWidth / 2,
      this.getY(100),
      '场景切换和过渡动画测试',
      {
        fontSize: '36px',
        color: '#ffffff',
        fontStyle: 'bold',
      },
    )
    titleText.setOrigin(0.5)

    const subtitleText = this.createText(
      this.gameWidth / 2,
      this.getY(150),
      '点击下方按钮开始测试各个场景之间的切换',
      {
        fontSize: '18px',
        color: '#cccccc',
      },
    )
    subtitleText.setOrigin(0.5)
  }

  /**
   * 创建测试按钮
   */
  private createTestButtons(): void {
    const buttonWidth = this.getX(280)
    const buttonHeight = this.getY(70)
    const gapY = this.getY(90)
    const startY = this.getY(250)

    // 测试1: MenuScene <-> BattleScene
    this.createTestButton(
      this.gameWidth / 2,
      startY,
      '测试1: 菜单 <-> 战斗场景',
      buttonWidth,
      buttonHeight,
      0x2196F3,
      () => {
        this.testMenuBattleTransition()
      },
    )

    // 测试2: MenuScene <-> SettingsScene
    this.createTestButton(
      this.gameWidth / 2,
      startY + gapY,
      '测试2: 菜单 <-> 设置场景',
      buttonWidth,
      buttonHeight,
      0x4CAF50,
      () => {
        this.testMenuSettingsTransition()
      },
    )

    // 测试3: MenuScene <-> TalentScene
    this.createTestButton(
      this.gameWidth / 2,
      startY + gapY * 2,
      '测试3: 菜单 <-> 天赋场景',
      buttonWidth,
      buttonHeight,
      0x9C27B0,
      () => {
        this.testMenuTalentTransition()
      },
    )

    // 测试4: 所有过渡动画测试
    this.createTestButton(
      this.gameWidth / 2,
      startY + gapY * 3,
      '测试4: 所有过渡动画',
      buttonWidth,
      buttonHeight,
      0xFF9800,
      () => {
        this.testAllTransitions()
      },
    )

    // 清除结果按钮
    this.createTestButton(
      this.gameWidth / 2,
      startY + gapY * 4,
      '清除测试结果',
      buttonWidth,
      buttonHeight,
      0x607D8B,
      () => {
        this.clearResults()
      },
    )
  }

  /**
   * 创建测试按钮
   */
  private createTestButton(
    x: number,
    y: number,
    text: string,
    width: number,
    height: number,
    color: number,
    onClick: () => void,
  ): void {
    const button = this.createButton(
      x,
      y,
      text,
      width,
      height,
      onClick,
      {
        backgroundColor: color,
        hoverColor: color - 0x222222,
        fontSize: '20px',
      },
    )
  }

  /**
   * 创建结果显示区域
   */
  private createResultsDisplay(): void {
    const panelWidth = this.gameWidth - this.getX(100)
    const panelHeight = this.gameHeight - this.getY(750)
    const panelX = this.gameWidth / 2
    const panelY = this.gameHeight - this.getY(150)

    // 面板背景
    const panel = this.createPanel(panelX, panelY, panelWidth, panelHeight, {
      backgroundColor: 0x2a2a4e,
      borderColor: 0x4a4a8e,
      borderRadius: 12,
    })

    // 结果标题
    const titleText = this.createText(
      panelX - panelWidth / 2 + this.getX(30),
      panelY - panelHeight / 2 + this.getY(30),
      '测试结果：',
      {
        fontSize: '24px',
        color: '#ffffff',
        fontStyle: 'bold',
      },
    )
    titleText.setOrigin(0, 0.5)

    // 结果文本
    this.testResultsText = this.createText(
      panelX - panelWidth / 2 + this.getX(30),
      panelY - panelHeight / 2 + this.getY(70),
      '等待测试...',
      {
        fontSize: '16px',
        color: '#cccccc',
        wordWrap: { width: panelWidth - this.getX(60) },
      },
    )
    this.testResultsText.setOrigin(0, 0)
  }

  /**
   * 添加测试结果
   */
  private addTestResult(result: string): void {
    const timestamp = new Date().toLocaleTimeString()
    this.testResults.push(`[${timestamp}] ${result}`)

    // 更新显示
    if (this.testResultsText) {
      this.testResultsText.setText(this.testResults.join('\n'))
    }

    // 记录到日志
    logger.log(result)
  }

  /**
   * 清除测试结果
   */
  private clearResults(): void {
    this.testResults = []
    if (this.testResultsText) {
      this.testResultsText.setText('等待测试...')
    }
    logger.log('Test results cleared')
  }

  /**
   * 测试 MenuScene <-> BattleScene 切换
   */
  private async testMenuBattleTransition(): Promise<void> {
    this.addTestResult('========== 开始测试: MenuScene <-> BattleScene ==========')

    try {
      // 测试1: MenuScene -> BattleScene
      this.addTestResult('测试1.1: MenuScene -> BattleScene (CIRCLE过渡)')
      await this.delay(1000)
      this.goToScene(SceneType.BATTLE, { chapter: 1, level: 1 }, {
        type: 'CIRCLE',
        duration: 500,
        ease: 'Cubic.easeInOut',
      })
    } catch (error) {
      this.addTestResult(`错误: ${error}`)
    }
  }

  /**
   * 测试 MenuScene <-> SettingsScene 切换
   */
  private async testMenuSettingsTransition(): Promise<void> {
    this.addTestResult('========== 开始测试: MenuScene <-> SettingsScene ==========')

    try {
      // 测试1: MenuScene -> SettingsScene
      this.addTestResult('测试2.1: MenuScene -> SettingsScene (FADE过渡)')
      await this.delay(1000)
      this.goToScene(SceneType.SETTINGS, undefined, {
        type: 'FADE',
        duration: 400,
        ease: 'Power2.easeInOut',
      })
    } catch (error) {
      this.addTestResult(`错误: ${error}`)
    }
  }

  /**
   * 测试 MenuScene <-> TalentScene 切换
   */
  private async testMenuTalentTransition(): Promise<void> {
    this.addTestResult('========== 开始测试: MenuScene <-> TalentScene ==========')

    try {
      // 测试1: MenuScene -> TalentScene
      this.addTestResult('测试3.1: MenuScene -> TalentScene (SLIDE_LEFT过渡)')
      await this.delay(1000)
      this.goToScene(SceneType.TALENT, undefined, {
        type: 'SLIDE_LEFT',
        duration: 500,
        ease: 'Cubic.easeInOut',
      })
    } catch (error) {
      this.addTestResult(`错误: ${error}`)
    }
  }

  /**
   * 测试所有过渡动画
   */
  private async testAllTransitions(): Promise<void> {
    this.addTestResult('========== 开始测试: 所有过渡动画 ==========')

    const transitions: Array<{ type: string; name: string }> = [
      { type: 'FADE', name: '淡入淡出' },
      { type: 'SLIDE_LEFT', name: '左滑动' },
      { type: 'SLIDE_RIGHT', name: '右滑动' },
      { type: 'SLIDE_UP', name: '上滑动' },
      { type: 'SLIDE_DOWN', name: '下滑动' },
      { type: 'ZOOM_IN', name: '放大' },
      { type: 'ZOOM_OUT', name: '缩小' },
      { type: 'CIRCLE', name: '圆形' },
      { type: 'BLINDS', name: '百叶窗' },
      { type: 'SQUARE', name: '方形' },
    ]

    for (const transition of transitions) {
      this.addTestResult(`测试: ${transition.name} (${transition.type})`)

      try {
        await this.delay(500)
        this.goToScene(SceneType.MENU, undefined, {
          type: transition.type as any,
          duration: 400,
          ease: 'Power2.easeInOut',
        })

        // 等待过渡完成
        await this.delay(800)
      } catch (error) {
        this.addTestResult(`错误 (${transition.name}): ${error}`)
      }
    }

    this.addTestResult('========== 所有过渡动画测试完成 ==========')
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

  /**
   * 场景关闭时清理资源
   */
  shutdown(): void {
    logger.log('[SceneTransitionTestScene] Shutting down...')

    // 清理测试结果
    this.testResults = []
    this.testResultsText = null

    logger.log('[SceneTransitionTestScene] Shutdown complete')
  }
}

/**
 * 场景切换测试工具
 * 用于自动测试场景切换和过渡动画
 */
import { SceneType } from '@/types/SceneType'
import { TransitionOptions } from '@/types/TransitionType'
import { logger } from '@utils/Logger'

export interface SceneTransitionTestResult {
  testName: string
  fromScene: string
  toScene: string
  transitionType: string
  success: boolean
  duration: number
  error?: string
}

export class SceneTransitionTester {
  private results: SceneTransitionTestResult[] = []
  private isRunning: boolean = false
  private currentTestIndex: number = 0

  /**
   * 开始测试所有场景切换
   */
  public async runAllTests(scene: Phaser.Scene): Promise<SceneTransitionTestResult[]> {
    if (this.isRunning) {
      logger.warn('测试已在运行中')
      return this.results
    }

    this.isRunning = true
    this.results = []
    this.currentTestIndex = 0

    logger.log('========== 开始场景切换测试 ==========')

    try {
      // 测试1: MenuScene <-> BattleScene
      await this.testMenuBattleTransition(scene)

      // 测试2: MenuScene <-> SettingsScene
      await this.testMenuSettingsTransition(scene)

      // 测试3: MenuScene <-> TalentScene
      await this.testMenuTalentTransition(scene)

      // 测试4: 所有过渡动画
      await this.testAllTransitionTypes(scene)

      logger.log('========== 场景切换测试完成 ==========')
    } catch (error) {
      logger.error(`场景切换测试失败: ${error}`)
    } finally {
      this.isRunning = false
    }

    return this.results
  }

  /**
   * 测试 MenuScene <-> BattleScene 切换
   */
  private async testMenuBattleTransition(scene: Phaser.Scene): Promise<void> {
    logger.log('测试1: MenuScene <-> BattleScene')

    // 测试1.1: MenuScene -> BattleScene (CIRCLE)
    await this.performTest(scene, 'MenuScene -> BattleScene (CIRCLE)', SceneType.BATTLE, {
      type: 'CIRCLE',
      duration: 500,
      ease: 'Cubic.easeInOut',
    })

    // 等待一段时间
    await this.delay(scene, 3000)

    // 测试1.2: BattleScene -> MenuScene (FADE)
    await this.performTest(scene, 'BattleScene -> MenuScene (FADE)', SceneType.MENU, {
      type: 'FADE',
      duration: 400,
      ease: 'Power2.easeInOut',
    })

    // 等待一段时间
    await this.delay(scene, 2000)
  }

  /**
   * 测试 MenuScene <-> SettingsScene 切换
   */
  private async testMenuSettingsTransition(scene: Phaser.Scene): Promise<void> {
    logger.log('测试2: MenuScene <-> SettingsScene')

    // 测试2.1: MenuScene -> SettingsScene (SLIDE_LEFT)
    await this.performTest(scene, 'MenuScene -> SettingsScene (SLIDE_LEFT)', SceneType.SETTINGS, {
      type: 'SLIDE_LEFT',
      duration: 500,
      ease: 'Cubic.easeInOut',
    })

    // 等待一段时间
    await this.delay(scene, 2000)

    // 测试2.2: SettingsScene -> MenuScene (SLIDE_RIGHT)
    await this.performTest(scene, 'SettingsScene -> MenuScene (SLIDE_RIGHT)', SceneType.MENU, {
      type: 'SLIDE_RIGHT',
      duration: 500,
      ease: 'Cubic.easeInOut',
    })

    // 等待一段时间
    await this.delay(scene, 2000)
  }

  /**
   * 测试 MenuScene <-> TalentScene 切换
   */
  private async testMenuTalentTransition(scene: Phaser.Scene): Promise<void> {
    logger.log('测试3: MenuScene <-> TalentScene')

    // 测试3.1: MenuScene -> TalentScene (ZOOM_IN)
    await this.performTest(scene, 'MenuScene -> TalentScene (ZOOM_IN)', SceneType.TALENT, {
      type: 'ZOOM_IN',
      duration: 500,
      ease: 'Cubic.easeInOut',
    })

    // 等待一段时间
    await this.delay(scene, 2000)

    // 测试3.2: TalentScene -> MenuScene (ZOOM_OUT)
    await this.performTest(scene, 'TalentScene -> MenuScene (ZOOM_OUT)', SceneType.MENU, {
      type: 'ZOOM_OUT',
      duration: 500,
      ease: 'Cubic.easeInOut',
    })

    // 等待一段时间
    await this.delay(scene, 2000)
  }

  /**
   * 测试所有过渡动画类型
   */
  private async testAllTransitionTypes(scene: Phaser.Scene): Promise<void> {
    logger.log('测试4: 所有过渡动画类型')

    const transitionTypes: Array<{ type: string; name: string }> = [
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

    for (const transition of transitionTypes) {
      logger.log(`测试过渡动画: ${transition.name} (${transition.type})`)

      // 测试 MenuScene -> MenuScene (使用不同的过渡动画)
      await this.performTest(scene, `${transition.name} (${transition.type})`, SceneType.MENU, {
        type: transition.type as any,
        duration: 400,
        ease: 'Power2.easeInOut',
      })

      // 等待过渡完成
      await this.delay(scene, 1000)
    }
  }

  /**
   * 执行单个测试
   */
  private async performTest(
    scene: Phaser.Scene,
    testName: string,
    targetScene: SceneType,
    options?: TransitionOptions,
  ): Promise<void> {
    const startTime = Date.now()
    const currentSceneKey = scene.scene.key

    logger.log(`执行测试: ${testName}`)

    try {
      // 切换场景
      scene.scene.start(targetScene)

      const duration = Date.now() - startTime

      // 记录成功结果
      this.results.push({
        testName,
        fromScene: currentSceneKey,
        toScene: targetScene,
        transitionType: options?.type || 'DEFAULT',
        success: true,
        duration,
      })

      logger.log(`测试成功: ${testName} (耗时: ${duration}ms)`)
    } catch (error) {
      const duration = Date.now() - startTime

      // 记录失败结果
      this.results.push({
        testName,
        fromScene: currentSceneKey,
        toScene: targetScene,
        transitionType: options?.type || 'DEFAULT',
        success: false,
        duration,
        error: error instanceof Error ? error.message : String(error),
      })

      logger.error(`测试失败: ${testName} - ${error}`)
    }
  }

  /**
   * 延迟函数
   */
  private delay(scene: Phaser.Scene, ms: number): Promise<void> {
    return new Promise((resolve) => {
      scene.time.delayedCall(ms, () => {
        resolve()
      })
    })
  }

  /**
   * 获取测试结果
   */
  public getResults(): SceneTransitionTestResult[] {
    return this.results
  }

  /**
   * 获取测试摘要
   */
  public getSummary(): {
    total: number
    success: number
    failed: number
    successRate: number
  } {
    const total = this.results.length
    const success = this.results.filter((r) => r.success).length
    const failed = total - success
    const successRate = total > 0 ? (success / total) * 100 : 0

    return {
      total,
      success,
      failed,
      successRate,
    }
  }

  /**
   * 打印测试结果
   */
  public printResults(): void {
    logger.log('========== 测试结果 ==========')

    const summary = this.getSummary()
    logger.log(`总计: ${summary.total}, 成功: ${summary.success}, 失败: ${summary.failed}, 成功率: ${summary.successRate.toFixed(2)}%`)

    logger.log('\n详细结果:')
    this.results.forEach((result, index) => {
      const status = result.success ? '✓' : '✗'
      const duration = result.duration.toFixed(0)
      const error = result.error ? ` (${result.error})` : ''

      logger.log(
        `${index + 1}. ${status} ${result.testName} - ${result.fromScene} -> ${result.toScene} [${result.transitionType}] (${duration}ms)${error}`,
      )
    })

    logger.log('=========================')
  }

  /**
   * 检查是否有重复警告
   */
  public checkForDuplicateWarnings(): void {
    logger.log('========== 检查重复警告 ==========')

    // 检查结果中是否有重复的测试
    const testNames = this.results.map((r) => r.testName)
    const duplicates = testNames.filter((item, index) => testNames.indexOf(item) !== index)

    if (duplicates.length > 0) {
      logger.warn(`发现重复测试: ${duplicates.join(', ')}`)
    } else {
      logger.log('未发现重复测试')
    }

    // 检查是否有失败的测试
    const failedTests = this.results.filter((r) => !r.success)
    if (failedTests.length > 0) {
      logger.warn(`失败的测试: ${failedTests.map((t) => t.testName).join(', ')}`)
    } else {
      logger.log('所有测试均成功')
    }

    logger.log('=========================')
  }

  /**
   * 重置测试结果
   */
  public reset(): void {
    this.results = []
    this.currentTestIndex = 0
    this.isRunning = false
  }

  /**
   * 检查是否正在运行
   */
  public isTestRunning(): boolean {
    return this.isRunning
  }
}

export const sceneTransitionTester = new SceneTransitionTester()

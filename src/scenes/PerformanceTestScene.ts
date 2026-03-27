/**
 * 性能测试场景
 * 用于测试游戏的各项性能指标
 */
import BaseScene from './BaseScene'
import { SceneType } from '@/types/SceneType'
import { logger } from '@utils/Logger'
import { assetManager } from '@managers/AssetManager'

export default class PerformanceTestScene extends BaseScene {
  private fpsText: Phaser.GameObjects.Text | null = null
  private memoryText: Phaser.GameObjects.Text | null = null
  private fpsHistory: number[] = []
  private maxFpsHistory: number = 300 // 保存5秒的FPS数据（60fps * 5s）
  private frameCount: number = 0
  private lastTime: number = 0
  private testStartTime: number = 0
  private loadStartTime: number = 0
  private loadEndTime: number = 0
  private sceneSwitchTimes: { from: string; to: string; duration: number }[] = []
  private isRunning: boolean = true
  private testResults: any = {}

  constructor() {
    super('PerformanceTestScene')
  }

  create() {
    super.create()

    this.testStartTime = Date.now()
    logger.log('[PerformanceTest] Starting performance test...')

    const { width, height } = this.scale
    const centerX = width / 2
    const centerY = height / 2

    // 标题
    const titleText = this.add.text(centerX, 50, '性能测试', {
      fontSize: '32px',
      color: '#00ff00',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 4,
    })
    titleText.setOrigin(0.5)

    // FPS 显示
    this.fpsText = this.add.text(20, 100, 'FPS: --', {
      fontSize: '24px',
      color: '#00ff00',
      fontFamily: 'monospace',
    })

    // 内存显示
    this.memoryText = this.add.text(20, 140, '内存: -- MB', {
      fontSize: '24px',
      color: '#00ff00',
      fontFamily: 'monospace',
    })

    // 测试按钮
    this.createTestButtons(centerX, centerY)

    // 开始性能监控
    this.lastTime = performance.now()
    this.time.addEvent({
      delay: 1000,
      callback: this.updatePerformanceMetrics,
      callbackScope: this,
      loop: true,
    })

    // 30秒后自动结束测试
    this.time.delayedCall(30000, () => {
      this.endPerformanceTest()
    })

    logger.log('[PerformanceTest] Performance monitoring started')
  }

  /**
   * 创建测试按钮
   */
  private createTestButtons(centerX: number, centerY: number): void {
    const buttonStyle = {
      fontSize: '18px',
      color: '#ffffff',
      backgroundColor: '#0066cc',
      padding: { x: 20, y: 10 },
    }

    // 测试加载速度按钮
    const loadButton = this.add.text(centerX, centerY - 50, '测试加载速度', buttonStyle)
    loadButton.setOrigin(0.5)
    loadButton.setInteractive({ useHandCursor: true })
    loadButton.on('pointerdown', () => {
      this.testLoadSpeed()
    })

    // 测试场景切换按钮
    const switchButton = this.add.text(centerX, centerY, '测试场景切换', buttonStyle)
    switchButton.setOrigin(0.5)
    switchButton.setInteractive({ useHandCursor: true })
    switchButton.on('pointerdown', () => {
      this.testSceneSwitch()
    })

    // 结束测试按钮
    const endButton = this.add.text(centerX, centerY + 50, '结束测试', buttonStyle)
    endButton.setOrigin(0.5)
    endButton.setInteractive({ useHandCursor: true })
    endButton.on('pointerdown', () => {
      this.endPerformanceTest()
    })

    // 返回菜单按钮
    const menuButton = this.add.text(centerX, centerY + 100, '返回菜单', buttonStyle)
    menuButton.setOrigin(0.5)
    menuButton.setInteractive({ useHandCursor: true })
    menuButton.on('pointerdown', () => {
      this.goToScene(SceneType.MENU)
    })
  }

  /**
   * 更新性能指标
   */
  private updatePerformanceMetrics(): void {
    if (!this.isRunning) return

    // 获取当前 FPS
    const currentFps = this.game.loop.actualFps
    this.fpsHistory.push(currentFps)

    // 限制历史记录长度
    if (this.fpsHistory.length > this.maxFpsHistory) {
      this.fpsHistory.shift()
    }

    // 计算 FPS 统计数据
    const avgFps = this.calculateAverage(this.fpsHistory)
    const minFps = Math.min(...this.fpsHistory)
    const maxFps = Math.max(...this.fpsHistory)

    // 更新 FPS 显示
    if (this.fpsText) {
      const fpsColor = currentFps >= 55 ? '#00ff00' : currentFps >= 30 ? '#ffff00' : '#ff0000'
      this.fpsText.setColor(fpsColor)
      this.fpsText.setText(
        `FPS: ${currentFps.toFixed(1)}\n平均: ${avgFps.toFixed(1)}\n最小: ${minFps.toFixed(1)}\n最大: ${maxFps.toFixed(1)}`
      )
    }

    // 获取内存使用情况
    const memoryInfo = this.getMemoryInfo()
    if (this.memoryText) {
      const memoryColor = memoryInfo.usedJSHeapSize < 50 * 1024 * 1024 ? '#00ff00' : '#ffff00'
      this.memoryText.setColor(memoryColor)
      this.memoryText.setText(
        `内存: ${(memoryInfo.usedJSHeapSize / 1024 / 1024).toFixed(2)} MB\n` +
        `限制: ${(memoryInfo.jsHeapSizeLimit / 1024 / 1024).toFixed(2)} MB\n` +
        `使用率: ${((memoryInfo.usedJSHeapSize / memoryInfo.jsHeapSizeLimit) * 100).toFixed(1)}%`
      )
    }

    // 每5秒记录一次性能数据
    if (this.frameCount % 5 === 0) {
      logger.log('[PerformanceTest] Performance metrics:', {
        fps: currentFps.toFixed(2),
        avgFps: avgFps.toFixed(2),
        minFps: minFps.toFixed(2),
        maxFps: maxFps.toFixed(2),
        memory: (memoryInfo.usedJSHeapSize / 1024 / 1024).toFixed(2) + ' MB',
        memoryUsage: ((memoryInfo.usedJSHeapSize / memoryInfo.jsHeapSizeLimit) * 100).toFixed(2) + '%',
      })
    }

    this.frameCount++
  }

  /**
   * 测试加载速度
   */
  private testLoadSpeed(): void {
    logger.log('[PerformanceTest] Starting load speed test...')

    this.loadStartTime = performance.now()

    // 模拟加载资源
    assetManager.loadPriorityAssets(
      (progress) => {
        logger.log(`[PerformanceTest] Loading progress: ${(progress * 100).toFixed(1)}%`)
      },
      () => {
        this.loadEndTime = performance.now()
        const loadDuration = this.loadEndTime - this.loadStartTime

        logger.log(`[PerformanceTest] Load speed test completed: ${loadDuration.toFixed(2)}ms`)

        this.testResults.loadSpeed = {
          duration: loadDuration,
          timestamp: new Date().toISOString(),
        }

        // 显示加载结果
        const resultText = this.add.text(
          this.scale.width / 2,
          this.scale.height / 2 + 150,
          `加载速度: ${loadDuration.toFixed(2)}ms`,
          {
            fontSize: '24px',
            color: '#00ff00',
            fontStyle: 'bold',
          }
        )
        resultText.setOrigin(0.5)

        // 3秒后移除结果文本
        this.time.delayedCall(3000, () => {
          resultText.destroy()
        })
      },
      (error) => {
        logger.error('[PerformanceTest] Load speed test failed:', error)
      }
    )
  }

  /**
   * 测试场景切换
   */
  private testSceneSwitch(): void {
    logger.log('[PerformanceTest] Starting scene switch test...')

    const switchStartTime = performance.now()

    // 切换到菜单场景
    this.scene.switch('MenuScene')

    // 监听场景切换完成
    this.scene.manager.scenes.forEach((scene) => {
      if (scene.scene.key === 'MenuScene') {
        scene.events.once('create', () => {
          const switchEndTime = performance.now()
          const switchDuration = switchEndTime - switchStartTime

          logger.log(`[PerformanceTest] Scene switch test completed: ${switchDuration.toFixed(2)}ms`)

          this.sceneSwitchTimes.push({
            from: 'PerformanceTestScene',
            to: 'MenuScene',
            duration: switchDuration,
          })

          this.testResults.sceneSwitch = {
            durations: this.sceneSwitchTimes,
            avgDuration: this.calculateAverage(this.sceneSwitchTimes.map((s) => s.duration)),
            timestamp: new Date().toISOString(),
          }

          // 返回测试场景
          this.time.delayedCall(1000, () => {
            this.scene.switch('PerformanceTestScene')
          })
        })
      }
    })
  }

  /**
   * 结束性能测试
   */
  private endPerformanceTest(): void {
    if (!this.isRunning) return

    this.isRunning = false
    const testEndTime = Date.now()
    const testDuration = testEndTime - this.testStartTime

    logger.log('[PerformanceTest] Ending performance test...')
    logger.log('[PerformanceTest] Test duration:', testDuration / 1000, 'seconds')

    // 计算最终性能统计
    const avgFps = this.calculateAverage(this.fpsHistory)
    const minFps = Math.min(...this.fpsHistory)
    const maxFps = Math.max(...this.fpsHistory)
    const fpsStability = this.calculateFpsStability()

    const memoryInfo = this.getMemoryInfo()

    // 生成测试报告
    const report = {
      testDuration: testDuration / 1000,
      fps: {
        current: this.game.loop.actualFps,
        average: avgFps,
        minimum: minFps,
        maximum: maxFps,
        stability: fpsStability,
        target60: avgFps >= 58,
        stable: minFps >= 55,
      },
      memory: {
        used: (memoryInfo.usedJSHeapSize / 1024 / 1024).toFixed(2) + ' MB',
        limit: (memoryInfo.jsHeapSizeLimit / 1024 / 1024).toFixed(2) + ' MB',
        usage: ((memoryInfo.usedJSHeapSize / memoryInfo.jsHeapSizeLimit) * 100).toFixed(2) + '%',
        reasonable: memoryInfo.usedJSHeapSize < 100 * 1024 * 1024,
      },
      loadSpeed: this.testResults.loadSpeed,
      sceneSwitch: this.testResults.sceneSwitch,
      timestamp: new Date().toISOString(),
    }

    logger.log('[PerformanceTest] ===== PERFORMANCE TEST REPORT =====')
    logger.log('[PerformanceTest] Test Duration:', report.testDuration.toFixed(2), 'seconds')
    logger.log('[PerformanceTest] FPS Results:')
    logger.log(`  - Current: ${report.fps.current.toFixed(2)}`)
    logger.log(`  - Average: ${report.fps.average.toFixed(2)}`)
    logger.log(`  - Minimum: ${report.fps.minimum.toFixed(2)}`)
    logger.log(`  - Maximum: ${report.fps.maximum.toFixed(2)}`)
    logger.log(`  - Stability: ${report.fps.stability.toFixed(2)}%`)
    logger.log(`  - Target 60 FPS: ${report.fps.target60 ? '✓ PASS' : '✗ FAIL'}`)
    logger.log(`  - Stable: ${report.fps.stable ? '✓ PASS' : '✗ FAIL'}`)
    logger.log('[PerformanceTest] Memory Results:')
    logger.log(`  - Used: ${report.memory.used}`)
    logger.log(`  - Limit: ${report.memory.limit}`)
    logger.log(`  - Usage: ${report.memory.usage}`)
    logger.log(`  - Reasonable: ${report.memory.reasonable ? '✓ PASS' : '✗ FAIL'}`)

    if (report.loadSpeed) {
      logger.log('[PerformanceTest] Load Speed Results:')
      logger.log(`  - Duration: ${report.loadSpeed.duration.toFixed(2)}ms`)
      logger.log(`  - Normal: ${report.loadSpeed.duration < 3000 ? '✓ PASS' : '✗ FAIL'}`)
    }

    if (report.sceneSwitch) {
      logger.log('[PerformanceTest] Scene Switch Results:')
      logger.log(`  - Average Duration: ${report.sceneSwitch.avgDuration.toFixed(2)}ms`)
      logger.log(`  - Smooth: ${report.sceneSwitch.avgDuration < 500 ? '✓ PASS' : '✗ FAIL'}`)
    }

    logger.log('[PerformanceTest] ===== END REPORT =====')

    // 显示测试结果
    this.displayTestResults(report)

    // 保存结果到 window 对象以便查看
    if (typeof window !== 'undefined') {
      ;(window as any).performanceTestResults = report
      logger.log('[PerformanceTest] Results saved to window.performanceTestResults')
    }
  }

  /**
   * 显示测试结果
   */
  private displayTestResults(report: any): void {
    const { width, height } = this.scale
    const centerX = width / 2
    const centerY = height / 2

    // 清除之前的文本
    if (this.fpsText) this.fpsText.destroy()
    if (this.memoryText) this.memoryText.destroy()

    // 显示结果
    const resultsText = this.add.text(
      centerX,
      centerY,
      `性能测试结果\n\n` +
        `测试时长: ${report.testDuration.toFixed(2)}秒\n\n` +
        `FPS:\n` +
        `  平均: ${report.fps.average.toFixed(1)}\n` +
        `  最小: ${report.fps.minimum.toFixed(1)}\n` +
        `  最大: ${report.fps.maximum.toFixed(1)}\n` +
        `  稳定性: ${report.fps.stability.toFixed(1)}%\n` +
        `  目标60 FPS: ${report.fps.target60 ? '✓ 通过' : '✗ 失败'}\n` +
        `  稳定: ${report.fps.stable ? '✓ 通过' : '✗ 失败'}\n\n` +
        `内存:\n` +
        `  使用: ${report.memory.used}\n` +
        `  使用率: ${report.memory.usage}\n` +
        `  合理: ${report.memory.reasonable ? '✓ 通过' : '✗ 失败'}`,
      {
        fontSize: '16px',
        color: '#ffffff',
        backgroundColor: '#000000',
        padding: { x: 20, y: 20 },
        align: 'left',
      }
    )
    resultsText.setOrigin(0.5)

    logger.log('[PerformanceTest] Test results displayed on screen')
  }

  /**
   * 计算平均值
   */
  private calculateAverage(values: number[]): number {
    if (values.length === 0) return 0
    return values.reduce((sum, val) => sum + val, 0) / values.length
  }

  /**
   * 计算 FPS 稳定性（标准差的倒数）
   */
  private calculateFpsStability(): number {
    if (this.fpsHistory.length < 2) return 100

    const avg = this.calculateAverage(this.fpsHistory)
    const variance = this.fpsHistory.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / this.fpsHistory.length
    const stdDev = Math.sqrt(variance)

    // 稳定性 = 100 - (标准差 / 平均值 * 100)
    const stability = Math.max(0, 100 - (stdDev / avg) * 100)
    return stability
  }

  /**
   * 获取内存信息
   */
  private getMemoryInfo(): any {
    if (typeof performance !== 'undefined' && (performance as any).memory) {
      return (performance as any).memory
    }
    return {
      usedJSHeapSize: 0,
      totalJSHeapSize: 0,
      jsHeapSizeLimit: 100 * 1024 * 1024, // 默认100MB
    }
  }

  /**
   * 场景关闭时清理资源
   */
  shutdown(): void {
    logger.log('[PerformanceTest] Shutting down...')
    this.isRunning = false
    logger.log('[PerformanceTest] Shutdown complete')
  }
}

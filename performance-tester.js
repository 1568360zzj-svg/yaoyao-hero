/**
 * 性能测试脚本
 * 在浏览器控制台中运行此脚本来测试游戏性能
 */

class PerformanceTester {
  constructor() {
    this.fpsHistory = []
    this.frameTimeHistory = []
    this.memoryHistory = []
    this.lastFrameTime = performance.now()
    this.isRunning = false
    this.testDuration = 30000 // 30秒
    this.startTime = 0
    this.results = {}
  }

  /**
   * 开始性能测试
   */
  start() {
    if (this.isRunning) {
      console.warn('[性能测试] 测试已经在运行中')
      return
    }

    console.log('[性能测试] 开始性能测试...')
    this.isRunning = true
    this.startTime = Date.now()
    this.fpsHistory = []
    this.frameTimeHistory = []
    this.memoryHistory = []

    // 开始监控
    this.monitor()

    // 设置测试结束时间
    setTimeout(() => {
      this.end()
    }, this.testDuration)
  }

  /**
   * 监控性能
   */
  monitor() {
    if (!this.isRunning) return

    const currentTime = performance.now()
    const frameTime = currentTime - this.lastFrameTime
    this.lastFrameTime = currentTime

    // 计算FPS
    const fps = frameTime > 0 ? 1000 / frameTime : 60

    // 记录数据
    this.fpsHistory.push(fps)
    this.frameTimeHistory.push(frameTime)

    // 获取内存信息
    if (performance && performance.memory) {
      const memoryInfo = performance.memory
      this.memoryHistory.push({
        used: memoryInfo.usedJSHeapSize,
        total: memoryInfo.totalJSHeapSize,
        limit: memoryInfo.jsHeapSizeLimit,
      })
    }

    // 继续监控
    requestAnimationFrame(() => this.monitor())
  }

  /**
   * 结束性能测试
   */
  end() {
    if (!this.isRunning) return

    this.isRunning = false
    const endTime = Date.now()
    const duration = (endTime - this.startTime) / 1000

    console.log('[性能测试] 测试完成，生成报告...')
    this.generateReport(duration)
  }

  /**
   * 生成性能报告
   */
  generateReport(duration) {
    // 计算 FPS 统计数据
    const fpsStats = this.calculateStats(this.fpsHistory)
    const frameTimeStats = this.calculateStats(this.frameTimeHistory)

    // 计算内存统计数据
    let memoryStats = null
    if (this.memoryHistory.length > 0) {
      const usedMemory = this.memoryHistory.map((m) => m.used)
      memoryStats = {
        average: this.calculateAverage(usedMemory) / 1024 / 1024,
        min: Math.min(...usedMemory) / 1024 / 1024,
        max: Math.max(...usedMemory) / 1024 / 1024,
        current: this.memoryHistory[this.memoryHistory.length - 1].used / 1024 / 1024,
        limit: this.memoryHistory[0].limit / 1024 / 1024,
      }
    }

    // 生成报告
    this.results = {
      duration: duration,
      fps: {
        average: fpsStats.average,
        min: fpsStats.min,
        max: fpsStats.max,
        stdDev: fpsStats.stdDev,
        stability: this.calculateStability(this.fpsHistory),
        target60: fpsStats.average >= 58,
        stable: fpsStats.min >= 55,
      },
      frameTime: {
        average: frameTimeStats.average,
        min: frameTimeStats.min,
        max: frameTimeStats.max,
        stdDev: frameTimeStats.stdDev,
      },
      memory: memoryStats,
    }

    // 打印报告
    this.printReport()

    // 保存到全局变量
    window.performanceTestResults = this.results
  }

  /**
   * 打印报告
   */
  printReport() {
    console.log('='.repeat(60))
    console.log('性能测试报告')
    console.log('='.repeat(60))
    console.log(`测试时长: ${this.results.duration.toFixed(2)} 秒`)
    console.log('')
    console.log('FPS 性能:')
    console.log(`  平均 FPS: ${this.results.fps.average.toFixed(2)}`)
    console.log(`  最小 FPS: ${this.results.fps.min.toFixed(2)}`)
    console.log(`  最大 FPS: ${this.results.fps.max.toFixed(2)}`)
    console.log(`  标准差: ${this.results.fps.stdDev.toFixed(2)}`)
    console.log(`  稳定性: ${this.results.fps.stability.toFixed(2)}%`)
    console.log(`  目标 60 FPS: ${this.results.fps.target60 ? '✓ 通过' : '✗ 失败'}`)
    console.log(`  稳定 (最小 >= 55): ${this.results.fps.stable ? '✓ 通过' : '✗ 失败'}`)
    console.log('')
    console.log('帧时间:')
    console.log(`  平均: ${this.results.frameTime.average.toFixed(2)} ms`)
    console.log(`  最小: ${this.results.frameTime.min.toFixed(2)} ms`)
    console.log(`  最大: ${this.results.frameTime.max.toFixed(2)} ms`)
    console.log(`  标准差: ${this.results.frameTime.stdDev.toFixed(2)} ms`)
    console.log('')

    if (this.results.memory) {
      console.log('内存使用:')
      console.log(`  平均: ${this.results.memory.average.toFixed(2)} MB`)
      console.log(`  最小: ${this.results.memory.min.toFixed(2)} MB`)
      console.log(`  最大: ${this.results.memory.max.toFixed(2)} MB`)
      console.log(`  当前: ${this.results.memory.current.toFixed(2)} MB`)
      console.log(`  限制: ${this.results.memory.limit.toFixed(2)} MB`)
      console.log(`  使用率: ${((this.results.memory.current / this.results.memory.limit) * 100).toFixed(2)}%`)
      console.log(`  合理 (< 100MB): ${this.results.memory.current < 100 ? '✓ 通过' : '✗ 失败'}`)
    }

    console.log('')
    console.log('='.repeat(60))
    console.log('总结:')

    const issues = []
    if (!this.results.fps.target60) {
      issues.push('FPS 未达到目标 60')
    }
    if (!this.results.fps.stable) {
      issues.push('FPS 不稳定（最小值 < 55）')
    }
    if (this.results.memory && this.results.memory.current > 100) {
      issues.push('内存使用过高（> 100MB）')
    }

    if (issues.length === 0) {
      console.log('✓ 所有性能指标均正常')
    } else {
      console.log('✗ 发现以下性能问题:')
      issues.forEach((issue, index) => {
        console.log(`  ${index + 1}. ${issue}`)
      })
    }

    console.log('='.repeat(60))
    console.log('结果已保存到 window.performanceTestResults')
  }

  /**
   * 计算统计数据
   */
  calculateStats(values) {
    const average = this.calculateAverage(values)
    const min = Math.min(...values)
    const max = Math.max(...values)
    const stdDev = this.calculateStdDev(values, average)

    return { average, min, max, stdDev }
  }

  /**
   * 计算平均值
   */
  calculateAverage(values) {
    if (values.length === 0) return 0
    return values.reduce((sum, val) => sum + val, 0) / values.length
  }

  /**
   * 计算标准差
   */
  calculateStdDev(values, average) {
    if (values.length === 0) return 0
    const variance = values.reduce((sum, val) => sum + Math.pow(val - average, 2), 0) / values.length
    return Math.sqrt(variance)
  }

  /**
   * 计算稳定性（100 - 标准差/平均值 * 100）
   */
  calculateStability(values) {
    if (values.length === 0) return 0
    const average = this.calculateAverage(values)
    const stdDev = this.calculateStdDev(values, average)
    return Math.max(0, 100 - (stdDev / average) * 100)
  }

  /**
   * 测试加载速度
   */
  async testLoadSpeed() {
    console.log('[性能测试] 开始测试加载速度...')

    const startTime = performance.now()

    try {
      // 等待游戏加载完成
      await new Promise((resolve) => {
        if (window.game && window.game.isBooted) {
          resolve(null)
        } else {
          window.game.events.once('ready', resolve)
        }
      })

      const endTime = performance.now()
      const loadTime = endTime - startTime

      console.log(`[性能测试] 加载速度测试完成: ${loadTime.toFixed(2)} ms`)
      console.log(`[性能测试] 正常 (< 3000ms): ${loadTime < 3000 ? '✓ 通过' : '✗ 失败'}`)

      return {
        duration: loadTime,
        normal: loadTime < 3000,
      }
    } catch (error) {
      console.error('[性能测试] 加载速度测试失败:', error)
      return null
    }
  }

  /**
   * 测试场景切换
   */
  async testSceneSwitch(fromScene, toScene) {
    console.log(`[性能测试] 开始测试场景切换: ${fromScene} -> ${toScene}`)

    const startTime = performance.now()

    try {
      // 切换场景
      if (window.game) {
        window.game.scene.switch(toScene)

        // 等待场景创建完成
        await new Promise((resolve) => {
          const scene = window.game.scene.getScene(toScene)
          if (scene) {
            scene.events.once('create', resolve)
          } else {
            setTimeout(resolve, 1000)
          }
        })
      }

      const endTime = performance.now()
      const switchTime = endTime - startTime

      console.log(`[性能测试] 场景切换测试完成: ${switchTime.toFixed(2)} ms`)
      console.log(`[性能测试] 流畅 (< 500ms): ${switchTime < 500 ? '✓ 通过' : '✗ 失败'}`)

      return {
        from: fromScene,
        to: toScene,
        duration: switchTime,
        smooth: switchTime < 500,
      }
    } catch (error) {
      console.error('[性能测试] 场景切换测试失败:', error)
      return null
    }
  }
}

// 创建全局实例
window.performanceTester = new PerformanceTester()

// 提供便捷命令
window.startPerformanceTest = () => window.performanceTester.start()
window.endPerformanceTest = () => window.performanceTester.end()
window.testLoadSpeed = () => window.performanceTester.testLoadSpeed()
window.testSceneSwitch = (from, to) => window.performanceTester.testSceneSwitch(from, to)

console.log('性能测试工具已加载')
console.log('使用方法:')
console.log('  - startPerformanceTest(): 开始 30 秒性能测试')
console.log('  - endPerformanceTest(): 结束性能测试')
console.log('  - testLoadSpeed(): 测试加载速度')
console.log('  - testSceneSwitch(from, to): 测试场景切换')
console.log('示例: startPerformanceTest()')

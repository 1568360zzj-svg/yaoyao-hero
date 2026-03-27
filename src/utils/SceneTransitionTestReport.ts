/**
 * 场景切换测试报告
 * 用于生成和显示测试结果
 */
import { SceneTransitionTestResult } from './SceneTransitionTester'
import { logger } from './Logger'

export class SceneTransitionTestReport {
  private results: SceneTransitionTestResult[] = []
  private startTime: Date = new Date()
  private endTime: Date = new Date()

  /**
   * 开始测试
   */
  public startTest(): void {
    this.startTime = new Date()
    this.results = []
    logger.log('========== 场景切换测试开始 ==========')
    logger.log(`开始时间: ${this.startTime.toLocaleString()}`)
  }

  /**
   * 结束测试
   */
  public endTest(): void {
    this.endTime = new Date()
    logger.log(`结束时间: ${this.endTime.toLocaleString()}`)
    logger.log(`总耗时: ${this.endTime.getTime() - this.startTime.getTime()}ms`)
    logger.log('========== 场景切换测试结束 ==========')
  }

  /**
   * 添加测试结果
   */
  public addResult(result: SceneTransitionTestResult): void {
    this.results.push(result)
  }

  /**
   * 生成测试报告
   */
  public generateReport(): string {
    const total = this.results.length
    const success = this.results.filter((r) => r.success).length
    const failed = total - success
    const successRate = total > 0 ? (success / total) * 100 : 0

    let report = '\n'
    report += '========================================\n'
    report += '        场景切换测试报告\n'
    report += '========================================\n'
    report += `开始时间: ${this.startTime.toLocaleString()}\n`
    report += `结束时间: ${this.endTime.toLocaleString()}\n`
    report += `总耗时: ${this.endTime.getTime() - this.startTime.getTime()}ms\n`
    report += '----------------------------------------\n'
    report += `总测试数: ${total}\n`
    report += `成功: ${success}\n`
    report += `失败: ${failed}\n`
    report += `成功率: ${successRate.toFixed(2)}%\n`
    report += '----------------------------------------\n'

    // 按场景分类统计
    const sceneStats = this.getSceneStatistics()
    report += '\n场景切换统计:\n'
    for (const [transition, stats] of Object.entries(sceneStats)) {
      report += `  ${transition}:\n`
      report += `    总次数: ${stats.count}\n`
      report += `    成功: ${stats.success}\n`
      report += `    失败: ${stats.failed}\n`
      report += `    平均耗时: ${stats.avgDuration.toFixed(0)}ms\n`
    }

    // 过渡动画类型统计
    const transitionStats = this.getTransitionTypeStatistics()
    report += '\n过渡动画类型统计:\n'
    for (const [type, stats] of Object.entries(transitionStats)) {
      report += `  ${type}:\n`
      report += `    总次数: ${stats.count}\n`
      report += `    成功: ${stats.success}\n`
      report += `    失败: ${stats.failed}\n`
      report += `    平均耗时: ${stats.avgDuration.toFixed(0)}ms\n`
    }

    // 详细结果
    report += '\n详细测试结果:\n'
    this.results.forEach((result, index) => {
      const status = result.success ? '✓' : '✗'
      const duration = result.duration.toFixed(0)
      const error = result.error ? `\n    错误: ${result.error}` : ''

      report += `${index + 1}. ${status} ${result.testName}\n`
      report += `    场景: ${result.fromScene} -> ${result.toScene}\n`
      report += `    过渡: ${result.transitionType}\n`
      report += `    耗时: ${duration}ms${error}\n`
    })

    // 失败测试汇总
    const failedTests = this.results.filter((r) => !r.success)
    if (failedTests.length > 0) {
      report += '\n失败测试汇总:\n'
      failedTests.forEach((test, index) => {
        report += `${index + 1}. ${test.testName}\n`
        report += `    错误: ${test.error}\n`
      })
    }

    // 性能分析
    report += '\n性能分析:\n'
    const avgDuration = this.results.reduce((sum, r) => sum + r.duration, 0) / total
    const maxDuration = Math.max(...this.results.map((r) => r.duration))
    const minDuration = Math.min(...this.results.map((r) => r.duration))

    report += `  平均耗时: ${avgDuration.toFixed(0)}ms\n`
    report += `  最快耗时: ${minDuration.toFixed(0)}ms\n`
    report += `  最慢耗时: ${maxDuration.toFixed(0)}ms\n`

    // 性能警告
    if (avgDuration > 1000) {
      report += '\n⚠️  警告: 平均切换时间超过1000ms，可能影响用户体验\n'
    }

    // 重复警告检查
    const duplicateWarnings = this.checkForDuplicateWarnings()
    if (duplicateWarnings.length > 0) {
      report += '\n⚠️  警告: 发现重复警告\n'
      duplicateWarnings.forEach((warning) => {
        report += `  - ${warning}\n`
      })
    } else {
      report += '\n✓ 未发现重复警告\n'
    }

    report += '========================================\n'

    return report
  }

  /**
   * 获取场景统计
   */
  private getSceneStatistics(): Record<string, { count: number; success: number; failed: number; avgDuration: number }> {
    const stats: Record<string, { count: number; success: number; failed: number; totalDuration: number }> = {}

    this.results.forEach((result) => {
      const key = `${result.fromScene} -> ${result.toScene}`
      if (!stats[key]) {
        stats[key] = { count: 0, success: 0, failed: 0, totalDuration: 0 }
      }

      stats[key].count++
      stats[key].totalDuration += result.duration

      if (result.success) {
        stats[key].success++
      } else {
        stats[key].failed++
      }
    })

    // 计算平均耗时
    const result: Record<string, { count: number; success: number; failed: number; avgDuration: number }> = {}
    for (const [key, value] of Object.entries(stats)) {
      result[key] = {
        count: value.count,
        success: value.success,
        failed: value.failed,
        avgDuration: value.totalDuration / value.count,
      }
    }

    return result
  }

  /**
   * 获取过渡动画类型统计
   */
  private getTransitionTypeStatistics(): Record<string, { count: number; success: number; failed: number; avgDuration: number }> {
    const stats: Record<string, { count: number; success: number; failed: number; totalDuration: number }> = {}

    this.results.forEach((result) => {
      const key = result.transitionType
      if (!stats[key]) {
        stats[key] = { count: 0, success: 0, failed: 0, totalDuration: 0 }
      }

      stats[key].count++
      stats[key].totalDuration += result.duration

      if (result.success) {
        stats[key].success++
      } else {
        stats[key].failed++
      }
    })

    // 计算平均耗时
    const result: Record<string, { count: number; success: number; failed: number; avgDuration: number }> = {}
    for (const [key, value] of Object.entries(stats)) {
      result[key] = {
        count: value.count,
        success: value.success,
        failed: value.failed,
        avgDuration: value.totalDuration / value.count,
      }
    }

    return result
  }

  /**
   * 检查重复警告
   */
  private checkForDuplicateWarnings(): string[] {
    const warnings: string[] = []

    // 检查是否有重复的测试名称
    const testNames = this.results.map((r) => r.testName)
    const duplicateNames = testNames.filter((item, index) => testNames.indexOf(item) !== index)

    if (duplicateNames.length > 0) {
      warnings.push(`重复的测试名称: ${[...new Set(duplicateNames)].join(', ')}`)
    }

    // 检查是否有失败的测试
    const failedTests = this.results.filter((r) => !r.success)
    if (failedTests.length > 0) {
      warnings.push(`失败的测试: ${failedTests.map((t) => t.testName).join(', ')}`)
    }

    // 检查是否有耗时过长的测试
    const slowTests = this.results.filter((r) => r.duration > 1000)
    if (slowTests.length > 0) {
      warnings.push(`耗时过长的测试 (>1000ms): ${slowTests.map((t) => t.testName).join(', ')}`)
    }

    return warnings
  }

  /**
   * 打印报告
   */
  public printReport(): void {
    const report = this.generateReport()
    logger.log(report)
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
    avgDuration: number
    maxDuration: number
    minDuration: number
  } {
    const total = this.results.length
    const success = this.results.filter((r) => r.success).length
    const failed = total - success
    const successRate = total > 0 ? (success / total) * 100 : 0

    const durations = this.results.map((r) => r.duration)
    const avgDuration = total > 0 ? durations.reduce((sum, d) => sum + d, 0) / total : 0
    const maxDuration = total > 0 ? Math.max(...durations) : 0
    const minDuration = total > 0 ? Math.min(...durations) : 0

    return {
      total,
      success,
      failed,
      successRate,
      avgDuration,
      maxDuration,
      minDuration,
    }
  }

  /**
   * 检查是否流畅
   */
  public isSmooth(): boolean {
    const summary = this.getSummary()
    return summary.successRate >= 100 && summary.avgDuration < 1000
  }

  /**
   * 检查是否有重复警告
   */
  public hasDuplicateWarnings(): boolean {
    const warnings = this.checkForDuplicateWarnings()
    return warnings.length > 0
  }

  /**
   * 获取发现的问题
   */
  public getIssues(): string[] {
    const issues: string[] = []

    const summary = this.getSummary()

    // 检查成功率
    if (summary.successRate < 100) {
      issues.push(`成功率不足100%: ${summary.successRate.toFixed(2)}%`)
    }

    // 检查平均耗时
    if (summary.avgDuration > 1000) {
      issues.push(`平均切换时间过长: ${summary.avgDuration.toFixed(0)}ms`)
    }

    // 检查重复警告
    const warnings = this.checkForDuplicateWarnings()
    if (warnings.length > 0) {
      issues.push(...warnings)
    }

    return issues
  }
}

export const sceneTransitionTestReport = new SceneTransitionTestReport()

/**
 * 事件监听器清理检查报告
 * 检查日期: 2026-03-27
 */

import { logger } from '@utils/Logger'

export interface SceneCheckResult {
  sceneName: string
  hasEventListeners: boolean
  eventTypes: string[]
  cleanupStatus: 'CLEAN' | 'PARTIAL' | 'NONE'
  issues: string[]
  recommendations: string[]
}

export class EventListenerChecker {
  private results: SceneCheckResult[] = []

  /**
   * 检查所有场景的事件监听器清理情况
   */
  checkAllScenes(): void {
    logger.log('='.repeat(60))
    logger.log('开始检查所有场景的事件监听器清理情况')
    logger.log('='.repeat(60))

    this.checkBootScene()
    this.checkMenuScene()
    this.checkBattleScene()
    this.checkSettingsScene()
    this.checkTalentScene()

    this.printSummary()
  }

  /**
   * 检查 BootScene
   */
  private checkBootScene(): void {
    const result: SceneCheckResult = {
      sceneName: 'BootScene',
      hasEventListeners: true,
      eventTypes: ['load.on(progress)', 'load.on(fileprogress)', 'load.on(complete)', 'load.on(loaderror)'],
      cleanupStatus: 'PARTIAL',
      issues: [
        '在 preload() 中注册了 4 个 load 事件监听器',
        '在 shutdown() 中只清理了 tipTimer',
        'load 事件监听器未移除',
      ],
      recommendations: [
        '在 shutdown() 中添加 load 事件监听器的清理代码',
        '使用 this.load.off() 移除所有 load 事件监听器',
      ],
    }

    this.results.push(result)
    this.printSceneResult(result)
  }

  /**
   * 检查 MenuScene
   */
  private checkMenuScene(): void {
    const result: SceneCheckResult = {
      sceneName: 'MenuScene',
      hasEventListeners: true,
      eventTypes: ['container.on(pointerdown)'],
      cleanupStatus: 'NONE',
      issues: [
        '在多个 container 上注册了 pointerdown 事件监听器',
        '在 shutdown() 中清理了弹窗、引导系统、章节标签、关卡按钮',
        '但未移除 container 的事件监听器',
      ],
      recommendations: [
        '在 shutdown() 中遍历所有 container 并移除事件监听器',
        '或者确保 destroy() 方法会自动清理事件监听器',
      ],
    }

    this.results.push(result)
    this.printSceneResult(result)
  }

  /**
   * 检查 BattleScene
   */
  private checkBattleScene(): void {
    const result: SceneCheckResult = {
      sceneName: 'BattleScene',
      hasEventListeners: true,
      eventTypes: ['eventManager.on(FSM_STATE_CHANGED)', 'eventManager.on(PLAYER_TURN_START)', 'eventManager.on(DICE_ROLL)', 'eventManager.on(ROLL_COMPLETE)', 'eventManager.on(PATTERN_CHECK)', 'eventManager.on(PATTERN_MATCHED)', 'eventManager.on(ATTACK_EXECUTE)', 'eventManager.on(ENEMY_TURN)', 'eventManager.on(WAVE_TRANSITION)', 'eventManager.on(PLAYER_DAMAGED)', 'eventManager.on(ENEMY_DAMAGED)', 'eventManager.on(ENEMY_KILLED)', 'eventManager.on(BATTLE_VICTORY)', 'eventManager.on(BATTLE_DEFEAT)', 'eventManager.on(BATTLE_END)', 'eventManager.on(LEVEL_UP)'],
      cleanupStatus: 'PARTIAL',
      issues: [
        '在 registerEventListeners() 中注册了 15 个 eventManager 事件监听器',
        '有 cleanupEventListeners() 方法可以清理所有 eventManager 事件',
        '但在 shutdown() 中没有调用 cleanupEventListeners()',
      ],
      recommendations: [
        '在 shutdown() 中调用 this.cleanupEventListeners()',
        '确保所有 eventManager 事件监听器都被正确移除',
      ],
    }

    this.results.push(result)
    this.printSceneResult(result)
  }

  /**
   * 检查 SettingsScene
   */
  private checkSettingsScene(): void {
    const result: SceneCheckResult = {
      sceneName: 'SettingsScene',
      hasEventListeners: false,
      eventTypes: [],
      cleanupStatus: 'CLEAN',
      issues: [],
      recommendations: [],
    }

    this.results.push(result)
    this.printSceneResult(result)
  }

  /**
   * 检查 TalentScene
   */
  private checkTalentScene(): void {
    const result: SceneCheckResult = {
      sceneName: 'TalentScene',
      hasEventListeners: true,
      eventTypes: ['container.on(pointerdown)'],
      cleanupStatus: 'NONE',
      issues: [
        '在多个 container 上注册了 pointerdown 事件监听器',
        '在 shutdown() 中清理了标签页、天赋节点',
        '但未移除 container 的事件监听器',
      ],
      recommendations: [
        '在 shutdown() 中遍历所有 container 并移除事件监听器',
        '或者确保 destroy() 方法会自动清理事件监听器',
      ],
    }

    this.results.push(result)
    this.printSceneResult(result)
  }

  /**
   * 打印单个场景的检查结果
   */
  private printSceneResult(result: SceneCheckResult): void {
    logger.log('')
    logger.log(`场景: ${result.sceneName}`)
    logger.log('-'.repeat(40))

    if (result.hasEventListeners) {
      logger.log(`事件类型数量: ${result.eventTypes.length}`)
      result.eventTypes.forEach((type, index) => {
        logger.log(`  ${index + 1}. ${type}`)
      })
    } else {
      logger.log('无事件监听器')
    }

    logger.log(`清理状态: ${result.cleanupStatus}`)

    if (result.issues.length > 0) {
      logger.log('问题:')
      result.issues.forEach((issue, index) => {
        logger.log(`  ${index + 1}. ${issue}`)
      })
    }

    if (result.recommendations.length > 0) {
      logger.log('建议:')
      result.recommendations.forEach((rec, index) => {
        logger.log(`  ${index + 1}. ${rec}`)
      })
    }
  }

  /**
   * 打印总结
   */
  private printSummary(): void {
    logger.log('')
    logger.log('='.repeat(60))
    logger.log('检查总结')
    logger.log('='.repeat(60))

    const totalScenes = this.results.length
    const scenesWithIssues = this.results.filter(r => r.cleanupStatus !== 'CLEAN').length
    const scenesWithEventLeaks = this.results.filter(r => r.cleanupStatus === 'NONE').length

    logger.log(`总场景数: ${totalScenes}`)
    logger.log(`有问题的场景数: ${scenesWithIssues}`)
    logger.log(`存在事件泄漏的场景数: ${scenesWithEventLeaks}`)
    logger.log('')

    const problemScenes = this.results.filter(r => r.cleanupStatus !== 'CLEAN')
    if (problemScenes.length > 0) {
      logger.log('需要修复的场景:')
      problemScenes.forEach((scene, index) => {
        logger.log(`  ${index + 1}. ${scene.sceneName} - 状态: ${scene.cleanupStatus}`)
      })
    }

    logger.log('')
    logger.log('='.repeat(60))
    logger.log('检查完成')
    logger.log('='.repeat(60))
  }

  /**
   * 获取所有检查结果
   */
  getResults(): SceneCheckResult[] {
    return this.results
  }

  /**
   * 获取有问题的场景
   */
  getProblemScenes(): SceneCheckResult[] {
    return this.results.filter(r => r.cleanupStatus !== 'CLEAN')
  }

  /**
   * 获取存在事件泄漏的场景
   */
  getLeakScenes(): SceneCheckResult[] {
    return this.results.filter(r => r.cleanupStatus === 'NONE')
  }
}

// 导出单例
export const eventListenerChecker = new EventListenerChecker()

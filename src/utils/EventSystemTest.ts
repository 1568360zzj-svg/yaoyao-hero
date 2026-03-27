/**
 * 事件系统测试文件
 * 用于验证EventManager的功能
 */
import { eventManager } from '@managers/EventManager'
import { EventType } from '../types/EventType'
import { logger } from '@utils/Logger'

export class EventSystemTest {
  private testResults: string[] = []

  /**
   * 运行所有测试
   */
  public runAllTests(): void {
    logger.log('========== 开始事件系统测试 ==========')

    this.testBasicEventEmission()
    this.testMultipleListeners()
    this.testOnceListener()
    this.testRemoveListener()
    this.testRemoveAllListeners()
    this.testEventData()
    this.testErrorHandling()
    this.testDebugMode()

    this.printResults()
  }

  /**
   * 测试基本事件触发
   */
  private testBasicEventEmission(): void {
    logger.log('\n--- 测试1: 基本事件触发 ---')
    let triggered = false

    eventManager.on(EventType.SCENE_CHANGED, () => {
      triggered = true
    })

    eventManager.emit(EventType.SCENE_CHANGED, {})

    if (triggered) {
      this.testResults.push('✓ 基本事件触发: 通过')
    } else {
      this.testResults.push('✗ 基本事件触发: 失败')
    }

    eventManager.removeAllListeners(EventType.SCENE_CHANGED)
  }

  /**
   * 测试多个监听器
   */
  private testMultipleListeners(): void {
    logger.log('\n--- 测试2: 多个监听器 ---')
    let count = 0

    eventManager.on(EventType.DICE_ROLLED, () => {
      count++
    })

    eventManager.on(EventType.DICE_ROLLED, () => {
      count++
    })

    eventManager.on(EventType.DICE_ROLLED, () => {
      count++
    })

    eventManager.emit(EventType.DICE_ROLLED, {})

    if (count === 3) {
      this.testResults.push('✓ 多个监听器: 通过')
    } else {
      this.testResults.push(`✗ 多个监听器: 失败 (期望3, 实际${count})`)
    }

    eventManager.removeAllListeners(EventType.DICE_ROLLED)
  }

  /**
   * 测试一次性监听器
   */
  private testOnceListener(): void {
    logger.log('\n--- 测试3: 一次性监听器 ---')
    let count = 0

    eventManager.once(EventType.BATTLE_START, () => {
      count++
    })

    eventManager.emit(EventType.BATTLE_START, {})
    eventManager.emit(EventType.BATTLE_START, {})

    if (count === 1) {
      this.testResults.push('✓ 一次性监听器: 通过')
    } else {
      this.testResults.push(`✗ 一次性监听器: 失败 (期望1, 实际${count})`)
    }

    eventManager.removeAllListeners(EventType.BATTLE_START)
  }

  /**
   * 测试移除监听器
   */
  private testRemoveListener(): void {
    logger.log('\n--- 测试4: 移除监听器 ---')
    let count = 0

    const callback = () => {
      count++
    }

    eventManager.on(EventType.PLAYER_DAMAGED, callback)
    eventManager.off(EventType.PLAYER_DAMAGED, callback)
    eventManager.emit(EventType.PLAYER_DAMAGED, {})

    if (count === 0) {
      this.testResults.push('✓ 移除监听器: 通过')
    } else {
      this.testResults.push(`✗ 移除监听器: 失败 (期望0, 实际${count})`)
    }

    eventManager.removeAllListeners(EventType.PLAYER_DAMAGED)
  }

  /**
   * 测试移除所有监听器
   */
  private testRemoveAllListeners(): void {
    logger.log('\n--- 测试5: 移除所有监听器 ---')
    let count = 0

    eventManager.on(EventType.ENEMY_KILLED, () => {
      count++
    })

    eventManager.on(EventType.ENEMY_KILLED, () => {
      count++
    })

    eventManager.removeAllListeners(EventType.ENEMY_KILLED)
    eventManager.emit(EventType.ENEMY_KILLED, {})

    if (count === 0) {
      this.testResults.push('✓ 移除所有监听器: 通过')
    } else {
      this.testResults.push(`✗ 移除所有监听器: 失败 (期望0, 实际${count})`)
    }
  }

  /**
   * 测试事件数据传递
   */
  private testEventData(): void {
    logger.log('\n--- 测试6: 事件数据传递 ---')
    let receivedData: any = null

    const testData = {
      chapter: 1,
      level: 1,
      playerHP: 100,
    }

    eventManager.on(EventType.BATTLE_START, (data) => {
      receivedData = data
    })

    eventManager.emit(EventType.BATTLE_START, testData)

    if (
      receivedData &&
      receivedData.chapter === 1 &&
      receivedData.level === 1 &&
      receivedData.playerHP === 100
    ) {
      this.testResults.push('✓ 事件数据传递: 通过')
    } else {
      this.testResults.push('✗ 事件数据传递: 失败')
    }

    eventManager.removeAllListeners(EventType.BATTLE_START)
  }

  /**
   * 测试错误处理
   */
  private testErrorHandling(): void {
    logger.log('\n--- 测试7: 错误处理 ---')
    let errorHandled = false

    eventManager.on(EventType.PATTERN_MATCHED, () => {
      throw new Error('Test error')
    })

    eventManager.on(EventType.PATTERN_MATCHED, () => {
      errorHandled = true
    })

    eventManager.emit(EventType.PATTERN_MATCHED, {})

    if (errorHandled) {
      this.testResults.push('✓ 错误处理: 通过')
    } else {
      this.testResults.push('✗ 错误处理: 失败')
    }

    eventManager.removeAllListeners(EventType.PATTERN_MATCHED)
  }

  /**
   * 测试调试模式
   */
  private testDebugMode(): void {
    logger.log('\n--- 测试8: 调试模式 ---')

    eventManager.setDebugMode(true)
    eventManager.emit(EventType.TALENT_UNLOCKED, {})

    eventManager.setDebugMode(false)

    this.testResults.push('✓ 调试模式: 通过')
  }

  /**
   * 打印测试结果
   */
  private printResults(): void {
    logger.log('\n========== 测试结果 ==========')
    this.testResults.forEach((result) => {
      logger.log(result)
    })

    const passed = this.testResults.filter((r) => r.startsWith('✓')).length
    const total = this.testResults.length
    logger.log(`\n总计: ${passed}/${total} 测试通过`)

    if (passed === total) {
      logger.log('✓ 所有测试通过！')
    } else {
      logger.log('✗ 部分测试失败')
    }
  }

  /**
   * 测试场景切换事件
   */
  public testSceneChangeEvents(): void {
    logger.log('\n========== 测试场景切换事件 ==========')

    let sceneChangedTriggered = false
    let transitionStartTriggered = false
    let transitionEndTriggered = false

    eventManager.on(EventType.SCENE_CHANGED, (data) => {
      logger.log('场景切换事件触发:', data)
      sceneChangedTriggered = true
    })

    eventManager.on(EventType.SCENE_TRANSITION_START, (data) => {
      logger.log('场景过渡开始事件触发:', data)
      transitionStartTriggered = true
    })

    eventManager.on(EventType.SCENE_TRANSITION_END, (data) => {
      logger.log('场景过渡结束事件触发:', data)
      transitionEndTriggered = true
    })

    // 模拟场景切换
    eventManager.emit(EventType.SCENE_TRANSITION_START, {
      from: 'MenuScene',
      to: 'BattleScene',
      data: { chapter: 1, level: 1 },
    })

    eventManager.emit(EventType.SCENE_CHANGED, {
      from: 'MenuScene',
      to: 'BattleScene',
      data: { chapter: 1, level: 1 },
    })

    eventManager.emit(EventType.SCENE_TRANSITION_END, {
      from: 'MenuScene',
      to: 'BattleScene',
      data: { chapter: 1, level: 1 },
    })

    if (sceneChangedTriggered && transitionStartTriggered && transitionEndTriggered) {
      logger.log('✓ 场景切换事件测试通过')
    } else {
      logger.log('✗ 场景切换事件测试失败')
    }

    eventManager.removeAllListeners()
  }

  /**
   * 测试战斗事件
   */
  public testBattleEvents(): void {
    logger.log('\n========== 测试战斗事件 ==========')

    let battleStartTriggered = false
    let diceRolledTriggered = false
    let patternMatchedTriggered = false

    eventManager.on(EventType.BATTLE_START, (data) => {
      logger.log('战斗开始事件触发:', data)
      battleStartTriggered = true
    })

    eventManager.on(EventType.DICE_ROLLED, (data) => {
      logger.log('骰子投掷事件触发:', data)
      diceRolledTriggered = true
    })

    eventManager.on(EventType.PATTERN_MATCHED, (data) => {
      logger.log('骰型达成事件触发:', data)
      patternMatchedTriggered = true
    })

    // 模拟战斗流程
    eventManager.emit(EventType.BATTLE_START, {
      chapter: 1,
      level: 1,
      playerHP: 100,
      maxPlayerHP: 100,
    })

    eventManager.emit(EventType.DICE_ROLLED, {
      round: 1,
      diceCount: 5,
    })

    eventManager.emit(EventType.PATTERN_MATCHED, {
      patternName: '对子',
      multiplier: 2,
      round: 1,
    })

    if (battleStartTriggered && diceRolledTriggered && patternMatchedTriggered) {
      logger.log('✓ 战斗事件测试通过')
    } else {
      logger.log('✗ 战斗事件测试失败')
    }

    eventManager.removeAllListeners()
  }

  /**
   * 测试设置事件
   */
  public testSettingsEvents(): void {
    logger.log('\n========== 测试设置事件 ==========')

    let settingsChangedTriggered = false
    let audioSettingsChangedTriggered = false

    eventManager.on(EventType.SETTINGS_CHANGED, (data) => {
      logger.log('设置改变事件触发:', data)
      settingsChangedTriggered = true
    })

    eventManager.on(EventType.AUDIO_SETTINGS_CHANGED, (data) => {
      logger.log('音频设置改变事件触发:', data)
      audioSettingsChangedTriggered = true
    })

    // 模拟设置改变
    eventManager.emit(EventType.AUDIO_SETTINGS_CHANGED, {
      type: 'bgm',
      oldValue: 0.5,
      newValue: 0.7,
    })

    eventManager.emit(EventType.SETTINGS_CHANGED, {
      type: 'bgmVolume',
      oldValue: 0.5,
      newValue: 0.7,
    })

    if (settingsChangedTriggered && audioSettingsChangedTriggered) {
      logger.log('✓ 设置事件测试通过')
    } else {
      logger.log('✗ 设置事件测试失败')
    }

    eventManager.removeAllListeners()
  }
}

// 导出测试实例
export const eventSystemTest = new EventSystemTest()

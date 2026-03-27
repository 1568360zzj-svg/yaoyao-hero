/**
 * EventManager使用示例
 * 展示如何在游戏中使用事件系统
 */
import { eventManager } from '@managers/EventManager'
import { EventType } from '../types/EventType'
import { logger } from '@utils/Logger'

// ============================================
// 示例1: 基本事件监听和触发
// ============================================
export function example1_BasicUsage(): void {
  logger.log('=== 示例1: 基本事件监听和触发 ===')

  // 监听场景切换事件
  eventManager.on(EventType.SCENE_CHANGED, (data) => {
    logger.log(`场景从 ${data.from} 切换到 ${data.to}`)
  })

  // 触发场景切换事件
  eventManager.emit(EventType.SCENE_CHANGED, {
    from: 'MenuScene',
    to: 'BattleScene',
    data: { chapter: 1, level: 1 },
  })

  // 移除监听器
  eventManager.removeAllListeners(EventType.SCENE_CHANGED)
}

// ============================================
// 示例2: 多个监听器
// ============================================
export function example2_MultipleListeners(): void {
  logger.log('\n=== 示例2: 多个监听器 ===')

  // 添加多个监听器
  eventManager.on(EventType.DICE_ROLLED, () => {
    logger.log('监听器1: 骰子投掷了')
  })

  eventManager.on(EventType.DICE_ROLLED, () => {
    logger.log('监听器2: 骰子投掷了')
  })

  eventManager.on(EventType.DICE_ROLLED, () => {
    logger.log('监听器3: 骰子投掷了')
  })

  // 触发事件，所有监听器都会被调用
  eventManager.emit(EventType.DICE_ROLLED, {
    round: 1,
    diceCount: 5,
  })

  eventManager.removeAllListeners(EventType.DICE_ROLLED)
}

// ============================================
// 示例3: 一次性监听器
// ============================================
export function example3_OnceListener(): void {
  logger.log('\n=== 示例3: 一次性监听器 ===')

  let count = 0

  // 添加一次性监听器
  eventManager.once(EventType.BATTLE_START, () => {
    count++
    logger.log('战斗开始（只会触发一次）')
  })

  // 触发两次，但只会执行一次
  eventManager.emit(EventType.BATTLE_START, {})
  eventManager.emit(EventType.BATTLE_START, {})

  logger.log(`实际触发次数: ${count} (期望: 1)`)

  eventManager.removeAllListeners(EventType.BATTLE_START)
}

// ============================================
// 示例4: 移除特定监听器
// ============================================
export function example4_RemoveSpecificListener(): void {
  logger.log('\n=== 示例4: 移除特定监听器 ===')

  let count = 0

  // 定义回调函数
  const callback = () => {
    count++
    logger.log('监听器被调用')
  }

  // 添加监听器
  eventManager.on(EventType.PLAYER_DAMAGED, callback)

  // 触发事件
  eventManager.emit(EventType.PLAYER_DAMAGED, { damage: 10 })
  console.log(`第一次触发后: ${count}`)

  // 移除监听器
  eventManager.off(EventType.PLAYER_DAMAGED, callback)

  // 再次触发，但监听器已被移除
  eventManager.emit(EventType.PLAYER_DAMAGED, { damage: 20 })
  console.log(`第二次触发后: ${count}`)

  eventManager.removeAllListeners(EventType.PLAYER_DAMAGED)
}

// ============================================
// 示例5: 事件数据传递
// ============================================
export function example5_EventData(): void {
  console.log('\n=== 示例5: 事件数据传递 ===')

  // 监听战斗开始事件，接收数据
  eventManager.on(EventType.BATTLE_START, (data) => {
    logger.log(`战斗开始 - 章节: ${data.chapter}, 关卡: ${data.level}`)
    logger.log(`玩家HP: ${data.playerHP}/${data.maxPlayerHP}`)
  })

  // 触发事件并传递数据
  eventManager.emit(EventType.BATTLE_START, {
    chapter: 2,
    level: 5,
    playerHP: 100,
    maxPlayerHP: 100,
  })

  eventManager.removeAllListeners(EventType.BATTLE_START)
}

// ============================================
// 示例6: 类型安全的事件数据
// ============================================
export function example6_TypeSafeEvents(): void {
  console.log('\n=== 示例6: 类型安全的事件数据 ===')

  // TypeScript会提供类型检查
  eventManager.on(EventType.TALENT_UNLOCKED, (data) => {
    // data.tab, data.layer, data.index 都有类型提示
    logger.log(`天赋解锁 - 标签: ${data.tab}, 层级: ${data.layer}, 索引: ${data.index}`)
    logger.log(`天赋ID: ${data.talentId}`)
  })

  eventManager.emit(EventType.TALENT_UNLOCKED, {
    tab: 'fate',
    layer: 2,
    index: 1,
    talentId: 'fate_2_1',
  })

  eventManager.removeAllListeners(EventType.TALENT_UNLOCKED)
}

// ============================================
// 示例7: 战斗场景中的事件使用
// ============================================
export function example7_BattleSceneUsage(): void {
  console.log('\n=== 示例7: 战斗场景中的事件使用 ===')

  // 监听战斗开始事件
  eventManager.on(EventType.BATTLE_START, (data) => {
    logger.log(`战斗开始！第${data.chapter}章 第${data.level}关`)
  })

  // 监听骰子投掷事件
  eventManager.on(EventType.DICE_ROLLED, (data) => {
    logger.log(`第${data.round}回合投掷了${data.diceCount}颗骰子`)
  })

  // 监听骰型达成事件
  eventManager.on(EventType.PATTERN_MATCHED, (data) => {
    logger.log(`达成骰型: ${data.patternName} (x${data.multiplier})`)
  })

  // 监听玩家受伤事件
  eventManager.on(EventType.PLAYER_DAMAGED, (data) => {
    logger.log(`玩家受到${data.damage}点伤害，剩余HP: ${data.currentHP}/${data.maxHP}`)
  })

  // 监听敌人被击杀事件
  eventManager.on(EventType.ENEMY_KILLED, (data) => {
    logger.log(`敌人${data.enemyId}被击杀！`)
  })

  // 监听战斗胜利事件
  eventManager.on(EventType.BATTLE_VICTORY, (data) => {
    logger.log(`战斗胜利！耗时${data.rounds}回合`)
  })

  // 模拟战斗流程
  eventManager.emit(EventType.BATTLE_START, {
    chapter: 1,
    level: 1,
    playerHP: 100,
    maxPlayerHP: 100,
  })

  eventManager.emit(EventType.DICE_ROLLED, { round: 1, diceCount: 5 })
  eventManager.emit(EventType.PATTERN_MATCHED, { patternName: '对子', multiplier: 2, round: 1 })
  eventManager.emit(EventType.PLAYER_DAMAGED, { damage: 10, currentHP: 90, maxHP: 100 })
  eventManager.emit(EventType.ENEMY_KILLED, { enemyId: 'enemy_1', round: 1 })
  eventManager.emit(EventType.BATTLE_VICTORY, { chapter: 1, level: 1, rounds: 5, remainingHP: 80 })

  eventManager.removeAllListeners()
}

// ============================================
// 示例8: 设置场景中的事件使用
// ============================================
export function example8_SettingsSceneUsage(): void {
  console.log('\n=== 示例8: 设置场景中的事件使用 ===')

  // 监听设置改变事件
  eventManager.on(EventType.SETTINGS_CHANGED, (data) => {
    logger.log(`设置改变: ${data.type} 从 ${data.oldValue} 变为 ${data.newValue}`)
  })

  // 监听音频设置改变事件
  eventManager.on(EventType.AUDIO_SETTINGS_CHANGED, (data) => {
    logger.log(`音频设置改变: ${data.type} 音量从 ${data.oldValue} 变为 ${data.newValue}`)
  })

  // 监听游戏设置改变事件
  eventManager.on(EventType.GAME_SETTINGS_CHANGED, (data) => {
    logger.log(`游戏设置改变: ${data.type} 从 ${data.oldValue} 变为 ${data.newValue}`)
  })

  // 监听数据保存事件
  eventManager.on(EventType.DATA_SAVED, (data) => {
    logger.log(`数据已保存: ${data.type}`)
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

  eventManager.emit(EventType.GAME_SETTINGS_CHANGED, {
    type: 'timerEnabled',
    oldValue: true,
    newValue: false,
  })

  eventManager.emit(EventType.DATA_SAVED, {
    type: 'settings',
    data: { bgmVolume: 0.7, sfxVolume: 0.8 },
  })

  eventManager.removeAllListeners()
}

// ============================================
// 示例9: 清理事件监听器
// ============================================
export function example9_Cleanup(): void {
  console.log('\n=== 示例9: 清理事件监听器 ===')

  // 添加多个监听器
  eventManager.on(EventType.SCENE_CHANGED, () => console.log('场景切换1'))
  eventManager.on(EventType.SCENE_CHANGED, () => console.log('场景切换2'))
  eventManager.on(EventType.DICE_ROLLED, () => console.log('骰子投掷'))
  eventManager.on(EventType.BATTLE_START, () => console.log('战斗开始'))

  console.log('当前事件数量:', eventManager.eventNames().length)

  // 移除特定事件的所有监听器
  eventManager.removeAllListeners(EventType.SCENE_CHANGED)
  console.log('移除SCENE_CHANGED后:', eventManager.eventNames().length)

  // 移除所有监听器
  eventManager.removeAllListeners()
  console.log('清理所有后:', eventManager.eventNames().length)
}

// ============================================
// 示例10: 调试模式
// ============================================
export function example10_DebugMode(): void {
  console.log('\n=== 示例10: 调试模式 ===')

  // 启用调试模式
  eventManager.setDebugMode(true)

  // 添加监听器
  eventManager.on(EventType.DICE_ROLLED, () => {
    logger.log('骰子投掷了')
  })

  // 触发事件（会输出调试信息）
  eventManager.emit(EventType.DICE_ROLLED, { round: 1, diceCount: 5 })

  // 关闭调试模式
  eventManager.setDebugMode(false)

  // 再次触发（不会输出调试信息）
  eventManager.emit(EventType.DICE_ROLLED, { round: 2, diceCount: 5 })

  eventManager.removeAllListeners()
}

// ============================================
// 运行所有示例
// ============================================
export function runAllExamples(): void {
  console.log('========== EventManager使用示例 ==========\n')

  example1_BasicUsage()
  example2_MultipleListeners()
  example3_OnceListener()
  example4_RemoveSpecificListener()
  example5_EventData()
  example6_TypeSafeEvents()
  example7_BattleSceneUsage()
  example8_SettingsSceneUsage()
  example9_Cleanup()
  example10_DebugMode()

  console.log('\n========== 所有示例运行完成 ==========')
}

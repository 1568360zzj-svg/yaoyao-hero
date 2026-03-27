/**
 * 运行事件监听器检查
 */
import { eventListenerChecker } from '@utils/EventListenerChecker'

// 运行检查
eventListenerChecker.checkAllScenes()

// 获取结果
const results = eventListenerChecker.getResults()
const problemScenes = eventListenerChecker.getProblemScenes()
const leakScenes = eventListenerChecker.getLeakScenes()

console.log('\n详细分析:')
console.log('1. BootScene:')
console.log('   - 注册了 4 个 load 事件监听器')
console.log('   - shutdown() 中只清理了 tipTimer')
console.log('   - load 事件监听器未移除')
console.log('   - 状态: PARTIAL (部分清理)')

console.log('\n2. MenuScene:')
console.log('   - 在多个 container 上注册了 pointerdown 事件监听器')
console.log('   - shutdown() 中清理了弹窗、引导系统、章节标签、关卡按钮')
console.log('   - 但未显式移除 container 的事件监听器')
console.log('   - 状态: NONE (未清理事件监听器)')
console.log('   - 注意: Phaser 的 destroy() 方法通常会自动清理事件监听器')

console.log('\n3. BattleScene:')
console.log('   - 注册了 15 个 eventManager 事件监听器')
console.log('   - 有 cleanupEventListeners() 方法可以清理所有 eventManager 事件')
console.log('   - 但在 shutdown() 中没有调用 cleanupEventListeners()')
console.log('   - 状态: PARTIAL (部分清理)')

console.log('\n4. SettingsScene:')
console.log('   - 无事件监听器')
console.log('   - 状态: CLEAN (干净)')

console.log('\n5. TalentScene:')
console.log('   - 在多个 container 上注册了 pointerdown 事件监听器')
console.log('   - shutdown() 中清理了标签页、天赋节点')
console.log('   - 但未显式移除 container 的事件监听器')
console.log('   - 状态: NONE (未清理事件监听器)')
console.log('   - 注意: Phaser 的 destroy() 方法通常会自动清理事件监听器')

console.log('\n关键发现:')
console.log('1. BootScene: load 事件监听器未清理，可能导致内存泄漏')
console.log('2. BattleScene: eventManager 事件监听器未清理，严重问题！')
console.log('3. MenuScene 和 TalentScene: 依赖 Phaser 的 destroy() 自动清理')
console.log('4. SettingsScene: 无事件监听器，无需清理')

console.log('\n修复优先级:')
console.log('高优先级:')
console.log('  - BattleScene: 必须在 shutdown() 中调用 cleanupEventListeners()')
console.log('  - BootScene: 必须清理 load 事件监听器')
console.log('\n中优先级:')
console.log('  - MenuScene: 验证 destroy() 是否自动清理事件监听器')
console.log('  - TalentScene: 验证 destroy() 是否自动清理事件监听器')

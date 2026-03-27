/**
 * 事件系统验证脚本
 * 验证EventManager和EventType是否可以正常导入和使用
 */

// 测试导入
console.log('开始测试事件系统...')

try {
  // 测试EventType导入
  const EventType = require('./src/types/EventType.ts')
  console.log('✓ EventType导入成功')

  // 测试EventManager导入
  const EventManager = require('./src/managers/EventManager.ts')
  console.log('✓ EventManager导入成功')

  // 测试事件管理器实例
  const eventManager = EventManager.eventManager || EventManager.EventManager?.getInstance()
  if (eventManager) {
    console.log('✓ EventManager实例创建成功')
  } else {
    console.log('✗ EventManager实例创建失败')
  }

  console.log('\n事件系统验证完成！')
} catch (error) {
  console.error('✗ 事件系统验证失败:', error.message)
  process.exit(1)
}

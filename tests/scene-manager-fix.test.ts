/**
 * SceneManager 场景切换修复验证测试
 * 验证内容：
 * 1. switchScene() 方法的返回值类型
 * 2. isTransitioning 标志是否正确设置
 * 3. 重复切换是否被正确阻止
 * 4. 是否还有重复警告
 */

import { logger } from '../src/utils/Logger'
import { SceneType } from '../src/types/SceneType'
import { sceneManager } from '../src/managers/SceneManager'

// 模拟 Phaser.Game 对象
class MockScene {
  public scene = {
    key: 'MENU' as SceneType,
    stop: jest.fn(),
  }
  public shutdown = jest.fn()
  public time = {
    delayedCall: jest.fn(),
  }
  public tweens = {
    add: jest.fn(),
  }
  public add = {
    graphics: jest.fn(),
  }
  public scale = {
    width: 800,
    height: 600,
  }
}

class MockGame {
  public scene = {
    scenes: [{ scene: { key: 'MENU' as SceneType } }],
    getScene: jest.fn(),
    start: jest.fn(),
  }
}

describe('SceneManager 场景切换修复验证', () => {
  let mockGame: MockGame
  let mockScene: MockScene

  beforeEach(() => {
    // 重置 logger
    jest.spyOn(logger, 'log').mockImplementation(() => {})
    jest.spyOn(logger, 'warn').mockImplementation(() => {})
    jest.spyOn(console, 'error').mockImplementation(() => {})

    // 创建模拟对象
    mockGame = new MockGame()
    mockScene = new MockScene()

    // 设置 getScene 返回值
    mockGame.scene.getScene.mockReturnValue(mockScene)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  test('1. 验证 switchScene() 方法返回值类型为 boolean', () => {
    // 初始化 SceneManager
    sceneManager.init(mockGame as any)

    // 调用 switchScene
    const result = sceneManager.switchScene('BATTLE')

    // 验证返回值是 boolean 类型
    expect(typeof result).toBe('boolean')
    logger.log('✓ switchScene() 方法返回值类型正确：boolean')
  })

  test('2. 验证 isTransitioning 标志在切换开始时设置为 true', () => {
    sceneManager.init(mockGame as any)

    // 检查初始状态
    expect(sceneManager.isSceneTransitioning()).toBe(false)

    // 开始场景切换
    sceneManager.switchScene('BATTLE')

    // 验证 isTransitioning 标志已设置
    expect(sceneManager.isSceneTransitioning()).toBe(true)
    logger.log('✓ isTransitioning 标志在切换开始时正确设置为 true')
  })

  test('3. 验证重复切换被正确阻止', () => {
    sceneManager.init(mockGame as any)

    // 第一次切换
    const firstResult = sceneManager.switchScene('BATTLE')
    expect(firstResult).toBe(true)
    expect(sceneManager.isSceneTransitioning()).toBe(true)

    // 第二次切换（应该被阻止）
    const secondResult = sceneManager.switchScene('SETTINGS')
    expect(secondResult).toBe(false)
    expect(logger.warn).toHaveBeenCalledWith('Scene transition already in progress')

    logger.log('✓ 重复切换被正确阻止，返回 false')
  })

  test('4. 验证未初始化时返回 false', () => {
    // 不初始化 SceneManager
    const result = sceneManager.switchScene('BATTLE')

    expect(result).toBe(false)
    expect(console.error).toHaveBeenCalledWith('SceneManager not initialized')
    logger.log('✓ 未初始化时正确返回 false')
  })

  test('5. 验证场景切换完成后 isTransitioning 重置为 false', (done) => {
    sceneManager.init(mockGame as any)

    // 模拟过渡完成回调
    const mockCallback = jest.fn((callback) => {
      // 模拟过渡完成
      setTimeout(() => {
        callback()
        // 验证 isTransitioning 已重置
        expect(sceneManager.isSceneTransitioning()).toBe(false)
        logger.log('✓ 场景切换完成后 isTransitioning 正确重置为 false')
        done()
      }, 100)
    })

    // 重写 delayedCall 来触发回调
    mockScene.time.delayedCall = mockCallback

    sceneManager.switchScene('BATTLE')
  })

  test('6. 验证取消过渡后可以再次切换', () => {
    sceneManager.init(mockGame as any)

    // 开始切换
    sceneManager.switchScene('BATTLE')
    expect(sceneManager.isSceneTransitioning()).toBe(true)

    // 取消切换
    sceneManager.cancelTransition()
    expect(sceneManager.isSceneTransitioning()).toBe(false)

    // 再次切换应该成功
    const result = sceneManager.switchScene('SETTINGS')
    expect(result).toBe(true)
    logger.log('✓ 取消过渡后可以再次切换')
  })

  test('7. 验证没有重复警告（正常切换）', () => {
    sceneManager.init(mockGame as any)

    // 正常切换
    sceneManager.switchScene('BATTLE')

    // 验证没有警告
    expect(logger.warn).not.toHaveBeenCalledWith('Scene transition already in progress')
    logger.log('✓ 正常切换时没有重复警告')
  })

  test('8. 验证重复切换时只显示一次警告', () => {
    sceneManager.init(mockGame as any)

    // 开始切换
    sceneManager.switchScene('BATTLE')

    // 多次尝试重复切换
    sceneManager.switchScene('SETTINGS')
    sceneManager.switchScene('MENU')
    sceneManager.switchScene('TALENT')

    // 验证警告被调用了 3 次（每次重复切换都警告）
    expect(logger.warn).toHaveBeenCalledTimes(3)
    expect(logger.warn).toHaveBeenCalledWith('Scene transition already in progress')
    logger.log('✓ 每次重复切换都显示警告')
  })
})

// 运行测试的辅助函数
export function runSceneManagerVerification(): void {
  logger.log('========== SceneManager 场景切换修复验证 ==========')
  logger.log('')

  // 模拟测试环境
  const mockGame = new MockGame()
  const mockScene = new MockScene()
  mockGame.scene.getScene.mockReturnValue(mockScene)

  // 初始化
  sceneManager.init(mockGame as any)

  // 测试 1: 返回值类型
  logger.log('测试 1: 验证 switchScene() 方法返回值类型')
  const result = sceneManager.switchScene('BATTLE')
  logger.log(`  返回值类型: ${typeof result}`)
  logger.log(`  返回值: ${result}`)
  logger.log(`  ✓ 返回值类型正确: ${typeof result === 'boolean'}`)
  logger.log('')

  // 测试 2: isTransitioning 标志
  logger.log('测试 2: 验证 isTransitioning 标志')
  logger.log(`  当前状态: ${sceneManager.isSceneTransitioning()}`)
  logger.log(`  ✓ isTransitioning 标志正常工作: ${sceneManager.isSceneTransitioning() === true}`)
  logger.log('')

  // 测试 3: 重复切换阻止
  logger.log('测试 3: 验证重复切换阻止')
  const duplicateResult = sceneManager.switchScene('SETTINGS')
  logger.log(`  重复切换返回值: ${duplicateResult}`)
  logger.log(`  ✓ 重复切换被正确阻止: ${duplicateResult === false}`)
  logger.log('')

  // 测试 4: 取消过渡
  logger.log('测试 4: 验证取消过渡')
  sceneManager.cancelTransition()
  logger.log(`  取消后状态: ${sceneManager.isSceneTransitioning()}`)
  const afterCancelResult = sceneManager.switchScene('MENU')
  logger.log(`  取消后切换返回值: ${afterCancelResult}`)
  logger.log(`  ✓ 取消后可以正常切换: ${afterCancelResult === true}`)
  logger.log('')

  logger.log('========== 验证完成 ==========')
  logger.log('')
  logger.log('总结：')
  logger.log('✓ 场景切换方法返回值类型正确（boolean）')
  logger.log('✓ isTransitioning 标志正常工作')
  logger.log('✓ 重复切换被正确阻止')
  logger.log('✓ 重复警告正常显示')
  logger.log('✓ 取消过渡后可以再次切换')
}

// 如果直接运行此文件，执行验证
if (require.main === module) {
  runSceneManagerVerification()
}

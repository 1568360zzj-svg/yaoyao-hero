# 事件管理系统 (Event Management System)

## 概述

事件管理系统是游戏的核心基础设施之一，采用观察者模式实现，用于解耦游戏各个系统之间的通信。通过事件系统，不同模块可以相互通信而无需直接依赖，大大提高了代码的可维护性和可扩展性。

## 核心特性

- **单例模式**: 全局唯一的事件管理器实例
- **类型安全**: 完整的TypeScript类型支持
- **灵活的监听**: 支持普通监听和一次性监听
- **事件数据**: 支持传递任意类型的事件数据
- **错误处理**: 自动捕获和处理监听器中的错误
- **调试模式**: 可选的调试日志输出
- **内存管理**: 支持移除单个或所有监听器

## 文件结构

```
src/
├── types/
│   └── EventType.ts          # 事件类型枚举定义
├── managers/
│   └── EventManager.ts       # 事件管理器核心实现
└── utils/
    ├── EventSystemTest.ts    # 事件系统测试套件
    └── EventManagerExamples.ts # 使用示例代码
```

## EventType枚举

事件类型枚举定义了游戏中所有可能的事件，分为以下几类：

### 场景相关事件
- `SCENE_CHANGED` - 场景切换完成
- `SCENE_TRANSITION_START` - 场景过渡开始
- `SCENE_TRANSITION_END` - 场景过渡结束

### 战斗相关事件
- `BATTLE_START` - 战斗开始
- `BATTLE_END` - 战斗结束
- `BATTLE_VICTORY` - 战斗胜利
- `BATTLE_DEFEAT` - 战斗失败

### 骰子相关事件
- `DICE_ROLLED` - 骰子投掷
- `DICE_REROLLED` - 骰子重掷
- `DICE_SELECTED` - 骰子选中
- `DICE_DESELECTED` - 骰子取消选中
- `DICE_LOCKED` - 骰子锁定
- `DICE_UNLOCKED` - 骰子解锁

### 骰型相关事件
- `PATTERN_MATCHED` - 骰型达成
- `PATTERN_FAILED` - 骰型失败

### 伤害相关事件
- `DAMAGE_DEALT` - 造成伤害
- `DAMAGE_TAKEN` - 受到伤害
- `HEAL_RECEIVED` - 接受治疗
- `SHIELD_GAINED` - 获得护盾
- `SHIELD_LOST` - 失去护盾

### 敌人相关事件
- `ENEMY_KILLED` - 敌人被击杀
- `ENEMY_SPAWNED` - 敌人生成
- `ENEMY_TURN_START` - 敌人回合开始
- `ENEMY_TURN_END` - 敌人回合结束

### 玩家相关事件
- `PLAYER_DAMAGED` - 玩家受伤
- `PLAYER_HEALED` - 玩家治疗
- `PLAYER_TURN_START` - 玩家回合开始
- `PLAYER_TURN_END` - 玩家回合结束

### 升级相关事件
- `LEVEL_UP` - 升级
- `EXP_GAINED` - 获得经验

### 天赋相关事件
- `TALENT_UNLOCKED` - 天赋解锁
- `TALENT_POINTS_CHANGED` - 天赋点变化

### 材质相关事件
- `MATERIAL_UNLOCKED` - 材质解锁
- `MATERIAL_EFFECT_TRIGGERED` - 材质效果触发

### 附魔相关事件
- `ENCHANT_EQUIPPED` - 附魔装备
- `ENCHANT_REMOVED` - 附魔移除
- `ENCHANT_EFFECT_TRIGGERED` - 附魔效果触发

### 升级相关事件
- `UPGRADE_SELECTED` - 升级选项选择
- `UPGRADE_APPLIED` - 升级效果应用

### 设置相关事件
- `SETTINGS_CHANGED` - 设置改变
- `AUDIO_SETTINGS_CHANGED` - 音频设置改变
- `GAME_SETTINGS_CHANGED` - 游戏设置改变

### 经济系统事件
- `GOLD_CHANGED` - 金币变化
- `GEMS_CHANGED` - 宝石变化

### 数据持久化事件
- `DATA_SAVED` - 数据保存
- `DATA_LOADED` - 数据加载

### UI相关事件
- `UI_PANEL_OPENED` - UI面板打开
- `UI_PANEL_CLOSED` - UI面板关闭
- `UI_BUTTON_CLICKED` - UI按钮点击

### 引导相关事件
- `TUTORIAL_START` - 引导开始
- `TUTORIAL_STEP` - 引导步骤
- `TUTORIAL_END` - 引导结束

### 其他事件
- `GAME_PAUSED` - 游戏暂停
- `GAME_RESUMED` - 游戏恢复
- `GAME_RESET` - 游戏重置

## API文档

### EventManager类

#### 获取单例实例

```typescript
import { eventManager } from '@managers/EventManager'
```

#### 监听事件

```typescript
// 普通监听
eventManager.on(EventType.SCENE_CHANGED, (data) => {
  console.log('场景切换:', data)
})

// 返回取消监听的函数
const unsubscribe = eventManager.on(EventType.DICE_ROLLED, (data) => {
  console.log('骰子投掷:', data)
})

// 取消监听
unsubscribe()
```

#### 一次性监听

```typescript
eventManager.once(EventType.BATTLE_START, (data) => {
  console.log('战斗开始（只会触发一次）:', data)
})
```

#### 移除监听器

```typescript
// 移除特定监听器
const callback = (data) => { console.log(data) }
eventManager.on(EventType.PLAYER_DAMAGED, callback)
eventManager.off(EventType.PLAYER_DAMAGED, callback)

// 移除指定事件的所有监听器
eventManager.removeAllListeners(EventType.SCENE_CHANGED)

// 移除所有监听器
eventManager.removeAllListeners()
```

#### 触发事件

```typescript
eventManager.emit(EventType.BATTLE_START, {
  chapter: 1,
  level: 1,
  playerHP: 100,
  maxPlayerHP: 100,
})
```

#### 其他方法

```typescript
// 获取指定事件的监听器数量
const count = eventManager.listenerCount(EventType.DICE_ROLLED)

// 获取所有事件名称
const events = eventManager.eventNames()

// 检查是否有监听器
const hasListeners = eventManager.hasListeners(EventType.BATTLE_START)

// 设置调试模式
eventManager.setDebugMode(true)

// 清理所有监听器
eventManager.cleanup()
```

## 使用示例

### 示例1: 基本使用

```typescript
import { eventManager } from '@managers/EventManager'
import { EventType } from '@types/EventType'

// 监听场景切换事件
eventManager.on(EventType.SCENE_CHANGED, (data) => {
  console.log(`场景从 ${data.from} 切换到 ${data.to}`)
})

// 触发事件
eventManager.emit(EventType.SCENE_CHANGED, {
  from: 'MenuScene',
  to: 'BattleScene',
  data: { chapter: 1, level: 1 },
})
```

### 示例2: 战斗场景

```typescript
// 监听战斗开始
eventManager.on(EventType.BATTLE_START, (data) => {
  console.log(`战斗开始！第${data.chapter}章 第${data.level}关`)
})

// 监听骰子投掷
eventManager.on(EventType.DICE_ROLLED, (data) => {
  console.log(`第${data.round}回合投掷了${data.diceCount}颗骰子`)
})

// 监听骰型达成
eventManager.on(EventType.PATTERN_MATCHED, (data) => {
  console.log(`达成骰型: ${data.patternName} (x${data.multiplier})`)
})

// 监听玩家受伤
eventManager.on(EventType.PLAYER_DAMAGED, (data) => {
  console.log(`玩家受到${data.damage}点伤害`)
})

// 监听敌人被击杀
eventManager.on(EventType.ENEMY_KILLED, (data) => {
  console.log(`敌人${data.enemyId}被击杀！`)
})

// 监听战斗胜利
eventManager.on(EventType.BATTLE_VICTORY, (data) => {
  console.log(`战斗胜利！耗时${data.rounds}回合`)
})
```

### 示例3: 设置场景

```typescript
// 监听设置改变
eventManager.on(EventType.SETTINGS_CHANGED, (data) => {
  console.log(`设置改变: ${data.type} 从 ${data.oldValue} 变为 ${data.newValue}`)
})

// 监听音频设置改变
eventManager.on(EventType.AUDIO_SETTINGS_CHANGED, (data) => {
  console.log(`音频设置改变: ${data.type} 音量从 ${data.oldValue} 变为 ${data.newValue}`)
})

// 监听游戏设置改变
eventManager.on(EventType.GAME_SETTINGS_CHANGED, (data) => {
  console.log(`游戏设置改变: ${data.type} 从 ${data.oldValue} 变为 ${data.newValue}`)
})
```

### 示例4: 天赋场景

```typescript
// 监听天赋解锁
eventManager.on(EventType.TALENT_UNLOCKED, (data) => {
  console.log(`天赋解锁: ${data.talentId}`)
})

// 监听天赋点变化
eventManager.on(EventType.TALENT_POINTS_CHANGED, (data) => {
  console.log(`天赋点: ${data.oldPoints} -> ${data.newPoints}`)
})
```

## 已集成的系统

### SceneManager
- `SCENE_CHANGED` - 场景切换完成时触发
- `SCENE_TRANSITION_START` - 场景过渡开始时触发
- `SCENE_TRANSITION_END` - 场景过渡结束时触发

### BattleScene
- `BATTLE_START` - 战斗开始时触发
- `DICE_ROLLED` - 骰子投掷时触发
- `DICE_REROLLED` - 骰子重掷时触发
- `PATTERN_MATCHED` - 骰型达成时触发
- `PLAYER_DAMAGED` - 玩家受伤时触发
- `ENEMY_KILLED` - 敌人被击杀时触发
- `BATTLE_VICTORY` - 战斗胜利时触发
- `BATTLE_DEFEAT` - 战斗失败时触发
- `BATTLE_END` - 战斗结束时触发

### TalentScene
- `TALENT_UNLOCKED` - 天赋解锁时触发
- `TALENT_POINTS_CHANGED` - 天赋点变化时触发

### SettingsScene
- `SETTINGS_CHANGED` - 设置改变时触发
- `AUDIO_SETTINGS_CHANGED` - 音频设置改变时触发
- `GAME_SETTINGS_CHANGED` - 游戏设置改变时触发
- `DATA_SAVED` - 数据保存时触发
- `DATA_LOADED` - 数据加载时触发
- `GAME_RESET` - 游戏重置时触发

## 测试

运行事件系统测试：

```typescript
import { eventSystemTest } from '@utils/EventSystemTest'

// 运行所有测试
eventSystemTest.runAllTests()

// 测试特定功能
eventSystemTest.testSceneChangeEvents()
eventSystemTest.testBattleEvents()
eventSystemTest.testSettingsEvents()
```

## 最佳实践

### 1. 及时清理监听器

在场景销毁或组件卸载时，及时清理事件监听器以避免内存泄漏：

```typescript
class MyScene extends Phaser.Scene {
  private unsubscribe: (() => void)[] = []

  create() {
    const unsubscribe1 = eventManager.on(EventType.DICE_ROLLED, this.onDiceRolled)
    const unsubscribe2 = eventManager.on(EventType.BATTLE_START, this.onBattleStart)

    this.unsubscribe.push(unsubscribe1, unsubscribe2)
  }

  destroy() {
    // 清理所有监听器
    this.unsubscribe.forEach(unsub => unsub())
    this.unsubscribe = []
  }
}
```

### 2. 使用命名空间

对于大型项目，可以使用事件命名空间来避免冲突：

```typescript
enum MyEvents {
  MY_CUSTOM_EVENT = 'MY_MODULE:CUSTOM_EVENT'
}

eventManager.on(MyEvents.MY_CUSTOM_EVENT, (data) => {
  // 处理事件
})
```

### 3. 事件数据结构

保持事件数据结构的一致性和可预测性：

```typescript
interface BattleStartData {
  chapter: number
  level: number
  playerHP: number
  maxPlayerHP: number
}

eventManager.on(EventType.BATTLE_START, (data: BattleStartData) => {
  console.log(`战斗开始: ${data.chapter}-${data.level}`)
})
```

### 4. 错误处理

事件系统会自动捕获监听器中的错误，但建议在关键监听器中添加错误处理：

```typescript
eventManager.on(EventType.BATTLE_START, (data) => {
  try {
    // 处理事件
  } catch (error) {
    console.error('处理战斗开始事件时出错:', error)
  }
})
```

### 5. 调试模式

在开发阶段启用调试模式，方便追踪事件流：

```typescript
// 开发环境启用调试
if (import.meta.env.DEV) {
  eventManager.setDebugMode(true)
}
```

## 性能考虑

1. **避免频繁触发事件**: 对于高频事件（如每帧触发），考虑使用节流或防抖
2. **及时清理监听器**: 不再需要的监听器应该及时移除
3. **事件数据大小**: 保持事件数据尽可能小，避免传递大量数据
4. **监听器数量**: 单个事件的监听器数量不宜过多

## 故障排除

### 问题: 事件没有被触发

**解决方案**:
1. 检查事件名称是否正确
2. 确认监听器已正确添加
3. 启用调试模式查看事件流
4. 检查是否有代码错误导致监听器未执行

### 问题: 内存泄漏

**解决方案**:
1. 确保在场景销毁时清理所有监听器
2. 使用`removeAllListeners()`清理特定事件的所有监听器
3. 检查是否有循环引用

### 问题: 监听器执行顺序

**解决方案**:
1. 监听器按照添加顺序执行
2. 如果需要特定顺序，可以在同一个监听器中处理多个逻辑
3. 或者使用事件链模式

## 总结

事件管理系统是游戏架构的核心组件，通过合理使用事件系统，可以实现：

- **解耦**: 各模块之间无需直接依赖
- **可扩展**: 轻松添加新功能而不影响现有代码
- **可维护**: 清晰的事件流使代码更易理解和维护
- **灵活性**: 支持运行时动态添加和移除监听器

通过遵循最佳实践和合理设计事件系统，可以构建出健壮、可扩展的游戏架构。

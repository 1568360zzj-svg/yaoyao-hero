# 事件监听器清理检查报告

## 检查日期
2026-03-27

## 检查范围
- BootScene.ts
- MenuScene.ts
- BattleScene.ts
- SettingsScene.ts
- TalentScene.ts

---

## 详细检查结果

### 1. BootScene
**状态**: PARTIAL (部分清理)

**注册的事件监听器**:
- `this.load.on('progress', ...)` - 加载进度事件
- `this.load.on('fileprogress', ...)` - 文件加载进度事件
- `this.load.on('complete', ...)` - 加载完成事件
- `this.load.on('loaderror', ...)` - 加载错误事件

**清理情况**:
- ✅ 清理了 `tipTimer`
- ❌ 未清理 `load` 事件监听器

**问题**:
1. 在 `preload()` 中注册了 4 个 load 事件监听器
2. 在 `shutdown()` 中只清理了 `tipTimer`
3. load 事件监听器未移除

**建议**:
1. 在 `shutdown()` 中添加 load 事件监听器的清理代码
2. 使用 `this.load.off()` 移除所有 load 事件监听器

**修复代码示例**:
```typescript
shutdown(): void {
  logger.log('[BootScene] Shutting down...')

  if (this.tipTimer) {
    this.tipTimer.remove()
    this.tipTimer = null
  }

  // 清理 load 事件监听器
  this.load.off('progress')
  this.load.off('fileprogress')
  this.load.off('complete')
  this.load.off('loaderror')

  logger.log('[BootScene] Shutdown complete')
}
```

---

### 2. MenuScene
**状态**: NONE (未清理事件监听器)

**注册的事件监听器**:
- `container.on('pointerdown', ...)` - 多个容器上的点击事件
  - 关卡按钮容器
  - 成就分类标签容器
  - 弹窗关闭按钮等

**清理情况**:
- ✅ 清理了 `tutorialModal`
- ✅ 清理了 `achievementModal`
- ✅ 清理了 `achievementUnlockModal`
- ✅ 清理了 `guideSystem`
- ✅ 清理了 `chapterTabs`
- ✅ 清理了 `levelButtons`
- ❌ 未显式移除 container 的事件监听器

**问题**:
1. 在多个 container 上注册了 pointerdown 事件监听器
2. 在 `shutdown()` 中清理了弹窗、引导系统、章节标签、关卡按钮
3. 但未移除 container 的事件监听器

**建议**:
1. 在 `shutdown()` 中遍历所有 container 并移除事件监听器
2. 或者确保 `destroy()` 方法会自动清理事件监听器

**注意**: Phaser 的 `destroy()` 方法通常会自动清理事件监听器，因此这个问题可能不是严重的内存泄漏。

---

### 3. BattleScene
**状态**: PARTIAL (部分清理) ⚠️ **严重问题**

**注册的事件监听器** (15个):
- `eventManager.on('FSM_STATE_CHANGED', ...)`
- `eventManager.on('PLAYER_TURN_START', ...)`
- `eventManager.on('DICE_ROLL', ...)`
- `eventManager.on('ROLL_COMPLETE', ...)`
- `eventManager.on('PATTERN_CHECK', ...)`
- `eventManager.on('PATTERN_MATCHED', ...)`
- `eventManager.on('ATTACK_EXECUTE', ...)`
- `eventManager.on('ENEMY_TURN', ...)`
- `eventManager.on('WAVE_TRANSITION', ...)`
- `eventManager.on('PLAYER_DAMAGED', ...)`
- `eventManager.on('ENEMY_DAMAGED', ...)`
- `eventManager.on('ENEMY_KILLED', ...)`
- `eventManager.on('BATTLE_VICTORY', ...)`
- `eventManager.on('BATTLE_DEFEAT', ...)`
- `eventManager.on('BATTLE_END', ...)`
- `eventManager.on('LEVEL_UP', ...)`

**清理情况**:
- ✅ 有 `cleanupEventListeners()` 方法可以清理所有 eventManager 事件
- ❌ 在 `shutdown()` 中没有调用 `cleanupEventListeners()`

**问题**:
1. 在 `registerEventListeners()` 中注册了 15 个 eventManager 事件监听器
2. 有 `cleanupEventListeners()` 方法可以清理所有 eventManager 事件
3. 但在 `shutdown()` 中没有调用 `cleanupEventListeners()`

**建议**:
1. 在 `shutdown()` 中调用 `this.cleanupEventListeners()`
2. 确保所有 eventManager 事件监听器都被正确移除

**修复代码示例**:
```typescript
shutdown(): void {
  logger.log('[BattleScene] Shutting down...')

  // 清理事件监听器（必须在清理系统之前）
  this.cleanupEventListeners()

  // 清理UI控制器
  if (this.uiController) {
    this.uiController.destroy()
    this.uiController = null
  }

  // ... 其他清理代码
}
```

**严重性**: 🔴 **高** - 这是最严重的问题，因为 eventManager 是全局单例，事件监听器不会被自动清理，会导致严重的内存泄漏。

---

### 4. SettingsScene
**状态**: CLEAN (干净)

**注册的事件监听器**:
- 无

**清理情况**:
- 无需清理

**问题**:
- 无

**建议**:
- 无

---

### 5. TalentScene
**状态**: NONE (未清理事件监听器)

**注册的事件监听器**:
- `container.on('pointerdown', ...)` - 多个容器上的点击事件
  - 天赋节点容器
  - 标签页容器

**清理情况**:
- ✅ 清理了 `tabs`
- ✅ 清理了 `talentNodes`
- ❌ 未显式移除 container 的事件监听器

**问题**:
1. 在多个 container 上注册了 pointerdown 事件监听器
2. 在 `shutdown()` 中清理了标签页、天赋节点
3. 但未移除 container 的事件监听器

**建议**:
1. 在 `shutdown()` 中遍历所有 container 并移除事件监听器
2. 或者确保 `destroy()` 方法会自动清理事件监听器

**注意**: Phaser 的 `destroy()` 方法通常会自动清理事件监听器，因此这个问题可能不是严重的内存泄漏。

---

## 总结

### 统计数据
- **总场景数**: 5
- **有问题的场景数**: 3 (BootScene, BattleScene, MenuScene/TalentScene)
- **存在事件泄漏的场景数**: 1 (BattleScene - 严重)
- **需要立即修复的场景**: 2 (BootScene, BattleScene)

### 问题分类

#### 🔴 高优先级 (必须立即修复)
1. **BattleScene**: eventManager 事件监听器未清理
   - 影响: 严重内存泄漏
   - 修复: 在 `shutdown()` 中调用 `cleanupEventListeners()`

2. **BootScene**: load 事件监听器未清理
   - 影响: 内存泄漏
   - 修复: 在 `shutdown()` 中清理 load 事件监听器

#### 🟡 中优先级 (建议修复)
3. **MenuScene**: container 事件监听器未显式清理
   - 影响: 可能的内存泄漏（取决于 Phaser 的 destroy 行为）
   - 修复: 验证或显式清理事件监听器

4. **TalentScene**: container 事件监听器未显式清理
   - 影响: 可能的内存泄漏（取决于 Phaser 的 destroy 行为）
   - 修复: 验证或显式清理事件监听器

#### 🟢 低优先级 (无需修复)
5. **SettingsScene**: 无事件监听器
   - 影响: 无
   - 修复: 无需修复

---

## 修复建议

### 立即修复 (高优先级)

#### 1. 修复 BattleScene
在 `shutdown()` 方法的开头添加事件监听器清理：

```typescript
shutdown(): void {
  logger.log('[BattleScene] Shutting down...')

  // 清理事件监听器（必须在清理系统之前）
  this.cleanupEventListeners()

  // 清理UI控制器
  if (this.uiController) {
    this.uiController.destroy()
    this.uiController = null
  }

  // ... 其他清理代码
}
```

#### 2. 修复 BootScene
在 `shutdown()` 方法中添加 load 事件监听器清理：

```typescript
shutdown(): void {
  logger.log('[BootScene] Shutting down...')

  if (this.tipTimer) {
    this.tipTimer.remove()
    this.tipTimer = null
  }

  // 清理 load 事件监听器
  this.load.off('progress')
  this.load.off('fileprogress')
  this.load.off('complete')
  this.load.off('loaderror')

  logger.log('[BootScene] Shutdown complete')
}
```

### 建议修复 (中优先级)

#### 3. 修复 MenuScene 和 TalentScene
验证 Phaser 的 `destroy()` 方法是否自动清理事件监听器。如果不确定，可以在 `shutdown()` 中显式移除：

```typescript
shutdown(): void {
  logger.log('[MenuScene] Shutting down...')

  // 清理弹窗
  if (this.tutorialModal) {
    this.tutorialModal.destroy()
    this.tutorialModal = null
  }

  // 清理章节标签
  this.chapterTabs.forEach(tab => {
    tab.off('pointerdown') // 显式移除事件监听器
    tab.destroy()
  })
  this.chapterTabs = []

  // 清理关卡按钮
  this.levelButtons.forEach(button => {
    button.off('pointerdown') // 显式移除事件监听器
    button.destroy()
  })
  this.levelButtons = []

  // ... 其他清理代码
}
```

---

## 结论

### 存在的问题
1. **BootScene**: load 事件监听器未清理 - 会导致内存泄漏
2. **BattleScene**: eventManager 事件监听器未清理 - **严重问题**，会导致严重的内存泄漏
3. **MenuScene**: container 事件监听器未显式清理 - 可能导致内存泄漏
4. **TalentScene**: container 事件监听器未显式清理 - 可能导致内存泄漏

### 事件泄漏情况
- **存在事件泄漏**: 是
- **严重程度**: 高
- **主要问题**: BattleScene 的 eventManager 事件监听器未清理

### 事件移除逻辑正确性
- **BootScene**: ❌ 不正确 - load 事件监听器未移除
- **MenuScene**: ⚠️ 部分正确 - 依赖 destroy() 自动清理
- **BattleScene**: ❌ 不正确 - eventManager 事件监听器未移除
- **SettingsScene**: ✅ 正确 - 无事件监听器
- **TalentScene**: ⚠️ 部分正确 - 依赖 destroy() 自动清理

### 建议
1. **立即修复** BootScene 和 BattleScene 的事件监听器清理问题
2. **验证** MenuScene 和 TalentScene 的 destroy() 行为，必要时显式清理事件监听器
3. **建立规范**：所有场景在 `shutdown()` 方法中都必须清理所有注册的事件监听器
4. **代码审查**：在代码审查时检查事件监听器的清理情况

---

## 附录

### Phaser 事件监听器清理最佳实践

1. **使用 `off()` 方法移除事件监听器**:
   ```typescript
   // 注册
   this.events.on('event-name', handler, this)

   // 移除
   this.events.off('event-name', handler, this)
   ```

2. **在 `shutdown()` 方法中清理所有事件监听器**:
   ```typescript
   shutdown(): void {
     // 清理所有事件监听器
     this.events.removeAllListeners()

     // 清理其他资源
     // ...
   }
   ```

3. **使用命名函数以便移除**:
   ```typescript
   private handleEvent(data: any): void {
     // 处理事件
   }

   create() {
     this.events.on('event-name', this.handleEvent, this)
   }

   shutdown() {
     this.events.off('event-name', this.handleEvent, this)
   }
   ```

4. **使用 Phaser 的 `once()` 方法处理一次性事件**:
   ```typescript
   this.events.once('event-name', handler, this) // 自动移除
   ```

5. **避免在全局对象上注册事件监听器**:
   ```typescript
   // 不推荐
   globalEventManager.on('event', handler)

   // 推荐
   this.scene.events.on('event', handler)
   ```

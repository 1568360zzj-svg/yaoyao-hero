# 4个席位并行任务提示词

> 直接复制每个任务的提示词，粘贴到对应的Trae席位中执行

---

## 任务1：性能优化 — 代码分割 + 加载优化

```
你是YaoyaoHero项目的性能优化工程师。项目路径：d:\英雄摇一摇\YaoyaoHero

## 你的任务

对项目进行代码分割和加载优化，降低首屏加载体积。

## 具体步骤

### 步骤1：了解现状
- 先读 vite.config.ts、src/main.ts、src/scenes/BootScene.ts
- 运行 npm run build 记录当前构建产物体积

### 步骤2：实现场景级代码分割
修改 src/main.ts，将非首屏场景改为动态导入：
- BootScene 保持静态导入（首屏必须）
- MenuScene、BattleScene、TalentScene、SettingsScene 改为动态 import()
- 在 BootScene 中实现动态加载其他场景的逻辑

### 步骤3：优化 vite.config.ts 的分包策略
- phaser 单独分包（已有）
- 战斗系统（src/systems/*）单独分包
- 配置文件（src/config/*）单独分包

### 步骤4：优化 BootScene 加载流程
- 读取 src/scenes/BootScene.ts 了解当前加载逻辑
- 实现分级加载：核心资源 → 场景资源 → 预加载资源
- 更新加载进度条显示

### 步骤5：验证
- 运行 npm run build 确认构建成功
- 对比优化前后的产物体积
- 运行 npm run dev 确认开发服务器正常启动

## 重要规则
- 修改前必须先读取文件内容
- 不要修改 src/scenes/BattleScene.ts（任务2负责）
- 不要修改 src/systems/ 下的任何文件（任务3负责）
- 不要新建 src/utils/ 下的文件（任务3和4负责）
- 完成后必须运行 npm run build 确认通过
- 如果遇到问题，写到项目根目录的 TASK1_NOTES.md
```

---

## 任务2：架构优化 — 拆分 BattleScene

```
你是YaoyaoHero项目的架构优化工程师。项目路径：d:\英雄摇一摇\YaoyaoHero

## 你的任务

将 src/scenes/BattleScene.ts（2740行）拆分为3个文件，降低单文件复杂度。

## 具体步骤

### 步骤1：分析 BattleScene
- 完整读取 src/scenes/BattleScene.ts
- 识别三类代码：
  A. 场景生命周期（create/update/destroy、系统初始化）
  B. UI相关（血条、骰子显示、日志面板、按钮、文字）
  C. 战斗流程（回合控制、波次切换、结算触发、状态转移）

### 步骤2：创建 BattleUIController
新建 src/scenes/BattleUIController.ts：
- 将所有UI创建、更新、销毁的方法提取到这里
- 包括：createUI、updateHP、updateShield、updateDiceDisplay、updateBattleLog、showDamageNumber等
- 接收 scene: Phaser.Scene 作为构造参数
- 导出类 BattleUIController

### 步骤3：创建 BattleFlowController
新建 src/scenes/BattleFlowController.ts：
- 将战斗流程控制方法提取到这里
- 包括：startBattle、nextRound、nextWave、playerTurn、enemyTurn、checkVictory、checkDefeat、settleBattle等
- 接收 scene 和各个 system 实例作为构造参数
- 导出类 BattleFlowController

### 步骤4：重构 BattleScene
修改 src/scenes/BattleScene.ts：
- 只保留场景生命周期方法和系统初始化
- 在 create() 中实例化 BattleUIController 和 BattleFlowController
- 通过控制器调用UI和流程方法
- 目标：BattleScene.ts 降到 500 行以内

### 步骤5：验证
- 运行 npm run build 确认构建成功
- 检查没有循环依赖
- 确认所有 import 路径正确

## 重要规则
- 修改前必须完整读取 BattleScene.ts
- 只修改/新建 src/scenes/ 目录下的文件
- 不要修改 src/systems/ 下的任何文件
- 不要修改 vite.config.ts（任务1负责）
- 不要修改 src/main.ts（任务1负责）
- 保持所有现有功能不变，只是代码组织方式改变
- 完成后必须运行 npm run build 确认通过
- 如果遇到问题，写到项目根目录的 TASK2_NOTES.md
```

---

## 任务3：Bug修复 + Logger工具 + 调试代码清理

```
你是YaoyaoHero项目的质量保障工程师。项目路径：d:\英雄摇一摇\YaoyaoHero

## 你的任务

修复3个已知bug，创建Logger工具类，清理全局调试代码。

## 具体步骤

### 步骤1：修复Bug1 — RollSystem重掷次数
- 读取 src/systems/RollSystem.ts
- 找到第220-233行附近的 getRerollCount() 和 getMaxRerollCount()
- 当前问题：硬编码返回3，应该从 battleState 读取
- 修复：从 this.battleState.player 中读取 rerollCount 和 maxRerollCount
- 同时修复 decrementRerollCount() 方法，实际减少计数

### 步骤2：修复Bug2 — BattleSettlementSystem首次通关
- 读取 src/systems/BattleSettlementSystem.ts
- 找到第210-218行附近的 checkFirstClear()
- 当前问题：硬编码返回false
- 修复：导入 dataManager，检查 progress.completedLevels 是否包含当前关卡ID
- 同时修复 checkBossStage() 和 checkEliteStage()

### 步骤3：修复Bug3 — SettingsScene重置进度
- 读取 src/scenes/SettingsScene.ts
- 找到第505-516行附近的 resetProgress()
- 当前问题：只触发事件，没有实际重置
- 修复：调用 dataManager.resetToDefaults() 清除数据，然后跳转到 BootScene 重新初始化

### 步骤4：创建Logger工具类
新建 src/utils/Logger.ts：
- 实现 Logger 类，包含 log、warn、error、debug 方法
- 通过 import.meta.env.DEV 判断环境
- 生产环境下 log 和 debug 不输出，warn 和 error 保留
- 导出单例 logger

### 步骤5：全局替换console.log
- 搜索所有 .ts 文件中的 console.log
- 替换为 logger.log（需要在文件顶部添加 import { logger } from '@utils/Logger'）
- console.warn 替换为 logger.warn
- console.error 保留不变（错误日志需要在生产环境保留）

### 步骤6：验证
- 运行 npm run build 确认构建成功
- 确认生产构建中没有 console.log 输出

## 重要规则
- 修改前必须先读取文件内容
- 不要修改 src/scenes/BattleScene.ts（任务2负责）
- 不要修改 vite.config.ts 和 src/main.ts（任务1负责）
- 不要新建 ObjectPool、UIUpdateBatcher、PerformanceMonitor（任务4负责）
- 完成后必须运行 npm run build 确认通过
- 如果遇到问题，写到项目根目录的 TASK3_NOTES.md
```

---

## 任务4：对象池 + UI批处理 + 性能监控

```
你是YaoyaoHero项目的运行时优化工程师。项目路径：d:\英雄摇一摇\YaoyaoHero

## 你的任务

创建对象池系统、UI更新批处理器和性能监控面板。

## 具体步骤

### 步骤1：了解现有架构
- 读取 src/types/BattleTypes.ts 了解游戏对象类型
- 读取 src/scenes/BattleScene.ts 了解对象创建模式（只读不改，任务2在修改这个文件）
- 读取 src/managers/EventManager.ts 了解事件系统

### 步骤2：创建对象池系统
新建 src/utils/ObjectPool.ts：
- 实现泛型对象池 ObjectPool<T>
- 方法：get()获取对象、release()归还对象、preload()预加载、clear()清空
- 支持自定义创建函数和重置函数
- 导出 ObjectPool 类
- 导出预配置的池：DamageNumberPool、ParticlePool（用于战斗特效复用）

### 步骤3：创建UI更新批处理器
新建 src/utils/UIUpdateBatcher.ts：
- 实现 UIUpdateBatcher 类
- 收集同一帧内的多次UI更新请求，合并为一次执行
- 方法：schedule(key, updateFn) 调度更新、flush() 立即执行所有待处理更新
- 使用 requestAnimationFrame 在下一帧统一执行
- 支持优先级（高优先级立即执行，低优先级可延迟）
- 导出单例 uiUpdateBatcher

### 步骤4：创建性能监控面板
新建 src/utils/PerformanceMonitor.ts：
- 实现 PerformanceMonitor 类
- 监控指标：FPS、内存使用（如果浏览器支持）、活跃对象数
- 只在开发模式（import.meta.env.DEV）下显示
- 在游戏画面左上角显示半透明监控面板
- 方法：attach(game: Phaser.Game) 挂载到游戏、toggle() 切换显示
- 导出单例 performanceMonitor

### 步骤5：验证
- 运行 npm run build 确认构建成功
- 确认新文件都能被正确导入
- 确认生产构建中性能监控面板不会显示

## 重要规则
- 修改前必须先读取相关文件
- 只在 src/utils/ 目录下新建文件
- 不要修改 src/scenes/BattleScene.ts（任务2负责）
- 不要修改 vite.config.ts 和 src/main.ts（任务1负责）
- 不要修改 src/systems/ 下的任何文件（任务3负责）
- 不要新建 Logger.ts（任务3负责）
- 完成后必须运行 npm run build 确认通过
- 如果遇到问题，写到项目根目录的 TASK4_NOTES.md
```

---

## 执行顺序

1. 同时启动4个任务（复制提示词到4个席位）
2. 等待全部完成
3. 检查 TASK1_NOTES.md ~ TASK4_NOTES.md 是否有问题
4. 运行 npm run build 做最终验证
5. 如果有冲突，手动合并或安排下一轮修复

# 项目交接文档

**项目路径**：d:\英雄摇一摇\YaoyaoHero
**技术栈**：Phaser 3.70 + TypeScript + Vite 5
**构建状态**：✅ `npm run build` 通过

---

## 已完成工作

### Bug修复
- `src/systems/RollSystem.ts` — `getRerollCount()`/`getMaxRerollCount()` 从 battleState.player 读取实际值，`decrementRerollCount()` 实际减少计数
- `src/systems/BattleSettlementSystem.ts` — `checkFirstClear()` 从 DataManager 检查进度，`checkBossStage()`/`checkEliteStage()` 按 stageId 判断
- `src/scenes/SettingsScene.ts` — `resetProgress()` 调用 `dataManager.resetToDefaults()` 后跳转 BootScene

### 新增工具文件
- `src/utils/Logger.ts` — 生产环境屏蔽 log/debug，保留 warn/error
- `src/utils/ObjectPool.ts` — 泛型对象池
- `src/utils/UIUpdateBatcher.ts` — UI更新批处理，导出单例 `uiUpdateBatcher`
- `src/utils/PerformanceMonitor.ts` — 开发模式FPS/内存监控面板，导出单例 `performanceMonitor`

### 性能优化
- `vite.config.ts` — 新增 `battle-systems` 和 `battle-effects` 分包，移除了 vite-plugin-checker
- `src/main.ts` — 场景改为动态导入，首屏 index.js 从 171KB 降至 25KB
- 构建产物：index 25KB / BattleScene 47KB / battle-systems 45KB / battle-effects 22KB / phaser 1.44MB

### 架构优化
- `src/scenes/BattleScene.ts` — 从 2740 行拆分至 ~2021 行
- `src/scenes/BattleUIController.ts` — 新建，631 行，包含16个UI方法（战斗日志、设置面板、计时器、速度按钮、语言选择器）
- `src/scenes/BaseScene.ts` — `gameWidth`/`gameHeight`/`createText()`/`createButton()` 改为 public

### 多语言
- `src/config/language.config.ts` — 补充天赋名称(18个)、天赋描述(18个)、敌人名称(37个)、UI文本

---

## 待完成工作

### 1. Logger替换（✅ 已完成）
- **完成时间**：2026-03-27
- **处理范围**：
  - `src/managers/` 目录（11个文件）✅
  - `src/systems/` 目录（29个文件，仅 EconomySystem.ts 有 console）✅
  - `src/utils/` 目录（17个文件，跳过 Logger.ts）✅
  - `src/scenes/` 目录（5个文件：BootScene/SettingsScene/TalentScene/BattleUIController/AudioTestScene）✅
- **替换规则**：
  - `console.log` → `logger.log`
  - `console.warn` → `logger.warn`
  - `console.error` 保留不变
  - 每个修改文件顶部加 `import { logger } from '@utils/Logger'`
- **跳过文件**：`src/utils/Logger.ts`、`src/scenes/BattleScene.ts`、`src/main.ts`、`src/scenes/MenuScene.ts`、`src/scenes/BaseScene.ts`
- **构建验证**：✅ 通过（7.48秒，产物正常生成）

### 2. 新手引导接入（中优先级）
- `src/components/GuideSystem.ts` 已实现完整引导UI（298行）
- `src/utils/GuideManager.ts` 已实现引导管理
- `src/config/guide.config.ts` 已有引导步骤配置
- **待做**：在 BootScene 或 MenuScene 中调用 GuideManager 触发首次启动引导

### 3. 商业化SDK对接（需要真实账号，AI无法完成）
- `src/managers/AdManager.ts` — 已实现模拟广告SDK（267行）
- `src/managers/IAPManager.ts` — 已实现模拟内购SDK（354行）
- **待做**：替换模拟SDK为真实广告/内购SDK（需要开发者账号）

### 4. 美术资源（AI无法完成）
- `src/assets/` 目录完全为空（audio/fonts/images 均无文件）
- 需要人工制作或购买游戏素材

---

## 注意事项

1. **构建命令**：`npm run build`（在项目根目录）
2. **开发服务器**：`npm run dev`（端口3000）
3. **Vite缓存问题**：如构建报 html-proxy 错误，运行 `rm -rf node_modules/.vite` 后重试
4. **BattleScene 依赖**：BattleUIController 依赖 BaseScene 的 public 方法，不要把 BaseScene 的这些方法改回 protected
5. **动态场景加载**：main.ts 中 MenuScene/BattleScene/TalentScene/SettingsScene 是动态导入的，Phaser 通过 `game.scene.add()` 注册，场景 key 必须与类中 `super('SceneName')` 的字符串一致

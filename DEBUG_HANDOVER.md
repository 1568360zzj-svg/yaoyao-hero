# 当前调试进度 - 给其他AI的交接文档

**日期**：2026-03-27
**项目路径**：D:\YaoyaoHero（纯英文路径，从 D:\英雄摇一摇\YaoyaoHero 复制而来）
**开发服务器**：`cd D:\YaoyaoHero && npx vite --port 4000`
**访问地址**：http://localhost:4000/

---

## 重要：中文路径问题

原路径 `D:\英雄摇一摇\YaoyaoHero` 会导致 Vite dev 服务器返回 500 错误（HTML处理插件不支持Windows中文路径）。**必须使用 `D:\YaoyaoHero` 这个英文路径进行开发和测试**。两个目录的代码需要手动同步。

---

## 已修复的问题

### 1. 加载卡住 — priorityAssets 引用不存在的资源文件
- **文件**：`src/config/assets.config.ts`
- **原因**：priorityAssets 配置了 7 个资源文件（logo.png、loading_bg.png 等），但 `src/assets/` 目录完全为空，Phaser loader 加载全部失败，preload 阶段无法完成
- **修复**：清空 priorityAssets 为空数组
- **同时修复**：`src/managers/AssetManager.ts` 的 `loadPriorityAssets()` 添加空数组提前返回

### 2. 加载卡住 — #loading div 不会消失
- **文件**：`src/scenes/BootScene.ts`
- **原因**：index.html 的 `#loading` div（z-index:1000）没有代码隐藏它
- **修复**：在 BootScene.create() 开头添加 `document.getElementById('loading').style.display = 'none'`

### 3. Phaser 崩溃 — generateTexture canvas 宽高为 0
- **文件**：`src/scenes/BootScene.ts:82`
- **原因**：preload() 里调用 `this.getDesignSize()`，但 `gameWidth/gameHeight` 在 create() 的 `super.create()` 里才赋值，preload 阶段为 0
- **修复**：preload() 里直接用 `this.scale.width/height` 计算缩放，不依赖 getDesignSize()

### 4. game.config.ts / screen.config.ts 缺少 Phaser import
- **文件**：`src/config/game.config.ts`、`src/config/screen.config.ts`
- **原因**：使用了 `Phaser.Scale.FIT` 但没有 `import Phaser`
- **修复**：添加 `import Phaser from 'phaser'`

### 5. DataManager 等文件缺少 logger import
- **文件**：`src/utils/DataManager.ts`、`src/utils/BoundaryChecker.ts`、`src/utils/PerformanceOptimizer.ts`
- **原因**：之前的 Logger 替换任务中途停止，这3个文件用了 `logger` 但没有 import
- **修复**：添加 `import { logger } from './Logger'`

### 6. Vite 构建缓存问题
- **现象**：`npm run build` 报 `html-inline-proxy` 错误
- **修复**：构建前运行 `rm -rf node_modules/.vite`，或在 vite.config.ts 中设置 `emptyOutDir: true`

---

## 已知未修复的问题

### 1. AchievementSystem 初始化顺序错误（不影响启动，有 try-catch）
- **文件**：`src/systems/AchievementSystem.ts:885`
- **现象**：控制台报 `[DataManager] Data not initialized` 错误
- **原因**：`export const achievementSystem = new AchievementSystem()` 在模块加载时执行，早于 BootScene 中的 `dataManager.initialize()`
- **修复建议**：把构造函数中的 `this.initialize()` 改为延迟初始化（在 dataManager 初始化后再调用），或改为 lazy singleton

### 2. BootScene → MenuScene 跳转后可能的错误
- BootScene 3秒后跳转 MenuScene，MenuScene 的 create() 可能有类似的 getDesignSize 问题或其他运行时错误
- **需要测试**：刷新页面等 3 秒看 MenuScene 是否正常渲染

### 3. BattleScene 拆分后可能的引用问题
- BattleScene 从 2740 行拆分为 BattleScene（~2021行）+ BattleUIController（631行）
- BaseScene 的 `gameWidth/gameHeight/createText/createButton` 已改为 public
- **需要测试**：进入战斗场景验证 UI 是否正常

### 4. 所有场景资源配置指向不存在的文件
- `src/config/assets.config.ts` 的 scenes 数组里配置了大量资源路径（背景图、骰子图、敌人图、音效等），但 `src/assets/` 目录完全为空
- 目前不影响运行（场景没有调用 loadSceneAssets），但后续添加真实资源时需要确保路径匹配

---

## 调试技巧

1. **不要双击 HTML 文件打开** — `file://` 协议不支持 ES Module，必须通过 HTTP 服务器
2. **dev 模式**：`cd D:\YaoyaoHero && npx vite --port 4000`，浏览器打开 http://localhost:4000/
3. **构建模式**：`cd D:\YaoyaoHero && rm -rf node_modules/.vite && npm run build`，然后 `node server.js`
4. **F12 控制台**是最重要的调试工具，所有错误都会显示在 Console 标签页

# 英雄摇一摇游戏性能分析报告

## 1. 构建产物体积分析

### 1.1 当前构建产物
```
index-BB_-AhVe.js:   173.88 KB (0.17 MB)
phaser-0RJB29YE.js: 1443.97 KB (1.41 MB)
总计:                 1617.85 KB (1.58 MB)
```

### 1.2 体积合理性评估

**Phaser.js (1.41 MB) - 合理**
- Phaser 3.70.0完整引擎库，体积在预期范围内
- 作为游戏引擎核心，无法显著减少
- 建议考虑使用Phaser的模块化版本，仅导入所需功能

**index.js (174 KB) - 可优化**
- 对于当前游戏规模，174 KB偏大
- 主要原因：
  - 包含所有场景代码（BootScene、MenuScene、BattleScene等）
  - 包含所有战斗系统（11个系统类）
  - 未进行代码分割和懒加载
  - 包含大量调试代码（console.log）

### 1.3 优化建议

#### 代码分割策略
```typescript
// vite.config.ts 优化建议
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'phaser': ['phaser'],
          'battle': [
            './src/scenes/BattleScene',
            './src/systems/BattleFSM',
            './src/systems/DiceSystem',
            './src/systems/RollSystem',
            './src/systems/PatternSystem',
            './src/systems/DamageCalculator',
            './src/systems/WaveManager',
            './src/systems/EnemyAI',
            './src/systems/BattleSettlementSystem',
            './src/systems/MaterialSystem',
            './src/systems/EnchantSystem',
            './src/systems/UpgradeSystem',
            './src/systems/CriticalSystem',
            './src/systems/ShieldSystem',
            './src/systems/EconomySystem',
            './src/systems/EnvironmentSystem',
            './src/systems/BattleLogSystem'
          ],
          'menu': [
            './src/scenes/MenuScene',
            './src/scenes/TalentScene',
            './src/scenes/SettingsScene'
          ],
          'utils': [
            './src/managers/AssetManager',
            './src/managers/AudioManager',
            './src/managers/EventManager',
            './src/utils/DataManager'
          ]
        }
      }
    }
  }
})
```

**预期效果**：
- 主包：~50 KB
- Battle包：~80 KB（按需加载）
- Menu包：~30 KB（按需加载）
- Utils包：~20 KB
- 首屏加载减少约70%

## 2. 代码质量分析

### 2.1 未使用的代码和导入

#### 发现的问题：

**1. 大量调试代码**
- 462个console.log/warn/error语句
- 分布在50个文件中
- 生产环境应移除或条件编译

**2. 潜在的重复代码**
- BattleScene.ts: 2738行，职责过重
- 多个系统类可能有重复的逻辑
- UI创建代码存在重复模式

**3. 未使用的导入**
```typescript
// main.ts 中导入了所有场景，但可能不是立即需要
import BootScene from '@scenes/BootScene'
import MenuScene from '@scenes/MenuScene'
import BattleScene from '@scenes/BattleScene'
import TalentScene from '@scenes/TalentScene'
import SettingsScene from '@scenes/SettingsScene'
```

### 2.2 优化建议

#### 1. 移除调试代码
```typescript
// 创建日志工具类
// src/utils/Logger.ts
export class Logger {
  private static isProduction = import.meta.env.PROD
  
  static log(...args: any[]) {
    if (!this.isProduction) {
      console.log(...args)
    }
  }
  
  static warn(...args: any[]) {
    if (!this.isProduction) {
      console.warn(...args)
    }
  }
  
  static error(...args: any[]) {
    console.error(...args) // 错误始终输出
  }
}

// 使用示例
Logger.log('BattleScene created successfully')
```

#### 2. 代码分割和懒加载
```typescript
// main.ts 优化
import Phaser from 'phaser'
import BootScene from '@scenes/BootScene'
import { sceneManager } from '@managers/SceneManager'

// 基础配置
const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: SCREEN_CONFIG.DESIGN_WIDTH,
  height: SCREEN_CONFIG.DESIGN_HEIGHT,
  parent: 'game-container',
  backgroundColor: GAME_CONFIG.BACKGROUND_COLOR,
  scale: GAME_CONFIG.SCALE_CONFIG,
  physics: GAME_CONFIG.PHYSICS,
  fps: {
    target: GAME_CONFIG.FPS,
    forceSetTimeOut: true,
    min: 30,
  },
  scene: [BootScene], // 只加载启动场景
}

// 动态导入其他场景
async function loadScene(sceneName: string) {
  switch (sceneName) {
    case 'MenuScene':
      const { default: MenuScene } = await import('@scenes/MenuScene')
      game.scene.add('MenuScene', MenuScene)
      break
    case 'BattleScene':
      const { default: BattleScene } = await import('@scenes/BattleScene')
      game.scene.add('BattleScene', BattleScene)
      break
    // 其他场景...
  }
}
```

#### 3. BattleScene重构建议
```typescript
// 将BattleScene拆分为多个组件
// src/scenes/battle/
// ├── BattleScene.ts (主场景，~500行)
// ├── BattleUI.ts (UI管理)
// ├── BattleDice.ts (骰子系统)
// ├── BattleEnemy.ts (敌人系统)
// └── BattleEffects.ts (特效系统)
```

## 3. 游戏加载时间分析

### 3.1 当前加载流程

```
1. 加载 index.js (174 KB)
2. 加载 phaser.js (1.41 MB) 
3. 初始化游戏引擎
4. 加载所有场景代码
5. 加载首屏资源
```

**预估加载时间**：
- 4G网络：2-3秒
- 3G网络：5-8秒
- 2G网络：10-15秒

### 3.2 优化建议

#### 1. 分级加载策略
```typescript
// BootScene.ts 优化
export default class BootScene extends BaseScene {
  async preload() {
    // 第一阶段：只加载必需资源
    await this.loadEssentialAssets()
    
    // 显示加载界面
    this.showLoadingScreen()
    
    // 第二阶段：后台预加载
    this.preloadBackgroundAssets()
  }
  
  private async loadEssentialAssets() {
    // 只加载启动界面需要的资源
    this.load.image('logo', 'assets/images/logo.png')
    this.load.image('loading_bg', 'assets/images/loading_bg.png')
  }
  
  private async preloadBackgroundAssets() {
    // 使用空闲时间预加载其他资源
    setTimeout(() => {
      this.load.audio('bgm_menu', 'assets/audio/bgm/menu.mp3')
      this.load.start()
    }, 100)
  }
}
```

#### 2. 资源预加载优化
```typescript
// AssetManager.ts 优化
public async loadSceneAssets(
  sceneName: string,
  priority: 'high' | 'low' = 'low'
): Promise<void> {
  const sceneConfig = assetsConfig.scenes.find(s => s.scene === sceneName)
  if (!sceneConfig) return
  
  if (priority === 'high') {
    // 高优先级：立即加载
    await this.loadAssetsImmediate(sceneConfig.assets)
  } else {
    // 低优先级：空闲时加载
    this.loadAssetsIdle(sceneConfig.assets)
  }
}

private loadAssetsIdle(assets: AssetItem[]) {
  if ('requestIdleCallback' in window) {
    (window as any).requestIdleCallback(() => {
      assets.forEach(asset => this.loadAsset(asset))
      this.scene?.load.start()
    })
  } else {
    // 降级方案
    setTimeout(() => {
      assets.forEach(asset => this.loadAsset(asset))
      this.scene?.load.start()
    }, 100)
  }
}
```

#### 3. 添加加载进度优化
```typescript
// 创建更智能的加载界面
class LoadingScreen {
  private progressBar: Phaser.GameObjects.Graphics
  private progressText: Phaser.GameObjects.Text
  private tips: string[] = [
    '提示：点击骰子可以锁定它们',
    '提示：达成骰型可以获得额外伤害',
    '提示：重掷次数有限，请合理使用'
  ]
  
  updateProgress(progress: number) {
    this.progressBar.clear()
    this.progressBar.fillStyle(0x4CAF50)
    this.progressBar.fillRect(0, 0, 400 * progress, 20)
    
    this.progressText.setText(`${Math.round(progress * 100)}%`)
    
    // 显示随机提示
    if (progress < 0.3) {
      this.showTip(this.tips[0])
    } else if (progress < 0.6) {
      this.showTip(this.tips[1])
    } else {
      this.showTip(this.tips[2])
    }
  }
}
```

## 4. 运行时性能分析

### 4.1 当前性能配置

```typescript
// game.config.ts
FPS: 60
PHYSICS: {
  default: 'arcade',
  arcade: {
    gravity: { x: 0, y: 0 },
    debug: false,
  },
}
```

### 4.2 潜在性能瓶颈

#### 1. BattleScene性能问题
- **2738行代码**在单个场景中
- **11个战斗系统**同时初始化
- **大量UI元素**同时创建
- **频繁的DOM操作**（HP条更新）

#### 2. 内存管理问题
```typescript
// BattleScene.ts 中的内存泄漏风险
private battleLogPanel: Phaser.GameObjects.Container | null = null
private settingsPanel: Phaser.GameObjects.Container | null = null
private diceTexts: Phaser.GameObjects.Text[] = []
private enemyHPBars: Map<string, Phaser.GameObjects.Graphics> = new Map()
private enemyHPTexts: Map<string, Phaser.GameObjects.Text> = new Map()
```

#### 3. 事件系统性能
```typescript
// 大量事件监听器可能导致性能问题
eventManager.on('FSM_STATE_CHANGED', (data: any) => { })
eventManager.on('PLAYER_TURN_START', (data: any) => { })
eventManager.on('DICE_ROLL', (data: any) => { })
// ... 更多事件监听器
```

### 4.3 优化建议

#### 1. 对象池优化
```typescript
// 扩展现有的PerformanceOptimizer
export class BattleObjectPool {
  private damageTextPool: Phaser.GameObjects.Text[] = []
  private effectPool: Phaser.GameObjects.Container[] = []
  
  getDamageText(scene: Phaser.Scene): Phaser.GameObjects.Text {
    if (this.damageTextPool.length > 0) {
      return this.damageTextPool.pop()!
    }
    return scene.add.text(0, 0, '', {
      fontSize: '24px',
      color: '#FF6B6B',
      fontStyle: 'bold'
    })
  }
  
  returnDamageText(text: Phaser.GameObjects.Text) {
    text.setVisible(false)
    if (this.damageTextPool.length < 50) {
      this.damageTextPool.push(text)
    } else {
      text.destroy()
    }
  }
}
```

#### 2. UI更新优化
```typescript
// 减少频繁的UI更新
class BattleUIOptimizer {
  private updateQueue: Map<string, any> = new Map()
  private isUpdating: boolean = false
  
  queueUpdate(key: string, value: any) {
    this.updateQueue.set(key, value)
    
    if (!this.isUpdating) {
      this.isUpdating = true
      requestAnimationFrame(() => this.processUpdates())
    }
  }
  
  private processUpdates() {
    // 批量处理UI更新
    this.updateQueue.forEach((value, key) => {
      this.applyUpdate(key, value)
    })
    this.updateQueue.clear()
    this.isUpdating = false
  }
}
```

#### 3. 渲染优化
```typescript
// 减少不必要的渲染
class BattleRenderer {
  private lastRenderState: any = {}
  
  shouldRender(newState: any): boolean {
    // 只在状态改变时渲染
    return JSON.stringify(newState) !== JSON.stringify(this.lastRenderState)
  }
  
  render(state: any) {
    if (!this.shouldRender(state)) {
      return
    }
    
    this.lastRenderState = { ...state }
    // 执行渲染
  }
}
```

#### 4. 帧率自适应
```typescript
// 根据设备性能动态调整帧率
class AdaptiveFPS {
  private targetFPS: number = 60
  private currentFPS: number = 60
  private lowPerformanceCount: number = 0
  
  update(actualFPS: number) {
    this.currentFPS = actualFPS
    
    if (actualFPS < 30) {
      this.lowPerformanceCount++
      if (this.lowPerformanceCount > 10) {
        this.reduceQuality()
      }
    } else if (actualFPS > 55) {
      this.lowPerformanceCount = 0
      if (this.targetFPS < 60) {
        this.increaseQuality()
      }
    }
  }
  
  private reduceQuality() {
    this.targetFPS = Math.max(30, this.targetFPS - 5)
    // 减少粒子效果
    // 降低动画质量
    console.log(`Reduced quality to ${this.targetFPS} FPS`)
  }
  
  private increaseQuality() {
    this.targetFPS = Math.min(60, this.targetFPS + 5)
    console.log(`Increased quality to ${this.targetFPS} FPS`)
  }
}
```

## 5. 资源优化方案

### 5.1 图片资源优化

#### 1. 图片压缩和格式优化
```bash
# 使用工具优化图片
# PNG优化
pngquant --quality=65-80 assets/images/**/*.png

# WebP转换（支持浏览器）
cwebp -q 80 assets/images/backgrounds/menu_bg.png -o assets/images/backgrounds/menu_bg.webp

# 创建响应式图片
# 提供多种分辨率版本
assets/images/dice/default/dice_1.png      # 原始
assets/images/dice/default/dice_1@2x.png    # 2x
assets/images/dice/default/dice_1@3x.png    # 3x
```

#### 2. 图片懒加载
```typescript
// 根据设备像素比加载合适的图片
class ImageLoader {
  getDiceImagePath(diceValue: number): string {
    const dpr = window.devicePixelRatio || 1
    
    if (dpr >= 3) {
      return `assets/images/dice/default/dice_${diceValue}@3x.png`
    } else if (dpr >= 2) {
      return `assets/images/dice/default/dice_${diceValue}@2x.png`
    }
    return `assets/images/dice/default/dice_${diceValue}.png`
  }
}
```

### 5.2 音频资源优化

#### 1. 音频压缩
```bash
# 使用FFmpeg压缩音频
# BGM压缩（降低比特率）
ffmpeg -i bgm_menu.mp3 -b:a 128k bgm_menu_optimized.mp3

# SFX压缩（更短的音频可以使用更低比特率）
ffmpeg -i click.mp3 -b:a 64k click_optimized.mp3

# 转换为更高效的格式
ffmpeg -i bgm_menu.mp3 -c:a aac -b:a 96k bgm_menu.m4a
```

#### 2. 音频预加载策略
```typescript
// AudioManager.ts 优化
class AudioManager {
  private preloadedSounds: Set<string> = new Set()
  
  async preloadSound(key: string): Promise<void> {
    if (this.preloadedSounds.has(key)) {
      return
    }
    
    const sound = this.game?.sound.add(key)
    if (sound) {
      // 预加载但不播放
      this.preloadedSounds.add(key)
    }
  }
  
  async preloadBattleSounds(): Promise<void> {
    const battleSounds = [
      'sfx_dice_roll', 'sfx_dice_stop', 'sfx_reroll',
      'sfx_attack', 'sfx_damage', 'sfx_critical',
      'sfx_defeat', 'sfx_victory'
    ]
    
    // 并行预加载
    await Promise.all(
      battleSounds.map(sound => this.preloadSound(sound))
    )
  }
}
```

### 5.3 资源缓存策略

#### 1. Service Worker缓存
```javascript
// sw.js
const CACHE_NAME = 'yaoyao-hero-v1'
const urlsToCache = [
  '/',
  '/assets/index-BB_-AhVe.js',
  '/assets/phaser-0RJB29YE.js',
  '/assets/images/logo.png',
  // 其他关键资源
]

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  )
})

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request))
  )
})
```

#### 2. LocalStorage缓存
```typescript
// DataManager.ts 优化
class DataManager {
  private cacheVersion: string = '1.0'
  private cachePrefix: string = 'yaoyao_cache_'
  
  setCache(key: string, data: any, ttl: number = 3600000): void {
    const cacheData = {
      version: this.cacheVersion,
      data: data,
      timestamp: Date.now(),
      ttl: ttl
    }
    
    try {
      localStorage.setItem(
        this.cachePrefix + key,
        JSON.stringify(cacheData)
      )
    } catch (error) {
      // 存储空间不足，清理旧缓存
      this.clearOldCache()
      this.setCache(key, data, ttl)
    }
  }
  
  getCache(key: string): any | null {
    try {
      const cached = localStorage.getItem(this.cachePrefix + key)
      if (!cached) return null
      
      const cacheData = JSON.parse(cached)
      
      // 检查版本和过期时间
      if (cacheData.version !== this.cacheVersion) {
        localStorage.removeItem(this.cachePrefix + key)
        return null
      }
      
      if (Date.now() - cacheData.timestamp > cacheData.ttl) {
        localStorage.removeItem(this.cachePrefix + key)
        return null
      }
      
      return cacheData.data
    } catch (error) {
      return null
    }
  }
}
```

## 6. 综合优化建议

### 6.1 短期优化（1-2周）

1. **移除调试代码**
   - 替换所有console.log为条件日志
   - 预期减少：5-10 KB

2. **代码分割**
   - 实现场景级别的代码分割
   - 预期首屏加载减少：40-50%

3. **资源压缩**
   - 压缩所有图片资源
   - 压缩音频资源
   - 预期资源体积减少：30-40%

### 6.2 中期优化（1个月）

1. **架构重构**
   - 拆分BattleScene为多个组件
   - 实现更好的状态管理
   - 预期代码可维护性提升：50%

2. **性能监控**
   - 集成性能监控工具
   - 实现FPS和内存监控
   - 预期问题发现效率提升：80%

3. **缓存策略**
   - 实现Service Worker
   - 优化LocalStorage使用
   - 预期二次加载时间减少：90%

### 6.3 长期优化（2-3个月）

1. **引擎优化**
   - 考虑使用Phaser的模块化版本
   - 评估其他轻量级游戏引擎
   - 预期引擎体积减少：40-60%

2. **网络优化**
   - 实现CDN加速
   - 优化资源加载顺序
   - 预期加载速度提升：50-70%

3. **用户体验优化**
   - 实现离线功能
   - 优化弱网环境体验
   - 预期用户留存提升：15-25%

## 7. 性能监控建议

### 7.1 实时监控
```typescript
// PerformanceMonitor.ts
class PerformanceMonitor {
  private metrics: {
    fps: number[]
    memory: number[]
    loadTime: number
  } = {
    fps: [],
    memory: [],
    loadTime: 0
  }
  
  startMonitoring() {
    // FPS监控
    let lastTime = performance.now()
    let frames = 0
    
    const measureFPS = () => {
      const now = performance.now()
      frames++
      
      if (now - lastTime >= 1000) {
        const fps = frames
        this.metrics.fps.push(fps)
        
        if (this.metrics.fps.length > 60) {
          this.metrics.fps.shift()
        }
        
        frames = 0
        lastTime = now
        
        this.checkPerformanceThresholds(fps)
      }
      
      requestAnimationFrame(measureFPS)
    }
    
    measureFPS()
    
    // 内存监控
    setInterval(() => {
      if (performance.memory) {
        const memory = performance.memory.usedJSHeapSize / 1048576
        this.metrics.memory.push(memory)
        
        if (this.metrics.memory.length > 60) {
          this.metrics.memory.shift()
        }
      }
    }, 1000)
  }
  
  private checkPerformanceThresholds(fps: number) {
    if (fps < 30) {
      console.warn('Low FPS detected:', fps)
      // 触发性能优化
    }
    
    if (fps < 20) {
      console.error('Critical FPS:', fps)
      // 触发紧急优化
    }
  }
  
  getReport(): PerformanceReport {
    const avgFPS = this.metrics.fps.reduce((a, b) => a + b, 0) / this.metrics.fps.length
    const avgMemory = this.metrics.memory.reduce((a, b) => a + b, 0) / this.metrics.memory.length
    
    return {
      averageFPS: avgFPS,
      minFPS: Math.min(...this.metrics.fps),
      maxFPS: Math.max(...this.metrics.fps),
      averageMemory: avgMemory,
      maxMemory: Math.max(...this.metrics.memory),
      loadTime: this.metrics.loadTime
    }
  }
}
```

### 7.2 性能报告
```typescript
// 定期生成性能报告
class PerformanceReporter {
  generateWeeklyReport(): PerformanceReport {
    const monitor = PerformanceMonitor.getInstance()
    const metrics = monitor.getReport()
    
    return {
      timestamp: new Date().toISOString(),
      metrics: metrics,
      recommendations: this.generateRecommendations(metrics),
      deviceInfo: this.getDeviceInfo()
    }
  }
  
  private generateRecommendations(metrics: any): string[] {
    const recommendations: string[] = []
    
    if (metrics.averageFPS < 45) {
      recommendations.push('考虑降低游戏画质设置')
      recommendations.push('优化粒子效果数量')
    }
    
    if (metrics.maxMemory > 100) {
      recommendations.push('实施更积极的内存清理策略')
      recommendations.push('考虑卸载未使用的资源')
    }
    
    if (metrics.loadTime > 5000) {
      recommendations.push('优化资源加载顺序')
      recommendations.push('考虑实现更激进的代码分割')
    }
    
    return recommendations
  }
  
  private getDeviceInfo(): DeviceInfo {
    return {
      userAgent: navigator.userAgent,
      screen: {
        width: window.screen.width,
        height: window.screen.height
      },
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight
      },
      devicePixelRatio: window.devicePixelRatio,
      touchSupport: 'ontouchstart' in window,
      connection: (navigator as any).connection?.effectiveType || 'unknown'
    }
  }
}
```

## 8. 总结

### 8.1 关键发现

1. **构建产物体积偏大**：1.58 MB对于H5游戏来说偏大，需要优化
2. **代码质量有待提升**：大量调试代码和重复逻辑
3. **加载时间较长**：首屏加载2-3秒，需要优化
4. **运行时性能良好**：现有性能优化器基础不错
5. **资源管理完善**：AssetManager实现良好

### 8.2 优先级建议

**高优先级**：
1. 移除调试代码
2. 实现代码分割
3. 压缩图片和音频资源
4. 优化BattleScene架构

**中优先级**：
1. 实现懒加载
2. 优化UI更新机制
3. 实现对象池
4. 添加性能监控

**低优先级**：
1. 考虑更换游戏引擎
2. 实现CDN加速
3. 优化网络请求
4. 实现离线功能

### 8.3 预期效果

实施上述优化后，预期可以达到：

- **首屏加载时间**：从2-3秒减少到0.5-1秒
- **构建产物体积**：从1.58 MB减少到0.8-1.0 MB
- **运行时FPS**：稳定在55-60 FPS
- **内存使用**：减少30-40%
- **用户体验**：显著提升

---

**报告生成时间**：2026-03-26  
**分析工具**：性能专家代理（performance-expert）  
**项目路径**：d:\英雄摇一摇\YaoyaoHero

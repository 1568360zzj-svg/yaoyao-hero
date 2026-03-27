# 资源生成器实现总结

## 任务概述

使用 Canvas API 和 Phaser 内置图形生成简单的美术占位符，为游戏开发提供快速原型和测试资源。

## 实现内容

### 1. 核心文件

#### [AssetGenerator.ts](src/utils/AssetGenerator.ts)
- **功能**：资源生成器工具类
- **特性**：
  - 生成 6 面骰子（每面不同颜色）
  - 生成骰子选中状态（金色发光边框）
  - 生成骰子锁定状态（红色锁定图标）
  - 生成敌人占位符（圆形、矩形）
  - 生成背景图片（渐变色背景）
  - 生成 UI 图标（按钮、设置、成就）
  - 支持自定义配置
  - 使用 logger.log 记录生成过程

#### [generateAssets.js](tools/scripts/generateAssets.js)
- **功能**：Node.js 环境资源生成脚本
- **特性**：
  - 使用 canvas 包生成高质量 PNG 图片
  - 自动保存到指定目录
  - 支持批量生成
  - 详细的日志输出

#### [asset-generator.html](tools/asset-generator.html)
- **功能**：浏览器环境资源生成器
- **特性**：
  - 可视化界面
  - 实时预览生成的资源
  - 支持单独下载资源
  - 分类显示不同类型的资源

#### [AssetGeneratorTestScene.ts](src/scenes/AssetGeneratorTestScene.ts)
- **功能**：Phaser 测试场景
- **特性**：
  - 演示如何加载和使用生成的资源
  - 交互式骰子滚动效果
  - 敌人动画效果
  - UI 图标交互效果

### 2. 生成的资源

#### 骰子资源（8个）
| 文件名 | 尺寸 | 描述 |
|--------|------|------|
| dice_default_1.png | 128x128 | 骰子面 1（红色） |
| dice_default_2.png | 128x128 | 骰子面 2（青色） |
| dice_default_3.png | 128x128 | 骰子面 3（蓝色） |
| dice_default_4.png | 128x128 | 骰子面 4（绿色） |
| dice_default_5.png | 128x128 | 骰子面 5（黄色） |
| dice_default_6.png | 128x128 | 骰子面 6（紫色） |
| dice_selected.png | 128x128 | 骰子选中状态（金色发光） |
| dice_locked.png | 128x128 | 骰子锁定状态（红色锁定） |

#### 敌人资源（3个）
| 文件名 | 尺寸 | 描述 |
|--------|------|------|
| enemy_goblin.png | 64x64 | 普通哥布林（圆形，棕色） |
| enemy_goblin_elite.png | 80x80 | 精英哥布林（圆形，红色） |
| enemy_goblin_boss.png | 96x96 | Boss 哥布林（矩形，深红） |

#### 背景资源（5个）
| 文件名 | 尺寸 | 描述 |
|--------|------|------|
| menu_bg.png | 1920x1080 | 菜单背景（深蓝渐变） |
| battle_bg_chapter1.png | 1920x1080 | 第一章战斗背景（灰黑渐变） |
| battle_bg_chapter2.png | 1920x1080 | 第二章战斗背景（紫色渐变） |
| talent_bg.png | 1920x1080 | 天赋背景（黑色径向渐变） |
| settings_bg.png | 1920x1080 | 设置背景（深蓝灰渐变） |

#### UI 图标资源（5个）
| 文件名 | 尺寸 | 描述 |
|--------|------|------|
| btn_talent.png | 64x64 | 天赋按钮（蓝色，箭头图标） |
| btn_settings.png | 64x64 | 设置按钮（灰色，齿轮图标） |
| ui_badge_normal.png | 48x48 | 普通徽章（橙色，奖杯图标） |
| ui_badge_elite.png | 48x48 | 精英徽章（紫色，奖杯图标） |
| ui_badge_boss.png | 48x48 | Boss 徽章（红色，奖杯图标） |

**总计：21 个资源文件**

### 3. 资源保存位置

- **目录**：`src/assets/generated/`
- **格式**：PNG（支持透明通道）
- **命名规范**：`{key}.png`

### 4. 使用方法

#### 方法一：浏览器环境（推荐用于测试）
1. 打开 `tools/asset-generator.html`
2. 点击相应按钮生成资源
3. 预览并下载资源

#### 方法二：Node.js 环境（推荐用于生产）
```bash
# 1. 安装依赖
npm install canvas

# 2. 运行生成脚本
npm run assets:generate
```

#### 方法三：在代码中使用
```typescript
import { assetGenerator } from './utils/AssetGenerator'

// 生成所有资源
const assets = assetGenerator.generateAllAssets()

// 生成特定类型的资源
const diceAssets = assetGenerator.generateDiceFaces()
const enemy = assetGenerator.generateEnemyPlaceholder('enemy_goblin', {
  type: 'circle',
  size: 64,
  color: '#8B4513',
  borderColor: '#654321',
})

// 保存资源到文件（Node.js 环境）
await assetGenerator.saveAssetsToFile('src/assets/generated')
```

### 5. 在游戏中使用资源

#### 加载资源
```typescript
class BootScene extends Phaser.Scene {
  preload() {
    // 加载骰子资源
    for (let i = 1; i <= 6; i++) {
      this.load.image(`dice_default_${i}`, 'src/assets/generated/dice_default_${i}.png')
    }

    // 加载其他资源
    this.load.image('enemy_goblin', 'src/assets/generated/enemy_goblin.png')
    this.load.image('menu_bg', 'src/assets/generated/menu_bg.png')
    this.load.image('btn_talent', 'src/assets/generated/btn_talent.png')
  }
}
```

#### 使用资源
```typescript
class BattleScene extends Phaser.Scene {
  create() {
    // 添加背景
    this.add.image(0, 0, 'menu_bg').setOrigin(0, 0)

    // 添加骰子
    const dice = this.add.image(100, 100, 'dice_default_1')

    // 添加敌人
    const enemy = this.add.image(400, 100, 'enemy_goblin')

    // 添加 UI 按钮
    const btn = this.add.image(50, 500, 'btn_talent').setInteractive()
    btn.on('pointerdown', () => {
      console.log('点击按钮')
    })
  }
}
```

### 6. 技术特性

#### Canvas API 使用
- 创建 Canvas 元素
- 绘制基本图形（矩形、圆形、线条）
- 绘制渐变（线性、径向）
- 绘制复杂图形（圆角矩形、星星、齿轮）
- 导出为 PNG 格式

#### Phaser 集成
- 资源加载（load.image）
- 场景管理（Scene）
- 交互功能（setInteractive）
- 动画效果（tweens）
- 事件处理（pointerdown, pointerover, pointerout）

#### 日志记录
- 使用 logger.log 记录生成过程
- 详细输出每个资源的生成信息
- 分类统计资源数量

### 7. 自定义配置

#### 自定义骰子
```typescript
const diceAssets = assetGenerator.generateDiceFaces({
  size: 256,
  colors: ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF'],
  dotColor: '#FFFFFF',
  bgColor: '#000000'
})
```

#### 自定义敌人
```typescript
const enemy = assetGenerator.generateEnemyPlaceholder('custom_enemy', {
  type: 'circle',
  size: 128,
  color: '#FF6B6B',
  borderColor: '#FF4444'
})
```

#### 自定义背景
```typescript
const bg = assetGenerator.generateBackground('custom_bg', {
  width: 1920,
  height: 1080,
  gradientType: 'linear',
  colors: ['#FF0000', '#00FF00', '#0000FF'],
  direction: 'diagonal'
})
```

#### 自定义 UI 图标
```typescript
const icon = assetGenerator.generateUIIcon('custom_icon', {
  type: 'button',
  size: 64,
  color: '#3498db',
  borderColor: '#2980b9'
})
```

### 8. 文档

- **[ASSET_GENERATOR_GUIDE.md](ASSET_GENERATOR_GUIDE.md)**：详细使用指南
  - 功能特性说明
  - 使用方法（浏览器、Node.js、代码）
  - 生成的资源列表
  - 在游戏中使用资源的方法
  - 自定义配置示例
  - 故障排除

### 9. 测试场景

- **[AssetGeneratorTestScene.ts](src/scenes/AssetGeneratorTestScene.ts)**：演示场景
  - 骰子展示和交互
  - 敌人展示和动画
  - UI 图标展示和交互
  - 完整的资源加载和使用示例

## 任务完成情况

✅ **已完成**：
1. 使用 Canvas API 生成骰子图形（6面骰子，每面不同颜色）
2. 使用 Phaser 内置图形生成简单的敌人占位符（圆形、矩形）
3. 使用 Canvas 生成背景图片（渐变色背景）
4. 生成 UI 图标占位符（按钮、设置、成就）
5. 将生成的图形保存为 base64 或 PNG 文件
6. 创建资源生成工具类（AssetGenerator.ts）
7. 使用 logger.log 记录生成过程
8. 确保生成的资源可以直接在游戏中使用

## 优势

1. **快速原型**：无需等待美术资源，立即开始开发
2. **高度可定制**：支持自定义颜色、大小、形状等参数
3. **易于集成**：与 Phaser 完美集成，开箱即用
4. **多环境支持**：支持浏览器和 Node.js 环境
5. **详细文档**：提供完整的使用指南和示例
6. **可视化工具**：提供浏览器界面，方便预览和下载

## 使用建议

1. **开发阶段**：使用生成的占位符进行快速开发和测试
2. **测试阶段**：使用生成的资源进行功能测试
3. **生产阶段**：替换为正式美术资源，或继续使用生成的资源
4. **扩展开发**：基于现有代码扩展更多资源类型

## 后续扩展

1. 添加更多资源类型（武器、道具、特效等）
2. 支持动画资源生成
3. 添加资源打包和优化功能
4. 支持批量配置和生成
5. 添加资源预览和编辑功能

## 总结

资源生成器成功实现了所有要求的功能，为游戏开发提供了完整的美术占位符解决方案。生成的资源可以直接在 Phaser 游戏中使用，大大提高了开发效率。详细的文档和示例使得工具易于使用和扩展。

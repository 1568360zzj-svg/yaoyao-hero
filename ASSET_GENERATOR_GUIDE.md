# 资源生成器使用指南

## 概述

资源生成器是一个使用 Canvas API 和 Phaser 内置图形生成游戏美术占位符的工具。它可以生成骰子、敌人、背景和 UI 图标等各种游戏资源。

## 功能特性

1. **骰子图形生成**：生成 6 面骰子，每面不同颜色
2. **敌人占位符生成**：生成圆形和矩形敌人
3. **背景图片生成**：生成渐变色背景
4. **UI 图标生成**：生成按钮、设置、成就等图标
5. **资源保存**：支持保存为 base64 或 PNG 文件
6. **日志记录**：使用 logger.log 记录生成过程

## 文件结构

```
src/
├── utils/
│   ├── AssetGenerator.ts      # 资源生成器工具类（TypeScript）
│   ├── generateAssets.ts      # 资源生成测试脚本（TypeScript）
│   └── Logger.ts              # 日志工具
├── assets/
│   └── generated/             # 生成的资源保存目录
tools/
├── asset-generator.html       # 浏览器环境生成器
└── scripts/
    └── generateAssets.js       # Node.js 环境生成器
```

## 使用方法

### 方法一：浏览器环境（推荐用于测试）

1. 在浏览器中打开 `tools/asset-generator.html`
2. 点击相应按钮生成资源：
   - **生成所有资源**：一次性生成所有类型的资源
   - **仅生成骰子**：只生成骰子相关资源
   - **仅生成敌人**：只生成敌人占位符
   - **仅生成背景**：只生成背景图片
   - **仅生成UI图标**：只生成 UI 图标
   - **清除所有资源**：清除已生成的资源
3. 预览生成的资源
4. 点击"下载"按钮下载单个资源

### 方法二：Node.js 环境（推荐用于生产）

1. 安装依赖：
   ```bash
   npm install canvas
   ```

2. 运行生成脚本：
   ```bash
   npm run assets:generate
   ```

3. 生成的资源将自动保存到 `src/assets/generated/` 目录

### 方法三：在代码中使用

```typescript
import { assetGenerator } from './utils/AssetGenerator'

// 生成所有资源
const assets = assetGenerator.generateAllAssets()

// 生成特定类型的资源
const diceAssets = assetGenerator.generateDiceFaces()
const selectedDice = assetGenerator.generateDiceSelected()
const lockedDice = assetGenerator.generateDiceLocked()

// 生成敌人占位符
const enemy = assetGenerator.generateEnemyPlaceholder('enemy_goblin', {
  type: 'circle',
  size: 64,
  color: '#8B4513',
  borderColor: '#654321',
})

// 生成背景
const bg = assetGenerator.generateBackground('menu_bg', {
  width: 1920,
  height: 1080,
  gradientType: 'linear',
  colors: ['#1a1a2e', '#16213e', '#0f3460'],
  direction: 'vertical',
})

// 生成 UI 图标
const icon = assetGenerator.generateUIIcon('btn_talent', {
  type: 'button',
  size: 64,
  color: '#3498db',
  borderColor: '#2980b9',
})

// 获取生成的资源
const asset = assetGenerator.getAsset('dice_default_1')

// 保存资源到文件（Node.js 环境）
await assetGenerator.saveAssetsToFile('src/assets/generated')

// 下载单个资源（浏览器环境）
assetGenerator.downloadAsset('dice_default_1')
```

## 生成的资源列表

### 骰子资源（8个）
- `dice_default_1.png` - 骰子面 1（红色）
- `dice_default_2.png` - 骰子面 2（青色）
- `dice_default_3.png` - 骰子面 3（蓝色）
- `dice_default_4.png` - 骰子面 4（绿色）
- `dice_default_5.png` - 骰子面 5（黄色）
- `dice_default_6.png` - 骰子面 6（紫色）
- `dice_selected.png` - 骰子选中状态（金色发光边框）
- `dice_locked.png` - 骰子锁定状态（红色锁定图标）

**尺寸**：128x128 像素
**格式**：PNG

### 敌人资源（3个）
- `enemy_goblin.png` - 普通哥布林（圆形，棕色）
- `enemy_goblin_elite.png` - 精英哥布林（圆形，红色）
- `enemy_goblin_boss.png` - Boss 哥布林（矩形，深红色）

**尺寸**：
- 普通哥布林：64x64 像素
- 精英哥布林：80x80 像素
- Boss 哥布林：96x96 像素

**格式**：PNG

### 背景资源（5个）
- `menu_bg.png` - 菜单背景（深蓝渐变）
- `battle_bg_chapter1.png` - 第一章战斗背景（灰黑渐变）
- `battle_bg_chapter2.png` - 第二章战斗背景（紫色渐变）
- `talent_bg.png` - 天赋背景（黑色径向渐变）
- `settings_bg.png` - 设置背景（深蓝灰渐变）

**尺寸**：1920x1080 像素
**格式**：PNG

### UI 图标资源（5个）
- `btn_talent.png` - 天赋按钮（蓝色，箭头图标）
- `btn_settings.png` - 设置按钮（灰色，齿轮图标）
- `ui_badge_normal.png` - 普通徽章（橙色，奖杯图标）
- `ui_badge_elite.png` - 精英徽章（紫色，奖杯图标）
- `ui_badge_boss.png` - Boss 徽章（红色，奖杯图标）

**尺寸**：48x64 像素
**格式**：PNG

## 在游戏中使用生成的资源

### 1. 在 Phaser 中加载资源

```typescript
import Phaser from 'phaser'

class BootScene extends Phaser.Scene {
  preload() {
    // 加载生成的骰子资源
    for (let i = 1; i <= 6; i++) {
      this.load.image(`dice_default_${i}`, 'src/assets/generated/dice_default_${i}.png')
    }

    // 加载骰子状态
    this.load.image('dice_selected', 'src/assets/generated/dice_selected.png')
    this.load.image('dice_locked', 'src/assets/generated/dice_locked.png')

    // 加载敌人资源
    this.load.image('enemy_goblin', 'src/assets/generated/enemy_goblin.png')
    this.load.image('enemy_goblin_elite', 'src/assets/generated/enemy_goblin_elite.png')
    this.load.image('enemy_goblin_boss', 'src/assets/generated/enemy_goblin_boss.png')

    // 加载背景资源
    this.load.image('menu_bg', 'src/assets/generated/menu_bg.png')
    this.load.image('battle_bg_chapter1', 'src/assets/generated/battle_bg_chapter1.png')
    this.load.image('battle_bg_chapter2', 'src/assets/generated/battle_bg_chapter2.png')
    this.load.image('talent_bg', 'src/assets/generated/talent_bg.png')
    this.load.image('settings_bg', 'src/assets/generated/settings_bg.png')

    // 加载 UI 图标
    this.load.image('btn_talent', 'src/assets/generated/btn_talent.png')
    this.load.image('btn_settings', 'src/assets/generated/btn_settings.png')
    this.load.image('ui_badge_normal', 'src/assets/generated/ui_badge_normal.png')
    this.load.image('ui_badge_elite', 'src/assets/generated/ui_badge_elite.png')
    this.load.image('ui_badge_boss', 'src/assets/generated/ui_badge_boss.png')
  }
}
```

### 2. 在场景中使用资源

```typescript
class BattleScene extends Phaser.Scene {
  create() {
    // 添加背景
    this.add.image(0, 0, 'battle_bg_chapter1').setOrigin(0, 0)

    // 添加骰子
    const dice1 = this.add.image(100, 100, 'dice_default_1')
    const dice2 = this.add.image(250, 100, 'dice_default_2')

    // 添加敌人
    const enemy = this.add.image(400, 100, 'enemy_goblin')

    // 添加 UI 按钮
    const talentBtn = this.add.image(50, 500, 'btn_talent').setInteractive()
    talentBtn.on('pointerdown', () => {
      console.log('点击天赋按钮')
    })

    // 添加徽章
    const badge = this.add.image(100, 50, 'ui_badge_normal')
  }
}
```

### 3. 使用 AssetManager 管理资源

```typescript
import { assetManager } from './managers/AssetManager'

// 在场景中初始化 AssetManager
class MenuScene extends Phaser.Scene {
  create() {
    assetManager.initialize(this)

    // 加载场景资源
    assetManager.loadSceneAssets('MenuScene')

    // 获取图片资源
    const bgImage = assetManager.getImage('menu_bg')
    if (bgImage) {
      this.add.image(0, 0, 'menu_bg').setOrigin(0, 0)
    }
  }
}
```

## 自定义资源生成

### 自定义骰子配置

```typescript
const diceAssets = assetGenerator.generateDiceFaces({
  size: 256,              // 骰子大小
  colors: [                // 6个面的颜色
    '#FF0000',
    '#00FF00',
    '#0000FF',
    '#FFFF00',
    '#FF00FF',
    '#00FFFF'
  ],
  dotColor: '#FFFFFF',    // 点数颜色
  bgColor: '#000000'       // 背景颜色
})
```

### 自定义敌人配置

```typescript
const enemy = assetGenerator.generateEnemyPlaceholder('custom_enemy', {
  type: 'circle',          // 'circle' 或 'rectangle'
  size: 128,               // 大小
  color: '#FF6B6B',        // 颜色
  borderColor: '#FF4444'   // 边框颜色（可选）
})
```

### 自定义背景配置

```typescript
const bg = assetGenerator.generateBackground('custom_bg', {
  width: 1920,
  height: 1080,
  gradientType: 'linear',  // 'linear' 或 'radial'
  colors: ['#FF0000', '#00FF00', '#0000FF'],  // 渐变颜色
  direction: 'diagonal'    // 'horizontal', 'vertical', 'diagonal'
})
```

### 自定义 UI 图标配置

```typescript
const icon = assetGenerator.generateUIIcon('custom_icon', {
  type: 'button',          // 'button', 'settings', 'achievement'
  size: 64,
  color: '#3498db',
  borderColor: '#2980b9'  // 边框颜色（可选）
})
```

## 注意事项

1. **依赖安装**：使用 Node.js 环境生成资源时，需要先安装 `canvas` 包：
   ```bash
   npm install canvas
   ```

2. **资源路径**：生成的资源默认保存在 `src/assets/generated/` 目录，可以在代码中自定义输出路径。

3. **资源格式**：生成的资源为 PNG 格式，支持透明通道。

4. **性能考虑**：生成大量资源时，建议使用 Node.js 环境而不是浏览器环境。

5. **资源覆盖**：重新生成资源时会覆盖同名文件，请确保备份重要资源。

6. **资源大小**：背景图片为 1920x1080 像素，如果需要其他尺寸，请修改配置。

## 扩展功能

### 添加新的资源类型

1. 在 `AssetGenerator.ts` 中添加新的生成方法
2. 在 `generateAllAssets()` 方法中调用新方法
3. 更新资源列表文档

### 修改现有资源样式

1. 找到对应的生成方法
2. 修改颜色、大小、形状等参数
3. 重新生成资源

## 故障排除

### 问题：canvas 包安装失败

**解决方案**：
```bash
# Windows
npm install canvas --build-from-source

# macOS
npm install canvas

# Linux
sudo apt-get install libcairo2-dev libjpeg-dev libpango1.0-dev libgif-dev build-essential g++
npm install canvas
```

### 问题：生成的资源无法显示

**解决方案**：
1. 检查资源路径是否正确
2. 确认资源已成功生成
3. 检查 Phaser 加载代码是否正确

### 问题：浏览器环境生成失败

**解决方案**：
1. 确保使用现代浏览器（Chrome、Firefox、Edge 等）
2. 检查浏览器控制台是否有错误信息
3. 尝试使用 Node.js 环境生成

## 总结

资源生成器提供了一个快速生成游戏美术占位符的解决方案，可以帮助开发者在没有美术资源的情况下快速开始游戏开发。生成的资源可以直接在 Phaser 游戏中使用，大大提高了开发效率。

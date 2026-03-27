# 资源生成器 - 快速开始

## 🚀 快速开始

### 选项 1：浏览器环境（最简单）

1. 在浏览器中打开 `tools/asset-generator.html`
2. 点击"生成所有资源"按钮
3. 预览生成的资源
4. 点击"下载"按钮下载单个资源

### 选项 2：Node.js 环境（推荐）

```bash
# 1. 安装依赖
npm install canvas

# 2. 运行生成脚本
npm run assets:generate

# 3. 资源将自动保存到 src/assets/generated/ 目录
```

### 选项 3：在代码中使用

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

## 📦 生成的资源

### 骰子（8个）
- dice_default_1.png ~ dice_default_6.png（6个面，不同颜色）
- dice_selected.png（选中状态，金色发光）
- dice_locked.png（锁定状态，红色锁定图标）

### 敌人（3个）
- enemy_goblin.png（普通哥布林，64x64）
- enemy_goblin_elite.png（精英哥布林，80x80）
- enemy_goblin_boss.png（Boss 哥布林，96x96）

### 背景（5个）
- menu_bg.png（菜单背景）
- battle_bg_chapter1.png ~ battle_bg_chapter2.png（战斗背景）
- talent_bg.png（天赋背景）
- settings_bg.png（设置背景）

### UI 图标（5个）
- btn_talent.png（天赋按钮）
- btn_settings.png（设置按钮）
- ui_badge_normal.png（普通徽章）
- ui_badge_elite.png（精英徽章）
- ui_badge_boss.png（Boss 徽章）

**总计：21 个资源文件**

## 🎮 在游戏中使用

### 加载资源

```typescript
class BootScene extends Phaser.Scene {
  preload() {
    // 加载骰子
    for (let i = 1; i <= 6; i++) {
      this.load.image(`dice_default_${i}`, 'src/assets/generated/dice_default_${i}.png')
    }

    // 加载敌人
    this.load.image('enemy_goblin', 'src/assets/generated/enemy_goblin.png')

    // 加载背景
    this.load.image('menu_bg', 'src/assets/generated/menu_bg.png')

    // 加载 UI 图标
    this.load.image('btn_talent', 'src/assets/generated/btn_talent.png')
  }
}
```

### 使用资源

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

## 📚 详细文档

- [完整使用指南](ASSET_GENERATOR_GUIDE.md)
- [实现总结](ASSET_GENERATOR_SUMMARY.md)

## 🎯 测试场景

运行测试场景查看资源效果：

```typescript
// 在 main.ts 中添加测试场景
import { AssetGeneratorTestScene } from './scenes/AssetGeneratorTestScene'

const config: Phaser.Types.Core.GameConfig = {
  // ...
  scene: [BootScene, MenuScene, AssetGeneratorTestScene],
}

// 在 MenuScene 中添加跳转按钮
const testBtn = this.add.text(0, 0, '测试资源', {
  fontSize: '20px',
  color: '#FFFFFF',
  backgroundColor: '#333333',
  padding: { x: 20, y: 10 },
})
testBtn.setInteractive({ useHandCursor: true })
testBtn.on('pointerdown', () => {
  this.scene.start('AssetGeneratorTestScene')
})
```

## 🎨 自定义资源

### 自定义骰子

```typescript
const diceAssets = assetGenerator.generateDiceFaces({
  size: 256,              // 骰子大小
  colors: [                // 6个面的颜色
    '#FF0000', '#00FF00', '#0000FF',
    '#FFFF00', '#FF00FF', '#00FFFF'
  ],
  dotColor: '#FFFFFF',    // 点数颜色
  bgColor: '#000000'       // 背景颜色
})
```

### 自定义敌人

```typescript
const enemy = assetGenerator.generateEnemyPlaceholder('custom_enemy', {
  type: 'circle',          // 'circle' 或 'rectangle'
  size: 128,               // 大小
  color: '#FF6B6B',        // 颜色
  borderColor: '#FF4444'   // 边框颜色（可选）
})
```

### 自定义背景

```typescript
const bg = assetGenerator.generateBackground('custom_bg', {
  width: 1920,
  height: 1080,
  gradientType: 'linear',  // 'linear' 或 'radial'
  colors: ['#FF0000', '#00FF00', '#0000FF'],  // 渐变颜色
  direction: 'diagonal'    // 'horizontal', 'vertical', 'diagonal'
})
```

### 自定义 UI 图标

```typescript
const icon = assetGenerator.generateUIIcon('custom_icon', {
  type: 'button',          // 'button', 'settings', 'achievement'
  size: 64,
  color: '#3498db',
  borderColor: '#2980b9'  // 边框颜色（可选）
})
```

## 🔧 故障排除

### 问题：canvas 包安装失败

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

1. 检查资源路径是否正确
2. 确认资源已成功生成
3. 检查 Phaser 加载代码是否正确

## ✅ 特性

- ✅ 使用 Canvas API 生成骰子图形（6面骰子，每面不同颜色）
- ✅ 使用 Phaser 内置图形生成简单的敌人占位符（圆形、矩形）
- ✅ 使用 Canvas 生成背景图片（渐变色背景）
- ✅ 生成 UI 图标占位符（按钮、设置、成就）
- ✅ 将生成的图形保存为 base64 或 PNG 文件
- ✅ 创建资源生成工具类（AssetGenerator.ts）
- ✅ 使用 logger.log 记录生成过程
- ✅ 确保生成的资源可以直接在游戏中使用

## 📝 文件说明

- `src/utils/AssetGenerator.ts` - 资源生成器工具类
- `tools/scripts/generateAssets.js` - Node.js 环境生成脚本
- `tools/asset-generator.html` - 浏览器环境生成器
- `src/scenes/AssetGeneratorTestScene.ts` - 测试场景
- `src/assets/generated/` - 生成的资源保存目录

## 🎉 开始使用

现在你可以：
1. 生成所有游戏资源
2. 在游戏中使用这些资源
3. 自定义资源样式
4. 快速开始游戏开发

祝你开发愉快！🚀

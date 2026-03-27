# 占位符系统使用指南

## 概述

占位符系统使用Phaser内置图形生成临时占位符，替代真实美术资源。这使得游戏可以在没有美术资源的情况下进行开发和测试。

## 文件结构

```
src/
├── config/
│   └── placeholder.config.ts          # 占位符配置文件
├── utils/
│   └── PlaceholderGenerator.ts        # 占位符生成器
└── scenes/
    └── PlaceholderExampleScene.ts     # 占位符使用示例
```

## 快速开始

### 1. 初始化占位符生成器

```typescript
import PlaceholderGenerator from '@utils/PlaceholderGenerator'

// 在场景的create方法中初始化
private placeholderGenerator: PlaceholderGenerator | null = null

create() {
  super.create()

  // 初始化占位符生成器
  this.placeholderGenerator = new PlaceholderGenerator(this)
}
```

### 2. 生成骰子占位符

```typescript
// 生成骰子
const dice = this.placeholderGenerator.generateDice(
  0,              // 骰子索引
  x,              // X坐标
  y,              // Y坐标
  6,              // 骰子点数
  false,          // 是否选中
  false           // 是否锁定
)

// 添加点击事件
dice.on('pointerdown', () => {
  console.log('骰子被点击')
})
```

### 3. 生成敌人占位符

```typescript
// 生成普通敌人
const enemy = this.placeholderGenerator.generateEnemy(
  'normal',       // 敌人类型: 'normal' | 'elite' | 'boss'
  x,              // X坐标
  y,              // Y坐标
  '哥布林'        // 敌人名称
)

// 生成精英敌人
const elite = this.placeholderGenerator.generateEnemy(
  'elite',
  x,
  y,
  '精英哥布林'
)

// 生成Boss
const boss = this.placeholderGenerator.generateEnemy(
  'boss',
  x,
  y,
  '哥布林Boss'
)
```

### 4. 生成进度条占位符

```typescript
import { PlaceholderType } from '@config/placeholder.config'

// 生成HP条 (75%)
const hpBar = this.placeholderGenerator.generateProgressBar(
  PlaceholderType.HP_BAR,
  x,
  y,
  width,
  height,
  0.75  // 进度百分比 (0-1)
)

// 生成护盾条 (50%)
const shieldBar = this.placeholderGenerator.generateProgressBar(
  PlaceholderType.SHIELD_BAR,
  x,
  y + 40,
  width,
  height,
  0.5
)

// 生成经验条 (60%)
const expBar = this.placeholderGenerator.generateProgressBar(
  PlaceholderType.EXP_BAR,
  x,
  y + 80,
  width,
  height,
  0.6
)
```

### 5. 生成按钮占位符

```typescript
// 生成按钮
const button = this.placeholderGenerator.generateButton(
  '投掷',          // 按钮文本
  x,               // X坐标
  y,               // Y坐标
  width,           // 宽度
  height,          // 高度
  () => {          // 点击回调
    console.log('按钮被点击')
  }
)
```

### 6. 生成材质图标占位符

```typescript
// 生成材质图标
const materialIcon = this.placeholderGenerator.generateMaterialIcon(
  'IRON',  // 材质类型: 'IRON' | 'STEEL' | 'COPPER' | 'SILVER' | 'GOLD' | 'DARK'
  x,       // X坐标
  y        // Y坐标
)

// 添加点击事件
materialIcon.setInteractive({ useHandCursor: true })
materialIcon.on('pointerdown', () => {
  console.log('材质图标被点击')
})
```

### 7. 生成通用占位符

```typescript
import { PlaceholderType } from '@config/placeholder.config'

// 生成圆形占位符
const circle = this.placeholderGenerator.generate(
  PlaceholderType.PLAYER,
  x,
  y
)

// 生成矩形占位符
const rect = this.placeholderGenerator.generate(
  PlaceholderType.BUTTON,
  x,
  y,
  { width: 200, height: 80 }  // 自定义配置
)
```

## 占位符类型

### 游戏对象占位符
- `PlaceholderType.DICE` - 骰子
- `PlaceholderType.ENEMY` - 普通敌人
- `PlaceholderType.PLAYER` - 玩家
- `PlaceholderType.BOSS` - Boss
- `PlaceholderType.ELITE` - 精英敌人

### UI元素占位符
- `PlaceholderType.BUTTON` - 按钮
- `PlaceholderType.PROGRESS_BAR` - 通用进度条
- `PlaceholderType.HP_BAR` - HP条
- `PlaceholderType.SHIELD_BAR` - 护盾条
- `PlaceholderType.EXP_BAR` - 经验条

### 材质占位符
- `PlaceholderType.MATERIAL_IRON` - 铁质
- `PlaceholderType.MATERIAL_STEEL` - 钢质
- `PlaceholderType.MATERIAL_COPPER` - 铜质
- `PlaceholderType.MATERIAL_SILVER` - 银质
- `PlaceholderType.MATERIAL_GOLD` - 金质
- `PlaceholderType.MATERIAL_DARK` - 暗质

### 图标占位符
- `PlaceholderType.ICON_STAR` - 星星图标
- `PlaceholderType.ICON_LOCK` - 锁图标
- `PlaceholderType.ICON_GEM` - 宝石图标
- `PlaceholderType.ICON_GOLD` - 金币图标

### 背景占位符
- `PlaceholderType.BG_BATTLE` - 战斗背景
- `PlaceholderType.BG_MENU` - 菜单背景
- `PlaceholderType.BG_TALENT` - 天赋背景
- `PlaceholderType.BG_SETTINGS` - 设置背景

## 自定义占位符

### 修改配置

编辑 `src/config/placeholder.config.ts` 文件：

```typescript
export const placeholderConfigs: Record<PlaceholderType, PlaceholderConfig> = {
  [PlaceholderType.DICE]: {
    type: PlaceholderType.DICE,
    name: '骰子',
    description: '骰子占位符',
    shape: 'rounded_rect',
    width: 80,
    height: 80,
    radius: 10,
    fillColor: 0x3a3a5e,      // 填充颜色
    strokeColor: 0x5a5a8e,    // 边框颜色
    strokeWidth: 2,
    textColor: 0xffffff,       // 文本颜色
    fontSize: 36,
    text: '1',
    useRealAsset: false,       // 是否使用真实资源
    realAssetKey: 'dice_default_1',  // 真实资源key
  },
  // ... 其他配置
}
```

### 运行时自定义配置

```typescript
const customDice = this.placeholderGenerator.generate(
  PlaceholderType.DICE,
  x,
  y,
  {
    width: 100,           // 自定义宽度
    height: 100,          // 自定义高度
    fillColor: 0xFF5722,  // 自定义颜色
    text: '6',            // 自定义文本
  }
)
```

## 替换为真实资源

当美术资源准备好后，可以通过以下方式替换占位符：

### 方法1：修改配置文件

```typescript
// 在 placeholder.config.ts 中设置
[PlaceholderType.DICE]: {
  // ... 其他配置
  useRealAsset: true,     // 启用真实资源
  realAssetKey: 'dice_default_1',
}
```

### 方法2：在代码中检查

```typescript
const shouldUseRealAsset = this.placeholderGenerator.shouldUseRealAsset(PlaceholderType.DICE)

if (shouldUseRealAsset) {
  const assetKey = this.placeholderGenerator.getRealAssetKey(PlaceholderType.DICE)
  // 使用真实资源
  const sprite = this.add.sprite(x, y, assetKey)
} else {
  // 使用占位符
  const placeholder = this.placeholderGenerator.generateDice(0, x, y, 6)
}
```

## 清理资源

在场景关闭时清理占位符：

```typescript
shutdown(): void {
  // 清理占位符生成器
  if (this.placeholderGenerator) {
    this.placeholderGenerator.cleanup()
    this.placeholderGenerator = null
  }
}
```

## 日志记录

占位符生成器会自动记录生成过程：

```typescript
// 查看所有生成的占位符信息
const allPlaceholders = this.placeholderGenerator.getAllPlaceholderInfo()
console.log('所有占位符:', allPlaceholders)

// 查看特定占位符信息
const info = this.placeholderGenerator.getPlaceholderInfo(
  PlaceholderType.DICE,
  x,
  y
)
console.log('占位符信息:', info)
```

## 在BattleScene中使用

在BattleScene中集成占位符生成器：

```typescript
import PlaceholderGenerator from '@utils/PlaceholderGenerator'

export default class BattleScene extends BaseScene {
  private placeholderGenerator: PlaceholderGenerator | null = null

  create() {
    super.create()

    // 初始化占位符生成器
    this.placeholderGenerator = new PlaceholderGenerator(this)

    // 使用占位符生成器创建骰子
    this.createDiceWithPlaceholder()
  }

  private createDiceWithPlaceholder(): void {
    const diceY = this.getY(700)
    const diceCount = 5
    const diceSize = this.getX(80)
    const gap = this.getX(20)
    const totalWidth = diceCount * diceSize + (diceCount - 1) * gap
    const startX = this.gameWidth / 2 - totalWidth / 2 + diceSize / 2

    for (let i = 0; i < diceCount; i++) {
      const diceX = startX + i * (diceSize + gap)

      const dice = this.placeholderGenerator!.generateDice(
        i,
        diceX,
        diceY,
        1,
        false,
        false
      )

      dice.on('pointerdown', () => {
        this.onDiceClick(i)
      })
    }
  }

  shutdown(): void {
    // 清理占位符生成器
    if (this.placeholderGenerator) {
      this.placeholderGenerator.cleanup()
      this.placeholderGenerator = null
    }
  }
}
```

## 注意事项

1. **性能考虑**：占位符使用Phaser的Graphics对象，性能良好，但不适合大量使用
2. **交互性**：生成的占位符默认支持交互，可以添加点击事件
3. **可替换性**：占位符设计为可轻松替换为真实资源
4. **日志记录**：所有生成过程都会通过logger.log记录，便于调试
5. **清理资源**：记得在场景关闭时调用cleanup()方法清理资源

## 示例场景

运行示例场景查看所有占位符：

```typescript
// 在SceneManager中添加
import PlaceholderExampleScene from './PlaceholderExampleScene'

// 启动示例场景
this.scene.start('PlaceholderExampleScene')
```

## 总结

占位符系统提供了：
- 20+种预定义占位符类型
- 灵活的配置系统
- 易于使用的API
- 完整的日志记录
- 可轻松替换为真实资源

这使得游戏开发可以在没有美术资源的情况下进行，大大提高了开发效率。

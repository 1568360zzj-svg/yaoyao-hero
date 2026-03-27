# 骰子战斗游戏 - 资源下载和集成指南

## 概述

本指南提供了从开源美术资源库下载和集成资源到骰子战斗游戏的详细步骤。

## 推荐资源库

### 1. OpenGameArt.org (https://opengameart.org/)
- **授权**: CC0, CC-BY, CC-BY-SA, OGA-BY, WTFPL, Public Domain
- **质量**: 高
- **特点**: 分类清晰，支持筛选CC0协议资源，社区活跃，更新频繁

### 2. Kenney.nl (https://kenney.nl/)
- **授权**: CC0 (Public Domain)
- **质量**: 高
- **特点**: 超过2万个游戏资源，矢量图形质量高，适用于任何设备屏幕

### 3. Game-Icons.net (https://game-icons.net/)
- **授权**: CC BY 3.0
- **质量**: 高
- **特点**: 超过4000个游戏图标，SVG和PNG格式，矢量格式可自定义

### 4. CraftPix.net (https://craftpix.net/)
- **授权**: Mixed (Free and Premium)
- **质量**: 中等
- **特点**: 有免费和付费资源，质量较高，适合商业项目

### 5. Itch.io Game Assets (https://itch.io/game-assets/free)
- **授权**: Mixed (Various)
- **质量**: 中等
- **特点**: 社区驱动，资源丰富，需要仔细查看每个资源的授权信息

## 资源下载清单

### 骰子图形

#### 1. 6面骰子精灵图
- **来源**: Kenney.nl
- **URL**: https://kenney.nl/assets/ui-pack
- **授权**: CC0 (Public Domain)
- **格式**: PNG, SVG
- **推荐**: 是
- **下载步骤**:
  1. 访问 https://kenney.nl/assets/ui-pack
  2. 点击 "Download" 按钮下载UI包
  3. 解压文件，找到骰子相关的图形
  4. 将骰子图形复制到 `public/assets/images/dice/default/` 目录

#### 2. 骰子动画效果
- **来源**: OpenGameArt.org
- **URL**: https://opengameart.org/art-search?keys=dice
- **授权**: CC0, CC-BY
- **格式**: PNG, GIF
- **推荐**: 是
- **下载步骤**:
  1. 访问 https://opengameart.org/art-search?keys=dice
  2. 筛选CC0授权的资源
  3. 选择适合的骰子动画资源
  4. 下载并解压到 `public/assets/images/dice/animations/` 目录

### 敌人精灵

#### 1. 哥布林精灵图
- **来源**: OpenGameArt.org
- **URL**: https://opengameart.org/art-search?keys=goblin
- **授权**: CC0, CC-BY, CC-BY-SA
- **格式**: PNG
- **推荐**: 是
- **下载步骤**:
  1. 访问 https://opengameart.org/art-search?keys=goblin
  2. 筛选CC0授权的资源
  3. 选择哥布林精灵资源（普通、精英、Boss版本）
  4. 下载并解压到 `public/assets/images/enemies/` 目录
  5. 重命名文件为 `goblin.png`, `goblin_elite.png`, `goblin_boss.png`

#### 2. 怪物精灵包
- **来源**: Kenney.nl
- **URL**: https://kenney.nl/assets/platformer-pack
- **授权**: CC0 (Public Domain)
- **格式**: PNG, SVG
- **推荐**: 是
- **下载步骤**:
  1. 访问 https://kenney.nl/assets/platformer-pack
  2. 下载平台游戏包
  3. 解压文件，找到怪物精灵
  4. 将怪物精灵复制到 `public/assets/images/enemies/` 目录

### 背景图片

#### 1. 战斗场景背景
- **来源**: OpenGameArt.org
- **URL**: https://opengameart.org/art-search?keys=battle+background
- **授权**: CC0, CC-BY
- **格式**: PNG, JPG
- **推荐**: 是
- **下载步骤**:
  1. 访问 https://opengameart.org/art-search?keys=battle+background
  2. 筛选CC0授权的资源
  3. 选择5个不同风格的战斗场景背景
  4. 下载并重命名为 `battle_bg_chapter1.png` 到 `battle_bg_chapter5.png`
  5. 放置到 `public/assets/images/backgrounds/` 目录

#### 2. 奇幻背景包
- **来源**: Kenney.nl
- **URL**: https://kenney.nl/assets/nature-pack
- **授权**: CC0 (Public Domain)
- **格式**: PNG, SVG
- **推荐**: 是
- **下载步骤**:
  1. 访问 https://kenney.nl/assets/nature-pack
  2. 下载自然背景包
  3. 解压文件，找到适合的背景图片
  4. 将背景图片复制到 `public/assets/images/backgrounds/` 目录

### UI图标

#### 1. 游戏UI图标包
- **来源**: Game-Icons.net
- **URL**: https://game-icons.net/
- **授权**: CC BY 3.0
- **格式**: SVG, PNG
- **推荐**: 是
- **下载步骤**:
  1. 访问 https://game-icons.net/
  2. 搜索需要的图标（按钮、菜单、技能、物品等）
  3. 下载SVG或PNG格式
  4. 将图标放置到 `public/assets/images/ui/` 目录
  5. **注意**: 使用CC BY 3.0授权需要在游戏中注明来源

#### 2. UI按钮集合
- **来源**: Kenney.nl
- **URL**: https://kenney.nl/assets/ui-pack
- **授权**: CC0 (Public Domain)
- **格式**: PNG, SVG
- **推荐**: 是
- **下载步骤**:
  1. 访问 https://kenney.nl/assets/ui-pack
  2. 下载UI包
  3. 解压文件，找到按钮相关的图形
  4. 将按钮图形复制到 `public/assets/images/ui/` 目录

#### 3. RPG UI元素
- **来源**: OpenGameArt.org
- **URL**: https://opengameart.org/art-search?keys=ui
- **授权**: CC0, CC-BY
- **格式**: PNG
- **推荐**: 是
- **下载步骤**:
  1. 访问 https://opengameart.org/art-search?keys=ui
  2. 筛选CC0授权的资源
  3. 选择血条、经验条、技能图标等UI元素
  4. 下载并解压到 `public/assets/images/ui/` 目录

### 音效和BGM

#### 1. 骰子音效包
- **来源**: OpenGameArt.org
- **URL**: https://opengameart.org/art-search?keys=dice+sound
- **授权**: CC0, CC-BY
- **格式**: MP3, WAV, OGG
- **推荐**: 是
- **下载步骤**:
  1. 访问 https://opengameart.org/art-search?keys=dice+sound
  2. 筛选CC0授权的资源
  3. 选择骰子滚动、停止、碰撞等音效
  4. 下载并重命名为 `dice_roll.mp3`, `dice_stop.mp3`
  5. 放置到 `public/assets/audio/sfx/` 目录

#### 2. 战斗音效集合
- **来源**: OpenGameArt.org
- **URL**: https://opengameart.org/art-search?keys=battle+sound
- **授权**: CC0, CC-BY
- **格式**: MP3, WAV, OGG
- **推荐**: 是
- **下载步骤**:
  1. 访问 https://opengameart.org/art-search?keys=battle+sound
  2. 筛选CC0授权的资源
  3. 选择攻击、伤害、暴击、胜利、失败等音效
  4. 下载并重命名为对应的文件名
  5. 放置到 `public/assets/audio/sfx/` 目录

#### 3. RPG背景音乐
- **来源**: OpenGameArt.org
- **URL**: https://opengameart.org/art-search?keys=rpg+music
- **授权**: CC0, CC-BY
- **格式**: MP3, OGG
- **推荐**: 是
- **下载步骤**:
  1. 访问 https://opengameart.org/art-search?keys=rpg+music
  2. 筛选CC0授权的资源
  3. 选择适合的背景音乐（菜单、战斗、天赋、设置场景）
  4. 下载并重命名为对应的文件名
  5. 放置到 `public/assets/audio/bgm/` 目录

### 材质图标

#### 1. 金属材质图标
- **来源**: Game-Icons.net
- **URL**: https://game-icons.net/search?q=metal
- **授权**: CC BY 3.0
- **格式**: SVG, PNG
- **推荐**: 是
- **下载步骤**:
  1. 访问 https://game-icons.net/search?q=metal
  2. 下载铁、钢、铜、银、金等金属材质图标
  3. 重命名为 `iron.png`, `steel.png`, `copper.png`, `silver.png`, `gold.png`
  4. 放置到 `public/assets/images/materials/` 目录
  5. **注意**: 使用CC BY 3.0授权需要在游戏中注明来源

#### 2. 魔法材质图标
- **来源**: Game-Icons.net
- **URL**: https://game-icons.net/search?q=magic
- **授权**: CC BY 3.0
- **格式**: SVG, PNG
- **推荐**: 是
- **下载步骤**:
  1. 访问 https://game-icons.net/search?q=magic
  2. 下载各种魔法材质和元素图标
  3. 重命名为 `dark.png` 等对应的文件名
  4. 放置到 `public/assets/images/materials/` 目录
  5. **注意**: 使用CC BY 3.0授权需要在游戏中注明来源

## 资源集成步骤

### 1. 创建目录结构

```bash
public/
├── assets/
│   ├── images/
│   │   ├── dice/
│   │   │   ├── default/
│   │   │   └── animations/
│   │   ├── enemies/
│   │   ├── backgrounds/
│   │   ├── ui/
│   │   ├── materials/
│   │   └── vfx/
│   └── audio/
│       ├── bgm/
│       └── sfx/
```

### 2. 更新资源配置文件

下载资源后，需要更新 `src/config/assets.config.ts` 文件，确保资源路径正确。

### 3. 测试资源加载

运行游戏并测试所有资源是否正确加载：

```bash
npm run dev
```

### 4. 授权信息管理

对于使用CC BY 3.0授权的资源，需要在游戏中添加授权声明：

- 在游戏的"关于"或"设置"页面添加授权信息
- 在游戏的README或文档中注明使用的资源来源

## 授权说明

### CC0 (Public Domain)
- 完全免费使用
- 无需注明来源
- 可以商业使用
- 可以修改和分发

### CC BY 3.0
- 免费使用
- 必须注明来源
- 可以商业使用
- 可以修改和分发

### Mixed (Various)
- 需要查看每个资源的具体授权信息
- 部分资源可能需要注明来源
- 部分资源可能有使用限制

## 推荐下载优先级

### 高优先级（必须下载）
1. 骰子图形 - Kenney.nl UI包
2. 敌人精灵 - OpenGameArt.org哥布林
3. 背景图片 - OpenGameArt.org战斗场景
4. UI按钮 - Kenney.nl UI包
5. 战斗音效 - OpenGameArt.org

### 中优先级（推荐下载）
1. 骰子动画效果
2. 怪物精灵包
3. RPG背景音乐
4. 材质图标

### 低优先级（可选下载）
1. 更多敌人精灵
2. 更多背景图片
3. 更多UI图标

## 常见问题

### Q1: 如何筛选CC0授权的资源？
A: 在OpenGameArt.org上，可以使用搜索过滤器选择"License: CC0"来只显示CC0授权的资源。

### Q2: SVG和PNG格式有什么区别？
A: SVG是矢量格式，可以无限缩放而不失真，适合需要多种尺寸的场景。PNG是位图格式，适合固定尺寸的场景。

### Q3: 如何修改资源的大小和颜色？
A: 对于SVG格式，可以使用矢量编辑软件（如Inkscape）修改。对于PNG格式，可以使用图像编辑软件（如GIMP、Photoshop）修改。

### Q4: 下载的资源文件名不符合要求怎么办？
A: 可以重命名文件以符合项目的命名规范。确保更新资源配置文件中的路径。

### Q5: 如何确保资源授权合规？
A: 始终查看每个资源的授权信息，优先选择CC0授权的资源。对于需要注明来源的资源，确保在游戏中添加授权声明。

## 总结

通过本指南，您可以：
1. 从5个知名开源美术资源库下载适合骰子战斗游戏的资源
2. 按照分类下载骰子图形、敌人精灵、背景图片、UI图标、音效和BGM、材质图标
3. 正确集成资源到项目中
4. 遵守资源授权要求

所有推荐资源都是免费或开源的，可以安全地用于商业项目。建议优先选择CC0授权的资源，以简化授权管理。

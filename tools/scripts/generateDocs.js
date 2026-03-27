const fs = require('fs')
const path = require('path')
const marked = require('marked')

class DocGenerator {
  constructor() {
    this.configDir = path.join(__dirname, '../../assets/config')
    this.outputDir = path.join(__dirname, '../../docs/generated')
    this.ensureOutputDir()
  }

  ensureOutputDir() {
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true })
    }
  }

  async generateAll() {
    console.log('开始生成文档...')
    
    try {
      const config = this.loadGameConfig()
      if (!config) {
        console.log('未找到游戏配置，请先运行配置转换')
        return
      }

      await this.generateGameDesignDoc(config)
      await this.generateHeroDoc(config)
      await this.generateItemDoc(config)
      await this.generateAPIDoc()
      await this.generateReadme(config)
      
      console.log('文档生成完成！')
    } catch (error) {
      console.error('文档生成失败:', error)
    }
  }

  loadGameConfig() {
    const configPath = path.join(this.configDir, 'gameConfig.json')
    if (!fs.existsSync(configPath)) {
      return null
    }
    return JSON.parse(fs.readFileSync(configPath, 'utf-8'))
  }

  async generateGameDesignDoc(config) {
    const content = `
# 游戏设计文档

## 游戏概述

**游戏名称**: 英雄摇一摇  
**游戏类型**: H5 休闲游戏  
**目标平台**: 移动端/PC 浏览器  

## 游戏玩法

### 核心玩法
- 玩家通过摇动设备（或鼠标快速移动）来触发游戏事件
- 收集和培养不同类型的英雄
- 使用道具增强英雄能力
- 完成关卡挑战获得奖励

### 操作方式
- **移动端**: 摇动手机触发技能
- **PC端**: 快速移动鼠标模拟摇动效果

## 游戏系统

### 英雄系统
游戏包含多种类型的英雄，每种英雄都有独特的属性和技能。

#### 英雄类型
- **近战型**: 高血量、高防御，适合前排
- **远程型**: 高攻击、低防御，适合后排输出

### 道具系统
玩家可以使用各种道具来增强英雄能力或恢复状态。

### 成长系统
- **等级系统**: 玩家通过游戏获得经验值提升等级
- **英雄收集**: 解锁和收集不同的英雄
- **道具收集**: 收集和使用各种道具

## 游戏数值

### 经验值计算
\`\`\`
所需经验 = 100 × 1.5^(等级-1)
\`\`\`

### 游戏设置
${this.generateGameSettingsTable(config)}

## 技术实现

### 技术栈
- **游戏引擎**: Phaser 3
- **构建工具**: Vite
- **配置管理**: Excel → JSON
- **UI设计**: 可视化编辑器

### 核心模块
- 配置管理系统
- 资源管理系统
- UI管理系统
- 数据持久化系统
- 事件管理系统
- 摇一摇检测系统

## 开发计划

### 第一阶段
- [x] 基础框架搭建
- [x] 配置表系统
- [x] 资源管理系统
- [x] UI编辑器

### 第二阶段
- [ ] 游戏核心玩法实现
- [ ] 英雄系统
- [ ] 道具系统
- [ ] 关卡系统

### 第三阶段
- [ ] 音效和特效
- [ ] 性能优化
- [ ] 测试和修复
- [ ] 发布准备

---

*文档生成时间: ${new Date().toLocaleString('zh-CN')}*
`

    this.saveDoc('游戏设计文档.md', content)
  }

  generateGameSettingsTable(config) {
    const settings = config.tables?.gameSettings || []
    if (settings.length === 0) return '暂无配置'

    let table = '| 配置项 | 值 | 说明 |\n'
    table += '|--------|-----|------|\n'
    
    settings.forEach(setting => {
      table += `| ${setting.key} | ${setting.value} | ${setting.description || ''} |\n`
    })
    
    return table
  }

  async generateHeroDoc(config) {
    const heroes = config.tables?.heroes || []
    if (heroes.length === 0) {
      console.log('没有英雄数据，跳过英雄文档生成')
      return
    }

    let content = `# 英雄图鉴

## 英雄列表

`

    heroes.forEach(hero => {
      content += `
### ${hero.name}

**ID**: ${hero.id}  
**类型**: ${hero.type}  
**生命值**: ${hero.hp}  
**攻击力**: ${hero.attack}  
**防御力**: ${hero.defense}

#### 属性分析
- **生存能力**: ${this.calculateSurvival(hero.hp, hero.defense)}
- **输出能力**: ${this.calculateDamage(hero.attack)}
- **综合评分**: ${this.calculateOverallScore(hero)}

`
    })

    this.saveDoc('英雄图鉴.md', content)
  }

  calculateSurvival(hp, defense) {
    const score = (hp * 0.6 + defense * 2) / 100
    return score.toFixed(1)
  }

  calculateDamage(attack) {
    const score = attack / 10
    return score.toFixed(1)
  }

  calculateOverallScore(hero) {
    const survival = this.calculateSurvival(hero.hp, hero.defense)
    const damage = this.calculateDamage(hero.attack)
    return ((parseFloat(survival) + parseFloat(damage)) / 2).toFixed(1)
  }

  async generateItemDoc(config) {
    const items = config.tables?.items || []
    if (items.length === 0) {
      console.log('没有道具数据，跳过道具文档生成')
      return
    }

    let content = `# 道具图鉴

## 道具列表

`

    const itemTypes = {}
    items.forEach(item => {
      if (!itemTypes[item.type]) {
        itemTypes[item.type] = []
      }
      itemTypes[item.type].push(item)
    })

    for (const [type, typeItems] of Object.entries(itemTypes)) {
      content += `## ${this.translateItemType(type)}\n\n`
      
      typeItems.forEach(item => {
        content += `
### ${item.name}

**ID**: ${item.id}  
**类型**: ${this.translateItemType(item.type)}  
**效果**: ${this.translateEffect(item.effect)}  
**数值**: ${item.value}${item.duration ? ` (持续${item.duration}秒)` : ''}

`
      })
    }

    this.saveDoc('道具图鉴.md', content)
  }

  translateItemType(type) {
    const translations = {
      'consumable': '消耗品',
      'equipment': '装备',
      'material': '材料'
    }
    return translations[type] || type
  }

  translateEffect(effect) {
    const translations = {
      'heal': '恢复生命',
      'buff_attack': '攻击力提升',
      'buff_defense': '防御力提升',
      'exp': '获得经验'
    }
    return translations[effect] || effect
  }

  async generateAPIDoc() {
    const content = `# API 文档

## 配置管理器 (ConfigManager)

### 方法

#### setConfig(config)
设置游戏配置

#### getConfig()
获取游戏配置

#### getTable(tableName)
获取指定表格数据

#### getAsset(key)
获取资源信息

---

## 资源管理器 (AssetManager)

### 方法

#### loadImage(key, path)
加载图片资源

#### loadSpriteSheet(key, path, frameWidth, frameHeight)
加载精灵图资源

#### loadAudio(key, path)
加载音频资源

---

## UI管理器 (UIManager)

### 方法

#### createButton(config)
创建按钮

参数:
- x, y: 位置
- width, height: 尺寸
- text: 按钮文字
- onClick: 点击回调
- style: 样式配置

#### createPanel(config)
创建面板

#### createText(config)
创建文本

#### createProgressBar(config)
创建进度条

---

## 数据管理器 (DataManager)

### 方法

#### save()
保存游戏数据

#### load()
加载游戏数据

#### addExp(amount)
增加经验值

#### addCoins(amount)
增加金币

#### addHero(heroId)
添加英雄

#### addItem(itemId, count)
添加道具

#### useItem(itemId)
使用道具

---

## 事件管理器 (EventManager)

### 方法

#### on(event, callback)
监听事件

#### off(event, callback)
取消监听

#### emit(event, data)
触发事件

#### once(event, callback)
一次性监听

---

## 摇一摇检测器 (ShakeDetector)

### 方法

#### constructor(scene, config)
构造函数

配置选项:
- threshold: 触发阈值 (默认: 15)
- onShake: 摇动回调
- onShakeStart: 开始摇动回调
- onShakeEnd: 结束摇动回调

#### setThreshold(threshold)
设置触发阈值

---

## 工具类 (Utils)

### 静态方法

#### random(min, max)
生成随机数

#### randomInt(min, max)
生成随机整数

#### randomChoice(array)
从数组中随机选择

#### clamp(value, min, max)
数值限制

#### lerp(start, end, t)
线性插值

#### distance(x1, y1, x2, y2)
计算两点距离

#### formatNumber(num)
格式化数字

#### formatTime(seconds)
格式化时间

#### debounce(func, wait)
防抖函数

#### throttle(func, limit)
节流函数

`

    this.saveDoc('API文档.md', content)
  }

  async generateReadme(config) {
    const content = `# 英雄摇一摇 - H5小游戏开发框架

一个专业的H5小游戏开发框架，支持配置表管理、美术资源优化、UI可视化设计等功能。

## 快速开始

### 安装依赖

\`\`\`bash
npm install
\`\`\`

### 启动开发服务器

\`\`\`bash
npm run dev
\`\`\`

### 构建生产版本

\`\`\`bash
npm run build
\`\`\`

## 功能特性

### 1. 配置表系统
- 使用Excel编辑游戏配置
- 自动转换为JSON格式
- 支持多种数据类型

使用方法:
\`\`\`bash
npm run config:convert
\`\`\`

配置文件位置: \`configs/\`

### 2. 美术资源管理
- 自动优化图片资源
- 生成精灵图
- 支持多种格式

使用方法:
\`\`\`bash
npm run assets:optimize
\`\`\`

资源文件位置: \`assets/source/\`

### 3. UI编辑器
- 可视化UI设计
- 实时预览
- 导出配置

使用方法:
\`\`\`bash
npm run ui:editor
\`\`\`

然后在浏览器打开: http://localhost:8080

### 4. 文档生成
- 自动生成游戏文档
- API文档
- 配置说明

使用方法:
\`\`\`bash
npm run docs:generate
\`\`\`

文档输出位置: \`docs/generated/\`

## 项目结构

\`\`\`
YaoyaoHero/
├── src/                    # 源代码
│   ├── scenes/            # 游戏场景
│   ├── managers/          # 管理器
│   └── utils/             # 工具类
├── assets/                # 游戏资源
│   ├── config/           # 配置文件
│   ├── images/           # 图片资源
│   └── audio/            # 音频资源
├── configs/              # Excel配置表
├── tools/                # 开发工具
│   └── scripts/         # 工具脚本
└── docs/                 # 文档
\`\`\`

## 开发指南

### 添加新场景

1. 在 \`src/scenes/\` 创建新的场景文件
2. 继承 \`Phaser.Scene\`
3. 在 \`src/main.js\` 中注册场景

### 添加配置表

1. 在 \`configs/\` 创建Excel文件
2. 第一行为字段名
3. 运行 \`npm run config:convert\`

### 添加美术资源

1. 将资源放入 \`assets/source/\` 对应目录
2. 运行 \`npm run assets:optimize\`

### 设计UI

1. 运行 \`npm run ui:editor\`
2. 在浏览器中设计UI
3. 导出配置

## 游戏配置

### 英雄配置示例

| id | name | type | hp | attack | defense | icon |
|----|------|------|-----|--------|---------|------|
| 1 | 战士 | 近战 | 100 | 20 | 15 | warrior.png |

### 道具配置示例

| id | name | type | effect | value | icon |
|----|------|------|--------|-------|------|
| 1 | 生命药水 | consumable | heal | 30 | potion_hp.png |

## 技术栈

- **游戏引擎**: Phaser 3.70.0
- **构建工具**: Vite 5.0.0
- **配置处理**: xlsx
- **图片处理**: sharp
- **文档生成**: marked

## 浏览器支持

- Chrome (推荐)
- Firefox
- Safari
- Edge

## 许可证

MIT

## 联系方式

如有问题或建议，请联系开发团队。

---

*最后更新: ${new Date().toLocaleString('zh-CN')}*
`

    this.saveDoc('README.md', content)
  }

  saveDoc(filename, content) {
    const outputPath = path.join(this.outputDir, filename)
    fs.writeFileSync(outputPath, content, 'utf-8')
    console.log(`✓ 生成文档: ${filename}`)
  }
}

const generator = new DocGenerator()
generator.generateAll().catch(console.error)
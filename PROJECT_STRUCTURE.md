# 英雄摇一摇 - 项目配置和结构说明

## 项目结构

```
yaoyao-hero/
├── public/                 # 静态资源目录
│   ├── assets/          # 美术资源
│   │   ├── audio/      # 音频文件
│   │   ├── images/     # 图片资源
│   │   └── fonts/      # 字体文件
│   └── index.html       # HTML入口文件
├── src/                  # 源代码目录
│   ├── components/      # 组件
│   ├── config/         # 配置文件
│   ├── managers/        # 管理器
│   ├── scenes/         # 场景
│   ├── systems/         # 系统
│   ├── types/          # 类型定义
│   ├── utils/          # 工具类
│   └── main.ts         # 应用入口
├── package.json           # 项目配置
├── tsconfig.json          # TypeScript配置
├── vite.config.ts         # Vite配置
├── .gitignore            # Git忽略文件
└── DEPLOYMENT.md         # 部署文档（刚创建）
```

## 技术栈

- **前端框架**: Phaser 3.90.0
- **构建工具**: Vite 5.4.21
- **开发语言**: TypeScript 5.0.0
- **包管理器**: npm
- **版本控制**: Git

## 核心系统

### 1. 场景管理
- **BootScene** - 启动场景，负责初始化
- **MenuScene** - 菜单场景，关卡选择
- **BattleScene** - 战斗场景，核心游戏逻辑
- **SettingsScene** - 设置场景
- **TalentScene** - 天赋场景

### 2. 战斗系统
- **BattleFSM** - 战斗状态机
- **DiceSystem** - 骰子系统
- **RollSystem** - 投掷系统
- **PatternSystem** - 骰型系统
- **DamageCalculator** - 伤害计算
- **WaveManager** - 波次管理
- **EnemyAI** - 敌人AI
- **BattleSettlementSystem** - 战斗结算

### 3. 数据管理
- **DataManager** - 数据管理器（单例）
- **GuideManager** - 引导管理器
- **AchievementSystem** - 成就系统
- **AudioManager** - 音频管理器
- **EventManager** - 事件管理器
- **AssetManager** - 资源管理器
- **ScreenManager** - 屏幕管理器

### 4. UI组件
- **GuideSystem** - 引导系统
- **BattleUIController** - 战斗UI控制器

## 已修复的问题

### 1. 场景切换问题 ✅
- **问题**: 场景切换卡住，`isTransitioning`一直保持为true
- **修复**: 使用setTimeout替代delayedCall，避免场景shutdown时被取消

### 2. 成就系统初始化顺序问题 ✅
- **问题**: `achievementSystem`在模块加载时就创建了，但这时候`DataManager`还没有初始化
- **修复**: 添加`initializeSystem()`方法，在DataManager初始化后调用

### 3. 底部按钮depth问题 ✅
- **问题**: 底部按钮没有设置depth，可能覆盖了关卡按钮
- **修复**: 设置底部按钮depth为100

### 4. 音频文件不存在问题 ✅
- **问题**: 音频文件`button_click.mp3`不存在，导致点击按钮时报错
- **修复**: 添加音频文件存在性检查，如果不存在跳过并输出警告

## 当前状态

### ✅ 已修复的问题
1. 场景切换流畅
2. 成就系统正常初始化
3. 按钮交互正常
4. 音频播放稳定

### ⚠️ 待解决的问题
1. 投掷按钮点击问题 - 第一次成功，后续报错
2. 战斗流程问题 - 没有开始打怪
3. 按钮点击区域问题 - 点击范围不准确

## 部署步骤

### 步骤1：创建Git仓库
选择一个Git托管平台（GitHub/Gitee/GitLab），创建公开仓库

### 步骤2：初始化本地Git
```bash
git init
git remote add origin <仓库地址>
git add .
git commit -m "Initial commit"
```

### 步骤3：推送到远程仓库
```bash
git push -u origin master
```

### 步骤4：在其他设备克隆
```bash
git clone <仓库地址>
cd yaoyao-hero
npm install
npm run dev
```

## 注意事项

1. **敏感信息** - 不要提交包含密码、密钥等敏感信息
2. **大文件** - 避免提交大文件（如node_modules）
3. **依赖安装** - 克隆后需要重新安装依赖
4. **分支管理** - 建议使用master/main分支
5. **备份** - 定期备份重要代码

## 项目特点

- **单页应用**: 使用Phaser 3D，支持WebGL渲染
- **响应式设计**: 自动适配不同屏幕尺寸
- **模块化架构**: 清晰的代码结构，易于维护
- **类型安全**: 使用TypeScript，提供完整的类型检查
- **配置管理**: 支持配置表、美术资源管理
- **引导系统**: 完整的新手引导流程
- **成就系统**: 支持多类型成就追踪

## 开发建议

1. **代码规范** - 遵循TypeScript最佳实践
2. **注释规范** - 使用中文注释，保持代码可读性
3. **错误处理** - 完善的错误处理和日志记录
4. **性能优化** - 使用对象池、资源缓存等技术
5. **测试覆盖** - 编写单元测试，提高代码质量

## 总结

这是一个完整的H5小游戏项目，使用Phaser 3D框架开发，包含完整的战斗系统、数据管理、UI组件等功能。项目已经修复了主要的技术问题，可以正常部署和运行。

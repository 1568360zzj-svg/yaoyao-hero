# 英雄摇一摇 - Phaser 3 + TypeScript + Vite 项目

## 项目概述

这是一个基于 Phaser 3.70.0 + TypeScript 5.0+ + Vite 5.0+ 的 H5 小游戏开发项目。

## 技术栈

- **游戏引擎**: Phaser 3.70.0
- **开发语言**: TypeScript 5.0+
- **构建工具**: Vite 5.0+
- **代码规范**: ESLint + Prettier
- **目标浏览器**: Chrome 90+、Safari 14+、微信内置浏览器

## 项目结构

```
YaoyaoHero/
├── src/
│   ├── config/          # 配置文件
│   │   ├── game.config.ts      # 游戏配置
│   │   └── screen.config.ts    # 屏幕适配配置
│   ├── scenes/          # 游戏场景
│   │   ├── BaseScene.ts        # 基础场景类
│   │   ├── BootScene.ts        # 启动场景
│   │   └── MenuScene.ts        # 菜单场景
│   ├── managers/        # 管理器（待实现）
│   ├── components/      # 组件（待实现）
│   ├── systems/         # 系统（待实现）
│   ├── utils/           # 工具函数（待实现）
│   ├── assets/          # 资源文件
│   │   ├── images/      # 图片资源
│   │   ├── audio/       # 音频资源
│   │   └── fonts/       # 字体资源
│   ├── types/           # 类型定义
│   │   └── global.d.ts  # 全局类型定义
│   └── main.ts          # 游戏入口文件
├── .eslintrc.json       # ESLint 配置
├── .prettierrc          # Prettier 配置
├── tsconfig.json        # TypeScript 配置
├── vite.config.ts       # Vite 配置
├── index.html           # HTML 入口文件
└── package.json         # 项目依赖配置
```

## 屏幕适配

- **设计稿尺寸**: 750x1334（竖屏）
- **适配模式**: 按宽度等比缩放
- **横屏处理**: 显示"请旋转设备"提示

## 安装依赖

由于 npm install 遇到权限问题，请手动执行以下命令：

```bash
# 在项目根目录执行
npm install
```

如果遇到权限问题，可以尝试：

```bash
# Windows PowerShell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
npm install
```

## 开发命令

```bash
# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览生产版本
npm run preview
```

## 开发服务器

- **端口**: 3000
- **自动打开**: 是
- **热更新**: 是

## 代码规范

项目已配置 ESLint 和 Prettier，建议在开发时启用：

- ESLint: 检查代码质量和潜在问题
- Prettier: 统一代码格式

## TypeScript 配置

- **严格模式**: 启用
- **路径别名**: 支持 @、@scenes、@managers 等别名
- **目标版本**: ES2020
- **模块系统**: ESNext

## 构建配置

- **输出目录**: dist
- **资源目录**: assets
- **Source Map**: 启用
- **代码压缩**: Terser
- **Phaser 单独打包**: 是

## 浏览器兼容性

- Chrome 90+
- Safari 14+
- 微信内置浏览器

## 性能优化

- Phaser 库单独打包
- 代码压缩和混淆
- Source Map 支持
- 开发环境类型检查

## 下一步

项目基础框架已搭建完成，接下来可以：

1. 实现场景管理系统（Task 1.2）
2. 实现屏幕适配系统（Task 1.3）
3. 实现资源管理系统（Task 1.4）
4. 实现音频管理系统（Task 1.5）
5. 实现数据持久化系统（Task 1.6）
6. 实现事件管理系统（Task 1.7）

## 注意事项

1. 确保 Node.js 版本 >= 18.0.0
2. 确保网络连接正常（需要下载依赖包）
3. 首次运行可能需要较长时间下载依赖
4. 开发时建议使用 Chrome 浏览器进行调试

## 版本信息

- **项目版本**: 1.0.0
- **Phaser 版本**: 3.70.0
- **TypeScript 版本**: 5.0+
- **Vite 版本**: 5.0+

## 许可证

MIT License

# 快速启动指南

## 前置要求

- Node.js >= 18.0.0
- npm >= 9.0.0

## 安装依赖

```bash
# 如果遇到权限问题，先执行：
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force

# 然后安装依赖：
npm install
```

## 启动项目

```bash
# 启动开发服务器
npm run dev
```

项目将在 http://localhost:3000 自动打开。

## 开发工具

### VS Code 推荐插件

- ESLint
- Prettier
- TypeScript Vue Plugin (Volar)
- Vite

### 代码格式化

```bash
# 格式化所有文件
npx prettier --write "src/**/*.{ts,tsx,js,jsx,json,css,md}"

# 检查代码格式
npx prettier --check "src/**/*.{ts,tsx,js,jsx,json,css,md}"
```

### 代码检查

```bash
# 运行 ESLint
npx eslint "src/**/*.{ts,tsx}"

# 自动修复 ESLint 问题
npx eslint "src/**/*.{ts,tsx}" --fix
```

## 项目结构

```
src/
├── config/          # 配置文件
│   ├── game.config.ts      # 游戏配置
│   └── screen.config.ts    # 屏幕适配配置
├── scenes/          # 游戏场景
│   ├── BaseScene.ts        # 基础场景类
│   ├── BootScene.ts        # 启动场景
│   └── MenuScene.ts        # 菜单场景
├── managers/        # 管理器（待实现）
├── components/      # 组件（待实现）
├── systems/         # 系统（待实现）
├── utils/           # 工具函数（待实现）
├── assets/          # 资源文件
│   ├── images/      # 图片资源
│   ├── audio/       # 音频资源
│   └── fonts/       # 字体资源
├── types/           # 类型定义
│   └── global.d.ts  # 全局类型定义
└── main.ts          # 游戏入口文件
```

## 常用命令

```bash
# 开发
npm run dev

# 构建
npm run build

# 预览
npm run preview

# 类型检查
npx tsc --noEmit

# 代码检查
npx eslint "src/**/*.{ts,tsx}"

# 代码格式化
npx prettier --write "src/**/*.{ts,tsx}"
```

## 开发注意事项

1. **路径别名**: 使用 @、@scenes 等别名代替相对路径
2. **类型安全**: 所有文件都使用 TypeScript，确保类型正确
3. **代码规范**: 遵循 ESLint 和 Prettier 规则
4. **提交前**: 运行 `npm run build` 确保构建成功

## 调试技巧

### 浏览器控制台

```javascript
// 访问游戏实例
window.game

// 访问当前场景
window.game.scene.getScene('BootScene')

// 查看游戏配置
window.game.config
```

### Phaser 调试

在开发模式下，Phaser 会自动启用调试功能。

## 性能优化

### 开发模式

- 热更新已启用
- Source Map 已启用
- 类型检查已集成

### 生产构建

- 代码已压缩
- Phaser 单独打包
- Source Map 已生成

## 常见问题

### 依赖安装失败

```bash
# 清除缓存
npm cache clean --force

# 删除 node_modules
rm -rf node_modules

# 重新安装
npm install
```

### 端口被占用

修改 [vite.config.ts](file:///d:\英雄摇一摇\YaoyaoHero\vite.config.ts) 中的端口号：

```typescript
server: {
  port: 3001, // 修改为其他端口
}
```

### 类型错误

```bash
# 重新生成类型
npx tsc --noEmit
```

## 下一步

项目基础框架已搭建完成，可以开始实现游戏功能：

1. Task 1.2: 实现场景管理系统
2. Task 1.3: 实现屏幕适配系统
3. Task 1.4: 实现资源管理系统
4. Task 1.5: 实现音频管理系统
5. Task 1.6: 实现数据持久化系统
6. Task 1.7: 实现事件管理系统

## 技术支持

- Phaser 文档: https://photonstorm.github.io/phaser3-docs/
- TypeScript 文档: https://www.typescriptlang.org/docs/
- Vite 文档: https://vitejs.dev/

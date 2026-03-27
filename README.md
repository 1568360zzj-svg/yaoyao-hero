# 英雄摇一摇 - H5小游戏开发框架

一个专业的H5小游戏开发框架，专为游戏策划设计，支持配置表管理、美术资源优化、UI可视化设计等功能。

## ✨ 核心特性

### 📊 配置表系统
- 使用Excel编辑游戏配置，无需编程
- 自动转换为JSON格式
- 支持多种数据类型（数字、文本、布尔值、数组）
- 自动生成配置文档

### 🎨 美术资源管理
- 自动优化图片资源
- 智能压缩和格式转换
- 自动生成精灵图
- 支持批量处理

### 🖥️ UI可视化编辑器
- 拖拽式UI设计
- 实时预览效果
- 支持多种UI组件
- 一键导出配置

### 📚 文档自动生成
- 游戏设计文档
- 英雄/道具图鉴
- API接口文档
- 配置说明文档

### 🎮 游戏核心框架
- 完整的场景管理系统
- 配置管理器
- 资源管理器
- UI管理器
- 数据持久化
- 事件系统
- 摇一摇检测

## 🚀 快速开始

### Windows用户
双击运行 `setup.bat` 即可自动完成所有初始化步骤。

### Mac/Linux用户
```bash
chmod +x setup.sh
./setup.sh
```

### 手动安装
```bash
# 1. 安装依赖
npm install

# 2. 转换配置表
npm run config:convert

# 3. 优化美术资源
npm run assets:optimize

# 4. 生成文档
npm run docs:generate

# 5. 启动开发服务器
npm run dev
```

访问 http://localhost:3000 查看游戏

## 📖 使用指南

### 1. 配置游戏数据

编辑 `configs/` 目录下的Excel文件：

- **heroes.xlsx** - 英雄配置
- **items.xlsx** - 道具配置
- **gameSettings.xlsx** - 游戏设置

编辑完成后运行：
```bash
npm run config:convert
```

### 2. 管理美术资源

将美术资源放入 `assets/source/` 对应目录，然后运行：
```bash
npm run assets:optimize
```

### 3. 设计UI界面

启动UI编辑器：
```bash
npm run ui:editor
```

在浏览器中打开 http://localhost:8080 进行UI设计

### 4. 生成文档

```bash
npm run docs:generate
```

文档会生成到 `docs/generated/` 目录

## 📂 项目结构

```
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
├── docs/                 # 文档
├── setup.bat            # Windows初始化脚本
└── setup.sh             # Mac/Linux初始化脚本
```

## 🎯 开发流程

### 作为游戏策划，你的工作流程：

1. **设计游戏规则**
   - 在Excel中配置英雄属性
   - 设置道具效果和数值
   - 调整游戏平衡性

2. **准备美术资源**
   - 收集或绘制美术素材
   - 按规范命名和分类
   - 放入对应目录

3. **设计UI界面**
   - 使用UI编辑器设计界面
   - 调整布局和样式
   - 导出配置

4. **测试和调整**
   - 运行游戏查看效果
   - 调整配置参数
   - 重新生成配置和文档

### 需要编程时的扩展：

- 创建新的游戏场景
- 实现特定的游戏逻辑
- 添加新的游戏功能
- 优化性能和体验

## 🛠️ 可用命令

```bash
npm run dev              # 启动开发服务器
npm run build            # 构建生产版本
npm run preview          # 预览构建结果

npm run config:convert   # 转换配置表
npm run assets:optimize  # 优化美术资源
npm run docs:generate    # 生成文档
npm run ui:editor        # 启动UI编辑器
```

## 📚 详细文档

- [使用指南](docs/使用指南.md) - 完整的项目使用说明
- [游戏设计文档](docs/generated/游戏设计文档.md) - 游戏设计说明
- [英雄图鉴](docs/generated/英雄图鉴.md) - 英雄详细信息
- [道具图鉴](docs/generated/道具图鉴.md) - 道具详细信息
- [API文档](docs/generated/API文档.md) - API接口说明

## 🎮 游戏特性

### 核心玩法
- 摇一摇触发技能
- 英雄收集和培养
- 道具使用系统
- 关卡挑战

### 技术特性
- 响应式设计，支持移动端和PC
- 本地数据持久化
- 事件驱动架构
- 模块化设计

## 🔧 技术栈

- **游戏引擎**: Phaser 3.70.0
- **构建工具**: Vite 5.0.0
- **配置处理**: xlsx
- **图片处理**: sharp
- **文档生成**: marked

## 💡 开发建议

1. **版本控制**: 使用Git管理代码和配置
2. **配置备份**: 定期备份Excel配置文件
3. **测试**: 在不同浏览器和设备上测试
4. **性能**: 注意资源大小和加载速度
5. **文档**: 及时更新文档和注释

## ❓ 常见问题

详见 [使用指南](docs/使用指南.md#常见问题)

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交问题和改进建议！

---

**开始你的H5游戏开发之旅吧！** 🎉

如有问题，请查看 [使用指南](docs/使用指南.md) 或联系开发团队。
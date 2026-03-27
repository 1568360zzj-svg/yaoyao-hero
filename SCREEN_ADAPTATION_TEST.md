# 屏幕适配系统测试指南

## 概述
本文档说明如何验证屏幕适配系统的功能是否正常工作。

## 功能清单

### 1. ScreenManager类（单例模式）✅
- [x] 管理屏幕尺寸和缩放
- [x] 计算适配比例（按宽度等比缩放）
- [x] 处理横竖屏切换
- [x] 提供全局访问方法

### 2. 设计稿尺寸定义 ✅
- [x] 设计稿宽度：750px
- [x] 设计稿高度：1334px
- [x] 目标：竖屏H5游戏

### 3. 屏幕适配逻辑 ✅
- [x] 计算当前屏幕宽度与设计稿宽度的比例
- [x] 按比例缩放游戏画布
- [x] 上下留黑边（如果屏幕比例不同）
- [x] 保持内容居中

### 4. 横屏检测和处理 ✅
- [x] 检测屏幕方向（横屏/竖屏）
- [x] 横屏时显示"请旋转设备"提示遮罩
- [x] 竖屏时隐藏提示遮罩

### 5. game.config.ts配置 ✅
- [x] 使用Phaser.ScaleManager.FIT模式
- [x] 配置自动居中
- [x] 配置最小/最大尺寸限制

### 6. 旋转提示UI ✅
- [x] 全屏半透明黑色遮罩
- [x] "请旋转设备"文字提示
- [x] 旋转图标（手机旋转动画）

### 7. main.ts初始化 ✅
- [x] 在游戏ready事件中初始化
- [x] 监听窗口resize事件
- [x] 动态更新屏幕适配

## 测试步骤

### 1. 启动游戏
```bash
npm run dev
```

### 2. 打开浏览器
访问 `http://localhost:5173`

### 3. 验证启动场景显示
启动场景应该显示以下信息：
- 游戏标题："英雄摇一摇"
- 版本号："v1.0.0"
- 屏幕尺寸信息（绿色文字）
- 测试边框（绿色边框）
- 中心点（红色圆点）

### 4. 测试不同屏幕尺寸

#### 4.1 桌面浏览器测试
- 调整浏览器窗口大小
- 观察屏幕适配信息是否正确更新
- 验证内容是否保持居中
- 验证缩放比例是否正确计算

#### 4.2 移动设备测试
- 使用Chrome DevTools的设备模拟器
- 测试以下设备：
  - iPhone SE (375x667)
  - iPhone 12 Pro (390x844)
  - iPhone 14 Pro Max (430x932)
  - iPad (768x1024)
  - Android设备 (360x640, 412x915)

#### 4.3 横竖屏切换测试
- 在桌面浏览器中：调整窗口宽度 > 高度
- 在移动设备中：旋转设备
- 验证横屏时是否显示"请旋转设备"提示
- 验证竖屏时提示是否消失
- 验证旋转动画是否正常播放

### 5. 验证缩放比例计算

#### 5.1 计算公式
```
scaleRatio = screenWidth / designWidth
```

#### 5.2 示例计算
- 设计稿：750x1334
- iPhone SE (375x667)：scaleRatio = 375/750 = 0.5
- iPhone 12 Pro (390x844)：scaleRatio = 390/750 = 0.52
- iPad (768x1024)：scaleRatio = 768/750 = 1.024

### 6. 验证黑边处理

当屏幕比例与设计稿比例不同时：
- 如果屏幕更窄：上下会出现黑边
- 如果屏幕更宽：上下会出现黑边
- 内容始终保持居中

### 7. 控制台日志检查

打开浏览器控制台，应该看到以下日志：
```
ScreenManager initialized
Design size: 750x1334
Current scale ratio: X.XX
Screen size: XXX x XXX
Orientation: portrait/landscape
Scale ratio: X.XX
Screen adaptation info: {...}
```

## API使用示例

### 获取屏幕信息
```typescript
import { screenManager } from '@managers/ScreenManager'

// 获取缩放比例
const scale = screenManager.getScaleRatio()

// 获取屏幕方向
const orientation = screenManager.getOrientation() // 'portrait' | 'landscape'

// 检查是否为竖屏
const isPortrait = screenManager.isPortrait()

// 获取设计稿尺寸
const designWidth = screenManager.getDesignWidth()
const designHeight = screenManager.getDesignHeight()

// 获取当前屏幕尺寸
const screenWidth = screenManager.getScreenWidth()
const screenHeight = screenManager.getScreenHeight()

// 坐标转换
const actualX = screenManager.scaleX(designX)
const actualY = screenManager.scaleY(designY)
const actualSize = screenManager.scaleSize(designSize)

// 获取中心点
const centerX = screenManager.getCenterX()
const centerY = screenManager.getCenterY()
```

## 常见问题

### Q1: 横屏提示不显示？
A: 检查以下内容：
1. 确认SCREEN_CONFIG.LANDSCAPE_WARNING.enabled为true
2. 确认当前屏幕宽度 > 高度
3. 检查控制台是否有错误信息

### Q2: 缩放比例不正确？
A: 检查以下内容：
1. 确认设计稿尺寸为750x1334
2. 确认SCALE_MODE为Phaser.Scale.FIT
3. 检查浏览器窗口大小是否正确获取

### Q3: 内容不居中？
A: 检查以下内容：
1. 确认autoCenter设置为Phaser.Scale.CENTER_BOTH
2. 确认游戏容器CSS设置正确
3. 检查Phaser配置中的scale设置

### Q4: resize事件不触发？
A: 检查以下内容：
1. 确认ScreenManager已正确初始化
2. 确认resize监听器已设置
3. 检查浏览器是否支持resize事件

## 性能优化建议

1. **避免频繁计算**：缓存scaleRatio等值，避免在每帧中重复计算
2. **使用CSS变换**：对于简单的缩放，优先使用CSS transform
3. **防抖处理**：resize事件添加防抖处理，避免频繁触发
4. **资源适配**：根据设备分辨率加载不同尺寸的资源

## 浏览器兼容性

- Chrome 90+
- Safari 14+
- Firefox 88+
- Edge 90+
- iOS Safari 12+
- Android Chrome 8+

## 总结

屏幕适配系统已完成所有功能实现，包括：
- ✅ ScreenManager单例类
- ✅ 设计稿尺寸定义（750x1334）
- ✅ 按宽度等比缩放逻辑
- ✅ 上下留黑边处理
- ✅ 横屏检测和提示
- ✅ game.config.ts配置
- ✅ 旋转提示UI
- ✅ main.ts初始化
- ✅ resize事件监听

系统已准备就绪，可以进行实际测试和验证。

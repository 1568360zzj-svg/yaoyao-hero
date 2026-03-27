# AudioManager 使用指南

## 概述

AudioManager 是一个单例模式的音频管理器，用于管理游戏中的背景音乐（BGM）和音效（SFX）。

## 初始化

AudioManager 在游戏启动时自动初始化（在 `main.ts` 中）：

```typescript
import { audioManager } from '@managers/AudioManager'

// 在游戏启动时自动初始化
game.events.once('ready', () => {
  audioManager.init(game)
})
```

## 基本使用

### 1. 播放 BGM

```typescript
import { audioManager } from '@managers/AudioManager'

// 播放选关界面BGM
audioManager.playBGM('MENU')

// 播放战斗界面BGM（带淡入效果）
audioManager.playBGM('BATTLE', true, 500)

// 播放天赋界面BGM
audioManager.playBGM('TALENT')
```

### 2. 停止 BGM

```typescript
// 停止当前BGM
audioManager.stopBGM()

// 暂停BGM
audioManager.pauseBGM()

// 恢复BGM
audioManager.resumeBGM()
```

### 3. BGM 淡入淡出

```typescript
// 淡出BGM（默认500ms）
audioManager.fadeOutBGM()

// 淡出BGM（自定义时间）
audioManager.fadeOutBGM(1000)

// 淡入BGM（默认500ms）
audioManager.fadeInBGM('MENU')

// 淡入BGM（自定义时间）
audioManager.fadeInBGM('BATTLE', 1000)
```

### 4. 播放 SFX

```typescript
// 播放骰子滚动音效
audioManager.playSFX('DICE_ROLL')

// 播放按钮点击音效
audioManager.playSFX('BUTTON_CLICK')

// 播放攻击音效
audioManager.playSFX('ATTACK')

// 播放音效并自定义音量
audioManager.playSFX('ATTACK', 0.5)
```

### 5. 停止 SFX

```typescript
// 停止指定类型的所有音效
audioManager.stopSFX('DICE_ROLL')

// 停止所有音效
audioManager.stopAllSFX()
```

### 6. 音量控制

```typescript
// 设置BGM音量（0-1）
audioManager.setBGMVolume(0.5)
audioManager.setBGMVolume(0.8)

// 设置SFX音量（0-1）
audioManager.setSFXVolume(0.7)
audioManager.setSFXVolume(1.0)

// 获取当前音量
const bgmVolume = audioManager.getBGMVolume()
const sfxVolume = audioManager.getSFXVolume()

// 重置为默认音量
audioManager.resetToDefaults()
```

## 场景集成示例

### MenuScene（选关场景）

```typescript
import BaseScene from './BaseScene'
import { audioManager } from '@managers/AudioManager'

export default class MenuScene extends BaseScene {
  create() {
    super.create()

    // 播放选关界面BGM
    audioManager.playBGM('MENU', true, 500)

    // 创建UI元素
    this.createUI()
  }

  private createUI() {
    // 创建按钮
    const button = this.createButton(x, y, '开始游戏', width, height, () => {
      // 播放按钮点击音效
      audioManager.playSFX('BUTTON_CLICK')
      // 跳转到战斗场景
      this.goToScene(SceneType.BATTLE)
    })
  }
}
```

### BattleScene（战斗场景）

```typescript
import BaseScene from './BaseScene'
import { audioManager } from '@managers/AudioManager'

export default class BattleScene extends BaseScene {
  create() {
    super.create()

    // 播放战斗BGM
    audioManager.playBGM('BATTLE', true, 500)
  }

  // 骰子投掷
  private rollDice() {
    audioManager.playSFX('DICE_ROLL')
  }

  // 骰子停止
  private stopDice() {
    audioManager.playSFX('DICE_STOP')
  }

  // 玩家攻击
  private playerAttack() {
    audioManager.playSFX('ATTACK')
  }

  // 敌人死亡
  private enemyDeath() {
    audioManager.playSFX('ENEMY_DEATH')
  }

  // 战斗胜利
  private battleVictory() {
    // 淡出战斗BGM
    audioManager.fadeOutBGM(1000)
    // 播放胜利BGM
    this.time.delayedCall(1000, () => {
      audioManager.playBGM('VICTORY', true, 500)
    })
  }
}
```

### SettingsScene（设置场景）

```typescript
import BaseScene from './BaseScene'
import { audioManager } from '@managers/AudioManager'

export default class SettingsScene extends BaseScene {
  create() {
    super.create()

    // 初始化AudioManager（如果尚未初始化）
    if (!audioManager['game']) {
      audioManager.init(this.game)
    }

    // 从AudioManager获取当前音量值
    const bgmVolume = audioManager.getBGMVolume()
    const sfxVolume = audioManager.getSFXVolume()

    // 创建音量滑块
    this.createVolumeSlider('BGM音量', bgmVolume, (value) => {
      audioManager.setBGMVolume(value)
    })

    this.createVolumeSlider('音效音量', sfxVolume, (value) => {
      audioManager.setSFXVolume(value)
      // 播放测试音效
      audioManager.playSFX('BUTTON_CLICK')
    })
  }
}
```

## BGM 配置

可用的 BGM 键名：

- `MENU` - 选关界面BGM
- `BATTLE` - 战斗界面BGM
- `TALENT` - 天赋界面BGM
- `SETTINGS` - 设置界面BGM
- `VICTORY` - 胜利结算BGM
- `DEFEAT` - 失败结算BGM

## SFX 配置

### 骰子音效
- `DICE_ROLL` - 骰子滚动
- `DICE_STOP` - 骰子停止
- `DICE_SELECT` - 骰子选中
- `DICE_LOCK` - 骰子锁定

### 骰型音效
- `PAIR` - 对子
- `TRIPLE` - 三条
- `STRAIGHT` - 顺子
- `BOMB` - 炸弹
- `FULL_HOUSE` - 满堂红

### 战斗音效
- `ATTACK` - 攻击
- `CRITICAL` - 暴击
- `DEFEND` - 防御
- `HIT` - 受击
- `HEAL` - 治疗
- `SHIELD` - 护盾
- `ENEMY_ATTACK` - 敌人攻击
- `ENEMY_DEATH` - 敌人死亡

### UI音效
- `BUTTON_CLICK` - 按钮点击
- `BUTTON_HOVER` - 按钮悬停
- `SLIDER_CHANGE` - 滑块改变
- `TOGGLE_ON` - 开关开启
- `TOGGLE_OFF` - 开关关闭
- `PANEL_OPEN` - 面板打开
- `PANEL_CLOSE` - 面板关闭

### 材质攻击音效
- `IRON_SLASH` - 铁质剑气
- `STEEL_CLEAVE` - 钢质巨剑
- `COPPER_QUAKE` - 铜质大锤
- `SILVER_BLADE` - 银质飞刃
- `SILVER_EXPLODE` - 银质爆炸
- `GOLD_HEAL` - 金质圣光
- `DARK_CHAIN` - 暗质诅咒

### 系统音效
- `LEVEL_UP` - 升级
- `UNLOCK` - 解锁
- `ERROR` - 错误
- `SUCCESS` - 成功
- `WARNING` - 警告

## 音量持久化

AudioManager 会自动将音量设置保存到 localStorage，下次启动游戏时会自动加载。

```typescript
// 音量设置存储在 localStorage 中的键名：'audioSettings'
// 数据格式：
{
  "bgmVolume": 0.5,
  "sfxVolume": 0.7
}
```

## 注意事项

1. **BGM 循环播放**：BGM 默认循环播放，SFX 默认不循环
2. **音量范围**：音量值必须在 0-1 之间，超出范围会被自动限制
3. **BGM 切换**：如果已经在播放相同的BGM，不会重复播放
4. **SFX 自动清理**：SFX 播放完成后会自动从内存中清理
5. **单例模式**：AudioManager 是单例模式，全局只有一个实例

## 最佳实践

1. **场景切换时切换BGM**：在不同场景中使用不同的BGM，增强游戏体验
2. **重要操作播放音效**：按钮点击、骰子投掷、攻击等重要操作都应该播放音效
3. **淡入淡出BGM**：场景切换时使用淡入淡出效果，避免音量突变
4. **音量测试**：在设置场景中调整音量时播放测试音效，让用户即时听到效果
5. **错误处理**：如果音频文件不存在，AudioManager 会在控制台输出错误信息

## 故障排除

### 音频不播放
1. 检查音频文件路径是否正确
2. 检查浏览器是否允许自动播放
3. 检查音量是否为0
4. 查看浏览器控制台是否有错误信息

### 音量设置不保存
1. 检查浏览器是否支持 localStorage
2. 检查是否在隐私模式下（某些浏览器会禁用 localStorage）
3. 查看浏览器控制台是否有错误信息

### BGM 不循环
1. 检查 BGM 文件是否完整
2. 检查 Phaser 音频配置是否正确
3. 查看浏览器控制台是否有错误信息

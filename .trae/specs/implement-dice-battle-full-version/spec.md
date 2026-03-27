# 骰子战斗H5游戏 - 完整版实现规范

## Why
实现一款完整的策略骰子战斗H5游戏，包含5章50关关卡、20个核心系统、47种敌人、28个技能，提供深度的Roguelike构筑体验和长期可玩性。

## What Changes
- **新增**：完整游戏框架（Phaser 3 + TypeScript）
- **新增**：5章50关关卡系统（含环境效果）
- **新增**：6种骰子材质流派系统
- **新增**：12种附魔系统
- **新增**：Roguelike局内升级系统
- **新增**：3条天赋树系统（27个天赋节点）
- **新增**：暴击与护盾系统
- **新增**：金币与经济系统
- **新增**：47种敌人（含5个Boss）
- **新增**：28个敌人技能
- **新增**：骰子数量解锁（2~5颗）
- **新增**：骰子锁定功能
- **新增**：伪随机保护机制
- **新增**：决策计时器与动画加速
- **新增**：战斗日志系统
- **新增**：多语言支持（中/英/日）
- **新增**：商业化系统（IAA + IAP）
- **新增**：新手引导系统
- **新增**：完整UI系统（选关、战斗、天赋、设置等）
- **新增**：完整音效与背景音乐系统
- **新增**：258张美术资源集成

## Impact
- **影响范围**：整个项目从零开始构建
- **技术栈**：Phaser 3.60+ + TypeScript 5.0+ + Vite
- **目标平台**：H5（Chrome/Safari/微信内置浏览器）
- **性能目标**：60fps，首屏加载<2秒，总包体<5MB

## ADDED Requirements

### Requirement: 游戏核心框架
系统 SHALL 提供完整的Phaser 3游戏框架，包括：
- 场景管理系统（启动、选关、战斗、天赋、设置等场景）
- 屏幕适配系统（750x1334竖屏，按宽度等比缩放）
- 资源管理系统（预加载、缓存、释放）
- 音频管理系统（BGM/SFX独立音量控制）
- 数据持久化系统（localStorage读写）
- 事件管理系统（全局事件总线）

#### Scenario: 游戏启动流程
- **WHEN** 玩家打开游戏
- **THEN** 显示启动画面（Logo + 加载条）
- **THEN** 加载必要资源
- **THEN** 检查localStorage中的游戏进度
- **THEN** 自动跳转到选关主界面

### Requirement: 选关主界面系统
系统 SHALL 提供6个章节的关卡选择界面，包括：
- 5章x10关=50个关卡按钮（2行x5列网格布局）
- 关卡解锁状态显示（已通关/已解锁未通关/未锁定）
- 关卡类型标识（普通/精英/Boss）
- 玩法说明弹窗
- 天赋树入口
- 设置入口

#### Scenario: 关卡选择
- **WHEN** 玩家点击已解锁关卡
- **THEN** 加载对应关卡配置
- **THEN** 切换到战斗场景
- **WHEN** 玩家点击未解锁关卡
- **THEN** 播放锁定动画
- **THEN** 显示锁定提示

### Requirement: 战斗核心系统
系统 SHALL 提供完整的回合制战斗系统，包括：
- 战斗状态机（12个状态）
- 3~5颗骰子系统（可动态调整数量）
- 骰子投掷与重掷机制
- 11种骰型判定（支持2~5颗骰子）
- 伤害计算系统（含材质、附魔、天赋加成）
- 多波次敌人系统
- 敌人AI系统（普通/精英/Boss）
- 胜利/失败判定与结算

#### Scenario: 回合流程
- **WHEN** 回合开始
- **THEN** 自动投掷所有骰子
- **THEN** 判定当前骰型
- **THEN** 显示智能提示
- **THEN** 玩家可选择重掷或攻击
- **WHEN** 玩家点击攻击
- **THEN** 计算最终伤害
- **THEN** 播放攻击动画与特效
- **THEN** 对敌人造成伤害
- **THEN** 敌人反击
- **THEN** 判定胜负或进入下一回合

### Requirement: 骰子材质流派系统
系统 SHALL 提供6种骰子材质，每种材质有独特的攻击模式：
- **铁质·剑气**：每次重掷后触发额外伤害
- **钢质·巨剑**：达成骰型时伤害+50%
- **铜质·大锤**：攻击时对全体敌人造成AOE伤害
- **银质·飞刃**：叠加标记，满3层引爆造成爆发伤害
- **金质·圣光**：攻击时回复玩家HP
- **暗质·诅咒**：攻击时降低敌人DEF

#### Scenario: 材质效果触发
- **WHEN** 玩家使用铁质骰子重掷
- **THEN** 触发剑气效果，对目标造成额外伤害
- **WHEN** 玩家使用钢质骰子达成骰型攻击
- **THEN** 最终伤害x1.5
- **WHEN** 玩家使用铜质骰子攻击
- **THEN** 对所有非目标敌人造成AOE伤害

### Requirement: 附魔系统
系统 SHALL 提供12种附魔，每颗骰子最多2个槽位：
- **普通附魔**（4种）：阶梯·上/下、锁定锚、守护
- **稀有附魔**（4种）：磁铁、镜像、连击印记、回响
- **史诗附魔**（3种）：暴击骰、贪婪、献祭
- **传说附魔**（1种）：复制

#### Scenario: 附魔触发
- **WHEN** 玩家重掷带有"磁铁"附魔的骰子
- **THEN** 结果只会是1或6
- **WHEN** 玩家重掷带有"镜像"附魔的骰子（首次）
- **THEN** 其他所有骰子同步变为该骰子点数
- **WHEN** 玩家攻击时带有"暴击骰"附魔
- **THEN** 该骰子点数x1.5（向上取整）

### Requirement: Roguelike局内升级系统
系统 SHALL 提供局内升级系统，击杀敌人获得经验：
- 经验值系统（击杀普通10/精英30/Boss100）
- 升级所需经验（50 + N x 30）
- 升级选择面板（从4类选项池随机抽取3个）
- 选项权重动态修正（根据玩家状态调整）

#### Scenario: 局内升级
- **WHEN** 玩家击杀敌人
- **THEN** 获得经验值，经验条增长
- **WHEN** 经验条满
- **THEN** 暂停战斗
- **THEN** 弹出升级选择面板
- **THEN** 玩家选择1个强化选项
- **THEN** 立即生效
- **THEN** 继续战斗

### Requirement: 天赋树系统
系统 SHALL 提供3条天赋线，每条5层共27个天赋：
- **命运线**（9个天赋）：影响骰子随机与经济
- **战斗线**（9个天赋）：影响攻防数值与重掷
- **材质线**（9个天赋）：影响材质流派效果

#### Scenario: 天赋解锁
- **WHEN** 玩家进入天赋树界面
- **THEN** 显示3条天赋线
- **THEN** 已解锁天赋高亮显示
- **THEN** 可解锁天赋显示花费
- **WHEN** 玩家点击可解锁天赋
- **THEN** 检查金币/宝石是否足够
- **THEN** 扣除花费
- **THEN** 解锁天赋
- **THEN** 天赋效果立即生效

### Requirement: 完整关卡系统
系统 SHALL 提供5章50关关卡，每章10关：
- **第1章**：新手森林（无环境效果）
- **第2章**：地下洞窟（洞窟黑暗效果）
- **第3章**：火山熔岩（熔岩灼烧效果）
- **第4章**：冰霜雪原（冰冻效果）
- **第5章**：暗影深渊（深渊侵蚀效果）

每章结构：8个普通关 + 1个精英关 + 1个Boss关

#### Scenario: 关卡流程
- **WHEN** 玩家进入关卡
- **THEN** 加载关卡配置（波次、敌人、环境效果）
- **THEN** 初始化玩家状态（HP、骰子、重掷次数）
- **THEN** 播放入场动画
- **THEN** 开始第1波战斗
- **WHEN** 清空当前波次
- **THEN** 显示波次切换提示
- **THEN** 加载下一波敌人
- **WHEN** 清空所有波次
- **THEN** 战斗胜利
- **THEN** 显示胜利结算弹窗
- **THEN** 解锁下一关（如适用）

### Requirement: 敌人系统
系统 SHALL 提供47种敌人，包括：
- **第1章**：11种敌人（8普通 + 2精英 + 1Boss）
- **第2章**：11种敌人（8普通 + 2精英 + 1Boss）
- **第3章**：7种敌人（5普通 + 1精英 + 1Boss）
- **第4章**：8种敌人（6普通 + 1精英 + 1Boss）
- **第5章**：7种敌人（5普通 + 1精英 + 1Boss）

每种敌人有独立的AI类型（AGGRESSIVE/DEFENSIVE/BALANCED/SUPPORT）

#### Scenario: 敌人行动
- **WHEN** 进入敌人回合
- **THEN** 按从左到右顺序依次行动
- **THEN** 检查是否释放技能（根据AI规则）
- **THEN** 释放技能或普通攻击
- **THEN** 对玩家造成伤害
- **THEN** 判定玩家是否死亡
- **WHEN** 玩家HP<=0
- **THEN** 战斗失败

### Requirement: 敌人技能系统
系统 SHALL 提供28个敌人技能，包括：
- **第1章**：7个技能（骰子诅咒、战吼、召唤哥布林等）
- **第2章**：5个技能（蛛网缠绕、加固护甲、缠绕等）
- **第3章**：5个技能（火焰斩、燃烧光环、烈焰风暴等）
- **第4章**：5个技能（冰冻射线、寒冰护盾、冰息等）
- **第5章**：6个技能（虚空撕裂、暗影召唤、深渊凝视等）

#### Scenario: 技能释放
- **WHEN** 敌人满足技能释放条件
- **THEN** 播放技能动画
- **THEN** 执行技能效果
- **THEN** 更新技能CD
- **WHEN** Boss进入不同阶段
- **THEN** 解锁新技能或改变技能CD

### Requirement: Boss多阶段机制
系统 SHALL 为每个Boss提供多阶段机制：
- **阶段1**（HP>60%）：普通攻击
- **阶段2**（HP 30%~60%）：普通攻击 + 特殊技能
- **阶段3**（HP<30%）：狂暴状态 + 玩家获得绝境buff

#### Scenario: Boss阶段转换
- **WHEN** Boss HP降至60%以下
- **THEN** 进入阶段2
- **THEN** 显示阶段转换提示
- **THEN** 解锁阶段2技能
- **WHEN** Boss HP降至30%以下
- **THEN** 进入阶段3
- **THEN** 触发狂暴效果（ATK提升）
- **THEN** 玩家获得绝境buff（重掷次数+1或+2）
- **THEN** 解锁阶段3技能

### Requirement: 环境效果系统
系统 SHALL 为每章提供独特的环境效果：
- **第2章洞窟黑暗**：每3回合随机隐藏1颗骰子点数
- **第3章熔岩灼烧**：每回合结束玩家受到5点固定伤害
- **第4章冰冻**：每5回合随机冻结1颗骰子2回合
- **第5章深渊侵蚀**：每回合结束受到最大HPx2%伤害 + 每4回合所有骰子点数-1

#### Scenario: 环境效果触发
- **WHEN** 进入有环境效果的章节
- **THEN** 显示环境效果说明弹窗
- **WHEN** 满足环境效果触发条件
- **THEN** 执行环境效果
- **THEN** 播放对应特效
- **THEN** 更新战斗日志

### Requirement: 骰子数量解锁系统
系统 SHALL 支持2~5颗骰子动态调整：
- **2颗**：初始解锁
- **3颗**：通关1-5或天赋T003解锁
- **4颗**：通关2-10或天赋T008解锁
- **5颗**：天赋T015解锁

#### Scenario: 骰子数量调整
- **WHEN** 玩家解锁新骰子
- **THEN** 播放"新骰子获得"特效
- **THEN** 更新骰子区域布局
- **THEN** 骰型判定系统支持新骰子数量
- **THEN** 高阶骰型（两对/葫芦/炸弹/长顺/满堂红）变为可达成

### Requirement: 骰子锁定功能
系统 SHALL 支持手动锁定骰子：
- 长按骰子0.5秒切换锁定状态
- 锁定后该骰子不参与重掷
- 每回合开始时所有骰子自动解锁

#### Scenario: 骰子锁定
- **WHEN** 玩家长按骰子0.5秒
- **THEN** 切换锁定状态
- **THEN** 显示锁链图标
- **THEN** 骰子亮度降低30%
- **WHEN** 玩家点击重掷
- **THEN** 已锁定骰子不参与重掷
- **THEN** 未锁定骰子重新随机

### Requirement: 伪随机保护机制
系统 SHALL 提供伪随机保护，避免极端随机结果：
- 每颗骰子维护运气偏移值（范围[-0.15, +0.15]）
- 连续同点数上限3次
- 连续5回合无骰型时强制保底对子

#### Scenario: 伪随机修正
- **WHEN** 骰子连续出现低点数（<=2）
- **THEN** luck_bias += 0.03（下次偏向高点数）
- **WHEN** 骰子连续出现高点数（>=5）
- **THEN** luck_bias -= 0.03（下次偏向低点数）
- **WHEN** 玩家连续5回合无骰型
- **THEN** 第6回合强制让2颗骰子点数相同

### Requirement: 暴击系统
系统 SHALL 提供暴击系统：
- 基础暴击率0%（可通过天赋/升级提升）
- 暴击伤害倍率x2.0（天赋T015可提升至x2.5）
- 暴击率上限80%

#### Scenario: 暴击触发
- **WHEN** 伤害计算时随机数 < 暴击率
- **THEN** 伤害x暴击倍率
- **THEN** 伤害跳字变为红色 + "暴击!"前缀
- **THEN** 屏幕边缘闪红光
- **THEN** 播放暴击音效

### Requirement: 护盾系统
系统 SHALL 提供护盾系统：
- 护盾优先于HP承受伤害
- 护盾上限为最大HP的50%
- 护盾在回合结束时不清除
- 多次获得护盾时叠加

#### Scenario: 护盾机制
- **WHEN** 玩家获得护盾
- **THEN** 护盾值增加（不超过上限）
- **THEN** 播放护盾获得特效
- **WHEN** 玩家受到伤害
- **THEN** 优先扣除护盾
- **THEN** 护盾不够则剩余扣HP
- **WHEN** 护盾被击破
- **THEN** 播放护盾破碎特效

### Requirement: 金币与经济系统
系统 SHALL 提供金币与宝石经济系统：
- **金币获取**：通关关卡（20~500金）、战斗失败（30%奖励）、天赋加成
- **金币消耗**：天赋解锁（500~50000金）、材质解锁（500~3000金）
- **宝石获取**：首次通关Boss（10~20宝石）、激励视频（5宝石/次）
- **宝石消耗**：高层天赋解锁、骰子皮肤购买

#### Scenario: 经济系统
- **WHEN** 玩家通关关卡
- **THEN** 获得金币奖励（根据关卡难度）
- **THEN** 存入localStorage
- **WHEN** 玩家解锁天赋
- **THEN** 检查金币/宝石是否足够
- **THEN** 扣除花费
- **THEN** 解锁天赋

### Requirement: 战斗日志系统
系统 SHALL 提供完整的战斗日志：
- 记录所有战斗事件（投骰、重掷、骰型、攻击、技能等）
- 最多保留100条记录
- 可展开的日志面板（高度占屏幕40%）
- 日志按回合分组显示

#### Scenario: 战斗日志
- **WHEN** 发生战斗事件
- **THEN** 添加日志条目（含时间戳、类型、文本、颜色）
- **THEN** 更新底部单行日志显示
- **WHEN** 玩家点击日志按钮
- **THEN** 展开日志面板
- **THEN** 显示所有历史记录

### Requirement: 决策计时器系统
系统 SHALL 提供可选的决策计时器：
- 默认关闭，可在设置中开启
- 每回合30秒倒计时（Boss战45秒）
- 倒计时归零时自动攻击
- 倒计时期间操作不重置计时器

#### Scenario: 计时器运行
- **WHEN** 开启决策计时器
- **THEN** 显示圆形倒计时环
- **THEN** 剩余>15秒显示白色
- **THEN** 剩余5~15秒显示黄色+脉冲
- **THEN** 剩余<5秒显示红色+快速脉冲+滴答音效
- **WHEN** 倒计时归零
- **THEN** 自动执行攻击

### Requirement: 动画加速系统
系统 SHALL 提供2倍速动画功能：
- 战斗中长按屏幕任意空白区域：2倍速播放
- 松开恢复正常速度
- 设置中可开启"永久2倍速"选项

#### Scenario: 动画加速
- **WHEN** 玩家长按屏幕空白区域
- **THEN** 所有动画以2倍速播放
- **WHEN** 玩家松开
- **THEN** 恢复正常速度
- **WHEN** 玩家开启"永久2倍速"
- **THEN** 所有动画始终以2倍速播放

### Requirement: 多语言支持系统
系统 SHALL 提供中/英/日三语言支持：
- 所有UI文本通过key索引
- 语言包文件（lang_zh_CN.json / lang_en_US.json / lang_ja_JP.json）
- 设置面板中可切换语言
- 切换后立即生效

#### Scenario: 语言切换
- **WHEN** 玩家在设置中选择语言
- **THEN** 重新加载当前场景的所有文本
- **THEN** 存储到localStorage
- **THEN** 所有UI显示新语言文本

### Requirement: 商业化系统
系统 SHALL 提供IAA + IAP混合变现：
- **IAA**：5个广告位（复活、双倍金币、额外重掷、免费宝石、天赋折扣）
- **IAP**：10个商品（去广告、新手礼包、金币包、宝石包、月卡、骰子皮肤）
- 不卖数值，骰子皮肤纯外观

#### Scenario: 广告触发
- **WHEN** 玩家战斗失败
- **THEN** 显示失败结算弹窗
- **THEN** 提供"复活"按钮（观看激励视频）
- **WHEN** 玩家点击"复活"
- **THEN** 播放激励视频
- **THEN** 玩家回复50%HP继续战斗

### Requirement: 新手引导系统
系统 SHALL 提供完整的新手引导：
- 前3关强制引导（1-1基础操作、1-2骰型系统、1-3多波次+目标选择）
- 后续系统首次触发时弹出提示
- 引导采用高亮+遮罩+指引箭头+文字说明
- 引导状态持久化

#### Scenario: 强制引导
- **WHEN** 玩家首次进入1-1关卡
- **THEN** 显示引导遮罩
- **THEN** 高亮目标区域
- **THEN** 显示指引箭头和文字说明
- **THEN** 玩家完成引导步骤
- **THEN** 进入下一步骤
- **WHEN** 完成所有步骤
- **THEN** 隐藏引导遮罩
- **THEN** 标记引导已完成

### Requirement: 完整UI系统
系统 SHALL 提供完整的UI界面：
- **启动界面**：Logo + 加载条
- **选关主界面**：6章50关网格 + 天赋/设置入口
- **战斗界面**：玩家状态区 + 敌人展示区 + 骰子操作区 + 底部信息栏
- **天赋树界面**：3条天赋线 + 27个节点
- **设置界面**：音量/计时器/加速/语言/重置进度
- **各种弹窗**：玩法说明、退出确认、胜利/失败结算、升级选择等

#### Scenario: UI交互
- **WHEN** 玩家点击UI元素
- **THEN** 播放点击音效
- **THEN** 执行对应操作
- **THEN** 播放UI动画（弹出/关闭/过渡）

### Requirement: 完整音效与音乐系统
系统 SHALL 提供完整的音频系统：
- **背景音乐**：5首（选关界面、4章战斗曲、Boss战曲、天赋树界面）
- **音效**：约50个（骰子、骰型、战斗、UI、技能、系统等）
- BGM/SFX独立音量控制
- 音乐切换淡入淡出

#### Scenario: 音频播放
- **WHEN** 进入不同场景
- **THEN** 淡出当前BGM（0.5秒）
- **THEN** 淡入新BGM（0.5秒）
- **WHEN** 触发音效
- **THEN** 播放对应音效
- **THEN** 根据音量设置调整音量

### Requirement: 完整美术资源集成
系统 SHALL 集成258张美术资源：
- **UI图片**：约55张（按钮、弹窗、血条、图标等）
- **骰子图片**：约80张（6材质x7 + 3皮肤x7 + 默认7）
- **敌人图片**：约55张（含缩略图和Boss额外帧）
- **背景图**：6张（5章+选关）
- **粒子/特效**：约40张（材质特效+技能特效）
- **附魔图标**：12张
- **天赋树UI**：约10张

#### Scenario: 资源加载
- **WHEN** 游戏启动
- **THEN** 预加载首屏必要资源
- **THEN** 显示加载进度
- **WHEN** 进入新章节
- **THEN** 预加载该章节资源
- **WHEN** 资源加载完成
- **THEN** 缓存资源
- **THEN** 更新UI显示

## MODIFIED Requirements
无（新项目，从零开始）

## REMOVED Requirements
无（新项目，从零开始）

## Technical Specifications

### 技术栈
- **游戏引擎**：Phaser 3.60+
- **编程语言**：TypeScript 5.0+
- **构建工具**：Vite 5.0+
- **包管理**：npm/pnpm
- **代码规范**：ESLint + Prettier

### 项目结构
```
YaoyaoHero/
├── src/
│   ├── main.ts                 # 入口文件
│   ├── scenes/                 # 场景
│   │   ├── BootScene.ts
│   │   ├── MenuScene.ts
│   │   ├── BattleScene.ts
│   │   ├── TalentScene.ts
│   │   └── SettingsScene.ts
│   ├── managers/               # 管理器
│   │   ├── GameManager.ts
│   │   ├── AssetManager.ts
│   │   ├── AudioManager.ts
│   │   ├── UIManager.ts
│   │   └── DataManager.ts
│   ├── components/             # 组件
│   │   ├── Dice.ts
│   │   ├── Enemy.ts
│   │   ├── HPBar.ts
│   │   └── ...
│   ├── systems/                # 系统
│   │   ├── BattleSystem.ts
│   │   ├── DiceSystem.ts
│   │   ├── PatternSystem.ts
│   │   ├── MaterialSystem.ts
│   │   ├── EnchantSystem.ts
│   │   ├── TalentSystem.ts
│   │   └── ...
│   ├── config/                 # 配置
│   │   ├── stage_config.json
│   │   ├── enemy_config.json
│   │   ├── skill_config.json
│   │   ├── pattern_config.json
│   │   ├── material_config.json
│   │   ├── enchant_config.json
│   │   ├── talent_config.json
│   │   └── ...
│   ├── utils/                  # 工具
│   │   ├── Utils.ts
│   │   ├── EventManager.ts
│   │   └── ...
│   └── assets/                 # 资源
│       ├── images/
│       ├── audio/
│       └── fonts/
├── public/
│   └── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

### 性能目标
- **帧率**：60fps（稳定）
- **首屏加载**：<2秒
- **总包体**：<5MB
- **内存占用**：<200MB

### 兼容性
- **浏览器**：Chrome 90+、Safari 14+、微信内置浏览器
- **设备**：iOS 12+、Android 8+
- **屏幕**：竖屏750x1334（按宽度适配）

## Data Structure

### 核心数据结构

```typescript
// 玩家数据
interface PlayerData {
  hp: number;
  max_hp: number;
  dice: Dice[];
  reroll_left: number;
  reroll_per_round: number;
  max_dice_count: number;
  target_index: number;
  level: number;
  exp: number;
  exp_to_next: number;
  atk_bonus_percent: number;
  crit_rate: number;
  crit_multiplier: number;
  shield: number;
  max_shield: number;
  def: number;
  gold: number;
  gems: number;
  pattern_multiplier_bonus: Record<string, number>;
  material_upgrades: string[];
  has_wild_die: boolean;
  wild_die_index: number;
  straight_gap_allowed: boolean;
  bomb_luck_bonus: number;
  jackpot_damage_bonus: number;
}

// 骰子数据
interface Dice {
  index: number;
  face: number;
  is_selected: boolean;
  is_locked: boolean;
  is_cursed: boolean;
  material: MaterialType;
  enchants: Enchant[];
  enchant_slots: number;
  luck_bias: number;
  consecutive_same_count: number;
  last_face: number;
}

// 敌人数据
interface EnemyInstance {
  enemy_id: string;
  name: string;
  type: EnemyType;
  hp: number;
  max_hp: number;
  atk: number;
  def: number;
  skills: string[];
  skill_cooldowns: Record<string, number>;
  boss_phase: number;
  is_alive: boolean;
  position: number;
  blade_marks: number;
  blade_damage_sum: number;
  def_reduction: number;
}

// 战斗状态
interface BattleState {
  stage_id: string;
  current_wave: number;
  total_waves: number;
  current_round: number;
  max_round: number;
  fsm_state: BattleStateType;
  player: PlayerData;
  enemies: EnemyInstance[];
  pattern_result: PatternResult;
  rounds_without_pattern: number;
  battle_log: LogEntry[];
}

// 骰型结果
interface PatternResult {
  pattern_id: string;
  pattern_name: string;
  multiplier: number;
  special_effect: string | null;
  matched_dice: number[];
}

// 天赋数据
interface TalentNode {
  talent_id: string;
  talent_name: string;
  talent_tree: TalentTreeType;
  tier: number;
  description: string;
  effect_type: string;
  effect_params: any;
  cost_gold: number;
  cost_gem: number;
  prerequisites: string[];
  is_unlocked: boolean;
}

// 附魔数据
interface Enchant {
  enchant_id: string;
  enchant_name: string;
  rarity: EnchantRarity;
  trigger_type: string;
  is_triggered_this_turn: boolean;
}

// 升级选项
interface UpgradeOption {
  id: string;
  category: UpgradeCategory;
  name: string;
  desc: string;
  effect: any;
  weight: number;
  max_pick: number;
}

// 日志条目
interface LogEntry {
  round: number;
  timestamp: number;
  type: string;
  text: string;
  color: string;
}
```

## Implementation Phases

### 阶段1：基础框架（预计2天）
- 搭建Phaser 3 + TypeScript项目
- 实现场景管理系统
- 实现屏幕适配系统
- 实现资源管理系统
- 实现音频管理系统
- 实现数据持久化系统
- 实现事件管理系统

### 阶段2：选关主界面（预计1天）
- 实现6章50关网格布局
- 实现关卡解锁状态显示
- 实现关卡类型标识
- 实现玩法说明弹窗
- 实现天赋树入口
- 实现设置入口

### 阶段3：战斗核心系统（预计3天）
- 实现战斗状态机（12个状态）
- 实现3~5颗骰子系统
- 实现骰子投掷与重掷机制
- 实现11种骰型判定
- 实现伤害计算系统
- 实现多波次敌人系统
- 实现敌人AI系统
- 实现胜利/失败判定与结算

### 阶段4：骰子材质流派系统（预计5天）
- 实现6种材质数据结构
- 实现材质攻击效果逻辑
- 实现材质骰子换肤
- 实现材质特效动画
- 实现材质解锁界面与流程

### 阶段5：附魔系统（预计5天）
- 实现12种附魔效果逻辑
- 实现附魔槽位管理
- 实现附魔触发时机接入
- 实现附魔UI（骰子详情/附魔选择）
- 实现附魔稀有度与随机池

### 阶段6：Roguelike局内升级系统（预计4天）
- 实现经验值与升级流程
- 实现升级选项池（4类约30个选项）
- 实现选项权重动态修正
- 实现升级选择UI面板
- 实现所有升级效果逻辑

### 阶段7：天赋树系统（预计4天）
- 实现天赋树UI（3标签页/5层节点/连线）
- 实现27个天赋节点解锁逻辑
- 实现天赋效果接入战斗系统
- 实现金币/宝石消耗与持久化

### 阶段8：暴击+护盾+经济系统（预计3天）
- 实现暴击判定与表现
- 实现护盾系统（获取/消耗/UI）
- 实现金币获取/消耗/持久化
- 实现宝石获取/消耗/持久化

### 阶段9：完整关卡系统（预计5天）
- 实现第2~5章关卡配置录入
- 实现第2~5章敌人数据录入
- 实现全部敌人技能（28个技能）
- 实现环境效果系统（4种环境）
- 实现Boss阶段机制（5个Boss）
- 实现敌人AI行为完善

### 阶段10：骰子扩展功能（预计3天）
- 实现骰子数量2~5动态支持
- 实现骰子锁定功能（长按交互）
- 实现UI自适应布局（2~5颗骰子排列）
- 实现骰型判定扩展（支持4~5骰的高阶骰型）

### 阶段11：伪随机+计时器+加速+日志（预计2天）
- 实现伪随机保护机制
- 实现决策计时器（可选）
- 实现动画2倍速
- 实现战斗日志面板
- 实现设置面板（音量/计时器/加速/语言）

### 阶段12：新手引导系统（预计2天）
- 实现引导遮罩+高亮+箭头系统
- 实现1-1/1-2/1-3三关强制引导脚本
- 实现后续系统首次触发提示
- 实现引导完成状态持久化

### 阶段13：商业化系统（预计3天）
- 实现广告SDK接入（激励视频）
- 实现5个广告位
- 实现IAP商品配置与购买流程
- 实现骰子皮肤系统
- 实现月卡逻辑

### 阶段14：多语言支持（预计2天）
- 实现语言包系统搭建
- 实现中/英/日三语言包文本翻译
- 实现语言切换功能

### 阶段15：美术资源集成+打磨+测试（预计5天）
- 实现全部美术资源接入
- 实现全部音效/音乐接入
- 实现数值平衡测试与调整
- 实现边界情况修复
- 实现性能优化（资源加载/内存）
- 实现兼容性测试（Chrome/Safari/微信）

## 总工期
- **总工期**：约53个工作日（约11周）
- **可并行**：阶段4和5可并行（-3天），阶段7和8可并行（-2天）
- **优化后**：约48个工作日（约10周）

## 验收标准

### 功能完整性
- ✅ 所有20个系统功能正常
- ✅ 50个关卡可正常游玩
- ✅ 47种敌人AI正常工作
- ✅ 28个技能正常触发
- ✅ 所有UI界面正常显示和交互

### 性能标准
- ✅ 60fps稳定运行
- ✅ 首屏加载<2秒
- ✅ 总包体<5MB
- ✅ 内存占用<200MB

### 兼容性
- ✅ Chrome 90+正常运行
- ✅ Safari 14+正常运行
- ✅ 微信内置浏览器正常运行
- ✅ iOS 12+设备正常运行
- ✅ Android 8+设备正常运行

### 用户体验
- ✅ 新手引导流畅易懂
- ✅ 战斗手感良好
- ✅ UI交互响应及时
- ✅ 音效音乐正常播放
- ✅ 无明显bug和崩溃

## 风险与应对

### 技术风险
- **风险**：Phaser 3性能优化困难
- **应对**：提前进行性能测试，优化资源加载和渲染

### 进度风险
- **风险**：美术资源制作延期
- **应对**：使用临时占位资源先行开发，后期替换

### 平衡性风险
- **风险**：数值平衡需要多次调整
- **应对**：预留足够的测试和调整时间

### 兼容性风险
- **风险**：不同浏览器/设备兼容性问题
- **应对**：提前进行兼容性测试，准备降级方案

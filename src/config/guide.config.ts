/**
 * 新手引导配置
 * 定义1-1/1-2/1-3三关的强制引导脚本
 * 注意：位置基于750x1334设计稿，BattleScene会自动转换为实际屏幕尺寸
 */
import { GuideStep } from '@components/GuideSystem'

/**
 * 1-1关卡引导脚本（基础操作）
 */
export const GUIDE_1_1_STEPS: GuideStep[] = [
  {
    target: { x: 375, y: 60, width: 200, height: 80 }, // 关卡信息区域（顶部）
    text: '欢迎来到英雄摇一摇！\n这是第1-1关，你的第一场战斗',
    arrowPosition: 'bottom',
    arrowOffset: 30,
  },
  {
    target: { x: 375, y: 700, width: 600, height: 200 }, // 骰子区域
    text: '这是你的骰子\n点击骰子可以选中或取消选中',
    arrowPosition: 'top',
    arrowOffset: 40,
  },
  {
    target: { x: 275, y: 1184, width: 200, height: 80 }, // 投掷按钮
    text: '选中骰子后，点击"投掷"按钮\n投掷骰子',
    arrowPosition: 'top',
    arrowOffset: 30,
  },
  {
    target: { x: 475, y: 1184, width: 200, height: 80 }, // 重掷按钮
    text: '如果骰子点数不理想\n点击"重掷"按钮重新投掷（每回合3次）',
    arrowPosition: 'top',
    arrowOffset: 30,
  },
  {
    target: { x: 375, y: 450, width: 500, height: 200 }, // 敌人区域
    text: '这是你的敌人\n击败所有敌人即可通关',
    arrowPosition: 'bottom',
    arrowOffset: 40,
  },
  {
    target: { x: 200, y: 220, width: 400, height: 60 }, // 玩家HP
    text: '这是你的生命值\nHP归零则战斗失败',
    arrowPosition: 'right',
    arrowOffset: 30,
  },
  {
    target: { x: 375, y: 660, width: 400, height: 40 }, // 骰型提示
    text: '达成特定骰型可以提升伤害\n例如：对子、顺子等',
    arrowPosition: 'top',
    arrowOffset: 30,
  },
  {
    target: { x: 275, y: 1184, width: 200, height: 80 }, // 投掷按钮
    text: '现在试试投掷骰子\n然后点击攻击吧！',
    arrowPosition: 'top',
    arrowOffset: 30,
  },
  {
    target: { x: 375, y: 450, width: 500, height: 200 }, // 敌人区域
    text: '很好！你造成了伤害\n继续攻击直到击败敌人',
    arrowPosition: 'bottom',
    arrowOffset: 40,
  },
  {
    target: { x: 475, y: 1184, width: 200, height: 80 }, // 重掷按钮
    text: '如果骰子点数不理想\n可以使用重掷功能',
    arrowPosition: 'top',
    arrowOffset: 30,
  },
  {
    target: { x: 375, y: 667, width: 400, height: 300 }, // 战斗区域
    text: '击败所有敌人即可通关\n祝你战斗顺利！',
    arrowPosition: 'bottom',
    arrowOffset: 40,
  },
]

/**
 * 1-2关卡引导脚本（骰型系统）
 */
export const GUIDE_1_2_STEPS: GuideStep[] = [
  {
    target: { x: 375, y: 60, width: 200, height: 80 }, // 关卡信息区域（顶部）
    text: '欢迎来到第1-2关！\n本关将学习骰型系统',
    arrowPosition: 'bottom',
    arrowOffset: 30,
  },
  {
    target: { x: 375, y: 660, width: 400, height: 40 }, // 骰型提示
    text: '骰型是提升伤害的关键\n达成骰型可以获得倍率加成',
    arrowPosition: 'top',
    arrowOffset: 30,
  },
  {
    target: { x: 375, y: 660, width: 400, height: 40 }, // 骰型提示
    text: '常见骰型：\n对子（2颗相同）\n顺子（连续数字）',
    arrowPosition: 'top',
    arrowOffset: 30,
  },
  {
    target: { x: 375, y: 700, width: 600, height: 200 }, // 骰子区域
    text: '观察骰子点数\n尝试达成骰型后再攻击',
    arrowPosition: 'top',
    arrowOffset: 40,
  },
  {
    target: { x: 475, y: 1184, width: 200, height: 80 }, // 重掷按钮
    text: '使用重掷功能\n寻找更好的骰型组合',
    arrowPosition: 'top',
    arrowOffset: 30,
  },
  {
    target: { x: 275, y: 1184, width: 200, height: 80 }, // 投掷按钮
    text: '达成骰型后点击投掷\n享受高额伤害加成！',
    arrowPosition: 'top',
    arrowOffset: 30,
  },
  {
    target: { x: 375, y: 450, width: 400, height: 200 }, // 战斗区域
    text: '掌握骰型系统\n将大大提升你的战斗力！',
    arrowPosition: 'bottom',
    arrowOffset: 40,
  },
]

/**
 * 1-3关卡引导脚本（多波次+目标选择）
 */
export const GUIDE_1_3_STEPS: GuideStep[] = [
  {
    target: { x: 375, y: 60, width: 200, height: 80 }, // 关卡信息区域（顶部）
    text: '欢迎来到第1-3关！\n本关将学习多波次战斗',
    arrowPosition: 'bottom',
    arrowOffset: 30,
  },
  {
    target: { x: 475, y: 60, width: 200, height: 60 }, // 波次信息
    text: '本关有多个波次\n击败当前波次后会出现新敌人',
    arrowPosition: 'bottom',
    arrowOffset: 30,
  },
  {
    target: { x: 375, y: 450, width: 500, height: 200 }, // 敌人区域
    text: '点击敌人可以切换攻击目标\n优先击败威胁较大的敌人',
    arrowPosition: 'bottom',
    arrowOffset: 40,
  },
  {
    target: { x: 375, y: 700, width: 600, height: 200 }, // 骰子区域
    text: '根据敌人特点选择策略\n合理使用重掷和骰型',
    arrowPosition: 'top',
    arrowOffset: 40,
  },
  {
    target: { x: 275, y: 1184, width: 200, height: 80 }, // 投掷按钮
    text: '击败所有波次的敌人\n即可通关本关！',
    arrowPosition: 'top',
    arrowOffset: 30,
  },
]

/**
 * 后续系统首次触发提示
 */
export const SYSTEM_FIRST_TIME_TIPS = {
  DICE_LOCK: {
    id: 'dice_lock',
    title: '新功能解锁：骰子锁定',
    text: '长按骰子可以锁定它\n锁定后的骰子不会参与重掷',
  },
  MATERIAL_SYSTEM: {
    id: 'material_system',
    title: '新功能解锁：材质系统',
    text: '不同的骰子材质有不同的攻击效果\n在天赋树中解锁更多材质',
  },
  ENCHANT_SYSTEM: {
    id: 'enchant_system',
    title: '新功能解锁：附魔系统',
    text: '为骰子装备附魔可以获得特殊效果\n在升级时选择附魔选项',
  },
  TALENT_TREE: {
    id: 'talent_tree',
    title: '新功能解锁：天赋树',
    text: '使用金币解锁天赋\n永久提升你的战斗力',
  },
  ELITE_LEVEL: {
    id: 'elite_level',
    title: '精英关卡',
    text: '这是精英关卡\n敌人更强，奖励更丰厚',
  },
  BOSS_LEVEL: {
    id: 'boss_level',
    title: 'Boss关卡',
    text: '这是Boss关卡\nBoss有多个阶段和特殊技能',
  },
  ENVIRONMENT_EFFECT: {
    id: 'environment_effect',
    title: '环境效果',
    text: '本章有特殊环境效果\n注意环境对战斗的影响',
  },
}

/**
 * 引导完成状态
 */
export interface GuideCompletionState {
  guide_1_1: boolean
  guide_1_2: boolean
  guide_1_3: boolean
  system_tips: {
    dice_lock: boolean
    material_system: boolean
    enchant_system: boolean
    talent_tree: boolean
    elite_level: boolean
    boss_level: boolean
    environment_effect: boolean
  }
}

/**
 * 默认引导完成状态
 */
export const DEFAULT_GUIDE_COMPLETION_STATE: GuideCompletionState = {
  guide_1_1: false,
  guide_1_2: false,
  guide_1_3: false,
  system_tips: {
    dice_lock: false,
    material_system: false,
    enchant_system: false,
    talent_tree: false,
    elite_level: false,
    boss_level: false,
    environment_effect: false,
  },
}

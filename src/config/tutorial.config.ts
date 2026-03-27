import { TutorialStep } from '../managers/TutorialManager'

export const TUTORIAL_CONFIGS = {
  '1-1': [
    {
      id: '1-1-welcome',
      text: '欢迎来到英雄摇一摇！\n\n这是一个通过摇动骰子来战斗的游戏。让我们开始第一关吧！',
      arrowDirection: 'bottom',
      highlightShape: 'rect',
      onComplete: () => {},
    },
    {
      id: '1-1-dice-area',
      text: '这是骰子区域\n\n点击骰子或摇动手机来掷骰子，不同的骰子组合会产生不同的攻击效果！',
      arrowDirection: 'top',
      highlightShape: 'rect',
      onComplete: () => {},
    },
    {
      id: '1-1-roll-dice',
      text: '试试点击骰子\n\n点击任意一个骰子来掷骰子，看看你能掷出什么点数！',
      arrowDirection: 'top',
      highlightShape: 'rect',
      onComplete: () => {},
    },
    {
      id: '1-1-combinations',
      text: '骰子组合说明\n\n• 对子：2个相同点数\n• 三条：3个相同点数\n• 顺子：3个连续点数\n• 炸弹：4个相同点数\n• 葫芦：3个相同+2个相同',
      arrowDirection: 'bottom',
      highlightShape: 'rect',
      onComplete: () => {},
    },
    {
      id: '1-1-enemy',
      text: '这是敌人\n\n击败敌人即可通关本关！不同的敌人有不同的血量和攻击力。',
      arrowDirection: 'left',
      highlightShape: 'rect',
      onComplete: () => {},
    },
    {
      id: '1-1-player-hp',
      text: '这是你的生命值\n\n当你的生命值降为0时，游戏结束。注意躲避敌人的攻击！',
      arrowDirection: 'right',
      highlightShape: 'rect',
      onComplete: () => {},
    },
    {
      id: '1-1-start',
      text: '准备好了吗？\n\n点击骰子开始战斗，击败敌人完成第一关！',
      arrowDirection: 'top',
      highlightShape: 'rect',
      onComplete: () => {},
    },
  ] as TutorialStep[],

  '1-2': [
    {
      id: '1-2-intro',
      text: '第二关：掌握技巧\n\n这一关我们将学习更多战斗技巧。敌人会比第一关更强！',
      arrowDirection: 'bottom',
      highlightShape: 'rect',
      onComplete: () => {},
    },
    {
      id: '1-2-reroll',
      text: '重投功能\n\n如果你对当前的骰子不满意，可以点击重投按钮重新掷骰子！',
      arrowDirection: 'left',
      highlightShape: 'rect',
      onComplete: () => {},
    },
    {
      id: '1-2-shield',
      text: '护盾系统\n\n某些骰子组合会产生护盾，护盾可以抵挡敌人的攻击。',
      arrowDirection: 'right',
      highlightShape: 'rect',
      onComplete: () => {},
    },
    {
      id: '1-2-heal',
      text: '治疗功能\n\n特定的骰子组合可以恢复你的生命值，在危急时刻非常有用！',
      arrowDirection: 'bottom',
      highlightShape: 'rect',
      onComplete: () => {},
    },
    {
      id: '1-2-strategy',
      text: '战斗策略\n\n观察敌人的血量和攻击力，合理使用重投和骰子组合是胜利的关键！',
      arrowDirection: 'bottom',
      highlightShape: 'rect',
      onComplete: () => {},
    },
  ] as TutorialStep[],

  '1-3': [
    {
      id: '1-3-intro',
      text: '第三关：精英挑战\n\n这是一个精英关卡，敌人更强，但奖励也更丰厚！',
      arrowDirection: 'bottom',
      highlightShape: 'rect',
      onComplete: () => {},
    },
    {
      id: '1-3-elite-enemy',
      text: '精英敌人\n\n精英敌人有更高的血量和攻击力，需要更精妙的策略才能击败！',
      arrowDirection: 'left',
      highlightShape: 'rect',
      onComplete: () => {},
    },
    {
      id: '1-3-rewards',
      text: '精英关卡奖励\n\n通关精英关卡可以获得更多的金币和经验值，甚至稀有道具！',
      arrowDirection: 'right',
      highlightShape: 'rect',
      onComplete: () => {},
    },
    {
      id: '1-3-advanced-combos',
      text: '高级组合\n\n尝试使用炸弹（4个相同）或葫芦（3+2）来造成更大的伤害！',
      arrowDirection: 'bottom',
      highlightShape: 'rect',
      onComplete: () => {},
    },
    {
      id: '1-3-final-tip',
      text: '最后提示\n\n合理使用重投，观察骰子组合，制定最佳策略。祝你战斗顺利！',
      arrowDirection: 'bottom',
      highlightShape: 'rect',
      onComplete: () => {},
    },
  ] as TutorialStep[],
}

export const FIRST_TIME_TUTORIALS = {
  talent: [
    {
      id: 'talent-intro',
      text: '天赋系统\n\n恭喜你解锁了天赋系统！天赋可以永久提升你的战斗力。',
      arrowDirection: 'bottom',
      highlightShape: 'rect',
      onComplete: () => {},
    },
    {
      id: 'talent-points',
      text: '天赋点数\n\n通过升级获得天赋点数，用于解锁和升级天赋。',
      arrowDirection: 'right',
      highlightShape: 'rect',
      onComplete: () => {},
    },
    {
      id: 'talent-trees',
      text: '三条天赋线\n\n• 命运线：提升暴击和幸运\n• 战斗线：提升攻击和防御\n• 材质线：解锁特殊材质效果',
      arrowDirection: 'bottom',
      highlightShape: 'rect',
      onComplete: () => {},
    },
    {
      id: 'talent-upgrade',
      text: '升级天赋\n\n点击天赋图标可以查看详情并升级天赋。升级需要消耗天赋点数。',
      arrowDirection: 'top',
      highlightShape: 'rect',
      onComplete: () => {},
    },
  ] as TutorialStep[],

  material: [
    {
      id: 'material-intro',
      text: '材质系统\n\n恭喜你解锁了材质系统！不同的材质有不同的特殊效果。',
      arrowDirection: 'bottom',
      highlightShape: 'rect',
      onComplete: () => {},
    },
    {
      id: 'material-types',
      text: '材质类型\n\n• 铁：基础攻击\n• 钢：高伤害\n• 铜：范围伤害\n• 银：吸血效果\n• 金：治疗效果\n• 暗：控制效果',
      arrowDirection: 'bottom',
      highlightShape: 'rect',
      onComplete: () => {},
    },
    {
      id: 'material-equip',
      text: '装备材质\n\n点击材质图标可以装备它，装备后骰子将获得该材质的特殊效果。',
      arrowDirection: 'top',
      highlightShape: 'rect',
      onComplete: () => {},
    },
  ] as TutorialStep[],

  enchant: [
    {
      id: 'enchant-intro',
      text: '附魔系统\n\n恭喜你解锁了附魔系统！附魔可以为骰子添加额外的属性。',
      arrowDirection: 'bottom',
      highlightShape: 'rect',
      onComplete: () => {},
    },
    {
      id: 'enchant-types',
      text: '附魔类型\n\n• 火焰附魔：额外火焰伤害\n• 冰霜附魔：减速敌人\n• 雷电附魔：连锁伤害\n• 毒素附魔：持续伤害',
      arrowDirection: 'bottom',
      highlightShape: 'rect',
      onComplete: () => {},
    },
    {
      id: 'enchant-apply',
      text: '应用附魔\n\n选择附魔并应用到骰子上，骰子的攻击将获得附魔效果。',
      arrowDirection: 'top',
      highlightShape: 'rect',
      onComplete: () => {},
    },
  ] as TutorialStep[],
}

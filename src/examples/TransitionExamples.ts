import { TransitionType, TransitionConfig, TransitionOptions } from '@/types/TransitionType'

export const transitionExamples = {
  basicFade: {
    description: '基础淡入淡出效果',
    code: `this.goToScene('BATTLE', { level: 1 }, {
  inConfig: {
    type: 'FADE',
    duration: 500,
    ease: 'Power2.easeInOut',
    color: 0x000000
  }
})`
  },

  slideTransition: {
    description: '滑动过渡效果（从左到右）',
    code: `this.goToScene('MENU', null, {
  inConfig: {
    type: 'SLIDE_LEFT',
    duration: 400,
    ease: 'Quad.easeInOut',
    color: 0x1a1a2e
  },
  outConfig: {
    type: 'SLIDE_RIGHT',
    duration: 400,
    ease: 'Quad.easeInOut',
    color: 0x1a1a2e
  }
})`
  },

  zoomTransition: {
    description: '缩放过渡效果',
    code: `this.goToScene('TALENT', { points: 5 }, {
  inConfig: {
    type: 'ZOOM_IN',
    duration: 600,
    ease: 'Elastic.easeOut',
    color: 0x000000
  },
  outConfig: {
    type: 'ZOOM_OUT',
    duration: 600,
    ease: 'Elastic.easeOut',
    color: 0x000000
  },
  onTransitionStart: () => {
    console.log('Transition started')
  },
  onTransitionComplete: () => {
    console.log('Transition completed')
  }
})`
  },

  circleTransition: {
    description: '圆形过渡效果（默认）',
    code: `this.goToScene('SETTINGS', null, {
  inConfig: {
    type: 'CIRCLE',
    duration: 400,
    ease: 'Power2.easeInOut',
    color: 0x000000
  }
})`
  },

  blindsTransition: {
    description: '百叶窗过渡效果',
    code: `this.goToScene('BATTLE', { chapter: 1, level: 1 }, {
  inConfig: {
    type: 'BLINDS',
    duration: 500,
    ease: 'Cubic.easeInOut',
    color: 0x2a2a4e
  }
})`
  },

  squareTransition: {
    description: '方块过渡效果',
    code: `this.goToScene('MENU', null, {
  inConfig: {
    type: 'SQUARE',
    duration: 450,
    ease: 'Quart.easeInOut',
    color: 0x1a1a2e
  }
})`
  },

  customColor: {
    description: '自定义颜色的过渡效果',
    code: `this.goToScene('BATTLE', { level: 5 }, {
  inConfig: {
    type: 'FADE',
    duration: 300,
    ease: 'Linear',
    color: 0xff6b6b // 红色
  }
})`
  },

  differentInOut: {
    description: '不同的进入和退出效果',
    code: `this.goToScene('TALENT', null, {
  inConfig: {
    type: 'SLIDE_UP',
    duration: 400,
    ease: 'Power2.easeOut',
    color: 0x000000
  },
  outConfig: {
    type: 'FADE',
    duration: 300,
    ease: 'Power2.easeIn',
    color: 0x000000
  }
})`
  },

  fastTransition: {
    description: '快速过渡效果',
    code: `this.goToScene('BATTLE', { level: 1 }, {
  inConfig: {
    type: 'FADE',
    duration: 200,
    ease: 'Linear',
    color: 0x000000
  }
})`
  },

  slowTransition: {
    description: '慢速过渡效果',
    code: `this.goToScene('MENU', null, {
  inConfig: {
    type: 'CIRCLE',
    duration: 800,
    ease: 'Sine.easeInOut',
    color: 0x000000
  }
})`
  },

  bouncyTransition: {
    description: '弹性过渡效果',
    code: `this.goToScene('TALENT', null, {
  inConfig: {
    type: 'ZOOM_IN',
    duration: 700,
    ease: 'Back.easeOut',
    color: 0x000000
  },
  outConfig: {
    type: 'ZOOM_OUT',
    duration: 700,
    ease: 'Back.easeOut',
    color: 0x000000
  }
})`
  },

  setDefaultTransition: {
    description: '设置默认过渡效果',
    code: `import { sceneManager } from '@managers/SceneManager'

// 在游戏初始化时设置默认过渡效果
sceneManager.setDefaultTransition({
  type: 'FADE',
  duration: 300,
  ease: 'Power2.easeInOut',
  color: 0x000000
})

// 之后所有场景切换都会使用这个默认配置
this.goToScene('BATTLE', { level: 1 })`
  }
}

export const transitionPresets = {
  fast: {
    type: 'FADE' as TransitionType,
    duration: 200,
    ease: 'Linear' as const,
    color: 0x000000
  },
  normal: {
    type: 'CIRCLE' as TransitionType,
    duration: 400,
    ease: 'Power2.easeInOut' as const,
    color: 0x000000
  },
  slow: {
    type: 'FADE' as TransitionType,
    duration: 800,
    ease: 'Sine.easeInOut' as const,
    color: 0x000000
  },
  dramatic: {
    type: 'ZOOM_IN' as TransitionType,
    duration: 600,
    ease: 'Back.easeOut' as const,
    color: 0x000000
  },
  smooth: {
    type: 'SLIDE_LEFT' as TransitionType,
    duration: 500,
    ease: 'Cubic.easeInOut' as const,
    color: 0x1a1a2e
  }
}

export function usePreset(presetName: keyof typeof transitionPresets): TransitionOptions {
  const preset = transitionPresets[presetName]
  return {
    inConfig: { ...preset },
    outConfig: { ...preset }
  }
}

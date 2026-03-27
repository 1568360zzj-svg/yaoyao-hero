export type TransitionType =
  | 'FADE'
  | 'SLIDE_LEFT'
  | 'SLIDE_RIGHT'
  | 'SLIDE_UP'
  | 'SLIDE_DOWN'
  | 'ZOOM_IN'
  | 'ZOOM_OUT'
  | 'CIRCLE'
  | 'BLINDS'
  | 'SQUARE'

export type TransitionDirection = 'IN' | 'OUT'

export type EasingFunction =
  | 'Linear'
  | 'Quad.easeIn'
  | 'Quad.easeOut'
  | 'Quad.easeInOut'
  | 'Cubic.easeIn'
  | 'Cubic.easeOut'
  | 'Cubic.easeInOut'
  | 'Quart.easeIn'
  | 'Quart.easeOut'
  | 'Quart.easeInOut'
  | 'Quint.easeIn'
  | 'Quint.easeOut'
  | 'Quint.easeInOut'
  | 'Sine.easeIn'
  | 'Sine.easeOut'
  | 'Sine.easeInOut'
  | 'Expo.easeIn'
  | 'Expo.easeOut'
  | 'Expo.easeInOut'
  | 'Circ.easeIn'
  | 'Circ.easeOut'
  | 'Circ.easeInOut'
  | 'Elastic.easeIn'
  | 'Elastic.easeOut'
  | 'Elastic.easeInOut'
  | 'Back.easeIn'
  | 'Back.easeOut'
  | 'Back.easeInOut'
  | 'Bounce.easeIn'
  | 'Bounce.easeOut'
  | 'Bounce.easeInOut'
  | 'Power0'
  | 'Power1'
  | 'Power2'
  | 'Power3'
  | 'Power4'

export interface TransitionConfig {
  type: TransitionType
  duration?: number
  ease?: EasingFunction
  color?: number
  delay?: number
  customConfig?: Record<string, any>
}

export interface TransitionOptions {
  inConfig: TransitionConfig
  outConfig?: TransitionConfig
  onTransitionStart?: () => void
  onTransitionComplete?: () => void
}

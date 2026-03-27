import Phaser from 'phaser'
import { SceneType } from '@/types/SceneType'
import { TransitionConfig, TransitionOptions, TransitionType } from '@/types/TransitionType'
import { eventManager } from './EventManager'
import { EventType } from '@/types/EventType'
import { logger } from '@utils/Logger'

export class SceneManager {
  private static instance: SceneManager
  private game: Phaser.Game | null = null
  private transitionMask: Phaser.GameObjects.Graphics | null = null
  private isTransitioning: boolean = false
  private activeTweens: Phaser.Tweens.Tween[] = []
  private defaultTransitionConfig: TransitionConfig = {
    type: 'CIRCLE',
    duration: 500,
    ease: 'Cubic.easeInOut',
    color: 0x000000,
  }

  private constructor() {}

  public static getInstance(): SceneManager {
    if (!SceneManager.instance) {
      SceneManager.instance = new SceneManager()
    }
    return SceneManager.instance
  }

  public init(game: Phaser.Game): void {
    this.game = game
    logger.log('SceneManager initialized')
    logger.log(`Transition config - Duration: ${this.defaultTransitionConfig.duration}ms, Ease: ${this.defaultTransitionConfig.ease}`)
    logger.log('Circle transition radius optimized to: Math.max(width, height) / 2 * 1.5')
  }

  public switchScene(targetScene: SceneType, sceneData?: any, options?: TransitionOptions): boolean {
    logger.log(`[SceneManager] switchScene called: ${targetScene}`)
    
    if (this.isTransitioning) {
      logger.warn('Scene transition already in progress')
      return false
    }

    if (!this.game) {
      console.error('SceneManager not initialized')
      return false
    }

    const activeScenes = this.game.scene.getScenes(true)
    logger.log(`[SceneManager] Active scenes count: ${activeScenes.length}`)
    const currentScene = activeScenes[activeScenes.length - 1]
    const currentSceneKey = currentScene?.scene.key

    logger.log(`[SceneManager] Current scene: ${currentSceneKey}`)

    if (!currentScene || !currentSceneKey) {
      console.error('No active scene found')
      return false
    }

    logger.log(`Switching scene from active scene: ${currentSceneKey} -> ${targetScene}`)

    this.isTransitioning = true

    // 添加超时机制，防止过渡卡住
    const transitionTimeout = setTimeout(() => {
      if (this.isTransitioning) {
        logger.error('[SceneManager] Scene transition timeout, forcing completion')
        this.cleanupTransition()
        this.isTransitioning = false
      }
    }, 5000) // 5秒超时

    const inConfig = options?.inConfig || this.defaultTransitionConfig
    const outConfig = options?.outConfig || inConfig

    logger.log(`[SceneManager] About to call playTransitionIn`)

    eventManager.emit(EventType.SCENE_TRANSITION_START, {
      from: currentSceneKey,
      to: targetScene,
      data: sceneData,
    })

    options?.onTransitionStart?.()

    this.createTransitionMask(currentScene, inConfig.color || 0x000000)

    this.playTransitionIn(currentScene, inConfig, () => {
      logger.log(`[SceneManager] playTransitionIn callback executed`)
      clearTimeout(transitionTimeout)

      if (typeof currentScene.shutdown === 'function') {
        logger.log(`[SceneManager] Calling shutdown on ${currentSceneKey}`)
        currentScene.shutdown()
      }

      logger.log(`[SceneManager] Stopping scene ${currentSceneKey}`)
      currentScene.scene.stop()
      this.game!.scene.start(targetScene, sceneData)

      logger.log(`[SceneManager] About to call playTransitionOut`)
      
      // 使用setTimeout替代delayedCall，避免场景shutdown时被取消
      setTimeout(() => {
        const newScene = this.game!.scene.getScene(targetScene)
        logger.log(`[SceneManager] New scene instance: ${newScene ? 'found' : 'not found'}`)
        
        if (newScene) {
          logger.log(`[SceneManager] About to call playTransitionOut`)
          this.playTransitionOut(newScene, outConfig, () => {
            logger.log(`[SceneManager] playTransitionOut callback executed`)
            this.cleanupTransition()
            this.isTransitioning = false

            eventManager.emit(EventType.SCENE_CHANGED, {
              from: currentSceneKey,
              to: targetScene,
              data: sceneData,
            })

            eventManager.emit(EventType.SCENE_TRANSITION_END, {
              from: currentSceneKey,
              to: targetScene,
              data: sceneData,
            })

            options?.onTransitionComplete?.()

            logger.log(`Scene transition completed: ${currentSceneKey} -> ${targetScene}`)
          })
        } else {
          logger.error(`[SceneManager] New scene not found: ${targetScene}`)
          this.isTransitioning = false
        }
      }, 100)
    })

    return true
  }

  private createTransitionMask(scene: Phaser.Scene, color: number): void {
    this.transitionMask = scene.add.graphics()
    this.transitionMask.setDepth(9999)
  }

  private playTransitionIn(scene: Phaser.Scene, config: TransitionConfig, onComplete: () => void): void {
    if (!this.transitionMask) return

    const { width, height } = scene.scale
    const duration = config.duration || 400
    const ease = config.ease || 'Power2.easeInOut'
    const color = config.color || 0x000000

    switch (config.type) {
      case 'FADE':
        this.playFadeIn(scene, duration, ease, color, onComplete)
        break
      case 'SLIDE_LEFT':
        this.playSlideIn(scene, duration, ease, color, 'LEFT', onComplete)
        break
      case 'SLIDE_RIGHT':
        this.playSlideIn(scene, duration, ease, color, 'RIGHT', onComplete)
        break
      case 'SLIDE_UP':
        this.playSlideIn(scene, duration, ease, color, 'UP', onComplete)
        break
      case 'SLIDE_DOWN':
        this.playSlideIn(scene, duration, ease, color, 'DOWN', onComplete)
        break
      case 'ZOOM_IN':
        this.playZoomIn(scene, duration, ease, color, onComplete)
        break
      case 'ZOOM_OUT':
        this.playZoomOut(scene, duration, ease, color, onComplete)
        break
      case 'CIRCLE':
        this.playCircleIn(scene, duration, ease, color, onComplete)
        break
      case 'BLINDS':
        this.playBlindsIn(scene, duration, ease, color, onComplete)
        break
      case 'SQUARE':
        this.playSquareIn(scene, duration, ease, color, onComplete)
        break
      default:
        this.playFadeIn(scene, duration, ease, color, onComplete)
    }
  }

  private playTransitionOut(scene: Phaser.Scene, config: TransitionConfig, onComplete: () => void): void {
    if (!this.transitionMask) {
      onComplete()
      return
    }

    const { width, height } = scene.scale
    const duration = config.duration || 400
    const ease = config.ease || 'Power2.easeInOut'
    const color = config.color || 0x000000

    switch (config.type) {
      case 'FADE':
        this.playFadeOut(scene, duration, ease, color, onComplete)
        break
      case 'SLIDE_LEFT':
        this.playSlideOut(scene, duration, ease, color, 'LEFT', onComplete)
        break
      case 'SLIDE_RIGHT':
        this.playSlideOut(scene, duration, ease, color, 'RIGHT', onComplete)
        break
      case 'SLIDE_UP':
        this.playSlideOut(scene, duration, ease, color, 'UP', onComplete)
        break
      case 'SLIDE_DOWN':
        this.playSlideOut(scene, duration, ease, color, 'DOWN', onComplete)
        break
      case 'ZOOM_IN':
        this.playZoomOut(scene, duration, ease, color, onComplete)
        break
      case 'ZOOM_OUT':
        this.playZoomIn(scene, duration, ease, color, onComplete)
        break
      case 'CIRCLE':
        this.playCircleOut(scene, duration, ease, color, onComplete)
        break
      case 'BLINDS':
        this.playBlindsOut(scene, duration, ease, color, onComplete)
        break
      case 'SQUARE':
        this.playSquareOut(scene, duration, ease, color, onComplete)
        break
      default:
        this.playFadeOut(scene, duration, ease, color, onComplete)
    }
  }

  private playFadeIn(scene: Phaser.Scene, duration: number, ease: string, color: number, onComplete: () => void): void {
    const { width, height } = scene.scale

    this.transitionMask!.fillStyle(color, 0)
    this.transitionMask!.fillRect(0, 0, width, height)

    const tween = scene.tweens.add({
      targets: { alpha: 0 },
      alpha: 1,
      duration,
      ease: ease as any,
      onUpdate: (tween) => {
        const currentAlpha = tween.getValue()
        this.transitionMask!.clear()
        this.transitionMask!.fillStyle(color, currentAlpha)
        this.transitionMask!.fillRect(0, 0, width, height)
      },
      onComplete,
    })

    this.activeTweens.push(tween)
  }

  private playFadeOut(scene: Phaser.Scene, duration: number, ease: string, color: number, onComplete: () => void): void {
    const { width, height } = scene.scale

    this.transitionMask!.fillStyle(color, 1)
    this.transitionMask!.fillRect(0, 0, width, height)

    const tween = scene.tweens.add({
      targets: { alpha: 1 },
      alpha: 0,
      duration,
      ease: ease as any,
      onUpdate: (tween) => {
        const currentAlpha = tween.getValue()
        this.transitionMask!.clear()
        this.transitionMask!.fillStyle(color, currentAlpha)
        this.transitionMask!.fillRect(0, 0, width, height)
      },
      onComplete,
    })

    this.activeTweens.push(tween)
  }

  private playSlideIn(
    scene: Phaser.Scene,
    duration: number,
    ease: string,
    color: number,
    direction: 'LEFT' | 'RIGHT' | 'UP' | 'DOWN',
    onComplete: () => void,
  ): void {
    const { width, height } = scene.scale

    this.transitionMask!.fillStyle(color, 1)

    const tween = scene.tweens.add({
      targets: { progress: 0 },
      progress: 1,
      duration,
      ease: ease as any,
      onUpdate: (tween) => {
        const progress = tween.getValue()
        this.transitionMask!.clear()
        this.transitionMask!.fillStyle(color, 1)

        switch (direction) {
          case 'LEFT':
            this.transitionMask!.fillRect(0, 0, width * progress, height)
            break
          case 'RIGHT':
            this.transitionMask!.fillRect(width * (1 - progress), 0, width * progress, height)
            break
          case 'UP':
            this.transitionMask!.fillRect(0, 0, width, height * progress)
            break
          case 'DOWN':
            this.transitionMask!.fillRect(0, height * (1 - progress), width, height * progress)
            break
        }
      },
      onComplete,
    })

    this.activeTweens.push(tween)
  }

  private playSlideOut(
    scene: Phaser.Scene,
    duration: number,
    ease: string,
    color: number,
    direction: 'LEFT' | 'RIGHT' | 'UP' | 'DOWN',
    onComplete: () => void,
  ): void {
    const { width, height } = scene.scale

    this.transitionMask!.fillStyle(color, 1)

    const tween = scene.tweens.add({
      targets: { progress: 1 },
      progress: 0,
      duration,
      ease: ease as any,
      onUpdate: (tween) => {
        const progress = tween.getValue()
        this.transitionMask!.clear()
        this.transitionMask!.fillStyle(color, 1)

        switch (direction) {
          case 'LEFT':
            this.transitionMask!.fillRect(0, 0, width * progress, height)
            break
          case 'RIGHT':
            this.transitionMask!.fillRect(width * (1 - progress), 0, width * progress, height)
            break
          case 'UP':
            this.transitionMask!.fillRect(0, 0, width, height * progress)
            break
          case 'DOWN':
            this.transitionMask!.fillRect(0, height * (1 - progress), width, height * progress)
            break
        }
      },
      onComplete,
    })

    this.activeTweens.push(tween)
  }

  private playZoomIn(scene: Phaser.Scene, duration: number, ease: string, color: number, onComplete: () => void): void {
    const { width, height } = scene.scale
    const centerX = width / 2
    const centerY = height / 2
    const maxRadius = Math.sqrt(width * width + height * height) / 2

    this.transitionMask!.fillStyle(color, 1)

    const tween = scene.tweens.add({
      targets: { radius: 0 },
      radius: maxRadius,
      duration,
      ease: ease as any,
      onUpdate: (tween) => {
        const currentRadius = tween.getValue()
        this.transitionMask!.clear()
        this.transitionMask!.fillStyle(color, 1)
        this.transitionMask!.fillCircle(centerX, centerY, currentRadius)
      },
      onComplete,
    })

    this.activeTweens.push(tween)
  }

  private playZoomOut(scene: Phaser.Scene, duration: number, ease: string, color: number, onComplete: () => void): void {
    const { width, height } = scene.scale
    const centerX = width / 2
    const centerY = height / 2
    const maxRadius = Math.sqrt(width * width + height * height) / 2

    this.transitionMask!.fillStyle(color, 1)

    const tween = scene.tweens.add({
      targets: { radius: maxRadius },
      radius: 0,
      duration,
      ease: ease as any,
      onUpdate: (tween) => {
        const currentRadius = tween.getValue()
        this.transitionMask!.clear()
        this.transitionMask!.fillStyle(color, 1)
        this.transitionMask!.fillCircle(centerX, centerY, currentRadius)
      },
      onComplete,
    })

    this.activeTweens.push(tween)
  }

  private playCircleIn(scene: Phaser.Scene, duration: number, ease: string, color: number, onComplete: () => void): void {
    logger.log(`[SceneManager] playCircleIn started, duration: ${duration}`)
    
    const { width, height } = scene.scale
    const centerX = width / 2
    const centerY = height / 2
    const maxRadius = Math.max(width, height) / 2 * 1.5

    this.transitionMask!.fillStyle(color, 1)

    const tween = scene.tweens.add({
      targets: { radius: 0 },
      radius: maxRadius,
      duration,
      ease: ease as any,
      onUpdate: (tween) => {
        const currentRadius = tween.getValue()
        this.transitionMask!.clear()
        this.transitionMask!.fillStyle(color, 1)
        this.transitionMask!.fillCircle(centerX, centerY, currentRadius)
      },
      onComplete: () => {
        logger.log('[SceneManager] playCircleIn completed')
        onComplete()
      },
    })

    this.activeTweens.push(tween)
  }

  private playCircleOut(scene: Phaser.Scene, duration: number, ease: string, color: number, onComplete: () => void): void {
    const { width, height } = scene.scale
    const centerX = width / 2
    const centerY = height / 2
    const maxRadius = Math.max(width, height) / 2 * 1.5

    this.transitionMask!.fillStyle(color, 1)

    const tween = scene.tweens.add({
      targets: { radius: maxRadius },
      radius: 0,
      duration,
      ease: ease as any,
      onUpdate: (tween) => {
        const currentRadius = tween.getValue()
        this.transitionMask!.clear()
        this.transitionMask!.fillStyle(color, 1)
        this.transitionMask!.fillCircle(centerX, centerY, currentRadius)
      },
      onComplete,
    })

    this.activeTweens.push(tween)
  }

  private playBlindsIn(scene: Phaser.Scene, duration: number, ease: string, color: number, onComplete: () => void): void {
    const { width, height } = scene.scale
    const blindsCount = 8
    const blindHeight = height / blindsCount

    this.transitionMask!.fillStyle(color, 1)

    const tween = scene.tweens.add({
      targets: { progress: 0 },
      progress: 1,
      duration,
      ease: ease as any,
      onUpdate: (tween) => {
        const progress = tween.getValue()
        this.transitionMask!.clear()
        this.transitionMask!.fillStyle(color, 1)

        for (let i = 0; i < blindsCount; i++) {
          const y = i * blindHeight
          const currentHeight = blindHeight * progress
          this.transitionMask!.fillRect(0, y + (blindHeight - currentHeight) / 2, width, currentHeight)
        }
      },
      onComplete,
    })

    this.activeTweens.push(tween)
  }

  private playBlindsOut(scene: Phaser.Scene, duration: number, ease: string, color: number, onComplete: () => void): void {
    const { width, height } = scene.scale
    const blindsCount = 8
    const blindHeight = height / blindsCount

    this.transitionMask!.fillStyle(color, 1)

    const tween = scene.tweens.add({
      targets: { progress: 1 },
      progress: 0,
      duration,
      ease: ease as any,
      onUpdate: (tween) => {
        const progress = tween.getValue()
        this.transitionMask!.clear()
        this.transitionMask!.fillStyle(color, 1)

        for (let i = 0; i < blindsCount; i++) {
          const y = i * blindHeight
          const currentHeight = blindHeight * progress
          this.transitionMask!.fillRect(0, y + (blindHeight - currentHeight) / 2, width, currentHeight)
        }
      },
      onComplete,
    })

    this.activeTweens.push(tween)
  }

  private playSquareIn(scene: Phaser.Scene, duration: number, ease: string, color: number, onComplete: () => void): void {
    const { width, height } = scene.scale
    const centerX = width / 2
    const centerY = height / 2
    const maxRadius = Math.sqrt(width * width + height * height) / 2

    this.transitionMask!.fillStyle(color, 1)

    const tween = scene.tweens.add({
      targets: { radius: 0 },
      radius: maxRadius,
      duration,
      ease: ease as any,
      onUpdate: (tween) => {
        const currentRadius = tween.getValue()
        this.transitionMask!.clear()
        this.transitionMask!.fillStyle(color, 1)
        this.transitionMask!.fillRect(centerX - currentRadius, centerY - currentRadius, currentRadius * 2, currentRadius * 2)
      },
      onComplete,
    })

    this.activeTweens.push(tween)
  }

  private playSquareOut(scene: Phaser.Scene, duration: number, ease: string, color: number, onComplete: () => void): void {
    const { width, height } = scene.scale
    const centerX = width / 2
    const centerY = height / 2
    const maxRadius = Math.sqrt(width * width + height * height) / 2

    this.transitionMask!.fillStyle(color, 1)

    const tween = scene.tweens.add({
      targets: { radius: maxRadius },
      radius: 0,
      duration,
      ease: ease as any,
      onUpdate: (tween) => {
        const currentRadius = tween.getValue()
        this.transitionMask!.clear()
        this.transitionMask!.fillStyle(color, 1)
        this.transitionMask!.fillRect(centerX - currentRadius, centerY - currentRadius, currentRadius * 2, currentRadius * 2)
      },
      onComplete,
    })

    this.activeTweens.push(tween)
  }

  private cleanupTransition(): void {
    if (this.transitionMask) {
      this.transitionMask.destroy()
      this.transitionMask = null
    }
    this.activeTweens = []
  }

  public getCurrentScene(): Phaser.Scene | null {
    if (!this.game) return null
    return this.game.scene.getScene(this.game.scene.scenes[0].scene.key)
  }

  public isSceneTransitioning(): boolean {
    return this.isTransitioning
  }

  public setDefaultTransition(config: TransitionConfig): void {
    this.defaultTransitionConfig = config
  }

  public getDefaultTransition(): TransitionConfig {
    return { ...this.defaultTransitionConfig }
  }

  public cancelTransition(): void {
    if (!this.isTransitioning) {
      logger.log('No active transition to cancel')
      return
    }

    logger.log('Cancelling scene transition')

    // 停止所有活跃的补间动画
    this.activeTweens.forEach((tween) => {
      if (tween.isActive()) {
        tween.stop()
      }
    })

    // 清空活跃补间数组
    this.activeTweens = []

    // 清理过渡遮罩
    this.cleanupTransition()

    // 重置过渡状态
    this.isTransitioning = false

    logger.log('Scene transition cancelled successfully')
  }
}

export const sceneManager = SceneManager.getInstance()

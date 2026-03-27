import TutorialManager from '../managers/TutorialManager'
import { TUTORIAL_CONFIGS, FIRST_TIME_TUTORIALS } from '../config/tutorial.config'
import { dataManager } from '../utils/DataManager'
import { logger } from '@utils/Logger'

export class TutorialController {
  private static instance: TutorialController
  private tutorialManager: TutorialManager | null = null
  private currentScene: Phaser.Scene | null = null

  private constructor() {}

  public static getInstance(): TutorialController {
    if (!TutorialController.instance) {
      TutorialController.instance = new TutorialController()
    }
    return TutorialController.instance
  }

  public setScene(scene: Phaser.Scene): void {
    this.currentScene = scene
    if (!this.tutorialManager && scene) {
      this.tutorialManager = new TutorialManager(scene)
    }
  }

  public startLevelTutorial(chapter: number, level: number): void {
    if (!this.tutorialManager || !this.currentScene) return

    const levelKey = `${chapter}-${level}`
    const tutorialId = `level_${levelKey}`

    if (this.isTutorialCompleted(tutorialId)) {
      return
    }

    const tutorialConfig = TUTORIAL_CONFIGS[levelKey as keyof typeof TUTORIAL_CONFIGS]
    if (!tutorialConfig) return

    const steps = tutorialConfig.map(step => ({
      ...step,
      onComplete: () => {
        if (step.onComplete) step.onComplete()
      }
    }))

    this.tutorialManager.startTutorial(steps)
  }

  public showFirstTimeTutorial(system: 'talent' | 'material' | 'enchant'): void {
    if (!this.tutorialManager || !this.currentScene) return

    const tutorialId = `firsttime_${system}`

    if (this.isTutorialCompleted(tutorialId)) {
      return
    }

    const tutorialConfig = FIRST_TIME_TUTORIALS[system]
    if (!tutorialConfig) return

    const steps = tutorialConfig.map(step => ({
      ...step,
      onComplete: () => {
        if (step.onComplete) step.onComplete()
      }
    }))

    this.tutorialManager.startTutorial(steps)
  }

  public checkAndShowSystemUnlock(system: 'talent' | 'material' | 'enchant'): void {
    const tutorialId = `firsttime_${system}`

    if (!this.isTutorialCompleted(tutorialId)) {
      this.showFirstTimeTutorial(system)
    }
  }

  public completeTutorial(tutorialId: string): void {
    const tutorialData = dataManager.getTutorialData()

    if (!tutorialData.completedTutorials.includes(tutorialId)) {
      tutorialData.completedTutorials.push(tutorialId)
      dataManager.updateTutorialData(tutorialData)
      logger.log(`[TutorialController] Tutorial ${tutorialId} completed`)
    }
  }

  public isTutorialCompleted(tutorialId: string): boolean {
    const tutorialData = dataManager.getTutorialData()
    return tutorialData.completedTutorials.includes(tutorialId)
  }

  public skipCurrentTutorial(): void {
    if (this.tutorialManager) {
      this.tutorialManager.skipTutorial()
    }
  }

  public isTutorialActive(): boolean {
    return this.tutorialManager ? this.tutorialManager.isActive() : false
  }

  public completeCurrentTutorial(): void {
    if (this.tutorialManager && this.currentScene) {
      const tutorialData = dataManager.getTutorialData()

      if (tutorialData.currentTutorial && !tutorialData.completedTutorials.includes(tutorialData.currentTutorial)) {
        tutorialData.completedTutorials.push(tutorialData.currentTutorial)
        dataManager.updateTutorialData(tutorialData)
      }

      this.tutorialManager.skipTutorial()
    }
  }

  public resetAllTutorials(): void {
    const tutorialData = dataManager.getTutorialData()
    tutorialData.completedTutorials = []
    tutorialData.currentTutorial = null
    tutorialData.skipTutorial = false
    dataManager.updateTutorialData(tutorialData)
    console.log('[TutorialController] All tutorials reset')
  }

  public setSkipTutorial(skip: boolean): void {
    const tutorialData = dataManager.getTutorialData()
    tutorialData.skipTutorial = skip
    dataManager.updateTutorialData(tutorialData)
  }

  public shouldSkipTutorial(): boolean {
    const tutorialData = dataManager.getTutorialData()
    return tutorialData.skipTutorial
  }

  public getCompletedTutorials(): string[] {
    const tutorialData = dataManager.getTutorialData()
    return [...tutorialData.completedTutorials]
  }

  public getTutorialProgress(): { completed: number; total: number } {
    const allTutorialIds = [
      'level_1-1',
      'level_1-2',
      'level_1-3',
      'firsttime_talent',
      'firsttime_material',
      'firsttime_enchant',
    ]

    const completed = this.getCompletedTutorials().filter(id => allTutorialIds.includes(id)).length

    return {
      completed,
      total: allTutorialIds.length,
    }
  }
}

export const tutorialController = TutorialController.getInstance()

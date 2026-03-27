/**
 * 引导管理器
 * 管理新手引导的触发、完成状态和持久化
 */
import { GuideCompletionState, DEFAULT_GUIDE_COMPLETION_STATE } from '@config/guide.config'
import { logger } from '@utils/Logger'

class GuideManager {
  private completionState: GuideCompletionState
  private readonly STORAGE_KEY = 'guide_completion_state'

  constructor() {
    this.completionState = this.loadCompletionState()
  }

  /**
   * 加载引导完成状态
   */
  private loadCompletionState(): GuideCompletionState {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY)
      if (saved) {
        return JSON.parse(saved)
      }
    } catch (error) {
      logger.error('Failed to load guide completion state:', error)
    }
    return JSON.parse(JSON.stringify(DEFAULT_GUIDE_COMPLETION_STATE))
  }

  /**
   * 保存引导完成状态
   */
  private saveCompletionState(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.completionState))
    } catch (error) {
      logger.error('Failed to save guide completion state:', error)
    }
  }

  /**
   * 检查关卡引导是否已完成
   */
  public isLevelGuideCompleted(levelId: string): boolean {
    switch (levelId) {
      case '1-1':
        return this.completionState.guide_1_1
      case '1-2':
        return this.completionState.guide_1_2
      case '1-3':
        return this.completionState.guide_1_3
      default:
        return true
    }
  }

  /**
   * 标记关卡引导已完成
   */
  public markLevelGuideCompleted(levelId: string): void {
    switch (levelId) {
      case '1-1':
        this.completionState.guide_1_1 = true
        break
      case '1-2':
        this.completionState.guide_1_2 = true
        break
      case '1-3':
        this.completionState.guide_1_3 = true
        break
    }
    this.saveCompletionState()
  }

  /**
   * 检查系统提示是否已显示
   */
  public isSystemTipShown(tipId: string): boolean {
    return this.completionState.system_tips[tipId as keyof typeof this.completionState.system_tips] || false
  }

  /**
   * 标记系统提示已显示
   */
  public markSystemTipShown(tipId: string): void {
    if (this.completionState.system_tips.hasOwnProperty(tipId)) {
      this.completionState.system_tips[tipId as keyof typeof this.completionState.system_tips] = true
      this.saveCompletionState()
    }
  }

  /**
   * 检查是否应该显示骰子锁定提示
   */
  public shouldShowDiceLockTip(): boolean {
    return !this.isSystemTipShown('dice_lock')
  }

  /**
   * 检查是否应该显示材质系统提示
   */
  public shouldShowMaterialSystemTip(): boolean {
    return !this.isSystemTipShown('material_system')
  }

  /**
   * 检查是否应该显示附魔系统提示
   */
  public shouldShowEnchantSystemTip(): boolean {
    return !this.isSystemTipShown('enchant_system')
  }

  /**
   * 检查是否应该显示天赋树提示
   */
  public shouldShowTalentTreeTip(): boolean {
    return !this.isSystemTipShown('talent_tree')
  }

  /**
   * 检查是否应该显示精英关提示
   */
  public shouldShowEliteLevelTip(): boolean {
    return !this.isSystemTipShown('elite_level')
  }

  /**
   * 检查是否应该显示Boss关提示
   */
  public shouldShowBossLevelTip(): boolean {
    return !this.isSystemTipShown('boss_level')
  }

  /**
   * 检查是否应该显示环境效果提示
   */
  public shouldShowEnvironmentEffectTip(chapter: number): boolean {
    const tipId = `environment_effect_chapter_${chapter}`
    return !this.isSystemTipShown(tipId)
  }

  /**
   * 标记环境效果提示已显示
   */
  public markEnvironmentEffectTipShown(chapter: number): void {
    const tipId = `environment_effect_chapter_${chapter}`
    this.markSystemTipShown(tipId)
  }

  /**
   * 重置所有引导状态（用于测试）
   */
  public resetAllGuides(): void {
    this.completionState = JSON.parse(JSON.stringify(DEFAULT_GUIDE_COMPLETION_STATE))
    this.saveCompletionState()
    console.log('All guide states have been reset')
  }

  /**
   * 获取当前引导完成状态
   */
  public getCompletionState(): GuideCompletionState {
    return JSON.parse(JSON.stringify(this.completionState))
  }

  /**
   * 设置引导完成状态（用于测试）
   */
  public setCompletionState(state: GuideCompletionState): void {
    this.completionState = state
    this.saveCompletionState()
  }
}

// 导出单例
export const guideManager = new GuideManager()

/**
 * 敌人AI系统
 * 实现不同类型的敌人AI，包括普通、精英、Boss AI
 */

import { EnemyInstance, PlayerBattleData, EnemyType, BattleState } from '../types/BattleTypes'
import { EventManager } from '../managers/EventManager'

/**
 * AI决策结果接口
 */
export interface AIDecision {
  enemy_id: string
  action_type: 'ATTACK' | 'SKILL' | 'BUFF' | 'DEBUFF'
  target_id?: string
  skill_id?: string
  damage?: number
  heal?: number
  buff?: string
  debuff?: string
}

/**
 * 技能配置接口
 */
export interface SkillConfig {
  skill_id: string
  skill_name: string
  skill_type: 'ATTACK' | 'BUFF' | 'DEBUFF' | 'HEAL'
  cooldown: number
  damage?: number
  heal?: number
  buff?: string
  debuff?: string
  buff_duration?: number
  debuff_duration?: number
}

/**
 * 敌人AI类
 */
export class EnemyAI {
  private eventManager: EventManager
  private skillConfigs: Map<string, SkillConfig>
  private battleState: BattleState | null = null

  constructor(eventManager: EventManager) {
    this.eventManager = eventManager
    this.skillConfigs = new Map()
    this.initSkillConfigs()
  }

  public setBattleState(state: BattleState): void {
    this.battleState = state
  }

  /**
   * 初始化技能配置
   */
  private initSkillConfigs(): void {
    // 第1章技能
    this.skillConfigs.set('SK001', {
      skill_id: 'SK001',
      skill_name: '骰子诅咒',
      skill_type: 'DEBUFF',
      cooldown: 3,
      debuff: 'DICE_CURSE',
      debuff_duration: 2,
    })

    this.skillConfigs.set('SK004', {
      skill_id: 'SK004',
      skill_name: '战吼',
      skill_type: 'BUFF',
      cooldown: 4,
      buff: 'ATK_UP',
      buff_duration: 2,
    })

    this.skillConfigs.set('SK005', {
      skill_id: 'SK005',
      skill_name: '召唤哥布林',
      skill_type: 'ATTACK',
      cooldown: 5,
      damage: 10,
    })

    this.skillConfigs.set('SK006', {
      skill_id: 'SK006',
      skill_name: '毒液喷吐',
      skill_type: 'DEBUFF',
      cooldown: 3,
      debuff: 'POISON',
      debuff_duration: 3,
    })

    this.skillConfigs.set('SK007', {
      skill_id: 'SK007',
      skill_name: '狂暴',
      skill_type: 'BUFF',
      cooldown: 6,
      buff: 'ATK_UP',
      buff_duration: 3,
    })

    // 第2章技能
    this.skillConfigs.set('SK008', {
      skill_id: 'SK008',
      skill_name: '蛛网缠绕',
      skill_type: 'DEBUFF',
      cooldown: 3,
      debuff: 'ROOT',
      debuff_duration: 2,
    })

    this.skillConfigs.set('SK009', {
      skill_id: 'SK009',
      skill_name: '加固护甲',
      skill_type: 'BUFF',
      cooldown: 4,
      buff: 'DEF_UP',
      buff_duration: 2,
    })

    this.skillConfigs.set('SK010', {
      skill_id: 'SK010',
      skill_name: '毒刺',
      skill_type: 'ATTACK',
      cooldown: 2,
      damage: 15,
    })

    this.skillConfigs.set('SK011', {
      skill_id: 'SK011',
      skill_name: '缠绕',
      skill_type: 'DEBUFF',
      cooldown: 3,
      debuff: 'ROOT',
      debuff_duration: 2,
    })

    this.skillConfigs.set('SK012', {
      skill_id: 'SK012',
      skill_name: '剧毒',
      skill_type: 'DEBUFF',
      cooldown: 4,
      debuff: 'POISON',
      debuff_duration: 3,
    })

    // 第3章技能
    this.skillConfigs.set('SK013', {
      skill_id: 'SK013',
      skill_name: '火焰斩',
      skill_type: 'ATTACK',
      cooldown: 2,
      damage: 20,
    })

    this.skillConfigs.set('SK014', {
      skill_id: 'SK014',
      skill_name: '燃烧光环',
      skill_type: 'DEBUFF',
      cooldown: 4,
      debuff: 'BURN',
      debuff_duration: 3,
    })

    this.skillConfigs.set('SK015', {
      skill_id: 'SK015',
      skill_name: '烈焰风暴',
      skill_type: 'ATTACK',
      cooldown: 5,
      damage: 25,
    })

    this.skillConfigs.set('SK016', {
      skill_id: 'SK016',
      skill_name: '火焰护盾',
      skill_type: 'BUFF',
      cooldown: 4,
      buff: 'FIRE_SHIELD',
      buff_duration: 2,
    })

    this.skillConfigs.set('SK017', {
      skill_id: 'SK017',
      skill_name: '爆裂',
      skill_type: 'ATTACK',
      cooldown: 3,
      damage: 30,
    })

    // 第4章技能
    this.skillConfigs.set('SK018', {
      skill_id: 'SK018',
      skill_name: '冰冻射线',
      skill_type: 'DEBUFF',
      cooldown: 3,
      debuff: 'FREEZE',
      debuff_duration: 2,
    })

    this.skillConfigs.set('SK019', {
      skill_id: 'SK019',
      skill_name: '寒冰护盾',
      skill_type: 'BUFF',
      cooldown: 4,
      buff: 'DEF_UP',
      buff_duration: 2,
    })

    this.skillConfigs.set('SK020', {
      skill_id: 'SK020',
      skill_name: '冰锥',
      skill_type: 'ATTACK',
      cooldown: 2,
      damage: 18,
    })

    this.skillConfigs.set('SK021', {
      skill_id: 'SK021',
      skill_name: '冰息',
      skill_type: 'DEBUFF',
      cooldown: 4,
      debuff: 'FREEZE',
      debuff_duration: 2,
    })

    this.skillConfigs.set('SK022', {
      skill_id: 'SK022',
      skill_name: '暴风雪',
      skill_type: 'ATTACK',
      cooldown: 5,
      damage: 28,
    })

    // 第5章技能
    this.skillConfigs.set('SK023', {
      skill_id: 'SK023',
      skill_name: '虚空撕裂',
      skill_type: 'ATTACK',
      cooldown: 2,
      damage: 22,
    })

    this.skillConfigs.set('SK024', {
      skill_id: 'SK024',
      skill_name: '暗影召唤',
      skill_type: 'ATTACK',
      cooldown: 4,
      damage: 20,
    })

    this.skillConfigs.set('SK025', {
      skill_id: 'SK025',
      skill_name: '深渊凝视',
      skill_type: 'DEBUFF',
      cooldown: 3,
      debuff: 'FEAR',
      debuff_duration: 2,
    })

    this.skillConfigs.set('SK026', {
      skill_id: 'SK026',
      skill_name: '暗影打击',
      skill_type: 'ATTACK',
      cooldown: 2,
      damage: 25,
    })

    this.skillConfigs.set('SK027', {
      skill_id: 'SK027',
      skill_name: '死亡诅咒',
      skill_type: 'DEBUFF',
      cooldown: 4,
      debuff: 'DEATH_CURSE',
      debuff_duration: 3,
    })

    this.skillConfigs.set('SK028', {
      skill_id: 'SK028',
      skill_name: '虚空爆发',
      skill_type: 'ATTACK',
      cooldown: 5,
      damage: 35,
    })
  }

  /**
   * 执行敌人AI决策
   */
  public async executeEnemyTurn(
    enemy: EnemyInstance,
    player: PlayerBattleData,
    allEnemies: EnemyInstance[]
  ): Promise<AIDecision> {
    if (!enemy.is_alive) {
      throw new Error('Enemy is not alive')
    }

    // 根据敌人类型执行不同的AI逻辑
    let decision: AIDecision

    switch (enemy.type) {
      case EnemyType.NORMAL:
        decision = this.executeNormalEnemyAI(enemy, player)
        break
      case EnemyType.ELITE:
        decision = this.executeEliteEnemyAI(enemy, player, allEnemies)
        break
      case EnemyType.BOSS:
        decision = this.executeBossAI(enemy, player, allEnemies)
        break
      default:
        decision = this.executeNormalEnemyAI(enemy, player)
    }

    // 执行决策
    await this.executeDecision(decision, enemy, player, allEnemies)

    return decision
  }

  /**
   * 执行普通敌人AI
   */
  private executeNormalEnemyAI(
    enemy: EnemyInstance,
    _player: PlayerBattleData
  ): AIDecision {
    // 普通敌人每回合普通攻击
    const decision: AIDecision = {
      enemy_id: enemy.enemy_id,
      action_type: 'ATTACK',
      damage: enemy.atk,
    }

    // 触发敌人攻击事件
    this.eventManager.emit('ENEMY_ATTACK', {
      enemy_id: enemy.enemy_id,
      target_id: 'PLAYER',
      damage: enemy.atk,
    })

    return decision
  }

  /**
   * 执行精英敌人AI
   */
  private executeEliteEnemyAI(
    enemy: EnemyInstance,
    player: PlayerBattleData,
    allEnemies: EnemyInstance[]
  ): AIDecision {
    // 精英敌人每3回合释放技能
    const currentRound = this.getCurrentRound()
    const shouldUseSkill = currentRound % 3 === 0

    if (shouldUseSkill && enemy.skills.length > 0) {
      // 检查是否有可用的技能
      const availableSkill = this.getAvailableSkill(enemy)
      if (availableSkill) {
        return this.useSkill(enemy, availableSkill, player, allEnemies)
      }
    }

    // 普通攻击
    const decision: AIDecision = {
      enemy_id: enemy.enemy_id,
      action_type: 'ATTACK',
      damage: enemy.atk,
    }

    // 触发敌人攻击事件
    this.eventManager.emit('ENEMY_ATTACK', {
      enemy_id: enemy.enemy_id,
      target_id: 'PLAYER',
      damage: enemy.atk,
    })

    return decision
  }

  /**
   * 执行Boss AI
   */
  private executeBossAI(
    enemy: EnemyInstance,
    player: PlayerBattleData,
    allEnemies: EnemyInstance[]
  ): AIDecision {
    // Boss有3个阶段
    const hpPercent = enemy.hp / enemy.max_hp
    let phase = 1

    if (hpPercent <= 0.3) {
      phase = 3
    } else if (hpPercent <= 0.6) {
      phase = 2
    }

    // 更新Boss阶段
    if (phase !== enemy.boss_phase) {
      this.eventManager.emit('BOSS_PHASE_CHANGED', {
        enemy_id: enemy.enemy_id,
        old_phase: enemy.boss_phase,
        new_phase: phase,
      })
      enemy.boss_phase = phase
    }

    // 根据阶段执行不同的AI逻辑
    switch (phase) {
      case 1:
        return this.executeBossPhase1(enemy, player)
      case 2:
        return this.executeBossPhase2(enemy, player, allEnemies)
      case 3:
        return this.executeBossPhase3(enemy, player, allEnemies)
      default:
        return this.executeBossPhase1(enemy, player)
    }
  }

  /**
   * Boss阶段1：普通攻击
   */
  private executeBossPhase1(
    enemy: EnemyInstance,
    _player: PlayerBattleData
  ): AIDecision {
    const decision: AIDecision = {
      enemy_id: enemy.enemy_id,
      action_type: 'ATTACK',
      damage: enemy.atk,
    }

    // 触发Boss攻击事件
    this.eventManager.emit('BOSS_ATTACK', {
      enemy_id: enemy.enemy_id,
      phase: 1,
      damage: enemy.atk,
    })

    return decision
  }

  /**
   * Boss阶段2：普通攻击 + 特殊技能
   */
  private executeBossPhase2(
    enemy: EnemyInstance,
    player: PlayerBattleData,
    allEnemies: EnemyInstance[]
  ): AIDecision {
    // 50%概率使用技能
    if (Math.random() < 0.5 && enemy.skills.length > 0) {
      const availableSkill = this.getAvailableSkill(enemy)
      if (availableSkill) {
        return this.useSkill(enemy, availableSkill, player, allEnemies)
      }
    }

    // 普通攻击
    const decision: AIDecision = {
      enemy_id: enemy.enemy_id,
      action_type: 'ATTACK',
      damage: Math.floor(enemy.atk * 1.2), // 阶段2攻击力提升20%
    }

    // 触发Boss攻击事件
    this.eventManager.emit('BOSS_ATTACK', {
      enemy_id: enemy.enemy_id,
      phase: 2,
      damage: decision.damage,
    })

    return decision
  }

  /**
   * Boss阶段3：狂暴状态
   */
  private executeBossPhase3(
    enemy: EnemyInstance,
    player: PlayerBattleData,
    allEnemies: EnemyInstance[]
  ): AIDecision {
    // 70%概率使用技能
    if (Math.random() < 0.7 && enemy.skills.length > 0) {
      const availableSkill = this.getAvailableSkill(enemy)
      if (availableSkill) {
        return this.useSkill(enemy, availableSkill, player, allEnemies)
      }
    }

    // 狂暴攻击
    const decision: AIDecision = {
      enemy_id: enemy.enemy_id,
      action_type: 'ATTACK',
      damage: Math.floor(enemy.atk * 1.5), // 阶段3攻击力提升50%
    }

    // 触发Boss狂暴攻击事件
    this.eventManager.emit('BOSS_BERSERK', {
      enemy_id: enemy.enemy_id,
      phase: 3,
      damage: decision.damage,
    })

    return decision
  }

  /**
   * 使用技能
   */
  private useSkill(
    enemy: EnemyInstance,
    skillId: string,
    _player: PlayerBattleData,
    _allEnemies: EnemyInstance[]
  ): AIDecision {
    const skillConfig = this.skillConfigs.get(skillId)
    if (!skillConfig) {
      throw new Error(`Skill not found: ${skillId}`)
    }

    // 设置技能冷却
    enemy.skill_cooldowns[skillId] = skillConfig.cooldown

    const decision: AIDecision = {
      enemy_id: enemy.enemy_id,
      action_type: skillConfig.skill_type === 'HEAL' ? 'SKILL' : skillConfig.skill_type,
      skill_id: skillId,
      damage: skillConfig.damage,
      heal: skillConfig.heal,
      buff: skillConfig.buff,
      debuff: skillConfig.debuff,
    }

    // 触发技能使用事件
    this.eventManager.emit('ENEMY_SKILL_USED', {
      enemy_id: enemy.enemy_id,
      skill_id: skillId,
      skill_name: skillConfig.skill_name,
      skill_type: skillConfig.skill_type,
    })

    return decision
  }

  /**
   * 获取可用的技能
   */
  private getAvailableSkill(enemy: EnemyInstance): string | null {
    for (const skillId of enemy.skills) {
      if (enemy.skill_cooldowns[skillId] === 0) {
        return skillId
      }
    }
    return null
  }

  /**
   * 执行决策
   */
  private async executeDecision(
    decision: AIDecision,
    _enemy: EnemyInstance,
    _player: PlayerBattleData,
    _allEnemies: EnemyInstance[]
  ): Promise<void> {
    switch (decision.action_type) {
      case 'ATTACK':
        // 攻击逻辑由外部处理
        break
      case 'SKILL':
        // 技能逻辑由外部处理
        break
      case 'BUFF':
        // Buff逻辑由外部处理
        break
      case 'DEBUFF':
        // Debuff逻辑由外部处理
        break
    }
  }

  /**
   * 获取当前回合数
   */
  private getCurrentRound(): number {
    return this.battleState?.current_round || 1
  }

  /**
   * 获取技能配置
   */
  public getSkillConfig(skillId: string): SkillConfig | null {
    return this.skillConfigs.get(skillId) || null
  }

  /**
   * 获取所有技能配置
   */
  public getAllSkillConfigs(): Map<string, SkillConfig> {
    return this.skillConfigs
  }
}

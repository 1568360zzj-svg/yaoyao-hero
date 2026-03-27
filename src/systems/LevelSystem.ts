import { logger } from '@utils/Logger'

export interface ChapterConfig {
  chapter: number
  name: string
  description: string
  levels: LevelConfig[]
  unlockRequirement: { chapter: number; level: number }
  environment: EnvironmentType
  boss?: BossConfig
}

export interface LevelConfig {
  level: number
  name: string
  description: string
  difficulty: 1 | 2 | 3 | 4 | 5
  waves: WaveConfig[]
  rewards: LevelRewards
  specialRules?: SpecialRule[]
}

export interface WaveConfig {
  waveNumber: number
  enemies: EnemySpawnConfig[]
  spawnDelay: number
  isBossWave: boolean
  environmentEffects?: EnvironmentEffect[]
}

export interface EnemySpawnConfig {
  enemyId: string
  count: number
  delay: number
  position?: { x: number; y: number }
  aiBehavior?: string
}

export interface LevelRewards {
  baseGold: number
  baseExp: number
  bonusGold: number
  bonusExp: number
  gems?: number
  items?: string[]
}

export interface SpecialRule {
  type: 'TIME_LIMIT' | 'NO_HEALING' | 'ENHANCED_ENEMIES' | 'REDUCED_REROLLS'
  value: number
  description: string
}

export interface BossConfig {
  id: string
  name: string
  hp: number
  attack: number
  defense: number
  phases: BossPhase[]
  skills: BossSkill[]
}

export interface BossPhase {
  phaseNumber: number
  hpThreshold: number
  behaviorChanges: BehaviorChange[]
  newSkills?: string[]
  environmentEffects?: EnvironmentEffect[]
}

export interface BehaviorChange {
  type: 'AGGRESSION' | 'SPEED' | 'DEFENSE' | 'ATTACK_PATTERN'
  value: number
}

export enum EnvironmentType {
  NORMAL = 'NORMAL',
  FIRE = 'FIRE',
  ICE = 'ICE',
  POISON = 'POISON',
  DARK = 'DARK',
}

export interface EnvironmentEffect {
  type: EnvironmentType
  name: string
  description: string
  damageModifier: number
  defenseModifier: number
  specialEffect?: string
}

export class LevelSystem {
  private chapters: Map<number, ChapterConfig> = new Map()
  private currentChapter: number = 1
  private currentLevel: number = 1
  private levelCallbacks: Map<string, ((...args: any[]) => void)[]> = new Map()

  constructor() {
    this.initializeChapters()
  }

  private initializeChapters(): void {
    this.chapters.set(1, this.createChapter1())
    this.chapters.set(2, this.createChapter2())
    this.chapters.set(3, this.createChapter3())
    this.chapters.set(4, this.createChapter4())
    this.chapters.set(5, this.createChapter5())
  }

  private createChapter1(): ChapterConfig {
    return {
      chapter: 1,
      name: '第一章：初露锋芒',
      description: '新手教程关卡，熟悉基本战斗机制',
      levels: [
        {
          level: 1,
          name: '初次战斗',
          description: '学习如何投掷骰子和攻击敌人',
          difficulty: 1,
          waves: [
            {
              waveNumber: 1,
              enemies: [
                {
                  enemyId: 'goblin_1',
                  count: 1,
                  delay: 0,
                },
              ],
              spawnDelay: 1000,
              isBossWave: false,
            },
          ],
          rewards: {
            baseGold: 20,
            baseExp: 10,
            bonusGold: 0,
            bonusExp: 0,
          },
        },
        {
          level: 2,
          name: '骰型练习',
          description: '学习如何组成骰型',
          difficulty: 1,
          waves: [
            {
              waveNumber: 1,
              enemies: [
                {
                  enemyId: 'goblin_2',
                  count: 2,
                  delay: 500,
                },
              ],
              spawnDelay: 1000,
              isBossWave: false,
            },
          ],
          rewards: {
            baseGold: 25,
            baseExp: 15,
            bonusGold: 5,
            bonusExp: 3,
          },
        },
        {
          level: 3,
          name: '首次挑战',
          description: '面对第一个小Boss',
          difficulty: 2,
          waves: [
            {
              waveNumber: 1,
              enemies: [
                {
                  enemyId: 'goblin_3',
                  count: 1,
                  delay: 0,
                },
              ],
              spawnDelay: 1000,
              isBossWave: true,
            },
          ],
          rewards: {
            baseGold: 40,
            baseExp: 25,
            bonusGold: 10,
            bonusExp: 5,
            gems: 5,
          },
        },
      ],
      unlockRequirement: { chapter: 0, level: 0 },
      environment: EnvironmentType.NORMAL,
    }
  }

  private createChapter2(): ChapterConfig {
    return {
      chapter: 2,
      name: '第二章：火焰试炼',
      description: '火焰环境挑战，学习应对环境效果',
      levels: [
        {
          level: 1,
          name: '火焰适应',
          description: '适应火焰环境',
          difficulty: 2,
          waves: [
            {
              waveNumber: 1,
              enemies: [
                {
                  enemyId: 'fire_imp_1',
                  count: 2,
                  delay: 0,
                },
              ],
              spawnDelay: 1000,
              isBossWave: false,
              environmentEffects: [
                {
                  type: EnvironmentType.FIRE,
                  name: '火焰灼烧',
                  description: '每回合受到火焰伤害',
                  damageModifier: 0.1,
                  defenseModifier: 0,
                },
              ],
            },
          ],
          rewards: {
            baseGold: 35,
            baseExp: 20,
            bonusGold: 5,
            bonusExp: 3,
          },
        },
        {
          level: 2,
          name: '火焰精英',
          description: '面对火焰精英敌人',
          difficulty: 3,
          waves: [
            {
              waveNumber: 1,
              enemies: [
                {
                  enemyId: 'fire_imp_2',
                  count: 3,
                  delay: 300,
                },
              ],
              spawnDelay: 1000,
              isBossWave: false,
              environmentEffects: [
                {
                  type: EnvironmentType.FIRE,
                  name: '火焰灼烧',
                  description: '每回合受到火焰伤害',
                  damageModifier: 0.15,
                  defenseModifier: 0,
                },
              ],
            },
          ],
          rewards: {
            baseGold: 50,
            baseExp: 30,
            bonusGold: 10,
            bonusExp: 5,
          },
        },
        {
          level: 3,
          name: '火焰领主',
          description: '击败火焰领主',
          difficulty: 4,
          waves: [
            {
              waveNumber: 1,
              enemies: [
                {
                  enemyId: 'fire_boss_1',
                  count: 1,
                  delay: 0,
                },
              ],
              spawnDelay: 1000,
              isBossWave: true,
              environmentEffects: [
                {
                  type: EnvironmentType.FIRE,
                  name: '烈焰地狱',
                  description: '火焰伤害大幅提升',
                  damageModifier: 0.3,
                  defenseModifier: -0.1,
                },
              ],
            },
          ],
          rewards: {
            baseGold: 80,
            baseExp: 50,
            bonusGold: 20,
            bonusExp: 10,
            gems: 10,
          },
        },
      ],
      unlockRequirement: { chapter: 1, level: 3 },
      environment: EnvironmentType.FIRE,
      boss: {
        id: 'fire_boss_1',
        name: '火焰领主',
        hp: 300,
        attack: 25,
        defense: 15,
        phases: [
          {
            phaseNumber: 1,
            hpThreshold: 200,
            behaviorChanges: [
              {
                type: 'AGGRESSION',
                value: 0.3,
              },
            ],
            newSkills: ['fire_burst'],
          },
          {
            phaseNumber: 2,
            hpThreshold: 100,
            behaviorChanges: [
              {
                type: 'AGGRESSION',
                value: 0.5,
              },
              {
                type: 'ATTACK_PATTERN',
                value: 2,
              },
            ],
            newSkills: ['inferno'],
          },
        ],
        skills: [
          {
            id: 'fire_blast',
            name: '火焰冲击',
            damage: 30,
            cooldown: 2,
          },
          {
            id: 'fire_burst',
            name: '火焰爆发',
            damage: 20,
            cooldown: 1,
          },
          {
            id: 'inferno',
            name: '地狱烈焰',
            damage: 50,
            cooldown: 3,
          },
        ],
      },
    }
  }

  private createChapter3(): ChapterConfig {
    return {
      chapter: 3,
      name: '第三章：冰霜考验',
      description: '冰霜环境挑战，应对减速和冻结',
      levels: [
        {
          level: 1,
          name: '冰霜适应',
          description: '适应冰霜环境',
          difficulty: 3,
          waves: [
            {
              waveNumber: 1,
              enemies: [
                {
                  enemyId: 'ice_golem_1',
                  count: 2,
                  delay: 0,
                },
              ],
              spawnDelay: 1000,
              isBossWave: false,
              environmentEffects: [
                {
                  type: EnvironmentType.ICE,
                  name: '冰霜减速',
                  description: '移动速度降低',
                  damageModifier: 0,
                  defenseModifier: 0.1,
                  specialEffect: 'SLOW',
                },
              ],
            },
          ],
          rewards: {
            baseGold: 45,
            baseExp: 25,
            bonusGold: 5,
            bonusExp: 3,
          },
        },
        {
          level: 2,
          name: '冰霜精英',
          description: '面对冰霜精英敌人',
          difficulty: 4,
          waves: [
            {
              waveNumber: 1,
              enemies: [
                {
                  enemyId: 'ice_golem_2',
                  count: 3,
                  delay: 300,
                },
              ],
              spawnDelay: 1000,
              isBossWave: false,
              environmentEffects: [
                {
                  type: EnvironmentType.ICE,
                  name: '冰霜减速',
                  description: '移动速度降低',
                  damageModifier: 0,
                  defenseModifier: 0.15,
                  specialEffect: 'SLOW',
                },
              ],
            },
          ],
          rewards: {
            baseGold: 60,
            baseExp: 35,
            bonusGold: 10,
            bonusExp: 5,
          },
        },
        {
          level: 3,
          name: '冰霜领主',
          description: '击败冰霜领主',
          difficulty: 5,
          waves: [
            {
              waveNumber: 1,
              enemies: [
                {
                  enemyId: 'ice_boss_1',
                  count: 1,
                  delay: 0,
                },
              ],
              spawnDelay: 1000,
              isBossWave: true,
              environmentEffects: [
                {
                  type: EnvironmentType.ICE,
                  name: '绝对零度',
                  description: '大幅减速，有几率冻结',
                  damageModifier: 0,
                  defenseModifier: 0.2,
                  specialEffect: 'FREEZE',
                },
              ],
            },
          ],
          rewards: {
            baseGold: 100,
            baseExp: 60,
            bonusGold: 25,
            bonusExp: 15,
            gems: 15,
          },
        },
      ],
      unlockRequirement: { chapter: 2, level: 3 },
      environment: EnvironmentType.ICE,
      boss: {
        id: 'ice_boss_1',
        name: '冰霜领主',
        hp: 400,
        attack: 30,
        defense: 20,
        phases: [
          {
            phaseNumber: 1,
            hpThreshold: 300,
            behaviorChanges: [
              {
                type: 'DEFENSE',
                value: 10,
              },
            ],
            newSkills: ['ice_shard'],
          },
          {
            phaseNumber: 2,
            hpThreshold: 150,
            behaviorChanges: [
              {
                type: 'SPEED',
                value: 0.5,
              },
            ],
            newSkills: ['blizzard'],
          },
        ],
        skills: [
          {
            id: 'ice_spike',
            name: '冰刺',
            damage: 35,
            cooldown: 2,
          },
          {
            id: 'ice_shard',
            name: '冰片',
            damage: 25,
            cooldown: 1,
          },
          {
            id: 'blizzard',
            name: '暴风雪',
            damage: 60,
            cooldown: 3,
          },
        ],
      },
    }
  }

  private createChapter4(): ChapterConfig {
    return {
      chapter: 4,
      name: '第四章：剧毒迷宫',
      description: '剧毒环境挑战，应对持续伤害',
      levels: [
        {
          level: 1,
          name: '剧毒适应',
          description: '适应剧毒环境',
          difficulty: 4,
          waves: [
            {
              waveNumber: 1,
              enemies: [
                {
                  enemyId: 'poison_spider_1',
                  count: 2,
                  delay: 0,
                },
              ],
              spawnDelay: 1000,
              isBossWave: false,
              environmentEffects: [
                {
                  type: EnvironmentType.POISON,
                  name: '毒素侵蚀',
                  description: '每回合受到毒素伤害',
                  damageModifier: 0.1,
                  defenseModifier: -0.1,
                  specialEffect: 'POISON',
                },
              ],
            },
          ],
          rewards: {
            baseGold: 55,
            baseExp: 30,
            bonusGold: 5,
            bonusExp: 3,
          },
        },
        {
          level: 2,
          name: '剧毒精英',
          description: '面对剧毒精英敌人',
          difficulty: 5,
          waves: [
            {
              waveNumber: 1,
              enemies: [
                {
                  enemyId: 'poison_spider_2',
                  count: 3,
                  delay: 300,
                },
              ],
              spawnDelay: 1000,
              isBossWave: false,
              environmentEffects: [
                {
                  type: EnvironmentType.POISON,
                  name: '毒素侵蚀',
                  description: '每回合受到毒素伤害',
                  damageModifier: 0.15,
                  defenseModifier: -0.15,
                  specialEffect: 'POISON',
                },
              ],
            },
          ],
          rewards: {
            baseGold: 70,
            baseExp: 40,
            bonusGold: 10,
            bonusExp: 5,
          },
        },
        {
          level: 3,
          name: '剧毒领主',
          description: '击败剧毒领主',
          difficulty: 5,
          waves: [
            {
              waveNumber: 1,
              enemies: [
                {
                  enemyId: 'poison_boss_1',
                  count: 1,
                  delay: 0,
                },
              ],
              spawnDelay: 1000,
              isBossWave: true,
              environmentEffects: [
                {
                  type: EnvironmentType.POISON,
                  name: '剧毒地狱',
                  description: '持续伤害大幅提升',
                  damageModifier: 0.25,
                  defenseModifier: -0.2,
                  specialEffect: 'POISON',
                },
              ],
            },
          ],
          rewards: {
            baseGold: 120,
            baseExp: 70,
            bonusGold: 30,
            bonusExp: 20,
            gems: 20,
          },
        },
      ],
      unlockRequirement: { chapter: 3, level: 3 },
      environment: EnvironmentType.POISON,
      boss: {
        id: 'poison_boss_1',
        name: '剧毒领主',
        hp: 500,
        attack: 35,
        defense: 18,
        phases: [
          {
            phaseNumber: 1,
            hpThreshold: 350,
            behaviorChanges: [
              {
                type: 'ATTACK_PATTERN',
                value: 1,
              },
            ],
            newSkills: ['poison_cloud'],
          },
          {
            phaseNumber: 2,
            hpThreshold: 150,
            behaviorChanges: [
              {
                type: 'AGGRESSION',
                value: 0.4,
              },
            ],
            newSkills: ['toxic_explosion'],
          },
        ],
        skills: [
          {
            id: 'poison_bite',
            name: '毒咬',
            damage: 40,
            cooldown: 2,
          },
          {
            id: 'poison_cloud',
            name: '毒云',
            damage: 30,
            cooldown: 2,
          },
          {
            id: 'toxic_explosion',
            name: '剧毒爆炸',
            damage: 70,
            cooldown: 3,
          },
        ],
      },
    }
  }

  private createChapter5(): ChapterConfig {
    return {
      chapter: 5,
      name: '第五章：暗影深渊',
      description: '暗影环境挑战，最终试炼',
      levels: [
        {
          level: 1,
          name: '暗影适应',
          description: '适应暗影环境',
          difficulty: 5,
          waves: [
            {
              waveNumber: 1,
              enemies: [
                {
                  enemyId: 'shadow_wraith_1',
                  count: 2,
                  delay: 0,
                },
              ],
              spawnDelay: 1000,
              isBossWave: false,
              environmentEffects: [
                {
                  type: EnvironmentType.DARK,
                  name: '暗影侵蚀',
                  description: '每回合受到暗影伤害',
                  damageModifier: 0.15,
                  defenseModifier: -0.1,
                  specialEffect: 'DARKNESS',
                },
              ],
            },
          ],
          rewards: {
            baseGold: 65,
            baseExp: 35,
            bonusGold: 5,
            bonusExp: 3,
          },
        },
        {
          level: 2,
          name: '暗影精英',
          description: '面对暗影精英敌人',
          difficulty: 5,
          waves: [
            {
              waveNumber: 1,
              enemies: [
                {
                  enemyId: 'shadow_wraith_2',
                  count: 3,
                  delay: 300,
                },
              ],
              spawnDelay: 1000,
              isBossWave: false,
              environmentEffects: [
                {
                  type: EnvironmentType.DARK,
                  name: '暗影侵蚀',
                  description: '每回合受到暗影伤害',
                  damageModifier: 0.2,
                  defenseModifier: -0.15,
                  specialEffect: 'DARKNESS',
                },
              ],
            },
          ],
          rewards: {
            baseGold: 80,
            baseExp: 45,
            bonusGold: 10,
            bonusExp: 5,
          },
        },
        {
          level: 3,
          name: '暗影领主',
          description: '击败暗影领主',
          difficulty: 5,
          waves: [
            {
              waveNumber: 1,
              enemies: [
                {
                  enemyId: 'dark_boss_1',
                  count: 1,
                  delay: 0,
                },
              ],
              spawnDelay: 1000,
              isBossWave: true,
              environmentEffects: [
                {
                  type: EnvironmentType.DARK,
                  name: '暗影深渊',
                  description: '暗影伤害大幅提升',
                  damageModifier: 0.3,
                  defenseModifier: -0.2,
                  specialEffect: 'DARKNESS',
                },
              ],
            },
          ],
          rewards: {
            baseGold: 150,
            baseExp: 80,
            bonusGold: 40,
            bonusExp: 25,
            gems: 30,
          },
        },
      ],
      unlockRequirement: { chapter: 4, level: 3 },
      environment: EnvironmentType.DARK,
      boss: {
        id: 'dark_boss_1',
        name: '暗影领主',
        hp: 600,
        attack: 40,
        defense: 22,
        phases: [
          {
            phaseNumber: 1,
            hpThreshold: 450,
            behaviorChanges: [
              {
                type: 'AGGRESSION',
                value: 0.3,
              },
              {
                type: 'DEFENSE',
                value: 5,
              },
            ],
            newSkills: ['shadow_strike'],
          },
          {
            phaseNumber: 2,
            hpThreshold: 250,
            behaviorChanges: [
              {
                type: 'SPEED',
                value: 0.6,
              },
              {
                type: 'ATTACK_PATTERN',
                value: 3,
              },
            ],
            newSkills: ['dark_nova'],
          },
        ],
        skills: [
          {
            id: 'dark_blast',
            name: '暗影冲击',
            damage: 45,
            cooldown: 2,
          },
          {
            id: 'shadow_strike',
            name: '暗影突袭',
            damage: 35,
            cooldown: 1,
          },
          {
            id: 'dark_nova',
            name: '暗影新星',
            damage: 80,
            cooldown: 3,
          },
        ],
      },
    }
  }

  public getChapter(chapter: number): ChapterConfig | null {
    return this.chapters.get(chapter) || null
  }

  public getAllChapters(): ChapterConfig[] {
    return Array.from(this.chapters.values())
  }

  public getLevel(chapter: number, level: number): LevelConfig | null {
    const chapterConfig = this.getChapter(chapter)
    if (!chapterConfig) {
      return null
    }
    return chapterConfig.levels.find((l) => l.level === level) || null
  }

  public getCurrentChapter(): ChapterConfig | null {
    return this.getChapter(this.currentChapter)
  }

  public getCurrentLevel(): LevelConfig | null {
    return this.getLevel(this.currentChapter, this.currentLevel)
  }

  public setCurrentChapter(chapter: number): boolean {
    if (!this.chapters.has(chapter)) {
      logger.warn(`[LevelSystem] Invalid chapter: ${chapter}`)
      return false
    }

    const previousChapter = this.currentChapter
    this.currentChapter = chapter
    this.currentLevel = 1

    this.executeCallbacks('chapterChanged', chapter, previousChapter)

    return true
  }

  public setCurrentLevel(level: number): boolean {
    const chapterConfig = this.getChapter(this.currentChapter)
    if (!chapterConfig) {
      logger.warn(`[LevelSystem] Invalid current chapter: ${this.currentChapter}`)
      return false
    }

    const levelConfig = chapterConfig.levels.find((l) => l.level === level)
    if (!levelConfig) {
      logger.warn(`[LevelSystem] Invalid level: ${level}`)
      return false
    }

    const previousLevel = this.currentLevel
    this.currentLevel = level

    this.executeCallbacks('levelChanged', level, previousLevel)

    return true
  }

  public isChapterUnlocked(chapter: number): boolean {
    const config = this.getChapter(chapter)
    if (!config) {
      return false
    }

    const requirement = config.unlockRequirement
    if (requirement.chapter === 0) {
      return true
    }

    return (
      this.currentChapter > requirement.chapter ||
      (this.currentChapter === requirement.chapter && this.currentLevel >= requirement.level)
    )
  }

  public isLevelUnlocked(chapter: number, level: number): boolean {
    if (!this.isChapterUnlocked(chapter)) {
      return false
    }

    const chapterConfig = this.getChapter(chapter)
    if (!chapterConfig) {
      return false
    }

    const levelConfig = chapterConfig.levels.find((l) => l.level === level)
    if (!levelConfig) {
      return false
    }

    if (this.currentChapter > chapter) {
      return true
    }

    if (this.currentChapter === chapter) {
      const previousLevels = chapterConfig.levels.filter((l) => l.level < level)
      return previousLevels.every((l) => this.currentLevel >= l.level)
    }

    return false
  }

  public getEnvironmentType(chapter: number): EnvironmentType {
    const config = this.getChapter(chapter)
    return config ? config.environment : EnvironmentType.NORMAL
  }

  public getBossConfig(chapter: number): BossConfig | null {
    const config = this.getChapter(chapter)
    return config ? config.boss || null : null
  }

  public registerCallback(event: string, callback: (...args: any[]) => void): void {
    if (!this.levelCallbacks.has(event)) {
      this.levelCallbacks.set(event, [])
    }
    this.levelCallbacks.get(event)!.push(callback)
  }

  private executeCallbacks(event: string, ...args: any[]): void {
    const callbacks = this.levelCallbacks.get(event)
    if (callbacks) {
      callbacks.forEach((callback) => callback(...args))
    }
  }

  public reset(): void {
    this.currentChapter = 1
    this.currentLevel = 1
    this.executeCallbacks('levelSystemReset')
  }
}

export interface BossSkill {
  id: string
  name: string
  damage: number
  cooldown: number
}
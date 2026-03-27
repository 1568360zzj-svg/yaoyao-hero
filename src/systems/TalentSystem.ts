import { logger } from '@utils/Logger'

export enum TalentTree {
  FATE = 'FATE',
  BATTLE = 'BATTLE',
  MATERIAL = 'MATERIAL',
}

export enum TalentRarity {
  COMMON = 'COMMON',
  RARE = 'RARE',
  EPIC = 'EPIC',
  LEGENDARY = 'LEGENDARY',
}

export interface TalentNode {
  id: string
  tree: TalentTree
  name: string
  description: string
  rarity: TalentRarity
  layer: number
  position: { x: number; y: number }
  maxLevel: number
  currentLevel: number
  cost: { gold: number; gems: number }
  prerequisites: string[]
  effects: TalentEffect[]
  isUnlocked: boolean
}

export interface TalentEffect {
  type: 'STAT_BOOST' | 'PASSIVE' | 'ACTIVE' | 'SPECIAL'
  stat?: 'HP' | 'ATTACK' | 'DEFENSE' | 'CRIT_RATE' | 'CRIT_DAMAGE' | 'SHIELD' | 'REROLL' | 'DICE_COUNT'
  value: number
  operation: 'ADD' | 'MULTIPLY' | 'SET'
  condition?: string
}

export interface TalentTreeData {
  fate: TalentNode[]
  battle: TalentNode[]
  material: TalentNode[]
  talentPoints: number
  totalSpentGold: number
  totalSpentGems: number
}

export class TalentSystem {
  private talentTrees: Map<TalentTree, TalentNode[]> = new Map()
  private talentPoints: number = 0
  private totalSpentGold: number = 0
  private totalSpentGems: number = 0
  private talentCallbacks: Map<string, ((...args: any[]) => void)[]> = new Map()

  constructor() {
    this.initializeTalentTrees()
  }

  private initializeTalentTrees(): void {
    this.talentTrees.set(TalentTree.FATE, this.createFateTree())
    this.talentTrees.set(TalentTree.BATTLE, this.createBattleTree())
    this.talentTrees.set(TalentTree.MATERIAL, this.createMaterialTree())
  }

  private createFateTree(): TalentNode[] {
    return [
      {
        id: 'fate_hp_1',
        tree: TalentTree.FATE,
        name: '生命强化',
        description: '增加10点最大生命值',
        rarity: TalentRarity.COMMON,
        layer: 1,
        position: { x: 0, y: 0 },
        maxLevel: 5,
        currentLevel: 0,
        cost: { gold: 100, gems: 0 },
        prerequisites: [],
        effects: [
          {
            type: 'STAT_BOOST',
            stat: 'HP',
            value: 10,
            operation: 'ADD',
          },
        ],
        isUnlocked: true,
      },
      {
        id: 'fate_hp_2',
        tree: TalentTree.FATE,
        name: '生命精通',
        description: '增加20点最大生命值',
        rarity: TalentRarity.RARE,
        layer: 2,
        position: { x: 0, y: 1 },
        maxLevel: 3,
        currentLevel: 0,
        cost: { gold: 300, gems: 5 },
        prerequisites: ['fate_hp_1'],
        effects: [
          {
            type: 'STAT_BOOST',
            stat: 'HP',
            value: 20,
            operation: 'ADD',
          },
        ],
        isUnlocked: false,
      },
      {
        id: 'fate_defense_1',
        tree: TalentTree.FATE,
        name: '防御强化',
        description: '增加5点防御力',
        rarity: TalentRarity.COMMON,
        layer: 1,
        position: { x: -1, y: 0 },
        maxLevel: 5,
        currentLevel: 0,
        cost: { gold: 100, gems: 0 },
        prerequisites: [],
        effects: [
          {
            type: 'STAT_BOOST',
            stat: 'DEFENSE',
            value: 5,
            operation: 'ADD',
          },
        ],
        isUnlocked: true,
      },
      {
        id: 'fate_defense_2',
        tree: TalentTree.FATE,
        name: '防御精通',
        description: '增加10点防御力',
        rarity: TalentRarity.RARE,
        layer: 2,
        position: { x: -1, y: 1 },
        maxLevel: 3,
        currentLevel: 0,
        cost: { gold: 300, gems: 5 },
        prerequisites: ['fate_defense_1'],
        effects: [
          {
            type: 'STAT_BOOST',
            stat: 'DEFENSE',
            value: 10,
            operation: 'ADD',
          },
        ],
        isUnlocked: false,
      },
      {
        id: 'fate_shield_1',
        tree: TalentTree.FATE,
        name: '护盾强化',
        description: '战斗开始时获得10点护盾',
        rarity: TalentRarity.EPIC,
        layer: 3,
        position: { x: 0, y: 2 },
        maxLevel: 2,
        currentLevel: 0,
        cost: { gold: 500, gems: 10 },
        prerequisites: ['fate_hp_2', 'fate_defense_2'],
        effects: [
          {
            type: 'PASSIVE',
            stat: 'SHIELD',
            value: 10,
            operation: 'ADD',
            condition: 'BATTLE_START',
          },
        ],
        isUnlocked: false,
      },
      {
        id: 'fate_fortune',
        tree: TalentTree.FATE,
        name: '命运眷顾',
        description: '增加15%暴击率',
        rarity: TalentRarity.LEGENDARY,
        layer: 4,
        position: { x: 0, y: 3 },
        maxLevel: 1,
        currentLevel: 0,
        cost: { gold: 1000, gems: 20 },
        prerequisites: ['fate_shield_1'],
        effects: [
          {
            type: 'STAT_BOOST',
            stat: 'CRIT_RATE',
            value: 0.15,
            operation: 'ADD',
          },
        ],
        isUnlocked: false,
      },
    ]
  }

  private createBattleTree(): TalentNode[] {
    return [
      {
        id: 'battle_attack_1',
        tree: TalentTree.BATTLE,
        name: '攻击强化',
        description: '增加5点攻击力',
        rarity: TalentRarity.COMMON,
        layer: 1,
        position: { x: 0, y: 0 },
        maxLevel: 5,
        currentLevel: 0,
        cost: { gold: 100, gems: 0 },
        prerequisites: [],
        effects: [
          {
            type: 'STAT_BOOST',
            stat: 'ATTACK',
            value: 5,
            operation: 'ADD',
          },
        ],
        isUnlocked: true,
      },
      {
        id: 'battle_attack_2',
        tree: TalentTree.BATTLE,
        name: '攻击精通',
        description: '增加10点攻击力',
        rarity: TalentRarity.RARE,
        layer: 2,
        position: { x: 0, y: 1 },
        maxLevel: 3,
        currentLevel: 0,
        cost: { gold: 300, gems: 5 },
        prerequisites: ['battle_attack_1'],
        effects: [
          {
            type: 'STAT_BOOST',
            stat: 'ATTACK',
            value: 10,
            operation: 'ADD',
          },
        ],
        isUnlocked: false,
      },
      {
        id: 'battle_crit_1',
        tree: TalentTree.BATTLE,
        name: '暴击强化',
        description: '增加10%暴击伤害',
        rarity: TalentRarity.COMMON,
        layer: 1,
        position: { x: -1, y: 0 },
        maxLevel: 5,
        currentLevel: 0,
        cost: { gold: 100, gems: 0 },
        prerequisites: [],
        effects: [
          {
            type: 'STAT_BOOST',
            stat: 'CRIT_DAMAGE',
            value: 0.1,
            operation: 'ADD',
          },
        ],
        isUnlocked: true,
      },
      {
        id: 'battle_crit_2',
        tree: TalentTree.BATTLE,
        name: '暴击精通',
        description: '增加20%暴击伤害',
        rarity: TalentRarity.RARE,
        layer: 2,
        position: { x: -1, y: 1 },
        maxLevel: 3,
        currentLevel: 0,
        cost: { gold: 300, gems: 5 },
        prerequisites: ['battle_crit_1'],
        effects: [
          {
            type: 'STAT_BOOST',
            stat: 'CRIT_DAMAGE',
            value: 0.2,
            operation: 'ADD',
          },
        ],
        isUnlocked: false,
      },
      {
        id: 'battle_reroll_1',
        tree: TalentTree.BATTLE,
        name: '重掷强化',
        description: '增加1次重掷机会',
        rarity: TalentRarity.EPIC,
        layer: 3,
        position: { x: 0, y: 2 },
        maxLevel: 2,
        currentLevel: 0,
        cost: { gold: 500, gems: 10 },
        prerequisites: ['battle_attack_2', 'battle_crit_2'],
        effects: [
          {
            type: 'STAT_BOOST',
            stat: 'REROLL',
            value: 1,
            operation: 'ADD',
          },
        ],
        isUnlocked: false,
      },
      {
        id: 'battle_mastery',
        tree: TalentTree.BATTLE,
        name: '战斗精通',
        description: '增加30%暴击率和50%暴击伤害',
        rarity: TalentRarity.LEGENDARY,
        layer: 4,
        position: { x: 0, y: 3 },
        maxLevel: 1,
        currentLevel: 0,
        cost: { gold: 1000, gems: 20 },
        prerequisites: ['battle_reroll_1'],
        effects: [
          {
            type: 'STAT_BOOST',
            stat: 'CRIT_RATE',
            value: 0.3,
            operation: 'ADD',
          },
          {
            type: 'STAT_BOOST',
            stat: 'CRIT_DAMAGE',
            value: 0.5,
            operation: 'ADD',
          },
        ],
        isUnlocked: false,
      },
    ]
  }

  private createMaterialTree(): TalentNode[] {
    return [
      {
        id: 'material_dice_1',
        tree: TalentTree.MATERIAL,
        name: '骰子强化',
        description: '增加1颗骰子',
        rarity: TalentRarity.COMMON,
        layer: 1,
        position: { x: 0, y: 0 },
        maxLevel: 2,
        currentLevel: 0,
        cost: { gold: 200, gems: 5 },
        prerequisites: [],
        effects: [
          {
            type: 'STAT_BOOST',
            stat: 'DICE_COUNT',
            value: 1,
            operation: 'ADD',
          },
        ],
        isUnlocked: true,
      },
      {
        id: 'material_fire_1',
        tree: TalentTree.MATERIAL,
        name: '火焰精通',
        description: '火焰材质伤害+20%',
        rarity: TalentRarity.RARE,
        layer: 2,
        position: { x: -1, y: 1 },
        maxLevel: 3,
        currentLevel: 0,
        cost: { gold: 400, gems: 10 },
        prerequisites: ['material_dice_1'],
        effects: [
          {
            type: 'PASSIVE',
            stat: 'ATTACK',
            value: 0.2,
            operation: 'MULTIPLY',
            condition: 'MATERIAL_FIRE',
          },
        ],
        isUnlocked: false,
      },
      {
        id: 'material_ice_1',
        tree: TalentTree.MATERIAL,
        name: '冰霜精通',
        description: '冰霜材质伤害+20%',
        rarity: TalentRarity.RARE,
        layer: 2,
        position: { x: 1, y: 1 },
        maxLevel: 3,
        currentLevel: 0,
        cost: { gold: 400, gems: 10 },
        prerequisites: ['material_dice_1'],
        effects: [
          {
            type: 'PASSIVE',
            stat: 'ATTACK',
            value: 0.2,
            operation: 'MULTIPLY',
            condition: 'MATERIAL_ICE',
          },
        ],
        isUnlocked: false,
      },
      {
        id: 'material_mastery',
        tree: TalentTree.MATERIAL,
        name: '材质精通',
        description: '所有材质伤害+30%',
        rarity: TalentRarity.LEGENDARY,
        layer: 3,
        position: { x: 0, y: 2 },
        maxLevel: 1,
        currentLevel: 0,
        cost: { gold: 1500, gems: 30 },
        prerequisites: ['material_fire_1', 'material_ice_1'],
        effects: [
          {
            type: 'PASSIVE',
            stat: 'ATTACK',
            value: 0.3,
            operation: 'MULTIPLY',
            condition: 'ALL_MATERIALS',
          },
        ],
        isUnlocked: false,
      },
    ]
  }

  public getTalentTree(tree: TalentTree): TalentNode[] {
    return [...(this.talentTrees.get(tree) || [])]
  }

  public getAllTalentTrees(): Map<TalentTree, TalentNode[]> {
    return new Map(this.talentTrees)
  }

  public getTalentNode(nodeId: string): TalentNode | null {
    for (const tree of this.talentTrees.values()) {
      const node = tree.find((n) => n.id === nodeId)
      if (node) {
        return node
      }
    }
    return null
  }

  public unlockTalent(nodeId: string): boolean {
    const node = this.getTalentNode(nodeId)
    if (!node) {
      logger.warn(`[TalentSystem] Talent node not found: ${nodeId}`)
      return false
    }

    if (node.isUnlocked) {
      logger.warn(`[TalentSystem] Talent already unlocked: ${nodeId}`)
      return false
    }

    if (!this.checkPrerequisites(node)) {
      logger.warn(`[TalentSystem] Prerequisites not met: ${nodeId}`)
      return false
    }

    if (node.currentLevel >= node.maxLevel) {
      logger.warn(`[TalentSystem] Talent at max level: ${nodeId}`)
      return false
    }

    node.isUnlocked = true
    node.currentLevel++

    this.totalSpentGold += node.cost.gold
    this.totalSpentGems += node.cost.gems

    this.executeCallbacks('talentUnlocked', nodeId, node)

    return true
  }

  private checkPrerequisites(node: TalentNode): boolean {
    return node.prerequisites.every((prereqId) => {
      const prereqNode = this.getTalentNode(prereqId)
      return prereqNode ? prereqNode.isUnlocked : false
    })
  }

  public upgradeTalent(nodeId: string): boolean {
    const node = this.getTalentNode(nodeId)
    if (!node) {
      logger.warn(`[TalentSystem] Talent node not found: ${nodeId}`)
      return false
    }

    if (!node.isUnlocked) {
      logger.warn(`[TalentSystem] Talent not unlocked: ${nodeId}`)
      return false
    }

    if (node.currentLevel >= node.maxLevel) {
      logger.warn(`[TalentSystem] Talent at max level: ${nodeId}`)
      return false
    }

    node.currentLevel++

    this.totalSpentGold += node.cost.gold
    this.totalSpentGems += node.cost.gems

    this.executeCallbacks('talentUpgraded', nodeId, node)

    return true
  }

  public getTalentLevel(nodeId: string): number {
    const node = this.getTalentNode(nodeId)
    return node ? node.currentLevel : 0
  }

  public isTalentUnlocked(nodeId: string): boolean {
    const node = this.getTalentNode(nodeId)
    return node ? node.isUnlocked : false
  }

  public canUnlockTalent(nodeId: string): boolean {
    const node = this.getTalentNode(nodeId)
    if (!node) {
      return false
    }

    if (node.currentLevel >= node.maxLevel) {
      return false
    }

    return this.checkPrerequisites(node)
  }

  public getTalentPoints(): number {
    return this.talentPoints
  }

  public addTalentPoints(points: number): void {
    this.talentPoints += points
    this.executeCallbacks('talentPointsAdded', this.talentPoints)
  }

  public spendTalentPoints(points: number): boolean {
    if (this.talentPoints < points) {
      logger.warn(`[TalentSystem] Not enough talent points: ${points}`)
      return false
    }

    this.talentPoints -= points
    this.executeCallbacks('talentPointsSpent', this.talentPoints)

    return true
  }

  public getTotalSpentGold(): number {
    return this.totalSpentGold
  }

  public getTotalSpentGems(): number {
    return this.totalSpentGems
  }

  public getTalentEffects(): TalentEffect[] {
    const effects: TalentEffect[] = []

    this.talentTrees.forEach((nodes) => {
      nodes.forEach((node) => {
        if (node.isUnlocked && node.currentLevel > 0) {
          effects.push(...node.effects)
        }
      })
    })

    return effects
  }

  public applyTalentEffects(stats: any): any {
    const effects = this.getTalentEffects()
    const updatedStats = { ...stats }

    effects.forEach((effect) => {
      if (effect.stat && effect.operation) {
        const stat = effect.stat.toLowerCase() as keyof any
        if (updatedStats[stat] !== undefined) {
          switch (effect.operation) {
            case 'ADD':
              updatedStats[stat] += effect.value * (effect.type === 'STAT_BOOST' ? 1 : 1)
              break
            case 'MULTIPLY':
              updatedStats[stat] *= (1 + effect.value)
              break
            case 'SET':
              updatedStats[stat] = effect.value
              break
          }
        }
      }
    })

    return updatedStats
  }

  public registerCallback(event: string, callback: (...args: any[]) => void): void {
    if (!this.talentCallbacks.has(event)) {
      this.talentCallbacks.set(event, [])
    }
    this.talentCallbacks.get(event)!.push(callback)
  }

  private executeCallbacks(event: string, ...args: any[]): void {
    const callbacks = this.talentCallbacks.get(event)
    if (callbacks) {
      callbacks.forEach((callback) => callback(...args))
    }
  }

  public reset(): void {
    this.talentTrees.forEach((nodes) => {
      nodes.forEach((node) => {
        node.currentLevel = 0
        node.isUnlocked = node.layer === 1
      })
    })

    this.talentPoints = 0
    this.totalSpentGold = 0
    this.totalSpentGems = 0

    this.executeCallbacks('talentSystemReset')
  }

  public exportData(): TalentTreeData {
    return {
      fate: this.getTalentTree(TalentTree.FATE),
      battle: this.getTalentTree(TalentTree.BATTLE),
      material: this.getTalentTree(TalentTree.MATERIAL),
      talentPoints: this.talentPoints,
      totalSpentGold: this.totalSpentGold,
      totalSpentGems: this.totalSpentGems,
    }
  }

  public importData(data: TalentTreeData): boolean {
    try {
      this.talentTrees.set(TalentTree.FATE, data.fate)
      this.talentTrees.set(TalentTree.BATTLE, data.battle)
      this.talentTrees.set(TalentTree.MATERIAL, data.material)
      this.talentPoints = data.talentPoints
      this.totalSpentGold = data.totalSpentGold
      this.totalSpentGems = data.totalSpentGems

      this.executeCallbacks('talentDataImported')

      return true
    } catch (error) {
      console.error('[TalentSystem] Failed to import data:', error)
      return false
    }
  }
}
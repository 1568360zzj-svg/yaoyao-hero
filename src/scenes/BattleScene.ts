/**
 * 战斗场景
 * 核心战斗界面 - 集成所有战斗系统
 */
import BaseScene from './BaseScene'
import { SceneType } from '@/types/SceneType'
import { dataManager } from '@utils/DataManager'
import { eventManager } from '@managers/EventManager'
import { BattleFSM } from '@systems/BattleFSM'
import { DiceSystem } from '@systems/DiceSystem'
import { RollSystem } from '@systems/RollSystem'
import { PatternSystem } from '@systems/PatternSystem'
import { DamageCalculator } from '@systems/DamageCalculator'
import { WaveManager, WaveConfig, WaveEnemyConfig } from '@systems/WaveManager'
import { EnemyAI } from '@systems/EnemyAI'
import { BattleSettlementSystem, BattleResult } from '@systems/BattleSettlementSystem'
import { MaterialSystem } from '@systems/MaterialSystem'
import { EnchantSystem } from '@systems/EnchantSystem'
import { UpgradeSystem } from '@systems/UpgradeSystem'
import { CriticalSystem } from '@systems/CriticalSystem'
import { ShieldSystem } from '@systems/ShieldSystem'
import { EconomySystem } from '@systems/EconomySystem'
import { EnvironmentSystem, EnvironmentType } from '@systems/EnvironmentSystem'
import { BattleLogSystem } from '@systems/BattleLogSystem'
import { BattleUIController } from './BattleUIController'
import { logger } from '@utils/Logger'
import { guideManager } from '@utils/GuideManager'
import GuideSystem from '@components/GuideSystem'
import { GUIDE_1_1_STEPS, GUIDE_1_2_STEPS, GUIDE_1_3_STEPS } from '@config/guide.config'
import {
  BattleState,
  BattleStateType,
  Dice,
  EnemyInstance,
  EnemyType,
  PlayerBattleData,
  PatternResult,
} from '@types/BattleTypes'

export default class BattleScene extends BaseScene {
  // 关卡信息
  private chapter: number = 1
  private level: number = 1

  // 战斗系统
  private battleFSM: BattleFSM | null = null
  private diceSystem: DiceSystem | null = null
  private rollSystem: RollSystem | null = null
  private patternSystem: PatternSystem | null = null
  private damageCalculator: DamageCalculator | null = null
  private waveManager: WaveManager | null = null
  private enemyAI: EnemyAI | null = null
  private battleSettlementSystem: BattleSettlementSystem | null = null

  // Task 3.1: 材质系统
  private materialSystem: MaterialSystem | null = null

  // Task 3.2: 附魔系统
  private enchantSystem: EnchantSystem | null = null

  // Task 3.3: 升级系统
  private upgradeSystem: UpgradeSystem | null = null

  // Task 3.4: 暴击系统
  private criticalSystem: CriticalSystem | null = null

  // Task 3.5: 护盾系统
  private shieldSystem: ShieldSystem | null = null

  // Task 3.6: 经济系统
  private economySystem: EconomySystem | null = null

  // Task 3.7: 环境效果系统
  private environmentSystem: EnvironmentSystem | null = null

  // Task 3.8: 战斗日志系统
  private battleLogSystem: BattleLogSystem | null = null

  // 战斗状态
  private battleState: BattleState | null = null

  // UI元素
  private diceTexts: Phaser.GameObjects.Text[] = []
  private playerHPText: Phaser.GameObjects.Text | null = null
  private playerHPBar: Phaser.GameObjects.Graphics | null = null
  private enemyHPTexts: Map<string, Phaser.GameObjects.Text> = new Map()
  private enemyHPBars: Map<string, Phaser.GameObjects.Graphics> = new Map()
  private roundText: Phaser.GameObjects.Text | null = null
  private waveText: Phaser.GameObjects.Text | null = null
  private patternText: Phaser.GameObjects.Text | null = null

  // UI控制器
  private uiController: BattleUIController | null = null

  // 引导系统
  private guideSystem: GuideSystem | null = null

  constructor() {
    super('BattleScene')
  }

  init(data: { chapter: number; level: number }) {
    this.chapter = data.chapter || 1
    this.level = data.level || 1

    // 初始化UI控制器
    this.uiController = new BattleUIController(this)

    // 初始化战斗状态
    this.initializeBattleState()

    // 初始化所有战斗系统
    this.initializeBattleSystems()

    // 注册事件监听器
    this.registerEventListeners()
  }

  /**
   * 初始化战斗状态
   */
  private initializeBattleState(): void {
    const playerData = dataManager.getPlayerData()

    // 创建骰子数据
    const dice: Dice[] = []
    for (let i = 0; i < 5; i++) {
      dice.push({
        index: i,
        face: 1,
        is_selected: false,
        is_locked: false,
        is_cursed: false,
        material: 'IRON' as any,
        enchants: [],
        enchant_slots: 2,
        luck_bias: 0,
        consecutive_same_count: 0,
        last_face: 0,
      })
    }

    // 创建玩家战斗数据
    const player: PlayerBattleData = {
      hp: playerData.hp,
      max_hp: playerData.maxHp,
      dice: dice,
      reroll_left: playerData.rerollCount,
      reroll_per_round: playerData.maxRerollCount,
      max_dice_count: 5,
      target_index: 0,
      level: playerData.level,
      exp: playerData.exp,
      exp_to_next: playerData.expToNext,
      atk_bonus_percent: 0,
      crit_rate: 5,
      crit_multiplier: 1.5,
      shield: 0,
      max_shield: Math.floor(playerData.maxHp * 0.5),
      def: 0,
      gold: playerData.gold,
      gems: playerData.gems,
      pattern_multiplier_bonus: {},
      material_upgrades: [],
      has_wild_die: false,
      wild_die_index: -1,
      straight_gap_allowed: false,
      bomb_luck_bonus: 0,
      jackpot_damage_bonus: 0,
    }

    // 创建战斗状态
    this.battleState = {
      stage_id: `${this.chapter}-${this.level}`,
      current_wave: 1,
      total_waves: 1,
      current_round: 1,
      max_round: 20,
      fsm_state: BattleStateType.BATTLE_INIT,
      player: player,
      enemies: [],
      pattern_result: null,
      rounds_without_pattern: 0,
      battle_log: [],
    }
  }

  /**
   * 初始化所有战斗系统
   */
  private initializeBattleSystems(): void {
    if (!this.battleState) {
      console.error('Battle state not initialized')
      return
    }

    // Task 2.1: 初始化BattleFSM
    this.battleFSM = new BattleFSM(eventManager, this.battleState)

    // Task 2.2: 初始化DiceSystem
    this.diceSystem = new DiceSystem(eventManager, 5)

    // Task 2.3: 初始化RollSystem
    if (this.diceSystem) {
      this.rollSystem = new RollSystem(this.diceSystem, eventManager)
    }

    // Task 2.4: 初始化PatternSystem
    this.patternSystem = new PatternSystem(eventManager)

    // Task 2.5: 初始化DamageCalculator
    this.damageCalculator = new DamageCalculator(eventManager)

    // Task 2.6: 初始化WaveManager
    this.waveManager = new WaveManager(eventManager)
    this.loadWaveConfig()

    // Task 2.7: 初始化EnemyAI
    this.enemyAI = new EnemyAI(eventManager)
    if (this.battleState) {
      this.enemyAI.setBattleState(this.battleState)
    }

    // Task 2.8: 初始化BattleSettlementSystem
    this.battleSettlementSystem = new BattleSettlementSystem(eventManager)
    if (this.battleState) {
      this.battleSettlementSystem.setBattleState(this.battleState)
    }

    // Task 3.1: 初始化MaterialSystem
    if (this.damageCalculator) {
      this.materialSystem = new MaterialSystem(eventManager, this.damageCalculator)
      this.loadMaterialConfigs()
    }

    // Task 3.2: 初始化EnchantSystem
    this.enchantSystem = new EnchantSystem(eventManager)
    this.loadEnchantConfigs()

    // Task 3.3: 初始化UpgradeSystem
    this.upgradeSystem = new UpgradeSystem(eventManager)
    if (this.battleState) {
      this.upgradeSystem.setPlayer(this.battleState.player)
    }

    // Task 3.4: 初始化CriticalSystem
    this.criticalSystem = new CriticalSystem(eventManager)
    if (this.battleState) {
      this.criticalSystem.setPlayer(this.battleState.player)
    }

    // Task 3.5: 初始化ShieldSystem
    this.shieldSystem = new ShieldSystem(eventManager)
    if (this.battleState) {
      this.shieldSystem.setPlayer(this.battleState.player)
    }

    // Task 3.6: 初始化EconomySystem
    this.economySystem = new EconomySystem(eventManager)
    if (this.battleState) {
      this.economySystem.setPlayer(this.battleState.player)
    }

    // Task 3.7: 初始化EnvironmentSystem
    this.environmentSystem = new EnvironmentSystem(eventManager)
    this.loadEnvironmentConfig()

    // Task 3.8: 初始化BattleLogSystem
    this.battleLogSystem = new BattleLogSystem()
    
    // 注册战斗日志系统回调
    this.battleLogSystem.registerCallback('logAdded', (entry: any) => {
      this.uiController?.addBattleLogEntry(entry)
    })
  }

  /**
   * 加载波次配置
   */
  private loadWaveConfig(): void {
    if (!this.waveManager) return

    // 创建默认波次配置
    const waveConfig: WaveConfig = {
      wave_id: `WAVE_${this.chapter}_${this.level}`,
      wave_number: 1,
      enemies: this.createEnemyConfigs(),
    }

    this.waveManager.loadWaves([waveConfig])
  }

  /**
   * 创建敌人配置
   */
  private createEnemyConfigs(): WaveEnemyConfig[] {
    const enemies: WaveEnemyConfig[] = []

    // 根据章节和关卡创建敌人
    const enemyCount = Math.min(1 + Math.floor(this.level / 3), 3)

    for (let i = 0; i < enemyCount; i++) {
      const isBoss = i === enemyCount - 1 && this.level % 5 === 0
      const enemyType = isBoss ? EnemyType.BOSS : (this.level % 3 === 0 ? EnemyType.ELITE : EnemyType.NORMAL)

      const baseHP = 30 + this.chapter * 10 + this.level * 5
      const baseATK = 5 + this.chapter * 2 + Math.floor(this.level / 2)
      const baseDEF = 2 + Math.floor(this.chapter / 2)

      enemies.push({
        enemy_id: `ENEMY_${this.chapter}_${this.level}_${i}`,
        enemy_name: isBoss ? `Boss ${this.chapter}-${this.level}` : `Enemy ${i + 1}`,
        type: enemyType,
        hp: isBoss ? baseHP * 3 : (enemyType === EnemyType.ELITE ? baseHP * 1.5 : baseHP),
        atk: isBoss ? baseATK * 2 : (enemyType === EnemyType.ELITE ? baseATK * 1.3 : baseATK),
        def: isBoss ? baseDEF * 2 : baseDEF,
        skills: this.getEnemySkills(enemyType, this.chapter),
        position: i,
      })
    }

    return enemies
  }

  /**
   * 获取敌人技能
   */
  private getEnemySkills(enemyType: EnemyType, chapter: number): string[] {
    const skills: string[] = []

    if (enemyType === EnemyType.BOSS) {
      // Boss有多个技能
      const bossSkills = [
        `SK00${(chapter - 1) * 5 + 1}`,
        `SK00${(chapter - 1) * 5 + 2}`,
        `SK00${(chapter - 1) * 5 + 3}`,
      ]
      skills.push(...bossSkills)
    } else if (enemyType === EnemyType.ELITE) {
      // 精英有1个技能
      skills.push(`SK00${(chapter - 1) * 5 + 4}`)
    }

    return skills
  }

  /**
   * 加载材质配置
   */
  private loadMaterialConfigs(): void {
    if (!this.materialSystem) return

    // 这里可以从配置文件加载材质配置
    // 暂时使用默认配置
    const materialConfigs = [
      {
        material_id: 'IRON',
        material_name: '铁质',
        material_color: '#A0A0A0',
        material_description: '铁质·剑气：每次重掷后触发额外伤害',
        unlock_condition: { type: 'DEFAULT', value: 0 },
        unlock_cost: { gold: 0, gems: 0 },
        effect: {
          trigger_type: 'REROLL',
          damage_percent: 0.2,
        },
        dice_images: {},
        effect_vfx: 'vfx_iron_sword',
      },
      {
        material_id: 'STEEL',
        material_name: '钢质',
        material_color: '#C0C0C0',
        material_description: '钢质·巨剑：达成骰型时伤害+50%',
        unlock_condition: { type: 'LEVEL', value: 3 },
        unlock_cost: { gold: 500, gems: 0 },
        effect: {
          trigger_type: 'PATTERN',
          damage_bonus_percent: 0.5,
        },
        dice_images: {},
        effect_vfx: 'vfx_steel_sword',
      },
      {
        material_id: 'COPPER',
        material_name: '铜质',
        material_color: '#B87333',
        material_description: '铜质·大锤：攻击时对全体敌人造成AOE伤害',
        unlock_condition: { type: 'LEVEL', value: 5 },
        unlock_cost: { gold: 1000, gems: 0 },
        effect: {
          trigger_type: 'ATTACK',
          aoe_damage_percent: 0.3,
        },
        dice_images: {},
        effect_vfx: 'vfx_copper_hammer',
      },
      {
        material_id: 'SILVER',
        material_name: '银质',
        material_color: '#E0E0E0',
        material_description: '银质·飞刃：叠加标记，满3层引爆造成爆发伤害',
        unlock_condition: { type: 'LEVEL', value: 7 },
        unlock_cost: { gold: 1500, gems: 0 },
        effect: {
          trigger_type: 'ATTACK',
          mark_max_stacks: 3,
          mark_damage_percent: 0.5,
        },
        dice_images: {},
        effect_vfx: 'vfx_silver_blade',
      },
      {
        material_id: 'GOLD',
        material_name: '金质',
        material_color: '#FFD700',
        material_description: '金质·圣光：攻击时回复玩家HP',
        unlock_condition: { type: 'LEVEL', value: 9 },
        unlock_cost: { gold: 2000, gems: 0 },
        effect: {
          trigger_type: 'ATTACK',
          heal_percent: 0.2,
        },
        dice_images: {},
        effect_vfx: 'vfx_gold_light',
      },
      {
        material_id: 'DARK',
        material_name: '暗质',
        material_color: '#4B0082',
        material_description: '暗质·诅咒：攻击时降低敌人DEF',
        unlock_condition: { type: 'LEVEL', value: 11 },
        unlock_cost: { gold: 2500, gems: 0 },
        effect: {
          trigger_type: 'ATTACK',
          def_reduction_percent: 0.2,
          def_reduction_max_stacks: 5,
        },
        dice_images: {},
        effect_vfx: 'vfx_dark_curse',
      },
    ]

    this.materialSystem.loadMaterialConfigs(materialConfigs)
  }

  /**
   * 加载附魔配置
   */
  private loadEnchantConfigs(): void {
    if (!this.enchantSystem) return

    // 这里可以从配置文件加载附魔配置
    // 暂时使用默认配置
    const enchantConfigs = [
      {
        enchant_id: 'E001',
        enchant_name: '磁铁',
        rarity: 'COMMON' as any,
        trigger_type: 'REROLL' as any,
        description: '重掷时结果只会是1或6',
        unlock_condition: { type: 'DEFAULT', value: 0 },
        weight: 10,
      },
      {
        enchant_id: 'E002',
        enchant_name: '阶梯·上',
        rarity: 'COMMON' as any,
        trigger_type: 'REROLL' as any,
        description: '重掷后点数只会>=当前点数',
        unlock_condition: { type: 'DEFAULT', value: 0 },
        weight: 10,
      },
      {
        enchant_id: 'E003',
        enchant_name: '阶梯·下',
        rarity: 'COMMON' as any,
        trigger_type: 'REROLL' as any,
        description: '重掷后点数只会<=当前点数',
        unlock_condition: { type: 'DEFAULT', value: 0 },
        weight: 10,
      },
      {
        enchant_id: 'E004',
        enchant_name: '镜像',
        rarity: 'RARE' as any,
        trigger_type: 'REROLL' as any,
        description: '首次重掷时其他骰子同步',
        unlock_condition: { type: 'LEVEL', value: 3 },
        weight: 8,
      },
      {
        enchant_id: 'E005',
        enchant_name: '锁定锚',
        rarity: 'RARE' as any,
        trigger_type: 'TURN_START' as any,
        description: '回合开始自动锁定+点数+2',
        unlock_condition: { type: 'LEVEL', value: 5 },
        weight: 8,
      },
      {
        enchant_id: 'E006',
        enchant_name: '连击印记',
        rarity: 'RARE' as any,
        trigger_type: 'ATTACK' as any,
        description: '材质效果额外触发1次',
        unlock_condition: { type: 'LEVEL', value: 7 },
        weight: 8,
      },
      {
        enchant_id: 'E007',
        enchant_name: '暴击骰',
        rarity: 'EPIC' as any,
        trigger_type: 'ATTACK' as any,
        description: '该骰子点数x1.5',
        unlock_condition: { type: 'LEVEL', value: 9 },
        weight: 6,
      },
      {
        enchant_id: 'E008',
        enchant_name: '回响',
        rarity: 'EPIC' as any,
        trigger_type: 'ATTACK' as any,
        description: '重掷>=2次时攻击后返还1次',
        unlock_condition: { type: 'LEVEL', value: 11 },
        weight: 6,
      },
      {
        enchant_id: 'E009',
        enchant_name: '贪婪',
        rarity: 'EPIC' as any,
        trigger_type: 'ATTACK' as any,
        description: '骰子为6时金币+50%',
        unlock_condition: { type: 'LEVEL', value: 13 },
        weight: 6,
      },
      {
        enchant_id: 'E010',
        enchant_name: '守护',
        rarity: 'LEGENDARY' as any,
        trigger_type: 'ATTACK' as any,
        description: '骰子偶数时获得护盾',
        unlock_condition: { type: 'LEVEL', value: 15 },
        weight: 4,
      },
      {
        enchant_id: 'E011',
        enchant_name: '献祭',
        rarity: 'LEGENDARY' as any,
        trigger_type: 'ATTACK' as any,
        description: '消耗10%HP，该骰子点数翻倍',
        unlock_condition: { type: 'LEVEL', value: 17 },
        weight: 4,
      },
      {
        enchant_id: 'E012',
        enchant_name: '复制',
        rarity: 'LEGENDARY' as any,
        trigger_type: 'BATTLE_START' as any,
        description: '战斗开始时复制相邻骰子附魔',
        unlock_condition: { type: 'LEVEL', value: 19 },
        weight: 4,
      },
    ]

    this.enchantSystem.loadEnchantConfigs(enchantConfigs)
  }

  /**
   * 加载环境效果配置
   */
  private loadEnvironmentConfig(): void {
    if (!this.environmentSystem) return

    // 根据关卡设置环境效果
    // 第1-2章：洞窟黑暗
    // 第3-4章：熔岩灼烧
    // 第5-6章：冰冻
    // 第7章以上：深渊侵蚀
    let environmentType = EnvironmentType.NONE

    if (this.chapter >= 1 && this.chapter <= 2) {
      environmentType = EnvironmentType.CAVE_DARKNESS
    } else if (this.chapter >= 3 && this.chapter <= 4) {
      environmentType = EnvironmentType.LAVA_BURN
    } else if (this.chapter >= 5 && this.chapter <= 6) {
      environmentType = EnvironmentType.FREEZE
    } else if (this.chapter >= 7) {
      environmentType = EnvironmentType.ABYSS_EROSION
    }

    if (environmentType !== EnvironmentType.NONE) {
      this.environmentSystem.setEnvironment(environmentType)
    }
  }

  create() {
    super.create()

    // 创建背景
    this.createBackground()

    // 创建顶部信息栏
    this.createTopBar()

    // 创建玩家区域
    this.createPlayerArea()

    // 创建敌人区域
    this.createEnemyArea()

    // 创建骰子区域
    this.createDiceArea()

    // 创建底部操作栏
    this.createBottomBar()

    // Task 3.8: 创建战斗日志UI
    this.uiController!.createBattleLogUI()

    // Task 3.8: 创建设置面板UI
    this.uiController!.createSettingsPanelUI()

    // Task 3.8: 创建计时器UI
    this.uiController!.createTimerUI()

    // Task 3.8: 创建动画加速按钮
    this.uiController!.createSpeedButton()

    // 开始战斗
    this.startBattle()

    // 检查并启动新手引导
    this.checkAndStartGuide()

    console.log(`BattleScene created for level ${this.chapter}-${this.level}`)
  }

  /**
   * 开始战斗
   */
  private async startBattle(): Promise<void> {
    if (!this.battleFSM || !this.waveManager) return

    // 加载第一波敌人
    await this.waveManager.startFirstWave()

    if (this.battleState) {
      this.battleState.enemies = this.waveManager.getCurrentEnemies()
    }

    // 更新敌人UI
    this.updateEnemyArea()

    // 开始战斗状态机
    this.battleFSM.transition('init_complete')

    // 记录战斗开始日志
    if (this.battleLogSystem) {
      this.battleLogSystem.logSystemEvent(`战斗开始 - 第${this.chapter}章第${this.level}关`, { chapter: this.chapter, level: this.level })
      logger.log('Battle started:', { chapter: this.chapter, level: this.level })
    }
  }

  /**
   * 创建背景
   */
  private createBackground(): void {
    this.add.rectangle(
      this.gameWidth / 2,
      this.gameHeight / 2,
      this.gameWidth,
      this.gameHeight,
      0x1a1a2e,
    )
  }

  /**
   * 创建顶部信息栏
   */
  private createTopBar(): void {
    // 返回按钮
    const backButton = this.createButton(
      this.getX(80),
      this.getY(60),
      '返回',
      this.getX(120),
      this.getY(60),
      () => {
        this.goToScene(SceneType.MENU)
      },
      {
        backgroundColor: 0x607D8B,
        hoverColor: 0x455A64,
        fontSize: '24px',
      },
    )

    // 关卡信息
    const levelText = this.createText(
      this.gameWidth / 2 - this.getX(100),
      this.getY(60),
      `第${this.chapter}章 ${this.level}关`,
      {
        fontSize: '32px',
        color: '#ffffff',
        fontStyle: 'bold',
      },
    )
    levelText.setOrigin(0.5)

    // 波次信息
    this.waveText = this.createText(
      this.gameWidth / 2 + this.getX(100),
      this.getY(60),
      '波次 1/1',
      {
        fontSize: '24px',
        color: '#ffffff',
      },
    )
    this.waveText.setOrigin(0.5)

    // 回合信息
    this.roundText = this.createText(
      this.gameWidth - this.getX(80),
      this.getY(60),
      '回合 1/20',
      {
        fontSize: '24px',
        color: '#ffffff',
      },
    )
    this.roundText.setOrigin(1, 0.5)
  }

  /**
   * 创建玩家区域
   */
  private createPlayerArea(): void {
    const playerY = this.getY(250)

    // 玩家头像
    const playerAvatar = this.add.circle(this.getX(100), playerY, this.getX(60), 0x4CAF50)

    // 玩家名称
    const playerName = this.createText(this.getX(100), playerY - this.getY(90), '玩家', {
      fontSize: '24px',
      color: '#ffffff',
      fontStyle: 'bold',
    })
    playerName.setOrigin(0.5)

    // 玩家HP条背景
    const hpBarWidth = this.getX(400)
    const hpBarHeight = this.getY(30)
    const hpBarX = this.getX(200)
    const hpBarY = playerY - this.getY(30)

    // 创建HP条
    this.playerHPBar = this.add.graphics()
    this.playerHPBar.setPosition(hpBarX, hpBarY)

    // HP文本
    this.playerHPText = this.createText(
      hpBarX + hpBarWidth / 2,
      hpBarY,
      '100/100',
      {
        fontSize: '18px',
        color: '#ffffff',
        fontStyle: 'bold',
      },
    )
    this.playerHPText.setOrigin(0.5)

    // 初始化HP条显示
    this.updatePlayerHPBar()
  }

  /**
   * 更新玩家HP条
   */
  private updatePlayerHPBar(): void {
    if (!this.battleState || !this.playerHPBar || !this.playerHPText) return

    const player = this.battleState.player
    const hpBarWidth = this.getX(400)
    const hpBarHeight = this.getY(30)
    const hpPercent = player.hp / player.max_hp

    // 清除旧的HP条
    this.playerHPBar.clear()

    // 绘制背景
    this.playerHPBar.fillStyle(0x333333)
    this.playerHPBar.fillRect(0, 0, hpBarWidth, hpBarHeight)

    // 绘制HP
    this.playerHPBar.fillStyle(0x4CAF50)
    this.playerHPBar.fillRect(0, 0, hpBarWidth * hpPercent, hpBarHeight)

    // 绘制边框
    this.playerHPBar.lineStyle(2, 0x2E7D32)
    this.playerHPBar.strokeRect(0, 0, hpBarWidth, hpBarHeight)

    // 更新HP文本
    this.playerHPText.setText(`${player.hp}/${player.max_hp}`)
  }

  /**
   * 创建敌人区域
   */
  private createEnemyArea(): void {
    // 敌人区域将在updateEnemyArea中动态创建
  }

  /**
   * 更新敌人区域
   */
  private updateEnemyArea(): void {
    if (!this.battleState) return

    // 清除旧的敌人UI
    this.clearEnemyUI()

    // 创建新的敌人UI
    const enemies = this.battleState.enemies
    const enemyCount = enemies.length

    if (enemyCount === 0) return

    const enemyY = this.getY(450)
    const gap = this.getX(150)
    const totalWidth = enemyCount * gap
    const startX = this.gameWidth - this.getX(100) - (enemyCount - 1) * gap

    enemies.forEach((enemy, index) => {
      const enemyX = startX - index * gap

      // 敌人头像
      const enemyColor = enemy.type === EnemyType.BOSS ? 0xFF5722 : (enemy.type === EnemyType.ELITE ? 0xFF9800 : 0x9E9E9E)
      const enemyAvatar = this.add.circle(enemyX, enemyY, this.getX(50), enemyColor)

      // 敌人名称
      const enemyName = this.createText(
        enemyX,
        enemyY - this.getY(80),
        enemy.name,
        {
          fontSize: '18px',
          color: '#ffffff',
          fontStyle: 'bold',
        },
      )
      enemyName.setOrigin(0.5)

      // 敌人HP条
      const hpBarWidth = this.getX(120)
      const hpBarHeight = this.getY(20)
      const hpBarX = enemyX - hpBarWidth / 2
      const hpBarY = enemyY + this.getY(70)

      const hpBar = this.add.graphics()
      hpBar.setPosition(hpBarX, hpBarY)

      // 绘制HP条背景
      hpBar.fillStyle(0x333333)
      hpBar.fillRect(0, 0, hpBarWidth, hpBarHeight)

      // 绘制HP条
      const hpPercent = enemy.hp / enemy.max_hp
      hpBar.fillStyle(enemyColor)
      hpBar.fillRect(0, 0, hpBarWidth * hpPercent, hpBarHeight)

      // 绘制边框
      hpBar.lineStyle(2, enemyColor)
      hpBar.strokeRect(0, 0, hpBarWidth, hpBarHeight)

      // HP文本
      const hpText = this.createText(
        enemyX,
        hpBarY,
        `${enemy.hp}/${enemy.max_hp}`,
        {
          fontSize: '14px',
          color: '#ffffff',
          fontStyle: 'bold',
        },
      )
      hpText.setOrigin(0.5)

      // 保存UI元素
      this.enemyHPBars.set(enemy.enemy_id, hpBar)
      this.enemyHPTexts.set(enemy.enemy_id, hpText)
    })
  }

  /**
   * 清除敌人UI
   */
  private clearEnemyUI(): void {
    this.enemyHPBars.forEach(bar => bar.destroy())
    this.enemyHPTexts.forEach(text => text.destroy())
    this.enemyHPBars.clear()
    this.enemyHPTexts.clear()
  }

  /**
   * 更新敌人HP条
   */
  private updateEnemyHPBar(enemyId: string): void {
    if (!this.battleState) return

    const enemy = this.battleState.enemies.find(e => e.enemy_id === enemyId)
    if (!enemy) return

    const hpBar = this.enemyHPBars.get(enemyId)
    const hpText = this.enemyHPTexts.get(enemyId)

    if (!hpBar || !hpText) return

    const hpBarWidth = this.getX(120)
    const hpBarHeight = this.getY(20)
    const hpPercent = enemy.hp / enemy.max_hp

    // 清除旧的HP条
    hpBar.clear()

    // 绘制背景
    hpBar.fillStyle(0x333333)
    hpBar.fillRect(0, 0, hpBarWidth, hpBarHeight)

    // 绘制HP
    const enemyColor = enemy.type === EnemyType.BOSS ? 0xFF5722 : (enemy.type === EnemyType.ELITE ? 0xFF9800 : 0x9E9E9E)
    hpBar.fillStyle(enemyColor)
    hpBar.fillRect(0, 0, hpBarWidth * hpPercent, hpBarHeight)

    // 绘制边框
    hpBar.lineStyle(2, enemyColor)
    hpBar.strokeRect(0, 0, hpBarWidth, hpBarHeight)

    // 更新HP文本
    hpText.setText(`${enemy.hp}/${enemy.max_hp}`)
  }

  /**
   * 创建骰子区域
   */
  private createDiceArea(): void {
    const diceY = this.getY(700)

    // 骰子区域背景
    const diceAreaBg = this.add.rectangle(
      this.gameWidth / 2,
      diceY,
      this.gameWidth - this.getX(40),
      this.getY(200),
      0x2a2a4e,
    )
    diceAreaBg.setStrokeStyle(2, 0x4a4a8e)

    // 骰子标题
    const diceTitle = this.createText(this.gameWidth / 2, diceY - this.getY(80), '骰子', {
      fontSize: '24px',
      color: '#ffffff',
      fontStyle: 'bold',
    })
    diceTitle.setOrigin(0.5)

    // 骰型显示
    this.patternText = this.createText(
      this.gameWidth / 2,
      diceY - this.getY(40),
      '骰型: 无',
      {
        fontSize: '18px',
        color: '#FFD700',
      },
    )
    this.patternText.setOrigin(0.5)

    // 创建5个骰子占位符
    const diceCount = 5
    const diceSize = this.getX(80)
    const gap = this.getX(20)
    const totalWidth = diceCount * diceSize + (diceCount - 1) * gap
    const startX = this.gameWidth / 2 - totalWidth / 2 + diceSize / 2

    for (let i = 0; i < diceCount; i++) {
      const diceX = startX + i * (diceSize + gap)

      // 骰子背景
      const diceBg = this.add.rectangle(diceX, diceY, diceSize, diceSize, 0x3a3a5e)
      diceBg.setStrokeStyle(2, 0x5a5a8e)
      diceBg.setInteractive({ useHandCursor: true })
      diceBg.setData('diceIndex', i)

      // 骰子点击事件
      diceBg.on('pointerdown', () => {
        this.onDiceClick(i)
      })

      // 骰子点数
      const diceValue = 1
      const diceText = this.createText(diceX, diceY, diceValue.toString(), {
        fontSize: '36px',
        color: '#ffffff',
        fontStyle: 'bold',
      })
      diceText.setOrigin(0.5)
      this.diceTexts.push(diceText)
    }
  }

  /**
   * 骰子点击事件
   */
  private onDiceClick(index: number): void {
    if (!this.diceSystem || !this.battleFSM) return

    // 检查当前状态是否允许选择骰子
    const currentState = this.battleFSM.getCurrentState()
    if (currentState !== BattleStateType.DICE_SELECT && currentState !== BattleStateType.REROLL_SELECT) {
      return
    }

    // 切换骰子选择状态
    this.diceSystem.selectDice(index)

    // 更新骰子UI
    this.updateDiceUI()
  }

  /**
   * 更新骰子UI
   */
  private updateDiceUI(): void {
    if (!this.diceSystem) return

    const dice = this.diceSystem.getDice()

    dice.forEach((diceData, index) => {
      if (index < this.diceTexts.length) {
        const text = this.diceTexts[index]
        text.setText(diceData.face.toString())

        // 根据状态改变颜色
        if (diceData.is_locked) {
          text.setColor('#FF6B6B') // 锁定显示红色
        } else if (diceData.is_selected) {
          text.setColor('#4ECDC4') // 选中显示青色
        } else {
          text.setColor('#ffffff') // 默认白色
        }
      }
    })
  }

  /**
   * 更新骰型显示
   */
  private updatePatternDisplay(pattern: PatternResult | null): void {
    if (!this.patternText) return

    if (pattern) {
      this.patternText.setText(`骰型: ${pattern.pattern_name} (x${pattern.multiplier})`)
      this.patternText.setColor('#FFD700')
    } else {
      this.patternText.setText('骰型: 无')
      this.patternText.setColor('#888888')
    }
  }

  /**
   * 创建底部操作栏
   */
  private createBottomBar(): void {
    const buttonWidth = this.getX(200)
    const buttonHeight = this.getY(80)
    const gap = this.getX(40)
    const startY = this.gameHeight - this.getY(150)

    // 投掷按钮
    const rollButton = this.createButton(
      this.gameWidth / 2 - buttonWidth / 2 - gap / 2,
      startY,
      '投掷',
      buttonWidth,
      buttonHeight,
      () => {
        this.onRollButtonClick()
      },
      {
        backgroundColor: 0x4CAF50,
        hoverColor: 0x388E3C,
        fontSize: '32px',
      },
    )

    // 重掷按钮
    const rerollButton = this.createButton(
      this.gameWidth / 2 + buttonWidth / 2 + gap / 2,
      startY,
      '重掷',
      buttonWidth,
      buttonHeight,
      () => {
        this.onRerollButtonClick()
      },
      {
        backgroundColor: 0xFF9800,
        hoverColor: 0xF57C00,
        fontSize: '32px',
      },
    )

    // 重掷次数显示
    this.updateRerollDisplay()
  }

  /**
   * 更新重掷次数显示
   */
  private updateRerollDisplay(): void {
    // 移除旧的重掷文本
    const oldRerollText = this.children.getByName('rerollText')
    if (oldRerollText) {
      oldRerollText.destroy()
    }

    if (!this.battleState) return

    const startY = this.gameHeight - this.getY(150)
    const rerollText = this.createText(
      this.gameWidth / 2,
      startY - this.getY(80) / 2 - this.getY(30),
      `重掷次数: ${'●'.repeat(this.battleState.player.reroll_left)}${'○'.repeat(this.battleState.player.reroll_per_round - this.battleState.player.reroll_left)}`,
      {
        fontSize: '20px',
        color: '#ffffff',
      },
    )
    rerollText.setOrigin(0.5)
    rerollText.setName('rerollText')
  }

  /**
   * 投掷按钮点击事件
   */
  private async onRollButtonClick(): Promise<void> {
    if (!this.battleFSM || !this.rollSystem) return

    const currentState = this.battleFSM.getCurrentState()

    if (currentState === BattleStateType.DICE_ROLL) {
      // 投掷所有骰子
      await this.rollSystem.rollAllDice()

      // 更新骰子UI
      this.updateDiceUI()

      // 转移到骰子选择状态
      this.battleFSM.transition('roll_complete')
    } else if (currentState === BattleStateType.REROLL_SELECT) {
      // 选择攻击，进行骰型判定
      this.battleFSM.transition('attack_selected')
    }
    // REROLLING 状态：投掷按钮被禁用，等待动画完成
  }

  /**
   * 重掷按钮点击事件
   */
  private async onRerollButtonClick(): Promise<void> {
    if (!this.battleFSM || !this.rollSystem || !this.diceSystem) return

    const currentState = this.battleFSM.getCurrentState()

    if (currentState === BattleStateType.REROLL_SELECT) {
      // 检查是否有重掷次数
      if (!this.rollSystem.canReroll()) {
        console.log('No reroll attempts left')
        // 显示重掷次数耗尽的提示
        this.showRerollExhaustedHint()
        return
      }

      // 获取未锁定的骰子
      const unlockedDice = this.diceSystem.getUnlockedDice()
      const indices = unlockedDice.map(dice => dice.index)

      if (indices.length === 0) {
        console.log('No unlocked dice to reroll')
        return
      }

      // 触发重掷流程：通知 FSM 进入 REROLLING 状态
      this.battleFSM.transition('reroll_selected')

      // 重掷骰子（FSM 已切换到 REROLLING，重掷动画由这里触发）
      await this.rollSystem.rerollDice(indices)

      // 更新骰子UI
      this.updateDiceUI()

      // 更新重掷次数显示
      this.updateRerollDisplay()

      // 重掷动画完成后通知 FSM
      this.battleFSM.transition('reroll_complete')
    }
  }

  /**
   * 显示重掷次数耗尽的提示
   */
  private showRerollExhaustedHint(): void {
    // 移除旧提示
    const oldHint = this.children.getByName('rerollExhaustedHint')
    if (oldHint) oldHint.destroy()

    const hint = this.createText(
      this.gameWidth / 2,
      this.gameHeight - this.getY(280),
      '重掷次数已用完！',
      {
        fontSize: '20px',
        color: '#FF5722',
        fontStyle: 'bold',
      },
    )
    hint.setOrigin(0.5)
    hint.setName('rerollExhaustedHint')

    // 2秒后自动消失
    this.time.delayedCall(2000, () => {
      if (hint && hint.active) {
        hint.destroy()
      }
    })
  }

  /**
   * 注册事件监听器
   */
  private registerEventListeners(): void {
    // FSM状态变化事件
    eventManager.on('FSM_STATE_CHANGED', (data: any) => {
      this.onFSMStateChanged(data)
    })

    // 骰子投掷完成事件（首次投掷）
    eventManager.on('ROLL_COMPLETE', (data: any) => {
      this.onRollComplete(data)
    })

    // 重掷完成事件（重掷后）
    eventManager.on('REROLL_COMPLETE', (data: any) => {
      this.onRerollComplete(data)
    })

    // 玩家回合开始事件
    eventManager.on('PLAYER_TURN_START', (data: any) => {
      this.onPlayerTurnStart(data)
    })

    // 骰子投掷完成事件（RollSystem 动画完成后发出）
    eventManager.on('ROLL_COMPLETE', (data: any) => {
      this.onRollComplete(data)
    })

    // 骰型判定事件
    eventManager.on('PATTERN_CHECK', (data: any) => {
      this.onPatternCheck(data)
    })

    // 骰型匹配事件
    eventManager.on('PATTERN_MATCHED', (data: any) => {
      this.onPatternMatched(data)
    })

    // 攻击执行事件
    eventManager.on('ATTACK_EXECUTE', (data: any) => {
      this.onAttackExecute(data)
    })

    // 敌人回合事件
    eventManager.on('ENEMY_TURN', (data: any) => {
      this.onEnemyTurn(data)
    })

    // 波次切换事件
    eventManager.on('WAVE_TRANSITION', (data: any) => {
      this.onWaveTransition(data)
    })

    // 玩家受伤事件
    eventManager.on('PLAYER_DAMAGED', (data: any) => {
      this.onPlayerDamaged(data)
    })

    // 敌人受伤事件
    eventManager.on('ENEMY_DAMAGED', (data: any) => {
      this.onEnemyDamaged(data)
    })

    // 敌人死亡事件
    eventManager.on('ENEMY_KILLED', (data: any) => {
      this.onEnemyKilled(data)
    })

    // 战斗胜利事件
    eventManager.on('BATTLE_VICTORY', (data: any) => {
      this.onBattleVictory(data)
    })

    // 战斗失败事件
    eventManager.on('BATTLE_DEFEAT', (data: any) => {
      this.onBattleDefeat(data)
    })

    // 战斗结束事件
    eventManager.on('BATTLE_END', (data: any) => {
      this.onBattleEnd(data)
    })

    // Task 3.3: 升级事件
    eventManager.on('LEVEL_UP', (data: any) => {
      this.onLevelUp(data)
    })
  }

  /**
   * FSM状态变化处理
   */
  private onFSMStateChanged(data: any): void {
    console.log(`FSM State Changed: ${data.from} -> ${data.to}`)

    // 根据状态变化更新UI
    switch (data.to) {
      case BattleStateType.PLAYER_TURN_START:
        this.updateRoundDisplay()
        break
      case BattleStateType.DICE_ROLL:
        // 等待玩家点击投掷
        break
      case BattleStateType.DICE_SELECT:
        // 等待玩家选择骰子
        break
      case BattleStateType.REROLL_SELECT:
        // 等待玩家选择重掷或攻击
        break
      case BattleStateType.PATTERN_CHECK:
        // 自动进行骰型判定
        this.performPatternCheck()
        break
      case BattleStateType.ATTACK_EXECUTE:
        // 自动执行攻击
        this.performAttack()
        break
      case BattleStateType.ENEMY_TURN:
        // 自动执行敌人回合
        this.performEnemyTurn()
        break
      case BattleStateType.WAVE_TRANSITION:
        // 自动切换波次
        this.performWaveTransition()
        break
      case BattleStateType.BATTLE_VICTORY:
        // 战斗胜利
        this.handleBattleVictory()
        break
      case BattleStateType.BATTLE_DEFEAT:
        // 战斗失败
        this.handleBattleDefeat()
        break
      case BattleStateType.BATTLE_END:
        // 战斗结束
        this.handleBattleEnd()
        break
    }
  }

  /**
   * 玩家回合开始处理
   */
  private onPlayerTurnStart(data: any): void {
    console.log(`Player Turn Start: Round ${data.round}`)

    if (!this.battleState) return

    // 记录回合开始日志
    if (this.battleLogSystem) {
      this.battleLogSystem.logSystemEvent(`第${data.round}回合开始`, { round: data.round })
      logger.log('Player turn start:', { round: data.round })
    }

    // 重置重掷次数
    this.battleState.player.reroll_left = this.battleState.player.reroll_per_round
    this.updateRerollDisplay()

    // Task 3.5: 回合开始时应用护盾（L006效果）
    if (this.shieldSystem) {
      this.shieldSystem.applyShieldOnTurnStart()
    }

    // Task 3.7: 回合开始时应用环境效果
    if (this.environmentSystem) {
      this.environmentSystem.applyEnvironmentEffectOnTurnStart(
        this.battleState.player,
        this.battleState.enemies
      )
    }

    // Task 3.2: 回合开始时触发附魔效果（E005锁定锚）
    if (this.enchantSystem && this.diceSystem && this.battleState) {
      const enchantSys = this.enchantSystem
      const player = this.battleState.player
      const dice = this.diceSystem.getDice()
      dice.forEach(d => {
        enchantSys.triggerEnchantEffect(
          'TURN_START' as any,
          d,
          player,
          dice,
          0
        )
      })
    }
  }

  /**
   * 骰子投掷完成处理
   */
  private async onRollComplete(data: any): Promise<void> {
    console.log('Roll Complete:', data.dice)

    if (!this.battleState || !this.diceSystem) return

    // 更新骰子UI
    this.updateDiceUI()

    // Task 3.1: 触发材质效果（铁质·剑气）
    if (this.materialSystem && this.damageCalculator) {
      const dice = this.diceSystem.getDice()
      for (const d of dice) {
        const materialResult = await this.materialSystem.triggerMaterialEffect(
          'REROLL',
          d,
          this.battleState.player,
          this.battleState.enemies[0], // 使用第一个敌人作为目标
          this.battleState.enemies,
          d.face
        )

        // 记录材质效果日志
        if (this.battleLogSystem && materialResult && materialResult.effect_type) {
          const materialName = d.material || '未知'
          const effectDesc = materialResult.effect_type
          const targetName = this.battleState.enemies[0]?.name || this.battleState.enemies[0]?.enemy_id || '敌人'
          this.battleLogSystem.logMaterialEffect(materialName, effectDesc, targetName)
          logger.log('Material effect triggered (reroll):', { material: materialName, effect: effectDesc })
        }
      }
    }

    // Task 3.2: 触发附魔效果（E001磁铁、E002阶梯·上、E003阶梯·下、E004镜像）
    if (this.enchantSystem) {
      const dice = this.diceSystem.getDice()
      const rerollCount = this.battleState.player.reroll_per_round - this.battleState.player.reroll_left

      for (const d of dice) {
        const results = await this.enchantSystem.triggerEnchantEffect(
          'REROLL' as any,
          d,
          this.battleState.player,
          dice,
          rerollCount
        )

        // 处理附魔效果结果
        for (const result of results) {
          if (result.effect_type === 'MIRROR') {
            // E004镜像：其他骰子同步
            this.updateDiceUI()
          }
        }
      }
    }
  }

  /**
   * 骰型判定处理
   */
  private onPatternCheck(data: any): void {
    console.log('Pattern Check:', data.dice)
  }

  /**
   * 骰型匹配处理
   */
  private onPatternMatched(data: any): void {
    console.log(`Pattern Matched: ${data.pattern_name} (x${data.multiplier})`)

    // 记录骰型匹配日志
    if (this.battleLogSystem) {
      this.battleLogSystem.logPatternMatch(data.pattern_name, data.multiplier)
      logger.log('Pattern matched:', { pattern_name: data.pattern_name, multiplier: data.multiplier })
    }

    // 更新骰型显示
    if (this.battleState) {
      this.battleState.pattern_result = {
        pattern_id: data.pattern_id,
        pattern_name: data.pattern_name,
        multiplier: data.multiplier,
        special_effect: null,
        matched_dice: data.matched_dice,
      }
      this.updatePatternDisplay(this.battleState.pattern_result)
    }

    // 骰型判定完成，转移到攻击执行
    if (this.battleFSM) {
      this.battleFSM.transition('pattern_check_complete')
    }
  }

  /**
   * 重掷完成处理（RollSystem 动画完成后触发）
   */
  private onRerollComplete(data: any): void {
    console.log('Reroll Complete:', data)

    // 更新骰子UI（显示最终结果）
    this.updateDiceUI()

    // 更新重掷次数显示
    this.updateRerollDisplay()

    // 通知 FSM 重掷完成，转移到骰子选择状态
    if (this.battleFSM) {
      this.battleFSM.transition('reroll_complete')
    }
  }

  /**
   * 攻击执行处理
   */
  private onAttackExecute(data: any): void {
    console.log('Attack Execute:', data)

    // 记录攻击执行日志
    if (this.battleLogSystem && data.target) {
      this.battleLogSystem.logPlayerAction('攻击', data.target.name || data.target.enemy_id)
      logger.log('Attack executed:', { target: data.target })
    }
  }

  /**
   * 敌人回合处理
   */
  private onEnemyTurn(data: any): void {
    console.log('Enemy Turn:', data.enemies)

    // 记录敌人回合日志
    if (this.battleLogSystem && data.enemies) {
      const enemyNames = data.enemies.map((e: any) => e.name || e.enemy_id).join(', ')
      this.battleLogSystem.logSystemEvent(`敌人回合：${enemyNames}`, { enemies: data.enemies })
      logger.log('Enemy turn started:', { enemies: data.enemies })
    }
  }

  /**
   * 波次切换处理
   */
  private onWaveTransition(data: any): void {
    console.log('Wave Transition:', data)

    // 记录波次切换日志
    if (this.battleLogSystem) {
      const waveNumber = data.wave || this.battleState?.current_wave || 1
      this.battleLogSystem.logSystemEvent(`波次切换：第${waveNumber}波`, { wave: waveNumber })
      logger.log('Wave transition:', { wave: waveNumber })
    }
  }

  /**
   * 玩家受伤处理
   */
  private onPlayerDamaged(data: any): void {
    console.log('Player Damaged:', data)

    // 记录玩家受伤日志
    if (this.battleLogSystem && data.damage !== undefined) {
      const damage = data.damage || 0
      this.battleLogSystem.logDamage('敌人', '玩家', damage, data.isCrit || false)
      logger.log('Player damaged:', { damage, isCrit: data.isCrit })
    }

    // 更新玩家HP条
    this.updatePlayerHPBar()
  }

  /**
   * 敌人受伤处理
   */
  private onEnemyDamaged(data: any): void {
    console.log('Enemy Damaged:', data)

    // 记录敌人受伤日志
    if (this.battleLogSystem && data.enemy && data.damage !== undefined) {
      const damage = data.damage || 0
      const enemyName = data.enemy.name || data.enemy.enemy_id
      this.battleLogSystem.logDamage('玩家', enemyName, damage, data.isCrit || false)
      logger.log('Enemy damaged:', { enemy: enemyName, damage, isCrit: data.isCrit })
    }

    // 更新敌人HP条
    if (data.enemy) {
      this.updateEnemyHPBar(data.enemy.enemy_id)
    }
  }

  /**
   * 敌人死亡处理
   */
  private onEnemyKilled(data: any): void {
    console.log('Enemy Killed:', data)

    // 记录敌人死亡日志
    if (this.battleLogSystem && data.enemy) {
      const enemyName = data.enemy.name || data.enemy.enemy_id
      this.battleLogSystem.logSystemEvent(`敌人${enemyName}被击败`, { enemy: data.enemy })
      logger.log('Enemy killed:', { enemy: enemyName })
    }

    if (!this.battleState) return

    // 更新敌人HP条
    if (data.enemy) {
      this.updateEnemyHPBar(data.enemy.enemy_id)
    }

    // Task 3.3: 击杀敌人获得经验
    if (this.upgradeSystem && data.enemy) {
      const expGain = this.upgradeSystem.gainExp(data.enemy.type)
      console.log(`Exp gained: ${expGain}`)
    }

    // Task 3.6: 击杀敌人获得金币
    if (this.economySystem && data.enemy) {
      let goldGain = 0
      switch (data.enemy.type) {
        case EnemyType.NORMAL:
          goldGain = 10
          break
        case EnemyType.ELITE:
          goldGain = 30
          break
        case EnemyType.BOSS:
          goldGain = 100
          break
      }
      this.economySystem.addGold(goldGain)
      console.log(`Gold gained: ${goldGain}`)
    }
  }

  /**
   * 战斗胜利处理
   */
  private onBattleVictory(data: any): void {
    console.log('Battle Victory:', data)

    // 记录战斗胜利日志
    if (this.battleLogSystem) {
      this.battleLogSystem.logSystemEvent('战斗胜利！', { chapter: this.chapter, level: this.level })
      logger.log('Battle victory:', { chapter: this.chapter, level: this.level })
    }
  }

  /**
   * 战斗失败处理
   */
  private onBattleDefeat(data: any): void {
    console.log('Battle Defeat:', data)

    // 记录战斗失败日志
    if (this.battleLogSystem) {
      this.battleLogSystem.logSystemEvent('战斗失败', { chapter: this.chapter, level: this.level })
      logger.log('Battle defeat:', { chapter: this.chapter, level: this.level })
    }
  }

  /**
   * 战斗结束处理
   */
  private onBattleEnd(data: any): void {
    console.log('Battle End:', data)

    // 记录战斗结束日志
    if (this.battleLogSystem) {
      const result = data.result || 'UNKNOWN'
      this.battleLogSystem.logSystemEvent(`战斗结束 - ${result}`, { result, chapter: this.chapter, level: this.level })
      logger.log('Battle ended:', { result, chapter: this.chapter, level: this.level })
    }
  }

  /**
   * Task 3.3: 升级处理
   */
  private onLevelUp(data: any): void {
    console.log(`Level Up: ${data.level}`)

    if (!this.upgradeSystem || !this.battleState) return

    // 记录升级日志
    if (this.battleLogSystem) {
      this.battleLogSystem.logUpgrade(`等级${data.level}`, '玩家升级')
      logger.log('Level up:', { level: data.level })
    }

    // 获取升级选项
    const upgradeOptions = this.upgradeSystem.getUpgradeOptions(3)

    // 这里应该显示升级选择UI
    // 暂时只打印日志
    console.log('Upgrade options:', upgradeOptions.map(opt => opt.name))

    // 暂时自动选择第一个升级
    if (upgradeOptions.length > 0) {
      const selectedUpgrade = upgradeOptions[0]
      const result = this.upgradeSystem.applyUpgrade(selectedUpgrade.upgrade_id)
      console.log(`Applied upgrade: ${result?.name}`)

      // 记录升级应用日志
      if (this.battleLogSystem && result) {
        this.battleLogSystem.logUpgrade(result.upgrade_id, result.name)
        logger.log('Upgrade applied:', { upgrade_id: result.upgrade_id, name: result.name })
      }

      // 更新玩家UI
      this.updatePlayerHPBar()
    }
  }

  /**
   * 执行骰型判定
   */
  private performPatternCheck(): void {
    if (!this.patternSystem || !this.diceSystem || !this.battleState) return

    const dice = this.diceSystem.getDice()
    const pattern = this.patternSystem.checkPattern(dice)

    if (pattern) {
      // 骰型匹配
      this.battleState.pattern_result = pattern
      this.updatePatternDisplay(pattern)

      // 检查是否有一一归元（完全恢复HP）
      if (pattern.special_effect === 'HEAL_FULL' && this.damageCalculator) {
        this.damageCalculator.fullHealPlayer(this.battleState.player)
        this.updatePlayerHPBar()
      }
    } else {
      // 没有骰型
      this.battleState.pattern_result = null
      this.updatePatternDisplay(null)
    }

    // 骰型判定完成
    if (this.battleFSM) {
      this.battleFSM.transition('pattern_check_complete')
    }
  }

  /**
   * 执行攻击
   */
  private async performAttack(): Promise<void> {
    if (!this.damageCalculator || !this.battleState || !this.battleFSM) return

    const player = this.battleState.player
    const dice = player.dice
    const pattern = this.battleState.pattern_result

    // 获取目标敌人
    const targetIndex = player.target_index
    const aliveEnemies = this.battleState.enemies.filter(e => e.is_alive)

    if (aliveEnemies.length === 0) {
      // 没有敌人，战斗胜利
      this.battleFSM.transition('all_enemies_dead')
      return
    }

    const target = aliveEnemies[Math.min(targetIndex, aliveEnemies.length - 1)]

    // Task 3.2: 触发附魔效果（E006连击印记、E007暴击骰、E008回响、E009贪婪、E010守护、E011献祭）
    if (this.enchantSystem) {
      const rerollCount = player.reroll_per_round - player.reroll_left

      for (const d of dice) {
        const results = await this.enchantSystem.triggerEnchantEffect(
          'ATTACK' as any,
          d,
          player,
          dice,
          rerollCount
        )

        // 处理附魔效果结果
        for (const result of results) {
          if (result.effect_type === 'CRIT_DICE') {
            // E007暴击骰：该骰子点数x1.5
            console.log(`Crit Dice bonus: ${result.damage_bonus}`)
            
            // 记录附魔效果日志
            if (this.battleLogSystem && result.enchant_id) {
              const enchantName = result.enchant_id
              const effectDesc = '暴击骰效果'
              const targetName = target.name || target.enemy_id
              this.battleLogSystem.logEnchantEffect(enchantName, effectDesc, targetName)
              logger.log('Enchant effect triggered:', { enchant: enchantName, effect: effectDesc })
            }
          } else if (result.effect_type === 'GREED') {
            // E009贪婪：骰子为6时金币+50%
            if (this.economySystem && result.gold_bonus) {
              this.economySystem.addGold(result.gold_bonus)
              console.log(`Greed bonus gold: ${result.gold_bonus}`)
              
              // 记录附魔效果日志
              if (this.battleLogSystem && result.enchant_id) {
                const enchantName = result.enchant_id
                const effectDesc = `贪婪效果：获得${result.gold_bonus}金币`
                this.battleLogSystem.logEnchantEffect(enchantName, effectDesc, '玩家')
                logger.log('Enchant effect triggered:', { enchant: enchantName, effect: effectDesc })
              }
            }
          } else if (result.effect_type === 'GUARDIAN') {
            // E010守护：骰子偶数时获得护盾
            if (this.shieldSystem && result.shield_amount) {
              this.shieldSystem.addShield(result.shield_amount)
              console.log(`Guardian shield: ${result.shield_amount}`)
              
              // 记录护盾获得日志
              if (this.battleLogSystem) {
                this.battleLogSystem.logShield('玩家', result.shield_amount, 'add')
                logger.log('Shield added:', { amount: result.shield_amount })
              }
              
              // 记录附魔效果日志
              if (this.battleLogSystem && result.enchant_id) {
                const enchantName = result.enchant_id
                const effectDesc = `守护效果：获得${result.shield_amount}护盾`
                this.battleLogSystem.logEnchantEffect(enchantName, effectDesc, '玩家')
                logger.log('Enchant effect triggered:', { enchant: enchantName, effect: effectDesc })
              }
            }
          } else if (result.effect_type === 'SACRIFICE') {
            // E011献祭：消耗10%HP，该骰子点数翻倍
            console.log(`Sacrifice HP cost, damage bonus: ${result.damage_bonus}`)
            this.updatePlayerHPBar()
            
            // 记录附魔效果日志
            if (this.battleLogSystem && result.enchant_id) {
              const enchantName = result.enchant_id
              const effectDesc = `献祭效果：消耗HP，伤害+${result.damage_bonus}`
              this.battleLogSystem.logEnchantEffect(enchantName, effectDesc, '玩家')
              logger.log('Enchant effect triggered:', { enchant: enchantName, effect: effectDesc })
            }
          } else if (result.effect_type === 'ECHO') {
            // E008回响：重掷>=2次时攻击后返还1次
            if (result.reroll_returned) {
              player.reroll_left++
              this.updateRerollDisplay()
              console.log('Echo returned 1 reroll')
              
              // 记录附魔效果日志
              if (this.battleLogSystem && result.enchant_id) {
                const enchantName = result.enchant_id
                const effectDesc = '回响效果：返还1次重掷'
                this.battleLogSystem.logEnchantEffect(enchantName, effectDesc, '玩家')
                logger.log('Enchant effect triggered:', { enchant: enchantName, effect: effectDesc })
              }
            }
          }
        }
      }
    }

    // 计算伤害
    const damageResult = this.damageCalculator.calculateDamage(player, dice, pattern, target)

    // 记录伤害日志（非暴击）
    if (this.battleLogSystem && !damageResult.is_critical) {
      const enemyName = target.name || target.enemy_id
      this.battleLogSystem.logDamage('玩家', enemyName, damageResult.final_damage, false)
    }

    // Task 3.4: 暴击判定和效果
    if (this.criticalSystem && damageResult.is_critical) {
      const critResult = this.criticalSystem.calculateCriticalDamage(damageResult.final_damage)

      // 记录暴击日志
      if (this.battleLogSystem) {
        const enemyName = target.name || target.enemy_id
        this.battleLogSystem.logDamage('玩家', enemyName, critResult.damage, true)
        logger.log('Critical hit:', { enemy: enemyName, damage: critResult.damage })
      }

      // 显示暴击效果
      const enemyUI = this.enemyHPBars.get(target.enemy_id)
      if (enemyUI) {
        this.criticalSystem.performCriticalEffect(enemyUI.x, enemyUI.y, critResult.damage)
      }
    }

    // 应用伤害
    this.damageCalculator.applyDamageToEnemy(target, damageResult)

    // Task 3.1: 触发材质效果（钢质·巨剑、铜质·大锤、银质·飞刃、金质·圣光、暗质·诅咒）
    if (this.materialSystem && this.damageCalculator) {
      for (const d of dice) {
        const materialResult = await this.materialSystem.triggerMaterialEffect(
          'ATTACK',
          d,
          player,
          target,
          this.battleState.enemies,
          damageResult.final_damage
        )

        if (materialResult) {
          console.log(`Material effect: ${materialResult.effect_type}`)
          
          // 记录材质效果日志
          if (this.battleLogSystem && materialResult.effect_type) {
            const materialName = d.material || '未知'
            const effectDesc = materialResult.effect_type
            const targetName = target.name || target.enemy_id
            this.battleLogSystem.logMaterialEffect(materialName, effectDesc, targetName)
            logger.log('Material effect triggered:', { material: materialName, effect: effectDesc, target: targetName })
          }

          // 更新敌人HP条（如果材质效果造成伤害）
          if (materialResult.damage && materialResult.target_ids) {
            for (const enemyId of materialResult.target_ids) {
              this.updateEnemyHPBar(enemyId)
            }
          }

          // 更新玩家HP条（如果材质效果回复HP）
          if (materialResult.heal) {
            // 记录治疗日志
            if (this.battleLogSystem) {
              const materialName = d.material || '未知'
              this.battleLogSystem.logHeal(materialName, '玩家', materialResult.heal)
              logger.log('Heal from material:', { material: materialName, heal: materialResult.heal })
            }
            this.updatePlayerHPBar()
          }
        }
      }
    }

    // 更新敌人HP条
    this.updateEnemyHPBar(target.enemy_id)

    // 显示伤害跳字
    const enemyUI = this.enemyHPBars.get(target.enemy_id)
    if (enemyUI) {
      const config = this.damageCalculator.createDamageNumberConfig(
        enemyUI.x,
        enemyUI.y,
        damageResult.final_damage,
        pattern ? pattern.multiplier : 1.0,
        damageResult.is_critical
      )
      this.damageCalculator.showDamageNumber(config)
    }

    // 检查战斗结果
    const allEnemiesDead = this.battleState.enemies.every(e => !e.is_alive)
    const playerDead = player.hp <= 0

    if (allEnemiesDead) {
      // 所有敌人死亡，战斗胜利
      this.battleFSM.transition('all_enemies_dead')
    } else if (playerDead) {
      // 玩家死亡，战斗失败
      this.battleFSM.transition('player_dead')
    } else {
      // 继续战斗，进入敌人回合
      this.battleFSM.transition('attack_complete')
    }
  }

  /**
   * 执行敌人回合
   */
  private async performEnemyTurn(): Promise<void> {
    if (!this.enemyAI || !this.damageCalculator || !this.battleState || !this.battleFSM) return

    const player = this.battleState.player
    const enemies = this.battleState.enemies.filter(e => e.is_alive)

    // 依次执行每个敌人的AI
    for (const enemy of enemies) {
      const decision = await this.enemyAI.executeEnemyTurn(enemy, player, enemies)

      // 执行攻击
      if (decision.action_type === 'ATTACK' && decision.damage) {
        // 记录敌人攻击日志
        if (this.battleLogSystem) {
          const enemyName = enemy.name || enemy.enemy_id
          this.battleLogSystem.logEnemyAction(enemyName, '攻击', '玩家')
          logger.log('Enemy attack:', { enemy: enemyName, damage: decision.damage })
        }

        // Task 3.5: 先扣除护盾
        if (this.shieldSystem) {
          const shieldDamage = this.shieldSystem.deductShield(decision.damage)
          const remainingDamage = decision.damage - shieldDamage

          // 记录护盾抵消日志
          if (this.battleLogSystem && shieldDamage > 0) {
            this.battleLogSystem.logShield('玩家', shieldDamage, 'remove')
            logger.log('Shield deducted:', { shieldDamage, remainingDamage })
          }

          // 应用剩余伤害
          if (remainingDamage > 0) {
            const damageResult = this.damageCalculator.calculatePlayerDamage(player, remainingDamage)
            this.damageCalculator.applyDamageToPlayer(player, damageResult)
          }
        } else {
          // 没有护盾系统，直接应用伤害
          const damageResult = this.damageCalculator.calculatePlayerDamage(player, decision.damage)
          this.damageCalculator.applyDamageToPlayer(player, damageResult)
        }

        this.updatePlayerHPBar()

        // 检查玩家是否死亡
        if (player.hp <= 0) {
          this.battleFSM.transition('player_dead')
          return
        }
      } else if (decision.action_type === 'SKILL' && decision.skill_id) {
        // 记录敌人技能使用日志
        if (this.battleLogSystem) {
          const enemyName = enemy.name || enemy.enemy_id
          this.battleLogSystem.logSkillUse(decision.skill_id, enemyName, '玩家')
          logger.log('Enemy skill used:', { enemy: enemyName, skill: decision.skill_id })
        }
      }
    }

    // 更新敌人技能冷却
    if (this.waveManager) {
      this.waveManager.updateEnemySkillCooldowns()
    }

    // 检查波次是否清空
    const waveCleared = this.battleState.enemies.every(e => !e.is_alive)

    if (waveCleared) {
      // 波次清空
      this.battleFSM.transition('wave_cleared')
    } else {
      // 继续战斗
      this.battleFSM.transition('continue_battle')
    }
  }

  /**
   * 执行波次切换
   */
  private async performWaveTransition(): Promise<void> {
    if (!this.waveManager || !this.battleState || !this.battleFSM) return

    // 检查是否所有波次都已清空
    if (this.waveManager.isAllWavesCleared()) {
      // 所有波次清空，战斗胜利
      this.battleFSM.transition('all_waves_cleared')
      return
    }

    // 切换到下一波，等待完成后才更新状态
    await this.waveManager.nextWave()

    // 更新敌人（nextWave 已完成，敌人数据已加载）
    this.battleState.enemies = this.waveManager.getCurrentEnemies()
    this.battleState.current_wave = this.waveManager.getCurrentWave()

    // 更新UI
    this.updateEnemyArea()
    this.updateWaveDisplay()

    // 波次切换完成，再通知 FSM
    this.battleFSM.transition('wave_transition_complete')
  }

  /**
   * 处理战斗胜利
   */
  private handleBattleVictory(): void {
    if (!this.battleSettlementSystem) return

    // 计算结算
    const settlement = this.battleSettlementSystem.calculateSettlement()

    // 应用奖励
    this.battleSettlementSystem.applySettlementRewards()

    // Task 3.6: 应用经济系统奖励
    if (this.economySystem && this.battleState) {
      const stageId = this.battleState.stage_id
      const goldReward = this.economySystem.applyStageReward(stageId, true)
      console.log(`Victory gold reward: ${goldReward}`)

      // 检查是否是Boss关卡首次通关
      if (this.level % 5 === 0) {
        const gemReward = this.economySystem.applyBossFirstClearReward(stageId)
        console.log(`Boss first clear gem reward: ${gemReward}`)
      }

      // 检查是否是每章最终关
      if (this.level === 10) {
        const gemReward = this.economySystem.applyChapterFinalClearReward(stageId)
        console.log(`Chapter final clear gem reward: ${gemReward}`)
      }
    }

    // 显示胜利结算弹窗
    this.battleSettlementSystem.showVictorySettlement()

    // 胜利完成
    if (this.battleFSM) {
      this.battleFSM.transition('victory_complete')
    }
  }

  /**
   * 处理战斗失败
   */
  private handleBattleDefeat(): void {
    if (!this.battleSettlementSystem) return

    // 计算结算
    const settlement = this.battleSettlementSystem.calculateSettlement()

    // 应用奖励（失败也有30%奖励）
    this.battleSettlementSystem.applySettlementRewards()

    // Task 3.6: 应用经济系统奖励（失败时30%）
    if (this.economySystem && this.battleState) {
      const stageId = this.battleState.stage_id
      const goldReward = this.economySystem.applyStageReward(stageId, false)
      console.log(`Defeat gold reward (30%): ${goldReward}`)
    }

    // 显示失败结算弹窗
    this.battleSettlementSystem.showDefeatSettlement()

    // 失败完成
    if (this.battleFSM) {
      this.battleFSM.transition('defeat_complete')
    }
  }

  /**
   * 处理战斗结束
   */
  private handleBattleEnd(): void {
    // 保存战斗数据
    this.saveBattleData()

    // 清理事件监听器
    this.cleanupEventListeners()
  }

  /**
   * 清理事件监听器
   */
  private cleanupEventListeners(): void {
    eventManager.removeAllListeners()
  }

  /**
   * 更新回合显示
   */
  private updateRoundDisplay(): void {
    if (!this.battleState || !this.roundText) return

    this.roundText.setText(`回合 ${this.battleState.current_round}/${this.battleState.max_round}`)
  }

  /**
   * 更新波次显示
   */
  private updateWaveDisplay(): void {
    if (!this.waveManager || !this.waveText) return

    this.waveText.setText(`波次 ${this.waveManager.getCurrentWave()}/${this.waveManager.getTotalWaves()}`)
  }

  /**
   * 保存战斗数据
   */
  private saveBattleData(): void {
    if (!this.battleState) return

    // 更新玩家HP和重掷次数
    dataManager.updatePlayerData({
      hp: this.battleState.player.hp,
      rerollCount: this.battleState.player.reroll_left,
    })

    console.log('Battle data saved')
  }

  update(time: number, delta: number): void {
    // 更新逻辑
  }

  /**
   * 场景关闭时清理资源
   */
  shutdown(): void {
    console.log('[BattleScene] Shutting down...')

    // 清理引导系统
    if (this.guideSystem) {
      this.guideSystem.forceEndGuide()
      this.guideSystem = null
    }

    // 清理UI控制器
    if (this.uiController) {
      this.uiController.destroy()
      this.uiController = null
    }

    // 清理战斗日志系统
    if (this.battleLogSystem) {
      this.battleLogSystem.reset()
      this.battleLogSystem = null
    }

    // 清理所有UI元素
    this.clearEnemyUI()
    this.diceTexts.forEach(text => text.destroy())
    this.diceTexts = []

    // 清理所有系统
    this.battleFSM = null
    this.diceSystem = null
    this.rollSystem = null
    this.patternSystem = null
    this.damageCalculator = null
    this.waveManager = null
    this.enemyAI = null
    this.battleSettlementSystem = null
    this.materialSystem = null
    this.enchantSystem = null
    this.upgradeSystem = null
    this.criticalSystem = null
    this.shieldSystem = null
    this.economySystem = null
    this.environmentSystem = null

    // 清理战斗状态
    this.battleState = null

    console.log('[BattleScene] Shutdown complete')
  }

  /**
   * 检查并启动新手引导
   */
  private checkAndStartGuide(): void {
    try {
      const levelKey = `${this.chapter}-${this.level}`
      
      logger.log(`[BattleScene] Checking guide for level ${levelKey}`)
      
      // 检查该关卡引导是否已完成
      const isGuideCompleted = guideManager.isLevelGuideCompleted(levelKey)
      
      if (!isGuideCompleted) {
        logger.log(`[BattleScene] Starting guide for level ${levelKey}`)
        
        // 延迟500ms启动引导，确保UI完全渲染
        this.time.delayedCall(500, () => {
          this.startGuide(levelKey)
        })
      } else {
        logger.log(`[BattleScene] Guide for level ${levelKey} already completed, skipping`)
      }
    } catch (error) {
      logger.error('[BattleScene] Error in checkAndStartGuide:', error)
    }
  }

  /**
   * 启动引导
   */
  private startGuide(levelKey: string): void {
    // 根据关卡选择引导步骤
    let guideSteps: any[] = []
    
    switch (levelKey) {
      case '1-1':
        guideSteps = GUIDE_1_1_STEPS
        break
      case '1-2':
        guideSteps = GUIDE_1_2_STEPS
        break
      case '1-3':
        guideSteps = GUIDE_1_3_STEPS
        break
      default:
        return
    }

    if (guideSteps.length === 0) {
      return
    }

    // 创建引导系统实例
    this.guideSystem = new GuideSystem(this)

    // 开始引导流程
    this.guideSystem.startGuide(
      guideSteps,
      (stepIndex) => {
        // 每个步骤完成时的回调
        logger.log(`[BattleScene] Guide step ${stepIndex + 1}/${guideSteps.length} completed`)
      },
      () => {
        // 引导完成时的回调
        logger.log(`[BattleScene] Guide for level ${levelKey} completed`)
        
        // 标记关卡引导已完成
        guideManager.markLevelGuideCompleted(levelKey)
        
        // 清理引导系统
        this.guideSystem = null
      },
    )
  }

}

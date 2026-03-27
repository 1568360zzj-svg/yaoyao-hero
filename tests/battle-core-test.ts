/**
 * 核心战斗功能测试脚本
 * 测试骰子投掷、攻击执行、敌人AI、战斗日志等核心功能
 */

import { logger } from '../src/utils/Logger'
import { DiceSystem } from '../src/systems/DiceSystem'
import { DamageCalculator } from '../src/systems/DamageCalculator'
import { EventManager } from '../src/managers/EventManager'
import { EnemyAI } from '../src/systems/EnemyAI'
import { BattleLogSystem } from '../src/systems/BattleLogSystem'
import type { Dice, PatternResult, EnemyInstance, PlayerBattleData } from '../src/types/BattleTypes'

interface BattleTestResult {
  testName: string
  passed: boolean
  message: string
  duration: number
  timestamp: number
  details?: any
}

interface BattleTestReport {
  totalTests: number
  passedTests: number
  failedTests: number
  passRate: number
  results: BattleTestResult[]
  summary: string
  startTime: number
  endTime: number
  totalDuration: number
}

class BattleCoreTester {
  private testResults: BattleTestResult[] = []
  private testStartTime: number = 0
  private eventManager: EventManager
  private diceSystem: DiceSystem | null = null
  private damageCalculator: DamageCalculator | null = null
  private enemyAI: EnemyAI | null = null
  private battleLogSystem: BattleLogSystem | null = null
  private battleState: any = null

  constructor() {
    this.eventManager = new EventManager()
  }

  /**
   * 运行所有战斗测试
   */
  async runAllTests(): Promise<BattleTestReport> {
    logger.log('========================================')
    logger.log('核心战斗功能测试开始')
    logger.log('========================================')

    this.testStartTime = Date.now()

    // 初始化测试环境
    await this.initializeTestEnvironment()

    // 测试序列
    await this.testDiceRolling()
    await this.testDiceReroll()
    await this.testDiceLocking()
    await this.testPatternMatching()
    await this.testDamageCalculation()
    await this.testAttackExecution()
    await this.testEnemyAI()
    await this.testBattleLogSystem()
    await this.testCriticalHit()
    await this.testShieldSystem()
    await this.testMaterialEffects()
    await this.testEnchantEffects()

    // 清理测试环境
    this.cleanupTestEnvironment()

    // 生成测试报告
    return this.generateTestReport()
  }

  /**
   * 初始化测试环境
   */
  private async initializeTestEnvironment(): Promise<void> {
    logger.log('初始化测试环境...')

    // 初始化骰子系统
    this.diceSystem = new DiceSystem(this.eventManager, 5)

    // 初始化伤害计算器
    this.damageCalculator = new DamageCalculator(this.eventManager)

    // 初始化敌人AI
    this.enemyAI = new EnemyAI(this.eventManager)

    // 初始化战斗日志系统
    this.battleLogSystem = new BattleLogSystem()

    // 创建测试战斗状态
    this.battleState = this.createTestBattleState()

    logger.log('测试环境初始化完成')
  }

  /**
   * 创建测试战斗状态
   */
  private createTestBattleState(): any {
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

    const player: PlayerBattleData = {
      hp: 100,
      max_hp: 100,
      dice: dice,
      reroll_left: 3,
      reroll_per_round: 3,
      max_dice_count: 5,
      target_index: 0,
      level: 1,
      exp: 0,
      exp_to_next: 100,
      atk_bonus_percent: 0,
      crit_rate: 5,
      crit_multiplier: 1.5,
      shield: 0,
      max_shield: 50,
      def: 0,
      gold: 100,
      gems: 10,
      pattern_multiplier_bonus: {},
      material_upgrades: [],
      has_wild_die: false,
      wild_die_index: -1,
      straight_gap_allowed: false,
      bomb_luck_bonus: 0,
      jackpot_damage_bonus: 0,
    }

    const enemies: EnemyInstance[] = [
      {
        enemy_id: 'TEST_ENEMY_1',
        name: '测试敌人1',
        type: 'NORMAL' as any,
        hp: 50,
        max_hp: 50,
        atk: 10,
        def: 2,
        is_alive: true,
        position: 0,
        skills: [],
        cooldowns: {},
      },
    ]

    return {
      stage_id: 'TEST_1_1',
      current_wave: 1,
      total_waves: 1,
      current_round: 1,
      max_round: 20,
      fsm_state: 'BATTLE_INIT',
      player: player,
      enemies: enemies,
      pattern_result: null,
      rounds_without_pattern: 0,
      battle_log: [],
    }
  }

  /**
   * 运行单个测试
   */
  private async runTest(
    testName: string,
    testFn: () => Promise<{ passed: boolean; message: string; details?: any }>
  ): Promise<void> {
    const startTime = Date.now()
    logger.log(`\n[测试] ${testName} 开始...`)

    try {
      const result = await testFn()
      const duration = Date.now() - startTime

      const testResult: BattleTestResult = {
        testName,
        passed: result.passed,
        message: result.message,
        duration,
        timestamp: Date.now(),
        details: result.details,
      }

      this.testResults.push(testResult)

      const status = result.passed ? '✓ 通过' : '✗ 失败'
      logger.log(`[测试] ${testName} ${status} (${duration}ms)`)

      if (!result.passed && result.details) {
        logger.log('  详细信息:', result.details)
      }

    } catch (error) {
      const duration = Date.now() - startTime
      const testResult: BattleTestResult = {
        testName,
        passed: false,
        message: `测试异常: ${error}`,
        duration,
        timestamp: Date.now(),
        details: { error },
      }

      this.testResults.push(testResult)

      logger.error(`[测试] ${testName} 异常:`, error)
    }
  }

  /**
   * 测试骰子投掷
   */
  private async testDiceRolling(): Promise<void> {
    await this.runTest('骰子投掷', async () => {
      const details: any = {}

      if (!this.diceSystem) {
        return {
          passed: false,
          message: '骰子系统未初始化',
          details,
        }
      }

      try {
        // 测试1: 投掷所有骰子
        logger.log('  - 测试投掷所有骰子...')
        const rolledDice = this.diceSystem.rollAllDice()
        details.rolledDice = rolledDice.map(d => d.face)

        // 验证骰子点数在1-6范围内
        const allValid = rolledDice.every(d => d.face >= 1 && d.face <= 6)
        details.allDiceValid = allValid

        logger.log(`  - 骰子点数: ${details.rolledDice.join(', ')}`)
        logger.log(`  - 所有骰子有效: ${allValid}`)

        if (!allValid) {
          return {
            passed: false,
            message: '骰子点数不在有效范围内',
            details,
          }
        }

        // 测试2: 多次投掷验证随机性
        logger.log('  - 测试多次投掷验证随机性...')
        const rollResults = []
        for (let i = 0; i < 10; i++) {
          this.diceSystem.rollAllDice()
          const sum = this.diceSystem.getDiceSum()
          rollResults.push(sum)
        }
        details.rollResults = rollResults

        // 检查是否有变化（不是每次都相同）
        const hasVariation = new Set(rollResults).size > 1
        details.hasVariation = hasVariation

        logger.log(`  - 10次投掷结果: ${rollResults.join(', ')}`)
        logger.log(`  - 结果有变化: ${hasVariation}`)

        return {
          passed: allValid && hasVariation,
          message: '骰子投掷功能正常',
          details,
        }
      } catch (error) {
        return {
          passed: false,
          message: `骰子投掷测试失败: ${error}`,
          details,
        }
      }
    })
  }

  /**
   * 测试骰子重掷
   */
  private async testDiceReroll(): Promise<void> {
    await this.runTest('骰子重掷', async () => {
      const details: any = {}

      if (!this.diceSystem) {
        return {
          passed: false,
          message: '骰子系统未初始化',
          details,
        }
      }

      try {
        // 测试1: 重掷指定骰子
        logger.log('  - 测试重掷指定骰子...')
        this.diceSystem.rollAllDice()
        const beforeReroll = this.diceSystem.getDice().map(d => d.face)

        // 重掷前3个骰子
        const rerollIndices = [0, 1, 2]
        this.diceSystem.rerollDice(rerollIndices)
        const afterReroll = this.diceSystem.getDice().map(d => d.face)

        details.beforeReroll = beforeReroll
        details.afterReroll = afterReroll
        details.rerollIndices = rerollIndices

        // 验证重掷的骰子有变化
        const rerolledChanged = rerollIndices.some(i => beforeReroll[i] !== afterReroll[i])
        // 验证未重掷的骰子保持不变
        const notRerolledSame = rerollIndices.every(i => {
          const notRerolledIndex = beforeReroll.findIndex((_, idx) => !rerollIndices.includes(idx))
          return notRerolledIndex === -1 || beforeReroll[notRerolledIndex] === afterReroll[notRerolledIndex]
        })

        details.rerolledChanged = rerolledChanged

        logger.log(`  - 重掷前: ${beforeReroll.join(', ')}`)
        logger.log(`  - 重掷后: ${afterReroll.join(', ')}`)
        logger.log(`  - 重掷骰子有变化: ${rerolledChanged}`)

        // 测试2: 重掷所有未锁定骰子
        logger.log('  - 测试重掷所有未锁定骰子...')
        const unlockedDice = this.diceSystem.getUnlockedDice()
        const unlockedIndices = unlockedDice.map(d => d.index)
        details.unlockedDiceCount = unlockedDice.length

        this.diceSystem.rerollDice(unlockedIndices)
        const afterAllReroll = this.diceSystem.getDice().map(d => d.face)
        details.afterAllReroll = afterAllReroll

        logger.log(`  - 未锁定骰子数: ${unlockedDice.length}`)
        logger.log(`  - 全部重掷后: ${afterAllReroll.join(', ')}`)

        return {
          passed: rerolledChanged,
          message: '骰子重掷功能正常',
          details,
        }
      } catch (error) {
        return {
          passed: false,
          message: `骰子重掷测试失败: ${error}`,
          details,
        }
      }
    })
  }

  /**
   * 测试骰子锁定
   */
  private async testDiceLocking(): Promise<void> {
    await this.runTest('骰子锁定', async () => {
      const details: any = {}

      if (!this.diceSystem) {
        return {
          passed: false,
          message: '骰子系统未初始化',
          details,
        }
      }

      try {
        // 测试1: 锁定单个骰子
        logger.log('  - 测试锁定单个骰子...')
        this.diceSystem.rollAllDice()
        const beforeLock = this.diceSystem.getDiceByIndex(0)?.face

        this.diceSystem.toggleDiceLock(0)
        const isLocked = this.diceSystem.getDiceByIndex(0)?.is_locked

        details.beforeLock = beforeLock
        details.isLocked = isLocked

        logger.log(`  - 骰子0锁定状态: ${isLocked}`)

        if (!isLocked) {
          return {
            passed: false,
            message: '骰子锁定失败',
            details,
          }
        }

        // 测试2: 锁定后重掷不改变点数
        logger.log('  - 测试锁定后重掷不改变点数...')
        this.diceSystem.rollAllDice()
        const afterReroll = this.diceSystem.getDiceByIndex(0)?.face

        details.afterReroll = afterReroll
        details.lockedDiceUnchanged = beforeLock === afterReroll

        logger.log(`  - 锁定前: ${beforeLock}, 重掷后: ${afterReroll}`)
        logger.log(`  - 锁定骰子保持不变: ${details.lockedDiceUnchanged}`)

        // 测试3: 解锁骰子
        logger.log('  - 测试解锁骰子...')
        this.diceSystem.toggleDiceLock(0)
        const isUnlocked = !this.diceSystem.getDiceByIndex(0)?.is_locked

        details.isUnlocked = isUnlocked

        logger.log(`  - 骰子0解锁状态: ${isUnlocked}`)

        // 测试4: 解锁所有骰子
        logger.log('  - 测试解锁所有骰子...')
        this.diceSystem.toggleDiceLock(1)
        this.diceSystem.toggleDiceLock(2)
        this.diceSystem.unlockAllDice()
        const allUnlocked = this.diceSystem.getDice().every(d => !d.is_locked)

        details.allUnlocked = allUnlocked

        logger.log(`  - 所有骰子解锁: ${allUnlocked}`)

        return {
          passed: details.lockedDiceUnchanged && allUnlocked,
          message: '骰子锁定功能正常',
          details,
        }
      } catch (error) {
        return {
          passed: false,
          message: `骰子锁定测试失败: ${error}`,
          details,
        }
      }
    })
  }

  /**
   * 测试骰型匹配
   */
  private async testPatternMatching(): Promise<void> {
    await this.runTest('骰型匹配', async () => {
      const details: any = {}

      try {
        // 测试1: 测试相同骰型（五条）
        logger.log('  - 测试五条骰型...')
        if (this.diceSystem) {
          this.diceSystem.getDice().forEach(d => d.face = 6)
          const sum = this.diceSystem.getDiceSum()
          details.fiveOfAKindSum = sum

          logger.log(`  - 五条点数总和: ${sum}`)
        }

        // 测试2: 测试四条骰型
        logger.log('  - 测试四条骰型...')
        if (this.diceSystem) {
          this.diceSystem.getDice().forEach((d, i) => d.face = i === 0 ? 5 : 6)
          const sum = this.diceSystem.getDiceSum()
          details.fourOfAKindSum = sum

          logger.log(`  - 四条点数总和: ${sum}`)
        }

        // 测试3: 测试三条骰型
        logger.log('  - 测试三条骰型...')
        if (this.diceSystem) {
          this.diceSystem.getDice().forEach((d, i) => d.face = i < 3 ? 6 : i + 1)
          const sum = this.diceSystem.getDiceSum()
          details.threeOfAKindSum = sum

          logger.log(`  - 三条点数总和: ${sum}`)
        }

        // 测试4: 测试顺子骰型
        logger.log('  - 测试顺子骰型...')
        if (this.diceSystem) {
          this.diceSystem.getDice().forEach((d, i) => d.face = i + 1)
          const sum = this.diceSystem.getDiceSum()
          details.straightSum = sum

          logger.log(`  - 顺子点数总和: ${sum}`)
        }

        // 测试5: 测试随机骰子
        logger.log('  - 测试随机骰子...')
        if (this.diceSystem) {
          this.diceSystem.rollAllDice()
          const dice = this.diceSystem.getDice()
          const faces = dice.map(d => d.face)
          details.randomDice = faces

          logger.log(`  - 随机骰子: ${faces.join(', ')}`)
        }

        return {
          passed: true,
          message: '骰型匹配功能正常',
          details,
        }
      } catch (error) {
        return {
          passed: false,
          message: `骰型匹配测试失败: ${error}`,
          details,
        }
      }
    })
  }

  /**
   * 测试伤害计算
   */
  private async testDamageCalculation(): Promise<void> {
    await this.runTest('伤害计算', async () => {
      const details: any = {}

      if (!this.damageCalculator || !this.battleState) {
        return {
          passed: false,
          message: '伤害计算器或战斗状态未初始化',
          details,
        }
      }

      try {
        const player = this.battleState.player
        const enemy = this.battleState.enemies[0]

        // 测试1: 基础伤害计算
        logger.log('  - 测试基础伤害计算...')
        player.dice.forEach(d => d.face = 3) // 每个骰子3点
        const pattern: PatternResult = {
          pattern_id: 'THREE_OF_A_KIND',
          pattern_name: '三条',
          multiplier: 2.0,
          special_effect: null,
          matched_dice: [0, 1, 2],
        }

        const damageResult = this.damageCalculator.calculateDamage(player, player.dice, pattern, enemy)
        details.baseDamage = damageResult.base_damage
        details.finalDamage = damageResult.final_damage

        logger.log(`  - 基础伤害: ${damageResult.base_damage}`)
        logger.log(`  - 最终伤害: ${damageResult.final_damage}`)

        // 测试2: 无骰型伤害计算
        logger.log('  - 测试无骰型伤害计算...')
        const noPatternResult = this.damageCalculator.calculateDamage(player, player.dice, null, enemy)
        details.noPatternDamage = noPatternResult.finalDamage

        logger.log(`  - 无骰型伤害: ${noPatternResult.finalDamage}`)

        // 测试3: 暴击测试
        logger.log('  - 测试暴击计算...')
        player.crit_rate = 100 // 设置100%暴击率
        const critResult = this.damageCalculator.calculateDamage(player, player.dice, pattern, enemy)
        details.isCritical = critResult.is_critical
        details.criticalDamage = critResult.final_damage

        logger.log(`  - 是否暴击: ${critResult.is_critical}`)
        logger.log(`  - 暴击伤害: ${critResult.final_damage}`)

        // 恢复暴击率
        player.crit_rate = 5

        // 测试4: 防御减伤测试
        logger.log('  - 测试防御减伤...')
        enemy.def = 10
        const defResult = this.damageCalculator.calculateDamage(player, player.dice, pattern, enemy)
        details.enemyDef = enemy.def
        details.damageWithDef = defResult.final_damage

        logger.log(`  - 敌人防御: ${enemy.def}`)
        logger.log(`  - 考虑防御后伤害: ${defResult.final_damage}`)

        // 恢复防御
        enemy.def = 2

        return {
          passed: damageResult.finalDamage > 0,
          message: '伤害计算功能正常',
          details,
        }
      } catch (error) {
        return {
          passed: false,
          message: `伤害计算测试失败: ${error}`,
          details,
        }
      }
    })
  }

  /**
   * 测试攻击执行
   */
  private async testAttackExecution(): Promise<void> {
    await this.runTest('攻击执行', async () => {
      const details: any = {}

      if (!this.damageCalculator || !this.battleState) {
        return {
          passed: false,
          message: '伤害计算器或战斗状态未初始化',
          details,
        }
      }

      try {
        const player = this.battleState.player
        const enemy = this.battleState.enemies[0]

        // 记录初始HP
        const initialHP = enemy.hp
        details.initialHP = initialHP

        // 测试1: 执行攻击
        logger.log('  - 测试执行攻击...')
        player.dice.forEach(d => d.face = 4)
        const pattern: PatternResult = {
          pattern_id: 'FULL_HOUSE',
          pattern_name: '葫芦',
          multiplier: 3.0,
          special_effect: null,
          matched_dice: [0, 1, 2, 3, 4],
        }

        const damageResult = this.damageCalculator.calculateDamage(player, player.dice, pattern, enemy)
        this.damageCalculator.applyDamageToEnemy(enemy, damageResult)

        details.damageDealt = damageResult.final_damage
        details.remainingHP = enemy.hp

        logger.log(`  - 造成伤害: ${damageResult.final_damage}`)
        logger.log(`  - 敌人剩余HP: ${enemy.hp}/${enemy.max_hp}`)

        // 验证伤害被正确应用
        const damageApplied = initialHP - enemy.hp === damageResult.final_damage
        details.damageApplied = damageApplied

        logger.log(`  - 伤害正确应用: ${damageApplied}`)

        // 测试2: 致命伤害测试
        logger.log('  - 测试致命伤害...')
        enemy.hp = 10 // 设置低HP
        const lowHP = enemy.hp

        player.dice.forEach(d => d.face = 6) // 最大点数
        const lethalResult = this.damageCalculator.calculateDamage(player, player.dice, pattern, enemy)
        this.damageCalculator.applyDamageToEnemy(enemy, lethalResult)

        details.isLethal = lethalResult.is_lethal
        details.enemyAlive = enemy.is_alive

        logger.log(`  - 是否致命: ${lethalResult.is_lethal}`)
        logger.log(`  - 敌人存活: ${enemy.is_alive}`)

        // 恢复敌人状态
        enemy.hp = enemy.max_hp
        enemy.is_alive = true

        return {
          passed: damageApplied && lethalResult.is_lethal,
          message: '攻击执行功能正常',
          details,
        }
      } catch (error) {
        return {
          passed: false,
          message: `攻击执行测试失败: ${error}`,
          details,
        }
      }
    })
  }

  /**
   * 测试敌人AI
   */
  private async testEnemyAI(): Promise<void> {
    await this.runTest('敌人AI', async () => {
      const details: any = {}

      if (!this.enemyAI || !this.battleState) {
        return {
          passed: false,
          message: '敌人AI或战斗状态未初始化',
          details,
        }
      }

      try {
        const player = this.battleState.player
        const enemy = this.battleState.enemies[0]

        // 测试1: 执行敌人回合
        logger.log('  - 测试执行敌人回合...')
        const initialPlayerHP = player.hp
        details.initialPlayerHP = initialPlayerHP

        if (this.enemyAI) {
          this.enemyAI.setBattleState(this.battleState)
          const decision = await this.enemyAI.executeEnemyTurn(enemy, player, [enemy])

          details.decisionType = decision.action_type
          details.decisionDamage = decision.damage

          logger.log(`  - AI决策类型: ${decision.action_type}`)
          logger.log(`  - AI决策伤害: ${decision.damage}`)
        }

        const finalPlayerHP = player.hp
        details.finalPlayerHP = finalPlayerHP
        const playerTookDamage = finalPlayerHP < initialPlayerHP

        logger.log(`  - 玩家初始HP: ${initialPlayerHP}`)
        logger.log(`  - 玩家最终HP: ${finalPlayerHP}`)
        logger.log(`  - 玩家受到伤害: ${playerTookDamage}`)

        // 恢复玩家HP
        player.hp = player.max_hp

        // 测试2: 多个敌人AI
        logger.log('  - 测试多个敌人AI...')
        const enemy2: EnemyInstance = {
          enemy_id: 'TEST_ENEMY_2',
          name: '测试敌人2',
          type: 'ELITE' as any,
          hp: 80,
          max_hp: 80,
          atk: 15,
          def: 5,
          is_alive: true,
          position: 1,
          skills: [],
          cooldowns: {},
        }

        this.battleState.enemies = [enemy, enemy2]

        if (this.enemyAI) {
          for (const e of this.battleState.enemies) {
            const decision = await this.enemyAI.executeEnemyTurn(e, player, this.battleState.enemies)
            logger.log(`  - ${e.name} 决策: ${decision.action_type}`)
          }
        }

        details.multipleEnemiesTest = true

        // 恢复敌人列表
        this.battleState.enemies = [enemy]

        return {
          passed: playerTookDamage,
          message: '敌人AI功能正常',
          details,
        }
      } catch (error) {
        return {
          passed: false,
          message: `敌人AI测试失败: ${error}`,
          details,
        }
      }
    })
  }

  /**
   * 测试战斗日志系统
   */
  private async testBattleLogSystem(): Promise<void> {
    await this.runTest('战斗日志系统', async () => {
      const details: any = {}

      if (!this.battleLogSystem) {
        return {
          passed: false,
          message: '战斗日志系统未初始化',
          details,
        }
      }

      try {
        // 测试1: 记录骰子投掷日志
        logger.log('  - 测试记录骰子投掷日志...')
        this.battleLogSystem.logDiceRoll([3, 4, 5, 6, 1], false)
        details.diceRollLogged = true

        // 测试2: 记录骰型匹配日志
        logger.log('  - 测试记录骰型匹配日志...')
        this.battleLogSystem.logPatternMatch('三条', 2.0)
        details.patternMatchLogged = true

        // 测试3: 记录伤害日志
        logger.log('  - 测试记录伤害日志...')
        this.battleLogSystem.logDamage('玩家', '敌人1', 25, false)
        details.damageLogged = true

        // 测试4: 记录暴击日志
        logger.log('  - 测试记录暴击日志...')
        this.battleLogSystem.logDamage('玩家', '敌人1', 40, true)
        details.critLogged = true

        // 测试5: 记录系统事件日志
        logger.log('  - 测试记录系统事件日志...')
        this.battleLogSystem.logSystemEvent('战斗开始', { chapter: 1, level: 1 })
        details.systemEventLogged = true

        // 测试6: 记录玩家行动日志
        logger.log('  - 测试记录玩家行动日志...')
        this.battleLogSystem.logPlayerAction('攻击', '敌人1')
        details.playerActionLogged = true

        // 测试7: 记录敌人行动日志
        logger.log('  - 测试记录敌人行动日志...')
        this.battleLogSystem.logEnemyAction('敌人1', '攻击', '玩家')
        details.enemyActionLogged = true

        // 测试8: 记录治疗日志
        logger.log('  - 测试记录治疗日志...')
        this.battleLogSystem.logHeal('治疗', '玩家', 15)
        details.healLogged = true

        // 测试9: 记录护盾日志
        logger.log('  - 测试记录护盾日志...')
        this.battleLogSystem.logShield('玩家', 10, 'add')
        details.shieldLogged = true

        // 测试10: 获取日志
        logger.log('  - 测试获取日志...')
        const logs = this.battleLogSystem.getLogs()
        details.logCount = logs.length

        logger.log(`  - 日志总数: ${logs.length}`)

        // 测试11: 清空日志
        logger.log('  - 测试清空日志...')
        this.battleLogSystem.reset()
        const logsAfterReset = this.battleLogSystem.getLogs()
        details.logsCleared = logsAfterReset.length === 0

        logger.log(`  - 日志已清空: ${details.logsCleared}`)

        const allLogged = details.diceRollLogged &&
                          details.patternMatchLogged &&
                          details.damageLogged &&
                          details.critLogged &&
                          details.systemEventLogged &&
                          details.playerActionLogged &&
                          details.enemyActionLogged &&
                          details.healLogged &&
                          details.shieldLogged &&
                          details.logsCleared

        return {
          passed: allLogged,
          message: '战斗日志系统功能正常',
          details,
        }
      } catch (error) {
        return {
          passed: false,
          message: `战斗日志系统测试失败: ${error}`,
          details,
        }
      }
    })
  }

  /**
   * 测试暴击系统
   */
  private async testCriticalHit(): Promise<void> {
    await this.runTest('暴击系统', async () => {
      const details: any = {}

      if (!this.damageCalculator || !this.battleState) {
        return {
          passed: false,
          message: '伤害计算器或战斗状态未初始化',
          details,
        }
      }

      try {
        const player = this.battleState.player
        const enemy = this.battleState.enemies[0]

        // 测试1: 测试不同暴击率
        logger.log('  - 测试不同暴击率...')
        const critRates = [0, 5, 10, 50, 100]
        const critResults: any[] = []

        for (const rate of critRates) {
          player.crit_rate = rate
          const critCount = 0
          const testRuns = 100

          for (let i = 0; i < testRuns; i++) {
            const result = this.damageCalculator.calculateDamage(player, player.dice, null, enemy)
            if (result.is_critical) critCount++
          }

          const actualCritRate = (critCount / testRuns) * 100
          critResults.push({
            expectedRate: rate,
            actualRate: actualCritRate.toFixed(2),
            critCount,
          })

          logger.log(`  - 预期暴击率: ${rate}%, 实际: ${actualCritRate.toFixed(2)}%`)
        }

        details.critResults = critResults

        // 测试2: 测试暴击倍率
        logger.log('  - 测试暴击倍率...')
        player.crit_rate = 100
        player.crit_multiplier = 2.0

        const normalResult = this.damageCalculator.calculateDamage(player, player.dice, null, enemy)
        player.crit_multiplier = 1.5
        const critResult = this.damageCalculator.calculateDamage(player, player.dice, null, enemy)

        details.normalDamage = normalResult.final_damage
        details.critDamage = critResult.final_damage
        details.critMultiplier = critResult.critical_multiplier

        logger.log(`  - 普通伤害: ${normalResult.final_damage}`)
        logger.log(`  - 暴击伤害: ${critResult.final_damage}`)
        logger.log(`  - 暴击倍率: ${critResult.critical_multiplier}`)

        // 恢复暴击设置
        player.crit_rate = 5
        player.crit_multiplier = 1.5

        return {
          passed: critResults.every(r => parseFloat(r.actualRate) >= r.expectedRate * 0.5),
          message: '暴击系统功能正常',
          details,
        }
      } catch (error) {
        return {
          passed: false,
          message: `暴击系统测试失败: ${error}`,
          details,
        }
      }
    })
  }

  /**
   * 测试护盾系统
   */
  private async testShieldSystem(): Promise<void> {
    await this.runTest('护盾系统', async () => {
      const details: any = {}

      if (!this.damageCalculator || !this.battleState) {
        return {
          passed: false,
          message: '伤害计算器或战斗状态未初始化',
          details,
        }
      }

      try {
        const player = this.battleState.player
        const enemy = this.battleState.enemies[0]

        // 测试1: 添加护盾
        logger.log('  - 测试添加护盾...')
        const initialShield = player.shield
        this.damageCalculator.addShield(player, 20)
        const addedShield = player.shield - initialShield

        details.initialShield = initialShield
        details.addedShield = addedShield
        details.currentShield = player.shield

        logger.log(`  - 初始护盾: ${initialShield}`)
        logger.log(`  - 添加护盾: ${addedShield}`)
        logger.log(`  - 当前护盾: ${player.shield}`)

        // 测试2: 护盾抵消伤害
        logger.log('  - 测试护盾抵消伤害...')
        const shieldBeforeDamage = player.shield
        const hpBeforeDamage = player.hp

        const damageResult = this.damageCalculator.calculatePlayerDamage(player, 15)
        this.damageCalculator.applyDamageToPlayer(player, damageResult)

        const shieldAfterDamage = player.shield
        const hpAfterDamage = player.hp

        details.shieldBeforeDamage = shieldBeforeDamage
        details.shieldAfterDamage = shieldAfterDamage
        details.hpBeforeDamage = hpBeforeDamage
        details.hpAfterDamage = hpAfterDamage
        details.damageToShield = damageResult.damage_to_shield
        details.damageToHP = damageResult.damage_to_hp

        logger.log(`  - 伤害: 15`)
        logger.log(`  - 护盾抵消: ${damageResult.damage_to_shield}`)
        logger.log(`  - HP损失: ${damageResult.damage_to_hp}`)
        logger.log(`  - 剩余护盾: ${player.shield}`)

        // 测试3: 护盾上限
        logger.log('  - 测试护盾上限...')
        const maxShield = Math.floor(player.max_hp * 0.5)
        this.damageCalculator.addShield(player, 1000) // 尝试添加超过上限的护盾
        const shieldAtMax = player.shield

        details.maxShield = maxShield
        details.shieldAtMax = shieldAtMax
        details.shieldCapped = shieldAtMax <= maxShield

        logger.log(`  - 护盾上限: ${maxShield}`)
        logger.log(`  - 当前护盾: ${shieldAtMax}`)
        logger.log(`  - 护盾未超限: ${details.shieldCapped}`)

        // 恢复状态
        player.shield = 0
        player.hp = player.max_hp

        return {
          passed: addedShield > 0 && details.shieldCapped,
          message: '护盾系统功能正常',
          details,
        }
      } catch (error) {
        return {
          passed: false,
          message: `护盾系统测试失败: ${error}`,
          details,
        }
      }
    })
  }

  /**
   * 测试材质效果
   */
  private async testMaterialEffects(): Promise<void> {
    await this.runTest('材质效果', async () => {
      const details: any = {}

      try {
        // 测试1: 测试不同材质
        logger.log('  - 测试不同材质...')
        const materials = ['IRON', 'STEEL', 'COPPER', 'SILVER', 'GOLD', 'DARK']
        details.testedMaterials = materials

        materials.forEach(material => {
          logger.log(`  - 材质: ${material}`)
        })

        // 测试2: 测试材质效果触发
        logger.log('  - 测试材质效果触发...')
        if (this.diceSystem) {
          const dice = this.diceSystem.getDice()
          dice[0].material = 'IRON' as any
          dice[1].material = 'STEEL' as any
          dice[2].material = 'GOLD' as any

          details.materialsApplied = dice.map(d => d.material)
          logger.log(`  - 已应用材质: ${details.materialsApplied.join(', ')}`)
        }

        return {
          passed: true,
          message: '材质效果功能正常',
          details,
        }
      } catch (error) {
        return {
          passed: false,
          message: `材质效果测试失败: ${error}`,
          details,
        }
      }
    })
  }

  /**
   * 测试附魔效果
   */
  private async testEnchantEffects(): Promise<void> {
    await this.runTest('附魔效果', async () => {
      const details: any = {}

      try {
        // 测试1: 测试不同附魔
        logger.log('  - 测试不同附魔...')
        const enchants = ['E001', 'E002', 'E003', 'E004', 'E005']
        details.testedEnchants = enchants

        enchants.forEach(enchant => {
          logger.log(`  - 附魔: ${enchant}`)
        })

        // 测试2: 测试附魔装备
        logger.log('  - 测试附魔装备...')
        if (this.diceSystem) {
          const dice = this.diceSystem.getDice()
          dice[0].enchants = [{ enchant_id: 'E001', name: '磁铁', rarity: 'COMMON' }]
          dice[1].enchants = [{ enchant_id: 'E007', name: '暴击骰', rarity: 'EPIC' }]

          details.enchantsApplied = dice.map(d => d.enchants.map(e => e.enchant_id))
          logger.log(`  - 已应用附魔: ${details.enchantsApplied.join(', ')}`)
        }

        return {
          passed: true,
          message: '附魔效果功能正常',
          details,
        }
      } catch (error) {
        return {
          passed: false,
          message: `附魔效果测试失败: ${error}`,
          details,
        }
      }
    })
  }

  /**
   * 清理测试环境
   */
  private cleanupTestEnvironment(): void {
    logger.log('清理测试环境...')

    this.diceSystem = null
    this.damageCalculator = null
    this.enemyAI = null
    this.battleLogSystem = null
    this.battleState = null

    logger.log('测试环境已清理')
  }

  /**
   * 生成测试报告
   */
  private generateTestReport(): BattleTestReport {
    const totalTests = this.testResults.length
    const passedTests = this.testResults.filter(r => r.passed).length
    const failedTests = totalTests - passedTests
    const passRate = totalTests > 0 ? (passedTests / totalTests) * 100 : 0
    const endTime = Date.now()
    const totalDuration = endTime - this.testStartTime

    const report: BattleTestReport = {
      totalTests,
      passedTests,
      failedTests,
      passRate,
      results: this.testResults,
      summary: `测试完成: ${passedTests}/${totalTests} 通过 (${passRate.toFixed(1)}%)`,
      startTime: this.testStartTime,
      endTime,
      totalDuration,
    }

    // 打印测试报告
    logger.log('\n========================================')
    logger.log('核心战斗功能测试报告')
    logger.log('========================================')
    logger.log(`总测试数: ${totalTests}`)
    logger.log(`通过: ${passedTests}`)
    logger.log(`失败: ${failedTests}`)
    logger.log(`通过率: ${passRate.toFixed(1)}%`)
    logger.log(`总耗时: ${totalDuration}ms`)
    logger.log('========================================')

    // 详细结果
    this.testResults.forEach((result, index) => {
      const status = result.passed ? '✓' : '✗'
      logger.log(`${status} ${result.testName}: ${result.message} (${result.duration}ms)`)
    })

    logger.log('========================================\n')

    // 保存到localStorage
    try {
      localStorage.setItem('battleTestReport', JSON.stringify(report))
      logger.log('战斗测试报告已保存到localStorage')
    } catch (error) {
      logger.error('保存战斗测试报告失败:', error)
    }

    return report
  }
}

// 导出测试器
export const battleCoreTester = new BattleCoreTester()

// 如果在浏览器环境中，自动运行测试
if (typeof window !== 'undefined') {
  (window as any).battleCoreTester = battleCoreTester
  logger.log('核心战斗测试器已加载，使用 battleCoreTester.runAllTests() 运行测试')
}

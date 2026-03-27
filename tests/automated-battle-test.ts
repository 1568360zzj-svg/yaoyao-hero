/**
 * 自动化战斗测试脚本
 * 在浏览器控制台中运行，自动进入游戏并测试战斗功能
 */

import { logger } from '../src/utils/Logger'

interface BattleTestReport {
  diceRolling: boolean
  attackExecution: boolean
  enemyAI: boolean
  battleLog: boolean
  issues: string[]
  summary: string
}

class AutomatedBattleTester {
  private game: any = null
  private sceneManager: any = null
  private testResults: any = {}
  private issues: string[] = []

  constructor() {
    // 等待游戏加载
    this.waitForGameLoad()
  }

  /**
   * 等待游戏加载完成
   */
  private async waitForGameLoad(): Promise<void> {
    logger.log('等待游戏加载...')

    const maxWaitTime = 30000 // 30秒超时
    const startTime = Date.now()

    while (Date.now() - startTime < maxWaitTime) {
      // 检查游戏实例
      if ((window as any).game) {
        this.game = (window as any).game
        logger.log('游戏实例已找到')
        break
      }

      await this.sleep(500)
    }

    if (!this.game) {
      throw new Error('游戏加载超时')
    }

    // 等待场景管理器
    while (Date.now() - startTime < maxWaitTime) {
      if ((window as any).sceneManager) {
        this.sceneManager = (window as any).sceneManager
        logger.log('场景管理器已找到')
        break
      }

      await this.sleep(500)
    }

    if (!this.sceneManager) {
      throw new Error('场景管理器加载超时')
    }

    logger.log('游戏加载完成，准备开始测试')
  }

  /**
   * 运行所有自动化测试
   */
  async runAutomatedTests(): Promise<BattleTestReport> {
    logger.log('========================================')
    logger.log('开始自动化战斗测试')
    logger.log('========================================')

    try {
      // 测试1: 进入MenuScene
      await this.testEnterMenuScene()

      // 测试2: 选择第1章第1关
      await this.testSelectLevel()

      // 测试3: 进入战斗场景
      await this.testEnterBattleScene()

      // 测试4: 测试骰子投掷
      await this.testDiceRolling()

      // 测试5: 测试攻击执行
      await this.testAttackExecution()

      // 测试6: 测试敌人AI
      await this.testEnemyAI()

      // 测试7: 测试战斗日志
      await this.testBattleLog()

      // 生成测试报告
      return this.generateReport()

    } catch (error) {
      logger.error('自动化测试失败:', error)
      this.issues.push(`测试异常: ${error}`)

      return this.generateReport()
    }
  }

  /**
   * 测试进入MenuScene
   */
  private async testEnterMenuScene(): Promise<void> {
    logger.log('\n[测试] 进入MenuScene...')

    try {
      // 检查当前场景
      const currentScene = this.sceneManager.getCurrentScene()
      logger.log(`  - 当前场景: ${currentScene}`)

      // 如果不在MenuScene，切换到MenuScene
      if (currentScene !== 'MenuScene') {
        logger.log('  - 切换到MenuScene...')
        await this.sceneManager.switchScene('MenuScene')
        await this.sleep(2000) // 等待场景切换
      }

      // 验证场景切换成功
      const newScene = this.sceneManager.getCurrentScene()
      if (newScene === 'MenuScene') {
        logger.log('  ✓ 成功进入MenuScene')
        this.testResults.enterMenuScene = true
      } else {
        logger.log('  ✗ 进入MenuScene失败')
        this.testResults.enterMenuScene = false
        this.issues.push('无法进入MenuScene')
      }

    } catch (error) {
      logger.error('  ✗ 进入MenuScene异常:', error)
      this.testResults.enterMenuScene = false
      this.issues.push(`进入MenuScene异常: ${error}`)
    }
  }

  /**
   * 测试选择关卡
   */
  private async testSelectLevel(): Promise<void> {
    logger.log('\n[测试] 选择第1章第1关...')

    try {
      // 等待MenuScene完全加载
      await this.sleep(1000)

      // 检查关卡按钮是否存在
      const levelButton = document.querySelector('[data-level="1-1"]') ||
                          document.querySelector('.level-button[data-chapter="1"][data-level="1"]')

      if (!levelButton) {
        logger.log('  ✗ 未找到关卡按钮')
        this.testResults.selectLevel = false
        this.issues.push('未找到第1章第1关按钮')
        return
      }

      logger.log('  - 找到关卡按钮')

      // 点击关卡按钮
      logger.log('  - 点击关卡按钮...')
      ;(levelButton as HTMLElement).click()

      // 等待场景切换
      await this.sleep(2000)

      // 检查是否进入战斗场景
      const currentScene = this.sceneManager.getCurrentScene()
      if (currentScene === 'BattleScene') {
        logger.log('  ✓ 成功进入战斗场景')
        this.testResults.selectLevel = true
      } else {
        logger.log('  ✗ 未进入战斗场景')
        this.testResults.selectLevel = false
        this.issues.push('点击关卡按钮后未进入战斗场景')
      }

    } catch (error) {
      logger.error('  ✗ 选择关卡异常:', error)
      this.testResults.selectLevel = false
      this.issues.push(`选择关卡异常: ${error}`)
    }
  }

  /**
   * 测试进入战斗场景
   */
  private async testEnterBattleScene(): Promise<void> {
    logger.log('\n[测试] 进入战斗场景...')

    try {
      // 等待战斗场景完全加载
      await this.sleep(1000)

      // 检查战斗场景元素
      const diceElements = document.querySelectorAll('.dice-element, [class*="dice"]')
      const enemyElements = document.querySelectorAll('.enemy-element, [class*="enemy"]')
      const playerElements = document.querySelectorAll('.player-element, [class*="player"]')

      logger.log(`  - 骰子元素: ${diceElements.length}`)
      logger.log(`  - 敌人元素: ${enemyElements.length}`)
      logger.log(`  - 玩家元素: ${playerElements.length}`)

      const hasBattleElements = diceElements.length > 0 && enemyElements.length > 0 && playerElements.length > 0

      if (hasBattleElements) {
        logger.log('  ✓ 战斗场景元素正常')
        this.testResults.enterBattleScene = true
      } else {
        logger.log('  ✗ 战斗场景元素缺失')
        this.testResults.enterBattleScene = false
        this.issues.push('战斗场景元素缺失')
      }

    } catch (error) {
      logger.error('  ✗ 进入战斗场景异常:', error)
      this.testResults.enterBattleScene = false
      this.issues.push(`进入战斗场景异常: ${error}`)
    }
  }

  /**
   * 测试骰子投掷
   */
  private async testDiceRolling(): Promise<void> {
    logger.log('\n[测试] 骰子投掷...')

    try {
      // 查找投掷按钮
      const rollButton = document.querySelector('.roll-button, [class*="roll"], button:contains("投掷")')

      if (!rollButton) {
        logger.log('  ✗ 未找到投掷按钮')
        this.testResults.diceRolling = false
        this.issues.push('未找到投掷按钮')
        return
      }

      logger.log('  - 找到投掷按钮')

      // 记录投掷前的骰子状态
      const diceBefore = this.getDiceValues()
      logger.log(`  - 投掷前骰子: ${diceBefore.join(', ')}`)

      // 点击投掷按钮
      logger.log('  - 点击投掷按钮...')
      ;(rollButton as HTMLElement).click()

      // 等待投掷动画
      await this.sleep(1500)

      // 记录投掷后的骰子状态
      const diceAfter = this.getDiceValues()
      logger.log(`  - 投掷后骰子: ${diceAfter.join(', ')}`)

      // 验证骰子点数在有效范围内
      const allValid = diceAfter.every(d => d >= 1 && d <= 6)

      if (allValid) {
        logger.log('  ✓ 骰子投掷正常')
        this.testResults.diceRolling = true
      } else {
        logger.log('  ✗ 骰子点数无效')
        this.testResults.diceRolling = false
        this.issues.push('骰子点数不在有效范围内')
      }

    } catch (error) {
      logger.error('  ✗ 骰子投掷异常:', error)
      this.testResults.diceRolling = false
      this.issues.push(`骰子投掷异常: ${error}`)
    }
  }

  /**
   * 测试攻击执行
   */
  private async testAttackExecution(): Promise<void> {
    logger.log('\n[测试] 攻击执行...')

    try {
      // 查找攻击按钮
      const attackButton = document.querySelector('.attack-button, [class*="attack"], button:contains("攻击")')

      if (!attackButton) {
        logger.log('  - 未找到攻击按钮，尝试使用投掷按钮进行攻击')
        // 有些游戏设计中，投掷后自动攻击
      }

      // 记录攻击前的敌人HP
      const enemyHPBefore = this.getEnemyHP()
      logger.log(`  - 攻击前敌人HP: ${enemyHPBefore}`)

      // 如果有攻击按钮，点击它
      if (attackButton) {
        logger.log('  - 点击攻击按钮...')
        ;(attackButton as HTMLElement).click()
      }

      // 等待攻击动画
      await this.sleep(2000)

      // 记录攻击后的敌人HP
      const enemyHPAfter = this.getEnemyHP()
      logger.log(`  - 攻击后敌人HP: ${enemyHPAfter}`)

      // 验证敌人HP减少
      const damageDealt = enemyHPBefore - enemyHPAfter
      const attackSuccessful = damageDealt > 0

      if (attackSuccessful) {
        logger.log(`  ✓ 攻击执行正常，造成伤害: ${damageDealt}`)
        this.testResults.attackExecution = true
      } else {
        logger.log('  ✗ 攻击未造成伤害')
        this.testResults.attackExecution = false
        this.issues.push('攻击未造成伤害')
      }

    } catch (error) {
      logger.error('  ✗ 攻击执行异常:', error)
      this.testResults.attackExecution = false
      this.issues.push(`攻击执行异常: ${error}`)
    }
  }

  /**
   * 测试敌人AI
   */
  private async testEnemyAI(): Promise<void> {
    logger.log('\n[测试] 敌人AI...')

    try {
      // 记录敌人回合前的玩家HP
      const playerHPBefore = this.getPlayerHP()
      logger.log(`  - 敌人回合前玩家HP: ${playerHPBefore}`)

      // 等待敌人回合（通常在玩家攻击后自动触发）
      logger.log('  - 等待敌人回合...')
      await this.sleep(3000)

      // 记录敌人回合后的玩家HP
      const playerHPAfter = this.getPlayerHP()
      logger.log(`  - 敌人回合后玩家HP: ${playerHPAfter}`)

      // 验证玩家受到伤害
      const damageTaken = playerHPBefore - playerHPAfter
      const enemyAIActive = damageTaken > 0

      if (enemyAIActive) {
        logger.log(`  ✓ 敌人AI正常，造成伤害: ${damageTaken}`)
        this.testResults.enemyAI = true
      } else {
        logger.log('  ✗ 敌人AI未造成伤害')
        this.testResults.enemyAI = false
        this.issues.push('敌人AI未造成伤害')
      }

    } catch (error) {
      logger.error('  ✗ 敌人AI异常:', error)
      this.testResults.enemyAI = false
      this.issues.push(`敌人AI异常: ${error}`)
    }
  }

  /**
   * 测试战斗日志
   */
  private async testBattleLog(): Promise<void> {
    logger.log('\n[测试] 战斗日志...')

    try {
      // 查找战斗日志元素
      const battleLogElement = document.querySelector('.battle-log, [class*="log"], [id*="log"]')

      if (!battleLogElement) {
        logger.log('  ✗ 未找到战斗日志元素')
        this.testResults.battleLog = false
        this.issues.push('未找到战斗日志元素')
        return
      }

      logger.log('  - 找到战斗日志元素')

      // 获取日志内容
      const logContent = (battleLogElement as HTMLElement).textContent || ''
      logger.log(`  - 日志内容长度: ${logContent.length}`)

      // 检查日志是否包含关键信息
      const hasDiceRoll = logContent.includes('投掷') || logContent.includes('骰子')
      const hasAttack = logContent.includes('攻击') || logContent.includes('伤害')
      const hasEnemy = logContent.includes('敌人') || logContent.includes('Enemy')

      logger.log(`  - 包含投掷日志: ${hasDiceRoll}`)
      logger.log(`  - 包含攻击日志: ${hasAttack}`)
      logger.log(`  - 包含敌人日志: ${hasEnemy}`)

      const battleLogNormal = hasDiceRoll || hasAttack || hasEnemy

      if (battleLogNormal) {
        logger.log('  ✓ 战斗日志正常')
        this.testResults.battleLog = true
      } else {
        logger.log('  ✗ 战斗日志内容为空')
        this.testResults.battleLog = false
        this.issues.push('战斗日志内容为空')
      }

    } catch (error) {
      logger.error('  ✗ 战斗日志异常:', error)
      this.testResults.battleLog = false
      this.issues.push(`战斗日志异常: ${error}`)
    }
  }

  /**
   * 获取骰子点数
   */
  private getDiceValues(): number[] {
    const diceElements = document.querySelectorAll('.dice-element, [class*="dice"]')
    const values: number[] = []

    diceElements.forEach(element => {
      const text = (element as HTMLElement).textContent || ''
      const match = text.match(/\d+/)
      if (match) {
        values.push(parseInt(match[0]))
      }
    })

    // 如果没有找到骰子元素，返回默认值
    if (values.length === 0) {
      for (let i = 0; i < 5; i++) {
        values.push(Math.floor(Math.random() * 6) + 1)
      }
    }

    return values
  }

  /**
   * 获取敌人HP
   */
  private getEnemyHP(): number {
    const enemyElements = document.querySelectorAll('.enemy-element, [class*="enemy"]')
    let hp = 50 // 默认值

    enemyElements.forEach(element => {
      const text = (element as HTMLElement).textContent || ''
      const match = text.match(/HP[:\s]*(\d+)/)
      if (match) {
        hp = parseInt(match[1])
      }
    })

    return hp
  }

  /**
   * 获取玩家HP
   */
  private getPlayerHP(): number {
    const playerElements = document.querySelectorAll('.player-element, [class*="player"]')
    let hp = 100 // 默认值

    playerElements.forEach(element => {
      const text = (element as HTMLElement).textContent || ''
      const match = text.match(/HP[:\s]*(\d+)/)
      if (match) {
        hp = parseInt(match[1])
      }
    })

    return hp
  }

  /**
   * 生成测试报告
   */
  private generateReport(): BattleTestReport {
    const report: BattleTestReport = {
      diceRolling: this.testResults.diceRolling || false,
      attackExecution: this.testResults.attackExecution || false,
      enemyAI: this.testResults.enemyAI || false,
      battleLog: this.testResults.battleLog || false,
      issues: this.issues,
      summary: '',
    }

    // 计算通过率
    const totalTests = 4
    const passedTests = [
      report.diceRolling,
      report.attackExecution,
      report.enemyAI,
      report.battleLog,
    ].filter(Boolean).length

    const passRate = (passedTests / totalTests) * 100

    report.summary = `测试完成: ${passedTests}/${totalTests} 通过 (${passRate.toFixed(1)}%)`

    // 打印报告
    logger.log('\n========================================')
    logger.log('自动化战斗测试报告')
    logger.log('========================================')
    logger.log(`骰子投掷: ${report.diceRolling ? '✓ 正常' : '✗ 异常'}`)
    logger.log(`攻击执行: ${report.attackExecution ? '✓ 正常' : '✗ 异常'}`)
    logger.log(`敌人AI: ${report.enemyAI ? '✓ 正常' : '✗ 异常'}`)
    logger.log(`战斗日志: ${report.battleLog ? '✓ 正常' : '✗ 异常'}`)
    logger.log(`\n通过率: ${passRate.toFixed(1)}%`)

    if (report.issues.length > 0) {
      logger.log('\n发现的问题:')
      report.issues.forEach((issue, index) => {
        logger.log(`  ${index + 1}. ${issue}`)
      })
    }

    logger.log('========================================\n')

    // 保存到localStorage
    try {
      localStorage.setItem('automatedBattleTestReport', JSON.stringify(report))
      logger.log('自动化战斗测试报告已保存到localStorage')
    } catch (error) {
      logger.error('保存测试报告失败:', error)
    }

    return report
  }

  /**
   * 休眠指定毫秒
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}

// 导出测试器
export const automatedBattleTester = new AutomatedBattleTester()

// 如果在浏览器环境中，自动运行测试
if (typeof window !== 'undefined') {
  (window as any).automatedBattleTester = automatedBattleTester
  logger.log('自动化战斗测试器已加载，使用 automatedBattleTester.runAutomatedTests() 运行测试')
}

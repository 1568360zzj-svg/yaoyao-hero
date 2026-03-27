export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARNING = 'WARNING',
  ERROR = 'ERROR',
  COMBAT = 'COMBAT',
  SYSTEM = 'SYSTEM',
}

export enum LogCategory {
  DICE = 'DICE',
  DAMAGE = 'DAMAGE',
  HEAL = 'HEAL',
  SHIELD = 'SHIELD',
  ENEMY = 'ENEMY',
  PLAYER = 'PLAYER',
  SKILL = 'SKILL',
  MATERIAL = 'MATERIAL',
  ENCHANT = 'ENCHANT',
  TALENT = 'TALENT',
  UPGRADE = 'UPGRADE',
  SYSTEM = 'SYSTEM',
}

export interface LogEntry {
  id: string
  timestamp: number
  level: LogLevel
  category: LogCategory
  message: string
  data?: any
  source?: string
}

export interface BattleLogConfig {
  maxLogEntries: number
  minLogLevel: LogLevel
  enabledCategories: Set<LogCategory>
  autoScroll: boolean
  showTimestamp: boolean
  showCategory: boolean
  showLevel: boolean
}

export class BattleLogSystem {
  private config: BattleLogConfig
  private logs: LogEntry[] = []
  private logCallbacks: Map<string, ((...args: any[]) => void)[]> = new Map()
  private logIdCounter: number = 0

  constructor(config?: Partial<BattleLogConfig>) {
    this.config = {
      maxLogEntries: 100,
      minLogLevel: LogLevel.INFO,
      enabledCategories: new Set(Object.values(LogCategory)),
      autoScroll: true,
      showTimestamp: true,
      showCategory: true,
      showLevel: false,
      ...config,
    }
  }

  public log(
    message: string,
    category: LogCategory = LogCategory.SYSTEM,
    level: LogLevel = LogLevel.INFO,
    data?: any,
    source?: string
  ): void {
    if (!this.shouldLog(category, level)) {
      return
    }

    const entry: LogEntry = {
      id: this.generateLogId(),
      timestamp: Date.now(),
      level,
      category,
      message,
      data,
      source,
    }

    this.addLogEntry(entry)
  }

  private shouldLog(category: LogCategory, level: LogLevel): boolean {
    if (!this.config.enabledCategories.has(category)) {
      return false
    }

    const levelPriority = {
      [LogLevel.DEBUG]: 0,
      [LogLevel.INFO]: 1,
      [LogLevel.WARNING]: 2,
      [LogLevel.ERROR]: 3,
      [LogLevel.COMBAT]: 1,
      [LogLevel.SYSTEM]: 1,
    }

    return levelPriority[level] >= levelPriority[this.config.minLogLevel]
  }

  private addLogEntry(entry: LogEntry): void {
    this.logs.push(entry)

    if (this.logs.length > this.config.maxLogEntries) {
      this.logs.shift()
    }

    this.executeCallbacks('logAdded', entry)
  }

  private generateLogId(): string {
    return `log_${Date.now()}_${this.logIdCounter++}`
  }

  public logDiceRoll(diceValues: number[], isReroll: boolean = false): void {
    const action = isReroll ? '重掷' : '投掷'
    const message = `${action}骰子：[${diceValues.join(', ')}]`
    this.log(message, LogCategory.DICE, LogLevel.COMBAT, { diceValues, isReroll })
  }

  public logPatternMatch(patternName: string, multiplier: number): void {
    const message = `达成骰型：${patternName} (x${multiplier})`
    this.log(message, LogCategory.DICE, LogLevel.COMBAT, { patternName, multiplier })
  }

  public logDamage(
    source: string,
    target: string,
    damage: number,
    isCrit: boolean = false
  ): void {
    const critText = isCrit ? ' [暴击]' : ''
    const message = `${source}对${target}造成${damage}点伤害${critText}`
    this.log(message, LogCategory.DAMAGE, LogLevel.COMBAT, { source, target, damage, isCrit })
  }

  public logHeal(source: string, target: string, healAmount: number): void {
    const message = `${source}为${target}回复${healAmount}点生命`
    this.log(message, LogCategory.HEAL, LogLevel.COMBAT, { source, target, healAmount })
  }

  public logShield(source: string, shieldAmount: number, action: 'add' | 'remove'): void {
    const actionText = action === 'add' ? '获得' : '失去'
    const message = `${source}${actionText}${shieldAmount}点护盾`
    this.log(message, LogCategory.SHIELD, LogLevel.COMBAT, { source, shieldAmount, action })
  }

  public logEnemyAction(enemyId: string, action: string, target?: string): void {
    const message = target ? `敌人${enemyId}对${target}执行${action}` : `敌人${enemyId}执行${action}`
    this.log(message, LogCategory.ENEMY, LogLevel.COMBAT, { enemyId, action, target })
  }

  public logPlayerAction(action: string, target?: string): void {
    const message = target ? `玩家对${target}执行${action}` : `玩家执行${action}`
    this.log(message, LogCategory.PLAYER, LogLevel.COMBAT, { action, target })
  }

  public logSkillUse(skillId: string, user: string, target?: string): void {
    const message = target ? `${user}对${target}使用技能${skillId}` : `${user}使用技能${skillId}`
    this.log(message, LogCategory.SKILL, LogLevel.COMBAT, { skillId, user, target })
  }

  public logMaterialEffect(materialType: string, effect: string, target: string): void {
    const message = `${materialType}材质效果：${effect}作用于${target}`
    this.log(message, LogCategory.MATERIAL, LogLevel.COMBAT, { materialType, effect, target })
  }

  public logEnchantEffect(enchantType: string, effect: string, target: string): void {
    const message = `${enchantType}附魔效果：${effect}作用于${target}`
    this.log(message, LogCategory.ENCHANT, LogLevel.COMBAT, { enchantType, effect, target })
  }

  public logTalentEffect(talentId: string, effect: string): void {
    const message = `天赋${talentId}效果：${effect}`
    this.log(message, LogCategory.TALENT, LogLevel.COMBAT, { talentId, effect })
  }

  public logUpgrade(upgradeId: string, effect: string): void {
    const message = `升级${upgradeId}：${effect}`
    this.log(message, LogCategory.UPGRADE, LogLevel.INFO, { upgradeId, effect })
  }

  public logSystemEvent(event: string, data?: any): void {
    const message = `系统事件：${event}`
    this.log(message, LogCategory.SYSTEM, LogLevel.INFO, { event, data })
  }

  public logWarning(message: string, data?: any): void {
    this.log(message, LogCategory.SYSTEM, LogLevel.WARNING, data)
  }

  public logError(message: string, data?: any): void {
    this.log(message, LogCategory.SYSTEM, LogLevel.ERROR, data)
  }

  public logDebug(message: string, data?: any): void {
    this.log(message, LogCategory.SYSTEM, LogLevel.DEBUG, data)
  }

  public getLogs(): LogEntry[] {
    return [...this.logs]
  }

  public getLogsByCategory(category: LogCategory): LogEntry[] {
    return this.logs.filter((log) => log.category === category)
  }

  public getLogsByLevel(level: LogLevel): LogEntry[] {
    return this.logs.filter((log) => log.level === level)
  }

  public getLogsBySource(source: string): LogEntry[] {
    return this.logs.filter((log) => log.source === source)
  }

  public getRecentLogs(count: number = 10): LogEntry[] {
    return this.logs.slice(-count)
  }

  public getLogsByTimeRange(startTime: number, endTime: number): LogEntry[] {
    return this.logs.filter((log) => log.timestamp >= startTime && log.timestamp <= endTime)
  }

  public searchLogs(query: string): LogEntry[] {
    const lowerQuery = query.toLowerCase()
    return this.logs.filter((log) => 
      log.message.toLowerCase().includes(lowerQuery)
    )
  }

  public clearLogs(): void {
    this.logs = []
    this.executeCallbacks('logsCleared')
  }

  public clearLogsByCategory(category: LogCategory): void {
    this.logs = this.logs.filter((log) => log.category !== category)
    this.executeCallbacks('logsClearedByCategory', category)
  }

  public exportLogs(format: 'json' | 'text' = 'json'): string {
    if (format === 'json') {
      return JSON.stringify(this.logs, null, 2)
    }

    return this.logs.map((log) => {
      const timestamp = new Date(log.timestamp).toLocaleString()
      const category = this.config.showCategory ? `[${log.category}]` : ''
      const level = this.config.showLevel ? `[${log.level}]` : ''
      const time = this.config.showTimestamp ? `[${timestamp}]` : ''
      return `${time}${category}${level} ${log.message}`
    }).join('\n')
  }

  public setMinLogLevel(level: LogLevel): void {
    this.config.minLogLevel = level
    this.executeCallbacks('minLogLevelChanged', level)
  }

  public getMinLogLevel(): LogLevel {
    return this.config.minLogLevel
  }

  public setMaxLogEntries(max: number): void {
    this.config.maxLogEntries = Math.max(10, max)
    this.executeCallbacks('maxLogEntriesChanged', max)
  }

  public getMaxLogEntries(): number {
    return this.config.maxLogEntries
  }

  public enableCategory(category: LogCategory): void {
    this.config.enabledCategories.add(category)
    this.executeCallbacks('categoryEnabled', category)
  }

  public disableCategory(category: LogCategory): void {
    this.config.enabledCategories.delete(category)
    this.executeCallbacks('categoryDisabled', category)
  }

  public isCategoryEnabled(category: LogCategory): boolean {
    return this.config.enabledCategories.has(category)
  }

  public setAutoScroll(enabled: boolean): void {
    this.config.autoScroll = enabled
    this.executeCallbacks('autoScrollChanged', enabled)
  }

  public isAutoScrollEnabled(): boolean {
    return this.config.autoScroll
  }

  public setShowTimestamp(enabled: boolean): void {
    this.config.showTimestamp = enabled
    this.executeCallbacks('showTimestampChanged', enabled)
  }

  public setShowCategory(enabled: boolean): void {
    this.config.showCategory = enabled
    this.executeCallbacks('showCategoryChanged', enabled)
  }

  public setShowLevel(enabled: boolean): void {
    this.config.showLevel = enabled
    this.executeCallbacks('showLevelChanged', enabled)
  }

  public registerCallback(event: string, callback: (...args: any[]) => void): void {
    if (!this.logCallbacks.has(event)) {
      this.logCallbacks.set(event, [])
    }
    this.logCallbacks.get(event)!.push(callback)
  }

  private executeCallbacks(event: string, ...args: any[]): void {
    const callbacks = this.logCallbacks.get(event)
    if (callbacks) {
      callbacks.forEach((callback) => callback(...args))
    }
  }

  public getConfig(): BattleLogConfig {
    return { ...this.config }
  }

  public setConfig(config: Partial<BattleLogConfig>): void {
    this.config = { ...this.config, ...config }
  }

  public reset(): void {
    this.logs = []
    this.logIdCounter = 0
    this.executeCallbacks('logSystemReset')
  }

  public exportData(): string {
    return JSON.stringify({
      config: this.config,
      logs: this.logs,
      logIdCounter: this.logIdCounter,
    })
  }

  public importData(data: string): boolean {
    try {
      const parsed = JSON.parse(data)

      this.config = { ...this.config, ...parsed.config }
      this.logs = parsed.logs || []
      this.logIdCounter = parsed.logIdCounter || 0

      this.executeCallbacks('logDataImported')

      return true
    } catch (error) {
      console.error('[BattleLogSystem] Failed to import data:', error)
      return false
    }
  }
}
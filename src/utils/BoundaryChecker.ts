import { logger } from './Logger'

export class BoundaryChecker {
  private static instance: BoundaryChecker

  private constructor() {}

  public static getInstance(): BoundaryChecker {
    if (!BoundaryChecker.instance) {
      BoundaryChecker.instance = new BoundaryChecker()
    }
    return BoundaryChecker.instance
  }

  public clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value))
  }

  public safeDivide(numerator: number, denominator: number, defaultValue: number = 0): number {
    if (denominator === 0 || isNaN(denominator)) {
      logger.warn('[BoundaryChecker] Division by zero or NaN, returning default value')
      return defaultValue
    }
    return numerator / denominator
  }

  public safeParseInt(value: string, defaultValue: number = 0): number {
    const parsed = parseInt(value, 10)
    if (isNaN(parsed)) {
      logger.warn(`[BoundaryChecker] Failed to parse int: ${value}, returning default`)
      return defaultValue
    }
    return parsed
  }

  public safeParseFloat(value: string, defaultValue: number = 0): number {
    const parsed = parseFloat(value)
    if (isNaN(parsed)) {
      logger.warn(`[BoundaryChecker] Failed to parse float: ${value}, returning default`)
      return defaultValue
    }
    return parsed
  }

  public safeArrayAccess<T>(array: T[], index: number, defaultValue: T): T {
    if (!array || array.length === 0) {
      logger.warn('[BoundaryChecker] Empty array accessed, returning default')
      return defaultValue
    }
    if (index < 0 || index >= array.length) {
      logger.warn(`[BoundaryChecker] Array index out of bounds: ${index}, returning default`)
      return defaultValue
    }
    return array[index]
  }

  public safeObjectAccess<T>(obj: any, key: string, defaultValue: T): T {
    if (!obj || typeof obj !== 'object') {
      logger.warn('[BoundaryChecker] Invalid object accessed, returning default')
      return defaultValue
    }
    if (!(key in obj)) {
      logger.warn(`[BoundaryChecker] Object key not found: ${key}, returning default`)
      return defaultValue
    }
    return obj[key] as T
  }

  public validateNumber(value: number, min?: number, max?: number): boolean {
    if (isNaN(value) || !isFinite(value)) {
      return false
    }
    if (min !== undefined && value < min) {
      return false
    }
    if (max !== undefined && value > max) {
      return false
    }
    return true
  }

  public validateString(value: string, minLength?: number, maxLength?: number): boolean {
    if (typeof value !== 'string') {
      return false
    }
    if (minLength !== undefined && value.length < minLength) {
      return false
    }
    if (maxLength !== undefined && value.length > maxLength) {
      return false
    }
    return true
  }

  public validateArray<T>(array: T[], minLength?: number, maxLength?: number): boolean {
    if (!Array.isArray(array)) {
      return false
    }
    if (minLength !== undefined && array.length < minLength) {
      return false
    }
    if (maxLength !== undefined && array.length > maxLength) {
      return false
    }
    return true
  }

  public safeLocalStorageGet(key: string, defaultValue: string = ''): string {
    try {
      const value = localStorage.getItem(key)
      return value !== null ? value : defaultValue
    } catch (error) {
      console.error(`[BoundaryChecker] Failed to read localStorage: ${key}`, error)
      return defaultValue
    }
  }

  public safeLocalStorageSet(key: string, value: string): boolean {
    try {
      localStorage.setItem(key, value)
      return true
    } catch (error) {
      console.error(`[BoundaryChecker] Failed to write localStorage: ${key}`, error)
      return false
    }
  }

  public safeJSONParse<T>(json: string, defaultValue: T): T {
    try {
      return JSON.parse(json) as T
    } catch (error) {
      console.error('[BoundaryChecker] Failed to parse JSON', error)
      return defaultValue
    }
  }

  public safeJSONStringify(obj: any, defaultValue: string = '{}'): string {
    try {
      return JSON.stringify(obj)
    } catch (error) {
      console.error('[BoundaryChecker] Failed to stringify JSON', error)
      return defaultValue
    }
  }

  public validatePlayerData(data: any): boolean {
    if (!data || typeof data !== 'object') {
      return false
    }

    const requiredFields = ['hp', 'maxHp', 'gold', 'gems', 'level', 'exp']
    for (const field of requiredFields) {
      if (!(field in data) || typeof data[field] !== 'number') {
        console.warn(`[BoundaryChecker] Invalid player data: missing or invalid field ${field}`)
        return false
      }
    }

    if (data.hp < 0 || data.hp > data.maxHp) {
      console.warn('[BoundaryChecker] Invalid player data: hp out of bounds')
      return false
    }

    if (data.gold < 0 || data.gems < 0) {
      console.warn('[BoundaryChecker] Invalid player data: negative resources')
      return false
    }

    if (data.level < 1) {
      console.warn('[BoundaryChecker] Invalid player data: level too low')
      return false
    }

    return true
  }

  public validateProgressData(data: any): boolean {
    if (!data || typeof data !== 'object') {
      return false
    }

    if (!Array.isArray(data.completedLevels)) {
      console.warn('[BoundaryChecker] Invalid progress data: completedLevels is not an array')
      return false
    }

    if (typeof data.currentChapter !== 'number' || data.currentChapter < 1) {
      console.warn('[BoundaryChecker] Invalid progress data: currentChapter is invalid')
      return false
    }

    if (typeof data.currentLevel !== 'number' || data.currentLevel < 1) {
      console.warn('[BoundaryChecker] Invalid progress data: currentLevel is invalid')
      return false
    }

    return true
  }

  public sanitizeInput(input: string): string {
    if (typeof input !== 'string') {
      return ''
    }

    return input
      .replace(/[<>]/g, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+=/gi, '')
      .trim()
  }

  public validateCoordinates(x: number, y: number, width: number, height: number): boolean {
    if (isNaN(x) || isNaN(y) || isNaN(width) || isNaN(height)) {
      return false
    }

    if (width <= 0 || height <= 0) {
      return false
    }

    return true
  }

  public checkMemoryUsage(): { used: number; limit: number; percentage: number } {
    if (performance && performance.memory) {
      const memory = performance.memory as any
      const used = memory.usedJSHeapSize
      const limit = memory.jsHeapSizeLimit
      const percentage = (used / limit) * 100

      return { used, limit, percentage }
    }

    return { used: 0, limit: 0, percentage: 0 }
  }

  public isLowMemory(): boolean {
    const memory = this.checkMemoryUsage()
    return memory.percentage > 80
  }

  public checkFPS(fps: number): boolean {
    return fps >= 30
  }

  public isLowPerformance(fps: number): boolean {
    return fps < 30
  }
}

export const boundaryChecker = BoundaryChecker.getInstance()

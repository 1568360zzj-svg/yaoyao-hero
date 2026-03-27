import { logger } from './Logger'

export class PerformanceOptimizer {
  private static instance: PerformanceOptimizer
  private frameCount: number = 0
  private lastTime: number = 0
  private fps: number = 60
  private isLowPerformanceMode: boolean = false
  private objectPool: Map<string, any[]> = new Map()
  private cache: Map<string, { data: any; timestamp: number }> = new Map()
  private maxCacheSize: number = 100
  private cacheTimeout: number = 60000

  private constructor() {
    this.startFPSCheck()
  }

  public static getInstance(): PerformanceOptimizer {
    if (!PerformanceOptimizer.instance) {
      PerformanceOptimizer.instance = new PerformanceOptimizer()
    }
    return PerformanceOptimizer.instance
  }

  private startFPSCheck(): void {
    setInterval(() => {
      this.updateFPS()
    }, 1000)
  }

  private updateFPS(): void {
    const now = performance.now()
    const delta = now - this.lastTime
    this.fps = Math.round((this.frameCount * 1000) / delta)
    this.frameCount = 0
    this.lastTime = now

    this.checkPerformanceMode()
  }

  public recordFrame(): void {
    this.frameCount++
  }

  private checkPerformanceMode(): void {
    const wasLowMode = this.isLowPerformanceMode
    this.isLowPerformanceMode = this.fps < 30

    if (wasLowMode !== this.isLowPerformanceMode) {
      logger.log(
        `[PerformanceOptimizer] Performance mode changed: ${this.isLowPerformanceMode ? 'LOW' : 'NORMAL'} (FPS: ${this.fps})`,
      )
    }
  }

  public isLowPerformance(): boolean {
    return this.isLowPerformanceMode
  }

  public getFPS(): number {
    return this.fps
  }

  public getFromPool<T>(poolName: string, factory: () => T): T {
    let pool = this.objectPool.get(poolName)

    if (!pool) {
      pool = []
      this.objectPool.set(poolName, pool)
    }

    if (pool.length > 0) {
      return pool.pop() as T
    }

    return factory()
  }

  public returnToPool(poolName: string, obj: any): void {
    let pool = this.objectPool.get(poolName)

    if (!pool) {
      pool = []
      this.objectPool.set(poolName, pool)
    }

    if (pool.length < 50) {
      pool.push(obj)
    }
  }

  public clearPool(poolName: string): void {
    this.objectPool.delete(poolName)
  }

  public clearAllPools(): void {
    this.objectPool.clear()
  }

  public getCacheSize(): number {
    return this.cache.size
  }

  public set(key: string, data: any): void {
    if (this.cache.size >= this.maxCacheSize) {
      this.evictOldest()
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    })
  }

  public get<T>(key: string): T | null {
    const entry = this.cache.get(key)

    if (!entry) {
      return null
    }

    if (Date.now() - entry.timestamp > this.cacheTimeout) {
      this.cache.delete(key)
      return null
    }

    return entry.data as T
  }

  public has(key: string): boolean {
    return this.cache.has(key)
  }

  public remove(key: string): void {
    this.cache.delete(key)
  }

  private evictOldest(): void {
    let oldestKey: string | null = null
    let oldestTimestamp = Infinity

    for (const [key, entry] of this.cache.entries()) {
      if (entry.timestamp < oldestTimestamp) {
        oldestTimestamp = entry.timestamp
        oldestKey = key
      }
    }

    if (oldestKey) {
      this.cache.delete(oldestKey)
    }
  }

  public clearCache(): void {
    this.cache.clear()
  }

  public throttle<T extends (...args: any[]) => any>(
    func: T,
    delay: number,
  ): (...args: Parameters<T>) => void {
    let lastCall = 0
    let timeoutId: NodeJS.Timeout | null = null

    return (...args: Parameters<T>) => {
      const now = Date.now()

      if (now - lastCall >= delay) {
        lastCall = now
        func(...args)
      } else {
        if (timeoutId) {
          clearTimeout(timeoutId)
        }

        timeoutId = setTimeout(() => {
          lastCall = Date.now()
          func(...args)
        }, delay - (now - lastCall))
      }
    }
  }

  public debounce<T extends (...args: any[]) => any>(
    func: T,
    delay: number,
  ): (...args: Parameters<T>) => void {
    let timeoutId: NodeJS.Timeout | null = null

    return (...args: Parameters<T>) => {
      if (timeoutId) {
        clearTimeout(timeoutId)
      }

      timeoutId = setTimeout(() => {
        func(...args)
      }, delay)
    }
  }

  public async loadImage(url: string): Promise<HTMLImageElement> {
    const cacheKey = `image_${url}`
    const cached = this.get<HTMLImageElement>(cacheKey)

    if (cached) {
      return cached
    }

    return new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => {
        this.set(cacheKey, img)
        resolve(img)
      }
      img.onerror = () => {
        reject(new Error(`Failed to load image: ${url}`))
      }
      img.src = url
    })
  }

  public async loadAudio(url: string): Promise<HTMLAudioElement> {
    const cacheKey = `audio_${url}`
    const cached = this.get<HTMLAudioElement>(cacheKey)

    if (cached) {
      return cached
    }

    return new Promise((resolve, reject) => {
      const audio = new Audio()
      audio.oncanplaythrough = () => {
        this.set(cacheKey, audio)
        resolve(audio)
      }
      audio.onerror = () => {
        reject(new Error(`Failed to load audio: ${url}`))
      }
      audio.src = url
    })
  }

  public optimizeForLowPerformance(): void {
    if (!this.isLowPerformanceMode) {
      return
    }

    console.log('[PerformanceOptimizer] Optimizing for low performance')

    this.clearCache()
    this.clearAllPools()
  }

  public getMemoryUsage(): { used: number; limit: number; percentage: number } {
    if (performance && performance.memory) {
      const memory = performance.memory as any
      const used = memory.usedJSHeapSize
      const limit = memory.jsHeapSizeLimit
      const percentage = (used / limit) * 100

      return { used, limit, percentage }
    }

    return { used: 0, limit: 0, percentage: 0 }
  }

  public isHighMemoryUsage(): boolean {
    const memory = this.getMemoryUsage()
    return memory.percentage > 80
  }

  public forceGarbageCollection(): void {
    if (typeof gc !== 'undefined') {
      gc()
      console.log('[PerformanceOptimizer] Forced garbage collection')
    }
  }

  public getPerformanceMetrics(): {
    fps: number
    memory: { used: number; limit: number; percentage: number }
    cacheSize: number
    poolCount: number
    isLowPerformance: boolean
  } {
    return {
      fps: this.fps,
      memory: this.getMemoryUsage(),
      cacheSize: this.cache.size,
      poolCount: this.objectPool.size,
      isLowPerformance: this.isLowPerformanceMode,
    }
  }

  public reset(): void {
    this.frameCount = 0
    this.lastTime = performance.now()
    this.fps = 60
    this.isLowPerformanceMode = false
    this.clearCache()
    this.clearAllPools()
    console.log('[PerformanceOptimizer] Reset')
  }
}

export const performanceOptimizer = PerformanceOptimizer.getInstance()

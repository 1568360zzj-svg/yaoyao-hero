/**
 * 资源优化管理器
 * 管理资源的加载、缓存、预加载和释放
 */
import { assetsConfig } from '@config/assets.config'
import { AssetType } from '@types/AssetType'
import { logger } from '@utils/Logger'

interface AssetCache {
  key: string
  type: AssetType
  scene: string
  lastUsed: number
  useCount: number
}

class ResourceOptimizer {
  private cache: Map<string, AssetCache> = new Map()
  private currentScene: string = ''
  private loadedScenes: Set<string> = new Set()
  private maxCacheSize: number = 100 // 最大缓存资源数量
  private cacheCleanupThreshold: number = 80 // 缓存清理阈值

  /**
   * 初始化资源优化器
   */
  public initialize(): void {
    logger.log('Resource Optimizer initialized')
    this.setupMemoryMonitoring()
  }

  /**
   * 设置内存监控
   */
  private setupMemoryMonitoring(): void {
    // 定期检查内存使用情况
    setInterval(() => {
      this.checkMemoryUsage()
    }, 30000) // 每30秒检查一次
  }

  /**
   * 检查内存使用情况
   */
  private checkMemoryUsage(): void {
    if (performance && (performance as any).memory) {
      const memory = (performance as any).memory
      const usedMB = Math.round(memory.usedJSHeapSize / 1024 / 1024)
      const totalMB = Math.round(memory.totalJSHeapSize / 1024 / 1024)
      const limitMB = Math.round(memory.jsHeapSizeLimit / 1024 / 1024)

      logger.log(`Memory: ${usedMB}MB / ${totalMB}MB (Limit: ${limitMB}MB)`)

      // 如果内存使用超过80%，触发清理
      if (memory.usedJSHeapSize / memory.jsHeapSizeLimit > 0.8) {
        logger.warn('Memory usage high, triggering cache cleanup')
        this.cleanupCache()
      }
    }
  }

  /**
   * 加载首屏资源
   */
  public async loadPriorityAssets(scene: Phaser.Scene): Promise<void> {
    const priorityAssets = assetsConfig.priorityAssets
    const loadPromises: Promise<void>[] = []

    for (const asset of priorityAssets) {
      const promise = new Promise<void>((resolve) => {
        switch (asset.type) {
          case AssetType.IMAGE:
            if (scene.load) {
              scene.load.image(asset.key, asset.path)
            }
            break
          case AssetType.AUDIO:
            if (scene.load) {
              scene.load.audio(asset.key, asset.path)
            }
            break
          case AssetType.FONT:
            if (scene.load) {
              scene.load.font(asset.key, asset.path)
            }
            break
        }
        resolve()
      })
      loadPromises.push(promise)
    }

    await Promise.all(loadPromises)
    logger.log('Priority assets loaded')
  }

  /**
   * 加载场景资源
   */
  public async loadSceneAssets(sceneName: string, scene: Phaser.Scene): Promise<void> {
    const sceneConfig = assetsConfig.scenes.find((s) => s.scene === sceneName)
    if (!sceneConfig) {
      logger.warn(`Scene config not found: ${sceneName}`)
      return
    }

    const loadPromises: Promise<void>[] = []

    for (const asset of sceneConfig.assets) {
      const promise = new Promise<void>((resolve) => {
        switch (asset.type) {
          case AssetType.IMAGE:
            if (scene.load) {
              scene.load.image(asset.key, asset.path)
            }
            break
          case AssetType.AUDIO:
            if (scene.load) {
              scene.load.audio(asset.key, asset.path)
            }
            break
          case AssetType.SPRITESHEET:
            if (scene.load && asset.config) {
              scene.load.spritesheet(asset.key, asset.path, asset.config)
            }
            break
        }
        resolve()
      })
      loadPromises.push(promise)
    }

    await Promise.all(loadPromises)
    this.loadedScenes.add(sceneName)
    this.currentScene = sceneName

    logger.log(`Scene assets loaded: ${sceneName}`)
  }

  /**
   * 预加载下一场景资源
   */
  public async preloadNextScene(currentScene: string): Promise<void> {
    const sceneIndex = assetsConfig.scenes.findIndex((s) => s.scene === currentScene)
    const nextSceneIndex = (sceneIndex + 1) % assetsConfig.scenes.length
    const nextScene = assetsConfig.scenes[nextSceneIndex]

    if (nextScene && !this.loadedScenes.has(nextScene.scene)) {
      logger.log(`Preloading next scene: ${nextScene.scene}`)
      // 这里需要传入场景实例，实际使用时需要调整
      // await this.loadSceneAssets(nextScene.scene, scene)
    }
  }

  /**
   * 缓存资源
   */
  public cacheAsset(key: string, type: AssetType, scene: string): void {
    const existingCache = this.cache.get(key)

    if (existingCache) {
      existingCache.lastUsed = Date.now()
      existingCache.useCount++
    } else {
      this.cache.set(key, {
        key,
        type,
        scene,
        lastUsed: Date.now(),
        useCount: 1,
      })
    }

    // 检查缓存大小
    if (this.cache.size > this.maxCacheSize) {
      this.cleanupCache()
    }
  }

  /**
   * 清理缓存
   */
  private cleanupCache(): void {
    if (this.cache.size <= this.cacheCleanupThreshold) {
      return
    }

    logger.log('Cleaning up resource cache...')

    // 按最后使用时间排序
    const sortedCache = Array.from(this.cache.entries()).sort((a, b) => a[1].lastUsed - b[1].lastUsed)

    // 删除最久未使用的资源
    const toRemove = sortedCache.slice(0, this.cache.size - this.cacheCleanupThreshold)
    let removedCount = 0

    for (const [key, cache] of toRemove) {
      // 不删除当前场景的资源
      if (cache.scene !== this.currentScene) {
        this.cache.delete(key)
        removedCount++
      }
    }

    logger.log(`Cache cleanup completed. Removed ${removedCount} resources.`)
  }

  /**
   * 释放场景资源
   */
  public releaseSceneAssets(sceneName: string, scene: Phaser.Scene): void {
    const sceneConfig = assetsConfig.scenes.find((s) => s.scene === sceneName)
    if (!sceneConfig) {
      return
    }

    for (const asset of sceneConfig.assets) {
      if (scene.textures && scene.textures.exists(asset.key)) {
        scene.textures.remove(asset.key)
        this.cache.delete(asset.key)
      }
    }

    this.loadedScenes.delete(sceneName)
    logger.log(`Scene assets released: ${sceneName}`)
  }

  /**
   * 释放未使用的资源
   */
  public releaseUnusedAssets(maxAge: number = 60000): void {
    const now = Date.now()
    let releasedCount = 0

    for (const [key, cache] of this.cache.entries()) {
      // 不删除当前场景的资源
      if (cache.scene === this.currentScene) {
        continue
      }

      // 删除超过指定时间未使用的资源
      if (now - cache.lastUsed > maxAge) {
        // 这里需要场景实例来释放纹理，实际使用时需要调整
        // if (scene.textures && scene.textures.exists(key)) {
        //   scene.textures.remove(key)
        // }
        this.cache.delete(key)
        releasedCount++
      }
    }

    if (releasedCount > 0) {
      logger.log(`Released ${releasedCount} unused assets`)
    }
  }

  /**
   * 获取缓存统计
   */
  public getCacheStats(): {
    totalAssets: number
    currentSceneAssets: number
    memoryUsage: string
  } {
    const currentSceneAssets = Array.from(this.cache.values()).filter(
      (cache) => cache.scene === this.currentScene,
    ).length

    let memoryUsage = 'N/A'
    if (performance && (performance as any).memory) {
      const memory = (performance as any).memory
      const usedMB = Math.round(memory.usedJSHeapSize / 1024 / 1024)
      const totalMB = Math.round(memory.totalJSHeapSize / 1024 / 1024)
      memoryUsage = `${usedMB}MB / ${totalMB}MB`
    }

    return {
      totalAssets: this.cache.size,
      currentSceneAssets,
      memoryUsage,
    }
  }

  /**
   * 设置当前场景
   */
  public setCurrentScene(sceneName: string): void {
    this.currentScene = sceneName
  }

  /**
   * 获取当前场景
   */
  public getCurrentScene(): string {
    return this.currentScene
  }

  /**
   * 检查资源是否已加载
   */
  public isAssetLoaded(key: string): boolean {
    return this.cache.has(key)
  }

  /**
   * 强制清理所有缓存
   */
  public forceCleanup(): void {
    logger.log('Force cleanup triggered')
    this.cache.clear()
    this.loadedScenes.clear()
  }

  /**
   * 设置最大缓存大小
   */
  public setMaxCacheSize(size: number): void {
    this.maxCacheSize = size
    this.cacheCleanupThreshold = Math.floor(size * 0.8)
  }

  /**
   * 优化资源加载顺序
   */
  public optimizeLoadOrder(sceneName: string): string[] {
    const sceneConfig = assetsConfig.scenes.find((s) => s.scene === sceneName)
    if (!sceneConfig) {
      return []
    }

    // 按资源类型和重要性排序
    const priorityOrder = [AssetType.IMAGE, AssetType.SPRITESHEET, AssetType.AUDIO, AssetType.FONT]

    return sceneConfig.assets
      .sort((a, b) => {
        const priorityA = priorityOrder.indexOf(a.type)
        const priorityB = priorityOrder.indexOf(b.type)
        return priorityA - priorityB
      })
      .map((asset) => asset.key)
  }
}

// 导出单例
export const resourceOptimizer = new ResourceOptimizer()

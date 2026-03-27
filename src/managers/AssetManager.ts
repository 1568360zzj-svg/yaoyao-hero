/**
 * 资源管理器（单例模式）
 * 管理游戏资源的加载、缓存、释放
 * 实现LRU缓存策略和智能资源预加载
 */
import Phaser from 'phaser'
import {
  AssetType,
  AssetItem,
  SceneAssets,
  AssetsConfig,
  LoadProgressCallback,
  LoadCompleteCallback,
  LoadErrorCallback,
} from '../types/AssetType'
import { assetsConfig } from '../config/assets.config'
import { logger } from '@utils/Logger'

/**
 * 资源缓存节点接口
 */
interface CacheNode {
  key: string
  prev: CacheNode | null
  next: CacheNode | null
  asset: AssetItem
  accessCount: number
  lastAccessTime: number
  sceneRef: Set<string>
}

/**
 * 资源缓存配置
 */
interface CacheConfig {
  maxCacheSize: number // 最大缓存数量
  maxMemorySize: number // 最大内存使用（字节）
  preloadThreshold: number // 预加载阈值（0-1）
}

/**
 * AssetManager单例类
 */
class AssetManager {
  private static instance: AssetManager | null = null
  private scene: Phaser.Scene | null = null
  private loadedAssets: Map<string, boolean> = new Map()
  private cachedScenes: Set<string> = new Set()
  private loadProgress: number = 0
  private isInitialized: boolean = false

  // LRU缓存相关
  private cacheMap: Map<string, CacheNode> = new Map()
  private cacheHead: CacheNode | null = null
  private cacheTail: CacheNode | null = null
  private cacheSize: number = 0
  private usedMemory: number = 0

  // 缓存配置
  private cacheConfig: CacheConfig = {
    maxCacheSize: 100, // 最多缓存100个资源
    maxMemorySize: 50 * 1024 * 1024, // 50MB内存限制
    preloadThreshold: 0.7, // 当缓存使用达到70%时触发预加载
  }

  // 当前场景
  private currentScene: string = ''

  private constructor() {
    // 私有构造函数，防止外部实例化
  }

  /**
   * 获取单例实例
   */
  public static getInstance(): AssetManager {
    if (!AssetManager.instance) {
      AssetManager.instance = new AssetManager()
    }
    return AssetManager.instance
  }

  /**
   * 初始化资源管理器
   */
  public initialize(scene: Phaser.Scene): void {
    if (this.isInitialized) {
      logger.warn('[AssetManager] Already initialized')
      return
    }

    this.scene = scene
    this.isInitialized = true
    logger.log('[AssetManager] Initialized successfully with LRU cache')
  }

  /**
   * 设置缓存配置
   */
  public setCacheConfig(config: Partial<CacheConfig>): void {
    this.cacheConfig = { ...this.cacheConfig, ...config }
    logger.log('[AssetManager] Cache config updated:', this.cacheConfig)
  }

  /**
   * 设置当前场景
   */
  public setCurrentScene(sceneName: string): void {
    this.currentScene = sceneName
    logger.log(`[AssetManager] Current scene set to: ${sceneName}`)
  }

  /**
   * LRU缓存：将节点移到链表头部
   */
  private moveToHead(node: CacheNode): void {
    if (node === this.cacheHead) {
      return
    }

    // 从当前位置移除
    if (node.prev) {
      node.prev.next = node.next
    }
    if (node.next) {
      node.next.prev = node.prev
    }

    // 如果是尾节点
    if (node === this.cacheTail) {
      this.cacheTail = node.prev
    }

    // 移到头部
    node.prev = null
    node.next = this.cacheHead
    if (this.cacheHead) {
      this.cacheHead.prev = node
    }
    this.cacheHead = node

    // 如果是第一个节点
    if (!this.cacheTail) {
      this.cacheTail = node
    }
  }

  /**
   * LRU缓存：从链表尾部移除节点
   */
  private removeTail(): CacheNode | null {
    if (!this.cacheTail) {
      return null
    }

    const tail = this.cacheTail
    this.cacheMap.delete(tail.key)
    this.cacheSize--

    if (this.cacheTail.prev) {
      this.cacheTail.prev.next = null
    }
    this.cacheTail = this.cacheTail.prev

    if (!this.cacheTail) {
      this.cacheHead = null
    }

    return tail
  }

  /**
   * LRU缓存：添加节点到缓存
   */
  private addToCache(asset: AssetItem, sceneName: string): CacheNode {
    const node: CacheNode = {
      key: asset.key,
      prev: null,
      next: null,
      asset,
      accessCount: 0,
      lastAccessTime: Date.now(),
      sceneRef: new Set([sceneName]),
    }

    // 添加到链表头部
    node.next = this.cacheHead
    if (this.cacheHead) {
      this.cacheHead.prev = node
    }
    this.cacheHead = node

    // 如果是第一个节点
    if (!this.cacheTail) {
      this.cacheTail = node
    }

    this.cacheMap.set(asset.key, node)
    this.cacheSize++

    // 更新内存使用
    const assetSize = asset.size || this.estimateAssetSize(asset)
    this.usedMemory += assetSize

    logger.log(`[AssetManager] Added ${asset.key} to cache (size: ${assetSize} bytes)`)

    return node
  }

  /**
   * LRU缓存：从缓存中移除节点
   */
  private removeFromCache(key: string): void {
    const node = this.cacheMap.get(key)
    if (!node) {
      return
    }

    // 更新内存使用
    const assetSize = node.asset.size || this.estimateAssetSize(node.asset)
    this.usedMemory -= assetSize

    // 从链表中移除
    if (node.prev) {
      node.prev.next = node.next
    }
    if (node.next) {
      node.next.prev = node.prev
    }

    if (node === this.cacheHead) {
      this.cacheHead = node.next
    }
    if (node === this.cacheTail) {
      this.cacheTail = node.prev
    }

    this.cacheMap.delete(key)
    this.cacheSize--

    logger.log(`[AssetManager] Removed ${key} from cache (freed: ${assetSize} bytes)`)
  }

  /**
   * 估算资源大小（字节）
   */
  private estimateAssetSize(asset: AssetItem): number {
    switch (asset.type) {
      case AssetType.IMAGE:
        return 512 * 512 * 4 // 假设512x512 RGBA图片
      case AssetType.AUDIO:
        return 1024 * 1024 // 假设1MB音频
      case AssetType.FONT:
        return 500 * 1024 // 假设500KB字体
      case AssetType.ATLAS:
        return 1024 * 1024 * 4 // 假设1024x1024图集
      case AssetType.SPRITESHEET:
        return 1024 * 1024 * 4 // 假设1024x1024精灵表
      case AssetType.SPINE:
        return 2 * 1024 * 1024 // 假设2MB Spine资源
      default:
        return 512 * 1024 // 默认512KB
    }
  }

  /**
   * 检查并清理缓存（LRU策略）
   */
  private checkAndEvictCache(): void {
    // 检查数量限制
    while (this.cacheSize > this.cacheConfig.maxCacheSize) {
      const evicted = this.removeTail()
      if (evicted) {
        this.releaseAsset(evicted.asset)
        logger.log(`[AssetManager] Evicted ${evicted.key} from cache (LRU)`)
      }
    }

    // 检查内存限制
    while (this.usedMemory > this.cacheConfig.maxMemorySize) {
      const evicted = this.removeTail()
      if (evicted) {
        this.releaseAsset(evicted.asset)
        logger.log(`[AssetManager] Evicted ${evicted.key} from cache (memory limit)`)
      }
    }
  }

  /**
   * 访问资源（更新LRU）
   */
  private accessAsset(key: string): void {
    const node = this.cacheMap.get(key)
    if (node) {
      node.accessCount++
      node.lastAccessTime = Date.now()
      this.moveToHead(node)
    }
  }

  /**
   * 加载首屏资源（优先加载）
   */
  public loadPriorityAssets(
    onProgress?: LoadProgressCallback,
    onComplete?: LoadCompleteCallback,
    onError?: LoadErrorCallback
  ): void {
    if (!this.scene) {
      logger.error('[AssetManager] Scene not initialized')
      return
    }

    logger.log('[AssetManager] Loading priority assets...')

    const priorityAssets = assetsConfig.priorityAssets
    if (priorityAssets.length === 0) {
      logger.log('[AssetManager] No priority assets to load')
      if (onComplete) onComplete()
      return
    }
    let loadedCount = 0
    const totalCount = priorityAssets.length

    // 设置加载进度回调
    this.scene.load.on('progress', (progress: number) => {
      this.loadProgress = progress
      if (onProgress) {
        onProgress(progress)
      }
    })

    // 设置加载完成回调
    this.scene.load.on('complete', () => {
      logger.log('[AssetManager] Priority assets loaded successfully')
      loadedCount = totalCount
      this.loadProgress = 1

      // 标记所有资源为已加载并添加到缓存
      priorityAssets.forEach((asset) => {
        this.loadedAssets.set(asset.key, true)
        this.addToCache(asset, 'priority')
      })

      if (onComplete) {
        onComplete()
      }
    })

    // 设置加载错误回调
    this.scene.load.on('loaderror', (file: Phaser.Loader.File) => {
      console.error(`[AssetManager] Failed to load asset: ${file.key}`)
      if (onError) {
        onError(file)
      }
    })

    // 开始加载资源
    priorityAssets.forEach((asset) => {
      this.loadAsset(asset)
    })

    this.scene.load.start()
  }

  /**
   * 加载场景资源
   */
  public loadSceneAssets(
    sceneName: string,
    onProgress?: LoadProgressCallback,
    onComplete?: LoadCompleteCallback,
    onError?: LoadErrorCallback
  ): void {
    if (!this.scene) {
      logger.error('[AssetManager] Scene not initialized')
      return
    }

    // 检查场景是否已缓存
    if (this.cachedScenes.has(sceneName)) {
      logger.log(`[AssetManager] Scene ${sceneName} already cached`)
      if (onComplete) {
        onComplete()
      }
      return
    }

    logger.log(`[AssetManager] Loading scene assets for ${sceneName}...`)

    const sceneConfig = assetsConfig.scenes.find((s) => s.scene === sceneName)
    if (!sceneConfig) {
      logger.warn(`[AssetManager] No assets found for scene ${sceneName}`)
      if (onComplete) {
        onComplete()
      }
      return
    }

    const assets = sceneConfig.assets
    let loadedCount = 0
    const totalCount = assets.length

    // 设置加载进度回调
    this.scene.load.on('progress', (progress: number) => {
      this.loadProgress = progress
      if (onProgress) {
        onProgress(progress)
      }
    })

    // 设置加载完成回调
    this.scene.load.on('complete', () => {
      logger.log(`[AssetManager] Scene assets for ${sceneName} loaded successfully`)
      this.cachedScenes.add(sceneName)

      // 标记所有资源为已加载并添加到缓存
      assets.forEach((asset) => {
        this.loadedAssets.set(asset.key, true)
        this.addToCache(asset, sceneName)
      })

      // 检查缓存是否需要清理
      this.checkAndEvictCache()

      if (onComplete) {
        onComplete()
      }
    })

    // 设置加载错误回调
    this.scene.load.on('loaderror', (file: Phaser.Loader.File) => {
      console.error(`[AssetManager] Failed to load asset: ${file.key}`)
      if (onError) {
        onError(file)
      }
    })

    // 开始加载资源
    assets.forEach((asset) => {
      this.loadAsset(asset)
    })

    this.scene.load.start()
  }

  /**
   * 加载单个资源
   */
  private loadAsset(asset: AssetItem): void {
    if (!this.scene) {
      logger.error('[AssetManager] Scene not initialized')
      return
    }

    // 检查资源是否已加载
    if (this.loadedAssets.has(asset.key)) {
      return
    }

    switch (asset.type) {
      case AssetType.IMAGE:
        this.scene!.load.image(asset.key, asset.path)
        break

      case AssetType.AUDIO:
        this.scene!.load.audio(asset.key, asset.path)
        break

      case AssetType.FONT:
        this.scene!.load.font(asset.key, asset.path)
        break

      case AssetType.ATLAS:
        this.scene!.load.atlas(asset.key, asset.path)
        break

      case AssetType.SPINE:
        this.scene!.load.spine(asset.key, asset.path)
        break

      case AssetType.SPRITESHEET:
        if (asset.config) {
          this.scene!.load.spritesheet(asset.key, asset.path, {
            frameWidth: asset.config.frameWidth,
            frameHeight: asset.config.frameHeight,
            startFrame: asset.config.startFrame,
            endFrame: asset.config.endFrame,
            margin: asset.config.margin,
            spacing: asset.config.spacing,
          })
        } else {
          logger.error(`[AssetManager] Spritesheet ${asset.key} missing config`)
        }
        break

      default:
        logger.error(`[AssetManager] Unknown asset type: ${asset.type}`)
    }
  }

  /**
   * 获取图片资源
   */
  public getImage(key: string): Phaser.Textures.Texture | null {
    if (!this.scene) {
      logger.error('[AssetManager] Scene not initialized')
      return null
    }

    if (!this.loadedAssets.has(key)) {
      logger.warn(`[AssetManager] Asset ${key} not loaded`)
      return null
    }

    // 更新 LRU 访问记录
    this.accessAsset(key)

    return this.scene.textures.get(key)
  }

  /**
   * 获取音频资源
   */
  public getAudio(key: string): Phaser.Sound.BaseSound | null {
    if (!this.scene) {
      logger.error('[AssetManager] Scene not initialized')
      return null
    }

    if (!this.loadedAssets.has(key)) {
      logger.warn(`[AssetManager] Asset ${key} not loaded`)
      return null
    }

    // 更新 LRU 访问记录
    this.accessAsset(key)

    return this.scene.sound.get(key)
  }

  /**
   * 播放音效
   */
  public playSound(key: string, config: Phaser.Types.Sound.SoundConfig = {}): Phaser.Sound.BaseSound | null {
    if (!this.scene) {
      logger.error('[AssetManager] Scene not initialized')
      return null
    }

    if (!this.loadedAssets.has(key)) {
      logger.warn(`[AssetManager] Asset ${key} not loaded`)
      return null
    }

    // 更新 LRU 访问记录
    this.accessAsset(key)

    return this.scene.sound.play(key, config)
  }

  /**
   * 播放背景音乐
   */
  public playBGM(key: string, loop: boolean = true, volume: number = 0.5): Phaser.Sound.BaseSound | null {
    if (!this.scene) {
      logger.error('[AssetManager] Scene not initialized')
      return null
    }

    if (!this.loadedAssets.has(key)) {
      logger.warn(`[AssetManager] Asset ${key} not loaded`)
      return null
    }

    // 更新 LRU 访问记录
    this.accessAsset(key)

    const bgm = this.scene.sound.play(key, {
      loop,
      volume,
    })

    return bgm
  }

  /**
   * 停止背景音乐
   */
  public stopBGM(key?: string): void {
    if (!this.scene) {
      logger.error('[AssetManager] Scene not initialized')
      return
    }

    if (key) {
      const bgm = this.scene.sound.get(key)
      if (bgm) {
        bgm.stop()
      }
    } else {
      this.scene.sound.stopAll()
    }
  }

  /**
   * 释放场景资源（智能释放）
   */
  public releaseSceneAssets(sceneName: string): void {
    if (!this.scene) {
      logger.error('[AssetManager] Scene not initialized')
      return
    }

    logger.log(`[AssetManager] Releasing scene assets for ${sceneName}...`)

    const sceneConfig = assetsConfig.scenes.find((s) => s.scene === sceneName)
    if (!sceneConfig) {
      logger.warn(`[AssetManager] No assets found for scene ${sceneName}`)
      return
    }

    // 释放资源（智能释放：只释放未被其他场景引用的资源）
    sceneConfig.assets.forEach((asset) => {
      const node = this.cacheMap.get(asset.key)
      if (node) {
        // 移除当前场景引用
        node.sceneRef.delete(sceneName)

        // 如果没有其他场景引用，则释放资源
        if (node.sceneRef.size === 0) {
          this.releaseAsset(asset)
          this.removeFromCache(asset.key)
          logger.log(`[AssetManager] Released asset ${asset.key} (no more references)`)
        } else {
          logger.log(`[AssetManager] Kept asset ${asset.key} (still referenced by ${Array.from(node.sceneRef).join(', ')})`)
        }
      }
    })

    // 从缓存中移除
    this.cachedScenes.delete(sceneName)

    logger.log(`[AssetManager] Scene assets for ${sceneName} released`)
  }

  /**
   * 释放单个资源
   */
  private releaseAsset(asset: AssetItem): void {
    if (!this.scene) {
      logger.error('[AssetManager] Scene not initialized')
      return
    }

    switch (asset.type) {
      case AssetType.IMAGE:
      case AssetType.ATLAS:
      case AssetType.SPRITESHEET:
        if (this.scene.textures.exists(asset.key)) {
          this.scene.textures.remove(asset.key)
        }
        break

      case AssetType.AUDIO:
        const audio = this.scene.sound.get(asset.key)
        if (audio) {
          audio.destroy()
        }
        break

      case AssetType.SPINE:
        // Spine资源的释放需要特殊处理
        break

      default:
        logger.error(`[AssetManager] Unknown asset type: ${asset.type}`)
    }

    // 从已加载列表中移除
    this.loadedAssets.delete(asset.key)
  }

  /**
   * 释放所有资源
   */
  public releaseAllAssets(): void {
    if (!this.scene) {
      logger.error('[AssetManager] Scene not initialized')
      return
    }

    logger.log('[AssetManager] Releasing all assets...')

    // 释放所有场景资源
    this.cachedScenes.forEach((sceneName) => {
      this.releaseSceneAssets(sceneName)
    })

    // 清空缓存
    this.cachedScenes.clear()
    this.loadedAssets.clear()

    logger.log('[AssetManager] All assets released')
  }

  /**
   * 检查资源是否已加载
   */
  public isAssetLoaded(key: string): boolean {
    return this.loadedAssets.has(key)
  }

  /**
   * 检查场景是否已缓存
   */
  public isSceneCached(sceneName: string): boolean {
    return this.cachedScenes.has(sceneName)
  }

  /**
   * 获取加载进度
   */
  public getLoadProgress(): number {
    return this.loadProgress
  }

  /**
   * 获取已加载资源数量
   */
  public getLoadedAssetCount(): number {
    return this.loadedAssets.size
  }

  /**
   * 获取已缓存场景数量
   */
  public getCachedSceneCount(): number {
    return this.cachedScenes.size
  }

  /**
   * 获取资源配置
   */
  public getAssetsConfig(): AssetsConfig {
    return assetsConfig
  }

  /**
   * 获取场景资源配置
   */
  public getSceneAssetsConfig(sceneName: string): SceneAssets | undefined {
    return assetsConfig.scenes.find((s) => s.scene === sceneName)
  }

  /**
   * 预加载多个场景资源（按优先级排序）
   */
  public preloadScenes(
    sceneNames: string[],
    onProgress?: LoadProgressCallback,
    onComplete?: LoadCompleteCallback,
    onError?: LoadErrorCallback
  ): void {
    if (!this.scene) {
      logger.error('[AssetManager] Scene not initialized')
      return
    }

    logger.log(`[AssetManager] Preloading ${sceneNames.length} scenes...`)

    // 按优先级排序场景
    const sortedScenes = this.sortScenesByPriority(sceneNames)
    logger.log(`[AssetManager] Scene priority order: ${sortedScenes.join(' -> ')}`)

    let loadedScenes = 0
    const totalScenes = sortedScenes.length

    const loadNextScene = () => {
      if (loadedScenes >= totalScenes) {
        logger.log('[AssetManager] All scenes preloaded successfully')
        if (onComplete) {
          onComplete()
        }
        return
      }

      const sceneName = sortedScenes[loadedScenes]
      this.loadSceneAssets(
        sceneName,
        (progress) => {
          const totalProgress = (loadedScenes + progress) / totalScenes
          if (onProgress) {
            onProgress(totalProgress)
          }
        },
        () => {
          loadedScenes++
          loadNextScene()
        },
        onError
      )
    }

    loadNextScene()
  }

  /**
   * 按优先级排序场景
   */
  private sortScenesByPriority(sceneNames: string[]): string[] {
    return sceneNames.sort((a, b) => {
      const priorityA = this.getScenePriority(a)
      const priorityB = this.getScenePriority(b)
      return priorityB - priorityA // 降序排列
    })
  }

  /**
   * 获取场景优先级
   */
  private getScenePriority(sceneName: string): number {
    // 定义场景优先级
    const scenePriorities: Record<string, number> = {
      'BootScene': 100,
      'MenuScene': 90,
      'BattleScene': 80,
      'TalentScene': 70,
      'SettingsScene': 60,
    }

    return scenePriorities[sceneName] || 0
  }

  /**
   * 智能预加载：根据当前场景预加载相邻场景
   */
  public smartPreloadAdjacentScenes(): void {
    if (!this.currentScene) {
      logger.warn('[AssetManager] No current scene set')
      return
    }

    logger.log(`[AssetManager] Smart preloading adjacent scenes for ${this.currentScene}`)

    // 定义场景邻接关系
    const sceneAdjacency: Record<string, string[]> = {
      'BootScene': ['MenuScene'],
      'MenuScene': ['BattleScene', 'TalentScene', 'SettingsScene'],
      'BattleScene': ['MenuScene'],
      'TalentScene': ['MenuScene'],
      'SettingsScene': ['MenuScene'],
    }

    const adjacentScenes = sceneAdjacency[this.currentScene] || []
    if (adjacentScenes.length === 0) {
      logger.log('[AssetManager] No adjacent scenes to preload')
      return
    }

    // 预加载相邻场景
    this.preloadScenes(
      adjacentScenes,
      undefined,
      () => {
        logger.log('[AssetManager] Adjacent scenes preloaded successfully')
      },
      undefined
    )
  }

  /**
   * 检查缓存使用率并触发预加载
   */
  public checkCacheUsageAndPreload(): void {
    const cacheUsageRatio = this.cacheSize / this.cacheConfig.maxCacheSize
    logger.log(`[AssetManager] Cache usage: ${(cacheUsageRatio * 100).toFixed(1)}% (${this.cacheSize}/${this.cacheConfig.maxCacheSize})`)

    if (cacheUsageRatio > this.cacheConfig.preloadThreshold) {
      logger.log('[AssetManager] Cache usage threshold reached, triggering smart preload')
      this.smartPreloadAdjacentScenes()
    }
  }

  /**
   * 清理未使用的资源（增强版）
   */
  public cleanupUnusedAssets(): void {
    if (!this.scene) {
      logger.error('[AssetManager] Scene not initialized')
      return
    }

    logger.log('[AssetManager] Cleaning up unused assets...')

    let cleanedCount = 0
    const currentTime = Date.now()
    const unusedThreshold = 5 * 60 * 1000 // 5分钟未使用

    // 遍历所有缓存节点
    this.cacheMap.forEach((node, key) => {
      // 检查是否超过未使用阈值
      const timeSinceLastAccess = currentTime - node.lastAccessTime
      if (timeSinceLastAccess > unusedThreshold && node.sceneRef.size === 0) {
        this.releaseAsset(node.asset)
        this.removeFromCache(key)
        cleanedCount++
        logger.log(`[AssetManager] Cleaned up unused asset: ${key} (unused for ${Math.floor(timeSinceLastAccess / 1000)}s)`)
      }
    })

    logger.log(`[AssetManager] Cleanup completed. Cleaned ${cleanedCount} assets`)
  }

  /**
   * 获取缓存统计信息
   */
  public getCacheStats(): {
    cacheSize: number
    maxCacheSize: number
    usedMemory: number
    maxMemorySize: number
    cachedScenes: number
    loadedAssets: number
  } {
    return {
      cacheSize: this.cacheSize,
      maxCacheSize: this.cacheConfig.maxCacheSize,
      usedMemory: this.usedMemory,
      maxMemorySize: this.cacheConfig.maxMemorySize,
      cachedScenes: this.cachedScenes.size,
      loadedAssets: this.loadedAssets.size,
    }
  }

  /**
   * 打印缓存统计信息
   */
  public printCacheStats(): void {
    const stats = this.getCacheStats()
    logger.log('[AssetManager] Cache Statistics:')
    logger.log(`  - Cache Size: ${stats.cacheSize}/${stats.maxCacheSize} (${((stats.cacheSize / stats.maxCacheSize) * 100).toFixed(1)}%)`)
    logger.log(`  - Memory Usage: ${(stats.usedMemory / 1024 / 1024).toFixed(2)}MB/${(stats.maxMemorySize / 1024 / 1024).toFixed(2)}MB (${((stats.usedMemory / stats.maxMemorySize) * 100).toFixed(1)}%)`)
    logger.log(`  - Cached Scenes: ${stats.cachedScenes}`)
    logger.log(`  - Loaded Assets: ${stats.loadedAssets}`)
  }

  /**
   * 打印最常访问的资源
   */
  public printMostAccessedAssets(limit: number = 10): void {
    const sortedAssets = Array.from(this.cacheMap.values())
      .sort((a, b) => b.accessCount - a.accessCount)
      .slice(0, limit)

    logger.log(`[AssetManager] Top ${limit} Most Accessed Assets:`)
    sortedAssets.forEach((node, index) => {
      logger.log(`  ${index + 1}. ${node.key} - Accessed ${node.accessCount} times, Last: ${new Date(node.lastAccessTime).toLocaleTimeString()}`)
    })
  }
}

// 导出单例实例
export const assetManager = AssetManager.getInstance()

// 默认导出AssetManager类
export default AssetManager

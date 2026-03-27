/**
 * 资源类型枚举
 * 定义游戏中所有资源的类型
 */
export enum AssetType {
  /** 图片资源 */
  IMAGE = 'IMAGE',
  /** 音频资源 */
  AUDIO = 'AUDIO',
  /** 字体资源 */
  FONT = 'FONT',
  /** 图集资源 */
  ATLAS = 'ATLAS',
  /** 骨骼动画资源 */
  SPINE = 'SPINE',
  /** 精灵表资源 */
  SPRITESHEET = 'SPRITESHEET',
}

/**
 * 资源项接口
 * 定义单个资源的配置信息
 */
export interface AssetItem {
  /** 资源唯一标识 */
  key: string
  /** 资源路径 */
  path: string
  /** 资源类型 */
  type: AssetType
  /** 是否首屏资源（优先加载） */
  isPriority?: boolean
  /** 场景优先级（用于预加载） */
  scenePriority?: number
  /** 资源大小（字节，用于内存管理） */
  size?: number
  /** 额外配置（如精灵表的帧宽高等） */
  config?: {
    frameWidth?: number
    frameHeight?: number
    startFrame?: number
    endFrame?: number
    margin?: number
    spacing?: number
  }
}

/**
 * 场景资源组接口
 * 定义一个场景所需的所有资源
 */
export interface SceneAssets {
  /** 场景名称 */
  scene: string
  /** 资源列表 */
  assets: AssetItem[]
}

/**
 * 资源清单配置接口
 * 定义整个游戏的资源配置
 */
export interface AssetsConfig {
  /** 首屏资源（启动时优先加载） */
  priorityAssets: AssetItem[]
  /** 各场景资源组 */
  scenes: SceneAssets[]
}

/**
 * 资源加载进度回调
 */
export type LoadProgressCallback = (progress: number) => void

/**
 * 资源加载完成回调
 */
export type LoadCompleteCallback = () => void

/**
 * 资源加载错误回调
 */
export type LoadErrorCallback = (file: Phaser.Loader.File) => void

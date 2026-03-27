/**
 * 事件监听器类型
 * @template T - 事件数据类型
 */
export type EventListener<T = any> = (data: T) => void

/**
 * 事件监听器包装器
 * 用于区分普通监听器和一次性监听器
 */
interface ListenerWrapper<T = any> {
  callback: EventListener<T>
  once: boolean
}

/**
 * 事件管理器（单例模式）
 * 负责管理游戏中所有事件的监听和触发
 */
import { logger } from '@utils/Logger'

export class EventManager {
  private static instance: EventManager
  private listeners: Map<string, ListenerWrapper[]> = new Map()
  private debugMode: boolean = false

  private constructor() {
    // 私有构造函数，确保单例
  }

  /**
   * 获取EventManager单例实例
   */
  public static getInstance(): EventManager {
    if (!EventManager.instance) {
      EventManager.instance = new EventManager()
    }
    return EventManager.instance
  }

  /**
   * 设置调试模式
   * @param enabled - 是否启用调试模式
   */
  public setDebugMode(enabled: boolean): void {
    this.debugMode = enabled
    if (enabled) {
      logger.log('[EventManager] Debug mode enabled')
    }
  }

  /**
   * 监听事件
   * @param event - 事件类型
   * @param callback - 回调函数
   * @returns 取消监听的函数
   */
  public on<T = any>(event: string, callback: EventListener<T>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, [])
    }

    const wrapper: ListenerWrapper<T> = {
      callback,
      once: false,
    }

    this.listeners.get(event)!.push(wrapper)

    if (this.debugMode) {
      logger.log(`[EventManager] Listener added for event: ${event}`)
    }

    // 返回取消监听的函数
    return () => this.off(event, callback)
  }

  /**
   * 监听一次性事件
   * 事件触发后会自动移除监听器
   * @param event - 事件类型
   * @param callback - 回调函数
   * @returns 取消监听的函数
   */
  public once<T = any>(event: string, callback: EventListener<T>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, [])
    }

    const wrapper: ListenerWrapper<T> = {
      callback,
      once: true,
    }

    this.listeners.get(event)!.push(wrapper)

    if (this.debugMode) {
      logger.log(`[EventManager] Once listener added for event: ${event}`)
    }

    // 返回取消监听的函数
    return () => this.off(event, callback)
  }

  /**
   * 移除事件监听器
   * @param event - 事件类型
   * @param callback - 要移除的回调函数
   */
  public off<T = any>(event: string, callback: EventListener<T>): void {
    const eventListeners = this.listeners.get(event)
    if (!eventListeners) {
      return
    }

    const index = eventListeners.findIndex(wrapper => wrapper.callback === callback)
    if (index > -1) {
      eventListeners.splice(index, 1)

      if (this.debugMode) {
        logger.log(`[EventManager] Listener removed for event: ${event}`)
      }

      // 如果没有监听器了，删除该事件的键
      if (eventListeners.length === 0) {
        this.listeners.delete(event)
      }
    }
  }

  /**
   * 触发事件
   * @param event - 事件类型
   * @param data - 事件数据
   */
  public emit<T = any>(event: string, data?: T): void {
    const eventListeners = this.listeners.get(event)
    if (!eventListeners || eventListeners.length === 0) {
      if (this.debugMode) {
        logger.log(`[EventManager] Event emitted but no listeners: ${event}`)
      }
      return
    }

    if (this.debugMode) {
      logger.log(`[EventManager] Event emitted: ${event}`, data)
    }

    // 从后往前遍历，收集待移除的监听器（避免在遍历中直接修改）
    const toRemove: ListenerWrapper[] = []

    for (let i = eventListeners.length - 1; i >= 0; i--) {
      const wrapper = eventListeners[i]

      try {
        wrapper.callback(data!)
      } catch (error) {
        logger.error(`[EventManager] Error in event handler for ${event}:`, error)
      }

      // 如果是一次性监听器，标记待移除
      if (wrapper.once) {
        toRemove.push(wrapper)

        if (this.debugMode) {
          logger.log(`[EventManager] Once listener removed after trigger: ${event}`)
        }
      }
    }

    // 统一移除所有一次性监听器（避免遍历中修改数组）
    for (const wrapper of toRemove) {
      const index = eventListeners.indexOf(wrapper)
      if (index > -1) {
        eventListeners.splice(index, 1)
      }
    }

    // 如果没有监听器了，删除该事件的键
    if (eventListeners.length === 0) {
      this.listeners.delete(event)
    }
  }

  /**
   * 移除指定事件的所有监听器
   * @param event - 事件类型，如果不传则移除所有监听器
   */
  public removeAllListeners(event?: string): void {
    if (event) {
      this.listeners.delete(event)
      if (this.debugMode) {
        logger.log(`[EventManager] All listeners removed for event: ${event}`)
      }
    } else {
      this.listeners.clear()
      if (this.debugMode) {
        logger.log('[EventManager] All listeners removed')
      }
    }
  }

  /**
   * 获取指定事件的监听器数量
   * @param event - 事件类型
   * @returns 监听器数量
   */
  public listenerCount(event: string): number {
    const eventListeners = this.listeners.get(event)
    return eventListeners ? eventListeners.length : 0
  }

  /**
   * 获取所有事件名称
   * @returns 事件名称数组
   */
  public eventNames(): string[] {
    return Array.from(this.listeners.keys())
  }

  /**
   * 检查是否有指定事件的监听器
   * @param event - 事件类型
   * @returns 是否有监听器
   */
  public hasListeners(event: string): boolean {
    const eventListeners = this.listeners.get(event)
    return eventListeners ? eventListeners.length > 0 : false
  }

  /**
   * 清理所有事件监听器
   * 通常在游戏关闭或场景切换时调用
   */
  public cleanup(): void {
    this.listeners.clear()
    if (this.debugMode) {
      logger.log('[EventManager] Cleanup completed')
    }
  }
}

// 导出单例实例
export const eventManager = EventManager.getInstance()

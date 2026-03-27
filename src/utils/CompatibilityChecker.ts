export class CompatibilityChecker {
  private static instance: CompatibilityChecker
  private browserInfo: {
    name: string
    version: string
    isMobile: boolean
    isWeChat: boolean
    os: string
  }

  private constructor() {
    this.browserInfo = this.detectBrowser()
  }

  public static getInstance(): CompatibilityChecker {
    if (!CompatibilityChecker.instance) {
      CompatibilityChecker.instance = new CompatibilityChecker()
    }
    return CompatibilityChecker.instance
  }

  private detectBrowser(): {
    name: string
    version: string
    isMobile: boolean
    isWeChat: boolean
    os: string
  } {
    const ua = navigator.userAgent
    let name = 'Unknown'
    let version = 'Unknown'
    let os = 'Unknown'

    if (ua.includes('Chrome')) {
      name = 'Chrome'
      const match = ua.match(/Chrome\/(\d+\.\d+\.\d+\.\d+)/)
      if (match) {
        version = match[1]
      }
    } else if (ua.includes('Safari') && !ua.includes('Chrome')) {
      name = 'Safari'
      const match = ua.match(/Version\/(\d+\.\d+)/)
      if (match) {
        version = match[1]
      }
    } else if (ua.includes('Firefox')) {
      name = 'Firefox'
      const match = ua.match(/Firefox\/(\d+\.\d+)/)
      if (match) {
        version = match[1]
      }
    } else if (ua.includes('Edge')) {
      name = 'Edge'
      const match = ua.match(/Edge\/(\d+\.\d+\.\d+\.\d+)/)
      if (match) {
        version = match[1]
      }
    }

    if (ua.includes('Windows')) {
      os = 'Windows'
    } else if (ua.includes('Mac')) {
      os = 'MacOS'
    } else if (ua.includes('Android')) {
      os = 'Android'
    } else if (ua.includes('iOS') || ua.includes('iPhone') || ua.includes('iPad')) {
      os = 'iOS'
    }

    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)
    const isWeChat = /MicroMessenger/i.test(ua)

    return {
      name,
      version,
      isMobile,
      isWeChat,
      os,
    }
  }

  public getBrowserInfo(): {
    name: string
    version: string
    isMobile: boolean
    isWeChat: boolean
    os: string
  } {
    return { ...this.browserInfo }
  }

  public isSupported(): boolean {
    const { name, version } = this.browserInfo

    if (name === 'Chrome') {
      const majorVersion = parseInt(version.split('.')[0], 10)
      return majorVersion >= 70
    }

    if (name === 'Safari') {
      const majorVersion = parseInt(version.split('.')[0], 10)
      return majorVersion >= 12
    }

    if (name === 'Firefox') {
      const majorVersion = parseInt(version.split('.')[0], 10)
      return majorVersion >= 65
    }

    if (name === 'Edge') {
      const majorVersion = parseInt(version.split('.')[0], 10)
      return majorVersion >= 79
    }

    return false
  }

  public supportsWebGL(): boolean {
    try {
      const canvas = document.createElement('canvas')
      return (
        !!(
          window.WebGLRenderingContext &&
          (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
        )
      )
    } catch (e) {
      return false
    }
  }

  public supportsWebAudio(): boolean {
    return !!(window.AudioContext || window.webkitAudioContext)
  }

  public supportsLocalStorage(): boolean {
    try {
      const test = '__test__'
      localStorage.setItem(test, test)
      localStorage.removeItem(test)
      return true
    } catch (e) {
      return false
    }
  }

  public supportsSessionStorage(): boolean {
    try {
      const test = '__test__'
      sessionStorage.setItem(test, test)
      sessionStorage.removeItem(test)
      return true
    } catch (e) {
      return false
    }
  }

  public supportsIndexedDB(): boolean {
    return !!window.indexedDB
  }

  public supportsWebWorkers(): boolean {
    return !!window.Worker
  }

  public supportsWebSockets(): boolean {
    return !!window.WebSocket
  }

  public supportsTouch(): boolean {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0
  }

  public supportsVibration(): boolean {
    return 'vibrate' in navigator
  }

  public getScreenInfo(): {
    width: number
    height: number
    pixelRatio: number
    orientation: string
  } {
    return {
      width: window.screen.width,
      height: window.screen.height,
      pixelRatio: window.devicePixelRatio || 1,
      orientation: screen.orientation?.type || 'unknown',
    }
  }

  public isPortrait(): boolean {
    return window.innerHeight > window.innerWidth
  }

  public isLandscape(): boolean {
    return window.innerWidth > window.innerHeight
  }

  public getViewportInfo(): {
    width: number
    height: number
    scrollX: number
    scrollY: number
  } {
    return {
      width: window.innerWidth,
      height: window.innerHeight,
      scrollX: window.scrollX || window.pageXOffset,
      scrollY: window.scrollY || window.pageYOffset,
    }
  }

  public isLowEndDevice(): boolean {
    const { isMobile, os } = this.browserInfo

    if (!isMobile) {
      return false
    }

    const memory = (navigator as any).deviceMemory
    if (memory && memory <= 2) {
      return true
    }

    const cores = navigator.hardwareConcurrency || 2
    if (cores <= 2) {
      return true
    }

    return false
  }

  public getRecommendedSettings(): {
    quality: 'low' | 'medium' | 'high'
    particleEffects: boolean
    soundEffects: boolean
    music: boolean
    vibration: boolean
  } {
    const isLowEnd = this.isLowEndDevice()
    const { isMobile, isWeChat } = this.browserInfo

    if (isLowEnd || isWeChat) {
      return {
        quality: 'low',
        particleEffects: false,
        soundEffects: true,
        music: false,
        vibration: !isWeChat,
      }
    }

    if (isMobile) {
      return {
        quality: 'medium',
        particleEffects: true,
        soundEffects: true,
        music: true,
        vibration: true,
      }
    }

    return {
      quality: 'high',
      particleEffects: true,
      soundEffects: true,
      music: true,
      vibration: false,
    }
  }

  public checkCompatibility(): {
    isSupported: boolean
    issues: string[]
    warnings: string[]
  } {
    const issues: string[] = []
    const warnings: string[] = []

    if (!this.isSupported()) {
      issues.push(`Browser ${this.browserInfo.name} ${this.browserInfo.version} is not supported`)
    }

    if (!this.supportsWebGL()) {
      issues.push('WebGL is not supported')
    }

    if (!this.supportsWebAudio()) {
      warnings.push('Web Audio API is not supported, audio may not work')
    }

    if (!this.supportsLocalStorage()) {
      issues.push('LocalStorage is not supported, game data cannot be saved')
    }

    if (!this.supportsTouch() && this.browserInfo.isMobile) {
      warnings.push('Touch events are not supported on mobile device')
    }

    if (this.isLowEndDevice()) {
      warnings.push('Low-end device detected, performance may be affected')
    }

    return {
      isSupported: issues.length === 0,
      issues,
      warnings,
    }
  }

  public logCompatibilityInfo(): void {
    console.log('[CompatibilityChecker] Browser Info:', this.browserInfo)
    console.log('[CompatibilityChecker] Screen Info:', this.getScreenInfo())
    console.log('[CompatibilityChecker] Viewport Info:', this.getViewportInfo())
    console.log('[CompatibilityChecker] Features:', {
      webgl: this.supportsWebGL(),
      webAudio: this.supportsWebAudio(),
      localStorage: this.supportsLocalStorage(),
      indexedDB: this.supportsIndexedDB(),
      webWorkers: this.supportsWebWorkers(),
      webSockets: this.supportsWebSockets(),
      touch: this.supportsTouch(),
      vibration: this.supportsVibration(),
    })
    console.log('[CompatibilityChecker] Compatibility Check:', this.checkCompatibility())
  }
}

export const compatibilityChecker = CompatibilityChecker.getInstance()

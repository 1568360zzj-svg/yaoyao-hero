import AssetManager from '../managers/AssetManager'
import { logger } from '@utils/Logger'

export interface AssetConfig {
  key: string
  url: string
  type: 'image' | 'audio' | 'json' | 'atlas' | 'spritesheet'
  preload?: boolean
}

export const ASSET_CONFIGS: AssetConfig[] = [
  {
    key: 'bg_menu',
    url: 'assets/images/backgrounds/menu_bg.png',
    type: 'image',
    preload: true,
  },
  {
    key: 'bg_battle',
    url: 'assets/images/backgrounds/battle_bg.png',
    type: 'image',
    preload: true,
  },
  {
    key: 'bg_talent',
    url: 'assets/images/backgrounds/talent_bg.png',
    type: 'image',
    preload: false,
  },
  {
    key: 'bg_settings',
    url: 'assets/images/backgrounds/settings_bg.png',
    type: 'image',
    preload: false,
  },
  {
    key: 'dice_default',
    url: 'assets/images/dice/default.png',
    type: 'image',
    preload: true,
  },
  {
    key: 'dice_gold',
    url: 'assets/images/dice/gold.png',
    type: 'image',
    preload: false,
  },
  {
    key: 'dice_silver',
    url: 'assets/images/dice/silver.png',
    type: 'image',
    preload: false,
  },
  {
    key: 'dice_crystal',
    url: 'assets/images/dice/crystal.png',
    type: 'image',
    preload: false,
  },
  {
    key: 'dice_dragon',
    url: 'assets/images/dice/dragon.png',
    type: 'image',
    preload: false,
  },
  {
    key: 'dice_fire',
    url: 'assets/images/dice/fire.png',
    type: 'image',
    preload: false,
  },
  {
    key: 'dice_ice',
    url: 'assets/images/dice/ice.png',
    type: 'image',
    preload: false,
  },
  {
    key: 'dice_thunder',
    url: 'assets/images/dice/thunder.png',
    type: 'image',
    preload: false,
  },
  {
    key: 'dice_nature',
    url: 'assets/images/dice/nature.png',
    type: 'image',
    preload: false,
  },
  {
    key: 'dice_shadow',
    url: 'assets/images/dice/shadow.png',
    type: 'image',
    preload: false,
  },
  {
    key: 'enemy_slime',
    url: 'assets/images/enemies/slime.png',
    type: 'image',
    preload: true,
  },
  {
    key: 'enemy_goblin',
    url: 'assets/images/enemies/goblin.png',
    type: 'image',
    preload: true,
  },
  {
    key: 'enemy_orc',
    url: 'assets/images/enemies/orc.png',
    type: 'image',
    preload: false,
  },
  {
    key: 'enemy_skeleton',
    url: 'assets/images/enemies/skeleton.png',
    type: 'image',
    preload: false,
  },
  {
    key: 'enemy_dragon',
    url: 'assets/images/enemies/dragon.png',
    type: 'image',
    preload: false,
  },
  {
    key: 'enemy_boss',
    url: 'assets/images/enemies/boss.png',
    type: 'image',
    preload: false,
  },
  {
    key: 'icon_gold',
    url: 'assets/images/icons/gold.png',
    type: 'image',
    preload: true,
  },
  {
    key: 'icon_gems',
    url: 'assets/images/icons/gems.png',
    type: 'image',
    preload: true,
  },
  {
    key: 'icon_hp',
    url: 'assets/images/icons/hp.png',
    type: 'image',
    preload: true,
  },
  {
    key: 'icon_shield',
    url: 'assets/images/icons/shield.png',
    type: 'image',
    preload: true,
  },
  {
    key: 'icon_attack',
    url: 'assets/images/icons/attack.png',
    type: 'image',
    preload: true,
  },
  {
    key: 'icon_defend',
    url: 'assets/images/icons/defend.png',
    type: 'image',
    preload: true,
  },
  {
    key: 'icon_talent',
    url: 'assets/images/icons/talent.png',
    type: 'image',
    preload: false,
  },
  {
    key: 'icon_settings',
    url: 'assets/images/icons/settings.png',
    type: 'image',
    preload: false,
  },
  {
    key: 'icon_help',
    url: 'assets/images/icons/help.png',
    type: 'image',
    preload: false,
  },
  {
    key: 'ui_panel',
    url: 'assets/images/ui/panel.png',
    type: 'image',
    preload: true,
  },
  {
    key: 'ui_button',
    url: 'assets/images/ui/button.png',
    type: 'image',
    preload: true,
  },
  {
    key: 'ui_button_hover',
    url: 'assets/images/ui/button_hover.png',
    type: 'image',
    preload: true,
  },
  {
    key: 'ui_progress_bar',
    url: 'assets/images/ui/progress_bar.png',
    type: 'image',
    preload: true,
  },
  {
    key: 'ui_lock',
    url: 'assets/images/ui/lock.png',
    type: 'image',
    preload: true,
  },
  {
    key: 'ui_star',
    url: 'assets/images/ui/star.png',
    type: 'image',
    preload: true,
  },
]

export const AUDIO_ASSETS: AssetConfig[] = [
  {
    key: 'bgm_menu',
    url: 'assets/audio/bgm/menu_bgm.mp3',
    type: 'audio',
    preload: true,
  },
  {
    key: 'bgm_battle',
    url: 'assets/audio/bgm/battle_bgm.mp3',
    type: 'audio',
    preload: true,
  },
  {
    key: 'bgm_talent',
    url: 'assets/audio/bgm/talent_bgm.mp3',
    type: 'audio',
    preload: false,
  },
  {
    key: 'bgm_victory',
    url: 'assets/audio/bgm/victory_bgm.mp3',
    type: 'audio',
    preload: false,
  },
  {
    key: 'bgm_defeat',
    url: 'assets/audio/bgm/defeat_bgm.mp3',
    type: 'audio',
    preload: false,
  },
  {
    key: 'sfx_dice_roll',
    url: 'assets/audio/sfx/dice_roll.mp3',
    type: 'audio',
    preload: true,
  },
  {
    key: 'sfx_dice_stop',
    url: 'assets/audio/sfx/dice_stop.mp3',
    type: 'audio',
    preload: true,
  },
  {
    key: 'sfx_attack',
    url: 'assets/audio/sfx/attack.mp3',
    type: 'audio',
    preload: true,
  },
  {
    key: 'sfx_critical',
    url: 'assets/audio/sfx/critical.mp3',
    type: 'audio',
    preload: true,
  },
  {
    key: 'sfx_hit',
    url: 'assets/audio/sfx/hit.mp3',
    type: 'audio',
    preload: true,
  },
  {
    key: 'sfx_heal',
    url: 'assets/audio/sfx/heal.mp3',
    type: 'audio',
    preload: true,
  },
  {
    key: 'sfx_shield',
    url: 'assets/audio/sfx/shield.mp3',
    type: 'audio',
    preload: true,
  },
  {
    key: 'sfx_enemy_death',
    url: 'assets/audio/sfx/enemy_death.mp3',
    type: 'audio',
    preload: true,
  },
  {
    key: 'sfx_button_click',
    url: 'assets/audio/sfx/button_click.mp3',
    type: 'audio',
    preload: true,
  },
  {
    key: 'sfx_level_up',
    url: 'assets/audio/sfx/level_up.mp3',
    type: 'audio',
    preload: true,
  },
  {
    key: 'sfx_unlock',
    url: 'assets/audio/sfx/unlock.mp3',
    type: 'audio',
    preload: true,
  },
]

export class AssetLoader {
  private static instance: AssetLoader
  private scene: Phaser.Scene | null = null
  private loadedAssets: Set<string> = new Set()

  private constructor() {}

  public static getInstance(): AssetLoader {
    if (!AssetLoader.instance) {
      AssetLoader.instance = new AssetLoader()
    }
    return AssetLoader.instance
  }

  public setScene(scene: Phaser.Scene): void {
    this.scene = scene
  }

  public async preloadAssets(configs: AssetConfig[]): Promise<void> {
    if (!this.scene) {
      console.error('[AssetLoader] Scene not set')
      return
    }

    const promises: Promise<void>[] = []

    for (const config of configs) {
      if (this.loadedAssets.has(config.key)) {
        continue
      }

      promises.push(this.loadAsset(config))
    }

    await Promise.all(promises)
    logger.log(`[AssetLoader] Loaded ${configs.length} assets`)
  }

  private async loadAsset(config: AssetConfig): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.scene) {
        reject(new Error('Scene not set'))
        return
      }

      this.scene.load.once(`filecomplete-${config.key}`, () => {
        this.loadedAssets.add(config.key)
        logger.log(`[AssetLoader] Loaded: ${config.key}`)
        resolve()
      })

      this.scene.load.once(`loaderror-${config.key}`, () => {
        console.error(`[AssetLoader] Failed to load: ${config.key}`)
        resolve()
      })

      switch (config.type) {
        case 'image':
          this.scene.load.image(config.key, config.url)
          break
        case 'audio':
          this.scene.load.audio(config.key, config.url)
          break
        case 'json':
          this.scene.load.json(config.key, config.url)
          break
        case 'atlas':
          this.scene.load.atlas(config.key, config.url, config.url.replace('.png', '.json'))
          break
        case 'spritesheet':
          this.scene.load.spritesheet(config.key, config.url, {
            frameWidth: 64,
            frameHeight: 64,
          })
          break
      }

      this.scene.load.start()
    })
  }

  public loadAssetSync(config: AssetConfig): void {
    if (!this.scene) {
      console.error('[AssetLoader] Scene not set')
      return
    }

    if (this.loadedAssets.has(config.key)) {
      return
    }

    switch (config.type) {
      case 'image':
        this.scene.load.image(config.key, config.url)
        break
      case 'audio':
        this.scene.load.audio(config.key, config.url)
        break
      case 'json':
        this.scene.load.json(config.key, config.url)
        break
      case 'atlas':
        this.scene.load.atlas(config.key, config.url, config.url.replace('.png', '.json'))
        break
      case 'spritesheet':
        this.scene.load.spritesheet(config.key, config.url, {
          frameWidth: 64,
          frameHeight: 64,
        })
        break
    }

    this.loadedAssets.add(config.key)
  }

  public unloadAsset(key: string): void {
    if (!this.scene) {
      console.error('[AssetLoader] Scene not set')
      return
    }

    if (this.loadedAssets.has(key)) {
      this.scene.textures.remove(key)
      this.scene.cache.audio.remove(key)
      this.loadedAssets.delete(key)
      logger.log(`[AssetLoader] Unloaded: ${key}`)
    }
  }

  public unloadAllAssets(): void {
    if (!this.scene) {
      console.error('[AssetLoader] Scene not set')
      return
    }

    this.loadedAssets.forEach((key) => {
      this.scene!.textures.remove(key)
      this.scene!.cache.audio.remove(key)
    })

    this.loadedAssets.clear()
    logger.log('[AssetLoader] Unloaded all assets')
  }

  public isAssetLoaded(key: string): boolean {
    return this.loadedAssets.has(key)
  }

  public getLoadedAssets(): string[] {
    return Array.from(this.loadedAssets)
  }

  public getMemoryUsage(): number {
    return this.loadedAssets.size
  }
}

export const assetLoader = AssetLoader.getInstance()

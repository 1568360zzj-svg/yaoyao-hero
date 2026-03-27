import { DiceSkin } from '../config/diceSkin.config'
import { dataManager } from '../utils/DataManager'
import { logger } from '@utils/Logger'

export interface PlayerSkinData {
  unlockedSkins: string[]
  equippedSkin: string
}

export class DiceSkinManager {
  private static instance: DiceSkinManager
  private playerSkinData: PlayerSkinData

  private constructor() {
    this.playerSkinData = this.loadSkinData()
  }

  public static getInstance(): DiceSkinManager {
    if (!DiceSkinManager.instance) {
      DiceSkinManager.instance = new DiceSkinManager()
    }
    return DiceSkinManager.instance
  }

  private loadSkinData(): PlayerSkinData {
    const savedData = localStorage.getItem('yaoyaoHero_diceSkins')
    if (savedData) {
      try {
        return JSON.parse(savedData)
      } catch (error) {
        logger.error('[DiceSkinManager] Failed to load skin data:', error)
      }
    }

    return {
      unlockedSkins: ['default'],
      equippedSkin: 'default',
    }
  }

  private saveSkinData(): void {
    localStorage.setItem('yaoyaoHero_diceSkins', JSON.stringify(this.playerSkinData))
  }

  public getUnlockedSkins(): string[] {
    return [...this.playerSkinData.unlockedSkins]
  }

  public getEquippedSkin(): string {
    return this.playerSkinData.equippedSkin
  }

  public equipSkin(skinId: string): boolean {
    if (!this.isSkinUnlocked(skinId)) {
      logger.warn(`[DiceSkinManager] Skin not unlocked: ${skinId}`)
      return false
    }

    this.playerSkinData.equippedSkin = skinId
    this.saveSkinData()
    logger.log(`[DiceSkinManager] Equipped skin: ${skinId}`)
    return true
  }

  public unlockSkin(skinId: string): boolean {
    if (this.isSkinUnlocked(skinId)) {
      logger.warn(`[DiceSkinManager] Skin already unlocked: ${skinId}`)
      return false
    }

    this.playerSkinData.unlockedSkins.push(skinId)
    this.saveSkinData()
    logger.log(`[DiceSkinManager] Unlocked skin: ${skinId}`)
    return true
  }

  public isSkinUnlocked(skinId: string): boolean {
    return this.playerSkinData.unlockedSkins.includes(skinId)
  }

  public purchaseSkin(skinId: string): { success: boolean; message: string } {
    const skin = this.getSkinById(skinId)
    if (!skin) {
      return { success: false, message: '皮肤不存在' }
    }

    if (this.isSkinUnlocked(skinId)) {
      return { success: false, message: '皮肤已解锁' }
    }

    const playerData = dataManager.getPlayerData()

    if (skin.priceType === 'gems') {
      if (playerData.gems < skin.price) {
        return { success: false, message: '宝石不足' }
      }
      dataManager.addGems(-skin.price)
    } else {
      if (playerData.gold < skin.price) {
        return { success: false, message: '金币不足' }
      }
      dataManager.addGold(-skin.price)
    }

    this.unlockSkin(skinId)
    return { success: true, message: '购买成功' }
  }

  public getSkinById(skinId: string): DiceSkin | undefined {
    const { DICE_SKINS } = require('../config/diceSkin.config')
    return DICE_SKINS.find((skin: DiceSkin) => skin.id === skinId)
  }

  public getAllSkins(): DiceSkin[] {
    const { DICE_SKINS } = require('../config/diceSkin.config')
    return [...DICE_SKINS]
  }

  public getSkinsByRarity(rarity: 'common' | 'rare' | 'epic' | 'legendary'): DiceSkin[] {
    return this.getAllSkins().filter((skin) => skin.rarity === rarity)
  }

  public getAvailableSkins(): DiceSkin[] {
    return this.getAllSkins().filter((skin) => !this.isSkinUnlocked(skin.id))
  }

  public getSkinTexture(skinId?: string): string {
    const skin = this.getSkinById(skinId || this.playerSkinData.equippedSkin)
    return skin?.texture || 'assets/images/dice/default.png'
  }

  public resetToDefault(): void {
    this.playerSkinData = {
      unlockedSkins: ['default'],
      equippedSkin: 'default',
    }
    this.saveSkinData()
    console.log('[DiceSkinManager] Reset to default skin')
  }
}

export const diceSkinManager = DiceSkinManager.getInstance()

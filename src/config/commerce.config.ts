import { AdConfig } from '../managers/AdManager'

export const AD_PLACEMENTS: Record<string, AdConfig> = {
  BATTLE_REVIVE: {
    placementId: 'battle_revive',
    adType: 'rewarded',
    rewardType: 'revive',
    rewardAmount: 1,
  },
  BATTLE_REROLL: {
    placementId: 'battle_reroll',
    adType: 'rewarded',
    rewardType: 'reroll',
    rewardAmount: 1,
  },
  MENU_DAILY_GEMS: {
    placementId: 'menu_daily_gems',
    adType: 'rewarded',
    rewardType: 'gems',
    rewardAmount: 20,
  },
  MENU_DAILY_GOLD: {
    placementId: 'menu_daily_gold',
    adType: 'rewarded',
    rewardType: 'gold',
    rewardAmount: 500,
  },
  LEVEL_COMPLETE: {
    placementId: 'level_complete',
    adType: 'interstitial',
    rewardType: 'gold',
    rewardAmount: 0,
  },
}

export const AD_LIMITS = {
  BATTLE_REVIVE: { maxPerDay: 3, cooldown: 300000 },
  BATTLE_REROLL: { maxPerDay: 5, cooldown: 60000 },
  MENU_DAILY_GEMS: { maxPerDay: 5, cooldown: 3600000 },
  MENU_DAILY_GOLD: { maxPerDay: 5, cooldown: 3600000 },
  LEVEL_COMPLETE: { maxPerDay: 10, cooldown: 120000 },
}

export const IAP_PRODUCTS = {
  GEMS_100: {
    productId: 'gems_100',
    gems: 100,
    bonus: 0,
    tag: 'small',
  },
  GEMS_500: {
    productId: 'gems_500',
    gems: 500,
    bonus: 50,
    tag: 'medium',
  },
  GEMS_1000: {
    productId: 'gems_1000',
    gems: 1000,
    bonus: 150,
    tag: 'large',
  },
  GEMS_5000: {
    productId: 'gems_5000',
    gems: 5000,
    bonus: 1000,
    tag: 'mega',
  },
  MONTHLY_CARD: {
    productId: 'monthly_card',
    gems: 100,
    bonus: 0,
    tag: 'monthly',
    duration: 30,
  },
}

export const MONTHLY_CARD_CONFIG = {
  dailyGems: 100,
  duration: 30,
  autoRenew: true,
}

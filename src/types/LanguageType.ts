export type Language = 'zh_CN' | 'en_US' | 'ja_JP'

export interface LanguageData {
  ui: {
    menu: {
      title: string
      chapter: string
      level: string
      start: string
      locked: string
      completed: string
      elite: string
      boss: string
      talent: string
      settings: string
      help: string
    }
    battle: {
      roll: string
      reroll: string
      attack: string
      defend: string
      hp: string
      shield: string
      enemy: string
      victory: string
      defeat: string
      continue: string
      retry: string
      revive: string
    }
    talent: {
      title: string
      points: string
      fate: string
      battle: string
      material: string
      unlock: string
      upgrade: string
      maxLevel: string
    }
    settings: {
      title: string
      language: string
      sound: string
      music: string
      vibration: string
      about: string
      version: string
    }
    common: {
      confirm: string
      cancel: string
      close: string
      ok: string
      yes: string
      no: string
      back: string
      next: string
      skip: string
    }
    resources: {
      gold: string
      gems: string
      exp: string
      level: string
    }
    tutorial: {
      welcome: string
      tapToContinue: string
      skip: string
      completed: string
    }
  }
  game: {
    dice: {
      pair: string
      triple: string
      straight: string
      bomb: string
      fullHouse: string
    }
    materials: {
      iron: string
      steel: string
      copper: string
      silver: string
      gold: string
      dark: string
    }
    enchants: {
      fire: string
      ice: string
      lightning: string
      poison: string
    }
  }
  commerce: {
    shop: string
    purchase: string
    purchased: string
    notEnough: string
    confirmPurchase: string
    monthlyCard: string
    dailyReward: string
    claim: string
    claimed: string
    ads: {
      watch: string
      reward: string
      cooldown: string
      limit: string
    }
  }
  errors: {
    loadFailed: string
    saveFailed: string
    networkError: string
    purchaseFailed: string
  }
}

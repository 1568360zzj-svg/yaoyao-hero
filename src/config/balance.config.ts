export const GAME_BALANCE = {
  player: {
    baseHp: 100,
    baseShield: 0,
    baseDef: 0,
    baseCritRate: 0.05,
    baseCritMultiplier: 1.5,
    maxDiceCount: 5,
    maxRerollCount: 3,
    hpPerLevel: 10,
    defPerLevel: 1,
    critRatePerLevel: 0.005,
  },

  enemy: {
    slime: {
      hp: 50,
      attack: 8,
      defense: 2,
      critRate: 0.02,
      exp: 10,
      gold: 20,
      gems: 1,
    },
    goblin: {
      hp: 80,
      attack: 12,
      defense: 3,
      critRate: 0.03,
      exp: 20,
      gold: 35,
      gems: 2,
    },
    orc: {
      hp: 120,
      attack: 18,
      defense: 5,
      critRate: 0.04,
      exp: 35,
      gold: 50,
      gems: 3,
    },
    skeleton: {
      hp: 150,
      attack: 22,
      defense: 4,
      critRate: 0.05,
      exp: 50,
      gold: 70,
      gems: 4,
    },
    dragon: {
      hp: 200,
      attack: 30,
      defense: 8,
      critRate: 0.06,
      exp: 80,
      gold: 100,
      gems: 5,
    },
    boss: {
      hp: 500,
      attack: 45,
      defense: 12,
      critRate: 0.08,
      exp: 200,
      gold: 300,
      gems: 20,
    },
  },

  dice: {
    pair: {
      damageMultiplier: 1.0,
      description: '对子：2个相同点数',
    },
    triple: {
      damageMultiplier: 2.0,
      description: '三条：3个相同点数',
    },
    straight: {
      damageMultiplier: 1.5,
      description: '顺子：3个连续点数',
    },
    bomb: {
      damageMultiplier: 3.0,
      description: '炸弹：4个相同点数',
    },
    fullHouse: {
      damageMultiplier: 2.5,
      description: '葫芦：3个相同+2个相同',
    },
  },

  materials: {
    iron: {
      attackBonus: 0,
      defenseBonus: 0,
      specialEffect: 'none',
      description: '铁：基础材质',
    },
    steel: {
      attackBonus: 10,
      defenseBonus: 0,
      specialEffect: 'cleave',
      description: '钢：+10攻击，范围伤害',
    },
    copper: {
      attackBonus: 5,
      defenseBonus: 0,
      specialEffect: 'quake',
      description: '铜：+5攻击，地震效果',
    },
    silver: {
      attackBonus: 8,
      defenseBonus: 5,
      specialEffect: 'vampiric',
      description: '银：+8攻击+5防御，吸血效果',
    },
    gold: {
      attackBonus: 0,
      defenseBonus: 0,
      specialEffect: 'heal',
      description: '金：治疗效果',
    },
    dark: {
      attackBonus: 15,
      defenseBonus: 0,
      specialEffect: 'chain',
      description: '暗：+15攻击，连锁效果',
    },
  },

  enchants: {
    fire: {
      damageBonus: 5,
      effect: 'burn',
      duration: 3,
      description: '火焰：+5伤害，燃烧3回合',
    },
    ice: {
      damageBonus: 3,
      effect: 'slow',
      duration: 2,
      description: '冰霜：+3伤害，减速2回合',
    },
    lightning: {
      damageBonus: 8,
      effect: 'chain',
      duration: 1,
      description: '雷电：+8伤害，连锁1次',
    },
    poison: {
      damageBonus: 4,
      effect: 'poison',
      duration: 4,
      description: '毒素：+4伤害，中毒4回合',
    },
  },

  level: {
    baseExp: 50,
    expGrowth: 30,
    eliteExpMultiplier: 1.5,
    bossExpMultiplier: 3.0,
    baseGold: 20,
    goldGrowth: 15,
    eliteGoldMultiplier: 2.0,
    bossGoldMultiplier: 5.0,
  },

  chapter: {
    enemyHpMultiplier: 1.2,
    enemyAttackMultiplier: 1.15,
    eliteMultiplier: 1.5,
    bossMultiplier: 2.5,
  },

  talent: {
    fateLine: {
      critRateBonus: 0.02,
      critMultiplierBonus: 0.1,
      luckyBonus: 0.01,
    },
    battleLine: {
      attackBonus: 5,
      defenseBonus: 3,
      hpBonus: 10,
    },
    materialLine: {
      materialUnlock: true,
      effectBonus: 0.1,
    },
  },

  economy: {
    goldDropRate: 1.0,
    gemsDropRate: 0.05,
    eliteGoldBonus: 1.0,
    bossGemsBonus: 5,
    rerollCost: 50,
    reviveCost: 100,
  },
}

export const BALANCE_TEST_CONFIGS = {
  testLevel1: {
    playerLevel: 1,
    enemy: 'slime',
    expectedTurns: 3,
    expectedDamage: 30,
  },
  testLevel10: {
    playerLevel: 5,
    enemy: 'goblin',
    expectedTurns: 5,
    expectedDamage: 60,
  },
  testLevel25: {
    playerLevel: 10,
    enemy: 'orc',
    expectedTurns: 8,
    expectedDamage: 120,
  },
  testLevel50: {
    playerLevel: 20,
    enemy: 'boss',
    expectedTurns: 15,
    expectedDamage: 300,
  },
}

export function calculateDamage(
  baseDamage: number,
  diceMultiplier: number,
  playerAttack: number,
  enemyDefense: number,
  isCrit: boolean,
  critMultiplier: number,
): number {
  const damage = Math.max(1, (baseDamage + playerAttack) * diceMultiplier - enemyDefense)
  const finalDamage = isCrit ? damage * critMultiplier : damage
  return Math.floor(finalDamage)
}

export function calculateExp(level: number, isElite: boolean, isBoss: boolean): number {
  const balance = GAME_BALANCE.level
  const baseExp = balance.baseExp + (level - 1) * balance.expGrowth
  const multiplier = isBoss ? balance.bossExpMultiplier : isElite ? balance.eliteExpMultiplier : 1.0
  return Math.floor(baseExp * multiplier)
}

export function calculateGold(level: number, isElite: boolean, isBoss: boolean): number {
  const balance = GAME_BALANCE.level
  const baseGold = balance.baseGold + (level - 1) * balance.goldGrowth
  const multiplier = isBoss ? balance.bossGoldMultiplier : isElite ? balance.eliteGoldMultiplier : 1.0
  return Math.floor(baseGold * multiplier)
}

export function calculateEnemyStats(enemyType: string, chapter: number, level: number): {
  hp: number
  attack: number
  defense: number
  critRate: number
  exp: number
  gold: number
  gems: number
} {
  const baseStats = GAME_BALANCE.enemy[enemyType as keyof typeof GAME_BALANCE.enemy] || GAME_BALANCE.enemy.slime
  const chapterMultiplier = Math.pow(GAME_BALANCE.chapter.enemyHpMultiplier, chapter - 1)

  return {
    hp: Math.floor(baseStats.hp * chapterMultiplier),
    attack: Math.floor(baseStats.attack * Math.pow(GAME_BALANCE.chapter.enemyAttackMultiplier, chapter - 1)),
    defense: baseStats.defense,
    critRate: baseStats.critRate,
    exp: Math.floor(baseStats.exp * (1 + (level - 1) * 0.1)),
    gold: Math.floor(baseStats.gold * (1 + (level - 1) * 0.1)),
    gems: baseStats.gems,
  }
}

export interface DiceSkin {
  id: string
  name: string
  description: string
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  price: number
  priceType: 'gems' | 'gold'
  texture: string
  unlockCondition?: string
}

export const DICE_SKINS: DiceSkin[] = [
  {
    id: 'default',
    name: '经典骰子',
    description: '默认的骰子外观',
    rarity: 'common',
    price: 0,
    priceType: 'gold',
    texture: 'assets/images/dice/default.png',
  },
  {
    id: 'gold',
    name: '黄金骰子',
    description: '闪耀的黄金骰子',
    rarity: 'rare',
    price: 500,
    priceType: 'gems',
    texture: 'assets/images/dice/gold.png',
  },
  {
    id: 'silver',
    name: '白银骰子',
    description: '优雅的白银骰子',
    rarity: 'rare',
    price: 300,
    priceType: 'gems',
    texture: 'assets/images/dice/silver.png',
  },
  {
    id: 'crystal',
    name: '水晶骰子',
    description: '神秘的水晶骰子',
    rarity: 'epic',
    price: 1000,
    priceType: 'gems',
    texture: 'assets/images/dice/crystal.png',
  },
  {
    id: 'dragon',
    name: '龙鳞骰子',
    description: '传说中的龙鳞骰子',
    rarity: 'legendary',
    price: 2000,
    priceType: 'gems',
    texture: 'assets/images/dice/dragon.png',
  },
  {
    id: 'fire',
    name: '火焰骰子',
    description: '燃烧的火焰骰子',
    rarity: 'epic',
    price: 800,
    priceType: 'gems',
    texture: 'assets/images/dice/fire.png',
  },
  {
    id: 'ice',
    name: '冰霜骰子',
    description: '寒冷的冰霜骰子',
    rarity: 'epic',
    price: 800,
    priceType: 'gems',
    texture: 'assets/images/dice/ice.png',
  },
  {
    id: 'thunder',
    name: '雷霆骰子',
    description: '威严的雷霆骰子',
    rarity: 'legendary',
    price: 1800,
    priceType: 'gems',
    texture: 'assets/images/dice/thunder.png',
  },
  {
    id: 'nature',
    name: '自然骰子',
    description: '生机勃勃的自然骰子',
    rarity: 'rare',
    price: 400,
    priceType: 'gems',
    texture: 'assets/images/dice/nature.png',
  },
  {
    id: 'shadow',
    name: '暗影骰子',
    description: '神秘的暗影骰子',
    rarity: 'legendary',
    price: 2500,
    priceType: 'gems',
    texture: 'assets/images/dice/shadow.png',
  },
]

export const SKIN_RARITY_COLORS = {
  common: 0x808080,
  rare: 0x4169E1,
  epic: 0x9370DB,
  legendary: 0xFFD700,
}

export const SKIN_RARITY_NAMES = {
  common: '普通',
  rare: '稀有',
  epic: '史诗',
  legendary: '传说',
}

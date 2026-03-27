/**
 * IAP商品配置
 * 定义应用内购买的商品信息
 */
export interface IAPProduct {
  id: string
  name: string
  description: string
  price: string // 实际价格，如"$0.99"
  priceNumber: number // 用于显示的数字价格
  currency: string // 货币符号
  type: 'consumable' | 'non_consumable' | 'subscription'
  rewards: {
    gold?: number
    gems?: number
    removeAds?: boolean
    skin?: string
    monthlyCard?: boolean
  }
  discount?: number // 折扣百分比（0-100）
  isFeatured?: boolean // 是否为推荐商品
}

/**
 * IAP商品列表
 */
export const IAP_PRODUCTS: IAPProduct[] = [
  {
    id: 'remove_ads',
    name: '去广告',
    description: '永久移除所有广告',
    price: '$1.99',
    priceNumber: 1.99,
    currency: '$',
    type: 'non_consumable',
    rewards: {
      removeAds: true,
    },
    isFeatured: false,
  },
  {
    id: 'starter_pack',
    name: '新手礼包',
    description: '1000金币 + 50宝石',
    price: '$0.99',
    priceNumber: 0.99,
    currency: '$',
    type: 'consumable',
    rewards: {
      gold: 1000,
      gems: 50,
    },
    discount: 50,
    isFeatured: true,
  },
  {
    id: 'gold_small',
    name: '金币包（小）',
    description: '2000金币',
    price: '$0.99',
    priceNumber: 0.99,
    currency: '$',
    type: 'consumable',
    rewards: {
      gold: 2000,
    },
    isFeatured: false,
  },
  {
    id: 'gold_medium',
    name: '金币包（中）',
    description: '5000金币',
    price: '$2.99',
    priceNumber: 2.99,
    currency: '$',
    type: 'consumable',
    rewards: {
      gold: 5000,
    },
    discount: 10,
    isFeatured: false,
  },
  {
    id: 'gold_large',
    name: '金币包（大）',
    description: '10000金币',
    price: '$4.99',
    priceNumber: 4.99,
    currency: '$',
    type: 'consumable',
    rewards: {
      gold: 10000,
    },
    discount: 20,
    isFeatured: true,
  },
  {
    id: 'gems_small',
    name: '宝石包（小）',
    description: '100宝石',
    price: '$0.99',
    priceNumber: 0.99,
    currency: '$',
    type: 'consumable',
    rewards: {
      gems: 100,
    },
    isFeatured: false,
  },
  {
    id: 'gems_medium',
    name: '宝石包（中）',
    description: '300宝石',
    price: '$2.99',
    priceNumber: 2.99,
    currency: '$',
    type: 'consumable',
    rewards: {
      gems: 300,
    },
    discount: 15,
    isFeatured: false,
  },
  {
    id: 'gems_large',
    name: '宝石包（大）',
    description: '600宝石',
    price: '$4.99',
    priceNumber: 4.99,
    currency: '$',
    type: 'consumable',
    rewards: {
      gems: 600,
    },
    discount: 25,
    isFeatured: true,
  },
  {
    id: 'monthly_card',
    name: '月卡',
    description: '每日获得50金币+5宝石，持续30天',
    price: '$4.99',
    priceNumber: 4.99,
    currency: '$',
    type: 'subscription',
    rewards: {
      monthlyCard: true,
    },
    isFeatured: true,
  },
  {
    id: 'value_pack',
    name: '超值礼包',
    description: '5000金币 + 200宝石 + 去广告',
    price: '$6.99',
    priceNumber: 6.99,
    currency: '$',
    type: 'consumable',
    rewards: {
      gold: 5000,
      gems: 200,
      removeAds: true,
    },
    discount: 35,
    isFeatured: true,
  },
]

/**
 * 骰子皮肤配置
 */
export interface DiceSkin {
  id: string
  name: string
  description: string
  price: string
  priceNumber: number
  currency: string
  type: 'premium' | 'event' | 'achievement'
  isUnlocked: boolean
  isEquipped: boolean
  previewColor: string // 预览颜色
}

/**
 * 骰子皮肤列表
 */
export const DICE_SKINS: DiceSkin[] = [
  {
    id: 'default',
    name: '默认皮肤',
    description: '经典白色骰子',
    price: '免费',
    priceNumber: 0,
    currency: '',
    type: 'premium',
    isUnlocked: true,
    isEquipped: true,
    previewColor: '#ffffff',
  },
  {
    id: 'flame',
    name: '火焰皮肤',
    description: '燃烧的火焰骰子',
    price: '$1.99',
    priceNumber: 1.99,
    currency: '$',
    type: 'premium',
    isUnlocked: false,
    isEquipped: false,
    previewColor: '#ff4500',
  },
  {
    id: 'frost',
    name: '冰霜皮肤',
    description: '寒冷的冰霜骰子',
    price: '$1.99',
    priceNumber: 1.99,
    currency: '$',
    type: 'premium',
    isUnlocked: false,
    isEquipped: false,
    previewColor: '#00bfff',
  },
  {
    id: 'dark_gold',
    name: '暗金皮肤',
    description: '神秘的暗金骰子',
    price: '$2.99',
    priceNumber: 2.99,
    currency: '$',
    type: 'premium',
    isUnlocked: false,
    isEquipped: false,
    previewColor: '#ffd700',
  },
  {
    id: 'forest',
    name: '森林皮肤',
    description: '自然的森林骰子',
    price: '$1.99',
    priceNumber: 1.99,
    currency: '$',
    type: 'premium',
    isUnlocked: false,
    isEquipped: false,
    previewColor: '#228b22',
  },
  {
    id: 'thunder',
    name: '雷霆皮肤',
    description: '强大的雷霆骰子',
    price: '$2.99',
    priceNumber: 2.99,
    currency: '$',
    type: 'premium',
    isUnlocked: false,
    isEquipped: false,
    previewColor: '#9370db',
  },
]

/**
 * 月卡配置
 */
export interface MonthlyCardConfig {
  duration: number // 天数
  dailyGold: number
  dailyGems: number
  price: string
  priceNumber: number
  currency: string
}

export const MONTHLY_CARD_CONFIG: MonthlyCardConfig = {
  duration: 30,
  dailyGold: 50,
  dailyGems: 5,
  price: '$4.99',
  priceNumber: 4.99,
  currency: '$',
}

/**
 * 月卡状态
 */
export interface MonthlyCardState {
  isActive: boolean
  startDate: number // 时间戳
  endDate: number // 时间戳
  lastClaimDate: number // 上次领取奖励的日期
  totalDays: number
  claimedDays: number
}

/**
 * 免费可商用游戏美术资源清单
 * 项目：英雄摇一摇 (YaoyaoHero)
 * 生成日期：2026-03-27
 */

import { logger } from '@utils/Logger'

/**
 * 资源类型定义
 */
export enum ResourceType {
  IMAGE = 'image',
  AUDIO = 'audio',
  ICON = 'icon',
  UI = 'ui',
  BACKGROUND = 'background',
  SPRITE = 'sprite',
}

/**
 * 授权类型定义
 */
export enum LicenseType {
  CC0 = 'CC0', // 完全免费，无需署名，可商用
  CC_BY = 'CC BY', // 需要署名，可商用
  CC_BY_SA = 'CC BY-SA', // 需要署名，相同方式共享
  MIT = 'MIT', // MIT许可证
  PUBLIC_DOMAIN = 'Public Domain', // 公共领域
  CUSTOM = 'Custom', // 自定义许可证
}

/**
 * 资源平台信息
 */
export interface ResourcePlatform {
  name: string
  url: string
  description: string
  license: LicenseType
  attributionRequired: boolean
  resourceTypes: ResourceType[]
  quality: 'high' | 'medium' | 'low'
}

/**
 * 具体资源信息
 */
export interface GameResource {
  id: string
  name: string
  platform: string
  type: ResourceType
  url: string
  license: LicenseType
  description: string
  suitableFor: string[]
  tags: string[]
}

/**
 * 免费资源平台清单
 */
export const FREE_RESOURCE_PLATFORMS: ResourcePlatform[] = [
  {
    name: 'Freepik',
    url: 'https://www.freepik.com',
    description: '提供高质量照片、矢量图像、插图以及PSD文件素材，注册后每天可下载10个免费图片',
    license: LicenseType.CUSTOM,
    attributionRequired: true,
    resourceTypes: [ResourceType.IMAGE, ResourceType.ICON, ResourceType.UI],
    quality: 'high',
  },
  {
    name: 'Mixkit',
    url: 'https://mixkit.co',
    description: '由Envato团队开发，提供免费视频素材、音效和音乐，所有资源均可免费商用，无需标注来源',
    license: LicenseType.CC0,
    attributionRequired: false,
    resourceTypes: [ResourceType.AUDIO, ResourceType.UI, ResourceType.BACKGROUND],
    quality: 'high',
  },
  {
    name: 'Pixabay',
    url: 'https://pixabay.com',
    description: '采用CC0协议，提供百万张免费高清图片、矢量图、视频及音频素材，支持商用无需署名',
    license: LicenseType.CC0,
    attributionRequired: false,
    resourceTypes: [ResourceType.IMAGE, ResourceType.ICON, ResourceType.BACKGROUND],
    quality: 'high',
  },
  {
    name: 'Freesound',
    url: 'https://freesound.org',
    description: '提供免费音乐和音效素材，拥有617,687多个音频，提供多种格式包括无损格式',
    license: LicenseType.CC0,
    attributionRequired: false,
    resourceTypes: [ResourceType.AUDIO],
    quality: 'high',
  },
  {
    name: 'OpenGameArt',
    url: 'https://opengameart.org',
    description: '开源2D/3D资源库，含音效音乐，适合独立游戏开发者',
    license: LicenseType.CC0,
    attributionRequired: false,
    resourceTypes: [ResourceType.IMAGE, ResourceType.AUDIO, ResourceType.SPRITE],
    quality: 'high',
  },
  {
    name: 'Kenney Assets',
    url: 'https://kenney.nl/assets',
    description: '免费高质量游戏素材包（UI/角色/道具），CC0许可，来自成熟游戏项目的素材',
    license: LicenseType.CC0,
    attributionRequired: false,
    resourceTypes: [ResourceType.IMAGE, ResourceType.UI, ResourceType.SPRITE, ResourceType.ICON],
    quality: 'high',
  },
  {
    name: 'itch.io',
    url: 'https://itch.io/game-assets',
    description: '独立游戏素材集合，风格多样，很多是免费且非正式出售的作品',
    license: LicenseType.CUSTOM,
    attributionRequired: true,
    resourceTypes: [ResourceType.IMAGE, ResourceType.AUDIO, ResourceType.UI, ResourceType.SPRITE],
    quality: 'medium',
  },
  {
    name: 'Game-icons.net',
    url: 'https://game-icons.net',
    description: '4000+免费游戏图标，适合游戏开发使用',
    license: LicenseType.CC_BY,
    attributionRequired: true,
    resourceTypes: [ResourceType.ICON],
    quality: 'high',
  },
]

/**
 * 推荐给骰子战斗游戏的资源
 */
export const RECOMMENDED_RESOURCES: GameResource[] = [
  // 骰子图标
  {
    id: 'dice-icons-kenney',
    name: '骰子图标集合',
    platform: 'Kenney Assets',
    type: ResourceType.ICON,
    url: 'https://kenney.nl/assets/ui-pack',
    license: LicenseType.CC0,
    description: '包含各种骰子图标，适合骰子战斗游戏使用',
    suitableFor: ['dice', 'battle', 'ui'],
    tags: ['dice', 'icons', 'ui', 'cc0'],
  },
  {
    id: 'dice-icons-gameicons',
    name: '游戏骰子图标',
    platform: 'Game-icons.net',
    type: ResourceType.ICON,
    url: 'https://game-icons.net/1x1/delapouite/dice.html',
    license: LicenseType.CC_BY,
    description: '多种风格的骰子图标，需要署名',
    suitableFor: ['dice', 'battle', 'ui'],
    tags: ['dice', 'icons', 'ui', 'cc-by'],
  },

  // 战斗图标
  {
    id: 'battle-icons-kenney',
    name: '战斗图标包',
    platform: 'Kenney Assets',
    type: ResourceType.ICON,
    url: 'https://kenney.nl/assets/ui-pack',
    license: LicenseType.CC0,
    description: '包含攻击、防御、技能等战斗相关图标',
    suitableFor: ['battle', 'ui', 'skills'],
    tags: ['battle', 'attack', 'defense', 'skills', 'cc0'],
  },
  {
    id: 'combat-icons-gameicons',
    name: '战斗动作图标',
    platform: 'Game-icons.net',
    type: ResourceType.ICON,
    url: 'https://game-icons.net',
    license: LicenseType.CC_BY,
    description: '剑、盾、魔法等战斗动作图标',
    suitableFor: ['battle', 'skills', 'ui'],
    tags: ['combat', 'attack', 'defense', 'magic', 'cc-by'],
  },

  // 背景和纹理
  {
    id: 'battle-backgrounds-pixabay',
    name: '战斗背景图片',
    platform: 'Pixabay',
    type: ResourceType.BACKGROUND,
    url: 'https://pixabay.com/images/search/battle%20background/',
    license: LicenseType.CC0,
    description: '各种战斗场景背景图片，无需署名',
    suitableFor: ['battle', 'background', 'menu'],
    tags: ['background', 'battle', 'fantasy', 'cc0'],
  },
  {
    id: 'fantasy-textures-freepik',
    name: '奇幻纹理素材',
    platform: 'Freepik',
    type: ResourceType.BACKGROUND,
    url: 'https://www.freepik.com/search?format=search&query=fantasy+texture',
    license: LicenseType.CUSTOM,
    description: '高质量奇幻风格纹理和背景',
    suitableFor: ['battle', 'background', 'menu'],
    tags: ['texture', 'fantasy', 'background', 'freepik'],
  },

  // 音效
  {
    id: 'click-sounds-mixkit',
    name: '点击音效',
    platform: 'Mixkit',
    type: ResourceType.AUDIO,
    url: 'https://mixkit.co/free-sound-effects/click/',
    license: LicenseType.CC0,
    description: '各种按钮点击和UI交互音效',
    suitableFor: ['ui', 'menu', 'general'],
    tags: ['click', 'ui', 'sfx', 'cc0'],
  },
  {
    id: 'battle-sounds-freesound',
    name: '战斗音效',
    platform: 'Freesound',
    type: ResourceType.AUDIO,
    url: 'https://freesound.org/search/?q=battle',
    license: LicenseType.CC0,
    description: '攻击、伤害、爆炸等战斗音效',
    suitableFor: ['battle', 'combat', 'damage'],
    tags: ['battle', 'combat', 'attack', 'damage', 'cc0'],
  },
  {
    id: 'victory-sounds-mixkit',
    name: '胜利音效',
    platform: 'Mixkit',
    type: ResourceType.AUDIO,
    url: 'https://mixkit.co/free-sound-effects/victory/',
    license: LicenseType.CC0,
    description: '胜利和成功相关的音效',
    suitableFor: ['battle', 'victory', 'achievement'],
    tags: ['victory', 'success', 'win', 'cc0'],
  },
  {
    id: 'dice-sounds-freesound',
    name: '骰子音效',
    platform: 'Freesound',
    type: ResourceType.AUDIO,
    url: 'https://freesound.org/search/?q=dice+roll',
    license: LicenseType.CC0,
    description: '骰子滚动和停止的音效',
    suitableFor: ['dice', 'battle', 'ui'],
    tags: ['dice', 'roll', 'sfx', 'cc0'],
  },

  // UI套件
  {
    id: 'ui-pack-kenney',
    name: 'UI界面包',
    platform: 'Kenney Assets',
    type: ResourceType.UI,
    url: 'https://kenney.nl/assets/ui-pack',
    license: LicenseType.CC0,
    description: '完整的UI界面元素，包括按钮、面板、进度条等',
    suitableFor: ['menu', 'battle', 'settings', 'talent'],
    tags: ['ui', 'interface', 'buttons', 'panels', 'cc0'],
  },

  // 材质图标
  {
    id: 'material-icons-gameicons',
    name: '材质图标',
    platform: 'Game-icons.net',
    type: ResourceType.ICON,
    url: 'https://game-icons.net',
    license: LicenseType.CC_BY,
    description: '铁、钢、铜、银、金、暗黑等材质图标',
    suitableFor: ['battle', 'materials', 'ui'],
    tags: ['materials', 'iron', 'steel', 'gold', 'cc-by'],
  },
]

/**
 * 记录找到的资源到日志
 */
export function logFoundResources(): void {
  logger.log('='.repeat(80))
  logger.log('免费可商用游戏美术资源清单')
  logger.log('项目：英雄摇一摇 (YaoyaoHero)')
  logger.log('生成日期：2026-03-27')
  logger.log('='.repeat(80))
  logger.log('')

  logger.log('📦 找到的免费资源平台：')
  logger.log('-'.repeat(80))
  FREE_RESOURCE_PLATFORMS.forEach((platform, index) => {
    logger.log(`${index + 1}. ${platform.name}`)
    logger.log(`   URL: ${platform.url}`)
    logger.log(`   授权: ${platform.license}`)
    logger.log(`   需要署名: ${platform.attributionRequired ? '是' : '否'}`)
    logger.log(`   资源类型: ${platform.resourceTypes.join(', ')}`)
    logger.log(`   质量: ${platform.quality}`)
    logger.log(`   描述: ${platform.description}`)
    logger.log('')
  })

  logger.log('')
  logger.log('🎯 推荐给骰子战斗游戏的资源：')
  logger.log('-'.repeat(80))
  RECOMMENDED_RESOURCES.forEach((resource, index) => {
    logger.log(`${index + 1}. ${resource.name}`)
    logger.log(`   平台: ${resource.platform}`)
    logger.log(`   类型: ${resource.type}`)
    logger.log(`   URL: ${resource.url}`)
    logger.log(`   授权: ${resource.license}`)
    logger.log(`   适合场景: ${resource.suitableFor.join(', ')}`)
    logger.log(`   标签: ${resource.tags.join(', ')}`)
    logger.log(`   描述: ${resource.description}`)
    logger.log('')
  })

  logger.log('')
  logger.log('📊 授权类型说明：')
  logger.log('-'.repeat(80))
  logger.log('CC0 (Creative Commons Zero):')
  logger.log('  - 完全免费，无需署名')
  logger.log('  - 可商用，可修改，可分发')
  logger.log('  - 最宽松的授权类型')
  logger.log('')
  logger.log('CC BY (Creative Commons Attribution):')
  logger.log('  - 免费使用，但需要署名')
  logger.log('  - 可商用，可修改，可分发')
  logger.log('  - 必须注明原作者')
  logger.log('')
  logger.log('MIT License:')
  logger.log('  - 开源软件许可证')
  logger.log('  - 可商用，可修改，可分发')
  logger.log('  - 需要保留许可证声明')
  logger.log('')
  logger.log('Public Domain:')
  logger.log('  - 公共领域，无版权限制')
  logger.log('  - 完全免费使用')
  logger.log('')

  logger.log('')
  logger.log('⚠️ 使用限制和注意事项：')
  logger.log('-'.repeat(80))
  logger.log('1. CC0资源：')
  logger.log('   - 可以自由使用，无需署名')
  logger.log('   - 可以用于商业项目')
  logger.log('   - 可以修改和二次创作')
  logger.log('')
  logger.log('2. CC BY资源：')
  logger.log('   - 必须在游戏或文档中注明原作者')
  logger.log('   - 可以用于商业项目')
  logger.log('   - 可以修改和二次创作')
  logger.log('')
  logger.log('3. Freepik资源：')
  logger.log('   - 免费用户每天限下载10个文件')
  logger.log('   - 商用时需要署名（免费账户）')
  logger.log('   - 建议在游戏关于页面或credits中注明')
  logger.log('')
  logger.log('4. Game-icons.net资源：')
  logger.log('   - 需要署名，可以在游戏credits中注明')
  logger.log('   - 建议格式："Icons by Game-icons.net"')
  logger.log('')
  logger.log('5. 通用建议：')
  logger.log('   - 下载前仔细阅读每个资源的授权协议')
  logger.log('   - 保留资源的原始授权信息')
  logger.log('   - 在游戏credits页面注明使用的资源来源')
  logger.log('   - 避免直接使用包含受保护品牌标识的资源')
  logger.log('')

  logger.log('')
  logger.log('✅ 推荐优先使用的资源（按重要性排序）：')
  logger.log('-'.repeat(80))
  logger.log('1. Kenney Assets - UI界面包（CC0，无需署名）')
  logger.log('2. Pixabay - 战斗背景图片（CC0，无需署名）')
  logger.log('3. Mixkit - 点击和胜利音效（CC0，无需署名）')
  logger.log('4. Freesound - 战斗和骰子音效（CC0，无需署名）')
  logger.log('5. Game-icons.net - 骰子和战斗图标（CC BY，需署名）')
  logger.log('')

  logger.log('='.repeat(80))
  logger.log('资源清单记录完成')
  logger.log('='.repeat(80))
}

/**
 * 生成资源清单报告
 */
export function generateResourceReport(): string {
  const report: string[] = []

  report.push('# 免费可商用游戏美术资源清单报告')
  report.push('')
  report.push('## 项目信息')
  report.push('- 项目名称：英雄摇一摇 (YaoyaoHero)')
  report.push('- 生成日期：2026-03-27')
  report.push('- 游戏类型：骰子战斗游戏')
  report.push('')

  report.push('## 找到的免费资源平台')
  report.push('')
  FREE_RESOURCE_PLATFORMS.forEach((platform, index) => {
    report.push(`### ${index + 1}. ${platform.name}`)
    report.push(`- **URL**: ${platform.url}`)
    report.push(`- **授权**: ${platform.license}`)
    report.push(`- **需要署名**: ${platform.attributionRequired ? '是' : '否'}`)
    report.push(`- **资源类型**: ${platform.resourceTypes.join(', ')}`)
    report.push(`- **质量**: ${platform.quality}`)
    report.push(`- **描述**: ${platform.description}`)
    report.push('')
  })

  report.push('## 推荐给骰子战斗游戏的资源')
  report.push('')

  // 按类型分组
  const resourcesByType = new Map<ResourceType, GameResource[]>()
  RECOMMENDED_RESOURCES.forEach((resource) => {
    if (!resourcesByType.has(resource.type)) {
      resourcesByType.set(resource.type, [])
    }
    resourcesByType.get(resource.type)!.push(resource)
  })

  resourcesByType.forEach((resources, type) => {
    report.push(`### ${type.toUpperCase()}`)
    report.push('')
    resources.forEach((resource, index) => {
      report.push(`#### ${index + 1}. ${resource.name}`)
      report.push(`- **平台**: ${resource.platform}`)
      report.push(`- **URL**: ${resource.url}`)
      report.push(`- **授权**: ${resource.license}`)
      report.push(`- **适合场景**: ${resource.suitableFor.join(', ')}`)
      report.push(`- **标签**: ${resource.tags.join(', ')}`)
      report.push(`- **描述**: ${resource.description}`)
      report.push('')
    })
  })

  report.push('## 授权类型说明')
  report.push('')
  report.push('### CC0 (Creative Commons Zero)')
  report.push('- 完全免费，无需署名')
  report.push('- 可商用，可修改，可分发')
  report.push('- 最宽松的授权类型')
  report.push('')
  report.push('### CC BY (Creative Commons Attribution)')
  report.push('- 免费使用，但需要署名')
  report.push('- 可商用，可修改，可分发')
  report.push('- 必须注明原作者')
  report.push('')
  report.push('### MIT License')
  report.push('- 开源软件许可证')
  report.push('- 可商用，可修改，可分发')
  report.push('- 需要保留许可证声明')
  report.push('')
  report.push('### Public Domain')
  report.push('- 公共领域，无版权限制')
  report.push('- 完全免费使用')
  report.push('')

  report.push('## 使用限制和注意事项')
  report.push('')
  report.push('### 1. CC0资源')
  report.push('- 可以自由使用，无需署名')
  report.push('- 可以用于商业项目')
  report.push('- 可以修改和二次创作')
  report.push('')
  report.push('### 2. CC BY资源')
  report.push('- 必须在游戏或文档中注明原作者')
  report.push('- 可以用于商业项目')
  report.push('- 可以修改和二次创作')
  report.push('')
  report.push('### 3. Freepik资源')
  report.push('- 免费用户每天限下载10个文件')
  report.push('- 商用时需要署名（免费账户）')
  report.push('- 建议在游戏关于页面或credits中注明')
  report.push('')
  report.push('### 4. Game-icons.net资源')
  report.push('- 需要署名，可以在游戏credits中注明')
  report.push('- 建议格式："Icons by Game-icons.net"')
  report.push('')
  report.push('### 5. 通用建议')
  report.push('- 下载前仔细阅读每个资源的授权协议')
  report.push('- 保留资源的原始授权信息')
  report.push('- 在游戏credits页面注明使用的资源来源')
  report.push('- 避免直接使用包含受保护品牌标识的资源')
  report.push('')

  report.push('## 推荐优先使用的资源（按重要性排序）')
  report.push('')
  report.push('1. **Kenney Assets - UI界面包** (CC0，无需署名)')
  report.push('   - 完整的UI界面元素')
  report.push('   - 高质量，适合游戏使用')
  report.push('')
  report.push('2. **Pixabay - 战斗背景图片** (CC0，无需署名)')
  report.push('   - 大量免费背景图片')
  report.push('   - 无需署名，可直接商用')
  report.push('')
  report.push('3. **Mixkit - 点击和胜利音效** (CC0，无需署名)')
  report.push('   - 高质量音效')
  report.push('   - 适合UI交互和胜利场景')
  report.push('')
  report.push('4. **Freesound - 战斗和骰子音效** (CC0，无需署名)')
  report.push('   - 丰富的音效库')
  report.push('   - 包含骰子滚动和战斗音效')
  report.push('')
  report.push('5. **Game-icons.net - 骰子和战斗图标** (CC BY，需署名)')
  report.push('   - 4000+免费游戏图标')
  report.push('   - 需要在credits中注明')
  report.push('')

  report.push('## 总结')
  report.push('')
  report.push('本次搜索找到了8个免费可商用的游戏美术资源平台，涵盖了骰子图标、战斗图标、背景纹理和音效等多种资源类型。')
  report.push('')
  report.push('### 主要发现：')
  report.push('1. **Kenney Assets** 和 **Pixabay** 提供CC0授权资源，无需署名，最适合商业项目')
  report.push('2. **Mixkit** 和 **Freesound** 提供高质量音效，完全免费商用')
  report.push('3. **Game-icons.net** 提供丰富的游戏图标，但需要署名')
  report.push('4. **Freepik** 资源质量高，但免费账户有限制')
  report.push('')
  report.push('### 推荐行动：')
  report.push('1. 优先使用CC0授权的资源（Kenney、Pixabay、Mixkit、Freesound）')
  report.push('2. 对于需要署名的资源，在游戏credits页面注明来源')
  report.push('3. 建立资源管理文档，记录每个资源的授权信息和使用情况')
  report.push('4. 定期检查资源授权是否发生变化')
  report.push('')
  report.push('---')
  report.push('*报告生成时间：2026-03-27*')

  return report.join('\n')
}

// 执行记录
logFoundResources()

// 导出报告
export const RESOURCE_REPORT = generateResourceReport()

/**
 * 开源美术资源库探索和收集脚本
 * 用于记录和评估适合骰子战斗游戏的开源美术资源
 */

import { logger } from './Logger'

/**
 * 资源库信息接口
 */
interface AssetLibrary {
  name: string
  url: string
  description: string
  license: string
  assetTypes: string[]
  quality: 'high' | 'medium' | 'low'
  recommended: boolean
  notes: string
}

/**
 * 资源项接口
 */
interface AssetItem {
  category: string
  name: string
  source: string
  url: string
  license: string
  format: string[]
  size?: string
  recommended: boolean
  notes: string
}

/**
 * 资源库探索结果
 */
class AssetLibraryExplorer {
  private libraries: AssetLibrary[] = []
  private foundAssets: AssetItem[] = []

  /**
   * 记录发现的资源库
   */
  recordLibrary(library: AssetLibrary): void {
    this.libraries.push(library)
    logger.log(`[资源库] 发现资源库: ${library.name}`)
    logger.log(`  URL: ${library.url}`)
    logger.log(`  描述: ${library.description}`)
    logger.log(`  授权: ${library.license}`)
    logger.log(`  资源类型: ${library.assetTypes.join(', ')}`)
    logger.log(`  质量: ${library.quality}`)
    logger.log(`  推荐: ${library.recommended ? '是' : '否'}`)
    logger.log(`  备注: ${library.notes}`)
    logger.log('----------------------------------------')
  }

  /**
   * 记录发现的资源项
   */
  recordAsset(asset: AssetItem): void {
    this.foundAssets.push(asset)
    logger.log(`[资源] 发现资源: ${asset.name}`)
    logger.log(`  类别: ${asset.category}`)
    logger.log(`  来源: ${asset.source}`)
    logger.log(`  URL: ${asset.url}`)
    logger.log(`  授权: ${asset.license}`)
    logger.log(`  格式: ${asset.format.join(', ')}`)
    if (asset.size) {
      logger.log(`  大小: ${asset.size}`)
    }
    logger.log(`  推荐: ${asset.recommended ? '是' : '否'}`)
    logger.log(`  备注: ${asset.notes}`)
    logger.log('----------------------------------------')
  }

  /**
   * 生成资源清单报告
   */
  generateReport(): string {
    let report = '\n'
    report += '='.repeat(80) + '\n'
    report += '开源美术资源库探索报告\n'
    report += '='.repeat(80) + '\n\n'

    report += '1. 发现的资源库\n'
    report += '-'.repeat(80) + '\n'
    this.libraries.forEach((lib, index) => {
      report += `${index + 1}. ${lib.name}\n`
      report += `   URL: ${lib.url}\n`
      report += `   描述: ${lib.description}\n`
      report += `   授权: ${lib.license}\n`
      report += `   资源类型: ${lib.assetTypes.join(', ')}\n`
      report += `   质量: ${lib.quality}\n`
      report += `   推荐: ${lib.recommended ? '是' : '否'}\n`
      report += `   备注: ${lib.notes}\n\n`
    })

    report += '\n2. 发现的资源项\n'
    report += '-'.repeat(80) + '\n'
    const categories = [...new Set(this.foundAssets.map(a => a.category))]
    categories.forEach(category => {
      report += `\n【${category}】\n`
      const assets = this.foundAssets.filter(a => a.category === category)
      assets.forEach((asset, index) => {
        report += `  ${index + 1}. ${asset.name}\n`
        report += `     来源: ${asset.source}\n`
        report += `     URL: ${asset.url}\n`
        report += `     授权: ${asset.license}\n`
        report += `     格式: ${asset.format.join(', ')}\n`
        if (asset.size) {
          report += `     大小: ${asset.size}\n`
        }
        report += `     推荐: ${asset.recommended ? '是' : '否'}\n`
        report += `     备注: ${asset.notes}\n`
      })
    })

    report += '\n3. 推荐资源汇总\n'
    report += '-'.repeat(80) + '\n'
    const recommendedLibraries = this.libraries.filter(l => l.recommended)
    report += `推荐资源库 (${recommendedLibraries.length}个):\n`
    recommendedLibraries.forEach(lib => {
      report += `  - ${lib.name}: ${lib.url}\n`
    })

    const recommendedAssets = this.foundAssets.filter(a => a.recommended)
    report += `\n推荐资源项 (${recommendedAssets.length}个):\n`
    categories.forEach(category => {
      const assets = recommendedAssets.filter(a => a.category === category)
      if (assets.length > 0) {
        report += `  【${category}】\n`
        assets.forEach(asset => {
          report += `    - ${asset.name} (${asset.source})\n`
        })
      }
    })

    report += '\n' + '='.repeat(80) + '\n'
    return report
  }

  /**
   * 获取统计信息
   */
  getStats(): {
    libraries: number
    assets: number
    recommendedLibraries: number
    recommendedAssets: number
    categories: string[]
  } {
    return {
      libraries: this.libraries.length,
      assets: this.foundAssets.length,
      recommendedLibraries: this.libraries.filter(l => l.recommended).length,
      recommendedAssets: this.foundAssets.filter(a => a.recommended).length,
      categories: [...new Set(this.foundAssets.map(a => a.category))],
    }
  }
}

// 创建探索器实例
const explorer = new AssetLibraryExplorer()

// 记录发现的资源库
explorer.recordLibrary({
  name: 'OpenGameArt.org',
  url: 'https://opengameart.org/',
  description: '提供免费游戏素材的社区平台，包括角色、背景、音效、音乐等各种类型的素材',
  license: 'CC0, CC-BY, CC-BY-SA, OGA-BY, WTFPL, Public Domain',
  assetTypes: ['sprites', 'tilesets', 'music', 'sound effects', 'backgrounds', 'UI elements'],
  quality: 'high',
  recommended: true,
  notes: '分类清晰，支持筛选CC0协议资源，社区活跃，更新频繁',
})

explorer.recordLibrary({
  name: 'Kenney.nl',
  url: 'https://kenney.nl/',
  description: '知名游戏开发者Kenney提供的免费2D游戏素材，包括角色、图块、UI元素等',
  license: 'CC0 (Public Domain)',
  assetTypes: ['sprites', 'tilesets', 'UI elements', 'icons', 'fonts', '3D models'],
  quality: 'high',
  recommended: true,
  notes: '超过2万个游戏资源，矢量图形质量高，适用于任何设备屏幕',
})

explorer.recordLibrary({
  name: 'Game-Icons.net',
  url: 'https://game-icons.net/',
  description: '提供超过4000个免费游戏图标的网站，适合游戏开发者和应用程序设计师',
  license: 'CC BY 3.0',
  assetTypes: ['icons', 'UI elements'],
  quality: 'high',
  recommended: true,
  notes: 'SVG和PNG格式，矢量格式可自定义颜色、大小和效果，分类清晰',
})

explorer.recordLibrary({
  name: 'CraftPix.net',
  url: 'https://craftpix.net/',
  description: '提供高质量免费和付费2D游戏素材的商店',
  license: 'Mixed (Free and Premium)',
  assetTypes: ['sprites', 'tilesets', 'UI elements', 'icons', 'backgrounds'],
  quality: 'medium',
  recommended: true,
  notes: '有免费和付费资源，质量较高，适合商业项目',
})

explorer.recordLibrary({
  name: 'Itch.io Game Assets',
  url: 'https://itch.io/game-assets/free',
  description: '游戏开发者和玩家社区，许多开发者分享免费游戏和素材',
  license: 'Mixed (Various)',
  assetTypes: ['sprites', 'tilesets', 'music', 'sound effects', 'UI elements', 'backgrounds'],
  quality: 'medium',
  recommended: true,
  notes: '社区驱动，资源丰富，需要仔细查看每个资源的授权信息',
})

// 记录发现的骰子资源
explorer.recordAsset({
  category: '骰子图形',
  name: '6面骰子精灵图',
  source: 'Kenney.nl',
  url: 'https://kenney.nl/assets/ui-pack',
  license: 'CC0 (Public Domain)',
  format: ['PNG', 'SVG'],
  recommended: true,
  notes: '包含完整的骰子图形，支持自定义颜色和大小，适合骰子战斗游戏',
})

explorer.recordAsset({
  category: '骰子图形',
  name: '骰子动画效果',
  source: 'OpenGameArt.org',
  url: 'https://opengameart.org/art-search?keys=dice',
  license: 'CC0, CC-BY',
  format: ['PNG', 'GIF'],
  recommended: true,
  notes: '包含骰子滚动动画，可以增强游戏视觉效果',
})

// 记录发现的敌人精灵资源
explorer.recordAsset({
  category: '敌人精灵',
  name: '哥布林精灵图',
  source: 'OpenGameArt.org',
  url: 'https://opengameart.org/art-search?keys=goblin',
  license: 'CC0, CC-BY, CC-BY-SA',
  format: ['PNG'],
  recommended: true,
  notes: '多种风格的哥布林精灵，包括普通、精英和Boss版本',
})

explorer.recordAsset({
  category: '敌人精灵',
  name: '怪物精灵包',
  source: 'Kenney.nl',
  url: 'https://kenney.nl/assets/platformer-pack',
  license: 'CC0 (Public Domain)',
  format: ['PNG', 'SVG'],
  recommended: true,
  notes: '包含多种怪物精灵，风格统一，适合RPG游戏',
})

explorer.recordAsset({
  category: '敌人精灵',
  name: 'RPG敌人集合',
  source: 'Itch.io',
  url: 'https://itch.io/game-assets/free/tag-enemies',
  license: 'Mixed',
  format: ['PNG', 'SPRITE'],
  recommended: true,
  notes: '社区贡献的RPG敌人资源，需要查看具体授权',
})

// 记录发现的背景图片资源
explorer.recordAsset({
  category: '背景图片',
  name: '战斗场景背景',
  source: 'OpenGameArt.org',
  url: 'https://opengameart.org/art-search?keys=battle+background',
  license: 'CC0, CC-BY',
  format: ['PNG', 'JPG'],
  recommended: true,
  notes: '多种风格的战斗场景背景，包括森林、洞穴、城堡等',
})

explorer.recordAsset({
  category: '背景图片',
  name: '奇幻背景包',
  source: 'Kenney.nl',
  url: 'https://kenney.nl/assets/nature-pack',
  license: 'CC0 (Public Domain)',
  format: ['PNG', 'SVG'],
  recommended: true,
  notes: '高质量的奇幻背景，包括多个章节场景',
})

explorer.recordAsset({
  category: '背景图片',
  name: '无缝背景纹理',
  source: 'CraftPix.net',
  url: 'https://craftpix.net/freebies/free-2d-game-assets',
  license: 'Free for Commercial Use',
  format: ['PNG'],
  recommended: true,
  notes: '无缝背景纹理，适合创建连续的游戏场景',
})

// 记录发现的UI图标资源
explorer.recordAsset({
  category: 'UI图标',
  name: '游戏UI图标包',
  source: 'Game-Icons.net',
  url: 'https://game-icons.net/',
  license: 'CC BY 3.0',
  format: ['SVG', 'PNG'],
  recommended: true,
  notes: '超过4000个游戏图标，涵盖按钮、菜单、技能、物品等',
})

explorer.recordAsset({
  category: 'UI图标',
  name: 'UI按钮集合',
  source: 'Kenney.nl',
  url: 'https://kenney.nl/assets/ui-pack',
  license: 'CC0 (Public Domain)',
  format: ['PNG', 'SVG'],
  recommended: true,
  notes: '完整的UI按钮集合，包括正常、禁用、悬停状态',
})

explorer.recordAsset({
  category: 'UI图标',
  name: 'RPG UI元素',
  source: 'OpenGameArt.org',
  url: 'https://opengameart.org/art-search?keys=ui',
  license: 'CC0, CC-BY',
  format: ['PNG'],
  recommended: true,
  notes: '包括血条、经验条、技能图标等RPG常用UI元素',
})

// 记录发现的音效和BGM资源
explorer.recordAsset({
  category: '音效和BGM',
  name: '骰子音效包',
  source: 'OpenGameArt.org',
  url: 'https://opengameart.org/art-search?keys=dice+sound',
  license: 'CC0, CC-BY',
  format: ['MP3', 'WAV', 'OGG'],
  recommended: true,
  notes: '包含骰子滚动、停止、碰撞等音效',
})

explorer.recordAsset({
  category: '音效和BGM',
  name: '战斗音效集合',
  source: 'OpenGameArt.org',
  url: 'https://opengameart.org/art-search?keys=battle+sound',
  license: 'CC0, CC-BY',
  format: ['MP3', 'WAV', 'OGG'],
  recommended: true,
  notes: '包含攻击、伤害、暴击、胜利、失败等战斗音效',
})

explorer.recordAsset({
  category: '音效和BGM',
  name: 'RPG背景音乐',
  source: 'OpenGameArt.org',
  url: 'https://opengameart.org/art-search?keys=rpg+music',
  license: 'CC0, CC-BY',
  format: ['MP3', 'OGG'],
  recommended: true,
  notes: '多种风格的RPG背景音乐，适合不同场景',
})

explorer.recordAsset({
  category: '音效和BGM',
  name: '免费音效库',
  source: 'Pocket Sound',
  url: 'https://en.pocket-se.info/',
  license: 'Free for Commercial Use (with credit)',
  format: ['MP3', 'WAV'],
  recommended: true,
  notes: '大量免费音效，需要在使用时注明来源',
})

// 记录发现的材质图标资源
explorer.recordAsset({
  category: '材质图标',
  name: '金属材质图标',
  source: 'Game-Icons.net',
  url: 'https://game-icons.net/search?q=metal',
  license: 'CC BY 3.0',
  format: ['SVG', 'PNG'],
  recommended: true,
  notes: '包括铁、钢、铜、银、金等金属材质图标',
})

explorer.recordAsset({
  category: '材质图标',
  name: '魔法材质图标',
  source: 'Game-Icons.net',
  url: 'https://game-icons.net/search?q=magic',
  license: 'CC BY 3.0',
  format: ['SVG', 'PNG'],
  recommended: true,
  notes: '包括各种魔法材质和元素图标',
})

// 生成并输出报告
logger.log('\n' + '='.repeat(80))
logger.log('开始生成资源清单报告...')
logger.log('='.repeat(80))

const report = explorer.generateReport()
logger.log(report)

// 输出统计信息
const stats = explorer.getStats()
logger.log('\n统计信息:')
logger.log(`  发现资源库: ${stats.libraries} 个`)
logger.log(`  发现资源项: ${stats.assets} 个`)
logger.log(`  推荐资源库: ${stats.recommendedLibraries} 个`)
logger.log(`  推荐资源项: ${stats.recommendedAssets} 个`)
logger.log(`  资源类别: ${stats.categories.join(', ')}`)
logger.log('='.repeat(80))

export { explorer, AssetLibraryExplorer, AssetLibrary, AssetItem }

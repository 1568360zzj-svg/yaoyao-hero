/**
 * 资源生成测试脚本
 * 用于生成所有游戏美术占位符
 */
import { assetGenerator } from './AssetGenerator'
import { logger } from './Logger'

/**
 * 主函数：生成所有资源
 */
async function main() {
  logger.log('========================================')
  logger.log('开始生成游戏美术资源')
  logger.log('========================================')

  try {
    // 生成所有资源
    const assets = assetGenerator.generateAllAssets()

    logger.log('\n========================================')
    logger.log('资源生成完成！')
    logger.log('========================================')
    logger.log(`总共生成: ${assets.length} 个资源`)
    logger.log('\n资源列表:')

    // 按类型分类显示
    const diceAssets = assets.filter((a) => a.key.startsWith('dice_'))
    const enemyAssets = assets.filter((a) => a.key.startsWith('enemy_'))
    const bgAssets = assets.filter((a) => a.key.includes('_bg'))
    const uiAssets = assets.filter((a) => a.key.startsWith('btn_') || a.key.startsWith('ui_'))

    logger.log(`\n骰子资源 (${diceAssets.length} 个):`)
    diceAssets.forEach((asset) => {
      logger.log(`  - ${asset.key} (${asset.width}x${asset.height})`)
    })

    logger.log(`\n敌人资源 (${enemyAssets.length} 个):`)
    enemyAssets.forEach((asset) => {
      logger.log(`  - ${asset.key} (${asset.width}x${asset.height})`)
    })

    logger.log(`\n背景资源 (${bgAssets.length} 个):`)
    bgAssets.forEach((asset) => {
      logger.log(`  - ${asset.key} (${asset.width}x${asset.height})`)
    })

    logger.log(`\nUI图标资源 (${uiAssets.length} 个):`)
    uiAssets.forEach((asset) => {
      logger.log(`  - ${asset.key} (${asset.width}x${asset.height})`)
    })

    logger.log('\n========================================')
    logger.log('保存资源到文件...')
    logger.log('========================================')

    // 保存资源到文件
    await assetGenerator.saveAssetsToFile('src/assets/generated')

    logger.log('\n========================================')
    logger.log('所有操作完成！')
    logger.log('========================================')
    logger.log('资源已保存到: src/assets/generated/')
    logger.log('可以在游戏中直接使用这些资源')
  } catch (error) {
    logger.error('资源生成失败:', error)
    process.exit(1)
  }
}

// 运行主函数
main()

/**
 * Node.js 资源生成脚本（使用 canvas 包）
 * 在服务器端生成所有游戏美术占位符并保存为 PNG 文件
 *
 * 使用方法：
 * 1. 安装依赖: npm install canvas
 * 2. 运行脚本: npm run assets:generate
 */

const { createCanvas } = require('canvas')
const fs = require('fs')
const path = require('path')

/**
 * Logger 类
 */
class Logger {
  log(...args) {
    console.log('[AssetGenerator]', ...args)
  }

  debug(...args) {
    console.debug('[AssetGenerator]', ...args)
  }

  warn(...args) {
    console.warn('[AssetGenerator]', ...args)
  }

  error(...args) {
    console.error('[AssetGenerator]', ...args)
  }
}

const logger = new Logger()

/**
 * 资源生成器类
 */
class AssetGenerator {
  constructor() {
    this.generatedAssets = new Map()
  }

  /**
   * 创建 Canvas 元素
   */
  createCanvas(width, height) {
    return createCanvas(width, height)
  }

  /**
   * 绘制圆角矩形
   */
  drawRoundedRect(ctx, x, y, width, height, radius, color) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(x + radius, y)
    ctx.lineTo(x + width - radius, y)
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
    ctx.lineTo(x + width, y + height - radius)
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
    ctx.lineTo(x + radius, y + height)
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
    ctx.lineTo(x, y + radius)
    ctx.quadraticCurveTo(x, y, x + radius, y)
    ctx.closePath()
    ctx.fill()
  }

  /**
   * 绘制圆角矩形边框
   */
  strokeRoundedRect(ctx, x, y, width, height, radius) {
    ctx.beginPath()
    ctx.moveTo(x + radius, y)
    ctx.lineTo(x + width - radius, y)
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
    ctx.lineTo(x + width, y + height - radius)
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
    ctx.lineTo(x + radius, y + height)
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
    ctx.lineTo(x, y + radius)
    ctx.quadraticCurveTo(x, y, x + radius, y)
    ctx.closePath()
    ctx.stroke()
  }

  /**
   * 绘制骰子点数
   */
  drawDiceDots(ctx, face, size, color) {
    const dotSize = size * 0.15
    const padding = size * 0.25

    const drawDot = (x, y) => {
      ctx.beginPath()
      ctx.arc(x, y, dotSize, 0, Math.PI * 2)
      ctx.fillStyle = color
      ctx.fill()
    }

    const center = size / 2
    const left = padding
    const right = size - padding
    const top = padding
    const bottom = size - padding

    switch (face) {
      case 1:
        drawDot(center, center)
        break
      case 2:
        drawDot(left, top)
        drawDot(right, bottom)
        break
      case 3:
        drawDot(left, top)
        drawDot(center, center)
        drawDot(right, bottom)
        break
      case 4:
        drawDot(left, top)
        drawDot(right, top)
        drawDot(left, bottom)
        drawDot(right, bottom)
        break
      case 5:
        drawDot(left, top)
        drawDot(right, top)
        drawDot(center, center)
        drawDot(left, bottom)
        drawDot(right, bottom)
        break
      case 6:
        drawDot(left, top)
        drawDot(right, top)
        drawDot(left, center)
        drawDot(right, center)
        drawDot(left, bottom)
        drawDot(right, bottom)
        break
    }
  }

  /**
   * 绘制敌人眼睛
   */
  drawEnemyEyes(ctx, size) {
    const eyeSize = size * 0.1
    const eyeOffset = size * 0.2
    const eyeY = size * 0.4

    ctx.fillStyle = '#FFFFFF'

    // 左眼
    ctx.beginPath()
    ctx.arc(size / 2 - eyeOffset, eyeY, eyeSize, 0, Math.PI * 2)
    ctx.fill()

    // 右眼
    ctx.beginPath()
    ctx.arc(size / 2 + eyeOffset, eyeY, eyeSize, 0, Math.PI * 2)
    ctx.fill()

    // 瞳孔
    ctx.fillStyle = '#000000'
    const pupilSize = eyeSize * 0.5

    ctx.beginPath()
    ctx.arc(size / 2 - eyeOffset, eyeY, pupilSize, 0, Math.PI * 2)
    ctx.fill()

    ctx.beginPath()
    ctx.arc(size / 2 + eyeOffset, eyeY, pupilSize, 0, Math.PI * 2)
    ctx.fill()
  }

  /**
   * 绘制星星
   */
  drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius, color) {
    let rot = (Math.PI / 2) * 3
    let x = cx
    let y = cy
    const step = Math.PI / spikes

    ctx.beginPath()
    ctx.moveTo(cx, cy - outerRadius)

    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * outerRadius
      y = cy + Math.sin(rot) * outerRadius
      ctx.lineTo(x, y)
      rot += step

      x = cx + Math.cos(rot) * innerRadius
      y = cy + Math.sin(rot) * innerRadius
      ctx.lineTo(x, y)
      rot += step
    }

    ctx.lineTo(cx, cy - outerRadius)
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
  }

  /**
   * 生成骰子图形
   */
  generateDiceFaces() {
    logger.log('[AssetGenerator] 开始生成骰子图形...')

    const size = 128
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD']
    const dotColor = '#FFFFFF'
    const assets = []

    for (let face = 1; face <= 6; face++) {
      const canvas = this.createCanvas(size, size)
      const ctx = canvas.getContext('2d')

      this.drawRoundedRect(ctx, 0, 0, size, size, size * 0.15, colors[face - 1])
      this.drawDiceDots(ctx, face, size, dotColor)

      // 添加边框效果
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)'
      ctx.lineWidth = 3
      this.strokeRoundedRect(ctx, 0, 0, size, size, size * 0.15)

      const asset = {
        key: `dice_default_${face}`,
        type: 'buffer',
        data: canvas.toBuffer('image/png'),
        width: size,
        height: size,
      }

      assets.push(asset)
      this.generatedAssets.set(asset.key, asset)
      logger.log(`[AssetGenerator] 生成骰子面 ${face}: ${asset.key}`)
    }

    logger.log(`[AssetGenerator] 骰子图形生成完成，共 ${assets.length} 个`)
    return assets
  }

  /**
   * 生成骰子选中状态
   */
  generateDiceSelected() {
    logger.log('[AssetGenerator] 生成骰子选中状态...')

    const size = 128
    const canvas = this.createCanvas(size, size)
    const ctx = canvas.getContext('2d')

    // 绘制选中边框（发光效果）
    const gradient = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.3,
      size / 2,
      size / 2,
      size * 0.5
    )
    gradient.addColorStop(0, 'rgba(255, 215, 0, 0)')
    gradient.addColorStop(0.7, 'rgba(255, 215, 0, 0.5)')
    gradient.addColorStop(1, 'rgba(255, 215, 0, 0.8)')

    ctx.fillStyle = gradient
    this.drawRoundedRect(ctx, 0, 0, size, size, size * 0.15, gradient)

    // 绘制边框
    ctx.strokeStyle = '#FFD700'
    ctx.lineWidth = 4
    this.strokeRoundedRect(ctx, 2, 2, size - 4, size - 4, size * 0.15)

    const asset = {
      key: 'dice_selected',
      type: 'buffer',
      data: canvas.toBuffer('image/png'),
      width: size,
      height: size,
    }

    this.generatedAssets.set(asset.key, asset)
    logger.log(`[AssetGenerator] 骰子选中状态生成完成: ${asset.key}`)
    return asset
  }

  /**
   * 生成骰子锁定状态
   */
  generateDiceLocked() {
    logger.log('[AssetGenerator] 生成骰子锁定状态...')

    const size = 128
    const canvas = this.createCanvas(size, size)
    const ctx = canvas.getContext('2d')

    // 绘制锁定边框
    ctx.strokeStyle = '#FF4444'
    ctx.lineWidth = 4
    this.strokeRoundedRect(ctx, 2, 2, size - 4, size - 4, size * 0.15)

    // 绘制锁图标
    const lockSize = size * 0.4
    const lockX = (size - lockSize) / 2
    const lockY = (size - lockSize) / 2

    // 锁体
    ctx.fillStyle = '#FF4444'
    ctx.fillRect(lockX, lockY + lockSize * 0.3, lockSize, lockSize * 0.7)

    // 锁环
    ctx.beginPath()
    ctx.arc(lockX + lockSize / 2, lockY + lockSize * 0.3, lockSize * 0.25, Math.PI, 0)
    ctx.strokeStyle = '#FF4444'
    ctx.lineWidth = 4
    ctx.stroke()

    const asset = {
      key: 'dice_locked',
      type: 'buffer',
      data: canvas.toBuffer('image/png'),
      width: size,
      height: size,
    }

    this.generatedAssets.set(asset.key, asset)
    logger.log(`[AssetGenerator] 骰子锁定状态生成完成: ${asset.key}`)
    return asset
  }

  /**
   * 生成敌人占位符
   */
  generateEnemyPlaceholder(key, config) {
    logger.log(`[AssetGenerator] 生成敌人占位符: ${key}`)

    const canvas = this.createCanvas(config.size, config.size)
    const ctx = canvas.getContext('2d')

    if (config.type === 'circle') {
      // 绘制圆形敌人
      ctx.beginPath()
      ctx.arc(config.size / 2, config.size / 2, config.size / 2 - 5, 0, Math.PI * 2)
      ctx.fillStyle = config.color
      ctx.fill()

      if (config.borderColor) {
        ctx.strokeStyle = config.borderColor
        ctx.lineWidth = 3
        ctx.stroke()
      }

      // 添加眼睛
      this.drawEnemyEyes(ctx, config.size)
    } else {
      // 绘制矩形敌人
      const padding = 5
      this.drawRoundedRect(
        ctx,
        padding,
        padding,
        config.size - padding * 2,
        config.size - padding * 2,
        10,
        config.color
      )

      if (config.borderColor) {
        ctx.strokeStyle = config.borderColor
        ctx.lineWidth = 3
        this.strokeRoundedRect(
          ctx,
          padding,
          padding,
          config.size - padding * 2,
          config.size - padding * 2,
          10
        )
      }

      // 添加眼睛
      this.drawEnemyEyes(ctx, config.size)
    }

    const asset = {
      key,
      type: 'buffer',
      data: canvas.toBuffer('image/png'),
      width: config.size,
      height: config.size,
    }

    this.generatedAssets.set(asset.key, asset)
    logger.log(`[AssetGenerator] 敌人占位符生成完成: ${key}`)
    return asset
  }

  /**
   * 生成背景图片
   */
  generateBackground(key, config) {
    logger.log(`[AssetGenerator] 生成背景图片: ${key}`)

    const canvas = this.createCanvas(config.width, config.height)
    const ctx = canvas.getContext('2d')

    let gradient

    if (config.gradientType === 'linear') {
      let x0 = 0, y0 = 0, x1 = config.width, y1 = config.height

      if (config.direction === 'horizontal') {
        x1 = config.width
        y1 = 0
      } else if (config.direction === 'vertical') {
        x1 = 0
        y1 = config.height
      } else if (config.direction === 'diagonal') {
        x1 = config.width
        y1 = config.height
      }

      gradient = ctx.createLinearGradient(x0, y0, x1, y1)
    } else {
      gradient = ctx.createRadialGradient(
        config.width / 2,
        config.height / 2,
        0,
        config.width / 2,
        config.height / 2,
        Math.max(config.width, config.height) / 2
      )
    }

    config.colors.forEach((color, index) => {
      const stop = index / (config.colors.length - 1)
      gradient.addColorStop(stop, color)
    })

    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, config.width, config.height)

    const asset = {
      key,
      type: 'buffer',
      data: canvas.toBuffer('image/png'),
      width: config.width,
      height: config.height,
    }

    this.generatedAssets.set(asset.key, asset)
    logger.log(`[AssetGenerator] 背景图片生成完成: ${key}`)
    return asset
  }

  /**
   * 生成 UI 图标
   */
  generateUIIcon(key, config) {
    logger.log(`[AssetGenerator] 生成 UI 图标: ${key}`)

    const canvas = this.createCanvas(config.size, config.size)
    const ctx = canvas.getContext('2d')

    if (config.type === 'button') {
      const padding = config.size * 0.1
      this.drawRoundedRect(
        ctx,
        padding,
        padding,
        config.size - padding * 2,
        config.size - padding * 2,
        config.size * 0.1,
        config.color
      )

      if (config.borderColor) {
        ctx.strokeStyle = config.borderColor
        ctx.lineWidth = 2
        this.strokeRoundedRect(
          ctx,
          padding,
          padding,
          config.size - padding * 2,
          config.size - padding * 2,
          config.size * 0.1
        )
      }

      ctx.fillStyle = config.borderColor || '#FFFFFF'
      ctx.beginPath()
      ctx.moveTo(config.size * 0.35, config.size * 0.3)
      ctx.lineTo(config.size * 0.65, config.size * 0.5)
      ctx.lineTo(config.size * 0.35, config.size * 0.7)
      ctx.closePath()
      ctx.fill()
    } else if (config.type === 'settings') {
      const centerX = config.size / 2
      const centerY = config.size / 2
      const radius = config.size * 0.35
      const teeth = 8

      ctx.fillStyle = config.color
      ctx.beginPath()

      for (let i = 0; i < teeth * 2; i++) {
        const angle = (i * Math.PI) / teeth
        const r = i % 2 === 0 ? radius : radius * 0.8
        const x = centerX + r * Math.cos(angle)
        const y = centerY + r * Math.sin(angle)

        if (i === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      }

      ctx.closePath()
      ctx.fill()

      ctx.fillStyle = config.borderColor || '#FFFFFF'
      ctx.beginPath()
      ctx.arc(centerX, centerY, radius * 0.4, 0, Math.PI * 2)
      ctx.fill()
    } else if (config.type === 'achievement') {
      const centerX = config.size / 2
      const centerY = config.size / 2

      ctx.fillStyle = config.color
      ctx.beginPath()
      ctx.moveTo(centerX - config.size * 0.2, config.size * 0.7)
      ctx.lineTo(centerX - config.size * 0.2, config.size * 0.5)
      ctx.quadraticCurveTo(
        centerX - config.size * 0.2,
        config.size * 0.25,
        centerX,
        config.size * 0.25
      )
      ctx.quadraticCurveTo(
        centerX + config.size * 0.2,
        config.size * 0.25,
        centerX + config.size * 0.2,
        config.size * 0.5
      )
      ctx.lineTo(centerX + config.size * 0.2, config.size * 0.7)
      ctx.lineTo(centerX + config.size * 0.3, config.size * 0.7)
      ctx.lineTo(centerX + config.size * 0.25, config.size * 0.85)
      ctx.lineTo(centerX - config.size * 0.25, config.size * 0.85)
      ctx.lineTo(centerX - config.size * 0.3, config.size * 0.7)
      ctx.closePath()
      ctx.fill()

      ctx.strokeStyle = config.color
      ctx.lineWidth = config.size * 0.05
      ctx.beginPath()
      ctx.arc(centerX - config.size * 0.2, config.size * 0.45, config.size * 0.1, 0, Math.PI * 2)
      ctx.stroke()

      ctx.beginPath()
      ctx.arc(centerX + config.size * 0.2, config.size * 0.45, config.size * 0.1, 0, Math.PI * 2)
      ctx.stroke()

      this.drawStar(ctx, centerX, config.size * 0.45, 5, config.size * 0.08, config.size * 0.04, config.borderColor || '#FFFFFF')
    }

    const asset = {
      key,
      type: 'buffer',
      data: canvas.toBuffer('image/png'),
      width: config.size,
      height: config.size,
    }

    this.generatedAssets.set(asset.key, asset)
    logger.log(`[AssetGenerator] UI 图标生成完成: ${key}`)
    return asset
  }

  /**
   * 生成所有资源
   */
  generateAllAssets() {
    logger.log('[AssetGenerator] 开始生成所有游戏资源...')

    const allAssets = []

    // 生成骰子
    allAssets.push(...this.generateDiceFaces())
    allAssets.push(this.generateDiceSelected())
    allAssets.push(this.generateDiceLocked())

    // 生成敌人占位符
    allAssets.push(
      this.generateEnemyPlaceholder('enemy_goblin', {
        type: 'circle',
        size: 64,
        color: '#8B4513',
        borderColor: '#654321',
      })
    )

    allAssets.push(
      this.generateEnemyPlaceholder('enemy_goblin_elite', {
        type: 'circle',
        size: 80,
        color: '#FF6347',
        borderColor: '#CD5C5C',
      })
    )

    allAssets.push(
      this.generateEnemyPlaceholder('enemy_goblin_boss', {
        type: 'rectangle',
        size: 96,
        color: '#DC143C',
        borderColor: '#8B0000',
      })
    )

    // 生成背景
    allAssets.push(
      this.generateBackground('menu_bg', {
        width: 1920,
        height: 1080,
        gradientType: 'linear',
        colors: ['#1a1a2e', '#16213e', '#0f3460'],
        direction: 'vertical',
      })
    )

    allAssets.push(
      this.generateBackground('battle_bg_chapter1', {
        width: 1920,
        height: 1080,
        gradientType: 'linear',
        colors: ['#2d3436', '#636e72'],
        direction: 'diagonal',
      })
    )

    allAssets.push(
      this.generateBackground('battle_bg_chapter2', {
        width: 1920,
        height: 1080,
        gradientType: 'linear',
        colors: ['#6c5ce7', '#a29bfe'],
        direction: 'horizontal',
      })
    )

    allAssets.push(
      this.generateBackground('talent_bg', {
        width: 1920,
        height: 1080,
        gradientType: 'radial',
        colors: ['#0c0c0c', '#1a1a1a', '#2d2d2d'],
      })
    )

    allAssets.push(
      this.generateBackground('settings_bg', {
        width: 1920,
        height: 1080,
        gradientType: 'linear',
        colors: ['#2c3e50', '#34495e'],
        direction: 'vertical',
      })
    )

    // 生成 UI 图标
    allAssets.push(
      this.generateUIIcon('btn_talent', {
        type: 'button',
        size: 64,
        color: '#3498db',
        borderColor: '#2980b9',
      })
    )

    allAssets.push(
      this.generateUIIcon('btn_settings', {
        type: 'settings',
        size: 64,
        color: '#95a5a6',
        borderColor: '#7f8c8d',
      })
    )

    allAssets.push(
      this.generateUIIcon('ui_badge_normal', {
        type: 'achievement',
        size: 48,
        color: '#f39c12',
        borderColor: '#e67e22',
      })
    )

    allAssets.push(
      this.generateUIIcon('ui_badge_elite', {
        type: 'achievement',
        size: 48,
        color: '#9b59b6',
        borderColor: '#8e44ad',
      })
    )

    allAssets.push(
      this.generateUIIcon('ui_badge_boss', {
        type: 'achievement',
        size: 48,
        color: '#e74c3c',
        borderColor: '#c0392b',
      })
    )

    logger.log(`[AssetGenerator] 所有资源生成完成，共 ${allAssets.length} 个`)
    return allAssets
  }

  /**
   * 保存资源为文件
   */
  saveAssetsToFile(outputDir = 'src/assets/generated') {
    logger.log(`[AssetGenerator] 开始保存资源到目录: ${outputDir}`)

    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true })
      logger.log(`[AssetGenerator] 创建目录: ${outputDir}`)
    }

    for (const [key, asset] of this.generatedAssets) {
      const filePath = path.join(outputDir, `${key}.png`)
      fs.writeFileSync(filePath, asset.data)
      logger.log(`[AssetGenerator] 保存资源: ${filePath}`)
    }

    logger.log(`[AssetGenerator] 资源保存完成，共 ${this.generatedAssets.size} 个文件`)
  }

  /**
   * 获取所有生成的资源
   */
  getAllAssets() {
    return Array.from(this.generatedAssets.values())
  }

  /**
   * 清除所有生成的资源
   */
  clearAssets() {
    this.generatedAssets.clear()
    logger.log('[AssetGenerator] 已清除所有生成的资源')
  }
}

/**
 * 主函数
 */
async function main() {
  console.log('========================================')
  console.log('开始生成游戏美术资源')
  console.log('========================================')

  try {
    const generator = new AssetGenerator()

    // 生成所有资源
    const assets = generator.generateAllAssets()

    console.log('\n========================================')
    console.log('资源生成完成！')
    console.log('========================================')
    console.log(`总共生成: ${assets.length} 个资源`)
    console.log('\n资源列表:')

    // 按类型分类显示
    const diceAssets = assets.filter(a => a.key.startsWith('dice_'))
    const enemyAssets = assets.filter(a => a.key.startsWith('enemy_'))
    const bgAssets = assets.filter(a => a.key.includes('_bg'))
    const uiAssets = assets.filter(a => a.key.startsWith('btn_') || a.key.startsWith('ui_'))

    console.log(`\n骰子资源 (${diceAssets.length} 个):`)
    diceAssets.forEach(asset => {
      console.log(`  - ${asset.key} (${asset.width}x${asset.height})`)
    })

    console.log(`\n敌人资源 (${enemyAssets.length} 个):`)
    enemyAssets.forEach(asset => {
      console.log(`  - ${asset.key} (${asset.width}x${asset.height})`)
    })

    console.log(`\n背景资源 (${bgAssets.length} 个):`)
    bgAssets.forEach(asset => {
      console.log(`  - ${asset.key} (${asset.width}x${asset.height})`)
    })

    console.log(`\nUI图标资源 (${uiAssets.length} 个):`)
    uiAssets.forEach(asset => {
      console.log(`  - ${asset.key} (${asset.width}x${asset.height})`)
    })

    console.log('\n========================================')
    console.log('保存资源到文件...')
    console.log('========================================')

    // 保存资源到文件
    generator.saveAssetsToFile('src/assets/generated')

    console.log('\n========================================')
    console.log('所有操作完成！')
    console.log('========================================')
    console.log('资源已保存到: src/assets/generated/')
    console.log('可以在游戏中直接使用这些资源')
  } catch (error) {
    logger.error('资源生成失败:', error)
    process.exit(1)
  }
}

// 运行主函数
main()

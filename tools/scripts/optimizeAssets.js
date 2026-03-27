const sharp = require('sharp')
const fs = require('fs')
const path = require('path')

class AssetOptimizer {
  constructor() {
    this.sourceDir = path.join(__dirname, '../../assets/source')
    this.outputDir = path.join(__dirname, '../../assets')
    this.imageDir = path.join(this.outputDir, 'images')
    this.ensureOutputDirs()
  }

  ensureOutputDirs() {
    const dirs = [
      this.imageDir,
      path.join(this.imageDir, 'heroes'),
      path.join(this.imageDir, 'items'),
      path.join(this.imageDir, 'ui'),
      path.join(this.imageDir, 'backgrounds'),
      path.join(this.outputDir, 'audio'),
      path.join(this.outputDir, 'fonts')
    ]

    dirs.forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true })
      }
    })
  }

  async optimizeAll() {
    console.log('开始优化美术资源...')
    
    if (!fs.existsSync(this.sourceDir)) {
      console.log('源资源目录不存在，创建示例资源...')
      await this.createSampleAssets()
      return
    }

    await this.optimizeImages()
    await this.generateSpritesheets()
    
    console.log('美术资源优化完成！')
  }

  async optimizeImages() {
    const processDir = async (dir, targetDir) => {
      if (!fs.existsSync(dir)) return

      const files = fs.readdirSync(dir)
      const imageFiles = files.filter(file => 
        /\.(png|jpg|jpeg|webp)$/i.test(file)
      )

      for (const file of imageFiles) {
        const inputPath = path.join(dir, file)
        const outputPath = path.join(targetDir, file)
        
        try {
          await this.optimizeImage(inputPath, outputPath)
          console.log(`✓ 优化成功: ${file}`)
        } catch (error) {
          console.error(`✗ 优化失败: ${file}`, error.message)
        }
      }
    }

    await processDir(
      path.join(this.sourceDir, 'heroes'),
      path.join(this.imageDir, 'heroes')
    )
    await processDir(
      path.join(this.sourceDir, 'items'),
      path.join(this.imageDir, 'items')
    )
    await processDir(
      path.join(this.sourceDir, 'ui'),
      path.join(this.imageDir, 'ui')
    )
    await processDir(
      path.join(this.sourceDir, 'backgrounds'),
      path.join(this.imageDir, 'backgrounds')
    )
  }

  async optimizeImage(inputPath, outputPath) {
    const image = sharp(inputPath)
    const metadata = await image.metadata()

    let transform = image

    if (metadata.width > 1024) {
      transform = transform.resize(1024, null, {
        fit: 'inside',
        withoutEnlargement: true
      })
    }

    await transform
      .png({ quality: 85, compressionLevel: 9 })
      .toFile(outputPath)
  }

  async generateSpritesheets() {
    const spritesheetConfig = {
      heroes: {
        frameWidth: 64,
        frameHeight: 64,
        border: 2
      },
      items: {
        frameWidth: 32,
        frameHeight: 32,
        border: 1
      }
    }

    for (const [type, config] of Object.entries(spritesheetConfig)) {
      const sourceDir = path.join(this.sourceDir, type, 'frames')
      if (!fs.existsSync(sourceDir)) continue

      const files = fs.readdirSync(sourceDir)
        .filter(file => /\.(png|jpg|jpeg)$/i.test(file))
        .sort()

      if (files.length === 0) continue

      await this.createSpritesheet(sourceDir, files, type, config)
    }
  }

  async createSpritesheet(sourceDir, files, type, config) {
    const { frameWidth, frameHeight, border } = config
    const cols = Math.ceil(Math.sqrt(files.length))
    const rows = Math.ceil(files.length / cols)

    const totalWidth = cols * (frameWidth + border * 2)
    const totalHeight = rows * (frameHeight + border * 2)

    const composites = []

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const inputPath = path.join(sourceDir, file)
      
      const col = i % cols
      const row = Math.floor(i / cols)
      const x = col * (frameWidth + border * 2) + border
      const y = row * (frameHeight + border * 2) + border

      const image = sharp(inputPath)
        .resize(frameWidth, frameHeight, { fit: 'cover' })

      composites.push({
        input: await image.toBuffer(),
        left: x,
        top: y
      })
    }

    const outputPath = path.join(
      this.imageDir,
      type,
      `${type}_spritesheet.png`
    )

    await sharp({
      create: {
        width: totalWidth,
        height: totalHeight,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      }
    })
      .composite(composites)
      .png()
      .toFile(outputPath)

    console.log(`✓ 生成精灵图: ${type}_spritesheet.png`)
  }

  async createSampleAssets() {
    await this.createSampleHeroImages()
    await this.createSampleItemImages()
    await this.createSampleUI()
    await this.createSampleBackground()
    
    console.log('示例美术资源已创建')
  }

  async createSampleHeroImages() {
    const heroColors = [
      { name: 'warrior', color: '#e74c3c' },
      { name: 'mage', color: '#3498db' },
      { name: 'archer', color: '#2ecc71' },
      { name: 'tank', color: '#9b59b6' }
    ]

    for (const hero of heroColors) {
      const svg = `
        <svg width="64" height="64" xmlns="http://www.w3.org/2000/svg">
          <rect width="64" height="64" fill="${hero.color}" rx="8"/>
          <circle cx="32" cy="24" r="12" fill="#fff"/>
          <rect x="20" y="40" width="24" height="20" fill="#fff" rx="4"/>
        </svg>
      `

      const outputPath = path.join(this.imageDir, 'heroes', `${hero.name}.png`)
      await sharp(Buffer.from(svg))
        .png()
        .toFile(outputPath)
    }
  }

  async createSampleItemImages() {
    const itemColors = [
      { name: 'potion_hp', color: '#e74c3c' },
      { name: 'potion_attack', color: '#f39c12' },
      { name: 'potion_defense', color: '#3498db' },
      { name: 'book_exp', color: '#9b59b6' }
    ]

    for (const item of itemColors) {
      const svg = `
        <svg width="32" height="32" xmlns="http://www.w3.org/2000/svg">
          <rect width="32" height="32" fill="${item.color}" rx="4"/>
          <circle cx="16" cy="16" r="8" fill="#fff"/>
        </svg>
      `

      const outputPath = path.join(this.imageDir, 'items', `${item.name}.png`)
      await sharp(Buffer.from(svg))
        .png()
        .toFile(outputPath)
    }
  }

  async createSampleUI() {
    const uiElements = [
      { name: 'button_normal', color: '#4a90e2' },
      { name: 'button_hover', color: '#357abd' },
      { name: 'panel', color: '#2d2d2d' },
      { name: 'progress_bg', color: '#333333' },
      { name: 'progress_fill', color: '#4a90e2' }
    ]

    for (const ui of uiElements) {
      const svg = `
        <svg width="100" height="40" xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="40" fill="${ui.color}" rx="4"/>
        </svg>
      `

      const outputPath = path.join(this.imageDir, 'ui', `${ui.name}.png`)
      await sharp(Buffer.from(svg))
        .png()
        .toFile(outputPath)
    }
  }

  async createSampleBackground() {
    const svg = `
      <svg width="750" height="1334" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#1a1a2e;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#16213e;stop-opacity:1" />
          </linearGradient>
        </defs>
        <rect width="750" height="1334" fill="url(#bg)"/>
      </svg>
    `

    const outputPath = path.join(this.imageDir, 'backgrounds', 'main.png')
    await sharp(Buffer.from(svg))
      .png()
      .toFile(outputPath)
  }
}

const optimizer = new AssetOptimizer()
optimizer.optimizeAll().catch(console.error)
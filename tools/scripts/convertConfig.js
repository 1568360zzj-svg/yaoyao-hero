const XLSX = require('xlsx')
const fs = require('fs')
const path = require('path')

class ConfigConverter {
  constructor() {
    this.configDir = path.join(__dirname, '../../configs')
    this.outputDir = path.join(__dirname, '../../assets/config')
    this.ensureOutputDir()
  }

  ensureOutputDir() {
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true })
    }
  }

  convertAll() {
    console.log('开始转换配置表...')
    
    if (!fs.existsSync(this.configDir)) {
      console.log('配置表目录不存在，创建示例配置...')
      this.createSampleConfigs()
      return
    }

    const files = fs.readdirSync(this.configDir)
    const excelFiles = files.filter(file => 
      file.endsWith('.xlsx') || file.endsWith('.xls')
    )

    if (excelFiles.length === 0) {
      console.log('没有找到Excel配置文件，创建示例配置...')
      this.createSampleConfigs()
      return
    }

    const gameConfig = {
      version: '1.0.0',
      tables: {},
      assets: {},
      ui: {}
    }

    excelFiles.forEach(file => {
      const filePath = path.join(this.configDir, file)
      const tableName = path.basename(file, path.extname(file))
      
      try {
        const data = this.convertExcelToJson(filePath)
        gameConfig.tables[tableName] = data
        console.log(`✓ 转换成功: ${tableName}`)
      } catch (error) {
        console.error(`✗ 转换失败: ${tableName}`, error.message)
      }
    })

    this.generateAssetConfig(gameConfig)
    this.generateUIConfig(gameConfig)
    this.saveGameConfig(gameConfig)
    
    console.log('配置表转换完成！')
  }

  convertExcelToJson(filePath) {
    const workbook = XLSX.readFile(filePath)
    const sheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[sheetName]
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { raw: false })
    
    return jsonData.map(row => {
      const processedRow = {}
      for (const [key, value] of Object.entries(row)) {
        processedRow[key] = this.parseValue(value)
      }
      return processedRow
    })
  }

  parseValue(value) {
    if (value === undefined || value === null || value === '') {
      return null
    }

    const numValue = Number(value)
    if (!isNaN(numValue) && value.trim() !== '') {
      return numValue
    }

    const boolValue = value.toLowerCase()
    if (boolValue === 'true' || boolValue === 'false') {
      return boolValue === 'true'
    }

    if (value.startsWith('[') && value.endsWith(']')) {
      try {
        return JSON.parse(value)
      } catch {
        return value
      }
    }

    return value
  }

  generateAssetConfig(gameConfig) {
    const heroTable = gameConfig.tables.heroes || []
    const itemTable = gameConfig.tables.items || []
    
    gameConfig.assets = {
      images: {},
      spritesheets: {},
      audio: {}
    }

    heroTable.forEach(hero => {
      if (hero.icon) {
        gameConfig.assets.images[`hero_${hero.id}`] = {
          path: `/assets/images/heroes/${hero.icon}`
        }
      }
      if (hero.sprite) {
        gameConfig.assets.spritesheets[`hero_${hero.id}_sprite`] = {
          path: `/assets/images/heroes/${hero.sprite}`,
          frameWidth: hero.frameWidth || 64,
          frameHeight: hero.frameHeight || 64
        }
      }
    })

    itemTable.forEach(item => {
      if (item.icon) {
        gameConfig.assets.images[`item_${item.id}`] = {
          path: `/assets/images/items/${item.icon}`
        }
      }
    })
  }

  generateUIConfig(gameConfig) {
    gameConfig.ui = {
      mainMenu: {
        title: {
          text: '英雄摇一摇',
          x: 375,
          y: 200,
          style: {
            fontSize: '64px',
            color: '#ffffff'
          }
        },
        buttons: [
          {
            id: 'start',
            text: '开始游戏',
            x: 375,
            y: 600,
            width: 300,
            height: 80
          },
          {
            id: 'settings',
            text: '设置',
            x: 375,
            y: 750,
            width: 300,
            height: 80
          }
        ]
      },
      game: {
        elements: {
          score: {
            type: 'text',
            x: 20,
            y: 20,
            template: '分数: {value}'
          },
          timer: {
            type: 'text',
            x: 375,
            y: 50,
            template: '时间: {value}s'
          }
        }
      }
    }
  }

  saveGameConfig(gameConfig) {
    const configPath = path.join(this.outputDir, 'gameConfig.json')
    fs.writeFileSync(configPath, JSON.stringify(gameConfig, null, 2), 'utf-8')
    console.log(`✓ 游戏配置已保存: ${configPath}`)
  }

  createSampleConfigs() {
    if (!fs.existsSync(this.configDir)) {
      fs.mkdirSync(this.configDir, { recursive: true })
    }

    this.createHeroConfig()
    this.createItemConfig()
    this.createGameConfig()
    
    console.log('示例配置已创建，请编辑 configs/ 目录下的Excel文件')
  }

  createHeroConfig() {
    const heroes = [
      { id: 1, name: '战士', type: '近战', hp: 100, attack: 20, defense: 15, icon: 'warrior.png', sprite: 'warrior_sheet.png', frameWidth: 64, frameHeight: 64 },
      { id: 2, name: '法师', type: '远程', hp: 60, attack: 35, defense: 5, icon: 'mage.png', sprite: 'mage_sheet.png', frameWidth: 64, frameHeight: 64 },
      { id: 3, name: '射手', type: '远程', hp: 70, attack: 30, defense: 8, icon: 'archer.png', sprite: 'archer_sheet.png', frameWidth: 64, frameHeight: 64 },
      { id: 4, name: '坦克', type: '近战', hp: 150, attack: 10, defense: 25, icon: 'tank.png', sprite: 'tank_sheet.png', frameWidth: 64, frameHeight: 64 }
    ]

    const worksheet = XLSX.utils.json_to_sheet(heroes)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Heroes')
    
    const filePath = path.join(this.configDir, 'heroes.xlsx')
    XLSX.writeFile(workbook, filePath)
    console.log(`✓ 创建示例: ${filePath}`)
  }

  createItemConfig() {
    const items = [
      { id: 1, name: '生命药水', type: 'consumable', effect: 'heal', value: 30, icon: 'potion_hp.png' },
      { id: 2, name: '攻击药水', type: 'consumable', effect: 'buff_attack', value: 10, duration: 10, icon: 'potion_attack.png' },
      { id: 3, name: '防御药水', type: 'consumable', effect: 'buff_defense', value: 5, duration: 10, icon: 'potion_defense.png' },
      { id: 4, name: '经验书', type: 'consumable', effect: 'exp', value: 100, icon: 'book_exp.png' }
    ]

    const worksheet = XLSX.utils.json_to_sheet(items)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Items')
    
    const filePath = path.join(this.configDir, 'items.xlsx')
    XLSX.writeFile(workbook, filePath)
    console.log(`✓ 创建示例: ${filePath}`)
  }

  createGameConfig() {
    const gameSettings = [
      { key: 'maxLevel', value: 100, description: '最大等级' },
      { key: 'baseExp', value: 100, description: '基础经验值' },
      { key: 'expMultiplier', value: 1.5, description: '经验倍率' },
      { key: 'maxHeroes', value: 6, description: '最大英雄数量' },
      { key: 'battleTime', value: 60, description: '战斗时间（秒）' },
      { key: 'shakeThreshold', value: 15, description: '摇一摇触发阈值' }
    ]

    const worksheet = XLSX.utils.json_to_sheet(gameSettings)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'GameSettings')
    
    const filePath = path.join(this.configDir, 'gameSettings.xlsx')
    XLSX.writeFile(workbook, filePath)
    console.log(`✓ 创建示例: ${filePath}`)
  }
}

const converter = new ConfigConverter()
converter.convertAll()
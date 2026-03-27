/**
 * 占位符生成器
 * 使用Phaser内置图形生成临时占位符，替代真实美术资源
 */
import { Scene } from 'phaser'
import { logger } from './Logger'
import {
  PlaceholderType,
  PlaceholderConfig,
  getPlaceholderConfig,
  shouldUseRealAsset,
  getRealAssetKey,
} from '@config/placeholder.config'

/**
 * 生成的占位符信息
 */
export interface PlaceholderInfo {
  type: PlaceholderType
  name: string
  description: string
  gameObject: Phaser.GameObjects.GameObject
  config: PlaceholderConfig
}

/**
 * 占位符生成器类
 */
export class PlaceholderGenerator {
  private scene: Scene
  private generatedPlaceholders: Map<string, PlaceholderInfo> = new Map()

  constructor(scene: Scene) {
    this.scene = scene
    logger.log('PlaceholderGenerator initialized')
  }

  /**
   * 生成占位符
   * @param type 占位符类型
   * @param x X坐标
   * @param y Y坐标
   * @param customConfig 自定义配置（可选，会覆盖默认配置）
   * @returns 生成的游戏对象
   */
  public generate(
    type: PlaceholderType,
    x: number,
    y: number,
    customConfig?: Partial<PlaceholderConfig>
  ): Phaser.GameObjects.GameObject {
    const config = getPlaceholderConfig(type)
    const finalConfig = { ...config, ...customConfig }

    logger.log(`Generating placeholder: ${type} at (${x}, ${y})`)

    let gameObject: Phaser.GameObjects.GameObject

    switch (finalConfig.shape) {
      case 'circle':
        gameObject = this.createCircle(x, y, finalConfig)
        break
      case 'rectangle':
        gameObject = this.createRectangle(x, y, finalConfig)
        break
      case 'rounded_rect':
        gameObject = this.createRoundedRectangle(x, y, finalConfig)
        break
      case 'triangle':
        gameObject = this.createTriangle(x, y, finalConfig)
        break
      case 'diamond':
        gameObject = this.createDiamond(x, y, finalConfig)
        break
      default:
        gameObject = this.createRectangle(x, y, finalConfig)
    }

    // 添加文本标签
    if (finalConfig.text) {
      this.addText(gameObject, finalConfig)
    }

    // 保存生成的占位符信息
    const placeholderInfo: PlaceholderInfo = {
      type,
      name: finalConfig.name,
      description: finalConfig.description,
      gameObject,
      config: finalConfig,
    }
    this.generatedPlaceholders.set(`${type}_${x}_${y}`, placeholderInfo)

    logger.log(`Placeholder generated: ${type} (${finalConfig.name})`)

    return gameObject
  }

  /**
   * 创建圆形占位符
   */
  private createCircle(
    x: number,
    y: number,
    config: PlaceholderConfig
  ): Phaser.GameObjects.GameObject {
    const radius = config.radius || 50
    const circle = this.scene.add.circle(x, y, radius, config.fillColor)

    if (config.strokeColor && config.strokeWidth) {
      circle.setStrokeStyle(config.strokeWidth, config.strokeColor)
    }

    return circle
  }

  /**
   * 创建矩形占位符
   */
  private createRectangle(
    x: number,
    y: number,
    config: PlaceholderConfig
  ): Phaser.GameObjects.GameObject {
    const width = config.width || 100
    const height = config.height || 100
    const rect = this.scene.add.rectangle(x, y, width, height, config.fillColor)

    if (config.strokeColor && config.strokeWidth) {
      rect.setStrokeStyle(config.strokeWidth, config.strokeColor)
    }

    return rect
  }

  /**
   * 创建圆角矩形占位符
   */
  private createRoundedRectangle(
    x: number,
    y: number,
    config: PlaceholderConfig
  ): Phaser.GameObjects.GameObject {
    const width = config.width || 100
    const height = config.height || 100
    const radius = config.radius || 10

    // 使用Graphics绘制圆角矩形
    const graphics = this.scene.add.graphics()
    graphics.fillStyle(config.fillColor)

    if (config.strokeColor && config.strokeWidth) {
      graphics.lineStyle(config.strokeWidth, config.strokeColor)
    }

    // 绘制圆角矩形
    graphics.fillRoundedRect(x - width / 2, y - height / 2, width, height, radius)

    if (config.strokeColor && config.strokeWidth) {
      graphics.strokeRoundedRect(x - width / 2, y - height / 2, width, height, radius)
    }

    return graphics
  }

  /**
   * 创建三角形占位符
   */
  private createTriangle(
    x: number,
    y: number,
    config: PlaceholderConfig
  ): Phaser.GameObjects.GameObject {
    const size = config.width || 100

    // 创建三角形路径
    const triangle = new Phaser.Geom.Triangle(
      x, y - size / 2, // 顶点
      x - size / 2, y + size / 2, // 左下
      x + size / 2, y + size / 2 // 右下
    )

    const graphics = this.scene.add.graphics()
    graphics.fillStyle(config.fillColor)

    if (config.strokeColor && config.strokeWidth) {
      graphics.lineStyle(config.strokeWidth, config.strokeColor)
    }

    graphics.fillTriangle(triangle.x1, triangle.y1, triangle.x2, triangle.y2, triangle.x3, triangle.y3)

    if (config.strokeColor && config.strokeWidth) {
      graphics.strokeTriangle(triangle.x1, triangle.y1, triangle.x2, triangle.y2, triangle.x3, triangle.y3)
    }

    return graphics
  }

  /**
   * 创建菱形占位符
   */
  private createDiamond(
    x: number,
    y: number,
    config: PlaceholderConfig
  ): Phaser.GameObjects.GameObject {
    const width = config.width || 100
    const height = config.height || 100

    // 创建菱形路径
    const graphics = this.scene.add.graphics()
    graphics.fillStyle(config.fillColor)

    if (config.strokeColor && config.strokeWidth) {
      graphics.lineStyle(config.strokeWidth, config.strokeColor)
    }

    // 绘制菱形
    const path = new Phaser.Curves.Path(x, y - height / 2)
    path.lineTo(x + width / 2, y)
    path.lineTo(x, y + height / 2)
    path.lineTo(x - width / 2, y)
    path.closePath()

    graphics.fillPoints(path.points, true)

    if (config.strokeColor && config.strokeWidth) {
      graphics.strokePoints(path.points, true)
    }

    return graphics
  }

  /**
   * 添加文本标签
   */
  private addText(
    gameObject: Phaser.GameObjects.GameObject,
    config: PlaceholderConfig
  ): void {
    if (!config.text) return

    const x = gameObject.x
    const y = gameObject.y

    const text = this.scene.add.text(
      x,
      y,
      config.text,
      {
        fontSize: `${config.fontSize || 24}px`,
        color: `#${config.textColor?.toString(16).padStart(6, '0') || 'ffffff'}`,
        fontStyle: 'bold',
      }
    )
    text.setOrigin(0.5)
  }

  /**
   * 生成骰子占位符
   * @param index 骰子索引
   * @param x X坐标
   * @param y Y坐标
   * @param value 骰子点数
   * @param isSelected 是否选中
   * @param isLocked 是否锁定
   * @returns 骰子游戏对象
   */
  public generateDice(
    index: number,
    x: number,
    y: number,
    value: number = 1,
    isSelected: boolean = false,
    isLocked: boolean = false
  ): Phaser.GameObjects.Container {
    logger.log(`Generating dice placeholder: index=${index}, value=${value}`)

    // 创建容器
    const container = this.scene.add.container(x, y)

    // 骰子背景
    const config = getPlaceholderConfig(PlaceholderType.DICE)
    const diceSize = config.width || 80
    const radius = config.radius || 10

    // 根据状态调整颜色
    let fillColor = config.fillColor
    let strokeColor = config.strokeColor

    if (isLocked) {
      fillColor = 0xFF6B6B // 锁定显示红色
      strokeColor = 0xE57373
    } else if (isSelected) {
      fillColor = 0x4ECDC4 // 选中显示青色
      strokeColor = 0x26A69A
    }

    const graphics = this.scene.add.graphics()
    graphics.fillStyle(fillColor)
    graphics.lineStyle(2, strokeColor || 0x5a5a8e)
    graphics.fillRoundedRect(-diceSize / 2, -diceSize / 2, diceSize, diceSize, radius)
    graphics.strokeRoundedRect(-diceSize / 2, -diceSize / 2, diceSize, diceSize, radius)

    container.add(graphics)

    // 骰子点数
    const text = this.scene.add.text(0, 0, value.toString(), {
      fontSize: `${config.fontSize || 36}px`,
      color: `#${config.textColor?.toString(16).padStart(6, '0') || 'ffffff'}`,
      fontStyle: 'bold',
    })
    text.setOrigin(0.5)
    container.add(text)

    // 设置交互
    container.setSize(diceSize, diceSize)
    container.setInteractive({ useHandCursor: true })
    container.setData('diceIndex', index)

    logger.log(`Dice placeholder generated: index=${index}`)

    return container
  }

  /**
   * 生成敌人占位符
   * @param type 敌人类型
   * @param x X坐标
   * @param y Y坐标
   * @param name 敌人名称
   * @returns 敌人游戏对象
   */
  public generateEnemy(
    type: 'normal' | 'elite' | 'boss',
    x: number,
    y: number,
    name: string
  ): Phaser.GameObjects.Container {
    logger.log(`Generating enemy placeholder: type=${type}, name=${name}`)

    // 创建容器
    const container = this.scene.add.container(x, y)

    // 根据类型选择配置
    let placeholderType: PlaceholderType
    switch (type) {
      case 'boss':
        placeholderType = PlaceholderType.BOSS
        break
      case 'elite':
        placeholderType = PlaceholderType.ELITE
        break
      default:
        placeholderType = PlaceholderType.ENEMY
    }

    const config = getPlaceholderConfig(placeholderType)
    const radius = config.radius || 50

    // 敌人头像
    const circle = this.scene.add.circle(0, 0, radius, config.fillColor)
    if (config.strokeColor && config.strokeWidth) {
      circle.setStrokeStyle(config.strokeWidth, config.strokeColor)
    }
    container.add(circle)

    // 敌人名称
    const text = this.scene.add.text(0, -radius - 20, name, {
      fontSize: `${config.fontSize || 18}px`,
      color: `#${config.textColor?.toString(16).padStart(6, '0') || 'ffffff'}`,
      fontStyle: 'bold',
    })
    text.setOrigin(0.5)
    container.add(text)

    logger.log(`Enemy placeholder generated: type=${type}, name=${name}`)

    return container
  }

  /**
   * 生成进度条占位符
   * @param type 进度条类型
   * @param x X坐标
   * @param y Y坐标
   * @param width 宽度
   * @param height 高度
   * @param percent 进度百分比 (0-1)
   * @returns 进度条游戏对象
   */
  public generateProgressBar(
    type: PlaceholderType,
    x: number,
    y: number,
    width: number,
    height: number,
    percent: number = 1.0
  ): Phaser.GameObjects.Graphics {
    logger.log(`Generating progress bar: type=${type}, percent=${percent}`)

    const config = getPlaceholderConfig(type)
    const graphics = this.scene.add.graphics()

    // 绘制背景
    graphics.fillStyle(0x333333)
    graphics.fillRect(0, 0, width, height)

    // 绘制进度
    graphics.fillStyle(config.fillColor)
    graphics.fillRect(0, 0, width * Math.max(0, Math.min(1, percent)), height)

    // 绘制边框
    if (config.strokeColor && config.strokeWidth) {
      graphics.lineStyle(config.strokeWidth, config.strokeColor)
      graphics.strokeRect(0, 0, width, height)
    }

    logger.log(`Progress bar generated: type=${type}`)

    return graphics
  }

  /**
   * 生成按钮占位符
   * @param text 按钮文本
   * @param x X坐标
   * @param y Y坐标
   * @param width 宽度
   * @param height 高度
   * @param onClick 点击回调
   * @returns 按钮游戏对象
   */
  public generateButton(
    text: string,
    x: number,
    y: number,
    width: number,
    height: number,
    onClick?: () => void
  ): Phaser.GameObjects.Container {
    logger.log(`Generating button: text=${text}`)

    // 创建容器
    const container = this.scene.add.container(x, y)

    const config = getPlaceholderConfig(PlaceholderType.BUTTON)
    const radius = config.radius || 10

    // 按钮背景
    const graphics = this.scene.add.graphics()
    graphics.fillStyle(config.fillColor)
    graphics.lineStyle(2, config.strokeColor || 0x388E3C)
    graphics.fillRoundedRect(-width / 2, -height / 2, width, height, radius)
    graphics.strokeRoundedRect(-width / 2, -height / 2, width, height, radius)

    container.add(graphics)

    // 按钮文本
    const buttonText = this.scene.add.text(0, 0, text, {
      fontSize: `${config.fontSize || 32}px`,
      color: `#${config.textColor?.toString(16).padStart(6, '0') || 'ffffff'}`,
      fontStyle: 'bold',
    })
    buttonText.setOrigin(0.5)
    container.add(buttonText)

    // 设置交互
    container.setSize(width, height)
    container.setInteractive({ useHandCursor: true })

    // 添加悬停效果
    container.on('pointerover', () => {
      graphics.clear()
      graphics.fillStyle(0x66BB6A) // 悬停颜色
      graphics.lineStyle(2, config.strokeColor || 0x388E3C)
      graphics.fillRoundedRect(-width / 2, -height / 2, width, height, radius)
      graphics.strokeRoundedRect(-width / 2, -height / 2, width, height, radius)
    })

    container.on('pointerout', () => {
      graphics.clear()
      graphics.fillStyle(config.fillColor)
      graphics.lineStyle(2, config.strokeColor || 0x388E3C)
      graphics.fillRoundedRect(-width / 2, -height / 2, width, height, radius)
      graphics.strokeRoundedRect(-width / 2, -height / 2, width, height, radius)
    })

    // 添加点击事件
    if (onClick) {
      container.on('pointerdown', onClick)
    }

    logger.log(`Button generated: text=${text}`)

    return container
  }

  /**
   * 生成材质图标占位符
   * @param materialType 材质类型
   * @param x X坐标
   * @param y Y坐标
   * @returns 材质图标游戏对象
   */
  public generateMaterialIcon(
    materialType: string,
    x: number,
    y: number
  ): Phaser.GameObjects.Container {
    logger.log(`Generating material icon: type=${materialType}`)

    // 创建容器
    const container = this.scene.add.container(x, y)

    // 根据材质类型选择配置
    let placeholderType: PlaceholderType
    switch (materialType) {
      case 'IRON':
        placeholderType = PlaceholderType.MATERIAL_IRON
        break
      case 'STEEL':
        placeholderType = PlaceholderType.MATERIAL_STEEL
        break
      case 'COPPER':
        placeholderType = PlaceholderType.MATERIAL_COPPER
        break
      case 'SILVER':
        placeholderType = PlaceholderType.MATERIAL_SILVER
        break
      case 'GOLD':
        placeholderType = PlaceholderType.MATERIAL_GOLD
        break
      case 'DARK':
        placeholderType = PlaceholderType.MATERIAL_DARK
        break
      default:
        placeholderType = PlaceholderType.MATERIAL_IRON
    }

    const config = getPlaceholderConfig(placeholderType)
    const radius = config.radius || 30

    // 材质图标背景
    const circle = this.scene.add.circle(0, 0, radius, config.fillColor)
    if (config.strokeColor && config.strokeWidth) {
      circle.setStrokeStyle(config.strokeWidth, config.strokeColor)
    }
    container.add(circle)

    // 材质文本
    if (config.text) {
      const text = this.scene.add.text(0, 0, config.text, {
        fontSize: `${config.fontSize || 14}px`,
        color: `#${config.textColor?.toString(16).padStart(6, '0') || 'ffffff'}`,
        fontStyle: 'bold',
      })
      text.setOrigin(0.5)
      container.add(text)
    }

    logger.log(`Material icon generated: type=${materialType}`)

    return container
  }

  /**
   * 清理所有生成的占位符
   */
  public cleanup(): void {
    logger.log('Cleaning up all placeholders...')

    this.generatedPlaceholders.forEach((info, key) => {
      if (info.gameObject && info.gameObject.destroy) {
        info.gameObject.destroy()
      }
    })

    this.generatedPlaceholders.clear()

    logger.log('All placeholders cleaned up')
  }

  /**
   * 获取生成的占位符信息
   * @param type 占位符类型
   * @param x X坐标
   * @param y Y坐标
   * @returns 占位符信息
   */
  public getPlaceholderInfo(
    type: PlaceholderType,
    x: number,
    y: number
  ): PlaceholderInfo | undefined {
    return this.generatedPlaceholders.get(`${type}_${x}_${y}`)
  }

  /**
   * 获取所有生成的占位符信息
   * @returns 占位符信息数组
   */
  public getAllPlaceholderInfo(): PlaceholderInfo[] {
    return Array.from(this.generatedPlaceholders.values())
  }

  /**
   * 检查是否应该使用真实资源
   * @param type 占位符类型
   * @returns 是否使用真实资源
   */
  public shouldUseRealAsset(type: PlaceholderType): boolean {
    return shouldUseRealAsset(type)
  }

  /**
   * 获取真实资源的key
   * @param type 占位符类型
   * @returns 真实资源key
   */
  public getRealAssetKey(type: PlaceholderType): string | undefined {
    return getRealAssetKey(type)
  }
}

export default PlaceholderGenerator

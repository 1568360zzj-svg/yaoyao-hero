/**
 * 验证脚本 - 检查所有配置文件和数据结构
 */

import * as fs from 'fs'
import * as path from 'path'

const CONFIG_DIR = path.join(__dirname, '../src/config')
const TYPES_FILE = path.join(__dirname, '../src/types/DataTypes.ts')

interface ValidationResult {
  file: string
  valid: boolean
  error?: string
}

function validateJSONFile(filePath: string): ValidationResult {
  try {
    const content = fs.readFileSync(filePath, 'utf-8')
    const data = JSON.parse(content)
    return { file: path.basename(filePath), valid: true }
  } catch (error) {
    return { file: path.basename(filePath), valid: false, error: (error as Error).message }
  }
}

function validateTypesFile(filePath: string): ValidationResult {
  try {
    const content = fs.readFileSync(filePath, 'utf-8')
    if (content.includes('export interface') && content.includes('BattleState')) {
      return { file: path.basename(filePath), valid: true }
    }
    return { file: path.basename(filePath), valid: false, error: 'Missing required interfaces' }
  } catch (error) {
    return { file: path.basename(filePath), valid: false, error: (error as Error).message }
  }
}

console.log('=== 配置文件和数据结构验证 ===\n')

const configFiles = [
  'stage_config.json',
  'enemy_config.json',
  'skill_config.json',
  'pattern_config.json',
  'material_config.json',
  'enchant_config.json',
  'talent_config.json',
  'upgrade_config.json',
  'assets.config.json'
]

console.log('1. 验证配置文件...')
let allValid = true

configFiles.forEach((fileName) => {
  const filePath = path.join(CONFIG_DIR, fileName)
  const result = validateJSONFile(filePath)
  
  if (result.valid) {
    console.log(`  ✓ ${result.file}`)
  } else {
    console.log(`  ✗ ${result.file}: ${result.error}`)
    allValid = false
  }
})

console.log('\n2. 验证数据结构文件...')
const typesResult = validateTypesFile(TYPES_FILE)

if (typesResult.valid) {
  console.log(`  ✓ ${typesResult.file}`)
} else {
  console.log(`  ✗ ${typesResult.file}: ${typesResult.error}`)
  allValid = false
}

console.log('\n3. 验证配置文件内容...')

try {
  const stageConfig = JSON.parse(fs.readFileSync(path.join(CONFIG_DIR, 'stage_config.json'), 'utf-8'))
  console.log(`  ✓ stage_config.json 包含 ${stageConfig.length} 个关卡`)  
  const enemyConfig = JSON.parse(fs.readFileSync(path.join(CONFIG_DIR, 'enemy_config.json'), 'utf-8'))
  console.log(`  ✓ enemy_config.json 包含 ${enemyConfig.length} 个敌人`)  
  const skillConfig = JSON.parse(fs.readFileSync(path.join(CONFIG_DIR, 'skill_config.json'), 'utf-8'))
  console.log(`  ✓ skill_config.json 包含 ${skillConfig.length} 个技能`)  
  const patternConfig = JSON.parse(fs.readFileSync(path.join(CONFIG_DIR, 'pattern_config.json'), 'utf-8'))
  console.log(`  ✓ pattern_config.json 包含 ${patternConfig.length} 个骰型`)  
  const materialConfig = JSON.parse(fs.readFileSync(path.join(CONFIG_DIR, 'material_config.json'), 'utf-8'))
  console.log(`  ✓ material_config.json 包含 ${materialConfig.length} 种材质`)  
  const enchantConfig = JSON.parse(fs.readFileSync(path.join(CONFIG_DIR, 'enchant_config.json'), 'utf-8'))
  console.log(`  ✓ enchant_config.json 包含 ${enchantConfig.length} 种附魔`)  
  const talentConfig = JSON.parse(fs.readFileSync(path.join(CONFIG_DIR, 'talent_config.json'), 'utf-8'))
  console.log(`  ✓ talent_config.json 包含 ${talentConfig.length} 个天赋`)  
  const upgradeConfig = JSON.parse(fs.readFileSync(path.join(CONFIG_DIR, 'upgrade_config.json'), 'utf-8'))
  console.log(`  ✓ upgrade_config.json 包含 ${upgradeConfig.upgrade_pools.length} 个升级池`)  
  const assetsConfig = JSON.parse(fs.readFileSync(path.join(CONFIG_DIR, 'assets.config.json'), 'utf-8'))
  console.log(`  ✓ assets.config.json 包含 ${assetsConfig.scenes.length} 个场景`)  
} catch (error) {
  console.log(`  ✗ 配置文件内容验证失败: ${(error as Error).message}`)
  allValid = false
}

console.log('\n=== 验证结果 ===')

if (allValid) {
  console.log('✓ 所有配置文件和数据结构验证通过！')
  process.exit(0)
} else {
  console.log('✗ 部分验证失败，请检查错误信息')
  process.exit(1)
}

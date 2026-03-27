/**
 * 单元测试：配置文件加载
 * 测试所有配置文件的加载和验证
 */

import { describe, it, expect } from 'vitest'

describe('配置文件加载测试', () => {
  describe('stage_config.json', () => {
    it('应该正确加载关卡配置', async () => {
      const stageConfig = await import('../src/config/stage_config.json')
      expect(stageConfig).toBeDefined()
      expect(Array.isArray(stageConfig.default)).toBe(true)
      expect(stageConfig.default.length).toBeGreaterThan(0)
    })

    it('关卡配置应该包含所有必需字段', async () => {
      const stageConfig = await import('../src/config/stage_config.json')
      const firstStage = stageConfig.default[0]

      expect(firstStage).toHaveProperty('stage_id')
      expect(firstStage).toHaveProperty('stage_name')
      expect(firstStage).toHaveProperty('stage_type')
      expect(firstStage).toHaveProperty('chapter')
      expect(firstStage).toHaveProperty('level')
      expect(firstStage).toHaveProperty('player_max_hp')
      expect(firstStage).toHaveProperty('max_round')
      expect(firstStage).toHaveProperty('waves')
    })

    it('关卡类型应该是有效的', async () => {
      const stageConfig = await import('../src/config/stage_config.json')
      const validTypes = ['NORMAL', 'ELITE', 'BOSS']

      stageConfig.default.forEach((stage: any) => {
        expect(validTypes).toContain(stage.stage_type)
      })
    })

    it('波次配置应该有效', async () => {
      const stageConfig = await import('../src/config/stage_config.json')
      const firstStage = stageConfig.default[0]
      const firstWave = firstStage.waves[0]

      expect(firstWave).toHaveProperty('wave_index')
      expect(firstWave).toHaveProperty('enemies')
      expect(Array.isArray(firstWave.enemies)).toBe(true)
      expect(firstWave.enemies[0]).toHaveProperty('enemy_id')
      expect(firstWave.enemies[0]).toHaveProperty('count')
    })
  })

  describe('enemy_config.json', () => {
    it('应该正确加载敌人配置', async () => {
      const enemyConfig = await import('../src/config/enemy_config.json')
      expect(enemyConfig).toBeDefined()
      expect(Array.isArray(enemyConfig.default)).toBe(true)
      expect(enemyConfig.default.length).toBe(47)
    })

    it('敌人配置应该包含所有必需字段', async () => {
      const enemyConfig = await import('../src/config/enemy_config.json')
      const firstEnemy = enemyConfig.default[0]

      expect(firstEnemy).toHaveProperty('enemy_id')
      expect(firstEnemy).toHaveProperty('enemy_name')
      expect(firstEnemy).toHaveProperty('enemy_type')
      expect(firstEnemy).toHaveProperty('hp')
      expect(firstEnemy).toHaveProperty('max_hp')
      expect(firstEnemy).toHaveProperty('attack')
      expect(firstEnemy).toHaveProperty('defense')
      expect(firstEnemy).toHaveProperty('speed')
      expect(firstEnemy).toHaveProperty('attack_interval')
      expect(firstEnemy).toHaveProperty('attack_range')
      expect(firstEnemy).toHaveProperty('sprite')
      expect(firstEnemy).toHaveProperty('scale')
      expect(firstEnemy).toHaveProperty('reward_gold')
      expect(firstEnemy).toHaveProperty('reward_exp')
      expect(firstEnemy).toHaveProperty('skills')
    })

    it('敌人类型应该是有效的', async () => {
      const enemyConfig = await import('../src/config/enemy_config.json')
      const validTypes = ['NORMAL', 'ELITE', 'BOSS']

      enemyConfig.default.forEach((enemy: any) => {
        expect(validTypes).toContain(enemy.enemy_type)
      })
    })

    it('敌人属性值应该是合理的', async () => {
      const enemyConfig = await import('../src/config/enemy_config.json')

      enemyConfig.default.forEach((enemy: any) => {
        expect(enemy.hp).toBeGreaterThan(0)
        expect(enemy.max_hp).toBeGreaterThan(0)
        expect(enemy.attack).toBeGreaterThanOrEqual(0)
        expect(enemy.defense).toBeGreaterThanOrEqual(0)
        expect(enemy.speed).toBeGreaterThan(0)
        expect(enemy.attack_interval).toBeGreaterThan(0)
        expect(enemy.attack_range).toBeGreaterThan(0)
        expect(enemy.scale).toBeGreaterThan(0)
        expect(enemy.reward_gold).toBeGreaterThanOrEqual(0)
        expect(enemy.reward_exp).toBeGreaterThanOrEqual(0)
      })
    })
  })

  describe('skill_config.json', () => {
    it('应该正确加载技能配置', async () => {
      const skillConfig = await import('../src/config/skill_config.json')
      expect(skillConfig).toBeDefined()
      expect(Array.isArray(skillConfig.default)).toBe(true)
      expect(skillConfig.default.length).toBe(28)
    })

    it('技能配置应该包含所有必需字段', async () => {
      const skillConfig = await import('../src/config/skill_config.json')
      const firstSkill = skillConfig.default[0]

      expect(firstSkill).toHaveProperty('skill_id')
      expect(firstSkill).toHaveProperty('skill_name')
      expect(firstSkill).toHaveProperty('skill_type')
      expect(firstSkill).toHaveProperty('skill_category')
      expect(firstSkill).toHaveProperty('description')
      expect(firstSkill).toHaveProperty('icon')
      expect(firstSkill).toHaveProperty('target_type')
      expect(firstSkill).toHaveProperty('range')
    })

    it('技能类型应该是有效的', async () => {
      const skillConfig = await import('../src/config/skill_config.json')
      const validTypes = ['ATTACK', 'DEFENSE', 'SUPPORT', 'SPECIAL']

      skillConfig.default.forEach((skill: any) => {
        expect(validTypes).toContain(skill.skill_type)
      })
    })

    it('技能属性值应该是合理的', async () => {
      const skillConfig = await import('../src/config/skill_config.json')

      skillConfig.default.forEach((skill: any) => {
        expect(skill.cooldown).toBeGreaterThanOrEqual(0)
        expect(skill.mana_cost).toBeGreaterThanOrEqual(0)
        expect(skill.range).toBeGreaterThanOrEqual(0)
      })
    })
  })

  describe('pattern_config.json', () => {
    it('应该正确加载骰型配置', async () => {
      const patternConfig = await import('../src/config/pattern_config.json')
      expect(patternConfig).toBeDefined()
      expect(Array.isArray(patternConfig.default)).toBe(true)
      expect(patternConfig.default.length).toBe(11)
    })

    it('骰型配置应该包含所有必需字段', async () => {
      const patternConfig = await import('../src/config/pattern_config.json')
      const firstPattern = patternConfig.default[0]

      expect(firstPattern).toHaveProperty('pattern_id')
      expect(firstPattern).toHaveProperty('pattern_name')
      expect(firstPattern).toHaveProperty('pattern_type')
      expect(firstPattern).toHaveProperty('description')
      expect(firstPattern).toHaveProperty('icon')
      expect(firstPattern).toHaveProperty('required_dice')
      expect(firstPattern).toHaveProperty('damage_multiplier')
      expect(firstPattern).toHaveProperty('effect')
      expect(firstPattern).toHaveProperty('rarity')
    })

    it('骰型类型应该是有效的', async () => {
      const patternConfig = await import('../src/config/pattern_config.json')
      const validTypes = ['BASIC', 'ADVANCED', 'SPECIAL']

      patternConfig.default.forEach((pattern: any) => {
        expect(validTypes).toContain(pattern.pattern_type)
      })
    })

    it('稀有度应该是有效的', async () => {
      const patternConfig = await import('../src/config/pattern_config.json')
      const validRarities = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY']

      patternConfig.default.forEach((pattern: any) => {
        expect(validRarities).toContain(pattern.rarity)
      })
    })
  })

  describe('material_config.json', () => {
    it('应该正确加载材质配置', async () => {
      const materialConfig = await import('../src/config/material_config.json')
      expect(materialConfig).toBeDefined()
      expect(Array.isArray(materialConfig.default)).toBe(true)
      expect(materialConfig.default.length).toBe(6)
    })

    it('材质配置应该包含所有必需字段', async () => {
      const materialConfig = await import('../src/config/material_config.json')
      const firstMaterial = materialConfig.default[0]

      expect(firstMaterial).toHaveProperty('material_id')
      expect(firstMaterial).toHaveProperty('material_name')
      expect(firstMaterial).toHaveProperty('material_type')
      expect(firstMaterial).toHaveProperty('rarity')
      expect(firstMaterial).toHaveProperty('base_damage')
      expect(firstMaterial).toHaveProperty('base_defense')
      expect(firstMaterial).toHaveProperty('base_health')
      expect(firstMaterial).toHaveProperty('description')
      expect(firstMaterial).toHaveProperty('icon')
      expect(firstMaterial).toHaveProperty('color')
      expect(firstMaterial).toHaveProperty('drop_rate')
    })

    it('材质稀有度应该是有效的', async () => {
      const materialConfig = await import('../src/config/material_config.json')
      const validRarities = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY']

      materialConfig.default.forEach((material: any) => {
        expect(validRarities).toContain(material.rarity)
      })
    })

    it('材质掉落率应该在0-1之间', async () => {
      const materialConfig = await import('../src/config/material_config.json')

      materialConfig.default.forEach((material: any) => {
        expect(material.drop_rate).toBeGreaterThanOrEqual(0)
        expect(material.drop_rate).toBeLessThanOrEqual(1)
      })
    })
  })

  describe('enchant_config.json', () => {
    it('应该正确加载附魔配置', async () => {
      const enchantConfig = await import('../src/config/enchant_config.json')
      expect(enchantConfig).toBeDefined()
      expect(Array.isArray(enchantConfig.default)).toBe(true)
      expect(enchantConfig.default.length).toBe(12)
    })

    it('附魔配置应该包含所有必需字段', async () => {
      const enchantConfig = await import('../src/config/enchant_config.json')
      const firstEnchant = enchantConfig.default[0]

      expect(firstEnchant).toHaveProperty('enchant_id')
      expect(firstEnchant).toHaveProperty('enchant_name')
      expect(firstEnchant).toHaveProperty('enchant_type')
      expect(firstEnchant).toHaveProperty('rarity')
      expect(firstEnchant).toHaveProperty('description')
      expect(firstEnchant).toHaveProperty('icon')
      expect(firstEnchant).toHaveProperty('color')
      expect(firstEnchant).toHaveProperty('max_level')
      expect(firstEnchant).toHaveProperty('level_bonus')
    })

    it('附魔类型应该是有效的', async () => {
      const enchantConfig = await import('../src/config/enchant_config.json')
      const validTypes = ['OFFENSE', 'DEFENSE', 'UTILITY', 'ELEMENTAL']

      enchantConfig.default.forEach((enchant: any) => {
        expect(validTypes).toContain(enchant.enchant_type)
      })
    })

    it('附魔最大等级应该是正数', async () => {
      const enchantConfig = await import('../src/config/enchant_config.json')

      enchantConfig.default.forEach((enchant: any) => {
        expect(enchant.max_level).toBeGreaterThan(0)
      })
    })
  })

  describe('talent_config.json', () => {
    it('应该正确加载天赋配置', async () => {
      const talentConfig = await import('../src/config/talent_config.json')
      expect(talentConfig).toBeDefined()
      expect(Array.isArray(talentConfig.default)).toBe(true)
      expect(talentConfig.default.length).toBe(27)
    })

    it('天赋配置应该包含所有必需字段', async () => {
      const talentConfig = await import('../src/config/talent_config.json')
      const firstTalent = talentConfig.default[0]

      expect(firstTalent).toHaveProperty('talent_id')
      expect(firstTalent).toHaveProperty('talent_name')
      expect(firstTalent).toHaveProperty('talent_branch')
      expect(firstTalent).toHaveProperty('tier')
      expect(firstTalent).toHaveProperty('max_level')
      expect(firstTalent).toHaveProperty('description')
      expect(firstTalent).toHaveProperty('icon')
      expect(firstTalent).toHaveProperty('effects')
      expect(firstTalent).toHaveProperty('requirements')
      expect(firstTalent).toHaveProperty('cost')
    })

    it('天赋分支应该是有效的', async () => {
      const talentConfig = await import('../src/config/talent_config.json')
      const validBranches = ['FORTUNE', 'COMBAT', 'MATERIAL']

      talentConfig.default.forEach((talent: any) => {
        expect(validBranches).toContain(talent.talent_branch)
      })
    })

    it('天赋层数应该是正数', async () => {
      const talentConfig = await import('../src/config/talent_config.json')

      talentConfig.default.forEach((talent: any) => {
        expect(talent.tier).toBeGreaterThan(0)
        expect(talent.max_level).toBeGreaterThan(0)
        expect(talent.cost).toBeGreaterThan(0)
      })
    })
  })

  describe('upgrade_config.json', () => {
    it('应该正确加载升级配置', async () => {
      const upgradeConfig = await import('../src/config/upgrade_config.json')
      expect(upgradeConfig).toBeDefined()
      expect(upgradeConfig).toHaveProperty('upgrade_pools')
      expect(Array.isArray(upgradeConfig.default.upgrade_pools)).toBe(true)
      expect(upgradeConfig.default.upgrade_pools.length).toBeGreaterThan(0)
    })

    it('升级池应该包含所有必需字段', async () => {
      const upgradeConfig = await import('../src/config/upgrade_config.json')
      const firstPool = upgradeConfig.default.upgrade_pools[0]

      expect(firstPool).toHaveProperty('pool_id')
      expect(firstPool).toHaveProperty('pool_name')
      expect(firstPool).toHaveProperty('pool_type')
      expect(firstPool).toHaveProperty('description')
      expect(firstPool).toHaveProperty('options')
      expect(Array.isArray(firstPool.options)).toBe(true)
    })

    it('升级选项应该包含所有必需字段', async () => {
      const upgradeConfig = await import('../src/config/upgrade_config.json')
      const firstPool = upgradeConfig.default.upgrade_pools[0]
      const firstOption = firstPool.options[0]

      expect(firstOption).toHaveProperty('option_id')
      expect(firstOption).toHaveProperty('option_name')
      expect(firstOption).toHaveProperty('option_type')
      expect(firstOption).toHaveProperty('icon')
      expect(firstOption).toHaveProperty('rarity')
      expect(firstOption).toHaveProperty('weight')
      expect(firstOption).toHaveProperty('effect')
    })

    it('升级选项类型应该是有效的', async () => {
      const upgradeConfig = await import('../src/config/upgrade_config.json')
      const validTypes = ['STAT', 'MATERIAL', 'ENCHANT', 'SPECIAL']

      upgradeConfig.default.upgrade_pools.forEach((pool: any) => {
        pool.options.forEach((option: any) => {
          expect(validTypes).toContain(option.option_type)
        })
      })
    })

    it('升级选项权重应该是正数', async () => {
      const upgradeConfig = await import('../src/config/upgrade_config.json')

      upgradeConfig.default.upgrade_pools.forEach((pool: any) => {
        pool.options.forEach((option: any) => {
          expect(option.weight).toBeGreaterThan(0)
        })
      })
    })
  })

  describe('assets.config.json', () => {
    it('应该正确加载资源配置', async () => {
      const assetsConfig = await import('../src/config/assets.config.json')
      expect(assetsConfig).toBeDefined()
      expect(assetsConfig).toHaveProperty('priorityAssets')
      expect(assetsConfig).toHaveProperty('scenes')
    })

    it('资源配置应该包含优先资源', async () => {
      const assetsConfig = await import('../src/config/assets.config.json')
      expect(Array.isArray(assetsConfig.default.priorityAssets)).toBe(true)
      expect(assetsConfig.default.priorityAssets.length).toBeGreaterThan(0)
    })

    it('资源配置应该包含场景资源', async () => {
      const assetsConfig = await import('../src/config/assets.config.json')
      expect(Array.isArray(assetsConfig.default.scenes)).toBe(true)
      expect(assetsConfig.default.scenes.length).toBeGreaterThan(0)
    })

    it('资源项应该包含所有必需字段', async () => {
      const assetsConfig = await import('../src/config/assets.config.json')
      const firstAsset = assetsConfig.default.priorityAssets[0]

      expect(firstAsset).toHaveProperty('key')
      expect(firstAsset).toHaveProperty('path')
      expect(firstAsset).toHaveProperty('type')
    })

    it('资源类型应该是有效的', async () => {
      const assetsConfig = await import('../src/config/assets.config.json')
      const validTypes = ['IMAGE', 'SPRITESHEET', 'AUDIO', 'ATLAS']

      const checkAssetType = (assets: any[]) => {
        assets.forEach((asset: any) => {
          expect(validTypes).toContain(asset.type)
        })
      }

      checkAssetType(assetsConfig.default.priorityAssets)
      assetsConfig.default.scenes.forEach((scene: any) => {
        checkAssetType(scene.assets)
      })
    })
  })
})

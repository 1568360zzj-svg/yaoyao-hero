import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig(({ mode }) => {
  const isProduction = mode === 'production'

  return {
    plugins: [],
    server: {
      port: 3000,
      open: true,
      host: true,
    },
    build: {
      outDir: 'dist',
      assetsDir: 'assets',
      sourcemap: mode === 'development',
      // 优化压缩算法配置
      minify: 'esbuild',
      // esbuild 压缩选项
      esbuild: {
        // 生产环境启用更激进的压缩
        minifyIdentifiers: isProduction,
        minifySyntax: isProduction,
        minifyWhitespace: isProduction,
        // Tree Shaking: 移除未使用的代码
        treeShaking: true,
        // 保留类名（避免某些框架的问题）
        keepNames: false,
      },
      // 配置 chunk 大小限制（单位：KB）
      chunkSizeWarningLimit: 500,
      // 禁用 CSS 代码分割（避免 html-inline-proxy 缓存问题）
      cssCodeSplit: false,
      emptyOutDir: true,
      // 设置目标浏览器
      target: 'es2015',
      // 生产环境额外优化
      reportCompressedSize: isProduction,
      // 启用 CSS 压缩
      cssMinify: isProduction,
      rollupOptions: {
        output: {
          // 更细粒度的代码分割策略
          manualChunks: (id) => {
            // 第三方库分割
            if (id.includes('node_modules')) {
              if (id.includes('phaser')) {
                return 'vendor-phaser'
              }
              return 'vendor-other'
            }

            // 场景分割 - 每个场景独立 chunk
            if (id.includes('/scenes/')) {
              if (id.includes('BootScene')) return 'scene-boot'
              if (id.includes('MenuScene')) return 'scene-menu'
              if (id.includes('BattleScene')) return 'scene-battle'
              if (id.includes('TalentScene')) return 'scene-talent'
              if (id.includes('SettingsScene')) return 'scene-settings'
              if (id.includes('SceneTransitionTestScene')) return 'scene-transition'
              if (id.includes('AudioTestScene')) return 'scene-audio-test'
              return 'scene-base'
            }

            // 管理器分割 - 按功能分组
            if (id.includes('/managers/')) {
              if (id.includes('SceneManager') || id.includes('ScreenManager')) {
                return 'manager-scene'
              }
              if (id.includes('AudioManager')) return 'manager-audio'
              if (id.includes('AssetManager')) return 'manager-asset'
              if (id.includes('EventManager')) return 'manager-event'
              if (id.includes('LanguageManager') || id.includes('LocalizationManager')) {
                return 'manager-language'
              }
              if (id.includes('AdManager') || id.includes('IAPManager')) {
                return 'manager-monetization'
              }
              return 'manager-base'
            }

            // 战斗系统分割 - 按子系统分组
            if (id.includes('/systems/')) {
              // 核心战斗系统
              if (id.includes('BattleFSM') || id.includes('BattleStateMachine')) {
                return 'system-battle-fsm'
              }
              if (id.includes('DiceSystem') || id.includes('DiceRollManager') || id.includes('DiceExtensionSystem')) {
                return 'system-dice'
              }
              if (id.includes('RollSystem') || id.includes('PatternSystem') || id.includes('PatternMatcher')) {
                return 'system-roll'
              }
              if (id.includes('DamageCalculator') || id.includes('CriticalSystem')) {
                return 'system-damage'
              }
              if (id.includes('WaveManager') || id.includes('WaveSystem')) {
                return 'system-wave'
              }
              if (id.includes('EnemyAI')) return 'system-ai'

              // 战斗效果系统
              if (id.includes('MaterialSystem') || id.includes('MaterialEffectHandler')) {
                return 'system-material'
              }
              if (id.includes('EnchantSystem') || id.includes('CombatEnhancementSystem')) {
                return 'system-enchant'
              }
              if (id.includes('ShieldSystem')) return 'system-shield'
              if (id.includes('EconomySystem')) return 'system-economy'
              if (id.includes('EnvironmentSystem')) return 'system-environment'

              // 辅助系统
              if (id.includes('BattleLogSystem') || id.includes('BattleUtilitySystem')) {
                return 'system-battle-utility'
              }
              if (id.includes('BattleSettlement') || id.includes('BattleSettlementSystem')) {
                return 'system-settlement'
              }
              if (id.includes('TalentSystem') || id.includes('UpgradeSystem') || id.includes('LevelSystem')) {
                return 'system-progression'
              }
              if (id.includes('PseudoRandomSystem')) return 'system-random'

              return 'system-base'
            }

            // 配置文件分割
            if (id.includes('/config/')) {
              return 'config'
            }

            // 工具类分割
            if (id.includes('/utils/')) {
              return 'utils'
            }

            // 类型定义分割
            if (id.includes('/types/')) {
              return 'types'
            }

            // 默认返回 undefined，让 Rollup 自动处理
            return undefined
          },
          // 优化 chunk 文件名
          chunkFileNames: 'assets/js/[name]-[hash].js',
          entryFileNames: 'assets/js/[name]-[hash].js',
          assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
        },
      },
    },
    optimizeDeps: {
      include: ['phaser'],
      exclude: [],
    },
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src'),
        '@scenes': resolve(__dirname, 'src/scenes'),
        '@managers': resolve(__dirname, 'src/managers'),
        '@components': resolve(__dirname, 'src/components'),
        '@systems': resolve(__dirname, 'src/systems'),
        '@config': resolve(__dirname, 'src/config'),
        '@utils': resolve(__dirname, 'src/utils'),
        '@assets': resolve(__dirname, 'src/assets'),
        '@types': resolve(__dirname, 'src/types'),
      },
    },
    define: {
      __APP_VERSION__: JSON.stringify('1.0.0'),
    },
  }
})

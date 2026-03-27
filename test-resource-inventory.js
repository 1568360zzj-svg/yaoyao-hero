/**
 * 免费可商用游戏美术资源清单测试
 * 项目：英雄摇一摇 (YaoyaoHero)
 * 生成日期：2026-03-27
 */

console.log('='.repeat(80));
console.log('免费可商用游戏美术资源清单');
console.log('项目：英雄摇一摇 (YaoyaoHero)');
console.log('生成日期：2026-03-27');
console.log('='.repeat(80));
console.log('');

console.log('📦 找到的免费资源平台：');
console.log('-'.repeat(80));

const platforms = [
  {
    name: 'Freepik',
    url: 'https://www.freepik.com',
    description: '提供高质量照片、矢量图像、插图以及PSD文件素材，注册后每天可下载10个免费图片',
    license: 'CUSTOM',
    attributionRequired: true,
    resourceTypes: ['image', 'icon', 'ui'],
    quality: 'high',
  },
  {
    name: 'Mixkit',
    url: 'https://mixkit.co',
    description: '由Envato团队开发，提供免费视频素材、音效和音乐，所有资源均可免费商用，无需标注来源',
    license: 'CC0',
    attributionRequired: false,
    resourceTypes: ['audio', 'ui', 'background'],
    quality: 'high',
  },
  {
    name: 'Pixabay',
    url: 'https://pixabay.com',
    description: '采用CC0协议，提供百万张免费高清图片、矢量图、视频及音频素材，支持商用无需署名',
    license: 'CC0',
    attributionRequired: false,
    resourceTypes: ['image', 'icon', 'background'],
    quality: 'high',
  },
  {
    name: 'Freesound',
    url: 'https://freesound.org',
    description: '提供免费音乐和音效素材，拥有617,687多个音频，提供多种格式包括无损格式',
    license: 'CC0',
    attributionRequired: false,
    resourceTypes: ['audio'],
    quality: 'high',
  },
  {
    name: 'OpenGameArt',
    url: 'https://opengameart.org',
    description: '开源2D/3D资源库，含音效音乐，适合独立游戏开发者',
    license: 'CC0',
    attributionRequired: false,
    resourceTypes: ['image', 'audio', 'sprite'],
    quality: 'high',
  },
  {
    name: 'Kenney Assets',
    url: 'https://kenney.nl/assets',
    description: '免费高质量游戏素材包（UI/角色/道具），CC0许可，来自成熟游戏项目的素材',
    license: 'CC0',
    attributionRequired: false,
    resourceTypes: ['image', 'ui', 'sprite', 'icon'],
    quality: 'high',
  },
  {
    name: 'itch.io',
    url: 'https://itch.io/game-assets',
    description: '独立游戏素材集合，风格多样，很多是免费且非正式出售的作品',
    license: 'CUSTOM',
    attributionRequired: true,
    resourceTypes: ['image', 'audio', 'ui', 'sprite'],
    quality: 'medium',
  },
  {
    name: 'Game-icons.net',
    url: 'https://game-icons.net',
    description: '4000+免费游戏图标，适合游戏开发使用',
    license: 'CC BY',
    attributionRequired: true,
    resourceTypes: ['icon'],
    quality: 'high',
  },
];

platforms.forEach((platform, index) => {
  console.log(`${index + 1}. ${platform.name}`);
  console.log(`   URL: ${platform.url}`);
  console.log(`   授权: ${platform.license}`);
  console.log(`   需要署名: ${platform.attributionRequired ? '是' : '否'}`);
  console.log(`   资源类型: ${platform.resourceTypes.join(', ')}`);
  console.log(`   质量: ${platform.quality}`);
  console.log(`   描述: ${platform.description}`);
  console.log('');
});

console.log('');
console.log('🎯 推荐给骰子战斗游戏的资源：');
console.log('-'.repeat(80));

const recommendedResources = [
  // 骰子图标
  {
    id: 'dice-icons-kenney',
    name: '骰子图标集合',
    platform: 'Kenney Assets',
    type: 'icon',
    url: 'https://kenney.nl/assets/ui-pack',
    license: 'CC0',
    description: '包含各种骰子图标，适合骰子战斗游戏使用',
    suitableFor: ['dice', 'battle', 'ui'],
    tags: ['dice', 'icons', 'ui', 'cc0'],
  },
  {
    id: 'dice-icons-gameicons',
    name: '游戏骰子图标',
    platform: 'Game-icons.net',
    type: 'icon',
    url: 'https://game-icons.net/1x1/delapouite/dice.html',
    license: 'CC BY',
    description: '多种风格的骰子图标，需要署名',
    suitableFor: ['dice', 'battle', 'ui'],
    tags: ['dice', 'icons', 'ui', 'cc-by'],
  },
  // 战斗图标
  {
    id: 'battle-icons-kenney',
    name: '战斗图标包',
    platform: 'Kenney Assets',
    type: 'icon',
    url: 'https://kenney.nl/assets/ui-pack',
    license: 'CC0',
    description: '包含攻击、防御、技能等战斗相关图标',
    suitableFor: ['battle', 'ui', 'skills'],
    tags: ['battle', 'attack', 'defense', 'skills', 'cc0'],
  },
  // 背景和纹理
  {
    id: 'battle-backgrounds-pixabay',
    name: '战斗背景图片',
    platform: 'Pixabay',
    type: 'background',
    url: 'https://pixabay.com/images/search/battle%20background/',
    license: 'CC0',
    description: '各种战斗场景背景图片，无需署名',
    suitableFor: ['battle', 'background', 'menu'],
    tags: ['background', 'battle', 'fantasy', 'cc0'],
  },
  // 音效
  {
    id: 'click-sounds-mixkit',
    name: '点击音效',
    platform: 'Mixkit',
    type: 'audio',
    url: 'https://mixkit.co/free-sound-effects/click/',
    license: 'CC0',
    description: '各种按钮点击和UI交互音效',
    suitableFor: ['ui', 'menu', 'general'],
    tags: ['click', 'ui', 'sfx', 'cc0'],
  },
  {
    id: 'battle-sounds-freesound',
    name: '战斗音效',
    platform: 'Freesound',
    type: 'audio',
    url: 'https://freesound.org/search/?q=battle',
    license: 'CC0',
    description: '攻击、伤害、爆炸等战斗音效',
    suitableFor: ['battle', 'combat', 'damage'],
    tags: ['battle', 'combat', 'attack', 'damage', 'cc0'],
  },
  {
    id: 'victory-sounds-mixkit',
    name: '胜利音效',
    platform: 'Mixkit',
    type: 'audio',
    url: 'https://mixkit.co/free-sound-effects/victory/',
    license: 'CC0',
    description: '胜利和成功相关的音效',
    suitableFor: ['battle', 'victory', 'achievement'],
    tags: ['victory', 'success', 'win', 'cc0'],
  },
  {
    id: 'dice-sounds-freesound',
    name: '骰子音效',
    platform: 'Freesound',
    type: 'audio',
    url: 'https://freesound.org/search/?q=dice+roll',
    license: 'CC0',
    description: '骰子滚动和停止的音效',
    suitableFor: ['dice', 'battle', 'ui'],
    tags: ['dice', 'roll', 'sfx', 'cc0'],
  },
  // UI套件
  {
    id: 'ui-pack-kenney',
    name: 'UI界面包',
    platform: 'Kenney Assets',
    type: 'ui',
    url: 'https://kenney.nl/assets/ui-pack',
    license: 'CC0',
    description: '完整的UI界面元素，包括按钮、面板、进度条等',
    suitableFor: ['menu', 'battle', 'settings', 'talent'],
    tags: ['ui', 'interface', 'buttons', 'panels', 'cc0'],
  },
  // 材质图标
  {
    id: 'material-icons-gameicons',
    name: '材质图标',
    platform: 'Game-icons.net',
    type: 'icon',
    url: 'https://game-icons.net',
    license: 'CC BY',
    description: '铁、钢、铜、银、金、暗黑等材质图标',
    suitableFor: ['battle', 'materials', 'ui'],
    tags: ['materials', 'iron', 'steel', 'gold', 'cc-by'],
  },
];

recommendedResources.forEach((resource, index) => {
  console.log(`${index + 1}. ${resource.name}`);
  console.log(`   平台: ${resource.platform}`);
  console.log(`   类型: ${resource.type}`);
  console.log(`   URL: ${resource.url}`);
  console.log(`   授权: ${resource.license}`);
  console.log(`   适合场景: ${resource.suitableFor.join(', ')}`);
  console.log(`   标签: ${resource.tags.join(', ')}`);
  console.log(`   描述: ${resource.description}`);
  console.log('');
});

console.log('');
console.log('📊 授权类型说明：');
console.log('-'.repeat(80));
console.log('CC0 (Creative Commons Zero):');
console.log('  - 完全免费，无需署名');
console.log('  - 可商用，可修改，可分发');
console.log('  - 最宽松的授权类型');
console.log('');
console.log('CC BY (Creative Commons Attribution):');
console.log('  - 免费使用，但需要署名');
console.log('  - 可商用，可修改，可分发');
console.log('  - 必须注明原作者');
console.log('');
console.log('MIT License:');
console.log('  - 开源软件许可证');
console.log('  - 可商用，可修改，可分发');
console.log('  - 需要保留许可证声明');
console.log('');
console.log('Public Domain:');
console.log('  - 公共领域，无版权限制');
console.log('  - 完全免费使用');
console.log('');

console.log('');
console.log('⚠️ 使用限制和注意事项：');
console.log('-'.repeat(80));
console.log('1. CC0资源：');
console.log('   - 可以自由使用，无需署名');
console.log('   - 可以用于商业项目');
console.log('   - 可以修改和二次创作');
console.log('');
console.log('2. CC BY资源：');
console.log('   - 必须在游戏或文档中注明原作者');
console.log('   - 可以用于商业项目');
console.log('   - 可以修改和二次创作');
console.log('');
console.log('3. Freepik资源：');
console.log('   - 免费用户每天限下载10个文件');
console.log('   - 商用时需要署名（免费账户）');
console.log('   - 建议在游戏关于页面或credits中注明');
console.log('');
console.log('4. Game-icons.net资源：');
console.log('   - 需要署名，可以在游戏credits中注明');
console.log('   - 建议格式："Icons by Game-icons.net"');
console.log('');
console.log('5. 通用建议：');
console.log('   - 下载前仔细阅读每个资源的授权协议');
console.log('   - 保留资源的原始授权信息');
console.log('   - 在游戏credits页面注明使用的资源来源');
console.log('   - 避免直接使用包含受保护品牌标识的资源');
console.log('');

console.log('');
console.log('✅ 推荐优先使用的资源（按重要性排序）：');
console.log('-'.repeat(80));
console.log('1. Kenney Assets - UI界面包（CC0，无需署名）');
console.log('2. Pixabay - 战斗背景图片（CC0，无需署名）');
console.log('3. Mixkit - 点击和胜利音效（CC0，无需署名）');
console.log('4. Freesound - 战斗和骰子音效（CC0，无需署名）');
console.log('5. Game-icons.net - 骰子和战斗图标（CC BY，需署名）');
console.log('');

console.log('='.repeat(80));
console.log('资源清单记录完成');
console.log('='.repeat(80));

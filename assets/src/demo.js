'use strict';
/* ================== 演示数据：默认运动户外类目（12 个 SKU 贯穿 商品/Listing/订单/库存/客服/成本/利润/调研） ================== */
/* 生成器可注入 CB_CONFIG.demoCategory 覆盖商品/竞品/调研文案；SKU 编码 YB-001~012 保持不变以维持各模块强关联。 */

const DEMO_PRODUCTS_BASE = [
  {
    sku: 'YB-001', nameZh: '不锈钢保温运动水壶 32oz', nameEn: 'Insulated Stainless Steel Sports Water Bottle 32oz',
    spec: '950ml / 32oz，口径 5.2cm，高 25cm', material: '304 不锈钢 + 粉末涂层', materialEn: '304 stainless steel, powder-coated',
    weightG: 380, purchaseCny: 28, firstLegCny: 6.5, lastLegCny: 9.0, suggestedPriceUsd: 21.99,
    supplier: '义乌恒达杯业', tone: 'blue', mark: '壶', pop: 0.14,
    sellingZh: ['双层真空保温保冷 24 小时', '食品级 304 不锈钢，无 BPA', '防漏翻盖 + 提手，单手开合', '粉末喷涂防滑耐磨，多色可选', '适配车载杯架与背包侧袋'],
    keywordsZh: ['保温杯', '运动水壶', '大容量', '不漏水', '保温时长'],
    bulletsEn: [
      '24-hour cold retention: double-wall vacuum insulation keeps drinks cold up to 24h and hot up to 12h.',
      'Food-grade 304 stainless steel, BPA-free and built for daily use.',
      'Leak-proof flip lid with carry handle — opens easily with one hand.',
      'Powder-coated finish is sweat-proof, scratch-resistant and non-slip.',
      '32oz capacity fits car cup holders and most backpack side pockets.'
    ],
    keywordsEn: ['insulated water bottle', '32oz sports bottle', 'stainless steel water bottle', 'vacuum flask', 'leakproof water bottle', 'gym water bottle']
  },
  {
    sku: 'YB-002', nameZh: '便携折叠运动水壶 750ml', nameEn: 'Collapsible Soft Flask Water Bottle 750ml',
    spec: '750ml，折叠后高 12cm', material: '食品级 TPU + PP 壶盖', materialEn: 'food-grade TPU, PP cap',
    weightG: 95, purchaseCny: 12.5, firstLegCny: 3.2, lastLegCny: 5.5, suggestedPriceUsd: 9.99,
    supplier: '东莞轻途户外', tone: 'teal', mark: '壶', pop: 0.08,
    sellingZh: ['可折叠收纳，折叠后仅 12cm', '食品级 TPU 无异味，耐 -20℃~100℃', '咬嘴式吸嘴，运动中单手饮水', '宽口设计，方便加冰与清洗', '附挂扣，可挂背包或腰带'],
    keywordsZh: ['折叠水壶', '软水壶', '越野跑', '便携', '运动水壶'],
    bulletsEn: [
      'Folds down to 12cm — rolls up small enough for a running vest or backpack pocket.',
      'Food-grade TPU body, BPA-free, safe from -20°C to 100°C.',
      'Bite valve lets you drink hands-free while running or hiking.',
      'Wide mouth makes filling with ice and cleaning easy.',
      'Carabiner clip attaches to backpacks, belts or bike frames.'
    ],
    keywordsEn: ['collapsible water bottle', 'soft flask', 'foldable water bottle', 'trail running flask', 'TPU water bottle']
  },
  {
    sku: 'YB-003', nameZh: 'TPE 防滑瑜伽垫 6mm', nameEn: 'TPE Non-Slip Yoga Mat 6mm',
    spec: '183×61cm，厚 6mm', material: 'TPE 环保发泡', materialEn: 'eco-friendly TPE foam',
    weightG: 980, purchaseCny: 42, firstLegCny: 9.5, lastLegCny: 12.0, suggestedPriceUsd: 25.99,
    supplier: '南通悦动体育', tone: 'purple', mark: '垫', pop: 0.13,
    sellingZh: ['双面防滑纹理，干湿都稳', '6mm 回弹缓冲，护膝护腕', '无胶水热压工艺，低气味', '附赠背带，卷收便携', '正反双面可用，入门进阶通用'],
    keywordsZh: ['瑜伽垫', 'TPE', '防滑', '6mm', '健身垫'],
    bulletsEn: [
      'Double-sided anti-slip texture keeps you stable on dry and sweaty surfaces.',
      '6mm TPE cushion protects knees and wrists during floor work.',
      'Heat-pressed without glue for low odor indoors.',
      'Carry strap included — roll it up and go.',
      '183×61cm size with reversible sides for yoga, pilates and stretching.'
    ],
    keywordsEn: ['yoga mat', 'TPE yoga mat', 'non slip yoga mat', '6mm yoga mat', 'fitness mat']
  },
  {
    sku: 'YB-004', nameZh: '加厚瑜伽垫 10mm NBR', nameEn: 'Extra Thick NBR Yoga Mat 10mm',
    spec: '183×61cm，厚 10mm', material: 'NBR 高密度发泡', materialEn: 'high-density NBR foam',
    weightG: 1150, purchaseCny: 36, firstLegCny: 9.0, lastLegCny: 12.5, suggestedPriceUsd: 22.99,
    supplier: '南通悦动体育', tone: 'pink', mark: '垫', pop: 0.05,
    sellingZh: ['10mm 加厚，适合初学者与地面运动', '高密度 NBR 回弹好，支撑稳', '防水易清洁，一擦即净', '加宽 61cm，翻身不越界', '附收纳绑带'],
    keywordsZh: ['加厚瑜伽垫', '10mm', 'NBR', '初学者', '健身垫'],
    bulletsEn: [
      '10mm extra-thick NBR foam cushions knees, hips and wrists for beginners.',
      'High-density NBR rebounds well and keeps its shape.',
      'Waterproof surface wipes clean in seconds.',
      '61cm width gives extra room for side-to-side poses.',
      'Carry strap included for easy storage and transport.'
    ],
    keywordsEn: ['thick yoga mat', '10mm yoga mat', 'NBR yoga mat', 'pilates mat', 'exercise mat']
  },
  {
    sku: 'YB-005', nameZh: '乳胶弹力带套装 5条装', nameEn: 'Resistance Bands Set 5 Levels',
    spec: '5 条装，阻力 5–25 lbs', material: '天然乳胶', materialEn: 'natural latex',
    weightG: 260, purchaseCny: 16, firstLegCny: 4.2, lastLegCny: 5.8, suggestedPriceUsd: 12.99,
    supplier: '青岛力健运动', tone: 'orange', mark: '带', pop: 0.10,
    sellingZh: ['5 档阻力，从热身到力量训练全覆盖', '天然乳胶回弹好，不易断裂', '附收纳袋与动作指南', '轻巧便携，居家/出差/户外都能练', '适合臀腿、肩背、拉伸康复训练'],
    keywordsZh: ['弹力带', '阻力带', '乳胶', '居家健身', '套装'],
    bulletsEn: [
      'Five resistance levels (5–25 lbs) cover warm-up, strength and rehab work.',
      'Natural latex bands offer smooth, durable rebound.',
      'Carry pouch and exercise guide included.',
      'Lightweight set for home, travel, gym or outdoor training.',
      'Great for glutes, legs, shoulders, back and stretching.'
    ],
    keywordsEn: ['resistance bands', 'resistance bands set', 'latex workout bands', 'home gym equipment', 'exercise bands']
  },
  {
    sku: 'YB-006', nameZh: '无绳计数跳绳', nameEn: 'Cordless Counting Jump Rope',
    spec: '绳长可调，含长短双绳', material: 'PVC + 钢丝内芯 + ABS 手柄', materialEn: 'PVC cord, steel core, ABS handles',
    weightG: 180, purchaseCny: 9.5, firstLegCny: 2.8, lastLegCny: 4.6, suggestedPriceUsd: 8.99,
    supplier: '义乌跃动体育', tone: 'green', mark: '绳', pop: 0.10,
    sellingZh: ['无绳/有绳双模式，室内也能跳', '手柄 LED 计数，运动数据一目了然', '绳长可调，成人儿童通用', '轴承顺滑不绕绳', '防滑手柄，久跳不累手'],
    keywordsZh: ['跳绳', '无绳跳绳', '计数', '室内健身', '燃脂'],
    bulletsEn: [
      'Dual mode: use cordless indoors or with the rope outdoors.',
      'LED counter on the handles tracks jumps in real time.',
      'Adjustable rope length fits adults and kids.',
      'Smooth bearings prevent tangling and twisting.',
      'Non-slip handles stay comfortable during long sessions.'
    ],
    keywordsEn: ['jump rope', 'cordless jump rope', 'counting jump rope', 'skipping rope', 'fitness rope']
  },
  {
    sku: 'YB-007', nameZh: 'EVA 泡沫轴 33cm', nameEn: 'EVA Foam Roller 33cm',
    spec: '33×14cm', material: 'EVA + PP 内芯', materialEn: 'EVA foam with PP core',
    weightG: 520, purchaseCny: 18, firstLegCny: 5.0, lastLegCny: 6.8, suggestedPriceUsd: 14.99,
    supplier: '东莞轻途户外', tone: 'blue', mark: '轴', pop: 0.07,
    sellingZh: ['狼牙凸点深层放松筋膜', 'EVA 高密度，承重强不变形', '中空内芯，轻便好携带', '适合腿、背、肩颈放松', '附收纳网袋'],
    keywordsZh: ['泡沫轴', '筋膜放松', '狼牙棒', 'EVA', '肌肉放松'],
    bulletsEn: [
      'Multi-zone bumps target tight fascia and deep muscle knots.',
      'High-density EVA holds its shape under heavy use.',
      'Hollow PP core keeps it light enough to carry.',
      'Rolls out legs, back, shoulders and neck after training.',
      'Mesh carry bag included.'
    ],
    keywordsEn: ['foam roller', 'EVA foam roller', 'muscle roller', 'myofascial release', 'fitness roller']
  },
  {
    sku: 'YB-008', nameZh: '运动护膝 一对装', nameEn: 'Sports Knee Support Brace (Pair)',
    spec: '均码，一对装', material: '高弹针织 + 硅胶防滑条', materialEn: 'stretch knit with silicone grip',
    weightG: 140, purchaseCny: 13, firstLegCny: 3.6, lastLegCny: 5.0, suggestedPriceUsd: 11.99,
    supplier: '扬州康护', tone: 'red', mark: '护', pop: 0.05,
    sellingZh: ['硅胶防滑条，运动不移位', '高弹透气针织，久戴不闷', '环绕加压，稳定髌骨', '一对装，左右通用', '适合跑步、深蹲、登山、篮球'],
    keywordsZh: ['护膝', '运动护膝', '跑步护膝', '一对装', '膝盖保护'],
    bulletsEn: [
      'Silicone anti-slip strips keep the brace in place during runs.',
      'Breathable stretch knit stays comfortable for long wear.',
      'Circular compression supports and stabilizes the kneecap.',
      'Sold as a pair — one size fits most, left and right universal.',
      'Suitable for running, squats, hiking, basketball and daily support.'
    ],
    keywordsEn: ['knee brace', 'knee support', 'sports knee sleeve', 'compression knee pad', 'running knee brace']
  },
  {
    sku: 'YB-009', nameZh: '速干运动毛巾', nameEn: 'Quick Dry Sports Towel',
    spec: '80×35cm', material: '超细纤维', materialEn: 'microfiber',
    weightG: 110, purchaseCny: 7.8, firstLegCny: 2.2, lastLegCny: 3.8, suggestedPriceUsd: 7.99,
    supplier: '高阳棉纺', tone: 'teal', mark: '巾', pop: 0.09,
    sellingZh: ['超细纤维速干，吸水快', '轻薄便携，不占包', '附挂扣，可挂背包', '柔软亲肤，不掉毛', '适合健身、跑步、游泳、旅行'],
    keywordsZh: ['运动毛巾', '速干毛巾', '健身毛巾', '吸汗', '便携'],
    bulletsEn: [
      'Microfiber fabric absorbs sweat fast and dries quickly.',
      'Lightweight and compact — takes up almost no bag space.',
      'Hanging loop lets you clip it to a backpack or gym bag.',
      'Soft, lint-free and gentle on skin.',
      'Great for gym, running, swimming, yoga and travel.'
    ],
    keywordsEn: ['sports towel', 'quick dry towel', 'microfiber gym towel', 'sweat towel', 'travel towel']
  },
  {
    sku: 'YB-010', nameZh: '跑步腰包 防水', nameEn: 'Waterproof Running Waist Pack',
    spec: '27×13cm，可放 6.7 寸手机', material: '防水尼龙 + TPU', materialEn: 'water-resistant nylon, TPU',
    weightG: 150, purchaseCny: 11, firstLegCny: 3.0, lastLegCny: 4.5, suggestedPriceUsd: 10.99,
    supplier: '广州途步箱包', tone: 'blue', mark: '包', pop: 0.08,
    sellingZh: ['防泼水尼龙，汗雨天不怕', '贴合腰身不晃动，跑步不坠', '耳机孔 + 反光条，夜跑更安全', '可放手机、钥匙、能量胶', '男女通用，可调节腰带'],
    keywordsZh: ['跑步腰包', '运动腰包', '防水', '手机包', '夜跑'],
    bulletsEn: [
      'Water-resistant nylon keeps your phone and keys dry in light rain and sweat.',
      'Slim, stretch fit stays close to the waist without bouncing.',
      'Earphone port and reflective strip make night runs safer.',
      'Fits phones up to 6.7 inches plus keys and energy gels.',
      'Adjustable belt fits both men and women.'
    ],
    keywordsEn: ['running belt', 'waist pack', 'phone holder running', 'waterproof waist bag', 'sports fanny pack']
  },
  {
    sku: 'YB-011', nameZh: '瑜伽砖 2块装', nameEn: 'Yoga Blocks 2 Pack',
    spec: '23×15×7.5cm，2 块装', material: '高密度 EVA', materialEn: 'high-density EVA',
    weightG: 600, purchaseCny: 14, firstLegCny: 4.0, lastLegCny: 6.2, suggestedPriceUsd: 12.99,
    supplier: '南通悦动体育', tone: 'purple', mark: '砖', pop: 0.03,
    sellingZh: ['高密度 EVA，承重稳不塌', '边缘打磨圆角，防磕碰', '两块装，动作辅助/垫高都够用', '轻便防水，易清洁', '适合瑜伽、普拉提、拉伸'],
    keywordsZh: ['瑜伽砖', 'EVA', '拉伸辅助', '两块装', '普拉提'],
    bulletsEn: [
      'High-density EVA supports body weight without collapsing.',
      'Rounded edges reduce knocks and scratches.',
      'Two blocks per pack — enough for support and height work.',
      'Lightweight and water-resistant, easy to wipe clean.',
      'For yoga, pilates, stretching and studio practice.'
    ],
    keywordsEn: ['yoga blocks', 'EVA yoga block', 'yoga prop', 'stretching block', 'pilates block']
  },
  {
    sku: 'YB-012', nameZh: '冷感运动水杯 600ml', nameEn: 'Cooling Sports Water Bottle 600ml',
    spec: '600ml', material: 'Tritan + 冷感涂层', materialEn: 'Tritan with cooling coating',
    weightG: 130, purchaseCny: 15, firstLegCny: 3.5, lastLegCny: 5.2, suggestedPriceUsd: 11.99,
    supplier: '义乌恒达杯业', tone: 'teal', mark: '杯', pop: 0.08,
    sellingZh: ['冷感涂层，握持久了更清凉', 'Tritan 材质，耐摔无异味', '弹跳盖 + 锁扣，一按即开', '带刻度，方便记录饮水量', '可放冰块，宽口易清洗'],
    keywordsZh: ['冷感水杯', '运动水杯', 'Tritan', '600ml', '健身房'],
    bulletsEn: [
      'Cooling-coated surface feels refreshing during hot workouts.',
      'Tritan body is shatter-resistant and odor-free.',
      'One-touch flip lid with lock keeps the bottle leak-proof.',
      'Measurement marks help you track daily water intake.',
      'Wide mouth fits ice cubes and makes cleaning easy.'
    ],
    keywordsEn: ['cooling water bottle', 'sports water bottle 600ml', 'Tritan bottle', 'gym bottle', 'cold feeling bottle']
  }
];

const DEMO_COMPETITORS_BASE = [
  { surveyId: 's1', name: 'FrostPeak 32oz 真空保温杯', priceCny: 165, rating: 4.7, reviews: 3256, sellingPoints: '保温保冷 24h / 轻量便携 / 防漏', keywords: ['保温时长', '大容量', '不漏水', '轻便'], shipping: 'FBA 美仓发货', badReviews: ['保温一般（约 8 小时后变温）', '杯盖有异味', '涂层易刮花'], imageStyle: '深蓝纯底 + 冰块飞溅场景' },
  { surveyId: 's1', name: 'AquaFlow 运动水壶 750ml', priceCny: 79, rating: 4.6, reviews: 2981, sellingPoints: '轻量便携 / 单手开盖 / 颜色多', keywords: ['轻便', '运动水壶', '防漏', '大容量'], shipping: '国内直发 7–12 天', badReviews: ['壶身偏软', '吸嘴容易进水'], imageStyle: '浅蓝渐变 + 户外跑步场景' },
  { surveyId: 's1', name: 'ThermoGo 大容量保温壶 1200ml', priceCny: 129, rating: 4.5, reviews: 1672, sellingPoints: '大容量 / 保温 18h / 提手', keywords: ['大容量', '保温杯', '车载', '户外'], shipping: '海外仓 3–5 天', badReviews: ['偏重', '放不进杯架'], imageStyle: '白底 + 容量对比图' },
  { surveyId: 's1', name: 'ChillMate 32oz 吸管保温杯', priceCny: 159, rating: 4.4, reviews: 1120, sellingPoints: '吸管双饮 / 防漏 / 提手', keywords: ['吸管杯', '保温杯', '车载', '轻便'], shipping: 'FBA 美仓发货', badReviews: ['吸管难洗', '倒放时易漏水'], imageStyle: '马卡龙色系 + 女生手持' },
  { surveyId: 's1', name: 'TrailSip 运动水壶 600ml', priceCny: 69, rating: 4.3, reviews: 860, sellingPoints: '挤压饮水 / 轻量 / 防摔', keywords: ['运动水壶', '轻便', '挤压', '骑行'], shipping: '国内直发 8–15 天', badReviews: ['有塑料味', '刻度易掉色'], imageStyle: '透明蓝 + 骑行场景' },
  { surveyId: 's1', name: 'PeakDay 智能显示保温杯', priceCny: 199, rating: 4.1, reviews: 540, sellingPoints: '温度显示 / 保温 12h / 触控盖', keywords: ['智能保温杯', '温度显示', '大容量'], shipping: '海外仓 5–7 天', badReviews: ['显示屏易进水', '价格偏高'], imageStyle: '深灰科技感 + 数字温度' },
  { surveyId: 's2', name: 'ZenFlow TPE 瑜伽垫 6mm', priceCny: 189, rating: 4.8, reviews: 4120, sellingPoints: '双面防滑 / 无胶味 / 加宽 68cm', keywords: ['TPE瑜伽垫', '防滑', '加宽', '无味'], shipping: 'FBA 美仓发货', badReviews: ['偏薄（跪膝硌）', '边缘易卷'], imageStyle: '莫兰迪绿 + 体式场景' },
  { surveyId: 's2', name: 'FlexMat 加厚瑜伽垫 10mm', priceCny: 129, rating: 4.6, reviews: 2380, sellingPoints: '加厚回弹 / 送绑带 / 性价比', keywords: ['加厚瑜伽垫', '初学者', 'NBR', '回弹'], shipping: '海外仓 3–5 天', badReviews: ['有轻微胶味', '表面易留指甲印'], imageStyle: '纯白底 + 厚度对比' },
  { surveyId: 's2', name: 'EcoGrip 天然橡胶瑜伽垫', priceCny: 299, rating: 4.7, reviews: 1540, sellingPoints: '天然橡胶 / 干湿防滑 / 环保', keywords: ['天然橡胶', '防滑', '专业', '环保'], shipping: '海外仓 5–7 天', badReviews: ['偏重', '橡胶味初期明显'], imageStyle: '原木色 + 高端质感' },
  { surveyId: 's2', name: 'LiteRoll 旅行瑜伽垫 1.5mm', priceCny: 139, rating: 4.5, reviews: 960, sellingPoints: '可折叠 / 超轻 0.9kg / 便携', keywords: ['旅行瑜伽垫', '折叠', '轻薄', '便携'], shipping: '国内直发 7–12 天', badReviews: ['太薄不护膝', '折痕明显'], imageStyle: '浅灰 + 展开折叠对比' },
  { surveyId: 's2', name: 'PureForm NBR 瑜伽垫', priceCny: 99, rating: 4.3, reviews: 3120, sellingPoints: '便宜大碗 / 加厚 12mm / 多色', keywords: ['NBR瑜伽垫', '加厚', '便宜', '初学者'], shipping: '国内直发 8–15 天', badReviews: ['易划痕', '用久了掉渣'], imageStyle: '糖果色多色拼图' }
];

/* 若生成器注入了自定义类目包，用它覆盖默认商品与竞品；字段缺失时逐项回退到默认，保证强关联不断。 */
function applyDemoCategory() {
  const dc = (typeof CB_CONFIG !== 'undefined' && CB_CONFIG.demoCategory) ? CB_CONFIG.demoCategory : null;
  if (!dc) return { products: DEMO_PRODUCTS_BASE, competitors: DEMO_COMPETITORS_BASE };
  const products = (Array.isArray(dc.products) && dc.products.length === 12)
    ? dc.products.map((p, i) => {
        const b = DEMO_PRODUCTS_BASE[i] || {};
        return Object.assign({}, b, p, {
          sku: b.sku,
          sellingZh: Array.isArray(p.sellingZh) ? p.sellingZh : (b.sellingZh || []),
          keywordsZh: Array.isArray(p.keywordsZh) ? p.keywordsZh : (b.keywordsZh || []),
          bulletsEn: Array.isArray(p.bulletsEn) ? p.bulletsEn : (b.bulletsEn || []),
          keywordsEn: Array.isArray(p.keywordsEn) ? p.keywordsEn : (b.keywordsEn || [])
        });
      })
    : DEMO_PRODUCTS_BASE;
  const competitors = (Array.isArray(dc.competitors) && dc.competitors.length)
    ? dc.competitors.map((c, i) => Object.assign({}, DEMO_COMPETITORS_BASE[i] || {}, c))
    : DEMO_COMPETITORS_BASE;
  return { products: products, competitors: competitors };
}
const DEMO_CAT = applyDemoCategory();
const DEMO_PRODUCTS = DEMO_CAT.products;
const DEMO_COMPETITORS = DEMO_CAT.competitors;

function makeRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function pickWeighted(rng, weights) {
  let sum = 0; weights.forEach(w => { sum += Math.max(0, w); });
  let r = rng() * sum;
  for (let i = 0; i < weights.length; i++) { r -= Math.max(0, weights[i]); if (r <= 0) return i; }
  return weights.length - 1;
}

/* ---------- 自动生成英语 Listing ---------- */
function autoListing(p, platform, site, lang, status, now, overrides) {
  const title = p.nameEn + ' - ' + cap(p.keywordsEn[1] || p.keywordsEn[0]) + ' for Gym, Home & Outdoor';
  const detailShort = p.nameEn + ' (' + p.spec + ') is made with ' + p.materialEn + ' for everyday training. ' + p.bulletsEn[0] + ' ' + p.bulletsEn[2];
  const detailLong = p.nameEn + '\n' + p.spec + ' | ' + p.materialEn + ' | ' + p.weightG + ' g\n\nWhy you will love it:\n' +
    p.bulletsEn.map((b, i) => (i + 1) + '. ' + b).join('\n') +
    '\n\nPackage includes: 1 × ' + p.nameEn + '\nCare: wipe clean with a damp cloth after use and keep dry before storing.';
  const faq = [
    { q: 'What are the exact specifications?', a: p.spec + '; ' + p.materialEn + '; weight ' + p.weightG + ' g.' },
    { q: 'Is it suitable for daily workouts?', a: 'Yes. It is designed for gym, home and outdoor training, and is easy to carry.' },
    { q: 'How do I care for it?', a: 'Wipe clean with a damp cloth after each use and keep it dry before storing.' }
  ];
  const checks = (status === 'published' || status === 'approved') ? [true, true, true, true, true]
    : status === 'pending' ? [true, true, false, true, false]
      : status === 'rejected' ? [true, true, false, false, true] : [true, false, false, false, false];
  return Object.assign({
    id: uid('lst'), sku: p.sku, platform: platform, site: site, lang: lang, title: title,
    bullets: p.bulletsEn.slice(0, 5), detailShort: detailShort, detailLong: detailLong,
    keywords: p.keywordsEn.slice(), faq: faq,
    adCopy: 'Upgrade your training with the ' + p.nameEn + '. Built for daily workouts and easy to carry.',
    imageHints: ['白底主图：产品正面 + 规格标注', '场景图：健身房 / 户外真实使用场景', '细节图：材质与做工特写'],
    kwFunction: p.keywordsEn.slice(0, 2), kwScene: p.keywordsEn.slice(2, 4), kwDiff: p.keywordsEn.slice(4, 6),
    checks: checks, status: status, reviewNote: '', source: 'ai',
    createdAt: fmtT(now - 6 * DAY), updatedAt: fmtT(now - 1.2 * DAY)
  }, overrides || {});
}

/* ---------- 主构建函数 ---------- */
function buildDemoData() {
  const rng = makeRng(20261220);
  const now = Date.now();
  const today0 = dayStart(now);
  const settings = defaultSettings();
  const rates = settings.rates;
  const SITE_CFG = { US: { currency: 'USD', mult: 1, country: '美国', lang: 'en' }, UK: { currency: 'GBP', mult: 0.79, country: '英国', lang: 'en' }, DE: { currency: 'EUR', mult: 0.92, country: '德国', lang: 'de' }, FR: { currency: 'EUR', mult: 0.92, country: '法国', lang: 'fr' }, JP: { currency: 'JPY', mult: 152, country: '日本', lang: 'ja' } };
  const NAMES = {
    US: ['Emily Johnson', 'Michael Smith', 'Ashley Miller', 'David Brown', 'Jessica Davis', 'Daniel Wilson', 'Sarah Moore', 'Matthew Taylor', 'Amanda Anderson', 'Christopher Thomas'],
    UK: ['Olivia Brown', 'James Wilson', 'Charlotte Taylor', 'Harry Clarke', 'Sophie Evans', 'Oliver Wright', 'Emily Hall', 'George Baker'],
    DE: ['Lena Müller', 'Jonas Weber', 'Anna Schmidt', 'Felix Wagner', 'Laura Becker', 'Tim Hoffmann', 'Julia Krüger', 'Max Schulz'],
    FR: ['Camille Martin', 'Louis Dubois', 'Chloé Bernard', 'Hugo Moreau', 'Léa Laurent', 'Thomas Simon', 'Manon Michel', 'Nathan Leroy'],
    JP: ['佐藤 美咲', '鈴木 大輔', '高橋 花子', '田中 翔太', '伊藤 さくら', '渡辺 健太', '山本 結衣', '中村 大和']
  };
  const SITE_CARRIERS = { US: ['UPS', 'USPS'], UK: ['Royal Mail', 'DPD'], DE: ['DHL', 'Hermes'], FR: ['Colissimo', 'Chronopost'], JP: ['Yamato', 'Sagawa'] };
  const TRACK_PREFIX = { US: '1Z', UK: 'RM', DE: 'DHL', FR: 'CO', JP: 'YT' };
  const SHIP_DAYS = { amazon: 2, tiktok: 2, temu: 3, shopify: 3, direct: 3 };
  const PLAT_W = [0.34, 0.20, 0.16, 0.17, 0.13]; // amazon tiktok temu shopify direct
  const PLAT_IDS = ['amazon', 'tiktok', 'temu', 'shopify', 'direct'];
  const SITE_W = {
    amazon: [0.44, 0.18, 0.20, 0.07, 0.11],
    tiktok: [0.58, 0.25, 0.10, 0.07, 0],
    temu: [0.50, 0.15, 0.20, 0.15, 0],
    shopify: [0.40, 0.20, 0.15, 0.15, 0.10],
    direct: [0.35, 0.20, 0.18, 0.17, 0.10]
  };
  const SITE_IDS = ['US', 'UK', 'DE', 'FR', 'JP'];

  function pickName(site) { return NAMES[site][Math.floor(rng() * NAMES[site].length)]; }
  function localPrice(usd, site) {
    const c = SITE_CFG[site], x = usd * c.mult;
    if (c.currency === 'JPY') return Math.max(100, Math.round(x / 100) * 100 - 20);
    return Math.max(0.99, Math.floor(x) + 0.99);
  }
  function mkOrder(prod, platform, site, qty, tMs, status, extra) {
    const cfg = SITE_CFG[site];
    const unit = localPrice(prod.suggestedPriceUsd, site);
    const shipDays = SHIP_DAYS[platform] || 2;
    const o = {
      id: '', orderNo: '', platform: platform, site: site, country: cfg.country, customer: pickName(site),
      sku: prod.sku, qty: qty, unitPriceLocal: unit, amountLocal: round2(unit * qty), currency: cfg.currency,
      shippingFeeLocal: rng() < 0.55 ? 0 : (cfg.currency === 'JPY' ? 500 : (cfg.currency === 'USD' ? 4.99 : 3.99)),
      orderTime: fmtT(tMs), deadline: fmtT(tMs + shipDays * DAY + 12 * 3600000), status: status,
      trackingNo: '', carrier: '', lastTrackAt: '', addressIssue: false, addressNote: '', note: '', manualLog: []
    };
    if (status === '发货' || status === '运输中' || status === '签收') {
      const carriers = SITE_CARRIERS[site];
      o.carrier = carriers[Math.floor(rng() * carriers.length)];
      o.trackingNo = TRACK_PREFIX[site] + String(Math.floor(rng() * 900000000 + 100000000));
      let last;
      if (status === '签收') last = Math.min(tMs + (shipDays + 1.6 + rng() * 2) * DAY, now - 3600000);
      else last = Math.min(tMs + (shipDays + 0.3 + rng() * 1.4) * DAY, now - 3600000);
      o.lastTrackAt = fmtT(Math.max(tMs + 1800000, last));
    }
    if (extra) Object.assign(o, extra);
    return o;
  }

  const products = DEMO_PRODUCTS.map((p, i) => ({
    id: 'p_' + p.sku, sku: p.sku, nameZh: p.nameZh, nameEn: p.nameEn, spec: p.spec, material: p.material,
    weightG: p.weightG, purchaseCny: p.purchaseCny, suggestedPriceUsd: p.suggestedPriceUsd, supplier: p.supplier,
    tone: p.tone, mark: p.mark, image: '',
    sellingPointsZh: p.sellingZh.slice(), keywordsZh: p.keywordsZh.slice(),
    targetPlatforms: ['amazon', 'shopify', 'direct', 'tiktok', 'temu'], targetSites: ['美国', '英国', '德国', '法国', '日本'],
    firstLegCny: p.firstLegCny, lastLegCny: p.lastLegCny,
    createdAt: fmtT(now - (40 - i) * DAY)
  }));
  const prodMap = {}; DEMO_PRODUCTS.forEach(p => { prodMap[p.sku] = p; });

  /* ---------- 库存 ---------- */
  const invCfg = {
    'YB-001': { available: 18, locked: 6, inTransit: 80, safetyStock: 45, warehouse: '美西仓 LAX', purchaseCycleDays: 25, etaDays: 4, restockDays: -12 },
    'YB-002': { available: 120, locked: 4, inTransit: 0, safetyStock: 40, warehouse: '美东仓 NJ', purchaseCycleDays: 20, etaDays: null, restockDays: -9 },
    'YB-003': { available: 95, locked: 8, inTransit: 150, safetyStock: 50, warehouse: '美西仓 LAX', purchaseCycleDays: 28, etaDays: 6, restockDays: -15 },
    'YB-004': { available: 42, locked: 3, inTransit: 100, safetyStock: 55, warehouse: '德国仓 FRA', purchaseCycleDays: 30, etaDays: 2, restockDays: -20 },
    'YB-005': { available: 22, locked: 9, inTransit: 0, safetyStock: 35, warehouse: '美东仓 NJ', purchaseCycleDays: 18, etaDays: null, restockDays: -11 },
    'YB-006': { available: 180, locked: 2, inTransit: 0, safetyStock: 50, warehouse: '义乌国内仓', purchaseCycleDays: 15, etaDays: null, restockDays: -6 },
    'YB-007': { available: 76, locked: 0, inTransit: 60, safetyStock: 30, warehouse: '美西仓 LAX', purchaseCycleDays: 26, etaDays: 5, restockDays: -14 },
    'YB-008': { available: 58, locked: 1, inTransit: 40, safetyStock: 25, warehouse: '德国仓 FRA', purchaseCycleDays: 24, etaDays: -3, restockDays: -18 },
    'YB-009': { available: 210, locked: 0, inTransit: 0, safetyStock: 60, warehouse: '义乌国内仓', purchaseCycleDays: 12, etaDays: null, restockDays: -5 },
    'YB-010': { available: 64, locked: 2, inTransit: 80, safetyStock: 30, warehouse: '美西仓 LAX', purchaseCycleDays: 22, etaDays: 7, restockDays: -13 },
    'YB-011': { available: 130, locked: 0, inTransit: 0, safetyStock: 30, warehouse: '英国仓 MAN', purchaseCycleDays: 26, etaDays: null, restockDays: -8 },
    'YB-012': { available: 0, locked: 0, inTransit: 120, safetyStock: 30, warehouse: '美西仓 LAX', purchaseCycleDays: 20, etaDays: 9, restockDays: -16 }
  };
  const inventory = DEMO_PRODUCTS.map(p => {
    const c = invCfg[p.sku];
    return {
      sku: p.sku, available: c.available, locked: c.locked, inTransit: c.inTransit, safetyStock: c.safetyStock,
      warehouse: c.warehouse, purchaseCycleDays: c.purchaseCycleDays,
      inTransitEta: c.etaDays == null ? '' : fmtD(now + c.etaDays * DAY),
      lastRestockAt: fmtD(now + c.restockDays * DAY)
    };
  });

  /* ---------- 订单 ---------- */
  const orders = [];
  const popW = DEMO_PRODUCTS.map(p => p.pop);
  for (let d = 29; d >= 0; d--) {
    const day0 = today0 - d * DAY;
    const dow = new Date(day0).getDay();
    const weekend = (dow === 0 || dow === 6) ? 1.22 : 1;
    const trend = 0.78 + (29 - d) / 29 * 0.34;
    let count = Math.round(8.1 * weekend * trend);
    if (d === 0) count = Math.max(2, Math.round(count * 0.62));
    for (let i = 0; i < count; i++) {
      const weights = popW.map((w, idx) => {
        const sku = DEMO_PRODUCTS[idx].sku;
        if (d <= 6 && sku === 'YB-005') return w * (d <= 3 ? 2.6 : 1.9);
        return w;
      });
      const prod = DEMO_PRODUCTS[pickWeighted(rng, weights)];
      let platform = PLAT_IDS[pickWeighted(rng, PLAT_W)];
      if (d <= 6 && prod.sku === 'YB-005' && rng() < 0.5) platform = 'tiktok';
      const site = SITE_IDS[pickWeighted(rng, SITE_W[platform])];
      const q = rng();
      let qty = q < 0.68 ? 1 : q < 0.92 ? 2 : q < 0.98 ? 3 : 4;
      if (['YB-009', 'YB-006', 'YB-005', 'YB-008'].indexOf(prod.sku) >= 0 && rng() < 0.25) qty = Math.min(6, qty + 2);
      let tMs;
      if (d === 0) tMs = day0 + Math.floor(rng() * Math.max(60000, (now - day0) - 20 * 60000));
      else tMs = day0 + Math.floor((8 * 60 + rng() * 15 * 60) * 60000);
      const age = (now - tMs) / DAY;
      let status;
      if (age < 0.3) status = rng() < 0.62 ? '下单' : '备货';
      else if (age < 1.3) status = rng() < 0.40 ? '备货' : (rng() < 0.55 ? '下单' : '发货');
      else if (age < 3.2) status = rng() < 0.80 ? '发货' : (rng() < 0.6 ? '运输中' : '签收');
      else if (age < 5.5) status = rng() < 0.62 ? '运输中' : (rng() < 0.75 ? '签收' : '发货');
      else status = rng() < 0.975 ? '签收' : '运输中';
      orders.push(mkOrder(prod, platform, site, qty, tMs, status));
    }
  }

  /* 明确注入：超时未发货 8 单 */
  const overdueSpecs = [
    ['YB-003', 'amazon', 'US', 2.6, 1], ['YB-006', 'tiktok', 'UK', 2.8, 2], ['YB-009', 'temu', 'US', 3.4, 3],
    ['YB-007', 'shopify', 'DE', 3.6, 1], ['YB-010', 'direct', 'FR', 3.9, 1], ['YB-002', 'amazon', 'JP', 2.4, 1],
    ['YB-011', 'temu', 'FR', 3.3, 2], ['YB-004', 'shopify', 'US', 3.5, 1]
  ];
  overdueSpecs.forEach(s => {
    const prod = prodMap[s[0]];
    const tMs = now - s[3] * DAY - Math.floor(rng() * 5 * 3600000);
    orders.push(mkOrder(prod, s[1], s[2], s[4], tMs, '备货'));
  });
  /* 明确注入：缺货待补（库存不足的待发货订单） */
  orders.push(mkOrder(prodMap['YB-005'], 'tiktok', 'US', 25, now - 0.82 * DAY, '备货', { note: '达人直播团购单，等待补货确认' }));
  orders.push(mkOrder(prodMap['YB-012'], 'amazon', 'US', 4, now - 1.05 * DAY, '备货', { note: '库存不足，待调货确认' }));
  orders.push(mkOrder(prodMap['YB-012'], 'tiktok', 'UK', 2, now - 0.12 * DAY, '下单'));
  /* 明确注入：物流延迟（物流长时间无更新） */
  const delayedSpecs = [
    ['YB-001', 'amazon', 'US', 7.2, 1, '运输中'], ['YB-003', 'shopify', 'FR', 8.4, 1, '运输中'], ['YB-005', 'tiktok', 'US', 6.8, 1, '发货'],
    ['YB-002', 'temu', 'DE', 9.1, 2, '运输中'], ['YB-009', 'direct', 'UK', 7.9, 1, '发货']
  ];
  delayedSpecs.forEach(s => {
    const tMs = now - s[3] * DAY;
    orders.push(mkOrder(prodMap[s[0]], s[1], s[2], s[4], tMs, s[5], { lastTrackAt: fmtT(now - (6 + rng() * 4) * DAY) }));
  });

  orders.sort((a, b) => parseT(a.orderTime) - parseT(b.orderTime));
  orders.forEach((o, i) => { o.orderNo = 'OD' + (20001 + i); o.id = 'o_' + o.orderNo; });

  /* 地址异常 3 单 */
  const addrCandidates = orders.filter(o => (o.status === '备货' || o.status === '发货' || o.status === '运输中') && o.qty <= 2);
  const addrNotes = ['邮编缺失，无法匹配派送区域', '收件电话格式异常（少 2 位）', '收件地址与所选站点不符'];
  for (let i = 0; i < 3 && i < addrCandidates.length; i++) {
    const o = addrCandidates[Math.floor(i * addrCandidates.length / 3.2)];
    if (!o || o.addressIssue) { continue; }
    o.addressIssue = true; o.addressNote = addrNotes[i];
  }
  orders.reverse(); // 新订单在前

  function cnyOf(o) { return round2(num(o.amountLocal) * rates[o.currency]); }
  function firstName(o) { return String(o.customer || '').split(' ')[0]; }
  function orderFor(sku, site, status) {
    return orders.find(o => o.sku === sku && o.site === site && (!status || o.status === status)) || orders.find(o => o.sku === sku && o.site === site) || null;
  }

  /* ---------- Listing ---------- */
  const P = prodMap;
  const listings = [];
  const addAuto = (sku, platform, site, lang, status, extra) => { listings.push(autoListing(P[sku], platform, site, lang, status, now, extra)); };
  addAuto('YB-001', 'amazon', 'US', 'en', 'published');
  addAuto('YB-003', 'amazon', 'US', 'en', 'published');
  addAuto('YB-005', 'amazon', 'US', 'en', 'published');
  addAuto('YB-002', 'shopify', 'US', 'en', 'published');
  addAuto('YB-004', 'shopify', 'UK', 'en', 'approved', { reviewNote: '复核通过：五项检查全部勾选，尺寸/材质/关键词已核对，待人工上架后标记为已发布', updatedAt: fmtT(now - 0.9 * DAY) });
  addAuto('YB-006', 'tiktok', 'US', 'en', 'published');
  addAuto('YB-009', 'tiktok', 'US', 'en', 'published');
  addAuto('YB-007', 'direct', 'US', 'en', 'published');
  addAuto('YB-010', 'direct', 'US', 'en', 'published');
  addAuto('YB-011', 'temu', 'US', 'en', 'published');
  addAuto('YB-012', 'temu', 'US', 'en', 'pending');
  addAuto('YB-005', 'tiktok', 'US', 'en', 'pending', { reviewNote: '爆款上新版本：待人工复核五点描述与关键词' });
  addAuto('YB-003', 'shopify', 'US', 'en', 'pending');
  addAuto('YB-011', 'amazon', 'US', 'en', 'draft');
  addAuto('YB-008', 'tiktok', 'US', 'en', 'draft');
  addAuto('YB-004', 'amazon', 'US', 'en', 'rejected', { reviewNote: '标题含绝对化用语 “Best”，关键词堆砌，请修改后重新提交复核', updatedAt: fmtT(now - 0.8 * DAY) });

  listings.push({
    id: uid('lst'), sku: 'YB-001', platform: 'amazon', site: 'DE', lang: 'de', status: 'pending', source: 'ai',
    title: 'Isolierte Edelstahl-Sportflasche 32 oz – 24 h kalt, auslaufsicher, für Gym & Outdoor',
    bullets: [
      '24 Stunden Kälte: Doppelwand-Vakuum hält Getränke bis zu 24 h kalt und bis zu 12 h warm.',
      'Lebensmittelechter Edelstahl 304, BPA-frei und für den täglichen Gebrauch gemacht.',
      'Auslaufsicherer Klappdeckel mit Tragegriff – mit einer Hand zu öffnen.',
      'Pulverbeschichtete Oberfläche: rutschfest, schweißfest und kratzfest.',
      '950 ml Fassungsvermögen, passt in Auto-Getränkehalter und Rucksack-Seitentaschen.'
    ],
    detailShort: 'Die isolierte Edelstahl-Sportflasche mit 950 ml hält Getränke bis zu 24 Stunden kalt. Auslaufsicherer Deckel, Tragegriff und rutschfeste Pulverbeschichtung – ideal für Training und unterwegs.',
    detailLong: 'Isolierte Edelstahl-Sportflasche 32 oz (950 ml)\n\n• 24 h kalt / 12 h warm durch Doppelwand-Vakuum\n• 304 Edelstahl, BPA-frei\n• Auslaufsicherer Klappdeckel mit Tragegriff\n• Rutschfeste Pulverbeschichtung\n• Geeignet für Auto-Getränkehalter\n\nLieferumfang: 1 × Sportflasche\nPflege: Nach Gebrauch mit feuchtem Tuch reinigen und trocken lagern.',
    keywords: ['edelstahl sportflasche', 'isolierte trinkflasche', '32 oz wasserflasche', 'auslaufsicher', 'vakuum flasche', 'gym flasche'],
    faq: [
      { q: 'Wie groß ist die Flasche?', a: '950 ml / 32 oz, Höhe 25 cm, Durchmesser 8,7 cm.' },
      { q: 'Ist sie wirklich auslaufsicher?', a: 'Ja, der Klappdeckel mit Silikondichtung schließt fest – für den Transport im Rucksack geeignet.' },
      { q: 'Wie reinige ich die Flasche?', a: 'Von Hand mit warmem Wasser und einem feuchten Tuch reinigen, nicht in der Spülmaschine.' }
    ],
    adCopy: 'Kalte Getränke für jedes Training: isolierte Edelstahl-Sportflasche 32 oz – jetzt für Gym und Outdoor entdecken.',
    imageHints: ['白底主图：水壶正面 + 950ml 规格标注', '场景图：健身房手持 / 户外徒步', '细节图：提手与防漏翻盖特写'],
    kwFunction: ['edelstahl sportflasche', 'isolierte trinkflasche'], kwScene: ['gym flasche', 'outdoor trinkflasche'], kwDiff: ['auslaufsicher', 'vakuum flasche'],
    checks: [true, true, false, true, false], reviewNote: '德语版待人工复核：确认 “24 h kalt” 是否有检测依据', createdAt: fmtT(now - 2 * DAY), updatedAt: fmtT(now - 0.5 * DAY)
  });
  listings.push({
    id: uid('lst'), sku: 'YB-003', platform: 'amazon', site: 'JP', lang: 'ja', status: 'pending', source: 'ai',
    title: 'TPE ヨガマット 6mm 滑り止め 183×61cm 軽量 収納バンド付き フィットネス ピラティス',
    bullets: [
      '両面滑り止め加工：乾いた床でも汗ばんだ床でも安定したグリップ。',
      '6mm の適度なクッションで膝や手首をやさしく保護します。',
      '接着剤を使わない熱圧着製法で、室内でも気になるにおいを抑えました。',
      '付属のストラップで丸めてコンパクトに収納・携帯できます。',
      '183×61cm のゆったりサイズ。自宅トレーニングからスタジオまで。'
    ],
    detailShort: 'TPE 素材の 6mm ヨガマット。両面滑り止め加工と適度なクッション性で、自宅でのヨガ・ピラティス・ストレッチに適しています。収納バンド付き。',
    detailLong: 'TPE ヨガマット 6mm（183×61cm）\n\n・両面滑り止めテクスチャー\n・6mm のクッションで膝・手首を保護\n・無接着剤の熱圧着製法で低におい\n・付属ストラップで簡単収納\n・軽量 980g、持ち運びやすい\n\nセット内容：ヨガマット 1 枚、収納ストラップ 1 本\nお手入れ：使用後は乾いた布で拭き、陰干ししてください。',
    keywords: ['ヨガマット', 'tpe ヨガマット', '滑り止め ヨガマット', '6mm ヨガマット', 'フィットネスマット', 'ピラティス マット'],
    faq: [
      { q: 'サイズと厚さを教えてください。', a: '183×61cm、厚さ 6mm、重量約 980g です。' },
      { q: '初心者でも使えますか？', a: 'はい。6mm のクッションがあり、膝や手首への負担をやわらげます。' },
      { q: 'においは気になりますか？', a: '無接着剤の熱圧着製法のため、においは控えめです。気になる場合は陰干ししてください。' }
    ],
    adCopy: '自宅ヨガを、もっと快適に。両面滑り止めの TPE ヨガマット 6mm。',
    imageHints: ['白底主图：瑜伽垫展开 + 6mm 厚度标注', '场景图：居家瑜伽体式', '细节图：防滑纹理与收纳背带'],
    kwFunction: ['ヨガマット', 'tpe ヨガマット'], kwScene: ['自宅ヨガ', 'ピラティス マット'], kwDiff: ['滑り止め', '6mm'],
    checks: [true, true, false, true, false], reviewNote: '日语版待人工复核：确认尺寸标注与“滑り止め”表述', createdAt: fmtT(now - 1.6 * DAY), updatedAt: fmtT(now - 0.4 * DAY)
  });

  /* ---------- 市场调研 ---------- */
  const surveysBase = [
    {
      id: 's1', category: '运动水壶 / 保温杯', keyword: '保温杯 运动水壶', createdAt: fmtT(now - 9 * DAY),
      scores: { demand: 4.7, competition: 3.6, margin: 4.4, supply: 4.2, afterSales: 3.8 },
      opportunities: ['同价位更轻量：32oz 做到 400g 以内（YB-001 为 380g）', '解决保温痛点：详情页明确标注 24h 保冷测试条件', '优化主图卖点：突出防漏 + 提手 + 杯架适配', '差评高频“有异味”：增加杯盖拆洗说明与内胆检测报告'],
      verdict: '建议做', notes: '需求稳定、利润空间尚可；重点打“轻量 + 防漏”，避开纯低价竞争。', insights: []
    },
    {
      id: 's2', category: '瑜伽垫', keyword: '瑜伽垫 TPE', createdAt: fmtT(now - 6 * DAY),
      scores: { demand: 4.6, competition: 4.1, margin: 3.9, supply: 4.0, afterSales: 4.3 },
      opportunities: ['差异化方向：10mm 加厚 + 低气味，切初学者人群', '针对“太薄不护膝”差评，主图直接对比 6mm / 10mm', '套装组合：瑜伽垫 + 绑带 + 瑜伽砖，提升客单价'],
      verdict: '观望', notes: '头部集中、同质化明显；需要更清晰的差异化再放量。', insights: []
    }
  ];
  const dcSurveys = (typeof CB_CONFIG !== 'undefined' && CB_CONFIG.demoCategory && Array.isArray(CB_CONFIG.demoCategory.surveys)) ? CB_CONFIG.demoCategory.surveys : null;
  const surveys = dcSurveys && dcSurveys.length === 2
    ? surveysBase.map((s, i) => Object.assign({}, s, dcSurveys[i], { id: s.id, createdAt: s.createdAt }))
    : surveysBase;
  const competitors = DEMO_COMPETITORS.map(c => ({
    id: uid('cmp'), surveyId: c.surveyId, name: c.name, priceCny: c.priceCny, rating: c.rating, reviews: c.reviews,
    sellingPoints: c.sellingPoints, keywords: c.keywords.slice(), shipping: c.shipping, badReviews: c.badReviews.slice(),
    imageStyle: c.imageStyle, url: '', createdAt: fmtT(now - 8 * DAY)
  }));

  /* ---------- 客服工单（关联真实订单，语言跟随站点） ---------- */
  const tickets = [];
  let tseq = 2001;
  function mkTicket(opts) {
    const sku = opts.sku || (opts.order ? opts.order.sku : '');
    const site = opts.site || (opts.order ? opts.order.site : 'US');
    const o = opts.order || null;
    const lang = o ? SITE_CFG[o.site].lang : (opts.lang || SITE_CFG[site].lang);
    const platform = o ? o.platform : (opts.platform || 'amazon');
    const customer = o ? o.customer : (opts.customer || pickName(site));
    const draft = typeof opts.draft === 'function' ? opts.draft(o) : (opts.draft || '');
    tickets.push({
      id: uid('tk'), no: 'TK-' + (tseq++), customer: customer, language: lang, platform: platform,
      orderNo: o ? o.orderNo : '', sku: sku, site: site, message: opts.msg, category: opts.category || '',
      draftReply: draft, riskFlags: opts.risk || [], note: opts.note || '', status: opts.status,
      source: draft ? 'ai' : 'manual',
      createdAt: fmtT(now - (opts.age != null ? opts.age : 1) * DAY), updatedAt: fmtT(now - 0.15 * DAY)
    });
    return o;
  }
  const oRefundDe = mkTicket({
    order: orderFor('YB-003', 'DE', '签收'), sku: 'YB-003', site: 'DE', status: '待复核', category: '退款问题', age: 0.9,
    msg: 'Das Yoga-Matte hat einen Riss an der Kante. Ich möchte das Geld zurück.',
    draft: o => 'Hallo ' + firstName(o) + ', vielen Dank für Ihre Nachricht und entschuldigen Sie die Unannehmlichkeiten. Bitte senden Sie uns ein Foto des Risses. Wir prüfen Ihre Rückerstattung und melden uns innerhalb von 24 Stunden bei Ihnen. Mit freundlichen Grüßen, Kundenservice',
    risk: ['赔付金额'], note: '退款金额需主管确认后发出'
  });
  mkTicket({
    order: orderFor('YB-001', 'US', '运输中'), sku: 'YB-001', site: 'US', status: '待复核', category: '物流问题', age: 0.6,
    msg: 'Hi, my tracking has not updated for days. When will my insulated bottle arrive?',
    draft: o => 'Hi ' + firstName(o) + ', thanks for reaching out. I have checked with the carrier and your parcel is still in transit. I have flagged it for priority follow-up and will update you as soon as there is new tracking information. Best regards, Customer Care Team',
    risk: [], note: '物流延迟待跟踪：已在订单中心标记并优先催件'
  });
  const oReplaceUs = mkTicket({
    order: orderFor('YB-007', 'US', '签收'), sku: 'YB-007', site: 'US', status: '待复核', category: '售后问题', age: 1.2,
    msg: 'The foam roller arrived cracked near the edge. Can you send a replacement?',
    draft: o => 'Hi ' + firstName(o) + ', I am sorry the foam roller arrived damaged. Please send a photo of the cracked edge and your order number. We will arrange a replacement once the damage is confirmed. Best regards, Customer Care Team',
    risk: ['赔付金额'], note: '补发需人工确认库存与运费'
  });
  mkTicket({ sku: 'YB-001', site: 'FR', platform: 'shopify', lang: 'fr', status: '待分类', category: '', age: 0.2, customer: 'Camille Martin',
    msg: 'Bonjour, la bouteille garde-t-elle le froid pendant 24 heures ? Livrez-vous en France ?' });
  mkTicket({ order: orderFor('YB-002', 'UK', '运输中'), sku: 'YB-002', site: 'UK', status: '待分类', category: '', age: 0.3,
    msg: 'My order says shipped but the tracking page is blank. Where is my parcel?' });
  mkTicket({ order: orderFor('YB-001', 'JP', '签收'), sku: 'YB-001', site: 'JP', status: '待起草', category: '售后问题', age: 0.8,
    msg: '届いたボトルのフタにひびが入っていました。交換できますか？' });
  mkTicket({ sku: 'YB-003', site: 'DE', platform: 'shopify', lang: 'de', status: '待起草', category: '售前咨询', age: 0.4, customer: 'Jonas Weber',
    msg: 'Ist die Matte 6 mm dick und rutschfest? Welche Größe hat sie?' });
  mkTicket({ order: orderFor('YB-004', 'DE', '运输中'), sku: 'YB-004', site: 'DE', status: '待复核', category: '物流问题', age: 1.5,
    msg: 'Wann kommt mein Paket an? Ich brauche es bis Freitag.',
    draft: o => 'Hallo ' + firstName(o) + ', vielen Dank für Ihre Geduld. Ihr Paket befindet sich im Transport und wird aktuell bearbeitet. Sobald es ein neues Update gibt, informieren wir Sie umgehend. Mit freundlichen Grüßen, Kundenservice',
    risk: ['承诺到货'], note: '客户希望周五前到货：不要承诺具体到货日期' });
  const oAppeal = mkTicket({ order: orderFor('YB-008', 'UK', '签收'), sku: 'YB-008', site: 'UK', status: '待复核', category: '退款问题', age: 2.1,
    msg: 'The knee brace is too small and I want a full refund. I already opened an A-to-z claim.',
    draft: o => 'Hi ' + firstName(o) + ', I am sorry the knee brace did not fit. I can help you with the return and refund process. Our team is reviewing your case and will follow up with you shortly. Best regards, Customer Care Team',
    risk: ['赔付金额', '平台申诉'], note: '客户已发起平台申诉，需主管复核后再回复' });
  const oTowel = orderFor('YB-009', 'US', '签收');
  mkTicket({ order: oTowel, sku: 'YB-009', site: 'US', status: '已发送', category: '物流问题', age: 3.2,
    msg: 'My order says delivered but I cannot find the package. Can you help?',
    draft: o => 'Hi ' + firstName(o) + ', your package was marked as delivered on ' + fmtD(parseT(o.lastTrackAt)) + '. Please check with your building mailroom or neighbors first. If it still cannot be found, reply to this message and we will open a trace with the carrier within 24 hours. Best regards, Customer Care Team',
    risk: [], note: '已人工确认并发送' });
  mkTicket({
    order: orderFor('YB-009', 'US', '签收'), sku: 'YB-009', site: 'US', status: '已归档', category: '售前咨询', age: 4.4,
    msg: 'Is this towel machine washable?',
    draft: o => 'Hi ' + firstName(o) + ', yes — the quick-dry towel is machine washable on a gentle cycle. Use cold water and hang dry to keep it soft. Best regards, Customer Care Team',
    risk: [], note: '已回复并归档' });
  mkTicket({ order: orderFor('YB-010', 'JP', '签收'), sku: 'YB-010', site: 'JP', status: '待起草', category: '退款问题', age: 1.1,
    msg: '返品して返金してもらいたいです。' });
  mkTicket({ order: orderFor('YB-011', 'UK', '签收'), sku: 'YB-011', site: 'UK', status: '待分类', category: '', age: 0.5,
    msg: 'I ordered yoga blocks but received a jump rope.' });
  mkTicket({
    order: orderFor('YB-006', 'FR', '运输中'), sku: 'YB-006', site: 'FR', status: '已发送', category: '物流问题', age: 2.4,
    msg: "Mon colis n'a pas bougé depuis 5 jours. Que se passe-t-il ?",
    draft: o => 'Bonjour ' + firstName(o) + ', merci pour votre message. Votre colis est en cours d\'acheminement. Nous avons relancé le transporteur et vous tiendrons informé dès la prochaine mise à jour. Cordialement, Service Client',
    risk: [], note: '法语回复已人工确认发送' });
  mkTicket({ order: orderFor('YB-001', 'US', '签收'), sku: 'YB-001', site: 'US', status: '待复核', category: '售前咨询', age: 0.7,
    msg: 'Hi, we run a gym and want to order 50 units of the 32oz bottle. Do you offer wholesale pricing?',
    draft: o => 'Hi ' + firstName(o) + ', thank you for your interest in our products. We would be glad to prepare a wholesale quote for 50 units. Could you share your delivery address and preferred delivery date so we can confirm the details? Best regards, Customer Care Team',
    risk: [], note: '批量询盘：转人工报价' });
  const oSensitive = orderFor('YB-005', 'US', '签收');
  mkTicket({ order: oSensitive, sku: 'YB-005', site: 'US', status: '待复核', category: '售后问题', age: 0.45,
    msg: 'This is the second time my resistance band snapped. I want a refund or I will leave a one-star review.',
    draft: o => 'Hi ' + firstName(o) + ', I am very sorry to hear about your experience. Please send us a photo of the snapped band and your order number so we can review the issue. Our team will follow up with you as soon as possible. Best regards, Customer Care Team',
    risk: ['赔付金额', '敏感客户'], note: '客户情绪激动并提及差评，优先人工接管' });

  /* ---------- 成本明细 ---------- */
  const costEntries = [];
  let cseq = 1;
  function addCost(dateMs, type, amount, platform, sku, orderNo, note) {
    costEntries.push({ id: 'ce_' + (cseq++), date: fmtD(dateMs), type: type, amountCny: round2(amount), platform: platform || '', sku: sku || '', orderNo: orderNo || '', note: note || '' });
  }
  const dayPlatRev = {};
  orders.forEach(o => {
    const k = dayKey(parseT(o.orderTime));
    if (!dayPlatRev[k]) dayPlatRev[k] = {};
    dayPlatRev[k][o.platform] = (dayPlatRev[k][o.platform] || 0) + cnyOf(o);
  });
  const AD_FACTOR = { amazon: 0.14, tiktok: 0.20, temu: 0.08, shopify: 0.10, direct: 0.06 };
  for (let d = 29; d >= 0; d--) {
    const day = today0 - d * DAY, key = dayKey(day), revs = dayPlatRev[key] || {};
    PLAT_IDS.forEach(pid => {
      const rev = revs[pid] || 0;
      if (rev <= 0) return;
      const amt = round2(rev * AD_FACTOR[pid] * (0.78 + rng() * 0.44));
      if (amt >= 12) addCost(day, '广告费', amt, pid, '', '', '每日广告投放');
    });
  }
  addCost(now - 5 * DAY, '仓储费', 520, '', 'YB-001', '', '美西仓月度仓储费');
  addCost(now - 5 * DAY, '仓储费', 380, '', 'YB-003', '', '美西仓月度仓储费');
  addCost(now - 5 * DAY, '仓储费', 260, '', 'YB-004', '', '德国仓月度仓储费');
  addCost(now - 5 * DAY, '仓储费', 95, '', 'YB-008', '', '长期仓储附加费（入库超 90 天）');
  addCost(now - 5 * DAY, '仓储费', 140, '', 'YB-010', '', '美西仓月度仓储费');
  if (oRefundDe) addCost(now - 4 * DAY, '退款损耗', 312.40, oRefundDe.platform, 'YB-003', oRefundDe.orderNo, '客户退货退款（边缘开裂）');
  addCost(now - 9 * DAY, '退款损耗', 128, 'shopify', 'YB-011', '', '退货折旧损耗');
  addCost(now - 16 * DAY, '退款损耗', 145.50, 'amazon', 'YB-010', '', '退款重发损耗');
  if (oReplaceUs) addCost(now - 3 * DAY, '退货补发', 168, oReplaceUs.platform, 'YB-007', oReplaceUs.orderNo, '破损补发：泡沫轴 + 尾程运费');
  addCost(now - 11 * DAY, '退货补发', 96, 'direct', 'YB-009', '', '少件补发：运动毛巾 + 运费');
  addCost(now - 8 * DAY, '活动折扣', 1280, 'amazon', '', '', '黑五预热折扣（平台活动让利）');
  addCost(now - 4 * DAY, '活动折扣', 460, 'tiktok', '', '', '直播间满减券');
  addCost(now - 6 * DAY, '汇率波动', 180, '', '', '', '结汇汇率损失');
  addCost(now - 13 * DAY, '汇率波动', -140, '', '', '', '汇率波动收益');
  addCost(now - 22 * DAY, '汇率波动', 240, '', '', '', '结汇汇率损失');
  addCost(now - 12 * DAY, '税费', 860, '', '', '', '欧洲 VAT 代缴');
  addCost(now - 21 * DAY, '税费', 420, '', '', '', '日本 JCT 代缴');
  addCost(now - 15 * DAY, '其他', 350, '', '', '', '新品样品与拍摄费');

  const data = {
    meta: { version: 1, demo: true, demoVer: APP.demoVer, demoAsOf: dayKey(now), dirty: false, createdAt: fmtT(now), updatedAt: fmtT(now) },
    settings: settings, products: products, inventory: inventory, listings: listings, surveys: surveys, competitors: competitors,
    orders: orders, tickets: tickets, costEntries: costEntries, reports: []
  };

  /* ---------- 历史报表（用同一套报表生成器产出，保证口径一致） ---------- */
  const prevDB = DB;
  DB = data;
  try {
    const r1 = buildReport('daily', now, now - DAY);
    r1.id = uid('rep'); r1.createdAt = fmtT(now - 0.55 * DAY);
    const r2 = buildReport('weekly', now, now - 2 * DAY);
    r2.id = uid('rep'); r2.createdAt = fmtT(now - 1.5 * DAY);
    data.reports = [r1, r2];
  } catch (e) { console.warn('seed reports failed', e); }
  if (prevDB !== undefined) DB = data;
  return data;
}

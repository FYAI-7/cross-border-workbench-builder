'use strict';
/* ================== AI 提示词工坊（方案 A：离线任务包，无任何网络请求） ================== */

const AI_PLATFORM_GUIDE = {
  amazon: 'Amazon：标题结构更规范（核心关键词 + 关键属性 + 规格，建议 ≤200 字符，不堆砌关键词、不用绝对化用语）；五点描述每条以核心利益点开头，再用一句话展开；搜索词自然融入。',
  tiktok: 'TikTok Shop：口语化、场景化、短句，适合移动端扫读；突出使用场景与“为什么现在下单”；避免夸大承诺。',
  temu: 'Temu：价格敏感、卖点直给、规格清晰，强调实用性与性价比；表述简洁，不写品牌故事。',
  shopify: 'Shopify：详情表达更灵活，可讲使用场景与故事，段落化 + 要点结合，语气友好。',
  direct: '独立站：更强调品牌感与信任感（材质、工艺、质检、售后说明），语气克制专业，避免平台化套话。'
};
const AI_LANG_NAME = { en: '英语（English）', de: '德语（Deutsch）', fr: '法语（Français）', ja: '日语（日本語）', zh: '中文' };
const AI_TASK_TYPES = {
  top10: { label: '找出同价位卖点最强的 10 个产品', schema: '{"items":[{"name":"竞品名称","reason":"为什么卖点最强"}],"summary":"一句话结论"}' },
  bad3: { label: '整理差评最多的 3 个问题', schema: '{"items":[{"problem":"差评问题","evidence":"来自哪些竞品/差评","suggestion":"我们的改进动作"}],"summary":"一句话结论"}' },
  optimize: { label: '输出一个“可优化卖点”清单', schema: '{"items":[{"point":"可优化卖点","reason":"依据"}],"summary":"一句话结论"}' },
  benchmark: { label: '生成一版新品上架对标建议', schema: '{"items":[{"title":"建议主题","detail":"具体做法"}],"summary":"一句话结论"}' }
};

function aiCompetitorLines(surveyId) {
  return DB.competitors.filter(c => c.surveyId === surveyId).map((c, i) =>
    (i + 1) + '. ' + c.name + '｜售价 ¥' + c.priceCny + '｜评分 ' + c.rating + '｜评论数 ' + c.reviews +
    '｜核心卖点：' + c.sellingPoints + '｜关键词：' + (c.keywords || []).join('、') +
    '｜发货：' + c.shipping + '｜差评：' + (c.badReviews || []).join('、') + '｜主图风格：' + c.imageStyle
  ).join('\n');
}

function promptListing(product, platform, site, lang, existing) {
  const siteCfg = siteById(site);
  const prod = findProduct(product.sku) || product;
  const lines = [
    '你是一名资深跨境电商运营，请为以下商品写一版可直接上架的 ' + platformName(platform) + '（' + (siteCfg.country || site) + '站，语言：' + (AI_LANG_NAME[lang] || lang) + '）Listing。',
    '',
    '【商品资料】',
    'SKU：' + prod.sku,
    '中文品名：' + prod.nameZh,
    '英文品名：' + prod.nameEn,
    '规格：' + prod.spec,
    '材质：' + prod.material,
    '重量：' + prod.weightG + ' g',
    '供应商：' + prod.supplier,
    '核心卖点：' + (prod.sellingPointsZh || []).join('；'),
    '中文关键词：' + (prod.keywordsZh || []).join('、'),
    '英文参考关键词：' + ((prodMapKeywords(prod)) || []).join('、')
  ];
  if (existing && existing.title) {
    lines.push('', '【当前已有版本的标题（可参考，但不要求沿用）】', existing.title);
  }
  lines.push(
    '',
    '【平台要求】',
    AI_PLATFORM_GUIDE[platform] || AI_PLATFORM_GUIDE.amazon,
    '',
    '【任务】',
    '1. 提炼关键词并拆成三组：function（核心功能词）、scene（使用场景词）、diff（差异化卖点词），翻译/本地化成目标语言；',
    '2. 用目标语言生成：标题 1 条、五点卖点 5 条、简版详情（2–3 句）、长版详情（分段）、FAQ 3 条、广告短文案 1 条、图片文案提示 3 条、搜索关键词 5–8 个；',
    '3. 发布前自检并避免以下问题：绝对化宣传（best / #1 / 100% 等）、参数与尺寸错误、关键词堆砌、语法不自然、不符合目标市场语言习惯；',
    '4. 所有数字、尺寸、材质必须严格来自上面的商品资料，不得编造。',
    '',
    '【输出格式】只输出一个 JSON 对象，不要任何解释文字或 Markdown 代码块：',
    '{',
    '  "title": "目标语言标题",',
    '  "bullets": ["卖点1", "卖点2", "卖点3", "卖点4", "卖点5"],',
    '  "detailShort": "简版详情",',
    '  "detailLong": "长版详情（可用 \\n 分段）",',
    '  "keywords": ["搜索词1", "搜索词2"],',
    '  "faq": [{"q": "问题", "a": "回答"}],',
    '  "adCopy": "广告短文案",',
    '  "imageHints": ["图片文案提示1", "图片文案提示2", "图片文案提示3"],',
    '  "keywordBreakdown": {"function": ["功能词"], "scene": ["场景词"], "diff": ["差异化词"]}',
    '}'
  );
  return lines.join('\n');
}
function prodMapKeywords(prod) {
  const demo = (typeof DEMO_PRODUCTS !== 'undefined') ? DEMO_PRODUCTS.find(p => normSku(p.sku) === normSku(prod.sku)) : null;
  return demo ? demo.keywordsEn : [];
}

function promptMarketAnalyze(survey) {
  const comps = DB.competitors.filter(c => c.surveyId === survey.id);
  const lines = [
    '你是跨境电商选品分析师。请基于下面已经整理好的竞品数据，完成竞品分析，并给出 5 个维度的 1–5 分评分（允许 1 位小数）。',
    '',
    '【调研主题】类目：' + survey.category + '；核心关键词：' + survey.keyword,
    '【已采集竞品】共 ' + comps.length + ' 个：',
    aiCompetitorLines(survey.id),
    '',
    '【5 个评分维度与含义】',
    'demand 需求热度：有没有持续搜索量；',
    'competition 竞争强度：同类产品多不多（分数越高表示竞争越缓和/越有空间）；',
    'margin 利润空间：扣完费用还能剩多少；',
    'supply 供应稳定：能不能持续供货；',
    'afterSales 售后风险：破损率、退货率高不高（分数越高表示风险越低）。',
    '',
    '【任务】',
    '1. 归纳出现频率最高的关键词（keywordsTop，5–8 个）；',
    '2. 归纳差评高频问题（badReviewTop，3–5 条）；',
    '3. 给出可落地的机会点清单（opportunities，3–5 条，每条 ≤30 字，结合具体竞品）；',
    '4. 用 1–2 句话总结是否值得做（summary）。',
    '',
    '【输出格式】只输出 JSON：',
    '{"scores":{"demand":4.5,"competition":3.5,"margin":4.0,"supply":4.0,"afterSales":3.5},"keywordsTop":["关键词"],"badReviewTop":["差评问题"],"opportunities":["机会点"],"summary":"结论"}'
  ];
  return lines.join('\n');
}

function promptMarketTask(taskType, survey) {
  const t = AI_TASK_TYPES[taskType];
  return [
    '你是跨境电商选品分析师，请只根据下面已整理的竞品数据完成小任务：' + t.label + '。不要编造未提供的竞品。',
    '',
    '【调研主题】' + survey.category + '（关键词：' + survey.keyword + '）',
    '【竞品数据】',
    aiCompetitorLines(survey.id),
    '',
    '【输出格式】只输出 JSON：' + t.schema
  ].join('\n');
}

function promptTicket(ticket) {
  const o = ticket.orderNo ? DB.orders.find(x => x.orderNo === ticket.orderNo) : null;
  const inv = ticket.sku ? findInventory(ticket.sku) : null;
  const lines = [
    '你是跨境电商多语言客服助手。请先判断客户消息属于哪一类，再用客户的语言（' + (AI_LANG_NAME[ticket.language] || ticket.language) + '）起草回复草稿。你只负责整理、分类和起草，最终是否发送由人工决定。',
    '',
    '【客户消息】' + ticket.message,
    '【客户】' + (o ? o.customer : ticket.customer) + '；平台：' + platformName(o ? o.platform : ticket.platform) + '；站点：' + (o ? siteLabel(o.site) : (ticket.site || '—')),
    o ? ('【关联订单】' + o.orderNo + '｜' + o.sku + ' ×' + o.qty + '｜金额 ' + fmtCur(o.amountLocal, o.currency) + '｜状态 ' + o.status + '｜物流 ' + (o.carrier || '—') + ' ' + (o.trackingNo || '—') + '｜下单 ' + o.orderTime + '｜截止发货 ' + o.deadline) : '【关联订单】无（售前咨询或未关联）',
    inv ? ('【库存参考】' + ticket.sku + ' 可用 ' + inv.available + '，在途 ' + inv.inTransit + '，安全库存 ' + inv.safetyStock) : '',
    '',
    '【问题分类（四选一）】' + TICKET_CATS.join(' / '),
    '【常用回复模板（中文，供参考语气）】',
    ...DB.settings.templates.map(t => '· ' + t.name + '：' + t.text),
    '',
    '【人工把关原则】',
    '· 涉及赔付金额必须人工确认；· 涉及平台申诉必须人工复核；· 避免过度承诺到货时间；· 敏感客户优先人工接管。',
    '回复中不要承诺具体到货日期，不要擅自承诺退款金额；如需要人工处理，请在 needHuman 标 true 并说明 reason。',
    '',
    '【输出格式】只输出 JSON：',
    '{"category":"物流问题","reply":"客户语言的回复草稿","riskFlags":["赔付金额"],"needHuman":true,"reason":"为什么需要人工"}',
    'riskFlags 只能取：赔付金额 / 平台申诉 / 承诺到货 / 敏感客户；没有就给空数组。'
  ];
  return lines.join('\n');
}

function promptFinanceReview(fin) {
  const top = fin.skuRows.slice(0, 5).map(s => s.sku + ' ' + s.nameZh + '：收入 ' + fmtCny(s.revenue) + '，贡献毛利 ' + fmtCny(s.contribution) + '，毛利率 ' + fmtPct(s.marginRate)).join('\n');
  return [
    '你是跨境电商运营分析师。以下是一份运营级利润估算（非正式财务报表），请给出复盘建议，不要编造数据之外的因素。',
    '',
    '【统计区间】' + fmtD(fin.from) + ' ~ ' + fmtD(fin.to) + '，订单 ' + fin.ordersCount + ' 单',
    '销售收入：' + fmtCny(fin.revenue) + '；总成本：' + fmtCny(fin.totalCost) + '；净利润估算：' + fmtCny(fin.netProfit),
    '毛利率：' + fmtPct(fin.grossMarginRate) + '；净利率：' + fmtPct(fin.netMarginRate) + '；客单价：' + fmtCny(fin.aov),
    '采购成本 ' + fmtCny(fin.purchase) + '｜头尾程物流 ' + fmtCny(fin.logistics) + '｜平台佣金 ' + fmtCny(fin.commission) + '｜广告费 ' + fmtCny(fin.ad) + '（占销售额 ' + fmtPct(fin.adRate) + '）',
    '仓储费 ' + fmtCny(fin.storage) + '｜售后退款损耗 ' + fmtCny(fin.refund) + '｜汇率与税费 ' + fmtCny(fin.fxTax) + '｜活动折扣 ' + fmtCny(fin.discount) + '｜其他 ' + fmtCny(fin.other),
    '',
    '【收入前 5 的 SKU】', top || '（无）',
    '',
    '【输出格式】只输出 JSON：',
    '{"summary":"一句话总体判断","highlights":["做得好的点"],"risks":["需要关注的风险"],"actions":["下周可执行的建议动作"]}'
  ].join('\n');
}

/* ---------- 解析 & 弹窗 ---------- */
function parseAiJson(text) {
  let s = String(text || '').trim();
  if (!s) throw new Error('还没有粘贴 AI 返回的内容');
  s = s.replace(/^```[a-zA-Z]*\s*/, '').replace(/```\s*$/, '').trim();
  const i1 = s.indexOf('{'), i2 = s.indexOf('[');
  let start = -1, end = -1;
  if (i1 >= 0 && (i2 < 0 || i1 < i2)) { start = i1; end = s.lastIndexOf('}'); }
  else if (i2 >= 0) { start = i2; end = s.lastIndexOf(']'); }
  if (start < 0 || end <= start) throw new Error('没有找到 JSON：请让 AI 只输出 { … } 或 [ … ]');
  let body = s.slice(start, end + 1);
  try { return JSON.parse(body); }
  catch (e) {
    try { return JSON.parse(body.replace(/[\u201c\u201d]/g, '"').replace(/[\u2018\u2019]/g, "'")); }
    catch (e2) { throw new Error('JSON 解析失败：' + e.message); }
  }
}

function openPromptModal(opts) {
  const promptId = 'ai-prompt-' + Math.floor(Math.random() * 1e6);
  const body =
    '<div class="notice">' + icon('spark', 16) + '<div><b>离线 AI 任务包</b>：工作台不会联网，也不保存任何 API Key。复制左侧提示词到 WorkBuddy 对话，让它只输出 JSON；再把结果粘贴到右侧回填，最后仍由你人工复核。</div></div>' +
    '<div class="prompt-grid mt12">' +
    '<div><div class="prompt-step"><b>1</b>复制提示词，发给 WorkBuddy</div><textarea class="prompt-box" id="' + promptId + '" readonly>' + esc(opts.prompt) + '</textarea>' +
    '<button type="button" class="btn soft sm mt8" data-ai-copy>' + icon('copy', 14) + ' 复制提示词</button></div>' +
    '<div><div class="prompt-step"><b>2</b>把 AI 返回的 JSON 粘贴到这里</div><textarea class="prompt-box" id="ai-result-input" placeholder="粘贴 AI 返回的 JSON…"></textarea>' +
    '<div class="row mt8"><button type="button" class="btn sm" data-ai-apply>' + icon('check', 14) + ' ' + esc(opts.applyLabel || '解析并填入') + '</button><span class="mini-note">' + esc(opts.resultHint || '只输出 JSON，不要多余解释') + '</span></div></div>' +
    '</div>' +
    (opts.previewNote ? '<div class="notice orange mt12">' + icon('alert', 16) + '<div>' + opts.previewNote + '</div></div>' : '');
  openModal({
    title: opts.title, sub: opts.sub || '方案 A · AI 任务包（离线）', body: body, size: 'lg',
    onMount(el, handle) {
      el.querySelector('[data-ai-copy]').onclick = () => {
        copyText(opts.prompt).then(ok => toast(ok ? '提示词已复制，去 WorkBuddy 对话里粘贴发送吧' : '复制失败，请手动全选文本复制', ok ? 'ok' : 'err'));
      };
      el.querySelector('[data-ai-apply]').onclick = () => {
        const raw = el.querySelector('#ai-result-input').value;
        let obj;
        try { obj = parseAiJson(raw); }
        catch (err) { toast(err.message || '解析失败', 'err'); return; }
        try {
          const ok = opts.onApply(obj);
          if (ok === false) return;
          handle.close();
          toast('已回填到工作台，请逐项人工复核', 'ok');
        } catch (err2) {
          console.warn(err2);
          toast('回填失败：' + (err2.message || '数据格式不符合要求'), 'err');
        }
      };
    }
  });
}

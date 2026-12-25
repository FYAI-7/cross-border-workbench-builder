'use strict';
/* ================== 业务计算（全部从同一份 DB 实时推导，保证各模块互相关联） ================== */

/* ---------- 订单 ---------- */
function orderCny(o) { return round2(num(o.amountLocal) * getRate(o.currency)); }
function computeOrderFlags(o, now) {
  const flags = [];
  if (o.status === '签收') { flags.push('已完成'); return flags; }
  if (o.status === '下单' || o.status === '备货') {
    if (parseT(o.deadline) && now > parseT(o.deadline)) flags.push('超时未发货');
    const inv = findInventory(o.sku);
    const av = inv ? num(inv.available) : 0;
    if (av < num(o.qty)) flags.push('缺货待补');
  }
  if (o.addressIssue) flags.push('地址异常');
  if (o.status === '发货' || o.status === '运输中') {
    const th = DB.settings.thresholds;
    if (o.lastTrackAt && (now - parseT(o.lastTrackAt)) > num(th.noUpdateDays, 5) * DAY) flags.push('物流延迟');
  }
  return flags;
}
const FLAG_WEIGHT = { '超时未发货': 5, '缺货待补': 4, '物流延迟': 3, '地址异常': 2, '已完成': 0 };
function computeOrderView(o, now) {
  const flags = computeOrderFlags(o, now);
  let priority = 0;
  flags.forEach(f => { priority = Math.max(priority, FLAG_WEIGHT[f] || 0); });
  return { order: o, flags: flags, priority: priority, cny: orderCny(o), exc: flags.some(f => f !== '已完成') };
}
function computeOrdersAll(now) { return DB.orders.map(o => computeOrderView(o, now)); }
function getExceptionOrders(now) {
  return computeOrdersAll(now).filter(x => x.exc).sort((a, b) => b.priority - a.priority || (parseT(a.order.deadline) || 9e15) - (parseT(b.order.deadline) || 9e15));
}

/* ---------- 库存 ---------- */
function sumQtyBetween(sku, from, to) {
  const key = normSku(sku); let q = 0;
  for (let i = 0; i < DB.orders.length; i++) {
    const o = DB.orders[i];
    if (normSku(o.sku) !== key) continue;
    const t = parseT(o.orderTime);
    if (t >= from && t <= to) q += num(o.qty);
  }
  return q;
}
function fmtDays(d) { return d == null || isNaN(d) ? '—' : (Math.round(d * 10) / 10) + ' 天'; }
function computeInventoryAll(now) {
  now = now || Date.now();
  const end = now, d7 = end - 7 * DAY, d14 = end - 14 * DAY, d30 = end - 30 * DAY;
  const th = DB.settings.thresholds;
  const qty30 = {};
  DB.orders.forEach(o => {
    const t = parseT(o.orderTime);
    if (t >= d30 && t <= end) { const k = normSku(o.sku); qty30[k] = (qty30[k] || 0) + num(o.qty); }
  });
  const ranked = Object.keys(qty30).sort((a, b) => qty30[b] - qty30[a]);
  const best = new Set(ranked.slice(0, 5));
  return DB.inventory.map(inv => {
    const sku = inv.sku, k = normSku(sku);
    const last7 = sumQtyBetween(sku, d7, end);
    const prev7 = sumQtyBetween(sku, d14, d7 - 1);
    const last30 = qty30[k] || 0;
    const avgDaily = round2(last7 / 7);
    const available = num(inv.available), inTransit = num(inv.inTransit), locked = num(inv.locked), safety = num(inv.safetyStock);
    const cycle = num(inv.purchaseCycleDays), coverage = num(th.coverageDays, 7);
    const sellableDays = avgDaily > 0 ? available / avgDaily : null;
    const futureDemand = Math.ceil(avgDaily * (cycle + coverage));
    const suggested = Math.max(0, Math.ceil(futureDemand - available - inTransit));
    const isBest = best.has(k);
    const alerts = [];
    if (available <= 0) alerts.push({ code: 'out', label: '已缺货', kind: 'red' });
    if (available < safety) alerts.push({ code: 'low', label: '低于安全库存', kind: 'red' });
    if (last7 > 0 && prev7 > 0 && (last7 - prev7) / prev7 * 100 >= num(th.surgePct, 50)) alerts.push({ code: 'surge', label: '近7天销量突涨', kind: 'amber' });
    const eta = inv.inTransitEta ? parseT(String(inv.inTransitEta).length <= 10 ? inv.inTransitEta + ' 00:00' : inv.inTransitEta) : 0;
    if (inTransit > 0 && eta && eta < dayStart(now)) alerts.push({ code: 'transit', label: '在途延迟到仓', kind: 'amber' });
    if (isBest && sellableDays != null && sellableDays < cycle) alerts.push({ code: 'turnover', label: '周转天数过低', kind: 'amber' });
    const urgent = suggested > 0 && alerts.some(a => a.code !== 'transit');
    const sales14 = [];
    for (let i = 13; i >= 0; i--) { const d0 = dayStart(now) - i * DAY; sales14.push(sumQtyBetween(sku, d0, Math.min(d0 + DAY - 1, now))); }
    const p = findProduct(sku);
    return {
      inv: inv, sku: sku, product: p, last7: last7, prev7: prev7, last30: last30, avgDaily: avgDaily,
      sellableDays: sellableDays, futureDemand: futureDemand, suggested: suggested,
      alerts: alerts, urgent: urgent, isBest: isBest, sales14: sales14,
      available: available, locked: locked, inTransit: inTransit, safety: safety, cycle: cycle, coverage: coverage
    };
  });
}
function buildInventoryExport(kind, now) {
  now = now || Date.now();
  const all = computeInventoryAll(now);
  let title = '', lines = [], rows = [];
  if (kind === 'out') {
    title = '缺货 SKU 清单';
    rows = all.filter(x => x.available <= 0 || x.alerts.some(a => a.code === 'out'));
    lines = rows.length ? rows.map(x => x.sku + ' ' + (x.product ? x.product.nameZh : '') + '：可用 ' + x.available + '，在途 ' + x.inTransit + '，可售 ' + fmtDays(x.sellableDays) + '，建议补货 ' + x.suggested + ' 件') : ['当前没有缺货 SKU。'];
  } else if (kind === 'urgent') {
    title = '需紧急补货列表';
    rows = all.filter(x => x.urgent).sort((a, b) => (a.sellableDays == null ? 1e9 : a.sellableDays) - (b.sellableDays == null ? 1e9 : b.sellableDays));
    lines = rows.length ? rows.map(x => x.sku + ' ' + (x.product ? x.product.nameZh : '') + '：' + x.alerts.map(a => a.label).join('、') + '；可售 ' + fmtDays(x.sellableDays) + '，建议补货 ' + x.suggested + ' 件') : ['当前没有需要紧急补货的 SKU。'];
  } else if (kind === 'turnover') {
    title = '库存周转概览';
    rows = all.slice().sort((a, b) => (a.sellableDays == null ? 1e9 : a.sellableDays) - (b.sellableDays == null ? 1e9 : b.sellableDays));
    lines = rows.map(x => x.sku + ' ' + (x.product ? x.product.nameZh : '') + '：近7天销量 ' + x.last7 + ' 件，日均 ' + x.avgDaily + ' 件，可用 ' + x.available + '，可售 ' + fmtDays(x.sellableDays) + '，采购周期 ' + x.cycle + ' 天');
  } else {
    title = '下周风险预警';
    rows = all.filter(x => x.alerts.length).sort((a, b) => (a.sellableDays == null ? 1e9 : a.sellableDays) - (b.sellableDays == null ? 1e9 : b.sellableDays));
    lines = rows.length ? rows.map(x => x.sku + ' ' + (x.product ? x.product.nameZh : '') + '：' + x.alerts.map(a => a.label).join('、') + '；可售 ' + fmtDays(x.sellableDays) + '，建议补货 ' + x.suggested + ' 件') : ['下周暂无明显风险 SKU。'];
  }
  const text = title + '（' + fmtD(now) + '）\n' + lines.map((l, i) => (i + 1) + '. ' + l).join('\n');
  return { title: title, lines: lines, rows: rows, text: text };
}

/* ---------- 利润 / 财务 ---------- */
const FIN_ENTRY_MAP = { '广告费': 'ad', '仓储费': 'storage', '退款损耗': 'refund', '退货补发': 'refund', '活动折扣': 'discount', '汇率波动': 'fxTax', '税费': 'fxTax', '其他': 'other' };
function computeFinance(from, to) {
  const rates = DB.settings.rates || {};
  const products = {}; DB.products.forEach(p => { products[normSku(p.sku)] = p; });
  const plats = {}; DB.settings.platforms.forEach(p => { plats[p.id] = p; });
  const orders = DB.orders.filter(o => { const t = parseT(o.orderTime); return t >= from && t <= to; });
  let revenue = 0, purchase = 0, logistics = 0, firstLeg = 0, commission = 0, qtyAll = 0;
  const skuMap = {};
  orders.forEach(o => {
    const p = products[normSku(o.sku)]; if (!p) return;
    const r = num(o.amountLocal) * num(rates[o.currency], 1);
    const q = Math.max(0, num(o.qty));
    const c = r * num((plats[o.platform] || {}).commission, 0);
    const pur = q * num(p.purchaseCny), f = q * num(p.firstLegCny), l = q * num(p.lastLegCny);
    revenue += r; purchase += pur; logistics += f + l; firstLeg += f; commission += c; qtyAll += q;
    const k = normSku(o.sku);
    if (!skuMap[k]) skuMap[k] = { sku: p.sku, nameZh: p.nameZh, qty: 0, revenue: 0, purchase: 0, logistics: 0, commission: 0 };
    const s = skuMap[k]; s.qty += q; s.revenue += r; s.purchase += pur; s.logistics += f + l; s.commission += c;
  });
  const ex = { ad: 0, storage: 0, refund: 0, fxTax: 0, discount: 0, other: 0 };
  DB.costEntries.forEach(e => {
    const t = parseT(e.date);
    if (t < from || t > to) return;
    ex[FIN_ENTRY_MAP[e.type] || 'other'] += num(e.amountCny);
  });
  const skuRows = Object.keys(skuMap).map(k => {
    const s = skuMap[k];
    const contribution = s.revenue - s.purchase - s.logistics - s.commission;
    return Object.assign({}, s, { contribution: round2(contribution), marginRate: s.revenue > 0 ? contribution / s.revenue : 0 });
  }).sort((a, b) => b.revenue - a.revenue);
  const totalCost = purchase + logistics + commission + ex.ad + ex.storage + ex.refund + ex.fxTax + ex.discount + ex.other;
  const netProfit = revenue - totalCost, grossProfit = revenue - purchase - firstLeg;
  return {
    from: from, to: to, ordersCount: orders.length, qty: qtyAll,
    revenue: round2(revenue), purchase: round2(purchase), logistics: round2(logistics), firstLeg: round2(firstLeg), commission: round2(commission),
    ad: round2(ex.ad), storage: round2(ex.storage), refund: round2(ex.refund), fxTax: round2(ex.fxTax), discount: round2(ex.discount), other: round2(ex.other),
    totalCost: round2(totalCost), netProfit: round2(netProfit), grossProfit: round2(grossProfit),
    grossMarginRate: revenue > 0 ? grossProfit / revenue : 0,
    netMarginRate: revenue > 0 ? netProfit / revenue : 0,
    adRate: revenue > 0 ? ex.ad / revenue : 0,
    aov: orders.length ? revenue / orders.length : 0,
    skuRows: skuRows
  };
}
function rangeDays(days, now) { return { from: dayStart(now) - (days - 1) * DAY, to: now }; }
function rangeAll(now) {
  let min = now;
  DB.orders.forEach(o => { const t = parseT(o.orderTime); if (t && t < min) min = t; });
  DB.costEntries.forEach(e => { const t = parseT(e.date); if (t && t < min) min = t; });
  return { from: dayStart(min), to: now };
}
function dailyFinance(days, now) {
  now = now || Date.now();
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const d0 = dayStart(now) - i * DAY;
    const f = computeFinance(d0, Math.min(d0 + DAY - 1, now));
    out.push({ date: d0, label: fdLabel(d0), revenue: f.revenue, net: f.netProfit, orders: f.ordersCount, cost: f.totalCost });
  }
  return out;
}
function fdLabel(ms) { const d = new Date(ms); return pad2(d.getMonth() + 1) + '/' + pad2(d.getDate()); }
function finGroups(f) {
  return [
    { key: 'purchase', label: '采购成本', value: f.purchase, color: '#1a5cff' },
    { key: 'logistics', label: '头程/尾程物流费', value: f.logistics, color: '#3f8cff' },
    { key: 'commission', label: '平台佣金', value: f.commission, color: '#6f52f5' },
    { key: 'ad', label: '广告费', value: f.ad, color: '#ff8a00' },
    { key: 'storage', label: '仓储费', value: f.storage, color: '#ffb347' },
    { key: 'refund', label: '售后退款损耗', value: f.refund, color: '#e5484d' },
    { key: 'fxTax', label: '汇率与税费', value: f.fxTax, color: '#0fa6a6' },
    { key: 'discount', label: '活动折扣', value: f.discount, color: '#f06a9b' },
    { key: 'other', label: '其他成本', value: f.other, color: '#9aa8c7' }
  ];
}

/* ---------- 报表（运营日报 / 周报） ---------- */
function buildReport(kind, now, refMs) {
  now = now || Date.now();
  const daily = kind === 'daily';
  const ref = refMs == null ? now : refMs;
  let from, to, title, unit;
  if (daily) {
    from = dayStart(ref); to = Math.min(from + DAY - 1, ref === now ? now : from + DAY - 1);
    title = '运营日报 · ' + fmtD(from); unit = '当日';
  } else {
    to = ref; from = dayStart(ref) - 6 * DAY;
    title = '运营周报 · ' + fmtD(from) + ' ~ ' + fmtD(to); unit = '本周';
  }
  const span = to - from + 1;
  const prev = computeFinance(from - span, Math.max(from - 1, from - span));
  const fin = computeFinance(from, to);
  const invAll = computeInventoryAll(now);
  const alertSkus = invAll.filter(x => x.alerts.length);
  const th = DB.settings.thresholds;

  const growth = (cur, old) => {
    if (!old) return '';
    const g = (cur - old) / old;
    return (g >= 0 ? '，环比 +' : '，环比 ') + (g * 100).toFixed(1) + '%';
  };
  const sec = [];
  sec.push({
    h: unit + '销售概览',
    lines: [
      '销售额 ' + fmtCny(fin.revenue) + '，订单 ' + fin.ordersCount + ' 单，客单价 ' + fmtCny(fin.aov) + growth(fin.revenue, prev.revenue),
      '净利润估算 ' + fmtCny(fin.netProfit) + '，净利率 ' + fmtPct(fin.netMarginRate) + '；毛利率（收入−采购−头程）' + fmtPct(fin.grossMarginRate)
    ]
  });
  sec.push({
    h: '广告投入与回报',
    lines: [
      '广告费 ' + fmtCny(fin.ad) + '，占销售额 ' + fmtPct(fin.adRate) + (fin.ad > 0 && fin.revenue > 0 ? '；投入产出比约 1:' + (fin.revenue / fin.ad).toFixed(2) : '；' + unit + '暂无广告花费入账'),
      '广告花费来自「成本明细」中的广告费条目（按平台按天入账）'
    ]
  });
  const high = fin.skuRows.slice().sort((a, b) => b.qty - a.qty).slice(0, 3);
  sec.push({ h: '高销量 SKU', lines: high.length ? high.map((s, i) => '#' + (i + 1) + ' ' + s.sku + ' ' + s.nameZh + '：售出 ' + s.qty + ' 件，销售额 ' + fmtCny(s.revenue) + '，贡献毛利 ' + fmtCny(s.contribution)) : ['该时段暂无订单。'] });
  const low = fin.skuRows.filter(s => s.revenue > 0).sort((a, b) => a.marginRate - b.marginRate).slice(0, 3);
  sec.push({ h: '低利润 SKU', lines: low.length ? low.map(s => s.sku + ' ' + s.nameZh + '：毛利率 ' + fmtPct(s.marginRate) + '，贡献毛利 ' + fmtCny(s.contribution) + '（收入 − 采购 − 头尾程 − 平台佣金）') : ['暂无数据。'] });
  sec.push({
    h: '缺货预警',
    lines: alertSkus.length ? alertSkus.slice(0, 5).map(x => x.sku + ' ' + (x.product ? x.product.nameZh : '') + '：' + x.alerts.map(a => a.label).join('、') + '，可售 ' + fmtDays(x.sellableDays) + '，建议补货 ' + x.suggested + ' 件') : ['当前没有库存预警 SKU。']
  });
  const review = DB.tickets.filter(t => t.status === '待复核');
  const risky = review.filter(t => (t.riskFlags || []).length);
  const waiting = DB.tickets.filter(t => t.status === '待分类' || t.status === '待起草');
  sec.push({
    h: '客服异常汇总',
    lines: [
      '待复核 ' + review.length + ' 条，其中带风险标记（赔付金额/平台申诉/承诺到货/敏感客户）' + risky.length + ' 条；待分类或待起草 ' + waiting.length + ' 条',
      '以上均由人工确认后再在平台发送，工作台不自动发送任何消息'
    ]
  });
  const text = title + '\n' + sec.map(s => '【' + s.h + '】\n' + s.lines.map(l => '· ' + l).join('\n')).join('\n\n') + '\n\n（运营级估算，重要数据按周复盘，正式结算以财务口径为准）';
  return { type: daily ? '日报' : '周报', title: title, period: fmtD(from) + (daily ? '' : ' ~ ' + fmtD(to)), sections: sec, text: text };
}
function saveReport(rep) {
  const item = Object.assign({ id: uid('rep'), createdAt: fmtT(Date.now()) }, rep);
  DB.reports.unshift(item);
  saveDB();
  return item;
}
function buildOrderReport(now) {
  now = now || Date.now();
  const today0 = dayStart(now);
  const all = computeOrdersAll(now);
  const todays = all.filter(x => parseT(x.order.orderTime) >= today0 && parseT(x.order.orderTime) <= now);
  const pending = all.filter(x => x.order.status === '下单' || x.order.status === '备货');
  const exc = all.filter(x => x.exc).sort((a, b) => b.priority - a.priority);
  const delivered = all.filter(x => x.order.status === '签收');
  const byFlag = {};
  exc.forEach(x => x.flags.forEach(f => { byFlag[f] = (byFlag[f] || 0) + 1; }));
  const lines = [
    '今日新单 ' + todays.length + ' 单；当前待发货（下单+备货）' + pending.length + ' 单；已签收 ' + delivered.length + ' 单',
    '异常订单 ' + exc.length + ' 单：' + ['超时未发货', '缺货待补', '物流延迟', '地址异常'].map(f => f + ' ' + (byFlag[f] || 0)).join('，'),
    '优先处理（前 5 条）：',
    ...(exc.slice(0, 5).map((x, i) => (i + 1) + '. ' + x.order.orderNo + '｜' + platformName(x.order.platform) + '｜' + x.order.sku + ' ×' + x.order.qty + '｜' + x.flags.join(' / ') + '｜截止 ' + x.order.deadline))
  ];
  if (!exc.length) lines.push('当前没有异常订单。');
  return { title: '订单日报 · ' + fmtD(now), text: lines.join('\n') };
}

/* ---------- 数据口径体检（图 1 的 5 个口径 + 4 个坑） ---------- */
function runDataChecks() {
  const results = [];
  const issues1 = [];
  const canon = new Map();
  const seen = {};
  DB.products.forEach(p => {
    const k = normSku(p.sku);
    if (seen[k]) issues1.push('SKU 重复：' + p.sku + '（与 ' + seen[k] + ' 重复）'); else seen[k] = p.sku;
    if (!/^[A-Z]{2,3}-\d{3}$/.test(String(p.sku).trim())) issues1.push('SKU 格式不规范：' + p.sku + '（建议 2–3 位大写字母 + 连字符 + 3 位数字）');
    canon.set(k, String(p.sku).trim());
  });
  DB.orders.forEach(o => {
    const c = canon.get(normSku(o.sku));
    if (!c) issues1.push('订单 ' + o.orderNo + ' 引用了不存在的 SKU：' + o.sku);
    else if (o.sku !== c) issues1.push('订单 ' + o.orderNo + ' 的 SKU 写法不一致：' + o.sku + ' → 应为 ' + c);
  });
  DB.inventory.forEach(i => {
    const c = canon.get(normSku(i.sku));
    if (!c) issues1.push('库存表存在未知 SKU：' + i.sku);
    else if (i.sku !== c) issues1.push('库存表 SKU 写法不一致：' + i.sku + ' → 应为 ' + c);
  });
  DB.listings.forEach(l => {
    const c = canon.get(normSku(l.sku));
    if (!c) issues1.push('Listing 引用了不存在的 SKU：' + l.sku);
    else if (l.sku !== c) issues1.push('Listing SKU 写法不一致：' + l.sku + ' → 应为 ' + c);
  });
  results.push({ key: 'sku', name: 'SKU 命名是否唯一、写法是否统一', pass: issues1.length === 0, issues: issues1 });

  const issues2 = [];
  DB.products.forEach(p => {
    if (!(num(p.weightG) > 0)) issues2.push(p.sku + ' 重量缺失或非正数（单位 g）');
    if (!(num(p.purchaseCny) > 0)) issues2.push(p.sku + ' 采购价缺失（单位 元）');
    if (!(num(p.firstLegCny) > 0) || !(num(p.lastLegCny) > 0)) issues2.push(p.sku + ' 头程/尾程物流费缺失');
  });
  DB.orders.forEach(o => { if (!(num(o.qty) > 0)) issues2.push(o.orderNo + ' 数量非正数'); });
  results.push({ key: 'unit', name: '计量单位是否统一（重量 g / 金额 元 / 数量 件）', pass: issues2.length === 0, issues: issues2 });

  const issues3 = [];
  DB.orders.forEach(o => { if (!(o.currency in DB.settings.rates)) issues3.push(o.orderNo + ' 币种 ' + o.currency + ' 未配置汇率'); });
  Object.keys(DB.settings.rates).forEach(c => { if (!(num(DB.settings.rates[c]) > 0)) issues3.push('币种 ' + c + ' 的汇率必须为正数'); });
  results.push({ key: 'currency', name: '币种是否统一换算（原币种保留 + 折算 CNY）', pass: issues3.length === 0, issues: issues3 });

  const issues4 = [];
  const pids = new Set(DB.settings.platforms.map(p => p.id));
  DB.orders.forEach(o => { if (!pids.has(o.platform)) issues4.push(o.orderNo + ' 平台名称不在标准列表：' + o.platform); });
  DB.listings.forEach(l => { if (!pids.has(l.platform)) issues4.push('Listing ' + l.sku + ' 平台名称不在标准列表：' + l.platform); });
  DB.tickets.forEach(t => { if (!pids.has(t.platform)) issues4.push('工单 ' + t.no + ' 平台名称不在标准列表：' + t.platform); });
  results.push({ key: 'platform', name: '平台名称是否统一写法（' + DB.settings.platforms.map(p => p.name).join(' / ') + '）', pass: issues4.length === 0, issues: issues4 });

  const issues5 = [];
  const reT = /^\d{4}-\d{2}-\d{2}( \d{2}:\d{2})?/;
  DB.orders.forEach(o => {
    if (!reT.test(String(o.orderTime)) || !parseT(o.orderTime)) issues5.push(o.orderNo + ' 下单时间格式异常：' + o.orderTime);
    if (o.deadline && (!reT.test(String(o.deadline)) || !parseT(o.deadline))) issues5.push(o.orderNo + ' 截止发货时间格式异常：' + o.deadline);
    if (o.lastTrackAt && (!reT.test(String(o.lastTrackAt)) || !parseT(o.lastTrackAt))) issues5.push(o.orderNo + ' 物流更新时间格式异常：' + o.lastTrackAt);
  });
  DB.costEntries.forEach(e => { if (!/^\d{4}-\d{2}-\d{2}$/.test(String(e.date))) issues5.push('成本条目 ' + e.id + ' 日期格式异常：' + e.date); });
  results.push({ key: 'time', name: '时间格式是否一致（YYYY-MM-DD HH:mm）', pass: issues5.length === 0, issues: issues5 });
  return results;
}
function fixSkuVariants() {
  let n = 0;
  const canon = new Map(DB.products.map(p => [normSku(p.sku), String(p.sku).trim()]));
  const fixArr = arr => arr.forEach(item => {
    if (!item.sku) return;
    const c = canon.get(normSku(item.sku));
    if (c && item.sku !== c) { item.sku = c; n++; }
  });
  fixArr(DB.orders); fixArr(DB.inventory); fixArr(DB.listings); fixArr(DB.costEntries); fixArr(DB.tickets);
  if (n) saveDB();
  return n;
}
function runPitfallChecks() {
  const checks = runDataChecks();
  const skuOk = checks.find(c => c.key === 'sku').pass;
  const invSkus = new Set(DB.inventory.map(i => normSku(i.sku)));
  const unknownOrders = DB.orders.filter(o => !invSkus.has(normSku(o.sku)) || !findProduct(o.sku));
  const missingCost = DB.products.filter(p => !(num(p.firstLegCny) > 0) || !(num(p.lastLegCny) > 0));
  const six = [DB.products.length, DB.orders.length, DB.inventory.length, DB.costEntries.length, DB.tickets.length + DB.settings.templates.length, DB.reports.length + DB.surveys.length];
  const shortage = DB.orders.filter(o => (o.status === '下单' || o.status === '备货') && findInventory(o.sku) && num(findInventory(o.sku).available) < num(o.qty)).length;
  return [
    { key: 'sameSku', name: '同一个 SKU 多种写法', pass: skuOk, detail: skuOk ? '全部 SKU 写法统一' : '存在 SKU 写法变体，可用上方「口径体检」一键规范' },
    { key: 'orderInv', name: '订单和库存表对不上', pass: unknownOrders.length === 0, detail: unknownOrders.length ? unknownOrders.length + ' 笔订单找不到对应库存记录' : (shortage ? 'SKU 全部能对上；其中 ' + shortage + ' 笔待发货订单库存不足，已标记为“缺货待补”' : '订单与库存的 SKU 全部对得上') },
    { key: 'cost', name: '成本只算采购价，漏掉广告和物流', pass: missingCost.length === 0, detail: missingCost.length ? missingCost.length + ' 个 SKU 缺头程/尾程物流费' : '每个 SKU 都登记了采购价 + 头程 + 尾程；30 天内广告/仓储/退款等已入账 ' + DB.costEntries.length + ' 笔' },
    { key: 'files', name: '文件分散在 Excel、聊天记录、邮件里', pass: six.every(n => n > 0), detail: '商品 / 订单 / 库存 / 成本 / 客服与模板 / 报表与调研 六类资料都收进了同一个工作台' }
  ];
}

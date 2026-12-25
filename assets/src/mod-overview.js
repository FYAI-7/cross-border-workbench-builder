'use strict';
registerModule({
  id: 'overview', name: '总览驾驶舱', sub: '把商品、订单、库存、客服与利润串成一条工作流 · 关键节点人工把关', icon: 'overview',
  render(root) {
    const now = Date.now();
    const today0 = dayStart(now);
    const all = computeOrdersAll(now);
    const exc = getExceptionOrders(now);
    const invAll = computeInventoryAll(now);
    const alertInv = invAll.filter(x => x.alerts.length);
    const outCount = invAll.filter(x => x.available <= 0).length;
    const pendingOrders = all.filter(x => x.order.status === '下单' || x.order.status === '备货');
    const todays = all.filter(x => parseT(x.order.orderTime) >= today0 && parseT(x.order.orderTime) <= now);
    const todaySales = todays.reduce((s, x) => s + x.cny, 0);
    const fin30 = computeFinance(dayStart(now) - 29 * DAY, now);
    const pendingListings = DB.listings.filter(l => l.status === 'pending');
    const waitingTickets = DB.tickets.filter(t => t.status === '待分类' || t.status === '待起草');
    const reviewTickets = DB.tickets.filter(t => t.status === '待复核');
    const riskyTickets = reviewTickets.filter(t => (t.riskFlags || []).length);
    const checks = runDataChecks();
    const failedChecks = checks.filter(c => !c.pass);
    const daily14 = dailyFinance(14, now);
    const hour = new Date(now).getHours();
    const greet = hour < 6 ? '夜深了' : hour < 12 ? '上午好' : hour < 18 ? '下午好' : '晚上好';

    const centers = [
      { id: 'products', name: '商品资料中心', sub: '商品库 + Listing 工坊', cls: '', icon: 'box', stat: DB.products.length + ' 个 SKU · 待复核 Listing <b>' + pendingListings.length + '</b> 条', query: 'tab=listing' },
      { id: 'market', name: '市场调研中心', sub: '竞品库 + 选品评估', cls: 'purple', icon: 'search', stat: DB.competitors.length + ' 个竞品 · ' + DB.surveys.length + ' 个调研项目', query: '' },
      { id: 'orders', name: '订单管理中心', sub: '多平台汇总 + 异常识别', cls: 'orange', icon: 'cart', stat: DB.orders.length + ' 单 · 异常 <b>' + exc.length + '</b> 单 · 待发货 ' + pendingOrders.length, query: 'view=exception' },
      { id: 'inventory', name: '库存补货中心', sub: '缺货预警 + 补货建议', cls: 'teal', icon: 'inventory', stat: '<b>' + alertInv.length + '</b> 个 SKU 预警 · 缺货 <b>' + outCount + '</b> 个', query: '' },
      { id: 'service', name: '多语言客服中心', sub: '分类 + 多语言草稿 + 模板', cls: 'green', icon: 'headset', stat: '待处理 ' + waitingTickets.length + ' 条 · 待复核 <b>' + reviewTickets.length + '</b> 条', query: '' },
      { id: 'finance', name: '利润分析中心', sub: '运营级利润看板 + 日报周报', cls: 'red', icon: 'chart', stat: '近30天净利 <b>' + fmtCnyInt(fin30.netProfit) + '</b> · 净利率 ' + fmtPct(fin30.netMarginRate), query: '' }
    ].filter(c => !APP.modules || APP.modules.indexOf(c.id) >= 0);

    const todos = [];
    exc.slice(0, 3).forEach(x => todos.push({
      icon: 'truck', cls: (x.priority >= 4 ? 'red' : 'orange'),
      title: x.order.orderNo + ' · ' + platformName(x.order.platform) + ' · ' + x.flags.join(' / '),
      desc: x.order.sku + ' ×' + x.order.qty + ' · ' + x.order.customer + ' · 截止 ' + x.order.deadline,
      goto: 'orders', query: 'view=exception'
    }));
    alertInv.slice().sort((a, b) => b.alerts.length - a.alerts.length).slice(0, 2).forEach(x => todos.push({
      icon: 'inventory', cls: 'orange',
      title: x.sku + ' ' + (x.product ? x.product.nameZh : '') + '：' + x.alerts.map(a => a.label).join('、'),
      desc: '可售 ' + fmtDays(x.sellableDays) + ' · 可用 ' + x.available + ' · 建议补货 ' + x.suggested + ' 件',
      goto: 'inventory', query: 'sku=' + encodeURIComponent(x.sku)
    }));
    if (pendingListings.length) todos.push({ icon: 'box', cls: 'purple', title: pendingListings.length + ' 条 Listing 等待人工复核', desc: '先让 AI 出初稿，再按平台规则改一遍', goto: 'products', query: 'tab=listing' });
    if (reviewTickets.length) todos.push({ icon: 'headset', cls: 'green', title: reviewTickets.length + ' 条客服回复待人工确认', desc: '其中带风险标记 ' + riskyTickets.length + ' 条（赔付金额 / 平台申诉 / 承诺到货 / 敏感客户）', goto: 'service', query: 'status=' + encodeURIComponent('待复核') });
    if (failedChecks.length) todos.push({ icon: 'data', cls: 'teal', title: '数据口径体检：' + failedChecks.length + ' 项需要规范', desc: '先把四类底层数据理顺，后面的分析才准', goto: 'data', query: '' });
    if (APP.modules) todos.forEach(t => { if (APP.modules.indexOf(t.goto) < 0) t.goto = ''; });

    const html =
      '<div class="hero">' +
      '<div class="row between top">' +
      '<div><h2>' + greet + '，这是今天的跨境运营全景</h2>' +
      '<p>商品、订单、库存、客服、利润全部来自同一份数据实时计算；AI 只做整理和起草，涉及改订单、退款、付款、上架发布和发送消息，一律由你确认。</p>' +
      '<div class="hero-pills"><span class="hero-pill">演示类目 · ' + esc(APP.categoryLabel) + '</span><span class="hero-pill">今日新单 <b>' + todays.length + '</b></span><span class="hero-pill">待发货 <b>' + pendingOrders.length + '</b></span><span class="hero-pill">异常订单 <b>' + exc.length + '</b></span><span class="hero-pill">低库存/缺货预警 <b>' + alertInv.length + '</b></span></div></div>' +
      '<div class="hero-side"><div class="hero-kpi-label">近 30 天净利润估算</div><div class="hero-kpi-num">' + fmtCnyInt(fin30.netProfit) + '</div><div class="hero-kpi-label">销售额 ' + fmtCnyInt(fin30.revenue) + ' · 净利率 ' + fmtPct(fin30.netMarginRate) + '</div></div>' +
      '</div></div>' +

      '<div class="kpi-grid section-gap">' +
      kpi('cart', '', '今日销售额', fmtCny(todaySales), '今日 ' + todays.length + ' 单 · 客单价 ' + fmtCny(todays.length ? todaySales / todays.length : 0), 'blue') +
      kpi('cart', 'orange', '待发货订单', String(pendingOrders.length), '下单 + 备货状态，尽快处理后不超时') +
      kpi('alert', 'red', '异常订单', String(exc.length), '超时 ' + exc.filter(x => x.flags.indexOf('超时未发货') >= 0).length + ' · 缺货 ' + exc.filter(x => x.flags.indexOf('缺货待补') >= 0).length + ' · 物流延迟 ' + exc.filter(x => x.flags.indexOf('物流延迟') >= 0).length, 'red') +
      kpi('inventory', 'orange', '缺货 / 预警 SKU', outCount + ' / ' + alertInv.length, '已缺货 ' + outCount + ' 个 · 全部预警 ' + alertInv.length + ' 个', 'orange') +
      kpi('box', 'purple', '待复核 Listing', String(pendingListings.length), 'AI 草稿必须人工复核后才能发布', '') +
      kpi('headset', 'green', '待处理客服', String(waitingTickets.length + reviewTickets.length), '待分类/起草 ' + waitingTickets.length + ' · 待复核 ' + reviewTickets.length, 'green') +
      kpi('chart', '', '近 30 天毛利率（商品口径）', fmtPct(fin30.grossMarginRate), '收入−采购−头程 后 ÷ 收入', 'blue') +
      kpi('data', failedChecks.length ? 'red' : 'green', '数据健康度', (checks.length - failedChecks.length) + ' / ' + checks.length, failedChecks.length ? '有 ' + failedChecks.length + ' 项口径待规范' : '5 个关键口径全部通过', failedChecks.length ? 'red' : 'green') +
      '</div>' +

      '<div class="cols-main section-gap">' +
      '<div>' +
      '<div class="card"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('overview', 16) + '</span>六个中心，一个工作台</div><div class="card-desc">少切后台：点任意卡片进入对应中心，数据互相关联</div></div></div>' +
      '<div class="cols-3">' + centers.map(c =>
        '<button type="button" class="center-card ' + c.cls + '" data-goto="' + c.id + '" data-query="' + esc(c.query) + '">' +
        '<div class="cc-top"><span class="cc-ico">' + icon(c.icon, 20) + '</span><div><div class="cc-name">' + esc(c.name) + '</div><div class="cc-sub">' + esc(c.sub) + '</div></div></div>' +
        '<div class="cc-stat">' + c.stat + '</div><span class="cc-go">进入' + icon('right', 13) + '</span></button>'
      ).join('') + '</div></div>' +

      '<div class="card section-gap"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('chart', 16) + '</span>近 14 天销售额趋势（CNY）</div><div class="card-desc">来自订单中心：按每日订单金额 × 下单时汇率折算，订单或汇率一改，图跟着变</div></div><span class="pill blue">14 天合计 ' + fmtCnyInt(daily14.reduce((s, d) => s + d.revenue, 0)) + '</span></div>' +
      simpleBars(daily14.map(d => ({ label: fdLabel(d.date), value: d.revenue, tip: dayKey(d.date) + '：销售额 ' + fmtCny(d.revenue) + ' · 订单 ' + d.orders + ' 单 · 净利 ' + fmtCny(d.net) }))) +
      '</div>' +
      '</div>' +

      '<div>' +
      '<div class="card"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('clock', 16) + '</span>待办 · 先处理最影响口碑和时效的</div><div class="card-desc">按优先级聚合自订单 / 库存 / Listing / 客服 / 数据体检</div></div></div>' +
      (todos.length ? '<div class="todo-list">' + todos.map(t =>
        '<div class="todo-item" data-goto="' + t.goto + '" data-query="' + esc(t.query) + '"><span class="todo-ico ' + t.cls + '">' + icon(t.icon, 16) + '</span><div class="todo-main"><div class="todo-title">' + esc(t.title) + '</div><div class="todo-desc">' + esc(t.desc) + '</div></div><span class="todo-go">去处理' + icon('right', 12) + '</span></div>'
      ).join('') + '</div>' : '<div class="empty">今天没有待办，保持住。</div>') +
      '</div>' +

      '<div class="card section-gap"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('shield', 16) + '</span>数据口径体检 · 5 项</div><div class="card-desc">对应图 1「先统一 5 个关键口径」</div></div><button type="button" class="btn ghost sm" data-goto="data">查看详情</button></div>' +
      '<ul class="check-list">' + checks.map(c =>
        '<li><span class="ck ' + (c.pass ? '' : 'bad') + '">' + icon(c.pass ? 'check' : 'x', 12) + '</span><div><b>' + esc(c.name) + '</b><div class="small muted">' + (c.pass ? '通过' : esc(c.issues[0]) + (c.issues.length > 1 ? ' 等 ' + c.issues.length + ' 项' : '')) + '</div></div></li>'
      ).join('') + '</ul></div>' +

      '<div class="card section-gap orange-tint"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('alert', 16) + '</span>库存风险 TOP</div><div class="card-desc">缺货不是突然发生的：可售天数 < 采购周期就该动手</div></div><button type="button" class="btn ghost sm" data-goto="inventory">去补货</button></div>' +
      (alertInv.length ? alertInv.slice().sort((a, b) => (a.sellableDays == null ? 999 : a.sellableDays) - (b.sellableDays == null ? 999 : b.sellableDays)).slice(0, 4).map(x =>
        '<div class="row between" style="padding:7px 0;border-bottom:1px dashed #ffe7cc"><div style="min-width:0"><div class="b small">' + esc(x.sku) + ' ' + esc(x.product ? x.product.nameZh : '') + '</div><div class="mini-note">' + x.alerts.map(a => esc(a.label)).join(' · ') + '</div></div><div class="right nowrap"><div class="b small" style="color:' + (x.alerts.some(a => a.kind === 'red') ? '#d63a40' : '#c07a00') + '">可售 ' + fmtDays(x.sellableDays) + '</div><div class="mini-note">建议补货 ' + x.suggested + ' 件</div></div></div>'
      ).join('') : '<div class="empty">暂无库存风险</div>') +
      '</div>' +
      '</div></div>';

    root.innerHTML = '<div class="mod">' + html + '</div>';
    const el = root.firstElementChild;
    el.addEventListener('click', e => {
      const g = e.target.closest('[data-goto]');
      if (!g) return;
      go(g.dataset.goto, g.dataset.query || '');
    });
  }
});

function kpi(iconName, iconCls, label, value, sub, valCls) {
  return '<div class="kpi"><div class="kpi-ico ' + (iconCls || '') + '">' + icon(iconName, 20) + '</div><div class="kpi-meta"><div class="kpi-label">' + esc(label) + '</div><div class="kpi-val ' + (valCls || '') + '">' + esc(value) + '</div><div class="kpi-sub">' + esc(sub) + '</div></div></div>';
}

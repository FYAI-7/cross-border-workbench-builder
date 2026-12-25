'use strict';
/* ================== 利润分析中心：成本结构 + 净利润估算 + 日报周报 ================== */
const _finUI = { seg: 'd7' };
const FIN_SEGS = [['today', '今日'], ['d7', '近7天'], ['d30', '近30天'], ['all', '全部']];

function finRange(seg, now) {
  if (seg === 'today') return rangeDays(1, now);
  if (seg === 'd30') return rangeDays(30, now);
  if (seg === 'all') return rangeAll(now);
  return rangeDays(7, now);
}
function finSegLabel(seg) { const f = FIN_SEGS.find(s => s[0] === seg); return f ? f[1] : '近7天'; }

function costEntryModal(preset) {
  preset = preset || {};
  const body = '<div class="form-grid">' +
    '<label class="field"><span>发生日期 <em>*</em></span><input type="date" id="ce-date" value="' + esc(preset.date || dayKey(Date.now())) + '"></label>' +
    '<label class="field"><span>成本类型 <em>*</em></span><select id="ce-type">' + COST_TYPES.map(t => '<option' + (t === (preset.type || '广告费') ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></label>' +
    '<label class="field"><span>金额（折合人民币 ¥）<em>*</em></span><input type="number" id="ce-amt" min="0" step="0.01" placeholder="例如 1280.00"></label>' +
    '<label class="field"><span>平台（可选）</span><select id="ce-plat"><option value="">— 不指定 —</option>' + DB.settings.platforms.map(p => '<option value="' + esc(p.id) + '">' + esc(p.name) + '</option>').join('') + '</select></label>' +
    '<label class="field"><span>关联 SKU（可选）</span><select id="ce-sku"><option value="">— 不指定 —</option>' + DB.products.map(p => '<option value="' + esc(p.sku) + '">' + esc(p.sku + ' ' + p.nameZh) + '</option>').join('') + '</select></label>' +
    '<label class="field"><span>关联订单号（可选）</span><input type="text" id="ce-ord" placeholder="如 OD20318"></label>' +
    '<label class="field span2"><span>备注</span><input type="text" id="ce-note" placeholder="例如 站内广告费 / 德国站退款"></label>' +
    '</div><div class="notice mt12">' + icon('info', 15) + '<div>录入后立即计入利润估算与运营报表：广告费 / 仓储费 / 退款损耗 / 退货补发 / 活动折扣 / 汇率波动 / 税费 / 其他，按类型自动归入对应成本项。</div></div>' +
    '<div class="modal-foot"><button type="button" class="btn ghost" data-mc>取消</button><button type="button" class="btn" data-ms>' + icon('save', 14) + ' 保存成本条目</button></div>';
  openModal({
    title: '记一笔成本', sub: '运营级估算口径：统一折算为人民币入账，不是正式记账凭证', size: 'lg', body: body,
    onMount(el, h) {
      el.querySelector('[data-mc]').onclick = h.close;
      el.querySelector('[data-ms]').onclick = () => {
        const g = id => el.querySelector('#' + id).value;
        const date = g('ce-date'), amt = num(g('ce-amt'));
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { toast('请选择发生日期', 'err'); return; }
        if (!(amt > 0)) { toast('金额必须大于 0', 'err'); return; }
        DB.costEntries.push({ id: uid('ce'), date: date, type: g('ce-type'), amountCny: round2(amt), platform: g('ce-plat'), sku: g('ce-sku'), orderNo: g('ce-ord').trim(), note: g('ce-note').trim() });
        saveDB(); h.close(); toast('成本条目已入账，利润与报表已重算', 'ok'); refreshRoute();
      };
    }
  });
}

function showReportModal(rep, saved) {
  openModal({
    title: rep.title || '运营报表', sub: '生成于 ' + fmtT(Date.now()) + (rep.period ? ' · 统计区间 ' + esc(rep.period) : '') + ' · 运营级估算，正式结算以财务口径为准', size: 'lg',
    body: '<textarea class="prompt-box" readonly>' + esc(rep.text) + '</textarea>' +
      '<div class="notice orange mt12">' + icon('alert', 15) + '<div>报表由工作台按当前数据实时汇总，不含任何预测；对外转发前请人工核对关键数字。</div></div>' +
      '<div class="modal-foot"><button type="button" class="btn ghost" data-mc>关闭</button><button type="button" class="btn soft" data-cp>' + icon('copy', 14) + ' 复制全文</button>' +
      (saved ? '' : '<button type="button" class="btn orange" data-sv>' + icon('save', 14) + ' 保存到报表归档</button>') + '</div>',
    onMount(el, h) {
      el.querySelector('[data-mc]').onclick = h.close;
      el.querySelector('[data-cp]').onclick = () => copyText(rep.text).then(ok => toast(ok ? '报表已复制，可直接粘贴到工作群' : '复制失败，请手动全选复制', ok ? 'ok' : 'err'));
      const sv = el.querySelector('[data-sv]');
      if (sv) sv.onclick = () => {
        saveReport({ type: rep.type || '日报', title: rep.title, period: rep.period || '', sections: rep.sections || [], text: rep.text });
        toast('已保存到报表归档', 'ok'); h.close(); refreshRoute();
      };
    }
  });
}

function openAiReviewModal(obj) {
  const arr = k => Array.isArray(obj[k]) ? obj[k].filter(Boolean).map(String) : [];
  const col = (title, items) => '<div style="flex:1;min-width:190px"><div class="card-title" style="font-size:13px">' + title + '</div>' +
    (items.length ? '<div class="rule-list mt8">' + items.map(a => '<div class="r"><b>·</b><span>' + esc(a) + '</span></div>').join('') + '</div>' : '<div class="mini-note mt8">（无）</div>') + '</div>';
  openModal({
    title: 'AI 利润复盘建议', sub: 'AI 只基于工作台给出的估算数据给建议，不构成财务、投资或定价结论', size: 'lg',
    body: (obj.summary ? '<div class="notice">' + icon('spark', 16) + '<div>' + esc(obj.summary) + '</div></div>' : '') +
      '<div class="row top mt12" style="gap:18px">' + col('做得好的点', arr('highlights')) + col('需要关注的风险', arr('risks')) + col('下周可执行动作', arr('actions')) + '</div>' +
      '<div class="notice orange mt12">' + icon('alert', 15) + '<div>以上为 AI 建议，请结合真实账单人工复核后，再决定是否调整广告预算、售价或采购计划。</div></div>' +
      '<div class="modal-foot"><button type="button" class="btn ghost" data-mc>关闭</button></div>',
    onMount(el, h) { el.querySelector('[data-mc]').onclick = h.close; }
  });
}

registerModule({
  id: 'finance', name: '利润分析中心',
  sub: '收入 − 采购 − 头程尾程 − 平台佣金 − 广告/仓储/退款/折扣/税费 = 净利润估算；按 SKU、按天、按周拆开看',
  icon: 'chart',
  render(root, params) {
    const rerender = () => this.render(root, {});
    if (params && params.seg && FIN_SEGS.some(s => s[0] === params.seg)) _finUI.seg = params.seg;
    const now = Date.now();
    const seg = _finUI.seg;
    const rg = finRange(seg, now);
    const fin = computeFinance(rg.from, rg.to);
    const groups = finGroups(fin);
    const rev = fin.revenue;
    const trendDays = (seg === 'd30' || seg === 'all') ? 30 : 14;
    const daily = dailyFinance(trendDays, now).map(d => ({
      label: d.label, revenue: d.revenue, net: d.net,
      tip: d.label + '：收入 ' + fmtCny(d.revenue) + '，净利润估算 ' + fmtCny(d.net) + '，订单 ' + d.orders + ' 单'
    }));
    const fromDay = dayKey(rg.from), toDay = dayKey(rg.to);
    const entries = DB.costEntries.filter(e => e.date >= fromDay && e.date <= toDay).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    const pnl = [
      ['销售收入', rev, '订单金额按币种汇率折算为 CNY，共 ' + fin.ordersCount + ' 单 / ' + fin.qty + ' 件', 'b'],
      ['采购成本', -fin.purchase, '售出数量 × 商品采购价（元/件）', ''],
      ['头程 / 尾程物流费', -fin.logistics, '头程 ' + fmtCnyInt(fin.firstLeg) + ' + 尾程 ' + fmtCnyInt(fin.logistics - fin.firstLeg) + '（按售出数量摊分）', ''],
      ['平台佣金', -fin.commission, '订单金额 × 各平台佣金率', ''],
      ['广告费', -fin.ad, '来自成本明细中的广告费条目（按平台按天入账）', ''],
      ['仓储费', -fin.storage, '仓储 / 长期仓储 / 销毁等费用', ''],
      ['售后退款损耗', -fin.refund, '退款损耗 + 退货补发（含补发运费）', ''],
      ['活动折扣', -fin.discount, '优惠券、秒杀、活动折扣让利', ''],
      ['汇率与税费', -fin.fxTax, '结汇损失 + 平台代扣税费', ''],
      ['其他成本', -fin.other, '样品、包材、工具等杂项', ''],
      ['总成本', -fin.totalCost, '以上 9 项成本合计', 'b'],
      ['净利润估算', fin.netProfit, '销售收入 − 总成本；净利率 ' + fmtPct(fin.netMarginRate), 'b']
    ];
    const rois = fin.ad > 0 && rev > 0 ? (rev / fin.ad).toFixed(2) : '—';

    const html =
      '<div class="kpi-grid">' +
      kpi('yen', '', '销售收入', fmtCnyInt(rev), fin.ordersCount + ' 单 · ' + fin.qty + ' 件 · ' + finSegLabel(seg), 'blue') +
      kpi('cart', 'orange', '总成本', fmtCnyInt(fin.totalCost), rev > 0 ? '占收入 ' + fmtPct(fin.totalCost / rev) : '—', 'orange') +
      kpi('target', 'green', '净利润估算', fmtCnyInt(fin.netProfit), '净利率 ' + fmtPct(fin.netMarginRate), fin.netProfit >= 0 ? 'green' : 'red') +
      kpi('chart', 'purple', '毛利率（商品口径）', fmtPct(fin.grossMarginRate), '（收入 − 采购 − 头程）÷ 收入', '') +
      kpi('spark', 'teal', '广告花费', fmtCnyInt(fin.ad), '占销售额 ' + fmtPct(fin.adRate) + ' · 投产比 1:' + rois, '') +
      kpi('cart', '', '客单价', fmtCny(fin.aov), '销售收入 ÷ 订单数', '') +
      kpi('box', 'red', '售后退款损耗', fmtCnyInt(fin.refund), rev > 0 ? '占收入 ' + fmtPct(fin.refund / rev) : '—', 'red') +
      kpi('file', 'orange', '成本条目', entries.length + ' 笔', '区间内 ' + fmtD(rg.from) + ' ~ ' + fmtD(rg.to), '') +
      '</div>' +

      '<div class="notice mt12">' + icon('info', 15) + '<div><b>口径说明：</b>本页为<b>运营级利润估算</b>，用于日常复盘和发现异常，不是正式财务报表；正式结算请以平台结算单与财务账为准。统计区间：' + fmtD(rg.from) + ' ~ ' + fmtD(rg.to) + '</div></div>' +

      '<div class="card section-gap"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('chart', 15) + '</span>利润构成 · 近 9 项成本全部纳入</div><div class="card-desc">左边看成本结构占比，右边是「收入 → 净利润」的完整推导，每一行都能在成本明细里找到来源</div></div>' +
      '<div class="toolbar"><div class="seg">' + FIN_SEGS.map(s => '<button type="button" class="' + (s[0] === seg ? 'active' : '') + '" data-act="seg" data-id="' + s[0] + '">' + s[1] + '</button>').join('') + '</div></div></div>' +
      '<div class="cols-side">' +
      '<div><div class="mini-note mb8">总成本构成 · ' + fmtCnyInt(fin.totalCost) + '</div>' + donutHTML(groups, fmtCnyInt(fin.totalCost), '总成本') +
      '<div class="mt12"><div class="card-title" style="font-size:13px;margin-bottom:8px">毛利 vs 净利</div>' +
      '<div class="formula-box"><span class="fx">收入 ' + fmtCnyInt(rev) + '</span><span class="op">−</span><span class="fx">采购 ' + fmtCnyInt(fin.purchase) + '</span><span class="op">−</span><span class="fx">头程 ' + fmtCnyInt(fin.firstLeg) + '</span><span class="op">=</span><span class="fx">毛利 ' + fmtCnyInt(fin.grossProfit) + '（' + fmtPct(fin.grossMarginRate) + '）</span></div>' +
      '<div class="mini-note mt8">毛利率（商品口径）只看采购与头程，不含尾程、佣金、广告等；净利率扣完所有成本。两个都要看，别被“毛利率很高”骗了。</div></div></div>' +
      '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>利润推导项</th><th class="num">金额（CNY）</th><th class="num">占收入</th><th>算法 / 来源</th></tr></thead><tbody>' +
      pnl.map((r, i) => {
        const val = r[1], isB = r[3] === 'b';
        const cls = i === pnl.length - 1 ? ' style="color:' + (fin.netProfit >= 0 ? '#0e8a47' : '#d63a40') + '"' : '';
        return '<tr' + (isB ? ' style="background:#f8fbff"' : '') + '><td class="' + (isB ? 'b' : '') + '">' + r[0] + '</td><td class="num ' + (isB ? 'b' : '') + '"' + cls + '>' + fmtCny(val) + '</td><td class="num">' + (rev > 0 ? (Math.abs(val) / rev * 100).toFixed(1) + '%' : '—') + '</td><td class="small muted">' + r[2] + '</td></tr>';
      }).join('') +
      '</tbody></table></div></div></div>' +

      '<div class="cols-main section-gap">' +
      '<div>' +
      '<div class="card"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('chart', 15) + '</span>近 ' + trendDays + ' 天收入 vs 净利润（按天）</div><div class="card-desc">同一天的收入和净利润并排看，广告投入或退款集中发生的那天会很明显</div></div></div>' +
      '<div class="chart-legend-line"><span><i style="background:#1a5cff"></i>销售收入</span><span><i style="background:#12a150"></i>净利润估算</span><span class="mini-note">悬停柱形看当日明细</span></div>' +
      groupBars(daily, [{ key: 'revenue', cls: '' }, { key: 'net', cls: 'green' }]) +
      '<div class="mini-note mt8">说明：按订单下单时间归集到天；新单在当天全额计入收入，退款/广告等按成本条目日期归集。所以单日净利波动属于正常现象。</div></div>' +

      '<div class="card section-gap"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('box', 15) + '</span>SKU 利润排行 · ' + fin.skuRows.length + ' 个出单 SKU</div><div class="card-desc">贡献毛利 = 收入 − 采购 − 头尾程物流 − 平台佣金（不含广告、仓储等公摊）</div></div>' +
      '<button type="button" class="btn ghost sm" data-act="export-sku">' + icon('download', 13) + ' 导出 CSV</button></div>' +
      (fin.skuRows.length ?
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>SKU / 商品</th><th class="num">销量</th><th class="num">销售收入</th><th class="num">采购+物流</th><th class="num">平台佣金</th><th class="num">贡献毛利</th><th class="num">毛利率</th></tr></thead><tbody>' +
        fin.skuRows.map((s, i) => {
          const m = s.marginRate;
          const color = m >= 0.35 ? '#0e8a47' : (m >= 0.15 ? '#1d3160' : '#d63a40');
          return '<tr><td><div class="prod-cell">' + thumbHTML(findProduct(s.sku), 'sm') + '<div><div class="cell-main">#' + (i + 1) + ' ' + esc(s.nameZh) + '</div><div class="cell-sub">' + esc(s.sku) + '</div></div></div></td>' +
            '<td class="num">' + s.qty + '</td><td class="num">' + fmtCny(s.revenue) + '</td><td class="num">' + fmtCny(s.purchase + s.logistics) + '</td><td class="num">' + fmtCny(s.commission) + '</td>' +
            '<td class="num b">' + fmtCny(s.contribution) + '</td><td class="num b" style="color:' + color + '">' + fmtPct(m) + '</td></tr>';
        }).join('') +
        '</tbody></table></div>' : '<div class="empty"><div class="big">¥</div>该区间还没有订单，换个时间范围看看</div>') +
      '</div>' +

      '<div class="card section-gap"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('file', 15) + '</span>成本明细（区间内 ' + entries.length + ' 笔）</div><div class="card-desc">广告费、仓储费、退款损耗、活动折扣、汇率税费等在这里逐笔登记，利润页实时重算</div></div>' +
      '<div class="toolbar"><button type="button" class="btn ghost sm" data-act="export-cost">' + icon('download', 13) + ' 导出 CSV</button><button type="button" class="btn orange sm" data-act="add-cost">' + icon('plus', 13) + ' 记一笔成本</button></div></div>' +
      (entries.length ?
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>日期</th><th>类型</th><th class="num">金额（CNY）</th><th>平台</th><th>关联</th><th>备注</th><th>操作</th></tr></thead><tbody>' +
        entries.map(e => '<tr><td class="nowrap">' + esc(e.date) + '</td><td>' + pill(e.type, e.type === '广告费' ? 'orange' : (e.type === '退款损耗' || e.type === '退货补发' ? 'red' : (e.type === '活动折扣' ? 'purple' : 'blue'))) + '</td>' +
          '<td class="num b">' + fmtCny(e.amountCny) + '</td><td>' + (e.platform ? pfBadge(e.platform) : '<span class="muted">—</span>') + '</td>' +
          '<td class="small">' + esc([e.sku, e.orderNo].filter(Boolean).join(' · ') || '—') + '</td><td class="small">' + esc(e.note || '') + '</td>' +
          '<td><button type="button" class="btn danger xs" data-act="del-cost" data-id="' + esc(e.id) + '">删除</button></td></tr>').join('') +
        '</tbody></table></div>' : '<div class="empty">区间内还没有成本条目，点右上角「记一笔成本」录入第一笔</div>') +
      '</div>' +
      '</div>' +

      '<div>' +
      '<div class="card orange-tint"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('alert', 15) + '</span>最容易漏算的 4 项成本</div><div class="card-desc">很多店铺账面赚钱、实际不赚钱，就是因为这几项没入账</div></div></div>' +
      '<div class="cols-4" style="grid-template-columns:1fr">' +
      [['退款损耗', '退货与补发成本', fin.refund, '别只记退款金额：退回的运费、补发的货值都要算进去。', '退款损耗'],
       ['活动折扣', '平台活动折扣', fin.discount, '优惠券、秒杀、满减让利按活动单独记，否则收入看着高、利润被吃掉。', '活动折扣'],
       ['汇率波动', '汇率波动与税费', fin.fxTax, '结汇损失、平台代扣税费都按实际发生额记一笔。', '汇率波动'],
       ['仓储费', '仓储与长期滞销费用', fin.storage + fin.other, '月仓储费、长期仓储费、销毁费最容易忘；滞销库存还在持续烧钱。', '仓储费']].map(o =>
        '<div class="notice orange" style="align-items:flex-start"><div style="flex:1;min-width:0"><b>' + o[1] + '</b>　<span class="b">' + fmtCny(o[2]) + '</span><div class="small mt4">' + o[3] + '</div>' +
        '<button type="button" class="btn soft xs mt8" data-act="add-cost" data-type="' + o[4] + '">' + icon('plus', 12) + ' 记一笔' + o[0] + '</button></div></div>').join('') +
      '</div></div>' +

      '<div class="card section-gap"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('file', 15) + '</span>运营报表：日报 / 周报</div><div class="card-desc">一键汇总销售、广告、爆品与低利润 SKU、缺货预警、客服异常</div></div></div>' +
      '<div class="row"><button type="button" class="btn sm" data-act="gen-daily">' + icon('file', 14) + ' 生成今日运营日报</button><button type="button" class="btn orange sm" data-act="gen-weekly">' + icon('file', 14) + ' 生成近 7 天周报</button></div>' +
      '<div class="divider"></div><div class="mini-note mb8">报表归档（' + DB.reports.length + ' 份，含订单日报；保存后可随时查看、复制）</div>' +
      (DB.reports.length ?
        '<div class="todo-list">' + DB.reports.map(r =>
          '<div class="todo-item" data-act="view-rep" data-id="' + esc(r.id) + '"><span class="todo-ico ' + (r.type === '周报' ? 'purple' : (r.type === '订单日报' ? 'teal' : 'orange')) + '">' + icon(r.type === '周报' ? 'chart' : 'file', 16) + '</span>' +
          '<div class="todo-main"><div class="todo-title">' + esc(r.title || r.type || '报表') + '</div><div class="todo-desc">' + esc((r.type || '日报') + ' · ' + (r.period || '') + ' · 保存于 ' + (r.createdAt || '')) + '</div></div>' +
          '<span class="todo-go">查看' + icon('right', 12) + '</span>' +
          '<button type="button" class="btn danger xs" data-act="del-rep" data-id="' + esc(r.id) + '">删除</button></div>').join('') + '</div>'
        : '<div class="empty">还没有归档报表，生成一份日报或周报后点「保存到报表归档」</div>') +
      '</div>' +

      '<div class="card section-gap"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('spark', 15) + '</span>AI 利润复盘任务包</div><div class="card-desc">把当前区间的利润结构交给 AI 找亮点、风险与下周动作</div></div></div>' +
      '<div class="small muted" style="line-height:1.65">会带上：收入、9 项成本、毛利率/净利率、广告占比、收入前 5 的 SKU。AI 只给复盘建议，<b>不会</b>改价、改广告预算或动任何订单。</div>' +
      '<div class="row mt12"><button type="button" class="btn orange sm" data-act="ai-fin">' + icon('spark', 14) + ' 生成 AI 利润复盘任务包</button></div></div>' +

      '<div class="card section-gap"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('shield', 15) + '</span>口径与红线</div></div></div>' +
      '<div class="rule-list">' +
      '<div class="r"><b>1</b><span>本页全部是<b>运营级估算</b>，用于日常复盘；正式利润以财务结算为准，建议每周复盘一次。</span></div>' +
      '<div class="r"><b>2</b><span>毛利率（商品口径）=（收入 − 采购 − 头程）÷ 收入；净利率 =（收入 − 全部 9 项成本）÷ 收入，两个口径分开标注，不混用。</span></div>' +
      '<div class="r"><b>3</b><span>成本条目里的金额请统一折算为人民币；汇率在「数据底座」里维护，改动后全站重算。</span></div>' +
      '<div class="r"><b>4</b><span>工作台只做估算和提示，<b>不付款、不退款、不调整广告出价</b>；任何资金动作由人工在平台完成。</span></div>' +
      '</div></div>' +
      '</div>' +
      '</div>';

    root.innerHTML = '<div class="mod">' + html + '</div>';
    const el = root.firstElementChild;
    el.addEventListener('click', e => {
      const t = e.target.closest('[data-act]'); if (!t) return;
      const act = t.dataset.act, id = t.dataset.id || '';
      if (act === 'seg') { _finUI.seg = id; rerender(); return; }
      if (act === 'add-cost') { e.stopPropagation(); costEntryModal({ type: t.dataset.type || '广告费' }); return; }
      if (act === 'del-cost') {
        e.stopPropagation();
        const ce = DB.costEntries.find(x => x.id === id); if (!ce) return;
        confirmBox('删除成本条目', '确定删除这条成本记录吗？' + ce.date + ' ' + ce.type + ' ' + fmtCny(ce.amountCny) + '，删除后利润与报表会立即重算（不影响导出的备份文件）。', () => {
          DB.costEntries = DB.costEntries.filter(x => x.id !== id);
          saveDB(); toast('成本条目已删除', 'ok'); rerender();
        }, '删除', { btnClass: 'danger' });
        return;
      }
      if (act === 'gen-daily') { showReportModal(buildReport('daily', now)); return; }
      if (act === 'gen-weekly') { showReportModal(buildReport('weekly', now)); return; }
      if (act === 'view-rep') {
        const r = DB.reports.find(x => x.id === id); if (r) showReportModal(r, true); return;
      }
      if (act === 'del-rep') {
        e.stopPropagation();
        confirmBox('删除归档报表', '确定删除这份归档报表吗？删除后无法恢复（已导出的备份文件不受影响）。', () => {
          DB.reports = DB.reports.filter(x => x.id !== id);
          saveDB(); toast('归档报表已删除', 'ok'); rerender();
        }, '删除', { btnClass: 'danger' });
        return;
      }
      if (act === 'export-sku') {
        download('SKU利润排行_' + dayKey(now) + '.csv', toCSV(['SKU', '品名', '销量(件)', '销售收入(CNY)', '采购成本(CNY)', '头尾程物流(CNY)', '平台佣金(CNY)', '贡献毛利(CNY)', '毛利率'],
          fin.skuRows.map(s => [s.sku, s.nameZh, s.qty, s.revenue, s.purchase, s.logistics, s.commission, s.contribution, (s.marginRate * 100).toFixed(1) + '%'])), 'text/csv');
        toast('SKU 利润排行 CSV 已导出', 'ok'); return;
      }
      if (act === 'export-cost') {
        download('成本明细_' + fromDay + '_' + toDay + '.csv', toCSV(['日期', '类型', '金额(CNY)', '平台', 'SKU', '订单号', '备注'],
          entries.map(x => [x.date, x.type, x.amountCny, x.platform || '', x.sku || '', x.orderNo || '', x.note || ''])), 'text/csv');
        toast('成本明细 CSV 已导出', 'ok'); return;
      }
      if (act === 'ai-fin') {
        openPromptModal({
          title: 'AI 任务包 · 利润复盘', prompt: promptFinanceReview(fin),
          previewNote: '提示词里已带上当前区间的真实估算数据；AI 返回的复盘建议不构成财务结论，调价、加广告预算、补货都要人工复核后再执行。',
          applyLabel: '查看 AI 复盘建议',
          onApply(obj) {
            const has = obj && (obj.summary || (obj.highlights || []).length || (obj.risks || []).length || (obj.actions || []).length);
            if (!has) throw new Error('没有解析到 summary / highlights / risks / actions');
            openAiReviewModal(obj);
            return true;
          }
        });
      }
    });
  }
});

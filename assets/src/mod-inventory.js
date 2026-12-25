'use strict';
/* ================== 库存补货中心：库存看板 + 缺货预警 + 补货建议 ================== */
const _invUI = { sku: null };

function gaugeSVG(days, cycle) {
  const len = Math.PI * 56;
  let ratio = days == null ? 0 : clamp(days / 30, 0, 1);
  const danger = days == null ? false : days < cycle;
  const color = danger ? '#e5484d' : (days != null && days < cycle * 1.3 ? '#ff8a00' : '#12a150');
  const dash = (len * ratio).toFixed(1);
  const text = days == null ? '—' : (Math.round(days * 10) / 10) + ' 天';
  return '<div class="gauge-wrap"><svg class="gauge" viewBox="0 0 132 80" role="img" aria-label="可售天数仪表">' +
    '<path d="M10 66 A 56 56 0 0 1 122 66" fill="none" stroke="#e8f0ff" stroke-width="11" stroke-linecap="round"/>' +
    (ratio > 0 ? '<path d="M10 66 A 56 56 0 0 1 122 66" fill="none" stroke="' + color + '" stroke-width="11" stroke-linecap="round" stroke-dasharray="' + dash + ' 176"/>' : '') +
    '<text x="66" y="56" text-anchor="middle">' + esc(text) + '</text><text class="g-sub" x="66" y="72" text-anchor="middle">可售天数</text></svg>' +
    '<div class="mini-note">采购周期 ' + esc(cycle) + ' 天 · 低于它就该补货</div></div>';
}

function inventoryEditModal(inv) {
  const body = '<div class="form-grid">' +
    '<label class="field"><span>可用库存（件）</span><input type="number" id="if-av" min="0" value="' + esc(inv.available) + '"></label>' +
    '<label class="field"><span>锁定库存（件）</span><input type="number" id="if-lk" min="0" value="' + esc(inv.locked) + '"></label>' +
    '<label class="field"><span>在途库存（件）</span><input type="number" id="if-it" min="0" value="' + esc(inv.inTransit) + '"></label>' +
    '<label class="field"><span>安全库存（件）</span><input type="number" id="if-sf" min="0" value="' + esc(inv.safetyStock) + '"></label>' +
    '<label class="field"><span>在途预计到仓日</span><input type="date" id="if-eta" value="' + esc(inv.inTransitEta || '') + '"></label>' +
    '<label class="field"><span>仓库位置</span><input type="text" id="if-wh" value="' + esc(inv.warehouse || '') + '"></label>' +
    '<label class="field"><span>采购周期（天）</span><input type="number" id="if-pc" min="1" value="' + esc(inv.purchaseCycleDays) + '"></label>' +
    '<label class="field"><span>最近补货时间</span><input type="date" id="if-lr" value="' + esc(inv.lastRestockAt || '') + '"></label>' +
    '</div><div class="notice mt12">' + icon('info', 15) + '<div>这里的可用/在途/安全库存与「订单、总览、报表」实时联动：改了可用库存，缺货待补判断与补货建议立即重算。</div></div>' +
    '<div class="modal-foot"><button type="button" class="btn ghost" data-mc>取消</button><button type="button" class="btn" data-ms>' + icon('save', 14) + ' 保存库存</button></div>';
  openModal({
    title: '编辑库存 · ' + inv.sku, body: body, size: 'lg',
    onMount(el, h) {
      el.querySelector('[data-mc]').onclick = h.close;
      el.querySelector('[data-ms]').onclick = () => {
        const g = id => el.querySelector('#' + id).value;
        inv.available = Math.max(0, Math.round(num(g('if-av'))));
        inv.locked = Math.max(0, Math.round(num(g('if-lk'))));
        inv.inTransit = Math.max(0, Math.round(num(g('if-it'))));
        inv.safetyStock = Math.max(0, Math.round(num(g('if-sf'))));
        inv.inTransitEta = g('if-eta'); inv.lastRestockAt = g('if-lr');
        inv.warehouse = g('if-wh').trim(); inv.purchaseCycleDays = Math.max(1, Math.round(num(g('if-pc'), 1)));
        saveDB(); h.close(); toast('库存已更新，预警与补货建议已重算', 'ok'); refreshRoute();
      };
    }
  });
}

function showInventoryOutput(kind) {
  const now = Date.now();
  const out = buildInventoryExport(kind, now);
  const headers = { out: ['SKU', '名称', '可用', '在途', '可售天数', '建议补货'], urgent: ['SKU', '名称', '预警', '可售天数', '建议补货'], turnover: ['SKU', '名称', '近7天销量', '日均销量', '可用', '可售天数', '采购周期'], risk: ['SKU', '名称', '预警', '可售天数', '建议补货'] };
  const mapRow = r => {
    if (kind === 'out') return [r.sku, r.product ? r.product.nameZh : '', r.available, r.inTransit, fmtDays(r.sellableDays), r.suggested];
    if (kind === 'urgent') return [r.sku, r.product ? r.product.nameZh : '', r.alerts.map(a => a.label).join('、'), fmtDays(r.sellableDays), r.suggested];
    if (kind === 'turnover') return [r.sku, r.product ? r.product.nameZh : '', r.last7, r.avgDaily, r.available, fmtDays(r.sellableDays), r.cycle];
    return [r.sku, r.product ? r.product.nameZh : '', r.alerts.map(a => a.label).join('、'), fmtDays(r.sellableDays), r.suggested];
  };
  openModal({
    title: out.title, sub: fmtD(now) + ' · 由库存中心实时计算（补货建议量 ≈ 未来需求 − 可用库存 − 在途库存）', size: 'lg',
    body: '<textarea class="prompt-box" id="inv-out-text" readonly>' + esc(out.text) + '</textarea>' +
      '<div class="notice orange mt12">' + icon('alert', 15) + '<div>真正下采购单前，请人工复核一次销量趋势和资金情况；工作台只给建议，不会自动下单付款。</div></div>' +
      '<div class="modal-foot"><button type="button" class="btn ghost" data-mc>关闭</button><button type="button" class="btn soft" id="inv-out-copy">' + icon('copy', 14) + ' 复制</button><button type="button" class="btn" id="inv-out-csv">' + icon('download', 14) + ' 导出 CSV</button></div>',
    onMount(el, h) {
      el.querySelector('[data-mc]').onclick = h.close;
      el.querySelector('#inv-out-copy').onclick = () => copyText(out.text).then(ok => toast(ok ? '已复制' : '复制失败', ok ? 'ok' : 'err'));
      el.querySelector('#inv-out-csv').onclick = () => {
        download(out.title + '_' + dayKey(now) + '.csv', toCSV(headers[kind], out.rows.map(mapRow)), 'text/csv');
        toast('已导出 CSV', 'ok');
      };
    }
  });
}

registerModule({
  id: 'inventory', name: '库存补货中心', sub: '缺货不是突然发生的：可用 / 锁定 / 在途 / 安全库存统一看板，按销量趋势提前预警与补货', icon: 'inventory',
  render(root, params) {
    const rerender = () => this.render(root, {});
    if (params && params.sku) _invUI.sku = params.sku;
    const now = Date.now();
    const all = computeInventoryAll(now);
    const alertRows = all.filter(x => x.alerts.length);
    const outRows = all.filter(x => x.available <= 0);
    const urgentRows = all.filter(x => x.urgent);
    const transitRows = all.filter(x => x.alerts.some(a => a.code === 'transit'));
    let sel = all.find(x => _invUI.sku && normSku(x.sku) === normSku(_invUI.sku));
    if (!sel) sel = alertRows.slice().sort((a, b) => (b.alerts.some(a => a.kind === 'red') ? 1 : 0) - (a.alerts.some(a => a.kind === 'red') ? 1 : 0) || (a.sellableDays == null ? 999 : a.sellableDays) - (b.sellableDays == null ? 999 : b.sellableDays))[0] || all[0];
    const sorted = all.slice().sort((a, b) => {
      const sa = a.alerts.length ? 0 : 1, sb = b.alerts.length ? 0 : 1;
      if (sa !== sb) return sa - sb;
      return (a.sellableDays == null ? 1e9 : a.sellableDays) - (b.sellableDays == null ? 1e9 : b.sellableDays);
    });
    const th = DB.settings.thresholds;

    const html =
      '<div class="kpi-grid">' +
      kpi('alert', 'orange', '预警 SKU 数', String(alertRows.length), '低于安全库存 / 销量突涨 / 在途延迟 / 周转过低', 'orange') +
      kpi('box', 'red', '已缺货 SKU', String(outRows.length), outRows.map(x => x.sku).join('、') || '没有已缺货 SKU', 'red') +
      kpi('clock', 'orange', '需紧急补货', String(urgentRows.length), '建议补货量 > 0 且触发预警', 'orange') +
      kpi('truck', 'purple', '在途延迟到仓', String(transitRows.length), transitRows.map(x => x.sku).join('、') || '没有延迟的在途批次') +
      '</div>' +

      '<div class="cols-main section-gap">' +
      '<div>' +
      '<div class="card"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('inventory', 15) + '</span>库存与补货总表 · ' + all.length + ' 个 SKU</div><div class="card-desc">可用 / 锁定 / 在途 / 安全库存 + 近 7 天销量（由订单实时统计）+ 可售天数 + 建议补货</div></div>' +
      '<div class="toolbar"><button type="button" class="btn ghost sm" data-act="export-inv">' + icon('download', 13) + ' 导出 CSV</button><button type="button" class="btn orange sm" data-act="ai-risk">' + icon('spark', 13) + ' AI 整理风险 SKU 任务包</button></div></div>' +
      '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>SKU / 商品</th><th class="num">可用</th><th class="num">在途</th><th class="num">安全库存</th><th class="num">近7天销量</th><th class="num">日均</th><th class="num">可售天数</th><th>在途预计到仓</th><th>预警</th><th class="num">建议补货</th><th>操作</th></tr></thead><tbody>' +
      sorted.map(x => {
        const inv = x.inv;
        return '<tr class="clickable ' + (sel && sel.sku === x.sku ? 'selected' : '') + '" data-act="select" data-id="' + esc(x.sku) + '">' +
          '<td><div class="prod-cell">' + thumbHTML(x.product, 'sm') + '<div><div class="cell-main">' + esc(x.sku) + '</div><div class="cell-sub">' + esc(x.product ? x.product.nameZh : '') + ' · ' + esc(inv.warehouse || '') + '</div></div></div></td>' +
          '<td class="num">' + x.available + '</td><td class="num">' + x.inTransit + '</td><td class="num">' + x.safety + '</td>' +
          '<td class="num">' + x.last7 + '</td><td class="num">' + x.avgDaily + '</td>' +
          '<td class="num b" style="color:' + (x.sellableDays != null && x.sellableDays < x.cycle ? '#d63a40' : '#1d3160') + '">' + fmtDays(x.sellableDays) + '</td>' +
          '<td class="small nowrap">' + (x.inTransit > 0 ? esc(inv.inTransitEta || '—') : '—') + '</td>' +
          '<td>' + (x.alerts.length ? x.alerts.map(a => pill(a.label, a.kind)) .join(' ') : '<span class="muted small">正常</span>') + '</td>' +
          '<td class="num">' + (x.suggested ? '<b style="color:#d97300">' + x.suggested + '</b>' : '0') + '</td>' +
          '<td class="nowrap"><button type="button" class="btn soft xs" data-act="edit" data-id="' + esc(x.sku) + '">编辑</button></td></tr>';
      }).join('') +
      '</tbody></table></div></div>' +

      '<div class="card section-gap"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('file', 15) + '</span>适合自动化输出的 4 个清单</div><div class="card-desc">工作台直接算好，可复制或导出；下单前仍由人工复核</div></div></div>' +
      '<div class="cols-4">' +
      [['out', '缺货 SKU 清单', '可用为 0 或已触发缺货', 'box'], ['urgent', '需紧急补货列表', '触发预警且有建议补货量', 'clock'], ['turnover', '库存周转概览', '全部 SKU 按可售天数排序', 'chart'], ['risk', '下周风险预警', '全部预警 SKU 汇总', 'alert']].map(o =>
        '<div class="center-card orange" data-act="output" data-id="' + o[0] + '"><div class="cc-top"><span class="cc-ico">' + icon(o[3], 18) + '</span><div><div class="cc-name" style="font-size:13.5px">' + o[1] + '</div><div class="cc-sub">' + o[2] + '</div></div></div><span class="cc-go">查看清单' + icon('right', 12) + '</span></div>'
      ).join('') + '</div></div>' +

      '<div class="card section-gap"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('target', 15) + '</span>操作建议（给新手）</div><div class="card-desc">先把逻辑跑通，再谈自动化</div></div></div>' +
      '<div class="cols-3">' +
      '<div class="notice"><b>1 · 先用 Excel 跑通补货逻辑</b><div class="small">日均销量、可售天数、补货周期三个变量先算明白</div></div>' +
      '<div class="notice orange"><b>2 · 再让 AI 自动整理风险 SKU</b><div class="small">让 AI 把预警 SKU 汇总成清单与优先级</div></div>' +
      '<div class="notice red"><b>3 · 下采购单前人工复核</b><div class="small">复核一次销量趋势和资金情况，再决定下多少</div></div>' +
      '</div></div>' +
      '</div>' +

      '<div>' + (sel ? inventoryDetailHTML(sel, th) : '<div class="card"><div class="empty">暂无库存数据</div></div>') + '</div>' +
      '</div>';

    root.innerHTML = '<div class="mod">' + html + '</div>';
    const el = root.firstElementChild;
    el.addEventListener('click', e => {
      const t = e.target.closest('[data-act]'); if (!t) return;
      const act = t.dataset.act, id = t.dataset.id;
      if (act === 'select') { _invUI.sku = id; rerender(); return; }
      if (act === 'edit') { e.stopPropagation(); const inv = DB.inventory.find(i => normSku(i.sku) === normSku(id)); if (inv) inventoryEditModal(inv); return; }
      if (act === 'output') { showInventoryOutput(id); return; }
      if (act === 'export-inv') {
        download('库存与补货表_' + dayKey(Date.now()) + '.csv', toCSV(['SKU', '品名', '可用库存', '锁定库存', '在途库存', '安全库存', '仓库位置', '近7天销量', '日均销量', '可售天数', '采购周期(天)', '在途预计到仓', '最近补货时间', '预警', '建议补货量'],
          all.map(x => [x.sku, x.product ? x.product.nameZh : '', x.available, x.locked, x.inTransit, x.safety, x.inv.warehouse || '', x.last7, x.avgDaily, x.sellableDays == null ? '' : (Math.round(x.sellableDays * 10) / 10), x.cycle, x.inv.inTransitEta || '', x.inv.lastRestockAt || '', x.alerts.map(a => a.label).join('、'), x.suggested])), 'text/csv');
        toast('库存与补货表 CSV 已导出', 'ok'); return;
      }
      if (act === 'ai-risk') {
        const lines = sorted.filter(x => x.alerts.length || x.suggested > 0).map(x => x.sku + ' ' + (x.product ? x.product.nameZh : '') + '：可用 ' + x.available + '，在途 ' + x.inTransit + '，安全库存 ' + x.safety + '，近7天销量 ' + x.last7 + '，日均 ' + x.avgDaily + '，可售 ' + fmtDays(x.sellableDays) + '，采购周期 ' + x.cycle + ' 天，预警：' + (x.alerts.map(a => a.label).join('、') || '无') + '，按公式建议补货 ' + x.suggested + ' 件');
        const prompt = '你是跨境电商库存计划助手。以下数据来自工作台实时计算。请帮我把风险 SKU 整理成优先级清单，不要编造数据，也不要替用户直接下采购单。\n\n【补货公式】补货建议量 ≈ 未来需求 − 可用库存 − 在途库存；未来需求 = 日均销量 ×（采购周期 + 安全覆盖 ' + th.coverageDays + ' 天）\n\n【风险 SKU 数据】\n' + (lines.join('\n') || '（当前无风险 SKU）') + '\n\n【输出格式】只输出 JSON：\n{"summary":"一句话总体判断","items":[{"sku":"YB-001","priority":"P0 立即补货 / P1 本周补货 / P2 观察","reason":"原因（引用上面的销量与库存数据）","action":"建议动作（含补货量，但说明需人工复核资金与销量趋势）"}]}';
        openPromptModal({
          title: 'AI 任务包 · 整理风险 SKU', prompt: prompt, previewNote: '提示词里已经带上实时库存与销量数据；AI 返回的只是建议清单，下采购单前请人工复核。', applyLabel: '查看解析结果',
          onApply(obj) {
            const items = Array.isArray(obj.items) ? obj.items : [];
            if (!items.length && !obj.summary) throw new Error('没有解析到 items / summary');
            openModal({
              title: 'AI 风险 SKU 整理结果', size: 'lg',
              body: (obj.summary ? '<div class="notice">' + icon('spark', 15) + '<div>' + esc(obj.summary) + '</div></div>' : '') +
                '<div class="tbl-wrap mt12"><table class="tbl"><thead><tr><th>SKU</th><th>优先级</th><th>原因</th><th>建议动作</th></tr></thead><tbody>' +
                items.map(it => '<tr><td class="b">' + esc(it.sku || '—') + '</td><td>' + pill(it.priority || '—', /P0/.test(it.priority || '') ? 'red' : (/P1/.test(it.priority || '') ? 'orange' : 'gray')) + '</td><td>' + esc(it.reason || '') + '</td><td>' + esc(it.action || '') + '</td></tr>').join('') +
                '</tbody></table></div><div class="notice orange mt12">' + icon('alert', 15) + '<div>以上为 AI 整理建议，不构成采购指令；请人工复核销量趋势与资金后再决定。</div></div><div class="modal-foot"><button type="button" class="btn ghost" data-mc>关闭</button></div>',
              onMount(m, h) { m.querySelector('[data-mc]').onclick = h.close; }
            });
            return false; // 不自动关闭任务包弹窗？改为关闭后打开结果：这里返回 false 会导致任务包弹窗仍在；简化：返回 false 且上面的 openModal 叠在上面，可接受
          }
        });
      }
    });
  }
});

function inventoryDetailHTML(x, th) {
  const inv = x.inv, p = x.product;
  const maxQty = Math.max(1, x.available, x.locked, x.inTransit, x.safety);
  const cmp = (label, val, cls) => '<div class="cmp-row"><span class="cmp-label">' + label + '</span><span class="cmp-track"><span class="cmp-fill ' + (cls || '') + '" style="display:block;width:' + Math.round(val / maxQty * 100) + '%"></span></span><span class="cmp-val">' + val + ' 件</span></div>';
  return '<div class="card blue-tint"><div class="card-head"><div class="prod-cell">' + thumbHTML(p, 'lg') + '<div><div class="card-title" style="font-size:16px">' + esc(x.sku) + ' ' + esc(p ? p.nameZh : '') + '</div><div class="card-desc">' + esc(inv.warehouse || '未设置仓库') + ' · 最近补货 ' + esc(inv.lastRestockAt || '—') + '</div></div></div></div>' +
    '<div class="row top" style="gap:16px"><div style="flex:1;min-width:190px">' + gaugeSVG(x.sellableDays, x.cycle) + '</div>' +
    '<div style="flex:1.25;min-width:210px"><div class="card-title" style="font-size:13.5px">库存结构</div><div class="mt8">' + cmp('可用库存', x.available) + cmp('锁定库存', x.locked) + cmp('在途库存', x.inTransit, 'orange') + cmp('安全库存', x.safety, 'green') + '</div></div></div>' +
    '<div class="divider"></div>' +
    '<div class="card-title" style="font-size:13.5px;margin-bottom:8px">补货建议怎么算（把代入过程摊开）</div>' +
    '<div class="formula-box"><span class="fx">日均销量 ' + x.avgDaily + '</span><span class="op">×</span><span class="fx">（采购周期 ' + x.cycle + ' + 缓冲 ' + th.coverageDays + ' 天）</span><span class="op">=</span><span class="fx">未来需求 ' + x.futureDemand + ' 件</span></div>' +
    '<div class="formula-box mt8"><span class="fx">未来需求 ' + x.futureDemand + '</span><span class="op">−</span><span class="fx">可用 ' + x.available + '</span><span class="op">−</span><span class="fx">在途 ' + x.inTransit + '</span><span class="op">=</span><span class="fx" style="color:#d97300">建议补货 ' + x.suggested + ' 件</span></div>' +
    '<div class="mini-note mt8">说明：日均销量 = 近 7 天该 SKU 订单数量 ÷ 7（来自订单中心）；可售天数 = 可用库存 ÷ 日均销量；结果小于 0 时按 0 处理。</div>' +
    '<div class="divider"></div>' +
    '<div class="row between"><div><div class="card-title" style="font-size:13.5px">当前预警</div><div class="row mt8">' + (x.alerts.length ? x.alerts.map(a => pill(a.label, a.kind)).join('') : '<span class="pill green">库存健康</span>') + (x.isBest ? '<span class="pill purple">近30天销量 TOP5 爆品</span>' : '') + '</div></div></div>' +
    '<div class="divider"></div>' +
    '<div class="row between"><div><div class="card-title" style="font-size:13.5px">近 14 天销量趋势（件）</div><div class="card-desc">近 7 天 ' + x.last7 + ' 件 vs 前 7 天 ' + x.prev7 + ' 件' + (x.prev7 > 0 ? '（' + ((x.last7 - x.prev7) / x.prev7 * 100 >= 0 ? '+' : '') + Math.round((x.last7 - x.prev7) / x.prev7 * 100) + '%）' : '') + '</div></div>' + sparkSVG(x.sales14, { w: 180, h: 44 }) + '</div>' +
    '<div class="row mt12"><button type="button" class="btn soft sm" data-act="edit" data-id="' + esc(x.sku) + '">' + icon('edit', 13) + ' 编辑库存</button><button type="button" class="btn orange sm" data-act="output" data-id="urgent">' + icon('file', 13) + ' 查看补货建议清单</button></div>' +
    '<div class="mini-note mt8">红线：这里只生成补货建议，不会自动向供应商下采购单或付款。</div>' +
    '</div>';
}

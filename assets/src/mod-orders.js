'use strict';
/* ================== 订单管理中心：多平台订单汇总 + 异常识别 + 跟踪提醒 ================== */
const _ordUI = { view: 'all', q: '', platform: '', limit: 60 };
const ORD_VIEWS = [
  { k: 'all', label: '全部订单' }, { k: 'exception', label: '异常订单' }, { k: 'pending', label: '待发货' },
  { k: 'shipped', label: '已发货' }, { k: 'done', label: '已完成归档' }
];
const SHIP_DAYS_BY_PLATFORM = { amazon: 2, tiktok: 2, temu: 3, shopify: 3, direct: 3 };

function priceLocalFromUsd(usd, siteId) {
  const s = siteById(siteId); const cur = s.currency || 'USD';
  const x = num(usd) * getRate('USD') / getRate(cur);
  if (cur === 'JPY') return Math.max(100, Math.round(x / 100) * 100 - 20);
  return Math.max(0.99, Math.floor(x) + 0.99);
}

function filterOrders(el) {
  const now = Date.now();
  const view = _ordUI.view;
  let list = computeOrdersAll(now);
  if (view === 'exception') list = list.filter(x => x.exc);
  else if (view === 'pending') list = list.filter(x => x.order.status === '下单' || x.order.status === '备货');
  else if (view === 'shipped') list = list.filter(x => x.order.status === '发货' || x.order.status === '运输中' || x.order.status === '签收');
  else if (view === 'done') list = list.filter(x => x.order.status === '签收');
  if (_ordUI.platform) list = list.filter(x => x.order.platform === _ordUI.platform);
  const q = _ordUI.q.trim().toLowerCase();
  if (q) list = list.filter(x => (x.order.orderNo + ' ' + x.order.sku + ' ' + x.order.customer + ' ' + (x.order.trackingNo || '')).toLowerCase().indexOf(q) >= 0);
  if (view === 'exception') list.sort((a, b) => b.priority - a.priority || (parseT(a.order.deadline) || 9e15) - (parseT(b.order.deadline) || 9e15));
  else list.sort((a, b) => parseT(b.order.orderTime) - parseT(a.order.orderTime));
  return list;
}

function orderDetailModal(orderId) {
  const now = Date.now();
  const o = DB.orders.find(x => x.id === orderId); if (!o) return;
  const v = computeOrderView(o, now);
  const p = findProduct(o.sku);
  const stepIdx = ORDER_STATUSES.indexOf(o.status);
  const body =
    '<div class="row mb12">' + pfBadge(o.platform) + pill(o.status, orderStatusKind(o.status)) + '<span class="pill gray">' + esc(siteLabel(o.site)) + '</span>' + v.flags.filter(f => f !== '已完成').map(f => flagChip(f)).join('') + '</div>' +
    '<div class="cols-2">' +
    '<dl class="kv"><dt>订单号</dt><dd>' + esc(o.orderNo) + '</dd><dt>客户</dt><dd>' + esc(o.customer) + '</dd><dt>商品</dt><dd>' + esc(o.sku + ' ' + (p ? p.nameZh : '未知商品')) + '</dd><dt>数量</dt><dd>' + esc(o.qty) + ' 件</dd>' +
    '<dt>成交金额</dt><dd>' + fmtCur(o.amountLocal, o.currency) + ' <span class="muted">≈ ' + fmtCny(v.cny) + '</span></dd><dt>运费</dt><dd>' + fmtCur(o.shippingFeeLocal || 0, o.currency) + '</dd>' +
    '<dt>下单时间</dt><dd>' + esc(o.orderTime) + '</dd><dt>截止发货</dt><dd>' + esc(o.deadline) + '</dd></dl>' +
    '<dl class="kv"><dt>物流单号</dt><dd>' + esc(o.trackingNo || '—') + (o.carrier ? ' <span class="muted">(' + esc(o.carrier) + ')</span>' : '') + '</dd><dt>最近物流更新</dt><dd>' + esc(o.lastTrackAt || '—') + '</dd>' +
    '<dt>地址异常</dt><dd>' + (o.addressIssue ? '<span class="flag-chip orange">是</span> ' + esc(o.addressNote || '地址信息异常') : '否') + '</dd><dt>订单备注</dt><dd>' + esc(o.note || '—') + '</dd>' +
    '<dt>异常判断</dt><dd>' + (v.flags.length ? v.flags.map(f => flagChip(f)).join(' ') : '—') + '</dd></dl></div>' +
    '<div class="divider"></div>' +
    '<div class="steps">' + ORDER_STATUSES.map((s, i) => '<span class="step-item ' + (i < stepIdx ? 'done' : i === stepIdx ? 'active' : '') + '"><b>' + (i < stepIdx ? '✓' : (i + 1)) + '</b>' + s + '</span>' + (i < ORDER_STATUSES.length - 1 ? '<span class="step-arrow">→</span>' : '')).join('') + '</div>' +
    '<div class="notice orange mt12">' + icon('shield', 16) + '<div><b>红线：</b>工作台不会自动改动订单。AI 只读订单并整理提醒；状态变更必须由你在这里人工操作并留痕，真正的改单、退款、物流处理仍然去平台后台完成。</div></div>' +
    '<div class="editor-box mt12"><div class="card-title" style="font-size:13.5px">' + icon('edit', 14) + ' 人工更新订单状态</div>' +
    '<div class="row mt8"><label class="field w140"><span>变更为</span><select id="od-status">' + ORDER_STATUSES.map(s => '<option value="' + s + '" ' + (s === o.status ? 'selected' : '') + '>' + s + '</option>').join('') + '</select></label>' +
    '<label class="field flex1"><span>操作备注（留痕）</span><input type="text" id="od-note" placeholder="如：已在平台后台点击发货 / 已联系客户确认地址"></label>' +
    '<button type="button" class="btn" id="od-save">' + icon('save', 14) + ' 保存人工变更</button></div>' +
    (o.manualLog && o.manualLog.length ? '<div class="mini-note mt8">人工操作记录：' + o.manualLog.slice(-4).map(l => esc(l.at + ' ' + l.from + '→' + l.to + (l.note ? '（' + l.note + '）' : ''))).join('；') + '</div>' : '') +
    '</div>' +
    '<div class="modal-foot"><button type="button" class="btn ghost" data-mc>关闭</button>' +
    (p ? '<button type="button" class="btn ghost" id="od-golisting">' + icon('spark', 14) + ' 为这个 SKU 写 Listing</button>' : '') + '</div>';
  openModal({
    title: '订单详情 · ' + o.orderNo, sub: '共 ' + (o.manualLog || []).length + ' 条人工操作记录；AI 对订单一律只读', body: body, size: 'lg',
    onMount(el, h) {
      el.querySelector('[data-mc]').onclick = h.close;
      el.querySelector('#od-save').onclick = () => {
        const ns = el.querySelector('#od-status').value, note = el.querySelector('#od-note').value.trim();
        if (ns === o.status && !note) { toast('状态没有变化，请选择新状态或填写备注', 'info'); return; }
        if (ns !== o.status && !note) { toast('状态变更请填写备注，方便留痕追溯', 'err'); return; }
        confirmBox('确认人工变更订单状态？', o.orderNo + '：' + o.status + ' → ' + ns + '。请确认你已在平台后台完成对应操作。', () => {
          o.manualLog = o.manualLog || [];
          o.manualLog.push({ at: fmtT(Date.now()), from: o.status, to: ns, note: note || '状态未变，仅补充备注' });
          o.status = ns;
          if (note && !o.addressIssue && /地址/.test(note)) { o.addressIssue = true; o.addressNote = note; }
          if ((ns === '发货' || ns === '运输中' || ns === '签收') && !o.lastTrackAt) o.lastTrackAt = fmtT(Date.now());
          saveDB(); h.close(); toast('已保存人工变更并留痕', 'ok'); refreshRoute();
        }, '确认变更', { kind: 'blue', btnClass: '' });
      };
      const gl = el.querySelector('#od-golisting');
      if (gl) gl.onclick = () => { h.close(); _prodUI.tab = 'listing'; _prodUI.selSku = o.sku; go('products', 'tab=listing'); };
    }
  });
}

function newOrderModal() {
  const now = Date.now();
  const localNow = fmtT(now).replace(' ', 'T');
  const body = '<div class="form-grid">' +
    '<label class="field"><span>平台<em>*</em></span><select id="nf-platform">' + DB.settings.platforms.map(p => '<option value="' + esc(p.id) + '">' + esc(p.name) + '</option>').join('') + '</select></label>' +
    '<label class="field"><span>站点 / 国家<em>*</em></span><select id="nf-site">' + DB.settings.sites.map(s => '<option value="' + esc(s.id) + '">' + esc(s.country + '/' + s.id + '（' + s.currency + '）') + '</option>').join('') + '</select></label>' +
    '<label class="field"><span>客户名<em>*</em></span><input type="text" id="nf-customer" placeholder="如：Emily Johnson"></label>' +
    '<label class="field"><span>商品 SKU<em>*</em></span><select id="nf-sku">' + DB.products.map(p => '<option value="' + esc(p.sku) + '">' + esc(p.sku + ' · ' + p.nameZh) + '</option>').join('') + '</select></label>' +
    '<label class="field"><span>数量</span><input type="number" id="nf-qty" min="1" value="1"></label>' +
    '<label class="field"><span>状态</span><select id="nf-status"><option value="下单">下单</option><option value="备货">备货</option><option value="发货">发货</option><option value="运输中">运输中</option><option value="签收">签收</option></select></label>' +
    '<label class="field"><span>下单时间</span><input type="datetime-local" id="nf-time" value="' + localNow + '"></label>' +
    '<label class="field"><span>物流单号（可选）</span><input type="text" id="nf-track" placeholder="发货后填写"></label>' +
    '</div><div class="notice mt12">' + icon('info', 15) + '<div>金额按商品建议售价（USD）和当前汇率自动折算为站点币种；截止发货时间按平台时效自动计算（Amazon/TikTok 2 天，Temu/Shopify/独立站 3 天 + 12 小时）。</div></div>' +
    '<div class="modal-foot"><button type="button" class="btn ghost" data-mc>取消</button><button type="button" class="btn" data-ms>' + icon('plus', 14) + ' 创建订单</button></div>';
  openModal({
    title: '新增订单（人工录入）', sub: '订单是运营级估算的数据源，新增后总览、库存缺货判断、利润会自动跟着变', body: body, size: 'lg',
    onMount(el, h) {
      el.querySelector('[data-mc]').onclick = h.close;
      el.querySelector('[data-ms]').onclick = () => {
        const v = id => el.querySelector('#' + id).value.trim();
        if (!v('nf-customer')) { toast('请填写客户名', 'err'); return; }
        const qty = Math.max(1, Math.round(num(v('nf-qty'), 1)));
        const p = findProduct(v('nf-sku')); if (!p) { toast('请选择商品', 'err'); return; }
        const platform = v('nf-platform'), site = v('nf-site'), status = v('nf-status');
        const s = siteById(site);
        const tMs = parseT(v('nf-time').replace('T', ' ')) || now;
        const unit = priceLocalFromUsd(p.suggestedPriceUsd, site);
        const rate = getRate(s.currency);
        const order = {
          id: '', orderNo: '', platform: platform, site: site, country: s.country, customer: v('nf-customer'), sku: p.sku, qty: qty,
          unitPriceLocal: unit, amountLocal: round2(unit * qty), currency: s.currency, shippingFeeLocal: 0,
          orderTime: fmtT(tMs), deadline: fmtT(tMs + ((SHIP_DAYS_BY_PLATFORM[platform] || 2) * DAY) + 12 * 3600000),
          status: status, trackingNo: v('nf-track'), carrier: '', lastTrackAt: (status === '发货' || status === '运输中' || status === '签收') ? fmtT(Math.min(now, Math.max(tMs + 3600000, now - 3600000))) : '',
          addressIssue: false, addressNote: '', note: '人工录入订单', manualLog: [{ at: fmtT(now), from: '—', to: status, note: '人工录入订单' }]
        };
        // 订单号递增
        let maxNo = 20000;
        DB.orders.forEach(o => { const m = String(o.orderNo || '').match(/^OD(\d+)$/); if (m) maxNo = Math.max(maxNo, Number(m[1])); });
        order.orderNo = 'OD' + (maxNo + 1); order.id = 'o_' + order.orderNo;
        DB.orders.unshift(order); saveDB(); h.close(); toast('订单已创建：' + order.orderNo + '（金额 ' + fmtCur(order.amountLocal, order.currency) + ' ≈ ' + fmtCny(round2(order.amountLocal * rate)) + '）', 'ok'); refreshRoute();
      };
    }
  });
}

function showOrderReport() {
  const now = Date.now();
  const rep = buildOrderReport(now);
  openModal({
    title: '订单日报', sub: fmtD(now) + ' · 由订单中心实时汇总（待发货、异常、优先处理清单）', size: 'lg',
    body: '<textarea class="prompt-box" id="ord-rep-text" readonly>' + esc(rep.text) + '</textarea>' +
      '<div class="modal-foot"><button type="button" class="btn ghost" data-mc>关闭</button><button type="button" class="btn soft" id="ord-rep-copy">' + icon('copy', 14) + ' 复制文本</button><button type="button" class="btn" id="ord-rep-save">' + icon('save', 14) + ' 归档到报表</button></div>',
    onMount(el, h) {
      el.querySelector('[data-mc]').onclick = h.close;
      el.querySelector('#ord-rep-copy').onclick = () => copyText(rep.text).then(ok => toast(ok ? '已复制' : '复制失败', ok ? 'ok' : 'err'));
      el.querySelector('#ord-rep-save').onclick = () => {
        saveReport({ type: '订单日报', title: rep.title, period: fmtD(now), sections: [{ h: '订单日报', lines: rep.text.split('\n').slice(1) }], text: rep.text });
        toast('已归档到「利润分析中心 · 报表归档」', 'ok'); h.close();
      };
    }
  });
}

registerModule({
  id: 'orders', name: '订单管理中心', sub: '订单一多先做统一汇总：多平台订单、发货状态、异常标记与跟踪提醒放在一个工作台里看', icon: 'cart',
  render(root, params) {
    const rerender = () => this.render(root, {});
    if (params && params.view && ORD_VIEWS.some(v => v.k === params.view)) { _ordUI.view = params.view; _ordUI.limit = 60; }
    const now = Date.now();
    const all = computeOrdersAll(now);
    const counts = {
      all: all.length,
      exception: all.filter(x => x.exc).length,
      pending: all.filter(x => x.order.status === '下单' || x.order.status === '备货').length,
      shipped: all.filter(x => ['发货', '运输中', '签收'].indexOf(x.order.status) >= 0).length,
      done: all.filter(x => x.order.status === '签收').length
    };
    const today0 = dayStart(now);
    const todayCnt = all.filter(x => parseT(x.order.orderTime) >= today0 && parseT(x.order.orderTime) <= now).length;
    const list = filterOrders();
    const shown = list.slice(0, _ordUI.limit);
    const flagCount = f => all.filter(x => x.flags.indexOf(f) >= 0).length;

    const html =
      '<div class="kpi-grid">' +
      kpi('cart', '', '今日新单', String(todayCnt), '今日 00:00 至现在') +
      kpi('clock', 'orange', '待发货', String(counts.pending), '下单 + 备货状态', 'orange') +
      kpi('truck', 'green', '已发货', String(counts.shipped), '发货 + 运输中 + 已签收', 'green') +
      kpi('alert', 'red', '异常订单', String(counts.exception), '超时 ' + flagCount('超时未发货') + ' · 缺货 ' + flagCount('缺货待补') + ' · 物流延迟 ' + flagCount('物流延迟') + ' · 地址 ' + flagCount('地址异常'), 'red') +
      kpi('check', 'purple', '已完成可归档', String(counts.done), '已签收订单，可归档留存') +
      '</div>' +

      '<div class="card section-gap"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('cart', 15) + '</span>多平台订单列表</div><div class="card-desc">字段对齐图 4：订单号 / 平台来源 / 国家站点 / SKU·数量 / 成交金额 / 发货状态 / 物流单号 / 下单·截止发货时间</div></div>' +
      '<div class="toolbar"><input type="search" id="ord-q" class="w180" placeholder="搜订单号 / SKU / 客户 / 物流单号" value="' + esc(_ordUI.q) + '">' +
      '<select id="ord-pf" class="w140"><option value="">全部平台</option>' + DB.settings.platforms.map(p => '<option value="' + esc(p.id) + '" ' + (_ordUI.platform === p.id ? 'selected' : '') + '>' + esc(p.name) + '</option>').join('') + '</select>' +
      '<button type="button" class="btn ghost sm" data-act="export-orders">' + icon('download', 13) + ' 导出 CSV</button>' +
      '<button type="button" class="btn ghost sm" data-act="order-report">' + icon('file', 13) + ' 生成订单日报</button>' +
      '<button type="button" class="btn sm" data-act="new-order">' + icon('plus', 14) + ' 新增订单</button></div></div>' +
      '<div class="row between mb12"><div class="tabs">' + ORD_VIEWS.map(v => '<button type="button" class="tab ' + (_ordUI.view === v.k ? 'active' : '') + '" data-act="view" data-id="' + v.k + '">' + v.label + ' <span class="cnt">' + counts[v.k] + '</span></button>').join('') + '</div>' +
      '<div class="mini-note">异常规则：未发货且超过截止时间→超时未发货；未发货且可用库存&lt;订单数量→缺货待补；已发货超 ' + esc(DB.settings.thresholds.noUpdateDays) + ' 天无物流更新→物流延迟；地址字段异常→地址异常</div></div>' +

      '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>订单号 / 下单时间</th><th>平台</th><th>国家/站点 · 客户</th><th>SKU × 数量</th><th class="num">成交金额</th><th>发货状态</th><th>异常标记</th><th>物流单号</th><th>截止发货</th><th>操作</th></tr></thead><tbody>' +
      (shown.length ? shown.map(x => {
        const o = x.order, p = findProduct(o.sku);
        return '<tr class="clickable ' + (x.priority >= 4 ? 'row-danger' : '') + '" data-act="detail" data-id="' + esc(o.id) + '">' +
          '<td><div class="cell-main">' + esc(o.orderNo) + '</div><div class="cell-sub">' + esc(o.orderTime) + '</div></td>' +
          '<td>' + pfBadge(o.platform) + '</td>' +
          '<td><div>' + esc(siteLabel(o.site)) + '</div><div class="cell-sub">' + esc(o.customer) + '</div></td>' +
          '<td><div class="cell-main">' + esc(o.sku) + ' ×' + esc(o.qty) + '</div><div class="cell-sub">' + esc(p ? p.nameZh : '未知商品') + '</div></td>' +
          '<td class="num"><div class="cell-main">' + fmtCur(o.amountLocal, o.currency) + '</div><div class="cell-sub">≈ ' + fmtCny(x.cny) + '</div></td>' +
          '<td>' + pill(o.status, orderStatusKind(o.status)) + '</td>' +
          '<td>' + (x.flags.length ? x.flags.map(f => flagChip(f)).join(' ') : '<span class="muted">—</span>') + '</td>' +
          '<td><div class="small">' + esc(o.trackingNo || '—') + '</div><div class="cell-sub">' + (o.lastTrackAt ? '更新 ' + esc(o.lastTrackAt.slice(5)) : '') + '</div></td>' +
          '<td class="small nowrap">' + esc(o.deadline) + '</td>' +
          '<td class="nowrap"><button type="button" class="btn soft xs" data-act="detail" data-id="' + esc(o.id) + '">详情 / 人工更新</button></td></tr>';
      }).join('') : '<tr><td colspan="10"><div class="empty"><div class="big">' + icon('cart', 34) + '</div>当前筛选条件下没有订单</div></td></tr>') +
      '</tbody></table></div>' +
      (list.length > shown.length ? '<div class="row mt12" style="justify-content:center"><span class="mini-note">已显示 ' + shown.length + ' / ' + list.length + ' 单</span><button type="button" class="btn soft sm" data-act="more">加载更多</button></div>' : '') +
      '<div class="mini-note mt8">给新手的建议：先把订单表跑顺，再做自动提醒；关键订单仍要人工复核；不要让 AI 直接改订单信息，先以整理和提醒为主。</div>' +
      '</div>';

    root.innerHTML = '<div class="mod">' + html + '</div>';
    const el = root.firstElementChild;
    const qInput = el.querySelector('#ord-q');
    if (qInput) {
      qInput.addEventListener('change', () => { _ordUI.q = qInput.value; _ordUI.limit = 60; rerender(); });
      qInput.addEventListener('keydown', e => { if (e.key === 'Enter') { _ordUI.q = qInput.value; _ordUI.limit = 60; rerender(); } });
    }
    const pf = el.querySelector('#ord-pf');
    if (pf) pf.addEventListener('change', () => { _ordUI.platform = pf.value; _ordUI.limit = 60; rerender(); });

    el.addEventListener('click', e => {
      const t = e.target.closest('[data-act]'); if (!t) return;
      const act = t.dataset.act, id = t.dataset.id;
      if (act === 'view') { _ordUI.view = id; _ordUI.limit = 60; rerender(); return; }
      if (act === 'more') { _ordUI.limit += 60; rerender(); return; }
      if (act === 'new-order') { newOrderModal(); return; }
      if (act === 'order-report') { showOrderReport(); return; }
      if (act === 'detail') { e.stopPropagation(); orderDetailModal(id); return; }
      if (act === 'export-orders') {
        const rows = list.map(x => { const o = x.order; return [o.orderNo, platformName(o.platform), siteLabel(o.site), o.customer, o.sku, o.qty, o.currency, o.unitPriceLocal, o.amountLocal, x.cny, o.shippingFeeLocal || 0, o.status, x.flags.join(' / '), o.trackingNo || '', o.carrier || '', o.lastTrackAt || '', o.orderTime, o.deadline, o.addressNote || '']; });
        download('平台订单汇总_' + dayKey(Date.now()) + '.csv', toCSV(['订单号', '平台来源', '国家/站点', '客户', 'SKU', '数量', '币种', '单价(原币)', '成交金额(原币)', '成交金额(CNY)', '运费(原币)', '发货状态', '异常标记', '物流单号', '承运商', '最近物流更新', '下单时间', '截止发货时间', '地址异常说明'], rows), 'text/csv');
        toast('订单 CSV 已导出（' + rows.length + ' 单）', 'ok'); return;
      }
    });
  }
});

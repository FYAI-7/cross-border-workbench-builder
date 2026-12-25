'use strict';
/* ================== 数据底座：4 类资料 · 6 个文件夹 · 5 个口径 · 4 个坑 · 设置 · 备份 ================== */
const DATA_FILES = [
  { no: '01', name: '商品资料库', desc: 'SKU、品名、规格、售价、供应商、主图、卖点、关键词 + 多语言 Listing', mod: 'products', q: 'tab=lib', count: () => DB.products.length + ' 个 SKU · ' + DB.listings.length + ' 条 Listing' },
  { no: '02', name: '平台订单汇总', desc: '多平台订单：订单号、国家、SKU、数量、金额、发货状态、物流单号', mod: 'orders', q: '', count: () => DB.orders.length + ' 单' },
  { no: '03', name: '库存与补货表', desc: '实时库存、锁定库存、在途库存、安全库存、仓库位置、最近补货时间', mod: 'inventory', q: '', count: () => DB.inventory.length + ' 个 SKU' },
  { no: '04', name: '成本与利润表', desc: '采购、头程、佣金、广告费、仓储费、退款损耗、汇率与税费 → 利润估算', mod: 'finance', q: '', count: () => DB.costEntries.length + ' 笔成本条目' },
  { no: '05', name: '客服模板与邮件', desc: '工单分类、多语言回复草稿、回复模板、人工把关原则', mod: 'service', q: '', count: () => DB.tickets.length + ' 条工单 · ' + DB.settings.templates.length + ' 个模板' },
  { no: '06', name: '周报 / 月报归档', desc: '运营日报、周报、订单日报归档，可随时回看与复制', mod: 'finance', q: '', count: () => DB.reports.length + ' 份报表' }
];
const DATA_CORE_FIELDS = [
  { key: 'products', title: '商品主数据', ico: 'box', cls: 'blue', fields: ['SKU', '品名', '规格', '材质', '重量', '采购价', '建议售价', '供应商', '主图', '卖点', '关键词'], count: () => DB.products.length + ' 个 SKU', link: ['products', 'tab=lib'], linkLabel: '去商品资料中心' },
  { key: 'orders', title: '订单数据', ico: 'cart', cls: 'orange', fields: ['订单号', '平台', '国家', 'SKU', '数量', '成交金额', '运费', '下单时间', '发货状态', '物流单号'], count: () => DB.orders.length + ' 笔订单', link: ['orders', ''], linkLabel: '去订单管理中心' },
  { key: 'inventory', title: '库存数据', ico: 'inventory', cls: 'teal', fields: ['实时库存', '锁定库存', '在途库存', '安全库存', '仓库位置', '最近补货时间'], count: () => DB.inventory.length + ' 条库存记录', link: ['inventory', ''], linkLabel: '去库存补货中心' },
  { key: 'cost', title: '成本数据', ico: 'yen', cls: 'purple', fields: ['采购成本', '头程物流', '平台佣金', '广告费', '仓储费', '退款损耗', '汇率与税费'], count: () => DB.costEntries.length + ' 笔成本条目', link: ['finance', ''], linkLabel: '去利润分析中心' }
];

function exportDataKind(kind) {
  const now = Date.now();
  if (kind === 'products') {
    download('01_商品资料库_' + dayKey(now) + '.csv', toCSV(['SKU', '品名', '英文品名', '规格', '材质', '重量(g)', '采购价(CNY)', '头程(CNY)', '尾程(CNY)', '建议售价(USD)', '供应商', '中文卖点', '关键词'],
      DB.products.map(p => [p.sku, p.nameZh, p.nameEn || '', p.spec || '', p.material || '', p.weightG || '', p.purchaseCny, p.firstLegCny, p.lastLegCny, p.suggestedPriceUsd, p.supplier || '', p.sellingZh || '', p.keywordsZh || ''])), 'text/csv');
    toast('商品资料库 CSV 已导出（' + DB.products.length + ' 行）', 'ok'); return;
  }
  if (kind === 'orders') {
    download('02_平台订单汇总_' + dayKey(now) + '.csv', toCSV(['订单号', '平台来源', '国家/站点', '客户', 'SKU', '数量', '币种', '单价(原币)', '成交金额(原币)', '成交金额(CNY)', '运费(原币)', '发货状态', '异常标记', '物流单号', '承运商', '最近物流更新', '下单时间', '截止发货时间', '地址异常说明'],
      computeOrdersAll(now).map(x => { const o = x.order; return [o.orderNo, platformName(o.platform), siteLabel(o.site), o.customer, o.sku, o.qty, o.currency, o.unitPriceLocal, o.amountLocal, x.cny, o.shippingFeeLocal || 0, o.status, x.flags.join(' / '), o.trackingNo || '', o.carrier || '', o.lastTrackAt || '', o.orderTime, o.deadline, o.addressNote || '']; })), 'text/csv');
    toast('平台订单汇总 CSV 已导出（' + DB.orders.length + ' 单）', 'ok'); return;
  }
  if (kind === 'inventory') {
    const all = computeInventoryAll(now);
    download('03_库存与补货表_' + dayKey(now) + '.csv', toCSV(['SKU', '品名', '可用库存', '锁定库存', '在途库存', '安全库存', '仓库位置', '采购周期(天)', '在途预计到仓', '最近补货时间', '近7天销量', '可售天数', '预警', '建议补货'],
      all.map(x => [x.sku, x.product ? x.product.nameZh : '', x.available, x.locked, x.inTransit, x.safety, x.inv.warehouse || '', x.cycle, x.inv.inTransitEta || '', x.inv.lastRestockAt || '', x.last7, x.sellableDays == null ? '' : (Math.round(x.sellableDays * 10) / 10), x.alerts.map(a => a.label).join('、'), x.suggested])), 'text/csv');
    toast('库存与补货表 CSV 已导出（' + all.length + ' 行）', 'ok'); return;
  }
  if (kind === 'cost') {
    download('04_成本明细_' + dayKey(now) + '.csv', toCSV(['日期', '类型', '金额(CNY)', '平台', 'SKU', '订单号', '备注'],
      DB.costEntries.slice().sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)).map(e => [e.date, e.type, e.amountCny, e.platform || '', e.sku || '', e.orderNo || '', e.note || ''])), 'text/csv');
    toast('成本明细 CSV 已导出（' + DB.costEntries.length + ' 行）', 'ok'); return;
  }
}

function normalizeImported(d) {
  if (!d || typeof d !== 'object' || !d.meta || !d.settings || !Array.isArray(d.products)) throw new Error('备份文件缺少必要的数据结构（meta / settings / products）');
  const ds = defaultSettings();
  d.settings = Object.assign({}, ds, d.settings);
  d.settings.rates = Object.assign({}, ds.rates, d.settings.rates || {});
  d.settings.thresholds = Object.assign({}, ds.thresholds, d.settings.thresholds || {});
  d.settings.langs = Object.assign({}, ds.langs, d.settings.langs || {});
  if (!Array.isArray(d.settings.platforms) || !d.settings.platforms.length) d.settings.platforms = ds.platforms;
  if (!Array.isArray(d.settings.sites) || !d.settings.sites.length) d.settings.sites = ds.sites;
  if (!Array.isArray(d.settings.templates) || !d.settings.templates.length) d.settings.templates = ds.templates;
  ['products', 'listings', 'competitors', 'surveys', 'orders', 'inventory', 'tickets', 'costEntries', 'reports'].forEach(k => { if (!Array.isArray(d[k])) d[k] = []; });
  return d;
}
function blankDB() {
  const now = Date.now();
  return {
    meta: { version: 1, demo: false, demoVer: APP.demoVer, demoAsOf: dayKey(now), dirty: true, createdAt: fmtT(now), updatedAt: fmtT(now) },
    settings: defaultSettings(),
    products: [], listings: [], competitors: [], surveys: [], orders: [], inventory: [], tickets: [], costEntries: [], reports: []
  };
}

registerModule({
  id: 'data', name: '数据底座与设置', sub: '先统一数据，再做自动化：4 类底层资料 · 6 个归档文件夹 · 5 个关键口径体检 · 4 个常见坑自检 · 汇率/佣金/阈值设置',
  icon: 'data',
  render(root, params) {
    const rerender = () => this.render(root, {});
    const now = Date.now();
    const checks = runDataChecks();
    const fails = checks.filter(c => !c.pass);
    const pitfalls = runPitfallChecks();
    const pitFails = pitfalls.filter(p => !p.pass);
    const rates = DB.settings.rates;
    const th = DB.settings.thresholds;

    const html =
      '<div class="notice">' + icon('info', 16) + '<div><b>为什么先来这里：</b>商品、订单、库存、成本四类数据先在一个地方对齐，后面的 Listing、竞品、补货、客服、利润分析才有意义。当前体检 <b>' + (checks.length - fails.length) + ' / ' + checks.length + '</b> 项口径通过' + (fails.length ? '，<b style="color:#d43b41">' + fails.length + ' 项待处理</b>' : '，全部通过') + '。</div></div>' +

      '<div class="card section-gap"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('folder', 15) + '</span>4 类核心资料（工作台已全部收进来）</div><div class="card-desc">对应「商品主数据 / 订单数据 / 库存数据 / 成本数据」的字段清单，可直接导出 CSV 留档</div></div></div>' +
      '<div class="cols-4">' +
      DATA_CORE_FIELDS.map(c =>
        '<div class="editor-box" style="background:#fff"><div class="row between"><div class="row" style="gap:8px"><span class="tag-ico">' + icon(c.ico, 15) + '</span><b style="font-size:13.5px;color:#1d3160">' + c.title + '</b></div>' + pill(c.count(), c.cls) + '</div>' +
        '<div class="kw-chips mt8">' + c.fields.map(f => '<span class="kw-chip">' + esc(f) + '</span>').join('') + '</div>' +
        '<div class="row between mt12"><button type="button" class="btn soft xs" data-act="export-kind" data-id="' + c.key + '">' + icon('download', 12) + ' 导出当前数据 CSV</button><button type="button" class="btn link xs" data-act="goto" data-id="' + c.link[0] + '" data-q="' + c.link[1] + '">' + c.linkLabel + ' →</button></div></div>').join('') +
      '</div></div>' +

      '<div class="card section-gap"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('folder', 15) + '</span>推荐的 6 个归档文件夹</div><div class="card-desc">不在文件夹之间来回翻：每一类资料在工作台里都有固定入口，这里显示对应位置与实时数量</div></div></div>' +
      '<div class="cols-3">' +
      DATA_FILES.map(f =>
        '<div class="folder" data-act="goto" data-id="' + f.mod + '" data-q="' + f.q + '" role="button" tabindex="0"><span class="folder-no blue">' + f.no + '</span><div class="folder-main"><div class="folder-name">' + f.name + '</div><div class="folder-desc">' + f.desc + '</div></div><span class="folder-cnt">' + f.count() + '</span></div>').join('') +
      '</div></div>' +

      '<div class="cols-2 section-gap">' +
      '<div class="card"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('shield', 15) + '</span>5 个关键口径 · 实时体检</div><div class="card-desc">每次打开都按当前数据重算；有问题的条目会指出具体是哪条记录</div></div>' +
      '<div class="toolbar"><button type="button" class="btn soft sm" data-act="recheck">' + icon('refresh', 13) + ' 重新体检</button><button type="button" class="btn orange sm" data-act="fix-sku">' + icon('spark', 13) + ' 一键规范 SKU 写法</button></div></div>' +
      '<ul class="check-list">' +
      checks.map(c =>
        '<li><span class="ck ' + (c.pass ? '' : 'bad') + '">' + (c.pass ? icon('check', 12) : icon('x', 12)) + '</span><div style="flex:1;min-width:0"><b>' + esc(c.name) + '</b> ' + (c.pass ? pill('通过', 'green') : pill(c.issues.length + ' 处问题', 'red')) +
        (c.issues.length ? '<div class="mini-note mt4">' + c.issues.slice(0, 6).map(x => '· ' + esc(x)).join('<br>') + (c.issues.length > 6 ? '<br>… 等共 ' + c.issues.length + ' 处' : '') + '</div>' : '') +
        '</div></li>').join('') +
      '</ul>' +
      '<div class="mini-note mt12">口径规则：SKU 唯一且格式为「2–3 位大写字母 + 连字符 + 3 位数字」（如 YB-001）；重量统一 g、金额统一 CNY、数量统一件；订单/Listing/工单只能引用标准平台名称；时间统一 YYYY-MM-DD HH:mm。</div>' +
      '</div>' +

      '<div class="card"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('alert', 15) + '</span>最常见的 4 个坑 · 自检</div><div class="card-desc">工作台用同一份数据 + 统一口径，从结构上避开这 4 个坑</div></div></div>' +
      '<ul class="check-list">' +
      pitfalls.map(p =>
        '<li><span class="ck ' + (p.pass ? '' : 'bad') + '">' + (p.pass ? icon('check', 12) : icon('alert', 12)) + '</span><div style="flex:1;min-width:0"><b>' + esc(p.name) + '</b> ' + (p.pass ? pill('已避开', 'green') : pill('需处理', 'red')) + '<div class="mini-note mt4">' + esc(p.detail) + '</div></div></li>').join('') +
      '</ul>' +
      '<div class="notice green mt12">' + icon('check', 15) + '<div>' + (pitFails.length ? '还有 ' + pitFails.length + ' 个坑需要处理，按上面提示操作即可。' : '4 个坑当前全部避开：SKU 写法统一、订单与库存对得上、成本含采购+物流+广告等、六类资料都在同一个工作台里。') + '</div></div>' +
      '</div>' +
      '</div>' +

      '<div class="card section-gap"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('target', 15) + '</span>业务设置（保存后全站按新口径重算）</div><div class="card-desc">汇率、平台佣金率、预警阈值都会影响订单异常、缺货判断、利润估算和报表</div></div>' +
      '<button type="button" class="btn orange sm" data-act="save-settings">' + icon('save', 14) + ' 保存设置并重算</button></div>' +
      '<div class="cols-3">' +
      '<div class="editor-box"><div class="card-title" style="font-size:13.5px">汇率（1 单位外币 = ? CNY）</div><div class="form-grid mt8">' +
      ['USD', 'GBP', 'EUR', 'JPY'].map(c => '<label class="field"><span>' + c + ' → CNY</span><input type="number" step="0.0001" min="0" data-rate="' + c + '" value="' + esc(rates[c]) + '"></label>').join('') +
      '<div class="span2 mini-note">人民币 CNY 基准为 1；演示数据按 1 USD ≈ 7.20 CNY 折算，实际请按当期记账汇率维护。</div></div></div>' +

      '<div class="editor-box"><div class="card-title" style="font-size:13.5px">平台佣金率（%）</div><div class="form-grid mt8">' +
      DB.settings.platforms.map(p => '<label class="field"><span>' + esc(p.name) + '</span><input type="number" step="0.1" min="0" max="50" data-comm="' + esc(p.id) + '" value="' + esc(Math.round(num(p.commission) * 1000) / 10) + '"></label>').join('') +
      '<div class="span2 mini-note">佣金 = 订单金额（折 CNY）× 佣金率，在利润估算里作为一项成本扣除。</div></div></div>' +

      '<div class="editor-box"><div class="card-title" style="font-size:13.5px">预警阈值与站点</div><div class="form-grid mt8">' +
      '<label class="field"><span>物流延迟判定（天）</span><input type="number" min="1" step="1" data-th="noUpdateDays" value="' + esc(th.noUpdateDays) + '"></label>' +
      '<label class="field"><span>销量突涨阈值（%）</span><input type="number" min="1" step="5" data-th="surgePct" value="' + esc(th.surgePct) + '"></label>' +
      '<label class="field span2"><span>补货安全覆盖天数（天）</span><input type="number" min="1" step="1" data-th="coverageDays" value="' + esc(th.coverageDays) + '"></label>' +
      '</div><div class="mini-note mt8">站点：' + DB.settings.sites.map(s => esc((s.country || s.id) + '/' + s.id + ' · ' + s.currency + ' · ' + (DB.settings.langs[s.lang] || s.lang))).join('；') + '</div></div>' +
      '</div></div>' +

      '<div class="card section-gap"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('save', 15) + '</span>数据管理：备份 / 恢复 / 重置</div><div class="card-desc">数据保存在当前浏览器本地；换电脑或清理浏览器前请先导出全量备份</div></div></div>' +
      '<div class="row">' +
      '<button type="button" class="btn sm" data-act="export-backup">' + icon('download', 14) + ' 导出全量备份 JSON</button>' +
      '<button type="button" class="btn ghost sm" data-act="import-backup">' + icon('upload', 14) + ' 导入备份 JSON</button>' +
      '<button type="button" class="btn ghost sm" data-act="reset-demo">' + icon('refresh', 14) + ' 重置为演示数据</button>' +
      '<button type="button" class="btn danger sm" data-act="blank">' + icon('trash', 14) + ' 清空为空白账套</button>' +
      '<input type="file" id="data-import" accept=".json,application/json" class="hidden">' +
      '</div>' +
      '<div class="stat-strip mt12">' +
      [['商品', DB.products.length], ['Listing', DB.listings.length], ['调研', DB.surveys.length], ['竞品', DB.competitors.length], ['订单', DB.orders.length], ['库存记录', DB.inventory.length], ['成本条目', DB.costEntries.length], ['客服工单', DB.tickets.length], ['回复模板', DB.settings.templates.length], ['归档报表', DB.reports.length]].map(s =>
        '<div class="stat-cell"><div class="sc-label">' + s[0] + '</div><div class="sc-val">' + s[1] + '</div></div>').join('') +
      '</div>' +
      '<div class="mini-note mt12">' + (DB.meta && DB.meta.demo ? '当前为<b>演示数据</b>（' + esc(DB.meta.demoAsOf || '') + ' 生成，运动户外类目 12 个 SKU）。你只要新增或修改过任何数据，工作台就不会再自动按天重置演示数据。' : '当前为<b>自有数据</b>（空白账套或导入的备份），不会自动生成演示数据。') + ' 最近保存：' + esc(DB.meta && DB.meta.updatedAt || '—') + '</div>' +
      '</div>';

    root.innerHTML = '<div class="mod">' + html + '</div>';
    const el = root.firstElementChild;

    el.addEventListener('change', e => {
      const inp = e.target;
      if (!inp || inp.id !== 'data-import' || !inp.files || !inp.files[0]) return;
      const file = inp.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        let payload;
        try { payload = JSON.parse(String(reader.result || '')); } catch (err) { toast('导入失败：不是有效的 JSON 文件', 'err'); return; }
        const data = payload && payload.data ? payload.data : payload;
        let ok;
        try { ok = normalizeImported(data); } catch (err2) { toast('导入失败：' + err2.message, 'err'); return; }
        if (ok.meta && ok.meta.demo) ok.meta.dirty = true; // 恢复备份时保留备份时的数据状态，不自动按今天重算演示数据
        confirmBox('导入备份', '导入后，当前浏览器里的全部工作台数据将被备份内容覆盖（商品 ' + ok.products.length + ' 个、订单 ' + ok.orders.length + ' 单、成本条目 ' + ok.costEntries.length + ' 笔、报表 ' + ok.reports.length + ' 份）。建议先导出当前数据再做这一步。', () => {
          DB = ok; saveDB(false); toast('备份已导入并覆盖当前数据', 'ok'); refreshRoute();
        }, '确认覆盖导入', { kind: 'red', btnClass: 'danger' });
      };
      reader.onerror = () => toast('读取文件失败，请重试', 'err');
      reader.readAsText(file);
      inp.value = '';
    });

    el.addEventListener('click', e => {
      const t = e.target.closest('[data-act]'); if (!t) return;
      const act = t.dataset.act, id = t.dataset.id || '';
      if (act === 'goto') {
        const q = t.dataset.q || '';
        if (q) go(id, q); else go(id);
        return;
      }
      if (act === 'export-kind') { exportDataKind(id); return; }
      if (act === 'recheck') { rerender(); toast('已按当前数据重新体检', 'ok'); return; }
      if (act === 'fix-sku') {
        const n = fixSkuVariants();
        if (n) { toast('已规范 ' + n + ' 处 SKU 写法，体检已刷新', 'ok'); rerender(); }
        else toast('没有需要规范的 SKU 写法', 'info');
        return;
      }
      if (act === 'save-settings') {
        const newRates = {};
        let bad = '';
        el.querySelectorAll('[data-rate]').forEach(inp => {
          const v = num(inp.value, NaN);
          if (!(v > 0)) bad = bad || ('汇率 ' + inp.dataset.rate + ' 必须为正数');
          newRates[inp.dataset.rate] = v;
        });
        el.querySelectorAll('[data-comm]').forEach(inp => {
          const v = num(inp.value, NaN);
          if (!(v >= 0 && v <= 50)) bad = bad || ('平台佣金率需在 0–50% 之间（' + inp.dataset.comm + '）');
        });
        el.querySelectorAll('[data-th]').forEach(inp => {
          const v = num(inp.value, NaN);
          if (!(v >= 1)) bad = bad || ('阈值 ' + inp.dataset.th + ' 需为不小于 1 的数字');
        });
        if (bad) { toast('保存失败：' + bad, 'err'); return; }
        newRates.CNY = 1;
        DB.settings.rates = Object.assign({}, DB.settings.rates, newRates);
        el.querySelectorAll('[data-comm]').forEach(inp => {
          const p = DB.settings.platforms.find(x => x.id === inp.dataset.comm);
          if (p) p.commission = clamp(num(inp.value) / 100, 0, 0.5);
        });
        el.querySelectorAll('[data-th]').forEach(inp => { DB.settings.thresholds[inp.dataset.th] = Math.round(num(inp.value)); });
        saveDB(); toast('设置已保存，异常判定、库存预警、利润估算与报表已按新口径重算', 'ok'); rerender(); return;
      }
      if (act === 'export-backup') { exportBackup(); return; }
      if (act === 'import-backup') { const f = el.querySelector('#data-import'); if (f) f.click(); return; }
      if (act === 'reset-demo') {
        confirmBox('重置为演示数据', '当前浏览器里的所有修改（新增商品、订单、成本、报表等）会被清空，并重新生成一份今天的演示数据（运动户外 12 个 SKU 的关联数据）。此操作不可撤销，建议先导出备份。', () => {
          DB = buildDemoData(); saveDB(false); toast('已重置为演示数据', 'ok'); refreshRoute();
        }, '确认重置', { kind: 'red', btnClass: 'danger' });
        return;
      }
      if (act === 'blank') {
        confirmBox('清空为空白账套', '将清空商品、Listing、调研、竞品、订单、库存、成本条目、客服工单和报表，仅保留汇率 / 佣金 / 阈值 / 回复模板等设置。适合开始录入自己的真实数据；此操作不可撤销，建议先导出备份。', () => {
          DB = blankDB(); saveDB(false); toast('已清空为空白账套，可开始录入自己的数据', 'ok'); refreshRoute();
        }, '确认清空', { kind: 'red', btnClass: 'danger' });
        return;
      }
    });
  }
});

'use strict';
/* ================== 商品资料中心：商品库 + Listing 工坊 ================== */
const _prodUI = { tab: 'lib', q: '', supplier: '', listingId: null, selSku: '', selPlatform: 'amazon', selSite: 'US', selLang: 'en', lFilter: 'all' };
const _SITE_LANG = { US: 'en', UK: 'en', DE: 'de', FR: 'fr', JP: 'ja' };

function splitList(s) { return String(s == null ? '' : s).split(/[,，、;；\n]/).map(x => x.trim()).filter(Boolean); }
function faqToText(faq) { return (faq || []).map(f => 'Q: ' + (f.q || '') + ' || A: ' + (f.a || '')).join('\n'); }
function faqFromText(text) {
  return String(text || '').split(/\n+/).map(line => {
    const m = line.match(/^\s*Q\s*[:：]\s*(.*?)\s*\|\|\s*A\s*[:：]\s*(.*)$/i);
    return m ? { q: m[1].trim(), a: m[2].trim() } : null;
  }).filter(Boolean);
}
function compressImageFile(file, cb) {
  try {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const max = 520; let w = img.width, h = img.height;
          if (w > max || h > max) { const s = Math.min(max / w, max / h); w = Math.round(w * s); h = Math.round(h * s); }
          const c = document.createElement('canvas'); c.width = w; c.height = h;
          c.getContext('2d').drawImage(img, 0, 0, w, h);
          cb(c.toDataURL('image/jpeg', 0.78));
        } catch (e) { cb(''); }
      };
      img.onerror = () => cb('');
      img.src = reader.result;
    };
    reader.onerror = () => cb('');
    reader.readAsDataURL(file);
  } catch (e) { cb(''); }
}

function productFormModal(product) {
  const isEdit = !!product;
  const p = product || { sku: '', nameZh: '', nameEn: '', spec: '', material: '', weightG: '', purchaseCny: '', firstLegCny: '', lastLegCny: '', suggestedPriceUsd: '', supplier: '', tone: 'blue', mark: '', sellingPointsZh: [], keywordsZh: [], image: '' };
  const body =
    '<div class="form-grid">' +
    '<label class="field"><span>SKU<em>*</em><small>格式如 YB-013，保存后不可改</small></span><input type="text" id="pf-sku" value="' + esc(p.sku) + '" placeholder="YB-013" ' + (isEdit ? 'disabled' : '') + '></label>' +
    '<label class="field"><span>中文品名<em>*</em></span><input type="text" id="pf-name" value="' + esc(p.nameZh) + '" placeholder="如：不锈钢保温运动水壶 32oz"></label>' +
    '<label class="field span2"><span>英文品名</span><input type="text" id="pf-nameEn" value="' + esc(p.nameEn) + '" placeholder="English product name"></label>' +
    '<label class="field"><span>规格</span><input type="text" id="pf-spec" value="' + esc(p.spec) + '" placeholder="尺寸 / 容量 / 包装"></label>' +
    '<label class="field"><span>材质</span><input type="text" id="pf-material" value="' + esc(p.material) + '" placeholder="如：304 不锈钢 + 粉末涂层"></label>' +
    '<label class="field"><span>重量（g）</span><input type="number" id="pf-weight" min="1" value="' + esc(p.weightG) + '"></label>' +
    '<label class="field"><span>供应商</span><input type="text" id="pf-supplier" value="' + esc(p.supplier) + '"></label>' +
    '<label class="field"><span>采购价（CNY）</span><input type="number" id="pf-purchase" step="0.01" min="0" value="' + esc(p.purchaseCny) + '"></label>' +
    '<label class="field"><span>建议售价（USD）</span><input type="number" id="pf-price" step="0.01" min="0" value="' + esc(p.suggestedPriceUsd) + '"></label>' +
    '<label class="field"><span>头程物流（CNY/件）</span><input type="number" id="pf-first" step="0.01" min="0" value="' + esc(p.firstLegCny) + '"></label>' +
    '<label class="field"><span>尾程派送（CNY/件）</span><input type="number" id="pf-last" step="0.01" min="0" value="' + esc(p.lastLegCny) + '"></label>' +
    '<label class="field"><span>核心卖点（每行一条）</span><textarea id="pf-sp" rows="3">' + esc((p.sellingPointsZh || []).join('\n')) + '</textarea></label>' +
    '<label class="field"><span>关键词（逗号或顿号分隔）</span><textarea id="pf-kw" rows="3">' + esc((p.keywordsZh || []).join('、')) + '</textarea></label>' +
    '<div class="field"><span>缩略图（可选，上传后自动压缩存本机）</span><div class="row"><div id="pf-thumb">' + thumbHTML(p, 'lg') + '</div><input type="file" id="pf-img" accept="image/*" style="max-width:200px"><input type="hidden" id="pf-image" value="' + esc(p.image || '') + '"></div><small>不传图时显示「色块 + 单字」占位图</small></div>' +
    '<label class="field"><span>占位色</span><select id="pf-tone">' + TONES.map(t => '<option value="' + t + '" ' + (p.tone === t ? 'selected' : '') + '>' + ({ blue: '科技蓝', orange: '活力橙', teal: '青绿', purple: '紫罗兰', green: '森林绿', pink: '樱粉', red: '珊瑚红' }[t]) + '</option>').join('') + '</select></label>' +
    '<label class="field"><span>占位单字</span><input type="text" id="pf-mark" maxlength="1" value="' + esc(p.mark || '') + '" placeholder="如：壶"></label>' +
    '</div>' +
    '<div class="notice mt12">' + icon('info', 15) + '<div>采购价、头程、尾程用于利润中心自动计算成本；SKU 同时是订单、库存、Listing、成本之间的关联主键，请保持唯一。</div></div>' +
    '<div class="modal-foot"><button type="button" class="btn ghost" data-mc>取消</button><button type="button" class="btn" data-ms>' + icon('save', 15) + ' 保存商品</button></div>';
  openModal({
    title: isEdit ? '编辑商品 · ' + product.sku : '新增商品', body: body, size: 'lg',
    onMount(el, h) {
      el.querySelector('[data-mc]').onclick = h.close;
      el.querySelector('#pf-img').addEventListener('change', ev => {
        const f = ev.target.files && ev.target.files[0]; if (!f) return;
        compressImageFile(f, dataUrl => {
          if (!dataUrl) { toast('图片读取失败', 'err'); return; }
          el.querySelector('#pf-image').value = dataUrl;
          el.querySelector('#pf-thumb').innerHTML = '<img class="thumb lg" src="' + esc(dataUrl) + '" alt="">';
        });
      });
      el.querySelector('[data-ms]').onclick = () => {
        const v = id => { const n = el.querySelector('#' + id); return n ? n.value.trim() : ''; };
        const sku = isEdit ? product.sku : normSku(v('pf-sku'));
        if (!sku) { toast('请填写 SKU', 'err'); return; }
        if (!/^[A-Z]{2,3}-\d{3}$/.test(sku)) { toast('SKU 建议使用 2–3 位大写字母 + 连字符 + 3 位数字，如 YB-013', 'err'); return; }
        if (!isEdit && DB.products.some(x => normSku(x.sku) === sku)) { toast('SKU 已存在：' + sku, 'err'); return; }
        if (!v('pf-name')) { toast('请填写中文品名', 'err'); return; }
        const obj = {
          sku: sku, nameZh: v('pf-name'), nameEn: v('pf-nameEn'), spec: v('pf-spec'), material: v('pf-material'),
          weightG: num(v('pf-weight')), purchaseCny: num(v('pf-purchase')), suggestedPriceUsd: num(v('pf-price')),
          firstLegCny: num(v('pf-first')), lastLegCny: num(v('pf-last')), supplier: v('pf-supplier'),
          tone: v('pf-tone') || 'blue', mark: v('pf-mark') || v('pf-name').slice(0, 1), image: el.querySelector('#pf-image').value || '',
          sellingPointsZh: splitList(el.querySelector('#pf-sp').value), keywordsZh: splitList(el.querySelector('#pf-kw').value)
        };
        if (isEdit) {
          Object.assign(product, obj);
        } else {
          DB.products.push(Object.assign({ id: 'p_' + sku, targetPlatforms: DB.settings.platforms.map(x => x.id), targetSites: DB.settings.sites.map(x => x.country), createdAt: fmtT(Date.now()) }, obj));
          DB.inventory.push({ sku: sku, available: 0, locked: 0, inTransit: 0, safetyStock: 20, warehouse: '待分配', purchaseCycleDays: 20, inTransitEta: '', lastRestockAt: '' });
        }
        saveDB(); h.close(); toast(isEdit ? '商品已更新' : '商品已新增，库存表已自动建行', 'ok'); refreshRoute();
      };
    }
  });
}

function listingEditorHTML(l, product) {
  const st = l.status;
  const btn = (act, cls, label, iconName) => '<button type="button" class="btn ' + cls + '" data-act="' + act + '">' + (iconName ? icon(iconName, 14) + ' ' : '') + esc(label) + '</button>';
  const actions = [btn('save-listing', 'soft', '保存修改', 'save')];
  if (st === 'draft' || st === 'rejected') actions.push(btn('submit-listing', '', '提交复核', 'send'));
  if (st === 'pending') { actions.push(btn('approve-listing', '', '复核通过', 'check')); actions.push(btn('reject-listing', 'danger', '退回修改', 'x')); }
  if (st === 'approved') actions.push(btn('publish-listing', 'orange', '标记已发布（人工上架后）', 'upload'));
  if (st === 'published') actions.push(btn('republish-hint', 'ghost', '修改后将生成新版本', 'edit'));
  if (st === 'draft' || st === 'rejected') actions.push(btn('delete-listing', 'danger', '删除', 'trash'));

  return '<div class="card"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('edit', 15) + '</span>' + esc(l.sku) + ' · ' + esc(platformName(l.platform)) + ' · ' + esc(siteLabel(l.site)) + ' · ' + esc(langLabel(l.lang)) + '</div>' +
    '<div class="card-desc">商品：' + esc(product ? product.nameZh : '未知商品') + ' · 来源：' + (l.source === 'ai' ? 'AI 初稿' : '人工草稿') + ' · 更新 ' + esc(l.updatedAt || '') + '</div></div>' +
    '<div class="row">' + listingStatusPill(st) + '</div></div>' +
    '<div class="editor-grid">' +
    '<label class="field span2"><span>商品标题' + (l.lang === 'en' ? '' : '（' + esc(langLabel(l.lang)) + '）') + '</span><textarea data-f="title" rows="2">' + esc(l.title) + '</textarea></label>' +
    [0, 1, 2, 3, 4].map(i => '<label class="field span2"><span>五点卖点 ' + (i + 1) + '</span><textarea data-f="bullet' + i + '" rows="2">' + esc((l.bullets || [])[i] || '') + '</textarea></label>').join('') +
    '<label class="field"><span>功能词（逗号分隔）</span><input type="text" data-f="kwFunction" value="' + esc((l.kwFunction || []).join(', ')) + '"></label>' +
    '<label class="field"><span>场景词（逗号分隔）</span><input type="text" data-f="kwScene" value="' + esc((l.kwScene || []).join(', ')) + '"></label>' +
    '<label class="field"><span>差异化卖点词（逗号分隔）</span><input type="text" data-f="kwDiff" value="' + esc((l.kwDiff || []).join(', ')) + '"></label>' +
    '<label class="field"><span>搜索关键词 / 标签（逗号分隔）</span><input type="text" data-f="keywords" value="' + esc((l.keywords || []).join(', ')) + '"></label>' +
    '<label class="field span2"><span>简版详情</span><textarea data-f="detailShort" rows="2">' + esc(l.detailShort || '') + '</textarea></label>' +
    '<label class="field span2"><span>长版详情</span><textarea data-f="detailLong" rows="5">' + esc(l.detailLong || '') + '</textarea></label>' +
    '<label class="field"><span>FAQ（每行一条：Q: 问题 || A: 回答）</span><textarea data-f="faq" rows="4">' + esc(faqToText(l.faq)) + '</textarea></label>' +
    '<div><label class="field"><span>广告短文案</span><textarea data-f="adCopy" rows="2">' + esc(l.adCopy || '') + '</textarea></label>' +
    '<label class="field mt8"><span>图片文案提示（每行一条）</span><textarea data-f="imageHints" rows="2">' + esc((l.imageHints || []).join('\n')) + '</textarea></label>' +
    '<label class="field mt8"><span>复核备注</span><input type="text" data-f="reviewNote" value="' + esc(l.reviewNote || '') + '"></label></div>' +
    '</div>' +
    '<div class="divider"></div>' +
    '<div class="cols-2">' +
    '<div><div class="card-title" style="font-size:13.5px">发布前检查清单（人工逐项勾选）</div><div class="check-grid mt8">' +
    CHECK_ITEMS.map((c, i) => '<label class="check-line"><input type="checkbox" data-f="check' + i + '" ' + ((l.checks || [])[i] ? 'checked' : '') + '> ' + esc(c) + '</label>').join('') +
    '</div></div>' +
    '<div><div class="card-title" style="font-size:13.5px">当前可做的操作</div><div class="row mt8">' + actions.join('') + '</div>' +
    (l.reviewNote ? '<div class="notice orange mt12">' + icon('alert', 15) + '<div>' + esc(l.reviewNote) + '</div></div>' : '') +
    '<div class="mini-note mt8">红线：工作台不会自动上架或发布到 ' + esc(platformName(l.platform)) + '；你需要在平台后台人工完成后，回来点“标记已发布”留痕。</div></div>' +
    '</div></div>';
}

function readListingForm(el, l) {
  const q = f => { const n = el.querySelector('[data-f="' + f + '"]'); return n ? n.value : ''; };
  l.title = q('title').trim();
  l.bullets = [0, 1, 2, 3, 4].map(i => q('bullet' + i).trim());
  l.kwFunction = splitList(q('kwFunction')); l.kwScene = splitList(q('kwScene')); l.kwDiff = splitList(q('kwDiff'));
  l.keywords = splitList(q('keywords'));
  l.detailShort = q('detailShort').trim(); l.detailLong = q('detailLong').trim();
  l.faq = faqFromText(q('faq'));
  l.adCopy = q('adCopy').trim(); l.imageHints = splitList(q('imageHints'));
  l.reviewNote = q('reviewNote').trim();
  l.checks = [0, 1, 2, 3, 4].map(i => { const n = el.querySelector('[data-f="check' + i + '"]'); return !!(n && n.checked); });
  l.updatedAt = fmtT(Date.now());
}

registerModule({
  id: 'products', name: '商品资料中心', sub: 'SKU 主数据统一归档 · Listing 按平台生成与人工复核', icon: 'box',
  render(root, params) {
    if (params && params.tab) _prodUI.tab = params.tab === 'listing' ? 'listing' : 'lib';
    const tab = _prodUI.tab || 'lib';
    const now = Date.now();
    const pendingCount = DB.listings.filter(l => l.status === 'pending').length;
    let html = '<div class="row between mb16">' +
      '<div class="tabs">' +
      '<button type="button" class="tab ' + (tab === 'lib' ? 'active' : '') + '" data-act="tab" data-tab="lib">' + icon('box', 15) + ' 商品库 <span class="cnt">' + DB.products.length + '</span></button>' +
      '<button type="button" class="tab ' + (tab === 'listing' ? 'active' : '') + '" data-act="tab" data-tab="listing">' + icon('spark', 15) + ' Listing 工坊 <span class="cnt">' + DB.listings.length + (pendingCount ? ' · 待复核 ' + pendingCount : '') + '</span></button>' +
      '</div>' +
      '<div class="mini-note">商品资料只维护一份，多平台 Listing 复用同一套 SKU 数据</div></div>';

    if (tab === 'lib') {
      const sups = Array.from(new Set(DB.products.map(p => p.supplier).filter(Boolean)));
      const q = _prodUI.q.trim().toLowerCase();
      const list = DB.products.filter(p => {
        if (_prodUI.supplier && p.supplier !== _prodUI.supplier) return false;
        if (!q) return true;
        return (p.sku + ' ' + p.nameZh + ' ' + (p.nameEn || '') + ' ' + (p.spec || '') + ' ' + p.supplier).toLowerCase().indexOf(q) >= 0;
      });
      const orderCnt = {}, listCnt = {}, invMap = {};
      DB.orders.forEach(o => { const k = normSku(o.sku); orderCnt[k] = (orderCnt[k] || 0) + 1; });
      DB.listings.forEach(l => { const k = normSku(l.sku); listCnt[k] = (listCnt[k] || 0) + 1; });
      DB.inventory.forEach(i => { invMap[normSku(i.sku)] = i; });

      html += '<div class="card"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('box', 15) + '</span>SKU 主数据 · ' + DB.products.length + ' 个商品</div><div class="card-desc">字段对齐图 1：SKU、品名、规格、材质、重量、采购价、建议售价、供应商、主图、卖点、关键词</div></div>' +
        '<div class="toolbar"><input type="search" id="prod-q" class="w180" placeholder="搜 SKU / 品名 / 供应商，回车" value="' + esc(_prodUI.q) + '">' +
        '<select id="prod-sup" class="w140"><option value="">全部供应商</option>' + sups.map(s => '<option value="' + esc(s) + '" ' + (_prodUI.supplier === s ? 'selected' : '') + '>' + esc(s) + '</option>').join('') + '</select>' +
        '<button type="button" class="btn ghost sm" data-act="export-products">' + icon('download', 14) + ' 导出 CSV</button>' +
        '<button type="button" class="btn sm" data-act="new-product">' + icon('plus', 14) + ' 新增商品</button></div></div>' +
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>商品</th><th>规格 / 材质</th><th class="num">采购价</th><th class="num">建议售价</th><th class="num">头程+尾程</th><th>供应商</th><th>关联数据</th><th>操作</th></tr></thead><tbody>' +
        (list.length ? list.map(p => {
          const k = normSku(p.sku), inv = invMap[k];
          return '<tr>' +
            '<td>' + prodCell(p) + '</td>' +
            '<td><div>' + esc(p.spec || '—') + '</div><div class="cell-sub">' + esc(p.material || '—') + ' · ' + esc(p.weightG) + ' g</div></td>' +
            '<td class="num">' + fmtCny(p.purchaseCny) + '</td>' +
            '<td class="num">' + fmtCur(p.suggestedPriceUsd, 'USD') + '</td>' +
            '<td class="num">' + fmtCny(num(p.firstLegCny) + num(p.lastLegCny)) + '</td>' +
            '<td>' + esc(p.supplier || '—') + '</td>' +
            '<td><div class="small">Listing ' + (listCnt[k] || 0) + ' · 订单 ' + (orderCnt[k] || 0) + '</div><div class="cell-sub">可用库存 ' + (inv ? inv.available : '—') + ' · 安全 ' + (inv ? inv.safetyStock : '—') + '</div></td>' +
            '<td class="nowrap"><button type="button" class="btn soft xs" data-act="edit-product" data-id="' + esc(p.sku) + '">编辑</button> <button type="button" class="btn ghost xs" data-act="goto-listing" data-id="' + esc(p.sku) + '">写 Listing</button> <button type="button" class="btn danger xs" data-act="del-product" data-id="' + esc(p.sku) + '">删除</button></td>' +
            '</tr>';
        }).join('') : '<tr><td colspan="8"><div class="empty">没有匹配的商品</div></td></tr>') +
        '</tbody></table></div></div>';
    } else {
      const selSku = _prodUI.selSku || (DB.products[0] && DB.products[0].sku) || '';
      const cur = DB.listings.find(l => l.id === _prodUI.listingId) || null;
      const filtered = DB.listings.filter(l => _prodUI.lFilter === 'all' || l.status === _prodUI.lFilter).slice().sort((a, b) => (parseT(b.updatedAt) || 0) - (parseT(a.updatedAt) || 0));
      html += '<div class="card mb12"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('spark', 15) + '</span>① 选择商品与目标平台</div><div class="card-desc">AI 负责提炼关键词、出多语言初稿、按平台调语气；人工负责核对参数、合规与最终发布</div></div></div>' +
        '<div class="row">' +
        '<label class="field" style="min-width:220px"><span>商品 SKU</span><select id="l-sku">' + DB.products.map(p => '<option value="' + esc(p.sku) + '" ' + (selSku === p.sku ? 'selected' : '') + '>' + esc(p.sku) + ' · ' + esc(p.nameZh) + '</option>').join('') + '</select></label>' +
        '<label class="field"><span>目标平台</span><select id="l-platform">' + DB.settings.platforms.map(p => '<option value="' + esc(p.id) + '" ' + (_prodUI.selPlatform === p.id ? 'selected' : '') + '>' + esc(p.name) + '</option>').join('') + '</select></label>' +
        '<label class="field"><span>目标站点</span><select id="l-site">' + DB.settings.sites.map(s => '<option value="' + esc(s.id) + '" ' + (_prodUI.selSite === s.id ? 'selected' : '') + '>' + esc(s.country + '/' + s.id) + '</option>').join('') + '</select></label>' +
        '<label class="field"><span>Listing 语言</span><select id="l-lang">' + Object.keys(DB.settings.langs).map(c => '<option value="' + c + '" ' + (_prodUI.selLang === c ? 'selected' : '') + '>' + esc(DB.settings.langs[c]) + '</option>').join('') + '</select></label>' +
        '<button type="button" class="btn orange" data-act="ai-listing">' + icon('spark', 15) + ' 生成 AI 任务包（Listing）</button>' +
        '<button type="button" class="btn ghost" data-act="new-listing">' + icon('plus', 14) + ' 新建空白草稿</button>' +
        '</div>' +
        '<div class="flow-head mt12"><span class="fh on">① 输入 · 中文产品资料</span><span class="fa">→</span><span class="fh orange">② 处理 · AI 关键词 / 多语言 / 按平台调整</span><span class="fa">→</span><span class="fh">③ 输出 · 成稿</span><span class="fa">→</span><span class="fh">④ 复核 · 人工检查清单</span></div>' +
        '</div>' +
        '<div class="cols-side">' +
        '<div class="card"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('file', 15) + '</span>Listing 列表</div><div class="card-desc">共 ' + DB.listings.length + ' 条 · 待复核 ' + pendingCount + ' 条</div></div>' +
        '<select id="l-filter" class="w120">' + '<option value="all" ' + (_prodUI.lFilter === 'all' ? 'selected' : '') + '>全部状态</option>' + Object.keys(LISTING_STATUS).map(k => '<option value="' + k + '" ' + (_prodUI.lFilter === k ? 'selected' : '') + '>' + LISTING_STATUS[k] + '</option>').join('') + '</select></div>' +
        '<div style="display:flex;flex-direction:column;gap:8px;max-height:720px;overflow-y:auto;padding-right:2px">' +
        (filtered.length ? filtered.map(l => {
          const p = findProduct(l.sku);
          return '<div class="sku-tile ' + (cur && cur.id === l.id ? 'on' : '') + '" data-act="open-listing" data-id="' + esc(l.id) + '">' + thumbHTML(p, 'sm') +
            '<div class="flex1"><div class="row" style="gap:6px"><span class="b small">' + esc(l.sku) + '</span>' + pfBadge(l.platform) + '<span class="pill gray">' + esc(l.site + '/' + langLabel(l.lang)) + '</span></div>' +
            '<div class="cell-sub" style="margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:230px">' + esc(l.title || '（未填写标题）') + '</div></div>' +
            listingStatusPill(l.status) + '</div>';
        }).join('') : '<div class="empty">该状态暂无 Listing</div>') +
        '</div></div>' +
        '<div>' + (cur ? listingEditorHTML(cur, findProduct(cur.sku)) : '<div class="card"><div class="empty"><div class="big">' + icon('spark', 34) + '</div>从左侧选一条 Listing，或在上方选好 SKU / 平台 / 站点后点“生成 AI 任务包”。<br>AI 初稿会进入「待复核」，逐项核对并勾选检查清单后才能通过。</div></div>') + '</div>' +
        '</div>';
    }

    root.innerHTML = '<div class="mod">' + html + '</div>';
    const el = root.firstElementChild;

    /* 选择控件 */
    const bindSel = (id, fn) => { const n = el.querySelector('#' + id); if (n) n.addEventListener('change', () => fn(n.value)); };
    bindSel('l-sku', v => { _prodUI.selSku = v; });
    bindSel('l-platform', v => { _prodUI.selPlatform = v; });
    bindSel('l-site', v => { _prodUI.selSite = v; _prodUI.selLang = _SITE_LANG[v] || 'en'; const ln = el.querySelector('#l-lang'); if (ln) ln.value = _prodUI.selLang; });
    bindSel('l-lang', v => { _prodUI.selLang = v; });
    bindSel('l-filter', v => { _prodUI.lFilter = v; this.render(root, {}); });
    bindSel('prod-sup', v => { _prodUI.supplier = v; this.render(root, {}); });
    const qInput = el.querySelector('#prod-q');
    if (qInput) {
      qInput.addEventListener('change', () => { _prodUI.q = qInput.value; this.render(root, {}); });
      qInput.addEventListener('keydown', e => { if (e.key === 'Enter') { _prodUI.q = qInput.value; this.render(root, {}); } });
    }

    el.addEventListener('click', e => {
      const t = e.target.closest('[data-act]'); if (!t) return;
      const act = t.dataset.act, id = t.dataset.id;
      if (act === 'tab') { _prodUI.tab = t.dataset.tab; _prodUI.q = ''; _prodUI.supplier = ''; this.render(root, {}); return; }
      if (act === 'new-product') { productFormModal(null); return; }
      if (act === 'edit-product') { const p = findProduct(id); if (p) productFormModal(p); return; }
      if (act === 'del-product') {
        const p = findProduct(id); if (!p) return;
        const linked = DB.orders.filter(o => normSku(o.sku) === normSku(id)).length;
        if (linked) { toast('该 SKU 已关联 ' + linked + ' 笔订单，不能删除（保证历史数据可追溯）', 'err'); return; }
        confirmBox('删除商品 ' + p.sku, '将同时删除该 SKU 的库存行与 Listing 草稿，且不可恢复。确认删除？', () => {
          DB.products = DB.products.filter(x => normSku(x.sku) !== normSku(id));
          DB.inventory = DB.inventory.filter(x => normSku(x.sku) !== normSku(id));
          DB.listings = DB.listings.filter(l => normSku(l.sku) !== normSku(id));
          saveDB(); toast('商品已删除', 'ok'); refreshRoute();
        }, '确认删除', { kind: 'red', btnClass: 'danger' });
        return;
      }
      if (act === 'goto-listing') {
        _prodUI.tab = 'listing'; _prodUI.selSku = id;
        const draft = DB.listings.find(l => normSku(l.sku) === normSku(id));
        if (draft) _prodUI.listingId = draft.id;
        this.render(root, {}); return;
      }
      if (act === 'export-products') {
        const rows = DB.products.map(p => [p.sku, p.nameZh, p.nameEn || '', p.spec || '', p.material || '', p.weightG, p.purchaseCny, p.suggestedPriceUsd, p.firstLegCny || 0, p.lastLegCny || 0, p.supplier || '', (p.sellingPointsZh || []).join('；'), (p.keywordsZh || []).join('、')]);
        download('商品主数据_' + dayKey(Date.now()) + '.csv', toCSV(['SKU', '中文品名', '英文品名', '规格', '材质', '重量(g)', '采购价(CNY)', '建议售价(USD)', '头程物流(CNY)', '尾程派送(CNY)', '供应商', '核心卖点', '关键词'], rows), 'text/csv');
        toast('商品主数据 CSV 已导出', 'ok'); return;
      }
      if (act === 'new-listing') {
        const sku = (el.querySelector('#l-sku') && el.querySelector('#l-sku').value) || _prodUI.selSku || (DB.products[0] && DB.products[0].sku);
        const p = findProduct(sku); if (!p) { toast('请先选择商品', 'err'); return; }
        const l = {
          id: uid('lst'), sku: p.sku, platform: _prodUI.selPlatform, site: _prodUI.selSite, lang: _prodUI.selLang,
          title: '', bullets: p.sellingPointsZh && p.sellingPointsZh.length ? ['', '', '', '', ''] : ['', '', '', '', ''], detailShort: '', detailLong: '',
          keywords: (p.keywordsZh || []).slice(), faq: [], adCopy: '', imageHints: [], kwFunction: [], kwScene: [], kwDiff: [],
          checks: [false, false, false, false, false], status: 'draft', reviewNote: '', source: 'manual',
          createdAt: fmtT(Date.now()), updatedAt: fmtT(Date.now())
        };
        DB.listings.unshift(l); saveDB(); _prodUI.listingId = l.id; toast('已新建空白草稿', 'ok'); this.render(root, {}); return;
      }
      if (act === 'open-listing') { _prodUI.listingId = id; this.render(root, {}); return; }
      if (act === 'ai-listing') {
        const sku = (el.querySelector('#l-sku') && el.querySelector('#l-sku').value) || _prodUI.selSku || (DB.products[0] && DB.products[0].sku);
        const p = findProduct(sku); if (!p) { toast('请先选择商品', 'err'); return; }
        const platform = _prodUI.selPlatform, site = _prodUI.selSite, lang = _prodUI.selLang;
        const prompt = promptListing(p, platform, site, lang, null);
        openPromptModal({
          title: 'AI 任务包 · Listing 生成（' + p.sku + ' · ' + platformName(platform) + '）', prompt: prompt,
          previewNote: '回填后只会生成一条「待复核」的 Listing，不会自动发布；请逐项核对参数、尺寸与合规表述，并手工勾选检查清单。',
          applyLabel: '解析并生成待复核 Listing',
          onApply(obj) {
            if (!obj || typeof obj !== 'object') throw new Error('返回内容不是 JSON 对象');
            const arr = x => Array.isArray(x) ? x : (x ? [x] : []);
            const bullets = arr(obj.bullets).map(x => String(x || '').trim()).slice(0, 5);
            while (bullets.length < 5) bullets.push('');
            const faq = arr(obj.faq).map(x => ({ q: String((x && x.q) || '').trim(), a: String((x && x.a) || '').trim() })).filter(x => x.q || x.a);
            const kb = obj.keywordBreakdown || {};
            const l = {
              id: uid('lst'), sku: p.sku, platform: platform, site: site, lang: lang, title: String(obj.title || '').trim(),
              bullets: bullets, detailShort: String(obj.detailShort || '').trim(), detailLong: String(obj.detailLong || '').trim(),
              keywords: arr(obj.keywords).map(String), faq: faq, adCopy: String(obj.adCopy || '').trim(), imageHints: arr(obj.imageHints).map(String),
              kwFunction: arr(kb['function'] || kb.function).map(String), kwScene: arr(kb.scene).map(String), kwDiff: arr(kb.diff).map(String),
              checks: [false, false, false, false, false], status: 'pending', source: 'ai',
              reviewNote: 'AI 初稿：请逐项复核参数、尺寸与合规表述后勾选检查清单', createdAt: fmtT(Date.now()), updatedAt: fmtT(Date.now())
            };
            if (!l.title && !bullets.some(Boolean)) throw new Error('返回的 JSON 里没有 title / bullets');
            DB.listings.unshift(l); saveDB(); _prodUI.listingId = l.id; _prodUI.lFilter = 'all';
            this.render(root, {});
          }
        });
        return;
      }
      if (['save-listing', 'submit-listing', 'approve-listing', 'reject-listing', 'publish-listing', 'delete-listing'].indexOf(act) >= 0) {
        const l = DB.listings.find(x => x.id === _prodUI.listingId); if (!l) return;
        readListingForm(el, l);
        if (act === 'save-listing') { l.status = (l.status === 'pending' && l.source === 'ai' && !l.title) ? 'draft' : l.status; saveDB(); toast('已保存修改', 'ok'); this.render(root, {}); return; }
        if (act === 'submit-listing') {
          if (!l.title.trim()) { toast('标题不能为空，先填写或让 AI 生成', 'err'); return; }
          l.status = 'pending'; if (!l.reviewNote) l.reviewNote = '人工提交复核'; saveDB(); toast('已提交复核', 'ok'); this.render(root, {}); return;
        }
        if (act === 'approve-listing') {
          if (!l.checks || l.checks.filter(Boolean).length < 5) { toast('发布前检查清单 5 项需全部勾选，才能复核通过', 'err'); return; }
          l.status = 'approved'; l.reviewNote = l.reviewNote || '复核通过，可在平台后台人工上架'; saveDB(); toast('复核通过：可去平台后台人工上架，回来再点“标记已发布”', 'ok'); this.render(root, {}); return;
        }
        if (act === 'reject-listing') {
          l.status = 'rejected'; l.reviewNote = l.reviewNote || '复核退回：请按检查清单修改后重新提交'; saveDB(); toast('已退回修改', 'ok'); this.render(root, {}); return;
        }
        if (act === 'publish-listing') {
          confirmBox('标记为已发布？', '请确认你已经在 ' + platformName(l.platform) + ' 后台人工完成上架。本操作只记录状态，不会替你发布。', () => {
            l.status = 'published'; l.reviewNote = (l.reviewNote ? l.reviewNote + '；' : '') + '已人工上架并标记发布 ' + fmtT(Date.now()); saveDB(); toast('已标记为已发布', 'ok'); this.render(root, {});
          }, '我已人工上架', { kind: 'blue', btnClass: '' });
          return;
        }
        if (act === 'delete-listing') {
          confirmBox('删除这条 Listing？', '删除后不可恢复（仅删除 Listing 草稿，不影响商品与订单）。', () => {
            DB.listings = DB.listings.filter(x => x.id !== l.id); _prodUI.listingId = null; saveDB(); toast('已删除', 'ok'); this.render(root, {});
          }, '确认删除', { kind: 'red', btnClass: 'danger' });
          return;
        }
      }
      if (act === 'republish-hint') { toast('已发布的 Listing 修改后可直接保存；建议新建版本再走一遍复核', 'info'); return; }
    });
  }
});

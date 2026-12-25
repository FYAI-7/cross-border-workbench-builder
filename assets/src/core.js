'use strict';
/* ================== 基础常量（由 cross-border-workbench-builder 注入配置） ================== */
/* 生成器会在本脚本前注入 window.CB_CONFIG；直接打开底板时走默认值。 */
const CB_CONFIG = (typeof window !== 'undefined' && window.CB_CONFIG) ? window.CB_CONFIG : {};
const APP = {
  key: CB_CONFIG.storageKey || 'cb:state:v1',
  demoVer: 4,
  version: CB_CONFIG.version || '1.0.0',
  author: CB_CONFIG.author || '腾哥',
  title: CB_CONFIG.title || '跨境电商工作台',
  modules: Array.isArray(CB_CONFIG.modules) && CB_CONFIG.modules.length ? CB_CONFIG.modules : null,
  categoryLabel: CB_CONFIG.categoryLabel || '运动户外',
  extras: CB_CONFIG.extras || {}
};
const DAY = 86400000;
const CUR_SYMBOL = { CNY: '¥', USD: '$', GBP: '£', EUR: '€', JPY: 'JP¥' };
const ORDER_STATUSES = ['下单', '备货', '发货', '运输中', '签收'];
const TICKET_CATS = ['售前咨询', '物流问题', '售后问题', '退款问题'];
const TICKET_STATUSES = ['待分类', '待起草', '待复核', '已发送', '已归档'];
const RISK_FLAGS = ['赔付金额', '平台申诉', '承诺到货', '敏感客户'];
const LISTING_STATUS = { draft: '草稿', pending: '待复核', approved: '已通过', rejected: '已退回', published: '已发布' };
const LISTING_STATUS_KIND = { draft: 'gray', pending: 'amber', approved: 'blue', rejected: 'red', published: 'green' };
const CHECK_ITEMS = ['是否出现绝对化宣传', '参数与尺寸是否准确', '关键词是否堆砌过度', '语法与表达是否自然', '是否符合目标市场语言习惯'].concat((APP.extras.checkItems || []).map(String));
const COST_TYPES = ['广告费', '仓储费', '退款损耗', '退货补发', '活动折扣', '汇率波动', '税费', '其他'].concat((APP.extras.costTypes || []).map(String));
const TONES = ['blue', 'orange', 'teal', 'purple', 'green', 'pink', 'red'];
const RISK_KINDS = { '超时未发货': 'red', '缺货待补': 'red', '物流延迟': 'amber', '地址异常': 'orange', '已完成': 'green' };

/* ================== 小工具 ================== */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function uid(prefix) { return (prefix || 'id') + '_' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3); }
function pad2(n) { return n < 10 ? '0' + n : '' + n; }
function fmtT(ms) {
  const d = new Date(typeof ms === 'number' ? ms : parseT(ms));
  if (isNaN(d.getTime())) return '';
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
}
function fmtD(ms) {
  const d = new Date(typeof ms === 'number' ? ms : parseT(ms));
  if (isNaN(d.getTime())) return '';
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}
function parseT(s) {
  if (typeof s === 'number') return s;
  if (!s) return 0;
  const t = Date.parse(String(s).trim().replace(' ', 'T'));
  return isNaN(t) ? 0 : t;
}
function dayStart(ms) { const d = new Date(typeof ms === 'number' ? ms : parseT(ms)); d.setHours(0, 0, 0, 0); return d.getTime(); }
function dayKey(ms) { return fmtD(typeof ms === 'number' ? ms : parseT(ms)); }
function shortDate(key) { return String(key || '').slice(5); }
function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }
function num(v, d) { const n = Number(v); return isNaN(n) ? (d || 0) : n; }
function fmtCny(n) {
  const v = round2(n);
  return (v < 0 ? '-¥' : '¥') + Math.abs(v).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function fmtCnyInt(n) { const v = Math.round(Number(n) || 0); return (v < 0 ? '-¥' : '¥') + Math.abs(v).toLocaleString('zh-CN'); }
function fmtCur(n, cur) {
  const v = Number(n) || 0;
  const sym = CUR_SYMBOL[cur] || ((cur || '') + ' ');
  const dec = cur === 'JPY' ? 0 : 2;
  return (v < 0 ? '-' : '') + sym + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
}
function fmtInt(n) { return Math.round(Number(n) || 0).toLocaleString('zh-CN'); }
function fmtPct(n, dec) { return ((Number(n) || 0) * 100).toFixed(dec == null ? 1 : dec) + '%'; }
function normSku(s) { return String(s == null ? '' : s).trim().toUpperCase(); }
function cap(s) { s = String(s || ''); return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

/* ================== 图标 ================== */
const ICONS = {
  overview: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.8"/>',
  box: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20.5 20.5L16.5 16.5"/>',
  cart: '<circle cx="9.5" cy="20" r="1.3"/><circle cx="17.5" cy="20" r="1.3"/><path d="M3 4h2.2l2.3 11.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L21 8H6.2"/>',
  inventory: '<path d="M3 10l9-6 9 6v10H3z"/><path d="M7 20v-6h10v6"/><path d="M7 17h10"/>',
  headset: '<path d="M4 13v-1a8 8 0 0 1 16 0v1"/><rect x="2.6" y="13" width="4" height="6" rx="1.6"/><rect x="17.4" y="13" width="4" height="6" rx="1.6"/><path d="M19.4 19a3 3 0 0 1-3 3H13"/>',
  chart: '<path d="M3 20h18"/><path d="M6 20v-6"/><path d="M11 20V7"/><path d="M16 20v-9"/><path d="M20.5 4.5l-4 4-3-2-4.5 4.5"/>',
  data: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/><path d="M4 11.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
  x: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
  edit: '<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3z"/><path d="M13.5 6.5l4 4"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V5h6v2"/><path d="M6.5 7l1 12.5h9l1-12.5"/><path d="M10 11v5"/><path d="M14 11v5"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
  download: '<path d="M12 4v11"/><path d="M7.5 11L12 15.5 16.5 11"/><path d="M4 20h16"/>',
  upload: '<path d="M12 16V5"/><path d="M7.5 9.5L12 5l4.5 4.5"/><path d="M4 20h16"/>',
  alert: '<path d="M12 3.5l9.2 16H2.8z"/><path d="M12 10v4.2"/><path d="M12 17.2h.01"/>',
  check: '<path d="M4.5 12.5l5 5L19.5 7"/>',
  spark: '<path d="M11 3.5l1.9 5.3 5.3 1.9-5.3 1.9L11 17.9l-1.9-5.3-5.3-1.9 5.3-1.9z"/><path d="M18.5 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.3-4.2L4 8.5"/><path d="M4 4v4.5h4.5"/><path d="M4 13a8 8 0 0 0 14.3 4.2L20 15.5"/><path d="M20 20v-4.5h-4.5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  truck: '<path d="M2.5 6.5h11v9h-11z"/><path d="M13.5 9.5h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>',
  shield: '<path d="M12 3l7.5 3v5.5c0 4.6-3.1 7.9-7.5 9.5-4.4-1.6-7.5-4.9-7.5-9.5V6z"/><path d="M8.8 12l2.2 2.2 4.2-4.4"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.2h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6"/><path d="M9 16h6"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5"/><path d="M12 7.7h.01"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  bolt: '<path d="M13 2.5L4.5 13.5H11l-1 8L18.5 10H12z"/>',
  yen: '<path d="M6.5 4l5.5 7.5L17.5 4"/><path d="M12 11.5V20"/><path d="M7 13h10"/><path d="M7 16.5h10"/>',
  save: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4"/><path d="M8 20v-6h8v6"/>',
  send: '<path d="M21 3L10.5 13.5"/><path d="M21 3l-6.5 18-4-7.5L3 9.5z"/>'
};
function icon(name, size) {
  const s = size || 18;
  return '<svg class="ico" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
}

/* ================== 默认设置 ================== */
function defaultTemplates() {
  return [
    { id: 'tpl1', name: '物流催单回复', text: '已为您催促物流，预计很快更新。' },
    { id: 'tpl2', name: '破损补发回复', text: '抱歉给您带来不便，已为您安排补发。' },
    { id: 'tpl3', name: '退款说明回复', text: '已确认退款原因，退款将按流程处理。' },
    { id: 'tpl4', name: '售前推荐回复', text: '这款更符合您的需求，库存充足。' },
    { id: 'tpl5', name: '到货延迟说明', text: '您的包裹正在运输途中，我们会持续跟进物流并及时同步。' },
    { id: 'tpl6', name: '少件补发回复', text: '很抱歉出现少件情况，请提供包裹照片，我们核实后为您补发。' }
  ].concat((APP.extras.templates || []).map((t, i) => ({ id: 'tplx' + i, name: String(t.name || ('自定义模板' + (i + 1))), text: String(t.text || '') })));
}
function defaultSettings() {
  const cfg = CB_CONFIG.settings || {};
  const basePlatforms = [
    { id: 'amazon', name: 'Amazon', commission: 0.15 },
    { id: 'tiktok', name: 'TikTok Shop', commission: 0.08 },
    { id: 'temu', name: 'Temu', commission: 0.05 },
    { id: 'shopify', name: 'Shopify', commission: 0.025 },
    { id: 'direct', name: '独立站', commission: 0.03 }
  ];
  const baseSites = [
    { id: 'US', country: '美国', currency: 'USD', lang: 'en' },
    { id: 'UK', country: '英国', currency: 'GBP', lang: 'en' },
    { id: 'DE', country: '德国', currency: 'EUR', lang: 'de' },
    { id: 'FR', country: '法国', currency: 'EUR', lang: 'fr' },
    { id: 'JP', country: '日本', currency: 'JPY', lang: 'ja' }
  ];
  let platforms = basePlatforms;
  if (Array.isArray(cfg.platforms) && cfg.platforms.length) {
    platforms = cfg.platforms.map(p => {
      const b = basePlatforms.find(x => x.id === p.id) || {};
      return { id: p.id, name: p.name || b.name || p.id, commission: num(p.commission != null ? p.commission : b.commission) };
    });
  }
  let sites = baseSites;
  if (Array.isArray(cfg.sites) && cfg.sites.length) {
    sites = cfg.sites.map(s => {
      const b = baseSites.find(x => x.id === s.id) || {};
      return { id: s.id, country: s.country || b.country || s.id, currency: s.currency || b.currency || 'USD', lang: s.lang || b.lang || 'en' };
    });
  }
  return {
    rates: Object.assign({ CNY: 1, USD: 7.20, GBP: 9.12, EUR: 7.82, JPY: 0.0475 }, cfg.rates || {}),
    platforms: platforms,
    sites: sites,
    langs: Object.assign({ en: '英语', de: '德语', fr: '法语', ja: '日语' }, cfg.langs || {}),
    thresholds: Object.assign({ noUpdateDays: 5, surgePct: 50, coverageDays: 7 }, cfg.thresholds || {}),
    templates: defaultTemplates()
  };
}

/* ================== 本地存储 ================== */
let DB = null;
function saveDB(dirty) {
  if (!DB) return;
  if (dirty !== false && DB.meta && DB.meta.demo) DB.meta.dirty = true;
  if (DB.meta) DB.meta.updatedAt = fmtT(Date.now());
  try { localStorage.setItem(APP.key, JSON.stringify(DB)); }
  catch (e) { console.warn('保存失败', e); if (typeof toast === 'function') toast('保存失败：本地存储空间不足，请先导出备份', 'err'); }
}
function loadDB() {
  let raw = null;
  try { raw = localStorage.getItem(APP.key); } catch (e) { raw = null; }
  if (raw) { try { DB = JSON.parse(raw); } catch (e) { DB = null; } }
  if (!DB || !DB.meta || !DB.settings || !Array.isArray(DB.products)) {
    DB = buildDemoData(); saveDB(false); return;
  }
  const ds = defaultSettings();
  DB.settings = Object.assign({}, ds, DB.settings);
  DB.settings.rates = Object.assign({}, ds.rates, DB.settings.rates || {});
  DB.settings.thresholds = Object.assign({}, ds.thresholds, DB.settings.thresholds || {});
  DB.settings.langs = Object.assign({}, ds.langs, DB.settings.langs || {});
  if (!Array.isArray(DB.settings.platforms) || !DB.settings.platforms.length) DB.settings.platforms = ds.platforms;
  if (!Array.isArray(DB.settings.sites) || !DB.settings.sites.length) DB.settings.sites = ds.sites;
  if (!Array.isArray(DB.settings.templates) || !DB.settings.templates.length) DB.settings.templates = ds.templates;
  ['products', 'listings', 'competitors', 'surveys', 'orders', 'inventory', 'tickets', 'costEntries', 'reports'].forEach(k => { if (!Array.isArray(DB[k])) DB[k] = []; });
  if (DB.meta.demo && !DB.meta.dirty && (DB.meta.demoAsOf !== dayKey(Date.now()) || DB.meta.demoVer !== APP.demoVer)) {
    DB = buildDemoData(); saveDB(false);
  }
}

/* ================== 查询助手 ================== */
function getRate(cur) {
  const r = DB && DB.settings && DB.settings.rates ? DB.settings.rates[cur] : null;
  return (r == null || isNaN(Number(r))) ? 1 : Number(r);
}
function toCny(amount, cur) { return round2(num(amount) * getRate(cur)); }
function findProduct(sku) { const k = normSku(sku); return DB.products.find(p => normSku(p.sku) === k) || null; }
function findInventory(sku) { const k = normSku(sku); return DB.inventory.find(i => normSku(i.sku) === k) || null; }
function platformById(id) { return DB.settings.platforms.find(p => p.id === id) || { id: id, name: id, commission: 0 }; }
function platformName(id) { return platformById(id).name || id || '—'; }
function siteById(id) { return DB.settings.sites.find(s => s.id === id) || { id: id, country: id || '—', currency: 'USD', lang: 'en' }; }
function siteLabel(id) { const s = siteById(id); return (s.country || id) + '/' + (s.id || ''); }
function siteCurrency(id) { return siteById(id).currency || 'USD'; }
function siteLang(id) { return siteById(id).lang || 'en'; }
function langLabel(code) { return (DB.settings.langs && DB.settings.langs[code]) || code || '—'; }
function go(id, query) { location.hash = '#/' + id + (query ? '?' + query : ''); }
function pfBadge(platform) { return '<span class="pf pf-' + esc(platform) + '">' + esc(platformName(platform)) + '</span>'; }
function pill(text, kind) { return '<span class="pill ' + (kind || 'gray') + '">' + esc(text) + '</span>'; }
function orderStatusKind(st) { return ({ '下单': 'gray', '备货': 'amber', '发货': 'blue', '运输中': 'purple', '签收': 'green' })[st] || 'gray'; }
function ticketStatusKind(st) { return ({ '待分类': 'gray', '待起草': 'blue', '待复核': 'orange', '已发送': 'teal', '已归档': 'green' })[st] || 'gray'; }
function listingStatusPill(st) { return pill(LISTING_STATUS[st] || st, LISTING_STATUS_KIND[st] || 'gray'); }
function flagChip(flag) { return '<span class="flag-chip ' + (RISK_KINDS[flag] || 'gray') + '">' + esc(flag) + '</span>'; }
function riskChip(flag) { return '<span class="risk-flag">' + esc(flag) + '</span>'; }

function thumbHTML(p, cls) {
  if (!p) return '';
  if (p.image) return '<img class="thumb ' + (cls || '') + '" src="' + esc(p.image) + '" alt="">';
  const tone = TONES.indexOf(p.tone) >= 0 ? p.tone : 'blue';
  const mark = p.mark || (p.nameZh || '商').slice(0, 1);
  return '<div class="thumb tone-' + tone + ' ' + (cls || '') + '">' + esc(mark) + '</div>';
}
function prodCell(p) {
  if (!p) return '<span class="muted">未知商品</span>';
  return '<div class="prod-cell">' + thumbHTML(p, 'sm') + '<div><div class="cell-main">' + esc(p.nameZh) + '</div><div class="cell-sub">' + esc(p.sku) + ' · ' + esc(p.spec || '') + '</div></div></div>';
}

/* ================== UI：Toast / Modal / 复制 / 下载 ================== */
function toast(msg, type) {
  const root = $('#toast-root'); if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast ' + (type || 'info'); el.textContent = msg;
  root.appendChild(el);
  setTimeout(() => { el.style.transition = 'opacity .25s'; el.style.opacity = '0'; setTimeout(() => el.remove(), 280); }, 2600);
}
let modalStack = [];
function openModal(opts) {
  const root = $('#modal-root'); if (!root) return null;
  const mask = document.createElement('div');
  mask.className = 'modal-mask';
  mask.innerHTML = '<div class="modal ' + (opts.size || '') + '" role="dialog" aria-modal="true">' +
    '<div class="modal-head"><div><h3>' + esc(opts.title || '') + '</h3>' + (opts.sub ? '<div class="modal-sub">' + opts.sub + '</div>' : '') + '</div>' +
    '<button class="modal-close" data-modal-close type="button" aria-label="关闭">' + icon('x', 18) + '</button></div>' +
    '<div class="modal-body">' + (opts.body || '') + '</div></div>';
  root.appendChild(mask);
  const close = () => {
    if (mask.parentNode) mask.parentNode.removeChild(mask);
    modalStack = modalStack.filter(m => m.mask !== mask);
  };
  mask.addEventListener('mousedown', e => { if (e.target === mask && opts.maskClose !== false) close(); });
  mask.querySelector('[data-modal-close]').addEventListener('click', close);
  const handle = { mask: mask, el: mask.querySelector('.modal'), close: close };
  modalStack.push(handle);
  if (typeof opts.onMount === 'function') opts.onMount(handle.el, handle);
  return handle;
}
function closeTopModal() { const top = modalStack[modalStack.length - 1]; if (top) top.close(); }
function closeAllModals() { modalStack.slice().forEach(m => m.close()); }
function confirmBox(title, message, onYes, yesText, opts) {
  opts = opts || {};
  return openModal({
    title: title, size: 'sm',
    body: '<div class="notice ' + (opts.kind || 'orange') + '">' + icon('alert', 16) + '<div>' + esc(message) + '</div></div>' +
      '<div class="modal-foot"><button class="btn ghost" type="button" data-cc>取消</button><button class="btn ' + (opts.btnClass || 'orange') + '" type="button" data-cy>' + esc(yesText || '确认') + '</button></div>',
    onMount(el, h) {
      el.querySelector('[data-cc]').onclick = h.close;
      el.querySelector('[data-cy]').onclick = () => { h.close(); if (onYes) onYes(); };
    }
  });
}
function copyText(text) {
  const fallback = () => {
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.focus(); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove(); return ok;
    } catch (e) { return false; }
  };
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => fallback());
  }
  return Promise.resolve(fallback());
}
function download(filename, content, mime) {
  const blob = content instanceof Blob ? content : new Blob([content], { type: (mime || 'text/plain') + ';charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1600);
}
function toCSV(headers, rows) {
  const q = v => { const s = v == null ? '' : String(v); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  return '\ufeff' + [headers.map(q).join(','), ...rows.map(r => r.map(q).join(','))].join('\r\n');
}

/* ================== 图表（内联 SVG / HTML） ================== */
function simpleBars(items, opts) {
  opts = opts || {};
  const max = Math.max(1, ...items.map(i => num(i.value)));
  const cls = opts.tall ? 'h180' : (opts.small ? 'h110' : 'h140');
  return '<div class="bars ' + cls + '">' + items.map(it => {
    const h = Math.max(2, Math.round(num(it.value) / max * 100));
    const tip = it.tip || ((it.label || '') + '：' + fmtCny(it.value));
    return '<div class="bar-col" title="' + esc(tip) + '"><div class="bar-zone"><div class="bar ' + (it.cls || '') + '" style="height:' + h + '%"></div></div><span class="bar-label">' + esc(it.label || '') + '</span></div>';
  }).join('') + '</div>';
}
function groupBars(items, series) {
  let max = 1;
  items.forEach(it => series.forEach(s => { max = Math.max(max, Math.abs(num(it[s.key]))); }));
  return '<div class="bars h180">' + items.map(it =>
    '<div class="bar-col" title="' + esc(it.tip || it.label || '') + '"><div class="bar-zone">' +
    series.map(s => {
      const v = num(it[s.key]);
      const h = Math.max(2, Math.round(Math.abs(v) / max * 100));
      return '<div class="bar ' + (s.cls || '') + '" style="height:' + h + '%;max-width:9px"></div>';
    }).join('') + '</div><span class="bar-label">' + esc(it.label || '') + '</span></div>'
  ).join('') + '</div>';
}
function donutHTML(segments, centerTop, centerBottom) {
  const total = segments.reduce((s, x) => s + Math.max(0, num(x.value)), 0) || 1;
  let acc = 0;
  const stops = segments.filter(s => num(s.value) > 0).map(s => {
    const a = acc / total * 360; acc += Math.max(0, num(s.value)); const b = acc / total * 360;
    return s.color + ' ' + a.toFixed(2) + 'deg ' + b.toFixed(2) + 'deg';
  }).join(',');
  return '<div class="donut-wrap"><div class="donut" style="background:conic-gradient(' + (stops || '#e8efff 0deg 360deg') + ')">' +
    '<div class="donut-hole"><div>' + esc(centerTop || '') + '</div><small>' + esc(centerBottom || '') + '</small></div></div>' +
    '<div class="legend">' + segments.map(s =>
      '<div class="legend-row"><i style="background:' + s.color + '"></i><span>' + esc(s.label) + '</span><b>' + fmtCny(s.value) + '</b><em>' + (Math.max(0, num(s.value)) / total * 100).toFixed(1) + '%</em></div>'
    ).join('') + '</div></div>';
}
const RADAR_DIMS = [['demand', '需求热度'], ['competition', '竞争强度'], ['margin', '利润空间'], ['supply', '供应稳定'], ['afterSales', '售后风险']];
function radarSVG(scores) {
  scores = scores || {};
  const W = 330, H = 220, cx = 165, cy = 118, R = 68, n = 5;
  const ang = i => -Math.PI / 2 + i * 2 * Math.PI / n;
  const pt = (i, r) => [cx + r * Math.cos(ang(i)), cy + r * Math.sin(ang(i))];
  const ptsStr = arr => arr.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  let grid = '';
  [0.2, 0.4, 0.6, 0.8, 1].forEach(s => {
    grid += '<polygon class="grid-line' + (s === 1 ? ' grid-outer' : '') + '" points="' + ptsStr(RADAR_DIMS.map((d, i) => pt(i, R * s))) + '"/>';
  });
  let axes = '';
  RADAR_DIMS.forEach((d, i) => { const p = pt(i, R); axes += '<line class="axis" x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '"/>'; });
  const vals = RADAR_DIMS.map(d => clamp(num(scores[d[0]]), 0, 5));
  const area = RADAR_DIMS.map((d, i) => pt(i, R * vals[i] / 5));
  const dots = area.map(p => '<circle class="dot" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3"/>').join('');
  let labels = '';
  RADAR_DIMS.forEach((d, i) => {
    const p = pt(i, R + 21);
    const anchor = (i === 1 || i === 2) ? 'start' : ((i === 3 || i === 4) ? 'end' : 'middle');
    labels += '<text x="' + p[0].toFixed(1) + '" y="' + p[1].toFixed(1) + '" text-anchor="' + anchor + '" dominant-baseline="central">' + d[1] + ' ' + vals[i].toFixed(1) + '</text>';
  });
  return '<svg class="radar" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="五维雷达图">' + grid + axes +
    '<polygon class="area" points="' + ptsStr(area) + '"/>' + dots + labels + '</svg>';
}
function sparkSVG(values, opts) {
  opts = opts || {};
  const w = opts.w || 150, h = opts.h || 38, pad = 3;
  if (!values || !values.length) return '';
  const max = Math.max(1, ...values), min = Math.min(0, ...values), span = (max - min) || 1;
  const pts = values.map((v, i) => [pad + i * (w - pad * 2) / Math.max(1, values.length - 1), h - pad - (v - min) / span * (h - pad * 2)]);
  const line = pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  const color = opts.color || '#1a5cff';
  return '<svg class="spark" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" preserveAspectRatio="none">' +
    '<polygon points="' + pad + ',' + (h - pad) + ' ' + line + ' ' + (w - pad) + ',' + (h - pad) + '" fill="' + color + '" opacity=".10"/>' +
    '<polyline points="' + line + '" fill="none" stroke="' + color + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>';
}

/* 键盘 Esc 关闭弹窗（Node 测试环境下跳过） */
if (typeof document !== 'undefined') {
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeTopModal(); });
}

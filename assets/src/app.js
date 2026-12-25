'use strict';
/* ================== 模块注册与路由 ================== */
/* 模块文件在 app.js 之前执行并调用 registerModule，因此用 var + 惰性初始化避免暂时性死区 */
var MODULES = MODULES || [];
function registerModule(m) { if (!MODULES) MODULES = []; MODULES.push(m); }

function parseHash() {
  const raw = String(location.hash || '').replace(/^#\/?/, '');
  const parts = raw.split('?');
  const params = {};
  (parts[1] || '').split('&').forEach(kv => {
    if (!kv) return;
    const i = kv.indexOf('=');
    const k = i >= 0 ? kv.slice(0, i) : kv;
    const v = i >= 0 ? kv.slice(i + 1) : '';
    params[decodeURIComponent(k)] = decodeURIComponent(v);
  });
  return { id: parts[0] || 'overview', params: params };
}
const Router = { current: 'overview', params: {} };

function exportBackup() {
  const payload = { app: APP.title, author: APP.author, version: APP.version, exportedAt: fmtT(Date.now()), data: DB };
  download(APP.title + '_全量备份_' + dayKey(Date.now()) + '.json', JSON.stringify(payload, null, 2), 'application/json');
  toast('全量备份已导出到下载目录', 'ok');
}

function navBadgeCount(id) {
  try {
    const now = Date.now();
    if (id === 'orders') return getExceptionOrders(now).length;
    if (id === 'products') return DB.listings.filter(l => l.status === 'pending').length;
    if (id === 'inventory') return computeInventoryAll(now).filter(x => x.alerts.length).length;
    if (id === 'service') return DB.tickets.filter(t => t.status === '待分类' || t.status === '待起草' || t.status === '待复核').length;
  } catch (e) { return 0; }
  return 0;
}
function updateNavBadges() {
  $$('#nav [data-badge]').forEach(el => {
    const n = navBadgeCount(el.dataset.badge);
    el.textContent = n ? String(n) : '';
    el.style.display = n ? '' : 'none';
  });
}

function renderShell() {
  const app = $('#app');
  const mods = APP.modules ? MODULES.filter(m => APP.modules.indexOf(m.id) >= 0) : MODULES;
  app.innerHTML =
    '<div class="shell">' +
    '<aside class="sidebar">' +
    '<div class="brand"><div class="brand-logo">跨</div><div><div class="brand-name">' + esc(APP.title) + '</div><div class="brand-sub">WorkBuddy 智能工作台 · V' + APP.version + '</div></div></div>' +
    '<nav class="nav" id="nav"></nav>' +
    '<div class="side-foot"><b>本机离线运行</b><br>数据存在当前浏览器；AI 只出草稿，<b>改订单 / 退款 / 付款 / 上架发布 / 发送消息</b>一律人工把关。' +
    '<div class="side-sign">作者：' + esc(APP.author) + ' · 生成器 cross-border-workbench-builder V1.0.0</div></div>' +
    '</aside>' +
    '<div class="main">' +
    '<header class="topbar"><div><h1 id="page-title"></h1><p id="page-sub"></p></div>' +
    '<div class="top-actions"><span class="date-chip" id="top-date"></span><span class="date-chip demo-chip" id="demo-chip">演示数据</span>' +
    '<button class="btn ghost sm" id="top-backup" type="button">' + icon('download', 14) + ' 导出备份</button></div></header>' +
    '<main class="view" id="view"></main>' +
    '</div></div>';
  $('#nav').innerHTML = mods.map(m =>
    '<a class="nav-item" href="#/' + m.id + '" data-id="' + m.id + '">' + icon(m.icon || 'overview', 18) + '<span>' + esc(m.name) + '</span><span class="nav-badge" data-badge="' + m.id + '" style="display:none"></span></a>'
  ).join('');
  const d = new Date();
  const wd = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()];
  $('#top-date').textContent = d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日 · ' + wd;
  $('#top-backup').onclick = exportBackup;
  const chip = $('#demo-chip');
  if (DB.meta && DB.meta.demo) chip.style.display = ''; else chip.style.display = 'none';
}

function renderRoute() {
  const parsed = parseHash();
  const mods = APP.modules ? MODULES.filter(m => APP.modules.indexOf(m.id) >= 0) : MODULES;
  const mod = mods.find(m => m.id === parsed.id) || mods[0];
  Router.current = mod.id; Router.params = parsed.params;
  $$('#nav .nav-item').forEach(el => el.classList.toggle('active', el.dataset.id === mod.id));
  $('#page-title').textContent = mod.name;
  $('#page-sub').textContent = mod.sub || '';
  closeAllModals();
  const view = $('#view');
  try {
    mod.render(view, parsed.params);
  } catch (e) {
    console.error(e);
    view.innerHTML = '<div class="card"><div class="empty"><div class="big">!</div>页面渲染出错：' + esc(e.message) + '</div></div>';
  }
  try { updateNavBadges(); } catch (e) { console.warn(e); }
  window.scrollTo(0, 0);
}
function refreshRoute() { renderRoute(); }

function boot() {
  loadDB();
  renderShell();
  window.addEventListener('hashchange', renderRoute);
  renderRoute();
}
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
}

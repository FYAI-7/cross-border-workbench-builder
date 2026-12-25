'use strict';
/* ================== 多语言客服中心：问题分类 + 多语言回复草稿 + 模板 + 人工把关 ================== */
const _svcUI = { status: 'all', platform: '' };
const SVC_FLOW = ['收到消息', '分类问题', '拉取订单信息', '生成回复草稿', '人工检查语气与承诺', '发送并归档'];

function ticketDetailModal(ticketId) {
  const t = DB.tickets.find(x => x.id === ticketId); if (!t) return;
  const o = t.orderNo ? DB.orders.find(x => x.orderNo === t.orderNo) : null;
  const p = t.sku ? findProduct(t.sku) : null;
  const body =
    '<div class="row mb12">' + pfBadge(o ? o.platform : t.platform) + pill(t.status, ticketStatusKind(t.status)) + '<span class="pill gray">' + esc(langLabel(t.language)) + '</span>' +
    (t.riskFlags || []).map(r => riskChip(r)).join('') + '<span class="mini-note">工单 ' + esc(t.no) + ' · ' + esc(t.createdAt || '') + '</span></div>' +
    '<div class="cols-2">' +
    '<div><div class="card-title" style="font-size:13.5px">客户消息</div><div class="notice mt8" style="display:block"><div class="small muted">' + esc(t.customer) + '（' + esc(siteLabel(t.site || (o ? o.site : 'US'))) + '）</div><div class="mt4" style="font-size:14px">' + esc(t.message) + '</div></div>' +
    '<div class="card-title mt12" style="font-size:13.5px">回复草稿（' + esc(langLabel(t.language)) + '，人工确认后才发送）</div>' +
    '<textarea id="tk-draft" rows="8" class="mt8" placeholder="点下方“生成 AI 任务包”起草，或人工直接输入…">' + esc(t.draftReply || '') + '</textarea>' +
    '<div class="row mt8"><button type="button" class="btn orange sm" id="tk-ai">' + icon('spark', 14) + ' 生成 AI 任务包（多语言回复）</button><span class="mini-note">工作台没有“一键发送”，草稿只能在平台里人工发出</span></div></div>' +
    '<div><div class="card-title" style="font-size:13.5px">关联订单与库存（拉取信息）</div>' +
    (o ? '<dl class="kv mt8"><dt>订单号</dt><dd>' + esc(o.orderNo) + ' ' + pill(o.status, orderStatusKind(o.status)) + '</dd><dt>客户</dt><dd>' + esc(o.customer) + '</dd><dt>商品</dt><dd>' + esc(o.sku + ' ' + (p ? p.nameZh : '')) + ' ×' + esc(o.qty) + '</dd><dt>成交金额</dt><dd>' + fmtCur(o.amountLocal, o.currency) + ' ≈ ' + fmtCny(orderCny(o)) + '</dd><dt>物流</dt><dd>' + esc((o.carrier || '—') + ' ' + (o.trackingNo || '')) + '</dd><dt>最近更新</dt><dd>' + esc(o.lastTrackAt || '—') + '</dd><dt>截止发货</dt><dd>' + esc(o.deadline) + '</dd></dl>'
      : '<div class="notice mt8">未关联订单：售前咨询可直接参考商品资料与库存回答。</div>') +
    (p ? '<div class="notice mt8">' + icon('box', 15) + '<div>库存参考：' + esc(p.sku) + ' 可用 ' + (findInventory(p.sku) ? findInventory(p.sku).available : '—') + '，在途 ' + (findInventory(p.sku) ? findInventory(p.sku).inTransit : '—') + '，安全库存 ' + (findInventory(p.sku) ? findInventory(p.sku).safetyStock : '—') + '</div></div>' : '') +
    '<div class="editor-box mt12"><div class="card-title" style="font-size:13.5px">人工处理</div>' +
    '<div class="row mt8"><label class="field flex1"><span>问题分类（高频 4 类）</span><select id="tk-cat"><option value="">未分类</option>' + TICKET_CATS.map(c => '<option value="' + c + '" ' + (t.category === c ? 'selected' : '') + '>' + c + '</option>').join('') + '</select></label>' +
    '<label class="field flex1"><span>备注 / 人工提醒</span><input type="text" id="tk-note" value="' + esc(t.note || '') + '" placeholder="如：退款金额需主管确认"></label></div>' +
    '<div class="card-title mt12" style="font-size:12.5px">风险标记（勾选后必须人工处理）</div><div class="row mt8">' + RISK_FLAGS.map(f => '<label class="check-line"><input type="checkbox" data-risk="' + f + '" ' + ((t.riskFlags || []).indexOf(f) >= 0 ? 'checked' : '') + '> ' + f + '</label>').join('') + '</div>' +
    '</div></div></div>' +
    '<div class="divider"></div>' +
    '<div class="steps">' + SVC_FLOW.map((s, i) => { const cur = t.status === '已归档' ? 5 : t.status === '已发送' ? 4 : t.status === '待复核' ? 3 : t.status === '待起草' ? 2 : 1; return '<span class="step-item ' + (i < cur ? 'done' : (i === cur ? 'active' : '')) + '"><b>' + (i < cur ? '✓' : (i + 1)) + '</b>' + esc(s) + '</span>' + (i < SVC_FLOW.length - 1 ? '<span class="step-arrow">→</span>' : ''); }).join('') + '</div>' +
    '<div class="notice red mt12">' + icon('shield', 16) + '<div><b>人工把关原则：</b>涉及赔付金额必须人工确认；涉及平台申诉必须人工复核；避免过度承诺到货时间；敏感客户优先人工接管。真正影响店铺口碑的回复，最后仍要人工把关。</div></div>' +
    '<div class="modal-foot"><button type="button" class="btn danger sm" id="tk-del" style="margin-right:auto">' + icon('trash', 13) + ' 删除工单</button>' +
    '<button type="button" class="btn ghost" data-mc>关闭</button>' +
    '<button type="button" class="btn soft" id="tk-save">' + icon('save', 14) + ' 保存</button>' +
    (t.status === '待分类' || t.status === '待起草' || t.status === '已退回' ? '<button type="button" class="btn" id="tk-submit">' + icon('send', 14) + ' 提交复核</button>' : '') +
    (t.status === '待复核' ? '<button type="button" class="btn ghost" id="tk-back">退回重写</button><button type="button" class="btn orange" id="tk-sent">' + icon('send', 14) + ' 标记已发送（人工确认）</button>' : '') +
    (t.status === '已发送' ? '<button type="button" class="btn" id="tk-archive">' + icon('check', 14) + ' 归档</button>' : '') +
    '</div>';

  function collect(el) {
    t.category = el.querySelector('#tk-cat').value;
    t.draftReply = el.querySelector('#tk-draft').value;
    t.note = el.querySelector('#tk-note').value.trim();
    t.riskFlags = Array.from(el.querySelectorAll('[data-risk]:checked')).map(n => n.dataset.risk);
    t.updatedAt = fmtT(Date.now());
  }
  const h = openModal({
    title: '客服工单 · ' + t.no + ' · ' + t.customer, sub: '高频问题 4 分类：售前咨询 / 物流问题 / 售后问题 / 退款问题 · 多语言草稿由 AI 起草、人工确认', body: body, size: 'xl',
    onMount(el, hd) {
      el.querySelector('[data-mc]').onclick = hd.close;
      el.querySelector('#tk-save').onclick = () => { collect(el); saveDB(); toast('工单已保存', 'ok'); hd.close(); setTimeout(() => ticketDetailModal(t.id), 30); };
      const sub = el.querySelector('#tk-submit'); if (sub) sub.onclick = () => {
        collect(el);
        if (!t.category) { toast('请先选择问题分类（4 类之一）', 'err'); return; }
        if (!t.draftReply.trim()) { toast('回复草稿为空：请先生成或填写草稿，再提交复核', 'err'); return; }
        t.status = '待复核'; saveDB(); toast('已提交人工复核', 'ok'); hd.close(); setTimeout(() => ticketDetailModal(t.id), 30);
      };
      const back = el.querySelector('#tk-back'); if (back) back.onclick = () => { collect(el); t.status = '待起草'; saveDB(); toast('已退回重写', 'ok'); hd.close(); setTimeout(() => ticketDetailModal(t.id), 30); };
      const sent = el.querySelector('#tk-sent'); if (sent) sent.onclick = () => {
        collect(el);
        if (!t.draftReply.trim()) { toast('回复草稿为空，不能标记已发送', 'err'); return; }
        confirmBox('确认已在平台人工发送？', '请确认你已经在 ' + platformName(t.platform) + ' 后台把这条回复发给了 ' + t.customer + '。工作台不会替你发送任何消息，这里只是记录状态。' + ((t.riskFlags || []).length ? ' 注意：本工单带风险标记（' + t.riskFlags.join('、') + '），请确保已按人工把关原则处理。' : ''), () => {
          t.status = '已发送'; t.updatedAt = fmtT(Date.now()); saveDB(); toast('已记录为已发送', 'ok'); hd.close(); refreshRoute();
        }, '我已人工发送', { kind: 'blue', btnClass: '' });
      };
      const arch = el.querySelector('#tk-archive'); if (arch) arch.onclick = () => { collect(el); t.status = '已归档'; saveDB(); toast('工单已归档', 'ok'); hd.close(); refreshRoute(); };
      el.querySelector('#tk-del').onclick = () => {
        confirmBox('删除工单 ' + t.no + '？', '删除后不可恢复（不会影响关联订单）。', () => {
          DB.tickets = DB.tickets.filter(x => x.id !== t.id); saveDB(); toast('工单已删除', 'ok'); hd.close(); refreshRoute();
        }, '确认删除', { kind: 'red', btnClass: 'danger' });
      };
      el.querySelector('#tk-ai').onclick = () => {
        collect(el);
        openPromptModal({
          title: 'AI 任务包 · 多语言客服回复（' + t.no + '）', prompt: promptTicket(t),
          previewNote: '回填会把分类、目标语言回复草稿、风险标记写入本工单，并把状态置为「待复核」；仍由你人工检查语气与承诺后再在平台发送。',
          applyLabel: '解析并填入草稿', successMsg: '已填入 AI 草稿，请人工复核',
          onApply(obj) {
            if (!obj || typeof obj !== 'object') throw new Error('返回内容不是 JSON 对象');
            const reply = String(obj.reply || '').trim();
            if (!reply) throw new Error('返回的 JSON 缺少 reply 字段');
            if (TICKET_CATS.indexOf(obj.category) >= 0) t.category = obj.category;
            t.draftReply = reply;
            t.riskFlags = (Array.isArray(obj.riskFlags) ? obj.riskFlags : []).filter(f => RISK_FLAGS.indexOf(f) >= 0);
            const reason = String(obj.reason || '').trim();
            t.note = reason ? ('AI 提醒：' + reason + (obj.needHuman ? '（需人工处理）' : '')) : (obj.needHuman ? 'AI 提醒：需人工处理' : '');
            t.source = 'ai'; t.status = '待复核'; t.updatedAt = fmtT(Date.now());
            saveDB();
            setTimeout(() => { closeAllModals(); ticketDetailModal(t.id); }, 40);
          }
        });
      };
    }
  });
  return h;
}

function newTicketModal() {
  const recent = DB.orders.slice(0, 80);
  const body = '<div class="form-grid">' +
    '<label class="field"><span>平台<em>*</em></span><select id="nt-platform">' + DB.settings.platforms.map(p => '<option value="' + esc(p.id) + '">' + esc(p.name) + '</option>').join('') + '</select></label>' +
    '<label class="field"><span>站点（决定语言）</span><select id="nt-site">' + DB.settings.sites.map(s => '<option value="' + esc(s.id) + '">' + esc(s.country + '/' + s.id + '（' + (AI_LANG_NAME[s.lang] || s.lang) + '）') + '</option>').join('') + '</select></label>' +
    '<label class="field"><span>客户名<em>*</em></span><input type="text" id="nt-customer" placeholder="如：Emily Johnson"></label>' +
    '<label class="field"><span>关联订单（可选）</span><select id="nt-order"><option value="">不关联（售前咨询）</option>' + recent.map(o => '<option value="' + esc(o.orderNo) + '">' + esc(o.orderNo + ' · ' + o.sku + ' · ' + o.customer) + '</option>').join('') + '</select></label>' +
    '<label class="field span2"><span>客户消息原文<em>*</em></span><textarea id="nt-msg" rows="4" placeholder="把客户的邮件 / 站内信 / 聊天原文粘贴进来"></textarea></label>' +
    '</div><div class="notice mt12">' + icon('info', 15) + '<div>创建后状态为「待分类」。点进工单可用 AI 任务包生成分类与多语言回复草稿；发送仍然由人在平台完成。</div></div>' +
    '<div class="modal-foot"><button type="button" class="btn ghost" data-mc>取消</button><button type="button" class="btn" data-ms>' + icon('plus', 14) + ' 创建工单</button></div>';
  openModal({
    title: '新增客服工单', body: body, size: 'lg',
    onMount(el, h) {
      el.querySelector('[data-mc]').onclick = h.close;
      el.querySelector('[data-ms]').onclick = () => {
        const v = id => el.querySelector('#' + id).value.trim();
        if (!v('nt-customer') || !v('nt-msg')) { toast('请填写客户名和客户消息原文', 'err'); return; }
        const o = v('nt-order') ? DB.orders.find(x => x.orderNo === v('nt-order')) : null;
        const site = o ? o.site : v('nt-site');
        const s = siteById(site);
        let seq = 2001;
        DB.tickets.forEach(t => { const m = String(t.no || '').match(/^TK-(\d+)$/); if (m) seq = Math.max(seq, Number(m[1]) + 1); });
        const t = {
          id: uid('tk'), no: 'TK-' + seq, customer: v('nt-customer'), language: s.lang || 'en', platform: o ? o.platform : v('nt-platform'),
          orderNo: o ? o.orderNo : '', sku: o ? o.sku : '', site: site, message: v('nt-msg'), category: '', draftReply: '',
          riskFlags: [], note: '人工新建工单', status: '待分类', source: 'manual', createdAt: fmtT(Date.now()), updatedAt: fmtT(Date.now())
        };
        DB.tickets.unshift(t); saveDB(); h.close(); toast('工单已创建：' + t.no, 'ok'); refreshRoute();
      };
    }
  });
}

function templateFormModal(tpl) {
  const t = tpl || { name: '', text: '' };
  const body = '<div class="form-grid"><label class="field span2"><span>模板名称<em>*</em></span><input type="text" id="tf-name" value="' + esc(t.name) + '" placeholder="如：物流催单回复"></label>' +
    '<label class="field span2"><span>模板内容<em>*</em></span><textarea id="tf-text" rows="3">' + esc(t.text) + '</textarea></label></div>' +
    '<div class="mini-note mt8">模板是中文语气参考，实际发给海外客户时用 AI 任务包翻译成客户语言。</div>' +
    '<div class="modal-foot"><button type="button" class="btn ghost" data-mc>取消</button><button type="button" class="btn" data-ms>' + icon('save', 14) + ' 保存模板</button></div>';
  openModal({
    title: tpl ? '编辑回复模板' : '新增回复模板', size: 'sm', body: body,
    onMount(el, h) {
      el.querySelector('[data-mc]').onclick = h.close;
      el.querySelector('[data-ms]').onclick = () => {
        const name = el.querySelector('#tf-name').value.trim(), text = el.querySelector('#tf-text').value.trim();
        if (!name || !text) { toast('请填写模板名称和内容', 'err'); return; }
        if (tpl) { tpl.name = name; tpl.text = text; }
        else DB.settings.templates.push({ id: uid('tpl'), name: name, text: text });
        saveDB(); h.close(); toast('模板已保存', 'ok'); refreshRoute();
      };
    }
  });
}

registerModule({
  id: 'service', name: '多语言客服中心', sub: '客服提效不等于机械回复：AI 先整理问题、起草回复，再由人工决定怎么发', icon: 'headset',
  render(root, params) {
    const rerender = () => this.render(root, {});
    if (params && params.status) _svcUI.status = (params.status === 'all' || TICKET_STATUSES.indexOf(params.status) >= 0) ? params.status : 'all';
    const now = Date.now();
    const cnt = s => DB.tickets.filter(t => t.status === s).length;
    const openTickets = DB.tickets.filter(t => t.status !== '已发送' && t.status !== '已归档');
    const riskyOpen = openTickets.filter(t => (t.riskFlags || []).length);
    const list = DB.tickets.filter(t => {
      if (_svcUI.status !== 'all' && t.status !== _svcUI.status) return false;
      if (_svcUI.platform && t.platform !== _svcUI.platform) return false;
      return true;
    }).slice().sort((a, b) => parseT(b.createdAt) - parseT(a.createdAt));
    const statuses = ['all'].concat(TICKET_STATUSES);

    const html =
      '<div class="kpi-grid">' +
      kpi('headset', '', '待处理（待分类 + 待起草）', String(cnt('待分类') + cnt('待起草')), '待分类 ' + cnt('待分类') + ' · 待起草 ' + cnt('待起草'), 'blue') +
      kpi('clock', 'orange', '待人工复核', String(cnt('待复核')), 'AI 草稿已出，等人工检查语气与承诺', 'orange') +
      kpi('alert', 'red', '未发送的风险工单', String(riskyOpen.length), '赔付金额 / 平台申诉 / 承诺到货 / 敏感客户', 'red') +
      kpi('check', 'green', '已发送 / 已归档', cnt('已发送') + ' / ' + cnt('已归档'), '均已由人工在平台完成发送', 'green') +
      '</div>' +

      '<div class="card section-gap"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('headset', 15) + '</span>客服工单 · ' + DB.tickets.length + ' 条</div><div class="card-desc">高频问题 4 分类：售前咨询（尺寸/颜色/功能/发货地）· 物流问题（多久发货/包裹在哪）· 售后问题（破损/少件/不会用）· 退款问题（原因/补偿/退回）</div></div>' +
      '<div class="toolbar"><select id="svc-pf" class="w140"><option value="">全部平台</option>' + DB.settings.platforms.map(p => '<option value="' + esc(p.id) + '" ' + (_svcUI.platform === p.id ? 'selected' : '') + '>' + esc(p.name) + '</option>').join('') + '</select>' +
      '<button type="button" class="btn sm" data-act="new-ticket">' + icon('plus', 14) + ' 新增工单</button></div></div>' +
      '<div class="tabs mb12">' + statuses.map(s => '<button type="button" class="tab ' + (_svcUI.status === s ? 'active' : '') + '" data-act="status" data-id="' + s + '">' + (s === 'all' ? '全部' : s) + ' <span class="cnt">' + (s === 'all' ? DB.tickets.length : cnt(s)) + '</span></button>').join('') + '</div>' +
      '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>工单号 / 时间</th><th>平台</th><th>客户 / 语言</th><th>关联订单</th><th>分类</th><th>客户消息</th><th>风险标记</th><th>状态</th><th>操作</th></tr></thead><tbody>' +
      (list.length ? list.map(t => {
        const o = t.orderNo ? DB.orders.find(x => x.orderNo === t.orderNo) : null;
        return '<tr class="clickable" data-act="open" data-id="' + esc(t.id) + '"><td><div class="cell-main">' + esc(t.no) + '</div><div class="cell-sub">' + esc((t.createdAt || '').slice(5, 16)) + '</div></td>' +
          '<td>' + pfBadge(o ? o.platform : t.platform) + '</td>' +
          '<td><div>' + esc(t.customer) + '</div><div class="cell-sub">' + esc(langLabel(t.language)) + ' · ' + esc(siteLabel(t.site || (o ? o.site : 'US'))) + '</div></td>' +
          '<td><div class="small">' + esc(t.orderNo || '未关联') + '</div><div class="cell-sub">' + esc(t.sku || (o ? o.sku : '—')) + '</div></td>' +
          '<td>' + (t.category ? pill(t.category, ({ '售前咨询': 'blue', '物流问题': 'teal', '售后问题': 'orange', '退款问题': 'red' })[t.category] || 'gray') : '<span class="muted small">未分类</span>') + '</td>' +
          '<td style="max-width:230px"><div class="small" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">' + esc(t.message) + '</div></td>' +
          '<td>' + ((t.riskFlags || []).length ? t.riskFlags.map(r => riskChip(r)).join(' ') : '<span class="muted small">—</span>') + '</td>' +
          '<td>' + pill(t.status, ticketStatusKind(t.status)) + '</td>' +
          '<td class="nowrap"><button type="button" class="btn soft xs" data-act="open" data-id="' + esc(t.id) + '">处理</button></td></tr>';
      }).join('') : '<tr><td colspan="9"><div class="empty">当前筛选下没有工单</div></td></tr>') +
      '</tbody></table></div></div>' +

      '<div class="cols-main section-gap">' +
      '<div class="card"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('file', 15) + '</span>常用回复模板 · ' + DB.settings.templates.length + ' 条</div><div class="card-desc">点复制参考语气；给海外客户发送时用 AI 任务包转成客户语言</div></div><button type="button" class="btn ghost sm" data-act="new-tpl">' + icon('plus', 13) + ' 新增模板</button></div>' +
      '<div class="cols-2">' + DB.settings.templates.map(t =>
        '<div class="tpl-card"><div class="tpl-name"><span>' + esc(t.name) + '</span><span class="row" style="gap:4px"><button type="button" class="btn soft xs" data-act="copy-tpl" data-id="' + esc(t.id) + '">复制</button><button type="button" class="btn ghost xs" data-act="edit-tpl" data-id="' + esc(t.id) + '">编辑</button><button type="button" class="btn danger xs" data-act="del-tpl" data-id="' + esc(t.id) + '">删除</button></span></div><div class="tpl-text">' + esc(t.text) + '</div></div>'
      ).join('') + '</div></div>' +

      '<div class="card"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('refresh', 15) + '</span>回复流程（6 步）</div><div class="card-desc">AI 可先做什么：自动识别问题类型 / 生成英文等多语言回复草稿 / 整理订单与物流关键信息 / 输出客服处理记录</div></div></div>' +
      '<div class="steps">' + SVC_FLOW.map((s, i) => '<span class="step-item ' + (i < 4 ? 'done' : 'active') + '"><b>' + (i + 1) + '</b>' + esc(s) + '</span>' + (i < SVC_FLOW.length - 1 ? '<span class="step-arrow">→</span>' : '')).join('') + '</div>' +
      '<div class="notice red mt12">' + icon('shield', 16) + '<div><b>人工把关原则</b><br>· 涉及赔付金额必须人工确认<br>· 涉及平台申诉必须人工复核<br>· 避免过度承诺到货时间<br>· 敏感客户优先人工接管</div></div>' +
      '<div class="mini-note mt8">工作台不提供“一键发送”：人工检查语气与承诺，在平台后台发出后，回来点“标记已发送（人工确认）”留痕。</div></div>' +
      '</div>';

    root.innerHTML = '<div class="mod">' + html + '</div>';
    const el = root.firstElementChild;
    const pfSel = el.querySelector('#svc-pf'); if (pfSel) pfSel.addEventListener('change', () => { _svcUI.platform = pfSel.value; rerender(); });
    el.addEventListener('click', e => {
      const t = e.target.closest('[data-act]'); if (!t) return;
      const act = t.dataset.act, id = t.dataset.id;
      if (act === 'status') { _svcUI.status = id; rerender(); return; }
      if (act === 'open') { e.stopPropagation(); ticketDetailModal(id); return; }
      if (act === 'new-ticket') { newTicketModal(); return; }
      if (act === 'new-tpl') { templateFormModal(null); return; }
      if (act === 'edit-tpl') { const tpl = DB.settings.templates.find(x => x.id === id); if (tpl) templateFormModal(tpl); return; }
      if (act === 'copy-tpl') { const tpl = DB.settings.templates.find(x => x.id === id); if (tpl) copyText(tpl.text).then(ok => toast(ok ? '模板已复制' : '复制失败', ok ? 'ok' : 'err')); return; }
      if (act === 'del-tpl') { const tpl = DB.settings.templates.find(x => x.id === id); if (!tpl) return; confirmBox('删除模板「' + tpl.name + '」？', '只删除这条回复模板，不影响已发送的工单。', () => { DB.settings.templates = DB.settings.templates.filter(x => x.id !== id); saveDB(); toast('模板已删除', 'ok'); rerender(); }, '确认删除', { kind: 'red', btnClass: 'danger' }); return; }
    });
  }
});

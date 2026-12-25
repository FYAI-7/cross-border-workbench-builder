'use strict';
/* ================== 市场调研中心：竞品库 + 五维评估 + 机会点 ================== */
const _mktUI = { surveyId: null };
const MARKET_STEPS = ['确定品类与关键词', '收集竞品标题、价格、评分、评论数', '记录主图风格与卖点表达', '整理高频关键词与差评点', '输出对比表和机会点清单'];

function competitorFormModal(surveyId, comp) {
  const c = comp || { name: '', priceCny: '', rating: 4.5, reviews: 0, sellingPoints: '', keywords: [], shipping: '', badReviews: [], imageStyle: '', url: '' };
  const body = '<div class="form-grid">' +
    '<label class="field span2"><span>产品名称<em>*</em></span><input type="text" id="cf-name" value="' + esc(c.name) + '" placeholder="如：FrostPeak 32oz 真空保温杯"></label>' +
    '<label class="field"><span>售价（折合 CNY）<em>*</em></span><input type="number" id="cf-price" min="0" step="0.01" value="' + esc(c.priceCny) + '"></label>' +
    '<label class="field"><span>评分（0–5）</span><input type="number" id="cf-rating" min="0" max="5" step="0.1" value="' + esc(c.rating) + '"></label>' +
    '<label class="field"><span>评论数</span><input type="number" id="cf-reviews" min="0" value="' + esc(c.reviews) + '"></label>' +
    '<label class="field"><span>发货方式</span><input type="text" id="cf-ship" value="' + esc(c.shipping) + '" placeholder="如：FBA 美仓发货 / 国内直发 7–12 天"></label>' +
    '<label class="field"><span>核心卖点（用 / 或顿号分隔）</span><input type="text" id="cf-sp" value="' + esc(c.sellingPoints) + '"></label>' +
    '<label class="field"><span>关键词标签（逗号或顿号分隔）</span><input type="text" id="cf-kw" value="' + esc((c.keywords || []).join('、')) + '"></label>' +
    '<label class="field"><span>差评高频问题（每行一条）</span><textarea id="cf-bad" rows="3">' + esc((c.badReviews || []).join('\n')) + '</textarea></label>' +
    '<label class="field"><span>主图风格</span><input type="text" id="cf-img" value="' + esc(c.imageStyle) + '" placeholder="如：深蓝纯底 + 冰块场景"></label>' +
    '<label class="field span2"><span>来源链接（可选，仅记录，不联网抓取）</span><input type="text" id="cf-url" value="' + esc(c.url || '') + '"></label>' +
    '</div><div class="modal-foot"><button type="button" class="btn ghost" data-mc>取消</button><button type="button" class="btn" data-ms>' + icon('save', 15) + ' 保存竞品</button></div>';
  openModal({
    title: comp ? '编辑竞品 · ' + comp.name : '新增竞品', sub: '采集字段对齐图 3：产品名称 / 售价 / 评分 / 评论数 / 核心卖点 / 关键词 / 发货方式 / 差评高频问题', body: body, size: 'lg',
    onMount(el, h) {
      el.querySelector('[data-mc]').onclick = h.close;
      el.querySelector('[data-ms]').onclick = () => {
        const v = id => { const n = el.querySelector('#' + id); return n ? n.value.trim() : ''; };
        if (!v('cf-name')) { toast('请填写产品名称', 'err'); return; }
        if (!(num(v('cf-price')) > 0)) { toast('请填写有效售价', 'err'); return; }
        const obj = {
          name: v('cf-name'), priceCny: round2(num(v('cf-price'))), rating: clamp(num(v('cf-rating')), 0, 5), reviews: Math.max(0, Math.round(num(v('cf-reviews')))),
          sellingPoints: v('cf-sp'), keywords: splitList(v('cf-kw')), shipping: v('cf-ship'), badReviews: v('cf-bad').split(/\n+/).map(s => s.trim()).filter(Boolean),
          imageStyle: v('cf-img'), url: v('cf-url')
        };
        if (comp) Object.assign(comp, obj);
        else DB.competitors.push(Object.assign({ id: uid('cmp'), surveyId: surveyId, createdAt: fmtT(Date.now()) }, obj));
        saveDB(); h.close(); toast(comp ? '竞品已更新' : '竞品已加入对比表', 'ok'); refreshRoute();
      };
    }
  });
}

registerModule({
  id: 'market', name: '市场调研中心', sub: '选品别只靠感觉，先看竞品数据：价格、评价、关键词和差评点整理成可决策的对比表', icon: 'search',
  render(root, params) {
    const rerender = () => this.render(root, {});
    if (params && params.survey) _mktUI.surveyId = params.survey;
    if (!_mktUI.surveyId || !DB.surveys.some(s => s.id === _mktUI.surveyId)) _mktUI.surveyId = DB.surveys[0] ? DB.surveys[0].id : null;
    const survey = DB.surveys.find(s => s.id === _mktUI.surveyId) || null;

    let html = '<div class="row between mb16"><div class="tabs">' +
      DB.surveys.map(s => '<button type="button" class="tab ' + (survey && s.id === survey.id ? 'active' : '') + '" data-act="switch-survey" data-id="' + esc(s.id) + '">' + icon('search', 14) + ' ' + esc(s.category) + '</button>').join('') +
      '<button type="button" class="tab" data-act="new-survey">' + icon('plus', 14) + ' 新建调研</button></div>' +
      '<div class="mini-note">好选品不是 AI 替你拍板，而是先把数据整理清楚，让判断更稳</div></div>';

    if (!survey) {
      root.innerHTML = '<div class="mod">' + html + '<div class="card"><div class="empty"><div class="big">' + icon('search', 34) + '</div>还没有调研项目，点上方“新建调研”开始。</div></div></div>';
      bindMarketEvents(root, this, null);
      return;
    }

    const comps = DB.competitors.filter(c => c.surveyId === survey.id).slice().sort((a, b) => b.reviews - a.reviews);
    const sc = survey.scores || {};
    const best = comps.length ? comps.slice().sort((a, b) => (b.rating * Math.log10(b.reviews + 10)) - (a.rating * Math.log10(a.reviews + 10)))[0] : null;

    html += '<div class="cols-main">' +
      '<div>' +
      '<div class="card"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('target', 15) + '</span>竞品调研流程 · ' + esc(survey.category) + '</div><div class="card-desc">核心关键词：' + esc(survey.keyword) + ' · 已采集 ' + comps.length + ' 个竞品' + (best ? ' · 综合卖点最强参考：' + esc(best.name) : '') + '</div></div>' +
      '<button type="button" class="btn ghost sm" data-act="del-survey" data-id="' + esc(survey.id) + '">' + icon('trash', 13) + ' 删除调研</button></div>' +
      '<div class="flow-head">' + MARKET_STEPS.map((s, i) => '<span class="fh ' + (i === 0 || i === 4 || comps.length > 0 ? 'on' : '') + '">' + (i + 1) + '. ' + esc(s) + '</span>' + (i < 4 ? '<span class="fa">→</span>' : '')).join('') + '</div>' +
      '<div class="toolbar mb12"><button type="button" class="btn sm" data-act="new-comp">' + icon('plus', 14) + ' 新增竞品</button>' +
      '<button type="button" class="btn orange sm" data-act="ai-analyze">' + icon('spark', 14) + ' AI 竞品分析任务包</button>' +
      '<button type="button" class="btn ghost sm" data-act="export-comps">' + icon('download', 13) + ' 导出对比表 CSV</button>' +
      '<span class="mini-note">建议采集：售价 / 活动价 · 评分 / 评论数 · 核心卖点 · 关键词标签 · 发货方式 · 差评高频问题</span></div>' +
      '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>产品名称</th><th class="num">售价</th><th class="num">评分</th><th class="num">评论数</th><th>核心卖点</th><th>关键词标签</th><th>发货方式</th><th>差评高频问题</th><th>主图风格</th><th>操作</th></tr></thead><tbody>' +
      (comps.length ? comps.map(c =>
        '<tr><td><div class="cell-main">' + esc(c.name) + '</div>' + (c.url ? '<div class="cell-sub">' + esc(c.url) + '</div>' : '') + '</td>' +
        '<td class="num">' + fmtCny(c.priceCny) + '</td><td class="num">★ ' + num(c.rating).toFixed(1) + '</td><td class="num">' + fmtInt(c.reviews) + '</td>' +
        '<td style="min-width:160px">' + esc(c.sellingPoints) + '</td>' +
        '<td style="min-width:140px"><div class="kw-chips">' + (c.keywords || []).map(k => '<span class="kw-chip">' + esc(k) + '</span>').join('') + '</div></td>' +
        '<td class="small">' + esc(c.shipping) + '</td>' +
        '<td style="min-width:170px"><div class="small">' + ((c.badReviews || []).map(b => '<div>· ' + esc(b) + '</div>').join('') || '—') + '</div></td>' +
        '<td class="small">' + esc(c.imageStyle || '—') + '</td>' +
        '<td class="nowrap"><button type="button" class="btn soft xs" data-act="edit-comp" data-id="' + esc(c.id) + '">编辑</button> <button type="button" class="btn danger xs" data-act="del-comp" data-id="' + esc(c.id) + '">删除</button></td></tr>'
      ).join('') : '<tr><td colspan="10"><div class="empty">还没有竞品。点“新增竞品”，把同类热销产品的价格、评分、评论数和差评点录进来。</div></td></tr>') +
      '</tbody></table></div></div>' +

      '<div class="card section-gap"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('spark', 15) + '</span>适合先试的小任务（AI 任务包）</div><div class="card-desc">点一下直接生成对应提示词，复制到 WorkBuddy 对话生成后把 JSON 粘回来即可记入调研</div></div></div>' +
      '<div class="row">' + Object.keys(AI_TASK_TYPES).map(k => '<button type="button" class="btn soft sm" data-act="ai-task" data-id="' + k + '">' + icon('spark', 13) + ' ' + esc(AI_TASK_TYPES[k].label) + '</button>').join('') + '</div>' +
      ((survey.insights || []).length ? '<div class="divider"></div><div class="card-title" style="font-size:13px">调研记录 · ' + survey.insights.length + ' 条</div>' +
        survey.insights.map((ins, idx) => '<div class="notice mt8" style="align-items:flex-start"><div class="flex1"><div class="row"><span class="pill purple">' + esc(ins.task) + '</span><span class="mini-note">' + esc(ins.at || '') + '</span></div>' +
          (ins.summary ? '<div class="mt4 b small">' + esc(ins.summary) + '</div>' : '') +
          (ins.items && ins.items.length ? '<ul class="check-list mt4">' + ins.items.map(it => '<li><span class="ck wait">' + icon('spark', 11) + '</span><div>' + esc(it) + '</div></li>').join('') + '</ul>' : '') +
          '</div><button type="button" class="btn danger xs" data-act="del-insight" data-idx="' + idx + '">删除</button></div>').join('') : '') +
      '</div></div>' +

      '<div>' +
      '<div class="card"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('chart', 15) + '</span>一张表先看 5 个维度</div><div class="card-desc">拖动滑块打分（1–5），雷达图实时变化；也可以让 AI 分析后自动回填</div></div></div>' +
      '<div id="mkt-radar">' + radarSVG(sc) + '</div>' +
      '<div class="mt8">' + RADAR_DIMS.map(d =>
        '<div class="score-row"><span>' + d[1] + '</span><input type="range" min="1" max="5" step="0.1" value="' + esc(num(sc[d[0]], 3)) + '" data-score="' + d[0] + '"><b data-score-val="' + d[0] + '">' + num(sc[d[0]], 3).toFixed(1) + '</b></div>'
      ).join('') + '</div>' +
      '<div class="mini-note">维度含义：需求热度=有没有持续搜索量；竞争强度=分数越高竞争越缓和；利润空间=扣完费用还剩多少；供应稳定=能不能持续供货；售后风险=分数越高风险越低。</div>' +
      '</div>' +

      '<div class="card section-gap orange-tint"><div class="card-head"><div><div class="card-title"><span class="tag-ico">' + icon('target', 15) + '</span>选品结论与机会点清单</div><div class="card-desc">最终拍板由人来做：建议做 / 观望 / 不做</div></div></div>' +
      '<div class="row"><label class="field w120"><span>结论</span><select id="mkt-verdict">' + ['待评估', '建议做', '观望', '不做'].map(v => '<option value="' + v + '" ' + (survey.verdict === v ? 'selected' : '') + '>' + v + '</option>').join('') + '</select></label>' +
      '<label class="field flex1"><span>判断依据 / 备注</span><input type="text" id="mkt-notes" value="' + esc(survey.notes || '') + '" placeholder="一句话写清为什么"></label></div>' +
      '<div class="divider"></div><div class="card-title" style="font-size:13px">机会点清单</div>' +
      '<div class="mt8">' + ((survey.opportunities || []).length ? survey.opportunities.map((o, i) =>
        '<div class="opp-item"><span class="num-dot">' + (i + 1) + '</span><div class="flex1">' + esc(o) + '</div><button type="button" class="btn danger xs" data-act="del-opp" data-idx="' + i + '">删</button></div>'
      ).join('') : '<div class="mini-note">还没有机会点，可手动添加，或点“AI 竞品分析任务包”让 AI 建议。</div>') + '</div>' +
      '<div class="row mt8"><input type="text" id="opp-input" class="flex1" placeholder="新增机会点，如：同价位更轻量"><button type="button" class="btn soft sm" data-act="add-opp">' + icon('plus', 13) + ' 添加</button></div>' +
      '</div>' +
      '</div></div>';

    root.innerHTML = '<div class="mod">' + html + '</div>';
    bindMarketEvents(root, this, survey);
  }
});

function bindMarketEvents(root, mod, survey) {
  const el = root.firstElementChild;
  const rerender = () => mod.render(root, {});
  el.addEventListener('click', e => {
    const t = e.target.closest('[data-act]'); if (!t) return;
    const act = t.dataset.act, id = t.dataset.id;
    if (act === 'switch-survey') { _mktUI.surveyId = id; rerender(); return; }
    if (act === 'new-survey') {
      openModal({
        title: '新建调研项目', size: 'sm',
        body: '<div class="form-grid"><label class="field span2"><span>品类<em>*</em></span><input type="text" id="ns-cat" placeholder="如：露营椅"></label><label class="field span2"><span>核心关键词<em>*</em></span><input type="text" id="ns-kw" placeholder="如：折叠露营椅 轻量"></label></div><div class="modal-foot"><button type="button" class="btn ghost" data-mc>取消</button><button type="button" class="btn" data-ms>创建</button></div>',
        onMount(m, h) {
          m.querySelector('[data-mc]').onclick = h.close;
          m.querySelector('[data-ms]').onclick = () => {
            const cat = m.querySelector('#ns-cat').value.trim(), kw = m.querySelector('#ns-kw').value.trim();
            if (!cat || !kw) { toast('请填写品类和核心关键词', 'err'); return; }
            const s = { id: uid('sv'), category: cat, keyword: kw, scores: { demand: 3, competition: 3, margin: 3, supply: 3, afterSales: 3 }, opportunities: [], verdict: '待评估', notes: '', insights: [], createdAt: fmtT(Date.now()) };
            DB.surveys.push(s); saveDB(); _mktUI.surveyId = s.id; h.close(); toast('调研已创建', 'ok'); rerender();
          };
        }
      });
      return;
    }
    if (!survey) return;
    if (act === 'del-survey') {
      confirmBox('删除调研「' + survey.category + '」？', '会同时删除该项目下的 ' + DB.competitors.filter(c => c.surveyId === survey.id).length + ' 个竞品与调研记录，不可恢复。', () => {
        DB.surveys = DB.surveys.filter(s => s.id !== survey.id);
        DB.competitors = DB.competitors.filter(c => c.surveyId !== survey.id);
        _mktUI.surveyId = null; saveDB(); toast('调研已删除', 'ok'); rerender();
      }, '确认删除', { kind: 'red', btnClass: 'danger' });
      return;
    }
    if (act === 'new-comp') { competitorFormModal(survey.id, null); return; }
    if (act === 'edit-comp') { const c = DB.competitors.find(x => x.id === id); if (c) competitorFormModal(survey.id, c); return; }
    if (act === 'del-comp') {
      const c = DB.competitors.find(x => x.id === id); if (!c) return;
      confirmBox('删除竞品「' + c.name + '」？', '只删除这一行竞品数据。', () => { DB.competitors = DB.competitors.filter(x => x.id !== id); saveDB(); toast('已删除', 'ok'); rerender(); }, '确认删除', { kind: 'red', btnClass: 'danger' });
      return;
    }
    if (act === 'export-comps') {
      const comps = DB.competitors.filter(c => c.surveyId === survey.id);
      download('竞品对比_' + survey.category + '.csv', toCSV(['调研项目', '产品名称', '售价(CNY)', '评分', '评论数', '核心卖点', '关键词标签', '发货方式', '差评高频问题', '主图风格', '来源链接'],
        comps.map(c => [survey.category, c.name, c.priceCny, c.rating, c.reviews, c.sellingPoints, (c.keywords || []).join('、'), c.shipping, (c.badReviews || []).join('；'), c.imageStyle, c.url || ''])), 'text/csv');
      toast('竞品对比表已导出 CSV', 'ok'); return;
    }
    if (act === 'add-opp') {
      const inp = el.querySelector('#opp-input'); const v = inp ? inp.value.trim() : '';
      if (!v) { toast('请输入机会点内容', 'err'); return; }
      survey.opportunities = survey.opportunities || []; survey.opportunities.push(v); saveDB(); rerender(); return;
    }
    if (act === 'del-opp') { survey.opportunities.splice(Number(t.dataset.idx), 1); saveDB(); rerender(); return; }
    if (act === 'del-insight') { survey.insights.splice(Number(t.dataset.idx), 1); saveDB(); rerender(); return; }
    if (act === 'ai-analyze') {
      if (!DB.competitors.some(c => c.surveyId === survey.id)) { toast('先在对比表里录入至少 1 个竞品，再生成分析任务包', 'err'); return; }
      openPromptModal({
        title: 'AI 任务包 · 竞品分析（' + survey.category + '）', prompt: promptMarketAnalyze(survey),
        previewNote: '回填会更新 5 个维度的评分、追加机会点，并把关键词 / 差评归纳记入「调研记录」；结论（建议做 / 观望 / 不做）仍由你人工选择。',
        applyLabel: '解析并回填评分与机会点',
        onApply(obj) {
          if (!obj || typeof obj !== 'object') throw new Error('返回内容不是 JSON 对象');
          const sc = obj.scores || {};
          RADAR_DIMS.forEach(d => { if (sc[d[0]] != null && !isNaN(Number(sc[d[0]]))) survey.scores[d[0]] = clamp(Math.round(Number(sc[d[0]]) * 10) / 10, 1, 5); });
          const arr = x => Array.isArray(x) ? x.map(String).filter(Boolean) : [];
          const opps = arr(obj.opportunities);
          survey.opportunities = survey.opportunities || [];
          opps.forEach(o => { if (survey.opportunities.indexOf(o) < 0) survey.opportunities.push(o); });
          if (obj.summary) survey.notes = String(obj.summary).trim();
          const items = [];
          arr(obj.keywordsTop).forEach(k => items.push('高频关键词：' + k));
          arr(obj.badReviewTop).forEach(b => items.push('高频差评：' + b));
          survey.insights = survey.insights || [];
          survey.insights.push({ task: 'AI 竞品分析', summary: String(obj.summary || ''), items: items, at: fmtT(Date.now()) });
          saveDB(); rerender();
        }
      });
      return;
    }
    if (act === 'ai-task') {
      if (!DB.competitors.some(c => c.surveyId === survey.id)) { toast('先在对比表里录入至少 1 个竞品，再生成任务包', 'err'); return; }
      const tt = id;
      openPromptModal({
        title: 'AI 任务包 · ' + AI_TASK_TYPES[tt].label, prompt: promptMarketTask(tt, survey),
        previewNote: '回填后会把 AI 返回的要点记入该调研的「调研记录」，不会改动竞品原始数据。',
        applyLabel: '解析并记入调研记录',
        onApply(obj) {
          if (!obj || typeof obj !== 'object') throw new Error('返回内容不是 JSON 对象');
          const raw = Array.isArray(obj) ? obj : (obj.items || []);
          const items = raw.map(it => {
            if (typeof it === 'string') return it;
            const title = it.name || it.title || it.problem || it.point || '';
            const rest = [it.reason, it.evidence, it.suggestion, it.detail].filter(Boolean).join(' —— ');
            return title + (rest ? ' —— ' + rest : '');
          }).filter(Boolean);
          if (!items.length) throw new Error('没有解析到 items 列表');
          survey.insights = survey.insights || [];
          survey.insights.push({ task: AI_TASK_TYPES[tt].label, summary: String(obj.summary || ''), items: items, at: fmtT(Date.now()) });
          saveDB(); rerender();
        }
      });
      return;
    }
  });

  if (!survey) return;
  /* 五维滑块：实时更新雷达图，不整页重绘 */
  el.querySelectorAll('[data-score]').forEach(r => {
    r.addEventListener('input', () => {
      const k = r.dataset.score; survey.scores[k] = Number(r.value);
      const lab = el.querySelector('[data-score-val="' + k + '"]'); if (lab) lab.textContent = Number(r.value).toFixed(1);
      const radar = el.querySelector('#mkt-radar'); if (radar) radar.innerHTML = radarSVG(survey.scores);
    });
    r.addEventListener('change', () => { saveDB(); });
  });
  const verdict = el.querySelector('#mkt-verdict'); if (verdict) verdict.addEventListener('change', () => { survey.verdict = verdict.value; saveDB(); toast('结论已保存', 'ok'); });
  const notes = el.querySelector('#mkt-notes'); if (notes) notes.addEventListener('change', () => { survey.notes = notes.value.trim(); saveDB(); toast('备注已保存', 'ok'); });
}

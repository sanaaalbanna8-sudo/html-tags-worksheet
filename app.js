/* =========================================================
   ورقة عمل وسوم HTML: الدخول، التنقل، الحفظ المحلي والسحابي،
   منع اللصق والنسخ، التسليم، وحفظ الإجابات PDF
   ========================================================= */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const LS = 'htmlws:';
  const TITLE = 'ورقة عمل: وسوم HTML';
  const SUBJECT = 'مادة تطوير مواقع الويب';

  const ALLROWS = [];
  PAGES.forEach((p, pi) => p.rows.forEach(r => { r.page = pi; ALLROWS.push(r); }));
  const ROWBY = Object.fromEntries(ALLROWS.map(r => [r.id, r]));
  const TOTAL = ALLROWS.length;

  const STEPS = [{ id: 'intro', label: 'التعليمات' }]
    .concat(PAGES.map((p, i) => ({ id: p.id, label: p.short, page: i })))
    .concat([{ id: 'review', label: 'المراجعة والتسليم' }]);

  const S = { key: '', pin: '', name: '', grade: '', section: '', answers: {}, step: 0, meta: { paste: 0, leave: 0, away: 0 },
    startedAt: '', updatedAt: 0, rev: 0, unsynced: false, submitted: false, dirty: false, saving: false, timer: 0, retry: 0, offline: false, hiddenAt: 0 };

  /* ---------------- أدوات ---------------- */
  const norm = s => String(s || '').trim().replace(/\s+/g, ' ').replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ً-ْـ]/g, '');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* نص عربي فيه كلمات إنجليزية: نعزل كل مقطع لاتيني حتى لا تنقلب الأقواس والرموز */
  const mix = s => esc(s).split(/(«[^»]*»)/).map(seg => /^«.*[A-Za-z\u00C0-\u024F].*»$/.test(seg)
    ? '«<span class="ltr">' + seg.slice(1, -1) + '</span>»'
    : seg.replace(/([A-Za-z][A-Za-z0-9./_\- ]*[A-Za-z0-9])/g, '<span class="ltr">$1</span>')).join('');
  const hhmm = d => new Date(d).toLocaleTimeString('ar-JO', { hour: '2-digit', minute: '2-digit' });
  function toast(msg, ms, warn) {
    const t = $('#toast'); t.textContent = msg; t.hidden = false; t.className = 'toast' + (warn ? ' warn' : '');
    clearTimeout(toast._t); toast._t = setTimeout(() => { t.hidden = true; }, ms || 3500);
  }
  function setSave(cls, msg) { const s = $('#save'); s.className = 'save ' + (cls || ''); s.textContent = msg; }
  function setPart(pi) { if (pi == null) delete document.body.dataset.part; else document.body.dataset.part = pi; }

  /* ---------------- الاكتمال ---------------- */
  const val = (rid, c) => (S.answers[rid + '_' + c] || '').trim();
  function rowState(r) { const n = (val(r.id, 0) ? 1 : 0) + (val(r.id, 1) ? 1 : 0); return n === 0 ? 'empty' : n === 2 ? 'full' : 'part'; }
  function pageState(pi) {
    const st = PAGES[pi].rows.map(rowState);
    if (st.every(s => s === 'full')) return 'full';
    if (st.every(s => s === 'empty')) return 'empty';
    return 'part';
  }
  const pageCount = (pi, s) => PAGES[pi].rows.filter(r => rowState(r) === s).length;
  const answeredCount = () => ALLROWS.filter(r => rowState(r) !== 'empty').length;
  const inHeads = p => [p.head[p.head.length - 2], p.head[p.head.length - 1]];
  /* نص الخلية في جدول المعلمة: تسميات قصيرة */
  const LAB = { tag: ['الوظيفة', 'متى'], req: ['الوسم', 'السبب'], err: ['الخطأ', 'التصحيح'] };
  const compose = r => { const h = LAB[PAGES[r.page].type]; return h[0] + ': ' + (val(r.id, 0) || '—') + ' | ' + h[1] + ': ' + (val(r.id, 1) || '—'); };

  /* ---------------- التخزين المحلي ---------------- */
  const localKey = () => LS + 'data:' + S.key;
  function readLocal(key) { try { return JSON.parse(localStorage.getItem(LS + 'data:' + key) || 'null'); } catch (e) { return null; } }
  function writeLocal() { try { localStorage.setItem(localKey(), JSON.stringify(snapshot())); } catch (e) { /* ممتلئ */ } }
  const snapshot = () => ({ answers: S.answers, step: S.step, meta: S.meta, startedAt: S.startedAt, updatedAt: S.updatedAt, rev: S.rev, unsynced: S.unsynced });

  /* ---------------- الاتصال بالجدول ---------------- */
  const hasUrl = () => /^https:\/\/script\.google\.com\//.test((CONFIG.SCRIPT_URL || '').trim());
  async function api(body) {
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), CONFIG.REQUEST_TIMEOUT || 20000);
    try {
      const r = await fetch(CONFIG.SCRIPT_URL.trim(), { method: 'POST', redirect: 'follow', signal: ctrl.signal,
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
      return await r.json();
    } finally { clearTimeout(t); }
  }
  const base = () => ({ key: S.key, pin: S.pin, name: S.name, grade: S.grade, section: S.section });

  function markDirty() {
    S.updatedAt = Date.now(); S.dirty = true; S.unsynced = true; writeLocal();
    if (!hasUrl()) { setSave('warn', 'محفوظ على هذا الجهاز فقط (رابط الجدول غير مضبوط).'); return; }
    setSave('', 'تغييرات لم تُرفع بعد…');
    clearTimeout(S.timer); S.timer = setTimeout(cloudSave, CONFIG.AUTOSAVE_MS || 4000);
  }

  async function cloudSave() {
    clearTimeout(S.timer);
    if (!hasUrl() || S.submitted || !S.key) return;
    if (S.saving) { S.timer = setTimeout(cloudSave, 1500); return; }
    if (!S.dirty) return;
    S.saving = true; S.dirty = false; setSave('', 'جاري الحفظ على السحابة…');
    try {
      const res = await api(Object.assign(base(), { action: 'save', data: snapshot(), answered: answeredCount() }));
      if (res.status === 'ok') { S.offline = false; S.rev = res.rev || S.rev; S.unsynced = S.dirty; writeLocal(); setSave('ok', '✓ محفوظ على السحابة ' + hhmm(Date.now()) + ' · تقدرين تكملين من أي جهاز'); }
      else if (res.status === 'locked') { S.submitted = true; showDone(true); }
      else if (res.status === 'badpin') { setSave('bad', 'الرمز لا يطابق هذا الاسم. لم يُحفظ على السحابة.'); }
      else throw new Error(res.message || res.status);
    } catch (e) {
      S.dirty = true; S.offline = true;
      setSave('warn', 'محفوظ على هذا الجهاز فقط، لا يوجد اتصال. سنعيد المحاولة تلقائياً.');
      clearTimeout(S.retry); S.retry = setTimeout(cloudSave, 30000);
    } finally { S.saving = false; }
  }

  window.addEventListener('pagehide', () => {
    if (S.dirty && hasUrl() && S.key && !S.submitted && navigator.sendBeacon) {
      const body = JSON.stringify(Object.assign(base(), { action: 'save', data: snapshot(), answered: answeredCount() }));
      navigator.sendBeacon(CONFIG.SCRIPT_URL.trim(), new Blob([body], { type: 'text/plain;charset=utf-8' }));
    }
  });

  /* ---------------- الدخول ---------------- */
  function prefill() {
    try {
      const last = JSON.parse(localStorage.getItem(LS + 'last') || 'null');
      if (last) { $('#fName').value = last.name || ''; $('#fGrade').value = last.grade || ''; $('#fSection').value = last.section || ''; }
    } catch (e) {}
  }
  function loginErr(m) { const e = $('#loginErr'); e.textContent = m; e.hidden = !m; }

  $('#loginForm').addEventListener('submit', async ev => {
    ev.preventDefault(); loginErr('');
    const name = $('#fName').value.trim().replace(/\s+/g, ' '), grade = $('#fGrade').value, section = $('#fSection').value, pin = $('#fPin').value.trim();
    if (name.split(' ').length < 3) return loginErr('اكتبي اسمك الثلاثي.');
    if (!grade) return loginErr('اختاري الصف.');
    if (!section) return loginErr('اختاري الشعبة.');
    if (!/^\d{4}$/.test(pin)) return loginErr('الرمز السري 4 أرقام بالإنجليزية (مثل 2580).');
    Object.assign(S, { name, grade, section, pin, key: norm(name) + '|' + grade + '|' + section });
    localStorage.setItem(LS + 'last', JSON.stringify({ name, grade, section }));
    const local = readLocal(S.key);
    const btn = $('#loginBtn'); btn.disabled = true; btn.textContent = 'جاري التحقق…';
    try {
      if (!hasUrl()) { start(local, null); setSave('warn', 'محفوظ على هذا الجهاز فقط (رابط الجدول غير مضبوط).'); return; }
      let res;
      try { res = await api(Object.assign(base(), { action: 'load' })); }
      catch (e) {
        start(local, null); S.offline = true; S.dirty = true;
        setSave('warn', 'لا يوجد اتصال الآن. إجاباتك تُحفظ على هذا الجهاز وتُرفع عند عودة الاتصال.');
        clearTimeout(S.retry); S.retry = setTimeout(cloudSave, 30000);
        return;
      }
      if (res.status === 'badpin') return loginErr('الرمز السري غير صحيح لهذا الاسم والشعبة. إذا نسيتِه راجعي المعلمة.');
      if (res.status === 'ok' && res.submitted) { start(null, res.data); S.submitted = true; showDone(true); return; }
      if (res.status === 'new') { start(local, null); S.dirty = true; await cloudSave(); if (!local) toast('أهلاً ' + name.split(' ')[0] + '! بدأ حفظ عملك.'); return; }
      if (res.status === 'ok') {
        start(local, res.data);
        toast('رجعتِ لآخر مكان وصلتِ له. عملك محفوظ.');
        setSave('ok', '✓ محمّل من السحابة · تقدرين تكملين من أي جهاز');
        return;
      }
      loginErr(res.status === 'busy' ? 'الخادم مشغول، حاولي بعد لحظات.' : 'تعذّر الدخول: ' + (res.message || res.status));
    } finally { btn.disabled = false; btn.textContent = 'ابدئي / تابعي الحل'; }
  });

  function start(local, server) {
    let d = server || local;
    if (local && local.unsynced && (!server || (local.rev || 0) === (server.rev || 0))) { d = local; S.dirty = true; }
    d = d || {};
    S.rev = (server && server.rev) || d.rev || 0; S.unsynced = !!(d === local && local && local.unsynced);
    S.answers = d.answers || {}; S.step = Math.min(d.step || 0, STEPS.length - 1);
    S.meta = Object.assign({ paste: 0, leave: 0, away: 0 }, d.meta || {});
    S.startedAt = d.startedAt || new Date().toISOString(); S.updatedAt = d.updatedAt || Date.now();
    writeLocal();
    $('#whoName').textContent = S.name; $('#whoClass').textContent = 'الصف ' + S.grade + ' · الشعبة ' + S.section;
    $('#bar').hidden = false; $('#s-login').hidden = true;
    go(S.step, true);
    if (S.dirty) cloudSave();
  }

  /* ---------------- التنقل ---------------- */
  function renderSteps() {
    $('#steps').innerHTML = STEPS.map((s, i) => {
      const st = s.page != null ? pageState(s.page) : '';
      return `<button type="button" data-go="${i}" class="${i === S.step ? 'cur' : ''} ${st}">${s.page != null ? '<span class="dot"></span>' : ''}${esc(s.label)}</button>`;
    }).join('');
  }
  function go(i, quiet) {
    if (S.submitted) return;
    S.step = Math.max(0, Math.min(i, STEPS.length - 1));
    $$('.screen').forEach(s => { s.hidden = true; if (s.id !== 's-login') s.innerHTML = ''; });
    const st = STEPS[S.step];
    setPart(st.page);
    if (st.id === 'intro') renderIntro();
    else if (st.id === 'review') renderReview();
    else renderPage(st.page);
    renderSteps();
    window.scrollTo(0, 0);
    if (!quiet) { S.updatedAt = Date.now(); writeLocal(); S.dirty = true; cloudSave(); }
  }
  document.addEventListener('click', ev => {
    const g = ev.target.closest('[data-go]'); if (g) { go(+g.dataset.go); return; }
    const j = ev.target.closest('[data-jump]');
    if (j) { const r = ROWBY[j.dataset.jump]; go(r.page + 1); setTimeout(() => { const el = document.getElementById('row-' + r.id); if (el) { el.scrollIntoView({ block: 'center' }); const f = el.querySelector('textarea'); if (f) f.focus({ preventScroll: true }); } }, 30); return; }
    if (ev.target.closest('[data-pdf]')) { printPdf(); return; }
    if (ev.target.closest('[data-logout]')) logout();
  });
  function navHtml() {
    const prev = S.step > 0 ? `<button type="button" class="secondary big" data-go="${S.step - 1}">→ السابق</button>` : '<span></span>';
    const next = S.step < STEPS.length - 1 ? `<button type="button" class="primary big" data-go="${S.step + 1}">التالي: ${esc(STEPS[S.step + 1].label)} ←</button>` : '';
    return `<div class="nav">${prev}<span class="spacer"></span>${next}</div>`;
  }

  /* ---------------- الشاشات ---------------- */
  function renderIntro() {
    const el = $('#s-intro'); el.hidden = false;
    const n1 = PAGES.filter(p => p.part === 1).reduce((a, p) => a + p.rows.length, 0);
    el.innerHTML = `
    <div class="card parthead">
      <div class="kicker">${SUBJECT} <span class="term">Website Development</span></div>
      <h2>${TITLE}</h2>
      <div class="en-title">Worksheet · HTML Tags</div>
    </div>
    <div class="card">
      <h2>المطلوب</h2>
      <ul class="rules">
        <li><b>الجزء الأول (${n1} وسماً وخاصية في ${PAGES.filter(p => p.part === 1).length} صفحات):</b> لكل وسم أو خاصية اكتبي: ماذا يفعل؟ ومتى نستخدمه؟</li>
        <li><b>الجزء الثاني (${PAGES.find(p => p.id === 'req').rows.length} مطلوباً):</b> اكتبي الوسم المناسب لكل مطلوب، ولماذا اخترتِه.</li>
        <li><b>الجزء الثالث:</b> كود فيه ${BUG_COUNT} أخطاء. اكتبي كل خطأ مع رقم سطره، ثم التصحيح.</li>
      </ul>
    </div>
    <div class="card">
      <h2>مصدر البحث</h2>
      <p style="margin:0">ابحثي في موقع <b>«دليل وسوم HTML»</b>: لكل وسم بطاقة تشرح ما هو، وما فائدته، ومتى نضعه في موقعنا.</p>
      <p style="margin:10px 0 0"><a class="srclink" href="${CONFIG.GUIDE_URL}" target="_blank" rel="noopener">افتحي دليل وسوم HTML ↗</a></p>
      <p class="muted" style="margin:8px 0 0">يفتح في تبويب جديد. ارجعي لهذا التبويب لتكتبي. (الانتقال بين التبويبين يُحسب «مغادرة للصفحة».)</p>
    </div>
    <div class="card">
      <h2>التعليمات</h2>
      <ul class="rules">
        <li>كل جدول في صفحة. تنقّلي بزرّي «التالي» و«السابق»، أو من الشريط العلوي.</li>
        <li>اكتبي <b>بكلماتك أنتِ</b> في جملة قصيرة واضحة.</li>
        <li>عملك يُحفظ تلقائياً. لتكملي من جهاز آخر ادخلي بنفس الاسم والصف والشعبة والرمز السري.</li>
        <li>بعد آخر صفحة تأتي «المراجعة والتسليم». بعد التسليم لا يمكن التعديل، لكن تقدرين تحفظين إجاباتك ملف <span class="ltr">PDF</span>.</li>
      </ul>
    </div>
    <div class="card honest">
      <h2>✍️ اكتبي بيدك</h2>
      <ul>
        <li><b>اللصق مقفل</b> في خانات الإجابة، وكذلك النسخ من الصفحة.</li>
        <li>يُسجَّل للمعلمة عدد محاولات اللصق، وعدد مرات الخروج من هذه الصفحة أثناء الحل.</li>
        <li>المعلمة قد تطلب منك شرح أي إجابة شفهياً.</li>
      </ul>
    </div>
    ${navHtml()}`;
  }

  const TA = 'autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"';
  function fixedCells(p, r) {
    if (p.type === 'tag') return `<td class="fixed tagc"><code class="tg">${esc(r.tag)}</code><small>${esc(r.en)}</small></td>`;
    if (p.type === 'req') return `<td class="fixed reqc">${mix(r.text)}</td>`;
    return '';
  }
  function rowHtml(p, r) {
    const h = inHeads(p);
    return `<tr id="row-${r.id}" class="${rowState(r)}"><td class="fixed num">${r.n}</td>${fixedCells(p, r)}` +
      [0, 1].map(c => `<td class="in"><textarea ${TA} rows="2" data-r="${r.id}" data-c="${c}" placeholder="${esc(h[c])}" aria-label="${esc((r.tag || ('رقم ' + r.n)) + ' · ' + h[c])}"></textarea></td>`).join('') + '</tr>';
  }
  function codeHtml() {
    return `<div class="code bug"><div class="hd"><span>contact.html</span><small>${BUG_CODE.length} lines</small></div><pre>${BUG_CODE.map((l, i) => `<span class="ln" data-n="${i + 1}">${esc(l)}</span>`).join('')}</pre></div>`;
  }
  function renderPage(pi) {
    const p = PAGES[pi]; const el = $('#s-part'); el.hidden = false;
    const partNo = { 1: 'الجزء الأول', 2: 'الجزء الثاني', 3: 'الجزء الثالث' }[p.part];
    el.innerHTML = `
      <div class="card parthead">
        <div class="kicker">${partNo} · صفحة ${pi + 1} من ${PAGES.length} <span class="term">${esc(p.en)}</span></div>
        <h2>${esc(p.title)}</h2>
        <p class="muted" style="margin:6px 0 0">${p.note ? mix(p.note) : 'لكل ' + (p.head[1] === 'الخاصية' ? 'خاصية' : 'وسم') + ': ماذا يفعل؟ ومتى نستخدمه في الموقع؟'}</p>
        <div class="pcount" id="pcount"></div>
      </div>
      ${p.type === 'err' ? codeHtml() : ''}
      <div class="card tcard"><div class="tbl ws k-${p.type}"><table>
        <thead><tr>${p.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
        <tbody>${p.rows.map(r => rowHtml(p, r)).join('')}</tbody>
      </table></div></div>
      ${navHtml()}`;
    el.querySelectorAll('textarea[data-r]').forEach(t => { t.value = S.answers[t.dataset.r + '_' + t.dataset.c] || ''; grow(t); });
    updateCount(pi);
  }
  function updateCount(pi) {
    const el = $('#pcount'); if (!el) return;
    el.innerHTML = `<span class="ok">مكتمل ${pageCount(pi, 'full')}</span><span class="pt">ناقص ${pageCount(pi, 'part')}</span><span class="em">فارغ ${pageCount(pi, 'empty')}</span>`;
  }
  function grow(t) { t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; }

  function onInput(t) {
    if (!t.dataset || !t.dataset.r || S.submitted) return;
    S.answers[t.dataset.r + '_' + t.dataset.c] = t.value.slice(0, 1500);
    grow(t);
    const r = ROWBY[t.dataset.r]; const tr = $('#row-' + r.id); if (tr) tr.className = rowState(r);
    updateCount(r.page); renderSteps(); markDirty();
  }

  /* ---------------- اكتبي بيدك: منع اللصق والنسخ ---------------- */
  const isAnswer = el => el && el.matches && el.matches('textarea[data-r]');
  function blockedPaste() { S.meta.paste++; markDirty(); toast('✋ اللصق مقفل. اكتبي إجابتك بيدك.', 3500, true); }
  const main = $('#main');
  main.addEventListener('paste', ev => { if (isAnswer(ev.target)) { ev.preventDefault(); blockedPaste(); } });
  main.addEventListener('drop', ev => { if (isAnswer(ev.target)) { ev.preventDefault(); blockedPaste(); } });
  const prevVal = new WeakMap();
  main.addEventListener('focusin', ev => { if (isAnswer(ev.target)) prevVal.set(ev.target, ev.target.value); });
  main.addEventListener('beforeinput', ev => {
    if (!isAnswer(ev.target)) return;
    if (/^insertFrom(Paste|Drop|Yank|PasteAsQuotation)$/.test(ev.inputType)) { ev.preventDefault(); blockedPaste(); return; }
    prevVal.set(ev.target, ev.target.value);
  });
  main.addEventListener('input', ev => {
    const t = ev.target; if (!isAnswer(t)) return;
    if ((ev.inputType || '').startsWith('insertFrom') || (ev.data && ev.data.length > 40)) { t.value = prevVal.has(t) ? prevVal.get(t) : ''; blockedPaste(); }
    onInput(t);
    prevVal.set(t, t.value);
  });
  /* النسخ والقص مقفلان في كل الصفحة (حتى من خانات الإجابة) */
  ['copy', 'cut'].forEach(type => document.addEventListener(type, ev => {
    if (ev.target.closest && ev.target.closest('#loginForm')) return;
    ev.preventDefault(); toast('النسخ غير متاح في ورقة العمل.', 2500);
  }));
  document.addEventListener('contextmenu', ev => { if (ev.target.closest('#main') && !ev.target.closest('#loginForm')) ev.preventDefault(); });
  document.addEventListener('visibilitychange', () => {
    if (!S.key || S.submitted || STEPS[S.step].page == null) { S.hiddenAt = 0; return; }
    if (document.hidden) { S.hiddenAt = Date.now(); return; }
    if (S.hiddenAt) {
      const secs = Math.round((Date.now() - S.hiddenAt) / 1000); S.hiddenAt = 0;
      if (secs < 2) return;
      S.meta.leave++; S.meta.away += secs; markDirty();
      toast('خرجتِ من صفحة ورقة العمل (' + S.meta.leave + ' مرة). يُسجَّل هذا للمعلمة.', 4000, true);
    }
  });

  function renderReview() {
    const el = $('#s-review'); el.hidden = false;
    const c = { full: 0, part: 0, empty: 0 }; ALLROWS.forEach(r => c[rowState(r)]++);
    el.innerHTML = `
      <div class="card parthead"><h2>المراجعة والتسليم</h2>
        <p class="muted" style="margin:0">اضغطي على أي رقم لتذهبي إليه. الأخضر مكتمل، والأصفر ناقص، والأحمر فارغ.</p>
        <div class="summary"><span style="color:#34d399">مكتمل ${c.full}</span><span style="color:#fbbf24">ناقص ${c.part}</span><span style="color:#fb7185">فارغ ${c.empty}</span><span>المجموع ${TOTAL}</span></div>
      </div>
      <div class="card">${PAGES.map((p, pi) => `<div class="revpart" data-part="${pi}"><h3>${esc(p.short)} <span class="term">${esc(p.en)}</span></h3><div class="revlist">${p.rows.map(r =>
        `<button type="button" class="${rowState(r)}" data-jump="${r.id}" title="${esc(r.tag || r.text || '')}">${r.tag ? `<span class="ltr">${esc(r.tag)}</span>` : r.n}</button>`).join('')}</div></div>`).join('')}</div>
      <div class="card pdfbox">
        <p><b>نسخة PDF من إجاباتك:</b> في نافذة الطباعة اختاري <b>«حفظ كملف PDF»</b> (<span class="ltr">Save as PDF</span>).</p>
        <button type="button" class="ghost big" data-pdf>⬇ حفظ إجاباتي PDF</button>
      </div>
      <div class="card">
        <h2>تسليم ورقة العمل</h2>
        <p style="margin-top:0">بعد التسليم تصل إجاباتك إلى المعلمة، <b>ولا يمكن التعديل</b>. إذا لم تنتهي بعد، اخرجي الآن وعملك محفوظ، وأكملي لاحقاً.</p>
        <button type="button" class="primary big" id="submitBtn">تسليم الإجابات نهائياً</button>
        <p class="err" id="submitErr" hidden></p>
      </div>
      ${navHtml()}`;
    $('#submitBtn').onclick = submit;
  }

  async function submit() {
    const left = ALLROWS.filter(r => rowState(r) !== 'full').length;
    const msg = left ? `عندك ${left} صفاً غير مكتمل. هل تريدين التسليم النهائي رغم ذلك؟` : 'هل تريدين التسليم النهائي؟ لا يمكن التعديل بعده.';
    if (!confirm(msg)) return;
    const err = $('#submitErr'); err.hidden = true;
    if (!hasUrl()) { err.textContent = 'رابط جدول المعلمة غير مضبوط، لا يمكن التسليم. أخبري المعلمة.'; err.hidden = false; return; }
    const btn = $('#submitBtn'); btn.disabled = true; btn.textContent = 'جاري التسليم…';
    clearTimeout(S.timer);
    try {
      S.updatedAt = Date.now();
      const columns = [
        { h: 'محاولات لصق مرفوضة', v: String(S.meta.paste) },
        { h: 'مرات مغادرة الصفحة', v: String(S.meta.leave) },
        { h: 'دقائق خارج الصفحة', v: String(Math.round(S.meta.away / 6) / 10) },
      ].concat(ALLROWS.map(r => ({ h: r.col, v: compose(r) })), [{ h: 'نسخة Markdown', v: buildMd() }]);
      const res = await api(Object.assign(base(), { action: 'submit', data: snapshot(), answered: answeredCount(), total: TOTAL, columns }));
      if (res.status === 'ok' || res.status === 'already') {
        S.submitted = true; S.dirty = false;
        try { localStorage.removeItem(localKey()); } catch (e) {}
        showDone(res.status === 'already');
      } else if (res.status === 'badpin') { throw new Error('الرمز السري لا يطابق.'); }
      else throw new Error(res.message || res.status);
    } catch (e) {
      err.textContent = 'لم يتم التسليم: ' + (e.name === 'AbortError' ? 'انتهت مهلة الاتصال' : e.message) + '. إجاباتك محفوظة، حاولي مرة أخرى.'; err.hidden = false;
    } finally { btn.disabled = false; btn.textContent = 'تسليم الإجابات نهائياً'; }
  }

  function showDone(already) {
    $$('.screen').forEach(s => { s.hidden = true; });
    setPart(null);
    $('#steps').innerHTML = ''; $('#save').textContent = '';
    const el = $('#s-done'); el.hidden = false;
    el.innerHTML = `<div class="card narrow" style="text-align:center">
      <div class="done-ic">✓</div>
      <h1>${already ? 'سلّمتِ ورقة العمل سابقاً' : 'وصلت إجاباتك إلى المعلمة'}</h1>
      <p>${esc(S.name)} · الصف ${esc(S.grade)} · الشعبة ${esc(S.section)}</p>
      <p class="muted">احفظي نسخة من إجاباتك ملف <span class="ltr">PDF</span>: اضغطي الزر، ثم اختاري <b>«حفظ كملف PDF»</b>.</p>
      <div class="done-actions">
        <button type="button" class="primary big" data-pdf>⬇ حفظ إجاباتي PDF</button>
        <button type="button" class="secondary big" data-logout>خروج</button>
      </div>
    </div>`;
  }
  async function logout() {
    if (S.dirty && !S.submitted) await cloudSave();
    Object.assign(S, { key: '', pin: '', answers: {}, submitted: false, dirty: false, meta: { paste: 0, leave: 0, away: 0 } });
    setPart(null);
    $('#fPin').value = ''; $('#bar').hidden = true; $$('.screen').forEach(s => { s.hidden = true; });
    $('#s-login').hidden = false; prefill();
  }

  /* ---------------- نسخة Markdown للتصحيح ---------------- */
  function buildMd() {
    const cell = v => String(v || '—').replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>');
    const out = [`# ${TITLE}`, '', `- **الاسم:** ${S.name}`, `- **الصف:** ${S.grade} · **الشعبة:** ${S.section}`,
      `- **التسليم:** ${new Date().toLocaleString('ar-JO')}`, `- **صفوف مُجابة:** ${answeredCount()} من ${TOTAL}`,
      `- **محاولات لصق مرفوضة:** ${S.meta.paste} · **مرات مغادرة الصفحة:** ${S.meta.leave} · **دقائق خارج الصفحة:** ${Math.round(S.meta.away / 6) / 10}`, ''];
    PAGES.forEach(p => {
      out.push(`## ${p.short} (${p.en})`, '');
      if (p.type === 'err') out.push('```html', ...BUG_CODE.map((l, i) => String(i + 1).padStart(2) + '  ' + l), '```', '');
      out.push('| ' + p.head.map(cell).join(' | ') + ' |', '|' + p.head.map(() => '---').join('|') + '|');
      p.rows.forEach(r => {
        const fixed = p.type === 'tag' ? ['`' + r.tag + '`'] : p.type === 'req' ? [cell(r.text)] : [];
        out.push('| ' + [r.n].concat(fixed, [cell(val(r.id, 0)), cell(val(r.id, 1))]).join(' | ') + ' |');
      });
      out.push('');
    });
    out.push('---', `© ${new Date().getFullYear()} Sanaa Albanna. All rights reserved.`);
    return out.join('\n');
  }

  /* ---------------- حفظ PDF ---------------- */
  function printPdf() {
    const date = new Date().toLocaleDateString('ar-JO', { year: 'numeric', month: 'long', day: 'numeric' });
    const pages = PAGES.map(p => `<section class="pr-part"><h2>${esc(p.short)}</h2><div class="en">${esc(p.en)}</div>
      ${p.type === 'err' ? `<pre class="pr-code">${BUG_CODE.map((l, i) => esc(String(i + 1).padStart(2) + '  ' + l)).join('\n')}</pre>` : ''}
      <table><thead><tr>${p.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${p.rows.map(r =>
        `<tr><td>${r.n}</td>${p.type === 'tag' ? `<td class="ltr"><b>${esc(r.tag)}</b></td>` : p.type === 'req' ? `<td>${mix(r.text)}</td>` : ''}<td>${esc(val(r.id, 0) || '—')}</td><td>${esc(val(r.id, 1) || '—')}</td></tr>`).join('')}</tbody></table></section>`).join('');
    $('#print').innerHTML = `<div class="pr-head"><h1>${TITLE}</h1>
      <div class="meta"><span>${SUBJECT}</span><span>الاسم: <b>${esc(S.name)}</b></span><span>الصف ${esc(S.grade)} · الشعبة ${esc(S.section)}</span><span>${esc(date)}</span><span>صفوف مُجابة: ${answeredCount()} من ${TOTAL}</span></div></div>${pages}<div class="pr-foot">© ${new Date().getFullYear()} Sanaa Albanna. All rights reserved.</div>`;
    const oldTitle = document.title;
    document.title = 'ورقة عمل وسوم HTML - ' + S.name;
    const restore = () => { document.title = oldTitle; window.removeEventListener('afterprint', restore); };
    window.addEventListener('afterprint', restore);
    setTimeout(() => { window.print(); setTimeout(restore, 1500); }, 50);
  }

  $('.who').insertAdjacentHTML('beforeend', '<button type="button" data-logout>خروج (عملك محفوظ)</button>');
  $('#year').textContent = new Date().getFullYear();
  prefill();
})();

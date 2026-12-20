/* --- Xaadiriska: qaado joogitaanka iyo maqnaanshaha --- */
const AT_ST = { p: ['Joogo', 'ok'], a: ['Maqan', 'bad'], l: ['Daahay', 'warn'] };
function attClasses() { return A.role === 'teacher' ? tClassCounts(A.user).map(x => x.c) : db.classes; }
function attCounts(map, ids) {
  const c = { p: 0, a: 0, l: 0 }; ids.forEach(id => { c[map[id] || 'p']++; return 0; }); return c;
}
function attPage() {
  const cls = attClasses(); if (!cls.length) return pageHead('Xaadiriska', '') + '<div class="card"><div class="empty"><p>Fasal lagu siin maayo.</p></div></div>';
  const cid = F('at.c') || cls[0].id, date = F('at.d') || ymd(new Date()), sts = classStudents(cid).sort((a, b) => a.name.localeCompare(b.name));
  const saved = db.attDays[date] && db.attDays[date][cid], key = date + '|' + cid;
  if (!A.at || A.at.key !== key) A.at = { key, saved: !!saved, map: Object.assign(Object.fromEntries(sts.map(s => [s.id, 'p'])), saved || {}) };
  const isFri = new Date(date + 'T12:00:00').getDay() === 5, cnt = attCounts(A.at.map, sts.map(s => s.id));
  const hist = Object.keys(db.attDays).filter(d => db.attDays[d][cid]).sort().reverse().slice(0, 10).map(d => {
    const m = db.attDays[d][cid], v = Object.values(m), n = v.length, ab = v.filter(x => x === 'a').length, lt = v.filter(x => x === 'l').length;
    return { d, n, ab, lt, p: n - ab - lt, pc: n ? Math.round((n - ab) / n * 100) : 0 };
  });
  return pageHead('Xaadiriska', 'Qaado joogitaanka ardeyda: dooro fasalka iyo maalinta, kadibna calaamadee ardey kasta') +
    `<div class="card"><div class="toolbar">${sel('at.c', cls.map(c => ({ v: c.id, l: c.name })), 'Fasal')}<input type="date" id="fl_at_d" data-flt="at.d" value="${date}" max="${ymd(new Date())}" aria-label="Taariikhda" style="width:auto">
      <span class="at-state">${A.at.saved ? pill('La kaydiyay', 'ok') : pill('Weli lama kaydin', 'warn')}</span></div>
      ${isFri ? '<p class="note">Jimce waa maalin fasax ah.</p>' : ''}
      <div class="at-sum"><div class="at-c ok"><b id="atP">${cnt.p}</b><span>Joogo</span></div><div class="at-c bad"><b id="atA">${cnt.a}</b><span>Maqan</span></div><div class="at-c warn"><b id="atL">${cnt.l}</b><span>Daahay</span></div><div class="at-c"><b>${sts.length}</b><span>Wadar</span></div></div>
      <div class="at-list">${sts.map((s, i) => { const st = attStat(s.id), pc = st.total ? Math.round((st.total - st.absent) / st.total * 100) : 100;
        return `<div class="at-row" data-sid="${s.id}"><span class="at-n">${i + 1}</span><span class="who">${avatar(s.name)}<span><b>${esc(s.name)}</b><small class="muted">${s.id} · Xaadiris ${pc}%</small></span></span>
        <span class="seg" role="group" aria-label="Xaaladda ${esc(s.name)}">${['p', 'a', 'l'].map(k => `<button type="button" class="seg-b ${k}${A.at.map[s.id] === k ? ' on' : ''}" data-act="atSet" data-id="${s.id}" data-v="${k}" aria-pressed="${A.at.map[s.id] === k}">${AT_ST[k][0]}</button>`).join('')}</span></div>`; }).join('') || '<div class="empty"><p>Ardey ma jiro.</p></div>'}</div>
      <div class="at-foot"><button class="btn ghost" data-act="atAll">${ico('check')}Dhammaan u calaamadee joogo</button><button class="btn primary" data-act="atSave">Kaydi xaadiriska</button></div></div>
    <section class="card"><h2>Taariikhda xaadiriska · ${esc(Cl(cid).name)}</h2>${tableHtml([
      { h: 'Taariikh', c: r => `<b>${fmtDate(r.d)}</b>` }, { h: 'Joogo', c: r => pill(r.p, 'ok') }, { h: 'Maqan', c: r => pill(r.ab, r.ab ? 'bad' : 'info') }, { h: 'Daahay', c: r => pill(r.lt, r.lt ? 'warn' : 'info') }, { h: '%', c: r => r.pc + '%' },
      { h: '', cls: 'act', c: r => `<button class="btn ghost sm" data-act="atOpen" data-d="${r.d}">Fur</button>` }], hist, 'Weli xaadiris lama qaadin.')}</section>`;
}
function atRefresh() {
  const ids = $$('.at-row').map(r => r.dataset.sid), c = attCounts(A.at.map, ids);
  $$('.at-row').forEach(r => $$('.seg-b', r).forEach(b => { const on = A.at.map[r.dataset.sid] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }));
  $('#atP').textContent = c.p; $('#atA').textContent = c.a; $('#atL').textContent = c.l;
  const st = $('.at-state'); if (st) st.innerHTML = '<span class="pill warn">Weli lama kaydin</span>'; A.at.saved = false;
}
act('atSet', el => { A.at.map[el.dataset.id] = el.dataset.v; atRefresh(); });
act('atAll', () => { Object.keys(A.at.map).forEach(k => { A.at.map[k] = 'p'; }); atRefresh(); });
act('atOpen', el => { A.f['at.d'] = el.dataset.d; drawPage(); window.scrollTo(0, 0); const m = $('.main'); if (m) m.scrollTop = 0; });
act('atSave', () => {
  const cid = F('at.c') || attClasses()[0].id, date = F('at.d') || ymd(new Date());
  db.attDays[date] = db.attDays[date] || {}; db.attDays[date][cid] = Object.assign({}, A.at.map);
  save(); A.at = null; drawPage(); toast('Xaadiriska waa la kaydiyay');
});

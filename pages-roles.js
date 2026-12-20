'use strict';
/* ===== MACALIMIINTA ===== */
function tLessons(t, d) {
  const out = []; let li = 0;
  PERIODS.forEach(pr => {
    if (pr.brk) return;
    const p = li++;
    const cs = db.classes.filter(c => db.tt[c.id] && db.tt[c.id][d][p] === t.subjectId);
    if (cs.length) out.push({ p, time: pr.t, cls: cs.map(c => c.name).join(', ') });
  });
  return out;
}
function tClassCounts(t) {
  return db.classes.map(c => {
    let n = 0; db.tt[c.id].forEach(day => day.forEach(x => { if (x === t.subjectId) n++; }));
    return { c, n };
  }).filter(x => x.n > 0);
}
function tExams(t) { return db.exams.filter(e => e.subjectId === t.subjectId); }

function tcDash() {
  const t = A.user, sub = Sub(t.subjectId), cc = tClassCounts(t), weekly = cc.reduce((a, x) => a + x.n, 0);
  const pend = tExams(t).filter(e => { const m = marksCount(e.id); return m.got < m.total; }).sort((a, b) => a.date < b.date ? -1 : 1);
  let d = todayIdx(), off = false; if (d < 0) { d = 0; off = true; }
  const ls = tLessons(t, d);
  return dashHero(`Soo dhawow, ${esc(t.name.split(' ')[0])}`, `Macallinka ${esc(sub ? sub.name : '')}`) +
    `<div class="tiles">${tile('Maadada', esc(sub ? sub.name : '—'), '', 't-teal')}${tile('Fasallada', cc.length, 'aad dhigto', 't-navy')}${tile('Casharro todobaadkii', weekly, '', 't-orange')}${tile('Dhibco la sugayo', pend.length, 'imtixaan', pend.length ? 't-bad' : 't-ok')}</div>
    <div class="grid-2"><section class="card"><h2>${off ? 'Maanta waa fasax (Jimce). Jadwalka Sabtida' : 'Jadwalka maanta · ' + DAYS[d]}</h2>${tableHtml([{ h: 'Xilli', c: l => `<b>${l.p + 1}</b> · ${l.time}` }, { h: 'Fasalka', c: l => esc(l.cls) }], ls, 'Casharro ma jiraan.')}</section>
    <section class="card"><div class="card-head"><h2>Imtixaanada dhibcaha loo sugayo</h2><button class="btn ghost sm" data-act="go" data-id="marks">Dhammaan</button></div>${tableHtml([
      { h: 'Imtixaan', c: e => esc(e.name) }, { h: 'Fasal', c: e => esc(Cl(e.classId).name) }, { h: 'Taariikh', c: e => fmtDate(e.date) },
      { h: '', cls: 'act', c: e => `<button class="btn primary sm" data-act="mkOpen" data-id="${e.id}">Geli</button>` }], pend.slice(0, 5), 'Dhammaan dhibcaha waa la geliyay.')}</section></div>
    <section class="card"><h2>Ogeysiisyo</h2>${noticeList('teacher', 3)}</section>`;
}
function tcTimetable() {
  return pageHead('Jadwalkayga', 'Casharradaada todobaadka. Meelaha "Firaaq" waa xilliyada aadan dhigan.') +
    `<div class="card">${ttGrid({ teacherSub: A.user.subjectId })}</div>`;
}
function tcSubjects() {
  const t = A.user, sub = Sub(t.subjectId), cc = tClassCounts(t);
  return pageHead('Maadooyinkayga', 'Maadooyinka aad dhigto') +
    `<div class="cards-grid"><article class="card subject"><div class="subject-ico">${ico('book')}</div><h3>${esc(sub ? sub.name : '—')}</h3><p>${cc.reduce((a, x) => a + x.n, 0)} cashar todobaadkii · ${cc.length} fasal</p><ul class="plain">${cc.map(x => `<li><span>${esc(x.c.name)}</span>${pill(x.n + ' cashar', 'info')}</li>`).join('')}</ul></article></div>`;
}
function tcClasses() {
  const t = A.user, cc = tClassCounts(t), cid = F('mc.c') || (cc[0] && cc[0].c.id) || '';
  const sts = cid ? classStudents(cid) : [];
  return pageHead('Fasaladayda', 'Fasallada aad dhigto iyo ardeydooda') +
    `<div class="card"><div class="toolbar">${sel('mc.c', cc.map(x => ({ v: x.c.id, l: x.c.name })), 'Fasal')}<span class="muted">${sts.length} ardey</span></div>${tableHtml([
      { h: 'ID', c: s => s.id }, { h: 'Magaca', c: s => `<span class="who">${avatar(s.name)}${esc(s.name)}</span>` }, { h: 'Jinsiga', c: s => esc(s.gender) },
      { h: 'Xaalad', c: s => pill(s.status, s.status === 'Firfircoon' ? 'ok' : 'warn') }], sts, 'Ardey ma jiro.')}</div>`;
}
function tcMarks() {
  const t = A.user, c = F('mk.c'), n = F('mk.n');
  const names = [...new Set(tExams(t).map(e => e.name))];
  const rows = tExams(t).filter(e => (!c || e.classId === c) && (!n || e.name === n)).sort((a, b) => a.date < b.date ? -1 : 1);
  return pageHead('Geli dhibcaha', 'Waxaad geli kartaa dhibcaha imtixaanada maadadaada oo kaliya') +
    `<div class="card"><div class="toolbar">${sel('mk.c', clsOpts(), 'Fasal')}${sel('mk.n', [{ v: '', l: 'Dhammaan imtixaanada' }].concat(names.map(x => ({ v: x, l: x }))), 'Imtixaan')}</div>${tableHtml([
      { h: 'Imtixaanka', c: e => esc(e.name) }, { h: 'Fasalka', c: e => esc(Cl(e.classId).name) }, { h: 'Taariikhda', c: e => fmtDate(e.date) }, { h: 'Max', c: e => e.max },
      { h: 'Dhibcaha', c: e => { const m = marksCount(e.id); return pill(`${m.got}/${m.total}`, m.got === m.total ? 'ok' : m.got ? 'warn' : 'bad'); } },
      { h: '', cls: 'act', c: e => `<button class="btn primary sm" data-act="mkOpen" data-id="${e.id}">${marksCount(e.id).got ? 'Wax ka beddel' : 'Geli dhibcaha'}</button>` }], rows, 'Imtixaan lama helin.')}</div>`;
}

/* ===== XUKUMADDA ARDEYDA ===== */
function gvMe() { return A.user; }
function gvDash() {
  const g = gvMe(), s = S(g.studentId), up = db.events.filter(e => e.date >= '2026-12-19').sort((a, b) => a.date < b.date ? -1 : 1);
  return dashHero(`Soo dhawow, ${esc(s.name.split(' ')[0])}`, `${esc(g.role)} · ${esc(Cl(s.classId).name)}`) +
    `<div class="tiles three">${tile('Xubnaha xukumadda', db.govt.length, '', 't-plum')}${tile('Xilkaaga', `<span class="t-small">${esc(g.role)}</span>`, '', 't-navy')}${tile('Hawlgallada soo socda', up.length, '', 't-orange')}</div>
    <div class="grid-2"><section class="card"><h2>Shaqooyinkaaga</h2><ul class="duty big">${g.duties.map(d => `<li>${esc(d)}</li>`).join('')}</ul></section>
    <section class="card"><h2>Ogeysiisyo</h2>${noticeList('govt', 3)}<h3 class="sub">Hawlgallada soo socda</h3><ul class="plain">${up.slice(0, 3).map(e => `<li><span>${esc(e.title)}</span>${pill(fmtDate(e.date), typeTone(e.type))}</li>`).join('') || '<li class="muted">Ma jiraan.</li>'}</ul></section></div>`;
}
function gvMembers() { return pageHead('Xubnaha Xukumadda', 'Xukumadda ardeyda ee sannadkan') + govtCards(false, A.user.id); }
function gvDuties() { return pageHead('Shaqooyinka', 'Xil kasta iyo waxa uu masuul ka yahay') + `<div class="card">${dutiesTable()}</div>`; }

/* ===== ARDEYGA IYO WAALIDKA (sid) ===== */
function sidNow() { return A.role === 'student' ? A.user.id : A.childId; }
function childBar() {
  if (A.role !== 'parent') return '';
  const kids = childrenOf(A.user.id);
  if (kids.length < 2) return '';
  return `<div class="childbar" role="group" aria-label="Dooro ardeyga"><span>Ardeyga:</span>${kids.map(k => `<button class="chip-btn${k.id === A.childId ? ' on' : ''}" data-act="pickChild" data-id="${k.id}">${esc(k.name.split(' ')[0])} · ${esc(Cl(k.classId).name.replace('Fasalka ', ''))}</button>`).join('')}</div>`;
}
act('pickChild', el => { if (childrenOf(A.user.id).some(k => k.id === el.dataset.id)) { A.childId = el.dataset.id; drawPage(); } });
function withChild(fn) {
  return () => {
    const sid = sidNow();
    if (!sid || !S(sid)) return pageHead('Ardey ma jiro', '') + '<div class="card"><div class="empty">' + ico('user') + '<p>Weli ardey kuu diiwaangashan ma jiro. La xiriir maamulka dugsiga.</p></div></div>';
    return childBar() + fn(sid);
  };
}
const who = sid => A.role === 'parent' ? `Ardeyga: <b>${esc(S(sid).name)}</b>` : esc(S(sid).name);

function stDash(sid) {
  const s = S(sid), c = Cl(s.classId), avg = avgOf(sid), due = dueOf(sid), a = attStat(sid);
  const att = a.total ? Math.round((a.total - a.absent) / a.total * 100) : 100;
  const res = resultsOf(sid).sort((x, y) => x.exam.date < y.exam.date ? 1 : -1).slice(0, 5);
  const upc = db.exams.filter(e => e.classId === s.classId && !(db.marks[e.id] && db.marks[e.id][sid] != null)).sort((x, y) => x.date < y.date ? -1 : 1).slice(0, 4);
  return dashHero(A.role === 'parent' ? `Soo dhawow, ${esc(A.user.name.split(' ')[0])}` : `Soo dhawow, ${esc(s.name.split(' ')[0])}`, who(sid) + ' · ' + esc(c.name)) +
    `<div class="tiles">${tile('Fasalka', esc(c.name.replace('Fasalka ', '')), esc(c.level), 't-navy')}${tile('Celceliska dhibcaha', avg == null ? '—' : avg + '%', avg == null ? '' : 'Darajo ' + gradeOf(avg), 't-teal')}${tile('Lacag dhiman', money(due), due ? 'Fadlan la xiriir xisaabta' : 'Wax dhiman ma jiraan', due ? 't-orange' : 't-ok')}${tile('Joogitaan', att + '%', `${a.absent} maalmood oo maqnaa`, att >= 90 ? 't-ok' : 't-orange')}</div>
    <div class="grid-2"><section class="card"><div class="card-head"><h2>Dhibcihii ugu dambeeyay</h2><button class="btn ghost sm" data-act="go" data-id="results">Dhammaan</button></div>${tableHtml([
      { h: 'Maadada', c: r => esc(Sub(r.exam.subjectId).name) }, { h: 'Dhibco', c: r => `${r.mark}/${r.exam.max}` }, { h: 'Darajo', c: r => gradePill(pct(r.mark, r.exam.max)) }], res, 'Weli dhibco lama gelin.')}</section>
    <section class="card"><h2>Ogeysiisyo</h2>${noticeList(A.role, 3)}<h3 class="sub">Imtixaanada soo socda</h3><ul class="plain">${upc.map(e => `<li><span>${esc(Sub(e.subjectId).name)}</span>${pill(fmtDate(e.date), 'warn')}</li>`).join('') || '<li class="muted">Ma jiraan.</li>'}</ul></section></div>`;
}
function stProfile(sid) { return pageHead(A.role === 'parent' ? 'Xogta Ardeyga' : 'Xogtayda', 'Macluumaadka ardeyga ee diiwaanka dugsiga') + profileCard(sid); }
function stResults(sid) {
  const s = S(sid), res = resultsOf(sid), names = [...new Set(res.map(r => r.exam.name))];
  const groups = names.map(n => {
    const rows = res.filter(r => r.exam.name === n).sort((a, b) => Sub(a.exam.subjectId).name.localeCompare(Sub(b.exam.subjectId).name));
    const avg = Math.round(rows.reduce((a, r) => a + pct(r.mark, r.exam.max), 0) / rows.length);
    return `<section class="card"><div class="card-head"><h2>${esc(n)}</h2><span class="avg">Celcelis <b>${avg}%</b> ${gradePill(avg)}</span></div>${tableHtml([
      { h: 'Maadada', c: r => esc(Sub(r.exam.subjectId).name) }, { h: 'Taariikhda', c: r => fmtDate(r.exam.date) }, { h: 'Dhibco', c: r => `<b>${r.mark}</b> / ${r.exam.max}` },
      { h: 'Boqolkiiba', c: r => pct(r.mark, r.exam.max) + '%' }, { h: 'Darajo', c: r => gradePill(pct(r.mark, r.exam.max)) }], rows)}</section>`;
  }).join('');
  const upc = db.exams.filter(e => e.classId === s.classId && !(db.marks[e.id] && db.marks[e.id][sid] != null)).sort((a, b) => a.date < b.date ? -1 : 1);
  return pageHead(A.role === 'parent' ? 'Imtixaanada Ardeyga' : 'Imtixaanadayda', who(sid)) + (groups || '<div class="card"><div class="empty">' + ico('exam') + '<p>Weli dhibco lama gelin.</p></div></div>') +
    `<section class="card"><h2>Imtixaanada soo socda</h2>${tableHtml([{ h: 'Imtixaanka', c: e => esc(e.name) }, { h: 'Maadada', c: e => esc(Sub(e.subjectId).name) }, { h: 'Taariikhda', c: e => fmtDate(e.date) }], upc, 'Imtixaan soo socda ma jiro.')}</section>`;
}
function stFees(sid) {
  const f = feesOf(sid), paid = f.filter(x => x.paid).reduce((a, x) => a + x.amount, 0), due = f.filter(x => !x.paid).reduce((a, x) => a + x.amount, 0);
  return pageHead(A.role === 'parent' ? 'Lacagaha Ardeyga' : 'Lacagahayga', who(sid)) +
    `<div class="tiles three">${tile('La bixiyay', money(paid), '', 't-ok')}${tile('Dhiman', money(due), due ? 'Lacagta bixi maamulka dugsiga' : 'Wax dhiman ma jiraan', due ? 't-orange' : 't-ok')}${tile('Biilasha', f.length, `${f.filter(x => x.paid).length} la bixiyay`, 't-navy')}</div>
    <div class="card">${tableHtml([{ h: 'Bisha', c: x => `<b>${monthLabel(x.month)}</b>` }, { h: 'Qiyaasta', c: x => money(x.amount) }, { h: 'Xaalad', c: x => x.paid ? pill('La bixiyay', 'ok') : pill('Dhiman', 'bad') }, { h: 'Taariikhda bixinta', c: x => fmtDate(x.paidDate) }], f.slice().reverse(), 'Biil ma jiro.')}</div>`;
}
function stActivity(sid) {
  const a = attStat(sid), present = a.total - a.absent, p = a.total ? Math.round(present / a.total * 100) : 100;
  const mine = db.parts.filter(x => x.sid === sid).map(x => ({ ...x, e: by(db.events, x.eventId) })).filter(x => x.e).sort((x, y) => x.e.date < y.e.date ? 1 : -1);
  const up = db.events.filter(e => e.date >= '2026-12-19').sort((x, y) => x.date < y.date ? -1 : 1);
  return pageHead('Activity', who(sid)) +
    `<div class="grid-2"><section class="card"><h2>Joogitaanka Term 1</h2><div class="meter" role="img" aria-label="Joogitaan ${p}%"><i style="width:${p}%"></i></div><p class="meter-l"><b>${p}%</b> · ${present} maalmood ayuu joogay ${a.total} maalmood ka mid ah</p><ul class="plain"><li><span>Maalmo maqnaa</span><b>${a.absent}</b></li><li><span>Soo daahay</span><b>${a.late}</b></li></ul></section>
    <section class="card"><h2>Hawlgallada soo socda</h2><ul class="plain">${up.map(e => `<li><span>${esc(e.title)}</span>${pill(fmtDate(e.date), typeTone(e.type))}</li>`).join('') || '<li class="muted">Ma jiraan.</li>'}</ul></section></div>
    <section class="card"><h2>Hawlgalladii uu ka qaybgalay</h2>${tableHtml([{ h: 'Hawlgalka', c: x => `<b>${esc(x.e.title)}</b>` }, { h: 'Nooca', c: x => pill(x.e.type, typeTone(x.e.type)) }, { h: 'Taariikhda', c: x => fmtDate(x.e.date) }, { h: 'Doorka', c: x => x.role === 'Guuleystay' ? pill('Guuleystay', 'ok') : esc(x.role) }], mine, 'Weli hawlgal kama qaybgalin.')}</section>`;
}
function stTimetable(sid) { return pageHead('Jadwalka', who(sid) + ' · ' + esc(Cl(S(sid).classId).name)) + `<div class="card">${ttGrid({ classId: S(sid).classId })}</div>`; }

'use strict';
/* ===== Caawiyayaal guud ===== */
const F = k => A.f[k] || '';
const clsOpts = (label = 'Dhammaan fasallada') => [{ v: '', l: label }].concat(db.classes.map(c => ({ v: c.id, l: c.name })));
function sel(key, opts, label) {
  const v = F(key);
  return `<select id="fl_${key.replace('.', '_')}" data-flt="${key}" aria-label="${esc(label)}">${opts.map(o => `<option value="${esc(o.v)}"${o.v === v ? ' selected' : ''}>${esc(o.l)}</option>`).join('')}</select>`;
}
function searchBox(key, ph) {
  return `<div class="search">${ico('search')}<input id="fl_${key.replace('.', '_')}" data-flt="${key}" value="${esc(F(key))}" placeholder="${esc(ph)}" aria-label="${esc(ph)}" autocomplete="off"></div>`;
}
const tName = id => { const t = T(id); return t ? t.name : '—'; };
const typeTone = t => ({ Diin: 'info', Isboorti: 'ok', Xaflad: 'warn', Aqoon: 'info', Bulsho: 'ok' }[t] || 'info');
function todayIdx() { return { 6: 0, 0: 1, 1: 2, 2: 3, 3: 4, 4: 5, 5: -1 }[new Date().getDay()]; }
function noticeList(aud, n = 4) {
  const list = db.notices.filter(x => aud === 'admin' || x.aud === 'all' || x.aud === aud).sort((a, b) => a.date < b.date ? 1 : -1).slice(0, n);
  if (!list.length) return '<p class="muted">Ogeysiis ma jiro.</p>';
  return `<ul class="notices">${list.map(x => `<li><b>${esc(x.title)}</b><p>${esc(x.body)}</p><small>${fmtDate(x.date)}</small></li>`).join('')}</ul>`;
}
function tileIcon(l) {
  const m = [[/ardey|ardayda/i, 'grad'], [/waalid/i, 'heart'], [/codsi|sugay|aqbal|diiwaang/i, 'check'], [/macalim/i, 'teacher'], [/lacag|dhiman|dakhli|kharash|haraag/i, 'money'], [/xaadir/i, 'check'], [/maad/i, 'book'], [/fasal|qayb/i, 'classes'], [/sanad/i, 'cal'], [/casharro|jadwal/i, 'cal'],
    [/dhibco|imtix/i, 'exam'], [/celcel|darajo/i, 'trophy'], [/joog/i, 'check'], [/xubn|xukum/i, 'govt'], [/xil|shaqo/i, 'shield'], [/hawl/i, 'trophy']];
  const f = m.find(x => x[0].test(l)); return f ? f[1] : 'list';
}
function tile(label, value, sub, tone = '') {
  return `<div class="tile ${tone}"><i class="t-ico">${ico(tileIcon(label))}</i><div class="t-body"><span>${esc(label)}</span><b>${value}</b>${sub ? `<small>${sub}</small>` : ''}</div></div>`;
}
function profileCard(sid) {
  const s = S(sid), c = Cl(s.classId), p = P(s.parentId);
  const kv = [['ID-ga ardeyga', s.id], ['Jinsiga', s.gender], ['Taariikhda dhalashada', fmtDate(s.dob)], ['Fasalka', c ? c.name : '—'],
    ['Macalinka fasalka', c ? tName(c.teacherId) : '—'], ['Waalidka', p ? p.name : '—'], ['Taleefanka waalidka', p ? p.phone : '—']];
  return `<div class="card profile"><div class="profile-top">${avatar(s.name, 'lg')}<div><h2>${esc(s.name)}</h2><p>${esc(c ? c.name : '')} · ${esc(c ? c.level : '')}</p></div>${pill(s.status, s.status === 'Firfircoon' ? 'ok' : 'warn')}</div><dl class="kv">${kv.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>`;
}

/* ===== Jadwalka ===== */
function ttGrid(o) {
  const ti = todayIdx(), rows = [];
  let li = 0;
  PERIODS.forEach(pr => {
    if (pr.brk) { rows.push(`<tr class="brk"><th>${pr.brk}</th><td colspan="6">Nasashada</td></tr>`); return; }
    const p = li++;
    const cells = DAYS.map((d, di) => {
      let inner;
      if (o.teacherSub) {
        const cs = db.classes.filter(c => db.tt[c.id] && db.tt[c.id][di][p] === o.teacherSub);
        inner = cs.length ? `<b>${esc(cs.map(c => c.name.replace('Fasalka ', '')).join(', '))}</b><small>Fasalka</small>` : '<span class="free">Firaaq</span>';
        return `<td class="${di === ti ? 'today' : ''}${cs.length ? ' s' + (db.subjects.findIndex(x => x.id === o.teacherSub) % 8) : ''}">${inner}</td>`;
      }
      const subId = db.tt[o.classId][di][p], sub = Sub(subId), t = teacherOf(subId);
      inner = `<b>${esc(sub ? sub.name : '—')}</b><small>${esc(t ? t.name.split(' ')[0] : '—')}</small>`;
      if (o.edit) inner = `<button class="cellbtn" data-act="ttEdit" data-c="${o.classId}" data-d="${di}" data-p="${p}" aria-label="Wax ka beddel ${DAYS[di]} xilli ${p + 1}">${inner}</button>`;
      return `<td class="${di === ti ? 'today ' : ''}s${db.subjects.findIndex(x => x.id === subId) % 8}">${inner}</td>`;
    }).join('');
    rows.push(`<tr><th><b>${p + 1}</b><small>${pr.t}</small></th>${cells}</tr>`);
  });
  return `<div class="tablewrap"><table class="tt"><thead><tr><th>Xilli</th>${DAYS.map((d, i) => `<th class="${i === ti ? 'today' : ''}">${d}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}
act('ttEdit', el => {
  const { c, d, p } = el.dataset, cur = db.tt[c][+d][+p];
  formModal({
    title: `${Cl(c).name} · ${DAYS[+d]} · xilliga ${+p + 1}`, submit: 'Beddel',
    fields: [{ name: 'sub', label: 'Maadada', type: 'select', options: db.subjects.map(s => ({ v: s.id, l: s.name })), full: true }],
    values: { sub: cur },
    onSubmit: v => {
      const clash = db.classes.find(x => x.id !== c && db.tt[x.id][+d][+p] === v.sub);
      if (clash) return `Macalinka maadadan wuxuu isla xilligan ku mashquulsan yahay ${clash.name}.`;
      db.tt[c][+d][+p] = v.sub; save(); drawPage(); toast('Jadwalka waa la beddelay');
    }
  });
});

/* ===== Geynta dhibcaha (Maamule + Macallin) ===== */
function marksEditor(examId) {
  const e = by(db.exams, examId), sts = classStudents(e.classId), cur = db.marks[examId] || {};
  openModal(`${modalHead(esc(`${e.name} · ${Sub(e.subjectId).name} · ${Cl(e.classId).name}`))}<p class="note">Dhibcaha ugu badan: ${e.max}. Ka tag meesha madhan haddii ardeygu imtixaanka aan qaadan.</p><form id="mk" novalidate><div class="tablewrap"><table class="stack"><thead><tr><th>ID</th><th>Ardeyga</th><th>Dhibco / ${e.max}</th></tr></thead><tbody>${sts.map(s => `<tr><td data-l="ID">${s.id}</td><td data-l="Ardeyga">${esc(s.name)}</td><td data-l="Dhibco"><input class="mark-in" type="number" inputmode="numeric" min="0" max="${e.max}" step="1" data-sid="${s.id}" value="${cur[s.id] != null ? cur[s.id] : ''}" aria-label="Dhibcaha ${esc(s.name)}"></td></tr>`).join('')}</tbody></table></div><p class="form-err" id="merr" role="alert"></p><div class="modal-foot"><button type="button" class="btn ghost" data-act="closeModal">Jooji</button><button class="btn primary" type="submit">Kaydi dhibcaha</button></div></form>`, { wide: true });
  $('#mk').addEventListener('submit', ev => {
    ev.preventDefault();
    const out = {};
    for (const inp of $$('.mark-in')) {
      if (inp.value === '') continue;
      const n = Number(inp.value);
      if (!Number.isFinite(n) || n < 0 || n > e.max) { $('#merr').textContent = `Dhibcaha waa inay u dhexeeyaan 0 iyo ${e.max}.`; inp.focus(); return; }
      out[inp.dataset.sid] = Math.round(n);
    }
    db.marks[examId] = out; save(); closeModal(); drawPage(); toast('Dhibcaha waa la kaydiyay');
  });
}
act('mkOpen', el => marksEditor(el.dataset.id));

/* ===== MAAMULKA SARE ===== */
function attOf(ids) {
  let t = 0, a = 0; ids.forEach(id => { const x = attStat(id); t += x.total; a += x.absent; });
  return t ? Math.round((t - a) / t * 100) : 0;
}
function admDash() {
  const paid = db.fees.filter(f => f.paid).reduce((a, f) => a + f.amount, 0);
  const spent = db.expenses.reduce((a, x) => a + x.amount, 0), net = paid - spent;
  const due = db.fees.filter(f => !f.paid).reduce((a, f) => a + f.amount, 0);
  const months = [...new Set(db.fees.map(f => f.month).concat(db.expenses.map(x => x.date.slice(0, 7))))].sort();
  const cols = months.map(m => ({
    l: MONTHS[+m.slice(5) - 1].slice(0, 3),
    a: db.fees.filter(f => f.month === m && f.paid).reduce((s, f) => s + f.amount, 0),
    b: db.expenses.filter(x => x.date.slice(0, 7) === m).reduce((s, x) => s + x.amount, 0)
  }));
  const allAtt = attOf(db.students.map(s => s.id));
  const tdr = db.attDays[ymd(new Date())], tdv = tdr ? Object.values(tdr).flatMap(c => Object.values(c)) : [];
  const attSub = tdv.length ? `Maanta: ${tdv.filter(v => v !== 'a').length} joogo · ${tdv.filter(v => v === 'a').length} maqan` : 'Maanta lama qaadin';
  const attCls = db.classes.map(c => ({ l: c.name, v: attOf(classStudents(c.id).map(s => s.id)) }));
  const owing = db.students.map(s => ({ s, d: dueOf(s.id) })).filter(x => x.d > 0).sort((a, b) => b.d - a.d).slice(0, 5);
  const up = db.events.filter(e => e.date >= '2026-12-19').sort((a, b) => a.date < b.date ? -1 : 1).slice(0, 3);
  return dashHero(`Soo dhawow, ${esc(A.user.name)}`, `${esc(db.school.name)} · Sannad dugsiyeedka ${esc(db.school.year)}`) +
    `<div class="tiles">${tile('Tirada ardeyda', db.students.length, `${db.students.filter(s => s.status === 'Firfircoon').length} firfircoon`, 't-navy')}${tile('Tirada macalimiinta', db.teachers.length, `${db.subjects.length} maado`, 't-teal')}${tile('Fasallada', db.grades.length, `${db.classes.length} qayb`, 't-plum')}${tile('Xaadiriska', allAtt + '%', attSub, allAtt >= 90 ? 't-ok' : 't-orange')}</div>
    <div class="tiles three">${tile('Dakhliga', money(paid), 'lacagaha ardeyda la ururiyay', 't-ok')}${tile('Kharashaadka', money(spent), `${db.expenses.length} kharash oo la diiwaangeliyay`, 't-orange')}${tile(net >= 0 ? 'Haraaga' : 'Dhibaatada', money(Math.abs(net)), net >= 0 ? 'dakhliga ka dib kharashaadka' : 'kharashku wuu ka badan yahay dakhliga', net >= 0 ? 't-ok' : 't-bad')}</div>
    <div class="grid-2"><section class="card"><div class="card-head"><h2>Dakhliga iyo kharashaadka</h2><button class="btn ghost sm" data-act="go" data-id="fees">Maamul</button></div>${pairBars(cols)}</section>
    <section class="card"><h2>Xaadiriska fasal kasta</h2>${hbars(attCls.map(x => ({ l: x.l, v: x.v })), '%')}</section></div>
    <div class="grid-2"><section class="card"><div class="card-head"><h2>Ardeyda lacagta ugu dhiman</h2><button class="btn ghost sm" data-act="go" data-id="fees">Dhammaan</button></div>${tableHtml([
      { h: 'Ardey', c: r => esc(r.s.name) }, { h: 'Fasal', c: r => esc(Cl(r.s.classId).name) }, { h: 'Dhiman', c: r => `<b>${money(r.d)}</b>` }], owing, 'Lacag dhiman ma jirto.')}<p class="note">Wadarta lacagta dhiman: <b>${money(due)}</b></p></section>
    <section class="card"><div class="card-head"><h2>Ogeysiisyada</h2><button class="btn ghost sm" data-act="go" data-id="notices">Maamul</button></div>${noticeList('admin', 3)}<h3 class="sub">Hawlgallada soo socda</h3><ul class="plain">${up.map(e => `<li><span>${esc(e.title)}</span>${pill(fmtDate(e.date), typeTone(e.type))}</li>`).join('') || '<li class="muted">Ma jiraan.</li>'}</ul></section></div>`;
}
act('go', el => go(el.dataset.id));

/* --- Ardeyda --- */
act('stView', el => openModal(`${modalHead('Xogta ardeyga')}${profileCard(el.dataset.id)}<div class="mini-stats"><span>Celceliska dhibcaha: <b>${avgOf(el.dataset.id) == null ? '—' : avgOf(el.dataset.id) + '%'}</b></span><span>Lacag dhiman: <b>${money(dueOf(el.dataset.id))}</b></span><span>Xaadiris: <b>${(() => { const a = attStat(el.dataset.id); return a.total ? Math.round((a.total - a.absent) / a.total * 100) + '%' : '—'; })()}</b></span></div>`, { wide: true }));
act('stForm', el => {
  const id = el.dataset.id, s = id ? S(id) : null;
  formModal({
    title: s ? 'Wax ka beddel ardeyga' : 'Ardey cusub', submit: s ? 'Kaydi' : 'Ku dar ardeyga',
    fields: [
      { name: 'name', label: 'Magaca oo dhan', req: true, full: true },
      { name: 'gender', label: 'Jinsiga', type: 'select', options: [{ v: 'Lab', l: 'Lab' }, { v: 'Dheddig', l: 'Dheddig' }] },
      { name: 'dob', label: 'Taariikhda dhalashada', type: 'date' },
      { name: 'classId', label: 'Fasalka', type: 'select', options: clsOpts('').slice(1).map(o => o) },
      { name: 'status', label: 'Xaaladda', type: 'select', options: [{ v: 'Firfircoon', l: 'Firfircoon' }, { v: 'La joojiyay', l: 'La joojiyay' }, { v: 'Dhammeeyay', l: 'Dhammeeyay' }] },
      { name: 'parentId', label: 'Waalidka', type: 'select', full: true, options: [{ v: '', l: '+ Waalid cusub (hoose geli xogtiisa)' }].concat(db.parents.map(p => ({ v: p.id, l: p.name }))) },
      ...(s ? [] : [{ name: 'pname', label: 'Magaca waalidka cusub', hint: 'Kaliya haddii aad dooratay waalid cusub' }, { name: 'pphone', label: 'Taleefanka waalidka cusub' }])
    ],
    values: s || { gender: 'Lab', classId: db.classes[0].id, status: 'Firfircoon' },
    note: s ? '' : 'Akoonka ardeyga: ID-ga cusub + furaha 1234. Akoonka waalidka cusub: waalid + lambar + furaha 1234.',
    onSubmit: v => {
      if (s) { Object.assign(s, { name: v.name, gender: v.gender, dob: v.dob, classId: v.classId, status: v.status }); if (v.parentId) s.parentId = v.parentId; save(); drawPage(); toast('Xogta ardeyga waa la cusboonaysiiyay'); return; }
      let pid = v.parentId;
      if (!pid) {
        if (!v.pname) return 'Dooro waalid ama geli magaca waalidka cusub.';
        const n = db.parents.length + 1; let un = 'waalid' + n; while (db.parents.some(p => p.user === un)) un += 'x';
        pid = uid('p'); db.parents.push({ id: pid, name: v.pname, phone: v.pphone, user: un, pass: '1234' });
      }
      const num = Math.max(...db.students.map(x => +x.id.slice(1))) + 1, sid = 'S' + num;
      db.students.push({ id: sid, user: sid, pass: '1234', name: v.name, gender: v.gender, classId: v.classId, parentId: pid, dob: v.dob, status: v.status, admDate: ymd(new Date()) });
      save(); drawPage(); toast(`Ardeyga waa la daray. Akoon: ${sid} / 1234`);
    }
  });
});
act('stDel', el => {
  const s = S(el.dataset.id);
  confirmBox(`Ma tirtirtaa <b>${esc(s.name)}</b>? Dhibcihiisa, lacagihiisa iyo hawlgalladiisa ayaa sidoo kale la tirtirayaa.`, () => {
    db.students = db.students.filter(x => x.id !== s.id);
    db.fees = db.fees.filter(f => f.sid !== s.id); db.parts = db.parts.filter(p => p.sid !== s.id);
    db.govt = db.govt.filter(g => g.studentId !== s.id); Object.values(db.attDays).forEach(day => Object.values(day).forEach(cl => { delete cl[s.id]; }));
    Object.keys(db.marks).forEach(k => { delete db.marks[k][s.id]; });
    save(); drawPage(); toast('Ardeyga waa la tirtiray');
  });
});

/* --- Macalimiinta --- */
function admTeachers() {
  return pageHead('Macalimiinta', `${db.teachers.length} macallin`, `<button class="btn primary" data-act="tcForm">${ico('plus')}Macallin cusub</button>`) +
    `<div class="card">${tableHtml([
      { h: 'Magaca', c: t => `<span class="who">${avatar(t.name, 'teal')}${esc(t.name)}</span>` }, { h: 'Maadada', c: t => esc(Sub(t.subjectId) ? Sub(t.subjectId).name : '—') },
      { h: 'Taleefan', c: t => esc(t.phone) }, { h: 'Magaca gelitaanka', c: t => `<code>${esc(t.user)}</code>` },
      { h: '', cls: 'act', c: t => `<button class="icon-btn" data-act="tcForm" data-id="${t.id}" aria-label="Wax ka beddel">${ico('edit')}</button><button class="icon-btn danger" data-act="tcDel" data-id="${t.id}" aria-label="Tirtir">${ico('trash')}</button>` }], db.teachers)}</div>`;
}
act('tcForm', el => {
  const t = el.dataset.id ? T(el.dataset.id) : null;
  formModal({
    title: t ? 'Wax ka beddel macallinka' : 'Macallin cusub', submit: t ? 'Kaydi' : 'Ku dar',
    fields: [{ name: 'name', label: 'Magaca oo dhan', req: true, full: true }, { name: 'phone', label: 'Taleefan', type: 'tel' },
      { name: 'subjectId', label: 'Maadada', type: 'select', options: db.subjects.map(s => ({ v: s.id, l: s.name })) },
      { name: 'user', label: 'Magaca gelitaanka', req: true }, { name: 'pass', label: 'Furaha sirta ah', req: true }],
    values: t || { subjectId: db.subjects[0].id, pass: '1234', user: 'macalin' + (db.teachers.length + 1) },
    onSubmit: v => {
      if (db.teachers.some(x => x.user.toLowerCase() === v.user.toLowerCase() && (!t || x.id !== t.id))) return 'Magaca gelitaanka horey ayaa loo isticmaalay.';
      if (t) Object.assign(t, v); else db.teachers.push({ id: uid('t'), ...v });
      save(); drawPage(); toast('Macallinka waa la kaydiyay');
    }
  });
});
act('tcDel', el => {
  const t = T(el.dataset.id);
  confirmBox(`Ma tirtirtaa macallin <b>${esc(t.name)}</b>?`, () => {
    db.teachers = db.teachers.filter(x => x.id !== t.id);
    db.classes.forEach(c => { if (c.teacherId === t.id) c.teacherId = ''; });
    save(); drawPage(); toast('Macallinka waa la tirtiray');
  });
});

/* --- Waalidiinta --- */
act('paForm', el => {
  const p = el.dataset.id ? P(el.dataset.id) : null;
  formModal({
    title: p ? 'Wax ka beddel waalidka' : 'Waalid cusub', submit: p ? 'Kaydi' : 'Ku dar',
    fields: [{ name: 'name', label: 'Magaca oo dhan', req: true, full: true }, { name: 'phone', label: 'Taleefan', type: 'tel' },
      { name: 'relation', label: 'Xidhiidhka', type: 'select', options: ['Aabbe', 'Hooyo', 'Waaliyi (Guardian)', 'Kale'].map(x => ({ v: x, l: x })) }, { name: 'user', label: 'Magaca gelitaanka', req: true }, { name: 'pass', label: 'Furaha sirta ah', req: true }],
    values: p ? Object.assign({ relation: 'Aabbe' }, p) : { relation: 'Aabbe', pass: '1234', user: 'waalid' + (db.parents.length + 1) },
    onSubmit: v => {
      if (db.parents.some(x => x.user.toLowerCase() === v.user.toLowerCase() && (!p || x.id !== p.id))) return 'Magaca gelitaanka horey ayaa loo isticmaalay.';
      if (p) Object.assign(p, v); else db.parents.push({ id: uid('p'), ...v });
      save(); drawPage(); toast('Waalidka waa la kaydiyay');
    }
  });
});
act('paDel', el => {
  const p = P(el.dataset.id);
  if (childrenOf(p.id).length) { toast('Waalidkan wuxuu leeyahay ardey. Marka hore ardeyga u wareeji waalid kale.'); return; }
  confirmBox(`Ma tirtirtaa <b>${esc(p.name)}</b>?`, () => { db.parents = db.parents.filter(x => x.id !== p.id); save(); drawPage(); toast('Waalidka waa la tirtiray'); });
});

/* --- Fasallada & Maadooyinka --- */
function lessonsPerWeek(subId) { let n = 0; Object.values(db.tt).forEach(d => d.forEach(day => day.forEach(x => { if (x === subId) n++; }))); return n; }
act('suForm', el => {
  const s = el.dataset.id ? Sub(el.dataset.id) : null, cur = s && teacherOf(s.id);
  formModal({
    title: s ? 'Wax ka beddel maadada' : 'Maado cusub', submit: s ? 'Kaydi' : 'Ku dar',
    fields: [{ name: 'name', label: 'Magaca maadada', req: true, full: true },
      { name: 'teacherId', label: 'Macalinka', type: 'select', full: true, hint: 'Macallin kasta hal maado ayuu dhigaa.', options: [{ v: '', l: '—' }].concat(db.teachers.map(t => ({ v: t.id, l: `${t.name} (${Sub(t.subjectId) ? Sub(t.subjectId).name : '—'})` }))) }],
    values: s ? { name: s.name, teacherId: cur ? cur.id : '' } : {},
    onSubmit: v => {
      const sub = s || { id: uid('sub'), name: v.name };
      sub.name = v.name; if (!s) db.subjects.push(sub);
      if (v.teacherId) T(v.teacherId).subjectId = sub.id;
      save(); drawPage(); toast('Maadada waa la kaydiyay');
    }
  });
});

/* --- Jadwalka (maamule) --- */
function admTimetable() {
  const c = F('tt.c') || db.classes[0].id;
  return pageHead('Jadwalka', 'Taabo xilli si aad maadada u beddesho') + `<div class="card"><div class="toolbar">${sel('tt.c', clsOpts('').slice(1), 'Fasal')}</div>${ttGrid({ classId: c, edit: true })}<p class="note">Qeexida midabada: maado kasta midab u gaar ah. Maanta waa lagu calaamadeeyay xariiq oranji ah.</p></div>`;
}

/* --- Imtixaanada --- */
function admExams() {
  const c = F('ex.c'), n = F('ex.n'), s = F('ex.s');
  const names = [...new Set(db.exams.map(e => e.name))];
  const rows = db.exams.filter(e => (!c || e.classId === c) && (!n || e.name === n) && (!s || e.subjectId === s)).sort((a, b) => a.date < b.date ? -1 : 1);
  return pageHead('Imtixaanada', 'Samee imtixaanno, eeg oo hagaaji dhibcaha', `<button class="btn primary" data-act="exForm">${ico('plus')}Imtixaan cusub</button>`) +
    `<div class="card"><div class="toolbar">${sel('ex.c', clsOpts(), 'Fasal')}${sel('ex.n', [{ v: '', l: 'Dhammaan imtixaanada' }].concat(names.map(x => ({ v: x, l: x }))), 'Imtixaan')}${sel('ex.s', [{ v: '', l: 'Dhammaan maadooyinka' }].concat(db.subjects.map(x => ({ v: x.id, l: x.name }))), 'Maado')}</div>${tableHtml([
      { h: 'Imtixaanka', c: e => esc(e.name) }, { h: 'Fasalka', c: e => esc(Cl(e.classId).name) }, { h: 'Maadada', c: e => esc(Sub(e.subjectId).name) },
      { h: 'Taariikhda', c: e => fmtDate(e.date) }, { h: 'Max', c: e => e.max },
      { h: 'Dhibcaha', c: e => { const m = marksCount(e.id); return pill(`${m.got}/${m.total}`, m.got === m.total ? 'ok' : m.got ? 'warn' : 'bad'); } },
      { h: '', cls: 'act', c: e => `<button class="btn ghost sm" data-act="mkOpen" data-id="${e.id}">Dhibcaha</button><button class="icon-btn danger" data-act="exDel" data-id="${e.id}" aria-label="Tirtir">${ico('trash')}</button>` }], rows, 'Imtixaan lama helin.')}</div>`;
}
act('exForm', () => {
  formModal({
    title: 'Imtixaan cusub', submit: 'Samee',
    fields: [{ name: 'name', label: 'Magaca imtixaanka', req: true, full: true, ph: 'Tusaale: Imtixaan Bille ah' },
      { name: 'classId', label: 'Fasalka', type: 'select', options: [{ v: '', l: 'Dhammaan fasallada' }].concat(db.classes.map(c => ({ v: c.id, l: c.name }))) },
      { name: 'subjectId', label: 'Maadada', type: 'select', options: [{ v: '', l: 'Dhammaan maadooyinka' }].concat(db.subjects.map(s => ({ v: s.id, l: s.name }))) },
      { name: 'date', label: 'Taariikhda', type: 'date', req: true }, { name: 'max', label: 'Dhibcaha ugu badan', type: 'number', min: 1, max: 1000, req: true }],
    values: { max: 100, date: '2027-01-15' },
    onSubmit: v => {
      const max = Math.round(Number(v.max)); if (!(max > 0)) return 'Dhibcaha ugu badan waa inay ka weyn yihiin 0.';
      let n = 0;
      db.classes.filter(c => !v.classId || c.id === v.classId).forEach(c => db.subjects.filter(s => !v.subjectId || s.id === v.subjectId).forEach(s => {
        if (db.exams.some(e => e.name === v.name && e.classId === c.id && e.subjectId === s.id)) return;
        db.exams.push({ id: uid('e'), name: v.name, classId: c.id, subjectId: s.id, date: v.date, max }); n++;
      }));
      save(); drawPage(); toast(n ? `${n} imtixaan ayaa la sameeyay` : 'Imtixaankan horey ayuu u jiray');
    }
  });
});
act('exDel', el => {
  const e = by(db.exams, el.dataset.id);
  confirmBox(`Ma tirtirtaa <b>${esc(e.name)}</b> (${esc(Sub(e.subjectId).name)}, ${esc(Cl(e.classId).name)}) iyo dhibcihiisa?`, () => {
    delete db.marks[e.id]; db.exams = db.exams.filter(x => x.id !== e.id); save(); drawPage(); toast('Imtixaanka waa la tirtiray');
  });
});

/* --- Lacagaha --- */
function admFees() {
  const m = F('fe.m'), c = F('fe.c'), st = F('fe.s');
  const months = [...new Set(db.fees.map(f => f.month))].sort();
  const rows = db.fees.filter(f => (!m || f.month === m) && (!c || S(f.sid).classId === c) && (!st || (st === 'paid') === f.paid))
    .sort((a, b) => a.month < b.month ? 1 : a.month > b.month ? -1 : S(a.sid).name.localeCompare(S(b.sid).name));
  const paid = rows.filter(f => f.paid).reduce((a, f) => a + f.amount, 0), due = rows.filter(f => !f.paid).reduce((a, f) => a + f.amount, 0);
  return pageHead('Lacagaha', 'Qaraamada biilasha iyo bixinta ardeyda', `<button class="btn primary" data-act="feeGen">${ico('plus')}Samee biilasha bisha</button>`) +
    `<div class="tiles three">${tile('La ururiyay', money(paid), '', 't-ok')}${tile('Dhiman', money(due), '', 't-orange')}${tile('Boqolkiiba la bixiyay', (paid + due ? Math.round(paid / (paid + due) * 100) : 0) + '%', `${rows.length} biil`, 't-navy')}</div>
    <div class="card"><div class="toolbar">${sel('fe.m', [{ v: '', l: 'Dhammaan bilaha' }].concat(months.map(x => ({ v: x, l: monthLabel(x) }))), 'Bil')}${sel('fe.c', clsOpts(), 'Fasal')}${sel('fe.s', [{ v: '', l: 'Dhammaan xaaladaha' }, { v: 'paid', l: 'La bixiyay' }, { v: 'due', l: 'Dhiman' }], 'Xaalad')}</div>${tableHtml([
      { h: 'Ardeyga', c: f => esc(S(f.sid).name) }, { h: 'Fasalka', c: f => esc(Cl(S(f.sid).classId).name) }, { h: 'Bisha', c: f => monthLabel(f.month) },
      { h: 'Qiyaasta', c: f => money(f.amount) }, { h: 'Xaalad', c: f => f.paid ? pill('La bixiyay', 'ok') : pill('Dhiman', 'bad') }, { h: 'Taariikhda', c: f => fmtDate(f.paidDate) },
      { h: '', cls: 'act', c: f => f.paid ? `<button class="btn ghost sm" data-act="feeUndo" data-id="${f.id}">Ka noqo</button>` : `<button class="btn primary sm" data-act="feePay" data-id="${f.id}">Diiwaangeli bixin</button>` }], rows, 'Biil lama helin.')}</div>
    <section class="card"><div class="card-head"><h2>Kharashaadka dugsiga</h2><button class="btn primary sm" data-act="expForm">${ico('plus')}Ku dar kharash</button></div>${tableHtml([
      { h: 'Taariikh', c: x => fmtDate(x.date) }, { h: 'Nooca', c: x => esc(x.cat) }, { h: 'Faahfaahin', c: x => esc(x.title) }, { h: 'Qiyaasta', c: x => `<b>${money(x.amount)}</b>` },
      { h: '', cls: 'act', c: x => `<button class="icon-btn danger" data-act="expDel" data-id="${x.id}" aria-label="Tirtir">${ico('trash')}</button>` }], db.expenses.slice().sort((a, b) => a.date < b.date ? 1 : -1), 'Kharash lama diiwaangelin.')}<p class="note">Wadarta kharashaadka: <b>${money(db.expenses.reduce((a, x) => a + x.amount, 0))}</b></p></section>`;
}
act('expForm', () => formModal({
  title: 'Ku dar kharash', submit: 'Kaydi', values: { cat: EXP_CATS[0], date: new Date().toISOString().slice(0, 10) },
  fields: [{ name: 'cat', label: 'Nooca', type: 'select', options: EXP_CATS.map(c => ({ v: c, l: c })) }, { name: 'date', label: 'Taariikhda', type: 'date', req: true },
    { name: 'title', label: 'Faahfaahin', req: true, full: true }, { name: 'amount', label: 'Qiyaasta ($)', type: 'number', req: true }],
  onSubmit: v => { const a = +v.amount; if (!(a > 0)) return 'Qiyaasta waa inay ka weyn tahay eber.'; db.expenses.push({ id: uid('x'), cat: v.cat, title: v.title, amount: a, date: v.date }); save(); drawPage(); toast('Kharashka waa la kaydiyay'); }
}));
act('expDel', el => confirmBox('Ma tirtirtaa kharashkan?', () => { db.expenses = db.expenses.filter(x => x.id !== el.dataset.id); save(); drawPage(); toast('Kharashka waa la tirtiray'); }));
act('feePay', el => { const f = by(db.fees, el.dataset.id); f.paid = true; f.paidDate = new Date().toISOString().slice(0, 10); save(); drawPage(); toast('Bixinta waa la diiwaangeliyay'); });
act('feeUndo', el => { const f = by(db.fees, el.dataset.id); f.paid = false; f.paidDate = ''; save(); drawPage(); toast('Bixinta waa la meel mariyay'); });
act('feeGen', () => {
  const opts = []; for (let y = 2026, m = 9; y < 2027 || m <= 6; m++) { if (m > 12) { m = 1; y++; } if (y === 2027 && m > 6) break; opts.push(`${y}-${String(m).padStart(2, '0')}`); }
  formModal({
    title: 'Samee biilasha bisha', submit: 'Samee',
    fields: [{ name: 'month', label: 'Bisha', type: 'select', full: true, options: opts.map(o => ({ v: o, l: monthLabel(o) })) }],
    values: { month: '2027-01' }, note: 'Ardey kasta oo firfircoon wuxuu helayaa biil cusub oo leh qiyaastii bishii hore.',
    onSubmit: v => {
      let n = 0;
      db.students.filter(s => s.status === 'Firfircoon').forEach(s => {
        if (db.fees.some(f => f.sid === s.id && f.month === v.month)) return;
        const last = feesOf(s.id).slice(-1)[0];
        db.fees.push({ id: uid('f'), sid: s.id, month: v.month, amount: last ? last.amount : 20, paid: false, paidDate: '' }); n++;
      });
      save(); drawPage(); toast(n ? `${n} biil ayaa la sameeyay` : 'Biilashaas horey ayay u jireen');
    }
  });
});

/* --- Xukumadda ardeyda (maamule) --- */
function govtCards(admin, meId) {
  return `<div class="cards-grid">${db.govt.map(g => {
    const s = S(g.studentId);
    return `<article class="card member${g.id === meId ? ' me' : ''}"><div class="member-top">${avatar(s.name, 'plum')}<div><h3>${esc(s.name)}</h3><p>${esc(Cl(s.classId).name)}</p></div>${g.id === meId ? pill('Adiga', 'warn') : ''}</div><div class="role-tag">${esc(g.role)}</div>${admin ? `<div class="card-act"><button class="btn ghost sm" data-act="gvForm" data-id="${g.id}">${ico('edit')}Wax ka beddel</button><button class="icon-btn danger" data-act="gvDel" data-id="${g.id}" aria-label="Tirtir">${ico('trash')}</button></div>` : `<ul class="duty">${g.duties.map(d => `<li>${esc(d)}</li>`).join('')}</ul>`}</article>`;
  }).join('')}</div>`;
}
function admGovt() {
  return pageHead('Xukumadda Ardeyda', `${db.govt.length} xubnood`, `<button class="btn primary" data-act="gvForm">${ico('plus')}Xubin cusub</button>`) + govtCards(true) +
    `<section class="card"><h2>Shaqooyinka xubnaha</h2>${dutiesTable()}</section>`;
}
function dutiesTable() {
  return tableHtml([{ h: 'Xilka', c: g => `<b>${esc(g.role)}</b>` }, { h: 'Xubinta', c: g => esc(S(g.studentId).name) },
    { h: 'Shaqooyinka', c: g => `<ul class="duty">${g.duties.map(d => `<li>${esc(d)}</li>`).join('')}</ul>` }], db.govt);
}
act('gvForm', el => {
  const g = el.dataset.id ? by(db.govt, el.dataset.id) : null;
  const taken = new Set(db.govt.map(x => x.studentId));
  formModal({
    title: g ? 'Wax ka beddel xubinta' : 'Xubin cusub', submit: g ? 'Kaydi' : 'Ku dar',
    fields: [{ name: 'studentId', label: 'Ardeyga', type: 'select', full: true, options: db.students.filter(s => (g && s.id === g.studentId) || !taken.has(s.id)).map(s => ({ v: s.id, l: `${s.name} (${Cl(s.classId).name.replace('Fasalka ', '')})` })) },
      { name: 'role', label: 'Xilka', req: true, full: true, ph: 'Tusaale: Masuulka Maktabadda' },
      { name: 'duties', label: 'Shaqooyinka (mid sadar kasta)', type: 'textarea', full: true, rows: 5 },
      { name: 'user', label: 'Magaca gelitaanka', req: true }, { name: 'pass', label: 'Furaha sirta ah', req: true }],
    values: g ? { ...g, duties: g.duties.join('\n') } : { pass: '1234', user: 'xukun' + (db.govt.length + 1) },
    onSubmit: v => {
      if (db.govt.some(x => x.user.toLowerCase() === v.user.toLowerCase() && (!g || x.id !== g.id))) return 'Magaca gelitaanka horey ayaa loo isticmaalay.';
      const rec = { studentId: v.studentId, role: v.role, duties: v.duties.split('\n').map(x => x.trim()).filter(Boolean), user: v.user, pass: v.pass };
      if (g) Object.assign(g, rec); else db.govt.push({ id: uid('g'), ...rec });
      save(); drawPage(); toast('Xubinta waa la kaydiyay');
    }
  });
});
act('gvDel', el => {
  const g = by(db.govt, el.dataset.id);
  confirmBox(`Ma ka saaraa <b>${esc(S(g.studentId).name)}</b> xukumadda ardeyda?`, () => { db.govt = db.govt.filter(x => x.id !== g.id); save(); drawPage(); toast('Xubinta waa laga saaray'); }, 'Ka saar');
});

/* --- Hawlgallada --- */
function admActivities() {
  const ev = db.events.slice().sort((a, b) => a.date < b.date ? 1 : -1);
  return pageHead('Hawlgallada', 'Tartamada, xafladaha iyo kooxaha ardeyda', `<button class="btn primary" data-act="evForm">${ico('plus')}Hawlgal cusub</button>`) +
    `<div class="card">${tableHtml([{ h: 'Hawlgalka', c: e => `<b>${esc(e.title)}</b>` }, { h: 'Nooca', c: e => pill(e.type, typeTone(e.type)) }, { h: 'Taariikhda', c: e => fmtDate(e.date) },
      { h: 'Ka qaybgalayaal', c: e => db.parts.filter(p => p.eventId === e.id).length },
      { h: '', cls: 'act', c: e => `<button class="btn ghost sm" data-act="evParts" data-id="${e.id}">Ardeyda</button><button class="icon-btn" data-act="evForm" data-id="${e.id}" aria-label="Wax ka beddel">${ico('edit')}</button><button class="icon-btn danger" data-act="evDel" data-id="${e.id}" aria-label="Tirtir">${ico('trash')}</button>` }], ev)}</div>`;
}
act('evForm', el => {
  const e = el.dataset.id ? by(db.events, el.dataset.id) : null;
  formModal({
    title: e ? 'Wax ka beddel hawlgalka' : 'Hawlgal cusub', submit: e ? 'Kaydi' : 'Ku dar',
    fields: [{ name: 'title', label: 'Magaca hawlgalka', req: true, full: true },
      { name: 'type', label: 'Nooca', type: 'select', options: ['Aqoon', 'Diin', 'Isboorti', 'Xaflad', 'Bulsho'].map(x => ({ v: x, l: x })) }, { name: 'date', label: 'Taariikhda', type: 'date', req: true }],
    values: e || { type: 'Aqoon' },
    onSubmit: v => { if (e) Object.assign(e, v); else db.events.push({ id: uid('ev'), ...v }); save(); drawPage(); toast('Hawlgalka waa la kaydiyay'); }
  });
});
act('evDel', el => {
  const e = by(db.events, el.dataset.id);
  confirmBox(`Ma tirtirtaa <b>${esc(e.title)}</b>?`, () => { db.events = db.events.filter(x => x.id !== e.id); db.parts = db.parts.filter(p => p.eventId !== e.id); save(); drawPage(); toast('Hawlgalka waa la tirtiray'); });
});
act('evParts', el => {
  const e = by(db.events, el.dataset.id), has = new Set(db.parts.filter(p => p.eventId === e.id).map(p => p.sid));
  openModal(`${modalHead(esc('Ka qaybgalayaasha: ' + e.title))}<form id="pf"><div class="checklist">${db.classes.map(c => `<fieldset><legend>${esc(c.name)}</legend>${classStudents(c.id).map(s => `<label class="check"><input type="checkbox" value="${s.id}"${has.has(s.id) ? ' checked' : ''}>${esc(s.name)}</label>`).join('')}</fieldset>`).join('')}</div><div class="modal-foot"><button type="button" class="btn ghost" data-act="closeModal">Jooji</button><button class="btn primary" type="submit">Kaydi</button></div></form>`, { wide: true });
  $('#pf').addEventListener('submit', ev => {
    ev.preventDefault();
    const keep = {}; db.parts.filter(p => p.eventId === e.id).forEach(p => { keep[p.sid] = p.role; });
    db.parts = db.parts.filter(p => p.eventId !== e.id);
    $$('#pf input:checked').forEach(i => db.parts.push({ eventId: e.id, sid: i.value, role: keep[i.value] || 'Ka qaybgale' }));
    save(); closeModal(); drawPage(); toast('Liiska waa la kaydiyay');
  });
});

/* --- Ogeysiisyada --- */
const AUD = { all: 'Dhammaan', teacher: 'Macalimiinta', parent: 'Waalidiinta', student: 'Ardeyda', govt: 'Xukumadda ardeyda' };
function admNotices() {
  const list = db.notices.slice().sort((a, b) => a.date < b.date ? 1 : -1);
  return pageHead('Ogeysiisyada', 'Fariimaha u socda macalimiinta, ardeyda iyo waalidiinta', `<button class="btn primary" data-act="noForm">${ico('plus')}Ogeysiis cusub</button>`) +
    `<div class="card"><ul class="notices wide">${list.map(x => `<li><div class="n-head"><b>${esc(x.title)}</b>${pill(AUD[x.aud], x.aud === 'all' ? 'info' : 'warn')}<button class="icon-btn danger" data-act="noDel" data-id="${x.id}" aria-label="Tirtir">${ico('trash')}</button></div><p>${esc(x.body)}</p><small>${fmtDate(x.date)}</small></li>`).join('') || '<li class="muted">Ogeysiis ma jiro.</li>'}</ul></div>`;
}
act('noForm', () => formModal({
  title: 'Ogeysiis cusub', submit: 'Daabac',
  fields: [{ name: 'title', label: 'Cinwaanka', req: true, full: true }, { name: 'body', label: 'Qoraalka', type: 'textarea', req: true, full: true },
    { name: 'aud', label: 'Loogu talagalay', type: 'select', full: true, options: Object.entries(AUD).map(([v, l]) => ({ v, l })) }],
  values: { aud: 'all' },
  onSubmit: v => { db.notices.push({ id: uid('n'), ...v, date: new Date().toISOString().slice(0, 10) }); save(); drawPage(); toast('Ogeysiiska waa la daabacay'); }
}));
act('noDel', el => confirmBox('Ma tirtirtaa ogeysiiskan?', () => { db.notices = db.notices.filter(x => x.id !== el.dataset.id); save(); drawPage(); toast('Ogeysiiska waa la tirtiray'); }));

/* --- Dejinta --- */
function admSettings() {
  const s = db.school;
  return pageHead('Dejinta', 'Macluumaadka dugsiga iyo amniga') +
    `<section class="card"><div class="card-head"><h2>Macluumaadka dugsiga</h2><button class="btn ghost sm" data-act="scForm">${ico('edit')}Wax ka beddel</button></div><dl class="kv"><div><dt>Magaca</dt><dd>${esc(s.name)}</dd></div><div><dt>Goobta</dt><dd>${esc(s.city)}</dd></div><div><dt>Taleefan</dt><dd>${esc(s.phone || '—')}</dd></div><div><dt>Sannad dugsiyeedka</dt><dd>${esc(s.year)}</dd></div><div><dt>La aasaasay</dt><dd>${esc(s.founded)}</dd></div></dl></section>
    <section class="card"><h2>Sawirka hore (Cover)</h2><p class="muted">Sawirka gadaasha ee bogga hore ee nidaamka. Dooro sawir cusub ama dib ugu celi kii hore.</p><div class="cover-prev">Nidaamka Maamulka Dugsiga</div><div class="cover-acts"><label class="btn file-btn">${ico('edit')}Upload cover<input type="file" id="coverFile" accept="image/*"></label>${s.cover ? '<button class="btn ghost" data-act="coverReset">Dib ugu celi kii hore</button>' : ''}</div><p class="muted" style="margin-top:10px">Sawir ballaaran (jiif ah) ayaa ugu wanaagsan.</p></section>
    <section class="card"><h2>Amniga</h2><p class="muted">Beddel furaha sirta ah ee akoonkaaga maamulka.</p><button class="btn ghost" data-act="pwForm">${ico('lock')}Beddel furaha</button></section>
    <section class="card"><h2>Xiriirka online</h2><p class="muted">${esc(typeof SYNC !== 'undefined' ? SYNC.msg : '')}</p>${typeof SYNC !== 'undefined' ? pill({ ok: 'Online', err: 'Cilad', wait: 'Waa la xirayaa', off: 'Offline' }[SYNC.state], { ok: 'ok', err: 'bad', wait: 'warn', off: 'info' }[SYNC.state]) : ''}</section>
    <section class="card"><h2>Xogta tijaabada</h2><p class="muted">Xogta hadda muuqata waa tijaabo, waxayna ku kaydsan tahay biraawsarkan. Waxaad dib ugu celin kartaa xogtii hore.</p><button class="btn danger" data-act="resetDb">Dib u celi xogta tijaabada</button></section>`;
}
act('scForm', () => formModal({
  title: 'Macluumaadka dugsiga', values: db.school,
  fields: [{ name: 'name', label: 'Magaca dugsiga', req: true, full: true }, { name: 'city', label: 'Goobta' }, { name: 'phone', label: 'Taleefan', type: 'tel' },
    { name: 'year', label: 'Sannad dugsiyeedka' }, { name: 'founded', label: 'Sannadka la aasaasay', type: 'number' }],
  onSubmit: v => { Object.assign(db.school, v); save(); drawPage(); toast('Macluumaadka waa la kaydiyay'); }
}));
act('pwForm', () => formModal({
  title: 'Beddel furaha sirta ah', submit: 'Beddel',
  fields: [{ name: 'old', label: 'Furaha hadda', type: 'password', req: true, full: true }, { name: 'nw', label: 'Furaha cusub (ugu yaraan 6 xaraf)', type: 'password', req: true, full: true }],
  onSubmit: v => {
    if (v.old !== A.user.pass) return 'Furaha hadda waa khalad.';
    if (v.nw.length < 6) return 'Furaha cusub waa inuu ugu yaraan 6 xaraf yahay.';
    A.user.pass = v.nw; save(); toast('Furaha waa la beddelay');
  }
}));
act('resetDb', () => confirmBox('Dhammaan isbeddellada aad samaysay ayaa lumi doona. Ma hubtaa?', () => { resetDB(); logout(); toast('Xogta tijaabada waa dib loo celiyay'); }, 'Dib u celi'));

/* --- Cover --- */
function applyCover() {
  const r = document.documentElement;
  if (db.school && db.school.cover) r.style.setProperty('--hero-img', 'url("' + db.school.cover + '")');
  else r.style.removeProperty('--hero-img');
}
document.addEventListener('change', e => {
  if (!e.target || e.target.id !== 'coverFile' || !e.target.files[0]) return;
  const f = e.target.files[0], rd = new FileReader();
  rd.onload = () => {
    const im = new Image();
    im.onload = () => {
      const k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      const data = c.toDataURL('image/jpeg', 0.8), old = db.school.cover;
      db.school.cover = data;
      try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (err) { db.school.cover = old; toast('Sawirku aad buu u weyn yahay, mid yar dooro'); return; }
      applyCover(); if (A.user) drawPage(); else drawHome(); toast('Cover-ka waa la beddelay');
    };
    im.onerror = () => toast('Faylkan sawir ma aha');
    im.src = rd.result;
  };
  rd.readAsDataURL(f);
});
act('coverReset', () => { delete db.school.cover; save(); applyCover(); if (A.user) drawPage(); else drawHome(); toast('Cover-kii hore waa la soo celiyay'); });

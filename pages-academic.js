/* --- Maamulka Waxbarashada: Fasallada, Qaybaha, Maaddooyinka, Jadwalka, Sanad-dugsiyeedka --- */
const AC_TABS = [['grades', 'Fasallada', 'classes'], ['sections', 'Qaybaha fasalka', 'list'], ['subjects', 'Maaddooyinka', 'book'], ['timetable', 'Jadwalka', 'cal'], ['year', 'Sanad-dugsiyeedka', 'trophy']];
const Gr = id => by(db.grades, id);
const curYear = () => db.years.find(y => y.current) || db.years[0];
const dOf = s => new Date(s + 'T00:00:00');

function admAcademic() {
  const tab = F('ac.t') || 'grades', body = { grades: acGrades, sections: acSections, subjects: acSubjects, timetable: acTimetable, year: acYear }[tab]();
  const y = curYear();
  return pageHead('Maamulka Waxbarashada', 'Habee fasallada, qaybaha, maaddooyinka, jadwalka iyo sanad-dugsiyeedka') +
    `<div class="tiles">${tile('Fasallada', db.grades.length, 'heerarka waxbarashada', 't-navy')}${tile('Qaybaha fasalka', db.classes.length, `${db.students.length} ardey`, 't-plum')}${tile('Maaddooyinka', db.subjects.length, `${db.teachers.length} macallin`, 't-teal')}${tile('Sanad-dugsiyeedka', esc(y ? y.name : '—'), 'sannadka hadda socda', 't-orange')}</div>
    <div class="tabs" role="tablist">${AC_TABS.map(t => `<button role="tab" class="tab${t[0] === tab ? ' on' : ''}" aria-selected="${t[0] === tab}" data-act="acTab" data-t="${t[0]}">${ico(t[2])}<span>${t[1]}</span></button>`).join('')}</div>${body}`;
}
act('acTab', el => { A.f['ac.t'] = el.dataset.t; drawPage(); });

/* 1. Fasallada */
function acGrades() {
  const lv = F('ac.l'), list = db.grades.filter(g => !lv || g.level === lv);
  const lvCards = `<div class="lv-row">${LEVELS.map(l => { const gs = db.grades.filter(g => g.level === l), n = db.classes.filter(c => c.level === l).reduce((a, c) => a + classStudents(c.id).length, 0); return `<div class="lv ${lvlTone(l)}"><b>${l}</b><span>${gs.length} fasal · ${n} ardey</span></div>`; }).join('')}</div>`;
  return lvCards + `<section class="card"><div class="card-head"><h2>Fasallada</h2><div class="card-tools">${sel('ac.l', [{ v: '', l: 'Dhammaan heerarka' }].concat(LEVELS.map(l => ({ v: l, l }))), 'Heerka')}<button class="btn primary sm" data-act="grForm">${ico('plus')}Fasal cusub</button></div></div>${tableHtml([
    { h: 'Fasalka', c: g => `<b>${esc(g.name)}</b>` }, { h: 'Heerka', c: g => pill(g.level, lvlTone(g.level)) },
    { h: 'Qaybaha', c: g => db.classes.filter(c => c.gradeId === g.id).map(c => `<span class="chip">${esc(c.section || '—')}</span>`).join(' ') || '<span class="muted">—</span>' },
    { h: 'Ardeyda', c: g => db.classes.filter(c => c.gradeId === g.id).reduce((n, c) => n + classStudents(c.id).length, 0) },
    { h: '', cls: 'act', c: g => `<button class="icon-btn" data-act="grForm" data-id="${g.id}" aria-label="Wax ka beddel">${ico('edit')}</button><button class="icon-btn danger" data-act="grDel" data-id="${g.id}" aria-label="Tirtir">${ico('trash')}</button>` }], list, 'Fasal lama diiwaangelin.')}</section>`;
}
act('grForm', el => {
  const g = el.dataset.id ? Gr(el.dataset.id) : null;
  formModal({
    title: g ? 'Wax ka beddel fasalka' : 'Fasal cusub', submit: g ? 'Kaydi' : 'Ku dar',
    fields: [{ name: 'name', label: 'Magaca fasalka', req: true, full: true, ph: 'Fasalka 11' }, { name: 'level', label: 'Heerka', type: 'select', full: true, options: LEVELS.map(l => ({ v: l, l })) }],
    values: g || { level: LEVELS[0] },
    onSubmit: v => {
      if (db.grades.some(x => x.name.toLowerCase() === v.name.toLowerCase() && (!g || x.id !== g.id))) return 'Fasalkan horey ayuu u jiray.';
      if (g) { Object.assign(g, v); db.classes.filter(c => c.gradeId === g.id).forEach(c => { c.name = g.name + c.section; c.level = g.level; }); }
      else db.grades.push({ id: uid('gr'), name: v.name, level: v.level });
      save(); drawPage(); toast('Fasalka waa la kaydiyay');
    }
  });
});
act('grDel', el => {
  const g = Gr(el.dataset.id);
  if (db.classes.some(c => c.gradeId === g.id)) { toast('Fasalkan qaybo ayaa ku jira. Marka hore tirtir qaybaha.'); return; }
  confirmBox(`Ma tirtirtaa <b>${esc(g.name)}</b>?`, () => { db.grades = db.grades.filter(x => x.id !== g.id); save(); drawPage(); toast('Fasalka waa la tirtiray'); });
});

/* 2. Qaybaha fasalka */
function acSections() {
  return `<section class="card"><div class="card-head"><h2>Qaybaha fasalka</h2><button class="btn primary sm" data-act="secForm">${ico('plus')}Qayb cusub</button></div>${tableHtml([
    { h: 'Qaybta', c: c => `<b>${esc(c.name)}</b>` }, { h: 'Fasalka', c: c => esc(Gr(c.gradeId) ? Gr(c.gradeId).name : '—') }, { h: 'Heerka', c: c => pill(c.level, lvlTone(c.level)) }, { h: 'Macalinka fasalka', c: c => esc(tName(c.teacherId)) },
    { h: 'Ardeyda', c: c => { const n = classStudents(c.id).length, cap = c.capacity || 30, pc = Math.min(100, Math.round(n / cap * 100)); return `<span class="cap"><b>${n}</b>/${cap}<span class="mini${pc >= 100 ? ' full' : ''}"><i style="width:${pc}%"></i></span></span>`; } },
    { h: '', cls: 'act', c: c => `<button class="icon-btn" data-act="secForm" data-id="${c.id}" aria-label="Wax ka beddel">${ico('edit')}</button><button class="icon-btn danger" data-act="secDel" data-id="${c.id}" aria-label="Tirtir">${ico('trash')}</button>` }],
    db.classes.slice().sort((a, b) => a.name.localeCompare(b.name, 'so', { numeric: true })), 'Qayb lama diiwaangelin.')}</section>`;
}
act('secForm', el => {
  const c = el.dataset.id ? Cl(el.dataset.id) : null;
  if (!db.grades.length) { toast('Marka hore ku dar fasal.'); return; }
  formModal({
    title: c ? 'Wax ka beddel qaybta' : 'Qayb cusub', submit: c ? 'Kaydi' : 'Ku dar',
    fields: [{ name: 'gradeId', label: 'Fasalka', type: 'select', options: db.grades.map(g => ({ v: g.id, l: g.name })) }, { name: 'section', label: 'Qaybta (xaraf)', req: true, ph: 'A' },
      { name: 'teacherId', label: 'Macalinka fasalka', type: 'select', options: [{ v: '', l: '—' }].concat(db.teachers.map(t => ({ v: t.id, l: t.name }))) }, { name: 'capacity', label: 'Awoodda (ardey)', type: 'number' }],
    values: c ? { gradeId: c.gradeId, section: c.section, teacherId: c.teacherId || '', capacity: c.capacity || 30 } : { gradeId: db.grades[0].id, capacity: 30 },
    onSubmit: v => {
      const sec = v.section.toUpperCase().slice(0, 3), cap = +v.capacity || 30, g = Gr(v.gradeId);
      if (db.classes.some(x => x.gradeId === g.id && x.section === sec && (!c || x.id !== c.id))) return 'Qaybtan horey ayay u jirtay.';
      const rec = { gradeId: g.id, section: sec, name: g.name + sec, level: g.level, teacherId: v.teacherId, capacity: cap };
      if (c) Object.assign(c, rec);
      else {
        const id = uid('c'), ci = db.classes.length;
        db.classes.push({ id, ...rec });
        db.tt[id] = DAYS.map((_, d) => [0, 1, 2, 3, 4, 5].map(p => db.subjects[(d * 6 + p + ci) % db.subjects.length].id));
      }
      save(); drawPage(); toast('Qaybta waa la kaydiyay');
    }
  });
});
act('secDel', el => {
  const c = Cl(el.dataset.id);
  if (classStudents(c.id).length) { toast('Qaybtan ardey ayaa ku jira. Marka hore ardeyda u wareeji qayb kale.'); return; }
  confirmBox(`Ma tirtirtaa <b>${esc(c.name)}</b>? Jadwalkeeda iyo imtixaanadeeda ayaa sidoo kale go.`, () => {
    db.exams.filter(e => e.classId === c.id).forEach(e => { delete db.marks[e.id]; });
    db.exams = db.exams.filter(e => e.classId !== c.id); delete db.tt[c.id];
    Object.values(db.attDays).forEach(day => { delete day[c.id]; });
    db.classes = db.classes.filter(x => x.id !== c.id); save(); drawPage(); toast('Qaybta waa la tirtiray');
  });
});

/* 3. Maaddooyinka */
function acSubjects() {
  return `<section class="card"><div class="card-head"><h2>Maaddooyinka</h2><button class="btn primary sm" data-act="suForm">${ico('plus')}Maado cusub</button></div>${tableHtml([
    { h: 'Maadada', c: s => `<b>${esc(s.name)}</b>` }, { h: 'Macallinka', c: s => esc(teacherOf(s.id) ? teacherOf(s.id).name : '—') },
    { h: 'Casharro todobaadkii', c: s => lessonsPerWeek(s.id) },
    { h: '', cls: 'act', c: s => `<button class="icon-btn" data-act="suForm" data-id="${s.id}" aria-label="Wax ka beddel">${ico('edit')}</button>` }], db.subjects)}</section>`;
}

/* 4. Jadwalka */
function acTimetable() {
  const c = F('tt.c') || db.classes[0].id;
  return `<div class="card"><div class="card-head"><h2>Jadwalka</h2></div><div class="toolbar">${sel('tt.c', clsOpts('').slice(1), 'Fasal')}</div>${ttGrid({ classId: c, edit: true })}<p class="note">Taabo xilli si aad maadada u beddesho. Maado kasta waxay leedahay midab u gaar ah.</p></div>`;
}

/* 5. Sanad-dugsiyeedka */
function acYear() {
  const y = curYear(), now = new Date(), tod = ymd(now);
  const prog = y ? Math.max(0, Math.min(100, Math.round((now - dOf(y.start)) / (dOf(y.end) - dOf(y.start)) * 100))) : 0;
  const st = t => tod < t.start ? pill('Soo socda', 'info') : tod > t.end ? pill('Dhammaaday', 'ok') : pill('Hadda socda', 'warn');
  return (y ? `<section class="card"><div class="card-head"><h2>Sanadka hadda socda · ${esc(y.name)}</h2>${pill('Hadda', 'ok')}</div>
    <p class="muted">${fmtDate(y.start)} – ${fmtDate(y.end)}</p><div class="meter" role="img" aria-label="Horumarka sannadka ${prog}%"><i style="width:${prog}%"></i></div><p class="meter-l"><b>${prog}%</b> sannadka ayaa la dhaafay</p>
    <div class="terms">${y.terms.map(t => `<div class="term"><b>${esc(t.name)}</b><span>${fmtDate(t.start)} – ${fmtDate(t.end)}</span>${st(t)}</div>`).join('')}</div></section>` : '') +
    `<section class="card"><div class="card-head"><h2>Dhammaan sannadaha</h2><button class="btn primary sm" data-act="yrForm">${ico('plus')}Sanad cusub</button></div>${tableHtml([
      { h: 'Sanadka', c: y => `<b>${esc(y.name)}</b>` }, { h: 'Bilow', c: y => fmtDate(y.start) }, { h: 'Dhammaad', c: y => fmtDate(y.end) }, { h: 'Xaalad', c: y => y.current ? pill('Hadda', 'ok') : pill('Hore', 'info') },
      { h: '', cls: 'act', c: y => `${y.current ? '' : `<button class="btn ghost sm" data-act="yrCur" data-id="${y.id}">Dhig mid hadda ah</button>`}<button class="icon-btn" data-act="yrForm" data-id="${y.id}" aria-label="Wax ka beddel">${ico('edit')}</button>${y.current ? '' : `<button class="icon-btn danger" data-act="yrDel" data-id="${y.id}" aria-label="Tirtir">${ico('trash')}</button>`}` }],
      db.years.slice().sort((a, b) => a.start < b.start ? 1 : -1))}</section>`;
}
act('yrForm', el => {
  const y = el.dataset.id ? by(db.years, el.dataset.id) : null;
  const last = db.years.slice().sort((a, b) => a.start < b.start ? 1 : -1)[0], ny = last ? +last.start.slice(0, 4) + 1 : new Date().getFullYear();
  const t = y ? y.terms : [{ start: ny + '-09-01', end: ny + '-12-31' }, { start: (ny + 1) + '-01-09', end: (ny + 1) + '-03-31' }, { start: (ny + 1) + '-04-12', end: (ny + 1) + '-06-30' }];
  const vals = y ? { name: y.name, start: y.start, end: y.end } : { name: `${ny}–${ny + 1}`, start: ny + '-09-01', end: (ny + 1) + '-06-30' };
  t.forEach((x, i) => { vals['t' + i + 's'] = x.start; vals['t' + i + 'e'] = x.end; });
  const tf = []; [0, 1, 2].forEach(i => { tf.push({ name: 't' + i + 's', label: `Term ${i + 1} · bilow`, type: 'date', req: true }, { name: 't' + i + 'e', label: `Term ${i + 1} · dhammaad`, type: 'date', req: true }); });
  formModal({
    title: y ? 'Wax ka beddel sannadka' : 'Sanad-dugsiyeed cusub', submit: y ? 'Kaydi' : 'Ku dar', values: vals,
    fields: [{ name: 'name', label: 'Magaca sannadka', req: true, full: true, ph: '2027–2028' }, { name: 'start', label: 'Bilow', type: 'date', req: true }, { name: 'end', label: 'Dhammaad', type: 'date', req: true }].concat(tf),
    onSubmit: v => {
      if (v.end <= v.start) return 'Taariikhda dhammaadku waa inay ka dambaysaa bilowga.';
      for (let i = 0; i < 3; i++) if (v['t' + i + 'e'] <= v['t' + i + 's']) return `Term ${i + 1}: dhammaadku waa inuu ka dambeeyaa bilowga.`;
      const terms = [0, 1, 2].map(i => ({ name: 'Term ' + (i + 1), start: v['t' + i + 's'], end: v['t' + i + 'e'] }));
      if (y) { Object.assign(y, { name: v.name, start: v.start, end: v.end, terms }); if (y.current) db.school.year = y.name; }
      else db.years.push({ id: uid('y'), name: v.name, start: v.start, end: v.end, current: false, terms });
      save(); drawPage(); toast('Sanadka waa la kaydiyay');
    }
  });
});
act('yrCur', el => {
  const y = by(db.years, el.dataset.id);
  confirmBox(`Ma ka dhigtaa <b>${esc(y.name)}</b> sannadka hadda socda?`, () => { db.years.forEach(x => { x.current = x.id === y.id; }); db.school.year = y.name; save(); drawPage(); toast('Sannadka hadda waa la beddelay'); }, 'Haa, dhig');
});
act('yrDel', el => {
  const y = by(db.years, el.dataset.id);
  confirmBox(`Ma tirtirtaa sannadka <b>${esc(y.name)}</b>?`, () => { db.years = db.years.filter(x => x.id !== y.id); save(); drawPage(); toast('Sannadka waa la tirtiray'); });
});

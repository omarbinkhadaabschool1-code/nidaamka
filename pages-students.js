/* --- Maamulka Ardayda: Diiwaangelinta, Xogta ardeyda, Waalidiinta, Kor u qaadista, Kaararka ID --- */
const SM_TABS = [['admissions', 'Diiwaangelinta', 'check'], ['profiles', 'Xogta ardeyda', 'grad'], ['parents', 'Waalidiinta', 'heart'], ['promotion', 'Kor u qaadista', 'trophy'], ['idcards', 'Kaararka ID', 'user']];
const gradeNum = g => +((/\d+/.exec(g ? g.name : '') || [0])[0]);

function admStudentMgmt() {
  const tab = F('sm.t') || 'admissions', body = { admissions: smAdmissions, profiles: smProfiles, parents: smParents, promotion: smPromotion, idcards: smIdCards }[tab]();
  const pend = db.admissions.filter(a => a.status === 'Sugaya').length, act_ = db.students.filter(s => s.status === 'Firfircoon').length;
  return pageHead('Maamulka Ardayda', 'Diiwaangelinta, xogta ardeyda, waalidiinta, kor u qaadista iyo kaararka ID') +
    `<div class="tiles">${tile('Ardeyda', db.students.length, `${act_} firfircoon`, 't-navy')}${tile('Waalidiinta', db.parents.length, 'waalid / masuul', 't-teal')}${tile('Codsiyo sugaya', pend, 'diiwaangelin la sugayo', pend ? 't-orange' : 't-ok')}${tile('Fasallada', db.classes.length, 'qaybood', 't-plum')}</div>
    <div class="tabs" role="tablist">${SM_TABS.map(t => `<button role="tab" class="tab${t[0] === tab ? ' on' : ''}" aria-selected="${t[0] === tab}" data-act="smTab" data-t="${t[0]}">${ico(t[2])}<span>${t[1]}</span></button>`).join('')}</div>${body}`;
}
act('smTab', el => { A.f['sm.t'] = el.dataset.t; drawPage(); });

/* ===== 1. Diiwaangelinta (Admissions) ===== */
const ADM_TONE = { 'Sugaya': 'warn', 'La diiwaangeliyay': 'ok', 'La diiday': 'bad' };
function smAdmissions() {
  const f = F('ad.s'), rows = db.admissions.filter(a => !f || a.status === f).slice().sort((a, b) => a.date < b.date ? 1 : -1);
  const n = st => db.admissions.filter(a => a.status === st).length;
  return `<div class="lv-row"><div class="lv warn"><b>${n('Sugaya')}</b><span>Codsiyo sugaya</span></div><div class="lv ok"><b>${n('La diiwaangeliyay')}</b><span>La diiwaangeliyay</span></div><div class="lv bad"><b>${n('La diiday')}</b><span>La diiday</span></div></div>
  <section class="card"><div class="card-head"><h2>Codsiyada diiwaangelinta</h2><div class="card-tools">${sel('ad.s', [{ v: '', l: 'Dhammaan xaaladaha' }, { v: 'Sugaya', l: 'Sugaya' }, { v: 'La diiwaangeliyay', l: 'La diiwaangeliyay' }, { v: 'La diiday', l: 'La diiday' }], 'Xaalad')}
    <button class="btn primary sm" data-act="adForm">${ico('plus')}Codsi cusub</button><button class="btn ghost sm" data-act="stForm">${ico('plus')}Ardey toos u diiwaangeli</button></div></div>${tableHtml([
      { h: 'Taariikh', c: a => fmtDate(a.date) }, { h: 'Ardeyga', c: a => `<span class="who">${avatar(a.name)}<span><b>${esc(a.name)}</b><small class="muted">${esc(a.gender)} · ${a.dob ? fmtDate(a.dob) : '—'}</small></span></span>` },
      { h: 'Fasalka la codsaday', c: a => esc(Gr(a.gradeId) ? Gr(a.gradeId).name : '—') }, { h: 'Waalidka', c: a => `${esc(a.pname)}<br><small class="muted">${esc(a.pphone || '')}</small>` },
      { h: 'Xaalad', c: a => pill(a.status, ADM_TONE[a.status] || 'info') + (a.studentId ? ` <span class="chip">${esc(a.studentId)}</span>` : '') },
      { h: '', cls: 'act', c: a => (a.status === 'Sugaya' ? `<button class="btn primary sm" data-act="adAccept" data-id="${a.id}">Aqbal</button><button class="btn ghost sm" data-act="adReject" data-id="${a.id}">Diid</button>` : '') + `<button class="icon-btn danger" data-act="adDel" data-id="${a.id}" aria-label="Tirtir">${ico('trash')}</button>` }], rows, 'Codsi lama helin.')}</section>`;
}
act('adForm', () => formModal({
  title: 'Codsi diiwaangelin cusub', submit: 'Kaydi codsiga',
  fields: [{ name: 'name', label: 'Magaca ardeyga oo dhan', req: true, full: true }, { name: 'gender', label: 'Jinsiga', type: 'select', options: [{ v: 'Lab', l: 'Lab' }, { v: 'Dheddig', l: 'Dheddig' }] },
    { name: 'dob', label: 'Taariikhda dhalashada', type: 'date' }, { name: 'gradeId', label: 'Fasalka la codsaday', type: 'select', full: true, options: db.grades.map(g => ({ v: g.id, l: g.name })) },
    { name: 'pname', label: 'Magaca waalidka', req: true }, { name: 'pphone', label: 'Taleefanka waalidka', type: 'tel' }],
  values: { gender: 'Lab', gradeId: db.grades[0] ? db.grades[0].id : '' },
  onSubmit: v => { db.admissions.push({ id: uid('ad'), ...v, date: ymd(new Date()), status: 'Sugaya' }); save(); drawPage(); toast('Codsiga waa la kaydiyay'); }
}));
act('adAccept', el => {
  const a = by(db.admissions, el.dataset.id), secs = db.classes.filter(c => c.gradeId === a.gradeId), all = secs.concat(db.classes.filter(c => c.gradeId !== a.gradeId));
  if (!all.length) { toast('Marka hore ku dar qayb fasal.'); return; }
  formModal({
    title: `Aqbal oo diiwaangeli · ${a.name}`, submit: 'Diiwaangeli ardeyga', values: { classId: all[0].id },
    fields: [{ name: 'classId', label: 'Qaybta fasalka loo meeleeyo', type: 'select', full: true, options: all.map(c => ({ v: c.id, l: `${c.name} (${classStudents(c.id).length}/${c.capacity || 30})` })) }],
    note: 'Ardeyga waxaa loo abuurayaa akoon (ID cusub + furaha 1234). Waalidka haddii taleefankiisa horey u jiray waa la isticmaalayaa, haddii kalena akoon cusub ayaa loo samaynayaa.',
    onSubmit: v => {
      let par = a.pphone ? db.parents.find(p => p.phone === a.pphone) : null;
      if (!par) { const n = db.parents.length + 1; let un = 'waalid' + n; while (db.parents.some(p => p.user === un)) un += 'x'; par = { id: uid('p'), name: a.pname, phone: a.pphone || '', relation: 'Aabbe', user: un, pass: '1234' }; db.parents.push(par); }
      const sid = 'S' + (Math.max(...db.students.map(x => +x.id.slice(1))) + 1);
      db.students.push({ id: sid, user: sid, pass: '1234', name: a.name, gender: a.gender, classId: v.classId, parentId: par.id, dob: a.dob, status: 'Firfircoon', admDate: ymd(new Date()) });
      a.status = 'La diiwaangeliyay'; a.studentId = sid; save(); drawPage(); toast(`Ardeyga waa la diiwaangeliyay. Akoon: ${sid} / 1234`);
    }
  });
});
act('adReject', el => confirmBox('Ma diidaa codsigan?', () => { by(db.admissions, el.dataset.id).status = 'La diiday'; save(); drawPage(); toast('Codsiga waa la diiday'); }, 'Diid'));
act('adDel', el => confirmBox('Ma tirtirtaa codsigan?', () => { db.admissions = db.admissions.filter(x => x.id !== el.dataset.id); save(); drawPage(); toast('Codsiga waa la tirtiray'); }));

/* ===== 2. Xogta ardeyda (Student Profiles) ===== */
function smProfiles() {
  const q = F('st.q').toLowerCase(), c = F('st.c'), st = F('st.s');
  const rows = db.students.filter(s => (!c || s.classId === c) && (!st || s.status === st) && (!q || s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q)));
  return `<section class="card"><div class="card-head"><h2>Xogta ardeyda <span class="muted" style="font-weight:500">(${rows.length})</span></h2><button class="btn primary sm" data-act="stForm">${ico('plus')}Ardey cusub</button></div>
    <div class="toolbar">${searchBox('st.q', 'Raadi magac ama ID')}${sel('st.c', clsOpts(), 'Fasal')}${sel('st.s', [{ v: '', l: 'Dhammaan xaaladaha' }, { v: 'Firfircoon', l: 'Firfircoon' }, { v: 'La joojiyay', l: 'La joojiyay' }, { v: 'Dhammeeyay', l: 'Dhammeeyay' }], 'Xaalad')}</div>${tableHtml([
      { h: 'ID', c: s => s.id }, { h: 'Magaca', c: s => `<span class="who">${avatar(s.name)}<button class="link" data-act="stView" data-id="${s.id}">${esc(s.name)}</button></span>` },
      { h: 'Fasalka', c: s => esc(Cl(s.classId) ? Cl(s.classId).name : '—') }, { h: 'Waalidka', c: s => esc(P(s.parentId) ? P(s.parentId).name : '—') },
      { h: 'Xaalad', c: s => pill(s.status, s.status === 'Firfircoon' ? 'ok' : s.status === 'Dhammeeyay' ? 'info' : 'warn') },
      { h: '', cls: 'act', c: s => `<button class="icon-btn" data-act="stForm" data-id="${s.id}" aria-label="Wax ka beddel">${ico('edit')}</button><button class="icon-btn danger" data-act="stDel" data-id="${s.id}" aria-label="Tirtir">${ico('trash')}</button>` }], rows, 'Ardey lama helin.')}</section>`;
}

/* ===== 3. Waalidiinta / Masuuliyiinta ===== */
function smParents() {
  const q = F('pa.q').toLowerCase();
  return `<section class="card"><div class="card-head"><h2>Waalidiinta / Masuuliyiinta</h2><button class="btn primary sm" data-act="paForm">${ico('plus')}Waalid cusub</button></div>
    <div class="toolbar">${searchBox('pa.q', 'Raadi waalid ama taleefan')}</div>${tableHtml([
      { h: 'Magaca', c: p => `<span class="who">${avatar(p.name, 'blue')}${esc(p.name)}</span>` }, { h: 'Xidhiidhka', c: p => esc(p.relation || 'Aabbe') }, { h: 'Taleefan', c: p => esc(p.phone) },
      { h: 'Carruurta', c: p => childrenOf(p.id).map(s => `<span class="chip">${esc(s.name.split(' ')[0])} · ${esc(Cl(s.classId) ? Cl(s.classId).name.replace('Fasalka ', '') : '—')}</span>`).join(' ') || '—' },
      { h: 'Magaca gelitaanka', c: p => `<code>${esc(p.user)}</code>` },
      { h: '', cls: 'act', c: p => `<button class="icon-btn" data-act="paForm" data-id="${p.id}" aria-label="Wax ka beddel">${ico('edit')}</button><button class="icon-btn danger" data-act="paDel" data-id="${p.id}" aria-label="Tirtir">${ico('trash')}</button>` }],
      db.parents.filter(p => !q || p.name.toLowerCase().includes(q) || (p.phone || '').includes(q)), 'Waalid lama helin.')}</section>`;
}

/* ===== 4. Kor u qaadista (Student Promotion) ===== */
function nextClassId(cid) {
  const c = Cl(cid), g = c && Gr(c.gradeId); if (!g) return '';
  const ng = db.grades.find(x => gradeNum(x) === gradeNum(g) + 1); if (!ng) return '';
  const secs = db.classes.filter(x => x.gradeId === ng.id); return (secs.find(x => x.section === c.section) || secs[0] || {}).id || '';
}
function smPromotion() {
  const cls = db.classes.slice().sort((a, b) => a.name.localeCompare(b.name, 'so', { numeric: true })), from = F('pr.f') || cls[0].id;
  if (!A.pr || A.pr.from !== from) { A.pr = { from, sel: {} }; A.f['pr.t'] = nextClassId(from) || 'grad'; classStudents(from).filter(s => s.status === 'Firfircoon').forEach(s => { A.pr.sel[s.id] = true; }); }
  const to = F('pr.t') || 'grad', sts = classStudents(from).filter(s => s.status === 'Firfircoon'), tc = Cl(to);
  const n = sts.filter(s => A.pr.sel[s.id]).length;
  const toOpts = cls.filter(c => c.id !== from).map(c => ({ v: c.id, l: `${c.name} (${classStudents(c.id).length}/${c.capacity || 30})` })).concat([{ v: 'grad', l: 'Dhammeeyay (ka baxay dugsiga)' }]);
  return `<section class="card"><div class="card-head"><h2>Kor u qaadista ardeyda</h2>${pill(db.school.year, 'info')}</div>
    <div class="pr-flow"><label class="field"><span>Ka socda</span>${sel('pr.f', cls.map(c => ({ v: c.id, l: c.name })), 'Ka socda')}</label><span class="pr-arrow">${ico('arrow')}</span><label class="field"><span>U wareeji</span>${sel('pr.t', toOpts, 'U wareeji')}</label></div>
    ${tc && classStudents(tc.id).length + n > (tc.capacity || 30) ? `<p class="note warn-note">Digniin: ${esc(tc.name)} waxay gaadhi doontaa ${classStudents(tc.id).length + n} ardey, awooddeeduna waa ${tc.capacity || 30}.</p>` : ''}
    <div class="at-list">${sts.length ? `<label class="at-row pr-row pr-head"><input type="checkbox" id="prAll" data-act="prAll" ${n === sts.length ? 'checked' : ''}><span><b>Dhammaan ardeyda (${sts.length})</b></span></label>` : ''}${sts.map(s => { const a = avgOf(s.id); return `<label class="at-row pr-row"><input type="checkbox" data-act="prTog" data-id="${s.id}" ${A.pr.sel[s.id] ? 'checked' : ''}><span class="who">${avatar(s.name)}<span><b>${esc(s.name)}</b><small class="muted">${s.id} · Celcelis ${a == null ? '—' : a + '%'}</small></span></span></label>`; }).join('') || '<div class="empty"><p>Fasalkan ardey firfircoon ma jiro.</p></div>'}</div>
    <div class="at-foot"><span class="muted" id="prCount">${n} ardey ayaa la doortay</span><button class="btn primary" data-act="prGo" ${n ? '' : 'disabled'}>Kor u qaad ${n} ardey</button></div></section>
  <section class="card"><h2>Taariikhda kor u qaadista</h2>${tableHtml([{ h: 'Taariikh', c: h => fmtDate(h.date) }, { h: 'Ka socda', c: h => esc(h.from) }, { h: 'U wareegay', c: h => esc(h.to) }, { h: 'Ardey', c: h => h.n }, { h: 'Sannad', c: h => esc(h.year) }],
    db.promos.slice().reverse().slice(0, 10), 'Weli kor u qaadis lama samayn.')}</section>`;
}
act('prTog', el => { A.pr.sel[el.dataset.id] = el.checked; prRefresh(); });
act('prAll', el => { classStudents(A.pr.from).filter(s => s.status === 'Firfircoon').forEach(s => { A.pr.sel[s.id] = el.checked; }); $$('input[data-act=prTog]').forEach(i => { i.checked = el.checked; }); prRefresh(); });
function prRefresh() {
  const sts = classStudents(A.pr.from).filter(s => s.status === 'Firfircoon'), n = sts.filter(s => A.pr.sel[s.id]).length;
  $('#prCount').textContent = `${n} ardey ayaa la doortay`; const b = $('[data-act=prGo]'); b.textContent = `Kor u qaad ${n} ardey`; b.disabled = !n;
  const all = $('#prAll'); if (all) all.checked = n === sts.length;
}
act('prGo', () => {
  const from = Cl(A.pr.from), to = F('pr.t') || 'grad', tc = Cl(to), ids = Object.keys(A.pr.sel).filter(k => A.pr.sel[k] && S(k) && S(k).classId === from.id);
  if (!ids.length) return;
  confirmBox(`Ma u wareejisaa <b>${ids.length}</b> ardey <b>${esc(from.name)}</b> una wareejisaa <b>${tc ? esc(tc.name) : 'Dhammeeyay'}</b>?`, () => {
    ids.forEach(id => { const s = S(id); if (tc) s.classId = tc.id; else s.status = 'Dhammeeyay'; });
    db.promos.push({ id: uid('pm'), date: ymd(new Date()), from: from.name, to: tc ? tc.name : 'Dhammeeyay', n: ids.length, year: db.school.year });
    A.pr = null; A.f['pr.t'] = ''; save(); drawPage(); toast(`${ids.length} ardey waa la kor qaaday`);
  }, 'Kor u qaad');
});

/* ===== 5. Kaararka ID (Student ID Cards) ===== */
function barcode(id) {
  let x = 0, out = ''; [...(id + '·OBK')].flatMap(ch => ch.charCodeAt(0).toString(2).padStart(8, '0').split('')).forEach((b, i) => { const w = b === '1' ? 2 : 1; if (i % 2 === 0) out += `<rect x="${x}" width="${w}" height="24"/>`; x += w; });
  return `<svg class="idc-bar" viewBox="0 0 ${x} 24" preserveAspectRatio="none" aria-hidden="true">${out}</svg>`;
}
function idCard(s) {
  const c = Cl(s.classId), y = curYear();
  return `<div class="idc-cell"><article class="idc" data-sid="${s.id}"><div class="idc-top"><img src="img/emblem.png" alt=""><div><b>Omar Bin Al-Khadaab</b><small>Primary &amp; Secondary School</small></div><em>KAARKA ARDEYGA</em></div>
    <div class="idc-body"><label class="idc-ph" title="Sawir geli">${s.photo ? `<img src="${s.photo}" alt="">` : `<span>${esc(initials(s.name))}</span>`}<input type="file" accept="image/*" data-idphoto="${s.id}"></label>
    <div class="idc-info"><h3>${esc(s.name)}</h3><dl><div><dt>ID</dt><dd>${esc(s.id)}</dd></div><div><dt>Fasal</dt><dd>${esc(c ? c.name.replace('Fasalka ', '') : '—')}</dd></div><div><dt>Jinsi</dt><dd>${esc(s.gender)}</dd></div><div><dt>Sannad</dt><dd>${esc(y ? y.name : db.school.year)}</dd></div></dl></div></div>
    <div class="idc-foot">${barcode(s.id)}<span>${esc(db.school.city)}</span></div></article><button class="btn ghost sm idc-one" data-act="idPrintOne" data-id="${s.id}">${ico('list')}Daabac kaarkan</button></div>`;
}
function smIdCards() {
  const q = F('id.q').toLowerCase(), c = F('id.c'), rows = db.students.filter(s => s.status === 'Firfircoon' && (!c || s.classId === c) && (!q || s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q)));
  return `<section class="card idc-wrap"><div class="card-head"><h2>Kaararka ID-ga ardeyda <span class="muted" style="font-weight:500">(${rows.length})</span></h2><button class="btn primary sm" data-act="idPrintAll" ${rows.length ? '' : 'disabled'}>${ico('list')}Daabac dhammaan</button></div>
    <div class="toolbar idc-tools">${searchBox('id.q', 'Raadi magac ama ID')}${sel('id.c', clsOpts(), 'Fasal')}</div><p class="note idc-tools">Taabo goobta sawirka ee kaarka si aad sawir ugu gesho ardeyga.</p>
    <div class="idc-grid">${rows.map(idCard).join('') || '<div class="empty"><p>Ardey lama helin.</p></div>'}</div></section>`;
}
function idPrint(one) {
  document.body.classList.add('pr-cards'); $$('.idc').forEach(x => x.classList.toggle('pr-me', !one || x.dataset.sid === one));
  document.body.classList.toggle('pr-one', !!one); setTimeout(() => window.print(), 50);
}
act('idPrintAll', () => idPrint(''));
act('idPrintOne', el => idPrint(el.dataset.id));
window.addEventListener('afterprint', () => { document.body.classList.remove('pr-cards', 'pr-one'); $$('.idc').forEach(x => x.classList.remove('pr-me')); });
document.addEventListener('change', e => {
  const sid = e.target && e.target.dataset && e.target.dataset.idphoto; if (!sid || !e.target.files[0]) return;
  const rd = new FileReader();
  rd.onload = () => {
    const im = new Image();
    im.onload = () => {
      const k = Math.min(1, 260 / Math.min(im.width, im.height)), w = Math.round(im.width * k), h = Math.round(im.height * k), c = document.createElement('canvas');
      c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h);
      const s = S(sid), old = s.photo; s.photo = c.toDataURL('image/jpeg', 0.82);
      try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (err) { s.photo = old; toast('Sawirku aad buu u weyn yahay'); return; }
      drawPage(); toast('Sawirka waa la kaydiyay');
    };
    im.onerror = () => toast('Faylkan sawir ma aha'); im.src = rd.result;
  };
  rd.readAsDataURL(e.target.files[0]);
});

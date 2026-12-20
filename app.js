'use strict';
const A = { role: null, user: null, page: null, childId: null, f: {} };

const ROLES = {
  admin: { name: 'Maamulka Sare', short: 'Maamule', icon: 'shield', tone: 'navy', desc: 'Maamulka guud ee dugsiga: ardeyda, macalimiinta, lacagaha, jadwalka iyo imtixaanada.',
    title: 'Gelitaanka Maamulka Sare', lead: 'Hubi oo maamul wax kasta oo dugsiga ku saabsan.', hint: ['admin', 'admin123'] },
  teacher: { name: 'Macalimiinta', short: 'Macallin', icon: 'teacher', tone: 'teal', desc: 'Jadwalkaaga, maadooyinka, fasallada iyo geynta dhibcaha imtixaanka.',
    title: 'Gelitaanka Macalimiinta', lead: 'Arag jadwalkaaga, fasalladaada oo geli dhibcaha imtixaanka.', hint: ['macalin1', '1234'] },
  govt: { name: 'Xukumadda Ardeyda', short: 'Xukumadda ardeyda', icon: 'govt', tone: 'plum', desc: 'Xubnaha xukumadda ardeyda iyo shaqooyinka xubin kasta.',
    title: 'Gelitaanka Xukumadda Ardeyda', lead: 'Eeg xubnaha xukumadda iyo shaqooyinkooda.', hint: ['xukun1', '1234'] },
  student: { name: 'Ardey', short: 'Ardey', icon: 'grad', tone: 'orange', desc: 'Xogtaada, imtixaanadaada, lacagahaaga iyo hawlgalladaada.',
    title: 'Gelitaanka Ardeyga', lead: 'Arag xogtaada, imtixaanadaada, lacagahaaga iyo activity-gaaga.', hint: ['S1001', '1234'] },
  parent: { name: 'Waalidiinta', short: 'Waalid', icon: 'heart', tone: 'blue', desc: 'La soco xogta ardeygaaga: dhibcaha, lacagaha iyo hawlgallada.',
    title: 'Gelitaanka Waalidiinta', lead: 'La soco horumarka ardeygaaga. Waxaad arki kartaa xogta ardeygaaga oo kaliya.', hint: ['waalid1', '1234'] }
};

const NAV = {
  admin: [['dashboard', 'Dashboard', 'home'], ['studentmgmt', 'Maamulka Ardayda', 'grad'], ['teachers', 'Macalimiinta', 'teacher'],
    ['academic', 'Maamulka Waxbarashada', 'classes'], ['attendance', 'Xaadiriska', 'check'], ['exams', 'Imtixaanada', 'exam'], ['fees', 'Lacagaha', 'money'],
    ['govt', 'Xukumadda Ardeyda', 'govt'], ['activities', 'Hawlgallada', 'trophy'], ['notices', 'Ogeysiisyada', 'bell'], ['settings', 'Dejinta', 'gear']],
  teacher: [['dashboard', 'Dashboard', 'home'], ['mytimetable', 'Jadwalkayga', 'cal'], ['mysubjects', 'Maadooyinkayga', 'book'], ['myclasses', 'Fasaladayda', 'classes'], ['attendance', 'Xaadiriska', 'check'], ['marks', 'Geli dhibcaha', 'exam']],
  govt: [['dashboard', 'Dashboard', 'home'], ['members', 'Xubnaha Xukumada', 'users'], ['duties', 'Shaqooyinka', 'list']],
  student: [['dashboard', 'Dashboard', 'home'], ['profile', 'Xogtayda', 'user'], ['results', 'Imtixaanadayda', 'exam'], ['fees', 'Lacagahayga', 'money'], ['activity', 'Activity-gayga', 'trophy'], ['timetable', 'Jadwalka', 'cal']],
  parent: [['dashboard', 'Dashboard', 'home'], ['profile', 'Xogta Ardeyga', 'user'], ['results', 'Imtixaanada', 'exam'], ['fees', 'Lacagaha', 'money'], ['activity', 'Activity', 'trophy'], ['timetable', 'Jadwalka', 'cal']]
};
const stPages = () => ({ dashboard: withChild(stDash), profile: withChild(stProfile), results: withChild(stResults), fees: withChild(stFees), activity: withChild(stActivity), timetable: withChild(stTimetable) });
const PAGES = {
  admin: { dashboard: admDash, studentmgmt: admStudentMgmt, teachers: admTeachers, academic: admAcademic, attendance: attPage, exams: admExams, fees: admFees, govt: admGovt, activities: admActivities, notices: admNotices, settings: admSettings },
  teacher: { dashboard: tcDash, mytimetable: tcTimetable, mysubjects: tcSubjects, myclasses: tcClasses, attendance: attPage, marks: tcMarks },
  govt: { dashboard: gvDash, members: gvMembers, duties: gvDuties },
  student: stPages(), parent: stPages()
};

function userName() {
  if (A.role === 'govt') return S(A.user.studentId).name;
  return A.user.name;
}

/* ===== Gelitaanka ===== */
function findUser(role, u, p) {
  const eq = x => String(x).toLowerCase() === u.trim().toLowerCase();
  const list = { admin: db.admins, teacher: db.teachers, govt: db.govt, student: db.students, parent: db.parents }[role] || [];
  return list.find(x => eq(x.user) && (p === null || x.pass === p));
}
function startSession(role, user) {
  A.role = role; A.user = user; A.page = 'dashboard'; A.f = {};
  A.childId = role === 'parent' ? (childrenOf(user.id)[0] || {}).id : null;
  try { sessionStorage.setItem('omar-sess', JSON.stringify({ role, user: user.user })); } catch (e) {}
}
function logout() {
  A.user = null; A.role = null; A.page = null;
  try { sessionStorage.removeItem('omar-sess'); } catch (e) {}
  closeModal();
  if (location.hash !== '#home') location.hash = 'home';
  drawHome();
}
act('logout', logout);
act('togglePw', el => {
  const i = $('#lg_p'); i.type = i.type === 'password' ? 'text' : 'password';
  el.setAttribute('aria-label', i.type === 'password' ? 'Muuji furaha' : 'Qari furaha');
});
act('fillDemo', el => { $('#lg_u').value = el.dataset.u; $('#lg_p').value = el.dataset.p; $('#lg_p').focus(); });
act('scrollPortals', () => { const p = $('#portals'); if (p) p.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
document.addEventListener('submit', e => {
  if (e.target.id !== 'loginForm') return;
  e.preventDefault();
  const role = e.target.dataset.role, u = $('#lg_u').value, p = $('#lg_p').value, err = $('#lgErr');
  if (!u.trim() || !p) { err.textContent = 'Geli magaca isticmaalaha iyo furaha sirta ah.'; return; }
  const user = findUser(role, u, p);
  if (!user) { err.textContent = 'Magaca ama furaha waa khalad. Isku day mar kale.'; $('#lg_p').select(); return; }
  startSession(role, user);
  location.hash = 'p-dashboard';
  drawApp();
});

/* ===== Bogga hore ===== */
function portalCard(href, r, extra = '') {
  return `<a class="portal tone-${r.tone}" href="${href}"><span class="portal-ico">${ico(r.icon)}</span><h3>${esc(r.name)}</h3><span class="portal-go">Gal ${ico('arrow')}</span></a>`;
}
function drawHome() {
  $('#app').innerHTML = `<div class="home">
  <header class="home-top"><img class="logo-full" src="img/logo-full.png" alt="Omar Bin Al-Khadaab Primary and Secondary School, Muqdisho Soomaaliya"><button class="btn primary" data-act="scrollPortals">Gal nidaamka ${ico('arrow')}</button></header>
  <section class="hero"><label class="btn cover-btn">${ico('edit')}Upload cover<input type="file" id="coverFile" accept="image/*"></label><div class="hero-in"><div class="hero-txt"><span class="eyebrow">${ico('pin')}Muqdisho, Soomaaliya · Aasaasan 1992</span><h1>Nidaamka Maamulka Dugsiga</h1><div class="hero-school"><b>Omar Bin Al-Khadaab</b><span>Primary &amp; Secondary School</span><span class="ar" lang="ar" dir="rtl">مدرسة عمر بن الخطاب الأساسية والثانوية</span></div><button class="btn accent lg" data-act="scrollPortals">Gal nidaamka ${ico('arrow')}</button></div>
  <div class="hero-emb"><div class="emb-stage"><div class="emb-disc"><img src="img/emblem.png" alt="Astaanta dugsiga Omar Bin Al-Khadaab"></div></div></div></div></section>
  <section class="portals" id="portals"><h2 class="sr">Dooro albaabka aad ka gelayso</h2>
  <div class="portal-grid">${portalCard('#login-admin', ROLES.admin)}${portalCard('#login-teacher', ROLES.teacher)}${portalCard('#ardeyda', { name: 'Ardeyda', icon: 'grad', tone: 'orange', desc: 'Xukumadda ardeyda ama akoonka ardeyga. Dooro midkood marka aad gasho.' })}${portalCard('#login-parent', ROLES.parent)}</div></section>
  <footer class="home-foot"><span>${esc(db.school.name)}</span><span>Muqdisho, Soomaaliya</span></footer></div>`;
  window.scrollTo(0, 0);
}
function drawStudentChoice() {
  $('#app').innerHTML = `<div class="home"><header class="home-top"><img class="logo-full" src="img/logo-full.png" alt="Omar Bin Al-Khadaab Primary and Secondary School"><a class="btn ghost" href="#home">${ico('back')}Bogga hore</a></header>
  <section class="portals choice"><div class="sec-head"><h2>Ardeyda</h2></div><div class="portal-grid two">${portalCard('#login-govt', ROLES.govt)}${portalCard('#login-student', ROLES.student)}</div></section></div>`;
  window.scrollTo(0, 0);
}
function drawLogin(role) {
  const r = ROLES[role], back = (role === 'govt' || role === 'student') ? '#ardeyda' : '#home';
  $('#app').innerHTML = `<div class="vip">
  <a class="vip-back" href="${back}">${ico('back')}Ku laabo</a>
  <div class="vip-card">
   <div class="vip-emb"><img src="img/emblem.png" alt="Astaanta dugsiga"></div>
   <div class="vip-school">Omar Bin Al-Khadaab</div>
   <div class="vip-sub">Primary &amp; Secondary School</div>
   <div class="vip-rule"><span></span><i>${ico(r.icon)}</i><span></span></div>
   <h1>${esc(r.title)}</h1>
   <form id="loginForm" data-role="${role}" novalidate>
    <div class="field"><label for="lg_u">Magaca isticmaalaha</label><div class="input-ico">${ico('user')}<input id="lg_u" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="Magaca gelitaanka"></div></div>
    <div class="field"><label for="lg_p">Furaha sirta ah</label><div class="input-ico">${ico('lock')}<input id="lg_p" type="password" autocomplete="current-password" placeholder="Furaha sirta ah"><button type="button" class="icon-btn" data-act="togglePw" aria-label="Muuji furaha">${ico('eye')}</button></div></div>
    <p class="form-err" id="lgErr" role="alert"></p>
    <button class="vip-btn" type="submit">Gal ${ico('arrow')}</button>
   </form>
   <button type="button" class="vip-demo" data-act="fillDemo" data-u="${r.hint[0]}" data-p="${r.hint[1]}">Akoon tijaabo</button>
  </div>
  <div class="vip-foot">${esc(db.school.name)} · ${esc(db.school.city)}</div></div>`;
  window.scrollTo(0, 0);
  const u = $('#lg_u'); if (u) u.focus();
}

/* ===== Qaabka nidaamka (dashboard) ===== */
function drawApp() {
  const nav = NAV[A.role], R = ROLES[A.role], nm = userName();
  if (!PAGES[A.role][A.page]) A.page = nav[0][0];
  $('#app').innerHTML = `<div class="shell"><aside class="side" id="side"><div class="side-brand"><span class="emb"><img src="img/emblem.png" alt=""></span><div><b>Omar Bin Al-Khadaab</b><small>${esc(R.name)}</small></div></div>
  <nav class="side-nav" aria-label="Menu-ga">${nav.map(([id, l, ic]) => `<button class="nav-item" data-act="nav" data-id="${id}">${ico(ic)}<span>${esc(l)}</span></button>`).join('')}</nav>
  <div class="side-foot"><div class="side-user">${avatar(nm, R.tone === 'navy' ? '' : R.tone)}<span><b>${esc(nm)}</b><small>${esc(R.short)}</small></span></div><button class="nav-item" data-act="logout">${ico('logout')}<span>Ka bax</span></button></div></aside>
  <div class="scrim" data-act="toggleNav"></div>
  <div class="main"><header class="top"><button class="icon-btn menu-btn" data-act="toggleNav" aria-label="Fur menu-ga">${ico('menu')}</button><div class="top-title"><small>${todaySo()}</small><span id="ptitle"></span></div>
  <div class="who-chip">${avatar(nm, R.tone === 'navy' ? '' : R.tone)}<span><b>${esc(nm)}</b><small>${esc(R.short)}</small></span></div>
  <button class="icon-btn" data-act="logout" aria-label="Ka bax">${ico('logout')}</button></header>
  <main id="content" class="content" tabindex="-1"></main></div></div>`;
  drawPage();
}
function drawPage(keep) {
  if (!A.user) return;
  const c = $('#content'); if (!c) return;
  const nav = NAV[A.role];
  if (!PAGES[A.role][A.page]) A.page = nav[0][0];
  const ae = document.activeElement, id = keep && ae && ae.id, pos = keep && ae ? ae.selectionStart : null;
  try { c.innerHTML = PAGES[A.role][A.page](); }
  catch (e) { console.error(e); c.innerHTML = '<div class="card"><div class="empty"><p>Cilad ayaa dhacday. Dib u cusboonaysii bogga.</p></div></div>'; }
  $$('.nav-item[data-id]').forEach(b => {
    const on = b.dataset.id === A.page; b.classList.toggle('on', on);
    if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  const item = nav.find(n => n[0] === A.page); $('#ptitle').textContent = item ? item[1] : '';
  if (id) { const n = document.getElementById(id); if (n) { n.focus(); if (pos != null && n.setSelectionRange) { try { n.setSelectionRange(pos, pos); } catch (e) {} } } }
}
function closeNav() { const s = $('.shell'); if (s) s.classList.remove('nav-open'); }
function go(page) {
  if (!PAGES[A.role][page]) return;
  A.page = page; A.f = {};
  try { location.hash = 'p-' + page; } catch (e) {}
  drawPage(); closeNav();
  const m = $('.main'); if (m) m.scrollTop = 0;
  const c = $('#content'); if (c) c.focus({ preventScroll: true });
}
act('nav', el => go(el.dataset.id));
act('toggleNav', () => { const s = $('.shell'); if (s) s.classList.toggle('nav-open'); });

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const f = ACTS[el.dataset.act];
  if (f) { e.preventDefault(); f(el, e); }
});
document.addEventListener('input', e => {
  const k = e.target.dataset && e.target.dataset.flt;
  if (k) { A.f[k] = e.target.value; drawPage(true); }
});

/* ===== Hagaha bogagga ===== */
function route() {
  const h = location.hash.slice(1);
  if (A.user) {
    if (!$('#content')) { drawApp(); return; }
    const p = h.startsWith('p-') ? h.slice(2) : '';
    if (p && PAGES[A.role][p] && p !== A.page) { A.page = p; A.f = {}; drawPage(); }
    return;
  }
  if (h.startsWith('login-') && ROLES[h.slice(6)]) drawLogin(h.slice(6));
  else if (h === 'ardeyda') drawStudentChoice();
  else drawHome();
}
window.addEventListener('hashchange', route);
(function init() {
  applyCover();
  try {
    const s = JSON.parse(sessionStorage.getItem('omar-sess') || 'null');
    if (s) { const u = findUser(s.role, s.user, null); if (u) { startSession(s.role, u); const h = location.hash.slice(1); if (h.startsWith('p-') && PAGES[s.role][h.slice(2)]) A.page = h.slice(2); } }
  } catch (e) {}
  if (A.user) drawApp(); else route();
})();

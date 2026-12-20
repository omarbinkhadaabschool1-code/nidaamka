'use strict';
/* Xogta tijaabada iyo kaydinta (localStorage). Xogtu waxay ku kaydsan tahay biraawsarkan kaliya. */
const MONTHS = ['Janaayo','Febraayo','Maarso','Abriil','Maajo','Juun','Luuliyo','Ogosto','Sebteembar','Oktoobar','Nofeembar','Diseembar'];
const DAYS = ['Sabti','Axad','Isniin','Talaado','Arbaco','Khamiis'];
const PERIODS = [
  { t: '07:30–08:15' }, { t: '08:15–09:00' }, { t: '09:00–09:45' },
  { brk: '09:45–10:15' },
  { t: '10:15–11:00' }, { t: '11:00–11:45' }, { t: '11:45–12:30' }
];
const EXAM_MID = 'Imtixaanka Dhexe';
const EXAM_FIN = 'Imtixaanka Dhamaadka';
const KEY = 'omar-school-v1';

function rng(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function seedDB() {
  const r = rng(2026);
  const rint = (a, b) => a + Math.floor(r() * (b - a + 1));
  const pad = n => String(n).padStart(2, '0');

  const subjects = ['Soomaali','Carabi','Ingiriisi','Xisaab','Sayniska','Tarbiyada Islaamka','Bulshada','Kombiyuutar']
    .map((name, i) => ({ id: 'sub' + (i + 1), name }));

  const tNames = ['Cabdiraxmaan Maxamed Cali','Axmed Cumar Warsame','Faadumo Cabdullaahi Nuur','Maxamuud Xasan Jaamac',
    'Hodan Cali Yuusuf','Ibraahin Sheekh Maxamed','Siciid Maxamed Faarax','Ayaan Maxamuud Dirir'];
  const teachers = tNames.map((name, i) => ({
    id: 't' + (i + 1), name, subjectId: subjects[i].id,
    phone: '+252 61 ' + rint(1000000, 9999999), user: 'macalin' + (i + 1), pass: '1234'
  }));

  const classes = ['5A','6A','7A','8A','9A','10A'].map((n, i) => ({
    id: 'c' + (i + 1), name: 'Fasalka ' + n, level: i < 2 ? 'Dugsiga Hoose' : i < 4 ? 'Dugsiga Dhexe' : 'Dugsiga Sare', teacherId: teachers[i].id
  }));

  const fathers = ['Cabdullaahi Xasan','Maxamed Cali','Axmed Jaamac','Yuusuf Nuur','Ismaaciil Warsame','Cumar Faarax','Xasan Dahir',
    'Cali Maxamuud','Bashiir Cabdi','Mustafe Ciise','Abdinuur Sheekh','Ibraahin Xirsi','Jaamac Ducaale','Maxamuud Gurxan',
    'Faarax Siciid','Nuur Axmed','Cabdiraxmaan Yaasiin','Siciid Warsame','Daahir Cabdi','Muuse Ismaaciil','Ciise Maxamed',
    'Khaliif Cumar','Xuseen Cali','Maxamed Nuur','Cabdulqaadir Jaamac','Aadan Yuusuf','Liibaan Faarax','Cismaan Maxamuud'];
  const parents = fathers.map((name, i) => ({
    id: 'p' + (i + 1), name, phone: '+252 ' + (i % 2 ? '61' : '90') + ' ' + rint(1000000, 9999999),
    user: 'waalid' + (i + 1), pass: '1234'
  }));

  const boys = ['Axmed','Maxamed','Cabdi','Yuusuf','Ismaaciil','Bilaal','Zakariye','Cumar','Xudeyfa','Ibraahin','Cali','Mahad','Khaalid','Cismaan','Abuukar','Maxamuud','Salmaan','Xamse'];
  const girls = ['Hodan','Ayaan','Sahra','Muuna','Ikraan','Faadumo','Maryan','Khadiija','Nimco','Asma','Sagal','Idil','Raxma','Amina','Najma','Fowsiya','Hibo','Sucaad'];
  const students = [], ability = {};
  for (let i = 0; i < 36; i++) {
    const ci = Math.floor(i / 6), pi = i < 28 ? i : i - 28, boy = i % 2 === 0;
    const first = (boy ? boys : girls)[i >> 1];
    const id = 'S' + (1001 + i);
    students.push({
      id, user: id, pass: '1234', name: first + ' ' + parents[pi].name, gender: boy ? 'Lab' : 'Dheddig',
      classId: classes[ci].id, parentId: parents[pi].id,
      dob: (2016 - ci - rint(0, 1)) + '-' + pad(rint(1, 12)) + '-' + pad(rint(1, 27)), status: 'Firfircoon'
    });
    ability[id] = rint(48, 96);
  }

  // Jadwalka: (xilli + fasal) % 8 => fasallo kala duwan waxay isla xilli yeelan maadooyin kala duwan
  const tt = {};
  classes.forEach((c, ci) => {
    tt[c.id] = DAYS.map((_, d) => [0, 1, 2, 3, 4, 5].map(p => subjects[(d * 6 + p + ci) % 8].id));
  });

  const exams = [], marks = {};
  let en = 0;
  classes.forEach(c => subjects.forEach((s, si) => {
    const mid = { id: 'e' + (++en), name: EXAM_MID, classId: c.id, subjectId: s.id, date: '2026-11-' + pad(8 + si), max: 100 };
    exams.push(mid);
    marks[mid.id] = {};
    students.filter(st => st.classId === c.id).forEach(st => {
      marks[mid.id][st.id] = Math.max(20, Math.min(100, Math.round(ability[st.id] + (r() - 0.5) * 26)));
    });
    exams.push({ id: 'e' + (++en), name: EXAM_FIN, classId: c.id, subjectId: s.id, date: '2026-12-' + pad(22 + si), max: 100 });
  }));

  const rate = [20, 22, 25, 28, 32, 35];
  const fees = [];
  students.forEach(st => {
    const ci = classes.findIndex(c => c.id === st.classId);
    ['2026-09', '2026-10', '2026-11', '2026-12'].forEach((m, mi) => {
      const p = [0.97, 0.95, 0.85, 0.55][mi];
      const paid = r() < p;
      fees.push({ id: 'f' + fees.length, sid: st.id, month: m, amount: rate[ci], paid, paidDate: paid ? m + '-' + pad(rint(3, 17)) : '' });
    });
  });

  const events = [
    { id: 'ev1', title: 'Nadiifinta Dugsiga', type: 'Bulsho', date: '2026-10-08' },
    { id: 'ev2', title: 'Kooxda Sayniska', type: 'Aqoon', date: '2026-10-20' },
    { id: 'ev3', title: 'Tartanka Quraanka', type: 'Diin', date: '2026-11-12' },
    { id: 'ev4', title: 'Ciyaaraha Isboortiga', type: 'Isboorti', date: '2026-11-28' },
    { id: 'ev5', title: 'Maalinta Dhaqanka', type: 'Xaflad', date: '2026-12-05' },
    { id: 'ev6', title: 'Tartanka Khudbadaha', type: 'Aqoon', date: '2026-12-10' },
    { id: 'ev7', title: 'Xaflada Gunnada', type: 'Xaflad', date: '2027-01-08' }
  ];
  const parts = [];
  const prl = ['Ka qaybgale', 'Ka qaybgale', 'Kooxda', 'Guuleystay'];
  students.forEach(st => {
    const n = rint(1, 3), used = new Set();
    while (used.size < n) used.add(rint(0, 5));
    used.forEach(ei => parts.push({ eventId: events[ei].id, sid: st.id, role: prl[rint(0, 3)] }));
  });
  const att = {};
  students.forEach(st => { att[st.id] = { total: 68, absent: rint(0, 8), late: rint(0, 5) }; });

  const duties = {
    'Madaxweynaha Ardeyda': ['Matalaa ardeyda kulamada dugsiga', 'Guddoomiyaa kulamada xukumadda', 'La xiriira maamulka iyo macalimiinta', 'Hubiyaa fulinta go\'aamada xukumadda'],
    'Ku xigeenka Madaxweynaha': ['Beddelaa madaxweynaha marka uusan joogin', 'Kormeeraa hawlaha guddiyada', 'Taageeraa qorshaha sannadka'],
    'Xoghayaha': ['Qoraa warbixinta kulamada', 'Hayaa diiwaanka xubnaha iyo go\'aamada', 'Diyaariyaa ajandaha kulamada'],
    'Xisaabiyaha': ['Hayaa xisaabaadka sanduuqa xukumadda', 'Diiwaangeliyaa ururinta iyo kharashka', 'Warbixiyaa xaaladda dhaqaalaha'],
    'Masuulka Anshaxa': ['Ilaaliyaa anshaxa ardeyda', 'Kormeeraa soo gelitaanka iyo ka bixitaanka', 'U gudbiyaa dhibaatooyinka maamulka'],
    'Masuulka Cayaaraha': ['Habeeyaa tartamada isboortiga', 'Abaabulaa kooxaha ciyaarta', 'Hubiyaa qalabka cayaaraha'],
    'Masuulka Nadaafadda': ['Kormeeraa nadiifinta fasallada iyo goobaha', 'Abaabulaa ololaha nadiifinta'],
    'Masuulka Akadeemiga': ['Taageeraa ardeyda dhibcaha hooseeya', 'Abaabulaa kooxaha waxbarasho', 'U gudbiyaa baahiyaha waxbarasho macalimiinta']
  };
  const gIdx = [31, 25, 32, 19, 26, 20, 33, 27];
  const govt = Object.keys(duties).map((role, i) => ({
    id: 'g' + (i + 1), studentId: students[gIdx[i]].id, role, duties: duties[role], user: 'xukun' + (i + 1), pass: '1234'
  }));

  const notices = [
    { id: 'n1', title: 'Imtixaanka Dhamaadka Term 1', body: 'Imtixaanku wuxuu bilaabmayaa 22 Diseembar 2026. Ardeydu waa inay keenaan kaarka ardeyga.', date: '2026-12-15', aud: 'all' },
    { id: 'n2', title: 'Kulanka Waalidiinta', body: 'Kulanka waalidiinta ee Term 1 waa 9 Janaayo 2027, saacadda 9:00 subaxnimo.', date: '2026-12-14', aud: 'parent' },
    { id: 'n3', title: 'Geynta dhibcaha', body: 'Macalimiintu waa inay dhibcaha imtixaanka geliyaan ka hor 29 Diseembar 2026.', date: '2026-12-12', aud: 'teacher' },
    { id: 'n4', title: 'Xaflada Gunnada', body: 'Xaflada gunnada ardeyda heer-sare ah waxay dhacaysaa 8 Janaayo 2027.', date: '2026-12-10', aud: 'all' },
    { id: 'n5', title: 'Kulanka Xukumadda', body: 'Xubnaha xukumadda ardeyda waxay kulmayaan Khamiista, saacadda 12:30.', date: '2026-12-09', aud: 'govt' }
  ];

  return {
    v: 1, seq: 1000,
    school: { name: 'Omar Bin Al-Khadaab Primary & Secondary School', city: 'Muqdisho, Soomaaliya', phone: '', year: '2026–2027', founded: 1992 },
    admins: [{ id: 'a1', name: 'Maamulaha Guud', user: 'admin', pass: 'admin123' }],
    subjects, teachers, classes, parents, students, tt, exams, marks, fees, events, parts, att, govt, notices, expenses: seedExpenses(), attDays: seedAttendance(students)
  };
}

const EXP_CATS = ['Mushaharka', 'Korontada iyo biyaha', 'Qalabka waxbarashada', 'Dayactirka', 'Gaadiidka', 'Kale'];
function seedExpenses() {
  const out = []; let n = 0;
  [['2026-09', 6], ['2026-10', 5], ['2026-11', 4], ['2026-12', 3]].forEach(([m, d]) => {
    [['Mushaharka', 'Mushaharka macalimiinta', 480], ['Korontada iyo biyaha', 'Biilasha korontada iyo biyaha', 55 + (n % 3) * 5], ['Qalabka waxbarashada', 'Buugaag, qalin iyo shaambado', 35 + (n % 2) * 20], ['Dayactirka', 'Dayactirka fasallada', 20 + (n % 4) * 8]].forEach(([c, t, a]) => {
      out.push({ id: 'x' + (++n), cat: c, title: t, amount: a, date: m + '-' + String(d).padStart(2, '0') });
    });
  });
  return out;
}
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
function seedAttendance(students) {
  let x = 20261219; const r = () => (x = (x * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const prop = {}; students.forEach(st => { prop[st.id] = 0.02 + r() * 0.1; });
  const out = [], now = new Date(), res = {};
  for (let i = 1; i <= 34; i++) {
    const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i); if (dt.getDay() === 5) continue;
    const day = {};
    students.forEach(st => { const v = r(); (day[st.classId] = day[st.classId] || {})[st.id] = v < prop[st.id] ? 'a' : v < prop[st.id] + 0.04 ? 'l' : 'p'; });
    res[ymd(dt)] = day;
  }
  return res;
}
function attStat(sid) {
  let t = 0, a = 0, l = 0;
  Object.values(db.attDays).forEach(day => Object.values(day).forEach(cl => { const v = cl[sid]; if (v) { t++; if (v === 'a') a++; else if (v === 'l') l++; } }));
  return { total: t, absent: a, late: l };
}
function seedYears() {
  return [
    { id: 'y1', name: '2025–2026', start: '2025-09-01', end: '2026-06-30', current: false, terms: [['Term 1', '2025-09-01', '2025-12-20'], ['Term 2', '2026-01-05', '2026-03-31'], ['Term 3', '2026-04-13', '2026-06-30']].map(t => ({ name: t[0], start: t[1], end: t[2] })) },
    { id: 'y2', name: '2026–2027', start: '2026-09-01', end: '2027-06-30', current: true, terms: [['Term 1', '2026-09-01', '2026-12-31'], ['Term 2', '2027-01-09', '2027-03-31'], ['Term 3', '2027-04-12', '2027-06-30']].map(t => ({ name: t[0], start: t[1], end: t[2] })) }
  ];
}
function seedAdmissions(d) {
  const day = n => { const t = new Date(); t.setDate(t.getDate() - n); return ymd(t); }, g = d.grades;
  const gid = i => (g[Math.min(i, g.length - 1)] || {}).id || '';
  return [
    { id: 'ad1', name: 'Maxamed Cabdi Nuur', gender: 'Lab', dob: '2016-03-14', gradeId: gid(0), pname: 'Cabdi Nuur Warsame', pphone: '+252 61 5512345', date: day(2), status: 'Sugaya' },
    { id: 'ad2', name: 'Sacdiyo Axmed Cali', gender: 'Dheddig', dob: '2014-08-02', gradeId: gid(2), pname: 'Axmed Cali Xasan', pphone: '+252 90 7734120', date: day(4), status: 'Sugaya' },
    { id: 'ad3', name: 'Zaynab Yuusuf Maxamuud', gender: 'Dheddig', dob: '2013-11-21', gradeId: gid(3), pname: 'Yuusuf Maxamuud Dirir', pphone: '+252 61 4408891', date: day(6), status: 'Sugaya' },
    { id: 'ad4', name: 'Cabdullaahi Faarax Siciid', gender: 'Lab', dob: '2009-05-30', gradeId: gid(5), pname: 'Faarax Siciid Ismaaciil', pphone: '+252 90 1102233', date: day(9), status: 'La diiday' }
  ];
}
const LEVELS = ['Dugsiga Hoose', 'Dugsiga Dhexe', 'Dugsiga Sare'];
const lvlTone = l => ({ 'Dugsiga Hoose': 'ok', 'Dugsiga Dhexe': 'info', 'Dugsiga Sare': 'warn' }[l] || 'info');
function fixLevel(x, numName) {
  if (LEVELS.includes(x.level)) return;
  const n = +((/\d+/.exec(numName) || [0])[0]);
  x.level = n && n <= 6 ? LEVELS[0] : n && n <= 8 ? LEVELS[1] : n ? LEVELS[2] : (x.level === 'Dugsi Sare' ? LEVELS[2] : LEVELS[0]);
}
function ensureAcademic(d) {
  if (!d.grades) d.grades = [];
  d.classes.forEach(c => {
    if (c.gradeId && d.grades.some(g => g.id === c.gradeId)) return;
    const m = /^(.*?\d+)\s*([A-Za-z]*)$/.exec(c.name) || [null, c.name, ''];
    let g = d.grades.find(x => x.name === m[1]);
    if (!g) { g = { id: 'gr' + (d.grades.length + 1), name: m[1], level: c.level || LEVELS[0] }; d.grades.push(g); }
    c.gradeId = g.id; c.section = m[2].toUpperCase(); if (!c.capacity) c.capacity = 30;
  });
  d.grades.forEach(g => fixLevel(g, g.name));
  d.classes.forEach(c => { const g = d.grades.find(x => x.id === c.gradeId); if (g) c.level = g.level; else fixLevel(c, c.name); });
  if (!d.years) d.years = seedYears();
  if (!d.promos) d.promos = [];
  if (!d.admissions) d.admissions = seedAdmissions(d);
  return d;
}
let db = load();
function load() {
  try { const s = localStorage.getItem(KEY); if (s) { const d = JSON.parse(s); if (d && d.v === 1) { if (!d.expenses) d.expenses = seedExpenses(); if (!d.attDays) d.attDays = seedAttendance(d.students); return ensureAcademic(d); } } } catch (e) {}
  return ensureAcademic(seedDB());
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }
function resetDB() { db = ensureAcademic(seedDB()); save(); if (typeof applyCover === "function") applyCover(); }
function uid(p) { return p + (++db.seq); }

const by = (arr, id) => arr.find(x => x.id === id);
const S = id => by(db.students, id);
const Cl = id => by(db.classes, id);
const Sub = id => by(db.subjects, id);
const T = id => by(db.teachers, id);
const P = id => by(db.parents, id);
const teacherOf = subId => db.teachers.find(t => t.subjectId === subId);
const classStudents = cid => db.students.filter(s => s.classId === cid);
const childrenOf = pid => db.students.filter(s => s.parentId === pid);

function resultsOf(sid) {
  const st = S(sid), out = [];
  db.exams.filter(e => e.classId === st.classId).forEach(e => {
    const m = db.marks[e.id] && db.marks[e.id][sid];
    if (m !== undefined && m !== null && m !== '') out.push({ exam: e, mark: +m });
  });
  return out;
}
const pct = (m, max) => Math.round(m / max * 100);
function avgOf(sid) {
  const r = resultsOf(sid);
  return r.length ? Math.round(r.reduce((a, x) => a + pct(x.mark, x.exam.max), 0) / r.length) : null;
}
const feesOf = sid => db.fees.filter(f => f.sid === sid).sort((a, b) => a.month < b.month ? -1 : 1);
const dueOf = sid => feesOf(sid).filter(f => !f.paid).reduce((a, f) => a + f.amount, 0);
function marksCount(examId) {
  const e = by(db.exams, examId), m = db.marks[examId] || {};
  const total = classStudents(e.classId).length;
  const got = classStudents(e.classId).filter(s => m[s.id] !== undefined && m[s.id] !== null && m[s.id] !== '').length;
  return { got, total };
}

'use strict';
const ICONS = {
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.8 0 4.5 1.9 4.5 5"/>',
  grad: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5"/><path d="M22 9v6"/>',
  teacher: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M12 16v4M8 20h8"/><path d="M7 9h6M7 12h3"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  classes: '<path d="M4 21V5l8-2 8 2v16"/><path d="M2 21h20"/><path d="M9 21v-5h6v5"/><path d="M9 9h2M13 9h2M9 12.5h2M13 12.5h2"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  exam: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 13l2 2 4-4"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.8"/><path d="M6 9.5v.01M18 14.5v.01"/>',
  govt: '<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8"/><path d="M3 21h18"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4v1a3 3 0 0 0 4 3M16 6h4v1a3 3 0 0 1-4 3"/><path d="M12 13v4M8.5 20h7M10 17h4"/>',
  bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15z"/><path d="M10 21h4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>',
  logout: '<path d="M9 4H5v16h4"/><path d="M16 8l4 4-4 4M20 12H9"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  book: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (n, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const ACTS = {};
const act = (n, f) => { ACTS[n] = f; };

function fmtDate(iso) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}
const monthLabel = ym => { const [y, m] = ym.split('-').map(Number); return `${MONTHS[m - 1]} ${y}`; };
const money = n => '$' + Number(n).toLocaleString('en-US');
const initials = n => n.split(' ').filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase();
const pill = (t, k = 'info') => `<span class="pill ${k}">${esc(t)}</span>`;
const gradeOf = p => p >= 90 ? 'A' : p >= 80 ? 'B' : p >= 70 ? 'C' : p >= 60 ? 'D' : p >= 50 ? 'E' : 'F';
function gradePill(p) {
  const g = gradeOf(p);
  return pill(g, g <= 'B' ? 'ok' : (g === 'C' || g === 'D') ? 'info' : g === 'E' ? 'warn' : 'bad');
}
const avatar = (name, tone = '') => `<span class="avatar ${tone}" aria-hidden="true">${esc(initials(name))}</span>`;

function pageHead(title, sub, actions = '') {
  return `<div class="page-head"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="page-actions">${actions}</div></div>`;
}

function tableHtml(cols, rows, empty = 'Xog lama helin.') {
  if (!rows.length) return `<div class="empty">${ico('search')}<p>${empty}</p></div>`;
  return `<div class="tablewrap"><table class="stack"><thead><tr>${cols.map(c => `<th${c.cls ? ` class="${c.cls}"` : ''}>${c.h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${cols.map(c => `<td${c.cls ? ` class="${c.cls}"` : ''} data-l="${esc(c.h)}">${c.c(r)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

/* ---------- Modal, foomka, xaqiijinta, toast ---------- */
const modalHead = t => `<div class="modal-head"><h3>${t}</h3><button class="icon-btn" data-act="closeModal" aria-label="Xidh">${ico('x')}</button></div>`;
function openModal(html, { wide = false } = {}) {
  closeModal();
  const back = document.createElement('div');
  back.className = 'modal-back'; back.id = 'modal';
  back.innerHTML = `<div class="modal${wide ? ' wide' : ''}" role="dialog" aria-modal="true">${html}</div>`;
  back.addEventListener('mousedown', e => { if (e.target === back) closeModal(); });
  document.body.appendChild(back);
  const f = back.querySelector('input,select,textarea');
  if (f) f.focus();
}
function closeModal() { const m = $('#modal'); if (m) m.remove(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
act('closeModal', closeModal);

function fieldHtml(f, v) {
  const id = 'f_' + f.name, val = v[f.name] != null ? v[f.name] : (f.value != null ? f.value : '');
  let inp;
  if (f.type === 'select') {
    inp = `<select id="${id}">${f.options.map(o => `<option value="${esc(o.v)}"${String(o.v) === String(val) ? ' selected' : ''}>${esc(o.l)}</option>`).join('')}</select>`;
  } else if (f.type === 'textarea') {
    inp = `<textarea id="${id}" rows="${f.rows || 4}" placeholder="${esc(f.ph || '')}">${esc(val)}</textarea>`;
  } else {
    inp = `<input id="${id}" type="${f.type || 'text'}" value="${esc(val)}" placeholder="${esc(f.ph || '')}" autocomplete="off"${f.min !== undefined ? ` min="${f.min}"` : ''}${f.max !== undefined ? ` max="${f.max}"` : ''}>`;
  }
  return `<div class="field${f.full ? ' full' : ''}"><label for="${id}">${esc(f.label)}${f.req ? ' <b>*</b>' : ''}</label>${inp}${f.hint ? `<small>${esc(f.hint)}</small>` : ''}</div>`;
}
function formModal({ title, fields, values = {}, submit = 'Kaydi', onSubmit, note }) {
  openModal(`${modalHead(esc(title))}<form id="mform" novalidate><div class="form-grid">${fields.map(f => fieldHtml(f, values)).join('')}</div>${note ? `<p class="note">${esc(note)}</p>` : ''}<p class="form-err" id="merr" role="alert"></p><div class="modal-foot"><button type="button" class="btn ghost" data-act="closeModal">Jooji</button><button class="btn primary" type="submit">${esc(submit)}</button></div></form>`);
  $('#mform').addEventListener('submit', e => {
    e.preventDefault();
    const vals = {};
    fields.forEach(f => { vals[f.name] = $('#f_' + f.name).value.trim(); });
    for (const f of fields) {
      if (f.req && !vals[f.name]) { $('#merr').textContent = 'Buuxi: ' + f.label; $('#f_' + f.name).focus(); return; }
    }
    const res = onSubmit(vals);
    if (typeof res === 'string') { $('#merr').textContent = res; return; }
    closeModal();
  });
}
function confirmBox(msg, yes, label = 'Tirtir') {
  openModal(`${modalHead('Ma hubtaa?')}<p class="confirm-msg">${msg}</p><div class="modal-foot"><button class="btn ghost" data-act="closeModal">Maya</button><button class="btn danger" id="cYes">${esc(label)}</button></div>`);
  $('#cYes').onclick = () => { closeModal(); yes(); };
}
let toastTimer;
function toast(msg) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

/* ---------- Jaantusyo fudud ---------- */
function hbars(items, unit = '') {
  const max = unit === '%' ? 100 : Math.max(1, ...items.map(i => i.v));
  return `<div class="hbars">${items.map(i => `<div class="hb"><span class="hb-l">${esc(i.l)}</span><span class="hb-t"><i style="width:${Math.max(3, i.v / max * 100)}%"></i></span><b>${i.v}${unit}</b></div>`).join('')}</div>`;
}
function stackBars(cols) {
  const max = Math.max(1, ...cols.map(c => c.paid + c.due));
  return `<div class="sbars">${cols.map(c => `<div class="sb" title="${esc(c.l)}: ${money(c.paid)} la bixiyay, ${money(c.due)} dhiman"><span class="sb-top">${Math.round(c.paid / Math.max(1, c.paid + c.due) * 100)}%</span><div class="sb-col"><i class="due" style="height:${c.due / max * 100}%"></i><i class="paid" style="height:${c.paid / max * 100}%"></i></div><span class="sb-l">${esc(c.l)}</span></div>`).join('')}</div><div class="legend"><span><i class="paid"></i>La bixiyay</span><span><i class="due"></i>Dhiman</span></div>`;
}

function todaySo() {
  const d = new Date(), wd = ['Axad', 'Isniin', 'Talaado', 'Arbaco', 'Khamiis', 'Jimce', 'Sabti'][d.getDay()];
  return `${wd}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}
function dashHero(title, sub) {
  const R = ROLES[A.role];
  return `<section class="dash-hero"><div class="dh-txt"><span class="dh-date">${ico('cal')}${todaySo()}</span><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}<span class="dh-role">${ico(R.icon)}${esc(R.name)}</span></div><div class="dh-emb"><img src="img/emblem.png" alt=""></div></section>`;
}

function pairBars(cols) {
  const max = Math.max(1, ...cols.flatMap(c => [c.a, c.b]));
  return `<div class="pbars">${cols.map(c => `<div class="pb"><div class="pb-cols"><span class="pb-v" style="height:${c.a / max * 100}%" title="${esc(c.l)}: Dakhli ${money(c.a)}"><em>${money(c.a)}</em></span><span class="pb-v out" style="height:${c.b / max * 100}%" title="${esc(c.l)}: Kharash ${money(c.b)}"><em>${money(c.b)}</em></span></div><span class="sb-l">${esc(c.l)}</span></div>`).join('')}</div><div class="legend"><span><i class="paid"></i>Dakhliga</span><span><i class="due"></i>Kharashaadka</span></div>`;
}

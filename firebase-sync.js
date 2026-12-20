/* Online sync: xogta nidaamka oo dhan waxaa lagu kaydiyaa Firebase Firestore (collection: school_data),
   si dadka oo dhan isla xogta u arkaan. Marka config la geliyo kaliya ayuu shaqeeyaa. */
const SYNC = { state: 'off', msg: 'Online lama xirin (xogtu waxay ku jirtaa browser-kan kaliya)' };
(function () {
  const cfg = window.FIREBASE_CONFIG; if (!cfg || !cfg.projectId) return;
  const TS = 'omar-sync-ts', CID = Math.random().toString(36).slice(2), CHUNK = 400000, VER = '10.12.2';
  let fs, col, timer = null, pushing = false, again = false;
  const set = (state, msg) => { SYNC.state = state; SYNC.msg = msg; if (typeof A !== 'undefined' && A.user && A.role === 'admin' && A.page === 'settings') drawPage(); };
  const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Lama soo gelin karo: ' + src)); document.head.appendChild(s); });

  async function push() {
    if (pushing) { again = true; return; } pushing = true;
    try {
      const str = JSON.stringify(db), n = Math.ceil(str.length / CHUNK) || 1, ts = Date.now();
      for (let i = 0; i < n; i++) await col.doc('c' + i).set({ d: str.slice(i * CHUNK, (i + 1) * CHUNK) });
      await col.doc('meta').set({ ts, n, by: CID });
      localStorage.setItem(TS, String(ts)); set('ok', 'Online · xogta waa la kaydiyay ' + new Date().toLocaleTimeString());
    } catch (e) { console.error(e); set('err', 'Cilad kaydinta online: ' + (e.message || e)); }
    pushing = false; if (again) { again = false; push(); }
  }
  async function pull(meta) {
    const parts = []; for (let i = 0; i < meta.n; i++) { const d = await col.doc('c' + i).get(); if (!d.exists) throw new Error('Xog ka maqan (c' + i + ')'); parts.push(d.data().d); }
    const nd = ensureAcademic(JSON.parse(parts.join('')));
    db = nd; try { localStorage.setItem(KEY, JSON.stringify(db)); localStorage.setItem(TS, String(meta.ts)); } catch (e) {}
    if (typeof A !== 'undefined' && A.user) { const u = findUser(A.role, A.user.user, null); if (u) { A.user = u; drawApp(); } else logout(); }
    else if (typeof route === 'function') route();
    set('ok', 'Online · xogta waa la cusboonaysiiyay ' + new Date().toLocaleTimeString());
  }

  const baseSave = save;
  save = function () { baseSave(); clearTimeout(timer); timer = setTimeout(() => { if (SYNC.state !== 'off') push(); }, 900); };

  (async () => {
    try {
      set('wait', 'Online: waa la xirayaa…');
      if (!window.firebase) { await load(`https://www.gstatic.com/firebasejs/${VER}/firebase-app-compat.js`); await load(`https://www.gstatic.com/firebasejs/${VER}/firebase-firestore-compat.js`); }
      firebase.initializeApp(cfg); fs = firebase.firestore(); col = fs.collection('school_data');
      const ref = col.doc('meta'), m = await ref.get(), lts = +localStorage.getItem(TS) || 0;
      if (m.exists && m.data().ts > lts) await pull(m.data());
      else { set('ok', 'Online · la xiriiriyay'); if (!m.exists || lts > m.data().ts) await push(); }
      ref.onSnapshot(s => { if (!s.exists) return; const d = s.data(); if (d.by === CID || d.ts <= (+localStorage.getItem(TS) || 0)) return; pull(d).catch(e => set('err', 'Cilad: ' + e.message)); });
    } catch (e) { console.error(e); set('err', 'Online lama xiri karo: ' + (e.message || e)); }
  })();
})();

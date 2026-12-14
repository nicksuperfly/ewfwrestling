/* ============================================================================
   BATCH 21 (Nicko, 2 Dec 2026)
   1. DEBUT TITLE SHOT: superstars who arrive from The Undertaker onwards (not Cena) get one shot at ANY title
   2. SUPERSTAR OF THE WEEK: weekly award, only when 5+ matches were played that week
   3. RIVALRY HISTORY CARD: pick two superstars, see their whole story
   4. PACING: at most one big post-match moment, with quiet matches in between (see the bottom)
   ========================================================================== */
(function () {
  if (window.__b21) return;
  window.__b21 = true;
  const U = () => window.ewf20Util || {};
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const byId = id => (U().byId ? U().byId(id) : null);
  const roster = () => (U().roster ? U().roster() : []);
  const lvl = () => (U().lvl ? U().lvl() : 1);
  const pk = (a, b) => [a, b].sort().join('|');
  const sfx = (f, v) => { try { const a = new Audio(f); a.volume = v == null ? 0.8 : v; a.play().catch(() => {}); } catch (e) {} };

  /* ==========================================================================
     1. DEBUT TITLE SHOT
     ========================================================================== */
  const TAKER = 'default-theundertaker', CENA = 'vault-johncena';
  const GIVEN_KEY = 'ewf_debut_shot_given';
  const DEFAULT_SUB = 'New superstar contract signed and ratified. Ready to compete in the EWF Main Event!';
  function debutEligible(w) {
    if (!w || !w.id || w.id === CENA || w.isCommissioner) return false;   // BATCH 27: Stephanie runs the show, she doesn't wrestle
    if ((LS.get(GIVEN_KEY, []) || []).includes(w.id)) return false;
    // from The Undertaker onwards: he arrives at Level 5, so anyone who arrives from then on counts
    return w.id === TAKER || lvl() >= 5;
  }
  function wrapWelcome() {
    const orig = window.openWelcomeInductionModal || (typeof openWelcomeInductionModal === 'function' ? openWelcomeInductionModal : null);
    if (typeof orig !== 'function' || orig.__b21) return;
    const w = function (wrestler) {
      const r = orig.apply(this, arguments);
      try {
        const sub = $('welcomeInductionSubtext');
        if (debutEligible(wrestler)) {
          const given = LS.get(GIVEN_KEY, []) || [];
          given.push(wrestler.id); LS.set(GIVEN_KEY, given);
          if (typeof grantContenderTitleShotLock === 'function') grantContenderTitleShotLock(wrestler.id);
          if (sub) sub.innerHTML = `${DEFAULT_SUB}<div style="margin-top:10px; padding:8px 10px; border:2px solid #ffd700; background:rgba(255,215,0,0.12); color:#ffd700; font-family:'Russo One',sans-serif; font-size:0.95rem; letter-spacing:0.5px;">🎟️ DEBUT TITLE SHOT! As a brand new superstar, ${esc(wrestler.name)} has earned a shot at ANY championship, even the World title! (One shot only)</div>`;
          try { if (U().histLog) U().histLog(`🎟️ DEBUT TITLE SHOT: brand new superstar ${wrestler.name.toUpperCase()} has earned a shot at ANY championship!`, 'feud'); } catch (e) {}
        } else if (sub) {
          sub.textContent = DEFAULT_SUB;
        }
      } catch (e) {}
      return r;
    };
    w.__b21 = true;
    window.openWelcomeInductionModal = w;
    try { openWelcomeInductionModal = w; } catch (e) {}
  }

  /* ==========================================================================
     2. SUPERSTAR OF THE WEEK
     ========================================================================== */
  const TALLY_KEY = 'ewf_week_tally', SOTW_KEY = 'ewf_sotw', SOTW_PEND = 'ewf_sotw_pending';
  const MIN_MATCHES = 5;
  function weekKey(d) {
    const x = new Date(d || Date.now());
    x.setHours(0, 0, 0, 0);
    const day = (x.getDay() + 6) % 7; // Monday = 0
    x.setDate(x.getDate() - day);
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  }
  function rollWeek() {
    const t = LS.get(TALLY_KEY, null);
    const now = weekKey();
    if (!t || !t.week) { LS.set(TALLY_KEY, { week: now, matches: 0, rec: {} }); return; }
    if (t.week === now) return;
    // a new week: award last week if enough was played, otherwise it's skipped
    if ((t.matches || 0) >= MIN_MATCHES) {
      const rows = Object.keys(t.rec || {}).map(id => ({ id, w: t.rec[id].w || 0, l: t.rec[id].l || 0 }))
        .filter(r => r.w > 0 && byId(r.id))
        .sort((a, b) => (b.w - a.w) || (a.l - b.l) || (Math.random() - 0.5));
      if (rows.length) {
        const best = rows[0];
        const pend = LS.get(SOTW_PEND, []) || [];
        pend.push({ week: t.week, id: best.id, w: best.w, l: best.l, matches: t.matches, runner: rows[1] ? rows[1].id : null });
        LS.set(SOTW_PEND, pend);
      }
    }
    LS.set(TALLY_KEY, { week: now, matches: 0, rec: {} });
  }
  function tallyMatch(h) {
    if (!h || h.type !== 'match' || !Array.isArray(h.pids) || !Array.isArray(h.wids) || !h.pids.length) return;
    rollWeek();
    const t = LS.get(TALLY_KEY, { week: weekKey(), matches: 0, rec: {} });
    t.matches = (t.matches || 0) + 1;
    t.rec = t.rec || {};
    h.pids.forEach(id => {
      const r = t.rec[id] || (t.rec[id] = { w: 0, l: 0 });
      if (h.wids.includes(id)) r.w++; else r.l++;
    });
    LS.set(TALLY_KEY, t);
  }
  function wrapHistory() {
    const orig = window.saveHistoryLog || (typeof saveHistoryLog === 'function' ? saveHistoryLog : null);
    if (typeof orig !== 'function' || orig.__b21) return;
    const w = function (text, type) {
      const before = (LS.get('main_event_history', []) || []).length;
      const r = orig.apply(this, arguments);
      try {
        if ((type || 'match') === 'match') {
          const hist = LS.get('main_event_history', []) || [];
          const h = hist[0];
          if (h && h.text === text && (hist.length > before || before >= 500)) {
            h.ts = Date.now();
            LS.set('main_event_history', hist);
            tallyMatch(h);
          }
        }
      } catch (e) {}
      return r;
    };
    w.__b21 = true;
    window.saveHistoryLog = w;
    try { saveHistoryLog = w; } catch (e) {}
  }
  let sotwFree = 0;
  function sotwTick() {
    rollWeek();
    const pend = LS.get(SOTW_PEND, []) || [];
    if (!pend.length) return;
    if (window.activeShowSession || (U().busy && U().busy())) { sotwFree = 0; return; }
    if (++sotwFree < 3) return;
    sotwFree = 0;
    const c = pend.shift();
    LS.set(SOTW_PEND, pend);
    playSotw(c);
  }
  function weekLabel(k) {
    try { const d = new Date(k + 'T00:00:00'); return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }); } catch (e) { return k; }
  }
  function playSotw(c) {
    const P = window.EWFP, w = byId(c.id);
    if (!P || !P._scene || !w) return;
    const list = LS.get(SOTW_KEY, []) || [];
    list.push({ week: c.week, id: c.id, w: c.w, l: c.l });
    LS.set(SOTW_KEY, list);
    const times = list.filter(x => x.id === c.id).length;
    try { if (typeof addXP === 'function') addXP(100, 'Superstar of the Week'); } catch (e) {}
    try { if (U().histLog) U().histLog(`⭐ SUPERSTAR OF THE WEEK: ${w.name.toUpperCase()} (${c.w} win${c.w === 1 ? '' : 's'}, ${c.l} loss${c.l === 1 ? '' : 'es'})${times > 1 ? `, award number ${times}!` : '!'}`, 'feud'); } catch (e) {}
    try { if (typeof stopBGMForAction === 'function') stopBGMForAction(); } catch (e) {}
    sfx('hof_fanfare.mp3', 0.8);
    P._scene({
      bg: 'show_bg.png', title: '⭐ SUPERSTAR OF THE WEEK', titleBg: 'linear-gradient(180deg,#ffd700,#8a6d00)', comm: false, center: w,
      text: `The week of <b>${esc(weekLabel(c.week))}</b>: ${c.matches} matches, and nobody was better than <b style="color:#ffd700">${esc(w.name)}</b>!<br>
        <b>${c.w} win${c.w === 1 ? '' : 's'}</b>, ${c.l} loss${c.l === 1 ? '' : 'es'}.${times > 1 ? ` That's <b>${times}</b> Superstar of the Week awards!` : ''}<br>
        <span style="font-size:.85em; color:#ccc;">⭐ It goes in the Hall of Records.</span>`,
      buttons: [{ label: '⭐ WHAT A WEEK!', cls: 'gold', fn: () => { try { P._closeScene(); } catch (e) {} try { if (typeof resumeBGM === 'function') resumeBGM(); } catch (e) {} } }]
    });
  }

  /* ==========================================================================
     3. RIVALRY HISTORY CARD
     ========================================================================== */
  function ensureStyles() {
    if ($('ewf21-styles')) return;
    const st = document.createElement('style');
    st.id = 'ewf21-styles';
    st.textContent = `
      #ewf21Riv { position: fixed; inset: 0; z-index: 2147483100; background: rgba(4,4,10,.94); display: flex; align-items: center; justify-content: center; font-family: 'Inter', sans-serif; }
      #ewf21Riv .box { width: min(96vw, 980px); max-height: 94vh; overflow-y: auto; background: linear-gradient(180deg,#151020,#0a0a12); border: 2px solid #ffd700; box-shadow: 0 0 40px rgba(255,215,0,.25); padding: 16px 18px; color: #fff; box-sizing: border-box; }
      #ewf21Riv h2 { font-family: 'Russo One', sans-serif; text-align: center; color: #ffd700; margin: 0 0 10px; font-size: clamp(1.1rem, 3vw, 1.6rem); letter-spacing: 1px; }
      #ewf21Riv .pick { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 6px 0 12px; }
      #ewf21Riv .pick button { width: 58px; padding: 2px; background: #111; border: 2px solid #333; cursor: pointer; color: #fff; font-size: .55rem; line-height: 1.1; }
      #ewf21Riv .pick button img { width: 100%; height: 50px; object-fit: cover; object-position: top; display: block; }
      #ewf21Riv .pick button.a { border-color: #e53935; box-shadow: 0 0 10px #e53935; }
      #ewf21Riv .pick button.b { border-color: #1e88e5; box-shadow: 0 0 10px #1e88e5; }
      #ewf21Riv .vs { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 10px; }
      #ewf21Riv .side { text-align: center; }
      #ewf21Riv .side img { width: min(26vw, 170px); height: min(26vw, 170px); object-fit: cover; object-position: top; border: 3px solid #e53935; }
      #ewf21Riv .side.b img { border-color: #1e88e5; }
      #ewf21Riv .side .nm { font-family: 'Russo One', sans-serif; margin-top: 4px; }
      #ewf21Riv .side .big { font-family: 'Russo One', sans-serif; font-size: clamp(2rem, 6vw, 3.4rem); color: #ffd700; line-height: 1; }
      #ewf21Riv .mid { text-align: center; font-family: 'Russo One', sans-serif; }
      #ewf21Riv .mid .v { font-size: 2rem; color: #ffd700; }
      #ewf21Riv .rname { text-align: center; font-family: 'Russo One', sans-serif; color: #ffd700; font-size: clamp(1rem, 2.6vw, 1.4rem); margin: 10px 0 4px; text-shadow: 0 0 10px rgba(255,215,0,.5); }
      #ewf21Riv .facts { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin: 10px 0; }
      #ewf21Riv .facts div { background: rgba(255,255,255,.06); border: 1px solid #444; padding: 6px 10px; font-size: .82rem; }
      #ewf21Riv .facts b { color: #ffd700; }
      #ewf21Riv .log { margin-top: 8px; font-size: .78rem; color: #ccc; }
      #ewf21Riv .log div { padding: 4px 0; border-bottom: 1px solid #2a2a2a; }
      #ewf21Riv .close { display: block; margin: 12px auto 0; }
      #ewf21Riv .hint { text-align: center; color: #aaa; font-size: .8rem; }
    `;
    document.head.appendChild(st);
  }
  let selA = null, selB = null;
  function openRivalryHistory(a, b) {
    ensureStyles();
    selA = a || null; selB = b || null;
    let ov = $('ewf21Riv');
    if (!ov) { ov = document.createElement('div'); ov.id = 'ewf21Riv'; document.body.appendChild(ov); }
    renderRiv();
  }
  function closeRiv() { const ov = $('ewf21Riv'); if (ov) ov.remove(); }
  // matches where the two were OPPONENTS (tag partners on the same side don't count)
  function meetingsOf(a, b) {
    const A = byId(a), B = byId(b);
    if (!A || !B) return [];
    const nA = A.name.toUpperCase(), nB = B.name.toUpperCase();
    const out = [];
    (LS.get('main_event_history', []) || []).forEach(h => {
      if (!h || !h.text || h.type !== 'match') return;
      const t = h.text.toUpperCase();
      const isTeam = /TAG MATCH|HANDICAP/.test(t);
      if (Array.isArray(h.pids) && Array.isArray(h.wids)) {
        if (!h.pids.includes(a) || !h.pids.includes(b)) return;
        const wa = h.wids.includes(a), wb = h.wids.includes(b);
        if (wa && wb) return;
        if (isTeam && !wa && !wb) return;
        out.push({ h, win: wa ? a : wb ? b : null });
        return;
      }
      if (!t.includes(' DEF. ') || !t.includes(nA) || !t.includes(nB)) return;
      const [win, lose] = t.split(' DEF. ');
      const wa = win.includes(nA), wb = win.includes(nB);
      if (wa && wb) return;
      if (isTeam && !wa && !wb) return;
      out.push({ h, win: wa ? a : wb ? b : null });
    });
    return out;
  }
  function renderRiv() {
    const ov = $('ewf21Riv');
    if (!ov) return;
    const ws = roster();
    const pickHtml = ws.map(w => `<button type="button" data-id="${esc(w.id)}" class="${w.id === selA ? 'a' : w.id === selB ? 'b' : ''}"><img src="${esc(w.image)}" alt="">${esc(w.name)}</button>`).join('');
    let body = `<div class="hint">Tap two superstars to see their whole story.</div>`;
    const A = byId(selA), B = byId(selB);
    if (A && B) {
      const meets = meetingsOf(A.id, B.id);
      const h2h = { count: meets.length, winsA: meets.filter(m => m.win === A.id).length, winsB: meets.filter(m => m.win === B.id).length };
      const counts = LS.get('ewf_rivalry_counts', {}) || {};
      const settled = counts[pk(A.id, B.id)] || 0;
      const nm = (LS.get('ewf_rivalry_names', {}) || {})[pk(A.id, B.id)];
      const trophy = (LS.get('ewf_rivalry_trophies', []) || []).some(t => pk(t.a, t.b) === pk(A.id, B.id));
      const hof = (LS.get('ewf_hof_rivalries', []) || []).some(t => pk(t.a, t.b) === pk(A.id, B.id));
      const n = settled % 6;   // BATCH 27: milestones at 2 / 4 / 6 wars (was 3 / 5 / 10)
      const next = n < 2 ? [2 - n, 'CLASSIC RIVALRY'] : n < 4 ? [4 - n, 'LEGENDARY RIVALRY'] : [6 - n, 'GREATEST OF ALL TIME'];
      let now = 'Nothing going on right now';
      try {
        const riv = (getRivalries() || []).find(r => r && pk(r.w1, r.w2) === pk(A.id, B.id));
        if (riv) now = riv.heat === 3 ? '💀 BLOOD FEUD right now!' : riv.heat === 2 ? '🔥🔥 Feud boiling right now' : '🔥 Feud simmering right now';
        else if (typeof areInSameAlliance === 'function' && areInSameAlliance(A.id, B.id)) now = '🤝 Tag team partners';
        else if (window.EWFP && window.EWFP.load) {
          const rel = (window.EWFP.load().rel || {})[pk(A.id, B.id)];
          if (rel && rel.t) now = rel.t === 'badblood' ? '💢 Bad blood' : rel.t === 'respect' ? '🤝 Respect each other' : rel.t === 'mates' ? '😄 Mates' : now;
        }
      } catch (e) {}
      const titles = meets.filter(m => /TITLE|CHAMPION/i.test(m.h.text)).length;
      const last = meets.slice(0, 6).map(m => m.h).map(h => `<div>${h.time ? esc(h.time) + ' · ' : ''}${esc(String(h.text).replace(/\(Time:[^)]*\)|\(\d\d:\d\d\)/g, '').trim())}</div>`).join('');
      const lead = h2h.winsA > h2h.winsB ? `${esc(A.name)} leads` : h2h.winsB > h2h.winsA ? `${esc(B.name)} leads` : (h2h.count ? 'All square!' : 'Never fought... yet');
      body = `
        <div class="rname">${nm ? `🔥 "${esc(nm)}"` : '<span style="color:#888; font-size:.85em;">No rivalry name yet</span>'}</div>
        <div class="vs">
          <div class="side a"><img src="${esc(A.image)}" alt=""><div class="nm">${esc(A.name)}</div><div class="big">${h2h.winsA}</div><div style="font-size:.75rem; color:#aaa;">WINS</div></div>
          <div class="mid"><div class="v">VS</div><div style="font-size:.8rem; color:#ccc; margin-top:6px;">${h2h.count} meeting${h2h.count === 1 ? '' : 's'}</div><div style="font-size:.8rem; color:#ffd700;">${lead}</div></div>
          <div class="side b"><img src="${esc(B.image)}" alt=""><div class="nm">${esc(B.name)}</div><div class="big">${h2h.winsB}</div><div style="font-size:.75rem; color:#aaa;">WINS</div></div>
        </div>
        <div class="facts">
          <div>⚔️ Feuds settled: <b>${settled}</b></div>
          <div>🎯 Next: <b>${next[1]}</b> in ${next[0]} more feud${next[0] === 1 ? '' : 's'}</div>
          ${titles ? `<div>🏆 Title fights: <b>${titles}</b></div>` : ''}
          ${trophy ? `<div>🏆 <b>Legendary Rivalry</b> trophy</div>` : ''}
          ${hof ? `<div>👑 In the <b>Hall of Fame</b></div>` : ''}
          <div>📍 ${now}</div>
        </div>
        ${last ? `<div class="log"><div style="color:#ffd700; font-family:'Russo One',sans-serif;">LATEST MEETINGS</div>${last}</div>` : ''}`;
    }
    ov.innerHTML = `<div class="box"><h2>📜 RIVALRY HISTORY</h2><div class="pick">${pickHtml}</div>${body}
      <button type="button" class="action-btn btn-gold close">✔ DONE</button></div>`;
    ov.querySelectorAll('.pick button').forEach(b => b.onclick = () => {
      const id = b.getAttribute('data-id');
      if (id === selA) selA = null;
      else if (id === selB) selB = null;
      else if (!selA) selA = id;
      else if (!selB) selB = id;
      else { selA = selB; selB = id; }
      renderRiv();
    });
    ov.querySelector('.close').onclick = closeRiv;
  }
  window.ewfOpenRivalryHistory = openRivalryHistory;
  function addRivalryButtons() {
    // a button at the top of the Feuds tab, and a 📜 on each active feud
    const left = $('ewf18FeudLeft');
    if (left && !$('ewf21RivBtn')) {
      const b = document.createElement('button');
      b.id = 'ewf21RivBtn'; b.type = 'button'; b.className = 'action-btn btn-gold';
      b.style.cssText = 'width:auto; margin:0 0 10px; padding:8px 16px; font-size:.8rem;';
      b.textContent = '📜 RIVALRY HISTORY: PICK ANY TWO';
      b.onclick = () => openRivalryHistory();
      const h = left.querySelector('.ewf18-h');
      if (h && h.nextSibling) left.insertBefore(b, h.nextSibling); else left.appendChild(b);
    }
    const c = $('activeFeudsListContainer');
    if (c) c.querySelectorAll('.ewf18-feud').forEach(card => {
      const btns = card.querySelector('.btns');
      if (!btns || btns.querySelector('.ewf21-hist')) return;
      const settle = btns.querySelector('button[onclick*="removeRivalry"]');
      const m = settle && /removeRivalry\('([^']+)'\)/.exec(settle.getAttribute('onclick') || '');
      const r = m && (getRivalries() || []).find(x => x && x.id === m[1]);
      if (!r) return;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'action-btn btn-gold ewf21-hist'; b.textContent = '📜 History';
      b.onclick = () => openRivalryHistory(r.w1, r.w2);
      btns.insertBefore(b, btns.firstChild);
    });
  }
  function wrapFeudList() {
    const orig = window.renderFeudsListUI || (typeof renderFeudsListUI === 'function' ? renderFeudsListUI : null);
    if (typeof orig !== 'function' || orig.__b21) return;
    const w = function () { const r = orig.apply(this, arguments); try { addRivalryButtons(); } catch (e) {} return r; };
    w.__b21 = true; w.__b18 = orig.__b18;
    window.renderFeudsListUI = w;
    try { renderFeudsListUI = w; } catch (e) {}
  }

  /* trophy cabinet: Superstar of the Week shelf */
  function wrapCabinet() {
    const orig = window.renderTrophyCabinetUI || (typeof renderTrophyCabinetUI === 'function' ? renderTrophyCabinetUI : null);
    if (typeof orig !== 'function' || orig.__b21) return;
    const w = function () {
      const r = orig.apply(this, arguments);
      try {
        const box = $('historyTrophiesContainer');
        if (!box) return r;
        let sh = $('ewf21Sotw');
        if (!sh) { sh = document.createElement('div'); sh.id = 'ewf21Sotw'; box.appendChild(sh); }
        const list = LS.get(SOTW_KEY, []) || [];
        const tally = {};
        list.forEach(x => { tally[x.id] = (tally[x.id] || 0) + 1; });
        const rows = Object.keys(tally).sort((a, b) => tally[b] - tally[a]).map(id => {
          const x = byId(id); if (!x) return '';
          return `<div class="ewf20-tro"><div class="imgs" style="height:auto;"><img src="${esc(x.image)}" alt="" style="width:70px; height:70px; object-fit:cover; object-position:top; border:2px solid #ffd700; position:static;"></div><b>${esc(x.name)}</b>⭐ x${tally[id]}</div>`;
        }).join('');
        sh.innerHTML = `<div class="ewf20-shelf"><h4>⭐ SUPERSTAR OF THE WEEK</h4><div class="row">${rows || '<span style="color:#888; font-size:.8rem;">Play 5 or more matches in a week to crown a Superstar of the Week.</span>'}</div></div>`;
      } catch (e) {}
      return r;
    };
    w.__b21 = true;
    window.renderTrophyCabinetUI = w;
    try { renderTrophyCabinetUI = w; } catch (e) {}
  }

  /* ==========================================================================
     4. PACING (Nicko, 2 Dec: "don't want it overwhelming")
     One big moment per match, then a quiet match before the next random one.
     Things Ellis has EARNED (Blood Feuds, Loser Leaves, ceremonies, unlocks, Seth) always happen,
     but they still count, so random extras wait their turn afterwards.
     ========================================================================== */
  const BIG_KEY = 'ewf_big_last';
  const mno = () => { try { return ((getGMProfile() || {}).stats || {}).matches || 0; } catch (e) { return 0; } };
  // after a match (pre=false): needs a quiet match in between. Before a match (pre=true): the match count hasn't gone up yet.
  window.ewfBigOk = pre => mno() - LS.get(BIG_KEY, -99) >= (pre ? 1 : 2);
  window.ewfBigMark = pre => { const v = mno() + (pre ? 1 : 0); if (LS.get(BIG_KEY, -99) < v) LS.set(BIG_KEY, v); };
  // BATCH 28: the title contract signing is part of the title match, so it no longer uses up the night's cutscene slot
  const BIG_IDS = ['storylineModal', 'bloodFeudAlertModal', 'bloodFeudOverlay', 'careerContractCutsceneModal', 'feudSettlementModal'];
  // BATCH 23 (Nicko: 5 matches with no story): Bret's help screens (first champion) don't count as a big moment,
  // and if there's been no storyline for 4 matches, the next free slot always gets one.
  const HELP_SCENES = /GOLD IS HERE|FIRST EVER EWF CHAMPION/i;
  const STORY_KEY = 'ewf_last_story_match';
  function bigWatch() {
    const vis = el => el && getComputedStyle(el).display !== 'none';
    const sc = document.querySelector('.ewfp-scene');
    const scBig = sc && !HELP_SCENES.test(((sc.querySelector('.ewfp-title') || {}).textContent) || '');
    if (vis($('storylineModal')) && LS.get(STORY_KEY, -99) !== mno()) LS.set(STORY_KEY, mno());
    if (scBig || BIG_IDS.some(id => vis($(id))) || [...document.querySelectorAll('[id$="CutsceneModal"]')].some(vis)) window.ewfBigMark(false);
  }
  // chance of a random storyline in a free slot
  window.ewfStoryChance = base => (mno() - LS.get(STORY_KEY, 0) >= 4 ? 1 : base);
  function wrapPacing() {
    const P = window.EWFP;
    if (P && P.afterBout && !P.afterBout.__b21) {
      const orig = P.afterBout;
      P.afterBout = function (ctx) {
        try {
          const st = P.load ? P.load() : {};
          const turnWaiting = st && st.pendingTurns && st.pendingTurns.length;
          if (!turnWaiting && !window.ewfBigOk()) return false; // a quiet one
        } catch (e) {}
        const r = orig.apply(this, arguments);
        if (r) window.ewfBigMark(false);
        return r;
      };
      P.afterBout.__b21 = true;
    }
    if (P && P.maybeBackstage && !P.maybeBackstage.__b21) {
      const orig = P.maybeBackstage;
      P.maybeBackstage = function () {
        if (!window.ewfBigOk()) return false;
        const r = orig.apply(this, arguments);
        if (r) window.ewfBigMark(false);
        return r;
      };
      P.maybeBackstage.__b21 = true;
    }
    ['checkSpecialAngleTriggers', 'checkMidnightSyndicateTrigger'].forEach(k => {
      const orig = window[k];
      if (typeof orig !== 'function' || orig.__b21) return;
      const w = function () {
        if (!window.ewfBigOk()) return false;
        const r = orig.apply(this, arguments);
        if (r) window.ewfBigMark(false);
        return r;
      };
      w.__b21 = true;
      window[k] = w;
    });
    // Stephanie: once per show (mic hijack OR her orders, not both)
    const hook = window.ewfCommissionerHook;
    if (typeof hook === 'function' && !hook.__b21) {
      const w = function (ctx, go) {
        const sess = window.activeShowSession;
        if (sess && sess.__stephMic16) return false;
        const r = hook.apply(this, arguments);
        if (r && sess) sess.__stephMic16 = true;
        return r;
      };
      w.__b21 = true;
      window.ewfCommissionerHook = w;
    }
  }

  function init() {
    if (!window.ewf20Util) return setTimeout(init, 100);
    wrapWelcome();
    wrapHistory();
    wrapFeudList();
    wrapCabinet();
    wrapPacing();
    rollWeek();
    setInterval(() => { try { sotwTick(); } catch (e) {} }, 1000);
    setInterval(() => { try { bigWatch(); } catch (e) {} }, 500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(init, 300));
  else setTimeout(init, 300);
  window.EWF21 = { playSotw, rollWeek, weekKey, openRivalryHistory, debutEligible };
})();

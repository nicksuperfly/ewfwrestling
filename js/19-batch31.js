/* BATCH 31 (Nicko, 17 Dec): final testing fixes before Christmas */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);

  /* ---------- TITLE CHANGES: make it obvious which belt changed hands ----------
     Booking lines are left out, each entry shows the belt, and a big tag says NEW CHAMPION,
     RETAINED or VACANT. Ellis can show all of them, or just the new champions or retained ones. */
  const BELTS = [
    { re: /WORLD HEAVYWEIGHT|\bWHC\b|WORLD TITLE/i, img: 'whc.png', name: 'WORLD HEAVYWEIGHT' },
    { re: /INTERCONTINENTAL|\bIC\b/i, img: 'ic_title.png', name: 'INTERCONTINENTAL' },
    { re: /UNITED STATES|\bUS\b/i, img: 'us_title.png', name: 'UNITED STATES' },
    { re: /HARDCORE/i, img: 'hardcore.png', name: 'HARDCORE' },
    { re: /TAG/i, img: 'tag_title.png', name: 'TAG TEAM' },
    { re: /MONEY IN THE BANK|BRIEFCASE|MITB/i, img: 'mitb_briefcase.png', name: 'MONEY IN THE BANK' }
  ];
  const beltFor = t => BELTS.find(b => b.re.test(t)) || null;
  const kindOf = t => {
    if (/VACANT|STRIPPED/i.test(t)) return 'vac';
    if (/RETAINED/i.test(t)) return 'ret';
    if (/NEW .*CHAMPION|CAPTURED|CASHED IN|WON THE .*(TITLE|CHAMPIONSHIP)/i.test(t)) return 'new';
    return 'other';
  };
  const TAGS = { new: '👑 NEW CHAMPION', ret: '🛡️ RETAINED', vac: '⚖️ VACANT', other: '🏆 TITLES' };
  let view = 'all';

  function css() {
    if ($('ewf31HistCss')) return;
    const st = document.createElement('style'); st.id = 'ewf31HistCss';
    st.textContent = `
      .ewf31-tbar { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; margin: 2px 0 10px; }
      .ewf31-tbar button { font-family: 'Russo One', sans-serif; font-size: .8rem; letter-spacing: 1px; padding: 6px 14px; background: #15151b; color: #ccc; border: 1px solid #555; cursor: pointer; }
      .ewf31-tbar button.on { background: #ffd700; color: #111; border-color: #ffd700; }
      .history-item.ewf31-t { gap: 14px; justify-content: flex-start; }
      .ewf31-t .belt { flex: none; width: clamp(64px, 9vw, 104px); height: clamp(40px, 5.5vw, 62px); object-fit: contain; filter: drop-shadow(0 2px 6px #000); }
      .ewf31-t .body { flex: 1; min-width: 0; }
      .ewf31-t .tag { display: inline-block; font-family: 'Russo One', sans-serif; font-size: .78rem; letter-spacing: 1.5px; padding: 3px 10px; margin-bottom: 6px; }
      .ewf31-t .bname { font-family: 'Russo One', sans-serif; font-size: .78rem; letter-spacing: 1px; color: #aaa; margin-left: 8px; }
      .ewf31-t .history-time { flex: none; margin-left: auto; }
      .history-item.ewf31-new { border-left: 6px solid #00e676 !important; background: linear-gradient(90deg, rgba(0,230,118,.18), rgba(212,175,55,.08)) !important; box-shadow: 0 0 14px rgba(0,230,118,.25) !important; }
      .ewf31-new .tag { background: #00e676; color: #06210f; box-shadow: 0 0 10px rgba(0,230,118,.6); }
      .ewf31-new .history-text { color: #fff; }
      .history-item.ewf31-ret { border-left-color: #607d8b !important; background: rgba(96,125,139,.10) !important; }
      .ewf31-ret .tag { background: #37474f; color: #cfd8dc; }
      .ewf31-ret .history-text { color: #cfd8dc; }
      .history-item.ewf31-vac { border-left-color: #ff1744 !important; background: rgba(255,23,68,.10) !important; }
      .ewf31-vac .tag { background: #ff1744; color: #fff; }
      .ewf31-other .tag { background: #d4af37; color: #111; }
    `;
    document.head.appendChild(st);
  }

  function renderTitles() {
    const box = $('historyList'); if (!box) return;
    css();
    const hist = (typeof getHistory === 'function' ? getHistory() : []) || [];
    let items = hist.filter(it => it && it.text && !/MATCH BOOKED/i.test(it.text) &&
      (it.type === 'title-change' || /CHAMPION|🏆/.test(it.text)) && !/ROYAL RUMBLE WINNER|KOTR ADVANCEMENT/i.test(it.text));
    items = items.map(it => ({ it, k: kindOf(it.text), b: beltFor(it.text) }));
    const shown = items.filter(x => view === 'all' || (view === 'new' ? (x.k === 'new' || x.k === 'vac') : x.k === 'ret'));
    const n = k => items.filter(x => x.k === k).length;
    const bar = `<div class="ewf31-tbar">
      <button data-v="all" class="${view === 'all' ? 'on' : ''}">ALL (${items.length})</button>
      <button data-v="new" class="${view === 'new' ? 'on' : ''}">👑 NEW CHAMPIONS (${n('new') + n('vac')})</button>
      <button data-v="ret" class="${view === 'ret' ? 'on' : ''}">🛡️ RETAINED (${n('ret')})</button></div>`;
    const rows = shown.map(({ it, k, b }) => {
      const stars = it.rating > 0 ? `<span style="color:#ffd700; margin-left:6px; letter-spacing:1px; text-shadow:0 0 6px #ffd700;">${'★'.repeat(it.rating)}</span>` : '';
      return `<div class="history-item title-change ewf31-t ewf31-${k}">
        ${b ? `<img class="belt" src="${b.img}" alt="" onerror="this.remove()">` : ''}
        <div class="body"><div><span class="tag">${TAGS[k]}</span>${b ? `<span class="bname">${b.name}</span>` : ''}</div>
          <div class="history-text">${it.text} ${stars}</div></div>
        <div class="history-time">${it.time || ''}</div></div>`;
    }).join('');
    box.innerHTML = bar + (rows || `<div style="text-align:center; color:#777; padding:20px; font-family:'Russo One';">No records found.</div>`);
    box.querySelectorAll('.ewf31-tbar button').forEach(btn => btn.onclick = e => { e.stopPropagation(); view = btn.dataset.v; renderTitles(); });
  }

  /* ---------- CLASSICS: superstar pictures and how the match was won ----------
     Each 5-star match shows the winners (gold ring) and losers (faded), plus a coloured tag for how it was won. */
  const METHODS = [
    { re: /SUBMISSION|TAP/i, l: '🔒 SUBMISSION', c: '#ff9100', t: '#1c0e00' },
    { re: /DISQUALIF|\bDQ\b/i, l: '🚫 DISQUALIFICATION', c: '#ff1744', t: '#fff' },
    { re: /COUNT ?OUT/i, l: '🏃 COUNT OUT', c: '#ffd600', t: '#1c1700' },
    { re: /ESCAP|CAGE/i, l: '⛓️ ESCAPE', c: '#b388ff', t: '#16002e' },
    { re: /PINFALL|DECISION|PIN/i, l: '🤼 PINFALL', c: '#2979ff', t: '#fff' }
  ];
  const TYPE_WIN = [
    { re: /LADDER|TLC|MONEY IN THE BANK|MITB/i, l: '🪜 GRABBED IT', c: '#00e5ff', t: '#002a30' },
    { re: /RUMBLE|BATTLE ROYAL|OVER THE TOP/i, l: '🧹 LAST ONE STANDING', c: '#69f0ae', t: '#00210f' },
    { re: /ELIMINATION|SURVIVOR/i, l: '❌ ELIMINATION', c: '#69f0ae', t: '#00210f' },
    { re: /AMBULANCE|SLAMBULANCE/i, l: '🚑 IN THE AMBULANCE', c: '#ff5252', t: '#fff' },
    { re: /TABLES?/i, l: '🪵 THROUGH A TABLE', c: '#a1887f', t: '#1b0f0a' },
    { re: /CASKET/i, l: '⚰️ IN THE CASKET', c: '#9e9e9e', t: '#111' }
  ];
  let allW = null;
  function people() {
    if (allW) return allW;
    const list = [];
    try { if (typeof defaultWrestlers !== 'undefined') list.push(...defaultWrestlers); } catch (e) {}
    try { if (typeof SECRET_TALENT_VAULT !== 'undefined') list.push(...SECRET_TALENT_VAULT); } catch (e) {}
    try { if (Array.isArray(window.wrestlers)) list.push(...window.wrestlers); } catch (e) {}
    allW = {};
    list.forEach(w => { if (w && w.name && w.image && !allW[w.name.toUpperCase()]) allW[w.name.toUpperCase()] = w; });
    return allW;
  }
  const clean = x => String(x || '').replace(/^[^A-Za-z0-9]+/, '').trim();
  function parseMatch(text) {
    const t = String(text || '');
    const i = t.indexOf(' def. '); if (i < 0) return null;
    let win = clean(t.slice(0, i));
    const inner = win.match(/\(([^)]*)\)\s*$/); if (inner) win = inner[1];
    const rest = t.slice(i + 6);
    const lose = rest.split(/ by | \[| \(Time| \(Ref/)[0];
    const method = (rest.match(/ by (.*?)(?: \[| \(|$)/) || [])[1] || '';
    const type = (rest.match(/\[([^\]]*)\]/) || [])[1] || '';
    const P = people();
    const look = side => side.split(/ & |, /).map(n => P[n.trim().toUpperCase()]).filter(Boolean);
    return { winners: look(win), losers: look(lose), method, type };
  }
  function howWon(m) {
    const a = m.method && METHODS.find(x => x.re.test(m.method));
    if (a) return a;
    const b = m.type && TYPE_WIN.find(x => x.re.test(m.type));
    if (b) return b;
    return m.method ? { l: m.method.toUpperCase(), c: '#607d8b', t: '#fff' } : { l: '🤼 PINFALL', c: '#2979ff', t: '#fff' };
  }
  function classicsCss() {
    if ($('ewf31ClassicCss')) return;
    const st = document.createElement('style'); st.id = 'ewf31ClassicCss';
    st.textContent = `
      .history-item.ewf31-c { gap: 12px; justify-content: flex-start; border-left: 5px solid var(--mc, #ffd700) !important; background: linear-gradient(90deg, color-mix(in srgb, var(--mc, #ffd700) 16%, transparent), rgba(34,34,42,.9) 55%) !important; }
      .ewf31-c .faces { flex: none; display: flex; align-items: center; gap: 6px; }
      .ewf31-c .faces .side { display: flex; }
      .ewf31-c .faces .side img { width: clamp(36px, 4.6vw, 52px); height: clamp(36px, 4.6vw, 52px); border-radius: 50%; object-fit: cover; object-position: top; background: #111; }
      .ewf31-c .faces .side img + img { margin-left: -12px; }
      .ewf31-c .faces .win img { border: 3px solid #ffd700; box-shadow: 0 0 10px rgba(255,215,0,.6); }
      .ewf31-c .faces .lose img { border: 2px solid #555; filter: grayscale(.85) brightness(.7); }
      .ewf31-c .faces .vs { font-family: 'Russo One', sans-serif; font-size: .7rem; color: #888; }
      .ewf31-c .body { flex: 1; min-width: 0; }
      .ewf31-c .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 5px; align-items: center; }
      .ewf31-c .how { font-family: 'Russo One', sans-serif; font-size: .78rem; letter-spacing: 1.2px; padding: 3px 10px; background: var(--mc); color: var(--mt); box-shadow: 0 0 10px color-mix(in srgb, var(--mc) 55%, transparent); }
      .ewf31-c .typ { font-family: 'Russo One', sans-serif; font-size: .72rem; letter-spacing: 1px; padding: 3px 8px; border: 1px solid #555; color: #bbb; }
      .ewf31-c .history-time { flex: none; margin-left: auto; }
    `;
    document.head.appendChild(st);
  }
  function renderClassics() {
    const box = $('historyList'); if (!box) return;
    css(); classicsCss();
    const hist = (typeof getHistory === 'function' ? getHistory() : []) || [];
    const items = hist.filter(window.ewfIsClassic33);   // BATCH 33: one row per match (title, briefcase and crown lines repeated it)
    if (!items.length) { box.innerHTML = `<div style="text-align:center; color:#777; padding:20px; font-family:'Russo One';">No records found.</div>`; return; }
    const face = (w, cls) => `<img src="${w.image}" alt="${w.name}" title="${w.name}" onerror="this.src='logo_notext.png'">`;
    box.innerHTML = items.map(it => {
      const stars = it.rating > 0 ? `<span style="color:#ffd700; letter-spacing:1px; text-shadow:0 0 6px #ffd700;">${'★'.repeat(it.rating)}</span>` : '';
      const m = parseMatch(it.text);
      if (m && (m.winners.length || m.losers.length)) {
        const h = howWon(m);
        return `<div class="history-item ewf31-c" style="--mc:${h.c}; --mt:${h.t};">
          <div class="faces"><div class="side win">${m.winners.slice(0, 3).map(w => face(w)).join('')}</div><span class="vs">DEF.</span><div class="side lose">${m.losers.slice(0, 3).map(w => face(w)).join('')}</div></div>
          <div class="body"><div class="chips"><span class="how">${h.l}</span>${m.type ? `<span class="typ">${m.type.toUpperCase()}</span>` : ''}${stars}</div>
            <div class="history-text">${it.text}</div></div>
          <div class="history-time">${it.time || ''}</div></div>`;
      }
      if (it.type === 'title-change' || /CHAMPION/.test(it.text || '')) {
        const k = kindOf(it.text), b = beltFor(it.text);
        return `<div class="history-item title-change ewf31-t ewf31-${k}">
          ${b ? `<img class="belt" src="${b.img}" alt="" onerror="this.remove()">` : ''}
          <div class="body"><div><span class="tag">${TAGS[k]}</span>${b ? `<span class="bname">${b.name}</span>` : ''}</div>
            <div class="history-text">${it.text} ${stars}</div></div>
          <div class="history-time">${it.time || ''}</div></div>`;
      }
      return `<div class="history-item ${it.type || ''}"><div class="history-text">${it.text} ${stars}</div><div class="history-time">${it.time || ''}</div></div>`;
    }).join('');
  }

  function wrapHistory() {
    const og = window.renderHistoryUI;
    if (typeof og !== 'function' || og.__b31) return;
    const w = function (filterType) {
      if (filterType === 'titles') { try { return renderTitles(); } catch (e) { console.warn('title history', e); } }
      if (filterType === 'classics') { try { return renderClassics(); } catch (e) { console.warn('classics history', e); } }
      return og.apply(this, arguments);
    };
    w.__b31 = true; window.renderHistoryUI = w; try { renderHistoryUI = w; } catch (e) {}
  }

  /* ---------- ERA PULL (Nicko, 17 Dec): a hidden, gentle nudge ----------
     Once the roster is big (3+ fit superstars from each era), a random 1-on-1 on a generated card that mixes the eras
     has a 35% chance to be re-paired so Attitude Era meets Attitude Era, or Modern meets Modern. Cena and Taker count as both. Only plain random
     non-title singles are touched: title matches, feuds, bookings, storylines, tag teams and allies are left alone. */
  const ATTITUDE = ['default-tripleh', 'default-therock', 'default-stonecold', 'default-mankind', 'default-kane', 'default-shawnmichaels'];
  const BOTH = ['vault-johncena', 'default-theundertaker'];   // Nicko: Cena and Taker straddle both eras, so they fit with anyone
  const MODERN = ['vault-romanreigns', 'default-romanreigns', 'vault-cmpunk', 'default-sethrollins', 'vault-penta', 'vault-codyrhodes'];
  const ERA_CHANCE = 0.35;
  const eraOf = w => !w ? null : BOTH.includes(w.id) ? 'B' : ATTITUDE.includes(w.id) ? 'A' : MODERN.includes(w.id) ? 'M' : null;
  const fits = (w, era) => { const e = eraOf(w); return e === era || e === 'B'; };
  const BASE = new Set(['order', 'matchType', 'formatKey', 'participants', 'isTitleMatch', 'titleCode', 'titleName', 'titleImg', 'referee', 'status', 'rating']);
  function eraPull(bouts, activeW) {
    if (!Array.isArray(bouts) || !Array.isArray(activeW)) return bouts;
    const fit = activeW.filter(w => w && !w.isManager && !(typeof getInjuryRecord === 'function' && getInjuryRecord(w.id)));
    if (fit.filter(w => eraOf(w) === 'A').length < 3 || fit.filter(w => eraOf(w) === 'M').length < 3) return bouts;   // Cena/Taker don't count towards either
    let riv = [], ally = [];
    try { riv = (typeof getRivalries === 'function' ? getRivalries() : []) || []; } catch (e) {}
    try { ally = (typeof getAlliances === 'function' ? getAlliances() : []) || []; } catch (e) {}
    const inFeud = id => riv.some(r => r && (r.w1 === id || r.w2 === id));
    const allies = (x, y) => ally.some(a => a && ((a.p1 === x && a.p2 === y) || (a.p1 === y && a.p2 === x)));
    const free = b => b && b.formatKey === '1v1' && !b.isTitleMatch && Array.isArray(b.participants) && b.participants.length === 2 &&
      Object.keys(b).every(k => BASE.has(k)) && b.participants.every(w => w && eraOf(w) && !inFeud(w.id)) &&
      b.participants.every(w => w.id !== b.referee && (!b.referee || String(b.referee) !== w.name));
    const mixed = b => { const [x, y] = b.participants.map(eraOf); return x !== 'B' && y !== 'B' && x !== y; };
    const booked = () => new Set(bouts.flatMap(b => (b && b.participants || []).map(w => w && w.id)).concat(bouts.map(b => b && b.referee)));
    let changed = 0;
    bouts.forEach((b, i) => {
      if (!free(b) || !mixed(b) || Math.random() >= ERA_CHANCE) return;
      const [p1, p2] = b.participants;
      // 1) swap with another mixed random single so both become same-era
      const j = bouts.findIndex((o, k) => k !== i && free(o) && mixed(o));
      if (j >= 0) {
        const o = bouts[j];
        const same = o.participants.find(w => fits(w, eraOf(p1))), other = o.participants.find(w => w !== same);
        if (same && other && !allies(p1.id, same.id) && !allies(p2.id, other.id)) {
          b.participants = [p1, same]; o.participants = [other, p2]; changed++; return;
        }
      }
      // 2) bring in someone from the same era who isn't on the card
      const used = booked();
      const pick = fit.filter(w => fits(w, eraOf(p1)) && !used.has(w.id) && !inFeud(w.id) && !allies(p1.id, w.id)).sort(() => Math.random() - 0.5)[0];
      if (pick) { b.participants = [p1, pick]; changed++; }
    });
    if (changed) window.__ewf31EraPulls = (window.__ewf31EraPulls || 0) + changed;
    return bouts;
  }
  window.ewfEraOf = eraOf;
  function wrapEra() {
    const og = window.ewfPostProcessShowCard;
    if (typeof og !== 'function' || og.__b31era) return;
    const w = function (showKey, bouts, activeW) {
      try { if (!window.__ewf31EraOff && !['kotr', 'rumble', 'mitb', 'survivor'].includes(showKey)) bouts = eraPull(bouts, activeW) || bouts; } catch (e) { console.warn('era pull', e); }
      return og.call(this, showKey, bouts, activeW);
    };
    w.__b31era = true; window.ewfPostProcessShowCard = w;
  }

  /* ---------- BRET ON TOP (Nicko, 18 Dec) ----------
     On the tablet the match screen goes full screen, and anything outside the full-screen part is hidden behind it.
     Bret's bubble could end up outside it (e.g. under the backstage interview scene). Keep his bubble, spotlight and
     dimmer in the same layer as whatever is showing: the scene if there is one, otherwise the full-screen part. */
  function bretLayer() {
    const bub = [...document.querySelectorAll('.ewf-tut-bubble')].find(b => !b.closest('.ewf15-overlay'));
    if (!bub) return;
    const fs = document.fullscreenElement || document.webkitFullscreenElement;
    const fsOk = fs && getComputedStyle(fs).display !== 'none' ? fs : null;
    const scene = document.querySelector('.ewfp-scene');
    const want = (scene && scene.parentElement) || fsOk || document.body;
    if (!want || bub.parentElement === want) return;
    document.querySelectorAll('.ewf-tut-dim, .ewf-tut-spot').forEach(el => { if (el.parentElement !== want) want.appendChild(el); });
    want.appendChild(bub);
  }
  function watchBret() {
    setInterval(() => { try { bretLayer(); } catch (e) {} }, 400);
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.addEventListener(ev, () => setTimeout(() => { try { bretLayer(); } catch (e) {} }, 60)));
  }

  /* ---------- CHAIR AND TABLE PADS = DQ (Nicko, 19 Dec) ----------
     In a match where a DQ is possible (the 🚫 DQ! button shows: Normal, Normal Tag, Special Guest Referee,
     2 out of 3 Falls, Submission, Lumberjack), hitting the chair pad (14) or table pad (13) brings up the DQ
     screen once the hit has played. Ellis picks who did it, or THE REF DIDN'T SEE IT to keep fighting. */
  let dqPadAt = 0;
  function wrapPadDq() {
    const og = window.ewfPadEffect;
    if (typeof og !== 'function' || og.__b31dq) return;
    const w = function (fx) {
      const r = og.apply(this, arguments);
      try {
        if ((fx === 'chair' || fx === 'table') && Date.now() - dqPadAt > 3000 && typeof window.ewfDqAllowed === 'function' && window.ewfDqAllowed()) {
          dqPadAt = Date.now();
          setTimeout(() => {
            const live = typeof isMatchInProgressLooping !== 'undefined' && isMatchInProgressLooping;
            if (live && window.ewfDqAllowed() && !document.getElementById('ewfCrownOverlay') && !document.querySelector('.ewfp-scene')) window.ewfDisqualify(fx);
          }, 1100);
        }
      } catch (e) { console.warn('pad dq', e); }
      return r;
    };
    w.__b31dq = true; window.ewfPadEffect = w;
  }

  /* ---------- TAG TEAM STEEL CAGE (Nicko, 19 Dec) ----------
     Steel Cage is now a tag match type too (Choose Your Match, Create a Show, No Mercy, and now and then on a
     generated card once the cage is unlocked). Pinfalls and submissions win as normal, but to win by escaping,
     BOTH partners have to get out: each ESCAPE on pad 15 asks who got out, and the team wins when the second one is out. */
  const isTagCage = () => { try { const m = activeBookedMatch; return !!m && m.formatKey === 'tag' && /Steel Cage/i.test(m.matchType || '') && (m.participants || []).filter(Boolean).length === 4; } catch (e) { return false; } };
  function tagCageEscape() {
    const E = window.EWF15; if (!E) return;
    const st = E.matchState(); if (!st) return;
    st.used = true; st.escape = (st.escape || 0) + 1;
    st.cageOut = st.cageOut || [];
    const p = activeBookedMatch.participants.filter(Boolean);
    const left = p.filter(w => !st.cageOut.includes(w.id));
    E.banner("SOMEONE'S ESCAPING THE CAGE!", 'linear-gradient(180deg,#00a152,#00381c)');
    setTimeout(() => {
      if (typeof isMatchInProgressLooping !== 'undefined' && !isMatchInProgressLooping) return;
      E.overlay('🚪 WHO ESCAPED THE CAGE?', 'BOTH partners have to get out for their team to win!', left.map(w => ({ label: w.name, img: w.image, w })), o => {
        st.cageOut.push(o.w.id);
        const i = p.findIndex(w => w.id === o.w.id), team = i < 2 ? 0 : 1;
        const partner = p[team === 0 ? (i === 0 ? 1 : 0) : (i === 2 ? 3 : 2)];
        if (partner && st.cageOut.includes(partner.id)) {
          st.method = 'Escaping the Cage';
          E.playSfx('bell.mp3', 0.9); window.__ewfBellAt = Date.now();
          E.banner(`${o.w.name.toUpperCase()} & ${partner.name.toUpperCase()} ARE BOTH OUT! THEY WIN!`, 'linear-gradient(180deg,#ffd700,#7a5a00)');
          setTimeout(() => {
            try {
              const opts = E.crownOptions();
              const pick = opts.find(x => [o.w.name, partner.name].some(n => String(x.label).toUpperCase().includes(n.toUpperCase()))) || opts[team];
              if (pick) pick.fire();
            } catch (e) { console.warn('tag cage win', e); }
          }, 1500);
        } else {
          E.banner(`${o.w.name.toUpperCase()} IS OUT! ${partner ? partner.name.toUpperCase() + ' STILL HAS TO ESCAPE!' : ''}`, 'linear-gradient(180deg,#00a152,#00381c)');
        }
      }, [{ label: '↩ NOBODY GOT OUT (PRESSED BY ACCIDENT)', cls: '', fn: () => {} }]);
    }, 1300);
  }
  function wrapTagCage() {
    const og = window.ewfPadResult;
    if (typeof og !== 'function' || og.__b31cage) return;
    const w = function (name, result) {
      if (name === 'cage' && result === 'escape' && isTagCage()) { try { return tagCageEscape(); } catch (e) { console.warn('tag cage', e); } }
      return og.apply(this, arguments);
    };
    w.__b31cage = true; window.ewfPadResult = w;
  }
  // now and then a generated card's plain tag match becomes a cage match (once the cage is unlocked)
  function tagCageOnCards(showKey, bouts) {
    if (!Array.isArray(bouts) || ['kotr', 'rumble', 'mitb', 'survivor', 'nomercy'].includes(showKey)) return bouts;
    try { if (typeof isMatchTypeLocked === 'function' && isMatchTypeLocked('Steel Cage Match').locked) return bouts; } catch (e) { return bouts; }
    const big = !['raw', 'smackdown'].includes(showKey);
    bouts.forEach(b => {
      if (!b || b.formatKey !== 'tag' || b.matchType !== 'Normal Tag Match' || (b.participants || []).filter(Boolean).length !== 4) return;
      if (b.locked || b.storyBypass || b.isSanctionedContract || b.feudStake || b.isBloodFeudBlowoff) return;
      if (Math.random() < (big ? 0.15 : 0.08)) b.matchType = 'Steel Cage Match';
    });
    return bouts;
  }
  function wrapTagCageCards() {
    const og = window.ewfPostProcessShowCard;
    if (typeof og !== 'function' || og.__b31tc) return;
    const w = function (showKey, bouts, activeW) {
      const r = og.call(this, showKey, bouts, activeW) || bouts;
      try { return tagCageOnCards(showKey, r) || r; } catch (e) { console.warn('tag cage card', e); return r; }
    };
    w.__b31tc = true; window.ewfPostProcessShowCard = w;
  }

  function init() { wrapHistory(); setTimeout(wrapEra, 1500); setTimeout(wrapPadDq, 1500); setTimeout(() => { wrapTagCage(); wrapTagCageCards(); }, 1600); watchBret(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

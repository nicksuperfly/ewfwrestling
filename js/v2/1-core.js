// V2 BASE. Everything V2 adds lives in js/v2/. Nothing here changes how V1 works: it listens to V1 and adds on top.
// Every upgrade has its own switch (GM Office > DAD TOOLS > V2 SWITCHES). All switches off = V1.0.
(function () {
  'use strict';
  if (window.V2) return;
  const KEY = 'ewf_v2_switches';
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MODS = [];
  const V2 = window.V2 = { LS, $, esc, mods: MODS };

  /* ---------- switches ---------- */
  const sw = () => LS.get(KEY, {}) || {};
  V2.on = id => { const s = sw(); if (s.__all === false) return false; const m = MODS.find(x => x.id === id); return s[id] === undefined ? (m ? m.def : true) : !!s[id]; };
  const paint = () => { if (!document.body) return; MODS.forEach(m => document.body.classList.toggle('v2-' + m.id, V2.on(m.id))); document.body.classList.toggle('v2', sw().__all !== false); };
  V2.reg = (id, name, what, def = true) => { MODS.push({ id, name, what, def }); paint(); };
  V2.setSwitch = (id, on) => { const s = sw(); s[id] = !!on; LS.set(KEY, s); paint(); V2.emit('switch', id); };

  /* ---------- events: V1 moments that V2 reacts to ---------- */
  const hooks = {};
  V2.hook = (ev, fn, mod) => { (hooks[ev] = hooks[ev] || []).push({ fn, mod }); };
  V2.emit = (ev, ...a) => { (hooks[ev] || []).forEach(h => { if (h.mod && !V2.on(h.mod)) return; try { h.fn(...a); } catch (e) { console.warn('V2 ' + ev, e); } }); };
  // wrap a V1 function by name, once, on both window.X and the bare global (same rule as the V1 batches)
  V2.wrap = (name, make) => {
    const o = window[name];
    if (typeof o !== 'function' || o.__v2) return;
    const w = make(o); w.__v2 = true;
    Object.keys(o).forEach(k => { if (!(k in w)) w[k] = o[k]; });
    window[name] = w;
    try { (0, eval)(name + ' = window["' + name + '"]'); } catch (e) {}
  };

  /* ---------- small helpers ---------- */
  V2.css = (id, txt) => { if ($('v2css-' + id)) return; const s = document.createElement('style'); s.id = 'v2css-' + id; s.textContent = txt; document.head.appendChild(s); };
  V2.host = () => document.fullscreenElement || document.webkitFullscreenElement || document.body;
  V2.wait = ms => new Promise(r => setTimeout(r, ms));
  V2.pick = a => a[Math.floor(Math.random() * a.length)];
  V2.rnd = (a, b) => a + Math.random() * (b - a);
  V2.clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  V2.vis = id => { const e = typeof id === 'string' ? $(id) : id; return !!e && getComputedStyle(e).display !== 'none' && e.getClientRects().length > 0; };
  V2.roster = () => { try { return getUnlockedWrestlers().filter(Boolean); } catch (e) { return []; } };
  V2.W = id => { try { return getWrestlerById(id) || V2.roster().find(w => w.id === id) || null; } catch (e) { return null; } };
  V2.pose = w => { if (!w) return 'logo_notext.png'; try { return getWrestlerPosePath(w) || w.image; } catch (e) { return w.poseImage || w.image; } };
  V2.poseImg = (w, cls = '') => `<img class="${cls}" src="${esc(V2.pose(w))}" alt="${esc(w && w.name)}" onerror="this.onerror=null;this.src='${esc(w && w.image || 'logo_notext.png')}'">`;
  V2.hurt = id => { try { return getInjuryRecord(id); } catch (e) { return null; } };
  V2.sfx = (f, vol = .8) => { try { const a = new Audio(f); a.volume = vol; a.play().catch(() => {}); return a; } catch (e) { return null; } };
  V2.calm = () => V2.on('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  V2.live = () => { try { return !!isMatchInProgressLooping; } catch (e) { return false; } };
  V2.home = () => !V2.vis('videoModal') && !window.activeShowSession && !document.querySelector('.v2-screen') && ![...document.querySelectorAll('.modal')].some(m => V2.vis(m)) && !V2.vis('bookShowCardModal') && !V2.vis('eventHighlightsModal') && !V2.vis('storylineModal');

  /* ---------- who they are (used by careers, entrances and on-screen matches) ---------- */
  // st = starting power, speed, toughness, star power
  const BIO = {
    'default-therock':       { nick: 'THE GREAT ONE', fin: 'ROCK BOTTOM', slam: 'SPINEBUSTER', fly: "PEOPLE'S ELBOW", st: [72, 70, 72, 92], c: ['#e3131b', '#ffb300'] },
    'default-tripleh':       { nick: 'THE GAME', fin: 'PEDIGREE', slam: 'SPINEBUSTER', fly: 'HIGH KNEE', st: [80, 64, 80, 78], c: ['#1fae4b', '#d9ffe3'] },
    'default-stonecold':     { nick: 'THE TEXAS RATTLESNAKE', fin: 'STONE COLD STUNNER', slam: 'THESZ PRESS', fly: 'ELBOW DROP', st: [78, 68, 84, 88], c: ['#1769ff', '#cfe0ff'] },
    'default-mankind':       { nick: 'THE HARDCORE LEGEND', fin: 'MANDIBLE CLAW', slam: 'DOUBLE ARM DDT', fly: 'CACTUS ELBOW', st: [74, 54, 95, 76], c: ['#c98a00', '#ffe28a'] },
    'default-theundertaker': { nick: 'THE DEADMAN', fin: 'TOMBSTONE', slam: 'CHOKESLAM', fly: 'OLD SCHOOL', st: [90, 62, 90, 84], c: ['#7a2bd6', '#e2c8ff'] },
    'default-kane':          { nick: 'THE BIG RED MACHINE', fin: 'CHOKESLAM', slam: 'SIDE SLAM', fly: 'FLYING CLOTHESLINE', st: [94, 56, 88, 72], c: ['#d11a1a', '#ff8a3c'] },
    'default-sethrollins':   { nick: 'THE VISIONARY', fin: 'THE STOMP', slam: 'BUCKLE BOMB', fly: 'FROG SPLASH', st: [68, 90, 72, 80], c: ['#b01fd1', '#ffc24a'] },
    'default-shawnmichaels': { nick: 'THE SHOWSTOPPER', fin: 'SWEET CHIN MUSIC', slam: 'BODY SLAM', fly: 'FLYING ELBOW', st: [62, 90, 74, 90], c: ['#19a35b', '#ffffff'] },
    'vault-johncena':        { nick: 'THE CHAMP', fin: 'ATTITUDE ADJUSTMENT', slam: 'FIVE KNUCKLE SHUFFLE', fly: 'FLYING LEG DROP', st: [88, 62, 84, 86], c: ['#138fd6', '#ffd23c'] },
    'vault-romanreigns':     { nick: 'THE TRIBAL CHIEF', fin: 'SPEAR', slam: 'SAMOAN DROP', fly: 'SUPERMAN PUNCH', st: [90, 70, 82, 82], c: ['#c4123f', '#ffd98a'] },
    'vault-cmpunk':          { nick: 'THE BEST IN THE WORLD', fin: 'GO TO SLEEP', slam: 'NECKBREAKER', fly: 'DIVING ELBOW', st: [66, 78, 78, 90], c: ['#e2661a', '#ffe0b8'] },
    'vault-penta':           { nick: 'CERO MIEDO', fin: 'PENTA DRIVER', slam: 'BACKSTABBER', fly: 'FLYING CROSSBODY', st: [66, 92, 72, 78], c: ['#d11a2e', '#ffffff'] },
    'vault-codyrhodes':      { nick: 'THE AMERICAN NIGHTMARE', fin: 'CROSS RHODES', slam: 'POWERSLAM', fly: 'CODY CUTTER', st: [72, 78, 78, 88], c: ['#c9a227', '#ffffff'] }
  };
  V2.bio = w => {
    const id = w && (w.id || w), b = BIO[id];
    if (b) return b;
    let h = 7; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) % 9973;
    return { nick: 'EWF SUPERSTAR', fin: 'THE FINISHER', slam: 'BODY SLAM', fly: 'FLYING ELBOW', st: [62 + h % 24, 62 + (h >> 3) % 24, 62 + (h >> 5) % 24, 62 + (h >> 7) % 24], c: ['#1769ff', '#ffffff'] };
  };

  V2.BELTS = {
    whc: { name: 'World Heavyweight Championship', short: 'WORLD', img: () => 'whc.png' },
    ic: { name: 'Intercontinental Championship', short: 'INTERCONTINENTAL', img: () => 'ic_title.png' },
    us: { name: 'United States Championship', short: 'UNITED STATES', img: id => { try { return window.ewfUsImg(id); } catch (e) { return 'us_title.png'; } } },
    hardcore: { name: 'Hardcore Championship', short: 'HARDCORE', img: () => 'hardcore.png' },
    tag: { name: 'World Tag Team Championship', short: 'TAG TEAM', img: () => 'tag_title.png' }
  };
  V2.holders = () => { try { return getTitleHolders() || {}; } catch (e) { return {}; } };
  V2.beltsOf = id => { const h = V2.holders(); return ['whc', 'ic', 'us', 'hardcore'].filter(k => h[k] === id).concat(h.tag1 === id || h.tag2 === id ? ['tag'] : []); };
  V2.titlesOpen = () => { try { return getGMLevel() >= 2; } catch (e) { return false; } };
  // V1's rule: the Hardcore title is only defended in hardcore-style matches
  V2.hcRule = c => { try { if (c.title === 'hardcore' && !window.ewfHardcoreTypeOk(c.type || 'Normal Match')) c.type = V2.lock('type', 'Hardcore Match') ? 'Falls Count Anywhere' : 'Hardcore Match'; } catch (e) {} return c; };
  V2.lock = (kind, key) => { try { const r = kind === 'show' ? isShowLocked(key) : isMatchTypeLocked(key); return !!(r && r.locked); } catch (e) { return false; } };

  // what just happened, read from V1 before it files the result
  V2.snap = () => {
    try {
      const s = currentMatchSummary, m = activeBookedMatch;
      if (!s || !s.winner || !m) return null;
      const ps = (m.participants || []).filter(Boolean), lids = (s.losers || []).map(l => l && l.id);
      let win = ['tag', 'handicap', 'survivor'].includes(m.formatKey) ? ps.filter(p => !lids.includes(p.id)) : [s.winner];
      if (!win.length) win = [s.winner];
      return { win, lose: ps.filter(p => !win.some(w => w.id === p.id)), type: m.matchType || 'Normal Match', fmt: m.formatKey, show: m.showKey, rating: s.rating || 0,
        title: s.titleName ? { name: s.titleName, code: m.titleCode, won: !!s.titleWon, img: s.titleImg } : null, time: s.matchTime, method: s.method || '',
        pad: Object.assign({}, m.__pad || {}), career: m.__v2career || null, screen: !!m.__v2screen, inShow: !!window.activeShowSession };
    } catch (e) { return null; }
  };

  /* ---------- the V2 look ---------- */
  const f = document.createElement('link'); f.rel = 'stylesheet'; f.href = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;0,700;1,700&display=swap'; document.head.appendChild(f);
  V2.css('core', `
    :root { --ink:#07080d; --steel:#121624; --steel2:#1b2136; --line:rgba(255,255,255,.14); --blue:#1273ff; --red:#e3131b; --gold:#f5c542; --mute:#a9b4cc; --disp:'Russo One',sans-serif; --cond:'Barlow Condensed','Russo One',sans-serif; }
    .v2-screen { position:fixed; inset:0; z-index:7000; background:var(--ink) center/cover no-repeat; color:#fff; display:flex; flex-direction:column; overflow:hidden; font-family:'DM Sans',sans-serif; animation:v2in .28s ease-out both; padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left); }
    .v2-screen.top { z-index:2147483600; } body:has(.v2-screen) .top-right-hud, body:has(.v2-screen) #gmHeaderHomeBtn, body:has(#v2Ring) .top-right-hud, body:has(#v2Ring) #gmHeaderHomeBtn, body:has(#v2Idle) .top-right-hud, body:has(#v2Idle) #gmHeaderHomeBtn { visibility:hidden !important; }
    .v2-screen .shade { position:absolute; inset:0; background:linear-gradient(90deg,rgba(7,8,13,.94),rgba(7,8,13,.72) 55%,rgba(7,8,13,.9)); pointer-events:none; }
    .v2-screen > *:not(.shade) { position:relative; }
    @keyframes v2in { from { opacity:0; transform:translateX(26px); } to { opacity:1; transform:none; } }
    .v2-head { display:flex; align-items:center; gap:18px; padding:14px 22px; flex:none; }
    .v2-head h1 { font:400 clamp(1.5rem,3.2vw,2.3rem)/1 var(--disp); margin:0; text-transform:uppercase; text-align:left; text-shadow:none; }
    .v2-head .sub { font:600 1.15rem/1.2 var(--cond); color:var(--mute); }
    .v2-head .sp { flex:1; }
    .v2-body { flex:1; min-height:0; overflow:auto; padding:6px 22px 22px; scrollbar-width:none; -webkit-overflow-scrolling:touch; }
    .v2-body::-webkit-scrollbar { display:none; }
    .v2-btn { font:400 1.05rem/1.1 var(--disp); text-transform:uppercase; color:#fff; background:var(--steel2); border:0; border-left:5px solid var(--blue); padding:15px 22px; min-height:52px; cursor:pointer; text-align:left; touch-action:manipulation; transition:transform .1s,filter .1s; user-select:none; -webkit-user-select:none; }
    .v2-btn:active { transform:scale(.96); filter:brightness(1.35); }
    .v2-btn:focus-visible { outline:3px solid #fff; outline-offset:3px; }
    .v2-btn.blue { background:var(--blue); border-color:#fff; } .v2-btn.red { background:var(--red); border-color:#fff; } .v2-btn.gold { background:var(--gold); color:#15120a; border-color:#fff; }
    .v2-btn.big { font-size:clamp(1.2rem,2.4vw,1.6rem); padding:20px 28px; }
    .v2-btn.ghost { background:transparent; border-left-color:var(--line); color:var(--mute); }
    .v2-btn[disabled] { opacity:.4; pointer-events:none; }
    .v2-back { font:400 1.05rem/1 var(--disp); background:#fff; color:#0a0c14; border:0; min-width:104px; min-height:48px; cursor:pointer; touch-action:manipulation; }
    .v2-back:active { transform:scale(.95); }
    .v2-tag { font:700 1.05rem/1 var(--cond); display:inline-block; padding:6px 10px; background:var(--steel2); color:#fff; }
    .v2-tag.gold { background:var(--gold); color:#15120a; } .v2-tag.red { background:var(--red); } .v2-tag.blue { background:var(--blue); }
    .v2-bar { height:12px; background:rgba(255,255,255,.14); overflow:hidden; } .v2-bar i { display:block; height:100%; width:0; background:var(--blue); transition:width .9s cubic-bezier(.2,.8,.2,1); }
    .v2-bar.gold i { background:var(--gold); } .v2-bar.red i { background:var(--red); }
    .v2-toast { position:fixed; left:50%; top:20px; transform:translateX(-50%); z-index:2147483646; background:#fff; color:#0a0c14; font:400 1.05rem/1.25 var(--disp); padding:14px 22px; border-left:7px solid var(--gold); max-width:86vw; animation:v2drop .35s cubic-bezier(.2,1.3,.4,1) both; pointer-events:none; }
    @keyframes v2drop { from { transform:translate(-50%,-140%); } to { transform:translate(-50%,0); } }
    .v2-time { position:relative; height:46px; background:#0a0d18; border:3px solid #fff; overflow:hidden; } .v2-time .z { position:absolute; top:0; bottom:0; background:#18b65a; } .v2-time .p { position:absolute; top:0; bottom:0; background:#ffe14d; } .v2-time .m { position:absolute; top:-4px; bottom:-4px; width:8px; margin-left:-4px; background:#fff; box-shadow:0 0 0 2px #000; }
    .v2sw { display:grid; grid-template-columns:repeat(auto-fill,minmax(330px,1fr)); gap:10px; } .v2sw button { display:flex; gap:14px; align-items:center; text-align:left; background:var(--steel); border:0; border-left:6px solid #444c63; color:#fff; padding:14px 16px; cursor:pointer; min-height:74px; font:400 1rem/1.25 'DM Sans',sans-serif; } .v2sw button.on { border-left-color:#18b65a; } .v2sw b { display:block; font:400 1rem/1.2 var(--disp); margin-bottom:3px; } .v2sw .st { font:700 1.2rem var(--cond); min-width:42px; color:#8c96ad; } .v2sw .on .st { color:#3ddc84; }
    @media (prefers-reduced-motion: reduce) { .v2-screen, .v2-toast { animation:none; } }
  `);
  let toastT;
  V2.toast = (msg, ms = 3200) => { document.querySelectorAll('.v2-toast').forEach(t => t.remove()); const t = document.createElement('div'); t.className = 'v2-toast'; t.setAttribute('role', 'status'); t.textContent = msg; V2.host().appendChild(t); clearTimeout(toastT); toastT = setTimeout(() => t.remove(), ms); };
  // one full-screen page: { id, title, sub, bg, back, top, shade }
  V2.screen = o => {
    const old = $(o.id); if (old) old.remove();
    const s = document.createElement('section');
    s.id = o.id; s.className = 'v2-screen' + (o.top ? ' top' : ''); s.setAttribute('aria-label', o.title || o.id);
    if (o.bg) s.style.backgroundImage = `url('${o.bg}')`;
    s.innerHTML = `${o.shade === false ? '' : '<div class="shade"></div>'}${o.title ? `<header class="v2-head">${o.back === false ? '' : `<button type="button" class="v2-back">◀ ${esc(o.backText || 'BACK')}</button>`}<div><h1>${esc(o.title)}</h1>${o.sub ? `<div class="sub">${esc(o.sub)}</div>` : ''}</div><div class="sp"></div>${o.right || ''}</header>` : ''}<div class="v2-body"></div>`;
    s.close = () => { s.remove(); if (o.onClose) o.onClose(); };
    const b = s.querySelector('.v2-back'); if (b) b.onclick = s.close;
    s.body = s.querySelector('.v2-body');
    (o.top ? V2.host() : document.body).appendChild(s);
    return s;
  };
  // the timing bar: tap when the marker is in the green. Gives 0 (miss), 1 (hit) or 2 (perfect)
  V2.timing = (box, { zone = .26, speed = 1, once = false, limit = 9000 } = {}) => new Promise(done => {
    const at = V2.rnd(.3, .92 - zone), perf = zone * .34;
    box.innerHTML = `<div class="v2-time"><div class="z" style="left:${at * 100}%;width:${zone * 100}%"></div><div class="p" style="left:${(at + zone / 2 - perf / 2) * 100}%;width:${perf * 100}%"></div><div class="m"></div></div>`;
    const m = box.querySelector('.m'), t0 = performance.now(); let x = 0, over = false;
    const end = r => { if (over) return; over = true; removeEventListener('pointerdown', tap, true); removeEventListener('keydown', key, true); m.style.background = r === 2 ? '#ffe14d' : r ? '#18b65a' : '#e3131b'; done(r); };
    const tap = e => { if (performance.now() - t0 < 160) return; e.preventDefault(); const c = at + zone / 2; end(Math.abs(x - c) <= perf / 2 + .008 ? 2 : (x >= at - .01 && x <= at + zone + .01 ? 1 : 0)); };
    const key = e => { if (e.code === 'Space') tap(e); };
    addEventListener('pointerdown', tap, true); addEventListener('keydown', key, true);
    const go = () => { if (over) return; if (!box.isConnected) return end(0); const t = (performance.now() - t0) / 1000 * speed * .85; x = once ? t : (t % 2 < 1 ? t % 2 : 2 - t % 2); if ((once && x > 1) || performance.now() - t0 > limit) return end(0); m.style.left = x * 100 + '%'; requestAnimationFrame(go); };
    go();
  });

  /* ---------- switches page, inside Dad Tools ---------- */
  V2.openSwitches = () => {
    const s = V2.screen({ id: 'v2Switches', title: 'V2 switches', sub: 'Turn any upgrade off to see how V1.0 did it', top: true, shade: false });
    const draw = () => {
      const all = sw().__all !== false;
      s.body.innerHTML = `<div class="v2sw" style="margin-bottom:16px"><button type="button" data-k="__all" class="${all ? 'on' : ''}"><span class="st">${all ? 'ON' : 'OFF'}</span><span><b>EVERYTHING IN V2</b>Off means the app is V1.0 again. Nothing is lost.</span></button>${all ? `<button type="button" data-t="chaos"><span class="st">TEST</span><span><b>INTERRUPT THE NEXT MATCH</b>Somebody turns up 10 seconds into the next one on one match.</span></button><button type="button" data-t="hand" class="${V2.hand && V2.hand() ? 'on' : ''}"><span class="st">${V2.hand && V2.hand() ? 'ON' : 'OFF'}</span><span><b>TOUCH FIRST ON THIS DEVICE</b>Offers on-screen matches first. Comes on by itself on an iPad.</span></button>` : ''}</div><div class="v2sw" ${all ? '' : 'style="opacity:.4"'}>${MODS.map(m => `<button type="button" data-k="${m.id}" class="${V2.on(m.id) ? 'on' : ''}"><span class="st">${V2.on(m.id) ? 'ON' : 'OFF'}</span><span><b>${esc(m.name)}</b>${esc(m.what)}</span></button>`).join('')}</div>`;
      s.body.querySelectorAll('button').forEach(b => { b.onclick = () => { const k = b.dataset.k; if (b.dataset.t === 'chaos') return V2.chaosTest(); if (b.dataset.t === 'hand') { V2.LS.set('ewf_v2_hand', !V2.hand()); draw(); V2.emit('switch'); return; } V2.setSwitch(k, !(k === '__all' ? all : V2.on(k))); draw(); try { renderGrid(); } catch (e) {} }; });
    };
    draw();
  };
  const dad = new MutationObserver(() => {
    const body = document.querySelector('#ewf33Dad .body33'); if (!body || body.querySelector('.v2dad') || body.querySelector('.sure')) return;
    const d = document.createElement('div'); d.className = 'v2dad'; d.innerHTML = '<h3>V2</h3><div class="grid33"><button type="button" class="tool">🎚️ V2 SWITCHES<small>Turn each V2 upgrade on or off.</small></button></div>';
    d.querySelector('button').onclick = () => { $('ewf33Dad').remove(); V2.openSwitches(); };
    body.prepend(d);
  });

  /* ---------- listen to V1 ---------- */
  function install() {
    let lastBell = -1;
    V2.wrap('showMatchInProgressWinnerScreen', o => function (...a) {
      const r = o.apply(this, a);
      const n = window.__ewfMatchSerial || 0;
      try { V2.emit('live', activeBookedMatch); if (n !== lastBell) { lastBell = n; V2.emit('bell', activeBookedMatch); } } catch (e) {}
      return r;
    });
    V2.wrap('ewfPadEffect', o => function (fx) { const r = o.apply(this, arguments); V2.emit('fx', fx); return r; });
    V2.wrap('ewfPadResult', o => function (n, res) { const r = o.apply(this, arguments); V2.emit('pad', n, res); return r; });
    V2.wrap('triggerNameplate', o => function () { const r = o.apply(this, arguments); try { V2.emit('entrance', currentPlayingWrestler); } catch (e) {} return r; });
    V2.wrap('declareMatchWinner', o => function () { const r = o.apply(this, arguments); V2.emit('winner'); return r; });
    V2.wrap('closeVideoModal', o => function () { const r = o.apply(this, arguments); V2.emit('closed'); return r; });
    V2.wrap('generateShowCard', o => function (k) { const r = o.apply(this, arguments); V2.emit('showstart', k); return r; });
    V2.wrap('finishAndArchiveShowToHistory', o => function () { let info = null; try { const s = window.activeShowSession; info = s ? { key: s.showKey, bouts: s.bouts.map(b => Object.assign({}, b)), at: Date.now() } : null; } catch (e) {} const r = o.apply(this, arguments); V2.emit('showend', info); return r; });
    V2.wrap('renderGrid', o => function () { const r = o.apply(this, arguments); V2.emit('grid'); return r; });
    // the career report comes between the star rating and whatever V1 does next
    V2.wrap('confirmAndLogMatchSummary', o => function () {
      const self = this, args = arguments, snap = V2.vis('universalSummaryOverlay') ? V2.snap() : null;
      if (!snap || snap.__busy || V2.__confirming) return o.apply(self, args);
      V2.__confirming = true;
      let went = false;
      const go = () => { if (went) return; went = true; V2.__confirming = false; try { o.apply(self, args); } finally { V2.emit('result', snap); } };
      try { V2.emit('grow', snap); if (V2.report && V2.on('stars')) V2.report(snap, go); else go(); } catch (e) { console.warn('V2 report', e); go(); }
    });
    // while a V2 page is open, V1 keeps its pop-ups for later
    V2.wrap('ewfScreenBusy', o => function () { return !!document.querySelector('.v2-screen, #v2Ring') || o.apply(this, arguments); });
    dad.observe(document.body, { childList: true, subtree: false });
    const vm = $('videoModal'); if (vm) dad.observe(vm, { childList: true });
    V2.ready = true; paint(); V2.emit('ready');
  }
  addEventListener('load', () => setTimeout(install, 2400));   // after V1's own wrappers (js/20 goes on at 1.6 seconds)
  document.addEventListener('DOMContentLoaded', paint);
})();

/* ==========================================================================
   ELLIS'S MAIN EVENT (EWF UNIVERSE)
   js/21-batch34.js - BATCH 34 (V1.1)
   1. EWF NEWS: a TV news bar on the home screen. It only reads what the app already saves (results, champions,
      injuries, feuds, bookings), so every headline really happened. It never changes anything. Tap it to open HISTORY.
   2. SEARCH LIGHTS: blue and red beams sweeping behind the home screen.
   3. VICTORY PYRO: sparks in the winner's colours over their victory video. Never during entrances.
   4. SCREEN STAYS AWAKE during play.
   5. WI-FI DROPS: entrances and intros carry on without the video.
   6. MONEY on the Money in the Bank winner screen, FIREWORKS on the Hall of Fame and trophy ceremony screen.
   ========================================================================== */
(function () {
  'use strict';
  const NEWS_SPOT = 'logo';   // 'logo' = under the EWF logo, 'middle' = between EWF MATCHES and EWF SUPERSTARS
  const HOLD_MS = 6500;       // how long each headline stays up

  const $ = id => document.getElementById(id);
  const attempt = (fn, or) => { try { const v = fn(); return v == null ? or : v; } catch (e) { return or; } };
  const shown = el => !!el && getComputedStyle(el).display !== 'none';

  /* ---------- the headlines ---------- */
  const BELTS = [
    ['whc', 'World Heavyweight', /World Heavyweight/i], ['ic', 'Intercontinental', /Intercontinental/i],
    ['us', 'United States', /United States/i], ['hardcore', 'Hardcore', /Hardcore Championship/i], ['tag', 'World Tag Team', /Tag Team/i]
  ];
  const RECENT = 8;   // a new champion is news for this many history lines

  function headlines() {
    if (attempt(() => getGMLevel(), 1) < 2) return ['🎄 Merry Christmas Ellis! 🎄'];   // Nicko: all through Level 1. The real news starts at Level 2
    const roster = attempt(() => getUnlockedWrestlers(), []).filter(Boolean);
    const name = id => { const w = roster.find(x => x.id === id); return w ? w.name : ''; };   // only superstars Ellis has, so nothing is spoiled
    const names = ids => { const n = ids.map(name); return n.length && n.every(Boolean) ? n.join(' & ') : ''; };
    const history = attempt(() => getHistory(), []);
    const holders = attempt(() => getTitleHolders(), {});
    const holderOf = code => (code === 'tag' ? (holders.tag1 && holders.tag2 ? names([holders.tag1, holders.tag2]) : '') : name(holders[code]));
    const week = attempt(() => window.ewfWeekNo(), 0);
    const out = [], fresh = [];

    // a brand new champion
    history.slice(0, RECENT).filter(h => h && /NEW CHAMPION/i.test(h.text || '')).forEach(h => {
      const b = BELTS.find(x => x[2].test(h.text)); if (!b || fresh.includes(b[0])) return;
      const who = holderOf(b[0]); if (!who) return;
      fresh.push(b[0]); out.push(b[0] === 'tag' ? `🏆 NEW CHAMPIONS! ${who} won the ${b[1]} titles` : `🏆 NEW CHAMPION! ${who} won the ${b[1]} title`);
    });

    // the last result
    const last = history.find(h => h && h.type === 'match' && Array.isArray(h.pids) && Array.isArray(h.wids));
    if (last) {
      const lost = last.pids.filter(id => !last.wids.includes(id)), won = names(last.wids);
      const beat = lost.length > 3 ? `${lost.length} other superstars` : names(lost);
      if (won && beat) out.push(last.rating >= 5 ? `⭐ 5 STARS! ${won} beat ${beat} in a classic` : `🔔 ${won} beat ${beat}`);
    }

    // what's coming up
    attempt(() => window.ewfGetBookings(), []).slice(0, 2).forEach(b => {
      const n = (b.ids || []).map(name); if (n.length < 2 || !n.every(Boolean)) return;
      const vs = n.length === 4 && /tag/i.test(`${b.formatKey || ''} ${b.matchType || ''}`) ? `${n[0]} & ${n[1]} vs ${n[2]} & ${n[3]}` : n.join(' vs ');
      out.push(`📋 COMING UP: ${vs}${b.isTitleMatch ? ' for the title' : ''}`);
    });

    // somebody changed sides
    const P = attempt(() => window.EWFP.load(), {});
    Object.keys(P.turnedWk || {}).filter(id => week - P.turnedWk[id] < 3 && name(id)).slice(0, 2).forEach(id =>
      out.push((P.align || {})[id] === 'bad' ? `😈 ${name(id)} has turned into a bad guy!` : `😇 ${name(id)} is a good guy again!`));

    // feuds, hottest first
    attempt(() => getRivalries(), []).filter(r => r && name(r.w1) && name(r.w2)).sort((a, b) => (b.heat || 1) - (a.heat || 1)).slice(0, 2).forEach(r => {
      const n = `${name(r.w1)} and ${name(r.w2)}`;
      out.push(r.heat >= 3 ? `🔥 BLOOD FEUD: ${n} have to settle this!` : r.heat === 2 ? `🔥 It's heating up between ${n}` : `👀 ${n} do not like each other`);
    });

    // in hospital
    attempt(() => getInjuries(), []).filter(i => i && name(i.id)).slice(0, 2).forEach(i => {
      const n = Math.max(1, i.remaining || 1); out.push(`🏥 ${name(i.id)} is hurt. Back in ${n} week${n === 1 ? '' : 's'}`);
    });

    // hot streaks, best first
    roster.map(w => ({ w, m: attempt(() => getWrestlerMomentum(w.id), {}) })).filter(x => x.m.status === 'fire' && x.m.streak >= 3)
      .sort((a, b) => b.m.streak - a.m.streak).slice(0, 2).forEach(x => out.push(`🔥 ${x.w.name} is ON FIRE after ${x.m.streak} wins in a row`));

    // the briefcase
    const mb = attempt(() => getMitbHolder(), null), mitb = mb && name(mb.id || mb);
    if (mitb) out.push(`💼 ${mitb} has the briefcase and can cash in at any time!`);

    // the champions
    BELTS.forEach(b => { const who = holderOf(b[0]); if (who && !fresh.includes(b[0])) out.push(b[0] === 'tag' ? `🏆 ${who} are the ${b[1]} Champions` : `🏆 ${who} is the ${b[1]} Champion`); });

    if (!out.length) out.push('🎙️ Welcome to the EWF! Who will be the next big winner?');
    return out;
  }
  window.ewfNewsHeadlines = headlines;   // for testing from the browser console

  /* ---------- the bar ---------- */
  function styles() {
    if ($('ewf34Styles')) return;
    const s = document.createElement('style');
    s.id = 'ewf34Styles';
    s.textContent = `
      #ewfNews { display: flex; align-items: stretch; box-sizing: border-box; width: 100%; max-width: 780px; height: 48px; margin: 0 auto; padding: 2px; background: #fff; cursor: pointer; touch-action: manipulation; clip-path: polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%); animation: fadeIn .8s ease-out .6s backwards; }
      #ewfNews b { flex: none; display: flex; align-items: center; padding: 0 18px 0 20px; background: linear-gradient(180deg, #d32f2f 0%, #b71c1c 60%, #7f0000 100%); color: #fff; font: 400 1rem 'Russo One', sans-serif; letter-spacing: 1px; clip-path: polygon(6px 0, 100% 0, calc(100% - 8px) 100%, 0 100%); }
      #ewfNews .line { flex: 1; min-width: 0; overflow: hidden; display: flex; align-items: center; margin: 0 14px 0 8px; }
      #ewfNews span { white-space: nowrap; color: #0a0c14; font: 700 1.08rem/1.2 'DM Sans', sans-serif; }
      /* the search lights sit behind everything on the page, in front of the arena picture */
      #ewfBeams { position: fixed; inset: 0; z-index: -1; overflow: hidden; pointer-events: none; }
      #ewfBeams i { position: absolute; top: -12%; width: 32%; height: 125%; opacity: .42; clip-path: polygon(44% 0, 56% 0, 100% 100%, 0 100%); transform-origin: 50% 0; will-change: transform; animation: ewfBeam34 9s ease-in-out infinite alternate; }
      #ewfBeams i:nth-child(1) { left: -4%; background: linear-gradient(180deg, #2f7bff, transparent 80%); }
      #ewfBeams i:nth-child(2) { left: 20%; background: linear-gradient(180deg, #1c57c9, transparent 80%); animation-delay: -4s; animation-duration: 11s; }
      #ewfBeams i:nth-child(3) { left: 48%; background: linear-gradient(180deg, #c9201c, transparent 80%); animation-delay: -7s; animation-duration: 11s; }
      #ewfBeams i:nth-child(4) { left: 72%; background: linear-gradient(180deg, #ff3b30, transparent 80%); animation-delay: -2s; }
      #ewfBeams.off i { animation-play-state: paused; }
      @keyframes ewfBeam34 { from { transform: rotate(-13deg); } to { transform: rotate(15deg); } }
      @media (prefers-reduced-motion: reduce) { #ewfBeams i { animation: none; } }
      @media (max-width: 600px) { #ewfNews b{ padding: 0 14px 0 14px; font-size: .82rem; } #ewfNews span { font-size: .98rem; } }
    `;
    document.head.appendChild(s);
  }
  let at = 0, last = '', timer;
  const atHome = () => !document.hidden && !shown($('videoModal')) && !shown($('bookShowCardModal'));
  function next() {
    clearTimeout(timer);
    let wait = HOLD_MS;
    const line = document.querySelector('#ewfNews .line');
    if (line && atHome()) {
      const list = attempt(headlines, []);
      if (list[0] !== last) { at = 0; last = list[0]; }   // something new happened: that goes first
      if (list.length && !(list.length === 1 && line.textContent === list[0])) {   // only one headline: leave it up
        const el = document.createElement('span'); el.textContent = list[at++ % list.length]; line.replaceChildren(el);
        const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, over = el.offsetWidth - line.clientWidth;
        if (!calm) el.animate([{ opacity: 0, transform: 'translateY(100%)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'ease-out' });
        // too long for the bar: hold, slide along to the end, hold again
        if (over > 0) { const ms = Math.max(1500, over * 18); el.animate([{ transform: 'none' }, { transform: `translateX(${-over}px)` }], { duration: ms, delay: 2200, fill: 'forwards', easing: calm ? 'steps(1)' : 'linear' }); wait = Math.max(HOLD_MS, 2200 + ms + 2000); }
      }
    }
    timer = setTimeout(next, wait);
  }
  function lights() {
    if ($('ewfBeams')) return;
    styles();
    const d = document.createElement('div'); d.id = 'ewfBeams'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<i></i><i></i><i></i><i></i>';
    document.body.prepend(d);
    setInterval(() => d.classList.toggle('off', !atHome()), 1000);   // they rest during matches, so the tablet isn't drawing them for nothing
  }
  function build() {
    lights();
    if ($('ewfNews')) return;
    const logo = document.querySelector('body > .logo-wrapper'), heads = document.querySelectorAll('body > .roster-title-container');
    const before = NEWS_SPOT === 'middle' ? heads[1] : logo && logo.nextElementSibling;
    if (!before) return;
    styles();
    const bar = document.createElement('div');
    bar.id = 'ewfNews'; bar.setAttribute('role', 'button'); bar.tabIndex = 0; bar.setAttribute('aria-label', 'EWF News. Opens History');
    bar.onclick = () => { if (typeof window.openHistoryModal === 'function') window.openHistoryModal(); };
    bar.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bar.click(); } };
    bar.innerHTML = '<b>EWF NEWS</b><div class="line"></div>';
    before.parentNode.insertBefore(bar, before);
    next();
  }

  /* ==========================================================================
     3. VICTORY PYRO: two columns of sparks either side of the winner's video. Only for a win, never for entrances
     ========================================================================== */
  const COLOURS = {
    'default-therock': ['#e3131b', '#ffb300'], 'default-tripleh': ['#1fae4b', '#d9ffe3'], 'default-stonecold': ['#1769ff', '#cfe0ff'], 'default-mankind': ['#c98a00', '#ffe28a'],
    'default-theundertaker': ['#7a2bd6', '#e2c8ff'], 'default-kane': ['#d11a1a', '#ff8a3c'], 'default-sethrollins': ['#b01fd1', '#ffc24a'], 'default-shawnmichaels': ['#19a35b', '#ffffff'],
    'vault-johncena': ['#138fd6', '#ffd23c'], 'vault-romanreigns': ['#c4123f', '#ffd98a'], 'vault-cmpunk': ['#e2661a', '#ffe0b8'], 'vault-penta': ['#d11a2e', '#ffffff'], 'vault-codyrhodes': ['#c9a227', '#ffffff']
  };
  const rand = (a, b) => a + Math.random() * (b - a);
  const any = list => list[Math.floor(Math.random() * list.length)];
  // one canvas per effect. It never blocks a tap, and it's gone when the effect finishes or the screen closes
  function effect(host, id, ms, add) {
    if (!host || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const old = $(id); if (old) old.remove();
    const c = document.createElement('canvas'); c.id = id;
    c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:100001';
    host.appendChild(c);
    const W = c.width = host.clientWidth || innerWidth, H = c.height = host.clientHeight || innerHeight, g = c.getContext('2d'), bits = [], start = performance.now();
    let before = start;
    const draw = now => {
      if (!c.isConnected) return;
      if (!c.getClientRects().length) { c.remove(); return; }   // the screen was closed
      const dt = Math.min(.25, (now - before) / 1000), age = now - start, on = age < ms; before = now;
      if (on && bits.length < 420) add(bits, W, H, dt, age / ms);
      g.clearRect(0, 0, W, H);
      for (let i = bits.length - 1; i >= 0; i--) {
        const s = bits[i]; s.life -= dt; if (s.life <= 0 || s.y > H + 60) { bits.splice(i, 1); continue; }
        s.vy += (s.fall || 0) * dt; s.vx *= 1 - (s.drag || 0) * dt; s.x += s.vx * dt; s.y += s.vy * dt;
        g.globalAlpha = Math.min(1, s.life * 2.5);
        if (s.note) {   // a bank note, turning over as it falls
          s.turn += s.spin * dt;
          g.save(); g.translate(s.x, s.y); g.rotate(s.turn); g.scale(1, Math.cos(s.turn * 2.3));
          g.fillStyle = '#2fae57'; g.fillRect(-15, -9, 30, 18); g.fillStyle = '#eaffea'; g.fillRect(-4.5, -4.5, 9, 9); g.restore();
        } else {
          g.strokeStyle = s.colour; g.lineWidth = s.size;
          g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * .035, s.y - s.vy * .035); g.stroke();
        }
      }
      g.globalAlpha = 1;
      if (on || (bits.length && age < ms + 6000)) requestAnimationFrame(draw); else c.remove();
    };
    requestAnimationFrame(draw);
  }
  function pyro(winners) {
    const colours = winners.flatMap(w => COLOURS[w.id] || ['#ffd700', '#ff8a3c']).concat('#ffffff');
    effect($('videoModal'), 'ewfPyro', 3400, (bits, W, H, dt) => [W * .06, W * .94].forEach(x => {
      for (let i = 0; i < 5; i++) if (Math.random() < 60 * dt) bits.push({ x: x + rand(-8, 8), y: H, vx: rand(-70, 70), vy: rand(-H * 1.25, -H * .65), fall: H * .95, life: rand(.6, 1.25), size: rand(2, 5), colour: any(colours) });
    }));
  }

  /* ==========================================================================
     6. MONEY on the Money in the Bank winner screen, FIREWORKS on the Hall of Fame and trophy ceremony screen
     ========================================================================== */
  function money(host) {
    effect(host, 'ewfMoney', 5200, (bits, W, H, dt, through) => {
      const note = o => bits.push(Object.assign({ note: true, turn: rand(0, 6), spin: rand(-5, 5), life: 5 }, o));
      for (let i = 0; i < 4; i++) {
        if (Math.random() < 26 * dt) note({ x: rand(0, W), y: -20, vx: rand(-50, 50), vy: rand(110, 260), fall: 40 });
        if (through < .3 && Math.random() < 60 * dt) { const right = Math.random() < .5; note({ x: right ? W : 0, y: H * .9, vx: (right ? -1 : 1) * rand(160, 620), vy: rand(-950, -480), fall: 760, drag: .5, life: 3 }); }
      }
    });
  }
  function fireworks(host) {
    let wait = 0;
    effect(host, 'ewfFireworks', 7000, (bits, W, H, dt) => {
      wait -= dt; if (wait > 0) return;
      wait = rand(.12, .38);
      const x = Math.random() < .5 ? rand(W * .06, W * .3) : rand(W * .7, W * .94), y = rand(H * .12, H * .5), colour = any(['#ffd700', '#ffffff', '#ff3b30', '#ffb300', '#3ddc5a', '#2f8bff', '#b04dff']);
      for (let i = 0; i < 46; i++) { const a = i / 46 * 6.28, v = rand(190, 420); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, fall: 160, drag: 1.3, life: rand(.8, 1.4), size: 4, colour }); }   // off to the sides, so the plaque stays clear
    });
  }
  function onOpen(id, fn) {   // runs each time that screen appears, whichever part of the app opened it
    const el = $(id); if (!el) return;
    let up = shown(el);
    new MutationObserver(() => { const now = shown(el); if (now && !up) fn(el); up = now; }).observe(el, { attributes: true, attributeFilter: ['style', 'class'] });
  }
  function wrapWinner() {
    const orig = window.declareMatchWinner;
    if (typeof orig !== 'function' || orig.__b34) return;
    const w = function (res) {
      const r = orig.apply(this, arguments);
      try { const won = (res && (res.winners || [res.winner || res]) || []).filter(x => x && x.id); if (won.length) pyro(won); } catch (e) { console.warn('victory pyro', e); }
      return r;
    };
    w.__b34 = true; window.declareMatchWinner = w;
  }


  /* ==========================================================================
     4. SCREEN STAYS AWAKE: during any match, show or video, and for 15 minutes after the last tap anywhere else
     ========================================================================== */
  let lock = null, asking = false, touched = Date.now();
  const inPlay = () => shown($('videoModal')) || shown($('bookShowCardModal')) || Date.now() - touched < 15 * 60000;
  async function awake() {
    if (!navigator.wakeLock || document.hidden || asking) return;
    if (!inPlay()) { if (lock) { const l = lock; lock = null; l.release().catch(() => {}); } return; }
    if (lock) return;
    asking = true;
    try { const l = lock = await navigator.wakeLock.request('screen'); l.addEventListener('release', () => { if (lock === l) lock = null; }); } catch (e) {}
    asking = false;
  }
  window.ewfAwake = () => !!lock;   // for testing
  document.addEventListener('pointerdown', () => { touched = Date.now(); awake(); }, true);
  document.addEventListener('visibilitychange', awake);
  setInterval(awake, 10000);

  /* ==========================================================================
     5. WI-FI DROPS: YouTube videos can't play without the internet, so the superstar's picture and the crowd (or the EWF
        logo) cover the gap, and anything waiting for the video to finish is told it has.
     ========================================================================== */
  const COUNTDOWN = '3p9qUWS7EvQ', SECRET = 'GdwhlKKw0Lc';   // the Rumble countdown keeps its own time. The other is a tease: never say who it is
  const videoOf = src => ((src || '').match(/embed\/([\w-]{11})/) || [])[1] || '';
  const cheer = new Audio('crowd.mp3'); cheer.preload = 'auto';
  const poseOf = w => attempt(() => getWrestlerPosePath(w), '') || w.poseImage || w.image || '';
  let checked = '', dead = '', offAt = 0, showIntro = false, keep = [];
  function uncover() {
    const d = $('ewfNoNet'); if (!d) return;
    clearTimeout(d.__t); d.remove(); try { cheer.pause(); } catch (e) {}
  }
  function cover(src) {
    uncover();
    const box = $('player-container'), split = $('videoModal').classList.contains('split-screen-mode'), vid = videoOf(src);
    const w = !split && !showIntro && !window.isCommentatorVideoActive && ![COUNTDOWN, SECRET].includes(vid) ? attempt(() => currentPlayingWrestler, null) : null;
    const d = document.createElement('div'); d.id = 'ewfNoNet'; d.dataset.src = src;
    d.style.cssText = `position:absolute;inset:0;z-index:1;overflow:hidden;background:linear-gradient(100deg,${w ? (COLOURS[w.id] || ['#b71c1c'])[0] : '#0d2f7a'},#0a0c14 75%)`;
    const img = document.createElement('img'), tries = w ? [poseOf(w), w.image, 'logo.png'].filter(Boolean) : ['logo.png'];
    img.alt = '';
    const use = () => { const s = tries.shift(); if (!s) { img.remove(); return; } img.style.cssText = `position:absolute;left:50%;transform:translateX(-50%);max-width:none;filter:drop-shadow(0 18px 34px #000);${s === 'logo.png' ? 'width:min(74%,900px);height:auto;top:26%' : 'height:92%;top:13%'}`; img.src = s; };
    img.onerror = use; use(); d.appendChild(img);
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    box.appendChild(d);
    if (split) return;   // the match itself doesn't need the video
    if (w) try { cheer.currentTime = 0; cheer.volume = .35; cheer.play().catch(() => {}); } catch (e) {}
    if (vid === COUNTDOWN) return;
    d.__t = setTimeout(() => {
      if (!d.isConnected) return;
      const skip = $('skipIntroOverlayBtn');
      if (showIntro) { if (shown(skip)) skip.click(); return; }
      window.dispatchEvent(new MessageEvent('message', { data: JSON.stringify({ event: 'onStateChange', info: 0 }) }));
    }, showIntro ? 12000 : 22000);   // long enough for the match card to come and go
  }
  // the Wi-Fi can say it's connected when the internet isn't, so ask YouTube too
  async function reach(src) {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 7000);
    try { await fetch('https://www.youtube.com/favicon.ico', { mode: 'no-cors', cache: 'no-store', credentials: 'omit', signal: stop.signal }); if (dead === src) dead = ''; } catch (e) { dead = src; }
    clearTimeout(t);
  }
  function watch() {
    const frame = $('youtubeIframe'), src = shown($('videoModal')) && shown($('player-container')) && frame ? frame.getAttribute('src') || '' : '', d = $('ewfNoNet');
    if (d && d.dataset.src !== src) uncover();
    if (!videoOf(src)) { checked = ''; return; }
    const off = navigator.onLine === false;
    if (src !== checked) { checked = src; dead = ''; if (off) dead = src; else reach(src); }
    if (off && offAt && Date.now() - offAt > 8000) dead = src;   // dropped halfway through: let what's already loaded play first
    if (dead === src && !$('ewfNoNet')) cover(src);
  }
  function wrapVideos() {
    const orig = window.loadAndPlayYouTube;
    if (typeof orig !== 'function' || orig.__b34) return;
    const w = function (url, isCashIn, hideMITB, isVictory, isShowIntro) {
      showIntro = !!isShowIntro; uncover(); checked = '';
      const r = orig.apply(this, arguments);
      setTimeout(watch, 0);
      return r;
    };
    w.__b34 = true; window.loadAndPlayYouTube = w; try { loadAndPlayYouTube = w; } catch (e) {}
    setInterval(watch, 500);
    // have the pictures for this match ready before they're needed
    setInterval(() => {
      if (navigator.onLine === false) return;
      const srcs = attempt(() => activeBookedMatch.participants, []).filter(Boolean).slice(0, 8).map(poseOf).concat('logo.png').filter(Boolean);
      keep = srcs.map(s => keep.find(i => i.__s === s) || Object.assign(new Image(), { __s: s, src: s }));
    }, 3000);
  }
  window.addEventListener('offline', () => { offAt = Date.now(); if (typeof window.ewfToast === 'function') window.ewfToast('📡 No internet. The show goes on!'); });
  window.addEventListener('online', () => { offAt = 0; });

  // built straight away so the page never jumps. Refreshed once the rest of the app has set itself up
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  window.addEventListener('load', () => setTimeout(() => { next(); wrapWinner(); wrapVideos(); onOpen('mitbCoronationOverlay', money); onOpen('hofCeremonyOverlay', fireworks); }, 2000));   // after js/18 and js/20 have added theirs

  /* ---------- 12-inch tablet fixes (Batch 35, 23 Dec run-through) ---------- */
  const css34 = document.createElement('style');
  css34.textContent = `
    @media (min-width: 700px) { #ewfXmas h1 { font-size: clamp(2rem, 5.1vw, 4.4rem) !important; white-space: nowrap; } }
    #ehSignOffBtn { position: sticky; bottom: 14px; z-index: 20; box-shadow: 0 -4px 34px 14px rgba(0,0,0,.85); }
    @media (min-width: 1000px) { .bsb-fighter-name { max-width: 165px; } .bsb-faceoff-col > .bsb-fighter-name { max-width: none; } }
  `;
  document.head.appendChild(css34);

  /* ---------- a reveal that was cut short plays again (Batch 35) ----------
     A level counts as "seen" as soon as its screen opens. If the app is closed or refreshed before the reveal is
     over, Ellis would never see it. So remember which reveal is open, and open it again next time (twice at most). */
  const REVEAL = 'ewf_reveal_open';
  const readReveal = () => { try { return JSON.parse(localStorage.getItem(REVEAL)); } catch (e) { return null; } };
  const cut = readReveal();
  const origLvl = window.triggerLevelUpSequence;
  if (typeof origLvl === 'function' && !origLvl.__b35) {
    const w = function (lvl) {
      try {
        const seen = JSON.parse(localStorage.getItem('ewf_acknowledged_levels') || '[]');
        const was = readReveal();
        if (!seen.includes(lvl)) localStorage.setItem(REVEAL, JSON.stringify({ level: lvl, tries: was && was.level === lvl ? was.tries : 0 }));
      } catch (e) {}
      return origLvl.apply(this, arguments);
    };
    w.__b35 = true; window.triggerLevelUpSequence = w; try { triggerLevelUpSequence = w; } catch (e) {}
  }
  let quiet = 0, holdReveal = !!cut;
  setInterval(() => {
    if (holdReveal || !localStorage.getItem(REVEAL)) { quiet = 0; return; }
    if (window.ewfUnlockBusy && window.ewfUnlockBusy()) { quiet = 0; return; }
    if (++quiet >= 5) { quiet = 0; localStorage.removeItem(REVEAL); }   // the reveal is over
  }, 500);
  if (cut) setTimeout(() => {
    try {
      const seen = JSON.parse(localStorage.getItem('ewf_acknowledged_levels') || '[]');
      if (cut.level && (cut.tries || 0) < 2 && typeof getGMLevel === 'function' && getGMLevel() >= cut.level) {
        localStorage.setItem('ewf_acknowledged_levels', JSON.stringify(seen.filter(l => l !== cut.level)));
        localStorage.setItem(REVEAL, JSON.stringify({ level: cut.level, tries: (cut.tries || 0) + 1 }));
        checkNextQueuedLevelUp();
      } else localStorage.removeItem(REVEAL);
    } catch (e) {}
    holdReveal = false;
  }, 2500);
})();

/* BATCH 36: FULL SCREEN ON THE TABLET
   js/5 asks for full screen when a finger lands, which the browser refuses, and then never asks again.
   So on a touchscreen, ask when the finger lifts, on any tap where the game isn't already filling the screen. */
(function () {
  if (window.__b36Fill || !window.matchMedia || !matchMedia('(pointer: coarse)').matches) return;
  const root = document.documentElement;
  if (!root.requestFullscreen) return;
  window.__b36Fill = true;
  const sideways = () => { try { const p = screen.orientation.lock('landscape'); if (p && p.catch) p.catch(() => {}); } catch (e) {} };
  const fill = () => {
    if (document.fullscreenElement) return;
    try { root.requestFullscreen({ navigationUI: 'hide' }).then(sideways).catch(() => {}); } catch (e) {}
  };
  // a moment later, so a match video that wants the screen on this tap gets it first
  document.addEventListener('touchend', () => setTimeout(fill, 60), { capture: true, passive: true });
  // closing a video leaves full screen: go back to the full screen game, not to the browser's tabs
  const exit = document.exitFullscreen;
  document.exitFullscreen = function () {
    if (document.fullscreenElement === root) return Promise.resolve();
    return exit.apply(document, arguments);
  };
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && !document.hidden) setTimeout(fill, 60); });
})();

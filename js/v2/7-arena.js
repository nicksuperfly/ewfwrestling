// V2: THE ARENA SHOW. The tablet sits inside the real entrance stage, so everything here is made to be read from the ring:
// a full-screen home stage, a big match board, full-screen impacts, TV name graphics, pyro, show openings and end credits.
(function () {
  'use strict';
  const V2 = window.V2; if (!V2) return;
  const { $, esc } = V2;
  V2.reg('home', 'THE HOME STAGE', 'A full-screen home page with a big superstar, the menu and EWF news. No scrolling.');
  V2.reg('board', 'THE BIG MATCH BOARD', 'Both superstars, a giant clock and a crowd meter during the match, readable from the ring.');
  V2.reg('impact', 'FULL-SCREEN IMPACTS', 'Kick outs, table smashes and OH MY GOD moments fill the whole screen.');
  V2.reg('names', 'TV ENTRANCES', 'TV name graphics with nicknames, records and belts, plus pyro. Pads 4 and 8 cheer during entrances too.');
  V2.reg('party', 'WINNER CELEBRATIONS', 'Pyro, confetti and more when somebody wins.');
  V2.reg('tv', 'SHOW OPENINGS AND CREDITS', 'A TONIGHT page before every show. A magazine cover and credits after it, starring GM Ellis.');
  V2.reg('idle', 'ARENA SCREEN SAVER', 'After a minute and a half with nobody touching it, the stage shows off the superstars. Tap to go back.');
  const W = id => V2.W(id), gm = () => { try { return getGMProfile(); } catch (e) { return { stats: {} }; } };
  const played = () => (gm().stats || {}).matches || 0;

  /* ==========================================================================
     1. HOME. V1's own buttons and superstar cards are moved into the new layout (and moved back if this is switched off),
        so Bret's tour and everything else that looks for them still works.
     ========================================================================== */
  V2.css('home', `
    body.v2-home-on { overflow:hidden; } body.v2-home-on > .roster-title-container, body.v2-home-on > .logo-wrapper { display:none; }
    #v2Home { position:fixed; inset:0; z-index:1; --lc:#1c57c9; background:#07080d; overflow:hidden; overflow:clip; display:grid; grid-template:auto minmax(0,1fr) auto auto / minmax(0,37%) minmax(0,1fr); padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left); }
    body[data-v2light=red] #v2Home { --lc:#d41a22; } body[data-v2light=ice] #v2Home { --lc:#5cc6f5; } body[data-v2light=purple] #v2Home { --lc:#8a3ff0; } body[data-v2light=gold] #v2Home { --lc:#e0a81e; } body[data-v2light=green] #v2Home { --lc:#22b45c; }
    #v2Home .stage { position:absolute; inset:0; background:linear-gradient(180deg,rgba(7,8,13,.35),rgba(7,8,13,.86) 78%,#07080d),url('background2.png') center/cover; } #v2Home .stage::before,#v2Home .stage::after { content:''; position:absolute; top:-12%; width:34%; height:128%; background:linear-gradient(180deg,var(--lc),transparent 78%); opacity:.5; clip-path:polygon(44% 0,56% 0,100% 100%,0 100%); transform-origin:50% 0; animation:v2beam 9s ease-in-out infinite alternate; } #v2Home .stage::before { left:-4%; } #v2Home .stage::after { left:22%; animation-delay:-4s; } @keyframes v2beam { from { transform:rotate(-13deg); } to { transform:rotate(15deg); } }
    #v2Home .hlogo { grid-area:1/1; position:relative; z-index:3; padding:12px 0 0 74px; } #v2Home .hlogo img { height:clamp(56px,10vh,92px); display:block; }
    #v2Home .hero { grid-area:1/1/4/2; position:relative; cursor:pointer; min-height:0; border:0; background:none; color:#fff; padding:0; text-align:left; } #v2Home .hero img.p { position:absolute; bottom:0; left:50%; height:88%; max-width:none; object-fit:contain; transform:translateX(-50%); filter:drop-shadow(0 16px 30px #000); animation:v2rise .7s cubic-bezier(.2,.9,.2,1) both; } #v2Home .hero .cap { position:absolute; left:0; bottom:16px; background:linear-gradient(90deg,var(--c),rgba(7,8,13,.92) 85%); padding:12px 26px 12px 24px; max-width:96%; } #v2Home .hero .cap b { display:block; font:400 clamp(1.5rem,3.1vw,2.6rem)/1 var(--disp); text-transform:uppercase; } #v2Home .hero .cap span { font:700 1.3rem/1.15 var(--cond); }
    #v2Home nav { grid-area:2/2; position:relative; display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); grid-template-rows:1.35fr 1fr 1fr 1fr; gap:10px; padding:8px 24px 12px 6px; min-height:0; margin-top:4px; }
    #v2Home nav .control-panel { display:contents; } #v2Home nav button { margin:0 !important; width:auto !important; max-width:none !important; min-width:0 !important; min-height:0 !important; flex:none; border:0 !important; border-radius:0 !important; box-shadow:none !important; clip-path:none !important; background:rgba(27,33,54,.95) !important; color:#fff !important; font:400 clamp(.92rem,1.42vw,1.14rem)/1.12 var(--disp) !important; letter-spacing:0 !important; text-align:left !important; text-transform:uppercase; padding:10px 14px !important; cursor:pointer; text-shadow:none !important; border-left:6px solid var(--k,#4d5a80) !important; display:flex; flex-direction:column; justify-content:center; align-items:flex-start; touch-action:manipulation; overflow:hidden; position:relative; transition:transform .1s,filter .1s; opacity:1 !important; animation:none !important; }
    #v2Home nav button:active { transform:scale(.97); filter:brightness(1.4); } #v2Home nav button:focus-visible { outline:3px solid #fff; outline-offset:-3px; } #v2Home nav small { font:600 1.12rem/1.1 var(--cond); color:#c4cde2; margin-top:5px; text-transform:none; letter-spacing:0; } #v2Home nav .v2-bar { width:100%; margin-top:8px; height:9px; }
    #v2Home nav .big { font-size:clamp(1.2rem,2.1vw,1.7rem) !important; } #v2Home nav [data-o="1"] { order:1; grid-column:span 2; background:var(--red) !important; border-color:#fff !important; } #v2Home nav [data-o="1"] small { color:#fff; } #v2Home nav [data-o="1"] img { position:absolute; right:-4px; top:-8%; height:190%; opacity:.95; pointer-events:none; } #v2Home nav [data-o="2"],#v2Home nav [data-o="3"] { background:var(--blue) !important; border-color:#fff !important; }
    #v2Home nav [data-o="6"],#v2Home nav [data-o="13"] { grid-column:span 2; } #v2Home nav #promoToggleBtn.active,#v2Home nav #promoToggleBtn.is-active { background:var(--red) !important; } #v2Home nav .new::after { content:'NEW'; position:absolute; right:0; top:0; background:var(--gold); color:#15120a; font:700 1rem/1 var(--cond); padding:5px 8px; }
    ${[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(n => `#v2Home nav [data-o="${n}"]{order:${n}}`).join('')}
    #v2Home.fresh nav { grid-template-rows:1.3fr 1fr 1fr; } #v2Home.fresh nav [data-o="2"],#v2Home.fresh nav [data-o="3"],#v2Home.fresh nav [data-o="12"] { grid-column:span 2; } #v2Home.fresh nav [data-v2t]:not([data-o="5"]) { display:none; } #v2Home.fresh:not(.hand) nav [data-o="5"] { display:none; }
    #v2Home .news { grid-area:3/2; position:relative; margin:0 24px 8px 6px; background:#fff; color:#0a0c14; display:flex; align-items:center; min-height:40px; font-size:1.05rem; overflow:hidden; } #v2Home .news b { background:var(--red); color:#fff; align-self:stretch; display:flex; align-items:center; padding:0 14px; font:400 1rem var(--disp); flex:none; } #v2Home .news span { padding:6px 14px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; animation:v2rise2 .4s both; } @keyframes v2rise2 { from { opacity:0; transform:translateY(100%); } }
    #v2Home #wrestler-grid { grid-area:4/1/5/3; position:relative; z-index:2; display:flex; gap:10px; max-width:none; margin:0; padding:8px 24px 10px; overflow-x:auto; overflow-y:hidden; background:rgba(5,6,11,.94); scrollbar-width:none; -webkit-overflow-scrolling:touch; } #v2Home #wrestler-grid::-webkit-scrollbar { display:none; } #v2Home .card { flex:none; width:112px; padding:4px 4px 2px; } #v2Home .card .wrestler-photo,#v2Home .add-icon-box { width:92px; height:92px; margin-bottom:6px; } #v2Home .card h3 { font-size:.8rem; line-height:1.1; } #v2Home .card-alliance-banner { display:none; } #v2Home .card .mood-badge, #v2Home .card .rival-tile { top:66px !important; bottom:auto !important; } body.v2-home-on .top-right-hud { top:22px; right:24px; }
    body[data-v2frame=silver] .card:not(.is-injured) .wrestler-photo { border:4px solid #c9d3e6; } body[data-v2frame=gold] .card:not(.is-injured) .wrestler-photo { border:4px solid #f5c542; } body[data-v2frame=fire] .card:not(.is-injured) .wrestler-photo { border:4px solid #ff6a1a; box-shadow:0 0 16px #ff3b00; } body[data-v2frame=legend] .card:not(.is-injured) .wrestler-photo { border:4px solid; border-image:linear-gradient(135deg,#ff3b30,#f5c542,#3ddc5a,#2f8bff,#b04dff) 1; }
    @media (orientation:portrait) { #v2Home { grid-template:auto 25vh minmax(0,1fr) auto auto / 1fr; } #v2Home .hlogo { grid-area:1/1; } #v2Home .hero { grid-area:2/1; } #v2Home .hero img.p { height:112%; left:66%; } #v2Home nav { grid-area:3/1; padding:12px 18px; grid-template-columns:repeat(2,minmax(0,1fr)); grid-template-rows:none !important; grid-auto-rows:minmax(50px,1fr); overflow:auto; scrollbar-width:none; gap:8px; } #v2Home .news { grid-area:4/1; margin:0 18px 8px; } #v2Home #wrestler-grid { grid-area:5/1; } }
    @media (max-height:640px) and (orientation:landscape) { #v2Home .card .wrestler-photo,#v2Home .add-icon-box { width:60px; height:60px; } #v2Home .card { width:84px; } #v2Home nav small { display:none; } #v2Home nav { gap:6px; } }
  `);
  let home = null, marks = [], heroT, newsT, heroI = 0, newsI = 0;
  const TILES = [['1', 'CAREER MODE', 'openCareer', 'career'], ['5', 'PLAY ON SCREEN', 'openScreen', 'touch'], ['6', 'REWARDS', 'openRewards', 'rewards'], ['7', 'LOCKER ROOM', 'openLocker', 'stars'], ['8', 'BELT ROOM', 'openBelts', 'belts']];
  const ORD = { 'CHOOSE YOUR MATCH': 2, 'BOOK A SHOW': 3, 'MYSTERY MATCH': 4, 'EWF UNIVERSE': 9, 'STORY LINE': 10, 'PROMO MODE': 11, HISTORY: 12, 'GM OFFICE': 13 };
  const move = (el, to) => { const m = document.createComment('v2'); el.parentNode.insertBefore(m, el); marks.push([m, el]); to.appendChild(el); };
  function homeOn() {
    if (home || !$('wrestler-grid')) return;
    home = document.createElement('main'); home.id = 'v2Home';
    home.innerHTML = '<div class="stage"></div><button type="button" class="hero" aria-label="Open the locker room"></button><div class="hlogo"><img src="logo.png" alt="Ellis\'s Main Event"></div><nav></nav><div class="news"><b>EWF NEWS</b><span></span></div>';
    document.body.prepend(home); marks = [];
    home.addEventListener('scroll', () => { home.scrollTop = 0; });   // Bret's tour scrolls to what he's pointing at: the stage itself never moves
    const nav = home.querySelector('nav');
    document.querySelectorAll('body > .control-panel').forEach(p => { p.querySelectorAll('button').forEach(b => { const o = ORD[(b.textContent || '').trim().toUpperCase()]; if (o) b.dataset.o = o; if (o === 2 || o === 3) b.classList.add('big'); b.style.setProperty('--k', { 4: '#e3131b', 9: '#f5c542' }[o] || '#4d5a80'); }); move(p, nav); });
    TILES.forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.dataset.o = t[0]; b.dataset.v2t = t[3]; if (t[0] === '1') b.className = 'big'; b.onclick = () => V2[t[2]] && V2[t[2]](); nav.appendChild(b); });
    move($('wrestler-grid'), home);
    home.querySelector('.hero').onclick = () => { if (V2.on('stars') && V2.roster().length) V2.openLocker(home.dataset.hero); };
    document.body.classList.add('v2-home-on'); tiles(); hero(); news();
    clearInterval(heroT); heroT = setInterval(() => { if (V2.home() && !document.hidden) hero(); }, 11000);
    clearInterval(newsT); newsT = setInterval(() => { if (V2.home() && !document.hidden) news(); }, 6500);
  }
  function homeOff() {
    if (!home) return; clearInterval(heroT); clearInterval(newsT);
    marks.forEach(([m, el]) => { m.parentNode.insertBefore(el, m); m.remove(); }); marks = []; home.remove(); home = null; document.body.classList.remove('v2-home-on'); document.querySelectorAll('.control-panel button').forEach(b => { b.classList.remove('big'); b.style.removeProperty('--k'); });
  }
  function tiles() {
    if (!home) return;
    home.classList.toggle('hand', !!(V2.hand && V2.hand())); home.classList.toggle('fresh', played() < 1);
    home.querySelectorAll('[data-v2t]').forEach(b => {
      const k = b.dataset.v2t; b.style.display = V2.on(k) ? '' : 'none'; if (!V2.on(k)) return;
      const t = TILES.find(x => x[3] === k); let sub = '', x = '';
      if (k === 'career') { const c = V2.careerNow && V2.careerNow(), w = c && W(c.id); sub = w ? `${w.name}: season ${c.season}, week ${Math.min(12, c.week)}` : 'Pick a superstar. Win WrestleMania.'; if (w) x = V2.poseImg(w); }
      if (k === 'touch') sub = 'No figures needed'; if (k === 'stars') sub = 'Every superstar\'s story'; if (k === 'belts') sub = 'Who holds the gold?';
      if (k === 'rewards') { const r = V2.rewardState(); sub = r.ready ? 'A crate is ready to open!' : r.need ? `${r.need - r.t} ticket${r.need - r.t === 1 ? '' : 's'} to the next one` : 'All unlocked!'; x = r.need ? `<div class="v2-bar gold"><i style="width:${Math.min(1, r.t / r.need) * 100}%"></i></div>` : ''; b.classList.toggle('new', r.ready); }
      if (k === 'career') b.classList.toggle('new', !V2.LS.get('ewf_v2_career', null));
      b.innerHTML = `${t[1]}<small>${esc(sub)}</small>${x}`;
    });
  }
  function hero() {
    if (!home) return; const h = home.querySelector('.hero'), list = V2.roster().filter(w => !V2.hurt(w.id));
    if (!list.length) { h.innerHTML = `<div class="cap" style="--c:#e3131b"><b>SIGN YOUR FIRST SUPERSTAR</b><span>Tap the + and enter the code from the box</span></div>`; return; }
    const c = V2.careerNow && V2.careerNow(), P = [];
    if (c && W(c.id) && V2.on('career')) P.push([W(c.id), `CAREER MODE: SEASON ${c.season}, WEEK ${Math.min(12, c.week)}`]);
    list.forEach(w => { const b = V2.beltsOf(w.id); if (b.length) P.push([w, `${V2.BELTS[b[0]].name.toUpperCase().replace('CHAMPIONSHIP', 'CHAMPION')}`]); });
    list.forEach(w => { let f = ''; try { f = getWrestlerMomentum(w.id).status; } catch (e) {} if (f === 'fire') P.push([w, 'ON FIRE RIGHT NOW']); });
    if (P.length < 3) list.slice(0, 4).forEach(w => P.push([w, V2.bio(w).nick]));
    const [w, t] = P[heroI++ % P.length]; home.dataset.hero = w.id;
    h.innerHTML = `${V2.poseImg(w, 'p')}<div class="cap" style="--c:${V2.bio(w).c[0]}"><b>${esc(w.name)}</b><span>${esc(t)}</span></div>`;
  }
  function news() {
    if (!home) return; const L = (V2.on('chaos') && V2.news ? V2.news() : []).slice(0, 6).map(n => `${n.i} ${n.t}`);
    try { const st = V2.stolen(); Object.keys(st).forEach(k => L.unshift(`🥷 ${W(st[k].by).name} still has the stolen ${V2.BELTS[k].name}!`)); } catch (e) {}
    try { (window.ewfGetBookings() || []).slice(0, 3).forEach(b => { const n = (b.ids || []).map(i => (W(i) || {}).name).filter(Boolean); if (n.length > 1) L.push(`📋 Booked for the next show: ${n.join(' vs ')}`); }); } catch (e) {}
    const h = V2.holders(); if (h.whc && W(h.whc)) L.push(`🏆 ${W(h.whc).name} is the World Heavyweight Champion`);
    if (!L.length) L.push(played() ? '🎙️ Book a show and see what happens!' : '🎙️ A new era starts today. Welcome to the EWF!');
    const s = home.querySelector('.news span'), n = s.cloneNode(); n.textContent = L[newsI++ % L.length]; s.replaceWith(n);
  }
  const syncHome = () => { V2.on('home') ? homeOn() : homeOff(); tiles(); };
  addEventListener('DOMContentLoaded', () => setTimeout(syncHome, 0));
  V2.hook('switch', () => { syncHome(); hero(); }); ['ready', 'grid', 'closed', 'result', 'showend'].forEach(e => V2.hook(e, () => { tiles(); }));
  V2.hook('ready', () => { hero(); news(); });
  // after the first match the new rooms open up, and Bret says so. Once only
  V2.css('hello', `#v2Hello .v2-body { display:grid; grid-template-columns:minmax(0,34%) minmax(0,1fr); gap:28px; overflow:hidden; } #v2Hello .hero { position:relative; } #v2Hello .hero img { position:absolute; left:50%; bottom:12%; width:82%; transform:translateX(-50%); border:8px solid #fff; box-shadow:0 18px 44px #000; } #v2Hello .r { display:flex; flex-direction:column; justify-content:center; gap:14px; } #v2Hello h2 { font:400 clamp(1.8rem,4vw,3.1rem)/1 var(--disp); margin:0; text-align:left; } #v2Hello .d { background:rgba(18,22,36,.94); border-left:8px solid var(--k); padding:14px 18px; font:400 1.25rem/1.1 var(--disp); } #v2Hello .d small { display:block; font:600 1.22rem/1.2 var(--cond); color:#d5dcec; margin-top:5px; } @media (orientation:portrait) { #v2Hello .v2-body { grid-template-columns:1fr; grid-template-rows:26vh 1fr; } #v2Hello .hero img { width:auto; height:92%; bottom:0; } }`);
  let free = 0;
  setInterval(() => {
    if (!home || !V2.ready || V2.LS.get('ewf_v2_hello', null) || played() < 1) return;
    if (!V2.home() || (window.ewfScreenBusy && window.ewfScreenBusy()) || document.querySelector('.ewf-tut-bubble') || ['levelUpOverlay', 'unlockShowcaseOverlay', 'achievementPopup'].some(i => V2.vis(i) && getComputedStyle($(i)).opacity !== '0')) { free = 0; return; }
    if (++free < 4) return; V2.LS.set('ewf_v2_hello', 1);
    const L = [['career', 'CAREER MODE', 'Pick one superstar and take them all the way to WrestleMania.', '#e3131b'], ['stars', 'LOCKER ROOM', 'Your superstars get stronger every time they wrestle.', '#1273ff'], ['rewards', 'REWARDS', 'Every match earns tickets. Tickets open crates!', '#f5c542'], ['touch', 'PLAY ON SCREEN', 'No figures with you? Wrestle right here with your fingers.', '#18b65a']].filter(x => V2.on(x[0]));
    if (!L.length) return;
    const s = V2.screen({ id: 'v2Hello', bg: 'locker_room_bg.png' });
    s.body.innerHTML = `<div class="hero"><img src="brethart.png" alt="Bret Hart"></div><div class="r"><h2>NICE WORK, GM! NEW DOORS JUST OPENED.</h2>${L.map(x => `<div class="d" style="--k:${x[3]}">${x[1]}<small>${x[2]}</small></div>`).join('')}<div><button type="button" class="v2-btn blue big">LET ME IN! ▶</button></div></div>`;
    s.body.querySelector('.v2-btn').onclick = () => { s.remove(); tiles(); };
  }, 900);
  const once = new MutationObserver(() => { if (!document.querySelector('.v2-screen')) tiles(); });
  addEventListener('DOMContentLoaded', () => once.observe(document.body, { childList: true }));

  /* ==========================================================================
     2. THE BIG MATCH BOARD: covers the video half of the live screen
     ========================================================================== */
  V2.css('board', `
    #v2Board { position:absolute; left:0; top:0; bottom:0; width:50%; z-index:204; pointer-events:none; overflow:hidden; background:linear-gradient(180deg,rgba(6,8,15,.97) 8%,rgba(6,8,15,.2) 34%,rgba(6,8,15,.2) 55%,rgba(6,8,15,.96) 84%); font-family:var(--disp); }
    #v2Board .ps { position:absolute; inset:9% 0 20%; } #v2Board .ps img { position:absolute; bottom:0; height:100%; max-width:none; object-fit:contain; transform:translateX(-50%); filter:drop-shadow(0 12px 22px #000); } #v2Board .ps img.r { transform:translateX(-50%); }
    #v2Board .ck { position:absolute; top:12px; left:0; right:0; text-align:center; font-size:clamp(3rem,7.6vw,6rem); line-height:1; font-variant-numeric:tabular-nums; text-shadow:0 5px 0 #000,0 0 26px #000; z-index:2; }
    #v2Board .lo { position:absolute; left:0; right:0; bottom:0; padding:0 22px 20px; } #v2Board .nm { display:flex; justify-content:space-between; align-items:flex-end; gap:14px; font-size:clamp(1.3rem,2.7vw,2.2rem); line-height:1; margin-bottom:12px; text-transform:uppercase; } #v2Board .nm div:last-child { text-align:right; }
    #v2Board .cr { display:flex; align-items:center; gap:12px; font:700 1.35rem/1 var(--cond); } #v2Board .cr .v2-bar { flex:1; height:22px; border:2px solid #fff; } #v2Board .cr i { background:linear-gradient(90deg,#1273ff,#f5c542 60%,#e3131b); transition:width .5s; } #v2Board .ct { display:flex; gap:8px; margin-bottom:12px; flex-wrap:wrap; } #v2Board .cr.mad { animation:v2sh .3s infinite; }
    body.v2-board .split-screen-mode #matchTelemetryDeck { zoom:1.16; } body.v2-board .split-screen-mode #qmStepWinner > img { display:none !important; }
    @media (max-width:768px) and (orientation:portrait),(max-width:600px) { #v2Board { width:100%; bottom:55vh; } }
  `);
  V2.hype = 18; let boardFor = -1;
  function board() {
    const m = (() => { try { return activeBookedMatch; } catch (e) { return null; } })(), split = $('videoModal') && $('videoModal').classList.contains('split-screen-mode');
    let b = $('v2Board'); const live = V2.on('board') && V2.live() && split && V2.vis('qmStepWinner') && m && (m.participants || []).length >= 2;
    if (!live) { if (b) b.remove(); boardFor = -1; return; }
    const ps = m.participants.filter(Boolean), key = ps.map(p => p.id).join() + (window.__ewfMatchSerial || 0);
    if (!b || boardFor !== key) {
      if (b) b.remove(); boardFor = key; b = document.createElement('div'); b.id = 'v2Board';
      const half = m.formatKey === 'handicap' ? 1 : m.formatKey === 'triple' ? 2 : Math.ceil(ps.length / 2), L = ps.slice(0, half), Q = ps.slice(half), n = ps.length;
      const im = (l, right) => l.slice(0, 3).map((w, i) => { const span = n === 2 ? 0 : 15, x = m.formatKey === 'triple' ? (right ? 82 : 18 + i * 32) : (right ? 74 : 26) + (i - (Math.min(3, l.length) - 1) / 2) * span; return V2.poseImg(w, right ? 'r' : '').replace('<img ', `<img style="left:${x}%;height:${n > 2 ? 78 : 100}%" `); }).join('');
      b.innerHTML = `<div class="ps">${im(L)}${im(Q, 1)}</div><div class="ck">00:00</div><div class="lo"><div class="ct"></div><div class="nm">${(m.formatKey === 'triple' ? ps.map(w => [w]) : [L, Q]).map(t => `<div>${t.slice(0, 5).map(w => esc(w.name)).join('<br>')}</div>`).join('')}</div><div class="cr"><span>CROWD</span><div class="v2-bar"><i></i></div></div></div>`;
      document.querySelector('#videoModal .video-wrapper').appendChild(b);
    }
    let s = 0; try { s = liveMatchElapsedSeconds; } catch (e) {} b.querySelector('.ck').textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    b.querySelector('.cr i').style.width = V2.hype + '%'; b.querySelector('.cr').classList.toggle('mad', V2.hype > 92);
    const p = m.__pad || {}, T = [['kickout', 'KICK OUTS'], ['ropes', 'ROPE BREAKS'], ['table', 'TABLES'], ['chair', 'CHAIR SHOTS'], ['miss', 'OFF THE LADDER'], ['cage', 'CAGE SLAMS']].filter(x => p[x[0]]).map(x => `<span class="v2-tag">${x[1]} ${p[x[0]]}</span>`).join(''), ct = b.querySelector('.ct'); if (ct.dataset.v !== T) { ct.dataset.v = T; ct.innerHTML = T; }
  }
  setInterval(() => { V2.hype = Math.max(18, V2.hype - .5); try { board(); } catch (e) {} }, 500);
  const pump = n => { V2.hype = V2.clamp(V2.hype + n, 0, 100); };
  V2.hook('bell', () => { V2.hype = 34; });
  V2.hook('fx', f => pump({ cheer: 16, omg: 30, table: 32, chair: 20, cage: 20 }[f] || 8));
  V2.hook('pad', () => pump(24));

  /* ==========================================================================
     3. FULL-SCREEN IMPACTS: V1's small pad banner becomes a full-screen moment
     ========================================================================== */
  V2.css('impact', `
    body.v2-impact .ewf15-padbanner { visibility:hidden !important; }
    #v2Hit { position:fixed; inset:0; z-index:2147483400; pointer-events:none; display:flex; align-items:center; justify-content:center; overflow:hidden; } #v2Hit .bar { position:absolute; left:-10%; right:-10%; height:38%; background:var(--c); transform:rotate(-4deg); animation:v2bar .3s cubic-bezier(.2,.9,.2,1) both; box-shadow:0 0 70px #000; } @keyframes v2bar { from { transform:rotate(-4deg) scaleY(0); } } #v2Hit b { position:relative; font:400 clamp(3rem,10.4vw,8.6rem)/.92 var(--disp); color:#fff; text-align:center; text-shadow:0 7px 0 rgba(0,0,0,.55); transform:rotate(-4deg); animation:v2hw .34s cubic-bezier(.2,1.6,.4,1) both; max-width:96%; text-transform:uppercase; } @keyframes v2hw { from { transform:rotate(-4deg) scale(2.6); opacity:0; } } #v2Hit.go { opacity:0; transition:opacity .25s; }
    #v2Pin { position:fixed; left:0; right:0; bottom:0; z-index:2147483399; pointer-events:none; background:#fff; color:#0a0c14; font:400 clamp(2.4rem,7vw,5.4rem)/1 var(--disp); text-align:center; padding:16px; animation:v2pinp .5s infinite alternate; } @keyframes v2pinp { to { background:#ffe14d; } }
    .v2shake { animation:v2sh .36s; }
  `);
  let hitT;
  V2.impact = (text, col) => {
    const o = $('v2Hit'); if (o) o.remove(); const p = $('v2Pin'); if (p) p.remove();
    const d = document.createElement('div'); d.id = 'v2Hit'; d.style.setProperty('--c', col || 'var(--red)'); d.innerHTML = `<div class="bar"></div><b>${esc(text)}</b>`; const h = V2.host(); (h === document.body && V2.vis('videoModal') ? $('videoModal') : h).appendChild(d);
    if (V2.burst) V2.burst(d, innerWidth / 2, innerHeight / 2, ['#fff', '#ffe14d'], 40);
    const w = document.querySelector('#videoModal .video-wrapper'); if (w) { w.classList.remove('v2shake'); void w.offsetWidth; w.classList.add('v2shake'); }
    clearTimeout(hitT); hitT = setTimeout(() => { d.classList.add('go'); setTimeout(() => d.remove(), 260); }, 1550);
  };
  const seen = new MutationObserver(l => l.forEach(r => r.addedNodes.forEach(n => { if (n.nodeType === 1 && n.classList.contains('ewf15-padbanner') && V2.on('impact')) { const t = n.textContent; setTimeout(() => { const c = (n.style.background.match(/rgb\([^)]*\)|#[0-9a-f]{3,8}/i) || [])[0]; V2.impact(t, c); }, 0); } })));
  addEventListener('DOMContentLoaded', () => { seen.observe(document.body, { childList: true }); if ($('videoModal')) seen.observe($('videoModal'), { childList: true }); });
  document.addEventListener('fullscreenchange', () => { const e = document.fullscreenElement; if (e && e !== document.body && e !== $('videoModal')) seen.observe(e, { childList: true }); });
  // the pad tells us the moment it's pressed, so the pin can have some suspense (without giving the result away)
  let cheerAt = 0;
  setInterval(() => { if (typeof window.ewfPadTestRefresh !== 'function') window.ewfPadTestRefresh = press; }, 1000);
  function press() {
    let e; try { e = EWF_PAD.log[0]; } catch (x) {} if (!e) return; V2.padAt = Date.now(); V2.touched();
    if (e.live && V2.on('impact')) { const k = String(e.result || '').split(':')[0], t = { pinfall: 'THE PIN...', submission: 'THE SUBMISSION...', ladder: 'REACHING FOR IT...', rumble: 'OVER THE TOP...?', cage: 'CLIMBING OUT...' }[/: /.test(e.result) ? k : ''];
      if (t) { const o = $('v2Pin'); if (o) o.remove(); const d = document.createElement('div'); d.id = 'v2Pin'; d.textContent = t; (V2.vis('videoModal') ? $('videoModal') : V2.host()).appendChild(d); setTimeout(() => d.remove(), 14000); } }
    // pads 4 and 8 mean the same as on the printed guide, but the crowd can join in during entrances too
    if (!e.live && V2.on('names') && [4, 8].includes(e.pad) && /no live match/.test(e.result || '') && $('nameplateContainer') && V2.vis('player-container') && !V2.live() && Date.now() - cheerAt > 700) { cheerAt = Date.now(); const f = V2.pick(EWF_PAD.PADS[e.pad].files); V2.sfx('sounds/' + encodeURIComponent(f), .9); V2.pyro($('videoModal'), ['#fff', '#f5c542'], 700, 100001); }
  }
  V2.hook('closed', () => ['v2Hit', 'v2Pin', 'v2Board'].forEach(i => { const e = $(i); if (e) e.remove(); }));

  /* ==========================================================================
     4. TV NAME GRAPHIC AND PYRO, in time with V1's nameplate
     ========================================================================== */
  V2.css('names', `
    body.v2-names #nameplateContainer { visibility:hidden !important; }
    #v2Name { position:absolute; left:0; bottom:21%; z-index:99990; pointer-events:none; display:flex; align-items:stretch; filter:drop-shadow(0 10px 22px #000); animation:v2nm .5s cubic-bezier(.2,.9,.2,1) both; max-width:82%; } @keyframes v2nm { from { transform:translateX(-105%); } } #v2Name.bye { transform:translateX(-105%); transition:transform .4s ease-in; animation:none; } #v2Name .a { background:var(--c); width:18px; } #v2Name .b { background:rgba(8,10,18,.95); padding:16px 40px 16px 26px; } #v2Name h2 { font:400 clamp(2.4rem,6.6vw,5.4rem)/.95 var(--disp); margin:0; color:#fff; text-transform:uppercase; text-align:left; } #v2Name p { font:700 clamp(1.25rem,2.5vw,2.05rem)/1.05 var(--cond); margin:8px 0 0; color:var(--d); } #v2Name img { height:clamp(74px,12vh,120px); align-self:center; padding:0 18px; background:none; filter:drop-shadow(0 5px 8px #000); }
  `);
  addEventListener('DOMContentLoaded', () => { const np = $('nameplateContainer'); if (!np) return; let on = false;
    new MutationObserver(() => {
      const a = np.classList.contains('active'); if (a === on) return; on = a; const o = $('v2Name'); if (o) { if (a) o.remove(); else { o.classList.add('bye'); setTimeout(() => o.remove(), 450); } }
      if (!a || !V2.on('names')) return;
      let w = null, post = false, promo = false; try { w = currentPlayingWrestler; post = isMatchPostScreenActive; promo = isPromoMode; } catch (e) {}
      const txt = ($('nameplateText') || {}).textContent || (w && w.name) || '', real = w && V2.bio(w), same = w && txt.toUpperCase().includes(w.name.toUpperCase()), s = same && V2.on('stars') ? V2.star(w.id) : null, belts = same ? V2.beltsOf(w.id) : [];
      const d = document.createElement('div'); d.id = 'v2Name'; d.style.setProperty('--c', real ? real.c[0] : '#e3131b'); d.style.setProperty('--d', real ? real.c[1] : '#fff');
      d.innerHTML = `<div class="a"></div><div class="b"><h2>${esc(txt)}</h2>${same ? `<p>${esc(real.nick)}${s ? `${s.w ? `  ·  ${s.w} WIN${s.w === 1 ? '' : 'S'}` : ''}  ·  LEVEL ${s.lv}` : ''}</p>` : ''}</div>${belts.length ? `<img src="${esc(V2.BELTS[belts[0]].img(w.id))}" alt="">` : ''}`;
      $('videoModal').appendChild(d); if (real && !post && !promo && V2.pyro) V2.pyro($('videoModal'), V2.pyroCol(w), 2600, 99980);
    }).observe(np, { attributes: true, attributeFilter: ['class'] });
  });

  /* 5. WINNER */
  V2.hook('winner', () => { if (V2.$('v2Ring')) return; try { if (activeBookedMatch.__v2screen) return; const w = currentMatchSummary.winner, c = V2.bio(w).c.concat('#fff'), k = V2.using('party'), h = $('videoModal'); k ? V2.party(h, k, c, 5200, 100001) : V2.pyro(h, c, 3400, 100001); } catch (e) {} }, 'party');

  /* ==========================================================================
     6. TONIGHT, and the end of the show
     ========================================================================== */
  V2.css('tv', `
    #v2Tonight .v2-body { display:grid; grid-template-rows:minmax(0,1fr) auto; gap:14px; overflow:hidden; } #v2Tonight .ls { overflow:auto; display:grid; grid-template-columns:repeat(var(--n),minmax(0,1fr)); gap:12px; align-content:center; scrollbar-width:none; } #v2Tonight .m { position:relative; background:linear-gradient(100deg,var(--a),#0b0d16 48%,#0b0d16 52%,var(--b)); height:clamp(118px,19vh,164px); overflow:hidden; animation:v2rise3 .45s both cubic-bezier(.2,.9,.2,1); } @keyframes v2rise3 { from { opacity:0; transform:translateY(40px); } } #v2Tonight .m.top { grid-column:1/-1; height:clamp(170px,30vh,260px); } #v2Tonight .m img { position:absolute; top:4%; height:190%; left:15%; transform:translateX(-50%); max-width:none; } #v2Tonight .m img.r { left:85%; transform:translateX(-50%); } #v2Tonight .m .t { position:absolute; left:26%; right:26%; top:50%; transform:translateY(-50%); text-align:center; font:400 clamp(.95rem,1.7vw,1.3rem)/1.12 var(--disp); text-shadow:0 2px 6px #000; } #v2Tonight .m.top .t { font-size:clamp(1.4rem,3vw,2.3rem); } #v2Tonight .m small { display:block; font:700 1.12rem/1.1 var(--cond); color:var(--gold); margin:0 0 5px; }
    #v2Credits .v2-body { display:grid; grid-template-columns:auto minmax(0,1fr); gap:34px; padding:22px 40px; overflow:hidden; align-items:center; } #v2Credits .mag { position:relative; height:min(86vh,760px); aspect-ratio:.76; background:linear-gradient(180deg,var(--c),#0a0c14); overflow:hidden; box-shadow:0 24px 60px #000; border:10px solid #fff; color:#fff; } #v2Credits .mag h2 { position:absolute; top:8px; left:0; right:0; text-align:center; font:400 clamp(3.4rem,13vh,7rem)/.9 var(--disp); margin:0; color:#fff; } #v2Credits .mag .iss { position:absolute; z-index:2; text-shadow:0 1px 5px #000; top:calc(13vh + 10px); left:0; right:0; text-align:center; font:700 1.15rem var(--cond); } #v2Credits .mag img { position:absolute; bottom:-6%; left:50%; height:90%; transform:translateX(-50%); max-width:none; filter:drop-shadow(0 10px 24px #000); } #v2Credits .mag .hl { position:absolute; left:0; right:0; bottom:0; padding:70px 16px 16px; background:linear-gradient(0deg,#07080d 35%,transparent); font:400 clamp(1.15rem,2.4vw,1.7rem)/1.05 var(--disp); } #v2Credits .mag .hl small { display:block; font:700 1.2rem/1.1 var(--cond); color:var(--gold); margin-top:5px; }
    #v2Credits .cr { height:100%; overflow:hidden; position:relative; -webkit-mask:linear-gradient(transparent,#000 12%,#000 88%,transparent); mask:linear-gradient(transparent,#000 12%,#000 88%,transparent); } #v2Credits .roll { position:absolute; left:0; right:0; text-align:center; animation:v2roll var(--t) linear both; } @keyframes v2roll { from { top:100%; transform:none; } to { top:50%; transform:translateY(-100%) translateY(140px); } } #v2Credits .roll p { font:600 1.25rem/1.2 var(--cond); color:var(--mute); margin:22px 0 4px; } #v2Credits .roll b { font:400 clamp(1.2rem,2.4vw,1.75rem)/1.15 var(--disp); display:block; } #v2Credits .v2-btn { position:absolute; right:26px; bottom:22px; z-index:4; }
    @media (orientation:portrait) { #v2Credits .v2-body { grid-template-columns:1fr; grid-template-rows:auto minmax(0,1fr); justify-items:center; } #v2Credits .mag { height:52vh; } #v2Credits .cr { width:100%; } #v2Tonight .ls { grid-template-columns:1fr; } }
  `);
  const showNm = k => { try { return getShowName(k); } catch (e) { return k; } };
  V2.hook('showstart', () => {   // if the show opens with a storyline, that goes first
    const s0 = window.activeShowSession; let n = 0;
    const go = () => { if (!s0 || window.activeShowSession !== s0 || ++n > 400) return; if (V2.vis('storylineModal') || (V2.vis('videoModal') && n > 1)) return setTimeout(go, 350); tonight(); };
    setTimeout(go, 450);
  }, 'tv');
  function tonight() {
    const s = window.activeShowSession; if (!s || !Array.isArray(s.bouts) || !s.bouts.length || $('v2Tonight')) return;
    const B = s.bouts.filter(b => (b.participants || []).length >= 2); if (!B.length) return;
    const nm = l => l.map(w => esc(w.name.toUpperCase())).join(l.length > 2 ? ', ' : ' &amp; ');
    const sc = V2.screen({ id: 'v2Tonight', top: true, title: `Tonight on ${showNm(s.showKey)}`, sub: `${s.bouts.length} matches. Get your figures ready!`, bg: `${s.showKey}_highlights_bg.png`, back: false });
    sc.body.innerHTML = `<div class="ls" style="--n:${B.length - 1 > 4 ? 3 : Math.max(1, Math.min(2, B.length - 1))}">${B.slice().reverse().map((b, i) => { const p = b.participants, h = b.formatKey === 'handicap' ? 1 : Math.ceil(p.length / 2), team = ['tag', 'handicap', 'survivor'].includes(b.formatKey), l = p.slice(0, h), r = p.slice(h), rum = p.length > 6; return `<div class="m ${i ? '' : 'top'}" style="--a:${V2.bio(p[0]).c[0]};--b:${V2.bio(p[p.length - 1]).c[0]};animation-delay:${i * .12}s">${V2.poseImg(p[0])}${V2.poseImg(r[0] || p[1], 'r')}<div class="t"><small>${esc(b.isTitleMatch ? b.titleName : b.matchType).toUpperCase()}</small>${rum ? `${p.length} SUPERSTARS` : team ? `${nm(l)}<br>vs<br>${nm(r)}` : p.map(w => esc(w.name.toUpperCase())).join(p.length > 2 ? ' vs ' : '<br>vs<br>')}</div></div>`; }).join('')}</div><button type="button" class="v2-btn red big" style="text-align:center">START THE SHOW ▶</button>`;
    V2.sfx('hof_fanfare.mp3', .4); sc.body.querySelector('.v2-btn').onclick = () => { sc.remove(); V2.pyro($('bookShowCardModal') || document.body, ['#fff', '#f5c542'], 900); };
  }
  let ended = null;
  V2.hook('showend', info => { ended = info; }, 'tv');
  setInterval(() => {
    if (!ended || !V2.ready) return; if (Date.now() - ended.at > 1200000) { ended = null; return; }
    if (!V2.home() || (window.ewfScreenBusy && window.ewfScreenBusy()) || document.querySelector('.ewf-tut-bubble, .v2-screen') || ['levelUpOverlay', 'unlockShowcaseOverlay'].some(i => V2.vis(i))) { ended.free = 0; return; }
    if (++ended.free < 3) return; const e = ended; ended = null; credits(e);
  }, 600);
  function credits(e) {
    const done = e.bouts.filter(b => b.winnerObj); if (!done.length) return; const main = done[done.length - 1], w = main.winnerObj, best = done.slice().sort((a, b) => (b.rating || 0) - (a.rating || 0))[0];
    let no = 1; try { no = getShowHistory().length; } catch (x) {}
    const s = V2.screen({ id: 'v2Credits', top: true, bg: `${e.key}_highlights_bg.png` }), rows = done.map(b => [`${b.isTitleMatch ? b.titleName : b.matchType}`, `${b.winnerName} beat ${String(b.loserName).toUpperCase()}`]).concat([['Match of the night', `${best.winnerName} ${'★'.repeat(best.rating || 0)}`], ['At the commentary desk', 'BRET HART AND KING CORBIN'], ['Ringside sound', 'THE EWF SOUND PAD'], ['General Manager', 'ELLIS'], ['', 'THANKS FOR WATCHING THE EWF']]);
    s.body.innerHTML = `<div class="mag" style="--c:${V2.bio(w).c[0]}"><h2>EWF</h2><div class="iss">THE MAGAZINE  ·  ISSUE ${no}</div>${V2.poseImg(w)}<div class="hl">${esc((main.titleWon ? `${main.winnerName}: the new champion!` : `${main.winnerName} wins the main event!`).toUpperCase())}<small>${esc(showNm(e.key))}: the full story, by GM Ellis</small></div></div><div class="cr"><div class="roll" style="--t:${10 + rows.length * 1.6}s">${rows.map(r => `<p>${esc(r[0])}</p><b>${esc(r[1])}</b>`).join('')}</div></div>`;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'v2-btn blue'; b.textContent = 'GOODNIGHT! ▶'; b.onclick = () => { s.remove(); if (V2.claimReward) V2.claimReward(() => {}); }; s.appendChild(b);
  }
  V2.creditsTest = credits;

  /* ==========================================================================
     7. ARENA SCREEN SAVER
     ========================================================================== */
  V2.css('idle', `#v2Idle { position:fixed; inset:0; z-index:7900; background:#07080d; color:#fff; overflow:hidden; cursor:pointer; } #v2Idle .s { position:absolute; inset:0; background:linear-gradient(100deg,var(--c) 0 34%,#0a0c14 72%); animation:v2fade .8s both; } @keyframes v2fade { from { opacity:0; } } #v2Idle .s img.p { position:absolute; left:28%; bottom:-6%; height:112%; max-width:none; transform:translateX(-50%); filter:drop-shadow(0 20px 40px #000); animation:v2slow 9s linear both; } @keyframes v2slow { from { transform:translateX(-56%) scale(1); } to { transform:translateX(-46%) scale(1.06); } } #v2Idle h2 { position:absolute; left:47%; right:3%; top:26%; font:400 clamp(3rem,8.4vw,7.4rem)/.92 var(--disp); margin:0; text-transform:uppercase; text-align:left; } #v2Idle h2 small { display:block; font:700 clamp(1.5rem,3.3vw,2.8rem)/1.05 var(--cond); margin-top:16px; color:var(--d); } #v2Idle .bl { position:absolute; left:47%; bottom:9%; display:flex; gap:20px; } #v2Idle .bl img { height:19vh; filter:drop-shadow(0 8px 14px #000); } #v2Idle .lg { position:absolute; right:26px; bottom:22px; height:9vh; }`);
  let lastTouch = Date.now(); ['pointerdown', 'keydown', 'touchstart'].forEach(e => addEventListener(e, () => { lastTouch = Date.now(); const i = $('v2Idle'); if (i) setTimeout(() => i.remove(), 30); }, true));
  V2.idleNow = () => { lastTouch = 0; };
  V2.touched = () => { lastTouch = Date.now(); const i = $('v2Idle'); if (i) i.remove(); };   // a pad press wakes the stage up too
  let slideAt = 0, si = 0;
  setInterval(() => {
    const el = $('v2Idle');
    if (el && (!V2.home() || V2.vis('videoModal') || (window.ewfScreenBusy && window.ewfScreenBusy()))) { el.remove(); lastTouch = Date.now(); return; }   // something has started: get out of the way
    if (!el) { if (!V2.ready || !V2.on('idle') || document.hidden || Date.now() - lastTouch < 90000 || !V2.home() || V2.roster().length < 2 || (window.ewfScreenBusy && window.ewfScreenBusy()) || document.querySelector('.ewf-tut-bubble')) return; const n = document.createElement('div'); n.id = 'v2Idle'; document.body.appendChild(n); slideAt = 0; }
    if (Date.now() - slideAt < 8200) return; slideAt = Date.now(); const r = V2.roster().filter(w => !V2.hurt(w.id)); if (!r.length) return; const w = r[si++ % r.length], b = V2.bio(w), belts = V2.beltsOf(w.id), s = V2.on('stars') ? V2.star(w.id) : null;
    $('v2Idle').innerHTML = `<div class="s" style="--c:${b.c[0]};--d:${b.c[1]}">${V2.poseImg(w, 'p')}<h2>${esc(w.name)}<small>${esc(b.nick)}${s && s.w ? `<br>${s.w} WIN${s.w === 1 ? '' : 'S'}` : ''}</small></h2><div class="bl">${belts.map(k => `<img src="${esc(V2.BELTS[k].img(w.id))}" alt="">`).join('')}</div><img class="lg" src="logo_notext.png" alt=""></div>`;
  }, 1000);
})();

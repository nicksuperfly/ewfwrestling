// V2: ON-SCREEN MATCHES. A touch wrestling game for the iPad (or the tablet when the figures are packed away).
// The result goes through V1's normal results, so history, belts, feuds and careers all count.
// GM XP and achievements don't: those (and the toys they unlock) are only earned with the real figures.
(function () {
  'use strict';
  const V2 = window.V2; if (!V2) return;
  const { esc, LS } = V2;
  V2.reg('touch', 'ON-SCREEN MATCHES', 'Play a match by touch, no figures or pad needed. Made for the iPad.');
  V2.hand = () => { const f = LS.get('ewf_v2_hand', null); return f === null ? !navigator.requestMIDIAccess : f; };   // iPads can't use the pad, so they start in touch mode

  /* ---------- particles: pyro, confetti, sparks. One canvas per effect, gone when it's finished ---------- */
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fx(host, ms, spawn, z) {
    if (still || !host) return null;
    const c = document.createElement('canvas'); c.className = 'v2fx'; c.style.cssText = `position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:${z || 50}`;
    host.appendChild(c); const r = host.getBoundingClientRect(), W = c.width = Math.max(1, r.width || innerWidth), H = c.height = Math.max(1, r.height || innerHeight), g = c.getContext('2d'), P = [], t0 = performance.now(); let last = t0;
    const loop = t => {
      if (!c.isConnected) return; const dt = Math.min(.05, (t - last) / 1000), age = t - t0; last = t;
      if (age < ms && P.length < 420) spawn(P, W, H, age / ms, dt);
      g.clearRect(0, 0, W, H);
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.l -= dt; if (p.l <= 0 || p.y > H + 60) { P.splice(i, 1); continue; } p.vy += (p.g || 0) * dt; p.vx *= 1 - (p.d || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r = (p.r || 0) + (p.vr || 0) * dt; g.globalAlpha = Math.min(1, p.l * 2.5); g.fillStyle = g.strokeStyle = p.c;
        if (p.k === 'dot') { g.beginPath(); g.arc(p.x, p.y, p.s, 0, 7); g.fill(); } else if (p.k === 'streak') { g.lineWidth = p.s; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * .035, p.y - p.vy * .035); g.stroke(); } else if (p.k === 'beam') { g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.globalAlpha *= .45; g.fillRect(-p.s / 2, 0, p.s, -H * 1.5); g.restore(); } else { g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, Math.cos(p.r * 2.3)); g.fillRect(-p.s, -p.s * .6, p.s * 2, p.s * 1.2); if (p.k === 'note') { g.fillStyle = '#eaffea'; g.fillRect(-p.s * .3, -p.s * .3, p.s * .6, p.s * .6); } g.restore(); } }
      g.globalAlpha = 1; if (age < ms || P.length) requestAnimationFrame(loop); else c.remove();
    };
    requestAnimationFrame(loop); return c;
  }
  const R = V2.rnd, pk = V2.pick;
  const RAIN = ['#ff3b30', '#ffb300', '#ffe14d', '#3ddc5a', '#2f8bff', '#b04dff'];
  V2.party = (host, kind, col = ['#f5c542', '#ffffff'], ms = 3800, z) => fx(host, ms, (P, W, H, k, dt) => {
    const n = x => Math.random() < x * dt;
    if (kind === 'fireworks') { if (n(2.6)) { const x = R(W * .12, W * .88), y = R(H * .1, H * .5), c = pk(col.concat(RAIN)); for (let i = 0; i < 46; i++) { const a = i / 46 * 6.28, v = R(150, 330); P.push({ k: 'streak', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 160, d: 1.3, l: R(.7, 1.3), s: 3, c }); } } return; }
    if (kind === 'laser') { if (n(9)) P.push({ k: 'beam', x: pk([0, W * .5, W]), y: H, vx: 0, vy: 0, r: R(-.9, .9), vr: R(-.7, .7), l: .9, s: R(4, 13), c: pk(col.concat('#ff3bd0', '#2f8bff')) }); return; }
    if (kind === 'stars') { for (let i = 0; i < 3; i++) if (n(22)) P.push({ k: 'streak', x: R(0, W), y: -10, vx: R(-260, -90), vy: R(420, 760), l: 2, s: 4, c: pk(['#ffe14d', '#fff']) }); return; }
    const money = kind === 'money';
    for (let i = 0; i < 4; i++) { if (n(26)) P.push({ k: money ? 'note' : 'paper', x: R(0, W), y: -20, vx: R(-50, 50), vy: R(110, 260), g: 40, l: 5, s: money ? 15 : R(6, 11), r: R(0, 6), vr: R(-5, 5), c: money ? '#2fae57' : pk(col) }); if (k < .3 && n(60)) { const s = pk([0, 1]); P.push({ k: money ? 'note' : 'paper', x: s ? W : 0, y: H * .9, vx: (s ? -1 : 1) * R(160, 620), vy: R(-950, -480), g: 760, d: .5, l: 3, s: money ? 15 : R(6, 11), r: 0, vr: R(-8, 8), c: money ? '#2fae57' : pk(col) }); } }
  }, z);
  V2.pyro = (host, col, ms = 2600, z) => fx(host, ms, (P, W, H, k, dt) => { for (const x of [W * .06, W * .94]) for (let i = 0; i < 5; i++) if (Math.random() < 60 * dt) P.push({ k: 'streak', x: x + R(-8, 8), y: H, vx: R(-70, 70), vy: R(-H * 1.25, -H * .65), g: H * .95, l: R(.6, 1.25), s: R(2, 5), c: pk(col) }); }, z);
  V2.burst = (host, x, y, col, n = 26) => { let done = false; return fx(host, 40, P => { if (done) return; done = true; for (let i = 0; i < n; i++) { const a = R(0, 6.28), v = R(140, 640); P.push({ k: 'streak', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 700, d: 1.5, l: R(.25, .6), s: R(2, 5), c: pk(col) }); } }); };
  V2.pyroCol = w => ({ blue: ['#2f8bff', '#9cd0ff', '#fff'], red: ['#ff3b30', '#ffb300', '#fff'], green: ['#3ddc5a', '#b6ffc4', '#fff'], rainbow: RAIN }[V2.using('pyro')] || V2.bio(w).c.concat('#fff'));

  /* ---------- styles ---------- */
  V2.css('ring', `
    #v2Ring { position:fixed; inset:0; z-index:7600; background:#0a0c14; color:#fff; display:grid; grid-template-rows:minmax(0,1fr) auto; overflow:hidden; user-select:none; -webkit-user-select:none; touch-action:manipulation; padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left); }
    #v2Ring .stage { position:relative; overflow:hidden; background:center/cover; } #v2Ring .stage::before { content:''; position:absolute; inset:0; background:linear-gradient(180deg,rgba(6,8,15,.72),rgba(6,8,15,.12) 45%,rgba(6,8,15,.55)); }
    #v2Ring .mat { position:absolute; left:-6%; right:-6%; bottom:-4%; height:27%; background:linear-gradient(#cdd3df,#8d96ab); clip-path:polygon(13% 0,87% 0,100% 100%,0 100%); } #v2Ring .mat::after { content:''; position:absolute; inset:10% 38%; background:url('logo_notext.png') center/contain no-repeat; opacity:.55; transform:scaleY(.6); }
    #v2Ring .rope { position:absolute; left:5%; right:5%; height:7px; bottom:var(--b); background:var(--c); box-shadow:0 4px 0 rgba(0,0,0,.35); } #v2Ring .post { position:absolute; bottom:20%; width:20px; height:32%; background:linear-gradient(90deg,#596175,#c7cfdf,#596175); } #v2Ring.out .mat,#v2Ring.out .rope,#v2Ring.out .post { display:none; }
    #v2Ring .f { position:absolute; bottom:4%; height:76%; left:30%; transform:translateX(-50%); transition:left .22s cubic-bezier(.3,1.2,.5,1); } #v2Ring .f img { height:100%; max-width:none; display:block; object-fit:contain; filter:drop-shadow(0 12px 16px rgba(0,0,0,.7)); animation:v2br 2.6s ease-in-out infinite; transform-origin:50% 100%; } #v2Ring .f.op { left:70%; } #v2Ring .f .flip { height:100%; }
    @keyframes v2br { 50% { transform:scaleY(1.014); } }
    #v2Ring .f.lunge { left:56%; z-index:3; } #v2Ring .f.op.lunge { left:44%; } #v2Ring .f.hit img { animation:v2ht .4s; } @keyframes v2ht { 20% { transform:translateX(-46px) rotate(-10deg); filter:brightness(2.1); } 60% { transform:translateX(-22px) rotate(-5deg); } } #v2Ring .f.down img { animation:none; transform:rotate(-82deg) translate(-6%,16%); transition:transform .35s cubic-bezier(.5,0,.8,1); filter:brightness(.7); } #v2Ring .f.fly img { animation:v2fl .7s; } @keyframes v2fl { 45% { transform:translateY(-52%) rotate(16deg); } }
    #v2Ring .stage.shake { animation:v2sh .34s; } @keyframes v2sh { 20% { transform:translate(-12px,8px); } 45% { transform:translate(12px,-7px); } 70% { transform:translate(-6px,4px); } }
    #v2Ring .hud { position:absolute; left:0; right:0; top:0; display:grid; grid-template-columns:1fr auto 1fr; gap:14px; padding:12px 18px; z-index:6; align-items:start; } #v2Ring .hud .n { font:400 clamp(1.05rem,2.3vw,1.6rem)/1 var(--disp); text-shadow:0 2px 6px #000; margin-bottom:6px; } #v2Ring .hud .r { text-align:right; } #v2Ring .hp { height:22px; background:rgba(0,0,0,.6); border:2px solid #fff; position:relative; } #v2Ring .hp i { position:absolute; left:0; top:0; bottom:0; background:#18b65a; transition:width .35s; } #v2Ring .r .hp i { left:auto; right:0; } #v2Ring .hp.mid i { background:#f5a623; } #v2Ring .hp.low i { background:#e3131b; }
    #v2Ring .mo { height:9px; background:rgba(0,0,0,.6); margin-top:4px; position:relative; } #v2Ring .mo i { position:absolute; left:0; top:0; bottom:0; background:#ffe14d; transition:width .35s; } #v2Ring .r .mo i { left:auto; right:0; } #v2Ring .mo.full { animation:v2gl .6s infinite alternate; } @keyframes v2gl { to { box-shadow:0 0 18px #ffe14d; } }
    #v2Ring .quit { font:400 1rem var(--disp); background:rgba(0,0,0,.6); color:#fff; border:2px solid #fff; min-width:48px; min-height:44px; cursor:pointer; }
    #v2Ring .word { position:absolute; left:50%; top:42%; transform:translate(-50%,-50%) rotate(-4deg); font:400 clamp(2.2rem,8vw,6.4rem)/.95 var(--disp); text-align:center; z-index:8; pointer-events:none; text-shadow:0 6px 0 #000,0 0 34px rgba(0,0,0,.9); width:94%; animation:v2wd .28s cubic-bezier(.2,1.6,.4,1) both; } @keyframes v2wd { from { transform:translate(-50%,-50%) rotate(-4deg) scale(2.1); opacity:0; } }
    #v2Ring .say { position:absolute; left:0; right:0; bottom:0; z-index:7; background:rgba(7,9,16,.86); padding:9px 18px; font-size:clamp(.98rem,1.7vw,1.18rem); min-height:42px; } #v2Ring .say b { color:var(--gold); font:700 1.1em var(--cond); margin-right:8px; }
    #v2Ring .pad { background:var(--ink); padding:14px 18px 18px; min-height:clamp(168px,25vh,230px); display:flex; flex-direction:column; justify-content:center; gap:10px; } #v2Ring .pad h3 { font:400 1.15rem/1 var(--disp); margin:0; text-align:center; }
    #v2Ring .mv { display:grid; grid-auto-flow:column; grid-auto-columns:minmax(0,1fr); gap:12px; flex:1; } #v2Ring .mv button { border:0; background:var(--c); color:#fff; font:400 clamp(1.1rem,2.4vw,1.75rem)/1.05 var(--disp); padding:10px; cursor:pointer; touch-action:manipulation; min-height:96px; text-shadow:0 2px 0 rgba(0,0,0,.45); box-shadow:inset 0 -9px 0 rgba(0,0,0,.28); } #v2Ring .mv button:active { transform:translateY(5px); box-shadow:none; } #v2Ring .mv small { display:block; font:600 clamp(.95rem,1.6vw,1.2rem)/1.1 var(--cond); margin-top:6px; text-shadow:none; } #v2Ring .mv .fin { background:var(--gold); color:#15120a; text-shadow:none; animation:v2gl .5s infinite alternate; }
    #v2Ring .clock { height:10px; background:#2a3048; } #v2Ring .clock i { display:block; height:100%; background:#fff; width:100%; }
    #v2Ring .win { position:absolute; inset:0; z-index:20; background:rgba(7,9,16,.8) center/cover; display:grid; grid-template-columns:minmax(0,44%) minmax(0,1fr); gap:22px; align-items:center; } #v2Ring .win img.w { height:92vh; max-width:none; justify-self:center; align-self:end; object-fit:contain; } #v2Ring .win h1 { font:400 clamp(2.2rem,6vw,4.6rem)/.96 var(--disp); margin:0 0 12px; text-align:left; } #v2Ring .win .st { font-size:3rem; color:var(--gold); letter-spacing:5px; margin-bottom:18px; } #v2Ring .win p { font:600 1.5rem/1.25 var(--cond); margin:0 0 6px; }
    @media (orientation:portrait) { #v2Ring .f { height:58%; } #v2Ring .f img { max-width:none; } #v2Ring .pad { min-height:32vh; } #v2Ring .mv { grid-auto-flow:row; grid-template-columns:1fr 1fr; } #v2Ring .mv button:last-child:nth-child(odd) { grid-column:span 2; } #v2Ring .win { grid-template-columns:1fr; grid-template-rows:46vh auto; padding:0 24px; align-content:center; } #v2Ring .win img.w { height:46vh; } }
  `);

  /* ---------- the match ---------- */
  const FIN = { 'Submission Match': { b: 'LOCK IN A HOLD!', n: ['TAP?', 'TAP??', 'HE TAPS!'], out: 'ROPE BREAK!', m: 'Submission', w: 'HOLD' }, 'Last Man Standing': { b: 'START THE 10 COUNT!', n: ['3!', '7!', '10!'], out: 'THEY\'RE UP!', m: 'the 10 Count', w: 'COUNT' } };
  const PINF = { b: 'GO FOR THE PIN!', n: ['1!', '2!', '3!'], out: 'KICK OUT!', m: 'Pinfall', w: 'PIN' };
  V2.ringMatch = async cfg => {
    if (V2.$('v2Ring')) return;
    if (window.activeShowSession) return V2.toast('Finish the show first!');
    const [A, B] = cfg.ps, ba = V2.bio(A), bb = V2.bio(B), sa = V2.skills(A.id), sb = V2.skills(B.id), wild = !['Normal Match', 'Submission Match'].includes(cfg.type || 'Normal Match'), F = FIN[cfg.type] || PINF;
    const me = { w: A, hp: 100, mo: 12, s: sa, b: ba }, op = { w: B, hp: 100, mo: 0, s: sb, b: bb }, stat = { kickout: 0, ropes: 0, table: 0, chair: 0, omg: 0, cheer: 0, cage: 0, saved: 0, eliminated: 0, miss: 0, dragged: 0, used: true, method: null }, z = { near: 0, perf: 0, fin: 0, chaos: 0 };
    const place = V2.using('place'), el = document.createElement('div'); el.id = 'v2Ring'; if (place) el.className = 'out';
    el.innerHTML = `<div class="stage" style="background-image:url('${place || (cfg.show || 'raw') + '_highlights_bg.png'}')"><div class="rope" style="--b:27%;--c:#1273ff"></div><div class="rope" style="--b:37%;--c:#fff"></div><div class="rope" style="--b:47%;--c:#e3131b"></div><div class="post" style="left:4%"></div><div class="post" style="right:4%"></div><div class="mat"></div><div class="f me"><div class="flip">${V2.poseImg(A)}</div></div><div class="f op"><div class="flip">${V2.poseImg(B)}</div></div>
      <div class="hud"><div class="l"><div class="n">${esc(A.name.toUpperCase())}</div><div class="hp"><i></i></div><div class="mo"><i></i></div></div><button type="button" class="quit" aria-label="Leave the match">✕</button><div class="r"><div class="n">${esc(B.name.toUpperCase())}</div><div class="hp"><i></i></div><div class="mo"><i></i></div></div></div><div class="say"></div></div><div class="pad"></div>`;
    document.body.appendChild(el);
    try { window.stopBGMForAction(); playRandomMatchCrowd(.2); } catch (e) {}
    const stage = el.querySelector('.stage'), pad = el.querySelector('.pad'), fm = el.querySelector('.f.me'), fo = el.querySelector('.f.op'), t0 = Date.now(); let gone = false;
    const wait = ms => new Promise((r, j) => setTimeout(() => (gone ? j('left') : r()), ms));
    const who = x => (x === me ? fm : fo), other = x => (x === me ? op : me);
    const draw = () => { [['.l', me], ['.r', op]].forEach(([q, x]) => { const h = el.querySelector(q + ' .hp'), m = el.querySelector(q + ' .mo'); h.firstChild.style.width = Math.max(0, x.hp) + '%'; h.className = 'hp ' + (x.hp < 30 ? 'low' : x.hp < 60 ? 'mid' : ''); m.firstChild.style.width = Math.min(100, x.mo) + '%'; m.classList.toggle('full', x.mo >= 100); }); };
    const word = (t, c = '#fff', ms = 900) => { stage.querySelectorAll('.word').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'word'; d.style.color = c; d.textContent = t; stage.appendChild(d); setTimeout(() => d.remove(), ms); };
    const say = (n, t) => { el.querySelector('.say').innerHTML = `<b>${n}</b>${esc(t)}`; };
    const snd = (f, v = .8) => V2.sfx(f.includes(' ') ? 'sounds/' + encodeURIComponent(f) : f, v);
    const cheer = v => { stat.cheer++; snd(`fx - crowd cheer ${1 + Math.floor(Math.random() * 10)}.mp3`, v || .5); };
    const pose = (x, c, ms) => { const n = who(x); n.classList.add(c); if (ms) setTimeout(() => n.classList.remove(c), ms); };
    const btns = (title, list, ms) => new Promise((res, rej) => {
      pad.innerHTML = `<h3>${title}</h3>${ms ? '<div class="clock"><i></i></div>' : ''}<div class="mv">${list.map((b, i) => `<button type="button" data-i="${i}" class="${b.cls || ''}" style="--c:${b.c || '#2a3352'}">${esc(b.t)}${b.s ? `<small>${esc(b.s)}</small>` : ''}</button>`).join('')}</div>`;
      let t; const end = v => { clearTimeout(t); clearInterval(g); gone ? rej('left') : res(v); }, g = setInterval(() => { if (gone) end(); }, 300);
      if (ms) { const i = pad.querySelector('.clock i'); requestAnimationFrame(() => { i.style.transition = `width ${ms}ms linear`; i.style.width = 0; }); t = setTimeout(() => end(null), ms); }
      pad.querySelectorAll('[data-i]').forEach(b => { b.onpointerdown = e => { e.preventDefault(); end(list[+b.dataset.i]); }; b.onclick = () => end(list[+b.dataset.i]); });
    });
    const timing = async (title, o) => { pad.innerHTML = `<h3>${title}</h3><div class="bx"></div>`; await wait(140); const r = await V2.timing(pad.querySelector('.bx'), o); if (gone) throw 'left'; return r; };
    const strike = async (x, name, dmg, kind, perfect) => {
      const y = other(x); pose(x, 'lunge', 380); if (kind === 'fly') pose(x, 'fly', 700);
      await wait(kind === 'fly' ? 420 : 200); y.hp -= dmg; pose(y, 'hit', 420); stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake');
      const r = stage.getBoundingClientRect(); V2.burst(stage, r.width * (y === op ? .66 : .34), r.height * .5, perfect ? ['#ffe14d', '#fff'] : ['#fff', x.b.c[0]], perfect ? 44 : 22);
      snd({ strike: 'slap.mp3', slam: 'mitb_slam.mp3', fly: 'anvil_slam.mp3', chair: 'fx - chair shot 2.mp3', table: `fx - table smash ${1 + Math.floor(Math.random() * 6)}.mp3`, fin: 'pyro_blast.mp3' }[kind], .85);
      word(name + '!', perfect ? '#ffe14d' : '#fff'); draw(); await wait(560);
    };
    const count = async (x, strong) => {   // x is doing the pinning. Returns true for a 3 count
      const y = other(x); who(y).classList.add('down'); pose(x, 'lunge'); snd('heartbeat.mp3', .6);
      let out = false, taps = 0; const needTaps = Math.round(5 + (100 - Math.max(0, y.hp)) / 11 + (strong ? 5 : 0) - y.s[2] / 22), outAt = Math.random() < .5 ? 1 : 2;
      if (y === op) { const p = strong ? .3 + Math.max(0, y.hp) / 160 : y.hp > 45 ? .97 : .42 + Math.max(0, y.hp) / 90; out = Math.random() < Math.min(.97, p) * (1 - z.near * .09); pad.innerHTML = `<h3>${F.w === 'PIN' ? 'STAY DOWN...' : 'COME ON...'}</h3>`; }
      else { pad.innerHTML = `<h3>TAP FAST TO GET OUT! <span></span></h3><div class="mv"><button type="button" style="--c:#e3131b">TAP TAP TAP!</button></div>`; const b = pad.querySelector('button'), h = pad.querySelector('span'); b.onpointerdown = e => { e.preventDefault(); taps++; h.textContent = `${Math.min(taps, needTaps)} / ${needTaps}`; if (taps >= needTaps) out = true; }; }
      for (let i = 0; i < 3; i++) {
        await wait(i === 2 ? 950 : 820);
        if (out && (y === me || i >= outAt)) { word(F.out, '#5db0ff', 1100); who(y).classList.remove('down'); who(x).classList.remove('lunge'); z.near++; if (y === me) stat[F.w === 'HOLD' ? 'ropes' : 'kickout']++; else stat.used = true; cheer(.6); if (i === 2 || y.hp < 15) { stat.omg++; snd('fx - oh my god.mp3', .6); } y.hp = Math.max(y.hp, 7); await wait(1000); return false; }
        word(F.n[i], i === 2 ? '#ffe14d' : '#fff', 780); snd('mitb_slam.mp3', .75);
      }
      if (out) { word(F.out, '#5db0ff', 1100); who(y).classList.remove('down'); who(x).classList.remove('lunge'); z.near++; if (y === me) stat[F.w === 'HOLD' ? 'ropes' : 'kickout']++; y.hp = Math.max(y.hp, 7); await wait(900); return false; }
      return true;
    };
    el.querySelector('.quit').onclick = () => { if (el.querySelector('.ask')) return; const q = document.createElement('div'); q.className = 'win ask'; q.innerHTML = '<div></div><div><h1>LEAVE THE MATCH?</h1><p>It won\'t count.</p><div style="display:flex;gap:12px;margin-top:14px"><button type="button" class="v2-btn blue big">KEEP FIGHTING</button><button type="button" class="v2-btn big">LEAVE</button></div></div>'; const [k, l] = q.querySelectorAll('button'); k.onclick = () => q.remove(); l.onclick = () => { gone = true; quit(); if (cfg.career) V2.careerBack(cfg.career.id); }; el.appendChild(q); };
    const quit = () => { el.remove(); try { stopMatchCrowd(); resumeBGM(); } catch (e) {} };

    const LINE = { hit: ['That\'ll leave a mark!', 'Did you hear that one?', 'What a shot!'], perf: ['PERFECT! You can\'t teach that!', 'The whole arena is on its feet!', 'That was a thing of beauty!'], miss: ['Swing and a miss!', 'Nobody home!', 'Oh, they saw that coming!'], dodge: ['So quick! They read it like a book!', 'Nothing but air!', 'What a move to get out of the way!'], ouch: ['That one hurt me up here!', 'They need to shake that off!', 'Somebody check on them!'] };
    const talk = k => say(Math.random() < .5 ? 'BRET' : 'CORBIN', pk(LINE[k]));
    let winner = null, turn = 0, strong = false, drama = null; const chaosAt = V2.on('chaos') && Math.random() < (cfg.career ? .6 : .4) ? 3 + Math.floor(Math.random() * 3) : -1;
    try {
      draw(); snd('bell.mp3', .8); V2.pyro(stage, V2.pyroCol(A), 1500); word('RING THE BELL!', '#ffe14d', 1200); say('BRET', `${A.name} against ${B.name}. Here we go!`); await wait(1300);
      while (!winner) {
        turn++;
        if (turn === chaosAt) {
          V2.book(cfg, { __v2screen: true }); const c = cfg.career && V2.careerOf(cfg.career.id), r = V2.chaosFor(activeBookedMatch, c && c.rival ? { rival: c.rival } : null);
          if (r) { r.screen = true; z.chaos++; await new Promise(ok => V2.chaosShow(r, ok, el)); if (gone) throw 'left'; drama = r; if (activeBookedMatch.matchType !== cfg.type) { cfg.type = activeBookedMatch.matchType; }
            const x = r.A.id === A.id ? me : op; if (r.cost) { x.hp = Math.max(9, x.hp - (r.soft ? 14 : 26)); pose(x, 'hit', 420); stage.classList.add('shake'); } if (r.helped) { other(x).hp = Math.max(9, other(x).hp - 24); pose(other(x), 'hit', 420); } draw(); await wait(500); }
        }
        // my go
        const list = [{ t: 'STRIKE', s: 'Easy, quick', k: 'strike', c: '#1273ff' }, { t: ba.slam, s: 'Big hit', k: 'slam', c: '#b3121a' }, { t: ba.fly, s: 'Risky, huge hit', k: 'fly', c: '#7a2bd6' }];
        if (wild && turn % 3 === 0) list.push(Math.random() < .5 ? { t: 'STEEL CHAIR', s: 'Clang!', k: 'chair', c: '#5b6479' } : { t: 'TABLE!', s: 'Smash!', k: 'table', c: '#c46a12' });
        if (me.mo >= 100) list.push({ t: ba.fin, s: 'YOUR FINISHER!', k: 'fin', cls: 'fin' });
        const mv = await btns('YOUR MOVE!', list);
        const Z = { strike: [.4, .85, 9], slam: [.25 + sa[0] / 700, 1.05, 14], fly: [.17 + sa[1] / 700, 1.3, 20], chair: [.32, 1, 17], table: [.26, 1.1, 21], fin: [.3, 1, 32] }[mv.k];
        const r = await timing(mv.k === 'fin' ? `${ba.fin}! TAP IN THE GREEN!` : 'TAP WHEN THE LINE IS IN THE GREEN!', { zone: Z[0], speed: Z[1] });
        if (r) {
          if (mv.k === 'fin') { word(ba.fin + '!', '#ffe14d', 1100); await wait(500); me.mo = 0; z.fin++; stat.omg++; strong = true; }
          if (mv.k === 'chair') stat.chair++; if (mv.k === 'table') stat.table++; if (r === 2) z.perf++;
          await strike(me, mv.k === 'strike' ? pk(['PUNCH', 'BIG BOOT', 'CLOTHESLINE', 'CHOP', 'DROPKICK']) : mv.t.replace(/!$/, ''), Z[2] * (r === 2 ? 1.35 : 1) * (.8 + sa[mv.k === 'fly' ? 1 : 0] / 330), mv.k, r === 2);
          if (mv.k !== 'fin') me.mo += (r === 2 ? 30 : 19) + sa[3] / 14; talk(r === 2 ? 'perf' : 'hit'); if (r === 2) cheer(.45);
          draw();
          if (op.hp < 48 || strong) { who(op).classList.add('down'); await wait(300); const go = await btns(strong ? 'THEY\'RE FLAT OUT!' : 'THEY\'RE DOWN!', [{ t: F.b, c: '#18914a' }, { t: 'KEEP FIGHTING', s: 'Wear them down more', c: '#2a3352' }]); if (go && go.t === F.b) { if (await count(me, strong)) { winner = me; break; } } who(op).classList.remove('down'); }
          strong = false;
        } else { word(mv.k === 'fin' ? 'REVERSED!' : 'MISSED!', '#ff6b6b'); if (mv.k === 'fin') me.mo = 45; if (mv.k === 'fly') { me.hp -= 7; pose(me, 'hit', 420); } talk('miss'); draw(); await wait(700); }
        await wait(250);
        // their go: read the attack and get out of the way
        const big = op.mo >= 100, atk = pk([{ n: big ? bb.fin : 'CLOTHESLINE', a: 'DUCK', h: 'It\'s coming in high!' }, { n: big ? bb.fin : 'LEG SWEEP', a: 'JUMP', h: 'It\'s coming in low!' }, { n: big ? bb.fin : bb.slam, a: 'BLOCK', h: 'They\'re going for a grab!' }]);
        say('CORBIN', `${B.name}: ${atk.h}`); word(atk.h.toUpperCase(), '#ff8a8a', 1500);
        const d = await btns(`${esc(B.name.toUpperCase())}: ${esc(atk.h.toUpperCase())}`, [{ t: 'DUCK', s: 'for high', c: '#1273ff' }, { t: 'BLOCK', s: 'for grabs', c: '#18914a' }, { t: 'JUMP', s: 'for low', c: '#c46a12' }], (big ? 1900 : 2500) + sa[1] * 8 - sb[1] * 6);
        if (d && d.t === atk.a) { word('DODGED!', '#7dffa6'); pose(op, 'lunge', 320); pose(op, 'hit', 420); op.hp -= 5; me.mo += 14; if (big) op.mo = 30; talk('dodge'); cheer(.35); draw(); await wait(750); }
        else { const dm = (big ? 26 : 11 + Math.random() * 6) * (.72 + sb[0] / 330); await strike(op, atk.n, dm, big ? 'fin' : 'slam', big); op.mo = big ? 0 : op.mo + 24 + sb[3] / 14; if (big) z.fin++; talk('ouch'); draw();
          if (big || me.hp < 12 || (me.hp < 34 && Math.random() < .5)) { await wait(200); if (await count(op, big)) { winner = op; break; } } }
        if (me.hp < 5) me.hp = 5; if (op.hp < 3) op.hp = 3; draw();
      }
      // the end
      const L = other(winner), close = winner.hp < 45 ? .8 : winner.hp < 70 ? .4 : 0, stars = V2.clamp(Math.round(1.7 + z.near * .45 + z.perf * .14 + z.fin * .35 + z.chaos * .4 + close), 2, 5);
      snd('bell.mp3', .9); setTimeout(() => cheer(.8), 500); stat.method = F.m;
      const w = document.createElement('div'); w.className = 'win'; w.style.backgroundImage = `linear-gradient(90deg,${winner.b.c[0]}cc,rgba(7,9,16,.94) 62%)`;
      w.innerHTML = `${V2.poseImg(winner.w, 'w')}<div><h1>${esc(winner.w.name.toUpperCase())} WINS!</h1><div class="st" aria-label="${stars} stars">${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</div><p>${winner === me ? `You beat ${esc(B.name)} by ${F.m === 'the 10 Count' ? 'the 10 count' : F.m.toLowerCase()}!` : `${esc(B.name)} got you this time. What a fight!`}</p><p>${z.near} close call${z.near === 1 ? '' : 's'}, ${z.perf} perfect move${z.perf === 1 ? '' : 's'}</p><button type="button" class="v2-btn blue big" style="margin-top:18px">CONTINUE ▶</button></div>`;
      el.appendChild(w); if (winner === me) V2.party(w, V2.using('party') || 'confetti', winner.b.c.concat('#fff'));
      await new Promise(r => { w.querySelector('button').onclick = r; });
      file(cfg, winner.w, L.w, stars, stat, Math.round((Date.now() - t0) / 1000) + 180, drama, quit);
    } catch (e) { if (e !== 'left') { console.warn('V2 ring', e); quit(); V2.toast('That match had to stop. Sorry!'); } }
  };

  // hand the result to V1 the same way its SIM MATCH does
  let noXp = false, before = null;   // before = the GM's profile as it was, so match counts for toy achievements stay honest too
  const PROF = 'ewf_gm_profile', putBack = () => { if (before !== null) localStorage.setItem(PROF, before); };
  function file(cfg, W, L, stars, stat, secs, drama, quit) {
    noXp = true; before = localStorage.getItem(PROF); const t0 = Date.now();
    const done = () => { clearInterval(held); putBack(); before = null; noXp = false; };
    // safety net: if the report never answers, let go once every match screen has closed
    const held = setInterval(() => { if (Date.now() - t0 > 15000 && !V2.vis('universalSummaryOverlay') && !document.querySelector('.v2-screen')) done(); }, 2000);
    try {
      resetQuickMatch(); V2.book(cfg, { __v2screen: true, __pad: stat, __padType: cfg.type || 'Normal Match' });
      if (activeBookedMatch.__pad) activeBookedMatch.__padType = activeBookedMatch.matchType;
      isBloodFeudBlowoff = false; isMysteryMatchMode = false;
      currentMatchSummary = { rating: 0, interference: drama && drama.X ? drama.X.name : null, titleChange: false, winner: null, losers: [] };
      quit(); try { stopBGMForAction(); } catch (e) {}
      setElDisplay('videoModal', 'flex'); setElDisplay('quickMatchBox', 'none'); liveMatchElapsedSeconds = secs;
      window.declareMatchWinner({ isTagTeam: false, winner: W, losers: [L] });
      window.skipToMatchSummary(); window.selectSummaryRating(stars); currentMatchSummary.rating = stars; currentMatchSummary.method = stat.method;
      const free = snap => { if (!snap.screen) return; if (drama) V2.chaosAfter(drama, snap); drama = null; clearInterval(held); putBack(); setTimeout(() => { done(); try { resumeBGM(); } catch (e) {} }, 1500); };
      V2.__screenDone = free;
      window.confirmAndLogMatchSummary();
    } catch (e) { console.warn('V2 file', e); done(); try { closeVideoModal(); } catch (x) {} }
  }
  V2.hook('result', snap => { const f = V2.__screenDone; V2.__screenDone = null; if (f) f(snap); });
  V2.hook('ready', () => {
    V2.wrap('addXP', o => function () { return noXp ? undefined : o.apply(this, arguments); });
    V2.wrap('unlockAchievement', o => function () { return noXp ? undefined : o.apply(this, arguments); });
  });

  /* ---------- PLAY ON SCREEN from the home stage ---------- */
  V2.openScreen = () => {
    if (V2.roster().filter(w => !V2.hurt(w.id)).length < 2) return V2.toast('You need 2 superstars who are fit to fight!');
    V2.pickStar({ title: 'Play on screen', sub: 'Who are you?' }, a => V2.pickStar({ title: 'Play on screen', sub: `${a.name} against...`, not: [a.id] }, b => {
      const types = ['Normal Match', 'Submission Match', 'Falls Count Anywhere', 'Last Man Standing', 'Hardcore Match'].filter(t => !V2.lock('type', t));
      const h = V2.holders(), belts = V2.titlesOpen() ? ['whc', 'ic', 'us', 'hardcore'].filter(k => h[k] === a.id || h[k] === b.id) : [];
      const s = V2.screen({ id: 'v2Rules', title: `${a.name} vs ${b.name}`, sub: 'Pick the rules', bg: 'raw_highlights_bg.png' });
      let title = null, type = types[0];
      const draw = () => { s.body.innerHTML = `<div style="display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(250px,1fr))">${types.map(t => `<button type="button" class="v2-btn big ${t === type ? 'blue' : ''}" data-t="${t}">${t.toUpperCase()}</button>`).join('')}${belts.map(k => `<button type="button" class="v2-btn big ${title === k ? 'gold' : ''}" data-b="${k}">${title === k ? '✔ ' : ''}FOR THE ${V2.BELTS[k].short} TITLE</button>`).join('')}</div><button type="button" class="v2-btn red big" data-go style="margin-top:22px;width:100%;text-align:center">RING THE BELL ▶</button>`;
        s.body.querySelectorAll('[data-t]').forEach(x => { x.onclick = () => { type = V2.hcRule({ title, type: x.dataset.t }).type; draw(); }; }); s.body.querySelectorAll('[data-b]').forEach(x => { x.onclick = () => { title = title === x.dataset.b ? null : x.dataset.b; type = V2.hcRule({ title, type }).type; draw(); }; });
        s.body.querySelector('[data-go]').onclick = () => { s.remove(); V2.ringMatch({ ps: [a, b], type, title, show: V2.pick(['raw', 'smackdown']) }); }; };
      draw();
    }));
  };
})();

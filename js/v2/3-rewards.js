// V2: the REWARDS TRACK. Something new to unlock every few matches, in between the big toy unlocks.
// A match with the figures in the real ring earns 2 tickets, a match on the screen earns 1, a finished show earns 2.
(function () {
  'use strict';
  const V2 = window.V2; if (!V2) return;
  const { LS, esc } = V2;
  V2.reg('rewards', 'REWARDS TRACK', 'A new reward every few matches: pyro, celebrations, stage lights, places to fight and card frames.');
  const KEY = 'ewf_v2_rewards';
  // kind: pyro (entrances), party (winner celebration), light (home stage lights), place (on-screen matches), frame (superstar pictures)
  const R = [
    ['light', 'red', 'RED HOT LIGHTS', '#e3131b'], ['party', 'confetti', 'CONFETTI CANNONS', '#f5c542'], ['pyro', 'blue', 'BLUE LIGHTNING PYRO', '#2f8bff'],
    ['place', 'locker_room_bg.png', 'LOCKER ROOM BRAWL', '#1aa5a5'], ['frame', 'silver', 'SILVER FRAMES', '#c9d3e6'], ['party', 'money', 'MONEY RAIN', '#2fbf5b'],
    ['light', 'ice', 'ICE COLD LIGHTS', '#7fd4ff'], ['place', 'catering_bg.png', 'FOOD FIGHT IN CATERING', '#ff9d2e'], ['pyro', 'red', 'RED ROCKETS PYRO', '#ff3b30'],
    ['party', 'stars', 'SHOOTING STARS', '#ffe14d'], ['place', 'car_park_bg.png', 'CAR PARK CHAOS', '#8a93a8'], ['light', 'purple', 'MIDNIGHT PURPLE LIGHTS', '#8a3ff0'],
    ['frame', 'gold', 'GOLD FRAMES', '#f5c542'], ['pyro', 'green', 'TOXIC GREEN PYRO', '#3ddc5a'], ['place', 'gm_office_bg.png', "FIGHT IN ELLIS'S OFFICE", '#c98a00'],
    ['party', 'laser', 'LASER SHOW', '#ff3bd0'], ['light', 'gold', 'GOLDEN LIGHTS', '#f5c542'], ['pyro', 'rainbow', 'RAINBOW PYRO', '#ff8adf'],
    ['place', 'interview_bg.png', 'INTERVIEW AREA AMBUSH', '#3f7cff'], ['frame', 'fire', 'FIRE FRAMES', '#ff6a1a'], ['party', 'fireworks', 'FIREWORKS FINALE', '#ff5252'],
    ['light', 'green', 'GREEN LIGHTS', '#2fd06a'], ['place', 'limo_summit_bg.png', 'LIMO SHOWDOWN', '#d13f8a'], ['frame', 'legend', 'LEGEND FRAMES', '#ffffff']
  ];
  const cost = i => 4 + Math.floor(i / 3) * 2;   // 4, 4, 4, 6, 6, 6, 8...
  const KIND = { pyro: 'ENTRANCE PYRO', party: 'WINNER CELEBRATION', light: 'STAGE LIGHTS', place: 'ON-SCREEN ARENA', frame: 'PICTURE FRAMES' };
  const get = () => Object.assign({ n: 0, t: 0, use: {} }, LS.get(KEY, {}) || {});   // n = how many opened, t = tickets towards the next
  const put = s => LS.set(KEY, s);
  V2.rewardState = () => { const s = get(); return { n: s.n, t: s.t, total: R.length, need: s.n < R.length ? cost(s.n) : 0, ready: s.n < R.length && s.t >= cost(s.n) }; };
  V2.using = kind => { const s = get(); const u = s.use[kind]; return V2.on('rewards') && u && R.findIndex(r => r[0] === kind && r[1] === u) < s.n ? u : null; };
  V2.owned = kind => R.slice(0, get().n).filter(r => r[0] === kind);
  V2.tickets = n => { const s = get(); if (s.n < R.length) { s.t += n; put(s); } };

  V2.hook('grow', snap => { snap.tick = snap.screen ? 1 : 2; V2.tickets(snap.tick); }, 'rewards');
  V2.hook('showend', () => { V2.tickets(2); }, 'rewards');

  V2.rewardLine = (el, snap) => {
    if (!V2.on('rewards')) return; const s = V2.rewardState(); if (!s.need) return;
    const left = Math.max(0, s.need - s.t);
    el.innerHTML = `<div class="row"><div class="t"><span>🎁 NEXT REWARD</span><span>+${snap.tick || 0} TICKET${snap.tick === 1 ? '' : 'S'}</span></div><div class="v2-bar red"><i style="width:${V2.clamp((s.t - (snap.tick || 0)) / s.need, 0, 1) * 100}%" data-to="${Math.min(1, s.t / s.need) * 100}"></i></div><div class="chips"><span class="v2-tag ${left ? '' : 'gold'}">${left ? `${left} TICKET${left === 1 ? '' : 'S'} TO GO` : 'READY TO OPEN!'}</span></div></div>`;
  };

  V2.css('rewards', `
    #v2Open .v2-body { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:22px; text-align:center; }
    #v2Open h2 { font:400 clamp(2rem,5vw,3.8rem)/1 var(--disp); margin:0; } #v2Open p { font:600 1.5rem/1.25 var(--cond); color:var(--mute); margin:0; max-width:620px; }
    #v2Open .crate { width:min(46vh,340px); aspect-ratio:1.25; border:0; background:url('logo_notext.png') center 42%/52% no-repeat,repeating-linear-gradient(180deg,#8a5a2c 0 46px,#5d3a19 46px 50px); border:18px solid #6d4520; outline:4px solid #3a230e; box-shadow:0 26px 50px #000,inset 0 0 40px rgba(0,0,0,.55); display:flex; flex-direction:column; justify-content:flex-end; align-items:center; padding-bottom:14px; font:400 2.2rem/1.1 var(--disp); color:#fff; cursor:pointer; touch-action:manipulation; animation:v2hop 1.5s infinite; } #v2Open .crate.hit { animation:v2hit .22s; } @keyframes v2hop { 0%,80%,100% { transform:none; } 88% { transform:translateY(-12px) rotate(-1.5deg); } } @keyframes v2hit { 40% { transform:scale(.9) rotate(3deg); } }
    #v2Open .crate small { display:block; font:400 1.35rem var(--disp); color:#fff; text-shadow:0 2px 4px #000; } #v2Open .crate.c1 { filter:brightness(1.15); } #v2Open .crate.c2 { filter:brightness(1.4); }
    #v2Open .prize { padding:34px 44px; background:linear-gradient(rgba(6,9,18,.3),rgba(6,9,18,.3)),var(--c); color:#fff; font:400 clamp(1.7rem,4vw,3rem)/1.05 var(--disp); text-shadow:0 3px 0 rgba(0,0,0,.45); animation:v2pop .5s cubic-bezier(.2,1.5,.4,1) both; } #v2Open .prize small { display:block; font:700 1.3rem var(--cond); margin-bottom:8px; } @keyframes v2pop { from { transform:scale(.3); opacity:0; } }
    #v2Rewards .g { display:grid; grid-template-columns:repeat(auto-fill,minmax(196px,1fr)); gap:12px; } #v2Rewards .g button { border:0; min-height:124px; padding:14px; text-align:left; color:#fff; background:var(--steel); border-top:8px solid var(--c); font:400 1.1rem/1.15 var(--disp); cursor:pointer; position:relative; touch-action:manipulation; } #v2Rewards .g button small { display:block; font:700 1.05rem var(--cond); color:var(--mute); margin-bottom:6px; } #v2Rewards .g .on { background:linear-gradient(rgba(6,9,18,.46),rgba(6,9,18,.46)),var(--c); text-shadow:0 2px 0 rgba(0,0,0,.6); } #v2Rewards .g .on small { color:#fff; } #v2Rewards .g .no { opacity:.45; cursor:default; } #v2Rewards .g .next { outline:3px solid var(--gold); opacity:1; }
    #v2Rewards .nx { display:flex; align-items:center; gap:18px; background:rgba(18,22,36,.94); padding:16px 20px; margin-bottom:16px; font:400 1.15rem var(--disp); } #v2Rewards .nx .v2-bar { flex:1; height:18px; }
  `);
  // three taps to smash the crate open. Returns false if nothing is ready.
  V2.claimReward = next => {
    if (!V2.on('rewards') || !V2.rewardState().ready) return false;
    const st = get(), r = R[st.n];
    const s = V2.screen({ id: 'v2Open', top: true, bg: 'backstage_corridor_bg.png' });
    s.body.innerHTML = '<h2>YOU EARNED A REWARD!</h2><button type="button" class="crate"><small>SMASH IT OPEN</small></button><p>Tap the crate three times.</p>';
    let hits = 0; const c = s.body.querySelector('.crate');
    c.onclick = () => {
      hits++; c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit'); V2.sfx(hits < 3 ? 'sounds/' + encodeURIComponent('fx - chair shot.mp3') : 'table_crash.mp3', .55);
      if (V2.burst) { const q = c.getBoundingClientRect(); V2.burst(s, q.left + q.width / 2, q.top + q.height / 2, ['#c98a4a', '#f5c542', '#fff'], 34); } if (hits < 3) { c.classList.add('c' + hits); return; }
      st.t -= cost(st.n); st.n++; st.use[r[0]] = r[1]; put(st);
      s.style.setProperty('--c', r[3]);
      s.body.innerHTML = `<h2>UNLOCKED!</h2><div class="prize"><small>${KIND[r[0]]}</small>${esc(r[2])}</div><p>${{ pyro: 'It goes off when superstars make their entrance.', party: 'It fills the screen when somebody wins.', light: 'The home stage has new lights.', place: 'You can fight here in on-screen matches.', frame: 'Every superstar picture has a new frame.' }[r[0]]} It's switched on now. Change it any time in REWARDS.</p><button type="button" class="v2-btn gold big">AWESOME! ▶</button>`;
      V2.sfx('achievement_unlock.mp3', .8); if (V2.party) V2.party(s, 'confetti', [r[3], '#ffffff', '#f5c542']); paint();
      s.body.querySelector('.v2-btn').onclick = () => { s.remove(); if (V2.claimReward(next)) return; if (next) next(); };
    };
    return true;
  };
  // the big one: the next GM level, where the toy unlocks live. It never says what's coming
  const bigOne = () => { try { const p = getGMProfile(), n = LEVEL_LADDER.find(l => l.level === (+p.level || 1) + 1); return n ? `<div class="nx"><span>⭐ BIG UNLOCK AT GM LEVEL ${n.level}</span><div class="v2-bar gold"><i style="width:${V2.clamp((p.xp || 0) / n.xpReq * 100, 0, 100)}%"></i></div><span>${Math.max(0, n.xpReq - (p.xp || 0))} XP</span></div>` : ''; } catch (e) { return ''; } };
  V2.openRewards = () => {
    const s = V2.screen({ id: 'v2Rewards', title: 'Rewards', sub: 'Matches in the real ring earn double tickets', bg: 'backstage_corridor_bg.png' });
    const draw = () => {
      const st = get(), z = V2.rewardState();
      s.body.innerHTML = `${z.need ? `<div class="nx"><span>🎁 NEXT: ${Math.min(z.t, z.need)} / ${z.need} TICKETS</span><div class="v2-bar red"><i style="width:${Math.min(1, z.t / z.need) * 100}%"></i></div>${z.ready ? '<button type="button" class="v2-btn gold" data-open>OPEN IT!</button>' : ''}</div>` : '<div class="nx">EVERY REWARD UNLOCKED. WHAT A GM!</div>'}
        ${bigOne()}<div class="g">${R.map((r, i) => i < st.n ? `<button type="button" data-i="${i}" class="${st.use[r[0]] === r[1] ? 'on' : ''}" style="--c:${r[3]}"><small>${KIND[r[0]]}</small>${esc(r[2])}</button>` : `<button type="button" class="no ${i === st.n ? 'next' : ''}" style="--c:#39425f" disabled><small>${i === st.n ? `NEXT: ${KIND[r[0]]}` : 'LOCKED'}</small>? ? ?</button>`).join('')}</div>`;
      const o = s.body.querySelector('[data-open]'); if (o) o.onclick = () => V2.claimReward(draw);
      s.body.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { const r = R[+b.dataset.i], q = get(); if (q.use[r[0]] === r[1]) delete q.use[r[0]]; else q.use[r[0]] = r[1]; put(q); paint(); draw(); }; });
    };
    draw();
  };
  function paint() {
    if (!document.body) return;
    ['light', 'frame'].forEach(k => { const u = V2.using(k); if (u) document.body.setAttribute('data-v2' + k, u); else document.body.removeAttribute('data-v2' + k); });
  }
  V2.hook('ready', paint); V2.hook('switch', paint); addEventListener('DOMContentLoaded', paint);
})();

// V2: every figure is a real superstar with their own career. Matches in the ring make them better.
(function () {
  'use strict';
  const V2 = window.V2; if (!V2) return;
  const { LS, esc } = V2;
  V2.reg('stars', 'SUPERSTAR CAREERS', 'Every superstar earns XP, levels, better skills and a story of their own from the matches you play.');

  const KEY = 'ewf_v2_stars';
  const SK = ['POWER', 'SPEED', 'TOUGHNESS', 'STAR POWER'];
  const RANKS = [[1, 'NEW SIGNING'], [3, 'RISING STAR'], [6, 'CONTENDER'], [9, 'MAIN EVENTER'], [13, 'ICON'], [18, 'EWF LEGEND']];
  V2.SK = SK;
  const need = l => 90 + l * 35;
  const all = () => LS.get(KEY, {}) || {};
  const save = a => LS.set(KEY, a);

  // the first time, a superstar's record is read from the matches already in HISTORY
  function seed(id) {
    const w = V2.W(id); const s = { xp: 0, lv: 1, b: [0, 0, 0, 0], w: 0, l: 0, five: 0, run: 0, best: 0, pend: 0, m: [] };
    try {
      const NAME = String(w.name).toUpperCase();
      getHistory().slice().reverse().forEach(h => {
        const r = ewfResultFor33(h, id, NAME); if (r !== 'win' && r !== 'loss') return;
        if (r === 'win') { s.w++; s.run = Math.max(1, s.run + 1); s.best = Math.max(s.best, s.run); if (h.rating === 5) s.five++; } else { s.l++; s.run = 0; }
      });
      let xp = s.w * 60 + s.l * 30; while (xp >= need(s.lv) && s.lv < 12) { xp -= need(s.lv); s.lv++; }
      s.xp = xp; const pts = (s.lv - 1) * 2; for (let i = 0; i < pts; i++) s.b[i % 4]++;
    } catch (e) {}
    return s;
  }
  V2.star = id => { const a = all(); if (!a[id]) { a[id] = seed(id); save(a); } return a[id]; };
  V2.saveStar = (id, s) => { const a = all(); a[id] = s; save(a); };
  V2.skills = id => { const s = V2.star(id), b = V2.bio(id).st; return b.map((v, i) => Math.min(99, v + s.b[i])); };
  V2.ovr = id => { const k = V2.skills(id); return Math.round(k.reduce((a, b) => a + b, 0) / 4); };
  V2.rank = lv => RANKS.filter(r => lv >= r[0]).pop()[1];
  V2.moment = (id, icon, text) => { const s = V2.star(id); let wk = 0; try { wk = ewfWeekNo(); } catch (e) {} s.m.unshift({ i: icon, t: text, w: wk }); s.m.length = Math.min(s.m.length, 24); V2.saveStar(id, s); };
  V2.boost = (id, i, n) => { const s = V2.star(id); s.b[i] = Math.max(0, s.b[i] + n); V2.saveStar(id, s); };
  V2.starXp = (id, xp) => { const s = V2.star(id); s.xp += Math.round(xp); let up = 0; while (s.xp >= need(s.lv) && s.lv < 20) { s.xp -= need(s.lv); s.lv++; s.pend++; up++; } V2.saveStar(id, s); return up; };

  /* ---------- what a match does for everyone in it ---------- */
  let gains = null;
  V2.hook('grow', snap => {
    const p = snap.pad || {}, n = k => +p[k] || 0;
    const did = [[0, n('table') + n('chair') + n('cage'), 'big hits'], [1, n('miss') + n('dragged') + n('saved'), 'risky moves'], [2, n('kickout') + n('ropes'), 'escapes'], [3, n('cheer') + n('omg'), 'crowd moments']];
    gains = { up: [] };
    const each = (w, won) => {
      const before = V2.star(w.id), bLv = before.lv, bXp = before.xp / need(before.lv);
      const xp = (won ? 80 : 40) + snap.rating * 8 + (snap.title ? (won ? 50 : 20) : 0) + (snap.screen ? 0 : 25);   // a match in the real ring is worth more
      const s = V2.star(w.id), chips = [];
      if (won) { s.w++; s.run++; s.best = Math.max(s.best, s.run); if (snap.rating === 5) s.five++; } else { s.l++; s.run = 0; }
      did.forEach(([i, c, why]) => { const g = Math.min(2, won ? Math.ceil(c / 2) : Math.floor(c / 3)); if (g > 0 && s.b[i] + V2.bio(w.id).st[i] < 99) { s.b[i] += g; chips.push([`+${g} ${SK[i]}`, why]); } });
      V2.saveStar(w.id, s);
      const up = V2.starXp(w.id, xp), a = V2.star(w.id);
      if (won && snap.title && snap.title.won) V2.moment(w.id, '🏆', `Won the ${snap.title.name}`);
      else if (won && snap.rating === 5) V2.moment(w.id, '⭐', `Five-star classic against ${snap.lose.map(x => x.name).slice(0, 2).join(' and ') || 'everyone'}`);
      else if (won && a.run > 0 && a.run % 5 === 0) V2.moment(w.id, '🔥', `Won ${a.run} in a row`);
      else if (won && a.w === 1) V2.moment(w.id, '🥊', `First win in the EWF, against ${snap.lose.map(x => x.name)[0] || 'the field'}`);
      gains.up.push({ w, won, xp, chips, up, bLv, bXp, aLv: a.lv, aXp: a.lv >= 20 ? 1 : a.xp / need(a.lv) });
    };
    snap.win.forEach(w => each(w, true)); snap.lose.forEach(w => each(w, false));
    snap.gains = gains;
  }, 'stars');

  /* ---------- the career report, straight after the star rating ---------- */
  V2.css('report', `
    #v2Report .v2-body { display:grid; grid-template-columns:minmax(0,38%) minmax(0,1fr); gap:26px; padding:0 34px 26px; align-items:stretch; }
    #v2Report .hero { position:relative; min-height:0; } #v2Report .hero img { position:absolute; bottom:-30px; left:50%; transform:translateX(-50%); height:108%; max-width:none; object-fit:contain; filter:drop-shadow(0 14px 30px #000); animation:v2rise .6s cubic-bezier(.2,.9,.2,1) both; }
    #v2Report .hero.two img { height:92%; left:32%; } #v2Report .hero.two img + img { left:70%; animation-delay:.1s; }
    @keyframes v2rise { from { opacity:0; transform:translate(-50%,60px); } to { opacity:1; transform:translate(-50%,0); } }
    #v2Report .col { display:flex; flex-direction:column; justify-content:center; gap:14px; min-width:0; padding:18px 0; }
    #v2Report h2 { font:400 clamp(2rem,4.6vw,3.6rem)/.98 var(--disp); margin:0; text-transform:uppercase; text-align:left; }
    #v2Report .row { background:rgba(18,22,36,.92); padding:12px 16px; border-left:6px solid var(--mute); } #v2Report .row.won { border-color:var(--gold); }
    #v2Report .row .t { display:flex; justify-content:space-between; gap:12px; font:400 1.1rem/1.2 var(--disp); margin-bottom:8px; } #v2Report .row .t span:last-child { font:700 1.25rem var(--cond); color:var(--gold); }
    #v2Report .chips { display:flex; flex-wrap:wrap; gap:8px; margin-top:9px; } #v2Report .chips .v2-tag small { font:600 .95rem var(--cond); opacity:.75; margin-left:6px; }
    #v2Report .belt { display:flex; align-items:center; gap:18px; background:var(--gold); color:#15120a; padding:12px 18px; } #v2Report .belt img { width:92px; height:78px; object-fit:contain; filter:drop-shadow(0 4px 6px rgba(0,0,0,.5)); } #v2Report .belt b { font:400 1.35rem/1.1 var(--disp); display:block; } #v2Report .belt span { font:600 1.2rem/1.15 var(--cond); }
    #v2Up .v2-body { display:grid; grid-template-columns:minmax(0,38%) minmax(0,1fr); overflow:hidden; gap:20px; } #v2Up .hero { position:relative; } #v2Up .hero img { position:absolute; bottom:-30px; left:50%; height:108%; max-width:none; transform:translateX(-50%); filter:drop-shadow(0 14px 30px #000); animation:v2rise .6s both; } #v2Up .rt { display:flex; flex-direction:column; justify-content:center; gap:20px; } #v2Up h2 { font:400 clamp(2rem,5vw,3.8rem)/1 var(--disp); margin:0; } #v2Up p { font:600 1.5rem/1.2 var(--cond); color:var(--mute); margin:0; }
    #v2Up .pk { display:flex; gap:14px; } @media (orientation:portrait) { #v2Up .v2-body { grid-template-columns:1fr; grid-template-rows:42vh 1fr; } } #v2Up .pk button { flex:1 1 0; min-width:0; min-height:180px; background:var(--steel); border:0; border-top:7px solid var(--c); color:#fff; cursor:pointer; font:400 1.35rem/1.15 var(--disp); padding:16px; touch-action:manipulation; } #v2Up .pk button:active { transform:scale(.96); } #v2Up .pk b { display:block; font-size:3.4rem; color:var(--c); font-weight:400; } #v2Up .pk small { display:block; font:600 1.15rem/1.15 var(--cond); color:var(--mute); margin-top:8px; }
    @media (max-width:760px),(orientation:portrait) { #v2Report .v2-body { grid-template-columns:1fr; grid-template-rows:34vh auto; padding:0 18px 20px; } #v2Report .hero.two img { height:90%; } }
  `);
  V2.report = (snap, next) => {
    const g = snap.gains; if (!g) { if (!(V2.claimReward && V2.claimReward(next))) next(); return; }
    const hero = snap.win.slice(0, 2), b = V2.bio(snap.win[0]);
    const order = g.up.slice().sort((a, c) => (c.won - a.won) || (c.up - a.up)).slice(0, 4);
    const s = V2.screen({ id: 'v2Report', top: true, bg: 'relationships_bg.png' });
    const belt = snap.title && snap.title.won ? `<div class="belt"><img src="${esc(snap.title.img || 'whc.png')}" alt=""><div><b>PUT THE BELT ON ${esc(snap.win.map(w => w.name.toUpperCase()).join(' & '))}!</b><span>There's a new ${esc(snap.title.name.replace(/championship/i, 'Champion'))}. Go and find the real belt!</span></div></div>`
      : snap.title ? `<div class="belt"><img src="${esc(snap.title.img || 'whc.png')}" alt=""><div><b>THE BELT STAYS PUT!</b><span>Hold it up high. That's another defence.</span></div></div>` : '';
    s.body.innerHTML = `<div class="hero ${hero.length > 1 ? 'two' : ''}">${hero.map(w => V2.poseImg(w)).join('')}</div><div class="col">
      <h2 style="border-left:9px solid ${b.c[0]};padding-left:16px">${esc(snap.win.length > 2 ? 'THE TEAM' : snap.win.map(w => w.name).join(' & '))} ${snap.win.length > 1 ? 'WIN' : 'WINS'}!</h2>${belt}
      ${order.map(x => `<div class="row ${x.won ? 'won' : ''}"><div class="t"><span>${esc(x.w.name.toUpperCase())} · LEVEL ${x.aLv}${x.up ? ' ⬆' : ''}</span><span>+${x.xp} XP</span></div><div class="v2-bar ${x.won ? 'gold' : ''}"><i style="width:${(x.up ? 0 : x.bXp) * 100}%" data-to="${x.aXp * 100}"></i></div>${x.chips.length ? `<div class="chips">${x.chips.map(c => `<span class="v2-tag">${c[0]}<small>${c[1]}</small></span>`).join('')}</div>` : ''}</div>`).join('')}
      <div data-rw></div><button type="button" class="v2-btn blue big" style="align-self:flex-start">CONTINUE ▶</button></div>`;
    if (V2.rewardLine) V2.rewardLine(s.body.querySelector('[data-rw]'), snap);
    requestAnimationFrame(() => setTimeout(() => s.body.querySelectorAll('[data-to]').forEach(i => { i.style.width = i.dataset.to + '%'; }), 350));
    V2.sfx('title_clink.mp3', .5);
    s.body.querySelector('.v2-btn').onclick = () => {
      const ups = order.filter(x => x.up).map(x => x.w).slice(0, 2);
      s.remove();
      const run = () => { const w = ups.shift(); if (w) V2.levelPick(w, run); else if (V2.claimReward && V2.claimReward(next)) { /* it calls next */ } else next(); };
      run();
    };
  };
  const PERK = ['Harder slams', 'Easier high-flying', 'Better at kicking out', 'The crowd gets louder'], COL = ['#e3131b', '#1273ff', '#18b65a', '#f5c542'];
  V2.levelPick = (w, next) => {
    const st = V2.star(w.id); if (!st.pend) return next();
    const k = V2.skills(w.id), opts = [0, 1, 2, 3].filter(i => k[i] < 99).sort(() => Math.random() - .5).slice(0, 3);
    if (!opts.length) { st.pend = 0; V2.saveStar(w.id, st); return next(); }
    const s = V2.screen({ id: 'v2Up', top: true, bg: 'locker_room_bg.png' });
    s.body.innerHTML = `<div class="hero">${V2.poseImg(w)}</div><div class="rt"><h2>${esc(w.name.toUpperCase())} IS LEVEL ${st.lv}!</h2><p>${V2.rank(st.lv)}. What should they get better at?</p><div class="pk">${opts.map(i => `<button type="button" data-i="${i}" style="--c:${COL[i]}"><b>+4</b>${SK[i]}<small>${PERK[i]}</small></button>`).join('')}</div></div>`;
    if (V2.pyro) V2.pyro(s, V2.bio(w).c.concat('#fff'), 1800);
    V2.sfx('level_up.mp3', .6);
    s.body.querySelectorAll('button').forEach(b => { b.onclick = () => { const z = V2.star(w.id); z.b[+b.dataset.i] += 4; z.pend = Math.max(0, z.pend - 1); V2.saveStar(w.id, z); V2.sfx('achievement_unlock.mp3', .5); s.remove(); next(); }; });
  };

  /* ---------- the locker room: a page for every superstar ---------- */
  V2.css('locker', `
    #v2Locker .v2-body { display:grid; grid-template-columns:minmax(0,40%) minmax(0,1fr); grid-template-rows:minmax(0,1fr) auto; gap:0 22px; padding-bottom:0; overflow:hidden; }
    #v2Locker .hero { position:relative; min-height:0; } #v2Locker .hero img { position:absolute; bottom:0; left:50%; height:106%; transform:translateX(-50%); max-width:none; object-fit:contain; filter:drop-shadow(0 14px 30px #000); animation:v2rise .45s cubic-bezier(.2,.9,.2,1) both; }
    #v2Locker .ovr { position:absolute; left:4px; top:4px; background:var(--c); color:#fff; padding:10px 16px 8px; font:400 3.2rem/.9 var(--disp); } #v2Locker .ovr small { display:block; font:700 1.05rem var(--cond); }
    #v2Locker .info { overflow:auto; scrollbar-width:none; display:flex; flex-direction:column; gap:13px; padding-bottom:16px; } #v2Locker .info::-webkit-scrollbar { display:none; }
    #v2Locker h2 { font:400 clamp(2rem,4.8vw,3.6rem)/.95 var(--disp); margin:0; text-align:left; } #v2Locker .nk { font:700 1.5rem/1 var(--cond); color:var(--c2); }
    #v2Locker .sk { display:grid; grid-template-columns:auto 1fr auto; gap:9px 14px; align-items:center; font:700 1.2rem/1 var(--cond); } #v2Locker .sk b { font:400 1.15rem var(--disp); }
    #v2Locker .facts { display:flex; gap:10px; flex-wrap:wrap; } #v2Locker .facts div { background:rgba(18,22,36,.92); padding:10px 16px; font:600 1.1rem/1.1 var(--cond); color:var(--mute); } #v2Locker .facts b { display:block; font:400 1.5rem/1.1 var(--disp); color:#fff; }
    #v2Locker .mo { display:grid; gap:6px; } #v2Locker .mo div { background:rgba(18,22,36,.92); padding:10px 14px; font-size:1rem; display:flex; gap:12px; } #v2Locker .mo small { margin-left:auto; color:var(--mute); white-space:nowrap; font:600 1.05rem var(--cond); }
    #v2Locker .rail { grid-column:1/-1; display:flex; gap:8px; overflow-x:auto; padding:10px 0 14px; scrollbar-width:none; } #v2Locker .rail::-webkit-scrollbar { display:none; } #v2Locker .rail button { flex:none; width:78px; height:78px; padding:0; border:3px solid transparent; background:var(--steel); cursor:pointer; opacity:.62; } #v2Locker .rail button.on { border-color:#fff; opacity:1; } #v2Locker .rail img { width:100%; height:100%; object-fit:cover; display:block; }
    #v2Locker .act { display:flex; gap:10px; flex-wrap:wrap; } #v2Locker .bl { display:flex; gap:10px; flex-wrap:wrap; } #v2Locker .bl img { height:54px; filter:drop-shadow(0 3px 6px #000); }
    @media (orientation:portrait) { #v2Locker .v2-body { grid-template-columns:1fr; grid-template-rows:36vh minmax(0,1fr) auto; } }
  `);
  V2.openLocker = id => {
    const list = V2.roster(); if (!list.length) return;
    let cur = list.find(w => w.id === id) || list[0];
    const s = V2.screen({ id: 'v2Locker', title: 'Locker room', sub: 'Every superstar has their own career', bg: 'locker_room_bg.png' });
    s.body.innerHTML = '<div class="hero"></div><div class="info"></div><div class="rail"></div>';
    const rail = s.body.querySelector('.rail');
    rail.innerHTML = list.map(w => `<button type="button" data-id="${esc(w.id)}" aria-label="${esc(w.name)}"><img src="${esc(w.image)}" alt=""></button>`).join('');
    const draw = () => {
      const st = V2.star(cur.id), b = V2.bio(cur), k = V2.skills(cur.id), belts = V2.beltsOf(cur.id), hurt = V2.hurt(cur.id);
      s.style.setProperty('--c', b.c[0]); s.style.setProperty('--c2', b.c[1]);
      rail.querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.id === cur.id));
      s.body.querySelector('.hero').innerHTML = `${V2.poseImg(cur)}<div class="ovr">${V2.ovr(cur.id)}<small>OVERALL</small></div>`;
      const run = V2.careerOf ? V2.careerOf(cur.id) : null;
      s.body.querySelector('.info').innerHTML = `<div><h2>${esc(cur.name.toUpperCase())}</h2><div class="nk">${esc(b.nick)}</div></div>
        <div class="act"><span class="v2-tag gold">LEVEL ${st.lv} · ${V2.rank(st.lv)}</span>${hurt ? `<span class="v2-tag red">IN HOSPITAL: ${hurt.remaining} WEEK${hurt.remaining === 1 ? '' : 'S'}</span>` : ''}<span class="v2-tag">FINISHER: ${esc(b.fin)}</span></div>
        ${belts.length ? `<div class="bl">${belts.map(c => `<img src="${esc(V2.BELTS[c].img(cur.id))}" alt="${esc(V2.BELTS[c].name)}">`).join('')}</div>` : ''}
        <div class="sk">${SK.map((n, i) => `<span>${n}</span><div class="v2-bar"><i style="width:${k[i]}%;background:${COL[i]}"></i></div><b>${k[i]}</b>`).join('')}</div>
        <div class="lv" style="font:700 1.05rem/1 var(--cond);color:var(--mute);margin-bottom:-4px">${st.lv >= 20 ? 'TOP LEVEL!' : 'NEXT LEVEL'}</div><div class="v2-bar gold" title="XP"><i style="width:${st.lv >= 20 ? 100 : st.xp / need(st.lv) * 100}%"></i></div>
        <div class="facts"><div><b>${st.w}</b>WINS</div><div><b>${st.l}</b>LOSSES</div><div><b>${st.best}</b>BEST RUN</div><div><b>${st.five}</b>5-STAR WINS</div>${run && run.titles ? `<div><b>${run.titles}</b>SEASONS WON</div>` : ''}</div>
        <div class="act">${st.pend ? '<button type="button" class="v2-btn gold" data-a="up">CHOOSE A SKILL BOOST</button>' : ''}${V2.on('career') && V2.openCareer ? `<button type="button" class="v2-btn red" data-a="career">${run && run.week ? 'CONTINUE CAREER' : 'START CAREER'}</button>` : ''}<button type="button" class="v2-btn" data-a="ent">PLAY ENTRANCE</button></div>
        <div class="mo">${st.m.length ? st.m.slice(0, 8).map(m => `<div>${m.i} <span>${esc(m.t)}</span><small>${m.w ? 'WEEK ' + m.w : ''}</small></div>`).join('') : '<div>Big moments will show up here. Get them in the ring!</div>'}</div>`;
      s.body.querySelector('.info').scrollTop = 0;
      s.body.querySelectorAll('[data-a]').forEach(x => { x.onclick = () => {
        const a = x.dataset.a;
        if (a === 'up') V2.levelPick(cur, draw);
        if (a === 'career') { s.remove(); V2.openCareer(cur.id); }
        if (a === 'ent') { s.remove(); window.isPromoMode = false; handleCardClick(cur); }
      }; });
    };
    rail.onclick = e => { const b = e.target.closest('button'); if (b) { cur = V2.W(b.dataset.id) || cur; draw(); } };
    draw();
    const on = rail.querySelector('.on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
  };

  /* ---------- the belts: who has each real belt, and everyone who's held it ---------- */
  V2.reg('belts', 'THE BELT ROOM', 'Tells Ellis whose waist each real belt belongs on, with a list of every past champion.');
  V2.css('belts', `
    #v2Belts .g { display:grid; grid-template-columns:repeat(auto-fit,minmax(218px,1fr)); gap:12px; } #v2Belts .st { background:var(--red); padding:9px 12px; font:400 1.05rem/1.15 var(--disp); } #v2Belts .b { background:rgba(18,22,36,.94); padding:18px; border-top:6px solid var(--gold); display:flex; flex-direction:column; gap:10px; }
    #v2Belts .b > img { height:118px; max-width:100%; object-fit:contain; align-self:center; filter:drop-shadow(0 6px 12px #000); } #v2Belts h2 { font:400 1.25rem/1.1 var(--disp); margin:0; text-align:center; }
    #v2Belts .ch { display:flex; align-items:center; gap:12px; font:400 1.15rem/1.1 var(--disp); } #v2Belts .ch img { width:62px; height:62px; object-fit:cover; } #v2Belts ol { margin:0; padding:0; list-style:none; font:600 1.15rem/1.5 var(--cond); color:var(--mute); } #v2Belts li { display:flex; justify-content:space-between; }
  `);
  V2.openBelts = () => {
    const s = V2.screen({ id: 'v2Belts', title: 'The belt room', sub: 'Are the real belts on the right champions?', bg: 'hof_bg.png' });
    if (!V2.titlesOpen()) { s.body.innerHTML = '<div class="b" style="max-width:720px;margin:12vh auto 0;padding:34px;text-align:center"><h2 style="font-size:2.2rem">THE CASES ARE EMPTY... FOR NOW</h2><div style="font:600 1.45rem/1.3 var(--cond);color:#d5dcec">Something gold is on its way. Reach GM Level 2 to find out what!</div></div>'; return; }
    const h = V2.holders(), r = LS.get('ewf_champ_reigns', {}) || {}, nm = id => String(id).split('|').map(i => (V2.W(i) || { name: '?' }).name).join(' & ');
    s.body.innerHTML = `<div class="g">${Object.keys(V2.BELTS).map(k => {
      const ids = k === 'tag' ? [h.tag1, h.tag2].filter(Boolean) : [h[k]].filter(Boolean), b = V2.BELTS[k];
      let open = true; try { if (k === 'us') open = ewfUsOpen(); } catch (e) {}
      if (!open) return '';
      const list = Object.entries(r[k] || {}).sort((a, c) => c[1] - a[1]).slice(0, 5);
      return `<div class="b"><img src="${esc(b.img(h[k]))}" alt=""><h2>${esc(b.name.toUpperCase())}</h2>${ids.length ? ids.map(i => `<div class="ch"><img src="${esc((V2.W(i) || {}).image || 'logo_notext.png')}" alt=""><span>${esc(nm(i).toUpperCase())}</span></div>`).join('') : '<div class="ch">NO CHAMPION YET. Win it in the ring!</div>'}${V2.stolen && V2.stolen()[k] && V2.W(V2.stolen()[k].by) ? `<div class="st">STOLEN BY ${esc(V2.W(V2.stolen()[k].by).name.toUpperCase())}!</div>` : ''}${list.length ? `<ol>${list.map(([i, n]) => `<li><span>${esc(nm(i))}</span><span>${n} time${n > 1 ? 's' : ''}</span></li>`).join('')}</ol>` : ''}</div>`;
    }).join('')}</div>`;
  };
})();

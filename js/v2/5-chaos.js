// V2: MATCH INTERRUPTIONS WITH CONSEQUENCES. Somebody comes down during a match and Ellis decides what they do.
// It changes the universe afterwards: feuds, stolen belts, booked revenge matches, broken friendships.
// V1's own run-ins (lights out, hospital revenge, Stephanie, Chyna) all still happen. This never fires on top of one.
(function () {
  'use strict';
  const V2 = window.V2; if (!V2) return;
  const { LS, esc } = V2;
  V2.reg('chaos', 'MATCH INTERRUPTIONS', 'Superstars crash matches and you choose what they do. Belts get stolen, friends turn, feuds start.');
  const KEY = 'ewf_v2_drama';
  const db = () => Object.assign({ news: [], stolen: {}, last: -9 }, LS.get(KEY, {}) || {});
  const put = d => LS.set(KEY, d);
  const N = w => w.name.toUpperCase();
  V2.news = () => db().news;
  const headline = (icon, t) => { const d = db(); d.news.unshift({ i: icon, t, at: Date.now() }); d.news.length = Math.min(12, d.news.length); put(d); try { saveHistoryLog(`${icon} ${t.toUpperCase()}`, 'interference'); } catch (e) {} };
  V2.addNews = (i, t) => { const d = db(); d.news.unshift({ i, t, at: Date.now() }); d.news.length = Math.min(12, d.news.length); put(d); };
  V2.stolen = () => { const d = db(), h = V2.holders(); let ch = false; Object.keys(d.stolen).forEach(k => { if (h[k] !== d.stolen[k].from) { delete d.stolen[k]; ch = true; } }); if (ch) put(d); return d.stolen; };
  const feud = (a, b, why) => { try { if (window.ewfCanFeud(a.id, b.id)) return addOrUpdateRivalry(a.id, b.id, why, 1) !== false; } catch (e) {} return false; };
  const rel = (a, b, k, why) => { try { EWFP.setRel(a.id, b.id, k, why); } catch (e) {} };
  const mates = (a, b) => { try { return areInSameAlliance(a, b); } catch (e) { return false; } };
  const book = (a, b, o) => { try { if (window.ewfBookingsFull && window.ewfBookingsFull()) return false; return window.ewfQueueBooking(Object.assign({ participants: [a, b], formatKey: '1v1', matchType: 'Normal Match', isTitleMatch: false }, o)) !== false; } catch (e) { return false; } };
  const titleBits = c => ({ matchType: V2.hcRule({ title: c, type: 'Normal Match' }).type, isTitleMatch: true, titleCode: c, titleName: V2.BELTS[c].name, titleImg: V2.BELTS[c].img(V2.holders()[c]) });

  /* ---------- the events. can() says who fits; each choice returns what happens now and what happens after the bell ---------- */
  // X = the one who comes down, A and B = the two in the ring (A is the one X cares about)
  const EV = [
    { id: 'thief', w: 3, title: 'BELT THIEF!', can: q => q.belt && !V2.stolen()[q.belt] && q.free.length,
      who: q => ({ X: q.angry(q.champ), A: q.champ }),
      say: r => `${r.X.name} is at ringside, staring at the ${V2.BELTS[r.q.belt].name}...`, toy: r => `Grab ${r.X.name} and put them next to the ring!`,
      opt: [
        { t: 'STEAL THE BELT AND RUN!', sub: 'Take the real belt off the champion', sfx: 'footsteps_run.mp3', go: r => { const d = db(); d.stolen[r.q.belt] = { by: r.X.id, from: r.A.id }; put(d); feud(r.X, r.A, 'Stole the belt'); rel(r.X, r.A, 'badblood', 'stole their belt'); book(r.A, r.X, Object.assign(titleBits(r.q.belt), { feudStake: '🏆 GIVE ME MY BELT BACK!' })); headline('🥷', `${r.X.name} stole the ${V2.BELTS[r.q.belt].name}`); return [`${N(r.X)} HAS THE BELT!`, `Put the real belt with ${r.X.name}. ${r.A.name} gets a match to win it back at the next show.`]; } },
        { t: 'HOLD IT UP AND POINT AT THE CHAMP', sub: 'A challenge for the next show', sfx: 'title_clink.mp3', go: r => { book(r.A, r.X, Object.assign(titleBits(r.q.belt), { feudStake: '👉 YOU\'RE NEXT!' })); headline('👉', `${r.X.name} wants a shot at the ${V2.BELTS[r.q.belt].name}`); return ['"I\'M COMING FOR YOU!"', `${r.X.name} gets a title match at the next show.`]; } }
      ] },
    { id: 'friend', w: 4, title: 'HERE COMES THEIR PARTNER!', can: q => q.mate, who: q => q.mate,
      say: r => `${r.X.name} runs down to the ring to help ${r.A.name}. Or do they?`, toy: r => `Slide ${r.X.name} into the ring!`,
      opt: [
        { t: 'HELP THEIR FRIEND', sub: 'Two on one!', sfx: 'locker_cheer.mp3', go: r => { r.helped = 1; rel(r.X, r.A, 'respect', 'came to the rescue'); headline('🤝', `${r.X.name} ran in to help ${r.A.name}`); return ['THAT\'S WHAT FRIENDS ARE FOR!', `${r.B.name} is outnumbered. Act it out!`]; } },
        { t: 'TURN ON THEM!', sub: 'The biggest betrayal of the year', sfx: 'crowd_boo2.mp3', go: r => { r.cost = 1; rel(r.X, r.A, 'badblood', 'turned on them'); book(r.A, r.X, { matchType: V2.lock('type', 'Hardcore Match') ? 'Falls Count Anywhere' : 'Hardcore Match', feudStake: '💔 BETRAYED!' }); headline('💔', `${r.X.name} turned on ${r.A.name}`); return ['I DON\'T BELIEVE IT!', `${r.X.name} attacked their own partner! A revenge match is booked for the next show.`]; } }
      ] },
    { id: 'cost', w: 5, title: 'WHAT ARE THEY DOING HERE?', can: q => q.free.length, who: q => { const A = V2.pick(q.two); return { X: q.angry(A), A }; },
      say: r => `${r.X.name} is walking down the ramp and won't take their eyes off ${r.A.name}.`, toy: r => `Walk ${r.X.name} down to the ring!`,
      opt: [
        { t: r => `ATTACK ${N(r.A)}!`, sub: 'Cost them the match', sfx: 'ambush_hit.mp3', go: r => { r.cost = 1; rel(r.X, r.A, 'badblood', 'attacked them during a match'); headline('💥', `${r.X.name} attacked ${r.A.name} in the middle of a match`); return ['OH, THAT\'S NOT FAIR!', `${r.A.name} is down! Can they still win it?`]; } },
        { t: 'JUMP ON THE RING APRON', sub: 'Distract them!', sfx: 'mic_feedback.mp3', go: r => { r.cost = 1; r.soft = 1; headline('👀', `${r.X.name} distracted ${r.A.name} from ringside`); return ['LOOK BEHIND YOU!', `${r.A.name} turns around at the wrong moment...`]; } },
        { t: 'JUST STAND AND STARE', sub: 'Mind games', sfx: 'heartbeat.mp3', go: r => { r.stare = 1; headline('🧊', `${r.X.name} is sending ${r.A.name} a message`); return ['...', `Nobody knows what ${r.X.name} wants. The crowd can't look away.`]; } }
      ] },
    { id: 'next', w: 4, title: 'I\'VE GOT NEXT!', can: q => q.free.length, who: q => ({ X: V2.pick(q.free), A: q.two[0] }),
      say: r => `${r.X.name} has a microphone. "I'll fight whoever wins this. If they've got the guts!"`, toy: r => `Stand ${r.X.name} on the stage!`,
      opt: [
        { t: 'THEY BOTH SAY YES', sub: r => `The winner faces ${r.X.name} next`, sfx: 'crowd.mp3', go: r => { r.next = 1; return ['IT\'S ON!', `Whoever wins this has to face ${r.X.name} at the next show.`]; } },
        { t: 'THEY BOTH ATTACK!', sub: 'For five seconds they\'re a team', sfx: 'ambush_crash.mp3', go: r => { rel(r.X, r.A, 'badblood', 'got jumped at ringside'); rel(r.X, r.B, 'badblood', 'got jumped at ringside'); headline('🥊', `${r.A.name} and ${r.B.name} threw ${r.X.name} out of the arena`); return ['GET OUT OF OUR RING!', `${r.X.name} goes flying! Now back to the match.`]; } }
      ] },
    { id: 'ref', w: 3, title: 'THE REFEREE IS DOWN!', can: q => q.normal && !q.belt, who: q => ({ X: null, A: q.two[0] }),
      say: r => `CRASH! ${r.A.name} and ${r.B.name} just flattened the referee.`, toy: () => 'Lay the referee down if you\'ve got one!', sfx: 'sounds/fx - steel steps.mp3',
      opt: [
        { t: 'MAKE IT NO RULES!', sub: 'Chairs and tables are fine now', sfx: 'pyro_blast.mp3', go: r => { try { activeBookedMatch.matchType = V2.lock('type', 'Hardcore Match') ? 'Falls Count Anywhere' : 'Hardcore Match'; populateMatchTelemetry(); } catch (e) {} headline('🧨', `${r.A.name} vs ${r.B.name} turned into a no rules fight`); return ['ANYTHING GOES!', 'No disqualifications! Use everything you can find.']; } },
        { t: 'SEND A NEW REFEREE', sub: 'Quick, before somebody cheats!', sfx: 'footsteps_run.mp3', go: () => ['HERE COMES A NEW REF!', 'The match carries on. Phew.'] }
      ] },
    { id: 'brawl', w: 2, title: 'EVERYBODY\'S FIGHTING!', can: q => q.free.length >= 2, who: q => { const [X, Y] = q.free.slice().sort(() => Math.random() - .5); return { X, Y, A: q.two[0] }; },
      say: r => `${r.X.name} and ${r.Y.name} are fighting backstage. Now they're coming through the curtain!`, toy: r => `Get ${r.X.name} and ${r.Y.name}!`,
      opt: [
        { t: 'FIGHT ALL AROUND THE RING', sub: 'Total chaos', sfx: 'ambush_crash.mp3', go: r => { feud(r.X, r.Y, 'Backstage brawl'); rel(r.X, r.Y, 'badblood', 'brawled through the arena'); book(r.X, r.Y, { matchType: 'Falls Count Anywhere', feudStake: '🔥 IT STARTED BACKSTAGE' }); headline('🔥', `${r.X.name} and ${r.Y.name} brawled through the arena`); return ['SECURITY! SECURITY!', `${r.X.name} vs ${r.Y.name} is booked for the next show.`]; } },
        { t: 'SECURITY STOPS THEM', sub: 'For now...', sfx: 'door_slam.mp3', img: 'security_guards.png', go: r => { rel(r.X, r.Y, 'jealous', 'were pulled apart by security'); return ['BREAK IT UP!', 'They\'re still shouting at each other all the way to the back.']; } }
      ] }
  ];

  function look(m, extra) {
    const two = (m.participants || []).filter(Boolean); if (two.length !== 2) return null;
    const ids = two.map(w => w.id), busy = id => { try { return !ids.some(p => window.ewfCanFeud(id, p)); } catch (e) { return false; } };
    let free = V2.roster().filter(w => !ids.includes(w.id) && !V2.hurt(w.id));
    const ok = free.filter(w => !busy(w.id)); if (ok.length) free = ok;
    const belt = m.isTitleMatch && ['whc', 'ic', 'us', 'hardcore'].includes(m.titleCode) && two.some(w => w.id === V2.holders()[m.titleCode]) ? m.titleCode : null;
    let mate = null; two.forEach(A => { const X = V2.roster().find(w => !ids.includes(w.id) && !V2.hurt(w.id) && mates(w.id, A.id)); if (X && !mate) mate = { X, A }; });
    const riv = extra && extra.rival && free.find(w => w.id === extra.rival);
    const angry = A => { if (riv) return riv; let l = []; try { l = free.filter(w => (window.ewfRivalsOf(A.id) || []).includes(w.id) || (EWFP.relsOf(w.id) || []).some(z => z.t === 'badblood' && z.other === A.id)); } catch (e) {} const bad = free.filter(w => { try { return EWFP.isBad(w.id); } catch (e) { return false; } }); return V2.pick(l.length ? l : bad.length && Math.random() < .6 ? bad : free); };
    return { two, free, belt, champ: belt && two.find(w => w.id === V2.holders()[belt]), mate, angry, normal: /^Normal Match$/.test(m.matchType || '') };
  }
  // choose an event that fits this match. Used by the real ring and by on-screen matches
  V2.chaosFor = (m, extra) => {
    const q = look(m, extra); if (!q) return null;
    const list = EV.filter(e => { try { return e.can(q); } catch (x) { return false; } }); if (!list.length) return null;
    let r = Math.random() * list.reduce((a, e) => a + e.w, 0), ev = list[0]; for (const e of list) { r -= e.w; if (r <= 0) { ev = e; break; } }
    const p = ev.who(q); if (!p || (p.X === undefined && ev.id !== 'ref')) return null;
    return Object.assign({ q, ev, B: q.two.find(w => w.id !== p.A.id) }, p);
  };

  V2.css('chaos', `
    #v2Chaos { position:fixed; inset:0; z-index:2147483500; background:#0a0305 center/cover; color:#fff; overflow:hidden; display:flex; flex-direction:column; justify-content:flex-end; animation:v2cut .3s both; }
    @keyframes v2cut { from { clip-path:polygon(50% 0,50% 0,50% 100%,50% 100%); } to { clip-path:polygon(0 0,100% 0,100% 100%,0 100%); } }
    #v2Chaos::before { content:''; position:absolute; inset:0; background:linear-gradient(0deg,rgba(6,3,6,.97) 22%,rgba(110,8,14,.42) 70%,rgba(6,3,6,.75)); }
    #v2Chaos .top { position:absolute; left:0; right:0; top:0; background:var(--red); font:400 clamp(1.7rem,5vw,3.7rem)/1 var(--disp); padding:16px 30px; } #v2Chaos .top small { font:700 1.2rem/1 var(--cond); display:block; margin-bottom:4px; }
    #v2Chaos .fig { position:absolute; bottom:22%; height:62%; left:50%; transform:translateX(-50%); max-width:none; filter:drop-shadow(0 0 34px #000); -webkit-mask:linear-gradient(#000 80%,transparent); mask:linear-gradient(#000 80%,transparent); animation:v2walk 1s cubic-bezier(.2,.8,.2,1) both; } #v2Chaos .fig.a { left:16%; height:52%; opacity:.75; animation:none; } #v2Chaos .fig.y { left:78%; } #v2Chaos .fig.x2 { left:34%; }
    @keyframes v2walk { from { opacity:0; transform:translateX(-50%) scale(.55); } to { opacity:1; transform:translateX(-50%); } }
    #v2Chaos .low { position:relative; padding:0 30px 26px; } #v2Chaos p { font-size:clamp(1.15rem,2.2vw,1.6rem); line-height:1.3; margin:0 0 8px; max-width:1000px; } #v2Chaos .toy { display:inline-block; background:#fff; color:#0a0c14; font:400 1.1rem/1.1 var(--disp); padding:10px 14px; margin-bottom:14px; }
    #v2Chaos .op { display:grid; grid-template-columns:repeat(auto-fit,minmax(250px,1fr)); gap:12px; } #v2Chaos .op .v2-btn { min-height:92px; border-color:#fff; font-size:1.3rem; } #v2Chaos .op small { display:block; font:600 1.15rem/1.15 var(--cond); text-transform:none; color:#cfd7ea; margin-top:6px; }
    #v2Chaos .res { font:400 clamp(2rem,6vw,4.4rem)/1 var(--disp); margin-bottom:12px; }
  `);
  // shows the event and calls back with what was chosen
  V2.chaosShow = (r, done, host) => {
    const old = V2.$('v2Chaos'); if (old) old.remove();
    const ev = r.ev, el = document.createElement('div'); el.id = 'v2Chaos'; el.style.backgroundImage = "url('rumble_highlights_bg.png')";
    const f = (v, ...a) => (typeof v === 'function' ? v(...a) : v || '');
    el.innerHTML = `<div class="top"><small>HOLD ON! THE MATCH HAS BEEN INTERRUPTED</small>${ev.title}</div>${r.X ? `${V2.poseImg(r.A, 'fig a')}${V2.poseImg(r.X, r.Y ? 'fig x2' : 'fig')}${r.Y ? V2.poseImg(r.Y, 'fig y') : ''}` : `${V2.poseImg(r.A, 'fig x2')}${V2.poseImg(r.B, 'fig y')}`}<div class="low"><p>${esc(ev.say(r))}</p>${r.screen ? '' : `<div class="toy">🖐 ${esc(ev.toy(r))}</div>`}<div class="op">${ev.opt.map((o, i) => `<button type="button" class="v2-btn ${i ? '' : 'red'}" data-i="${i}">${esc(f(o.t, r))}<small>${esc(f(o.sub, r))}</small></button>`).join('')}</div></div>`;
    (host || V2.host()).appendChild(el);
    V2.sfx(ev.sfx ? encodeURI(ev.sfx) : 'breaking.mp3', .8);
    el.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => {
      const o = ev.opt[+b.dataset.i]; let out = ['', '']; try { out = o.go(r); } catch (e) { console.warn('V2 chaos', e); }
      V2.sfx(o.sfx, .8); r.choice = +b.dataset.i;
      el.querySelector('.low').innerHTML = `<div class="res">${esc(out[0])}</div><p>${esc(out[1])}</p><button type="button" class="v2-btn red big">BACK TO THE MATCH ▶</button>`;
      const end = () => { if (!el.isConnected) return; el.remove(); done(r); };
      el.querySelector('.low .v2-btn').onclick = end;
    }; });
    return el;
  };

  /* ---------- during a real match ---------- */
  let armed = null, now = null, force = false;
  V2.chaosTest = () => { force = true; V2.toast('An interruption will hit your next match after 10 seconds'); };
  V2.hook('bell', m => {
    armed = null; now = null;
    if (!m || (m.participants || []).length !== 2 || m.formatKey !== '1v1') return;
    const wk = (() => { try { return ewfWeekNo(); } catch (e) { return 0; } })(), d = db();
    const lvl = (() => { try { return getGMProfile().stats.matches || 0; } catch (e) { return 9; } })();
    // not in the first two matches, and not two matches running
    const chance = m.__v2career ? .5 : .34;
    d.gap = (d.gap || 0) + 1; put(d);
    if (!force && (lvl < 2 || d.gap < 2 || Math.random() > chance)) return;
    armed = { m, at: force ? 10 : 30 + Math.floor(Math.random() * 45), end: 175 }; force = false;
  }, 'chaos');
  setInterval(() => {
    if (!armed || !V2.ready || !V2.on('chaos')) return;
    try {
      if (activeBookedMatch !== armed.m || !isMatchInProgressLooping) { if (activeBookedMatch !== armed.m) armed = null; return; }
      const sec = liveMatchElapsedSeconds; if (sec < armed.at) return; if (sec > armed.end) { armed = null; return; }
      // never on top of V1: a tease, a run-in, a count, a crowning, the pad guide or a tip
      const tease = window.ewfTeasePlan && window.ewfTeasePlan();
      if (isRunInActive || (tease && (tease.active || (!tease.fired && tease.match === armed.m))) || currentMatchSummary.interference || window.ewfScreenBusy() || (window.ewfCountOutActive && window.ewfCountOutActive()) || document.querySelector('.ewf-tut-bubble, #ewf18PadGuide, #ewfCrownOverlay, #ewfLegendOverlay, .ewfp-scene') || !V2.vis('qmStepWinner')) return;
      const st = armed.m.__pad; if (st && st.method) { armed = null; return; }
      const c = armed.m.__v2career && V2.careerOf(armed.m.__v2career.id), r = V2.chaosFor(armed.m, c && c.rival ? { rival: c.rival } : null);
      const m = armed.m; armed = null; if (!r) return;
      isRunInActive = true; try { stopLiveMatchStopwatch(); } catch (e) {}
      const d = db(); d.gap = 0; put(d);

      V2.chaosShow(r, () => { isRunInActive = false; now = { m, r }; if (r.X && (r.helped || (r.cost && !r.soft))) currentMatchSummary.interference = r.X.name; try { startLiveMatchStopwatch(false); } catch (e) {} });
    } catch (e) { armed = null; console.warn('V2 chaos', e); }
  }, 1000);
  V2.hook('closed', () => { const el = V2.$('v2Chaos'); if (el) { el.remove(); try { isRunInActive = false; } catch (e) {} } });

  /* ---------- what it leads to, once the match is over ---------- */
  V2.chaosAfter = (r, snap) => {
    if (!r || !snap) return;
    const lost = snap.lose.some(w => w.id === r.A.id), W = snap.win[0];
    if (r.next && W) { if (book(W, r.X, { feudStake: '🎤 I\'VE GOT NEXT!' })) headline('📋', `${W.name} faces ${r.X.name} at the next show`); }
    if (r.cost && r.X) {
      if (lost) { feud(r.X, r.A, 'Cost them the match'); if (r.ev.id === 'cost' && book(r.A, r.X, { feudStake: '😡 YOU COST ME THE MATCH!' })) headline('😡', `${r.X.name} cost ${r.A.name} the match. The rematch is booked`); }
      else { headline('💪', `${r.A.name} won anyway, even with ${r.X.name} interfering`); V2.boost(r.A.id, 2, 1); V2.moment(r.A.id, '💪', `Beat ${r.B.name} even though ${r.X.name} attacked`); }
    }
    if (r.stare && lost) rel(r.X, r.A, 'jealous', 'has been watching them');
    if (r.helped && !lost) V2.moment(r.A.id, '🤝', `Won with a little help from ${r.X.name}`);
  };
  V2.hook('result', snap => { const n = now; now = null; if (n && !snap.screen) V2.chaosAfter(n.r, snap); }, 'chaos');
  // a stolen belt comes home when the thief and the champion settle it, or somebody else wins it
  V2.hook('result', snap => { const st = V2.stolen(); Object.keys(st).forEach(k => { const s = st[k], ids = snap.win.concat(snap.lose).map(w => w.id); if (snap.title && snap.title.code === k && ids.includes(s.by) && ids.includes(s.from)) { const d = db(); delete d.stolen[k]; put(d); headline('🏆', `${snap.win[0].name} has the ${V2.BELTS[k].name}, fair and square`); } }); });
})();

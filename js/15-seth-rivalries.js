/* ==========================================================================
   BATCH 20 (part 2)
   3. SETH ROLLINS: THE MYSTERY ATTACKER (Levels 12-14, guessing game, reveal at Level 15)
   4. RIVALRY MILESTONES (2 / 4 / 6 settled feuds since Batch 27, was 3 / 5 / 10; then again forever; PPV / WrestleMania only)
   ========================================================================== */
(function () {
  'use strict';
  const U = () => window.ewf20Util;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const sfx = (f, v) => { try { const P = window.EWFP; if (P && P._sfx) return P._sfx(f, v); const a = new Audio(f); a.volume = v || 0.85; a.play().catch(() => {}); return a; } catch (e) { return null; } };

  /* ==========================================================================
     3. SETH ROLLINS: THE MYSTERY ATTACKER
     ========================================================================== */
  const SETH = 'default-sethrollins';
  const ARC_KEY = 'ewf_seth_arc';
  const START_LVL = 12, REVEAL_LVL = 15;
  const MYSTERY = { id: 'ewf-mystery', name: '???', image: 'seth_hooded_pose.png', poseImage: 'seth_hooded_pose.png' };
  const arc = () => Object.assign({ attacks: [], lastMatch: -99, guess: null, revealed: false, asked: false }, LS.get(ARC_KEY, {}) || {});
  const saveArc = a => LS.set(ARC_KEY, a);
  const matchNo = () => { try { return ((getGMProfile() || {}).stats || {}).matches || 0; } catch (e) { return 0; } };
  const sethUnlocked = () => U().roster().some(w => w.id === SETH);
  const fitRoster = () => U().roster().filter(w => w && w.id !== SETH && !U().injured(w.id));

  const CLUES = [
    { key: 'blueprint', log: 'a crumpled blueprint signed THE ARCHITECT',
      text: `Left on the floor: a crumpled <b>BLUEPRINT</b> of the arena... and someone has scrawled <b>"THE ARCHITECT"</b> across it. Who would call themselves that?` },
    { key: 'graffiti', log: 'BURN IT DOWN sprayed on the wall',
      text: `Sprayed on the wall in dripping red paint: <b>"BURN IT DOWN"</b>. What does it mean... and who says that?` },
    { key: 'cctv', log: 'CCTV of a hooded figure with blonde in his hair',
      text: `Security found <b>CCTV</b>! A hooded figure sprinting through the car park... and is that a streak of <b>BLONDE</b> in his black hair?` },
    { key: 'vest', log: 'a black tactical vest dropped in the car park',
      text: `Dropped in the car park: a black <b>TACTICAL VEST</b>, just like the ones a certain old team used to wear when they hunted as a pack...` }
  ];

  let lastSeenMatch = null, pendingCheck = false, freeTicks = 0;
  function sethTick() {
    const a = arc();
    if (a.revealed || sethUnlocked()) return;
    const m = matchNo();
    if (lastSeenMatch === null) { lastSeenMatch = m; return; }
    if (m > lastSeenMatch) { lastSeenMatch = m; pendingCheck = true; freeTicks = 0; }
    if (!pendingCheck) return;
    const L = U().lvl();
    if (L < START_LVL || L >= REVEAL_LVL) { pendingCheck = false; return; }
    if (window.activeShowSession) return;            // never in the middle of a show
    if (U().busy()) { freeTicks = 0; return; }
    if (++freeTicks < 3) return;
    pendingCheck = false;
    const since = m - a.lastMatch;
    if (since < 2) return;                           // at least one match in between
    if (since >= 4 || Math.random() < 1 / 3) runAttack(false);
  }

  window.ewfSethAttackTest = () => runAttack(true);   // test hook (used by the automated checks)
  function runAttack(test) {
    const P = window.EWFP;
    if (!P || !P._scene) return;
    const pool = fitRoster();
    if (pool.length < 1) return;
    const a = arc();
    const hit = new Set(a.attacks.map(x => x.victimId));
    const fresh = pool.filter(w => !hit.has(w.id));
    const victim = pick(fresh.length ? fresh : pool); // a different superstar each time where possible
    const clue = CLUES[a.attacks.length % CLUES.length];
    const n = a.attacks.length + 1;
    let suspects = pool.filter(w => w.id !== victim.id);
    try {
      const st = P.load();
      const bad = suspects.filter(w => P.isBad && P.isBad(w.id, st));
      if (bad.length) suspects = bad;
    } catch (e) {}
    const suspect = suspects.length ? pick(suspects) : null;

    const el = P._scene({
      bg: 'seth_attack_bg.png', title: '🚨 ATTACK BACKSTAGE!', titleBg: 'linear-gradient(180deg,#4a0000,#120000)', comm: false,
      left: MYSTERY, right: victim, leftStyle: 'left: 14%; height: 86%;',
      text: `The lights start to flicker in the backstage corridor...`, buttons: []
    });
    const stage = el.querySelector('.ewfp-stage');
    const att = stage.querySelector('.ewfp-pose.left');
    if (att) att.classList.add('ewf20-dark');
    stage.classList.add('ewf20-flick');
    sfx('lights_flicker.mp3', 0.9);
    const T = (ms, fn) => setTimeout(() => { if (P && el.isConnected) fn(); }, ms);
    T(1500, () => {
      try { P._flash(el); P._shake(el); } catch (e) {}
      sfx('sounds/' + encodeURIComponent('fx - chair shot.mp3'), 0.9);
      const v = stage.querySelector('.ewfp-pose.right'); if (v) v.classList.add('hurt');
      P._update(`Someone just jumped <b>${esc(victim.name)}</b> from behind!`, []);
    });
    T(2500, () => { if (att) att.classList.add('ewf20-run'); sfx('footsteps_run.mp3', 0.9); });
    T(3700, () => {
      if (att) att.remove();
      let clueEl;
      if (clue.key === 'graffiti') {
        // BATCH 26 (Nicko): real spray paint (the DX spray font), with drips running down and paint flecks
        try { if (window.ewfDxArt) window.ewfDxArt.styles(); } catch (e) {}   // loads the spray paint font
        clueEl = document.createElement('div'); clueEl.className = 'ewf20-graffiti';
        let extra = '';
        for (let i = 0; i < 9; i++) extra += `<i class="drip" style="left:${6 + i * 10.5 + Math.random() * 6}%; height:${22 + Math.random() * 70}px; width:${4 + Math.random() * 4}px; animation-delay:${1 + Math.random() * 0.8}s; animation-duration:${1.8 + Math.random() * 1.6}s;"></i>`;
        for (let i = 0; i < 26; i++) { const sz = 2 + Math.random() * 6; extra += `<i class="fleck" style="left:${-6 + Math.random() * 112}%; top:${-25 + Math.random() * 150}%; width:${sz}px; height:${sz}px; animation-delay:${0.2 + Math.random() * 0.9}s;"></i>`; }
        clueEl.innerHTML = `<span class="txt">BURN IT DOWN</span>${extra}`;
        sfx('spray_paint.mp3', 0.9);
      }
      else if (clue.key === 'cctv') { clueEl = document.createElement('img'); clueEl.className = 'ewf20-cctv'; clueEl.src = 'clue_cctv.png'; sfx('cctv_static.mp3', 0.5); }
      else { clueEl = document.createElement('img'); clueEl.className = 'ewf20-clue'; clueEl.src = clue.key === 'vest' ? 'clue_vest.png' : 'clue_blueprint.png'; }
      clueEl.onerror = function () { this.remove(); };
      stage.appendChild(clueEl);
      // minor injury now and then (once the Medical Ward is open)
      let hurt = false;
      try {
        const medOpen = typeof isMedicalWardUnlocked === 'function' ? isMedicalWardUnlocked() : U().lvl() >= 3;
        if (medOpen && Math.random() < 0.4 && typeof inflictInjury === 'function') { inflictInjury(victim.id, 'minor'); hurt = true; }
      } catch (e) {}
      const s = arc();
      s.attacks.push({ victimId: victim.id, clue: clue.key, at: Date.now(), test: !!test });
      s.lastMatch = matchNo();
      saveArc(s);
      U().histLog(`🕵️ MYSTERY ATTACK #${n}: ${victim.name.toUpperCase()} was found laid out backstage! Clue: ${clue.log}.`, 'interference');
      const askNow = s.attacks.length >= 3 && !s.guess && !s.asked;
      P._update(`<b>${esc(victim.name)}</b> has been found laid out backstage. Nobody saw who did it!${hurt ? ' <span style="color:#ff8a80">🩼 Minor injury: out for 1 week.</span>' : ''}<br>${clue.text}` +
        (suspect ? `<br><span style="color:#aaa"><i>Commentary: "My money's on <b>${esc(suspect.name)}</b>... but who knows?"</i></span>` : ''),
        [{ label: askNow ? '🕵️ WHO DO YOU THINK IT IS?' : '🔍 KEEP INVESTIGATING', cls: askNow ? 'gold' : 'red', fn: () => { try { P._closeScene(); } catch (e) {} if (askNow) askGuess(false, null); if (typeof renderGrid === 'function') renderGrid(); } }]);
      if (s.attacks.length === 1) U().bret('mysteryAttacker', `Something's not right backstage, GM... <b>someone</b> is attacking superstars, and they leave a <b>clue</b> every time. Keep your eyes open. Can you work out who it is before they're unmasked?`, 900);
    });
  }

  // WHO DO YOU THINK IT IS? (after the 3rd attack, or right before the reveal if Ellis never guessed)
  function askGuess(beforeReveal, done) {
    const s = arc();
    s.asked = true; saveArc(s);
    const others = U().roster().filter(w => w.id !== SETH && w.id !== 'ewf-mystery').sort(() => Math.random() - 0.5).slice(0, 3);
    const opts = others.concat([{ id: SETH, name: 'Seth Rollins', poseImage: 'sethrollins_pose.png', image: 'sethrollins.png' }]).sort(() => Math.random() - 0.5);
    const pose = w => { try { return (typeof getWrestlerPosePath === 'function' && getWrestlerPosePath(w)) || w.poseImage || w.image; } catch (e) { return w.poseImage || w.image; } };
    const ov = document.createElement('div');
    ov.id = 'ewf20Overlay';
    ov.innerHTML = `<h2>🕵️ WHO DO YOU THINK IT IS?</h2>
      <p>${beforeReveal ? `Before the lights come on, GM... make your guess!` : `Three attacks. Three clues. THE ARCHITECT... BURN IT DOWN... a streak of blonde hair... Tap the shadow you think is the attacker!`}</p>
      <div class="ewf20-sil">${opts.map(w => `<button type="button" data-id="${esc(w.id)}"><img src="${esc(pose(w))}" alt="?" onerror="this.src='${esc(w.image || '')}'"></button>`).join('')}</div>
      <button type="button" class="ewf20-skipbtn">🤷 NO IDEA YET</button>`;
    document.body.appendChild(ov);
    const finish = id => {
      const a = arc(); a.guess = id; saveArc(a);
      ov.innerHTML = `<h2>${id ? '🔒 GUESS LOCKED IN!' : '🤷 STILL A MYSTERY...'}</h2><p>${id ? `We'll find out if you're right when the attacker is finally unmasked...` : `Keep watching for clues!`}</p>`;
      setTimeout(() => { ov.remove(); if (typeof done === 'function') done(); }, 1700);
    };
    ov.querySelectorAll('.ewf20-sil button').forEach(b => b.onclick = () => finish(b.getAttribute('data-id')));
    ov.querySelector('.ewf20-skipbtn').onclick = () => finish(null);
  }

  // The reveal replaces the start of Seth's normal unlock
  function wrapDebut() {
    const orig = window.executeSuperstarBlackoutDebut;
    if (typeof orig !== 'function' || orig.__b20) return;
    const w = function (tier, wrestler) {
      const args = arguments, self = this;
      try {
        const a = arc();
        if (wrestler && wrestler.id === SETH && a.attacks.length && !a.revealed) {
          // BATCH 27 (Nicko): more drama. 1) the hooded attacker appears, still a mystery  2) the lights go out and
          // his entrance plays (the banner doesn't say his name)  3) back to the graphic: the hood comes off, it's
          // SETH ROLLINS, and Ellis finds out if he was right  4) then the normal unlock screens.
          const masked = Object.assign({}, wrestler, { debutBanner: '🔥 THE MYSTERY ATTACKER IS HERE! WHO IS UNDER THE HOOD?! 🔥',
            bannerBg: 'linear-gradient(180deg, #4a0000 0%, #120000 100%)', bannerShadow: '0 0 50px #ff1744, 0 0 25px #000' });
          const go = () => hoodedArrival(() => { window.__ewfSethUnmaskNext = true; orig.call(self, args[0] === wrestler ? masked : args[0], args[1] === wrestler ? masked : args[1]); });
          if (!a.guess && !a.asked) askGuess(true, go); else go();
          return;
        }
      } catch (e) { console.warn(e); }
      return orig.apply(this, arguments);
    };
    w.__b20 = true;
    window.executeSuperstarBlackoutDebut = w;
    try { executeSuperstarBlackoutDebut = w; } catch (e) {}
  }
  function hoodedArrival(next) {
    const P = window.EWFP;
    if (!P || !P._scene) return next();
    try { if (typeof stopBGMForAction === 'function') stopBGMForAction(); } catch (e) {}
    const el = P._scene({ bg: 'seth_attack_bg.png', title: '🚨 THE MYSTERY ATTACKER IS HERE!', titleBg: 'linear-gradient(180deg,#4a0000,#120000)', comm: false,
      center: MYSTERY, text: `The hooded figure who's been laying out superstars is walking down to the ring...<br><b>Who is under that hood?!</b>`,
      buttons: [{ label: '🚨 HERE HE COMES...', cls: 'red', fn: () => { try { P._closeScene(); } catch (e) {} next(); } }] });
    try {
      const stage = el.querySelector('.ewfp-stage'), fig = stage && stage.querySelector('.ewfp-pose.center');
      if (fig) fig.classList.add('ewf20-dark');
      if (stage) stage.classList.add('ewf20-flick');
    } catch (e) {}
    sfx('lights_flicker.mp3', 0.9);
  }
  // after his entrance, the unlock screen waits until the hood has come off
  function wrapUnmaskShowcase() {
    const orig = window.showUnlockShowcase;
    if (typeof orig !== 'function' || orig.__b27) return;
    const w = function (tier, wrestler) {
      const args = arguments, self = this;
      try {
        if (window.__ewfSethUnmaskNext && wrestler && wrestler.id === SETH) {
          window.__ewfSethUnmaskNext = false;
          reveal(() => orig.apply(self, args));
          return;
        }
      } catch (e) { console.warn(e); }
      return orig.apply(this, arguments);
    };
    w.__b27 = true;
    window.showUnlockShowcase = w;
    try { showUnlockShowcase = w; } catch (e) {}
  }
  function reveal(next) {
    const P = window.EWFP;
    const a = arc();
    const seth = { id: SETH, name: 'Seth Rollins', poseImage: 'sethrollins_pose.png', image: 'sethrollins.png' };
    if (!P || !P._scene) { finishReveal(a); return next(); }
    try { if (typeof stopBGMForAction === 'function') stopBGMForAction(); } catch (e) {}
    const el = P._scene({ bg: 'seth_attack_bg.png', title: '🎭 THE HOOD COMES OFF...', titleBg: 'linear-gradient(180deg,#4a0000,#120000)', comm: false,
      center: MYSTERY, text: `He's in the ring... he grabs the hood... <b>he's taking it off</b>...`, buttons: [] });
    const stage = el.querySelector('.ewfp-stage');
    const fig = stage.querySelector('.ewfp-pose.center');
    if (fig) fig.classList.add('ewf20-dark');
    stage.classList.add('ewf20-flick');
    sfx('lights_flicker.mp3', 0.9);
    setTimeout(() => {
      if (!el.isConnected) return;
      try { P._flash(el); P._shake(el); } catch (e) {}
      if (fig) { fig.classList.remove('ewf20-dark'); fig.src = 'sethrollins_pose.png'; }
      sfx('ohmygod.mp3', 0.9);
      const t = el.querySelector('.ewfp-title span'); if (t) t.textContent = '😱 IT WAS SETH ROLLINS!';
      const right = a.guess === SETH;
      const victims = [...new Set(a.attacks.map(x => x.victimId))].map(id => U().byId(id)).filter(Boolean);
      if (right) {
        try { if (typeof unlockAchievement === 'function') unlockAchievement('mystery_solved'); } catch (e) {}
      }
      finishReveal(a);
      P._update(`The hood is off... it's <b>SETH ROLLINS</b>! "The Architect" has been attacking superstars all along${victims.length ? ` (${victims.map(v => esc(v.name)).join(', ')})` : ''}!<br>` +
        (right ? `<b style="color:#69f0ae">🕵️ YOU CALLED IT, DETECTIVE!</b> You guessed it was Seth.` : (a.guess ? `<span style="color:#ffd700">You guessed <b>${esc(((U().byId(a.guess) || {}).name || 'someone else').toUpperCase())}</b>... WRONG! Seth fooled everyone!</span>` : `Did you see that coming?`)),
        [{ label: '▶ CONTINUE', cls: 'gold', fn: () => { try { P._closeScene(); } catch (e) {} next(); } }]);
    }, 2600);
  }
  function finishReveal(a) {
    a.revealed = true; saveArc(a);
    U().histLog(`😱 UNMASKED: SETH ROLLINS was the mystery attacker all along!`, 'interference');
    try {
      const P = window.EWFP;
      const victims = [...new Set(a.attacks.map(x => x.victimId))];
      if (P && P.load && P.setRel) {
        const st = P.load();
        victims.forEach(v => { try { P.setRel(v, SETH, 'badblood', 'was the mystery attacker!', null, st); } catch (e) {} });
        P.save(st);
      }
      const last = a.attacks.length ? a.attacks[a.attacks.length - 1].victimId : null;
      if (last && typeof addOrUpdateRivalry === 'function') addOrUpdateRivalry(SETH, last, 'The Mystery Attacker', 1);
    } catch (e) {}
  }

  // "???" bad blood on the victims' profiles until the reveal
  function wrapProfileExtra() {
    const orig = window.ewfProfileExtra;
    if (orig && orig.__b20) return;
    const w = function (wr) {
      let out = '';
      try { out = (typeof orig === 'function' ? orig(wr) : '') || ''; } catch (e) {}
      try {
        const a = arc();
        if (!a.revealed && a.attacks.some(x => x.victimId === wr.id)) {
          out += `<div class="ewfp-rel"><span><b style="color:#ff1744">💢 BAD BLOOD</b> <b style="letter-spacing:2px">???</b></span><span style="color:#aaa; font-size:0.75rem; text-align:right;">attacked them backstage. Who was it?!</span></div>`;
        }
      } catch (e) {}
      return out;
    };
    w.__b20 = true;
    window.ewfProfileExtra = w;
  }

  /* ==========================================================================
     4. RIVALRY MILESTONES
     ========================================================================== */
  const COUNT_KEY = 'ewf_rivalry_counts', NAME_KEY = 'ewf_rivalry_names', PEND_KEY = 'ewf_rivalry_pending';
  const TROPHY_KEY = 'ewf_rivalry_trophies', HOF_KEY = 'ewf_hof_rivalries';
  const TV = ['raw', 'smackdown'];
  const PPVS = ['summerslam', 'survivor', 'backlash', 'rumble', 'mania', 'kotr', 'mitb', 'badblood', 'judgmentday', 'nomercy'];
  const isPPV = k => {
    if (PPVS.includes(k)) return true;
    if (typeof k === 'string' && k.indexOf('cs_') === 0) { // Ellis's own shows count if he made them a PPV
      try { const s = (JSON.parse(localStorage.getItem('ewf_custom_shows') || '[]') || []).find(x => 'cs_' + x.id === k); return !!(s && s.type && s.type !== 'weekly'); } catch (e) {}
    }
    return false;
  };
  const pk = (a, b) => [a, b].sort().join('|');
  const short = id => String(id || '').replace(/^(default|vault)-/, '');
  const ROMAN = n => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n] || String(n);
  const FAMOUS = {
    'stonecold|therock': 'THE ATTITUDE WAR', 'mankind|theundertaker': 'HELL IN A CELL', 'kane|theundertaker': "THE BROTHERS' WAR",
    'therock|tripleh': 'THE GAME vs THE PEOPLE', 'stonecold|tripleh': 'THE RATTLESNAKE vs THE GAME', 'cmpunk|johncena': 'THE SUMMER OF PUNK',
    'johncena|therock': 'ONCE IN A LIFETIME', 'romanreigns|sethrollins': 'THE SHIELD SHATTERED', 'sethrollins|tripleh': 'THE ARCHITECT vs THE GAME',
    'theundertaker|tripleh': 'END OF AN ERA', 'johncena|romanreigns': 'THE TOP GUY WAR', 'mankind|therock': 'THE SOCK vs THE PEOPLE',
    'romanreigns|therock': 'THE BLOODLINE CIVIL WAR', 'kane|mankind': 'THE MONSTERS CLASH', 'cmpunk|sethrollins': 'BEST IN THE WORLD vs THE ARCHITECT',
    'stonecold|theundertaker': 'THE DEADMAN vs THE RATTLESNAKE', 'cmpunk|romanreigns': 'THE STRAIGHT EDGE vs THE TRIBAL CHIEF'
  };
  function rivalryName(a, b) {
    const key = [short(a), short(b)].sort().join('|');
    if (FAMOUS[key]) return FAMOUS[key];
    const A = U().byId(a), B = U().byId(b);
    const last = w => String((w && w.name) || '?').split(' ').pop().toUpperCase();
    return `THE ${last(A)} vs ${last(B)} WARS`;
  }
  const counts = () => LS.get(COUNT_KEY, {}) || {};
  function pendingType(a, b) {
    const n = (counts()[pk(a, b)] || 0) + 1;
    const r = n % 6;   // BATCH 27 (Nicko): Classic at 2 wars, Legendary at 4, Greatest of All Time at 6 (was 3 / 5 / 10)
    return r === 2 ? 'classic' : r === 4 ? 'legendary' : r === 0 ? 'greatest' : null;
  }
  window.ewfRivalryPending = pendingType;
  const STAKE = { classic: '🔥 CLASSIC RIVALRY: THE FINAL SHOWDOWN', legendary: '🏆 LEGENDARY RIVALRY: THE FINAL SHOWDOWN', greatest: '👑 GREATEST RIVALRY OF ALL TIME: THE FINAL SHOWDOWN' };
  function stipFor(type, a, b) {
    const legendary = (counts()[pk(a, b)] || 0) >= 4 || type !== 'classic';
    if (type === 'greatest' && !(typeof isMatchTypeLocked === 'function' && isMatchTypeLocked('Steel Cage Match').locked)) return 'Steel Cage Match';
    return legendary ? 'Last Man Standing' : 'Falls Count Anywhere';
  }
  function settleContext() {
    try {
      if (typeof isBloodFeudBlowoff !== 'undefined' && isBloodFeudBlowoff && typeof activeBookedMatch !== 'undefined' && activeBookedMatch) {
        return (window.activeShowSession && window.activeShowSession.showKey) || activeBookedMatch.showKey || null;
      }
    } catch (e) {}
    return null;
  }
  function queueMilestoneBooking(r, type) {
    try {
      const ids = [r.w1, r.w2];
      const list = typeof window.ewfGetBookings === 'function' ? window.ewfGetBookings() : [];
      if (list.some(b => b.ewfMilestone && (b.ids || []).length === 2 && ids.every(id => b.ids.includes(id)))) return true;
      const A = U().byId(r.w1), B = U().byId(r.w2);
      if (!A || !B || typeof window.ewfQueueBooking !== 'function') return false;
      return window.ewfQueueBooking({ participants: [A, B], matchType: stipFor(type, r.w1, r.w2), formatKey: '1v1', isBloodFeudBlowoff: true,
        feudStake: STAKE[type], ewfMilestone: type, ppvOnly: true, maniaOnly: type === 'greatest' });
    } catch (e) { return false; }
  }
  let shifting = false;
  function wrapRivalryStore() {
    const origSave = window.saveRivalries || (typeof saveRivalries === 'function' ? saveRivalries : null);
    if (typeof origSave === 'function' && !origSave.__b20) {
      const w = function (list) {
        try {
          if (!shifting && Array.isArray(list)) {
            const old = (typeof getRivalries === 'function' ? getRivalries() : []) || [];
            const removed = old.filter(r => r && !list.some(n => n && n.id === r.id));
            const ctx = settleContext();
            removed.forEach(r => {
              const type = pendingType(r.w1, r.w2);
              const ok = !type || (type === 'greatest' ? ctx === 'mania' : isPPV(ctx));
              if (!ok) {
                list.push(r); // too big to end here: it carries on to the PPV
                queueMilestoneBooking(r, type);
                const A = U().byId(r.w1), B = U().byId(r.w2);
                const where = type === 'greatest' ? 'WRESTLEMANIA' : 'the next PPV';
                U().histLog(`🔥 NOT OVER! ${A ? A.name.toUpperCase() : '?'} vs ${B ? B.name.toUpperCase() : '?'} is too big to end here. The final chapter is booked for ${where}!`, 'feud');
                setTimeout(() => {
                  try { alert(`🔥 THIS RIVALRY IS TOO BIG TO END HERE!\n\n${A ? A.name : '?'} vs ${B ? B.name : '?'} is about to become a ${type === 'classic' ? 'CLASSIC' : type === 'legendary' ? 'LEGENDARY' : 'GREATEST OF ALL TIME'} RIVALRY.\n\nIt can only be settled at ${type === 'greatest' ? 'WRESTLEMANIA' : 'a PPV'}. The final showdown has been booked!`); } catch (e) {}
                }, 900);
                return;
              }
              const c = counts();
              const key = pk(r.w1, r.w2);
              c[key] = (c[key] || 0) + 1;
              LS.set(COUNT_KEY, c);
              if (type) {
                const pend = LS.get(PEND_KEY, []) || [];
                pend.push({ a: r.w1, b: r.w2, type, n: c[key], chapter: Math.floor((c[key] - 1) / 6) + 1, at: Date.now() });
                LS.set(PEND_KEY, pend);
              }
            });
          }
        } catch (e) { console.warn('rivalry milestones', e); }
        return origSave.apply(this, [list]);
      };
      w.__b20 = true;
      window.saveRivalries = w;
      try { saveRivalries = w; } catch (e) {}
    }
    // the 3-feud cap drops the oldest feud: that isn't "settling" it
    const origAdd = window.addOrUpdateRivalry || (typeof addOrUpdateRivalry === 'function' ? addOrUpdateRivalry : null);
    if (typeof origAdd === 'function' && !origAdd.__b20) {
      const w2 = function () { shifting = true; try { return origAdd.apply(this, arguments); } finally { shifting = false; } };
      w2.__b20 = true;
      window.addOrUpdateRivalry = w2;
      try { addOrUpdateRivalry = w2; } catch (e) {}
    }
  }

  // PPV-only bookings wait for the right show
  function wrapBookings() {
    const origGen = window.generateShowCard;
    if (typeof origGen === 'function' && !origGen.__b20) {
      const g = function (showKey) { window.__ewf20ShowKey = showKey; try { return origGen.apply(this, arguments); } finally { window.__ewf20ShowKey = null; } };
      g.__b20 = true;
      window.generateShowCard = g;
    }
    const origTake = window.ewfTakeBookingsForShow;
    if (typeof origTake === 'function' && !origTake.__b20) {
      const t = function (activeW, maxTake) {
        const sk = window.__ewf20ShowKey || null;
        const all = LS.get('ewf_booked_matches', []) || [];
        const milestoneOf = b => {
          if (b.ewfMilestone) return b.ewfMilestone;
          if ((b.isBloodFeudBlowoff || /BLOOD FEUD|FINAL SHOWDOWN/i.test(b.feudStake || '')) && (b.ids || []).length === 2) return pendingType(b.ids[0], b.ids[1]);
          return null;
        };
        const held = all.filter(b => { const m = milestoneOf(b); return m && !(m === 'greatest' ? sk === 'mania' : isPPV(sk)); });
        const meta = {};
        all.forEach(b => { const m = milestoneOf(b); if (m) meta[(b.ids || []).slice().sort().join('|')] = { m, b }; });
        if (held.length) LS.set('ewf_booked_matches', all.filter(b => !held.includes(b)));
        let out = [];
        try { out = origTake.apply(this, arguments) || []; }
        finally { if (held.length) LS.set('ewf_booked_matches', (LS.get('ewf_booked_matches', []) || []).concat(held)); }
        out.forEach(bout => {
          const key = (bout.participants || []).map(p => p.id).sort().join('|');
          const x = meta[key];
          if (x || bout.feudStake && /BLOOD FEUD|FINAL SHOWDOWN/i.test(bout.feudStake)) bout.isBloodFeudBlowoff = true;
          if (x) { bout.ewfMilestone = x.m; bout.feudStake = STAKE[x.m] || bout.feudStake; }
        });
        return out;
      };
      t.__b20 = true;
      window.ewfTakeBookingsForShow = t;
    }
  }

  // Blood Feud screen: say when this one can only end at a PPV
  function wrapFeudScreen() {
    const orig = window.openBloodFeudShowdown || (typeof openBloodFeudShowdown === 'function' ? openBloodFeudShowdown : null);
    if (typeof orig !== 'function' || orig.__b20) return;
    const w = function (A, B) {
      const r = orig.apply(this, arguments);
      try {
        const type = A && B && pendingType(A.id, B.id);
        const d = $('feudDescText');
        if (type && d) {
          const n = (counts()[pk(A.id, B.id)] || 0) + 1;
          d.innerHTML += `<div style="margin-top:8px; color:#ffd700;">🔥 This is their <b>${n}${(n % 100 > 10 && n % 100 < 14) ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th')} war</b>! A rivalry this big can only end at <b>${type === 'greatest' ? 'WRESTLEMANIA' : 'a PPV'}</b>.</div>`;
        }
      } catch (e) {}
      return r;
    };
    w.__b20 = true;
    window.openBloodFeudShowdown = w;
    try { openBloodFeudShowdown = w; } catch (e) {}
  }

  // the Blood Feud screen's SETTLE button on a milestone feud: book the PPV showdown instead
  function wrapSettleButton() {
    const orig = window.confirmSettleBloodFeud || (typeof confirmSettleBloodFeud === 'function' ? confirmSettleBloodFeud : null);
    if (typeof orig !== 'function' || orig.__b20) return;
    const w = function () {
      try {
        const f = window.activeStagedFeud;
        const type = f && f.wrestlerA && f.wrestlerB && pendingType(f.wrestlerA.id, f.wrestlerB.id);
        if (type) {
          queueMilestoneBooking({ w1: f.wrestlerA.id, w2: f.wrestlerB.id }, type);
          try { if (typeof closeBloodFeudOverlay === 'function') closeBloodFeudOverlay(); } catch (e) {}
          alert(`🔥 THIS RIVALRY IS TOO BIG TO SETTLE IN AN OFFICE!\n\n${f.wrestlerA.name} vs ${f.wrestlerB.name} can only end at ${type === 'greatest' ? 'WRESTLEMANIA' : 'a PPV'}. The final showdown has been booked!`);
          return;
        }
      } catch (e) {}
      return orig.apply(this, arguments);
    };
    w.__b20 = true;
    window.confirmSettleBloodFeud = w;
    try { confirmSettleBloodFeud = w; } catch (e) {}
  }

  // the rivalry's name on their match cards
  function wrapMatchCard() {
    const orig = window.launchMatchCardOverlay || (typeof launchMatchCardOverlay === 'function' ? launchMatchCardOverlay : null);
    if (typeof orig !== 'function' || orig.__b20) return;
    const w = function () {
      const r = orig.apply(this, arguments);
      try {
        const names = LS.get(NAME_KEY, {}) || {};
        const ps = ((typeof activeBookedMatch !== 'undefined' && activeBookedMatch && activeBookedMatch.participants) || []).filter(Boolean).map(p => p.id);
        let nm = null;
        for (let i = 0; i < ps.length && !nm; i++) for (let j = i + 1; j < ps.length && !nm; j++) nm = names[pk(ps[i], ps[j])] || null;
        const ban = $('mcStipulationBanner');
        if (nm && ban && ban.textContent.indexOf(nm) < 0) ban.textContent = ban.textContent.replace(/\s*\/\/\s*$/, '') + ` // 🔥 ${nm} //`;
      } catch (e) {}
      return r;
    };
    w.__b20 = true;
    window.launchMatchCardOverlay = w;
    try { launchMatchCardOverlay = w; } catch (e) {}
  }

  // ceremonies (after the PPV match, once the screen is clear)
  let ceremonyFree = 0;
  function ceremonyTick() {
    const pend = LS.get(PEND_KEY, []) || [];
    if (!pend.length) return;
    if (U().busy()) { ceremonyFree = 0; return; }
    if (++ceremonyFree < 3) return;
    ceremonyFree = 0;
    const c = pend.shift();
    LS.set(PEND_KEY, pend);
    playCeremony(c);
  }
  function playCeremony(c) {
    const P = window.EWFP;
    const A = U().byId(c.a), B = U().byId(c.b);
    if (!P || !P._scene || !A || !B) return;
    const names = LS.get(NAME_KEY, {}) || {};
    const key = pk(c.a, c.b);
    const base = rivalryName(c.a, c.b);
    const nm = c.chapter > 1 ? `${base}: CHAPTER ${ROMAN(c.chapter)}` : base;
    names[key] = nm; LS.set(NAME_KEY, names);
    try { if (typeof stopBGMForAction === 'function') stopBGMForAction(); } catch (e) {}
    sfx('rivalry_sting.mp3', 0.9);
    const close = () => { try { P._closeScene(); } catch (e) {} try { if (typeof resumeBGM === 'function') resumeBGM(); } catch (e) {} };
    if (c.type === 'classic') {
      U().histLog(`🔥 CLASSIC RIVALRY: ${A.name.toUpperCase()} vs ${B.name.toUpperCase()} is now "${nm}"!`, 'feud');
      P._scene({ bg: 'rivalry_bg.png', title: '🔥 A CLASSIC RIVALRY IS BORN', titleBg: 'linear-gradient(90deg,#b71c1c,#0d47a1)', comm: false, left: A, right: B,
        text: `<b>${esc(A.name)}</b> and <b>${esc(B.name)}</b> have gone to war <b>${c.n} times</b>! From now on this rivalry has a name...<br><b style="font-size:1.3em; color:#ffd700">"${esc(nm)}"</b><br>You'll see it on their match cards.`,
        buttons: [{ label: '🔥 WHAT A RIVALRY!', cls: 'gold', fn: close }] });
    } else if (c.type === 'legendary') {
      const tro = LS.get(TROPHY_KEY, []) || [];
      tro.push({ a: c.a, b: c.b, name: nm, n: c.n, at: Date.now() });
      LS.set(TROPHY_KEY, tro);
      U().histLog(`🏆 LEGENDARY RIVALRY: ${A.name.toUpperCase()} vs ${B.name.toUpperCase()} ("${nm}") earned a trophy for the cabinet!`, 'feud');
      P._scene({ bg: 'rivalry_bg.png', title: '🏆 LEGENDARY RIVALRY', titleBg: 'linear-gradient(90deg,#b71c1c,#5d4300,#0d47a1)', comm: false, left: A, right: B,
        objects: [{ src: 'trophy_rivalry.png', style: 'left:0; right:0; margin:0 auto; bottom:6%; height:62%; z-index:5;', cls: 'pop', delay: 500 }],
        text: `<b>${c.n} wars</b> between <b>${esc(A.name)}</b> and <b>${esc(B.name)}</b>! <b style="color:#ffd700">"${esc(nm)}"</b> is now a <b>LEGENDARY RIVALRY</b>.<br>🏆 A trophy goes in the cabinet, and from now on their big showdowns are <b>LAST MAN STANDING</b>!`,
        buttons: [{ label: '🏆 TO THE CABINET!', cls: 'gold', fn: close }] });
    } else {
      greatestCeremony(c, A, B, nm);
    }
  }
  function greatestCeremony(c, A, B, nm) {
    const P = window.EWFP;
    const hof = LS.get(HOF_KEY, []) || [];
    hof.push({ a: c.a, b: c.b, name: nm, n: c.n, at: Date.now() });
    LS.set(HOF_KEY, hof);
    try { if (typeof unlockAchievement === 'function') unlockAchievement('rivalry_goat'); } catch (e) {}
    U().histLog(`👑 GREATEST RIVALRY OF ALL TIME: ${A.name.toUpperCase()} vs ${B.name.toUpperCase()} ("${nm}") enters the Hall of Fame!`, 'feud');
    sfx('hof_fanfare.mp3', 0.8);
    const plaque = `<div class="ewf20-plaque">
        <img class="face" src="${esc(A.image)}" style="left:15.6%; top:16%; width:30.4%; height:61.5%;">
        <img class="face" src="${esc(B.image)}" style="left:54%; top:16%; width:30.4%; height:61.5%;">
        <img class="frame" src="hof_rivalry_plaque.png" alt="">
        <div class="nm">${esc(nm)}</div></div>`;
    const el = P._scene({ bg: 'hof_bg.png', title: '👑 GREATEST RIVALRY OF ALL TIME', titleBg: 'linear-gradient(180deg,#d4af37,#5d4300)', comm: false,
      text: `<b>${c.n} wars.</b> <b>${esc(A.name)}</b> and <b>${esc(B.name)}</b> enter the <b>Hall of Fame</b> together!<br>The whole arena is waiting... do they <b>shake hands</b>?`,
      buttons: [
        { label: '🤝 SHAKE HANDS & TEAM UP', cls: 'green', fn: () => {
          try {
            const PP = window.EWFP; const st = PP.load(); PP.setRel(c.a, c.b, 'respect', 'the greatest rivalry of all time', null, st); PP.save(st);
            const inTeam = id => (typeof getAlliances === 'function' ? getAlliances() : []).some(x => x.p1 === id || x.p2 === id);
            if (!inTeam(c.a) && !inTeam(c.b) && typeof saveAlliance === 'function') saveAlliance(c.a, c.b, '', '#d4af37');
          } catch (e) {}
          U().histLog(`🤝 RESPECT: after ${c.n} wars, ${A.name.toUpperCase()} and ${B.name.toUpperCase()} shook hands${''}!`, 'feud');
          try { P._closeScene(); } catch (e) {} if (typeof renderGrid === 'function') renderGrid();
        } },
        { label: '😤 KEEP THE WAR GOING', cls: 'red', fn: () => {
          U().histLog(`😤 NO HANDSHAKE! ${A.name.toUpperCase()} vs ${B.name.toUpperCase()}: the war goes on...`, 'feud');
          try { P._closeScene(); } catch (e) {}
          setTimeout(() => { try { if (typeof addOrUpdateRivalry === 'function') addOrUpdateRivalry(c.a, c.b, 'The war goes on', 1); } catch (e) {} if (typeof renderGrid === 'function') renderGrid(); }, 400);
        } }
      ] });
    const stage = el.querySelector('.ewfp-stage');
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:absolute; inset:0; display:flex; align-items:center; justify-content:center; z-index:4;';
    wrap.innerHTML = plaque;
    stage.appendChild(wrap);
  }

  // trophy cabinet shelf + Hall of Fame rivalry wing
  function wrapCabinet() {
    const orig = window.renderTrophyCabinetUI || (typeof renderTrophyCabinetUI === 'function' ? renderTrophyCabinetUI : null);
    if (typeof orig !== 'function' || orig.__b20) return;
    const w = function () {
      const r = orig.apply(this, arguments);
      try {
        const box = $('historyTrophiesContainer');
        if (!box) return r;
        let sh = $('ewf20Shelves');
        if (!sh) { sh = document.createElement('div'); sh.id = 'ewf20Shelves'; box.appendChild(sh); }
        const tro = LS.get(TROPHY_KEY, []) || [], hof = LS.get(HOF_KEY, []) || [];
        const face = (id, cls) => { const x = U().byId(id); return x ? `<img class="f ${cls}" src="${esc(x.image)}" alt="">` : ''; };
        sh.innerHTML = `<div class="ewf20-shelf"><h4>🏆 LEGENDARY RIVALRY SHELF</h4><div class="row">${tro.length ? tro.map(t => `<div class="ewf20-tro"><div class="imgs"><img class="t" src="trophy_rivalry.png" alt="">${face(t.a, 'a')}${face(t.b, 'b')}</div><b>${esc(t.name)}</b>${t.n} wars</div>`).join('') : '<span style="color:#888; font-size:.8rem;">Win 4 wars between the same two superstars to earn one.</span>'}</div></div>
          <div class="ewf20-shelf"><h4>👑 HALL OF FAME: RIVALRY WING</h4><div class="row">${hof.length ? hof.map(t => { const A = U().byId(t.a), B = U().byId(t.b); return `<div class="ewf20-tro" style="width:220px"><div class="ewf20-plaque" style="width:210px; margin:0 auto;"><img class="face" src="${esc(A ? A.image : '')}" style="left:15.6%; top:16%; width:30.4%; height:61.5%;"><img class="face" src="${esc(B ? B.image : '')}" style="left:54%; top:16%; width:30.4%; height:61.5%;"><img class="frame" src="hof_rivalry_plaque.png" alt=""></div><b>${esc(t.name)}</b>${t.n} wars</div>`; }).join('') : '<span style="color:#888; font-size:.8rem;">6 wars between the same two, settled at WrestleMania, puts them here.</span>'}</div></div>`;
      } catch (e) {}
      return r;
    };
    w.__b20 = true;
    window.renderTrophyCabinetUI = w;
    try { renderTrophyCabinetUI = w; } catch (e) {}
  }

  /* ==========================================================================
     ACHIEVEMENTS + DAD TOOLS
     ========================================================================== */
  function addAchievements() {
    try {
      if (typeof SECRET_ACHIEVEMENTS === 'undefined') return;
      if (!SECRET_ACHIEVEMENTS.some(a => a.id === 'mystery_solved')) SECRET_ACHIEVEMENTS.push({ id: 'mystery_solved', tier: 'tier-gold', icon: '🕵️', title: 'Detective', xp: 400, desc: 'Work out who the mystery attacker was before the big reveal.' });
      if (!SECRET_ACHIEVEMENTS.some(a => a.id === 'rivalry_goat')) SECRET_ACHIEVEMENTS.push({ id: 'rivalry_goat', tier: 'tier-gold', icon: '👑', title: 'Greatest of All Time', xp: 500, desc: 'Settle the 6th war between the same two superstars at WrestleMania.' });
    } catch (e) {}
  }
  function addDadButtons() {
    const row = $('ewfDadToolsRow');
    if (!row || row.querySelector('#ewfDadSeth')) return;
    const mk = (id, label, title, text, fn) => {
      const b = document.createElement('button'); b.type = 'button'; b.id = id; b.textContent = label;
      b.onclick = () => {
        const go = () => { if (typeof window.closeGMOffice === 'function') window.closeGMOffice(); setTimeout(fn, 350); };
        if (window.EWFP && EWFP.pinPad) EWFP.pinPad({ title, text, cancelLabel: '✋ CANCEL' }, go); else go();
      };
      row.appendChild(b);
    };
    mk('ewfDadSeth', '🕵️ TEST ATTACK', '🕵️ TEST ATTACK', 'Play the next mystery attack right now (it counts towards the story).', () => runAttack(true));
    mk('ewfDadRivalry', '🔥 TEST RIVALRY', '🔥 TEST RIVALRY', 'Preview the next rivalry ceremony (Classic, then Legendary, then Greatest) with two superstars. Nothing is saved.', () => {
      const ws = U().roster(); if (ws.length < 2) return;
      const types = ['classic', 'legendary', 'greatest'];
      const i = (parseInt(sessionStorage.getItem('ewf20TestRiv') || '0', 10)) % 3;
      sessionStorage.setItem('ewf20TestRiv', String(i + 1));
      const keep = ['ewf_rivalry_names', TROPHY_KEY, HOF_KEY, 'main_event_history'].map(k => [k, localStorage.getItem(k)]);
      playCeremony({ a: ws[0].id, b: ws[1].id, type: types[i], n: [2, 4, 6][i], chapter: 1 });
      // test only: put everything back once it's on screen
      setTimeout(() => keep.forEach(([k, v]) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }), 400);
    });
  }
  function wrapOffice() {
    const orig = window.openGMOffice;
    if (typeof orig !== 'function' || orig.__b20) return;
    const w = function (...a) { const r = orig.apply(this, a); try { addDadButtons(); } catch (e) {} return r; };
    w.__b20 = true;
    window.openGMOffice = w;
    try { openGMOffice = w; } catch (e) {}
  }

  function init() {
    if (!window.ewf20Util) return setTimeout(init, 100);
    addAchievements();
    wrapDebut();
    wrapUnmaskShowcase();
    wrapProfileExtra();
    wrapRivalryStore();
    wrapBookings();
    wrapFeudScreen();
    wrapSettleButton();
    wrapMatchCard();
    wrapCabinet();
    wrapOffice();
    setInterval(() => { try { sethTick(); } catch (e) {} try { ceremonyTick(); } catch (e) {} }, 1000);
  }
  window.EWF20b = { runAttack, askGuess, reveal, playCeremony, pendingType, rivalryName, arc };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(init, 200));
  else setTimeout(init, 200);
})();

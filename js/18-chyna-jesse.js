/* ==========================================================================
   BATCH 29 (Nicko, 16 Dec): CHYNA (manager, Level 18) and JESSE "THE BODY" VENTURA (referee)
   --------------------------------------------------------------------------
   CHYNA
   - Unlocks at Level 18: her entrance plays as a debut, then the unlock card, then Ellis picks the superstar she
     manages (good guy or bad guy).
   - She walks out with them: 10 seconds of her music first, then their entrance with "with CHYNA" on screen.
   - In about 1 in 3 of their matches she gets involved on her own at a random moment (a banner, the crowd).
     About 1 in 4 of those, Jesse spots her and throws her out of ringside.
   - She stays for 4 matches. From the 5th of their matches together, after each one there's a chance she wants a
     new challenge (5: 20%, 6: 35%, 7: 50%, 8: 65%, then 80%). Her music plays, the backstage corridor scene, and
     Ellis picks someone new (not the same one).
   JESSE
   - In the walk downs (after Bret and Corbin) and the PRODUCTION TEAM in the GM Office (js/11, js/2, index.html).
   - His picture pops up next to the pad results on the match screen (the text stays the same).
   Also: the GM Office XP bar is bigger.
   ========================================================================== */
(function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS = {
    get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const log = (t, type) => { try { if (typeof saveHistoryLog === 'function') saveHistoryLog(t, type || 'match'); } catch (e) {} };
  const sfx = (src, vol) => { try { const a = new Audio(src); a.volume = vol == null ? 0.8 : vol; a.play().catch(() => {}); return a; } catch (e) { return null; } };
  const host = () => document.fullscreenElement || document.webkitFullscreenElement || document.body;
  const lvl = () => { try { return typeof getGMLevel === 'function' ? getGMLevel() : 1; } catch (e) { return 1; } };
  const byId = id => { try { return typeof getWrestlerById === 'function' ? getWrestlerById(id) : null; } catch (e) { return null; } };
  const roster = () => { try { return (typeof getUnlockedWrestlers === 'function' ? getUnlockedWrestlers() : []) || []; } catch (e) { return []; } };
  const pose = w => (typeof getWrestlerPosePath === 'function' ? getWrestlerPosePath(w) : (w.poseImage || w.image));

  const CHYNA = {
    id: 'mgr-chyna', name: 'Chyna', isManager: true,
    image: 'chyna.png', poseImage: 'chyna_pose.png',
    youtubeUrl: 'https://www.youtube.com/watch?v=A4obJTWIFhs',
    debutBanner: '💪 THE NINTH WONDER OF THE WORLD... CHYNA HAS ARRIVED IN THE EWF! 💪',
    bannerBg: 'linear-gradient(180deg, #6a1b9a 0%, #12001f 100%)',
    bannerShadow: '0 0 50px #ab47bc, 0 0 25px #ffd700'
  };
  window.EWF_CHYNA = CHYNA;
  const UNLOCK_LEVEL = 18;
  const KEY = 'ewf_chyna';   // { with: superstarId, n: their matches together, hist: [] }
  const state = () => LS.get(KEY, null) || {};
  const save = s => LS.set(KEY, s);
  const unlocked = () => lvl() >= UNLOCK_LEVEL;
  const client = () => { const s = state(); return unlocked() && s.with ? byId(s.with) : null; };
  window.ewfChynaWith = () => { const c = client(); return c ? c.id : null; };

  /* ---------- styles ---------- */
  function styles() {
    if ($('ewf29ChynaCss')) return;
    const st = document.createElement('style'); st.id = 'ewf29ChynaCss';
    st.textContent = `
      #ewfChynaPick { position: fixed; inset: 0; z-index: 2147483640; display: flex; align-items: stretch; justify-content: center;
        background: linear-gradient(rgba(6,2,12,.62), rgba(6,2,12,.92)), url('backstage_corridor_bg.png') center/cover no-repeat, #000;
        font-family: 'Russo One', sans-serif; color: #fff; animation: ewf29In .35s ease-out both; }
      @keyframes ewf29In { from { opacity: 0; } to { opacity: 1; } }
      #ewfChynaPick .side { flex: 0 0 34%; display: flex; align-items: flex-end; justify-content: center; padding-top: 4vh; }
      #ewfChynaPick .side img { max-height: 92vh; max-width: 100%; object-fit: contain; filter: drop-shadow(0 0 30px rgba(171,71,188,.65)); animation: ewf29Rise .6s .1s ease-out both; }
      @keyframes ewf29Rise { from { transform: translateY(40px); opacity: 0; } to { transform: none; opacity: 1; } }
      #ewfChynaPick .main { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1.6vh; padding: 3vh 3vw 3vh 0; min-width: 0; }
      #ewfChynaPick .kick { font-size: clamp(.8rem, 2vh, 1.1rem); letter-spacing: .4em; color: #e1bee7; }
      #ewfChynaPick h1 { margin: 0; font-size: clamp(1.4rem, 5vh, 3rem); color: #ffd700; text-align: center; text-shadow: 0 0 24px rgba(255,200,0,.6), 0 3px 8px #000; line-height: 1.05; }
      #ewfChynaPick .say { max-width: 760px; text-align: center; font-family: 'Inter', sans-serif; font-weight: 700; font-size: clamp(.85rem, 2.2vh, 1.15rem); line-height: 1.4; text-shadow: 0 2px 6px #000; }
      #ewfChynaPick .grid { display: flex; flex-wrap: wrap; gap: 1.2vh; justify-content: center; max-width: 900px; max-height: 46vh; overflow-y: auto; padding: 4px; }
      #ewfChynaPick .ccard { width: clamp(92px, 13vh, 130px); background: rgba(10,6,16,.85); border: 2px solid rgba(255,255,255,.25); padding: 6px; cursor: pointer; text-align: center; transition: transform .12s, border-color .12s; }
      #ewfChynaPick .ccard:hover, #ewfChynaPick .ccard:active { transform: scale(1.05); border-color: #ffd700; }
      #ewfChynaPick .ccard img { width: 100%; aspect-ratio: 1; object-fit: cover; display: block; }
      #ewfChynaPick .ccard div { font-size: clamp(.6rem, 1.5vh, .8rem); margin-top: 4px; }
      #ewfChynaPick .ccard.bad { border-color: rgba(255,23,68,.55); }
      #ewfChynaPick .ccard.off { opacity: .35; pointer-events: none; }
      .ewf29-chynabar { position: fixed; left: 50%; top: 9%; transform: translateX(-50%); z-index: 2147483600; display: flex; align-items: center; gap: 12px;
        background: linear-gradient(180deg, #6a1b9a, #1a0026); border: 2px solid #ffd700; padding: 8px 18px 8px 8px; font-family: 'Russo One', sans-serif; color: #fff;
        font-size: clamp(.9rem, 2.6vh, 1.4rem); box-shadow: 0 0 30px rgba(171,71,188,.7); max-width: 92vw; text-align: left; animation: ewf29In .25s ease-out both; }
      .ewf29-chynabar img { width: 2.6em; height: 2.6em; object-fit: cover; border: 2px solid #fff; flex: none; }
      .ewf15-padbanner .ewf29-ref { height: 1.9em; width: 1.9em; object-fit: cover; border-radius: 50%; border: 2px solid #fff; vertical-align: middle; margin-right: 10px; background: #111; }
      /* GM Office: a proper XP bar */
      #gmOfficeModal .gm-header-xp-row { max-width: none !important; width: 100%; gap: 10px; }
      #gmOfficeModal .gm-header-xp-bar-bg { height: 16px !important; border-radius: 8px !important; min-width: 160px; }
      #gmOfficeModal .gm-header-xp-text { font-size: .85rem !important; color: #fff !important; }
      #gmOfficeModal .commentators-icons-row { flex-wrap: wrap; justify-content: center; }
    `;
    document.head.appendChild(st);
  }

  /* ---------- a quick purple banner (Chyna moments) ---------- */
  function chynaBar(text, ms, img) {
    styles();
    document.querySelectorAll('.ewf29-chynabar').forEach(b => b.remove());
    const b = document.createElement('div');
    b.className = 'ewf29-chynabar';
    b.innerHTML = `<img src="${esc(img || CHYNA.image)}" alt="" onerror="this.src='logo_notext.png'"><span>${text}</span>`;
    host().appendChild(b);
    setTimeout(() => b.remove(), ms || 4500);
  }

  /* ---------- the picker: Ellis chooses who she manages ---------- */
  let picking = false;
  function openPicker(why, done) {
    if (picking) return;
    const s = state();
    const all = roster().filter(w => w && !w.isManager);
    if (!all.length) { done && done(); return; }
    picking = true;
    styles();
    const old = s.with ? byId(s.with) : null;
    const isBad = id => { try { return window.EWFP && EWFP.load && (EWFP.load().align || {})[id] === 'bad'; } catch (e) { return false; } };
    const hurt = id => { try { return typeof getInjuryRecord === 'function' && !!getInjuryRecord(id); } catch (e) { return false; } };
    const ov = document.createElement('div');
    ov.id = 'ewfChynaPick';
    const title = why === 'switch' ? 'CHYNA WANTS A NEW CHALLENGE!' : 'WHO WILL CHYNA MANAGE?';
    const say = why === 'switch'
      ? `<b>Chyna</b> has walked out on <b>${esc(old ? old.name : 'her superstar')}</b>! The Ninth Wonder of the World is looking for someone new to lead to the top. <b>GM, who does she go with?</b>`
      : `<b>Chyna</b> is in the EWF and she's looking for a superstar to manage. She'll walk to the ring with them and get involved when she can... if the referee doesn't catch her! <b>GM, pick her superstar.</b>`;
    ov.innerHTML = `
      <div class="side"><img src="${esc(CHYNA.poseImage)}" alt="Chyna" onerror="this.onerror=null; this.src='${esc(CHYNA.image)}'"></div>
      <div class="main">
        <div class="kick">💪 THE NINTH WONDER OF THE WORLD</div>
        <h1>${title}</h1>
        <div class="say">${say}</div>
        <div class="grid">${all.map(w => `<div class="ccard ${isBad(w.id) ? 'bad' : ''} ${(old && w.id === old.id) ? 'off' : ''}" data-id="${esc(w.id)}">
          <img src="${esc(w.image)}" alt="" onerror="this.src='logo_notext.png'"><div>${esc(w.name)}${hurt(w.id) ? ' 🩹' : ''}</div></div>`).join('')}</div>
      </div>`;
    host().appendChild(ov);
    // her music under the scene (the video window, out of the way), only when no match is on
    let music = false;
    try {
      const live = typeof isMatchInProgressLooping !== 'undefined' && isMatchInProgressLooping;
      if (!live && !window.activeShowSession && typeof loadAndPlayYouTube === 'function') {
        currentPlayingWrestler = CHYNA; window.isCommentatorVideoActive = true;
        loadAndPlayYouTube(CHYNA.youtubeUrl, false, true, false, false);
        music = true;
      }
    } catch (e) {}
    sfx('crowd.mp3', 0.45);
    // the music video can go full screen: keep the picker on top of it
    const place = () => { try { const h = host(); if (ov.isConnected && ov.parentElement !== h) h.appendChild(ov); } catch (e) {} };
    [100, 400, 1000, 2500].forEach(t => setTimeout(place, t));
    document.addEventListener('fullscreenchange', place); document.addEventListener('webkitfullscreenchange', place);
    ov.querySelectorAll('.ccard').forEach(c => c.onclick = () => {
      document.removeEventListener('fullscreenchange', place); document.removeEventListener('webkitfullscreenchange', place);
      const w = byId(c.getAttribute('data-id')); if (!w) return;
      const ns = state();
      ns.hist = (ns.hist || []).concat(ns.with ? [ns.with] : []).slice(-10);
      ns.with = w.id; ns.n = 0; ns.ask = false;
      save(ns);
      ov.remove(); picking = false;
      if (music) { try { window.isCommentatorVideoActive = false; if (typeof stopCurrentVideo === 'function') stopCurrentVideo(); if (typeof closeVideoModal === 'function') closeVideoModal(); } catch (e) {} }
      try { if (typeof playPyroBlast === 'function') playPyroBlast(); } catch (e) {}
      sfx('crowd.mp3', 0.6);
      log(why === 'switch'
        ? `💪 CHYNA SWITCHED: Chyna left ${old ? old.name.toUpperCase() : 'her superstar'} and is now in ${w.name.toUpperCase()}'S corner!`
        : `💪 CHYNA: The Ninth Wonder of the World is now in ${w.name.toUpperCase()}'S corner!`);
      try { window.ewfToast && window.ewfToast(`💪 Chyna is now in ${w.name}'s corner!`, 4500); } catch (e) {}
      try { if (typeof renderGrid === 'function') renderGrid(); } catch (e) {}
      done && done();
    });
  }
  window.ewfChynaPick = () => openPicker('debut');

  /* ---------- Level 18: debut -> unlock card -> pick ---------- */
  function wrapUnlock() {
    const origReveal = window.revealStage2Showcase;
    if (typeof origReveal === 'function' && !origReveal.__b29c) {
      const w = function (...a) {
        const tier = window.activeShowcaseTier;
        if (tier && tier.unlockType === 'manager' && typeof window.executeSuperstarBlackoutDebut === 'function') {
          const lu = $('levelUpOverlay'); if (lu) lu.style.display = 'none';
          window.executeSuperstarBlackoutDebut(tier, CHYNA);
          return;
        }
        return origReveal.apply(this, a);
      };
      w.__b29c = true; window.revealStage2Showcase = w; try { revealStage2Showcase = w; } catch (e) {}
    }
    // she's a manager, not a roster superstar: no "welcome to the roster" screen
    const origWelcome = window.openWelcomeInductionModal;
    if (typeof origWelcome === 'function' && !origWelcome.__b29c) {
      const w = function (wr, ...rest) { if (wr && wr.isManager) return; return origWelcome.call(this, wr, ...rest); };
      w.__b29c = true; window.openWelcomeInductionModal = w; try { openWelcomeInductionModal = w; } catch (e) {}
    }
    const origClose = window.closeUnlockShowcase;
    if (typeof origClose === 'function' && !origClose.__b29c) {
      const w = function (...a) {
        const tier = window.activeShowcaseTier;
        const r = origClose.apply(this, a);
        if (tier && tier.unlockType === 'manager') setTimeout(() => openPicker('debut'), 500);
        return r;
      };
      w.__b29c = true; window.closeUnlockShowcase = w; try { closeUnlockShowcase = w; } catch (e) {}
    }
  }
  // reached Level 18 some other way (or closed the app before picking): ask once the screen is free
  function pickTick() {
    if (!unlocked() || state().with || picking) return;
    if (window.activeShowSession) return;
    try { if (typeof isMatchInProgressLooping !== 'undefined' && isMatchInProgressLooping) return; } catch (e) {}
    if (window.ewfScreenBusy && window.ewfScreenBusy()) return;
    if (window.ewfVideoPlaying && window.ewfVideoPlaying()) return;
    const vis = id => { const e = $(id); return !!(e && getComputedStyle(e).display !== 'none'); };
    if (['levelUpOverlay', 'unlockShowcaseOverlay', 'welcomeInductionModal', 'videoModal', 'bookShowCardModal', 'universalSummaryOverlay'].some(vis)) return;
    if (document.querySelector('.ewf-tut-bubble, .ewfp-scene, #ewf24Champ')) return;
    if ((window.queuedLevelUps || []).length) return;
    openPicker('debut');
  }
  // switching: queued after a match, shown once the screen is free and no show is running
  function switchTick() {
    const s = state();
    if (!s.ask || picking || !unlocked()) return;
    if (window.activeShowSession) return;
    try { if (typeof isMatchInProgressLooping !== 'undefined' && isMatchInProgressLooping) return; } catch (e) {}
    if (window.ewfScreenBusy && window.ewfScreenBusy()) return;
    if (window.ewfVideoPlaying && window.ewfVideoPlaying()) return;
    const vis = id => { const e = $(id); return !!(e && getComputedStyle(e).display !== 'none'); };
    if (['levelUpOverlay', 'unlockShowcaseOverlay', 'welcomeInductionModal', 'videoModal', 'bookShowCardModal', 'universalSummaryOverlay', 'bookShowFinaleOverlay', 'eventHighlightsModal'].some(vis)) return;
    if (document.querySelector('.ewf-tut-bubble, .ewfp-scene, #ewf24Champ')) return;
    openPicker('switch');
  }
  const SWITCH = { 5: 0.20, 6: 0.35, 7: 0.50, 8: 0.65 };

  /* ---------- after each match: count it, maybe switch ---------- */
  function wrapResult() {
    const orig = window.declareMatchWinner;
    if (typeof orig !== 'function' || orig.__b29c) return;
    const w = function (res) {
      let ids = [];
      try { ids = ((typeof activeBookedMatch !== 'undefined' && activeBookedMatch && activeBookedMatch.participants) || []).filter(Boolean).map(p => p.id); } catch (e) {}
      const r = orig.apply(this, arguments);
      try {
        const s = state();
        if (unlocked() && s.with && ids.includes(s.with) && !s.ask) {
          s.n = (s.n || 0) + 1;
          const chance = s.n >= 9 ? 0.8 : (SWITCH[s.n] || 0);
          if (chance && Math.random() < chance) { s.ask = true; log(`💪 CHYNA IS RESTLESS: Chyna wants a new challenge...`); }
          save(s);
        }
      } catch (e) {}
      return r;
    };
    w.__b29c = true; window.declareMatchWinner = w;
  }

  /* ---------- entrance: 10 seconds of her music, then her superstar "with CHYNA" ---------- */
  let chynaDone = null;   // the match she's already walked out in
  function wrapEntrance() {
    const orig = window.playNextQuickMatchEntrant;
    if (typeof orig !== 'function' || orig.__b29c) return;
    const w = function () {
      const self = this, args = arguments;
      try {
        const c = client();
        const m = typeof activeBookedMatch !== 'undefined' ? activeBookedMatch : null;
        const q = typeof quickMatchQueue !== 'undefined' ? quickMatchQueue : [];
        const next = q && q[0];
        // the first of her superstar's side to walk out (in a tag match she leads the team out)
        const ps = ((m && m.participants) || []).filter(Boolean);
        const sideOf = id => { const i = ps.findIndex(p => p.id === id); if (i < 0) return -1; if (m.formatKey === 'tag' && ps.length >= 4) return i < 2 ? 0 : 1; if (m.formatKey === 'handicap' && ps.length >= 3) return i === 0 ? 0 : 1; return i; };
        const leads = c && next && (next.id === c.id || (sideOf(next.id) === sideOf(c.id) && sideOf(c.id) >= 0 && q.some(x => x && x.id === c.id)));
        if (c && m && next && !next.isSpecialReferee && !['rumble', 'mitb', 'kotr', 'survivor'].includes(m.formatKey) && chynaDone !== m &&
            leads && !$('ewf22Rules')) {
          chynaDone = m;
          if (typeof stopCurrentVideo === 'function') try { stopCurrentVideo(); } catch (e) {}
          currentPlayingWrestler = CHYNA;
          if (typeof loadAndPlayYouTube === 'function') loadAndPlayYouTube(CHYNA.youtubeUrl, false, true, false, false);
          chynaBar(`💪 CHYNA LEADS ${esc(c.name.toUpperCase())} TO THE RING!`, 9500);
          const btn = $('nextEntrantBtn');
          let went = false;
          const go = () => { if (went) return; went = true; clearTimeout(t); orig.apply(self, args); setTimeout(() => chynaBar(`${esc(c.name.toUpperCase())} <span style="color:#e1bee7;">with</span> CHYNA`, 5000, c.image), 900); };
          const t = setTimeout(go, 10000);
          if (btn) { btn.innerText = `${c.name} ➔`; btn.style.display = 'block'; btn.onclick = go; }
          return;
        }
      } catch (e) { console.warn('chyna entrance', e); }
      return orig.apply(self, args);
    };
    w.__b29c = true; window.playNextQuickMatchEntrant = w;
  }

  /* ---------- she gets involved (about 1 match in 3), Jesse sometimes throws her out ---------- */
  let plan = null;   // { m, at, fired }
  const MOVES = [
    o => `CHYNA PULLED ${o} OFF THE APRON!`,
    o => `CHYNA TRIPPED ${o} FROM RINGSIDE!`,
    o => `CHYNA SHOVED ${o} INTO THE RING POST!`,
    o => `CHYNA DRAGGED ${o} OFF THE TOP ROPE!`,
    o => `CHYNA DISTRACTED THE REFEREE... ${o} IS IN TROUBLE!`
  ];
  function liveTick() {
    try {
      const live = typeof isMatchInProgressLooping !== 'undefined' && isMatchInProgressLooping;
      const m = typeof activeBookedMatch !== 'undefined' ? activeBookedMatch : null;
      if (!live || !m) return;
      const c = client();
      if (!plan || plan.m !== m) {
        const ids = (m.participants || []).filter(Boolean).map(p => p.id);
        plan = { m, at: null, fired: false };
        if (c && ids.includes(c.id) && !['rumble', 'mitb', 'kotr', 'survivor'].includes(m.formatKey) && Math.random() < 1 / 3) plan.at = 45 + Math.floor(Math.random() * 120);
      }
      if (plan.at == null || plan.fired) return;
      let sec = 0; try { sec = liveMatchElapsedSeconds || 0; } catch (e) {}
      if (sec < plan.at) return;
      if (typeof isRunInActive !== 'undefined' && isRunInActive) return;
      if (window.ewfScreenBusy && window.ewfScreenBusy()) return;
      plan.fired = true;
      const ps = (m.participants || []).filter(Boolean);
      const mates = (() => { const fk = m.formatKey, i = ps.findIndex(p => p.id === c.id); if (fk === 'tag' && ps.length >= 4) return i < 2 ? [0, 1] : [2, 3]; if (fk === 'handicap' && ps.length >= 3) return i === 0 ? [0] : [1, 2]; return [i]; })();
      const opps = ps.filter((p, i) => !mates.includes(i));
      const opp = opps[Math.floor(Math.random() * opps.length)];
      if (!opp) return;
      chynaBar(MOVES[Math.floor(Math.random() * MOVES.length)](esc(opp.name.toUpperCase())), 4500);
      sfx('crowd.mp3', 0.55);
      try { if (typeof playOhMyGodSting === 'function') playOhMyGodSting(); } catch (e) {}
      log(`💪 CHYNA GOT INVOLVED: Chyna attacked ${opp.name.toUpperCase()} to help ${c.name.toUpperCase()}!`, 'interference');
      if (Math.random() < 0.25) {
        setTimeout(() => {
          chynaBar(`🦓 JESSE "THE BODY" VENTURA SAW IT! CHYNA IS THROWN OUT OF RINGSIDE!`, 5000, 'jesse.png');
          sfx('crowd_boo.mp3', 0.6);
          log(`🦓 EJECTED: Referee Jesse Ventura threw Chyna out of ringside!`, 'interference');
        }, 4800);
      }
    } catch (e) {}
  }

  /* ---------- roster card badge ---------- */
  function badgeTick() {
    try {
      const c = client();
      document.querySelectorAll('.ewf29-chynabadge').forEach(b => { if (!c || b.dataset.id !== c.id) b.remove(); });
      if (!c) return;
      const grid = document.getElementById('wrestler-grid') || document.getElementById('wrestlerGrid') || document.getElementById('rosterGrid') || document.querySelector('.grid');
      if (!grid) return;
      const card = [...grid.children].find(el => { const img = el.querySelector && el.querySelector('img'); return img && (img.getAttribute('alt') === c.name || (img.getAttribute('src') || '') === c.image); });
      if (!card || card.querySelector('.ewf29-chynabadge')) return;
      if (getComputedStyle(card).position === 'static') card.style.position = 'relative';
      const b = document.createElement('img');
      b.className = 'ewf29-chynabadge'; b.dataset.id = c.id; b.src = CHYNA.image; b.alt = 'Chyna'; b.title = 'Chyna is in their corner';
      b.onerror = () => { b.replaceWith(Object.assign(document.createElement('div'), { className: 'ewf29-chynabadge', textContent: '💪', title: 'Chyna is in their corner' })); };
      b.style.cssText = 'position:absolute; left:6px; top:6px; width:30%; max-width:46px; aspect-ratio:1; object-fit:cover; border:2px solid #ab47bc; border-radius:50%; z-index:5; box-shadow:0 0 10px rgba(171,71,188,.9); background:#1a0026;';
      card.appendChild(b);
    } catch (e) {}
  }

  /* ---------- Jesse next to the pad results ---------- */
  function jesseOnBanners() {
    const mo = new MutationObserver(list => {
      list.forEach(r => r.addedNodes.forEach(n => {
        if (n.nodeType === 1 && n.classList && n.classList.contains('ewf15-padbanner') && !n.querySelector('.ewf29-ref')) {
          const live = (typeof isMatchInProgressLooping !== 'undefined' && isMatchInProgressLooping);
          if (!live) return;
          styles();
          const img = document.createElement('img');
          img.className = 'ewf29-ref'; img.src = 'jesse.png'; img.alt = 'Referee'; img.onerror = () => img.remove();
          n.insertBefore(img, n.firstChild);
        }
      }));
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  function init() {
    styles();
    wrapUnlock();
    wrapResult();
    wrapEntrance();
    jesseOnBanners();
    setInterval(() => { try { pickTick(); } catch (e) {} }, 2500);
    setInterval(() => { try { switchTick(); } catch (e) {} }, 2500);
    setInterval(liveTick, 1000);
    setInterval(badgeTick, 1500);
  }
  // after js/17's wrappers (they start 400ms after load), so Chyna's walk-out comes first
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(init, 1200));
  else setTimeout(init, 1200);
  window.EWF29 = { CHYNA, state, openPicker, client };
})();

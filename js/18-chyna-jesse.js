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
      .ewf15-padbanner.ewf31-hasref { display: flex; align-items: center; justify-content: center; gap: .4em; }
      .ewf15-padbanner.ewf31-hasref .ewf29-ref { flex: none; margin-right: 0; height: 1.9em; width: 1.9em; }
      .ewf15-padbanner .ewf31-reftxt { flex: 0 1 auto; min-width: 0; }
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
          chynaBar(jesseIn() ? `✋ JESSE "THE BODY" VENTURA SAW IT! CHYNA IS THROWN OUT OF RINGSIDE!` : `✋ THE REFEREE SAW IT! CHYNA IS THROWN OUT OF RINGSIDE!`, 5000, jesseIn() ? 'jesse.png' : CHYNA.image);
          sfx('crowd_boo.mp3', 0.6);
          log(`✋ EJECTED: Referee Jesse Ventura threw Chyna out of ringside!`, 'interference');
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

  /* ---------- BATCH 30 (Nicko): Jesse is a Build-A-Figure ----------
     His parts come with Triple H, The Rock, Stone Cold and Mankind. Until all four are unlocked he isn't in the
     walk downs, the Production Team or the match screen. Once the set is complete (and the first walk downs are done),
     Bret tells Ellis to build him, then he walks down to the ring on his own. */
  const JESSE_PARTS = ['default-tripleh', 'default-therock', 'default-stonecold', 'default-mankind'];
  const JESSE_KEY = 'ewf_jesse_arrived';
  const allParts = () => { const ids = roster().map(w => w.id); return JESSE_PARTS.every(id => ids.includes(id)); };
  const jesseIn = () => { try { return localStorage.getItem(JESSE_KEY) === '1'; } catch (e) { return false; } };
  window.ewfJesseHere = () => jesseIn() || allParts();          // can he be in a walk down now?
  window.ewfJesseArrived = () => { try { localStorage.setItem(JESSE_KEY, '1'); } catch (e) {} };
  window.ewfJesseIn = jesseIn;
  let jesseBusy = false;
  function jesseTick() {
    // the Production Team chip only once he's here
    document.querySelectorAll('#gmOfficeModal .commentator-chip[onclick*="jesse"]').forEach(c => { c.style.display = jesseIn() ? '' : 'none'; });
    if (jesseIn() || jesseBusy || !allParts()) return;
    if (!localStorage.getItem('ewf_walkdown_xp')) return;          // the first walk downs haven't happened yet (he'll join those)
    if (window.activeShowSession) return;
    try { if (typeof isMatchInProgressLooping !== 'undefined' && isMatchInProgressLooping) return; } catch (e) {}
    if (window.ewfScreenBusy && window.ewfScreenBusy()) return;
    if (window.ewfVideoPlaying && window.ewfVideoPlaying()) return;
    const vis = id => { const e = $(id); return !!(e && getComputedStyle(e).display !== 'none'); };
    if (['levelUpOverlay', 'unlockShowcaseOverlay', 'welcomeInductionModal', 'videoModal', 'bookShowCardModal', 'universalSummaryOverlay', 'wrestlerModal', 'gmOfficeModal'].some(vis)) return;
    if (document.querySelector('.ewf-tut-bubble, .ewfp-scene, #ewf24Champ, #ewfWalkDown, #ewfChynaPick')) return;
    if ((window.queuedLevelUps || []).length) return;
    jesseBusy = true;
    styles();
    const ov = document.createElement('div');
    ov.id = 'ewfJesseBuild'; ov.className = 'ewf15-overlay';
    ov.style.cssText = "position:fixed; inset:0; z-index:2147483600; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2.4vh; padding:20px; box-sizing:border-box; background:linear-gradient(rgba(5,5,10,.6), rgba(5,5,10,.92)), url('commentary_desk_bg.png') center/cover no-repeat, #000; font-family:'Russo One',sans-serif; color:#fff; text-align:center;";
    ov.innerHTML = `
      <div style="font-size:clamp(.8rem,2vh,1.1rem); letter-spacing:.4em; color:#ffd700;">🧩 BUILD-A-FIGURE COMPLETE</div>
      <h1 style="margin:0; font-size:clamp(1.5rem,5.5vh,3.2rem); color:#ffd700; text-shadow:0 0 24px rgba(255,200,0,.6), 0 3px 8px #000;">THE EWF HAS A REFEREE!</h1>
      <div style="display:flex; gap:1.4vh; flex-wrap:wrap; justify-content:center;">${JESSE_PARTS.map(id => { const w = byId(id); return w ? `<img src="${esc(w.image)}" alt="" style="width:clamp(60px,10vh,90px); aspect-ratio:1; object-fit:cover; border:2px solid #00ff66;" onerror="this.src='logo_notext.png'">` : ''; }).join('')}</div>
      <div class="ewf-tut-bubble" style="position:relative; inset:auto; transform:none; width:min(620px,100%);">
        <img src="brethart.png" alt="Bret" style="width:64px; height:64px; border-radius:50%; object-fit:cover; border:2px solid #ffd700; flex:none;"><div style="flex:1;"><div class="ewf-tut-name">BRET "THE HITMAN" HART</div>
        <div class="ewf-tut-text">GM, you've got <b>Triple H, The Rock, Stone Cold and Mankind</b>... that means you've got <b>every part</b>! Clip them together and build <b>Jesse "The Body" Ventura</b>, the EWF's new referee. Then bring him out to the ring!</div>
        <div class="ewf-tut-btns"><span></span><button class="ewf-tut-next" type="button" id="ewfJesseGo">▶ BRING OUT THE REFEREE</button></div></div>
      </div>`;
    host().appendChild(ov);
    sfx('title_clink.mp3', 0.8);
    ov.querySelector('#ewfJesseGo').onclick = () => {
      ov.remove();
      const finish = () => {
        window.ewfJesseArrived(); jesseBusy = false;
        log('✋ THE EWF HAS A REFEREE: Jesse "The Body" Ventura is in the ring!');
        try { window.ewfToast && window.ewfToast('✋ Jesse "The Body" Ventura is the EWF referee! He\'s in the Production Team in the GM Office.', 5000); } catch (e) {}
        try { if (typeof addXP === 'function') addXP(50, 'Built Jesse the referee'); } catch (e) {}
      };
      if (typeof window.ewfWalkOne === 'function') window.ewfWalkOne('jesse', finish); else finish();
    };
  }

  /* ---------- BATCH 30 (Nicko): a roomier GM Office header with Ellis's top stats ----------
     The XP bar gets the full width, a row of stat tiles (WEEK, matches, shows, superstars, achievements) and the
     Production Team gets its own row underneath. */
  function officeStyles() {
    if ($('ewf30OfficeCss')) return;
    const st = document.createElement('style'); st.id = 'ewf30OfficeCss';
    st.textContent = `
      #gmOfficeModal .gm-header-card { flex-wrap: wrap !important; align-items: center !important; row-gap: 14px !important; padding: 18px 22px !important; }
      #gmOfficeModal .gm-header-info { flex: 1 1 320px !important; min-width: 0 !important; }
      #gmOfficeModal .gm-commentators-booth { flex: 1 1 100% !important; width: 100% !important; margin: 0 !important; box-sizing: border-box; }
      #gmOfficeModal .commentators-icons-row { width: 100% !important; justify-content: space-evenly !important; gap: 10px !important; }
      #gmOfficeModal .commentator-avatar { width: 58px !important; height: 58px !important; }
      #gmOfficeModal .gm-header-xp-row { max-width: 560px !important; }
      #ewf30Stats { flex: 1 1 100%; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; cursor: default; }
      #ewf30Stats .t { background: linear-gradient(180deg, rgba(255,215,0,.10), rgba(0,0,0,.35)); border: 1px solid rgba(255,215,0,.45); border-radius: 6px; padding: 10px 6px 8px; text-align: center; }
      #ewf30Stats .n { font-family: 'Russo One', sans-serif; font-size: clamp(1.2rem, 3.2vw, 1.9rem); color: var(--c, #fff); line-height: 1.05; text-shadow: 0 0 14px var(--g, transparent); }
      #ewf30Stats .l { font-family: 'Russo One', sans-serif; font-size: clamp(.55rem, 1.4vw, .72rem); color: var(--c, #ffd700); letter-spacing: 1px; margin-top: 4px; }
      #ewf30Stats .t { border-color: var(--b, rgba(255,215,0,.45)) !important; background: linear-gradient(180deg, var(--g, rgba(255,215,0,.10)), rgba(0,0,0,.4)) !important; }
      #ewf30Stats .t.wk { --c: #ffd700; --g: rgba(255,215,0,.22); --b: #ffd700; box-shadow: 0 0 14px rgba(255,215,0,.35); }
      #ewf30Stats .t.mt { --c: #ff5252; --g: rgba(255,82,82,.20); --b: rgba(255,82,82,.6); }
      #ewf30Stats .t.sh { --c: #40c4ff; --g: rgba(64,196,255,.20); --b: rgba(64,196,255,.6); }
      #ewf30Stats .t.ss { --c: #69f0ae; --g: rgba(105,240,174,.18); --b: rgba(105,240,174,.6); }
      #ewf30Stats .t.ac { --c: #e040fb; --g: rgba(224,64,251,.20); --b: rgba(224,64,251,.6); }
      #gmOfficeModal .commentator-chip.ewf30-chyna .commentator-avatar { border-color: #e040fb !important; box-shadow: 0 0 10px rgba(224,64,251,.6); }
      #gmOfficeModal .commentator-chip.ewf30-chyna .commentator-name { color: #e1bee7; }
      #ewf30Stats .s { font-family: 'Inter', sans-serif; font-size: .62rem; color: #aaa; margin-top: 2px; }
      @media (max-width: 560px) { #ewf30Stats { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
    `;
    document.head.appendChild(st);
  }
  function officeStats() {
    const card = document.querySelector('#gmOfficeModal .gm-header-card'); if (!card) return;
    officeStyles();
    let box = $('ewf30Stats');
    if (!box) { box = document.createElement('div'); box.id = 'ewf30Stats'; box.onclick = e => e.stopPropagation(); }
    const booth = card.querySelector('.gm-commentators-booth');
    if (booth) card.insertBefore(box, booth); else card.appendChild(box);
    let prof = {}; try { prof = (typeof getGMProfile === 'function' ? getGMProfile() : {}) || {}; } catch (e) {}
    const stats = prof.stats || {};
    const wk = (typeof window.ewfWeekNo === 'function' ? window.ewfWeekNo() : 0) || 0;
    let achTotal = 0; try { achTotal = (typeof SECRET_ACHIEVEMENTS !== 'undefined' ? SECRET_ACHIEVEMENTS.length : 0); } catch (e) {}
    const ach = (prof.unlockedAchievements || []).length;
    const tiles = [
      { n: wk + 1, l: '📅 WEEK', s: wk === 1 ? '1 week done' : `${wk} weeks done`, cls: 'wk' },
      { n: stats.matches || 0, l: '🥊 MATCHES', cls: 'mt' },
      { n: stats.showsCompleted || 0, l: '📺 SHOWS', cls: 'sh' },
      { n: roster().length, l: '⭐ SUPERSTARS', cls: 'ss' },
      { n: achTotal ? `${ach}/${achTotal}` : ach, l: '🏆 ACHIEVEMENTS', cls: 'ac' }
    ];
    chynaChip();
    box.innerHTML = tiles.map(t => `<div class="t ${t.cls || ''}"><div class="n">${esc(t.n)}</div><div class="l">${t.l}</div>${t.s ? `<div class="s">${esc(t.s)}</div>` : ''}</div>`).join('');
  }
  /* BATCH 30 (Nicko): Chyna sits in the Production Team as MANAGER once she's unlocked */
  function chynaChip() {
    const row = document.querySelector('#gmOfficeModal .commentators-icons-row'); if (!row) return;
    let chip = row.querySelector('.ewf30-chyna');
    if (!unlocked()) { if (chip) chip.remove(); return; }
    if (!chip) {
      const tmpl = row.querySelector('.commentator-chip'); if (!tmpl) return;
      chip = tmpl.cloneNode(true);
      chip.classList.add('ewf30-chyna');
      chip.removeAttribute('onclick');
      const img = chip.querySelector('img'); if (img) { img.src = CHYNA.image; img.alt = 'Chyna'; }
      const mic = chip.querySelector('.commentator-mic-icon'); if (mic) mic.textContent = '💪';
      chip.onclick = e => {
        e.stopPropagation();
        const c = client();
        try { if (typeof closeGMOffice === 'function') closeGMOffice(); } catch (er) {}
        window.isCommentatorVideoActive = true;
        if (typeof loadAndPlayYouTube === 'function') {
          loadAndPlayYouTube(CHYNA.youtubeUrl, false, true, false, false);
          if (typeof triggerNameplate === 'function') setTimeout(() => triggerNameplate(c ? `CHYNA // MANAGER OF ${String(c.name).toUpperCase()}` : 'CHYNA // MANAGER'), 800);
        }
        setTimeout(() => { window.isCommentatorVideoActive = false; }, 40000);
      };
      row.appendChild(chip);
    }
    const c = client();
    const nm = chip.querySelector('.commentator-name'); if (nm) nm.textContent = 'CHYNA (MANAGER)';
    chip.title = c ? `Chyna, manager of ${c.name}` : 'Chyna, manager';
  }
  function wrapOfficeStats() {
    const og = window.openGMOffice;
    if (typeof og !== 'function' || og.__b30s) return;
    const w = function (...x) { const r = og.apply(this, x); try { officeStats(); } catch (e) { console.warn('office stats', e); } return r; };
    w.__b30s = true; window.openGMOffice = w; try { openGMOffice = w; } catch (e) {}
  }

  /* ---------- Jesse next to the pad results ---------- */
  function jesseOnBanners() {
    const mo = new MutationObserver(list => {
      list.forEach(r => r.addedNodes.forEach(n => {
        if (n.nodeType === 1 && n.classList && n.classList.contains('ewf15-padbanner') && !n.querySelector('.ewf29-ref')) {
          const live = (typeof isMatchInProgressLooping !== 'undefined' && isMatchInProgressLooping);
          if (!live || !jesseIn()) return;   // BATCH 30: only once he's been built
          styles();
          const img = document.createElement('img');
          img.className = 'ewf29-ref'; img.src = 'jesse.png'; img.alt = 'Referee'; img.onerror = () => img.remove();
          // BATCH 31 (Nicko): text in its own block so Jesse sits centred beside it, even over two lines
          const txt = document.createElement('span'); txt.className = 'ewf31-reftxt';
          while (n.firstChild) txt.appendChild(n.firstChild);
          n.appendChild(img); n.appendChild(txt); n.classList.add('ewf31-hasref');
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
    setInterval(() => { try { jesseTick(); } catch (e) { console.warn('jesse', e); jesseBusy = false; } }, 2500);
    wrapOfficeStats();
    const og = window.openGMOffice;   // hide his Production Team chip straight away until he's built
    if (typeof og === 'function' && !og.__b30j) { const w = function (...x) { const r = og.apply(this, x); try { document.querySelectorAll('#gmOfficeModal .commentator-chip[onclick*="jesse"]').forEach(c => { c.style.display = jesseIn() ? '' : 'none'; }); } catch (e) {} return r; }; w.__b30j = true; window.openGMOffice = w; try { openGMOffice = w; } catch (e) {} }
  }
  // after js/17's wrappers (they start 400ms after load), so Chyna's walk-out comes first
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(init, 1200));
  else setTimeout(init, 1200);
  window.EWF29 = { CHYNA, state, openPicker, client };
})();

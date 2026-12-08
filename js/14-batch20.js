/* ==========================================================================
   BATCH 20 (Dec 2026)
   1. MOMENTUM rebalance (multi-man losses count half, ICE COLD needs 3 straight losses,
      midcard title shots open to anyone not ICE COLD, any win clears ICE COLD)
   2. UNITED STATES CHAMPIONSHIP (comes with John Cena's code, Cena starts as champion)
   3. SETH ROLLINS: THE MYSTERY ATTACKER (Levels 12-14, guessing game, reveal at Level 15)
   4. RIVALRY MILESTONES (3 / 5 / 10 settled feuds, repeating forever, PPV / WrestleMania only)
   ========================================================================== */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const roster = () => { try { return getUnlockedWrestlers() || []; } catch (e) { return []; } };
  const byId = id => { try { return (typeof getWrestlerById === 'function' && getWrestlerById(id)) || roster().find(w => w.id === id) || null; } catch (e) { return null; } };
  const lvl = () => { try { return typeof getGMLevel === 'function' ? getGMLevel() : 1; } catch (e) { return 1; } };
  const injured = id => { try { return typeof getInjuryRecord === 'function' && !!getInjuryRecord(id); } catch (e) { return false; } };
  const histLog = (t, type) => { try { if (typeof saveHistoryLog === 'function') saveHistoryLog(t, type || 'match'); } catch (e) {} };
  const toast = (m, d) => { try { if (window.ewfToast) window.ewfToast(m, d); } catch (e) {} };
  const bret = (k, html, d) => { try { if (typeof window.ewfBretCut === 'function') window.ewfBretCut(k, html, d); } catch (e) {} };
  const live = () => { try { return !!isMatchInProgressLooping; } catch (e) { return false; } };
  const postScreen = () => { try { return !!isMatchPostScreenActive; } catch (e) { return false; } };
  const busy = () => {
    try {
      if (live() || postScreen()) return true;
      if (window.ewfScreenBusy && window.ewfScreenBusy()) return true;
      if (window.ewfUnlockBusy && window.ewfUnlockBusy()) return true;
      if (document.querySelector('.ewfp-scene, .ewf-tut-bubble, #ewfPinPad, #ewf19Leave, #ewf20Overlay')) return true;
      const vis = id => { const e = $(id); return e && getComputedStyle(e).display !== 'none'; };
      return ['storylineModal', 'videoModal', 'universeModal', 'gmOfficeModal', 'historyModal', 'bookShowModal', 'bookShowCardModal',
        'matchEngineModal', 'wrestlerModal', 'eventHighlightsModal', 'levelUpOverlay', 'unlockShowcaseOverlay', 'welcomeInductionModal'].some(vis);
    } catch (e) { return true; }
  };
  const P = () => window.EWFP || null;

  /* ==========================================================================
     1. MOMENTUM
     ========================================================================== */
  const PPV_NAMES = null; // (see section 4)
  // Old history entries only have text ("A def. B & C [type]"). New ones also carry who was in the match.
  function parseResult(h) {
    const t = String(h.text || '').toUpperCase();
    const i = t.indexOf(' DEF. ');
    if (i < 0) return null;
    const winSide = t.slice(0, i);
    const loseSide = t.slice(i + 6).split(/ \[| BY | \(TIME/)[0];
    const inner = (winSide.match(/\(([^)]*)\)\s*$/) || [])[1];
    const winners = (inner || winSide.replace(/^[^A-Z0-9]+/, '')).split(' & ').filter(Boolean).length;
    const losers = loseSide.split(' & ').filter(Boolean).length;
    return { winSide, loseSide, n: winners + losers };
  }
  function momentumFor(wrestlerId) {
    // the roster grid asks for every superstar at once: read the history once, not 15+ times
    const raw = localStorage.getItem('main_event_history') || '[]';
    if (momentumFor._raw !== raw) { try { momentumFor._h = JSON.parse(raw) || []; } catch (e) { momentumFor._h = []; } momentumFor._raw = raw; }
    const history = momentumFor._h;
    const w = byId(wrestlerId);
    if ((LS.get('ewf_ice_overrides', []) || []).includes(wrestlerId)) return { status: 'ice', wins: 0, total: 0, streak: 0 };
    if (!w) return { status: 'neutral', wins: 0, total: 0, streak: 0 };
    const N = String(w.name).toUpperCase();
    const res = [];
    for (const h of history) {
      if (!h || !h.text || h.type !== 'match') continue;
      let win, involved, multi;
      if (Array.isArray(h.pids) && Array.isArray(h.wids)) {
        involved = h.pids.includes(wrestlerId);
        if (!involved) continue;
        win = h.wids.includes(wrestlerId);
        multi = h.pids.length >= 3;
      } else {
        const r = parseResult(h);
        const T = h.text.toUpperCase();
        if (!r) { // e.g. "ROYAL RUMBLE WINNER": only the winner is named
          if (h.winnerId !== wrestlerId) continue;
          win = true; multi = true;
        } else {
          involved = h.winnerId === wrestlerId || T.includes(N);
          if (!involved) continue;
          win = h.winnerId === wrestlerId || r.winSide.includes(N);
          multi = r.n >= 3;
        }
      }
      res.push({ win, pts: win ? (multi ? 2 : 1) : (multi ? 0.5 : 1) });
      if (res.length === 5) break;
    }
    const total = res.length;
    const wins = res.filter(r => r.win).length;
    let streak = 0, winPtsStreak = 0, lossPtsStreak = 0;
    for (const r of res) { if (!r.win) break; streak++; winPtsStreak += r.pts; }
    for (const r of res) { if (r.win) break; lossPtsStreak += r.pts; }
    const winPts = res.filter(r => r.win).reduce((a, r) => a + r.pts, 0);
    if (winPtsStreak >= 3 || winPts >= 5) return { status: 'fire', wins, total, streak };
    if (lossPtsStreak >= 3) return { status: 'ice', wins, total, streak: 0 };
    return { status: 'neutral', wins, total, streak };
  }
  function installMomentum() {
    window.getWrestlerMomentum = momentumFor;
    try { getWrestlerMomentum = momentumFor; } catch (e) {}
    // remember who was in each match (so tag partners and multi-man losers are counted right) and
    // clear a forced ICE COLD as soon as that superstar wins
    const orig = window.saveHistoryLog || (typeof saveHistoryLog === 'function' ? saveHistoryLog : null);
    if (typeof orig === 'function' && !orig.__b20) {
      const w = function (text, type, winnerId, rating) {
        const r = orig.apply(this, arguments);
        try {
          if ((type || 'match') === 'match' && winnerId && / def\. /i.test(String(text || ''))) {
            const m = (typeof activeBookedMatch !== 'undefined' && activeBookedMatch) || {};
            const pids = (m.participants || []).filter(Boolean).map(p => p.id);
            if (pids.includes(winnerId)) {
              let wids = [winnerId];
              if (['tag', 'handicap'].includes(m.formatKey) && pids.length >= 3) {
                const s = (typeof currentMatchSummary !== 'undefined' && currentMatchSummary) || {};
                const lids = (s.losers || []).filter(Boolean).map(l => l.id);
                const side = pids.filter(id => !lids.includes(id));
                if (lids.length && side.includes(winnerId)) wids = side;
              }
              const hist = LS.get('main_event_history', []);
              if (hist[0] && hist[0].text === text) { hist[0].pids = pids; hist[0].wids = wids; LS.set('main_event_history', hist); }
              const frozen = LS.get('ewf_ice_overrides', []) || [];
              if (wids.some(id => frozen.includes(id))) LS.set('ewf_ice_overrides', frozen.filter(id => !wids.includes(id)));
            }
          }
        } catch (e) {}
        return r;
      };
      w.__b20 = true;
      window.saveHistoryLog = w;
      try { saveHistoryLog = w; } catch (e) {}
    }
    // midcard belts (IC, Hardcore, US): anyone who isn't ICE COLD can challenge. World title unchanged.
    const origElig = window.checkTitleChallengerEligibility || (typeof checkTitleChallengerEligibility === 'function' ? checkTitleChallengerEligibility : null);
    if (typeof origElig === 'function' && !origElig.__b20) {
      const e2 = function (titleCode, participants, champId) {
        if (champId && ['ic', 'hardcore', 'us'].includes(titleCode)) {
          const ids = (participants || []).filter(Boolean).map(p => p.id);
          if (typeof window.ewfIceColdBlocksTitle === 'function' && window.ewfIceColdBlocksTitle(ids, titleCode)) return false;
          return ids.some(id => id !== champId);
        }
        return origElig.apply(this, arguments);
      };
      e2.__b20 = true;
      window.checkTitleChallengerEligibility = e2;
      try { checkTitleChallengerEligibility = e2; } catch (e) {}
    }
  }

  /* ==========================================================================
     2. UNITED STATES CHAMPIONSHIP
     ========================================================================== */
  const CENA = 'vault-johncena';
  function usTick() {
    let ids = [];
    try { ids = getUnlockedVaultIds() || []; } catch (e) {}
    if (!ids.includes(CENA)) return;
    // Cena arrives as champion (once)
    if (!localStorage.getItem('ewf_us_init')) {
      try {
        const h = getTitleHolders() || {};
        if (!h.us) { h.us = CENA; setTitleHolders(h); }
      } catch (e) {}
      localStorage.setItem('ewf_us_init', '1');
    }
    // the YOU HAVE UNLOCKED moment, once belts are unlocked and nothing else is on screen
    if (window.ewfUsOpen && window.ewfUsOpen() && !localStorage.getItem('ewf_us_revealed') && !busy()) {
      usFreeTicks++;
      if (usFreeTicks < 3) return;
      localStorage.setItem('ewf_us_revealed', '1');
      const h = (typeof getTitleHolders === 'function' ? getTitleHolders() : {}) || {};
      const champ = byId(h.us);
      if (champ) histLog(`🇺🇸 ${champ.name.toUpperCase()} arrives as the UNITED STATES CHAMPION!`, 'title-change');
      if (typeof showUnlockShowcase === 'function') {
        showUnlockShowcase({ level: 0, unlockType: 'title', unlockKey: 'us', unlockName: 'United States Championship', unlockImg: window.ewfUsImg ? window.ewfUsImg(h.us) : 'us_title.png' }, null, () => {
          try { if (typeof renderGrid === 'function') renderGrid(); } catch (e) {}
          bret('usTitle', `A brand new belt, GM: the <b>UNITED STATES CHAMPIONSHIP</b>! ${champ ? `<b>${esc(champ.name)}</b> brought it with him, so he's the champ.` : ''} Put it on the line in <b>CHOOSE YOUR MATCH</b> or watch for it on the show cards.`, 600);
        });
      }
    } else usFreeTicks = 0;
  }
  let usFreeTicks = 0;

  /* ==========================================================================
     STYLES
     ========================================================================== */
  function styles() {
    if ($('ewf20-styles')) return;
    const st = document.createElement('style');
    st.id = 'ewf20-styles';
    st.textContent = `
      .ewf18-belt.us { border-color: #1e88e5; background: linear-gradient(180deg, rgba(14, 24, 60, 0.94), rgba(8, 8, 14, 0.95)); }
      .ewf18-belt.us .bname { color: #ff5252; }
      .ewf18-belt.us .champ img, .ewf18-belt.us .champ .ewf18-vacant { border-color: #1e88e5; }
      .ewf20-clue { position: absolute; left: 50%; top: 46%; transform: translate(-50%, -50%) rotate(-4deg); z-index: 5; max-height: 46%; max-width: 40%;
        filter: drop-shadow(0 10px 24px rgba(0,0,0,.9)); animation: ewfpPop .6s ease-out both; }
      /* BATCH 26 (Nicko): proper spray paint. The DX spray font, soft red overspray, uneven drips that run after it's sprayed, and flecks */
      .ewf20-graffiti { position: absolute; left: 50%; top: 32%; transform: translate(-50%, -50%) rotate(-6deg) skewX(-4deg); z-index: 5;
        font-family: 'EWF Spray', 'Russo One', sans-serif; font-size: clamp(2.8rem, 8vw, 6.4rem); line-height: 1; color: #cc1d1d; letter-spacing: 3px; white-space: nowrap; opacity: .94;
        text-shadow: 0 0 2px rgba(204,29,29,.95), 0 0 7px rgba(204,29,29,.45), 2px 3px 2px rgba(30,0,0,.6);
        filter: contrast(1.15) saturate(1.1); }
      .ewf20-graffiti .txt { display: inline-block; animation: ewf20spray 1.1s steps(14, end) both; }
      .ewf20-graffiti .drip { position: absolute; top: 78%; width: 6px; border-radius: 0 0 6px 6px; transform-origin: top; transform: scaleY(0);
        background: linear-gradient(180deg, rgba(216,27,27,.95) 0%, rgba(200,20,20,.9) 75%, rgba(200,20,20,0) 100%);
        box-shadow: 0 0 4px rgba(216,27,27,.6); animation: ewf20drip 2.4s ease-in forwards; }
      .ewf20-graffiti .drip::after { content: ''; position: absolute; left: 50%; bottom: 6%; width: 9px; height: 9px; margin-left: -4.5px; border-radius: 50%; background: rgba(216,27,27,.9); }
      .ewf20-graffiti .fleck { position: absolute; border-radius: 50%; background: #d81b1b; box-shadow: 0 0 3px rgba(216,27,27,.7); opacity: 0; animation: ewf20fleck .2s ease-out forwards; }
      @keyframes ewf20drip { from { transform: scaleY(0); } to { transform: scaleY(1); } }
      @keyframes ewf20fleck { to { opacity: .85; } }
      @keyframes ewf20spray { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
      .ewf20-cctv { position: absolute; left: 50%; top: 44%; transform: translate(-50%, -50%); z-index: 5; width: min(46vw, 520px); border: 6px solid #222; outline: 2px solid #555;
        box-shadow: 0 10px 30px rgba(0,0,0,.9); filter: grayscale(1) contrast(1.15) brightness(.9); animation: ewfpPop .5s ease-out both; }
      .ewf20-dark { filter: brightness(0.12) contrast(1.2) !important; }
      .ewf20-run { transition: transform 1.1s ease-in, opacity 1.1s ease-in !important; transform: translateX(-70vw) !important; opacity: 0 !important; }
      .ewf20-flick { animation: ewf20flick 1.4s steps(1) both; }
      @keyframes ewf20flick { 0%{filter:brightness(.15)} 10%{filter:brightness(1)} 18%{filter:brightness(.1)} 30%{filter:brightness(.9)} 38%{filter:brightness(.05)} 60%{filter:brightness(.05)} 70%{filter:brightness(1)} 100%{filter:brightness(1)} }
      #ewf20Overlay { position: fixed; inset: 0; z-index: 2147483200; background: rgba(0,0,0,.92); display: flex; flex-direction: column; align-items: center; justify-content: center;
        font-family: 'Russo One', sans-serif; color: #fff; text-align: center; padding: 18px; box-sizing: border-box; }
      #ewf20Overlay h2 { margin: 0 0 6px; font-size: clamp(1.4rem, 4vw, 2.4rem); color: #ffd700; letter-spacing: 2px; }
      #ewf20Overlay p { margin: 0 0 16px; font-family: 'DM Sans', sans-serif; color: #ddd; font-size: clamp(.9rem, 2vw, 1.1rem); max-width: 760px; }
      .ewf20-sil { display: flex; gap: clamp(8px, 2vw, 22px); justify-content: center; align-items: flex-end; flex-wrap: wrap; margin-bottom: 14px; }
      .ewf20-sil button { background: radial-gradient(ellipse at 50% 90%, rgba(255,255,255,.12), rgba(0,0,0,0) 70%); border: 2px solid #444; padding: 8px 8px 0; cursor: pointer;
        height: clamp(170px, 40vh, 320px); width: clamp(100px, 16vw, 170px); display: flex; align-items: flex-end; justify-content: center; transition: transform .15s, border-color .15s; }
      .ewf20-sil button:hover, .ewf20-sil button:focus { transform: translateY(-4px); border-color: #ffd700; }
      .ewf20-sil img { max-height: 100%; max-width: 100%; object-fit: contain; filter: brightness(0) drop-shadow(0 0 8px rgba(255,255,255,.35)); }
      .ewf20-sil .q { position: absolute; }
      .ewf20-skipbtn { background: transparent; border: 1px solid #666; color: #aaa; font-family: 'Russo One', sans-serif; padding: 6px 14px; cursor: pointer; font-size: .75rem; }
      .ewf20-plaque { position: relative; width: min(78vw, 760px); aspect-ratio: 1500 / 1171; margin: 0 auto 10px; }
      .ewf20-plaque > img.frame { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; z-index: 2; }
      .ewf20-plaque > img.face { position: absolute; z-index: 3; object-fit: cover; object-position: top center; }
      .ewf20-plaque > .nm { position: absolute; z-index: 4; left: 18%; right: 18%; bottom: 7.5%; text-align: center; color: #ffd700; font-weight: 900; font-size: clamp(.7rem, 1.9vw, 1.2rem);
        letter-spacing: 1px; text-shadow: 0 2px 3px #000, 0 0 8px rgba(0,0,0,.9); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .ewf20-shelf { margin: 16px 6px 6px; padding: 12px; background: rgba(0,0,0,.45); border: 1px solid #5d4300; text-align: left; }
      .ewf20-shelf h4 { margin: 0 0 10px; font-family: 'Russo One', sans-serif; color: #ffd700; letter-spacing: 1px; font-size: .9rem; }
      .ewf20-shelf .row { display: flex; gap: 12px; flex-wrap: wrap; }
      .ewf20-tro { width: 150px; text-align: center; font-family: 'Russo One', sans-serif; font-size: .62rem; color: #eee; }
      .ewf20-tro .imgs { position: relative; height: 120px; }
      .ewf20-tro .imgs img.t { height: 120px; width: auto; }
      .ewf20-tro .imgs img.f { position: absolute; bottom: 4px; width: 34px; height: 34px; object-fit: cover; border: 2px solid #ffd700; border-radius: 50%; }
      .ewf20-tro .imgs img.f.a { left: 6px; } .ewf20-tro .imgs img.f.b { right: 6px; }
      .ewf20-tro b { display: block; color: #ffd700; margin-top: 4px; }
    `;
    document.head.appendChild(st);
  }

  /* ==========================================================================
     INIT (sections 3 and 4 are added below)
     ========================================================================== */
  window.EWF20 = { momentumFor, parseResult };
  function init() {
    styles();
    installMomentum();
    setInterval(() => { try { usTick(); } catch (e) {} }, 1000);
    if (typeof window.ewf20More === 'function') window.ewf20More();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(init, 80));
  else setTimeout(init, 80);
  window.ewf20Util = { $, esc, LS, roster, byId, lvl, injured, histLog, toast, bret, live, busy, P };
})();

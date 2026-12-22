/* ==========================================================================
   ELLIS'S MAIN EVENT (EWF UNIVERSE) - MODULAR ENGINE
   MODULE 3 OF 5: js/3-storylines-feuds.js (PART 1 OF 2)
   Injuries, Exiled Roster, Feuds & Alliances, Cinematic Cutscenes (Sections 1-6)
   ========================================================================== */

window.activeStagedFeud = window.activeStagedFeud || null;

// --- BATCH 5 ITEM 10 HELPER: FEDERATION FALLOUT LOGGER ---
function logShowFalloutEvent(type, text) {
  try {
    if (window.activeShowSession && Array.isArray(window.activeShowSession.showFalloutLog)) {
      const cleanText = String(text || '').trim();
      if (!cleanText) return;
      const alreadyLogged = window.activeShowSession.showFalloutLog.some(entry => entry && entry.text === cleanText);
      if (!alreadyLogged) {
        window.activeShowSession.showFalloutLog.push({ type: type || 'cutscene', text: cleanText });
      }
    }
  } catch (e) {}
}
window.logShowFalloutEvent = logShowFalloutEvent;

/* --------------------------------------------------------------------------
   1. INJURIES, EXILED ROSTER & HOSPITAL WARD SUBSYSTEM
   -------------------------------------------------------------------------- */
function getInjuries() {
  try {
    const stored = localStorage.getItem('ewf_injuries');
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    return [];
  }
}

function saveInjuries(list) {
  try {
    localStorage.setItem('ewf_injuries', JSON.stringify(list));
  } catch (e) {}
}

function getInjuryRecord(wrestlerId) {
  const injuries = getInjuries();
  return injuries.find(i => i.id === wrestlerId) || null;
}

function replaceInjuredWrestlerInActiveShow(injuredId) {
  if (!window.activeShowSession || !Array.isArray(window.activeShowSession.bouts)) return [];
  const injuredW = getWrestlerById(injuredId);
  if (!injuredW) return [];

  const allUnlocked = getUnlockedWrestlers().filter(w => !getInjuryRecord(w.id) && w.id !== injuredId);
  if (allUnlocked.length === 0) return [];

  let replacementsMade = [];

  window.activeShowSession.bouts.forEach((bout, bIdx) => {
    if (bIdx > window.activeShowSession.currentBoutIdx && Array.isArray(bout.participants)) {
      const pIdx = bout.participants.findIndex(p => p && p.id === injuredId);
      if (pIdx >= 0) {
        const availableForBout = allUnlocked.filter(w => !bout.participants.some(p => p && p.id === w.id));
        const sub = availableForBout.length > 0 
          ? availableForBout[Math.floor(Math.random() * availableForBout.length)]
          : allUnlocked[Math.floor(Math.random() * allUnlocked.length)];

        bout.participants[pIdx] = sub;

        if (bout.isTitleMatch && bout.titleCode) {
          const titles = getTitleHolders();
          if (titles[bout.titleCode] === injuredId) {
            bout.isTitleMatch = false;
            bout.feudStake = `⚠️ TITLE VACATED (SUBSTITUTE: ${sub.name.toUpperCase()})`;
          }
        }

        replacementsMade.push({ boutIndex: bIdx, order: bout.order, sub: sub, original: injuredW });

        logShowFalloutEvent(
          'injury',
          `🚨 EMERGENCY MEDICAL SUB: ${sub.name.toUpperCase()} replaced the injured ${injuredW.name.toUpperCase()} in ${bout.order}!`
        );
      }
    }
  });

  if (replacementsMade.length > 0 && typeof renderBookShowCardModal === 'function') {
    renderBookShowCardModal();
  }
  return replacementsMade;
}

function inflictInjury(wrestlerId, forcedSeverity = null) {
  const gmLevel = typeof getGMLevel === 'function' ? getGMLevel() : 1;
  if (gmLevel < 3) return null;

  // BATCH 26 (Nicko): injuries are counted in WEEKS. A week is one whole show, or one match played on its own
  // (Choose Your Match, Mystery Match, Create a Match). Minor = 1 week, major = 3 weeks (now and then 4).
  // Hurt during a show? The rest of that show doesn't count as one of their weeks ("fresh").
  let severity = 'minor';
  let matchesRemaining = 1;
  const majorWeeks = () => (Math.random() < 0.25 ? 4 : 3);

  if (forcedSeverity === 'major' || forcedSeverity === true) {
    severity = 'major';
    matchesRemaining = majorWeeks();
  } else if (forcedSeverity === 'minor' || forcedSeverity === false) {
    severity = 'minor';
    matchesRemaining = 1;
  } else {
    const isMinor = Math.random() < 0.75;
    severity = isMinor ? 'minor' : 'major';
    matchesRemaining = isMinor ? 1 : majorWeeks();
  }

  let injuries = getInjuries().filter(i => i.id !== wrestlerId);
  const rec = { id: wrestlerId, remaining: matchesRemaining, total: matchesRemaining, severity: severity };
  if (window.activeShowSession) rec.fresh = true;
  injuries.push(rec);
  saveInjuries(injuries);
  if (typeof renderGrid === 'function') renderGrid();
  renderUniverseInjuriesTab();

  if (window.activeShowSession) {
    replaceInjuredWrestlerInActiveShow(wrestlerId);
  }

  return { severity, matchesRemaining };
}

// Slambulance 50/50 Severity Coin Flip
function processSlambulanceCasualty(wrestlerId) {
  const isMajor = Math.random() < 0.50;
  return inflictInjury(wrestlerId, isMajor ? 'major' : 'minor');
}

function clearInjury(wrestlerId) {
  let injuries = getInjuries().filter(i => i.id !== wrestlerId);
  saveInjuries(injuries);
  if (typeof renderGrid === 'function') renderGrid();
  renderUniverseInjuriesTab();
}

// BATCH 26 (Nicko): injuries count down in weeks. Inside a show nothing changes until the show signs off
// (ewfInjuryWeekEnd is called then); a match played on its own is a whole week.
function tickDownInjuriesAfterMatch() {
  if (window.activeShowSession) { window.activeShowSession.__injWeek = true; return; }
  ewfInjuryWeekEnd();
}

function ewfInjuryWeekEnd() {
  // BATCH 26: this is also THE end of the week for the whole universe (bad blood cooling, feuds fizzling,
  // bad guys winning the fans back). Anything that wants to know registers in window.__ewfWeekHooks.
  try {
    const wk = (parseInt(localStorage.getItem('ewf_week_no') || '0', 10) || 0) + 1;
    localStorage.setItem('ewf_week_no', String(wk));
    (window.__ewfWeekHooks || []).forEach(f => { try { f(wk); } catch (e) { console.warn('week hook', e); } });
  } catch (e) {}
  let injuries = getInjuries();
  if (injuries.length === 0) return;

  let updated = [];
  const allWrestlers = getUnlockedWrestlers();

  injuries.forEach(inj => {
    if (inj.fresh) { delete inj.fresh; updated.push(inj); return; }   // hurt this week: their weeks start now
    inj.remaining -= 1;

    if (inj.remaining <= 0) {
      const w = allWrestlers.find(item => item.id === inj.id);
      const name = w ? w.name.toUpperCase() : "A SUPERSTAR";
      if (typeof saveHistoryLog === 'function') {
        saveHistoryLog(`🏥 MEDICAL CLEARANCE: ${name} is medically cleared to return to the ring!`, 'medical');
      }
    } else {
      updated.push(inj);
    }
  });

  saveInjuries(updated);
  if (typeof renderGrid === 'function') renderGrid();
  renderUniverseInjuriesTab();
}
window.ewfInjuryWeekEnd = ewfInjuryWeekEnd;
window.ewfWeekNo = () => parseInt(localStorage.getItem('ewf_week_no') || '0', 10) || 0;
// a friendly "N week(s)" for the screens
window.ewfWeeks = n => `${n} WEEK${n === 1 ? '' : 'S'}`;

// --- BATCH 6 ITEM 5: EXILED SUPERSTARS LIGHTS-OUT COMEBACK & TOP-LAYER VIDEO MOUNT ---
function getBanishedWrestlerIds() {
  try {
    const raw = JSON.parse(localStorage.getItem('ewf_vault_banished') || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch (e) {
    return [];
  }
}

window.cleanupReinstatementOverlays = function() {
  const banner = document.getElementById('reinstatementNewsBanner');
  const skipBtn = document.getElementById('reinstatementSkipIntroBtn');
  if (banner) banner.style.display = 'none';
  if (skipBtn) skipBtn.style.display = 'none';
  if (window._activeReinstatementFsSync) {
    document.removeEventListener('fullscreenchange', window._activeReinstatementFsSync);
    document.removeEventListener('webkitfullscreenchange', window._activeReinstatementFsSync);
    window._activeReinstatementFsSync = null;
  }
  if (window._activeReinstatementYtListener) {
    window.removeEventListener('message', window._activeReinstatementYtListener);
    window._activeReinstatementYtListener = null;
  }
  if (window._activeReinstatementTimer) {
    clearTimeout(window._activeReinstatementTimer);
    window._activeReinstatementTimer = null;
  }
};

window.reinstateBanishedWrestler = function(wrestlerId) {
  if (!wrestlerId) return;
  window.__ewfOmgHint = { who: wrestlerId, at: Date.now() };   // BATCH 26

  let banished = getBanishedWrestlerIds().filter(id => id !== wrestlerId);
  localStorage.setItem('ewf_vault_banished', JSON.stringify(banished));

  if (typeof ensureWrestlerInRoster === 'function') {
    ensureWrestlerInRoster(wrestlerId);
  }

  const wrestler = getWrestlerById(wrestlerId);
  if (!wrestler) {
    renderUniverseInjuriesTab();
    if (typeof renderGrid === 'function') renderGrid();
    return;
  }

  const msgText = `🚨 BREAKING NEWS: ${wrestler.name.toUpperCase()} HAS BEEN REINSTATED BY GM ELLIS AND IS BACK IN EWF! 🚨`;

  if (typeof saveHistoryLog === 'function') {
    saveHistoryLog(`✍️ EXECUTIVE PARDON: ${wrestler.name.toUpperCase()} was reinstated by GM Ellis and returned to EWF!`, 'match', wrestler.id);
  }
  logShowFalloutEvent('return', msgText);

  closeUniverseModal();
  if (typeof renderUniverseInjuriesTab === 'function') renderUniverseInjuriesTab();
  if (typeof renderGrid === 'function') renderGrid();

  if (typeof stopBGMForAction === 'function') stopBGMForAction();
  if (typeof stopMatchCrowd === 'function') stopMatchCrowd();
  if (typeof stopEntranceCrowd === 'function') stopEntranceCrowd(false);

  // 1. Lights-Out Blackout & 7-Pulse Strobe Sequence
  if (typeof playLightsOutAudio === 'function') {
    playLightsOutAudio();
  }

  let blackout = document.getElementById('lightsOutOverlay');
  if (!blackout) {
    blackout = document.createElement('div');
    blackout.id = 'lightsOutOverlay';
    blackout.className = 'lights-out-overlay';
    document.body.appendChild(blackout);
  }

  const initialHost = document.fullscreenElement || document.webkitFullscreenElement || document.body;
  if (blackout.parentElement !== initialHost) initialHost.appendChild(blackout);

  blackout.style.setProperty('position', 'fixed', 'important');
  blackout.style.setProperty('inset', '0', 'important');
  blackout.style.setProperty('width', '100vw', 'important');
  blackout.style.setProperty('height', '100vh', 'important');
  blackout.style.setProperty('background-color', '#000000', 'important');
  blackout.style.setProperty('z-index', '2147483647', 'important');
  blackout.style.setProperty('display', 'block', 'important');

  setTimeout(() => {
    let pulses = 0;
    const strobeInt = setInterval(() => {
      pulses++;
      blackout.style.setProperty('background-color', (pulses % 2 === 1) ? '#ffffff' : '#000000', 'important');

      if (typeof playPyroBlast === 'function') {
        playPyroBlast();
      } else if (typeof playSynthesizedFlash === 'function') {
        playSynthesizedFlash();
      }

      if (pulses >= 7) {
        clearInterval(strobeInt);
        blackout.style.setProperty('display', 'none', 'important');

        if (typeof triggerCameraFlash === 'function') triggerCameraFlash();
        if (typeof playSubBassBoom === 'function') playSubBassBoom();
        if (typeof playOhMyGodSting === 'function') playOhMyGodSting();

        window.cleanupReinstatementOverlays();

        const finishReinstatementIntro = () => {
          window.cleanupReinstatementOverlays();
          if (typeof stopCurrentVideo === 'function') stopCurrentVideo();
          if (typeof closeVideoModal === 'function') closeVideoModal();
          if (typeof renderGrid === 'function') renderGrid();
          if (typeof resumeBGM === 'function') resumeBGM();
        };

        // 2. Launch entrance video FIRST so #videoModal opens & enters fullscreen
        currentPlayingWrestler = wrestler;
        window.isCommentatorVideoActive = false;

        if (typeof loadAndPlayYouTube === 'function' && wrestler.youtubeUrl) {
          loadAndPlayYouTube(wrestler.youtubeUrl, false, false, false, false);
          if (typeof triggerNameplate === 'function') {
            setTimeout(() => {
              triggerNameplate(`${wrestler.name.toUpperCase()} // REINSTATED TO EWF`);
            }, 600);
          }
          window._activeReinstatementTimer = setTimeout(finishReinstatementIntro, 35000);
        } else {
          window._activeReinstatementTimer = setTimeout(finishReinstatementIntro, 5000);
        }

        // 3. Mount banner & skip button INSIDE #videoModal / active fullscreen layer so they stay on top
        const getActiveVideoHost = () => {
          return document.fullscreenElement ||
                 document.webkitFullscreenElement ||
                 document.getElementById('videoModal') ||
                 document.body;
        };

        const activeHost = getActiveVideoHost();

        let banner = document.getElementById('reinstatementNewsBanner');
        if (!banner) {
          banner = document.createElement('div');
          banner.id = 'reinstatementNewsBanner';
        }
        if (banner.parentElement !== activeHost) activeHost.appendChild(banner);

        const commIcon = (typeof getRandomCommentatorOverlayIcon === 'function')
          ? getRandomCommentatorOverlayIcon()
          : '';

        banner.innerHTML = `
          ${commIcon}
          <span style="flex:1; text-align:center;">${msgText}</span>
        `;
        banner.style.cssText = `
          position: fixed !important;
          top: 24px !important;
          left: 50% !important;
          transform: translateX(-50%) !important;
          width: min(92vw, 960px) !important;
          background: linear-gradient(180deg, #d32f2f 0%, #6b0000 100%) !important;
          border: 2px solid #ffd700 !important;
          border-radius: 8px !important;
          padding: 12px 18px !important;
          color: #ffffff !important;
          font-family: 'Russo One', sans-serif !important;
          font-size: clamp(0.95rem, 1.8vw, 1.35rem) !important;
          letter-spacing: 1px !important;
          box-shadow: 0 0 40px rgba(255, 0, 0, 0.85), 0 0 20px rgba(255, 215, 0, 0.5) !important;
          z-index: 2147483647 !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 14px !important;
          text-shadow: 0 2px 6px #000 !important;
          pointer-events: none !important;
        `;

        let skipBtn = document.getElementById('reinstatementSkipIntroBtn');
        if (!skipBtn) {
          skipBtn = document.createElement('button');
          skipBtn.id = 'reinstatementSkipIntroBtn';
          skipBtn.innerText = '⏩ SKIP INTRO';
        }
        if (skipBtn.parentElement !== activeHost) activeHost.appendChild(skipBtn);

        skipBtn.style.cssText = `
          position: fixed !important;
          bottom: 30px !important;
          right: 30px !important;
          top: auto !important;
          left: auto !important;
          z-index: 2147483647 !important;
          background: rgba(229, 9, 20, 0.94) !important;
          border: 2px solid #ffffff !important;
          color: #ffffff !important;
          font-family: 'Russo One', sans-serif !important;
          font-size: 0.95rem !important;
          padding: 10px 22px !important;
          cursor: pointer !important;
          border-radius: 4px !important;
          letter-spacing: 1px !important;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.85) !important;
          text-transform: uppercase !important;
          display: block !important;
          pointer-events: auto !important;
        `;
        skipBtn.onclick = finishReinstatementIntro;

        // Re-sync parent if browser fullscreen transitions asynchronously after mount
        const syncFullscreenHost = () => {
          const newHost = getActiveVideoHost();
          if (banner && banner.style.display !== 'none' && banner.parentElement !== newHost) {
            newHost.appendChild(banner);
          }
          if (skipBtn && skipBtn.style.display !== 'none' && skipBtn.parentElement !== newHost) {
            newHost.appendChild(skipBtn);
          }
        };
        window._activeReinstatementFsSync = syncFullscreenHost;
        document.addEventListener('fullscreenchange', syncFullscreenHost);
        document.addEventListener('webkitfullscreenchange', syncFullscreenHost);
        setTimeout(syncFullscreenHost, 150);

        const ytEndListener = (e) => {
          try {
            const data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
            if (data && data.event === 'onStateChange' && data.info === 0) {
              finishReinstatementIntro();
            }
          } catch (_) {}
        };
        window._activeReinstatementYtListener = ytEndListener;
        window.addEventListener('message', ytEndListener);
      }
    }, 120);
  }, 1500);
};

/* --------------------------------------------------------------------------
   2. ROSTER VAULT, ALLIANCES, KOTR & TITLEHOLDERS STORAGE
   -------------------------------------------------------------------------- */
// BATCH 20: UNITED STATES CHAMPIONSHIP. Comes with John Cena's contract code (and only shows once belts
// are unlocked at Level 2). Classic belt for everyone; Cena wears his own spinner belt.
const EWF_US_CENA = 'vault-johncena';
function ewfUsOpen() {
  try {
    const lvl = typeof getGMLevel === 'function' ? getGMLevel() : 1;
    const ids = typeof getUnlockedVaultIds === 'function' ? getUnlockedVaultIds() : [];
    return lvl >= 2 && ids.includes(EWF_US_CENA);
  } catch (e) { return false; }
}
function ewfUsImg(holderId) { return holderId === EWF_US_CENA ? 'us_title_cena.png' : 'us_title.png'; }
window.ewfUsOpen = ewfUsOpen; window.ewfUsImg = ewfUsImg;

function getTitleHolders() {
  try {
    const stored = localStorage.getItem('championship_holders');
    return stored ? JSON.parse(stored) : { whc: null, ic: null, hardcore: null, us: null, tag1: null, tag2: null };
  } catch (e) {
    return { whc: null, ic: null, hardcore: null, us: null, tag1: null, tag2: null };
  }
}

function setTitleHolders(holdersObj) {
  try {
    localStorage.setItem('championship_holders', JSON.stringify(holdersObj));
  } catch (e) {}
}

function getAlliances() {
  try {
    const stored = localStorage.getItem('custom_alliances');
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    return [];
  }
}

// BATCH 25 (Nicko): when two superstars become a tag team, all the bad blood between them goes: their feud/rivalry,
// bad blood or jealousy, being furious at each other, and any grudge or blood feud match booked between them.
// (The rivalry trophy count stays, so a future feud still remembers their history.)
function ewfClearBadBlood(a1, a2) {
  if (!a1 || !a2 || a1 === a2) return;
  const pair = x => x && ((x.w1 === a1 && x.w2 === a2) || (x.w1 === a2 && x.w2 === a1));
  try { const r = getRivalries(); const k = r.filter(x => !pair(x)); if (k.length !== r.length) saveRivalries(k); } catch (e) {}
  try {
    if (window.EWFP && EWFP.load) {
      const st = EWFP.load(); const key = [a1, a2].sort().join('|'); const rel = st.rel && st.rel[key];
      if (rel && ['badblood', 'jealous'].includes(rel.t)) st.rel[key] = { t: 'mates', why: 'Formed a tag team', mate: rel.mate || 0, at: st.matchNo };
      [[a1, a2], [a2, a1]].forEach(([x, y]) => { if (st.furious && st.furious[x] && st.furious[x].vs === y) delete st.furious[x]; });
      EWFP.save(st);
    }
  } catch (e) {}
  try {
    const bk = JSON.parse(localStorage.getItem('ewf_booked_matches') || '[]');
    const ids = m => (m.ids || m.participants || [m.w1, m.w2]).filter(Boolean).map(w => w.id || w);
    const grudge = m => { const i = ids(m); return i.length === 2 && i.includes(a1) && i.includes(a2) && (m.isBloodFeudBlowoff || m.isCareerMatch || /GRUDGE|BLOOD|PAYBACK|FEUD|SHOWDOWN|LOSER LEAVES/i.test(m.feudStake || '')); };
    const keep = bk.filter(m => !grudge(m));
    if (keep.length !== bk.length) localStorage.setItem('ewf_booked_matches', JSON.stringify(keep));
  } catch (e) {}
}
window.ewfClearBadBlood = ewfClearBadBlood;

function saveAlliance(a1, a2, name, color) {
  try {
    let alliances = getAlliances();
    const existingIdx = alliances.findIndex(a => (a.p1 === a1 && a.p2 === a2) || (a.p1 === a2 && a.p2 === a1));
    if (existingIdx >= 0) {
      alliances[existingIdx] = { p1: a1, p2: a2, name: name, color: color };
    } else {
      alliances.push({ p1: a1, p2: a2, name: name, color: color });
    }
    localStorage.setItem('custom_alliances', JSON.stringify(alliances));
    ewfClearBadBlood(a1, a2);   // BATCH 25

    const w1 = getWrestlerById(a1);
    const w2 = getWrestlerById(a2);
    if (w1 && w2) {
      const teamLabel = (name && name.trim()) ? name.trim().toUpperCase() : `${w1.name.toUpperCase()} & ${w2.name.toUpperCase()}`;
      logShowFalloutEvent('alliance', `🤝 ALLIANCE FORMED: ${w1.name.toUpperCase()} & ${w2.name.toUpperCase()} united as ${teamLabel}!`);
    }
  } catch (e) {}
}

function disbandAlliance(p1Id, p2Id) {
  let alliances = getAlliances();
  if (p1Id && p2Id) {
    const hadAlliance = alliances.some(a => (a.p1 === p1Id && a.p2 === p2Id) || (a.p1 === p2Id && a.p2 === p1Id));
    alliances = alliances.filter(a => !((a.p1 === p1Id && a.p2 === p2Id) || (a.p1 === p2Id && a.p2 === p1Id)));
    localStorage.setItem('custom_alliances', JSON.stringify(alliances));

    if (hadAlliance) {
      const w1 = getWrestlerById(p1Id);
      const w2 = getWrestlerById(p2Id);
      if (w1 && w2) {
        logShowFalloutEvent('breakup', `💔 ALLIANCE SHATTERED: ${w1.name.toUpperCase()} & ${w2.name.toUpperCase()} disbanded!`);
      }
    }
  } else {
    localStorage.removeItem('custom_alliances');
  }
  if (typeof renderGrid === 'function') renderGrid();
}

function areInSameAlliance(id1, id2) {
  const alliances = getAlliances();
  return alliances.some(a => (a.p1 === id1 && a.p2 === id2) || (a.p1 === id2 && a.p2 === id1));
}

function getMitbHolder() {
  try {
    const stored = localStorage.getItem('mitb_holder');
    return stored ? JSON.parse(stored) : null;
  } catch (e) {
    return null;
  }
}

function setMitbHolder(wrestler) {
  try {
    if (wrestler) localStorage.setItem('mitb_holder', JSON.stringify(wrestler));
    else localStorage.removeItem('mitb_holder');
  } catch (e) {}
}

function getKotrHolder() {
  try {
    return localStorage.getItem('kotr_holder') || localStorage.getItem('ewf_kotr_winner_id') || null;
  } catch (e) {
    return null;
  }
}

function setKotrHolder(id) {
  try {
    if (id) {
      localStorage.setItem('kotr_holder', id);
      localStorage.setItem('ewf_kotr_winner_id', id);
    } else {
      localStorage.removeItem('kotr_holder');
      localStorage.removeItem('ewf_kotr_winner_id');
    }
  } catch (e) {}
}

function getStoredWrestlers() {
  try {
    const stored = localStorage.getItem('custom_wrestlers');
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    return [];
  }
}

function saveCustomWrestler(wrestler) {
  try {
    const current = getStoredWrestlers();
    current.push(wrestler);
    localStorage.setItem('custom_wrestlers', JSON.stringify(current));
  } catch (e) {}
}

function deleteWrestler(id) {
  try {
    let current = getStoredWrestlers();
    current = current.filter(w => w.id !== id);
    localStorage.setItem('custom_wrestlers', JSON.stringify(current));
  } catch (e) {}
  if (typeof renderGrid === 'function') renderGrid();
}

function getUnlockedWrestlers() {
  const currentLvl = typeof getGMLevel === 'function' ? getGMLevel() : 1;
  const custom = getStoredWrestlers();
  const unlockedVaultIds = typeof getUnlockedVaultIds === 'function' ? getUnlockedVaultIds() : [];
  const banishedIds = JSON.parse(localStorage.getItem('ewf_vault_banished') || '[]');

  const defaults = typeof defaultWrestlers !== 'undefined' ? defaultWrestlers : [];
  const activeDefaults = defaults.filter(w => {
    if (banishedIds.includes(w.id)) return false;
    if (w.id === 'default-romanreigns' || w.id === 'vault-romanreigns') {
      return unlockedVaultIds.includes('vault-romanreigns');
    }
    // BATCH 7 ITEM 14: code-signed superstars only appear once their contract code has been redeemed
    if (w.requiresCode) return unlockedVaultIds.includes(w.id);
    if (w.id === 'default-theundertaker' && currentLvl < ((window.EWF_UNLOCK_LEVELS || {}).undertaker || 5)) return false;
    if (w.id === 'default-kane' && currentLvl < ((window.EWF_UNLOCK_LEVELS || {}).kane || 9)) return false;
    if (w.id === 'default-sethrollins' && currentLvl < ((window.EWF_UNLOCK_LEVELS || {}).sethrollins || 15)) return false;
    if (w.id === 'default-shawnmichaels' && currentLvl < ((window.EWF_UNLOCK_LEVELS || {}).shawnmichaels || 20)) return false;
    return !w.unlockLevel || w.unlockLevel <= currentLvl;
  });

  const activeVaultStars = [];
  if (typeof SECRET_TALENT_VAULT !== 'undefined') {
    SECRET_TALENT_VAULT.forEach(v => {
      if (unlockedVaultIds.includes(v.id) && !banishedIds.includes(v.id)) {
        if (!activeDefaults.some(d => d.id === v.id) && !custom.some(c => c.id === v.id)) {
          activeVaultStars.push(v);
        }
      }
    });
  }

  const activeCustom = custom.filter(c => !banishedIds.includes(c.id));
  return ewfInJoinOrder([...activeDefaults, ...activeVaultStars, ...activeCustom], unlockedVaultIds);
}

// BATCH 22 (Nicko): the roster shows superstars in the order Ellis got them, not the order Dad added them to the app.
// Each superstar's place is remembered the first time they appear. For a Universe from before this change,
// code-signed superstars go in the order their codes were entered, then the level unlocks.
function ewfInJoinOrder(list, vaultIds) {
  try {
    let order = JSON.parse(localStorage.getItem('ewf_roster_order') || 'null');
    let changed = false;
    if (!Array.isArray(order)) {
      const LEVEL_ONES = ['default-theundertaker', 'default-kane', 'default-sethrollins', 'default-shawnmichaels'];
      const ids = list.map(w => w.id);
      order = (vaultIds || []).filter(id => ids.includes(id));
      ids.filter(id => !order.includes(id) && !LEVEL_ONES.includes(id)).forEach(id => order.push(id));
      LEVEL_ONES.filter(id => ids.includes(id) && !order.includes(id)).forEach(id => order.push(id));
      changed = true;
    }
    const vi = id => { const i = (vaultIds || []).indexOf(id); return i < 0 ? 9999 : i; };
    list.filter(w => w && w.id && !order.includes(w.id)).sort((x, y) => vi(x.id) - vi(y.id))
      .forEach(w => { order.push(w.id); changed = true; });
    if (changed) localStorage.setItem('ewf_roster_order', JSON.stringify(order));
    const pos = id => { const i = order.indexOf(id); return i < 0 ? 9999 : i; };
    return list.slice().sort((x, y) => pos(x.id) - pos(y.id));
  } catch (e) { return list; }
}

function getWrestlerById(id) {
  const allVault = typeof SECRET_TALENT_VAULT !== 'undefined' ? SECRET_TALENT_VAULT : [];
  const defaults = typeof defaultWrestlers !== 'undefined' ? defaultWrestlers : [];
  const all = [...defaults, ...allVault, ...getStoredWrestlers()];
  return all.find(w => w.id === id) || null;
}

function getWrestlerPosePath(w) {
  if (!w) return 'logo_notext.png';
  if (w.poseImage) return w.poseImage;
  // BATCH 25: a saved copy of a superstar without picture details (e.g. John Cena after Money in the Bank)
  // used to guess "vault-johncena_pose.png". Look them up in the roster first.
  try { const full = w.id ? getWrestlerById(w.id) : null; if (full && full !== w && full.poseImage) return full.poseImage; } catch (e) {}
  const cleanId = (w.id || '').replace('default-', '').replace('vault-', '');
  return `${cleanId}_pose.png`;
}

/* --------------------------------------------------------------------------
   3. RIVALRIES, MANDATORY LOCKS & RESET UNIVERSE
   -------------------------------------------------------------------------- */
function getRivalries() {
  try {
    const stored = localStorage.getItem('ewf_rivalries');
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    return [];
  }
}

function saveRivalries(list) {
  try {
    localStorage.setItem('ewf_rivalries', JSON.stringify(list));
  } catch (e) {}
}

// BATCH 19 (Nicko): ONE FEUD AT A TIME. A superstar in a feud can't start another one until it's settled.
// Tag team exception: if X is feuding with R, X can also clash with R's tag partner.
function ewfRivalsOf(id) {
  try { return getRivalries().filter(r => r && (r.w1 === id || r.w2 === id)).map(r => (r.w1 === id ? r.w2 : r.w1)); } catch (e) { return []; }
}
function ewfFeudBlocker(x, y) {
  return ewfRivalsOf(x).find(r => r !== y && !(typeof areInSameAlliance === 'function' && areInSameAlliance(r, y))) || null;
}
function ewfCanFeud(a, b) {
  if (!a || !b || a === b) return false;
  if (ewfRivalsOf(a).includes(b)) return true; // already feuding with each other
  return !ewfFeudBlocker(a, b) && !ewfFeudBlocker(b, a);
}
window.ewfRivalsOf = ewfRivalsOf; window.ewfCanFeud = ewfCanFeud; window.ewfFeudBlocker = ewfFeudBlocker;

function addOrUpdateRivalry(w1Id, w2Id, origin, heat = 1) {
  if (areInSameAlliance(w1Id, w2Id)) return false;
  if (!ewfCanFeud(w1Id, w2Id)) return false; // BATCH 19: one feud at a time

  let rivalries = getRivalries();
  const existingIdx = rivalries.findIndex(r => r && ((r.w1 === w1Id && r.w2 === w2Id) || (r.w2 === w1Id && r.w1 === w2Id)));
  let reachedTier3 = false;
  let targetFeud = null;

  if (existingIdx >= 0) {
    const oldHeat = rivalries[existingIdx].heat || 1;
    rivalries[existingIdx].heat = Math.min(3, oldHeat + 1);
    try { rivalries[existingIdx].wk = window.ewfWeekNo ? window.ewfWeekNo() : 0; } catch (e) {}   // BATCH 26: it flared up, so it's alive
    if (rivalries[existingIdx].heat === 3 && oldHeat < 3) {
      reachedTier3 = true;
      targetFeud = rivalries[existingIdx];
    }
  } else {
    // BATCH 26 (universe test): the oldest feud used to be dropped silently when a 4th started, even a BLOOD FEUD
    // that was booked for the next show. Now only a simmering (heat 1) feud can make way; if all three are hotter,
    // the new one doesn't start.
    if (rivalries.length >= 3) {
      const cold = rivalries.findIndex(r => r && (r.heat || 1) <= 1);
      if (cold < 0) return false;
      rivalries.splice(cold, 1);
    }
    const newRiv = { id: 'riv-' + Date.now(), w1: w1Id, w2: w2Id, origin: origin, heat: heat, wk: (window.ewfWeekNo ? window.ewfWeekNo() : 0) };
    rivalries.push(newRiv);
    if (heat === 3) {
      reachedTier3 = true;
      targetFeud = newRiv;
    }
  }

  saveRivalries(rivalries);
  if (typeof unlockAchievement === 'function') unlockAchievement('sparks_flying');
  if (typeof renderGrid === 'function') renderGrid();

  if (reachedTier3 && targetFeud) {
    checkBloodFeudActivation(targetFeud);
  }
  return true;
}

function removeRivalry(rivId) {
  let rivalries = getRivalries().filter(r => r && r.id !== rivId);
  saveRivalries(rivalries);
  renderFeudsListUI();
  if (typeof renderGrid === 'function') renderGrid();
}

function getMandatoryLocks() {
  return { 
    kotrIc: localStorage.getItem('kotr_ic_mandatory'), 
    rumbleWhc: localStorage.getItem('rumble_whc_mandatory') 
  };
}

function clearMandatoryLock(type) {
  if (type === 'ic') localStorage.removeItem('kotr_ic_mandatory');
  if (type === 'whc') localStorage.removeItem('rumble_whc_mandatory');
  if (typeof renderGrid === 'function') renderGrid();
}

// BATCH 6 ITEM 2: #1 CONTENDER TITLE SHOT LOCKS (8-LOSS STREAK REDEMPTION)
function getContenderTitleShotLocks() {
  try {
    const raw = JSON.parse(localStorage.getItem('ewf_contender_title_locks') || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch (e) {
    return [];
  }
}

function grantContenderTitleShotLock(wrestlerId) {
  if (!wrestlerId) return;
  try {
    const locks = getContenderTitleShotLocks();
    if (!locks.includes(wrestlerId)) {
      locks.push(wrestlerId);
      localStorage.setItem('ewf_contender_title_locks', JSON.stringify(locks));
    }
  } catch (e) {}
}

function clearContenderTitleShotLock(wrestlerId) {
  if (!wrestlerId) return;
  try {
    const locks = getContenderTitleShotLocks().filter(id => id !== wrestlerId);
    localStorage.setItem('ewf_contender_title_locks', JSON.stringify(locks));
    if (typeof renderGrid === 'function') renderGrid();
  } catch (e) {}
}

function promptResetUniverse() {
  const confirmFirst = confirm("⚠️ RESET EWF UNIVERSE?\n\nClear all titles, defenses, alliances, feuds, injuries, tournament locks, show archives, AND reset Ellis's Career back to Level 1?");
  if (!confirmFirst) return;
  try {
    const keysToRemove = [
      'championship_holders', 'championship_defenses', 'custom_alliances', 'ewf_rivalries',
      'mitb_holder', 'kotr_holder', 'ewf_kotr_winner_id', 'ewf_injuries', 'ewf_pending_return_ambush', 'ewf_injury_attackers', 'ewf_week_no', 'ewf_legends_reunited', 'ewf_walkdown_xp',
      'kotr_ic_mandatory', 'rumble_whc_mandatory', 'main_event_history', 'ewf_show_history', 'ewf_milestones',
      'ewf_hof_inductees', 'ewf_gm_profile', 'ewf_unlocked_vault_ids', 'ewf_vault_banished',
      'ewf_ice_overrides', 'ewf_promo_plays', 'ewf_last_career_contract_match', 'ewf_career_pairs', 'ewf_roster_order', 'ewf_rules_seen', 'ewf_last_story_match', 'ewf_big_last', 'ewf_debut_shot_given', 'ewf_week_tally', 'ewf_sotw', 'ewf_sotw_pending',
      'ewf_last_media_scrum_match', 'ewf_last_decree_match', 'ewf_uncrowned_king', 'ewf_acknowledged_levels',
      'ewf_last_summit_match', 'ewf_summit_declined', 'ewf_board_grace', 'ewf_tag_loss_streaks', 'ewf_scheduled_story_match', 'ewf_booked_matches', 'ewf_unlock_tease_gong', 'ewf_unlock_tease_kane', 'ewf_unlock_tease_dx', 'ewf_unlock_tease_dx2', 'ewf_dx_reunion', 'ewf_champ_seen', 'ewf_champ_reigns', 'ewf_us_init', 'ewf_us_revealed', 'ewf_seth_arc', 'ewf_rivalry_counts', 'ewf_rivalry_names', 'ewf_rivalry_pending', 'ewf_rivalry_trophies', 'ewf_hof_rivalries',
      'ewf_contender_title_locks', 'ewf_eight_loss_redemption_seen', 'ewf_last_mitb_stalk_match', 'ewf_tutorial_state', 'ewf_personality', 'ewf_custom_shows', 'ewf_commissioner', // BATCH 31: keys added since Batch 26, so a reset really starts from Level 1
      'ewf_chyna', 'ewf_jesse_arrived', 'ewf_belt_choice', 'ewf_bookings_in_show', 'ewf_first_champ', 'ewf_injury_interfered', 'ewf_injury_reveal', 'ewf_last_contract_match', 'ewf_legend_just_teamed', 'ewf_trophies_seen', 'ewf_comm_desk_last'
    ];
    keysToRemove.forEach(k => localStorage.removeItem(k));

    if (typeof saveShowHistory === 'function') saveShowHistory([]);
    if (typeof renderBookShowAccordionArchives === 'function') renderBookShowAccordionArchives();
    if (typeof renderShowArchives === 'function') renderShowArchives();

    alert("✅ EWF Universe, Show Archives, and Ellis's Career have been completely reset to Level 1!");
    closeUniverseModal();
    if (typeof updateGMHeaderWidget === 'function') updateGMHeaderWidget();
    if (typeof renderGrid === 'function') renderGrid();
  } catch (e) {
    alert("Error resetting universe: " + e.message);
  }
}

/* --------------------------------------------------------------------------
   4. MOMENTUM ENGINE, PROMO TRACKING & LIFETIME H2H
   -------------------------------------------------------------------------- */
function getWrestlerMomentum(wrestlerId) {
  const history = typeof getHistory === 'function' ? getHistory() : (JSON.parse(localStorage.getItem('main_event_history') || '[]'));
  const allW = getUnlockedWrestlers();
  const wrestler = allW.find(w => w.id === wrestlerId);
  
  const frozenIds = JSON.parse(localStorage.getItem('ewf_ice_overrides') || '[]');
  if (frozenIds.includes(wrestlerId)) {
    return { status: 'ice', wins: 0, total: 0, streak: 0 };
  }

  if (!wrestler) return { status: 'neutral', wins: 0, total: 0, streak: 0 };

  const wNameUpper = wrestler.name.toUpperCase();
  const completedBouts = [];

  for (const h of history) {
    if (!h || !h.text) continue;
    const textUpper = h.text.toUpperCase();
    const isTrueDecision = textUpper.includes(' DEF. ') || 
                           (h.winnerId && (textUpper.includes('DEF.') || textUpper.includes('VICTORY') || textUpper.includes('WON') || textUpper.includes('WINNER')));

    if (isTrueDecision && (textUpper.includes(wNameUpper) || h.winnerId === wrestlerId)) {
      const isWin = (h.winnerId === wrestlerId);
      completedBouts.push(isWin);
      if (completedBouts.length === 5) break;
    }
  }

  const total = completedBouts.length;
  const wins = completedBouts.filter(Boolean).length;

  let streak = 0;
  for (let b of completedBouts) {
    if (b) streak++;
    else break;
  }

  if (streak >= 3) return { status: 'fire', wins, total, streak };
  if (total >= 4 && wins >= 4) return { status: 'fire', wins, total, streak };

  if (completedBouts.length >= 2 && !completedBouts[0] && !completedBouts[1]) {
    return { status: 'ice', wins, total, streak: 0 };
  }
  if (total >= 3 && wins <= 1) return { status: 'ice', wins, total, streak: 0 };

  return { status: 'neutral', wins, total, streak };
}

// BATCH 33: did this superstar win or lose this history entry? Reads each side of "X def. Y" properly, so tag partners
// count as winners, and a guest referee (or someone who only ran in) doesn't pick up a loss. null = not their match.
function ewfResultFor33(h, id, NAME) {
  if (!h || !h.text) return null;
  const t = String(h.text).toUpperCase();
  if (t.includes('ROYAL RUMBLE WINNER')) return h.winnerId === id ? 'win' : null;
  if (h.type !== 'match') return null;
  const i = t.indexOf(' DEF. ');
  if (i < 0) return null;
  if (Array.isArray(h.pids) && Array.isArray(h.wids)) return h.wids.includes(id) ? 'win' : (h.pids.includes(id) ? 'loss' : null);   // newer entries know exactly who was in it
  const side = s => { const inner = s.match(/\(([^)]*)\)\s*$/); return (inner ? inner[1] : s).trim(); };
  const winS = side(t.slice(0, i)), loseS = side(t.slice(i + 6).split(/ BY | \[| \(TIME| \(REF/)[0]);
  if (h.winnerId === id || winS.includes(NAME)) return 'win';
  return loseS.includes(NAME) ? 'loss' : null;
}
window.ewfResultFor33 = ewfResultFor33;
// BATCH 33: a 5-star classic is a MATCH. Title lines, the briefcase and the crown repeat the same match, so they don't count again.
function ewfIsClassic33(h) {
  if (!h || !(h.rating === 5 || (h.text && h.text.includes('★★★★★')))) return false;
  return / def\. /i.test(h.text || '') || /ROYAL RUMBLE WINNER/i.test(h.text || '');
}
window.ewfIsClassic33 = ewfIsClassic33;

// BATCH 33: a team name from two superstars: PUNK & ROLLINS, but TRIPLE H and STONE COLD keep their whole name ("ROCK & H" was silly)
function ewfTeamName33(a, b) {
  const short = w => { const n = String(w.name).replace(/^The /i, ''), last = n.split(' ').pop(); return last.length < 3 || /^stone cold/i.test(n) ? n : last; };
  return `${short(a)} & ${short(b)}`.toUpperCase();
}
window.ewfTeamName33 = ewfTeamName33;

function getSuperstarConsecutiveLosses(wrestlerId) {
  const history = typeof getHistory === 'function' ? getHistory() : (JSON.parse(localStorage.getItem('main_event_history') || '[]'));
  const wrestler = getWrestlerById(wrestlerId);
  if (!wrestler) return 0;

  const wNameUpper = wrestler.name.toUpperCase();
  let lossStreak = 0;

  for (const h of history) {
    const res = ewfResultFor33(h, wrestlerId, wNameUpper);   // BATCH 33
    if (res === 'win') break;
    if (res === 'loss') lossStreak++;
  }
  return lossStreak;
}

function forceIceMomentum(wrestlerId) {
  try {
    const frozenIds = JSON.parse(localStorage.getItem('ewf_ice_overrides') || '[]');
    if (!frozenIds.includes(wrestlerId)) {
      frozenIds.push(wrestlerId);
      localStorage.setItem('ewf_ice_overrides', JSON.stringify(frozenIds));
    }
  } catch (e) {}
}

function clearIceMomentumOverrides(wrestlerId = null) {
  try {
    if (wrestlerId) {
      let frozenIds = JSON.parse(localStorage.getItem('ewf_ice_overrides') || '[]');
      frozenIds = frozenIds.filter(id => id !== wrestlerId);
      localStorage.setItem('ewf_ice_overrides', JSON.stringify(frozenIds));
    } else {
      localStorage.removeItem('ewf_ice_overrides');
    }
  } catch (e) {}
}

function calculateMomentum(wrestlerId) {
  const data = getWrestlerMomentum(wrestlerId);
  if (data.status === 'fire') return 5;
  if (data.status === 'ice') return 0;
  return 2;
}

function getHeadToHeadRecord(idA, idB) {
  const history = typeof getHistory === 'function' ? getHistory() : JSON.parse(localStorage.getItem('main_event_history') || '[]');
  const wA = getWrestlerById(idA);
  const wB = getWrestlerById(idB);
  const nameA = wA ? wA.name.toUpperCase() : '';
  const nameB = wB ? wB.name.toUpperCase() : '';
  let matchesCount = 0;
  let winsA = 0;
  let winsB = 0;

  history.forEach(h => {
    if (!h || !h.text) return;
    const t = h.text.toUpperCase();
    // BATCH 7 ITEM 13: Only count actual match RESULTS ("X def. Y"). Previously bookings, sanctions,
    // rivalry/storyline wire stories etc. were counted too, so "10 encounters" was really 3 or 4 matches.
    const isMatchResult = h.type === 'match' && !!h.winnerId && t.includes(' DEF. ');
    if (!isMatchResult) return;
    const hasBoth = (nameA && nameB && t.includes(nameA) && t.includes(nameB)) ||
                    (h.winnerId === idA && nameB && t.includes(nameB)) ||
                    (h.winnerId === idB && nameA && t.includes(nameA));
    if (hasBoth) {
      matchesCount++;
      if (h.winnerId === idA) winsA++;
      else if (h.winnerId === idB) winsB++;
      else if (t.includes(`${nameA} DEF.`) || t.includes(`${nameA} WON`)) winsA++;
      else if (t.includes(`${nameB} DEF.`) || t.includes(`${nameB} WON`)) winsB++;
    }
  });

  return { count: matchesCount, winsA, winsB };
}

// BATCH 21 (Nicko): "meetings" for the LOSER LEAVES THE EWF contract. Tag partners on the same side don't
// count, Triple Threats / Fatal 4-Ways / tag matches against each other count as half, singles count as one.
function ewfCareerMeetings(idA, idB) {
  const history = typeof getHistory === 'function' ? getHistory() : JSON.parse(localStorage.getItem('main_event_history') || '[]');
  const wA = getWrestlerById(idA), wB = getWrestlerById(idB);
  const nA = wA ? wA.name.toUpperCase() : '', nB = wB ? wB.name.toUpperCase() : '';
  let n = 0;
  history.forEach(h => {
    if (!h || !h.text || h.type !== 'match' || !h.winnerId) return;
    const t = h.text.toUpperCase();
    if (!t.includes(' DEF. ')) return;
    const isTeam = /TAG MATCH|HANDICAP/.test(t);
    if (Array.isArray(h.pids) && Array.isArray(h.wids)) {
      if (!h.pids.includes(idA) || !h.pids.includes(idB)) return;
      const inA = h.wids.includes(idA), inB = h.wids.includes(idB);
      if (isTeam && inA === inB) return; // same team
      if (!isTeam && inA && inB) return;
      n += h.pids.length <= 2 ? 1 : 0.5;
      return;
    }
    if (!nA || !nB || !t.includes(nA) || !t.includes(nB)) return;
    const [win, lose] = t.split(' DEF. ');
    if (win && lose && ((win.includes(nA) && win.includes(nB)) || (lose.includes(nA) && lose.includes(nB) && isTeam))) return;
    n += (isTeam || (lose || '').includes(' & ')) ? 0.5 : 1;
  });
  return n;
}
window.ewfCareerMeetings = ewfCareerMeetings;
function ewfCareerPairReady(idA, idB) {
  try {
    const pairs = JSON.parse(localStorage.getItem('ewf_career_pairs') || '{}') || {};
    const k = [idA, idB].sort().join('|');
    return pairs[k] === undefined || ewfCareerMeetings(idA, idB) - pairs[k] >= 20;
  } catch (e) { return true; }
}
function ewfMarkCareerPair(idA, idB) {
  try {
    const pairs = JSON.parse(localStorage.getItem('ewf_career_pairs') || '{}') || {};
    pairs[[idA, idB].sort().join('|')] = ewfCareerMeetings(idA, idB);
    localStorage.setItem('ewf_career_pairs', JSON.stringify(pairs));
  } catch (e) {}
}

function getTopContenderId() {
  const titles = getTitleHolders();
  const champs = [titles.whc, titles.ic, titles.hardcore, titles.us, titles.tag1, titles.tag2];
  const allW = getUnlockedWrestlers().filter(w => !getInjuryRecord(w.id) && !champs.includes(w.id));

  // Prioritize active #1 Contender Title Shot Lock holders first
  const activeLocks = getContenderTitleShotLocks();
  const lockedContender = allW.find(w => activeLocks.includes(w.id));
  if (lockedContender) return lockedContender.id;

  let topId = null;
  let maxStreak = -1;
  allW.forEach(w => {
    const data = getWrestlerMomentum(w.id);
    if (data.status === 'fire' && data.streak >= 3 && data.streak > maxStreak) {
      maxStreak = data.streak;
      topId = w.id;
    }
  });
  return topId;
}

function isHofInductee(wrestlerId) {
  try {
    const inducted = JSON.parse(localStorage.getItem('ewf_hof_inductees')) || [];
    return inducted.includes(wrestlerId);
  } catch (e) {
    return false;
  }
}

function logPromoPlay(wrestlerId) {
  try {
    let promos = JSON.parse(localStorage.getItem('ewf_promo_plays')) || {};
    promos[wrestlerId] = (promos[wrestlerId] || 0) + 1;
    localStorage.setItem('ewf_promo_plays', JSON.stringify(promos));
    if (promos[wrestlerId] >= 30) {
      let m = JSON.parse(localStorage.getItem('ewf_milestones')) || {};
      if (!m.fan_favourite) {
        m.fan_favourite = { unlocked: true, firstWrestler: wrestlerId };
        localStorage.setItem('ewf_milestones', JSON.stringify(m));
      }
    }
  } catch (e) {}
}

/* --------------------------------------------------------------------------
   5. UNIVERSE HUB UI & EXECUTIVE DATA BACKUP / RESTORE
   -------------------------------------------------------------------------- */
const EWF_BACKUP_KEYS = [
  'championship_holders', 'championship_defenses', 'custom_alliances', 'ewf_rivalries',
  'mitb_holder', 'kotr_holder', 'ewf_kotr_winner_id', 'ewf_injuries', 'ewf_pending_return_ambush', 'ewf_injury_attackers', 'ewf_week_no', 'ewf_legends_reunited', 'ewf_walkdown_xp',
  'kotr_ic_mandatory', 'rumble_whc_mandatory', 'main_event_history', 'ewf_show_history', 'ewf_milestones',
  'ewf_hof_inductees', 'ewf_gm_profile', 'ewf_unlocked_vault_ids', 'custom_wrestlers',
  'ewf_ice_overrides', 'ewf_promo_plays', 'ewf_last_career_contract_match', 'ewf_career_pairs', 'ewf_roster_order', 'ewf_rules_seen', 'ewf_last_story_match', 'ewf_big_last', 'ewf_debut_shot_given', 'ewf_week_tally', 'ewf_sotw', 'ewf_sotw_pending',
  'ewf_last_media_scrum_match', 'ewf_last_decree_match', 'ewf_uncrowned_king', 'ewf_vault_banished',
  'ewf_acknowledged_levels', 'ewf_last_summit_match', 'ewf_summit_declined', 'ewf_board_grace', 'ewf_tag_loss_streaks', 'ewf_scheduled_story_match', 'ewf_booked_matches', 'ewf_unlock_tease_gong', 'ewf_unlock_tease_kane', 'ewf_unlock_tease_dx', 'ewf_unlock_tease_dx2', 'ewf_dx_reunion', 'ewf_champ_seen', 'ewf_champ_reigns', 'ewf_us_init', 'ewf_us_revealed', 'ewf_seth_arc', 'ewf_rivalry_counts', 'ewf_rivalry_names', 'ewf_rivalry_pending', 'ewf_rivalry_trophies', 'ewf_hof_rivalries',
  'ewf_contender_title_locks', 'ewf_eight_loss_redemption_seen', 'ewf_last_mitb_stalk_match', 'ewf_tutorial_state', 'ewf_personality', 'ewf_custom_shows', 'ewf_commissioner', // BATCH 31: newer keys, so backups include Chyna, Jesse and the rest
      'ewf_chyna', 'ewf_jesse_arrived', 'ewf_belt_choice', 'ewf_bookings_in_show', 'ewf_first_champ', 'ewf_injury_interfered', 'ewf_injury_reveal', 'ewf_last_contract_match', 'ewf_legend_just_teamed', 'ewf_trophies_seen', 'ewf_comm_desk_last'
];

function exportUniverseBackup() {
  try {
    const backupData = {
      app: "ELLIS WRESTLING FEDERATION (EWF)",
      exportDate: new Date().toISOString(),
      keys: {}
    };
    EWF_BACKUP_KEYS.forEach(k => {
      const val = localStorage.getItem(k);
      if (val !== null) backupData.keys[k] = val;
    });

    const jsonStr = JSON.stringify(backupData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateTag = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `ewf_universe_backup_${dateTag}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (err) {
    alert("⚠️ Export failed: " + err.message);
  }
}

function triggerRestoreUniverse() {
  let input = document.getElementById('ewfUniverseRestoreInput');
  if (!input) {
    input = document.createElement('input');
    input.type = 'file';
    input.id = 'ewfUniverseRestoreInput';
    input.accept = '.json,application/json';
    input.style.display = 'none';
    document.body.appendChild(input);

    input.onchange = function(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function(evt) {
        try {
          const parsed = JSON.parse(evt.target.result);
          if (!parsed.keys) throw new Error("Invalid EWF backup file structure.");
          Object.keys(parsed.keys).forEach(k => {
            localStorage.setItem(k, parsed.keys[k]);
          });
          alert("✅ EWF UNIVERSE RESTORED!\n\nAll title reigns, match logs, and roster lineages reinstated.");
          closeUniverseModal();
          if (typeof updateGMHeaderWidget === 'function') updateGMHeaderWidget();
          if (typeof renderGrid === 'function') renderGrid();
        } catch (readErr) {
          alert("⚠️ Failed to restore backup: " + readErr.message);
        }
      };
      reader.readAsText(file);
    };
  }
  input.click();
}

function ensureUniverseBackupUI() {
  const modal = document.getElementById('universeModal');
  if (!modal || document.getElementById('ewfUniverseBackupContainer')) return;
  const content = modal.querySelector('.modal-content') || modal.children[0] || modal;
  
  const box = document.createElement('div');
  box.id = 'ewfUniverseBackupContainer';
  box.style.cssText = `
    display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
    gap: 10px; margin-top: 18px; padding: 12px 16px; background: rgba(10, 12, 20, 0.85);
    border: 1px solid rgba(255, 215, 0, 0.4); border-radius: 6px; width: 100%; box-sizing: border-box;
  `;
  box.innerHTML = `
    <div>
      <div style="font-family:'Russo One', sans-serif; font-size:0.8rem; color:#ffd700; letter-spacing:0.5px;">
        💾 FEDERATION ARCHIVE BACKUP
      </div>
      <div style="font-size:0.68rem; color:#aaa; margin-top:2px;">Back up or restore Ellis's entire universe and history logs.</div>
    </div>
    <div style="display:flex; gap:8px;">
      <button type="button" class="action-btn btn-blue" style="padding:6px 12px; font-size:0.75rem;" onclick="exportUniverseBackup()">
        💾 EXPORT (.JSON)
      </button>
      <button type="button" class="action-btn" style="padding:6px 12px; font-size:0.75rem; background:#222; color:#fff; border-color:#888;" onclick="triggerRestoreUniverse()">
        📂 RESTORE BACKUP
      </button>
    </div>
  `;
  content.appendChild(box);
}

function showUniverseBulletin({ icon = '⚖️', kicker = 'EWF BULLETIN', title = 'NOTICE', body = '', confirmBtn = 'VIEW ➔', tab = 'titles', onConfirm = null }) {
  const modal = document.getElementById('universeBulletinOverlay');
  if (!modal) return;

  const iconEl = document.getElementById('bulletinIcon');
  const kickerEl = document.getElementById('bulletinKicker');
  const titleEl = document.getElementById('bulletinTitle');
  const msgEl = document.getElementById('bulletinMessage');
  const btnEl = document.getElementById('bulletinConfirmBtn');

  if (iconEl) iconEl.innerText = icon;
  if (kickerEl) kickerEl.innerText = kicker.toUpperCase();
  if (titleEl) titleEl.innerText = title.toUpperCase();
  if (msgEl) msgEl.innerText = body;
  if (btnEl) {
    btnEl.innerText = confirmBtn.toUpperCase();
    btnEl.onclick = () => {
      closeUniverseBulletin();
      if (typeof onConfirm === 'function') {
        onConfirm();
      } else {
        openUniverseModal();
        if (tab && typeof switchUniverseTab === 'function') switchUniverseTab(tab);
      }
    };
  }

  try {
    const gavel = new Audio('gavel.mp3');
    gavel.volume = 0.6;
    gavel.play().catch(() => {});
  } catch(e) {}

  modal.style.display = 'flex';
}

function closeUniverseBulletin() {
  const modal = document.getElementById('universeBulletinOverlay');
  if (modal) modal.style.display = 'none';
}

function openUniverseModal() {
  if (typeof turnOffOtherModes === 'function') turnOffOtherModes('');
  if (typeof unlockAchievement === 'function') unlockAchievement('front_office');
  
  const gmLevel = typeof getGMLevel === 'function' ? getGMLevel() : 1;
  const allWrestlers = getUnlockedWrestlers();
  const currentHolders = getTitleHolders();
  const currentMitb = getMitbHolder();
  const alliances = getAlliances();
  const currentAlliance = alliances.length > 0 ? alliances[0] : { p1: '', p2: '', name: '', color: '' };

  const titlesTabBtn = document.getElementById('tabBtnTitles');
  if (titlesTabBtn) {
    if (gmLevel < 2) {
      titlesTabBtn.innerHTML = `🔒 Titles (Lvl 2)`;
      titlesTabBtn.classList.add('tab-locked');
      titlesTabBtn.style.opacity = '0.55';
    } else {
      titlesTabBtn.innerHTML = `Titles`;
      titlesTabBtn.classList.remove('tab-locked');
      titlesTabBtn.style.opacity = '1';
    }
  }

  const injuriesTabBtn = document.getElementById('tabBtnInjuries');
  if (injuriesTabBtn) {
    if (gmLevel < 3) {
      injuriesTabBtn.innerHTML = `🔒 Medical (Lvl 3)`;
      injuriesTabBtn.classList.add('tab-locked');
      injuriesTabBtn.style.opacity = '0.55';
    } else {
      injuriesTabBtn.innerHTML = `Medical Ward`;
      injuriesTabBtn.classList.remove('tab-locked');
      injuriesTabBtn.style.opacity = '1';
    }
  }

  ['whcSelect', 'icSelect', 'hardcoreSelect', 'tag1Select', 'tag2Select', 'mitbSelect', 'alliance1Select', 'alliance2Select', 'newFeudASelect', 'newFeudBSelect'].forEach(selectId => {
    const sel = document.getElementById(selectId);
    if (!sel) return;
    sel.innerHTML = '<option value="">-- Vacant / None --</option>';
    allWrestlers.forEach(w => {
      const opt = document.createElement('option');
      opt.value = w.id;
      opt.innerText = w.name;
      sel.appendChild(opt);
    });

    if (['whcSelect', 'icSelect', 'hardcoreSelect', 'tag1Select', 'tag2Select'].includes(selectId)) {
      sel.disabled = (gmLevel < 2);
    }
  });

  if (document.getElementById('whcSelect')) document.getElementById('whcSelect').value = currentHolders.whc || "";
  if (document.getElementById('icSelect')) document.getElementById('icSelect').value = currentHolders.ic || "";
  if (document.getElementById('hardcoreSelect')) document.getElementById('hardcoreSelect').value = currentHolders.hardcore || "";
  if (document.getElementById('tag1Select')) document.getElementById('tag1Select').value = currentHolders.tag1 || "";
  if (document.getElementById('tag2Select')) document.getElementById('tag2Select').value = currentHolders.tag2 || "";
  if (document.getElementById('mitbSelect')) document.getElementById('mitbSelect').value = currentMitb ? currentMitb.id : "";

  if (document.getElementById('alliance1Select')) document.getElementById('alliance1Select').value = currentAlliance.p1 || "";
  if (document.getElementById('alliance2Select')) document.getElementById('alliance2Select').value = currentAlliance.p2 || "";
  if (document.getElementById('allianceNameInput')) document.getElementById('allianceNameInput').value = currentAlliance.name || "";
  if (document.getElementById('allianceColorSelect')) document.getElementById('allianceColorSelect').value = currentAlliance.color || "";

  renderFeudsListUI();
  renderUniverseInjuriesTab();
  ensureUniverseBackupUI();
  checkEmergencyBoardroomBanner();

  switchUniverseTab(gmLevel >= 2 ? 'titles' : 'feuds');
  setElDisplay('universeModal', 'flex');
}

function switchUniverseTab(tabName) {
  const gmLevel = typeof getGMLevel === 'function' ? getGMLevel() : 1;
  if (tabName === 'titles' && gmLevel < 2) {
    alert("🔒 TITLES ARE LOCKED!\n\nYou can choose your champions once you reach Level 2.");
    tabName = 'feuds';
  }

  if (tabName === 'injuries' && gmLevel < 3) {
    alert("🔒 THE MEDICAL WARD IS LOCKED!\n\nIt opens at Level 3.");
    tabName = 'feuds';
  }

  ['titles', 'alliances', 'feuds', 'injuries'].forEach(t => {
    setElDisplay(`universeTab${t.charAt(0).toUpperCase() + t.slice(1)}`, (t === tabName) ? 'block' : 'none');
    const btn = document.getElementById(`tabBtn${t.charAt(0).toUpperCase() + t.slice(1)}`);
    if (btn) btn.classList.toggle('active', t === tabName);
  });
}

function renderFeudsListUI() {
  const container = document.getElementById('activeFeudsListContainer');
  if (!container) return;
  const rivalries = getRivalries();
  const allWrestlers = getUnlockedWrestlers();
  const getName = id => (allWrestlers.find(w => w && w.id === id) || {}).name || "Unknown";

  if (rivalries.length === 0) {
    container.innerHTML = `<div style="color:#777; font-size:0.85rem; padding:10px; text-align:center;">No active feuds tracked.</div>`;
    return;
  }

  container.innerHTML = rivalries.map((r) => {
    if (!r) return '';
    const heatIcons = r.heat === 1 ? '🔥 Simmering' : (r.heat === 2 ? '🔥🔥 Boiling' : '💀 BLOOD FEUD');
    const isBloodFeud = r.heat === 3;
    const cardClass = isBloodFeud ? 'feud-card blood-feud' : 'feud-card';
    let blowoffBtn = isBloodFeud ? `<button class="action-btn btn-red" style="padding:4px 8px; font-size:0.65rem;" onclick="bookBloodFeudBlowoff('${r.id}')">💀 BOOK THE FINAL SHOWDOWN ➔</button>` : '';

    return `
      <div class="${cardClass}">
        <div>
          <div style="font-family:'Russo One'; font-size:0.85rem; color:#fff;">${getName(r.w1)} vs ${getName(r.w2)}</div>
          <div style="font-size:0.72rem; color:${isBloodFeud ? '#ff0000' : '#ff9999'};">${heatIcons}</div>
        </div>
        <div style="display:flex; gap:6px;">
          ${blowoffBtn}
          <button type="button" class="action-btn btn-red" style="padding:4px 8px; font-size:0.7rem; min-width:80px; flex:none;" onclick="removeRivalry('${r.id}')">Settle</button>
        </div>
      </div>
    `;
  }).join('');
}

function igniteManualFeud() {
  const a = document.getElementById('newFeudASelect').value;
  const b = document.getElementById('newFeudBSelect').value;
  const heat = parseInt(document.getElementById('newFeudHeatSelect').value, 10);
  if (!a || !b || a === b) { alert("Pick two different superstars!"); return; }
  if (!ewfCanFeud(a, b)) { // BATCH 19: one feud at a time
    const nm = id => (getWrestlerById(id) || {}).name || 'Someone';
    const busy = ewfFeudBlocker(a, b) ? a : b, with19 = ewfFeudBlocker(busy, busy === a ? b : a);
    alert(`🔥 ONE FEUD AT A TIME!\n\n${nm(busy)} is already feuding with ${nm(with19)}. Settle that one first (tap SETTLE on their feud).`);
    return;
  }
  if (addOrUpdateRivalry(a, b, "Manual Roster Feud", heat) === false) {
    // BATCH 26: three hot feuds already going (the oldest simmering one makes way, but none is simmering)
    alert("🔥 THREE BIG FEUDS ARE ALREADY RAGING!\n\nSettle one of them first (tap SETTLE on a feud), then start this one.");
    return;
  }
  renderFeudsListUI();
}

function renderUniverseInjuriesTab() {
  const container = document.getElementById('hospitalizedRosterListContainer');
  if (!container) return;
  container.innerHTML = '';

  const injuries = getInjuries();
  if (injuries.length === 0) {
    container.innerHTML = `<div style="color:#00ff66; font-family:'Russo One'; font-size:0.85rem; padding:10px;">✅ All superstars medically cleared — full roster active!</div>`;
  } else {
    const allWrestlers = getUnlockedWrestlers();
    injuries.forEach(inj => {
      const w = allWrestlers.find(x => x.id === inj.id);
      if (!w) return;
      const card = document.createElement('div');
      card.className = 'feud-card';
      card.style.borderColor = '#ff0000';
      card.innerHTML = `
        <div style="display:flex; align-items:center; gap:10px;">
          <img src="${w.image}" style="width:36px; height:36px; border:1px solid #fff; object-fit:cover;" onerror="handleImgError(this, '${w.id}')">
          <div>
            <div style="font-family:'Russo One'; font-size:0.88rem; color:#fff;">${w.name}</div>
            <div style="font-size:0.75rem; color:#ff6666;">${inj.severity.toUpperCase()} INJURY: out for ${inj.remaining} week${inj.remaining === 1 ? '' : 's'}</div>
          </div>
        </div>
        <button class="action-btn btn-red" style="padding:4px 8px; font-size:0.65rem;" onclick="clearInjury('${w.id}'); if (typeof unlockAchievement === 'function') unlockAchievement('medical_ward');">CLEAR ➔</button>
      `;
      container.appendChild(card);
    });
  }

  const banishedIds = getBanishedWrestlerIds();
  let exiledPanel = document.getElementById('exiledSuperstarsPanel');
  if (banishedIds.length === 0) {
    if (exiledPanel) exiledPanel.remove();
    return;
  }

  if (!exiledPanel) {
    exiledPanel = document.createElement('div');
    exiledPanel.id = 'exiledSuperstarsPanel';
    exiledPanel.style.cssText = `
      margin-top: 16px;
      padding-top: 14px;
      border-top: 1px solid rgba(255, 215, 0, 0.35);
      display: flex;
      flex-direction: column;
      gap: 8px;
    `;
    container.parentElement.appendChild(exiledPanel);
  }

  exiledPanel.innerHTML = `
    <div style="font-family:'Russo One', sans-serif; font-size:0.85rem; color:#ffd700; letter-spacing:0.8px;">
      🚫 EXILED SUPERSTARS (BANISHED FROM EWF)
    </div>
  `;

  banishedIds.forEach(bId => {
    const w = getWrestlerById(bId);
    if (!w) return;
    const card = document.createElement('div');
    card.className = 'feud-card';
    card.style.borderColor = '#ffd700';
    card.style.background = 'rgba(20, 16, 10, 0.9)';
    card.innerHTML = `
      <div style="display:flex; align-items:center; gap:10px;">
        <img src="${w.image}" style="width:36px; height:36px; border:1px solid #ffd700; object-fit:cover; filter:grayscale(0.6);" onerror="handleImgError(this, '${w.id}')">
        <div>
          <div style="font-family:'Russo One'; font-size:0.88rem; color:#fff;">${w.name}</div>
          <div style="font-size:0.72rem; color:#ffd700;">EXILED • LOSER LEAVES EWF CLAUSE</div>
        </div>
      </div>
      <button type="button" class="action-btn btn-gold" style="padding:6px 10px; font-size:0.68rem;" onclick="reinstateBanishedWrestler('${w.id}')">✍️ RE-SIGN TO ROSTER</button>
    `;
    exiledPanel.appendChild(card);
  });
}

function closeUniverseModal() { setElDisplay('universeModal', 'none'); }

function saveUniverseModal() {
  const oldHolders = getTitleHolders();
  const allWrestlers = getUnlockedWrestlers();
  const getName = id => (allWrestlers.find(w => w && w.id === id) || {}).name || "Unknown";

  const newHolders = {
    whc: document.getElementById('whcSelect') ? document.getElementById('whcSelect').value : null,
    ic: document.getElementById('icSelect') ? document.getElementById('icSelect').value : null,
    hardcore: document.getElementById('hardcoreSelect') ? document.getElementById('hardcoreSelect').value : null,
    us: document.getElementById('usSelect') ? document.getElementById('usSelect').value : (oldHolders.us || null), // BATCH 20
    tag1: document.getElementById('tag1Select') ? document.getElementById('tag1Select').value : null,
    tag2: document.getElementById('tag2Select') ? document.getElementById('tag2Select').value : null
  };

  const selectedMitbId = document.getElementById('mitbSelect') ? document.getElementById('mitbSelect').value : "";
  if (selectedMitbId) { setMitbHolder(allWrestlers.find(w => w && w.id === selectedMitbId)); } else { setMitbHolder(null); }

  if (newHolders.whc !== oldHolders.whc) {
    if (typeof resetTitleDefense === 'function') resetTitleDefense('whc');
    if (newHolders.whc) {
      if (typeof saveHistoryLog === 'function') saveHistoryLog(`🏆 NEW WHC CHAMPION: ${getName(newHolders.whc).toUpperCase()}`, 'title-change');
    }
  }
  if (newHolders.ic !== oldHolders.ic) {
    if (typeof resetTitleDefense === 'function') resetTitleDefense('ic');
    if (newHolders.ic) {
      if (typeof saveHistoryLog === 'function') saveHistoryLog(`🏆 NEW IC CHAMPION: ${getName(newHolders.ic).toUpperCase()}`, 'title-change');
      if (typeof unlockAchievement === 'function') unlockAchievement('workhorse_heritage');
    }
  }
  if (ewfUsOpen() && (newHolders.us || null) !== (oldHolders.us || null)) { // BATCH 20
    if (typeof resetTitleDefense === 'function') resetTitleDefense('us');
    if (newHolders.us && typeof saveHistoryLog === 'function') saveHistoryLog(`🇺🇸 NEW UNITED STATES CHAMPION: ${getName(newHolders.us).toUpperCase()}`, 'title-change');
  }
  if (newHolders.hardcore !== oldHolders.hardcore) {
    if (typeof resetTitleDefense === 'function') resetTitleDefense('hardcore');
    if (newHolders.hardcore) {
      if (typeof saveHistoryLog === 'function') saveHistoryLog(`💀 NEW HARDCORE CHAMPION: ${getName(newHolders.hardcore).toUpperCase()}`, 'title-change');
      if (typeof unlockAchievement === 'function') unlockAchievement('hardcore_havoc');
    }
  }
  if ((newHolders.tag1 !== oldHolders.tag1) || (newHolders.tag2 !== oldHolders.tag2)) {
    if (typeof resetTitleDefense === 'function') resetTitleDefense('tag');
    if (newHolders.tag1 || newHolders.tag2) {
      if (typeof saveHistoryLog === 'function') saveHistoryLog(`🤝 NEW TAG CHAMPIONS: ${getName(newHolders.tag1)} & ${getName(newHolders.tag2)}`, 'title-change');
      if (typeof unlockAchievement === 'function') unlockAchievement('double_trouble');
    }
  }

  const a1 = document.getElementById('alliance1Select') ? document.getElementById('alliance1Select').value : null;
  const a2 = document.getElementById('alliance2Select') ? document.getElementById('alliance2Select').value : null;
  const aName = document.getElementById('allianceNameInput') ? document.getElementById('allianceNameInput').value : "";
  const aColor = document.getElementById('allianceColorSelect') ? document.getElementById('allianceColorSelect').value : "";

  if (a1 && a2 && a1 !== a2) { saveAlliance(a1, a2, aName, aColor); } 
  // BATCH 18: empty partner boxes no longer wipe EVERY team (Teams tab has its own Break Up button now)

  setTitleHolders(newHolders);
  if (typeof playTitleClinkAudio === 'function') playTitleClinkAudio();
  closeUniverseModal();
  if (typeof renderGrid === 'function') renderGrid();
}

/* --------------------------------------------------------------------------
   6. CINEMATIC CUTSCENE TRILOGY & UNIVERSAL ADDITIONS
   -------------------------------------------------------------------------- */

// --- CUTSCENE 1: "LOSER LEAVES EWF" CAREER CONTRACT (BATCH 6 ITEM 1: 10+ H2H, 5-MATCH COOLDOWN) ---
function canTriggerCareerContract() {
  const profile = typeof getGMProfile === 'function' ? getGMProfile() : { stats: { matches: 0 } };
  const curMatches = (profile && profile.stats && profile.stats.matches) || 0;
  const lastMatch = parseInt(localStorage.getItem('ewf_last_career_contract_match') || '-15', 10);
  return (curMatches - lastMatch) >= 15; // BATCH 21: was 5
}

function openCareerContractModal(wA, wB, feudObj, h2h) {
  closeBloodFeudOverlay();
  let modal = document.getElementById('careerContractCutsceneModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'careerContractCutsceneModal';
    modal.style.cssText = `
      position: fixed; inset: 0; z-index: 2147483647; display: flex; flex-direction: column;
      align-items: center; justify-content: space-between; padding: 25px 30px;
      background: #000 url('career_contract_bg.png') no-repeat center center / cover;
      box-sizing: border-box; overflow: hidden;
    `;
    document.body.appendChild(modal);
  }
  modal.style.zIndex = '2147483647';

  logShowFalloutEvent('cutscene', `💀 CAREER ULTIMATUM: ${wA.name.toUpperCase()} & ${wB.name.toUpperCase()} entered a Loser Leaves EWF contract showdown!`);

  try {
    const audio = new Audio('funeral_toll.mp3');
    audio.play().catch(() => { if (typeof playSubBassBoom === 'function') playSubBassBoom(); });
  } catch(e) {}

  modal.innerHTML = `
    <div style="text-align:center; z-index:10;">
      <div style="font-family:'Russo One', sans-serif; font-size:clamp(1.2rem, 2.4vw, 1.8rem); color:#ff1111; letter-spacing:2px; text-shadow:0 0 20px #ff0000;">
        💀 HIGH-STAKES ULTIMATUM // LOSER LEAVES EWF 💀
      </div>
      <div style="font-family:'Russo One', sans-serif; font-size:0.85rem; color:#ffd700; margin-top:4px;">
        LIFETIME WAR RECORD: ${wA.name.toUpperCase()} (${h2h.winsA} WINS) — ${wB.name.toUpperCase()} (${h2h.winsB} WINS)
      </div>
    </div>

    <div style="position:relative; width:100%; max-width:1200px; height:62vh; display:flex; align-items:flex-end; justify-content:space-between; z-index:5;">
      <div style="width:30%; height:100%; display:flex; flex-direction:column; align-items:center; justify-content:flex-end;">
        <img src="${getWrestlerPosePath(wA)}" style="max-height:85%; object-fit:contain; filter:drop-shadow(0 0 25px rgba(255,0,0,0.8));" onerror="this.src='${wA.image}'">
        <div style="background:#090a14; border:2px solid #ff3333; padding:6px 14px; font-family:'Russo One'; font-size:0.9rem; color:#fff; margin-top:6px; box-shadow:0 0 15px rgba(255,0,0,0.5);">
          ${wA.name.toUpperCase()}
        </div>
      </div>

      <div style="position:relative; width:40%; display:flex; flex-direction:column; align-items:center; justify-content:center;">
        <img src="career_contract_table.png" style="width:100%; max-height:48vh; object-fit:contain; filter:drop-shadow(0 15px 30px rgba(0,0,0,0.95));" alt="Contract Dais">
        <img id="contractTerminatedStamp" src="stamp_terminated.png" style="display:none; position:absolute; top:35%; left:50%; transform:translate(-50%, -50%) rotate(-12deg); width:65%; pointer-events:none; z-index:20; filter:drop-shadow(0 0 15px #ff0000);">
      </div>

      <div style="width:30%; height:100%; display:flex; flex-direction:column; align-items:center; justify-content:flex-end;">
        <img src="${getWrestlerPosePath(wB)}" style="max-height:85%; object-fit:contain; filter:drop-shadow(0 0 25px rgba(0,180,255,0.8));" onerror="this.src='${wB.image}'">
        <div style="background:#090a14; border:2px solid #00b4ff; padding:6px 14px; font-family:'Russo One'; font-size:0.9rem; color:#fff; margin-top:6px; box-shadow:0 0 15px rgba(0,180,255,0.5);">
          ${wB.name.toUpperCase()}
        </div>
      </div>
    </div>

    <div id="contractActionsRow" style="display:flex; flex-wrap:wrap; gap:12px; width:100%; max-width:850px; justify-content:center; z-index:10; margin-bottom:10px;">
      <button class="action-btn btn-red" style="flex:1 1 240px; padding:12px; font-size:0.9rem; font-family:'Russo One'; box-shadow:0 0 25px #ff0000;" onclick="executeCareerContractSign()">
        ⚔️ FIGHT RIGHT NOW ➔
      </button>
      <button class="action-btn btn-gold" style="flex:1 1 240px; padding:12px; font-size:0.9rem; font-family:'Russo One'; box-shadow:0 0 20px #ffd700;" onclick="executeCareerContractSanction()">
        📋 SAVE IT FOR THE NEXT SHOW ➔
      </button>
      <button class="action-btn" style="flex:1 1 100%; padding:10px; font-size:0.82rem; font-family:'Russo One'; background:#1b1d2a; color:#aaa; border-color:#555;" onclick="executeCareerContractRefuse()">
        ❌ REFUSE TERMS (COWARD BACKS DOWN)
      </button>
    </div>
  `;

  modal.style.display = 'flex';
  window.activeStagedFeud = { wrestlerA: wA, wrestlerB: wB, feudObj, h2h };
}

window.executeCareerContractSign = function() {
  if (!window.activeStagedFeud) return;
  const { wrestlerA, wrestlerB, feudObj } = window.activeStagedFeud;
  
  const stamp = document.getElementById('contractTerminatedStamp');
  const btnRow = document.getElementById('contractActionsRow');
  if (stamp) stamp.style.display = 'block';
  if (btnRow) btnRow.style.display = 'none';

  try {
    const pen = new Audio('pen_sign.mp3');
    pen.play().catch(() => {});
    setTimeout(() => {
      const gavel = new Audio('gavel.mp3');
      gavel.play().catch(() => { if (typeof anvilSlamSound !== 'undefined') anvilSlamSound.play().catch(()=>{}); });
    }, 450);
  } catch(e) {}

  if (typeof triggerCameraFlash === 'function') triggerCameraFlash();
  if (typeof playSubBassBoom === 'function') playSubBassBoom();

  const profile = typeof getGMProfile === 'function' ? getGMProfile() : { stats: { matches: 0 } };
  localStorage.setItem('ewf_last_career_contract_match', (profile.stats && profile.stats.matches) || 0);

  if (feudObj) feudObj.careerContractOffered = true;
  logShowFalloutEvent('signing', `✍️ CONTRACT SIGNED: ${wrestlerA.name.toUpperCase()} & ${wrestlerB.name.toUpperCase()} signed the Loser Leaves EWF contract!`);

  setTimeout(() => {
    const modal = document.getElementById('careerContractCutsceneModal');
    if (modal) modal.style.display = 'none';

    activeBookedMatch.isCareerMatch = true;
    proceedBloodFeudToMatch();
  }, 2400);
};

window.executeCareerContractSanction = function() {
  if (!window.activeStagedFeud) return;
  const { wrestlerA, wrestlerB, feudObj } = window.activeStagedFeud;

  const stamp = document.getElementById('contractTerminatedStamp');
  const btnRow = document.getElementById('contractActionsRow');
  if (stamp) stamp.style.display = 'block';
  if (btnRow) btnRow.style.display = 'none';

  try {
    const pen = new Audio('pen_sign.mp3');
    pen.play().catch(() => {});
    setTimeout(() => {
      const gavel = new Audio('gavel.mp3');
      gavel.play().catch(() => { if (typeof anvilSlamSound !== 'undefined') anvilSlamSound.play().catch(()=>{}); });
    }, 450);
  } catch(e) {}

  if (typeof triggerCameraFlash === 'function') triggerCameraFlash();
  if (typeof playSubBassBoom === 'function') playSubBassBoom();

  const profile = typeof getGMProfile === 'function' ? getGMProfile() : { stats: { matches: 0 } };
  localStorage.setItem('ewf_last_career_contract_match', (profile.stats && profile.stats.matches) || 0);

  if (feudObj) feudObj.careerContractOffered = true;

  const scheduledMatch = {
    w1: wrestlerA,
    w2: wrestlerB,
    matchType: (window.ewfSafeMatchType || (t => t))("Hardcore Match"),
    formatKey: "1v1",
    isTitleMatch: false,
    isCareerMatch: true,
    feudStake: "💀 LOSER LEAVES EWF",
    originText: `💀 CAREER TERMINATION: ${wrestlerA.name.toUpperCase()} vs ${wrestlerB.name.toUpperCase()}`
  };
  (window.ewfQueueBooking ? window.ewfQueueBooking(scheduledMatch) : localStorage.setItem('ewf_scheduled_story_match', JSON.stringify(scheduledMatch)));

  if (typeof saveHistoryLog === 'function') {
    saveHistoryLog(`📜 CAREER CONTRACT RATIFIED: ${wrestlerA.name.toUpperCase()} vs ${wrestlerB.name.toUpperCase()} booked for the next show!`, 'feud');
  }
  logShowFalloutEvent('signing', `✍️ CONTRACT RATIFIED: ${wrestlerA.name.toUpperCase()} vs ${wrestlerB.name.toUpperCase()} (Loser Leaves EWF) booked for the next show!`);

  setTimeout(() => {
    const modal = document.getElementById('careerContractCutsceneModal');
    if (modal) modal.style.display = 'none';
    alert(`💀 LOSER LEAVES MATCH BOOKED!\n\n${wrestlerA.name.toUpperCase()} vs ${wrestlerB.name.toUpperCase()} (LOSER LEAVES EWF) is locked as the Main Event for your next broadcast!`);
    if (typeof renderGrid === 'function') renderGrid();
  }, 2400);
};

window.executeCareerContractRefuse = function() {
  if (!window.activeStagedFeud) return;
  const { wrestlerA, wrestlerB, feudObj, h2h } = window.activeStagedFeud;

  let coward = wrestlerB;
  let brave = wrestlerA;
  if (h2h.winsA < h2h.winsB) { coward = wrestlerA; brave = wrestlerB; }
  else if (h2h.winsA === h2h.winsB) {
    const momA = calculateMomentum(wrestlerA.id);
    const momB = calculateMomentum(wrestlerB.id);
    if (momA < momB) { coward = wrestlerA; brave = wrestlerB; }
  }

  forceIceMomentum(coward.id);

  let feuds = getRivalries();
  const fIdx = feuds.findIndex(f => f.id === feudObj.id);
  if (fIdx >= 0) {
    feuds[fIdx].heat = 1;
    saveRivalries(feuds);
  }

  const profile = typeof getGMProfile === 'function' ? getGMProfile() : { stats: { matches: 0 } };
  localStorage.setItem('ewf_last_career_contract_match', (profile.stats && profile.stats.matches) || 0);

  if (typeof saveHistoryLog === 'function') {
    saveHistoryLog(`📜 CONTRACT REFUSED: ${coward.name.toUpperCase()} refused to sign the Career Contract against ${brave.name.toUpperCase()}! Momentum plunged to ICE COLD.`, 'feud');
  }
  logShowFalloutEvent('cutscene', `❌ CONTRACT REFUSED: ${coward.name.toUpperCase()} backed down from ${brave.name.toUpperCase()}'s Career Ultimatum!`);

  const modal = document.getElementById('careerContractCutsceneModal');
  if (modal) modal.style.display = 'none';

  alert(`❌ CONTRACT REFUSED!\n\n${coward.name.toUpperCase()} balked at putting their career on the line! Their momentum has collapsed to ❄️ ICE COLD, and the feud calms down to a simmer.`);
  if (typeof renderGrid === 'function') renderGrid();
};

// BATCH 24: a blood feud can't be fought while either superstar is injured. Marks it to come back when they're fit.
function ewfFeudOnHold(wA, wB, feud) {
  const hurt = [wA, wB].filter(w => w && typeof getInjuryRecord === 'function' && getInjuryRecord(w.id));
  if (!hurt.length) return false;
  try {
    const list = getRivalries();
    const f = feud && list.find(r => r && (r.id === feud.id || ((r.w1 === wA.id && r.w2 === wB.id) || (r.w1 === wB.id && r.w2 === wA.id))));
    if (f && !f.blowoffOnHold) { f.blowoffOnHold = true; saveRivalries(list); }
  } catch (e) {}
  const who = hurt.map(w => w.name).join(' and ');
  try { window.ewfToast && window.ewfToast(`🚑 The ${wA.name} vs ${wB.name} BLOOD FEUD is on hold until ${who} is back from injury!`, 5000); } catch (e) {}
  return true;
}
window.ewfFeudOnHold = ewfFeudOnHold;

function checkBloodFeudActivation(feud) {
  window.activeStagedFeud = { feudObj: feud };
  const allWrestlers = getUnlockedWrestlers();
  const wA = allWrestlers.find(w => w.id === feud.w1);
  const wB = allWrestlers.find(w => w.id === feud.w2);
  if (!wA || !wB) return;

  window.activeStagedFeud.wrestlerA = wA;
  window.activeStagedFeud.wrestlerB = wB;

  logShowFalloutEvent('feud', `💀 BLOOD FEUD ERUPTED: ${wA.name.toUpperCase()} vs ${wB.name.toUpperCase()} can't stand each other any more!`);

  let waited27 = 0, waited33 = 0;
  const showModal = () => {
    // BATCH 27 (Nicko): never during a live match or an entrance (it popped up, with its sound, under a title match)
    try {
      const vm = document.getElementById('videoModal');
      const card = document.getElementById('bookShowCardModal');
      const videoUp = vm && getComputedStyle(vm).display !== 'none' && !(card && getComputedStyle(card).display !== 'none');
      const live = (typeof isMatchInProgressLooping !== 'undefined' && isMatchInProgressLooping) || (videoUp && !window.isMatchPostScreenActive);
      if (live && waited27 < 900) { waited27++; setTimeout(showModal, 2000); return; }
    } catch (e) {}
    // BATCH 24 (Nicko): if one of them got hurt, the blowoff waits until they're both fit again (js/17 brings it back)
    if (ewfFeudOnHold(wA, wB, feud)) {
      if (typeof window.processNextPostMatchEvent === 'function' && window.postMatchEventQueue) window.processNextPostMatchEvent();   // carry on with anything else after the match
      return;
    }
    // BATCH 33: look again right before it opens (a press conference or a promotion may have started while this waited)
    if ((document.querySelector('.ewfp-scene') || (window.ewfUnlockBusy && window.ewfUnlockBusy())) && waited33 < 300) { waited33++; setTimeout(showModal, 1000); return; }
    const modal = document.getElementById('bloodFeudAlertModal');
    const namesEl = document.getElementById('bloodFeudAlertNames');
    if (modal && namesEl) {
      namesEl.innerText = `${wA.name.toUpperCase()} VS ${wB.name.toUpperCase()}`;
      modal.style.setProperty('z-index', '2147483646', 'important');
      modal.style.display = 'flex';
      try {
        if (typeof bloodFeudSound !== 'undefined') {
          bloodFeudSound.currentTime = 0;
          bloodFeudSound.play().catch(() => {});
        }
      } catch (e) {}
    }
  };

  // BATCH 15 ITEM 9: wait until storylines, cutscenes and unlocks have finished
  const whenFree15 = window.ewfWhenScreenFree || (f => f());
  if (window.enqueuePostMatchEvent && window.isMatchPostScreenActive) {
    window.enqueuePostMatchEvent(() => whenFree15(showModal));
  } else {
    whenFree15(showModal);
  }
}

function confirmAlertSettleNow() {
  closeBloodFeudAlertModal();
  if (window.activeStagedFeud && window.activeStagedFeud.wrestlerA && window.activeStagedFeud.wrestlerB) {
    openBloodFeudShowdown(window.activeStagedFeud.wrestlerA, window.activeStagedFeud.wrestlerB, window.activeStagedFeud.feudObj);
  }
}

function closeBloodFeudAlertModal() {
  const modal = document.getElementById('bloodFeudAlertModal');
  if (modal) modal.style.display = 'none';

  if (window.postMatchEventQueue && window.postMatchEventQueue.length > 0 && typeof window.processNextPostMatchEvent === 'function') {
    window.processNextPostMatchEvent();
  }
}

function bookBloodFeudBlowoff(rivId) {
  const rivalries = getRivalries();
  const feud = rivalries.find(r => r && r.id === rivId);
  if (!feud) return;

  const allWrestlers = getUnlockedWrestlers();
  const pA = allWrestlers.find(w => w.id === feud.w1);
  const pB = allWrestlers.find(w => w.id === feud.w2);
  if (!pA || !pB) return;

  closeUniverseModal();
  openBloodFeudShowdown(pA, pB, feud);
}

// BATCH 6 ITEM 1: REQUIRE 10+ H2H ENCOUNTERS BEFORE INTERCEPTING WITH CAREER CONTRACT
function openBloodFeudShowdown(wrestlerA, wrestlerB, feudObj = null) {
  if (wrestlerA && wrestlerB && ewfFeudOnHold(wrestlerA, wrestlerB, feudObj)) return;   // BATCH 24
  const h2h = getHeadToHeadRecord(wrestlerA.id, wrestlerB.id);

  // BATCH 21: 15 real meetings (was 10), and the same pair only again after 20 more meetings
  if (ewfCareerMeetings(wrestlerA.id, wrestlerB.id) >= 15 && canTriggerCareerContract() && ewfCareerPairReady(wrestlerA.id, wrestlerB.id) && !(feudObj && feudObj.careerContractOffered)) {
    ewfMarkCareerPair(wrestlerA.id, wrestlerB.id);
    openCareerContractModal(wrestlerA, wrestlerB, feudObj, h2h);
    return;
  }

  const overlay = document.getElementById('bloodFeudOverlay');
  if (!overlay || !wrestlerA || !wrestlerB) return;

  window.activeStagedFeud = { wrestlerA, wrestlerB, feudObj };

  if (!window.isMatchPostScreenActive) {
    if (typeof stopBGMForAction === 'function') stopBGMForAction();
    else if (typeof pauseBGM === 'function') pauseBGM();
  }

  const leftImg = document.getElementById('feudLeftImg');
  const rightImg = document.getElementById('feudRightImg');
  const leftName = document.getElementById('feudLeftName');
  const rightName = document.getElementById('feudRightName');
  const desc = document.getElementById('feudDescText');
  
  // BATCH 19: skip our own SAVE IT button, otherwise the second time this opens it becomes buttons[1] and
  // gets relabelled FIGHT IT OUT (two FIGHT IT OUT buttons, one of which actually saved it for later)
  const buttons = [...overlay.querySelectorAll('button')].filter(b => b.id !== 'bloodFeudSanctionNextShowBtn');
  if (buttons.length >= 2) {
    const btnParent = buttons[0].parentElement;
    if (btnParent) {
      btnParent.style.flexWrap = 'wrap';
      btnParent.style.gap = '10px';
    }

    buttons[0].className = "action-btn";
    buttons[0].style.cssText = "background: rgba(20,20,30,0.85); color: #fff; border-color: #555; box-shadow: 0 4px 12px rgba(0,0,0,0.7); flex: 1 1 200px;";
    buttons[0].innerHTML = "💀 SETTLE RIVALRY & ARCHIVE SCORE";
    
    let sanctionBtn = document.getElementById('bloodFeudSanctionNextShowBtn');
    if (!sanctionBtn && btnParent) {
      sanctionBtn = document.createElement('button');
      sanctionBtn.id = 'bloodFeudSanctionNextShowBtn';
      sanctionBtn.type = 'button';
      btnParent.insertBefore(sanctionBtn, buttons[1]);
    }
    if (sanctionBtn) {
      sanctionBtn.className = "action-btn btn-gold";
      sanctionBtn.style.cssText = "box-shadow: 0 0 18px rgba(255, 215, 0, 0.6); font-size: 0.9rem; font-weight: bold; flex: 1 1 220px;";
      sanctionBtn.innerHTML = "📋 SAVE IT FOR THE NEXT SHOW ➔";
      sanctionBtn.onclick = () => window.sanctionBloodFeudForNextBroadcast();
    }

    buttons[1].className = "action-btn btn-red";
    buttons[1].style.cssText = "box-shadow: 0 0 20px #ff0000; font-size: 0.95rem; font-weight: bold; flex: 1 1 220px;";
    buttons[1].innerHTML = "🩸 FIGHT IT OUT ➔";
  }

  if (leftName) leftName.innerText = wrestlerA.name.toUpperCase();
  if (rightName) rightName.innerText = wrestlerB.name.toUpperCase();

  if (leftImg) {
    leftImg.src = getWrestlerPosePath(wrestlerA);
    leftImg.onerror = () => { leftImg.src = wrestlerA.image; };
  }
  if (rightImg) {
    rightImg.src = getWrestlerPosePath(wrestlerB);
    rightImg.onerror = () => { rightImg.src = wrestlerB.image; };
  }

  if (desc) {
    desc.innerHTML = `<strong>${wrestlerA.name}</strong> and <strong>${wrestlerB.name}</strong> ${h2h.count > 1 ? `have fought ${h2h.count} times and it's still not settled!` : (h2h.count === 1 ? `have fought once and it's still not settled!` : `have never even had a proper match, but they can't stand each other!`)} Finish it once and for all to earn <strong>Grudge Settler (+250 XP)</strong>.`;
  }

  overlay.style.setProperty('z-index', '2147483646', 'important');
  overlay.style.display = 'flex';

  try {
    bloodFeudSound.currentTime = 0;
    bloodFeudSound.play().catch(() => {});
    if (typeof playSubBassBoom === 'function') playSubBassBoom();
  } catch (e) {}
}

window.sanctionBloodFeudForNextBroadcast = function() {
  if (!window.activeStagedFeud) return;
  const { wrestlerA, wrestlerB } = window.activeStagedFeud;
  if (!wrestlerA || !wrestlerB) return;

  const violentStipulations = ['Last Man Standing', 'Hardcore Match'];
  const gmLevel = typeof getGMLevel === 'function' ? getGMLevel() : 1;
  if (typeof isMatchTypeLocked === 'function' && !isMatchTypeLocked('Ambulance Match').locked) violentStipulations.push('Ambulance Match');
  const stip = (window.ewfSafeMatchType || (t => t))(violentStipulations[Math.floor(Math.random() * violentStipulations.length)]); // BATCH 16 ITEM 25

  const scheduledMatch = {
    w1: wrestlerA,
    w2: wrestlerB,
    matchType: stip,
    formatKey: "1v1",
    isTitleMatch: false,
    isCareerMatch: false,
    isBloodFeudBlowoff: true,
    feudStake: `💀 BLOOD FEUD BLOWOFF (${stip.toUpperCase()})`,
    originText: `💀 BLOOD FEUD BLOWOFF: ${wrestlerA.name.toUpperCase()} vs ${wrestlerB.name.toUpperCase()} [${stip.toUpperCase()}]`
  };

  (window.ewfQueueBooking ? window.ewfQueueBooking(scheduledMatch) : localStorage.setItem('ewf_scheduled_story_match', JSON.stringify(scheduledMatch)));

  if (typeof saveHistoryLog === 'function') {
    saveHistoryLog(`📋 BLOOD FEUD BOOKED: ${wrestlerA.name.toUpperCase()} vs ${wrestlerB.name.toUpperCase()} [${stip.toUpperCase()}] locked in for the Next Broadcast!`, 'feud');
  }

  closeBloodFeudOverlay();

  alert(`📋 BLOOD FEUD MATCH BOOKED!\n\n${wrestlerA.name.toUpperCase()} vs ${wrestlerB.name.toUpperCase()} (${stip.toUpperCase()}) is locked in as the Main Event for your next broadcast!`);

  if (typeof renderGrid === 'function') renderGrid();
};

function closeBloodFeudOverlay() {
  const overlay = document.getElementById('bloodFeudOverlay');
  if (overlay) overlay.style.display = 'none';

  try {
    bloodFeudSound.pause();
    bloodFeudSound.currentTime = 0;
  } catch (e) {}

  window.activeStagedFeud = null;
  if (!window.isMatchPostScreenActive && typeof resumeBGM === 'function') resumeBGM();
}

function confirmSettleBloodFeud() {
  if (!window.activeStagedFeud) return;
  const { wrestlerA, wrestlerB } = window.activeStagedFeud;

  let feuds = getRivalries();
  feuds = feuds.filter(f => {
    const isPair = (f.w1 === wrestlerA.id && f.w2 === wrestlerB.id) || 
                   (f.w1 === wrestlerB.id && f.w2 === wrestlerA.id);
    return !isPair;
  });
  saveRivalries(feuds);

  if (typeof saveHistoryLog === 'function') {
    saveHistoryLog(`💀 BLOOD FEUD SETTLED: The war between ${wrestlerA.name.toUpperCase()} and ${wrestlerB.name.toUpperCase()} has concluded!`, 'match');
  }
  logShowFalloutEvent('feud', `💀 BLOOD FEUD SETTLED: The war between ${wrestlerA.name.toUpperCase()} and ${wrestlerB.name.toUpperCase()} concluded!`);

  closeBloodFeudOverlay();   // BATCH 33: Grudge Settler is for WINNING the showdown (js/5), not for calling it off
  
  const loser = Math.random() > 0.5 ? wrestlerA : wrestlerB;
  forceIceMomentum(loser.id);

  showFeudSettlementScreen(wrestlerA, wrestlerB, loser);
}

function showFeudSettlementScreen(wA, wB, loser) {
  let modal = document.getElementById('feudSettlementModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'feudSettlementModal';
    modal.style.cssText = `
      position: fixed; inset: 0; background: radial-gradient(circle at center, #3a0000 0%, #050000 100%);
      z-index: 2147483647; display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: 20px; text-align: center; color: #fff; font-family: 'Russo One', sans-serif;
    `;
    document.body.appendChild(modal);
  }
  modal.style.zIndex = '2147483647';

  modal.innerHTML = `
    <div style="font-size:4rem; margin-bottom:10px; filter:drop-shadow(0 0 20px #ff0000);">💀</div>
    <h2 style="color:#ff3333; font-size:2.4rem; letter-spacing:2px; margin-bottom:10px; text-shadow:0 0 15px #ff0000;">BLOOD FEUD ARCHIVED</h2>
    <div style="font-size:1.1rem; max-width:600px; color:#ddd; line-height:1.4; margin-bottom:30px;">
      The war between <strong>${wA.name.toUpperCase()}</strong> and <strong>${wB.name.toUpperCase()}</strong> has officially been settled and sealed in federation history.
    </div>
    
    <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:35px; background:rgba(0,0,0,0.4); padding:15px 30px; border-radius:8px; border:1px solid #555;">
      <div style="color:#ffd700; font-size:0.9rem;">Milestone Unlocked: Grudge Settler (+250 XP)</div>
      <div style="color:#00e5ff; font-size:0.9rem;">❄️ ${loser.name.toUpperCase()} suffers massive loss of momentum (ICE COLD)</div>
    </div>
    
    <button class="action-btn" style="background:#ff3333; color:#fff; border:2px solid #ff0000; box-shadow:0 0 15px #ff0000; flex:none; width:auto; min-width:280px; max-width:none; padding:14px 34px;" onclick="closeFeudSettlementScreen()">
      RETURN TO HEADQUARTERS ➔
    </button>
  `;
  
  modal.style.display = 'flex';
  
  try {
    if (typeof playSubBassBoom === 'function') playSubBassBoom();
    const anvil = typeof anvilSlamSound !== 'undefined' ? anvilSlamSound : new Audio('anvil.mp3');
    anvil.currentTime = 0;
    anvil.play().catch(()=>{});
  } catch(e){}
}

window.closeFeudSettlementScreen = function() {
  const modal = document.getElementById('feudSettlementModal');
  if (modal) modal.style.display = 'none';
  if (typeof renderGrid === 'function') renderGrid();
};

function proceedBloodFeudToMatch() {
  if (!window.activeStagedFeud) return;
  const { wrestlerA, wrestlerB } = window.activeStagedFeud;
  closeBloodFeudOverlay();

  const violentStipulations = ['Last Man Standing', 'Hardcore Match'];
  const gmLevel = typeof getGMLevel === 'function' ? getGMLevel() : 1;
  if (typeof isMatchTypeLocked === 'function' && !isMatchTypeLocked('Ambulance Match').locked) violentStipulations.push('Ambulance Match');

  const stip = (window.ewfSafeMatchType || (t => t))(violentStipulations[Math.floor(Math.random() * violentStipulations.length)]); // BATCH 16 ITEM 25

  // BATCH 7 ITEM 16: during a show, add the blowoff to tonight's card instead of wiping the show
  if (window.activeShowSession && typeof window.queueCutsceneBoutIntoShow === 'function') {
    const isCareer = !!(activeBookedMatch && activeBookedMatch.isCareerMatch);
    if (activeBookedMatch) activeBookedMatch.isCareerMatch = false;
    if (window.queueCutsceneBoutIntoShow({ participants: [wrestlerA, wrestlerB], matchType: stip, isCareerMatch: isCareer, isBloodFeudBlowoff: true,
          feudStake: isCareer ? '💀 LOSER LEAVES EWF' : '💀 BLOOD FEUD BLOWOFF' })) return;
  }

  // BATCH 7 ITEM 17: openMatchEngine() resets the booking, which wiped the Loser Leaves flag, so the
  // loser never actually left. Remember it and put it back.
  const keepCareerFlag = !!(activeBookedMatch && activeBookedMatch.isCareerMatch);
  if (typeof openMatchEngine === 'function') openMatchEngine();
  activeBookedMatch.isCareerMatch = keepCareerFlag;

  activeBookedMatch.showKey = "raw";
  activeBookedMatch.matchType = stip;
  activeBookedMatch.formatKey = "1v1";
  activeBookedMatch.formatCount = 2;
  activeBookedMatch.participants = [wrestlerA, wrestlerB];
  pickedReferee = null;

  isBloodFeudBlowoff = true;
  quickMatchQueue = [...activeBookedMatch.participants];

  if (typeof navGoToStep === 'function') navGoToStep(6);
  const matchTypeEl = document.getElementById('qmMatchType');
  if (matchTypeEl) {
    const careerHeader = activeBookedMatch.isCareerMatch ? 'LOSER LEAVES EWF: ' : 'BLOOD FEUD: ';
    matchTypeEl.innerHTML = `<span style="color:#ff0000; text-shadow:0 0 10px #ff0000;">💀 ${careerHeader}${stip.toUpperCase()}</span>`;
  }

  const listContainer = document.getElementById('qmWrestlersList');
  if (listContainer) {
    listContainer.innerHTML = `
      <div class="vs-wrestler"><img src="${wrestlerA.image}"><div>${wrestlerA.name}</div></div>
      <div class="vs-divider">VS</div>
      <div class="vs-wrestler"><img src="${wrestlerB.image}"><div>${wrestlerB.name}</div></div>
    `;
  }
  setElDisplay('qmButtons', 'flex');
}

// --- CUTSCENE 2: POST-SHOW MEDIA SCRUM ---
function getTagTeamStreakKey(p1Id, p2Id) {
  const ids = [p1Id, p2Id].sort();
  return `tag_streak_${ids[0]}_${ids[1]}`;
}

window.recordTagTeamResult = function(partnerAId, partnerBId, isWin, matchSummary = {}) {
  try {
    let streaks = JSON.parse(localStorage.getItem('ewf_tag_loss_streaks') || '{}');
    const key = getTagTeamStreakKey(partnerAId, partnerBId);

    if (isWin) {
      streaks[key] = 0;
      localStorage.setItem('ewf_tag_loss_streaks', JSON.stringify(streaks));
      return false;
    }

    const currentLosses = (streaks[key] || 0) + 1;
    streaks[key] = currentLosses;
    localStorage.setItem('ewf_tag_loss_streaks', JSON.stringify(streaks));

    if (currentLosses >= 2) {
      streaks[key] = 0;
      localStorage.setItem('ewf_tag_loss_streaks', JSON.stringify(streaks));
      const wA = getWrestlerById(partnerAId);
      const wB = getWrestlerById(partnerBId);
      if (wA && wB) {
        if (window.activeShowSession) {
          window.pendingMediaScrum = { partnerA: wA, partnerB: wB, matchSummary };
          logShowFalloutEvent('cutscene', `🎙️ PRESS INQUISITION QUEUED: ${wA.name.toUpperCase()} & ${wB.name.toUpperCase()} summoned to Post-Show Media Scrum!`);
          return true;
        }
        window.openMediaScrumModal(wA, wB, matchSummary);
        return true;
      }
    }
  } catch (e) {}
  return false;
};

window.openMediaScrumModal = function(partnerA, partnerB, matchSummary) {
  let modal = document.getElementById('mediaScrumCutsceneModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'mediaScrumCutsceneModal';
    modal.style.cssText = `
      position: fixed; inset: 0; z-index: 9999999; display: flex; flex-direction: column;
      align-items: center; justify-content: space-between; padding: 25px 30px;
      background: #000 url('media_scrum_bg.png') no-repeat center center / cover;
      box-sizing: border-box; overflow: hidden;
    `;
    document.body.appendChild(modal);
  }

  let scrumAudio = null;
  try {
    scrumAudio = new Audio('press_room.mp3');
    scrumAudio.loop = true;
    scrumAudio.play().catch(() => {});
  } catch(e) {}

  modal.innerHTML = `
    <div style="text-align:center; z-index:10;">
      <div style="font-family:'Russo One', sans-serif; font-size:clamp(1.2rem, 2.2vw, 1.8rem); color:#00e5ff; letter-spacing:2px; text-shadow:0 0 15px rgba(0,229,255,0.7);">
        🎙️ POST-SHOW MEDIA SCRUM // PRESS TRIBUNAL 🎙️
      </div>
      <div style="font-family:'Russo One', sans-serif; font-size:0.85rem; color:#ffd700; margin-top:4px;">
        PRESS ROOM TRANSCRIPT: 2 CONSECUTIVE LOSSES TRIGGER LOCKER ROOM INQUISITION
      </div>
    </div>

    <div style="position:relative; width:100%; max-width:1200px; height:60vh; display:flex; align-items:flex-end; justify-content:space-between; z-index:5;">
      <div style="width:30%; height:100%; display:flex; flex-direction:column; align-items:center; justify-content:flex-end;">
        <img src="${getWrestlerPosePath(partnerA)}" style="max-height:85%; object-fit:contain; filter:drop-shadow(0 0 25px rgba(255,80,0,0.8));" onerror="this.src='${partnerA.image}'">
        <div style="background:#090a14; border:2px solid #ff5500; padding:6px 14px; font-family:'Russo One'; font-size:0.88rem; color:#fff; margin-top:6px;">
          ${partnerA.name.toUpperCase()} (FRUSTRATED)
        </div>
      </div>

      <div style="position:relative; width:40%; display:flex; flex-direction:column; align-items:center; justify-content:center;">
        <img src="media_scrum_table.png" style="width:100%; max-height:48vh; object-fit:contain; filter:drop-shadow(0 15px 30px rgba(0,0,0,0.9));" alt="Media Dais">
        <img id="mediaShatteredStamp" src="stamp_shattered.png" style="display:none; position:absolute; top:40%; left:50%; transform:translate(-50%, -50%); width:80%; aspect-ratio:3/2; object-fit:contain; pointer-events:none; z-index:20; filter:drop-shadow(0 0 20px #ff0000);">
      </div>

      <div style="width:30%; height:100%; display:flex; flex-direction:column; align-items:center; justify-content:flex-end;">
        <img src="${getWrestlerPosePath(partnerB)}" style="max-height:85%; object-fit:contain; filter:drop-shadow(0 0 25px rgba(0,229,255,0.7));" onerror="this.src='${partnerB.image}'">
        <div style="background:#090a14; border:2px solid #00e5ff; padding:6px 14px; font-family:'Russo One'; font-size:0.88rem; color:#fff; margin-top:6px;">
          ${partnerB.name.toUpperCase()} (DEFEATED)
        </div>
      </div>
    </div>

    <div id="mediaScrumActionsRow" style="display:flex; gap:16px; width:100%; max-width:850px; justify-content:center; z-index:10; margin-bottom:10px;">
      <button class="action-btn btn-blue" style="flex:1; padding:12px; font-size:0.9rem; font-family:'Russo One';" onclick="resolveMediaScrumSolidarity('${partnerA.id}', '${partnerB.id}')">
        🎙️ UNITED FRONT (BACK YOUR PARTNER)
      </button>
      <button class="action-btn btn-red" style="flex:1; padding:12px; font-size:0.9rem; font-family:'Russo One'; box-shadow:0 0 20px #ff0000;" onclick="resolveMediaScrumPipebomb('${partnerA.id}', '${partnerB.id}')">
        💥 DROP PIPEBOMB (THROW UNDER BUS)
      </button>
    </div>
  `;

  modal.style.display = 'flex';
  window.activeMediaScrumAudio = scrumAudio;
};

window.resolveMediaScrumSolidarity = function(p1Id, p2Id) {
  if (window.activeMediaScrumAudio) { window.activeMediaScrumAudio.pause(); window.activeMediaScrumAudio = null; }
  clearIceMomentumOverrides(p2Id);

  const w1 = getWrestlerById(p1Id);
  const w2 = getWrestlerById(p2Id);
  if (typeof addXP === 'function') addXP(50, "Locker Room Unity");
  if (typeof saveHistoryLog === 'function') {
    saveHistoryLog(`🎙️ MEDIA SCRUM: ${w1.name.toUpperCase()} defended ${w2.name.toUpperCase()} to reporters! Tag alliance preserved.`, 'feud');
  }

  const profile = typeof getGMProfile === 'function' ? getGMProfile() : { stats: { matches: 0 } };
  localStorage.setItem('ewf_last_media_scrum_match', (profile.stats && profile.stats.matches) || 0);   // BATCH 25: was the Career Contract's key, so the scrum could come straight back

  const modal = document.getElementById('mediaScrumCutsceneModal');
  if (modal) modal.style.display = 'none';
  if (typeof closeVideoModal === 'function') closeVideoModal();
};

window.resolveMediaScrumPipebomb = function(p1Id, p2Id) {
  if (window.activeMediaScrumAudio) { window.activeMediaScrumAudio.pause(); window.activeMediaScrumAudio = null; }
  
  const stamp = document.getElementById('mediaShatteredStamp');
  const btnRow = document.getElementById('mediaScrumActionsRow');
  if (stamp) stamp.style.display = 'block';
  if (btnRow) btnRow.style.display = 'none';

  if (typeof triggerCameraFlash === 'function') triggerCameraFlash();
  if (typeof playSubBassBoom === 'function') playSubBassBoom();
  try {
    const audio = new Audio('table.mp3');
    audio.play().catch(() => {});
  } catch(e) {}

  disbandAlliance(p1Id, p2Id);
  addOrUpdateRivalry(p1Id, p2Id, "Press Scrum Fallout", 2);

  const w1 = getWrestlerById(p1Id);
  const w2 = getWrestlerById(p2Id);
  if (typeof addXP === 'function') addXP(150, "Broadcast Controversy");
  if (typeof saveHistoryLog === 'function') {
    saveHistoryLog(`💥 ALLIANCE SHATTERED: ${w1.name.toUpperCase()} cut a scathing pipebomb on ${w2.name.toUpperCase()} at the post-show press scrum!`, 'feud');
  }

  const profile = typeof getGMProfile === 'function' ? getGMProfile() : { stats: { matches: 0 } };
  localStorage.setItem('ewf_last_media_scrum_match', (profile.stats && profile.stats.matches) || 0);

  setTimeout(() => {
    const modal = document.getElementById('mediaScrumCutsceneModal');
    if (modal) modal.style.display = 'none';
    if (typeof closeVideoModal === 'function') closeVideoModal();
  }, 2500);
};

// --- CUTSCENE 3: EMERGENCY BOARDROOM TITLE DECREE ---
function checkEmergencyBoardroomBanner() {
  const titles = getTitleHolders();
  const injuries = getInjuries();
  const titleList = [
    { code: 'whc', name: 'World Heavyweight Championship', id: titles.whc, img: 'whc.png' },
    { code: 'ic', name: 'Intercontinental Championship', id: titles.ic, img: 'ic_title.png' },
    { code: 'hardcore', name: 'Hardcore Championship', id: titles.hardcore, img: 'hardcore.png' },
    ...(ewfUsOpen() ? [{ code: 'us', name: 'United States Championship', id: titles.us, img: ewfUsImg(titles.us) }] : []) // BATCH 20
  ];

  for (let t of titleList) {
    if (t.id) {
      const inj = injuries.find(i => i.id === t.id && i.severity === 'major');
      if (inj) {
        showBoardroomDecreePrompt(t.id, t.code, t.name, t.img, `Major Medical Trauma (${inj.remaining} Week${inj.remaining === 1 ? '' : 's'})`);
        return;
      }
    }
  }
  // BATCH 33: nobody's hurt any more, so take the old banner down (its button could strip someone who'd already lost the belt)
  const old33 = document.getElementById('boardroomAlertPromptBar');
  if (old33) old33.remove();
}

function showBoardroomDecreePrompt(champId, titleCode, titleName, titleImg, reason) {
  let bar = document.getElementById('boardroomAlertPromptBar');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'boardroomAlertPromptBar';
    bar.style.cssText = `
      width: 100%; background: linear-gradient(90deg, #800000, #ff0000); color: #fff;
      padding: 10px 14px; display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 12px; border-radius: 4px; box-shadow: 0 0 15px rgba(255,0,0,0.5);
      font-family: 'Russo One', sans-serif; font-size: 0.82rem;
    `;
    const tabTitles = document.getElementById('universeTabTitles');
    if (tabTitles) tabTitles.insertBefore(bar, tabTitles.firstChild);
  }

  const champ = getWrestlerById(champId);
  bar.innerHTML = `
    <span>⚖️ EMERGENCY DECREE: ${champ ? champ.name.toUpperCase() : 'CHAMPION'} UNFIT TO DEFEND ${titleName.toUpperCase()}!</span>
    <button class="action-btn" style="background:#fff; color:#900; font-size:0.75rem; padding:4px 10px;" onclick="openBoardroomDecreeModal('${champId}', '${titleCode}', '${reason}')">
      CONVENE BOARD ➔
    </button>
  `;
}

window.openBoardroomDecreeModal = function(champId, titleCode, reason = 'Title Inactivity') {
  closeUniverseModal();
  let modal = document.getElementById('boardroomDecreeCutsceneModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'boardroomDecreeCutsceneModal';
    modal.style.cssText = `
      position: fixed; inset: 0; z-index: 9999999; display: flex; flex-direction: column;
      align-items: center; justify-content: space-between; padding: 25px 30px;
      background: #000 url('boardroom_decree_bg.png') no-repeat center center / cover;
      box-sizing: border-box; overflow: hidden;
    `;
    document.body.appendChild(modal);
  }

  const champ = getWrestlerById(champId);
  const titles = [
    { code: 'whc', name: 'World Heavyweight Championship', img: 'whc.png' },
    { code: 'ic', name: 'Intercontinental Championship', img: 'ic_title.png' },
    { code: 'hardcore', name: 'Hardcore Championship', img: 'hardcore.png' },
    ...(ewfUsOpen() ? [{ code: 'us', name: 'United States Championship', img: 'us_title.png' }] : []), // BATCH 20
    { code: 'tag', name: 'World Tag Team Championship', img: 'tag_title.png' }
  ];
  const tObj = titles.find(t => t.code === titleCode) || titles[0];

  modal.innerHTML = `
    <div style="text-align:center; z-index:10;">
      <div style="font-family:'Russo One', sans-serif; font-size:clamp(1.2rem, 2.2vw, 1.8rem); color:#ffd700; letter-spacing:2px; text-shadow:0 0 15px rgba(255,215,0,0.6);">
        ⚖️ EMERGENCY BOARDROOM MEETING: WHAT HAPPENS TO THE TITLE? ⚖️
      </div>
      <div style="font-family:'Russo One', sans-serif; font-size:0.85rem; color:#ff6666; margin-top:4px;">
        OFFICIAL SUMMONS: ${champ ? champ.name.toUpperCase() : 'CHAMPION'} (${reason.toUpperCase()})
      </div>
    </div>

    <div style="position:relative; width:100%; max-width:1100px; height:62vh; display:flex; align-items:flex-end; justify-content:space-around; z-index:5;">
      <div style="position:relative; width:45%; height:100%; display:flex; flex-direction:column; align-items:center; justify-content:flex-end;">
        <img src="title_pedestal.png" style="max-height:55vh; object-fit:contain; filter:drop-shadow(0 15px 30px rgba(0,0,0,0.95));" alt="Pedestal">
        <img src="${tObj.img}" style="position:absolute; top:20%; left:50%; transform:translate(-50%, -50%); max-height:18vh; object-fit:contain; filter:drop-shadow(0 0 18px #ffd700);" alt="${tObj.name}">
        <img id="boardroomVacatedStamp" src="stamp_vacated.png" style="display:none; position:absolute; top:28%; left:50%; transform:translate(-50%, -50%); width:65%; pointer-events:none; z-index:20; filter:drop-shadow(0 0 20px #ff0000);">
      </div>

      <div style="width:38%; height:100%; display:flex; flex-direction:column; align-items:center; justify-content:flex-end;">
        <img src="${getWrestlerPosePath(champ)}" style="max-height:85%; object-fit:contain; filter:grayscale(0.5) brightness(0.7) drop-shadow(0 0 25px rgba(255,0,0,0.5));" onerror="this.src='${champ.image}'">
        <div style="background:#090a14; border:2px solid #ffd700; padding:6px 14px; font-family:'Russo One'; font-size:0.9rem; color:#fff; margin-top:6px;">
          ${champ ? champ.name.toUpperCase() : 'CHAMPION'} (INJURED)
        </div>
      </div>
    </div>

    <div id="boardroomActionsRow" style="display:flex; gap:16px; width:100%; max-width:850px; justify-content:center; z-index:10; margin-bottom:10px;">
      <button class="action-btn btn-red" style="flex:1; padding:12px; font-size:0.9rem; font-family:'Russo One'; box-shadow:0 0 20px #ff0000;" onclick="executeBoardroomStripTitle('${champ.id}', '${titleCode}', '${tObj.name}')">
        ⚖️ STRIKE GAVEL: STRIP & VACATE GOLD
      </button>
      <button class="action-btn btn-blue" style="flex:1; padding:12px; font-size:0.9rem; font-family:'Russo One';" onclick="executeBoardroomGrantGrace('${champ.id}')">
        ⏳ GRANT 2-MATCH MEDICAL GRACE
      </button>
    </div>
  `;

  modal.style.display = 'flex';
};

window.executeBoardroomStripTitle = function(champId, titleCode, titleName, quiet) {   // BATCH 25: quiet = the new scene shows the VACATED stamp itself
  const stamp = document.getElementById('boardroomVacatedStamp');
  const btnRow = document.getElementById('boardroomActionsRow');
  if (stamp) stamp.style.display = 'block';
  if (btnRow) btnRow.style.display = 'none';

  try {
    const gavel = new Audio('gavel.mp3');
    gavel.play().catch(() => { if (typeof anvilSlamSound !== 'undefined') anvilSlamSound.play().catch(()=>{}); });
  } catch(e) {}

  if (typeof triggerCameraFlash === 'function') triggerCameraFlash();
  if (typeof playSubBassBoom === 'function') playSubBassBoom();

  const holders = getTitleHolders();
  // BATCH 33: only ever strip the superstar who really holds it
  if (titleCode === 'tag') {
    if (![holders.tag1, holders.tag2].includes(champId)) return;
    holders.tag1 = null; holders.tag2 = null;
  } else {
    if (holders[titleCode] !== champId) return;
    holders[titleCode] = null;
  }
  setTitleHolders(holders);

  if (typeof resetTitleDefense === 'function') resetTitleDefense(titleCode);
  localStorage.setItem('ewf_uncrowned_king', champId);

  const champ = getWrestlerById(champId);
  if (typeof saveHistoryLog === 'function') {
    saveHistoryLog(`⚖️ BOARDROOM DECREE: ${champ ? champ.name.toUpperCase() : 'CHAMPION'} stripped of ${titleName.toUpperCase()}! Title declared officially VACANT.`, 'title-change');
  }
  logShowFalloutEvent('cutscene', `⚖️ BOARDROOM DECREE: ${champ ? champ.name.toUpperCase() : 'CHAMPION'} stripped of ${titleName.toUpperCase()}!`);

  const profile = typeof getGMProfile === 'function' ? getGMProfile() : { stats: { matches: 0 } };
  localStorage.setItem('ewf_last_decree_match', (profile.stats && profile.stats.matches) || 0);

  setTimeout(() => {
    const modal = document.getElementById('boardroomDecreeCutsceneModal');
    if (modal) modal.style.display = 'none';
    if (typeof renderGrid === 'function') renderGrid();
    if (!quiet) alert(`⚖️ TITLE OFFICIALLY VACATED!\n\nThe ${titleName.toUpperCase()} has been stripped by order of the Board of Directors.`);
  }, 2500);
};

window.executeBoardroomGrantGrace = function(champId) {
  const modal = document.getElementById('boardroomDecreeCutsceneModal');
  if (modal) modal.style.display = 'none';
  alert("⏳ The champion keeps the belt for 2 more shows!");
};

// --- CUTSCENE 4: MIDNIGHT SYNDICATE SUMMIT ---
window.checkMidnightSyndicateTrigger = function() {
  if (window.activeShowSession) return false;   // BATCH 33: the limo waits until the show's over
  const profile = typeof getGMProfile === 'function' ? getGMProfile() : { stats: { matches: 0 } };
  const curMatches = (profile && profile.stats && profile.stats.matches) || 0;
  const lastSummit = parseInt(localStorage.getItem('ewf_last_summit_match') || '-10', 10);
  if ((curMatches - lastSummit) < 12) return false;   // BATCH 32 (Nicko): rarer (was every 5 matches, no dice roll)
  if (Math.random() < 0.5) return false;

  const allW = getUnlockedWrestlers().filter(w => !getInjuryRecord(w.id));
  const alliances = getAlliances();

  const unalignedHotStars = allW.filter(w => {
    const isAligned = alliances.some(a => a.p1 === w.id || a.p2 === w.id);
    if (isAligned) return false;
    const mom = getWrestlerMomentum(w.id);
    return mom.status === 'fire';
  });

  // BATCH 25: never offer two superstars who are feuding, on different sides (good/bad), or a pair GM Ellis already said NO DEAL to
  let declined = []; try { declined = JSON.parse(localStorage.getItem('ewf_summit_declined') || '[]'); } catch (e) {}
  const sideOf = id => { try { return window.EWFP && EWFP.load ? ((EWFP.load().align || {})[id] === 'bad' ? 'bad' : 'good') : 'good'; } catch (e) { return 'good'; } };
  let pair = null;
  // BATCH 28 (Nicko): a LEGENDARY partner comes first. If Rock 'n' Sock just reunited, it's Mankind in the limo, not Triple H.
  let legend28 = null;
  try {
    const teamed = id => alliances.some(a => a.p1 === id || a.p2 === id);
    const fit = id => allW.find(w => w.id === id) || null;
    const hot = id => { try { return getWrestlerMomentum(id).status === 'fire'; } catch (e) { return false; } };
    let just = null; try { just = JSON.parse(localStorage.getItem('ewf_legend_just_teamed') || 'null'); } catch (e) {}
    const justKey = just && (curMatches - (just.at || 0)) <= 3 ? just.key : null;
    const legs = (window.EWF_LEGENDS || []).slice().sort((x, y) => (y.key === justKey) - (x.key === justKey));
    for (const l of legs) {
      const [a, b] = l.ids.map(fit);
      if (!a || !b || teamed(a.id) || teamed(b.id)) continue;
      if (!(l.key === justKey || hot(a.id) || hot(b.id))) continue;
      if (declined.includes([a.id, b.id].sort().join('|'))) continue;
      if (typeof ewfPairAtWar === 'function' && ewfPairAtWar(a.id, b.id)) continue;
      if (sideOf(a.id) !== sideOf(b.id)) continue;
      pair = [a, b]; legend28 = l; break;
    }
  } catch (e) { console.warn('limo legends', e); }
  for (let i = 0; i < unalignedHotStars.length && !pair; i++) for (let j = i + 1; j < unalignedHotStars.length && !pair; j++) {
    const a = unalignedHotStars[i], b = unalignedHotStars[j];
    if (declined.includes([a.id, b.id].sort().join('|'))) continue;
    if (typeof ewfPairAtWar === 'function' && ewfPairAtWar(a.id, b.id)) continue;
    if (sideOf(a.id) !== sideOf(b.id)) continue;
    pair = [a, b];
  }
  if (pair) {
    const wA = pair[0];
    const wB = pair[1];
    localStorage.setItem('ewf_last_summit_match', curMatches);

    showUniverseBulletin({
      icon: '🕶️',
      kicker: 'MIDNIGHT SYNDICATE: SECRET SUMMIT',
      title: legend28 ? `${legend28.name}: MAKE IT OFFICIAL?` : 'POWER PACT IN MOTION',
      body: legend28
        ? `${wA.name.toUpperCase()} and ${wB.name.toUpperCase()} were a legendary team... and they haven't forgotten it. A tinted limousine is waiting at Loading Dock 4...`
        : `Both ${wA.name.toUpperCase()} and ${wB.name.toUpperCase()} are riding dominant winning streaks with no active alliance. A tinted limousine is waiting at Loading Dock 4...`,
      confirmBtn: 'ENTER LIMOUSINE ➔',
      onConfirm: () => openLimoSummitModal(wA, wB, legend28)
    });
    return true;
  }
  return false;
};

window.openLimoSummitModal = function(wA, wB) {
  let modal = document.getElementById('limoSummitCutsceneModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'limoSummitCutsceneModal';
    modal.style.cssText = `
      position: fixed; inset: 0; z-index: 9999999; display: flex; flex-direction: column;
      align-items: center; justify-content: space-between; padding: 25px 30px;
      background: #000 url('limo_summit_bg.png') no-repeat center center / cover;
      box-sizing: border-box; overflow: hidden;
    `;
    document.body.appendChild(modal);
  }

  try {
    const limoDoor = new Audio('limo_door.mp3');
    limoDoor.volume = 0.85;
    limoDoor.play().catch(() => {});
  } catch (e) {}

  modal.innerHTML = `
    <div style="text-align:center; z-index:10;">
      <div style="font-family:'Russo One', sans-serif; font-size:clamp(1.2rem, 2.2vw, 1.8rem); color:#ffd700; letter-spacing:2px; text-shadow:0 0 15px rgba(255,215,0,0.6);">
        🕶️ MIDNIGHT SYNDICATE SUMMIT // SECRET PACT 🕶️
      </div>
      <div style="font-family:'Russo One', sans-serif; font-size:0.85rem; color:#aaa; margin-top:4px;">
        LOCATION: LOADING DOCK 4 • 02:40 AM
      </div>
    </div>

    <div style="position:relative; width:100%; max-width:1100px; height:60vh; display:flex; align-items:flex-end; justify-content:space-around; z-index:5;">
      <div style="width:35%; height:100%; display:flex; flex-direction:column; align-items:center; justify-content:flex-end;">
        <img src="${getWrestlerPosePath(wA)}" style="max-height:85%; object-fit:contain; filter:drop-shadow(0 0 25px rgba(0,229,255,0.7));" onerror="this.src='${wA.image}'">
        <div style="background:#090a14; border:2px solid #00e5ff; padding:6px 14px; font-family:'Russo One'; font-size:0.88rem; color:#fff; margin-top:6px;">
          ${wA.name.toUpperCase()}
        </div>
      </div>

      <div style="width:35%; height:100%; display:flex; flex-direction:column; align-items:center; justify-content:flex-end;">
        <img src="${getWrestlerPosePath(wB)}" style="max-height:85%; object-fit:contain; filter:drop-shadow(0 0 25px rgba(255,215,0,0.7));" onerror="this.src='${wB.image}'">
        <div style="background:#090a14; border:2px solid #ffd700; padding:6px 14px; font-family:'Russo One'; font-size:0.88rem; color:#fff; margin-top:6px;">
          ${wB.name.toUpperCase()}
        </div>
      </div>
    </div>

    <div style="display:flex; gap:16px; width:100%; max-width:850px; justify-content:center; z-index:10; margin-bottom:10px;">
      <button class="action-btn btn-gold" style="flex:1; padding:12px; font-size:0.95rem; font-family:'Russo One';" onclick="confirmLimoSummitAlliance('${wA.id}', '${wB.id}')">
        🤝 YES! MAKE THEM A TEAM ➔
      </button>
      <button class="action-btn btn-red" style="flex:1; padding:12px; font-size:0.9rem; font-family:'Russo One';" onclick="ewfSummitNoDeal('${wA.id}', '${wB.id}'); closeLimoSummitModal()">
        ❌ NO DEAL
      </button>
    </div>
  `;

  modal.style.display = 'flex';
};

window.confirmLimoSummitAlliance = function(p1Id, p2Id) {
  closeLimoSummitModal();
  // BATCH 33: YES makes them a team there and then. (It used to open the Universe with the form filled in, and if Ellis
  // didn't press Save there was no team at all.) Legendary names still win; otherwise it's their two names.
  const a = getWrestlerById(p1Id), b = getWrestlerById(p2Id);
  if (!a || !b || p1Id === p2Id) return;
  const leg = (window.EWF_LEGENDS || []).find(l => l.ids.includes(p1Id) && l.ids.includes(p2Id));
  const name = leg ? leg.name : ewfTeamName33(a, b);
  saveAlliance(p1Id, p2Id, name, '#d4af37');
  if (typeof saveHistoryLog === 'function') saveHistoryLog(`🤝 TAG TEAM FORMED: ${a.name.toUpperCase()} & ${b.name.toUpperCase()} shook hands in the limo. They're now ${name}!`, 'match');
  try { const c = new Audio('locker_cheer.mp3'); c.volume = 0.8; c.play().catch(() => {}); } catch (e) {}
  try { window.ewfToast && window.ewfToast(`🤝 <b>${a.name}</b> and <b>${b.name}</b> are a TAG TEAM: <b>${name}</b>! Want a different name? Change it in the EWF Universe.`, 6000); } catch (e) {}
  if (typeof renderGrid === 'function') renderGrid();
};

window.ewfSummitNoDeal = function(a, b) {   // BATCH 25: remember the NO DEAL so the same pair isn't offered again
  try { const l = JSON.parse(localStorage.getItem('ewf_summit_declined') || '[]'); const k = [a, b].sort().join('|'); if (!l.includes(k)) l.push(k); localStorage.setItem('ewf_summit_declined', JSON.stringify(l.slice(-20))); } catch (e) {}
};

window.closeLimoSummitModal = function() {
  const modal = document.getElementById('limoSummitCutsceneModal');
  if (modal) modal.style.display = 'none';
};

// --- CUTSCENE 5: THE ROGUE DISCHARGE ---
window.openHospitalEscapeModal = function(injuredWrestler, rivalWrestler) {
  let modal = document.getElementById('hospitalEscapeCutsceneModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'hospitalEscapeCutsceneModal';
    modal.style.cssText = `
      position: fixed; inset: 0; z-index: 9999999; display: flex; flex-direction: column;
      align-items: center; justify-content: space-between; padding: 25px 30px;
      background: #000 url('hospital_escape_bg.png') no-repeat center center / cover;
      box-sizing: border-box; overflow: hidden;
    `;
    document.body.appendChild(modal);
  }

  try {
    const crash = new Audio('ambush_crash.mp3');
    crash.volume = 0.9;
    crash.play().catch(() => {});
  } catch (e) {}

  modal.innerHTML = `
    <div style="text-align:center; z-index:10;">
      <div style="font-family:'Russo One', sans-serif; font-size:clamp(1.2rem, 2.2vw, 1.8rem); color:#ff1111; letter-spacing:2px; text-shadow:0 0 20px #ff0000;">
        🚨 ROGUE DISCHARGE // AMBULANCE BAY SIGHTING 🚨
      </div>
      <div style="font-family:'Russo One', sans-serif; font-size:0.85rem; color:#ffd700; margin-top:4px;">
        WARNING: INJURED SUPERSTAR REFUSES HOSPITAL BED — HUNTING RIVAL ${rivalWrestler.name.toUpperCase()}!
      </div>
    </div>

    <div style="position:relative; width:100%; max-width:800px; height:60vh; display:flex; align-items:flex-end; justify-content:center; z-index:5;">
      <div style="height:100%; display:flex; flex-direction:column; align-items:center; justify-content:flex-end;">
        <img src="${getWrestlerPosePath(injuredWrestler)}" style="max-height:85%; object-fit:contain; filter:drop-shadow(0 0 30px #ff0000);" onerror="this.src='${injuredWrestler.image}'">
        <div style="background:#090a14; border:2px solid #ff1111; padding:6px 16px; font-family:'Russo One'; font-size:1rem; color:#fff; margin-top:6px;">
          ${injuredWrestler.name.toUpperCase()} (CLEARED FOR WAR)
        </div>
      </div>
    </div>

    <div style="display:flex; gap:16px; width:100%; max-width:650px; justify-content:center; z-index:10; margin-bottom:10px;">
      <button class="action-btn btn-red" style="flex:1; padding:12px; font-size:0.95rem; font-family:'Russo One'; box-shadow:0 0 25px #ff0000;" onclick="confirmHospitalEscapeClearance('${injuredWrestler.id}', '${rivalWrestler.id}')">
        🔥 LET THEM BACK ON THE ROSTER ➔
      </button>
    </div>
  `;

  modal.style.display = 'flex';
};

window.confirmHospitalEscapeClearance = function(injuredId, rivalId) {
  clearInjury(injuredId);
  clearIceMomentumOverrides(injuredId);

  const w = getWrestlerById(injuredId);
  const rival = getWrestlerById(rivalId);

  if (typeof saveHistoryLog === 'function') {
    saveHistoryLog(`🚨 ROGUE RETURN: ${w.name.toUpperCase()} escaped the hospital ward and hunted down ${rival.name.toUpperCase()}!`, 'feud');
  }
  logShowFalloutEvent('return', `🚨 ROGUE RETURN: ${w.name.toUpperCase()} escaped the hospital ward hunting ${rival.name.toUpperCase()}!`);

  const modal = document.getElementById('hospitalEscapeCutsceneModal');
  if (modal) modal.style.display = 'none';

  if (typeof renderGrid === 'function') renderGrid();
};

// BATCH 7 ITEM 19: Triggers for the two cutscenes Gemini built but never connected.
// Called after a quick match, and once after a show is signed off. Returns true if one fired.
window.checkSpecialAngleTriggers = function() {
  try {
    const roster = getUnlockedWrestlers();
    const inRoster = id => roster.some(w => w.id === id);
    const isInjured = id => !!getInjuryRecord(id);

    // 🚑 HOSPITAL ESCAPE: a major injury (2+ matches left) with an active rival who's fit. 1 in 4.
    // BATCH 15 ITEM 27: the hospital escape now only happens as part of an injury revenge interference
    const majors = [];
    for (const inj of majors) {
      const riv = getRivalries().find(r => r && (r.w1 === inj.id || r.w2 === inj.id));
      if (!riv) continue;
      const rivalId = riv.w1 === inj.id ? riv.w2 : riv.w1;
      if (!inRoster(rivalId) || isInjured(rivalId)) continue;
      if (Math.random() < 0.25 && typeof window.openHospitalEscapeModal === 'function') {
        window.openHospitalEscapeModal(getWrestlerById(inj.id), getWrestlerById(rivalId));
        return true;
      }
    }

    // 💼 MITB STALKING: briefcase holder isn't the World champ, both fit, 1 in 5, max once every 5 matches.
    const holder = getMitbHolder();
    const champId = (getTitleHolders() || {}).whc;
    if (holder && holder.id && champId && holder.id !== champId && inRoster(holder.id) && inRoster(champId) && !isInjured(holder.id) && !isInjured(champId)) {
      const prof = typeof getGMProfile === 'function' ? getGMProfile() : { stats: {} };
      const played = (prof.stats && prof.stats.matches) || 0;
      const last = parseInt(localStorage.getItem('ewf_last_mitb_stalk_match') || '-99', 10);
      if (played - last >= 5 && Math.random() < 0.20 && typeof window.openMitbStalkingModal === 'function') {
        localStorage.setItem('ewf_last_mitb_stalk_match', played);
        window.openMitbStalkingModal(getWrestlerById(holder.id) || holder, getWrestlerById(champId));
        return true;
      }
    }
  } catch (e) { console.warn('Special angle trigger skipped', e); }
  return false;
};

// --- CUTSCENE 6: ROYAL RUMBLE ROAD TO WRESTLEMANIA STAREDOWN ---
let activeManiaCutsceneContext = null;

window.openManiaStaredownModal = function(rumbleWinner, champ) {
  if (!rumbleWinner || !champ) return;
  activeManiaCutsceneContext = { rumbleWinner, champ };

  const modal = document.getElementById('maniaStaredownModal');
  const winnerImg = document.getElementById('maniaRumbleVictorImg');
  const winnerName = document.getElementById('maniaRumbleVictorName');
  const champImg = document.getElementById('maniaChampImg');
  const champName = document.getElementById('maniaChampName');

  if (winnerName) winnerName.innerText = rumbleWinner.name.toUpperCase();
  if (champName) champName.innerText = champ.name.toUpperCase();

  if (winnerImg) {
    winnerImg.src = getWrestlerPosePath(rumbleWinner);
    winnerImg.onerror = () => { winnerImg.src = rumbleWinner.image; };
  }
  if (champImg) {
    champImg.src = getWrestlerPosePath(champ);
    champImg.onerror = () => { champImg.src = champ.image; };
  }

  if (modal) modal.style.display = 'flex';
  if (typeof playHeavyPyroBlast === 'function') playHeavyPyroBlast();
};

window.resolveManiaCutsceneChoice = function(choice) {
  const modal = document.getElementById('maniaStaredownModal');
  if (modal) modal.style.display = 'none';
  if (!activeManiaCutsceneContext) return;

  const { rumbleWinner, champ } = activeManiaCutsceneContext;

  if (choice === 'tunnel') {
    disbandAlliance(rumbleWinner.id);
    disbandAlliance(champ.id);

    let feuds = getRivalries().filter(f => {
      const involvesWinner = (f.w1 === rumbleWinner.id || f.w2 === rumbleWinner.id);
      const involvesChamp = (f.w1 === champ.id || f.w2 === champ.id);
      const isTheirDirectFeud = (involvesWinner && involvesChamp);
      return isTheirDirectFeud;
    });
    saveRivalries(feuds);

    clearIceMomentumOverrides(rumbleWinner.id);
    clearIceMomentumOverrides(champ.id);

    if (typeof addXP === 'function') addXP(100, "Tunnel Vision Booking");
    if (typeof saveHistoryLog === 'function') {
      saveHistoryLog(`⚡ TUNNEL VISION: ${rumbleWinner.name.toUpperCase()} & ${champ.name.toUpperCase()} severed outside ties to focus strictly on WrestleMania!`, 'match');
    }
    if (typeof renderGrid === 'function') renderGrid();
  } else if (choice === 'fasttrack') {
    // BATCH 7 ITEM 16: in a show, add it to tonight's card
    if (window.activeShowSession && window.queueCutsceneBoutIntoShow({ participants: [champ, rumbleWinner], isTitleMatch: true, titleCode: 'whc', titleName: 'World Heavyweight Championship', titleImg: 'whc.png', storyBypass: true, feudStake: '⚡ FAST-TRACKED TITLE SHOT' })) return;
    if (typeof openMatchEngine === 'function') openMatchEngine();

    activeBookedMatch.showKey = "mania";
    activeBookedMatch.matchType = "Normal Match";
    activeBookedMatch.formatKey = "1v1";
    activeBookedMatch.formatCount = 2;
    activeBookedMatch.participants = [champ, rumbleWinner];
    activeBookedMatch.isTitleMatch = true;
    activeBookedMatch.titleCode = "whc";
    activeBookedMatch.titleName = "World Heavyweight Championship";
    activeBookedMatch.titleImg = "whc.png";
    pickedReferee = null;

    quickMatchQueue = [...activeBookedMatch.participants];
    if (typeof navGoToStep === 'function') navGoToStep(6);
    if (typeof updateTitleStakeBtnUI === 'function') updateTitleStakeBtnUI();
    setElDisplay('qmButtons', 'flex'); // BATCH 7 ITEM 16: show the Start button on the preview
  }

  activeManiaCutsceneContext = null;
};

// --- CUTSCENE 7: MONEY IN THE BANK 24/7 PARANOIA LOCKER ROOM STALKING ---
let activeMitbStalkingContext = null;

window.openMitbStalkingModal = function(holder, champ) {
  if (!holder || !champ) return;
  activeMitbStalkingContext = { holder, champ };

  const modal = document.getElementById('mitbStalkingModal');
  const holderImg = document.getElementById('stalkingHolderImg');
  const holderName = document.getElementById('stalkingHolderName');
  const champImg = document.getElementById('stalkingChampImg');
  const champName = document.getElementById('stalkingChampName');

  if (holderName) holderName.innerText = holder.name.toUpperCase();
  if (champName) champName.innerText = champ.name.toUpperCase();

  if (holderImg) {
    holderImg.src = getWrestlerPosePath(holder);
    holderImg.onerror = () => { holderImg.src = holder.image; };
  }
  if (champImg) {
    champImg.src = getWrestlerPosePath(champ);
    champImg.onerror = () => { champImg.src = champ.image; };
  }

  if (modal) modal.style.display = 'flex';
  if (typeof playHeartbeatLoop === 'function') playHeartbeatLoop();
};

window.resolveMitbStalkingChoice = function(choice) {
  const modal = document.getElementById('mitbStalkingModal');
  if (modal) modal.style.display = 'none';
  if (typeof stopHeartbeatLoop === 'function') stopHeartbeatLoop();
  if (!activeMitbStalkingContext) return;

  const { holder, champ } = activeMitbStalkingContext;

  if (choice === 'rattle') {
    forceIceMomentum(champ.id);
    if (typeof saveHistoryLog === 'function') {
      saveHistoryLog(`💼 24/7 PARANOIA: ${holder.name.toUpperCase()} stalked ${champ.name.toUpperCase()} outside the dressing room! Champion rattled to ICE COLD.`, 'feud');
    }
    if (typeof renderGrid === 'function') renderGrid();
  } else if (choice === 'callshot') {
    // BATCH 7 ITEM 16: in a show, add it to tonight's card
    if (window.activeShowSession && window.queueCutsceneBoutIntoShow({ participants: [champ, holder], isTitleMatch: true, titleCode: 'whc', titleName: 'World Heavyweight Championship', titleImg: 'whc.png', storyBypass: true, feudStake: '💼 BRIEFCASE HOLDER CALLED THEIR SHOT' })) { activeMitbStalkingContext = null; return; }
    if (typeof openMatchEngine === 'function') openMatchEngine();

    activeBookedMatch.showKey = "raw";
    activeBookedMatch.matchType = "Normal Match";
    activeBookedMatch.formatKey = "1v1";
    activeBookedMatch.formatCount = 2;
    activeBookedMatch.participants = [champ, holder];
    activeBookedMatch.isTitleMatch = true;
    activeBookedMatch.titleCode = "whc";
    activeBookedMatch.titleName = "World Heavyweight Championship";
    activeBookedMatch.titleImg = "whc.png";
    pickedReferee = null;

    quickMatchQueue = [...activeBookedMatch.participants];
    if (typeof navGoToStep === 'function') navGoToStep(6);
    if (typeof updateTitleStakeBtnUI === 'function') updateTitleStakeBtnUI();
    setElDisplay('qmButtons', 'flex'); // BATCH 7 ITEM 16: show the Start button on the preview
  }

  activeMitbStalkingContext = null;
};

// --- CUTSCENE 8 (BATCH 6 ITEM 2): COMMENTARY DESK REDEMPTION CUTSCENE (8-LOSS STREAK) ---
let activeCommentaryRedemptionContender = null;

function resolveActiveSinglesChampionshipForContender(contenderId) {
  const holders = getTitleHolders();
  const candidates = [
    { code: 'whc', name: 'World Heavyweight Championship', img: 'whc.png', holderId: holders.whc },
    { code: 'ic', name: 'Intercontinental Championship', img: 'ic_title.png', holderId: holders.ic },
    { code: 'hardcore', name: 'Hardcore Championship', img: 'hardcore.png', holderId: holders.hardcore },
    ...(ewfUsOpen() ? [{ code: 'us', name: 'United States Championship', img: ewfUsImg(holders.us), holderId: holders.us }] : []) // BATCH 20
  ];

  for (const c of candidates) {
    if (c.holderId && c.holderId !== contenderId) {
      const champObj = getWrestlerById(c.holderId);
      if (champObj && !getInjuryRecord(champObj.id)) {
        return { ...c, champObj };
      }
    }
  }

  // Fallback if all singles titles are vacant: put WHC on the line vs an active opponent
  const allW = getUnlockedWrestlers().filter(w => w.id !== contenderId && !getInjuryRecord(w.id));
  const fallbackOpponent = allW[Math.floor(Math.random() * allW.length)] || allW[0] || null;
  return {
    code: 'whc',
    name: 'World Heavyweight Championship',
    img: 'whc.png',
    holderId: fallbackOpponent ? fallbackOpponent.id : null,
    champObj: fallbackOpponent
  };
}

window.checkEightLossRedemptionTrigger = function(loserList) {
  if (!Array.isArray(loserList) || loserList.length === 0) return false;
  const titles = getTitleHolders();
  const activeChamps = [titles.whc, titles.ic, titles.hardcore, titles.us].filter(Boolean);
  let seenMap = {};
  try {
    seenMap = JSON.parse(localStorage.getItem('ewf_eight_loss_redemption_seen') || '{}');
  } catch (e) { seenMap = {}; }

  for (const loser of loserList) {
    if (!loser || !loser.id) continue;
    if (getInjuryRecord(loser.id)) continue;
    if (activeChamps.includes(loser.id)) continue;

    const streak = getSuperstarConsecutiveLosses(loser.id);
    // BATCH 26 (Nicko): 8 losses in a row almost never happened. 5 is plenty.
    if (streak < 5) {
      if (seenMap[loser.id]) {
        delete seenMap[loser.id];
        localStorage.setItem('ewf_eight_loss_redemption_seen', JSON.stringify(seenMap));
      }
      continue;
    }

    // BATCH 32 (Nicko): a cooldown. At most one commentary-desk title shot every 10 matches (about 3 or 4 shows).
    // If one's blocked, that superstar can still get it on their next loss once the cooldown's over.
    const deskMatchNo = (() => { try { return ((getGMProfile() || {}).stats || {}).matches || 0; } catch (e) { return 0; } })();
    const deskLast = parseInt(localStorage.getItem('ewf_comm_desk_last') || '-99', 10);
    if (deskMatchNo - deskLast < 10) continue;
    if (streak >= 5 && !seenMap[loser.id]) {
      localStorage.setItem('ewf_comm_desk_last', String(deskMatchNo));
      seenMap[loser.id] = true;
      localStorage.setItem('ewf_eight_loss_redemption_seen', JSON.stringify(seenMap));

      if (window.activeShowSession) {
        window.pendingEightLossRedemption = loser;
        logShowFalloutEvent('cutscene', `🎙️ BROADCAST DESK APPEAL: Bret Hart & Happy Corbin debated ${loser.name.toUpperCase()}'s 0-5 slump — GM Ellis granted a #1 Contender Title Shot Lock!`);
        return true;
      }

      window.openCommentaryRedemptionModal(loser);
      return true;
    }
  }
  return false;
};

window.openCommentaryRedemptionModal = function(superstar) {
  if (!superstar) return;
  activeCommentaryRedemptionContender = superstar;

  if (typeof stopBGMForAction === 'function') stopBGMForAction();

  // Play victory.mp3 at 0.2 volume for broadcast atmosphere
  try {
    if (window.activeRedemptionVictoryAudio) {
      window.activeRedemptionVictoryAudio.pause();
      window.activeRedemptionVictoryAudio.currentTime = 0;
    }
    const vic = new Audio('victory.mp3');
    vic.volume = 0.2;
    vic.loop = true;
    window.activeRedemptionVictoryAudio = vic;
    vic.play().catch(() => {});
  } catch (e) {}

  let modal = document.getElementById('commentaryRedemptionModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'commentaryRedemptionModal';
    document.body.appendChild(modal);
  }

  modal.style.cssText = `
    position: fixed;
    inset: 0;
    z-index: 2147483647;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: #000 url('commentary_desk_bg.png') no-repeat center center / cover;
    box-sizing: border-box;
    overflow: hidden;
  `;

  const starNameUpper = superstar.name.toUpperCase();
  const titlePack = resolveActiveSinglesChampionshipForContender(superstar.id);
  const targetTitleLabel = titlePack ? titlePack.name.toUpperCase() : 'CHAMPIONSHIP GOLD';

  modal.innerHTML = `
    <!-- TOP BROADCAST CHYRON (TOP ~12%) -->
    <div style="
      width: 100%;
      padding: 14px 22px;
      background: linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.65) 75%, rgba(0,0,0,0) 100%);
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      z-index: 10;
      box-sizing: border-box;
    ">
      <div style="font-family:'Russo One', sans-serif; font-size:clamp(0.95rem, 2vw, 1.35rem); color:#ffd700; letter-spacing:1.5px; text-shadow:0 2px 10px #000;">
        🎙️ EWF BROADCAST DESK // BRET HART & HAPPY CORBIN 🎙️
      </div>
      <div style="font-family:'Russo One', sans-serif; font-size:0.78rem; color:#ff4d4d; letter-spacing:1px; margin-top:3px; text-shadow:0 2px 6px #000;">
        ⚠️ 5-MATCH LOSING STREAK ALERT: ${starNameUpper} (0–5 SLUMP)
      </div>
    </div>

    <!-- UNOBSTRUCTED CENTER STAGE (~68%) SO FULL-SCREEN ARTWORK SHINES -->
    <div style="flex: 1; pointer-events: none;"></div>

    <!-- DARK BOTTOM DIALOGUE & 3 ACTION BUTTONS (~20%) -->
    <div style="
      width: 100%;
      padding: 18px 20px 22px 20px;
      background: linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.88) 25%, rgba(5,7,14,0.98) 100%);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      z-index: 10;
      box-sizing: border-box;
    ">
      <div style="
        max-width: 920px;
        background: rgba(10, 12, 22, 0.88);
        border: 1.5px solid rgba(255, 215, 0, 0.55);
        border-radius: 6px;
        padding: 10px 16px;
        text-align: center;
        box-shadow: 0 4px 20px rgba(0,0,0,0.9);
      ">
        <div style="font-family:'Russo One', sans-serif; font-size:clamp(0.82rem, 1.5vw, 1rem); color:#ffffff; line-height:1.4;">
          <span style="color:#ff66b2;">BRET HART:</span> "Corbin, you can laugh at ${starNameUpper}'s 0–8 skid all night—but I just spoke with <span style="color:#ffd700;">GM ELLIS</span> in the back, and he's officially granting <span style="color:#00e5ff;">${starNameUpper}</span> a <span style="color:#00ff66;">#1 CONTENDER TITLE SHOT LOCK</span> (${targetTitleLabel})!"
        </div>
      </div>

      <div style="display:flex; flex-wrap:wrap; gap:10px; width:100%; max-width:960px; justify-content:center;">
        <button type="button" class="action-btn btn-red" style="flex:1 1 250px; padding:12px 14px; font-size:0.88rem; font-family:'Russo One'; box-shadow:0 0 22px rgba(229,9,20,0.85);" onclick="resolveCommentaryRedemptionChoice('now')">
          ⚔️ BOOK TITLE MATCH NOW ➔
        </button>
        <button type="button" class="action-btn btn-gold" style="flex:1 1 250px; padding:12px 14px; font-size:0.88rem; font-family:'Russo One'; box-shadow:0 0 20px rgba(255,215,0,0.7);" onclick="resolveCommentaryRedemptionChoice('next_card')">
          📋 ADD TO NEXT MATCH CARD ➔
        </button>
        <button type="button" class="action-btn btn-blue" style="flex:1 1 230px; padding:12px 14px; font-size:0.85rem; font-family:'Russo One'; box-shadow:0 0 16px rgba(0,112,243,0.65);" onclick="resolveCommentaryRedemptionChoice('wait')">
          ⏳ WAIT (KEEP TITLE LOCK)
        </button>
      </div>
    </div>
  `;

  modal.style.display = 'flex';
};

window.resolveCommentaryRedemptionChoice = function(choice) {
  if (window.activeRedemptionVictoryAudio) {
    try {
      window.activeRedemptionVictoryAudio.pause();
      window.activeRedemptionVictoryAudio.currentTime = 0;
    } catch (e) {}
    window.activeRedemptionVictoryAudio = null;
  }

  const modal = document.getElementById('commentaryRedemptionModal');
  if (modal) modal.style.display = 'none';

  const contender = activeCommentaryRedemptionContender;
  activeCommentaryRedemptionContender = null;
  if (!contender) {
    if (typeof resumeBGM === 'function') resumeBGM();
    return;
  }

  const titlePack = resolveActiveSinglesChampionshipForContender(contender.id);
  const champ = titlePack ? titlePack.champObj : null;

  if (choice === 'now' && champ) {
    clearContenderTitleShotLock(contender.id);

    if (typeof saveHistoryLog === 'function') {
      saveHistoryLog(`🎙️ GM ELLIS REDEMPTION SHOT: ${contender.name.toUpperCase()} cashed in their #1 Contender Lock against ${champ.name.toUpperCase()} for the ${titlePack.name}!`, 'booking');
    }

    // BATCH 7 ITEM 16: in a show, add it to tonight's card
    if (window.activeShowSession && window.queueCutsceneBoutIntoShow({ participants: [champ, contender], isTitleMatch: true, titleCode: titlePack.code, titleName: titlePack.name, titleImg: titlePack.img, storyBypass: true, feudStake: '🎙️ GM ELLIS REDEMPTION SHOT' })) return;
    if (typeof openMatchEngine === 'function') openMatchEngine();
    activeBookedMatch.showKey = "raw";
    activeBookedMatch.matchType = "Normal Match";
    activeBookedMatch.formatKey = "1v1";
    activeBookedMatch.formatCount = 2;
    activeBookedMatch.participants = [champ, contender];
    activeBookedMatch.isTitleMatch = true;
    activeBookedMatch.titleCode = titlePack.code;
    activeBookedMatch.titleName = titlePack.name;
    activeBookedMatch.titleImg = titlePack.img;
    pickedReferee = null;

    quickMatchQueue = [...activeBookedMatch.participants];
    if (typeof navGoToStep === 'function') navGoToStep(6);
    if (typeof updateTitleStakeBtnUI === 'function') updateTitleStakeBtnUI();
    setElDisplay('qmButtons', 'flex'); // BATCH 7 ITEM 16: show the Start button on the preview
    return;
  }

  if (choice === 'next_card' && champ) {
    clearContenderTitleShotLock(contender.id);

    const scheduledMatch = {
      w1: champ,
      w2: contender,
      matchType: "Normal Match",
      formatKey: "1v1",
      isTitleMatch: true,
      titleCode: titlePack.code,
      titleName: titlePack.name,
      titleImg: titlePack.img,
      isCareerMatch: false,
      feudStake: `⭐ #1 CONTENDER LOCK (${titlePack.name.toUpperCase()})`,
      originText: `🎙️ GM ELLIS #1 CONTENDER LOCK: ${contender.name.toUpperCase()} vs ${champ.name.toUpperCase()}`
    };
    (window.ewfQueueBooking ? window.ewfQueueBooking(scheduledMatch) : localStorage.setItem('ewf_scheduled_story_match', JSON.stringify(scheduledMatch)));

    if (typeof saveHistoryLog === 'function') {
      saveHistoryLog(`📋 #1 CONTENDER LOCK BOOKED: ${contender.name.toUpperCase()} vs ${champ.name.toUpperCase()} (${titlePack.name}) locked onto the Next Broadcast Card!`, 'booking');
    }

    alert(`📋 TITLE SHOT ADDED TO NEXT MATCH CARD!\n\n${contender.name.toUpperCase()} vs ${champ.name.toUpperCase()} for the ${titlePack.name.toUpperCase()} is locked in for your next broadcast!`);
    if (typeof renderGrid === 'function') renderGrid();
    if (typeof resumeBGM === 'function') resumeBGM();
    return;
  }

  // Choice === 'wait': Keep active #1 Contender Title Shot Lock badge on the superstar
  grantContenderTitleShotLock(contender.id);
  if (typeof saveHistoryLog === 'function') {
    saveHistoryLog(`⭐ #1 CONTENDER LOCK GRANTED: Bret Hart & GM Ellis awarded ${contender.name.toUpperCase()} an official #1 Contender Title Shot Lock after losing 5 in a row!`, 'booking');
  }
  alert(`⭐ #1 CONTENDER TITLE SHOT LOCK ACTIVE!\n\n${contender.name.toUpperCase()} now holds an official #1 Contender Title Shot Lock on the roster until their championship match takes place.`);
  if (typeof renderGrid === 'function') renderGrid();
  if (typeof resumeBGM === 'function') resumeBGM();
};

// Window Exports for Module 3 Part 1
window.getInjuries = getInjuries;
window.saveInjuries = saveInjuries;
window.getInjuryRecord = getInjuryRecord;
window.replaceInjuredWrestlerInActiveShow = replaceInjuredWrestlerInActiveShow;
window.inflictInjury = inflictInjury;
window.processSlambulanceCasualty = processSlambulanceCasualty;
window.clearInjury = clearInjury;
window.tickDownInjuriesAfterMatch = tickDownInjuriesAfterMatch;
window.getBanishedWrestlerIds = getBanishedWrestlerIds;
window.getTitleHolders = getTitleHolders;
window.setTitleHolders = setTitleHolders;
window.getAlliances = getAlliances;
window.saveAlliance = saveAlliance;
window.disbandAlliance = disbandAlliance;
window.areInSameAlliance = areInSameAlliance;
window.getMitbHolder = getMitbHolder;
window.setMitbHolder = setMitbHolder;
window.getKotrHolder = getKotrHolder;
window.setKotrHolder = setKotrHolder;
window.getStoredWrestlers = getStoredWrestlers;
window.saveCustomWrestler = saveCustomWrestler;
window.deleteWrestler = deleteWrestler;
window.getUnlockedWrestlers = getUnlockedWrestlers;
window.getWrestlerById = getWrestlerById;
window.getWrestlerPosePath = getWrestlerPosePath;
window.getRivalries = getRivalries;
window.saveRivalries = saveRivalries;
window.addOrUpdateRivalry = addOrUpdateRivalry;
window.removeRivalry = removeRivalry;
window.getMandatoryLocks = getMandatoryLocks;
window.clearMandatoryLock = clearMandatoryLock;
window.getContenderTitleShotLocks = getContenderTitleShotLocks;
window.grantContenderTitleShotLock = grantContenderTitleShotLock;
window.clearContenderTitleShotLock = clearContenderTitleShotLock;
window.promptResetUniverse = promptResetUniverse;
window.getWrestlerMomentum = getWrestlerMomentum;
window.getSuperstarConsecutiveLosses = getSuperstarConsecutiveLosses;
window.forceIceMomentum = forceIceMomentum;
window.clearIceMomentumOverrides = clearIceMomentumOverrides;
window.calculateMomentum = calculateMomentum;
window.getHeadToHeadRecord = getHeadToHeadRecord;
window.getTopContenderId = getTopContenderId;
window.isHofInductee = isHofInductee;
window.logPromoPlay = logPromoPlay;
window.exportUniverseBackup = exportUniverseBackup;
window.triggerRestoreUniverse = triggerRestoreUniverse;
window.ensureUniverseBackupUI = ensureUniverseBackupUI;
window.showUniverseBulletin = showUniverseBulletin;
window.closeUniverseBulletin = closeUniverseBulletin;
window.openUniverseModal = openUniverseModal;
window.switchUniverseTab = switchUniverseTab;
window.renderFeudsListUI = renderFeudsListUI;
window.igniteManualFeud = igniteManualFeud;
window.renderUniverseInjuriesTab = renderUniverseInjuriesTab;
window.closeUniverseModal = closeUniverseModal;
window.saveUniverseModal = saveUniverseModal;
window.canTriggerCareerContract = canTriggerCareerContract;
window.openCareerContractModal = openCareerContractModal;
window.executeCareerContractSign = executeCareerContractSign;
window.executeCareerContractSanction = executeCareerContractSanction;
window.executeCareerContractRefuse = executeCareerContractRefuse;
window.checkBloodFeudActivation = checkBloodFeudActivation;
window.confirmAlertSettleNow = confirmAlertSettleNow;
window.closeBloodFeudAlertModal = closeBloodFeudAlertModal;
window.bookBloodFeudBlowoff = bookBloodFeudBlowoff;
window.openBloodFeudShowdown = openBloodFeudShowdown;
window.sanctionBloodFeudForNextBroadcast = sanctionBloodFeudForNextBroadcast;
window.closeBloodFeudOverlay = closeBloodFeudOverlay;
window.confirmSettleBloodFeud = confirmSettleBloodFeud;
window.showFeudSettlementScreen = showFeudSettlementScreen;
window.closeFeudSettlementScreen = closeFeudSettlementScreen;
window.proceedBloodFeudToMatch = proceedBloodFeudToMatch;
window.getTagTeamStreakKey = getTagTeamStreakKey;
window.recordTagTeamResult = recordTagTeamResult;
window.openMediaScrumModal = openMediaScrumModal;
window.resolveMediaScrumSolidarity = resolveMediaScrumSolidarity;
window.resolveMediaScrumPipebomb = resolveMediaScrumPipebomb;
window.checkEmergencyBoardroomBanner = checkEmergencyBoardroomBanner;
window.showBoardroomDecreePrompt = showBoardroomDecreePrompt;
window.openBoardroomDecreeModal = openBoardroomDecreeModal;
window.executeBoardroomStripTitle = executeBoardroomStripTitle;
window.executeBoardroomGrantGrace = executeBoardroomGrantGrace;
window.checkMidnightSyndicateTrigger = checkMidnightSyndicateTrigger;
window.openLimoSummitModal = openLimoSummitModal;
window.confirmLimoSummitAlliance = confirmLimoSummitAlliance;
window.closeLimoSummitModal = closeLimoSummitModal;
window.openHospitalEscapeModal = openHospitalEscapeModal;
window.confirmHospitalEscapeClearance = confirmHospitalEscapeClearance;
window.openManiaStaredownModal = openManiaStaredownModal;
window.resolveManiaCutsceneChoice = resolveManiaCutsceneChoice;
window.openMitbStalkingModal = openMitbStalkingModal;
window.resolveMitbStalkingChoice = resolveMitbStalkingChoice;
window.checkEightLossRedemptionTrigger = checkEightLossRedemptionTrigger;
window.openCommentaryRedemptionModal = openCommentaryRedemptionModal;
window.resolveCommentaryRedemptionChoice = resolveCommentaryRedemptionChoice;
/* ==========================================================================
   ELLIS'S MAIN EVENT (EWF UNIVERSE) - MODULAR ENGINE
   MODULE 3 OF 5: js/3-storylines-feuds.js (PART 2 OF 2)
   Storylines Catalog, Typewriter Engine, Roster Grid & Global Exports
   ========================================================================== */

/* --------------------------------------------------------------------------
   7. COMPLETE 79 STORYLINES REPERTOIRE & CINEMATIC TYPEWRITER ENGINE
   -------------------------------------------------------------------------- */
const storylines = [
  // --- BASELINE INJURY FEUDS (1, 26-30) ---
  { id: 1, image: "story_1.png", text: "EWF CAMERAS CAUGHT {Superstar A} AMBUSHING {Superstar B} IN THE PARKING GARAGE WITH A LEAD PIPE!", type: "injury_feud", matchMatch: "Ambulance Match", formatKey: "1v1", formatCount: 2, logText: "🚨 {Superstar A} ambushed {Superstar B} with a lead pipe!" },
  { id: 26, image: "story_26.png", text: "CAMERAS CAUGHT {Superstar A} TRAPPING {Superstar B}'S ANKLE INSIDE A STEEL CHAIR AND CRUSHING IT WITH A FLYING STOMP!", type: "injury_feud", matchMatch: "Hardcore Match", formatKey: "1v1", formatCount: 2, logText: "🩹 {Superstar A} crushed {Superstar B}'s ankle in a steel chair!" },
  { id: 27, image: "story_27.png", text: "{Superstar A} DRAGGED {Superstar B} TO RINGSIDE, PULLED BACK THE PADDING, AND DROPPED THEM DIRECTLY ONTO THE EXPOSED CONCRETE!", type: "injury_feud", matchMatch: "Last Man Standing", formatKey: "1v1", formatCount: 2, logText: "🩹 {Superstar A} dropped {Superstar B}'s onto raw concrete!" },
  { id: 28, image: "story_28.png", text: "{Superstar A} BETRAYED {Superstar B} DURING A LIVE TALK SHOW SEGMENT AND HURLED THEM FACE-FIRST THROUGH A PLATE-GLASS WINDOW!", type: "injury_feud", matchMatch: "Falls Count Anywhere", formatKey: "1v1", formatCount: 2, logText: "🩹 {Superstar A} threw {Superstar B} through a plate-glass window!" },
  { id: 29, image: "story_29.png", text: "{Superstar A} OPERATED A FORKLIFT IN THE LOADING DOCK AND DROPPED A THREE-TON EQUIPMENT CRATE STRAIGHT ONTO {Superstar B}!", type: "injury_feud", matchMatch: "Ambulance Match", formatKey: "1v1", formatCount: 2, logText: "🚑 {Superstar A} crushed {Superstar B} with an equipment crate!" },
  { id: 30, image: "story_30.png", text: "{Superstar A} CHOKESLAMMED {Superstar B} STRAIGHT THROUGH THE ENTRANCE STAGE, TRIGGERING A MASSIVE ELECTRICAL EXPLOSION!", type: "injury_feud", matchMatch: "TLC Match", formatKey: "1v1", formatCount: 2, logText: "⚡ {Superstar A} chokeslammed {Superstar B} through the stage floor!" },

  // --- BASELINE FEUDS (2-10, 31-35) ---
  { id: 2, image: "story_2.png", text: "{Superstar A} SNEAKED INTO THE LOCKER ROOM AND STOLE {Superstar B}'S CHAMPIONSHIP BELT!", type: "feud", matchMatch: "Normal Match", isTitle: true, formatKey: "1v1", formatCount: 2, logText: "🏆 {Superstar A} stole {Superstar B}'s title belt!" },
  { id: 3, image: "story_3.png", text: "THE CONTRACT SIGNING DEVOLVED INTO CHAOS! {Superstar A} POWERBOMBED {Superstar B} THROUGH THE OAK TABLE!", type: "feud", matchMatch: "Tables Match", formatKey: "1v1", formatCount: 2, logText: "🪵 {Superstar A} put {Superstar B} through a table at the contract signing!" },
  { id: 4, image: "story_4.png", text: "{Superstar A} WALKED OUT ONTO THE STAGE AND BLASTED THEIR MUSIC, COSTING {Superstar B} A CRUCIAL WIN!", type: "feud", matchMatch: "Normal Match", formatKey: "1v1", formatCount: 2, logText: "🎶 {Superstar A} hijacked the stage, costing {Superstar B} a win!" },
  { id: 5, image: "story_5.png", text: "THE REFEREE WAS COMPROMISED! {Superstar A} WAS SEEN SLIPPING AN ENVELOPE TO TONIGHT'S SPECIAL OFFICIAL!", type: "feud", matchMatch: "Special Guest Referee", formatKey: "1v1", formatCount: 2, logText: "🦓 {Superstar A} compromised the referee against {Superstar B}!" },
  { id: 6, image: "story_6.png", text: "A HEATED BACKSTAGE INTERVIEW EXPOSED REAL BAD BLOOD! {Superstar A} AND {Superstar B} BRAWLED THROUGH THE ARENA!", type: "feud", matchMatch: "Falls Count Anywhere", formatKey: "1v1", formatCount: 2, logText: "🎙️ {Superstar A} and {Superstar B} brawled through the arena hallway!" },
  { id: 7, image: "story_7.png", text: "{Superstar A} PADLOCKED {Superstar B} INSIDE THEIR DRESSING ROOM MINUTES BEFORE SHOWTIME!", type: "feud", matchMatch: "Last Man Standing", formatKey: "1v1", formatCount: 2, logText: "🔒 {Superstar A} padlocked {Superstar B} inside their dressing room!" },
  { id: 8, image: "story_8.png", text: "PARTNERSHIP SHATTERED! {Superstar A} ACCIDENTALLY LEVELED {Superstar B} WITH A CLOTHESLINE DURING THEIR MATCH!", type: "feud", matchMatch: "2 out of 3 Falls", dissolveAlliance: true, formatKey: "1v1", formatCount: 2, logText: "💔 {Superstar A} accidentally clotheslined {Superstar B}, ending their partnership!" },
  { id: 9, image: "story_9.png", text: "{Superstar A} ISSUED A LIVE OPEN CHALLENGE IN THE RING... AND {Superstar B}'S MUSIC HIT THE ARENA!", type: "feud", matchMatch: "Normal Match", formatKey: "1v1", formatCount: 2, logText: "🎤 {Superstar A}'s open challenge was answered by {Superstar B}!" },
  { id: 10, image: "story_10.png", text: "NO ESCAPE! THE ENTIRE ROSTER SURROUNDED THE RING TO PREVENT {Superstar A} AND {Superstar B} FROM RUNNING!", type: "feud", matchMatch: "Lumberjack Match", formatKey: "1v1", formatCount: 2, logText: "🪵 {Superstar A} and {Superstar B} are trapped in a Lumberjack Match!" },
  { id: 31, image: "story_31.png", text: "{Superstar A} SNATCHED THE HEAVY STEEL RING BELL OFF THE TIMEKEEPER'S TABLE AND LEVELLED {Superstar B}!", type: "feud", matchMatch: "Submission Match", formatKey: "1v1", formatCount: 2, logText: "🔔 {Superstar A} struck {Superstar B} with the heavy timekeeper bell!" },
  { id: 32, image: "story_32.png", text: "{Superstar A} SLICED THROUGH THE RING CANVAS FROM UNDERNEATH AND DRAGGED {Superstar B} INTO THE DARK VOID!", type: "feud", matchMatch: "Hardcore Match", formatKey: "1v1", formatCount: 2, logText: "🕳️ {Superstar A} dragged {Superstar B} under the ring canvas!" },
  { id: 33, image: "story_33.png", text: "{Superstar A} DROVE A MONSTER TRUCK THROUGH THE ARENA PARKING LOT AND COMPLETELY FLATTENED {Superstar B}'S RENTAL CAR!", type: "feud", matchMatch: "Falls Count Anywhere", formatKey: "1v1", formatCount: 2, logText: "🚗 {Superstar A} crushed {Superstar B}'s rental car with a monster truck!" },
  { id: 34, image: "story_34.png", text: "{Superstar A} DISRESPECTFULLY TORE OFF {Superstar B}'S ICONIC RING GEAR AND WAVED IT FROM ATOP THE BROADCAST TABLE!", type: "feud", matchMatch: "2 out of 3 Falls", formatKey: "1v1", formatCount: 2, logText: "🎭 {Superstar A} ripped away and desecrated {Superstar B}'s ring gear!" },
  { id: 35, image: "story_35.png", text: "{Superstar A} AND {Superstar B} BRAWLED TO THE UPPER TIER BEFORE {Superstar A} KNOCKED {Superstar B} OFF THE SCAFFOLDING!", type: "feud", matchMatch: "Ladder Match", formatKey: "1v1", formatCount: 2, logText: "🪜 {Superstar A} hurled {Superstar B} off the arena scaffolding!" },

  // --- BASELINE ALLIANCES (11-15, 36-40) ---
  { id: 11, image: "story_11.png", text: "{Superstar A} WAS GETTING DOUBLE-TEAMED WHEN {Superstar B} CHARGED DOWN THE RAMP WITH A CHAIR TO MAKE THE SAVE!", type: "alliance", matchMatch: "Normal Match", formatKey: "tag", formatCount: 4, logText: "🛡️ {Superstar B} saved {Superstar A} with a steel chair, forming an alliance!" },
  { id: 12, image: "story_12.png", text: "AFTER A HARD-HITTING CLASSIC, {Superstar A} AND {Superstar B} PULLED EACH OTHER OFF THE CANVAS AND SHOOK HANDS!", type: "alliance_only", logText: "🤝 {Superstar A} and {Superstar B} formed a mutual respect tag alliance!" },
  { id: 13, image: "story_13.png", text: "{Superstar A} APPROACHED {Superstar B} BACKSTAGE WITH A PROPOSITION TO TAKE OVER THE EWF DIVISION TOGETHER!", type: "alliance_only", logText: "💼 {Superstar A} and {Superstar B} signed a locker room alliance pact!" },
  { id: 14, image: "story_14.png", text: "FORCED TO TEAM UP BY THE GM, {Superstar A} AND {Superstar B} HIT A SIMULTANEOUS FINISHER TO SCORE THE WIN!", type: "alliance", matchMatch: "Normal Match", formatKey: "tag", formatCount: 4, logText: "⚡ {Superstar A} and {Superstar B} won their tag team trial and united!" },
  { id: 15, image: "story_15.png", text: "{Superstar A} SPRANG INTO ACTION AND THWARTED A SURPRISE MONEY IN THE BANK CASH-IN ATTACK ON {Superstar B}!", type: "alliance_only", logText: "🚨 {Superstar A} thwarted a surprise MITB cash-in on {Superstar B}!" },
  { id: 36, image: "story_36.png", text: "{Superstar A} AND {Superstar B} MET CENTER-RING THROUGH THE HAZE AND LOCKED FISTS IN A PACT TO TERRORIZE THE DIVISION!", type: "alliance_only", logText: "👊 {Superstar A} and {Superstar B} united in a locked-fist dominance pact!" },
  { id: 37, image: "story_37.png", text: "{Superstar A} AND {Superstar B} LAID OUT EVERY OFFICIAL AND SUPERSTAR IN SIGHT TO SEIZE TOTAL CONTROL OF THE BROADCAST!", type: "alliance", matchMatch: "Normal Match", formatKey: "tag", formatCount: 4, logText: "⚡ {Superstar A} and {Superstar B} executed a broadcast hostile takeover!" },
  { id: 38, image: "story_38.png", text: "{Superstar A} AND {Superstar B} WERE TRADING PUNCHES IN A LOCAL TAVERN BEFORE TEAMING UP TO CLEAR OUT THE BOUNCERS!", type: "alliance_only", logText: "🍻 {Superstar A} and {Superstar B} bonded in a tavern brawl and formed a team!" },
  { id: 39, image: "story_39.png", text: "{Superstar A} TOOK THE MICROPHONE, ANOINTED {Superstar B} AS THE HEIR APPARENT, AND FORMED A DOMINANT DYNASTY!", type: "alliance_only", logText: "👑 {Superstar A} anointed {Superstar B} as protégé to build a new dynasty!" },
  { id: 40, image: "story_40.png", text: "{Superstar A} WAS BEING SWARMED BY GOONS UNTIL THE LIGHTS CUT OUT AND {Superstar B} APPEARED TO DESTROY THEM!", type: "alliance", matchMatch: "Normal Match", formatKey: "tag", formatCount: 4, logText: "🔥 {Superstar A} and {Superstar B} cleared the ramp side-by-side in destruction!" },

  // --- BASELINE FLAVOR (16-25, 41-45) ---
  { id: 16, image: "story_16.png", text: "{Superstar A} SAT CROSS-LEGGED IN THE RING AND DELIVERED AN UNSCRIPTED, SCATHING TIRADE AGAINST {Superstar B}!", type: "flavor", logText: "🎤 {Superstar A} dropped an unscripted pipebomb on {Superstar B}!" },
  { id: 17, image: "story_17.png", text: "SECURITY AND ROAD AGENTS HAD TO PHYSICALLY SEPARATE {Superstar A} AND {Superstar B} IN THE GORILLA POSITION!", type: "flavor", logText: "📹 {Superstar A} and {Superstar B} had a tense standoff in the Gorilla Position!" },
  { id: 18, image: "story_18.png", text: "PRESS CONFERENCE CHAOS! {Superstar A} FLIPPED THE MEDIA TABLE AND LUNGED ACROSS THE DAIS AT {Superstar B}!", type: "flavor", logText: "🎙️ {Superstar A} flipped the media table attacking {Superstar B}!" },
  { id: 19, image: "story_19.png", text: "ARENA SECURITY FOOTAGE REVEALED THE MASKED ASSAILANT HAUNTING {Superstar B} WAS {Superstar A} ALL ALONG!", type: "flavor", logText: "👺 Security cameras unmasked {Superstar A} as the secret assailant!" },
  { id: 20, image: "story_20.png", text: "{Superstar A} VANDALIZED {Superstar B}'S PRIVATE DRESSING ROOM AND SPRAY-PAINTED AN OMINOUS WARNING!", type: "flavor", logText: "🎨 {Superstar A} vandalized {Superstar B}'s dressing room!" },
  { id: 21, image: "story_21.png", text: "{Superstar A} CRASHED {Superstar B}'S SIT-DOWN INTERVIEW AND TOSSED A GLASS OF WATER STRAIGHT INTO THEIR FACE!", type: "flavor", logText: "🍸 {Superstar A} threw a drink into {Superstar B}'s face in the green room!" },
  { id: 22, image: "story_22.png", text: "{Superstar A} EMERGED ONTO THE STAGE, STANDING MOTIONLESS IN THE SHADOWS AND GLARING SILENTLY AT {Superstar B}!", type: "flavor", logText: "⚡ {Superstar A} stared down {Superstar B} from the entrance ramp shadows!" },
  { id: 23, image: "story_23.png", text: "CAMERAS CAPTURED {Superstar A} SPEEDING THROUGH THE LOADING DOCK, TRAPPING {Superstar B} AGAINST A PRODUCTION TRUCK!", type: "flavor", logText: "🚗 {Superstar A} trapped {Superstar B} with a vehicle in the loading dock!" },
  { id: 24, image: "story_24.png", text: "{Superstar A} DRAMATICALLY TORE UP THE PROPOSED CONTRACT ON LIVE TV AND HUFFED THE MIC AT {Superstar B}!", type: "flavor", logText: "📜 {Superstar A} tore up the contract and threw the mic at {Superstar B}!" },
  { id: 25, image: "story_25.png", text: "LEAKED CELL PHONE FOOTAGE SHOWED {Superstar A} AND {Superstar B} IN A WILD LATE-NIGHT HOTEL LOBBY BRAWL!", type: "flavor", logText: "🏨 Leaked footage revealed {Superstar A} and {Superstar B} brawling in the hotel lobby!" },
  { id: 41, image: "story_41.png", text: "{Superstar A} DROVE A BEVERAGE TANKER TRUCK INTO THE ARENA AND DRENCHED {Superstar B} AND THE VIP SUITE WITH A HOSE!", type: "flavor", logText: "🥛 {Superstar A} hosed down {Superstar B} with a beverage truck!" },
  { id: 42, image: "story_42.png", text: "{Superstar A} DISGUISED THEMSELVES AS AN ORDERLY IN A HOSPITAL AND CLOBBERED {Superstar B} WITH A STAINLESS-STEEL BEDPAN!", type: "flavor", logText: "🏥 {Superstar A} hit {Superstar B} with a bedpan in a medical center!" },
  { id: 43, image: "story_43.png", text: "{Superstar A} PRESENTED {Superstar B} WITH A CUSTOM GIFT BOX ON LIVE TV, ONLY FOR IT TO REVEAL A CRUEL DECEPTION!", type: "flavor", logText: "🎁 {Superstar A} turned on {Superstar B} during a live gift presentation!" },
  { id: 44, image: "story_44.png", text: "{Superstar A} STOLE {Superstar B}'S CHAMPIONSHIP TROPHY AND THREW IT OFF A SUSPENSION BRIDGE INTO THE RIVER!", type: "flavor", logText: "🌉 {Superstar A} threw {Superstar B}'s trophy off a bridge!" },
  { id: 45, image: "story_45.png", text: "{Superstar A} AND {Superstar B} COLLIDED IN A CONTEST OF BRUTE STRENGTH THAT CAVED IN THE CANVAS AND BROKE THE TOP ROPE!", type: "flavor", logText: "💥 {Superstar A} and {Superstar B} snapped the ring ropes in a collision!" },

  // --- NEW FEUDS (46-51) ---
  { id: 46, image: "story_46.png", text: "CLEANUP ON AISLE FOUR! {Superstar A} TRACKED {Superstar B} OUTSIDE THE ARENA INTO A LOCAL SUPERMARKET, TURNING THE GROCERY AISLES INTO A WILD FOOD BRAWL!", type: "feud", matchMatch: "Falls Count Anywhere", formatKey: "1v1", formatCount: 2, logText: "🛒 {Superstar A} brawled with {Superstar B} through a local supermarket!" },
  { id: 47, image: "story_47.png", text: "{Superstar A} BURGLARIZED {Superstar B}'S LOCKER ROOM, STOLE THEIR SACRED PERSONAL TROPHY, AND THREATENED TO DESTROY IT IN FRONT OF THE WORLD!", type: "feud", matchMatch: "Hardcore Match", formatKey: "1v1", formatCount: 2, logText: "⚱️ {Superstar A} stole {Superstar B}'s sacred personal relic!" },
  { id: 48, image: "story_48.png", text: "EL CABALLERO STRIKES! {Superstar A} BLINDSIDED {Superstar B} DURING A LIVE TALK SHOW AND SHATTERED AN ACOUSTIC GUITAR STRAIGHT OVER THEIR HEAD!", type: "feud", matchMatch: "Tables Match", formatKey: "1v1", formatCount: 2, logText: "🎸 {Superstar A} smashed an acoustic guitar over {Superstar B}!" },
  { id: 49, image: "story_49.png", text: "{Superstar A} CORNERED {Superstar B} IN THE RING, PULLED A SET OF HEAVY BARBER CLIPPERS OUT OF A DUFFEL BAG, AND THREATENED TO SHAVE THEM BALD!", type: "feud", matchMatch: "Submission Match", formatKey: "1v1", formatCount: 2, logText: "✂️ {Superstar A} threatened to shave {Superstar B}'s head bald!" },
  { id: 50, image: "story_50.png", text: "AN OMINOUS CHILL ENGULFED THE ARENA! {Superstar A} ROLLED A FULL-SIZED WOODEN CASKET TO RINGSIDE WITH {Superstar B}'S NAME PAINTED ON THE LID!", type: "feud", matchMatch: "Last Man Standing", formatKey: "1v1", formatCount: 2, logText: "⚰️ {Superstar A} rolled an ominous personalized casket out for {Superstar B}!" },
  { id: 51, image: "story_51.png", text: "{Superstar A} PULLED A 10-POUND STEEL SLEDGEHAMMER FROM UNDERNEATH THE RING APRON AND DARED {Superstar B} TO STEP INSIDE THE ROPES!", type: "feud", matchMatch: "Hardcore Match", formatKey: "1v1", formatCount: 2, logText: "🔨 {Superstar A} pulled out a sledgehammer to threaten {Superstar B}!" },

  // --- NEW INJURY FEUDS (52-57) ---
  { id: 52, image: "story_52.png", text: "{Superstar A} TRAPPED {Superstar B}'S HEAD FLAT ACROSS THE STEEL RING STEPS AND DELIVERED A DEVASTATING CON-CHAIR-TO WITH A FOLDING CHAIR!", type: "injury_feud", matchMatch: "Hardcore Match", formatKey: "1v1", formatCount: 2, logText: "🪑 {Superstar A} delivered a brutal Con-Chair-To on the steel steps to {Superstar B}!" },
  { id: 53, image: "story_53.png", text: "{Superstar A} JAMMED A 10-POUND STEEL SLEDGEHAMMER BLUNT-FIRST INTO {Superstar B}'S THROAT, CRUSHING THEIR LARYNX BEFORE OFFICIALS COULD INTERVENE!", type: "injury_feud", matchMatch: "Last Man Standing", formatKey: "1v1", formatCount: 2, logText: "🔨 {Superstar A} crushed {Superstar B}'s trachea with a steel sledgehammer!" },
  { id: 54, image: "story_54.png", text: "TOTAL DISASTER! {Superstar A} BRAWLED WITH {Superstar B} HIGH ONTO THE ARENA PRODUCTION GANTRY AND HURLED THEM 15 FEET DOWN ONTO HARD FLIGHT CASES!", type: "injury_feud", matchMatch: "Falls Count Anywhere", formatKey: "1v1", formatCount: 2, logText: "💥 {Superstar A} threw {Superstar B} off the arena production balcony!" },
  { id: 55, image: "story_55.png", text: "THE SHOCKING BETRAYAL! {Superstar A} LEVELLED {Superstar B} WITH A VICIOUS SUPERKICK AND HURLED THEM HEAD-FIRST THROUGH A HUGE STUDIO MIRROR!", type: "injury_feud", matchMatch: "Tables Match", formatKey: "1v1", formatCount: 2, logText: "🪞 {Superstar A} threw {Superstar B} face-first through a plate-glass window!" },
  { id: 56, image: "story_56.png", text: "{Superstar A} TIPPED OVER A GIANT 20-FOOT EXTENSION LADDER, SENDING {Superstar B} PLUMMETING HEADLONG THROUGH TWO STACKED TABLES ON THE CONCRETE!", type: "injury_feud", matchMatch: "TLC Match", formatKey: "1v1", formatCount: 2, logText: "🪜 {Superstar A} sent {Superstar B} plunging off a giant ladder through stacked tables!" },
  { id: 57, image: "story_57.png", text: "{Superstar A} CORNERED {Superstar B} IN THE EMERGENCY BAY, TRAPPED THEIR SPINE IN THE AMBULANCE REAR FRAME, AND REPEATEDLY SLAMMED THE HEAVY DOORS SHUT!", type: "injury_feud", matchMatch: "Ambulance Match", formatKey: "1v1", formatCount: 2, logText: "🚑 {Superstar A} crushed {Superstar B} inside the heavy ambulance rear doors!" },

  // --- NEW ALLIANCE ONLY (58-60) ---
  { id: 58, image: "story_58.png", text: "BUSINESS IS OPEN! {Superstar A} AND {Superstar B} FORMED AN ENFORCER ALLIANCE OVER BEER AND CASH AT A BACKSTAGE POKER TABLE!", type: "alliance_only", logText: "🚪 {Superstar A} and {Superstar B} signed a backstage protection agency pact!" },
  { id: 59, image: "story_59.png", text: "THE UNTHINKABLE POWER PACT! ONCE BITTER ENEMIES, {Superstar A} AND {Superstar B} SHOOK HANDS TO FORM AN UNSTOPPABLE TWO-MAN COALITION!", type: "alliance_only", logText: "🤝 {Superstar A} and {Superstar B} united in a shocking Two-Man Power pact!" },
  { id: 60, image: "story_60.png", text: "AN UNLIKELY BOND! {Superstar A} PRESENTED A BIZARRE GIFT IN THE LOCKER ROOM, AND {Superstar B} AGREED TO DOMINATE TOGETHER!", type: "alliance_only", logText: "🎁 {Superstar A} won over {Superstar B} with a locker room peace offering!" },

  // --- NEW FLAVOR (61-65) ---
  { id: 61, image: "story_61.png", text: "CONCRETE CARNAGE IN THE PARKING LOT! {Superstar A} BACKED A CEMENT MIXER UP TO {Superstar B}'S SPORTS CAR AND FILLED IT TO THE BRIM WITH WET CEMENT!", type: "flavor", logText: "🚗 {Superstar A} filled {Superstar B}'s luxury car with wet cement!" },
  { id: 62, image: "story_62.png", text: "TOTAL DESECRATION! {Superstar A} STOLE {Superstar B}'S CHAMPIONSHIP STRAP, LAID IT FLAT ACROSS THE CONCRETE, AND SMASHED THE GOLD MEDALLION TO PIECES!", type: "flavor", logText: "🔨 {Superstar A} smashed {Superstar B}'s championship belt with a hammer!" },
  { id: 63, image: "story_63.png", text: "UNSTOPPABLE MACHINERY! {Superstar A} HIJACKED AN ARENA ZAMBONI AND DROVE IT STRAIGHT DOWN THE ENTRANCE RAMP THROUGH SECURITY LINES!", type: "flavor", logText: "🚜 {Superstar A} hijacked an arena Zamboni to crash {Superstar B}'s broadcast!" },
  { id: 64, image: "story_64.png", text: "AN EERIE MIDNIGHT TRANSMISSION! {Superstar A} STOOD IN A RAIN-SOAKED CEMETERY BESIDE A FRESH GRAVE WITH {Superstar B}'S NAME CHISELED INTO THE STONE!", type: "flavor", logText: "🪦 {Superstar A} broadcast an ominous cemetery vignette threatening {Superstar B}!" },
  { id: 65, image: "story_65.png", text: "RINGSIDE INCINERATION! {Superstar A} TOSSED {Superstar B}'S RING GEAR INTO A STEEL TRASH CAN IN THE CENTER OF THE RING AND SET IT ON FIRE!", type: "flavor", logText: "🔥 {Superstar A} burned {Superstar B}'s ring gear in a flaming steel trash can!" },

  // --- NEW BETRAYALS (66-68) ---
  { id: 66, image: "story_66.png", text: "THE THUMBS-DOWN BETRAYAL! WHILE HOISTING {Superstar B} IN CELEBRATION, {Superstar A} GAVE A COLD THUMBS-DOWN AND DROPPED THEM VIOLENTLY ON THE CANVAS!", type: "betrayal", matchMatch: "Hardcore Match", formatKey: "1v1", formatCount: 2, logText: "💔 BETRAYAL: {Superstar A} turned on partner {Superstar B} with a cold thumbs-down beatdown!" },
  { id: 67, image: "story_67.png", text: "PARTNERS NO MORE! IN THE MIDDLE OF PLAYING TO THE FANS, {Superstar A} SPUN {Superstar B} AROUND AND DROPPED THEM WITH A VICIOUS SUCKER-PUNCH!", type: "betrayal", matchMatch: "2 out of 3 Falls", formatKey: "1v1", formatCount: 2, logText: "💔 BETRAYAL: {Superstar A} blindsided tag partner {Superstar B} during their victory pose!" },
  { id: 68, image: "story_68.png", text: "BACKSTAGE JEALOUSY ERUPTS! {Superstar A} ACCUSED {Superstar B} OF HOGGING THE GLORY AND SMASHED A STEEL FOLDING CHAIR OVER THEIR SPINE!", type: "betrayal", matchMatch: "Falls Count Anywhere", formatKey: "1v1", formatCount: 2, logText: "💔 BETRAYAL: {Superstar A} attacked tag partner {Superstar B} backstage over jealousy!" },

  // --- NEW CONTENDERSHIPS (69-73) ---
  { id: 69, image: "story_69.png", text: "FRONT OFFICE DECREE! THE GENERAL MANAGER ANNOUNCED TONIGHT'S WINNER BETWEEN {Superstar A} AND {Superstar B} WILL BE CROWNED #1 CONTENDER!", type: "contendership", matchMatch: "Normal Match", formatKey: "1v1", formatCount: 2, logText: "⭐ ELIMINATOR: {Superstar A} and {Superstar B} booked in an official #1 Contender match!" },
  { id: 70, image: "story_70.png", text: "THE ULTIMATE TEST OF ENDURANCE! WITH A TITLE SHOT ON THE LINE, MANAGEMENT MANDATED A BRUTAL 2-OUT-OF-3 FALLS TRIAL BETWEEN {Superstar A} AND {Superstar B}!", type: "contendership", matchMatch: "2 out of 3 Falls", formatKey: "1v1", formatCount: 2, logText: "⭐ ENDURANCE TRIAL: {Superstar A} vs {Superstar B} in a 2-out-of-3 Falls #1 Contender match!" },
  { id: 71, image: "story_71.png", text: "EYES ON THE PRIZE! {Superstar A} AND {Superstar B} MET NOSE-TO-NOSE, BOTH POINTING UP AT THE CHAMPIONSHIP BANNER IN THE RAFTERS!", type: "contendership", matchMatch: "Falls Count Anywhere", formatKey: "1v1", formatCount: 2, logText: "⭐ STAKED CLAIM: {Superstar A} and {Superstar B} clash for the right to challenge for the gold!" },
  { id: 72, image: "story_72.png", text: "THE HARDCORE PROVING GROUND! TO PROVE THEY DESERVE THE #1 CONTENDER SPOT, {Superstar A} CHALLENGED {Superstar B} TO A BRUTAL NO DISQUALIFICATION WAR!", type: "contendership", matchMatch: "Hardcore Match", formatKey: "1v1", formatCount: 2, logText: "⭐ PROVING GROUND: {Superstar A} and {Superstar B} battle in a No DQ #1 Contender war!" },
  { id: 73, image: "story_73.png", text: "TAP OR SNAP! WITH THE TITLE SHOT ON THE LINE, {Superstar A} AND {Superstar B} AGREED TO A TECHNICAL SHOWDOWN WHERE ONLY A SUBMISSION CAN DECLARE THE TOP CONTENDER!", type: "contendership", matchMatch: "Submission Match", formatKey: "1v1", formatCount: 2, logText: "⭐ TAP OR SNAP: {Superstar A} vs {Superstar B} in a Submission #1 Contender match!" },

  // --- NEW TITLE VACATES (74-76) ---
  { id: 74, image: "story_74.png", text: "MEDICAL SURRENDER! {Superstar B} EMOTIONALLY SURRENDERED THE TITLE DUE TO SURGERY. THE GM DECLARED {Superstar A} AND A GRUDGE ENEMY WILL FIGHT TONIGHT FOR THE VACANT GOLD!", type: "title_vacate", matchMatch: "Normal Match", formatKey: "1v1", formatCount: 2, logText: "🩹 VACATED: {Superstar B} surrendered the Championship due to injury! {Superstar A} fights to crown a new king tonight!" },
  { id: 75, image: "story_75.png", text: "SEIZED BY THE BOARD! FOLLOWING A SCANDALOUS FINISH, {Superstar B} WAS STRIPPED OF THE GOLD. {Superstar A} CLASHES WITH A REBEL ENEMY TONIGHT IN A NO-DQ WAR TO CLAIM THE VACANT TITLE!", type: "title_vacate", matchMatch: "Hardcore Match", formatKey: "1v1", formatCount: 2, logText: "📜 VACATED: The Championship is stripped from {Superstar B}! {Superstar A} is booked in a No-DQ clash to crown a new Champion!" },
  { id: 76, image: "story_76.png", text: "THE PRIZE IS FORFEITED! {Superstar B} WAS STRIPPED OF THE TITLE AFTER REPEATEDLY FLOUTING THE RULES. {Superstar A} STEPPED FORWARD TO FIGHT FOR THE ABANDONED PRIZE IN FALLS COUNT ANYWHERE!", type: "title_vacate", matchMatch: "Falls Count Anywhere", formatKey: "1v1", formatCount: 2, logText: "🏆 VACATED: The Title is stripped! {Superstar A} and a rival fight in Falls Count Anywhere!" },

  // --- NEW HEIST DEMANDS (77-79) ---
  { id: 77, image: "story_77.png", text: "CALLING THEIR SHOT! {Superstar A} HOISTED THE BRIEFCASE HIGH AND DEMANDED REIGNING CHAMPION {Superstar B} MEET THEM TONIGHT IN AN EXTREME RULES TITLE WAR!", type: "heist_demand", matchMatch: "Hardcore Match", formatKey: "1v1", formatCount: 2, logText: "💼 HEIST DEMAND: {Superstar A} called their shot and cashed in on {Superstar B}!" },
  { id: 78, image: "story_78.png", text: "THE ULTIMATE OPPORTUNIST! AS A BATTERED {Superstar B} STRUGGLED TO STAND, {Superstar A} SPRINTED THROUGH THE SMOKE WITH BRIEFCASE IN HAND TO STEAL THE GOLD!", type: "heist_demand", matchMatch: "Normal Match", formatKey: "1v1", formatCount: 2, logText: "💼 HEIST OF THE CENTURY: {Superstar A} ambushed an exhausted {Superstar B} to cash in!" },
  { id: 79, image: "story_79.png", text: "BLUDGEONED BY THE CONTRACT! {Superstar A} SMASHED THE CORNER OF THE HEAVY STEEL BRIEFCASE STRAIGHT INTO {Superstar B}'S TEMPLE, HANDING OVER THE CONTRACT AS THE BELL RANG!", type: "heist_demand", matchMatch: "Hardcore Match", formatKey: "1v1", formatCount: 2, logText: "💼 BRUTAL CASH-IN: {Superstar A} clocked {Superstar B} with the briefcase to trigger a title bout!" }
];

// BATCH 15 ITEM 8: storylines about "Superstar B's championship" need B to actually hold a belt,
// and a storyline title match is for the belt B (or A) really holds, not always the World title.
const EWF_CHAMP_B_STORIES = [2, 44, 62];
function ewfBeltOf(id) {
  if (!id) return null;
  const h = (typeof getTitleHolders === 'function' ? getTitleHolders() : {}) || {};
  const info = { whc: ['World Heavyweight Championship', 'whc.png'], ic: ['Intercontinental Championship', 'ic_title.png'], hardcore: ['Hardcore Championship', 'hardcore.png'], us: ['United States Championship', ewfUsImg(h.us)] };
  for (const code of ['whc', 'ic', 'hardcore', 'us']) if (h[code] === id) return { code, name: info[code][0], img: info[code][1] };
  return null;
}
function ewfStoryTitleFor(wA, wB) {
  // BATCH 23: a vacated title goes back on the line
  if (typeof activeStoryline !== 'undefined' && activeStoryline && activeStoryline.type === 'title_vacate' && window.__ewfVacatedBelt) return window.__ewfVacatedBelt;
  return ewfBeltOf(wB && wB.id) || ewfBeltOf(wA && wA.id) || { code: 'whc', name: 'World Heavyweight Championship', img: 'whc.png' };
}
window.ewfBeltOf = ewfBeltOf;

// BATCH 16 ITEM 17 (Nicko's call): stories that booked TLC now book a Tables Match, the Ladder story
// books a Steel Cage Match, each only once unlocked (otherwise the usual locked-match fallbacks)
function ewfStoryMatchType(story) {
  let t = story && story.matchMatch;
  if (!t) return t;
  if (!story.isTitle && story.type !== 'title_vacate' && story.type !== 'heist_demand') {
    if (t === 'TLC Match') t = 'Tables Match';
    else if (t === 'Ladder Match') t = 'Steel Cage Match';
  }
  return (window.ewfSafeMatchType || (x => x))(t);
}
window.ewfStoryMatchType = ewfStoryMatchType;
// BATCH 16 ITEM 5: stories where the two superstars clash (allies shouldn't get these)
// BATCH 24 (story audit): two superstars who are feuding or have bad blood don't team up
function ewfPairAtWar(a, b) {
  if (!a || !b) return false;
  try { if (ewfRivalsOf(a).includes(b)) return true; } catch (e) {}
  try { if (window.EWFP && EWFP.load) { const r = ((EWFP.load() || {}).rel || {})[[a, b].sort().join('|')]; if (r && r.t === 'badblood') return true; } } catch (e) {}
  return false;
}

function ewfIsConfrontational(story) {
  return !!story && ['feud', 'injury_feud', 'flavor', 'heist_demand', 'title_vacate', 'contendership'].includes(story.type);
}

function openStorylineModal(forcedA = null, forcedB = null, isBreakingNews = false) {
  if (!forcedA && typeof ensureRosterReady === 'function' && !ensureRosterReady(2)) return; // BATCH 7 ITEM 14
  if (typeof turnOffOtherModes === 'function') turnOffOtherModes('');
  const gmLevel = typeof getGMLevel === 'function' ? getGMLevel() : 1;
  const allWrestlers = getUnlockedWrestlers().filter(w => !getInjuryRecord(w.id));
  const activeAlliances = getAlliances();
  const mitbHolder = getMitbHolder();
  const currentHolders = getTitleHolders();
  
  if (allWrestlers.length < 2 && (!forcedA || !forcedB)) {
    alert("Need at least 2 active, uninjured superstars for a storyline!");
    return;
  }

  // BATCH 16 ITEM 5: allies don't get fight stories. Alliance-ending stories (the betrayals and story 8)
  // need an alliance and are rare: about 1 roll in 7.
  const allowBreakup16 = window.__ewfForceStoryId != null || Math.random() < 1 / 7;
  const forcedAllies16 = !!(forcedA && forcedB && areInSameAlliance(forcedA.id, forcedB.id));
  const eligibleStorylines = storylines.filter(story => {
    const breakup16 = story.type === 'betrayal' || !!story.dissolveAlliance;
    if (breakup16 && (!allowBreakup16 || !activeAlliances || !activeAlliances.length)) return false;
    if (forcedAllies16 && !breakup16 && ewfIsConfrontational(story)) return false;
    // During an active show session, restrict storyline rolls strictly to flavor/alliance vignettes
    if (window.activeShowSession) {
      if (story.type !== 'flavor' && story.type !== 'alliance_only') return false;
    }

    if (story.type === 'injury_feud' && gmLevel < 3) return false;
    // BATCH 26 (Nicko): straight after two superstars fight each other, a story about one of them COSTING the other
    // a win makes no sense (Mankind lost to Stone Cold, then "costed Stone Cold a crucial win"). Not for that pair.
    if (forcedA && forcedB && /COSTING \{Superstar [AB]\}/i.test(story.text || '')) return false;
    if (EWF_CHAMP_B_STORIES.includes(story.id)) {
      if (forcedA && forcedB) { if (!ewfBeltOf(forcedA.id) && !ewfBeltOf(forcedB.id)) return false; }
      else if (!allWrestlers.some(w => ewfBeltOf(w.id))) return false;
    }
    if (story.matchMatch && typeof isMatchTypeLocked === 'function' && isMatchTypeLocked(ewfStoryMatchType(story)).locked) return false;
    
    if (story.type === 'alliance' || story.type === 'alliance_only') {
      const hasTeamA = activeAlliances.some(a => a.p1 === (forcedA ? forcedA.id : null) || a.p2 === (forcedA ? forcedA.id : null));
      const hasTeamB = activeAlliances.some(a => a.p1 === (forcedB ? forcedB.id : null) || a.p2 === (forcedB ? forcedB.id : null));
      if (hasTeamA || hasTeamB) return false;
      if (forcedA && forcedB && ewfPairAtWar(forcedA.id, forcedB.id)) return false;
      // BATCH 19: a new team needs two superstars who aren't already in a team (it used to fall back to
      // anyone, e.g. Rock & Austin straight after Rock 'n' Sock and Triple H & Austin had just formed)
      if (!(forcedA && forcedB) && allWrestlers.filter(w => !activeAlliances.some(a => a.p1 === w.id || a.p2 === w.id)).length < 2) return false;
    }

    if (story.type === 'betrayal') {
      if (!activeAlliances || activeAlliances.length === 0) return false;
      const al = activeAlliances[0];
      const p1 = allWrestlers.find(w => w.id === al.p1);
      const p2 = allWrestlers.find(w => w.id === al.p2);
      if (!p1 || !p2) return false;
    }

    if (story.type === 'heist_demand') {
      if (!mitbHolder || getInjuryRecord(mitbHolder.id)) return false;
      const targetChampId = currentHolders.whc || currentHolders.ic;
      if (!targetChampId || targetChampId === mitbHolder.id) return false;
      const champ = allWrestlers.find(w => w.id === targetChampId);
      if (!champ) return false;
    }

    if (story.type === 'title_vacate') {
      const champId = currentHolders.whc || currentHolders.ic;
      if (!champId) return false;
      const champ = allWrestlers.find(w => w.id === champId);
      if (!champ) return false;
    }

    // BATCH 11 ITEM 9: the champion can't fight to become #1 contender for their own title
    if (story.type === 'contendership') {
      const champId = currentHolders.whc;
      if (forcedA && forcedB && champId && (forcedA.id === champId || forcedB.id === champId)) return false;
      if (!(forcedA && forcedB) && allWrestlers.filter(w => w.id !== champId).length < 2) return false;
    }

    return true;
  });

  if (eligibleStorylines.length === 0) {
    if (!window.activeShowSession) {
      alert("No eligible storylines available right now!");
    }
    return;
  }

  activeStoryline = eligibleStorylines[Math.floor(Math.random() * eligibleStorylines.length)];
  // test hook (used by the automated story check; does nothing in normal play)
  if (window.__ewfForceStoryId != null) {
    const f = eligibleStorylines.find(x => x.id === window.__ewfForceStoryId);
    window.__ewfForceStoryOk = !!f;
    if (!f) return;
    activeStoryline = f;
  }
  // BATCH 16 ITEMS 17 & 25: TLC/Ladder are title-only now and Hardcore needs its present, so the
  // booked match type can differ from the story's (the story text and picture never change)
  if (activeStoryline && activeStoryline.matchMatch) {
    const mt16 = ewfStoryMatchType(activeStoryline);
    if (mt16 !== activeStoryline.matchMatch) activeStoryline = Object.assign({}, activeStoryline, { matchMatch: mt16 });
  }

  if ((activeStoryline.type === 'betrayal' || activeStoryline.dissolveAlliance) && activeAlliances.length > 0) {
    let al = activeAlliances[0];
    if (forcedA && forcedB && areInSameAlliance(forcedA.id, forcedB.id)) {
      al = activeAlliances.find(a => (a.p1 === forcedA.id && a.p2 === forcedB.id) || (a.p1 === forcedB.id && a.p2 === forcedA.id));
    } else if (activeAlliances.length > 1) {
      al = activeAlliances[Math.floor(Math.random() * activeAlliances.length)];
    }
    activeStoryWrestlerA = allWrestlers.find(w => w.id === al.p1);
    activeStoryWrestlerB = allWrestlers.find(w => w.id === al.p2);
  } else if (activeStoryline.type === 'heist_demand') {
    activeStoryWrestlerA = allWrestlers.find(w => w.id === mitbHolder.id);
    const champId = currentHolders.whc || currentHolders.ic;
    activeStoryWrestlerB = allWrestlers.find(w => w.id === champId);
  } else if (activeStoryline.type === 'title_vacate') {
    const champId = currentHolders.whc || currentHolders.ic;
    activeStoryWrestlerB = allWrestlers.find(w => w.id === champId);
    const challengers = allWrestlers.filter(w => w.id !== champId);
    activeStoryWrestlerA = challengers[Math.floor(Math.random() * challengers.length)] || allWrestlers[0];
  } else if (forcedA && forcedB && !getInjuryRecord(forcedA.id) && !getInjuryRecord(forcedB.id)) {
    activeStoryWrestlerA = forcedA;
    activeStoryWrestlerB = forcedB;
  } else if (forcedA && forcedB) {
    const uninjured = allWrestlers.filter(w => w.id !== forcedA.id && w.id !== forcedB.id);
    activeStoryWrestlerA = !getInjuryRecord(forcedA.id) ? forcedA : (uninjured[0] || forcedA);
    activeStoryWrestlerB = !getInjuryRecord(forcedB.id) ? forcedB : (uninjured[1] || forcedB);
  } else {
    const shuffled = [...allWrestlers].sort(() => Math.random() - 0.5);
    if (activeStoryline.type === 'alliance' || activeStoryline.type === 'alliance_only') {
      const freeAgents = shuffled.filter(w => !activeAlliances.some(a => a.p1 === w.id || a.p2 === w.id));
      if (freeAgents.length >= 2) {
        activeStoryWrestlerA = freeAgents[0];
        activeStoryWrestlerB = freeAgents[1];
      } else {
        activeStoryWrestlerA = shuffled[0];
        activeStoryWrestlerB = shuffled[1];
      }
    } else if (activeStoryline.type === 'contendership') {
      const contenders = shuffled.filter(w => w.id !== currentHolders.whc);
      activeStoryWrestlerA = contenders[0] || shuffled[0];
      activeStoryWrestlerB = contenders[1] || shuffled[1];
    } else {
      activeStoryWrestlerA = shuffled[0];
      activeStoryWrestlerB = shuffled[1];
    }
  }

  // BATCH 10: bad guys lean into the villain roles (story text and consequences unchanged)
  if (window.EWFP && typeof EWFP.castStory === 'function') {
    const cast = EWFP.castStory(activeStoryline, activeStoryWrestlerA, activeStoryWrestlerB, !!(forcedA && forcedB), allWrestlers);
    if (cast && cast[0] && cast[1] && cast[0].id !== cast[1].id) { activeStoryWrestlerA = cast[0]; activeStoryWrestlerB = cast[1]; }
  }
  // BATCH 24 (Nicko): after a match the story is passed (winner, opponent). In an attack story Superstar A is the
  // attacker, and a winner jumping the person they just beat makes no sense, so the beaten one does the attacking.
  if (forcedA && forcedB && ['feud', 'injury_feud', 'flavor', 'betrayal'].includes(activeStoryline.type)
      && activeStoryWrestlerA && activeStoryWrestlerB && activeStoryWrestlerA.id === forcedA.id && activeStoryWrestlerB.id === forcedB.id) {
    activeStoryWrestlerA = forcedB; activeStoryWrestlerB = forcedA;
  }
  // BATCH 19: the villain casting can swap people around; a new-team story must still be two free agents
  if ((activeStoryline.type === 'alliance' || activeStoryline.type === 'alliance_only') && activeStoryWrestlerA && activeStoryWrestlerB) {
    const teamed19 = w => activeAlliances.some(a => a.p1 === w.id || a.p2 === w.id);
    let nd28 = []; try { nd28 = JSON.parse(localStorage.getItem('ewf_summit_declined') || '[]'); } catch (e) {}
    const said28 = (x, y) => nd28.includes([x.id, y.id].sort().join('|'));   // BATCH 28: GM Ellis already said NO DEAL to this pair
    if (teamed19(activeStoryWrestlerA) || teamed19(activeStoryWrestlerB) || ewfPairAtWar(activeStoryWrestlerA.id, activeStoryWrestlerB.id) || said28(activeStoryWrestlerA, activeStoryWrestlerB)) {
      const free19 = allWrestlers.filter(w => !teamed19(w)).sort(() => Math.random() - 0.5);
      let pair24 = null;
      for (let i = 0; i < free19.length && !pair24; i++) for (let j = i + 1; j < free19.length && !pair24; j++)
        if (!ewfPairAtWar(free19[i].id, free19[j].id) && !said28(free19[i], free19[j])) pair24 = [free19[i], free19[j]];
      if (pair24) { activeStoryWrestlerA = pair24[0]; activeStoryWrestlerB = pair24[1]; }
      else if (!(forcedA && forcedB)) return;   // nobody left who could team up: no story this time
    }
  }
  if (EWF_CHAMP_B_STORIES.includes(activeStoryline.id) && !ewfBeltOf(activeStoryWrestlerB && activeStoryWrestlerB.id)) {
    if (ewfBeltOf(activeStoryWrestlerA && activeStoryWrestlerA.id)) {
      const t = activeStoryWrestlerA; activeStoryWrestlerA = activeStoryWrestlerB; activeStoryWrestlerB = t;
    } else {
      const champs = allWrestlers.filter(w => ewfBeltOf(w.id) && (!activeStoryWrestlerA || w.id !== activeStoryWrestlerA.id));
      if (champs.length) activeStoryWrestlerB = champs[Math.floor(Math.random() * champs.length)];
    }
  }

  // BATCH 16 ITEM 5: never cast two allies against each other (unless it's a story that ends the alliance)
  if (activeStoryWrestlerA && activeStoryWrestlerB && areInSameAlliance(activeStoryWrestlerA.id, activeStoryWrestlerB.id)
      && activeStoryline.type !== 'betrayal' && !activeStoryline.dissolveAlliance && ewfIsConfrontational(activeStoryline)) {
    const keepB = EWF_CHAMP_B_STORIES.includes(activeStoryline.id) || ['title_vacate', 'heist_demand'].includes(activeStoryline.type);
    const pool16 = allWrestlers.filter(w => w.id !== activeStoryWrestlerA.id && w.id !== activeStoryWrestlerB.id).sort(() => Math.random() - 0.5);
    const newA = pool16.find(w => !areInSameAlliance(w.id, activeStoryWrestlerB.id) && !(activeStoryline.type === 'contendership' && w.id === currentHolders.whc));
    const newB = !keepB && pool16.find(w => !areInSameAlliance(activeStoryWrestlerA.id, w.id));
    if (activeStoryline.type === 'heist_demand') return;   // the MITB holder and the champ are mates: no story this time
    if (newA) activeStoryWrestlerA = newA;
    else if (newB) activeStoryWrestlerB = newB;
    else return;                                            // nobody else to use: skip the storyline this time
  }

  // BATCH 19: ONE FEUD AT A TIME. Feud stories use the existing rival pair or two superstars with no feud.
  if ((activeStoryline.type === 'feud' || activeStoryline.type === 'injury_feud') && activeStoryWrestlerA && activeStoryWrestlerB
      && !ewfCanFeud(activeStoryWrestlerA.id, activeStoryWrestlerB.id)) {
    const fit19 = id => allWrestlers.find(w => w.id === id);
    const okPair = (x, y) => x && y && x.id !== y.id && !areInSameAlliance(x.id, y.id) && ewfCanFeud(x.id, y.id);
    let fixed19 = false;
    for (const [keep, other] of [[activeStoryWrestlerA, 'B'], [activeStoryWrestlerB, 'A']]) {
      const r = ewfRivalsOf(keep.id).map(fit19).find(Boolean);
      if (r && okPair(keep, r)) { if (other === 'B') activeStoryWrestlerB = r; else activeStoryWrestlerA = r; fixed19 = true; break; }
    }
    if (!fixed19) {
      const pool19 = allWrestlers.slice().sort(() => Math.random() - 0.5);
      outer19: for (const x of pool19) for (const y of pool19) { if (okPair(x, y)) { activeStoryWrestlerA = x; activeStoryWrestlerB = y; fixed19 = true; break outer19; } }
    }
    if (!fixed19) return; // everyone's tied up in feuds: no feud story this time
  }

  setElDisplay('storylineModal', 'flex');
  setElDisplay('storyScreen1', 'flex');
  setElDisplay('storyScreen2', 'none');
  setElDisplay('storyContinueBtn', 'none');

  const titleEl = document.getElementById('storyModalTitle');
  if (titleEl) {
    if (isBreakingNews) {
      titleEl.innerText = "🚨 BREAKING EWF NEWS 🚨";
      titleEl.style.color = "#ff0000";
      titleEl.style.textShadow = "0 0 15px rgba(255,0,0,0.8)";
    } else {
      titleEl.innerText = "EWF STORYLINE WIRE";
      titleEl.style.color = "#ffd700";
      titleEl.style.textShadow = "0 0 10px rgba(255,215,0,0.5)";
    }
  }

  if (isBreakingNews) {
    if (typeof playBreakingNewsAudio === 'function') playBreakingNewsAudio();
    if (typeof triggerCameraFlash === 'function') triggerCameraFlash();
  }

  const imgEl = document.getElementById('storySceneImage');
  const frameEl = document.getElementById('storyImageFrame');
  if (imgEl && frameEl) { 
    imgEl.src = activeStoryline.image; 
    frameEl.style.display = 'block'; 
  }

  const badgeA = document.getElementById('storyBadgeA');
  const badgeB = document.getElementById('storyBadgeB');
  if (badgeA) {
    badgeA.innerHTML = `<img src="${activeStoryWrestlerA.image}" onerror="handleImgError(this, '${activeStoryWrestlerA.id}')"><span>${activeStoryWrestlerA.name}</span>`;
    badgeA.classList.remove('popped');
    badgeA.style.display = 'none';
  }
  if (badgeB) {
    badgeB.innerHTML = `<img src="${activeStoryWrestlerB.image}" onerror="handleImgError(this, '${activeStoryWrestlerB.id}')"><span>${activeStoryWrestlerB.name}</span>`;
    badgeB.classList.remove('popped');
    badgeB.style.display = 'none';
  }

  const logToSave = activeStoryline.logText.replace(/{Superstar A}/g, activeStoryWrestlerA.name).replace(/{Superstar B}/g, activeStoryWrestlerB.name);
  if (typeof saveHistoryLog === 'function') saveHistoryLog(logToSave, 'match');

  if (typeof logShowFalloutEvent === 'function') {
    logShowFalloutEvent('cutscene', `🎬 STORYLINE WIRE: ${logToSave}`);
  }

  if (window.EWFP && typeof EWFP.applyStory === 'function') EWFP.applyStory(activeStoryline, activeStoryWrestlerA, activeStoryWrestlerB); // BATCH 10

  if (activeStoryline.type === 'injury_feud') {
    const result = inflictInjury(activeStoryWrestlerB.id);
    if (result) {
      addOrUpdateRivalry(activeStoryWrestlerA.id, activeStoryWrestlerB.id, activeStoryline.matchMatch, 2);
      if (typeof saveHistoryLog === 'function') {
        saveHistoryLog(`🚑 HOSPITAL ADMISSION: ${activeStoryWrestlerB.name.toUpperCase()} suffered a ${result.severity.toUpperCase()} injury (out for ${result.matchesRemaining} week${result.matchesRemaining === 1 ? '' : 's'})!`, 'medical');
      }
    }
  } else if (activeStoryline.type === 'feud') {
    addOrUpdateRivalry(activeStoryWrestlerA.id, activeStoryWrestlerB.id, activeStoryline.matchMatch, 1);
  }

  startStorylineTypewriter(activeStoryline.text, activeStoryWrestlerA, activeStoryWrestlerB);
}

// Story cards pop out with a camera flash sound (Batch 12 tweak)
function storyCardFlash() {
  const flash = document.getElementById('flashOverlay');
  if (flash) { flash.classList.remove('flash-anim'); void flash.offsetWidth; flash.classList.add('flash-anim'); setTimeout(() => flash.classList.remove('flash-anim'), 400); }
  try { const a = new Audio('camera_flash.mp3'); a.volume = 0.9; a.play().catch(() => {}); } catch (e) {}
}

function startStorylineTypewriter(rawText, wrestlerA, wrestlerB) {
  const container = document.getElementById('storyNarrativeText');
  container.innerHTML = '';

  try {
    typewriterSound.currentTime = 0;
    typewriterSound.play().catch(() => {});
  } catch (e) {}

  let tokens = [];
  const parts = rawText.split(/({Superstar A}|{Superstar B})/g);
  parts.forEach(p => {
    if (p === '{Superstar A}') {
      tokens.push({ text: wrestlerA.name.toUpperCase(), cls: 'story-name-a', isA: true });
    } else if (p === '{Superstar B}') {
      tokens.push({ text: wrestlerB.name.toUpperCase(), cls: 'story-name-b', isB: true });
    } else if (p.length > 0) {
      tokens.push({ text: p, cls: '' });
    }
  });

  let tokenIdx = 0;
  let charIdx = 0;
  let currentSpan = null;

  clearInterval(typeWriterInterval);
  typeWriterInterval = setInterval(() => {
    if (tokenIdx >= tokens.length) {
      clearInterval(typeWriterInterval);
      try { typewriterSound.pause(); } catch (e) {}
      setElDisplay('storyContinueBtn', 'block');
      return;
    }

    const curToken = tokens[tokenIdx];
    if (charIdx === 0) {
      currentSpan = document.createElement('span');
      if (curToken.cls) currentSpan.className = curToken.cls;
      container.appendChild(currentSpan);

      if (curToken.isA) {
        storyCardFlash();
        const badgeA = document.getElementById('storyBadgeA');
        if (badgeA) { badgeA.style.display = 'flex'; badgeA.classList.add('popped'); }
      } else if (curToken.isB) {
        storyCardFlash();
        const badgeB = document.getElementById('storyBadgeB');
        if (badgeB) { badgeB.style.display = 'flex'; badgeB.classList.add('popped'); }
      }
    }

    currentSpan.textContent += curToken.text[charIdx];
    charIdx++;

    if (charIdx >= curToken.text.length) {
      tokenIdx++;
      charIdx = 0;
    }
  }, 70);
}

function proceedToStoryScreen2() {
  clearInterval(typeWriterInterval);
  try { typewriterSound.pause(); } catch (e) {}

  setElDisplay('storyScreen1', 'none');
  setElDisplay('storyScreen2', 'flex');

  document.getElementById('storyWrestlerAImg').src = activeStoryWrestlerA.image;
  document.getElementById('storyWrestlerAName').innerText = activeStoryWrestlerA.name;

  document.getElementById('storyWrestlerBImg').src = activeStoryWrestlerB.image;
  document.getElementById('storyWrestlerBName').innerText = activeStoryWrestlerB.name;

  const banner = document.getElementById('storyConsequenceBanner');
  const bookBtn = document.getElementById('storyBookMatchBtn');

  let sanctionBtn = document.getElementById('storySanctionMatchBtn');
  if (!sanctionBtn && bookBtn && bookBtn.parentElement) {
    sanctionBtn = document.createElement('button');
    sanctionBtn.id = 'storySanctionMatchBtn';
    sanctionBtn.className = 'action-btn btn-gold';
    sanctionBtn.style.cssText = 'display:none; margin-top:8px; width:100%; font-family:"Russo One", sans-serif; font-size:0.9rem; padding:10px; box-shadow:0 0 15px rgba(255,215,0,0.5);';
    sanctionBtn.innerText = '📋 SAVE IT FOR THE NEXT SHOW';
    sanctionBtn.onclick = () => window.sanctionStorylineForNextBroadcast();
    bookBtn.parentElement.appendChild(sanctionBtn);
  }

  if (typeof playBreakingNewsAudio === 'function') {
    playBreakingNewsAudio();
  }

  const showSanctionOption = () => {
    if (sanctionBtn) {
      sanctionBtn.style.display = 'block';
    }
  };

  const hideSanctionOption = () => {
    if (sanctionBtn) {
      sanctionBtn.style.display = 'none';
    }
  };

  if (activeStoryline.type === 'injury_feud' || activeStoryline.type === 'feud') {
    const isInj = activeStoryline.type === 'injury_feud';
    banner.innerText = isInj ? `🚑 INJURY INFLICTED: REVENGE ${activeStoryline.matchMatch.toUpperCase()} BOOKED!` : `💥 MATCH BOOKED: ${activeStoryline.matchMatch.toUpperCase()} 💥`;
    banner.style.display = 'block';
    bookBtn.style.display = 'block';
    bookBtn.innerText = '⚔️ FIGHT RIGHT NOW ➔';
    showSanctionOption();
    // BATCH 24 (story audit): the injured superstar can't fight tonight. The revenge match waits until they're fit.
    const hurtB24 = isInj && typeof getInjuryRecord === 'function' && activeStoryWrestlerB && getInjuryRecord(activeStoryWrestlerB.id);
    if (sanctionBtn) sanctionBtn.innerText = hurtB24 ? `📋 BOOK IT FOR WHEN ${activeStoryWrestlerB.name.toUpperCase()} IS BACK` : '📋 SAVE IT FOR THE NEXT SHOW';
    if (hurtB24) {
      bookBtn.style.display = 'none';
      banner.innerText = `🚑 INJURY INFLICTED: REVENGE ${activeStoryline.matchMatch.toUpperCase()} WHEN ${activeStoryWrestlerB.name.toUpperCase()} RETURNS!`;
    }

    if (activeStoryline.dissolveAlliance) {
      disbandAlliance(activeStoryWrestlerA.id, activeStoryWrestlerB.id);
    }
  } else if (activeStoryline.type === 'betrayal') {
    disbandAlliance(activeStoryWrestlerA.id, activeStoryWrestlerB.id);
    addOrUpdateRivalry(activeStoryWrestlerA.id, activeStoryWrestlerB.id, "Locker Room Betrayal", 2);

    banner.innerText = `💔 PARTNERSHIP SHATTERED: GRUDGE ${activeStoryline.matchMatch.toUpperCase()} BOOKED!`;
    banner.style.display = 'block';
    bookBtn.style.display = 'block';
    bookBtn.innerText = '⚔️ FIGHT RIGHT NOW ➔';
    showSanctionOption();
  } else if (activeStoryline.type === 'contendership') {
    banner.innerText = `⭐ #1 CONTENDER ELIMINATOR: ${activeStoryline.matchMatch.toUpperCase()}!`;
    banner.style.display = 'block';
    bookBtn.style.display = 'block';
    bookBtn.innerText = '⚔️ FIGHT RIGHT NOW ➔';
    showSanctionOption();
  } else if (activeStoryline.type === 'title_vacate') {
    const holders = getTitleHolders();
    let vacated = 'whc';
    if (holders.whc === activeStoryWrestlerB.id) holders.whc = null;
    else if (holders.ic === activeStoryWrestlerB.id) { holders.ic = null; vacated = 'ic'; }
    else holders.whc = null;
    setTitleHolders(holders);
    if (typeof renderGrid === 'function') renderGrid();
    // BATCH 23 (Nicko): the champion who gave up the belt doesn't fight for it. Superstar A faces a GRUDGE ENEMY
    // (their feud rival or someone with bad blood, otherwise anyone fit) for the belt that was just vacated.
    try {
      window.__ewfVacatedBelt = vacated === 'ic' ? { code: 'ic', name: 'Intercontinental Championship', img: 'ic_title.png' } : { code: 'whc', name: 'World Heavyweight Championship', img: 'whc.png' };
      const exChamp = activeStoryWrestlerB, A = activeStoryWrestlerA;
      const fitW = getUnlockedWrestlers().filter(w => w && w.id !== A.id && w.id !== exChamp.id && !(typeof getInjuryRecord === 'function' && getInjuryRecord(w.id)));
      let foe = null;
      const rivIds = (typeof ewfRivalsOf === 'function' ? ewfRivalsOf(A.id) : []);
      foe = fitW.find(w => rivIds.includes(w.id)) || null;
      if (!foe && window.EWFP && EWFP.load) { const st = EWFP.load(); foe = fitW.find(w => { const r = (st.rel || {})[[A.id, w.id].sort().join('|')]; return r && r.t === 'badblood'; }) || null; }
      if (!foe) foe = fitW.filter(w => !(typeof areInSameAlliance === 'function' && areInSameAlliance(A.id, w.id))).sort(() => Math.random() - 0.5)[0] || fitW[0] || null;
      if (foe) {
        activeStoryWrestlerB = foe;
        const bi = document.getElementById('storyWrestlerBImg'), bn = document.getElementById('storyWrestlerBName');
        if (bi) bi.src = foe.image;
        if (bn) bn.innerText = foe.name;
      }
    } catch (e) { console.warn('vacate', e); }

    banner.innerText = `🏆 TITLE VACATED: CLASH TO CROWN A NEW CHAMPION!`;
    banner.style.display = 'block';
    bookBtn.style.display = 'block';
    bookBtn.innerText = '⚔️ FIGHT RIGHT NOW ➔';
    showSanctionOption();
  } else if (activeStoryline.type === 'heist_demand') {
    banner.innerText = `💼 MITB CASH-IN: IT'S ON!`;
    banner.style.display = 'block';
    bookBtn.style.display = 'block';
    bookBtn.innerText = '⚔️ FIGHT RIGHT NOW ➔';
    showSanctionOption();
  } else if (activeStoryline.type === 'alliance' || activeStoryline.type === 'alliance_only') {
    saveAlliance(activeStoryWrestlerA.id, activeStoryWrestlerB.id, `${activeStoryWrestlerA.name} & ${activeStoryWrestlerB.name}`, '#d4af37');
    if (typeof renderGrid === 'function') renderGrid();

    banner.innerText = `🤝 ALLIANCE FORMED: NEW TAG TEAM PACT!`;
    banner.style.display = 'block';

    if (activeStoryline.type === 'alliance') {
      bookBtn.style.display = 'block';
      bookBtn.innerText = window.activeShowSession ? '⚔️ ADD TAG MATCH TO TONIGHT ➔' : '⚔️ TAG MATCH RIGHT NOW ➔';
      // BATCH 28 (Nicko): the new team's first tag match can wait for the next show too
      showSanctionOption();
      if (sanctionBtn) sanctionBtn.innerText = '📋 SAVE THE TAG MATCH FOR THE NEXT SHOW';
    } else {
      bookBtn.style.display = 'none';
      hideSanctionOption();
    }
  } else {
    banner.innerText = `📜 STORYLINE ARCHIVED TO HISTORY`;
    banner.style.display = 'block';
    bookBtn.style.display = 'none';
    hideSanctionOption();
  }
}

function closeStorylineModal() { 
  clearInterval(typeWriterInterval); 
  try { typewriterSound.pause(); } catch (e) {}
  setElDisplay('storylineModal', 'none'); 

  if (window.activeShowSession && typeof renderBookShowCardModal === 'function') {
    setElDisplay('bookShowCardModal', 'flex');
    renderBookShowCardModal();
  }
}

// BATCH 28: who the brand new team faces. Another team if there's one free, otherwise two fit superstars who aren't partners of theirs.
function ewfNewTeamOpponents(wA, wB) {
  const fit = getUnlockedWrestlers().filter(w => w && w.id !== wA.id && w.id !== wB.id && !(typeof getInjuryRecord === 'function' && getInjuryRecord(w.id)));
  const ids = new Set(fit.map(w => w.id));
  const teams = (getAlliances() || []).filter(a => a && ids.has(a.p1) && ids.has(a.p2)).sort(() => Math.random() - 0.5);
  if (teams.length) return [fit.find(w => w.id === teams[0].p1), fit.find(w => w.id === teams[0].p2)];
  const sh = fit.sort(() => Math.random() - 0.5);
  return sh.length >= 2 ? [sh[0], sh[1]] : null;
}
window.ewfNewTeamOpponents = ewfNewTeamOpponents;

function sanctionStorylineForNextBroadcast() {
  const story = activeStoryline;
  const wA = activeStoryWrestlerA;
  const wB = activeStoryWrestlerB;

  if (!story || !wA || !wB) return;

  if (story.type === 'alliance') {   // BATCH 28: the new team's first tag match, saved for the next show
    const opp = ewfNewTeamOpponents(wA, wB);
    if (!opp) { closeStorylineModal(); return; }
    const ok = window.ewfQueueBooking ? window.ewfQueueBooking({ participants: [wA, wB, opp[0], opp[1]], matchType: story.matchMatch || 'Normal Match', formatKey: 'tag',
      isTitleMatch: false, isCareerMatch: false, storyType: story.type, storyId: story.id, feudStake: '🤝 NEW TAG TEAM', originText: `New team: ${wA.name} & ${wB.name}` }) : false;
    if (ok === false) return;
    closeStorylineModal();
    if (typeof saveHistoryLog === 'function') saveHistoryLog(`📋 BOOKED FOR THE NEXT SHOW: ${wA.name.toUpperCase()} & ${wB.name.toUpperCase()} vs ${opp[0].name.toUpperCase()} & ${opp[1].name.toUpperCase()} [TAG MATCH]`, 'booking');
    alert(`📋 TAG MATCH BOOKED FOR THE NEXT SHOW!\n\n${wA.name.toUpperCase()} & ${wB.name.toUpperCase()} vs ${opp[0].name.toUpperCase()} & ${opp[1].name.toUpperCase()}\n\nOpen "BOOK A SHOW" to generate the event!`);
    if (typeof renderGrid === 'function') renderGrid();
    return;
  }

  const isTitle = !!(story.isTitle || story.type === 'title_vacate' || story.type === 'heist_demand');
  const matchType = story.matchMatch || "Normal Match";

  const scheduledMatch = {
    w1: wA,
    w2: wB,
    matchType: matchType,
    formatKey: "1v1",
    isTitleMatch: isTitle,
    titleCode: isTitle ? ewfStoryTitleFor(wA, wB).code : null,
    titleName: isTitle ? ewfStoryTitleFor(wA, wB).name : null,
    titleImg: isTitle ? ewfStoryTitleFor(wA, wB).img : null,
    isCareerMatch: false,
    storyType: story.type,
    storyId: story.id,
    originText: story.logText ? story.logText.replace(/{Superstar A}/g, wA.name).replace(/{Superstar B}/g, wB.name) : "Storyline match"
  };

  (window.ewfQueueBooking ? window.ewfQueueBooking(scheduledMatch) : localStorage.setItem('ewf_scheduled_story_match', JSON.stringify(scheduledMatch)));

  closeStorylineModal();

  if (typeof saveHistoryLog === 'function') {
    saveHistoryLog(`📋 BOOKED FOR THE NEXT SHOW: ${wA.name.toUpperCase()} vs ${wB.name.toUpperCase()} [${matchType.toUpperCase()}]`, 'booking');
  }

  const hurt24 = typeof getInjuryRecord === 'function' && (getInjuryRecord(wA.id) || getInjuryRecord(wB.id));
  if (hurt24) alert(`📋 REVENGE MATCH BOOKED!\n\n${wA.name.toUpperCase()} vs ${wB.name.toUpperCase()} (${matchType.toUpperCase()}) will happen on the first show after everyone is fit again.`);
  else alert(`📋 MATCH BOOKED FOR THE NEXT SHOW!\n\n${wA.name.toUpperCase()} vs ${wB.name.toUpperCase()} (${matchType.toUpperCase()}) has been locked into the card for the next EWF Broadcast.\n\nOpen "BOOK A SHOW" to generate the event!`);

  if (typeof renderGrid === 'function') renderGrid();
}

function launchStorylineMatch() {
  const story = activeStoryline;
  const wA = activeStoryWrestlerA;
  const wB = activeStoryWrestlerB;

  // BATCH 7 ITEM 16: in a show, the storyline match goes onto tonight's card
  if (window.activeShowSession && typeof window.queueCutsceneBoutIntoShow === 'function') {
    const isTitle = !!(story.isTitle || story.type === 'title_vacate' || story.type === 'heist_demand');
    const fmt = story.formatKey || '1v1';
    let ps = [wA, wB];
    if (fmt === 'tag') {
      if (story.type === 'alliance') { const o28 = ewfNewTeamOpponents(wA, wB); if (o28) ps = [wA, wB, o28[0], o28[1]]; }   // BATCH 28: the new team fights side by side
      else {
        const others = getUnlockedWrestlers().filter(w => w && w.id !== wA.id && w.id !== wB.id).sort(() => Math.random() - 0.5);
        if (others.length >= 2) ps = [wA, others[0], wB, others[1]];
      }
    }
    setElDisplay('storylineModal', 'none');
    if (window.queueCutsceneBoutIntoShow({ participants: ps, matchType: story.matchMatch || 'Normal Match', formatKey: (fmt === 'tag' && ps.length === 4) ? 'tag' : '1v1', isTitleMatch: isTitle, titleCode: isTitle ? ewfStoryTitleFor(wA, wB).code : undefined, titleName: isTitle ? ewfStoryTitleFor(wA, wB).name : undefined, titleImg: isTitle ? ewfStoryTitleFor(wA, wB).img : undefined, storyBypass: true, feudStake: '🎬 STORYLINE GRUDGE MATCH' })) return;
  }

  closeStorylineModal();
  if (typeof openMatchEngine === 'function') openMatchEngine();

  activeBookedMatch.matchType = story.matchMatch || "Normal Match";
  activeBookedMatch.formatKey = story.formatKey || "1v1";
  activeBookedMatch.formatCount = 2;
  pickedReferee = null;

  if (story.isTitle || story.type === 'title_vacate' || story.type === 'heist_demand') {
    activeBookedMatch.isTitleMatch = true;
    const belt15 = ewfStoryTitleFor(wA, wB);
    activeBookedMatch.titleCode = belt15.code;
    activeBookedMatch.titleName = belt15.name;
    activeBookedMatch.titleImg = belt15.img;
    if (typeof updateTitleStakeBtnUI === 'function') updateTitleStakeBtnUI();
  }

  if (activeBookedMatch.formatKey === 'tag') {
    const allWrestlers = getUnlockedWrestlers();
    const others = (story.type === 'alliance' && ewfNewTeamOpponents(wA, wB)) || allWrestlers.filter(w => w && w.id !== wA.id && w.id !== wB.id).sort(() => Math.random() - 0.5);
    activeBookedMatch.participants = [wA, wB, others[0] || wA, others[1] || wB];
  } else {
    activeBookedMatch.participants = [wA, wB];
  }

  storyBypassIds = activeBookedMatch.participants.map(w => w.id);
  quickMatchQueue = [...activeBookedMatch.participants];

  if (typeof navGoToStep === 'function') navGoToStep(6);

  const matchTypeEl = document.getElementById('qmMatchType');
  if (matchTypeEl && typeof renderMatchLogoHTML === 'function') {
    matchTypeEl.innerHTML = renderMatchLogoHTML(activeBookedMatch.matchType, 'locked-red');
  }

  const listContainer = document.getElementById('qmWrestlersList');
  if (listContainer) {
    listContainer.innerHTML = '';
    quickMatchQueue.forEach((w, idx) => {
      const wBlock = document.createElement('div');
      wBlock.className = 'vs-wrestler';
      wBlock.innerHTML = `<img src="${w.image}" alt="${w.name}" onerror="handleImgError(this, '${w.id}')"><div>${w.name}</div>`;
      listContainer.appendChild(wBlock);
      if (idx < quickMatchQueue.length - 1) {
        const vsBlock = document.createElement('div');
        vsBlock.className = 'vs-divider';
        vsBlock.innerText = (activeBookedMatch.formatKey === 'tag' && idx === 1) ? 'VS (TAG TEAM)' : 'VS';
        listContainer.appendChild(vsBlock);
      }
    });
  }
  setElDisplay('qmButtons', 'flex');
}

/* --------------------------------------------------------------------------
   8. ROSTER CARD CLICK HANDLER & ROSTER GRID RENDERING (BATCH EDITS APPLIED)
   -------------------------------------------------------------------------- */
function handleCardClick(wrestler) {
  if (activeBookedMatch) activeBookedMatch.isTitleMatch = false;
  setElDisplay('titleMatchBanner', 'none');

  window.isCommentatorVideoActive = false;

  if (storyBypassIds && storyBypassIds.includes(wrestler.id)) {
  } else {
    const injury = getInjuryRecord(wrestler.id);
    if (injury) {
      if (confirm(`🚑 ${wrestler.name} is in hospital with a ${injury.severity.toUpperCase()} injury (out for ${injury.remaining} week${injury.remaining === 1 ? '' : 's'})!\n\nGrant immediate medical clearance?`)) {
        clearInjury(wrestler.id);
      }
      return;
    }
  }

  logPromoPlay(wrestler.id);
  if (typeof unlockAchievement === 'function') unlockAchievement('soundcheck');

  if (window.isPromoMode) {
    let promoList = [];
    if (wrestler.promoUrl && typeof wrestler.promoUrl === 'string' && wrestler.promoUrl.trim() !== "") {
      promoList = wrestler.promoUrl.split(',').map(url => url.trim()).filter(url => url !== "");
    }

    if (promoList.length > 0) {
      const selectedPromoUrl = promoList[Math.floor(Math.random() * promoList.length)];
      currentPlayingWrestler = wrestler;
      if (typeof saveHistoryLog === 'function') saveHistoryLog(`🎤 PROMO: ${wrestler.name.toUpperCase()} took the mic`, 'match');
      if (typeof stopBGMForAction === 'function') stopBGMForAction();
      if (typeof loadAndPlayYouTube === 'function') loadAndPlayYouTube(selectedPromoUrl, false, true);
    } else {
      alert(`${wrestler.name} hasn't got a promo yet!`);
    }
  } else {
    currentPlayingWrestler = wrestler;
    activeMatchMode = 'normal';
    setElDisplay('nextEntrantBtn', 'none');
    if (typeof stopBGMForAction === 'function') stopBGMForAction();
    if (typeof loadAndPlayYouTube === 'function') loadAndPlayYouTube((window.ewfEntranceUrl ? window.ewfEntranceUrl(wrestler) : wrestler.youtubeUrl), false, false);
  }
}

function renderGrid() {
  try {
    const container = document.getElementById('wrestler-grid') || 
                      document.getElementById('wrestlerGrid') || 
                      document.getElementById('rosterGrid') || 
                      document.querySelector('.grid');
    if (!container) return;
    container.innerHTML = '';

    const unlockedWrestlers = getUnlockedWrestlers();
    const mitbHolder = getMitbHolder(); 
    const kotrHolderId = getKotrHolder();
    const titles = getTitleHolders() || {}; 
    const alliances = getAlliances() || [];
    const rivalries = getRivalries() || [];
    const locks = getMandatoryLocks() || {};
    const contenderLocks = typeof getContenderTitleShotLocks === 'function' ? getContenderTitleShotLocks() : [];
    const defenses = typeof getDefenses === 'function' ? getDefenses() : (JSON.parse(localStorage.getItem('championship_defenses') || '{}'));
    const topContenderId = getTopContenderId();

    unlockedWrestlers.forEach((wrestler, index) => {
      if (!wrestler) return;
      if (!wrestler.id) wrestler.id = 'wrestler-' + index;

      const card = document.createElement('div');
      card.className = 'card';

      const injury = getInjuryRecord(wrestler.id);
      const isInjured = injury !== null;
      if (isInjured) card.classList.add('is-injured');

      const wrestlerFeuds = Array.isArray(rivalries) ? rivalries.filter(r => r && (r.w1 === wrestler.id || r.w2 === wrestler.id)) : [];
      const hasBloodFeud = wrestlerFeuds.some(r => r.heat === 3);
      const feudCount = wrestlerFeuds.length;

      if (feudCount > 0 && !isInjured) card.classList.add('is-rival');

      const isMandatoryPending = (locks.kotrIc && titles.ic === wrestler.id && locks.kotrIc !== wrestler.id) ||
                                 (locks.rumbleWhc && titles.whc === wrestler.id && locks.rumbleWhc !== wrestler.id);
      if (isMandatoryPending && !isInjured) card.classList.add('mandatory-pending');

      let injuryBadgeHTML = isInjured ? `<div class="injury-badge">${injury.severity === 'major' ? '💊' : '🩹'} ${injury.severity.toUpperCase()} (${injury.remaining}W)</div>` : '';

      let rivalBadgeHTML = '';
      if (!isInjured) {
        if (hasBloodFeud) rivalBadgeHTML = `<div class="rival-badge blood-feud">💀 BLOOD FEUD</div>`;
        else if (feudCount > 1) rivalBadgeHTML = `<div class="rival-badge">🔥 ${feudCount} RIVALRIES</div>`;
        else if (feudCount === 1) rivalBadgeHTML = `<div class="rival-badge">🔥 RIVALRY</div>`;
      }

      let mandatoryBadgeHTML = (isMandatoryPending && !isInjured) ? `<div class="mandatory-badge">⚠️ TITLE LOCK</div>` : '';

      let mitbBadgeHTML = '';
      const hasMitb = mitbHolder && mitbHolder.id === wrestler.id && !isInjured;
      if (hasMitb) {
        card.classList.add('mitb-holder');
        mitbBadgeHTML = `<img src="mitb_briefcase.png" class="mitb-badge-img" alt="MITB" onerror="this.outerHTML='<div class=\\'mitb-badge\\'>💼</div>'">`;
      }

      let kotrCrownHTML = '';
      const hasKotr = kotrHolderId === wrestler.id && !isInjured;
      if (hasKotr) {
        const rightOffset = hasMitb ? '38px' : '6px';
        kotrCrownHTML = `
          <img src="kotr_crown_roster.png" class="kotr-badge-img" alt="KOTR" style="
            position: absolute !important;
            top: 6px !important;
            right: ${rightOffset} !important;
            width: 28px !important;
            height: 28px !important;
            object-fit: contain !important;
            z-index: 22 !important;
            filter: drop-shadow(0 2px 5px rgba(0,0,0,0.9)) !important;
            pointer-events: none;
          " onerror="this.outerHTML='<div class=\\'kotr-badge\\' style=\\'position:absolute; top:6px; right:${rightOffset}; font-size:1.35rem; z-index:22; line-height:1; filter:drop-shadow(0 2px 4px #000);\\'>👑</div>'">
        `;
      }

      // Title Badges Container
      let titleBadgesHTML = ''; 
      const activeBadges = [];
      let totalDefenses = 0;
      if (titles.whc === wrestler.id) { activeBadges.push({ img: 'whc.png', alt: 'WHC' }); totalDefenses += (defenses.whc || 0); }
      if (titles.ic === wrestler.id) { activeBadges.push({ img: 'ic_title.png', alt: 'IC' }); totalDefenses += (defenses.ic || 0); }
      if (titles.hardcore === wrestler.id) { activeBadges.push({ img: 'hardcore.png', alt: 'HC' }); totalDefenses += (defenses.hardcore || 0); }
      if (titles.us && titles.us === wrestler.id && ewfUsOpen()) { activeBadges.push({ img: ewfUsImg(titles.us), alt: 'US' }); totalDefenses += (defenses.us || 0); } // BATCH 20
      if (titles.tag1 === wrestler.id || titles.tag2 === wrestler.id) { activeBadges.push({ img: 'tag_title.png', alt: 'TAG' }); totalDefenses += (defenses.tag || 0); }

      let defensePillHTML = '';
      if (activeBadges.length > 0 && !isInjured) {
        card.classList.add('has-title');
        const isMulti = activeBadges.length > 1;

        titleBadgesHTML = `
          <div class="title-badges-container ${isMulti ? 'has-double-title' : ''}">
            ${activeBadges.map(b => `
              <img src="${b.img}" alt="${b.alt}" class="title-card-badge-img">
            `).join('')}
          </div>
        `;

        if (totalDefenses > 0) {
          defensePillHTML = `<div class="defense-counter-pill">${totalDefenses} DEFENCE${totalDefenses > 1 ? 'S' : ''}</div>`;
        }
      }

      // MOMENTUM ICON TILES (TOP-RIGHT) & CENTERED HONORS (BOTTOM)
      let momentumBadgeHTML = '';
      let contenderBadgeHTML = '';
      if (!isInjured) {
        const momData = getWrestlerMomentum(wrestler.id);
        if (momData.status === 'fire') {
          momentumBadgeHTML = `<div class="momentum-badge momentum-fire" title="ON FIRE">🔥</div>`;
        } else if (momData.status === 'ice') {
          momentumBadgeHTML = `<div class="momentum-badge momentum-ice" title="ICE COLD">❄️</div>`;
        }

        // BATCH 6 ITEM 2: DISPLAY ⭐ #1 CONTENDER LOCK BADGE WHEN GRANTED BY BRET HART & GM ELLIS
        if (contenderLocks.includes(wrestler.id)) {
          contenderBadgeHTML = `
            <div class="momentum-contender" style="
              background: linear-gradient(90deg, #b8860b, #ffd700) !important;
              color: #000000 !important;
              border: 1px solid #ffffff !important;
              font-weight: 900 !important;
              text-shadow: none !important;
              box-shadow: 0 0 12px rgba(255, 215, 0, 0.85) !important;
            ">⭐ #1 CONTENDER LOCK</div>
          `;
        } else if (topContenderId === wrestler.id && activeBadges.length === 0) {
          contenderBadgeHTML = `<div class="momentum-contender">⭐ #1 CONTENDER</div>`;
        }

        if (locks.rumbleWhc === wrestler.id) {
          contenderBadgeHTML += `
            <div class="momentum-contender" style="
              background: #cc0000 !important;
              color: #ffffff !important;
              border: 1px solid #ff3333 !important;
              text-shadow: 0 1px 2px #000;
              box-shadow: 0 0 10px rgba(204,0,0,0.6);
              margin-top: 2px;
            ">🏆 RUMBLE WINNER</div>
          `;
        }
      }

      let hofCrestHTML = '';
      if (isHofInductee(wrestler.id)) {
        card.classList.add('card-hof-border');
        hofCrestHTML = `<img src="hof_crest.png" class="hof-card-crest" onerror="this.style.display='none'">`;
      }

      let allianceHTML = '';
      let customPhotoStyle = '';
      if (Array.isArray(alliances) && alliances.length > 0 && !isInjured) {
        const al = alliances.find(a => a.p1 === wrestler.id || a.p2 === wrestler.id);
        if (al) {
          if (al.color) customPhotoStyle = `border-color: ${al.color} !important; box-shadow: 0 0 20px ${al.color} !important;`;
          if (al.name) allianceHTML = `<div class="card-alliance-banner" style="color: ${al.color || '#00ffcc'}; text-shadow:0 0 8px ${al.color || '#000'};">${al.name}</div>`;
        }
      }

      const nameColor = wrestler.textColor || '#ffffff';
      card.innerHTML = `
        ${(!wrestler.isDefault && !wrestler.code) ? `<button class="delete-btn" onclick="event.stopPropagation(); deleteWrestler('${wrestler.id}')">✕</button>` : ''}
        ${injuryBadgeHTML}
        ${rivalBadgeHTML}
        ${mitbBadgeHTML}
        ${kotrCrownHTML}
        ${titleBadgesHTML}
        ${defensePillHTML}
        ${momentumBadgeHTML}
        ${hofCrestHTML}
        <img src="${wrestler.image}" class="wrestler-photo" style="${customPhotoStyle}" alt="${wrestler.name}" onerror="handleImgError(this, '${wrestler.id}')">
        ${mandatoryBadgeHTML}
        ${contenderBadgeHTML}
        ${allianceHTML}
        <h3 style="color: ${nameColor}">${wrestler.name}</h3>
      `;
      card.onclick = () => handleCardClick(wrestler);
      container.appendChild(card);
    });

    const addCard = document.createElement('div'); 
    addCard.className = 'card add-card'; 
    addCard.innerHTML = `<div class="add-icon-box">+</div><h3 style="color: #ffffff">ADD NEW</h3>`; 
    addCard.onclick = typeof openModal === 'function' ? openModal : () => setElDisplay('wrestlerModal', 'flex'); 
    // BATCH 7 ITEM 14: Until 2 superstars are signed, make the sign-up card the star of the screen
    if (unlockedWrestlers.length < 2) {
      addCard.style.cssText = 'border: 2px solid #ffd700; box-shadow: 0 0 22px rgba(255,215,0,0.7); animation: pulseMandatory 1.8s infinite;';
      addCard.innerHTML = `<div class="add-icon-box" style="color:#ffd700;">✍️</div><h3 style="color:#ffd700;">SIGN A SUPERSTAR</h3><div style="font-size:0.7rem; color:#ffffff; margin-top:4px;">${unlockedWrestlers.length === 0 ? 'ENTER YOUR FIRST CONTRACT CODE' : 'SIGN 1 MORE TO START MATCHES'}</div>`;
    }
    container.appendChild(addCard);

    if (!window.isMatchInProgressLooping) {
      window.checkMidnightSyndicateTrigger();
    }

  } catch (err) {
    console.error("Error rendering wrestler grid:", err);
  }
}

// Global Window Exports for Module 3 Part 2
window.storylines = storylines;
window.openStorylineModal = openStorylineModal;
window.startStorylineTypewriter = startStorylineTypewriter;
window.proceedToStoryScreen2 = proceedToStoryScreen2;
window.closeStorylineModal = closeStorylineModal;
window.sanctionStorylineForNextBroadcast = sanctionStorylineForNextBroadcast;
window.launchStorylineMatch = launchStorylineMatch;
window.handleCardClick = handleCardClick;
window.renderGrid = renderGrid;

/* ==========================================================================
   BATCH 25 (Nicko): THE OLDER CUTSCENES IN THE NEW COMIC STYLE
   Boardroom, Limo Summit, Rogue Discharge, Loser Leaves contract, Commentary Desk, Press
   Conference, Road to WrestleMania and Briefcase stalking now use the same scene as the newer
   cutscenes (big title, full poses, clear text, big buttons). Every choice still runs the same
   action as before, so what happens in the EWF is unchanged. Bret's first-time tips still work
   because js/6 wraps these after this file loads.
   ========================================================================== */
(function () {
  const P = () => window.EWFP && window.EWFP._scene ? window.EWFP : null;
  const close = () => { try { window.EWFP._closeScene(); } catch (e) {} };
  // show a scene; if another cutscene is already up, wait for it to finish first
  function show(opts) {
    const p = P(); if (!p) return false;
    const go = () => { try { p._scene(opts); } catch (e) { console.warn(e); } };
    // BATCH 33: also wait for the big alerts and winner screens (a press conference used to open underneath a Blood Feud alert)
    const busy33 = () => document.querySelector('.ewfp-scene') || (window.ewfBigScreenUp33 && window.ewfBigScreenUp33());
    if (busy33()) {
      const t0 = Date.now();
      const wait = () => (busy33() && Date.now() - t0 < 120000) ? setTimeout(wait, 500) : go();
      setTimeout(wait, 500);
    } else go();
    return true;
  }
  // stamp slams onto the scene (VACATED, CAREER TERMINATED, SHATTERED) and the title changes
  function stamp(el, src, style, title, titleBg) {
    if (!el) return;
    const st = el.querySelector('.ewfp-stage');
    if (st) {
      const img = document.createElement('img');
      img.className = 'ewfp-obj pop'; img.src = src; img.style.cssText = style;
      img.onerror = function () { this.remove(); };
      st.appendChild(img);
    }
    const t = el.querySelector('.ewfp-title');
    if (t && title) { const s = t.querySelector('span'); if (s) s.innerHTML = title; if (titleBg) t.style.background = titleBg; }
    try { if (typeof triggerCameraFlash === 'function') triggerCameraFlash(); } catch (e) {}
    try { window.EWFP._shake && window.EWFP._shake(); } catch (e) {}
  }
  const sfx = (f, v) => { try { const a = new Audio(f); a.volume = v == null ? 0.9 : v; a.play().catch(() => {}); return a; } catch (e) { return null; } };
  const PEDESTAL = { src: 'title_pedestal.png', style: 'left:9%; bottom:-2%; height:66vh; width:auto; filter:drop-shadow(0 15px 30px rgba(0,0,0,.95));', cls: 'still' };
  const beltOnStand = img => ({ src: img, style: 'left:15.5%; top:6vh; width:24vw; filter:drop-shadow(0 0 18px #ffd700);', cls: 'pop', delay: 400 });

  // 1. EMERGENCY BOARDROOM MEETING
  // BATCH 25 (Nicko): GIVE THEM 2 MORE SHOWS is a real countdown now. After 2 shows (or 6 matches, for quick-match days)
  // the meeting comes back as a FINAL CHANCE if the champion is still hurt. Let them keep it again and, if they're
  // still hurt 2 shows later, the Board takes the title away itself (TIME'S UP).
  const GRACE_KEY = 'ewf_board_grace';
  const BTITLES = [
    { code: 'whc', name: 'World Heavyweight Championship', img: 'whc.png' },
    { code: 'ic', name: 'Intercontinental Championship', img: 'ic_title.png' },
    { code: 'hardcore', name: 'Hardcore Championship', img: 'hardcore.png' },
    { code: 'us', name: 'United States Championship', img: 'us_title.png' },
    { code: 'tag', name: 'World Tag Team Championship', img: 'tag_title.png' }
  ];
  const showsDone = () => { try { return (getShowHistory() || []).length; } catch (e) { return 0; } };
  const matchesDone = () => { try { return ((getGMProfile() || {}).stats || {}).matches || 0; } catch (e) { return 0; } };
  const setGrace = (champId, code, final) => localStorage.setItem(GRACE_KEY, JSON.stringify({ id: champId, code, shows: showsDone(), matches: matchesDone(), final: !!final }));
  const clearGrace = () => localStorage.removeItem(GRACE_KEY);
  const vacatedStamp = el => stamp(el, 'stamp_vacated.png', 'left:13%; top:4vh; width:28vw; transform:rotate(-12deg);', '⚖️ THE TITLE IS VACANT!', 'linear-gradient(180deg,#b71c1c,#3d0000)');
  function boardroom(champId, titleCode, stage, reason) {   // stage: '' first meeting, 'final' FINAL CHANCE, 'timesup' the Board decides
    const champ = getWrestlerById(champId);
    const t = BTITLES.find(x => x.code === titleCode) || BTITLES[0];
    const hurt = stage ? true : /medical|injur|trauma/i.test(reason || '');
    const strip = (text, title) => {
      clearGrace();
      window.executeBoardroomStripTitle(champId, titleCode, t.name, true);
      window.EWFP._update(text, [{ label: 'CONTINUE ➔', cls: 'gold', fn: close }], el => { vacatedStamp(el); if (title) { const s2 = el.querySelector('.ewfp-title span'); if (s2) s2.innerHTML = title; } });
    };
    const base = { bg: 'boardroom_decree_bg.png', right: champ, rightHurt: hurt, objects: [PEDESTAL, beltOnStand(t.img)] };
    if (stage === 'timesup') {
      show(Object.assign(base, {
        title: '⏰ TIME\'S UP!', titleBg: 'linear-gradient(180deg,#b71c1c,#3d0000)',
        text: `That was <b>${champ.name}</b>'s final chance... and they're <b>still hurt</b>. The Board of Directors have made the decision for you, GM!`,
        buttons: [{ label: '⚖️ BANG THE GAVEL', cls: 'red', fn: () => strip(`<b>BANG!</b> <b>${champ.name}</b> has been stripped of the <b>${t.name}</b>. The title is up for grabs!`, '⚖️ THE TITLE IS VACANT!') }]
      }));
      return;
    }
    if (stage === 'final') {
      show(Object.assign(base, {
        title: '⚖️ FINAL CHANCE!', titleBg: 'linear-gradient(180deg,#e65100,#3d1400)',
        text: `2 shows have gone by and <b>${champ.name}</b> still can't defend the <b>${t.name}</b>. The Board's patience has run out. This is the <b>FINAL CHANCE</b>, GM!`,
        buttons: [
          { label: '⚖️ TAKE THE TITLE AWAY', cls: 'red', fn: () => strip(`<b>BANG!</b> The gavel comes down. <b>${champ.name}</b> has been stripped of the <b>${t.name}</b>. The title is up for grabs!`) },
          { label: '🙏 LET THEM KEEP IT (LAST TIME!)', cls: 'blue', fn: () => {
            setGrace(champId, titleCode, true);
            window.EWFP._update(`The Board agrees... but this is the <b>LAST TIME</b>. If <b>${champ.name}</b> is still hurt in 2 shows, the title will be taken away!`, [{ label: 'CONTINUE ➔', cls: 'gold', fn: close }]);
          } }
        ]
      }));
      return;
    }
    show(Object.assign(base, {
      title: '⚖️ EMERGENCY BOARDROOM MEETING!', titleBg: 'linear-gradient(180deg,#5d4037,#1b0f0a)',
      text: `<b>${champ.name}</b> ${hurt ? 'is hurt and can\'t defend' : 'hasn\'t defended'} the <b>${t.name}</b>${hurt ? '' : ' for ages'}. The Board of Directors want an answer, GM. What happens to the title?`,
      buttons: [
        { label: '⚖️ TAKE THE TITLE AWAY', cls: 'red', fn: () => strip(`<b>BANG!</b> The gavel comes down. <b>${champ.name}</b> has been stripped of the <b>${t.name}</b>. The title is up for grabs!`) },
        { label: '⏳ GIVE THEM 2 MORE SHOWS', cls: 'blue', fn: () => {
          setGrace(champId, titleCode, false);
          window.EWFP._update(`The Board agrees. <b>${champ.name}</b> keeps the <b>${t.name}</b> for 2 more shows... but if they're still hurt by then, the Board will be back!`, [{ label: 'CONTINUE ➔', cls: 'gold', fn: close }]);
        } }
      ]
    }));
  }
  const oldBoardroom = window.openBoardroomDecreeModal;
  window.openBoardroomDecreeModal = function (champId, titleCode, reason = 'Title Inactivity') {
    if (!P() || !getWrestlerById(champId)) return oldBoardroom.apply(this, arguments);
    try { closeUniverseModal(); } catch (e) {}
    // BATCH 33: check it's still true before the Board meets
    {
      const h = getTitleHolders() || {};
      const holds = titleCode === 'tag' ? [h.tag1, h.tag2].includes(champId) : h[titleCode] === champId;
      const w = getWrestlerById(champId), t = BTITLES.find(x => x.code === titleCode) || BTITLES[0];
      if (!holds || (/medical|injur|trauma/i.test(reason || '') && !getInjuryRecord(champId))) {
        try { checkEmergencyBoardroomBanner(); } catch (e) {}
        try { window.ewfToast && window.ewfToast(holds ? `✅ ${w.name} is fit again and keeps the ${t.name}!` : `✅ No meeting needed: ${w.name} doesn't hold the ${t.name} any more.`, 5000); } catch (e) {}
        return;
      }
    }
    boardroom(champId, titleCode, '', reason);
  };
  window.ewfBoardroomTest = (stage) => { const h = getTitleHolders(); boardroom(h.whc, 'whc', stage || 'final'); };
  // the countdown: checked every few seconds, only when nothing else is going on
  function graceTick() {
    let g = null; try { g = JSON.parse(localStorage.getItem(GRACE_KEY) || 'null'); } catch (e) {}
    if (!g || !P()) return;
    const h = getTitleHolders() || {};
    const holds = g.code === 'tag' ? [h.tag1, h.tag2].includes(g.id) : h[g.code] === g.id;
    if (!holds) { clearGrace(); return; }                                   // lost or gave up the belt some other way
    const injured = typeof getInjuryRecord === 'function' && !!getInjuryRecord(g.id);
    if (!injured) {                                                         // back to full fitness: they keep it
      clearGrace();
      const w = getWrestlerById(g.id), t = BTITLES.find(x => x.code === g.code);
      try { window.ewfToast && w && t && window.ewfToast(`✅ ${w.name} is fit again and keeps the ${t.name}!`, 5000); } catch (e) {}
      return;
    }
    if (showsDone() - g.shows < 2 && matchesDone() - g.matches < 6) return;  // not time yet
    if (window.activeShowSession) return;                                   // after the show, not in the middle of it
    try { if (typeof isMatchInProgressLooping !== 'undefined' && isMatchInProgressLooping) return; } catch (e) {}
    if (window.ewfScreenBusy && window.ewfScreenBusy()) return;
    const vm = document.getElementById('videoModal'); if (vm && getComputedStyle(vm).display !== 'none') return;
    if (document.querySelector('.ewf-tut-bubble')) return;
    boardroom(g.id, g.code, g.final ? 'timesup' : 'final');
  }
  setInterval(() => { try { graceTick(); } catch (e) {} }, 3000);

  // 2. MIDNIGHT SYNDICATE: SECRET MEETING IN THE LIMO
  const oldLimo = window.openLimoSummitModal;
  window.openLimoSummitModal = function (wA, wB, leg) {
    if (!P() || !wA || !wB) return oldLimo.apply(this, arguments);
    if (!leg) leg = (window.EWF_LEGENDS || []).find(l => l.ids.includes(wA.id) && l.ids.includes(wB.id) && wA.id !== wB.id) || null;
    show({
      bg: 'limo_summit_bg.png', title: '🕶️ A SECRET MEETING IN THE LIMO...', titleBg: 'linear-gradient(180deg,#263238,#000)',
      left: wA, right: wB,
      text: leg
        ? `2:40 in the morning at Loading Dock 4. <b>${wA.name}</b> and <b>${wB.name}</b>... <b>${leg.name}</b>! Teaming up again brought back the old magic, and they want to make it official. Should they be a tag team again?`
        : `2:40 in the morning at Loading Dock 4. <b>${wA.name}</b> and <b>${wB.name}</b> are both on a winning streak... and they want to join forces! Should they become a tag team?`,
      buttons: [
        { label: '🤝 YES! MAKE THEM A TEAM', cls: 'green', fn: () => { close(); window.confirmLimoSummitAlliance(wA.id, wB.id);
          // BATCH 27 (Nicko): about half the time the new partners become proper MATES too (unless they've got bad blood)
          try {
            const E = window.EWFP;
            if (E && Math.random() < 0.5) {
              const st = E.load(), r = E.getRel(wA.id, wB.id, st);
              if (!r || !['badblood', 'jealous', 'mates'].includes(r.t)) {
                E.setRel(wA.id, wB.id, 'mates', 'teamed up after the secret limo meeting', null, st); E.save(st);
                if (typeof saveHistoryLog === 'function') saveHistoryLog(`🤝 BEST MATES: ${wA.name.toUpperCase()} & ${wB.name.toUpperCase()} aren't just partners, they're proper MATES now!`, 'match');
              }
            }
          } catch (e) {} } },
        { label: '❌ NO DEAL', cls: '', fn: () => { close(); window.ewfSummitNoDeal(wA.id, wB.id); } }
      ]
    });
  };

  // 3. ROGUE DISCHARGE: ESCAPED FROM HOSPITAL
  const oldHosp = window.openHospitalEscapeModal;
  window.openHospitalEscapeModal = function (v, rival) {
    if (!P() || !v || !rival) return oldHosp.apply(this, arguments);
    sfx('ambush_crash.mp3', 0.9);
    show({
      bg: 'hospital_escape_bg.png', title: '🚨 ESCAPED FROM HOSPITAL!', titleBg: 'linear-gradient(180deg,#d50000,#3d0000)',
      left: v, right: rival,
      text: `<b>${v.name}</b> was meant to be resting... but they've pulled out the drip and walked straight out of the ambulance bay! They're hunting <b>${rival.name}</b>!`,
      buttons: [{ label: '🔥 LET THEM BACK ON THE ROSTER', cls: 'red', fn: () => { close(); window.confirmHospitalEscapeClearance(v.id, rival.id); } }]
    });
  };

  // 4. LOSER LEAVES THE EWF (career contract)
  const oldCareer = openCareerContractModal;
  const career = function (wA, wB, feudObj, h2h) {
    if (!P() || !wA || !wB) return oldCareer.apply(this, arguments);
    try { closeBloodFeudOverlay(); } catch (e) {}
    try { logShowFalloutEvent('cutscene', `💀 CAREER ULTIMATUM: ${wA.name.toUpperCase()} & ${wB.name.toUpperCase()} entered a Loser Leaves EWF contract showdown!`); } catch (e) {}
    try { const a = new Audio('funeral_toll.mp3'); a.play().catch(() => { if (typeof playSubBassBoom === 'function') playSubBassBoom(); }); } catch (e) {}
    h2h = h2h || { count: 0, winsA: 0, winsB: 0 };
    window.activeStagedFeud = { wrestlerA: wA, wrestlerB: wB, feudObj, h2h };
    const record = h2h.count > 0 ? `have fought <b>${h2h.count} time${h2h.count === 1 ? '' : 's'}</b> (${wA.name} ${h2h.winsA || 0} win${h2h.winsA === 1 ? '' : 's'}, ${wB.name} ${h2h.winsB || 0})` : 'can\'t stand each other';
    const signed = (fn, text) => {
      const go = () => { try { window[fn](); } catch (e) { console.warn(e); } };
      window.EWFP._update(text, [], el => stamp(el, 'stamp_terminated.png', 'left:30%; top:10vh; width:40vw; transform:rotate(-12deg);', '✍️ THE CONTRACT IS SIGNED!', 'linear-gradient(180deg,#b71c1c,#000)'));
      go();
      setTimeout(close, 2300);
    };
    show({
      bg: 'career_contract_bg.png', title: '💀 LOSER LEAVES THE EWF!', titleBg: 'linear-gradient(180deg,#000,#4a0000)',
      left: wA, right: wB, objects: [{ src: 'contract_table.png', style: 'left:33%; bottom:0; width:34%;', cls: 'pop', delay: 300 }],
      text: `<b>${wA.name}</b> and <b>${wB.name}</b> ${record}. Enough is enough! If they sign, the loser has to <b>LEAVE THE EWF</b>.`,
      buttons: [
        { label: '⚔️ FIGHT RIGHT NOW', cls: 'red', fn: () => signed('executeCareerContractSign', `They've signed it! <b>${wA.name}</b> vs <b>${wB.name}</b>... and it starts <b>RIGHT NOW</b>!`) },
        { label: '📋 NEXT SHOW', cls: 'gold', fn: () => signed('executeCareerContractSanction', `They've signed it! <b>${wA.name}</b> vs <b>${wB.name}</b> is booked for the <b>next show</b>. Loser leaves!`) },
        { label: '❌ ONE OF THEM BACKS DOWN', cls: '', fn: () => { close(); window.executeCareerContractRefuse(); } }
      ]
    });
  };
  openCareerContractModal = career;          // the blood feud showdown calls it by name
  window.openCareerContractModal = career;

  // 5. AT THE COMMENTARY DESK (5 losses in a row, was 8)
  const oldComm = window.openCommentaryRedemptionModal;
  window.openCommentaryRedemptionModal = function (star) {
    if (!P() || !star) return oldComm.apply(this, arguments);
    activeCommentaryRedemptionContender = star;
    try { if (typeof stopBGMForAction === 'function') stopBGMForAction(); } catch (e) {}
    try {
      if (window.activeRedemptionVictoryAudio) window.activeRedemptionVictoryAudio.pause();
      const vic = new Audio('victory.mp3'); vic.volume = 0.2; vic.loop = true; window.activeRedemptionVictoryAudio = vic; vic.play().catch(() => {});
    } catch (e) {}
    const tp = resolveActiveSinglesChampionshipForContender(star.id);
    const tName = tp ? tp.name : 'championship';
    const pick = c => () => { close(); window.resolveCommentaryRedemptionChoice(c); };
    show({
      bg: 'commentary_desk_bg.png', title: '🎙️ AT THE COMMENTARY DESK', titleBg: 'linear-gradient(180deg,#1565c0,#0d2a5c)', comm: false,
      objects: [{ src: star.image, style: 'right:5%; top:13%; width:15%; border:4px solid #ffd700; border-radius:6px; box-shadow:0 0 24px rgba(0,0,0,.9);', cls: 'pop', delay: 300 }],
      text: `Happy Corbin can't stop laughing: <b>${star.name}</b> has lost <b>5 in a row</b>! But Bret has news... GM Ellis is giving ${star.name} a shot at the <b>${tName}</b>!`,
      buttons: [
        { label: '⚔️ TITLE MATCH NOW', cls: 'red', fn: pick('now') },
        { label: '📋 NEXT SHOW', cls: 'gold', fn: pick('next_card') },
        { label: '⏳ NOT YET', cls: '', fn: pick('wait') }
      ]
    });
  };

  // 6. PRESS CONFERENCE (a tag team has lost two in a row)
  const oldScrum = window.openMediaScrumModal;
  window.openMediaScrumModal = function (pA, pB) {
    if (!P() || !pA || !pB) return oldScrum.apply(this, arguments);
    try { const a = new Audio('press_room.mp3'); a.loop = true; a.play().catch(() => {}); window.activeMediaScrumAudio = a; } catch (e) {}
    show({
      bg: 'media_scrum_bg.png', title: '🎙️ PRESS CONFERENCE!', titleBg: 'linear-gradient(180deg,#455a64,#101a1f)',
      left: pA, right: pB, rightHurt: true,
      objects: [{ src: 'microphone.png', style: '', cls: 'still', anchor: { to: 'left', kind: 'mic' } }],
      // BATCH 29 (Nicko: DX had only lost once): the press also comes when one partner is red hot and the other has gone cold
      text: (window.__ewfScrumReason === 'form')
        ? `<b>${pA.name}</b> and <b>${pB.name}</b> just lost, and the reporters have noticed: ${pA.name} is flying but ${pB.name} has gone <b>ice cold</b>. They want answers! Does ${pA.name} stick up for their partner... or blame them?`
        : `<b>${pA.name}</b> and <b>${pB.name}</b> have lost <b>two in a row</b> and the reporters want answers! Does ${pA.name} stick up for their partner... or blame them?`,
      buttons: [
        { label: '🤝 STICK UP FOR THEM', cls: 'blue', fn: () => { close(); window.resolveMediaScrumSolidarity(pA.id, pB.id); } },
        { label: '💥 BLAME THEM (SPLIT UP)', cls: 'red', fn: () => {
          window.resolveMediaScrumPipebomb(pA.id, pB.id);
          window.EWFP._update(`<b>${pA.name}</b> blames <b>${pB.name}</b> in front of everyone! The team is <b>FINISHED</b>... and now they hate each other!`, [],
            el => stamp(el, 'stamp_shattered.png', 'left:30%; top:10vh; width:40vw;', '💥 THE TEAM IS OVER!', 'linear-gradient(180deg,#d50000,#3d0000)'));
          setTimeout(close, 2400);
        } }
      ]
    });
  };

  // 7. THE ROAD TO WRESTLEMANIA (Royal Rumble winner vs the World Champion)
  const oldMania = window.openManiaStaredownModal;
  window.openManiaStaredownModal = function (winner, champ) {
    if (!P() || !winner || !champ) return oldMania.apply(this, arguments);
    activeManiaCutsceneContext = { rumbleWinner: winner, champ };
    try { if (typeof playHeavyPyroBlast === 'function') playHeavyPyroBlast(); } catch (e) {}
    show({
      bg: 'mania_staredown_bg.png', title: '⚡ THE ROAD TO WRESTLEMANIA!', titleBg: 'linear-gradient(180deg,#6a1b9a,#1a0033)',
      left: winner, right: champ, objects: [{ src: 'whc.png', style: 'left:37%; top:8%; width:26%;', cls: 'pop', delay: 400 }],
      text: `30 superstars entered the Royal Rumble. Only <b>${winner.name}</b> survived! Now they're coming for <b>${champ.name}</b> and the <b>World Heavyweight Championship</b>.`,
      buttons: [
        { label: '🎯 FOCUS ON WRESTLEMANIA', cls: 'blue', fn: () => { close(); window.resolveManiaCutsceneChoice('tunnel'); } },
        { label: '🏟️ FIGHT TONIGHT!', cls: 'red', fn: () => { close(); window.resolveManiaCutsceneChoice('fasttrack'); } }
      ]
    });
  };

  // 8. THE BRIEFCASE IS WATCHING (Money in the Bank holder stalks the World Champion)
  const oldMitb = window.openMitbStalkingModal;
  window.openMitbStalkingModal = function (holder, champ) {
    if (!P() || !holder || !champ) return oldMitb.apply(this, arguments);
    activeMitbStalkingContext = { holder, champ };
    try { if (typeof playHeartbeatLoop === 'function') playHeartbeatLoop(); } catch (e) {}
    show({
      bg: 'locker_stalk_bg.png', title: '💼 THE BRIEFCASE IS WATCHING...', titleBg: 'linear-gradient(180deg,#00695c,#002420)',
      left: champ, leftHurt: true, right: holder,
      objects: [{ src: 'mitb_briefcase.png', style: 'right:30%; top:30%; width:13%;', cls: 'pop', delay: 400 }],
      text: `<b>${champ.name}</b> is battered and tired... and <b>${holder.name}</b> keeps following them around with the <b>Money in the Bank</b> briefcase. Anytime. Anywhere.`,
      buttons: [
        { label: '😈 MESS WITH THEIR HEAD', cls: 'blue', fn: () => { close(); window.resolveMitbStalkingChoice('rattle'); } },
        { label: '📢 TITLE MATCH TONIGHT!', cls: 'red', fn: () => { close(); window.resolveMitbStalkingChoice('callshot'); } }
      ]
    });
  };
})();

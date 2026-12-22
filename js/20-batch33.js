/* ==========================================================================
   ELLIS'S MAIN EVENT (EWF UNIVERSE)
   js/20-batch33.js - BATCH 33 (22 Dec 2026)
   1. DAD TOOLS: one menu behind one PIN, with every backup, test and danger button in it
   2. King of the Ring: the crown when it's won in a show
   3. Screens that wait their turn (limo, briefcase winner)
   4. Header buttons and the white X stay out of the way
   5. ON FIRE / ICE COLD badges right from the first screen
   Small fixes that belong to older code are marked BATCH 33 in those files.
   ========================================================================== */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const shown = id => { const el = $(id); if (!el) return false; const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden'; };
  const host = () => document.fullscreenElement || document.webkitFullscreenElement || document.body;
  const setGlobal = (name, fn) => { window[name] = fn; };   // the old files' functions are globals, so this changes both

  function styles() {
    if ($('ewf33Styles')) return;
    const s = document.createElement('style');
    s.id = 'ewf33Styles';
    s.textContent = `
      /* the old row of Dad buttons is still there (the menu presses them), just never seen */
      #ewfDadToolsRow { display: none !important; }
      /* during a match or a video the LEVEL badge, music and HOME buttons get out of the way */
      body.ewf33-video .top-right-hud, body.ewf33-video #gmHeaderHomeBtn { visibility: hidden !important; pointer-events: none !important; }
      /* no white X floating over the Undertaker, Kane and DX teases */
      body:has(#ewfTease16) #videoCloseBtn { visibility: hidden !important; }

      #ewf33Dad { position: fixed; inset: 0; z-index: 2147483640; background: rgba(4,4,8,.94); display: flex; align-items: flex-start; justify-content: center; overflow-y: auto; padding: 18px; box-sizing: border-box; }
      #ewf33Dad .box { width: min(860px, 100%); margin: auto; background: #0d0f16; border: 2px solid #8a8f9c; padding: 16px 18px 18px; box-sizing: border-box; color: #fff; }
      #ewf33Dad .top { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      #ewf33Dad h2 { font-family: 'Russo One', sans-serif; font-size: 1.4rem; margin: 0; letter-spacing: 1px; }
      #ewf33Dad .sub { color: #aab; font-size: .85rem; margin: 4px 0 6px; }
      #ewf33Dad h3 { font-family: 'Russo One', sans-serif; font-size: .85rem; letter-spacing: 1px; color: #ffd700; margin: 16px 0 8px; text-transform: uppercase; }
      #ewf33Dad .grid33 { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 8px; }
      #ewf33Dad button { font-family: 'Russo One', sans-serif; cursor: pointer; border-radius: 0; }
      #ewf33Dad .tool { text-align: left; background: #191c27; border: 1px solid #4a5064; color: #fff; padding: 11px 12px; min-height: 64px; font-size: .88rem; line-height: 1.25; }
      #ewf33Dad .tool small { display: block; font-family: Arial, sans-serif; font-size: .76rem; color: #b6bccb; margin-top: 4px; font-weight: normal; line-height: 1.3; }
      #ewf33Dad .tool:hover, #ewf33Dad .tool:focus-visible { border-color: #fff; background: #232838; }
      #ewf33Dad .danger h3 { color: #ff6b6b; }
      #ewf33Dad .danger .tool { background: #240c0f; border-color: #a33; }
      #ewf33Dad .x { background: #2a2e3b; border: 1px solid #8a8f9c; color: #fff; padding: 10px 16px; font-size: .85rem; }
      #ewf33Dad .sure { text-align: center; padding: 26px 10px 12px; }
      #ewf33Dad .sure b { font-family: 'Russo One', sans-serif; font-size: 1.15rem; display: block; margin-bottom: 10px; }
      #ewf33Dad .sure .row { display: flex; gap: 10px; justify-content: center; margin-top: 20px; flex-wrap: wrap; }
      #ewf33Dad .sure .yes { background: #b71c1c; border: 1px solid #fff; color: #fff; padding: 12px 20px; }
      #ewf33Dad .sure .no { background: #00713a; border: 1px solid #fff; color: #fff; padding: 12px 20px; }
    `;
    document.head.appendChild(s);
  }

  /* ==========================================================================
     1. DAD TOOLS
     ========================================================================== */
  const closeOffice = () => { try { window.closeGMOffice && window.closeGMOffice(); } catch (e) {} };
  const closeMenu = () => { const m = $('ewf33Dad'); if (m) m.remove(); };
  // The older tools each ask for the PIN themselves. The menu has already asked, so let this one press straight through.
  function press(id) {
    const b = $(id);
    if (!b) return;
    const P = window.EWFP, pin = P && P.pinPad;
    if (P) P.pinPad = (opts, ok) => ok();
    try { b.click(); } finally { if (P) P.pinPad = pin; }
  }
  function sayYes(fn) {
    const c = window.confirm;
    window.confirm = () => true;
    try { fn(); } finally { window.confirm = c; }
  }
  const label = (id, or) => { const b = $(id); return (b && b.textContent.trim()) || or; };

  function groups() {
    const undo = !!(window.ewfUndoAvailable && window.ewfUndoAvailable());
    return [
      { name: 'Backups', tools: [
        { t: '💾 BACK UP EVERYTHING', d: 'Saves the whole EWF to a file on this device.', fn: () => window.exportUniverseBackup(), stay: true },
        { t: '📂 RESTORE A BACKUP', d: 'Brings the EWF back from a backup file.', fn: () => window.triggerRestoreUniverse() },
        { t: '📥 RESTORE AN OLD SAVE', d: 'For files called EWF_Career_Save, from the old EXPORT button.', fn: () => $('importSaveInput').click() },
        undo && { t: '↩️ UNDO THE RESET', d: 'Puts everything back as it was before the last reset.', fn: () => window.ewfUndoReset() }
      ] },
      { name: 'Testing', tools: [
        { t: '🎹 PAD TEST', d: 'Shows each pad press, the note it sends and the sound.', fn: () => press('ewfDadPadTest') },
        { t: label('ewfDadLevel', '⬆️ LEVEL UP'), d: 'Jumps one level and plays its unlock.', fn: () => press('ewfDadLevel') },
        { t: '🔔 TEASES', d: 'Undertaker, Kane or DX in the next match.', fn: () => press('ewfDadTease') },
        { t: '🕵️ MYSTERY ATTACK', d: 'Plays the next one now. It counts in the story.', fn: () => press('ewfDadSeth') },
        { t: '🔥 RIVALRY CEREMONY', d: 'Previews the next ceremony. Nothing is saved.', fn: () => press('ewfDadRivalry') },
        { t: '🏛️ HALL OF FAME CEREMONY', d: 'Previews a ceremony. Nothing is saved.', fn: () => { closeOffice(); window.openHofTestPicker(); } },
        { t: '🎬 INTRO VIDEO', d: 'Plays the opening video.', fn: () => press('ewfDadIntro') },
        { t: '🎙️ WALK DOWNS', d: 'Plays the commentary team walk downs.', fn: () => press('ewfDadWalkDown') }
      ] },
      { name: 'Careful with these', danger: true, tools: [
        { t: '⚡ UNLOCK EVERYTHING', d: 'Level 20, every show, match and superstar.', sure: 'This jumps to Level 20 and unlocks every show, match and superstar. It spoils all the surprises!', yes: 'YES, UNLOCK IT ALL', fn: () => { closeOffice(); sayYes(() => window.ewfDevUnlockNoPin()); } },
        { t: '🧹 CLEAR THE HISTORY', d: 'Wipes every result and win record.', sure: 'This wipes every match result, title change and win record in HISTORY. Champions, levels and superstars stay.', yes: 'YES, CLEAR IT', fn: () => { sayYes(() => window.clearHistory()); try { renderGrid(); } catch (e) {} } },
        { t: '⚠️ RESET THE WHOLE EWF', d: 'Starts again from the beginning. Asks for the PIN again.', fn: () => window.promptResetUniverse() }
      ] }
    ];
  }

  function drawMenu() {
    styles(); closeMenu();
    const ov = document.createElement('div');
    ov.id = 'ewf33Dad';
    ov.innerHTML = `<div class="box" role="dialog" aria-label="Dad Tools">
      <div class="top"><h2>🔐 DAD TOOLS</h2><button type="button" class="x">CLOSE</button></div>
      <div class="body33"></div></div>`;
    ov.querySelector('.x').onclick = closeMenu;
    const body = ov.querySelector('.body33');
    groups().forEach(g => {
      const sec = document.createElement('div');
      if (g.danger) sec.className = 'danger';
      sec.innerHTML = `<h3>${g.name}</h3><div class="grid33"></div>`;
      g.tools.filter(Boolean).forEach(tool => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'tool';
        b.innerHTML = `${tool.t}<small>${tool.d}</small>`;
        b.onclick = () => {
          if (tool.sure) { askSure(body, tool); return; }
          if (!tool.stay) closeMenu();
          try { tool.fn(); } catch (e) { console.warn('dad tool', e); }
        };
        sec.lastElementChild.appendChild(b);
      });
      body.appendChild(sec);
    });
    host().appendChild(ov);
  }
  function askSure(body, tool) {
    body.innerHTML = `<div class="sure"><b>${tool.t}?</b>${tool.sure}<div class="row"><button type="button" class="no">✋ NO, GO BACK</button><button type="button" class="yes">${tool.yes}</button></div></div>`;
    body.querySelector('.no').onclick = drawMenu;
    body.querySelector('.yes').onclick = () => { closeMenu(); try { tool.fn(); } catch (e) { console.warn('dad tool', e); } };
  }
  window.ewfOpenDadTools = function () {
    if (window.EWFP && typeof EWFP.pinPad === 'function') EWFP.pinPad({ title: '🔐 DAD TOOLS', text: 'Backups, tests and resets. Grown-ups only!', cancelLabel: '✋ GO BACK' }, drawMenu);
  };
  window.ewfDadToolsTest = drawMenu;   // for testing from the browser console only

  /* ==========================================================================
     2. KING OF THE RING: crown the winner when it's the main event of a show, then carry on to the highlights
     ========================================================================== */
  let afterCrown = null;
  function wrapKotr() {
    const close = window.closeKotrCoronationOverlay;
    if (typeof close === 'function' && !close.__b33) {
      const w = function () {
        const go = afterCrown; afterCrown = null;
        const r = close.apply(this, arguments);
        if (go) go();
        return r;
      };
      w.__b33 = true; setGlobal('closeKotrCoronationOverlay', w);
    }
    const hl = window.openEventHighlightsModal;
    if (typeof hl === 'function' && !hl.__b33) {
      const w = function () {
        const king = window.__ewfKotrCrown33, args = arguments, self = this;
        window.__ewfKotrCrown33 = null;
        if (king && window.activeShowSession && window.activeShowSession.showKey === 'kotr' && typeof window.showKotrCoronationOverlay === 'function') {
          afterCrown = () => hl.apply(self, args);
          try {
            window.showKotrCoronationOverlay(king);
            if (shown('kotrCoronationOverlay')) return;
          } catch (e) { console.warn('kotr crown', e); }
          afterCrown = null;
        }
        return hl.apply(this, arguments);
      };
      w.__b33 = true; setGlobal('openEventHighlightsModal', w);
    }
  }

  /* ==========================================================================
     3. WAIT YOUR TURN
     ========================================================================== */
  const BIG = ['bloodFeudAlertModal', 'bloodFeudOverlay', 'mitbCoronationOverlay', 'kotrCoronationOverlay', 'rumbleCoronationOverlay', 'levelUpOverlay', 'unlockShowcaseOverlay'];
  window.ewfBigScreenUp33 = () => BIG.some(shown);

  function wrapWaits() {
    // the limo only pulls up when nothing else is on (it used to land on top of a promotion)
    const limo = window.checkMidnightSyndicateTrigger;
    if (typeof limo === 'function' && !limo.__b33) {
      const w = function () {
        if (window.__ewfNoLimo33 || window.ewfBigScreenUp33() || (window.ewfScreenBusy && window.ewfScreenBusy())) return false;
        return limo.apply(this, arguments);
      };
      w.__b33 = true; setGlobal('checkMidnightSyndicateTrigger', w);
    }
    // the briefcase winner's screen waits for a Blood Feud, a promotion or a cutscene to finish
    const mitb = window.showMitbCoronationOverlay;
    if (typeof mitb === 'function' && !mitb.__b33) {
      const w = function () {
        const self = this, args = arguments, t0 = Date.now();
        const busy = () => document.querySelector('.ewfp-scene') || ['bloodFeudAlertModal', 'bloodFeudOverlay', 'levelUpOverlay', 'unlockShowcaseOverlay', 'kotrCoronationOverlay'].some(shown);
        const go = () => { if (busy() && Date.now() - t0 < 300000) { setTimeout(go, 500); return; } mitb.apply(self, args); };
        go();
      };
      w.__b33 = true; setGlobal('showMitbCoronationOverlay', w);
    }
  }

  /* ==========================================================================
     4. HEADER BUTTONS: they sat on top of the match screen's X and LIVE badge when the app isn't full screen
     ========================================================================== */
  function watchVideo() {
    const vm = $('videoModal'), card = $('bookShowCardModal');
    if (!vm) return;
    const sync = () => document.body.classList.toggle('ewf33-video', shown('videoModal') && !shown('bookShowCardModal'));
    const mo = new MutationObserver(sync);
    [vm, card].filter(Boolean).forEach(el => mo.observe(el, { attributes: true, attributeFilter: ['style', 'class'] }));
    sync();
  }

  /* ==========================================================================
     5. The locker room is drawn before the form guide has loaded, so draw it once more
     ========================================================================== */
  function redraw() {
    window.__ewfNoLimo33 = true;
    try { if (typeof renderGrid === 'function') renderGrid(); } catch (e) {} finally { window.__ewfNoLimo33 = false; }
  }

  // the wrappers go on last (js/18 sets itself up 1.2 seconds in), so they sit on the outside of everything else
  function start() { styles(); watchVideo(); setTimeout(redraw, 450); setTimeout(() => { wrapKotr(); wrapWaits(); }, 1600); }
  if (document.readyState === 'complete') start(); else window.addEventListener('load', () => setTimeout(start, 50));
})();

/* ==========================================================================
   BATCH 18 (Nov 2026)
   1. EWF UNIVERSE redesign for the landscape tablet (every tab, pinned header/footer, middle scrolls)
   2. PAD GUIDE button on the match screen
   3. DAD TOOLS: LEVEL UP button (one level per press, real unlock screens)
   4. Kane's new art: move any saved copies over to the new files
   ========================================================================== */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const roster = () => { try { return (typeof getUnlockedWrestlers === 'function' ? getUnlockedWrestlers() : []) || []; } catch (e) { return []; } };
  const byId = id => { if (!id) return null; try { return (typeof getWrestlerById === 'function' ? getWrestlerById(id) : null) || roster().find(w => w.id === id) || null; } catch (e) { return null; } };
  const gmLevel = () => { try { return typeof getGMLevel === 'function' ? getGMLevel() : 1; } catch (e) { return 1; } };
  const toast = (m, d) => { try { if (window.ewfToast) window.ewfToast(m, d); } catch (e) {} };
  const head = (w, cls) => w
    ? `<img class="${cls || ''}" src="${esc(w.image || 'logo_notext.png')}" alt="${esc(w.name)}" onerror="handleImgError(this, '${esc(w.id)}')">`
    : `<div class="ewf18-vacant ${cls || ''}">?</div>`;

  /* ==========================================================================
     STYLES
     ========================================================================== */
  function styles() {
    if ($('ewf18-styles')) return;
    const st = document.createElement('style');
    st.id = 'ewf18-styles';
    st.textContent = `
      /* BATCH 19: anything parked on <html> during full screen keeps the app's font */
      html { font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      /* BATCH 19: cutscenes (EWFP): the cut-off bottom of a pose tucks behind the text panel, like standing
         behind a desk, instead of stopping in mid-air just above it; title scales down on short screens */
      .ewfp-scene .ewfp-pose:not(.square) { bottom: calc(-1 * min(34px, 5vh)) !important; }
      .ewfp-scene .ewfp-title { font-size: clamp(1rem, min(3vw, 4.6vh), 2rem) !important; padding: min(10px, 1.4vh) 22px !important; margin-top: min(18px, 2.4vh) !important; }
      .ewfp-scene .ewfp-panel { margin-bottom: min(22px, 3vh) !important; box-shadow: 0 -10px 30px rgba(0,0,0,0.75), 0 0 30px rgba(0,0,0,0.9) !important; }
      /* BATCH 19: triple threat match card: the show logo sat on top of the middle superstar's name plate */
      #matchCardOverlay .mc-stage.is-triple .mc-center-col { bottom: 30% !important; }
      /* BATCH 20: Hall of Fame photo sat BEHIND the plaque frame (its middle is solid black), so nobody's
         picture showed, Ellis's included. Photo now sits on top of the frame, filling the window. */
      #hofCeremonyOverlay .hof-inductee-photo, .hof-inductee-photo { z-index: 4 !important; height: 59% !important; }
      /* ---- the frame: wide, header + tabs pinned at the top, buttons pinned at the bottom ---- */
      #universeModal .modal-content.ewf18-uni { width: 96vw !important; max-width: 1280px !important; height: 92vh !important; max-height: 92vh !important;
        display: flex !important; flex-direction: column; overflow: hidden !important; padding: 12px 18px 12px !important; box-sizing: border-box; }
      #universeModal .ewf18-uni > h2 { flex: none; margin: 0 0 8px 0 !important; font-size: 1.35rem; }
      #universeModal .ewf18-uni > .universe-tabs { flex: none; display: flex; gap: 6px; flex-wrap: nowrap; overflow-x: auto; margin-bottom: 10px; }
      #universeModal .ewf18-uni > .universe-tabs .universe-tab-btn { flex: 1 1 0; white-space: nowrap; min-width: 110px; }
      #universeModal .ewf18-uni > [id^="universeTab"] { flex: 1 1 auto; min-height: 0; overflow-y: auto; overflow-x: hidden; -webkit-overflow-scrolling: touch; padding: 2px 4px 10px 2px; box-sizing: border-box; }
      #universeModal .ewf18-uni > .modal-buttons { flex: none; margin: 10px 0 0 0 !important; padding-top: 10px; border-top: 1px solid #333; }
      #universeModal .ewf18-cols { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 16px; align-items: start; }
      #universeModal .ewf18-panel { background: rgba(8, 10, 18, 0.88); border: 1px solid #3a3a48; padding: 12px 14px; box-sizing: border-box; }
      #universeModal .ewf18-h { font-family: 'Russo One', sans-serif; font-size: 0.8rem; letter-spacing: 1px; color: #ffd700; margin: 0 0 8px 0; text-transform: uppercase; }
      #universeModal .ewf18-vacant { display: flex; align-items: center; justify-content: center; background: #15151d; color: #555; font-family: 'Russo One', sans-serif; font-size: 1.6rem; border: 2px dashed #444; box-sizing: border-box; }
      #universeModal select, #universeModal input[type=text] { width: 100%; box-sizing: border-box; }
      @media (max-width: 760px) { #universeModal .ewf18-cols { grid-template-columns: 1fr; } }

      /* ---- superstars ---- */
      #universeTabSuperstars .ewfp-hot { margin-bottom: 8px; }
      #universeTabSuperstars .ewfp-roster { margin-bottom: 10px; }
      #ewfpProfile.ewf18-prof { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 16px; align-items: start; }
      #ewfpProfile .ewf18-left, #ewfpProfile .ewf18-right { background: rgba(0, 0, 0, 0.72); border: 1px solid #333; padding: 12px 14px; box-sizing: border-box; }
      #ewfpProfile .ewf18-right .ewfp-gm { margin-top: 0; margin-bottom: 10px; }
      #ewfpProfile .ewf18-right .ewfp-gm .action-btn { flex: 1 1 0; }
      .ewf18-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
      .ewf18-chip { width: 62px; text-align: center; cursor: pointer; font-family: 'Russo One', sans-serif; font-size: 0.55rem; color: #ddd; }
      .ewf18-chip img { width: 52px; height: 52px; object-fit: cover; border: 2px solid #666; display: block; margin: 0 auto 2px; }
      .ewf18-chip.sel img { border-color: #ffd700; box-shadow: 0 0 12px #ffd700; }
      .ewf18-chip.sel { color: #ffd700; }

      /* ---- titles ---- */
      .ewf18-belts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
      .ewf18-belt { background: linear-gradient(180deg, rgba(40, 32, 8, 0.92), rgba(8, 8, 14, 0.95)); border: 2px solid #d4af37; padding: 10px 12px 12px; text-align: center; box-sizing: border-box;
        display: flex; flex-direction: column; align-items: center; gap: 6px; box-shadow: 0 0 18px rgba(212, 175, 55, 0.18); }
      .ewf18-belt.wide { grid-column: span 2; }
      .ewf18-belt .bimg { height: 62px; max-width: 90%; object-fit: contain; filter: drop-shadow(0 0 10px rgba(255, 215, 0, 0.55)); }
      .ewf18-belt .bname { font-family: 'Russo One', sans-serif; font-size: 0.78rem; color: #ffd700; letter-spacing: 1px; text-transform: uppercase; }
      .ewf18-belt .champs { display: flex; gap: 14px; justify-content: center; width: 100%; }
      .ewf18-belt .champ { flex: 1 1 0; max-width: 220px; display: flex; flex-direction: column; align-items: center; gap: 5px; }
      .ewf18-belt .champ img, .ewf18-belt .champ .ewf18-vacant { width: 84px; height: 84px; object-fit: cover; border: 2px solid #ffd700; }
      .ewf18-belt .cname { font-family: 'Russo One', sans-serif; font-size: 0.85rem; color: #fff; text-transform: uppercase; min-height: 1.1em; }
      .ewf18-belt .cname.vac { color: #888; }
      .ewf18-belt select { margin: 0 !important; font-size: 0.8rem; }
      .ewf18-belt.mitb { border-color: #00c853; background: linear-gradient(180deg, rgba(0, 40, 16, 0.92), rgba(8, 8, 14, 0.95)); }
      .ewf18-belt.mitb .bname { color: #69f0ae; }
      .ewf18-belt.mitb .champ img, .ewf18-belt.mitb .champ .ewf18-vacant { border-color: #00c853; }
      .ewf18-belt.rr { border-color: #e53935; background: linear-gradient(180deg, rgba(50, 6, 6, 0.92), rgba(8, 8, 14, 0.95)); }
      .ewf18-belt.rr .bname { color: #ff8a80; }
      .ewf18-belt.rr .champ img, .ewf18-belt.rr .champ .ewf18-vacant { border-color: #e53935; }
      .ewf18-belt.kotr { border-color: #b388ff; background: linear-gradient(180deg, rgba(30, 12, 50, 0.92), rgba(8, 8, 14, 0.95)); }
      .ewf18-belt.kotr .bname { color: #d1b3ff; }
      .ewf18-belt.kotr .champ img, .ewf18-belt.kotr .champ .ewf18-vacant { border-color: #b388ff; }
      .ewf18-belt .bsub { font-size: 0.68rem; color: #aaa; letter-spacing: 0.5px; }
      @media (max-width: 760px) { .ewf18-belts { grid-template-columns: 1fr; } .ewf18-belt.wide { grid-column: auto; } }

      /* ---- teams ---- */
      .ewf18-teamprev { display: flex; align-items: center; justify-content: center; gap: 14px; padding: 14px 10px; }
      .ewf18-teamprev img, .ewf18-teamprev .ewf18-vacant { width: 96px; height: 96px; object-fit: cover; border: 3px solid var(--tc, #fff); box-shadow: 0 0 22px var(--tc, transparent); }
      .ewf18-teamprev .amp { font-family: 'Russo One', sans-serif; font-size: 1.6rem; color: #fff; }
      .ewf18-teamname { text-align: center; font-family: 'Russo One', sans-serif; font-size: 1.15rem; color: var(--tc, #fff); text-shadow: 0 0 12px var(--tc, transparent); text-transform: uppercase; min-height: 1.3em; }
      .ewf18-team { display: flex; align-items: center; gap: 10px; padding: 8px 10px; margin-bottom: 8px; background: rgba(0, 0, 0, 0.55); border: 1px solid #444; border-left: 5px solid var(--tc, #888); cursor: pointer; }
      .ewf18-team:hover { background: rgba(255, 255, 255, 0.06); }
      .ewf18-team img { width: 42px; height: 42px; object-fit: cover; border: 1px solid #fff; }
      .ewf18-team .tn { flex: 1; font-family: 'Russo One', sans-serif; font-size: 0.8rem; color: #fff; text-transform: uppercase; }
      .ewf18-team .tn small { display: block; color: #aaa; font-family: inherit; font-size: 0.62rem; margin-top: 2px; }
      .ewf18-team button { flex: none; padding: 4px 10px !important; font-size: 0.65rem !important; min-width: 0 !important; }

      /* ---- feuds ---- */
      .ewf18-feud { display: flex; align-items: center; gap: 10px; padding: 10px; margin-bottom: 10px; background: rgba(30, 0, 0, 0.65); border: 1px solid #7f0000; }
      .ewf18-feud.blood { border-color: #ff1744; box-shadow: 0 0 14px rgba(255, 23, 68, 0.45); background: rgba(50, 0, 0, 0.8); }
      .ewf18-feud .vs { display: flex; align-items: center; gap: 8px; flex: none; }
      .ewf18-feud .vs img, .ewf18-feud .vs .ewf18-vacant { width: 54px; height: 54px; object-fit: cover; border: 2px solid #ff5252; }
      .ewf18-feud .vs b { font-family: 'Russo One', sans-serif; color: #ff1744; font-size: 0.9rem; }
      .ewf18-feud .info { flex: 1; min-width: 0; }
      .ewf18-feud .names { font-family: 'Russo One', sans-serif; font-size: 0.85rem; color: #fff; text-transform: uppercase; }
      .ewf18-feud .heat { font-size: 0.78rem; color: #ff9999; margin-top: 2px; }
      .ewf18-feud .h2h { font-size: 0.68rem; color: #bbb; margin-top: 2px; }
      .ewf18-feud .btns { display: flex; flex-direction: column; gap: 6px; flex: none; width: 128px; }
      .ewf18-feud .btns .action-btn, .ewf18-inj .action-btn, .ewf18-team .action-btn { max-width: none !important; flex: none !important; white-space: nowrap; }
      .ewf18-feud .btns .action-btn { width: 100%; }
      .ewf18-feud .btns .action-btn { padding: 5px 10px !important; font-size: 0.65rem !important; min-width: 0 !important; }
      .ewf18-vsprev { display: flex; align-items: center; justify-content: center; gap: 16px; padding: 12px 0; }
      .ewf18-vsprev img, .ewf18-vsprev .ewf18-vacant { width: 96px; height: 96px; object-fit: cover; border: 3px solid #ff1744; box-shadow: 0 0 18px rgba(255, 23, 68, 0.55); }
      .ewf18-vsprev b { font-family: 'Russo One', sans-serif; font-size: 1.8rem; color: #ff1744; text-shadow: 0 0 12px #ff0000; }

      /* ---- injuries ---- */
      .ewf18-ward { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
      .ewf18-inj { display: flex; gap: 10px; align-items: center; padding: 10px; background: rgba(40, 0, 0, 0.7); border: 1px solid #ff3333; }
      .ewf18-inj img { width: 64px; height: 64px; object-fit: cover; border: 2px solid #fff; flex: none; }
      .ewf18-inj .info { flex: 1; min-width: 0; }
      .ewf18-inj .nm { font-family: 'Russo One', sans-serif; font-size: 0.85rem; color: #fff; text-transform: uppercase; }
      .ewf18-inj .sev { font-size: 0.7rem; color: #ff8a80; margin: 2px 0 5px; }
      .ewf18-inj .bar { height: 10px; background: #2a0a0a; border: 1px solid #662222; position: relative; overflow: hidden; }
      .ewf18-inj .bar i { position: absolute; left: 0; top: 0; bottom: 0; background: linear-gradient(90deg, #00c853, #b2ff59); }
      .ewf18-inj .back { font-size: 0.68rem; color: #b2ff59; margin-top: 4px; font-family: 'Russo One', sans-serif; }
      .ewf18-inj .action-btn { padding: 4px 8px !important; font-size: 0.62rem !important; min-width: 0 !important; flex: none; }
      @media (max-width: 900px) { .ewf18-ward { grid-template-columns: repeat(2, minmax(0, 1fr)); } }

      /* ---- grown-ups ---- */
      #universeTabGrownups .ewf18-panel { margin-bottom: 14px; }

      /* ---- pad guide ---- */
      .ewf18-padbtn { font-family: 'Russo One', sans-serif; font-size: 0.72rem; padding: 5px 12px; background: rgba(0, 0, 0, 0.65); color: #fff; border: 2px solid #ffd700;
        cursor: pointer; letter-spacing: 1px; box-shadow: 0 0 10px rgba(255, 215, 0, 0.4); }
      #ewf18PadGuide { position: fixed; inset: 0; z-index: 2147483000; background: rgba(0, 0, 0, 0.82); display: flex; align-items: center; justify-content: center; cursor: pointer; }
      #ewf18PadGuide .pgbox { width: min(860px, 94vw); background: #0d0d14; border: 2px solid #ffd700; padding: 14px 16px 12px; box-shadow: 0 0 40px rgba(255, 215, 0, 0.35); }
      #ewf18PadGuide h3 { margin: 0 0 10px; font-family: 'Russo One', sans-serif; color: #ffd700; font-size: 1.1rem; letter-spacing: 1px; text-align: center; }
      #ewf18PadGuide .pggrid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
      #ewf18PadGuide .pgpad { min-height: 74px; padding: 8px 8px 6px; background: linear-gradient(180deg, #24242e, #121218); border: 2px solid #444; border-radius: 8px; box-sizing: border-box;
        display: flex; flex-direction: column; justify-content: space-between; }
      #ewf18PadGuide .pgpad .n { font-family: 'Russo One', sans-serif; font-size: 0.62rem; color: #888; }
      #ewf18PadGuide .pgpad .t { font-family: 'Russo One', sans-serif; font-size: 0.86rem; color: #fff; line-height: 1.1; }
      #ewf18PadGuide .pgpad .s { font-size: 0.66rem; color: #aaa; line-height: 1.15; margin-top: 3px; }
      #ewf18PadGuide .pgpad.c-red { border-color: #e53935; } #ewf18PadGuide .pgpad.c-blue { border-color: #1e88e5; } #ewf18PadGuide .pgpad.c-gold { border-color: #ffd700; }
      #ewf18PadGuide .pgpad.c-green { border-color: #00c853; } #ewf18PadGuide .pgpad.c-orange { border-color: #ff6d00; } #ewf18PadGuide .pgpad.c-grey { border-color: #9e9e9e; } #ewf18PadGuide .pgpad.c-purple { border-color: #aa00ff; }
      #ewf18PadGuide .pgpad.off { opacity: 0.28; }
      #ewf18PadGuide .pgpad.hot { box-shadow: 0 0 14px rgba(255, 215, 0, 0.65); }
      #ewf18PadGuide .pgfoot { text-align: center; font-size: 0.7rem; color: #888; margin-top: 10px; font-family: 'Russo One', sans-serif; letter-spacing: 1px; }
    `;
    document.head.appendChild(st);
  }

  /* ==========================================================================
     1. EWF UNIVERSE
     ========================================================================== */
  const uniContent = () => { const m = $('universeModal'); return m ? m.querySelector('.modal-content') : null; };

  function frame() {
    styles();
    const c = uniContent();
    if (!c) return;
    c.classList.add('ewf18-uni');
    // Grown-ups tab: Reset Universe + the Archive Backup live here now
    const tabs = c.querySelector('.universe-tabs');
    if (tabs && !$('tabBtnGrownups')) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'universe-tab-btn'; b.id = 'tabBtnGrownups';
      b.innerHTML = '🔐 Grown-ups';
      b.onclick = () => window.switchUniverseTab('grownups');
      tabs.appendChild(b);
    }
    let gu = $('universeTabGrownups');
    if (!gu) {
      gu = document.createElement('div');
      gu.id = 'universeTabGrownups'; gu.style.display = 'none';
      gu.innerHTML = `<div class="ewf18-panel" style="border-color:#7f6a00;"><div id="ewf18BackupSlot"></div></div>
        <div class="ewf18-panel" style="border-color:#7f0000; padding:0;"><div id="ewf18DangerSlot"></div></div>
        <div style="font-size:0.72rem; color:#888; margin-top:4px;">Reset Universe asks for Dad's PIN first.</div>`;
      const footer = c.querySelector('.modal-buttons');
      c.insertBefore(gu, footer || null);
    }
    // move the danger zone + backup boxes in (backup box is created on first open)
    const resetBtn = c.querySelector('button[onclick*="promptResetUniverse"]');
    const danger = resetBtn && resetBtn.parentElement;
    if (danger && danger.parentElement === c) { danger.style.marginTop = '0'; $('ewf18DangerSlot').appendChild(danger); }
    const bk = $('ewfUniverseBackupContainer');
    if (bk && bk.parentElement !== $('ewf18BackupSlot')) { bk.style.marginTop = '0'; bk.style.border = 'none'; bk.style.padding = '0'; bk.style.background = 'transparent'; $('ewf18BackupSlot').appendChild(bk); }
    // anything else that was added after the footer (old layout) goes above it so the footer stays last
    const footer = c.querySelector('.modal-buttons');
    if (footer) { let n = footer.nextElementSibling; while (n) { const nx = n.nextElementSibling; if (n.id !== 'ewf18DangerSlot') c.insertBefore(n, footer); n = nx; } }
    buildTitles(); buildTeams(); buildFeuds();
  }

  /* ---------- tab switching (adds Grown-ups on top of the Superstars wrapper) ---------- */
  function wrapSwitch() {
    const orig = window.switchUniverseTab;
    if (typeof orig !== 'function' || orig.__b18) return;
    const w = function (tab) {
      const gu = $('universeTabGrownups'), gb = $('tabBtnGrownups');
      if (tab === 'grownups') {
        ['Superstars', 'Titles', 'Alliances', 'Feuds', 'Injuries'].forEach(t => {
          const d = $('universeTab' + t); if (d) d.style.display = 'none';
          const b = $('tabBtn' + t); if (b) b.classList.remove('active');
        });
        if (gu) gu.style.display = 'block';
        if (gb) gb.classList.add('active');
        return;
      }
      if (gu) gu.style.display = 'none';
      if (gb) gb.classList.remove('active');
      const r = orig.apply(this, arguments);
      try { refreshAll(); } catch (e) {}
      const sc = $('universeTab' + String(tab).charAt(0).toUpperCase() + String(tab).slice(1));
      if (sc) sc.scrollTop = 0;
      return r;
    };
    w.__b18 = true;
    window.switchUniverseTab = w;
    try { switchUniverseTab = w; } catch (e) {}
  }

  function wrapOpen() {
    const orig = window.openUniverseModal;
    if (typeof orig !== 'function' || orig.__b18) return;
    const w = function () {
      try { frame(); } catch (e) { console.warn(e); }
      const r = orig.apply(this, arguments);
      try { frame(); fillExtraSelects(); refreshAll(); } catch (e) { console.warn(e); }
      return r;
    };
    w.__b18 = true;
    window.openUniverseModal = w;
    try { openUniverseModal = w; } catch (e) {}
  }

  function refreshAll() { refreshTitles(); refreshTeams(); refreshFeudPreview(); }

  /* ---------- SUPERSTARS: profile in two columns, pick the other superstar by headshot ---------- */
  function polishSuperstars() {
    const prof = $('ewfpProfile');
    if (!prof || prof.classList.contains('ewf18-prof') || !prof.children.length) return;
    const gms = [...prof.querySelectorAll(':scope > .ewfp-gm')];
    if (!gms.length) return;
    prof.classList.add('ewf18-prof');
    const left = document.createElement('div'); left.className = 'ewf18-left';
    const right = document.createElement('div'); right.className = 'ewf18-right';
    [...prof.childNodes].forEach(n => { if (!gms.includes(n)) left.appendChild(n); });
    const [turnRow, selRow, relRow] = gms;
    const sel = selRow && selRow.querySelector('select');
    right.innerHTML = `<div class="ewf18-h">⚡ GM DECISIONS</div>`;
    if (turnRow) right.appendChild(turnRow);
    if (sel) {
      const h = document.createElement('div'); h.className = 'ewf18-h'; h.style.marginTop = '6px'; h.textContent = '👇 PICK ANOTHER SUPERSTAR';
      right.appendChild(h);
      const chips = document.createElement('div'); chips.className = 'ewf18-chips';
      chips.innerHTML = [...sel.options].map(o => { const w = byId(o.value); return `<div class="ewf18-chip" data-id="${esc(o.value)}">${head(w)}<div>${esc(o.textContent)}</div></div>`; }).join('');
      const mark = () => chips.querySelectorAll('.ewf18-chip').forEach(ch => ch.classList.toggle('sel', ch.getAttribute('data-id') === sel.value));
      chips.querySelectorAll('.ewf18-chip').forEach(ch => ch.onclick = () => { sel.value = ch.getAttribute('data-id'); mark(); });
      sel.addEventListener('change', mark);
      mark();
      right.appendChild(chips);
      selRow.style.display = 'none';
      right.appendChild(selRow);
    }
    if (relRow) { const h = document.createElement('div'); h.className = 'ewf18-h'; h.textContent = '🤝 THEN...'; right.appendChild(h); right.appendChild(relRow); }
    // "No relationships yet" shouldn't show under a relationship (e.g. POWER COUPLE)
    const none = [...left.querySelectorAll('div')].find(d => /^No relationships yet/.test(d.textContent.trim()) && !d.children.length);
    if (none && none.previousElementSibling && !/RELATIONSHIPS/.test(none.previousElementSibling.textContent)) none.style.display = 'none';
    prof.appendChild(left); prof.appendChild(right);
  }
  function watchSuperstars() {
    const tick = () => {
      const box = $('universeTabSuperstars');
      if (!box) return;
      if (!box.__ewf18obs) {
        box.__ewf18obs = new MutationObserver(() => { try { polishSuperstars(); } catch (e) {} });
        box.__ewf18obs.observe(box, { childList: true, subtree: true });
      }
      polishSuperstars();
    };
    setInterval(tick, 600);
  }

  /* ---------- TITLES: belt cards ---------- */
  const BELTS = [
    { key: 'whc', sel: 'whcSelect', name: 'World Heavyweight', img: 'whc.png' },
    { key: 'ic', sel: 'icSelect', name: 'Intercontinental', img: 'ic_title.png' },
    { key: 'hardcore', sel: 'hardcoreSelect', name: 'Hardcore', img: 'hardcore.png' }
  ];
  function champBox(selId) {
    return `<div class="champ" data-for="${selId}"><div class="pic"></div><div class="cname"></div></div>`;
  }
  function buildTitles() {
    const tab = $('universeTabTitles');
    if (!tab || $('ewf18Belts')) return;
    const grid = document.createElement('div');
    grid.id = 'ewf18Belts'; grid.className = 'ewf18-belts';
    grid.innerHTML = BELTS.map(b => `<div class="ewf18-belt" data-belt="${b.key}"><img class="bimg" src="${b.img}" alt=""><div class="bname">${b.name}</div><div class="champs">${champBox(b.sel)}</div></div>`).join('')
      + `<div class="ewf18-belt us" data-belt="us" data-show="us"><img class="bimg" src="us_title.png" alt=""><div class="bname">United States</div><div class="champs">${champBox('usSelect')}</div></div>`
      + `<div class="ewf18-belt wide" data-belt="tag"><img class="bimg" src="tag_title.png" alt=""><div class="bname">Tag Team Champions</div><div class="champs">${champBox('tag1Select')}${champBox('tag2Select')}</div></div>`
      + `<div class="ewf18-belt mitb" data-belt="mitb" data-show="mitb"><img class="bimg" src="mitb_briefcase.png" alt=""><div class="bname">Money in the Bank</div><div class="champs">${champBox('mitbSelect')}</div></div>`
      // BATCH 19: Royal Rumble and King of the Ring winners get cards too (each only once it's unlocked)
      + `<div class="ewf18-belt rr" data-belt="rumble" data-show="rumble"><img class="bimg" src="rumble_logo.png" alt=""><div class="bname">Royal Rumble Winner</div><div class="champs">${champBox('ewf19RumbleSelect')}</div><div class="bsub">Gets a World title shot</div></div>`
      + `<div class="ewf18-belt kotr" data-belt="kotr" data-show="kotr"><img class="bimg" src="kotr_crown.png" alt=""><div class="bname">King of the Ring</div><div class="champs">${champBox('ewf19KotrSelect')}</div><div class="bsub">Wears the crown</div></div>`;
    tab.appendChild(grid);
    ['ewf19RumbleSelect', 'ewf19KotrSelect', 'usSelect'].forEach(id => { if (!$(id)) { const sel = document.createElement('select'); sel.id = id; grid.querySelector(`[data-for="${id}"]`).appendChild(sel); } });
    // move the real dropdowns (same ids, so saving still works) under each champ, drop the old labels
    grid.querySelectorAll('.champ').forEach(ch => {
      const s = $(ch.getAttribute('data-for'));
      if (!s) return;
      ch.appendChild(s);
      s.addEventListener('change', refreshTitles);
    });
    [...tab.querySelectorAll(':scope > label')].forEach(l => l.remove());
  }
  const showOpen = key => {
    if (key === 'us') return typeof window.ewfUsOpen === 'function' && window.ewfUsOpen(); // BATCH 20
    try { return !(typeof isShowLocked === 'function' && isShowLocked(key).locked); } catch (e) { return true; }
  };
  function fillExtraSelects() {
    const opts = '<option value="">-- Vacant / None --</option>' + roster().map(w => `<option value="${esc(w.id)}">${esc(w.name)}</option>`).join('');
    const rr = $('ewf19RumbleSelect'), kg = $('ewf19KotrSelect');
    if (rr) { rr.innerHTML = opts; rr.value = localStorage.getItem('rumble_whc_mandatory') || ''; }
    const us = $('usSelect');
    if (us) { us.innerHTML = opts; let h = {}; try { h = getTitleHolders() || {}; } catch (e) {} us.value = h.us || ''; }
    if (kg) { kg.innerHTML = opts; let k = ''; try { k = (typeof getKotrHolder === 'function' ? getKotrHolder() : localStorage.getItem('kotr_holder')) || ''; } catch (e) {} kg.value = k; }
  }
  function saveExtraSelects() {
    const rr = $('ewf19RumbleSelect'), kg = $('ewf19KotrSelect');
    try {
      if (rr && showOpen('rumble')) { const old = localStorage.getItem('rumble_whc_mandatory') || ''; if (rr.value !== old) { if (rr.value) localStorage.setItem('rumble_whc_mandatory', rr.value); else localStorage.removeItem('rumble_whc_mandatory'); } }
      if (kg && showOpen('kotr')) { let old = ''; try { old = (typeof getKotrHolder === 'function' ? getKotrHolder() : '') || ''; } catch (e) {} if (kg.value !== old && typeof setKotrHolder === 'function') setKotrHolder(kg.value || null); }
    } catch (e) {}
  }
  function wrapSave() {
    const orig = window.saveUniverseModal;
    if (typeof orig !== 'function' || orig.__b19) return;
    const w = function () { try { saveExtraSelects(); } catch (e) {} return orig.apply(this, arguments); };
    w.__b19 = true;
    window.saveUniverseModal = w;
    try { saveUniverseModal = w; } catch (e) {}
  }
  function refreshTitles() {
    const grid = $('ewf18Belts');
    if (!grid) return;
    grid.querySelectorAll('[data-show]').forEach(c => { c.style.display = showOpen(c.getAttribute('data-show')) ? '' : 'none'; });
    try { const usSel = $('usSelect'), bi = grid.querySelector('[data-belt="us"] .bimg'); if (usSel && bi && window.ewfUsImg) bi.src = window.ewfUsImg(usSel.value); } catch (e) {}
    grid.querySelectorAll('.champ').forEach(ch => {
      const s = $(ch.getAttribute('data-for'));
      const w = s && s.value ? byId(s.value) : null;
      ch.querySelector('.pic').innerHTML = head(w);
      const n = ch.querySelector('.cname');
      n.textContent = w ? w.name : 'VACANT';
      n.classList.toggle('vac', !w);
    });
  }

  /* ---------- TEAMS: editor on the left, live preview + every team on the right ---------- */
  function buildTeams() {
    const tab = $('universeTabAlliances');
    if (!tab || $('ewf18TeamCols')) return;
    const cols = document.createElement('div');
    cols.id = 'ewf18TeamCols'; cols.className = 'ewf18-cols';
    cols.innerHTML = `<div class="ewf18-panel" id="ewf18TeamEdit"><div class="ewf18-h">🤝 MAKE OR EDIT A TEAM</div></div>
      <div><div class="ewf18-panel" style="margin-bottom:14px;"><div class="ewf18-h">👀 PREVIEW</div><div class="ewf18-teamprev" id="ewf18TeamPrev"></div><div class="ewf18-teamname" id="ewf18TeamName"></div>
        <div style="text-align:center; font-size:0.68rem; color:#888; margin-top:6px;">Tap SAVE &amp; UPDATE at the bottom to make it official.</div></div>
        <div class="ewf18-panel"><div class="ewf18-h">📋 TEAMS IN THE EWF</div><div id="ewf18TeamList"></div></div></div>`;
    const edit = cols.querySelector('#ewf18TeamEdit');
    [...tab.children].forEach(n => edit.appendChild(n));
    tab.appendChild(cols);
    // the old Disband button wiped EVERY team: now it only breaks up the pair picked above
    const dis = edit.querySelector('button[onclick*="disbandAlliance"]');
    if (dis) {
      dis.removeAttribute('onclick');
      dis.textContent = '💔 Break Up This Team';
      dis.onclick = () => {
        const a = $('alliance1Select').value, b = $('alliance2Select').value;
        if (!a || !b) { alert('Pick both partners of the team you want to break up first.'); return; }
        if (!confirm('Break up this team?')) return;
        disbandAlliance(a, b);
        ['alliance1Select', 'alliance2Select'].forEach(id => { $(id).value = ''; });
        $('allianceNameInput').value = ''; $('allianceColorSelect').value = '';
        refreshTeams();
      };
    }
    ['alliance1Select', 'alliance2Select', 'allianceColorSelect'].forEach(id => { const e = $(id); if (e) e.addEventListener('change', refreshTeams); });
    const nm = $('allianceNameInput'); if (nm) nm.addEventListener('input', refreshTeams);
  }
  function refreshTeams() {
    const prev = $('ewf18TeamPrev');
    if (!prev) return;
    const a = byId($('alliance1Select').value), b = byId($('alliance2Select').value);
    const col = $('allianceColorSelect').value || '#ffffff';
    const name = ($('allianceNameInput').value || '').trim();
    prev.style.setProperty('--tc', col);
    $('ewf18TeamName').style.setProperty('--tc', col);
    prev.innerHTML = `${head(a)}<span class="amp">&amp;</span>${head(b)}`;
    $('ewf18TeamName').textContent = name || (a && b ? `${a.name} & ${b.name}` : 'Pick two partners');
    const list = $('ewf18TeamList');
    let teams = [];
    try { teams = getAlliances() || []; } catch (e) {}
    list.innerHTML = teams.length ? teams.map((t, i) => {
      const p = byId(t.p1), q = byId(t.p2);
      if (!p || !q) return '';
      return `<div class="ewf18-team" data-i="${i}" style="--tc:${esc(t.color || '#888')}">${head(p)}${head(q)}<div class="tn">${esc(t.name || (p.name + ' & ' + q.name))}<small>${esc(p.name)} &amp; ${esc(q.name)} · tap to edit</small></div></div>`;
    }).join('') : '<div style="color:#888; font-size:0.8rem;">No teams yet. Pick two partners on the left!</div>';
    list.querySelectorAll('.ewf18-team').forEach(el => el.onclick = () => {
      const t = teams[+el.getAttribute('data-i')]; if (!t) return;
      $('alliance1Select').value = t.p1 || ''; $('alliance2Select').value = t.p2 || '';
      $('allianceNameInput').value = t.name || ''; $('allianceColorSelect').value = t.color || '';
      refreshTeams();
    });
  }

  /* ---------- FEUDS: VS cards on the left, start a new one on the right ---------- */
  function buildFeuds() {
    const tab = $('universeTabFeuds');
    if (!tab || $('ewf18FeudCols')) return;
    const cols = document.createElement('div');
    cols.id = 'ewf18FeudCols'; cols.className = 'ewf18-cols';
    cols.innerHTML = `<div class="ewf18-panel" id="ewf18FeudLeft"><div class="ewf18-h">🔥 ACTIVE RIVALRIES (MAX 3)</div></div>
      <div class="ewf18-panel" id="ewf18FeudRight"><div class="ewf18-h">💥 IGNITE A NEW FEUD</div><div class="ewf18-vsprev" id="ewf18VsPrev"></div></div>`;
    const list = $('activeFeudsListContainer');
    const left = cols.querySelector('#ewf18FeudLeft'), right = cols.querySelector('#ewf18FeudRight');
    [...tab.children].forEach(n => {
      if (n === list) left.appendChild(n);
      else if (n.tagName === 'HR' || (n.tagName === 'DIV' && /ACTIVE RIVALRIES|IGNITE NEW FEUD/i.test(n.textContent) && !n.querySelector('select'))) n.remove();
      else right.appendChild(n);
    });
    tab.appendChild(cols);
    ['newFeudASelect', 'newFeudBSelect', 'newFeudHeatSelect'].forEach(id => { const e = $(id); if (e) e.addEventListener('change', refreshFeudPreview); });
  }
  function refreshFeudPreview() {
    const p = $('ewf18VsPrev');
    if (!p) return;
    const a = byId(($('newFeudASelect') || {}).value), b = byId(($('newFeudBSelect') || {}).value);
    p.innerHTML = `${head(a)}<b>VS</b>${head(b)}`;
  }
  function wrapFeudList() {
    const orig = window.renderFeudsListUI || (typeof renderFeudsListUI === 'function' ? renderFeudsListUI : null);
    if (typeof orig !== 'function' || orig.__b18) return;
    const w = function () {
      const c = $('activeFeudsListContainer');
      let rivalries = [];
      try { rivalries = (getRivalries() || []).filter(Boolean); } catch (e) { return orig.apply(this, arguments); }
      if (!c) return;
      if (!rivalries.length) { c.innerHTML = `<div style="color:#888; font-size:0.85rem; padding:10px; text-align:center;">No feuds right now. Start one on the right!</div>`; return; }
      c.innerHTML = rivalries.map(r => {
        const a = byId(r.w1), b = byId(r.w2);
        const blood = r.heat === 3;
        const heat = r.heat === 1 ? '🔥 Simmering' : (r.heat === 2 ? '🔥🔥 Boiling' : '💀 BLOOD FEUD');
        let h2h = { count: 0, winsA: 0, winsB: 0 };
        try { h2h = getHeadToHeadRecord(r.w1, r.w2) || h2h; } catch (e) {}
        const rec = h2h.count ? `Fought ${h2h.count} time${h2h.count === 1 ? '' : 's'}: ${a ? esc(a.name) : '?'} ${h2h.winsA}, ${b ? esc(b.name) : '?'} ${h2h.winsB}` : 'Never fought... yet';
        return `<div class="ewf18-feud ${blood ? 'blood' : ''}">
          <div class="vs">${head(a)}<b>VS</b>${head(b)}</div>
          <div class="info"><div class="names">${a ? esc(a.name) : 'Unknown'} vs ${b ? esc(b.name) : 'Unknown'}</div><div class="heat">${heat}</div><div class="h2h">${rec}</div></div>
          <div class="btns">${blood ? `<button type="button" class="action-btn btn-red" onclick="bookBloodFeudBlowoff('${esc(r.id)}')">💀 SHOWDOWN</button>` : ''}
            <button type="button" class="action-btn btn-blue" onclick="removeRivalry('${esc(r.id)}')">🕊️ Settle</button></div>
        </div>`;
      }).join('');
    };
    w.__b18 = true;
    window.renderFeudsListUI = w;
    try { renderFeudsListUI = w; } catch (e) {}
  }

  /* ---------- INJURIES: ward cards with a "back in X matches" bar ---------- */
  function wrapInjuries() {
    const orig = window.renderUniverseInjuriesTab || (typeof renderUniverseInjuriesTab === 'function' ? renderUniverseInjuriesTab : null);
    if (typeof orig !== 'function' || orig.__b18) return;
    const w = function () {
      const r = orig.apply(this, arguments);
      try {
        const c = $('hospitalizedRosterListContainer');
        if (!c) return r;
        let inj = [];
        try { inj = getInjuries() || []; } catch (e) {}
        const cards = inj.map(i => {
          const wr = byId(i.id); if (!wr) return '';
          const total = Math.max(i.total || (i.severity === 'major' ? 3 : 1), i.remaining);   // BATCH 26: weeks
          const done = Math.round(((total - i.remaining) / total) * 100);
          return `<div class="ewf18-inj">${head(wr)}<div class="info"><div class="nm">${esc(wr.name)}</div>
            <div class="sev">${i.severity === 'major' ? '🚑 MAJOR INJURY' : '🩹 MINOR INJURY'}</div>
            <div class="bar"><i style="width:${Math.max(6, done)}%"></i></div>
            <div class="back">BACK IN ${i.remaining} WEEK${i.remaining === 1 ? '' : 'S'}${i.fresh ? ' (AFTER THIS SHOW)' : ''}</div></div>
            <button type="button" class="action-btn btn-red" onclick="clearInjury('${esc(wr.id)}'); if (typeof unlockAchievement === 'function') unlockAchievement('medical_ward');">CLEAR</button></div>`;
        }).join('');
        if (cards) { c.className = 'ewf18-ward'; c.innerHTML = cards; }
        else c.className = 'feud-list';
      } catch (e) {}
      return r;
    };
    w.__b18 = true;
    window.renderUniverseInjuriesTab = w;
    try { renderUniverseInjuriesTab = w; } catch (e) {}
  }

  /* ==========================================================================
     2. PAD GUIDE
     ========================================================================== */
  const curType = () => { try { return String((activeBookedMatch && activeBookedMatch.matchType) || ''); } catch (e) { return ''; } };
  const curFmt = () => { try { return String((activeBookedMatch && activeBookedMatch.formatKey) || ''); } catch (e) { return ''; } };
  function padList() {
    const t = curType(), f = curFmt();
    const rumble = f === 'rumble' || /Rumble/i.test(t);
    const ladder = f === 'mitb' || /Money in the Bank|Ladder|TLC|Cash-In/i.test(t);
    const cage = /Steel Cage/i.test(t);
    const tables = /Tables Match$/i.test(t.replace(/\s*\(.*\)\s*$/, '')) || /^Tables Match/i.test(t);
    const elim = /Elimination/i.test(t);
    const lms = /Last Man Standing/i.test(t);   // BATCH 27: no pins or submissions, the 10 count wins it
    return [
      [1, 'PIN ATTEMPT', lms ? 'Last Man Standing: no pins!' : 'Kick out or 3 count? The pad decides!', 'blue', lms],
      [2, 'KICK OUT!', lms ? 'Last Man Standing: no pins!' : 'They kick out at two', 'blue', lms],
      [3, '1... 2... 3!', lms ? 'Last Man Standing: no pins!' : (elim ? 'Pinned: they\'re ELIMINATED' : 'Pinned: the match is over'), 'red', lms],
      [4, 'CROWD CHEER', 'The crowd goes wild!', 'gold'],
      [5, 'SUBMISSION', lms ? 'Last Man Standing: no submissions!' : 'Tap out or reach the ropes?', 'blue', lms],
      [6, 'TAP OUT!', lms ? 'Last Man Standing: no submissions!' : (elim ? 'They tap: they\'re ELIMINATED' : 'They tap: the match is over'), 'red', lms],
      [7, 'ROPE BREAK', lms ? 'Last Man Standing: no submissions!' : 'Grabbed the ropes just in time', 'blue', lms],
      [8, 'OH MY GOD!', 'Huge moment! The crowd chants', 'purple'],
      [9, 'OVER THE TOP?', 'Royal Rumble: do they hang on?', 'blue', !rumble],
      [10, 'ELIMINATED!', 'Royal Rumble: over the top rope', 'red', !rumble],
      [11, 'GRAB IT?', 'Ladder / MITB / TLC: reach for it!', 'green', !ladder],
      [12, 'GOT IT!', 'Ladder / MITB / TLC: they win!', 'green', !ladder],
      [13, 'TABLE SMASH', tables ? 'Through the table: THEY WIN!' : 'Through the table!', 'orange', false, tables],
      [14, 'CHAIR SHOT', 'Steel chair or steps!', 'grey'],
      [15, 'ESCAPE THE CAGE?', 'Steel Cage: escape or dragged back?', 'green', !cage],
      [16, 'CAGE SLAM', 'Steel Cage: into the steel!', 'grey', !cage]
    ];
  }
  // BATCH 19: laid out like the real pad, which has PAD 1 bottom left and PAD 13-16 along the top
  function padOrder(list) {
    const by = {}; list.forEach(p => { by[p[0]] = p; });
    return [13, 14, 15, 16, 9, 10, 11, 12, 5, 6, 7, 8, 1, 2, 3, 4].map(n => by[n]);
  }
  function showPadGuide() {
    styles();
    const old = $('ewf18PadGuide'); if (old) { old.remove(); return; }
    const ov = document.createElement('div');
    ov.id = 'ewf18PadGuide';
    const t = curType();
    ov.innerHTML = `<div class="pgbox"><h3>🎛️ WHAT THE PADS DO${t ? ` <span style="color:#fff; font-size:0.75rem;">· ${esc(t.toUpperCase())}</span>` : ''}</h3>
      <div class="pggrid">${padOrder(padList()).map(([n, title, sub, col, off, hot]) => `<div class="pgpad c-${col}${off ? ' off' : ''}${hot ? ' hot' : ''}"><div class="n">PAD ${n}</div><div class="t">${title}</div><div class="s">${sub}</div></div>`).join('')}</div>
      <div class="pgfoot">Dimmed pads aren't used in this match · TAP ANYWHERE TO CLOSE</div></div>`;
    const x = $('videoCloseBtn');
    const close = () => { ov.remove(); if (x) x.style.visibility = ''; };
    ov.onclick = close;
    ov.__close = close;
    // BATCH 19: the video screen's ✕ sat on top of the guide and Ellis would tap it to close the guide,
    // which quit the match. Hide it while the guide is open (tap anywhere closes the guide).
    if (x) x.style.visibility = 'hidden';
    const host = (window.EWF15 && typeof window.EWF15.host === 'function' && window.EWF15.host()) || document.fullscreenElement || document.body;
    host.appendChild(ov);
  }
  // close the guide by itself once the match screen has gone (match over or cancelled)
  function guideWatch() {
    const ov = $('ewf18PadGuide');
    if (!ov) return;
    const vis = id => { const e = $(id); return e && getComputedStyle(e).display !== 'none'; };
    let live = false; try { live = !!isMatchInProgressLooping; } catch (e) {}
    if (!live && !vis('qmStepWinner') && !vis('qmStepRumbleHud') && ov.__close) ov.__close();
  }

  /* ---------- BATCH 19: the video screen ✕ during a live match asks first ---------- */
  function matchLive() {
    // BATCH 28 (Nicko): a promo isn't a match. The match screen could be left "switched on" inside the hidden
    // match box after a match, so a promo's ✕ asked LEAVE THE MATCH?. Only count it when it's really on screen.
    if (window.isPromoMode) return false;
    let live = false, runIn = false;
    try { live = !!isMatchInProgressLooping; } catch (e) {}
    try { runIn = !!isRunInActive && typeof activeBookedMatch !== 'undefined' && !!activeBookedMatch && (activeBookedMatch.participants || []).filter(Boolean).length >= 2; } catch (e) {}
    const vis = id => { const e = $(id); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; };
    return live || runIn || vis('qmStepWinner') || vis('qmStepRumbleHud');
  }
  function askLeave() {
    styles();
    if ($('ewf19Leave')) return;
    const ov = document.createElement('div');
    ov.id = 'ewf19Leave';
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center;';
    ov.innerHTML = `<div style="background:#0d0d14;border:2px solid #e53935;padding:22px 26px;max-width:520px;width:90vw;text-align:center;box-shadow:0 0 40px rgba(229,57,53,.45);">
      <div style="font-family:'Russo One',sans-serif;font-size:1.5rem;color:#fff;margin-bottom:6px;">LEAVE THE MATCH?</div>
      <div style="color:#bbb;font-size:0.9rem;margin-bottom:18px;">The match is still going! If you leave now it won't count.</div>
      <div style="display:flex;flex-direction:column;gap:12px;align-items:center;">
        <button type="button" class="action-btn btn-blue" id="ewf19Stay" style="max-width:none;width:100%;font-size:1.15rem;padding:16px;">🥊 BACK TO THE MATCH</button>
        <button type="button" class="action-btn" id="ewf19Go" style="max-width:none;width:70%;min-width:0;font-size:0.75rem;padding:8px;background:#222;color:#ccc;border-color:#666;">🚪 Yes, cancel the match</button>
      </div></div>`;
    const host = document.fullscreenElement || document.webkitFullscreenElement || document.body;
    (host === document.documentElement ? document.body : host).appendChild(ov);
    ov.querySelector('#ewf19Stay').onclick = () => ov.remove();
    ov.querySelector('#ewf19Go').onclick = () => { ov.remove(); try { closeVideoModal(); } catch (e) {} };
  }
  function guardCloseX() {
    document.addEventListener('click', e => {
      const x = e.target && e.target.closest && e.target.closest('#videoCloseBtn, #qmStepWinner button[onclick="closeVideoModal()"], #qmStepRumbleHud button[onclick="closeVideoModal()"]');
      if (!x || !matchLive()) return;
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      askLeave();
    }, true);
  }
  window.ewfShowPadGuide = showPadGuide;
  function addPadButtons() {
    styles();
    const row = document.querySelector('#qmStepWinner .telemetry-row');
    if (row && !row.querySelector('.ewf18-padbtn')) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'ewf18-padbtn'; b.textContent = '🎛️ PADS';
      b.onclick = e => { e.stopPropagation(); showPadGuide(); };
      row.appendChild(b);
    }
    const rh = $('qmStepRumbleHud');
    if (rh && !rh.querySelector('.ewf18-padbtn')) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'ewf18-padbtn'; b.textContent = '🎛️ PADS';
      b.style.cssText = 'position:absolute; top:6px; right:6px; z-index:5;';
      b.onclick = e => { e.stopPropagation(); showPadGuide(); };
      if (getComputedStyle(rh).position === 'static') rh.style.position = 'relative';
      rh.appendChild(b);
    }
  }

  /* ==========================================================================
     3. DAD TOOLS: LEVEL UP
     ========================================================================== */
  function levelUpOnce() {
    let p;
    try { p = getGMProfile(); } catch (e) { return; }
    const lvl = parseInt(p.level, 10) || 1;
    const next = (typeof LEVEL_LADDER !== 'undefined' ? LEVEL_LADDER : []).find(l => l.level === lvl + 1);
    if (!next) { toast('🏆 Already at the top level!', 3500); return; }
    if (typeof window.closeGMOffice === 'function') window.closeGMOffice();
    const need = Math.max(1, next.xpReq - (p.xp || 0));
    setTimeout(() => {
      try { addXP(need, 'Dad Tools level up'); } catch (e) { console.warn(e); }
      toast(`⬆️ LEVEL ${next.level}: ${next.unlockName}`, 3500);
    }, 300);
  }
  function addLevelButton() {
    const row = $('ewfDadToolsRow');
    if (!row || row.querySelector('#ewfDadLevel')) return;
    const btn = document.createElement('button');
    btn.type = 'button'; btn.id = 'ewfDadLevel';
    let nxt = '';
    try { const l = (parseInt(getGMProfile().level, 10) || 1) + 1; const t = LEVEL_LADDER.find(x => x.level === l); nxt = t ? ` (→ ${l})` : ' (MAX)'; } catch (e) {}
    btn.textContent = '⬆️ LEVEL UP' + nxt;
    btn.onclick = () => {
      if (window.EWFP && typeof EWFP.pinPad === 'function') EWFP.pinPad({ title: '⬆️ LEVEL UP', text: 'Jump to the next level and see its unlock. For testing!', cancelLabel: '✋ CANCEL' }, levelUpOnce);
      else levelUpOnce();
    };
    row.appendChild(btn);
  }
  function wrapOffice() {
    const orig = window.openGMOffice;
    if (typeof orig !== 'function' || orig.__b18) return;
    const w = function (...a) { const r = orig.apply(this, a); try { addLevelButton(); } catch (e) {} return r; };
    w.__b18 = true;
    window.openGMOffice = w;
    try { openGMOffice = w; } catch (e) {}
  }

  /* ==========================================================================
     4. KANE'S NEW ART: fix any saved copies that still point at the old files
     ========================================================================== */
  function migrateKane() {
    try {
      const raw = localStorage.getItem('custom_wrestlers');
      if (!raw || !/kane(_pose)?\.png/.test(raw)) return;
      const list = JSON.parse(raw);
      let changed = false;
      list.forEach(w => {
        if (!w) return;
        if (w.image === 'kane.png') { w.image = 'kane_2.png'; changed = true; }
        if (w.poseImage === 'kane_pose.png') { w.poseImage = 'kanepose_2.png'; changed = true; }
      });
      if (changed) localStorage.setItem('custom_wrestlers', JSON.stringify(list));
    } catch (e) {}
  }

  /* ==========================================================================
     5. (Batch 19) KEEP SKIP BUTTONS ON TOP: plugging the pad in mid-intro made Chrome switch
        full screen and the SKIP INTRO button was left behind on a layer that wasn't showing.
        Whenever full screen changes (and every second as a safety net) a showing skip button
        is moved into whatever is full screen now.
     ========================================================================== */
  const FLOAT_BTNS = ['debutSkipIntroBtn', 'reinstatementSkipIntroBtn', 'mitbFloatingExitBtn', 'rumbleFloatingExitBtn'];
  function keepButtons() {
    const fs = document.fullscreenElement || document.webkitFullscreenElement;
    const home = (fs && !/^(IFRAME|VIDEO)$/.test(fs.tagName)) ? (fs === document.documentElement ? document.body : fs) : document.body;
    FLOAT_BTNS.forEach(id => {
      const b = $(id);
      if (!b || b.style.display === 'none') return;
      if (!home.contains(b)) home.appendChild(b);
    });
  }

  /* ==========================================================================
     6. (Batch 19) YOU HAVE UNLOCKED: a superstar's pose stands on their name plate,
        so their legs don't just stop in mid-air. Logos/belts keep the plain look.
     ========================================================================== */
  function showcasePlate() {
    const ov = $('unlockShowcaseOverlay'), img = $('showcaseAssetImg'), nm = $('showcaseAssetName');
    if (!ov || !img || !nm || getComputedStyle(ov).display === 'none') return;
    const pose = /pose/i.test(img.getAttribute('src') || '') && img.complete && img.naturalHeight;
    const wrap = img.parentElement;
    if (pose) {
      if (nm.dataset.ewf19 !== '1') {
        nm.dataset.ewf19 = '1';
        nm.dataset.oldCss = nm.style.cssText;
        if (wrap) { wrap.dataset.oldMargin = wrap.style.margin; wrap.style.margin = '15px 0 0 0'; }
        img.style.display = 'block'; img.style.maxHeight = 'min(46vh, 340px)';
        nm.style.marginTop = '0'; nm.style.boxSizing = 'border-box'; nm.style.textAlign = 'center';
        nm.style.padding = '10px 12px'; nm.style.border = '3px solid #ffd700'; nm.style.borderTopWidth = '5px';
        nm.style.background = 'linear-gradient(180deg, rgba(40,32,8,.97), rgba(8,6,2,.98))';
        nm.style.boxShadow = '0 -8px 22px rgba(0,0,0,.7), 0 8px 22px rgba(0,0,0,.8), 0 0 24px rgba(255,215,0,.35)';
        nm.style.position = 'relative'; nm.style.zIndex = '2'; nm.style.whiteSpace = 'nowrap';
        nm.style.marginBottom = '14px';
      }
      // BATCH 22: at least as wide as the superstar, but never narrower than their name (Stone Cold's
      // pose is slim, so his name hung over the edge of the plate)
      const w = Math.round(img.getBoundingClientRect().width);
      if (nm.style.width !== 'fit-content') { nm.style.width = 'fit-content'; nm.style.maxWidth = '94vw'; nm.style.marginLeft = 'auto'; nm.style.marginRight = 'auto'; nm.style.paddingLeft = '22px'; nm.style.paddingRight = '22px'; }
      if (w > 60 && nm.style.minWidth !== w + 'px') nm.style.minWidth = w + 'px';
    } else if (nm.dataset.ewf19 === '1') {
      nm.dataset.ewf19 = '';
      nm.style.cssText = nm.dataset.oldCss || '';
      if (wrap) wrap.style.margin = wrap.dataset.oldMargin || '15px 0';
      img.style.display = ''; img.style.maxHeight = '280px';
    }
  }

  /* ==========================================================================
     7. (Batch 19) LEGENDARY TEAM NAMES: Rock & Mankind formed by a story or the "team up" scene got an
        automatic "MANKIND & ROCK" name, which beat ROCK 'N' SOCK. An automatic name on a legendary pair
        now becomes the legendary name (a name Ellis typed himself still wins).
     ========================================================================== */
  function autoName(name, p1, p2) {
    const n = String(name || '').trim().toUpperCase();
    if (!n) return true;
    const a = byId(p1), b = byId(p2);
    if (!a || !b) return false;
    const last = w => String(w.name).split(' ').pop().toUpperCase();
    const full = w => String(w.name).toUpperCase();
    return [`${full(a)} & ${full(b)}`, `${full(b)} & ${full(a)}`, `${last(a)} & ${last(b)}`, `${last(b)} & ${last(a)}`].includes(n);
  }
  function legendName(p1, p2) {
    const L = window.EWF_LEGENDS || [];
    const hit = L.find(l => l.ids.includes(p1) && l.ids.includes(p2) && p1 !== p2);
    return hit ? hit.name : null;
  }
  function fixLegendNames() {
    try {
      const raw = localStorage.getItem('custom_alliances');
      if (!raw) return;
      const list = JSON.parse(raw);
      if (!Array.isArray(list)) return;
      let changed = false;
      list.forEach(t => { if (!t) return; const ln = legendName(t.p1, t.p2); if (ln && t.name !== ln && autoName(t.name, t.p1, t.p2)) { t.name = ln; changed = true; } });
      if (changed) { localStorage.setItem('custom_alliances', JSON.stringify(list)); if (typeof renderGrid === 'function') { try { renderGrid(); } catch (e) {} } }
    } catch (e) {}
  }
  function wrapSaveAlliance() {
    const orig = window.saveAlliance || (typeof saveAlliance === 'function' ? saveAlliance : null);
    if (typeof orig !== 'function' || orig.__b19) return;
    const w = function (a1, a2, name, color) {
      const ln = legendName(a1, a2);
      if (ln && autoName(name, a1, a2)) name = ln;
      return orig.call(this, a1, a2, name, color);
    };
    w.__b19 = true;
    window.saveAlliance = w;
    try { saveAlliance = w; } catch (e) {}
  }

  /* ==========================================================================
     INIT (after js/7 and js/12 have done their wrapping)
     ========================================================================== */
  function init() {
    styles();
    migrateKane();
    wrapFeudList();
    wrapInjuries();
    wrapSwitch();
    wrapOpen();
    wrapSave();
    wrapSaveAlliance();
    fixLegendNames();
    wrapOffice();
    watchSuperstars();
    addPadButtons();
    setInterval(() => { try { addPadButtons(); } catch (e) {} }, 2000);
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.addEventListener(ev, () => { setTimeout(keepButtons, 30); setTimeout(keepButtons, 400); }));
    setInterval(() => { try { keepButtons(); } catch (e) {} }, 1000);
    setInterval(() => { try { guideWatch(); } catch (e) {} }, 700);
    guardCloseX();
    setInterval(() => { try { showcasePlate(); } catch (e) {} }, 250);
  }
  window.EWF18 = { showPadGuide, levelUpOnce, frame };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(init, 50));
  else setTimeout(init, 50);
})();

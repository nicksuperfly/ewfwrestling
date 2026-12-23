/* ==========================================================================
   BATCH 16 (25 Nov 2026)
   Loaded after js/11-batch15.js. Each section says which BATCHES.md item it covers.
   ========================================================================== */
(function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const vis = el => !!el && getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden';
  const byIdW = id => {
    const all = (typeof getUnlockedWrestlers === 'function' ? getUnlockedWrestlers() : []) || [];
    return all.find(w => w && w.id === id) || null;
  };
  const injuredId = id => { try { return typeof getInjuryRecord === 'function' && !!getInjuryRecord(id); } catch (e) { return false; } };
  const popup = msg => { try { alert(msg); } catch (e) {} };
  const bret = (k, html, d) => { try { if (typeof window.ewfBretCut === 'function') window.ewfBretCut(k, html, d); } catch (e) {} };
  const histLog = (txt, type) => { try { if (typeof saveHistoryLog === 'function') saveHistoryLog(txt, type || 'booking'); } catch (e) {} };

  function ensureStyles() {
    if (document.getElementById('ewf16-styles')) return;
    const st = document.createElement('style');
    st.id = 'ewf16-styles';
    st.textContent = `
      .ewf16-booked { margin: 4px 0 14px; padding: 10px 12px; border: 2px solid #ffd700; border-radius: 8px; background: rgba(40,30,0,0.55); text-align: left; }
      .ewf16-booked h3 { margin: 0 0 6px; font-family: 'Russo One', sans-serif; color: #ffd700; font-size: 0.95rem; letter-spacing: 1px; }
      .ewf16-booked .row { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-top: 1px solid rgba(255,215,0,0.25); font-size: 0.85rem; color: #fff; }
      .ewf16-booked .row:first-of-type { border-top: 0; }
      .ewf16-booked .row b { font-family: 'Russo One', sans-serif; }
      .ewf16-booked .row .meta { color: #cbd5e1; font-size: 0.75rem; }
      .ewf16-booked .row .grow { flex: 1; }
      .ewf16-booked .row button { background: #5a0000; color: #fff; border: 1px solid #ff5252; border-radius: 5px; font-family: 'Russo One', sans-serif; font-size: 0.72rem; padding: 6px 9px; cursor: pointer; }
      .ewf16-booked .empty { color: #cbd5e1; font-size: 0.8rem; }
      .ewf16-full { opacity: 0.55 !important; pointer-events: none !important; filter: grayscale(0.6); }
      .ewf16-trophy { position: fixed; inset: 0; z-index: 2147483630; background: rgba(0,0,0,0.88); display: flex; align-items: center; justify-content: center; padding: 16px; box-sizing: border-box; }
      .ewf16-trophy .card { background: radial-gradient(circle at 50% 30%, #3a2c00, #0b0b10 70%); border: 3px solid #ffd700; border-radius: 12px; box-shadow: 0 0 50px rgba(255,215,0,.5);
        padding: 18px 26px; max-width: min(92vw, 560px); max-height: 92vh; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; }
      .ewf16-trophy .lbl { font-family: 'Russo One', sans-serif; color: #ffd700; letter-spacing: 2px; font-size: 0.9rem; }
      .ewf16-trophy .tr { max-height: min(42vh, 300px); max-width: 80%; object-fit: contain; filter: drop-shadow(0 0 24px rgba(255,215,0,.7)); animation: ewf15pop .5s cubic-bezier(.2,1.6,.4,1); }
      .ewf16-trophy h2 { margin: 0; font-family: 'Russo One', sans-serif; color: #fff; font-size: clamp(1.4rem, 4vw, 2.2rem); text-shadow: 0 0 16px rgba(255,215,0,.7); }
      .ewf16-trophy .who { display: flex; align-items: center; gap: 10px; font-family: 'Russo One', sans-serif; color: #00e676; font-size: 1.1rem; }
      .ewf16-trophy .who img { width: 54px; height: 54px; object-fit: cover; border-radius: 50%; border: 2px solid #ffd700; }
      .ewf16-trophy button { margin-top: 6px; font-family: 'Russo One', sans-serif; font-size: 1rem; padding: 12px 22px; border-radius: 6px; border: 2px solid #fff; background: linear-gradient(180deg,#ffd700,#b8860b); color: #000; cursor: pointer; }
      /* item 2: the new superstar card is landscape on the tablet (pose left, words right) */
      @media (min-aspect-ratio: 1/1) {
        #welcomeInductionModal .welcome-modal-card { max-width: min(94vw, 900px) !important; width: 94% !important; display: grid !important;
          grid-template-columns: minmax(0, 42%) minmax(0, 1fr); grid-template-areas: "img label" "img title" "img name" "img sub" "img btn";
          align-content: center; align-items: center; column-gap: 26px; row-gap: 4px; text-align: left; max-height: 92vh; box-sizing: border-box; padding: 18px 26px !important; }
        #welcomeInductionModal .welcome-modal-card > :first-child { grid-area: label; }
        #welcomeInductionTitle { grid-area: title; margin: 2px 0 6px !important; font-size: clamp(1.3rem, 3.2vw, 2.3rem) !important; line-height: 1.12; }
        #welcomeInductionImg { grid-area: img; max-height: min(82vh, 600px) !important; max-width: 100% !important; margin: 0 0 -18px 0 !important; justify-self: center; align-self: end; display: block; } /* sits on the card's bottom line */
        #welcomeInductionName { grid-area: name; margin-bottom: 6px !important; }
        #welcomeInductionSubtext { grid-area: sub; margin-bottom: 14px !important; }
        #welcomeInductionConfirmBtn { grid-area: btn; justify-self: start; }
      }
    `;
    document.head.appendChild(st);
  }

  /* ==========================================================================
     1. BOOKED MATCHES LIST (item 18)
     ========================================================================== */
  const BK_KEY = 'ewf_booked_matches';
  const OLD_KEY = 'ewf_scheduled_story_match';
  const BK_CAP = 6;
  const idOf = w => (w && typeof w === 'object') ? w.id : w;

  function migrateOld(list) {
    try {
      const raw = localStorage.getItem(OLD_KEY);
      if (raw) {
        const m = JSON.parse(raw);
        if (m && (m.w1 || m.participants)) list.push(normalise(m));
        localStorage.removeItem(OLD_KEY);
        save(list);
      }
    } catch (e) {}
    return list;
  }
  function load() {
    let list = [];
    try { list = JSON.parse(localStorage.getItem(BK_KEY) || '[]') || []; } catch (e) { list = []; }
    if (!Array.isArray(list)) list = [];
    return migrateOld(list);
  }
  function save(list) { try { localStorage.setItem(BK_KEY, JSON.stringify(list)); } catch (e) {} }
  function normalise(m) {
    const ids = (Array.isArray(m.participants) && m.participants.length ? m.participants : [m.w1, m.w2]).map(idOf).filter(Boolean);
    return Object.assign({}, m, {
      bid: m.bid || ('b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)),
      ids,
      at: m.at || Date.now(),
      w1: undefined, w2: undefined, participants: undefined
    });
  }
  function priority(b) {
    if (b.isCareerMatch) return 4;
    if (/BLOOD FEUD|FINAL SHOWDOWN/i.test(b.feudStake || '') || b.storyType === 'feud_showdown') return 3;
    if (b.isTitleMatch) return 2;
    return 1;
  }
  function namesOf(b) { return (b.ids || []).map(id => { const w = byIdW(id); return w ? w.name : '???'; }); }

  window.ewfGetBookings = load;
  window.ewfBookingsFull = () => load().length >= BK_CAP;
  window.ewfQueueBooking = function (m) {
    try { fixTitleOnly(m); } catch (e) {} // BATCH 19: Hardcore title fix on queued bookings
    const list = load();
    if (list.length >= BK_CAP) {
      popup(`📋 CARD'S FULL!\n\nThere are already ${BK_CAP} matches booked for the next shows. Fight it now, or let it go!`);
      return false;
    }
    list.push(normalise(m));
    save(list);
    if (list.length >= 3) bret('bookedList', `You've got <b>${list.length} matches booked</b>, GM! They'll play over the next shows: the biggest one headlines. See them all in <b>BOOK A SHOW</b>. You can book up to <b>${BK_CAP}</b>.`, 600);
    return true;
  };
  window.ewfCancelBooking = function (bid) {
    const list = load();
    const b = list.find(x => x.bid === bid);
    if (!b) return;
    if (!confirm(`Cancel ${namesOf(b).join(' vs ')}?\n\nThis match won't happen.`)) return;
    save(list.filter(x => x.bid !== bid));
    histLog(`🗑️ BOOKING CANCELLED: ${namesOf(b).join(' vs ').toUpperCase()}`);
    renderBookedPanel();
  };
  // Called by generateShowCard (js/5). Returns bouts (biggest first) and removes them from the list.
  window.ewfTakeBookingsForShow = function (activeW, maxTake) {
    const list = load();
    if (!list.length || maxTake <= 0) return [];
    const order = list.map((b, i) => ({ b, i })).sort((x, y) => (priority(y.b) - priority(x.b)) || (x.i - y.i));
    const used = new Set();
    const usedBids = [];
    const out = [];
    for (const { b } of order) {
      if (out.length >= maxTake) break;
      const ws = (b.ids || []).map(id => activeW.find(w => w.id === id));
      if (ws.length < 2 || ws.some(w => !w)) continue;            // someone's hurt or gone: wait
      if (ws.some(w => used.has(w.id))) continue;                  // already on this card: next show
      ws.forEach(w => used.add(w.id));
      usedBids.push(b.bid);
      let isTitle = !!b.isTitleMatch;
      // BATCH 16 ITEM 20: an ICE COLD challenger can't take a belt someone else holds
      if (isTitle && typeof window.ewfIceColdBlocksTitle === 'function' && window.ewfIceColdBlocksTitle(ws.map(w => w.id), b.titleCode, b)) isTitle = false;
      out.push({
        bkBid: b.bid,   // BATCH 27: so it can go back on the list if the show never gets to it
        order: 'MAIN EVENT',
        matchType: b.matchType || 'Normal Match',
        formatKey: b.formatKey || (ws.length === 2 ? '1v1' : b.formatKey),
        participants: ws,
        isTitleMatch: isTitle,
        titleCode: isTitle ? (b.titleCode || 'whc') : null,
        titleName: isTitle ? (b.titleName || 'World Heavyweight Championship') : null,
        titleImg: isTitle ? (b.titleImg || 'whc.png') : null,
        isCareerMatch: !!b.isCareerMatch,
        feudStake: b.feudStake || (b.isCareerMatch ? '📜 LOSER LEAVES THE EWF' : '📋 STORYLINE GRUDGE MATCH'),
        isSanctionedContract: true,
        referee: null,
        status: 'pending',
        rating: 0
      });
    }
    if (usedBids.length) {
      const all = load();
      // BATCH 27 (Nicko): keep a copy until the match is actually played. If the show is abandoned (or the app is
      // closed mid-show) before it, the booking goes back on the list for the next show instead of vanishing.
      try { const held = inShow().concat(all.filter(x => usedBids.includes(x.bid))); localStorage.setItem(INSHOW_KEY, JSON.stringify(held)); } catch (e) {}
      save(all.filter(x => !usedBids.includes(x.bid)));
    }
    return out;
  };
  const INSHOW_KEY = 'ewf_bookings_in_show';
  function inShow() { try { const l = JSON.parse(localStorage.getItem(INSHOW_KEY) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  let bkLastSess = null;
  function bookingsBackPoll() {
    const sess = window.activeShowSession;
    const held = inShow();
    if (sess) {
      bkLastSess = sess;
      // a booked match that's been played is done with
      const played = (sess.bouts || []).filter(bt => bt && bt.bkBid && bt.status === 'completed').map(bt => bt.bkBid);
      if (played.length && held.some(h => played.includes(h.bid))) localStorage.setItem(INSHOW_KEY, JSON.stringify(held.filter(h => !played.includes(h.bid))));
      return;
    }
    if (!held.length) { bkLastSess = null; return; }
    // the show has ended (signed off, abandoned, or the app was closed): anything not played goes back on the list
    const done = bkLastSess ? (bkLastSess.bouts || []).filter(bt => bt && bt.bkBid && bt.status === 'completed').map(bt => bt.bkBid) : [];
    bkLastSess = null;
    const back = held.filter(h => !done.includes(h.bid));
    localStorage.removeItem(INSHOW_KEY);
    if (!back.length) return;
    const list = load();
    back.reverse().forEach(h => { if (!list.some(x => x.bid === h.bid)) list.unshift(h); });
    save(list);
    try { histLog(`📋 STILL BOOKED: ${back.map(h => namesOf(h).join(' vs ').toUpperCase()).join(', ')} didn't happen, so ${back.length === 1 ? "it's" : "they're"} back on the list for the next show.`); } catch (e) {}
    try { renderBookedPanel(); } catch (e) {}
  }
  window.ewfBookingsBackPoll = bookingsBackPoll;

  function renderBookedPanel() {
    ensureStyles();
    const modal = document.getElementById('bookShowModal');
    const grid = document.getElementById('bookShowGrid');
    if (!modal || !grid) return;
    let box = document.getElementById('ewf16BookedPanel');
    const list = load();
    if (!list.length) { if (box) box.remove(); return; }
    if (!box) {
      box = document.createElement('div');
      box.id = 'ewf16BookedPanel';
      box.className = 'ewf16-booked';
      grid.parentElement.insertBefore(box, grid);
    }
    const rows = list.map(b => {
      const names = namesOf(b).join(' vs ');
      const hurt = (b.ids || []).filter(injuredId).map(id => (byIdW(id) || {}).name).filter(Boolean);
      const extra = [b.matchType && b.matchType !== 'Normal Match' ? b.matchType : '', b.isTitleMatch ? '🏆 ' + (b.titleName || 'Title') : '', b.isCareerMatch ? '📜 Loser Leaves' : '']
        .filter(Boolean).join(' • ');
      return `<div class="row"><div class="grow"><b>${names}</b><div class="meta">${extra || 'Normal Match'}${hurt.length ? ` • 🩼 waiting for ${hurt.join(' & ')} to be fit` : ''}</div></div>
        <button type="button" onclick="ewfCancelBooking('${b.bid}')">✖ CANCEL</button></div>`;
    }).join('');
    box.innerHTML = `<h3>📋 BOOKED MATCHES (${list.length}/${BK_CAP})</h3>${rows}`;
  }
  window.ewfRenderBookedPanel = renderBookedPanel;
  function wrapBookShow() {
    const orig = window.openBookShowModal;
    if (typeof orig !== 'function' || orig.__b16) return;
    const w = function (...a) { const r = orig.apply(this, a); try { renderBookedPanel(); } catch (e) {} return r; };
    w.__b16 = true;
    window.openBookShowModal = w;
    try { openBookShowModal = w; } catch (e) {}
  }

  // When the list is full, every "save it for the next show" button says so and can't be pressed.
  const SAVE_RX = /SAVE IT FOR THE NEXT SHOW|^📋 NEXT SHOW/i;
  function relabelSaveButtons() {
    const full = window.ewfBookingsFull();
    document.querySelectorAll('button').forEach(btn => {
      if (!btn.offsetParent && !btn.closest('.ewfp-scene')) return;
      const t = (btn.dataset.ewf16Label || btn.textContent || '').trim();
      if (!btn.dataset.ewf16Label && !SAVE_RX.test(t)) return;
      if (full) {
        if (!btn.dataset.ewf16Label) btn.dataset.ewf16Label = btn.textContent;
        if (!btn.classList.contains('ewf16-full')) {
          btn.textContent = "📋 CARD'S FULL! FIGHT IT NOW OR LET IT GO";
          btn.classList.add('ewf16-full');
          bret('cardFull', `Whoa, GM! You've already booked <b>${BK_CAP} matches</b> for the next shows. Fight this one <b>right now</b>, or let it go. You can see and cancel bookings in <b>BOOK A SHOW</b>.`, 500);
        }
      } else if (btn.dataset.ewf16Label) {
        btn.textContent = btn.dataset.ewf16Label;
        delete btn.dataset.ewf16Label;
        btn.classList.remove('ewf16-full');
      }
    });
  }
  // the save functions refuse when full (the popup tells Ellis why) and the modal stays open
  function guard(name) {
    const orig = window[name];
    if (typeof orig !== 'function' || orig.__b16) return;
    const w = function (...a) {
      if (name === 'resolveCommentaryRedemptionChoice' && a[0] !== 'next_card') return orig.apply(this, a);
      if (window.ewfBookingsFull()) { popup(`📋 CARD'S FULL!\n\nThere are already ${BK_CAP} matches booked for the next shows. Fight it now, or let it go!`); return; }
      return orig.apply(this, a);
    };
    w.__b16 = true;
    window[name] = w;
  }

  /* ==========================================================================
     2. MATCH TYPES (items 14, 15, 16, 17, 25)
     ========================================================================== */
  const ELIM = 'Elimination Match';
  const baseType = t => String(t || '').replace(/^(Triple Threat |Fatal 4-Way )/, '');
  const curMatch = () => (typeof activeBookedMatch !== 'undefined' && activeBookedMatch) ? activeBookedMatch : null;
  const isTitleOnly = t => /^(TLC Match|Ladder Match)$/.test(baseType(t));

  // item 15: old saves keep working ("No Disqualification" is now "Hardcore Match")
  function migrateHardcore() {
    ['ewf_booked_matches', 'ewf_custom_shows', 'ewf_personality', 'ewf_scheduled_story_match', 'ewf_commissioner'].forEach(k => {
      try {
        const raw = localStorage.getItem(k);
        if (raw && raw.indexOf('No Disqualification') >= 0) localStorage.setItem(k, raw.split('No Disqualification').join('Hardcore Match'));
      } catch (e) {}
    });
  }
  // item 15 / 14: use Nicko's new tiles once they're in the folder, otherwise the stand-ins
  function probeLogo(type, file) {
    const img = new Image();
    img.onload = () => { try { matchTypeLogos[type] = file; } catch (e) {} if (window.EWF_GIFT_CODES && type === 'Hardcore Match') window.EWF_GIFT_CODES.XTREME.img = file; };
    img.src = file;
  }

  // item 17: TLC and Ladder are only for a title. Swap them out wherever no belt hangs above the ring.
  function noTitleSwap(t, showKey) {
    const pre = (String(t).match(/^(Triple Threat |Fatal 4-Way )/) || [''])[0];
    const b = baseType(t);
    // BATCH 27: pick one at random (it always used to be the first, so TLC piled up as Tables Matches)
    const opts = b === 'TLC Match' ? ['Tables Match', 'Hardcore Match', 'Falls Count Anywhere', 'Last Man Standing'] : ['Steel Cage Match', 'Last Man Standing', 'Falls Count Anywhere', '2 out of 3 Falls'];
    const open = opts.filter(x => !(typeof isMatchTypeLocked === 'function' && isMatchTypeLocked(x).locked));
    const ok = open.length ? open[Math.floor(Math.random() * open.length)] : 'Normal Match';
    return pre + ok;
  }
  // BATCH 19 (Nicko): the HARDCORE title is only defended in hardcore-style matches
  const HC_TYPES = ['Ladder Match', 'Tables Match', 'TLC Match', 'Hardcore Match', 'Ambulance Match'];
  const hcOpen = t => !(typeof isMatchTypeLocked === 'function' && isMatchTypeLocked(t).locked);
  window.EWF_HC_TYPES = HC_TYPES;
  // BATCH 29 (Nicko): until a hardcore-style match is unlocked (Ladder now comes with the MITB present, the Hardcore set comes later),
  // FALLS COUNT ANYWHERE is the backup match for the Hardcore title
  const HC_BACKUP = 'Falls Count Anywhere';
  const hcBackupOnly = () => !HC_TYPES.some(hcOpen);
  window.ewfHcBackupOnly = hcBackupOnly;
  window.ewfHardcoreTypeOk = t => HC_TYPES.includes(baseType(t)) || (baseType(t) === HC_BACKUP && hcBackupOnly());
  function fixHardcoreTitle(bout) {
    if (!bout || !bout.isTitleMatch || bout.titleCode !== 'hardcore' || ['mitb', 'rumble', 'kotr'].includes(bout.formatKey)) return;
    if (window.ewfHardcoreTypeOk(bout.matchType)) return;
    const pre = (String(bout.matchType || '').match(/^(Triple Threat |Fatal 4-Way )/) || [''])[0];
    const open = HC_TYPES.filter(hcOpen);
    // BATCH 27: not always a Hardcore Match (it was taking over every card): any hardcore-style match, Hardcore a bit more often
    const pickT = open.includes('Hardcore Match') && Math.random() < 0.35 ? 'Hardcore Match' : (open.length ? open[Math.floor(Math.random() * open.length)] : HC_BACKUP);   // BATCH 29: nothing hardcore unlocked yet: Falls Count Anywhere
    bout.matchType = pre + pickT;
    bout.referee = bout.referee || null;
  }
  window.ewfFixHardcoreTitle = fixHardcoreTitle;
  function fixTitleOnly(bout) {
    if (!bout) return;
    try { fixHardcoreTitle(bout); } catch (e) {}
    if (bout.isTitleMatch || bout.formatKey === 'mitb') return;
    if (isTitleOnly(bout.matchType)) bout.matchType = noTitleSwap(bout.matchType);
  }
  window.ewfFixTitleOnly = fixTitleOnly;

  /* BATCH 24 (Nicko): SURVIVOR SERIES 3-ON-3 TRADITIONAL ELIMINATION. Good guys vs bad guys, a captain
     each (TEAM ROCK vs TEAM HHH), tag partners kept together. Always the Survivor Series main event once
     6 fit superstars are free. formatKey 'survivor', participants [team1 x3, team2 x3]. */
  const SURV_SHORT = { 'default-tripleh': 'HHH', 'default-therock': 'ROCK', 'default-stonecold': 'AUSTIN', 'vault-johncena': 'CENA',
    'vault-romanreigns': 'REIGNS', 'default-romanreigns': 'REIGNS', 'vault-cmpunk': 'PUNK', 'default-sethrollins': 'ROLLINS',
    'default-shawnmichaels': 'HBK', 'default-theundertaker': 'TAKER', 'default-kane': 'KANE', 'default-mankind': 'MANKIND' };
  const survShort = w => SURV_SHORT[w.id] || String(w.name || '').toUpperCase().replace(/^THE /, '').split(' ').pop();
  function survivorTeams(six) {
    const per = Math.max(1, Math.floor(six.length / 2));
    const st = (window.EWFP && EWFP.load) ? EWFP.load() : { align: {} };
    const bad = w => (st.align || {})[w.id] === 'bad';
    const al = (typeof getAlliances === 'function' ? getAlliances() : []) || [];
    // units: tag partners stay together
    const used = new Set(), units = [];
    six.forEach(w => {
      if (used.has(w.id)) return;
      const a = al.find(x => x && (x.p1 === w.id || x.p2 === w.id));
      const mate = a && six.find(o => o.id === (a.p1 === w.id ? a.p2 : a.p1) && !used.has(o.id));
      const u = mate ? [w, mate] : [w];
      u.forEach(x => used.add(x.id));
      units.push(u);
    });
    units.sort((x, y) => y.length - x.length || Math.random() - 0.5);
    const good = [], evil = [];
    units.forEach(u => {
      const wantsBad = u.filter(bad).length * 2 >= u.length && u.some(bad);
      let first = wantsBad ? evil : good, second = wantsBad ? good : evil;
      if (first.length + u.length > per) [first, second] = [second, first];
      if (first.length + u.length <= per) first.push(...u);
      else u.forEach(x => (good.length < per ? good : evil).push(x));   // a pair that can't fit anywhere gets split
    });
    const wins = id => { try { return (getHistory() || []).filter(h => h && h.type === 'match' && h.winnerId === id).length; } catch (e) { return 0; } };
    const h = (typeof getTitleHolders === 'function' ? getTitleHolders() : {}) || {};
    const rank = w => (h.whc === w.id ? 1000 : 0) + (['ic', 'us', 'hardcore'].some(k => h[k] === w.id) ? 500 : 0) + wins(w.id);
    const captainFirst = t => t.slice().sort((a, b) => rank(b) - rank(a));
    const t1 = captainFirst(good), t2 = captainFirst(evil);
    return { participants: [...t1, ...t2], teamNames: [`TEAM ${survShort(t1[0])}`, `TEAM ${survShort(t2[0])}`] };
  }
  // Ellis picked the teams himself (first half vs second half): captains to the front, team names
  function survivorNames(list) {
    const per = Math.floor(list.length / 2);
    const wins = id => { try { return (getHistory() || []).filter(h => h && h.type === 'match' && h.winnerId === id).length; } catch (e) { return 0; } };
    const h = (typeof getTitleHolders === 'function' ? getTitleHolders() : {}) || {};
    const rank = w => (h.whc === w.id ? 1000 : 0) + (['ic', 'us', 'hardcore'].some(k => h[k] === w.id) ? 500 : 0) + wins(w.id);
    const t1 = list.slice(0, per).sort((a, b) => rank(b) - rank(a)), t2 = list.slice(per, per * 2).sort((a, b) => rank(b) - rank(a));
    return { participants: [...t1, ...t2], teamNames: [`TEAM ${survShort(t1[0])}`, `TEAM ${survShort(t2[0])}`] };
  }
  window.ewfSurvivorNames = survivorNames;
  function makeSurvivorBout(main, six) {
    const t = survivorTeams(six);
    Object.assign(main, {
      formatKey: 'survivor', participants: t.participants, teamNames: t.teamNames, formatCount: t.participants.length,
      matchType: ELIM, isTitleMatch: false, titleCode: null, titleName: null, titleImg: null, referee: null,
      feudStake: `🍂 SURVIVOR SERIES: ${t.participants.length / 2}-ON-${t.participants.length / 2} TRADITIONAL ELIMINATION`
    });
    return main;
  }
  window.ewfSurvivorTeams = survivorTeams;
  window.ewfMakeSurvivorBout = makeSurvivorBout;

  // item 14: SURVIVOR SERIES loves elimination matches; other shows now and then
  function survivorSeries(showKey, bouts, activeW) {
    const special = ['rumble', 'kotr', 'mitb'];
    const ok = b => b && !b.isSanctionedContract && !special.includes(b.formatKey) && !b.isCareerMatch;
    if (showKey === 'survivor') {
      const main = bouts[bouts.length - 1];
      // BATCH 24: the 3-on-3 main event, freeing up superstars from the undercard if needed
      if (ok(main) && activeW.length >= 6) {
        const onCard = () => { const s24 = new Set(); bouts.forEach(b => b !== main && (b.participants || []).forEach(p => p && s24.add(p.id))); return s24; };
        let six = (main.participants || []).filter(Boolean);
        let free = activeW.filter(w => !onCard().has(w.id) && !six.some(x => x.id === w.id));
        while (six.length + free.length < 6 && bouts.length > 1) {
          const dropIdx = bouts.findIndex((b, i) => i < bouts.length - 1 && ok(b));
          if (dropIdx < 0) break;
          bouts.splice(dropIdx, 1);
          free = activeW.filter(w => !onCard().has(w.id) && !six.some(x => x.id === w.id));
        }
        if (six.length + free.length >= 6) {
          free.sort(() => Math.random() - 0.5);
          six = six.concat(free).slice(0, 6);
          makeSurvivorBout(main, six);
        }
      }
      if (ok(main) && main.formatKey !== 'survivor') {
        const onCard = new Set();
        bouts.forEach(b => (b.participants || []).forEach(p => p && onCard.add(p.id)));
        let free = activeW.filter(w => !onCard.has(w.id));
        const need = Math.max(0, 4 - (main.participants || []).length);
        while (free.length < need && bouts.length > 1) {
          const dropIdx = bouts.findIndex((b, i) => i < bouts.length - 1 && ok(b));
          if (dropIdx < 0) break;
          const dropped = bouts.splice(dropIdx, 1)[0];
          free = free.concat((dropped.participants || []).filter(Boolean));
        }
        if (free.length >= need && (main.participants || []).length + need >= 4) {
          main.participants = (main.participants || []).filter(Boolean).concat(free.splice(0, need)).slice(0, 4);
          const singlesTitle = main.isTitleMatch && main.titleCode !== 'tag';
          main.formatKey = singlesTitle ? 'fatal' : (Math.random() < 0.5 ? 'tag' : 'fatal');
          if (main.formatKey === 'tag' && main.isTitleMatch && main.titleCode !== 'tag') { main.isTitleMatch = false; main.titleCode = main.titleName = main.titleImg = null; }
          if (main.formatKey === 'fatal' && main.titleCode === 'tag') { main.isTitleMatch = false; main.titleCode = main.titleName = main.titleImg = null; }
          main.matchType = ELIM;
          main.referee = null;
          main.feudStake = main.formatKey === 'tag' ? '🍂 SURVIVOR SERIES: TRADITIONAL ELIMINATION TAG' : '🍂 SURVIVOR SERIES: LAST ONE STANDING';
        }
      }
      // ...and at least one more elimination match on the card
      if (!bouts.slice(0, -1).some(b => b.matchType === ELIM)) {
        const multi = bouts.slice(0, -1).find(b => ok(b) && (b.participants || []).length >= 3 && b.formatKey !== 'handicap');
        if (multi) { multi.matchType = ELIM; if (multi.formatKey === '1v1') multi.formatKey = multi.participants.length >= 4 ? 'fatal' : 'triple'; }
        else {
          const onCard = new Set(); bouts.forEach(b => (b.participants || []).forEach(p => p && onCard.add(p.id)));
          const free = activeW.filter(w => !onCard.has(w.id));
          const one = bouts.slice(0, -1).find(b => ok(b) && b.formatKey === '1v1' && b.titleCode !== 'tag');
          if (one && free.length) { one.participants = one.participants.concat(free.slice(0, 1)); one.formatKey = 'triple'; one.matchType = ELIM; one.referee = null; }
        }
      }
    } else {
      bouts.forEach(b => {
        if (ok(b) && ['triple', 'fatal'].includes(b.formatKey) && !b.isTitleMatch && Math.random() < 0.12) b.matchType = ELIM;
      });
    }
    bouts.forEach(b => { if (b.matchType === ELIM && !['triple', 'fatal', 'tag', 'survivor'].includes(b.formatKey)) b.matchType = 'Normal Match'; });
    return bouts;
  }

  /* BATCH 27 (Nicko): LEGENDS REUNITED was nearly impossible (tag matches are rare and the pairs were random).
     Now and then (about 2 shows in 5) the show card puts a legendary team that hasn't reunited yet together in an
     undercard tag match, as long as both are fit and not already on the card. The reunion moment still only
     plays when the match is played live. */
  function legendsTag(showKey, bouts, activeW) {
    if (['rumble', 'kotr', 'mitb', 'survivor'].includes(showKey) || bouts.length < 2 || Math.random() >= 0.4) return bouts;
    const LEG = window.EWF_LEGENDS || [];
    let seen = []; try { seen = JSON.parse(localStorage.getItem('ewf_legends_reunited') || '[]'); } catch (e) {}
    const fit = id => activeW.find(w => w && w.id === id);
    const sameSide = (b, ids) => b.formatKey === 'tag' && (b.participants || []).length >= 4 &&
      [[0, 1], [2, 3]].some(([i, j]) => ids.includes(b.participants[i] && b.participants[i].id) && ids.includes(b.participants[j] && b.participants[j].id));
    const cands = LEG.filter(l => !seen.includes(l.key) && l.ids.every(fit)).sort(() => Math.random() - 0.5);
    if (!cands.length || bouts.some(b => cands.some(l => sameSide(b, l.ids)))) return bouts;
    const free = b => b && !b.isSanctionedContract && !b.isCareerMatch && !b.isTitleMatch && !b.feudStake && !b.isBloodFeudBlowoff && !b.ewfMilestone &&
      ['1v1', 'triple', 'fatal', 'tag'].includes(b.formatKey);
    for (const l of cands) {
      for (let i = 0; i < bouts.length - 1; i++) {
        const t = bouts[i];
        if (!free(t)) continue;
        const used = new Set();
        bouts.forEach((b, k) => { if (b.referee && b.referee.id) used.add(b.referee.id); if (k !== i) (b.participants || []).forEach(p => p && used.add(p.id)); });
        if (l.ids.some(id => used.has(id))) continue;
        const pool = (t.participants || []).filter(p => p && !l.ids.includes(p.id))
          .concat(activeW.filter(w => w && !used.has(w.id) && !l.ids.includes(w.id) && !(t.participants || []).some(p => p && p.id === w.id)).sort(() => Math.random() - 0.5));
        if (pool.length < 2) continue;
        t.participants = [fit(l.ids[0]), fit(l.ids[1]), pool[0], pool[1]];
        t.formatKey = 'tag';
        t.matchType = 'Normal Tag Match';
        t.referee = null;
        return bouts;
      }
    }
    return bouts;
  }

  function wrapPostProcess() {
    const orig = window.ewfPostProcessShowCard;
    window.ewfPostProcessShowCard = function (showKey, bouts, activeW) {
      bouts = orig ? orig(showKey, bouts, activeW) : bouts;
      try {
        bouts = survivorSeries(showKey, (bouts || []).filter(Boolean), activeW || []);
        try { bouts = legendsTag(showKey, bouts, activeW || []); } catch (e) { console.warn('legends tag', e); }
        // BATCH 27 (Nicko): TLC is THE tag team title match. Half the tag title matches become TLC once it's unlocked.
        try {
          if (!(typeof isMatchTypeLocked === 'function' && isMatchTypeLocked('TLC Match').locked)) bouts.forEach(b => {
            if (b && b.formatKey === 'tag' && b.isTitleMatch && /^tag/.test(b.titleCode || '') && /^Normal( Tag)? Match$/.test(b.matchType || '') && !b.isSanctionedContract && Math.random() < 0.5) {
              b.matchType = 'TLC Match'; b.referee = null;
            }
          });
        } catch (e) {}
        bouts.forEach(fixTitleOnly);
        bouts.forEach(b => { if (b && b.matchType && typeof window.ewfSafeMatchType === 'function') b.matchType = window.ewfSafeMatchType(b.matchType); });
      } catch (e) { console.warn('b16 post', e); }
      return bouts;
    };
  }
  function wrapCutsceneQueue() {
    const orig = window.queueCutsceneBoutIntoShow;
    if (typeof orig !== 'function' || orig.__b16) return;
    const w = function (cfg) { try { if (cfg) fixTitleOnly(cfg); } catch (e) {} return orig.apply(this, arguments); };
    w.__b16 = true;
    window.queueCutsceneBoutIntoShow = w;
  }
  // Choose Your Match: ask for a belt before a TLC/Ladder match starts
  function wrapStartEntrances() {
    const orig = window.startBookedMatchEntrances;
    if (typeof orig !== 'function' || orig.__b16) return;
    const w = function (...a) {
      const m = curMatch();
      try { fixHardcoreTitle(m); } catch (e) {} // BATCH 19: every route into a match
      if (m && !m.isTitleMatch && m.formatKey !== 'mitb' && isTitleOnly(m.matchType) && !/Cash-In/i.test(m.matchType)) {
        if (window.activeShowSession) { fixTitleOnly(m); }
        else {
          popup(`🪜 ONLY FOR A TITLE!\n\n${baseType(m.matchType)}es need something hanging above the ring. Tap PUT TITLE ON LINE, or pick another match type.`);
          return;
        }
      }
      return orig.apply(this, a);
    };
    w.__b16 = true;
    window.startBookedMatchEntrances = w;
  }

  /* ---------- item 14: ELIMINATION MATCH ---------- */
  const isElim = () => { const m = curMatch(); return !!m && baseType(m.matchType) === ELIM && ['triple', 'fatal', 'tag', 'survivor'].includes(m.formatKey); };
  function elimList() { const m = curMatch(); if (!m) return []; m.__elim = m.__elim || []; return m.__elim; }
  function alive() { const out = elimList(); return (curMatch().participants || []).filter(p => p && !out.includes(p.id)); }
  function teamsOf() {
    const p = (curMatch().participants || []).filter(Boolean);
    if (curMatch().formatKey === 'survivor') { const n = Math.floor(p.length / 2); return [p.slice(0, n), p.slice(n, n * 2)]; }
    return [p.slice(0, 2), p.slice(2, 4)];
  }
  function elimWinnerCheck() {
    const m = curMatch(); if (!m) return;
    const out = elimList();
    const E15 = window.EWF15;
    const names = out.map(id => ((m.participants || []).find(p => p && p.id === id) || {}).name).filter(Boolean);
    if (m.formatKey === 'survivor') {   // BATCH 24
      const [t1, t2] = teamsOf();
      const t1Out = t1.every(p => out.includes(p.id)), t2Out = t2.every(p => out.includes(p.id));
      if (!t1Out && !t2Out) return;
      const winners = t1Out ? t2 : t1, losers = t1Out ? t1 : t2;
      const teamName = (m.teamNames || [])[t1Out ? 1 : 0] || winners.map(p => p.name.toUpperCase()).join(' & ');
      const survivors = winners.filter(p => !out.includes(p.id));
      const title = survivors.length === 1 ? `${survivors[0].name.toUpperCase()} IS THE SOLE SURVIVOR!` : `${teamName} WINS! ${survivors.map(p => p.name.toUpperCase()).join(' & ')} SURVIVE!`;
      finishElim(title, names, teamName, survivors[0].image,
        () => window.declareMatchWinner({ isTagTeam: true, teamIndex: t1Out ? 2 : 1, winners: [...survivors, ...winners.filter(p => out.includes(p.id))], losers, teamName }));
      return;
    }
    if (m.formatKey === 'tag') {
      const [t1, t2] = teamsOf();
      const t1Out = t1.every(p => out.includes(p.id)), t2Out = t2.every(p => out.includes(p.id));
      if (!t1Out && !t2Out) return;
      const winners = t1Out ? t2 : t1, losers = t1Out ? t1 : t2;
      const teamName = (typeof window.ewfTeamName === 'function' && window.ewfTeamName(winners[0], winners[1])) || `${winners[0].name.toUpperCase()} & ${winners[1].name.toUpperCase()}`;
      const survivors = winners.filter(p => !out.includes(p.id)).map(p => p.name);
      finishElim(`${survivors.join(' & ').toUpperCase()} SURVIVE${survivors.length > 1 ? '' : 'S'}!`, names, teamName, winners.find(p => !out.includes(p.id)).image,
        () => window.declareMatchWinner({ isTagTeam: true, teamIndex: t1Out ? 2 : 1, winners, losers, teamName }));
      return;
    }
    const left = alive();
    if (left.length !== 1) return;
    const w = left[0];
    finishElim(`${w.name.toUpperCase()} IS THE SOLE SURVIVOR!`, names, w.name, w.image,
      () => window.declareMatchWinner({ isTagTeam: false, winner: w, losers: (m.participants || []).filter(p => p && p.id !== w.id) }));
  }
  function finishElim(title, order, label, img, declare) {
    const E15 = window.EWF15; const m = curMatch();
    const st = E15 && E15.matchState();
    if (st) st.method = `Elimination (out: ${order.join(', then ')})`;
    if (m) m.__elimOrder = order.slice();
    if (E15) { E15.banner(title, 'linear-gradient(180deg,#ffd700,#7a5a00)'); E15.playSfx('bell.mp3', 0.9); window.__ewfBellAt = Date.now(); }
    setTimeout(() => {
      if (typeof isMatchInProgressLooping !== 'undefined' && !isMatchInProgressLooping) return;   // BATCH 35
      if (!E15) return declare();
      E15.overlay('👑 CROWN YOUR WINNER!', title, [{ label, img }], () => declare(),
        [{ label: '↩ UNDO THE LAST ELIMINATION', cls: '', fn: () => { const l = elimList(); l.pop(); if (st) st.method = null; drawElim(); } }]);
    }, 1100);
  }
  function eliminate(id) {
    const l = elimList();
    if (l.includes(id)) return;
    l.push(id);
    const w = (curMatch().participants || []).find(p => p && p.id === id);
    if (w && window.EWF15) { window.EWF15.banner(`${w.name.toUpperCase()} IS ELIMINATED!`, 'linear-gradient(180deg,#e50914,#5a0006)'); }
    try { const a = new Audio('elimination.mp3'); a.volume = 0.8; a.play().catch(() => {}); } catch (e) {}
    drawElim();
    setTimeout(elimWinnerCheck, 700);
  }
  window.ewfEliminate = eliminate;
  function whoGotEliminated(method) {
    const E15 = window.EWF15; if (!E15) return;
    if (typeof isMatchInProgressLooping !== 'undefined' && !isMatchInProgressLooping) return;   // BATCH 35: the winner is already picked, so a late pad sound can't reopen the match
    const opts = alive().map(w => ({ label: w.name, img: w.image, w }));
    E15.overlay('❌ WHO GOT ELIMINATED?', `${method.toUpperCase()}! Tap who's out.`, opts, o => eliminate(o.w.id),
      [{ label: '↩ KEEP FIGHTING (PRESSED BY ACCIDENT)', cls: '', fn: () => {} }]);
  }
  // BATCH 24 (Nicko): the Survivor Series bar, like on TV. Team 1 on the left, team 2 on the right,
  // tap a superstar when they're eliminated and they go dark (tap again to undo).
  function drawSurvivorBar(list) {
    const m = curMatch(); const out = elimList();
    const [t1, t2] = teamsOf();
    const names = m.teamNames || ['TEAM 1', 'TEAM 2'];
    let bar = document.getElementById('ewf16ElimBar');
    if (!bar) { bar = document.createElement('div'); bar.id = 'ewf16ElimBar'; list.parentElement.insertBefore(bar, list); }
    bar.className = 'ewf24-survbar';
    const logo = 'survivor_logo.png';   // it's a Survivor Series match, whatever show it's on
    const face = (w, side) => {
      const isOut = out.includes(w.id);
      return `<button type="button" class="sv ${side} ${isOut ? 'out' : ''}" data-id="${w.id}" title="${w.name}">
        <img src="${w.image}" alt="" onerror="this.style.visibility='hidden'"><span class="nm">${w.name.toUpperCase()}</span>${isOut ? '<i class="x">✖</i>' : ''}</button>`;
    };
    const left = t1.filter(w => !out.includes(w.id)).length, right = t2.filter(w => !out.includes(w.id)).length;
    bar.innerHTML = `
      <div class="tip">TAP A SUPERSTAR WHEN THEY'RE <b>ELIMINATED</b> (TAP AGAIN TO UNDO)</div>
      <div class="rowsv">
        <div class="team l"><div class="tn">${names[0]} <small>${left} LEFT</small></div><div class="faces">${t1.map(w => face(w, 'l')).join('')}</div><div class="stripe"></div></div>
        <div class="mid"><img src="${logo}" alt="" onerror="this.style.display='none'"><div class="lbl">${t1.length}-ON-${t2.length}<br>ELIMINATION</div></div>
        <div class="team r"><div class="tn">${names[1]} <small>${right} LEFT</small></div><div class="faces">${t2.map(w => face(w, 'r')).join('')}</div><div class="stripe"></div></div>
      </div>`;
    bar.querySelectorAll('.sv').forEach(btn => btn.onclick = e => {
      e.stopPropagation();
      const id = btn.dataset.id; const l = elimList();
      if (l.includes(id)) { l.splice(l.indexOf(id), 1); drawElim(); } else eliminate(id);
    });
  }
  function drawElim() {
    ensureStyles();
    const list = document.getElementById('qmWinnerSelectionList');
    if (!list || !isElim()) return;
    if (curMatch().formatKey === 'survivor') return drawSurvivorBar(list);
    const m = curMatch(); const out = elimList();
    let bar = document.getElementById('ewf16ElimBar');
    if (!bar) { bar = document.createElement('div'); bar.id = 'ewf16ElimBar'; bar.className = 'ewf16-elimbar'; list.parentElement.insertBefore(bar, list); }
    bar.innerHTML = `<div class="ttl">❌ ELIMINATION MATCH: tap <b>ELIMINATED</b> when someone's pinned or taps out. Last one standing wins!</div>` +
      `<div class="row">${(m.participants || []).filter(Boolean).map(w => {
        const isOut = out.includes(w.id);
        return `<div class="who ${isOut ? 'out' : ''}"><img src="${w.image}" onerror="this.style.display='none'"><span>${w.name}</span>
          <button type="button" data-id="${w.id}">${isOut ? '↩ UNDO' : '❌ ELIMINATED'}</button></div>`;
      }).join('')}</div>`;
    bar.querySelectorAll('button').forEach(btn => btn.onclick = e => {
      e.stopPropagation();
      const id = btn.dataset.id; const l = elimList();
      if (l.includes(id)) { l.splice(l.indexOf(id), 1); drawElim(); } else eliminate(id);
    });
  }
  function wrapWinnerList() {
    const orig = window.renderWinnerSelectionList;
    if (typeof orig !== 'function' || orig.__b16) return;
    const w = function (...a) {
      const r = orig.apply(this, a);
      try { const bar = document.getElementById('ewf16ElimBar'); if (bar && !isElim()) bar.remove(); drawElim(); } catch (e) {}
      return r;
    };
    w.__b16 = true;
    window.renderWinnerSelectionList = w;
    try { renderWinnerSelectionList = w; } catch (e) {}
  }

  /* ---------- items 14 + 16: pads ---------- */
  function wrapPads() {
    const origR = window.ewfPadResult;
    if (typeof origR === 'function' && !origR.__b16) {
      const w = function (name, result) {
        const key = name + ':' + result;
        if (isElim() && (key === 'pinfall:win' || key === 'submission:tapout')) {
          const E15 = window.EWF15; const st = E15 && E15.matchState();
          if (st) { st.used = true; }
          if (E15) E15.banner(key === 'pinfall:win' ? "1... 2... 3! HE'S OUT!" : 'HE TAPS OUT!', key === 'pinfall:win' ? 'linear-gradient(180deg,#ffd700,#7a5a00)' : 'linear-gradient(180deg,#e50914,#5a0006)');
          setTimeout(() => whoGotEliminated(key === 'pinfall:win' ? 'Pinfall' : 'Submission'), 1300);
          return;
        }
        return origR.apply(this, arguments);
      };
      w.__b16 = true;
      window.ewfPadResult = w;
    }
    const origE = window.ewfPadEffect;
    if (typeof origE === 'function' && !origE.__b16) {
      const w = function (fx) {
        const m = curMatch();
        if (fx === 'table' && m && /Tables Match$/.test(baseType(m.matchType)) && typeof isMatchInProgressLooping !== 'undefined' && isMatchInProgressLooping) {
          const E15 = window.EWF15; const st = E15 && E15.matchState();
          if (st) { st.used = true; st.table = (st.table || 0) + 1; }
          if (E15) {
            E15.banner("THROUGH THE TABLE! IT'S OVER!", 'linear-gradient(180deg,#ff6d00,#5a2600)');
            // BATCH 26 (Nicko): CROWN YOUR WINNER waits until the table smash has finished playing (it came in too early)
            let crowned = false;
            const crown = () => { if (crowned) return; crowned = true; E15.crownYourWinner('Through the Table'); };
            const au = window.__ewfPadLastAudio;
            if (au && !au.ended && !au.paused) {
              au.addEventListener('ended', () => setTimeout(crown, 300), { once: true });
              au.addEventListener('error', () => setTimeout(crown, 300), { once: true });
              const left = (isFinite(au.duration) && au.duration > 0) ? Math.max(0, au.duration - (au.currentTime || 0)) : 6;
              setTimeout(crown, Math.min(12000, left * 1000 + 1500));   // safety net
            } else {
              setTimeout(crown, 1300);
            }
          }
          return;
        }
        return origE.apply(this, arguments);
      };
      w.__b16 = true;
      window.ewfPadEffect = w;
    }
  }

  /* ---------- item 13: a look for every pad result ---------- */
  const BANNER_STYLES = [
    [/^KICK OUT AT TWO!$/, 'kick'],
    [/^ROPE BREAK!$/, 'rope'],
    [/IT'S OVER!$/, 'win'],
    [/^HE TAPS OUT!$/, 'tap'],
    [/GRABBED IT!$/, 'ladder'],
    [/KNOCKED OFF THE LADDER/, 'ladder'],
    [/ESCAPED THE CAGE/, 'cage'],
    [/DRAGGED BACK IN/, 'dragged'],
    [/OVER THE TOP ROPE/, 'over'],
    [/HANGS ON/, 'hang'],
    [/HE'S OUT!$|IS ELIMINATED!$/, 'tap'],
    [/SOLE SURVIVOR|SURVIVES?!$/, 'win'],
    [/THROUGH THE TABLE/, 'kick']
  ];
  function styleBanner(b) {
    if (!b || b.dataset.ewf16) return;
    b.dataset.ewf16 = '1';
    let t = b.textContent.trim();
    if (t === 'KICK OUT AT TWO!') {
      const r = Math.random();
      if (r < 0.25) { b.textContent = 'SO CLOSE! KICKED OUT AT 2.9!'; b.classList.add('ewf16-b-close'); flashScreen(); return; }
      if (r < 0.40) { b.textContent = 'KICK OUT AT ONE!'; }
    }
    t = b.textContent.trim();
    const hit = BANNER_STYLES.find(([rx]) => rx.test(t));
    if (hit) b.classList.add('ewf16-b-' + hit[1]);
  }
  function flashScreen() {
    const f = document.createElement('div');
    f.className = 'ewf16-flash';
    (window.EWF15 ? window.EWF15.host() : document.body).appendChild(f);
    setTimeout(() => f.remove(), 450);
  }
  function watchBanners() {
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
      if (n.nodeType === 1 && n.classList && n.classList.contains('ewf15-padbanner')) styleBanner(n);
    }))).observe(document.documentElement, { childList: true, subtree: true });
  }

  function matchStyles() {
    if (document.getElementById('ewf16-styles-b')) return;
    const st = document.createElement('style');
    st.id = 'ewf16-styles-b';
    st.textContent = `
      .ewf24-survbar { margin: 6px auto 12px; width: 100%; max-width: 1000px; box-sizing: border-box; }
      .ewf24-survbar .tip { font-family: 'Russo One', sans-serif; color: #fff; font-size: .72rem; white-space: normal; text-align: center; margin-bottom: 6px; letter-spacing: .5px; text-shadow: 0 2px 4px #000; }
      .ewf24-survbar .rowsv { display: flex; align-items: stretch; justify-content: center; background: rgba(6,8,16,.92); border: 2px solid #ff6600; box-shadow: 0 0 18px rgba(255,102,0,.35); }
      .ewf24-survbar .team { flex: 1; display: flex; flex-direction: column; min-width: 0; }
      .ewf24-survbar .tn { font-family: 'Russo One', sans-serif; color: #fff; font-size: .95rem; padding: 4px 8px; text-align: center; letter-spacing: 1px; }
      .ewf24-survbar .team.l .tn { background: linear-gradient(90deg, #0b3fd1, #062063); } .ewf24-survbar .team.r .tn { background: linear-gradient(90deg, #6a0000, #c8102e); }
      .ewf24-survbar .tn small { font-size: .7rem; color: #ffd54a; margin-left: 6px; }
      .ewf24-survbar .faces { display: flex; justify-content: center; }
      .ewf24-survbar .stripe { height: 5px; } .ewf24-survbar .team.l .stripe { background: linear-gradient(90deg, #0b3fd1 0 30%, #fff 30% 36%, #c8102e 36%); } .ewf24-survbar .team.r .stripe { background: linear-gradient(90deg, #c8102e 0 30%, #fff 30% 36%, #ff6600 36%); }
      .ewf24-survbar .sv { position: relative; flex: 1 1 0; min-width: 0; max-width: 150px; padding: 0; margin: 0; border: 0; border-right: 2px solid #000; background: #111; cursor: pointer; display: flex; flex-direction: column; align-items: stretch; }
      .ewf24-survbar .sv img { width: 100%; aspect-ratio: 1 / 1; object-fit: cover; object-position: top; display: block; transition: filter .3s; }
      .ewf24-survbar .sv .nm { font-family: 'Russo One', sans-serif; font-size: .62rem; color: #fff; background: #000; padding: 3px 2px; letter-spacing: .3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .ewf24-survbar .sv.l img { box-shadow: inset 0 0 0 3px #0b3fd1; } .ewf24-survbar .sv.r img { box-shadow: inset 0 0 0 3px #c8102e; }
      .ewf24-survbar .sv.out img { filter: grayscale(1) brightness(.35); }
      .ewf24-survbar .sv.out .nm { color: #888; text-decoration: line-through; }
      .ewf24-survbar .sv .x { position: absolute; left: 50%; top: 38%; transform: translate(-50%, -50%); font-style: normal; font-size: 3rem; color: #e50914; text-shadow: 0 0 10px #000; pointer-events: none; }
      .ewf24-survbar .mid { width: clamp(64px, 11%, 120px); flex: none; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; background: linear-gradient(180deg, #1b1b22, #050508); border-left: 2px solid #ff6600; border-right: 2px solid #ff6600; padding: 6px; }
      .ewf24-survbar .mid img { max-width: 100%; max-height: 60px; object-fit: contain; }
      .ewf24-survbar .mid .lbl { font-family: 'Russo One', sans-serif; font-size: .62rem; color: #ff6600; text-align: center; line-height: 1.1; letter-spacing: .5px; }
      .ewf16-elimbar { margin: 6px auto 12px; max-width: 900px; padding: 10px; border: 2px solid #e50914; border-radius: 8px; background: rgba(40,0,0,0.75); }
      .ewf16-elimbar .ttl { font-family: 'Russo One', sans-serif; color: #fff; font-size: 0.85rem; margin-bottom: 8px; text-align: center; }
      .ewf16-elimbar .row { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; }
      .ewf16-elimbar .who { display: flex; flex-direction: column; align-items: center; gap: 4px; width: 120px; padding: 6px; background: #121424; border: 2px solid #ffd700; border-radius: 6px; position: relative; }
      .ewf16-elimbar .who img { width: 70px; height: 70px; object-fit: cover; border-radius: 4px; }
      .ewf16-elimbar .who span { font-family: 'Russo One', sans-serif; font-size: 0.78rem; color: #fff; text-align: center; }
      .ewf16-elimbar .who button { font-family: 'Russo One', sans-serif; font-size: 0.72rem; padding: 7px 8px; border-radius: 5px; border: 2px solid #fff; background: #b71c1c; color: #fff; cursor: pointer; }
      .ewf16-elimbar .who.out { filter: grayscale(1); opacity: 0.55; border-color: #555; }
      .ewf16-elimbar .who.out::after { content: '❌'; position: absolute; top: 18px; font-size: 3rem; }
      .ewf16-elimbar .who.out button { background: #333; }
      .ewf15-padbanner.ewf16-b-kick { background: linear-gradient(180deg,#ff8f00,#7a3300) !important; animation: ewf15pop .35s cubic-bezier(.2,1.6,.4,1), ewf16shake .4s .35s 1 !important; }
      .ewf15-padbanner.ewf16-b-close { background: linear-gradient(180deg,#ff6d00,#c62828 55%,#5a0006) !important; font-size: clamp(1.9rem, 6vw, 3.8rem) !important; animation: ewf15pop .35s cubic-bezier(.2,1.6,.4,1), ewf16shake .5s .3s 2 !important; }
      .ewf15-padbanner.ewf16-b-rope { background: linear-gradient(180deg,#00c853,#00451d) !important; animation: ewf16slide .4s ease-out !important; }
      .ewf15-padbanner.ewf16-b-win { background: linear-gradient(180deg,#ffd700,#8a6500) !important; color: #fff !important; box-shadow: 0 0 40px #ffd700, 0 0 80px rgba(255,215,0,.6) !important; }
      .ewf15-padbanner.ewf16-b-tap { background: linear-gradient(180deg,#e50914,#5a0006) !important; animation: ewf15pop .35s cubic-bezier(.2,1.6,.4,1), ewf16pulse .5s .35s 3 !important; }
      .ewf15-padbanner.ewf16-b-ladder { background: linear-gradient(180deg,#ffd700 0%,#c0c0c0 50%,#8a6500 100%) !important; color: #fff !important; }
      .ewf15-padbanner.ewf16-b-cage { background: repeating-linear-gradient(90deg, rgba(0,0,0,.35) 0 4px, transparent 4px 26px), repeating-linear-gradient(0deg, rgba(0,0,0,.35) 0 4px, transparent 4px 26px), linear-gradient(180deg,#9e9e9e,#424242) !important; }
      .ewf15-padbanner.ewf16-b-dragged { background: repeating-linear-gradient(90deg, rgba(0,0,0,.4) 0 4px, transparent 4px 26px), linear-gradient(180deg,#455a64,#101820) !important; animation: ewf15pop .35s cubic-bezier(.2,1.6,.4,1), ewf16rattle .12s .35s 5 !important; }
      .ewf15-padbanner.ewf16-b-over { background: linear-gradient(180deg,#e50914,#5a0006) !important; animation: ewf16drop .5s cubic-bezier(.3,1.4,.5,1) !important; }
      .ewf15-padbanner.ewf16-b-hang { background: linear-gradient(180deg,#00c853,#00451d) !important; animation: ewf15pop .35s cubic-bezier(.2,1.6,.4,1), ewf16wobble .5s .35s 2 !important; }
      @keyframes ewf16shake { 0%,100% { transform: translateX(-50%); } 20% { transform: translateX(calc(-50% - 14px)) rotate(-2deg); } 40% { transform: translateX(calc(-50% + 14px)) rotate(2deg); } 60% { transform: translateX(calc(-50% - 9px)); } 80% { transform: translateX(calc(-50% + 9px)); } }
      @keyframes ewf16slide { from { transform: translateX(-160%); } to { transform: translateX(-50%); } }
      @keyframes ewf16pulse { 50% { transform: translateX(-50%) scale(1.08); filter: brightness(1.35); } }
      @keyframes ewf16rattle { 50% { transform: translateX(calc(-50% + 6px)); } }
      @keyframes ewf16drop { from { transform: translate(-50%, -220%); } to { transform: translate(-50%, 0); } }
      @keyframes ewf16wobble { 25% { transform: translateX(-50%) rotate(-4deg); } 75% { transform: translateX(-50%) rotate(4deg); } }
      .ewf16-flash { position: fixed; inset: 0; background: #fff; z-index: 2147483599; pointer-events: none; animation: ewf16flashout .45s ease-out forwards; }
      @keyframes ewf16flashout { from { opacity: .85; } to { opacity: 0; } }
    `;
    document.head.appendChild(st);
  }

  /* ==========================================================================
     3. IN-MATCH MOMENTS (items 21, 22, 23, 24)
     ========================================================================== */
  const TAKER = 'default-theundertaker', KANE = 'default-kane', HHH = 'default-tripleh';
  const KANE_TEASE_URL = 'https://www.youtube.com/watch?v=GdwhlKKw0Lc';
  const unlockedIds = () => ((typeof getUnlockedWrestlers === 'function' ? getUnlockedWrestlers() : []) || []).map(w => w.id);
  const looping = () => { try { return !!isMatchInProgressLooping; } catch (e) { return false; } };
  const runIn = () => { try { return !!isRunInActive; } catch (e) { return false; } };
  const hostEl = () => document.fullscreenElement || document.webkitFullscreenElement || document.getElementById('videoModal') || document.body;
  const gmLevel = () => (typeof getGMLevel === 'function' ? getGMLevel() : 1);
  function xpToNext() {
    try {
      const prof = getGMProfile();
      const next = LEVEL_LADDER.find(t => t.level === gmLevel() + 1);
      return next ? next.xpReq - (prof.xp || 0) : Infinity;
    } catch (e) { return Infinity; }
  }

  // ---------- item 21: STEPHANIE HIJACKS THE MIC ----------
  const BRUTAL = ['Falls Count Anywhere', 'Hardcore Match', 'Tables Match', 'Last Man Standing', 'Ambulance Match', 'Steel Cage Match'];
  const TAG_BRUTAL = ['Hardcore Match', 'Tables Match'];
  const STEPH_URL = 'https://www.youtube.com/watch?v=K6ycDLE16Bc';
  const unlockedType = t => !(typeof isMatchTypeLocked === 'function' && isMatchTypeLocked(t).locked);
  let quickSinceSteph = 99;
  function stephUpgradeFor(m) {
    const fk = m.formatKey;
    if (['rumble', 'mitb', 'kotr'].includes(fk)) return null;
    const base = baseType(m.matchType);
    if (/Rumble|Money in the Bank|Cash-In|King of the Ring|Elimination|TLC|Ladder|2 out of 3 Falls|Special Guest Referee/i.test(base)) return null;
    if (m.isCareerMatch) return null;
    const pool = (fk === 'tag' ? TAG_BRUTAL : BRUTAL).filter(unlockedType).filter(t => !(fk === 'tag' && t === 'Falls Count Anywhere'));
    if (!pool.length) return null;
    const ids = (m.participants || []).filter(Boolean).map(p => p.id);
    const forHunter = ids.includes(HHH);
    const idx = BRUTAL.indexOf(base);
    let choices = idx >= 0 ? pool.filter(t => BRUTAL.indexOf(t) > idx) : pool.filter(t => t !== 'Falls Count Anywhere');
    if (!choices.length) return null;
    let pick = choices[Math.floor(Math.random() * choices.length)];
    if (forHunter) pick = choices.includes('Steel Cage Match') ? 'Steel Cage Match' : (choices.includes('Hardcore Match') ? 'Hardcore Match' : pick);
    return { type: pick, forHunter };
  }
  function stephEligible(m) {
    if (!m || gmLevel() < ((window.EWF_UNLOCK_LEVELS || {}).stephanie || 13)) return false;
    if (window.ewfBigOk && !window.ewfBigOk(true)) return false; // BATCH 21 PACING
    const sess = window.activeShowSession;
    if (sess) {
      if (sess.__stephMic16) return false;
      const bout = sess.bouts && sess.bouts[sess.currentBoutIdx];
      const big = ['mania', 'summerslam', 'survivor', 'rumble', 'kotr', 'mitb', 'badblood', 'judgmentday', 'nomercy', 'backlash'].includes(sess.showKey);
      if (big && bout && bout.order === 'MAIN EVENT') return false;
    } else if (quickSinceSteph < 3) return false;
    return true;
  }
  function stephHijack(m, up, goLive) {
    ensureStyles();
    try { if (window.activeShowSession) window.activeShowSession.__stephMic16 = true; } catch (e) {}
    quickSinceSteph = 0;
    try { if (window.ewfBigMark) window.ewfBigMark(true); } catch (e) {}
    const before = m.matchType;
    const pre = (String(before).match(/^(Triple Threat |Fatal 4-Way )/) || [''])[0];
    const newType = pre + up.type;
    const names = (m.participants || []).filter(Boolean).map(p => p.name).join(' vs ');
    try { runIn(); isRunInActive = true; } catch (e) {}
    const banner = document.getElementById('ambushBanner');
    const show = (html, bg) => { if (!banner) return; banner.innerHTML = html; banner.style.background = bg; banner.style.display = 'flex'; };
    // lights dip
    const dip = document.createElement('div');
    dip.id = 'ewfStephMic16';
    dip.style.cssText = 'position:fixed; inset:0; z-index:2147483600; background:#000; opacity:0; transition:opacity .5s; pointer-events:none;';
    hostEl().appendChild(dip);
    requestAnimationFrame(() => { dip.style.opacity = '0.92'; });
    try { if (typeof stopMatchCrowd === 'function') stopMatchCrowd(); } catch (e) {}
    setTimeout(() => {
      dip.remove();
      try {
        currentPlayingWrestler = { id: 'commissioner-stephanie', name: 'Stephanie McMahon', youtubeUrl: STEPH_URL };
        const modalEl = document.getElementById('videoModal');
        if (modalEl) { modalEl.style.display = 'flex'; modalEl.classList.remove('split-screen-mode'); }
        try { setElDisplay('quickMatchBox', 'none'); setElDisplay('player-container', 'block'); setElDisplay('videoCloseBtn', 'flex'); } catch (e) {}
        if (typeof loadAndPlayYouTube === 'function') loadAndPlayYouTube(STEPH_URL, true, false);
      } catch (e) {}
      show(`🎤 STEPHANIE McMAHON HAS HIJACKED THE MIC!`, 'linear-gradient(180deg,#6a1b9a,#1a0033)');
      // BATCH 25: if RING THE BELL is tapped before her announcement lands, apply it first (it used to change a match already over)
      let applied = false;
      const apply = () => {
        if (applied) return; applied = true;
        m.matchType = newType;
        try {
          const sess = window.activeShowSession;
          const bout = sess && sess.bouts && sess.bouts[sess.currentBoutIdx];
          if (bout && bout !== m) bout.matchType = newType;
        } catch (e) {}
        m.__stephUpgraded = before;
        m.feudStake = `🎤 UPGRADED BY STEPHANIE${up.forHunter ? ' (FOR HUNTER)' : ''}`;
        show(`BY ORDER OF THE COMMISSIONER... THIS IS NOW ${/^[AEIOU]/i.test(up.type) ? 'AN' : 'A'} ${up.type.toUpperCase()}!${up.forHunter ? '<br>...and she\'s doing it for HUNTER!' : ''}`, 'linear-gradient(180deg,#d50000,#3d0000)');
        try { const a = new Audio('gavel.mp3'); a.volume = 0.9; a.play().catch(() => {}); } catch (e) {}
        histLog(`🎤 STEPHANIE HIJACKED THE MIC: ${names.toUpperCase()} is now ${/^[AEIOU]/i.test(up.type) ? 'an' : 'a'} ${up.type.toUpperCase()}!`, 'interference');
        try { if (typeof logShowFalloutEvent === 'function') logShowFalloutEvent('cutscene', `🎤 STEPHANIE made ${names.toUpperCase()} ${/^[AEIOU]/i.test(up.type) ? 'an' : 'a'} ${up.type.toUpperCase()}!`); } catch (e) {}
      };
      const applyT = setTimeout(apply, 4500);
      const back = () => {
        clearTimeout(backT); clearTimeout(applyT); apply();
        if (banner) banner.style.display = 'none';
        try { isRunInActive = false; } catch (e) {}
        goLive();
      };
      const btn = document.getElementById('nextEntrantBtn');
      if (btn) { btn.innerText = 'RING THE BELL ➔'; btn.style.display = 'block'; btn.onclick = back; }
      const backT = setTimeout(back, 14000);
      bret('stephMic', `It's <b>STEPHANIE</b>! When the Commissioner grabs the mic she can change the match to anything she likes. Set up the new match, GM!`, 2500);
    }, 900);
  }
  window.ewfStephHijackTest = () => { const m = curMatch(); const up = stephUpgradeFor(m); if (up) stephHijack(m, up, () => window.showMatchInProgressWinnerScreen()); return up; };

  // ---------- items 22-24: UNDERTAKER GONG / KANE PYRO teases ----------
  let tease = null; // { kind:'gong'|'kane', at, fired, active, match, torment, attacker }
  function teaseFor(m) {
    const ids = (m.participants || []).filter(Boolean).map(p => p.id);
    if (['rumble'].includes(m.formatKey)) return null;
    const have = unlockedIds();
    const lvl = gmLevel(), toNext = xpToNext();
    const UL = window.EWF_UNLOCK_LEVELS || {};
    // item 22 / 24a: the last match or two before the unlock (no name, no text)
    // Dad's TEST TEASES button arms one for the next match
    try {
      const armed = localStorage.getItem('ewf_test_tease');
      if (armed) { localStorage.removeItem('ewf_test_tease'); return { kind: armed, test: true }; }
    } catch (e) {}
    // BATCH 19 (Nicko): every match on the level before the unlock gets it, until it has actually played once
    // (XP from achievements/stories can't make him miss it any more). Stored so it never plays twice.
    const done19 = k => { try { return localStorage.getItem('ewf_unlock_tease_' + k) === '1'; } catch (e) { return false; } };
    if (lvl === (UL.undertaker || 5) - 1 && !have.includes(TAKER) && !done19('gong')) return { kind: 'gong', unlock: true };
    if (lvl === (UL.kane || 9) - 1 && !have.includes(KANE) && !done19('kane')) return { kind: 'kane', unlock: true };
    // BATCH 24 (Nicko): Shawn Michaels is coming. On the level before he unlocks, the first match always gets an
    // "ARE YOU READY?" DX tease, then about 1 match in 3 after that, until he arrives.
    if (lvl === (UL.shawnmichaels || 20) - 1 && !have.includes('default-shawnmichaels') && (!done19('dx') || Math.random() < 1 / 3)) return { kind: done19('dx') ? 'dx2' : 'dx', unlock: true };   // first time short, then the long build-up
    // item 23 / 24b: torment the superstar who hurt them (only when the revenge run-in isn't coming this match)
    try {
      if (typeof window.ewfInjuryPlan === 'function' && window.ewfInjuryPlan()) return null;
      const att = typeof window.ewfInjuryAttackers === 'function' ? window.ewfInjuryAttackers() : {};
      const inj = (typeof getInjuries === 'function' ? getInjuries() : []) || [];
      for (const who of [TAKER, KANE]) {
        const rec = inj.find(i => i && i.id === who && i.severity === 'major');
        if (rec && att[who] && ids.includes(att[who]) && !ids.includes(who) && Math.random() < 1 / 3) return { kind: who === TAKER ? 'gong' : 'kane', torment: true, attacker: att[who] };
      }
    } catch (e) {}
    return null;
  }
  // Nicko 26 Nov: the crowd reacts under the gong / Kane teases
  function teaseCrowd() {
    try { const c = new Audio('crowd.mp3'); c.volume = 0.6; c.loop = true; c.play().catch(() => {}); return c; } catch (e) { return null; }
  }
  function stopCrowd(c) {
    if (!c) return;
    let v = c.volume;
    const iv = setInterval(() => { v -= 0.08; if (v <= 0) { clearInterval(iv); try { c.pause(); } catch (e) {} } else { try { c.volume = v; } catch (e) {} } }, 80);
  }
  function blackOverlay(sim) {
    let ov = document.getElementById('ewfTease16');
    if (!ov) { ov = document.createElement('div'); ov.id = 'ewfTease16'; }
    ov.style.cssText = 'position:fixed; inset:0; z-index:2147483645; background:#000; pointer-events:none; transition: background .12s;';
    // BATCH 27: on the SIM screen the match video box is hidden, so the tease goes over the whole page
    (sim ? (document.fullscreenElement || document.webkitFullscreenElement || document.body) : hostEl()).appendChild(ov);
    return ov;
  }
  function gongTease(done, sim) {
    const ov = blackOverlay(sim);
    try { if (typeof stopMatchCrowd === 'function') stopMatchCrowd(); } catch (e) {}
    const crowd = teaseCrowd();
    const gong = () => {
      try { const a = new Audio('gong.mp3'); a.volume = 1; a.play().catch(() => {}); } catch (e) {}
      ov.style.background = '#7b1fa2';
      setTimeout(() => { ov.style.background = '#2a0040'; }, 160);
      setTimeout(() => { ov.style.background = '#000'; }, 650);
    };
    // Batch 17: a long pause between the gongs for drama (Nicko: at least 5 seconds)
    setTimeout(gong, 800);
    setTimeout(gong, 7300);
    setTimeout(() => {
      ov.remove();
      stopCrowd(crowd);
      if (!sim) try { if (typeof playRandomMatchCrowd === 'function') playRandomMatchCrowd(0.25); } catch (e) {}
      done();
    }, 11300);
  }
  function kaneTease(done) {
    const ov = blackOverlay();
    try { if (typeof stopMatchCrowd === 'function') stopMatchCrowd(); } catch (e) {}
    let crowd = null; // BATCH 19 (Nicko): the crowd only comes in when the video starts
    setTimeout(() => { ov.style.background = '#d50000'; }, 350);
    // BATCH 19 (Nicko): after the red, a few seconds of nothing (black, silent) before the fire, for drama
    setTimeout(() => { ov.style.background = '#000'; }, 1300);
    setTimeout(() => {
      ov.remove();
      crowd = teaseCrowd();
      let finished = false;
      const back = () => {
        if (finished) return; finished = true;
        stopCrowd(crowd);
        window.removeEventListener('message', onMsg);
        clearInterval(listen); clearTimeout(cap);
        try { isRunInActive = false; } catch (e) {}
        const btn = document.getElementById('nextEntrantBtn'); if (btn) btn.style.display = 'none';
        try { window.showMatchInProgressWinnerScreen(); } catch (e) {}
        done();
      };
      const onMsg = ev => {
        try {
          if (!/youtube/.test(ev.origin || '')) return;
          const d = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data;
          if (d && d.info && d.info.playerState === 0) back();
        } catch (e) {}
      };
      window.addEventListener('message', onMsg);
      try {
        isRunInActive = true;
        isMatchInProgressLooping = false;
        const modalEl = document.getElementById('videoModal');
        if (modalEl) modalEl.classList.remove('split-screen-mode');
        setElDisplay('quickMatchBox', 'none');
        setElDisplay('player-container', 'block');
        if (typeof loadAndPlayYouTube === 'function') loadAndPlayYouTube(KANE_TEASE_URL, true, true);
        const btn = document.getElementById('nextEntrantBtn');
        if (btn) { btn.innerText = 'Return to Fight ➔'; btn.style.display = 'block'; btn.onclick = back; }
      } catch (e) { back(); return; }
      const iframe = document.getElementById('youtubeIframe');
      const listen = setInterval(() => { try { iframe.contentWindow.postMessage('{"event":"listening","id":1}', '*'); } catch (e) {} }, 700);
      const cap = setTimeout(back, 22000); // the video is under 20 seconds
    }, 4300);
  }
  // BATCH 24: the D-Generation X tease. Lights out, then green strobes and "ARE YOU READY?" slams onto the screen.
  /* BATCH 24 (Nicko): the DX look. Green spray paint on black (Rubik Spray Paint, rubik_spray_paint.woff2 in the folder),
     paint flecks and drips, and the words PULSE in time with the music. Shared with Shawn's unlock screen (js/2). */
  const DXART = {
    styles() {
      if (document.getElementById('ewfDxCss')) return;
      const st = document.createElement('style'); st.id = 'ewfDxCss';
      st.textContent = `@font-face { font-family: 'EWF Spray'; src: url('rubik_spray_paint.woff2') format('woff2'); font-display: block; }
        @keyframes ewfDxSlam { 0% { transform: translate(-50%,-50%) rotate(-4deg) scale(3); opacity: 0; } 60% { transform: translate(-50%,-50%) rotate(-4deg) scale(.92); opacity: 1; } 100% { transform: translate(-50%,-50%) rotate(-4deg) scale(1); opacity: 1; } }
        @keyframes ewfDxSlamIn { 0% { transform: rotate(-4deg) scale(3); opacity: 0; } 60% { transform: rotate(-4deg) scale(.92); opacity: 1; } 100% { transform: rotate(-4deg) scale(1); opacity: 1; } }
        @keyframes ewfDxShake { 0%,100% { margin-left: 0; } 25% { margin-left: -8px; } 75% { margin-left: 8px; } }
        @keyframes ewfDxBeat { 0%,100% { transform: scale(1); } 12% { transform: scale(1.1); } }
        .ewfDxSpray { font-family: 'EWF Spray', 'Russo One', sans-serif; color: #39ff14; text-align: center; letter-spacing: 2px;
          text-shadow: 0 0 18px rgba(57,255,20,.55), 0 0 60px rgba(57,255,20,.25); }
        .ewfDxPulse { display: inline-block; transform-origin: 50% 55%; will-change: transform; }
        .ewfDxBeatOn .ewfDxPulse { animation: ewfDxBeat .7s ease-out infinite; }
        #ewfDxWord { position: absolute; left: 50%; top: 50%; transform: translate(-50%,-50%) rotate(-4deg); font-family: 'EWF Spray', 'Russo One', sans-serif;
          font-size: clamp(3rem, 11.5vw, 9.5rem); line-height: .92; color: #39ff14; text-align: center; letter-spacing: 2px;
          text-shadow: 0 0 18px rgba(57,255,20,.55), 0 0 60px rgba(57,255,20,.25); white-space: nowrap;
          animation: ewfDxSlam .45s cubic-bezier(.2,1.4,.4,1) both, ewfDxShake .25s .45s 2; }
        #ewfDxWord.small { font-size: clamp(1.4rem, 4.6vw, 3.6rem); line-height: 1.05; white-space: normal; width: 88vw; color: #fff; text-shadow: 0 0 14px rgba(57,255,20,.8); }
        .ewfDxDrip { position: absolute; top: 84%; width: .06em; max-width: 8px; min-width: 4px; background: linear-gradient(#39ff14, #39ff14 80%, transparent); border-radius: 0 0 4px 4px; opacity: .85; }
        .ewfDxFleck { position: absolute; border-radius: 50%; background: #39ff14; opacity: .9; }
        .ewfDxBox { position: relative; display: inline-block; }`;
      document.head.appendChild(st);
    },
    drips(n) {
      let h = '';
      for (let i = 0; i < n; i++) h += `<i class="ewfDxDrip" style="left:${8 + (i + Math.random() * .6) * (84 / n)}%; height:${18 + Math.random() * 55}px;"></i>`;
      return h;
    },
    flecks(n) {
      let h = '';
      for (let i = 0; i < n; i++) { const sz = 2 + Math.random() * 7; h += `<i class="ewfDxFleck" style="left:${18 + Math.random() * 64}vw; top:${20 + Math.random() * 58}vh; width:${sz}px; height:${sz}px;"></i>`; }
      return h;
    },
    // Pulses every .ewfDxPulse inside root() with the song's bass. If the browser won't let us listen to the song,
    // it falls back to a steady beat. Returns a stop function.
    pulse(audio, root) {
      let raf = 0, stopped = false, fallback = false;
      const els = () => { const r = root(); return r ? [...r.querySelectorAll('.ewfDxPulse')] : []; };
      const beat = on => { const r = root(); if (r) r.classList.toggle('ewfDxBeatOn', on); };
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) throw 0;
        DXART.ctx = DXART.ctx || new AC();
        const ctx = DXART.ctx;
        const go = () => {
          if (ctx.state !== 'running') { fallback = true; beat(true); return; }
          const src = audio.__dxSrc || (audio.__dxSrc = ctx.createMediaElementSource(audio));
          const an = ctx.createAnalyser(); an.fftSize = 512; an.smoothingTimeConstant = .55;
          src.connect(an); an.connect(ctx.destination);
          const data = new Uint8Array(an.frequencyBinCount);
          let level = 0, avg = 0;
          const tick = () => {
            if (stopped) return;
            an.getByteFrequencyData(data);
            let sum = 0; for (let k = 1; k < 12; k++) sum += data[k];
            const v = sum / 11;
            avg = avg ? avg * .94 + v * .06 : v;
            const hit = Math.min(1, Math.max(0, v / Math.max(avg, 20) - 1) * 2.2);   // how far above the recent average
            level = Math.max(hit, level * .88);   // jump on a hit, ease back down
            const sc = 1 + level * .16;
            els().forEach(e => { e.style.transform = `scale(${sc.toFixed(3)})`; e.style.filter = `brightness(${(1 + level * .6).toFixed(2)})`; });
            raf = requestAnimationFrame(tick);
          };
          tick();
        };
        if (ctx.state === 'suspended') ctx.resume().then(go, () => { fallback = true; beat(true); }); else go();
      } catch (e) { fallback = true; beat(true); }
      return () => { stopped = true; cancelAnimationFrame(raf); if (fallback) beat(false); };
    }
  };
  window.ewfDxArt = DXART;

  function dxTease(done, long, sim) {
    const ov = blackOverlay(sim);
    try { if (typeof stopMatchCrowd === 'function') stopMatchCrowd(); } catch (e) {}
    DXART.styles();
    // BATCH 24 (Nicko): synced to areyouready.mp3 (the DX theme). SHORT = just "Are you ready?" and the first hit.
    // LONG = the whole build-up, stopping just before "BREAK IT DOWN". Times are seconds into the song:
    // tweak them here if a flash or the cut lands in the wrong place.
    const DX_HITS = [1.8, 4.6, 7.4, 10.2, 13.2, 15.6, 18.4];
    const DX_WORD_AT = 0.2, DX_SHORT_END = 3.4, DX_LONG_END = 20.9;   // DX_WORD_AT: when the voice says "Are you ready?"
    const end = long ? DX_LONG_END : DX_SHORT_END;
    const word = (txt, small) => { ov.innerHTML = DXART.flecks(small ? 25 : 60) + `<div id="ewfDxWord" class="${small ? 'small' : ''}"><span class="ewfDxPulse">${txt}</span>${small ? '' : DXART.drips(6)}</div>`; };
    const flash = () => {
      ov.style.background = '#39ff14';
      setTimeout(() => { ov.style.background = '#062b00'; }, 110);
      setTimeout(() => { ov.style.background = '#000'; }, 380);
    };
    let crowd = null, finished = false, poll = null, stopPulse = null;
    const fired = new Set();
    const finish = () => {
      if (finished) return; finished = true;
      clearInterval(poll); try { stopPulse && stopPulse(); } catch (e) {}
      word('SOMEONE IS COMING BACK TO THE EWF...', true); ov.style.background = '#000';
      if (!crowd) crowd = teaseCrowd(); else { try { crowd.volume = 0.6; } catch (e) {} }
      setTimeout(() => {
        ov.remove();
        stopCrowd(crowd);
        if (!sim) try { if (typeof playRandomMatchCrowd === 'function') playRandomMatchCrowd(0.25); } catch (e) {}
        done();
      }, 3600);
    };
    // hits fire from the song's own clock, so the strobes stay in time even if the song starts a bit late
    let worded = false;
    const onTime = t => {
      if (!worded && t >= DX_WORD_AT) { worded = true; word('ARE YOU<br>READY?'); }
      DX_HITS.forEach((h, n) => {
        if (h < end && t >= h && !fired.has(n)) {
          fired.add(n); flash();
          if (long || n === 0) { const w = document.getElementById('ewfDxWord'); if (w) { w.style.animation = 'none'; void w.offsetWidth; w.style.animation = ''; } }
        }
      });
    };
    let song = null;
    try { song = new Audio('areyouready.mp3'); song.volume = 1; } catch (e) {}
    setTimeout(() => {   // a moment of black silence first
      let t0 = Date.now(), usingSong = false;
      if (song) song.play().then(() => { usingSong = true; stopPulse = DXART.pulse(song, () => ov); }).catch(() => {});
      // BATCH 29 (Nicko): the crowd under "Are you ready?" (short and long), like a normal match
      crowd = teaseCrowd(); try { if (crowd) crowd.volume = 0.4; } catch (e) {}
      poll = setInterval(() => {
        const t = usingSong ? song.currentTime : (Date.now() - t0) / 1000;
        onTime(t);
        if (t >= end - 0.5 && song && usingSong) song.volume = Math.max(0, song.volume - 0.25);   // quick fade out
        if (t >= end) { try { song && song.pause(); } catch (e) {} finish(); }
      }, 50);
    }, 1200);
  }
  function fireTease(t) {
    t.fired = true; t.active = true;
    if (t.unlock) { try { localStorage.setItem('ewf_unlock_tease_' + t.kind, '1'); } catch (e) {} }
    const att = t.attacker && byIdW(t.attacker);
    if (t.torment && att) {
      histLog(t.kind === 'gong'
        ? `🔔 A GONG HAUNTED ${att.name.toUpperCase()}... the Deadman is coming!`
        : `🔥 KANE'S PYRO WENT OFF ON ${att.name.toUpperCase()}... the Big Red Machine is coming!`, 'interference');
    }
    if (t.kind === 'dx' || t.kind === 'dx2') { histLog(`💚 ARE YOU READY? The lights went green mid-match... someone is coming back to the EWF!`, 'interference'); return dxTease(() => { t.active = false; }, t.kind === 'dx2'); }
    (t.kind === 'gong' ? gongTease : kaneTease)(() => { t.active = false; });
  }
  window.ewfTeaseTest = kind => fireTease({ kind, torment: false });

  /* BATCH 27 (Nicko): the unlock teases (gong on Level 4, Kane on Level 8, DX on Level 19) also play when a match
     is SIMMED, so Ellis can't miss them by simming every match on that level. They play over the SIM screen
     as soon as he taps PICK THE WINNER or LET FATE DECIDE, then the result carries on as normal. */
  function kaneSimTease(done) {
    const ov = blackOverlay(true);
    let crowd = null;
    setTimeout(() => { ov.style.background = '#d50000'; }, 350);
    setTimeout(() => { ov.style.background = '#000'; }, 1300);
    const fire = () => {
      try { const a = new Audio('pyro_blast.mp3'); a.volume = 1; a.play().catch(() => {}); } catch (e) {}
      ov.style.background = 'radial-gradient(ellipse at 50% 100%, #ffea00 0%, #ff6d00 30%, #d50000 60%, #000 100%)';
      setTimeout(() => { ov.style.background = '#000'; }, 450);
    };
    setTimeout(() => { crowd = teaseCrowd(); fire(); }, 4300);
    setTimeout(fire, 5600);
    setTimeout(fire, 6500);
    setTimeout(() => { ov.remove(); stopCrowd(crowd); done(); }, 9500);
  }
  function wrapSimTease() {
    const orig = window.runSimMatch;
    if (typeof orig !== 'function' || orig.__b27t) return;
    let playing = false;
    const w = function (idx, picked) {
      if (playing) return;
      try {
        const sess = window.activeShowSession, bt = sess && sess.bouts[idx];
        if (bt && bt.status !== 'completed' && idx === sess.currentBoutIdx && !document.getElementById('ewfTease16')) {
          const t = teaseFor(bt);
          if (t && (t.unlock || t.test)) {
            if (t.unlock) { try { localStorage.setItem('ewf_unlock_tease_' + t.kind, '1'); } catch (e) {} }
            if (t.kind === 'dx' || t.kind === 'dx2') histLog(`💚 ARE YOU READY? The lights went green backstage... someone is coming back to the EWF!`, 'interference');
            playing = true;
            const go = () => { playing = false; orig.call(this, idx, picked); };
            if (t.kind === 'gong') gongTease(go, true);
            else if (t.kind === 'kane') kaneSimTease(go);
            else dxTease(go, t.kind === 'dx2', true);
            return;
          }
        }
      } catch (e) { console.warn('sim tease', e); playing = false; }
      return orig.apply(this, arguments);
    };
    w.__b27t = true;
    window.runSimMatch = w;
  }

  function wrapLive() {
    const orig = window.showMatchInProgressWinnerScreen;
    if (typeof orig !== 'function' || orig.__b16) return;
    const w = function (...a) {
      const m = curMatch();
      const serial = window.__ewfMatchSerial || 0;
      let early = true; try { early = liveMatchElapsedSeconds <= 3; } catch (e) {}
      if (m && m.__b16Live !== serial) {
        m.__b16Live = serial;
        if (!window.activeShowSession) quickSinceSteph++;
        try {
          const up = early && stephEligible(m) && Math.random() < 1 / 6 ? stephUpgradeFor(m) : null;
          if (up) { stephHijack(m, up, () => window.showMatchInProgressWinnerScreen(...a)); return; }
        } catch (e) { console.warn('steph mic', e); }
        const r = orig.apply(this, a);
        try {
          const t = teaseFor(m);
          tease = t ? Object.assign(t, { at: t.test ? 8 : 20 + Math.floor(Math.random() * 26), match: m }) : null;
        } catch (e) { tease = null; }
        return r;
      }
      return orig.apply(this, a);
    };
    w.__b16 = true;
    window.showMatchInProgressWinnerScreen = w;
    try { showMatchInProgressWinnerScreen = w; } catch (e) {}
  }
  // a fresh match starts when the live stopwatch is reset (the quick-match object is reused between matches)
  function wrapStopwatch() {
    const orig = window.startLiveMatchStopwatch;
    if (typeof orig !== 'function' || orig.__b16) return;
    const w = function (reset) { if (reset) window.__ewfMatchSerial = (window.__ewfMatchSerial || 0) + 1; return orig.apply(this, arguments); };
    w.__b16 = true;
    window.startLiveMatchStopwatch = w;
    try { startLiveMatchStopwatch = w; } catch (e) {}
  }
  function wrapTick16() {
    if (!window.EWFP || typeof EWFP.tick !== 'function' || EWFP.tick.__b16) return;
    const orig = EWFP.tick;
    const t = function (sec) {
      if (tease && tease.match === curMatch()) {
        if (tease.active) return;
        if (!tease.fired && sec >= tease.at && looping() && !runIn() && !(window.ewfScreenBusy && window.ewfScreenBusy())) { fireTease(tease); return; }
      }
      return orig.apply(this, arguments);
    };
    t.__b16 = true;
    EWFP.tick = t;
  }
  window.ewfTeasePlan = () => tease;

  /* ==========================================================================
     4. ROSTER CARD ICONS IN A NEAT ROW (item 10): MITB, KOTR crown, ON FIRE / ICE COLD
     ========================================================================== */
  function tidyCardIcons() {
    document.querySelectorAll('#wrestler-grid .card').forEach(card => {
      const icons = [
        card.querySelector('.mitb-badge-img, .mitb-badge'),
        card.querySelector('.kotr-badge-img, .kotr-badge'),
        card.querySelector('.momentum-badge')
      ].filter(Boolean);
      let right = 6;
      icons.forEach(el => {
        el.style.setProperty('position', 'absolute', 'important');
        el.style.setProperty('top', '6px', 'important');
        el.style.setProperty('right', right + 'px', 'important');
        el.style.setProperty('left', 'auto', 'important');
        el.style.setProperty('width', '28px', 'important');
        el.style.setProperty('height', '28px', 'important');
        el.style.setProperty('max-height', '28px', 'important');
        if (el.tagName === 'IMG') el.style.setProperty('object-fit', 'contain', 'important');
        right += 32;
      });
    });
  }
  window.ewfTidyCardIcons = tidyCardIcons;
  function wrapGridIcons() {
    const orig = window.renderGrid;
    if (typeof orig !== 'function' || orig.__b16) return;
    const w = function (...a) { const r = orig.apply(this, a); try { tidyCardIcons(); } catch (e) {} return r; };
    w.__b16 = true;
    window.renderGrid = w;
    try { renderGrid = w; } catch (e) {}
  }

  /* ==========================================================================
     5. CROWN YOUR FIRST CHAMPION (item 4)
     Straight after the Level 2 belts unlock, Bret walks Ellis through putting a belt on the line
     in Choose Your Match. The first champion crowned gets a one-off moment and bonus XP.
     ========================================================================== */
  const FC_KEY = 'ewf_first_champ';
  const fcLoad = () => { try { return JSON.parse(localStorage.getItem(FC_KEY) || 'null'); } catch (e) { return null; } };
  const fcSave = v => { try { localStorage.setItem(FC_KEY, JSON.stringify(v)); } catch (e) {} };
  const BELTS = { whc: ['World Heavyweight Championship', 'whc.png'], ic: ['Intercontinental Championship', 'ic_title.png'], hardcore: ['Hardcore Championship', 'hardcore.png'], tag1: ['World Tag Team Championship', 'tag_title.png'] };
  const holders = () => { try { return getTitleHolders() || {}; } catch (e) { return {}; } };
  function fcOffer(isReminder) {
    const P = window.EWFP;
    if (!P || !P._scene) return;
    P._scene({
      bg: 'boardroom_decree_bg.png', title: '🏆 THE GOLD IS HERE, GM!', titleBg: 'linear-gradient(180deg,#ffd700,#7a5a00)',
      objects: [{ src: 'whc.png', style: 'left: 50%; bottom: 14%; height: 46%; transform: translateX(-50%);', cls: 'still' }],
      text: isReminder
        ? `<b>Bret:</b> "Hey GM, those belts are still <b>EMPTY: UP FOR GRABS</b>! Shall we crown your first champion now?"`
        : `<b>Bret:</b> "You've got the gold now, GM! Every belt is <b>EMPTY: UP FOR GRABS</b>. Let's crown your <b>first champion</b>!"`,
      buttons: [
        { label: "🏆 LET'S DO IT ➔", cls: 'gold', fn: () => { try { P._closeScene(); } catch (e) {} fcStartTour(); } },
        { label: 'LATER', cls: '', fn: () => { try { P._closeScene(); } catch (e) {} const st = fcLoad() || {}; st.state = 'later'; fcSave(st); } }
      ]
    });
    try { P._sfx('title_clink.mp3', 0.8); } catch (e) {}
  }
  function fcStartTour() {
    const st = fcLoad() || {};
    st.state = 'tour'; st.shown = {};
    fcSave(st);
    try { if (typeof openMatchEngine === 'function') openMatchEngine(); } catch (e) {}
  }
  const FC_STEPS = [
    { k: 'format', test: () => visId('qmStepFormat'), text: `Pick <b>1 VS 1</b> for your first title match, GM. One superstar, one belt!` },
    { k: 'type', test: () => visId('qmStepPicker'), text: `Any <b>MATCH TYPE</b> you like! A Normal Match is a great way to crown a champion.` },
    { k: 'pick', test: () => visId('qmStepHandPick'), text: `Now pick the <b>TWO SUPERSTARS</b> fighting for the gold. Grab their figures!` },
    { k: 'title', test: () => visId('qmStepResult') && !(curMatch() || {}).isTitleMatch, text: `This is the big one! Tap <b>PUT TITLE ON LINE</b> and pick a belt. The winner walks out as the <b>CHAMPION</b>!` },
    { k: 'start', test: () => visId('qmStepResult') && !!(curMatch() || {}).isTitleMatch, text: `The gold is on the line! Now tap <b>START ENTRANCES</b>... let's crown a champion!` }
  ];
  function visId(id) { const el = document.getElementById(id); return !!(el && el.offsetParent !== null && getComputedStyle(el).display !== 'none'); }
  function fcPoll() {
    const st = fcLoad();
    if (!st || st.state === 'done') return;
    const h = holders();
    const newChamp = Object.keys(BELTS).find(k => h[k] && !(st.before || {})[k]);
    if (newChamp && !looping() && !runIn() && !(window.ewfScreenBusy && window.ewfScreenBusy()) && !(window.ewfVideoPlaying && window.ewfVideoPlaying())
        && !visId('universalSummaryOverlay') && !document.querySelector('.ewf-tut-bubble, .ewfp-scene')) {
      st.state = 'done'; fcSave(st);
      return fcCelebrate(newChamp, h[newChamp]);
    }
    if (st.state !== 'tour') return;
    if (document.querySelector('.ewf-tut-bubble')) return;
    st.shown = st.shown || {};
    for (const step of FC_STEPS) {
      if (!st.shown[step.k] && step.test()) {
        if (typeof window.ewfShowTip === 'function' && window.ewfShowTip(step.text)) { st.shown[step.k] = 1; fcSave(st); }
        break;
      }
    }
  }
  function fcCelebrate(code, id) {
    const w = byIdW(id); const P = window.EWFP;
    if (!w || !P || !P._scene) return;
    const [belt, img] = BELTS[code];
    try { window.ewfChampSeenSync && window.ewfChampSeenSync(); } catch (e) {}   // BATCH 24: the new-champion screen won't repeat this one
    P._scene({
      bg: 'show_bg.png', title: '👑 YOUR FIRST EVER EWF CHAMPION!', titleBg: 'linear-gradient(180deg,#ffd700,#7a5a00)',
      center: w,
      // the belt held up proudly in front of the new champ (Batch 17: the pedestal background looked odd)
      objects: [{ src: img, style: 'left: 50%; bottom: 14%; height: 21%; transform: translateX(-50%); z-index: 6; filter: drop-shadow(0 0 26px rgba(255,215,0,.85));', cls: 'still' }],
      text: `<b>Bret:</b> "History, GM! <b>${w.name}</b> is the first ever <b>${belt.replace(/ship$/, '').toUpperCase()}</b>! Remember this day... and get that belt on the figure!" <b style="color:#00e676;">+200 XP</b>`,
      buttons: [{ label: 'WHAT A MOMENT! ➔', cls: 'gold', fn: () => { try { P._closeScene(); } catch (e) {} } }]
    });
    try { P._sfx('victory.mp3', 0.8); P._flash(); } catch (e) {}
    // BATCH 24 (Nicko): the belt goes round the waist, about two thirds of the way down the superstar's picture
    try {
      const sc = document.querySelector('.ewfp-scene'), stg = sc && sc.querySelector('.ewfp-stage');
      const pz = stg && stg.querySelector('.ewfp-pose.center'), bt = stg && stg.querySelector('.ewfp-obj');
      const place = () => {
        if (!pz || !bt || !pz.naturalHeight) return;
        const sr = stg.getBoundingClientRect(), r = pz.getBoundingClientRect();
        const fit = (window.ewfBeltFit && window.ewfBeltFit(w.id)) || { y: 0.68 };
        const d = window.ewfDrawn ? window.ewfDrawn(pz) : { left: r.left, top: r.top, width: r.width, height: r.height };   // BATCH 28: where it's really drawn
        const pw = d.width;
        const waist = d.top - sr.top + d.height * fit.y;
        if (fit.s) bt.style.height = (21 * fit.s) + '%';   // BATCH 27: some superstars get a bigger belt
        bt.style.bottom = Math.max(0, sr.height - waist - bt.getBoundingClientRect().height / 2) + 'px';
        bt.style.marginLeft = ((d.left - sr.left + d.width / 2 - sr.width / 2) + (fit.x || 0) * pw) + 'px';
      };
      if (pz) { if (pz.complete) setTimeout(place, 50); else pz.addEventListener('load', () => setTimeout(place, 50)); }
      setTimeout(place, 900);
    } catch (e) {}
    // gold spotlight and confetti
    try {
      const stage = document.querySelector('.ewfp-scene .ewfp-stage');
      if (stage) {
        const glow = document.createElement('div');
        glow.style.cssText = 'position:absolute; inset:0; pointer-events:none; z-index:1; background: radial-gradient(ellipse at 50% 45%, rgba(255,215,0,.35), rgba(0,0,0,0) 55%);';
        stage.appendChild(glow);
        for (let i = 0; i < 40; i++) {
          const c = document.createElement('div');
          const size = 6 + Math.random() * 8;
          c.style.cssText = `position:absolute; top:-5%; left:${Math.random() * 100}%; width:${size}px; height:${size * 1.6}px; background:${['#ffd700', '#fff3b0', '#ffb300', '#ffffff'][i % 4]}; z-index:7; pointer-events:none; opacity:.9; border-radius:2px;`;
          stage.appendChild(c);
          c.animate([{ transform: 'translateY(0) rotate(0deg)' }, { transform: `translateY(${110 + Math.random() * 20}vh) rotate(${720 * (Math.random() < .5 ? -1 : 1)}deg)` }],
            { duration: 3500 + Math.random() * 3000, delay: Math.random() * 2500, iterations: Infinity, easing: 'linear' });
        }
      }
    } catch (e) {}
    try { if (typeof addXP === 'function') addXP(200, 'First ever champion'); } catch (e) {}
    histLog(`👑 FIRST EVER CHAMPION: ${w.name.toUpperCase()} won the ${belt.toUpperCase()}!`, 'title-change');
  }
  function wrapFirstChamp() {
    const orig = window.closeUnlockShowcase;
    if (typeof orig === 'function' && !orig.__b16) {
      const w = function (...a) {
        const tier = window.activeShowcaseTier;
        const r = orig.apply(this, a);
        try {
          if (tier && tier.unlockType === 'titles' && !fcLoad()) {
            const h = holders();
            fcSave({ state: 'offered', before: { whc: h.whc || null, ic: h.ic || null, hardcore: h.hardcore || null, tag1: h.tag1 || null } });
            // wait until nothing else is up, and check again right before showing (a storyline
            // waiting for the unlock to finish could slip in during the short delay)
            const started = Date.now();
            const go = () => {
              const busy = (window.ewfScreenBusy && window.ewfScreenBusy()) || (window.ewfUnlockBusy && window.ewfUnlockBusy()) || (window.ewfVideoPlaying && window.ewfVideoPlaying());
              if (busy && Date.now() - started < 300000) return setTimeout(go, 700);
              fcOffer(false);
            };
            setTimeout(go, 1200);
          }
        } catch (e) {}
        return r;
      };
      w.__b16 = true;
      window.closeUnlockShowcase = w;
      try { closeUnlockShowcase = w; } catch (e) {}
    }
    const open = window.openMatchEngine;
    if (typeof open === 'function' && !open.__b16) {
      const w = function (...a) {
        const r = open.apply(this, a);
        try {
          const st = fcLoad();
          if (st && st.state === 'later' && !window.activeShowSession && !Object.keys(BELTS).some(k => holders()[k])) {
            st.state = 'reminded'; fcSave(st);
            setTimeout(() => { try { if (typeof closeVideoModal === 'function') closeVideoModal(); } catch (e) {} fcOffer(true); }, 300);
          }
        } catch (e) {}
        return r;
      };
      w.__b16 = true;
      window.openMatchEngine = w;
      try { openMatchEngine = w; } catch (e) {}
    }
    setInterval(() => { try { fcPoll(); } catch (e) {} }, 900);
  }
  window.ewfFirstChampOffer = fcOffer;
  window.ewfFirstChampCelebrateTest = (code, id) => fcCelebrate(code, id);

  /* ==========================================================================
     6. NEW TROPHY FOR THE CABINET (item 19)
     A newly won trophy now gets its own moment (once), and the GM's trophies go straight into the
     Hall of Fame ceremony. The chip on the card is still there to replay it.
     ========================================================================== */
  const TROPHIES = [
    { n: 1, key: 'grand_slam', title: 'THE GRAND SLAM', who: m => m.grand_slam && m.grand_slam.holder },
    { n: 2, key: 'heist_century', title: 'HEIST OF THE CENTURY', who: m => m.heist_century && m.heist_century.holder },
    { n: 3, key: 'iron_man', title: 'THE IRON MAN', who: m => m.iron_man && m.iron_man.holder },
    { n: 4, key: 'the_streak', title: 'THE STREAK', who: m => m.the_streak && m.the_streak.holder },
    { n: 5, key: 'five_star_general', title: 'FIVE-STAR GENERAL', gm: true },
    { n: 6, key: 'slayer_giants', title: 'SLAYER OF GIANTS', who: m => m.slayer_giants && m.slayer_giants.holder },
    { n: 7, key: 'tag_team_kings', title: 'TAG TEAM KINGS', gm: true },
    { n: 8, key: 'fan_favourite', title: 'FAN FAVOURITE', who: m => m.fan_favourite && m.fan_favourite.firstWrestler },
    { n: 9, key: 'tag_historian', title: 'HALL OF FAME TAG HISTORIAN', gm: true }
  ];
  const TR_KEY = 'ewf_trophies_seen';
  function earnedTrophies() {
    let m = {};
    try { m = (typeof getMilestones === 'function' ? getMilestones() : {}) || {}; } catch (e) {}
    const out = TROPHIES.filter(t => {
      if (t.key === 'tag_historian') { try { return (JSON.parse(localStorage.getItem('ewf_legends_reunited') || '[]') || []).length >= 5; } catch (e) { return false; } }
      if (t.key === 'five_star_general') { try { return !!(m.five_star_general && m.five_star_general.unlocked) && getHistory().filter(ewfIsClassic33).length >= 10; } catch (e) { return false; } }
      return !!(m[t.key] && m[t.key].unlocked);
    });
    return { m, out };
  }
  function trophyPoll() {
    if (looping() || runIn()) return;
    if ((window.ewfScreenBusy && window.ewfScreenBusy()) || (window.ewfVideoPlaying && window.ewfVideoPlaying())) return;
    if (visId('universalSummaryOverlay') || document.querySelector('.ewf-tut-bubble, .ewfp-scene') || document.getElementById('ewfTrophy16')) return;
    const ach = document.getElementById('achievementPopup'); if (ach && ach.classList.contains('show')) return;
    const { m, out } = earnedTrophies();
    let seen = null;
    try { seen = JSON.parse(localStorage.getItem(TR_KEY) || 'null'); } catch (e) {}
    if (!Array.isArray(seen)) { try { localStorage.setItem(TR_KEY, JSON.stringify(out.map(t => t.key))); } catch (e) {} return; } // existing saves: no flood
    const fresh = out.find(t => !seen.includes(t.key));
    if (!fresh) return;
    seen.push(fresh.key);
    try { localStorage.setItem(TR_KEY, JSON.stringify(seen)); } catch (e) {}
    showTrophy(fresh, fresh.who ? byIdW(fresh.who(m)) : null);
  }
  function showTrophy(t, w) {
    ensureStyles();
    const ov = document.createElement('div');
    ov.id = 'ewfTrophy16';
    ov.className = 'ewf16-trophy';
    const whoName = t.gm ? 'GENERAL MANAGER ELLIS' : (w ? w.name.toUpperCase() : '');
    const whoImg = t.gm ? (typeof getGmEllisAvatarSrc === 'function' ? getGmEllisAvatarSrc() : 'ellis_avatar.png') : (w ? w.image : '');
    ov.innerHTML = `<div class="card"><div class="lbl">🏆 NEW TROPHY FOR THE CABINET!</div>
      <img class="tr" src="trophy_${t.n}.png" onerror="this.src='logo_notext.png'">
      <h2>${t.title}</h2>
      ${whoName ? `<div class="who"><img src="${whoImg}" onerror="this.style.display='none'"><span>${whoName}</span></div>` : ''}
      <button type="button">${t.gm ? '🏛️ TO THE HALL OF FAME ➔' : (w && window.ewfTrophyCeremony ? '🏆 TO THE TROPHY CEREMONY ➔' : 'AWESOME! ➔')}</button></div>`;
    ov.querySelector('button').onclick = () => {
      ov.remove();
      if (t.gm && typeof window.launchHofCeremony === 'function') { try { window.launchHofCeremony('gm-ellis', t.title); } catch (e) {} }
      else if (w && typeof window.ewfTrophyCeremony === 'function') { try { window.ewfTrophyCeremony(w.id, t.n); } catch (e) {} }   // BATCH 25
      else { try { if (typeof resumeBGM === 'function') resumeBGM(); } catch (e) {} }
    };
    document.body.appendChild(ov);
    try { const a = new Audio('hof_fanfare.mp3'); a.volume = 0.8; a.play().catch(() => {}); } catch (e) {}
    histLog(`🏆 NEW TROPHY: ${t.title}${whoName ? ' for ' + whoName : ''}!`, 'title-change');
  }
  window.ewfTrophyTest = n => showTrophy(TROPHIES.find(t => t.n === n), byIdW('default-therock'));

  /* ==========================================================================
     7. DAD TOOLS: TEST TEASES (Batch 17) - arms the Undertaker gong or Kane video for the next match
     ========================================================================== */
  function addTeaseButton() {
    const row = document.getElementById('ewfDadToolsRow');
    if (!row || row.querySelector('#ewfDadTease')) return;
    const btn = document.createElement('button');
    btn.type = 'button'; btn.id = 'ewfDadTease'; btn.textContent = '🔔 TEST TEASES';
    btn.onclick = () => {
      const go = () => {
        const P = window.EWFP;
        if (!P || !P._scene) return;
        if (typeof window.closeGMOffice === 'function') window.closeGMOffice();
        const arm = (kind, label) => { try { localStorage.setItem('ewf_test_tease', kind); } catch (e) {} try { P._closeScene(); } catch (e) {}
          try { window.ewfToast && window.ewfToast(`${label} is ready! Start any match: it happens about 8 seconds after the bell.`, 5000); } catch (e) {} };
        P._scene({
          bg: 'gm_office_bg.png', title: '🔔 TEST TEASES', titleBg: 'linear-gradient(180deg,#4a148c,#120024)', comm: false,
          text: `Pick one and it plays in the <b>next match</b>, about 8 seconds after the bell. (Ellis gets these on his own just before Undertaker, Kane and Shawn Michaels unlock, and the first two when they're injured.)`,
          buttons: [
            { label: '🔔 UNDERTAKER GONG', cls: 'blue', fn: () => arm('gong', '🔔 The Undertaker gong') },
            { label: '🔥 KANE VIDEO', cls: 'red', fn: () => arm('kane', '🔥 The Kane tease') },
            { label: '💚 DX: ARE YOU READY?', cls: 'blue', fn: () => arm('dx', '💚 The short DX tease') },
            { label: '💚 DX: FULL BUILD-UP', cls: 'blue', fn: () => arm('dx2', '💚 The long DX tease') },
            { label: '✋ CANCEL', cls: '', fn: () => { try { localStorage.removeItem('ewf_test_tease'); P._closeScene(); } catch (e) {} } }
          ]
        });
      };
      if (window.EWFP && typeof EWFP.pinPad === 'function') EWFP.pinPad({ title: '🔔 TEST TEASES', text: 'Set up the Undertaker gong, Kane or DX tease for the next match.', cancelLabel: '✋ CANCEL' }, go);
      else go();
    };
    row.appendChild(btn);
  }
  function wrapOfficeTease() {
    const orig = window.openGMOffice;
    if (typeof orig !== 'function' || orig.__b17) return;
    const w = function (...a) { const r = orig.apply(this, a); try { addTeaseButton(); } catch (e) {} try { addIntroReplayButton(); } catch (e) {} return r; };
    w.__b17 = true;
    window.openGMOffice = w;
    try { openGMOffice = w; } catch (e) {}
  }

  /* ==========================================================================
     8. CUTSCENE TIDY (Batch 17 design review): in the older full-screen cutscenes the superstar
        poses are cut off at the legs. The name plate now sits directly under each pose, the same
        width, like a floor, so the cut-off edge looks deliberate, and the poses are a bit bigger.
     ========================================================================== */
  const OLD_CUTSCENES = ['hospitalEscapeCutsceneModal', 'boardroomDecreeCutsceneModal', 'careerContractCutsceneModal', 'limoSummitCutsceneModal',
    'mediaScrumCutsceneModal', 'feudSettlementModal'];
  function groundPoses() {
    OLD_CUTSCENES.forEach(id => {
      const modal = document.getElementById(id);
      if (!modal || getComputedStyle(modal).display === 'none') return;
      modal.querySelectorAll('img').forEach(img => {
        if (!/_pose|pose\.png/i.test(img.getAttribute('src') || '') || !img.complete || !img.naturalHeight) return;
        const plate = img.nextElementSibling;
        if (!plate || plate.tagName !== 'DIV') return;
        // Nicko's idea: the name plate sits right under the pose like a floor, hiding where the legs are cut off
        if (img.dataset.ewfFramed !== '1') {
          img.dataset.ewfFramed = '1';
          img.style.maxHeight = '92%';
          img.style.marginBottom = '0';
          img.style.display = 'block';
          img.style.position = 'relative';
          img.style.zIndex = '4';
          plate.style.marginTop = '0';
          plate.style.position = 'relative';
          plate.style.zIndex = '5';
          plate.style.boxSizing = 'border-box';
          plate.style.textAlign = 'center';
          plate.style.borderTopWidth = '4px';
          plate.style.boxShadow = '0 -6px 18px rgba(0,0,0,.65), 0 6px 18px rgba(0,0,0,.8)';
          plate.style.whiteSpace = 'nowrap';
        }
        const w = Math.round(img.getBoundingClientRect().width);
        if (w > 40 && plate.style.width !== w + 'px') { plate.style.width = w + 'px'; delete plate.dataset.ewfFit; }
        // BATCH 24 (Nicko): a long plate ("STONE COLD (CLEARED FOR WAR)") spilled out of a narrow pose's plate.
        // Shrink the text to fit, and if it still doesn't, let it go onto two lines.
        if (w > 40 && (plate.dataset.ewfFit !== String(w) || plate.scrollWidth > plate.clientWidth + 1)) {   // re-checks if the font arrives late
          plate.dataset.ewfFit = String(w);
          if (!plate.dataset.ewfFs) plate.dataset.ewfFs = String(parseFloat(getComputedStyle(plate).fontSize) || 16);
          let fs = parseFloat(plate.dataset.ewfFs);
          const minFs = Math.max(11, fs * 0.72);
          plate.style.whiteSpace = 'nowrap'; plate.style.fontSize = fs + 'px';
          while (plate.scrollWidth > plate.clientWidth + 1 && fs > minFs) { fs -= 1; plate.style.fontSize = fs + 'px'; }
          if (plate.scrollWidth > plate.clientWidth + 1) { plate.style.whiteSpace = 'normal'; plate.style.lineHeight = '1.2'; }
        }
      });
    });
  }
  window.ewfGroundPoses = groundPoses;

  /* ==========================================================================
     9. SCENE POLISH (Batch 17): name plates as a "floor" under poses on the
        Blood Feud, coronations and Slambulance screens
     ========================================================================== */
  function scenePolishStyles() {
    if (document.getElementById('ewf17SceneStyles')) return;
    const st = document.createElement('style');
    st.id = 'ewf17SceneStyles';
    st.textContent = `
      .ewf17-podium { display: inline-block; vertical-align: bottom; position: relative; }
      .ewf17-podium > img { display: block; height: clamp(170px, 36vh, 330px); width: auto; max-width: 42vw; object-fit: contain; margin: 0 auto; position: relative; z-index: 2; }
      .ewf17-podium > img.ewf17-head { height: clamp(120px, 24vh, 190px); border: 3px solid currentColor; object-fit: cover; }
      .ewf17-plate { display: block; width: 0; min-width: 100%; box-sizing: border-box; position: relative; z-index: 3; font-family: 'Russo One', sans-serif; text-transform: uppercase; text-align: center; color: #fff; font-size: clamp(.85rem, 2vw, 1.15rem); line-height: 1.15; padding: 7px 8px; border: 2px solid currentColor; border-top-width: 4px; background: linear-gradient(180deg, rgba(40,30,10,.95), rgba(8,6,2,.98)); box-shadow: 0 -6px 18px rgba(0,0,0,.65), 0 6px 18px rgba(0,0,0,.8); }
      .ewf17-plate.red { background: linear-gradient(180deg, rgba(60,0,8,.95), rgba(12,0,2,.98)); }
      .ewf17-plate small { display: block; font-size: .62em; letter-spacing: 1px; opacity: .85; margin-top: 2px; }
      .coronation-overlay.ewf17-polished > img:first-child { max-height: clamp(70px, 13vh, 120px) !important; margin: 0 0 6px 0 !important; }
      .coronation-overlay.ewf17-polished > h1 { margin: 2px 0 4px 0 !important; line-height: 1.05; font-size: clamp(1.8rem, 4.4vw, 3.2rem) !important; text-shadow: 0 0 24px currentColor, 0 4px 10px #000 !important; }
      .coronation-overlay.ewf17-polished .vs-container { margin: 6px 0 14px 0 !important; }
      #bloodFeudOverlay .feud-combatant-img { max-height: clamp(190px, 40vh, 340px) !important; max-width: 30vw !important; display: block; }
      #bloodFeudOverlay .feud-combatant-name { margin-top: 0 !important; box-sizing: border-box; text-align: center; padding: 7px 10px; border: 2px solid #ff1a35; border-top-width: 4px; background: linear-gradient(180deg, rgba(60,0,8,.95), rgba(12,0,2,.98)); box-shadow: 0 -6px 18px rgba(0,0,0,.65), 0 6px 18px rgba(0,0,0,.8); white-space: nowrap; position: relative; z-index: 3; }
      #slambulanceEvacModal .ewf17-evac-row { display: flex; align-items: flex-end; justify-content: center; gap: 18px; margin: 8px 0 14px; flex-wrap: wrap; }
      #slambulanceEvacModal .ewf17-evac-row > * { flex: 0 0 auto; width: auto !important; }
      #slambulanceEvacModal .ewf17-evac-row > img { max-height: clamp(150px, 30vh, 240px) !important; margin: 0 !important; }
      #slambulanceEvacModal .ewf17-podium > img { height: clamp(150px, 30vh, 240px); filter: grayscale(.7) brightness(.65) drop-shadow(0 0 16px rgba(255,0,0,.6)); }
    `;
    document.head.appendChild(st);
  }

  function poseFor(w) {
    let p = null;
    try { p = (typeof getWrestlerPosePath === 'function') ? getWrestlerPosePath(w) : null; } catch (e) {}
    return p || (w && w.image) || 'logo_notext.png';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  // Pose with a plate under it. Falls back to the square headshot if there's no pose art.
  function podiumHTML(w, colour, opts) {
    opts = opts || {};
    const head = esc(w.image || 'logo_notext.png');
    return `<div class="ewf17-podium" style="color:${colour};">
      <img src="${esc(poseFor(w))}" alt="${esc(w.name)}" style="filter: drop-shadow(0 0 22px ${colour}) drop-shadow(0 10px 14px #000);"
        onerror="if(!this.dataset.f){this.dataset.f=1;this.classList.add('ewf17-head');this.src='${head}';}">
      <div class="ewf17-plate${opts.red ? ' red' : ''}">${esc(w.name)}${opts.sub ? `<small>${esc(opts.sub)}</small>` : ''}</div>
    </div>`;
  }

  function wrapCoronation(fnName, cardId, overlayId, colour, sub, bg) {
    const orig = window[fnName];
    if (typeof orig !== 'function' || orig.__b17) return;
    const w = function (winner) {
      const r = orig.apply(this, arguments);
      try {
        const ov = document.getElementById(overlayId);
        const card = document.getElementById(cardId);
        if (ov) {
          // don't let it get parked inside a hidden video modal (KOTR did this)
          const par = ov.parentElement;
          if (par && par !== document.body && par.id === 'videoModal' && getComputedStyle(par).display === 'none' && !document.fullscreenElement) document.body.appendChild(ov);
          ov.classList.add('ewf17-polished');
          if (bg) ov.style.setProperty('background', `linear-gradient(rgba(8,2,15,.55), rgba(8,2,15,.8)), url('${bg}') center/cover no-repeat`, 'important');
        }
        if (card && winner) card.innerHTML = podiumHTML(winner, colour, { sub });
      } catch (e) {}
      return r;
    };
    w.__b17 = true;
    window[fnName] = w;
    try { eval(fnName + ' = w'); } catch (e) {}
  }

  function wrapSlambulance() {
    const orig = window.triggerSlambulanceEvacuation;
    if (typeof orig !== 'function' || orig.__b17) return;
    const w = function (loser, isMajor) {
      const r = orig.apply(this, arguments);
      try {
        const modal = document.getElementById('slambulanceEvacModal');
        const card = document.getElementById('slambulanceVictimCard');
        if (modal && card && loser) {
          const mc = modal.querySelector('.modal-content');
          if (mc) mc.style.setProperty('max-width', '780px', 'important');
          let row = modal.querySelector('.ewf17-evac-row');
          if (!row) {
            row = document.createElement('div');
            row.className = 'ewf17-evac-row';
            const amb = modal.querySelector('img[src*="slambulance_win"]');
            card.parentNode.insertBefore(row, card);
            if (amb) row.appendChild(amb);
            row.appendChild(card);
            card.style.margin = '0';
          }
          card.innerHTML = podiumHTML(loser, '#ff2a2a', { red: true, sub: isMajor ? 'CRITICAL TRAUMA' : 'MINOR INJURY' });
        }
      } catch (e) {}
      return r;
    };
    w.__b17 = true;
    window.triggerSlambulanceEvacuation = w;
  }

  // Blood Feud: name sits directly under the pose as a red plate, same width as the pose
  const PLATE_PAIRS = [
    ['bloodFeudOverlay', 'feudLeftImg', 'feudLeftName'], ['bloodFeudOverlay', 'feudRightImg', 'feudRightName'],
    ['contractSigningModal', 'contractChampImg', 'contractChampName'], ['contractSigningModal', 'contractChallengerImg', 'contractChallengerName']
  ];
  function feudPlates() {
    PLATE_PAIRS.forEach(([ovId, imgId, plateId]) => {
      const ov = document.getElementById(ovId);
      if (!ov || getComputedStyle(ov).display === 'none') return;
      const img = document.getElementById(imgId);
      const plate = document.getElementById(plateId);
      if (!img || !plate || !img.complete || !img.naturalHeight) return;
      const wd = Math.round(img.getBoundingClientRect().width);
      if (wd > 40 && plate.style.width !== wd + 'px') {
        plate.style.width = wd + 'px';
        plate.style.boxSizing = 'border-box';
        plate.style.textAlign = 'center';
      }
    });
  }

  function scenePolish() {
    scenePolishStyles();
    wrapCoronation('showMitbCoronationOverlay', 'mitbCoronationWrestlerCard', 'mitbCoronationOverlay', '#ffd700', 'MONEY IN THE BANK WINNER', 'mitb_bg.png');
    wrapCoronation('showRumbleCoronationOverlay', 'rumbleCoronationWrestlerCard', 'rumbleCoronationOverlay', '#ff3333', 'ROYAL RUMBLE WINNER', null);
    wrapCoronation('showKotrCoronationOverlay', 'kotrCoronationWrestlerCard', 'kotrCoronationOverlay', '#ffd700', 'KING OF THE RING', 'kotr_bg.png');
    wrapSlambulance();
    setInterval(() => { try { feudPlates(); } catch (e) {} }, 400);
  }

  /* ==========================================================================
     10. INTRO VIDEO (Batch 17): plays full screen straight after Ellis taps GET STARTED on the
         Christmas welcome, then Bret carries on. Also replayable from DAD TOOLS.
     ========================================================================== */
  const INTRO_SRC = 'intro_video.mp4';
  function playIntroVideo(done) {
    let finished = false;
    const finish = () => {
      if (finished) return; finished = true;
      try { v.pause(); } catch (e) {}
      ov.style.transition = 'opacity .5s'; ov.style.opacity = '0';
      setTimeout(() => { ov.remove(); try { if (typeof resumeBGM === 'function') resumeBGM(); } catch (e) {} if (typeof done === 'function') done(); }, 500);
    };
    try { if (typeof stopBGMForAction === 'function') stopBGMForAction(); } catch (e) {}
    const old = document.getElementById('ewfIntroVideo'); if (old) old.remove();
    const ov = document.createElement('div');
    ov.id = 'ewfIntroVideo';
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:#000;display:flex;align-items:center;justify-content:center;';
    ov.innerHTML = `
      <video playsinline preload="auto" style="width:100%;height:100%;object-fit:contain;background:#000;"></video>
      <button type="button" class="ewf17-skip" style="position:absolute;right:22px;bottom:22px;font-family:'Russo One',sans-serif;font-size:1rem;padding:10px 22px;background:rgba(0,0,0,.6);color:#fff;border:2px solid #fff;cursor:pointer;opacity:0;transition:opacity .4s;z-index:2;">SKIP ⏭</button>
      <button type="button" class="ewf17-tap" style="display:none;position:absolute;font-family:'Russo One',sans-serif;font-size:1.6rem;padding:18px 40px;background:linear-gradient(180deg,#ffe066,#d4af37 55%,#b8860b);color:#000;border:3px solid #fff;cursor:pointer;z-index:2;">▶ PLAY</button>`;
    (document.fullscreenElement || document.webkitFullscreenElement || document.body).appendChild(ov);
    const v = ov.querySelector('video');
    const skip = ov.querySelector('.ewf17-skip');
    const tap = ov.querySelector('.ewf17-tap');
    v.src = INTRO_SRC;
    v.volume = 1;
    v.addEventListener('ended', finish);
    v.addEventListener('error', finish);
    skip.onclick = finish;
    setTimeout(() => { skip.style.opacity = '1'; }, 1500);
    const start = () => {
      const pr = v.play();
      if (pr && pr.catch) pr.catch(() => { tap.style.display = 'block'; });
    };
    tap.onclick = () => { tap.style.display = 'none'; start(); };
    start();
    // if it never gets going (no file / very slow connection) don't leave Ellis on a black screen
    setTimeout(() => { if (!finished && v.currentTime === 0 && v.readyState < 2 && tap.style.display === 'none') finish(); }, 12000);
  }
  window.ewfPlayIntroVideo = playIntroVideo;

  function addIntroReplayButton() {
    const row = document.getElementById('ewfDadToolsRow');
    if (!row || row.querySelector('#ewfDadIntro')) return;
    const btn = document.createElement('button');
    btn.type = 'button'; btn.id = 'ewfDadIntro'; btn.textContent = '🎬 INTRO VIDEO';
    btn.onclick = () => {
      if (typeof window.closeGMOffice === 'function') window.closeGMOffice();
      playIntroVideo(null);
    };
    row.appendChild(btn);
  }
  function introBusyHook() {
    const orig = window.ewfVideoPlaying;
    if (typeof orig !== 'function' || orig.__b17) return;
    const w = function () { return !!document.getElementById('ewfIntroVideo') || orig.apply(this, arguments); };
    w.__b17 = true;
    window.ewfVideoPlaying = w;
  }

  /* ==========================================================================
     INIT
     ========================================================================== */
  function init() {
    ensureStyles();
    load(); // migrate the old single slot straight away
    wrapBookShow();
    ['sanctionStorylineForNextBroadcast', 'sanctionBloodFeudForNextBroadcast', 'executeCareerContractSanction', 'resolveCommentaryRedemptionChoice'].forEach(guard);
    setInterval(() => { try { relabelSaveButtons(); } catch (e) {} }, 700);
    migrateHardcore();
    probeLogo('Hardcore Match', 'hardcorematch.png');
    probeLogo(ELIM, 'elimination_match.png');
    try { if (!matchTypeLogos[ELIM]) matchTypeLogos[ELIM] = 'survivor_logo.png'; } catch (e) {}
    matchStyles();
    wrapPostProcess();
    wrapCutsceneQueue();
    wrapStartEntrances();
    wrapWinnerList();
    wrapPads();
    watchBanners();
    wrapGridIcons();
    wrapFirstChamp();
    wrapOfficeTease();
    setInterval(() => { try { groundPoses(); } catch (e) {} }, 400);
    setInterval(() => { try { trophyPoll(); } catch (e) {} }, 2000);
    setInterval(() => { try { bookingsBackPoll(); } catch (e) {} }, 1000);   // BATCH 27
    try { tidyCardIcons(); } catch (e) {}
    wrapStopwatch();
    wrapLive();
    wrapSimTease();
    wrapTick16();
    try { scenePolish(); } catch (e) {}
    try { introBusyHook(); } catch (e) {}
    if (typeof window.ewf16Init === 'function') window.ewf16Init();
  }
  window.EWF16 = { load, save, priority, BK_CAP };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(init, 0));
  else setTimeout(init, 0);
})();

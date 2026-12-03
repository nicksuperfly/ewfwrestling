/* ============================================================================
   BATCH 22 (Nicko, 3 Dec 2026)
   MATCH RULES CARD: like WWE's "5-ON-5 MATCH RULES" screen. Plays after the match card, before the
   entrances, the first 3 times each match type comes up. After that it's behind a 📜 RULES button
   on the match card. Coloured by the show hosting the match, with the show's highlights picture
   underneath (left aligned), torn edges, camera-viewfinder marks and a big faded word at the bottom.
   ========================================================================== */
(function () {
  if (window.__b22) return;
  window.__b22 = true;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const SEEN_KEY = 'ewf_rules_seen';
  const AUTO_TIMES = Infinity; // Nicko, 3 Dec: every match (was the first 3 times per match type)
  const AUTO_MS = 16000;

  /* ---------- the rules (kid-friendly, short) ---------- */
  const B = s => `<b>${s}</b>`;
  const RULES = {
    'Normal Match': { word: 'NORMAL', lines: [`WIN BY ${B('PINFALL')} (1, 2, 3!) OR ${B('SUBMISSION')} (TAP OUT!)`, `${B('NO CHEATING')}: WEAPONS OR LOW BLOWS MEAN A ${B('DISQUALIFICATION')}`, `STAY OUT OF THE RING FOR A ${B('10 COUNT')} AND YOU LOSE`], pad: 'PAD 3 = 1, 2, 3! &nbsp;•&nbsp; PAD 6 = TAP OUT!' },
    'Ladder Match': { word: 'LADDER', lines: [`A ${B('PRIZE HANGS HIGH')} ABOVE THE RING`, `${B('CLIMB THE LADDER')} AND GRAB IT TO WIN`, `${B('NO PINFALLS')}, NO SUBMISSIONS, NO COUNT-OUTS`], pad: 'PAD 11 = REACH FOR IT &nbsp;•&nbsp; PAD 12 = GOT IT, THEY WIN!' },
    'TLC Match': { word: 'TLC', lines: [`${B('TABLES, LADDERS AND CHAIRS')} ARE ALL ALLOWED`, `${B('CLIMB THE LADDER')} AND GRAB THE PRIZE TO WIN`, `${B('NO DISQUALIFICATIONS')}: ANYTHING GOES!`], pad: 'PAD 11 = REACH FOR IT &nbsp;•&nbsp; PAD 12 = GOT IT! &nbsp;•&nbsp; PAD 13 = TABLE SMASH' },
    'Tables Match': { word: 'TABLES', lines: [`PUT YOUR OPPONENT ${B('THROUGH A TABLE')} TO WIN`, `${B('THE TABLE MUST BREAK')}!`, `PINFALLS AND SUBMISSIONS ${B("DON'T COUNT")}`], pad: 'PAD 13 = THROUGH THE TABLE, THEY WIN!' },
    'Steel Cage Match': { word: 'CAGE', lines: [`THE RING IS SURROUNDED BY A ${B('STEEL CAGE')}`, `WIN BY ${B('PINFALL')}, ${B('SUBMISSION')} OR ${B('ESCAPING THE CAGE')}`, `ESCAPE ${B('OVER THE TOP')} OR ${B('OUT OF THE DOOR')}`], pad: 'PAD 15 = ESCAPE THE CAGE? &nbsp;•&nbsp; PAD 16 = CAGE SLAM' },
    'Hardcore Match': { word: 'HARDCORE', lines: [`${B('NO RULES')}: WEAPONS ARE ALLOWED!`, `${B('NO DISQUALIFICATIONS')} AND ${B('NO COUNT-OUTS')}`, `WIN BY ${B('PINFALL')} OR ${B('SUBMISSION')}`], pad: 'PAD 14 = CHAIR SHOT &nbsp;•&nbsp; PAD 3 = 1, 2, 3!' },
    'No Disqualification': { word: 'NO DQ', lines: [`${B('NOTHING')} GETS YOU DISQUALIFIED`, `WEAPONS AND OUTSIDE HELP ARE ${B('ALLOWED')}`, `WIN BY ${B('PINFALL')} OR ${B('SUBMISSION')}`], pad: 'PAD 14 = CHAIR SHOT &nbsp;•&nbsp; PAD 3 = 1, 2, 3!' },
    'Ambulance Match': { word: 'AMBULANCE', lines: [`GET YOUR OPPONENT ${B('INTO THE AMBULANCE')}`, `${B('SHUT THE DOORS')} TO WIN!`, `${B('NO DISQUALIFICATIONS')}: ANYTHING GOES`], pad: 'DOORS SHUT? TAP THE WINNER ON SCREEN!' },
    'Submission Match': { word: 'SUBMISSION', lines: [`THE ONLY WAY TO WIN IS to make them ${B('TAP OUT')}`.toUpperCase(), `${B("PINFALLS DON'T COUNT")}`, `GRAB THE ROPES FOR A ${B('ROPE BREAK')}`], pad: 'PAD 5 = SUBMISSION &nbsp;•&nbsp; PAD 6 = TAP OUT! &nbsp;•&nbsp; PAD 7 = ROPE BREAK' },
    'Last Man Standing': { word: 'STANDING', lines: [`${B('KNOCK YOUR OPPONENT DOWN')}`, `THE REFEREE ${B('COUNTS TO 10')}`, `CAN'T STAND UP BEFORE 10? ${B('YOU LOSE!')}`, `${B('NO PINFALLS')}, NO DISQUALIFICATIONS`], pad: 'STILL DOWN AT 10? TAP THE WINNER ON SCREEN!' },
    'Falls Count Anywhere': { word: 'ANYWHERE', lines: [`A PINFALL OR SUBMISSION ${B('COUNTS ANYWHERE')} IN THE ARENA`, `BACKSTAGE, IN THE CROWD, ${B('EVEN THE CAR PARK!')}`, `${B('NO DISQUALIFICATIONS')}`], pad: 'PAD 3 = 1, 2, 3! &nbsp;•&nbsp; PAD 6 = TAP OUT!' },
    '2 out of 3 Falls': { word: '2 OF 3', lines: [`WIN ${B('2 FALLS')} TO WIN THE MATCH`, `A FALL = ${B('PINFALL')}, ${B('SUBMISSION')}, ${B('DQ')} OR ${B('COUNT-OUT')}`, `AFTER EACH FALL ${B('THE MATCH KEEPS GOING')}`], pad: 'SECOND FALL? TAP THE WINNER ON SCREEN!' },
    'Special Guest Referee': { word: 'REFEREE', lines: [`A ${B('SUPERSTAR')} IS THE REFEREE TONIGHT!`, `${B('THEIR COUNT IS FINAL')}, FAST OR SLOW...`, `WIN BY ${B('PINFALL')} OR ${B('SUBMISSION')}`], pad: 'PAD 1 = PIN ATTEMPT &nbsp;•&nbsp; PAD 3 = 1, 2, 3!' },
    'Lumberjack Match': { word: 'LUMBERJACK', lines: [`${B('SUPERSTARS SURROUND THE RING')}`, `FALL OUT AND THE LUMBERJACKS ${B('THROW YOU BACK IN')}`, `WIN BY ${B('PINFALL')} OR ${B('SUBMISSION')}`], pad: 'PAD 3 = 1, 2, 3! &nbsp;•&nbsp; PAD 6 = TAP OUT!' },
    'Elimination Match': { word: 'ELIMINATION', lines: [`${B('PINNED OR TAPPED OUT?')} YOU'RE ELIMINATED!`, `THE MATCH ${B('KEEPS GOING')} UNTIL ONE SIDE IS LEFT`, `THE ${B('LAST ONE STANDING')} WINS`], pad: 'PAD 3 OR PAD 6 = ELIMINATED!' },
    'Money in the Bank': { word: 'BANK', lines: [`THE ${B('BRIEFCASE')} HANGS HIGH ABOVE THE RING`, `${B('CLIMB THE LADDER')} AND GRAB IT TO WIN`, `THE WINNER CAN ${B('CASH IN')} FOR A TITLE MATCH ANY TIME!`], pad: 'PAD 11 = REACH FOR IT &nbsp;•&nbsp; PAD 12 = GOT IT, THEY WIN!' },
    'MITB Cash-In': { word: 'CASH IN', lines: [`THE BRIEFCASE HOLDER IS ${B('CASHING IN')}!`, `THE ${B('CHAMPION')} MUST DEFEND RIGHT NOW`, `WIN AND BECOME ${B('THE NEW CHAMPION')}`], pad: 'PAD 3 = 1, 2, 3! &nbsp;•&nbsp; PAD 6 = TAP OUT!' },
    'Royal Rumble Match': { word: 'RUMBLE', lines: [`${B('TWO SUPERSTARS START')}, A NEW ONE JOINS EVERY FEW MOMENTS`, `THROWN ${B('OVER THE TOP ROPE')}, BOTH FEET ON THE FLOOR? ${B("YOU'RE OUT!")}`, `THE ${B('LAST ONE LEFT')} WINS A WORLD TITLE SHOT`], pad: 'PAD 9 = OVER THE TOP? &nbsp;•&nbsp; PAD 10 = ELIMINATED!' },
    'King of the Ring': { word: 'KING', lines: [`A ${B('KNOCKOUT TOURNAMENT')}`, `WIN YOUR MATCH TO GO THROUGH TO ${B('THE NEXT ROUND')}`, `WIN THE FINAL AND BE ${B('CROWNED KING!')}`], pad: 'PAD 3 = 1, 2, 3! &nbsp;•&nbsp; PAD 6 = TAP OUT!' }
  };
  function typeKey(m) {
    let t = String((m && m.matchType) || 'Normal Match').replace(/\s*\(.*\)\s*$/, '').replace(/^(Triple Threat |Fatal 4-Way |Tag Team |Handicap )/i, '').trim();
    if (/Cash-In/i.test(t)) return 'MITB Cash-In';
    if (/Money in the Bank/i.test(t)) return 'Money in the Bank';
    if (/Rumble/i.test(t) || (m && m.formatKey === 'rumble')) return 'Royal Rumble Match';
    if (/King of the Ring/i.test(t)) return 'King of the Ring';
    if (/Normal/i.test(t)) return 'Normal Match';
    if (/No Disqualification|No DQ/i.test(t)) return 'No Disqualification';
    if (RULES[t]) return t;
    const k = Object.keys(RULES).find(x => x.toLowerCase() === t.toLowerCase());
    return k || 'Normal Match';
  }
  const heading = k => ({ 'Normal Match': 'NORMAL MATCH', 'MITB Cash-In': 'MITB CASH-IN', 'Royal Rumble Match': 'ROYAL RUMBLE', 'Money in the Bank': 'MONEY IN THE BANK', 'No Disqualification': 'NO DQ MATCH' }[k] || k.toUpperCase());

  /* ---------- show colours (Nicko: Raw red/black, SmackDown blue/white...) ---------- */
  const PAL = {
    raw:         { bg: '#c8102e', glow: '#ff4a5c', head: '#0b0b0b', text: '#0b0b0b', mark: '#ffffff' },
    smackdown:   { bg: '#0b3fd1', glow: '#3d7bff', head: '#ffffff', text: '#ffffff', mark: '#9fe3ff' },
    summerslam:  { bg: '#ff8f00', glow: '#ffe082', head: '#0b1a3a', text: '#0b1a3a', mark: '#ffffff' },
    survivor:    { bg: '#e65c00', glow: '#ffe6c2', head: '#7a0d0d', text: '#141414', mark: '#ff7a00' },
    backlash:    { bg: '#15204f', glow: '#2e47a8', head: '#ff4545', text: '#ffffff', mark: '#ff4545' },
    rumble:      { bg: '#161616', glow: '#4a4a4a', head: '#e0262c', text: '#ffffff', mark: '#e0262c' },
    mania:       { bg: '#0d1446', glow: '#2b3db0', head: '#ffd54a', text: '#ffffff', mark: '#ffd54a' },
    kotr:        { bg: '#3b1366', glow: '#7a3bc4', head: '#ffd54a', text: '#ffffff', mark: '#ffd54a' },
    mitb:        { bg: '#087a34', glow: '#2fd06a', head: '#ffe066', text: '#ffffff', mark: '#ffe066' },
    badblood:    { bg: '#4a0000', glow: '#9a0d0d', head: '#ff3030', text: '#ffffff', mark: '#ff3030' },
    judgmentday: { bg: '#241a16', glow: '#5b4a3c', head: '#e0202c', text: '#f3eee6', mark: '#e0202c' },
    nomercy:     { bg: '#1c1c1c', glow: '#454545', head: '#e53935', text: '#ffffff', mark: '#e53935' },
    none:        { bg: '#111111', glow: '#3a2f00', head: '#ffd700', text: '#ffffff', mark: '#ffd700' }
  };
  function lum(hex) {
    const h = String(hex || '#000').replace('#', '');
    const n = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
    const r = parseInt(n.slice(0, 2), 16) / 255, g = parseInt(n.slice(2, 4), 16) / 255, b = parseInt(n.slice(4, 6), 16) / 255;
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function mix(hex, to, t) {
    const p = x => { const h = String(x).replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
    const a = p(hex), b = p(to);
    return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }
  function paletteFor(showKey) {
    if (PAL[showKey]) return PAL[showKey];
    try {
      const th = typeof window.ewfShowTheme === 'function' && window.ewfShowTheme(showKey);
      if (th && th.primary) { // Ellis's own show: his colours
        const dark = lum(th.primary) > 0.5;
        return { bg: th.primary, glow: mix(th.primary, '#ffffff', 0.45), head: dark ? (th.secondary || '#111') : '#ffffff', text: dark ? '#111111' : '#ffffff', mark: dark ? '#111111' : '#ffffff' };
      }
    } catch (e) {}
    return PAL.none;
  }
  function bgFor(showKey) {
    if (PAL[showKey] && showKey !== 'none') return `${showKey}_highlights_bg.png`;
    return 'custom_highlights_bg.png';
  }
  function logoFor(showKey) {
    try { if (showKey && showKey !== 'none' && typeof getShowLogo === 'function') return getShowLogo(showKey); } catch (e) {}
    return 'logo_notext.png';
  }

  /* ---------- torn edges ---------- */
  function torn(seed) {
    let s = 0; for (const c of String(seed)) s = (s * 31 + c.charCodeAt(0)) % 9973;
    const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    const pts = [];
    const N = 34;
    for (let i = 0; i <= N; i++) pts.push(`${(i / N * 100).toFixed(2)}% ${(rnd() * 2.6).toFixed(2)}%`);
    for (let i = 0; i <= 14; i++) pts.push(`${(100 - rnd() * 1.4).toFixed(2)}% ${(i / 14 * 100).toFixed(2)}%`);
    for (let i = N; i >= 0; i--) pts.push(`${(i / N * 100).toFixed(2)}% ${(100 - rnd() * 3.4).toFixed(2)}%`);
    for (let i = 14; i >= 0; i--) pts.push(`${(rnd() * 1.4).toFixed(2)}% ${(i / 14 * 100).toFixed(2)}%`);
    return `polygon(${pts.join(',')})`;
  }

  function styles() {
    if ($('ewf22-styles')) return;
    const st = document.createElement('style');
    st.id = 'ewf22-styles';
    st.textContent = `
      #ewf22Rules { position: fixed; inset: 0; z-index: 2147483500; background: #000; overflow: hidden; display: flex; align-items: center; justify-content: center;
        font-family: 'Russo One', sans-serif; animation: ewf22In .35s ease-out both; }
      @keyframes ewf22In { from { opacity: 0; transform: scale(1.04); } to { opacity: 1; transform: none; } }
      #ewf22Rules.video { background: transparent; animation: ewf22InV .45s ease-out both; }
      @keyframes ewf22InV { from { opacity: 0; } to { opacity: 1; } }
      #ewf22Rules.video .bgimg, #ewf22Rules.video .bgin { display: none; }
      #ewf22Rules.video .frame { box-shadow: 0 0 0 100vmax rgba(0,0,0,.35); }
      #ewf22Rules .bgimg { position: absolute; inset: 0; background-repeat: no-repeat; background-size: cover; background-position: left center; filter: saturate(1.1); }
      #ewf22Rules .frame { position: absolute; inset: 3.2vh 2.4vw; box-shadow: 0 0 60px rgba(0,0,0,.9); }
      #ewf22Rules .panel { position: absolute; inset: 0; }
      #ewf22Rules .panel .ovl { position: absolute; inset: 0; }
      #ewf22Rules .panel .bgin { position: absolute; inset: 0; background-repeat: no-repeat; background-size: cover; background-position: left center; opacity: .22; mix-blend-mode: multiply; filter: grayscale(1) contrast(1.2); }
      #ewf22Rules .panel .burn { position: absolute; inset: 0; pointer-events: none; }
      #ewf22Rules .ghost { position: absolute; left: -2%; right: -2%; bottom: -6%; text-align: center; font-size: 22vh; line-height: 1; letter-spacing: -2px; opacity: .16; white-space: nowrap;
        transform: rotate(-3deg); text-transform: uppercase; filter: blur(.4px); }
      #ewf22Rules .mk { position: absolute; font-family: 'Inter', sans-serif; font-weight: 700; font-size: 1.7vh; letter-spacing: 1px; opacity: .85; z-index: 4; display: flex; align-items: center; gap: 4px; }
      #ewf22Rules .mk i { display: inline-block; width: 1.1vh; height: 1.1vh; }
      #ewf22Rules .mk.v { writing-mode: vertical-rl; }
      #ewf22Rules .content { position: relative; z-index: 3; width: min(86vw, 1500px); height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
      #ewf22Rules .top { display: flex; align-items: center; justify-content: center; gap: 3.5vw; margin-bottom: 4vh; }
      #ewf22Rules .top .logo { max-height: 19vh; max-width: 26vw; object-fit: contain; filter: drop-shadow(0 6px 14px rgba(0,0,0,.55)); }
      #ewf22Rules .h1 { line-height: .92; text-align: center; text-transform: uppercase; }
      #ewf22Rules .h1 .a { font-size: clamp(1.6rem, 6.4vh, 4.2rem); letter-spacing: 1px; }
      #ewf22Rules .h1 .b { font-size: clamp(3rem, 14vh, 9rem); letter-spacing: 2px; }
      #ewf22Rules ul { list-style: none; margin: 0; padding: 0; }
      #ewf22Rules li { font-family: 'Inter', sans-serif; font-weight: 700; text-transform: uppercase; font-size: clamp(.95rem, 3.6vh, 2.15rem); line-height: 1.18; margin: 0 0 2.6vh;
        letter-spacing: -.3px; opacity: 0; transform: translateY(14px) scale(.96); transition: opacity .3s, transform .3s; }
      #ewf22Rules li.on { opacity: 1; transform: none; }
      #ewf22Rules li b { font-weight: 900; }
      #ewf22Rules .pad { margin-top: 1.4vh; font-size: clamp(.8rem, 2.6vh, 1.4rem); padding: .9vh 2.2vw; letter-spacing: 1px; opacity: 0; transition: opacity .4s; }
      #ewf22Rules .pad.on { opacity: 1; }
      #ewf22Rules .go { position: absolute; z-index: 5; right: 3.4vw; bottom: 5vh; font-family: 'Russo One', sans-serif; font-size: clamp(.9rem, 2.6vh, 1.3rem); padding: 1.3vh 2.4vw;
        border: 3px solid #fff; cursor: pointer; letter-spacing: 1px; box-shadow: 0 6px 18px rgba(0,0,0,.6); }
      #ewf22Rules .bar { position: absolute; z-index: 5; left: 0; bottom: 0; height: 6px; width: 100%; transform-origin: left; }
      #ewf22Rules .bar.run { animation: ewf22Bar linear both; }
      @keyframes ewf22Bar { from { transform: scaleX(1); } to { transform: scaleX(0); } }
      .ewf22-rules-btn { position: relative; z-index: 30; margin: 14px auto 0; display: block; font-family: 'Russo One', sans-serif; font-size: .95rem; padding: 9px 22px;
        background: linear-gradient(180deg,#ffe066,#b8860b); color: #000; border: 2px solid #fff; cursor: pointer; letter-spacing: 1px; box-shadow: 0 4px 14px rgba(0,0,0,.6); }
    `;
    document.head.appendChild(st);
  }
  function host() {
    const fs = document.fullscreenElement || document.webkitFullscreenElement;
    if (fs && !/^(IFRAME|VIDEO)$/.test(fs.tagName)) return fs === document.documentElement ? document.body : fs;
    return document.body;
  }
  function slam() {
    try { const a = (typeof matchCardSlamSound !== 'undefined') ? matchCardSlamSound : new Audio('match_card_slam.mp3'); a.currentTime = 0; a.play().catch(() => {}); } catch (e) {}
  }

  let timers = [];
  function closeRules() {
    timers.forEach(clearTimeout); timers = [];
    const el = $('ewf22Rules');
    if (el) el.remove();
  }
  // show the card; done() runs when Ellis presses LET'S GO (or the timer runs out)
  function showRules(m, done, opts) {
    styles();
    closeRules();
    const k = typeKey(m);
    const r = RULES[k] || RULES['Normal Match'];
    const sk = (m && m.showKey) || (window.activeShowSession && window.activeShowSession.showKey) || 'none';
    const p = paletteFor(sk);
    const bg = bgFor(sk);
    const marks = [
      ['left:4vw; top:11vh;', 'v', '3'], ['left:4vw; top:45vh;', 'v', '555'], ['left:4vw; bottom:11vh;', 'v', '7'],
      ['right:4vw; top:11vh;', 'v', '7'], ['right:4vw; top:45vh;', 'v', '555'], ['right:4vw; bottom:11vh;', 'v', '3']
    ].map(([pos, cls, n]) => `<div class="mk ${cls}" style="${pos} color:${p.mark};"><i style="background:${p.mark}"></i>${n}<i style="background:${p.mark}"></i></div>`).join('');
    const video = !!(opts && opts.video);
    const rgba = (hex, a) => { const h = String(hex).replace('#', ''); return `rgba(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)},${a})`; };
    const el = document.createElement('div');
    el.id = 'ewf22Rules';
    if (video) el.classList.add('video');
    el.innerHTML = `
      <div class="bgimg" style="background-image:url('${bg}'), url('show_bg.png');"></div>
      <div class="frame">
        <div class="panel" style="clip-path:${torn(sk + k)};">
          <div class="ovl" style="background: radial-gradient(ellipse 62% 70% at 50% 48%, ${video ? rgba(p.glow, 0.8) : p.glow} 0%, ${video ? rgba(p.bg, 0.82) : p.bg} 62%, ${video ? rgba(mix(p.bg, '#000000', 0.55), 0.9) : mix(p.bg, '#000000', 0.55)} 100%);"></div>
          <div class="bgin" style="background-image:url('${bg}');"></div>
          <div class="burn" style="background: radial-gradient(ellipse 75% 80% at 50% 50%, transparent 55%, rgba(0,0,0,.45) 100%), linear-gradient(180deg, rgba(0,0,0,.25), transparent 14%, transparent 80%, rgba(0,0,0,.35));"></div>
          <div class="ghost" style="color:${p.head};">${esc(r.word)}</div>
        </div>
      </div>
      ${marks}
      <div class="content">
        <div class="top">
          <img class="logo" src="${esc(logoFor(sk))}" alt="" onerror="this.style.display='none'">
          <div class="h1" style="color:${p.head}; text-shadow:0 3px 0 rgba(0,0,0,.18);"><div class="a">${esc(heading(k))}</div><div class="b">RULES</div></div>
        </div>
        <ul style="color:${p.text};">${r.lines.map(l => `<li>- ${l}</li>`).join('')}</ul>
        <div class="pad" style="color:${p.bg === '#111111' ? '#000' : p.bg}; background:${p.head};">🎛️ ON THE PAD: ${r.pad}</div>
      </div>
      <button type="button" class="go" style="background:${p.head}; color:${lum(p.head) > 0.5 ? '#000' : '#fff'};">${opts && opts.back ? '◀ BACK TO THE MATCH CARD' : "LET'S GO! ➔"}</button>
      <div class="bar" style="background:${p.head};"></div>`;
    host().appendChild(el);
    let finished = false;
    const finish = () => { if (finished) return; finished = true; closeRules(); try { if (typeof done === 'function') done(); } catch (e) { console.warn(e); } };
    el.querySelector('.go').onclick = finish;
    slam();
    const lis = [...el.querySelectorAll('li')];
    lis.forEach((li, i) => timers.push(setTimeout(() => { li.classList.add('on'); slam(); }, 700 + i * 750)));
    timers.push(setTimeout(() => { const pd = el.querySelector('.pad'); if (pd) pd.classList.add('on'); }, 700 + lis.length * 750));
    if (!(opts && opts.back)) {
      const bar = el.querySelector('.bar');
      bar.style.animationDuration = AUTO_MS + 'ms'; bar.classList.add('run');
      timers.push(setTimeout(finish, AUTO_MS));
    }
    return el;
  }
  window.ewfShowMatchRules = showRules;

  /* ---------- when it plays: just before the entrances, the first 3 times per match type ---------- */
  let lastToken = null;
  function tokenOf(m) {
    let n = 0; try { n = ((getGMProfile() || {}).stats || {}).matches || 0; } catch (e) {}
    return [n, (m && m.matchType) || '', ((m && m.participants) || []).filter(Boolean).map(p => p.id).join(',')].join('|');
  }
  function shouldAuto(m) {
    if (!m || !(m.participants || []).length) return false;
    const seen = LS.get(SEEN_KEY, {}) || {};
    return (seen[typeKey(m)] || 0) < AUTO_TIMES;
  }
  function gateEntrances(name) {
    const orig = window[name];
    if (typeof orig !== 'function' || orig.__b22) return;
    const w = function () {
      const args = arguments, self = this;
      try {
        const m = typeof activeBookedMatch !== 'undefined' ? activeBookedMatch : null;
        const tok = tokenOf(m);
        if (tok === lastToken && $('ewf22Rules')) closeRules();
        if (tok !== lastToken) {
          lastToken = tok;
          if (shouldAuto(m)) {
            const seen = LS.get(SEEN_KEY, {}) || {};
            const k = typeKey(m);
            seen[k] = (seen[k] || 0) + 1;
            LS.set(SEEN_KEY, seen);
            try { if (typeof window.dismissMatchCardOverlay === 'function') window.dismissMatchCardOverlay(); } catch (e) {}
            showRules(m, () => orig.apply(self, args), { video: introPlaying() });
            return;
          }
        }
      } catch (e) { console.warn('rules card', e); }
      return orig.apply(self, args);
    };
    w.__b22 = true;
    window[name] = w;
  }
  // a 📜 RULES button on the match card, any time
  function wrapMatchCard() {
    const orig = window.launchMatchCardOverlay;
    if (typeof orig !== 'function' || orig.__b22) return;
    const w = function () {
      const r = orig.apply(this, arguments);
      try {
        styles();
        const ov = $('matchCardOverlay');
        if (ov && !ov.querySelector('.ewf22-rules-btn')) {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'ewf22-rules-btn'; b.textContent = '📜 RULES';
          b.onclick = e => { e.stopPropagation(); showRules(activeBookedMatch, null, { back: true }); };
          const col = ov.querySelector('.mc-center-col') || ov.querySelector('.mc-stage') || ov;
          col.appendChild(b);
        }
      } catch (e) {}
      return r;
    };
    w.__b22 = true;
    window.launchMatchCardOverlay = w;
  }

  function introPlaying() {
    const vis = id => { const e = $(id); return !!(e && getComputedStyle(e).display !== 'none'); };
    return vis('skipIntroOverlayBtn') && vis('videoModal');
  }
  let cardWasUp = false;
  function watchCard() {
    const mc = $('matchCardOverlay');
    const up = !!(mc && getComputedStyle(mc).display !== 'none');
    if (cardWasUp && !up && !$('ewf22Rules') && introPlaying()) {
      const m = typeof activeBookedMatch !== 'undefined' ? activeBookedMatch : null;
      const tok = tokenOf(m);
      if (tok !== lastToken && shouldAuto(m)) {
        lastToken = tok;
        // LET'S GO (or the timer) goes straight on to the entrances
        showRules(m, () => { try { if (typeof window.skipShowIntroToEntrances === 'function') window.skipShowIntroToEntrances(); } catch (e) {} }, { video: true });
      }
    }
    cardWasUp = up;
  }

  /* ==========================================================================
     BRET TIPS for the Batch 20 / 21 features (Nicko, 2 Dec). Each plays once, the first time it matters,
     when nothing else is on screen.
     ========================================================================== */
  const TIPS = [
    { key: 'b22RivalryHistory', when: () => { const b = $('ewf21RivBtn'); return !!(b && b.offsetParent); },
      html: `New button, GM! <b>📜 RIVALRY HISTORY</b> shows everything about any two superstars: who's won more, how many feuds they've settled, and their rivalry name. Tap two superstars to see their story.`, free: true },
    { key: 'b22Classic', when: () => Object.keys(LS.get('ewf_rivalry_names', {}) || {}).length > 0,
      html: `When two superstars settle <b>3 feuds</b>, it's a <b>CLASSIC RIVALRY</b> and it gets a name on their match cards. Keep going: <b>5</b> earns a trophy, <b>10</b> puts them in the <b>Hall of Fame</b>!` },
    { key: 'b22Held', when: () => (LS.get('ewf_booked_matches', []) || []).some(b => b && b.ewfMilestone),
      html: `This rivalry is <b>too big</b> to finish on Raw or SmackDown, GM! The final showdown waits for the next <b>PPV</b> (and a 10th war waits for <b>WRESTLEMANIA</b>).` },
    { key: 'b22Trophy', when: () => (LS.get('ewf_rivalry_trophies', []) || []).length > 0 || (LS.get('ewf_hof_rivalries', []) || []).length > 0,
      html: `Rivalry trophies and Hall of Fame plaques live in <b>HISTORY</b>, under <b>🏆 HALL OF RECORDS</b>. Go and have a look at your shelf!` },
    { key: 'b22SethGuess', when: () => { const a = LS.get('ewf_seth_arc', {}) || {}; return !!a.asked && !a.revealed; },
      html: `Good detective work, GM! Keep an eye out for more <b>clues</b>. We'll find out if you're right when the attacker is <b>unmasked</b>...` },
    { key: 'b22Sotw', when: () => (LS.get('ewf_sotw', []) || []).length > 0,
      html: `Every week with <b>5 or more matches</b>, the best superstar wins <b>SUPERSTAR OF THE WEEK</b>. You'll find all the winners in <b>HISTORY</b> under <b>🏆 HALL OF RECORDS</b>.` },
    { key: 'b22Debut', when: () => (LS.get('ewf_debut_shot_given', []) || []).length > 0 && !$('welcomeInductionModal')?.offsetParent,
      html: `New superstars get a <b>🎟️ DEBUT TITLE SHOT</b>: one go at <b>ANY</b> championship, even the World title! Watch for them on the show cards.` },
    { key: 'b22LevelWait', when: () => { try { if (typeof ewfMatchesUntilNextLevel !== 'function' || !ewfMatchesUntilNextLevel()) return false; const p = getGMProfile(); const nx = LEVEL_LADDER.find(l => l.level === (parseInt(p.level, 10) || 1) + 1); return !!(nx && (p.xp || 0) >= nx.xpReq); } catch (e) { return false; } },
      html: `You've earned enough <b>XP</b> for the next level, GM! Play a few more <b>matches</b> and your next unlock will arrive.` }
  ];
  function tipTick() {
    if (typeof window.ewfBretCut !== 'function') return;
    const st = LS.get('ewf_tutorial_state', {}) || {};
    if (!st.tourDone) return;
    const seen = st.cutSeen || {};
    const busy = () => { try { return (window.ewf20Util && window.ewf20Util.busy && window.ewf20Util.busy()) || !!$('ewf22Rules') || !!window.activeShowSession; } catch (e) { return false; } };
    for (const t of TIPS) {
      if (seen[t.key]) continue;
      let ok = false; try { ok = t.when(); } catch (e) {}
      if (!ok) continue;
      if (!t.free && busy()) return;
      window.ewfBretCut(t.key, t.html, 900);
      return; // one at a time
    }
  }

  function init() {
    gateEntrances('playNextQuickMatchEntrant');
    gateEntrances('launchRumbleEntrants');
    wrapMatchCard();
    setInterval(() => { try { watchCard(); } catch (e) {} }, 250);
    setInterval(() => { try { tipTick(); } catch (e) {} }, 2000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(init, 400));
  else setTimeout(init, 400);
  window.EWF22 = { showRules, typeKey, paletteFor, RULES };
})();

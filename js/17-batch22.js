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
    // BATCH 24 (Nicko): the blue SKIP INTRO button doubled up with the card's own SKIP button and sat behind
    // LET'S GO on the rules card. It's hidden while either of those is on screen.
    const cover = up || !!$('ewf22Rules');
    if (document.body && document.body.classList.contains('ewf24-cover') !== cover) {
      if (!$('ewf24CoverCss')) { const st = document.createElement('style'); st.id = 'ewf24CoverCss'; st.textContent = 'body.ewf24-cover #skipIntroOverlayBtn{visibility:hidden !important;pointer-events:none !important}'; document.head.appendChild(st); }
      document.body.classList.toggle('ewf24-cover', cover);
    }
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

  /* ==========================================================================
     BATCH 23 (Nicko, 3 Dec): no double bookings. Mankind & Triple H already had a grudge match on the
     Survivor Series card, then Mankind's "I WANT THE ONE WHO PUT ME OUT" callout added a second one.
     ========================================================================== */
  function pendingShowBouts() {
    const s = window.activeShowSession;
    if (!s || !Array.isArray(s.bouts)) return [];
    return s.bouts.filter((b, i) => b && i >= (s.currentBoutIdx || 0) && (b.status || 'pending') === 'pending');
  }
  const idsOf = b => ((b && (b.ids || (b.participants || []).map(p => p && p.id))) || []).filter(Boolean);
  // all = every one of these superstars is in the same upcoming match; otherwise any one of them has a match coming up
  window.ewfAlreadyBooked = function (ids, all) {
    ids = (ids || []).filter(Boolean);
    if (!ids.length) return false;
    let list = [];
    try { list = list.concat(typeof window.ewfGetBookings === 'function' ? window.ewfGetBookings() : []); } catch (e) {}
    list = list.concat(pendingShowBouts());
    return list.some(b => { const x = idsOf(b); return all ? ids.every(id => x.includes(id)) : ids.some(id => x.includes(id)); });
  };
  function wrapNoDoubles() {
    const q = window.queueCutsceneBoutIntoShow;
    if (typeof q === 'function' && !q.__b23) {
      const w = function (cfg) {
        try {
          const ids = ((cfg && cfg.participants) || []).map(p => p && p.id).filter(Boolean);
          if (ids.length >= 2 && pendingShowBouts().some(b => { const x = idsOf(b); return x.length === ids.length && ids.every(id => x.includes(id)); })) return true; // already on tonight's card
        } catch (e) {}
        return q.apply(this, arguments);
      };
      w.__b23 = true;
      window.queueCutsceneBoutIntoShow = w;
    }
    const k = window.ewfQueueBooking;
    if (typeof k === 'function' && !k.__b23) {
      const w = function (m) {
        try {
          const ids = ((m && m.participants) || [m && m.w1, m && m.w2]).map(p => (p && p.id) || p).filter(Boolean);
          const list = typeof window.ewfGetBookings === 'function' ? window.ewfGetBookings() : [];
          if (ids.length >= 2 && !(m && m.ewfMilestone) && list.some(b => { const x = idsOf(b); return x.length === ids.length && ids.every(id => x.includes(id)); })) return true; // already booked
        } catch (e) {}
        return k.apply(this, arguments);
      };
      w.__b23 = true;
      window.ewfQueueBooking = w;
    }
  }

  /* ==========================================================================
     BATCH 23 (Nicko, 3 Dec): MATCH CARD BRANDING to match the rules cards. The show's colour sits over the
     intro video (see-through in the middle so the video still plays through), torn edges, camera marks,
     a big faded show name, nameplates / VS / banner in the show's colours, and an UP NEXT tag top-right.
     ========================================================================== */
  function brandStyles() {
    if ($('ewf23-mc-styles')) return;
    const st = document.createElement('style');
    st.id = 'ewf23-mc-styles';
    st.textContent = `
      #matchCardOverlay.ewf23 .mc-slash { opacity: .5 !important; mix-blend-mode: normal; }
      #matchCardOverlay .ewf23-frame { position: absolute; inset: 2.2vh 1.6vw; z-index: 1; pointer-events: none; }
      #matchCardOverlay .ewf23-frame .ovl { position: absolute; inset: 0; }
      #matchCardOverlay .ewf23-frame .ghost { position: absolute; left: -2%; right: -2%; bottom: -4%; text-align: center; font-family: 'Russo One', sans-serif; font-size: 21vh;
        line-height: 1; letter-spacing: -2px; opacity: .14; white-space: nowrap; transform: rotate(-3deg); text-transform: uppercase; }
      #matchCardOverlay .ewf23-dim { position: absolute; inset: 0; z-index: 0; pointer-events: none; background: rgba(0,0,0,.35); }
      #matchCardOverlay .ewf23-mk { position: absolute; z-index: 2; font-family: 'Inter', sans-serif; font-weight: 700; font-size: 1.6vh; letter-spacing: 1px; opacity: .85;
        display: flex; align-items: center; gap: 4px; writing-mode: vertical-rl; pointer-events: none; }
      #matchCardOverlay .ewf23-mk i { display: inline-block; width: 1.1vh; height: 1.1vh; }
      #matchCardOverlay .ewf23-upnext { position: absolute; z-index: 30; top: 3.6vh; right: 7.5vw; font-family: 'Russo One', sans-serif; font-size: clamp(1.2rem, 3.4vh, 2rem);
        letter-spacing: 3px; padding: .9vh 1.6vw; clip-path: polygon(10px 0, 100% 0, calc(100% - 10px) 100%, 0 100%); box-shadow: 0 6px 18px rgba(0,0,0,.6);
        animation: ewf23Up .5s ease-out both .2s; }
      @keyframes ewf23Up { from { opacity: 0; transform: translateY(-14px); } to { opacity: 1; transform: none; } }
      #matchCardOverlay.ewf23 .skip-match-card-btn { top: calc(3.6vh + clamp(1.2rem, 3.4vh, 2rem) + 3.4vh) !important; bottom: auto !important; right: 7.5vw !important; }
      #matchCardOverlay.ewf23 .mc-nameplate, #matchCardOverlay.ewf23 .tot-anchor-nameplate {
        background: linear-gradient(135deg, var(--ewf23-plate) 0%, var(--ewf23-plate2) 100%) !important; border-color: var(--ewf23-head) !important; }
      #matchCardOverlay.ewf23 .mc-name { color: var(--ewf23-name) !important; }
      #matchCardOverlay.ewf23 .mc-substat { color: var(--ewf23-sub) !important; }
      #matchCardOverlay.ewf23 .mc-vs-badge { color: var(--ewf23-head) !important; text-shadow: 0 0 18px var(--ewf23-glow), 0 6px 12px #000 !important; }
      #matchCardOverlay.ewf23 .tot-center-emblem { background: radial-gradient(circle, var(--ewf23-glow) 0%, var(--ewf23-bg) 100%) !important; color: var(--ewf23-name) !important;
        box-shadow: 0 0 25px var(--ewf23-glow) !important; }
      /* MITB ladder card (5 or 6 superstars): two centred rows, the briefcase hanging above the ring at the top */
      #matchCardOverlay.ewf23 .tot-six-man-mitb { display: flex !important; flex-wrap: wrap !important; justify-content: center !important; align-content: flex-end !important;
        gap: 1.2vh 2.2vw !important; height: 82vh !important; max-width: 1200px !important; padding: 17vh 2vw 52px !important; box-sizing: border-box !important; }
      #matchCardOverlay.ewf23 .tot-six-man-mitb .tot-cutout-stage-cell { flex: 0 0 29% !important; max-width: 29% !important; height: calc((100% - 1.2vh) / 2) !important; }
      #matchCardOverlay.ewf23 .tot-six-man-mitb .tot-hero-cutout { max-height: 24vh !important; }
      #matchCardOverlay.ewf23 .tot-mitb-briefcase-center { top: 1.5vh !important; left: 50% !important; transform: translateX(-50%) !important; width: auto !important; height: 11vh !important;
        animation: ewf23Swing 3.2s ease-in-out infinite alternate; transform-origin: top center; }
      #matchCardOverlay.ewf23 .tot-mitb-briefcase-center + .ewf23-cable, #matchCardOverlay .ewf23-cable { position: absolute; top: 0; left: 50%; width: 3px; height: 2vh; background: #ccc; z-index: 49; transform: translateX(-50%); }
      @keyframes ewf23Swing { from { transform: translateX(-50%) rotate(-3deg); } to { transform: translateX(-50%) rotate(3deg); } }
      #matchCardOverlay.ewf23 .mc-stipulation-banner { background: linear-gradient(90deg, transparent 0%, var(--ewf23-plate) 18%, var(--ewf23-plate) 82%, transparent 100%) !important;
        border-color: var(--ewf23-head) !important; color: var(--ewf23-name) !important; text-shadow: none !important; }
    `;
    document.head.appendChild(st);
  }
  function brandMatchCard() {
    const ov = $('matchCardOverlay');
    if (!ov) return;
    brandStyles();
    const m = typeof activeBookedMatch !== 'undefined' ? activeBookedMatch : {};
    const sk = (m && m.showKey) || 'none';
    const p = paletteFor(sk);
    const rgba = (hex, a) => { const h = String(hex).replace('#', ''); return `rgba(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)},${a})`; };
    const darkBg = lum(p.bg) < 0.45;
    ov.classList.add('ewf23');
    ov.style.setProperty('--ewf23-bg', p.bg);
    ov.style.setProperty('--ewf23-glow', p.glow);
    ov.style.setProperty('--ewf23-head', p.head);
    ov.style.setProperty('--ewf23-plate', rgba(mix(p.bg, '#000000', darkBg ? 0.25 : 0.1), 0.95));
    ov.style.setProperty('--ewf23-plate2', rgba(mix(p.bg, '#000000', darkBg ? 0.5 : 0.35), 0.95));
    ov.style.setProperty('--ewf23-name', darkBg ? '#ffffff' : p.text);
    ov.style.setProperty('--ewf23-sub', darkBg ? (lum(p.head) > 0.3 ? p.head : (lum(p.mark) > 0.3 ? p.mark : '#ffd700')) : (lum(p.text) < 0.3 ? '#ffffff' : p.text));
    ov.querySelectorAll('.ewf23-frame, .ewf23-mk, .ewf23-upnext, .ewf23-dim').forEach(e => e.remove());
    let word = '';
    try { word = (typeof getShowName === 'function' ? getShowName(sk) : sk) || ''; } catch (e) {}
    if (sk === 'none') word = 'EWF';
    word = String(word).replace(/^WWE\s+/i, '').toUpperCase();
    // Nicko, 3 Dec: the intro video plays underneath like before; the show's colour comes in as two slashes over it
    const sb = ov.querySelector('.mc-slash-blue'), sr = ov.querySelector('.mc-slash-red');
    if (sb) sb.style.background = `linear-gradient(115deg, ${p.bg} 0%, ${rgba(p.bg, 0.55)} 38%, transparent 72%)`;
    if (sr) sr.style.background = `linear-gradient(295deg, ${mix(p.bg, '#000000', 0.35)} 0%, ${rgba(p.glow, 0.35)} 38%, transparent 72%)`;
    [['left:3vw; top:10vh;', '3'], ['left:3vw; top:46vh;', '555'], ['left:3vw; bottom:12vh;', '7'], ['right:3vw; top:20vh;', '7'], ['right:3vw; top:46vh;', '555'], ['right:3vw; bottom:12vh;', '3']]
      .forEach(([pos, n]) => { const d = document.createElement('div'); d.className = 'ewf23-mk'; d.style.cssText = pos + `color:${p.mark};`; d.innerHTML = `<i style="background:${p.mark}"></i>${n}<i style="background:${p.mark}"></i>`; ov.appendChild(d); });
    const brief = ov.querySelector('.tot-mitb-briefcase-center');
    if (brief && !ov.querySelector('.ewf23-cable')) { const c = document.createElement('div'); c.className = 'ewf23-cable'; brief.parentElement.insertBefore(c, brief); }
    const up = document.createElement('div');
    up.className = 'ewf23-upnext';
    up.style.background = p.head; up.style.color = lum(p.head) > 0.5 ? '#000' : '#fff';
    up.textContent = 'UP NEXT';
    ov.appendChild(up);
  }
  function wrapCardBrand() {
    const orig = window.launchMatchCardOverlay;
    if (typeof orig !== 'function' || orig.__b23) return;
    const w = function () { const r = orig.apply(this, arguments); try { brandMatchCard(); } catch (e) { console.warn('card brand', e); } return r; };
    w.__b23 = true;
    window.launchMatchCardOverlay = w;
  }

  // BATCH 23 (Nicko): picking a legendary pair in Teams fills in their name (THE BLOODLINE, ROCK 'N' SOCK...)
  function legendAutoName() {
    const a = $('alliance1Select'), b = $('alliance2Select'), nm = $('allianceNameInput');
    if (!a || !b || !nm || a.__b23) return;
    a.__b23 = true;
    const fill = () => {
      const leg = (window.EWF_LEGENDS || []).find(l => a.value && b.value && a.value !== b.value && l.ids.includes(a.value) && l.ids.includes(b.value));
      const cur = nm.value.trim();
      if (leg && (!cur || cur === nm.dataset.ewfAuto)) { nm.value = leg.name; nm.dataset.ewfAuto = leg.name; }
      else if (!leg && cur && cur === nm.dataset.ewfAuto) { nm.value = ''; nm.dataset.ewfAuto = ''; }
    };
    a.addEventListener('change', fill); b.addEventListener('change', fill);
  }

  /* ==========================================================================
     BATCH 23 (Nicko, 3 Dec): UNIVERSE INFO on the MATCH IN PROGRESS screen, for every match: feud / rivalry,
     head to head, teams, momentum, relationships, champions and title shots. Up to 4 lines, most interesting first.
     ========================================================================== */
  function infoStyles() {
    if ($('ewf23-info-styles')) return;
    const st = document.createElement('style');
    st.id = 'ewf23-info-styles';
    st.textContent = `
      #ewf23Info { display: flex; flex-direction: column; gap: 4px; margin-top: 2px; }
      #ewf23Info .row { display: flex; align-items: center; gap: 8px; padding: 4px 8px 4px 0; background: linear-gradient(90deg, rgba(255,255,255,.07), rgba(255,255,255,.02));
        border-left: 4px solid var(--c, #ffd700); font-family: 'Russo One', sans-serif; font-size: .72rem; letter-spacing: .8px; color: #fff; text-transform: uppercase; line-height: 1.25;
        animation: ewf23Row .4s ease-out both; }
      #ewf23Info .row .ic { flex: 0 0 26px; text-align: center; font-size: .95rem; }
      #ewf23Info .row b { color: var(--c, #ffd700); font-weight: 400; }
      #ewf23Info .row small { color: #aaa; font-size: .62rem; margin-left: 4px; }
      @keyframes ewf23Row { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; transform: none; } }
      #matchTelemetryDeck.ewf23wide { max-width: 520px !important; }
    `;
    document.head.appendChild(st);
  }
  const pk = (a, b) => [a, b].sort().join('|');
  const byId = id => { try { return (typeof getWrestlerById === 'function' && getWrestlerById(id)) || null; } catch (e) { return null; } };
  const TNAME = { whc: 'WORLD', ic: 'INTERCONTINENTAL', hardcore: 'HARDCORE', us: 'UNITED STATES', tag1: 'TAG TEAM' };
  function matchInfoLines() {
    const m = typeof activeBookedMatch !== 'undefined' ? activeBookedMatch : null;
    const ps = ((m && m.participants) || []).filter(Boolean);
    if (ps.length < 2) return [];
    const ids = ps.map(p => p.id);
    const nm = id => { const w = ps.find(p => p.id === id) || byId(id); return w ? esc(w.name.toUpperCase()) : '?'; };
    const lines = [];
    const add = (pri, ic, html, c) => lines.push({ pri, ic, html, c });
    const pairs = [];
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) pairs.push([ids[i], ids[j]]);
    // feuds and rivalries between people in this match
    let riv = []; try { riv = (getRivalries() || []).filter(Boolean); } catch (e) {}
    const names = LS.get('ewf_rivalry_names', {}) || {}, counts = LS.get('ewf_rivalry_counts', {}) || {};
    pairs.forEach(([a, b]) => {
      const r = riv.find(x => pk(x.w1, x.w2) === pk(a, b));
      const rn = names[pk(a, b)], n = counts[pk(a, b)] || 0;
      if (r) add(r.heat === 3 ? 100 : 90, r.heat === 3 ? '💀' : '🔥', `${r.heat === 3 ? '<b>BLOOD FEUD</b>' : '<b>FEUD</b>'}: ${nm(a)} vs ${nm(b)} <small>${r.heat === 3 ? '' : r.heat === 2 ? 'boiling' : 'simmering'}</small>`, '#ff3d00');
      if (rn) add(85, '🏆', `<b>"${esc(rn)}"</b> <small>${n} war${n === 1 ? '' : 's'} settled</small>`, '#ffd700');
      else if (n >= 1 && !r) add(40, '⚔️', `${nm(a)} & ${nm(b)} <small>have settled ${n} feud${n === 1 ? '' : 's'}</small>`, '#ff9100');
    });
    // a superstar here is feuding with someone who ISN'T in the match
    ids.forEach(id => {
      const r = riv.find(x => (x.w1 === id || x.w2 === id) && !(ids.includes(x.w1) && ids.includes(x.w2)));
      if (r) { const o = r.w1 === id ? r.w2 : r.w1; add(35, '👀', `${nm(id)} <small>is feuding with</small> <b>${nm(o)}</b> <small>watch out for a run-in!</small>`, '#ff6d00'); }
    });
    // champions here
    let h = {}; try { h = getTitleHolders() || {}; } catch (e) {}
    Object.keys(TNAME).forEach(code => {
      const holder = h[code];
      if (!holder || !ids.includes(holder)) return;
      if (code === 'us' && !(typeof ewfUsOpen === 'function' && ewfUsOpen())) return;
      if (m.isTitleMatch && (m.titleCode === code || (m.titleCode === 'tag' && code === 'tag1'))) return; // already on the title strip
      add(60, '🏆', `${nm(holder)} <small>is the</small> <b>${TNAME[code]} CHAMPION</b>`, '#ffd700');
    });
    // title shots
    let locks = []; try { locks = getContenderTitleShotLocks() || []; } catch (e) {}
    const debut = LS.get('ewf_debut_shot_given', []) || [];
    ids.filter(id => locks.includes(id)).forEach(id => add(70, '🎟️', `${nm(id)} <small>has a</small> <b>${debut.includes(id) ? 'DEBUT TITLE SHOT' : '#1 CONTENDER SHOT'}</b>`, '#00e676'));
    // head to head (two superstars)
    if (ids.length === 2) {
      let hh = null; try { hh = getHeadToHeadRecord(ids[0], ids[1]); } catch (e) {}
      if (hh && hh.count) {
        const lead = hh.winsA === hh.winsB ? `<b>ALL SQUARE</b> ${hh.winsA}–${hh.winsB}` : `${hh.winsA > hh.winsB ? nm(ids[0]) : nm(ids[1])} <b>LEADS ${Math.max(hh.winsA, hh.winsB)}–${Math.min(hh.winsA, hh.winsB)}</b>`;
        add(55, '⚔️', `<small>head to head:</small> ${lead}`, '#40c4ff');
      } else add(15, '✨', `<b>FIRST EVER MEETING!</b>`, '#40c4ff');
    }
    // relationships
    try {
      const st = window.EWFP && window.EWFP.load ? window.EWFP.load() : null;
      if (st) pairs.forEach(([a, b]) => {
        const r = (st.rel || {})[pk(a, b)];
        if (!r) return;
        if (r.t === 'badblood') add(65, '💢', `<b>BAD BLOOD</b>: ${nm(a)} & ${nm(b)}`, '#ff1744');
        else if (r.t === 'respect') add(30, '🙌', `${nm(a)} & ${nm(b)} <b>RESPECT EACH OTHER</b>`, '#69f0ae');
        else if (r.t === 'mates') add(45, '🤝', `${nm(a)} & ${nm(b)} <small>are</small> <b>MATES</b>${(m.formatKey === 'tag' || m.formatKey === 'handicap') ? '' : ' <small>but tonight they fight!</small>'}`, '#69f0ae');
        else if (r.t === 'jealous') add(50, '👀', `<b>JEALOUSY</b>: ${nm(a)} & ${nm(b)}`, '#ffab00');
      });
    } catch (e) {}
    // momentum
    ids.forEach(id => {
      let mo = null; try { mo = getWrestlerMomentum(id); } catch (e) {}
      if (mo && mo.status === 'fire') add(50, '🔥', `${nm(id)} <small>is</small> <b>ON FIRE</b>`, '#ff9100');
      else if (mo && mo.status === 'ice') add(48, '❄️', `${nm(id)} <small>is</small> <b>ICE COLD</b>`, '#40c4ff');
    });
    // what's at stake
    if (m.feudStake && !/BOOKED BY GM/i.test(m.feudStake)) add(80, '📋', `<b>${esc(String(m.feudStake).replace(/^[^\w"]+/, ''))}</b>`, '#e040fb');
    lines.sort((x, y) => y.pri - x.pri);
    const seen = new Set();
    return lines.filter(l => { const k = l.ic + l.html; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 4);
  }
  function renderMatchInfo() {
    const deck = $('matchTelemetryDeck');
    if (!deck) return;
    infoStyles();
    let box = $('ewf23Info');
    if (!box) { box = document.createElement('div'); box.id = 'ewf23Info'; deck.appendChild(box); }
    const lines = matchInfoLines();
    deck.classList.toggle('ewf23wide', lines.length > 0);
    box.innerHTML = lines.map((l, i) => `<div class="row" style="--c:${l.c}; animation-delay:${0.15 + i * 0.15}s"><span class="ic">${l.ic}</span><span>${l.html}</span></div>`).join('');
  }
  // BATCH 23 (Nicko): the MATCH IN PROGRESS screen gets the rules-card look for the show it's on:
  // the show's highlights picture (left aligned) under its colour, torn edges and camera marks
  function backStyles() {
    if ($('ewf23-back-styles')) return;
    const st = document.createElement('style');
    st.id = 'ewf23-back-styles';
    st.textContent = `
      #quickMatchBox.ewf23-themed { backdrop-filter: none !important; background: #000 !important; }
      #quickMatchBox.ewf23-themed > *:not(#ewf23Back) { position: relative; z-index: 1; }
      #storyWrestlerAName, #storyWrestlerBName { word-break: keep-all !important; overflow-wrap: normal !important; hyphens: none !important; }
      #ewf23Back { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; }
      #ewf23Back .bgimg { position: absolute; inset: 0; background-repeat: no-repeat; background-size: cover; background-position: left center; }
      #ewf23Back .frame { position: absolute; inset: 2.6vh 1.8vw; box-shadow: 0 0 60px rgba(0,0,0,.9); }
      #ewf23Back .ovl, #ewf23Back .bgin, #ewf23Back .burn { position: absolute; inset: 0; }
      #ewf23Back .bgin { background-repeat: no-repeat; background-size: cover; background-position: left center; opacity: .22; mix-blend-mode: multiply; filter: grayscale(1) contrast(1.2); }
      #ewf23Back .ghost { position: absolute; left: -2%; right: -2%; bottom: -5%; text-align: center; font-family: 'Russo One', sans-serif; font-size: 20vh; line-height: 1; opacity: .12;
        white-space: nowrap; transform: rotate(-3deg); text-transform: uppercase; }
      #ewf23Back .mk { position: absolute; font-family: 'Inter', sans-serif; font-weight: 700; font-size: 1.6vh; letter-spacing: 1px; opacity: .85; display: flex; align-items: center; gap: 4px; writing-mode: vertical-rl; }
      #ewf23Back .mk i { display: inline-block; width: 1.1vh; height: 1.1vh; }
    `;
    document.head.appendChild(st);
  }
  // BATCH 24 (Nicko): the ROYAL RUMBLE IN PROGRESS screen gets the same treatment
  const shownStep = () => ['qmStepWinner', 'qmStepRumbleHud'].map($).find(e => e && getComputedStyle(e).display !== 'none') || null;
  function liveShowKey(step) {
    const m = typeof activeBookedMatch !== 'undefined' ? activeBookedMatch : {};
    return (m && m.showKey) || (step && step.id === 'qmStepRumbleHud' ? 'rumble' : 'none');
  }
  function themeMatchScreen() {
    const box = $('quickMatchBox'), step = shownStep() || $('qmStepWinner');
    if (!box || !step) return;
    backStyles();
    const sk = liveShowKey(step);
    const p = paletteFor(sk), bg = bgFor(sk);
    let back = $('ewf23Back');
    if (!back) { back = document.createElement('div'); back.id = 'ewf23Back'; box.insertBefore(back, box.firstChild); }
    if (back.dataset.sk !== sk) {
      back.dataset.sk = sk;
      let word = ''; try { word = (typeof getShowName === 'function' ? getShowName(sk) : sk) || ''; } catch (e) {}
      if (sk === 'none') word = 'EWF';
      word = String(word).toUpperCase();
      const marks = [['left:3.2vw; top:10vh;', '3'], ['left:3.2vw; top:46vh;', '555'], ['left:3.2vw; bottom:10vh;', '7'], ['right:3.2vw; top:10vh;', '7'], ['right:3.2vw; top:46vh;', '555'], ['right:3.2vw; bottom:10vh;', '3']]
        .map(([pos, n]) => `<div class="mk" style="${pos} color:${p.mark};"><i style="background:${p.mark}"></i>${n}<i style="background:${p.mark}"></i></div>`).join('');
      // BATCH 24 (Nicko): on the near-black shows (Royal Rumble, No Mercy...) the dark panel hid the show's picture.
      // There the picture sits in the panel and the dark tint over it is see-through.
      const dark24 = lum(p.bg) < 0.14 || sk === 'mitb';   // MITB too (Nicko, 3 Dec)
      const rgba24 = (hex, a) => { if (a >= 1) return hex; const h = hex.replace('#', ''); return `rgba(${parseInt(h.slice(0, 2), 16)}, ${parseInt(h.slice(2, 4), 16)}, ${parseInt(h.slice(4, 6), 16)}, ${a})`; };
      back.innerHTML = `<div class="bgimg" style="background-image:url('${bg}'), url('show_bg.png');"></div>
        <div class="frame" style="clip-path:${torn('live' + sk)};">
          ${dark24 ? `<div class="bgin" style="background-image:url('${bg}'); opacity:1; mix-blend-mode:normal; filter:none;"></div>` : ''}
          <div class="ovl" style="background: radial-gradient(ellipse 62% 70% at 50% 45%, ${rgba24(mix(p.bg, '#000000', 0.25), dark24 ? 0.6 : 1)} 0%, ${rgba24(mix(p.bg, '#000000', 0.45), dark24 ? 0.7 : 1)} 60%, ${rgba24(mix(p.bg, '#000000', 0.75), dark24 ? 0.85 : 1)} 100%);"></div>
          ${dark24 ? '' : `<div class="bgin" style="background-image:url('${bg}');"></div>`}
          <div class="burn" style="background: radial-gradient(ellipse 75% 80% at 50% 50%, transparent 55%, rgba(0,0,0,.45) 100%);"></div>
          <div class="ghost" style="color:${p.head};${sk === 'raw' ? ' opacity:.32;' : ''}${word.length > 10 ? ' font-size:' + Math.max(9, Math.round(200 / word.length)) + 'vh;' : ''}">${esc(word)}</div>
        </div>${marks}`;
    }
    back.style.display = '';
    box.classList.add('ewf23-themed');
    // buttons in the show's colours (Cancel stays dark so it never gets mixed up)
    const dk = mix(p.bg, '#000000', 0.45), txt = lum(p.bg) > 0.6 ? '#111' : '#fff';
    step.querySelectorAll('button[onclick*="showInterferenceMenu"], #settleRivalryBtn').forEach(btn => {
      btn.style.background = `linear-gradient(180deg, ${p.glow} 0%, ${p.bg} 55%, ${dk} 100%)`;
      btn.style.color = txt; btn.style.borderColor = p.mark; btn.style.textShadow = txt === '#fff' ? '0 2px 4px rgba(0,0,0,.8)' : 'none';
    });
    themeTiles(p);
    if (step.id === 'qmStepRumbleHud') {
      const tc = $('rumbleTimerContainer'); if (tc) tc.style.borderColor = p.mark;
      const tt = [...step.children].find(d => /IN PROGRESS/.test(d.textContent || '') && !d.children.length); if (tt) tt.style.color = lum(p.head) > 0.12 ? p.head : p.mark;
    }
    step.querySelectorAll('button[onclick*="closeVideoModal"]').forEach(btn => {
      btn.style.background = 'linear-gradient(180deg, #3a3a44 0%, #1c1c22 100%)'; btn.style.color = '#fff'; btn.style.borderColor = '#bbb';
    });
  }
  // the superstar tiles: show colours instead of the gold border (tag team corners keep their blue / red)
  function themeTiles(p) {
    const rl = $('rumbleInRingList');
    if (rl) rl.querySelectorAll('.vs-wrestler img').forEach(im => { im.style.borderColor = p.mark; im.style.boxShadow = `0 0 14px ${p.glow}88`; });
    const list = $('qmWinnerSelectionList');
    if (list) [...list.children].forEach(t => {
      const bd = (t.style && t.style.border) || '';
      if (!/255, 215, 0|#ffd700/i.test(bd) && !t.dataset.ewf23) return;
      t.dataset.ewf23 = '1';
      t.style.borderColor = p.mark;
      t.style.background = `linear-gradient(180deg, ${mix(p.bg, '#000000', 0.35)} 0%, ${mix(p.bg, '#000000', 0.7)} 100%)`;
      t.style.boxShadow = `0 0 16px ${p.glow}66, 0 6px 14px rgba(0,0,0,.6)`;
      const lab = [...t.querySelectorAll('div')].find(d => /CROWN/i.test(d.textContent));
      if (lab) lab.style.color = lum(p.mark) > 0.5 ? p.mark : '#ffffff';
    });
  }
  // only while MATCH IN PROGRESS is showing
  function backWatch() {
    const box = $('quickMatchBox');
    if (!box) return;
    const step = shownStep();
    const on = !!step && getComputedStyle(box).display !== 'none';
    // the Rumble HUD has no telemetry hook, so it is themed from here
    if (on && step.id === 'qmStepRumbleHud' && (!box.classList.contains('ewf23-themed') || box.dataset.ewf24step !== step.id)) { try { themeMatchScreen(); } catch (e) { console.warn('rumble theme', e); } }
    if (on) box.dataset.ewf24step = step.id;
    const back = $('ewf23Back');
    if (!back) return;
    if (on && box.classList.contains('ewf23-themed')) { try { themeTiles(paletteFor(liveShowKey(step))); } catch (e) {} }
    if (!on && box.classList.contains('ewf23-themed')) {
      box.classList.remove('ewf23-themed'); back.style.display = 'none'; delete box.dataset.ewf24step;
      ['qmStepWinner', 'qmStepRumbleHud'].map($).filter(Boolean).forEach(st => st.querySelectorAll('button[onclick*="showInterferenceMenu"], #settleRivalryBtn, button[onclick*="closeVideoModal"]').forEach(btn => { btn.style.background = ''; btn.style.color = ''; btn.style.borderColor = ''; btn.style.textShadow = ''; }));
    }
  }
  function wrapRumbleHud() {
    const orig = window.renderRumbleHudDOM;
    if (typeof orig !== 'function' || orig.__b24) return;
    const w = function () { const r = orig.apply(this, arguments); try { const st = shownStep(); if (st && st.id === 'qmStepRumbleHud' && $('quickMatchBox').classList.contains('ewf23-themed')) themeTiles(paletteFor(liveShowKey(st))); } catch (e) {} return r; };
    w.__b24 = true; window.renderRumbleHudDOM = w;
  }
  function wrapTelemetry() {
    const orig = window.populateMatchTelemetry;
    if (typeof orig !== 'function' || orig.__b23) return;
    const w = function () { const r = orig.apply(this, arguments); try { renderMatchInfo(); } catch (e) { console.warn('match info', e); } try { themeMatchScreen(); } catch (e) { console.warn('match theme', e); } return r; };
    w.__b23 = true;
    window.populateMatchTelemetry = w;
  }

  // BATCH 24 (Nicko): a legendary team walking out together plays ONE team theme, not two entrances.
  // Only when both are on the same side (tag partners, or the pair in a handicap match).
  const TEAM_THEMES = [
    { ids: ['default-tripleh', 'default-shawnmichaels'], name: 'D-Generation X', url: 'https://www.youtube.com/watch?v=jgQhHEjtBMU' },
    { ids: ['default-theundertaker', 'default-kane'], name: 'Brothers of Destruction', url: 'https://www.youtube.com/watch?v=_9p_bBL27IY' },
    { ids: ['vault-romanreigns', 'default-sethrollins'], name: 'The Shield', url: 'https://www.youtube.com/watch?v=A23_bYY1DfU' }
  ];
  function teamSides(m) {
    const p = (m && m.participants || []).filter(Boolean);
    if (m && m.formatKey === 'tag' && p.length >= 4) return [[p[0], p[1]], [p[2], p[3]]];
    if (m && m.formatKey === 'handicap' && p.length >= 3) return [[p[1], p[2]]];
    return [];
  }
  function wrapTeamThemes() {
    const orig = window.playNextQuickMatchEntrant;
    if (typeof orig !== 'function' || orig.__b24) return;
    const w = function () {
      try {
        const m = typeof activeBookedMatch !== 'undefined' ? activeBookedMatch : null;
        const q = typeof quickMatchQueue !== 'undefined' ? quickMatchQueue : null;
        const first = q && q[0];
        if (m && first && !first.isSpecialReferee && !first.__team24) {
          const side = teamSides(m).find(sd => sd.some(x => x.id === first.id));
          const team = side && TEAM_THEMES.find(t => t.ids.includes(first.id) && side.every(x => t.ids.includes(x.id)));
          if (team) {
            const mateId = team.ids.find(id => id !== first.id);
            const mi = q.findIndex((x, i) => i > 0 && x && x.id === mateId);
            if (mi > 0) {
              q.splice(mi, 1);
              q[0] = Object.assign({}, first, { name: team.name, youtubeUrl: team.url, __team24: true });
            }
          }
        }
      } catch (e) { console.warn('team theme', e); }
      return orig.apply(this, arguments);
    };
    w.__b24 = true;
    window.playNextQuickMatchEntrant = w;
  }

  // BATCH 24 (Nicko): once Shawn Michaels has arrived, Triple H and Shawn meet up and Ellis is asked to reform DX.
  // Shown once, when the screen is free and neither of them is already in a team.
  const DX_KEY = 'ewf_dx_reunion';
  function dxReunionTick() {
    if (LS.get(DX_KEY, null)) return;
    if (typeof getUnlockedWrestlers !== 'function' || !window.EWFP || !EWFP._scene) return;
    if (window.ewfScreenBusy && window.ewfScreenBusy()) return;
    const vis24 = id => { const e = $(id); return !!(e && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden'); };
    if (['welcomeInductionModal', 'unlockShowcaseOverlay', 'levelUpOverlay', 'videoModal', 'wrestlerModal'].some(vis24)) return;
    if ((window.queuedLevelUps || []).length) return;
    const ros = getUnlockedWrestlers();
    const hhh = ros.find(w => w.id === 'default-tripleh'), hbk = ros.find(w => w.id === 'default-shawnmichaels');
    if (!hhh || !hbk) return;
    const teamed = id => (typeof getAlliances === 'function' ? getAlliances() : []).some(a => a && (a.p1 === id || a.p2 === id));
    if (teamed(hhh.id) || teamed(hbk.id)) return;   // wait until they're both free agents
    if (typeof getInjuryRecord === 'function' && (getInjuryRecord(hhh.id) || getInjuryRecord(hbk.id))) return;
    LS.set(DX_KEY, 'shown');
    try { const c = new Audio('crowd.mp3'); c.volume = 0.5; c.play().catch(() => {}); setTimeout(() => { try { c.pause(); } catch (e) {} }, 9000); } catch (e) {}
    EWFP._scene({
      bg: 'show_bg.png', title: '💚 ARE YOU READY? 💚', titleBg: 'linear-gradient(180deg,#1b8a0a,#021a00)',
      left: hhh, right: hbk,
      text: `Triple H and <b>Shawn Michaels</b> are standing in the ring together for the first time in years... and the crowd is going wild!<br><br>The Heartbreak Kid wants to get the old gang back together. GM, should they reform <b style="color:#39ff14; white-space:nowrap;">D-GENERATION X</b>?`,
      buttons: [
        { label: '💚 REFORM D-GENERATION X!', cls: 'blue', fn: () => {
          try { EWFP._closeScene(); } catch (e) {}
          try { saveAlliance(hhh.id, hbk.id, 'D-GENERATION X', '#39ff14'); } catch (e) {}
          try { if (typeof renderGrid === 'function') renderGrid(); } catch (e) {}
          LS.set(DX_KEY, 'reformed');
          try { if (typeof playPyroBlast === 'function') playPyroBlast(); } catch (e) {}
          try { window.ewfToast && window.ewfToast('💚 D-GENERATION X IS BACK! Triple H and Shawn Michaels are a tag team again.', 5000); } catch (e) {}
        } },
        { label: '✋ NOT RIGHT NOW', cls: '', fn: () => { try { EWFP._closeScene(); } catch (e) {} } }
      ]
    });
  }

  function init() {
    setInterval(() => { try { dxReunionTick(); } catch (e) { console.warn('dx reunion', e); } }, 2500);
    wrapRumbleHud();
    wrapTeamThemes();   // must be inside the rules-card gate below, so it runs when the entrance actually plays
    wrapNoDoubles();
    wrapCardBrand();
    wrapTelemetry();
    try { backStyles(); } catch (e) {}
    setInterval(() => { try { backWatch(); } catch (e) {} }, 400);
    setInterval(() => { try { legendAutoName(); } catch (e) {} }, 1500);
    gateEntrances('playNextQuickMatchEntrant');
    gateEntrances('launchRumbleEntrants');
    // wrapMatchCard(); // Nicko, 3 Dec: no RULES button needed now the card plays before every match
    setInterval(() => { try { watchCard(); } catch (e) {} }, 250);
    setInterval(() => { try { tipTick(); } catch (e) {} }, 2000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(init, 400));
  else setTimeout(init, 400);
  window.EWF22dbg = () => matchInfoLines();
  window.EWF22 = { showRules, typeKey, paletteFor, RULES };
})();

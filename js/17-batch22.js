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
    'Tag Team Steel Cage': { word: 'CAGE', lines: [`A ${B('TAG TEAM')} MATCH INSIDE A ${B('STEEL CAGE')}`, `WIN BY ${B('PINFALL')} OR ${B('SUBMISSION')}`, `OR ${B('BOTH PARTNERS')} ESCAPE THE CAGE!`], pad: 'PAD 15 = ESCAPE THE CAGE? (ONE AT A TIME) &nbsp;•&nbsp; PAD 16 = CAGE SLAM' },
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
    'Survivor Series': { word: 'SURVIVOR', lines: [`${B('TEAM VS TEAM')}: TWO TEAMS GO TO WAR!`, `${B('PINNED OR TAPPED OUT?')} YOU'RE ELIMINATED!`, `THE LAST TEAM WITH ${B('ANYONE STILL STANDING')} WINS`], pad: 'PAD 3 OR PAD 6 = ELIMINATED!' },
    'Money in the Bank': { word: 'BANK', lines: [`THE ${B('BRIEFCASE')} HANGS HIGH ABOVE THE RING`, `${B('CLIMB THE LADDER')} AND GRAB IT TO WIN`, `THE WINNER CAN ${B('CASH IN')} FOR A TITLE MATCH ANY TIME!`], pad: 'PAD 11 = REACH FOR IT &nbsp;•&nbsp; PAD 12 = GOT IT, THEY WIN!' },
    'MITB Cash-In': { word: 'CASH IN', lines: [`THE BRIEFCASE HOLDER IS ${B('CASHING IN')}!`, `THE ${B('CHAMPION')} MUST DEFEND RIGHT NOW`, `WIN AND BECOME ${B('THE NEW CHAMPION')}`], pad: 'PAD 3 = 1, 2, 3! &nbsp;•&nbsp; PAD 6 = TAP OUT!' },
    'Royal Rumble Match': { word: 'RUMBLE', lines: [`${B('TWO SUPERSTARS START')}, A NEW ONE JOINS EVERY FEW MOMENTS`, `THROWN ${B('OVER THE TOP ROPE')}, BOTH FEET ON THE FLOOR? ${B("YOU'RE OUT!")}`, `THE ${B('LAST ONE LEFT')} WINS A WORLD TITLE SHOT`], pad: 'PAD 9 = OVER THE TOP? &nbsp;•&nbsp; PAD 10 = ELIMINATED!' },
    'King of the Ring': { word: 'KING', lines: [`A ${B('KNOCKOUT TOURNAMENT')}`, `WIN YOUR MATCH TO GO THROUGH TO ${B('THE NEXT ROUND')}`, `WIN THE FINAL AND BE ${B('CROWNED KING!')}`], pad: 'PAD 3 = 1, 2, 3! &nbsp;•&nbsp; PAD 6 = TAP OUT!' }
  };
  function typeKey(m) {
    let t = String((m && m.matchType) || 'Normal Match').replace(/\s*\(.*\)\s*$/, '').replace(/^(Triple Threat |Fatal 4-Way |Tag Team |Handicap )/i, '').trim();
    if (m && m.formatKey === 'survivor') return 'Survivor Series';   // BATCH 24
    if (/Cash-In/i.test(t)) return 'MITB Cash-In';
    if (/Money in the Bank/i.test(t)) return 'Money in the Bank';
    if (/Rumble/i.test(t) || (m && m.formatKey === 'rumble')) return 'Royal Rumble Match';
    if (/King of the Ring/i.test(t)) return 'King of the Ring';
    if (/Normal/i.test(t)) return 'Normal Match';
    if (/No Disqualification|No DQ/i.test(t)) return 'No Disqualification';
    if (/Steel Cage/i.test(t) && m && m.formatKey === 'tag') return 'Tag Team Steel Cage';   // BATCH 31
    if (RULES[t]) return t;
    const k = Object.keys(RULES).find(x => x.toLowerCase() === t.toLowerCase());
    return k || 'Normal Match';
  }
  const heading = k => ({ 'Normal Match': 'NORMAL MATCH', 'MITB Cash-In': 'MITB CASH-IN', 'Royal Rumble Match': 'ROYAL RUMBLE', 'Money in the Bank': 'MONEY IN THE BANK', 'No Disqualification': 'NO DQ MATCH', 'Survivor Series': 'SURVIVOR SERIES' }[k] || k.toUpperCase());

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
    if (!m || !(m.participants || []).length || m.__skipRules24) return false;   // BATCH 24: no rules card in the middle of a cash-in's entrances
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
      html: `When two superstars settle <b>2 feuds</b>, it's a <b>CLASSIC RIVALRY</b> and it gets a name on their match cards. Keep going: <b>4</b> earns a trophy, <b>6</b> puts them in the <b>Hall of Fame</b>!` },
    { key: 'b22Held', when: () => (LS.get('ewf_booked_matches', []) || []).some(b => b && b.ewfMilestone),
      html: `This rivalry is <b>too big</b> to finish on Raw or SmackDown, GM! The final showdown waits for the next <b>PPV</b> (and a 6th war waits for <b>WRESTLEMANIA</b>).` },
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
      /* BATCH 27 (Nicko): dark names on a bright plate (SummerSlam, Raw, Survivor Series) are sharper without the black drop shadow */
      #matchCardOverlay.ewf23.ewf23-light .mc-name { text-shadow: none !important; }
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
    ov.classList.toggle('ewf23-light', !darkBg);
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
  /* ==========================================================================
     BATCH 27 (Nicko): WHO'S THE CHAMP? Book a Show: a gold CHAMPION tag under the title holder, CHALLENGER under the
     others, and ALSO HOLDS + mini belts for anyone carrying a different title. The match card: the champ WEARS the belt
     round his waist, his nameplate says e.g. WORLD HEAVYWEIGHT CHAMPION, the challenger's shows any belt he already has.
     ========================================================================== */
  const CH27 = { whc: 'WORLD HEAVYWEIGHT', ic: 'INTERCONTINENTAL', us: 'UNITED STATES', hardcore: 'HARDCORE', tag: 'TAG TEAM' };
  function ch27Holders() { try { return getTitleHolders() || {}; } catch (e) { return {}; } }
  function ch27Img(code, holder) {
    try {
      if (code === 'us' && typeof window.ewfUsImg === 'function') return window.ewfUsImg(holder);
      if (code === 'whc') return (window.ewfBeltDesign && window.ewfBeltDesign('whc')) || 'whc.png';
    } catch (e) {}
    return { whc: 'whc.png', ic: 'ic_title.png', hardcore: 'hardcore.png', us: 'us_title.png', tag: 'tag_title.png' }[code];
  }
  function ch27Held(id, h) {   // the belts this superstar holds
    const out = [];
    ['whc', 'ic', 'us', 'hardcore'].forEach(c => { if (h[c] && h[c] === id && (c !== 'us' || !(typeof ewfUsOpen === 'function') || ewfUsOpen())) out.push(c); });
    if (id && (h.tag1 === id || h.tag2 === id)) out.push('tag');
    return out;
  }
  function ch27Champs(m, h) {   // who holds the belt on the line in this match
    if (!m || !m.isTitleMatch || !m.titleCode) return [];
    const code = /^tag/.test(m.titleCode) ? 'tag' : m.titleCode;
    return (code === 'tag' ? [h.tag1, h.tag2] : [h[code]]).filter(Boolean);
  }
  function ch27Styles() {
    if ($('ewf27ChampCss')) return;
    const st = document.createElement('style'); st.id = 'ewf27ChampCss';
    st.textContent = `
      .ewf27-tags { display: flex; flex-direction: column; gap: 2px; margin-top: 3px; }
      .bsb-fighter.right-side .ewf27-tags { align-items: flex-end; }
      .ewf27-chip { display: inline-flex; align-items: center; gap: 4px; padding: 2px 7px; font: 400 .6rem 'Russo One', sans-serif; letter-spacing: 1px; white-space: nowrap; width: max-content; }
      .ewf27-chip.ch { background: var(--c27bg, #c99a06); color: var(--c27fg, #1a1200); border: 1px solid var(--c27bd, #ffe27a); box-shadow: 0 0 10px var(--c27gl, rgba(255,215,0,.55)); }   /* BATCH 27: the show's own colours */
      .ewf27-chip.cl { background: rgba(255,255,255,.08); color: #bbb; border: 1px solid rgba(255,255,255,.25); }
      .ewf27-chip img { height: 12px; }
      .ewf27-also { display: inline-flex; align-items: center; gap: 3px; font: 400 .52rem 'Russo One', sans-serif; color: var(--c27al, #c9b56a); letter-spacing: 1px; white-space: nowrap; }
      .ewf27-also img { height: 13px; filter: drop-shadow(0 0 3px #000); }
      .mc-nameplate .ewf27-mctag { display: inline-flex; align-items: center; gap: 6px; margin-top: 5px; padding: 3px 10px; font: 400 clamp(.6rem, 1.3vw, .85rem) 'Russo One', sans-serif; letter-spacing: 1.5px; }
      .mc-nameplate .ewf27-mctag.ch { background: var(--ewf23-head, #c99a06); color: var(--ewf23-bg, #1a1200); box-shadow: 0 0 14px var(--ewf23-glow, rgba(255,215,0,.7)); }
      .mc-nameplate .ewf27-mctag.also { background: var(--ewf23-plate2, rgba(0,0,0,.55)); border: 1px solid var(--ewf23-head, #ffd700); color: var(--ewf23-name, #ffd700); }
      .mc-nameplate .ewf27-mctag img { height: 1.3em; }
      .mc-nameplate.ewf30-teamplate { flex-wrap: wrap !important; row-gap: 4px; }
      .mc-nameplate.ewf30-teamplate .ewf30-chips { flex: 0 0 100%; display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; order: 99; }
      .mc-nameplate.ewf30-teamplate .ewf30-chips .ewf27-mctag { margin-top: 0; font-size: clamp(.55rem, 1.1vw, .75rem); padding: 2px 8px; }
      .mc-pose-wrap .ewf27-waist { position: absolute; z-index: 3; pointer-events: none; filter: drop-shadow(0 0 14px var(--ewf23-glow, rgba(255,215,0,.85))); }
    `;
    document.head.appendChild(st);
  }
  function decorateBookShowChamps() {
    const sess = window.activeShowSession, box = $('bookShowBoutsContainer');
    if (!sess || !box) return;
    ch27Styles();
    const h = ch27Holders();
    // the show's colours: its main colour for the tag, its headline colour for the words (Raw red/black, SmackDown blue/white...)
    try {
      const pl = paletteFor(sess.showKey);
      box.style.setProperty('--c27bg', pl.bg); box.style.setProperty('--c27fg', pl.head === pl.bg ? '#fff' : pl.head);
      box.style.setProperty('--c27bd', pl.glow); box.style.setProperty('--c27gl', pl.glow + '88');
      box.style.setProperty('--c27al', pl.glow);
    } catch (e) {}
    [...box.querySelectorAll('.bs-bout-strip')].forEach((row, idx) => {
      const bt = sess.bouts[idx];
      if (!bt || bt.status === 'completed' || row.querySelector('.ewf27-tags')) return;
      const ps = (bt.participants || []).filter(Boolean);
      const champs = ch27Champs(bt, h);
      const code = bt.isTitleMatch ? (/^tag/.test(bt.titleCode || '') ? 'tag' : bt.titleCode) : null;
      [...row.querySelectorAll('.bsb-fighter')].forEach(f => {
        const srcs = [...f.querySelectorAll('img')].map(i => i.getAttribute('src'));
        const who = ps.filter(w => srcs.includes(w.image));
        if (!who.length) return;
        const tags = document.createElement('div'); tags.className = 'ewf27-tags';
        const isChamp = code && champs.length && who.every(w => champs.includes(w.id));
        if (code && champs.length && ['1v1', 'tag', 'triple', 'fatal'].includes(bt.formatKey)) {
          tags.innerHTML += isChamp ? `<span class="ewf27-chip ch"><img src="${esc(ch27Img(code, champs[0]))}" alt="">${who.length > 1 ? 'CHAMPIONS' : 'CHAMPION'}</span>` : `<span class="ewf27-chip cl">${who.length > 1 ? 'CHALLENGERS' : 'CHALLENGER'}</span>`;
        }
        const also = [...new Set(who.flatMap(w => ch27Held(w.id, h).filter(c => !(isChamp && c === code)).map(c => c + '|' + w.id)))];
        if (also.length) tags.innerHTML += `<span class="ewf27-also">${code ? 'ALSO HOLDS' : 'CHAMP'} ${also.map(k => { const [c, id] = k.split('|'); return `<img src="${esc(ch27Img(c, id))}" alt="${CH27[c]}" title="${CH27[c]} CHAMPION">`; }).join('')}</span>`;
        if (!tags.innerHTML) return;
        const nm = f.querySelector('.bsb-fighter-name');
        if (nm) { const col = document.createElement('div'); col.style.cssText = 'display:flex; flex-direction:column; min-width:0;' + (f.classList.contains('right-side') ? 'align-items:flex-end;' : ''); nm.parentNode.insertBefore(col, nm); col.appendChild(nm); col.appendChild(tags); }
        else f.appendChild(tags);
      });
    });
  }
  // BATCH 28 (Nicko): a universe bulletin (e.g. the secret limo meeting) and its Bret tip waited for nothing and popped up
  // over the new champion celebration. They now wait until the champion screen (or any other big screen) has gone.
  function wrapBulletinWait() {
    const orig = window.showUniverseBulletin;
    if (typeof orig !== 'function' || orig.__b28) return;
    const w = function () {
      const args = arguments, self = this;
      if (document.querySelector('#ewf24Champ, #ewf27CountOut') && typeof window.ewfWhenScreenFree === 'function') {
        window.ewfWhenScreenFree(() => orig.apply(self, args), 600000);
        return;
      }
      return orig.apply(this, arguments);
    };
    w.__b28 = true;
    window.showUniverseBulletin = w;
    try { showUniverseBulletin = w; } catch (e) {}
  }
  function wrapBookShowChamps() {
    const orig = window.renderBookShowCardModal;
    if (typeof orig !== 'function' || orig.__b27c) return;
    const w = function () { const r = orig.apply(this, arguments); try { decorateBookShowChamps(); } catch (e) { console.warn('champ tags', e); } return r; };
    w.__b27c = true;
    window.renderBookShowCardModal = w;
  }
  function decorateMatchCardChamps() {
    const ov = $('matchCardOverlay'), m = typeof activeBookedMatch !== 'undefined' ? activeBookedMatch : null;
    if (!ov || !m) return;
    ch27Styles();
    const h = ch27Holders(), ps = (m.participants || []).filter(Boolean);
    const champs = ch27Champs(m, h);
    const code = m.isTitleMatch ? (/^tag/.test(m.titleCode || '') ? 'tag' : m.titleCode) : null;
    ov.querySelectorAll('.ewf27-mctag, .ewf27-waist').forEach(e => e.remove());
    ov.querySelectorAll('.mc-nameplate').forEach(pl => {
      const names = [...pl.querySelectorAll('.mc-name')].map(n => n.textContent.trim().toUpperCase());
      const who = ps.filter(w => names.includes(String(w.name).toUpperCase()));
      if (!who.length) return;
      const isChamp = code && champs.length && who.every(w => champs.includes(w.id));
      const sub = pl.querySelector('.mc-substat');
      if (isChamp) {
        if (sub) sub.style.display = 'none';
        pl.insertAdjacentHTML('beforeend', `<div class="ewf27-mctag ch">👑 ${CH27[code]} CHAMPION${who.length > 1 ? 'S' : ''}</div>`);
      } else if (code && champs.length && sub) sub.textContent = who.length > 1 ? 'CHALLENGERS' : 'CHALLENGER';
      // BATCH 30 (Nicko: the tag team card looked weird): on a TEAM plate the belts go on their own line under the names
      // (they were squeezed in beside them and ran off the screen). A belt the pair hold together shows once
      // ("TAG TEAM CHAMPIONS"); a belt one of them holds alone says whose it is ("KANE: INTERCONTINENTAL").
      const team = who.length > 1;
      let also = who.flatMap(w => ch27Held(w.id, h).filter(c => !(isChamp && c === code)).map(c => [c, w.id]));
      const seen30 = new Set();
      also = also.filter(([c]) => { if (seen30.has(c)) return false; seen30.add(c); return true; });
      const label30 = (c, id) => {
        const both = who.every(w => ch27Held(w.id, h).includes(c));
        if (!team) return `${CH27[c]} CHAMPION`;
        if (both) return `${CH27[c]} CHAMPIONS`;
        const w = who.find(x => x.id === id); const short = w ? String(w.name).toUpperCase().replace(/^THE /, '').split(' ').pop() : '';
        return `${short}: ${CH27[c]}`;
      };
      let row = pl;
      if (team) {
        pl.classList.add('ewf30-teamplate');
        row = document.createElement('div'); row.className = 'ewf30-chips';
        pl.querySelectorAll('.ewf27-mctag').forEach(t => row.appendChild(t));
        pl.appendChild(row);
      }
      also.slice(0, team ? 3 : 2).forEach(([c, id]) => row.insertAdjacentHTML('beforeend', `<div class="ewf27-mctag also"><img src="${esc(ch27Img(c, id))}" alt="">${label30(c, id)}</div>`));
      if (team && !row.children.length) row.remove();
    });
    // BATCH 30: keep every name plate on the screen (a tag team's plate ran off the right-hand edge on the tablet)
    const keepIn = () => {
      ov.querySelectorAll('.mc-nameplate').forEach(pl => {
        pl.style.translate = '';
        const r = pl.getBoundingClientRect(), W = window.innerWidth, pad = 12;
        let dx = 0;
        if (r.right > W - pad) dx = (W - pad) - r.right;
        if (r.left + dx < pad) dx = pad - r.left;
        if (dx) pl.style.translate = `${Math.round(dx)}px 0`;
      });
    };
    [60, 400, 1200].forEach(t => setTimeout(keepIn, t));
    if (!ov.__ewf30keep) { ov.__ewf30keep = true; window.addEventListener('resize', () => { if (ov.isConnected) keepIn(); }); }
    // the champ wears the belt (one-on-one cards)
    if (!code || code === 'tag' || champs.length !== 1) return;
    ov.querySelectorAll('.mc-flank').forEach(fl => {
      const img = fl.querySelector('.mc-pose-img'), wrap = fl.querySelector('.mc-pose-wrap');
      const w = ps.find(x => x && img && (img.getAttribute('alt') || '').toUpperCase() === String(x.name).toUpperCase());
      if (!img || !wrap || !w || w.id !== champs[0]) return;
      const belt = document.createElement('img'); belt.className = 'ewf27-waist'; belt.src = ch27Img(code, w.id); belt.alt = '';
      wrap.appendChild(belt);
      const place = () => {
        if (!belt.isConnected) return;
        const d = ewfDrawn(img), wr = wrap.getBoundingClientRect();   // BATCH 28: where the picture is really drawn
        if (!d.height) return;
        const f0 = (window.ewfBeltFit && window.ewfBeltFit(w.id)) || { y: 0.68 };
        const fit = Object.assign({}, f0, f0.mc || {});   // BATCH 29: a superstar can have a separate match card fit (mc)
        const bh = d.height * 0.17 * (fit.s || 1);
        belt.style.height = bh + 'px';
        belt.style.left = (d.left - wr.left + d.width / 2 + (fit.x || 0) * d.width) + 'px';
        belt.style.top = (d.top - wr.top + d.height * fit.y - bh / 2) + 'px';
        belt.style.transform = 'translateX(-50%)';
      };
      window.addEventListener('resize', place);
      if (img.complete) place(); else img.addEventListener('load', place);
      setTimeout(place, 400); setTimeout(place, 1200);
    });
  }
  function wrapCardBrand() {
    const orig = window.launchMatchCardOverlay;
    if (typeof orig !== 'function' || orig.__b23) return;
    const w = function () { const r = orig.apply(this, arguments); try { brandMatchCard(); } catch (e) { console.warn('card brand', e); } try { decorateMatchCardChamps(); } catch (e) { console.warn('card champs', e); } return r; };
    w.__b23 = true;
    window.launchMatchCardOverlay = w;
  }

  // BATCH 23 (Nicko): picking a legendary pair in Teams fills in their name (THE BLOODLINE, ROCK 'N' SOCK...)
  function legendAutoName() {
    const a = $('alliance1Select'), b = $('alliance2Select'), nm = $('allianceNameInput');
    if (!a || !b || !nm || a.__b23) return;
    a.__b23 = true;
    const fill = () => {
      // BATCH 25 (Nicko: Triple H & Mankind came up as BLOODLINE): the form opens with an existing team loaded, so
      // changing the partners kept that team's name and colour. Now: an existing pair loads its own name and colour,
      // and a name that belongs to a different team is cleared so the new team starts fresh.
      let teams = []; try { teams = getAlliances() || []; } catch (e) {}
      const col = $('allianceColorSelect');
      const same = teams.find(t => t && ((t.p1 === a.value && t.p2 === b.value) || (t.p1 === b.value && t.p2 === a.value)));
      if (same && a.value && b.value) {
        nm.value = same.name || ''; nm.dataset.ewfAuto = ''; if (col) col.value = same.color || '';
        nm.dispatchEvent(new Event('input')); return;
      }
      const now = nm.value.trim().toUpperCase();
      if (now && teams.some(t => t && (t.name || '').trim().toUpperCase() === now)) { nm.value = ''; nm.dataset.ewfAuto = ''; if (col) col.value = ''; }
      const leg = (window.EWF_LEGENDS || []).find(l => a.value && b.value && a.value !== b.value && l.ids.includes(a.value) && l.ids.includes(b.value));
      const cur = nm.value.trim();
      if (leg && (!cur || cur === nm.dataset.ewfAuto)) { nm.value = leg.name; nm.dataset.ewfAuto = leg.name; }
      else if (!leg && cur && cur === nm.dataset.ewfAuto) { nm.value = ''; nm.dataset.ewfAuto = ''; }
      nm.dispatchEvent(new Event('input'));   // refresh the preview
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
    // BATCH 27 (Nicko): run-ins, ambushes, cheating and other interference in THIS match go to the top (latest first)
    if (runIns.serial === (window.__ewfMatchSerial || 0)) runIns.list.slice(-2).reverse().forEach((t, i) => add(99 - i, t.ic, t.html, '#ff1744'));
    lines.sort((x, y) => y.pri - x.pri);
    const seen = new Set();
    return lines.filter(l => { const k = l.ic + l.html; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 4);
  }
  // BATCH 27: remember interference that happens while this match is on screen
  const runIns = { serial: -1, list: [] };
  function noteRunIn(text) {
    const serial = window.__ewfMatchSerial || 0;
    let live = false; try { live = !!(isMatchInProgressLooping || isRunInActive); } catch (e) {}
    if (!live) return;
    if (runIns.serial !== serial) { runIns.serial = serial; runIns.list = []; }
    let t = String(text || '').trim();
    const em = t.match(/^(\p{Extended_Pictographic}\uFE0F?)\s*/u);
    const ic = em ? em[1] : '🚨';
    if (em) t = t.slice(em[0].length);
    const k = t.indexOf(':');
    const html = k > 0 && k < 40 ? `<b>${esc(t.slice(0, k))}</b>:${esc(t.slice(k + 1)).replace(/\s*\(Time:[^)]*\)/, '')}` : esc(t);
    runIns.list.push({ ic, html });
    try { const box = $('ewf23Info'); if (box && box.offsetParent) renderMatchInfo(); } catch (e) {}
  }
  function wrapRunInLog() {
    const orig = window.saveHistoryLog;
    if (typeof orig !== 'function' || orig.__b27r) return;
    const w = function (text, type) {
      const r = orig.apply(this, arguments);
      try { if (type === 'interference') noteRunIn(text); } catch (e) {}
      return r;
    };
    w.__b27r = true;
    window.saveHistoryLog = w;
    try { saveHistoryLog = w; } catch (e) {}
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
    step.querySelectorAll('button[onclick*="showInterferenceMenu"], #settleRivalryBtn, #ewf27CountBtn').forEach(btn => {   // BATCH 27: + COUNT OUT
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
    // BATCH 27 (Nicko): Survivor Series / Elimination teams (first half v second half). A legendary pair on the same
    // team walks out together; the rest of their team still gets their own entrances.
    if (m && m.formatKey === 'survivor' && p.length >= 4) { const n = Math.floor(p.length / 2); return [p.slice(0, n), p.slice(n)]; }
    return [];
  }
  // BATCH 29 (Nicko): when a legendary team wins, their TEAM video plays as the victory video (not just one of them)
  function wrapTeamVictory() {
    const orig = window.loadAndPlayYouTube;
    if (typeof orig !== 'function' || orig.__b29tv) return;
    const w = function (url, isCashIn, hideMITB, isVictory) {
      const args = Array.prototype.slice.call(arguments);
      try {
        const m = typeof activeBookedMatch !== 'undefined' ? activeBookedMatch : null;
        const cw = typeof currentPlayingWrestler !== 'undefined' ? currentPlayingWrestler : null;
        if (isVictory && m && cw && cw.id) {
          const side = teamSides(m).find(sd => sd.some(x => x.id === cw.id));
          const team = side && TEAM_THEMES.find(t => t.ids.includes(cw.id) && t.ids.every(id => side.some(x => x.id === id)));
          if (team) { args[0] = team.url; try { currentPlayingWrestler = Object.assign({}, cw, { name: team.name, youtubeUrl: team.url, __team24: true }); } catch (e) {} }
        }
      } catch (e) {}
      return orig.apply(this, args);
    };
    w.__b29tv = true;
    window.loadAndPlayYouTube = w;
    try { loadAndPlayYouTube = w; } catch (e) {}
  }
  // BATCH 29 (Nicko): a tidier LEVEL UP screen. "PROMOTED TO" small with the title on one line, a gold LEVEL badge,
  // the padlock in a framed CLASSIFIED box (a gold ? once it breaks), one button that fits, over a darkened arena picture.
  function luStyles() {
    if ($('ewf29LuCss')) return;
    const st = document.createElement('style'); st.id = 'ewf29LuCss';
    st.textContent = `
      #levelUpOverlay.ewf29-lu { gap: 2vh; background: radial-gradient(ellipse 60% 55% at 50% 45%, rgba(255,200,0,.20), rgba(0,0,0,.55) 60%, rgba(0,0,0,.9) 100%), linear-gradient(rgba(0,0,0,.72), rgba(0,0,0,.82)), url('show_bg.png') center/cover no-repeat, #000 !important; }
      #levelUpOverlay.ewf29-lu::before { content: ''; position: absolute; inset: 0; pointer-events: none; background: repeating-conic-gradient(from 0deg at 50% 45%, rgba(255,215,0,.06) 0 6deg, transparent 6deg 14deg); }
      #levelUpOverlay.ewf29-lu > * { position: relative; z-index: 1; }
      #levelUpOverlay.ewf29-lu .level-up-title { margin: 0; line-height: 1; max-width: 94vw; }
      #levelUpOverlay.ewf29-lu .level-up-title .k { display: block; font-size: clamp(.85rem, 2.4vh, 1.4rem); letter-spacing: .5em; color: #fff; opacity: .85; text-shadow: 0 2px 8px #000; margin-bottom: 1.2vh; }
      #levelUpOverlay.ewf29-lu .level-up-title .t { display: block; font-size: clamp(1.5rem, min(6.4vh, 4.6vw), 3.8rem); white-space: nowrap; }
      #levelUpOverlay.ewf29-lu .level-up-rank { margin: 0; display: inline-block; background: linear-gradient(180deg, #ffe066, #b8860b); color: #1a1200; padding: .7vh 2.4vh; font-size: clamp(1rem, 3vh, 1.7rem); letter-spacing: 1px; transform: skewX(-8deg); border: 2px solid #fff3b0; box-shadow: 0 0 24px rgba(255,200,0,.55); }
      #levelUpOverlay.ewf29-lu #levelUpPadlockContainer { display: flex !important; width: min(32vh, 250px); height: min(32vh, 250px); margin: 1vh 0 1.6vh; border: 3px solid #ffd700; background: radial-gradient(circle at 50% 45%, #2a2208, #0b0904 70%); box-shadow: 0 0 40px rgba(255,200,0,.35), inset 0 0 40px rgba(0,0,0,.9); }
      #levelUpOverlay.ewf29-lu #levelUpPadlockContainer::after { content: 'CLASSIFIED'; position: absolute; bottom: -1.5vh; left: 50%; transform: translateX(-50%); z-index: 6; background: #d50000; color: #fff; font-family: 'Russo One', sans-serif; font-size: clamp(.7rem, 1.8vh, 1rem); letter-spacing: .3em; padding: .4vh 1.4vh; border: 2px solid #fff; white-space: nowrap; }
      #levelUpOverlay.ewf29-lu .padlock-silhouette { opacity: .12; }
      #levelUpOverlay.ewf29-lu .padlock-icon { font-size: min(13vh, 6rem); }
      #levelUpOverlay.ewf29-lu .ewf29-q { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-family: 'Russo One', sans-serif; font-size: min(20vh, 9rem); color: #ffd700; text-shadow: 0 0 30px rgba(255,200,0,.9); opacity: 0; transform: scale(.4); transition: all .45s cubic-bezier(.2,1.4,.4,1) .25s; z-index: 4; }
      #levelUpOverlay.ewf29-lu #levelUpPadlockContainer.shattering .ewf29-q { opacity: 1; transform: scale(1); }
      #levelUpOverlay.ewf29-lu #unlockedItemBox { display: none !important; }
      #levelUpOverlay.ewf29-lu #levelUpCloseBtn { max-width: none !important; white-space: nowrap; margin-top: 1.4vh !important; }
    `;
    document.head.appendChild(st);
  }
  function wrapLevelUpScreen() {
    const orig = window.showPadlockShatterModal;
    if (typeof orig !== 'function' || orig.__b29) return;
    const w = function (tier) {
      const r = orig.apply(this, arguments);
      try {
        const ov = $('levelUpOverlay'); if (!ov) return r;
        const locked = tier && tier.unlockType !== 'none';
        ov.classList.toggle('ewf29-lu', !!locked);
        if (!locked) return r;
        luStyles();
        const t = $('levelUpTitleText'), rk = $('levelUpRankText'), pc = $('levelUpPadlockContainer'), btn = $('levelUpCloseBtn');
        if (t) t.innerHTML = `<span class="k">PROMOTED TO</span><span class="t">${esc(String(tier.title || 'EXECUTIVE').toUpperCase())}!</span>`;
        if (rk) rk.textContent = `⭐ LEVEL ${tier.level} ⭐`;
        if (pc && !pc.querySelector('.ewf29-q')) { const q = document.createElement('div'); q.className = 'ewf29-q'; q.textContent = '?'; pc.appendChild(q); }
        if (btn) btn.textContent = '🎁 REVEAL YOUR REWARD ➔';
      } catch (e) { console.warn('level up screen', e); }
      return r;
    };
    w.__b29 = true;
    window.showPadlockShatterModal = w;
    try { showPadlockShatterModal = w; } catch (e) {}
  }
  let entered29 = null;
  (function () {   // "rush to the ring" empties the queue on purpose: no safety net then
    const t = () => { const o = window.skipDirectlyToMatchSimulation; if (typeof o !== 'function' || o.__b29) return; const w = function () { window.__ewfSkipEntr29 = true; try { return o.apply(this, arguments); } finally { setTimeout(() => { window.__ewfSkipEntr29 = false; }, 1000); } }; w.__b29 = true; window.skipDirectlyToMatchSimulation = w; };
    setTimeout(t, 800);
  })();
  function wrapTeamThemes() {
    const orig = window.playNextQuickMatchEntrant;
    if (typeof orig !== 'function' || orig.__b24) return;
    const w = function () {
      // BATCH 29 (Nicko: DX walked out, NEXT COMPETITOR went straight to the bell and the Brothers of Destruction never
      // came out). Safety net: remember who has walked out in this match; if the queue is empty but someone hasn't had
      // their entrance yet, they're put back in the queue instead of skipping to the match.
      try {
        const m0 = typeof activeBookedMatch !== 'undefined' ? activeBookedMatch : null;
        const ps0 = ((m0 && m0.participants) || []).filter(Boolean);
        const sig = ps0.map(x => x.id).join(',');
        if (typeof quickMatchQueue !== 'undefined' && Array.isArray(quickMatchQueue)) {
          if (!entered29 || entered29.sig !== sig || quickMatchQueue.length >= ps0.length) entered29 = { sig, ids: new Set() };
          if (!quickMatchQueue.length && ps0.length && !window.__ewfSkipEntr29 && !['rumble', 'mitb', 'kotr'].includes(m0.formatKey) && !(typeof isMatchInProgressLooping !== 'undefined' && isMatchInProgressLooping)) {
            const missing = ps0.filter(x => !entered29.ids.has(x.id));
            if (missing.length && missing.length < ps0.length) { console.warn('entrances: putting back', missing.map(x => x.name)); quickMatchQueue.push(...missing); }
          }
        }
      } catch (e) {}
      try {
        const m = typeof activeBookedMatch !== 'undefined' ? activeBookedMatch : null;
        const q = typeof quickMatchQueue !== 'undefined' ? quickMatchQueue : null;
        const first = q && q[0];
        if (m && first && !first.isSpecialReferee && !first.__team24) {
          const side = teamSides(m).find(sd => sd.some(x => x.id === first.id));
          const team = side && TEAM_THEMES.find(t => t.ids.includes(first.id) && t.ids.every(id => side.some(x => x.id === id)));   // BATCH 27: both of the team on this side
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
      const r = orig.apply(this, arguments);
      try {   // BATCH 29: who just walked out (a team counts for both)
        const cw = typeof currentPlayingWrestler !== 'undefined' ? currentPlayingWrestler : null;
        if (cw && entered29 && !cw.isSpecialReferee) {
          entered29.ids.add(cw.id);
          if (cw.__team24) { const t = TEAM_THEMES.find(x => x.ids.includes(cw.id)); if (t) t.ids.forEach(id => entered29.ids.add(id)); }
        }
      } catch (e) {}
      // BATCH 29: "Next Competitor (2 Left)" when the two left are one team walking out together: count entrances, not people
      try {
        const m = typeof activeBookedMatch !== 'undefined' ? activeBookedMatch : null, q = typeof quickMatchQueue !== 'undefined' ? quickMatchQueue : [];
        const btn = $('nextEntrantBtn');
        if (m && btn && q.length > 1 && /Left\)/i.test(btn.innerText)) {
          let n = q.length;
          teamSides(m).forEach(sd => TEAM_THEMES.forEach(t => { if (t.ids.every(id => sd.some(x => x.id === id) && q.some(x => x && x.id === id))) n--; }));
          btn.innerText = `Next Competitor (${n} Left) ➔`;
        }
      } catch (e) {}
      return r;
    };
    w.__b24 = true;
    window.playNextQuickMatchEntrant = w;
  }


  /* ==========================================================================
     BATCH 24 (Nicko): NEW CHAMPION celebration. Every time a belt changes hands in a match (after the
     "first ever champion" screen), a title celebration in the style of the show it happened on:
     the show's picture, torn frame and colours, the champion holding the belt, confetti.
     ========================================================================== */
  // BATCH 28: where a picture is really drawn inside its box (object-fit: contain + object-position)
  function ewfDrawn(img) {
    const r = img.getBoundingClientRect(), nw = img.naturalWidth || 2, nh = img.naturalHeight || 3, cs = getComputedStyle(img);
    let w = r.width, h = r.height;
    if (/contain|scale-down/.test(cs.objectFit) && r.width && r.height) { if (r.width / r.height > nw / nh) { h = r.height; w = h * nw / nh; } else { w = r.width; h = w * nh / nw; } }
    const pos = String(cs.objectPosition || '50% 50%').split(/\s+/);
    const at = (v, free) => /%$/.test(v) ? parseFloat(v) / 100 * free : (/px$/.test(v) ? parseFloat(v) : free * ({ left: 0, top: 0, center: .5, right: 1, bottom: 1 }[v] ?? .5));
    return { left: r.left + at(pos[0] || '50%', r.width - w), top: r.top + at(pos[1] || '50%', r.height - h), width: w, height: h };
  }
  window.ewfDrawn = ewfDrawn;
  const CH_KEY = 'ewf_champ_seen', REIGN_KEY = 'ewf_champ_reigns';
  const WAIST24 = 0.68;   // how far down the pose picture the waist is (0 = top of the head, 1 = bottom)
  // BATCH 24 (Nicko): fine-tuned per superstar. y = waist height in the picture, x = nudge sideways (part of the picture's width, + = right),
  // s = belt size (1 = normal, BATCH 27)
  const BELT_FIT = {   // BATCH 27 (Nicko, 10 Dec): re-tuned after checking all 11 side by side
    'default-stonecold': { y: 0.66, s: 1.15 }, 'default-kane': { y: 0.76, x: -0.03, s: 1.15 }, 'default-theundertaker': { y: 0.66, s: 1.15 },
    'default-therock': { y: 0.68, x: 0.04, s: 1.15 }, 'vault-romanreigns': { y: 0.64 }, 'default-romanreigns': { y: 0.64 }, 'default-tripleh': { y: 0.66, x: 0.04, s: 1.2, mc: { s: 1.4 } },
    'vault-johncena': { y: 0.81, x: -0.035, s: 1.15 }, 'default-mankind': { y: 0.71, s: 1.15 }, 'default-sethrollins': { y: 0.68, s: 1.08 }, 'vault-cmpunk': { y: 0.72, s: 1.15 }, 'vault-penta': { y: 0.75, x: 0.03, s: 1.07, mc: { x: 0.07, s: 1.35 } },
    'default-shawnmichaels': { y: 0.70 }, 'vault-codyrhodes': { y: 0.79, s: 1.12, mc: { y: 0.755, s: 1.35 } }   // BATCH 30: on his own white belt, not his hands
  };
  window.ewfBeltFit = id => BELT_FIT[id] || { y: WAIST24 };

  /* BATCH 26 (Nicko): BELT DESIGNS. Some titles come in more than one design (the WWF World title that came with
     Kane's figure, Cena's US spinner). Ellis picks which one the new champion wears on the celebration screen, and it
     stays for that whole reign, everywhere the belt shows. A new reign starts from the standard belt again. */
  const DESIGN_KEY = 'ewf_belt_choice';
  const DESIGNS = {
    whc: [{ src: 'whc.png', name: 'EWF' }, { src: 'whc_wwf.png', name: 'WWF', when: () => { try { return getUnlockedWrestlers().some(w => w.id === 'default-kane'); } catch (e) { return false; } } }],
    us: [{ src: 'us_title.png', name: 'CLASSIC' }, { src: 'us_title_cena.png', name: 'SPINNER' }]
  };
  const designsFor = code => (DESIGNS[code] || []).filter(d => !d.when || d.when());
  function chosenDesign(code) {   // the design for the CURRENT reign, or null for the standard look
    try {
      const c = (LS.get(DESIGN_KEY, {}) || {})[code];
      const h = getTitleHolders() || {};
      if (c && c.holder && c.holder === h[code]) return c.src;
    } catch (e) {}
    return null;
  }
  function chooseDesign(code, holder, src) { const all = LS.get(DESIGN_KEY, {}) || {}; all[code] = { holder, src }; LS.set(DESIGN_KEY, all); swapBeltImages(); }
  window.ewfBeltDesign = chosenDesign;
  // the US belt already goes through one function: use the reign's choice first
  function wrapUsImg() {
    const orig = window.ewfUsImg;
    if (typeof orig !== 'function' || orig.__b26) return;
    const w = function (holderId) { const h = (getTitleHolders() || {}); const c = chosenDesign('us'); if (c && holderId && holderId === h.us) return c; return orig.apply(this, arguments); };
    w.__b26 = true; window.ewfUsImg = w; try { ewfUsImg = w; } catch (e) {}
  }
  // the World title picture is used all over the app: swap it wherever it shows while this reign's design is set
  function swapBeltImages() {
    const c = chosenDesign('whc');
    document.querySelectorAll('img').forEach(img => {
      if (img.closest && img.closest('.ewf26-designs')) return;
      const src = img.getAttribute('src') || '';
      if (img.dataset.ewfWhc && src === img.dataset.ewfWhcTo && (!c || c !== src)) { img.setAttribute('src', img.dataset.ewfWhc); delete img.dataset.ewfWhc; delete img.dataset.ewfWhcTo; return; }
      if (c && c !== 'whc.png' && /(^|\/)whc\.png$/.test(src)) { img.dataset.ewfWhc = src; img.dataset.ewfWhcTo = c; img.setAttribute('src', c); }
    });
  }
  // the picker on the celebration screen
  function addDesignPicker(el, code, holder) {
    const opts = designsFor(code);
    if (opts.length < 2 || !el) return;
    const belts = [...el.querySelectorAll('.belt')];   // BATCH 28: one per tag champ
    const cur = chosenDesign(code) || (code === 'us' && typeof window.ewfUsImg === 'function' ? window.ewfUsImg(String(holder)) : opts[0].src);
    const row = document.createElement('div');
    row.className = 'ewf26-designs';
    row.innerHTML = `<div class="lbl">WHICH BELT IS THE CHAMP WEARING?</div><div class="opts">${opts.map(o => `<button type="button" data-src="${esc(o.src)}" class="${o.src === cur ? 'on' : ''}"><img src="${esc(o.src)}" alt=""><span>${esc(o.name)}</span></button>`).join('')}</div>`;
    row.querySelectorAll('button').forEach(b => {
      b.querySelector('img').onerror = () => b.remove();   // the picture isn't in the folder yet
      b.onclick = () => {
        row.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
        const src = b.getAttribute('data-src');
        chooseDesign(code, holder, src);
        belts.forEach(belt => { belt.src = src; try { belt.animate([{ transform: 'translateX(-50%) scale(.6)' }, { transform: 'translateX(-50%) scale(1)' }], { duration: 350, easing: 'cubic-bezier(.2,1.4,.4,1)' }); } catch (e) {} });
        try { const a = new Audio('title_clink.mp3'); a.volume = .8; a.play().catch(() => {}); } catch (e) {}
      };
    });
    if (cur) belts.forEach(belt => { belt.src = cur; });
    el.appendChild(row);
    setTimeout(() => { if (row.querySelectorAll('button').length < 2) row.remove(); }, 1500);
  }

  const CH_BELTS = {
    whc: ['World Heavyweight Championship', () => 'whc.png'],
    ic: ['Intercontinental Championship', () => 'ic_title.png'],
    us: ['United States Championship', id => (typeof window.ewfUsImg === 'function' ? window.ewfUsImg(id) : 'us_title.png')],
    hardcore: ['Hardcore Championship', () => 'hardcore.png'],
    tag: ['World Tag Team Championship', () => 'tag_title.png']
  };
  const chHolders = () => {
    let h = {}; try { h = getTitleHolders() || {}; } catch (e) {}
    const tag = h.tag1 && h.tag2 ? [h.tag1, h.tag2].sort().join('|') : null;
    return { whc: h.whc || null, ic: h.ic || null, us: h.us || null, hardcore: h.hardcore || null, tag };
  };
  const lastTitleLog = () => {
    try { const e = (getHistory() || []).find(x => x && (x.type === 'title-change' || /NEW CHAMPION/i.test(x.text || ''))); return e ? `${e.time}|${e.text}` : ''; } catch (e) { return ''; }
  };
  function addReign(code, holder) {
    const r = LS.get(REIGN_KEY, {}) || {};
    r[code] = r[code] || {};
    r[code][holder] = (r[code][holder] || 0) + 1;
    LS.set(REIGN_KEY, r);
    return r[code][holder];
  }
  // the first-ever-champion screen (js/12) calls this so the same title win isn't celebrated twice
  window.ewfChampSeenSync = function () {
    const h = chHolders(), old = (LS.get(CH_KEY, null) || {}).h || {};
    Object.keys(h).forEach(k => { if (h[k] && h[k] !== old[k]) addReign(k, h[k]); });
    LS.set(CH_KEY, { h, log: lastTitleLog() });
  };
  let chShowKey = 'none', chPending = null;
  const chQueue = [];
  const chLastPrev = {};
  // BATCH 26: queue a celebration for every NEW CHAMPION result (the only place a title is won in a match)
  function wrapChampLog() {
    const orig = window.saveHistoryLog;
    if (typeof orig !== 'function' || orig.__b26) return;
    const w = function (text) {
      const r = orig.apply(this, arguments);
      try {
        if (/^🏆 NEW CHAMPION:/.test(String(text || ''))) {
          const fc = LS.get('ewf_first_champ', null);
          const NAMES = { whc: /World Heavyweight/i, ic: /Intercontinental/i, us: /United States/i, hardcore: /Hardcore Championship/i, tag: /Tag Team/i };
          const code = Object.keys(NAMES).find(k => NAMES[k].test(text));
          if (code && !(fc && fc.state !== 'done')) {
            const seen = LS.get(CH_KEY, null) || {};
            let sk = 'none';
            try { sk = (window.activeShowSession && window.activeShowSession.showKey) || (typeof activeBookedMatch !== 'undefined' && activeBookedMatch && activeBookedMatch.showKey) || chShowKey || 'none'; } catch (e) {}
            const holder = chHolders()[code];
            const lp = chLastPrev[code];
            let prevVal = (lp && lp.to === holder) ? lp.prev : (seen.h || {})[code];
            if (prevVal && prevVal === holder) prevVal = '?';   // don't know who they took it from: just say they won it
            chQueue.push({ code, holder, prev: Object.assign({}, seen.h || {}, { [code]: prevVal }), sk, at: Date.now() });
          }
        }
      } catch (e) {}
      return r;
    };
    w.__b26 = true; window.saveHistoryLog = w; try { saveHistoryLog = w; } catch (e) {}
  }
  function champTick() {
    // remember which show the last match was on, for the styling
    try {
      const m = typeof activeBookedMatch !== 'undefined' ? activeBookedMatch : null;
      const live = typeof isMatchInProgressLooping !== 'undefined' && isMatchInProgressLooping;
      if (live && m) chShowKey = m.showKey || (window.activeShowSession && window.activeShowSession.showKey) || 'none';
    } catch (e) {}
    const seen = LS.get(CH_KEY, null);
    const h = chHolders();
    if (!seen) { Object.keys(h).forEach(k => { if (h[k]) addReign(k, h[k]); }); LS.set(CH_KEY, { h, log: lastTitleLog() }); return; }
    const fc = LS.get('ewf_first_champ', null);
    // BATCH 26: celebrations come from the NEW CHAMPION results queued below, one per title win, in order.
    // Anything else (stories, Dad's tools, belts handed out quietly) just updates the records silently.
    if (!chPending && chQueue.length) {
      const q = chQueue[0];
      if (Date.now() - q.at < 600 && !window.__ewfChampNow) return;   // let the result screen go first
      chPending = { codes: [q.code], prev: q.prev, sk: q.sk, holder: q.holder };
    }
    if (!chPending) {
      const changed = Object.keys(h).filter(k => h[k] && h[k] !== (seen.h || {})[k]);
      changed.forEach(k => { chLastPrev[k] = { prev: (seen.h || {})[k] || null, to: h[k] }; });   // who had it before
      if (changed.length || JSON.stringify(h) !== JSON.stringify(seen.h)) window.ewfChampSeenSync();
      return;
    }
    if (false) {
      const changed = Object.keys(h).filter(k => h[k] && h[k] !== (seen.h || {})[k]);
      const log = lastTitleLog();
      if (!changed.length) {   // belts vacated or nothing new: just keep track
        if (JSON.stringify(h) !== JSON.stringify(seen.h) || log !== seen.log) LS.set(CH_KEY, { h, log });
        return;
      }
      // only a title won in a match gets the screen (it logs NEW CHAMPION). Dad's tools, stories and the
      // first-ever champion (it has its own screen) just update quietly.
      if (log === seen.log || (fc && fc.state !== 'done') || changed.length > 2) { window.ewfChampSeenSync(); return; }
      // BATCH 25: two belts can change at once (one handed out quietly). Celebrate the one the NEW CHAMPION result names.
      const NAMES = { whc: /World Heavyweight/i, ic: /Intercontinental/i, us: /United States/i, hardcore: /Hardcore/i, tag: /Tag Team/i };
      const named = changed.filter(k => NAMES[k] && NAMES[k].test(log));
      if (named.length) changed.sort((x, y) => (named.includes(y) ? 1 : 0) - (named.includes(x) ? 1 : 0));
      else if (changed.length > 1) { window.ewfChampSeenSync(); return; }
      chPending = { codes: changed, prev: seen.h || {}, sk: chShowKey };
    }
    // wait for a clear screen (the match summary, cutscenes and videos first)
    const vis = id => { const e = $(id); return !!(e && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden'); };
    if (typeof isMatchInProgressLooping !== 'undefined' && isMatchInProgressLooping) return;
    if (window.ewfScreenBusy && window.ewfScreenBusy()) return;
    if (window.ewfVideoPlaying && window.ewfVideoPlaying()) return;
    if (['universalSummaryOverlay', 'levelUpOverlay', 'unlockShowcaseOverlay', 'welcomeInductionModal'].some(vis)) return;
    if (document.querySelector('.ewf-tut-bubble, .ewfp-scene, #ewf22Rules, #ewf24Champ')) return;
    if (vis('simMatchModal') || vis('eventHighlightsModal') || vis('bookShowFinaleOverlay')) return;
    const p = chPending; chPending = null; chQueue.shift();
    window.ewfChampSeenSync();
    const holder = p.holder || chHolders()[p.codes[0]];
    if (!holder) return;
    const reigns = LS.get(REIGN_KEY, {}) || {};
    showChamp(p.codes[0], holder, p.prev[p.codes[0]], p.sk, (reigns[p.codes[0]] || {})[holder] || 1);
  }
  function showChamp(code, holder, prevHolder, sk, reign) {
    styles(); champStyles();
    const belt = CH_BELTS[code]; if (!belt || !holder) return;
    const ids = String(holder).split('|');
    const ws = ids.map(id => (typeof getWrestlerById === 'function' ? getWrestlerById(id) : null)).filter(Boolean);
    if (!ws.length) return;
    const prevWs = String(prevHolder || '').split('|').filter(Boolean).map(id => getWrestlerById(id)).filter(Boolean);
    const p = paletteFor(sk), bg = bgFor(sk);
    const dark = lum(p.bg) < 0.14 || sk === 'mitb';
    const acc = lum(p.head) < 0.2 ? (lum(p.mark) > 0.2 ? p.mark : '#ffffff') : p.head;   // readable on the dark name plate (Raw's black)
    const rgba = (hex, a) => { const x = String(hex).replace('#', ''); return `rgba(${parseInt(x.slice(0, 2), 16)},${parseInt(x.slice(2, 4), 16)},${parseInt(x.slice(4, 6), 16)},${a})`; };
    const pose = w => (typeof getWrestlerPosePath === 'function' ? getWrestlerPosePath(w) : (w.poseImage || w.image));
    const names = ws.map(w => w.name).join(' & ');
    const title = belt[0].replace(/ship$/, '');
    const reignTxt = reign > 1 ? `${reign}-TIME ${ws.length > 1 ? 'CHAMPIONS' : 'CHAMPION'}` : 'FIRST TITLE REIGN';
    const beat = prevHolder === '?' ? 'won the gold' : (prevWs.length ? `beat ${prevWs.map(w => w.name).join(' & ')} for the gold` : 'captured the vacant gold');
    const marks = [['left:4vw; top:11vh;', '3'], ['left:4vw; top:45vh;', '555'], ['left:4vw; bottom:11vh;', '7'], ['right:4vw; top:11vh;', '7'], ['right:4vw; top:45vh;', '555'], ['right:4vw; bottom:11vh;', '3']]
      .map(([pos, n]) => `<div class="mk" style="${pos} color:${p.mark};"><i style="background:${p.mark}"></i>${n}<i style="background:${p.mark}"></i></div>`).join('');
    const el = document.createElement('div');
    el.id = 'ewf24Champ';
    el.innerHTML = `
      <div class="bgimg" style="background-image:url('${bg}'), url('show_bg.png');"></div>
      <div class="frame"><div class="panel" style="clip-path:${torn('champ' + sk + code)};">
        ${dark ? `<div class="bgin" style="background-image:url('${bg}'); opacity:1; mix-blend-mode:normal; filter:none;"></div>` : ''}
        <div class="ovl" style="background: radial-gradient(ellipse 62% 70% at 50% 48%, ${dark ? rgba(p.glow, .55) : p.glow} 0%, ${dark ? rgba(p.bg, .7) : p.bg} 62%, ${dark ? rgba(mix(p.bg, '#000000', .55), .88) : mix(p.bg, '#000000', .55)} 100%);"></div>
        ${dark ? '' : `<div class="bgin" style="background-image:url('${bg}');"></div>`}
        <div class="spot" style="background: radial-gradient(ellipse 30% 45% at 50% 55%, ${rgba('#ffffff', .22)}, transparent 70%);"></div>
        <div class="burn"></div>
        <div class="ghost" style="color:${p.head};">CHAMPION</div>
      </div></div>
      ${marks}
      <div class="top">
        <img class="logo" src="${esc(logoFor(sk))}" alt="" onerror="this.style.display='none'">
        <div class="h1" style="color:${p.head};"><div class="a">...AND NEW</div><div class="b">${esc(title)}${ws.length > 1 ? 'S' : ''}!</div></div>
      </div>
      <div class="stage">${ws.map((w, i) => `<img class="pose ${ws.length > 1 ? (i ? 'r' : 'l') : ''}" src="${esc(pose(w))}" alt="" onerror="this.onerror=null; this.src='${esc(w.image)}'">`).join('')}
        ${ws.map((w, i) => `<img class="belt" data-i="${i}" src="${esc(belt[1](holder))}" alt="">`).join('')}</div>
      <div class="plate" style="border-color:${acc};">
        <div class="nm">${esc(names.toUpperCase())}</div>
        <div class="sub" style="color:${acc};">${esc(beat)} &bull; ${esc(reignTxt)}</div>
      </div>
      <button type="button" class="go" style="background:${p.head}; color:${lum(p.head) > 0.5 ? '#000' : '#fff'};">WHAT A MOMENT! ➔</button>`;
    host().appendChild(el);
    // confetti in the show's colours
    const cols = [p.head, p.glow, '#ffffff', p.mark];
    for (let i = 0; i < 46; i++) {
      const c = document.createElement('div'), size = 6 + Math.random() * 8;
      c.className = 'cf';
      c.style.cssText = `left:${Math.random() * 100}%; width:${size}px; height:${size * 1.6}px; background:${cols[i % cols.length]};`;
      el.appendChild(c);
      c.animate([{ transform: 'translateY(0) rotate(0deg)' }, { transform: `translateY(${110 + Math.random() * 20}vh) rotate(${720 * (Math.random() < .5 ? -1 : 1)}deg)` }],
        { duration: 3500 + Math.random() * 3000, delay: Math.random() * 2500, iterations: Infinity, easing: 'linear' });
    }
    // the belt goes round the waist: about two thirds of the way down the picture (Nicko: it sat too low)
    const placeBelt = () => {
      if (!el.isConnected) return;
      const st = el.querySelector('.stage'), bts = [...el.querySelectorAll('.belt')], ps = [...el.querySelectorAll('.pose')];
      if (!st || !bts.length || !ps.length) return;
      const sr = st.getBoundingClientRect();
      // BATCH 28 (Nicko): work from where the picture is REALLY drawn (it's centred in its box, not sat at the bottom),
      // and size the belt from the superstar, not the screen, so it fits the same on the tablet as on the laptop
      // BATCH 28 (Nicko): tag champions get a belt EACH, round their own waist
      ps.forEach((pz, i) => {
        const bt = bts[i]; if (!bt) return;
        const fit = window.ewfBeltFit(ws[i] && ws[i].id);
        const d = ewfDrawn(pz);
        const waist = d.top - sr.top + d.height * fit.y;
        const two = ps.length > 1;   // side by side: a touch smaller and nudged apart so the two belts don't crash into each other
        const cx = d.left - sr.left + d.width / 2 + (fit.x || 0) * d.width + (two ? (i ? 1 : -1) * 0.05 * d.width : 0);
        const bh = d.height * 0.22 * (fit.s || 1) * (two ? 0.8 : 1);
        bt.style.height = bh + 'px'; bt.style.maxHeight = 'none';
        bt.style.left = cx + 'px'; bt.style.marginLeft = '0px';
        bt.style.bottom = Math.max(0, sr.height - waist - bh / 2) + 'px';
        if (i) bt.style.animationDelay = '.75s';
      });
    };
    window.addEventListener('resize', placeBelt);   // the tablet turned round
    el.querySelectorAll('.pose').forEach(pz => { if (pz.complete) setTimeout(placeBelt, 0); else pz.addEventListener('load', placeBelt); });
    setTimeout(placeBelt, 900);
    try { const a = new Audio('victory.mp3'); a.volume = .8; a.play().catch(() => {}); } catch (e) {}
    slam();
    try { if (typeof triggerCameraFlash === 'function') triggerCameraFlash(); } catch (e) {}
    el.querySelector('.go').onclick = () => el.remove();
    try { if (DESIGNS[code]) { const c = chosenDesign(code); if (c) el.querySelectorAll('.belt').forEach(b => { b.src = c; }); addDesignPicker(el, code, holder); } } catch (e) { console.warn('belt designs', e); }
  }
  function champStyles() {
    if ($('ewf24ChampCss')) return;
    const st = document.createElement('style'); st.id = 'ewf24ChampCss';
    st.textContent = `
      #ewf24Champ { position: fixed; inset: 0; z-index: 2147483400; background: #000; overflow: hidden; font-family: 'Russo One', sans-serif; animation: ewf22In .35s ease-out both;
        display: flex; flex-direction: column; align-items: center; justify-content: flex-start; padding-top: 6vh; box-sizing: border-box; }
      #ewf24Champ .bgimg { position: absolute; inset: 0; background-size: cover; background-position: left center; }
      #ewf24Champ .frame { position: absolute; inset: 3.2vh 2.4vw; box-shadow: 0 0 60px rgba(0,0,0,.9); }
      #ewf24Champ .panel, #ewf24Champ .ovl, #ewf24Champ .bgin, #ewf24Champ .spot, #ewf24Champ .burn { position: absolute; inset: 0; }
      #ewf24Champ .bgin { background-size: cover; background-position: left center; opacity: .22; mix-blend-mode: multiply; filter: grayscale(1) contrast(1.2); }
      #ewf24Champ .burn { background: radial-gradient(ellipse 75% 80% at 50% 50%, transparent 55%, rgba(0,0,0,.45) 100%); }
      #ewf24Champ .ghost { position: absolute; left: -2%; right: -2%; bottom: -6%; text-align: center; font-size: 22vh; line-height: 1; opacity: .16; white-space: nowrap; transform: rotate(-3deg); }
      #ewf24Champ .mk { position: absolute; font-family: 'Inter', sans-serif; font-weight: 700; font-size: 1.7vh; opacity: .85; z-index: 4; display: flex; align-items: center; gap: 4px; writing-mode: vertical-rl; }
      #ewf24Champ .mk i { display: inline-block; width: 1.1vh; height: 1.1vh; }
      #ewf24Champ .top { position: relative; z-index: 3; display: flex; align-items: center; justify-content: center; gap: 3vw; }
      #ewf24Champ .logo { max-height: 13vh; max-width: 22vw; object-fit: contain; filter: drop-shadow(0 6px 14px rgba(0,0,0,.55)); }
      #ewf24Champ .h1 { line-height: .95; text-transform: uppercase; text-align: center; text-shadow: 0 3px 0 rgba(0,0,0,.25); }
      #ewf24Champ .h1 .a { font-size: clamp(1.2rem, 4.4vh, 3rem); }
      #ewf24Champ .h1 .b { font-size: clamp(1.8rem, 7.6vh, 5.4rem); max-width: 62vw; }
      #ewf24Champ .stage { position: relative; z-index: 3; flex: 1; width: 100%; display: flex; align-items: flex-end; justify-content: center; min-height: 0; }
      #ewf24Champ .pose { height: 100%; max-height: 58vh; object-fit: contain; filter: drop-shadow(0 0 30px rgba(0,0,0,.7)); animation: ewf24Rise .6s .15s ease-out both; }
      #ewf24Champ .pose.l { margin-right: -4vw; } #ewf24Champ .pose.r { margin-left: -4vw; }
      #ewf24Champ .belt { position: absolute; left: 50%; bottom: 7%; height: 22%; max-height: 19.5vh; transform: translateX(-50%); z-index: 4; filter: drop-shadow(0 0 22px rgba(255,215,0,.8)); animation: ewf24Belt .5s .55s cubic-bezier(.2,1.4,.4,1) both; }
      #ewf24Champ .plate { position: relative; z-index: 4; margin: -1vh 0 11vh; padding: 1.2vh 3vw; background: rgba(8,8,12,.92); border: 3px solid; text-align: center; transform: skewX(-6deg); box-shadow: 0 8px 24px rgba(0,0,0,.6); }
      #ewf24Champ .plate .nm { color: #fff; font-size: clamp(1.4rem, 5vh, 3.2rem); line-height: 1; }
      #ewf24Champ .plate .sub { font-family: 'Inter', sans-serif; font-weight: 800; font-size: clamp(.8rem, 2.2vh, 1.2rem); margin-top: .7vh; text-transform: uppercase; letter-spacing: .5px; }
      #ewf24Champ .ewf26-designs { position: absolute; z-index: 6; left: 3.4vw; bottom: 4vh; display: flex; flex-direction: column; gap: .8vh; }
      #ewf24Champ .ewf26-designs .lbl { font-family: 'Russo One', sans-serif; font-size: clamp(.65rem, 1.7vh, .9rem); color: #fff; text-shadow: 0 2px 4px #000; letter-spacing: 1px; }
      #ewf24Champ .ewf26-designs .opts { display: flex; gap: 1vw; }
      #ewf24Champ .ewf26-designs button { display: flex; flex-direction: column; align-items: center; gap: .4vh; padding: .8vh 1vw; background: rgba(8,8,12,.85); border: 3px solid rgba(255,255,255,.35); cursor: pointer; font-family: 'Russo One', sans-serif; color: #fff; font-size: clamp(.6rem, 1.5vh, .8rem); }
      #ewf24Champ .ewf26-designs button img { height: 6vh; max-width: 12vw; object-fit: contain; }
      #ewf24Champ .ewf26-designs button.on { border-color: #ffd700; box-shadow: 0 0 16px rgba(255,215,0,.7); }
      #ewf24Champ .go { position: absolute; z-index: 5; right: 3.4vw; bottom: 5vh; font-family: 'Russo One', sans-serif; font-size: clamp(.9rem, 2.6vh, 1.3rem); padding: 1.3vh 2.4vw; border: 3px solid #fff; cursor: pointer; box-shadow: 0 6px 18px rgba(0,0,0,.6); }
      #ewf24Champ .cf { position: absolute; top: -5%; z-index: 6; pointer-events: none; opacity: .9; border-radius: 2px; }
      @keyframes ewf24Rise { from { opacity: 0; transform: translateY(6vh); } to { opacity: 1; transform: none; } }
      @keyframes ewf24Belt { from { opacity: 0; transform: translateX(-50%) scale(2.2); } to { opacity: 1; transform: translateX(-50%) scale(1); } }`;
    document.head.appendChild(st);
  }
  window.ewfChampTest = (code, sk) => { const h = chHolders(); if (h[code]) { champStyles(); showChamp(code, h[code], null, sk || 'raw', 2); } };

  // BATCH 24 (Nicko): once Shawn Michaels has arrived, Triple H and Shawn meet up and Ellis is asked to reform DX.
  // Shown once, when the screen is free and neither of them is already in a team.
  const DX_KEY = 'ewf_dx_reunion';
  function dxReunionTick() {
    if (LS.get(DX_KEY, null)) return;
    if (typeof getUnlockedWrestlers !== 'function' || !window.EWFP || !EWFP._scene) return;
    if (window.ewfScreenBusy && window.ewfScreenBusy()) return;
    const vis24 = id => { const e = $(id); return !!(e && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden'); };
    if (['welcomeInductionModal', 'unlockShowcaseOverlay', 'levelUpOverlay', 'videoModal', 'wrestlerModal', 'eventHighlightsModal', 'bookShowCardModal', 'universalSummaryOverlay', 'matchEngineModal'].some(vis24)) return;
    if (window.activeShowSession) return;   // not in the middle of a show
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

  // BATCH 24 (Nicko): a blood feud put on hold by an injury comes back once both superstars are fit
  function feudHoldTick() {
    if (typeof getRivalries !== 'function' || typeof checkBloodFeudActivation !== 'function') return;
    if (typeof isMatchInProgressLooping !== 'undefined' && isMatchInProgressLooping) return;
    if (window.ewfScreenBusy && window.ewfScreenBusy()) return;
    if (document.querySelector('#ewf24Champ, #ewf22Rules') || window.activeShowSession) return;
    const list = getRivalries() || [];
    const f = list.find(r => r && r.blowoffOnHold && (r.heat || 0) >= 3);
    if (!f) return;
    if (typeof getInjuryRecord === 'function' && (getInjuryRecord(f.w1) || getInjuryRecord(f.w2))) return;
    f.blowoffOnHold = false;
    if (typeof saveRivalries === 'function') saveRivalries(list);
    checkBloodFeudActivation(f);
  }

  // BATCH 24 (Nicko): the Hall of Fame plaque text sat on the gold ornaments and was hard to read.
  // The name now sits on a dark name plate just under the plaque, and the citation is solid and crisp.
  function hofStyles() {
    if ($('ewf24HofCss')) return;
    const st = document.createElement('style'); st.id = 'ewf24HofCss';
    st.textContent = `
      #hofCeremonyOverlay .hof-plaque-container { margin-bottom: 4.5vh; }
      #hofCeremonyOverlay .hof-plaque-text-overlay { bottom: -9% !important; left: 50% !important; right: auto !important; transform: translateX(-50%); width: max-content; max-width: 92vw;
        background: linear-gradient(180deg, #17120a, #050403); border: 2px solid #ffd700; border-radius: 4px; padding: 7px 22px 6px; box-shadow: 0 6px 18px rgba(0,0,0,.85), 0 0 14px rgba(255,215,0,.35); z-index: 6 !important; }
      #hofCeremonyOverlay .hof-plaque-wrestler-name { font-size: clamp(1rem, 2.4vh, 1.35rem) !important; color: #ffd700 !important; text-shadow: 0 2px 0 #000 !important; overflow: visible !important; }
      #hofCeremonyOverlay .hof-plaque-class-year { font-family: 'Russo One', sans-serif; font-size: clamp(.7rem, 1.6vh, .9rem) !important; color: #fff4c2 !important; letter-spacing: 2px; text-shadow: none !important; margin-top: 3px; }
      #hofCeremonyOverlay .hof-citation-box { background: rgba(6,6,10,.97) !important; border: 2px solid rgba(255,215,0,.7) !important; }
      #hofCeremonyOverlay .hof-proclamation-text { color: #ffffff !important; font-style: normal !important; font-weight: 600; font-size: clamp(.9rem, 2.2vh, 1.15rem) !important; line-height: 1.45; text-shadow: none !important; filter: none !important; }
      #hofCeremonyOverlay .hof-proclamation-name { text-shadow: none !important; }`;
    document.head.appendChild(st);
  }

  /* BATCH 26 (Nicko: "it reset to the main screen"): celebrations and cutscenes are placed inside the full-screen
     match window during a match. If that window closes or leaves full screen while one is still up, it was left
     invisible inside it, blocking everything while only the main screen showed. Move any stranded one back. */
  function rescueStranded() {
    document.querySelectorAll('#ewf24Champ, .ewfp-scene, #ewfTrophy16, #ewfDxReady, .ewf-tut-bubble').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return;
      if (el.parentElement === document.body) return;
      document.body.appendChild(el);
    });
  }

  // BATCH 26: a waiting champion celebration plays before the next bout can start (tap START again after it)
  function wrapChampFirst() {
    ['launchActiveShowBout', 'openSimMatchChoice'].forEach(name => {
      const orig = window[name];
      if (typeof orig !== 'function' || orig.__b26c) return;
      const w = function () {
        if (chQueue.length && !document.getElementById('ewf24Champ')) {
          // the tap itself shows that the show card is up, so play it now, whatever small pop-up is about
          try {
            const q = chQueue.shift(); chPending = null;
            window.ewfChampSeenSync();
            const holder = q.holder || chHolders()[q.code];
            const reigns = LS.get(REIGN_KEY, {}) || {};
            if (holder) { showChamp(q.code, holder, q.prev[q.code], q.sk, (reigns[q.code] || {})[holder] || 1); }
          } catch (e) { console.warn('champ first', e); }
          if (document.getElementById('ewf24Champ')) return;   // it's on screen now: tap START again after it
        }
        return orig.apply(this, arguments);
      };
      w.__b26c = true; window[name] = w;
    });
    // a title won in the MAIN EVENT is celebrated before the post-show recap, not after it
    const oh = window.openEventHighlightsModal;
    if (typeof oh === 'function' && !oh.__b26c) {
      const w = function () {
        const args = arguments, self = this;
        if (chQueue.length && !document.getElementById('ewf24Champ')) {
          try {
            const q = chQueue.shift(); chPending = null;
            window.ewfChampSeenSync();
            const holder = q.holder || chHolders()[q.code];
            const reigns = LS.get(REIGN_KEY, {}) || {};
            if (holder) showChamp(q.code, holder, q.prev[q.code], q.sk, (reigns[q.code] || {})[holder] || 1);
          } catch (e) { console.warn('champ before recap', e); }
          const el = document.getElementById('ewf24Champ');
          if (el) {
            const go = el.querySelector('.go');
            if (go) go.onclick = () => { el.remove(); try { oh.apply(self, args); } catch (e) { console.warn(e); } };
            return;
          }
        }
        return oh.apply(this, arguments);
      };
      w.__b26c = true; window.openEventHighlightsModal = w; try { openEventHighlightsModal = w; } catch (e) {}
    }
  }

  /* BATCH 26 (Nicko): no rematches on the same night. If a BREAKING NEWS match would put two superstars against each
     other who have already met tonight (or are booked to meet later on the card), it goes to the NEXT SHOW instead. */
  function sidesOf(b) {
    const ids = ((b && b.participants) || []).map(p => p && p.id).filter(Boolean);
    const fk = b && b.formatKey;
    if (fk === 'tag' && ids.length === 4) return [[ids[0], ids[1]], [ids[2], ids[3]]];
    if (fk === 'handicap' && ids.length === 3) return [[ids[0]], [ids[1], ids[2]]];
    if (fk === 'survivor' && ids.length >= 4) { const h = ids.length / 2; return [ids.slice(0, h), ids.slice(h)]; }
    return ids.map(id => [id]);
  }
  function opposedPairs(b) {
    const sides = sidesOf(b), out = [];
    sides.forEach((s1, i) => sides.slice(i + 1).forEach(s2 => s1.forEach(x => s2.forEach(y => out.push([x, y].sort().join('|'))))));
    return out;
  }
  window.ewfTonightRematch = function (cfg) {
    const sess = window.activeShowSession;
    if (!sess || !Array.isArray(sess.bouts) || !cfg) return null;
    // Money in the Bank cash-ins can always happen, even on a night they've already fought (Nicko)
    if (cfg.formatKey === 'mitb' || /Cash-In|Money in the Bank/i.test(cfg.matchType || '') || /BRIEFCASE|CASH.?IN|MONEY IN THE BANK|MITB/i.test(cfg.feudStake || '')) return null;
    const mine = opposedPairs(cfg);
    for (const b of sess.bouts) {
      if (!b || b.formatKey === 'rumble' || b === cfg) continue;
      const theirs = opposedPairs(b);
      const hit = mine.find(k => theirs.includes(k));
      if (hit) return hit.split('|');
    }
    return null;
  };
  function wrapNoRematch() {
    const q = window.queueCutsceneBoutIntoShow;
    if (typeof q !== 'function' || q.__b26) return;
    const w = function (cfg) {
      try {
        const clash = window.ewfTonightRematch(cfg);
        if (clash) {
          const nm = id => { const x = typeof getWrestlerById === 'function' ? getWrestlerById(id) : null; return x ? x.name : id; };
          const booking = Object.assign({}, cfg, { participants: [...cfg.participants], originText: cfg.feudStake || 'Booked by GM Ellis' });
          const ok = typeof window.ewfQueueBooking === 'function' ? window.ewfQueueBooking(booking) !== false : false;
          const names = cfg.participants.map(p => p.name).join(' vs ');
          if (ok) {
            try { if (typeof saveHistoryLog === 'function') saveHistoryLog(`📋 BOOKED FOR THE NEXT SHOW: ${names.toUpperCase()} (${nm(clash[0])} and ${nm(clash[1])} already fought tonight)`, 'match'); } catch (e) {}
            try { window.ewfToast && window.ewfToast(`📋 ${nm(clash[0])} and ${nm(clash[1])} have already fought tonight, so ${names} is booked for the NEXT SHOW!`, 6000); } catch (e) {}
          }
          // carry on with tonight's show exactly as if the match had been added
          try { if (typeof closeVideoModal === 'function') closeVideoModal(); } catch (e) {}
          try { setElDisplay('quickMatchBox', 'none'); setElDisplay('bookShowCardModal', 'flex'); renderBookShowCardModal(); } catch (e) {}
          return true;
        }
      } catch (e) { console.warn('no rematch', e); }
      return q.apply(this, arguments);
    };
    w.__b26 = true; window.queueCutsceneBoutIntoShow = w;
  }

  /* BATCH 25 (Nicko): a superstar holding more than one belt shows ALL of them in the entrance badge, side by side,
     with a short label (DOUBLE CHAMPION...) instead of one long title, so it doesn't look cluttered. One belt is unchanged. */
  function wrapBeltBadge() {
    const orig = window.checkAndShowBeltOverlay;
    if (typeof orig !== 'function' || orig.__b25) return;
    const w = function (wrestler) {
      const r = orig.apply(this, arguments);
      try {
        const ov = $('beltEntranceOverlay'), img = $('beltOverlayImg'), label = $('beltTitleLabel');
        let row = $('ewf25BeltRow');
        const reset = () => { if (row) row.remove(); if (img) img.style.display = ''; if (label) label.style.whiteSpace = ''; };
        if (!ov || !img || !label || !wrestler || getComputedStyle(ov).display === 'none') { reset(); return r; }
        const h = getTitleHolders() || {};
        const items = [];
        const mitb = typeof getMitbHolder === 'function' ? getMitbHolder() : null;
        if (mitb && mitb.id === wrestler.id) items.push({ src: 'mitb_briefcase.png' });
        const T = [['whc', 'whc.png', 'WORLD'], ['ic', 'ic_title.png', 'INTERCONTINENTAL'], ['hardcore', 'hardcore.png', 'HARDCORE'], ['us', null, 'UNITED STATES']];
        const titles = [];
        T.forEach(([k, src, nm]) => { if (h[k] && h[k] === wrestler.id) titles.push({ src: src || (typeof ewfUsImg === 'function' ? ewfUsImg(h.us) : 'us_title.png'), nm }); });
        if (h.tag1 === wrestler.id || h.tag2 === wrestler.id) titles.push({ src: 'tag_title.png', nm: 'TAG TEAM' });
        const all = titles.concat(items);
        if (all.length < 2) { reset(); return r; }
        if (!row) { row = document.createElement('div'); row.id = 'ewf25BeltRow'; row.style.cssText = 'display:flex; align-items:center; gap:8px;'; ov.insertBefore(row, label); }
        const bh = all.length >= 3 ? 38 : 48;
        row.innerHTML = all.map(b => `<img src="${esc(b.src)}" alt="" style="max-height:${bh}px; width:auto; object-fit:contain; filter:drop-shadow(0 0 12px rgba(255,215,0,.8));" onerror="this.remove()">`).join('');
        img.style.display = 'none';
        label.style.whiteSpace = 'nowrap';
        const n = titles.length;
        label.innerText = n >= 4 ? 'GRAND SLAM CHAMPION' : n === 3 ? 'TRIPLE CHAMPION' : n === 2 ? 'DOUBLE CHAMPION' : `${titles[0].nm} CHAMPION`;
      } catch (e) {}
      return r;
    };
    w.__b25 = true; window.checkAndShowBeltOverlay = w; try { checkAndShowBeltOverlay = w; } catch (e) {}
  }

  /* ==========================================================================
     BATCH 25 (Nicko): SUPERSTAR TROPHY CEREMONIES
     Triple H won THE GRAND SLAM but there was no ceremony, and his trophy card didn't show who won it (GM Ellis's
     trophies do). Superstar trophies now get a TROPHY CEREMONY on the gold plaque stage (not a Hall of Fame
     induction: that still needs 4 trophies), and the cabinet card shows a chip with the winner to replay it.
     ========================================================================== */
  const TROPHY25 = {
    1: { key: 'grand_slam', title: 'THE GRAND SLAM', who: m => m.grand_slam && m.grand_slam.holder, why: 'winning the World, Intercontinental, Hardcore and Tag Team Championships' },
    2: { key: 'heist_century', title: 'HEIST OF THE CENTURY', who: m => m.heist_century && m.heist_century.holder, why: 'cashing in Money in the Bank in the middle of a match and stealing the title' },
    3: { key: 'iron_man', title: 'THE IRON MAN', who: m => m.iron_man && m.iron_man.holder, why: 'winning the Royal Rumble after coming in at number 1 or 2' },
    4: { key: 'the_streak', title: 'THE STREAK', who: m => m.the_streak && m.the_streak.holder, why: 'winning 10 matches in a row without losing once' },
    6: { key: 'slayer_giants', title: 'SLAYER OF GIANTS', who: m => m.slayer_giants && m.slayer_giants.holder, why: 'beating a champion who had defended their title 5 times' },
    8: { key: 'fan_favourite', title: 'FAN FAVOURITE', who: m => m.fan_favourite && m.fan_favourite.firstWrestler, why: 'being picked by the fans over and over again' }
  };
  let hofDefaults = null;
  function trophyCeremony(wrestlerId, n) {
    const t = TROPHY25[n], w = typeof getWrestlerById === 'function' ? getWrestlerById(wrestlerId) : null;
    const ov = $('hofCeremonyOverlay');
    if (!t || !w || !ov) return;
    const q = sel => ov.querySelector(sel);
    if (!hofDefaults) hofDefaults = { head: (q('.hof-banner-header') || {}).textContent, year: (q('.hof-plaque-class-year') || {}).textContent, cite: (q('.hof-citation-header') || {}).textContent };
    try { if (typeof stopBGMForAction === 'function') stopBGMForAction(); } catch (e) {}
    try { if (typeof closeHistoryModal === 'function') closeHistoryModal(); } catch (e) {}
    try { const a = typeof hofFanfareSound !== 'undefined' ? hofFanfareSound : new Audio('hof_fanfare.mp3'); a.currentTime = 0; a.play().catch(() => {}); } catch (e) {}
    if (q('.hof-banner-header')) q('.hof-banner-header').textContent = `EWF TROPHY CEREMONY // ${t.title}`;
    if (q('.hof-plaque-class-year')) q('.hof-plaque-class-year').textContent = `🏆 ${t.title}`;
    if (q('.hof-citation-header')) q('.hof-citation-header').textContent = '🏆 OFFICIAL EWF TROPHY CITATION';
    const img = $('hofInducteeImg'); if (img) { img.src = w.image; img.onerror = () => { if (typeof handleImgError === 'function') handleImgError(img, w.id); }; }
    if ($('hofPlaqueName')) $('hofPlaqueName').innerText = w.name.toUpperCase();
    if ($('hofProclamationText')) $('hofProclamationText').innerHTML = `“For ${t.why}, <span class="hof-proclamation-name">${esc(w.name.toUpperCase())}</span> is awarded <b>${t.title}</b>. The EWF salutes you!”`;
    let tr = $('ewf25TrophyImg');
    if (!tr) { tr = document.createElement('img'); tr.id = 'ewf25TrophyImg'; (q('.hof-plaque-container') || ov).appendChild(tr); }
    tr.src = `trophy_${n}.png`; tr.onerror = () => { tr.style.display = 'none'; };
    tr.style.cssText = 'position:absolute; right:-34%; bottom:4%; width:38%; max-width:220px; filter:drop-shadow(0 0 22px rgba(255,215,0,.8)); z-index:6; animation: ewf22In .5s ease-out both;';
    ov.dataset.ewf25Trophy = '1';
    ov.style.display = 'flex';
  }
  window.ewfTrophyCeremony = trophyCeremony;
  function wrapHofClose() {   // put the Hall of Fame wording back for the next real induction
    const orig = window.closeHofCeremony;
    if (typeof orig !== 'function' || orig.__b25) return;
    const w = function () {
      const ov = $('hofCeremonyOverlay');
      if (ov && ov.dataset.ewf25Trophy && hofDefaults) {
        const q = sel => ov.querySelector(sel);
        if (q('.hof-banner-header')) q('.hof-banner-header').textContent = hofDefaults.head;
        if (q('.hof-plaque-class-year')) q('.hof-plaque-class-year').textContent = hofDefaults.year;
        if (q('.hof-citation-header')) q('.hof-citation-header').textContent = hofDefaults.cite;
        const tr = $('ewf25TrophyImg'); if (tr) tr.remove();
        delete ov.dataset.ewf25Trophy;
      }
      return orig.apply(this, arguments);
    };
    w.__b25 = true; window.closeHofCeremony = w; try { closeHofCeremony = w; } catch (e) {}
  }
  function trophyChips() {   // the winner's chip on each unlocked superstar trophy card, like GM Ellis's
    let m = {}; try { m = getMilestones() || {}; } catch (e) {}
    Object.keys(TROPHY25).forEach(n => {
      const card = $('trophyCard' + n); if (!card) return;
      const t = TROPHY25[n], id = m[t.key] && m[t.key].unlocked ? t.who(m) : null;
      const w = id && typeof getWrestlerById === 'function' ? getWrestlerById(id) : null;
      let chip = card.querySelector('.ewf25-trophy-chip');
      if (!w || !card.classList.contains('is-unlocked')) { if (chip) chip.remove(); return; }
      if (!chip) {
        chip = document.createElement('div'); chip.className = 'ewf25-trophy-chip gm-trophy-holder-badge';
        chip.style.cssText = 'display:inline-flex; align-items:center; gap:6px; margin-top:6px; padding:3px 8px; background:rgba(212,175,55,.16); border:1px solid #ffd700; border-radius:999px; font-family:"Russo One",sans-serif; font-size:.62rem; color:#ffd700; letter-spacing:.6px; cursor:pointer;';
        card.appendChild(chip);
      }
      chip.innerHTML = `<img src="${esc(w.image)}" alt="" style="width:20px; height:20px; border-radius:50%; object-fit:cover; border:1px solid #ffd700;"><span>${esc(w.name.toUpperCase())} • TROPHY CEREMONY ➔</span>`;
      chip.onclick = e => { e.stopPropagation(); trophyCeremony(w.id, +n); };
    });
  }
  function wrapCabinet() {
    const orig = window.renderTrophyCabinetUI;
    if (typeof orig !== 'function' || orig.__b25) return;
    const w = function () { const r = orig.apply(this, arguments); try { trophyChips(); } catch (e) {} return r; };
    w.__b25 = true; window.renderTrophyCabinetUI = w; try { renderTrophyCabinetUI = w; } catch (e) {}
  }

  function init() {
    try { wrapHofClose(); wrapCabinet(); wrapBeltBadge(); wrapChampLog(); } catch (e) {}
    try { wrapUsImg(); } catch (e) {}
    setInterval(() => { try { swapBeltImages(); } catch (e) {} }, 1500);
    try {   // swap a World title picture the moment it appears, so the standard belt never flashes up first
      let queued = false;
      new MutationObserver(muts => {
        if (queued || !chosenDesign('whc')) return;
        if (!muts.some(m => m.type === 'childList' ? m.addedNodes.length : (m.attributeName === 'src' && /whc\.png$/.test(m.target.getAttribute('src') || '')))) return;
        queued = true; requestAnimationFrame(() => { queued = false; try { swapBeltImages(); } catch (e) {} });
      }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
    } catch (e) {}
    setTimeout(() => { try { wrapNoRematch(); wrapChampFirst(); } catch (e) {} }, 600);   // after the other wrappers
    setInterval(() => { try { rescueStranded(); } catch (e) {} }, 700);
    try { hofStyles(); } catch (e) {}
    setInterval(() => { try { feudHoldTick(); } catch (e) { console.warn('feud hold', e); } }, 4000);
    setInterval(() => { try { dxReunionTick(); } catch (e) { console.warn('dx reunion', e); } }, 2500);
    setInterval(() => { try { champTick(); } catch (e) { console.warn('new champ', e); } }, 500);
    wrapRumbleHud();
    wrapTeamVictory();
    wrapLevelUpScreen();
    wrapTeamThemes();   // must be inside the rules-card gate below, so it runs when the entrance actually plays
    wrapNoDoubles();
    wrapCardBrand();
    wrapBookShowChamps();
    wrapBulletinWait();
    wrapTelemetry();
    wrapRunInLog();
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

/* ==========================================================================
   BATCH 26 (Nicko, universe test): THE UNIVERSE MOVES ON EACH WEEK
   A week = one show, or one match played on its own (see ewfInjuryWeekEnd in js/3).
   1. BAD BLOOD COOLS OFF: 4 weeks without it flaring up (a fight between them, a new attack...) and it's gone.
   2. QUIET FEUDS FIZZLE: a feud (not a Blood Feud) where they haven't met for 4 weeks is over.
   3. BAD GUYS WIN THE FANS BACK: after 4 weeks as a bad guy, every week takes a bit of the boos away
      and adds a cheer, so villains don't stay villains for ever (they still turn the normal way, with the cutscene).
   ========================================================================== */
(function () {
  const COOL_WEEKS = 4, FIZZLE_WEEKS = 4, HEEL_WEEKS = 4;
  const nm = id => { try { const w = getWrestlerById(id); return w ? w.name.toUpperCase() : null; } catch (e) { return null; } };
  const log = (t, type) => { try { if (typeof saveHistoryLog === 'function') saveHistoryLog(t, type || 'feud'); } catch (e) {} };
  const feuding = (a, b) => { try { return (getRivalries() || []).some(r => r && ((r.w1 === a && r.w2 === b) || (r.w1 === b && r.w2 === a))); } catch (e) { return false; } };

  function weekHook(wk) {
    // a single match ends its week as the result comes in: the superstars in it are "in contact" right now
    let inRing = [];
    try { if (!window.activeShowSession && typeof activeBookedMatch !== 'undefined' && activeBookedMatch) inRing = (activeBookedMatch.participants || []).filter(Boolean).map(w => w.id); } catch (e) {}
    const meeting = (a, b) => inRing.includes(a) && inRing.includes(b);
    // 1 + 3: the personality state
    if (window.EWFP) {
      const st = EWFP.load();
      const cooled = [];
      Object.keys(st.rel || {}).forEach(k => {
        const r = st.rel[k];
        if (!r || r.t !== 'badblood') return;
        if (r.wk == null) { r.wk = wk; return; }      // start the clock
        const [a, b] = k.split('|');
        if (feuding(a, b) || meeting(a, b)) { r.wk = wk; return; }      // still at war / facing each other now
        if (wk - r.wk >= COOL_WEEKS) {
          delete st.rel[k];
          const A = nm(a), B = nm(b);
          if (A && B) cooled.push(`${A} & ${B}`);
        }
      });
      st.badSince = st.badSince || {};
      Object.keys(st.align || {}).forEach(id => {
        if (st.align[id] !== 'bad') return;
        if (st.badSince[id] == null) { st.badSince[id] = wk; return; }
        // Natural bad guys (Triple H, Kane, Seth, Roman: heelTendency 'likely') stay bad much longer and the fans
        // warm to them slowly; natural good guys (Rock, Austin, Mankind, Cena) get cheered back quickly.
        const tend = (typeof window.ewfTendencyOf === 'function' ? window.ewfTendencyOf(id) : 'neutral') || 'neutral';
        const startAfter = tend === 'likely' ? 8 : tend === 'unlikely' ? 2 : HEEL_WEEKS;
        const every = tend === 'likely' ? 2 : 1;
        const bad = wk - st.badSince[id];
        if (bad < startAfter || (bad - startAfter) % every) return;
        const d = st.deeds[id] || (st.deeds[id] = { b: 0, g: 0 });
        d.b = Math.max(0, (d.b || 0) - 1);
        try { EWFP.deed(id, 1, 'The fans have started cheering them again', st); } catch (e) {}
      });
      Object.keys(st.badSince).forEach(id => { if (st.align[id] !== 'bad') delete st.badSince[id]; });   // a new villain run starts fresh
      EWFP.save(st);
      if (cooled.length) log(`🧊 COOLED OFF: ${cooled.slice(0, 4).join(', ')}${cooled.length > 4 ? ` and ${cooled.length - 4} more` : ''} have put their bad blood behind them.`);
    }
    // 2: quiet feuds fizzle (written straight to storage, so it doesn't count as "settling" a rivalry for the milestones)
    try {
      const list = getRivalries() || [];
      let changed = false;
      const keep = list.filter(r => {
        if (!r) return false;
        if (r.wk == null) { r.wk = wk; changed = true; return true; }
        if ((r.heat || 1) >= 3) {                      // Blood Feuds are settled in the ring...
          // ...but if Ellis tapped LATER on the alert, nothing ever asked again. Ask again every 2 weeks while
          // no blowoff is booked (and neither of them is hurt: that case has its own "on hold" handling).
          try {
            const booked = (JSON.parse(localStorage.getItem('ewf_booked_matches') || '[]') || []).some(m => {
              const ids = m.ids || (m.participants || []).map(p => p && (p.id || p));
              return ids.includes(r.w1) && ids.includes(r.w2);
            });
            const hurt = typeof getInjuryRecord === 'function' && (getInjuryRecord(r.w1) || getInjuryRecord(r.w2));
            if (r.bfAsk == null) { r.bfAsk = wk; changed = true; }
            else if (!booked && !hurt && wk - r.bfAsk >= 2 && typeof checkBloodFeudActivation === 'function') {
              r.bfAsk = wk; changed = true;
              const again = Object.assign({}, r);
              // BATCH 27: the reminder only comes up when no show is running (it fired under a live title match)
              let tries = 0;
              const ask = () => { if (window.activeShowSession && tries++ < 300) return setTimeout(ask, 3000); try { checkBloodFeudActivation(again); } catch (e) {} };
              setTimeout(ask, 1500);
            }
          } catch (e) {}
          return true;
        }
        if (meeting(r.w1, r.w2)) { r.wk = wk; changed = true; return true; }
        if (wk - r.wk >= FIZZLE_WEEKS) {
          const A = nm(r.w1), B = nm(r.w2);
          if (A && B) log(`🔥 FEUD FIZZLED: ${A} and ${B} haven't crossed paths in weeks. It's over... for now.`);
          changed = true; return false;
        }
        return true;
      });
      if (changed) { localStorage.setItem('ewf_rivalries', JSON.stringify(keep)); if (typeof renderGrid === 'function') renderGrid(); }
    } catch (e) {}
  }
  window.__ewfWeekHooks = window.__ewfWeekHooks || [];
  window.__ewfWeekHooks.push(weekHook);
  window.ewfWeekHookTest = weekHook;
})();

/* ==========================================================================
   BATCH 26 (universe test): SHOW SAFETY NET
   Now and then (about 1 show in 20 in the tests, after a SIM match followed by a turn or champion screen)
   the show card never came back: the main screen showed with the show still running, and picking a show
   again threw the rest of the card away. If a show is running and NOTHING is on screen for 3 seconds,
   bring the card back (or the highlights if every match is done).
   ========================================================================== */
(function () {
  let since = 0;
  const shown = el => { if (!el) return false; const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden' && el.getBoundingClientRect().height > 150; };
  function anythingUp() {
    if (document.querySelector('.ewfp-scene, #ewf24Champ, #ewfTrophy16, #ewfDxReady, .ewf-tut-bubble, #ewfPopup')) return true;
    if (typeof isAchievementShowing !== 'undefined' && isAchievementShowing) return true;
    return [...document.querySelectorAll('[id$="Modal"], [id$="Overlay"], [id$="modal"], [id$="overlay"]')].some(shown);
  }
  setInterval(() => {
    try {
      const s = window.activeShowSession;
      if (!s || !Array.isArray(s.bouts) || anythingUp()) { since = 0; return; }
      if (!since) { since = Date.now(); return; }
      if (Date.now() - since < 3000) return;
      since = 0;
      console.warn('EWF safety net: show was stranded on the main screen, bringing it back');
      if (s.currentBoutIdx < s.bouts.length) {
        if (typeof setElDisplay === 'function') setElDisplay('bookShowCardModal', 'flex');
        if (typeof renderBookShowCardModal === 'function') renderBookShowCardModal();
      } else if (typeof openEventHighlightsModal === 'function') {
        openEventHighlightsModal();
      }
    } catch (e) {}
  }, 1000);
})();

/* BATCH 26 (Nicko): the match type in MATCH IN PROGRESS stays on ONE line. Long ones (SPECIAL GUEST REFEREE,
   LOSER LEAVES EWF: ...) shrink a little to fit, instead of jumping to two lines as the clock changes. */
(function () {
  let lastKey = '';
  function fit() {
    const el = document.getElementById('telemetryMatchType');
    if (!el || !el.clientWidth) return;            // hidden: try again when it's on screen
    const key = el.textContent + '|' + el.clientWidth;
    if (key === lastKey) return;
    el.style.fontSize = ''; el.style.whiteSpace = ''; el.style.lineHeight = '';
    let fs = parseFloat(getComputedStyle(el).fontSize) || 12;
    while (el.scrollWidth > el.clientWidth + 1 && fs > 9.5) { fs -= 0.5; el.style.fontSize = fs + 'px'; }
    // a really long one (LOSER LEAVES EWF: TRIPLE THREAT ...) goes onto two steady lines instead
    if (el.scrollWidth > el.clientWidth + 1) { el.style.whiteSpace = 'normal'; el.style.lineHeight = '1.15'; el.style.fontSize = '11px'; }
    lastKey = el.textContent + '|' + el.clientWidth;
  }
  setInterval(fit, 400);
  window.addEventListener('resize', () => { lastKey = ''; fit(); });
  window.ewfFitMatchType = () => { lastKey = ''; fit(); };
})();

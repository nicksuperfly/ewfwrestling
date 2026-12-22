// V2: CAREER MODE. Pick a superstar and take them through a 12 week season that ends at WrestleMania.
// Every week: a story scene with a choice, one thing to do before the match, then the match itself,
// either with the real figures in the ring or on the screen. Choices change who you fight and how the crowd sees you.
(function () {
  'use strict';
  const V2 = window.V2; if (!V2) return;
  const { LS, esc } = V2;
  V2.reg('career', 'CAREER MODE', 'A 12 week season for any superstar: story choices, training, rivals and the road to WrestleMania.');

  const KEY = 'ewf_v2_career';
  const db = () => Object.assign({ cur: null, by: {} }, LS.get(KEY, {}) || {});
  const put = d => LS.set(KEY, d);
  V2.careerOf = id => db().by[id] || null;
  const save = c => { const d = db(); d.by[c.id] = c; d.cur = c.id; put(d); };
  V2.careerNow = () => { const d = db(); return d.cur && d.by[d.cur] && d.by[d.cur].week && V2.W(d.cur) ? d.by[d.cur] : null; };

  /* ---------- the season ---------- */
  // the big events at the end of each month. Shows that haven't been unlocked are never picked.
  const CAL = ['raw', 'smackdown', 'raw', 'PPV1', 'smackdown', 'raw', 'smackdown', 'PPV2', 'raw', 'smackdown', 'raw', 'mania'];
  const showsFor = season => {
    const pick = (list, i) => { const ok = list.filter(k => !V2.lock('show', k)); return ok[i % ok.length]; };
    const a = pick(['backlash', 'badblood', 'nomercy'], season - 1), b = pick(['summerslam', 'judgmentday', 'survivor'], season - 1);
    return CAL.map(k => (k === 'PPV1' ? a : k === 'PPV2' ? b : k));
  };
  const showName = k => { try { return String(getShowName(k)).toUpperCase(); } catch (e) { return String(k).toUpperCase(); } };
  const showLogo = k => { try { return getShowLogo(k); } catch (e) { return 'logo_notext.png'; } };
  const isBig = w => w % 4 === 0;
  const fit = id => !V2.hurt(id);

  // who plays which part. With a small roster the same superstar can play more than one.
  function cast(c, avoid = []) {
    const all = V2.roster().filter(w => w.id !== c.id);
    const free = all.filter(w => !avoid.includes(w.id) && fit(w.id)), any = all.filter(w => fit(w.id));
    return V2.pick(free.length ? free : any.length ? any : all) || null;
  }
  function newRival(c) {
    let r = null;
    try { r = V2.W((window.ewfRivalsOf(c.id) || []).find(id => fit(id) && id !== c.oldRival)); } catch (e) {}
    r = r || cast(c, [c.oldRival, c.pal].filter(Boolean));
    c.rival = r ? r.id : null; c.heat = 1;
  }
  function start(id) {
    const old = V2.careerOf(id) || {};
    const c = { id, season: (old.season || 0) + 1, week: 1, step: 'scene', w: 0, l: 0, fans: old.fans ? Math.max(20, old.fans - 25) : 15, side: old.side || 0, log: [], titles: old.titles || 0, pal: null, oldRival: old.rival || null, big: 0, shot: false, did: {} };
    newRival(c); const p = cast(c, [c.rival]); c.pal = p ? p.id : c.rival;
    c.shows = showsFor(c.season); save(c);
    V2.moment(id, '🎬', `Started season ${c.season} of their career`);
    return c;
  }

  /* ---------- story scenes. {me} {rival} {pal} are names. fx: f = fans, s = good (+) or bad (-), h = heat with the rival ---------- */
  const S = {
    open: { bg: 'gm_office_bg.png', who: 'me', t: 'THE BIG SIGNING', x: ["{me} walks into GM Ellis's office and drops a bag on the floor.", '"I\'m here to be the best in the EWF. Point me at the ring."'],
      c: [['Shake the GM\'s hand', '"You won\'t be sorry, boss."', { f: 6, s: 1 }], ['Put your feet up on the desk', '"This place needed a real star."', { f: 3, s: -1 }], ['Ask for the toughest match tonight', 'No warm-up needed.', { f: 9, hard: 1 }]] },
    back: { bg: 'gm_office_bg.png', who: 'me', t: 'SEASON {season}', x: ['{me} is back for season {season}, and everybody in the locker room has stopped talking.', '"Last year was just the warm-up."'],
      c: [['Promise the fans a classic year', 'The crowd loves a promise.', { f: 8, s: 1 }], ['Tell the locker room to watch out', 'Now they\'re all after you.', { f: 5, s: -1 }]] },
    bump: { bg: 'backstage_corridor_bg.png', who: 'rival', t: 'SHOULDER BARGE', x: ['{rival} walks straight into {me} in the corridor and doesn\'t say sorry.', '"Didn\'t see you there. Nobody does."'],
      c: [['Laugh it off', '"Remember this face. You\'ll be looking up at it."', { f: 5, s: 1 }], ['Shove {rival} into the lockers', 'It takes four referees to split you up.', { f: 6, s: -1, h: 1, sfx: 'locker_slam.mp3' }], ['Challenge {rival} right now', 'Tonight just got personal.', { f: 4, h: 1, vs: 'rival' }]] },
    food: { bg: 'catering_bg.png', who: 'rival', t: 'LUNCHTIME', x: ['{me} finally sits down with a sandwich. {rival} leans over, takes a big bite out of it and puts it back.', '"Needs more mustard."'],
      c: [['Tip the whole table over', 'Sandwiches everywhere!', { f: 8, h: 1, sfx: 'table_crash.mp3' }], ['Calmly make another sandwich', 'You save the anger for the ring.', { f: 3, s: 1 }], ['Pour a drink over {rival}\'s head', 'The whole room goes "OOOOH!"', { f: 9, s: -1, h: 1 }]] },
    press: { bg: 'interview_bg.png', who: 'me', t: 'LIVE INTERVIEW', x: ['The cameras are rolling. "{me}, {rival} says you can\'t win when it matters. Any reply?"'],
      c: [['"I\'ll let my wrestling do the talking."', 'The crowd respects that.', { f: 6, s: 1 }], ['"{rival} is scared of me. Ask them why!"', 'That\'ll get back to them fast.', { f: 7, h: 1 }], ['Grab the microphone and walk off', 'Rude, but great TV.', { f: 5, s: -1, sfx: 'mic_feedback.mp3' }]] },
    eve1: { bg: 'car_park_bg.png', who: 'rival', t: 'THE NIGHT OF {show}', x: ['{rival} is sitting on the bonnet of {me}\'s car, waiting.', '"After tonight you won\'t need a parking space here."'],
      c: [['"Let\'s settle it. Any rules you like."', 'It\'s now a no rules match.', { f: 8, h: 1, type: 'Hardcore Match' }], ['Walk past without a word', 'Cold. The fans go wild.', { f: 6, s: 1 }], ['Let the air out of {rival}\'s tyres', 'Sneaky! They\'ll be fuming.', { f: 5, s: -1, h: 1 }]] },
    pal1: { bg: 'locker_room_bg.png', who: 'pal', t: 'AN OFFER', x: ['{pal} shuts the locker room door.', '"I\'ve been watching you, {me}. You and me together? Nobody could touch us."'],
      c: [['Shake on it', 'You\'ve got a friend at ringside.', { f: 5, s: 1, flag: 'pal', sfx: 'locker_cheer.mp3' }], ['"I work alone."', '{pal} doesn\'t like that at all.', { f: 5, s: -1, flag: 'nopal' }]] },
    pal2: { bg: 'locker_room_bg.png', who: 'pal', t: 'SOMETHING\'S NOT RIGHT', x: ['{me} finds {pal} whispering on the phone. It goes quiet.', '"Er... that was my mum."'],
      c: [['Trust {pal}', 'Friends trust each other. Right?', { f: 3, s: 1, flag: 'trust' }], ['Keep a close eye on {pal}', 'Better safe than sorry.', { f: 5, flag: 'watch' }]] },
    nopal2: { bg: 'backstage_corridor_bg.png', who: 'pal', t: 'BAD MOOD', x: ['{pal} still hasn\'t forgiven {me} for saying no. There\'s a poster of {me} on the wall with a moustache drawn on it.'],
      c: [['Draw a moustache on {pal}\'s poster', 'Fair\'s fair.', { f: 8, sfx: 'spray_paint.mp3' }], ['Offer {pal} a match to sort it out', 'Tonight, one on one.', { f: 5, s: 1, vs: 'pal' }]] },
    swerve: { bg: 'locker_stalk_bg.png', who: 'pal', t: 'BETRAYED!', x: ['CRASH! {pal} attacks {me} from behind with a steel chair!', '"It was never friendship. I wanted your spot!"'], sfx: 'sounds/fx - chair shot.mp3',
      c: [['Get up and demand a match at {show}', 'Payback time.', { f: 10, s: 1, h: 2, swap: 1 }], ['Smile and say "I knew it all along"', 'You were ready for this.', { f: 8, h: 1, swap: 1 }]] },
    brawl: { bg: 'car_park_bg.png', who: 'pal', t: 'CAR PARK CHAOS', x: ['{pal} jumps {me} by the cars! Alarms are going off everywhere.', '"You should have said yes!"'], sfx: 'car_alarm.mp3',
      c: [['Fight back! Demand a match at {show}', 'This ends at the big one.', { f: 9, h: 2, swap: 1 }], ['Lock {pal} in the boot', 'The crowd is howling.', { f: 11, s: -1, h: 2, swap: 1 }]] },
    eve2: { bg: 'contract_bg.png', who: 'rival', t: 'SIGN HERE', x: ['The contract for {show} is on the table. {rival} is already leaning over it.', '"Sign it. If you dare."'],
      c: [['Sign it and shake hands', 'May the best superstar win.', { f: 6, s: 1, sfx: 'pen_sign.mp3' }], ['Flip the table!', 'CRASH! That\'s how you sign a contract.', { f: 9, h: 1, sfx: 'table_crash.mp3' }], ['Change it to a Last Man Standing match', 'Somebody\'s not getting up.', { f: 8, type: 'Last Man Standing', sfx: 'pen_sign.mp3' }]] },
    road: { bg: 'gm_office_bg.png', who: 'me', t: 'THE ROAD TO WRESTLEMANIA', x: ['GM Ellis turns the calendar around. There it is, in huge letters: WRESTLEMANIA.', '"Four weeks. Show me you belong in the main event."'],
      c: [['"I was born for this."', 'Big words. The crowd goes mad.', { f: 7 }], ['"I\'ll do whatever it takes."', 'Whatever it takes...', { f: 5, s: -1 }], ['"I\'ll do it for the fans."', 'They\'re chanting your name.', { f: 7, s: 1 }]] },
    legend: { bg: 'commentary_desk_bg.png', who: 'bret', t: 'ADVICE FROM THE BEST', x: ['Bret Hart waves {me} over to the commentary desk.', '"I\'ve been where you are. Want to know the secret?"'],
      c: [['"Yes please, Bret."', '"Listen to the crowd. They\'ll carry you."', { f: 6, s: 1, sk: 3 }], ['"I\'ll find my own way."', '"Ha! That\'s exactly what I used to say."', { f: 4, sk: 0 }], ['Ask him to train you', 'Two hours of holds. Ouch.', { f: 2, sk: 2 }]] },
    gate: { bg: 'gm_office_bg.png', who: 'rival', t: 'ONE LAST TEST', x: ['GM Ellis looks at {me}, then at {rival}.', '"One spot left at the top of WrestleMania. The winner tonight gets it."'],
      c: [['"Ring the bell."', 'Win and you\'re in!', { f: 6 }], ['Knock {rival}\'s hat across the room', 'Even if they weren\'t wearing one.', { f: 7, h: 1, s: -1, sfx: 'slap.mp3' }]] },
    mania: { bg: 'mania_staredown_bg.png', who: 'rival', t: 'WRESTLEMANIA', x: ['The biggest night of the year. {me} can hear the crowd through the walls.', '{rival} is waiting at the end of the corridor. Nobody blinks.'], sfx: 'heartbeat.mp3',
      c: [['Look {rival} in the eye and nod', 'Respect. But only one can win.', { f: 8, s: 1 }], ['Point at the WrestleMania sign', 'Everyone in the building does it with you.', { f: 10 }], ['Whisper "It\'s over"', '{rival} suddenly looks worried.', { f: 7, s: -1, h: 1 }]] }
  };
  // after a loss or a big run, a different scene can take the week instead
  S.loss = { bg: 'locker_room_bg.png', who: 'me', t: 'A BAD NIGHT', x: ['{me} sits alone in the locker room, staring at the floor. That\'s two in a row.'],
    c: [['Train until the lights go off', 'You come back stronger.', { f: 2, sk: 2 }], ['Get up and promise to win tonight', 'The fans still believe.', { f: 7, s: 1 }], ['Kick the bin over', 'Feels better, actually.', { f: 4, s: -1, sfx: 'bin_crash.mp3' }]] };
  S.hot = { bg: 'interview_bg.png', who: 'me', t: 'ON FIRE', x: ['Three wins on the trot! The reporters can\'t get enough of {me}.', '"Can anybody stop you?"'],
    c: [['"Nobody. Send them all."', 'Every superstar just heard that.', { f: 9, h: 1 }], ['"One match at a time."', 'Smart. And very likeable.', { f: 7, s: 1 }]] };
  // the week's scene is chosen once and remembered
  function sceneFor(c) { if (!c.sc || c.sc.wk !== c.week || !S[c.sc.k]) { c.sc = { wk: c.week, k: pickScene(c) }; save(c); } return S[c.sc.k]; }
  function pickScene(c) {
    if (c.week === 1) return c.season > 1 ? 'back' : 'open';
    const last = c.log.slice(-3);
    if (!isBig(c.week) && c.week !== 9 && c.week !== 11 && c.week !== 7) {
      if (last.slice(-2).length === 2 && last.slice(-2).every(x => !x.won) && !c.did.loss) { c.did.loss = 1; return 'loss'; }
      if (last.length === 3 && last.every(x => x.won) && !c.did.hot) { c.did.hot = 1; return 'hot'; }
    }
    return { 2: 'bump', 3: c.season % 2 ? 'food' : 'press', 4: 'eve1', 5: 'pal1', 6: c.flag === 'nopal' ? 'nopal2' : 'pal2', 7: c.flag === 'nopal' || c.flag === 'watch' ? 'brawl' : 'swerve', 8: 'eve2', 9: 'road', 10: 'legend', 11: 'gate', 12: 'mania' }[c.week];
  }
  const fill = (t, c, k) => t.replace(/\{(\w+)\}/g, (m, n) => ({ me: (V2.W(c.id) || {}).name, rival: (V2.W(c.rival) || {}).name, pal: (V2.W(c.pal) || {}).name, show: showName(c.shows[c.week - 1]), season: c.season }[n] || m));

  /* ---------- tonight's match ---------- */
  function plan(c) {
    if (c.match && c.match.week === c.week && c.match.vs && fit(c.match.vs) && V2.W(c.match.vs)) return c.match;
    const big = isBig(c.week), f = c.force || {};
    let vs = f.vs ? c[f.vs] : (big || c.week === 11 || c.week === 2) ? c.rival : c.week === 7 ? c.rival : null;
    if (vs === c.id || !vs || !fit(vs)) { const o = cast(c, big ? [] : [c.rival, c.pal]); vs = o ? o.id : null; }
    let type = f.type || 'Normal Match';
    if (!f.type && c.week === 8 && c.heat >= 3) type = 'Falls Count Anywhere';
    if (!f.type && c.week === 6) type = 'Submission Match';
    if (V2.lock('type', type)) type = type === 'Hardcore Match' ? 'Falls Count Anywhere' : 'Normal Match';
    const m = { week: c.week, vs, type, show: c.shows[c.week - 1], title: null, stake: '' };
    if (c.week === 11) m.stake = 'WIN AND YOU\'RE IN THE WRESTLEMANIA MAIN EVENT';
    if (c.week === 12) {
      m.stake = c.shot ? 'WRESTLEMANIA MAIN EVENT' : 'WRESTLEMANIA GRUDGE MATCH';
      const h = V2.holders(), mine = V2.beltsOf(c.id).filter(k => k !== 'tag')[0];
      if (V2.titlesOpen() && (mine || c.shot)) {
        m.title = mine || 'whc';
        const champ = h[m.title];
        if (champ && champ !== c.id && fit(champ)) m.vs = champ;
      }
    }
    // a goal for a bonus. It counts whether the match is in the ring or on the screen
    const G = [['kickout', 2, 'KICK OUT TWICE'], ['cheer', 3, 'GET THE CROWD CHEERING 3 TIMES'], ['omg', 1, 'GET ONE "OH MY GOD!" MOMENT'], ['rate', 4, 'HAVE A 4 STAR MATCH']];
    if (!['Normal Match', 'Submission Match', 'Last Man Standing'].includes(type)) G.push(['table', 1, 'SMASH A TABLE'], ['chair', 2, 'HIT 2 CHAIR SHOTS']);
    if (type === 'Last Man Standing') G.shift();
    const g = G[(c.week * 7 + c.season * 3 + c.id.length) % G.length];
    m.goal = { k: g[0], n: g[1], t: g[2] };
    c.match = m; return m;
  }

  /* ---------- styles ---------- */
  V2.css('career', `
    #v2Career .v2-body { display:grid; grid-template-columns:minmax(0,34%) minmax(0,1fr); gap:24px; overflow:hidden; padding-bottom:0; }
    #v2Career .hero { position:relative; min-height:0; } #v2Career .hero img { position:absolute; bottom:-10px; left:50%; height:104%; transform:translateX(-50%); max-width:none; object-fit:contain; filter:drop-shadow(0 14px 30px #000); }
    #v2Career .main { overflow:auto; scrollbar-width:none; display:flex; flex-direction:column; gap:14px; padding-bottom:20px; } #v2Career .main::-webkit-scrollbar { display:none; }
    #v2Career .cal { display:grid; grid-template-columns:repeat(12,1fr); gap:5px; } #v2Career .cal div { background:var(--steel); height:58px; display:flex; flex-direction:column; align-items:center; justify-content:center; font:700 1.05rem/1 var(--cond); color:var(--mute); gap:5px; border-bottom:5px solid #39425f; } #v2Career .cal .big { border-color:var(--gold); } #v2Career .cal .won { background:#125c33; color:#fff; } #v2Career .cal .lost { background:#6d1218; color:#fff; } #v2Career .cal .now { background:#fff; color:#0a0c14; } #v2Career .cal img { max-width:88%; max-height:24px; object-fit:contain; }
    #v2Career .tn { background:rgba(18,22,36,.94) center/cover; display:grid; grid-template-columns:1fr 210px; gap:16px; align-items:stretch; overflow:hidden; min-height:224px; } #v2Career .tn .l { padding:18px 0 18px 20px; display:flex; flex-direction:column; gap:10px; justify-content:center; } #v2Career .tn .r { position:relative; overflow:hidden; background:linear-gradient(90deg,transparent,var(--vc)); } #v2Career .tn .r img { position:absolute; bottom:-46%; left:50%; transform:translateX(-50%); height:150%; max-width:none; }
    #v2Career h2 { font:400 clamp(1.5rem,3vw,2.3rem)/1.02 var(--disp); margin:0; text-align:left; } #v2Career .tg { display:flex; gap:8px; flex-wrap:wrap; }
    #v2Career .bars { display:grid; grid-template-columns:1fr 1fr; gap:16px; font:700 1.15rem/1 var(--cond); } #v2Career .bars span { display:flex; justify-content:space-between; margin-bottom:6px; } #v2Career .side { position:relative; height:12px; background:linear-gradient(90deg,var(--red),#454d66 50%,var(--blue)); } #v2Career .side i { position:absolute; top:-5px; width:10px; height:22px; background:#fff; margin-left:-5px; transition:left .6s; }
    #v2Career .act { display:flex; gap:12px; flex-wrap:wrap; }
    #v2Scene .shade { background:linear-gradient(0deg,rgba(7,8,13,.98) 12%,rgba(7,8,13,.25) 60%,rgba(7,8,13,.5)); } #v2Scene .v2-body { display:flex; flex-direction:column; justify-content:flex-end; padding:0 34px 26px; overflow:hidden; }
    #v2Scene .who { position:absolute; inset:0; pointer-events:none; } #v2Scene .who img { position:absolute; bottom:17%; height:84%; max-width:none; object-fit:contain; filter:drop-shadow(0 14px 30px #000); left:28%; transform:translateX(-50%); animation:v2sl .5s cubic-bezier(.2,.9,.2,1) both; } #v2Scene .who img + img { left:72%; animation-name:v2sr; } @keyframes v2sl { from { opacity:0; transform:translateX(-90%); } } @keyframes v2sr { from { opacity:0; transform:translateX(-10%); } to { transform:translateX(-50%); } }
    #v2Scene .who .talk { filter:drop-shadow(0 14px 30px #000) brightness(1.08); } #v2Scene .who .quiet { filter:brightness(.5); }
    #v2Scene .box { position:relative; background:rgba(9,11,19,.93); border-left:8px solid var(--gold); padding:18px 24px; } #v2Scene .box h2 { font:400 1.25rem/1 var(--disp); color:var(--gold); margin:0 0 8px; text-align:left; } #v2Scene .box p { font-size:clamp(1.1rem,1.9vw,1.42rem); line-height:1.35; margin:0 0 4px; }
    #v2Scene .ch { position:relative; display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:12px; margin-top:12px; } #v2Scene .ch .v2-btn { min-height:76px; text-transform:none; font-size:1.12rem; }
    #v2Do .v2-body { display:flex; align-items:center; justify-content:center; } #v2Do .g { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:18px; width:min(1060px,100%); } #v2Do .g > button { border:0; background:var(--steel) center/cover; color:#fff; min-height:min(46vh,340px); padding:20px; text-align:left; cursor:pointer; display:flex; flex-direction:column; justify-content:flex-end; font:400 1.6rem/1.05 var(--disp); position:relative; box-shadow:inset 0 -190px 120px -30px rgba(5,7,14,.96); border-top:8px solid var(--c); touch-action:manipulation; } #v2Do .g > button:active { transform:scale(.97); } #v2Do .g small { font:600 1.2rem/1.2 var(--cond); color:#d5dcec; margin-top:8px; }
    #v2Train .v2-body { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:20px; text-align:center; } #v2Train h2 { font:400 clamp(1.7rem,4vw,3rem)/1 var(--disp); margin:0; } #v2Train .bx { width:min(760px,92%); } #v2Train .pk { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:14px; width:min(960px,100%); } #v2Train .pk button { min-height:170px; border:0; border-top:8px solid var(--c); background:var(--steel); color:#fff; font:400 1.3rem/1.1 var(--disp); cursor:pointer; padding:12px; } #v2Train .pk small { display:block; font:600 1.15rem/1.2 var(--cond); color:var(--mute); margin-top:8px; } #v2Train .big { font:400 clamp(2.4rem,7vw,5rem)/1 var(--disp); min-height:1.1em; }
    #v2Vs .v2-body { display:grid; grid-template-rows:minmax(0,1fr) auto; overflow:hidden; padding:0 24px 24px; gap:14px; } #v2Vs .st { position:relative; } #v2Vs .st img { position:absolute; bottom:0; height:100%; max-width:none; left:22%; transform:translateX(-50%); object-fit:contain; filter:drop-shadow(0 12px 24px #000); } #v2Vs .st img + img { left:78%; transform:translateX(-50%); } #v2Vs .mid { position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); text-align:center; width:44%; z-index:2; } #v2Vs .mid h2 { font:400 clamp(1.4rem,3.3vw,2.6rem)/1.05 var(--disp); margin:0; text-shadow:0 3px 12px #000; } #v2Vs .mid .vs { font-size:clamp(2.4rem,7vw,5rem); color:var(--red); } #v2Vs .mid img { position:static; height:86px; transform:none; margin-top:10px; }
    #v2Vs .go { display:grid; grid-template-columns:1fr 1fr; gap:14px; } #v2Vs .go .v2-btn small { display:block; font:600 1.15rem/1.2 var(--cond); text-transform:none; margin-top:6px; }
    #v2Season .v2-body { display:grid; grid-template-columns:minmax(0,38%) minmax(0,1fr); gap:26px; overflow:hidden; } #v2Season .hero { position:relative; } #v2Season .hero img { position:absolute; bottom:-20px; left:50%; transform:translateX(-50%); height:104%; max-width:none; } #v2Season .r { display:flex; flex-direction:column; justify-content:center; gap:16px; } #v2Season h2 { font:400 clamp(2rem,4.6vw,3.6rem)/1 var(--disp); margin:0; text-align:left; } #v2Season ul { margin:0; padding:0; list-style:none; display:grid; gap:8px; font-size:1.12rem; } #v2Season li { background:rgba(18,22,36,.92); padding:12px 16px; border-left:6px solid var(--gold); }
    #v2Pick .g { display:grid; grid-template-columns:repeat(auto-fill,minmax(168px,1fr)); gap:12px; } #v2Pick .g button { border:0; padding:0; background:var(--steel); color:#fff; cursor:pointer; position:relative; text-align:left; touch-action:manipulation; } #v2Pick .g button:active { transform:scale(.97); } #v2Pick .g img { width:100%; aspect-ratio:1; object-fit:cover; display:block; } #v2Pick .g div { padding:10px 12px; font:400 1.05rem/1.1 var(--disp); min-height:66px; } #v2Pick .g small { display:block; font:600 1.05rem/1.1 var(--cond); color:var(--mute); margin-top:4px; } #v2Pick .g .hurt { opacity:.4; } #v2Pick .g b { position:absolute; left:0; top:0; background:var(--blue); padding:5px 9px; font:400 1.15rem var(--disp); }
    @media (orientation:portrait) { #v2Career .v2-body, #v2Season .v2-body { grid-template-columns:1fr; grid-template-rows:25vh minmax(0,1fr); } #v2Career .cal { grid-template-columns:repeat(6,1fr); } #v2Career .tn { grid-template-columns:1fr 34%; } #v2Do .g { grid-template-columns:1fr; } #v2Do .g > button { min-height:21vh; } #v2Train .pk { grid-template-columns:1fr 1fr; } #v2Scene .who img { height:66%; bottom:17%; } }
  `);

  /* ---------- pick a superstar (also used by on-screen matches) ---------- */
  V2.pickStar = (o, done) => {
    const s = V2.screen({ id: 'v2Pick', title: o.title, sub: o.sub, bg: 'locker_room_bg.png', onClose: o.cancel });
    const list = V2.roster().filter(w => !(o.not || []).includes(w.id));
    s.body.innerHTML = `<div class="g">${list.map(w => { const h = V2.hurt(w.id); return `<button type="button" data-id="${esc(w.id)}" ${h ? 'class="hurt" disabled' : ''}><b>${V2.ovr(w.id)}</b><img src="${esc(w.image)}" alt=""><div>${esc(w.name.toUpperCase())}<small>${h ? 'IN HOSPITAL' : esc(o.line ? o.line(w) : V2.bio(w).nick)}</small></div></button>`; }).join('')}</div>`;
    s.body.onclick = e => { const b = e.target.closest('[data-id]'); if (b && !b.disabled) { s.remove(); done(V2.W(b.dataset.id)); } };
  };

  /* ---------- career hub ---------- */
  V2.openCareer = id => {
    if (V2.roster().length < 2) return V2.toast('Sign 2 superstars first, then start a career!');
    const c = id ? V2.careerOf(id) : V2.careerNow();
    if (c && c.week && V2.W(c.id)) return hub(c);
    if (id && fit(id)) return hub(start(id));
    choose();
  };
  const choose = () => V2.pickStar({ title: 'Career mode', sub: 'Whose story do you want to tell?', line: w => { const c = V2.careerOf(w.id); return c && c.week ? `SEASON ${c.season}, WEEK ${c.week}` : c ? `${c.titles} SEASON${c.titles === 1 ? '' : 'S'} WON` : V2.bio(w).nick; } }, w => { const c = V2.careerOf(w.id); hub(c && c.week ? c : start(w.id)); });

  function hub(c) {
    if (!V2.W(c.rival) || c.rival === c.id) newRival(c);
    if (!c.shows) c.shows = showsFor(c.season);
    save(c);
    const w = V2.W(c.id), hurt = V2.hurt(c.id), m = c.step === 'match' ? plan(c) : null; save(c);
    const wk = c.week, show = c.shows[wk - 1], vs = m ? V2.W(m.vs) : null, b = V2.bio(w);
    const s = V2.screen({ id: 'v2Career', title: w.name, sub: `Season ${c.season}, week ${wk} of 12`, bg: 'backstage_corridor_bg.png', backText: 'HOME', right: `<button type="button" class="v2-btn ghost" data-sw>CHANGE SUPERSTAR</button>` });
    const pic = hurt || vs ? null : c.step === 'scene' ? sceneFor(c).bg : 'locker_room_bg.png';
    const next = hurt ? ['REST FOR A WEEK', `${w.name} is in hospital for ${hurt.remaining} more week${hurt.remaining === 1 ? '' : 's'}.`] : { scene: ['SEE WHAT HAPPENS', 'Something\'s going on backstage...'], prep: ['GET READY', 'Train, talk to the crowd or meet the fans.'], match: ['GO TO THE RING', ''] }[c.step];
    s.body.innerHTML = `<div class="hero">${V2.poseImg(w)}</div><div class="main">
      <div class="cal">${c.shows.map((k, i) => { const r = c.log.find(x => x.wk === i + 1); return `<div class="${isBig(i + 1) ? 'big' : ''} ${i + 1 === wk ? 'now' : r ? (r.won ? 'won' : 'lost') : ''}">${r ? (r.won ? 'WIN' : 'LOSS') : isBig(i + 1) ? `<img src="${esc(showLogo(k))}" alt="${esc(showName(k))}">` : i + 1}</div>`; }).join('')}</div>
      <div class="tn" style="--vc:${vs ? V2.bio(vs).c[0] : 'transparent'}${pic ? `;background-image:linear-gradient(90deg,rgba(10,12,20,.95) 30%,rgba(10,12,20,.25)),url('${pic}')` : ''}"><div class="l"><div class="tg"><span class="v2-tag ${isBig(wk) ? 'gold' : 'blue'}">${esc(showName(show))}</span>${m && m.type !== 'Normal Match' ? `<span class="v2-tag red">${esc(m.type.toUpperCase())}</span>` : ''}${m && m.title ? `<span class="v2-tag gold">${esc(V2.BELTS[m.title].name.toUpperCase())}</span>` : ''}</div>
        <h2>${vs ? `${esc(w.name.toUpperCase())} vs ${esc(vs.name.toUpperCase())}` : esc(next[1])}</h2>${m ? `<div class="tg">${m.stake ? `<span class="v2-tag">${esc(m.stake)}</span>` : ''}<span class="v2-tag">BONUS: ${esc(m.goal.t)}</span></div>` : ''}</div><div class="r">${vs ? V2.poseImg(vs) : ''}</div></div>
      <div class="bars"><div><span>FANS<b>${Math.round(c.fans)}%</b></span><div class="v2-bar gold"><i style="width:${c.fans}%"></i></div></div><div><span><b>BAD GUY</b><b>GOOD GUY</b></span><div class="side"><i style="left:${50 + V2.clamp(c.side, -6, 6) * 8}%"></i></div></div></div>
      <div class="tg"><span class="v2-tag">OVERALL ${V2.ovr(c.id)}</span><span class="v2-tag">THIS SEASON: ${c.w} WINS, ${c.l} LOSSES</span>${V2.W(c.rival) ? `<span class="v2-tag red">RIVAL: ${esc(V2.W(c.rival).name.toUpperCase())}</span>` : ''}</div>
      <div class="act"><button type="button" class="v2-btn red big" data-go>${next[0]} ▶</button></div></div>`;
    s.querySelector('[data-sw]').onclick = () => { s.remove(); choose(); };
    s.body.querySelector('[data-go]').onclick = () => {
      if (hurt) { try { ewfInjuryWeekEnd(); } catch (e) {} s.remove(); V2.toast('A week of rest. Get well soon!'); return hub(c); }
      if (c.step === 'scene') return scene(c, () => hub(c));
      if (c.step === 'prep') return prep(c, () => hub(c));
      V2.playMatch({ ps: [V2.W(c.id), V2.W(m.vs)], type: m.type, show: m.show, title: m.title, stake: m.stake, career: { id: c.id, wk: c.week, season: c.season }, me: c.id });
    };
  }
  const change = (c, fx) => {
    if (fx.f) c.fans = V2.clamp(c.fans + Math.ceil(fx.f / 2), 0, 100);
    if (fx.s) { c.side = V2.clamp(c.side + fx.s, -6, 6); }
    if (fx.h) { c.heat = Math.min(5, c.heat + fx.h); try { if (c.heat === 3 && window.ewfCanFeud(c.id, c.rival)) addOrUpdateRivalry(c.id, c.rival, 'Career Mode', 1); } catch (e) {} }
    if (fx.flag) c.flag = fx.flag;
    if (fx.sk !== undefined) V2.boost(c.id, fx.sk, 1);
    if (fx.hard) c.fans = V2.clamp(c.fans + 2, 0, 100);
    if (fx.swap && c.pal && c.pal !== c.rival) { c.oldRival = c.rival; c.rival = c.pal; c.heat = 3; }
    if (fx.vs || fx.type) c.force = { wk: c.week, vs: fx.vs, type: fx.type };
  };
  function scene(c, done) {
    const sc = sceneFor(c), me = V2.W(c.id), T = t => esc(fill(t, c));
    const sp = sc.who === 'rival' ? V2.W(c.rival) : sc.who === 'pal' ? V2.W(c.pal) : null;
    const s = V2.screen({ id: 'v2Scene', bg: sc.bg });
    s.body.innerHTML = `<div class="who">${V2.poseImg(me, sp || sc.who === 'bret' ? 'quiet' : 'talk')}${sp ? V2.poseImg(sp, 'talk') : sc.who === 'bret' ? '<img class="talk" src="brethart.png" alt="Bret Hart" style="height:52%">' : ''}</div><div class="box"><h2>${T(sc.t)}</h2>${sc.x.map(x => `<p>${T(x)}</p>`).join('')}</div><div class="ch">${sc.c.map((k, i) => `<button type="button" class="v2-btn ${['blue', '', ''][i] || ''}" data-i="${i}">${T(k[0])}</button>`).join('')}</div>`;
    if (!sp && sc.who !== 'bret') s.body.querySelector('.who img').style.left = '50%';
    if (sc.sfx) V2.sfx(encodeURI(sc.sfx), .6);
    s.body.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => {
      const k = sc.c[+b.dataset.i], f0 = c.fans, line = T(k[1]);
      change(c, k[2]); if (k[2].sfx) V2.sfx(k[2].sfx, .7); else V2.sfx('sounds/' + encodeURIComponent(`fx - crowd cheer ${1 + Math.floor(Math.random() * 9)}.mp3`), .35);
      c.step = 'prep'; save(c);
      s.body.querySelector('.box').innerHTML = `<h2>${T(k[0])}</h2><p>${line}</p>`;
      s.body.querySelector('.ch').innerHTML = `<div class="tg" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="v2-tag gold">FANS +${Math.round(c.fans - f0)}%</span>${k[2].s ? `<span class="v2-tag ${k[2].s > 0 ? 'blue' : 'red'}">${k[2].s > 0 ? 'MORE OF A GOOD GUY' : 'MORE OF A BAD GUY'}</span>` : ''}${k[2].sk !== undefined ? `<span class="v2-tag">+1 ${V2.SK[k[2].sk]}</span>` : ''}</div><button type="button" class="v2-btn blue">CONTINUE ▶</button>`;
      s.body.querySelector('.ch .v2-btn').onclick = () => { s.remove(); done(); };
    }; });
  }

  /* ---------- before the match ---------- */
  function prep(c, done) {
    const s = V2.screen({ id: 'v2Do', title: 'Before the match', sub: 'You\'ve got time for one thing', bg: 'locker_room_bg.png', onClose: done });
    const O = [['train', 'TRAIN', 'Hit the timing to get better at something', 'locker_room_bg.png', '#18b65a'], ['promo', 'CUT A PROMO', 'Grab the microphone and win over the crowd', 'interview_bg.png', '#e3131b'], ['fans', 'MEET THE FANS', 'Sign autographs. A guaranteed fan boost', 'limo_summit_bg.png', '#1273ff']];
    s.body.innerHTML = `<div class="g">${O.map(o => `<button type="button" data-k="${o[0]}" style="--c:${o[4]};background-image:url('${o[3]}')">${o[1]}<small>${o[2]}</small></button>`).join('')}</div>`;
    const end = () => { c.step = 'match'; c.match = null; plan(c); save(c); done(); };
    s.body.querySelectorAll('button').forEach(b => { b.onclick = () => {
      s.remove();
      if (b.dataset.k === 'train') return V2.train(c.id, end);
      if (b.dataset.k === 'promo') return promo(c, end);
      c.fans = V2.clamp(c.fans + 5, 0, 100); V2.sfx('locker_cheer.mp3', .7); V2.toast('200 autographs signed! Fans +5%'); end();
    }; });
  }
  V2.train = (id, done) => {
    const w = V2.W(id), s = V2.screen({ id: 'v2Train', title: 'Training', sub: w.name, bg: 'locker_room_bg.png', back: false });
    const D = [['LIFT', 'Press the big weights', '#e3131b'], ['DODGE', 'Quick feet, quick hands', '#1273ff'], ['TAKE THE HITS', 'Get up every time', '#18b65a'], ['SHOW OFF', 'Practise the entrance', '#f5c542']], k = V2.skills(id);
    s.body.innerHTML = `<h2>PICK A WORKOUT</h2><div class="pk">${D.map((d, i) => `<button type="button" data-i="${i}" style="--c:${d[2]}" ${k[i] >= 99 ? 'disabled' : ''}>${d[0]}<small>${d[1]}<br>${V2.SK[i]} ${k[i]}</small></button>`).join('')}</div>`;
    s.body.querySelectorAll('button').forEach(b => { b.onclick = async e => {
      e.stopPropagation(); const i = +b.dataset.i; let got = 0;
      s.body.innerHTML = `<h2>TAP WHEN THE LINE IS IN THE GREEN!</h2><div class="big"></div><div class="bx"></div>`;
      const big = s.body.querySelector('.big'), bx = s.body.querySelector('.bx');
      for (let r = 0; r < 3; r++) {
        big.textContent = `ROUND ${r + 1}`; await V2.wait(350);
        const res = await V2.timing(bx, { zone: .3 - r * .05, speed: 1 + r * .22 });
        got += res; big.textContent = ['MISSED!', 'GOOD!', 'PERFECT!'][res]; V2.sfx(res ? 'title_clink.mp3' : 'locker_slam.mp3', .6); await V2.wait(750);
      }
      const up = got >= 5 ? 3 : got >= 3 ? 2 : got >= 1 ? 1 : 0; if (up) V2.boost(id, i, up);
      bx.innerHTML = ''; big.textContent = up ? `+${up} ${V2.SK[i]}` : 'TOO TIRED!'; if (up === 3) V2.sfx('achievement_unlock.mp3', .6);
      const go = document.createElement('button'); go.type = 'button'; go.className = 'v2-btn blue big'; go.textContent = 'DONE ▶'; go.onclick = () => { s.remove(); done(); }; s.body.appendChild(go);
    }; });
  };
  const PROMO = [
    [['"I\'ll fight anyone, anywhere, for all of you!"', 1], ['"You people don\'t deserve me."', -1], ['"{rival}, bring a pillow. You\'re going to sleep."', 0]],
    [['"This one is for every kid watching at home."', 1], ['"I don\'t need fans. I need opponents."', -1], ['"{rival} still uses a night light. True story."', 0]],
    [['"Win or lose, I\'ll give you everything I\'ve got."', 1], ['"I\'m better than you, and you know it."', -1], ['"I\'ve seen scarier things than {rival} in my lunchbox."', 0]]
  ];
  async function promo(c, done) {
    const w = V2.W(c.id), P = V2.pick(PROMO).slice().sort(() => Math.random() - .5);
    const s = V2.screen({ id: 'v2Scene', bg: 'interview_bg.png' });
    s.body.innerHTML = `<div class="who">${V2.poseImg(w, 'talk')}</div><div class="box"><h2>${esc(w.name.toUpperCase())} HAS THE MICROPHONE</h2><p>What do you say? Do it in their voice!</p></div><div class="ch">${P.map((p, i) => `<button type="button" class="v2-btn" data-i="${i}">${esc(fill(p[0], c))}</button>`).join('')}</div>`;
    s.body.querySelector('.who img').style.left = '50%';
    s.body.querySelectorAll('[data-i]').forEach(b => { b.onclick = async e => {
      e.stopPropagation(); const p = P[+b.dataset.i], ch = s.body.querySelector('.ch');
      s.body.querySelector('.box').innerHTML = `<h2>${esc(fill(p[0], c))}</h2><p>Now drop the mic! Tap in the green.</p>`;
      const r = await V2.timing(ch, { zone: .28, speed: 1.1 });
      const fits = !p[1] || !c.side || Math.sign(p[1]) === Math.sign(c.side), g = 2 + r * 2 + (fits ? 2 : 0);
      c.fans = V2.clamp(c.fans + g, 0, 100); if (p[1]) c.side = V2.clamp(c.side + p[1], -6, 6); if (r === 2) V2.boost(c.id, 3, 1);
      V2.sfx(p[1] < 0 ? 'crowd_boo.mp3' : 'sounds/' + encodeURIComponent('fx - crowd cheer 3.mp3'), .6);
      ch.innerHTML = `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><span class="v2-tag gold">FANS +${g}%</span>${r === 2 ? '<span class="v2-tag">+1 STAR POWER</span>' : ''}<span class="v2-tag">${['The mic squeaked, but they loved it', 'The crowd is right behind you', 'MIC DROP! The roof nearly came off'][r]}</span></div><button type="button" class="v2-btn blue">CONTINUE ▶</button>`;
      ch.querySelector('.v2-btn').onclick = () => { s.remove(); done(); };
    }; });
  }

  /* ---------- the match: with the figures, or on the screen ---------- */
  V2.playMatch = cfg => {
    cfg.ps = cfg.ps.filter(Boolean); if (cfg.ps.length < 2) return; V2.hcRule(cfg);
    const [a, b] = cfg.ps, belt = cfg.title && V2.BELTS[cfg.title];
    if (!V2.on('touch') || !V2.ringMatch || cfg.ps.length > 2) return V2.playReal(cfg);
    const s = V2.screen({ id: 'v2Vs', title: cfg.stake || showName(cfg.show || 'raw'), sub: cfg.type, bg: `${cfg.show || 'raw'}_highlights_bg.png` });
    const hand = V2.hand && V2.hand();
    const btns = [`<button type="button" class="v2-btn big ${hand ? '' : 'red'}" data-k="real">WRESTLE IT IN THE RING<small>Grab ${esc(a.name)} and ${esc(b.name)}. Double tickets!</small></button>`, `<button type="button" class="v2-btn big ${hand ? 'red' : ''}" data-k="screen">PLAY IT ON THE SCREEN<small>No figures needed</small></button>`];
    s.body.innerHTML = `<div class="st">${V2.poseImg(a)}${V2.poseImg(b)}<div class="mid"><h2>${esc(a.name.toUpperCase())}</h2><h2 class="vs">VS</h2><h2>${esc(b.name.toUpperCase())}</h2>${belt ? `<img src="${esc(belt.img(V2.holders()[cfg.title]))}" alt="${esc(belt.name)}">` : ''}</div></div><div class="go">${(hand ? btns.reverse() : btns).join('')}</div>`;
    s.body.querySelectorAll('[data-k]').forEach(x => { x.onclick = () => { document.querySelectorAll('.v2-screen').forEach(q => q.remove()); (x.dataset.k === 'real' ? V2.playReal : V2.ringMatch)(cfg); }; });
  };
  V2.book = (cfg, extra) => {
    const belt = cfg.title && V2.BELTS[cfg.title];
    activeBookedMatch = Object.assign({ showKey: cfg.show || 'raw', matchType: cfg.type || 'Normal Match', formatKey: '1v1', formatCount: 2, participants: [...cfg.ps], referee: null, refereeId: null, isTitleMatch: !!belt, titleCode: belt ? cfg.title : '', titleName: belt ? belt.name : '', titleImg: belt ? belt.img(V2.holders()[cfg.title]) : '', mitbCoronationShown: false, isCareerMatch: false, __v2career: cfg.career || null }, extra || {});
    pickedParticipants = [...cfg.ps]; pickedReferee = null; quickMatchQueue = [...cfg.ps]; storyBypassIds = cfg.ps.map(w => w.id);
  };
  let waiting = null;
  V2.playReal = cfg => {
    if (window.activeShowSession) return V2.toast('Finish the show first!');
    openMatchEngine(); V2.book(cfg); setElDisplay('quickMatchBox', 'none');
    if (cfg.career) waiting = cfg.career.id;
    window.startBookedMatchEntrances();
  };

  /* ---------- after the match ---------- */
  V2.careerBack = id => { waiting = id; back(); };
  function back() {
    const id = waiting; if (!id) return;
    const t0 = Date.now(); let calm = 0;
    const tick = () => {
      if (waiting !== id) return;
      const busy = !V2.home() || (window.ewfScreenBusy && window.ewfScreenBusy()) || document.querySelector('.ewf-tut-bubble, #v2Ring') || ['levelUpOverlay', 'unlockShowcaseOverlay', 'achievementPopup'].some(x => { const e = V2.$(x); return e && (V2.vis(e) || e.classList.contains('show') || e.classList.contains('active')) && getComputedStyle(e).opacity !== '0' && x !== 'achievementPopup'; });
      calm = busy ? 0 : calm + 1;
      if (calm >= 4) { waiting = null; const c = V2.careerOf(id); if (c && V2.on('career')) (c.week > 12 ? finale(c) : hub(c)); return; }
      if (Date.now() - t0 < 600000) setTimeout(tick, 400); else waiting = null;
    };
    setTimeout(tick, 500);
  }
  V2.hook('closed', () => { if (waiting && !V2.live()) back(); }, 'career');
  V2.hook('grow', snap => {
    const k = snap.career; if (!k) return;
    const c = V2.careerOf(k.id); if (!c || c.week !== k.wk || c.season !== k.season || c.step !== 'match') return;
    const won = snap.win.some(w => w.id === c.id), m = c.match || {}, g = m.goal || {};
    const met = g.k === 'rate' ? snap.rating >= g.n : (+(snap.pad || {})[g.k] || 0) >= g.n;
    const f = (won ? 4 : 1) + (met ? 3 : 0) + (isBig(c.week) && won ? 4 : 0) + (snap.rating >= 4 ? 2 : 0);
    c.fans = V2.clamp(c.fans + f, 0, 100); won ? c.w++ : c.l++;
    if (met) V2.boost(c.id, { kickout: 2, cheer: 3, omg: 3, table: 0, chair: 0, rate: 1 }[g.k] || 0, 1);
    c.log.push({ wk: c.week, won, vs: m.vs, r: snap.rating, met });
    if (isBig(c.week) && won) { c.big++; V2.moment(c.id, '🎆', `Beat ${(V2.W(m.vs) || {}).name || 'the rival'} at ${showName(m.show)}`); }
    if (c.week === 11) c.shot = won || c.fans >= 75;
    if (c.week === 12) { c.mania = won; c.belt = !!(snap.title && won); }
    snap.careerNote = { met, f, t: g.t };
    // a rival you've beaten at the big event is finished with: somebody new steps up
    if (c.week === 8 || (c.week === 4 && won)) { c.oldRival = c.rival; const old = c.rival; newRival(c); if (c.week === 4 && c.rival === c.pal) { const p = cast(c, [c.rival, old]); c.pal = p ? p.id : c.pal; } }
    c.week++; c.step = 'scene'; c.match = null; c.force = null; save(c); waiting = c.id;
  }, 'career');
  V2.hook('result', snap => { if (snap.career && waiting) back(); }, 'career');
  // and the bonus goal shows up on the career report
  const line0 = V2.rewardLine;
  V2.rewardLine = (el, snap) => {
    if (line0) line0(el, snap); const n = snap.careerNote; if (!n) return;
    el.insertAdjacentHTML('afterbegin', `<div class="row ${n.met ? 'won' : ''}" style="margin-bottom:12px"><div class="t" style="margin:0"><span>${n.met ? '✔' : '✖'} BONUS: ${esc(n.t)}</span><span>FANS +${n.f}%</span></div></div>`);
  };
  function finale(c) {
    const w = V2.W(c.id), great = c.mania, s = V2.screen({ id: 'v2Season', title: `Season ${c.season} is over`, sub: 'What a year', bg: 'mania_highlights_bg.png', back: false });
    if (!c.paid) { c.paid = 1; if (great) { c.titles++; V2.moment(c.id, '👑', `Won at WrestleMania to finish season ${c.season}`); } V2.tickets(great ? 8 : 4); V2.starXp(c.id, great ? 250 : 120); save(c); }
    const L = [`${c.w} wins and ${c.l} losses`, `${c.big} of 3 big events won`, `Fan power: ${Math.round(c.fans)}%`, c.side > 1 ? 'The crowd remembers you as a hero' : c.side < -1 ? 'You\'re the bad guy everybody loves to boo' : 'Nobody knows what you\'ll do next', `${great ? 8 : 4} bonus tickets for the rewards track`];
    s.body.innerHTML = `<div class="hero">${V2.poseImg(w)}</div><div class="r"><h2>${great ? (c.belt ? 'CHAMPION AT WRESTLEMANIA!' : 'WRESTLEMANIA WINNER!') : 'SO CLOSE. NEXT YEAR!'}</h2><ul>${L.map(x => `<li>${esc(x)}</li>`).join('')}</ul><div style="display:flex;gap:12px;flex-wrap:wrap"><button type="button" class="v2-btn red big" data-a="n">START SEASON ${c.season + 1} ▶</button><button type="button" class="v2-btn big" data-a="o">A NEW SUPERSTAR</button></div></div>`;
    if (great) { V2.sfx('hof_fanfare.mp3', .7); if (V2.party) V2.party(s, 'fireworks', V2.bio(w).c); }
    s.body.querySelectorAll('[data-a]').forEach(b => { b.onclick = () => { s.remove(); const go = () => { if (b.dataset.a === 'n') hub(start(c.id)); else { c.week = 0; save(c); choose(); } }; if (!(V2.claimReward && V2.claimReward(go))) go(); }; });
  }
})();

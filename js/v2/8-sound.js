// V2: SOUND AND RELIABILITY. Quicker pad sounds, a crowd that reacts, a screen that stays awake,
// entrances that still work without the internet, and gentler flashing.
(function () {
  'use strict';
  const V2 = window.V2; if (!V2) return;
  const { $, esc } = V2;
  V2.reg('fastpads', 'QUICKER PAD SOUNDS', 'Pad sounds are kept ready in memory so they start the moment a pad is hit.');
  V2.reg('crowd', 'A CROWD THAT REACTS', 'The crowd gets louder after big moments and settles down again.');
  V2.reg('ui', 'MENU SOUNDS', 'A little click when you tap a button.');
  V2.reg('awake', 'KEEP THE SCREEN ON', 'The tablet doesn\'t go to sleep while the EWF is open.');
  V2.reg('nonet', 'NO INTERNET? NO PROBLEM', 'If the Wi-Fi drops, entrances use the pictures, pyro and crowd instead of a video.');
  V2.reg('calm', 'GENTLER FLASHING', 'Softens the fast white flashes in the lights out and siren moments.');

  /* ---------- 1. pad sounds from memory. V1 still decides what plays; this only changes how it's played ---------- */
  const buf = new Map(); let ctx = null, loading = false;
  const isPad = s => /\/sounds\/[^/]+\.mp3$/i.test(s || '');
  // longer sounds are kept in mono so the whole pad fits easily in a tablet's memory
  const slim = b => { if (b.duration < 3 || b.numberOfChannels < 2) return b; const m = new AudioBuffer({ length: b.length, numberOfChannels: 1, sampleRate: b.sampleRate }), o = m.getChannelData(0), l = b.getChannelData(0), r = b.getChannelData(1); for (let i = 0; i < o.length; i++) o[i] = (l[i] + r[i]) / 2; return m; };
  async function load() {
    if (loading || !V2.on('fastpads') || !window.EWF_PAD) return; loading = true;
    try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') await ctx.resume(); } catch (e) { loading = false; return; }
    const dec = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 32000);
    const files = new Set(); Object.values(EWF_PAD.PADS).forEach(p => (p.files ? [p.files] : p.outcomes.map(o => o.files)).forEach(l => l.forEach(f => files.add(f))));
    for (const f of files) { const u = new URL('sounds/' + encodeURIComponent(f), location.href).href; if (buf.has(u)) continue; try { const a = await (await fetch(u)).arrayBuffer(); if (a.byteLength > 700000) continue; buf.set(u, slim(await dec.decodeAudioData(a))); } catch (e) {} await V2.wait(30); }
  }
  const P = HTMLMediaElement.prototype, play0 = P.play, pause0 = P.pause;
  P.play = function () {
    const b = V2.on('fastpads') && ctx && ctx.state === 'running' && isPad(this.src) && buf.get(this.src);
    if (!b) return play0.apply(this, arguments);
    const el = this, n = ctx.createBufferSource(), g = ctx.createGain(), done = el.onended, t0 = ctx.currentTime; n.buffer = b; g.gain.value = el.volume; n.connect(g).connect(ctx.destination);
    const st = el.__v2 = { on: true, n };
    // V1 asks these questions about the sound, so answer them for the copy that's playing
    [['paused', () => !st.on], ['ended', () => !st.on], ['currentTime', () => Math.min(b.duration, ctx.currentTime - t0)], ['duration', () => b.duration]].forEach(([k, get]) => Object.defineProperty(el, k, { configurable: true, get, set() {} }));
    n.onended = () => { if (!st.on) return; st.on = false; if (el.__v2 === st) ['paused', 'ended', 'currentTime', 'duration'].forEach(k => delete el[k]); if (typeof done === 'function') done.call(el); el.__v2quiet = true; const h = el.onended; el.onended = null; el.dispatchEvent(new Event('ended')); el.onended = h === done ? null : h; };
    n.start(); return Promise.resolve();
  };
  P.pause = function () { const s = this.__v2; if (s && s.on) { s.on = false; try { s.n.stop(); } catch (e) {} ['paused', 'ended', 'currentTime', 'duration'].forEach(k => delete this[k]); return; } return pause0.apply(this, arguments); };
  addEventListener('pointerdown', () => { if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); if (V2.ready) load(); }, true);
  V2.padBuffers = () => buf.size; V2.padMemory = () => Math.round([...buf.values()].reduce((a, b) => a + b.length * b.numberOfChannels * 4, 0) / 1e6);

  /* ---------- 2. the crowd ---------- */
  setInterval(() => {
    if (!V2.on('crowd') || !V2.live() || (V2.padAt && Date.now() - V2.padAt < 5200)) return;   // V1 turns the crowd down while a pad plays: leave that alone
    try { if (matchCrowdSound.paused) return; const to = .14 + V2.hype / 100 * .42; matchCrowdSound.volume = V2.clamp(matchCrowdSound.volume + (to - matchCrowdSound.volume) * .18, 0, .6); } catch (e) {}
  }, 250);

  /* ---------- 3. menu clicks ---------- */
  let tick = null;
  document.addEventListener('click', e => { if (!V2.on('ui') || V2.live() || V2.$('v2Ring')) return; if (e.target.closest && e.target.closest('.v2-btn, .v2-back, #v2Home nav button, .action-btn, .rail button, .g button')) { try { tick = tick || new Audio('slot_lock.mp3'); tick.currentTime = 0; tick.volume = .22; tick.play().catch(() => {}); } catch (x) {} } }, true);

  /* ---------- 4. stay awake ---------- */
  let lock = null;
  const wake = async () => { if (!V2.on('awake') || document.hidden || lock || !navigator.wakeLock) return; try { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } catch (e) {} };
  addEventListener('pointerdown', wake, true); document.addEventListener('visibilitychange', wake); setInterval(wake, 20000);
  V2.hook('switch', () => { if (!V2.on('awake') && lock) { lock.release(); lock = null; } });

  /* ---------- 5. no internet ---------- */
  V2.css('nonet', `#v2NoNet { position:absolute; inset:0; z-index:203; background:linear-gradient(100deg,var(--c),#0a0c14 75%); overflow:hidden; } #v2NoNet img { position:absolute; left:50%; bottom:-4%; height:104%; max-width:none; transform:translateX(-50%); filter:drop-shadow(0 18px 34px #000); animation:v2rise 1.2s both; }`);
  const clear = () => { const e = $('v2NoNet'); if (e) { clearTimeout(e.__t); if (e.__a) e.__a.pause(); e.remove(); } };
  V2.hook('ready', () => V2.wrap('loadAndPlayYouTube', o => function (url, cash, mitb, vic, intro) {
    clear(); const r = o.apply(this, arguments);
    if (navigator.onLine !== false || !V2.on('nonet')) return r;
    try {
      const w = currentPlayingWrestler, d = document.createElement('div'); d.id = 'v2NoNet'; d.style.setProperty('--c', w && !intro ? V2.bio(w).c[0] : '#e3131b'); d.innerHTML = w && !intro ? V2.poseImg(w) : `<img src="logo.png" alt="" style="height:auto;width:74%;bottom:34%">`;
      $('player-container').style.position = 'relative'; $('player-container').appendChild(d); V2.pyro(d, w ? V2.pyroCol(w) : ['#fff'], 3000); d.__a = V2.sfx('crowd.mp3', .5);
      d.__t = setTimeout(() => { if (d.isConnected) window.dispatchEvent(new MessageEvent('message', { data: JSON.stringify({ event: 'onStateChange', info: 0 }) })); }, intro ? 6000 : 22000);
    } catch (e) {} return r;
  }));
  V2.hook('closed', clear); V2.hook('bell', clear);
  addEventListener('offline', () => { if (V2.on('nonet')) V2.toast('No internet. The show goes on!'); });

  /* ---------- 6. gentler flashing ---------- */
  V2.css('calm', `body.v2-calm #lightsOutOverlay { filter:brightness(.22); } body.v2-calm #ambulanceStrobeOverlay, body.v2-calm #mitbStrobeOverlay { animation-duration:1.8s !important; } body.v2-calm .flash-bang { opacity:.35 !important; }`);
})();

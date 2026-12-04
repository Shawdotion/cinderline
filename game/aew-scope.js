/* GENERATED from src/aew-scope.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* aew-scope.ts (On station, 7.96): the airborne radar's scope, on a card that opens with F9 while a radar aircraft is on
   station (the setup's AIRBORNE RADAR, aew.ts).

   What is on the glass is the set's own picture (radar.ts radarPicture): its plots of the last three turns of the dome,
   fading as they age, and its tracks, each with its number, its height in hundreds of metres from the set's own
   elevation (poor at range: a 3D set's height comes from where in its beam the echo lay) and a leader to where it will be
   in a minute. North is up. The rings are the range from the aircraft; the dashed ring is its horizon for something
   flying 30 m over the ground; the small square is the battle's own ground; the thin loop is the racetrack it flies;
   the line turning round is where the dome points now.

   TRUTH is for teaching, never the side's: every thing the set last looked at, where it truly was, a ring green if that
   look saw it and red if not, with the letter of what lost it (N the notch: it moved across the line of sight, or
   not at all; H under the horizon; M behind the ground or a building; T the dome tilted in a turn; E its echo came back
   while the set was sending; C the ground's echo in its filter; L the ground's mirror cancelling it; R too far or too
   small; F its echo faded this turn; S several of these together, none enough alone).

   (7.102) With the crew at work (aew-crew.ts) the glass shows their picture: each system track by its number, as its
   identity is drawn on such displays (a friend a blue circle, a hostile a red diamond, a suspect an orange one, an unknown
   a yellow square, a neutral a green one, a track nobody has named yet a small white square), over the radar's plots.
   Under the glass, the last lines of the aircraft's intercom; HEADSET speaks them as they are said, each man in his own
   voice through his headset (radio-voice.js, its intercom channel); ABOARD takes you into the aircraft, among them
   (aew-cabin.ts).

   Page only: it reads the battle and writes nothing to it. */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;
  const PI = Math.PI, TAU = 2 * PI, KM = 1000;
  const CAUSE                         = { notch: 'N', horizon: 'H', masking: 'M', tilt: 'T', eclipse: 'E', clutter: 'C', lobe: 'L', range: 'R', fade: 'F', weather: 'W', chaff: 'X', several: 'S' };
  const SCALES                                 = [['450 KM', 450 * KM], ['200 KM', 200 * KM], ['100 KM', 100 * KM], ['OVER THE FIGHT', null]];
  let el                     = null, cv                           = null, timer      = 0, scale = 0, truth = false, lines                     = null;
  /* (7.102) an identity's colour, and its symbol drawn at a point */
  const IDC                         = { friend: '#79b8ff', hostile: '#ff5a4f', suspect: '#ffa040', unknown: '#ffe066', neutral: '#7ee08a', pending: '#e8ece9' };
  function symbol(x                          , tx        , ty        , id               , r        )       {
    const c = IDC[id || 'pending'] || IDC.pending; x.strokeStyle = c; x.fillStyle = c; x.lineWidth = 1.5; x.beginPath();
    if (id === 'friend') x.arc(tx, ty, r, 0, TAU);
    else if (id === 'hostile' || id === 'suspect') { x.moveTo(tx, ty - r); x.lineTo(tx + r, ty); x.lineTo(tx, ty + r); x.lineTo(tx - r, ty); x.closePath(); }
    else if (id === 'unknown' || id === 'neutral') x.rect(tx - r * .85, ty - r * .85, r * 1.7, r * 1.7);
    else x.rect(tx - r * .5, ty - r * .5, r, r);
    if (id === 'hostile') { x.globalAlpha = .35; x.fill(); x.globalAlpha = 1; }
    x.stroke(); x.lineWidth = 1;
  }

  const simOf = ()      => (root       ).sim || null;
  /* the set to show: the player's side's airborne set (side 0), else any */
  function setOf(sim     )      {
    const R = sim && sim.radar; if (!R) return null;
    const air = R.sets.filter((s     ) => s.K && s.K.air);
    return air.find((s     ) => s.team === 0) || air[0] || null;
  }

  /* The drawing, on any 2D context (the card's, or a gallery's canvas): w x h pixels. */
  function draw(x                          , w        , h        , sim     , o                                                                                                                       )       {
    x.fillStyle = '#07110c'; x.fillRect(0, 0, w, h);
    const set = setOf(sim);
    x.font = '12px ui-monospace, Consolas, monospace'; x.textBaseline = 'top';
    if (!set) { x.fillStyle = '#8fbfa0'; x.fillText('NO AIRBORNE RADAR ON STATION', 12, 12); x.fillText('setup: 03 / CONDITIONS, AIRBORNE RADAR', 12, 30); return; }
    const pic = sim.radarPicture(set.id); if (!pic) return;
    const S = SCALES[o.scale] || SCALES[0], fight = S[1] == null;
    const mw = sim.map ? sim.map.w : 0, mh = sim.map ? sim.map.h : 0;
    const cx = fight ? mw / 2 : pic.x, cy = fight ? mh / 2 : pic.y, half = fight ? Math.max(6000, Math.max(mw, mh) * 3) : (S[1]          );
    const k = (Math.min(w, h) / 2 - 8) / half, X = (wx        ) => w / 2 + (wx - cx) * k, Y = (wy        ) => h / 2 + (wy - cy) * k;
    /* the rings */
    const step = half > 300 * KM ? 100 * KM : half > 150 * KM ? 50 * KM : half > 60 * KM ? 25 * KM : half > 20 * KM ? 10 * KM : 2 * KM;
    x.strokeStyle = 'rgba(120,200,150,.22)'; x.fillStyle = 'rgba(140,210,165,.55)'; x.lineWidth = 1;
    for (let r = step; r <= half * 1.45; r += step) { x.beginPath(); x.arc(X(pic.x), Y(pic.y), r * k, 0, TAU); x.stroke(); x.fillText((r / KM) + '', X(pic.x) + r * k * .707 + 2, Y(pic.y) - r * k * .707); }
    /* its horizon for a low target, dashed */
    const kE = pic.kE || 8.49e6, hor = Math.sqrt(2 * kE * Math.max(1, pic.h)) + Math.sqrt(2 * kE * 30);
    x.setLineDash([6, 5]); x.strokeStyle = 'rgba(230,200,120,.45)'; x.beginPath(); x.arc(X(pic.x), Y(pic.y), hor * k, 0, TAU); x.stroke(); x.setLineDash([]);
    /* the racetrack and the battle's ground */
    const A = (root       ).CinderAEW, wrec = (sim.aew || []).find((q     ) => q.set === set);
    if (A && wrec) { x.strokeStyle = 'rgba(160,190,230,.35)'; x.beginPath(); for (let i = 0; i <= 96; i++) { const p = A.pathAt(wrec.T, wrec.T.len * i / 96); i ? x.lineTo(X(p.x), Y(p.y)) : x.moveTo(X(p.x), Y(p.y)); } x.stroke(); }
    const bw = Math.max(4, mw * k), bh = Math.max(4, mh * k);
    x.strokeStyle = 'rgba(240,240,230,.8)'; x.strokeRect(X(mw / 2) - bw / 2, Y(mh / 2) - bh / 2, bw, bh);
    /* the sweep */
    x.strokeStyle = 'rgba(120,255,170,.55)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(X(pic.x), Y(pic.y));
    x.lineTo(X(pic.x) + Math.sin(pic.az) * half * 1.5 * k, Y(pic.y) - Math.cos(pic.az) * half * 1.5 * k); x.stroke(); x.lineWidth = 1;
    /* the aircraft itself */
    x.fillStyle = '#9fc6ff'; x.beginPath(); x.arc(X(pic.x), Y(pic.y), 3.5, 0, TAU); x.fill();
    /* the plots, fading over three turns */
    const per = pic.period || 10;
    for (const p of pic.plots) { const a = Math.max(0, 1 - (pic.t - p.t) / (3 * per)); x.fillStyle = 'rgba(125,255,176,' + (.25 + .75 * a).toFixed(2) + ')'; x.fillRect(X(p.x) - 1.5, Y(p.y) - 1.5, 3, 3); }
    /* (7.102) a console's own sector, shaded */
    if (o.sector) { x.fillStyle = 'rgba(120,255,170,.07)'; x.beginPath(); x.moveTo(X(pic.x), Y(pic.y)); x.arc(X(pic.x), Y(pic.y), half * 1.5 * k, o.sector[0] - PI / 2, o.sector[1] - PI / 2); x.closePath(); x.fill(); }
    /* the tracks: the crew's picture when they are at work (their numbers and identities), else the set's own */
    const crew = wrec && sim.aewCrew ? sim.aewCrew(wrec.id) : null;
    if (crew && crew.tracks) {
      for (const T of crew.tracks) {
        const tx = X(T.x), ty = Y(T.y);
        symbol(x, tx, ty, T.noticed ? T.id || 'pending' : null, 5);
        x.strokeStyle = IDC[T.id || 'pending'] || IDC.pending; x.globalAlpha = .8;
        x.beginPath(); x.moveTo(tx, ty); x.lineTo(X(T.x + T.vx * 60), Y(T.y + T.vy * 60)); x.stroke(); x.globalAlpha = 1;
        if (!o.quiet || T.noticed) { x.fillStyle = IDC[T.id || 'pending'] || IDC.pending; x.fillText(String(T.tn), tx + 7, ty + 3); }
        if (o.hooked != null && T.tn === o.hooked) { x.strokeStyle = '#ffffff'; x.setLineDash([3, 3]); x.beginPath(); x.arc(tx, ty, 11, 0, TAU); x.stroke(); x.setLineDash([]); }
      }
    } else {
      x.strokeStyle = '#ffcf6a'; x.fillStyle = '#ffcf6a';
      for (const T of pic.tracks) {
        const tx = X(T.x), ty = Y(T.y);
        x.globalAlpha = T.state === 'firm' ? 1 : .55;
        x.strokeRect(tx - 3, ty - 3, 6, 6);
        x.beginPath(); x.moveTo(tx, ty); x.lineTo(X(T.x + T.vx * 60), Y(T.y + T.vy * 60)); x.stroke();
        const hz = T.z != null ? Math.max(0, Math.round((T.z - (pic.ground || 0)) / 100)) : null;
        x.fillText('T' + T.n + (hz != null ? ' ' + String(hz).padStart(2, '0') : ''), tx + 5, ty + 3);
      }
      x.globalAlpha = 1;
    }
    /* the truth, for teaching */
    if (o.truth && sim.radarTruth) {
      for (const v of sim.radarTruth(set.id)) {
        const tx = X(v.x), ty = Y(v.y);
        x.strokeStyle = v.det ? 'rgba(110,230,120,.95)' : 'rgba(255,90,80,.95)';
        x.beginPath(); x.arc(tx, ty, 6, 0, TAU); x.stroke();
        if (!v.det && v.cause) { x.fillStyle = 'rgba(255,120,110,.95)'; x.fillText(CAUSE[v.cause] || '?', tx + 7, ty - 12); }
      }
    }
    /* the head line */
    if (o.plain) return;
    x.fillStyle = '#bfe9cc';
    const psi = pic.psi != null ? Math.round(pic.psi * 180 / PI) : 0;
    x.fillText((pic.label || 'airborne radar').toUpperCase(), 10, 8);
    x.fillText('HDG ' + String(psi).padStart(3, '0') + '  ' + Math.round(pic.z) + ' M  ' + (wrec && wrec.p.fuel != null ? Math.round(wrec.p.fuel) + ' KG FUEL' : ''), 10, 24);
    x.fillText(S[0] + '   TRACKS ' + (crew ? crew.tracks.length : pic.tracks.length) + (o.truth ? '   TRUTH: TEACHING ONLY' : ''), 10, h - 20);
  }

  /* ---- (7.102) the headset: the intercom spoken as it is said ------------------------------------------------------ */

  /* Each new line of the aircraft's intercom, once it has been said in the battle, spoken in the voice of the man who said
     it (his person's id keys his voice: radio-voice.js voiceFor), through a headset (its intercom channel: wider and
     cleaner than a radio net, no squelch). On the game's own audio (game.js enableAudio), as the radio panel's speaker is.
     (In the hold 7.285) The man himself goes with each line (from: his unit), and how urgent it is: the live voice
     (voice-live.js lineOf) finds him by him, his own voice and tongue, his heart and composure, the boom at his lips in
     the hold's propeller drone and his voice raised over it. Without him it made each line a stranger's, on a handset in
     a quiet street. */
  const HS      = { on: false, speaker: null, heard: -1, sim: null };
  function headsetSpeaker()      {
    if (typeof audioOn !== 'undefined' && !audioOn) return null;   // (In the hull 7.286) the player has the sound off
    if (HS.speaker) return HS.speaker;
    const R = (root       ).CinderRadioVoice, en = (root       ).enableAudio;
    if (!R || typeof en !== 'function') return null;
    /* (In the hull 7.286) the game's sound is game.js's own `audio`, a variable of the page's script, not a property of
       the window: window.audio is the sound button (a page's elements are the window's properties by their ids), which
       has no AudioContext, so the headset never made its speaker and was silent from 7.102 until now */
    en(); const A = typeof audio !== 'undefined' ? audio : null; if (!A || !A.ac) return null;
    const bus = A.ac.createGain(); bus.gain.value = 1; bus.connect(A.ac.destination);
    HS.speaker = new R.Speaker(A.ac, bus, { volume: .9 });
    HS.speaker.ear = true;   // (In the hull 7.286) in his headset: made before the world's shouts (voice-worker.js)
    if ((root       ).CinderVoiceBank && (root       ).CinderVoiceBank.load) (root       ).CinderVoiceBank.load(A.ac);
    return HS.speaker;
  }
  function headsetPump(sim     )       {
    if (!sim || !sim.aewCrew) return;
    const set = setOf(sim), wrec = set && (sim.aew || []).find((q     ) => q.set === set), crew = wrec ? sim.aewCrew(wrec.id) : null;
    if (!crew) return;
    if (HS.sim !== sim) { HS.sim = sim; HS.heard = crew.log.length ? crew.log[crew.log.length - 1].id : -1; }
    for (const r of crew.log) {
      if (r.id <= HS.heard || r.time > sim.time) continue;
      HS.heard = r.id;
      if (HS.on) { const sp = headsetSpeaker(); if (sp) sp.say(r.text, { id: r.voiceId, from: r.from, priority: r.priority, quality: 1, channel: 'intercom', stress: r.stress || 0, maxWait: 10 }); }
    }
  }
  function headset(on          )          {
    HS.on = on == null ? !HS.on : !!on;
    if (!HS.on && HS.speaker) HS.speaker.stop();
    return HS.on;
  }
  /* the last lines of the intercom, under the glass */
  function transcript(sim     , n        )         {
    const set = setOf(sim), wrec = set && (sim.aew || []).find((q     ) => q.set === set), crew = wrec && sim.aewCrew ? sim.aewCrew(wrec.id) : null;
    if (!crew) return '';
    const said = crew.log.filter((r     ) => r.time <= sim.time).slice(-n);
    const esc = (t        ) => t.replace(/[&<>]/g, (c        ) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }       )[c]);
    return said.map((r     ) => '<div style="margin:1px 0' + (sim.time - r.time < r.seconds ? ';color:#fff' : '') + '"><b style="color:#9fd0b8">' + esc(r.fromCall) + '</b> ' + esc(r.text) + '</div>').join('');
  }

  function paint()       {
    if (!cv) return;
    const x = cv.getContext('2d'); if (!x) return;
    const sim = simOf();
    draw(x, cv.width, cv.height, sim, { scale, truth });
    if (lines) lines.innerHTML = transcript(sim, 6);
  }
  /* the headset is heard whether or not the card is open (the cabin uses it too) */
  setInterval(() => { try { headsetPump(simOf()); } catch (e) { } }, 200);
  function open()       {
    if (!el) {
      el = document.createElement('div');
      el.id = 'aewScope';
      el.style.cssText = 'position:fixed;right:12px;top:64px;z-index:60;background:#0c1712;border:1px solid #2c4a3a;border-radius:4px;padding:6px;box-shadow:0 2px 10px rgba(0,0,0,.4);font:11px ui-monospace,Consolas,monospace;color:#bfe9cc';
      el.innerHTML = '<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:5px">' +
        SCALES.map((s, i) => '<button data-s="' + i + '" class="aews">' + s[0] + '</button>').join('') +
        '<button data-a="truth" class="aews" title="Teaching only: where everything truly is, and why the set lost what it lost">TRUTH</button>' +
        '<button data-a="headset" class="aews" title="Hear the crew\'s intercom, each man in his own voice">HEADSET</button>' +
        '<button data-a="aboard" class="aews" title="Go aboard: walk the cabin among the crew (aew-cabin.ts)">ABOARD</button>' +
        '<button data-a="shut" class="aews" title="Close (F9)">CLOSE</button></div>';
      cv = document.createElement('canvas'); cv.width = 480; cv.height = 480; cv.style.cssText = 'display:block;width:480px;height:480px';
      el.appendChild(cv);
      lines = document.createElement('div'); lines.style.cssText = 'width:480px;min-height:84px;max-height:110px;overflow:hidden;margin-top:5px;font:10.5px/1.35 ui-monospace,Consolas,monospace;color:#bfe9cc';
      el.appendChild(lines);
      for (const b of el.querySelectorAll('button')       ) b.style.cssText = 'background:#14261d;color:#bfe9cc;border:1px solid #2c4a3a;border-radius:3px;padding:2px 6px;cursor:pointer;font:inherit';
      el.addEventListener('click', (e     ) => {
        const b = e.target && e.target.closest && e.target.closest('button'); if (!b) return;
        if (b.dataset.s != null) scale = +b.dataset.s;
        else if (b.dataset.a === 'truth') truth = !truth;
        else if (b.dataset.a === 'headset') { const on = headset(); b.style.background = on ? '#2e6b4c' : '#14261d'; }
        else if (b.dataset.a === 'shut') { shut(); return; }
        else if (b.dataset.a === 'aboard') { const C = (root       ).CinderAEWCabin; if (C) C.open(); return; }
        paint();
      });
      document.body.appendChild(el);
    }
    el.style.display = 'block';
    paint();
    if (!timer) timer = setInterval(paint, 250);
  }
  function shut()       { if (el) el.style.display = 'none'; if (timer) { clearInterval(timer); timer = 0; } }
  root.addEventListener('keydown', (e               ) => {
    if (e.code !== 'F9' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    if (el && el.style.display !== 'none') shut(); else open();
  });

  root.CinderAEWScope = { draw, open, shut, CAUSE, SCALES, symbol, IDC, headset, headsetPump, transcript, setOf };
})(typeof globalThis !== 'undefined' ? globalThis : this);

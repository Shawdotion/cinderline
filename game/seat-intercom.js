/* GENERATED from src/seat-intercom.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* seat-intercom.ts (In the hull 7.286): a fighting vehicle's intercom, heard in the seat the view is in.

   Looking from a vehicle (pov.js, I with it selected: its commander's hatch, its gunner's sight, its driver's seat) the
   view is a crewman's, and the earphones in his helmet are on his crew's intercom (crew-intercom.js: the fire command and
   its answers, the word to move out). Before this edition those words were in the vehicle's log and said nowhere.

   Each line, once the battle has said it, is spoken in the voice of the man who said it: the line goes with him (from:
   his soldier), and the live voice finds the rest by him (voice-live.js lineOf): his voice and tongue, his heart and
   composure, his own microphone (a crewman's helmet's boom, or a padded helmet's throat microphone), the hull's own
   noise round him from its engine and tracks as they are (vehicle-voice.js inside) and his voice raised over what
   reaches his ear. On the game's own audio, as the radar's headset is (aew-scope.js).

   From behind the vehicle (the chase view) nothing: the intercom is in the crew's helmets, not in the air. Coming into a
   seat starts at the log's end, never its backlog; a line the battle said longer ago than SI.maxWait (a pause, a slow
   page) is let go, since the drill has moved on past it. Nothing here touches the simulation.

   (Off his ears 7.291) His helmet: his ear protection's key in the seat (5, or where the player has it: key-slots.ts) has the man there take it off, or put it on (crew-intercom.ts
   playerHelmet: his hands' act, headset.ts). What the seat hears on the intercom and on his vehicle's net (comms-ui.ts)
   goes through his helmet's earphones (SI.earIn): on his head, straight to his ears; off it, from his lap, thin and faint,
   and in a closed hull back off its walls (headset.ts HS.leakOf). The view leaving his seat gives him his own call again:
   he puts it back on. */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;
  const SEATS                         = { commander: 'Commander', gunner: 'Gunner', driver: 'Driver' };
  const SI      = root.CinderSeatIntercom = { on: true, every: 100, maxWait: 4, keepAhead: 20, vid: null, sim: null, heard: -1, speaker: null,
    ahead: new Map             (), stats: { lines: 0, said: 0, stale: 0, refused: 0, seats: 0, ahead: 0, madeAhead: 0, aheadLost: 0 } };

  /* its own speaker on the game's audio (game.js enableAudio and its `audio`: a variable of the page's script, not the
     window's audio, which is the sound button by its id), as the radar's headset has */
  function speaker()      {
    if (typeof audioOn !== 'undefined' && !audioOn) return null;   // the player has switched the sound off
    if (SI.speaker) return SI.speaker;
    const R = root.CinderRadioVoice, en = root.enableAudio;
    if (!R || typeof en !== 'function') return null;
    en(); const A = typeof audio !== 'undefined' ? audio : null; if (!A || !A.ac) return null;
    const bus = A.ac.createGain(); bus.gain.value = 1; bus.connect(SI.earIn(A.ac));
    SI.speaker = new R.Speaker(A.ac, bus, { volume: .9 });
    SI.speaker.ear = true;   // in his earphones: made before the world's shouts (voice-worker.js)
    return SI.speaker;
  }
  /* The seat the view is in: its vehicle and station, when the vehicle's crew have an intercom; else null. */
  SI.seat = function (s     )      {
    const GL = root.CinderGL, POV = GL && GL.pov, t = POV && POV.target, CIx = root.CinderCrewIntercom;
    if (!s || !t || !t.vehicle || !SEATS[POV.mode] || !CIx || !CIx.hasIntercom(s, t)) return null;
    return { v: t, station: SEATS[POV.mode] };
  };
  /* (Off his ears 7.291) the man in the seat the view is in (crewmen.ts: his station's crewman), or null */
  SI.man = function (s     )      {
    const seat = SI.seat(s); if (!seat || !s.stationCrew || !s.unitById) return null;
    const c = s.stationCrew(seat.v, seat.station);
    return c && c.unitId != null ? s.unitById(c.unitId) || null : null;
  };
  const HSM = () => { const SIM = root.CinderSim; return SIM && SIM.Simulation ? SIM.Simulation.headsetModel : null; };
  const offOf = (s     , u     ) => { const S = root.CinderSim.Simulation; return !!(u && u.helm && S.headsetOff && S.headsetOff(u, s.time)); };
  /* ---- his helmet's earphones ------------------------------------------------------------------------------------------
     One junction on the game's audio, which the seat's intercom and the net's voice (comms-ui.ts) go into. On his head:
     straight on (dry). Off it: the leak (HS.leakOf): the pair, +3 dB; the high-pass k^2 V / (4 pi r) to f0, made as an IIR
     filter, the analogue s^2 / (s + w0)^2 taken through the bilinear transform (warped to be exact at 2 kHz, in the
     middle of the voice), which holds for any f0, even one above the page's Nyquist (a padded helmet's earphone's is
     23.7 kHz: the page's own high-pass, warped to be exact at its corner there, would be 60 dB under the law from 125 Hz
     to 3 kHz; this is within 0.1 dB of it there, 1.4 dB at 8 kHz); and in a closed hull the diffuse
     field, its energy 16 pi r^2 / R of the direct's: a decaying noise, each ear its own (a diffuse field's two ears do not
     agree), to Sabine's T60. Out of a seat, or with no intercom, the junction is straight on and changes nothing. */
  const EP      = SI.ep = { ac: null, inp: null, dry: null, leak: null, tail: null, key: '', off: false, f0: 0, wet: 0, stats: { flips: 0, built: 0 } };
  SI.earIn = function (ac     )      {
    if (EP.ac === ac && EP.inp) return EP.inp;
    EP.ac = ac; EP.key = ''; EP.tail = null; EP.off = false;
    EP.inp = ac.createGain(); EP.dry = ac.createGain(); EP.leak = ac.createGain(); EP.leak.gain.value = 0;
    EP.inp.connect(EP.dry); EP.dry.connect(ac.destination); EP.inp.connect(EP.leak);
    return EP.inp;
  };
  /* the hull's diffuse field: noise dying away in T60, its energy one, smoothed a little (the hull's padding and the men in
     it take more of the highs, EST), a few ms after the direct sound (its first walls) */
  function hullIR(ac     , t60        )      {
    const fs = ac.sampleRate, n = Math.max(16, Math.round(fs * t60)), pre = Math.round(fs * .002), buf = ac.createBuffer(2, n + pre, fs);
    let seed = 0x2f6b1d;
    const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296 * 2 - 1; };
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch), k = 6.91 / (t60 * fs), a = Math.exp(-2 * Math.PI * 5000 / fs);
      let e = 0, lp = 0;
      for (let i = 0; i < n; i++) { lp = (1 - a) * rnd() + a * lp; const v = lp * Math.exp(-k * i); d[pre + i] = v; e += v * v; }
      const g = 1 / Math.sqrt(e || 1); for (let i = pre; i < n + pre; i++) d[i] *= g;
    }
    return buf;
  }
  /* the leak's nodes on any audio context (the game's, or an offline one to measure it by): into the first, out into out */
  SI.leakNodes = function (ac     , kind        , inside         , out     )      {
    const HS = HSM(); if (!HS || !HS.leakOf) return null;
    const L = HS.leakOf(kind, inside), fs = ac.sampleRate, fm = 2000, K = 2 * Math.PI * fm / Math.tan(Math.PI * fm / fs), w0 = 2 * Math.PI * L.f0;
    const a = K + w0, b = w0 - K, g = (K * K) / (a * a);
    const pair = ac.createGain(); pair.gain.value = L.pair;
    const hp = ac.createIIRFilter([g, -2 * g, g], [1, 2 * b / a, (b * b) / (a * a)]);
    pair.connect(hp); hp.connect(out);
    const nodes = [pair, hp];
    if (L.wet > 0) {
      const cv = ac.createConvolver(); cv.normalize = false; cv.buffer = hullIR(ac, L.t60);
      const wg = ac.createGain(); wg.gain.value = Math.sqrt(L.wet);
      hp.connect(cv); cv.connect(wg); wg.connect(out); nodes.push(cv, wg);
    }
    return { inp: pair, nodes, L };
  };
  function leakChain(kind        , inside         )       {
    const ac = EP.ac; if (!ac) return;
    const key = kind + '|' + (inside ? 1 : 0) + '|' + ac.sampleRate; if (EP.key === key) return;
    try { EP.leak.disconnect(); } catch (e) { }
    if (EP.tail) for (const n of EP.tail) { try { n.disconnect(); } catch (e) { } }
    const N = SI.leakNodes(ac, kind, inside, ac.destination); if (!N) return;
    EP.key = key; EP.stats.built++;
    EP.leak.connect(N.inp); EP.tail = N.nodes;
    EP.f0 = N.L.f0; EP.wet = N.L.wet; EP.inside = inside; EP.kind = kind;
  }
  /* a closed hull round his ears: a gunner's, a driver's, a commander's buttoned up (his head out of his hatch, the hull's
     field is under him) */
  const insideOf = (seat     ) => !(seat.station === 'Commander' && !(root.CinderGL && root.CinderGL.pov && root.CinderGL.pov.look && root.CinderGL.pov.look.buttoned));
  function earphones(s     , seat     , u     )       {
    const off = !!seat && offOf(s, u);
    if (!EP.ac) { EP.off = off; return; }
    if (off) leakChain(u.headgear, insideOf(seat));
    if (off === EP.off) return;
    const t = EP.ac.currentTime;
    EP.dry.gain.setTargetAtTime(off ? 0 : 1, t, .06); EP.leak.gain.setTargetAtTime(off ? 1 : 0, t, .06);
    EP.off = off; EP.stats.flips++;
  }
  /* the view leaving a man's seat: his own call again (he wears it) */
  let lastMan      = null;
  function given(s     , u     )       {
    if (lastMan && lastMan !== u && s && s.playerHelmet) s.playerHelmet(lastMan, 'own');
    lastMan = u || null;
  }
  /* the key it is on: his ear protection's, on his feet or in a seat */
  const earKey = () => (root.CinderKeySlots && root.CinderKeySlots.keyOf('ears')) || '5';
  /* the line over the view (pov.ts): his helmet, and its key */
  SI.helmLine = function (s     )      {
    const u = s ? SI.man(s) : null, HS = HSM(); if (!u || !HS || !HS.earphoned || !HS.earphoned[u.headgear]) return null;
    const h = u.hands, c = s.stationCrew(SI.seat(s).v, SI.seat(s).station), ask = c && c.hs && c.hs.ask;
    if (h && (h.act === 'doff' || h.act === 'don')) return { t: (u.intent || 'His helmet') + '…   ' + earKey() + ': leave it', c: '#d8c08a' };
    if (ask) return { t: (ask.off ? 'He will take his helmet off' : 'He will put his helmet on') + ' when his hands are free   ' + earKey() + ': leave it', c: '#d8c08a' };
    return offOf(s, u) ? { t: 'His helmet off, in his lap: its earphones faint from there   ' + earKey() + ': put it on', c: '#d8c08a' } : { t: 'His helmet on   ' + earKey() + ': take it off', c: '#a9b8b0' };
  };
  addEventListener('keydown', (e     ) => {
    if (e.code !== 'Digit' + earKey() && e.code !== 'Numpad' + earKey() || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    if (e.target && e.target.matches && e.target.matches('input,select,textarea')) return;
    const s = typeof sim !== 'undefined' ? sim : null, u = s ? SI.man(s) : null;
    if (!u || !s.playerHelmet) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.repeat) return;
    const r = s.playerHelmet(u, 'toggle'), P = root.CinderPOV;
    if (P && P.say && r && r.words) P.say(r.words.charAt(0).toUpperCase() + r.words.slice(1) + '.');
  }, true);

  /* Made ahead. The live voice takes a second or two to make a line (the model, then the radio chain), and words heard
     that late are heard after what they were for: FIRE after the shot. But the battle knows most lines before their words
     begin: a call waiting for its man (v.ic.q), his switch going down (v.ic.cur: the words begin when it is down), and
     the answer a man is to give when the words he answers end (v.ic.next: every call of the fire command after the
     first). Each is made as soon as the battle knows it, as the man would say it then (VL.lineOf: his voice, his moment,
     his effort over his hull as it is), and played as made when its words begin. One never said (what it was for has
     gone) is let go after SI.keepAhead seconds. */
  /* A drilled call on the intercom, as the battle has it said (crew-intercom.js): his breath is taken before his switch
     goes down, so nothing of it is on the intercom (lead off), and his words take the battle's time for them (secs, its
     secsOf: the record's own seconds once said). */
  SI.keyed = (text        , secs         ) => {
    const IC = root.CinderCrewIntercom;
    return { breathe: true, lead: false, secs: secs || (IC && IC.secsOf ? IC.secsOf(text) : 0) };
  };
  function ahead(s     , v     , from        , text        , rank        )       {
    const VL = root.CinderVoiceLive; if (!VL || !VL.ready || !VL.lineOf || !VL.render || !from || !text) return;
    const c = s.stationCrew ? s.stationCrew(v, from) : null, u = c && c.unitId != null && s.unitById ? s.unitById(c.unitId) : null;
    if (!u || u.mounted !== v.id) return;
    const key = u.id + '|' + text; if (SI.ahead.has(key)) return;
    const line = VL.lineOf(s, text, { id: (u.person && u.person.id) || 'crew:' + v.id + ':' + from, from: u.id, priority: rank || 'routine', quality: 1, channel: 'intercom' });
    const job = VL.render(line.text, line.voice, line.m, { seed: 0, rank: line.rank, ...SI.keyed(text), radio: line.radio, ear: true, by: Date.now() + 1000 * (SI.maxWait + 6) });
    const A      = { line, job, rank: rank || 'routine', t: s.time, failed: false };
    job.catch(() => { A.failed = true; });   // dropped unmade (its time gone) or failed: said as it comes, if it does
    SI.ahead.set(key, A); SI.stats.ahead++;
  }
  function letGo(all         , t        )       {
    const VL = root.CinderVoiceLive;
    for (const [k, A] of SI.ahead) if (all || t - A.t > SI.keepAhead) { SI.ahead.delete(k); SI.stats.aheadLost++; if (VL && VL.drop) VL.drop(A.job); }
  }
  SI.pump = function (s     )       {
    if (!SI.on || !s) return;
    const seat = SI.seat(s), man = seat ? SI.man(s) : null;
    given(s, man); earphones(s, seat, man);
    if (!seat) { if (SI.vid != null) { SI.vid = null; letGo(true, 0); if (SI.speaker) SI.speaker.stop(); } return; }
    const v = seat.v, ic = v.ic, log = (ic && ic.log) || [];
    if (SI.vid !== v.id || SI.sim !== s) {
      SI.vid = v.id; SI.sim = s; SI.heard = log.length ? log[log.length - 1].id : -1; SI.stats.seats++;
      letGo(true, 0); if (SI.speaker) SI.speaker.stop();
    }
    if (ic && speaker()) {
      if (ic.cur && ic.cur.q) ahead(s, v, ic.cur.q.from, ic.cur.q.text, ic.cur.q.rank);
      for (const q of ic.q) if (q.after <= s.time + 1) ahead(s, v, q.from, q.text, q.rank);
      if (ic.next) ahead(s, v, ic.next.from, ic.next.text, 'priority');
    }
    for (const r of log) {
      if (r.id <= SI.heard || r.time > s.time) continue;
      SI.heard = r.id; SI.stats.lines++;
      const key = r.from + '|' + r.text, A0 = SI.ahead.get(key), A = A0 && !A0.failed && A0.rank === (r.priority || 'routine') ? A0 : null;
      if (A0) SI.ahead.delete(key);
      if (s.time - r.time > SI.maxWait) { SI.stats.stale++; continue; }
      const sp = speaker(); if (!sp) continue;
      const ok = sp.say(r.text, { id: r.voiceId, from: r.from, priority: r.priority || 'routine', quality: 1, channel: 'intercom', maxWait: SI.maxWait,
        ...SI.keyed(r.text, r.seconds), line: A ? A.line : undefined, job: A ? A.job : undefined });
      if (ok) { SI.stats.said++; if (A) SI.stats.madeAhead++; } else SI.stats.refused++;
    }
    letGo(false, s.time);
  };
  setInterval(() => { try { SI.pump(typeof sim !== 'undefined' ? sim : null); } catch (e) { } }, SI.every);
})(typeof window !== 'undefined' ? window : globalThis);

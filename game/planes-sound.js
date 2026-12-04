/* GENERATED from src/planes-sound.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* planes-sound.ts (Ears 7.161): the 172 heard from its left seat.

     THE ENGINE    the aeroplane's own voice is the battle's (vehicle-voice.ts): its O-360 by its firing at the battle's
                   revs, its propeller's tones by Gutin's law from the blades' own thrust and torque (sound-air.ts), heard
                   wherever the ear is: from the chase camera through the air, from the seat through the cabin's walls.
     THE CABIN     the seat is an ear inside a hull (the soundscape's, as the Stork's cabin of 7.105): the battle's sounds
                   and the 172's own engine come through its walls, which take off what their mass lets through. A wall
                   of m kg a square metre lets a sound of f Hz through as the mass law has it, TL = 20 log10(m f) - 47 dB
                   (field incidence); the cabin's windows (Plexiglas, 7.6 kg/m2), its skin and lining (2.8) and its
                   firewall (9) together, each by its area, at 500 Hz, the middle of what the ear weighs most: 17 dB. Low
                   tones come through nearly whole (a skin of 2.8 kg/m2 stops nothing at the 80 Hz of the blades), which
                   is why a propeller's cabin drones. The air over the skin is the cabin's rush, rising as the airspeed
                   to the fifth (the boundary layer's law, EST 80 dB at 60 m/s). The pilot wears his headset: its cups
                   (gunaudio.js CUPS) take 10 dB off at the bottom and more than 30 at the top.
     ITS OWN       what the cabin makes itself, in the cabin's air under the cups, each from the aeroplane's own state
                   (planes-engine.ts):
                     the dual warning unit on the cabin's speaker (the 1980 172RG's handbook, section 7: the stall vane's
                     continuous tone and the gear's intermittent one, an electronic tone through a small speaker);
                     the gear's hydraulic power pack while its pump runs; the flap motor while the flaps move;
                     the master's relay as it closes;
                     the tyres rolling (by the ground speed) and their chirp as a wheel takes the ground fast.
                   Through the headset's own speakers, not under the cups: the radio's squelch opening and closing as a
                   call comes and goes (planes-radios.ts), its carrier's hiss between (the words are not spoken yet).
   The levels marked EST are figures of the aeroplane, not the battle's laws; each is said in decibels at the ear and set
   by the soundscape's one reference (HULL.ref: 100 dB SPL at a gain of 0.25).

   Page only, but for the arithmetic, which the edition's test reads. */
(function (root     ) {
  'use strict';
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);

  /* ---- the arithmetic ---- */
  /* the mass law: a single panel of m kg/m2 against a sound of f Hz arriving from all sides (field incidence), dB, never
     less than nothing (below the panels' own resonances their stiffness rules; held at 0 here, EST) */
  const massLaw = (m        , f        ) => Math.max(0, 20 * Math.log10(m * f) - 47);
  /* the cabin's walls (m2, kg/m2; EST from the 172's drawing and its materials: quarter-inch acrylic windows, 0.025 in
     aluminium skin with its lining, the stainless firewall with its blanket) */
  const CAB = {
    walls: [{ name: 'windows', S: 2.46, m: 7.6 }, { name: 'skin and lining', S: 9.3, m: 2.8 }, { name: 'firewall', S: 0.8, m: 9.0 }],
    f: 500, rush: { db: 80, v0: 60, lo: 150, hi: 2500 },
  };
  /* what the walls together let through at f: each wall's share of the sound by its area, summed as energy. (Failures
     7.184) An opening in them (m2: a door standing open) lets its share through whole. */
  function hullLoss(f         , open         )         {
    let S = 0, t = 0;
    for (const w of CAB.walls) { S += w.S; t += w.S * Math.pow(10, -massLaw(w.m, f || CAB.f) / 10); }
    const o = open && open > 0 ? open : 0;
    return -10 * Math.log10((t + o) / (S + o));
  }
  /* the cabin's own voices (dB SPL at the ear, EST) and their frequencies (Hz) */
  const OWN = {
    warn: { db: 88, stall: 2600, gear: 1100, gate: 2, lo: 450, hi: 5000 },
    pump: { db: 72, hum: 120, whine: 1650 }, flap: { db: 70, hum: 85, whine: 940 },
    relay: { db: 74 }, tyres: { db: 66, v0: 20 }, chirp: { db: 86 }, squelch: { db: 72, hiss: 58 },
    /* (On the beam) a station's ident through the headset, its 1020 Hz keyed in Morse (navaids.ts), EST a little over the
       carrier's hiss */
    ident: { db: 64, f: 1020 },
    /* (Beeps 7.260) an ELT on 121.5 (beeps.js eltStep: the battle's G-switch): its sweep (Hz) and sweeps a second, as
       ICAO has it, and its level at the ear through the headset (EST, as loud as a call) */
    elt: { f: [1600, 400], rate: 3, db: 70 },
    /* (Failures 7.184) a door standing open: the stream tearing past its edge and the cabin's air rushing out of its gap,
       an edge's noise (its power as the speed to the fifth, Ffowcs Williams and Hall) by the gap's length in the stream:
       EST 92 dB at the ear at 50 m/s with a 0.1 m2 gap, as loud again as the engine through the closed walls; broadband,
       about 700 Hz */
    door: { db: 92, v0: 50, A0: 0.1, f: 700 },
  };
  const MATH = { massLaw, hullLoss, CAB, OWN };
  const PS      = root.CinderPlanesSound = { MATH };
  if (typeof module !== 'undefined') module.exports = PS;
  if (typeof document === 'undefined') return;

  /* ---- the ear in the seat: the cabin a hull (soundscape.ts listener) ---- */
  const PG = () => root.CinderPlanesPage, CK = () => root.CinderC172Cockpit;
  const H      = { id: '', loss: hullLoss(), eye: [0, 0, 0], yaw: 0, headset: true, props: [], tones: [], r0: 1, rush: Object.assign({ v: 0 }, CAB.rush) };
  {
    const C0 = CK();
    if (C0 && C0.CRAFT && !C0.CRAFT.ear) C0.CRAFT.ear = function (         ) {
      const c = this.frame ? this.frame() : null, P = PG(), r = P && P.rec;
      if (!c || !r || !c.A || !c.O) return null;
      const A = c.A, e = c.eye;
      const at = { x: c.O[0] + A[0] * e[0] + A[3] * e[1] + A[6] * e[2], y: c.O[1] + A[1] * e[0] + A[4] * e[1] + A[7] * e[2], z: c.O[2] + A[2] * e[0] + A[5] * e[1] + A[8] * e[2] };
      const F = root.CinderGL && root.CinderGL.pov && root.CinderGL.pov.free, yaw = F ? F.yaw || 0 : 0;
      H.id = r.id; H.eye = [e[0], e[1], e[2]]; H.yaw = c.yaw || 0; H.rush.v = Math.max(1, r.p.tas || 0);
      return { at, right: { x: -Math.sin(yaw), y: Math.cos(yaw) }, hull: H };
    };
  }

  /* ---- the cabin's own voices, on the battle's player: in its busIn (under the cups) and its radio bus ---- */
  const G      = { pl: null };
  const ref = () => { const S = root.CinderSoundscape, R = S && S.hullModel ? S.hullModel.ref : { db: 100, gain: 0.25 }; return R; };
  const gainOf = (db        ) => { const R = ref(); return R.gain * Math.pow(10, (db - R.db) / 20); };
  function playerNow()      { const a = typeof audio !== 'undefined' ? audio : null, on = typeof audioOn === 'undefined' || audioOn; return a && a.player && on ? a.player : null; }
  function noiseBuffer(ctx     , s        )      {
    const n = Math.round(ctx.sampleRate * s), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    let x = 12345; for (let i = 0; i < n; i++) { x = (x * 1103515245 + 12345) >>> 0; d[i] = (x / 4294967296) * 2 - 1; }
    return b;
  }
  /* (Beeps 7.260) A steady tone of f Hz as the warning unit's speaker makes it: a quarter-second of it rendered by the
     battle's one model of a beeper (renderBeep with beeps.js's speaker and a square drive), its first twenty harmonics
     measured over whole cycles in its middle, and an oscillator given that wave. The plain square where the model is
     not loaded. */
  function waveTone(ctx     , f        )      {
    const o = ctx.createOscillator(); o.frequency.value = f;
    const GA = root.CinderGunAudio, SB = root.CinderSim && root.CinderSim.Simulation, B = SB && SB.beepModel;
    try {
      if (!GA || !GA.renderBeep || !B) throw 0;
      const sr = 48000, y = GA.renderBeep({ sampleRate: sr, tr: B.transducers.speaker, drive: 'square', dur: .25, fA: f, fB: f, seed: 7 });
      const cyc = Math.floor(.1 * f), n = Math.round(cyc * sr / f), i0 = Math.round(.1 * sr), H = 20;
      const re = new Float32Array(H + 1), im = new Float32Array(H + 1);
      for (let k = 1; k <= H && k * f < sr / 2; k++) {
        let c = 0, s = 0; const w = 2 * Math.PI * k * f / sr;
        for (let i = 0; i < n; i++) { const v = y[i0 + i]; c += v * Math.cos(w * i); s += v * Math.sin(w * i); }
        re[k] = 2 * c / n; im[k] = 2 * s / n;
      }
      o.setPeriodicWave(ctx.createPeriodicWave(re, im));
    } catch (e) { o.type = 'square'; }
    o.start();
    return o;
  }
  function build(pl     )       {
    if (G.pl === pl) return;
    G.pl = pl; const ctx = pl.ctx, out = pl.busIn || pl.master, radio = pl.radioBus || pl.master;
    const tone = (type        , f        ) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.start(); return o; };
    const filt = (type        , f        , q         ) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q) b.Q.value = q; return b; };
    const amp = () => { const g = ctx.createGain(); g.gain.value = 0; return g; };
    const loop = (s        ) => { const n = ctx.createBufferSource(); n.buffer = noiseBuffer(ctx, s); n.loop = true; n.start(); return n; };
    /* the warning unit: (Beeps 7.260) its two tones as its small speaker makes them (beeps.js's speaker, gunaudio.js
       renderBeep: the square drive through the cone's resonance and band, its swing's harmonics), each a steady wave
       built from that render's own harmonics, each its own gate */
    G.stall = amp(); waveTone(ctx, OWN.warn.stall).connect(G.stall); G.stall.connect(out);
    G.gear = amp(); waveTone(ctx, OWN.warn.gear).connect(G.gear); G.gear.connect(out);
    /* the motors: a hum and the gears' whine with a little of the brushes' noise */
    const motor = (o     ) => { const g = amp(); const hp = filt('bandpass', o.whine, 6); tone('sawtooth', o.hum).connect(g); tone('triangle', o.whine).connect(hp); hp.connect(g); const n = loop(1.3), nb = filt('bandpass', o.whine * 1.4, 1.2); n.connect(nb); nb.connect(g); g.connect(out); return g; };
    G.pump = motor(OWN.pump); G.flap = motor(OWN.flap);
    /* the tyres: the rumble of the tread through the legs */
    G.roll = amp(); const rn = loop(2.1), rl = filt('lowpass', 260, 0.8); rn.connect(rl); rl.connect(G.roll); G.roll.connect(out);
    /* the squelch: noise in the voice band on the headset's own speakers */
    G.sq = amp(); const sn = loop(1.7), sb = filt('bandpass', 1300, 0.6); sn.connect(sb); sb.connect(G.sq); G.sq.connect(radio);
    G.burst = (dest     , db        , f        , q        , s        , low          ) => {
      const n = ctx.createBufferSource(); n.buffer = noiseBuffer(ctx, s + 0.05); const b = filt(low ? 'lowpass' : 'bandpass', f, q), g = ctx.createGain(), t = ctx.currentTime;
      g.gain.setValueAtTime(gainOf(db), t); g.gain.exponentialRampToValueAtTime(1e-4, t + s); n.connect(b); b.connect(g); g.connect(dest); n.start(t); n.stop(t + s + 0.05);
    };
    /* (On the beam) the ident's tone, keyed by the station heard */
    G.ident = amp(); tone('sine', OWN.ident.f).connect(G.ident); G.ident.connect(radio);
    /* (Failures) the open door's roar */
    G.door = amp(); const dn = loop(2.3), dbp = filt('bandpass', OWN.door.f, 0.45); dn.connect(dbp); dbp.connect(G.door); G.door.connect(out);
    /* (Beeps 7.260) the ELT's swept tone as the radio gives it (the receiver's audio a set's earpiece band: beeps.js
       earpiece), three sweeps rendered by the one beeper model and looped */
    G.elt = amp();
    {
      const GA = root.CinderGunAudio, SB = root.CinderSim && root.CinderSim.Simulation, B = SB && SB.beepModel, E = OWN.elt;
      if (GA && GA.renderBeep && B) {
        const sr = ctx.sampleRate, per = 1 / E.rate, one = GA.renderBeep({ sampleRate: sr, tr: B.transducers.earpiece, drive: 'square', dur: per, fA: E.f[0], fB: E.f[1], seed: 5 });
        const n = Math.round(3 * per * sr), buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0), m = Math.round(per * sr);
        for (let k = 0; k < 3; k++) for (let i = 0; i < m && k * m + i < n; i++) d[k * m + i] += one[i];
        const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(G.elt); src.start();
      }
      G.elt.connect(radio);
    }
    G.out = out; G.radio = radio;
  }
  const set = (g     , v        , tc         ) => { if (!g || !G.pl) return; try { g.gain.setTargetAtTime(v, G.pl.ctx.currentTime, tc || 0.015); } catch (e) { g.gain.value = v; } };
  function silence()       { for (const k of ['stall', 'gear', 'pump', 'flap', 'roll', 'sq', 'ident', 'door', 'elt']) set(G[k], 0, 0.03); }

  /* each picture, from the page's camera (planes-page.ts place): the cabin's voices for the aeroplane it follows, in the
     seat; silent anywhere else */
  const LAST      = { master: 0, flap: NaN, rx: null, onGround: true, vz: 0, t: 0 };
  function frame(rec     , mode        )       {
    const pl = playerNow();
    if (!pl) { if (G.pl) silence(); return; }
    build(pl);
    if (!rec || mode !== 'seat' || !rec.eng) { silence(); LAST.rx = null; return; }
    /* (Beeps 7.260) an ELT transmitting where this radio is tuned to 121.5 and listening: its own, or another aeroplane's
       the link carries (planes-radios.ts's radio model) */
    {
      const R0 = rec.radio, tuned = R0 && R0.on && R0.com ? R0.com.findIndex((c     , i        ) => Math.abs(c.act - 121.5) < .006 && R0.hear && R0.hear[i]) : -1;
      let hear = false;
      if (tuned >= 0) {
        const S0 = root.sim, M0 = S0 && S0.beeps && S0.beeps.elts, B0 = root.CinderSim && root.CinderSim.Simulation && root.CinderSim.Simulation.beepModel;
        if (M0) for (const o of S0.planes || []) { const q = M0.get(o.id); if (!q || !q.on || !o.p || !rec.p) continue;
          if (o === rec || Math.hypot(o.p.x - rec.p.x, o.p.y - rec.p.y, (o.p.z || 0) - (rec.p.z || 0)) < ((B0 && B0.elt && B0.elt.reach) || 40000)) { hear = true; break; } }
      }
      set(G.elt, hear ? gainOf(OWN.elt.db) : 0, .01);
      /* its carrier holds the squelch open: the receiver's hiss under the sweep, as on any call (below) */
      G.eltOn = hear;
    }
    const E = rec.eng, h = rec.hands, W = root.CinderWings, b = rec.b, now = performance.now() / 1000;
    const powered = !!h.master;
    /* the warning unit */
    set(G.stall, E.stall ? gainOf(OWN.warn.db) : 0);
    set(G.gear, E.horn && Math.floor(now * OWN.warn.gate * 2) % 2 === 0 ? gainOf(OWN.warn.db) : 0, 0.005);
    /* the motors */
    set(G.pump, E.pump ? gainOf(OWN.pump.db) : 0, 0.05);
    const fl = W && b ? b.ctl[W.CH.flap] : 0, fmov = Number.isFinite(LAST.flap) && Math.abs(fl - LAST.flap) > 1e-5 && powered;
    LAST.flap = fl; set(G.flap, fmov ? gainOf(OWN.flap.db) : 0, 0.05);
    /* the relay, as the master closes */
    if (powered && !LAST.master && G.burst) G.burst(G.out, OWN.relay.db, 180, 0.9, 0.06, true);
    LAST.master = powered ? 1 : 0;
    /* the tyres rolling, and a chirp as the mains take the ground fast */
    const gs = Math.hypot(rec.p.vx || 0, rec.p.vy || 0), on = !!rec.p.onGround;
    set(G.roll, on && gs > 0.5 ? gainOf(OWN.tyres.db + 20 * Math.log10(gs / OWN.tyres.v0)) : 0, 0.08);
    if (on && !LAST.onGround && gs > 15 && G.burst) { const sink = Math.max(0.2, -(LAST.vz || 0)); G.burst(G.out, OWN.chirp.db + 6 * Math.log2(sink / 1.0), 2600, 1.1, 0.16); G.burst(G.out, OWN.chirp.db - 2, 120, 0.8, 0.12, true); }
    LAST.onGround = on; LAST.vz = rec.p.vz || 0;
    /* the squelch: open as a call comes, its tail as it goes, the carrier's hiss between */
    const R = rec.radio, rx = R && R.on ? R.rx : null;
    if (rx && !LAST.rx && G.burst) G.burst(G.radio, OWN.squelch.db, 1500, 0.7, 0.10);
    if (!rx && LAST.rx && G.burst) G.burst(G.radio, OWN.squelch.db + 2, 1300, 0.6, 0.18);
    LAST.rx = rx;
    set(G.sq, rx || G.eltOn ? gainOf(OWN.squelch.hiss) : 0, 0.02);
    /* (On the beam) a NAV's volume knob pulled, or the ADF's, lets its station's ident through while it is keyed */
    const I = R && R.on ? R.ident : null, key = !!I && ((I[0] && R.nav[0] && R.nav[0].tone) || (I[1] && R.nav[1] && R.nav[1].tone) || (I[2] && R.adf && R.adf.tone));
    set(G.ident, key ? gainOf(OWN.ident.db) : 0, 0.004);
    /* (Failures 7.184) a door standing open: its gap a hole in the walls the cabin's sound comes through whole, and its roar
       (planes-instruments.ts finds the gap from the door's balance) */
    const cab = rec.ins && rec.ins.cab, gap = cab && cab.gap > 0 ? cab.gap : 0, V = Math.max(1, rec.p.tas || 0);
    H.loss = hullLoss(CAB.f, gap);
    set(G.door, gap > 1e-4 ? gainOf(OWN.door.db + 50 * Math.log10(V / OWN.door.v0) + 10 * Math.log10(gap / OWN.door.A0)) : 0, 0.1);
  }
  /* the sound's own update (soundscape.ts, vehicle-voice.ts, the Tap) runs on the page's clock, and a microphone's take
     (the gallery's) runs it with no pictures between: the seat's camera, its ear and the cabin's voices put where the
     aeroplane is first */
  {
    const U = root.updateVehicleAudio;
    if (typeof U === 'function' && !U.planes) {
      root.updateVehicleAudio = function (         ) { try { const P = PG(); if (P && P.rec && P.refresh) P.refresh(); } catch (e) { } return U.apply(this, arguments       ); };
      root.updateVehicleAudio.planes = true;
    }
  }
  Object.assign(PS, { frame, H, build, gainOf, get graph() { return G; } });
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* GENERATED from src/sounders.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* sounders.ts (Sounders aboard): what a vehicle carries that beeps, sounds, chimes or wails, on the battle's one model of a
   beeper (beeps.ts, S.beepModel). Each is a sounder of its vehicle: made when the vehicle first needs it, set where it is
   fitted (s.off, on its host, followed as it moves: beeps.ts seat), sounding for the reason it would, heard by the battle's
   men by the tone's own law and voiced by the page as the device makes it (gunaudio.js renderSounder, renderHeld).

   This file holds what every family of vehicle shares, the transducers of the vehicles' devices, and the first of them,
   the police car's siren. The families add their own devices and readers beside it (sounders-road.js, -sea, -air,
   -drones), each a reader of BEEP.readers run in the Beeps tick.

     THE TRANSDUCERS   what rings, each made in the page from the thing itself (gunaudio.js): a car's disc horns (an
                       armature striking its pole, a tone disc ringing after each blow), an air horn (valve strokes
                       through a bell's fixed resonances), a steam whistle (a jet steered by the bell's own column, which
                       it drives), a siren's driver and horn (a band-limited square into a resonant diaphragm, a ringing
                       horn and a throat past proportion), a cluster's chime (a struck bar through the dash's speaker, in
                       the cab), a flasher's relay, a drone motor driven as a speaker, a warship's gong (a dome struck by
                       its hammer), a warning receiver's pulse audio and a crew's headset tones (through the intercom and
                       the earphone).
     THE SIREN         a police car's: on while its crew have it on (police-cars.js: C.siren, killed on the approach), in
                       the mode its driver picks as he goes (EST as crews use them: the wail on the open run, the yelp
                       when slow, held up or in the last stretch in; no change of mode sooner than 3 s after the last),
                       its speaker behind the grille facing ahead (EST 10 dB quieter behind). Its figures are Code 3's
                       Banshee's (12 cycles a minute over 675 to 1700 Hz for the wail, 194 for the yelp, 833 and 1250 Hz
                       at 48 a minute for the hi-lo). Its level at a metre is the battle's own (sound-level.js
                       levels.siren). The town and the battle's men hear it as they did, by the car's own siren event
                       every 2 s (police-cars.js policeSound and sim.sound 'siren'): this sounder is its voice, not a
                       second hearing of it (tells nothing, no din of its own). EST unless cited. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation || !SIM.Simulation.beepModel) return;
  const S = SIM.Simulation, BEEP = S.beepModel, M = BEEP.math;
  const levelOf = (k        , d        ) => { const L = S.soundLevelModel && S.soundLevelModel.levels; return L && Number.isFinite(L[k]) ? L[k] : d; };

  /* ---- the vehicles' transducers (gunaudio.js renderSounder's kinds) ---- */
  Object.assign(BEEP.transducers, {
    /* disc horns: a car's pair a major third apart (EST 420 and 525 Hz, their tone discs 2.45 and 2.9 kHz); a single one
       (a motorcycle's smaller disc, brighter; a military vehicle's 24 V horn, lower) */
    carHorns: { kind: 'disc', pair: 1.25, fT: 2450, jit: .009 },
    discHorn: { kind: 'disc', fT: 2700, jit: .01 },
    /* air horns: a lorry's twin trumpets (EST a major third), a locomotive's five-chime (Nathan K5LA's chord: D#4 F#4 G#4
       B4 D#5, 311 to 622 Hz), a ship's Tyfon (EST two bells a third apart), a single trumpet (a two-tone's) */
    airHorns: { kind: 'reed', bells: [1, 1.26], tauP: .04 },
    trainHorn: { kind: 'reed', bells: [1, 1.1892, 1.3348, 1.5874, 2.0], tauP: .07 },
    tyfon: { kind: 'reed', bells: [1, 1.26], tauP: .12, Q: 30 },
    trumpet: { kind: 'reed', bells: [1], tauP: .03 },
    /* a steam chime whistle (EST three bells, a major chord) */
    steamWhistle: { kind: 'whistle', bells: [1, 1.26, 1.5] },
    /* a siren's compression driver on its horn */
    sirenDriver: { kind: 'driver' },
    /* a cluster's chime, a flasher's relay, a drone's motors, a warning receiver's audio */
    chime: { kind: 'chime', tau: .3 },
    relay: { kind: 'relay' },
    escMotor: { kind: 'motor', motors: 4, ring: 2200 },
    rwr: { kind: 'pulses' },
  });

  /* ---- the siren ---- */
  BEEP.devices.siren = {
    tr: 'sirenDriver', drive: 'square', f: 675, L1: levelOf('siren', 128), tol: [.01, .02, 1], held: true, mode: 'wail',
    modes: {
      wail: { mode: 'wail', fLo: 675, fHi: 1700, cpm: 12 },
      yelp: { mode: 'yelp', fLo: 675, fHi: 1700, cpm: 194, cycles: 4 },
      hilo: { mode: 'hilo', fA: 833, fB: 1250, cpm: 48 },
    },
    out: 'air', dir: 10, face: 0, era: ['cold', 'modern'], tells: null, din: false,
  };
  const SIREN = { slow: 8, dwell: 3 };   // m/s under which the driver yelps; s before he changes mode again (EST)

  /* ---- the transports (sim.transports): one list, and in it a convoy's lorries, a landing's craft, an extraction's
     boats. One host serves them all: a lorry the chassis drives (chassis.ts: every ground transport not departed, a body
     of its own) has its datum's own world height in t.z and its velocity in its body; a craft or a boat (no body of the
     battle) floats on the water where it is, the bottom and the water standing over it (waters.ts waterDepth: the sea, a
     river), or sits on the beach; anything else stands t.z over the ground. Gone when it has departed or is done. A craft
     keeps no velocity: the seat's own, from its place a tick before (beeps.ts seat). ---- */
  BEEP.hosts.transports = function (sim     , id     )      {
    const t = M.byIdOf(sim, 'transports').get(id);
    if (!t || t.departed || t.editorRemoved || t.state === 'GONE') return null;
    const b = t._ch, g = sim.heightAt ? sim.heightAt(t.x, t.y) || 0 : 0;
    const z = b ? (t.z || 0) : t.landingCraft || t.boat ? g + (sim.waterDepth ? sim.waterDepth(t.x, t.y) || 0 : Math.max(0, -g)) : g + (t.z || 0);
    return { x: t.x, y: t.y, z, yaw: t.angle || 0, vx: b ? b.vx : NaN, vy: b ? b.vy : NaN, vz: b ? b.vz : 0, v: t };
  };

  /* a vehicle's sounder, made the first time it is needed: on its vehicle at `off` ([ahead, to starboard, up] m: the
     battle's y runs south, so +y is the right of a vehicle heading +x) */
  function mount(sim     , key        , kind        , v     , off          )      {
    const st = M.stateOf(sim);
    let s = st.byKey.get(key);
    if (!s) { s = M.sounder(sim, key, kind, { t: 'v', id: v.id, list: 'vehicles' }); s.off = off; }
    s.team = v.team != null ? v.team : null; s.indoor = false;
    return s;
  }
  const gone = (v     ) => !v || v.editorRemoved || v.destroyed || v.hp <= 0 || v.alive === false;

  function sirenRead(sim     )       {
    const D = BEEP.devices.siren, st = M.stateOf(sim), now = sim.time;
    if (!M.fits(sim, D)) return;
    for (const v of sim.vehicles || []) {
      const C = v.police; if (!C) continue;
      const key = 'siren:v' + v.id, on = !!C.siren && !gone(v);
      let s = st.byKey.get(key);
      if (!on) { if (s && s.on) M.stop(s); continue; }
      const cls = sim.vehicleClass ? sim.vehicleClass(v) : null, half = ((cls && cls.w) || 4.8) / 2;
      s = mount(sim, key, 'siren', v, [half - .3, 0, .75]);
      /* the driver's choice of mode: the wail on the run, the yelp when slow, held up or in the last stretch in */
      const sp = Math.abs(v.speedSigned != null ? v.speedSigned : v.speedNow || 0);
      const want = sp < SIREN.slow || C.heldSince != null || C.hullSince != null ? 'yelp' : 'wail';
      if (!s.mode) { s.mode = want; s.modeAt = now; }
      else if (s.mode !== want && now - (s.modeAt || -1e9) >= SIREN.dwell) { s.mode = want; s.modeAt = now; }
      if (!s.on) M.start(sim, s, now);
    }
  }
  BEEP.readers.push({ name: 'siren', when: (sim     ) => !!(sim.vehicles && sim.vehicles.length), read: sirenRead });
  S.soundersModel = { siren: SIREN, mount, gone, levelOf };
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* GENERATED from src/sounders-drones.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* sounders-drones.ts (Sounders aboard): what a drone beeps with, on the battle's one model of a beeper (beeps.ts,
   S.beepModel). A small drone has no horn: it beeps with its motors, with a buzzer on its flight controller, and through
   the remote in its pilot's hands. Each is a sounder of the battle, set where it is (on the drone as it flies: BEEP.hosts
   .drones; where it lies; in the pilot's hands), sounding for the reason the thing itself would, heard by the battle's
   men by the tone's own law and voiced by the page as the device makes it (gunaudio.js renderSounder: a motor driven as
   a speaker, a magnetic buzzer).

     THE SPEED CONTROLLERS   a hobby drone's (an FPV's, a bomber's) speed controllers run BLHeli_S or its kin, and beep by
                             pushing short pulses of current through the standing motors, so the motors ring (gunaudio.js
                             renderMotorBeep). Their four tones are made by the firmware's own loops (BLHeli_S.asm,
                             beep_f1 to beep_f4: each cycle two current pulses and an off wait of so many 256-turn passes
                             of a four-clock loop): worked out at its 24.5 MHz clock, 837, 973, 1109 and 1223 Hz, each
                             some 0.15 s long (EST: the loop counts as read, not measured). Its start-up plays them in its
                             order: the battery in, a 200 ms wait, three rising tones 30 ms apart; then, once the flight
                             controller has booted and its signal is found, the low tone thrice over (one long low beep:
                             signal); and with the throttle seen at zero, the high tone thrice over (one long high beep:
                             armed). A controller's clock is the EFM8's own oscillator, held to 2 % (Silicon Labs, EFM8BB1
                             data sheet): each drone's tones at its own pitch and pace (beeps.ts unitOf).
     THE LOST-MODEL BEACON   a speed controller that has seen no throttle for its beacon delay beeps on its own, to be
                             found (BLHeli_S's manual: the delay 1, 2, 5 or 10 minutes or never, 10 as it comes; in its
                             code, 250 passes of a loop of 256 ten-millisecond waits, 640 s), one high tone at the beacon's
                             strength at each pass of that loop, some 2.8 s (EST from the loop). The beacon's strength is
                             80 to the beeps' 40: twice the pulse, EST 8 dB more a motor; one motor alone, so 64 dB at a
                             metre against the four motors' 62 at the start-up. Each motor's controller counts on its own
                             clock: the four begin seconds apart and drift, so a lost quad in the grass beeps from its arms
                             one after another, out of step. It beeps until its battery is spent: what was left of the
                             charge when it came down, at the electronics' draw on the ground (EST, below), hours for most.
     THE FLIGHT CONTROLLER   some FPVs carry a buzzer on the flight controller (a 12 mm active magnetic buzzer: 2.3 kHz
                             +- 0.3, 85 dB at 10 cm at 5 V, the TMB12A05's data). Betaflight sounds it (beeper.c, in 10 ms
                             steps): three of 0.2 s when the gyro has calibrated after the battery goes in; 0.3 s and a
                             short one on arming; while flying, the battery low (0.25 s on, 0.5 off: its warning cell
                             voltage, EST reached under load at 85 % of the charge used) and critical (0.5 on, 0.02 off,
                             EST at 95 %); with its control link lost in the air, the failsafe's SOS (the battle's LOST,
                             flying on as it was pointed and sinking, is Betaflight's landing failsafe); lying on the
                             ground with no link, the signal-lost beep (0.5 s on, 0.5 off) until its battery is spent. In
                             the air its own four rotors are ten decibels and more over it in its band at every range
                             (both spread alike): the sounder carries that as its mask (s.mask, dB at a metre in the ear's
                             filter round its tone), for the ear to stand it against.
     THE REMOTE              a reconnaissance quad is a camera quad flown with a DJI-type remote, which has its own
                             sounder (EST a small magnetic transducer, 2.7 kHz). Its makers' manuals say it sounds an alert
                             all through a return home, which cannot be cancelled; that it chimes as the aircraft connects
                             and as it is lost (the Phantom 4's remote: its status light's table). Its patterns here are
                             EST. In the pilot's hands, so a foe near enough who hears it learns where a man is: it tells.
                             The battle's low-battery return (drones.ts: home at 85 % of the battery's flight,
                             drone-crews.ts's reserve) is the quad's own Smart Return to Home, and the remote's alert
                             sounds through it.

   WHEN THE BATTERY GOES IN. The battery goes in last (drone-crews.ts CREW.power): plugged in as the crew decide to go, the
   take-off once the speed controllers have played their start-up and it is armed (EST 5 s for an FPV, 6 for a bomber, 20
   for a camera quad's boot), so every launch has its tones at the launch point, and a bomber back to be loaded plays them
   again as its new battery goes in. Without CREW.power (an older drone-crews.js), the tones are set a few seconds before
   the crew's preparation ends, and only a launch at its end has them.

   AGES. Drones of these kinds are of this age only (era 'modern'). The brigade's fixed-wing is catapulted from tens of
   kilometres back and flies a kilometre up: whatever it beeps is never in anyone's hearing here, and it has nothing.
   Inferred for the under-modelled: which FPVs carry a buzzer (EST 35 %, by the crew's batch: one workshop's build);
   which airframes brought down by fire keep working electronics (EST half, by the airframe); a camera quad's start-up
   chime (EST: not published). EST unless cited. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation || !SIM.Simulation.beepModel || !SIM.Simulation.beepModel.math) return;
  const S = SIM.Simulation, P = S.prototype, BEEP = S.beepModel, M = BEEP.math, DM = root.CinderDMath || Math;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const TAU = Math.PI * 2;

  /* ---- the transducers. A motor driven as a speaker (gunaudio.js renderMotorBeep): how many, the parts that ring (the
     bell's ovalling, the bell end and prop along the shaft, the arm, the rotor's torsion, the stator), the pulse
     (BLHeli's strength, the battery, the winding) and the arms' length. A 7-inch FPV's 2207-class motors; a bomber
     hexacopter's 41-class on 12 cells; a camera quad's 20-class on 4 cells. All EST but the strengths. A magnetic
     buzzer (beeps.ts's kind): its plate's resonance and sharpness, its port, its stiffening and its pull. ---- */
  const quad = { kind: 'motor', motors: 4, ring: 2400, ringQ: 18, prop: 900, arm: 650, torsion: 1600, strength: 40, V: 22, L: 30e-6, R: .08, arms: .11 };
  const hex = { kind: 'motor', motors: 6, ring: 1400, ringQ: 16, prop: 450, arm: 300, torsion: 900, strength: 40, V: 44, L: 90e-6, R: .12, arms: .52 };
  Object.assign(BEEP.transducers, {
    escQuad: quad,
    escQuadOne: Object.assign({}, quad, { motors: 1, strength: 80 }),
    escHex: hex,
    escHexOne: Object.assign({}, hex, { motors: 1, strength: 80 }),
    escDji: { kind: 'motor', motors: 4, ring: 2800, ringQ: 16, prop: 1000, arm: 800, torsion: 1900, strength: 40, V: 15.4, L: 40e-6, R: .1, arms: .17 },
    fcBuzzer: { kind: 'magnetic', f0: 2300, Q: 10, fH: 2500, QH: 2, nl: [-16, -14], h2: -12 },
    rcBuzzer: { kind: 'magnetic', f0: 2700, Q: 9, fH: 3000, QH: 1.5, nl: [-20, -18], h2: -14 },
  });

  /* ---- the patterns: Betaflight's beeper (beeper.c, its 10 ms steps) and BLHeli_S's beacon; the rest set down by the
     reader as they happen ---- */
  Object.assign(BEEP.patterns, {
    escSeq: { event: true, segs: [[0, .143]] },
    blBeacon: { period: 2.82, segs: [[0, .164]] },        // one beep_f4 a pass of its 2.56 s loop, the beep and 100 ms
    bfBatLow: { period: .75, segs: [[0, .25]] },          // {25, 50}
    bfBatCrit: { period: .52, segs: [[0, .5]] },          // {50, 2}
    bfRxLost: { period: 1, segs: [[0, .5]] },             // {50, 50}
    /* {10,10,10,10,10,40, 40,10,40,10,40,40, 10,10,10,10,10,70}: dot dot dot, dash dash dash, dot dot dot */
    bfSos: { period: 3.9, segs: [[0, .1], [.2, .1], [.4, .1], [.9, .4], [1.4, .4], [1.9, .4], [2.7, .1], [2.9, .1], [3.1, .1]] },
    fcSeq: { event: true, segs: [[0, .2]] },
    rcSeq: { event: true, segs: [[0, .12]] },
  });

  /* ---- the devices. L1 dB at a metre: the buzzer's by its data (85 at 10 cm); the motors' and the remote's EST (an FPV's
     start-up is a microwave's beep across a room: 62 dB at a metre for its four motors at strength 40; a motor at the
     beacon's 80 drives twice the pulse, EST +8 dB, alone: 64). tol: [pitch, pace, dB] for each unit (beeps.ts unitOf) ---- */
  Object.assign(BEEP.devices, {
    escTones: { tr: 'escQuad', drive: 'square', f: 837, L1: 62, tol: [.02, .02, 1.5], pat: 'escSeq', out: 'air', era: 'modern', tells: 'man', din: false },
    escTonesHex: { tr: 'escHex', drive: 'square', f: 837, L1: 66, tol: [.02, .02, 1.5], pat: 'escSeq', out: 'air', era: 'modern', tells: 'man', din: false },
    escTonesDji: { tr: 'escDji', drive: 'square', f: 1047, L1: 58, tol: [.01, .01, 1.5], pat: 'escSeq', out: 'air', era: 'modern', tells: 'man', din: false },
    escBeacon: { tr: 'escQuadOne', drive: 'square', f: 1223, L1: 64, tol: [.02, .02, 1.5], pat: 'blBeacon', out: 'air', era: 'modern', tells: null, din: false },
    escBeaconHex: { tr: 'escHexOne', drive: 'square', f: 1223, L1: 67, tol: [.02, .02, 1.5], pat: 'blBeacon', out: 'air', era: 'modern', tells: null, din: false },
    fcBuzz: { tr: 'fcBuzzer', drive: 'square', f: 2300, L1: 65, tol: [.08, .02, 2], pat: 'bfRxLost', out: 'air', era: 'modern', tells: null, din: false },
    rcAlert: { tr: 'rcBuzzer', drive: 'square', f: 2700, L1: 55, tol: [.03, .01, 1.5], pat: 'rcSeq', out: 'air', era: 'modern', tells: 'man', din: false },
  });

  const DRN      = S.droneSoundersModel = {
    on: true,
    /* BLHeli_S's tones at its clock: [Hz, s] */
    tones: { f1: [837, .143], f2: [973, .144], f3: [1109, .162], f4: [1223, .164] },
    /* its start-up from the battery in: [s, tone, how many times over]. The first three are its own waits (200 ms, 30 ms
       between); the signal's beep once the flight controller has booted and talks to it (EST 1.9 s); the armed beep once
       it has seen the throttle at zero, 100 ms and some pulses later (EST) */
    up: [[.2, 'f1', 1], [.373, 'f2', 1], [.547, 'f3', 1], [1.9, 'f1', 3], [2.629, 'f4', 3]],
    /* a camera quad's own start-up chime (EST: unpublished; heard as a short rising chime): [s, Hz, s] */
    dji: [[1.5, 1047, .09], [1.62, 1319, .09], [1.74, 1568, .14]],
    /* the flight controller's buzzer: the gyro calibrated (EST its boot and Betaflight's 1.25 s calibration), and arming
       just before the take-off (EST 0.6 s) */
    gyro: { at: 2.8, segs: [[0, .2], [.3, .2], [.6, .2]] }, arming: [[0, .3], [.35, .05]], armLead: .6,
    /* from the battery in to the take-off (s, EST): a hobby airframe's tones and its picture checked; a camera quad's boot */
    lead: { fpv: 5, drop: 6, isr: 20 },
    linkAt: 14,              // s from a camera quad's power to its remote's chime: its boot and its link (EST)
    beacon: { delay: 640 },  // s: BLHeli_S's default beacon delay, 250 passes of its 2.56 s loop
    /* the battery's flight draw over its draw lying on the ground: EST an FPV's 350 W in the air against its flight
       controller, receiver and video transmitter's 6 W; a bomber hexacopter's 900 W against 4 W */
    draw: { fpv: 58, drop: 225 },
    batLow: .85, batCrit: .95,
    buzzer: .35, intact: .5,
    /* the remote (EST): [s, Hz, s] its chime as the aircraft connects and as it is lost; its alert through a return home */
    rc: { up: [[0, 2000, .12], [.16, 2700, .16]], down: [[0, 2700, .12], [.16, 2000, .2]], rth: { period: 1.5, segs: [[0, 2700, .1], [.18, 2700, .1]] } },
    stats: { ups: 0, beacons: 0, fcFlying: 0, fcGround: 0, rc: 0, rth: 0 },
  };

  /* ---- where the drones are: the battle's list, by id, kept a step (BEEP.hosts.drones) ---- */
  const dMaps = new WeakMap();
  function droneById(sim     , id     )      {
    const L = sim.drones && sim.drones.list;
    if (!L) return null;
    let m = dMaps.get(sim);
    if (!m || m.t !== sim.time || m.L !== L) { m = { t: sim.time, L, map: new Map() }; for (const d of L) m.map.set(d.id, d); dMaps.set(sim, m); }
    return m.map.get(id) || null;
  }
  /* its pose, height and all (drone.z is over the datum, as the ground's height is); its velocity its own as it is flown
     (drone-flight.ts), or the LOST drone's straight sink (drones.ts), or nothing for one on the ground */
  BEEP.hosts.drones = function (sim     , id     )      {
    const d = droneById(sim, id);
    if (!d || d.state === 'GONE') return null;
    let vx = NaN, vy = NaN, vz = NaN;
    if (d.state === 'DOWN' || d.state === 'RELOAD') { vx = 0; vy = 0; vz = 0; }
    else if (d.state === 'LOST') { const K = S.droneModel && S.droneModel.kinds[d.kind], v = (K ? K.speed : 0) * .8; vx = DM.cos(d.heading || 0) * v; vy = DM.sin(d.heading || 0) * v; vz = -4; }
    else if (Number.isFinite(d.vx) && Number.isFinite(d.vy)) { vx = d.vx; vy = d.vy; vz = Number.isFinite(d.vz) ? d.vz : 0; }
    return { x: d.x, y: d.y, z: d.z, yaw: d.heading || 0, vx, vy, vz, d };
  };

  /* A warhead that has gone off leaves nothing to beep: its going off is noted where it happens (droneDetonate), in the
     beeps' own table, the one thing here kept of an event rather than read of a state */
  const burstOf = (sim     )           => { const st = M.stateOf(sim); return st.dronesBurst || (st.dronesBurst = new Set()); };
  const baseDetonate = P.droneDetonate;
  if (baseDetonate) P.droneDetonate = function (           d     ) {
    if (d && d.id != null) burstOf(this).add(d.id);
    return baseDetonate.apply(this, arguments       );
  };

  /* ---- the readers' helpers ---- */
  const mine = (sim     )      => { const st = M.stateOf(sim); return st.drn || (st.drn = { crews: new Map(), seen: new Map(), made: [] }); };
  const groundAt = (sim     , x        , y        )         => (sim.heightAt && sim.map ? sim.heightAt(clamp(x, 0, sim.map.w), clamp(y, 0, sim.map.h)) || 0 : 0);
  const endurance = (kind        )         => { const C = S.droneCrewModel; return (C && C.endurance && C.endurance[kind]) || (kind === 'isr' ? 1500 : kind === 'drop' ? 900 : 480); };
  const crewById = (sim     , id     )      => (sim.droneCrews ? sim.droneCrews.find((c     ) => c.id === id) || null : null);
  /* an FPV's buzzer, by its crew's batch (or by the airframe, flown from off the field) */
  const hasBuzzer = (crewId     , droneId     )          => M.hh(M.idn(crewId != null ? crewId : droneId), 2311) < DRN.buzzer;
  /* a sounder standing where it is put (a launch point, a drone in the grass): no host to follow */
  function placed(sim     , key        , kind        , at     , team     )      {
    const s = M.sounder(sim, key, kind, { t: 'place', id: key });
    s.x = at.x; s.y = at.y; s.z = groundAt(sim, at.x, at.y) + (at.h != null ? at.h : .12);
    s.team = team != null ? team : null; s.indoor = false; s.dead = false;
    return s;
  }
  /* a sequence set down, each beep at its unit's pitch: [s from t0, Hz, s]; noted for clearing once it is over */
  function play(sim     , s     , t0        , seq       )       {
    const D = BEEP.devices[s.kind], r = s.f && D.f ? s.f / D.f : 1;
    let end = t0;
    for (const [t, f, len] of seq) { s.ev.push([t0 + t, len, f * r, f * r, null, 0]); end = Math.max(end, t0 + t + len); }
    mine(sim).made.push([s.key, end]);
  }

  /* THE BATTERY GOES IN. The speed controllers' start-up at the launch point (at, t0), the flight controller's gyro and
     arming beeps on an FPV with a buzzer, the remote's chime in a camera quad's pilot's hands as the link comes up */
  function powerUp(sim     , o     )       {
    const dev = o.kind === 'drop' ? 'escTonesHex' : o.kind === 'isr' ? 'escTonesDji' : 'escTones';
    const s = placed(sim, 'escup:' + o.key, dev, o.at, o.team), ts = s.ts || 1;
    if (o.kind === 'isr') play(sim, s, o.t0, DRN.dji);
    /* the controller's own waits run on its own clock; the signal and the zero throttle come from the flight controller */
    else play(sim, s, o.t0, DRN.up.map(([t, k, n]     ) => [t < 1 ? t * ts : t, DRN.tones[k][0], DRN.tones[k][1] * n * ts]));
    DRN.stats.ups++;
    if (o.kind === 'fpv' && o.buzzer) {
      const b = placed(sim, 'fcup:' + o.key, 'fcBuzz', o.at, o.team), f = BEEP.devices.fcBuzz.f;
      b.pat = 'fcSeq';   // beeps set down as they come, not the buzzer's standing pattern
      play(sim, b, o.t0, DRN.gyro.segs.map(([t, len]     ) => [DRN.gyro.at + t, f, len]));
      if (o.launchAt != null && o.launchAt - DRN.armLead > o.t0 + DRN.gyro.at + 1) play(sim, b, o.launchAt - DRN.armLead, DRN.arming.map(([t, len]     ) => [t, f, len]));
    }
    if (o.kind === 'isr' && o.pilot) remote(sim, o.crewId, o.pilot, o.t0 + DRN.linkAt, DRN.rc.up);
  }
  /* the remote in a pilot's hands: its sounder (one to a crew, passed to whoever flies), and a sequence on it */
  function remote(sim     , crewId     , pilot     , t0        , seq              )      {
    const s = M.sounder(sim, 'rc:' + crewId, 'rcAlert', { t: 'u', id: pilot.id });
    if (s.host.id !== pilot.id) s.host = { t: 'u', id: pilot.id };
    s.x = pilot.x; s.y = pilot.y; s.z = groundAt(sim, pilot.x, pilot.y) + 1.1; s.team = pilot.team; s.dead = false;
    s.indoor = !!(sim.indoors && sim.indoors(pilot));
    if (seq) { play(sim, s, t0, seq); DRN.stats.rc++; }
    return s;
  }

  /* THE CREWS: the next airframe's battery, a few seconds before its preparation ends (or drone-crews.ts's own moment) */
  function crewsRead(sim     , my     , now        )       {
    const CREW = S.droneCrewModel;
    if (!CREW || !sim.droneCrews) return;
    const ahead = now + BEEP.every;
    for (const c of sim.droneCrews) {
      const at = c.launch || c.site;
      if (!at || c.state === 'OUT') continue;
      let q = my.crews.get(c.id);
      if (!q) { q = { prep: null, power: null }; my.crews.set(c.id, q); }
      const pilot = sim.crewPilot ? sim.crewPilot(c) : null;
      const base = { kind: c.kind, at, team: c.team, crewId: c.id, pilot, buzzer: hasBuzzer(c.id, null) };
      if (CREW.power) {
        if (c.powerAt != null && q.power !== c.powerAt) {
          q.power = c.powerAt;
          powerUp(sim, Object.assign(base, { key: c.id + ':' + c.sorties + 'p', t0: Math.max(c.powerAt, ahead - DRN.up[0][0]), launchAt: c.powerAt + (CREW.power[c.kind] || 5) }));
        }
        continue;
      }
      const p = c.prep, L = DRN.lead[c.kind] || 5;
      if (!p || !(p.until > now) || q.prep === p.until || now < p.until - L) continue;
      q.prep = p.until;
      if (c.state !== 'READY' || (sim.crewCanFly && !sim.crewCanFly(c))) continue;
      /* whether it will go up as it is ready: nothing of theirs up, wanted, not under threat, the pilot not pinned */
      const go = !c.drone && (!sim.crewWants || sim.crewWants(c)) && !(sim.crewThreatened && sim.crewThreatened(c)) && !!pilot && (pilot.suppression || 0) < (CREW.link ? CREW.link.suppression * .8 : .56);
      powerUp(sim, Object.assign(base, { key: c.id + ':' + c.sorties, t0: Math.max(ahead, p.until - L), launchAt: go ? p.until : null }));
    }
  }

  /* AN FPV'S FLIGHT CONTROLLER IN THE AIR: its battery's warnings, the failsafe's SOS; masked by its own rotors */
  function fcFlying(sim     , d     , q     , now        )       {
    const key = 'fc:' + d.id, st = M.stateOf(sim);
    let s = st.byKey.get(key), pat      = null;
    if (d.state !== 'DOWN' && d.state !== 'GONE' && d.state !== 'RELOAD') {
      const used = (now - (q.battery != null ? q.battery : d.born)) / endurance(d.kind);
      const failsafe = d.state === 'LOST' && !d.pilotLost && !d.fiber && (d.radio ? d.radio.down === 'ctl' : true);
      pat = failsafe ? 'bfSos' : used >= DRN.batCrit ? 'bfBatCrit' : used >= DRN.batLow ? 'bfBatLow' : null;
    }
    if (!pat) { if (s && s.on) M.stop(s); return; }
    if (!s) { s = M.sounder(sim, key, 'fcBuzz', { t: 'v', id: d.id, list: 'drones' }); s.off = [0, 0, .02]; DRN.stats.fcFlying++; }
    s.team = d.team; s.indoor = false;
    if (s.pat !== pat) { if (s.on) M.stop(s); s.pat = pat; }
    if (!s.on) M.start(sim, s, now);
    /* its own rotors in the ear's filter round its tone, at a metre: the drone's level (drones.ts K.noise, at a metre) as
       the din is shaped (beeps.ts bandOffset; EST that a rotor's broadband falls so) */
    const K = S.droneModel && S.droneModel.kinds[d.kind];
    s.mask = (K && K.noise ? K.noise : 88) + M.bandOffset('bg', s.f);
  }

  /* Is a downed drone out of its control link where it lies? The battle's own radio for its control link to a receiver in
     the grass (radio-net.ts), the crew's set off or its mast down; with the radio model off, out of it (EST: a receiver on
     the ground a kilometre off is under the mast's sight). A fibre still holds. */
  function rxLost(sim     , d     )          {
    if (d.fiber) return false;
    const c = d.crew ? crewById(sim, d.crew) : null;
    if (c && (c.state === 'OUT' || c.state === 'MOVING' || !c.mastUp)) return true;
    const r = sim.droneRadio ? sim.droneRadio(Object.assign({}, d, { z: groundAt(sim, d.x, d.y) + .05 })) : null;
    return r ? !(r.ctl && r.ctl.margin >= 0) : true;
  }

  /* DOWN AND IN ONE PIECE: the speed controllers' beacon, each on its own clock, until the battery is spent; an FPV's
     buzzer if its link is gone */
  function downed(sim     , d     , q     , now        )       {
    if (d.kind === 'wing' || d.kind === 'isr' || burstOf(sim).has(d.id)) return;
    /* brought down by fire: half keep working electronics (EST), by the airframe */
    if ((d.downBy != null || !(d.hp > 0)) && M.hh(M.idn(d.id), 4357) >= DRN.intact) return;
    const E = endurance(d.kind), since = q.battery != null ? q.battery : d.born;
    const left = clamp(1 - (now - since) / E, 0, 1), until = now + left * E * (DRN.draw[d.kind] || 50);
    if (!(until > now + 1)) return;
    const hexa = d.kind === 'drop', n = hexa ? 6 : 4, arm = hexa ? .52 : .11, dev = hexa ? 'escBeaconHex' : 'escBeacon';
    for (let m = 0; m < n; m++) {
      const a = (d.heading || 0) + (m + .5) / n * TAU;
      const s = placed(sim, 'bcn:' + d.id + ':' + m, dev, { x: d.x + DM.cos(a) * arm, y: d.y + DM.sin(a) * arm, h: .06 }, null);
      /* its own delay on its own clock, then its own pace */
      s.on = true; s.t0 = now + DRN.beacon.delay * (s.ts || 1); s.until = until;
    }
    DRN.stats.beacons++;
    if (d.kind === 'fpv' && hasBuzzer(d.crew, d.id) && rxLost(sim, d)) {
      const s = placed(sim, 'fcg:' + d.id, 'fcBuzz', { x: d.x, y: d.y, h: .05 }, null);
      s.pat = 'bfRxLost'; s.on = true; s.t0 = now + BEEP.every; s.until = until;
      DRN.stats.fcGround++;
    }
    q.beacon = until;
  }

  /* A CAMERA QUAD'S REMOTE through its flight: the link's coming and going, and the return home's alert while the link
     holds (a link gone is the drone's own radio, or its crew's mast down or on the move) */
  function remoteRead(sim     , d     , q     , now        )       {
    if (d.pilot == null || !sim.unitById) return;
    const pilot = sim.unitById(d.pilot);
    if (!pilot) return;
    const R = q.rc || (q.rc = { linked: true, next: 0 });
    const c = d.crew ? crewById(sim, d.crew) : null;
    const flying = d.state !== 'DOWN' && d.state !== 'GONE' && d.state !== 'RELOAD';
    const linked = flying && !(d.radio && d.radio.down) && !(c && (c.state === 'MOVING' || c.state === 'OUT' || !c.mastUp));
    const crewId = c ? c.id : d.id, ahead = now + BEEP.every;
    if (R.linked && !linked && (d.state !== 'GONE')) remote(sim, crewId, pilot, ahead, DRN.rc.down);
    else if (!R.linked && linked) remote(sim, crewId, pilot, ahead, DRN.rc.up);
    R.linked = linked;
    if (d.state === 'RTB' && linked) {
      const s = remote(sim, crewId, pilot, 0, null), H = DRN.rc.rth;
      if (!(R.next >= ahead)) { R.next = ahead; DRN.stats.rth++; }
      while (R.next < now + 2 * BEEP.every) { play(sim, s, R.next, H.segs); R.next += H.period * (s.ts || 1); }
    } else R.next = 0;
  }

  /* ---- the reader ---- */
  function dronesRead(sim     , dt        , ta        , now        )       {
    if (!DRN.on || !M.fits(sim, BEEP.devices.escTones)) return;
    const D = sim.drones, my = mine(sim);
    crewsRead(sim, my, now);
    for (const d of D.list) {
      if (d.kind === 'wing') continue;
      let q = my.seen.get(d.id);
      if (!q) { q = { battery: null, down: false, reload: null, last: now }; my.seen.set(d.id, q); }
      q.last = now;
      /* a bomber home to be loaded: its new battery goes in a few seconds before it is off again */
      if (d.state === 'RELOAD' && d.reloadAt != null && q.reload !== d.reloadAt && now >= d.reloadAt - DRN.lead.drop) {
        q.reload = d.reloadAt; q.battery = d.reloadAt;
        const c = d.crew ? crewById(sim, d.crew) : null;
        powerUp(sim, { key: d.id + ':r' + Math.round(d.reloadAt), kind: d.kind, at: c && c.launch ? c.launch : { x: d.x, y: d.y }, team: d.team, t0: Math.max(now + BEEP.every, d.reloadAt - DRN.lead.drop), launchAt: d.reloadAt });
      }
      if (d.kind === 'fpv' && hasBuzzer(d.crew, d.id)) fcFlying(sim, d, q, now);
      if (d.kind === 'isr') remoteRead(sim, d, q, now);
      if (d.state === 'DOWN' && !q.down) { q.down = true; downed(sim, d, q, now); }
    }
    /* sequences over (and nothing more set down on the same sounder), beacons whose battery is spent, and the drones long
       gone, let go (beeps.ts's follow takes the sounders off the table); a remote is its crew's for the day */
    const st = M.stateOf(sim);
    if (my.made.length) {
      my.made = my.made.filter(([key, end]     ) => {
        if (now <= end + .5) return true;
        const s = st.byKey.get(key);
        if (s && !s.key.startsWith('rc:') && !s.ev.some((g     ) => g[0] + g[1] > now)) s.dead = true;
        return false;
      });
    }
    if ((sim.time | 0) % 10 === 0) for (const [id, q] of my.seen) if (now - q.last > 60) my.seen.delete(id);
    if (st.list.length && (sim.time | 0) % 5 === 0) for (const s of st.list) if (!s.dead && s.until < now && /^(bcn|fcg):/.test(s.key)) { s.dead = true; M.stop(s); }
  }
  BEEP.readers.push({ name: 'drones', when: (sim     ) => !!(sim.drones && sim.drones.list), read: dronesRead });
})(typeof globalThis !== 'undefined' ? globalThis : this);

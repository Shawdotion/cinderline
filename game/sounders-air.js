/* GENERATED from src/sounders-air.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* sounders-air.ts (Sounders aboard): what sounds in the crews' ears in the battle's aircraft, on the battle's one model of
   a beeper (beeps.ts, S.beepModel): its helicopters (sim.rotors), its jets (sim.aircraft) and its radar aircraft on station
   (sim.aew). Every tone here is a warning or an advice made by an electronic unit and put into the crew's headsets
   through the aircraft's intercom (out 'crew'): nobody outside hears it, and the crew hear it over everything else.

     THE WARNING UNIT     (the H-60 family and the MV-22) one tone for two causes: the rotor turning slower than its band
                          and an engine out. MIL-STD-411F (aircrew station alerting, 5.3.1) gives the master warning as a
                          sweep of its fundamental from 700 to 1,700 Hz in 0.85 s, then 0.12 s off, again and again; the
                          AH-64A's engine-out warning unit sends exactly that sweep to both pilots' headsets for an engine
                          out or the rotor under its band (TM 1-1520-238-T-6), and lights the HIGH ROTOR caption over its
                          band with no tone. The H-60's is taken to be its sister's (EST). The band is the battle's own: the
                          cockpit marks the rotor's speed a warning under 95 % of its rated (cockpit.ts), so the tone comes
                          on there and goes when it is back over 96 %, and an engine out sounds from the moment it stops
                          until its crew have pulled its lever out of FLY (EST 3 to 8 s by the crew's skill: the unit stops
                          sensing an engine whose lever is not in FLY). Cut with weight on the wheels, so a start or a
                          shutdown does not sound it. The Mi-8 and the Ka-52 have no such tone here: a twin whose governors
                          take up a lost engine's power on the other need not have a low-rotor warning (14 CFR 29.33(e),
                          the Russian rules' AP-29 the same), and the Ka-52's is spoken by its speech informer (EST), a
                          voice this file does not make. So an autorotation (rotor-pilot.ts) sounds for real reasons: the
                          rotor slows in the second before the pilot's hand goes down (under 95 % the tone starts), comes
                          back as the air turns it (the tone stops), and may sag again in the flare.
     THE RADAR ALTIMETER  a tone when the aircraft goes down through the height its crew set the low bug at, once, armed
                          again only when it has climbed a tenth over it (EST). The bug is set by the phase (EST, as crews set
                          it): flying low level, 80 % of the height they mean to hold; flying contour (under 30 m, following
                          the ground as the battle's helicopters do at their working heights), half of it, or the ground's
                          every rise would sound it (a Mi-8 terrain-following at 18 m dipped to 13.6 m three times in a
                          raid with its bug at 80 %); en route the leg's height (its type's working height when the leg gives
                          none), holding or orbiting its working height, on a gun run the run's lowest (rotors.ts's 22 m);
                          lifting, on the approach and in the hover, wound to its stop, so that a landing never sounds it
                          (at 3 m every landing did); falling, where it was. The H-60s and the MV-22 carry
                          the Navy's radar altimeter's alarm (the APN-194's BZ-157A: 700 and 1,700 Hz in turn at 2 Hz, for 2
                          s; cut with weight on the wheels); the Army's own sets speak it instead ("ALTITUDE LOW, TOO LOW":
                          TM 1-1520-240-10), a voice not made here (EST which the battle's H-60s carry). The Mi-8 (its RV-3,
                          the A-037) and the Ka-52 give the Soviet radar altimeters' dangerous-height signal: 400 Hz in the
                          crew's telephones for 3 to 9 s (EST, as the sets' descriptions are commonly quoted; each unit its
                          own length in that band). Its delay: EST 0.25 s, the altimeter's tracking and the unit's.
     THE MISSILE WARNER   where the battle gives the type one (heat.ts: a gunship's; the A-10C's, the F/A-18C's and the
                          F-16C's), its tone from the moment it declares the missile (heat.ts: half a second after it sees
                          the motor) while it still sees the motor burn (heat.ts's own rule, the sustainer's time). The
                          American: a sweep falling from 1,700 to 700 Hz (the AH-64A's audio warnings list the missile alert
                          as a falling frequency, TM 1-1520-238-10 table 2-6; its figures EST the master warning's turned
                          over, so that it cannot be taken for the rotor's). The Ka-52's: EST an interrupted 1,250 Hz, five a
                          second.
     THE WARNING RECEIVER (an RWR: the H-60s' and the MV-22's APR-39, the A-10's ALR-69, the F-16's ALR-56M, the F/A-18's
                          ALR-67; the Su-25's and the Su-27's SPO-15, the Ka-52's L-150, EST in the same way) hears a radar
                          of the other side when its beam goes over it. One way: the power it receives is the radar's
                          own, P G lambda^2 / (4 pi R)^2, against the radar's own echo's fourth power: so a receiver hears
                          a radar long before the radar sees it (an airfield's surveillance radar at 20 km puts some -7 dBm
                          into it, forty decibels over what its crystal video receiver needs, EST -45 dBm). The burst lasts
                          as long as the beam's one-way pattern keeps it over that (a Gaussian main lobe, 12 dB down at a
                          beamwidth off its peak), its loudness the log of its power over the threshold (log video, EST 40
                          dB of signal to 20 of audio): the airfield's set's 1.4 degree beam turning once in 4.8 s goes over
                          a jet in some 50 ms, 60 of its pulses at 1,200 a second, a buzz at 1.2 kHz. The western sets put
                          each pulse into the headset (their PRF audio, renderPulses); a pulse-Doppler set's 20 to 27
                          thousand a second are past any headset, and the receiver makes a tone of its own for it, EST its
                          rate over sixteen (the radar aircraft's: 1.5 kHz); a new emitter gives three short tones first (its
                          "new guy", EST). The Soviet sets give a tone at each pass (EST 1 kHz), never the pulses. Its own
                          side's radars are friends in its library and sound nothing (EST). Hidden by the earth's bulge (the
                          radar's own 4/3 earth), the ground between and what stands near it: nothing. Air-defence radars
                          are absent from the battle (radar.ts), so what it hears are the other side's airfield sets and its
                          radar aircraft.
     THE GEAR HORN        (the A-10, the F-16, the F/A-18) MIL-STD-411F 5.3.3's wheels-up signal: 250 Hz interrupted at 5 Hz,
                          half on. It sounds when the wheels are not down and locked and the jet is low, slow and coming
                          down: the F-16 under 10,000 ft, under 190 kt, sinking faster than 250 ft a minute; the F/A-18
                          under 7,500 ft and 175 kt (both as their flight manuals are commonly quoted); the A-10 EST the
                          F-16's height and 150 kt. Every arrival in the battle comes in with its wheels down, so it sounds
                          only when one does not. The Su-25's and the Su-27's are spoken by their speech informers (EST).
     THE STALL            (the A-10) MIL-STD-411F 5.3.4: a 400 Hz tone interrupted at 1 to 10 Hz, the chop quickening as the
                          wing nears its stall; from 10 % over the stall speed (MIL-F-8785C 3.4.2.1.1 asks the warning to
                          begin 5 to 10 % over it: there the wing gives 0.83 of its most lift), at 10 a second at the stall:
                          the share of its lift the wing gives is the battle's own (flight.ts: n over nStall). The F-16's and
                          the F/A-18's flight controls hold them off the stall (no tone at these angles); the Su-25 and the
                          Su-27 shake the stick and speak (EST).
     THE CONSOLES         the radar aircraft's (aew-consoles.ts, aew-crew.ts): its mission computer's alerts in the headset
                          of the man at each console, bursts after Patterson's guidelines for warnings (CAA Paper 82017,
                          1982: pulses of 100 to 150 ms with 20 to 30 ms edges, a few to a burst, quicker and higher the more
                          urgent; the notes EST). A new track in a surveillance operator's sector (after the crew's first
                          minute on station: the picture they took over is known to them), two rising notes; a threat
                          within 40 km of a controller's friendly and closing (the crew's own rule, aew-crew.ts M.warn),
                          a quick high burst twice, again only if it has come to half as near after a minute; an emergency
                          squawk on the radar's replies (guard), three to the communications operator; the fuel within
                          1,500 kg of the fuel to go home at (the mission table's warning, aew-consoles.ts), and the radar
                          stopped, a falling pair to the commander (and the technician). Heard in the cabin by the rider
                          plugged into that console's jack (aew-cabin.ts).

   Levels at the ear: EST 95 dB for the warnings (MIL-STD-411F 5.3.5 sets its radiation warning at 95 +/- 3 dB at the
   operator's ear), the receiver's audio a little under, the consoles' bursts 82 to 88 dB in the quieter cabin (Patterson:
   15 to 25 dB over what masks them). Each unit its own pitch and pace (beeps.ts unitOf): the wheels-up signal's +/- 50 Hz
   and its 5 to 6 Hz are its standard's own spread. Ages: the cold war's and now; none in 1944.

   One world: the hosts are the battle's aircraft (BEEP.hosts.rotors, .aircraft, .aew: their places, heights and
   velocities), every cause is the battle's own state (the rotor's speed flight.ts flies, its engines' parts, its height,
   heat.ts's warner, radar.ts's sets and beams, flight.ts's wing, aew-crew.ts's track file), and nothing is drawn from the
   battle's stream: no tone here changes what anybody does. EST unless cited. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation || !SIM.Simulation.beepModel || !SIM.Simulation.beepModel.math) return;
  const S = SIM.Simulation, BEEP = S.beepModel, M = BEEP.math, DM = root.CinderDMath || Math;
  const TAU = Math.PI * 2, DEG = Math.PI / 180, LIGHT = 299792458;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const wrapA = (a        ) => ((a % TAU) + TAU) % TAU;
  const wrapPi = (a        ) => wrapA(a + Math.PI) - Math.PI;
  /* the radar's bearings (radar.ts): clockwise from north, the battle's x east and its y south */
  const bearing = (dx        , dy        ) => wrapA(DM.atan2(dx, -dy));
  const log10 = (x        ) => DM.log10(x);
  const ERA = ['cold', 'modern'];

  /* ---- the figures ------------------------------------------------------------------------------------------------ */
  const AIRB      = BEEP.air = {
    /* how far ahead of the battle's time a reader sets its beeps down (s): two of the beeps' ticks, so the page always has
       them before they are due */
    ahead: 2 * BEEP.every,
    /* the warning unit's rotor band (share of rated: on under, off over) and the crew's drill for an engine out: the
       seconds before its lever is out of FLY, the best and the untrained (EST) */
    nr: { on: .95, off: .96 }, drill: [3, 8],
    /* the radar altimeter: the bug as a share of the height to be held, the gun run's lowest (rotors.ts GS.attackH), the
       bug wound to its stop (m), the share over it that arms it again, its delay (s); under `contour` m the bug at
       `low` of the height (EST) */
    radalt: { share: .8, low: .5, contour: 30, run: 22, least: 0, rearm: .1, late: .25 },
    /* the warning receiver: its aerial's gain (dBi) and its losses (dB: a spiral's circular polarisation against a radar's
       linear, 3 dB, and its lines), the least it hears (dBm: a crystal video receiver's, EST), its log video's span (dB of
       signal) and the audio's (dB), the rate over which a set's pulses are past the headset (Hz) and the divider of the tone
       it makes for them, how long it keeps an emitter it has stopped hearing (s), the time it takes to name a new one (s),
       the shortest burst it puts out (s), how far along the line toward the radar it looks for solids near it (m) */
    rwr: { gain: 0, loss: 3, least: -45, span: 40, audio: 20, audible: 6000, divide: 16, age: 30, name: .3, shortest: .03, near: 2000 },
    /* the gear horn's own logic, type by type: under this height over the ground (m), under this indicated speed (m/s),
       sinking faster than this (m/s) */
    gear: { viper: { h: 3048, v: 97.7, sink: 1.27 }, hornet: { h: 2286, v: 90, sink: 1.27 }, hog: { h: 3048, v: 77.2, sink: 1.27 } }                       ,
    /* the stall warning's onset (the share of its most lift the wing gives: 1 / 1.1^2) and its chop's rates (Hz) */
    stall: { onset: 1 / (1.1 * 1.1), rates: [1, 10] },
    /* the consoles: the crew's first seconds on station, the fuel over the going-home fuel that warns (kg, the mission
       table's), how far ahead (s) */
    aew: { settle: 60, fuel: 1500 },
    /* type by type: the warning unit, the radar altimeter's alarm, the missile warner's tone (where heat.ts gives the type a
       warner), the warning receiver (its audio: 'west' the pulses, 'east' a tone at each pass) and its jet's gear and
       stall warnings */
    types: {
      h60: { unit: 'warnUnit', radalt: 'radaltBZ', mws: 'mwsWest', rwr: 'west' },
      dap: { unit: 'warnUnit', radalt: 'radaltBZ', mws: 'mwsWest', rwr: 'west' },
      hh60: { unit: 'warnUnit', radalt: 'radaltBZ', mws: 'mwsWest', rwr: 'west' },
      v22: { unit: 'warnUnit', radalt: 'radaltBZ', mws: 'mwsWest', rwr: 'west' },
      mi8: { unit: null, radalt: 'radaltRV', mws: 'mwsEast', rwr: null },
      ka52: { unit: null, radalt: 'radaltRV', mws: 'mwsEast', rwr: 'east' },
      hog: { gear: true, stall: true, mws: 'mwsWest', rwr: 'west' },
      viper: { gear: true, stall: false, mws: 'mwsWest', rwr: 'west' },
      hornet: { gear: true, stall: false, mws: 'mwsWest', rwr: 'west' },
      flanker: { gear: false, stall: false, mws: 'mwsEast', rwr: 'east' },
      rook: { gear: false, stall: false, mws: 'mwsEast', rwr: 'east' },
    }                       ,
  };
  BEEP.stats.air = { unit: 0, unitLow: 0, unitEngine: 0, radalt: 0, mws: 0, rwr: 0, rwrNew: 0, rwrSide: 0, gear: 0, stall: 0, aew: 0 };

  /* ---- the transducers ---------------------------------------------------------------------------------------------- */
  Object.assign(BEEP.transducers, {
    /* THE HEADSET: the intercom's amplifier into a moving-coil earphone in a sealed cup. What a tone generator puts in is
       passed within the intercom's band (EST 250 Hz to 5.6 kHz, the cup's seal leaking the bottom and the system rolling the
       top), a little hardened at a warning's level (EST its 2nd and 3rd harmonics 38 and 32 dB under). `ics`: the earphone
       and the amplifier as the intercom voice makes them (gunaudio.js renderIcs: the tone generator, the diaphragm's
       resonance, the cup, the coil's pull, the amplifier's soft top); a plain speaker's voice reads hp, lp and nl alone. */
    headset: { kind: 'speaker', hp: 250, lp: 5600, nl: [-38, -32], ics: { band: [300, 6000], drive: .6, fR: 1600, QR: 1.8, gR: 5, seal: 120, h2: -32 } },
    /* THE RECEIVER'S PULSE AUDIO: each pulse of the radar a click in the headset, the burst shaped by the beam;
       `rx` for the receiver's voice (gunaudio.js renderRwr: its pulse stretcher, its log video's span, its noise at the
       threshold) */
    rwrAudio: { kind: 'pulses', shape: 'beam', rx: { stretch: 50e-6, span: 40, edge: 1.5 } },
  });

  /* ---- the devices: the crew's headsets ---------------------------------------------------------------------------- */
  const crew = (o     ) => Object.assign({ out: 'crew', era: ERA, tells: null, din: false, tol: [.02, .02, 1.5], ramp: .004 }, o);
  Object.assign(BEEP.devices, {
    warnUnit: crew({ tr: 'headset', drive: 'square', f: 700, L1: 95, tol: [.03, .03, 1.5], pat: 'mw411' }),
    radaltBZ: crew({ tr: 'headset', drive: 'square', f: 700, L1: 95, ramp: .003, pat: 'bz157' }),
    radaltRV: crew({ tr: 'headset', drive: 'sine', f: 400, L1: 95, tol: [.02, .5, 1.5], ramp: .01, pat: 'rv' }),
    mwsWest: crew({ tr: 'headset', drive: 'square', f: 1700, L1: 95, tol: [.03, .03, 1.5], pat: 'mwsFall' }),
    mwsEast: crew({ tr: 'headset', drive: 'square', f: 1250, L1: 95, ramp: .003, pat: 'mwsBeep' }),
    rwrPulse: crew({ tr: 'rwrAudio', drive: 'square', f: 1200, L1: 90, tol: [0, 0, 1.5], ramp: 0, pat: 'rwrBurst' }),
    rwrTone: crew({ tr: 'headset', drive: 'square', f: 1500, L1: 90, tol: [.01, 0, 1.5], ramp: .003, pat: 'rwrBurst' }),
    rwrNew: crew({ tr: 'headset', drive: 'square', f: 2000, L1: 92, tol: [.01, .02, 1.5], ramp: .003, pat: 'rwrNew' }),
    rwrSpo: crew({ tr: 'headset', drive: 'sine', f: 1000, L1: 90, ramp: .006, pat: 'rwrBurst' }),
    gearHorn: crew({ tr: 'headset', drive: 'square', f: 250, L1: 95, tol: [.2, .1, 1.5], ramp: .003, pat: 'wheels' }),
    stallTone: crew({ tr: 'headset', drive: 'square', f: 400, L1: 95, ramp: .003, pat: 'stall' }),
    aewNew: crew({ tr: 'headset', drive: 'square', f: 523, L1: 82, ramp: .025, pat: 'aewNew' }),
    aewThreat: crew({ tr: 'headset', drive: 'square', f: 880, L1: 88, ramp: .02, pat: 'aewThreat' }),
    aewGuard: crew({ tr: 'headset', drive: 'square', f: 740, L1: 85, ramp: .02, pat: 'aewGuard' }),
    aewCaution: crew({ tr: 'headset', drive: 'square', f: 659, L1: 82, ramp: .025, pat: 'aewCaution' }),
  });
  /* the patterns: each a list of [start, length, fA, fB, mod] a reader sets down (event), at the unit's own pitch and pace;
     `period`, where a reader sets them down again and again while its cause holds */
  Object.assign(BEEP.patterns, {
    mw411: { event: true, period: .97, segs: [[0, .85, 700, 1700]] },            // MIL-STD-411F 5.3.1
    mwsFall: { event: true, period: .97, segs: [[0, .85, 1700, 700]] },          // the missile alert, falling (EST figures)
    mwsBeep: { event: true, period: .2, segs: [[0, .1]] },                       // EST
    bz157: { event: true, segs: [[0, 2, 700, 1700, 'alt:2']] },                  // the APN-194's BZ-157A
    rv: { event: true, segs: [[0, 6]] },                                         // 400 Hz, 3 to 9 s by the unit (EST)
    wheels: { event: true, period: .2, segs: [[0, .1]] },                        // MIL-STD-411F 5.3.3
    stall: { event: true, segs: [[0, .5]] },                                     // MIL-STD-411F 5.3.4 (half on, EST)
    rwrBurst: { event: true, segs: [[0, .05]] },                                 // a beam's pass, its length the reader's
    rwrNew: { event: true, segs: [[0, .06], [.1, .06], [.2, .06]] },             // EST
    aewNew: { event: true, segs: [[0, .15, 523], [.3, .15, 659]] },
    aewThreat: { event: true, segs: [[0, .1, 880], [.16, .1, 880], [.32, .1, 880], [.6, .1, 988], [.76, .1, 988],
      [1.4, .1, 880], [1.56, .1, 880], [1.72, .1, 880], [2.0, .1, 988], [2.16, .1, 988]] },
    aewGuard: { event: true, segs: [[0, .12, 740], [.22, .12, 740], [.44, .12, 740]] },
    aewCaution: { event: true, segs: [[0, .2, 659], [.35, .2, 523]] },
  });

  /* ---- the hosts: where each aircraft is, how high, how fast ---------------------------------------------------- */
  const groundAt = (sim     , x        , y        ) => {
    const m = sim.map; if (!sim.heightAt) return 0;
    return m ? sim.heightAt(clamp(x, 0, m.w), clamp(y, 0, m.h)) || 0 : sim.heightAt(x, y) || 0;
  };
  Object.assign(BEEP.hosts, {
    /* a helicopter: its fuselage's bottom over the ground under it (rotors.ts rotorBase), its velocity its forces' when
       they fly it */
    rotors(sim     , id     )      {
      const h = M.byIdOf(sim, 'rotors').get(id);
      if (!h || h.state === 'GONE' || h.gone) return null;
      const F = h.fm && h.fm.owner === h ? h.fm : null, a = h.angle || 0, sp = h.speed || 0;
      const z = sim.rotorBase ? sim.rotorBase(h) : groundAt(sim, h.x, h.y) + (h.h || 0);
      return { x: h.x, y: h.y, z, yaw: a, vx: F ? F.vx : DM.cos(a) * sp, vy: F ? F.vy : DM.sin(a) * sp, vz: F ? F.vz : h.vz || 0, v: h };
    },
    /* a jet: where its wing's forces have it (flight.ts), or a pass flown the old way along its heading */
    aircraft(sim     , id     )      {
      const p = M.byIdOf(sim, 'aircraft').get(id);
      if (!p || p.gone || !Number.isFinite(p.x)) return null;
      const F = p.fm && p.fm.owner === p ? p.fm : null, a = p.angle || 0, sp = p.speed || 0;
      return { x: p.x, y: p.y, z: Number.isFinite(p.z) ? p.z : 120, yaw: a, vx: F ? F.vx : DM.cos(a) * sp, vy: F ? F.vy : DM.sin(a) * sp, vz: F ? F.vz : 0, v: p };
    },
    /* a radar aircraft on station (aew.ts: its Wings body written to w.p) */
    aew(sim     , id     )      {
      const w = (sim.aew || []).find((q     ) => q.id === id), p = w && w.p;
      if (!w || w.gone || !p || !Number.isFinite(p.x)) return null;
      return { x: p.x, y: p.y, z: p.z, yaw: p.angle || 0, vx: p.vx || 0, vy: p.vy || 0, vz: p.vz || 0, v: w };
    },
  });

  /* ---- the readers' own --------------------------------------------------------------------------------------------- */
  function airState(sim     )      {
    const st = M.stateOf(sim);
    return st.air || (st.air = { rotor: new Map(), rwr: new Map(), los: new Map(), aew: new Map(), rwrTo: null });
  }
  /* a sounder of an aircraft, made the first time it is needed, at its place on it (s.off: ahead, to starboard, up, the
     frame rotors.ts crewPlace, flight.ts WING's eye and aew-crew.ts STATIONS' seats are given in: no turning over) */
  function mountOn(sim     , key        , kind        , list        , host     , off          )      {
    const st = M.stateOf(sim);
    let s = st.byKey.get(key);
    if (!s) { s = M.sounder(sim, key, kind, { t: 'v', id: host.id, list }); s.off = off; s.next = -1e9; }
    s.team = host.team != null ? host.team : null; s.indoor = false; s.dead = false;
    return s;
  }
  /* a pattern's beeps set down from t at the unit's own pitch (its f over its device's) and pace (ts), each with dL */
  function burst(s     , D     , pat     , t        , dL        , len         , f         )       {
    const r = s.f / D.f, ts = s.ts || 1;
    for (const g of pat.segs) {
      const fA = (f || g[2] || D.f) * r, fB = (f || g[3] || g[2] || D.f) * r;
      s.ev.push([t + g[0] * ts, len != null ? len : g[1] * ts, fA, fB, g[4] || null, dL || 0]);
    }
  }
  /* a warning that repeats while its cause holds: its pattern set down every period from s.next, up to `until` */
  function stream(s     , D     , pat     , until        )       {
    const p = pat.period * (s.ts || 1);
    while (s.next < until) { burst(s, D, pat, s.next, 0); s.next += p; }
  }
  /* its cause gone: what was set down beyond now taken back (the unit stops when its cause does) */
  function hush(s     , now        )       {
    s.on = false; s.next = -1e9;
    if (s.ev.length && s.ev[s.ev.length - 1][0] > now) s.ev = s.ev.filter((g     ) => g[0] <= now);
  }
  function begin(s     , t        )          { if (s.on) return false; s.on = true; s.t0 = t; s.next = t; return true; }

  /* where the crew's ears are: a helicopter's first pilot's eye (rotors.ts crewPlace: x forward, y to starboard, z up, as
     s.off is; the H-60's commander on the right), a jet's pilot's (flight.ts WING) */
  function rotorEar(h     )           {
    const RT = S.rotorModel, e = RT && RT.crewPlace ? RT.crewPlace(h.kind, 0) : [5.6, -.55, 1.6];
    return [e[0], e[1], e[2]];
  }
  function jetEar(p     )           {
    const FL = root.CinderFlight, W = FL && FL.WING ? FL.WING[p.model] || FL.WING.hog : null, e = W ? W.eye : [4.5, 0, 1];
    return [e[0], e[1], e[2]];
  }
  const GROUND_STATES                          = { WAITING: true, PARKED: true, STARTING: true, STOPPING: true, LANDED: true, UNLOADING: true, BOARDING: true, DOWN: true, GONE: true };

  /* THE LOW BUG, set by the phase (EST, as crews set it): 80 % of the height they mean to hold, half of it under contour
     heights, at its stop near the ground */
  function bugOf(h     , was        )         {
    const R = AIRB.radalt, T = h.type || {}, st = h.state, at = (hh        ) => (hh < R.contour ? R.low : R.share) * hh;
    if (st === 'FALLING') return was;
    if (st === 'ENROUTE') { const wp = h.route && h.route[0]; return at(wp && wp.h != null ? wp.h : T.low || 20); }
    if (st === 'HOLDING' || st === 'ORBIT') return at(T.low || 20);
    if (st === 'ATTACK') return at(R.run);
    return R.least;
  }

  /* ---- THE HELICOPTERS: the warning unit, the radar altimeter, the missile warner --------------------------------- */
  function rotorsRead(sim     , dt        , ta        , now        )       {
    const A = AIRB, st = airState(sim), until = now + A.ahead, H = sim.heat;
    for (const h of sim.rotors || []) {
      const ty = A.types[h.kind];
      if (!ty || h.state === 'GONE' || h.state === 'WAITING') continue;
      const F = h.fm && h.fm.owner === h ? h.fm : null;
      /* weight on its wheels: what cuts its warnings on the ground */
      const wow = !!GROUND_STATES[h.state] || (F ? !!F.landed && (F.wow || 0) > .5 : false) || !(h.h > .3);
      let q = st.rotor.get(h.id);
      if (!q) { q = { low: false, eng: {}                          , lost: {}                           , bug: bugOf(h, A.radalt.least), armed: false, h0: h.h || 0, t0: now }; st.rotor.set(h.id, q); }
      const ear = () => rotorEar(h);

      /* the warning unit: the rotor under its band, or an engine out until its lever is out of FLY */
      if (ty.unit) {
        const D = BEEP.devices[ty.unit], om = F && F.om > 0 ? F.om : 1;
        q.low = !wow && om < (q.low ? A.nr.off : A.nr.on);
        for (const k of ['engineL', 'engineR']) {
          const lost = !!(h.parts && h.parts[k] && h.parts[k].lost);
          if (lost && !q.lost[k] && !wow) q.eng[k] = now + A.drill[1] - (A.drill[1] - A.drill[0]) * clamp(h.skill != null ? h.skill : .75, 0, 1);
          q.lost[k] = lost;
        }
        const engOut = !wow && (q.eng.engineL > now || q.eng.engineR > now);
        const key = 'unit:' + h.id;
        if ((q.low || engOut) && M.fits(sim, D)) {
          const s = mountOn(sim, key, ty.unit, 'rotors', h, ear());
          if (begin(s, now)) { BEEP.stats.air.unit++; if (q.low) BEEP.stats.air.unitLow++; else BEEP.stats.air.unitEngine++; s.cause = q.low ? 'rotor' : 'engine'; }
          stream(s, D, BEEP.patterns[D.pat], until);
        } else { const s = M.stateOf(sim).byKey.get(key); if (s && s.on) hush(s, now); }
      }

      /* the radar altimeter: down through its bug, once, after its delay */
      if (ty.radalt) {
        const D = BEEP.devices[ty.radalt], hh = h.h || 0;
        q.bug = bugOf(h, q.bug);
        if (wow) q.armed = false;
        else if (hh > q.bug * (1 + A.radalt.rearm) + .5) q.armed = true;
        else if (q.armed && hh < q.bug && M.fits(sim, D)) {
          /* the moment it went through, between this tick's height and the last's */
          const tc = q.h0 > hh ? q.t0 + (now - q.t0) * clamp((q.h0 - q.bug) / (q.h0 - hh), 0, 1) : now;
          const s = mountOn(sim, 'radalt:' + h.id, ty.radalt, 'rotors', h, ear());
          burst(s, D, BEEP.patterns[D.pat], Math.max(now, tc + A.radalt.late), 0);
          s.on = true; s.bug = q.bug; s.at = tc; q.armed = false; BEEP.stats.air.radalt++;
        }
        q.h0 = hh; q.t0 = now;
      }

      /* the missile warner, where heat.ts gives the type one: a gunship's */
      if (ty.mws && h.type && h.type.role === 'gunship' && H) mwsRead(sim, h, ty.mws, 'rotors', ear, now, until);
    }
  }

  /* THE MISSILE WARNER: from its declaration while it sees a motor burn (heat.ts's own: the warner sees a missile while it
     is younger than its sustainer's time, and the crew have it half a second after) */
  function mwsRead(sim     , host     , kind        , list        , ear                , now        , until        )       {
    const H = sim.heat, D = BEEP.devices[kind];
    let from = Infinity, to = -Infinity;
    for (const m of H.missiles) {
      if (m.team === host.team || m.end || !m.how || m.how[host.id] !== 'warner' || !m.sight) continue;
      const td = m.sight.get(host.id); if (td == null) continue;
      const burn = m.born + (m.K && m.K.sustain ? m.K.sustain[1] : 6);
      if (burn > td) { if (td < from) from = td; if (burn > to) to = burn; }
    }
    const key = 'mws:' + host.id;
    if (to > now && M.fits(sim, D)) {
      const s = mountOn(sim, key, kind, list, host, ear());
      if (begin(s, Math.max(now, from))) BEEP.stats.air.mws++;
      stream(s, D, BEEP.patterns[D.pat], Math.min(to, until));
    } else { const s = M.stateOf(sim).byKey.get(key); if (s && s.on) hush(s, now); }
  }

  /* ---- THE JETS: the gear horn, the stall, the missile warner ------------------------------------------------------- */
  function jetsRead(sim     , dt        , ta        , now        )       {
    const A = AIRB, until = now + A.ahead, FL = root.CinderFlight, HT = root.CinderHeat, J = HT && HT.model && HT.model.jetCrews;
    for (const p of sim.aircraft || []) {
      const ty = A.types[p.model];
      if (!ty || p.gone || !Number.isFinite(p.x)) continue;
      const F = p.fm && p.fm.owner === p ? p.fm : null;
      if (!F) continue;
      const air = !F.gnd, ear = () => jetEar(p);
      const agl = (p.z || 0) - groundAt(sim, p.x, p.y), rho = FL && FL.rho ? FL.rho(p.z || 0, sim) : 1.225;
      const ias = (p.speed || Math.hypot(F.vx || 0, F.vy || 0, F.vz || 0)) * Math.sqrt(rho / 1.225);

      /* the wheels not down and locked, low, slow and coming down */
      if (ty.gear && A.gear[p.model]) {
        const G = A.gear[p.model], D = BEEP.devices.gearHorn, key = 'gear:' + p.id;
        const want = air && !(p.gear > .999) && agl < G.h && ias < G.v && (F.vz || 0) < -G.sink;
        if (want && M.fits(sim, D)) {
          const s = mountOn(sim, key, 'gearHorn', 'aircraft', p, ear());
          if (begin(s, now)) BEEP.stats.air.gear++;
          stream(s, D, BEEP.patterns.wheels, until);
        } else { const s = M.stateOf(sim).byKey.get(key); if (s && s.on) hush(s, now); }
      }

      /* the stall: from its onset the chop quickens to ten a second at the stall itself */
      if (ty.stall) {
        const D = BEEP.devices.stallTone, key = 'stall:' + p.id, r = F.nStall > 0 ? (F.n || 0) / F.nStall : 0, on = A.stall.onset;
        if (air && r >= on && M.fits(sim, D)) {
          const s = mountOn(sim, key, 'stallTone', 'aircraft', p, ear());
          if (begin(s, now)) BEEP.stats.air.stall++;
          const R = A.stall.rates, rate = R[0] + (R[1] - R[0]) * clamp((r - on) / (1 - on), 0, 1), per = 1 / rate * (s.ts || 1);
          s.rate = rate; s.share = r;
          while (s.next < until) { burst(s, D, BEEP.patterns.stall, s.next, 0, per * .5); s.next += per; }
        } else { const s = M.stateOf(sim).byKey.get(key); if (s && s.on) hush(s, now); }
      }

      /* the missile warner, where heat.ts gives the type one */
      if (ty.mws && J && J.warner && J.warner[p.model] && sim.heat) mwsRead(sim, p, ty.mws, 'aircraft', ear, now, until);
    }
  }

  /* ---- THE WARNING RECEIVER ------------------------------------------------------------------------------------------ */

  /* The power a radar of kind K puts into the receiver's aerial on its beam's peak in azimuth (dBm), d3 metres off along
     the line, e (rad) over its aerial's level: one way, P G_t G_r lambda^2 / ((4 pi d)^2 L), its elevation pattern's
     share (radar.ts elGain) */
  function rwrPeak(K     , d3        , e        )         {
    const RD = root.CinderRadar, lam = LIGHT / K.f, R = AIRB.rwr;
    const el = RD && RD.elGain ? RD.elGain(K, e) : 1;
    return 10 * log10(K.P * 1000) + K.G + R.gain - R.loss + 20 * log10(lam / (4 * Math.PI * Math.max(1, d3))) + 10 * log10(Math.max(1e-6, el));
  }
  /* The times in [t0, t1) the set's beam points along bearing b: a turning set's once a turn (a dome turns with the airframe
     under it: its heading now, radar.ts beamAt), a sector's twice a sweep, going and coming, when b is inside it */
  function passes(set     , b        , t0        , t1        , out          )           {
    out.length = 0;
    const K = set.K, P = K.period || 0;
    if (!(P > 0)) return out;
    if (K.scan === 'turn') {
      const w = TAU / P, a0 = (set.az0 || 0) + (set.mount ? set.psi || 0 : 0);
      const off = wrapA(b - a0 - (t0 - set.made) * w);
      for (let t = t0 + off / w; t < t1; t += P) out.push(t);
    } else if (K.scan === 'sector') {
      const half = K.half * DEG, rb = wrapPi(b - (set.axis || 0));
      if (Math.abs(rb) > half) return out;
      const sh = (rb / half + 1) / 2;
      for (let k = Math.floor((t0 - set.made) / P) - 1; ; k++) {
        const base = set.made + k * P;
        if (base >= t1) break;
        for (const ph of [sh / 2, 1 - sh / 2]) { const t = base + ph * P; if (t >= t0 && t < t1) out.push(t); }
      }
      out.sort((a, c) => a - c);
    }
    return out;
  }
  /* A clear line from the radar's aerial to the receiver: over the earth's bulge (the radar's own 4/3 earth) and the
     battle's ground between (off its map, its datum), and nothing solid near the receiver along it (rotors.ts rotorLine);
     looked at once a second for each pair */
  function lineClear(sim     , set     , c     , key        , now        )          {
    const st = airState(sim), q = st.los.get(key);
    if (q && now - q.t < 1) return q.ok;
    const kE = (set.ref && set.ref.kE) || 4 / 3 * 6371000, d = Math.hypot(c.x - set.x, c.y - set.y), m = sim.map;
    let ok = true;
    for (let i = 1; i < 24 && ok; i++) {
      const f = i / 24, x = set.x + (c.x - set.x) * f, y = set.y + (c.y - set.y) * f;
      const on = m ? x >= 0 && y >= 0 && x <= m.w && y <= m.h : true, g = on && sim.heightAt ? sim.heightAt(x, y) || 0 : 0;
      const zl = set.z + (c.z - set.z) * f, bulge = f * (1 - f) * d * d / (2 * kE);
      if (zl < g + bulge) ok = false;
    }
    if (ok && sim.rotorLine && d > 1) {
      const R = AIRB.rwr, k = Math.min(1, R.near / d), a = { x: c.x, y: c.y, z: c.z }, b = { x: c.x + (set.x - c.x) * k, y: c.y + (set.y - c.y) * k, z: c.z + (set.z - c.z) * k };
      ok = !!sim.rotorLine(a, b);
    }
    st.los.set(key, { t: now, ok });
    return ok;
  }
  /* the receivers aboard: each helicopter and jet of a type that carries one, its engines turning (a helicopter on its
     spot with its rotor running is switched on; cold, starting or stopping, down or gone, not: EST), with where its
     aerial is */
  const RWR_OFF                          = { WAITING: true, PARKED: true, STARTING: true, STOPPING: true, DOWN: true, GONE: true };
  function receivers(sim     , out       )        {
    out.length = 0;
    for (const h of sim.rotors || []) {
      const ty = AIRB.types[h.kind];
      if (!ty || !ty.rwr || RWR_OFF[h.state]) continue;
      out.push({ host: h, list: 'rotors', kind: ty.rwr, x: h.x, y: h.y, z: (sim.rotorBase ? sim.rotorBase(h) : 0) + 2, team: h.team, ear: rotorEar(h) });
    }
    for (const p of sim.aircraft || []) {
      const ty = AIRB.types[p.model];
      if (!ty || !ty.rwr || p.gone || !Number.isFinite(p.x) || !(p.fm && p.fm.owner === p)) continue;
      out.push({ host: p, list: 'aircraft', kind: ty.rwr, x: p.x, y: p.y, z: p.z || 0, team: p.team, ear: jetEar(p) });
    }
    return out;
  }
  const RX        = [], TS           = [];
  function rwrRead(sim     , dt        , ta        , now        )       {
    const RD = root.CinderRadar, R = sim.radar;
    if (!RD || !R || !R.sets || !R.sets.length) return;
    const A = AIRB.rwr, st = airState(sim), t1 = now + AIRB.ahead, t0 = st.rwrTo != null ? Math.max(st.rwrTo, now) : now + BEEP.every;
    st.rwrTo = t1;
    if (!(t1 > t0)) return;
    for (const c of receivers(sim, RX)) {
      const west = c.kind === 'west';
      for (const set of R.sets) {
        const K = set.K;
        if (!K || set.team === c.team || !(K.P > 0)) continue;
        const d = Math.hypot(c.x - set.x, c.y - set.y), d3 = Math.hypot(d, c.z - set.z);
        /* the earth's bulge: the radio horizon of the two heights on the radar's earth */
        const kE = (set.ref && set.ref.kE) || 4 / 3 * 6371000, hs = Math.max(1, set.h || 1), hc = Math.max(1, c.z - groundAt(sim, c.x, c.y));
        if (d > Math.sqrt(2 * kE * hs) + Math.sqrt(2 * kE * hc)) continue;
        const e = DM.atan2(c.z - set.z - d * d / (2 * kE), d), Pp = rwrPeak(K, d3, e), over = Pp - A.least;
        if (!(over > 0)) continue;
        const b = bearing(c.x - set.x, c.y - set.y);
        if (!passes(set, b, t0, t1, TS).length) continue;
        const key = c.host.id + '|' + set.id;
        if (!lineClear(sim, set, c, key, now)) continue;
        /* the burst: the main lobe over the receiver's threshold, down to the aerial's far sidelobes (radar.ts azGain's floor,
           or the set's own); its loudness by the log video */
        const floor = K.sl != null ? K.sl : 10 * log10(.003), xm = Math.sqrt(Math.min(over, -floor) / 12.04);
        const Dv = RD.derived ? RD.derived(K) : null, w = Dv && Dv.omega > 0 ? Dv.omega : TAU / (K.period || 10);
        const len = Math.max(A.shortest, 2 * xm * K.az * DEG / w), dL = -A.audio * (1 - clamp(over / A.span, 0, 1));
        if (over + floor > 0) BEEP.stats.air.rwrSide++;
        const prf = K.prfs && K.prfs.length ? K.prfs.reduce((a        , q        ) => a + q, 0) / K.prfs.length : K.prf || 1000;
        for (const tc of TS) {
          const kind = !west ? 'rwrSpo' : prf > A.audible ? 'rwrTone' : 'rwrPulse', D = BEEP.devices[kind];
          if (!M.fits(sim, D)) continue;
          const s = mountOn(sim, kind + ':' + c.host.id, kind, c.list, c.host, c.ear);
          /* the pulses are the radar's own; a tone the receiver makes is at its own unit's pitch */
          const f = kind === 'rwrPulse' ? prf : (kind === 'rwrTone' ? prf / A.divide : D.f) * s.f / D.f;
          /* (the pulses carry how far over the threshold the beam's peak stood, `rx:dB`, for a voice that frays the burst
             at its edges by it; renderPulses passes it by) */
          s.ev.push([tc - len / 2, kind === 'rwrSpo' ? Math.max(.06, len) : len, f, f, kind === 'rwrPulse' ? 'rx:' + Math.round(over) : null, dL]);
          s.on = true; BEEP.stats.air.rwr++;
          /* a new emitter, or one heard again after it was aged out: its alert first, once it is named */
          const q = st.rwr.get(key);
          if (west && (!q || tc - q.last > A.age)) {
            const Dn = BEEP.devices.rwrNew;
            if (M.fits(sim, Dn)) { const sn = mountOn(sim, 'rwrNew:' + c.host.id, 'rwrNew', c.list, c.host, c.ear); burst(sn, Dn, BEEP.patterns.rwrNew, tc + A.name, 0); sn.on = true; BEEP.stats.air.rwrNew++; }
          }
          st.rwr.set(key, { last: tc, set: set.id, P: Pp, len });
        }
      }
    }
  }

  /* ---- THE CONSOLES ------------------------------------------------------------------------------------------------ */
  /* a surveillance operator's sector (aew-crew.ts inSector's rule: the front 50 degrees either side of the bearing to the
     battle, each flank behind it) */
  function sectorOf(sim     , w     , Sx     , CR     )                {
    /* the crew's own rule where aew-crew.ts gives it (inSector, for each operator who watches a sector) */
    if (CR.inSector) { for (const c of w.crew || []) if (c.st && c.st.watch && c.st.watch !== 'all' && CR.inSector(sim, w, c, Sx)) return c.key; return null; }
    const front = CR.frontOf ? CR.frontOf(sim, w) : 0, off = wrapPi(bearing(Sx.x - w.p.x, Sx.y - w.p.y) - front);
    return Math.abs(off) <= 50 * DEG ? 's1' : off < 0 ? 's2' : 's3';
  }
  function consoleAlert(sim     , w     , CR     , station        , kind        , t        )       {
    const D = BEEP.devices[kind];
    if (!M.fits(sim, D)) return;
    const S0 = (CR.STATIONS || []).find((q     ) => q.key === station), seat = S0 ? S0.seat : [0, 0];
    const s = mountOn(sim, kind + ':' + w.id + ':' + station, kind, 'aew', w, [seat[0], seat[1], -.25]);
    s.station = station;
    burst(s, D, BEEP.patterns[kind], t, 0); s.on = true; BEEP.stats.air.aew++;
  }
  function aewRead(sim     , dt        , ta        , now        )       {
    const CR = root.CinderAEWCrew, A = AIRB.aew, st = airState(sim), t = now + BEEP.every;
    if (!CR) return;
    const CM = CR.model || {};
    for (const w of sim.aew || []) {
      if (w.gone || w.unmanned || !w.crew || !w.crew.length || !w.mc || !w.p) continue;
      let q = st.aew.get(w.id);
      if (!q) { q = { seen: new Set(), threat: new Map(), guard: -1e9, fuel: false, radar: !!w.set }; st.aew.set(w.id, q); }
      /* a new track in an operator's sector */
      for (const Sx of w.mc.tracks.values()) {
        if (q.seen.has(Sx.tn)) continue;
        q.seen.add(Sx.tn);
        if (Sx.lost != null || Sx.born < (w.made || 0) + A.settle) continue;
        const station = sectorOf(sim, w, Sx, CR);
        if (station) consoleAlert(sim, w, CR, station, 'aewNew', t);
      }
      /* a threat near a controller's friendly and closing: the computer's alert in his headset */
      const fr = CR.friendsOf ? CR.friendsOf(w) : [];
      for (let i = 0; i < 2; i++) {
        const F = fr[i]; if (!F) continue;
        for (const Sx of w.mc.tracks.values()) {
          if (Sx.lost != null || !(Sx.id === 'hostile' || Sx.id === 'suspect' || Sx.id === 'unknown')) continue;
          const R = Math.hypot(Sx.x - F.x, Sx.y - F.y), key = i + ':' + F.tn + ':' + Sx.tn, was = q.threat.get(key);
          if (R > (CM.warn || 40e3) || !(CR.closureOf && CR.closureOf(Sx, F) > 0)) continue;
          if (was && (now - was.t < (CM.warnAgain || 60) || R > was.R / 2)) continue;
          q.threat.set(key, { t: now, R });
          consoleAlert(sim, w, CR, i ? 'c2' : 'c1', 'aewThreat', t);
        }
      }
      /* guard: a reply squawking emergency on its radar, new after half a minute without one */
      const em = w.set && w.set.plots ? w.set.plots.filter((pl     ) => pl.em && now - pl.t < 30) : [];
      if (em.length) { const last = Math.max(...em.map((pl     ) => pl.t)); if (last > q.guard + 30) consoleAlert(sim, w, CR, 'comms', 'aewGuard', t); q.guard = Math.max(q.guard, last); }
      /* the fuel near the going-home fuel, and the radar stopped */
      const low = (w.p.fuel || 0) - (w.home || 0) < A.fuel;
      if (low && !q.fuel) consoleAlert(sim, w, CR, 'mc', 'aewCaution', t);
      q.fuel = low;
      const radar = !!w.set;
      if (q.radar && !radar) { consoleAlert(sim, w, CR, 'mc', 'aewCaution', t); consoleAlert(sim, w, CR, 'tech', 'aewCaution', t); }
      q.radar = radar;
    }
  }

  BEEP.readers.push(
    { name: 'air.rotors', when: (sim     ) => !!(sim.rotors && sim.rotors.length), read: rotorsRead },
    { name: 'air.jets', when: (sim     ) => !!(sim.aircraft && sim.aircraft.length), read: jetsRead },
    { name: 'air.rwr', when: (sim     ) => !!(sim.radar && sim.radar.sets && sim.radar.sets.length), read: rwrRead },
    { name: 'air.aew', when: (sim     ) => !!(sim.aew && sim.aew.length), read: aewRead });
  S.soundersAirModel = { model: AIRB, bugOf, rwrPeak, passes, lineClear, receivers, sectorOf, airState };
})(typeof globalThis !== 'undefined' ? globalThis : this);

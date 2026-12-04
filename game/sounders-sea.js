/* GENERATED from src/sounders-sea.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* sounders-sea.ts (Sounders aboard): a vessel's sound signals, on the battle's one model of a sounder (beeps.ts,
   S.beepModel), given as the Rules of the Road ask them and as a bridge gives them. Every vessel the battle puts on the
   water is the battle's (hull.ts's ships and boats, landing.ts's craft, craft.ts's river craft); her whistle is a
   sounder of hers, set where it is fitted on her, sounding when her watch has cause, heard by the battle's men by the
   tone's own law and voiced by the page as the whistle makes it (gunaudio.js renderSounder).

     HER WHISTLE      a vessel of 12 m or more carries one (COLREGs Rule 33(a)). Its note and its loudness are her
                      length's (Annex III 1(a), 1(c)): a fundamental of 70 to 200 Hz at 200 m and over, 130 to 350 Hz
                      from 75 to 200 m, 250 to 700 Hz under 75 m; at a metre in its loudest third of an octave 143, 138
                      and 130 dB, and 120 dB under 20 m (115 over 450 Hz), heard on her bow 2, 1.5, 1 and 0.5 nautical
                      miles in a ship's own noise. Within her band a longer ship has the bigger bell and the lower note
                      (EST: the note falls evenly on a log scale across the band's lengths), each unit a little off its
                      maker's figure (unitOf). What it is is what she is: a steamship's is a steam whistle (the 1940s
                      battleship, destroyer and carrier a single bell, EST; the attack transport, a cargo liner's hull,
                      a three-bell chime); a motor ship's an air whistle, a Tyfon (its diaphragm valve and one long
                      trumpet); a landing craft's an electric trumpet horn (EST: the navy fitted its boats alike, the
                      10.4 m assault boat too, though under 12 m she is not obliged: Rule 33(b)'s "other means", and the
                      horn is what she would have). Placed as high as her funnel or her mast allows (Annex III 1(e)),
                      on the funnel's face where she has one, facing ahead: a Tyfon's trumpet is louder on its axis
                      (Annex III 1(d) allows 10 dB down astern; EST 6), a steam bell nearly all round.
     THE SIGNALS      Rule 32: a short blast about a second, a prolonged one four to six; each officer's own (EST:
                      0.85 to 1.15 s and 4.3 to 5.7 s by his hand, a second's gap, Rule 34(b)(ii)'s for the lights).
                      In sight of another vessel (Rule 34(a)), as her bridge alters her course by a readily apparent
                      amount (Rule 8(b): EST 15 degrees ordered, or 10 of rudder held by hand), one short to starboard,
                      two to port; three short as her engines go astern. Five short and rapid (Rule 34(d)) when a vessel
                      closing on her would pass closer than her own length clear and is doing nothing about it (EST: in
                      three minutes or less, not altering). In restricted visibility (Rule 35: the battle's fog, or a
                      visibility under 2 nautical miles, EST), one prolonged at most every two minutes while she makes
                      way, two prolonged two seconds apart while she lies stopped (EST each ship's timer 100 to 120 s).
                      Leaving a berth, one prolonged (US Inland Rules 34(g); EST the habit elsewhere). Her ship being
                      abandoned, a merchant ship's general emergency alarm (SOLAS III/6.4.2: seven or more short and one
                      long on the whistle, to muster at the boats).
     WHO SOUNDS IT    her watch: an officer, her master or her helmsman able on the bridge (crewmen.ts's men; a ship
                      with no crew of the battle yet is taken as manned). Nothing is sounded with nobody there, nor on a
                      steamship whose boilers have gone with her engine rooms (holed.ts power), nor once she is
                      abandoned.
     IN SIGHT         by day as far as the battle's visibility (light-seen.ts); by night as far as her lights are seen
                      (Rule 22: a masthead light 6 nm at 50 m and over, 5 under 50, 3 under 20, 2 under 12) or, darkened,
                      as far as a hull is seen against the night (EST 1 km, 300 m for a boat). Close enough to matter
                      (EST): twenty of her lengths, at least 200 m, at most 2 nm.
     IN ACTION        a warship whose guns have an enemy ship or a point ashore, or who fired or was fired at in the
                      last five minutes (gunnery.ts), gives no manoeuvring signals and no fog signals: she is darkened
                      and her consorts are told by other means (EST: Rule 1(c)'s warships). Five short is still given to
                      a ship of her own side: collision is collision. A landing's craft in the assault are darkened
                      (no fog signals) but give their manoeuvring signals: boats backing off a beach into the next
                      wave's lane warn it (EST). Covert craft (the raiding craft, the special operations craft, a skiff)
                      carry nothing that sounds.
     ACTION STATIONS  a warship's general alarm as her director first takes an enemy ship (gunnery.ts B.target): its
                      gongs struck through the ship (EST 100 strokes a minute for 20 s), each stroke the dome's own
                      (gunaudio.js renderGong). S.soundersSea.gong holds it silent when set false.

   Hearing is beeps.ts's (hearAll: the tone at its note through the ear's filter; a foe who hears a whistle turns to it
   and places it), voicing the page's (soundscape.js beepsHeard: where she is drawn, at her Doppler, off her whistle's
   face). EST unless cited. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation || !SIM.Simulation.beepModel) return;
  const S = SIM.Simulation, BEEP = S.beepModel, M = BEEP.math, DM = root.CinderDMath || Math;
  if (!M || !M.sounder) return;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const wrap = (a        ) => DM.atan2(DM.sin(a), DM.cos(a));
  const DEG = Math.PI / 180, NM = 1852;
  const q = (x        , k        ) => Math.round(x / k) * k;

  /* ---- the whistles' transducers (gunaudio.js renderSounder's kinds) ---- */
  Object.assign(BEEP.transducers, {
    /* a Tyfon: a diaphragm valve on the ship's air and one long trumpet; its chamber fills slowly (EST 0.12 s) */
    shipTyfon: { kind: 'reed', bells: [1], tauP: .12, Q: 30 },
    /* a warship's steam whistle, one bell (EST) */
    steamBell: { kind: 'whistle', bells: [1] },
    /* a boat's electric trumpet horn: its vibrator swings up in a few strokes (EST 0.02 s), a short trumpet a little less
       sharp than a ship's (EST Q 18), and no air through it to hiss (EST 40 dB under) */
    boatHorn: { kind: 'reed', bells: [1], tauP: .02, Q: 18, breath: 40 },
    /* a general alarm's gong: a steel dome struck by its solenoid's hammer (gunaudio.js renderGong), its
       bending shapes [ratio to the lowest (a thin ring's, Rayleigh), level at a full blow (dB), time to die (s)], each a
       pair EST 0.4 % apart, the hammer's contact EST 0.6 ms */
    gong: { kind: 'gong', modes: [[1, 0, 1.6], [2.83, -4, .7], [5.42, -9, .35], [8.77, -15, .2], [12.9, -22, .12]], split: .004, hit: .0006 },
  });

  /* ---- the devices: the note and the level are each vessel's own (her length's, Annex III), set when it is fitted ---- */
  BEEP.patterns.signal = { event: true, segs: [] };
  BEEP.patterns.gq = { period: .6, segs: [[0, .05]] };            // EST 100 strokes a minute
  Object.assign(BEEP.devices, {
    whistleAir: { tr: 'shipTyfon', drive: 'self', f: 200, L1: 141, tol: [.012, .04, 1], pat: 'signal', out: 'air', dir: 6, face: 0, tells: 'vehicle', din: true },
    whistleSteam: { tr: 'steamBell', drive: 'self', f: 200, L1: 141, tol: [.015, .04, 1.5], pat: 'signal', out: 'air', dir: 2, face: 0, tells: 'vehicle', din: true },
    whistleChime: { tr: 'steamWhistle', drive: 'self', f: 200, L1: 141, tol: [.015, .04, 1.5], pat: 'signal', out: 'air', dir: 2, face: 0, tells: 'vehicle', din: true },
    boatHorn: { tr: 'boatHorn', drive: 'self', f: 450, L1: 123, tol: [.02, .05, 1.5], pat: 'signal', out: 'air', dir: 8, face: 0, tells: 'vehicle', din: true },
    /* the gongs through a ship (EST: a 25 cm gong 100 dB at a metre; on her weather decks and in her spaces) */
    generalAlarm: { tr: 'gong', drive: 'self', f: 330, L1: 100, tol: [.03, .03, 2], pat: 'gq', out: 'air', dir: 0, tells: null, din: true },
  });

  /* ---- Annex III: a vessel's whistle by her length ---- */
  const ANNEX = [
    { L: 200, band: [70, 200], dB: 143, nm: 2, span: [200, 400] },
    { L: 75, band: [130, 350], dB: 138, nm: 1.5, span: [75, 200] },
    { L: 20, band: [250, 700], dB: 130, nm: 1, span: [20, 75] },
    { L: 0, band: [250, 700], dB: 120, nm: .5, span: [8, 20] },
  ];
  const annexOf = (L        ) => ANNEX.find((a) => L >= a.L) || ANNEX[ANNEX.length - 1];
  /* her whistle's note: the lower in her band the longer she is (EST), and its level at a metre: the Annex's, under 20 m
     by the note's own band (120, 115 or 111 dB), and EST 3 dB more (a whistle made to pass its test, and its harmonics) */
  function noteOf(L        )         {
    const a = annexOf(L), x = clamp(DM.ln(L / a.span[0]) / DM.ln(a.span[1] / a.span[0]), 0, 1);
    return a.band[0] * DM.pow(a.band[1] / a.band[0], 1 - x);
  }
  function bandLevel(L        , f        )         { const a = annexOf(L); return a.L > 0 ? a.dB : f < 450 ? 120 : f < 800 ? 115 : 111; }
  const MARGIN = 3;

  const SEA      = S.soundersSea = {
    on: true, gong: true, ANNEX, noteOf, bandLevel,
    alter: 15 * DEG, rudder: 10 * DEG,      // a readily apparent alteration (EST, Rule 8(b)), ordered or held by hand
    again: 10,                               // s before another manoeuvring signal (Rule 34(b)(ii)'s for the lights)
    tcpa: 180, doubtAgain: 60,               // s: how soon a close pass puts her in doubt; and before she says so again
    fogVis: 2 * NM, fogEvery: [100, 120],    // restricted visibility (EST) and each ship's timer (Rule 35: at most 2 min)
    way: .25,                                // m/s through the water: making way (EST half a knot)
    react: [.6, 1.6],                        // s: the officer's hand on the lanyard after he decides (EST)
    gqFor: 20,                               // s the general alarm is sounded (EST)
    stats: { starboard: 0, port: 0, astern: 0, doubt: 0, fogWay: 0, fogStopped: 0, berth: 0, emergency: 0, alarm: 0 },
  };

  /* ---- what she is ---- */
  const classOf = (k        ) => { const C = root.CinderShips && root.CinderShips.CLASSES; return C ? C[k] : null; };
  const STEAMERS      = { battleship: 'whistleSteam', destroyer: 'whistleSteam', carrier: 'whistleSteam', transport: 'whistleChime' };
  const BOATS      = { lcvp: 1, lca: 1, lct: 1 };
  const kindOf = (cls        ) => STEAMERS[cls] || (BOATS[cls] ? 'boatHorn' : 'whistleAir');
  const MERCHANT = (cls        ) => kindOf(cls) === 'whistleAir';
  /* where it is fitted, in her own frame from her datum (her footprint's middle at her keel): on her funnel's face, near
     its top; else her island, tower or mast; a boat's at her coxswain's shelter (hull.ts FORM.top) */
  const placeMemo = new Map();
  function placeOn(cls        )           {
    let p = placeMemo.get(cls);
    if (p) return p;
    const H = S.hullModel, F = H && H.FORM && H.FORM[cls], C = classOf(cls);
    p = [0, 0, 8];
    if (F && C) {
      const tops = F.top || [], by = (k        ) => tops.find((t     ) => t[4] === k);
      const t = by('funnel') || by('island') || by('tower') || by('mast') || by('bridge') || by('cox');
      if (t) {
        const x = t[1] * C.L, s = clamp(2 * x / C.L, -1.2, 1.2), deck = F.D + (s >= 0 ? F.sheer[1] : F.sheer[0]) * s * s;
        const y = t[4] === 'island' && t[5] != null ? t[5] * C.B / 2 : 0;
        p = [x, y, deck + (t[4] === 'cox' ? t[3] + .3 : Math.max(.5, t[3] - 1.2))];
      } else p = [0, 0, F.D + 3];
    }
    placeMemo.set(cls, p);
    return p;
  }

  /* ---- where a vessel is, for her sounders (beeps.ts follows them with these) ---- */
  /* a ship of the battle: her datum (chassis.ts write: v.z is her keel's height, not over the ground) and her body's
     velocity for the page's Doppler */
  BEEP.hosts.ships = function (sim     , id     )      {
    const v = M.byIdOf(sim, '_ships').get(id);
    if (!v || v.editorRemoved) return null;
    const b = v._ch;
    return { x: v.x, y: v.y, z: v.z || 0, yaw: v.angle || 0, vx: b ? b.vx : NaN, vy: b ? b.vy : NaN, vz: b ? b.vz : 0, v };
  };
  /* (a landing craft with no hull of the battle, landing.js's box on its lane: the transports' host, sounders.ts, which
     floats it on the water where it is) */
  /* a river craft (craft.ts: on the river's own level) */
  BEEP.hosts.riverCraft = function (sim     , id     )      {
    const c = M.byIdOf(sim, 'riverCraft').get(id);
    if (!c || c.state === 'SUNK' || c.state === 'GONE') return null;
    return { x: c.x, y: c.y, z: c.level || 0, yaw: c.angle || 0, vx: c.vx || 0, vy: c.vy || 0, vz: 0 };
  };

  /* ---- the state of each vessel's watch, by her id (this file's own, not her record's) ---- */
  function seaOf(sim     )      {
    const st = M.stateOf(sim);
    return st.sea || (st.sea = { ves: new Map(), vis: null, visAt: -1e9 });
  }
  /* each officer's own hand on the lanyard: his short and prolonged blasts, his gaps (Rule 32; EST) */
  function handOf(id     )      {
    const k = M.idn(id), h = (n        ) => M.hh(k, n);
    return { S: q(.85 + .3 * h(31), .05), P: q(4.3 + 1.4 * h(37), .1), R: q(.5 + .2 * h(41), .05), g: q(.8 + .4 * h(43), .05), rg: q(.4 + .2 * h(47), .05),
      g2: q(1.8 + .4 * h(53), .1), fog: SEA.fogEvery[0] + (SEA.fogEvery[1] - SEA.fogEvery[0]) * h(59), react: SEA.react[0] + (SEA.react[1] - SEA.react[0]) * h(61) };
  }
  /* a signal's blasts: S short, P prolonged, R short and rapid, with the gaps between (two prolonged in fog: about 2 s) */
  function blastsOf(code        , H     )             {
    const out             = [];
    for (let i = 0; i < code.length; i++) {
      const c = code[i], len = c === 'P' ? H.P : c === 'R' ? H.R : H.S;
      const next = code[i + 1], gap = c === 'R' ? H.rg : c === 'P' && next === 'P' ? H.g2 : H.g;
      out.push([len, next ? gap : 0]);
    }
    return out;
  }
  /* her whistle, fitted the first time she sounds it: her note and her level by her length, on her funnel */
  function whistleOf(sim     , key        , kind        , host     , L        , off          , team     )      {
    const st = M.stateOf(sim), D = BEEP.devices[kind];
    let s = st.byKey.get(key);
    if (!s) {
      s = M.sounder(sim, key, kind, host);
      s.off = off;
      s.f = noteOf(L) * (s.f / D.f);
      s.L1 = bandLevel(L, s.f) + MARGIN + (s.dL || 0);
    }
    s.team = team != null ? team : null; s.indoor = false;
    return s;
  }
  /* sound a signal: its blasts set down from when her officer's hand gets to it (never over one still sounding), at
     least a tick ahead so the page plays them on time */
  function blow(sim     , Q     , s     , code        , why        )       {
    const now = sim.time, H = Q.hand;
    let t = Math.max(now + BEEP.every + H.react, (Q.until || -1e9) + H.g);
    for (const [len, gap] of blastsOf(code, H)) { s.ev.push([t, len, s.f, s.f, null, 0]); t += len + gap; }
    Q.until = t; Q.said = why; Q.saidAt = now;
    s.on = true;
    SEA.stats[why] = (SEA.stats[why] || 0) + 1;
    if (SEA.trace) SEA.trace.push([now, s.key, why, code]);
  }

  /* ---- what her watch reads ---- */
  const BRIDGE = new Set(['Officer of the watch', 'Master', 'Captain', 'Helmsman', 'Coxswain', 'Skipper', 'Navigator', 'Quartermaster']);
  function watchAble(sim     , v     )          {
    const crew = v.crew;
    if (!crew || !crew.length || !sim.crewAble) return true;
    for (const c of crew) if (BRIDGE.has(c.station || c.role || c.name) && sim.crewAble(c)) return true;
    return false;
  }
  /* the battle's visibility (m), read every few seconds */
  function visOf(sim     , A     )         {
    if (sim.time - A.visAt < 5 && A.vis != null) return A.vis;
    const LS = root.CinderLightSeen;
    let v = LS && LS.visKm ? LS.visKm(sim) * 1000 : NaN;
    if (!Number.isFinite(v)) v = sim.weather === 'FOG' ? 400 : sim.weather === 'RAIN' || sim.weather === 'STORM' || sim.weather === 'SNOWFALL' ? 6000 : 25000;
    if (sim.weather === 'FOG') v = Math.min(v, 1000);
    A.vis = v; A.visAt = sim.time;
    return v;
  }
  const night = (sim     ) => (sim.timeOfDay || (S.settings && S.settings.timeOfDay)) === 'night';
  /* how far she is seen: by day the visibility; by night her lights (Rule 22) or, darkened, her hull (EST) */
  function seenAt(vis        , dark         , o     )         {
    if (!dark) return vis;
    const lit = o.L >= 50 ? 6 * NM : o.L >= 20 ? 5 * NM : o.L >= 12 ? 3 * NM : 2 * NM;
    return Math.min(vis, o.darkened ? (o.L >= 50 ? 1000 : 300) : lit);
  }
  const nearOf = (o     ) => clamp(20 * o.L, 200, 2 * NM);
  /* a warship in action (gunnery.ts): her guns on a ship or a point ashore, or fire given or taken in five minutes */
  function fighting(sim     , v     )          {
    const B = v.battery, now = sim.time;
    if (B && (B.target != null || B.shore || (B.order && B.order.target === 'shore'))) return true;
    if (B && B.fired && B.fired.length && now - B.fired[B.fired.length - 1].t < 300) return true;
    const W = v.helm && v.helm.dodge;
    return !!(W && now - W.last < 300);
  }

  /* ---- the ships and boats of the battle ---- */
  function shipsRead(sim     , A     )       {
    const now = sim.time, list = sim._ships || [], vis = visOf(sim, A), dark = night(sim);
    const ves        = [];
    for (const v of list) {
      if (v.editorRemoved) continue;
      const C = classOf(v.shipClass);
      if (!C) continue;
      const b = v._ch, yaw = b ? DM.atan2(b.R[3], b.R[0]) : v.angle || 0;
      const vx = b ? b.vx : 0, vy = b ? b.vy : 0, c = v.craftOf || null;
      if (c && (c.state === 'SUNK' || c.state === 'GONE')) continue;
      const fight = fighting(sim, v), assault = !!(c && sim.landing);
      ves.push({ v, C, L: C.L, B: C.B, x: v.x, y: v.y, yaw, vx, vy, wz: b ? b.wz || 0 : 0, u: vx * DM.cos(yaw) + vy * DM.sin(yaw), fight, darkened: fight || assault, assault, team: v.team, craft: c });
    }
    if (!ves.length) return;
    /* who each can see, and how close the nearest is */
    for (const o of ves) { o.sees = []; o.nearest = Infinity; }
    for (let i = 0; i < ves.length; i++) for (let j = i + 1; j < ves.length; j++) {
      const a = ves[i], b = ves[j], d = Math.hypot(b.x - a.x, b.y - a.y);
      if (d <= seenAt(vis, dark, b)) { a.sees.push([b, d]); if (d < a.nearest) a.nearest = d; }
      if (d <= seenAt(vis, dark, a)) { b.sees.push([a, d]); if (d < b.nearest) b.nearest = d; }
    }
    const fog = sim.weather === 'FOG' || vis < SEA.fogVis;
    for (const o of ves) {
      const v = o.v, id = v.id, H0 = v.helm;
      let Q = A.ves.get(id);
      if (!Q) { Q = { hand: handOf(id), err0: null, astern0: !!(H0 && H0.astern), until: -1e9, lastAlter: -1e9, doubt: new Map(), fogNext: null, closed: null, emerg: false }; A.ves.set(id, Q); }
      const F = v.flood, cls = v.shipClass, kind = kindOf(cls);
      /* her ship abandoned: a merchant ship's general emergency alarm, once, on what air her whistle has left (EST: its
         receiver and the emergency supply SOLAS asks of the alarm); then nobody is left to sound anything */
      if (F && F.abandonAt != null) {
        if (!Q.emerg && MERCHANT(cls) && now - F.abandonAt < 30) { Q.emerg = true; blow(sim, Q, whistleOf(sim, 'whistle:v' + id, kind, { t: 'v', id, list: 'ships' }, o.L, placeOn(cls), v.team), 'SSSSSSSP', 'emergency'); }
        continue;
      }
      /* her engine rooms flooded: a steamship's whistle has no steam, and a ship or a boat going down has no hand for it */
      if (F && F.power <= 0) continue;
      if (!watchAble(sim, v)) continue;
      const s = () => whistleOf(sim, 'whistle:v' + id, kind, { t: 'v', id, list: 'ships' }, o.L, placeOn(cls), v.team);
      const near = nearOf(o), close = o.sees.filter((e     ) => e[1] <= near);
      /* action stations (gunnery.ts): as her director first takes an enemy ship; a ship that came into the battle with her
         guns already laid (the landing's destroyers) was closed up before it began */
      const B0 = v.battery;
      if (Q.closed == null && B0) Q.closed = B0.target != null || !!B0.shore || !!(B0.order && B0.order.by !== 'hand');
      if (B0 && !Q.closed && B0.target != null) {
        Q.closed = true;
        if (SEA.gong && M.fits(sim, BEEP.devices.generalAlarm)) {
          const P0 = placeOn(cls), g = M.sounder(sim, 'gq:v' + id, 'generalAlarm', { t: 'v', id, list: 'ships' });
          g.off = [P0[0], 0, P0[2] - 3]; g.team = v.team; g.indoor = false;
          g.on = false; M.start(sim, g, now + BEEP.every + Q.hand.react); g.until = g.t0 + SEA.gqFor;
          SEA.stats.alarm++;
        }
      }
      /* (a) her course altered, ordered or by hand: one short to starboard, two to port */
      if (H0) {
        const hand = H0.hand != null, err = hand ? H0.hand : H0.course != null ? wrap(H0.course - o.yaw) : 0, thr = hand ? SEA.rudder : SEA.alter;
        const was = Q.err0, big = Math.abs(err) >= thr, fresh = was == null ? false : Math.abs(was) < thr || Math.sign(was) !== Math.sign(err);
        Q.err0 = err;
        if (big && fresh && !o.fight && close.length && now - Q.lastAlter >= SEA.again) {
          Q.lastAlter = now;
          blow(sim, Q, s(), err > 0 ? 'S' : 'SS', err > 0 ? 'starboard' : 'port');
        }
        /* her engines going astern: three short */
        const astern = !!H0.astern && H0.power > .02 * o.C.mcr;
        if (astern && !Q.astern0 && !o.fight && close.length && now - Q.lastAlter >= 2) { Q.lastAlter = now; blow(sim, Q, s(), 'SSS', 'astern'); }
        Q.astern0 = astern;
      }
      /* (d) in doubt: a vessel closing that would pass closer than her own length clear, within three minutes, and not
         altering for it */
      for (const [p, d] of o.sees) {
        if (d > Math.max(near, 600)) continue;
        if (o.assault && p.assault && p.team === o.team) continue;       // a wave's boats know each other's lanes
        if (p.team !== o.team && (o.fight || p.fight)) continue;          // no word to an enemy in action
        const rx = p.x - o.x, ry = p.y - o.y, wx = p.vx - o.vx, wy = p.vy - o.vy, w2 = wx * wx + wy * wy;
        if (w2 < .01 || rx * wx + ry * wy >= 0) continue;
        const tc = -(rx * wx + ry * wy) / w2;
        if (tc > SEA.tcpa) continue;
        const cpa = Math.hypot(rx + wx * tc, ry + wy * tc), clear = (o.B + p.B) / 2 + Math.max(o.L, p.L);
        if (cpa > clear) continue;
        /* she is acting if she is swinging (EST half a degree a second) or has just said she will */
        const Qp = A.ves.get(p.v.id), acting = Math.abs(p.wz) > .5 * DEG || !!(Qp && now - Qp.lastAlter < 30);
        const last = Q.doubt.get(p.v.id);
        if (acting || (last != null && now - last < SEA.doubtAgain)) continue;
        Q.doubt.set(p.v.id, now);
        blow(sim, Q, s(), 'RRRRR', 'doubt');
        break;
      }
      /* Rule 35: in restricted visibility, at most every two minutes */
      if (fog && !o.darkened) {
        if (Q.fogNext == null) Q.fogNext = now + 5 + 20 * M.hh(M.idn(id), 67);
        if (now >= Q.fogNext) {
          const way = Math.abs(o.u) > SEA.way;
          blow(sim, Q, s(), way ? 'P' : 'PP', way ? 'fogWay' : 'fogStopped');
          Q.fogNext = now + Q.hand.fog;
        }
      } else Q.fogNext = null;
    }
  }

  /* a landing's craft that are boxes on their lanes (no hull of the battle: S.boatsModel off): three short as each backs
     off the beach with another boat near */
  function craftRead(sim     , A     )       {
    const now = sim.time, L = sim.transports || [];
    for (const c of L) {
      if (!c.landingCraft || c.hull || c.state === 'GONE' || c.state === 'SUNK') continue;
      let Q = A.ves.get(c.id);
      if (!Q) { Q = { hand: handOf(c.id), until: -1e9, lastAlter: -1e9, state0: c.state }; A.ves.set(c.id, Q); }
      const was = Q.state0; Q.state0 = c.state;
      if (c.state !== 'BACKING' || was === 'BACKING') continue;
      const len = c.w || 10.4, near = clamp(20 * len, 200, 2 * NM);
      let other = false;
      for (const d of L) if (d !== c && d.landingCraft && d.state !== 'GONE' && d.state !== 'WAITING' && Math.hypot(d.x - c.x, d.y - c.y) <= near) { other = true; break; }
      if (!other) continue;
      const s = whistleOf(sim, 'horn:' + c.id, 'boatHorn', { t: 'v', id: c.id, list: 'transports' }, len, [-.43 * len, 0, 2.8], c.team);
      Q.lastAlter = now;
      blow(sim, Q, s, 'SSS', 'astern');
    }
  }

  /* the river's craft (craft.ts): those of 12 m and more carry a whistle (Rule 33: the garrison's launch); the covert
     craft and the skiff nothing. One prolonged as she leaves a berth alongside, and her fog signals, unless she is running
     dark (by night her searchlight off) or holding her weapons for men going in: a boat that hides makes no noise */
  function riverRead(sim     , A     )       {
    const now = sim.time, L = sim.riverCraft || [], vis = visOf(sim, A), fog = sim.weather === 'FOG' || vis < SEA.fogVis, dark = night(sim);
    for (const c of L) {
      const T = c.T || {};
      if (!(T.len >= 12) || !T.engine || c.state === 'SUNK' || c.state === 'GONE') continue;
      let Q = A.ves.get(c.id);
      if (!Q) { Q = { hand: handOf(c.id), until: -1e9, lastAlter: -1e9, state0: c.state, fogNext: null }; A.ves.set(c.id, Q); }
      const was = Q.state0; Q.state0 = c.state;
      const hiding = c.gunsHold === true || (dark && !(c.light && c.light.on));
      if (hiding || c.engineOut) { Q.fogNext = null; continue; }
      const s = () => whistleOf(sim, 'horn:' + c.id, 'boatHorn', { t: 'v', id: c.id, list: 'riverCraft' }, T.len, [.4, 0, 3.2], c.team);
      if (was === 'ALONGSIDE' && c.state === 'AFLOAT') blow(sim, Q, s(), 'P', 'berth');
      if (fog && c.state === 'AFLOAT') {
        if (Q.fogNext == null) Q.fogNext = now + 5 + 20 * M.hh(M.idn(c.id), 67);
        if (now >= Q.fogNext) { const way = Math.abs(c.u || 0) > SEA.way; blow(sim, Q, s(), way ? 'P' : 'PP', way ? 'fogWay' : 'fogStopped'); Q.fogNext = now + Q.hand.fog; }
      } else Q.fogNext = null;
    }
  }

  function seaRead(sim     )       {
    if (!SEA.on) return;
    const A = seaOf(sim), now = sim.time;
    if (sim._ships && sim._ships.length) shipsRead(sim, A);
    if (sim.transports && sim.transports.length) craftRead(sim, A);
    if (sim.riverCraft && sim.riverCraft.length) riverRead(sim, A);
    /* a whistle is din while its signal sounds; the general alarm stops when its time is up */
    const st = M.stateOf(sim);
    for (const s of st.list) {
      if (s.kind === 'generalAlarm') { if (s.on && now > s.until) M.stop(s); continue; }
      if (!s.on || BEEP.devices[s.kind] == null || BEEP.devices[s.kind].pat !== 'signal' || !/^(whistle|horn):/.test(s.key)) continue;
      const last = s.ev.length ? s.ev[s.ev.length - 1] : null;
      if (!last || now > last[0] + last[1]) s.on = false;
    }
  }
  BEEP.readers.push({
    name: 'sea',
    when: (sim     ) => !!((sim._ships && sim._ships.length) || (sim.riverCraft && sim.riverCraft.length) || (sim.transports && sim.transports.length)),
    read: seaRead,
  });
  SEA.placeOn = placeOn; SEA.kindOf = kindOf; SEA.handOf = handOf; SEA.blastsOf = blastsOf; SEA.state = seaOf;
})(typeof globalThis !== 'undefined' ? globalThis : this);

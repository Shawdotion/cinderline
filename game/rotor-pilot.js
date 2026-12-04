/* GENERATED from src/rotor-pilot.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* rotor-pilot.ts (Flown in 7.107): every aircraft of parts flown by its forces through the whole of its flight, and its
   crew's hands on the controls where flying is hardest: the approach, the landing, the take-off and the hover.

   Until now only the gunships were flown by their forces (In hot 7.12). A transport followed its route at its type's
   set rates (rotors.ts fly); its approach braked as sqrt(2 a d) and came straight down, and it was "wheels down" the
   step it was under 0.6 m, however fast it was sinking; its take-off added height at seven tenths of its climb rate; a
   hover's wander was two sine waves. Here every aircraft of parts flies on flight.ts's forces wherever rotors.ts flies
   it, and the pilot flies it:

     THE AIRFRAME    the rotor's thrust by blade element and momentum theory, the ground under the disc (Cheeseman and
                     Bennett), the battle's own wind it flies through (air.ts), its engines' power, its wheels on the
                     ground (flight.ts onWheels).
     HIS HANDS       his cyclic points the rotor where the acceleration he wants needs it (flight.ts rotorStep, as before);
                     his collective is a hand. It goes where he believes the thrust he needs puts it, as he knows his
                     aircraft clear of the ground, and is corrected by what he sees the vertical speed do (a hand that
                     integrates its error), late by the time a hand takes and never quite still. Coming down into ground
                     effect the cushion lifts it a little, and he takes it off a moment late.
     THE APPROACH    planned at its start: a glide path steep enough to clear what stands near the way in (EST 8 degrees,
                     no more than 25), a deceleration the task asks for (EST 0.12 g; 0.2 g into a zone that may be hot;
                     0.3 g down at once), the last of his route already flown slower so that he arrives able to stop.
                     Flown by what he reads: the distance and the height, each wrong by a share of itself by his skill and
                     the light (sigma, untrained a quarter, the best a twentieth; at night, with goggles, 1.3 times that),
                     which shrinks as the thing he judges does; the speed he wants is what stops him at the spot,
                     sqrt(2 a d); the height his glide path's; the sink no more than a slow aircraft takes without
                     settling into its own wash (EST 2 m/s under 15 m/s through the air).
     THE GO-AROUND   too fast to stop by the spot with what the airframe can pull, or far too high to get down, he goes
                     round and comes in again on the same line (at most three times; then he puts it down as he can).
     THE LANDING     over the spot, a hover a metre up; settled, down at a sink that slows as the ground comes up; on the
                     wheels, the collective down (Touchdown 7.120: onto its legs, which take its sink over their stroke,
                     and its weight as the collective comes down: flight.ts onWheels). How it met the ground is judged
                     by one rule (touchdown, the player's hands too): the wheels take a sink to their routine limit, a
                     harder one to their design limit (a hard
                     landing: it flies again), and beyond that the gear gives way and it is a crash on the battle's own
                     line (rotors.ts rotorGround); tipped past 14 degrees from the ground's slope, or sliding across its
                     nose faster than a tyre can be scrubbed, it rolls over.
     THE TAKE-OFF    the collective up to a hover a metre and a half up, a moment's check that it holds there on its
                     power, turned onto the way out, then the nose down along it, climbing clear of what stands ahead.
     THE HOVER       held over a point by his hands: its drift is his and the air's (a novice's wanders metres, the best's
                     well under one).

   Every figure is an estimate (EST) unless a source is named. Deterministic: each aircraft's hands and judgement draw on
   its own small generator (flight.ts F.rng), never the battle's dice. S.rotorFlownModel.on is the switch (in
   S.livingSwitches): off, every aircraft flies, sits and is judged as in 7.101. */
(function (root     ) {
  'use strict';

  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation, P = Sim.prototype;
  const FL = root.CinderFlight, DM = root.CinderDMath, RT = Sim.rotorModel;
  /* (One fleet 7.194) the radius about its middle that holds all its blades (rotors.ts sweepOf: a tilt-rotor's 12.9 m) */
  const swept = (T     )         => RT && RT.sweepOf ? RT.sweepOf(T) : T.rotorR;
  if (!FL || !DM || !RT) return;
  const clamp                                              = CS.clamp;
  const G = 9.81, DEG = Math.PI / 180;
  const wrap                        = FL.wrap;
  const lerp = (a        , b        , t        ) => a + (b - a) * t;
                                     

  /* (Go round 7.123) the switch, made in rotors.ts */
  const GR = Sim.goRoundModel || { on: false };
  /* anyone on a rope or the cable under it */
  const hung = (h     )          => !!(h.rope && h.rope.ropes && h.rope.ropes.some((r     ) => r.men.length) || h.hoist && h.hoist.hung && h.hoist.hung.length);
  const FM = Sim.rotorFlownModel || (Sim.rotorFlownModel = {});
  if (FM.on === undefined) FM.on = true;
  {
    const L = Sim.livingSwitches || (Sim.livingSwitches = []);
    if (!L.includes('rotorFlownModel')) L.push('rotorFlownModel');
  }
  Object.assign(FM, {
    /* the hover over the spot before the last of the descent: the bottom of the fuselage over the ground (m) */
    hover: 1,
    /* the approach's angle: a normal one, the steepest a crew flies to clear what stands round a spot, and the margin it
       keeps over what stands near the way in (m) */
    gamma: { normal: 8 * DEG, max: 25 * DEG, clear: 3 },
    /* the deceleration planned (share of g): a normal approach, one into a zone that may be hot, one down at once */
    decel: { normal: .12, tactical: .2, forced: .3 },
    /* the sink he allows himself by his speed through the air: slow (under slowV, m/s), no more than sinkSlow (m/s, EST:
       a few hundred feet a minute, short of settling into his own wash); from there to fastV it rises to the type's own */
    slowV: 10, fastV: 20, sinkSlow: 2,
    /* the share of a distance and of a height he misreads by eye (sigma), untrained and the best; the light's factor on
       it at night without goggles and with them (every crew of the five types flies with goggles: EST); the height (m)
       above which he reads his radar altimeter (every type of the five has one, EST), and the share of his eye's error
       left to its reading */
    read: { d: [.25, .05], h: [.25, .05], dark: 1.4, goggles: .4, alt: 4, inst: .2 },
    /* his collective hand: its lag (s), its gain on the vertical speed's error (per s) and its integral (per s^2),
       untrained and the best; how often he re-learns where the hover's collective is (s); its tremor (share of travel);
       how much of the ground's cushion under the disc he knows to take off the collective before it lifts him */
    hand: { lag: [.5, .2], kv: [.7, 1.1], ki: [.3, .5], every: .25, shake: [.012, .004], cushion: [.33, 1] },
    /* in the hover over the spot before he lets it down (s), untrained and the best */
    settle: [2, .6],
    /* the last of the descent: the sink he wants for each metre he believes he is up, and its bounds (m/s) */
    down: { k: .6, min: .25, max: 1.2 },
    /* the take-off: the rate up (m/s), the check in the hover (s), the climb-out's angle and its acceleration (m/s^2) */
    up: .8, check: 1, climbOut: 10 * DEG, accel: 1.5,
    /* the share of his height's error he climbs or sinks to put right each second (EST) */
    holdH: .5,
    /* go-arounds before he puts it down as he can */
    rounds: 3,
    /* the touchdown: the sink the wheels take routinely and to their design limit (m/s, EST: the H-60's gear is built
       for 10 ft/s routinely and much more before it gives way; the Mi-8's and the Ka-52's oleos for less); the speed
       across its nose a tyre is scrubbed at before it digs in (m/s), along it (a running landing on rough ground, the
       player's figure), the roll from the ground's slope it tips over a wheel at (rad, EST), the nose down it digs in at
       with speed on, and the nose up its tail strikes first at, and its boom goes at (rad, EST) */
    gear: { mi8: [2.5, 4], h60: [3, 6], dap: [3, 6], hh60: [3, 6], ka52: [2.5, 4.5], default: [2.5, 4.5] }                                    ,
    judge: { side: 3, run: 15, tilt: 14 * DEG, nose: 10 * DEG, tail: 15 * DEG, tailWreck: 25 * DEG },
    /* (Downwash) the pilot in the battle's air, his own dust and smoke: the ground he watches (as far ahead as a look 15
       degrees down from his eye meets it, at least 8 m and at most 300), his
       eye in the airframe (m forward of its point and up), the contrast of the ground's own texture against itself (as a
       man's against soil, smoke.ts SEE), the soft edge in optical depth over which he loses it, the least acceleration his
       seat tells him of (m/s^2: the otoliths' 0.06 in a quiet room, raised in a shaking airframe) over the time they take to
       feel it (s, their own smoothing), the time his eye takes to
       read his drift again (s), the height under which he puts it down blind rather than go round (m), over and above the
       height it takes to stop his sink with what the rotor has to spare (v^2 / 2a, a in m/s^2), how long he takes
       to know the ground has gone, untrained and the best (s), the skill from which he flies a dust landing where he can
       see the ground will give dust, how dusty that is (CinderDownwash dustOf), and the speed it touches down at (m/s);
       all EST */
    blind: { look: 15 * DEG, near: 8, far: 300, eye: [2.2, 1.6], contrast: .3, soft: .5, feel: .3, otolith: .3, see: .3, climb: 3, arrest: 1.5, know: [2, .6], trained: .5, dusty: .25, run: 3 },
    stats: { approaches: 0, touchdowns: 0, hard: 0, crashes: 0, rounds: 0, hoverRounds: 0, lifts: 0, blind: 0, dust: 0, list: []          },
  });

  const say = (sim     , h     , t        ) => { if (!h.dry && sim.rotorSay) sim.rotorSay(h, t); };
  /* the clock it flies by: the battle's, or a copy's own as it is flown ahead (flightTime) */
  const now = (sim     , h     )         => (h.dry ? h.dryT : sim.time);
  const skillOf = (h     )         => clamp(h.skill ?? .75, 0, 1);
  const specOf = (h     ) => FL.ROTOR[h.kind] || FL.ROTOR.h60;
  const groundAt = (sim     , x        , y        )         => FL.ground(sim, x, y);
  /* a draw of about unit size from the aircraft's own generator (three uniforms: a near-normal) */
  const gauss = (F     )         => (FL.rand(F) + FL.rand(F) + FL.rand(F) - 1.5) * 2;

  /* Who it flies: every aircraft of parts with forces of its own, not one under the player's hands, and never a copy
     made of an aircraft for timing (that copy flies on its own state). */
  function wants(sim     , h     )          {
    return FM.on === true && !!h && !!h.type && !!FL.ROTOR[h.kind] && !h.hands && (!h.fm || h.fm.owner === h);
  }

  /* The battle's wind where it is (air.ts), through which it flies; none in a battle without one. (Downwash) Any other
     aircraft's wash where it is, in still air too, but never its own: its rotor's own forces are that (flight.ts). A dry
     run's copy keeps its aircraft's id, so it leaves the same wash out. */
  const WV = { x: 0, y: 0, z: 0 };
  function windAt(sim     , F     , t        )            {
    const A = root.CinderAir, w = sim.wind, RW = Sim.rotorWashModel, h = F.owner, id = h ? h.id : null;
    const others = !!RW && RW.on === true && !!sim.rotorWash && sim.rotorWash.list.some((x     ) => x.id !== id);
    /* (Rigid rotors 7.200) and a gust put into the air (air-events.ts), in still air too */
    const events = !!(sim.airEvents && sim.airEvents.length);
    if (!A || !A.wind || (!w || !(w.x || w.y)) && !others && !events) return null;
    const was = RW ? RW.except : null;
    if (RW) RW.except = id;
    try { A.wind(sim, F.x, F.y, F.z + 2, t, WV); } finally { if (RW) RW.except = was; }
    return [WV.x, WV.y, WV.z];
  }

  /* ---- (Downwash) his eye in the battle's air -------------------------------------------------------------------------- */

  const blindOn = ()          => { const W = Sim.rotorWashModel; return !!W && W.on === true; };
  /* The share of the ground's cues he has: the ground he watches ahead of his nose, seen through the battle's smoke and
     dust (smoke-field.ts depth) by the battle's own rule for seeing through it (smoke.ts: a thing is lost beyond
     tau* = ln(C0 / eps), eps his eye's least contrast in the light he has, finer the better trained he is), over a soft
     edge either side of it. All of it in a battle with nothing in its air. */
  function groundSeen(sim     , h     , F     , sk        )         {
    const Fd = root.CinderSmokeField, SM = root.CinderSmoke, fld = sim.smokeField;
    if (!Fd || !SM || !SM.SEE || !fld || (!fld.smoke.liveCount && !fld.dust.liveCount)) return 1;
    const B = FM.blind, c = DM.cos(F.yaw), s = DM.sin(F.yaw);
    const ex = F.x + c * B.eye[0], ey = F.y + s * B.eye[0], ez = F.z + B.eye[1];
    const up = Math.max(.5, ez - groundAt(sim, ex, ey)), far = clamp(up / DM.tan(B.look), B.near, B.far);
    const lx = ex + c * far, ly = ey + s * far, lz = groundAt(sim, lx, ly) + .1;
    const tau = Fd.depth(fld, ex, ey, ez, lx, ly, lz);
    if (!(tau > 0)) return 1;
    const E = SM.SEE, light = sim.ambientLight ? sim.ambientLight() : 1;
    const eps = (light >= .9 ? E.epsDay : light >= .5 ? E.epsDusk : h.type.nvg === false ? E.epsNight : E.epsNightSight) * (1.4 - .6 * sk);
    return clamp((DM.ln(B.contrast / eps) + B.soft - tau) / (2 * B.soft), 0, 1);
  }
  /* What he knows of where he is and how he moves over the ground. Seeing the ground, all of it, to the step (so a pilot
     in clear air flies exactly as before). Losing it, his eye's reading gives way to what his seat tells him: the
     airframe's acceleration over the ground when it is more than he can feel, and nothing when it is less, so a drift
     that builds slowly builds unknown to him while he believes himself still; seeing it again, his eye reads it back over
     its own time. */
  function sense(sim     , h     , F     , dt        , sk        ) {
    const seen = groundSeen(sim, h, F, sk);
    let K = h.sense;
    const t = now(sim, h);
    if (!K || t - K.t > .5) K = h.sense = { x: F.x, y: F.y, vx: F.vx, vy: F.vy, pvx: F.vx, pvy: F.vy, ax: 0, ay: 0, seen: 1, blindAt: null                 , t };
    /* (what his seat feels is the airframe's acceleration over the time his otoliths take) */
    const q = Math.min(1, dt / FM.blind.otolith);
    K.ax += ((F.vx - K.pvx) / dt - K.ax) * q; K.ay += ((F.vy - K.pvy) / dt - K.ay) * q;
    const ax = K.ax, ay = K.ay;
    K.pvx = F.vx; K.pvy = F.vy; K.seen = seen; K.t = t;
    if (seen >= 1) { K.x = F.x; K.y = F.y; K.vx = F.vx; K.vy = F.vy; K.blindAt = null; return K; }
    if (K.blindAt == null) { K.blindAt = t; if (!h.dry) FM.stats.blind++; }
    const felt = Math.hypot(ax, ay) > FM.blind.feel ? 1 : 0, k = seen * Math.min(1, dt / FM.blind.see);
    K.vx += (1 - seen) * felt * ax * dt + k * (F.vx - K.vx);
    K.vy += (1 - seen) * felt * ay * dt + k * (F.vy - K.vy);
    K.x += K.vx * dt + k * (F.x - K.x); K.y += K.vy * dt + k * (F.y - K.y);
    return K;
  }

  /* ---- his collective hand ------------------------------------------------------------------------------------------ */

  /* Where his hand puts the collective for the vertical speed he wants. He knows where it holds his aircraft at the speed
     and attitude he has (the blade pitch that lifts its weight there, worked out every quarter second as a pilot's feel
     for it would be): clear of the ground as everyone learns it, and the cushion the ground gives under the disc as only
     experience teaches it (a novice a third of it, the best all of it); and how much more lift a little more of it gives.
     The rest is what he sees the vertical speed do: a share of its error and the error's sum (a hand that integrates it),
     so it ends where it must whatever he did not know. His hand is late by its lag and never quite still. On its wheels it
     starts from the bottom. */
  function collective(sim     , h     , F     , vzWant        , air           , dt        )         {
    const S = specOf(h), m = FL.massOf(S, h), sk = skillOf(h), K = FM.hand, HH = h.hurtHands;
    const H = h.hand || (h.hand = { col: NaN, I: 0, ff: .5, dTdc: m * G * 2.5, at: -1e9, w: 0 });
    if (now(sim, h) >= H.at + K.every || !(H.col === H.col)) {
      /* (The conversion 7.196: a tilt-rotor's along its discs' axis, and the weight its wing does not take: in the hover
         its download as well, which he knows from his aircraft as he knows its hover) */
      const r = FL.rho(F.z, sim), Ax = FL.axes(F.yaw, F.th, F.ph), tilt = !!(h.type && h.type.nacelle && F.nac >= 0);
      const U = (tilt ? FL.discAxis(Ax, F.nac) : Ax.U)      ;
      const v     = air ? [F.vx - air[0], F.vy - air[1], F.vz - air[2]] : [F.vx, F.vy, F.vz];
      const Tw = (m * G - (tilt ? F.wing || 0 : 0)) / Math.max(.5, U[2]), zr = F.zr;
      const pitchFor = (z         ) => {
        let lo = 0, hi = 1;
        for (let i = 0; i < 16; i++) { const mid = (lo + hi) / 2; if (FL.bladeThrust(S, FL.pitchOf(S, mid), U, v, r, z) < Tw) lo = mid; else hi = mid; }
        return (lo + hi) / 2;
      };
      const clear = pitchFor(), near = zr != null && zr < 4 * S.R ? pitchFor(zr) : clear;
      H.ff = clear + (near - clear) * lerp(K.cushion[0], K.cushion[1], sk);
      const a = FL.bladeThrust(S, FL.pitchOf(S, clamp(H.ff + .02, 0, 1)), U, v, r), b = FL.bladeThrust(S, FL.pitchOf(S, clamp(H.ff - .02, 0, 1)), U, v, r);
      H.dTdc = Math.max(m * G * .5, (a - b) / .04);
      H.at = now(sim, h);
      if (!(H.col === H.col)) H.col = F.landed ? 0 : H.ff;
    }
    /* (In the seat: his left hand as his wounds leave it) */
    const e = vzWant - F.vz, kv = lerp(K.kv[0], K.kv[1], sk) * (HH ? HH.colGain : 1), ki = lerp(K.ki[0], K.ki[1], sk) * (HH ? HH.colGain : 1);
    /* (no more summing toward a stop the lever is already at) */
    if (!(H.col >= .999 && e > 0) && !(H.col <= .001 && e < 0)) H.I = clamp(H.I + ki * e * dt, -.4 * G, .4 * G);
    const want = clamp(H.ff + m * (kv * e + H.I) / H.dTdc, 0, 1);
    H.col += (want - H.col) * Math.min(1, dt / (lerp(K.lag[0], K.lag[1], sk) * (HH ? HH.colLag : 1)));
    H.w = FL.wander(F, H.w, dt, .8);
    return clamp(H.col + H.w * lerp(K.shake[0], K.shake[1], sk) * (HH ? HH.colShake : 1), 0, 1);
  }
  /* Down on its wheels: the collective lowered to the bottom (EST: over two seconds). */
  function lower(h     , dt        )         {
    const H = h.hand;
    if (!H) return 0;
    H.col = Math.max(0, H.col - dt * .5); H.I = 0; H.w = 0;
    return H.col;
  }

  /* ---- the route, flown by hand --------------------------------------------------------------------------------------- */

  /* The deceleration a crew plans for this landing (m/s^2), by the task and the pilot (the best fly the profile they
     planned; a less sure hand plans a little gentler). */
  const tacticalTask = (t        ) => t === 'insert' || t === 'csar' || t === 'pickup' || t === 'rescue' || t === 'casevac';
  function decelOf(h     )         {
    const D = FM.decel, k = h.task === 'forced' ? D.forced : tacticalTask(h.task) ? D.tactical : D.normal;
    return G * k * (.85 + .15 * skillOf(h));
  }
  /* How far ahead (m) he reads the speed he wants: where his hands' lag puts him, four fifths of the time they take to
     answer (1 / their gain, s) at his speed. Without it he flew the whole of a planned slow-down 2-3 m/s behind it. */
  const ahead_ = (h     )         => .8 * Math.hypot(h.fm ? h.fm.vx : 0, h.fm ? h.fm.vy : 0) / FL.handGain(skillOf(h));
  /* The rate the ground under him rises at his speed over the ground (m/s), read a second and a half ahead (EST): what a
     pilot following the ground climbs or sinks for before he is off his height. */
  function terrain(sim     , F     )         {
    const g0 = groundAt(sim, F.x, F.y), g1 = groundAt(sim, F.x + F.vx * 1.5, F.y + F.vy * 1.5);
    return clamp((g1 - g0) / 1.5, -6, 6);
  }
  /* The most he sinks at a speed through the air (m/s): slow, a helicopter coming down faster than a couple of metres a
     second meets its own wash coming back up and settles into it (the vortex ring), so a pilot keeps his sink low until
     he is well through the speed where the rotor has fresh air (EST: 2 m/s under 10 m/s, the type's own by 20). */
  const sinkMax = (T     , va        )         => va <= FM.slowV ? FM.sinkSlow : va >= FM.fastV ? T.sink : FM.sinkSlow + (T.sink - FM.sinkSlow) * (va - FM.slowV) / (FM.fastV - FM.slowV);
  /* The fastest he can fly down a glide path of slope tg (m/s): at every speed below it the path's own sink, v tg, within
     what he allows himself at that speed (a steep approach into a confined place is flown at a walk: 19 degrees, 5.8 m/s) */
  function pathSpeed(T     , tg        , vIn        )         {
    let v = 0;
    for (let u = .5; u <= vIn; u += .5) { if (u * tg > sinkMax(T, u)) break; v = u; }
    return Math.max(3, v);
  }
  /* (The conversion 7.196) A tilt-rotor's corridor (flight.ts corridorOf: the speeds it flies at, nacelle by nacelle,
     and how hard it slows along its crew's way through it); null for a helicopter. */
  const corrOf = (h     )      => FL.corridorOf && h.type && h.type.nacelle ? FL.corridorOf(specOf(h), h.type) : null;
  /* the corridor's most speed at nacelle angle b (m/s), straight between its 5-degree steps */
  function edgeAt(C     , b        )         {
    const n = C.hi.length, x = clamp(b / C.step, 0, n - 1), i = Math.min(n - 2, Math.floor(x)), t = x - i, a = C.hi[i], c = C.hi[i + 1];
    return a === a && c === c ? a + (c - a) * t : a === a ? a : c === c ? c : 1e9;
  }
  /* The speed from which he stops at the spot in d (m), slowing at a (m/s^2): sqrt(2 a d) for a helicopter. A tilt-rotor
     slows only as hard as its corridor lets it at each speed (in aeroplane mode its drag alone, with its thrust down to
     nothing), so its crew begin to slow kilometres out (flight.ts stopSpeed). */
  function stopFrom(h     , d        , a        )         {
    const C = corrOf(h);
    return C ? FL.stopSpeed(C, d, a) : Math.sqrt(2 * a * d);
  }
  /* What is left of the way to the spot along its route (m). */
  function toGo(h     )         {
    let s = 0, x = h.x, y = h.y;
    for (const p of h.route || []) { s += Math.hypot(p.x - x, p.y - y); x = p.x; y = p.y; }
    if (h.lz) s += Math.hypot(h.lz.x - x, h.lz.y - y);
    return s;
  }
  /* rotors.ts's own `fly` (a point at a speed, a height over what is under it), as flight.ts rotorFly asks it, flown by
     the pilot's hands: the cyclic for the way and the speed, his collective hand for the climb or sink. On a route that
     ends in a landing he flies the last of it no faster than stops him at the spot. Returns the distance left. */
  function fly(sim     , h     , to                          , want        , dt        , wantH         , alt         )         {
    const T = h.type, S = specOf(h), F = FL.rotorState(sim, h);
    const dx = to.x - h.x, dy = to.y - h.y, d = Math.hypot(dx, dy);
    want = Math.min(want, S.vne * ((h.power ?? 1) < 1 ? .75 : 1));
    /* (the speed that stops it at the spot, read where he will be a moment ahead: lead) */
    if (h.state === 'ENROUTE' && h.then === 'land' && h.lz) want = Math.min(want, stopFrom(h, Math.max(0, toGo(h) - ahead_(h)), decelOf(h)));
    /* (The conversion 7.196) a tilt-rotor's crew fly no faster than the corridor's edge for their nacelles as they are
       (a twentieth inside it): accelerating out of a hover the speed waits for the nacelles, never the other way */
    const Cr = corrOf(h);
    if (Cr) want = Math.min(want, .95 * edgeAt(Cr, F.nac >= 0 ? F.nac : h.nacelle >= 0 ? h.nacelle : FL.convertAt(S, Cr, Math.hypot(F.vx, F.vy))));
    /* a point he cannot turn onto at this speed, one inside the circle his bank turns him round (r = v^2 / g tan(bank)),
       he slows for: the arc from his track to it has the radius d / (2 sin e), e his track's error (EST: flown at three
       quarters of his bank). Without it a pilot at 55 m/s went round and round a point 300 m to his side. */
    const vh = Math.hypot(F.vx, F.vy);
    if (vh > 8 && d > 1) {
      const e = Math.abs(wrap(DM.atan2(dy, dx) - DM.atan2(F.vy, F.vx)));
      if (e > .3) want = Math.min(want, Math.max(12, Math.sqrt(d / (2 * DM.sin(Math.min(e, Math.PI / 2))) * G * DM.tan(S.bank) * .75)));
    }
    const vx = d > .5 ? dx / d * want : 0, vy = d > .5 ? dy / d * want : 0;
    const ahead = RT.ahead || 90, clr = RT.clear || 9, c = DM.cos(h.angle), s = DM.sin(h.angle);
    let wh = wantH != null ? wantH : Math.max(T.low, sim.rotorTopNear(h.x + c * ahead * .5, h.y + s * ahead * .5, ahead * .5) + clr);
    if (wantH == null) wh = Math.max(wh, sim.rotorTopNear(h.x, h.y, 14) + clr);
    /* the height: what the ground does ahead of him (it rises or falls under him at his speed, which he sees coming), and
       a share of how far he is off the height he wants (EST: half of it a second, slower than his collective hand can
       follow; the 1.2 a second of rotors.ts's own flying, under a hand, set him bobbing over a valley's side) */
    /* (`alt`: an altitude over the datum held level, a hold's, whatever the ground under it does) */
    const vz = clamp(alt != null ? FM.holdH * (alt - F.z) : terrain(sim, F) + FM.holdH * (wh - h.h), -T.sink, T.climb), air = windAt(sim, F, now(sim, h));
    FL.rotorStep(sim, h, { vx, vy, vz, air, col: collective(sim, h, F, vz, air, dt) }, dt);
    if (F.touch) touched(sim, h, F);
    return d;
  }

  /* ---- the touchdown, one rule ----------------------------------------------------------------------------------------- */

  /* How it met the ground (flight.ts onWheels kept it), judged: 'ok'; 'hard' (the wheels took it, or its tail struck
     first: it flies again); or 'crash' (rotors.ts rotorGround, the battle's crash line, by the sink it met the ground at
     and more for a wheel dug in or a roll): the gear gave way, it was rolled past the angle it tips over a wheel at or slid
     across its nose faster than a tyre scrubs, its nose went in with speed on, or it ran on faster than its wheels take.
     Nose up it meets the ground tail first, as a running landing does at a few degrees: steeply, the tail wheel and the
     boom take a strike; very steeply, the boom goes. The crews' landings and the player's hands (stick.ts) alike. */
  function touchdown(sim     , h     , F     )         {
    const t = F.touch;
    F.touch = null;
    if (!t || h.dry) return 'ok';
    const lim = FM.gear[h.kind] || FM.gear.default, J = FM.judge;
    const vh = t.vh || 0, side = t.side ?? 0, along = Math.sqrt(Math.max(0, vh * vh - side * side));
    const tilt = t.tilt ?? Math.max(Math.abs(h.roll || 0), Math.abs(h.pitch || 0)), roll = t.roll ?? tilt, pitch = t.pitch ?? 0;
    const ST = FM.stats;
    ST.touchdowns++;
    const rec = { id: h.id, kind: h.kind, t: Math.round(sim.time * 10) / 10, vz: Math.round(t.vz * 100) / 100, vh: Math.round(vh * 100) / 100,
      side: Math.round(side * 100) / 100, roll: Math.round(roll / DEG * 10) / 10, pitch: Math.round(pitch / DEG * 10) / 10, skill: skillOf(h),
      miss: h.lz ? Math.round(Math.hypot(h.lz.x - h.x, h.lz.y - h.y) * 10) / 10 : null, rounds: h.apRounds || 0, how: 'ok' };
    if (ST.list.length < 400) ST.list.push(rec);
    const over = roll > J.tilt || side > J.side, nose = -pitch > J.nose && along > 3, run = along > J.run, boom = pitch > J.tailWreck && along > 3;
    if (t.vz > lim[1] || over || nose || run || boom) {
      h.impactV = t.vz + (over || nose ? 2.5 : 0) + Math.max(0, along - J.run) * .25;
      rec.how = 'crash'; ST.crashes++;
      say(sim, h, over ? 'A wheel digs in: it rolls over.' : nose ? 'The nose digs in.' : run ? 'Too fast along the ground: a wheel digs in.'
        : boom ? 'Nose high, the tail meets the ground and the boom goes.' : 'The gear gives way: it meets the ground at ' + t.vz.toFixed(1) + ' m/s.');
      h.hands = null;
      if (sim.rotorGround) sim.rotorGround(h);
      return 'crash';
    }
    let how = 'ok';
    if (pitch > J.tail && along > 3) {
      rec.how = how = 'tail'; ST.tail = (ST.tail || 0) + 1; h.damaged = true;
      const B = h.parts && h.parts.tailBoom; if (B) B.hits++;
      say(sim, h, 'Nose high and fast: the tail strikes the ground first.');
    }
    if (t.vz > lim[0]) { rec.how = how = 'hard'; ST.hard++; h.hardLandings = (h.hardLandings || 0) + 1; say(sim, h, 'A hard landing, ' + t.vz.toFixed(1) + ' m/s.'); }
    return how === 'tail' ? 'hard' : how;
  }
  /* A wheel on the ground where none was meant to be (in the route's flying, the take-off, a go-around): judged the same. */
  function touched(sim     , h     , F     )         { return touchdown(sim, h, F); }

  /* ---- the approach ------------------------------------------------------------------------------------------------------ */

  /* Planned once, as it starts: the line in, the angle down it that clears what stands near it, the deceleration, and
     how wrong he will read his distance and his height this time. `hh`: the height over the spot's ground it is flown
     down to (the hover's before the landing, or a hover's own). */
  function plan(sim     , h     , F     , spot                          , hh        ) {
    const T = h.type, sk = skillOf(h);
    const dx = spot.x - F.x, dy = spot.y - F.y, d = Math.max(1, Math.hypot(dx, dy)), ux = dx / d, uy = dy / d, gz = groundAt(sim, spot.x, spot.y);
    let tg = DM.tan(FM.gamma.normal);
    for (let s = swept(T) + 10; s < Math.min(d, 400); s += 10) {
      const px = spot.x - ux * s, py = spot.y - uy * s;
      const top = sim.rotorTopNear(px, py, swept(T) * .8) + groundAt(sim, px, py) - gz;
      tg = Math.max(tg, (top + FM.gamma.clear - hh) / Math.max(1, s - swept(T) * .5));
    }
    const gamma = Math.min(DM.atan(tg), FM.gamma.max);
    const dark = sim.ambientLight ? 1 - sim.ambientLight() : 0, light = 1 + dark * (h.type.nvg === false ? FM.read.dark : FM.read.goggles);
    /* (In the seat: a man who has lost blood judges worse) */
    const hr = h.hurtHands ? h.hurtHands.read : 1;
    const sd = lerp(FM.read.d[0], FM.read.d[1], sk) * light * hr, sh = lerp(FM.read.h[0], FM.read.h[1], sk) * light * hr;
    if (!h.dry) FM.stats.approaches++;
    return h.ap = { spot: { x: spot.x, y: spot.y }, gz, ux, uy, gamma, tg: DM.tan(gamma), a: decelOf(h), hh,
      ed: clamp(sd * gauss(F), -.6, .6), eh: clamp(sh * gauss(F), -.6, .6), phase: 'IN', since: now(sim, h), set: 0,
      H0: Math.max(T.low * .5, F.z - gz), vIn: Math.max(8, Math.hypot(F.vx, F.vy)), heading: DM.atan2(uy, ux), forced: h.task === 'forced',
      vPath: 0, dInt: 0 };
  }
  /* (the path's own speed, and where he meets the path flying level at the height he came in at) */
  function pathOf(A     , T     ) {
    A.vPath = pathSpeed(T, A.tg, A.vIn); A.dInt = Math.max(0, (A.H0 - A.hh) / A.tg) + 2;
    return A;
  }

  /* Round again: on past the spot, round to the side away from the map's nearer edge, and in on the same line from
     600 m out; the route ends in what the approach was for: the same landing, or (Go round 7.123) the same hover, back
     over its point for its rope or its hoist. A hover's that went round had been handed the landing's ending: at the end
     of the circuit it went to land wherever it had last been told to, or held off, its ropes given up and its men still
     aboard. */
  function goRound(sim     , h     , A     , why        , land = true)         {
    const T = h.type, n = (h.apRounds || 0) + 1, ux = A.ux, uy = A.uy;
    let px = -uy, py = ux;
    const mx = sim.map.w / 2, my = sim.map.h / 2;
    if ((A.spot.x + px * 300 - mx) ** 2 + (A.spot.y + py * 300 - my) ** 2 > (A.spot.x - px * 300 - mx) ** 2 + (A.spot.y - py * 300 - my) ** 2) { px = -px; py = -py; }
    const Hc = Math.max(T.low, A.H0);
    h.route = [
      { x: A.spot.x + ux * 300, y: A.spot.y + uy * 300, h: Hc },
      { x: A.spot.x + ux * 200 + px * 400, y: A.spot.y + uy * 200 + py * 400, h: Hc },
      { x: A.spot.x - ux * 600 + px * 300, y: A.spot.y - uy * 600 + py * 300, h: Hc },
      { x: A.spot.x - ux * 600, y: A.spot.y - uy * 600, h: Hc },
    ];
    h.state = 'ENROUTE'; h.then = land || !GR.on ? 'land' : 'hover'; h.apRounds = n; h.ap = null;
    if (!h.dry) { FM.stats.rounds++; if (!land) FM.stats.hoverRounds++; }
    say(sim, h, why === 'blind' ? 'Lost the ground in the dust: going round.' : 'Too ' + why + ' to stop ' + (land ? 'on the spot' : 'over the point') + ': going round.');
    return 'round';
  }

  /* One step of an approach to `spot` and down to `hh` over its ground: 'flying', and at its end 'held' (a hover's
     approach, settled over its point), 'down' (a landing, on its wheels and stopped), 'round' (a go-around: rotors.ts flies
     its new route) or 'crash'. `heading`: the nose held there over the spot (the way in, by default). */
  function approach(sim     , h     , spot                          , hh        , land         , dt        , heading                )         {
    const T = h.type, S = specOf(h), F = FL.rotorState(sim, h), sk = skillOf(h);
    let A = h.ap;
    /* (a hover's height worked out again as it goes, or a point that moves with a man, keep the approach he planned) */
    if (!A || Math.abs(A.hh - hh) > 1.5 || Math.hypot(A.spot.x - spot.x, A.spot.y - spot.y) > 15) {
      A = pathOf(plan(sim, h, F, spot, hh), T);
      /* (Downwash) a dust landing: where he can see the ground will give dust to his wash and he is trained to it, or after
         losing the ground in it once, he flies the approach on to the ground without a hover, touching down still running
         a little, before his own dust is round him (EST, the brownout landing crews are taught) */
      const DW = root.CinderDownwash;
      A.dust = blindOn() && land && !A.forced && (!!h.dustNext || sk >= FM.blind.trained && !!DW && !!DW.dustNear && DW.dustNear(sim, spot.x, spot.y, 2 * swept(T)) > FM.blind.dusty);
      if (A.dust && !h.dry) FM.stats.dust++;
    }
    A.spot.x = spot.x; A.spot.y = spot.y; A.hh = hh;
    /* (Downwash) where he believes he is and how he believes he moves over the ground: the ground's own while he sees it */
    const K = blindOn() && A.phase !== 'ROLL' ? sense(sim, h, F, dt, sk) : null;
    const px = K ? K.x : F.x, py = K ? K.y : F.y, kvx = K ? K.vx : F.vx, kvy = K ? K.vy : F.vy;
    const dx = spot.x - px, dy = spot.y - py, d = Math.hypot(dx, dy), vs = Math.hypot(kvx, kvy);
    /* his hands make what he believes his velocity is go where he wants it, so the true one is off by his error */
    const cx = K ? F.vx - kvx : 0, cy = K ? F.vy - kvy : 0;
    /* what he reads: the distance by eye; the height by his radar altimeter above a few metres (EST: a share of it as an
       instrument cross-checked is wrong by, the band of a helicopter's radar altimeter and the glance he gives it) and by
       eye below, where he flies the ground itself */
    /* (and by his radar altimeter whenever the ground is lost to his eye) */
    const H = F.z - A.gz, dR = d * (1 + A.ed), byEye = clamp((FM.read.alt - H) / (FM.read.alt - 1), 0, 1) * (K ? K.seen : 1);
    const HR = H * (1 + A.eh * (byEye + (1 - byEye) * FM.read.inst));
    const air = windAt(sim, F, now(sim, h)), va = air ? Math.hypot(F.vx - air[0], F.vy - air[1]) : vs;
    const nose = heading ?? A.heading;
    let vx = 0, vy = 0, vz = 0, yaw                = null;
    /* over the spot: held there by his hands, toward it at no more than a walk */
    const hold = () => { const v = Math.min(1.5, .5 * d); if (d > .05) { vx = dx / d * v; vy = dy / d * v; } yaw = nose; };
    switch (A.phase) {
      case 'IN': {
        /* the speed that stops him at the spot, read where he will be a moment ahead: a pilot flies a planned slow-down
           with his hand already back as the speed begins to fall, by the time his hands take to answer (1 / their gain) */
        /* (and no faster than the path can be flown at once he is on it: slowed to it before he meets it) */
        const dL = dR - ahead_(h), onP = dL <= A.dInt ? A.vPath : Math.sqrt(A.vPath * A.vPath + 2 * A.a * (dL - A.dInt));
        const vR = A.dust ? FM.blind.run : 0;
        const vWant = Math.min(A.vIn, Math.sqrt(vR * vR + 2 * A.a * Math.max(0, dL - 1)), A.forced ? 1e9 : onP), v = d > 8 || A.dust ? vWant : Math.min(vWant, .5 * d + .3);
        if (d > .05) { vx = dx / d * v; vy = dy / d * v; }
        /* on the glide path, no higher than he came in at, and over what stands under the disc short of the spot */
        const Hgp = (A.dust ? 0 : hh) + Math.max(0, dR - 2) * A.tg, onPath = Hgp < A.H0;
        let Hw = Math.min(Hgp, A.H0);
        if (d > swept(T)) Hw = Math.max(Hw, sim.rotorTopNear(F.x, F.y, swept(T) * .8) + groundAt(sim, F.x, F.y) - A.gz + 2);
        /* the path's own descent at his speed, and a gentle correction of what he is off it (a pilot gets back onto his
           glide path over several seconds, not by diving at it) */
        vz = (onPath ? -vs * A.tg : 0) + clamp((.25 + .15 * sk) * (Hw - HR), -2, 2);
        const sink = sinkMax(T, va);
        vz = clamp(vz, -sink, T.climb);
        /* too fast to stop by the spot with what the airframe can pull, or far too high close in: round again */
        /* (Go round 7.123: never with a man on a rope or the cable under it; the crew hold what they have) */
        if (!A.forced && d < 160 && (h.apRounds || 0) < FM.rounds && !(GR.on && hung(h))) {
          const aMax = G * DM.tan(S.pitchUp) * .8;
          if (vs * vs / (2 * aMax) > d + 10) return goRound(sim, h, A, 'fast', land);
          if (d < 40 && H - Hgp > 12) return goRound(sim, h, A, 'high', land);
        }
        if (!A.dust && d < 3 && vs < 1.2 && Math.abs(HR - hh) < 1.5) { A.phase = 'SET'; A.set = now(sim, h); }
        /* (put down at once, and too fast to stop: a run on, onto its wheels; a dust landing on at its walk) */
        if (A.forced && H < hh + 1 && vs > 3) vz = Math.min(vz, -.6);
        if (A.dust && H < hh + 1 && vs > 1) vz = Math.min(vz, -.4);
        break;
      }
      case 'SET': {
        hold();
        vz = clamp(.8 * (hh - HR), -FM.sinkSlow, T.climb);
        if (d > 6 || vs > 3) { A.phase = 'IN'; break; }
        if (now(sim, h) - A.set > lerp(FM.settle[0], FM.settle[1], sk) && vs < .5 && Math.abs(F.vz) < .3) {
          if (!land) { A.phase = 'HELD'; return step(sim, h, F, vx + cx, vy + cy, vz, yaw, air, dt, false) === 'crash' ? 'crash' : 'held'; }
          A.phase = 'DOWN';
        }
        break;
      }
      case 'HELD': {
        hold(); vz = clamp(.8 * (hh - HR), -FM.sinkSlow, T.climb);
        if (d > 6) { A.phase = 'IN'; break; }
        return step(sim, h, F, vx + cx, vy + cy, vz, yaw, air, dt, false) === 'crash' ? 'crash' : 'held';
      }
      case 'DOWN': { hold(); vz = -clamp(FM.down.k * Math.max(0, HR), FM.down.min, FM.down.max); break; }
      case 'ROLL': {
        /* on its wheels: the collective down, the brakes on */
        FL.rotorStep(sim, h, { vx: 0, vy: 0, vz: -1, yaw: nose, air, col: lower(h, dt) }, dt);
        if (F.touch) { if (touchdown(sim, h, F) === 'crash') return 'crash'; }
        return F.landed && Math.hypot(F.vx, F.vy) < .3 && (!h.hand || h.hand.col < .05) ? 'down' : 'flying';
      }
    }
    /* (Downwash) the ground gone in his own dust while he is still high enough to stop his sink and climb out of it, once he knows it: round
       again, and the next time a dust landing; lower than that he puts it down as he holds it. A hover for a rope or a
       hoist is held as he can. */
    if (K && land && K.seen < .2 && K.blindAt != null && !A.forced && !A.dust && H > FM.blind.climb + (F.vz < 0 ? F.vz * F.vz / (2 * FM.blind.arrest) : 0) && (h.apRounds || 0) < FM.rounds &&
        now(sim, h) - K.blindAt > lerp(FM.blind.know[0], FM.blind.know[1], sk)) { h.dustNext = true; return goRound(sim, h, A, 'blind'); }
    return step(sim, h, F, vx + cx, vy + cy, vz, yaw, air, dt, land);
  }
  function step(sim     , h     , F     , vx        , vy        , vz        , yaw               , air           , dt        , land         )         {
    FL.rotorStep(sim, h, { vx, vy, vz, yaw, air, col: collective(sim, h, F, vz, air, dt) }, dt);
    if (F.touch) {
      const r = touchdown(sim, h, F);
      if (r === 'crash') return 'crash';
      if (h.ap && land) h.ap.phase = 'ROLL';
    }
    return 'flying';
  }

  /* ---- what rotors.ts asks ------------------------------------------------------------------------------------------- */

  /* The landing (state APPROACH): 'flying', 'down', 'round' or 'crash'. */
  function land(sim     , h     , dt        )         {
    const r = approach(sim, h, h.lz, FM.hover, true, dt);
    if (r === 'down') { h.ap = null; h.apRounds = 0; h.dustNext = false; }
    return r;
  }
  /* A hover over a point (state HOVER): its distance from it, and whether it is settled there. */
  function hoverAt(sim     , h     , at                          , height        , heading               , dt        )          {
    return approach(sim, h, at, height, false, dt, heading) === 'held';
  }
  /* On its wheels and still (LANDED, UNLOADING, BOARDING, PARKED, STARTING, STOPPING): its collective down and its
     attitude the ground's. (Touchdown 7.120) Its weight settled on its legs over their stroke (flight.ts rotorSettle):
     it had been set at rest the step it was down, whatever it was still sinking at, and whatever its rotor still lifted. */
  function sit(sim     , h     , dt        ) {
    const F = FL.rotorState(sim, h), g = groundAt(sim, F.x, F.y), sl = FL.slopeOf(sim, F.x, F.y, F.yaw), k = Math.min(1, dt * 3);
    F.vx = 0; F.vy = 0; F.p = 0; F.q = 0; F.r = 0;
    FL.rotorSettle(sim, h, dt);
    F.touch = null;
    F.th += (sl.pitch - F.th) * k; F.ph += (sl.roll - F.ph) * k;
    if (h.hand) lower(h, dt);
    h.ap = null; h.h = F.z - g; h.speed = 0; h.vz = F.vz; h.pitch = F.th; h.roll = F.ph;
    F.xW = h.x; F.yW = h.y; F.hW = h.h; F.aW = h.angle; F.sW = h.speed;
  }
  /* The take-off (state LIFTING): true when it is up and on its way (ENROUTE). */
  function lift(sim     , h     , dt        )          {
    const T = h.type, F = FL.rotorState(sim, h), air = windAt(sim, F, now(sim, h));
    let L = h.takeoff;
    /* (from the ground, up into a hover a metre and a half up; from a hover, held where it is) */
    if (!L) { L = h.takeoff = { phase: 'UP', x: F.x, y: F.y, t: now(sim, h), yaw: F.yaw, top: Math.max(FM.hover + .5, h.h) }; if (!h.dry) FM.stats.lifts++; }
    const wp = h.route && h.route[0], goal = wp ? DM.atan2(wp.y - F.y, wp.x - F.x) : F.yaw;
    const ex = L.x - F.x, ey = L.y - F.y, e = Math.hypot(ex, ey), hv = Math.min(1.5, .5 * e);
    let vx = e > .05 ? ex / e * hv : 0, vy = e > .05 ? ey / e * hv : 0, vz = 0, yaw                = L.yaw;
    const top = L.top;
    switch (L.phase) {
      case 'UP': vz = FM.up; if (h.h >= top) { L.phase = 'CHECK'; L.t = now(sim, h); } break;
      case 'CHECK': vz = .8 * (top - h.h); if (now(sim, h) - L.t > FM.check) L.phase = 'TURN'; break;
      case 'TURN': vz = .8 * (top - h.h); yaw = goal; if (Math.abs(wrap(goal - F.yaw)) <= (RT.liftTurn || .5)) L.phase = 'GO'; break;
      case 'GO': {
        const vs = Math.hypot(F.vx, F.vy), vW = Math.min((wp && wp.v) || h.cruise || T.cruise, vs + FM.accel * 1.5);
        vx = DM.cos(goal) * vW; vy = DM.sin(goal) * vW; yaw = null;
        const c = DM.cos(goal), s = DM.sin(goal), hw = wp && wp.h != null ? wp.h : Math.max(T.low, sim.rotorTopNear(F.x + c * 60, F.y + s * 60, 40) + (RT.clear || 9));
        vz = clamp(Math.min(vs * DM.tan(FM.climbOut) + 1, terrain(sim, F) + FM.holdH * (hw - h.h)), -1, T.climb);
        if (h.h >= hw - .5 || h.h >= T.low - .5) { h.takeoff = null; return true; }
        break;
      }
    }
    FL.rotorStep(sim, h, { vx, vy, vz, yaw, air, col: collective(sim, h, F, vz, air, dt) }, dt);
    if (F.touch && L.phase !== 'UP') touched(sim, h, F); else F.touch = null;
    return false;
  }
  /* How long it would take from where it is to wheels down (s), its route flown as laid: a copy flown ahead by the same
     forces and hands on its own state and its own clock, nothing else in the battle touched (no judging, no word said).
     The copy carries the aircraft's own flight state, hand, approach and tremor's generator, so flown at the battle's
     step it is on its wheels on the step the aircraft will be, unless something in the battle comes between. out.desc:
     how long until it is within 22 m of its spot (the last of the descent, for the cabin's men).
     (The Mi-8, rebuilt 7.237) `plan`: a planner's time, the approach flown in as it is planned and never round again (the
     copy's go-arounds spent, so that its pilot puts it down as he can, as after his last). A go-around is chance, which a
     plan does not know of: one met on a knife-edge at the end of the route (too fast to stop by a hair) cost a copy a
     circuit, some 75 s, that the aircraft itself never flew, and the river's raid, timed by it, sent its last assault
     first and the rest a minute late. The cabin's own reckoning (rotors.ts rotorTouchdownAhead) is no plan: it keeps them. */
  function flightTime(sim     , h     , dt        , enroute                                        , max        , out      , plan          )         {
    const c      = { ...h, route: h.route.map((p     ) => ({ ...p })), dry: true, dryT: sim.time, evade: null, sense: h.sense ? { ...h.sense } : null };
    if (plan) c.apRounds = FM.rounds;
    c.fm = h.fm && h.fm.owner === h ? { ...h.fm, owner: c, touch: null } : null;
    c.hand = h.hand ? { ...h.hand } : null;
    c.ap = h.ap ? { ...h.ap, spot: { ...h.ap.spot } } : null;
    c.takeoff = h.takeoff ? { ...h.takeoff } : null;
    for (let n = 1; n * dt <= max; n++) {
      c.dryT += dt;
      if (c.state === 'GONE' || c.state === 'DOWN') return max;
      if (c.route.length) { c.state = 'ENROUTE'; enroute(sim, c, dt); continue; }
      if (!c.lz) return n * dt;
      c.state = 'APPROACH';
      if (out && out.desc == null && Math.hypot(c.lz.x - c.x, c.lz.y - c.y) < 22) out.desc = n * dt;
      const r = land(sim, c, dt);
      if (r === 'down') return n * dt;
      if (r === 'crash') return max;
      /* (Touchdown) a go-around's first step flown in the step it is called, as the battle flies it (rotors.ts
         rotorsStep); the end of a route is handed to its approach in the same step above */
      if (r === 'round') enroute(sim, c, dt);
    }
    return max;
  }

  /* ==== (The rotor's own speed 7.204) BOTH ENGINES GONE: THE AUTOROTATION, FLOWN ======================================

     Until now an aircraft whose engines had both gone came down by a rule (rotors.ts rotorFall 'autorotates': a set sink
     and speed, the ground met at 3.4 m/s or by the H-V diagram's two sides). Here its pilot flies it down on its forces
     as he is taught to (the FAA's Helicopter Flying Handbook, ch. 11; every type's own manual says it in its own words),
     the rotor's own speed in his hands (flight.ts spinStep):

       KNOWING      in his own time (AR.know: the yaw as the torque goes, the quiet, the low-rotor horn); until then the
                    collective stays where it was, and the rotor slows.
       THE ENTRY    the collective down, to the bottom while the rotor is slow, and at speed the cyclic a little back,
                    the nose held up so the air meets the disc from below and turns it again; slow, as from a hover, the
                    nose straight down for speed.
       THE GLIDE    toward the clearest ground ahead within his reach, at the speed of its least power (the bottom of
                    its own power curve, bestOf: the slowest sink); the collective holds the rotor's speed (lowered, the
                    air coming up through the disc turns it faster; raised, it slows), the cyclic the speed.
       THE FLARE    at the height he judges (his eye, his radar altimeter in it: FM.read) that the speed he has takes to
                    lose at the nose-up he flares to, at the sink a flare holds: the nose up to bleed the speed, the disc
                    meeting more air, the rotor turning faster and the sink slowing (less nose up when it begins to
                    climb).
       THE CUSHION  near the ground, level, the collective pulled: the rotor's stored turn spent to stop the sink at a
                    steady deceleration as the wheels come down to the ground (the hand of his landings, `collective`).

     In a hover lower than AR.low there is no glide to be had: he holds the collective and spends the rotor on the
     cushion. Nobody at the controls (inseat.ts): the collective where the last hand left it, and nothing else. How it
     ends is the touchdown's own judge (touchdown, above): a landing, a hard one or a crash, and everybody aboard takes
     it as rotors.ts rotorGround gives it. A man's own hands (stick.ts) fly it themselves. A tilt-rotor keeps the rule
     for now. Every figure EST. */
  const AR = FM.autorotation = {
    /* how long he takes to know (s), untrained and the best */
    know: [2, .8],
    /* the rotor's speed he holds in the glide, and its band in the flare (share of its rated); his collective's travel
       for each unit off it in the glide, untrained and the best, and in the flare a second (EST) */
    om: 1.02, omLow: .95, omFlare: 1.15, kp: [1.5, 2.5], kBand: 2,
    /* the entry: the nose held up this much (rad) until the rotor is back within this of its speed, or this long (s) */
    entry: 3 * DEG, entryOm: .04, entryMax: 4,
    /* the glide flown on the attitude, not on a speed loop (with no thrust of his own to spend, a nose put down to gain
       speed takes the air from under the disc): the nose this much down (rad), moved this much for each m/s off the speed
       he wants (rad), never further than this (rad) unless he is this far short of it (m/s) */
    glide: -1 * DEG, kV: .6 * DEG, glideMax: 8 * DEG, slowBy: 10,
    /* in a hover lower than `low` (m) and slower than `slow` (m/s): the cushion only (no height to dive for speed in) */
    low: 15, slow: 8,
    /* the flare: the nose up it is flown at (rad: past the crew's everyday limit, as a flare is), the sink he expects through it
       (m/s), its deceleration's share of the nose-up's g tan(pitch) (less: the disc's pull falls away as the speed goes), the share
       of g its pull takes off the sink, and the time the nose takes to come up (s); levelled at this airspeed (m/s: a run-on
       landing's, the touch with some speed left that a heavy helicopter is taught, its rotor's turn saved for the cushion)
       or this height (m), a little nose up (rad), or slower than `backV` (m/s) once the sink has come back `back` (m/s)
       over the least it fell to in the flare */
    pitch: 25 * DEG, flareSink: 3, flareK: .75, flareUp: .4, flareLead: 1.2, levelV: 10, levelH: 6, level: 7 * DEG, backV: 25, back: 1.5,
    /* the climb he calls a balloon (m/s: half the flare) */
    balloon: .5,
    /* the cushion: begun where the sink stops at this deceleration (m/s^2) to a touch at `touch` (m/s), at the share of
       that height he judges it at, untrained and the best (the untrained late); the most he pulls (share of the weight:
       the blades stall first) */
    cushA: 4, touch: .5, pullMax: 2.5, cushion: [.6, 1],
    /* the deceleration under which he lets it settle rather than pull (m/s^2), and the share of its weight he holds it at
       meanwhile (EST) */
    cushGo: 1.5, settle: .8,
    stats: { entries: 0, landed: 0, hard: 0, crashed: 0, wet: 0, list: []          },
  };
  const AIRBORNE                          = { ENROUTE: true, APPROACH: true, HOVER: true, HOLDING: true, LIFTING: true, ORBIT: true, ATTACK: true, CLEAR: true, GO: true, DEPLOY: true };
  /* The speed of its least power in level flight (m/s): the bottom of its own power curve, its slowest sink with no
     engines; worked out once a type from its own rotor and drag (flight.ts powerFor) */
  /* and its sink there with no engines (m/s): the power the rotor takes in level flight is what the fall must give it,
     m g w = eta P */
  const BEST                                              = {};
  function bestOf(h     )                              {
    if (BEST[h.kind]) return BEST[h.kind];
    const S = specOf(h), m = S.mass, r = 1.225;
    let best = 20, least = Infinity;
    for (let V = 10; V <= Math.min(70, S.vne); V += 1) {
      const D = .5 * r * S.f * V * V, T = Math.hypot(m * G, D), U     = [D / T, 0, m * G / T];
      const P = FL.powerFor(S, T, U, [V, 0, 0], r, undefined, 1, true);
      if (P < least) { least = P; best = V; }
    }
    return BEST[h.kind] = { V: best, sink: FL.ETA * least / (m * G) };
  }
  /* Both engines gone (rotors.ts rotorFail): true when it is flown down, by its crew or by a man's own hands; false for
     the rule (its forces not flying it, on the ground, a tilt-rotor, or the switch off) */
  /* (The torque 7.207) `why`: 'engines' (both gone), or 'tail' (the tail rotor or its shaft gone: the engines still turn
     the rotor and their torque turns the aircraft, until he knows and closes the throttles; then it is the same
     autorotation, with nothing left to turn it) */
  function autorotate(sim     , h     , why         )          {
    const RS = Sim.rotorSpeedModel;
    if (!RS || RS.on !== true || FM.on !== true || !h || !h.type || !FL.ROTOR[h.kind] || h.type.nacelle || h.dry) return false;
    if (h.hands) { say(sim, h, 'Both engines out: lower the collective.'); return true; }
    if (!h.fm || h.fm.owner !== h || !AIRBORNE[h.state]) return false;
    const F = h.fm, S = specOf(h), m = FL.massOf(S, h), sk = skillOf(h), HH = h.hurtHands;
    /* (on its wheels already: the rule puts it down where it stands) */
    if (F.landed && (F.wow || 0) > .5) return false;
    F.touch = null;
    const low = (h.h || 0) < AR.low && (h.speed || 0) < AR.slow;
    /* the collective where his hand has it: the pitch of the thrust it has now */
    const col = FL.collectiveFor(sim, h, F.T > 0 ? F.T : m * G);
    /* his eye's error on his height for this descent (his radar altimeter's above its height) */
    const read = ((h.h || 0) > FM.read.alt ? FM.read.inst : 1) * lerp(FM.read.h[0], FM.read.h[1], sk) * (HH ? HH.read : 1);
    /* the ground he makes for: the clearest ahead along his way, within what the glide reaches (its height times the
       glide's own ratio, the best speed over its sink: an H-60's some 3.8) */
    const B = bestOf(h), way = (h.speed || 0) > 5 ? DM.atan2(F.vy, F.vx) : h.angle;
    const reach = Math.max(30, (h.h || 0) * B.V / Math.max(1, B.sink)), d = clamp(.8 * reach, 40, 3000);
    const at = { x: h.x + DM.cos(way) * d, y: h.y + DM.sin(way) * d };
    const spot = sim.rotorSpot ? sim.rotorSpot(at, h.type, .3 * reach) : null;
    h.auto = { why: why || 'engines', t0: now(sim, h), know: lerp(AR.know[0], AR.know[1], sk) * (HH ? HH.colLag : 1), col, phase: low ? 'KNOW-LOW' : 'KNOW',
      bias: gauss(F) * read, best: B.V, sink: B.sink, aim: spot || at, cush: lerp(AR.cushion[0], AR.cushion[1], sk), omMin: 1, h0: h.h || 0, v0: h.speed || 0 };
    h.state = 'FALLING'; h.fallHow = 'autorotates'; h.fallFlown = 'auto'; h.fallFrom = h.h; h.fallV = h.speed; h.fallG = null; h.impactV = 0;
    AR.stats.entries++;
    if (RT && RT.stats) RT.stats.downed++;
    say(sim, h, why === 'tail' ? 'The tail rotor is gone: it turns on its own torque.' : 'Both engines out: autorotating.');
    return true;
  }
  /* One step of it down (rotors.ts, state FALLING): true while it is flown */
  function flyDown(sim     , h     , dt        )          {
    const A = h.auto, F = h.fm;
    if (!A || !F || F.owner !== h) return false;
    const S = specOf(h), m = FL.massOf(S, h), sk = skillOf(h), t = now(sim, h), air = windAt(sim, F, t);
    const g = groundAt(sim, F.x, F.y), hh = F.z - g, hb = Math.max(0, hh * (1 + A.bias));
    const ux = F.vx - (air ? air[0] : 0), uy = F.vy - (air ? air[1] : 0), V = Math.hypot(ux, uy), om = F.om > 0 ? F.om : 1;
    A.omMin = Math.min(A.omMin, om);
    const lag = lerp(FM.hand.lag[0], FM.hand.lag[1], sk) * (h.hurtHands ? h.hurtHands.colLag : 1);
    /* his collective: where he feels it gives the pull he wants in the air the rotor meets now (as the landings' hand
       knows its hover's: the blade pitch that lifts it, at the speed the rotor turns), raised from there when the rotor
       turns faster than its band and lowered when slower: the rotor's speed first */
    const hold = (Tw        , lo        , hi        ) => {
      const r = FL.rho(F.z, sim), U = FL.axes(F.yaw, F.th, F.ph).U      , v     = [ux, uy, F.vz - (air ? air[2] : 0)];
      let a = 0, b = 1;
      for (let i = 0; i < 10; i++) { const mid = (a + b) / 2; if (FL.bladeThrust(S, FL.pitchOf(S, mid), U, v, r, undefined, om) < Tw) a = mid; else b = mid; }
      /* (under the band he spends the rotor no further: the pull comes off at three times the gain) */
      const e = om < lo ? 3 * (om - lo) : om > hi ? om - hi : 0;
      const to = clamp((a + b) / 2 + lerp(AR.kp[0], AR.kp[1], sk) * e, 0, 1);
      A.col += (to - A.col) * Math.min(1, dt / lag);
    };
    /* in the flare and after it the collective is left where the glide had it, moved only to keep the rotor in its band */
    const band = (lo        , hi        ) => {
      const e = om < lo ? om - lo : om > hi && F.vz <= AR.balloon ? om - hi : 0;
      A.col = clamp(A.col + AR.kBand * e * dt, 0, 1);
    };
    /* the cushion when he believes his wheels as close to the ground as their sink takes to stop at its deceleration,
       and his hand's lag on top */
    const sinkNow = Math.max(0, -F.vz), cushionNow = () => hb <= A.cush * sinkNow * sinkNow / (2 * AR.cushA) + sinkNow * lag + .3;
    let vx = F.vx, vy = F.vy, pitch                = null;
    if (!h.handsOff) {
      if ((A.phase === 'KNOW' || A.phase === 'KNOW-LOW') && t - A.t0 >= A.know) {
        /* (slow, as from a hover, no entry to hold: the nose straight down for speed) */
        A.phase = A.phase === 'KNOW-LOW' ? 'CUSHION' : V < A.best - AR.slowBy ? 'GLIDE' : 'ENTRY'; A.te = t; A.omKnown = om;
        /* (The torque 7.207: the tail rotor gone, the throttles closed: no torque left to turn it) */
        if (A.why === 'tail') { h.throttle = 0; say(sim, h, 'Throttles off: autorotating.'); }
      }
      /* the flare's height: what the speed he has takes to lose at the flare's deceleration, at the flare's sink */
      /* (or what the sink it has takes to come down to the flare's, at the flare's pull: whichever is the more; and what
         it sinks while the nose comes up; the sink as he knows his type's glide, a passing burst of it not trusted) */
      const pUp = AR.pitch, sRef = Math.min(sinkNow, 1.3 * A.sink), flareAt = AR.levelH + sRef * AR.flareLead + Math.max(AR.flareSink * Math.max(0, V - AR.levelV) / (AR.flareK * G * DM.tan(pUp)),
        Math.max(0, sRef * sRef - AR.flareSink * AR.flareSink) / (2 * AR.flareUp * G));
      if (A.phase === 'ENTRY') {
        hold(m * G, AR.om, AR.om);
        pitch = AR.entry;
        if (om >= AR.om - AR.entryOm || t - A.te >= AR.entryMax) A.phase = 'GLIDE';
        if (hb <= flareAt) A.phase = 'FLARE';
      }
      if (A.phase === 'GLIDE') {
        hold(m * G, AR.om, AR.om);
        /* toward his ground while it is ahead; past it, on along his way */
        const dx = A.aim.x - F.x, dy = A.aim.y - F.y, d = Math.hypot(dx, dy), ahead = dx * F.vx + dy * F.vy > 0;
        const way = d > 30 && ahead ? DM.atan2(dy, dx) : DM.atan2(F.vy, F.vx);
        vx = DM.cos(way) * A.best; vy = DM.sin(way) * A.best;
        /* (well short of his speed, as from a hover: the nose down as far as the crew ever put it, to gain it) */
        pitch = clamp(AR.glide + AR.kV * (V - A.best), V < A.best - AR.slowBy ? -S.pitchDn : -AR.glideMax, AR.glideMax);
        if (hb <= flareAt) A.phase = 'FLARE';
      }
      if (A.phase === 'FLARE') {
        /* the two decelerations the height left asks for, over the time it gives (the sink coming down evenly to the
           flare's): along, the speed down to a run-on's; up, the sink down to the flare's. The nose splits the pull
           between them, tan(pitch) = a_x / (g + a_z); the collective gives the pull he feels he needs, m sqrt(a_x^2 +
           (g + a_z)^2), the rotor's speed first. Climbing, less of both. Over once the speed is down to a run-on's, the
           ground near, or the sink coming back as the disc loses the air from below */
        const tGo = Math.max(.5, 2 * (hb - AR.levelH) / Math.max(.5, sinkNow + AR.flareSink));
        const ax = Math.max(0, V - AR.levelV) / tGo, az = clamp((sinkNow - AR.flareSink) / tGo, -2, 6);
        const up = F.vz > AR.balloon;
        hold(up ? .8 * m * G : Math.min(m * Math.hypot(ax, G + az), AR.pullMax * m * G), AR.omLow, AR.omFlare);
        vx = 0; vy = 0; pitch = clamp(DM.atan2(ax, G + az) * (up ? .5 : 1), AR.level, pUp);
        A.sinkMin = Math.min(A.sinkMin ?? sinkNow, sinkNow);
        if (V <= AR.levelV || hb <= AR.levelH || V < AR.backV && sinkNow > A.sinkMin + AR.back) A.phase = 'LEVEL';
      }
      if (A.phase === 'LEVEL') {
        band(AR.omLow, AR.omFlare);
        vx = 0; vy = 0; pitch = AR.level;
        if (cushionNow()) A.phase = 'CUSHION';
      }
      if (A.phase === 'CUSHION') {
        /* the pull he sees he needs: the deceleration that stops the sink at the touch's by the ground he believes is
           there, whatever it costs the rotor now; while that is small, he lets it settle and keeps the rotor's turn for it
           (a hovering autorotation held off the ground spends the rotor for nothing) */
        const aReq = Math.max(0, sinkNow * sinkNow - AR.touch * AR.touch) / (2 * Math.max(.3, hb - .2));
        hold(aReq < AR.cushGo && hb > .5 ? AR.settle * m * G : Math.min(m * (G + aReq) / Math.max(.7, DM.cos(F.th)), AR.pullMax * m * G), 0, 9);
        vx = 0; vy = 0; pitch = AR.level;
      }
    }
    const was = !!F.landed, vz0 = F.vz, vh0 = Math.hypot(F.vx, F.vy), th0 = F.th, ph0 = F.ph;
    FL.rotorStep(sim, h, { vx, vy, vz: F.vz, yaw: null, air, col: A.col, pitch, spend: true, steep: AR.pitch }, dt);
    /* (onto its legs with no touch recorded, its wheels at the ground as the step began: the touch as it came down) */
    if (!F.touch && !was && F.landed) F.touch = { vz: Math.max(0, -vz0), vh: vh0, tilt: Math.max(Math.abs(th0), Math.abs(ph0)), roll: Math.abs(ph0), pitch: th0, t: sim.time };
    /* the ground, or the water */
    if (F.touch) {
      const tv = F.touch.vz, th = F.touch.vh, how = touchdown(sim, h, F);
      if (AR.stats.list.length < 200) AR.stats.list.push({ id: h.id, kind: h.kind, skill: sk, h0: A.h0, v0: A.v0, vz: tv, vh: th, omMin: A.omMin, omKnown: A.omKnown ?? null, how, unflown: !!h.handsOff, t: sim.time });
      if (how === 'crash') AR.stats.crashed++;
      else {
        AR.stats[how === 'hard' ? 'hard' : 'landed']++;
        say(sim, h, how === 'hard' ? 'Down hard on its wheels without its engines.' : 'Down on its wheels without its engines.');
        h.impactV = tv;
        if (sim.rotorGround) sim.rotorGround(h);
      }
    } else if (F.landed && (F.wow || 0) > .5 && Math.abs(F.vz) < .3) {
      /* (settled onto its legs without a touch to judge: down where it stands) */
      h.impactV = 0;
      if (sim.rotorGround) sim.rotorGround(h);
    } else if (sim.rotorWaterImpact && sim.rotorWaterImpact(h)) {
      AR.stats.wet++; h.impactV = Math.max(0, -F.vz);
      if (sim.rotorGround) sim.rotorGround(h);
    }
    return true;
  }
  P.rotorAutorotate = function (h     ) { return autorotate(this, h); };
  /* (The torque 7.207) the tail rotor or its shaft gone (rotors.ts rotorFail): no anti-torque from here on (flight.ts
     reads h.tailLost; a fin shot away, h.finLost, takes its push too) */
  P.rotorTailGone = function (h     , part        ) {
    const RG = Sim.rigidRotorModel;
    if (!RG || RG.on !== true || RG.torque !== true) return false;
    h.tailLost = true; if (part === 'fin') h.finLost = true;
    if (h.state === 'FALLING' || h.state === 'DOWN' || h.state === 'GONE') return true;
    return autorotate(this, h, 'tail');
  };
  P.rotorFlyDown = function (h     , dt        ) { return flyDown(this, h, dt); };

  RT.flown = { wants, fly, land, hoverAt, sit, lift, flightTime, touchdown };
  root.CinderRotorPilot = { model: FM, wants, fly, land, hoverAt, sit, lift, flightTime, touchdown, collective, plan, windAt, autorotate, flyDown, bestOf, AR };
  if (typeof module !== 'undefined') module.exports = root.CinderRotorPilot;
})(typeof globalThis !== 'undefined' ? globalThis : this);

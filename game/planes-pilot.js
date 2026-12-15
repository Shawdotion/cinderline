/* GENERATED from src/planes-pilot.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* planes-pilot.ts (The 172, 7.148, piece 3): the pilot of an aeroplane of Wings in a battle (planes.ts). He flies it
   with its controls and nothing else: the stick, the rudder bar and toe brakes, the throttle, the flap switch, the gear
   lever, the trim wheel and the magnetos. They are the same hands the player has (wings-fly.ts's), each moved no
   faster than a hand moves it. Where the aeroplane goes is its physics' answer to them.

     ON THE GROUND  steering by pure pursuit: a point a few seconds ahead on the line he wants (the taxiway's, the runway's
                    centre line), the nose wheel turned toward it by the rudder bar, the brakes shared by the bar for a
                    tight corner. Speed by the throttle, held back by the brakes.
     THE TAKE-OFF   lined up, the brakes off, full throttle; the centre line held with the rudder against the swing; the
                    nose raised at the handbook's 55 KIAS; then the nose held for Vy (84 KIAS) and the gear up once
                    climbing.
     THE CIRCUIT    flown along its legs (upwind, crosswind, downwind, base, final) by the nonlinear guidance law of Park,
                    Deyst and How (2004) that the radar crews use (aew.ts): a point L1 ahead on the leg, an acceleration
                    toward it of 2 V^2 sin(eta) / L1, the bank that gives it, never more than 30 deg. The rudder keeps
                    each turn balanced. Level on the downwind at 1,000 ft over the field, at the power for 95 KIAS.
     THE APPROACH   abeam the threshold: gear down, flaps 10, power back, a descent of 500 ft a minute; flaps 20 on base;
                    flaps 30 on final, the nose for 65 KIAS and the throttle for a 3.5 deg path to a point 150 m past the
                    landing threshold (a displaced one past the pavement's end, as the field's paint shows him). (Finals)
                    Where the field's PAPI is lit and in sight he flies its lights instead: his eye's angle over its two
                    units, each white above its setting and red below; one of each, he is on its path and holds its
                    sink; two white, high, two red, low, each told as the quarter degree it is at the least.
     THE LANDING    the flare at 6 m: the throttle shut, the sink taken off as the height goes (a sink of the height over
                    1.6 s, never under 0.4 m/s). On the mains, the nose let down, the centre line held. Then the flaps up
                    and full throttle again for a touch-and-go, or the brakes, the run to taxi speed and the way back.
     HIS PITCH      an attitude loop: the elevator on the error from the pitch he wants and on the pitch rate. The trim
                    wheel is its integrator: he winds it toward wherever the stick stays.

   The gains are his skill (EST: a private pilot in current practice), never the aeroplane's. A pilot of less skill would
   be slower and rougher with the same laws. Nothing here moves the aeroplane, and nothing draws the battle's dice. */
(function (root     ) {
  'use strict';

  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation, P = Sim.prototype;
  const W = root.CinderWings, AIR = root.CinderAir, DM = root.CinderDMath, PL = root.CinderPlanes;
  if (!W || !AIR || !DM || !PL) return;
  const PI = Math.PI, DEG = PI / 180, KT = 0.514444, FT = 0.3048, G = 9.80665;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const wrap = (a        ) => { let x = (a + PI) % (2 * PI); if (x < 0) x += 2 * PI; return x - PI; };
  const toward = (v        , t        , r        ) => (v < t ? Math.min(t, v + r) : Math.max(t, v - r));

  const PP = Sim.planePilotModel || (Sim.planePilotModel = {});
  if (PP.on === undefined) PP.on = true;
  /* his speeds (KIAS; the 172RG handbook's: rotate 55, Vy 84, the approach 65 with full flap) and his circuit (EST: the
     usual light aircraft's: 1,000 ft over the field, the downwind 1.3 km off the runway, the turns at 30 deg) */
  PP.fly = Object.assign({ rotate: 55, vy: 84, cruise: 95, down: 80, base: 75, final: 65, taxi: 5, taxiTurn: 3, height: 1000 * FT, offset: 1300, upwind: 700,
    extend: 1300, glide: 3.5 * DEG, aim: 150, flare: 6, bankMax: 30 * DEG, L1min: 250, L1s: 9, circuits: 3, sink: 3.5, tgo: 500, high: 45, plan: 5 * DEG, slow: 85 }, PP.fly || {});
  /* his hands (EST): the attitude loop's gains (elevator rad a rad of pitch, a rad/s of pitch rate; the trim's rate a rad
     of error a second), the bank's, the rudder's (aew.ts's crew's), the speeds' and heights' */
  PP.hands = Object.assign({ kth: 1.1, kq: 0.45, ktrim: 0.35, kphi: 1.1, kp: 0.35, kr: 0.8, kb: 1.5, kib: 0.8,
    kthg: 2.6, kv: 0.018, kvi: 0.004, kh: 0.012, kvz: 0.05, kt: 0.06, kti: 0.012, kg: 0.05, kgv: 0.12, ksteer: 2.2, kyaw: 0.6, thMax: 15 * DEG, thMin: -10 * DEG }, PP.hands || {});

  /* the surface angle he wants, as the hand that moves it (wings-fly.ts: the stick's full travel is the surface's) */
  const ctlOf = (rec     ) => rec.b.af.ctl.e.fig;
  const handOf = (want        , lo        , hi        ) => clamp(want >= 0 ? want / hi : want / lo, -1, 1);

  /* ---- the field he flies from (o.A the threshold he lands over, o.B the runway's far end, battle metres; o.z the
     ground's height at the threshold; o.w the runway's width; o.side +1 for a circuit to the right of the landing way,
     -1 to the left; o.taxi the way from where he is parked to the hold short, o.hold where he waits, o.ramp his place) ---- */
  function fieldOf(o     )      {
    const dx = o.B.x - o.A.x, dy = o.B.y - o.A.y, L = Math.hypot(dx, dy), u = { x: dx / L, y: dy / L };
    /* (left of the landing way, in the battle's frame: x east, y south, turned a quarter anticlockwise) */
    const side = o.side || -1, n = side < 0 ? { x: u.y, y: -u.x } : { x: -u.y, y: u.x };
    const F = Object.assign({}, o, { u, n, L, hdg: Math.atan2(u.y, u.x) });
    const at = (p     , a        , b        ) => ({ x: p.x + u.x * a + n.x * b, y: p.y + u.y * a + n.y * b });
    const f = PP.fly;
    /* the circuit's corners: the upwind's end, the crosswind's, the downwind's end beyond the threshold, the base's end on
       the extended centre line; final to the threshold and on along the runway */
    F.circuit = [o.B, at(o.B, f.upwind, 0), at(o.B, f.upwind, f.offset), at(o.A, -f.extend, f.offset), at(o.A, -f.extend, 0), o.A, o.B];
    F.legs = ['upwind', 'crosswind', 'downwind', 'base', 'final', 'runway'];
    /* (Finals) his aiming point past the landing threshold (o.thr metres in from A: a displaced threshold's), its ground's
       height o.zAim; o.papi the field's PAPI for this end */
    F.aimS = (o.thr || 0) + f.aim;
    F.aim = at(o.A, F.aimS, 0);
    return F;
  }
  /* (Finals) What the field shows him of where he lands, read off the battle's own airfield (airstrip.ts) when his is its
     runway in use: the landing threshold (its paint), the ground's height at his aiming point, and the PAPI for the end he
     lands over: its two units, its path, the ground under them, its lens (white above a unit's setting, red below, with
     its few minutes of arc of pink), and whether it is lit. (Towers 7.190) And how bright each unit is toward him: cd(w),
     the candela of a unit showing him w of white (0 red to 1 white) at the step its lights are on (airstrip.ts papiCd). */
  function fieldBook(sim     , o     )      {
    const Fd = sim && sim.airstrip, a = Fd && Fd.active, L = Sim.airstrip;
    if (o.thr != null || !a || !Fd.ends || Math.hypot(o.A.x - a.A.x, o.A.y - a.A.y) > 1) return {};
    const E = Fd.ends.find((e     ) => e.end === -a.s);
    if (!E) return {};
    const thr = Math.abs(E.s0 - E.thr), out      = { thr, zAim: Fd.zAt ? Fd.zAt(E.thr - E.end * PP.fly.aim) : o.z };
    const Pp = Fd.papi && Fd.papi.find((q     ) => q.end === E.name);
    if (Pp && L && L.papiWhite && Pp.units.length === 2) {
      const U = Pp.units, Lt = (L.model && L.model.lights) || {};
      out.papi = { units: U, x: (U[0].x + U[1].x) / 2, y: (U[0].y + U[1].y) / 2, z: Fd.zAt(Pp.s) + (U[0].h || 0), gp: Pp.gp * DEG, spread: Math.abs(U[0].deg - U[1].deg) / 2,
        white: L.papiWhite, lit: () => !!(Fd.lit && Fd.lit.level > 0), dark: () => !!Fd.dark,
        cd: Lt.papiCd && Lt.stepShare ? (w        ) => (Lt.stepShare[Fd.lit ? Fd.lit.level : 0] || 0) * (w * Lt.papiCd[0] + (1 - w) * Lt.papiCd[1]) : null };
    }
    return out;
  }
  /* (Towers 7.190) Whether he has the PAPI in sight from his eye e {x, y, z}, e deg over it: each unit's light at the
     intensity of the colour it shows him, through the battle's own air to his eye's threshold (light-seen.ts), both of them,
     for he reads the pair. Without that law (or with it switched off) the stand-in it replaced: 9.3 km by day and 37 km by
     night (the AIM's 5 and 20 miles for a VASI), whatever the air. */
  const PAPI_AT = { x: 0, y: 0, z: 0 }, PAPI_SEEN      = {};
  function papiSeen(sim     , Pa     , e     , eDeg        )          {
    const LS = root.CinderLightSeen;
    if (!LS || !LS.seen || (LS.model && LS.model.on === false) || !Pa.cd) return Math.hypot(e.x - Pa.x, e.y - Pa.y) < (Pa.dark() ? 37000 : 9300);
    for (const u of Pa.units) {
      const I = Pa.cd(Pa.white(eDeg, u.deg));
      PAPI_AT.x = u.x; PAPI_AT.y = u.y; PAPI_AT.z = Pa.z;
      if (!(I > 0) || !LS.seen(sim, e, PAPI_AT, I, PAPI_SEEN).seen) return false;
    }
    return true;
  }
  const EYE_P = { x: 0, y: 0, z: 0 };
  /* his eye over the centre of gravity (m, up, at pitch theta): his seat's station, the eye 0.55 m over a seated man's own
     centre (EST); a metre where the type has no front seat */
  function eyeUp(rec     , theta        )         {
    const b = rec.b, P = b.af.parts.find((q     ) => q.id === 'front'), rx = P ? P.at[0] - b.cgx : 0, rz = P ? P.at[2] - 0.55 - b.cgz : -1;
    return rx * Math.sin(theta) - rz * Math.cos(theta);
  }

  /* ---- guidance: a point L1 ahead on a polyline, and the bank that turns toward it ---- */
  /* the nearest point of the path from segment i0 on: its segment, its share along it, its distance */
  function nearestOn(path       , x        , y        , i0        )      {
    let best      = null;
    for (let i = Math.max(0, i0); i < path.length - 1; i++) {
      /* (the leg he is on and the next: never a leg further on, however near it lies) */
      if (i > i0 + 1) break;
      const a = path[i], b = path[i + 1], dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1;
      const t = clamp(((x - a.x) * dx + (y - a.y) * dy) / l2, 0, 1), px = a.x + dx * t, py = a.y + dy * t, d = Math.hypot(x - px, y - py);
      if (!best || d < best.d - 1e-9) best = { i, t, d, x: px, y: py };
    }
    return best;
  }
  /* the point s metres further along the path from (segment i, share t) */
  function along(path       , i        , t        , s        )      {
    let a = path[i], b = path[i + 1], seg = Math.hypot(b.x - a.x, b.y - a.y), left = seg * (1 - t);
    while (s > left && i < path.length - 2) { s -= left; i++; a = path[i]; b = path[i + 1]; seg = Math.hypot(b.x - a.x, b.y - a.y); left = seg; t = 0; }
    const tt = clamp(t + (seg > 0 ? s / seg : 0), 0, 1.5);
    return { x: a.x + (b.x - a.x) * tt, y: a.y + (b.y - a.y) * tt };
  }
  /* the L1 law: the bank to fly the path (rad, + right), and where along it he is */
  function l1Bank(rec     , path       , st     )         {
    const p = rec.p, f = PP.fly, Vg = Math.max(15, Math.hypot(p.vx, p.vy));
    const q = nearestOn(path, p.x, p.y, st.leg || 0);
    if (!q) return 0;
    if (q.i > (st.leg || 0)) st.leg = q.i;
    st.xte = q.d;
    /* (L1 by his speed: some nine seconds of it, so a turn at the bank he keeps to starts in time) */
    const L1 = Math.max(f.L1min, f.L1s * Vg), ahead = Math.sqrt(Math.max(L1 * L1 - q.d * q.d, 0.05 * L1 * L1)), ref = along(path, q.i, q.t, ahead);
    const eta = wrap(Math.atan2(ref.y - p.y, ref.x - p.x) - Math.atan2(p.vy, p.vx));
    const dist = Math.max(L1, Math.hypot(ref.x - p.x, ref.y - p.y));
    return clamp(DM.atan(2 * Vg * Vg * DM.sin(eta) / dist / G), -f.bankMax, f.bankMax);
  }

  /* ---- his hands in the air ---- */
  /* the stick for the pitch he wants and the bank he wants, the bar balancing the turn; the trim wheel wound toward
     wherever the stick stays */
  function attitude(rec     , st     , thC        , phC        , dt        )       {
    const K = PP.hands, b = rec.b, E = W.eulerOf(b), h = rec.hands, C = ctlOf(rec);
    const eLo = -C.eLo, eHi = C.eHi, aLo = -C.aLo, aHi = C.aHi, rLo = -C.rLo, rHi = C.rHi;
    const eth = clamp(thC, K.thMin, K.thMax) - E.theta;
    /* the trim: the loop's integral, wound at the wheel (he stops winding at the wheel's stops) */
    h.trim = clamp(h.trim + K.ktrim * eth * dt, -eLo * 0.8, eHi * 0.8);
    const de = h.trim + K.kth * eth - K.kq * b.q;
    h.pitch = toward(h.pitch, handOf(de - h.trim, eLo, eHi), dt * 4);
    const da = K.kphi * (phC - E.phi) - K.kp * b.p;
    h.roll = toward(h.roll, handOf(da, aLo, aHi), dt * 4);
    /* the bar: the yaw a balanced turn has let be, the rest damped, the slip held at nothing (aew.ts's crew's law) */
    const tas = Math.max(15, b.tas || 0), beta = b.beta || 0;
    st.ib = clamp((st.ib || 0) + beta * dt, -0.3, 0.3);
    const dr = -K.kr * (b.r - G * DM.sin(E.phi) / tas) + K.kb * beta + K.kib * st.ib;
    h.yaw = toward(h.yaw, handOf(dr, rLo, rHi), dt * 4);
  }
  /* (2c) the airspeed he flies by: his airspeed indicator's, with all its errors (planes-instruments.ts), as every
     speed the handbook gives him is indicated; the true one's only until its instruments are made */
  const iasOf = (rec     ) => (rec.ins ? rec.ins.asi : rec.p.ias);
  /* the pitch for an airspeed (rad): nose up when too fast, as a pilot climbs or comes down the approach on his speed */
  function pitchForSpeed(rec     , st     , Vt        , base        , dt        )         {
    const K = PP.hands, e = iasOf(rec) - Vt;
    st.iv = clamp((st.iv || 0) + e * dt, -60, 60);
    return base + K.kv * e + K.kvi * st.iv;
  }
  /* the pitch to hold a height (rad), and the throttle to hold a speed */
  function pitchForHeight(rec     , ht        , base        )         {
    const K = PP.hands;
    return base + clamp(K.kh * (ht - rec.p.z) - K.kvz * rec.p.vz, -6 * DEG, 6 * DEG);
  }
  function throttleForSpeed(rec     , st     , Vt        , base        , dt        )         {
    const K = PP.hands, e = Vt - iasOf(rec);
    st.it = clamp((st.it || 0) + e * dt, -40, 40);
    return clamp(base + K.kt * e + K.kti * st.it, 0, 1);
  }

  /* the throttle for a sink (m/s, + up): power off while he comes down faster than he wants, on while slower */
  function throttleForSink(rec     , st     , vzT        , base        , dt        )         {
    const e = vzT - rec.p.vz;
    st.iz = clamp((st.iz || 0) + e * dt, -30, 30);
    return clamp(base + 0.12 * e + 0.03 * st.iz, 0, 1);
  }
  /* the circuit's upwind and crosswind corners, moved out past where he is when a long run has carried him beyond them
     (the turn crosswind comes after the runway, never back over it) */
  function upwindFrom(rec     )       {
    const F = rec.field, f = PP.fly, p = rec.p, s = (p.x - F.B.x) * F.u.x + (p.y - F.B.y) * F.u.y, up = Math.max(f.upwind, s + 400);
    /* (the upwind leg begins where he is, on the runway's line) */
    F.circuit[0] = { x: F.B.x + F.u.x * s, y: F.B.y + F.u.y * s };
    F.circuit[1] = { x: F.B.x + F.u.x * up, y: F.B.y + F.u.y * up };
    F.circuit[2] = { x: F.circuit[1].x + F.n.x * f.offset, y: F.circuit[1].y + F.n.y * f.offset };
  }

  /* the downwind's end, by his height: he turns base where the way left to the aiming point (base, then final) brings him
     down at no more than his steepest planned descent, and never sooner than the circuit's own corner */
  function baseFrom(rec     )       {
    const F = rec.field, f = PP.fly, hw = Math.max(0, wheelsUp(rec)), need = hw / Math.tan(f.plan);
    const e = Math.max(f.extend, need - f.offset - (F.aimS != null ? F.aimS : f.aim));
    F.circuit[3] = { x: F.A.x - F.u.x * e + F.n.x * f.offset, y: F.A.y - F.u.y * e + F.n.y * f.offset };
    F.circuit[4] = { x: F.A.x - F.u.x * e, y: F.A.y - F.u.y * e };
  }

  /* ---- his hands on the ground: the nose wheel toward a point ahead on his line, the speed by throttle and brakes ---- */
  function steer(rec     , st     , path       , Vt        , dt        )       {
    const K = PP.hands, p = rec.p, h = rec.hands, C = ctlOf(rec), b = rec.b;
    const V = Math.hypot(p.vx, p.vy), look = Math.max(7, 2.2 * V);
    const q = nearestOn(path, p.x, p.y, st.gleg || 0);
    if (q && q.i > (st.gleg || 0)) st.gleg = q.i;
    st.xte = q ? q.d : 0;
    const ref = q ? along(path, q.i, q.t, look) : path[path.length - 1];
    const eta = wrap(Math.atan2(ref.y - p.y, ref.x - p.x) - p.angle);
    st.eta = eta;
    /* the bar on the heading's error, the yaw rate damped; a tight corner shares the brakes to that side */
    const dr = K.ksteer * eta - K.kyaw * b.r;
    h.yaw = toward(h.yaw, handOf(dr, -C.rLo, C.rHi), dt * 3);
    /* the speed: slower for a corner, the throttle on the speed, the brakes on more than it */
    const want = Math.abs(eta) > 0.35 ? Math.min(Vt, PP.fly.taxiTurn) : Vt;
    const e = want - V;
    st.it = clamp((st.it || 0) + e * dt, -20, 20);
    h.throttle = toward(h.throttle, clamp(0.08 * e + 0.02 * st.it, 0, 0.55), dt * 0.8);
    const tight = Math.abs(eta) > 0.6 && V < 4;
    h.brake = toward(h.brake, V > want + 1.2 ? clamp(0.25 * (V - want - 1), 0, 0.8) : tight ? 0.35 : 0, dt * 2);
    h.pitch = toward(h.pitch, 0, dt * 2); h.roll = toward(h.roll, 0, dt * 2);
  }

  /* ---- the phases ---- */
  function to(st     , phase        , sim     )       { st.phase = phase; st.since = sim.time || 0; st.iv = 0; st.it = 0; st.ivz = 0; }
  const since = (st     , sim     ) => (sim.time || 0) - (st.since || 0);
  /* the height of his wheels over the runway (m): his centre's over the ground less the legs' reach under it */
  const wheelsUp = (rec     ) => rec.p.agl - 1.29 + rec.b.cgz;

  function flyPlane(sim     , rec     , dt        )       {
    const st = rec.pilot, F = rec.field, f = PP.fly, h = rec.hands, p = rec.p;
    if (!st || !F || !st.phase) return;
    const E = W.eulerOf(rec.b), ias = iasOf(rec), V = Math.hypot(p.vx, p.vy), zr = F.z;
    switch (st.phase) {
      case 'start': {
        /* (Operation 7.151) the handbook's start (POH 4-7): fuel selector BOTH, mixture rich, propeller high rpm, carb heat
           cold, the throttle open a quarter inch, the master on; the key to START until it fires (resting the starter after
           ten seconds of cranking), let go to BOTH; the beacon on, then the radios; the oil pressure up before he moves */
        h.brake = 1; h.gear = 1; h.flap = 0; h.fuel = 3; h.mix = 1; h.prop = 1; h.carb = 0; h.throttle = 0.04; h.master = 1; h.mags = 1;
        const E0 = rec.eng, firing = E0 ? E0.firing && p.rpm > 500 : p.rpm > 500, t0 = since(st, sim);
        if (!firing) { const crank = (t0 % 15) < 10; h.key = crank ? 4 : 3; st.cranked = (st.cranked || 0) + (crank ? dt : 0); }
        else { if (h.key === 4) rec.book.push({ t: sim.time, what: 'started', cranked: +(st.cranked || 0).toFixed(1) }); h.key = 3; h.beacon = 1; if (!st.firedAt) st.firedAt = sim.time; }
        if (st.firedAt && sim.time - st.firedAt > 3) h.avionics = 1;
        const oilOk = !rec.ins || rec.ins.oilP > 25 * 6894.757;
        if (st.firedAt && sim.time - st.firedAt > PP.warm && firing && oilOk) { to(st, 'taxi', sim); st.gleg = 0; }
        break;
      }
      case 'taxi': {
        steer(rec, st, F.taxi, f.taxi, dt);
        const end = F.taxi[F.taxi.length - 1];
        if (Math.hypot(p.x - end.x, p.y - end.y) < 6) { st.ruSet = false; st.ruHold = 0; st.ruNear = 0; to(st, 'runup', sim); }
        break;
      }
      case 'runup': {
        /* stopped short of the runway, the brakes on (POH 4-7): 1,800 rpm; the magnetos one at a time (each drop no more than
           150 rpm, nor 50 between them); the propeller cycled; the carb heat (a drop); then idle */
        h.yaw = toward(h.yaw, 0, dt * 2); h.brake = toward(h.brake, 1, dt * 2);
        /* (2c) and the directional gyro set to his heading, its rotor up to speed by now: (The compass 7.185) to the wet
           compass's, standing still and level on the ground, the magnetic heading the handbook sets it to */
        if (!st.dgSet && root.CinderPlaneInstruments && rec.ins) { root.CinderPlaneInstruments.setDG(rec); st.dgSet = true; }
        const seq = PP.runupSeq, rpmNow = rec.ins ? rec.ins.rpm : p.rpm;
        /* (Finals) he holds his first setting until the tachometer has stood within 50 of 1,800 for two seconds before he
           checks a magneto against it, as a pilot lets it settle (half a minute at the most); the rest follows from there */
        if (!st.ruSet && since(st, sim) - (st.ruHold || 0) >= seq[0][1] - 0.5) {
          st.ruNear = Math.abs(rpmNow - 1800) < 50 ? (st.ruNear || 0) + dt : 0;
          if (st.ruNear >= 2 || (st.ruHold || 0) > 30) st.ruSet = true; else st.ruHold = (st.ruHold || 0) + dt;
        }
        const tr = since(st, sim) - (st.ruHold || 0);
        const stage = seq.find((q     ) => tr >= q[0] && tr < q[1]), what = stage ? stage[2] : tr < seq[0][0] ? 'up' : 'idle';
        if (what === 'idle') h.throttle = toward(h.throttle, 0, dt);
        /* (Failures 7.184) he sets 1,800 and leaves the throttle alone through each check, as the handbook's check is made: a
           drop is what the magneto, the propeller or the heat costs at that throttle, not what his hand gives back */
        else if (what === 'up' || /^set/.test(what)) { st.irpm = clamp((st.irpm || 0) + (1800 - rpmNow) * dt * 0.00002, -0.2, 0.2); h.throttle = toward(h.throttle, clamp(0.18 + (1800 - rpmNow) * 0.0002 + st.irpm, 0, 0.6), dt * 0.3); }
        /* (Failures 7.184) on one magneto he watches the tachometer: falling away by more than 400 (the engine faltering, not
           a drop) he goes straight back to BOTH, as a pilot does before it dies, and keeps the drop he saw */
        if ((what === 'magR' || what === 'magL') && !st['cut' + what] && st.base && st.base - rpmNow > 400) {
          st['cut' + what] = true; st.checks = st.checks || {}; st.checks[what] = Math.round(st.base - rpmNow); st['seen' + what] = true;
        }
        h.key = what === 'magR' && !st.cutmagR ? 1 : what === 'magL' && !st.cutmagL ? 2 : 3;
        h.prop = what === 'prop' ? 0 : 1;
        h.carb = what === 'carb' ? 1 : 0;
        /* (what each check showed, at its end: the rpm against the settled 1,800 before it) */
        if (/^set/.test(what)) st.base = rpmNow;
        if (stage && tr > stage[1] - 0.1 && !st['seen' + what] && what !== 'up' && what !== 'set') { st['seen' + what] = true; st.checks = st.checks || {}; st.checks[what] = Math.round((st.base || 1800) - rpmNow); }
        if (tr > seq[seq.length - 1][1] + 2 && V < 0.3) {
          if (st.checks) rec.book.push({ t: sim.time, what: 'runup', drops: st.checks });
          /* (Failures) the handbook's limits: no more than 150 on either magneto, nor 50 between them; outside them he does
             not take off, and secures the engine where he stands (the taxi back is for later) */
          const c = st.checks || {}, r = c.magR || 0, l = c.magL || 0;
          if (r > 150 || l > 150 || Math.abs(r - l) > 50) { rec.book.push({ t: sim.time, what: 'runup failed', drops: Object.assign({}, c) }); to(st, 'stopped', sim); }
          else { to(st, 'lineup', sim); st.gleg = 0; }
        }
        break;
      }
      case 'lineup': {
        /* (the take-off trim set: the wheel a little nose down of neutral, where it climbs at Vy) */
        h.trim = toward(h.trim, -1.5 * DEG, dt * 0.02);
        steer(rec, st, F.lineup, 3, dt);
        const v = { x: p.x - F.A.x, y: p.y - F.A.y }, s = v.x * F.u.x + v.y * F.u.y;
        if (s > 10 && Math.abs(wrap(p.angle - F.hdg)) < 6 * DEG) { to(st, 'takeoff', sim); st.gleg = 0; }
        break;
      }
      case 'takeoff': {
        /* full throttle, the centre line held; the nose up at rotate speed; airborne, the climb */
        h.brake = 0; h.flap = 0; h.carb = 0; h.mix = 1; h.prop = 1; h.throttle = toward(h.throttle, 1, dt * 0.35);
        const rw = [F.A, F.B, { x: F.B.x + F.u.x * 3000, y: F.B.y + F.u.y * 3000 }];
        const hw = wheelsUp(rec);
        if (p.onGround || hw < 3) {
          /* on the run and in the first metres: the centre line, the nose raised firmly at rotate speed to the climb's
             attitude and held there (no speed law yet: it would push him down to gather speed in ground effect) */
          steer(rec, st, rw, 60, dt); h.brake = 0; h.throttle = toward(h.throttle, 1, dt * 0.35);
          if (!p.onGround) { h.yaw = toward(h.yaw, 0, dt); }
          attitudePitchOnly(rec, st, ias > f.rotate * KT ? 8 * DEG : 0, dt);
          st.iv = 0;
        } else {
          /* climbing away: the nose for Vy, never under 4 deg nor over 12 in the first 60 m */
          let thC = pitchForSpeed(rec, st, f.vy * KT, 8 * DEG, dt);
          if (hw < 60) thC = clamp(thC, 4 * DEG, 12 * DEG);
          attitude(rec, st, thC, l1Bank(rec, rw, st), dt);
        }
        if (!p.onGround && wheelsUp(rec) > 15 && p.vz > 1) h.gear = 0;
        if (!p.onGround && wheelsUp(rec) > 120) { upwindFrom(rec); to(st, 'circuit', sim); st.leg = 0; st.leg0 = 0; }
        break;
      }
      case 'goaround': {
        /* full throttle, the nose for 70 KIAS, the flaps to 20 and then up once climbing, the gear up; along the runway */
        h.throttle = toward(h.throttle, 1, dt * 0.8); h.carb = 0; h.prop = 1; h.mix = 1;
        const rw = [F.A, F.B, { x: F.B.x + F.u.x * 3000, y: F.B.y + F.u.y * 3000 }];
        const climbing = p.vz > 1.5;
        h.flap = toward(h.flap, climbing && since(st, sim) > 4 ? 0 : 20 / 30, dt * 0.3);
        if (climbing && wheelsUp(rec) > 30) h.gear = 0;
        const thC = pitchForSpeed(rec, st, (h.flap > 0.2 ? 70 : f.vy) * KT, 6 * DEG, dt);
        attitude(rec, st, thC, l1Bank(rec, rw, st), dt);
        if (wheelsUp(rec) > 120 && h.flap < 0.05) { upwindFrom(rec); to(st, 'circuit', sim); st.leg = 0; }
        if (p.onGround) to(st, 'rollout', sim);
        break;
      }
      case 'circuit': {
        const phC = l1Bank(rec, F.circuit, st), leg = F.legs[Math.min(st.leg, F.legs.length - 1)];
        st.legName = leg;
        const hp = zr + f.height;
        let thC        ;
        if (leg === 'upwind' || leg === 'crosswind') {
          /* the climb at Vy to circuit height; there, level and the power for the circuit's speed */
          const climb = p.z < hp - 25;
          if (climb) { h.throttle = toward(h.throttle, 1, dt * 0.3); thC = pitchForSpeed(rec, st, f.vy * KT, 8 * DEG, dt); }
          else { thC = pitchForHeight(rec, hp, 2 * DEG); h.throttle = toward(h.throttle, throttleForSpeed(rec, st, f.cruise * KT, 0.45, dt), dt * 0.4); }
        } else if (leg === 'downwind') {
          /* level at circuit height until abeam the threshold; then the gear, the flaps 10 and the descent, 600 ft a
             minute (the power off, the nose for 80 KIAS) */
          const sA = (p.x - F.A.x) * F.u.x + (p.y - F.A.y) * F.u.y;
          const abeam = sA < 0;
          /* (Operation: before landing, POH 4-9: carb heat on before the throttle comes back, mixture rich, propeller high) */
          if (abeam) { h.gear = 1; h.carb = 1; h.mix = 1; h.prop = 1; h.flap = toward(h.flap, 10 / 30, dt); baseFrom(rec); }
          if (abeam && !st.slowed && ias < f.slow * KT) { st.slowed = true; st.iv = 0; st.iz = 0; }
          if (!abeam || !st.slowed) {
            /* level: at the circuit's power before abeam; abeam, the power off and the height held while the speed comes
               back to 85 KIAS (no zoom: the nose raised for the slower speed at once would climb him) */
            thC = pitchForHeight(rec, hp, 2 * DEG);
            h.throttle = toward(h.throttle, abeam ? 0 : throttleForSpeed(rec, st, f.cruise * KT, 0.45, dt), dt * 0.4);
          } else { thC = pitchForSpeed(rec, st, f.down * KT, -1 * DEG, dt); h.throttle = toward(h.throttle, throttleForSink(rec, st, -f.sink, 0.1, dt), dt * 0.5); }
        } else if (leg === 'base') {
          h.gear = 1; h.flap = toward(h.flap, 20 / 30, dt);
          st.slowed = false;
          thC = pitchForSpeed(rec, st, f.base * KT, -2 * DEG, dt);
          h.throttle = toward(h.throttle, throttleForSink(rec, st, -f.sink - 0.5, 0.08, dt), dt * 0.5);
        } else {
          /* final: full flap, the nose for 65 KIAS; the throttle for the path to the aiming point (a sink of the path's,
             more or less by how far above or below it he is) */
          h.gear = 1; h.flap = toward(h.flap, 1, dt);
          const dAim = -((p.x - F.aim.x) * F.u.x + (p.y - F.aim.y) * F.u.y), zA = F.zAim != null ? F.zAim : zr;
          let hgp = zA + Math.max(0, dAim) * Math.tan(f.glide) + 1.29 - rec.b.cgz, vzT = clamp(-V * Math.tan(f.glide) + 0.15 * (hgp - p.z), -6, 0.5);
          /* (Finals) the field's PAPI, lit and in sight (Towers 7.190: its lights seen through the air there is, papiSeen):
             its lights, not his own picture. Where its path puts his centre (for the book and the stable approach's test),
             and what its lights tell him: one white and one red, on it, the path's sink held; two white, at least its
             spread over it; two red, under */
          const Pa = F.papi, Dh = Pa ? Math.hypot(p.x - Pa.x, p.y - Pa.y) : 0;
          st.papi = null;
          if (Pa && Pa.lit() && dAim > 0) {
            const up = eyeUp(rec, E.theta), eDeg = Math.atan2(p.z + up - Pa.z, Dh) / DEG;
            EYE_P.x = p.x; EYE_P.y = p.y; EYE_P.z = p.z + up;
            if (papiSeen(sim, Pa, EYE_P, eDeg)) {
              const whites = Pa.white(eDeg, Pa.units[0].deg) + Pa.white(eDeg, Pa.units[1].deg), told = Dh * Math.tan((whites - 1) * Pa.spread * DEG);
              hgp = Pa.z + Dh * Math.tan(Pa.gp) - up;
              vzT = clamp(-V * Math.tan(Pa.gp) - 0.15 * told, -6, 0.5);
              st.papi = { e: eDeg, whites };
            }
          }
          thC = pitchForSpeed(rec, st, f.final * KT, -2 * DEG, dt);
          h.throttle = toward(h.throttle, throttleForSink(rec, st, vzT, 0.15, dt), dt * 0.6);
          st.hgpErr = p.z - hgp;
          /* not stable (too high, too far off the line, short of the field with the wheels up): round again */
          if ((p.z - hgp > f.high && dAim < 900) || (st.xte > 60 && dAim < 600) || (rec.b.ctl[W.CH.gear] < 0.95 && dAim < 400)) {
            rec.book.push({ t: sim.time, what: 'go-around', high: +(p.z - hgp).toFixed(1), off: +st.xte.toFixed(1) });
            to(st, 'goaround', sim); st.leg = 0;
          } else if (wheelsUp(rec) < f.flare) { to(st, 'flare', sim); st.th0 = E.theta; }
        }
        attitude(rec, st, thC, phC, dt);
        if (p.onGround) to(st, 'rollout', sim);
        break;
      }
      case 'flare': {
        /* the throttle shut; the sink taken off as the height goes */
        h.throttle = toward(h.throttle, 0, dt * 1.5);
        /* (the sink he wants: the height over 2.5 s, never under 0.3 m/s; the nose raised on the sink's error and its
           integral, as he eases the stick back through the round-out and holds it off) */
        const hw = Math.max(0, wheelsUp(rec)), want = -Math.max(0.3, hw / 2.5);
        st.ivz = clamp((st.ivz || 0) + (want - p.vz) * dt, -2, 3);
        const thC = clamp(st.th0 + 0.08 * (want - p.vz) + 0.15 * st.ivz, -4 * DEG, 11 * DEG);
        const rw = [F.A, F.B, { x: F.B.x + F.u.x * 3000, y: F.B.y + F.u.y * 3000 }];
        attitude(rec, st, thC, l1Bank(rec, rw, st) * 0.5, dt);
        if (p.onGround) to(st, 'rollout', sim);
        break;
      }
      case 'rollout': {
        /* (Operation: after landing, carb heat cold) */
        h.carb = 0;
        const rw = [F.A, F.B, { x: F.B.x + F.u.x * 3000, y: F.B.y + F.u.y * 3000 }];
        h.throttle = toward(h.throttle, 0, dt * 2);
        steer(rec, st, rw, 0, dt);
        /* the nose let down; then a touch-and-go, or the brakes */
        attitudePitchOnly(rec, st, 0, dt);
        st.done = (st.done || 0);
        /* (a touch-and-go only with the runway left for it: else the brakes and a full stop) */
        const left = (F.B.x - p.x) * F.u.x + (F.B.y - p.y) * F.u.y;
        if (st.tgo == null) st.tgo = (rec.circuits || 0) < f.circuits && left > f.tgo;
        if (st.tgo) {
          h.brake = 0; h.flap = 0;
          if (since(st, sim) > 2 && rec.b.ctl[W.CH.flap] < 10.5 * DEG) { rec.circuits = (rec.circuits || 0) + 1; st.tgo = null; to(st, 'takeoff', sim); }
        } else {
          h.brake = V > PP.fly.taxi + 1 ? toward(h.brake, 0.6, dt) : toward(h.brake, 0, dt);
          if (V < PP.fly.taxi + 0.5) { rec.circuits = 0; st.tgo = null; to(st, 'stopped', sim); h.flap = 0; }
        }
        break;
      }
      case 'race': {
        /* (The race 7.152) the course's line through its gates (airrace.ts), its L1 point some six seconds ahead, banked as hard
           as a race pilot dares; the height of the gate he is making for; wide open, propeller high, rich, gear and flaps up */
        const R = F.race; if (!R) break;
        const AR = root.CinderSim.Simulation.airRaceModel || {}, Vg = Math.max(20, Math.hypot(p.vx, p.vy));
        /* (after his finish, as the race's book has it, he throttles back to a cruise and goes round again at the high
           gates' height while the others finish, the last lap's points flown over and over: the line runs a lap past the
           race and then away, and the first racer home flew away along it, off the battle's ground) */
        const me = sim.airRace && sim.airRace.racers ? sim.airRace.racers.find((r     ) => r.id === rec.id) : null, home = !!(me && me.finished != null);
        h.gear = 0; h.flap = 0; h.brake = 0; h.throttle = home ? toward(h.throttle, AR.cool || 0.65, dt * 0.3) : 1; h.mix = 1; h.prop = 1; h.carb = 0;
        /* (Race day) a bend his speed will not take at his bank: the throttle closed until he is down to what it allows,
           braking by his own drag (v^2 = vc^2 + 2 a d to the gate he is making for, AR.slow), open again a little under it */
        if (!home && me && me.vc) {
          const G0 = R.gates[me.gate % R.gates.length], vc = me.vc[G0.i], SL = AR.slow || { a: 1.5, hyst: 3 };
          const dg = Math.hypot(G0.x - p.x, G0.y - p.y), want = Math.sqrt(vc * vc + 2 * SL.a * Math.max(0, dg - 50));
          if (Vg > want) st.coast = true; else if (Vg < want - SL.hyst) st.coast = false;
          if (st.coast) h.throttle = 0.15;
        }
        const perLap = 3 * R.gates.length;
        if (home && (st.leg || 0) >= 1 + perLap * (R.laps || 2) + 3) st.leg -= perLap;
        const q = nearestOn(R.path, p.x, p.y, st.leg || 0);
        if (q) {
          if (q.i > (st.leg || 0)) st.leg = q.i;
          /* (Race day) a laid course's own look (airrace.ts AR.look), else the ring's */
          const L1 = R.look ? Math.max(R.look[0], R.look[1] * Vg) : Math.max(200, 6 * Vg), ahead = Math.sqrt(Math.max(L1 * L1 - q.d * q.d, 0.05 * L1 * L1)), ref = along(R.path, q.i, q.t, ahead);
          const eta = wrap(Math.atan2(ref.y - p.y, ref.x - p.x) - Math.atan2(p.vy, p.vx)), dist = Math.max(L1, Math.hypot(ref.x - p.x, ref.y - p.y));
          /* (Race day) as hard as a race pilot dares in this mark (airrace.ts AR.bankOf), else the race's own limit */
          const bk = (AR.bankOf && AR.bankOf[rec.mark]) || AR.bank || 1;
          const phC = clamp(DM.atan(2 * Vg * Vg * DM.sin(eta) / dist / G), -bk, bk);
          const nx = R.path[Math.min(R.path.length - 1, (st.leg || 0) + 1)], g = nx && nx.gate != null ? R.gates[nx.gate] : R.gates[0];
          /* (and never lower than the band's floor over the highest ground he will cross in the next ten seconds: he looks
             ahead along his track, as a pilot low over rolling country does) */
          let floor = -1e9;
          /* (Race day) the band's floor of the gate he is making for, where the course gives each gate its own (a low gate's
             10 m: held at the ring's 60 m, nobody could have flown under the wires' height) */
          const lo = g && g.lo != null ? g.lo : AR.lo || 60;
          for (const tt of [2, 4, 6, 8, 10]) floor = Math.max(floor, AIR.groundAt(sim, p.x + p.vx * tt, p.y + p.vy * tt) + lo + 20);
          attitude(rec, st, pitchForHeight(rec, Math.max(home ? g.g + (AR.high || 300) : g.zc, floor), 2 * DEG) + Math.min(0.12, (1 / Math.max(0.3, DM.cos(E.phi)) - 1) * 0.05), phC, dt);
        }
        break;
      }
      case 'stopped': {
        /* (Operation: securing, POH 4-9: the radios off, the mixture to idle cut-off, the key off once it has stopped, the
           master off) */
        h.brake = 1; h.throttle = 0; h.carb = 0; h.avionics = 0;
        if (since(st, sim) > 20) { h.mix = 0; if (p.rpm < 30) { h.key = 0; h.mags = 0; h.beacon = 0; h.master = 0; } }
        break;
      }
    }
    /* (Carb ice 7.158) his watch on the manifold gauge, as the 172RG's handbook has it: its constant-speed propeller hides
       ice from the tachometer, so ice shows as the manifold pressure falling for no reason. With the throttle held still
       ten seconds, the best it gave him is his mark; 1.5 inHg under it is ice, and he pulls the carb heat full on for a
       minute, then cold again, and marks afresh */
    const Ec = rec.eng;
    if (Ec && Ec.pm > 0 && !p.onGround && rec.state === 'flying') {
      const mp = Ec.pm / 3386.39, w = st.carbW || (st.carbW = { thr: h.throttle, ref: mp, at: sim.time, on: 0 });
      if (!w.on && (Math.abs(h.throttle - w.thr) > 0.02 || p.agl < 30)) { w.thr = h.throttle; w.ref = mp; w.at = sim.time; }
      else if (!w.on && sim.time - w.at > 10 && mp > w.ref) w.ref = mp;
      if (!w.on && sim.time - w.at > 10 && w.ref - mp > 1.5) { w.on = sim.time; rec.book.push({ t: sim.time, what: 'carb ice', mp: +mp.toFixed(1), mark: +w.ref.toFixed(1) }); }
      if (w.on) { h.carb = 1; if (sim.time - w.on > 60) { w.on = 0; w.thr = -1; } }
    }
    /* (piece 5) the cowl flaps as the handbook has them: open on the ground, for the take-off and a go-around, and while he
       climbs on full power; shut once he levels off or comes down (they cost him some 0.045 m^2 of drag, a few knots);
       and whatever he is doing, open while the heads run hot, from 435 F on his gauge (its red line 500) until they are
       under 380 again */
    if (h.cowl != null) {
      const cht = rec.ins ? (rec.ins.cht - 273.15) * 1.8 + 32 : 0;
      if (cht > 435) st.hot = true; else if (cht < 380) st.hot = false;
      const climbing = st.phase === 'takeoff' || st.phase === 'goaround' || (p.vz > 1 && h.throttle > 0.8);
      h.cowl = p.onGround || climbing || st.hot ? 1 : 0;
    }
  }
  /* the stick for a pitch alone (on the runway: the nose held off or let down), the wings level */
  function attitudePitchOnly(rec     , st     , thC        , dt        )       {
    const K = PP.hands, b = rec.b, E = W.eulerOf(b), h = rec.hands, C = ctlOf(rec);
    const eth = thC - E.theta;
    /* (on his wheels the stick does more: the nose wheel's load to lift, so a firm pull to raise it, as a pilot rotates) */
    const de = h.trim + K.kthg * eth - K.kq * b.q;
    h.pitch = toward(h.pitch, handOf(de - h.trim, -C.eLo, C.eHi), dt * 4);
    h.roll = toward(h.roll, handOf(-K.kphi * E.phi - K.kp * b.p, -C.aLo, C.aHi), dt * 4);
  }
  PP.warm = PP.warm == null ? 30 : PP.warm;
  PP.runup = PP.runup == null ? 15 : PP.runup;
  /* (Operation) the run-up's checks: [from s, to s, what] after he stops at the hold */
  PP.runupSeq = PP.runupSeq || [[3, 12, 'set'], [12, 17, 'magR'], [17, 21, 'set2'], [21, 26, 'magL'], [26, 30, 'set3'], [30, 35, 'prop'], [35, 40, 'set4'], [40, 45, 'carb']];

  /* A pilot for an aeroplane on a field: he is set in its left seat (the walk out and the climb in are the battle's, in
     airstrip.ts) and flies the field's circuit from where it stands. */
  P.planeFly = function (           rec     , field     , o      )      {
    rec.field = fieldOf(Object.assign({}, field, fieldBook(this, field)));
    /* (the way from his place to the hold short, and from the hold onto the threshold, lined up) */
    rec.field.taxi = field.taxi || [{ x: rec.p.x, y: rec.p.y }, field.hold || field.A];
    const A = rec.field.A, u = rec.field.u;
    rec.field.lineup = field.lineup || [field.hold || { x: A.x - u.x * 20, y: A.y - u.y * 20 }, { x: A.x + u.x * 5, y: A.y + u.y * 5 }, { x: A.x + u.x * 200, y: A.y + u.y * 200 }];
    rec.pilot = { phase: null, since: this.time || 0 };
    rec.flier = (o && o.unit != null) ? o.unit : -1;
    to(rec.pilot, (o && o.phase) || 'start', this);
    return rec;
  };

  PL.model.pilot = function (sim     , rec     , dt        ) { if (PP.on === true && rec.pilot) flyPlane(sim, rec, dt); };
  root.CinderPlanePilot = { model: PP, fieldOf, nearestOn, along, l1Bank, flyPlane, attitude, pitchForHeight, papiSeen };
  if (typeof module !== 'undefined') module.exports = root.CinderPlanePilot;
})(typeof globalThis !== 'undefined' ? globalThis : this);

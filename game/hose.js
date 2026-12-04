/* GENERATED from src/hose.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* hose.ts (Tankers aloft, part 4): the plug, as physics. A tanker's hose and its basket in the air, a helicopter's probe
   closing on it, and fuel going across.

   Everything here is a thing the game already has, flown as it is flown everywhere else: the tanker is the Stork K.2 of
   Wings (wings-lift.ts), its rigid body under its own forces in the sky's air, its pods its own parts; the receiver is
   rotors.ts's probed rescue H-60 (`hh60`), a craft of the battle's kind, flown by flight.ts's forces as an H-60; the air
   is the one air (air.ts: the sky's wind at the place and hour, its gusts, and the finer gusts a basket answers to). What
   is new is the hose itself, the basket on its end, the air the two aircraft stir round it, the contact, and the pilot
   who flies the probe into it.

     THE HOSE     a chain of N segments, each of mass mh l and its drag, reeled out from the pod's drum. Every substep:
                  gravity and the air's drag on each node (the cross-flow principle, Hoerner 1965 ch. 3: the flow square to
                  a segment drags it by 1/2 rho Cdn d l |u_n| u_n, along it by 1/2 rho Cdt pi d l |u_t| u_t, u the air's
                  velocity past it), then the segments held to their length by an implicit projection (XPBD, Macklin et
                  al. 2016): the constraints C_j = |x_j+1 - x_j| - l on the predicted positions, with a compliance l / EA
                  for the hose's stretch, solved together each pass as one tridiagonal system
                     (J M^-1 J^T + alpha/h^2) dlambda = -C - alpha lambda/h^2
                  (a chain's constraints touch only their neighbours: Thomas's algorithm, exact, in N steps). A stiff
                  chain stepped explicitly explodes; this one is stable at any tension and its multipliers are the
                  segments' tensions, T_j = -lambda_j / h^2. A segment shorter than its length is hose bent between its
                  nodes, and pushes back hardly at all (EAc): the hose is a cable, slack in compression, and a loop of
                  slack runs down it as a loop does. With the hose's own drag set to nothing it hangs as a
                  catenary (y = a cosh(x / a), a = H / w); with its drag it hangs as a towed cable in a stream (Pode 1951),
                  which `hang` integrates for the same hose to check the chain against.
     THE DRUM     holds the hose at its take-up tension Tr whenever a receiver pushes the basket in, and pays it out again
                  to its stop at full trail when he drops back: the drum and its motor as a mass Ir on the hose,
                     Ir dv/dt = T0 - Tr - c v,   v the hose's speed out, no faster in than vin
                  (wings-lift.ts hdu's figures, EST). A receiver closing faster than it can take up the slack leaves a loop
                  of hose that runs down the hose and whips.
     THE BASKET   the drogue: a coupling on the hose's end and a cone of canopy behind it, Dd across at its rim and hb
                  deep, its mass md and its drag area Sd (wings-lift.ts hdu, EST: a low-speed basket for helicopters). It
                  rides where its drag, its weight and the hose's pull balance, in the air the two aircraft make round it.
     THE AIR      the sky's wind and gusts where each node is (air.ts wind and fine), and two aircrafts' own flows:
                  the tanker's wing's wake: its lift shed as a lifting line's sheet (Prandtl), the clean wing's
                  elliptic share and the flaps' even share over their span, laid out as nested horseshoes, the flaps'
                  share worked out from the Wings wing's own lift with and without them (wakeOf); the air each induces
                  by Biot and Savart's law on its three segments, softened inside a core (Scully's, r_c EST). Half a span
                  behind the wing it puts some 5.5 m/s of downwash behind the fuselage and some 3.7 m/s of outwash across
                  the basket: the hose trails some 1.7 m outboard of its pod;
                  the receiver's bow wave: its fuselage taken as a Rankine half-body, a point source of strength
                  Q = pi Rb^2 V at its nose in the stream, so the air ahead of it is pushed ahead and out at
                  Q / (4 pi r^2): the basket meets less air and is shoved off the line as the probe nears (the reason a
                  receiver closes briskly rather than creeping);
                  its rotor's wash: momentum theory's induced flow down through its disc and back along its skewed wake
                  (v(s) = v_i (1 + s / sqrt(s^2 + R^2)) along an actuator disc's tube): what the long probe keeps the
                  basket clear of.
     THE CONTACT  the probe's nozzle a ball rn across at the probe's tip, the basket a funnel: inside the rim its wall
                  presses the nozzle toward the coupling (a stiff spring and damper, EST), outside it the rim and the
                  canopy push the nozzle off (it slides off the rim); at the coupling the latches (after the MA-2's kind,
                  EST): the nozzle must go dl into them against kc, from the receiver's momentum and the basket's drag
                  pressing it on, and stay there tl for their toggles to close behind its groove; db further in it meets
                  the coupling's body, metal through a seal (kb). A slow push only presses the basket ahead (the drum
                  reels in, the basket gives, and the latches are not pushed home: a soft contact); within the closure
                  window it latches and the drum takes up the slack; too fast the nozzle hits the coupling's body and the
                  light basket is thrown off it before the toggles close, or they close on a basket already flying off
                  and the pull opens them at once (bounced); a receiver closing faster than the drum reels in leaves a loop
                  of slack that whips the basket (whipped, if it pulls it off) or breaks the probe's tip. The window comes
                  out of these, not out of a number: straight up the axis, 0.2 to 2 m/s seats, 2.5 m/s and over bounces.
                  Seated, the latches hold the coupling on the nozzle (a stiff damped joint), the basket rides the probe
                  and the probe carries its drag and the hose's pull (felt by the receiver, flight.ts `ext`); a pull
                  along the probe over Fout opens the latches.
     THE FUEL     flows at the pod's rate (wings-lift.ts: min of the pod's, the probe line's, what lies above the floor)
                  while seated with the hose pushed into its refuelling range and the receiver short of what he means to
                  take; the receiver's tanks fill and its mass, the mass flight.ts flies, rises with them, and falls as its
                  engines burn theirs at the power its rotor takes.
     THE PILOT    the receiver's, by skill (untrained 0 to elite 1), through flight.ts's own hands (rotorStep: what he
                  wants becomes an attitude, at its rates, with his tremor): astern, then pre-contact a few metres back,
                  steady, then close at the manual's closure as he sees it (his judgement of his own closure is his
                  skill's, and so is the weight of his hand on it), aiming his probe at the coupling as he sees it, late
                  by his reaction time; a good pilot leads the basket's motion and waits for it to settle, a poor one goes
                  early, sees late and overcorrects (he chases the basket, and stabs at it). Seated, he pushes the hose
                  into its range and holds formation until full, then drops back until the latches let go. Or a man's
                  hands (`direct`, In hot's).

   Every figure is an estimate (EST) unless a source is named. Deterministic: no dice; each run's noise from its own
   xorshift seeded by the run (flight.ts rand and wander, the same small generator its pilots use), the air's from the
   battle's gust salts. Nothing here runs in a battle: IN THE AIR's hose scene and the tests make it. */
(function (root     ) {
  'use strict';
  const DM = root.CinderDMath, AIR = root.CinderAir, W = root.CinderWings, L = root.CinderWingsLift, FL = root.CinderFlight;
  if (!DM || !AIR || !W || !L || !FL) return;
  const G = 9.81, DEG = Math.PI / 180, PI = Math.PI;
  const clamp = (v        , a        , b        )         => (v < a ? a : v > b ? b : v);
  const wrap = (a        )         => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
                                     
  const now = ()         => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());

  /* ---- the figures --------------------------------------------------------------------------------------------------- */
  const HOSE = {
    N: 12,              /* segments (EST: enough that the hang and the whip's wave are drawn; each a couple of metres) */
    hz: 240,            /* steps a second: the stiff wall of the basket (its spring against the basket's mass) wants it */
    iters: 3,           /* projection passes a step (Newton's on the chain's lengths: each pass about squares the error) */
    Cdn: 1.1,           /* the hose's drag square to it (a rough cylinder below its critical Reynolds number, Hoerner 1965, EST) */
    Cdt: 0.01,          /* along it (its skin's friction, EST) */
    EA: 2.0e6,          /* N: its stretch (a braided rubber hose, EST) */
    EAc: 2000,          /* N: what a segment's chord takes to shorten (the hose bends and buckles: a cable, all but slack in
                           compression, EST) */
    exit: -2.2,         /* m: where the hose leaves its pod, behind the pod's own place (EST, a pod some 5 m long) */
    hb: 0.55,           /* m: the basket's depth from its coupling to its rim (EST) */
    rt: 0.06,           /* m: the coupling's throat, the radius the nozzle must find (EST) */
    rim: 0.04,          /* m: the rim's and canopy's own thickness (EST) */
    kw: 1.5e5, cw: 1000, /* the basket's wall against the nozzle: N/m and N s/m (EST: stiff, well damped) */
    kc: 3.0e4, cc: 400, /* the coupling's latches against the nozzle: N/m and N s/m; Fin = kc dl (EST) */
    dl: 0.04,           /* m: how far the nozzle goes into the latches before they close behind its groove (EST) */
    tl: 0.025,          /* s: how long the nozzle must stay past them for their toggles to close behind it (EST) */
    db: 0.02,           /* m: its travel on past them to the coupling's body (EST) */
    kb: 1.0e6,          /* N/m: the coupling's body against the nozzle (EST: metal through a seal) */
    Fout: 3600,         /* N: the pull along the probe that opens them (EST: some 800 lbf, the MA-2's order as recalled) */
    Fbreak: 9000,       /* N: a load square to the probe that breaks its tip (EST) */
    kj: 2.0e5, cj: 3000, /* the latched joint: N/m and N s/m (EST: stiff, near critically damped on the basket's mass) */
    cr: 150,            /* N s/m: the drum's damping (EST) */
    loop: 10 * DEG,     /* the kink between two segments that is a loop of slack in the hose, not its hang's own curve (a
                           few degrees: EST) */
    /* the receiver, in its own frame (rotors.ts: x forward, y right, z up from its datum, the hub at x 0), EST from the
       H-60's drawing (air-models.js): its nose and the radius of the body of revolution that stands for its fuselage.
       (Its rotor's hub and its probe's nozzle are its type's own, rotors.ts rotorZ and probe.d: receiverMake reads them.) */
    nose: [5.2, 0, 1.3]      , Rb: 1.15,
  };
  /* the pilot's figures by his skill s (0 untrained to 1 elite), EST: his reaction time (s); how far off he judges where
     the basket is (m) and how fast he is closing on it (a share: he reads his closure off the basket's growing in his
     windscreen, and with few hours behind him he reads it that many times too fast or too slow); his gains (position to
     velocity, per s) and his lead (s); how heavy his hand is on the closure (kc, per s: the acceleration he asks for
     each m/s he sees himself short, a novice's heavy, an old hand's light); how long he waits for the basket to settle
     (s); and the closure he aims at (m/s: the middle of the manual's window as recalled, some 1 to 1.5 m/s for a probe and
     drogue: every pilot is taught it, and what he flies is what he sees of it) */
  const PILOT = { aim: 1.25, tau: [0.6, 0.25], seen: [0.10, 0.02], misjudge: [0.6, 0.1], kp: [0.75, 0.4], lead: [0.25, 0.8], kc: [1.5, 0.5], settle: [0.6, 2.5], tol: 0.25 };
  const bySkill = (p          , s        )         => p[0] + (p[1] - p[0]) * s;

  /* ---- vectors -------------------------------------------------------------------------------------------------------- */
  const dot = (a                   , b                   )         => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  /* ==== THE AIR OF A PLACE ============================================================================================ */

  /* The air at a place on the atlas at a world time, with no battle on it: what the aircraft over it read, through the
     one air's own functions (air.ts airOf, wind, fine: the sky's column over the place's middle, its wind at every height
     and its gusts), as a battle placed there reads it. Its ground the place's own height; its middle at (mid, mid) on a
     frame 200 km across, east x, south y, z up from sea level. Not a battle: it has no men, only the air and what flies
     in it (`rotors`, for the helicopters it makes). */
  function aloft(o                                                         )      {
    const SK = root.CinderSky;
    const site = SK && SK.site ? SK.site(o.lat, o.lon) : null, elev = site && site.elev > 0 ? site.elev : 0;
    const w = SK && SK.wind10 ? SK.wind10(o.lat, o.lon, o.t0) : { u: 0, v: 0 };
    return { atlas: { where: { lat: o.lat, lon: o.lon }, when: { t: o.t0 } }, datumASL: 0, isaDT: 0, time: 0, map: { w: 2e5, h: 2e5 },
      heightAt: () => elev, operationSeed: (o.seed || 0) | 0, weather: 'CLEAR', wind: { x: (w.u || 0) || 1e-3, y: -(w.v || 0) }, rotors: [], ground: elev, mid: 1e5 };
  }

  /* ==== THE TANKER ==================================================================================================== */

  const CM = new Float64Array(9);
  function partOf(b     , id        )      { for (const P of b.af.parts) if (P.id === id) return P; return null; }
  function figOf(b     , part        , eff        )      { const P = partOf(b, part); if (P) for (const e of P.fx) if (e.def.name === eff) return e.fig; return null; }
  /* a point of the airframe (m in its reference axes) and its velocity, in the battle's frame */
  function pointOf(b     , r          , o                              )       {
    const C = W.dcm(b, CM), rx = r[0] - b.cgx, ry = r[1] - b.cgy, rz = r[2] - b.cgz;
    const n = b.n + C[0] * rx + C[1] * ry + C[2] * rz, e = b.e + C[3] * rx + C[4] * ry + C[5] * rz, d = b.d + C[6] * rx + C[7] * ry + C[8] * rz;
    const wx = b.q * rz - b.r * ry, wy = b.r * rx - b.p * rz, wz = b.p * ry - b.q * rx;
    const vn = b.vn + C[0] * wx + C[1] * wy + C[2] * wz, ve = b.ve + C[3] * wx + C[4] * wy + C[5] * wz, vd = b.vd + C[6] * wx + C[7] * wy + C[8] * wz;
    o.p[0] = e; o.p[1] = -n; o.p[2] = -d; o.v[0] = ve; o.v[1] = -vn; o.v[2] = -vd;
  }
  /* The tanker in level flight at the asked speed through the air, height and flap, on a heading (psi, NED: north 0,
     east pi/2), trimmed by the model's own balance (wings-lift.ts level), its crew to hold it so. Unasked, its speed and
     flap are its pod's refuelling configuration at its mass in the air there (wings-lift.ts refuel: the planner's rule). */
  function tankerMake(Wd     , o     )      {
    const mark = o.mark || 'stork-k2', F = L.figures(mark), fuel = o.fuel != null ? o.fuel : 15000, m = F.empty + fuel;
    const z0 = o.z, psi = o.psi != null ? o.psi : -PI / 2;
    const A = AIR.airOf(Wd, z0, undefined, 0), dT = A.T - AIR.at(z0, 0).T;
    const rv = L.refuel(mark, { mass: m, h: z0, dT });
    const share = o.flap != null ? o.flap : rv ? rv.flap : 1, V = o.V != null ? o.V : rv ? rv.V : 60;
    const lv = L.level(mark, { mass: m, h: z0, dT, V, flap: share });
    const x0 = Wd.mid, y0 = Wd.mid, w = AIR.wind(Wd, x0, y0, z0, 0);
    const vn = V * DM.cos(psi) - w.y, ve = V * DM.sin(psi) + w.x;
    const b = L.body(mark, { fuel, payload: 0, n: -y0, e: x0, d: -z0, psi, theta: lv.alpha || 0, phi: 0, vn, ve, vd: 0 });
    const ctl = figOf(b, 'yoke', 'controls'), flap = share * (ctl ? ctl.fHi : 36 * DEG);
    const c = { throttle: lv.throttle || 0.6, elevator: lv.de || 0, aileron: 0, rudder: 0, flap, gear: 0 };
    b.ctl[W.CH.flap] = b.cmd[W.CH.flap] = flap; b.ctl[W.CH.elevator] = b.cmd[W.CH.elevator] = c.elevator; b.ctl[W.CH.throttle] = b.cmd[W.CH.throttle] = c.throttle;
    /* (the flaps' share of the wing's lift, read from the wing's own lift with them and without them as it meets the air
       now: the share of the vortices that leave the flaps' ends) */
    const wd = { sim: Wd, steady: true }, CLf = W.wingCL(b, wd);
    b.ctl[W.CH.flap] = 0; const CL0 = W.wingCL(b, wd); b.ctl[W.CH.flap] = flap;
    const kf = CLf > 0 ? clamp(1 - CL0 / CLf, 0, 0.9) : 0;
    const pods      = {};
    for (const id of ['podL', 'podR']) { const P = partOf(b, id), f = figOf(b, id, 'hdu'); if (P && f) pods[id] = { id, P, f, at: [P.at[0] + HOSE.exit, P.at[1], P.at[2]] }; }
    return { mark, b, F, V, z0, psi, trk: DM.atan2(ve, vn), th0: lv.alpha || 0, de0: lv.de || 0, thr0: lv.throttle || 0.6, lv, ctl: c, ie: 0, iv: 0, kf, CLf, CL0, pods,
      world: { sim: Wd, controls: c }, span: F.span, flapShare: share, rv, eas: V * Math.sqrt(A.rho / AIR.at(0, 0).rho) };
  }
  /* The tanker's crew hold it straight and level at its speed: the elevator on the pitch that holds the height, the
     throttles on the speed, the ailerons on the bank that holds the heading, the rudder damping the yaw. Gains EST (a
     steady crew, flying the tanker's track as a tanker's crew does: the receivers formate on them). */
  const CREW = { kh: 0.004, kvz: 0.03, kth: 2.0, kie: 0.6, kq: 0.6, kv: 0.06, kiv: 0.01, kpsi: 0.6, kphi: 2.5, kp: 1.0, kr: 0.8, kb: 1.5, kib: 0.8 };
  function tankerFly(T     , dt        )       {
    const K = CREW, b = T.b, E = W.eulerOf(b), c = T.ctl, h = -b.d, vz = -b.vd, tas = b.tas > 1 ? b.tas : T.V;
    const thC = T.th0 + clamp(K.kh * (T.z0 - h) - K.kvz * vz, -3 * DEG, 3 * DEG), eth = thC - E.theta;
    T.ie = clamp(T.ie + eth * dt, -0.2, 0.2);
    c.elevator = clamp(T.de0 + K.kth * eth + K.kie * T.ie - K.kq * b.q, -15 * DEG, 25 * DEG);
    T.iv = clamp(T.iv + (T.V - tas) * dt, -40, 40);
    c.throttle = clamp(T.thr0 + K.kv * (T.V - tas) + K.kiv * T.iv, 0.05, 1);
    /* (the heading by its track over the ground, as a tanker's crew fly their track) */
    const trk = DM.atan2(b.ve, b.vn), phC = clamp(K.kpsi * wrap(T.trk - trk), -8 * DEG, 8 * DEG);
    c.aileron = clamp(K.kphi * (phC - E.phi) - K.kp * b.p, -20 * DEG, 20 * DEG);
    /* (the rudder keeps it in balance, the slip-ball in the middle, against its four propellers' swirl all one way) */
    const beta = b.beta || 0;
    T.ib = clamp((T.ib || 0) + beta * dt, -0.3, 0.3);
    c.rudder = clamp(-K.kr * b.r + K.kb * beta + K.kib * T.ib, -30 * DEG, 30 * DEG);
  }

  /* ---- the tanker's wake ---------------------------------------------------------------------------------------------- */
  /* Its wing's lift shed as a lifting line's sheet (Prandtl): the circulation along the span, Gamma(y), is the clean
     wing's elliptic share and the flaps' even share over their span, falling off over a chord at their ends,
        Gamma(y) = Ge sqrt(1 - (2y / b)^2) + Gf c(y),   Ge = (1 - kf) L / (rho V pi b / 4),   Gf = kf L / (rho V 2 yf)
     (L the lift, taken as its weight in level flight; kf the flaps' share of it, from the Wings wing's own lift with and
     without them, tankerMake; yf their outer end, 14.5 m; c(y) one inboard and a cosine to nothing over 3 m about yf, EST);
     laid out as K nested horseshoes a side on stations closer together toward the flaps' ends and the tips, each of the
     circulation lost between one station and the next, their legs straight aft along the air's flow past the tanker (over
     the half second to the basket the sheet sinks some 0.6 m and starts to roll up: left out, the cores standing in for
     it). Where the tanker is now: the wing's quarter chord on its axis, 2.3 m above the fuselage's. */
  const WK = { K: 10, yf: 14.5, taper: 3.0, rc: 1.0 };
  function gammaAt(y        , b        , Ge        , Gf        )         {
    const e = 1 - (2 * y / b) * (2 * y / b), u = (Math.abs(y) - (WK.yf - WK.taper / 2)) / WK.taper;
    const c = u <= 0 ? 1 : u >= 1 ? 0 : 0.5 * (1 + DM.cos(PI * u));
    return (e > 0 ? Ge * Math.sqrt(e) : 0) + Gf * c;
  }
  function wakeOf(S     )       {
    const T = S.tanker, b = T.b, K = WK.K;
    const Wk = T.wake || (T.wake = { P: new Float64Array(6 * K), G: new Float64Array(K), aft: new Float64Array(3), ys: new Float64Array(K + 1), Ge: 0, Gf: 0 });
    const rho = AIR.airOf(S.world, -b.d, AS, S.t).rho, V = b.tas > 1 ? b.tas : T.V, Lift = b.m * AIR.gEff(-b.d, 0), span = T.span;
    Wk.Ge = (1 - T.kf) * Lift / (rho * V * PI * span / 4); Wk.Gf = T.kf * Lift / (rho * V * 2 * WK.yf);
    /* the stations: half-cosine spaced to the tip, with the flaps' end among them */
    for (let k = 0; k <= K; k++) Wk.ys[k] = span / 2 * DM.sin(PI / 2 * k / K);
    for (let k = 0; k < K; k++) {
      /* (horseshoe k: from -s to +s, s halfway between stations k and k+1, carrying what Gamma loses between them) */
      const y0 = Wk.ys[k], y1 = Wk.ys[k + 1], sk = (y0 + y1) / 2;
      Wk.G[k] = gammaAt(y0, span, Wk.Ge, Wk.Gf) - gammaAt(y1, span, Wk.Ge, Wk.Gf);
      pointOf(b, [0, -sk, -2.3], PV); Wk.P[6 * k] = PV.p[0]; Wk.P[6 * k + 1] = PV.p[1]; Wk.P[6 * k + 2] = PV.p[2];
      pointOf(b, [0, sk, -2.3], PV); Wk.P[6 * k + 3] = PV.p[0]; Wk.P[6 * k + 4] = PV.p[1]; Wk.P[6 * k + 5] = PV.p[2];
    }
    /* (aft: the air's way past it, in the battle's frame) */
    const w = AIR.windMean(S.world, b.e, -b.n, -b.d, S.t, WV), ux = b.ve - w.x, uy = -b.vn - w.y, uz = -b.vd - w.z, ul = Math.hypot(ux, uy, uz) || 1;
    Wk.aft[0] = -ux / ul; Wk.aft[1] = -uy / ul; Wk.aft[2] = -uz / ul;
  }
  const PV = { p: [0, 0, 0], v: [0, 0, 0] }, AS      = { h: 0, H: 0, T: 0, p: 0, rho: 0, a: 0, sigma: 0 }, WV = { x: 0, y: 0, z: 0 };
  /* the air one straight vortex segment A to B of circulation Gam induces at P (Biot and Savart, with Scully's core rc),
     added to o. (The battle's frame, x east, y south, z up, turns the other way from a right-handed one: the cross product
     written out by its components there points the other way from the physical one, so the sum is taken off, not added.) */
  function segAt(P                   , ax        , ay        , az        , bx        , by        , bz        , Gam        , rc        , o          )       {
    const r1x = P[0] - ax, r1y = P[1] - ay, r1z = P[2] - az, r2x = P[0] - bx, r2y = P[1] - by, r2z = P[2] - bz;
    const cx = r1y * r2z - r1z * r2y, cy = r1z * r2x - r1x * r2z, cz = r1x * r2y - r1y * r2x, c2 = cx * cx + cy * cy + cz * cz;
    const r0x = bx - ax, r0y = by - ay, r0z = bz - az, r02 = r0x * r0x + r0y * r0y + r0z * r0z;
    const l1 = Math.hypot(r1x, r1y, r1z), l2 = Math.hypot(r2x, r2y, r2z);
    if (l1 < 1e-6 || l2 < 1e-6) return;
    const k = Gam / (4 * PI) * (r0x * (r1x / l1 - r2x / l2) + r0y * (r1y / l1 - r2y / l2) + r0z * (r1z / l1 - r2z / l2)) / (c2 + rc * rc * r02);
    o[0] -= k * cx; o[1] -= k * cy; o[2] -= k * cz;
  }
  const FAR = 3000;
  /* the tanker's wake at P (m/s, battle frame), added to o: each horseshoe's bound vortex from its left end to its right,
     and its legs, from far aft to the left end and from the right end far aft */
  function wakeAt(S     , P                   , o          )       {
    const Wk = S.tanker && S.tanker.wake;
    if (!Wk || S.opts.wake === false) return;
    const f = Wk.aft, Q = Wk.P, rc = WK.rc;
    for (let k = 0; k < WK.K; k++) {
      const Gm = Wk.G[k];
      if (!(Gm > 0)) continue;
      const j = 6 * k, ax = Q[j], ay = Q[j + 1], az = Q[j + 2], cx = Q[j + 3], cy = Q[j + 4], cz = Q[j + 5];
      segAt(P, ax, ay, az, cx, cy, cz, Gm, rc, o);
      segAt(P, ax + f[0] * FAR, ay + f[1] * FAR, az + f[2] * FAR, ax, ay, az, Gm, rc, o);
      segAt(P, cx, cy, cz, cx + f[0] * FAR, cy + f[1] * FAR, cz + f[2] * FAR, Gm, rc, o);
    }
  }

  /* ==== THE RECEIVER ================================================================================================== */

  /* The probed rescue H-60, made as the battle makes its helicopters (rotors.ts rotorMake) in the place's air, a little
     behind and below the pod it will take fuel from, at the tanker's speed through the air; its fuel and its mass its
     own. */
  function receiverMake(S     , o     )      {
    const Wd = S.world, Sim = root.CinderSim && root.CinderSim.Simulation, RO = root.CinderRotors;
    const T = RO && RO.TYPES ? RO.TYPES.hh60 : null;
    if (!Sim || !T || !T.probe) return null;
    const fu = T.fuel, fuel = o.fuel != null ? o.fuel : 600;
    const tk = S.tanker, pod = tk.pods[S.podId];
    pointOf(tk.b, pod.at, PV);
    const E = W.eulerOf(tk.b), ang = W.headingOf(E.psi), c = DM.cos(ang), s = DM.sin(ang);
    /* (the probe's tip some way behind the basket, astern of it, in line: placed so, then let fly) */
    const back = o.back != null ? o.back : 45, x = PV.p[0] - c * back - (-s) * T.probe.tip[1], y = PV.p[1] - s * back - c * T.probe.tip[1];
    const z = PV.p[2] - (o.below != null ? o.below : 7.5) - T.probe.tip[2];
    const h = Sim.prototype.rotorMake.call(Wd, 'hh60', 0, { x, y, h: z - Wd.ground, angle: ang, speed: 0, skill: o.skill != null ? o.skill : 0.7,
      callsign: o.callsign || 'KING 41', mass: fu.op + fuel, fuel });
    h.state = 'FLYING';
    const F = FL.rotorState(Wd, h);
    F.vx = tk.b.ve; F.vy = -tk.b.vn; F.vz = 0; F.yaw = ang;
    F.xW = h.x; F.yW = h.y; F.hW = h.h; F.aW = h.angle; F.sW = h.speed;
    /* (what its tanks take: their capacity, or what its most mass leaves room for with its crew and kit, whichever is less;
       its crew set the fuel panel to it, and its valves shut there) */
    const room = Math.min(fu.cap + fu.ext, fu.max - fu.op);
    const R = { h, F, T, fu, rate: T.probe.rate, tipL: T.probe.tip.slice(), tip: [0, 0, 0], tipV: [0, 0, 0], tip0: [0, 0, 0], fwd: [1, 0, 0],
      cmd: { vx: F.vx, vy: F.vy, vz: 0, precise: false, air: [0, 0, 0]      , ext: [0, 0, 0]      , direct: null        }, force: [0, 0, 0],
      skill: clamp(h.skill, 0, 1), room, fill: Math.min(room, o.fill != null ? o.fill : room), vair: 0, vi: 0, burnt: 0,
      /* (its rotor's hub over its datum and its probe's nozzle, its type's own: rotors.ts rotorZ, the disc the battle's
         rounds strike, and probe.d) */
      hub: [0, 0, T.rotorZ && T.rotorZ.length ? T.rotorZ[0] : 3.35]      , rn: T.probe.d / 2,
      pil: null       , hands: null        };
    tipOf(R);
    R.tip0[0] = R.tip[0]; R.tip0[1] = R.tip[1]; R.tip0[2] = R.tip[2];
    return R;
  }
  function tipOf(R     )       {
    const F = R.F, A = FL.axes(F.yaw, F.th, F.ph), p = FL.toWorld({ x: F.x, y: F.y, z: F.z }, A, R.tipL);
    R.tip[0] = p[0]; R.tip[1] = p[1]; R.tip[2] = p[2]; R.fwd[0] = A.F[0]; R.fwd[1] = A.F[1]; R.fwd[2] = A.F[2]; R.ax = A;
  }
  /* the receiver's own flows at P (m/s), added to o: its bow wave and its rotor's wash */
  function receiverAt(S     , P                   , o          )       {
    const R = S.receiver;
    if (!R || S.opts.bow === false) return;
    const F = R.F, A = R.ax;
    /* the bow wave: a Rankine half-body's source, half its radius behind its nose */
    const sx = HOSE.nose[0] - HOSE.Rb / 2, src = FL.toWorld({ x: F.x, y: F.y, z: F.z }, A, [sx, HOSE.nose[1], HOSE.nose[2]]);
    const rx = P[0] - src[0], ry = P[1] - src[1], rz = P[2] - src[2], d = Math.max(HOSE.Rb * 0.5, Math.hypot(rx, ry, rz));
    const k = PI * HOSE.Rb * HOSE.Rb * R.vair / (4 * PI * d * d * d);
    o[0] += k * rx; o[1] += k * ry; o[2] += k * rz;
    /* the rotor's wash: inside the tube its disc sweeps back along its wake, down along its axis */
    if (!(R.vi > 0)) return;
    const hub = FL.toWorld({ x: F.x, y: F.y, z: F.z }, A, R.hub), U = A.U, Rr = R.T.rotorR || 8.18;
    const wx = -R.va[0] - R.vi * U[0], wy = -R.va[1] - R.vi * U[1], wz = -R.va[2] - R.vi * U[2], wl = Math.hypot(wx, wy, wz) || 1;
    const qx = P[0] - hub[0], qy = P[1] - hub[1], qz = P[2] - hub[2], sAl = (qx * wx + qy * wy + qz * wz) / wl;
    if (sAl < -1) return;
    const ex = qx - sAl * wx / wl, ey = qy - sAl * wy / wl, ez = qz - sAl * wz / wl, rr = Math.hypot(ex, ey, ez);
    if (rr > Rr * 1.05) return;
    const edge = rr < Rr * 0.92 ? 1 : (Rr * 1.05 - rr) / (Rr * 0.13), v = R.vi * (1 + sAl / Math.sqrt(sAl * sAl + Rr * Rr)) * edge;
    o[0] -= v * U[0]; o[1] -= v * U[1]; o[2] -= v * U[2];
  }

  /* ==== THE AIR AT A POINT ============================================================================================ */

  const FN = { x: 0, y: 0, z: 0 };
  /* the air's velocity at P (battle frame), the sky's mean `m` (read where the caller has it) and the rest here */
  function airAt(S     , P                   , m                   , o          )           {
    o[0] = m[0]; o[1] = m[1]; o[2] = m[2];
    if (S.opts.gusts !== false) { AIR.fine(S.world, P[0], P[1], P[2], S.t, FN); o[0] += FN.x; o[1] += FN.y; o[2] += FN.z; }
    wakeAt(S, P, o);
    receiverAt(S, P, o);
    return o;
  }
  /* the sky's own wind (its mean and its cell gusts) at P: or none, for a check in still air */
  function skyWind(S     , P                   , o          )       {
    if (S.opts.still || S.opts.gusts === false) { skyWindMean(S, P, o); return; }
    const w = AIR.wind(S.world, P[0], P[1], P[2], S.t, WV);
    o[0] = w.x; o[1] = w.y; o[2] = w.z;
  }
  /* its mean at the moment, without its gusts (air.ts windMean) */
  function skyWindMean(S     , P                   , o          )       {
    if (S.opts.still) { o[0] = 0; o[1] = 0; o[2] = 0; return; }
    const w = AIR.windMean(S.world, P[0], P[1], P[2], S.t, WV);
    o[0] = w.x; o[1] = w.y; o[2] = w.z;
  }

  /* ==== THE HOSE ====================================================================================================== */

  function hoseMake(S     , podId        )      {
    const N = HOSE.N, pod = S.tanker.pods[podId], f = pod.f;
    const H      = { id: podId, pod, f, N, x: new Float64Array(3 * (N + 1)), v: new Float64Array(3 * (N + 1)), p: new Float64Array(3 * (N + 1)),
      m: new Float64Array(N + 1), w: new Float64Array(N + 1), lam: new Float64Array(N), T: new Float64Array(N), F: new Float64Array(3 * (N + 1)),
      L: f.L, vL: 0, seat: 0, side: 0, touched: 0, rimHit: 0, coup: 0, entered: 0, Fd: [0, 0, 0], pull: 0, lat: 0, maxPull: 0, podF: [0, 0, 0], nF: 0,
      root: [0, 0, 0], rootV: [0, 0, 0], r0: [0, 0, 0], r1: [0, 0, 0], v0: [0, 0, 0], v1: [0, 0, 0], ms: [0, 0, 0], md: [0, 0, 0],
      sPrev: Infinity, given0: 0, slack: 0, whip: 0, wall: 0, coupF: 0, kink: 0, kinkMax: 0, loopT: -Infinity };
    /* (it starts hanging as the static towed cable does in the mean air: hang's integration laid behind its pod) */
    pointOf(S.tanker.b, pod.at, PV);
    const st = staticHang(S, H, S.opts.still ? [0, 0, 0] : null);
    for (let i = 0; i <= N; i++) {
      const q = st.pts[i];
      H.x[3 * i] = PV.p[0] + q[0]; H.x[3 * i + 1] = PV.p[1] + q[1]; H.x[3 * i + 2] = PV.p[2] + q[2];
      H.v[3 * i] = PV.v[0]; H.v[3 * i + 1] = PV.v[1]; H.v[3 * i + 2] = PV.v[2];
    }
    return H;
  }

  /* The hose's static hang in a uniform stream, integrated from the basket up its length to the pod (Pode 1951's towed
     cable): walking up the hose from its end, the tension vector T(s) carries everything hung below it,
        dT/ds = -(w + f_drag(t, u)),   dX/ds = t = T / |T|,
     T(0) = -(the basket's drag and weight), w the hose's weight a metre, f_drag the cross-flow drag above on the flow u
     past it. Runge and Kutta's fourth order, a hundred steps. `u` the air's velocity relative to the tanker (default its
     speed through the air, from ahead); `drag` false for the plain catenary (weight alone, the classic y = a cosh(x/a)).
     Returns the nodes' places from the pod (at N+1 points down the hose), the tension at each, the basket's place. */
  function staticHang(S     , H     , uOver                 , opts      )      {
    const T = S.tanker, b = T.b, f = H.f, N = H.N, Lh = H.L;
    const rho = AIR.airOf(S.world, -b.d, AS, S.t).rho, V = b.tas > 1 ? b.tas : T.V;
    /* the air past the hose, in the battle's frame: the air's velocity less the pod's, the sky's mean wind at the pod
       (its gusts aside); before the tanker has flown a step, from straight ahead at its speed */
    const E = W.eulerOf(b), fx = DM.cos(W.headingOf(E.psi)), fy = DM.sin(W.headingOf(E.psi));
    pointOf(b, H.pod.at, PV);
    let u           = [-fx * V, -fy * V, 0];
    if (uOver && (uOver[0] || uOver[1] || uOver[2])) u = uOver;
    else if (b.tas > 1) { const w = [0, 0, 0]; skyWindMean(S, PV.p, w); u = [w[0] - PV.v[0], w[1] - PV.v[1], w[2] - PV.v[2]]; }
    const noDrag = opts && opts.drag === false, wpl = f.mh * G, qd = 0.5 * rho;
    const um = Math.hypot(u[0], u[1], u[2]) || 1;
    /* the basket: its drag along the flow, its weight down (and half a segment of hose with it, as the chain has it) */
    const Dd = qd * f.Sd * um * um;
    const Tv = [-(Dd * u[0] / um), -(Dd * u[1] / um), -(Dd * u[2] / um) + f.md * G];
    const force = (Tx          , o          )       => {
      const tl = Math.hypot(Tx[0], Tx[1], Tx[2]) || 1, tx = Tx[0] / tl, ty = Tx[1] / tl, tz = Tx[2] / tl;
      o[0] = 0; o[1] = 0; o[2] = -wpl;
      if (noDrag) return;
      const ut = u[0] * tx + u[1] * ty + u[2] * tz, nx = u[0] - ut * tx, ny = u[1] - ut * ty, nz = u[2] - ut * tz, nl = Math.hypot(nx, ny, nz);
      const kn = qd * HOSE.Cdn * f.dh * nl, kt = qd * HOSE.Cdt * PI * f.dh * Math.abs(ut);
      o[0] += kn * nx + kt * ut * tx; o[1] += kn * ny + kt * ut * ty; o[2] += kn * nz + kt * ut * tz;
    };
    const steps = 100, ds = Lh / steps, X = [0, 0, 0], Tc = Tv.slice(), k1 = [0, 0, 0], k2 = [0, 0, 0], k3 = [0, 0, 0], k4 = [0, 0, 0], tmp = [0, 0, 0];
    const path             = [X.slice()], ten           = [Math.hypot(Tc[0], Tc[1], Tc[2])];
    for (let i = 0; i < steps; i++) {
      /* (dT/ds = -f; the position follows the tangent) */
      force(Tc, k1);
      for (let j = 0; j < 3; j++) tmp[j] = Tc[j] - 0.5 * ds * k1[j];
      force(tmp, k2);
      for (let j = 0; j < 3; j++) tmp[j] = Tc[j] - 0.5 * ds * k2[j];
      force(tmp, k3);
      for (let j = 0; j < 3; j++) tmp[j] = Tc[j] - ds * k3[j];
      force(tmp, k4);
      const T0 = Tc.slice();
      for (let j = 0; j < 3; j++) Tc[j] = T0[j] - ds / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]);
      /* (the place: the mean of the tangents at the step's two ends, a trapezium) */
      const a0 = Math.hypot(T0[0], T0[1], T0[2]) || 1, a1 = Math.hypot(Tc[0], Tc[1], Tc[2]) || 1;
      for (let j = 0; j < 3; j++) X[j] += ds * 0.5 * (T0[j] / a0 + Tc[j] / a1);
      path.push(X.slice()); ten.push(a1);
    }
    /* from the pod: the pod is the top of the walk; the nodes at N+1 even stations from the pod down */
    const top = path[steps], pts             = [], tens           = [];
    for (let i = 0; i <= N; i++) {
      const k = Math.round((N - i) / N * steps), q = path[k];
      pts.push([q[0] - top[0], q[1] - top[1], q[2] - top[2]]); tens.push(ten[k]);
    }

    return { pts, tens, basket: pts[N], Dd, Tbasket: ten[0], Troot: ten[steps], fwd: [fx, fy], V, rho };
  }

  /* ---- the contact: the nozzle against the basket's funnel, its rim and its coupling ----------------------------------- */
  const CF = [0, 0, 0];
  /* The force (N, battle frame) the nozzle puts on the basket this step, into CF; its reaction is the receiver's. Its
     contact states kept on the hose: `side` 1 when the nozzle came past the rim inside it, -1 outside, 0 clear; `coup` the
     depth it has gone into the latches. True when the latches close. */
  function contact(S     , H     , R     )          {
    CF[0] = 0; CF[1] = 0; CF[2] = 0;
    const N = H.N, x = H.x, v = H.v, f = H.f, i = 3 * N, j = 3 * (N - 1);
    let ax = x[i] - x[j], ay = x[i + 1] - x[j + 1], az = x[i + 2] - x[j + 2];
    const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
    const dx = R.tip[0] - x[i], dy = R.tip[1] - x[i + 1], dz = R.tip[2] - x[i + 2];
    const s = dx * ax + dy * ay + dz * az, px = dx - s * ax, py = dy - s * ay, pz = dz - s * az, r = Math.hypot(px, py, pz);
    const ux = r > 1e-9 ? px / r : 0, uy = r > 1e-9 ? py / r : 0, uz = r > 1e-9 ? pz / r : 0;
    const Rr = f.Dd / 2, hb = HOSE.hb, rn = R.rn, rt = HOSE.rt, tb = (Rr - rt) / hb, cb = 1 / Math.sqrt(1 + tb * tb);
    const rvx = R.tipV[0] - v[i], rvy = R.tipV[1] - v[i + 1], rvz = R.tipV[2] - v[i + 2];
    /* which side of the rim the nozzle came past it */
    if (H.sPrev > hb && s <= hb && H.side === 0 && r < Rr + 1.0) { H.side = r < Rr ? 1 : -1; H.entered = S.t; H.vRim = -(R.tipV[0] - v[i]) * ax - (R.tipV[1] - v[i + 1]) * ay - (R.tipV[2] - v[i + 2]) * az; if (S.attempt && S.attempt.vRim == null) { S.attempt.vRim = H.vRim; S.attempt.rRim = r; } }
    if (s > hb + 1.0 || r > Rr + 1.5) { if (H.side !== 0) H.left = S.t; H.side = 0; H.coup = 0; }
    H.sPrev = s;
    let touched = false;
    const push = (nx        , ny        , nz        , pen        , kk        , cc        )       => {
      const vn = rvx * nx + rvy * ny + rvz * nz, Fm = Math.max(0, kk * pen + cc * vn);
      CF[0] += Fm * nx; CF[1] += Fm * ny; CF[2] += Fm * nz; touched = true;
    };
    /* the rim, a ring Rr round the axis at hb, from either side */
    { const qr = r - Rr, qs = s - hb, q = Math.hypot(qr, qs), pen = rn + HOSE.rim - q;
      if (pen > 0 && q > 1e-6) { const nx = (qr * ux + qs * ax) / q, ny = (qr * uy + qs * ay) / q, nz = (qr * uz + qs * az) / q; push(-nx, -ny, -nz, pen, HOSE.kw, HOSE.cw); H.rimHit = S.t; } }
    if (!(H.side === 1 && s <= 0 && r < rt)) H.inT = 0;
    if (H.side === 1 && s < hb + rn) {
      if (s > 0) {
        /* inside the funnel: its wall at R(s); the nozzle pressing out on it presses the basket out along its normal */
        const Rs = rt + (Rr - rt) * s / hb, pen = (r + rn - Rs) * cb;
        if (pen > 0) { push(cb * (ux - tb * ax), cb * (uy - tb * ay), cb * (uz - tb * az), pen, HOSE.kw, HOSE.cw); H.wall = S.t; }
      } else if (r < rt) {
        /* in the throat, against the latches: they push back along the axis as the nozzle goes in; dl in, their
           toggles are past its groove, and they close behind it once it has stayed there tl; db further in the nozzle
           meets the coupling's own body, metal through a seal, and the basket is thrown off it */
        const pen = -s, deep = pen - HOSE.dl - HOSE.db;
        H.coup = Math.max(H.coup, pen); H.coupT = S.t;
        const vn = -(rvx * ax + rvy * ay + rvz * az);
        const Fm = Math.max(0, HOSE.kc * pen + HOSE.cc * vn + (deep > 0 ? HOSE.kb * deep : 0));
        CF[0] -= Fm * ax; CF[1] -= Fm * ay; CF[2] -= Fm * az; touched = true; H.coupF = Math.max(H.coupF, Fm);
        if (deep > 0) H.bottomed = S.t;
        if (pen >= HOSE.dl) { H.inT = (H.inT || 0) + S.h; if (H.inT >= HOSE.tl) return true; } else H.inT = 0;
      } else {
        /* the coupling's face round the throat: a wall square to the axis */
        push(-ax, -ay, -az, -s, HOSE.kw, HOSE.cw);
      }
    } else if (H.side === -1 && s > -0.3 && s < hb + rn) {
      /* outside it: the canopy's outer face at R(s) pushes the nozzle off */
      const Rs = rt + (Rr - rt) * clamp(s, 0, hb) / hb + HOSE.rim, pen = (Rs - (r - rn)) * cb;
      if (pen > 0 && pen < 0.3) { push(-cb * (ux - tb * ax), -cb * (uy - tb * ay), -cb * (uz - tb * az), pen, HOSE.kw, HOSE.cw); H.rimHit = S.t; }
    }
    if (touched) H.touched = S.t;
    return false;
  }

  /* ---- one step of the hose ----------------------------------------------------------------------------------------- */
  const A3 = new Float64Array(3), U3 = [0, 0, 0], M3 = [0, 0, 0];
  const TA = new Float64Array(64), TB = new Float64Array(64), TC = new Float64Array(64), TD = new Float64Array(64), NX = new Float64Array(3 * 64), CL = new Float64Array(64);
  function hoseStep(S     , H     , k        , n        , h        )       {
    const N = H.N, f = H.f, x = H.x, v = H.v, p = H.p, m = H.m, w = H.w, F = H.F, R = S.receiver && S.receiver.hose === H ? S.receiver : null;
    const l = H.L / N, rho = S.rho, qd = 0.5 * rho;
    /* the pod's end of it: where the pod is now, between where it was at the frame's start and end */
    const a = (k + 1) / n;
    for (let j = 0; j < 3; j++) { x[j] = H.r0[j] + (H.r1[j] - H.r0[j]) * a; v[j] = H.v0[j] + (H.v1[j] - H.v0[j]) * a; }
    const mn = f.mh * l;
    for (let i = 1; i < N; i++) { m[i] = mn; w[i] = 1 / mn; }
    m[N] = f.md + mn / 2; w[N] = 1 / m[N]; w[0] = 0; m[0] = mn;
    F.fill(0);
    for (let i = 1; i <= N; i++) F[3 * i + 2] -= m[i] * G;
    /* the sky's wind between the pod's end and the basket's, straight between them (it changes over kilometres) */
    const ms = H.ms, md = H.md;
    for (let jseg = 0; jseg < N; jseg++) {
      const i0 = 3 * jseg, i1 = i0 + 3, s0 = (jseg + 0.5) / N;
      A3[0] = (x[i0] + x[i1]) / 2; A3[1] = (x[i0 + 1] + x[i1 + 1]) / 2; A3[2] = (x[i0 + 2] + x[i1 + 2]) / 2;
      M3[0] = ms[0] + (md[0] - ms[0]) * s0; M3[1] = ms[1] + (md[1] - ms[1]) * s0; M3[2] = ms[2] + (md[2] - ms[2]) * s0;
      airAt(S, A3, M3, U3);
      let tx = x[i1] - x[i0], ty = x[i1 + 1] - x[i0 + 1], tz = x[i1 + 2] - x[i0 + 2];
      const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
      const rx = (v[i0] + v[i1]) / 2 - U3[0], ry = (v[i0 + 1] + v[i1 + 1]) / 2 - U3[1], rz = (v[i0 + 2] + v[i1 + 2]) / 2 - U3[2];
      const rt = rx * tx + ry * ty + rz * tz, nx = rx - rt * tx, ny = ry - rt * ty, nz = rz - rt * tz, nl = Math.hypot(nx, ny, nz);
      const kn = qd * HOSE.Cdn * f.dh * l * nl, kt = qd * HOSE.Cdt * PI * f.dh * l * Math.abs(rt);
      const Fx = -(kn * nx + kt * rt * tx), Fy = -(kn * ny + kt * rt * ty), Fz = -(kn * nz + kt * rt * tz);
      F[i0] += Fx / 2; F[i0 + 1] += Fy / 2; F[i0 + 2] += Fz / 2; F[i1] += Fx / 2; F[i1 + 1] += Fy / 2; F[i1 + 2] += Fz / 2;
    }
    /* the basket: its drag in the air where it is, and the nozzle's push */
    const iN = 3 * N;
    airAt(S, [x[iN], x[iN + 1], x[iN + 2]], md, U3);
    const brx = v[iN] - U3[0], bry = v[iN + 1] - U3[1], brz = v[iN + 2] - U3[2], bl = Math.hypot(brx, bry, brz), kd = qd * f.Sd * bl;
    const Dx = -kd * brx, Dy = -kd * bry, Dz = -kd * brz;
    F[iN] += Dx; F[iN + 1] += Dy; F[iN + 2] += Dz;
    H.Fd[0] = Dx; H.Fd[1] = Dy; H.Fd[2] = Dz;
    if (R && !H.seat) {
      if (contact(S, H, R)) seat(S, H, R, x[iN] - R.tip[0], x[iN + 1] - R.tip[1], x[iN + 2] - R.tip[2]);
      else {
        F[iN] += CF[0]; F[iN + 1] += CF[1]; F[iN + 2] += CF[2];
        R.force[0] -= CF[0]; R.force[1] -= CF[1]; R.force[2] -= CF[2];
      }
    }
    /* seated: the latches hold the coupling on the nozzle, a stiff damped joint (EST: a few millimetres' give at the pull
       that opens them) from where the coupling was on the nozzle as they closed; the probe feels the joint's force back.
       A pull along the probe over Fout opens them; a load across it over Fbreak breaks the probe's tip. */
    if (R && H.seat) {
      const jx = R.tip[0] + H.jo[0] - x[iN], jy = R.tip[1] + H.jo[1] - x[iN + 1], jz = R.tip[2] + H.jo[2] - x[iN + 2];
      const Fx = HOSE.kj * jx + HOSE.cj * (R.tipV[0] - v[iN]), Fy = HOSE.kj * jy + HOSE.cj * (R.tipV[1] - v[iN + 1]), Fz = HOSE.kj * jz + HOSE.cj * (R.tipV[2] - v[iN + 2]);
      F[iN] += Fx; F[iN + 1] += Fy; F[iN + 2] += Fz;
      R.force[0] -= Fx; R.force[1] -= Fy; R.force[2] -= Fz;
      const pull = -(Fx * R.fwd[0] + Fy * R.fwd[1] + Fz * R.fwd[2]), lat = Math.hypot(Fx + pull * R.fwd[0], Fy + pull * R.fwd[1], Fz + pull * R.fwd[2]);
      H.pull = pull; H.lat = lat; H.maxPull = Math.max(H.maxPull, pull); H.maxLat = Math.max(H.maxLat || 0, lat);
      if (lat > HOSE.Fbreak) unseat(S, H, R, 'broke');
      else if (pull > HOSE.Fout) unseat(S, H, R, 'pulled');
    }
    /* the step: the forces, then where that would take each node */
    for (let i = 1; i <= N; i++) {
      const q = 3 * i;
      v[q] += F[q] * w[i] * h; v[q + 1] += F[q + 1] * w[i] * h; v[q + 2] += F[q + 2] * w[i] * h;
      p[q] = x[q] + v[q] * h; p[q + 1] = x[q + 1] + v[q + 1] * h; p[q + 2] = x[q + 2] + v[q + 2] * h;
    }
    p[0] = x[0]; p[1] = x[1]; p[2] = x[2];
    /* the lengths held: XPBD's projection, each pass one tridiagonal solve */
    const lam = H.lam, at = l / HOSE.EA / (h * h), atc = l / HOSE.EAc / (h * h);
    lam.fill(0);
    for (let it = 0; it < HOSE.iters; it++) {
      for (let j = 0; j < N; j++) {
        const q0 = 3 * j, q1 = q0 + 3;
        const dx = p[q1] - p[q0], dy = p[q1 + 1] - p[q0 + 1], dz = p[q1 + 2] - p[q0 + 2], d = Math.hypot(dx, dy, dz) || 1e-9;
        NX[q0] = dx / d; NX[q0 + 1] = dy / d; NX[q0 + 2] = dz / d; CL[j] = d - l;
      }
      for (let j = 0; j < N; j++) {
        /* (a segment shorter than its length is hose bent between its nodes: it pushes back hardly at all) */
        const aj = CL[j] < 0 ? atc : at, q0 = 3 * j;
        TB[j] = w[j] + w[j + 1] + aj;
        TD[j] = -CL[j] - aj * lam[j];
        TA[j] = j > 0 ? -w[j] * (NX[q0] * NX[q0 - 3] + NX[q0 + 1] * NX[q0 - 2] + NX[q0 + 2] * NX[q0 - 1]) : 0;
        TC[j] = j < N - 1 ? -w[j + 1] * (NX[q0] * NX[q0 + 3] + NX[q0 + 1] * NX[q0 + 4] + NX[q0 + 2] * NX[q0 + 5]) : 0;
      }
      /* (Thomas: forward sweep, back substitution; the system is diagonally dominant, a chain's) */
      for (let j = 1; j < N; j++) { const mm = TA[j] / TB[j - 1]; TB[j] -= mm * TC[j - 1]; TD[j] -= mm * TD[j - 1]; }
      TD[N - 1] /= TB[N - 1];
      for (let j = N - 2; j >= 0; j--) TD[j] = (TD[j] - TC[j] * TD[j + 1]) / TB[j];
      for (let j = 0; j < N; j++) {
        const dl = TD[j], q0 = 3 * j, q1 = q0 + 3;
        lam[j] += dl;
        /* (C_j's gradient is -n at its near end and +n at its far end) */
        p[q0] -= w[j] * NX[q0] * dl; p[q0 + 1] -= w[j] * NX[q0 + 1] * dl; p[q0 + 2] -= w[j] * NX[q0 + 2] * dl;
        p[q1] += w[j + 1] * NX[q0] * dl; p[q1 + 1] += w[j + 1] * NX[q0 + 1] * dl; p[q1 + 2] += w[j + 1] * NX[q0 + 2] * dl;
      }
    }
    for (let i = 1; i <= N; i++) {
      const q = 3 * i;
      v[q] = (p[q] - x[q]) / h; v[q + 1] = (p[q + 1] - x[q + 1]) / h; v[q + 2] = (p[q + 2] - x[q + 2]) / h;
      x[q] = p[q]; x[q + 1] = p[q + 1]; x[q + 2] = p[q + 2];
    }
    for (let j = 0; j < N; j++) H.T[j] = -lam[j] / (h * h);
    /* the pod feels the hose's pull along its first segment */
    const T0 = Math.max(0, H.T[0]);
    H.podF[0] += T0 * NX[0]; H.podF[1] += T0 * NX[1]; H.podF[2] += T0 * NX[2]; H.nF++;
    /* the drum: it holds its take-up tension, pays out to its stop at full trail and no further */
    const vin = f.vin || 2, Ir = f.Ir || 30, Lmin = f.L - (f.range || 8) - 2;
    H.vL += (T0 - f.Tr - HOSE.cr * H.vL) / Ir * h;
    H.vL = clamp(H.vL, -vin, 3);
    H.L += H.vL * h;
    if (H.L >= f.L) { H.L = f.L; if (H.vL > 0) H.vL = 0; }
    if (H.L <= Lmin) { H.L = Lmin; if (H.vL < 0) H.vL = 0; }
    /* the slack: how much more hose is out than the straight line from the pod to the basket (its curve's own share
       aside, as hang gives it); a loop running down it shows as the largest kink between segments */
    let kink = 0;
    for (let j = 1; j < N; j++) { const q = 3 * j, c = NX[q] * NX[q - 3] + NX[q + 1] * NX[q - 2] + NX[q + 2] * NX[q - 1]; kink = Math.max(kink, Math.acos(clamp(c, -1, 1))); }
    H.kink = kink;
    if (H.seat) { H.kinkMax = Math.max(H.kinkMax, kink); if (kink > HOSE.loop) H.loopT = S.t; }
  }
  function seat(S     , H     , R     , ox        , oy        , oz        )       {
    H.seat = 1; H.seatT = S.t; H.maxPull = 0; H.maxLat = 0; H.kinkMax = 0; H.loopT = -Infinity; H.jo = [ox, oy, oz];
    const a = S.attempt;
    if (a && !a.out) { a.out = 'seated'; a.t1 = S.t; a.vc = R.vClose; }
    S.log.push({ t: S.t, what: 'seated', v: R.vClose });
  }
  /* The latches open, and why, as it happened: the probe broken across; a pull meant to end the contact (the pilot
     dropping back to disconnect, or a man's hands pulling back); latches open within a moment of closing, which never held
     (the basket bounced off them); a loop of slack running down the hose that snatched the basket off (whipped: a kink
     in it past a loop's, HOSE.loop, within the last half second); else a pull, meant (the pilot dropping back to
     disconnect, or a man's hands drawing back) or not (a receiver who drifted back until it opened them). `full`,
     whether his tanks were full then. */
  function unseat(S     , H     , R     , why        )       {
    H.seat = 0; H.side = 0; H.coup = 0; H.unseatT = S.t;
    const a = S.attempt, meant = R.hands ? true : R.pil && R.pil.phase === 'off';
    const kind = why === 'broke' ? 'broke' : S.t - H.seatT < 0.3 ? 'bounced' : S.t - H.loopT < 0.5 ? 'whipped' : meant ? 'disconnected' : 'pulled off';
    if (a && a.out === 'seated' && kind !== 'disconnected') { a.out = kind; a.t2 = S.t; }
    S.log.push({ t: S.t, what: kind, pull: H.pull, lat: H.lat, kink: H.kinkMax, full: R.h.fuel >= R.room - 1 });
    if (why === 'broke') R.broken = true;
  }

  /* ==== THE PILOT ===================================================================================================== */

  /* His sight of the coupling against his probe's tip, in the tanker's track (forward along its path, right, up): where
     it is ahead of the tip (m), and how fast that changes. */
  function sight(S     , R     , o     )       {
    const H = R.hose, N = H.N, x = H.x, v = H.v, i = 3 * N, b = S.tanker.b;
    const gx = b.ve, gy = -b.vn, gl = Math.hypot(gx, gy) || 1, fx = gx / gl, fy = gy / gl;
    const dx = x[i] - R.tip[0], dy = x[i + 1] - R.tip[1], dz = x[i + 2] - R.tip[2];
    const vx = v[i] - R.tipV[0], vy = v[i + 1] - R.tipV[1], vz = v[i + 2] - R.tipV[2];
    o.al = dx * fx + dy * fy; o.lat = -dx * fy + dy * fx; o.ver = dz;
    o.val = vx * fx + vy * fy; o.vlat = -vx * fy + vy * fx; o.vver = vz;
    o.fx = fx; o.fy = fy; o.gx = gx; o.gy = gy; o.gz = -b.vd;
  }
  function pilotMake(R     , seed        )      {
    const s = R.skill;
    return { phase: 'astern', since: 0, hist: []         , rng: (seed >>> 0) || 1, eq: 0, ep: 0, er: 0, steady: 0, vc: PILOT.aim, tries: 0,
      tau: bySkill(PILOT.tau, s), seen: bySkill(PILOT.seen, s), mis: bySkill(PILOT.misjudge, s), kp: bySkill(PILOT.kp, s), lead: bySkill(PILOT.lead, s),
      kc: bySkill(PILOT.kc, s), settle: bySkill(PILOT.settle, s), pushTo: 3.0, j: 1, cSeen: null                 , tSeen: -1, dc: null                  };
  }
  const SG      = {};
  /* One look and one decision a frame: what he wants of the aircraft as a velocity over the ground (flight.ts takes it to
     an attitude, at its own rates, with his tremor). */
  function pilot(S     , R     , dt        )       {
    const P = R.pil, H = R.hose, c = R.cmd;
    sight(S, R, SG);
    /* he sees it late, and a little off */
    P.hist.push({ t: S.t, al: SG.al, lat: SG.lat, ver: SG.ver, val: SG.val, vlat: SG.vlat, vver: SG.vver });
    while (P.hist.length > 2 && P.hist[1].t <= S.t - P.tau) P.hist.shift();
    const seen = P.hist[0];
    P.eq = FL.wander(P, P.eq, dt, 1.5); P.ep = FL.wander(P, P.ep, dt, 1.5); P.er = FL.wander(P, P.er, dt, 2.0);
    const al = seen.al + P.er * P.seen * 2, lat = seen.lat + P.eq * P.seen, ver = seen.ver + P.ep * P.seen;
    const hoseIn = H.f.L - H.L;
    let vAl = 0, aim = true;
    const ph = P.phase, tin = S.t - P.since, go = (p        )       => { P.phase = p; P.since = S.t; };
    if (ph === 'astern') {
      vAl = clamp(0.35 * (al - 9), -2, 2);
      if (Math.abs(al - 9) < 1.5 && Math.hypot(lat, ver) < 0.8 && tin > 3) go('pre');
    } else if (ph === 'pre' || ph === 'back') {
      vAl = clamp(0.5 * (al - 3), -1.5, 1.5);
      const steady = Math.abs(al - 3) < 0.5 && Math.hypot(lat, ver) < PILOT.tol && Math.hypot(seen.vlat, seen.vver) < 0.3;
      P.steady = steady ? P.steady + dt : 0;
      if (P.steady > P.settle && !R.broken) {
        /* the closure he means is the manual's; how fast he sees himself closing is his judgement's, this go's (a fresh
           one each go, from his own generator): he reads j times the closure he has, so he settles on aim / j */
        P.vc = P.aim || PILOT.aim; P.j = 1 + P.mis * (2 * FL.rand(P) - 1); P.cSeen = null; P.tSeen = -1; P.dc = null;
        P.tries++; go('close');
        S.attempt = { n: P.tries, t0: S.t, vc: P.vc / P.j, j: P.j, out: null };
        S.attempts.push(S.attempt); H.coupF = 0;
      }
    } else if (ph === 'close') {
      /* he flies the closure he means by what he sees of it, a reaction time late and by his judgement, with as much lead on
         its trend as he has: he asks his hands (flight.ts handGain) for more speed over the tanker while he sees himself
         short of it and less while over, as hard as his hand is heavy (kc, an acceleration for each m/s short, at most
         2 m/s^2: a few degrees of nose down). The aircraft answers only as fast as its nose and rotor let it, and he sees
         it late: a heavy hand with little lead overshoots, and the novice stabs at the basket in the last metre. One who
         reads his closure slow flies it fast; one who reads it fast creeps in and only pushes the basket ahead. (A
         helicopter gathers speed by pitching down, and the probe's tip, 9 m ahead of the hub, drops some 0.16 m a degree
         with it.) */
      const cs = -seen.val, dc = P.cSeen != null && seen.t > P.tSeen ? (cs - P.cSeen) / (seen.t - P.tSeen) : 0;
      if (seen.t > P.tSeen) { P.cSeen = cs; P.tSeen = seen.t; P.dc = P.dc == null ? dc : P.dc + (dc - P.dc) * Math.min(1, dt / 0.2); }
      const a = clamp(P.kc * (P.vc - P.j * (cs + P.lead * (P.dc || 0))), -2, 2);
      /* (his own speed over the tanker's along its track, which his hands now hold, and the acceleration on top) */
      const own = (R.F.vx - SG.gx) * SG.fx + (R.F.vy - SG.gy) * SG.fy;
      vAl = own + a / FL.handGain(R.skill);
      /* a good pilot sees a miss coming and goes back before he stabs at it: the basket more than its rim off his probe
         as he comes within a metre and a half */
      if (seen.al > 0.4 && seen.al < 1.5 && Math.hypot(lat + P.lead * seen.vlat, ver + P.lead * seen.vver) > H.f.Dd / 2 + 0.15 && R.skill > 0.5) { endAttempt(S, H, 'abandoned'); go('back'); }
      else if (H.seat) go('push');
      else if (SG.al < -0.6 || (H.side === 0 && H.left > P.since && SG.al < 0.3) || (H.coupT > P.since && hoseIn > 1.2) || tin > 15) {
        endAttempt(S, H, H.coupT > P.since ? 'soft' : H.side === 1 || H.wall > P.since ? 'bounced' : H.rimHit > P.since ? 'slid' : 'missed'); go('back');
      }
    } else if (ph === 'push') {
      if (!H.seat) go('back');
      else { vAl = hoseIn < P.pushTo - 0.3 ? P.vc : 0; aim = true; if (hoseIn >= P.pushTo - 0.3) go('fuel'); }
    } else if (ph === 'fuel') {
      if (!H.seat) go('back');
      else {
        vAl = clamp(-0.6 * (hoseIn - P.pushTo), -0.6, 0.6);
        if (R.h.fuel >= R.fill - 1) go('off');
      }
    } else if (ph === 'off') {
      vAl = -0.8;
      if (!H.seat && tin > 1) go('done');
    } else if (ph === 'done') {
      vAl = clamp(0.35 * (al - 12), -2, 2); aim = false;
    }
    if (ph === 'back' && al > 2.5) P.phase = 'pre';
    /* across and up: toward where he sees the coupling, leading its motion as his skill lets him */
    /* (done, he stands off to the right and a little below, clear of the hose) */
    const lat0 = aim ? 0 : -6, ver0 = aim ? 0 : 2;
    /* (dropping back with the basket beside his probe or behind its tip, between it and his rotor, he does not steer at
       it, which would draw it up into the disc: he holds his place across and up, as he sees it, until it is ahead
       again. The first thing a receiver is taught.) */
    const clear = ph === 'back' && seen.al < 1;
    const vLat = clear ? 0 : clamp(P.kp * (lat - lat0 + P.lead * seen.vlat), -1.5, 1.5);
    const vVer = clear ? 0 : clamp(P.kp * (ver - ver0 + P.lead * seen.vver), -1.5, 1.5);
    const fx = SG.fx, fy = SG.fy;
    c.vx = SG.gx + fx * vAl - fy * vLat; c.vy = SG.gy + fy * vAl + fx * vLat; c.vz = SG.gz + vVer;
    c.precise = ph === 'close' || ph === 'push' || ph === 'fuel' || ph === 'pre';
    /* (his nose held on the tanker's track with the pedals, as a receiver keeps his line with the tanker's: a helicopter's
       fin turns its nose into the air past it, and in the tanker's wake that air comes some degrees across, so the nose
       left to the fin would swing the probe's tip, 9 m ahead of the hub, a metre for each six degrees) */
    c.yaw = DM.atan2(fy, fx);
    R.vClose = -SG.val;
  }
  function endAttempt(S     , H     , out        )       {
    const a = S.attempt;
    if (a && !a.out) { a.out = out; a.t1 = S.t; a.coupF = H.coupF; }
    S.log.push({ t: S.t, what: out });
  }

  /* ==== THE SCENE'S STEP ============================================================================================== */

  /* A tanker, its hoses trailed, and a receiver behind one of them, in the air of a place at a world time. Options:
     lat, lon, t0 (world time, s), z (m above sea level), V (m/s through the air) and flap (share), unset its pod's
     refuelling configuration at its mass (wings-lift.ts refuel), psi (the tanker's heading, NED), fuel (the tanker's, kg),
     pod ('podL' or 'podR'), skill (the receiver's pilot, 0 to 1), rfuel (the receiver's fuel, kg), seed; and for the
     checks: still (no wind), gusts false, wake false, bow false, receiver false. */
  function make(o     )      {
    const t0 = o.t0 != null ? o.t0 : 0, Wd = aloft({ lat: o.lat != null ? o.lat : 54.5, lon: o.lon != null ? o.lon : 18.5, t0, seed: o.seed || 0 });
    /* (still air for a check: the sky's temperature and pressure, no wind at all, for the tanker as for the hose) */
    if (o.still) Wd.wind = { x: 0, y: 0 };
    const S      = { opts: o, world: Wd, t: 0, log: [], attempts: [], attempt: null, podId: o.pod || 'podL', hoses: [], cost: { ms: 0, steps: 0 }, rho: 1 };
    S.tanker = tankerMake(Wd, { z: o.z != null ? o.z : 2000, V: o.V, psi: o.psi, flap: o.flap, fuel: o.fuel });
    S.rho = AIR.airOf(Wd, S.tanker.z0, AS, 0).rho;
    wakeOf(S);
    if (o.receiver !== false) S.receiver = receiverMake(S, { skill: o.skill, fuel: o.rfuel, back: o.back, fill: o.fill });
    for (const id of Object.keys(S.tanker.pods)) {
      const H = hoseMake(S, id);
      S.hoses.push(H);
      L.hdu(S.tanker.b, id, { trail: 1, out: H.L, drum: 1, floor: o.floor != null ? o.floor : 6000 });
      if (S.receiver && id === S.podId) S.receiver.hose = H;
    }
    if (S.receiver) {
      const R = S.receiver;
      R.pil = pilotMake(R, ((o.seed || 0) * 2654435761 + 0x9e3779b9) >>> 0);
      /* (a check's closure: flown at exactly vc, judged without error) */
      if (o.vc != null) { R.pil.aim = o.vc; R.pil.mis = 0; }
      R.fuel0 = R.h.fuel;
    }
    for (const H of S.hoses) { pointOf(S.tanker.b, H.pod.at, PV); for (let j = 0; j < 3; j++) { H.r1[j] = PV.p[j]; H.v1[j] = PV.v[j]; } }
    return S;
  }
  /* One frame (dt s, a sixtieth): the pilot looks and decides, the tanker's crew fly it a step (Wings), and the hose and
     the receiver are stepped together at HOSE.hz, the hose's end following the pod; then the pull on the pods, the fuel. */
  function step(S     , dt        )       {
    const c0 = now(), T = S.tanker, b = T.b, R = S.receiver;
    S.world.time = S.t;
    if (R && !R.hands && !S.opts.probeLine) pilot(S, R, dt);
    /* the pods: what the hose asks of them, and its pull, the mean of the last frame's steps (body axes) */
    W.dcm(b, CM);
    for (const H of S.hoses) {
      const k = H.nF || 1, fx = H.podF[0] / k, fy = H.podF[1] / k, fz = H.podF[2] / k;
      const fn = -fy, fe = fx, fd = -fz;
      const bx = CM[0] * fn + CM[3] * fe + CM[6] * fd, by = CM[1] * fn + CM[4] * fe + CM[7] * fd, bz = CM[2] * fn + CM[5] * fe + CM[8] * fd;
      /* (the receiver asks for fuel while seated and short of what he means to take, his pilot's fill or, in a man's hands,
         all his tanks take; never more in a frame than they have room for, as his valves shut when they are full) */
      const fill = R && R.hose === H && H.seat ? (R.hands ? R.room : R.pil && R.pil.phase !== 'off' ? R.fill : 0) - R.h.fuel : 0;
      const st = L.hdu(b, H.id, { out: H.L, fx: bx, fy: by, fz: bz, ask: fill > 1e-6 ? Math.min(R.rate, fill / dt) : 0 });
      H.given0 = st.given; H.podF[0] = 0; H.podF[1] = 0; H.podF[2] = 0; H.nF = 0;
      for (let j = 0; j < 3; j++) { H.r0[j] = H.r1[j]; H.v0[j] = H.v1[j]; }
    }
    tankerFly(T, dt);
    S.world.time = S.t;
    W.step(b, T.world, dt);
    wakeOf(S);
    for (const H of S.hoses) {
      pointOf(b, H.pod.at, PV); for (let j = 0; j < 3; j++) { H.r1[j] = PV.p[j]; H.v1[j] = PV.v[j]; }
      /* the fuel the pod gave this frame goes into the receiver's tanks, and its mass with it */
      const st = L.hdu(b, H.id);
      if (R && R.hose === H && st.given > H.given0) {
        const got = st.given - H.given0;
        R.h.fuel += got; R.h.mass = R.fu.op + R.h.fuel;
        S.fedSince = S.fedSince || S.t; S.lastFed = S.t;
      }
      H.flow = st.flow;
      /* (the sky's mean wind at the hose's two ends, for its steps) */
      skyWind(S, H.r1, H.ms);
      const iN = 3 * H.N; skyWind(S, [H.x[iN], H.x[iN + 1], H.x[iN + 2]], H.md);
    }
    S.rho = AIR.airOf(S.world, -b.d, AS, S.t).rho;
    const n = Math.max(1, Math.round(dt * HOSE.hz)), h = dt / n;
    S.h = h;
    for (let k = 0; k < n; k++) {
      S.t += h; S.world.time = S.t;
      S.sub = (k + 1) / n;
      if (R) receiverStep(S, R, h);
      for (const H of S.hoses) hoseStep(S, H, k, n, h);
    }
    S.cost.ms += now() - c0; S.cost.steps++;
  }
  /* The receiver a step: the sky's air on it and the tanker's wake (its disc averages out the finer gusts), the hose's
     force on its probe from the last step, flown by its pilot's hands (rotorStep) or a man's (`direct`). */
  const RA = [0, 0, 0];
  function receiverStep(S     , R     , h        )       {
    if (S.opts.probeLine) { probeLine(S, R, h); return; }
    const F = R.F, c = R.cmd;
    skyWind(S, [F.x, F.y, F.z + 3], RA);
    wakeAt(S, [F.x, F.y, F.z + 3], RA);
    c.air[0] = RA[0]; c.air[1] = RA[1]; c.air[2] = RA[2];
    c.ext[0] = R.force[0]; c.ext[1] = R.force[1]; c.ext[2] = R.force[2];
    R.force[0] = 0; R.force[1] = 0; R.force[2] = 0;
    c.direct = R.hands ? R.hands : null;
    R.h.skill = R.skill;
    const tp0 = R.tip[0], tp1 = R.tip[1], tp2 = R.tip[2];
    FL.rotorStep(S.world, R.h, c, h);
    /* its engines burn their fuel at the power the rotor took (flight.ts ROTOR: the turboshafts' sfc, as the planner
       burns it), and its mass goes with it */
    const sfc = (FL.ROTOR[R.h.kind] || FL.ROTOR.h60).sfc || 0;
    if (sfc > 0 && F.P > 0 && R.h.fuel > 0) { const bn = Math.min(R.h.fuel, sfc * F.P * h); R.h.fuel -= bn; R.burnt += bn; R.h.mass = R.fu.op + R.h.fuel; }
    tipOf(R);
    R.tipV[0] = (R.tip[0] - tp0) / h; R.tipV[1] = (R.tip[1] - tp1) / h; R.tipV[2] = (R.tip[2] - tp2) / h;
    /* its speed through the air and its rotor's induced flow (momentum theory, Glauert), for its own flows */
    R.va = [F.vx - RA[0], F.vy - RA[1], F.vz - RA[2]];
    R.vair = Math.hypot(R.va[0], R.va[1], R.va[2]);
    const A = PI * (R.T.rotorR || 8.18) ** 2, vh2 = Math.max(0, F.T) / (2 * S.rho * A), V2 = R.vair * R.vair;
    R.vi = Math.sqrt(Math.max(0, (-V2 + Math.sqrt(V2 * V2 + 4 * vh2 * vh2)) / 2));
    /* the basket in the disc: the blades strike it */
    const H = R.hose;
    if (H && !R.struck) {
      const iN = 3 * H.N, hub = FL.toWorld({ x: F.x, y: F.y, z: F.z }, R.ax, R.hub), U = R.ax.U;
      const qx = H.x[iN] - hub[0], qy = H.x[iN + 1] - hub[1], qz = H.x[iN + 2] - hub[2], up = qx * U[0] + qy * U[1] + qz * U[2];
      if (Math.abs(up) < 0.5 && Math.hypot(qx - up * U[0], qy - up * U[1], qz - up * U[2]) < (R.T.rotorR || 8.18)) { R.struck = S.t; S.log.push({ t: S.t, what: 'basket in the blades' }); }
    }
  }

  /* TEST BED, for the checks only (no player sees it): the probe's tip driven straight up the basket's axis as it hung
     when the run began, from 1.2 m behind the coupling, at a closing speed of opts.probeLine m/s over the pod's own way,
     on for 2.5 m past where the coupling was, then held there; the helicopter behind it is not flown. It puts the contact,
     the latches and the drum to a closure with no pilot's error in it. */
  function probeLine(S     , R     , h        )       {
    const H = R.hose, iN = 3 * H.N, j = iN - 3, a = S.sub || 1;
    /* (the pod where the hose's end is this step: between its places at the frame's two ends, as hoseStep has it) */
    for (let k = 0; k < 3; k++) { PV.p[k] = H.r0[k] + (H.r1[k] - H.r0[k]) * a; PV.v[k] = H.v0[k] + (H.v1[k] - H.v0[k]) * a; }
    if (!R.line) {
      let ax = H.x[iN] - H.x[j], ay = H.x[iN + 1] - H.x[j + 1], az = H.x[iN + 2] - H.x[j + 2];
      const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
      R.line = { off: [H.x[iN] - PV.p[0], H.x[iN + 1] - PV.p[1], H.x[iN + 2] - PV.p[2]], a: [ax, ay, az], t0: S.t };
      R.pil.phase = 'test'; S.attempt = { n: 1, t0: S.t, vc: S.opts.probeLine, out: null }; S.attempts.push(S.attempt);
    }
    const L = R.line, v = S.opts.probeLine, d = Math.max(-2.5, 1.2 - v * (S.t - L.t0)), mv = d > -2.5 ? v : 0;
    for (let k = 0; k < 3; k++) { R.tip[k] = PV.p[k] + L.off[k] + L.a[k] * d; R.tipV[k] = PV.v[k] - L.a[k] * mv; R.fwd[k] = -L.a[k]; }
    R.force[0] = 0; R.force[1] = 0; R.force[2] = 0;
  }

  /* ==== MEASURES ====================================================================================================== */

  /* The hose's hang now against the static towed cable for the same hose (and the plain catenary): its nodes from the
     pod in the tanker's track (aft, down), the tension in each segment, the basket's trail and depth, and the largest
     difference between the hose flown and the cable integrated. */
  function hang(S     , H     )      {
    const b = S.tanker.b, E = W.eulerOf(b), ang = W.headingOf(E.psi), fx = DM.cos(ang), fy = DM.sin(ang), N = H.N;
    pointOf(b, H.pod.at, PV);
    const rel = (q                   )           => { const dx = q[0] - PV.p[0], dy = q[1] - PV.p[1]; return [-(dx * fx + dy * fy), -dx * fy + dy * fx, -(q[2] - PV.p[2])]; };
    const nodes             = [];
    for (let i = 0; i <= N; i++) nodes.push(rel([H.x[3 * i], H.x[3 * i + 1], H.x[3 * i + 2]]));
    const st = staticHang(S, H, S.opts.still ? null : null), ca = staticHang(S, H, null, { drag: false });
    const sp = st.pts.map((q          ) => rel([PV.p[0] + q[0], PV.p[1] + q[1], PV.p[2] + q[2]]));
    const cp = ca.pts.map((q          ) => rel([PV.p[0] + q[0], PV.p[1] + q[1], PV.p[2] + q[2]]));
    let dmax = 0; for (let i = 0; i <= N; i++) dmax = Math.max(dmax, Math.hypot(nodes[i][0] - sp[i][0], nodes[i][1] - sp[i][1], nodes[i][2] - sp[i][2]));
    const bk = nodes[N], last = nodes[N - 1];
    return { nodes, tension: Array.from(H.T), staticPts: sp, staticTen: st.tens, catPts: cp, catTen: ca.tens, dmax,
      trail: bk[0], depth: bk[2], side: bk[1], lastAngle: Math.atan2(bk[2] - last[2], bk[0] - last[0]), Dd: st.Dd, wd: H.f.md * G, out: H.L,
      rootT: H.T[0], endT: H.T[N - 1], staticRoot: st.Troot, staticEnd: st.Tbasket, V: st.V, rho: st.rho };
  }
  /* run a scene for `secs` seconds of its own time, a frame a sixtieth */
  function run(S     , secs        , each                             )      {
    const n = Math.round(secs * 60);
    for (let i = 0; i < n; i++) { step(S, 1 / 60); if (each && each(S) === true) break; }
    return S;
  }

  root.CinderHose = { HOSE, PILOT, CREW, aloft, make, step, run, hang, staticHang, wakeAt, receiverAt, airAt, contact, pilot, sight, tankerFly, pointOf };
  if (typeof module !== 'undefined') module.exports = root.CinderHose;
})(typeof globalThis !== 'undefined' ? globalThis : this);

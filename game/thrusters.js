/* GENERATED from src/thrusters.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* thrusters.ts (The mayfly 7.348, piece one): a thing that flies on rocket thrusters.

   A missile-defence kill vehicle steers in space with a "divert and attitude control system": small rocket thrusters
   that are either full on or shut, fired in pulses of a few thousandths of a second. On the ground the same machine can
   hover on them, one pointing down to carry its weight, the others spitting sideways to hold it in place and level
   (the hover tests of the 1990s and 2000s, in a netted cage). The battle had rotors and wings; nothing in it flew on
   jets it could only switch. Here is that, as physics, for any body of the battle's loose things:

     THE BODY       One of the battle's things (things.ts): its mass, its turning weight, its attitude as a quaternion,
                    its points that touch the ground, a wall, a window's sill, a man. Nothing of that is made again here.
                    A thing given thrusters has `t.jets`, and what the thrusters push is added to the forces things.ts
                    already sums in each of its substeps (1/240 s), through the hook it has for that (TH.forces).
     A THRUSTER     Where it is on the body, which way it pushes, how hard at its rated chamber pressure (N), its
                    specific impulse (s), its nozzle. Its valve is open or shut. The chamber fills and empties with a
                    lag (a few ms: pc), and the push is F = F_rated x pc x feed. What leaves is mass:
                    dm/dt = F / (Isp g0), so the body gets lighter and its turning weight less as it flies.
     THE FEED       One helium bottle pushes the propellant out of the tanks through a regulator ("the pressure").
                    While the bottle is above the regulator's setting the tanks stand at it; the bottle falls as it
                    gives its gas (polytropic, n 1.3: it cools as it empties), and once it cannot hold the setting the
                    tanks fall with it and every thruster's push with them. The lines lose pressure as the square of
                    the flow, so two thrusters firing together each push a little less than one alone.
     THE VALVES     A thruster cannot push a little. Its controller asks for a share of full push (a duty, 0 to 1) and
                    a modulator turns that into pulses: it keeps count of the push owed and opens the valve when a
                    whole shortest pulse is owed. Little owed: a short pulse now and then. Much: long ones, close
                    together. All of it: open. The rattle of such a machine is this, and nothing here makes it up.
     THE CONTROL    Where it wants to be gives a speed, the speed an acceleration, the acceleration a force; its
                    attitude wanted (level, its nose where it is told) against what it has gives a torque. Force and
                    torque together are six numbers, and each thruster gives its own six when open. Which thrusters,
                    how much: least squares with every duty held between 0 and 1, a few sweeps a tick from the last
                    answer (projected Gauss-Seidel). Nothing in it knows the layout: a design is a table, so one main
                    engine and side thrusters, or four canted ones and no side thrusters at all (it leans to go), or a
                    design with a thruster dead, are the same code.
     WHAT IT KNOWS  It steers by its own instruments, not the truth: gyros (good for a minute's flight), accelerometers
                    with a bias, a flow sensor that sees the ground move under it, a laser altimeter. So it drifts a
                    little, more where it is high or it is dark below.

   One world: the body is the battle's thing, the ground and the walls are the battle's, the air is the battle's wind.
   What a jet does to the ground, the dust, a man and the ear is in mayfly.ts. S.thrusterModel.on false: no thing is
   given thrusters and nothing here runs. Figures EST unless a source is named: small pressure-fed storable-propellant
   thrusters of 20 to 1,000 N, Isp 215 to 235 s at sea level, valves of 3 to 8 ms. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const TH = S.thingsModel;
  if (!TH || !TH.api || !TH.forces) return;
  const DM = root.CinderDMath || Math;
  const sqrt = Math.sqrt, abs = Math.abs;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const G0 = 9.80665;

  const TR      = S.thrusterModel = {
    on: true,
    ctrlHz: 120,                           // how often it thinks and sets its valves (every other substep of 1/240 s)
    /* the feed, for a body of scale 1 (volumes go as the cube of the scale) */
    feed: {
      bottle: 30e6,                        // Pa, the helium bottle full (300 bar)
      reg: 2.4e6,                          // Pa, what the regulator holds the tanks at
      drop: 0.3e6,                         // Pa, the least the regulator needs across it
      n: 1.3,                              // the bottle's gas as it empties, p ~ (share left)^n
      line: 0.12e6,                        // Pa lost in the lines with the main engine alone flowing
      rho: 1190,                           // kg/m^3, the propellants together (MMH and NTO at 1.65)
      ullage: 0.05,                        // of the tanks' volume, gas when full
      heShare: 0.092,                      // the bottle's volume, of the tanks': a little short, so the last tenth blows down
    },
    /* the allocator: sweeps a tick, what firing costs against what it gains, torque's weight against force's */
    alloc: { sweeps: 3, cost: 0.004, torque: 4 },
    /* a valve that does not answer is known dead after this long asked for (s) */
    detect: 0.08,
    /* what it knows: accelerometer bias (m/s^2, 1 sigma), the flow sensor's pull (1/s) and how high it works (m),
       its speed's noise at a metre up (m/s), the altimeter's noise (m) */
    nav: { bias: 0.03, flow: 4, flowTop: 9, flowNoise: 0.012, alt: 0.01 },
    designs: {}                       ,
    stats: { fitted: 0, armed: 0, ticks: 0, pulses: 0, dry: 0, dead: 0 },
  };

  /* ---- a design: the thrusters of a body, in its own axes ----------------------------------------------------------

     x forward, y to its right, z up as it stands (the battle's left-handed axes, as things.ts and chassis.ts), from its
     centre of mass. A thruster: r where it is (m), d the way it pushes the body (unit; its gas leaves the other way),
     F its rated push (N), isp (s), exit its nozzle's exit radius (m), up and down its chamber's time to fill and empty
     (s), min its shortest pulse (substeps of 1/240 s), g its group (0 main, 1 divert, 2 attitude). */
  function build(spec     )      {
    const T = spec.thrusters, n = T.length;
    const D      = {
      key: spec.key, label: spec.label || spec.key, base: spec.base || spec.key, scale: spec.scale || 1, n,
      l: spec.l, w: spec.w, h: spec.h, cgz: spec.cgz,
      dry: spec.dry, prop: spec.prop,
      I: spec.I.slice(), Ip: spec.Ip.slice(),          // kg m^2 dry; kg m^2 a kilogram of propellant aboard
      tilt: spec.tilt || 0, lean: spec.lean || 0.45,   // how much of its sideways push it gets by leaning; the most it leans (rad)
      r: new Float64Array(3 * n), d: new Float64Array(3 * n), c: new Float64Array(3 * n),
      F: new Float64Array(n), isp: new Float64Array(n), exit: new Float64Array(n),
      up: new Float64Array(n), down: new Float64Array(n), min: new Uint8Array(n), g: new Uint8Array(n),
      main: -1, B: new Float64Array(6 * n), inv: new Float64Array(n),
      ctl: Object.assign({ wn: 6, zeta: 0.9, kv: 1.1, ka: 3.2, kvz: 1.4, kaz: 4, kiz: 1.2, brake: 0.7, vmax: 4, vup: 3, vdn: 2.5, aup: 3, adn: 4.5 }, spec.ctl || {}),
      points: spec.points, parts: spec.parts || null,
    };
    let fz = 0, fside = 0, flowMain = 0, arm = 0;
    for (let k = 0; k < n; k++) {
      const q = T[k], j = 3 * k;
      const dl = sqrt(q.d[0] * q.d[0] + q.d[1] * q.d[1] + q.d[2] * q.d[2]) || 1;
      D.r[j] = q.r[0]; D.r[j + 1] = q.r[1]; D.r[j + 2] = q.r[2];
      D.d[j] = q.d[0] / dl; D.d[j + 1] = q.d[1] / dl; D.d[j + 2] = q.d[2] / dl;
      /* its torque about the centre of mass, a newton of push: r x d */
      D.c[j] = D.r[j + 1] * D.d[j + 2] - D.r[j + 2] * D.d[j + 1];
      D.c[j + 1] = D.r[j + 2] * D.d[j] - D.r[j] * D.d[j + 2];
      D.c[j + 2] = D.r[j] * D.d[j + 1] - D.r[j + 1] * D.d[j];
      D.F[k] = q.F; D.isp[k] = q.isp || 225; D.exit[k] = q.exit || 0.01;
      D.up[k] = q.up || 0.005; D.down[k] = q.down || 0.006; D.min[k] = q.min || 1; D.g[k] = q.g || 0;
      if (D.g[k] === 0) { fz += q.F * D.d[j + 2]; flowMain += q.F / (D.isp[k] * G0); if (D.main < 0 || q.F > D.F[D.main]) D.main = k; }
      if (D.g[k] === 1) fside = Math.max(fside, q.F * sqrt(D.d[j] * D.d[j] + D.d[j + 1] * D.d[j + 1]));
      arm = Math.max(arm, sqrt(D.r[j] * D.r[j] + D.r[j + 1] * D.r[j + 1]));
    }
    D.lift = fz; D.side = fside; D.arm = arm || 0.3; D.flowMain = flowMain || 0.1;
    D.most = DM.sin(D.lean) / DM.cos(D.lean);          // the most it leans, as a slope
    /* the allocator's columns: what each thruster gives of force and torque when open, force as a share of the dry
       weight, torque as a share of that weight on a quarter of the arm (so a newton-metre off counts for more than a
       newton off: it must stay level before it stays put) */
    const Fref = D.dry * 9.81, Tref = Fref * D.arm / TR.alloc.torque;
    D.Fref = Fref; D.Tref = Tref;
    for (let k = 0; k < n; k++) {
      const j = 3 * k, b = 6 * k; let s = 0;
      for (let a = 0; a < 3; a++) { D.B[b + a] = D.d[j + a] * D.F[k] / Fref; D.B[b + 3 + a] = D.c[j + a] * D.F[k] / Tref; }
      for (let a = 0; a < 6; a++) s += D.B[b + a] * D.B[b + a];
      D.inv[k] = 1 / (s + 1e-9);
    }
    /* the feed, by its size */
    const FD = TR.feed, vt = D.prop / FD.rho / (1 - FD.ullage);
    D.feed = { vu0: vt * FD.ullage, vb: vt * FD.heShare, kline: FD.line / (D.flowMain * D.flowMain), pref: FD.reg - FD.line };
    return D;
  }
  /* A design from its sheet; and the same design at another size: lengths by s, masses and pushes by s^3 (so it hovers
     at the same share of its push and for as long), turning weights by s^5, nozzles by s^1.5 (their area with the push). */
  TR.design = function (spec     )      { const D = build(spec); D.spec = spec; TR.designs[D.key] = D; return D; };
  TR.sized = function (base        , s        )      {
    const B0 = TR.designs[base];
    if (!B0) return null;
    if (!(s > 0) || abs(s - 1) < 1e-6) return B0;
    const key = base + '@' + (Math.round(s * 1000) / 1000);
    if (TR.designs[key]) return TR.designs[key];
    const sp = B0.spec, s3 = s * s * s, s5 = s3 * s * s;
    const spec = Object.assign({}, sp, {
      key, base, scale: s, l: sp.l * s, w: sp.w * s, h: sp.h * s, dry: sp.dry * s3, prop: sp.prop * s3,
      I: sp.I.map((v        ) => v * s5), Ip: sp.Ip.map((v        ) => v * s * s),
      thrusters: sp.thrusters.map((q     ) => Object.assign({}, q, { r: q.r.map((v        ) => v * s), F: q.F * s3, exit: (q.exit || 0.01) * Math.pow(s, 1.5) })),
    });
    return TR.design(spec);
  };

  /* The ring (scale 1: the cage rig): a ring of tank spheres round a core, 0.9 m across and 0.55 m tall, 54 kg dry with
     18 kg of propellant. One main engine under the middle, 950 N: 1.35 times its weight full, so in the hover its valve
     is open about three quarters of the time. Four divert thrusters of 190 N at its waist, through the centre of mass,
     one each way: it goes sideways without leaning, 2.6 m/s^2. Four attitude thrusters of 34 N under the rim, pushing up:
     whichever fires lifts that side. Four of 24 N across the rim's ends for yaw, in pairs that turn it without moving it. */
  TR.design({
    key: 'ring', label: 'Mayfly', l: 0.9, w: 0.9, h: 0.55, cgz: 0.3, dry: 54, prop: 18,
    I: [3.0, 3.0, 4.2], Ip: [0.04, 0.04, 0.073],
    thrusters: [
      { r: [0, 0, -0.2], d: [0, 0, 1], F: 950, isp: 232, exit: 0.034, up: 0.007, down: 0.009, min: 2, g: 0 },
      { r: [0.38, 0, 0.02], d: [-1, 0, 0], F: 190, isp: 228, exit: 0.017, up: 0.005, down: 0.006, min: 2, g: 1 },
      { r: [-0.38, 0, 0.02], d: [1, 0, 0], F: 190, isp: 228, exit: 0.017, up: 0.005, down: 0.006, min: 2, g: 1 },
      { r: [0, 0.38, 0.02], d: [0, -1, 0], F: 190, isp: 228, exit: 0.017, up: 0.005, down: 0.006, min: 2, g: 1 },
      { r: [0, -0.38, 0.02], d: [0, 1, 0], F: 190, isp: 228, exit: 0.017, up: 0.005, down: 0.006, min: 2, g: 1 },
      { r: [0.4, 0, -0.06], d: [0, 0, 1], F: 34, isp: 215, exit: 0.008, up: 0.004, down: 0.005, min: 1, g: 2 },
      { r: [-0.4, 0, -0.06], d: [0, 0, 1], F: 34, isp: 215, exit: 0.008, up: 0.004, down: 0.005, min: 1, g: 2 },
      { r: [0, 0.4, -0.06], d: [0, 0, 1], F: 34, isp: 215, exit: 0.008, up: 0.004, down: 0.005, min: 1, g: 2 },
      { r: [0, -0.4, -0.06], d: [0, 0, 1], F: 34, isp: 215, exit: 0.008, up: 0.004, down: 0.005, min: 1, g: 2 },
      { r: [0.4, 0, 0.08], d: [0, 1, 0], F: 24, isp: 215, exit: 0.007, up: 0.004, down: 0.005, min: 1, g: 2 },
      { r: [0.4, 0, 0.08], d: [0, -1, 0], F: 24, isp: 215, exit: 0.007, up: 0.004, down: 0.005, min: 1, g: 2 },
      { r: [-0.4, 0, 0.08], d: [0, -1, 0], F: 24, isp: 215, exit: 0.007, up: 0.004, down: 0.005, min: 1, g: 2 },
      { r: [-0.4, 0, 0.08], d: [0, 1, 0], F: 24, isp: 215, exit: 0.007, up: 0.004, down: 0.005, min: 1, g: 2 },
    ],
  });
  /* The four-poster: no main engine and no side thrusters. Four of 270 N at its corners, each leaned 9 degrees round the
     ring (two one way, two the other), all pulsing to carry it. More on one side tips it; more on one pair turns it; and
     it goes sideways only by leaning, as a rotor craft does. The same code flies it: only this table differs. */
  (function () {
    const a = 0.3, sn = DM.sin(0.157), cs = DM.cos(0.157), T        = [];
    for (const [sx, sy, tw] of [[1, 1, 1], [-1, -1, 1], [1, -1, -1], [-1, 1, -1]]) {
      /* round the ring from this corner: (-y, x) / |r| */
      const tx = -sy * 0.7071 * tw, ty = sx * 0.7071 * tw;
      T.push({ r: [sx * a, sy * a, -0.12], d: [tx * sn, ty * sn, cs], F: 270, isp: 228, exit: 0.02, up: 0.005, down: 0.006, min: 1, g: 0 });
    }
    TR.design({ key: 'poster', label: 'Four-poster', l: 0.9, w: 0.9, h: 0.55, cgz: 0.3, dry: 54, prop: 18, I: [3.0, 3.0, 4.2], Ip: [0.04, 0.04, 0.073],
      tilt: 1, lean: 0.4, thrusters: T, ctl: { wn: 7, kv: 0.9, ka: 2.4 } });
  })();

  /* ---- a thing fitted with a design --------------------------------------------------------------------------------- */

  /* The airframe as a body of the battle's (things.ts): a disc of tank spheres on four feet, by its size. Its points: the
     feet, the tanks' outsides round its waist, its top (the middle and four round it), the main nozzle's lip under it.
     Steel; two men's to carry; lying still it is a box of the battle's like any crate, and a round can break it. */
  TH.kinds.mayfly = {
    name: 'Mayfly', shape: 'box', l: 0.9, w: 0.9, h: 0.55, m: 72, mat: 'steel', battle: 'steel', hp: 40, carry: 'pair', f: 14, zeta: 0.35, cgz: 0.3,
    points(l        , w        , h        , cz        )           {
      const P3           = [], a = l / 2, b = w / 2, top = h - cz;
      for (const [sx, sy] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) P3.push(sx * 0.6 * a, sy * 0.6 * b, -cz);
      for (let i = 0; i < 8; i++) { const q = (i + 0.5) * Math.PI / 4; P3.push(a * DM.cos(q), b * DM.sin(q), 0.02 * h); }
      P3.push(0, 0, top);
      for (const [sx, sy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) P3.push(sx * 0.55 * a, sy * 0.55 * b, top);
      P3.push(0, 0, -cz + 0.1 * h);
      return P3;
    },
  };

  /* A body of a design put into the battle at a place (things.ts thingAdd: at rest on the ground, or in the air if z is
     given), fitted. */
  P.thrustersAdd = function (           design     , at     , opts      )      {
    const D = typeof design === 'string' ? TR.designs[design] : design;
    if (!TR.on || !D || !this.thingAdd) return null;
    const t = this.thingAdd(D.kind || 'mayfly', at, { l: D.l, w: D.w, h: D.h, m: D.dry + D.prop, label: D.label });
    if (!t) return null;
    this.thrustersFit(t, D, opts);
    return t;
  };

  /* Its jets: the design, each thruster's valve and chamber, the feed, where it is told to go, what it believes. opts:
     { prop: kg aboard (the design's, full), seed: for its own tolerances and its instruments' noise }. */
  P.thrustersFit = function (           t     , design     , opts      )      {
    const D = typeof design === 'string' ? TR.designs[design] : design;
    if (!TR.on || !t || !D) return null;
    const o = opts || {}, n = D.n;
    this.jetSerial = (this.jetSerial || 0) + 1;
    let seed = ((o.seed != null ? o.seed : (this.operationSeed || this.seed || 1) ^ Math.imul(this.jetSerial, 2654435761)) >>> 0) || 1;
    const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    const bell = () => (rnd() + rnd() + rnd() - 1.5) / 0.5;      // near enough a bell, 1 sigma about 1
    const J      = {
      D, n, armed: false, tick: -1, sub: 0, nsub: 1, ctlN: 2,
      open: new Uint8Array(n), left: new Uint8Array(n), dead: new Uint8Array(n), known: new Uint8Array(n),
      pc: new Float32Array(n), acc: new Float32Array(n), duty: new Float32Array(n), deadT: new Float32Array(n),
      lev: new Float32Array(n), out: new Float32Array(n), bits: new Uint16Array(n), bitsOut: new Uint16Array(n),
      dry: D.dry, prop: o.prop != null ? clamp(o.prop, 0, D.prop) : D.prop,
      feed: 1, feedS: 1, flow: 0, pBottle: TR.feed.bottle, pTank: TR.feed.reg, pMan: TR.feed.reg, heUsed: 0, thrust: 0,
      /* built to a tolerance: its centre of mass a few millimetres off its middle, its main engine a fraction of a
         degree off its axis. Neither is known to it; both it must fight, all the time (which is most of what its
         attitude thrusters do in a hover) */
      cgx: bell() * 0.003 * D.scale, cgy: bell() * 0.003 * D.scale, mx: bell() * 0.004, my: bell() * 0.004,
      /* where it is told to be, how fast it may go, its nose's way (a unit vector on the ground) */
      gx: t.px, gy: t.py, gz: t.pz, gvx: 0, gvy: 0, gvz: 0, hx: t.R[0], hy: t.R[3], vmax: D.ctl.vmax, vup: D.ctl.vup, vdn: D.ctl.vdn,
      /* what it believes: its place and speed as its instruments have them (the truth plus their errors) */
      nx: t.px, ny: t.py, nz: t.pz, nvx: 0, nvy: 0, nvz: 0,
      epx: 0, epy: 0, epz: 0, evx: 0, evy: 0, evz: 0, bax: bell() * TR.nav.bias, bay: bell() * TR.nav.bias,
      fix: 0, fixx: 0, fixy: 0,            // a fix on its place from outside (a beacon, a tracker), its pull (1/s) and what it says
      /* its feet's height over what is under it; the ground's height there; the floor, roof or deck under it if its
         altimeter has found one above the ground (mayfly.ts's sensors: NaN, none); how dark it is below (0 to 1) */
      agl: 0, ground: 0, floor: NaN, dark: 0,
      wx: 0, wy: 0, wz: 0,                 // the wind where it is
      iz: 0, tix: 0, tiy: 0, tiz: 0,       // what it has learnt it must add: up, and about each axis
      ax: 0, ay: 0, az: 0,                 // the acceleration it last asked for (world)
      seed,
      res: 0,                              // how far the thrusters fell short of what was asked, last tick
    };
    const hl = sqrt(J.hx * J.hx + J.hy * J.hy);
    if (hl > 1e-6) { J.hx /= hl; J.hy /= hl; } else { J.hx = 1; J.hy = 0; }
    t.jets = J;
    massOf(t, J);
    TR.stats.fitted++;
    return J;
  };
  /* its mass and turning weight with what is left aboard */
  function massOf(t     , J     )       {
    const D = J.D, m = J.dry + J.prop;
    t.m = m; t.im = 1 / m;
    t.Ix = D.I[0] + D.Ip[0] * J.prop; t.Iy = D.I[1] + D.Ip[1] * J.prop; t.Iz = D.I[2] + D.Ip[2] * J.prop;
  }
  const noise = (J     ) => { J.seed = (Math.imul(J.seed, 1664525) + 1013904223) >>> 0; return J.seed / 2147483648 - 1; };

  /* Armed: its valves answer its controller, it is awake, and it is no box of the battle's while it flies. */
  P.thrustersArm = function (           t     )          {
    const J = t && t.jets;
    if (!J || t.broken) return false;
    if (!J.armed) { J.armed = true; TR.stats.armed++; }
    t.aloft = true;
    if (TH.api.setAside) TH.api.setAside(this, t);
    if (this.thingWake) this.thingWake(t);
    t.asleep = false; t.still = 0;
    return true;
  };
  /* Cut: every valve shut. What it does next is the ground's business (it falls, or it is standing already). */
  P.thrustersCut = function (           t     )       {
    const J = t && t.jets;
    if (!J) return;
    J.armed = false;
    for (let k = 0; k < J.n; k++) { J.duty[k] = 0; J.acc[k] = 0; }
  };
  /* Told where to be (world, m), optionally which way its nose is to point (rad, the battle's angle) and how fast it may go. */
  P.thrustersGoal = function (           t     , x        , y        , z        , heading                , vmax         )       {
    const J = t && t.jets;
    if (!J) return;
    J.gx = x; J.gy = y; J.gz = z;
    if (heading != null) { J.hx = DM.cos(heading); J.hy = DM.sin(heading); }
    if (vmax != null) J.vmax = vmax;
  };
  /* A thruster that fails: 'shut' (its valve never opens), 'open' (it never shuts), or mended (null). */
  P.thrustersFail = function (           t     , k        , how               )       {
    const J = t && t.jets;
    if (!J || !(k >= 0 && k < J.n)) return;
    J.dead[k] = how === 'open' ? 2 : how ? 1 : 0;
    if (!how) { J.known[k] = 0; J.deadT[k] = 0; } else TR.stats.dead++;
  };

  /* ---- the feed ---------------------------------------------------------------------------------------------------- */

  /* Once a step: the helium the tanks took, the bottle after giving it, the tanks. */
  function feedStep(J     , dt        )       {
    const FD = TR.feed, f = J.D.feed;
    const dV = J.flow * dt / FD.rho;                          // m^3 of propellant gone this step: ullage the gas must fill
    J.heUsed += J.pTank * dV;                                 // Pa m^3 of helium, at the tanks' pressure
    const left = clamp(1 - J.heUsed / (FD.bottle * f.vb), 0, 1);
    J.pBottle = FD.bottle * Math.pow(left, FD.n);
    J.pTank = Math.min(FD.reg, Math.max(0, J.pBottle - FD.drop));
  }
  /* Every substep: the lines' loss with what is flowing, and what that leaves of each thruster's rated push. */
  function feedNow(J     )       {
    const f = J.D.feed;
    J.pMan = Math.max(0, J.pTank - f.kline * J.flow * J.flow);
    J.feed = J.prop > 0 ? clamp(J.pMan / f.pref, 0, 1.15) : 0;
    /* (as its controller takes it: over a pulse or two, not the instant's, which jumps as each valve opens) */
    J.feedS += (J.feed - J.feedS) * 0.06;
  }

  /* ---- what it believes ---------------------------------------------------------------------------------------------

     Its attitude and its rates are its gyros': over a minute's flight their drift is a hundredth of a degree, so they
     are taken as true. Its speed is its accelerometers', summed: a bias of a few hundredths of a m/s^2 becomes a speed
     error that grows by the second, held down by the flow sensor (it sees the ground go by under it; worse the higher
     it is, blind in the dark) and, up and down, by the altimeter. Its place is that speed summed again: nothing holds
     it but a fix from outside, if it has one. Kept as the errors themselves: six numbers, added to the truth. */
  function nav(t     , J     , dt        )       {
    const N = TR.nav;
    const sees = J.agl < N.flowTop ? (1 - J.dark) : 0, pull = N.flow * sees;
    const sig = N.flowNoise * Math.max(1, J.agl);
    J.evx += (J.bax - pull * J.evx) * dt + noise(J) * sig * pull * dt * 4;
    J.evy += (J.bay - pull * J.evy) * dt + noise(J) * sig * pull * dt * 4;
    J.epx += J.evx * dt; J.epy += J.evy * dt;
    if (J.fix > 0) { const k = Math.min(1, J.fix * dt); J.epx += (J.fixx - J.epx) * k; J.epy += (J.fixy - J.epy) * k; }
    J.epz = noise(J) * N.alt; J.evz = noise(J) * N.alt * 2;
    J.nx = t.px + J.epx; J.ny = t.py + J.epy; J.nz = t.pz + J.epz;
    J.nvx = t.vx + J.evx; J.nvy = t.vy + J.evy; J.nvz = t.vz + J.evz;
  }

  /* ---- the control: where to, how level, which valves ------------------------------------------------------------- */

  const W6 = new Float64Array(6);
  function control(t     , J     , dt        )       {
    const D = J.D, C = D.ctl, R = t.R, m = t.m, g = TH.g;
    TR.stats.ticks++;
    nav(t, J, dt);
    /* thrusters that do not answer: asked for and no pressure in the chamber (or shut and pressure) for long enough */
    for (let k = 0; k < J.n; k++) {
      if (!J.dead[k] || J.known[k]) continue;
      if (J.dead[k] === 2 || J.duty[k] > 0.05) { J.deadT[k] += dt; if (J.deadT[k] >= TR.detect) J.known[k] = J.dead[k]; }
    }
    /* the push it can count on: up from everything that points up, sideways from its divert thrusters (or its lean) */
    const feed = Math.max(0.05, J.feedS);
    let side = 0, lost = false;
    for (let k = 0; k < J.n; k++) if (D.g[k] === 1) { if (J.known[k] === 1) lost = true; else side = Math.max(side, D.F[k]); }
    const tilt = lost ? 1 : D.tilt;                          // a divert thruster gone: it leans for that push instead
    const aSide = tilt > 0 ? g * 0.8 * (tilt >= 1 ? Math.min(0.6, D.lean) : D.lean * 0.5) + (1 - tilt) * side * feed / m : 0.85 * side * feed / m;
    const aUp = Math.min(C.aup, Math.max(0.3, 0.8 * (D.lift * feed / m - g)));
    /* where to: the error gives a speed (no faster than it may go, nor than it can stop from), the speed an acceleration */
    const ex = J.gx - J.nx, ey = J.gy - J.ny, ez = J.gz - J.nz;
    const dh = sqrt(ex * ex + ey * ey);
    let vx = J.gvx, vy = J.gvy;
    if (dh > 1e-6) { const v = Math.min(J.vmax, C.kv * dh, sqrt(2 * C.brake * aSide * dh)); vx += ex / dh * v; vy += ey / dh * v; }
    let ax = C.ka * (vx - J.nvx), ay = C.ka * (vy - J.nvy);
    const ah = sqrt(ax * ax + ay * ay);
    if (ah > aSide) { ax *= aSide / ah; ay *= aSide / ah; }
    const vz = J.gvz + clamp(C.kvz * ez, -J.vdn, Math.min(J.vup, sqrt(2 * C.brake * aUp * Math.max(0, ez)) + 0.2));
    let az = C.kaz * (vz - J.nvz);
    /* what it has learnt it must add to hold its height (its push a little off what its tables say), summed only near
       the height it is told: summed all the way up a climb, it carried it 0.3 m past the top */
    if (abs(ez) < 0.4) J.iz = clamp(J.iz + C.kiz * ez * dt, -1.5, 1.5);
    az = clamp(az + J.iz, -C.adn, aUp);
    J.ax = ax; J.ay = ay; J.az = az;
    /* the force that takes (world): against its weight, and for the acceleration */
    const fwx = m * ax, fwy = m * ay, fwz = m * (az + g);
    /* its attitude wanted: its up axis level, or leaned towards the push it cannot get sideways; its nose where told */
    let zx = tilt * fwx, zy = tilt * fwy, zz = Math.max(fwz, 0.2 * m * g);
    let zl = sqrt(zx * zx + zy * zy + zz * zz);
    const sl = sqrt(zx * zx + zy * zy), most = D.most;
    if (sl > most * zz) { const k = most * zz / sl; zx *= k; zy *= k; zl = sqrt(zx * zx + zy * zy + zz * zz); }
    zx /= zl; zy /= zl; zz /= zl;
    let xx = J.hx - zx * (J.hx * zx + J.hy * zy), xy = J.hy - zy * (J.hx * zx + J.hy * zy), xz = -zz * (J.hx * zx + J.hy * zy);
    const xl = sqrt(xx * xx + xy * xy + xz * xz) || 1; xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;        // y = z x x
    /* how far it is from that, as a turn (world): half the sum of each of its axes crossed with where it should be */
    const bx0 = R[0], bx1 = R[3], bx2 = R[6], by0 = R[1], by1 = R[4], by2 = R[7], bz0 = R[2], bz1 = R[5], bz2 = R[8];
    const e0 = 0.5 * ((bx1 * xz - bx2 * xy) + (by1 * yz - by2 * yy) + (bz1 * zz - bz2 * zy));
    const e1 = 0.5 * ((bx2 * xx - bx0 * xz) + (by2 * yx - by0 * yz) + (bz2 * zx - bz0 * zz));
    const e2 = 0.5 * ((bx0 * xy - bx1 * xx) + (by0 * yy - by1 * yx) + (bz0 * zy - bz1 * zx));
    /* in its own axes */
    const eb0 = R[0] * e0 + R[3] * e1 + R[6] * e2, eb1 = R[1] * e0 + R[4] * e1 + R[7] * e2, eb2 = R[2] * e0 + R[5] * e1 + R[8] * e2;
    const wn2 = C.wn * C.wn, kd = 2 * C.zeta * C.wn;
    /* the torque it has learnt it must hold against (its centre of mass and its main engine are not where the drawing
       says): summed slowly from the error it is left with */
    const ki = 0.6 * wn2;
    J.tix = clamp(J.tix + ki * eb0 * t.Ix * dt, -D.Tref, D.Tref); J.tiy = clamp(J.tiy + ki * eb1 * t.Iy * dt, -D.Tref, D.Tref); J.tiz = clamp(J.tiz + ki * eb2 * t.Iz * dt, -D.Tref, D.Tref);
    const tb0 = t.Ix * (wn2 * eb0 - kd * t.wx) + J.tix, tb1 = t.Iy * (wn2 * eb1 - kd * t.wy) + J.tiy, tb2 = t.Iz * (wn2 * eb2 - kd * t.wz) + J.tiz;
    /* the six it needs, in its own axes, as the allocator counts them (what the feed takes off every push allowed for) */
    W6[0] = (R[0] * fwx + R[3] * fwy + R[6] * fwz) / (D.Fref * feed);
    W6[1] = (R[1] * fwx + R[4] * fwy + R[7] * fwz) / (D.Fref * feed);
    W6[2] = (R[2] * fwx + R[5] * fwy + R[8] * fwz) / (D.Fref * feed);
    W6[3] = tb0 / (D.Tref * feed); W6[4] = tb1 / (D.Tref * feed); W6[5] = tb2 / (D.Tref * feed);
    allocate(J, D);
  }

  /* Which valves, how much: the duties u (each 0 to 1) whose pushes together come nearest the six asked for. Least
     squares with bounds, by projected Gauss-Seidel from the last tick's answer: each thruster in turn takes the step
     that most reduces what is left, less a little for the propellant it costs, held to its bounds. A thruster known
     shut is left at nothing, one known stuck open at all, and the rest make up for it. */
  function allocate(J     , D     )       {
    const B = D.B, n = D.n, u = J.duty, cost = TR.alloc.cost;
    let r0 = W6[0], r1 = W6[1], r2 = W6[2], r3 = W6[3], r4 = W6[4], r5 = W6[5];
    for (let k = 0; k < n; k++) {
      if (J.known[k]) u[k] = J.known[k] === 2 ? 1 : 0;
      const v = u[k]; if (v === 0) continue;
      const b = 6 * k;
      r0 -= B[b] * v; r1 -= B[b + 1] * v; r2 -= B[b + 2] * v; r3 -= B[b + 3] * v; r4 -= B[b + 4] * v; r5 -= B[b + 5] * v;
    }
    for (let s = 0; s < TR.alloc.sweeps; s++) {
      for (let k = 0; k < n; k++) {
        if (J.known[k]) continue;
        const b = 6 * k;
        const gk = B[b] * r0 + B[b + 1] * r1 + B[b + 2] * r2 + B[b + 3] * r3 + B[b + 4] * r4 + B[b + 5] * r5 - cost;
        let v = u[k] + gk * D.inv[k];
        v = v < 0 ? 0 : v > 1 ? 1 : v;
        const dv = v - u[k];
        if (dv === 0) continue;
        u[k] = v;
        r0 -= B[b] * dv; r1 -= B[b + 1] * dv; r2 -= B[b + 2] * dv; r3 -= B[b + 3] * dv; r4 -= B[b + 4] * dv; r5 -= B[b + 5] * dv;
      }
    }
    J.res = sqrt(r0 * r0 + r1 * r1 + r2 * r2 + r3 * r3 + r4 * r4 + r5 * r5);
  }

  /* ---- every substep of things.ts: the valves, the chambers, the push ---------------------------------------------- */

  /* The first substep of a step: last step's record closed (each thruster's mean chamber pressure and its valve's
     history, for whoever draws or hears it), the air and the ground under it read, the feed moved on. */
  function begin(sim     , t     , J     , h        )       {
    const n = J.n, ns = J.sub || 1;
    for (let k = 0; k < n; k++) { J.out[k] = J.lev[k] / ns; J.lev[k] = 0; J.bitsOut[k] = J.bits[k]; J.bits[k] = 0; }
    J.nsub = ns; J.sub = 0; J.tick = sim.tick;
    J.ctlN = Math.max(1, Math.round(1 / (TR.ctrlHz * h)));
    const W = sim.map ? sim.map.w : 1e9, H = sim.map ? sim.map.h : 1e9;
    J.ground = sim.heightAt ? sim.heightAt(clamp(t.px, 0, W), clamp(t.py, 0, H)) : 0;
    J.agl = t.pz - t.cz - (J.floor > J.ground ? J.floor : J.ground);
    if (sim.windAt) { const w = sim.windAt(t.px, t.py, Math.max(0.05, t.pz - J.ground), sim.time); J.wx = w.x || 0; J.wy = w.y || 0; J.wz = w.z || 0; }
    feedStep(J, ns * h);
    /* shut down and standing still on something: a thing like any other again (it may sleep, and the battle is told) */
    if (!J.armed && t.aloft && t.nc0 >= 2 && t.vx * t.vx + t.vy * t.vy + t.vz * t.vz < 0.09) t.aloft = false;
  }

  function push(sim     , t     , h        )       {
    const J = t.jets;
    if (J === null || J === undefined) return;
    if (!TR.on) return;
    if (J.tick !== sim.tick) begin(sim, t, J, h);
    const D = J.D, n = J.n, R = t.R;
    if (t.broken && J.armed) { J.armed = false; for (let k = 0; k < n; k++) J.duty[k] = 0; }
    if (J.armed) {
      t.still = 0;                                            // armed, it does not sleep where it stands
      if (J.sub % J.ctlN === 0) control(t, J, h * J.ctlN);
    }
    const feed = J.feed, armed = J.armed, bit = 1 << (J.sub & 15);
    let fx = 0, fy = 0, fz = 0, tx = 0, ty = 0, tz = 0, flow = 0, sum = 0;
    for (let k = 0; k < n; k++) {
      /* the valve: the push owed is counted in substeps; a shut valve opens when a whole shortest pulse is owed, an
         open one shuts when less than a substep is */
      let open = J.open[k], a = J.acc[k] + (armed ? J.duty[k] : 0);
      if (open) { if (J.left[k] > 1) J.left[k]--; else if (a < 1) open = 0; }
      else if (a >= D.min[k]) { open = 1; J.left[k] = D.min[k]; TR.stats.pulses++; }
      if (open) a -= 1;
      const top = D.min[k] + 1;
      J.acc[k] = a > top ? top : a < 0 ? 0 : a;
      if (J.dead[k]) open = J.dead[k] === 2 ? 1 : 0;
      J.open[k] = open;
      /* the chamber: towards full with the valve open, towards empty with it shut, each with its own lag */
      let pc = J.pc[k];
      pc += ((open && feed > 0 ? 1 : 0) - pc) * h / ((open ? D.up[k] : D.down[k]) + h);
      J.pc[k] = pc;
      if (pc < 1e-4) continue;
      const f = D.F[k] * pc * feed, j = 3 * k;
      fx += D.d[j] * f; fy += D.d[j + 1] * f; fz += D.d[j + 2] * f;
      tx += D.c[j] * f; ty += D.c[j + 1] * f; tz += D.c[j + 2] * f;
      flow += f / (D.isp[k] * G0); sum += f;
      J.lev[k] += pc;
      if (open) J.bits[k] |= bit;
    }
    J.sub++;
    if (sum > 0) {
      /* as it was built: the main engine a little off its axis, the centre of mass a little off the middle */
      const mk = D.main;
      if (mk >= 0 && J.pc[mk] > 1e-4) {
        const f = D.F[mk] * J.pc[mk] * feed, rz = D.r[3 * mk + 2];
        fx += J.mx * f; fy += J.my * f; tx -= rz * J.my * f; ty += rz * J.mx * f;
      }
      tx -= J.cgy * fz; ty += J.cgx * fz; tz -= J.cgx * fy - J.cgy * fx;
      /* into the world, on the thing's sums */
      t.fx += R[0] * fx + R[1] * fy + R[2] * fz; t.fy += R[3] * fx + R[4] * fy + R[5] * fz; t.fz += R[6] * fx + R[7] * fy + R[8] * fz;
      t.tx += R[0] * tx + R[1] * ty + R[2] * tz; t.ty += R[3] * tx + R[4] * ty + R[5] * tz; t.tz += R[6] * tx + R[7] * ty + R[8] * tz;
      /* what left it */
      J.prop -= flow * h;
      if (J.prop <= 0) { J.prop = 0; TR.stats.dry++; }
      massOf(t, J);
    }
    J.flow = flow; J.thrust = sum;
    feedNow(J);
    /* the wind on it: things.ts takes its own speed through still air (over 2 m/s); this makes that the air's own */
    if (J.wx !== 0 || J.wy !== 0 || J.wz !== 0) {
      const kA = 0.5 * TH.rho * 1.05 * Math.pow(t.l * t.w * t.h, 2 / 3);
      const rx = t.vx - J.wx, ry = t.vy - J.wy, rz = t.vz - J.wz, rs = sqrt(rx * rx + ry * ry + rz * rz);
      const sp = sqrt(t.vx * t.vx + t.vy * t.vy + t.vz * t.vz), own = sp > 2 ? kA * sp : 0;
      t.fx += -kA * rs * rx + own * t.vx; t.fy += -kA * rs * ry + own * t.vy; t.fz += -kA * rs * rz + own * t.vz;
    }
  }
  TH.forces.push(push);

  /* What its controller and its gauges would show (the lab's panel, the tests). */
  P.thrustersState = function (           t     )      {
    const J = t && t.jets;
    if (!J) return null;
    const D = J.D;
    let duty = 0; for (let k = 0; k < J.n; k++) if (D.g[k] === 0) duty += J.out[k];
    return {
      design: D.key, armed: J.armed, mass: t.m, prop: J.prop, propShare: J.prop / D.prop, thrust: J.thrust, flow: J.flow,
      pBottle: J.pBottle, pTank: J.pTank, pMan: J.pMan, feed: J.feed, agl: J.agl, main: duty,
      level: Array.from(J.out                ), open: Array.from(J.open              ), dead: Array.from(J.dead              ), known: Array.from(J.known              ),
      goal: { x: J.gx, y: J.gy, z: J.gz }, drift: sqrt(J.epx * J.epx + J.epy * J.epy), short: J.res,
      /* how long it could hover on what is left, by the rocket equation: t = Isp g0 / g x ln(m / dry) */
      hover: D.main >= 0 ? D.isp[D.main] * G0 / TH.g * Math.log(t.m / J.dry) : 0,
    };
  };

  if (Array.isArray(S.battleShape)) S.battleShape.push('jetSerial');
  TR.api = { build, allocate, control, nav, massOf, feedStep, feedNow, push };
  root.CinderThrusters = { model: TR };
  if (typeof module !== 'undefined') module.exports = root.CinderThrusters;
})(typeof globalThis !== 'undefined' ? globalThis : this);

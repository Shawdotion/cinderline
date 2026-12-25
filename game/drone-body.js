/* GENERATED from src/drone-body.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Small things in the hand 7.427: a drone as a body that a thing can strike.

   Until now nothing solid could touch a drone. A man's fire at one is a chance a shot (air-guard.ts, left as it is); a pistol
   or a crate went through it. Here a drone is a few solid parts, and any loose thing of the battle that is moving (things.ts:
   thrown, falling, or swung in a man's own hands) meets it as one solid meets another. Struck, it is one of the battle's loose
   things itself, with whatever lift it has left, until it has righted itself and flies on or lies where it fell. Nothing here
   is a chance: the same throw at the same drone always does the same.

     ITS PARTS      each kind as boxes with their masses: the frame's middle with the battery and the flight controller in
                    it, the arms, a motor and a propeller's disc at the end of each, and what it carries. The drawing is made
                    from this same table (drones-fx.ts), so what is seen is what is struck. Mass, middle and turning weight
                    are summed from the parts. A camera quad is 895 g and 380 mm across its motors (the DJI Mavic 3's
                    published figures); a seven-inch FPV with a shaped charge 2.8 kg (EST: 0.8 kg of battery, a 1.4 kg
                    warhead of the PG-7's size without its motor, the rest the airframe); a bomber hexacopter 6 kg and half a
                    kilogram a grenade (EST, between the DJI S900 and M600, whose frames are 0.9 and 1.13 m); a fixed wing
                    14 kg (the Orlan-10's published take-off weight).
     MEETING        They can close at 60 m/s: two metres in a thirtieth of a second. So the two are not looked at where they
                    are but carried along their real paths through the step: the distance between two convex solids is worked
                    out exactly (Gilbert, Johnson and Keerthi's method, 1988), and time is moved on by that distance over the
                    fastest they can possibly be closing, again and again, until they are within half a millimetre. It
                    cannot step over a contact. From there they are carried on with the speeds the blow left them, to the
                    next touch and the next: a pistol struck at its muzzle swings its grip round into the same frame before
                    the step is over. Only for a drone and a thing whose spheres come near each other in the step.
     THE BLOW       a rigid body's impulse at the point they touch, on both of them: along the face
                        J = (1 + e) v / K,   K = 1/m1 + 1/m2 + (r1 x n) I1^-1 (r1 x n) + (r2 x n) I2^-1 (r2 x n)
                    v the speed they close at there, e how much of it comes back, K how easily the two are moved apart at
                    that point; and across the face the friction, no more than stops the slip and no more than mu J.
     WHAT BREAKS    by energy. The blow has E = v^2 / 2K to spend, and the two share it as two springs pressed together do:
                    the softer takes the more, so a part of stiffness kp struck by something of stiffness ks takes
                    E ks / (ks + kp). A carbon arm bent to breaking holds s^2 V / 18 E: 3.8 J for a 5.5 x 16 x 120 mm arm of
                    600 MPa plate, and as much again is taken by the frame behind it (EST: 7 J). An arm that breaks has
                    passed on only what it held until then, and the thing goes on with the rest; it hangs on by its motor's
                    wires. A beer bottle has its own law (hand-props.ts: what its wall bears) and may go before the part
                    does: then its pieces come on, each to meet the drone as any other thing would.
     A PROPELLER    turns 230 times a second (an FPV's; its blades 100 m/s where a thing meets them, 6 J in each). Whether a
                    blade is there while the thing is in the disc is read off the blades' own angle. Steel gives nothing, so
                    the blade takes all of it and breaks (EST 2.7 J for a polycarbonate one); a stitched ball gives, and the
                    blade survives it. Either way the thing is slapped along the blade's way and the drone the other way.
     ITS POWER      the battery is held on by straps and a plug: a jerk leaves it to carry on by itself, and past 8 J of that
                    (4.5 m/s of the frame's speed at once, an FPV's) it is off, and everything stops. So does the flight
                    controller for a hard enough blow on the middle itself.
     THE FUZE       an impact fuze at the nose of an FPV's warhead goes off by the push on it along its axis. Two things
                    struck together push at most F = v sqrt(k / K), k their two stiffnesses in line: a pistol's steel at
                    40 m/s does it many times over, a ball's hide never, a nose straight into turf from about 5 m/s (F 3 kN
                    EST).
     WHAT IS LEFT   its motors, each with its own thrust and lag, and its controller, which goes on sharing the work out
                    among motors it believes are all there. With three of four it cannot hold itself: the dead corner drops
                    and it turns over. With all of them it stops the turning, leans as it did before the blow and is handed
                    back to the flight rule as it is; an FPV's pilot needs a third of a second to see which way up he is. A
                    hexacopter's controller knows which motor is out: it shares the work among the five left, lets it turn
                    slowly round, and goes home (DJI's WooKong-M and A2 do so for their six-armed frames).
     COMING DOWN    its own way kept (25 m/s of it is still coming), gravity, and the air's drag by its flight's own figure
                    (drone-flight.ts: the lean it needs to hold its speed). Its first touch on the ground, a wall, a vehicle
                    or a man is the same blow by the same law, fuze and all; what the man takes of it goes through his body
                    and hurts him by the battle's law for anything that strikes a man (things.ts). What is slower than that
                    is the things' own springs' business. It lies where it stops, at the attitude it stopped in, its warhead
                    unexploded, and can be picked up.

   S.droneBody.on false: nothing can touch a drone, as before. EST unless a source is named. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const DR = S.droneModel, TH = S.thingsModel, SO = S.solidsModel, E = root.CinderEngine;
  if (!DR || !DR.kinds || !TH || !TH.api || !SO || !SO.principal || !E) return;
  const DM = root.CinderDMath || Math, API = TH.api;
  const sqrt = Math.sqrt, abs = Math.abs, TAU = 2 * Math.PI;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);

  /* ---- the parts ------------------------------------------------------------------------------------------------------- */

  /* In the drone's own axes from the middle of its frame: x forward, y to its right, z up. Each part: what it is, which
     motor's (k), its middle, its whole size, its mass, its colour, the turn of its length about z, and where its weight sits
     when that is not its middle. */
  const part = (what        , k        , c          , s          , m        , col        , yaw         , at           ) =>
    ({ what, k, c, h: [s[0] / 2, s[1] / 2, s[2] / 2], m, col, yaw: yaw || 0, at: at || c });
  /* an arm: a bar from one place to another, level */
  const arm = (k        , a          , b          , z        , w        , h        , m        , col        ) =>
    part('arm', k, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z], [Math.hypot(b[0] - a[0], b[1] - a[1]), w, h], m, col, DM.atan2(b[1] - a[1], b[0] - a[0]));
  /* where each motor's hub is, and the hand it turns (+1 from x toward y) */
  const ISR = [[.12, -.14, .05, 1], [.12, .14, .05, -1], [-.12, -.14, .05, -1], [-.12, .14, .05, 1]];
  const FPV = [[.11, -.11, .03, 1], [.11, .11, .03, -1], [-.11, -.11, .03, -1], [-.11, .11, .03, 1]];
  const HEX = [0, 1, 2, 3, 4, 5].map(k => [DM.cos(k * Math.PI / 3) * .52, -DM.sin(k * Math.PI / 3) * .52, .07, k % 2 ? -1 : 1]);

  const DB      = S.droneBody = {
    on: true,
    kinds: {
      isr: {
        rot: ISR,
        parts: [part('mid', -1, [0, 0, 0], [.26, .1, .08], .596, 'GREY', 0, [-.02, 0, 0]), part('mid', -1, [.03, 0, -.03], [.05, .05, .04], .045, 'DARK')]
          .concat(ISR.map((r, k) => arm(k, [r[0] * .7, r[1] * .3], r, .01, .02, .02, .02, 'DARK')),
            ISR.map((r, k) => part('motor', k, [r[0], r[1], .03], [.02, .02, .03], .035, 'DARK'))),
        /* the propeller: its mass (kg), its blades, one blade's turning weight about the hub (kg m^2), what it takes to break
           one (J), how stiff it is to a blow (N/m) */
        blade: { R: .11, n: 2, m: .0085, rpm: 7500, I: 1.7e-5, cap: .8, k: 4e3 },
        arm: { cap: 4, k: 2e4 }, mid: { cap: 12, k: 2e5 }, bat: { m: .335, at: [-.03, 0, 0], strap: 6 },
        tw: 2, spare: 0, kv: 15, kt: 6, wmax: 3.5, see: 0,
      },
      drop: {
        rot: HEX,
        parts: [part('mid', -1, [0, 0, 0], [.36, .36, .12], 4.2, 'DARK', 0, [0, 0, .01])]
          .concat(HEX.map((r, k) => arm(k, [r[0] * .33, r[1] * .33], r, .01, .03, .03, .12, 'DARK')),
            HEX.map((r, k) => part('motor', k, [r[0], r[1], .045], [.04, .04, .04], .16, 'DARK')),
            [part('bomb', 0, [0, -.06, -.13], [.07, .07, .14], .5, 'OLIVE'), part('bomb', 1, [0, .06, -.13], [.07, .07, .14], .5, 'OLIVE')]),
        blade: { R: .22, n: 2, m: .022, rpm: 4500, I: 1.8e-4, cap: 5.5, k: 5e3 },
        arm: { cap: 25, k: 4e4 }, mid: { cap: 40, k: 4e5 }, bat: { m: 2.6, at: [0, 0, .03], strap: 25 },
        tw: 1.8, spare: 1, kv: 10, kt: 4, wmax: 2.6, see: 0,
      },
      fpv: {
        rot: FPV,
        /* its middle the two plates with the boards between them and the battery strapped along them, four arms in an X, the
           warhead slung under with its nose out ahead of the propellers */
        parts: [part('mid', -1, [0, 0, 0], [.18, .07, .04], 1, 'DARK', 0, [-.04, 0, 0]), part('mid', -1, [-.08, 0, .04], [.05, .04, .05], .07, 'TAN'),
          part('war', -1, [.14, 0, -.055], [.3, .07, .07], 1.35, 'OLIVE', 0, [.09, 0, -.055]), part('nose', -1, [.31, 0, -.055], [.05, .09, .09], .08, 'OLIVE')]
          .concat(FPV.map((r, k) => arm(k, [r[0] * .27, r[1] * .27], r, .003, .02, .012, .02, 'DARK')),
            FPV.map((r, k) => part('motor', k, [r[0], r[1], .02], [.025, .025, .02], .05, 'DARK'))),
        blade: { R: .09, n: 3, m: .0085, rpm: 14000, I: 5.9e-6, cap: 2.7, k: 2.7e4 },
        arm: { cap: 7, k: 5e4 }, mid: { cap: 25, k: 4e5 }, bat: { m: .8, at: [-.05, 0, 0], strap: 8 },
        /* the fuze: the push along its axis that sets it off (N), and how stiff its nose is */
        fuze: { F: 3000, k: 6e5 },
        tw: 2.45, spare: 0, kv: 25, kt: 8, wmax: 11, see: .35,
      },
      wing: {
        rot: [],
        parts: [part('mid', -1, [0, 0, 0], [1.6, .18, .18], 9.75, 'WHITE', 0, [.12, 0, 0]), part('mid', -1, [.1, 0, .02], [.36, .2, .04], .4, 'WHITE'),
          part('arm', 0, [.1, -.75, .02], [.36, 1.3, .04], 1.3, 'WHITE'), part('arm', 1, [.1, .75, .02], [.36, 1.3, .04], 1.3, 'WHITE'),
          part('arm', 2, [-.72, 0, .16], [.2, .04, .3], .25, 'WHITE'), part('arm', 2, [-.72, 0, .02], [.22, .7, .03], .4, 'WHITE'),
          part('mid', -1, [.84, 0, 0], [.08, .08, .08], .6, 'DARK')],
        blade: null, arm: { cap: 60, k: 3e4 }, mid: { cap: 60, k: 1e5 }, bat: { m: 1.5, at: [.3, 0, 0], strap: 30 },
        /* tumbling, its wings are a square metre of plate: rho / 2 Cd A over its mass, 1/m */
        drag: .045, tw: 0, spare: 0, kv: 0, kt: 0, wmax: 0, see: 0,
      },
    }                       ,
    /* how stiff what strikes it is (N/m), and how much of the speed comes back */
    hard: { steel: 5e6, glass: 3e6, wood: 8e5, card: 3e4, bag: 1.2e4, hide: 1.5e4, stone: 5e6, road: 5e6, gravel: 4e5, earth: 2e5, sand: 1e5, mud: 5e4, man: 2e4 }                          ,
    back: { steel: .25, glass: .25, wood: .3, card: .1, bag: .1, hide: .45, stone: .2, road: .2, gravel: .15, earth: .15, sand: .1, mud: .05, man: .1 }                          ,
    motor: { tau: .04, kappa: .014 },   // s, a motor's lag; m, the turn a propeller gives its frame for each newton of its thrust
    touch: 5e-4,                        // m: this near is touching
    least: .05,                         // m/s: slower than this at the place is no blow
    part: .25,                          // m/s: a thing struck off a drone leaves it by this at the least (one that rolls about on it would be struck a hundred times in a step)
    soft: 1.2,                          // m/s: slower than this onto the ground, a wall or a man is the things' own springs' business
    fast: 1,                            // m/s: a body and another thing that may be closing faster than this meet here, slower on the things' springs (soft: at 1 m/s they give a centimetre)
    most: 24,                           // blows and blades one thing and one drone are followed through in a step
    level: { tilt: .35, turn: 1.2, yaw: 3, hold: .12 },   // rad, rad/s, s: righted
    ground: .7,                         // s: on the ground this long with its motors running, it is down
    idle: { r: .3, down: 1.5, sleep: 3 },   // m, s, s: struck, and gone no further than this for so long, it is down; for so long, asleep
    keep: 12,                           // the most that lie about: the oldest goes
    sweep: .9,                          // rad: how far round its root a broken arm is swept, as it is drawn
    trace: null                ,        // a list, for whoever wants every blow written down (the tests): { id, t, what, k, v, J, E, took, broke, dark, on }
    stats: { met: 0, blades: 0, between: 0, props: 0, arms: 0, dark: 0, righted: 0, struck: 0, bursts: 0, down: 0, tests: 0, most: 0 },
  };

  /* ---- a kind's body: its mass, its middle, how heavily it turns, its shape in the axes it turns about ------------------- */

  const cross = (a          , b          ) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const mul = (R          , v          ) => [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]];
  const back = (R          , v          ) => [R[0] * v[0] + R[3] * v[1] + R[6] * v[2], R[1] * v[0] + R[4] * v[1] + R[7] * v[2], R[2] * v[0] + R[5] * v[1] + R[8] * v[2]];
  const times = (A          , B          ) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[3 * i + j] = A[3 * i] * B[j] + A[3 * i + 1] * B[3 + j] + A[3 * i + 2] * B[6 + j]; return o; };
  const turned = (A          ) => [A[0], A[3], A[6], A[1], A[4], A[7], A[2], A[5], A[8]];
  /* a rotation's quaternion (Shepperd's: from its largest part) */
  function quatOf(R          )           {
    const t = R[0] + R[4] + R[8];
    let q;
    if (t > 0) { const s = sqrt(t + 1) * 2; q = [s / 4, (R[7] - R[5]) / s, (R[2] - R[6]) / s, (R[3] - R[1]) / s]; }
    else if (R[0] > R[4] && R[0] > R[8]) { const s = sqrt(1 + R[0] - R[4] - R[8]) * 2; q = [(R[7] - R[5]) / s, s / 4, (R[1] + R[3]) / s, (R[2] + R[6]) / s]; }
    else if (R[4] > R[8]) { const s = sqrt(1 + R[4] - R[0] - R[8]) * 2; q = [(R[2] - R[6]) / s, (R[1] + R[3]) / s, s / 4, (R[5] + R[7]) / s]; }
    else { const s = sqrt(1 + R[8] - R[0] - R[4]) * 2; q = [(R[3] - R[1]) / s, (R[2] + R[6]) / s, (R[5] + R[7]) / s, s / 4]; }
    const n = 1 / Math.hypot(q[0], q[1], q[2], q[3]);
    return [q[0] * n, q[1] * n, q[2] * n, q[3] * n];
  }
  const qtimes = (a          , b          ) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
    a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
  /* a convex solid as this file meets it: its corners (its own axes, from its body's middle), a radius round them, and
     from those its middle, how far its corners are from that and from the body's middle, and its least half thickness */
  function solid(V          , r        , more      )      {
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], n = V.length / 3;
    for (let i = 0; i < V.length; i++) { const a = i % 3; if (V[i] < lo[a]) lo[a] = V[i]; if (V[i] > hi[a]) hi[a] = V[i]; }
    const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    let rb = 0, far = 0;
    for (let i = 0; i < n; i++) { rb = Math.max(rb, Math.hypot(V[3 * i] - c[0], V[3 * i + 1] - c[1], V[3 * i + 2] - c[2])); far = Math.max(far, Math.hypot(V[3 * i], V[3 * i + 1], V[3 * i + 2])); }
    return Object.assign({ V, r, c, rb: rb + r, far: far + r, thin: Math.min(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 + r, disc: 0, z: null, th: 0 }, more);
  }
  const boxAt = (c          , h          , yaw         )           => {
    const C = yaw ? DM.cos(yaw) : 1, N = yaw ? DM.sin(yaw) : 0, V           = [];
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) V.push(c[0] + x * h[0] * C - y * h[1] * N, c[1] + x * h[0] * N + y * h[1] * C, c[2] + z * h[2]);
    return V;
  };
  /* a box's twelve triangles, by its corners' order above, facing out */
  const FACES = [[0, 1, 3], [0, 3, 2], [4, 6, 7], [4, 7, 5], [0, 4, 5], [0, 5, 1], [2, 3, 7], [2, 7, 6], [0, 2, 6], [0, 6, 4], [1, 5, 7], [1, 7, 3]];

  const SPEC                      = {};
  function specOf(d     )      {
    const hung = d.kind === 'drop' ? clamp(d.bombs | 0, 0, 2) : 0, key = d.kind + hung;
    let X = SPEC[key];
    if (X) return X;
    const K = DB.kinds[d.kind];
    if (!K) return null;
    const L = K.parts.filter((p     ) => p.what !== 'bomb' || p.k < hung);
    if (K.blade) K.rot.forEach((r          , k        ) => L.push({ what: 'prop', k, c: r.slice(0, 3), at: r, h: [K.blade.R * .5, K.blade.R * .5, .002], m: K.blade.m, yaw: 0, col: null }));
    let m = 0;
    const c = [0, 0, 0];
    for (const p of L) { m += p.m; for (let i = 0; i < 3; i++) c[i] += p.m * p.at[i]; }
    for (let i = 0; i < 3; i++) c[i] /= m;
    /* each part a box of its mass about its own middle, moved to the whole's (the parallel axes' theorem) */
    const J = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (const p of L) {
      const h = p.h, C = DM.cos(p.yaw), N = DM.sin(p.yaw), a = p.m * (h[1] * h[1] + h[2] * h[2]) / 3, b = p.m * (h[0] * h[0] + h[2] * h[2]) / 3;
      J[0][0] += C * C * a + N * N * b; J[1][1] += N * N * a + C * C * b; J[0][1] += C * N * (a - b); J[1][0] += C * N * (a - b); J[2][2] += p.m * (h[0] * h[0] + h[1] * h[1]) / 3;
      const r = [p.at[0] - c[0], p.at[1] - c[1], p.at[2] - c[2]], rr = r[0] * r[0] + r[1] * r[1] + r[2] * r[2];
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) J[i][j] += p.m * ((i === j ? rr : 0) - r[i] * r[j]);
    }
    const PR = SO.principal(J), Q9 = [PR.Q[0][0], PR.Q[0][1], PR.Q[0][2], PR.Q[1][0], PR.Q[1][1], PR.Q[1][2], PR.Q[2][0], PR.Q[2][1], PR.Q[2][2]];
    const own = (q          ) => back(Q9, [q[0] - c[0], q[1] - c[1], q[2] - c[2]]);
    const ownAll = (V          ) => { const o           = []; for (let i = 0; i < V.length; i += 3) o.push(...own([V[i], V[i + 1], V[i + 2]])); return o; };
    X = SPEC[key] = { key, kind: d.kind, K, m, c, J: [J[0][0], J[0][1], J[0][2], J[1][0], J[1][1], J[1][2], J[2][0], J[2][1], J[2][2]], I: PR.I, Q: Q9, q: quatOf(Q9), n: K.rot.length,
      fwd: back(Q9, [1, 0, 0]), up: back(Q9, [0, 0, 1]), org: own([0, 0, 0]), bat: own(K.bat.at), parts: []         , pts: []            , ptPart: []         , rad: 0, body: null, mix: null, left: new Map                    (), k: 0, Tm: 0 };
    /* what an arm that goes takes with it: itself, its motor and its propeller */
    const end = (k        ) => L.reduce((a        , p     ) => a + (p.k === k && (p.what === 'arm' || p.what === 'motor' || p.what === 'prop') ? p.m : 0), 0);
    const tris               = [], pieces               = [];
    for (const p of L) {
      if (p.what === 'prop') {
        const o = own(p.c), z = X.up, R = K.blade.R;
        X.parts.push({ what: 'prop', k: p.k, V: null, r: 0, c: o, rb: R + .004, far: Math.hypot(o[0], o[1], o[2]) + R, thin: .004, disc: R, z, th: .004, cap: 0, stiff: 0, end: 0 });
        continue;
      }
      const V = ownAll(boxAt(p.c, p.h, p.yaw)), law = p.what === 'arm' || p.what === 'motor' ? K.arm : K.mid;
      const q = solid(V, 0, { what: p.what, k: p.k, cap: law.cap, stiff: law.k, end: p.what === 'arm' || p.what === 'motor' ? end(p.k) : 0, piece: pieces.length });
      X.parts.push(q);
      const v = (i        ) => [V[3 * i], V[3 * i + 1], V[3 * i + 2]], pl             = [];
      for (const f of FACES) tris.push([v(f[0]), v(f[1]), v(f[2])]);
      for (let i = 0; i < 12; i += 2) {
        const a = v(FACES[i][0]), b = v(FACES[i][1]), e = v(FACES[i][2]), N = cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [e[0] - a[0], e[1] - a[1], e[2] - a[2]]), l = Math.hypot(N[0], N[1], N[2]);
        pl.push([N[0] / l, N[1] / l, N[2] / l, (N[0] * a[0] + N[1] * a[1] + N[2] * a[2]) / l]);
      }
      pieces.push(pl);
    }
    /* where it touches what it lies on: the corners of its parts that stand out, no two within three centimetres */
    const all        = [];
    for (const q of X.parts) if (q.V) for (let i = 0; i < q.V.length; i += 3) all.push({ p: [q.V[i], q.V[i + 1], q.V[i + 2]], q });
    const keep = (e     ) => { if (e && !X.ptPart.some((q     , i        ) => Math.hypot(X.pts[3 * i] - e.p[0], X.pts[3 * i + 1] - e.p[1], X.pts[3 * i + 2] - e.p[2]) < .03)) { X.pts.push(e.p[0], e.p[1], e.p[2]); X.ptPart.push(e.q); } };
    for (const z of [-1, -.35, .35, 1]) for (let k = 0; k < 8; k++) {
      const a = (k + .5) * TAU / 8, u = abs(z) === 1 ? [DM.cos(a) * .5, DM.sin(a) * .5, z] : [DM.cos(a), DM.sin(a), z];
      let best      = null, bd = -Infinity;
      for (const e of all) { const s = e.p[0] * u[0] + e.p[1] * u[1] + e.p[2] * u[2]; if (s > bd + 1e-9) { bd = s; best = e; } }
      keep(best);
    }
    for (let i = 0; i < X.pts.length; i += 3) X.rad = Math.max(X.rad, Math.hypot(X.pts[i], X.pts[i + 1], X.pts[i + 2]));
    for (const q of X.parts) X.rad = Math.max(X.rad, q.far);
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (const e of all) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], e.p[i]); hi[i] = Math.max(hi[i], e.p[i]); }
    X.body = { m, I: X.I, pts: X.pts, box: [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2, (hi[0] + lo[0]) / 2, (hi[1] + lo[1]) / 2, (hi[2] + lo[2]) / 2],
      ext: [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]], cz: -lo[2], geo: { kind: 'poly', name: 'drone', star: false, tris, pieces, R: X.rad } };
    /* the air: the drag its flight has (drone-flight.ts attitude: the lean that holds it at its speed), a kilogram */
    const F = S.droneFlightModel && S.droneFlightModel.FLY && S.droneFlightModel.FLY[d.kind], sp = DR.kinds[d.kind] && DR.kinds[d.kind].speed || 12;
    X.k = K.drag || (F ? TH.g * DM.tan(F.cruise) / (sp * sp) : .02);
    /* (the most its motors push is by what it is built to lift, its grenades with it, whether they are still there or not) */
    if (X.n) { X.Tm = K.tw * (K.parts.reduce((a        , p     ) => a + p.m, 0) + K.blade.m * X.n) * TH.g / X.n; X.mix = mixer(X, 0); }
    return X;
  }
  /* How the controller shares a thrust and three turns out among its motors: the least pushes that give them (T = B' (B B')^-1
     w, B's rows the thrust, the roll, the pitch and the yaw one newton of each gives). dead: a bit for each motor it knows to
     be out. The five left of six can hold any lean and any height between them but not its heading as well (their hands no
     longer balance), so that is let go. */
  function mixer(X     , dead        )             {
    const B = [[], [], []]              , rot = X.K.rot;
    if (!dead) B.push([]);
    const n = B.length;
    for (let k = 0; k < rot.length; k++) {
      const r = rot[k], on = dead >> k & 1 ? 0 : 1;
      B[0].push(on); B[1].push(on * (r[1] - X.c[1])); B[2].push(-on * (r[0] - X.c[0])); if (!dead) B[3].push(-r[3] * DB.motor.kappa);
    }
    const A = B.map((a, i) => B.map(b => a.reduce((s, v, j) => s + v * b[j], 0)).concat(B.map((b, j) => (i === j ? 1 : 0))));
    for (let i = 0; i < n; i++) {
      let p = i;
      for (let r = i + 1; r < n; r++) if (abs(A[r][i]) > abs(A[p][i])) p = r;
      const t = A[i]; A[i] = A[p]; A[p] = t;
      const v = A[i][i];
      for (let j = 0; j < 2 * n; j++) A[i][j] /= v;
      for (let r = 0; r < n; r++) if (r !== i) { const f = A[r][i]; for (let j = 0; j < 2 * n; j++) A[r][j] -= f * A[i][j]; }
    }
    return rot.map((r     , k        ) => [0, 1, 2, 3].map(j => (j < n ? B.reduce((s, b, i) => s + b[k] * A[i][n + j], 0) : 0)));
  }
  DB.of = specOf;
  /* A broken arm hangs on by its wires, swept round its root, in the arms' own plane, the way it was struck (d.bent): where
     the root is (the drone's axes, x and y) and how far round it (rad, from x toward y), for the drawing. */
  DB.hang = function (kind        , k        , bent        )      {
    const a = DB.kinds[kind].parts.find((p     ) => p.what === 'arm' && p.k === k);
    if (!a) return null;
    const long = a.h[0] >= a.h[1], C = DM.cos(a.yaw), N = DM.sin(a.yaw), u = long ? [C, N] : [-N, C], h = long ? a.h[0] : a.h[1], s = u[0] * a.c[0] + u[1] * a.c[1] > 0 ? -h : h;
    return { x: a.c[0] + u[0] * s, y: a.c[1] + u[1] * s, turn: bent >> k & 1 ? -DB.sweep : DB.sweep };
  };

  /* a thing's own convex pieces, once */
  const PIECES = new WeakMap            ();
  function piecesOf(t     )        {
    let L      = PIECES.get(t);
    if (L) return L;
    const g = t.geo, sh = t.K && t.K.shape, b = t.box;
    const ring = (o          , x        , r        , along        , n        ) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, u = r * DM.cos(a), v = r * DM.sin(a); if (along === 0) o.push(x, u, v); else o.push(u, v, x); } };
    if (g && g.kind === 'ball') L = [solid([0, 0, 0], g.r)];
    else if (g && g.kind === 'round') {
      /* a bottle: cut where its side turns in (the foot of its neck), each length of it convex */
      L = [];
      const F = g.prof;
      let o           = [];
      for (let i = 0; i < F.length; i++) {
        ring(o, F[i][0], F[i][1], 0, 14);
        const a = F[i - 1], c = F[i + 1];
        if (a && c && (c[1] - F[i][1]) * (F[i][0] - a[0]) > (F[i][1] - a[1]) * (c[0] - F[i][0]) + 1e-9) { L.push(solid(o, 0)); o = []; ring(o, F[i][0], F[i][1], 0, 14); }
      }
      if (o.length) L.push(solid(o, 0));
    } else if (g && g.kind === 'poly') {
      L = [];
      for (const pc of g.pieces) {
        const o           = [], seen = new Set        ();
        for (const tr of g.tris) for (const p of tr) {
          if (!pc.every((q          ) => q[0] * p[0] + q[1] * p[1] + q[2] * p[2] <= q[3] + 1e-6)) continue;
          const key = Math.round(p[0] * 1e5) + ',' + Math.round(p[1] * 1e5) + ',' + Math.round(p[2] * 1e5);
          if (!seen.has(key)) { seen.add(key); o.push(p[0], p[1], p[2]); }
        }
        if (o.length) L.push(solid(o, 0));
      }
    } else if (g && g.kind === 'stick') L = g.pieces.map((q     ) => solid([q.a[0], q.a[1], q.a[2], q.b[0], q.b[1], q.b[2]], q.r));
    else if (sh === 'gun') {
      /* a pistol is its slide and its grip; a long gun its stock, its receiver with the magazine and its barrel (the box
         things.ts has for a gun lying is a rifle's: round a pistol it is three centimetres of nothing) */
      const a = t.l / 2, w = t.w / 2;
      L = (t.l < .4 ? [[[0, 0, .015], [a, w, .02]], [[-.65 * a, 0, -.045], [.25 * a, w, .05]]]
        : [[[-.65 * a, 0, -.015], [.35 * a, .02, .055]], [[-.05 * a, 0, -.03], [.28 * a, .028, .09]], [[.6 * a, 0, .01], [.4 * a, .018, .022]]]).map(q => solid(boxAt(q[0], q[1]), 0));
    } else if (sh === 'drum') { const o           = []; ring(o, b[5] - b[2], b[0], 2, 16); ring(o, b[5] + b[2], b[0], 2, 16); L = [solid(o, 0)]; }
    if (!L || !L.length) L = [solid(boxAt([b[3], b[4], b[5]], [b[0], b[1], b[2]]), 0)];
    PIECES.set(t, L);
    return L;
  }

  /* ---- how far apart two convex solids are (Gilbert, Johnson and Keerthi, 1988) ------------------------------------------- */

  /* The two are apart by as much as the origin is from the set of all differences between their points. That set's farthest
     point any way is one's farthest that way less the other's farthest the other way, so the nearest of it to the origin is
     closed in on with a point, a line, a triangle or a tetrahedron of such points, each new one the farthest toward the
     origin, until the next is no nearer. Kept with each: where it was on the one and on the other. */
  const PA = new Float64Array(12), PB = new Float64Array(12), PW = new Float64Array(12), LB = [0, 0, 0, 0], FB = [0, 0, 0];
  const G3 = { d: 0, ax: 0, ay: 0, az: 0, bx: 0, by: 0, bz: 0 };
  /* the farthest point of a solid, turned by R and at p, along (x, y, z) */
  function farthest(s     , R          , p          , x        , y        , z        , o              , i        )       {
    const a = R[0] * x + R[3] * y + R[6] * z, b = R[1] * x + R[4] * y + R[7] * z, c = R[2] * x + R[5] * y + R[8] * z;
    let u, v, w;
    if (s.disc > 0) {
      const n = s.z, k = a * n[0] + b * n[1] + c * n[2], e = a - k * n[0], f = b - k * n[1], g = c - k * n[2], l = sqrt(e * e + f * f + g * g), q = l > 1e-12 ? s.disc / l : 0, h = k > 0 ? s.th / 2 : -s.th / 2;
      u = s.c[0] + e * q + n[0] * h; v = s.c[1] + f * q + n[1] * h; w = s.c[2] + g * q + n[2] * h;
    } else {
      const V = s.V; let best = -Infinity, j = 0;
      for (let k = 0; k < V.length; k += 3) { const e = V[k] * a + V[k + 1] * b + V[k + 2] * c; if (e > best) { best = e; j = k; } }
      u = V[j]; v = V[j + 1]; w = V[j + 2];
    }
    o[i] = p[0] + R[0] * u + R[1] * v + R[2] * w; o[i + 1] = p[1] + R[3] * u + R[4] * v + R[5] * w; o[i + 2] = p[2] + R[6] * u + R[7] * v + R[8] * w;
  }
  const move = (from        , to        ) => { if (from !== to) for (let k = 0; k < 3; k++) { PA[3 * to + k] = PA[3 * from + k]; PB[3 * to + k] = PB[3 * from + k]; PW[3 * to + k] = PW[3 * from + k]; } };
  const W3 = (i        , j        ) => PW[3 * i] * PW[3 * j] + PW[3 * i + 1] * PW[3 * j + 1] + PW[3 * i + 2] * PW[3 * j + 2];
  /* the point of the triangle (i, j, k) nearest the origin, as shares of its corners (into FB; Ericson's regions); how far, squared */
  function onFace(i        , j        , k        )         {
    const aa = W3(i, i), ab = W3(i, j), ac = W3(i, k), bb = W3(j, j), bc = W3(j, k), cc = W3(k, k);
    const d1 = aa - ab, d2 = aa - ac, d3 = ab - bb, d4 = ab - bc, d5 = ac - bc, d6 = ac - cc;
    let u = 0, v = 0, w = 0;
    const vc = d1 * d4 - d3 * d2, vb = d5 * d2 - d1 * d6, va = d3 * d6 - d5 * d4;
    if (d1 <= 0 && d2 <= 0) u = 1;
    else if (d3 >= 0 && d4 <= d3) v = 1;
    else if (d6 >= 0 && d5 <= d6) w = 1;
    else if (vc <= 0 && d1 >= 0 && d3 <= 0) { v = d1 / (d1 - d3); u = 1 - v; }
    else if (vb <= 0 && d2 >= 0 && d6 <= 0) { w = d2 / (d2 - d6); u = 1 - w; }
    else if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { w = (d4 - d3) / (d4 - d3 + (d5 - d6)); v = 1 - w; }
    else { const e = 1 / (va + vb + vc); v = vb * e; w = vc * e; u = 1 - v - w; }
    FB[0] = u; FB[1] = v; FB[2] = w;
    const x = u * PW[3 * i] + v * PW[3 * j] + w * PW[3 * k], y = u * PW[3 * i + 1] + v * PW[3 * j + 1] + w * PW[3 * k + 1], z = u * PW[3 * i + 2] + v * PW[3 * j + 2] + w * PW[3 * k + 2];
    return x * x + y * y + z * z;
  }
  const keepOf = (id          , sh          )         => { let n = 0; for (let q = 0; q < id.length; q++) if (sh[q] > 0) { move(id[q], n); LB[n] = sh[q]; n++; } return n; };
  /* the corners kept and their shares for the nearest point of what is held so far; 5: the origin is inside it */
  function nearest(n        )         {
    if (n === 1) { LB[0] = 1; return 1; }
    if (n === 2) {
      const aa = W3(0, 0), ab = W3(0, 1), bb = W3(1, 1), den = aa - 2 * ab + bb, t = den > 0 ? (aa - ab) / den : 0;
      return t <= 0 ? keepOf([0, 1], [1, 0]) : t >= 1 ? keepOf([0, 1], [0, 1]) : keepOf([0, 1], [1 - t, t]);
    }
    if (n === 3) { onFace(0, 1, 2); return keepOf([0, 1, 2], [FB[0], FB[1], FB[2]]); }
    let best = Infinity, face                  = null, sh           = [];
    for (const f of TETRA) {
      const [i, j, k, l] = f, ax = PW[3 * i], ay = PW[3 * i + 1], az = PW[3 * i + 2];
      const ux = PW[3 * j] - ax, uy = PW[3 * j + 1] - ay, uz = PW[3 * j + 2] - az, vx = PW[3 * k] - ax, vy = PW[3 * k + 1] - ay, vz = PW[3 * k + 2] - az;
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const so = -(ax * nx + ay * ny + az * nz), sl = (PW[3 * l] - ax) * nx + (PW[3 * l + 1] - ay) * ny + (PW[3 * l + 2] - az) * nz;
      if (so * sl > 0) continue;      // the origin is on the fourth corner's side of this face
      const e = onFace(i, j, k);
      if (e < best) { best = e; face = [i, j, k]; sh = [FB[0], FB[1], FB[2]]; }
    }
    return face ? keepOf(face, sh) : 5;
  }
  const TETRA = [[0, 1, 2, 3], [0, 1, 3, 2], [0, 2, 3, 1], [1, 2, 3, 0]];
  /* The distance between a (turned by Ra, at pa) and b, less b's and a's own radii, into G3 with the nearest points of the
     two (before the radii). Nothing: they overlap. */
  function apart(a     , Ra          , pa          , b     , Rb          , pb          )         {
    let x = 1, y = 0, z = 0, n = 0, vv = Infinity;
    DB.stats.tests++;
    for (let it = 0; it < 48; it++) {
      farthest(a, Ra, pa, -x, -y, -z, PA, 3 * n); farthest(b, Rb, pb, x, y, z, PB, 3 * n);
      const wx = PA[3 * n] - PB[3 * n], wy = PA[3 * n + 1] - PB[3 * n + 1], wz = PA[3 * n + 2] - PB[3 * n + 2];
      if (n > 0) {
        if (vv - (x * wx + y * wy + z * wz) <= 1e-7 * vv + 1e-15) break;
        let dup = false;
        for (let i = 0; i < n; i++) if (abs(PW[3 * i] - wx) + abs(PW[3 * i + 1] - wy) + abs(PW[3 * i + 2] - wz) < 1e-12) dup = true;
        if (dup) break;
      }
      PW[3 * n] = wx; PW[3 * n + 1] = wy; PW[3 * n + 2] = wz;
      n = nearest(n + 1);
      if (n === 5) { G3.d = 0; return 0; }
      x = y = z = 0;
      for (let i = 0; i < n; i++) { x += LB[i] * PW[3 * i]; y += LB[i] * PW[3 * i + 1]; z += LB[i] * PW[3 * i + 2]; }
      vv = x * x + y * y + z * z;
      if (vv < 1e-14) { G3.d = 0; return 0; }
      if (n === 4) break;
    }
    G3.ax = G3.ay = G3.az = G3.bx = G3.by = G3.bz = 0;
    for (let i = 0; i < n; i++) { const l = LB[i]; G3.ax += l * PA[3 * i]; G3.ay += l * PA[3 * i + 1]; G3.az += l * PA[3 * i + 2]; G3.bx += l * PB[3 * i]; G3.by += l * PB[3 * i + 1]; G3.bz += l * PB[3 * i + 2]; }
    return G3.d = sqrt(vv) - a.r - b.r;
  }
  DB.apart = apart;

  /* ---- two solids along their ways --------------------------------------------------------------------------------------- */

  /* A body's way through a piece of time: from one pose to another, straight and turning evenly about one axis of its own. */
  function way(p0          , q0          , p1          , q1          )      {
    const m      = { p0, dp: [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], q0, R0: matrixOf(q0), ax: [0, 0, 1], th: 0, p: p0.slice(), R: null, q: q0 };
    m.R = m.R0.slice();
    let c = qtimes([q0[0], -q0[1], -q0[2], -q0[3]], q1);
    if (c[0] < 0) c = [-c[0], -c[1], -c[2], -c[3]];
    const s = Math.hypot(c[1], c[2], c[3]);
    if (s > 1e-9) { m.th = 2 * DM.atan2(s, c[0]); m.ax = [c[1] / s, c[2] / s, c[3] / s]; }
    return m;
  }
  function matrixOf(q          )           {
    const [w, x, y, z] = q;
    return [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)];
  }
  /* where it is, and how it lies, a share s of the way */
  function placeAt(m     , s        )       {
    const p = m.p;
    p[0] = m.p0[0] + m.dp[0] * s; p[1] = m.p0[1] + m.dp[1] * s; p[2] = m.p0[2] + m.dp[2] * s;
    if (!(m.th > 0)) return;
    const h = m.th * s / 2, sn = DM.sin(h);
    m.q = qtimes(m.q0, [DM.cos(h), m.ax[0] * sn, m.ax[1] * sn, m.ax[2] * sn]);
    const R = matrixOf(m.q);
    for (let i = 0; i < 9; i++) m.R[i] = R[i];
  }
  /* what is left of a way from a share s of it on */
  function rest(m     , s        )      {
    placeAt(m, s);
    const k = 1 - s, R = m.R.slice();
    return { p0: m.p.slice(), dp: [m.dp[0] * k, m.dp[1] * k, m.dp[2] * k], q0: m.q, R0: R, ax: m.ax, th: m.th * k, p: m.p.slice(), R: R.slice(), q: m.q };
  }
  /* Two that are in each other already: the way out of the part a (a box) by whichever of its faces is nearest, for the other, b;
     and where they press, the farthest-in corners of the smaller of the two. */
  function wayOut(a     , Ra          , pa          , b     , Rb          , pb          )      {
    const A             = [], B             = [];
    for (let i = 0; i < a.V.length; i += 3) { const w = mul(Ra, [a.V[i], a.V[i + 1], a.V[i + 2]]); A.push([w[0] + pa[0], w[1] + pa[1], w[2] + pa[2]]); }
    for (let i = 0; i < b.V.length; i += 3) { const w = mul(Rb, [b.V[i], b.V[i + 1], b.V[i + 2]]); B.push([w[0] + pb[0], w[1] + pb[1], w[2] + pb[2]]); }
    let n = [0, 0, 1], least = Infinity;
    for (const k of [4, 2, 1]) {
      const e = [A[k][0] - A[0][0], A[k][1] - A[0][1], A[k][2] - A[0][2]], l = Math.hypot(e[0], e[1], e[2]) || 1;
      for (const s of [1, -1]) {
        const u = [e[0] / l * s, e[1] / l * s, e[2] / l * s];
        let far = -Infinity, near = Infinity;
        for (const p of A) far = Math.max(far, p[0] * u[0] + p[1] * u[1] + p[2] * u[2]);
        for (const p of B) near = Math.min(near, p[0] * u[0] + p[1] * u[1] + p[2] * u[2]);
        if (far - near + b.r < least) { least = far - near + b.r; n = u; }
      }
    }
    const small = b.rb < a.rb, L = small ? B : A, g = small ? -1 : 1, c = [0, 0, 0];
    let top = -Infinity, m = 0;
    for (const p of L) top = Math.max(top, g * (p[0] * n[0] + p[1] * n[1] + p[2] * n[2]));
    for (const p of L) if (g * (p[0] * n[0] + p[1] * n[1] + p[2] * n[2]) > top - .002) { m++; for (let i = 0; i < 3; i++) c[i] += p[i]; }
    return { n, c: [c[0] / m, c[1] / m, c[2] / m] };
  }
  /* The first of the drone's parts (La, on its way A) and the other's pieces (Lb, on its way B) to touch: { s (the share of the
     way), a, b, n (out of the drone), c } or null. skip(part) leaves a part out; still(a, b, n, c, pa, pb, over) says that two which
     touch (over: are in each other), their middles at pa and pb, are not coming together there.

     No point of either can close faster, along the line between their nearest points, than the two middles close along it and
     the turning of each carries its farthest point. The gap over that speed is time in which they cannot touch: so much is
     skipped, and the gap worked out again.

     Two that touch and are parting there are not done with each other: what bounces off by one end is swung round by it, and
     brings its other end down. They are let go on by short steps (2 mm of the way at most, and back by halves if that has
     taken the one into the other) until they are apart, or another place of them comes together. */
  function meet(La       , A     , Lb       , B     , skip     , still     )      {
    const dx = B.dp[0] - A.dp[0], dy = B.dp[1] - A.dp[1], dz = B.dp[2] - A.dp[2], go = sqrt(dx * dx + dy * dy + dz * dz), T = DB.touch;
    let best      = null, lim = 1;
    for (const a of La) {
      if (skip && skip(a)) continue;
      for (const b of Lb) {
        const turn = A.th * a.far + B.th * b.far, all = go + turn, most = 4 * T / Math.max(all, 1e-9);
        let s = 0, on = 0, ok = -1, hair = most;      // on: short steps since they were last apart; ok: the last place of those where they were not in each other
        for (let it = 0; it < 240; it++) {
          placeAt(A, s); placeAt(B, s);
          const Ra = A.R, Rb = B.R, pa = A.p, pb = B.p, ca = a.c, cb = b.c;
          const ex = pb[0] + Rb[0] * cb[0] + Rb[1] * cb[1] + Rb[2] * cb[2] - pa[0] - Ra[0] * ca[0] - Ra[1] * ca[1] - Ra[2] * ca[2],
            ey = pb[1] + Rb[3] * cb[0] + Rb[4] * cb[1] + Rb[5] * cb[2] - pa[1] - Ra[3] * ca[0] - Ra[4] * ca[1] - Ra[5] * ca[2],
            ez = pb[2] + Rb[6] * cb[0] + Rb[7] * cb[1] + Rb[8] * cb[2] - pa[2] - Ra[6] * ca[0] - Ra[7] * ca[1] - Ra[8] * ca[2];
          const far = sqrt(ex * ex + ey * ey + ez * ez), g = far - a.rb - b.rb;
          /* far off, by the spheres round them */
          if (g > .01) { if (!(all > 0)) break; s += g / all; if (s >= lim) break; continue; }
          const d = apart(a, Ra, pa, b, Rb, pb);
          let nx = ex, ny = ey, nz = ez, l = far;
          if (G3.d !== 0 || d !== 0) { nx = G3.bx - G3.ax; ny = G3.by - G3.ay; nz = G3.bz - G3.az; l = sqrt(nx * nx + ny * ny + nz * nz); }
          if (l > 1e-9) { nx /= l; ny /= l; nz /= l; } else { nx = 0; ny = 0; nz = 1; }
          if (d <= T) {
            const over = !(G3.d > -b.r), out = over && a.V ? wayOut(a, Ra, pa, b, Rb, pb) : null, n = out ? out.n : [nx, ny, nz];
            const c = out ? out.c : [G3.bx - nx * b.r, G3.by - ny * b.r, G3.bz - nz * b.r];
            if (still && a.what !== 'prop') {
              const into = on > 0 && ok >= 0 && !(d > 0);
              if (into && hair * all > 1e-6) { hair /= 2; s = ok + hair; continue; }
              if (!into && (on > 0 || s === 0) && still(a, b, n, c, pa, pb, over)) {
                if (d > 0) ok = s;
                if (++on > 80 || !(all > 0)) { if (ok < 0 || !(all > 0)) break; }
                else { s += hair; hair = Math.min(2 * hair, most); if (s >= lim) break; continue; }
              }
            }
            best = { s, a, b, n, c }; lim = s;
            break;
          }
          on = 0; ok = -1; hair = most;
          const rate = turn - (dx * nx + dy * ny + dz * nz);
          if (!(rate > 1e-9)) break;
          s += Math.max((d - T * .5) / rate, 1e-7);
          if (s >= lim) break;
        }
        if (lim <= 0) return best;
      }
    }
    return best;
  }
  DB.way = way; DB.meet = meet; DB.pieces = piecesOf;

  /* ---- a body's own arithmetic (things.ts's, which keeps these two to itself) ------------------------------------------------ */

  /* how easily it is moved along e at the place c: 1/m + (r x e) I^-1 (r x e) */
  function ease(t     , c          , e          )         {
    const r = back(t.R, [c[0] - t.px, c[1] - t.py, c[2] - t.pz]), n = back(t.R, e), a = cross(r, n);
    return t.im + a[0] * a[0] / t.Ix + a[1] * a[1] / t.Iy + a[2] * a[2] / t.Iz;
  }
  function kick(t     , c          , x        , y        , z        )       {
    t.vx += x * t.im; t.vy += y * t.im; t.vz += z * t.im;
    const b = back(t.R, cross([c[0] - t.px, c[1] - t.py, c[2] - t.pz], [x, y, z]));
    t.wx += b[0] / t.Ix; t.wy += b[1] / t.Iy; t.wz += b[2] / t.Iz;
  }
  const velOf = (t     , c          ) => { const v = API.velAt(t, c[0], c[1], c[2]); return [v[0], v[1], v[2]]; };
  /* the same with its middle at p, somewhere on its way */
  const velFrom = (t     , c          , p          ) => velOf(t, [c[0] - p[0] + t.px, c[1] - p[1] + t.py, c[2] - p[2] + t.pz]);
  /* the most two bodies can be closing at: their middles' speed against each other, and their turning at their rims */
  const rush = (a     , b     ) => Math.hypot(a.vx - b.vx, a.vy - b.vy, a.vz - b.vz) + Math.hypot(a.wx, a.wy, a.wz) * a.rad + Math.hypot(b.wx, b.wy, b.wz) * b.rad;
  const lie = (t     , p          , q          ) => { t.px = p[0]; t.py = p[1]; t.pz = p[2]; t.qw = q[0]; t.qx = q[1]; t.qy = q[2]; t.qz = q[3]; API.matrix(t); };
  const settle = (t     ) => { for (let i = 0; i < t.n; i++) { const p = API.world(t, i), j = 3 * i; t.last[j] = p[0]; t.last[j + 1] = p[1]; t.last[j + 2] = p[2]; } };
  /* on its way for a time (less than none: back along it) */
  function run(t     , h        )       {
    const w = sqrt(t.wx * t.wx + t.wy * t.wy + t.wz * t.wz);
    let q = [t.qw, t.qx, t.qy, t.qz];
    if (w > 1e-9) { const s = DM.sin(w * h / 2) / w; q = qtimes(q, [DM.cos(w * h / 2), t.wx * s, t.wy * s, t.wz * s]); }
    lie(t, [t.px + t.vx * h, t.py + t.vy * h, t.pz + t.vz * h], q);
  }
  const wayOf = (t     , h        ) => {
    const w = sqrt(t.wx * t.wx + t.wy * t.wy + t.wz * t.wz), p = [t.px, t.py, t.pz], q = [t.qw, t.qx, t.qy, t.qz];
    const m = way(p, q, [p[0] + t.vx * h, p[1] + t.vy * h, p[2] + t.vz * h], q);
    if (w * h > 1e-9) { m.th = w * h; m.ax = [t.wx / w, t.wy / w, t.wz / w]; }
    return m;
  };

  /* ---- a drone made loose, and let go again ------------------------------------------------------------------------------- */

  /* A drone's body is a loose thing of the battle's like any other: it has no box in anyone's way, it can be taken up. Its
     points are many, so each takes a sixth of it (K.share). */
  const KD      = TH.kinds.drone = { name: 'Drone', shape: 'poly', l: .3, w: .3, h: .12, m: 2.9, mat: 'steel', battle: 'steel', hp: 6, carry: 'hand', f: 14, zeta: .6, share: 6, box: false };
  const REC = new WeakMap          (), BYT = new WeakMap          (), LIVE = new WeakMap            (), LAST = new WeakMap          (), PASS = new WeakMap          ();
  /* (a battle put back from a copy has the record and the thing and not this file's tie between them: found by its name) */
  function recOf(sim     , d     )      {
    let r = REC.get(d);
    if (r || !d.loose) return r || null;
    const t = d.thing != null && sim.things ? sim.things.find((q     ) => q.id === d.thing) : null;
    if (!t) { d.loose = false; d.thing = null; return null; }
    r = tie(sim, d, t);
    return r;
  }
  function tie(sim     , d     , t     )      {
    const X = specOf(d), r = { d, t, X, T: new Array(X.n).fill(X.n ? X.m * TH.g / X.n : 0), at: sim.time, level: 0, floor: 0, tick: -1, put: null       , by: null       , man: null       ,
      up: [0, 0, 1], vz: 0, idle: 0, ix: NaN, iy: NaN, gone: false };
    REC.set(d, r); BYT.set(t, r);
    return r;
  }
  /* the loose thing a drone is just now, or null; and the drone a loose thing is */
  DB.bodyOf = (d     , sim      ) => { const r = d ? REC.get(d) || (sim && d.loose ? recOf(sim, d) : null) : null; return r ? r.t : null; };
  DB.droneOf = (t     ) => { const r = t ? BYT.get(t) : null; return r ? r.d : null; };

  /* its axes as the flight has it (drone-flight.ts attitude: nose down negative, the right-hand side down positive) */
  function axesOf(h        , p        , r        )           {
    const ch = DM.cos(h), sh = DM.sin(h), cp = DM.cos(p), sp = DM.sin(p), cr = DM.cos(r), sr = DM.sin(r);
    const u = [-sp * ch, -sp * sh, cp];
    return [ch * cp, -sh * cr - u[0] * sr, u[0] * cr - sh * sr, sh * cp, ch * cr - u[1] * sr, u[1] * cr + ch * sr, sp, -u[2] * sr, u[2] * cr];
  }
  DB.axesOf = axesOf; DB.asBody = (sim     , d     , dt        ) => asBody(sim, d, dt);
  /* A drone still flown by the rule, as a body: where its middle is, how it lies, its speed and its turning, from where the rule
     had it a step ago to where it has it now. */
  function asBody(sim     , d     , dt        )      {
    const X = specOf(d), L = LAST.get(d), R = times(axesOf(d.heading || 0, d.pitch || 0, d.roll || 0), X.Q), q = quatOf(R), o = mul(R, X.org);
    let x0, y0, z0, q0 = q;
    if (L && abs(sim.time - dt - L.t) < 1e-6) { x0 = L.x; y0 = L.y; z0 = L.z; q0 = quatOf(times(axesOf(L.h, L.p, L.r), X.Q)); }
    else { const f = d.vx == null ? (d.speed || 0) : 0; x0 = d.x - (d.vx || 0) * dt - DM.cos(d.heading || 0) * f * dt; y0 = d.y - (d.vy || 0) * dt - DM.sin(d.heading || 0) * f * dt; z0 = d.z - (d.vz || 0) * dt; }
    /* (put somewhere else in a step, not flown there: it has no way) */
    if (Math.hypot(d.x - x0, d.y - y0, d.z - z0) > 80 * dt + .5) { x0 = d.x; y0 = d.y; z0 = d.z; q0 = q; }
    const o0 = mul(matrixOf(q0), X.org);
    const t      = { px: d.x - o[0], py: d.y - o[1], pz: d.z - o[2], qw: q[0], qx: q[1], qy: q[2], qz: q[3], R, m: X.m, im: 1 / X.m, Ix: X.I[0], Iy: X.I[1], Iz: X.I[2],
      vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, dp: [x0 - o0[0], y0 - o0[1], z0 - o0[2], q0[0], q0[1], q0[2], q0[3]] };
    const m = way([t.dp[0], t.dp[1], t.dp[2]], q0, [t.px, t.py, t.pz], q);
    t.vx = m.dp[0] / dt; t.vy = m.dp[1] / dt; t.vz = m.dp[2] / dt;
    t.wx = m.ax[0] * m.th / dt; t.wy = m.ax[1] * m.th / dt; t.wz = m.ax[2] * m.th / dt;
    return t;
  }
  /* The drone given a body of its own in the battle, as b has it (asBody, brought to where it was struck). */
  function loosen(sim     , d     , b     )      {
    const X = specOf(d);
    const t = sim.thingAdd('drone', { x: b.px, y: b.py, z: b.pz, vx: b.vx, vy: b.vy, vz: b.vz, wx: b.wx, wy: b.wy, wz: b.wz }, { body: X.body, mat: 'steel', label: 'Falling drone' });
    if (!t) return null;
    lie(t, [b.px, b.py, b.pz], [b.qw, b.qx, b.qy, b.qz]);
    for (let i = 0; i < 7; i++) t.dp[i] = b.dp[i];
    settle(t);
    t.aloft = true;
    d.loose = true; d.thing = t.id;
    const r = tie(sim, d, t), up = mul(t.R, X.up);
    /* how it leaned and how fast it was coming down, before the blow: what whoever flies it wants back */
    r.up = up; r.vz = b.vz;
    mirror(sim, r);
    return r;
  }
  /* its body gone: flown on by the rule, or gone altogether */
  function letGo(sim     , r     )       {
    if (r.gone) return;
    r.gone = true;
    REC.delete(r.d); BYT.delete(r.t);
    r.d.loose = false; r.d.thing = null; r.d.q = null; r.d.q0 = null;
    if (sim.things && sim.things.indexOf(r.t) >= 0) sim.thingRemove(r.t);
  }
  /* The record told where its body is and how it lies, now and at the step's start (plain numbers: the page draws a battle
     fought on another thread from its records alone), and what of it still turns. */
  function mirror(sim     , r     )       {
    const d = r.d, t = r.t, X = r.X, o = mul(t.R, X.org), R = times(t.R, turned(X.Q)), c = [X.q[0], -X.q[1], -X.q[2], -X.q[3]];
    d.x = t.px + o[0]; d.y = t.py + o[1]; d.z = t.pz + o[2];
    d.vx = t.vx; d.vy = t.vy; d.vz = t.vz; d.speed = Math.hypot(t.vx, t.vy, t.vz);
    /* (how it lies; at the step's start, how it lay and where it was) */
    const q0 = [t.dp[3], t.dp[4], t.dp[5], t.dp[6]], o0 = mul(matrixOf(q0), X.org);
    d.q = qtimes([t.qw, t.qx, t.qy, t.qz], c); d.q0 = qtimes(q0, c).concat([t.dp[0] + o0[0], t.dp[1] + o0[1], t.dp[2] + o0[2]]);
    d.heading = DM.atan2(R[3], R[0]); d.pitch = DM.atan2(R[6], sqrt(R[0] * R[0] + R[3] * R[3])); d.roll = DM.atan2(-R[7], R[8]);
    voice(d, X);
  }
  /* what of it still turns: the share of its noise, and none at all */
  const lostOf = (d     ) => d.props | d.arms;
  const count = (b        ) => { let n = 0; while (b) { n += b & 1; b >>= 1; } return n; };
  function voice(d     , X     )       {
    if (!X.n) return;
    const turning = d.dark ? 0 : X.n - count(lostOf(d));
    d.loud = turning < X.n ? turning / X.n : null; d.quiet = !turning;
  }

  /* ---- what a blow does to it ----------------------------------------------------------------------------------------------- */

  const nameOf = (sim     , u     ) => (u && sim.ensurePerson && (sim.ensurePerson(u) || {}).name) || 'A soldier';
  const inHand = (o     ) => { const t = o && o.t; return t && t.held && t.gripped ? t.held : null; };
  const giver = (o     ) => { const t = o && o.t; return o && o.by || inHand(o) || (t && t.thrownBy) || null; };
  /* "with a thrown pistol", "with the pistol in his hand" */
  const withWhat = (o     ) => { const n = String(o && (o.name || o.t && (FROM.get(o.t) || o.t.label)) || 'blow'), l = /^[A-Z][a-z]/.test(n) ? n.toLowerCase() : n; return inHand(o) ? 'with the ' + l + ' in his hand' : o && o.t ? 'with a thrown ' + l : 'with a ' + l; };
  /* It can no longer hold itself up: lost, by a blow. Its crew has let it go, and it is counted so. */
  function wreck(sim     , r     , o     , burst          )       {
    const d = r.d, D = sim.drones;
    if (d.struck) return;
    const was = d.state;
    d.struck = true; d.hp = 0; d.target = null; d.targetId = null;
    if (was !== 'DOWN') { d.state = 'LOST'; d.lostAt = sim.time; }
    r.t.still = 0;
    if (was === 'LOST' && d.pilotLost || d.downBy != null) return;      // (already counted another way)
    const st = D.stats && D.stats[d.team];
    if (st && st.lost) st.lost.struck = (st.lost.struck || 0) + 1;
    DB.stats.struck++;
    const c = d.crew && sim.droneCrews ? sim.droneCrews.find((x     ) => x.id === d.crew) : null;
    if (c && c.drone === d.id) { c.drone = null; if (!burst) c.expended++; }
    if (c && !burst) d.crew = null;
    /* a flight controller with no battery has nothing to call with */
    if (d.dark && S.beepModel && S.beepModel.math && S.beepModel.math.stateOf) { const s = S.beepModel.math.stateOf(sim); (s.dronesBurst || (s.dronesBurst = new Set())).add(d.id); }
    /* (struck off its way, it may go off on whatever it runs into: he has knocked it down all the same) */
    const set = burst && !!giver(o);
    if (!giver(o) && r.man) o = r.man;
    const u = giver(o), K = DR.kinds[d.kind];
    if (u) {
      const what = set ? 'sets off ' + (d.team === u.team ? 'our own' : 'the') + ' FPV\'s warhead ' : 'knocks ' + (d.team === u.team ? 'our own drone' : 'the drone') + ' down ';
      if (sim.log) sim.log('DRONES', nameOf(sim, u) + ' ' + what + withWhat(o) + '.');
      const p = sim.ensurePerson ? sim.ensurePerson(u) : null;
      if (p) { p.journal = p.journal || []; p.journal.push({ time: sim.time, text: (set ? 'Set off the warhead of a ' : 'Knocked down a ') + K.label + ' ' + withWhat(o) + '.' }); }
    } else if (sim.log && o && o.t) sim.log('DRONES', (d.team ? 'Their' : 'Our') + ' ' + K.label + ' is brought down by a ' + String(FROM.get(o.t) || o.t.label).toLowerCase() + '.');
  }
  /* is there still enough of it to fly */
  function able(d     , X     )          { return !d.dark && count(lostOf(d)) <= X.K.spare; }
  function darken(r     )       { if (!r.d.dark) { r.d.dark = true; DB.stats.dark++; } }
  function snap(r     , k        , whole         , n           )       {
    const d = r.d, bit = 1 << k;
    if (whole) {
      if (!(d.arms & bit)) {
        d.arms |= bit; DB.stats.arms++;
        /* swept the way the blow went (n: out of the drone, so the push on it is the other way), across the arm */
        const a = r.X.K.parts.find((p     ) => p.what === 'arm' && p.k === k), f = n ? back(times(r.t.R, turned(r.X.Q)), n) : null;
        if (a && f && a.c[0] * -f[1] - a.c[1] * -f[0] < 0) d.bent |= bit;
      }
    }
    else if (!(lostOf(d) & bit)) { d.props |= bit; DB.stats.props++; }
    if (r.T[k]) r.T[k] = 0;
  }
  /* The warhead, by its fuze: v the speed the two close at there, K how easily they are moved apart, ks the striker's
     stiffness, n out of the drone. The push along its axis is F = v sqrt(k / K) at its most, as of two masses on a spring. */
  function fires(r     , v        , K        , ks        , n          )          {
    const Z = r.X.K.fuze;
    if (!Z) return false;
    const f = mul(r.t.R, r.X.fwd), along = n[0] * f[0] + n[1] * f[1] + n[2] * f[2];
    return along > .3 && v * sqrt(ks * Z.k / (ks + Z.k) / K) * along > Z.F;
  }
  function burst(sim     , r     , o     )       {
    const d = r.d, t = r.t, w = r.X.parts.find((q     ) => q.what === 'war') || r.X.parts[0], p = mul(t.R, w.c);
    DB.stats.bursts++;
    mirror(sim, r);
    wreck(sim, r, o, true);
    const at = { x: t.px + p[0], y: t.py + p[1], z: t.pz + p[2] };
    letGo(sim, r);
    sim.droneDetonate(d, at, o && o.veh ? { x: o.veh.x, y: o.veh.y, vehicle: true, veh: o.veh } : null);
  }
  /* A BOTTLE of the battle's may break on it before the part gives. How much its wall bears, by where along it and how stiff what
     it meets is, is hand-props.ts's to say, and it has a door for whatever breaks one. What the bottle had pushed by then is all
     the drone has of it. -> what broke (its record of it) and the energy the part had taken by then, or null: it holds. */
  const FROM = new WeakMap             ();      // a piece of a bottle: what it was a piece of
  function smash(sim     , b     , q     , c          , n          , v        , K        , t     )      {
    const G = S.propsModel, L = sim.glassware;
    if (!L || !L.length || !(v > .5) || !G || !G.blow || !sim.propBreak || !L.some((g     ) => g.t === t)) return null;      // (no blow to it under half a metre a second, as that file has it)
    const a = back(t.R, [c[0] - t.px, c[1] - t.py, c[2] - t.pz]), W = G.blow(a[0] + t.geo.mid, v, 1 / K, { H: G.glass.H.hard, k: q.stiff }), took = W.E0 * W.k / q.stiff;
    if (!W.breaks || q.end > 0 && took > q.cap) return null;
    const B = sim.propBreak(t, c.slice(), n.slice(), v, 1 / ease(b, c, n), 'steel', true);
    if (!B) return null;
    for (const s of B.shards) FROM.set(s, t.label);
    return { B, took };
  }
  /* A BLOW on the part q at the place c, n the way out of the drone there. o, what strikes it: ease(c, n) how easily it is
     moved (0: a wall), vel(c) its speed there, push(c, x, y, z) its share, k its stiffness, e what comes back, mu; hurt(c, n, v,
     E), if it is somebody who can be. False: the warhead has gone off, and there is no body any more. */
  function blow(sim     , r     , q     , c          , n          , o     )          {
    const t = r.t, d = r.d, X = r.X, va = velOf(t, c), vb = o.vel(c), v = (va[0] - vb[0]) * n[0] + (va[1] - vb[1]) * n[1] + (va[2] - vb[2]) * n[2], part = o.t ? DB.part : 0;
    if (!(v > (part ? -.8 * part : DB.least))) return true;
    const Ko = o.ease(c, n), K = ease(t, c, n) + Ko, En = v * v / (2 * K), share = o.k / (o.k + q.stiff);
    if (q.what === 'nose' && fires(r, v, K, o.k, n)) {
      if (DB.trace) DB.trace.push({ id: d.id, t: sim.time, what: 'fuze', k: -1, v, J: 0, E: En, took: 0, broke: true, dark: !!d.dark, on: o.t ? o.t.kind : o.on });
      r.by = o; burst(sim, r, o); return false;
    }
    let J = Math.max((1 + o.e) * v, v + part) / K, took = share * En;
    const G = o.t ? smash(sim, t, q, c, n, v, K, o.t) : null;
    if (G) { const f = Math.min(1, 1 / G.B.over); J = G.B.m * G.B.v * (1 - sqrt(1 - f * f)); took = G.took; o.bits = G.B.shards; }
    if (took > q.cap) {
      if (q.end > 0) {
        /* it gives: what it had held by then, and the broken end alone pushed out of the way (it hangs on by its wires, so
           the drone feels that too, a moment later) */
        const v1 = sqrt(Math.max(0, v * v - 2 * K * q.cap / share));
        J = Math.min(J, (v - v1) / K + (1 + o.e) * v1 / (1 / q.end + Ko));
        snap(r, q.k, true, n);
      } else if (q.what === 'mid') darken(r);
    }
    if (o.hurt) o.hurt(c, n, v, En);
    const b = mul(t.R, X.bat), at = [t.px + b[0], t.py + b[1], t.pz + b[2]], b0 = velOf(t, at);
    kick(t, c, -J * n[0], -J * n[1], -J * n[2]);
    if (!G) o.push(c, J * n[0], J * n[1], J * n[2]);
    /* across the face */
    const ua = velOf(t, c), ub = o.vel(c), sx = ua[0] - ub[0], sy = ua[1] - ub[1], sz = ua[2] - ub[2], sn = sx * n[0] + sy * n[1] + sz * n[2];
    const e = [sx - sn * n[0], sy - sn * n[1], sz - sn * n[2]], slip = Math.hypot(e[0], e[1], e[2]);
    if (slip > 1e-6 && !G) {
      e[0] /= slip; e[1] /= slip; e[2] /= slip;
      const F = Math.min(o.mu * J, slip / (ease(t, c, e) + o.ease(c, e)));
      kick(t, c, -F * e[0], -F * e[1], -F * e[2]); o.push(c, F * e[0], F * e[1], F * e[2]);
    }
    /* the battery, left behind by the frame */
    const b1 = velOf(t, at), dv = Math.hypot(b1[0] - b0[0], b1[1] - b0[1], b1[2] - b0[2]);
    if (.5 * X.K.bat.m * dv * dv > X.K.bat.strap) darken(r);
    r.by = o; r.level = 0; if (!r.man && giver(o)) r.man = o;
    if (DB.trace) DB.trace.push({ id: d.id, t: sim.time, what: q.what, k: q.k, v, J, E: En, took, broke: took > q.cap, dark: !!d.dark, on: o.t ? o.t.kind : o.on });
    if (!able(d, X)) wreck(sim, r, o);
    return true;
  }
  /* A PROPELLER. The thing is in the disc for as long as its own thickness takes to go through it. The blades come by one after
     another; whether one does in that time is their angle's business (they turn on from an angle of the drone's own). Each
     that comes gives the thing its turning momentum over its arm, and breaks if its share of the blow is more than it holds. */
  const holds = (B     , k        ) => { const om = B.rpm / 60 * TAU; return .5 * B.I * om * om * k / (k + B.k); };
  function blade(sim     , r     , q     , b     , c          , o     , when        )       {
    const t = r.t, d = r.d, B = r.X.K.blade, hand = r.X.K.rot[q.k][3], om = B.rpm / 60 * TAU, gap = TAU / B.n;
    const z = mul(t.R, q.z), f = mul(t.R, r.X.fwd), hub0 = mul(t.R, q.c), hub = [t.px + hub0[0], t.py + hub0[1], t.pz + hub0[2]];
    const w = [c[0] - hub[0], c[1] - hub[1], c[2] - hub[2]], wz = w[0] * z[0] + w[1] * z[1] + w[2] * z[2], e = [w[0] - wz * z[0], w[1] - wz * z[1], w[2] - wz * z[2]];
    const l = Math.hypot(e[0], e[1], e[2]), arm = clamp(l, .2 * B.R, B.R), s = cross(z, f);
    const va = velOf(t, c), vb = o.vel(c), v = [vb[0] - va[0], vb[1] - va[1], vb[2] - va[2]], vz = abs(v[0] * z[0] + v[1] * z[1] + v[2] * z[2]), vin = sqrt(Math.max(0, v[0] * v[0] + v[1] * v[1] + v[2] * v[2] - vz * vz));
    const stay = Math.min((2 * b.thin + q.th) / Math.max(vz, .01), (B.R + 2 * b.thin) / Math.max(vin, .01));
    const key = q.k + '|' + o.t.id, M = PASS.get(d) || new Map                ();
    PASS.set(d, M); M.set(key, when + stay);
    const az = DM.atan2(e[0] * s[0] + e[1] * s[1] + e[2] * s[2], e[0] * f[0] + e[1] * f[1] + e[2] * f[2]), ph = (d.seed % 6283) / 1000 + hand * om * when;
    let wait = (hand * (az - ph)) % gap; if (wait < 0) wait += gap;
    wait = Math.max(0, wait - DM.atan2(b.thin, arm)) / om;
    if (wait > stay) { DB.stats.between++; return; }
    const N = Math.min(B.n, 1 + Math.floor((stay - wait) * om / gap)), J = N * B.I * om / arm, took = holds(B, o.k), broke = took > B.cap;
    DB.stats.blades++;
    if (l > 1e-6) {
      const u = cross(z, [e[0] / l * hand, e[1] / l * hand, e[2] / l * hand]);
      o.push(c, J * u[0], J * u[1], J * u[2]); kick(t, hub, -J * u[0], -J * u[1], -J * u[2]);
    }
    r.by = o; r.level = 0; if (!r.man && giver(o)) r.man = o;
    if (DB.trace) DB.trace.push({ id: d.id, t: when, what: 'prop', k: q.k, v: Math.hypot(v[0], v[1], v[2]), J, E: .5 * B.I * om * om, took, broke, dark: !!d.dark, on: o.t.kind });
    if (broke) { snap(r, q.k, false); if (!able(d, r.X)) wreck(sim, r, o); }
  }

  /* ---- a thing and a drone through a step ------------------------------------------------------------------------------------ */

  /* what a thing is to a blow: its own stuff, but a sandbag is the sand in it, as a wall of them is (a bean bag or a pack gives far more) */
  const stuffOf = (t     )         => (t.K.battle === 'sand' ? 'sand' : API.stuff(t));
  /* a thing as a blow has it */
  const striker = (t     ) => { const s = stuffOf(t); return { t, k: DB.hard[s] || DB.hard.wood, e: DB.back[s] != null ? DB.back[s] : .2, mu: (TH.gripOf(t) || {}).steel || .4, by: null, veh: null, on: t.kind, bits: null       ,
    ease: (c          , n          ) => ease(t, c, n), vel: (c          ) => velOf(t, c), push: (c          , x        , y        , z        ) => kick(t, c, x, y, z) }; };
  const gonePart = (d     ) => (q     ) => q.what === 'prop' ? !!((d.props | d.arms) >> q.k & 1) || !!d.dark : (q.what === 'arm' || q.what === 'motor') && !!(d.arms >> q.k & 1);
  /* The two followed through the step just gone. b: the drone's body, or while the rule still flies it what asBody has of it. */
  const through = (sim     , d     , r     , b     , t     , dt        ) => follow(sim, d, r, b, t, dt,
    way([b.dp[0], b.dp[1], b.dp[2]], [b.dp[3], b.dp[4], b.dp[5], b.dp[6]], [b.px, b.py, b.pz], [b.qw, b.qx, b.qy, b.qz]),
    way([t.dp[0], t.dp[1], t.dp[2]], [t.dp[3], t.dp[4], t.dp[5], t.dp[6]], [t.px, t.py, t.pz], [t.qw, t.qx, t.qy, t.qz]));
  /* The two on their ways (A the drone's, B the thing's) for a time: to their first touch, the blow, and on from there with the
     speeds it left them, as often as they meet. -> 0: they did not; 1: they did; 2: and its warhead went off; 3: and the bottle
     it was has broken. */
  const PIECES_OF        = [];                  // those of the bottles broken so
  function follow(sim     , d     , r     , b     , t     , left        , A     , B     )         {
    const X = specOf(d), Lb = piecesOf(t), o = striker(t), gone = gonePart(d);
    let any = false, n = 0;
    for (; n < DB.most; n++) {
      const M = PASS.get(d), now = sim.time - left;
      const skip = (q     ) => gone(q) || q.what === 'prop' && !!M && M.get(q.k + '|' + t.id)  > now;
      const still = (q     , p     , nn          , c          , pa          , pb          , over         ) => { const u = velFrom(b, c, pa), v = velFrom(t, c, pb); return (u[0] - v[0]) * nn[0] + (u[1] - v[1]) * nn[1] + (u[2] - v[2]) * nn[2] <= (over ? -.8 * DB.part : DB.least); };
      const H = meet(X.parts, A, Lb, B, skip, still);
      if (!H) break;
      /* both as they were when they touched */
      placeAt(A, H.s); placeAt(B, H.s);
      const start = b.dp;
      lie(b, A.p, A.q); lie(t, B.p, B.q);
      if (!r) { b.dp = start; r = loosen(sim, d, b); if (!r) return 0; b = r.t; }
      if (!any) DB.stats.met++;
      any = true; if (n + 1 > DB.stats.most) DB.stats.most = n + 1;
      left *= 1 - H.s;
      if (H.a.what === 'prop') blade(sim, r, H.a, H.b, H.c, o, sim.time - left);
      else if (!blow(sim, r, H.a, H.c, H.n, o)) { run(t, left); settle(t); return 2; }
      if (o.bits) {
        /* it is its pieces now: each is followed in its turn from where it is, for what is left of the time */
        const p = [b.px, b.py, b.pz], q = [b.qw, b.qx, b.qy, b.qz];
        let off = false;
        for (const s of o.bits) {
          const k = off ? 0 : (lie(b, p, q), follow(sim, d, r, b, s, left, wayOf(b, left), wayOf(s, left)));
          if (k === 2) off = true;
          if (!k) { run(s, left); settle(s); }
          s.still = 0; PIECES_OF.push(s);
        }
        if (off) return 2;
        lie(b, p, q); run(b, left); settle(b); b.still = 0; mirror(sim, r);
        return 3;
      }
      A = wayOf(b, left); B = wayOf(t, left);
    }
    if (!any) return 0;
    if (n < DB.most) { run(b, left); run(t, left); }
    else {
      /* rattling on it yet: for what is left of the step it goes with it, as it lies against it */
      const c = back(b.R, [t.px - b.px, t.py - b.py, t.pz - b.pz]), u = qtimes([b.qw, -b.qx, -b.qy, -b.qz], [t.qw, t.qx, t.qy, t.qz]);
      run(b, left);
      const p = mul(b.R, c);
      lie(t, [b.px + p[0], b.py + p[1], b.pz + p[2]], qtimes([b.qw, b.qx, b.qy, b.qz], u));
    }
    settle(b); settle(t); b.still = 0; t.still = 0; mirror(sim, r);
    return 1;
  }

  /* ---- coming down ------------------------------------------------------------------------------------------------------------- */

  const fixed = (sim     , k        , mu        , more      ) => Object.assign({ t: null, k: DB.hard[k] || DB.hard.wood, e: DB.back[k] || .15, mu, by: null, veh: null, on: 'ground', ease: () => 0, vel: () => [0, 0, 0], push: () => { } }, more);
  const surface = (m        ) => (m === 'wood' || m === 'timber' || m === 'plank' || m === 'boards' ? 'wood' : m === 'steel' || m === 'metal' || m === 'iron' || m === 'armour' || m === 'tin' ? 'steel' : m === 'sand' ? 'sand' : m === 'earth' || m === 'soil' || m === 'turf' ? 'earth' : 'stone');
  const ONE = [1, 0, 0, 0], HERE = { p0: [0, 0, 0], dp: [0, 0, 0], q0: ONE, R0: null       , ax: [0, 0, 1], th: 0, p: [0, 0, 0], R: [1, 0, 0, 0, 1, 0, 0, 0, 1], q: ONE };
  /* The rest of a fall, in the things' own substeps, before their springs see it: any part of it about to touch the ground, a
     wall, a vehicle or a man in this substep at more than a walk is taken to the touch, struck by the same law, and let go on
     for what is left of the substep. */
  function coming(sim     , r     , h        )       {
    const t = r.t, d = r.d, X = r.X;
    /* What it is about to meet at speed among other things is followed at the step's end (through), not by springs: a crate
       asleep in its way is woken for it. A bag laid in a wall, or what rides asleep on a vehicle, is met here as a wall is. */
    if (r.tick !== TH.subStep) {
      r.tick = TH.subStep; r.put = null;
      if (t.pairs && t.pairs.length) t.pairs = t.pairs.filter((u     ) => {
        const v = rush(t, u);
        if (v < DB.fast) return true;
        if (u.pairs) u.pairs = u.pairs.filter((q     ) => q !== t);
        if (u.asleep && Math.hypot(u.px - t.px, u.py - t.py, u.pz - t.pz) - u.rad - t.rad < v * (sim._dt || 1 / 30) + .05) {
          if (u.slot || u.host) (r.put || (r.put = [])).push(u); else API.wake(sim, u);
        }
        return false;
      });
    }
    const go = Math.hypot(t.vx, t.vy, t.vz) + Math.hypot(t.wx, t.wy, t.wz) * X.rad;
    if (go < DB.soft) return;
    /* the ground: the plane under it, or the height under each point of a wide one (things.ts touchWorld) */
    const wide = t.rad > .3 && sim.heightAt, N = [t.gnx, t.gny, t.gnz];
    const zg = (x        , y        ) => (wide ? sim.heightAt(x, y) : t.gz - ((x - t.gpx) * t.gnx + (y - t.gpy) * t.gny) / t.gnz);
    if (t.gz === t.gz && t.gpx === t.gpx && (t.pz - zg(t.px, t.py)) * t.gnz < X.rad + go * h) {
      for (let it = 0; it < 6; it++) {
        let best = h, bi = -1;
        for (let i = 0; i < t.n; i++) {
          if (t.K !== KD || (X.ptPart[i].k >= 0 && X.ptPart[i].end > 0 && d.arms >> X.ptPart[i].k & 1)) continue;
          const p = API.world(t, i), x = p[0], y = p[1], z = p[2], v = API.velAt(t, x, y, z), vn = v[0] * N[0] + v[1] * N[1] + v[2] * N[2];
          if (vn > -DB.soft) continue;
          const tau = Math.max(0, (z - zg(x, y)) * N[2]) / -vn;
          if (tau < best) { best = tau; bi = i; }
        }
        if (bi < 0) break;
        run(t, best);
        const p = API.world(t, bi);
        if (!blow(sim, r, X.ptPart[bi], [p[0], p[1], p[2]], [-N[0], -N[1], -N[2]], fixed(sim, t.gsurf || 'earth', t.gmu || .5))) return;
        run(t, -best);
      }
      if (!d.dark) for (const q of X.parts) if (q.what === 'prop' && !(lostOf(d) >> q.k & 1)) {
        /* a propeller turning into the ground */
        const c = mul(t.R, q.c), z = mul(t.R, q.z), low = t.pz + c[2] - q.disc * sqrt(Math.max(0, 1 - z[2] * z[2]));
        if (low < zg(t.px + c[0], t.py + c[1]) + .003) { snap(r, q.k, false); if (!able(d, X)) wreck(sim, r, r.by); }
      }
    }
    const gone = gonePart(d), still = (o     ) => (q     , p     , n          , c          , pa          ) => { const u = velFrom(t, c, pa), v = o.vel(c); return (u[0] - v[0]) * n[0] + (u[1] - v[1]) * n[1] + (u[2] - v[2]) * n[2] <= DB.soft; };
    /* One of the battle's boxes, a vehicle's part or a man, each as a solid on its own way (B) through the substep: from touch to
       touch, and then back by the time that took, for the things' own step to bring it on from there. */
    const against = (Lb       , B     , o     , no      )          => {
      let took = 0;
      for (let it = 0; it < 10 && h - took > 1e-7; it++) {
        const left = h - took, H = meet(X.parts, wayOf(t, left), Lb, B, (q     ) => gone(q) || !!no && no(q), still(o));
        if (!H) break;
        run(t, H.s * left); took += H.s * left; B = rest(B, H.s);
        if (H.a.what === 'prop') { snap(r, H.a.k, false); if (!able(d, X)) wreck(sim, r, r.by); } else if (!blow(sim, r, H.a, H.c, H.n, o)) return false;
      }
      if (took > 0) run(t, -took);
      return true;
    };
    const L = t.near || [];
    for (let k = 0; k < L.length; k += 2) {
      const o = L[k], b = L[k + 1];
      if (o.pane || !(o.hp > 0)) continue;       // (a window's glass is broken by the things' own law, and lets it through)
      const yaw = b.yaw || 0, q = yaw ? [DM.cos(yaw / 2), 0, 0, DM.sin(yaw / 2)] : ONE, c = [b.x, b.y, b.z + b.h / 2];
      if (Math.hypot(c[0] - t.px, c[1] - t.py, c[2] - t.pz) > Math.hypot(b.w, b.d, b.h) / 2 + X.rad + go * h) continue;
      const s = surface(o.material);
      if (!against([solid(boxAt([0, 0, 0], [b.w / 2, b.d / 2, b.h / 2]), 0)], way(c, q, c, q), fixed(sim, s, (TH.gripOf(t) || {})[s] || .45, { on: s === 'stone' ? 'wall' : s }))) return;
    }
    const HL = t.hulls || [];
    for (const u of r.put || []) {
      if (Math.hypot(u.px - t.px, u.py - t.py, u.pz - t.pz) > u.rad + X.rad + go * h) continue;
      const s = stuffOf(u), p = [u.px, u.py, u.pz], q = [u.qw, u.qx, u.qy, u.qz], H = u.host ? HL.find((w     ) => w.v === u.host) : null, v = H ? H.vel : [0, 0, 0];
      if (!against(piecesOf(u), way([p[0] - v[0] * h, p[1] - v[1] * h, p[2] - v[2] * h], q, p, q), fixed(sim, s, (TH.gripOf(t) || {})[s] || .45, { on: u.kind, vel: () => v }))) return;
    }
    for (let k = 0; k < HL.length; k++) {
      const H = HL[k], ps = t.hparts && t.hparts[k] ? t.hparts[k] : H.parts;
      if (!ps.length) continue;
      const q = quatOf(H.R), V = H.vel, W = H.om, p0 = [H.o[0] - V[0] * h, H.o[1] - V[1] * h, H.o[2] - V[2] * h];
      const vel = (c          ) => { const w = cross(W, [c[0] - H.o[0], c[1] - H.o[1], c[2] - H.o[2]]); return [V[0] + w[0], V[1] + w[1], V[2] + w[2]]; };
      const B = way(p0, q, H.o.slice(), q);
      if (!against(ps.map((p     ) => solid(boxAt([(p[0] + p[1]) / 2, (p[2] + p[3]) / 2, (p[4] + p[5]) / 2], [(p[1] - p[0]) / 2, (p[3] - p[2]) / 2, (p[5] - p[4]) / 2]), 0)), B,
        fixed(sim, 'steel', .4, { on: 'vehicle', vel, veh: H.v, ease: () => (H.m < Infinity ? 1 / H.m : 0) }))) return;
    }
    /* a man: the same blow. What he takes of it is written down as things.ts writes down whatever strikes a man (its touchMen:
       the push on him, the energy it brought, where on him), and its strikeEnd puts that through his body and hurts him by it */
    for (const u of t.men || []) {
      const c = rodOf(sim, u), M = sim.locoMass ? sim.locoMass(u) : 90, vx = u._vx || 0, vy = u._vy || 0;
      const o = fixed(sim, 'man', TH.strike.mu, { on: 'man', ease: () => 1 / M, vel: () => [vx, vy, 0],
        push: (p          , x        , y        ) => { const q = bookOf(sim, t, u); q.jx += x; q.jy += y; },
        hurt: (p          , n          , v        , En        ) => {
          const q = bookOf(sim, t, u);
          q.z = p[2] - c.g; q.side = (p[0] - u.x) * DM.sin(u.angle || 0) - (p[1] - u.y) * DM.cos(u.angle || 0);
          if (v > TH.strike.nudge && En > q.E) { q.E = En; q.v = v; q.nx = -n[0]; q.ny = -n[1]; }
        } });
      if (!against([solid([c.ax, c.ay, c.az, c.bx, c.by, c.bz], c.r)], way([-vx * h, -vy * h, 0], ONE, [0, 0, 0], ONE), o, (q     ) => q.what === 'prop')) return;
    }
  }
  /* (things.ts touchMen's own record of a strike on a man, made here when this is what first touches him) */
  function bookOf(sim     , t     , u     )      {
    const S0 = t.struck || (t.struck = new Map());
    let q = S0.get(u);
    if (!q || sim.time - q.t > .5) { q = { t: sim.time, E: 0, z: 0, jx: 0, jy: 0, jz: 0, side: 0, v: 0, nx: 0, ny: 0, rest: false, sub: -1 }; S0.set(u, q); }
    q.t = sim.time;
    return q;
  }
  /* a man as things.ts has him when it strikes him (its capsuleOf, which it keeps to itself): a rod with his thickness */
  function rodOf(sim     , u     )      {
    if (API.capsuleOf) return API.capsuleOf(sim, u);
    const g = (sim.heightAt ? sim.heightAt(u.x, u.y) : 0) + (u.z || 0), b = sim.bodyOf ? sim.bodyOf(u) : null, H = b && b.stature ? b.stature : 1.75, K = TH.strike;
    const ph = u._ph != null ? u._ph : u.posture === 'prone' ? .12 : u.posture === 'crouch' ? .55 : 1;
    if (ph < .3 || u.dead || u.incapacitated) { const a = u.angle || 0, c = DM.cos(a) * H * .45, s = DM.sin(a) * H * .45; return { ax: u.x - c, ay: u.y - s, az: g + .14, bx: u.x + c, by: u.y + s, bz: g + .14, r: K.rProne, g }; }
    return { ax: u.x, ay: u.y, az: g + .12, bx: u.x, by: u.y, bz: g + H * Math.max(.5, ph) * .95, r: K.r, g };
  }
  /* (those lying asleep are on the list as well: one may be woken by what is coming at it) */
  TH.subs.push(function (sim     , h        ) {
    const L = sim.drones ? LIVE.get(sim) : null;
    if (L) for (const r of L) if (!r.gone && !r.t.asleep) coming(sim, r, h);
  });

  /* ---- what holds it up ---------------------------------------------------------------------------------------------------------- */

  /* In each of the things' substeps: the air's drag by its flight's figure (in place of the things' own for a box), and its
     motors. Whoever flies it, a controller or a man at his goggles, wants it back as it was before the blow: leaning so,
     coming down so fast. So a turn rate is asked for that brings its up to that up (an FPV's, until its pilot has seen how
     he lies, only for no turn at all), the torque that gives it that rate, and the thrust that keeps its rate of climb;
     they are shared out among its motors as if it had them all (a hexacopter's among those it knows it has), none past what it
     can give; each follows a moment behind. */
  TH.forces.push(function (sim     , t     , h        ) {
    if (t.K !== KD) return;
    const r = BYT.get(t);
    if (!r) return;
    const X = r.X, d = r.d, K = X.K, sp = sqrt(t.vx * t.vx + t.vy * t.vy + t.vz * t.vz);
    /* (a wing only knocked is still flying: its lift its weight, its motor its drag, its turning damped by its tail) */
    const glides = !X.n && !d.struck && !d.dark && !t.held;
    const was = sp > 2 ? .5 * TH.rho * 1.05 * Math.pow(t.l * t.w * t.h, 2 / 3) * sp : 0, q = (glides ? 0 : X.m * X.k * sp) - was;
    t.fx -= q * t.vx; t.fy -= q * t.vy; t.fz -= q * t.vz;
    if (glides) {
      const T = mul(t.R, [-4 * t.Ix * t.wx, -4 * t.Iy * t.wy, -4 * t.Iz * t.wz]);
      t.fz += X.m * TH.g; t.tx += T[0]; t.ty += T[1]; t.tz += T[2];
      return;
    }
    if (d.dark || !X.n || t.held || d.state === 'DOWN') return;
    const R = times(t.R, turned(X.Q)), w = mul(X.Q, [t.wx, t.wy, t.wz]), [ux, uy, uz] = back(R, r.up), lift = R[8];
    /* the turn rates it wants, about its own axes */
    let ax = 0, ay = 0;
    if (sim.time - r.at >= K.see) {
      const s = sqrt(ux * ux + uy * uy), th = DM.atan2(s, uz), rate = Math.min(K.wmax, K.kt * th);
      if (s > 1e-6) { ax = -uy / s * rate; ay = ux / s * rate; } else if (uz < 0) ax = K.wmax;
    }
    const a = [K.kv * (ax - w[0]), K.kv * (ay - w[1]), K.kv * .3 * -w[2]], M = mul(X.J, a), Jw = mul(X.J, w), gy = cross(w, Jw);
    M[0] += gy[0]; M[1] += gy[1]; M[2] += gy[2];
    const Tw = lift > .2 ? Math.max(.1 * X.m * TH.g, X.m * (TH.g - 2 * clamp(t.vz - r.vz, -6, 6)) / Math.max(.4, lift)) : .15 * X.m * TH.g;
    let lo = -Infinity, hi = Infinity, um = Infinity, uM = -Infinity;
    const n = X.n, u = new Array(n), dead = lostOf(d);
    let mix = X.mix;
    if (dead && count(dead) <= K.spare) { mix = X.left.get(dead); if (!mix) X.left.set(dead, mix = mixer(X, dead)); }
    for (let k = 0; k < n; k++) { const m = mix[k]; u[k] = m[1] * M[0] + m[2] * M[1] + m[3] * M[2]; if (u[k] < um) um = u[k]; if (u[k] > uM) uM = u[k]; }
    const sc = uM - um > X.Tm ? X.Tm / (uM - um) : 1;
    for (let k = 0; k < n; k++) { u[k] *= sc; const m = mix[k][0]; if (m > 1e-6) { lo = Math.max(lo, -u[k] / m); hi = Math.min(hi, (X.Tm - u[k]) / m); } }
    const Tc = lo <= hi ? clamp(Tw, lo, hi) : (lo + hi) / 2, lag = h / (DB.motor.tau + h);
    const zx = R[2], zy = R[5], zz = R[8];
    for (let k = 0; k < n; k++) {
      if (dead >> k & 1) { r.T[k] = 0; continue; }
      r.T[k] += (clamp(mix[k][0] * Tc + u[k], 0, X.Tm) - r.T[k]) * lag;
      const T = r.T[k], m = K.rot[k], p = mul(R, [m[0] - X.c[0], m[1] - X.c[1], m[2] - X.c[2]]), y = -m[3] * DB.motor.kappa * T;
      API.addAt(t, t.px + p[0], t.py + p[1], t.pz + p[2], zx * T, zy * T, zz * T);
      t.tx += zx * y; t.ty += zy * y; t.tz += zz * y;
    }
    t.still = 0;
  });

  /* ---- every step ----------------------------------------------------------------------------------------------------------------- */

  /* two that the things' own springs have had in this step (coming leaves them the slow ones) */
  const sprung = (b     , t     ) => !!b.pairs && b.pairs.indexOf(t) >= 0 || !!t.pairs && t.pairs.indexOf(b) >= 0;
  const inAir = (d     ) => d.state !== 'GONE' && d.state !== 'DOWN' && d.state !== 'RELOAD';
  function step(sim     , dt        )       {
    const D = sim.drones, L = sim.things;
    if (!(TH.stats.awake > 0) && !D.loose) return;
    const live        = [], fly        = [], awake        = [];
    for (const d of D.list) {
      if (d.loose) { const r = recOf(sim, d); if (r) live.push(r); }
      else if (DB.kinds[d.kind] && inAir(d) && !(DR.kinds[d.kind] || {}).own) fly.push(d);
    }
    if (live.length || fly.length) for (const t of L) if (!t.asleep) awake.push(t);
    /* the bodies: told to their records, and what has become of them */
    for (const r of live) after(sim, r, dt);
    /* the meetings: each drone in the air, and each falling, with whatever is moving near it */
    if (awake.length) {
      for (const d of fly) {
        const X = specOf(d), v = Math.max(DR.kinds[d.kind].speed || 0, d.speed || 0, abs(d.vz || 0)) * 1.2 * dt + X.rad + .1;
        let b      = null, r      = null;
        for (let i = 0; i < awake.length; i++) {
          const t = awake[i];
          if (!t) continue;
          const dx = t.px - d.x, dy = t.py - d.y, dz = t.pz - d.z, m = v + t.rad + abs(t.px - t.dp[0]) + abs(t.py - t.dp[1]) + abs(t.pz - t.dp[2]);
          if (dx * dx + dy * dy + dz * dz > m * m || t.K === KD && (BYT.get(t) || {}).d === d) continue;
          if (!r) { b = asBody(sim, d, dt); }
          const k = through(sim, d, r, r ? r.t : b, t, dt);
          if (k > 1 && sim.things.indexOf(t) < 0) awake[i] = null;
          if (k === 2) { r = null; break; }
          r = REC.get(d) || null;
        }
        if (r) live.push(r);
        while (PIECES_OF.length) awake.push(PIECES_OF.pop());       // (for the other drones: with this one they have been followed)
      }
      for (const r of live) {
        if (r.gone || r.t.asleep) continue;
        const b = r.t, X = r.X;
        for (let i = 0; i < awake.length; i++) {
          const t = awake[i];
          if (!t || t === b || t.asleep || r.at === sim.time || b.held && b.held === t.held) continue;
          const dx = t.px - b.px, dy = t.py - b.py, dz = t.pz - b.pz, m = X.rad + t.rad + .05 + abs(t.px - t.dp[0]) + abs(t.py - t.dp[1]) + abs(t.pz - t.dp[2]) + abs(b.px - b.dp[0]) + abs(b.py - b.dp[1]) + abs(b.pz - b.dp[2]);
          if (dx * dx + dy * dy + dz * dz > m * m || sprung(b, t)) continue;
          const k = through(sim, r.d, r, b, t, dt);
          if (k > 1 && sim.things.indexOf(t) < 0) awake[i] = null;
          if (k === 2) break;
        }
        while (PIECES_OF.length) awake.push(PIECES_OF.pop());
      }
    }
    for (const d of fly) if (!d.loose && inAir(d)) {
      let q = LAST.get(d);
      if (!q) LAST.set(d, q = { x: 0, y: 0, z: 0, h: 0, p: 0, r: 0, t: 0 });
      q.x = d.x; q.y = d.y; q.z = d.z; q.h = d.heading || 0; q.p = d.pitch || 0; q.r = d.roll || 0; q.t = sim.time;
    }
    const now = live.filter(r => !r.gone);
    LIVE.set(sim, now); D.loose = 0;
    for (const r of now) if (!r.t.asleep) D.loose++;
  }
  /* down: where it is and as it lies, for good (no more than so many of them) */
  function lies(sim     , r     )       {
    const d = r.d, t = r.t;
    mirror(sim, r);
    if (!d.struck) wreck(sim, r, r.by);
    /* (drones.ts takes one off the list twenty seconds after it is down: this one lies there as long as its body does) */
    d.state = 'DOWN'; d.downAt = 1e9; d.fell = sim.time; t.label = 'Drone'; t.aloft = false;
    darken(r); voice(d, r.X);
    DB.stats.down++;
    const lying = sim.drones.list.filter((q     ) => q.loose && q.state === 'DOWN');
    if (lying.length > DB.keep) { let old = lying[0]; for (const q of lying) if (q.fell < old.fell) old = q; const o = recOf(sim, old); if (o && !o.t.held) { letGo(sim, o); old.state = 'GONE'; } }
  }
  /* one body after the things' step: righted, it is the rule's again; at rest, it is down */
  function after(sim     , r     , dt        )       {
    const d = r.d, t = r.t, X = r.X;
    if (sim.things.indexOf(t) < 0) { letGo(sim, r); if (d.struck || d.state === 'DOWN') d.state = 'GONE'; return; }
    /* shot as it hung there: air-guard.ts has counted it, and it falls as anything does */
    if (!d.struck && !(d.hp > 0)) { darken(r); d.struck = true; if (d.state === 'DOWN') { d.state = 'LOST'; d.lostAt = sim.time; } }
    if (t.asleep) {
      if (d.state !== 'DOWN') lies(sim, r);
      else if (d.q0) mirror(sim, r);
      if (d.q0) { d.q0 = null; d.vx = d.vy = d.vz = 0; d.speed = 0; }
      return;
    }
    mirror(sim, r);
    const slow = Math.hypot(t.vx, t.vy, t.vz) < 3;
    if (t.nc > 0) { r.floor += dt; if (slow) t.aloft = false; } else r.floor = 0;
    /* It lies there too when it is only rocking or sliding to and fro on one spot. (On slick ground in the bottom of a dip a
       thing can do that for good: the ground's slope under it is read every quarter of a metre it goes, things.ts groundOf,
       and the slope it has just left pushes it up the other side.) After a while of that it is put to sleep where it is. */
    if (r.floor > 0 && Math.hypot(t.px - r.ix, t.py - r.iy) < DB.idle.r) r.idle += dt; else { r.idle = 0; r.ix = t.px; r.iy = t.py; }
    if (d.struck) {
      if (r.idle > DB.idle.down && d.state !== 'DOWN') lies(sim, r);
      if (r.idle > DB.idle.sleep && !t.held && API.sleep) API.sleep(sim, t);
      return;
    }
    /* on the ground with its motors running and getting nowhere: whoever has it shuts them off */
    if (r.floor > DB.ground) { darken(r); wreck(sim, r, r.by); return; }
    const R = times(t.R, turned(X.Q)), w = mul(X.Q, [t.wx, t.wy, t.wz]), V = DB.level, g = sim.heightAt ? sim.heightAt(t.px, t.py) : 0;
    const F = S.droneFlightModel && S.droneFlightModel.FLY && S.droneFlightModel.FLY[d.kind];
    const good = X.n > 0 && able(d, X) && sim.time - r.at >= X.K.see && R[2] * r.up[0] + R[5] * r.up[1] + R[8] * r.up[2] > DM.cos(V.tilt) && Math.hypot(w[0], w[1]) < V.turn && abs(w[2]) < V.yaw && t.pz - g > .6 && abs(t.vz) < (d.kind === 'fpv' ? 30 : F ? F.climb : 5);
    r.level = good ? r.level + dt : 0;
    if (r.level < V.hold && (X.n || sim.time - r.at < .5)) return;
    /* a hexacopter on five goes home; anything whole goes on with what it was doing */
    if (count(lostOf(d)) && d.state !== 'LOST') { d.state = 'RTB'; d.target = null; }
    d.speed = Math.hypot(t.vx, t.vy);
    letGo(sim, r);
    DB.stats.righted++;
  }

  E.system({
    name: 'drone-body',
    reads: ['things', 'drones', 'ground', 'units'], writes: ['drones', 'things', 'units'],
    phase: 'end', after: ['things'],
    when: (sim     ) => DB.on === true && !!(sim.drones && sim.drones.list.length && sim.things && sim.things.length),
    run(sim     , dt        ) { step(sim, dt); },
  });

  /* ---- the same door for anybody else ------------------------------------------------------------------------------------------------ */

  /* A push J ({ x, y, z }, N s) on a drone at a place ({ x, y, z }): a branch it flies into, a rifle's butt, a stone. The part
     nearest that place takes it, by the same law, at the stiffness of what gives it; and a propeller turning through that place
     breaks on it, if it is hard enough. by: { unit (who), name (what with: "with a ..."), mat (steel, wood, ...; wood if not
     said) }. -> { part, k, broke, dark, struck, burst } or null (nothing to strike). */
  P.droneStrikeAt = function (           d     , at     , J     , by      )      {
    if (!DB.on || !d || !at || !J || d.state === 'GONE' || d.state === 'RELOAD' || !DB.kinds[d.kind] || (DR.kinds[d.kind] || {}).own) return null;
    let r = recOf(this, d);
    if (!r) { if (d.state === 'DOWN') return null; const b = asBody(this, d, this._dt || 1 / 30); r = loosen(this, d, b); if (!r) return null; }
    const t = r.t, X = r.X, l = Math.hypot(J.x, J.y, J.z), c = [at.x, at.y, at.z];
    if (!(l > 0)) return null;
    if (t.asleep) this.thingWake(t);
    const n = [-J.x / l, -J.y / l, -J.z / l], gone = gonePart(d), pt = solid([0, 0, 0], 0), was = lostOf(d);
    let q      = null, best = Infinity;
    const s = by && by.mat || 'wood', ks = DB.hard[s] || DB.hard.wood;
    for (const p of X.parts) {
      if (gone(p)) continue;
      const e = apart(p, t.R, [t.px, t.py, t.pz], pt, HERE.R, c);
      if (p.what !== 'prop') { if (e < best) { best = e; q = p; } } else if (e < .005 && holds(X.K.blade, ks) > X.K.blade.cap) snap(r, p.k, false);
    }
    if (!q) return null;
    /* the blow that would give it that push: a heavy thing coming at the speed that J takes out of the drone there */
    const v = l * ease(t, c, n), u = velOf(t, c), o = fixed(this, s, 0, { e: 0, by: by && by.unit || null, name: by && by.name || null, vel: () => [u[0] - v * n[0], u[1] - v * n[1], u[2] - v * n[2]] });
    const out = !blow(this, r, q, c, n, o);
    if (!out) { t.aloft = true; mirror(this, r); const L = LIVE.get(this) || []; if (L.indexOf(r) < 0) L.push(r); LIVE.set(this, L); this.drones.loose = L.length; }
    return { part: q.what, k: q.k, broke: lostOf(d) !== was, dark: !!d.dark, struck: !!d.struck, burst: out };
  };

  /* ---- the rest of the battle told ----------------------------------------------------------------------------------------------------- */

  /* a drone that is a body is not flown by the rule, nor jammed, nor blown home by the weather: only its picture goes on */
  const baseStep = P.stepDrone;
  P.stepDrone = function (           d     , dt        ) {
    if (!d.loose) return baseStep.apply(this, arguments);
    if (inAir(d) && S.droneCamera) { S.droneCamera(this, d, dt); if (S.droneLinkStep) S.droneLinkStep(this, d); }
  };
  /* gone off, by whatever set it off: no body is left */
  const baseBurst = P.droneDetonate;
  P.droneDetonate = function (           d     ) {
    const r = d && REC.get(d);
    if (r) letGo(this, r);
    return baseBurst.apply(this, arguments);
  };
  /* nobody shoots at one that is already falling, nor calls it out */
  for (const f of ['droneFire', 'droneReact']) {
    const base = P[f];
    if (base) P[f] = function (           u     , d     ) { if (d && d.struck) return; return base.apply(this, arguments); };
  }
  /* a beeper on one that is falling moves as its body does, not on the straight sink of a drone whose link has gone */
  const host = S.beepModel && S.beepModel.hosts && S.beepModel.hosts.drones;
  if (host) S.beepModel.hosts.drones = function (sim     , id     ) {
    const h = host.apply(this, arguments);
    if (h && h.d && h.d.loose) { h.vx = h.d.vx || 0; h.vy = h.d.vy || 0; h.vz = h.d.vz || 0; }
    return h;
  };

  root.CinderDroneBody = DB;
})(typeof window !== 'undefined' ? window : globalThis);

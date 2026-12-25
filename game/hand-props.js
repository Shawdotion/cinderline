/* GENERATED from src/hand-props.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Small things in the hand (piece 3) — what lies on the table: a ball, a cube and a tetrahedron of one weight to juggle, beer
   bottles, knives, a hatchet, the table they lie on; glass that breaks; and what an edge does to the hand that closes on it.

   None of it is a new sort of thing. Each is a loose thing (things.ts): a body with its mass, its middle and its turning weight,
   that falls, bounces, rolls and comes to rest by the battle's own contacts. What this file knows is what each of them is: its
   size, its shape, its stuff, where a hand holds it, and what is sharp.

     P.propAdd(what, at, o)      'ball', 'cube', 'tetra', 'bottle', 'knife', 'hatchet' -> the thing. at: {x, y, yaw?} puts it down on
                                 the ground as it rests, or on the table or crate that stands there (a bottle on its foot; o.lying on
                                 its side); with a height (z), a tilt or a speed it is as at says and awake. o: {col, label, lying}
     P.propTable(at, set, o)     a table with a set laid out on it at rest, within reach of a man at one long side: 'juggle' (the
                                 three), 'solids' (Kepler's seven), 'bottles', 'knives', 'mixed'. at: {x, y, yaw}, or the nearest
                                 level and open ground to it within 3 m (o.exact: just there), or with a height (z, its middle's) let
                                 fall from there with all that is on it; o.side 1 or -1: which long side he stands at (its own +y or
                                 -y). -> {table, things, stand: {x, y, angle}}
     P.bladeCut(t, atOwn, vOwn, force, o)   how deep an edge would cut a hand there (m); nothing on the flat or the back
     P.handCut(u, side, t, depth, o)        that cut, given to his hand by the battle's own wounds
     t.hilt = {a, b, r}          the line a hand wraps (its own axes) and how thick it is: a the end away from its weight (a knife's
                                 butt, a bottle's lip), b the end toward it. null on what has no handle
     t.blade = {a, b, e, line, back, ...}   its heel, its point, the way its edge faces, the edge as a line. null on what has none

   THREE OF ONE WEIGHT. A juggler's three weigh the same, or each needs its own throw: 130 g, a stage ball's. The ball is 68 mm of
   stitched hide filled with millet: it lands dead and hardly rolls. The cube is 6 cm a side, so 130 g / (0.06 m)^3 = 602 kg/m^3:
   a block of painted softwood. The tetrahedron is 9 cm a side, and a^3 / (6 sqrt 2) = 86 cm^3 is a small thing for its size, so its
   130 g is 1,513 kg/m^3: cast in resin with chalk in it (EST).

   THE BOTTLE. The brown long-neck of 355 ml: 229 mm tall, 61 across, 26 at the lip, and 200 g of glass (the ordinary one-way
   bottle; sizes from the trade's drawings, the weight's band 190 to 210 g). It is a shell: a foot 4.5 mm thick, a wall w, a
   quarter more in the neck, the lip's thick ring; w is whatever makes 200 g of it (it comes out at 1.8 mm). With ro and ri its
   outside and inside radius at x along it,
        m = rho pi S (ro^2 - ri^2) dx      I along = rho pi/2 S (ro^4 - ri^4) dx      I across = rho pi S ((ro^4 - ri^4)/4 + (ro^2 - ri^2) x^2) dx
   summed in quarter millimetres, the last one brought to its middle: 95 mm up from its foot, 0.125 g m^2 along and 1.055 across (a
   solid rod of its weight and size would have 0.093 and 0.92: a shell is harder to spin).

   THE KNIFE is the one the battle's men carry (melee-arms.ts, the USMC fighting knife: 302 mm, 310 g), its blade by the outline
   the melee draws it with (melee-figure.ts: a clip point, a belly), in four convex pieces: a steel cap on its butt, a leather grip, a
   guard, a blade ground from half its height down. The cap and the guard weigh what their steel does; the grip's weight and the
   blade's are the two that make 310 g balance where the melee's knife does, 141 mm from its butt. It then turns within a tenth of
   as hard as the melee's (across, 1.9 g m^2 against 2.1). The hatchet is the melee's as well, by the same sums (7.6 against 7.4).

   GLASS BREAKS BY HOW HARD IT IS STRUCK, and by what. A blow is over in under a thousandth of a second, too quick for the game's
   own springs (they are soft, to be steady), so it is worked out as it lands. The wall gives like a spring: all the speed the
   struck mass had goes into bending it (as the trade's own sum for a side-wall blow has it: Glastech. Ber. 63, 1990):
        F = v sqrt(k m)        1/k = 1/k0 + 1/ks
     v    the speed the place comes in at (m/s), before anything has slowed it
     m    the mass behind the place, along the blow (kg): 1 / (1/m + (r x n) I^-1 (r x n)), so the end of a falling bottle is lighter
          than its middle
     k0   the wall's stiffness there, a thin tube's under a point: 1.2 E t^2.5 / R^1.5 (shell theory's powers; the 1.2 EST): 2.1 MN/m
     ks   what it struck: 2 pi R H, H the pressure it yields at: steel and stone hardly, wood at 25 MPa, firm earth at 1.5
   The stress it makes in the glass is F K / t^2. K is how sharply the push bears: on a patch c = sqrt(F / (pi H)) wide,
        K = 1 + 1.22 ln(l / c), l = sqrt(R t)      right under it, l / c when it is wider than l
        K = 2.4                                    the wall hinging round the place, till the patch is half as wide as the bottle is round
   whichever is worse (EST, from a shell's bending under a small load). It breaks when that is more than a bench hammer's blow
   makes that just breaks one: a steel ball, 0.9 J into the body wall (EST: the trade's bottle testers run from 0 to 2 J).
   So on its side it goes at 3.3 m/s on a road, a fall of 0.56 m, and at 6 m/s on a board, 1.9 m; its foot and its lip are thicker and
   take more. Let fall any way up (24 ways, in the battle) half of them break from 1.45 m on a road; on a wooden floor few do under
   3 m, and none ever on firm earth or sand. Full of beer it would weigh 550 g, and half would go from 0.53 m: glass bottles dropped
   full on a hard floor do, half of them, from 0.3 to 1 m by the bottle (J. Soc. Cosmet. Chem. 20, 1969). A half-litre one on a dummy
   head broke at blows of 1.5 to 2 N s (Nentwig 2021: used bottles, struck again and again until they broke, so weaker than one new);
   behind a board and a layer of soft stuff it took 40 J (Bolliger 2009). Here it breaks on a helmet at 7 m/s, on a bare face at 12.

   WHERE TWO THINGS MEET is asked by the way both have come in the substep, not by where they are found: a hard throw goes 6 cm in
   one, as wide as a bottle, and would be past it. Of all the places that met, the soonest is the one that is struck.

   WHAT IS LEFT is its neck, its foot and three to six curved pieces of its wall, more the harder it was struck, their weights the
   bottle's own shared out. They go on with the speed they had, less what the blow took out of it before the glass went, and are
   thrown apart by half of what the bent wall held (EST; the rest makes the cracks and the noise). Which way the cracks run is from
   the battle's seed and the bottle's own number; whether it breaks never is.

   AN EDGE. The battle's own law for a cut (melee-contact.ts): flesh holds an edge back by 400 N over the 8 cm or so a slash
   engages, more for a blunt edge: 7.1 kN for each metre of edge that is in it. A finger pressed on an edge is round, so the deeper
   the edge is, the more of it is in him:
        w = sqrt(8 r x)       r a finger's radius, x how deep
   Pressed only, it stops where the push is all used, F = 7.1 kN/m w: 30 N goes in a quarter of a millimetre, 100 N three. Deeper than
   that wants (7.1 kN/m w - F) for every millimetre from somewhere else: from the speed the blade came at him with, or, while he
   presses, from its speed along its edge. A knife that slides s through his fist for each millimetre it goes in needs only
   1 / (1 + s^2) of the push (Atkins, Xu and Jeronimidis 2004), which is why a knife is drawn and not pushed, and that is the same
   work done sideways. So 1 m/s along the edge is a cut of two millimetres, and 2 m/s onto it is one to the tendons.

   EST unless a source is named. S.propsModel.on false: nothing here makes anything. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const TH = S.thingsModel, SO = S.solidsModel;
  if (!TH || !TH.kinds || !SO || !SO.ballBody || !SO.roundBody || !P.thingAdd || !P.solidAdd) return;
  const DM = root.CinderDMath || Math;
  const sqrt = Math.sqrt, abs = Math.abs, PI = Math.PI, A = TH.api;
  const clamp = (x        , a        , b        ) => x < a ? a : x > b ? b : x;

  const PM      = S.propsModel = {
    on: true,
    ball: { r: 0.034, m: 0.13, k: 0.4, roll: 0.2, col: '#2f8f45' },   // k: its turning weight's share of m r^2 (0.4, a full ball)
    cube: { edge: 0.06, m: 0.13, col: '#2b5cc4' },
    tetra: { edge: 0.09, m: 0.13, col: '#c4302b' },
    /* the seven on the table of solids, limewood: the farthest corner of each from its middle (m) */
    solids: { tetra: 0.055, cube: 0.052, octa: 0.05, dodeca: 0.043, icosa: 0.043, ssd: 0.056, gsd: 0.056 },
    bottle: {
      m: 0.2, foot: 0.0045, bore: 0.0083,
      /* its outside, foot to lip: how far along, how wide from its axis (mm). fine is what is seen; the rest is what touches */
      fine: [[0, 24], [1.2, 27.5], [4, 29.8], [8, 30.5], [118, 30.5], [126, 30.1], [134, 28.7], [142, 26.3], [150, 23.3], [158, 20.4], [166, 18.2], [174, 16.9],
        [185, 15.9], [200, 14.6], [209, 12.9], [211, 14], [216, 14], [219, 12.6], [223.5, 13.3], [228, 12.2], [229, 11]],
      touch: [[0, 24], [1.2, 27.5], [4, 29.8], [8, 30.5], [118, 30.5], [126, 30.1], [134, 28.7], [150, 23.3], [166, 18.2], [185, 15.9], [200, 14.6], [211, 14], [216, 14], [223.5, 13.3], [229, 11]],
      /* the rings of points it touches with: how far along, how wide (mm), how many points */
      rings: [[0, 24, 12], [8, 30.5, 12], [45, 30.5, 12], [82, 30.5, 12], [118, 30.5, 12], [134, 28.7, 6], [200, 14.6, 6], [223.5, 13.3, 6], [229, 11, 6]],
      hilt: [0.208, 0.164],
      label: [0.024, 0.098],              // m from its foot: the paper label (gl-things.ts)
    },
    /* a handle's oval (half its height, half its thickness, m), its three widths along it, how long its cap is, where its grip ends,
       and the guard's size: EST from the knife's picture */
    knife: { key: 'combatknife', oval: [0.0145, 0.0112], swell: [0.92, 1, 0.92], cap: 0.011, handle: 0.117, guard: [0.005, 0.07, 0.012], root: 0.123, land: 0.00015, ground: 0.5 },
    hatchet: { key: 'hatchet', oval: [0.0145, 0.0095], swell: [1, 0.86, 0.82], poll: 0.032, headAt: 0.33, headL: 0.04, headT: 0.025, land: 0.0002 },
    glass: {
      E: 70e9, rho: 2500, k: 1.2,
      E0: 0.9, c0: 0.00065,               // J into the body wall that just breaks it, off a steel ball, and the patch that bears on (m: Hertz)
      hinge: 2.4, cMin: 0.0005,
      /* the pressure each stuff yields at (Pa): road and stone by the grit in them, gravel by what its bed bears, a board's side
         as a hardness test finds softwood, firm soil and sand as a penetrometer does; the frozen, the wet and the snowed on too */
      H: { steel: 1.5e9, stone: 1e9, road: 1e9, glass: 1e9, hard: 0.2e9, gravel: 10e6, wood: 25e6, card: 2e6, hide: 2e6, earth: 1.5e6, frozen: 15e6, wet: 0.5e6, sand: 0.8e6, mud: 0.2e6, snow: 0.1e6, bag: 0.8e6 }                          ,
      share: 0.5,                         // of what the bent wall held, how much throws the pieces apart
      L1: 92,                             // dB at a metre: a bottle going (EST: a window pane is 105 in the battle's own table)
    },
    shards: { cap: 40, walls: [3, 6], cut: [0.014, 0.03, 0.142, 0.162] },   // the most lying in a battle; pieces of wall; where the foot and the neck come off (m)
    edge: { over: 0.08, finger: 0.0085, slide: 0.03, hand: 0.6, near: 0.0015 },   // m of edge a slash engages; a finger's radius; m a closing hand slides along it at most; kg of hand behind a blow; m from the edge that is still the edge
    onBreak: []         ,                 // fn(sim, what): called as a bottle breaks (P.propBreak says what is in it)
    stats: { made: 0, tables: 0, broken: 0, shards: 0, tidied: 0, blows: 0, cuts: 0 },
  };

  /* The battle's own lists (sim.js declares them on every battle): its bottles with what each did a moment ago, its broken glass
     in the order it fell, and the step the bottles last looked about them. */
  if (Array.isArray(S.battleShape)) for (const k of ['glassware', 'glassDown', '_glassStep']) if (!S.battleShape.includes(k)) S.battleShape.push(k);

  /* None is a box in the battle's way (box false): a man walks past a bottle. f and zeta: each one's own spring and how much of a
     bounce it keeps (zeta 0.9 hardly any, 0.22 half). */
  TH.kinds.ball = { name: 'Ball', shape: 'ball', l: 0.068, w: 0.068, h: 0.068, m: 0.13, mat: 'hide', battle: 'wood', hp: 5, carry: 'hand', f: 13, zeta: 0.9, share: 1, box: false, roll: 0.2 };
  TH.kinds.bottle = { name: 'Bottle', shape: 'round', l: 0.229, w: 0.061, h: 0.061, m: 0.2, mat: 'glass', battle: 'wood', hp: 2, carry: 'hand', f: 22, zeta: 0.22, box: false };
  TH.kinds.knife = { name: 'Knife', shape: 'poly', l: 0.302, w: 0.07, h: 0.022, m: 0.31, mat: 'steel', battle: 'wood', hp: 30, carry: 'hand', f: 22, zeta: 0.35, box: false };
  TH.kinds.hatchet = { name: 'Hatchet', shape: 'poly', l: 0.36, w: 0.12, h: 0.029, m: 0.77, mat: 'steel', battle: 'wood', hp: 60, carry: 'hand', f: 18, zeta: 0.4, box: false };
  TH.kinds.shard = { name: 'Broken glass', shape: 'poly', l: 0.08, w: 0.04, h: 0.012, m: 0.02, mat: 'glass', battle: 'wood', hp: 2, carry: 'hand', f: 22, zeta: 0.35, box: false };

  /* ---- sums ------------------------------------------------------------------------------------------------------------ */

                     
  const dot = (a    , b    ) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a    , b    )     => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const sub = (a    , b    )     => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const add = (a    , b    )     => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mul = (a    , k        )     => [a[0] * k, a[1] * k, a[2] * k];
  const len = (a    ) => sqrt(dot(a, a));
  const unit = (a    )     => mul(a, 1 / (len(a) || 1));
  /* one turn after another (b first), the turn that takes one direction to another, and a turn about up */
  const turn = (a          , b          ) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
    a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
  function turnTo(u    , v    )           {
    const c = dot(u, v);
    if (c < -0.999999) { const h = unit(cross(u, abs(u[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])); return [0, h[0], h[1], h[2]]; }
    const w = sqrt((1 + c) / 2), x = cross(u, v);
    return [w, x[0] / (2 * w), x[1] / (2 * w), x[2] / (2 * w)];
  }
  const about = (a        ) => [DM.cos(a / 2), 0, 0, DM.sin(a / 2)];
  /* rows of a turn to a quaternion */
  function turnOf(R            )           {
    const t = R[0][0] + R[1][1] + R[2][2];
    if (t > 0) { const s = sqrt(t + 1) * 2; return [s / 4, (R[2][1] - R[1][2]) / s, (R[0][2] - R[2][0]) / s, (R[1][0] - R[0][1]) / s]; }
    const i = R[0][0] > R[1][1] && R[0][0] > R[2][2] ? 0 : R[1][1] > R[2][2] ? 1 : 2, j = (i + 1) % 3, k = (i + 2) % 3;
    const s = sqrt(Math.max(1e-12, 1 + R[i][i] - R[j][j] - R[k][k])) * 2, q = [0, 0, 0, 0];
    q[0] = (R[k][j] - R[j][k]) / s; q[1 + i] = s / 4; q[1 + j] = (R[j][i] + R[i][j]) / s; q[1 + k] = (R[k][i] + R[i][k]) / s;
    return q;
  }
  /* a number between 0 and 1 that is this one's own: from the battle's seed, a thing and a place in the count */
  function own(seed        , k        )         {
    let h = Math.imul((seed | 0) ^ 0x2f6b8d31, 0x9e3779b1) ^ Math.imul((k | 0) + 0x51ed270b, 0x85ebca6b);
    h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
  }
  const along = (F            , x        ) => {
    if (x <= F[0][0]) return F[0][1];
    for (let i = 1; i < F.length; i++) if (x <= F[i][0]) { const a = F[i - 1], b = F[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / Math.max(1e-12, b[0] - a[0]); }
    return F[F.length - 1][1];
  };

  /* The convex skin round a set of points: each flat of it with its outward way n, its distance d, and its corners in order seen
     from outside. (solids.ts skins its own solids so, about a metre across; these are blades a millimetre thick, so the points are
     brought to about one across first.) */
  function skin(V      )        {
    let far = 0;
    for (const v of V) far = Math.max(far, len(v));
    const U = V.map(v => mul(v, 1 / far)), n = U.length, out        = [], eps = 1e-7;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      let N = cross(sub(U[j], U[i]), sub(U[k], U[i]));
      const l = len(N);
      if (l < 1e-9) continue;
      N = mul(N, 1 / l);
      let d = dot(N, U[i]), pos = 0, neg = 0;
      for (let q = 0; q < n && !(pos && neg); q++) { const e = dot(N, U[q]) - d; if (e > eps) pos++; else if (e < -eps) neg++; }
      if (pos && neg) continue;
      if (pos) { N = mul(N, -1); d = -d; }
      if (out.some(f => dot(f.n, N) > 1 - 1e-10 && abs(f.e - d) < 1e-6)) continue;
      const on           = [];
      for (let q = 0; q < n; q++) if (abs(dot(N, U[q]) - d) < 1e-6) on.push(q);
      const c = mul(on.reduce((a, q) => add(a, U[q]), [0, 0, 0]), 1 / on.length), e1 = unit(sub(U[on[0]], c)), e2 = cross(N, e1);
      const at = (q        ) => DM.atan2(dot(sub(U[q], c), e2), dot(sub(U[q], c), e1));
      on.sort((a, b) => at(a) - at(b));
      out.push({ n: N, e: d, d: d * far, idx: on });
    }
    return out;
  }
  const fans = (V      , F       ) => { const T         = []; for (const f of F) for (let q = 1; q + 1 < f.idx.length; q++) T.push([V[f.idx[0]], V[f.idx[q]], V[f.idx[q + 1]]]); return T; };
  const planes = (F       ) => F.map(f => [f.n[0], f.n[1], f.n[2], f.d]);

  /* What things.ts asks of a body (o.body), from its mass, its turning weights, where it touches and its shape */
  function bodyOf(m        , I          , pts      , geo     )      {
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], flat           = [];
    let R = 0;
    for (const p of pts) { R = Math.max(R, len(p)); for (let i = 0; i < 3; i++) { flat.push(p[i]); lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); } }
    if (!geo.R) geo.R = R;
    return { m, I, pts: flat, box: [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2, (hi[0] + lo[0]) / 2, (hi[1] + lo[1]) / 2, (hi[2] + lo[2]) / 2],
      ext: [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]], cz: -lo[2], geo };
  }

  /* ---- the bottle -------------------------------------------------------------------------------------------------------- */

  const DX = 0.00025;
  let GLASS      = null;
  /* Its glass, a quarter of a millimetre at a time: how wide outside (ro) and inside (ri), how thick across the wall (tk). */
  function glass()      {
    if (GLASS) return GLASS;
    const B = PM.bottle, F = B.fine.map((p          ) => [p[0] / 1000, p[1] / 1000]), L = F[F.length - 1][0], N = Math.round(L / DX);
    const ro = new Float64Array(N), ri = new Float64Array(N), tk = new Float64Array(N);
    const fill = (w        )         => {
      let V = 0;
      for (let i = 0; i < N; i++) {
        const x = (i + 0.5) * DX, r = along(F, x), s = (along(F, x + DX) - along(F, x - DX)) / (2 * DX);
        /* the wall, thicker round the heel and up the neck; then the lip's ring, out to the crown and in to the bore */
        const t = w * (x < 0.012 ? 1.9 - 0.9 * x / 0.012 : x < 0.126 ? 1 : 1 + 0.25 * Math.min(1, (x - 0.126) / 0.04));
        let q = x < B.foot ? 0 : Math.max(0, r - t * sqrt(1 + s * s));
        if (x > 0.203) q = Math.min(q, B.bore + Math.max(0, 0.211 - x) * 0.45);
        ro[i] = r; ri[i] = q; tk[i] = x < B.foot ? B.foot : r - q > t * 1.05 ? r - q : t; V += PI * (r * r - q * q) * DX;
      }
      return V * PM.glass.rho;
    };
    let a = 0.0005, b = 0.006;
    for (let i = 0; i < 60; i++) { const w = (a + b) / 2; if (fill(w) > B.m) b = w; else a = w; }
    const w = (a + b) / 2;
    fill(w);
    GLASS = { F, L, N, ro, ri, tk, w, touch: B.touch.map((p          ) => [p[0] / 1000, p[1] / 1000]) };
    return GLASS;
  }
  /* the glass between two cuts across it: its mass, where its middle is from the foot, its turning weight along and across */
  function between(xa        , xb        )      {
    const Q = glass(), rho = PM.glass.rho, i0 = Math.max(0, Math.round(xa / DX)), i1 = Math.min(Q.N, Math.round(xb / DX));
    let m = 0, mx = 0, Ia = 0, J = 0;
    for (let i = i0; i < i1; i++) {
      const x = (i + 0.5) * DX, o2 = Q.ro[i] * Q.ro[i], n2 = Q.ri[i] * Q.ri[i], dm = rho * PI * (o2 - n2) * DX, q = rho * PI * (o2 * o2 - n2 * n2) * DX;
      m += dm; mx += dm * x; Ia += q / 2; J += q / 4 + dm * x * x;
    }
    const c = mx / m;
    return { m, c, Ia, Ix: J - m * c * c };
  }
  PM.glassBetween = between;
  /* the outside and the inside at x from the foot: what the drawing turns (gl-things.ts) */
  PM.glassAt = function (x        )      {
    const Q = glass(), i = clamp(Math.floor(x / DX), 0, Q.N - 1);
    return { ro: Q.ro[i], ri: Q.ri[i], t: Q.tk[i] };
  };
  /* rings of points round an axis: [x, r, n] each, every other ring turned half a step so that it lies on more than two */
  const ringsOf = (L            , c        )       => {
    const out       = [];
    L.forEach((g, i) => { for (let k = 0; k < g[2]; k++) { const a = (k + (i % 2) * 0.5) / g[2] * 2 * PI; out.push([g[0] - c, g[1] * DM.cos(a), g[1] * DM.sin(a)]); } });
    return out;
  };
  /* a turned piece of the bottle, from xa to xb of it: all of it, its neck or its foot */
  function turned(xa        , xb        , name        , extra      )      {
    const Q = glass(), W = between(xa, xb), B = PM.bottle;
    const F             = [];
    if (xa > 0) F.push([xa, along(Q.touch, xa)]);
    for (const p of Q.touch) if (p[0] >= xa && p[0] <= xb && !(xa > 0 && p[0] - xa < 0.002) && !(xb < Q.L && xb - p[0] < 0.002)) F.push(p);
    if (xb < Q.L) F.push([xb, along(Q.touch, xb)]);
    const R             = [];
    if (xa > 0) R.push([xa, along(Q.touch, xa), 6]);
    for (const g of B.rings) if (g[0] / 1000 >= xa && g[0] / 1000 <= xb) R.push([g[0] / 1000, g[1] / 1000, g[2]]);
    if (xb < Q.L) R.push([xb, along(Q.touch, xb), 8]);
    let far = 0;
    const prof = F.map(p => { const q = [p[0] - W.c, p[1]]; far = Math.max(far, sqrt(q[0] * q[0] + q[1] * q[1])); return q; });
    const G = bodyOf(W.m, [W.Ia, W.Ix, W.Ix], ringsOf(R, W.c), Object.assign({ kind: 'round', prof, R: far, name, from: xa, to: xb, mid: W.c }, extra || {}));
    /* its box by its widest, not by where its points happen to be */
    const wide = Math.max(...F.map(p => p[1]));
    G.box = [(F[F.length - 1][0] - F[0][0]) / 2, wide, wide, (F[F.length - 1][0] + F[0][0]) / 2 - W.c, 0, 0]; G.ext = [F[F.length - 1][0] - F[0][0], 2 * wide, 2 * wide]; G.cz = wide;
    return G;
  }

  /* ---- the knife and the hatchet ----------------------------------------------------------------------------------------- */

  /* A knife's or an axe's body from its convex pieces (x from its butt, y toward its back, z its thin way), each of its own mass:
     { V its corners, m, at (points it touches with) }. Its own axes are the ones it spins about without wobbling: the knife's lie
     within a degree or so of along and across it, the hatchet's a little more, its head being all to one side. to() takes a place
     of the drawing board to them. */
  function bodyOfPieces(L       , geo     )      {
    const tris         = [], pieces               = [], pts       = [];
    let m = 0;
    const c = [0, 0, 0], M        = [];
    for (const q of L) {
      const F = skin(q.V), T = fans(q.V, F), W = SO.massOfSurface(T, 1);
      q.F = F; q.T = T; q.W = W;
      const k = q.m / W.m;
      m += q.m; for (let i = 0; i < 3; i++) c[i] += q.m * W.c[i];
      M.push({ m: q.m, c: W.c, J: W.J.map((r          ) => r.map(e => e * k)), rho: k });
    }
    for (let i = 0; i < 3; i++) c[i] /= m;
    const J = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (const q of M) { const d = sub(q.c, c), dd = dot(d, d); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) J[i][j] += q.J[i][j] + q.m * ((i === j ? dd : 0) - d[i] * d[j]); }
    const PR = SO.principal(J), Q = PR.Q, way = (d    )     => [Q[0][0] * d[0] + Q[1][0] * d[1] + Q[2][0] * d[2], Q[0][1] * d[0] + Q[1][1] * d[1] + Q[2][1] * d[2], Q[0][2] * d[0] + Q[1][2] * d[1] + Q[2][2] * d[2]], to = (p    ) => way(sub(p, c));
    for (const q of L) {
      for (const t of q.T) tris.push(t.map(to));
      pieces.push(planes(q.F).map(pl => { const n = way(pl); return [n[0], n[1], n[2], pl[3] - dot(pl, c)]; }));
      for (const p of q.at) pts.push(to(p));
    }
    const B = bodyOf(m, PR.I, pts, Object.assign({ kind: 'poly', tris, pieces, mid: c, Q }, geo));
    B.to = to; B.way = way; B.parts = M.map(q => ({ m: q.m, rho: q.rho, at: q.c[0] }));
    return B;
  }
  /* an oval handle in rings along x: [x, how wide of the oval], eight sides to a ring, a flat to each side of it (it lies on one) */
  const rod = (oval          , L            )       => {
    const V       = [];
    for (const g of L) for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * 2 * PI; V.push([g[0], oval[0] * g[1] * 1.0824 * DM.cos(a), oval[1] * g[1] * 1.0824 * DM.sin(a)]); }
    return V;
  };
  const block = (x0        , x1        , y        , z        )       => { const V       = []; for (const a of [x0, x1]) for (const b of [-y, y]) for (const c of [-z, z]) V.push([a, b, c]); return V; };

  /* The knife's outline: the melee's own (melee-figure.ts bladeOf), x from the blade's root, its edge and its back in y */
  function outline(G     )      {
    const sh = G.shape, bl = G.point.blade, w0 = sh.w0, w1 = sh.w1, yt = w1 * (0.5 - sh.drop), He = yt + w1 / 2;
    const Lb = Math.max(1.2 * He, Math.min(0.7 * bl, Math.max(sh.belly * bl, 1.5 * He))), Lc = sh.clip * bl, xe = bl - Lb, xc = bl - Lc, Re = (Lb * Lb + He * He) / (2 * He);
    const w = (x        ) => w0 + (w1 - w0) * x / bl;
    return {
      bl, w1, xe, xc, thick: G.point.thick,
      edge: (x        ) => x <= xe ? -w(x) / 2 : -w1 / 2 + Re - sqrt(Math.max(0, Re * Re - (x - xe) * (x - xe))),
      back: (x        ) => x <= xc ? w(x) / 2 : w1 / 2 + (yt - w1 / 2) * (x - xc) / Lc,
      /* how thick it is above its grind, thinner toward the point; and the line the grind begins at: half way up, and rising to
         meet the back at the point as the belly does */
      th: (x        ) => G.point.thick * (1 - 0.4 * x / bl),
      grind: (x        ) => { const e = x <= xe ? 0 : (x - xe) / Lb; return w1 * (PM.knife.ground - 0.5) + (yt - w1 * (PM.knife.ground - 0.5)) * e * e; },
    };
  }
  PM.outline = outline;
  let KNIFE      = null, HATCHET      = null;
  function knifeBody()      {
    if (KNIFE) return KNIFE;
    const N = PM.knife, ob = S.meleeObjects && S.meleeObjects[N.key], G = ob && ob.phys;
    if (!G || !G.shape || !G.point || !G.edge) return null;
    const O = outline(G), x0 = N.root, bl = O.bl, edge       = [], back       = [];
    for (const x of [0, 0.35 * O.xe, 0.7 * O.xe, O.xe, O.xe + 0.35 * (bl - O.xe), O.xe + 0.6 * (bl - O.xe), O.xe + 0.82 * (bl - O.xe), bl]) edge.push([x0 + x, O.edge(x), 0]);
    for (const x of [0, O.xc, bl]) back.push([x0 + x, O.back(x), 0]);
    /* its edge, the line its grind begins at, and its back */
    const V       = [];
    for (const p of edge) for (const s of [-1, 1]) V.push([p[0], p[1], s * N.land]);
    for (const x of [0, 0.62 * bl, 0.8 * bl]) for (const s of [-1, 1]) V.push([x0 + x, O.grind(x), s * O.th(x) / 2]);
    for (const p of back.slice(0, 2)) for (const s of [-1, 1]) V.push([p[0], p[1], s * O.th(p[0] - x0) / 2]);
    const w = N.swell, cut = N.cap, at = (x        ) => x < N.handle / 2 ? w[0] + (w[1] - w[0]) * x / (N.handle / 2) : w[1] + (w[2] - w[1]) * (x - N.handle / 2) / (N.handle / 2);
    const Cp = rod(N.oval, [[0, 0.94 * at(0)], [0.0025, at(0.0025)], [cut, at(cut)]]), H = rod(N.oval, [[cut, at(cut)], [N.handle / 2, w[1]], [N.handle, w[2]]]);
    const g = N.guard, gx = N.handle + 0.0005, D = block(gx, gx + g[0], g[1] / 2, g[2] / 2);
    /* the cap's steel and the guard's are weighed; the grip's weight and the blade's are the two that make the melee's knife of it */
    const vol = (W      ) => SO.massOfSurface(fans(W, skin(W)), 1), vc = vol(Cp), mc = vc.V * 7850, mg = g[0] * g[1] * g[2] * 7850, ch = vol(H).c[0], cb = vol(V).c[0];
    const rest = G.m - mg - mc, mom = G.m * (G.grip + G.pob) - mg * (gx + g[0] / 2) - mc * vc.c[0], mb = (mom - rest * ch) / (cb - ch);
    const B = bodyOfPieces([
      { V: Cp, m: mc, at: Cp.slice(0, 8) },
      { V: H, m: rest - mb, at: H.slice(8, 16) },
      { V: D, m: mg, at: D },
      { V, m: mb, at: edge.filter((_p, i) => i !== 1).concat(V.slice(-4)) },
    ], { name: 'knife' }), to = B.to;
    B.hilt = { a: to([cut, 0, 0]), b: to([N.handle - 0.006, 0, 0]), r: (N.oval[0] + N.oval[1]) / 2 };
    B.blade = { a: to(edge[0]), b: to(edge[edge.length - 1]), e: B.way([0, -1, 0]), line: edge.map(to), back: back.map(to), key: N.key, sharp: G.edge.sharp, angle: G.edge.angle, thick: G.point.thick, len: bl, tip: true };
    return (KNIFE = B);
  }
  /* The hatchet: one forging, a grip of leather on its haft, its bit facing the way a knife's edge does */
  function hatchetBody()      {
    if (HATCHET) return HATCHET;
    const N = PM.hatchet, ob = S.meleeObjects && S.meleeObjects[N.key], G = ob && ob.phys;
    if (!G || !G.edge) return null;
    const s = N.swell, H = rod(N.oval, [[0, s[0]], [0.14, s[1]], [N.headAt - N.headL / 2 + 0.004, s[2]]]);
    /* the bit out from the haft by what makes the head balance where the melee's does; its edge a shallow bow */
    const hx = N.headAt, hl = N.headL / 2, ht = N.headT / 2, el = G.edge.len / 2, out = 0.088, bow = G.edge.curve, edge       = [];
    for (const q of [-1, -0.5, 0, 0.5, 1]) edge.push([hx - 0.004 + q * el, -(out - bow * q * q), 0]);
    const V       = [];
    for (const x of [hx - hl, hx + hl]) for (const z of [-ht, ht]) { V.push([x, N.poll, z * 0.9]); V.push([x, 0, z]); }
    for (const p of edge) for (const z of [-1, 1]) V.push([p[0], p[1], z * N.land]);
    const ch = SO.massOfSurface(fans(H, skin(H)), 1).c[0], cv = SO.massOfSurface(fans(V, skin(V)), 1).c[0];
    const mid = G.grip + G.pob, mv = G.m * (mid - ch) / (cv - ch);
    const B = bodyOfPieces([
      { V: H, m: G.m - mv, at: H.slice(0, 16) },
      { V, m: mv, at: V.slice(0, 8).concat(edge) },
    ], { name: 'hatchet' }), to = B.to;
    B.hilt = { a: to([0.012, 0, 0]), b: to([0.24, 0, 0]), r: (N.oval[0] + N.oval[1]) / 2 };
    B.blade = { a: to(edge[0]), b: to(edge[4]), e: B.way([0, -1, 0]), line: edge.map(to), back: [], key: N.key, sharp: G.edge.sharp, angle: G.edge.angle, thick: N.headT, len: G.edge.len, tip: false };
    return (HATCHET = B);
  }
  PM.bodies = { bottle: () => turned(0, glass().L, 'bottle'), knife: knifeBody, hatchet: hatchetBody };

  /* ---- how each lies ------------------------------------------------------------------------------------------------------ */

  /* The flat it would lie on: of the skin round its points, the one with its middle lowest over it, and inside it.
     -> { n (the way down when it lies so, in its own axes), h (how high its middle is) } */
  const RESTS = new Map             ();
  function restOf(t     )      {
    const g = t.geo;
    if (!g || g.kind === 'ball') return { n: [0, 0, -1], h: t.ball || t.cz };
    const key = g.kind + ':' + g.name + ':' + Math.round(1e6 * (g.R || t.rad)) + ':' + t.n;
    let r = RESTS.get(key);
    if (r) return r;
    const V       = [];
    for (let i = 0; i < t.n; i++) V.push([t.pts[3 * i], t.pts[3 * i + 1], t.pts[3 * i + 2]]);
    let best      = null;
    for (const f of skin(V)) {
      const q = mul(f.n, f.d);
      let in0 = Infinity;
      for (let i = 0; i < f.idx.length; i++) { const a = V[f.idx[i]], b = V[f.idx[(i + 1) % f.idx.length]], e = cross(sub(b, a), f.n); in0 = Math.min(in0, dot(sub(a, q), e) / (len(e) || 1)); }
      if (!(in0 > 0.004 * t.rad)) continue;
      if (!best || f.d < best.h - 1e-6 || f.d < best.h + 1e-6 && f.n[2] < best.n[2]) best = { n: f.n, h: f.d };
    }
    r = best || { n: [0, 0, -1], h: t.cz };
    RESTS.set(key, r);
    return r;
  }
  /* a bottle on its foot: its own x up */
  const standing = (t     ) => ({ n: [-1, 0, 0], h: t.geo.mid });
  /* its place and its lie, set, with what the contacts and the drawing keep of both */
  function put(t     , x        , y        , z        , q          )       {
    t.qw = q[0]; t.qx = q[1]; t.qy = q[2]; t.qz = q[3]; t.px = x; t.py = y; t.pz = z;
    t.vx = t.vy = t.vz = t.wx = t.wy = t.wz = 0; t.gpx = NaN;
    A.matrix(t);
    for (let i = 0; i < t.n; i++) { const p = A.world(t, i); t.last[3 * i] = p[0]; t.last[3 * i + 1] = p[1]; t.last[3 * i + 2] = p[2]; t.ah[i] = 0; }
    const d = t.dp; d[0] = x; d[1] = y; d[2] = z; d[3] = q[0]; d[4] = q[1]; d[5] = q[2]; d[6] = q[3];
  }
  /* the top of what stands under a place: the highest loose box at rest and level there (a table, a crate), or null */
  function topAt(sim     , x        , y        )                {
    let z                = null;
    for (const q of sim.things || []) {
      if (!q.asleep || !q.box || q.geo || !(q.R[8] > 0.995)) continue;
      const dx = x - q.px, dy = y - q.py, R = q.R, B = q.box, top = q.pz + B[5] + B[2];
      if (abs(R[0] * dx + R[3] * dy - B[3]) < B[0] - 0.01 && abs(R[1] * dx + R[4] * dy - B[4]) < B[1] - 0.01 && (z == null || top > z)) z = top;
    }
    return z;
  }
  /* put down as it rests: on what stands there, to settle on it, or on the ground, asleep on the ground's own slope */
  function setDown(sim     , t     , at     , rest     )       {
    const on = topAt(sim, at.x, at.y);
    if (on != null) { put(t, at.x, at.y, on + rest.h, turn(about(at.yaw || 0), turnTo(rest.n, [0, 0, -1]))); return; }
    const e = 0.15, zz = (x        , y        ) => sim.heightAt ? sim.heightAt(x, y) : 0, z0 = zz(at.x, at.y);
    const n = unit([-(zz(at.x + e, at.y) - zz(at.x - e, at.y)) / (2 * e), -(zz(at.x, at.y + e) - zz(at.x, at.y - e)) / (2 * e), 1]);
    put(t, at.x + n[0] * rest.h, at.y + n[1] * rest.h, z0 + n[2] * rest.h + 0.0003, turn(turnTo([0, 0, 1], n), turn(about(at.yaw || 0), turnTo(rest.n, [0, 0, -1]))));
    /* on ground too steep for it, it is let go where it is */
    if (sqrt(1 - n[2] * n[2]) / n[2] < (TH.gripOf(t).earth || 0.5) * 0.5) A.sleep(sim, t);
  }

  /* ---- making them -------------------------------------------------------------------------------------------------------- */

  const colour = (o     , d               ) => o.col !== undefined ? o.col : d;
  const MAKE                                                     = {
    ball: (sim, at, o) => sim.thingAdd('ball', at, { body: SO.ballBody(PM.ball.r, PM.ball.m, PM.ball.k), mat: 'hide', col: colour(o, PM.ball.col), roll: PM.ball.roll, label: o.label || 'Juggling ball' }),
    cube: (sim, at, o) => { const c = PM.cube, a = c.edge; return sim.solidAdd('cube', at, { size: a * sqrt(3) / 2, mat: 'wood', density: c.m / (a * a * a), col: colour(o, c.col), label: o.label || 'Cube' }); },
    tetra: (sim, at, o) => { const c = PM.tetra, a = c.edge; return sim.solidAdd('tetra', at, { size: a * sqrt(6) / 4, mat: 'wood', density: c.m * 6 * sqrt(2) / (a * a * a), col: colour(o, c.col), label: o.label || 'Tetrahedron' }); },
    bottle: (sim, at, o) => {
      const B = turned(0, glass().L, 'bottle'), t = sim.thingAdd('bottle', at, { body: B, mat: 'glass', col: colour(o, null), label: o.label || 'Beer bottle' });
      if (!t) return null;
      const h = PM.bottle.hilt, c = B.geo.mid;
      t.hilt = { a: [h[0] - c, 0, 0], b: [h[1] - c, 0, 0], r: (along(glass().touch, h[0]) + along(glass().touch, h[1])) / 2 };
      const g = { t, v: new Float64Array(6), p0: new Float64Array(12), was: new Int8Array(t.n), near: [], hit: null };
      keep(g.v, t); pose(g.p0, t);
      (sim.glassware || (sim.glassware = [])).push(g);
      return t;
    },
    knife: (sim, at, o) => sharp(sim, 'knife', knifeBody(), at, o, 'Combat knife'),
    hatchet: (sim, at, o) => sharp(sim, 'hatchet', hatchetBody(), at, o, 'Hatchet'),
  };
  function sharp(sim     , kind        , B     , at     , o     , label        )      {
    const t = B && sim.thingAdd(kind, at, { body: B, mat: 'steel', col: colour(o, null), label: o.label || label });
    if (t) { t.hilt = B.hilt; t.blade = B.blade; }
    return t || null;
  }
  P.propAdd = function (           what        , at     , o      )      {
    const M = Object.keys(MAKE).includes(what) ? MAKE[what] : null;
    if (!PM.on || !M || !at) return null;
    o = o || {};
    const as = at.z != null || at.pitch || at.roll || at.vx || at.vy || at.vz || at.wx || at.wy || at.wz || o.awake;
    const t = M(this, as ? at : { x: at.x, y: at.y, z: (this.heightAt ? this.heightAt(at.x, at.y) : 0) + 1 }, o);
    if (!t) return null;
    if (!as) setDown(this, t, at, what === 'bottle' && !o.lying ? standing(t) : restOf(t));
    PM.stats.made++;
    return t;
  };

  /* ---- the table ---------------------------------------------------------------------------------------------------------- */

  /* What lies on each, seen by the man at it: how far to his right of the table's middle, how far in from his edge (m), and how it
     is turned from pointing away from him (radians). The front row is 14 to 17 cm in: within reach with his elbow still bent. */
  const D = 0.35, KN = 0.172;
  const SETS                        = {
    juggle: [['ball', -0.2, 0.14, 0], ['cube', 0, 0.14, 0.3], ['tetra', 0.2, 0.14, 0.5]],
    solids: [['s:tetra', -0.4, 0.14, 0.4], ['s:cube', -0.2, 0.14, 0.3], ['s:octa', 0, 0.14, 0.2], ['s:dodeca', 0.2, 0.14, 0.1], ['s:icosa', 0.4, 0.14, 0], ['s:ssd', -0.11, D, 0.2], ['s:gsd', 0.11, D, 0.5]],
    bottles: [['bottle', -0.2, 0.15, 0], ['bottle', 0, 0.15, 0], ['bottle', 0.2, 0.15, 0]],
    knives: [['knife', -0.2, KN, 0.06], ['knife', 0, KN, -0.04], ['knife', 0.2, KN, 0.03]],
    mixed: [['ball', -0.44, 0.14, 0], ['cube', -0.25, 0.14, 0.3], ['tetra', -0.04, 0.14, 0.5], ['bottle', 0.17, 0.15, 0], ['knife', 0.38, KN, 0.05]],
  };
  PM.sets = SETS;
  /* Somewhere level and clear for four legs: the place asked for if it will do (the ground under its corners within 2 cm of flat and
     level over its length, nothing standing there), else the nearest that will within 3 m, else the best there is. On a slope a bottle
     stands to 13 degrees, and a ball rolls off. */
  function levelNear(sim     , x        , y        )           {
    if (!sim.heightAt) return [x, y];
    const off = (px        , py        ) => { let lo = Infinity, hi = -Infinity; for (const d of [[0, 0], [0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6], [0.45, 0.45], [-0.45, 0.45], [0.45, -0.45], [-0.45, -0.45]]) { const z = sim.heightAt(px + d[0], py + d[1]); lo = Math.min(lo, z); hi = Math.max(hi, z); } return hi - lo; };
    const shut = (px        , py        ) => sim.blocked && sim.blocked(px, py, 0.8, true) ? 1 : 0;   // (as bad as a metre of slope)
    let best = [x, y], worst = off(x, y) + shut(x, y);
    for (let r = 0.5; r <= 3 && worst > 0.02; r += 0.5) for (let k = 0; k < 12; k++) {
      const px = x + r * DM.cos(k * PI / 6), py = y + r * DM.sin(k * PI / 6), e = off(px, py);
      if (e < worst - 1e-6 && !shut(px, py)) { best = [px, py]; worst = e; }
    }
    return best;
  }
  P.propTable = function (           at     , set         , o      )      {
    if (!PM.on || !at) return null;
    o = o || {};
    const L = SETS[set || 'juggle'];
    if (!Array.isArray(L)) return null;
    const up = at.z != null, xy = o.exact || up ? [at.x, at.y] : levelNear(this, at.x, at.y), tab = this.thingAdd('table', up ? { x: xy[0], y: xy[1], z: at.z, yaw: at.yaw || 0 } : { x: xy[0], y: xy[1], yaw: at.yaw || 0 });
    if (!tab) return null;
    const side = o.side < 0 ? -1 : 1, top = tab.box[5] + tab.box[2], half = tab.box[1], R = tab.R, qt = [tab.qw, tab.qx, tab.qy, tab.qz], things        = [];
    /* a place on it, from its own axes to the world */
    const of = (x        , y        , z        ) => [tab.px + R[0] * x + R[1] * y + R[2] * z, tab.py + R[3] * x + R[4] * y + R[5] * z, tab.pz + R[6] * x + R[7] * y + R[8] * z];
    for (const s of L) {
      const hi = { x: tab.px, y: tab.py, z: tab.pz + 2 }, solid = s[0].slice(0, 2) === 's:' ? s[0].slice(2) : null;
      const t = solid ? this.solidAdd(solid, hi, { size: PM.solids[solid], mat: 'wood' }) : this.propAdd(s[0], hi, {});
      if (!t) continue;
      const r = t.kind === 'bottle' ? standing(t) : restOf(t), p = of(side * s[1], side * (half - s[2]), top + r.h);
      /* away from him is the table's own -y (side 1) or +y; a bottle's label (its own +z) is turned to face him */
      put(t, p[0], p[1], p[2], turn(qt, turn(about(-side * PI / 2 + s[3]), turnTo(r.n, [0, 0, -1]))));
      things.push(t);
    }
    PM.stats.tables++;
    /* (he stands so that what is on it is half a metre before him: nearer, and he must hang his head to see it, 72 degrees down, the most a neck goes) */
    const m = of(0, side * (half + 0.36), 0);
    return { table: tab, things, stand: { x: m[0], y: m[1], angle: DM.atan2(-side * R[4], -side * R[1]) } };
  };

  /* ---- glass: does it break? ---------------------------------------------------------------------------------------------- */

  const wallK = (t        , R        ) => PM.glass.k * PM.glass.E * DM.pow(t, 2.5) / DM.pow(R, 1.5);
  /* how sharply a push on a patch c wide bends a wall of thickness t and radius R (the K of the header) */
  function bears(c        , t        , R        )         {
    const l = sqrt(R * t);
    return Math.max(c < l ? 1 + 1.22 * DM.ln(l / c) : l / c, PM.glass.hinge * Math.min(1, R / 2 / c));
  }
  /* A blow on a bottle x from its foot, at v (m/s), with m behind it (kg), on a stuff: { H } alone, or { H, k } where what is struck
     has a stiffness of its own (a man; another bottle). -> { F (N), k (N/m), c (m), over (1: just breaks), E0 (J the wall holds at
     breaking), breaks } */
  PM.blow = function (x        , v        , m        , on     )      {
    const Q = glass(), N = PM.glass, i = clamp(Math.floor(x / DX), 0, Q.N - 1), t = Q.tk[i], R = Math.max(0.006, Q.ro[i]);
    const k0 = wallK(t, R), ks = on.k || 2 * PI * R * on.H, k = 1 / (1 / k0 + 1 / ks), F = v * sqrt(k * m);
    const c = Math.max(N.cMin, sqrt(F / (PI * on.H)));
    /* the bench blow on the body wall, as a load, and this place's share of it by its thickness (stress goes as F / t^2) */
    const Rw = 0.0305 - Q.w / 2, S0 = sqrt(2 * N.E0 * wallK(Q.w, Rw)) * bears(N.c0, Q.w, Rw) * (t / Q.w) * (t / Q.w), K = bears(c, t, R), over = F * K / S0;
    return { F, k, c, K, over, breaks: over > 1, E0: (F / Math.max(1e-9, over)) ** 2 / (2 * k) };
  };
  /* the ground under it today, as a stuff */
  function groundStuff(sim     , t     )      {
    const H = PM.glass.H, st = sim.groundState ? sim.groundState() : null, s = t.gsurf;
    if (s !== 'road' && st && st.snow > 0.02) return { what: 'snow', H: H.snow };
    if (s === 'earth') return st && st.frozen ? { what: 'earth', H: H.frozen } : { what: 'earth', H: st && st.wet > 0.6 ? H.wet : H.earth };
    return { what: s, H: H[s] || H.earth };
  }
  function stuffOf(what        )      { return { what, H: PM.glass.H[what] || PM.glass.H.stone }; }
  const SURF                         = { wood: 'wood', timber: 'wood', plank: 'wood', boards: 'wood', steel: 'steel', metal: 'steel', iron: 'steel', armour: 'steel', tin: 'steel', sand: 'bag', earth: 'earth', soil: 'earth', turf: 'earth' };
  /* A man as things.ts has him to what strikes him: a rod, upright or along him when he is down (its capsuleOf). */
  function rodOf(sim     , u     )      {
    const g = (sim.heightAt ? sim.heightAt(u.x, u.y) : 0) + (u.z || 0), b = sim.bodyOf ? sim.bodyOf(u) : null, H = b && b.stature ? b.stature : 1.75;
    const ph = u._ph != null ? u._ph : u.posture === 'prone' ? 0.12 : u.posture === 'crouch' ? 0.55 : 1, lying = ph < 0.3 || !!u.dead || !!u.incapacitated, tall = H * Math.max(0.5, ph);
    const a = u.angle || 0, c = DM.cos(a) * H * 0.45, s = DM.sin(a) * H * 0.45;
    return { a: lying ? [u.x - c, u.y - s, g + 0.14] : [u.x, u.y, g + 0.12], b: lying ? [u.x + c, u.y + s, g + 0.14] : [u.x, u.y, g + tall * 0.95], r: lying ? TH.strike.rProne : TH.strike.r, lying, tall, g };
  }
  /* from the rod's line to a place of the world */
  const offRod = (M     , p    )     => { const e = sub(M.b, M.a); return sub(p, add(M.a, mul(e, clamp(dot(sub(p, M.a), e) / dot(e, e), 0, 1)))); };
  /* What he is at a place p of him (the world's; n the way out of him there): the melee's own stiffness for his head, his trunk and his
     limbs, and what he wears over it. A helmet's shell (helmets.ts: where it covers him) and a plate are hard, whatever gives behind
     them; the shell is 8 mm of aramid on a 115 mm curve, 18 GPa, so a stiffness of its own of 3.2 MN/m, and weighs what it weighs
     (its pads give too slowly to be felt). */
  function manStuff(sim     , u     , M     , p    , n    )      {
    const f = (p[2] - M.g) / M.tall;
    const C = S.meleeModel && S.meleeModel.contact || {}, H = PM.glass.H, R = 0.0305, part = M.lying ? 'trunk' : f > 0.86 ? 'brain' : f > 0.45 ? 'trunk' : 'tibia';
    const HM = S.helmetModel, hel = part === 'brain' && HM && HM.on === true && S.helmetOf ? S.helmetOf(u, sim) : null;
    if (hel) {
      /* where on his head: round from his gaze, and up from its middle, 7% of his height under his crown */
      const a = DM.atan2(n[1], n[0]) - (u.angle || 0);
      if (HM.covers(hel, [0.1 * DM.cos(a), -0.1 * DM.sin(a), p[2] - M.g - 0.93 * M.tall])) return { what: 'helmet', H: H.hard, k: 3.2e6, im: 1 / (hel.kg || 1.4) };
    }
    const kh = C.kHead ? (C.kHead[0] + C.kHead[1]) / 2 : 3e6, ks = C.kScalp || 1e6, k = part === 'brain' ? 1 / (1 / kh + 1 / ks) : part === 'trunk' ? C.kTrunk || 2e5 : C.kLimb || 1e6;
    const cover = sim.coverAt ? sim.coverAt(u, part) : null, hard = cover === 'plate' || cover === 'harness' || cover === 'helm' || cover === 'coatofplates' || !!u.mech;
    /* (his head, a limb or his trunk is what stands behind the place: 5 kg is a head's, and a bottle feels no more: EST) */
    return hard ? { what: 'man', H: H.hard, k: 1e6, im: 0.2 } : { what: 'man', H: k / (2 * PI * R), k, im: 0.2 };
  }

  /* own axes to the world and back, for a direction */
  const outw = (R                   , a    )     => [R[0] * a[0] + R[1] * a[1] + R[2] * a[2], R[3] * a[0] + R[4] * a[1] + R[5] * a[2], R[6] * a[0] + R[7] * a[1] + R[8] * a[2]];
  const inw = (R                   , b    )     => [R[0] * b[0] + R[3] * b[1] + R[6] * b[2], R[1] * b[0] + R[4] * b[1] + R[7] * b[2], R[2] * b[0] + R[5] * b[1] + R[8] * b[2]];
  /* how easily a thing gives at a place of its own along n (both own axes): 1 / the mass behind it there */
  const gives = (t     , a    , n    )         => { const c = cross(a, n); return 1 / t.m + c[0] * c[0] / t.Ix + c[1] * c[1] / t.Iy + c[2] * c[2] / t.Iz; };
  const inv = (t     , p    , n    )         => gives(t, inw(t.R, [p[0] - t.px, p[1] - t.py, p[2] - t.pz]), inw(t.R, n));
  /* the speed of a place of its own (own axes), the world's, at the movement v (its velocity, then its turn in own axes) */
  const speedOf = (t     , v                   , a    )     => { const w = outw(t.R, cross([v[3], v[4], v[5]], a)); return [v[0] + w[0], v[1] + w[1], v[2] + w[2]]; };
  const keep = (v              , t     ) => { v[0] = t.vx; v[1] = t.vy; v[2] = t.vz; v[3] = t.wx; v[4] = t.wy; v[5] = t.wz; };
  const face = (R                   , f        )     => { const a = f >> 1, s = (f & 1) ? -1 : 1; return [R[a] * s, R[3 + a] * s, R[6 + a] * s]; };
  const pose = (a              , t     ) => { a[0] = t.px; a[1] = t.py; a[2] = t.pz; for (let i = 0; i < 9; i++) a[3 + i] = t.R[i]; };
  /* a place p of one thing's own, seen in another's own axes: the one as it lay at a, the other at b */
  const seen = (a                   , p    , b                   )     => {
    const x = a[0] + a[3] * p[0] + a[4] * p[1] + a[5] * p[2] - b[0], y = a[1] + a[6] * p[0] + a[7] * p[1] + a[8] * p[2] - b[1], z = a[2] + a[9] * p[0] + a[10] * p[1] + a[11] * p[2] - b[2];
    return [b[3] * x + b[6] * y + b[9] * z, b[4] * x + b[7] * y + b[10] * z, b[5] * x + b[8] * y + b[11] * z];
  };

  /* A blow at a (the bottle's own axes), n the way out of what is struck toward the bottle, v the bottle's speed there against it
     (both the world's): does the bottle go? If so what of it is kept for the step's end, when the pieces are made. */
  function blowOn(g     , a    , n    , v    , im        , on     , by     , was                   )       {
    const t = g.t, vn = -dot(v, n);
    if (!(vn > 0.5) || g.hit) return;
    PM.stats.blows++;
    const x = a[0] + t.geo.mid, m = 1 / (gives(t, a, inw(t.R, n)) + im), W = PM.blow(x, vn, m, on), p = outw(t.R, a);
    if (!W.breaks) return;
    g.hit = { p: [t.px + p[0], t.py + p[1], t.pz + p[2]], n: n.slice(), vn, m, x, W, what: on.what, by, v: Array.from(was), pose: [t.px, t.py, t.pz, t.qw, t.qx, t.qy, t.qz], R: Array.from(t.R) };
  }
  /* Of the places that met the same thing in a substep the soonest is the one it landed on; of those that met it together (tol: within half
     a millimetre's way, a bottle flat on its side) the one with the most of it behind it. Each: { k (when), a (its place on the bottle,
     own axes), n (the way out of what it met, the world's), ... } */
  function sooner(t     , best     , c     , tol        )      {
    if (!best || c.k < best.k - tol) return c;
    if (c.k > best.k + tol) return best;
    return gives(t, c.a, inw(t.R, c.n)) < gives(t, best.a, inw(t.R, best.n)) ? c : best;
  }
  /* point i of a bottle has just touched the ground, a wall or a hull: where, what, and how fast it came in */
  function touched(sim     , g     , i        )      {
    const t = g.t, k = t.ah[i], a = [t.pts[3 * i], t.pts[3 * i + 1], t.pts[3 * i + 2]], o = t.ao[i];
    let v = speedOf(t, g.v, a), n    , on     ;
    if (k === 1) { n = [t.gnx, t.gny, t.gnz]; on = groundStuff(sim, t); }
    else if (k === 2 && o) {
      const j = t.near.indexOf(o), b = j >= 0 ? t.near[j + 1] : null;
      n = b && t.fh[i] === o && t.ff[i] >= 0 ? face(A.axesOf(b), t.ff[i]) : unit(mul(v, -1)); on = stuffOf(SURF[o.material] || 'stone');
    } else if (k === 3 && o) { const H = A.hullOf(sim, o, sim._dt || 1 / 60); n = t.ff[i] >= 0 ? face(H.R, t.ff[i]) : unit(mul(v, -1)); v = sub(v, H.vel); on = stuffOf('steel'); }
    else return null;
    const p = outw(t.R, a);
    return { k: 0, a, n, v, on, by: k === 1 ? null : o, vn: -dot(v, n), h: dot(p, n) };
  }
  /* The points L of it that began to touch in one substep, by what they touched: the first of them in is the one now deepest for its
     speed (they are measured from the one that has only just come). */
  function landed(sim     , g     , L          )       {
    const C = L.map(i => touched(sim, g, i)).filter((c     ) => c && c.vn > 0.5);
    while (C.length && !g.hit) {
      const c0 = C[0], K = C.filter((c     ) => c.by === c0.by && dot(c.n, c0.n) > 0.9), top = Math.max(...K.map((c     ) => c.h));
      let best      = null;
      for (const c of K) { c.k = (c.h - top) / c.vn; best = sooner(g.t, best, c, 0.0005 / c.vn); C.splice(C.indexOf(c), 1); }
      blowOn(g, best.a, best.n, best.v, 0, best.on, best.by, g.v);
    }
  }

  /* TWO THINGS THAT MEET. A hand's throw goes 6 cm in a substep, as wide as a bottle is, so where one is found touching the other may
     be far inside it, or past it. What is asked is where a place of the one that went from a to b (both in the other's own axes, so
     that both things' movement is in it) first came to the other's surface, r off it: the way is gone along each time by how far off
     the surface still is, which steps over nothing however fast. -> the share of the way, or -1 */
  function meets(off                   , reach        , a    , b    , r        )         {
    const s = sub(b, a), L = len(s);
    if (!(L > 1e-6)) return -1;
    /* it passes by altogether (reach: how far from the middle of its axes the other goes) */
    if (reach < 1e3 && len(add(a, mul(s, clamp(-dot(a, s) / (L * L), 0, 1)))) > reach + r + 0.03) return -1;
    let k = 0;
    for (let i = 0; i < 60; i++) {
      const d = off(add(a, mul(s, k))) - r;
      if (d < 0.0003) return i ? k : -1;       // (touching where the way began: it met it before)
      k += d / L;
      if (k > 1) return -1;
    }
    return k;
  }
  /* What a bottle feels its way with: balls along its axis as wide as it is there, and the rims of its foot and its lip; in three
     lots, foot, body and neck, each round a place of the axis (h: how far a feeler reaches from it). */
  let FEEL               = null;
  function feelers()        {
    if (FEEL) return FEEL;
    const Q = glass(), c = between(0, Q.L).c, L        = [0.03, 0.115, 0.2].map(x => ({ p: [x - c, 0, 0], at: x, L: [] }));
    const put1 = (x        , p    , r        ) => { const G = L.reduce((a, b) => abs(b.at - x) < abs(a.at - x) ? b : a); G.L.push({ p, r, h: len(sub(p, G.p)) + r }); };
    for (let x = 0.034; x < 0.215; x += 0.015) put1(x, [x - c, 0, 0], along(Q.touch, x));
    for (const g of [[0, 12], [0.008, 12], [0.2235, 6], [Q.L, 6]]) for (let k = 0; k < g[1]; k++) { const q = k / g[1] * 2 * PI, r = along(Q.touch, g[0]); put1(g[0], [g[0] - c, r * DM.cos(q), r * DM.sin(q)], 0); }
    return (FEEL = L);
  }
  const O3 = [0, 0, 0], NOW_T = new Float64Array(12), NOW_Q = new Float64Array(12), WORLD = [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1], VT = new Float64Array(6), VQ = new Float64Array(6);
  /* The bottle's feelers against something whose surface is off(p) from a place p of its axes and faces way(p) there; q0 and q1 how it lay a
     substep ago and lies now; gone, how far any of either can have come in it. -> the soonest that met it (p: where on the other, its
     own axes), or null. (A lot whose middle is further off than its feelers reach has met nothing: three questions, mostly.) */
  function feel(g     , q0                   , q1                   , off                   , way               , reach        , gone        , tol        )      {
    let best      = null;
    for (const G of feelers()) { const D = off(seen(NOW_T, G.p, q1)) - gone; for (const f of G.L) {
      if (D > f.h) continue;
      const a = seen(g.p0, f.p, q0), b = seen(NOW_T, f.p, q1), k = meets(off, reach, a, b, f.r);
      if (k < 0) continue;
      const p = add(a, mul(sub(b, a), k)), w = way(p), n = [q1[3] * w[0] + q1[4] * w[1] + q1[5] * w[2], q1[6] * w[0] + q1[7] * w[1] + q1[8] * w[2], q1[9] * w[0] + q1[10] * w[1] + q1[11] * w[2]];
      best = sooner(g.t, best, { k, a: add(f.p, mul(inw(g.t.R, n), -f.r)), n, p: sub(p, mul(w, f.r)) }, tol);
    } }
    return best;
  }
  /* the bottle g and what moves near it: did they come together in the substep gone by, and how hard */
  function meet(g     , e     )       {
    const t = g.t, q = e.q, w = (u     ) => sqrt(u.wx * u.wx + u.wy * u.wy + u.wz * u.wz) * u.rad;
    /* (nothing under 2 m/s breaks one: what lies together or is set down together costs nothing here) */
    const sp = sqrt((q.vx - t.vx) ** 2 + (q.vy - t.vy) ** 2 + (q.vz - t.vz) ** 2) + w(q) + w(t);
    if (!(sp > 2)) return;
    const d0 = [e.p0[0] - g.p0[0], e.p0[1] - g.p0[1], e.p0[2] - g.p0[2]], s = [q.px - t.px - d0[0], q.py - t.py - d0[1], q.pz - t.pz - d0[2]], ss = dot(s, s);
    /* (one of them set down somewhere else, by a hand or a test, has not come that way) */
    if (sqrt(ss) > 0.05 + 2 * sp * TH.hmax || len(add(d0, mul(s, ss > 0 ? clamp(-dot(d0, s) / ss, 0, 1) : 0))) > t.rad + q.rad + 0.01) return;
    pose(NOW_T, t); pose(NOW_Q, q);
    const gone = 1.5 * sp * TH.hmax + 0.001, tol = 0.0005 / (sp * TH.hmax), off = (p    ) => SO.nearestIn(q, p).d;
    /* (its middle further from the other's surface than its lip is from its middle) */
    if (off(seen(NOW_T, O3, NOW_Q)) > t.rad + gone) return;
    let c = q.ball > 0 ? null : feel(g, e.p0, NOW_Q, off, p => SO.nearestIn(q, p).n, q.rad, gone, tol);
    /* and the other's own corners and edges against the glass (a ball by its middle, its size off) */
    if (!(q.geo && q.geo.name === 'bottle')) for (let i = 0; i < (q.ball > 0 ? 1 : q.n); i++) {
      const p = q.ball > 0 ? O3 : [q.pts[3 * i], q.pts[3 * i + 1], q.pts[3 * i + 2]], b = seen(NOW_Q, p, NOW_T), r = (q.ball || 0) + gone, bx = t.box;
      if (abs(b[0] - bx[3]) > bx[0] + r || b[1] * b[1] + b[2] * b[2] > (bx[1] + r) * (bx[1] + r)) continue;
      const a = seen(e.p0, p, g.p0), k = meets(x => SO.nearestIn(t, x).d, t.rad, a, b, q.ball || 0);
      if (k < 0) continue;
      const N = SO.nearestIn(t, add(a, mul(sub(b, a), k))), n = mul(outw(t.R, N.n), -1);
      c = sooner(t, c, { k, a: N.p, n, p: q.ball > 0 ? mul(inw(q.R, n), q.ball) : p }, tol);
    }
    if (!c) return;
    keep(VT, t); keep(VQ, q);
    const m = A.stuff(q);
    blowOn(g, c.a, c.n, sub(speedOf(t, VT, c.a), speedOf(q, VQ, c.p)), gives(q, c.p, inw(q.R, c.n)), m === 'glass' ? { what: 'glass', H: PM.glass.H.glass, k: wallK(glass().w, 0.0296) } : stuffOf(m), q, VT);
  }
  /* the bottle g and a man near it */
  function meetMan(sim     , g     , u     )       {
    const t = g.t, vx = u._vx || 0, vy = u._vy || 0, sp = sqrt((t.vx - vx) ** 2 + (t.vy - vy) ** 2 + t.vz * t.vz) + sqrt(t.wx * t.wx + t.wy * t.wy + t.wz * t.wz) * t.rad;
    if (!(sp > 2)) return;
    const M = rodOf(sim, u), off = (p    ) => len(offRod(M, p)) - M.r;
    if (off([t.px, t.py, t.pz]) > t.rad + 0.1 && off([g.p0[0], g.p0[1], g.p0[2]]) > t.rad + 0.1) return;
    pose(NOW_T, t);
    const c = feel(g, WORLD, WORLD, off, p => unit(offRod(M, p)), Infinity, 1.5 * sp * TH.hmax + 0.001, 0.0005 / (sp * TH.hmax));
    if (!c) return;
    keep(VT, t);
    const on = manStuff(sim, u, M, c.p, c.n);
    blowOn(g, c.a, c.n, sub(speedOf(t, VT, c.a), [vx, vy, 0]), on.im, on, u, VT);
  }

  /* Once a substep, before anything touches (things.ts TH.subs): the ground, a wall or a hull by which of its points began to touch in the
     substep before, at the speeds kept from before that touch; men and other things by the way both have come. Nothing in a battle
     with no bottle; near nothing for one asleep with nothing moving near it. */
  function watch(sim     )       {
    const L = sim.glassware;
    if (!L || !L.length) return;
    const fresh = sim._glassStep !== TH.subStep;
    if (fresh) sim._glassStep = TH.subStep;
    for (const g of L) {
      const t = g.t;
      if (fresh) {
        /* what may reach it this step, and what it may reach */
        const old = g.near; g.near = [];
        for (const q of sim.things) {
          if (q === t || q.asleep && t.asleep) continue;
          const r = t.rad + q.rad + 0.1 + 0.06 * (abs(q.vx - t.vx) + abs(q.vy - t.vy) + abs(q.vz - t.vz)), dx = q.px - t.px, dy = q.py - t.py, dz = q.pz - t.pz;
          if (dx * dx + dy * dy + dz * dz > r * r) continue;
          let e = null;
          for (const x of old) if (x.q === q) { e = x; break; }
          if (!e) { e = { q, p0: new Float64Array(12) }; pose(e.p0, q); }
          g.near.push(e);
        }
        if (t.asleep) pose(g.p0, t);
      }
      if (!g.hit) {
        if (!t.asleep) {
          const v = g.v, fast = sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) + sqrt(v[3] * v[3] + v[4] * v[4] + v[5] * v[5]) * t.rad > 1.5;
          let N                  = null;
          for (let i = 0; i < t.n; i++) { const k = t.ah[i]; if (k !== g.was[i]) { g.was[i] = k; if (fast && k > 0 && k < 4) (N || (N = [])).push(i); } }
          if (N) landed(sim, g, N);
          if (t.men && !g.hit) for (const u of t.men) if (!g.hit) meetMan(sim, g, u);
        }
        for (const e of g.near) if (!g.hit) meet(g, e);
      }
      for (const e of g.near) pose(e.p0, e.q);
      if (!t.asleep) { keep(g.v, t); pose(g.p0, t); }
    }
  }
  TH.subs.push(watch);

  /* ---- what is left of it ------------------------------------------------------------------------------------------------- */

  /* A crack's own way: how far it strays from a straight one, by where along it (three bends of its own). A ring round the bottle
     comes back to where it began. */
  PM.crackAlong = (seed        , k        , x        )         => 0.1 * DM.sin(x * 58 + 6.283 * own(seed, 40 + k)) + 0.06 * DM.sin(x * 143 + 6.283 * own(seed, 60 + k)) + 0.025 * DM.sin(x * 390 + 6.283 * own(seed, 80 + k));   // rad
  PM.crackRound = (seed        , k        , a        )         => 0.0035 * DM.sin(a + 6.283 * own(seed, 100 + k)) + 0.0025 * DM.sin(3 * a + 6.283 * own(seed, 110 + k)) + 0.0011 * DM.sin(7 * a + 6.283 * own(seed, 120 + k));   // m
  /* A curved piece of the wall: from the ring crack at xa to the one at xb, between two cracks along it (the angles a0 and a1, own
     number k and k1). Its weight and turning weight are its glass summed over it in small plates; its shape for what touches it is the
     convex skin round its corners. */
  function wallPiece(seed        , xa        , xb        , a0        , a1        , k        , k1        , share        )      {
    const Q = glass(), rho = PM.glass.rho, NX = 8, NA = 6;
    const place = (u        , w        ) => {
      /* u along it, w round it, 0 to 1: the cracks' own edges */
      const x1 = xa + (xb - xa) * u, a = a0 + PM.crackAlong(seed, k, x1) + (a1 - a0 + PM.crackAlong(seed, k1, x1) - PM.crackAlong(seed, k, x1)) * w;
      const s = xa + PM.crackRound(seed, 0, a), e = xb + PM.crackRound(seed, 1, a);
      return { x: s + (e - s) * u, a };
    };
    let m = 0;
    const c = [0, 0, 0], L        = [];
    for (let i = 0; i < NX; i++) for (let j = 0; j < NA; j++) {
      const q = place((i + 0.5) / NX, (j + 0.5) / NA), n = clamp(Math.floor(q.x / DX), 0, Q.N - 1), t = Q.tk[n], r = Q.ro[n] - t / 2;
      const p0 = place(i / NX, (j + 0.5) / NA), p1 = place((i + 1) / NX, (j + 0.5) / NA), q0 = place((i + 0.5) / NX, j / NA), q1 = place((i + 0.5) / NX, (j + 1) / NA);
      const dm = rho * t * abs(p1.x - p0.x) * r * abs(q1.a - q0.a), p = [q.x, r * DM.cos(q.a), r * DM.sin(q.a)];
      m += dm; for (let d = 0; d < 3; d++) c[d] += dm * p[d];
      L.push([dm, p]);
    }
    for (let d = 0; d < 3; d++) c[d] /= m;
    const J = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], s2 = share / m;
    for (const q of L) { const d = sub(q[1], c), dd = dot(d, d) + 2e-6; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) J[i][j] += q[0] * s2 * ((i === j ? dd : 0) - d[i] * d[j]); }
    const PR = SO.principal(J), T = PR.Q, to = (p    ) => { const d = sub(p, c); return [T[0][0] * d[0] + T[1][0] * d[1] + T[2][0] * d[2], T[0][1] * d[0] + T[1][1] * d[1] + T[2][1] * d[2], T[0][2] * d[0] + T[1][2] * d[1] + T[2][2] * d[2]]; };
    const V       = [];
    for (const u of [0, 0.5, 1]) for (const w of [0, 0.5, 1]) {
      const q = place(u, w), n = clamp(Math.floor(q.x / DX), 0, Q.N - 1), r = Q.ro[n];
      V.push(to([q.x, r * DM.cos(q.a), r * DM.sin(q.a)]));
      if (w !== 0.5) V.push(to([q.x, (r - Q.tk[n]) * DM.cos(q.a), (r - Q.tk[n]) * DM.sin(q.a)]));
    }
    const F = skin(V), B = bodyOf(share, PR.I, V, { kind: 'poly', name: 'wall', tris: fans(V, F), pieces: [planes(F)], seed, from: xa, to: xb, a0, a1, k, k1, Q: T, mid: c });
    B.at = c; B.Q = T;
    return B;
  }
  PM.wallPiece = wallPiece;

  /* The pieces of a bottle struck at x from its foot and a round it, `over` times what breaks it: bodies in the bottle's own axes
     (at: where each one's middle is, from the bottle's foot). Their weights add to the bottle's. */
  function piecesOf(seed        , x        , a        , over        )        {
    const Q = glass(), C = PM.shards.cut, N = PM.shards.walls, out        = [];
    /* the foot comes off above its heel, the neck at the shoulder, or where the neck itself was struck */
    const xa = C[0] + (C[1] - C[0]) * own(seed, 1), xb = x > C[3] ? clamp(x, C[3], 0.195) : C[2] + (C[3] - C[2]) * own(seed, 2);
    const neck = turned(xb, Q.L, 'neck', { seed }), foot = turned(0, xa, 'foot', { seed });
    neck.at = [neck.geo.mid, 0, 0]; foot.at = [foot.geo.mid, 0, 0];
    /* twice the load that breaks it, a piece more; one crack starts at the place it was struck */
    const n = clamp(N[0] + Math.floor(2 * DM.ln(Math.max(1, over)) / DM.ln(2) + own(seed, 3)), N[0], N[1]), left = PM.bottle.m - neck.m - foot.m, cut           = [];
    for (let i = 0; i < n; i++) cut.push(a + (i + (i ? 0.5 * (own(seed, 10 + i) - 0.5) : 0)) / n * 2 * PI);
    for (let i = 0; i < n; i++) { const b = i + 1 < n ? cut[i + 1] : cut[0] + 2 * PI; out.push(wallPiece(seed, xa, xb, cut[i], b, i, (i + 1) % n, left * (b - cut[i]) / (2 * PI))); }
    out.push(neck, foot);
    return out;
  }
  PM.piecesOf = piecesOf;

  /* A bottle broken by the blow h (blowOn's): the pieces where it was, the blow told to whoever listens. */
  function shatter(sim     , g     )      {
    const t = g.t, h = g.hit, W = h.W, R = h.R, N = PM.glass, seed = ((sim.seed || 1) ^ Math.imul(1 + (+String(t.id).replace(/\D/g, '') || 0), 0x9e3779b1)) | 0;
    const d = [h.p[0] - h.pose[0], h.p[1] - h.pose[1], h.p[2] - h.pose[2]], own1 = [R[0] * d[0] + R[3] * d[1] + R[6] * d[2], R[1] * d[0] + R[4] * d[1] + R[7] * d[2], R[2] * d[0] + R[5] * d[1] + R[8] * d[2]];
    /* What the blow took out of it before the glass went: the wall's push rises like a spring's, so at a share f of the most it would
       have come to, the place still has sqrt(1 - f^2) of its speed. */
    const f = Math.min(1, 1 / W.over), J = h.m * h.vn * (1 - sqrt(1 - f * f)), dv = mul(h.n, J / t.m), rn = cross(own1, [R[0] * h.n[0] + R[3] * h.n[1] + R[6] * h.n[2], R[1] * h.n[0] + R[4] * h.n[1] + R[7] * h.n[2], R[2] * h.n[0] + R[5] * h.n[1] + R[8] * h.n[2]]);
    const v = h.v, w = [v[3] + J * rn[0] / t.Ix, v[4] + J * rn[1] / t.Iy, v[5] + J * rn[2] / t.Iz], ww = [R[0] * w[0] + R[1] * w[1] + R[2] * w[2], R[3] * w[0] + R[4] * w[1] + R[5] * w[2], R[6] * w[0] + R[7] * w[1] + R[8] * w[2]];
    /* and what the bent wall held throws the pieces out from its axis, the neck and the foot along it */
    const fling = sqrt(2 * N.share * W.E0 / t.m), q0 = [h.pose[3], h.pose[4], h.pose[5], h.pose[6]], down = sim.glassDown || (sim.glassDown = []), made        = [];
    const held = t.gripped ? t.grips : null, L = piecesOf(seed, h.x, DM.atan2(own1[2], own1[1]), W.over);
    sim.thingRemove(t);
    L.forEach((B     , i        ) => {
      const r = [B.at[0] - t.geo.mid, B.at[1], B.at[2]], e = B.geo.kind === 'round' ? [r[0] < 0 ? -1 : 1, 0, 0] : unit([0, r[1], r[2]]);
      const rw = [R[0] * r[0] + R[1] * r[1] + R[2] * r[2], R[3] * r[0] + R[4] * r[1] + R[5] * r[2], R[6] * r[0] + R[7] * r[1] + R[8] * r[2]], ew = [R[0] * e[0] + R[1] * e[1] + R[2] * e[2], R[3] * e[0] + R[4] * e[1] + R[5] * e[2], R[6] * e[0] + R[7] * e[1] + R[8] * e[2]];
      const u = add(add(add([v[0], v[1], v[2]], dv), cross(ww, rw)), mul(ew, fling)), T = B.Q;
      const s = sim.thingAdd('shard', { x: h.pose[0] + rw[0], y: h.pose[1] + rw[1], z: h.pose[2] + rw[2] }, { body: B, mat: 'glass', col: t.col, label: B.geo.name === 'neck' ? 'Broken neck' : B.geo.name === 'foot' ? 'Bottle\'s foot' : 'Broken glass' });
      if (!s) return;
      put(s, s.px, s.py, s.pz, T ? turn(q0, turnOf(T)) : q0);
      s.vx = u[0]; s.vy = u[1]; s.vz = u[2];
      /* it goes on turning as the bottle did, and tumbles as the crack lets go of one side before the other (up to 8 rad/s, EST) */
      const o = (k        ) => 16 * (own(seed, 200 + 5 * i + k) - 0.5), wo = T ? [T[0][0] * w[0] + T[1][0] * w[1] + T[2][0] * w[2], T[0][1] * w[0] + T[1][1] * w[1] + T[2][1] * w[2], T[0][2] * w[0] + T[1][2] * w[1] + T[2][2] * w[2]] : w;
      s.wx = wo[0] + o(0); s.wy = wo[1] + o(1); s.wz = wo[2] + o(2);
      /* what is left of a neck is still a neck to a hand */
      s.hilt = B.geo.name === 'neck' && t.hilt ? { a: [PM.bottle.hilt[0] - B.geo.mid, 0, 0], b: [Math.max(B.geo.from + 0.004, PM.bottle.hilt[1]) - B.geo.mid, 0, 0], r: t.hilt.r } : null;
      B.geo.of = t.id;                    // whose piece it is
      s.thrownBy = t.thrownBy; s.thrownUntil = t.thrownUntil;
      made.push(s); down.push(s);
    });
    PM.stats.broken++; PM.stats.shards += made.length;
    /* No more lying about than the battle keeps: the oldest is taken up first, not one in a hand */
    for (let i = 0; down.length > PM.shards.cap && i < down.length;) { const s = down[i]; if (s.gripped || s.held) { i++; continue; } down.splice(i, 1); if (sim.things.indexOf(s) >= 0) sim.thingRemove(s); PM.stats.tidied++; }
    /* the noise of it: the battle's own word for breaking glass, played by whoever plays sounds, and heard by whoever is near */
    if (sim.sound) sim.sound('glass', { x: h.p[0], y: h.p[1], z: h.p[2], material: 'glass', volume: 0.55 });
    if (sim.soundEvent && S.soundLevelModel && S.soundLevelModel.on) sim.soundEvent('glass', h.p[0], h.p[1], { L1: N.L1, indoor: false, by: t.thrownBy || undefined });
    const say = { t: sim.time, bottle: t, x: h.p[0], y: h.p[1], z: h.p[2], n: h.n, what: h.what, by: h.by, thrownBy: t.thrownBy || null, v: h.vn, m: h.m, F: W.F, over: W.over, shards: made, neck: made.find(s => s.geo.name === 'neck') || null, held };
    for (const fn of PM.onBreak) fn(sim, say);
    return say;
  }
  /* A bottle broken whatever struck it (a round, a boot, a blast): at p of the world, struck along -n at v m/s with m kg behind it,
     by the same law. -> what broke (as PM.onBreak is given it), or null: it held. force: true asks nothing and breaks it. */
  P.propBreak = function (           t     , p    , n    , v        , m         , what         , force          )      {
    const L = this.glassware, g = L && L.find((e     ) => e.t === t);
    if (!g) return null;
    keep(g.v, t); g.hit = null;
    const on = stuffOf(what || 'steel'), M = 1 / (inv(t, p, n) + (m ? 1 / m : 0)), R = t.R, x = R[0] * (p[0] - t.px) + R[3] * (p[1] - t.py) + R[6] * (p[2] - t.pz) + t.geo.mid, W = PM.blow(x, v, M, on);
    if (!W.breaks && !force) return null;
    if (!W.breaks) W.over = 1.01;
    g.hit = { p: p.slice(), n: n.slice(), vn: v, m: M, x, W, what: on.what, by: null, v: Array.from(g.v), pose: [t.px, t.py, t.pz, t.qw, t.qx, t.qy, t.qz], R: Array.from(t.R) };
    L.splice(L.indexOf(g), 1);
    return shatter(this, g);
  };

  /* A round through a bottle: where its way in the step crosses the glass, by the same law (a 4 g bullet at 800 m/s has 70 kN for it, and
     two walls 2 mm thick take nothing from it that shows). One check a step where there is no bottle. */
  const baseRounds = P.updateProjectiles;
  if (baseRounds) P.updateProjectiles = function (         )      {
    const G = this.glassware, L = PM.on && G && G.length ? this.projectiles : null, r = baseRounds.apply(this, arguments       );
    if (L) for (const p of L) {
      if (!(p.life > 0) || !(p.px === p.px) || p.kind === 'rocket') continue;
      for (let i = G.length - 1; i >= 0; i--) {
        const t = G[i].t, a = inw(t.R, [p.px - t.px, p.py - t.py, p.pz - t.pz]), b = inw(t.R, [p.x - t.px, p.y - t.py, p.z - t.pz]), k = meets(x => SO.nearestIn(t, x).d, t.rad, a, b, 0);
        if (k < 0) continue;
        const N = SO.nearestIn(t, add(a, mul(sub(b, a), k))), q = outw(t.R, N.p), n = mul(outw(t.R, N.n), -1), s = unit([p.x - p.px, p.y - p.py, p.z - p.pz]);
        this.propBreak(t, [t.px + q[0], t.py + q[1], t.pz + q[2]], n, sqrt(p.vx * p.vx + p.vy * p.vy + p.vz * p.vz) * abs(dot(s, n)), p.mass > 0 ? p.mass : 0.004, 'steel');
      }
    }
    return r;
  };

  if (root.CinderEngine) root.CinderEngine.system({
    name: 'hand-props',
    reads: ['things'], writes: ['things'],
    phase: 'end', after: ['things'],
    when: (sim     ) => PM.on && !!(sim.glassware && sim.glassware.length),
    run(sim     ) {
      const L = sim.glassware;
      /* of two bottles knocked together the one struck the nearer to its limit goes first, and the push is over before the other's turn */
      for (const g of L) if (g.hit && g.hit.what === 'glass') { const o = L.find((e     ) => e.t === g.hit.by); if (o && o.hit && o.hit.by === g.t && o.hit.W.over > 1.02 * g.hit.W.over) g.hit = null; }
      for (let i = L.length - 1; i >= 0; i--) {
        const g = L[i];
        if (sim.things.indexOf(g.t) < 0) { L.splice(i, 1); continue; }
        if (g.hit) { L.splice(i, 1); shatter(sim, g); }
      }
    },
  });

  /* ---- what an edge does -------------------------------------------------------------------------------------------------- */

  /* how many newtons a metre of this edge needs in flesh, from the battle's own cut (one joule of it, square on, into a bare hand) */
  const HOLD = new Map                ();
  function flesh(sim     , B     )         {
    let R = HOLD.get(B.key);
    if (R) return R;
    const C = S.meleeModel && S.meleeModel.contact, r = sim.meleeWound && C ? sim.meleeWound(B.key, 'cut', { E: 1, cosT: 1, edgeErr: 0 }, 'hand', 'bare') : null;
    R = (r && r.depth > 0 ? C.slashShare / r.depth : 570) / PM.edge.over;
    HOLD.set(B.key, R);
    return R;
  }
  /* How deep (m) the blade cuts a bare hand at a place of it. at: the place, in the thing's own axes. v: the hand's velocity against the
     blade there, own axes (into the edge is against B.e; along it is the draw). force: how hard it is pressed on it (N), into the edge
     unless o.n says otherwise.
     o: { n (unit, own axes: the way the hand presses; pressed across the edge it is the flat that meets him), pull (N: what goes on
     drawing the one along the other), slide (m along the edge at most, 0.03), mass (kg behind the blow: the blade's own at the place
     and a hand's 0.6 by default), r (m, the finger's radius) } */
  P.bladeCut = function (           t     , at    , v            , force         , o      )         {
    const B = t && t.blade, D = PM.edge;
    if (!B || !at) return 0;
    o = o || {};
    /* the place of its edge nearest, and which way the edge runs there */
    let best = Infinity, dir     = [1, 0, 0], end = false;
    for (let i = 0; i + 1 < B.line.length; i++) {
      const a = B.line[i], s = sub(B.line[i + 1], a), k = clamp(dot(sub(at, a), s) / dot(s, s), 0, 1), d = len(sub(at, add(a, mul(s, k))));
      if (d < best) { best = d; dir = unit(s); end = B.tip && i + 2 === B.line.length && k > 0.97; }
    }
    if (best > (o.near || D.near)) return 0;
    /* the way the edge faces there: out of the blade, square to it */
    const e = unit(sub(B.e, mul(dir, dot(B.e, dir)))), w = v || [0, 0, 0], n = o.n ? unit(o.n) : mul(e, -1);
    const sq = -dot(n, e);
    /* pressed more across it than into it (the melee's own angle for the flat), it is the flat that meets him */
    const C = S.meleeModel && S.meleeModel.contact || {}, flat = DM.cos(C.flat || 0.87);
    if (o.n && sq < flat && !end) return 0;
    const into = Math.max(0, -dot(w, e)), slip = abs(dot(w, dir)), R = flesh(this, B), pull = o.pull || 0, F = Math.max(0, force || 0) * Math.max(0, sq), r = o.r || D.finger;
    /* a blade coming into him flat on does not cut either */
    if (!(F > 0) && abs(dot(w, cross(dir, e))) * flat > into) return 0;
    const H = S.meleeModel && S.meleeModel.anatomy && S.meleeModel.anatomy.hand, bone = H ? H.bone.at : 0.006, dx = 0.00005;
    const behind = (d    ) => o.mass || 1 / (gives(t, at, d) + 1 / D.hand);
    let E = 0.5 * behind(e) * into * into, G = 0.5 * behind(dir) * slip * slip, room = o.slide != null ? o.slide : D.slide, x = 0;
    while (x < bone) {
      /* what the edge needs to go on, by how much of it is in him by then (at its point no more than its own width there) */
      const wide = sqrt(8 * r * (x + dx)), need = R * (end ? Math.min(wide, 2 * (x + dx)) : wide);
      if (need > F) {
        const lack = (need - F) * dx;
        if (E > 0) E -= lack;
        else {
          /* the way along it that makes the push enough, and the work that way takes: from what pulls, then from the speed it had */
          const s = F > 0 ? sqrt(need / F - 1) * dx : Infinity, more = Math.max(0, lack - pull * s);
          if (s > room || more > G) break;
          room -= s; G -= more;
        }
      }
      x += dx;
    }
    return x < 2 * dx ? 0 : Math.min(x, bone);
  };
  /* A cut that deep, given to his hand ('l' or 'r') by the battle's own wounds: what is at that depth in a hand (its tendons at 3 mm,
     its vessels at 5, its bone at 6), whether it bleeds, what he can still do with it. depth is what the edge would do to bare
     flesh; the glove he wears (asked of the battle once a man: he has them on or he has not) takes its own share first, and may take it
     all. -> the wound's record (melee-contact.ts), its coverStopped true when the glove kept it from him, or null when there was nothing
     to give. o: { by, cover } */
  const GLOVES = new WeakMap             ();
  function gloves(sim     , u     )         {
    let c = GLOVES.get(u);
    if (!c) { c = (sim.coverAt ? sim.coverAt(u, 'hand') : 'bare') || 'bare'; GLOVES.set(u, c          ); }
    return c          ;
  }
  P.handCut = function (           u     , side     , t     , depth        , o      )      {
    const B = t && t.blade, C = S.meleeModel && S.meleeModel.contact;
    if (!(depth > 0) || !u || !u.alive || !C || !this.meleeWound || !this.meleeWoundMan) return null;
    o = o || {};
    const key = B && B.key || PM.knife.key, s = side === 'l' || side === 'L' || side < 0 ? 'l' : 'r';
    const E = depth * flesh(this, { key }) * PM.edge.over / C.slashShare, cover = o.cover || gloves(this, u);
    const by = o.by !== undefined ? o.by : t && t.thrownBy || null, res = this.meleeWound(key, 'cut', { E, cosT: 1, edgeErr: 0 }, 'hand', cover, { target: u, side: s });
    if (res.coverStopped || !(res.depth > 0)) return res;
    this.meleeWoundMan(u, res, by, key);
    PM.stats.cuts++;
    return res;
  };
})(typeof window !== 'undefined' ? window : globalThis);

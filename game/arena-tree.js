/* GENERATED from src/arena-tree.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* arena-tree.ts (Quarters 7.424): the tree an arena plants on its floor, plain, and in the battle a tree like any other.

   WHY (decided 2026-12-22). Half the covers on the Quarters floor are trees, and they stand in a hall among lit panels,
   where a wood's tree looks lost. So the floor has one of its own to look at. It is there to be tested with, so it is a
   tree to everything that meets it: trees.ts makes it, of wood, with a stem as thick as the box the rounds meet and as
   strong as one that thick, and leaves over it that hide a man and stop nothing; a shell brings it down to a stump, a log
   and a crown on the ground, and a blast strips it. Nothing in the battle asks whether a tree is one of these but
   falling-covers.ts, to shut its crown before it goes down; and the page asks, to draw it.

   ITS LOOK. A timber stem with twenty flutes that swells a little on its way up, a plain round cap, an olive's crown, and
   one thin line of light. The first Greek columns were tree trunks: the temple of Hera at Olympia had timber ones, changed
   for stone one at a time as they went, and Pausanias, more than seven centuries on, still saw one of oak. This is a column
   gone back to what it was made of. The line of light is let into the groove a Doric column has round its neck, at the
   height of the strip on the lit columns beside it. (A Gothic tree and a gilded one were drawn first and put aside the
   same day: too much of a show for something meant to be shot at.)

   HOW ITS CROWN SHUTS. A bough keeps its length and only its bend changes. Every bough here is an arc of a circle, L metres
   long, that sets off straight up and has turned through some angle b by its tip, so its curvature is k = b / L (one over
   the circle's radius) and s metres along it is

       r = (1 - cos(k s)) / k  out from the stem,     z = sin(k s) / k  up.

   The boughs are all much the same length and differ in b, from nearly none in the middle to 140 degrees at the outside.
   Their tips then lie on one curve, the cochleoid (L sin(a) / a from the foot, a = b / 2 the angle from straight up): that
   is the round of the crown. To shut, every b goes to nothing, and every tip runs along that same curve to its top. So the
   olive shuts to the shape of a cypress, no wider than its cap, and goes down the hole its foot came up through.

   Two sizes: the hall's, and a slimmer one for the cell, whose spots are half as far apart. All EST. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim, S = SIM && SIM.Simulation, DM = root.CinderDMath || Math;

  /* metres: d the stem's thickness, the battle's own box; zs the cap's top, level with the lit columns'; cap its radius and
     hole that of the hole it stands in; n boughs, L long; rc the radius of a mass of leaf at a bough's end */
  const DIMS      = {
    arenatree: { label: 'Arena olive', d: .62, zs: 3, cap: .345, hole: .37, n: 11, L: 1.86, rc: .4 },
    arenatreeslim: { label: 'Arena olive, slim', d: .48, zs: 3, cap: .27, hole: .295, n: 8, L: 1.1, rc: .27 },
  };
  const BEND = [.3, 2.45], TAU = Math.PI * 2, TIMBER = '#b0967a', LEAF = '#7f8e6e';

  /* s metres along a bough L long whose tip has turned through b when the crown is open, the crown being f shut (0 to 1):
     how far out, how high, and the way it runs there (the sine and cosine of its angle from straight up) */
  const B = { r: 0, z: 0, s: 0, c: 1 };
  function bough(L        , b        , s        , f        )           {
    const k = (1 - f) * b / L, a = k * s;
    B.s = DM.sin(a); B.c = DM.cos(a);
    if (k * L > 1e-3) { B.r = (1 - B.c) / k; B.z = B.s / k; } else { B.r = 0; B.z = s; }
    return B;
  }
  function bendOf(D     , i        )         { return BEND[0] + (BEND[1] - BEND[0]) * Math.pow((i + .5) / D.n, .8); }
  /* how far shut it is t seconds after it starts, if it takes T: from rest to rest */
  function fold(t        , T        )         { const x = t <= 0 ? 0 : t >= T ? 1 : t / T; return x * x * (3 - 2 * x); }
  /* what the battle hides men behind: how wide the crown is, and where it starts and ends, f shut */
  function crown(kind        , f        )                                        {
    const D = DIMS[kind], rc = D.rc * (1 - .55 * f), foot = D.zs + .2;
    let r = 0, lo = 1e9, hi = 0;
    for (let i = 0; i < D.n; i++) { const q = bough(D.L, bendOf(D, i), D.L, f); r = Math.max(r, q.r); lo = Math.min(lo, q.z); hi = Math.max(hi, q.z); }
    return { r: r + rc * .85, z0: foot + lo * (1 - .75 * f) - rc * .7, z1: foot + hi + rc * .55 };
  }

  /* two more kinds of tree in the battle's table, planted only where a map plants them */
  if (S && S.treeModel && S.treeModel.kinds) for (const key of Object.keys(DIMS)) {
    const D = DIMS[key], q = crown(key, 0);
    S.treeModel.kinds[key] = { trunk: [D.d, D.d], height: [q.z1, q.z1], crownBase: [q.z0, q.z0], crown: [q.r, q.r], leaf: .6, evergreen: true };
  }

  /* ---- drawn (gl-world.ts) ------------------------------------------------------------------------------------------- */
  /* a number of the tree's own, from its seed */
  const rn = (seed        , i        ) => { const h = Math.imul((seed | 0) + i * 2654435761 + 1013904223, 1597334677) >>> 0; return (h % 10007) / 10007; };

  /* bands turned round the middle, each as [radius, height] to the next */
  function ring(put     , m        , prof            , look        )       {
    for (let i = 0; i + 1 < prof.length; i++) {
      const [r0, z0] = prof[i], [r1, z1] = prof[i + 1], l = Math.hypot(r1 - r0, z1 - z0) || 1, nr = (z1 - z0) / l, nz = (r0 - r1) / l;
      for (let j = 0; j < m; j++) {
        const a = j / m * TAU, b = (j + 1) / m * TAU, P = (t        , r        , z        , w        ) => put(r * Math.cos(t), r * Math.sin(t), z, nr * Math.cos(t), nr * Math.sin(t), nz, t * Math.max(r0, r1), z + w, look);
        P(a, r0, z0, 0); P(b, r0, z0, 0); P(b, r1, z1, r0 - r1); P(a, r0, z0, 0); P(b, r1, z1, r0 - r1); P(a, r1, z1, r0 - r1);
      }
    }
  }
  /* The stem, three corners a triangle, by its look: put(x, y, z, nx, ny, nz, u, v, look), round its own foot; u metres
     round it and v up. Looks: 0 timber, 1 the line of light, 2 the dark joint round its foot. */
  function stem(kind        , put     )       {
    const D = DIMS[kind], Rb = D.d / 2, Rt = Rb * .86, zn = D.zs - .145, FL = 20, ha = Math.PI / FL, dp = .115 * Rb;
    const R = (z        ) => Rb - (Rb - Rt) * Math.pow(z / zn, 1.8);
    /* the joint: the floor stops short of it all round */
    ring(put, 32, [[D.hole, .004], [Rb * .8, .004]], 2);
    /* a flute is a shallow arc between two edges: r = R - depth (1 - e^2), e from one edge (-1) to the other (1) */
    const Z = [0, zn * .3, zn * .62, zn];
    for (let i = 0; i < FL; i++) for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) {
      const P = (e        , z        ) => {
        const r0 = R(z), a = (i * 2 + 1 + e) * ha, r = r0 - dp * (1 - e * e), t = -2 * dp * e / (ha * r0), l = Math.hypot(1, t), c = Math.cos(a), s = Math.sin(a);
        put(r * c, r * s, z, (c - t * s) / l, (s + t * c) / l, .02, a * r0, z, 0);
      }, e0 = k / 2 - 1, e1 = e0 + .5;
      P(e0, Z[j]); P(e1, Z[j]); P(e1, Z[j + 1]); P(e0, Z[j]); P(e1, Z[j + 1]); P(e0, Z[j + 1]);
    }
    /* the groove with its light; the neck, the cushion under the cap (the echinus) and the cap, round because it goes
       down a round hole */
    const g = Rt - dp;
    ring(put, 32, [[g, zn], [g, zn + .022]], 1);
    ring(put, 32, [[g, zn + .022], [Rt, zn + .022], [Rt, zn + .05], [Rt + (D.cap - Rt) * .55, zn + .072], [D.cap - .012, zn + .1], [D.cap, zn + .1], [D.cap, D.zs], [.02, D.zs]], 0);
  }
  /* a bough of a tree: its length, its bend, which way it goes, where on the stub of trunk over the cap it leaves, how
     thick it is and its own crook */
  const G = { L: 0, b: 0, a: 0, z: 0, w: 0, p: 0 };
  function grown(D     , seed        , i        )           {
    G.L = D.L * (.9 + .16 * rn(seed, i + 10)); G.b = Math.max(.15, bendOf(D, i) + (rn(seed, i + 30) - .5) * .3);
    /* each a golden angle round from the last, so that no two stand over one another */
    G.a = rn(seed, 1) * TAU + i * 2.39996 + (rn(seed, i + 50) - .5) * .5; G.z = D.zs + .1 + .2 * (1 - i / D.n); G.w = D.rc * (.17 - .05 * i / D.n); G.p = rn(seed, i + 70) * TAU;
    return G;
  }
  /* its limbs, f shut: put(x0, y0, z0, x1, y1, z1, how thick at the one end and at the other) */
  function limbs(kind        , seed        , f        , put     )       {
    const D = DIMS[kind];
    put(0, 0, D.zs - .01, 0, 0, D.zs + .3, D.rc * .5, D.rc * .32);
    for (let i = 0; i < D.n; i++) {
      const g = grown(D, seed, i), c = Math.cos(g.a), s = Math.sin(g.a); let x = 0, y = 0, z = g.z;
      for (let j = 1; j <= 5; j++) {
        /* an olive's limbs are never quite straight: a little to one side and back, less as they are drawn in */
        const t = j / 5, q = bough(g.L, g.b, t * g.L * .96, f), o = .07 * D.L * Math.sin(t * 4 + g.p) * t * (1 - .85 * f), X = q.r * c - o * s, Y = q.r * s + o * c, Zz = g.z + q.z;
        put(x, y, z, X, Y, Zz, g.w * (1 - .15 * (j - 1)), g.w * (1 - .15 * j)); x = X; y = Y; z = Zz;
      }
    }
  }
  /* its leaf, f shut: put(x, y, z, radius, its number): masses at each bough's end and back along it */
  function clumps(kind        , seed        , f        , put     )       {
    const D = DIMS[kind];
    for (let i = 0; i < D.n; i++) {
      const g = grown(D, seed, i), c = Math.cos(g.a), s = Math.sin(g.a);
      for (let j = 0; j < 3; j++) {
        if (j === 2 && i < D.n * .3) continue;
        const r = D.rc * [1, .92, .72][j] * (.86 + .24 * rn(seed, i * 3 + j + 90)) * (1 - .55 * f), q = bough(g.L, g.b, g.L * [.98, .74, .5][j], f), e = (rn(seed, i * 3 + j + 130) - .5) * D.rc * .7 * (1 - .9 * f);
        put(q.r * c - e * s, q.r * s + e * c, g.z + q.z, r, i * 3 + j);
      }
    }
  }

  const V      = root.CinderArenaTree = { dims: DIMS, timber: TIMBER, leaf: LEAF, bough, bendOf, fold, crown, stem, limbs, clumps, is: (kind     ) => DIMS[kind] !== undefined };
  if (S) S.arenaTree = V;
})(typeof globalThis !== 'undefined' ? globalThis : this);

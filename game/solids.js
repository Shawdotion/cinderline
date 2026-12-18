/* GENERATED from src/solids.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Each hand (piece 2) — shapes to take in the hand: the regular solids, Kepler's stars, and sticks.

   Loose things of the battle (things.ts), each worked out once from its own geometry rather than from a box: the five
   regular solids (the tetrahedron, the cube, the octahedron, the dodecahedron and the icosahedron, the "figures" Kepler
   drew in the second book of his Harmonices Mundi, 1619) and the two stars he found there (the small and the great
   stellated dodecahedron), and sticks and branches made at random, crooked, tapering, some with twigs. In the battle
   they are things like any other: they fall, tumble, rest on a face, strike a man and are taken in the hand.

     ITS MASS AND MIDDLE   from its surface: each face triangle (a, b, c) and the origin make a tetrahedron of signed
                           volume a . (b x c) / 6, and the tetrahedra summed are the solid exactly, convex or a star (the
                           divergence theorem); its middle the same sum of each tetrahedron's middle by its volume.
     HOW HEAVILY IT TURNS  the second moments of the same tetrahedra, exactly (a tetrahedron's own: V/20 times the sum of
                           its corners' squares and the square of their sum), moved to the middle, then turned to the
                           axes about which it turns without wobbling (its principal axes, by Jacobi's rotations), which
                           are its own axes in the battle (things.ts turns a body about its own diagonal turning weights).
                           A regular solid turns as heavily about every axis: I = k m a^2, a its edge, k 1/20 for the
                           tetrahedron, 1/6 the cube, 1/10 the octahedron, (95 + 39 sqrt 5)/300 the dodecahedron and
                           (3 + sqrt 5)/20 the icosahedron. A crooked branch has three axes of its own.
     WHERE IT TOUCHES      its corners and the middles of its edges (a star: the tips of its spikes and the corners
                           between them); a stick's rims at each joint and its ends.
     WHAT MEETS IT         its convex pieces, each a set of face planes, so another thing's corner meets its faces and not
                           the box round it (things.ts touchPair asks S.solidInside): a regular solid is one piece, a
                           star its core and each spike, a stick each length of it, round.

   A star is built as its core with a pyramid on each face whose sides are golden triangles (the points of a pentagram:
   36 degrees at the tip, each side the golden ratio times the base): the small stellated dodecahedron a pentagonal
   pyramid on each of a dodecahedron's twelve faces, the great one a triangular pyramid on each of an icosahedron's
   twenty. Only then do the sides of neighbouring spikes lie flat in one plane, five to a plane, twelve pentagrams: the
   test (test-eachhand) checks that, which is how a wrong height would show.

   Sticks: a bough from its butt to its tip in lengths of 0.18 to 0.35 m, each turned from the last by a crook of up to
   20 degrees, its girth falling to a third at the tip, with twigs off it at 25 to 50 degrees, thinner than where they
   leave it. Wood green from a tree that was standing (850 kg/m^3, EST) or dead and dry (560). Each length is a solid
   cylinder of its mean girth for its turning weight, moved to the stick's middle.

   S.solidsModel.on false: nothing here makes anything. EST unless a source is named. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const TH = S.thingsModel;
  if (!TH || !TH.kinds) return;
  const sqrt = Math.sqrt, abs = Math.abs;
  const PHI = (1 + sqrt(5)) / 2;

  const SO      = S.solidsModel = {
    on: true,
    /* the set, by name: what it is, the element Kepler gave it, its colour (painted wood) */
    sets: {
      tetra: { name: 'Tetrahedron', el: 'fire', col: '#a5523a' },
      cube: { name: 'Cube', el: 'earth', col: '#6e6a3c' },
      octa: { name: 'Octahedron', el: 'air', col: '#a3b3bb' },
      dodeca: { name: 'Dodecahedron', el: 'the heavens', col: '#33416a' },
      icosa: { name: 'Icosahedron', el: 'water', col: '#3e6a8a' },
      ssd: { name: 'Small stellated dodecahedron', el: "Kepler's star", col: '#b08d3e' },
      gsd: { name: 'Great stellated dodecahedron', el: "Kepler's star", col: '#8f6f2e' },
    }                       ,
    /* m: how far its corners are from its middle by default (a hand's size: 20 cm across) */
    size: 0.1,
    density: { wood: 600, steel: 7850, stone: 2600, green: 850, dead: 560 }                          ,
    /* a stick: its lengths, its crook, its taper, its twigs */
    stick: { piece: [0.18, 0.35], crook: 0.35, tip: 0.33, twig: { angle: [0.45, 0.9], share: [0.3, 0.6], len: [0.15, 0.5] } },
    stats: { made: 0, sticks: 0, inside: 0 },
  };

  /* ---- small vector arithmetic --------------------------------------------------------------------------------------- */
  const sub = (a          , b          ) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const add = (a          , b          ) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mul = (a          , k        ) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a          , b          ) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a          , b          ) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a          ) => sqrt(dot(a, a));
  const unit = (a          ) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  /* ---- the regular solids' corners ------------------------------------------------------------------------------------ */
  function corners(name        )             {
    const V             = [], s = [-1, 1];
    if (name === 'tetra') return [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
    if (name === 'cube') { for (const a of s) for (const b of s) for (const c of s) V.push([a, b, c]); return V; }
    if (name === 'octa') return [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    if (name === 'icosa') { for (const a of s) for (const b of s) V.push([0, a, b * PHI], [a, b * PHI, 0], [b * PHI, 0, a]); return V; }
    if (name === 'dodeca') {
      for (const a of s) for (const b of s) for (const c of s) V.push([a, b, c]);
      for (const a of s) for (const b of s) V.push([0, a / PHI, b * PHI], [a / PHI, b * PHI, 0], [b * PHI, 0, a / PHI]);
      return V;
    }
    return V;
  }
  /* The faces of the convex solid round a set of corners: every plane through three corners with all the others on one
     side of it, each face's corners in order counterclockwise seen from outside (so its triangles face out). */
  function hull(V            )        {
    const n = V.length, faces        = [], eps = 1e-6;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      let N = cross(sub(V[j], V[i]), sub(V[k], V[i]));
      if (len(N) < eps) continue;
      N = unit(N);
      let d = dot(N, V[i]), pos = 0, neg = 0;
      for (const v of V) { const e = dot(N, v) - d; if (e > eps) pos++; else if (e < -eps) neg++; }
      if (pos && neg) continue;
      if (pos) { N = mul(N, -1); d = -d; }
      if (faces.some(f => dot(f.n, N) > 1 - 1e-9 && abs(f.d - d) < 1e-9)) continue;
      const on = V.map((v, q) => q).filter(q => abs(dot(N, V[q]) - d) < eps);
      const c = mul(on.reduce((a, q) => add(a, V[q]), [0, 0, 0]), 1 / on.length);
      const e1 = unit(sub(V[on[0]], c)), e2 = cross(N, e1);
      on.sort((p, q) => Math.atan2(dot(sub(V[p], c), e2), dot(sub(V[p], c), e1)) - Math.atan2(dot(sub(V[q], c), e2), dot(sub(V[q], c), e1)));
      faces.push({ n: N, d, idx: on, c });
    }
    return faces;
  }
  /* A solid by name: its corners (scaled so the farthest is `R` from the middle), its outward triangles, its convex pieces
     (planes [nx, ny, nz, d], inside where n . p < d for every plane), where it touches, its edge's length. */
  function solidGeom(name        , R        )      {
    const star = name === 'ssd' || name === 'gsd';
    const core = name === 'ssd' ? 'dodeca' : name === 'gsd' ? 'icosa' : name;
    let V = corners(core);
    if (!V.length) return null;
    const F = hull(V);
    const e0 = F[0].idx, edge0 = len(sub(V[e0[0]], V[e0[1]]));
    const tris               = [], pieces               = [], pts             = [];
    const corePlanes = F.map(f => [f.n[0], f.n[1], f.n[2], f.d]);
    pieces.push(corePlanes);
    if (!star) {
      for (const f of F) for (let q = 1; q + 1 < f.idx.length; q++) tris.push([V[f.idx[0]], V[f.idx[q]], V[f.idx[q + 1]]]);
      for (const v of V) pts.push(v);
      /* the middles of its edges (each once) */
      const seen = new Set        ();
      for (const f of F) for (let q = 0; q < f.idx.length; q++) {
        const a = f.idx[q], b = f.idx[(q + 1) % f.idx.length], key = a < b ? a + ',' + b : b + ',' + a;
        if (seen.has(key)) continue; seen.add(key); pts.push(mul(add(V[a], V[b]), 0.5));
      }
    } else {
      /* a pyramid on each face of the core, its sides golden triangles: each side phi times the core's edge */
      for (const f of F) {
        const k = f.idx.length, Rp = len(sub(V[f.idx[0]], f.c)), h = sqrt(Math.max(0, (PHI * edge0) ** 2 - Rp * Rp));
        const apex = add(f.c, mul(f.n, h));
        const sp             = [[-f.n[0], -f.n[1], -f.n[2], -f.d]];
        for (let q = 0; q < k; q++) {
          const a = V[f.idx[q]], b = V[f.idx[(q + 1) % k]];
          tris.push([a, b, apex]);
          const N = unit(cross(sub(b, a), sub(apex, a)));
          sp.push([N[0], N[1], N[2], dot(N, a)]);
        }
        pieces.push(sp);
        pts.push(apex);
      }
      for (const v of V) pts.push(v);
    }
    /* to the size asked: the farthest point R from the middle */
    let far = 0;
    for (const p of pts) far = Math.max(far, len(p));
    const k = R / far;
    return {
      name, star, edge: edge0 * k,
      tris: tris.map(t => t.map(p => mul(p, k))),
      pieces: pieces.map(pc => pc.map(pl => [pl[0], pl[1], pl[2], pl[3] * k])),
      pts: pts.map(p => mul(p, k)),
    };
  }
  SO.solidGeom = solidGeom;

  /* ---- mass, middle and turning weight from a closed surface --------------------------------------------------------- */
  /* rho: kg/m^3. -> { m, V, c (its middle), J (the inertia tensor about the middle, 3x3 rows) } */
  function massOfSurface(tris              , rho        )      {
    let V = 0;
    const c = [0, 0, 0], C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (const t of tris) {
      const a = t[0], b = t[1], d = t[2], det = dot(a, cross(b, d)), v = det / 6, s = add(add(a, b), d);
      V += v;
      for (let i = 0; i < 3; i++) c[i] += v * s[i] / 4;
      /* a tetrahedron's second moments, with its fourth corner at the origin: V/20 (sum of its corners' outer products
         and the outer product of their sum) */
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++)
        C[i][j] += det / 120 * (a[i] * a[j] + b[i] * b[j] + d[i] * d[j] + s[i] * s[j]);
    }
    for (let i = 0; i < 3; i++) c[i] /= V;
    /* moved to the middle, then the inertia tensor: rho (trace C - C) */
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) C[i][j] -= V * c[i] * c[j];
    const tr = C[0][0] + C[1][1] + C[2][2], J = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) J[i][j] = rho * ((i === j ? tr : 0) - C[i][j]);
    return { m: rho * V, V, c, J };
  }
  SO.massOfSurface = massOfSurface;

  /* The axes it turns about without wobbling: Jacobi's rotations on the symmetric 3x3 J until what is off its diagonal is
     nothing. -> { I: [three turning weights], Q (3x3, its columns the axes, a proper turn) } */
  function principal(J0            )      {
    const J = J0.map(r => r.slice()), Q = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    for (let sweep = 0; sweep < 50; sweep++) {
      const off = J[0][1] ** 2 + J[0][2] ** 2 + J[1][2] ** 2, scale = J[0][0] ** 2 + J[1][1] ** 2 + J[2][2] ** 2;
      if (off <= 1e-24 * Math.max(1e-30, scale)) break;
      for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) {
        if (abs(J[p][q]) < 1e-300) continue;
        const th = (J[q][q] - J[p][p]) / (2 * J[p][q]), t = (th >= 0 ? 1 : -1) / (abs(th) + sqrt(th * th + 1));
        const cs = 1 / sqrt(t * t + 1), sn = t * cs;
        for (let k = 0; k < 3; k++) { const a = J[k][p], b = J[k][q]; J[k][p] = cs * a - sn * b; J[k][q] = sn * a + cs * b; }
        for (let k = 0; k < 3; k++) { const a = J[p][k], b = J[q][k]; J[p][k] = cs * a - sn * b; J[q][k] = sn * a + cs * b; }
        for (let k = 0; k < 3; k++) { const a = Q[k][p], b = Q[k][q]; Q[k][p] = cs * a - sn * b; Q[k][q] = sn * a + cs * b; }
      }
    }
    /* a proper turn, not a mirror */
    const det = Q[0][0] * (Q[1][1] * Q[2][2] - Q[1][2] * Q[2][1]) - Q[0][1] * (Q[1][0] * Q[2][2] - Q[1][2] * Q[2][0]) + Q[0][2] * (Q[1][0] * Q[2][1] - Q[1][1] * Q[2][0]);
    if (det < 0) for (let k = 0; k < 3; k++) Q[k][2] = -Q[k][2];
    return { I: [J[0][0], J[1][1], J[2][2]], Q };
  }
  SO.principal = principal;
  /* a point into the principal frame from its middle: Q^T (p - c) */
  const toAxes = (Q            , c          , p          ) => { const d = sub(p, c); return [Q[0][0] * d[0] + Q[1][0] * d[1] + Q[2][0] * d[2], Q[0][1] * d[0] + Q[1][1] * d[1] + Q[2][1] * d[2], Q[0][2] * d[0] + Q[1][2] * d[1] + Q[2][2] * d[2]]; };
  const dirAxes = (Q            , v          ) => toAxes(Q, [0, 0, 0], v);

  /* What things.ts needs of a body of its own geometry (its `o.body`): its mass, its turning weights about its own axes,
     its points, its box, its size, its middle's height over its lowest point, and the geometry kept for the drawing and
     for what meets it, all in its own axes from its middle. */
  function bodyOut(m        , PR     , pts            , extra     )      {
    const flat           = [], lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (const p of pts) for (let i = 0; i < 3; i++) { flat.push(p[i]); if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const box = [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2, (hi[0] + lo[0]) / 2, (hi[1] + lo[1]) / 2, (hi[2] + lo[2]) / 2];
    return Object.assign({ m, I: PR.I, pts: flat, box, ext: [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]], cz: -lo[2] }, extra);
  }

  /* A regular solid or a star as a body: name, R (m, its farthest corner from its middle), rho (kg/m^3) */
  function solidBody(name        , R        , rho        )      {
    const G = solidGeom(name, R);
    if (!G) return null;
    const M = massOfSurface(G.tris, rho), PR = principal(M.J), Q = PR.Q, c = M.c;
    const tris = G.tris.map((t            ) => t.map(p => toAxes(Q, c, p)));
    const pieces = G.pieces.map((pc            ) => pc.map(pl => {
      const n = dirAxes(Q, [pl[0], pl[1], pl[2]]);
      return [n[0], n[1], n[2], pl[3] - dot([pl[0], pl[1], pl[2]], c)];
    }));
    return bodyOut(M.m, PR, G.pts.map((p          ) => toAxes(Q, c, p)), {
      geo: { kind: 'poly', name, star: G.star, tris, pieces, edge: G.edge, R, V: M.V, Q, J: M.J },
    });
  }
  SO.solidBody = solidBody;

  /* ---- sticks and branches ----------------------------------------------------------------------------------------------- */
  function rng(seed        ) {
    let a = (seed >>> 0) || 1;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  /* turn v about an axis at right angles to it (any, picked by r) by angle a */
  function bend(v          , a        , r              )           {
    const helper = abs(v[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], e1 = unit(cross(v, helper)), e2 = cross(v, e1), ph = r() * 2 * Math.PI;
    const ax = add(mul(e1, Math.cos(ph)), mul(e2, Math.sin(ph)));
    return unit(add(mul(v, Math.cos(a)), mul(cross(ax, v), Math.sin(a))));
  }
  /* A stick or a branch made at random (seeded): o.len (m, along its main line), o.r (m, at its butt), o.twigs (how many),
     o.green (from a living tree). -> its pieces [{a, b, r0, r1}] from its butt, in metres. */
  function stickMake(seed        , o     )      {
    const r = rng(seed), K = SO.stick, R = (lo        , hi        ) => lo + (hi - lo) * r();
    const L = o && o.len || R(0.5, 2.2), r0 = o && o.r || R(0.012, 0.045), nTw = o && o.twigs != null ? o.twigs : Math.floor(R(0, 4));
    const segs        = [];
    let p = [0, 0, 0], d = [1, 0, 0], done = 0;
    const main        = [];
    while (done < L - 1e-6) {
      const l = Math.min(L - done, R(K.piece[0], K.piece[1])), a = p, b = add(p, mul(d, l));
      const ra = r0 * (1 - (1 - K.tip) * done / L), rb = r0 * (1 - (1 - K.tip) * (done + l) / L);
      const s = { a, b, r0: ra, r1: rb, main: true };
      segs.push(s); main.push(s);
      p = b; done += l; d = bend(d, R(0, K.crook), r);
    }
    /* the twigs: off the main line in its first four fifths, thinner than where they leave it */
    for (let i = 0; i < nTw && main.length > 1; i++) {
      const at = main[Math.min(main.length - 2, Math.floor(r() * main.length * 0.8))], dir = unit(sub(at.b, at.a));
      let q = at.b, dd = bend(dir, R(K.twig.angle[0], K.twig.angle[1]), r);
      const tl = R(K.twig.len[0], K.twig.len[1]) * Math.min(1, L), rr = at.r1 * R(K.twig.share[0], K.twig.share[1]);
      const n = 1 + Math.floor(r() * 2);
      for (let k = 0; k < n; k++) {
        const l = tl / n, b = add(q, mul(dd, l)), ra = rr * (1 - 0.5 * k / n), rb = rr * (1 - 0.5 * (k + 1) / n);
        segs.push({ a: q, b, r0: ra, r1: Math.max(0.003, rb), main: false });
        q = b; dd = bend(dd, R(0, K.crook), r);
      }
    }
    return { segs, len: L, r0, green: !!(o && o.green), seed };
  }
  SO.stickMake = stickMake;
  /* A stick as a body: each length a solid cylinder of its mean girth (a cone's volume) for its mass and turning weight */
  function stickBody(st     , rho        )      {
    let m = 0;
    const c = [0, 0, 0], list        = [];
    for (const s of st.segs) {
      const L = len(sub(s.b, s.a)), v = Math.PI * L * (s.r0 * s.r0 + s.r0 * s.r1 + s.r1 * s.r1) / 3, mm = v * rho;
      const mid = mul(add(s.a, s.b), 0.5);
      list.push({ s, L, mm, mid, rb: sqrt((s.r0 * s.r0 + s.r0 * s.r1 + s.r1 * s.r1) / 3) });
      m += mm; for (let i = 0; i < 3; i++) c[i] += mm * mid[i];
    }
    for (let i = 0; i < 3; i++) c[i] /= m;
    const J = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (const q of list) {
      const u = unit(sub(q.s.b, q.s.a)), It = q.mm * (3 * q.rb * q.rb + q.L * q.L) / 12, Ia = q.mm * q.rb * q.rb / 2, dd = sub(q.mid, c), d2 = dot(dd, dd);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++)
        J[i][j] += (i === j ? It : 0) + (Ia - It) * u[i] * u[j] + q.mm * ((i === j ? d2 : 0) - dd[i] * dd[j]);
    }
    const PR = principal(J), Q = PR.Q;
    const segs = st.segs.map((s     ) => ({ a: toAxes(Q, c, s.a), b: toAxes(Q, c, s.b), r0: s.r0, r1: s.r1, main: s.main }));
    /* where it touches: four points round each joint and end of its main line (at right angles to it), and each twig's tip */
    const pts             = [];
    const ring = (p          , d          , rr        ) => {
      const helper = abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], e1 = unit(cross(d, helper)), e2 = cross(d, e1);
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; pts.push(add(p, add(mul(e1, rr * Math.cos(a)), mul(e2, rr * Math.sin(a))))); }
    };
    const mainS = segs.filter((s     ) => s.main);
    mainS.forEach((s     , i        ) => { const d = unit(sub(s.b, s.a)); if (i === 0) { ring(s.a, d, s.r0); pts.push(s.a); } ring(s.b, d, s.r1); });
    if (mainS.length) pts.push(mainS[mainS.length - 1].b);
    for (const s of segs) if (!s.main) pts.push(s.b);
    return bodyOut(m, PR, pts, {
      geo: { kind: 'stick', segs, pieces: segs.map((s     ) => ({ a: s.a, b: s.b, r: Math.max(s.r0, s.r1) })), len: st.len, r0: st.r0, seed: st.seed, Q, J },
    });
  }
  SO.stickBody = stickBody;

  /* ---- the kinds, and making them --------------------------------------------------------------------------------------- */
  TH.kinds.solid = { name: 'Solid', shape: 'poly', l: 0.2, w: 0.2, h: 0.2, m: 1, mat: 'wood', battle: 'wood', hp: 30, carry: 'hand', f: 12, zeta: 0.45 };
  TH.kinds.stick = { name: 'Stick', shape: 'stick', l: 1, w: 0.05, h: 0.05, m: 1, mat: 'wood', battle: 'wood', hp: 8, carry: 'hand', f: 10, zeta: 0.5 };

  /* A regular solid or a star put in the battle: name (SO.sets), at {x, y, z?, yaw?, ...}, o {size (m: its farthest corner
     from its middle), mat ('wood', 'steel', 'stone'), density} */
  P.solidAdd = function (           name        , at     , o      )      {
    if (!SO.on || !SO.sets[name]) return null;
    o = o || {};
    const mat = o.mat || 'wood', rho = o.density || SO.density[mat] || 600;
    const B = solidBody(name, o.size || SO.size, rho);
    if (!B) return null;
    const t = this.thingAdd('solid', at, { body: B, mat: mat === 'stone' ? 'wood' : mat, label: (o.label || SO.sets[name].name), awake: o.awake });
    if (t) { t.solid = name; SO.stats.made++; }
    return t;
  };
  /* A stick or a branch put in the battle: seed (its shape), at, o {len, r, twigs, green} */
  P.stickAdd = function (           seed        , at     , o      )      {
    if (!SO.on) return null;
    o = o || {};
    const st = stickMake(seed, o), rho = o.density || SO.density[st.green ? 'green' : 'dead'];
    const B = stickBody(st, rho);
    const word = st.segs.length > st.segs.filter((s     ) => s.main).length ? (st.len > 1.2 ? 'Branch' : 'Forked stick') : 'Stick';
    const t = this.thingAdd('stick', at, { body: B, mat: 'wood', label: o.label || word, awake: o.awake });
    if (t) { t.stick = st; SO.stats.sticks++; }
    return t;
  };

  /* ---- what meets it: inside one of its pieces --------------------------------------------------------------------------

     For things.ts touchPair: is the point (x, y, z) inside thing u, and if so the way out of it (the face it came in by:
     the one its point a substep ago was outside of, and of those the nearest) and how deep. Fills IN like things.ts inBox
     does (nx, ny, nz world, d). lx, ly, lz: where the point was a substep ago. */
  S.solidInside = function (u     , x        , y        , z        , lx        , ly        , lz        , IN     )          {
    const g = u.geo, R = u.R;
    if (!g) return false;
    const dx = x - u.px, dy = y - u.py, dz = z - u.pz, ex = lx - u.px, ey = ly - u.py, ez = lz - u.pz;
    const a = R[0] * dx + R[3] * dy + R[6] * dz, b = R[1] * dx + R[4] * dy + R[7] * dz, c = R[2] * dx + R[5] * dy + R[8] * dz;
    const a0 = R[0] * ex + R[3] * ey + R[6] * ez, b0 = R[1] * ex + R[4] * ey + R[7] * ez, c0 = R[2] * ex + R[5] * ey + R[8] * ez;
    let best = Infinity, nx = 0, ny = 0, nz = 0;
    if (g.kind === 'stick') {
      for (const pc of g.pieces) {
        const sx = pc.b[0] - pc.a[0], sy = pc.b[1] - pc.a[1], sz = pc.b[2] - pc.a[2], ss = sx * sx + sy * sy + sz * sz;
        let k = ss > 0 ? ((a - pc.a[0]) * sx + (b - pc.a[1]) * sy + (c - pc.a[2]) * sz) / ss : 0;
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const qx = a - pc.a[0] - sx * k, qy = b - pc.a[1] - sy * k, qz = c - pc.a[2] - sz * k, d = sqrt(qx * qx + qy * qy + qz * qz);
        if (!(d < pc.r)) continue;
        const dep = pc.r - d;
        if (dep < best) { best = dep; if (d > 1e-9) { nx = qx / d; ny = qy / d; nz = qz / d; } else { nx = 0; ny = 0; nz = 1; } }
      }
    } else {
      for (const pc of g.pieces) {
        let worst = -Infinity, wi = -1, came = Infinity, ci = -1;
        for (let i = 0; i < pc.length; i++) {
          const pl = pc[i], e = pl[0] * a + pl[1] * b + pl[2] * c - pl[3];
          if (e > worst) { worst = e; wi = i; }
          /* a face its point was outside of a substep ago: the way it came in */
          const e0 = pl[0] * a0 + pl[1] * b0 + pl[2] * c0 - pl[3];
          if (e0 >= 0 && -e < came) { came = -e; ci = i; }
        }
        if (!(worst < 0)) continue;
        const j = ci >= 0 ? ci : wi, dep = ci >= 0 ? came : -worst;
        if (dep < best) { best = dep; nx = pc[j][0]; ny = pc[j][1]; nz = pc[j][2]; }
      }
    }
    if (!(best < Infinity)) return false;
    SO.stats.inside++;
    IN.d = best; IN.nx = R[0] * nx + R[1] * ny + R[2] * nz; IN.ny = R[3] * nx + R[4] * ny + R[5] * nz; IN.nz = R[6] * nx + R[7] * ny + R[8] * nz;
    IN.f = -1;
    return true;
  };
})(typeof window !== 'undefined' ? window : globalThis);

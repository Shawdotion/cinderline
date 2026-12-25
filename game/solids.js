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
  const DM = root.CinderDMath;   // the battle's own maths: the same bits in every browser (dmath.ts)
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
      on.sort((p, q) => DM.atan2(dot(sub(V[p], c), e2), dot(sub(V[p], c), e1)) - DM.atan2(dot(sub(V[q], c), e2), dot(sub(V[q], c), e1)));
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
    /* (Small things in the hand) its corners, its faces and its edges, each edge with the faces either side of it: what two of them meet by (polyMeet) */
    const E        = [], seenE = new Map             ();
    if (!star) F.forEach((f     , i        ) => { for (let q = 0; q < f.idx.length; q++) { const a = f.idx[q], b = f.idx[(q + 1) % f.idx.length], key = a < b ? a + ',' + b : b + ',' + a, was = seenE.get(key); if (was) was.f1 = i; else { const e = { a, b, f0: i, f1: i }; seenE.set(key, e); E.push(e); } } });
    /* to the size asked: the farthest point R from the middle */
    let far = 0;
    for (const p of pts) far = Math.max(far, len(p));
    const k = R / far;
    return {
      hull: star ? null : { V: V.map(p => mul(p, k)), F: F.map((f     ) => ({ n: f.n, d: f.d * k, v: f.idx })), E },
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
    const H = G.hull && { V: G.hull.V.map((p          ) => toAxes(Q, c, p)), F: G.hull.F.map((f     ) => ({ n: dirAxes(Q, f.n), d: f.d - dot(f.n, c), v: f.v })), E: G.hull.E };
    return bodyOut(M.m, PR, G.pts.map((p          ) => toAxes(Q, c, p)), {
      geo: { kind: 'poly', name, star: G.star, tris, pieces, edge: G.edge, R, V: M.V, Q, J: M.J, hull: H },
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
    const ax = add(mul(e1, DM.cos(ph)), mul(e2, DM.sin(ph)));
    return unit(add(mul(v, DM.cos(a)), mul(cross(ax, v), DM.sin(a))));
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
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; pts.push(add(p, add(mul(e1, rr * DM.cos(a)), mul(e2, rr * DM.sin(a))))); }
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

  /* ---- (Small things in the hand) round things: a ball, and a thing turned on a lathe ------------------------------------

     A ball touches by its nearest point (things.ts poles and ballPair below). A bottle, a jar, a cup: a line of radii along
     its own x (its profile, from its foot to its lip), turned about that axis. Its mass, middle and turning weight are given
     by whoever makes it (hand-props.ts: glass is a shell, not a solid). */
  function ballBody(r        , m        , k         )      {
    const I = (k || 0.4) * m * r * r, pts             = [[0, 0, -r], [0, 0, -r], [0, 0, r], [r, 0, 0], [-r, 0, 0], [0, r, 0], [0, -r, 0]];
    return bodyOut(m, { I: [I, I, I] }, pts, { geo: { kind: 'ball', r, R: r } });
  }
  SO.ballBody = ballBody;
  /* prof: [[x, radius], ...] from its middle, x rising; m (kg); I: [along its axis, across it, across it] */
  function roundBody(prof            , m        , I          , extra      )      {
    const pts             = [], n = 8;
    let R = 0;
    prof.forEach((p, i) => {
      R = Math.max(R, sqrt(p[0] * p[0] + p[1] * p[1]));
      /* rings where it can touch: its foot, its lip and wherever its side turns outward (a shoulder, a bulge) */
      const a = prof[i - 1], b = prof[i + 1];
      const out = !a || !b || (p[1] - a[1]) * (b[0] - p[0]) > (b[1] - p[1]) * (p[0] - a[0]) + 1e-9;
      if (!out || !(p[1] > 0.002)) return;
      for (let k = 0; k < n; k++) { const t = (k + (i % 2) * 0.5) / n * 2 * Math.PI; pts.push([p[0], p[1] * DM.cos(t), p[1] * DM.sin(t)]); }
    });
    return bodyOut(m, { I }, pts, { geo: Object.assign({ kind: 'round', prof: prof.map(p => p.slice()), R }, extra || {}) });
  }
  SO.roundBody = roundBody;

  /* ---- the nearest point of a thing to a point ----------------------------------------------------------------------------

     q in the thing's own axes, from its middle -> { p (on its surface), n (the way out of it there), d (m between them; less
     than nothing inside it) }. Exact for every kind of shape: a ball; a round thing by the nearest place on its profile; a
     solid or a star by the nearest of its triangles, inside when it is inside one of its convex pieces; a stick by its
     lengths; anything else by its box. What a hand touches, what an eye's line meets and what a ball rolls on all ask it. */
  const triN = (t            ) => unit(cross(sub(t[1], t[0]), sub(t[2], t[0])));
  function onSeg(q          , a          , b          )           {
    const s = sub(b, a), ss = dot(s, s); let k = ss > 0 ? dot(sub(q, a), s) / ss : 0; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return add(a, mul(s, k));
  }
  /* the point of a triangle nearest q (Ericson's regions) */
  function onTri(q          , a          , b          , c          )           {
    const ab = sub(b, a), ac = sub(c, a), ap = sub(q, a), d1 = dot(ab, ap), d2 = dot(ac, ap);
    if (d1 <= 0 && d2 <= 0) return a;
    const bp = sub(q, b), d3 = dot(ab, bp), d4 = dot(ac, bp);
    if (d3 >= 0 && d4 <= d3) return b;
    const vc = d1 * d4 - d3 * d2;
    if (vc <= 0 && d1 >= 0 && d3 <= 0) return add(a, mul(ab, d1 / (d1 - d3)));
    const cp = sub(q, c), d5 = dot(ab, cp), d6 = dot(ac, cp);
    if (d6 >= 0 && d5 <= d6) return c;
    const vb = d5 * d2 - d1 * d6;
    if (vb <= 0 && d2 >= 0 && d6 <= 0) return add(a, mul(ac, d2 / (d2 - d6)));
    const va = d3 * d6 - d5 * d4;
    if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) return add(b, mul(sub(c, b), (d4 - d3) / ((d4 - d3) + (d5 - d6))));
    const den = 1 / (va + vb + vc);
    return add(a, add(mul(ab, vb * den), mul(ac, vc * den)));
  }
  SO.onSeg = onSeg; SO.onTri = onTri;
  function nearestIn(t     , q          )      {
    const g = t.geo;
    if (g && g.kind === 'ball') {
      const l = len(q), n = l > 1e-9 ? mul(q, 1 / l) : [0, 0, 1];
      return { p: mul(n, g.r), n, d: l - g.r };
    }
    if (g && g.kind === 'round') {
      const F = g.prof, rho = sqrt(q[1] * q[1] + q[2] * q[2]), x = q[0], e = rho > 1e-9 ? [q[1] / rho, q[2] / rho] : [1, 0], N = F.length;
      let best = Infinity, bx = 0, br = 0, nx = 0, nr = 0;
      const seg = (x0        , r0        , x1        , r1        ) => {
        const sx = x1 - x0, sr = r1 - r0, ss = sx * sx + sr * sr; if (!(ss > 0)) return;
        let k = ((x - x0) * sx + (rho - r0) * sr) / ss; k = k < 0 ? 0 : k > 1 ? 1 : k;
        const px = x0 + sx * k, pr = r0 + sr * k, d = (x - px) ** 2 + (rho - pr) ** 2;
        if (d < best) { best = d; bx = px; br = pr; const l = sqrt(ss); nx = -sr / l; nr = sx / l; }
      };
      seg(F[0][0], 0, F[0][0], F[0][1]);
      for (let i = 0; i + 1 < N; i++) seg(F[i][0], F[i][1], F[i + 1][0], F[i + 1][1]);
      seg(F[N - 1][0], F[N - 1][1], F[N - 1][0], 0);
      let ins = false;
      for (let i = 0; i + 1 < N; i++) if (x >= F[i][0] && x <= F[i + 1][0]) { const k = (x - F[i][0]) / Math.max(1e-12, F[i + 1][0] - F[i][0]); if (rho < F[i][1] + (F[i + 1][1] - F[i][1]) * k) ins = true; }
      const d = sqrt(best);
      if (!ins && d > 1e-6) { nx = (x - bx) / d; nr = (rho - br) / d; }
      return { p: [bx, br * e[0], br * e[1]], n: [nx, nr * e[0], nr * e[1]], d: ins ? -d : d };
    }
    if (g && g.kind === 'stick') {
      let d = Infinity, bp = q, bn = [0, 0, 1];
      for (const pc of g.pieces) {
        const a = onSeg(q, pc.a, pc.b), v = sub(q, a), l = len(v), e = l - pc.r;
        if (e < d) { d = e; bn = l > 1e-9 ? mul(v, 1 / l) : [0, 0, 1]; bp = add(a, mul(bn, pc.r)); }
      }
      return { p: bp, n: bn, d };
    }
    if (g && g.kind === 'poly') {
      let d = Infinity, bp = q, bt      = null;
      for (const tr of g.tris) { const c = onTri(q, tr[0], tr[1], tr[2]), v = sub(q, c), e = dot(v, v); if (e < d) { d = e; bp = c; bt = tr; } }
      d = sqrt(d);
      const ins = g.pieces.some((pc            ) => pc.every(pl => pl[0] * q[0] + pl[1] * q[1] + pl[2] * q[2] < pl[3]));
      return { p: bp, n: ins || d < 1e-6 ? triN(bt) : mul(sub(q, bp), 1 / d), d: ins ? -d : d };
    }
    const bo = t.box, c = [0, 0, 0]; let ins = true;
    for (let i = 0; i < 3; i++) { const lo = bo[3 + i] - bo[i], hi = bo[3 + i] + bo[i]; c[i] = q[i] < lo ? lo : q[i] > hi ? hi : q[i]; if (q[i] < lo || q[i] > hi) ins = false; }
    if (!ins) { const v = sub(q, c), l = len(v) || 1; return { p: c, n: mul(v, 1 / l), d: l }; }
    let k = 0, bd = Infinity, sg = 1;
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const e = abs(bo[3 + i] + s * bo[i] - q[i]); if (e < bd) { bd = e; k = i; sg = s; } }
    const n = [0, 0, 0]; n[k] = sg; c[k] = bo[3 + k] + sg * bo[k];
    return { p: c, n, d: -bd };
  }
  SO.nearestIn = nearestIn;
  /* the same for a point of the world, all of it in the world: { p, n, d, at (the place in the thing's own axes), an (its way out there) } */
  SO.nearest = function (t     , w          )      {
    const R = t.R, dx = w[0] - t.px, dy = w[1] - t.py, dz = w[2] - t.pz;
    const N = nearestIn(t, [R[0] * dx + R[3] * dy + R[6] * dz, R[1] * dx + R[4] * dy + R[7] * dz, R[2] * dx + R[5] * dy + R[8] * dz]), a = N.p, n = N.n;
    return {
      p: [t.px + R[0] * a[0] + R[1] * a[1] + R[2] * a[2], t.py + R[3] * a[0] + R[4] * a[1] + R[5] * a[2], t.pz + R[6] * a[0] + R[7] * a[1] + R[8] * a[2]],
      n: [R[0] * n[0] + R[1] * n[1] + R[2] * n[2], R[3] * n[0] + R[4] * n[1] + R[5] * n[2], R[6] * n[0] + R[7] * n[1] + R[8] * n[2]], d: N.d, at: a, an: n,
    };
  };
  /* A ball t against any other thing u (things.ts touchPair): at the ball's nearest point to it, by the thing's own surface */
  S.ballPair = function (t     , u     , h        , contact     , addAt     , velAt     , mu        )         {
    const N = SO.nearest(u, [t.px, t.py, t.pz]), d = t.ball - N.d;
    if (!(d > 0)) return 0;
    const x = N.p[0], y = N.p[1], z = N.p[2], n = N.n;
    /* its bristle is the pole's nearest that way (a ball between two things has one on each) */
    const ax = abs(n[0]), ay = abs(n[1]), az = abs(n[2]), i = az >= ax && az >= ay ? (n[2] > 0 ? 1 : 2) : ax >= ay ? (n[0] < 0 ? 3 : 4) : (n[1] < 0 ? 5 : 6);
    const uv = velAt(u, x, y, z), ux = uv[0], uy = uv[1], uz = uv[2], first = t.ah[i] === 0 || t.ah[i] === 4;
    const F = contact(t, i, x, y, z, n[0], n[1], n[2], d, ux, uy, uz, mu, Math.min(t.m, u.m), 4, u, h, first, u, null);
    if (F[0] || F[1] || F[2]) {
      addAt(u, x, y, z, -F[0], -F[1], -F[2]);
      if (u.asleep) {
        const pv = velAt(t, x, y, z), into = -((pv[0] - ux) * n[0] + (pv[1] - uy) * n[1] + (pv[2] - uz) * n[2]);
        /* (a ball come to rest on a sleeper leaves it asleep: only a knock, or a push past what holds it, wakes it) */
        if (into > TH.touch.v && t.m * into > 0.02 * u.m) u.wakeNow = true;
      }
    }
    return 1;
  };

  /* ---- two shapes ------------------------------------------------------------------------------------------------------------

     (Small things in the hand) Two solids with flat faces touch face on face, face on edge, face on corner, or edge across
     edge, and only some of that puts a corner of the one inside the other: two cubes set square on each other have none
     there, and sank into one another. They are apart if there is a line along which they do not overlap, and for two convex
     solids it is enough to try the way out of each face of each and the way across each edge of the one and each of the
     other (the separating axis test; an edge pair counts only if the arcs its edges' faces make on the sphere of all
     directions cross, D. Gregorius's test). If they overlap along all of them, the one they overlap least along is the way
     they press on each other, and where they press is the one's face cut to the other's.

     At the speed of a throw a cube is 3 cm into another before it is seen to touch, and may by then overlap less along some
     other way than the one it came by: a way they did not overlap along a substep before is taken before one they did. */
  const WH = new WeakMap          ();
  /* its corners (v), the ways out of its faces (n, d) and round its edges (x) in the world, kept for the substep */
  function hullNow(t     , sub        )      {
    const G = t.geo.hull, nv = G.V.length, nf = G.F.length, ne = G.E.length;
    let W = WH.get(t);
    if (!W) {
      W = { sub: -1, v: new Float64Array(3 * nv), n: new Float64Array(3 * nf), d: new Float64Array(nf), x: new Float64Array(3 * ne) };
      WH.set(t, W);
    }
    if (W.sub === sub) return W;
    W.sub = sub;
    const R = t.R, v = W.v, n = W.n, x = W.x;
    for (let i = 0; i < nv; i++) {
      const p = G.V[i], j = 3 * i;
      v[j] = t.px + R[0] * p[0] + R[1] * p[1] + R[2] * p[2]; v[j + 1] = t.py + R[3] * p[0] + R[4] * p[1] + R[5] * p[2]; v[j + 2] = t.pz + R[6] * p[0] + R[7] * p[1] + R[8] * p[2];
    }
    for (let i = 0; i < nf; i++) {
      const q = G.F[i].n, j = 3 * i;
      n[j] = R[0] * q[0] + R[1] * q[1] + R[2] * q[2]; n[j + 1] = R[3] * q[0] + R[4] * q[1] + R[5] * q[2]; n[j + 2] = R[6] * q[0] + R[7] * q[1] + R[8] * q[2];
      W.d[i] = G.F[i].d + n[j] * t.px + n[j + 1] * t.py + n[j + 2] * t.pz;
    }
    for (let i = 0; i < ne; i++) {
      const e = G.E[i], a = 3 * e.f0, b = 3 * e.f1, j = 3 * i;
      x[j] = n[b + 1] * n[a + 2] - n[b + 2] * n[a + 1]; x[j + 1] = n[b + 2] * n[a] - n[b] * n[a + 2]; x[j + 2] = n[b] * n[a + 1] - n[b + 1] * n[a];
    }
    return W;
  }
  /* where they press: n (the way t is pushed), P the places, D how deep each is, c how many; key says by what (a face of t's,
     of u's, or two edges), for the next substep */
  const MT      = { n: [0, 0, 0], P: Array.from({ length: 24 }, () => [0, 0, 0]), D: new Float64Array(24), c: 0, key: -1 };
  let CA = new Float64Array(96), CB = new Float64Array(96);
  const VA = [0, 0, 0];
  S.polyMeet = function (t     , u     , sub        , h        , velAt     , last        )      {
    const A = hullNow(t, sub), B = hullNow(u, sub), GA = t.geo.hull, GB = u.geo.hull;
    let bs = -Infinity, bk = -1, bc = false, sep = 0;
    /* one way tried: how far apart along it (s, under 0), the place (x, y, z) and the way (n, out of t if sg is 1); true if they are apart along it */
    const tried = (s        , key        , less        , nx        , ny        , nz        , sg        , x        , y        , z        )          => {
      if (s >= 0) return true;
      const a = velAt(t, x, y, z); VA[0] = a[0]; VA[1] = a[1]; VA[2] = a[2];
      const b = velAt(u, x, y, z), came = s - sg * ((b[0] - VA[0]) * nx + (b[1] - VA[1]) * ny + (b[2] - VA[2]) * nz) * h >= -1e-5;
      const score = (key === last ? 0.6 * s + 1e-4 : s) - less;
      if (came && !bc || came === bc && score > bs) { bs = score; bk = key; bc = came; sep = s; MT.n[0] = -sg * nx; MT.n[1] = -sg * ny; MT.n[2] = -sg * nz; }
      return false;
    };
    for (let w = 0; w < 2; w++) {
      const X = w ? B : A, Y = w ? A : B, nf = X.d.length, nv = Y.v.length, v = Y.v, n = X.n;
      for (let i = 0; i < nf; i++) {
        const nx = n[3 * i], ny = n[3 * i + 1], nz = n[3 * i + 2]; let lo = Infinity, at = 0;
        for (let j = 0; j < nv; j += 3) { const e = nx * v[j] + ny * v[j + 1] + nz * v[j + 2]; if (e < lo) { lo = e; at = j; } }
        if (tried(lo - X.d[i], w * 1000 + i, 0, nx, ny, nz, w ? -1 : 1, v[at], v[at + 1], v[at + 2])) return null;
      }
    }
    const xa = A.x, xb = B.x, na = A.n, nb = B.n, va = A.v, vb = B.v;
    for (let i = 0; i < GA.E.length; i++) {
      const e = GA.E[i], a0 = 3 * e.f0, a1 = 3 * e.f1, ux = xa[3 * i], uy = xa[3 * i + 1], uz = xa[3 * i + 2], pa = 3 * e.a, qa = 3 * e.b;
      const dx = va[qa] - va[pa], dy = va[qa + 1] - va[pa + 1], dz = va[qa + 2] - va[pa + 2];
      for (let j = 0; j < GB.E.length; j++) {
        const f = GB.E[j], b0 = 3 * f.f0, b1 = 3 * f.f1, cba = -(nb[b0] * ux + nb[b0 + 1] * uy + nb[b0 + 2] * uz), dba = -(nb[b1] * ux + nb[b1 + 1] * uy + nb[b1 + 2] * uz);
        if (!(cba * dba < 0)) continue;
        const wx = xb[3 * j], wy = xb[3 * j + 1], wz = xb[3 * j + 2], adc = na[a0] * wx + na[a0 + 1] * wy + na[a0 + 2] * wz, bdc = na[a1] * wx + na[a1 + 1] * wy + na[a1 + 2] * wz;
        if (!(adc * bdc < 0 && cba * bdc > 0)) continue;
        const pb = 3 * f.a, qb = 3 * f.b, ex = vb[qb] - vb[pb], ey = vb[qb + 1] - vb[pb + 1], ez = vb[qb + 2] - vb[pb + 2];
        let nx = dy * ez - dz * ey, ny = dz * ex - dx * ez, nz = dx * ey - dy * ex; const l = sqrt(nx * nx + ny * ny + nz * nz);
        if (l * l < 1e-4 * (dx * dx + dy * dy + dz * dz) * (ex * ex + ey * ey + ez * ez)) continue;   // (the same way as each other: the faces have it)
        nx /= l; ny /= l; nz /= l;
        if (nx * (va[pa] - t.px) + ny * (va[pa + 1] - t.py) + nz * (va[pa + 2] - t.pz) < 0) { nx = -nx; ny = -ny; nz = -nz; }
        if (tried(nx * (vb[pb] - va[pa]) + ny * (vb[pb + 1] - va[pa + 1]) + nz * (vb[pb + 2] - va[pa + 2]), 2000 + i * 64 + j, 3e-4, nx, ny, nz, 1, vb[pb], vb[pb + 1], vb[pb + 2])) return null;
      }
    }
    MT.key = bk; MT.c = 0;
    const n = MT.n;
    if (bk >= 2000) {
      /* edge across edge: where the two come nearest */
      const e = GA.E[(bk - 2000) >> 6], f = GB.E[(bk - 2000) & 63], a = 3 * e.a, a2 = 3 * e.b, b = 3 * f.a, b2 = 3 * f.b;
      const d1 = [va[a2] - va[a], va[a2 + 1] - va[a + 1], va[a2 + 2] - va[a + 2]], d2 = [vb[b2] - vb[b], vb[b2 + 1] - vb[b + 1], vb[b2 + 2] - vb[b + 2]], r = [va[a] - vb[b], va[a + 1] - vb[b + 1], va[a + 2] - vb[b + 2]];
      const aa = dot(d1, d1), ee = dot(d2, d2), bb = dot(d1, d2), cc = dot(d1, r), ff = dot(d2, r), den = aa * ee - bb * bb;
      let s = den > 1e-12 ? (bb * ff - cc * ee) / den : 0.5; s = s < 0 ? 0 : s > 1 ? 1 : s; let q = (bb * s + ff) / ee; q = q < 0 ? 0 : q > 1 ? 1 : q;
      const p = MT.P[0]; for (let i = 0; i < 3; i++) p[i] = 0.5 * (va[a + i] + d1[i] * s + vb[b + i] + d2[i] * q);
      MT.D[0] = -sep; MT.c = 1; return MT;
    }
    /* a face: the other's face that looks most against it, cut to its sides */
    const own = bk < 1000, X = own ? A : B, Y = own ? B : A, GX = own ? GA : GB, GY = own ? GB : GA, i = bk % 1000, F = GX.F[i].v, nx = X.n[3 * i], ny = X.n[3 * i + 1], nz = X.n[3 * i + 2], d = X.d[i];
    let k = 0, lo = Infinity; for (let j = 0; j < Y.d.length; j++) { const e = nx * Y.n[3 * j] + ny * Y.n[3 * j + 1] + nz * Y.n[3 * j + 2]; if (e < lo) { lo = e; k = j; } }
    let c = 0; for (const j of GY.F[k].v) { CA[c] = Y.v[3 * j]; CA[c + 1] = Y.v[3 * j + 1]; CA[c + 2] = Y.v[3 * j + 2]; c += 3; }
    for (let q = 0; q < F.length && c; q++) {
      const a = 3 * F[q], b = 3 * F[(q + 1) % F.length], ex = X.v[b] - X.v[a], ey = X.v[b + 1] - X.v[a + 1], ez = X.v[b + 2] - X.v[a + 2];
      const mx = ey * nz - ez * ny, my = ez * nx - ex * nz, mz = ex * ny - ey * nx, md = mx * X.v[a] + my * X.v[a + 1] + mz * X.v[a + 2]; let o = 0;
      for (let j = 0; j < c; j += 3) {
        const m = j + 3 < c ? j + 3 : 0, s0 = mx * CA[j] + my * CA[j + 1] + mz * CA[j + 2] - md, s1 = mx * CA[m] + my * CA[m + 1] + mz * CA[m + 2] - md;
        if (s0 <= 0 && o < 90) { CB[o] = CA[j]; CB[o + 1] = CA[j + 1]; CB[o + 2] = CA[j + 2]; o += 3; }
        if (s0 * s1 < 0 && o < 90) { const f = s0 / (s0 - s1); CB[o] = CA[j] + (CA[m] - CA[j]) * f; CB[o + 1] = CA[j + 1] + (CA[m + 1] - CA[j + 1]) * f; CB[o + 2] = CA[j + 2] + (CA[m + 2] - CA[j + 2]) * f; o += 3; }
      }
      const s = CA; CA = CB; CB = s; c = o;
    }
    for (let j = 0; j < c && MT.c < 24; j += 3) {
      const e = d - nx * CA[j] - ny * CA[j + 1] - nz * CA[j + 2]; if (!(e > 0)) continue;
      const p = MT.P[MT.c]; p[0] = CA[j] + 0.5 * e * nx; p[1] = CA[j + 1] + 0.5 * e * ny; p[2] = CA[j + 2] + 0.5 * e * nz; MT.D[MT.c++] = e;
    }
    if (!MT.c) {
      /* (nothing of that face over this one: the corner that is deepest) */
      let at = 0; lo = Infinity; for (let j = 0; j < Y.v.length; j += 3) { const e = nx * Y.v[j] + ny * Y.v[j + 1] + nz * Y.v[j + 2]; if (e < lo) { lo = e; at = j; } }
      const p = MT.P[0], e = d - lo; p[0] = Y.v[at] + 0.5 * e * nx; p[1] = Y.v[at + 1] + 0.5 * e * ny; p[2] = Y.v[at + 2] + 0.5 * e * nz; MT.D[0] = e; MT.c = 1;
    }
    return MT;
  };

  /* ---- the kinds, and making them --------------------------------------------------------------------------------------- */
  /* (Small things in the hand) f 32 Hz, not the 12 of a crate: at 12 a cube lay 1.7 mm into the table, and one let fall on it from the height of a hand
     went in by 4 cm, more than half of itself, before it came up again */
  TH.kinds.solid = { name: 'Solid', shape: 'poly', l: 0.2, w: 0.2, h: 0.2, m: 1, mat: 'wood', battle: 'wood', hp: 30, carry: 'hand', f: 32, zeta: 0.45 };
  TH.kinds.stick = { name: 'Stick', shape: 'stick', l: 1, w: 0.05, h: 0.05, m: 1, mat: 'wood', battle: 'wood', hp: 8, carry: 'hand', f: 10, zeta: 0.5 };

  /* A regular solid or a star put in the battle: name (SO.sets), at {x, y, z?, yaw?, ...}, o {size (m: its farthest corner
     from its middle), mat ('wood', 'steel', 'stone'), density} */
  P.solidAdd = function (           name        , at     , o      )      {
    if (!SO.on || !SO.sets[name]) return null;
    o = o || {};
    const mat = o.mat || 'wood', rho = o.density || SO.density[mat] || 600;
    const B = solidBody(name, o.size || SO.size, rho);
    if (!B) return null;
    const t = this.thingAdd('solid', at, { body: B, mat: mat === 'stone' ? 'wood' : mat, col: o.col, label: (o.label || SO.sets[name].name), awake: o.awake });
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
    if (g.kind === 'round') {
      const N = nearestIn(u, [a, b, c]);
      if (N.d < 0) { best = -N.d; nx = N.n[0]; ny = N.n[1]; nz = N.n[2]; }
    } else if (g.kind === 'ball') return false;   // (met from the ball's side: ballPair)
    else if (g.kind === 'stick') {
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

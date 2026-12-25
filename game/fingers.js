/* GENERATED from src/fingers.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Small things in the hand (piece 1) — how a hand takes a thing: by a corner, an edge, across two faces, round a handle, or whole.

   grips.ts gives a man two hands of his own, each a mass on an arm, and holds a thing by one point with one figure for how
   hard. This file says where on the thing his thumb and fingers go, and from that how hard the hold is and which way.

     WHERE HE LOOKS      the line from his eye meets the thing's true surface (solids.ts nearest: the line is walked along by the
                         distance to the nearest point of the thing, which can never step through it), and what it meets is
                         named: a corner if the line passes close by one, else an edge, else the face, a handle, or the thing
                         whole. A line that passes just beside a corner has found it too: a corner is a point, and an eye is
                         not that steady.
     WHERE THE FINGERS GO  each hold is two to five touches of a fingertip, each on a face, pressing straight into it:
                         CORNER  the thumb on the face turned most toward him, the fore and middle fingers on the two faces
                                 across from it (or both on the one straight across), 14 mm down from the point;
                         EDGE    the thumb on one side of it, two fingers on the other;
                         ACROSS  thumb and fingers on two faces that look away from each other, no further apart than a hand
                                 spans;
                         WRAP    the hand closed round a handle, a neck, a stick, or a thing small enough to fill it;
                         PALM    a flat hand on a big face: it can push, and carry from below, and nothing else.
     HOW HARD IT IS      a fingertip pressing N on a face can push it by N along the way into the face and drag it by mu N along
                         it (Coulomb). So in a direction e, one touch gives at most
                             N ( -n . e + mu sqrt(1 - (n . e)^2) )        (n the way out of the face; never less than nothing)
                         and the hold is the sum of its touches. Pulled straight out of the fingers by a corner whose faces
                         stand at an angle a to its axis, that is  sum N (mu cos a - sin a):  the sharper the corner the
                         better it holds, and one blunter than tan a = mu slides out however hard it is pinched. A
                         tetrahedron's corner (a = 19.5 degrees) holds 80 N, a cube's (35.3) some 20, an icosahedron's (52.6)
                         nothing: that one is taken across its faces, as a man takes it.
     HOW HARD HE PINCHES the thumb against two fingers 110 N, 57 a finger (Mathiowetz and others 1985: a palmar pinch of 24 to 26 lb
                         in men of 20 to 60), the fingers' pushes balanced across the corner's axis, or they would push it
                         sideways out of the hand. Skin and a worn glove drag at 0.7 to 0.95 of the push (EST, inside Johansson
                         and Westling's 1984 range from silk to sandpaper).
     WHICH HOLD HE USES  the one he looks at if it bears the thing's weight two and a half times over; else, by the same place,
                         across two faces; else what it can, and it slips when it must.
     AN EMPTY HAND       is there too: a ball of a palm and fingers 7 cm across that pushes what it meets and is stopped by what it
                         cannot push (a table's top), moved in the things' own substeps (things.ts TH.subs).

   S.fingersModel.on false: a hold is what it was before (grips.ts holdOn and HB.grip). EST unless a source is named. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const TH = S.thingsModel, GM = S.gripsModel, SO = S.solidsModel, HB = S.handleModel;
  if (!TH || !GM || !SO || !HB) return;
  const DM = root.CinderDMath;   // the battle's own maths: the same bits in every browser (dmath.ts)
  const sqrt = Math.sqrt, abs = Math.abs, min = Math.min, max = Math.max;

  const FM      = S.fingersModel = {
    on: true,
    /* what a fingertip's skin, or a worn glove's, drags at on each stuff */
    mu: { wood: 0.85, stone: 0.85, steel: 0.7, glass: 0.75, hide: 0.95, card: 0.75, bag: 0.9 }                          ,
    N: { thumb: 110, finger: 57, palm: 60, press: 150 },   // N: the most each presses (palm: one flat hand; press: two against each other)
    deep: { corner: 0.014, edge: 0.016, side: 0.02 },       // m: how far down from a corner, an edge, the fingertips' middles lie
    span: 0.13,       // m: the widest a hand takes across two faces (EST: a man's hand opens 19 cm from thumb to little finger, and holds hard to two thirds of it)
    whole: 0.065,     // m: a thing no further than this from its middle to its farthest point is caught whole, the hand closed round it
    snap: { corner: 0.022, edge: 0.011, near: 0.02, feet: 0.65, under: 0.6, by: 0.15, guard: 0.05, wide: 0.06 },   // m: how near his eye's line passes a corner, an edge, the thing itself, to have found it; his look on the ground nearer than this (m) is at his feet; how far under it he may mean a thing, and how far beside it (rad); looking at a knife's guard, or the first of its blade, no further than this past its handle's end (m), he means the handle; and how far beside a thing a look that has come in haste still means it
    enough: 2.5,      // times its weight: a hold that bears this is the hold he uses
    r: 0.035,         // m: an empty hand's own size, for what it touches
    wide: 0.085,      // m: across his four fingers: this much of a handle his hand covers
    f: 13, zeta: 0.7, // its give: Hz on the lighter of the two, and its damping
    skin: 0.8,        // its drag on what it slides along
    pad: 0.005,       // m: a fingertip's own hold against turning about the way it presses (its pad's half-width)
    stats: { picks: 0, traced: 0, touches: 0, woken: 0 },
  };

  /* ---- small vectors --------------------------------------------------------------------------------------------------- */
                     
  const sub = (a    , b    )     => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const add = (a    , b    )     => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mul = (a    , k        )     => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a    , b    )         => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a    , b    )     => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a    )         => sqrt(dot(a, a));
  const unit = (a    )     => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const turn = (R          , a    )     => [R[0] * a[0] + R[1] * a[1] + R[2] * a[2], R[3] * a[0] + R[4] * a[1] + R[5] * a[2], R[6] * a[0] + R[7] * a[1] + R[8] * a[2]];
  const back = (R          , a    )     => [R[0] * a[0] + R[3] * a[1] + R[6] * a[2], R[1] * a[0] + R[4] * a[1] + R[7] * a[2], R[2] * a[0] + R[5] * a[1] + R[8] * a[2]];
  /* a place of a thing (its own axes, from its middle) in the world */
  const placeOf = (t     , a    )     => { const q = turn(t.R, a); return [t.px + q[0], t.py + q[1], t.pz + q[2]]; };
  FM.placeOf = placeOf;

  /* ---- a shape's faces, edges and corners, worked out once ----------------------------------------------------------------

     faces: the triangles that share an edge and lie in one plane, joined; { n, d (n . p = d), tris, c (their middle) }.
     edges: where two faces meet standing out (not a valley between two spikes); { a, b, f: [i, j], c (the way out of it, half
     way between them), sn (the sine of each face's angle to that) }.
     corners: where every face about a point falls away from it; { v, c (the way out), f: [the faces about it, in order round], sn, len
     (its shortest edge) }. */
  const FEAT = new WeakMap          ();
  /* a box thing's shape, as faces (a crate, a magazine) */
  function boxTris(b          )         {
    const c = (i        )     => [b[3] + (i & 1 ? b[0] : -b[0]), b[4] + (i & 2 ? b[1] : -b[1]), b[5] + (i & 4 ? b[2] : -b[2])];
    const Q = [[0, 4, 6, 2], [1, 3, 7, 5], [0, 1, 5, 4], [2, 6, 7, 3], [0, 2, 3, 1], [4, 5, 7, 6]], out         = [];
    for (const q of Q) out.push([c(q[0]), c(q[1]), c(q[2])], [c(q[0]), c(q[2]), c(q[3])]);
    return out;
  }
  function features(t     )      {
    const g = t.geo;
    if (g && g.kind !== 'poly') return null;
    const key0 = g || t; let Z = FEAT.get(key0);
    if (Z) return Z;
    const tris         = g ? g.tris : boxTris(t.box), id = (p    ) => p[0].toFixed(5) + ',' + p[1].toFixed(5) + ',' + p[2].toFixed(5);
    const N = tris.map(q => unit(cross(sub(q[1], q[0]), sub(q[2], q[0])))), at = new Map                  (), root0 = tris.map((_, i) => i);
    const find = (i        )         => root0[i] === i ? i : (root0[i] = find(root0[i]));
    const eid = (p    , q    ) => { const a = id(p), b = id(q); return a < b ? a + '|' + b : b + '|' + a; };
    tris.forEach((q, i) => { for (let k = 0; k < 3; k++) { const e = eid(q[k], q[(k + 1) % 3]), L = at.get(e); if (L) L.push(i); else at.set(e, [i]); } });
    for (const L of at.values()) if (L.length === 2 && dot(N[L[0]], N[L[1]]) > 0.9999) root0[find(L[0])] = find(L[1]);
    const F        = [], num = new Map                ();
    tris.forEach((q, i) => {
      const r = find(i); let k = num.get(r);
      if (k == null) { k = F.length; num.set(r, k); F.push({ n: N[i], d: dot(N[i], q[0]), tris: [], c: [0, 0, 0], A: 0 }); }
      const f = F[k], A = len(cross(sub(q[1], q[0]), sub(q[2], q[0]))) / 2;
      f.tris.push(q); f.A += A; f.c = add(f.c, mul(add(add(q[0], q[1]), q[2]), A / 3));
    });
    for (const f of F) f.c = mul(f.c, 1 / (f.A || 1));
    const faceOf = (i        ) => num.get(find(i)) ;
    const E        = [], round = new Map             ();
    for (const [e, L] of at) {
      if (L.length !== 2) continue;
      const i = faceOf(L[0]), j = faceOf(L[1]); if (i === j) continue;
      const q = tris[L[0]]; let a = q[0], b = q[1];
      for (let k = 0; k < 3; k++) if (eid(q[k], q[(k + 1) % 3]) === e) { a = q[k]; b = q[(k + 1) % 3]; }
      const o = tris[L[1]].find(p => id(p) !== id(a) && id(p) !== id(b)) , out = dot(F[i].n, sub(o, a)) < -1e-7;
      for (const p of [a, b]) { const k = id(p); let v = round.get(k); if (!v) round.set(k, v = { v: p, f: new Set        (), ok: true, len: Infinity }); v.f.add(i); v.f.add(j); v.len = min(v.len, len(sub(b, a))); if (!out) v.ok = false; }
      if (!out) continue;
      const c = unit(add(F[i].n, F[j].n));
      E.push({ a, b, f: [i, j], c, sn: dot(c, F[i].n), len: len(sub(b, a)) });
    }
    const C        = [];
    for (const v of round.values()) {
      if (!v.ok || v.f.size < 3) continue;
      const L = [...v.f]            ; let c     = [0, 0, 0]; for (const i of L) c = add(c, F[i].n); c = unit(c);
      const e1 = unit(sub(F[L[0]].n, mul(c, dot(F[L[0]].n, c)))), e2 = cross(c, e1), ang = (i        ) => DM.atan2(dot(F[i].n, e2), dot(F[i].n, e1));
      L.sort((i, j) => ang(i) - ang(j));
      C.push({ v: v.v, c, f: L, sn: L.reduce((s, i) => s + dot(F[i].n, c), 0) / L.length, len: v.len });
    }
    Z = { F, E, C };
    FEAT.set(key0, Z);
    return Z;
  }
  FM.features = features;
  const inFace = (f     , p    )          => f.tris.some((q      ) => len(sub(SO.onTri(p, q[0], q[1], q[2]), p)) < 1e-3);
  /* where on a handle H the middle of his hand goes for the place p of it: the whole of his hand on it, where there is room for one. Half of it on a knife's guard is half on
     its blade, and he had cut himself, picking up by the end of its handle what he only looked at there */
  function onHandle(H     , p    )     {
    const u = sub(H.b, H.a), l = len(u), m = FM.wide / 2; if (l <= 2 * m) return p;
    return add(H.a, mul(u, max(m, min(l - m, dot(sub(p, H.a), u) / l)) / l));
  }

  /* ---- where he looks ------------------------------------------------------------------------------------------------------ */
  /* The line o + s d (d a unit) walked along to thing t: { s, N } where it meets it, or where it passes nearest ({ miss: m }) */
  function trace(t     , o    , d    , far        )      {
    FM.stats.traced++;
    const along = dot(sub([t.px, t.py, t.pz], o), d);
    let s = max(0, along - t.rad - 0.03), best      = null;
    const end = min(far, along + t.rad + 0.03);
    for (let i = 0; i < 64 && s <= end; i++) {
      const N = SO.nearest(t, add(o, mul(d, s)));
      if (!best || N.d < best.miss) best = { s, N, miss: max(0, N.d) };
      if (N.d < 4e-4) { best = { s, N, miss: 0 }; break; }
      s += max(N.d, 1e-3);
    }
    return best;
  }
  FM.trace = trace;
  /* how near the line o + s d passes the place p, and where along it */
  const offLine = (o    , d    , p    )           => { const q = sub(p, o), s = dot(q, d); return [len(sub(q, mul(d, s))), s]; };
  /* and the segment a..b: its nearest point to the line */
  function segLine(o    , d    , a    , b    )      {
    const u = sub(b, a), w = sub(a, o), uu = dot(u, u), ud = dot(u, d), wu = dot(w, u), wd = dot(w, d), den = uu - ud * ud;
    let k = den > 1e-12 ? (ud * wd - wu) / den : 0; k = k < 0 ? 0 : k > 1 ? 1 : k;
    const p = add(a, mul(u, k)), L = offLine(o, d, p);
    return { p, k, d: L[0], s: L[1] };
  }

  /* What his eye's line has found within his reach: { t, what: 'corner' | 'edge' | 'face' | 'hilt' | 'whole', i (which), at (the thing's own
     axes), p (the world), n (the way out of it there, world), s (m from his eye) } or null.
     o: { far (m from the eye), skip (a thing left out), only (a thing alone looked at), near (m: how far beside a thing still finds it; it is taken then as a
     hand takes it without looking twice, by its handle or round its middle) } */
  FM.pick = function (sim     , u     , eye    , dir    , o      )      {
    if (!FM.on || !sim.things) return null;
    FM.stats.picks++;
    const far = o && o.far || 1.15, d = unit(dir), near = max(FM.snap.near, o && o.near || 0);
    let hit      = null, ht      = null;
    for (const t of sim.things) {
      if (o && (o.skip && (t === o.skip || o.skip.indexOf && o.skip.indexOf(t) >= 0) || o.only && t !== o.only)) continue;
      const q = [t.px - eye[0], t.py - eye[1], t.pz - eye[2]], s = dot(q, d);
      if (s < -t.rad || s > far + t.rad) continue;
      const off2 = dot(q, q) - s * s, by = t.held ? FM.snap.near : near, R = t.rad + by;   // (what his other hand holds, only if he looks at it)
      if (off2 > R * R || !FM.canHold(u, t)) continue;
      const L = trace(t, eye, d, far);
      if (!L || L.miss > by) continue;
      /* what the line meets before what it passes beside; of each, the nearest. A crate last: beside a small thing that stands on it, he means that */
      const rank = (L.miss > 0 ? 10 + L.miss : L.s) + (t.rad > 0.3 ? 20 : 0);
      if (!hit || rank < hit.rank) { hit = L; hit.rank = rank; ht = t; }
    }
    /* what stands before it (a table's top, a crate) hides it, as it hides it from his eye */
    if ((!hit || ht.rad > 0.3) && !(o && o.only)) { const low = atFeet(sim, u, eye, d, far, o); if (low) return low; }
    if (!hit) return null;
    const mid = ()      => {
      if (!(hit.miss > 0) || o && o.only) return null; const H = ht.hilt, p = H ? placeOf(ht, mul(add(H.a, H.b), 0.5)) : [ht.px, ht.py, ht.pz], k = FM.pick(sim, u, eye, sub(p, eye), { far: far + ht.rad, only: ht });
      if (k) k.miss = hit.miss; return k;
    };
    if (hit.miss > FM.snap.near) return mid();
    for (const t of sim.things) {
      if (t === ht || t.rad < 0.2 || t.held === u) continue;
      const q = [t.px - eye[0], t.py - eye[1], t.pz - eye[2]], s = dot(q, d); if (s < -t.rad || s - t.rad > hit.s || dot(q, q) - s * s > t.rad * t.rad) continue;
      const L = trace(t, eye, d, hit.s); if (L && L.miss === 0 && L.s < hit.s - 0.012) return mid();   // (his look on the table just short of a ball: he sees the ball all the same)
    }
    return name(ht, hit, eye, d);
  };
  /* At his feet. Nobody can look straight down (the player's look stops at 1.25 rad, on the ground 0.65 m ahead of him), and what he lets go of falls 0.3 m ahead
     of him. With his look on the ground at his feet and on nothing small, he means the small thing nearest under it, if he can see it */
  function atFeet(sim     , u     , eye    , d    , far        , o     )      {
    const h = eye[2] - (sim.heightAt ? sim.heightAt(eye[0], eye[1]) : 0); if (!(d[2] < 0) || h * Math.hypot(d[0], d[1]) > FM.snap.feet * -d[2]) return null;
    let best      = null, near = FM.snap.under;
    for (const t of sim.things) {
      if (t.held || t.rad > 0.3 || o && o.skip && (t === o.skip || o.skip.indexOf && o.skip.indexOf(t) >= 0)) continue;
      const q = sub([t.px, t.py, t.pz], eye), l = len(q); if (l > far) continue; const a = DM.acos(max(-1, min(1, dot(q, d) / l))); if (-q[2] <= -d[2] * l && a > FM.snap.by) continue;   // (one he can look at, he looks at, or as good as)
      if (a < near && FM.canHold(u, t)) { near = a; best = t; }
    }
    return best && FM.pick(sim, u, eye, sub([best.px, best.py, best.pz], eye), { far, only: best });
  }
  /* what of a thing the line has found */
  function name(t     , hit     , eye    , d    )      {
    const R = t.R, o = back(R, sub(eye, [t.px, t.py, t.pz])), dd = back(R, d), at = hit.N.at, g = t.geo;
    const out = (what        , a    , n    , i        ) => ({ t, what, i, at: a, an: n, p: placeOf(t, a), n: turn(R, n), s: hit.s, miss: hit.miss });
    const H = t.hilt;
    if (H) { const h = SO.onSeg(at, H.a, H.b); if (len(sub(h, at)) < H.r + (t.blade ? FM.snap.guard : 0.012)) return out('hilt', onHandle(H, h), hit.N.an, 0); }
    if (g && g.kind === 'ball' || t.rad <= 0.03) return out('whole', [0, 0, 0], hit.N.an, 0);
    if (g && (g.kind === 'round' || g.kind === 'stick')) return out('round', at, hit.N.an, 0);
    const Z = features(t), small = min(1, t.rad / 0.06);
    /* a blade is taken by its two sides wherever on it he looks: nobody closes his fingertips on its edge */
    if (t.blade) {
      const B = t.blade, w = unit(cross(sub(B.b, B.a), B.e)), up = dot(w, sub(o, at)) > 0 ? 1 : -1; let fi = -1, fd = Infinity;
      Z.F.forEach((f     , i        ) => { if (up * dot(f.n, w) < 0.98) return; for (const q of f.tris) { const k = len(sub(SO.onTri(at, q[0], q[1], q[2]), at)); if (k < fd - 1e-6) { fd = k; fi = i; } } });
      if (fi >= 0) return out('face', at, Z.F[fi].n, fi);
    }
    let bc      = null, be      = null;
    Z.C.forEach((c     , i        ) => {
      const L = offLine(o, dd, c.v); if (L[0] > min(FM.snap.corner * small, 0.38 * c.len) || bc && L[0] >= bc.d) return;
      /* one he can see: a face of it looks his way */
      if (c.f.some((f        ) => dot(Z.F[f].n, sub(o, c.v)) > 0)) bc = { d: L[0], i };
    });
    if (bc) return out('corner', Z.C[bc.i].v, Z.C[bc.i].c, bc.i);
    Z.E.forEach((e     , i        ) => {
      const L = segLine(o, dd, e.a, e.b); if (L.d > min(FM.snap.edge * small + 0.002, 0.2 * e.len) || be && L.d >= be.d) return;
      if (e.f.some((f        ) => dot(Z.F[f].n, sub(o, L.p)) > 0)) be = { d: L.d, i, p: L.p };
    });
    if (be) return out('edge', be.p, Z.E[be.i].c, be.i);
    let fi = 0, fd = Infinity;
    Z.F.forEach((f     , i        ) => { const k = abs(dot(f.n, at) - f.d) + (inFace(f, at) ? 0 : 1) - 0.0005 * dot(f.n, hit.N.an); if (k < fd) { fd = k; fi = i; } });
    return out('face', at, Z.F[fi].n, fi);
  }
  /* what a man may take in a hand of his own: grips.ts canTake, and nothing that is too heavy to stir with one */
  FM.canHold = function (u     , t     )          {
    return !(!t || t.broken || t.aloft || t.onHull || t.team || t.pair || t.m > 40 || t.slot || t.held && (t.held !== u || !t.gripped) || t.K.shape === 'table' || t.K.shape === 'chair');
  };

  /* ---- where the fingers go ------------------------------------------------------------------------------------------------- */
  const muOf = (t     )         => FM.mu[t.mat] || FM.mu[t.K.mat] || 0.85;
  /* the most a hold gives a thing along the unit e (the thing's own axes), N: the sum over its touches */
  function capAlong(H     , e    )         {
    if (H.axis) {
      /* the hand closed round a handle: across it the fingers' own bones, along it their drag */
      const c = abs(dot(H.axis, e)), s = sqrt(max(0, 1 - c * c));
      return H.N / sqrt(s * s + c * c / (H.mu * H.mu));
    }
    if (!H.con) return H.N || 0;
    let F = 0;
    for (const k of H.con) { const c = dot(k.n, e), f = k.N * (-c + H.mu * sqrt(max(0, 1 - c * c))); if (f > 0) F += f; }
    return F;
  }
  FM.capAlong = capAlong;
  /* the most it turns it by (N m): its touches' drag at their distance from the hold's middle, and each pad's own */
  function twistOf(H     )         {
    if (H.axis) return H.N * 0.04;
    if (!H.con || !H.con.length) return (H.N || 0) * 0.04;
    let T = 0; for (const k of H.con) T += k.N * H.mu * (len(sub(k.p, H.at)) + (k.d < 0 ? FM.r * 2 / 3 : FM.pad));   // (a flat hand by its whole width)
    return T;
  }
  /* which way he would have his thumb's face look: back at himself and toward his own middle (his right hand's thumb is on the near left of what it
     holds and its fingers on the far right, some 35 degrees off straight ahead). In the thing's own axes. yaw: the way he faces; side 1 right, -1 left */
  function thumbWay(t     , yaw        , side        )     {
    const c = DM.cos(yaw), s = DM.sin(yaw);
    return back(t.R, unit([0.5 * side * s - 0.8 * c, -0.5 * side * c - 0.8 * s, 0.2]));
  }
  /* and the way from his other fingers to his fore finger, his forearm half turned over: up, and toward his middle */
  const foreWay = (t     , yaw        , side        )     => back(t.R, [0.6 * side * DM.sin(yaw), -0.6 * side * DM.cos(yaw), 0.8]);
  /* the pushes that balance across the axis c, each no more than its finger's most: w thumb e_t + a e_a + b e_b = 0 */
  function balance(T    , A    , B    , c    , same         )           {
    const Nt = FM.N.thumb, Nf = FM.N.finger;
    if (same) { const k = max(0, -dot(T, A)); return [min(Nt, 2 * Nf) * k, min(Nt, 2 * Nf) * k / 2, min(Nt, 2 * Nf) * k / 2]; }
    const e2 = cross(c, T), ax = dot(A, T), ay = dot(A, e2), bx = dot(B, T), by = dot(B, e2), D = ax * by - bx * ay;
    if (abs(D) < 1e-6) return [0, 0, 0];
    const a = -by / D, b = ay / D;                       // a A + b B = -T
    if (a < 0 || b < 0) return [0, 0, 0];
    const k = min(Nt, Nf / max(a, 1e-6), Nf / max(b, 1e-6));
    return [k, a * k, b * k];
  }
  function done(t     , kind        , H     )      {
    H.kind = kind; H.t = t; H.mu = muOf(t); H.twist = twistOf(H);
    return H;
  }
  /* By a corner */
  function byCorner(t     , i        , yaw        , side        )      {
    const Z = features(t), C = Z.C[i], c = C.c, w = thumbWay(t, yaw, side);
    const L = C.f.map((f        ) => { const n = Z.F[f].n, sn = dot(n, c); return { f, n, l: unit(sub(n, mul(c, sn))), b: unit(sub(mul(n, sn), c)) }; });
    const T = L.reduce((a     , q     ) => dot(q.n, w) > dot(a.n, w) ? q : a, L[0]);
    const O = L.filter((q     ) => q !== T).sort((p     , q     ) => dot(p.l, T.l) - dot(q.l, T.l)), A = O[0], across = dot(A.l, T.l) < -0.94;
    const sg = (q     ) => dot(cross(T.l, q.l), c), B = across ? A : O.find((q     ) => q !== A && sg(q) * sg(A) < 0) || O[1] || A;
    const D = min(FM.deep.corner, 0.4 * C.len), N = balance(T.l, A.l, B.l, c, A === B);
    /* the fore finger the upper of the two */
    const at = (q     , o        )     => add(add(C.v, mul(q.b, D)), mul(cross(q.n, q.b), o));
    const con = [{ p: at(T, 0), n: T.n, N: N[0], d: 0 }, { p: at(A, A === B ? -0.008 : 0), n: A.n, N: N[1], d: 1 }, { p: at(B, A === B ? 0.008 : 0), n: B.n, N: N[2], d: 2 }];
    return done(t, 'pinch', { at: mid(con), con, c, i, what: 'corner' });
  }
  const mid = (con       )     => { const f = con.slice(1); let q     = [0, 0, 0]; for (const k of f) q = add(q, k.p); return mul(add(con[0].p, mul(q, 1 / max(1, f.length))), 0.5); };
  /* two fingertips against a thumb, side by side along the unit u about pa on the face A; where it has no room for two (a fingertip is some 17 mm
     across) the fore finger alone, with what one finger has */
  function against(A     , T     , pa    , u    , on                 = (p    ) => inFace(A, p))        {
    for (const a of [0.0095, 0.008]) if (on(add(pa, mul(u, a))) && on(add(pa, mul(u, -a)))) return [T, { p: add(pa, mul(u, a)), n: A.n, N: T.N / 2, d: 1 }, { p: add(pa, mul(u, -a)), n: A.n, N: T.N / 2, d: 2 }];
    T.N = min(T.N, FM.N.finger); return [T, { p: pa, n: A.n, N: T.N, d: 1 }];
  }
  /* By an edge, at a place along it */
  function byEdge(t     , i        , p0    , yaw        , side        )      {
    const Z = features(t), E = Z.E[i], u = unit(sub(E.b, E.a)), w = thumbWay(t, yaw, side), m = min(0.015, 0.4 * E.len);
    const k = max(m, min(E.len - m, dot(sub(p0, E.a), u))), p = add(E.a, mul(u, k));
    const s = dot(Z.F[E.f[0]].n, w) >= dot(Z.F[E.f[1]].n, w) ? 0 : 1, T = Z.F[E.f[s]], A = Z.F[E.f[1 - s]];
    const down = (n    ) => unit(sub(mul(n, E.sn), E.c)), N = min(FM.N.thumb, 2 * FM.N.finger), D = min(FM.deep.edge, 0.3 * E.len);
    const con = against(A, { p: add(p, mul(down(T.n), D)), n: T.n, N, d: 0 }, add(p, mul(down(A.n), D)), u);
    return done(t, 'edge', { at: mid(con), con, c: E.c, i, what: 'edge' });
  }
  /* Across two faces that look away from each other, near a place on the first; null when there are none a hand spans */
  function byFaces(t     , i        , p0    , yaw        , side        )      {
    const Z = features(t), f = Z.F[i]; let o      = null, wide = Infinity;
    for (const g of Z.F) if (dot(g.n, f.n) < -0.97) { const w = f.d + g.d; if (w > 0.002 && w < wide) { wide = w; o = g; } }
    if (!o || wide > FM.span) return null;
    /* the place on both: from where he looks toward the middle, until a fingertip lies wholly on each */
    let p = p0, q = p0, ok = false;
    for (let k = 0; k <= 8 && !ok; k++) {
      const c = add(p0, mul(sub(f.c, p0), k / 8)); p = sub(c, mul(f.n, dot(f.n, c) - f.d)); q = sub(p, mul(f.n, wide));
      const e = unit(cross(f.n, abs(f.n[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])), g = cross(f.n, e), r = 0.007;
      ok = [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(s => { const v = add(mul(e, s[0]), mul(g, s[1])); return inFace(f, add(p, v)) && inFace(o, add(q, v)); });
    }
    if (!ok) return null;
    const w = thumbWay(t, yaw, side), first = dot(f.n, w) >= 0, T = first ? f : o, A = first ? o : f, pt = first ? p : q, pa = first ? q : p, N = min(FM.N.thumb, 2 * FM.N.finger);
    /* the two fingers side by side, the way they lie in his hand as near as the face lets them */
    const up = foreWay(t, yaw, side); let s = sub(up, mul(A.n, dot(up, A.n))); s = len(s) > 0.05 ? unit(s) : unit(cross(A.n, w));
    const con = against(A, { p: pt, n: T.n, N, d: 0 }, pa, s);
    return done(t, 'across', { at: mul(add(pt, pa), 0.5), con, c: mul(T.n, 1), i, what: 'faces', wide });
  }
  /* By a blade: thumb and fingertips on its two sides, as near the place he looks at as it is wide enough for a fingertip (a thrower's hold by the point is two or three
     centimetres down from it), and its edge past them. To a fingertip its flat and the bevel ground to its edge, seven degrees off it, are one side. null: too narrow */
  function byBlade(t     , i        , p0    , yaw        , side        )      {
    const B = t.blade, Z = features(t), x = unit(sub(B.b, B.a)), n = unit(cross(x, B.e)), r = 0.007;
    /* the place on the side that looks along s n, over the place p of its middle; null where there is none */
    const skin = (p    , s        )            => {
      for (const f of Z.F) { const k = dot(f.n, n); if (s * k < 0.98) continue; const v = add(p, mul(n, (f.d - dot(f.n, p)) / k)); if (inFace(f, v)) return v; }
      return null;
    };
    const h = t.hilt ? unit(sub(t.hilt.b, t.hilt.a)) : null; let m     = [0, 0, 0], A = 0;
    for (const f of Z.F) if (abs(dot(f.n, n)) > 0.98 && !(h && dot(sub(f.c, t.hilt.b), h) < 0)) { m = add(m, mul(f.c, f.A)); A += f.A; }
    if (!(A > 0)) return null; m = mul(m, 1 / A);
    let c = p0, ok = false;
    for (let k = 0; k <= 16 && !ok; k++) { c = add(p0, mul(sub(m, p0), k / 16)); ok = [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(q => { const v = add(c, add(mul(x, q[0]), mul(B.e, q[1]))); return skin(v, 1) && skin(v, -1); }); }
    if (!ok) return null;
    const s = dot(n, thumbWay(t, yaw, side)) >= 0 ? 1 : -1, pt = skin(c, s) , pa = skin(c, -s) , nt = mul(n, s), na = mul(n, -s), up = foreWay(t, yaw, side); let w = sub(up, mul(n, dot(up, n))); w = len(w) > 0.05 ? unit(w) : x;
    const con = against({ n: na }, { p: pt, n: nt, N: min(FM.N.thumb, 2 * FM.N.finger), d: 0 }, pa, w, v => skin(v, -s));
    return done(t, 'across', { at: mul(add(pt, pa), 0.5), con, c: nt, i, what: 'faces', wide: len(sub(pt, pa)) });
  }
  /* Round it: a handle, a neck, a stick, or the thing whole (axis null: round every way) */
  function byWrap(t     , at    , axis           , r        )      {
    return done(t, 'wrap', { at, axis: axis ? unit(axis) : null, r, N: HB.grip.wrap || 440, con: null, c: null, i: 0, what: axis ? 'hilt' : 'whole' });
  }
  function byPalm(t     , at    , n    )      {
    return done(t, 'palm', { at, con: [{ p: at, n, N: FM.N.palm, d: -1 }], c: n, i: 0, what: 'face' });
  }

  /* a flat hand on a face, as near a place as the whole of it lies there */
  function palmOn(t     , i        , p0    )      {
    const f = features(t).F[i], e = unit(cross(f.n, abs(f.n[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])), g = cross(f.n, e), r = 0.8 * FM.r; let p = p0;
    for (let k = 0; k <= 8; k++) {
      const c = add(p0, mul(sub(f.c, p0), k / 8)); p = sub(c, mul(f.n, dot(f.n, c) - f.d));
      if ([[r, 0], [-r, 0], [0, r], [0, -r]].every(s => inFace(f, add(p, add(mul(e, s[0]), mul(g, s[1])))))) break;
    }
    const H = byPalm(t, p, f.n); H.i = i; return H;
  }
  /* BOTH HANDS, a palm on each side of it. Two hands squeeze a thing along the line between them, and neither slides if that line goes into its face
     no further off straight than the skin drags (tan of the angle under mu): two faces across a crate, or two of a big tetrahedron's (35 degrees
     off, mu 0.85: just). Of the pairs that hold so, the one most across him, level, and about its middle. -> [his left's hold, his right's] or null */
  FM.bothFor = function (sim     , u     , t     , yaw        )      {
    const right     = [-DM.sin(yaw), DM.cos(yaw), 0], c0 = 1 / sqrt(1 + (0.95 * muOf(t)) ** 2), Z = features(t), Q        = [], m     = [t.px, t.py, t.pz];
    if (Z) Z.F.forEach((f     , i        ) => { if (f.A > 0.0015) { const H = palmOn(t, i, f.c); Q.push({ H, p: placeOf(t, H.at), n: turn(t.R, f.n) }); } });
    else for (const s of [-1, 1]) { const N = SO.nearest(t, add(m, mul(right, s * (t.rad + 0.05)))); Q.push({ H: byPalm(t, N.at, N.an), p: N.p, n: N.n }); }
    let best      = null, bs = 0.55;
    for (const a of Q) for (const b of Q) {
      if (a === b) continue; const w = sub(b.p, a.p), l = len(w); if (l < 0.02 || l > 0.75) continue; const e = mul(w, 1 / l), ca = -dot(a.n, e), cb = dot(b.n, e); if (ca < c0 || cb < c0) continue;
      const o = sub(m, a.p), off = len(sub(o, mul(e, dot(o, e)))), s = dot(e, right) + 0.3 * (ca + cb - 2) - 0.6 * abs(e[2]) - 1.5 * off; if (s > bs) { bs = s; best = [a.H, b.H]; }
    }
    if (best) for (const H of best) { H.pull = FM.N.press * H.mu; H.lift = H.pull; H.pick = 'both'; H.good = 2 * H.pull / (FM.enough * t.m * TH.g + 3); }
    return best;
  };
  /* How hard two hands press a flat hand's hold X to the thing (N): along the line to the other's hold, what both bear, and nothing if that line is
     further off straight into its face than its drag allows. L: the hands on it. */
  FM.squeeze = function (X     , L       )         {
    const n = X.H.con[0].n; let S = 0;
    for (const Y of L) {
      if (Y === X || Y.main || Y.u !== X.u || !Y.H) continue;
      const w = sub(Y.at, X.at), l = len(w); if (l < 0.01) continue; const e = mul(w, 1 / l), c = -dot(n, e); if (c * sqrt(1 + X.H.mu ** 2) < 1) continue;
      const o = Y.H.kind === 'palm' ? (dot(Y.H.con[0].n, e) * sqrt(1 + Y.H.mu ** 2) < 1 ? 0 : FM.N.press) : min(FM.N.press, capAlong(Y.H, mul(e, -1))); S = max(S, c * o);
    }
    return S;
  };
  FM.onFace = (t     , i        , p    )          => { const Z = features(t); return !Z || !Z.F[i] || inFace(Z.F[i], p); };

  /* The hold a man uses for what he has found (FM.pick's), by which hand, facing yaw: the touches, the hold's middle (at), its kind, what it
     bears pulled the way it holds worst (pull, N) and lifted now (lift, N), and how good that is for the thing's weight (good: 1
     and over is sure). */
  FM.holdFor = function (sim     , u     , side        , k     , yaw        )      {
    const t = k.t, g = t.geo, need = FM.enough * t.m * TH.g + 3;
    let H      = null;
    const worst = (h     ) => h.con && h.c ? capAlong(h, h.kind === 'across' ? unit(cross(h.c, abs(h.c[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])) : h.c) : h.N * (h.axis ? h.mu : 1);
    if (k.what === 'hilt') H = byWrap(t, k.at, sub(t.hilt.b, t.hilt.a), t.hilt.r);
    else if (k.what === 'whole') H = byWrap(t, [0, 0, 0], null, g && g.r || t.rad);
    else if (k.what === 'round') {
      if (g.kind === 'stick') {
        let b      = null; for (const pc of g.pieces) { const a = SO.onSeg(k.at, pc.a, pc.b), d = len(sub(a, k.at)) - pc.r; if (!b || d < b.d) b = { a, d, pc }; }
        H = b.pc.r <= 0.045 ? byWrap(t, b.a, sub(b.pc.b, b.pc.a), b.pc.r) : byPalm(t, k.at, k.an);
      } else {
        const x = k.at[0], r = sqrt(k.at[1] ** 2 + k.at[2] ** 2); H = r <= 0.05 ? byWrap(t, [x, 0, 0], [1, 0, 0], max(0.006, r)) : byPalm(t, k.at, k.an);
      }
    } else {
      const Z = features(t), L        = [];
      if (k.what === 'corner') {
        L.push(byCorner(t, k.i, yaw, side));
        const C = Z.C[k.i], w = thumbWay(t, yaw, side);
        /* or across the faces that meet there, the pair that lies best across his hand first */
        const A = C.f.map((f        ) => ({ f, s: abs(dot(Z.F[f].n, w)) })).sort((a     , b     ) => b.s - a.s);
        for (const q of A) { const n = Z.F[q.f].n, b = unit(sub(mul(n, dot(n, C.c)), C.c)), h = byFaces(t, q.f, add(C.v, mul(b, FM.deep.side)), yaw, side); if (h) { L.push(h); break; } }
      } else if (k.what === 'edge') {
        L.push(byEdge(t, k.i, k.at, yaw, side));
        const E = Z.E[k.i], w = thumbWay(t, yaw, side), F = E.f.slice().sort((a        , b        ) => abs(dot(Z.F[b].n, w)) - abs(dot(Z.F[a].n, w)));
        for (const f of F) { const n = Z.F[f].n, h = byFaces(t, f, add(k.at, mul(unit(sub(mul(n, E.sn), E.c)), FM.deep.side)), yaw, side); if (h) { L.push(h); break; } }
      } else { const h = t.blade ? byBlade(t, k.i, k.at, yaw, side) : byFaces(t, k.i, k.at, yaw, side); if (h) L.push(h); }
      for (const h of L) { h.pull = worst(h); if (h.pull >= need) { H = h; break; } }
      /* too small to be worth its corners, or no sure hold by them: closed round it whole; else the best there is */
      if (!H && t.rad <= FM.whole) H = byWrap(t, [0, 0, 0], null, t.rad * 0.7);
      if (!H && L.length) H = L.reduce((a, b) => b.pull > a.pull ? b : a, L[0]);
      /* no hold of one hand's will carry it: a flat hand on the face nearest there that looks out to that hand's side, to push it by or to be met
         by the other */
      if (!H || H.con && !(H.pull > 0.5 * t.m * TH.g)) {
        const out = back(t.R, [-side * DM.sin(yaw), side * DM.cos(yaw), 0]), F = k.what === 'corner' ? Z.C[k.i].f : k.what === 'edge' ? Z.E[k.i].f : [k.i];
        let f = F[0]; for (const j of F) if (dot(Z.F[j].n, out) > dot(Z.F[f].n, out)) f = j;
        H = palmOn(t, f, k.at);
      }
    }
    if (H.pull == null) H.pull = worst(H);
    const st = u && u.ownHands && u.ownHands.str || 1;
    H.pull *= st; H.lift = capAlong(H, back(t.R, [0, 0, 1])) * st; H.pick = k.what;
    H.good = min(H.pull, H.lift) / need;
    return H;
  };
  /* the nearest place on a thing's handle to a palm: { at (its own axes, on the handle's line), p (the world's), d (from the handle's skin) } */
  FM.toHilt = function (t     , w    )      { const at = SO.onSeg(back(t.R, sub(w, [t.px, t.py, t.pz])), t.hilt.a, t.hilt.b), p = FM.placeOf(t, at); return { at, p, d: len(sub(w, p)) - t.hilt.r }; };
  /* The hold a hand closing on whatever is in its palm has on it (a catch): a handle within its reach, a small thing whole,
     else the nearest corner, edge or face (grips.ts holdOn, whose place it keeps) */
  FM.closeOn = function (sim     , u     , side        , t     , w    , yaw        )      {
    const N = SO.nearest(t, w);
    if (t.hilt) { const h = FM.toHilt(t, w); if (h.d < GM.palm) { const H = byWrap(t, h.at, sub(t.hilt.b, t.hilt.a), t.hilt.r); H.d = max(0, h.d); return H; } }
    const g = t.geo;
    if (g && g.kind === 'ball' || t.rad <= FM.whole) { const H = byWrap(t, [0, 0, 0], null, g && g.r || t.rad * 0.7); H.d = max(0, N.d); return H; }
    const dd = back(t.R, sub(w, [t.px, t.py, t.pz])), Z = features(t);
    let k      = { t, what: 'round', i: 0, at: N.at, an: N.an };
    if (Z) {
      let bi = -1, bd = 0.03; Z.C.forEach((c     , i        ) => { const e = len(sub(dd, c.v)); if (e <= max(0, N.d) + bd) { bi = i; bd = e - max(0, N.d); } });
      if (bi >= 0) k = { t, what: 'corner', i: bi, at: Z.C[bi].v, an: Z.C[bi].c };
      else {
        let ei = -1, ed = 0.02, ep = N.at; Z.E.forEach((e     , i        ) => { const p = SO.onSeg(dd, e.a, e.b), q = len(sub(dd, p)); if (q <= max(0, N.d) + ed) { ei = i; ed = q - max(0, N.d); ep = p; } });
        if (ei >= 0) k = { t, what: 'edge', i: ei, at: ep, an: Z.E[ei].c };
        else { let fi = 0, fd = Infinity; Z.F.forEach((f     , i        ) => { const e = abs(dot(f.n, N.at) - f.d) + (inFace(f, N.at) ? 0 : 1); if (e < fd) { fd = e; fi = i; } }); k = { t, what: 'face', i: fi, at: N.at, an: Z.F[fi].n }; }
      }
    }
    const H = FM.holdFor(sim, u, side, k, yaw); H.d = max(0, N.d);
    return H;
  };

  /* ---- an empty hand among things ------------------------------------------------------------------------------------------

     A palm and its fingers as a ball FM.r round, met by each thing at its nearest point: pushed out of it as any two things are (a
     spring and a damper on the lighter of the two, with a drag along the face), the push shared. A thing asleep is fixed to
     it, until it is pushed harder than its own weight holds it; the table stays where it stands. Not the thing it is about to
     take, nor the one it has just let go. Into X.push: the force on the hand this substep. */
  FM.touch = function (sim     , G     , X     , h        )       {
    X.push[0] = X.push[1] = X.push[2] = 0; X.met = null;
    if (!FM.on) return;
    const L = X.near; if (!L || !L.length) return;
    const now = TH.subT != null ? TH.subT : sim.time || 0;
    for (const t of L) {
      if (X.t === t || X.tuck && X.tuck.t === t || X.goal && X.goal.t === t || X.want && FM.canHold(X.u, t) || t === X.lastLet && now - X.letT < 0.25) continue;
      const N = SO.nearest(t, X.p), d = FM.r - N.d; if (!(d > 0)) continue;
      const u = TH.api.velAt(t, N.p[0], N.p[1], N.p[2]), rx = X.v[0] - u[0], ry = X.v[1] - u[1], rz = X.v[2] - u[2], n = N.n, vn = rx * n[0] + ry * n[1] + rz * n[2];
      const m = min(G.m, t.asleep ? G.m : t.m), w = 2 * Math.PI * FM.f, f = max(0, m * (w * w * min(d, 0.03) - 2 * FM.zeta * w * vn));
      if (!(f > 0)) continue;
      const sx = rx - vn * n[0], sy = ry - vn * n[1], sz = rz - vn * n[2], sp = sqrt(sx * sx + sy * sy + sz * sz), k = -FM.skin * f / max(sp, 0.05);
      const Fx = f * n[0] + k * sx, Fy = f * n[1] + k * sy, Fz = f * n[2] + k * sz;
      X.push[0] += Fx; X.push[1] += Fy; X.push[2] += Fz; X.met = t; FM.stats.touches++;
      if (!t.asleep) TH.api.addAt(t, N.p[0], N.p[1], N.p[2], -Fx, -Fy, -Fz);
      else if (sqrt(Fx * Fx + Fy * Fy) + max(0, Fz) > 0.4 * t.m * TH.g) { t.wakeNow = true; FM.stats.woken++; }
    }
  };
  /* the things a hand could meet this step: whatever its own size, its way and theirs could bring together */
  FM.nearHand = function (sim     , X     , dt        , out       )        {
    out.length = 0;
    const hv = sqrt(X.v[0] ** 2 + X.v[1] ** 2 + X.v[2] ** 2) + 2;
    for (const t of sim.things || []) {
      const r = t.rad + FM.r + 0.06 + (hv + (t.asleep ? 0 : sqrt(t.vx * t.vx + t.vy * t.vy + t.vz * t.vz))) * dt;
      if (abs(t.px - X.p[0]) < r && abs(t.py - X.p[1]) < r && abs(t.pz - X.p[2]) < r) out.push(t);
    }
    return out;
  };

  /* ---- a hand as it is seen --------------------------------------------------------------------------------------------------

     All the picture needs to draw a hand (hand-mesh.ts): how he stands it, the way its fingers go (f) and the way its palm looks (n), and where on what
     it holds each fingertip is. The fingertips are the hold's own touches. How he stands it is told as he would see it, for each thing he does with it:
     ahead, to that hand's own side, up (EST: chosen by eye on the hand they draw). Going to a thing it comes round to the way it will take it; with a
     corner, an edge or two faces between his fingers, palm and thing turn as one; a small thing closed in the hand lies in a palm turned up, and over a
     table in one turned down, and the palm comes round under it as it is lifted. A handle goes with the palm it lies in, as fingertips do. From one stance to
     the next the palm turns as a weight on a damped spring does, 22 rad/s, with no jump in how fast it turns: with e the turn still to go and w its speed,
          e(t) = (e + (w + 22 e) t) exp(-22 t)        a quarter turn in about a fifth of a second, 13 rad/s at its fastest */
  const STAND                       = {
    pinch: [[0.62, -0.12, -0.77], [-0.35, -0.8, -0.35]], edge: [[0.62, -0.1, -0.77], [-0.4, -0.8, -0.3]], across: [[0.8, -0.1, -0.58], [-0.1, -1, -0.1]],
    under: [[0.92, 0, 0.2], [-0.15, -0.35, 0.95]], over: [[0.9, -0.05, -0.3], [-0.25, -0.45, -0.85]], upright: [[0.86, -0.35, -0.05], [-0.3, -0.92, 0]],
    open: [[0.88, -0.12, -0.25], [0.15, -0.55, -0.8]], push: [[0.62, -0.1, 0.62], [0.72, -0.35, -0.55]], slack: [[0.9, -0.08, -0.28], [-0.1, -0.8, -0.55]], flat: [[0.85, -0.15, -0.4], [0, -1, 0]],
  };
  const qm = (a          , b          ) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
  const qc = (a          ) => [a[0], -a[1], -a[2], -a[3]];
  const qn = (a          ) => { const l = sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2] + a[3] * a[3]) || 1; return [a[0] / l, a[1] / l, a[2] / l, a[3] / l]; };
  const qv = (q          , v    )     => { const x = 2 * (q[2] * v[2] - q[3] * v[1]), y = 2 * (q[3] * v[0] - q[1] * v[2]), z = 2 * (q[1] * v[1] - q[2] * v[0]); return [v[0] + q[0] * x + q[2] * z - q[3] * y, v[1] + q[0] * y + q[3] * x - q[1] * z, v[2] + q[0] * z + q[1] * y - q[2] * x]; };
  /* part of the way from one turn to another */
  const qmix = (a          , b          , k        ) => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1; return qn([a[0] + (s * b[0] - a[0]) * k, a[1] + (s * b[1] - a[1]) * k, a[2] + (s * b[2] - a[2]) * k, a[3] + (s * b[3] - a[3]) * k]); };
  /* a turn as an axis times its angle, the short way round, and back */
  const rv = (q          )     => { const s = q[0] < 0 ? -1 : 1, l = sqrt(q[1] * q[1] + q[2] * q[2] + q[3] * q[3]), k = l < 1e-9 ? 2 * s : 2 * s * DM.atan2(l, s * q[0]) / l; return [q[1] * k, q[2] * k, q[3] * k]; };
  const qr = (v    )           => { const a = len(v), k = a < 1e-9 ? 0.5 : DM.sin(a / 2) / a; return [DM.cos(a / 2), v[0] * k, v[1] * k, v[2] * k]; };
  /* the turn that takes ahead to f and right to n (n put at right angles to f) */
  function qOf(f0    , n0    )           {
    const f = unit(f0), n = unit(sub(n0, mul(f, dot(n0, f)))), u = cross(f, n), tr = f[0] + n[1] + u[2]; let q          ;
    if (tr > 0) { const s = sqrt(tr + 1) * 2; q = [0.25 * s, (n[2] - u[1]) / s, (u[0] - f[2]) / s, (f[1] - n[0]) / s]; }
    else if (f[0] > n[1] && f[0] > u[2]) { const s = sqrt(1 + f[0] - n[1] - u[2]) * 2; q = [(n[2] - u[1]) / s, 0.25 * s, (n[0] + f[1]) / s, (u[0] + f[2]) / s]; }
    else if (n[1] > u[2]) { const s = sqrt(1 + n[1] - f[0] - u[2]) * 2; q = [(u[0] - f[2]) / s, (n[0] + f[1]) / s, 0.25 * s, (u[1] + n[2]) / s]; }
    else { const s = sqrt(1 + u[2] - f[0] - n[1]) * 2; q = [(f[1] - n[0]) / s, (u[0] + f[2]) / s, (u[1] + n[2]) / s, 0.25 * s]; }
    return qn(q);
  }
  const ST = (name        , sg        ) => { const s = STAND[name]; return qOf([s[0][0], sg * s[0][1], s[0][2]], [s[1][0], sg * s[1][1], s[1][2]]); };
  /* HOW A HAND STANDS TO WHAT IT PINCHES. A finger whose joints are bent th in all pushes with its tip along
          e = n cos th - f sin th            f the way his fingers go from the wrist, n out of his palm
     and his thumb pushes back along the same line. So e, from his fingertips to his thumb, is given by the places they are to be at, and so is y, from his
     other finger to his fore finger (on the thumb's side); and with m at right angles to both the hand is
          f = m cos th - e sin th            n = e cos th + m sin th
     All that is left to choose is how far he bends his fingers, and how far one lies before the other: he takes it as his wrist and his forearm like
     best. Those are told from his forearm's line g, from about where his elbow is to the thing: how far the wrist is bent toward the palm (flex) and toward
     the thumb (dev), and how far over the forearm is turned from thumb up (roll). What each likes, and how far off it is as uncomfortable, in degrees (EST,
     from how far a man's go: 75 and 65, 20 and 35, 85 and 90): */
  const EASE = { th: [75, 35], flex: [-15, 50], dev: [-8, 22], roll: [40, 60], lay: [0, 25] };
  const DEG = 180 / Math.PI, worse = (a        , k          ) => { const x = (a - k[0]) / k[1]; return x * x; };
  /* C: the hold's places in the world [{ p, d }] (d 0 the thumb, 1 the fore finger, 2 the next); -> { q (the world's), swap: his fore finger on the other's place } */
  function pinched(C       , sg        , yaw        , eye    )      {
    const at = (d        ) => C.find((w     ) => w.d === d), T = at(0) || C[0], A = at(1), B = at(2), m0     = A && B ? mul(add(A.p, B.p), 0.5) : (A || B).p;
    const e = unit(sub(T.p, m0)), cy = DM.cos(yaw), sy = DM.sin(yaw), out = (a    )     => [cy * a[0] - sy * a[1], sy * a[0] + cy * a[1], a[2]];
    /* his forearm's line as he takes it, and as he holds it before him after */
    const G = [sub(mul(add(T.p, m0), 0.5), add(eye, out([-0.05, 0.3 * sg, -0.42]))), out([0.46, -0.16 * sg, -0.04])].map(unit), up     = [0, 0, 1], left = out([0, -sg, 0]);
    let y0     = A && B ? sub(A.p, B.p) : sub(out([0, -0.6 * sg, 0.8]), [0, 0, 0]); y0 = sub(y0, mul(e, dot(y0, e))); y0 = len(y0) > 1e-4 ? unit(y0) : unit(cross(e, abs(e[2]) < 0.9 ? up : [1, 0, 0]));
    const z0 = cross(e, y0), lays = A && B ? [0, -25, 25, 180, 155, 205] : [0, 30, -30, 60, -60, 90, -90, 120, -120, 150, -150, 180]; let best      = null, bs = Infinity;
    for (const L of lays) {
      const y = add(mul(y0, DM.cos(L / DEG)), mul(z0, DM.sin(L / DEG))), swap = !!(A && B) && abs(L) > 90, m = sg > 0 ? cross(y, e) : cross(e, y), lay = A && B ? worse(swap ? L - 180 : L, EASE.lay) : 0;
      if (lay >= bs) continue;
      for (let th = 40; th <= 110; th += 10) {
        const c = DM.cos(th / DEG), s = DM.sin(th / DEG), f = sub(mul(m, c), mul(e, s)), n = add(mul(e, c), mul(m, s)); let w = lay + worse(th, EASE.th);
        for (const g of G) {
          const flex = DM.atan2(-dot(g, n), dot(g, f)) * DEG, dev = -DM.atan2(dot(g, y), sqrt(max(0, 1 - dot(g, y) ** 2))) * DEG;
          const ug = sub(up, mul(g, dot(up, g))), lg = sub(left, mul(g, dot(left, g))), roll = DM.atan2(dot(y, unit(lg)), dot(y, unit(ug))) * DEG;
          w += worse(flex, EASE.flex) + worse(dev, EASE.dev) + worse(roll, EASE.roll);
        }
        if (w < bs) { bs = w; best = { f, n, swap, w, th, L }; }
      }
    }
    best.q = qOf(best.f, best.n); return best;
  }
  FM.pinched = pinched;
  /* where a thing is k of the way through the step (things.ts keeps where it was, dp) */
  function seenAt(t     , k        )      {
    const d = t.dp, q1 = [t.qw, t.qx, t.qy, t.qz]; if (t.asleep || !d || !(k < 1)) return { px: t.px, py: t.py, pz: t.pz, R: t.R, q: q1 };
    const q = qmix([d[3], d[4], d[5], d[6]], q1, k), [w, x, y, z] = q;
    return { px: d[0] + (t.px - d[0]) * k, py: d[1] + (t.py - d[1]) * k, pz: d[2] + (t.pz - d[2]) * k, q, R: [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)] };
  }
  /* A gun in it by a grip of its own (throwing.ts grips): the right hand's behind the pistol grip, its fingers forward round it, whichever hand has it; the other
     under the handguard and across it. Its body in the battle is a box, which no hand goes round, so the fingers are told the grip: its line (its own axes), how
     thick it is, and how the palm lies on it. -> null: no gun, or not there */
  function onGun(t     , H     , sg        )      {
    const f = GUN[t.kind] && S.throwModel && S.throwModel.grips && S.throwModel.grips[t.kind]; if (!f || H.con) return null;
    const p = f(t), d = (a    ) => a ? len(sub(H.at, [a[0], a[1], a[2] - (t.cz != null ? t.cz - t.h / 2 : 0)])) : 9;
    return d(p[1]) < d(p[0]) ? { axis: [1, 0, 0], r: 0.024, q: qOf([0.3, -sg, 0.1], [0, 0, 1]) } : { axis: [0.27, 0, 0.96], r: 0.0165, q: qOf([0.96, -0.1 * sg, -0.27], [0, -sg, 0]) };
  }
  const GUN                         = { pistol: 1, rifle: 1, gun: 1 };
  /* One of his own hands as it is seen k of the way through the step, at the battle's moment now: { side, p, f, n, grip, close, tips, r, axis, t, tuck }, all in
     the world, or null (no hands of his own). Its memory of how it last stood is on the hand (X.pose), and the battle never reads it. */
  FM.pose = function (sim     , u     , side        , k        , now        )      {
    const G = u && u.ownHands, X = G && (side === 'L' ? G.L : G.R); if (!X || !X.p) return null;
    const sg = X.side, M = X.pose || (X.pose = { q: null, t: -1, H: null, own: null, up: 1, swap: null, want: null, wantH: null }), yaw = G.yaw || 0, qy = [DM.cos(yaw / 2), 0, 0, DM.sin(yaw / 2)], L = G.play, h = L && (side === 'L' ? L.L : L.R), dt = now - M.t, cut = !M.q || !(dt >= 0) || dt > 0.25, W = M.w || (M.w = [0, 0, 0]);
    /* thrown from his whole body (throw-hands.ts): both hands go as the throw has them, and what he throws is the throw's and no longer his hand's; he has it as he had */
    const A = G.lent === 'throw' && S.throwHandsModel && S.throwHandsModel.handsAt ? S.throwHandsModel.handsAt(u, now) : null, B = A && A[side];
    const t = X.t || (B ? B.t : null), g = X.goal, p0 = X.p0 || X.p, P      = { side: sg, p: B && !X.t ? B.p.slice() : [0, 1, 2].map(i => p0[i] + (X.p[i] - p0[i]) * k), f: null, n: null, grip: 'slack', close: 1, tips: [null, null, null, null, null], r: 0, axis: null, t: null, tuck: null };
    let q          , rate = 22, firm = false;
    /* over a table or a floor his palm is turned down to it, and comes up under what it lifts */
    const low = !!(h && (h.over || h.mode === 'put' || h.mode === 'reach' || t && L.pitch < -0.45 && h.mode === 'hold' && h.on)), to = low ? 0 : 1; M.up += (to - M.up) * (cut ? 1 : 1 - DM.exp(-dt / 0.12));
    const lies = () => qmix(ST('over', sg), ST('under', sg), M.up), world = (a          ) => qm(qy, a), level = (a          ) => qm(qc(qy), a);
    /* a palm on a face: against it, its fingers the way he would have them along it */
    const onto = (R          , n    ) => { const w = mul(turn(R, n), -1), f = qv(world(ST('flat', sg)), [1, 0, 0]), s = sub(f, mul(w, dot(f, w))); return level(qOf(len(s) > 0.1 ? s : [0, 0, 1], w)); };
    const H = X.t ? X.H : B ? (t ? B.H : null) : g ? g.H : null, D = H ? seenAt(t || g.t, k) : null, gun = t && H ? onGun(t, H, sg) : null;
    /* fingertips on it: how his hand stands to them, in the thing's own axes, worked out once a hold (pinched) */
    const eyeAt = ()     => { const V = GM.viewOf(sim, u, G); return [V.x, V.y, V.z]; };
    const pinch = ()           => {
      if (M.wantH !== H) { const Z = pinched(H.con.map((w     ) => { const o = turn(D.R, w.p); return { p: [D.px + o[0], D.py + o[1], D.pz + o[2]], d: w.d }; }), sg, yaw, eyeAt()); M.want = qm(qc(D.q), Z.q); M.swap = Z.swap ? H : null; M.wantH = H; }
      return qm(D.q, M.want);
    };
    const hilt = () => { const a = turn(D.R, H.axis), s = min(1, abs(a[2]) / 0.8); return qmix(lies(), ST('upright', sg), s); };
    if (t && H) {
      const c = D.R; P.t = t; P.p = [D.px, D.py, D.pz]; { const o = turn(c, (X.t ? X.at : H.at) || [0, 0, 0]); for (let i = 0; i < 3; i++) P.p[i] += o[i]; }
      P.grip = H.kind; P.r = H.r || 0; if (H.axis) P.axis = turn(c, H.axis);
      if (H.con && H.kind !== 'palm') { pinch(); for (const w of H.con) if (w.d >= 0) { const o = turn(c, w.p); P.tips[w.d && M.swap === H ? 3 - w.d : w.d] = { p: [D.px + o[0], D.py + o[1], D.pz + o[2]], n: turn(c, w.n) }; } }
      if (H.kind === 'palm') q = onto(c, H.con[0].n);
      else if (gun) { P.t = null; P.grip = 'wrap'; P.axis = turn(c, gun.axis); P.r = gun.r; M.H = H; q = level(qm(D.q, gun.q)); firm = true; }
      else if (!H.con && !H.axis) q = lies();
      else {
        /* fingertips on it, or a handle in it: from the moment he has it the palm turns as it does */
        if (M.H !== H) { M.own = qm(qc(D.q), M.q && !cut ? world(M.q) : H.con ? pinch() : world(hilt())); M.H = H; }
        /* (caught or closed on as it came, he settles it between his fingers in the next tenths) */
        else if (H.con && dt > 0) M.own = qmix(M.own, M.want, 1 - DM.exp(-9 * dt));
        q = level(qm(D.q, M.own)); firm = true;
      }
      const Y = X.tuck; if (Y && Y.t) { const o = GM.tuckAt(G, X); P.tuck = { t: Y.t, p: [P.p[0] + o[0], P.p[1] + o[1], P.p[2] + o[2]], r: Y.t.rad * 0.7 }; }
    } else if (B) {
      /* the hand that comes to it for a throw in both has it on its palm; one it has just left is open, and the other as its arm goes */
      const T = u.throwing, gone = T && T.W ? now - T.t0 - T.W.tRel : -1; q = lies();
      if (t) { P.t = t; P.grip = 'palm'; } else if (gone >= 0 && gone < 0.3 && (T.W.st.hands === 2 || T.side === sg)) { P.grip = 'open'; P.close = 0; } else { P.grip = 'open'; P.close = 0.35; }
    } else if (g) {
      const x = min(1, max(0, (now - g.t0) / g.T)); P.grip = 'open'; P.close = 0.1 + 0.4 * x * x; rate = 18;
      q = H.kind === 'palm' ? onto(D.R, H.con[0].n) : !H.con ? H.axis ? hilt() : lies() : level(pinch());
    } else if (h && h.mode === 'feel' && !(L.air && L.air.length)) { q = ST('push', sg); P.grip = 'open'; P.close = 0.1; }
    else if (L && L.air && L.air.length || X.want) { q = ST('under', sg); P.grip = 'open'; P.close = 0.35; }
    else if (X.openT && now - X.openT < 0.28) { q = M.q && !cut ? M.q : ST('open', sg); P.grip = 'open'; P.close = 0; }
    else q = ST('slack', sg);
    if (!t) M.H = null;
    if (B && B.f && B.n && !firm) { q = level(qOf(B.f, B.n)); rate = 60; }   // (the throw has his palm too)
    if (cut) { M.q = q; W[0] = W[1] = W[2] = 0; }
    else if (firm) { if (dt > 1e-4) { const e = rv(qm(q, qc(M.q))), l = len(e) / dt, m = (l > 20 ? 20 / l : 1) / dt; for (let i = 0; i < 3; i++) W[i] = e[i] * m; } M.q = q; }
    else if (dt > 0) { const e = rv(qm(M.q, qc(q))), z = DM.exp(-rate * dt), o = [0, 0, 0]; for (let i = 0; i < 3; i++) { const c = W[i] + rate * e[i]; o[i] = (e[i] + c * dt) * z; W[i] = (W[i] - rate * c * dt) * z; } M.q = qn(qm(qr(o), q)); }
    M.t = now;
    const w = world(M.q); P.f = qv(w, [1, 0, 0]); P.n = qv(w, [0, 1, 0]);
    return P;
  };
})(typeof window !== 'undefined' ? window : globalThis);

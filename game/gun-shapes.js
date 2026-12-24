/* GENERATED from src/gun-shapes.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* gun-shapes.ts (Openings): the shapes a gun is made of, as real surfaces of triangles. Browser and node; no drawing here.

   Before, a gun was boxes and closed rods. A closed rod has no inside, so the smoke of a round came out of a dark block.
   A real muzzle device is a tube with a wall and holes cut through the wall; a receiver is a hollow box with a window in
   its side; a hand guard is a sleeve you can see the barrel through. So the shapes here have walls, and holes that go
   through them.

     OUTLINE   a flat shape: its corners in order, [u, v] or [u, v, r] (r: that corner rounded to a radius of r, in as many
               pieces as it needs or in k: [u, v, r, k]; r -1: not a corner but a point on a smooth curve). No
               machined edge is a knife's, so a corner left bare is still broken by a fraction of a millimetre: that thin
               round is what catches the light and shows the form of a dark gun. r 0 keeps it sharp.
     plate     an outline given a thickness, with holes through it, its rims bevelled (a receiver's side, a sight's base)
     lathe     an outline spun round an axis, as a lathe cuts it: one closed outline gives a tube's outside, its crowned
               face and its bore together, so the bore is truly there to look down
     skin      a wall of some thickness following an outline along the bore, with windows cut through it: a flash hider's
               slots, a brake's ports, an ejection port, a hand guard's vents. The way in is a list of windows, each an
               outline laid on the wall (how far round it, how far along it)
     loft      a surface through a row of outlines (a pistol's grip, a stock, a curved magazine)
     wire      a round bar bent along a line of points
     box       a block with its edges broken

   HOW ROUND A ROUND IS. A curve is drawn as straight pieces. A piece of a circle of radius r that turns through an angle a
   leaves the true curve by r (1 - cos(a / 2)) at its middle, so the angle that keeps that gap to a tolerance e is
   a = 2 acos(1 - e / r). Fine near the eye (e 0.09 mm, a quarter of what one point of the
   screen covers at arm's length: a 22 mm hider in 18 pieces), coarse for a gun far off (e 0.35 mm:
   9 pieces). One rule for every curve, so no part is finer than its neighbour.

   HOW A FACE TAKES THE LIGHT. Every corner carries the way its surface faces there. On a flat it is the flat's own, on a
   round it turns smoothly, and across a bevel it runs from one flat's to the other's, so the bevel is lit as the round it
   stands for. Each corner also carries what the light cannot be worked out from later: how open it lies (1 in the open,
   less in a slot or a bore: `open`), and whether it is on a broken edge, where a finish wears first (`edge`).

   MILLIMETRES. A gun's drawings are in millimetres, so its shapes are too. Here x is forward along the bore, y to the right and
   z up from the BORE. finish() turns that into the weapon's own frame, in metres, z up from the sight line. */
(function (root     ) {
  'use strict';
  const PI = Math.PI, TAU = 2 * PI, hypot = Math.hypot, cos = Math.cos, sin = Math.sin, min = Math.min, max = Math.max, abs = Math.abs, sqrt = Math.sqrt;
  /* e, mm: how far a drawn curve may leave the true one, near and far; and how far a bare corner is broken */
  const TOL = [.09, .35, 1.2], BREAK = [.35, 0, 0];

  /* ---- outlines --------------------------------------------------------------------------------------------------- */
  /* An outline ready to use, counter-clockwise: n corners (u, v); for the side that arrives at corner i the way out of the
     shape there (au, av), for the side that leaves it (bu, bv), the same two numbers where the outline is smooth; and e[i],
     whether the side from i to i + 1 is a broken edge. For moving it inwards (inset): rm[i] how far corner i can go before a
     rounded corner's round has shrunk to nothing, and past that (mu, mv) the way it goes from there; `most`, how far the
     whole can go before its shortest side has. ro and `grow` are the same two for moving it outwards, as a hole's edge does
     when it is bevelled: there it is the corners that turn the other way that shrink. */
  const made = ()      => ({ n: 0, u: [], v: [], au: [], av: [], bu: [], bv: [], e: [], rm: [], ro: [], mu: [], mv: [], most: 1e9, grow: 1e9 });
  const put = (L     , u        , v        , au        , av        , bu        , bv        , e        , rm = 1e9, mu = 0, mv = 0, ro = 1e9) => {
    L.u.push(u); L.v.push(v); L.au.push(au); L.av.push(av); L.bu.push(bu); L.bv.push(bv); L.e.push(e); L.rm.push(rm); L.ro.push(ro); L.mu.push(mu); L.mv.push(mv); L.n++;
  };
  const stepFor = (r        , tol        ) => r > tol ? min(1.6, 2 * Math.acos(max(-1, 1 - tol / r))) : 1.6;
  const areaOf = (u          , v          ) => { let a = 0; for (let i = 0, n = u.length, j = n - 1; i < n; j = i++) a += u[j] * v[i] - u[i] * v[j]; return a / 2; };
  /* ('ends': a line that does not close, with a surface on its left as it is walked: along a gun's outside from back to
     front, over its front, and back down its bore) */
  function outline(pts            , tol = TOL[0], brk = BREAK[0], ends = false, like           )      {
    let P = pts.filter((p, i) => { const q = pts[(i + pts.length - 1) % pts.length]; return ends && !i || hypot(p[0] - q[0], p[1] - q[1]) > 1e-4; });
    if (ends || areaOf(P.map((p) => p[0]), P.map((p) => p[1])) < 0) P = P.slice().reverse();
    if (ends) { const a = P[0], b = P[1], c = P[P.length - 1], d = P[P.length - 2]; P = [[2 * a[0] - b[0], 2 * a[1] - b[1]], [a[0], a[1], 0]].concat(P.slice(1, -1), [[c[0], c[1], 0], [2 * c[0] - d[0], 2 * c[1] - d[1]]]); }
    const n = P.length, L = made(), steps           = L.steps = []; if (like && like.length !== n) like = undefined;
    /* how far along each side a corner's round may reach: half of it, or all that its neighbour's round leaves */
    const turn = new Array(n), want = new Array(n), side = new Array(n);
    for (let i = 0; i < n; i++) {
      const p = P[(i + n - 1) % n], c = P[i], q = P[(i + 1) % n];
      const e1u = c[0] - p[0], e1v = c[1] - p[1], e2u = q[0] - c[0], e2v = q[1] - c[1];
      side[i] = hypot(e2u, e2v);
      turn[i] = Math.atan2(e1u * e2v - e1v * e2u, e1u * e2u + e1v * e2v);
      const r = ends && (i < 2 || i > n - 3) ? 0 : c[2] != null ? max(0, c[2]) : abs(turn[i]) > .44 ? brk : 0;
      want[i] = r > 0 && abs(turn[i]) > .03 ? r * Math.tan(abs(turn[i]) / 2) : 0;
    }
    if (!ends) for (let i = 0; i < n; i++) { const w = Math.tan(turn[i] / 2) + Math.tan(turn[(i + 1) % n] / 2); if (w > 1e-3) L.most = min(L.most, side[i] / w); else if (w < -1e-3) L.grow = min(L.grow, -side[i] / w); }
    for (let i = ends ? 1 : 0; i < (ends ? n - 1 : n); i++) {
      const p = P[(i + n - 1) % n], c = P[i], q = P[(i + 1) % n], h = (i + n - 1) % n, l1 = side[h], l2 = side[i];
      const d1u = (c[0] - p[0]) / l1, d1v = (c[1] - p[1]) / l1, d2u = (q[0] - c[0]) / l2, d2v = (q[1] - c[1]) / l2;
      const n1u = d1v, n1v = -d1u, n2u = d2v, n2v = -d2u, T = turn[i];
      let t = want[i];
      /* (one of several outlines a body is stretched over must have a corner's points wherever the others have: `like`) */
      if (like) { if (!like[i]) t = 0; else if (!(t > 0)) t = abs(T) > 1e-3 ? 1e-3 : 0; }
      steps.push(0);
      if (like && like[i] && !t) { for (let j = 0; j <= like[i]; j++) put(L, c[0], c[1], n2u, n2v, n2u, n2v, 0); steps[i] = like[i]; }
      else if (t > 0) {
        const share = (w        , l        ) => w <= 0 ? l * .98 : t + w <= l ? t : l * t / (t + w);
        t = min(t, share(want[h], l1), share(want[(i + 1) % n], l2));
        const r = t / Math.tan(abs(T) / 2), s = T > 0 ? 1 : -1;
        const cu = c[0] - d1u * t - n1u * r * s, cv = c[1] - d1v * t - n1v * r * s;
        const k = steps[i] = like ? like[i] : c[3] || max(1, Math.ceil(abs(T) / stepFor(r, tol) - .01)), a0 = Math.atan2(n1v * s, n1u * s), small = r < 1.6 ? 1 : 0, h2 = cos(T / 2), ml = hypot(n1u + n2u, n1v + n2v) || 1, mu = (n1u + n2u) / ml / h2, mv = (n1v + n2v) / ml / h2;
        for (let j = 0; j <= k; j++) {
          const a = a0 + T * j / k, x = cos(a), y = sin(a);
          put(L, cu + x * r, cv + y * r, x * s, y * s, x * s, y * s, j < k ? small : 0, T > 0 ? r : 1e9, mu, mv, T < 0 ? r : 1e9);
        }
      } else if (abs(T) < .44 || c[2] === -1) {
        let mu = n1u + n2u, mv = n1v + n2v; const l = hypot(mu, mv) || 1; mu /= l; mv /= l;
        put(L, c[0], c[1], mu, mv, mu, mv, 0);
      } else put(L, c[0], c[1], n1u, n1v, n2u, n2v, 0);
    }
    L.ends = ends;
    return L;
  }
  /* a circle; `n` corners, or as many as the tolerance asks for (never under 6) */
  function circle(u        , v        , r        , tol = TOL[0], n = 0)      {
    const L = made(), k = n || max(6, Math.ceil(TAU / stepFor(r, tol)));
    for (let i = 0; i < k; i++) { const a = TAU * i / k, x = cos(a), y = sin(a); put(L, u + x * r, v + y * r, x, y, x, y, 0); }
    L.most = r;
    return L;
  }
  /* an outline moved in by d (out, for d under nought), corner for corner */
  function inset(L     , d        )      {
    const u = new Array(L.n), v = new Array(L.n);
    d = max(min(d, L.most * .92), -L.grow * .92);
    for (let i = 0; i < L.n; i++) {
      if (-d > L.ro[i]) { const r = L.ro[i], k = -d - r; u[i] = L.u[i] + L.au[i] * r + L.mu[i] * k; v[i] = L.v[i] + L.av[i] * r + L.mv[i] * k; continue; }
      if (d > L.rm[i]) { const r = L.rm[i], k = d - r; u[i] = L.u[i] - L.au[i] * r - L.mu[i] * k; v[i] = L.v[i] - L.av[i] * r - L.mv[i] * k; continue; }
      let mu = L.au[i] + L.bu[i], mv = L.av[i] + L.bv[i]; const l = hypot(mu, mv) || 1; mu /= l; mv /= l;
      const k = d / max(.35, mu * L.au[i] + mv * L.av[i]);
      u[i] = L.u[i] - mu * k; v[i] = L.v[i] - mv * k;
    }
    return { n: L.n, u, v, au: L.au, av: L.av, bu: L.bu, bv: L.bv, e: L.e, rm: L.rm, ro: L.ro, mu: L.mu, mv: L.mv, most: L.most, grow: L.grow };
  }

  /* ---- a flat face with holes in it, cut into triangles ----------------------------------------------------------
     Each hole is joined to the outside by a cut from its rightmost corner to a corner of the outline that it can see, which
     leaves one outline with no holes; then its ears are cut off one at a time (an ear: a corner that sticks out, with no
     other corner of the outline inside the triangle it makes with its neighbours). */
  function triangles(U          , V          , ends          )           {
    const cross = (a        , b        , c        ) => (U[b] - U[a]) * (V[c] - V[a]) - (V[b] - V[a]) * (U[c] - U[a]);
    let ring           = []; for (let i = 0; i < ends[0]; i++) ring.push(i);
    const holes             = [];
    for (let h = 1; h < ends.length; h++) { const r           = []; for (let i = ends[h] - 1; i >= ends[h - 1]; i--) r.push(i); holes.push(r); }
    const right = (r          ) => { let k = 0; for (let i = 1; i < r.length; i++) if (U[r[i]] > U[r[k]]) k = i; return k; };
    holes.sort((a, b) => U[b[right(b)]] - U[a[right(a)]]);
    for (const H of holes) {
      const m = right(H), M = H[m], mu = U[M], mv = V[M];
      let best = Infinity, at = -1;
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i], b = ring[(i + 1) % ring.length], va = V[a], vb = V[b];
        if ((va > mv) === (vb > mv) && va !== mv && vb !== mv) continue;
        if (va === vb) continue;
        if (min(va, vb) > mv || max(va, vb) < mv) continue;
        const x = U[a] + (mv - va) / (vb - va) * (U[b] - U[a]);
        if (x >= mu - 1e-9 && x < best) { best = x; at = U[a] > U[b] ? i : (i + 1) % ring.length; }
      }
      if (at < 0) continue;
      /* anything of the outline between M and that corner is nearer: the one at the flattest angle can be seen */
      const P = ring[at], I = best; let flat = Infinity;
      /* (a corner that an earlier cut runs to is in the outline twice: the one whose own side of the cut M lies on is meant) */
      const sees = (i        ) => {
        const p = ring[(i + ring.length - 1) % ring.length], q = ring[i], r = ring[(i + 1) % ring.length], l = cross(p, q, M) >= 0, k = cross(q, r, M) >= 0;
        return cross(p, q, r) > 0 ? l && k : l || k;
      };
      if (!sees(at)) for (let i = 0; i < ring.length; i++) if (U[ring[i]] === U[P] && V[ring[i]] === V[P] && sees(i)) { at = i; break; }
      if (abs(V[P] - mv) > 1e-9) for (let i = 0; i < ring.length; i++) {
        const q = ring[i]; if (q === P || U[q] < mu || U[q] === U[P] && V[q] === V[P] || !sees(i)) continue;
        const s1 = (I - mu) * (V[q] - mv), a1 = (U[P] - I) * (V[q] - mv) - (V[P] - mv) * (U[q] - I), a2 = (mu - U[P]) * (V[q] - V[P]) - (mv - V[P]) * (U[q] - U[P]);
        const inside = V[P] >= mv ? s1 >= 0 && a1 >= 0 && a2 >= 0 : s1 <= 0 && a1 <= 0 && a2 <= 0;
        if (!inside) continue;
        const ang = abs(V[q] - mv) / max(1e-12, U[q] - mu);
        if (ang < flat - 1e-12) { flat = ang; at = i; }
      }
      const cut = H.slice(m).concat(H.slice(0, m), [M, ring[at]]);
      ring = ring.slice(0, at + 1).concat(cut, ring.slice(at + 1));
    }
    const out           = [];
    const inTri = (a        , b        , c        , p        ) => cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0;
    const same = (a        , b        ) => U[a] === U[b] && V[a] === V[b];
    let guard = 0, i = 0;
    while (ring.length > 3 && guard < ring.length * 2) {
      const n = ring.length; i %= n;
      const a = ring[(i + n - 1) % n], b = ring[i], c = ring[(i + 1) % n], k = cross(a, b, c);
      let ear = k > 1e-10;
      if (ear) for (let j = 0; j < n; j++) { const p = ring[j]; if (p === a || p === b || p === c || same(p, a) || same(p, b) || same(p, c)) continue; if (inTri(a, b, c, p)) { ear = false; break; } }
      if (ear || k > -1e-10 && k <= 1e-10) { if (ear) out.push(a, b, c); ring.splice(i, 1); guard = 0; if (ear) i++; } else { i++; guard++; }
    }
    if (ring.length === 3 && cross(ring[0], ring[1], ring[2]) > 1e-10) out.push(ring[0], ring[1], ring[2]);
    return out;
  }

  /* ---- a part being made ------------------------------------------------------------------------------------------ */
  /* `far`: 0 for a gun close to the eye, 1 for one a few metres off (coarser curves, no bevels) */
  function solid(far = 0)      {
    const tol = TOL[far], brk = BREAK[far];
    const g      = { far, tol, pos: [], nor: [], at: [], idx: [], m: 0, o: 1, wear: 1, p: 0, parts: [{ tag: '', j: 0 }] };
    let T                  = null; const stack        = [];
    /* ---- where it is being put: a turn and a shift laid on everything made until it is taken off again ---- */
    const mul = (A                 , B          ) => {
      if (!A) return B;
      const R = new Array(12);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) R[r * 4 + c] = A[r * 4] * B[c] + A[r * 4 + 1] * B[4 + c] + A[r * 4 + 2] * B[8 + c] + (c === 3 ? A[r * 4 + 3] : 0);
      return R;
    };
    g.with = (M          , f            ) => { stack.push(T); T = mul(T, M); f(); T = stack.pop(); return g; };
    g.move = (x        , y        , z        , f            ) => g.with([1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z], f);
    /* turned by `a` about the line through p along the unit axis d (right-handed about it in the frame's own numbers) */
    g.turn = (p          , d          , a        , f            ) => {
      const c = cos(a), s = sin(a), k = 1 - c, [x, y, z] = d;
      const R = [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
      return g.with([R[0], R[1], R[2], p[0] - R[0] * p[0] - R[1] * p[1] - R[2] * p[2], R[3], R[4], R[5], p[1] - R[3] * p[0] - R[4] * p[1] - R[5] * p[2], R[6], R[7], R[8], p[2] - R[6] * p[0] - R[7] * p[1] - R[8] * p[2]], f);
    };
    /* round the bore: turned about the line along x through (y, z), so that what was made over it is `a` round to the right */
    g.round = (y        , z        , a        , f            ) => g.turn([0, y, z], [1, 0, 0], -a, f);
    g.mirror = (f            ) => g.with([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0], f);
    /* both sides: made as asked for on the right, and mirrored on the left */
    g.both = (f                        ) => { f(1); return g.mirror(() => f(-1)); };
    /* a frame of its own: x' along d, z' as near u as it can be, from p */
    g.frame = (p          , d          , u          , f            ) => {
      const l = hypot(d[0], d[1], d[2]), X = [d[0] / l, d[1] / l, d[2] / l], k = u[0] * X[0] + u[1] * X[1] + u[2] * X[2];
      const Z0 = [u[0] - X[0] * k, u[1] - X[1] * k, u[2] - X[2] * k], zl = hypot(Z0[0], Z0[1], Z0[2]) || 1, Z = [Z0[0] / zl, Z0[1] / zl, Z0[2] / zl];
      const Y = [Z[1] * X[2] - Z[2] * X[1], Z[2] * X[0] - Z[0] * X[2], Z[0] * X[1] - Z[1] * X[0]];
      return g.with([X[0], Y[0], Z[0], p[0], X[1], Y[1], Z[1], p[1], X[2], Y[2], Z[2], p[2]], f);
    };
    /* its material, for what is made next (gun-parts.ts names them); and how open what is made next lies: a number, or a
       function of the place in the shape's own axes */
    g.mat = (m        , f             ) => { if (!f) { g.m = m; return g; } const was = g.m; g.m = m; f(); g.m = was; return g; };
    /* which moving part it belongs to: everything made in f goes with the part of that name (and number, where there are
       several: the rounds of a belt). What belongs to none is the gun's own body, part 0 */
    g.on = (tag        , f            , j = 0) => {
      const was = g.p; let k = g.parts.findIndex((q     ) => q.tag === tag && q.j === j); if (k < 0) { k = g.parts.length; g.parts.push({ tag, j }); }
      g.p = k; f(); g.p = was; return g;
    };
    g.making = ()                     => g.parts[g.p].tag || undefined;
    g.open = (o     , f             ) => { if (!f) { g.o = o; return g; } const was = g.o; g.o = o; f(); g.o = was; return g; };

    function vert(x        , y        , z        , nx        , ny        , nz        , e = 0, o = 1)         {
      const i = g.pos.length / 3, op = typeof g.o === 'function' ? g.o(x, y, z) : g.o;
      if (T) {
        const X = T[0] * x + T[1] * y + T[2] * z + T[3], Y = T[4] * x + T[5] * y + T[6] * z + T[7], Z = T[8] * x + T[9] * y + T[10] * z + T[11];
        const NX = T[0] * nx + T[1] * ny + T[2] * nz, NY = T[4] * nx + T[5] * ny + T[6] * nz, NZ = T[8] * nx + T[9] * ny + T[10] * nz;
        x = X; y = Y; z = Z; nx = NX; ny = NY; nz = NZ;
      }
      const l = hypot(nx, ny, nz) || 1;
      g.pos.push(x, y, z); g.nor.push(nx / l, ny / l, nz / l); g.at.push(g.m, max(0, min(1, op * o)), e * g.wear, g.p);
      return i;
    }
    /* a triangle, wound so that it faces the way its corners say it does; one with no area is left out */
    function tri(a        , b        , c        ) {
      const P = g.pos, N = g.nor, A = a * 3, B = b * 3, C = c * 3;
      const ux = P[B] - P[A], uy = P[B + 1] - P[A + 1], uz = P[B + 2] - P[A + 2], vx = P[C] - P[A], vy = P[C + 1] - P[A + 1], vz = P[C + 2] - P[A + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      if (x * x + y * y + z * z < 1e-8) return;
      const d = x * (N[A] + N[B] + N[C]) + y * (N[A + 1] + N[B + 1] + N[C + 1]) + z * (N[A + 2] + N[B + 2] + N[C + 2]);
      if (d >= 0) g.idx.push(a, b, c); else g.idx.push(a, c, b);
    }
    const quad = (a        , b        , c        , d        ) => { tri(a, b, c); tri(a, c, d); };
    g.vert = vert; g.tri = tri; g.quad = quad;
    g.place = (x        , y        , z        ) => T ? [T[0] * x + T[1] * y + T[2] * z + T[3], T[4] * x + T[5] * y + T[6] * z + T[7], T[8] * x + T[9] * y + T[10] * z + T[11]] : [x, y, z];
    g.faces = (x        , y        , z        ) => T ? [T[0] * x + T[1] * y + T[2] * z, T[4] * x + T[5] * y + T[6] * z, T[8] * x + T[9] * y + T[10] * z] : [x, y, z];
    g.line = (pts            ) => Array.isArray(pts) ? outline(pts, tol, brk) : pts;
    g.circle = (u        , v        , r        , n = 0) => circle(u, v, r, tol, n);

    /* the places in an outline drawn once each: corner i as the start of its side, and corner j as the end of it */
    function sides(L     , f                                                                                           ) {
      for (let i = 0; i < (L.ends ? L.n - 1 : L.n); i++) { const j = (i + 1) % L.n; f(i, j, L.bu[i], L.bv[i], L.au[j], L.av[j], L.e[i]); }
    }

    /* PLATE. An outline (and holes in it) given a thickness from lo to hi along an axis: 'y' (the outline in x and z: a gun's
       side), 'z' (x and y: from above) or 'x' (y and z: from the front). b: its rims' bevel; lo0, hi0: that end is against
       something else and is not drawn. round: the bevel is a rounded edge of that many steps instead (a stock's), b in from
       the side and bh down from the face. */
    g.plate = (out     , lo        , hi        , o      = {}) => {
      const ax = o.ax || 'y', L = g.line(out), H = (o.holes || []).map((h     ) => g.line(h));
      const soft = !!o.round, rk = soft ? (far ? 3 - far : o.round) : 1;
      const b = soft ? o.b : far ? 0 : o.b != null ? o.b : min(.5, (hi - lo) * .3), b0 = o.lo0 ? 0 : b, b1 = o.hi0 ? 0 : b, bh = soft && o.bh != null ? o.bh : b, h0 = o.lo0 ? 0 : bh, h1 = o.hi0 ? 0 : bh;
      /* the rim's steps: [how far in, how far towards the face, and which way it looks there: sideways, outwards] */
      const RIM             = []; for (let k = 0; k <= rk; k++) { const a = k / rk * PI / 2, p = cos(a) / (b || 1), q = sin(a) / (bh || 1), l = hypot(p, q) || 1; RIM.push([1 - cos(a), sin(a), k === rk ? 0 : p / l, k ? k === rk ? 1 : q / l : 0]); }
      const V      = ax === 'y' ? (u        , v        , w        , nu        , nv        , nw        , e        , q        ) => vert(u, w, v, nu, nw, nv, e, q)
        : ax === 'z' ? (u        , v        , w        , nu        , nv        , nw        , e        , q        ) => vert(u, v, w, nu, nv, nw, e, q)
          : (u        , v        , w        , nu        , nv        , nw        , e        , q        ) => vert(w, u, v, nw, nu, nv, e, q);
      const deep = o.deep != null ? o.deep : .45;                     // how open the wall of a hole through it lies
      const cap = (w        , s        , dd        ) => {
        const U           = [], W           = [], ends           = [];
        const add = (Q     ) => { for (let i = 0; i < Q.n; i++) { U.push(Q.u[i]); W.push(Q.v[i]); } ends.push(U.length); };
        add(dd ? inset(L, dd) : L); for (const h of H) add(dd ? inset(h, -dd) : h);
        const id = U.map((u, i) => V(u, W[i], w, 0, 0, s, 0, 1)), T3 = triangles(U, W, ends);
        for (let i = 0; i < T3.length; i += 3) tri(id[T3[i]], id[T3[i + 1]], id[T3[i + 2]]);
      };
      if (!o.lo0 && !o.nolo) cap(lo, -1, b0);
      if (!o.hi0 && !o.nohi) cap(hi, 1, b1);
      const wall = (Q     , s        , q        ) => {
        const I0 = b0 ? RIM.map((r) => r[0] ? inset(Q, b0 * r[0] * s) : Q) : null, I1 = b1 ? RIM.map((r) => r[0] ? inset(Q, b1 * r[0] * s) : Q) : null, re = soft ? 0 : 1;
        sides(Q, (i, j, au, av, bu, bv, e) => {
          const a = V(Q.u[i], Q.v[i], lo + h0, au * s, av * s, 0, e, q), c = V(Q.u[j], Q.v[j], lo + h0, bu * s, bv * s, 0, e, q);
          const d = V(Q.u[j], Q.v[j], hi - h1, bu * s, bv * s, 0, e, q), f = V(Q.u[i], Q.v[i], hi - h1, au * s, av * s, 0, e, q);
          quad(a, c, d, f);
          for (const [I, w, hh, up] of [[I0, lo + h0, -h0, -1], [I1, hi - h1, h1, 1]]         ) if (I) for (let k = 0; k < rk; k++) {
            const A = I[k], B = I[k + 1], [, ka, sa, ua] = RIM[k], [, kb, sb, ub] = RIM[k + 1], qa = q + (1 - q) * k / rk, qb = q + (1 - q) * (k + 1) / rk;
            quad(V(A.u[i], A.v[i], w + hh * ka, au * s * sa, av * s * sa, up * ua, re, qa), V(A.u[j], A.v[j], w + hh * ka, bu * s * sa, bv * s * sa, up * ua, re, qa), V(B.u[j], B.v[j], w + hh * kb, bu * s * sb, bv * s * sb, up * ub, re, qb), V(B.u[i], B.v[i], w + hh * kb, au * s * sb, av * s * sb, up * ub, re, qb));
          }
        });
      };
      if (!o.nowall) wall(L, 1, 1);
      for (const h of H) wall(h, -1, deep);
      return g;
    };

    /* LATHE. An outline [x, r] (r from the axis, never under it) spun round the line along x through (y, z), or round y or z
       through the other two (ax). A bore is a dent in the outline: from the muzzle's face back along the bore's wall to its
       bottom on the axis. `w`: only part of the way round, [from, to] (0 up, to the right). `in`: how deep the sides that
       face the axis are taken to lie: a point t down a hole of radius a sees the share a2 / (a2 + t2) of the light its
       mouth has (the whole mouth is that part of its sky). */
    g.lathe = (prof     , o      = {}) => {
      const y0 = o.y || 0, z0 = o.z || 0, L = o.ends ? outline(prof, tol, brk, true) : g.line(prof), ax = o.ax || 'x';
      let R = 0; for (let i = 0; i < L.n; i++) R = max(R, L.v[i]);
      const all = !o.w, n = o.n || max(far ? 5 : 8, Math.ceil((all ? TAU : o.w[1] - o.w[0]) / stepFor(R, tol))), w0 = all ? 0 : o.w[0], dw = (all ? TAU : o.w[1] - o.w[0]) / n;
      const S           = [], C           = []; for (let k = 0; k <= n; k++) { S.push(sin(w0 + dw * k)); C.push(cos(w0 + dw * k)); }
      if (all) { S[n] = S[0]; C[n] = C[0]; }
      /* the mouth of a bore: the foremost x of the sides that face the axis */
      let mouth = -1e9, ra = 1e9; for (let i = 0; i < L.n; i++) if (L.bv[i] < -.5 && L.v[i] > 1e-3) mouth = max(mouth, L.u[i]);
      for (let i = 0; i < L.n; i++) if (L.v[i] > 1e-3) ra = min(ra, L.v[i]);
      const deep = (i        , nv        ) => nv < -.35 && o.in !== 0 ? (() => { const t = max(0, (o.mouth != null ? o.mouth : mouth) - L.u[i]), a = max(o.a || ra, L.v[i] * .6); return max(.04, a * a / (a * a + t * t)); })() : 1;
      const V = ax === 'x' ? (x        , r        , k        , nx        , nr        , e        , q        ) => vert(x, y0 + r * S[k], z0 + r * C[k], nx, nr * S[k], nr * C[k], e, q)
        : ax === 'y' ? (x        , r        , k        , nx        , nr        , e        , q        ) => vert(y0 + r * S[k], x, z0 + r * C[k], nr * S[k], nx, nr * C[k], e, q)
          : (x        , r        , k        , nx        , nr        , e        , q        ) => vert(y0 + r * S[k], z0 + r * C[k], x, nr * S[k], nr * C[k], nx, e, q);
      sides(L, (i, j, au, av, bu, bv, e) => {
        if (L.v[i] < 1e-4 && L.v[j] < 1e-4) return;                   // along the axis itself
        if (o.skip && o.skip(L.u[i], L.v[i], L.u[j], L.v[j])) return;
        let p = V(L.u[i], L.v[i], 0, au, av, e, deep(i, av)), q = V(L.u[j], L.v[j], 0, bu, bv, e, deep(j, bv));
        const p0 = p, q0 = q;
        for (let k = 1; k <= n; k++) {
          const last = all && k === n, a = last ? p0 : V(L.u[i], L.v[i], k, au, av, e, deep(i, av)), c = last ? q0 : V(L.u[j], L.v[j], k, bu, bv, e, deep(j, bv));
          quad(p, q, c, a); p = a; q = c;
        }
      });
      return g;
    };
    /* the same for a line that does not close: along the outside from the back to the front, over the front, down the hole */
    g.spin = (line     , o      = {}) => g.lathe(line, { ...o, ends: true });
    /* a plain round bar from x0 to x1, ends closed; a tube when it has a bore */
    g.rod = (x0        , x1        , r        , o      = {}) => g.lathe(o.bore ? [[x0, o.bore], [x0, r], [x1, r], [x1, o.bore]] : [[x0, 0], [x0, r, o.c], [x1, r, o.c], [x1, 0]], o);
    /* a round bar from point a to point b */
    g.bar = (a          , b          , r        , o      = {}) => {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(d[0], d[1], d[2]);
      return g.frame(a, d, abs(d[2]) > .9 * l ? [1, 0, 0] : [0, 0, 1], () => g.rod(0, l, r, o));
    };

    /* SKIN. A wall `t` thick following an outline (in y and z) from x0 to x1, with windows through it. A window is
       {x: how far along its middle is, at: an outline [ds, dx] about that middle, ds round the wall and dx along it}, and
       where round the wall: {a: an angle, 0 up and on to the right}, {y, z: a place; the nearest of the wall to it} or
       {c: how far from the outline's first corner}. The wall is cut into
       strips at every corner of the outline and of every window, so within a strip a window's two ends are straight lines
       and what is left of the wall is plain four-cornered pieces: no cutting of one solid out of another is needed.
       k0, k1: the outline's size at x0 and at x1 (a cone). b0, b1: the rims' bevel; no0, no1: that end not drawn. */
    g.skin = (sec     , x0        , x1        , t        , wins        = [], o      = {}) => {
      const L = g.line(sec), n = L.n, S = [0]; for (let i = 0; i < n; i++) { const j = (i + 1) % n; S.push(S[i] + hypot(L.u[j] - L.u[i], L.v[j] - L.v[i])); }
      const len = S[n], cu = o.cy || 0, cv = o.cz || 0, k0 = o.k0 || 1, k1 = o.k1 || 1, c = far ? 0 : o.c != null ? o.c : min(.4, t * .35);
      const near = (y        , z        ) => {
        let b = 1e9, s = 0;
        for (let i = 0; i < n; i++) { const j = (i + 1) % n, du = L.u[j] - L.u[i], dv = L.v[j] - L.v[i], l2 = du * du + dv * dv || 1e-12, f = max(0, min(1, ((y - L.u[i]) * du + (z - L.v[i]) * dv) / l2)), d = hypot(L.u[i] + du * f - y, L.v[i] + dv * f - z); if (d < b) { b = d; s = S[i] + sqrt(l2) * f; } }
        return s;
      };
      let reach = 0; for (let i = 0; i < n; i++) reach = max(reach, hypot(L.u[i] - cu, L.v[i] - cv));
      /* the windows: W the hole itself, G the same grown by the chamfer round its rim */
      const WN = wins.map((w     ) => {
        const mid = w.c != null ? w.c : w.a != null ? near(cu + reach * sin(w.a), cv + reach * cos(w.a)) : near(w.y, w.z), W = g.line(w.at), G = c ? inset(W, -c) : W;
        const f = (Q     ) => ({ n: Q.n, s: Q.u.map((v        ) => v + mid), x: Q.v.map((v        ) => v + w.x), nu: Q.au, nv: Q.av, bu: Q.bu, bv: Q.bv });
        const q = { W: f(W), G: f(G), lo: 0, hi: 0, o: w.o };
        q.lo = Math.min(...q.G.s); q.hi = Math.max(...q.G.s);
        return q;
      });
      /* the seam goes where no window is */
      let seam = 0;
      if (WN.length) {
        const cuts = [0].concat(...WN.map((w) => [w.lo - 1e-2, w.hi + 1e-2]));
        for (const s0 of cuts) { const s = ((s0 % len) + len) % len; if (WN.every((w) => { for (const k of [-1, 0, 1]) if (s + k * len > w.lo + 1e-4 && s + k * len < w.hi - 1e-4) return false; return true; })) { seam = s; break; } }
        for (const w of WN) { const m = (w.lo + w.hi) / 2, d = Math.floor((m - seam) / len) * len; w.lo -= d; w.hi -= d; for (const Q of [w.W, w.G]) for (let i = 0; i < Q.n; i++) Q.s[i] -= d; }
      }
      /* the strips' edges. (A corner of a window within .03 mm of a corner of the outline is put on it: else a strip a few
         thousandths wide would be drawn between the two.) */
      const cut           = [seam, seam + len];
      for (let i = 0; i < n; i++) { let s = S[i]; if (s < seam) s += len; cut.push(s); }
      const known = cut.slice(); for (const w of WN) for (const Q of [w.W, w.G]) for (let i = 0; i < Q.n; i++) { const k = known.find((s) => abs(s - Q.s[i]) < .03); if (k === undefined) known.push(Q.s[i]); else Q.s[i] = k; }
      for (const w of WN) for (const Q of [w.W, w.G]) for (const s of Q.s) if (s > seam && s < seam + len) cut.push(s);
      cut.sort((a, b) => a - b);
      const X           = []; for (const s of cut) if (!X.length || s - X[X.length - 1] > 2e-4) X.push(s);
      X[X.length - 1] = seam + len;
      /* how each corner moves for each metre into the wall */
      const IN = inset(L, 1); for (let i = 0; i < n; i++) { IN.u[i] = L.u[i] - IN.u[i]; IN.v[i] = L.v[i] - IN.v[i]; }
      /* the outline at s, on the side that holds it (mid: a place inside the strip being drawn) */
      const on = (s        , mid        ) => {
        let m = mid; while (m >= len) m -= len; while (m < 0) m += len;
        let i = 0; while (i < n - 1 && S[i + 1] <= m) i++;
        const j = (i + 1) % n, q = s - (mid - m), f = max(0, min(1, (q - S[i]) / ((S[i + 1] - S[i]) || 1)));
        let nu = L.bu[i] + (L.au[j] - L.bu[i]) * f, nv = L.bv[i] + (L.av[j] - L.bv[i]) * f; const l = hypot(nu, nv) || 1;
        return { u: L.u[i] + (L.u[j] - L.u[i]) * f, v: L.v[i] + (L.v[j] - L.v[i]) * f, nu: nu / l, nv: nv / l, iu: IN.u[i] + (IN.u[j] - IN.u[i]) * f, iv: IN.v[i] + (IN.v[j] - IN.v[i]) * f, e: L.e[i] };
      };
      const slope = (k1 - k0) / (x1 - x0), size = (x        ) => k0 + slope * (x - x0);
      const V = (p     , x        , d        , s        , e        , q        ) => {
        const k = size(x), u = p.u - p.iu * d, v = p.v - p.iv * d;
        const r = (p.u - cu) * p.nu + (p.v - cv) * p.nv;
        return vert(x, cu + (u - cu) * k, cv + (v - cv) * k, -slope * r * s, p.nu * s, p.nv * s, e, q);
      };
      const at = (Q     , s        , hi         ) => {
        let r = hi ? -Infinity : Infinity;
        for (let i = 0; i < Q.n; i++) {
          const j = (i + 1) % Q.n, a = Q.s[i], b = Q.s[j];
          if (s < min(a, b) - 1e-6 || s > max(a, b) + 1e-6) continue;
          if (abs(b - a) < 1e-6) { r = hi ? max(r, Q.x[i], Q.x[j]) : min(r, Q.x[i], Q.x[j]); continue; }
          const x = Q.x[i] + (Q.x[j] - Q.x[i]) * (s - a) / (b - a); r = hi ? max(r, x) : min(r, x);
        }
        return r;
      };
      const bv0 = o.no0 ? 0 : o.b0 != null ? (far ? 0 : o.b0) : c, bv1 = o.no1 ? 0 : o.b1 != null ? (far ? 0 : o.b1) : c, inn = o.in != null ? o.in : .3;
      /* what is left of the wall in strip i, outside (the grown windows) or inside: [from at its first edge, from at its
         second, to at its first, to at its second], and every place such a piece begins or ends on each edge, so that a piece
         is given its neighbour's corners too and no crack can open between them */
      const left = (grown         ) => {
        const marks             = X.map(() => []), all               = [], xa = grown ? x0 + bv0 : x0, xb = grown ? x1 - bv1 : x1;
        for (let i = 0; i + 1 < X.length; i++) {
          const a = X[i], b = X[i + 1], m = (a + b) / 2, r             = [];
          const E = WN.filter((w) => { const Q = grown ? w.G : w.W; let lo = 1e9, hi = -1e9; for (const v of Q.s) { lo = min(lo, v); hi = max(hi, v); } return lo < m && hi > m; })
            .map((w) => { const Q = grown ? w.G : w.W; return [at(Q, a, false), at(Q, b, false), at(Q, a, true), at(Q, b, true)]; }).sort((p, q) => p[0] + p[1] - q[0] - q[1]);
          let la = xa, lb = xa;
          for (const w of E) { if (w[0] > la + 1e-4 || w[1] > lb + 1e-4) r.push([la, lb, w[0], w[1]]); la = w[2]; lb = w[3]; }
          r.push([la, lb, xb, xb]); all.push(r);
          for (const q of r) { marks[i].push(q[0], q[2]); marks[i + 1].push(q[1], q[3]); }
        }
        const e = marks[0].concat(marks[X.length - 1]); marks[0] = e; marks[X.length - 1] = e;
        return { all, marks: marks.map((q) => { q.sort((p, r) => p - r); return q.filter((v, k) => !k || v - q[k - 1] > 1e-4); }) };
      };
      const OUT = left(true), INN = left(false);
      for (let i = 0; i + 1 < X.length; i++) {
        const a = X[i], b = X[i + 1], m = (a + b) / 2, A = on(a, m), B = on(b, m);
        const strip = (Q     , d        , s        , q     ) => {
          for (const w of Q.all[i]) {
            const la = [w[0]].concat(Q.marks[i].filter((v        ) => v > w[0] + 1e-4 && v < w[2] - 1e-4), [w[2]]), lb = [w[1]].concat(Q.marks[i + 1].filter((v        ) => v > w[1] + 1e-4 && v < w[3] - 1e-4), [w[3]]);
            const ia = la.map((x) => V(A, x, d, s, A.e, q)), ib = lb.map((x) => V(B, x, d, s, A.e, q)), fa = (k        ) => (la[k] - w[0]) / (w[2] - w[0] || 1), fb = (k        ) => (lb[k] - w[1]) / (w[3] - w[1] || 1);
            let p = 0, r = 0;
            while (p < la.length - 1 || r < lb.length - 1) if (p < la.length - 1 && (r >= lb.length - 1 || fa(p + 1) <= fb(r + 1))) { tri(ia[p], ia[p + 1], ib[r]); p++; } else { tri(ia[p], ib[r + 1], ib[r]); r++; }
          }
        };
        strip(OUT, 0, 1, 1);
        if (!o.noin) { const was = g.m; if (o.im != null) g.m = o.im; strip(INN, t, -1, inn); g.m = was; }
        /* the two rims */
        for (const [x, s, bv, no] of [[x0, -1, bv0, o.no0], [x1, 1, bv1, o.no1]]         ) {
          if (no) continue;
          const F = (p     , d        , xx        , e        , flat         ) => { const k = size(xx), u = p.u - p.iu * d, v = p.v - p.iv * d; return flat ? vert(xx, cu + (u - cu) * k, cv + (v - cv) * k, s, 0, 0, e, 1) : vert(xx, cu + (u - cu) * k, cv + (v - cv) * k, 0, p.nu, p.nv, e, 1); };
          if (bv) quad(F(A, 0, x - s * bv, 1, false), F(B, 0, x - s * bv, 1, false), F(B, bv, x, 1, true), F(A, bv, x, 1, true));
          quad(F(A, bv, x, 0, true), F(B, bv, x, 0, true), F(B, t, x, 0, true), F(A, t, x, 0, true));
        }
      }
      /* the windows' own walls, from the rim's chamfer down through the wall */
      for (const w of WN) {
        const W = w.W, G = w.G, oq = w.o != null ? w.o : .55, own = g.m;
        /* a side of a window from corner i to corner j, cut wherever a strip's edge crosses it */
        const along = (Q     , i        , j        ) => {
          const P = [[Q.s[i], Q.x[i], 0]], sa = Q.s[i], sb = Q.s[j], xa = Q.x[i], xb = Q.x[j], mid             = [];
          for (const s of X) if (s > min(sa, sb) + 1e-4 && s < max(sa, sb) - 1e-4) { const f = (s - sa) / (sb - sa); mid.push([s, Q.x[i] + (Q.x[j] - Q.x[i]) * f, f]); }
          if (abs(sa - sb) < 1e-6) { const k = X.findIndex((s) => abs(s - sa) < 3e-4); if (k >= 0) for (const x of (Q === G ? OUT : INN).marks[k]) if (x > min(xa, xb) + 1e-4 && x < max(xa, xb) - 1e-4) mid.push([sa, x, (x - xa) / (xb - xa)]); }
          mid.sort((p, q) => p[2] - q[2]); P.push(...mid, [Q.s[j], Q.x[j], 1]); return P;
        };
        for (let i = 0; i < W.n; i++) {
          const j = (i + 1) % W.n, PW = along(W, i, j), ms = (Math.min(...W.s) + Math.max(...W.s)) / 2;
          const NI = [-W.bu[i], -W.bv[i]], NJ = [-W.nu[j], -W.nv[j]];
          /* a point on the wall at (s, x), d into it, facing into the window */
          const Q = (p          , d        , e        , q        , out        , mid        ) => {
            const O = on(p[0], mid), ns = NI[0] + (NJ[0] - NI[0]) * p[2], nx = NI[1] + (NJ[1] - NI[1]) * p[2], k = size(p[1]);
            const tu = -O.nv, tv = O.nu, u = O.u - O.iu * d, v = O.v - O.iv * d;
            return vert(p[1], cu + (u - cu) * k, cv + (v - cv) * k, nx * (1 - out), tu * ns * (1 - out) + O.nu * out, tv * ns * (1 - out) + O.nv * out, e, q);
          };
          const segs = max(1, PW.length - 1);
          for (let k = 0; k < segs; k++) {
            /* (a side along the bore stands on a strip's edge: it takes the outline as it is on the window's own side of it) */
            const a = PW[k], b = PW[k + 1], m = abs(a[0] - b[0]) > 1e-5 ? (a[0] + b[0]) / 2 : a[0] + (ms > a[0] ? 1e-4 : -1e-4);
            if (o.wm != null) g.m = o.wm; quad(Q(a, c, 0, .8, 0, m), Q(b, c, 0, .8, 0, m), Q(b, t, 0, oq, 0, m), Q(a, t, 0, oq, 0, m)); g.m = own;
          }
          if (c) {
            const PG = along(G, i, j); let p = 0, q = 0;
            const vg = (r          , m        ) => Q([r[0], r[1], r[2]], 0, 1, 1, 1, m), vw = (r          , m        ) => Q(r, c, 1, .8, 0, m);
            const inside = (r          , other          ) => abs(r[0] - other[0]) > 1e-5 ? r[0] + (other[0] - r[0]) * 1e-3 : r[0];
            while (p < PG.length - 1 || q < PW.length - 1) {
              const step = p < PG.length - 1 && (q >= PW.length - 1 || PG[p + 1][2] <= PW[q + 1][2]);
              const g0 = PG[p], w0 = PW[q];
              if (step) { const g1 = PG[p + 1]; tri(vg(g0, inside(g0, g1)), vg(g1, inside(g1, g0)), vw(w0, inside(w0, g1))); p++; }
              else { const w1 = PW[q + 1]; tri(vg(g0, inside(g0, w1)), vw(w1, inside(w1, w0)), vw(w0, inside(w0, w1))); q++; }
            }
          }
        }
      }
      return g;
    };

    /* LOFT. A surface through a row of outlines, each {o: where its own nought is, u, v: its two axes (unit), L: the
       outline}, all with as many corners. Along it the way the surface faces follows both the outline and the slope from one
       outline to the next. c0, c1: its ends closed, with a bevel of that much (0: a sharp end; undefined: left open).
       in: the inside of such a surface (a magazine well). */
    g.loft = (st       , o      = {}) => {
      const N = st.length, Q = st.map((s) => ({ o: s.o, u: s.u, v: s.v, L: g.line(s.L) }));
      /* the same corners at every station: a corner too slight to round at one is given its points there all the same */
      { let m = Q[0].L; for (const q of Q) if (q.L.n > m.n) m = q.L; if (m.steps) Q.forEach((q, i) => { if (q.L.n !== m.n && Array.isArray(st[i].L)) q.L = outline(st[i].L, tol, brk, false, m.steps); }); }
      const n = Q[0].L.n;
      const P = (s     , u        , v        ) => [s.o[0] + s.u[0] * u + s.v[0] * v, s.o[1] + s.u[1] * u + s.v[1] * v, s.o[2] + s.u[2] * u + s.v[2] * v];
      const pts = Q.map((s) => { const r = []; for (let i = 0; i < n; i++) r.push(P(s, s.L.u[i], s.L.v[i])); return r; });
      const w = Q.map((s) => { const a = s.u, b = s.v; return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; });
      const nor = (k        , i        , nu        , nv        ) => { const v = nor1(k, i, nu, nv); return o.in ? [-v[0], -v[1], -v[2]] : v; };
      const nor1 = (k        , i        , nu        , nv        ) => {
        const s = Q[k], tx = -nv, ty = nu, t = [s.u[0] * tx + s.v[0] * ty, s.u[1] * tx + s.v[1] * ty, s.u[2] * tx + s.v[2] * ty];
        const a = pts[max(0, k - 1)][i], b = pts[min(N - 1, k + 1)][i], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
        let x = t[1] * d[2] - t[2] * d[1], y = t[2] * d[0] - t[0] * d[2], z = t[0] * d[1] - t[1] * d[0];
        const f = [s.u[0] * nu + s.v[0] * nv, s.u[1] * nu + s.v[1] * nv, s.u[2] * nu + s.v[2] * nv];
        const l = hypot(x, y, z); if (l < 1e-6) return f;
        const sg = x * f[0] + y * f[1] + z * f[2] < 0 ? -1 / l : 1 / l; return [x * sg, y * sg, z * sg];
      };
      for (let k = 0; k + 1 < N; k++) {
        const A = Q[k].L, B = Q[k + 1].L;
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n, e = A.e[i] ? 1 : 0;
          const n0 = nor(k, i, A.bu[i], A.bv[i]), n1 = nor(k, j, A.au[j], A.av[j]), n2 = nor(k + 1, j, B.au[j], B.av[j]), n3 = nor(k + 1, i, B.bu[i], B.bv[i]);
          const p0 = pts[k][i], p1 = pts[k][j], p2 = pts[k + 1][j], p3 = pts[k + 1][i];
          quad(vert(p0[0], p0[1], p0[2], n0[0], n0[1], n0[2], e), vert(p1[0], p1[1], p1[2], n1[0], n1[1], n1[2], e), vert(p2[0], p2[1], p2[2], n2[0], n2[1], n2[2], e), vert(p3[0], p3[1], p3[2], n3[0], n3[1], n3[2], e));
        }
      }
      for (const [k, c] of [[0, o.c0], [N - 1, o.c1]]         ) {
        if (c == null) continue;
        const s = Q[k], q = Q[k ? N - 2 : 1], b = far ? 0 : c; let d = w[k]; const to = [s.o[0] - q.o[0], s.o[1] - q.o[1], s.o[2] - q.o[2]];
        if (d[0] * to[0] + d[1] * to[1] + d[2] * to[2] < 0) d = [-d[0], -d[1], -d[2]];
        const I = b ? inset(s.L, b) : s.L, e = { o: [s.o[0] + d[0] * b, s.o[1] + d[1] * b, s.o[2] + d[2] * b], u: s.u, v: s.v };
        const id           = []; for (let i = 0; i < n; i++) { const p = P(e, I.u[i], I.v[i]); id.push(vert(p[0], p[1], p[2], d[0], d[1], d[2], 0)); }
        const T3 = triangles(I.u.slice(), I.v.slice(), [n]); for (let i = 0; i < T3.length; i += 3) tri(id[T3[i]], id[T3[i + 1]], id[T3[i + 2]]);
        if (b) for (let i = 0; i < n; i++) {
          const j = (i + 1) % n, a = pts[k][i], c2 = pts[k][j], p = P(e, I.u[i], I.v[i]), r = P(e, I.u[j], I.v[j]);
          const f = (nu        , nv        ) => [s.u[0] * nu + s.v[0] * nv, s.u[1] * nu + s.v[1] * nv, s.u[2] * nu + s.v[2] * nv], f0 = f(s.L.bu[i], s.L.bv[i]), f1 = f(s.L.au[j], s.L.av[j]);
          quad(vert(a[0], a[1], a[2], f0[0], f0[1], f0[2], 1), vert(c2[0], c2[1], c2[2], f1[0], f1[1], f1[2], 1), vert(r[0], r[1], r[2], d[0], d[1], d[2], 1), vert(p[0], p[1], p[2], d[0], d[1], d[2], 1));
        }
      }
      return g;
    };

    /* WIRE. A round bar (or one of any outline) bent along points; its bends rounded to `r` where asked. */
    g.wire = (pts            , r     , o      = {}) => {
      let P = pts.map((p) => p.slice(0, 3));
      const bend = o.r || 0;
      if (bend) {
        const Q = [P[0]];
        for (let i = 1; i + 1 < P.length; i++) {
          const a = P[i - 1], b = P[i], c = P[i + 1], d1 = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], d2 = [c[0] - b[0], c[1] - b[1], c[2] - b[2]], l1 = hypot(d1[0], d1[1], d1[2]), l2 = hypot(d2[0], d2[1], d2[2]);
          const t = min(bend, l1 * .49, l2 * .49), k = far ? 2 : 5;
          for (let j = 0; j <= k; j++) { const s = j / k, A = (1 - s) * (1 - s), B = 2 * s * (1 - s), C = s * s; Q.push([0, 1, 2].map((x) => A * (b[x] + d1[x] / l1 * t) + B * b[x] + C * (b[x] + d2[x] / l2 * t))); }
        }
        Q.push(P[P.length - 1]); P = Q;
      }
      const n = P.length, st        = [], L = typeof r === 'number' ? circle(0, 0, r, tol, o.n || (far ? 5 : 0)) : g.line(r);
      const dir = (i        ) => { const a = P[max(0, i - 1)], b = P[min(n - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l]; };
      let up = o.up || (abs(dir(0)[2]) > .8 ? [1, 0, 0] : [0, 0, 1]);
      for (let i = 0; i < n; i++) {
        const d = dir(i), k = up[0] * d[0] + up[1] * d[1] + up[2] * d[2], v = [up[0] - d[0] * k, up[1] - d[1] * k, up[2] - d[2] * k], l = hypot(v[0], v[1], v[2]) || 1;
        const V = [v[0] / l, v[1] / l, v[2] / l], U = [V[1] * d[2] - V[2] * d[1], V[2] * d[0] - V[0] * d[2], V[0] * d[1] - V[1] * d[0]];
        st.push({ o: P[i], u: U, v: V, L }); up = V;
      }
      const c = o.c != null ? o.c : typeof r === 'number' ? min(r * .3, .5) : .3;
      return g.loft(st, { c0: o.open0 ? undefined : c, c1: o.open1 ? undefined : c });
    };

    /* BOX. A block with its edges broken by b (all of them), in the shape's own axes; `skip`: faces against something else and
       not drawn ('x-', 'x+', 'y-' ...). */
    g.box = (x0        , x1        , y0        , y1        , z0        , z1        , b         , skip = '') => {
      const c = far ? 0 : min(b != null ? b : .4, (x1 - x0) * .45, (y1 - y0) * .45, (z1 - z0) * .45), A = [[x0, x1], [y0, y1], [z0, z1]], nm = ['x', 'y', 'z'];
      const P = (a        , s        , i        , j        ) => { const p = [0, 0, 0], k = (a + 1) % 3, l = (a + 2) % 3; p[a] = A[a][s]; p[k] = A[k][i] + (i ? -c : c); p[l] = A[l][j] + (j ? -c : c); return p; };
      const V = (a        , s        , i        , j        , e        ) => { const p = P(a, s, i, j), q = [0, 0, 0]; q[a] = s ? 1 : -1; return vert(p[0], p[1], p[2], q[0], q[1], q[2], e); };
      const gone = (a        , s        ) => skip.includes(nm[a] + (s ? '+' : '-'));
      for (let a = 0; a < 3; a++) for (let s = 0; s < 2; s++) if (!gone(a, s)) quad(V(a, s, 0, 0, 0), V(a, s, 1, 0, 0), V(a, s, 1, 1, 0), V(a, s, 0, 1, 0));
      if (!c) return g;
      for (let a = 0; a < 3; a++) {
        const k = (a + 1) % 3;                                         // the edge between face a (side s) and face k (side i)
        for (let s = 0; s < 2; s++) for (let i = 0; i < 2; i++) quad(V(a, s, i, 0, 1), V(a, s, i, 1, 1), V(k, i, 1, s, 1), V(k, i, 0, s, 1));
      }
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) tri(V(0, i, j, k, 1), V(1, j, k, i, 1), V(2, k, i, j, 1));
      return g;
    };
    g.tris = () => g.idx.length / 3;
    return g;
  }

  /* ---- lines through points, for outlines drawn by eye from a photograph ------------------------------------------ */
  /* a smooth line through points (Catmull and Rom's), k pieces between two; `shut`: round and back to the first */
  function curve(p            , k = 4, shut = false)             {
    const n = p.length, out             = [], g = (i        ) => shut ? p[(i + n) % n] : p[max(0, min(n - 1, i))];
    for (let i = 0; i < (shut ? n : n - 1); i++) {
      const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
      for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((x) => .5 * (2 * b[x] + (c[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * t2 + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * t3))); }
    }
    if (!shut) out.push(p[n - 1].slice(0, 2));
    return out;
  }
  /* a smooth closed curve between an oval and a box: `p` 2 an oval, 4 nearly a box; a0 its reach behind and a1 before (u),
     b its reach to each side (v), in n points. A hand's grip, a stock's comb: things rounded for a hand and not for a mill. */
  const oval = (a0        , a1        , b        , p = 2.6, n = 20, mid = 0) => {
    const o             = []; for (let i = 0; i < n; i++) { const t = (i + .5) / n * TAU, c = cos(t), s = sin(t), x = Math.sign(c) * Math.pow(abs(c), 2 / p), y = Math.sign(s) * Math.pow(abs(s), 2 / p); o.push([mid + (x > 0 ? a1 - mid : mid - a0) * x, b * y, -1]); } return o;
  };
  const rect = (u0        , v0        , u1        , v1        , r         ) => r == null ? [[u0, v0], [u1, v0], [u1, v1], [u0, v1]] : [[u0, v0, r], [u1, v0, r], [u1, v1, r], [u0, v1, r]];
  /* a slot, l long along v and w wide, its ends round (or rounded to r), about its own middle; `t` turns it a quarter */
  const slot = (w        , l        , r = min(w, l) / 2 * .999) => rect(-w / 2, -l / 2, w / 2, l / 2, r);
  /* a rectangle w by h about (u, v), its corners rounded to r */
  const pad = (w        , h        , r        , u = 0, v = 0) => rect(u - w / 2, v - h / 2, u + w / 2, v + h / 2, r);

  root.CinderGunShapes = { solid, outline, circle, inset, triangles, curve, oval, rect, slot, pad, stepFor, TOL, BREAK };
})(typeof globalThis !== 'undefined' ? globalThis : this);

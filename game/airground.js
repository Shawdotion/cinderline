/* GENERATED from src/airground.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* airground.ts (Wings 7.19, fieldcraft): the country under the air fights, and what can be seen across it.

   The air fights were fought over a billiard table: a man who came down on it could be seen from anywhere and hide
   nowhere, so what he knew of fieldcraft could make no difference. This is a piece of farmland of a few kilometres: the
   ground's own folds, fields with hedges round them and a gate in each side, woods and copses, and in each field its
   crop as it stands in the month of the fight. The same seed makes the same country in the page and in a test.

     THE GROUND   two scales of fold, about 9 m over 650 m and 3 m over 210 m (EST: gentle lowland farmland), so that
                  a rise a few hundred metres off hides the hollow behind it: dead ground.
     THE FIELDS   a grid jittered so no two are the same shape, about 180 m across (EST: enclosed lowland fields, larger
                  than the bocage's 40 m of country.js). Three sides in four are hedged, each hedge 2.7 m high and 1.1 m
                  thick (country.js's own figures), with a gate of 4 m somewhere along it.
     WOODS        whole fields of trees 18 m high, the larger woods where a slow fold of the country says so and a copse
                  here and there; under the leaves a man is made out through about 18 m of wood for every e-fold of
                  what reaches the eye (EST: summer broadleaf with its undergrowth, in which a man is lost at 30 to 50 m).
     CROPS        each field's crop by the month (EST, northern Europe): wheat standing 0.9 m in July and stubble after
                  the harvest, maize 2.4 m by August, roots half a metre, pasture grazed short, plough bare.

   SEEING. A sight line runs from an eye to a man of a given height. Every 4 m along it the ground and what stands on it
   (a crop's height; a hedge where the line crosses one, found exactly on the hedge's own line) are an obstruction of
   height H at a share s of the way. To clear it the line must reach, at the man, za + (H - za) / s (za the eye's
   height): the highest of these over the whole line is the lowest of him that can be seen, and the share of his height
   above it is what shows. Leaves are not a wall: the line's path under the canopy of a wood dims what it shows by
   exp(-depth / 18 m).
     C.heightAt(e, n)                      the ground's height (m)
     C.coverAt(e, n)                       {field, kind, h (the crop's height), wood, hedgeD (m to his field's nearest hedge)}
     C.sight(e1, n1, z1, e2, n2, ht)       {vis (share of him that shows, 0 to 1), trans (what the leaves let through)}
     C.crossHedge(e1, n1, e2, n2)          the hedge a step from 1 to 2 goes through away from its gate, or null
   Determinism: integer hashes and plain arithmetic; the one exponential is CinderDMath's. */
(function (root     ) {
  'use strict';
  const DM = root.CinderDMath;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const HEDGE = { h: 2.7, t: 1.1, gate: 4, share: 0.75 };
  const WOOD = { h: 18, lambda: 18 };
  const STEP = 4;
  /* each crop's height (m) by month, January first (EST, northern Europe) */
  const CROP                           = {
    pasture: [0.1, 0.1, 0.1, 0.12, 0.15, 0.15, 0.15, 0.15, 0.15, 0.12, 0.1, 0.1],
    wheat: [0.15, 0.15, 0.2, 0.3, 0.6, 0.85, 0.9, 0.15, 0.1, 0, 0.05, 0.1],
    maize: [0, 0, 0, 0, 0.1, 0.6, 1.8, 2.4, 2.4, 2.3, 0, 0],
    roots: [0, 0, 0, 0, 0.1, 0.3, 0.45, 0.5, 0.5, 0.4, 0, 0],
    plough: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  };
  /* a field's crop, by the share of the country each takes (EST) */
  const SHARE                     = [['wheat', 0.42], ['pasture', 0.3], ['maize', 0.1], ['roots', 0.1], ['plough', 0.08]];

  function hash(i        , j        , s        )         {
    let h = Math.imul(i | 0, 0x27d4eb2d) ^ Math.imul(j | 0, 0x165667b1) ^ Math.imul(s | 0, 0x9e3779b9);
    h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  /* smooth value noise on a unit grid, 0 to 1 */
  function vnoise(x        , y        , s        )         {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  /* make({ seed, e0, n0, e1, n1, cell, month }): the country over the box e0..e1, n0..n1 (m), month 1 to 12 */
  function make(o     )      {
    const seed = o.seed | 0, cell = o.cell || 180, month = clamp(Math.round(o.month || 7), 1, 12) - 1;
    const e0 = o.e0, n0 = o.n0, ni = Math.max(1, Math.round((o.e1 - o.e0) / cell)), nj = Math.max(1, Math.round((o.n1 - o.n0) / cell));
    /* the corners, jittered by up to a fifth of a field each way (so every field stays convex) */
    const V = new Float64Array((ni + 1) * (nj + 1) * 2), vix = (i        , j        ) => j * (ni + 1) + i;
    for (let j = 0; j <= nj; j++) for (let i = 0; i <= ni; i++) {
      const edge = i === 0 || j === 0 || i === ni || j === nj, k = vix(i, j) * 2;
      V[k] = e0 + i * cell + (edge ? 0 : (hash(i, j, seed + 1) - 0.5) * 0.4 * cell);
      V[k + 1] = n0 + j * cell + (edge ? 0 : (hash(i, j, seed + 2) - 0.5) * 0.4 * cell);
    }
    /* the fields: woods first, then each other field's crop */
    const fields        = [];
    for (let j = 0; j < nj; j++) for (let i = 0; i < ni; i++) {
      const c = [vix(i, j), vix(i + 1, j), vix(i + 1, j + 1), vix(i, j + 1)];
      let ce = 0, cn = 0; for (const q of c) { ce += V[q * 2] / 4; cn += V[q * 2 + 1] / 4; }
      const wood = vnoise(ce / 1100, cn / 1100, seed + 9) > 0.82 || hash(i, j, seed + 3) < 0.04;
      let kind = 'wood';
      if (!wood) { const r = hash(i, j, seed + 4); let acc = 0; kind = 'plough'; for (const [k, w] of SHARE) { acc += w; if (r < acc) { kind = k; break; } } }
      fields.push({ i, j, c, ce, cn, kind, wood, h: wood ? WOOD.h : CROP[kind][month] });
    }
    const fieldOf = (i        , j        ) => (i < 0 || j < 0 || i >= ni || j >= nj ? null : fields[j * ni + i]);
    /* the edges: [a, b, hedge, gate's middle (share along), the fields either side] */
    const edges        = [], H           = [], Vt           = [];
    const addEdge = (a        , b        , f1     , f2     , k        ) => {
      const inWood = (!f1 || f1.wood) && (!f2 || f2.wood);
      const hedge = !inWood && hash(k, a, seed + 5) < HEDGE.share;
      const len = Math.hypot(V[b * 2] - V[a * 2], V[b * 2 + 1] - V[a * 2 + 1]);
      edges.push({ a, b, hedge, gate: 0.2 + 0.6 * hash(k, b, seed + 6), len, f1, f2 });
      return edges.length - 1;
    };
    for (let j = 0; j <= nj; j++) for (let i = 0; i < ni; i++) H[j * ni + i] = addEdge(vix(i, j), vix(i + 1, j), fieldOf(i, j - 1), fieldOf(i, j), 1);
    for (let j = 0; j < nj; j++) for (let i = 0; i <= ni; i++) Vt[j * (ni + 1) + i] = addEdge(vix(i, j), vix(i, j + 1), fieldOf(i - 1, j), fieldOf(i, j), 2);
    for (const f of fields) f.edges = [H[f.j * ni + f.i], Vt[f.j * (ni + 1) + f.i + 1], H[(f.j + 1) * ni + f.i], Vt[f.j * (ni + 1) + f.i]];

    function heightAt(e        , n        )         {
      return 18 * (vnoise(e / 650, n / 650, seed + 7) - 0.5) + 6 * (vnoise(e / 210, n / 210, seed + 8) - 0.5);
    }
    /* the field a point is in: its grid square's and its neighbours' quads, by the side of each edge it is on */
    function inQuad(f     , e        , n        )          {
      for (let k = 0; k < 4; k++) {
        const a = f.c[k] * 2, b = f.c[(k + 1) % 4] * 2;
        if ((V[b] - V[a]) * (n - V[a + 1]) - (V[b + 1] - V[a + 1]) * (e - V[a]) < 0) return false;
      }
      return true;
    }
    function fieldAt(e        , n        )      {
      const gi = Math.floor((e - e0) / cell), gj = Math.floor((n - n0) / cell);
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const f = fieldOf(gi + di, gj + dj); if (f && inQuad(f, e, n)) return f; }
      return null;
    }
    /* the distance from a point to an edge, and where along it (0 to 1) its nearest point lies */
    function toEdge(E     , e        , n        )           {
      const ax = V[E.a * 2], ay = V[E.a * 2 + 1], dx = V[E.b * 2] - ax, dy = V[E.b * 2 + 1] - ay, L2 = dx * dx + dy * dy || 1;
      const u = clamp(((e - ax) * dx + (n - ay) * dy) / L2, 0, 1);
      return [Math.hypot(e - ax - u * dx, n - ay - u * dy), u];
    }
    const OPEN = { field: null, kind: 'pasture', h: CROP.pasture[month], wood: false, hedgeD: Infinity };
    function coverAt(e        , n        )      {
      const f = fieldAt(e, n);
      if (!f) return OPEN;
      let hd = Infinity;
      for (const k of f.edges) { const E = edges[k]; if (!E.hedge) continue; const d = toEdge(E, e, n)[0]; if (d < hd) hd = d; }
      return { field: f, kind: f.kind, h: f.wood ? 0 : f.h, wood: f.wood, hedgeD: hd };
    }
    /* where the sight line (from p to q) crosses an edge: its share along the line, and along the edge; or null */
    function cross(E     , pe        , pn        , de        , dn        )                  {
      const ax = V[E.a * 2], ay = V[E.a * 2 + 1], ex = V[E.b * 2] - ax, ey = V[E.b * 2 + 1] - ay;
      const den = de * ey - dn * ex;
      if (Math.abs(den) < 1e-9) return null;
      const s = ((ax - pe) * ey - (ay - pn) * ex) / den, u = ((ax - pe) * dn - (ay - pn) * de) / den;
      return s > 0 && s < 1 && u >= 0 && u <= 1 ? [s, u] : null;
    }
    /* the first hedge a step from p to q goes through away from its gate, or null (a man forces his way through it) */
    function crossHedge(e1        , n1        , e2        , n2        )      {
      const f1 = fieldAt(e1, n1), f2 = fieldAt(e2, n2);
      if (f1 === f2 || !f1 || !f2) return null;
      const de = e2 - e1, dn = n2 - n1;
      for (const id of f1.edges.concat(f2.edges)) {
        const E = edges[id]; if (!E.hedge) continue;
        const ax = V[E.a * 2], ay = V[E.a * 2 + 1], ex = V[E.b * 2] - ax, ey = V[E.b * 2 + 1] - ay, den = de * ey - dn * ex;
        if (Math.abs(den) < 1e-12) continue;
        const s = ((ax - e1) * ey - (ay - n1) * ex) / den, u = ((ax - e1) * dn - (ay - n1) * de) / den;
        if (s >= 0 && s <= 1 && u >= 0 && u <= 1 && Math.abs(u - E.gate) * E.len >= HEDGE.gate / 2) return E;
      }
      return null;
    }
    const OUT = { vis: 0, trans: 1 };
    /* How much of a man ht metres tall at (e2, n2) shows to an eye at (e1, n1), z1 metres up (absolute). */
    function sight(e1        , n1        , z1        , e2        , n2        , ht        )      {
      const de = e2 - e1, dn = n2 - n1, L = Math.hypot(de, dn), gb = heightAt(e2, n2), mid = gb + ht / 2;
      let need = -Infinity, depth = 0;
      const block = (s        , Hs        ) => { const y = z1 + (Hs - z1) / s; if (y > need) need = y; };
      const N = Math.max(1, Math.ceil(L / STEP));
      let prev      = fieldAt(e1, n1), sPrev = 0;
      for (let k = 1; k <= N; k++) {
        const s = k / N, pe = e1 + de * s, pn = n1 + dn * s, f = fieldAt(pe, pn), g = k === N ? gb : heightAt(pe, pn);
        /* the hedges crossed since the last point: on the hedge's own line, the gate passed through */
        if (f !== prev) for (const id of (prev ? prev.edges : []).concat(f ? f.edges : [])) {
          const E = edges[id]; if (!E.hedge) continue;
          const c = cross(E, e1, n1, de, dn); if (!c || c[0] <= sPrev || c[0] > s) continue;
          if (Math.abs(c[1] - E.gate) * E.len < HEDGE.gate / 2) continue;
          block(c[0], heightAt(e1 + de * c[0], n1 + dn * c[0]) + HEDGE.h);
        }
        /* the ground and the crop on it; under a wood's leaves, the depth of wood the line passes through */
        const crop = f && !f.wood ? f.h : 0;
        block(s, g + crop);
        if (f && f.wood && z1 + (mid - z1) * s < g + WOOD.h) depth += L / N;
        prev = f; sPrev = s;
      }
      if (L < 0.5) return { vis: 1, trans: 1 };
      const vis = clamp((gb + ht - need) / ht, 0, 1);
      if (vis <= 0) return OUT;
      return { vis, trans: depth > 0 ? DM.exp(-depth / WOOD.lambda) : 1 };
    }
    return { seed, month: month + 1, cell, e0, n0, ni, nj, V, fields, edges, heightAt, fieldAt, coverAt, sight, crossHedge, toEdge, HEDGE, WOOD, CROP };
  }

  root.CinderAirGround = { make, HEDGE, WOOD, CROP, SHARE, hash, vnoise };
  if (typeof module !== 'undefined') module.exports = root.CinderAirGround;
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* GENERATED from src/ring.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* ring.ts (The ring 7.89: the road network, piece 1) — each city's ring motorway, the world's own as the motorway is.

   A city the motorway passes has a ring round it: a motorway of the same design (motorway.ts: its cross-section, its
   design speed and least radius, its grades, its banking, its bridges and cuttings, its junctions), closed on itself, so
   a road can be driven round and round without an end.

     ITS ROUTE      the cheapest closed way round the city between its near ground and the motorway past it: from
                    RG.band[0] beyond the city's radius (the near ground the motorway's own route pays dear to cross) to
                    RG.band[1], and RG.clear inside the motorway's nearest pass (the two never meet: no interchange yet).
                    The ground's cost is the motorway's own (its squares: a town dear, water, marsh and rough ground dearer
                    than fields and woods). The way is laid on K bearings round the city's middle, at one of J radii on
                    each; a step from one bearing to the next costs its length times one and the mean cost of the squares
                    it crosses, and a bend RG.bend times the change of radius squared over the step's length (a change of
                    25 m over a step of 85 m costs as 88 m more road, about what the motorway's route pays for the same
                    turn). The cheapest closed way is found by dynamic programming,
                        V(k + 1, j') = min over j of  V(k, j) + c(k, j -> k + 1, j'),
                    once from each starting radius, the way back to it kept: Bellman's principle, round a ring (the best
                    way to bearing k + 1 at radius j' is the best way to some radius at bearing k, and one step on).
     ITS LINE       the motorway's: its turning points (Douglas and Peucker, each half of the ring alone, as a closed line
                    has no ends to measure from), opened at the middle of its longest side so the line starts and ends
                    on a straight and closes on itself there; straights and arcs no tighter than the design speed
                    allows (alignment), eased where too tight (relax).
     ITS LEVELS     the motorway's, worked round the ring: the line taken three times over and the middle copy's levels
                    kept, so the smoothing and the grade passes see round the seam as anywhere else; its banking the same.
     WHAT IT MEETS  each road of the world's network that crosses it: a junction (a diamond) where a highway crosses, a
                    bridge for a lane, a track cut where the fence stands; a river bridged.
   The window (motorway.ts layWindow) lays each ring it holds into the one L.motorway as it lays the motorway; a stretch
   whose line is the whole ring is a loop (st.loop, its length). Figures EST, as the motorway's. RG.on false: no city has
   a ring, and every window is laid as before. */
(function (root     ) {
  'use strict';
  const W = root.CinderWar;
  if (!W || !W.motorwayModel || !W.motorwayModel.kit) return;
  const MW = W.motorwayModel, KIT = MW.kit;
  const hypot = Math.hypot, abs = Math.abs, TAU = 2 * Math.PI;
  const clamp = (v        , a        , b        )         => (v < a ? a : v > b ? b : v);

  const RG      = W.ringModel = W.ringModel || {
    on: true,
    /* the band its route keeps to, beyond the city's radius (m); how far inside the motorway's nearest pass it stays (m);
       how far inside the world's edge (m) */
    band: [250, 750], clear: 250, edge: 300,
    /* the route's bearings round the city, the step between its radii (m), a bend's weight */
    K: 72, dr: 25, bend: 12,
    /* junctions on it no closer than this along it (m) */
    apart: 900,
    stats: null       ,
  };

  const RINGS = new WeakMap();
  /* the rings of a world: one round each city the motorway passes, if there is room for it */
  W.ringsOf = function (map     )        {
    if (!RG.on || !map) return [];
    let R = RINGS.get(map);
    if (R) return R;
    R = [];
    const M = W.motorwayOf ? W.motorwayOf(map) : null;
    if (M) for (const t of map.towns.filter((t     ) => t.capital === 0 || t.capital === 1).sort((a     , b     ) => a.x - b.x)) {
      const r = make(map, M, t);
      if (r) R.push(r);
    }
    RINGS.set(map, R);
    return R;
  };

  /* ---- the route ----------------------------------------------------------------------------------------------------- */

  function route(map     , city     , r0        , r1        )      {
    const sq = KIT.squareCosts(map), cell = map.cell, gw = map.gw, gh = map.gh;
    const costAt = (x        , y        ) => sq[clamp(Math.floor(y / cell), 0, gh - 1) * gw + clamp(Math.floor(x / cell), 0, gw - 1)];
    const K = RG.K, dr = RG.dr, J = Math.floor((r1 - r0) / dr) + 1;
    const P = (k        , j        )           => { const a = (TAU * k) / K, r = r0 + j * dr; return [city.x + r * Math.cos(a), city.y + r * Math.sin(a)]; };
    /* each step's cost, from bearing k at radius j to bearing k + 1 at radius j2: its length times one and the squares'
       mean cost along it (sampled every 10 m), and its bend */
    const E                 = [];
    for (let k = 0; k < K; k++) {
      const row = new Float64Array(J * J);
      for (let j = 0; j < J; j++) for (let j2 = 0; j2 < J; j2++) {
        const a = P(k, j), b = P(k + 1, j2), L = hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.ceil(L / 10));
        let s = 0;
        for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; s += costAt(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); }
        const d = (j2 - j) * dr;
        row[j * J + j2] = L * (1 + s / n) + (RG.bend * d * d) / L;
      }
      E.push(row);
    }
    /* Bellman round the ring, once from each starting radius, back to it */
    let best      = { cost: Infinity, path: null        };
    for (let js = 0; js < J; js++) {
      let V = new Float64Array(J).fill(Infinity);
      V[js] = 0;
      const back               = [];
      for (let k = 0; k < K; k++) {
        const V2 = new Float64Array(J).fill(Infinity), B = new Int16Array(J);
        for (let j2 = 0; j2 < J; j2++) for (let j = 0; j < J; j++) { const c = V[j] + E[k][j * J + j2]; if (c < V2[j2]) { V2[j2] = c; B[j2] = j; } }
        back.push(B); V = V2;
      }
      if (V[js] < best.cost) {
        /* back from bearing K (bearing 0 again) to bearing 0: a radius for each bearing, the last (bearing K) dropped */
        const path = [js];
        let j = js;
        for (let k = K - 1; k >= 0; k--) { j = back[k][j]; path.unshift(j); }
        path.pop();
        best = { cost: V[js], path };
      }
    }
    const pts = best.path.map((j        , k        ) => P(k, j));
    return { pts, cost: best.cost, J, radii: best.path.map((j        ) => r0 + j * dr) };
  }

  /* ---- the line ------------------------------------------------------------------------------------------------------ */

  /* The route's radius round the city, r at each of the K bearings, as a Fourier series:
       r(theta) = a0 + sum over h of (a_h cos h theta + b_h sin h theta),
     a0 the mean radius, each harmonic h a wave of h lobes round the ring. A wave of amplitude A and h lobes bends the line
     by about A h^2 / r^2 more than the circle does, so the high harmonics are the tight bends: the line is the series cut
     at the most harmonics whose line nowhere bends tighter than the design speed's least radius (the motorway's easing
     drew a closed line in on itself: smoothing a closed curve shrinks it, as a ring of string pulled tight does). */
  function fourier(r          )      {
    const K = r.length, H = (K >> 1) - 1, a = new Float64Array(H + 1), b = new Float64Array(H + 1);
    for (let k = 0; k < K; k++) a[0] += r[k] / K;
    for (let h = 1; h <= H; h++) for (let k = 0; k < K; k++) { const t = (TAU * h * k) / K; a[h] += (2 / K) * r[k] * Math.cos(t); b[h] += (2 / K) * r[k] * Math.sin(t); }
    return { a, b, H };
  }
  /* Menger's curvature at the middle of three points: 2 sin(the turn) / the chord (+ a turn to the right, as motorway.ts) */
  function menger(p          , q          , r          )         {
    const ux = q[0] - p[0], uy = q[1] - p[1], vx = r[0] - q[0], vy = r[1] - q[1], d = hypot(ux, uy) * hypot(vx, vy) * hypot(r[0] - p[0], r[1] - p[1]);
    return d > 1e-12 ? (2 * (ux * vy - uy * vx)) / d : 0;
  }
  /* the closed line of the series' first m harmonics round the city's middle c, laid out evenly at about MW.ds (its last
     point its first), and each point's curvature */
  function curve(c     , F     , m        )      {
    const N = 4096, X = new Float64Array(N + 1), Y = new Float64Array(N + 1), C = new Float64Array(N + 1);
    for (let i = 0; i <= N; i++) {
      const t = (TAU * i) / N;
      let r = F.a[0];
      for (let h = 1; h <= m; h++) r += F.a[h] * Math.cos(h * t) + F.b[h] * Math.sin(h * t);
      X[i] = c.x + r * Math.cos(t); Y[i] = c.y + r * Math.sin(t);
      if (i) C[i] = C[i - 1] + hypot(X[i] - X[i - 1], Y[i] - Y[i - 1]);
    }
    const L = C[N], n = Math.max(8, Math.round(L / MW.ds)) + 1, step = L / (n - 1), line             = [];
    let j = 0;
    for (let i = 0; i < n - 1; i++) {
      const q = i * step;
      while (j + 1 < N && C[j + 1] < q) j++;
      const f = (q - C[j]) / ((C[j + 1] - C[j]) || 1);
      line.push([X[j] + (X[j + 1] - X[j]) * f, Y[j] + (Y[j + 1] - Y[j]) * f]);
    }
    line.push(line[0].slice());
    const kappa = new Float64Array(n);
    let kmax = 0;
    for (let i = 0; i < n - 1; i++) {
      kappa[i] = menger(line[(i + n - 2) % (n - 1)], line[i], line[(i + 1) % (n - 1)]);
      kmax = Math.max(kmax, abs(kappa[i]));
    }
    kappa[n - 1] = kappa[0];
    return { line, kappa, kmax };
  }
  /* an array along the ring worked as if the ring went on either side: f(three copies) and the middle copy kept */
  function thrice(n        , f                        )               {
    const out = new Float64Array(n);
    for (let i = 0; i < n; i++) out[i] = f(n - 1 + i);
    return out;
  }

  function make(map     , M     , city     )      {
    const t0 = Date.now();
    /* the band: beyond the city's near ground, inside the motorway's nearest pass and the world's edge */
    let pass = Infinity;
    for (const p of M.line) pass = Math.min(pass, hypot(p[0] - city.x, p[1] - city.y));
    const r0 = city.radius + RG.band[0];
    const r1 = Math.min(city.radius + RG.band[1], pass - RG.clear, city.x - RG.edge, city.y - RG.edge, map.w - RG.edge - city.x, map.h - RG.edge - city.y);
    if (!(r1 - r0 >= 2 * RG.dr)) return null;
    const RT = route(map, city, r0, r1);
    /* the line: the route's radius as a Fourier series, cut at the most harmonics whose line bends no tighter than the
       least radius (with the motorway's margin of a tenth); the circle of its mean radius (no harmonic) always does */
    const F = fourier(RT.radii), Rmin = MW.Rmin(), kLim = 1 / (Rmin * 1.1);
    let C      = null, harmonics = 0;
    for (let m = F.H; m >= 0; m--) { const c = curve(city, F, m); if (c.kmax <= kLim || m === 0) { C = c; harmonics = m; break; } }
    const line             = C.line, n = line.length, rx = { kappa: C.kappa };
    const s = new Float64Array(n);
    for (let i = 1; i < n; i++) s[i] = s[i - 1] + hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
    const Lr = s[n - 1];
    /* the roads that cross it and the rivers */
    const N = W.roadNet ? W.roadNet(map) : null, crossings        = [];
    if (N) N.ways.forEach((w     , wi        ) => {
      for (const c of KIT.crossingsOf(line, s, w.line)) {
        c.way = wi; c.cls = w.cls; c.width = w.width;
        c.kind = w.cls === 'track' || c.ang < MW.skew ? 'cut' : 'over';
        crossings.push(c);
      }
    });
    crossings.sort((a     , b     ) => a.s - b.s);
    for (let i = 1; i < crossings.length; i++) if (crossings[i].kind === 'over' && crossings[i - 1].kind === 'over' && crossings[i].s - crossings[i - 1].s < 90) crossings[i].kind = 'cut';
    const rivers        = [];
    for (const rv of map.rivers || []) for (const c of KIT.crossingsOf(line, s, KIT.course(rv))) { c.river = rv.id; c.width = rv.width; c.name = rv.name; rivers.push(c); }
    /* the levels, round the ring: the line three times over (its last point is its first, so each copy is n - 1 points),
       each bridge and river once in each copy */
    const line3             = [], s3           = [], ups        = [], downs        = [];
    for (let c = 0; c < 3; c++) for (let i = 0; i < n - 1; i++) { line3.push(line[i]); s3.push(s[i] + c * Lr); }
    line3.push(line[0]); s3.push(3 * Lr);
    for (const c of crossings) if (c.kind === 'over') for (let k = 0; k < 3; k++) ups.push({ s: c.s + k * Lr, z: map.hAt(c.x, c.y) + MW.lift - MW.headroom - MW.deck });
    for (const r of rivers) {
      const half = r.width / 2 + 12, at = (d        ) => { const p = KIT.pointAt(line, s, ((r.s + d) % Lr + Lr) % Lr); return map.hAt(p[0], p[1]); };
      r.bank = Math.max(at(-half), at(half));
      for (let k = 0; k < 3; k++) downs.push({ s: r.s + k * Lr, z: r.bank + 0.4 });
    }
    const Lv = KIT.levels(map, line3, Float64Array.from(s3), ups, downs);
    const z = thrice(n, (i) => Lv.z[i]), g = thrice(n, (i) => Lv.g[i]);
    z[n - 1] = z[0]; g[n - 1] = g[0];
    /* its banking: the curvature eased over the run-in, round the ring */
    const k3 = new Float64Array(3 * (n - 1) + 1);
    for (let c = 0; c < 3; c++) for (let i = 0; i < n - 1; i++) k3[c * (n - 1) + i] = rx.kappa[i] || 0;
    k3[3 * (n - 1)] = rx.kappa[0] || 0;
    const kg3 = KIT.gauss(k3, 33.3, MW.ds), kap = thrice(n, (i) => kg3[i]), e = new Float64Array(n);
    for (let i = 0; i < n; i++) { const k = kap[i]; e[i] = Math.sign(k) * Math.min(MW.e, MW.speed * MW.speed * abs(k) / 282.8); }
    /* junctions: where a highway crosses, apart */
    const junctions        = [];
    for (const c of crossings) {
      if (c.kind !== 'over' || c.cls !== 'highway') continue;
      if (junctions.some((j     ) => { const d = abs(j.s - c.s); return Math.min(d, Lr - d) < RG.apart; })) continue;
      c.kind = 'junction'; c.place = city.name;
      junctions.push({ s: c.s, x: c.x, y: c.y, place: city.name, crossing: c });
    }
    let lo = Infinity;
    for (let i = 1; i + 1 < n; i++) { const k = abs(rx.kappa[i]); if (k > 1e-9) lo = Math.min(lo, 1 / k); }
    const ring      = {
      line, s, z, g, e, kappa: kap, crossings, rivers, junctions, length: Lr, section: KIT.section(MW), Rmin, harmonics,
      loop: true, city: city.name, centre: { x: city.x, y: city.y }, band: [r0, r1],
      stats: { ms: Date.now() - t0, km: +(Lr / 1000).toFixed(2), points: n, radius: [Math.min(...RT.radii), Math.max(...RT.radii)], Rleast: Math.round(lo), harmonics,
        cut: +Lv.cut.toFixed(1), fill: +Lv.fill.toFixed(1), grade: +Lv.gmax.toFixed(4),
        bridges: crossings.filter((c     ) => c.kind !== 'cut').length, cuts: crossings.filter((c     ) => c.kind === 'cut').length, rivers: rivers.length,
        junctions: junctions.length, cost: Math.round(RT.cost) },
    };
    RG.stats = ring.stats;
    return ring;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);

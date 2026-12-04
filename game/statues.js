/* GENERATED from src/statues.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* statues.ts (The statues 7.90) — the country's public art, the world's own: they take art and culture seriously.

   The country's people put up their art large, and where it is seen. The subjects are the country's own: the Founder,
   the aviators of its steam kites, the crews of the coal airships, its engine-wrights, the sentry of the Winter Line (the
   headquarters' pictures, hall-art.ts, are the same history in paint).

     A CITY'S GREAT STATUE  each city the motorway passes has one, its figure SM.great.h metres to the head on a plinth,
                    standing where it is seen most: of the ground SM.great.reach of the city's middle (not in a town, not
                    on water, not on the land of the city's ring or the motorway), the site from whose head the most of
                    the ring and of the motorway near the city is in sight. A point of road is in sight where the line
                    from the head to a driver's eye there clears the ground all along it:
                        ground(t) < z_head + (z_eye - z_head) t   for every t, the ground read every SM.step metres.
                    The best of a coarse grid, then of a fine one round it. The figure faces the city.
   The window lays what it holds of the world's art (statues in the battle: their plinths and figures as boxes); the page
   draws each as its subject (box-geom.js). SM.on false: the world has no statues, and every window is laid as before. */
(function (root     ) {
  'use strict';
  const W = root.CinderWar;
  if (!W || !W.mapOf) return;
  const hypot = Math.hypot, TAU = 2 * Math.PI;

  const SM      = W.statueModel = W.statueModel || {
    on: true,
    /* a city's great statue: the figure's height to the top of its head over its plinth, the plinth's height and side
       (m); how far from the city's middle its site may be, and how near the city's ring or the motorway (m) */
    great: { h: 26, plinth: 7, side: 9, reach: [450, 1400], clear: 70 },
    /* a town's or a city's square: its figure to the head, its plinth's height and side, its base's margin and height (m) */
    square: { h: 6, plinth: 2.8, side: 2.6, base: 0.8, baseH: 0.45 },
    /* the search: the coarse grid and the fine grid round its best (m); a driver's eye over the road (m); the ground read
       along a line of sight every `step` m; the road's points every `every` m */
    grid: [200, 50], eye: 1.2, step: 25, every: 100,
    /* the subjects, from the country's history */
    subjects: ['founder', 'aviator', 'airshipman', 'engine-wright', 'sentry'],
    /* the year the country put up its great statues (a battle the atlas dates before it has none; EST, with the motorway) */
    from: 1971,
    stats: null       ,
  };

  const ART = new WeakMap();
  /* the world's public art: for each city the motorway passes, its great statue */
  W.artOf = function (map     )      {
    if (!SM.on || !map) return null;
    let A = ART.get(map);
    if (A) return A;
    const t0 = Date.now();
    A = { great: []          };
    const M = W.motorwayOf ? W.motorwayOf(map) : null, rings = W.ringsOf ? W.ringsOf(map) : [];
    if (M) for (const t of map.towns.filter((t     ) => t.capital === 0 || t.capital === 1).sort((a     , b     ) => a.x - b.x)) {
      const ring = rings.find((r     ) => r.city === t.name) || null;
      const g = site(map, t, M, ring);
      if (g) A.great.push(g);
    }
    A.ms = Date.now() - t0;
    SM.stats = { ms: A.ms, great: A.great.map((g     ) => ({ city: g.city, subject: g.subject, seen: g.seen, of: g.of, x: Math.round(g.x), y: Math.round(g.y), z: +g.z.toFixed(1) })) };
    ART.set(map, A);
    return A;
  };

  /* the points of road a statue is to be seen from: the city's ring all round, the motorway within reach of the city */
  function roadPoints(map     , t     , M     , ring     )             {
    const out             = [], reach = SM.great.reach[1] + 800;
    const add = (line            , s              , z              , only         ) => {
      for (let q = 0, i = 0; q <= s[s.length - 1]; q += SM.every) {
        while (i + 1 < s.length - 1 && s[i + 1] < q) i++;
        const f = (q - s[i]) / ((s[i + 1] - s[i]) || 1), x = line[i][0] + (line[i + 1][0] - line[i][0]) * f, y = line[i][1] + (line[i + 1][1] - line[i][1]) * f;
        if (only && hypot(x - t.x, y - t.y) > reach) continue;
        out.push([x, y, z[i] + (z[i + 1] - z[i]) * f + SM.eye]);
      }
    };
    if (ring) add(ring.line, ring.s, ring.z, false);
    add(M.line, M.s, M.z, true);
    return out;
  }
  /* whether the road point p (x, y, z) is in sight from the head h (x, y, z): the line between them clear of the ground */
  function seen(map     , h          , p          )          {
    const d = hypot(p[0] - h[0], p[1] - h[1]), n = Math.max(2, Math.ceil(d / SM.step));
    for (let k = 1; k < n; k++) {
      const u = k / n, x = h[0] + (p[0] - h[0]) * u, y = h[1] + (p[1] - h[1]) * u, z = h[2] + (p[2] - h[2]) * u;
      if (map.hAt(x, y) >= z) return false;
    }
    return true;
  }
  /* the land a site may not take: a town's, water, the ring's and the motorway's own */
  function free(map     , x        , y        , t     , M     , ring     )          {
    if (x < 300 || y < 300 || x > map.w - 300 || y > map.h - 300) return false;
    const d = hypot(x - t.x, y - t.y);
    if (d < SM.great.reach[0] || d > SM.great.reach[1]) return false;
    const COV = W.COVER, i = Math.floor(y / map.cell) * map.gw + Math.floor(x / map.cell), c = map.cover[i];
    /* (nor in a wood: what the trees hide sees nothing, and is seen by nobody) */
    if (c === COV.TOWN || c === COV.WATER || c === COV.FOREST || (map.river && map.river[i])) return false;
    for (const o of map.towns) if (hypot(x - o.x, y - o.y) < (o.radius || 100) + 60) return false;
    const near = (line            , lim        ) => { for (let k = 0; k < line.length; k += 3) if (hypot(line[k][0] - x, line[k][1] - y) < lim) return true; return false; };
    if (ring && near(ring.line, SM.great.clear + ring.section.formation)) return false;
    if (near(M.line, SM.great.clear + M.section.formation)) return false;
    return true;
  }
  function site(map     , t     , M     , ring     )      {
    const P = roadPoints(map, t, M, ring);
    if (!P.length) return null;
    const H = SM.great.plinth + SM.great.h;
    const score = (x        , y        ) => { const h = [x, y, map.hAt(x, y) + H]; let n = 0; for (const p of P) if (seen(map, h, p)) n++; return n; };
    let best      = null;
    const consider = (x        , y        ) => {
      if (!free(map, x, y, t, M, ring)) return;
      const n = score(x, y), z = map.hAt(x, y);
      /* the most seen; of those, the higher ground; then the nearer the city */
      if (!best || n > best.n || (n === best.n && (z > best.z + 0.5 || (Math.abs(z - best.z) <= 0.5 && hypot(x - t.x, y - t.y) < hypot(best.x - t.x, best.y - t.y))))) best = { x, y, z, n };
    };
    const [g0, g1] = SM.grid, R = SM.great.reach[1];
    for (let y = t.y - R; y <= t.y + R; y += g0) for (let x = t.x - R; x <= t.x + R; x += g0) consider(x, y);
    if (!best) return null;
    const c = { x: best.x, y: best.y };
    for (let y = c.y - g0; y <= c.y + g0; y += g1) for (let x = c.x - g0; x <= c.x + g0; x += g1) consider(x, y);
    const hash = (W.hash2 ? W.hash2(t.id, 7919, map.seed >>> 0) : 0.5);
    const subject = SM.subjects[Math.floor(Math.abs(hash) * SM.subjects.length) % SM.subjects.length];
    return { city: t.name, x: best.x, y: best.y, z: best.z, seen: best.n, of: P.length, subject, face: Math.atan2(t.y - best.y, t.x - best.x),
      h: SM.great.h, plinth: SM.great.plinth, side: SM.great.side, dist: Math.round(hypot(best.x - t.x, best.y - t.y)) };
  }
  /* ---- in a window and in the battle ------------------------------------------------------------------------------ */

  /* A window holds what of the world's art stands in it (L.statues, in the window's metres). */
  const baseLocale = W.localeFor;
  if (baseLocale) W.localeFor = function (war     , e     , opts     ) {
    const L = baseLocale.apply(this, arguments       );
    if (SM.on && L && L.datum != null && (!opts || opts.year == null || opts.year >= SM.from)) {
      const A = W.artOf(W.mapOf(war));
      const out        = [];
      if (A) for (const g of A.great) {
        const x = g.x - L.x0, y = g.y - L.y0, r = g.side;
        if (x < r || y < r || x > L.size - r || y > L.size - r) continue;
        out.push({ x, y, face: g.face, subject: g.subject, h: g.h, plinth: g.plinth, side: g.side, city: g.city });
      }
      if (out.length) L.statues = out;
    }
    return L;
  };

  /* A statue in the battle: its plinth of stone, its figure of bronze as a few boxes turned to its facing, each part's
     level its own (o.zAbs, settled on the ground as it is when the battle is sealed), so the ground's fall under the plinth
     does not tilt the figure. What the battle has is what stops a round, a man and a look; the page draws each part as
     what it is, inside its box (box-geom.js 'statue'). Each figure's proportions, as fractions of its height H to the top
     of its head: feet to shoulders 0.82, across the shoulders 0.3, front to back 0.2, the head 0.18 tall and 0.14 across;
     what it holds by its subject (EST, a sculptor's heroic figure). */
  const POSE                             = {
    /* [forward 0, forward 1, side 0, side 1, up 0, up 1], fractions of H, side + to the figure's right */
    founder: [[0, 0.34, 0.08, 0.2, 0.7, 1.02]],                                  // his right arm raised, pointing the way
    aviator: [[-0.03, 0.06, 0.19, 0.27, 0, 0.92]],                               // the propeller blade stood beside him
    airshipman: [[0, 0.24, 0.06, 0.18, 0.72, 0.9]],                              // a glass raised to his eye
    'engine-wright': [[-0.1, 0.05, 0.1, 0.22, 0.74, 1.06], [0.08, 0.22, -0.2, -0.04, 0, 0.16]],  // a hammer on his shoulder, a governor at his feet
    sentry: [[0.01, 0.07, 0.15, 0.2, 0, 0.56]],                                  // his rifle grounded at his side
  };
  SM.pose = POSE;
  function raise(sim     , s     )       {
    const g0 = sim.heightAt ? sim.heightAt(s.x, s.y) : 0, top = g0 + s.plinth, H = s.h, f = s.face, cf = Math.cos(f), sf = Math.sin(f);
    const at = (fw        , sd        ) => [s.x + cf * fw - sf * sd, s.y + sf * fw + cf * sd];
    const part = (o     , name        , extra      ) => { o.shape = 'statue'; o.part = name; o.subject = s.subject; o.H = H; o.statueOf = s.city; if (extra) Object.assign(o, extra); return o; };
    /* the plinth: a stepped base and its die, stone, up from the ground to its own level */
    const bm = s.base != null ? s.base : 2.4, bh = s.baseH != null ? s.baseH : 1.2;
    const base = sim.object(s.x, s.y, s.side + bm, s.side + bm, bh, 'stone', 1e7);
    part(base, 'base', { yaw: f, zTop: g0 + bh });
    const die = sim.object(s.x, s.y, s.side, s.side, s.plinth, 'stone', 1e7);
    part(die, 'plinth', { yaw: f, zTop: top });
    /* the figure: its body to the shoulders, its head, and what it holds */
    const body = sim.object(s.x, s.y, 0.2 * H, 0.3 * H, 0.82 * H, 'bronze', 1e7, 0);
    part(body, 'body', { yaw: f, zAbs: top });
    const [hx, hy] = at(0.01 * H, 0);
    const head = sim.object(hx, hy, 0.14 * H, 0.14 * H, 0.18 * H, 'bronze', 1e7, 0);
    part(head, 'head', { yaw: f, zAbs: top + 0.82 * H });
    (POSE[s.subject] || []).forEach((b, k) => {
      const [p, q] = at((b[0] + b[1]) / 2 * H, (b[2] + b[3]) / 2 * H);
      const o = sim.object(p, q, (b[1] - b[0]) * H, (b[3] - b[2]) * H, (b[5] - b[4]) * H, 'bronze', 1e7, 0);
      part(o, 'holds', { yaw: f, zAbs: top + b[4] * H, hold: k });
    });
    SM.raised = (SM.raised || 0) + 1;
    sim._statues = true;
  }
  W.raiseStatue = raise;
  /* each raised part on the ground as it is: its foot at its level over the ground under it, a plinth's top at its own */
  function settle(sim     )       {
    for (const o of sim.objects) {
      if (o == null || o.shape !== 'statue') continue;
      if (o.zAbs !== undefined) { const z = Math.max(0.05, o.zAbs - sim.heightAt(o.x, o.y)); if (o.z !== z) o.z = z; }
      if (o.zTop !== undefined) { const h = Math.max(0.5, o.zTop - sim.heightAt(o.x, o.y)); if (o.h !== h) o.h = h; }
    }
  }
  const CS = root.CinderSim, LAYOUTS = CS && CS.Simulation && CS.Simulation.compactLayouts, P = CS && CS.Simulation && CS.Simulation.prototype;
  if (LAYOUTS && LAYOUTS.war && LAYOUTS.war.ground) {
    const baseGround = LAYOUTS.war.ground;
    LAYOUTS.war.ground = function (           sim     , a     , L     ) {
      const r = baseGround.apply(this, arguments       );
      if (SM.on && L && L.statues) for (const s of L.statues) raise(sim, s);
      if (sim._statues) settle(sim);
      return r;
    };
  }
  if (P && P.sealSeats) {
    const baseSeal = P.sealSeats;
    P.sealSeats = function (         ) { if (this._statues) settle(this); return baseSeal.apply(this, arguments       ); };
  }
  if (P && P.setup) {
    const baseSetup = P.setup;
    P.setup = function (         ) { this._statues = false; const r = baseSetup.apply(this, arguments       ); if (this._statues) settle(this); return r; };
  }
  void TAU;
})(typeof globalThis !== 'undefined' ? globalThis : this);

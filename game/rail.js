/* GENERATED from src/rail.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* rail.ts (The Vir line 7.34, piece 1): the atlas's railway as a working network.

   The atlas grew the Vir line and its branches as lines on the map, at a railway's grades (tools/atlas/grow-vir.cjs).
   A railway that trains can run on needs more than the line: where the stations are, where one line joins another,
   where trains can pass each other, how the formation climbs, how sharp the curves are and how fast it may be run.
   This file reads all of that from the atlas's canon once and keeps it, so every train on every machine runs on the
   same railway:

     THE FORMATION   the ground under the line, from the sheet's 2 km heights, smoothed over a kilometre and held to the
                     line's ruling grade (1.2 % on the main line, 1.8 % on the branches, 1.5 % in the tunnel) by
                     cuttings, banks and tunnels: the grade a train meets is the formation's, not the ground's.
     THE CURVES      the radius from the turn of the line over 600 m; the speed a curve allows from the sideways
                     acceleration the cant and the cant deficiency together allow (180 mm on a 1.6 m gauge: 1.1 m/s2).
     THE STATIONS    every town, city, pit, fortress town, the port and the works within 2.5 km of a line, and every
                     village within 800 m (a halt); passing loops at the stations of the single lines, and wherever
                     the gap between loops would be over 18 km, one more.
     THE JUNCTIONS   where a line's end comes within 2 km of another line.
     ROUTES          the shortest way between two stations over the junctions, as one list of samples 50 m apart:
                     where it is, the formation's height, the grade in the direction of travel, the curve, the limit.

   The main line is double track (one road each way); the branches and the tunnel are single, worked from loop to loop
   (freight.ts holds the tokens). Speeds are wartime freight limits (EST): 80 km/h on the main line, 55 on the branches,
   60 in the tunnel, 40 through a junction's turnout.

     CinderRail.net(key)                  the network of a sheet (built once, kept)
     net.station(name)                    a station by name
     net.route(from, to)                  {len, legs, stops, samples, sections}: a way between two stations
     net.at(route, u)                     where a train is u metres along a route: {x, y (km), z, heading, i} */
(function (root     ) {
  'use strict';
  const A = root.CinderAtlas;
  const R      = root.CinderRail || (root.CinderRail = {});
  const STEP = 50;                                    // metres between samples along a line
  const KIND                      = {
    main: { ruling: 0.012, vmax: 80 / 3.6, track: 2 },
    branch: { ruling: 0.018, vmax: 55 / 3.6, track: 1 },
    tunnel: { ruling: 0.015, vmax: 60 / 3.6, track: 1 }
  };
  const A_LAT = 9.81 * 0.18 / 1.6, TURNOUT = 40 / 3.6, LOOP_GAP = 18000;
  const BIG = new Set(['city', 'town', 'port', 'works', 'pit', 'line', 'airfield', 'fort', 'valley', 'tunnel', 'gorge']);
  R.STEP = STEP; R.KIND = KIND;

  /* ---- one line, sampled ------------------------------------------------------------------------------------------- */
  function sample(pts            )                                                               {
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) * 1000);
    const len = cum[cum.length - 1], n = Math.max(2, Math.floor(len / STEP) + 1);
    const x = new Float64Array(n), y = new Float64Array(n);
    let j = 0;
    for (let i = 0; i < n; i++) {
      const s = Math.min(len, i * STEP);
      while (j < cum.length - 2 && cum[j + 1] < s) j++;
      const t = cum[j + 1] > cum[j] ? (s - cum[j]) / (cum[j + 1] - cum[j]) : 0;
      x[i] = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * t; y[i] = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * t;
    }
    return { x, y, n, len: (n - 1) * STEP };
  }
  /* the formation: the ground smoothed over +-1 km, then held to the ruling grade from both ends and the two met halfway;
     a last pass each way makes sure no 50 m of it is steeper than the rule */
  function formation(zg              , ruling        )               {
    const n = zg.length, k = 20, sm = new Float64Array(n), f = new Float64Array(n), b = new Float64Array(n), z = new Float64Array(n);
    for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let j = Math.max(0, i - k); j <= Math.min(n - 1, i + k); j++) { s += zg[j]; c++; } sm[i] = s / c; }
    const d = ruling * STEP;
    f[0] = sm[0]; for (let i = 1; i < n; i++) f[i] = Math.max(f[i - 1] - d, Math.min(f[i - 1] + d, sm[i]));
    b[n - 1] = sm[n - 1]; for (let i = n - 2; i >= 0; i--) b[i] = Math.max(b[i + 1] - d, Math.min(b[i + 1] + d, sm[i]));
    for (let i = 0; i < n; i++) z[i] = (f[i] + b[i]) / 2;
    for (let i = 1; i < n; i++) z[i] = Math.max(z[i - 1] - d, Math.min(z[i - 1] + d, z[i]));
    for (let i = n - 2; i >= 0; i--) z[i] = Math.max(z[i + 1] - d, Math.min(z[i + 1] + d, z[i]));
    return z;
  }
  /* the radius of the line's turn at each sample, over +-300 m */
  function radii(x              , y              )               {
    const n = x.length, h = new Float64Array(n), r = new Float64Array(n), k = 6;
    for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), c = Math.min(n - 1, i + 1); h[i] = Math.atan2(y[c] - y[a], x[c] - x[a]); }
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - k), c = Math.min(n - 1, i + k);
      let dh = h[c] - h[a]; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI;
      const L = (c - a) * STEP; r[i] = Math.abs(dh) < 1e-6 ? 1e6 : Math.min(1e6, L / Math.abs(dh));
    }
    return r;
  }

  /* ---- the network --------------------------------------------------------------------------------------------- */
  const nets                      = {};
  R.net = function (key         )      {
    key = key || 'vir';
    if (nets[key]) return nets[key];
    if (!A) return null;
    const sh = A.sheet(key); if (!sh || !sh.rail) return null;
    const lines        = sh.rail.map((r     , id        ) => {
      const K = KIND[r.kind] || KIND.branch, s = sample(r.pts);
      const zg = new Float64Array(s.n);
      for (let i = 0; i < s.n; i++) zg[i] = A.elevAt(key, s.x[i], s.y[i]);
      /* the tunnel runs under the range on its own straight grade from portal to portal */
      let z              ;
      if (r.kind === 'tunnel') { z = new Float64Array(s.n); const z0 = zg[0], z1 = Math.min(zg[s.n - 1], z0 + K.ruling * s.len); for (let i = 0; i < s.n; i++) z[i] = z0 + (z1 - z0) * i / (s.n - 1); }
      else z = formation(zg, K.ruling);
      const rad = radii(s.x, s.y);
      const name = r.name || null;
      return { id, name, kind: r.kind, track: K.track, vmax: K.vmax, n: s.n, len: s.len, x: s.x, y: s.y, z, zg, rad, stations: []         , loops: []         , nodes: []             };
    });
    /* a coarse index of every line's samples, 2 km squares */
    const idx = new Map                  ();
    const keyOf = (x        , y        ) => (Math.floor(x / 2) + 1000) * 4000 + (Math.floor(y / 2) + 2000);
    lines.forEach((L     , li        ) => { for (let i = 0; i < L.n; i += 2) { const k = keyOf(L.x[i], L.y[i]); let a = idx.get(k); if (!a) idx.set(k, a = []); a.push(li * 1e6 + i); } });
    /* the nearest sample of each line within maxKm of a point */
    function nearestEach(x        , y        , maxKm        , skip        )                                                      {
      const out = new Map             (), r = Math.ceil(maxKm / 2), cx = Math.floor(x / 2), cy = Math.floor(y / 2);
      for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) {
        const a = idx.get((cx + dx + 1000) * 4000 + (cy + dy + 2000)); if (!a) continue;
        for (const code of a) {
          const li = Math.floor(code / 1e6), i = code % 1e6; if (li === skip) continue;
          const L = lines[li], d = Math.hypot(L.x[i] - x, L.y[i] - y), b = out.get(li);
          if (d <= maxKm && (!b || d < b.d)) out.set(li, { line: li, i, d });
        }
      }
      for (const b of out.values()) { const L = lines[b.line]; for (let i = Math.max(0, b.i - 2); i <= Math.min(L.n - 1, b.i + 2); i++) { const d = Math.hypot(L.x[i] - x, L.y[i] - y); if (d < b.d) { b.d = d; b.i = i; } } }
      return out;
    }
    function nearestOn(x        , y        , maxKm        , skip        )                                                {
      let best      = null; const r = Math.ceil(maxKm / 2);
      const cx = Math.floor(x / 2), cy = Math.floor(y / 2);
      for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) {
        const a = idx.get((cx + dx + 1000) * 4000 + (cy + dy + 2000)); if (!a) continue;
        for (const code of a) {
          const li = Math.floor(code / 1e6), i = code % 1e6; if (li === skip) continue;
          const L = lines[li], d = Math.hypot(L.x[i] - x, L.y[i] - y);
          if (d <= maxKm && (!best || d < best.d)) best = { line: li, i, d };
        }
      }
      if (best) { const L = lines[best.line]; for (let i = Math.max(0, best.i - 2); i <= Math.min(L.n - 1, best.i + 2); i++) { const d = Math.hypot(L.x[i] - x, L.y[i] - y); if (d < best.d) { best.d = d; best.i = i; } } }
      return best;
    }
    /* junctions: a line's end near another line (every other line it comes near: at Chornobalka four lines meet) */
    const junctions        = [];
    lines.forEach((L     , li        ) => {
      for (const end of [0, L.n - 1]) {
        for (const q of nearestEach(L.x[end], L.y[end], 2.2, li).values()) {
          if (junctions.some(j => (j.a.line === q.line && j.b.line === li && Math.abs(j.a.i - q.i) < 40 && Math.abs(j.b.i - end) < 40) || (j.a.line === li && j.b.line === q.line && Math.abs(j.a.i - end) < 40 && Math.abs(j.b.i - q.i) < 40))) continue;
          junctions.push({ id: junctions.length, a: { line: li, i: end }, b: { line: q.line, i: q.i }, x: L.x[end], y: L.y[end] });
        }
      }
    });
    /* stations: places by a line */
    const stations        = [];
    for (const p of sh.places) {
      const big = BIG.has(p.kind), q = nearestOn(p.x, p.y, big ? 2.5 : 0.8, -1); if (!q) continue;
      const L = lines[q.line];
      /* one station a place: the nearest line holds it */
      const at = A.at(key, L.x[q.i], L.y[q.i]);
      const st = { id: stations.length, name: p.name, kind: p.kind, pop: p.pop || 0, line: q.line, i: q.i, s: q.i * STEP, x: L.x[q.i], y: L.y[q.i],
        loop: big || L.track === 2, halt: !big, bank: at ? at.bank : null, km: at ? at.km : null, place: p };
      stations.push(st); L.stations.push(st);
    }
    for (const L of lines) L.stations.sort((a     , b     ) => a.s - b.s);
    /* passing loops on the single lines: at its big stations, and more wherever the gap is long */
    for (const L of lines) {
      const marks = L.stations.filter((s     ) => s.loop).map((s     ) => s.s);
      marks.push(0, L.len);
      for (const j of junctions) { if (j.a.line === L.id) marks.push(j.a.i * STEP); if (j.b.line === L.id) marks.push(j.b.i * STEP); }
      marks.sort((a        , b        ) => a - b);
      const loops           = [];
      for (let k = 0; k < marks.length; k++) {
        if (loops.length && marks[k] - loops[loops.length - 1] < 600) continue;
        if (loops.length) {
          const base = loops[loops.length - 1], gap = marks[k] - base;
          if (gap > LOOP_GAP) {
            const m = Math.ceil(gap / LOOP_GAP);
            for (let q = 1; q < m; q++) {
              /* the loop goes at a village halt near the even spacing if there is one */
              const want = base + gap * q / m;
              const h = L.stations.filter((s     ) => s.halt && Math.abs(s.s - want) < 3000).sort((a     , b     ) => Math.abs(a.s - want) - Math.abs(b.s - want))[0];
              if (h) h.loop = true;
              loops.push(h ? h.s : Math.round(want / STEP) * STEP);
            }
          }
        }
        loops.push(marks[k]);
      }
      loops.sort((a        , b        ) => a - b);
      L.loops = loops.map((s        ) => ({ s, name: (L.stations.find((t     ) => Math.abs(t.s - s) < 60) || {}).name || 'the loop at km ' + Math.round(s / 1000) }));
    }
    /* graph nodes: each junction's two sides and each line's ends */
    const nodes        = [];
    const nodeAt = (line        , i        ) => { let n = nodes.find(q => q.line === line && Math.abs(q.i - i) <= 1); if (!n) { n = { id: nodes.length, line, i, links: []          }; nodes.push(n); lines[line].nodes.push(n.id); } return n; };
    for (const L of lines) { nodeAt(L.id, 0); nodeAt(L.id, L.n - 1); }
    for (const j of junctions) { const a = nodeAt(j.a.line, j.a.i), b = nodeAt(j.b.line, j.b.i), gap = Math.hypot(lines[j.a.line].x[j.a.i] - lines[j.b.line].x[j.b.i], lines[j.a.line].y[j.a.i] - lines[j.b.line].y[j.b.i]) * 1000; j.gap = gap; a.links.push({ to: b.id, len: gap, junction: j.id }); b.links.push({ to: a.id, len: gap, junction: j.id }); }
    for (const st of stations) nodeAt(st.line, st.i);
    for (const L of lines) {
      const ns = L.nodes.map((id        ) => nodes[id]).sort((a     , b     ) => a.i - b.i);
      for (let k = 0; k < ns.length - 1; k++) { const d = (ns[k + 1].i - ns[k].i) * STEP; ns[k].links.push({ to: ns[k + 1].id, len: d, line: L.id }); ns[k + 1].links.push({ to: ns[k].id, len: d, line: L.id }); }
    }
    const net      = { key, lines, stations, junctions, nodes, routes: new Map             () };
    net.station = (name        ) => stations.find((s     ) => s.name === name) || null;
    net.route = (from        , to        , avoid           ) => route(net, from, to, avoid);
    net.at = at;
    nets[key] = net;
    return net;
  };

  /* ---- routes ------------------------------------------------------------------------------------------------- */
  function route(net     , from        , to        , avoid           )      {
    const k = from + '>' + to + (avoid && avoid.length ? '!' + avoid.join(',') : ''); if (net.routes.has(k)) return net.routes.get(k);
    const off = new Set(avoid || []);
    const a = net.station(from), b = net.station(to); if (!a || !b) return null;
    const N = net.nodes, src = N.find((q     ) => q.line === a.line && Math.abs(q.i - a.i) <= 1), dst = N.find((q     ) => q.line === b.line && Math.abs(q.i - b.i) <= 1);
    const dist = new Float64Array(N.length).fill(Infinity), prev = new Int32Array(N.length).fill(-1), done = new Uint8Array(N.length);
    dist[src.id] = 0;
    for (;;) {
      let u = -1, best = Infinity; for (let i = 0; i < N.length; i++) if (!done[i] && dist[i] < best) { best = dist[i]; u = i; }
      if (u < 0 || u === dst.id) break; done[u] = 1;
      for (const l of N[u].links) if (!(l.line != null && off.has(l.line)) && dist[u] + l.len < dist[l.to]) { dist[l.to] = dist[u] + l.len; prev[l.to] = u; }
    }
    if (!isFinite(dist[dst.id])) return null;
    const path        = []; for (let v = dst.id; v >= 0; v = prev[v]) path.unshift(N[v]);
    /* legs: runs along one line between consecutive nodes on it, joined where the path changes line */
    const legs        = [];
    for (let k2 = 0; k2 < path.length - 1; k2++) {
      const p = path[k2], q = path[k2 + 1]; if (p.line !== q.line) continue;
      const last = legs[legs.length - 1];
      if (last && last.line === p.line && last.i1 === p.i && Math.sign(q.i - p.i) === last.dir) last.i1 = q.i;
      else legs.push({ line: p.line, i0: p.i, i1: q.i, dir: Math.sign(q.i - p.i) || 1 });
    }
    /* the samples, 50 m apart along the whole way */
    const X           = [], Y           = [], Z           = [], RAD           = [], LIM           = [], LN           = [], LI           = [];
    const turnouts           = [];
    legs.forEach((g     , gi        ) => {
      const L = net.lines[g.line];
      if (gi > 0) {
        /* across a junction's gap (the atlas's lines meet within a couple of km), samples 50 m apart along the straight */
        const px = X[X.length - 1], py = Y[Y.length - 1], pz = Z[Z.length - 1], gx = L.x[g.i0], gy = L.y[g.i0], gz = L.z[g.i0], gap = Math.hypot(gx - px, gy - py) * 1000, m = Math.floor(gap / STEP);
        for (let q = 1; q < m; q++) { const t = q / m; X.push(px + (gx - px) * t); Y.push(py + (gy - py) * t); Z.push(pz + (gz - pz) * t); RAD.push(1e6); LN.push(g.line); LI.push(g.i0); LIM.push(TURNOUT); }
        turnouts.push(X.length);
      }
      for (let i = g.i0; g.dir > 0 ? i <= g.i1 : i >= g.i1; i += g.dir) {
        if (X.length && LN[LN.length - 1] === g.line && LI[LI.length - 1] === i) continue;
        X.push(L.x[i]); Y.push(L.y[i]); Z.push(L.z[i]); RAD.push(L.rad[i]); LN.push(g.line); LI.push(i);
        LIM.push(Math.min(L.vmax, Math.sqrt(A_LAT * Math.max(150, L.rad[i]))));
      }
    });
    const n = X.length, grade = new Float64Array(n), lim = Float64Array.from(LIM);
    for (let i = 0; i < n; i++) { const a2 = Math.max(0, i - 1), c = Math.min(n - 1, i + 1); grade[i] = c > a2 ? (Z[c] - Z[a2]) / ((c - a2) * STEP) : 0; }
    for (const t of turnouts) for (let i = Math.max(0, t - 6); i < Math.min(n, t + 6); i++) lim[i] = Math.min(lim[i], TURNOUT);
    /* the stations passed, in order, with how far along */
    /* a station is passed where the route comes within 1.2 km of it: on its own line, or at a junction a little off it */
    const stops        = [];
    for (const st of net.stations) {
      let bi = -1, bd = 1.2;
      for (let i = 0; i < n; i++) { const dx = X[i] - st.x, dy = Y[i] - st.y; if (Math.abs(dx) > bd || Math.abs(dy) > bd) continue; const d = Math.hypot(dx, dy); if (d < bd) { bd = d; bi = i; } }
      if (bi >= 0) stops.push({ st, u: bi * STEP, i: bi });
    }
    stops.sort((p     , q     ) => p.u - q.u);
    /* the single-line sections passed: from loop to loop, each with where the train enters and leaves it */
    const sections        = [];
    for (let i = 0; i < n; i++) {
      const L = net.lines[LN[i]]; if (L.track !== 1) continue;
      const s = LI[i] * STEP;
      let k3 = 0; while (k3 < L.loops.length - 1 && L.loops[k3 + 1].s <= s) k3++;
      const id = L.id + ':' + k3, last = sections[sections.length - 1];
      if (last && last.id === id) { last.u1 = i * STEP; continue; }
      sections.push({ id, line: L.id, k: k3, u0: i * STEP, u1: i * STEP, from: L.loops[k3].name, to: (L.loops[k3 + 1] || L.loops[k3]).name });
    }
    for (const sc of sections) sc.dir = LI[Math.round(sc.u1 / STEP)] >= LI[Math.round(sc.u0 / STEP)] ? 1 : -1;
    const r = { from, to, len: (n - 1) * STEP, n, legs, stops, sections, x: Float64Array.from(X), y: Float64Array.from(Y), z: Float64Array.from(Z), grade, rad: Float64Array.from(RAD), lim, line: Int16Array.from(LN), li: Int32Array.from(LI) };
    net.routes.set(k, r);
    return r;
  }

  /* where a train is, u metres along a route */
  function at(r     , u        )      {
    const f = Math.max(0, Math.min(r.n - 1.0001, u / STEP)), i = Math.floor(f), t = f - i;
    const x = r.x[i] + (r.x[i + 1] - r.x[i]) * t, y = r.y[i] + (r.y[i + 1] - r.y[i]) * t, z = r.z[i] + (r.z[i + 1] - r.z[i]) * t;
    return { x, y, z, heading: Math.atan2(r.y[i + 1] - r.y[i], r.x[i + 1] - r.x[i]), i, grade: r.grade[i], rad: r.rad[i], lim: r.lim[i], line: r.line[i], s: r.li[i] * STEP };
  }
  R.at = at;
})(typeof globalThis !== 'undefined' ? globalThis : this);

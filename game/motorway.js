/* GENERATED from src/motorway.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* motorway.ts (The open road, piece 1: the motorway) — the world's road built for speed, and every window that shows it.

   The world had three kinds of road, all found the same way: the war's A* across its hundred-metre squares from town to
   town, the road taking the squares a cart would (war-world.js), smoothed in the window as it is laid (war-battle.js
   W.roadNet). Its biggest, the "highway", is seven metres of asphalt between the cities, through every town on the way,
   meeting every lane at a T. A motorway is not found that way. It is designed: a line laid out for one speed, its bends
   no tighter than a car at that speed can take, its grades no steeper than a lorry can hold its speed on, crossing
   nothing on the level, every road it meets carried over it on a bridge. This file is that road.

     THE ROUTE      From the west edge of the world to the east, past both cities (each passed on one side at its own
                    radius and MW.bypass more), across the country between. Found on the world's squares by A*, as
                    the war's roads are, but by a motorway's costs: a town's ground very dear (it bypasses them), water
                    dear (a bridge, so the crossing is short), marsh and rough ground dearer than fields and woods, a
                    grade over two per cent dearer the steeper it is, and every change of direction a cost of its own
                    (the search's state is a square and the way it was entered), so the line runs straight where it can.
     THE LINE       The route's squares are a staircase. A road engineer draws straights between the turning points and
                    joins each pair of straights with an arc. Douglas and Peucker find the turning points; at each, the
                    arc's tangent points are T = R tan(D / 2) back along each straight (D the turn, R the radius), and
                    the radius is the largest the straights leave room for, up to MW.Rdes. Never under the least the
                    design speed allows if there is room for it: a car in a bend needs a push towards the bend's middle
                    of v^2 / R, and the road gives it by its tyres' grip across (f) and its own banking (e), so
                    R >= V^2 / (127 (e + f)) with V in km/h: 120 km/h, e 0.07 and f 0.10 make 667 m (EST, a design
                    standard's figures). Two turning points too close for both arcs are made one, where their outer
                    straights meet. The line is laid out at MW.ds along its length.
     ITS BANKING    On a bend the carriageways are one plane, the outside of the bend raised (the superelevation), by
                    S = V^2 / (282.8 R), up to MW.e; where that is under the camber the road keeps its camber, each
                    carriageway falling away from the central reserve at MW.camber, so the rain runs off it.
     ITS LEVELS     The ground along the line, smoothed over MW.smooth (a motorway does not follow every rise), held
                    under each road that crosses it by the headroom and the depth of the bridge that carries the road
                    over (so the motorway goes down into a cutting at each crossing and the road crosses near its own
                    level), held over each river's banks, no grade over MW.grade (the forward and backward passes),
                    and the changes of grade rounded over MW.round (the vertical curves). The same in every window: the
                    world works it out once.
     WHAT IT MEETS  Each road of the world's network that crosses it (W.roadNet) is carried over on a bridge, unless it
                    meets it at under MW.skew to its line; a track is cut where the fence stands. Where a city, or a
                    town within MW.townReach of it, has a road across it, that crossing is a junction: four slip roads,
                    two off and two on, joining the road at the top of the cutting (a diamond).

   Then the window (W.localeFor, below): the motorway's stretch as one road of the battle's (its cross-section, its
   levels and banking at every point, its own surface), the roads crossing it split where the cutting runs under them, a
   bridge deck where they cross, the slip roads, and what stands on and along it (decks.ts lays the battle's side).

   Figures: the cross-section is the pattern of a dual three-lane motorway (lanes 3.65 m, hard shoulders 3.3 m, a central
   reserve of 3.1 m with its concrete barrier; EST where no standard fixed one); the costs, the smoothing and the radii
   are EST. The world's own seed makes it, and the battle's random stream is never drawn on. W.motorwayModel.on = false:
   no world has a motorway, and every window is laid as before. */
(function (root     ) {
  'use strict';
  const W = root.CinderWar, CS = root.CinderSim;
  if (!W || !W.mapOf || !CS || !CS.Simulation) return;
  const S = CS.Simulation, LAYOUTS = S.compactLayouts;
  const DM = root.CinderDMath;
  const clamp = (v        , a        , b        )         => (v < a ? a : v > b ? b : v);
  const abs = Math.abs, hypot = Math.hypot, sqrt = Math.sqrt;

  const MW      = W.motorwayModel = W.motorwayModel || {
    on: true,
    /* the cross-section: lanes each way, a lane (m), the hard strip each side of the reserve, the central reserve, the
       hard shoulder, the verge (flat, to the top of a cutting's or an embankment's slope) */
    lanes: 3, lane: 3.65, strip: 1.0, reserve: 3.1, shoulder: 3.3, verge: 3.0,
    /* the design speed (km/h), the most banking and the grip across a design counts on, the camber of a straight */
    speed: 120, e: 0.07, f: 0.10, camber: 0.025,
    /* the radius the line is drawn to where there is room (m), the line's points (m apart) */
    Rdes: 2000, ds: 10,
    /* a reverse bend too short for its two arcs is made straight if that moves the line no more than this off its route (m) */
    reverse: 260,
    /* easing (relax): how far either side of a bend too tight is eased (m), and the most passes */
    relaxReach: 300, relaxPasses: 30000,
    /* the levels: the smoothing of the ground (m, a Gaussian's sigma), the most grade, the vertical curves' rounding
       (sigma, m), a bridge's headroom over the carriageway and its depth (m), how far a crossing road may rise over the
       ground at the crossing (m) */
    smooth: 150, grade: 0.04, round: 40, headroom: 5.3, deck: 1.2, lift: 0.5,
    /* the vertical curves where it must pass under a crossing or over a river (m, their radius): a sag v^2 / R at most about
       0.3 m/s^2 at its speed, a crest for seeing over it (EST, in the band of the design standards' K-values) */
    vc: { sag: 3600, crest: 10000 },
    /* (Into the hill) where its level lies deeper than `depth` m under the country it is in a tunnel, not a cutting: a
       cutting's land is 2 (f + 2 D) across at its 1 in 2 slopes, 200 m at 40 m deep, and the deepest motorway cuttings
       are some 40 to 60 m (EST: deeper, a bore costs less than the earth it would move). Open ground between two bores
       shorter than `join` m is bored as well (a portal each side for a few hundred metres of daylight is not built;
       EST). The depth is read against the window's own country where it has one (the fine country, W.landformFine), the
       world's elsewhere. depth 0: no tunnels, every stretch a cutting however deep, as before */
    tunnel: { depth: 40, join: 300 },
    /* the route: a city passed at its radius and this more (m); the costs of a square by what it is, of the grade over
       2 per cent (per unit of grade over it) and over 5 (its square), of a turn of 45 and of 90 degrees */
    bypass: 900,
    cost: { town: 40, near: 20, water: 4, bank: 6, bankReach: 140, marsh: 4, rough: 1, forest: 0.4, edge: 2, grade: 60, steep: 2000, turn45: 2.5, turn90: 14 },
    /* a road crossing at under this to the line (rad) is cut, not bridged; a junction for a town within this of the line */
    skew: 25 * Math.PI / 180, townReach: 2500, junctionApart: 2500,
    /* the slip roads: their length (m), their width and their lanes */
    slip: { len: 420, w: 6.0, taper: 120 },
    /* the year the country's motorway opened (a battle the atlas dates before it has none; EST) */
    from: 1971,
    stats: null       ,
  };
  /* the half widths across: the reserve's edge, each lane's, the hard shoulder's outer edge (the paved edge), the verge's */
  function section(m     )      {
    const r = m.reserve / 2, c0 = r + m.strip, c1 = c0 + m.lanes * m.lane, p = c1 + m.shoulder;
    return { reserve: r, inner: c0, outer: c1, paved: p, formation: p + m.verge };
  }
  MW.section = section;
  const RMIN = () => (MW.speed * MW.speed) / (127 * (MW.e + MW.f));
  MW.Rmin = RMIN;

  /* ---- the route ------------------------------------------------------------------------------------------------------ */

  /* A* over the world's squares with the way each square was entered as part of the state, so a turn has a cost. */
  const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  function search(map     , a        , b        , sq              )                  {
    const gw = map.gw, gh = map.gh, n = gw * gh, C = MW.cost, H = map.height;
    const g = new Float64Array(n * 8).fill(Infinity), came = new Int32Array(n * 8).fill(-1), shut = new Uint8Array(n * 8);
    const bx = b % gw, by = (b / gw) | 0;
    const hf = (c        ) => { const x = c % gw, y = (c / gw) | 0; return hypot(x - bx, y - by); };
    const heap           = [], hv           = [];
    const push = (i        , f        ) => { heap.push(i); hv.push(f); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (hv[p] <= hv[k]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; [hv[p], hv[k]] = [hv[k], hv[p]]; k = p; } };
    const pop = () => { const top = heap[0], last = heap.pop()          , lv = hv.pop()          ; if (heap.length) { heap[0] = last; hv[0] = lv; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && hv[l] < hv[m]) m = l; if (r < heap.length && hv[r] < hv[m]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; [hv[m], hv[k]] = [hv[k], hv[m]]; k = m; } } return top; };
    for (let d = 0; d < 8; d++) { g[a * 8 + d] = 0; push(a * 8 + d, hf(a)); }
    let end = -1;
    while (heap.length) {
      const st = pop(); if (shut[st]) continue; shut[st] = 1;
      const c = (st / 8) | 0, d0 = st % 8;
      if (c === b) { end = st; break; }
      const cx = c % gw, cy = (c / gw) | 0;
      for (let t = -2; t <= 2; t++) {
        const d = (d0 + t + 8) % 8, nx = cx + DIRS[d][0], ny = cy + DIRS[d][1];
        if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue;
        const j = ny * gw + nx, ns = j * 8 + d; if (shut[ns]) continue;
        const len = d % 2 ? Math.SQRT2 : 1, gr = abs(H[j] - H[c]) / (map.cell * len);
        let k = 1 + sq[j] + C.grade * Math.max(0, gr - 0.02) + C.steep * Math.max(0, gr - 0.05) ** 2;
        k = k * len + (abs(t) === 1 ? C.turn45 : abs(t) === 2 ? C.turn90 : 0);
        const ng = g[st] + k;
        if (ng < g[ns]) { g[ns] = ng; came[ns] = st; push(ns, ng + hf(j)); }
      }
    }
    if (end < 0) return null;
    const out           = []; for (let s = end; s !== -1; s = came[s]) out.push((s / 8) | 0);
    out.reverse();
    return out.filter((c, i) => i === 0 || c !== out[i - 1]);
  }
  /* a river's course as a window lays it (war-battle.js localeFor: its squares' line with its corners cut four times) */
  function course(rv     )             {
    let p = rv.points.map((q     ) => Array.isArray(q) ? [q[0], q[1]] : [q.x, q.y]);
    for (let k = 0; k < 4; k++) {
      if (p.length < 3) break;
      const o = [p[0]];
      for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); }
      o.push(p[p.length - 1]); p = o;
    }
    return p;
  }
  MW.course = course;
  /* what each square costs over the plain field */
  function squareCosts(map     )               {
    const gw = map.gw, gh = map.gh, R = map.cell, C = MW.cost, COV = W.COVER, sq = new Float64Array(gw * gh);
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
      const i = y * gw + x, c = map.cover[i];
      let k = c === COV.TOWN ? C.town : c === COV.WATER ? C.water : c === COV.MARSH ? C.marsh : c === COV.ROUGH ? C.rough : c === COV.FOREST ? C.forest : 0;
      if (map.river && map.river[i]) k = Math.max(k, C.water);
      const px = x * R + R / 2, py = y * R + R / 2;
      for (const t of map.towns) if (hypot(px - t.x, py - t.y) < t.radius + 250) { k = Math.max(k, C.near); break; }
      if (py < 400 || py > map.h - 400) k += C.edge;
      sq[i] = k;
    }
    /* a river's banks: kept clear of but for the crossing (its course within its half width and C.bankReach) */
    for (const rv of map.rivers || []) {
      const P = course(rv), reach = rv.width / 2 + C.bankReach;
      for (let k = 0; k + 1 < P.length; k++) {
        const a = P[k], b = P[k + 1];
        const x0 = clamp(Math.floor((Math.min(a[0], b[0]) - reach) / R), 0, gw - 1), x1 = clamp(Math.floor((Math.max(a[0], b[0]) + reach) / R), 0, gw - 1);
        const y0 = clamp(Math.floor((Math.min(a[1], b[1]) - reach) / R), 0, gh - 1), y1 = clamp(Math.floor((Math.max(a[1], b[1]) + reach) / R), 0, gh - 1);
        const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1;
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const px = x * R + R / 2, py = y * R + R / 2, t = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / l2, 0, 1);
          if (hypot(a[0] + dx * t - px, a[1] + dy * t - py) < reach) { const i = y * gw + x; sq[i] = Math.max(sq[i], C.bank); }
        }
      }
    }
    return sq;
  }
  /* where it passes a city: on the side of its line to the other city that costs the less */
  function bypassOf(map     , city     , other     , sq              , seed        )           {
    const ux = other.x - city.x, uy = other.y - city.y, l = hypot(ux, uy) || 1, nx = -uy / l, ny = ux / l, d = city.radius + MW.bypass;
    const opts        = [];
    for (const sgn of [1, -1]) {
      const x = city.x + sgn * nx * d, y = city.y + sgn * ny * d;
      if (x < 400 || y < 600 || x > map.w - 400 || y > map.h - 600) continue;
      let cost = 0; const R = map.cell;
      for (let k = -4; k <= 4; k++) for (let m = -4; m <= 4; m++) { const cx = clamp(Math.floor((x + k * R) / R), 0, map.gw - 1), cy = clamp(Math.floor((y + m * R) / R), 0, map.gh - 1); cost += sq[cy * map.gw + cx]; }
      opts.push({ x, y, cost: cost + W.hash2(city.id, sgn, seed) });
    }
    opts.sort((a, b) => a.cost - b.cost);
    const o = opts[0] || { x: city.x, y: city.y };
    return [o.x, o.y];
  }

  /* ---- the line ----------------------------------------------------------------------------------------------------- */

  function douglas(p            , tol        )             {
    if (p.length < 3) return p.slice();
    const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1;
    const st = [[0, p.length - 1]];
    while (st.length) {
      const [i, j] = st.pop()            ; if (j - i < 2) continue;
      const a = p[i], b = p[j], dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1;
      let far = -1, fd = tol;
      for (let k = i + 1; k < j; k++) { const d = abs((p[k][0] - a[0]) * dy - (p[k][1] - a[1]) * dx) / l; if (d > fd) { fd = d; far = k; } }
      if (far >= 0) { keep[far] = 1; st.push([i, far], [far, j]); }
    }
    return p.filter((q, k) => keep[k]);
  }
  /* the turn at vertex i of a polyline (signed: + to the right, as the battle's axes run, y to the south) */
  function turnAt(V            , i        )         {
    const ax = V[i][0] - V[i - 1][0], ay = V[i][1] - V[i - 1][1], bx = V[i + 1][0] - V[i][0], by = V[i + 1][1] - V[i][1];
    return Math.atan2(ax * by - ay * bx, ax * bx + ay * by);
  }
  /* where the lines through (a, b) and (c, d) meet, or null */
  function meet(a          , b          , c          , d          )                  {
    const rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1], den = rx * sy - ry * sx;
    if (abs(den) < 1e-9) return null;
    const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / den;
    return [a[0] + rx * t, a[1] + ry * t];
  }
  /* Straights and arcs: the turning points V, each pair of straights joined by the largest arc they leave room for, up to
     Rdes; two turning points too close for their least arcs made one where their outer straights meet. The line laid
     out at ds, with each point's curvature (+ a turn to the right). */
  /* (The ring 7.89) opts.half: each arc given up to half of each straight beside it (all of a straight to the line's end),
     for a line of many short straights whose every bend wants room, as a ring's do; the shares below, worked a pass at a
     time, took a straight's room from one end again and again as each of its neighbours was fitted (a ring's arcs came
     out under the least radius, and easing them drew the closed line in on itself by 665 m) */
  function alignment(V0            , opts      )      {
    let V = V0.slice(), Rmin = RMIN(), Rdes = MW.Rdes;
    const merged = { n: 0 };
    for (let it = 0; it < 80; it++) {
      let changed = false;
      for (let i = 1; i + 2 < V.length - 0; i++) {
        if (i + 1 >= V.length - 1) break;
        const t1 = turnAt(V, i), t2 = turnAt(V, i + 1), L = hypot(V[i + 1][0] - V[i][0], V[i + 1][1] - V[i][1]);
        const need = Rmin * (Math.tan(abs(t1) / 2) + Math.tan(abs(t2) / 2));
        if (need <= L) continue;
        if (Math.sign(t1) !== Math.sign(t2)) {
          /* a reverse bend too short for both arcs: the straight from before it to after it, if that keeps within
             MW.reverse of the route (the line is moved off the squares' route by no more than that) */
          const a = V[i - 1], b = V[i + 2], dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1;
          const off = Math.max(abs((V[i][0] - a[0]) * dy - (V[i][1] - a[1]) * dx), abs((V[i + 1][0] - a[0]) * dy - (V[i + 1][1] - a[1]) * dx)) / l;
          if (off > MW.reverse) continue;
          V.splice(i, 2); changed = true; merged.n++; break;
        }
        const m = meet(V[i - 1], V[i], V[i + 2], V[i + 1]);
        if (!m || hypot(m[0] - V[i][0], m[1] - V[i][1]) > 3 * L + 200) continue;
        V.splice(i, 2, m); changed = true; merged.n++; break;
      }
      if (!changed) break;
    }
    /* drop the turning points that hardly turn */
    V = V.filter((p, i) => i === 0 || i === V.length - 1 || abs(turnAt(V, i)) > 0.01);
    const n = V.length, T = new Float64Array(n), D = new Float64Array(n), Lseg = new Float64Array(n);
    for (let i = 0; i + 1 < n; i++) Lseg[i] = hypot(V[i + 1][0] - V[i][0], V[i + 1][1] - V[i][1]);
    for (let i = 1; i + 1 < n; i++) { D[i] = turnAt(V, i); T[i] = Rdes * Math.tan(abs(D[i]) / 2); }
    if (opts && opts.half) {
      const cap = (j        ) => (j === 0 || j === n - 2 ? 0.98 : 0.49) * Lseg[j];
      for (let i = 1; i + 1 < n; i++) T[i] = Math.min(T[i], cap(i - 1), cap(i));
    } else for (let pass = 0; pass < 6; pass++) for (let j = 0; j + 1 < n; j++) {
      const a = j === 0 ? 0 : T[j], b = j + 1 === n - 1 ? 0 : T[j + 1], L = Lseg[j] * 0.98;
      if (a + b > L) { const f = L / (a + b); if (j > 0) T[j] *= f; if (j + 1 < n - 1) T[j + 1] *= f; }
    }
    /* lay it out: straight to each arc's first tangent point, round the arc, on */
    const pts             = [[V[0][0], V[0][1]]], curv           = [0], curves        = [];
    let short = 0;
    for (let i = 1; i + 1 < n; i++) {
      const ux = (V[i][0] - V[i - 1][0]) / Lseg[i - 1], uy = (V[i][1] - V[i - 1][1]) / Lseg[i - 1];
      const vx = (V[i + 1][0] - V[i][0]) / Lseg[i], vy = (V[i + 1][1] - V[i][1]) / Lseg[i];
      if (!(T[i] > 0.5)) { pts.push([V[i][0], V[i][1]]); curv.push(0); continue; }
      const R = T[i] / Math.tan(abs(D[i]) / 2), sgn = Math.sign(D[i]);
      if (R < Rmin * 0.999) short++;
      const ax = V[i][0] - ux * T[i], ay = V[i][1] - uy * T[i];
      /* the centre: to the right of the way for a turn to the right (the right of (ux, uy) is (-uy, ux) on the battle's axes) */
      const cx = ax + sgn * -uy * R, cy = ay + sgn * ux * R;
      pts.push([ax, ay]); curv.push(0);
      const a0 = Math.atan2(ay - cy, ax - cx), sweep = D[i], steps = Math.max(2, Math.ceil(abs(sweep) * R / MW.ds));
      for (let k = 1; k <= steps; k++) { const a = a0 + sweep * k / steps; pts.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); curv.push(sgn / R); }
      curves.push({ R, turn: sweep, at: [V[i][0], V[i][1]] });
      void vx; void vy;
    }
    pts.push([V[n - 1][0], V[n - 1][1]]); curv.push(0);
    /* even points at ds along it; each its curvature: the arc's where it is on one, else the straight's nought */
    const out             = [], k           = [];
    let carry = 0;
    out.push(pts[0]); k.push(0);
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i], b = pts[i + 1], L = hypot(b[0] - a[0], b[1] - a[1]); if (!(L > 1e-6)) continue;
      let t = MW.ds - carry;
      while (t <= L) { out.push([a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L]); k.push(curv[i + 1] !== 0 && curv[i] !== 0 ? curv[i + 1] : curv[i + 1] !== 0 && t > L * 0.5 ? curv[i + 1] : curv[i] !== 0 && t < L * 0.5 ? curv[i] : 0); t += MW.ds; }
      carry = L - (t - MW.ds);
    }
    const last = pts[pts.length - 1], o = out[out.length - 1];
    if (hypot(last[0] - o[0], last[1] - o[1]) > 0.5) { out.push([last[0], last[1]]); k.push(0); }
    return { line: out, kappa: k, curves, merged: merged.n, short, Rmin, V };
  }

  /* Menger's curvature at the middle of three points: 2 sin(the turn) / the chord, signed as turnAt */
  function menger(ax        , ay        , bx        , by        , cx        , cy        )         {
    const ux = bx - ax, uy = by - ay, vx = cx - bx, vy = cy - by, wx = cx - ax, wy = cy - ay;
    const d = hypot(ux, uy) * hypot(vx, vy) * hypot(wx, wy);
    return d > 1e-12 ? 2 * (ux * vy - uy * vx) / d : 0;
  }
  /* Easing a bend too tight for the design speed. Each point of the line laid out at ds whose curvature is over kmax,
     and the points within MW.relaxReach of it, is moved half way to the middle of its two neighbours, again and again
     (a Gauss-Seidel pass of Laplace's smoothing), until no point bends more than kmax: the corner's turn is spread
     over a longer and longer stretch, and a bend's curvature is its turn over its length, so it falls as the stretch
     grows. Straights are untouched (the middle of two neighbours on a straight is the point itself). The line comes
     out as a spiral into a bend and out of it, as a road engineer's transition curves are. The line is then laid out
     at ds again.

     (Off the page's back 7.292) A point's curvature reads only it and its two neighbours, so after a pass it can have
     changed only where a point moved, or beside one: those are asked again and the rest kept, the very numbers asking
     every point would give. A bend can take thousands of passes, and the long straights of a 16 km world's road were
     asked each time: 3.4 s of the opening battle's 12.4 s build. Each pass marks each point once, the windows of the
     points over kmax joined as it goes. */
  function relax(L0            , kmax        )      {
    const n = L0.length, X = new Float64Array(n), Y = new Float64Array(n), K = new Float64Array(n), mark = new Uint8Array(n);
    for (let i = 0; i < n; i++) { X[i] = L0[i][0]; Y[i] = L0[i][1]; }
    const reach = Math.round(MW.relaxReach / MW.ds);
    for (let i = 1; i + 1 < n; i++) K[i] = menger(X[i - 1], Y[i - 1], X[i], Y[i], X[i + 1], Y[i + 1]);
    let passes = 0, worst = 0;
    for (; passes < MW.relaxPasses; passes++) {
      mark.fill(0); let any = false, lo = n, hi = -1; worst = 0;
      for (let i = 1, top = 0; i + 1 < n; i++) {
        const a = abs(K[i]);
        if (a > worst) worst = a;
        if (a > kmax) {
          any = true;
          const j1 = Math.min(n - 2, i + reach);
          for (let j = Math.max(1, i - reach, top + 1); j <= j1; j++) mark[j] = 1;
          if (j1 > top) top = j1;
          if (i - reach < lo) lo = Math.max(1, i - reach);
          if (j1 > hi) hi = j1;
        }
      }
      if (!any) break;
      for (let i = lo; i <= hi; i++) if (mark[i]) { X[i] += 0.5 * ((X[i - 1] + X[i + 1]) / 2 - X[i]); Y[i] += 0.5 * ((Y[i - 1] + Y[i + 1]) / 2 - Y[i]); }
      for (let i = Math.max(1, lo - 1); i <= Math.min(n - 2, hi + 1); i++)
        if (mark[i - 1] || mark[i] || mark[i + 1]) K[i] = menger(X[i - 1], Y[i - 1], X[i], Y[i], X[i + 1], Y[i + 1]);
    }
    let moved = 0; for (let i = 0; i < n; i++) moved = Math.max(moved, hypot(X[i] - L0[i][0], Y[i] - L0[i][1]));
    /* laid out at ds again, each point's curvature from its neighbours */
    const out             = [[X[0], Y[0]]];
    let carry = 0;
    for (let i = 0; i + 1 < n; i++) {
      const L = hypot(X[i + 1] - X[i], Y[i + 1] - Y[i]); if (!(L > 1e-9)) continue;
      let t = MW.ds - carry;
      while (t <= L) { out.push([X[i] + (X[i + 1] - X[i]) * t / L, Y[i] + (Y[i + 1] - Y[i]) * t / L]); t += MW.ds; }
      carry = L - (t - MW.ds);
    }
    if (hypot(X[n - 1] - out[out.length - 1][0], Y[n - 1] - out[out.length - 1][1]) > 0.5) out.push([X[n - 1], Y[n - 1]]);
    const kap           = out.map((p, i) => i === 0 || i === out.length - 1 ? 0 : menger(out[i - 1][0], out[i - 1][1], p[0], p[1], out[i + 1][0], out[i + 1][1]));
    return { line: out, kappa: kap, passes, moved, worst };
  }

  /* ---- the levels ----------------------------------------------------------------------------------------------------- */

  function gauss(a              , sigma        , ds        )               {
    const r = Math.ceil(3 * sigma / ds), w           = [];
    let sum = 0; for (let k = -r; k <= r; k++) { const v = Math.exp(-0.5 * (k * ds / sigma) ** 2); w.push(v); sum += v; }
    const n = a.length, out = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      let s = 0, ws = 0;
      for (let k = -r; k <= r; k++) { const j = i + k; if (j < 0 || j >= n) continue; s += a[j] * w[k + r]; ws += w[k + r]; }
      out[i] = s / ws;
    }
    void sum;
    return out;
  }
  function gradeLimit(z              , g        , ds        )       {
    const n = z.length, m = g * ds;
    for (let i = 1; i < n; i++) z[i] = clamp(z[i], z[i - 1] - m, z[i - 1] + m);
    for (let i = n - 2; i >= 0; i--) z[i] = clamp(z[i], z[i + 1] - m, z[i + 1] + m);
  }
  function levels(map     , line            , s              , ups       , downs       )      {
    const n = line.length, ds = MW.ds, g = new Float64Array(n);
    for (let i = 0; i < n; i++) g[i] = map.hAt(line[i][0], line[i][1]);
    const U = new Float64Array(n).fill(Infinity), L = new Float64Array(n).fill(-Infinity), gm = MW.grade;
    /* (the open road) how far it may stand off a control d m along from it: a parabola of radius R at the control, run into
       the most grade where its slope reaches it. The envelope was a V at the most grade, and the last hold put the V back
       after the rounding: under a bridge the road turned from -4 to +4 per cent in ten metres, and a driver at 120 km/h
       slowed to 55 for the dip */
    const env = (d        , R        )         => { const a = abs(d), k = gm * R; return a < k ? a * a / (2 * R) : gm * a - gm * gm * R / 2; };
    for (const c of ups) for (let i = 0; i < n; i++) { const v = c.z + env(s[i] - c.s, MW.vc.sag); if (v < U[i]) U[i] = v; }
    for (const c of downs) for (let i = 0; i < n; i++) { const v = c.z - env(s[i] - c.s, MW.vc.crest); if (v > L[i]) L[i] = v; }
    const hold = (z              ) => { for (let i = 0; i < n; i++) { const lo = L[i], hi = U[i]; z[i] = lo > hi ? (lo + hi) / 2 : clamp(z[i], lo, hi); } };
    let z = gauss(g, MW.smooth, ds);
    hold(z); gradeLimit(z, gm, ds);
    z = gauss(z, MW.round, ds);
    hold(z); gradeLimit(z, gm, ds);
    let cut = 0, fill = 0, gmax = 0;
    for (let i = 0; i < n; i++) { const d = z[i] - g[i]; if (d > fill) fill = d; if (-d > cut) cut = -d; if (i) gmax = Math.max(gmax, abs(z[i] - z[i - 1]) / ds); }
    return { z, g, cut, fill, gmax };
  }

  /* ---- what it meets ------------------------------------------------------------------------------------------------- */

  /* where the polyline P (world [[x, y]...]) crosses the line: each crossing's station on the line, its place, the way the
     two run there */
  function crossingsOf(line            , s              , P            )        {
    const out        = [];
    for (let k = 0; k + 1 < P.length; k++) {
      const a = P[k], b = P[k + 1];
      const x0 = Math.min(a[0], b[0]) - 1, x1 = Math.max(a[0], b[0]) + 1, y0 = Math.min(a[1], b[1]) - 1, y1 = Math.max(a[1], b[1]) + 1;
      for (let i = 0; i + 1 < line.length; i++) {
        const c = line[i], d = line[i + 1];
        if (Math.max(c[0], d[0]) < x0 || Math.min(c[0], d[0]) > x1 || Math.max(c[1], d[1]) < y0 || Math.min(c[1], d[1]) > y1) continue;
        const rx = b[0] - a[0], ry = b[1] - a[1], qx = d[0] - c[0], qy = d[1] - c[1], den = rx * qy - ry * qx;
        if (abs(den) < 1e-12) continue;
        const t = ((c[0] - a[0]) * qy - (c[1] - a[1]) * qx) / den, u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / den;
        if (t < 0 || t > 1 || u < 0 || u > 1) continue;
        const lr = hypot(rx, ry) || 1, lq = hypot(qx, qy) || 1;
        out.push({ s: s[i] + u * (s[i + 1] - s[i]), x: a[0] + rx * t, y: a[1] + ry * t, ang: Math.acos(clamp(abs((rx * qx + ry * qy) / (lr * lq)), 0, 1)),
          ux: rx / lr, uy: ry / lr });
      }
    }
    return out;
  }

  /* ---- the motorway of a world ------------------------------------------------------------------------------------- */

  const MOTORWAYS = new WeakMap();
  W.motorwayOf = function (map     )      {
    if (!MW.on || !map) return null;
    let M = MOTORWAYS.get(map);
    if (M !== undefined) return M;
    M = make(map);
    MOTORWAYS.set(map, M);
    return M;
  };
  function make(map     )      {
    const t0 = Date.now();
    const caps = map.towns.filter((t     ) => t.capital === 0 || t.capital === 1).sort((a     , b     ) => a.x - b.x);
    if (caps.length < 2) return null;
    const west = caps[0], east = caps[caps.length - 1], R = map.cell, gw = map.gw, gh = map.gh;
    const seed = (map.seed >>> 0) || 1;
    const sq = squareCosts(map);
    const bw = bypassOf(map, west, east, sq, seed), be = bypassOf(map, east, west, sq, seed);
    const cellOf = (x        , y        ) => clamp(Math.floor(y / R), 0, gh - 1) * gw + clamp(Math.floor(x / R), 0, gw - 1);
    const vias = [cellOf(R / 2, bw[1]), cellOf(bw[0], bw[1]), cellOf(be[0], be[1]), cellOf(map.w - R / 2, be[1])];
    let cells           = [];
    for (let k = 0; k + 1 < vias.length; k++) {
      const leg = search(map, vias[k], vias[k + 1], sq);
      if (!leg) return null;
      cells = cells.concat(k ? leg.slice(1) : leg);
    }
    const P = cells.map((c) => [(c % gw) * R + R / 2, ((c / gw) | 0) * R + R / 2]);
    /* the route out to the world's edges, so the motorway runs off it as it would run on */
    P[0] = [0, P[0][1]]; P[P.length - 1] = [map.w, P[P.length - 1][1]];
    const A = alignment(douglas(P, R * 0.9));
    /* where the turning points left no room for an arc of the least radius, the line is eased (relax) */
    const rx = relax(A.line, 1 / (A.Rmin * 1.1));
    const line = rx.line, n = line.length, s = new Float64Array(n);
    A.kappa = rx.kappa; A.relaxed = rx.passes; A.moved = rx.moved;
    for (let i = 1; i < n; i++) s[i] = s[i - 1] + hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
    /* the roads that cross it (the world's network, each stretch once) and the rivers */
    const N = W.roadNet ? W.roadNet(map) : null, crossings        = [];
    if (N) N.ways.forEach((w     , wi        ) => {
      for (const c of crossingsOf(line, s, w.line)) {
        c.way = wi; c.cls = w.cls; c.width = w.width;
        c.kind = w.cls === 'track' || c.ang < MW.skew ? 'cut' : 'over';
        crossings.push(c);
      }
    });
    crossings.sort((a, b) => a.s - b.s);
    /* a way that crosses twice within a bridge's length is bridged once */
    for (let i = 1; i < crossings.length; i++) if (crossings[i].kind === 'over' && crossings[i - 1].kind === 'over' && crossings[i].s - crossings[i - 1].s < 90) crossings[i].kind = 'cut';
    const rivers        = [];
    for (const rv of map.rivers || []) {
      for (const c of crossingsOf(line, s, course(rv))) { c.river = rv.id; c.width = rv.width; c.name = rv.name; rivers.push(c); }
    }
    /* the levels: under each bridged road by the headroom and the deck, over each river's banks */
    const sec = section(MW), ups        = [], downs        = [];
    for (const c of crossings) if (c.kind === 'over') ups.push({ s: c.s, z: map.hAt(c.x, c.y) + MW.lift - MW.headroom - MW.deck });
    for (const r of rivers) {
      const ux = r.ux, uy = r.uy, half = r.width / 2 + 12;
      void ux; void uy;
      const at = (d        ) => { const p = pointAt(line, s, r.s + d); return map.hAt(p[0], p[1]); };
      r.bank = Math.max(at(-half), at(half));
      downs.push({ s: r.s, z: r.bank + 0.4 });
    }
    const Lv = levels(map, line, s, ups, downs);
    /* the banking at each point: the curvature eased over the run-in (the length of the transition: 2 s at the design
       speed, EST), S = V^2 / (282.8 R) towards the outside, up to e */
    const kap = gauss(Float64Array.from(A.kappa), 33.3 * 2 / 2, MW.ds), e = new Float64Array(n);
    for (let i = 0; i < n; i++) { const k = kap[i]; e[i] = Math.sign(k) * Math.min(MW.e, MW.speed * MW.speed * abs(k) / 282.8); }
    /* junctions: each city's road across it nearest its middle, then each town's within reach, apart */
    const junctions        = [];
    const placeJ = (t     , reach        ) => {
      let best      = null;
      for (const c of crossings) {
        if (c.kind !== 'over') continue;
        const d = hypot(c.x - t.x, c.y - t.y);
        if (d > reach) continue;
        if (junctions.some((j     ) => abs(j.s - c.s) < MW.junctionApart)) continue;
        if (c.s < 400 || c.s > s[n - 1] - 400) continue;
        const sc = d - (c.cls === 'highway' ? 600 : 0);
        if (!best || sc < best.sc) best = { c, sc };
      }
      if (best) { best.c.kind = 'junction'; best.c.place = t.name; junctions.push({ s: best.c.s, x: best.c.x, y: best.c.y, place: t.name, crossing: best.c }); }
    };
    for (const t of caps) placeJ(t, t.radius + MW.bypass + 1800);
    for (const t of map.towns.filter((t     ) => t.size >= 2 && t.capital == null).sort((a     , b     ) => b.size - a.size || a.id - b.id)) {
      const q = nearest(line, t.x, t.y);
      if (q && q.d < MW.townReach) placeJ(t, MW.townReach + 600);
    }
    junctions.sort((a, b) => a.s - b.s);
    let lo = Infinity; for (let i = 1; i + 1 < n; i++) { const k = abs(A.kappa[i]); if (k > 1e-9) lo = Math.min(lo, 1 / k); }
    const M = { line, s, z: Lv.z, g: Lv.g, e, kappa: kap, crossings, rivers, junctions, curves: A.curves, length: s[n - 1],
      section: sec, Rmin: A.Rmin, west: west.name, east: east.name,
      stats: { ms: Date.now() - t0, points: n, km: +(s[n - 1] / 1000).toFixed(2), curves: A.curves.length, Rleast: Math.round(lo), short: A.short,
        merged: A.merged, relaxed: A.relaxed, moved: Math.round(A.moved), cut: +Lv.cut.toFixed(1), fill: +Lv.fill.toFixed(1), grade: +Lv.gmax.toFixed(4),
        bridges: crossings.filter((c) => c.kind !== 'cut').length, cuts: crossings.filter((c) => c.kind === 'cut').length,
        rivers: rivers.length, junctions: junctions.length } };
    MW.stats = M.stats;
    return M;
  }
  /* the point at station q of a line laid out with stations s */
  function pointAt(line            , s              , q        )           {
    const n = s.length; if (q <= 0) return line[0]; if (q >= s[n - 1]) return line[n - 1];
    let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (s[m] <= q) lo = m; else hi = m; }
    const f = (q - s[lo]) / ((s[hi] - s[lo]) || 1);
    return [line[lo][0] + (line[hi][0] - line[lo][0]) * f, line[lo][1] + (line[hi][1] - line[lo][1]) * f];
  }
  /* the nearest point of the line to (x, y): its station, its distance, its offset to the left of the way (+) */
  function nearest(line            , x        , y        )      {
    let best      = null;
    for (let i = 0; i + 1 < line.length; i++) {
      const a = line[i], b = line[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1;
      const t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / l2, 0, 1), px = a[0] + dx * t, py = a[1] + dy * t, d = hypot(x - px, y - py);
      if (!best || d < best.d) { const l = sqrt(l2), ux = dx / l, uy = dy / l; best = { i, t, d, x: px, y: py, ux, uy, off: (x - px) * uy - (y - py) * ux }; }
    }
    return best;
  }
  MW.pointAt = pointAt; MW.nearest = nearest;
  /* the level at station q (world metres), its banking and curvature */
  function atStation(arr              , s              , q        )         {
    const n = s.length; if (q <= 0) return arr[0]; if (q >= s[n - 1]) return arr[n - 1];
    let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (s[m] <= q) lo = m; else hi = m; }
    const f = (q - s[lo]) / ((s[hi] - s[lo]) || 1);
    return arr[lo] + (arr[hi] - arr[lo]) * f;
  }
  MW.atStation = atStation;

  /* ---- the window ---------------------------------------------------------------------------------------------------

     What a window of the world lays of the motorway (W.localeFor, after it has laid everything else):

     THE ROAD       each stretch of the line that crosses the window and a hundred metres round it, as one road of the
                    battle's: its points, its paved width, and at every point its level, its station and its banking, its
                    cross-section and its surface (the battle's road beds lay its formation and its slopes, battlefield.js;
                    the drawing paints its lanes, gl-core.js).
     ITS BRIDGES    over each river, where the window's river course crosses it: a deck as wide as its paving, long
                    enough to span the water at the crossing's angle, at the motorway's own level there.
     WHAT CROSSES   every road of the window that crosses it, by what the world made of the crossing: a track (or a road
                    at too sharp an angle) stops at the top of the slope each side; a road is cut into its approach, the
                    span over the cutting and the approach beyond. The span is a deck (decks.ts): as long as the cutting
                    is wide where the road crosses it (the formation and the slopes at 1 in 2 from it, over the sine of
                    the angle), its ends at the ground's level there, raised as a whole if that leaves less than the
                    headroom over the carriageway. Its road is still a road of the battle's (a driver's route crosses
                    on it); the beds and the ground's drawing leave it alone.
     JUNCTIONS      the four slip roads of a diamond: on the left carriageway (traffic keeps left: the carriageway to the
                    left of the line carries the traffic that runs along it) the off slip leaves MW.slip.len before the
                    bridge and climbs the cutting's side to the road beyond the bridge's end, the on slip comes down from
                    there to join it after; the right carriageway's the same the other way. Each slip's level eases
                    from the motorway's to the road's.
     ITS GROUND     no house, lot or wood on the motorway's land: its formation and its slopes, and a few metres more.

   L.motorway carries what decks.ts builds in the battle: the decks, the stretches (the central reserve's barrier, the
   lighting and the signs are laid along them). */
  function cumOf(P            )           { const c = [0]; for (let i = 1; i < P.length; i++) c.push(c[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return c; }
  function pointOn(P            , c          , t        )           {
    if (t <= 0) return P[0].slice(); const n = P.length; if (t >= c[n - 1]) return P[n - 1].slice();
    let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= t) lo = m; else hi = m; }
    const f = (t - c[lo]) / ((c[hi] - c[lo]) || 1);
    return [P[lo][0] + (P[hi][0] - P[lo][0]) * f, P[lo][1] + (P[hi][1] - P[lo][1]) * f];
  }
  function sliceOf(P            , c          , t0        , t1        )             {
    const out = [pointOn(P, c, t0)];
    for (let i = 0; i < P.length; i++) if (c[i] > t0 + 0.05 && c[i] < t1 - 0.05) out.push(P[i].slice());
    out.push(pointOn(P, c, t1));
    return out;
  }
  const smoothstep = (u        ) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  /* the window's road record of a list of window points, with what the battle's road carries over */
  function rec(base     , pts            , extra      )      {
    const r      = { points: pts.map((p) => ({ x: +p[0].toFixed(2), y: +p[1].toFixed(2) })), width: base.width };
    for (const k of ['track', 'pave', 'kerb', 'surface']) if (base[k] != null) r[k] = base[k];
    if (base.extra || extra) r.extra = Object.assign({}, base.extra || {}, extra || {});
    return r;
  }
  const baseLocale = W.localeFor;
  W.localeFor = function (war     , e     , opts     ) {
    const L = baseLocale.apply(this, arguments       );
    if (MW.on && L && L.datum != null) layWindow(war, L, opts || {});
    return L;
  };
  function layWindow(war     , L     , opts     )       {
    const map = W.mapOf(war), M0 = W.motorwayOf(map);
    if (!M0) return;
    if (opts.year != null && opts.year < MW.from) return;
    /* (The ring 7.89) every motorway of the world the window holds, one after the other into the one L.motorway: the one
       across the world, then each city's ring (ring.ts). Each stretch keeps which it is (st.mw), and is laid by its own
       line, levels and banking; the battle sees one motorway of several stretches, as it saw one of one. */
    const all = motorwaysOf(map);
    for (let mw = 0; mw < all.length; mw++) layOne(L, map, all, mw);
  }
  /* (Into the hill) each point of motorway M bored (1) or open (0) for window L: bored where its level lies more than
     MW.tunnel.depth under the country (the window's fine country where it reaches, the world's elsewhere), and the open
     gaps between two bores shorter than MW.tunnel.join bored too. A ring's seam is not joined across. */
  function boreOf(M     , map     , L     )             {
    const n = M.line.length, out = new Uint8Array(n), T = MW.tunnel;
    if (!T || !(T.depth > 0)) return out;
    const FW = map.landform && W.landformFine ? W.landformFine(map.landform, L.x0, L.y0, L.size) : null, base = map.base || 0;
    const inFine = (x        , y        ) => !!FW && x > FW.ox + 2 * FW.cell && y > FW.oy + 2 * FW.cell && x < FW.ox + (FW.gw - 2) * FW.cell && y < FW.oy + (FW.gh - 2) * FW.cell;
    for (let i = 0; i < n; i++) {
      const p = M.line[i], g = inFine(p[0], p[1]) ? FW.hAt(p[0], p[1]) - base : M.g[i];
      if (g - M.z[i] > T.depth) out[i] = 1;
    }
    const gap = Math.max(0, Math.round(T.join / MW.ds));
    for (let i = 0; i < n;) {
      if (out[i] === 1) { i++; continue; }
      let j = i; while (j < n && out[j] === 0) j++;
      if (i > 0 && j < n && j - i <= gap) out.fill(1, i, j);
      i = j;
    }
    return out;
  }
  W.motorwayBore = boreOf;
  function motorwaysOf(map     )        { const M = W.motorwayOf(map); return M ? [M].concat(W.ringsOf ? W.ringsOf(map) : []) : []; }
  W.motorwaysOf = motorwaysOf;
  function layOne(L     , map     , all       , mw        )       {
    const M = all[mw];
    const x0 = L.x0, y0 = L.y0, SZ = L.size, dz = L.datum, R = 100, sec = M.section, n = M.line.length;
    const inBox = (p          ) => p[0] >= x0 - R && p[1] >= y0 - R && p[0] <= x0 + SZ + R && p[1] <= y0 + SZ + R;
    /* (Into the hill) which of its points are bored (MW.tunnel): nothing of a bore is laid in the battle, and the country
       over it is the country */
    const bore = boreOf(M, map, L);
    /* (how much of it the window holds in a bore, km, for whoever measures it) */
    let nb = 0; for (let i = 0; i < n; i++) if (bore[i] === 1 && inBox(M.line[i])) nb++;
    if (nb) L.motorwayBored = +((L.motorwayBored || 0) + nb * MW.ds / 1000).toFixed(2);
    /* the stretches in the window: runs of the line's open points, each from the point before it came in to the point
       after it left (not into a bore: its portal is its end) */
    const runs        = [];
    let i0 = -1;
    for (let i = 0; i <= n; i++) {
      const ins = i < n && bore[i] === 0 && inBox(M.line[i]);
      if (ins && i0 < 0) i0 = i > 0 && bore[i - 1] === 0 ? i - 1 : i;
      if (!ins && i0 >= 0) { const i1 = i < n && bore[i] === 0 ? i : i - 1; if (i1 > i0) runs.push([i0, i1]); i0 = -1; }
    }
    if (!runs.length) return;
    const MWL      = L.motorway = L.motorway || { decks: [], stretches: [], slips: [], bridges: [], junctions: [], section: sec, lanes: MW.lanes, datum: dz,
      stats: { km: 0, decks: 0, slips: 0, cut: 0, removed: { houses: 0, lots: 0, groves: 0 } } };
    /* the roads laid before it: the window's own, as any motorway laid before it cut them (not that motorway's stretches) */
    const laid = new Set(MWL.stretches.map((st     ) => st.road));
    const roadsBefore = laid.size ? L.roads.filter((r     ) => !laid.has(r)) : L.roads.slice();
    const own        = [], myJ        = [];
    for (const [a, b] of runs) {
      const pts             = [], zs           = [], ss           = [], es           = [], lands           = [];
      let earth = 0;
      for (let i = a; i <= b; i++) {
        pts.push([M.line[i][0] - x0, M.line[i][1] - y0]); zs.push(+(M.z[i] - dz).toFixed(3)); ss.push(+M.s[i].toFixed(2)); es.push(+M.e[i].toFixed(4));
        earth = Math.max(earth, abs(M.z[i] - M.g[i]));
        /* its land each side at each point: the formation, its slopes at 1 in 2 and room for the fence (nothing of the
           country's is laid on it: no hedge, no tree, no house) */
        lands.push(+(sec.formation + 2 * abs(M.z[i] - M.g[i]) + 2).toFixed(1));
      }
      const extra = { cls: 'motorway', lanes: MW.lanes, sec, zs, ss, es, form: sec.formation, earth: +earth.toFixed(1), lands };
      const r = rec({ width: 2 * sec.paved, surface: 'concrete' }, pts, extra);
      L.roads.push(r);
      const st      = { i0: a, i1: b, points: pts, zs, ss, es, road: r, mw };
      /* (The ring 7.89) a ring the window holds whole is a loop: its last point its first, its length its stations' end */
      if (M.loop && a === 0 && b === n - 1) st.loop = +M.length.toFixed(2);
      MWL.stretches.push(st); own.push(st);
      MWL.stats.km += (M.s[b] - M.s[a]) / 1000;
    }
    /* where a window point lies on the motorway: its stretch, station, offset (left +), level there (battle metres) */
    const where = (x        , y        )      => {
      let best      = null;
      for (const st of MWL.stretches) {
        const q = nearest(st.points, x, y);
        if (q && (!best || q.d < best.d)) { const s = st.ss[q.i] + q.t * (st.ss[q.i + 1] - st.ss[q.i]); best = { ...q, s, st }; }
      }
      if (best) { const Mb = all[best.st.mw] || M; best.z = atStation(Mb.z, Mb.s, best.s) - dz; best.M = Mb; }
      return best;
    };
    MWL.where = where;
    /* the land the motorway takes at a station: its formation, its slopes at 1 in 2 and room for the fence */
    const landAt = (s        , Mx      ) => { const A = Mx || M; return sec.formation + 2 * abs(atStation(A.z, A.s, s) - atStation(A.g, A.s, s)) + 4; };

    /* ITS BRIDGES over the rivers */
    for (const rv of L.rivers || []) {
      for (const st of own) for (const c of crossingsOf(st.points, Float64Array.from(st.ss), rv.points)) {
        const sn = Math.sin(c.ang), mid = atStation(M.z, M.s, c.s) - dz, grade = (atStation(M.z, M.s, c.s + 5) - atStation(M.z, M.s, c.s - 5)) / 10;
        const q = nearest(st.points, c.x, c.y), ang = Math.atan2(q.uy, q.ux);
        const b = { x: +c.x.toFixed(1), y: +c.y.toFixed(1), angle: +ang.toFixed(3), width: +(2 * sec.paved + 1).toFixed(1),
          length: Math.round(rv.width / Math.max(0.5, sn)) + 14, up: true, rail: false, motorway: true, deck: +mid.toFixed(3), deckG: +grade.toFixed(5) };
        rv.bridges.push(b); MWL.bridges.push(b);
      }
    }
    if (L.bridges) L.bridges = L.rivers.flatMap((rv     ) => rv.bridges);

    /* WHAT CROSSES: each of the window's other roads, cut where the motorway's land is */
    const kindAt = (wx        , wy        )      => {
      let best      = null;
      for (const c of M.crossings) { const d = hypot(c.x - wx, c.y - wy); if (d < 40 && (!best || d < best.d)) best = { c, d }; }
      return best ? best.c : null;
    };
    const out        = [];
    let deckId = MWL.decks.length;
    for (const r of roadsBefore) {
      const P             = r.points.map((p     ) => [p.x, p.y]);
      if (P.length < 2) { out.push(r); continue; }
      const cum = cumOf(P), cuts        = [];
      for (const st of own) for (const c of crossingsOf(P, Float64Array.from(cum), st.points)) {
        /* (crossingsOf runs along P: c.s is the arc length on this road; its way across the motorway's) */
        const m = where(c.x, c.y); if (!m) continue;
        const w = kindAt(c.x + x0, c.y + y0), kind = r.track || !w ? 'cut' : w.kind;
        const sn = Math.max(0.35, Math.sin(c.ang)), depth = Math.max(0, atStation(M.g, M.s, m.s) - atStation(M.z, M.s, m.s));
        cuts.push({ t: c.s, x: c.x, y: c.y, sn, m, kind, w, depth, ux: c.ux, uy: c.uy });
      }
      if (!cuts.length) { out.push(r); continue; }
      cuts.sort((p, q) => p.t - q.t);
      let from = 0;
      for (const k of cuts) {
        if (k.kind === 'cut') {
          const h = landAt(k.m.s) / k.sn;
          if (k.t - h - from > 2) out.push(rec(r, sliceOf(P, cum, from, k.t - h)));
          from = k.t + h; MWL.stats.cut++;
          continue;
        }
        /* a bridge: its span the cutting's width along the road, its ends at the ground there */
        const h = (sec.formation + 2 * k.depth + 2) / k.sn;
        const A = pointOn(P, cum, k.t - h), B = pointOn(P, cum, k.t + h);
        const gA = map.hAt(A[0] + x0, A[1] + y0) - dz, gB = map.hAt(B[0] + x0, B[1] + y0) - dz;
        let top0 = gA, top1 = gB;
        /* the headroom: over the paving, at the deck's lower end of it, the carriageway at its highest (banking) */
        const hp = sec.paved / k.sn, zc = k.m.z + abs(atStation(M.e, M.s, k.m.s)) * sec.paved + 0.05;
        const topAt = (t        ) => top0 + (top1 - top0) * (t - (k.t - h)) / (2 * h);
        const under = Math.min(topAt(k.t - hp), topAt(k.t + hp)) - MW.deck;
        const short = zc + MW.headroom - under;
        if (short > 0) { top0 += short; top1 += short; }
        const id = 'd' + (deckId++);
        const d = { id, x: +k.x.toFixed(2), y: +k.y.toFixed(2), ax: +A[0].toFixed(2), ay: +A[1].toFixed(2), bx: +B[0].toFixed(2), by: +B[1].toFixed(2),
          width: +(r.width + 2 * MW.parapet).toFixed(2), road: r.width, top0: +top0.toFixed(3), top1: +top1.toFixed(3), depth: MW.deck,
          zMw: +k.m.z.toFixed(3), sMw: +k.m.s.toFixed(1), skew: +k.sn.toFixed(3), raised: +Math.max(0, short).toFixed(2), junction: k.kind === 'junction',
          place: k.w && k.w.place || null, mux: k.m.ux, muy: k.m.uy };
        MWL.decks.push(d); MWL.stats.decks++;
        if (k.t - h - from > 1) out.push(rec(r, sliceOf(P, cum, from, k.t - h)));
        out.push(rec(r, [A, [k.x, k.y], B], { deck: id }));
        from = k.t + h;
        if (k.kind === 'junction') { const J = { deck: d, k, P, cum }; MWL.junctions.push(J); myJ.push(J); }
      }
      if (cum[cum.length - 1] - from > 2) out.push(rec(r, sliceOf(P, cum, from, cum[cum.length - 1])));
    }
    /* the motorway's own stretches were laid after roadsBefore was taken; keep them, and the other roads as cut */
    const mine = new Set(MWL.stretches.map((st     ) => st.road));
    L.roads = out.concat(L.roads.filter((r     ) => mine.has(r)));

    /* JUNCTIONS: the diamond's four slips */
    for (const J of myJ) layDiamond(J, M, MWL, L, map, x0, y0, dz, sec);

    /* ITS GROUND: nothing of the town or the woods on its land */
    const onLand = (x        , y        , pad        ) => {
      const m = where(x, y); if (!m) return false;
      if (m.d < landAt(m.s, m.M) + pad) return true;
      for (const sl of MWL.slips) { const q = nearest(sl.points, x, y); if (q && q.d < MW.slip.w / 2 + 6 + pad) return true; }
      return false;
    };
    const keep = (list       , test                     , key        ) => { if (!list) return list; const k = list.filter((o     ) => !test(o)); MWL.stats.removed[key] += list.length - k.length; return k; };
    if (L.houses) L.houses = keep(L.houses, (h     ) => onLand(h.x, h.y, Math.max(h.w || 0, h.d || 0) / 2 + 2), 'houses');
    if (L.lots) L.lots = keep(L.lots, (o     ) => onLand(o.x != null ? o.x : (o.x0 + o.x1) / 2, o.y != null ? o.y : (o.y0 + o.y1) / 2, 6), 'lots');
    if (L.groves) L.groves = keep(L.groves, (g     ) => onLand(g.x, g.y, -(g.r || 0) * 0.3), 'groves');
    MWL.stats.km = +MWL.stats.km.toFixed(2);
    MWL.land = landAt;
  }

  /* The diamond: for each carriageway its off slip, from MW.slip.len before the bridge to the road beyond the bridge's end
     on its own side, and its on slip, from there to MW.slip.len after; each a road of one way whose points run the way
     its traffic goes, its level eased from the motorway's at its nose to the road's at its end. */
  /* The level across the motorway at offset o (left +) from its line, its banking e there: the road beds' own rule
     (battlefield.js designCross): each carriageway falling from the reserve's edge at its camber, one plane on a bend. */
  function crossAt(sec     , o        , e        )         {
    const oo = clamp(o, -sec.paved, sec.paved), ao = abs(oo), crown = -MW.camber * (ao > sec.reserve ? ao - sec.reserve : 0), ae = abs(e);
    const w = ae <= 0.02 ? 0 : ae >= 0.03 ? 1 : ((ae - 0.02) / 0.01) * ((ae - 0.02) / 0.01) * (3 - 2 * (ae - 0.02) / 0.01);
    return (1 - w) * crown + w * e * oo;
  }
  function layDiamond(J     , M     , MWL     , L     , map     , x0        , y0        , dz        , sec     )       {
    const d = J.deck, k = J.k, Ls = MW.slip.len, w = MW.slip.w, o0 = sec.paved - w / 2;
    /* the road's two ends beyond the bridge: each on the side of the motorway it lies */
    const ends = [[d.ax, d.ay], [d.bx, d.by]].map((p) => {
      const ux = p[0] - d.x, uy = p[1] - d.y, l = hypot(ux, uy) || 1;
      const q = [p[0] + ux / l * 14, p[1] + uy / l * 14];
      const m = MWL.where(q[0], q[1]);
      return { p: q, side: m.off >= 0 ? 1 : -1, m, g: map.hAt(q[0] + x0, q[1] + y0) - dz };
    });
    const st = k.m.st, sc = k.m.s, SS = Float64Array.from(st.ss);
    const frame = (s        , o        ) => {
      const P = pointAt(st.points, SS, s), Q = pointAt(st.points, SS, s + 1);
      const ux = Q[0] - P[0], uy = Q[1] - P[1], l = hypot(ux, uy) || 1;
      return [P[0] + o * uy / l, P[1] - o * ux / l];
    };
    for (const end of ends) {
      const side = end.side, se = end.m.s, oe = end.m.off;
      /* the left carriageway's traffic runs with the stations (+1), the right's against them */
      const run = side > 0 ? 1 : -1;
      for (const off of [true, false]) {
        /* off: from the nose (upstream of the bridge) to the road's end; on: from the road's end to the nose downstream */
        const sNose = sc - run * (off ? Ls : -Ls);
        if (sNose < st.ss[0] || sNose > st.ss[st.ss.length - 1]) continue;
        const N = Math.max(4, Math.ceil(abs(se - sNose) / 10)), pts             = [], zs           = [];
        /* (its nose at the carriageway's own surface where it leaves it, camber and banking and all: at the line's level it
           stood 0.3 m proud of the slow lane, and a car there met a hump at 120 km/h) */
        const zNose = atStation(M.z, M.s, sNose) - dz + crossAt(sec, side * o0, atStation(M.e, M.s, sNose));
        for (let i = 0; i <= N; i++) {
          const u = i / N, s = sNose + (se - sNose) * u, f = smoothstep(u);
          const o = side * o0 + (oe - side * o0) * f;
          pts.push(frame(s, o)); zs.push(+(zNose + (end.g - zNose) * smoothstep(u * 1.15 - 0.15)).toFixed(3));
        }
        if (!off) { pts.reverse(); zs.reverse(); }
        const r = rec({ width: w, surface: 'asphalt' }, pts, { slip: off ? 'off' : 'on', oneway: true, zs, form: w / 2 + 1.5, lanes: 1, junction: d.id,
          lands: pts.map(() => w / 2 + 6) });
        L.roads.push(r); MWL.slips.push({ points: pts, zs, off, side, deck: d.id, road: r }); MWL.stats.slips++;
      }
    }
  }
  MW.parapet = MW.parapet || 1.2;
  /* (The ring 7.89) the motorway's own design, for the world's other motorways to be made by it (ring.ts) */
  MW.kit = { squareCosts, douglas, alignment, relax, gauss, levels, crossingsOf, course, section, pointAt, nearest, atStation };

  void LAYOUTS; void DM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

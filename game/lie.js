/* GENERATED from src/lie.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Lie of the land: the ground at the scale of a man, from what made it.

   A battle map's relief was broad and gentle (a dozen rises and hollows twenty metres across, battlefield.js) with the
   small ground scattered over it by chance: hollows, hummocks and lines of dips laid at random angles in random places.
   Between a hill and a blade of grass there was nothing that anything had made. Real country is shaped at a man's scale
   by what was done to it and by where its water goes, and that is the ground an infantryman lives by: a ditch is cover
   from fire and from view, a bank is a firing position, a furrow hides a man lying down.

   So the small ground is laid from its causes, into the one ground the battle has (heightAt, groundHit, the sight
   workers' copy, the drawing; nothing here keeps a second ground):

     THE DRAINS     a made road is drained: a verge and a ditch beside it, in the road's own bed (battlefield.js,
                    S.roadBeds.drain). Its water runs where the road's runs.
     THE FALL       water runs downhill: the country's broad shape on a 4 m grid, its hollows filled to their spill
                    (priority flood), each cell's water handed to its lowest neighbour (D8) and summed downhill (its
                    catchment). Where a road's ditch has a low point, or a field's ditch its lowest end, the water is
                    led away down the fall in a ditch of its own until it meets another ditch, a river, a pond in a
                    hollow or the map's edge; and where the country's catchment is great enough for its wetness that
                    the ground would lie wet, a drain is dug down the line the water takes. Ditches meet.
     FIELD EDGES    a field's edge is a bank, a ditch or both, by the country.
     FURROWS        ploughland has furrows along its working direction, by the crop and the date.

   Each is real height in the battle's ground, so a man in a ditch is lower, hidden and covered by what the battle
   already works out, and men's routes and firing positions use it by the rules they already have. The cover search
   (ai-section.js) is offered the bottom of each ditch here every 2.5 m, as it is offered trench steps and windows: a
   road's, and a drain's (one of a drain's dips is too shallow alone for its hollow test).

   S.lieModel.on false: nothing here runs (the road beds' drains have their own switch, S.roadBeds.drain.on). */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const RC = 8;
  /* (Room to set up) the grid the meeting ditches are found through (layLand), metres a cell */
  const PAIR_CELL = 64;

  const LIE      = S.lieModel = {
    on: true,
    ditchPoint: { every: 2.5, under: 0.4 },   // a road ditch's bottom offered to the cover search every 2.5 m, where it is dug 0.4 m or more
    /* THE FALL (below) */
    fall: {
      cell: 4,                 // m: the country's broad shape on this grid
      eps: 1e-4,               // m a cell: the least fall the fill gives a flat, so every cell's water goes somewhere
      pond: 0.25,              // m: a hollow filled deeper than this holds standing water; a drain ends in it
      sag: 20,                 // m: a road's low point is the lowest of its centre line within this either way...
      sagBy: 0.05,             // ...and the road climbs this much out of it both ways, within `sagOut`
      sagOut: 60,
      head: 6000,              // m^2 over the country's wetness: the catchment past which ground lies wet enough to want a drain
      steep: 0.01,             // ...where the ground falls at least this (on a flat a drain is a field's or a road's, not the land's)
      longest: 320,            // m: a traced drain is given up past this
      flatRun: 16,             // m: where the ground stops falling, a drain is carried this far on and its water soaks away
      grip: 8,                 // m: a road's low point is let out by a grip cut square off it this far, then down the fall
      falls: 0.01,             // m a cell: what counts as the ground falling
      smooth: 2,               // cells either side averaged off the grid's zigzag
    },
    /* a ditch dug as relief: a line of the relief's own dips, r 1.9 m and half that apart. A dip is h (1 - q)^2, q its
       distance over r squared; along the line a point has its own dip and those 0.95 m and 1.9 m off, so the line's
       depth is h (1 + 2 x 0.5625) = 2.125 h at a dip and h (2 x 0.879 + 2 x 0.191) = 2.141 h between: within 0.8 per
       cent, a trough and not a string of beads (the old lines' dips were 1.9 m apart: 1.0 to 1.125, beaded). Its top
       some 3 m across. */
    ditch: { r: 1.9, every: 0.95, sum: 2.133, depth: 0.5, wet: 0.5, more: 0.15, most: 1.3, clearWall: 1.5, clearThing: 0.4 },
    /* FIELD EDGES (below) */
    edge: { wetFrom: 0.25, sidesFrom: 0.5, inset: 2.9, bulk: 1.2, offBank: 1.7, meet: 3 },
    /* FURROWS (below) */
    furrow: {
      land: 20,                // m: a land, the strip a plough works up and back, with a dead furrow between lands (EST 15-25 m)
      dead: 0.22, deadW: 0.45, // m: a dead furrow's depth and half-width (EST)
      crown: 0.08,             // m: a land's middle over its edges, its furrows turned in toward it (EST)
      ridge: 0.8, ridgeAmp: 0.1,   // roots: ridges 0.8 m apart, 0.2 m crest to furrow (EST: potato ridges 75-90 cm, 20-25 cm)
      headland: 8,             // m at each end, where the plough turned: worked across, no lands
      side: 1.5,               // m: the furrows ease out to the field's sides
      step: 0.25,              // m: a line across a ploughed field is walked this often against the furrowed ground
      crops: [['wheat', 0.5], ['spring', 0.3], ['roots', 0.12], ['fallow', 0.08]],
    },
    stats: { roadPoints: 0, sags: 0, drains: 0, heads: 0, ponds: 0, edges: 0, features: 0, metres: 0, lifted: 0, resealMs: 0, moved: 0 },
  };
  /* the relief that makes the country's broad shape, for the fall: every feature with no `micro`, and these */
  const BROAD                         = { balka: 1, gully: 1, lane: 1, embankment: 1 };

  /* ---- the road ditches as places to go to ground -------------------------------------------------------------- */
  /* Along each drained run, both sides, the middle of the ditch's bottom (battlefield.js drainMix: d1 to d2 out from the
     carriageway's edge), kept where the ground there is under the carriageway's edge by `under` (a frontage culverted, a
     road on a bank, a junction's mouth: no ditch there). Worked out once for the bed they are in, by 8 m cell. */
  const PTS = new WeakMap          ();
  function ditchPoints(sim     )      {
    const RB = S.roadBeds, B = sim._roadBed && sim._roadBed.dr ? sim._roadBed : null, L = sim.lie || null;
    if (!B && !(L && L.bottoms && L.bottoms.length)) return null;
    let K = PTS.get(sim);
    if (K && K.bed === B && K.lie === L) return K;
    const D = RB.drain, E = LIE.ditchPoint, w = Math.ceil(sim.map.w / RC) + 1, cells = new Map               ();
    let n = 0;
    const put = (x        , y        , kind        ) => {
      const k = Math.floor(y / RC) * w + Math.floor(x / RC);
      let l = cells.get(k);
      if (!l) cells.set(k, (l = []));
      l.push({ x, y, ditch: kind });
      n++;
    };
    /* the drains dug as relief (layLand): their bottoms as they were laid */
    if (L && L.bottoms) for (let i = 0; i + 1 < L.bottoms.length; i += 2) put(L.bottoms[i], L.bottoms[i + 1], 'dug');
    if (B) for (const r of sim.roads || []) {
      const dn = RB.drainOf(sim, r);
      if (!dn || !r.points || r.points.length < 2) continue;
      const hw = (r.width || 4) / 2, dr = dn[0], vw = dn[1], sh = RB.drainShape(vw), d1 = vw + (dr - D.vfall * vw) / sh[0], dc = d1 + sh[2] / 2;
      for (let i = 0; i + 1 < r.points.length; i++) {
        const ax = +r.points[i][0], ay = +r.points[i][1], bx = +r.points[i + 1][0], by = +r.points[i + 1][1], L = Math.hypot(bx - ax, by - ay);
        if (!(L > 0)) continue;
        const ux = (bx - ax) / L, uy = (by - ay) / L;
        for (let s = E.every / 2; s < L; s += E.every) {
          const cx = ax + ux * s, cy = ay + uy * s, top = sim.heightAt(cx - uy * hw, cy + ux * hw);
          for (const side of [-1, 1]) {
            const x = cx - uy * side * (hw + dc), y = cy + ux * side * (hw + dc);
            if (x < 1 || y < 1 || x > sim.map.w - 1 || y > sim.map.h - 1) continue;
            const edgeZ = side > 0 ? top : sim.heightAt(cx + uy * hw, cy - ux * hw);
            if (sim.heightAt(x, y) > edgeZ - E.under) continue;
            put(Math.round(x * 100) / 100, Math.round(y * 100) / 100, 'road');
          }
        }
      }
    }
    LIE.stats.roadPoints = n;
    K = { bed: B, lie: L, w, cells };
    PTS.set(sim, K);
    return K;
  }
  const basePoints = P.coverPointsNear;
  P.coverPointsNear = function (           near     , radius        )        {
    const out = basePoints ? basePoints.call(this, near, radius) : [];
    if (!LIE.on) return out;
    const K = ditchPoints(this);
    if (!K) return out;
    const r2 = radius * radius;
    for (let gy = Math.max(0, Math.floor((near.y - radius) / RC)); gy <= Math.floor((near.y + radius) / RC); gy++)
      for (let gx = Math.max(0, Math.floor((near.x - radius) / RC)); gx <= Math.min(K.w - 1, Math.floor((near.x + radius) / RC)); gx++) {
        const l = K.cells.get(gy * K.w + gx);
        if (!l) continue;
        /* a fresh spot each time, as the relief's hollows are (the search may write on what it is given) */
        for (let i = 0; i < l.length; i++) { const p = l[i], dx = p.x - near.x, dy = p.y - near.y; if (dx * dx + dy * dy <= r2) out.push({ x: p.x, y: p.y, ground: true, ditch: p.ditch }); }
      }
    return out;
  };

  /* ---- the fall -----------------------------------------------------------------------------------------------
     The country's broad shape (the relief's rises and hollows, its ravines and lanes; not the small ground on it) on a
     4 m grid. Its hollows are filled to the level their water would spill at, by the priority flood (Barnes, Lehman &
     Mulla 2014): from the map's edge and the rivers, which take any water, the lowest open cell is taken each time and
     its unvisited neighbours are raised to at least its level and a little more (eps), so a filled hollow and a flat
     both lead somewhere. Each cell then hands its water to the neighbour its fill falls to most steeply (D8), and the
     cells are summed from the highest down: a cell's catchment is its own 16 m^2 and every cell that hands to it. */
  function fallOf(sim     )      {
    const F = LIE.fall, c = F.cell, W = sim.map.w, H = sim.map.h, nx = Math.ceil(W / c) + 1, ny = Math.ceil(H / c) + 1, n = nx * ny;
    const z = new Float64Array(n);
    for (const p of sim.relief || []) {
      if (p.micro && !BROAD[p.micro]) continue;
      const r2 = p.r * p.r, i0 = Math.max(0, Math.ceil((p.x - p.r) / c)), i1 = Math.min(nx - 1, Math.floor((p.x + p.r) / c)), j0 = Math.max(0, Math.ceil((p.y - p.r) / c)), j1 = Math.min(ny - 1, Math.floor((p.y + p.r) / c));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = ((i * c - p.x) ** 2 + (j * c - p.y) ** 2) / r2; if (q < 1) z[j * nx + i] += p.h * (1 - q) ** 2; }
    }
    /* the outlets: the map's edge and the rivers' water */
    const out = new Uint8Array(n);
    for (let i = 0; i < nx; i++) { out[i] = 1; out[(ny - 1) * nx + i] = 1; }
    for (let j = 0; j < ny; j++) { out[j * nx] = 1; out[j * nx + nx - 1] = 1; }
    for (const ch of sim.channels || []) {
      const pts = ch.points; if (!pts || pts.length < 2) continue;
      const hw = (ch.width || 6) / 2 + 1;
      for (let k = 0; k + 1 < pts.length; k++) {
        const ax = pts[k][0], ay = pts[k][1], bx = pts[k + 1][0], by = pts[k + 1][1], L = Math.hypot(bx - ax, by - ay);
        for (let s = 0; s <= L; s += c / 2) { const x = ax + (bx - ax) * s / (L || 1), y = ay + (by - ay) * s / (L || 1);
          for (let j = Math.max(0, Math.floor((y - hw) / c)); j <= Math.min(ny - 1, Math.ceil((y + hw) / c)); j++) for (let i = Math.max(0, Math.floor((x - hw) / c)); i <= Math.min(nx - 1, Math.ceil((x + hw) / c)); i++) if (Math.hypot(i * c - x, j * c - y) <= hw) out[j * nx + i] = 1; }
      }
    }
    /* the priority flood: a binary heap of cells by their filled level */
    const zf = new Float64Array(n), seen = new Uint8Array(n), hk = new Float64Array(n), hv = new Int32Array(n);
    let hn = 0;
    const push = (key        , v        ) => { let i = hn++; while (i > 0) { const p = (i - 1) >> 1; if (hk[p] < key || (hk[p] === key && hv[p] < v)) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; } hk[i] = key; hv[i] = v; };
    const pop = ()         => { const v = hv[0], key = hk[--hn], last = hv[hn]; let i = 0;
      for (;;) { let m = 2 * i + 1; if (m >= hn) break; if (m + 1 < hn && (hk[m + 1] < hk[m] || (hk[m + 1] === hk[m] && hv[m + 1] < hv[m]))) m++; if (hk[m] > key || (hk[m] === key && hv[m] > last)) break; hk[i] = hk[m]; hv[i] = hv[m]; i = m; }
      hk[i] = key; hv[i] = last; return v; };
    for (let k = 0; k < n; k++) if (out[k]) { zf[k] = z[k]; seen[k] = 1; push(zf[k], k); }
    const DI = [1, -1, 0, 0, 1, 1, -1, -1], DJ = [0, 0, 1, -1, 1, -1, 1, -1], DL = [1, 1, 1, 1, Math.SQRT2, Math.SQRT2, Math.SQRT2, Math.SQRT2];
    while (hn > 0) {
      const k = pop(), i = k % nx, j = (k - i) / nx;
      for (let d = 0; d < 8; d++) { const a = i + DI[d], b = j + DJ[d]; if (a < 0 || b < 0 || a >= nx || b >= ny) continue; const m = b * nx + a; if (seen[m]) continue; seen[m] = 1;
        zf[m] = z[m] > zf[k] + F.eps ? z[m] : zf[k] + F.eps; push(zf[m], m); }
    }
    /* each cell's water to its steepest-falling neighbour; the outlets keep theirs */
    const rcv = new Int32Array(n).fill(-1);
    for (let k = 0; k < n; k++) { if (out[k]) continue; const i = k % nx, j = (k - i) / nx; let best = 0, bm = -1;
      for (let d = 0; d < 8; d++) { const a = i + DI[d], b = j + DJ[d]; if (a < 0 || b < 0 || a >= nx || b >= ny) continue; const m = b * nx + a, s = (zf[k] - zf[m]) / DL[d]; if (s > best) { best = s; bm = m; } }
      rcv[k] = bm; }
    /* the catchments, highest first */
    const order = new Int32Array(n); for (let k = 0; k < n; k++) order[k] = k;
    order.sort((a, b) => zf[b] - zf[a] || a - b);
    const acc = new Float64Array(n).fill(c * c);
    for (let q = 0; q < n; q++) { const k = order[q], r = rcv[k]; if (r >= 0) acc[r] += acc[k]; }
    let ponds = 0; for (let k = 0; k < n; k++) if (zf[k] - z[k] > F.pond) ponds++;
    return { c, nx, ny, z, zf, rcv, acc, out, ponds };
  }
  S.lieFall = fallOf;

  /* ---- laying a ditch as relief ---------------------------------------------------------------------------------- */
  /* What a ditch may not be dug through: a building (within `clearWall`: a ditch along a wall is culverted) and any
     standing thing (within `clearThing` of its box: a ditch passes round a wall's end, not under it). Its points under a
     made road's carriageway and verge are left to the road (a culvert under it; the bed would fill them anyway). */
  function obstacles(sim     )      {
    const w = Math.ceil(sim.map.w / RC) + 1, cells = new Map               ();
    const add = (x0        , y0        , x1        , y1        , pad        ) => {
      const box = [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
      for (let gy = Math.max(0, Math.floor(box[1] / RC)); gy <= Math.floor(box[3] / RC); gy++) for (let gx = Math.max(0, Math.floor(box[0] / RC)); gx <= Math.min(w - 1, Math.floor(box[2] / RC)); gx++) { const k = gy * w + gx; let l = cells.get(k); if (!l) cells.set(k, (l = [])); l.push(box); }
    };
    const D = LIE.ditch;
    for (const b of sim.buildings || []) if (b.w > 0 && b.d > 0) add(b.x - b.w / 2, b.y - b.d / 2, b.x + b.w / 2, b.y + b.d / 2, D.clearWall);
    for (const o of sim.objects || []) if (o && o.w > 0 && o.d > 0 && (o.h || 0) > 0.3) add(o.x - o.w / 2, o.y - o.d / 2, o.x + o.w / 2, o.y + o.d / 2, D.clearThing);
    const RB = S.roadBeds, runs           = [];
    /* a road and its verge, and as far again as a dip reaches (`r`): a dip whose middle was clear of the verge still dented
       the carriageway's edge by up to 0.25 m where the verge is narrower than its reach (found by The roads' crown) */
    if (RB && RB.on) for (const r of sim.roads || []) { if (!r || r.track || !r.points) continue; const dn = RB.drainOf ? RB.drainOf(sim, r) : null, hw = (r.width || 4) / 2 + Math.max(dn ? dn[1] : 0.5, D.r);
      for (let i = 0; i + 1 < r.points.length; i++) runs.push(+r.points[i][0], +r.points[i][1], +r.points[i + 1][0], +r.points[i + 1][1], hw); }
    /* (Clear air 7.174) The road's runs kept in the same cells, each in every cell of its box widened by its reach (a point
       nearer a run than its reach is inside that box), so a point is tried against the runs of its own cell: the same
       runs answer, by the same test. Every point of every ditch had been tried against every run of every road: on the
       172's field 0.9 s of its setup. A point beyond the cells' span, and a run too long to keep in them, are tried as
       before. */
    const RS = 1 << 20, RO = 1 << 10, rcells = new Map                  (), rall           = [];
    const rkey = (gx        , gy        ) => (gy + RO) * RS + (gx + RO);
    for (let k = 0; k < runs.length; k += 5) {
      const hw = runs[k + 4] + 0.01, x0 = Math.floor((Math.min(runs[k], runs[k + 2]) - hw) / RC), x1 = Math.floor((Math.max(runs[k], runs[k + 2]) + hw) / RC),
        y0 = Math.floor((Math.min(runs[k + 1], runs[k + 3]) - hw) / RC), y1 = Math.floor((Math.max(runs[k + 1], runs[k + 3]) + hw) / RC);
      if (!((x1 - x0 + 1) * (y1 - y0 + 1) <= 65536) || x0 < -RO || y0 < -RO || x1 >= RS - RO || y1 >= RS - RO) { rall.push(k); continue; }
      for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) { const key = rkey(gx, gy); const l = rcells.get(key); if (l) l.push(k); else rcells.set(key, [k]); }
    }
    const nearRun = (x        , y        , k        )          => { const ax = runs[k], ay = runs[k + 1], dx = runs[k + 2] - ax, dy = runs[k + 3] - ay, l2 = dx * dx + dy * dy, t = l2 > 0 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)) : 0;
      return Math.hypot(ax + dx * t - x, ay + dy * t - y) < runs[k + 4]; };
    const blocked = (x        , y        )          => {
      const l = cells.get(Math.floor(y / RC) * w + Math.floor(x / RC));
      if (l) for (let i = 0; i < l.length; i++) { const b = l[i]; if (x > b[0] && x < b[2] && y > b[1] && y < b[3]) return true; }
      const gx = Math.floor(x / RC), gy = Math.floor(y / RC);
      if (!(gx >= -RO && gy >= -RO && gx < RS - RO && gy < RS - RO)) { for (let k = 0; k < runs.length; k += 5) if (nearRun(x, y, k)) return true; return false; }
      const near = rcells.get(rkey(gx, gy));
      if (near) for (let i = 0; i < near.length; i++) if (nearRun(x, y, near[i])) return true;
      for (let i = 0; i < rall.length; i++) if (nearRun(x, y, rall[i])) return true;
      return false;
    };
    return blocked;
  }
  /* A ditch `depth` deep along the polyline pts: the relief's dips every `every` metres along it, those the ground lets
     it be dug at. Returns the metres laid. */
  /* (Every dip has the shape the small ground's have, {x, y, r, h, micro}: heightAt's sum reads one kind of feature. The
     bottom's points go to the cover search every 2.5 m, `bottoms`: a dip is too shallow alone for its hollow test.) */
  function digAlong(sim     , pts            , depth        , kind        , blocked                                   , bottoms          )         {
    const D = LIE.ditch, h = -depth / D.sum, every = LIE.ditchPoint.every;
    let laid = 0, carry = 0, since = every;
    for (let k = 0; k + 1 < pts.length; k++) {
      const ax = pts[k][0], ay = pts[k][1], bx = pts[k + 1][0], by = pts[k + 1][1], L = Math.hypot(bx - ax, by - ay);
      if (!(L > 0)) continue;
      let s = carry;
      for (; s < L; s += D.every) {
        const x = ax + (bx - ax) * s / L, y = ay + (by - ay) * s / L;
        since += D.every;
        if (x < 2 || y < 2 || x > sim.map.w - 2 || y > sim.map.h - 2 || blocked(x, y)) continue;
        const px = Math.round(x * 100) / 100, py = Math.round(y * 100) / 100;
        sim.relief.push({ x: px, y: py, r: D.r, h: Math.round(h * 1000) / 1000, micro: 'drain' });
        laid += D.every; LIE.stats.features++;
        if (since >= every) { bottoms.push(px, py); since = 0; }
      }
      carry = s - L;
    }
    LIE.stats.metres += laid;
    return laid;
  }
  /* A drain's depth: the country's wetness and the water it carries (its catchment, m^2). */
  function depthFor(wet        , A        )         {
    const D = LIE.ditch;
    return Math.min(D.most, D.depth + D.wet * wet + D.more * Math.max(0, Math.log10(Math.max(1, A) / 5000)));
  }

  /* ---- the drains ---------------------------------------------------------------------------------------------- */
  /* From a point, down the fall until the water meets a ditch already traced, a pond, a river or the map's edge: the
     cells it passes, smoothed of the grid's zigzag. `mine` marks every cell a drain has taken. Water runs down the
     ground as it is: where the ground stops falling (a filled flat) it is carried `flatRun` on and soaks away, as a
     grip cut from a road's ditch into a level field ends; and it goes round a building (`walls`: its cells), by the
     lowest way that does not climb back. */
  function trace(sim     , G     , x        , y        , mine            , walls            )      {
    const F = LIE.fall, c = G.c, DI = [1, -1, 0, 0, 1, 1, -1, -1], DJ = [0, 0, 1, -1, 1, -1, 1, -1];
    let k = Math.min(G.ny - 1, Math.max(0, Math.round(y / c))) * G.nx + Math.min(G.nx - 1, Math.max(0, Math.round(x / c)));
    const cells           = [], on = new Set        ();
    let end = 'edge', flat = 0;
    for (let guard = 0; guard < F.longest / c * 1.5; guard++) {
      cells.push(k); on.add(k);
      if (G.out[k]) { end = 'outlet'; break; }
      if (G.zf[k] - G.z[k] > F.pond) { end = 'pond'; break; }
      if (mine[k] && cells.length > 1) { end = 'ditch'; break; }
      let r = G.rcv[k];
      if (r < 0) { end = 'sink'; break; }
      if (walls[r]) {
        /* round the wall: the neighbour lowest on the fill that is no wall, not yet on the way, and no higher than here */
        const i = k % G.nx, j = (k - i) / G.nx; let best = Infinity; r = -1;
        for (let d = 0; d < 8; d++) { const a = i + DI[d], b = j + DJ[d]; if (a < 0 || b < 0 || a >= G.nx || b >= G.ny) continue; const m = b * G.nx + a;
          if (walls[m] || on.has(m) || G.zf[m] > G.zf[k] + F.eps) continue; if (G.zf[m] < best) { best = G.zf[m]; r = m; } }
        if (r < 0) { end = 'wall'; break; }
      }
      flat = G.z[k] - G.z[r] >= F.falls ? 0 : flat + c;
      if (flat > F.flatRun) { end = 'soak'; break; }
      k = r;
      if (cells.length * c > F.longest) { end = 'long'; break; }
    }
    for (const q of cells) mine[q] = 1;
    const raw = cells.map(q => [(q % G.nx) * c, Math.floor(q / G.nx) * c]);
    raw[0] = [x, y];
    const m = F.smooth, pts             = [];
    for (let i = 0; i < raw.length; i++) {
      if (i === 0 || i === raw.length - 1) { pts.push(raw[i]); continue; }
      let sx = 0, sy = 0, wn = 0;
      for (let j = Math.max(0, i - m); j <= Math.min(raw.length - 1, i + m); j++) { sx += raw[j][0]; sy += raw[j][1]; wn++; }
      pts.push([sx / wn, sy / wn]);
    }
    return { pts, end, A: G.acc[cells[cells.length - 1]], cells };
  }

  /* ---- field edges --------------------------------------------------------------------------------------------- */
  /* The town's fields (district-gen.js fieldPlots): where the country lies wet enough to want it, a ditch along the
     field's lowest side inside its hedge, and in wetter country along the two sides that fall to it as well. Its water
     goes down the fall from the lowest end. Parks are left as they are. */
  function plotEdges(sim     , G     , wet        )        {
    const E = LIE.edge, lines        = [];
    if (wet < E.wetFrom) return lines;
    const zAt = (x        , y        ) => G.zf[Math.min(G.ny - 1, Math.max(0, Math.round(y / G.c))) * G.nx + Math.min(G.nx - 1, Math.max(0, Math.round(x / G.c)))];
    for (const f of sim.fieldPlots || []) {
      if (f.use !== 'meadow') continue;
      const a = E.inset, x0 = f.x0 + a, x1 = f.x1 - a, y0 = f.y0 + a, y1 = f.y1 - a;
      if (x1 - x0 < 8 || y1 - y0 < 8) continue;
      const side                             = { n: [[x0, y0], [x1, y0]], s: [[x0, y1], [x1, y1]], w: [[x0, y0], [x0, y1]], e: [[x1, y0], [x1, y1]] };
      const mean = (s            ) => { let t = 0; for (let q = 0; q <= 8; q++) t += zAt(s[0][0] + (s[1][0] - s[0][0]) * q / 8, s[0][1] + (s[1][1] - s[0][1]) * q / 8); return t / 9; };
      const keys = Object.keys(side).sort((p, q) => mean(side[p]) - mean(side[q]) || (p < q ? -1 : 1));
      const low = keys[0], dig = [low];
      if (wet >= E.sidesFrom) for (const k of keys) if (k !== low && ((low === 'n' || low === 's') ? (k === 'w' || k === 'e') : (k === 'n' || k === 's'))) dig.push(k);
      for (const k of dig) {
        const s = side[k], za = zAt(s[0][0], s[0][1]), zb = zAt(s[1][0], s[1][1]);
        /* the ditch runs to its lower end, where its water leaves */
        lines.push({ pts: za >= zb ? [s[0], s[1]] : [s[1], s[0]], kind: 'edge' });
      }
    }
    return lines;
  }
  /* The hedgerows' banks (country.js HEDGEROWS): a bank is the earth dug from the ditch beside it, so beside every bank
     (but the sunken lane's, whose lane is its drain) the ditch it came from, on the side its water comes from, its
     section the bank's over the soil's bulking (the earth dug lies looser by a fifth, EST). */
  function bankEdges(sim     , G     )        {
    const E = LIE.edge, lines        = [], lane = (sim.relief || []).filter((p     ) => p.micro === 'lane');
    const zAt = (x        , y        ) => G.zf[Math.min(G.ny - 1, Math.max(0, Math.round(y / G.c))) * G.nx + Math.min(G.nx - 1, Math.max(0, Math.round(x / G.c)))];
    /* the banks by the hedge line they stand on (`line` names it); the ditch is dug along the whole line on the side its
       water comes from, the side the line's whole length stands higher on a few metres out */
    const banks        = [], tilt = new Map                (), T = (S.countryModel && S.countryModel.bank && S.countryModel.bank.t) || 1.6;
    for (const o of sim.objects || []) {
      if (!o || o.fixture !== 'bank') continue;
      if (lane.some((p     ) => Math.abs(p.x - o.x) < o.w / 2 + 3.5 && Math.abs(p.y - o.y) < o.d / 2 + 3.5)) continue;
      /* which way it runs: across it the bank is its thickness (a piece seated on uneven ground, seat.js, can be shorter
         along its line than it is thick) */
      const along = Math.abs(o.d - T) < 0.01 && Math.abs(o.w - T) >= 0.01 ? true : Math.abs(o.w - T) < 0.01 && Math.abs(o.d - T) >= 0.01 ? false : o.w >= o.d;
      const line = (along ? 'h:' : 'v:') + Math.round((along ? o.y : o.x) * 2) / 2, ax = along ? 0 : 1, ay = along ? 1 : 0;
      banks.push({ o, along, line });
      tilt.set(line, (tilt.get(line) || 0) + zAt(o.x + ax * 6, o.y + ay * 6) - zAt(o.x - ax * 6, o.y - ay * 6));
    }
    for (const { o, along, line } of banks) {
      const len = along ? o.w : o.d, t = along ? o.d : o.w, off = t / 2 + E.offBank, ax = along ? 0 : 1, ay = along ? 1 : 0, up = (tilt.get(line) || 0) >= 0 ? 1 : -1;
      const cx = o.x + ax * up * off, cy = o.y + ay * up * off, hx = along ? len / 2 : 0, hy = along ? 0 : len / 2;
      const p0 = [cx - hx, cy - hy], p1 = [cx + hx, cy + hy];
      /* the trough's section is its depth times pi r^2 / (3 s) / sum (each dip holds pi r^2 h / 3, s apart) */
      const D = LIE.ditch, depth = Math.min(D.most, (t * (o.h || 1)) / E.bulk / (Math.PI * D.r * D.r / (3 * D.every) / D.sum));
      lines.push({ pts: zAt(p0[0], p0[1]) >= zAt(p1[0], p1[1]) ? [p0, p1] : [p1, p0], kind: 'bank', depth, line });
    }
    return lines;
  }

  /* ---- furrows ---------------------------------------------------------------------------------------------------
     A field is worked along its longest side (the fewest turns at the ends), in lands: the plough goes up one side of a
     strip and back down the other, turning its furrows in toward the strip's middle, so each land is crowned and a dead
     furrow is left open between it and the next; at each end a headland where the team turned is worked across last.
     The field's crop is its own (from its corner and the operation's seed); what is on the ground is the crop's by the
     battle's day of the year (EST, a northern temperate farm's year):
       winter wheat    drilled and growing; harvested early August, its stubble ploughed from late August, drilled again
                       in late September
       spring crops    (barley, maize, sunflower) harvested September and October, ploughed after and left in the furrow
                       through the winter, worked down and drilled in April
       roots           (potatoes, beet) planted in ridges in late April, lifted late in September, ploughed after
       fallow          grass
     What of it is height in the battle: a ploughed field's lands (each crowned 8 cm over its edges, a dead furrow 22 cm
     deep between them, every 20 m) and a root field's ridges (20 cm crest to furrow, 0.8 m apart). The plough's own
     slices (35 cm across, a few centimetres high) are smaller than the battle's sight samples and a tyre's footprint:
     the drawing has them (ground-kind.js, plough) and the wheels already know a ploughed field's loose soil
     (chassis-ground.ts). A drilled field and a stubble are level at a man's scale. */
  const CAL                        = {
    wheat: [[0, 214, 'drilled'], [214, 236, 'stubble'], [236, 268, 'ploughed'], [268, 367, 'drilled']],
    spring: [[0, 100, 'ploughed'], [100, 125, 'drilled'], [125, 260, 'growing'], [260, 290, 'stubble'], [290, 367, 'ploughed']],
    roots: [[0, 100, 'ploughed'], [100, 112, 'drilled'], [112, 265, 'ridged'], [265, 290, 'stubble'], [290, 367, 'ploughed']],
    fallow: [[0, 367, 'grass']],
  };
  const stateOf = (crop        , doy        ) => { for (const r of CAL[crop] || CAL.fallow) if (doy >= r[0] && doy < r[1]) return r[2]; return 'grass'; };
  const hash = (a        , b        , c        ) => { let h = (Math.imul(a | 0, 0x27d4eb2d) ^ Math.imul(b | 0, 0x165667b1) ^ (c | 0)) >>> 0; h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  /* The arable fields of the steppe's tree-belt country (country.js TREE BELTS): the strips between its belts and their
     tracks, cut where a belt or a track crosses; a field a house stands in is the hamlet's ground, not a field. */
  function arableFields(sim     )        {
    const C = sim.countryPlan, U = LIE.furrow;
    if (!C || C.style !== 'TREE BELTS' || !C.lines) return [];
    const W = sim.map.w, H = sim.map.h, doy = sim.season && sim.season.doy != null ? sim.season.doy : 172;
    const vert = C.lines.filter((l     ) => !l.orchard && l.a && l.b && Math.abs(l.a[0] - l.b[0]) < 0.5).map((l     ) => ({ x: l.a[0], w: l.width || 10 })).sort((p     , q     ) => p.x - q.x);
    const cutsY             = [];
    for (const l of C.lines) if (!l.orchard && l.a && l.b && Math.abs(l.a[1] - l.b[1]) < 0.5) cutsY.push([l.a[1] - (l.width || 9) / 2 - 2, l.a[1] + (l.width || 9) / 2 + 2]);
    for (const r of sim.roads || []) { const p = r.points; if (!p || p.length < 2) continue; const a = p[0], b = p[p.length - 1]; if (Math.abs(a[1] - b[1]) < 12 && Math.abs(a[0] - b[0]) > W * 0.5) { const y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]); cutsY.push([y0 - (r.width || 3.4) / 2 - 2, y1 + (r.width || 3.4) / 2 + 2]); } }
    const xs             = []; let x = 3;
    for (const v of vert) { xs.push([x, v.x - v.w / 2 - 3 - 1.6 - 1.5]); x = v.x + v.w / 2 + 2; }
    xs.push([x, W - 3]);
    cutsY.sort((p, q) => p[0] - q[0]);
    const ys             = []; let y = 3;
    for (const c of cutsY) { if (c[0] > y) ys.push([y, c[0]]); y = Math.max(y, c[1]); }
    if (H - 3 > y) ys.push([y, H - 3]);
    const out        = [], seed = (sim.operationSeed || sim.seed || 1) >>> 0;
    for (const [x0, x1] of xs) for (const [y0, y1] of ys) {
      if (x1 - x0 < 30 || y1 - y0 < 30) continue;
      if ((sim.buildings || []).some((b     ) => b.x + b.w / 2 > x0 && b.x - b.w / 2 < x1 && b.y + b.d / 2 > y0 && b.y - b.d / 2 < y1)) continue;
      const r = hash(Math.round(x0), Math.round(y0), seed ^ 0x6c7e);
      let crop = 'fallow', acc = 0;
      for (const [k, w] of U.crops) { acc += w; if (r < acc) { crop = k; break; } }
      /* a field standing in maize or sunflowers (country.js's crops) is a spring crop's */
      if ((C.crops || []).some((c     ) => c.x1 > x0 && c.x0 < x1 && c.y1 > y0 && c.y0 < y1)) crop = 'spring';
      const state = stateOf(crop, doy);
      out.push({ box: [x0, y0, x1, y1], along: y1 - y0 >= x1 - x0 ? 'y' : 'x', crop, state, land: U.land, phase: hash(Math.round(x1), Math.round(y1), seed ^ 0x1a4d) * U.land,
        up: state === 'ploughed' ? U.crown : state === 'ridged' ? U.ridgeAmp : 0 });
    }
    return out;
  }
  /* the fields that put height on the ground, by 8 m cell */
  const FIX = new WeakMap          ();
  function fieldIndex(sim     , F       )      {
    let I = FIX.get(F);
    if (I && I.w === Math.ceil(sim.map.w / RC) + 1) return I;
    const w = Math.ceil(sim.map.w / RC) + 1, cells = new Map               ();
    for (const f of F) { if (!(f.up > 0)) continue; const b = f.box;
      for (let gy = Math.max(0, Math.floor(b[1] / RC)); gy <= Math.floor(b[3] / RC); gy++) for (let gx = Math.max(0, Math.floor(b[0] / RC)); gx <= Math.min(w - 1, Math.floor(b[2] / RC)); gx++) { const k = gy * w + gx; let l = cells.get(k); if (!l) cells.set(k, (l = [])); l.push(f); } }
    I = { w, cells }; FIX.set(F, I); return I;
  }
  /* The furrowed ground's height over the field's own at (x, y): 0 off a field that has any. */
  function furrowAt(sim     , F       , x        , y        )         {
    const I = fieldIndex(sim, F), l = I.cells.get(Math.floor(y / RC) * I.w + Math.floor(x / RC));
    if (!l) return 0;
    const U = LIE.furrow;
    for (let i = 0; i < l.length; i++) {
      const f = l[i], b = f.box;
      if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) continue;
      const ay = f.along === 'y', u = ay ? x - b[0] : y - b[1], v = ay ? y - b[1] : x - b[0], Wd = ay ? b[2] - b[0] : b[3] - b[1], Lv = ay ? b[3] - b[1] : b[2] - b[0];
      if (v < U.headland || v > Lv - U.headland) return 0;
      const ease = Math.min(1, Math.min(u, Wd - u) / U.side, Math.min(v - U.headland, Lv - U.headland - v) / U.side);
      if (f.state === 'ridged') return ease * U.ridgeAmp * CinderDMath.cos(2 * Math.PI * u / U.ridge);
      const L = f.land, w = (u + f.phase) % L, e = w < L - w ? w : L - w, q = 2 * w / L - 1, crown = U.crown * (1 - q * q);
      const dead = e < U.deadW ? U.dead * (1 - (e / U.deadW) * (e / U.deadW)) * (1 - (e / U.deadW) * (e / U.deadW)) : 0;
      return ease * (crown - dead);
    }
    return 0;
  }
  /* The furrows are the ground's own: battlefield.js adds them in heightAt and groundHit (under the trenches', the
     beach's and the rivers' layers, and under what the sight's fast path trusts), asking these two. */
  S.lieFurrowAt = (sim     , x        , y        ) => sim.lieFields ? furrowAt(sim, sim.lieFields, x, y) : 0;
  /* groundHit over the fields: furrows raise the ground by at most a field's `up`, so the line lowered by that meets the
     ground under them (`march`, the relief's own) no later than it meets the furrowed ground; from there it is walked
     every `step` against the furrowed ground (`furrowed`: the relief's with the furrows on; the ridges are 0.8 m apart)
     and the crossing found by halving, as the march finds it. A line no ploughed field's box touches is the march's. */
  S.lieFurrowHit = function (sim     , a     , b     , cap                    , march     , furrowed     )      {
    const F = sim.lieFields;
    if (F == null || !F.length) return march.call(sim, a, b, cap);
    const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), y0 = Math.min(a.y, b.y), y1 = Math.max(a.y, b.y);
    let up = 0;
    for (const f of F) { const q = f.box; if (f.up > up && q[0] <= x1 && q[2] >= x0 && q[1] <= y1 && q[3] >= y0) up = f.up; }
    if (!(up > 0)) return march.call(sim, a, b, cap);
    const lo = march.call(sim, { x: a.x, y: a.y, z: a.z - up }, { x: b.x, y: b.y, z: b.z - up }, cap);
    if (!lo) return null;
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = Math.hypot(dx, dy), n = Math.max(1, Math.ceil(L * (1 - lo.t) / LIE.furrow.step)), capped = cap !== undefined && cap !== null;
    let prev = lo.t;
    for (let i = 0; i <= n; i++) {
      const t = lo.t + (1 - lo.t) * i / n;
      if (capped && t > (cap          )) return null;
      if (a.z + dz * t <= furrowed.call(sim, a.x + dx * t, a.y + dy * t)) {
        if (i === 0) return { t };
        let l = prev, h = t;
        for (let j = 0; j < 8; j++) { const m = (l + h) / 2; if (a.z + dz * m <= furrowed.call(sim, a.x + dx * m, a.y + dy * m)) h = m; else l = m; }
        return { t: h };
      }
      prev = t;
    }
    return null;
  };

  /* ---- laying it all ----------------------------------------------------------------------------------------------- */
  /* After the map is made (the town's or the country's, P.generateDistrict): the edges, then every water's way out. */
  function layLand(sim     )       {
    const RB = S.roadBeds;
    if (!LIE.on || !RB || !RB.drainsOn || !RB.drainsOn(sim)) return;
    /* the chance ditch lines the map was made with (battlefield.js addMicroTerrain, district-gen.js) are lifted out: all
       that was placed on the ground they made stays where it was, and the ground's own ditches are laid below from its
       causes (the list is kept, so whatever holds it holds the ground as it now is) */
    { const R = sim.relief; let k = 0; for (let i = 0; i < R.length; i++) if (R[i].micro !== 'chance') R[k++] = R[i];
      LIE.stats.lifted = R.length - k; if (k < R.length) { R.length = k; sim._reliefIdx = null; if (sim.reliefIndex) sim.reliefIndex(); } }
    const bk = (sim.biome && sim.biome.key) || 'winter', W = S.biomeWet, wet = W && W[bk] != null ? W[bk] : 0.3;
    /* the fields' furrows first: they are the fields' own and lead no water anywhere at this scale */
    const fields = arableFields(sim);
    sim.lieFields = fields.length ? fields : null;
    const G = fallOf(sim), F = LIE.fall, blocked = obstacles(sim), mine = new Uint8Array(G.nx * G.ny), drains        = [], bottoms           = [];
    LIE.stats.ponds = G.ponds;
    /* the cells a building stands on, with its clearance: a drain goes round */
    const walls = new Uint8Array(G.nx * G.ny), cw = LIE.ditch.clearWall;
    for (const b of sim.buildings || []) { if (!(b.w > 0 && b.d > 0)) continue;
      for (let j = Math.max(0, Math.ceil((b.y - b.d / 2 - cw) / G.c)); j <= Math.min(G.ny - 1, Math.floor((b.y + b.d / 2 + cw) / G.c)); j++)
        for (let i = Math.max(0, Math.ceil((b.x - b.w / 2 - cw) / G.c)); i <= Math.min(G.nx - 1, Math.floor((b.x + b.w / 2 + cw) / G.c)); i++) walls[j * G.nx + i] = 1; }
    const lead = (x        , y        , kind        , A0        ) => {
      const T = trace(sim, G, x, y, mine, walls);
      if (T.pts.length < 2) return;
      const depth = depthFor(wet, Math.max(A0, T.A));
      const m = digAlong(sim, T.pts, depth, kind, blocked, bottoms);
      if (m > 0) drains.push({ kind, pts: T.pts, depth, end: T.end, metres: m });
    };
    /* the field edges first, each ditch's water led away from its lowest point: a field's side from its lower end, a
       hedge's ditch (its pieces along one line) from the lowest end of any of its pieces */
    const zAt = (x        , y        ) => G.zf[Math.min(G.ny - 1, Math.max(0, Math.round(y / G.c))) * G.nx + Math.min(G.nx - 1, Math.max(0, Math.round(x / G.c)))];
    const dug        = [];
    for (const e of [...plotEdges(sim, G, wet), ...bankEdges(sim, G)]) {
      const depth = e.depth || depthFor(wet, 5000), m = digAlong(sim, e.pts, depth, e.kind, blocked, bottoms);
      if (m <= 0) continue;
      LIE.stats.edges++;
      drains.push({ kind: e.kind, pts: e.pts, depth, end: 'field', metres: m });
      dug.push(e);
    }
    /* Ditches that meet (their lines within `meet` of each other: a hedge's ditch running into the next field's, a
       field's side into its corner) carry their water on to each other, so each network of them lets it out once, at
       its lowest end; unless that is at the map's edge, which takes it. */
    const par = dug.map((_, i) => i), find = (i        )         => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
    const segD = (a          , b          , c          , d          ) => {
      const pd = (p          , u          , v          ) => { const dx = v[0] - u[0], dy = v[1] - u[1], l2 = dx * dx + dy * dy, t = l2 > 0 ? Math.max(0, Math.min(1, ((p[0] - u[0]) * dx + (p[1] - u[1]) * dy) / l2)) : 0; return Math.hypot(u[0] + dx * t - p[0], u[1] + dy * t - p[1]); };
      const den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
      if (den !== 0) { const s = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den, t = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / den; if (s >= 0 && s <= 1 && t >= 0 && t <= 1) return 0; }
      return Math.min(pd(a, c, d), pd(b, c, d), pd(c, a, b), pd(d, a, b));
    };
    /* one hedge's ditch is one, whichever side of its bank the ground puts each piece (its water passes the gates) */
    const byLine = new Map                ();
    for (let i = 0; i < dug.length; i++) { const l = dug[i].line; if (!l) continue; const j = byLine.get(l); if (j === undefined) byLine.set(l, i); else par[find(i)] = find(j); }
    /* (Room to set up) the ditches that meet are found through a grid of PAIR_CELL metres (each ditch in the cells its box
       widened by `meet` covers), not every ditch against every other: 4,797 ditches on 2 km were 11.5 million pairs. The
       same pairs pass the same two tests, so the same networks are joined; only the order of the joins differs, and that
       changes which ditch stands for a network, which nothing below reads (each network's water goes out at its lowest
       end, found from its members in their own order). */
    const meet = LIE.edge.meet, pairs = new Map                  (), PK = (gx        , gy        ) => gx * 100003 + gy;
    const lo = (P            , a        ) => Math.min(P[0][a], P[1][a]) - meet, hi = (P            , a        ) => Math.max(P[0][a], P[1][a]) + meet;
    for (let i = 0; i < dug.length; i++) { const P = dug[i].pts;
      for (let gx = Math.floor(lo(P, 0) / PAIR_CELL); gx <= Math.floor(hi(P, 0) / PAIR_CELL); gx++)
        for (let gy = Math.floor(lo(P, 1) / PAIR_CELL); gy <= Math.floor(hi(P, 1) / PAIR_CELL); gy++) { const k = PK(gx, gy); let l = pairs.get(k); if (!l) pairs.set(k, l = []); l.push(i); } }
    const asked = new Int32Array(dug.length).fill(-1);
    for (let i = 0; i < dug.length; i++) { const A = dug[i].pts;
      for (let gx = Math.floor(lo(A, 0) / PAIR_CELL); gx <= Math.floor(hi(A, 0) / PAIR_CELL); gx++)
        for (let gy = Math.floor(lo(A, 1) / PAIR_CELL); gy <= Math.floor(hi(A, 1) / PAIR_CELL); gy++) {
          const l = pairs.get(PK(gx, gy)); if (!l) continue;
          for (const j of l) {
            if (j <= i || asked[j] === i) continue; asked[j] = i;
            const B = dug[j].pts;
            if (Math.max(A[0][0], A[1][0]) < Math.min(B[0][0], B[1][0]) - LIE.edge.meet || Math.max(B[0][0], B[1][0]) < Math.min(A[0][0], A[1][0]) - LIE.edge.meet ||
                Math.max(A[0][1], A[1][1]) < Math.min(B[0][1], B[1][1]) - LIE.edge.meet || Math.max(B[0][1], B[1][1]) < Math.min(A[0][1], A[1][1]) - LIE.edge.meet) continue;
            if (segD(A[0], A[1], B[0], B[1]) <= LIE.edge.meet) par[find(i)] = find(j);
          }
        } }
    const lows = new Map                  ();
    for (let i = 0; i < dug.length; i++) { const p = dug[i].pts[dug[i].pts.length - 1], k = find(i), was = lows.get(k); if (!was || zAt(p[0], p[1]) < zAt(was[0], was[1])) lows.set(k, p); }
    for (const p of lows.values()) { if (p[0] < 6 || p[1] < 6 || p[0] > sim.map.w - 6 || p[1] > sim.map.h - 6) continue; lead(p[0], p[1], 'outfall', 5000); }
    /* the roads' low points: the ditches' water there goes under the road to its lower side and away */
    for (const r of sim.roads || []) {
      const dn = RB.drainOf(sim, r);
      if (!dn || !r.points || r.points.length < 2) continue;
      const hw = (r.width || 4) / 2, s0             = [];
      for (let i = 0; i + 1 < r.points.length; i++) {
        const ax = +r.points[i][0], ay = +r.points[i][1], bx = +r.points[i + 1][0], by = +r.points[i + 1][1], L = Math.hypot(bx - ax, by - ay);
        for (let s = 0; s < L; s += 2) s0.push([ax + (bx - ax) * s / L, ay + (by - ay) * s / L, (by - ay) / L, -(bx - ax) / L]);
      }
      /* the carriageway's level every 2 m (the bed's profile there); a low point is the lowest within `sag` either way,
         with the road climbing `sagBy` out of it each way within `sagOut` (or running off the map, which takes its water) */
      const zc = s0.map(p => sim.heightAt(p[0], p[1])), win = Math.round(F.sag / 2), wout = Math.round(F.sagOut / 2);
      for (let i = 1; i < s0.length - 1; i++) {
        const p = s0[i];
        if (p[0] < 6 || p[1] < 6 || p[0] > sim.map.w - 6 || p[1] > sim.map.h - 6) continue;
        let low = true;
        for (let j = Math.max(0, i - win); j <= Math.min(s0.length - 1, i + win) && low; j++) if (j !== i && (zc[j] < zc[i] || (zc[j] === zc[i] && j < i))) low = false;
        if (!low) continue;
        let ua = -Infinity, ub = -Infinity;
        for (let j = Math.max(0, i - wout); j < i; j++) if (zc[j] > ua) ua = zc[j];
        for (let j = i + 1; j <= Math.min(s0.length - 1, i + wout); j++) if (zc[j] > ub) ub = zc[j];
        if (Math.min(ua, ub) - zc[i] < F.sagBy) continue;
        LIE.stats.sags++;
        /* the grip: cut square off the road from its ditch's far lip, `grip` long, on the side the country lies lower;
           from its end the water goes down the fall */
        const lip = hw + RB.drainReach(dn[0], dn[1]) - 0.5;
        const za = sim.heightAt(p[0] + p[2] * 12, p[1] + p[3] * 12), zb = sim.heightAt(p[0] - p[2] * 12, p[1] - p[3] * 12), sd = za <= zb ? 1 : -1;
        const g0 = [p[0] + p[2] * sd * lip, p[1] + p[3] * sd * lip], g1 = [p[0] + p[2] * sd * (lip + F.grip), p[1] + p[3] * sd * (lip + F.grip)];
        const gd = depthFor(wet, 5000), gm = digAlong(sim, [g0, g1], gd, 'outfall', blocked, bottoms);
        if (gm > 0) drains.push({ kind: 'outfall', pts: [g0, g1], depth: gd, end: 'grip', metres: gm });
        lead(g1[0], g1[1], 'outfall', 5000);
      }
    }
    /* the land's own drains: the heads of the lines where the catchment, for the country's wetness, is wet enough and the
       ground falls; from the wettest down, so a smaller line meets a larger */
    const A0 = F.head / Math.max(wet, 0.05), heads           = [];
    for (let k = 0; k < G.nx * G.ny; k++) {
      if (G.out[k] || G.acc[k] < A0 || G.zf[k] - G.z[k] > 1e-6) continue;
      const r = G.rcv[k]; if (r < 0) continue;
      const i = k % G.nx, j = (k - i) / G.nx, ri = r % G.nx, rj = (r - ri) / G.nx, fall = (G.z[k] - G.z[r]) / (G.c * Math.hypot(i - ri, j - rj));
      if (fall < F.steep) continue;
      heads.push(k);
    }
    /* a head is the first cell of its line: none of the cells handing to it qualifies */
    const isLine = new Uint8Array(G.nx * G.ny); for (const k of heads) isLine[k] = 1;
    const fed = new Uint8Array(G.nx * G.ny); for (const k of heads) { const r = G.rcv[k]; if (r >= 0 && isLine[r]) fed[r] = 1; }
    const tops = heads.filter(k => !fed[k]).sort((a, b) => G.acc[b] - G.acc[a] || a - b);
    LIE.stats.heads = tops.length;
    for (const k of tops) { if (mine[k]) continue; lead((k % G.nx) * G.c, Math.floor(k / G.nx) * G.c, 'drain', G.acc[k]); }
    LIE.stats.drains = drains.length;
    sim.lie = { drains, wet, ponds: G.ponds, bottoms };
    /* the ground indexed again now, as the battle's making leaves it (its road beds laid on the drains), not at the first
       height anybody asks later: the sight workers are sent the ground as it is then, and a switch flipped after the
       making must not change what the making laid */
    sim._reliefIdx = null;
    if (sim.reliefIndex && sim.relief && sim.relief.length > 24) sim.reliefIndex();
    /* What stands on ground the lie has changed is stood on it again by the battle's own seal (seat-seal.js), which the
       making ran on the ground before: a run that now falls over a ditch is stepped, every footing goes down to the
       ground under it as it now is, and the grids and sight fields built from the boxes are made again. (Before, a wall
       across a road's new ditch stood with 15 cm of daylight under its end.) */
    if (sim._sealed && typeof sim.sealSeats === 'function') { const t0 = Date.now(); sim.sealSeats(); LIE.stats.resealMs = Date.now() - t0; }
    /* The vehicles the making put down were put on the ground before it was dug. One that no longer stands square where
       it is (a road's new ditch under a track, a drain under its belly: ai-vehicles.js hullStands) is put where its crew
       would have stood it, the nearest place round there that does, found by the battle's own search for a start
       (operations.js vehicleSlot, which reads the ground too) and clear of the other hulls. Before, a start in four had a
       ditch or a bank under the hull in six battles (carriers at a road's edge rolled 5 to 10 degrees, a Basilisk over a
       drain 1.5 m deep). */
    standStarts(sim);
  }
  /* (Verges 7.147.8) the vehicles' starts stood square again, by itself: called again by whatever changes the ground after
     the lie is laid (snow.ts: the snow lies in drifts and banks; a temperate skirmish dated in winter, seed 5, had a
     Merlin 4 m off a lane, square when the lie looked and on 16 cm of snow by the battle's start) */
  function standStarts(sim     ) {
    if (!LIE.on) return;
    if (typeof sim.hullStands === 'function' && typeof sim.vehicleSlot === 'function') {
      const VS = sim.vehicles || [];
      for (const v of VS) {
        if (!v || v._ch || v.air || v.aircraft || v.editorRemoved || !(v.w > 0)) continue;
        /* (not a ship, nor a hull that swims: those may be put down afloat) */
        const cls = sim.vehicleClass ? sim.vehicleClass(v) : null;
        if (cls && (cls.ship || cls.swim) || sim.hullStands(v, v)) continue;
        const q = sim.vehicleSlot({ x: v.x, y: v.y, angle: v.angle || 0 }, v.navRadius || 1.6, { w: v.w, d: v.d });
        if (!q || (q.x === v.x && q.y === v.y) || !sim.hullStands(v, q)) continue;
        const room = (o     ) => Math.max(o.w || 4, o.d || 2.5) / 2 + Math.max(v.w || 4, v.d || 2.5) / 2 + 1;
        if (VS.some((o     ) => o !== v && !o.editorRemoved && Math.hypot(o.x - q.x, o.y - q.y) < room(o))) continue;
        /* nor onto a man where the making stood him (test-cqc-23, seed 11: a Basilisk moved 3.4 m onto a man's start) */
        const reach = Math.hypot(v.w || 4, v.d || 2.5) / 2 + 0.6;
        if ((sim.units || []).some((u     ) => u.alive && Math.hypot(u.x - q.x, u.y - q.y) < reach)) continue;
        v.x = q.x; v.y = q.y; LIE.stats.moved++;
      }
    }
  }
  /* Laid as the battle's making ends: this file loads after every file that makes or changes a map in its setup (the
     town, the country, the rivers, the shores, the atlas's place and day), so the ground it reads is the map's own. */
  const baseSetup = P.setup;
  P.setup = function (           ...args       ) {
    const r = baseSetup.apply(this, args);
    layLand(this);
    return r;
  };
  S.lieLay = layLand;
  S.lieStarts = standStarts;
})(typeof window !== 'undefined' ? window : globalThis);

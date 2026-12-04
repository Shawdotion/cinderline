/* GENERATED from src/sea.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* sea.ts (Sea lanes 7.37, pieces 2 to 4): the Grey Sea's ports and lanes, the ships that work them, and what they carry.

   THE PORTS. Ust-Vir at the Vir's mouth (the sheet's own place), and a port for each of the Compact's six coasts, named
   for its coast (PROPOSALS). The planet draws the coasts a degree a cell, too coarse for a fjord or a firth, so a coast's
   port is put where the sea is nearest to the coast's mark (its quay is that water's edge; how far it lies from the mark
   is kept, and for the Brattland coast it is far).

   THE SEA. Sea is where the world's heights are below zero and its map does not draw land: the planet's heights
   upsampled bilinearly, less whatever the planet's coasts enclose (the land the map fills, so a ship is never drawn
   crossing an island), and where the Vir sheet covers the water its own 2 km map (the finer canon of the same ground;
   its lagoons are not the sea's). The depth is the same heights' (the sheet's sea is its own soundings, the planet's
   beyond). A laden ship needs her deepest draught and an allowance under her keel for squat and the sea's heave (EST
   1.5 m), so a passage keeps to water that deep. The grid that finds the passages has cells a tenth of a degree of
   longitude by a twentieth of latitude (some 6 by 5.5 km at 55 N); each knows how far it is from land, up to the
   margin of 10 km a master keeps off a shore when he can (EST).

   THE CHANNELS. Every quay the world's heights give lies in water a metre or two deep, as a shore does, and Ust-Vir's
   river mouth shoals for twenty kilometres and more. So each port has a dredged channel (EST: 9.5 m, the depth of the
   Baltic's smaller ports), straight from its quay to the nearest water deep enough for a laden ship that the sea reaches
   (its fairway buoy). The channel is the port's, and a lane uses it; nothing else is let through shoal water.

   THE LANES. Out along the channel to the fairway buoy, then A* over the deep water from buoy to buoy, the water near a
   shore or a shoal costing more the nearer it is (so a lane keeps the margin where the sea gives room for it); then the
   cells pulled tight into legs between waypoints, as a navigator lays a passage, each leg a great circle that keeps as
   far from land as the cells it replaces and is proved at sea and deep enough every 100 m; then in by the other port's
   channel. Lengths by great circle. A lane is the same both ways, kept once. (The Vir sheet's map is the canon where it
   covers: at the Vir's mouth the planet's coarser coast is drawn over the estuary's first 8 km, where the sheet has sea.)

   THE SHIPS AND THEIR SAILING LIST (a DRAFT from the lore, to be corrected):
     the Corridor's tankers   Meridian's charters carry the heating oil and diesel the Corridor's trains bring to the tank
                              farm at Ust-Vir out to the six coasts in turn: each loads at the oil jetty what the farm holds,
                              first in first out, and sails when she is full, for the next coast on the list
     the Compact's ro-ros     armour from the arsenal on the second coast (Fenmark) to Ust-Vir, every 60 hours
     the Compact's freighters ammunition from the filling works on the fourth coast (Terpelân), every 48 hours; stores from
                              the victualling yards on the third (Nederwaard), every five days
   and the ballast legs back. What a sailing carries is what the depot at Ust-Vir calls forward when she begins to load:
   enough for the railhead's trains until the next sailing and four days in hand (EST), less what it holds and what is
   already afloat for it (an order-up-to, as a depot keeps its stock), within her deadweight and her lane metres.

   THE VOYAGES are run by the one model of a ship's motion (ships.ts), a minute at a time (five seconds at a time in her
   last 1.5 km to a stop), all the ships together, in sailing order, deterministic as the trains are, and kept by the
   day. A quay holds one ship at a time: a ship asks the harbour master for her berth an hour or so out, and if it is
   taken (or her loading time has not come) she anchors in the roads, in open water 2 km outside the fairway buoy (and
   never nearer the quay than 5 km), at the first free spot of the anchorage (800 m apart, along her approach), and
   waits her turn, first come first served; her wait is the clock's, and her log has it. In the dredged channel she
   keeps to 10 kn and in the last 6 km of the harbour to 6 kn (EST). She comes to her berth or her spot at a creep, the
   lines or the anchor taking the last of her way; one that came on at more than half a metre a second would be logged
   as striking the quay (none does). When the sea's record begins, each ship lies at anchor off her home port, back from
   her last trade in ballast. Cargo work takes what the cargo and the quay's rate make it (EST rates), and the port's
   work varies it by a few per cent (the one thing here drawn from the world's stream). The weather is the atlas's: its
   wind over the sea where she is (its pressure systems, atlas-time.ts seaWind), the sea that wind raises over the water
   upwind of her, and its angle to her heading.

   THE CHAIN OF PAPERS. A Compact load (freight.ts makeLoad) is issued from the depot at Ust-Vir, first in first out, from
   what a named voyage landed at least a day before it was loaded on its train, a voyage from its works' coast that took
   it aboard after it was made; its papers say so, and the ship's card lists it. A Corridor tank wagon's fuel, once its
   train is in at Ust-Vir, is discharged to the farm, where the terminal books it as its own parcel by grade (EST: a
   terminal tracks batches; the oil itself mixes in the tanks), and goes aboard the next tanker to load; its papers run on
   through the tanker's voyage to the coast.

     CinderSea.ports(), lane(a, b), laneAt(lane, s)      the ports, a lane between two of them, a point along it
     CinderSea.isSeaPt(lon, lat), depthAt(lon, lat)      sea at a point, and how deep (m); .need() the depth a lane keeps to
     CinderSea.fetchKm(lon, lat, fromDeg)                how much open sea lies upwind of a point
     CinderSea.attach(W)                                 a sea for a freight world (W.sea): .at(t), .card(ship, t), .find(key) */
(function (root     ) {
  'use strict';
  const SEA      = root.CinderSea || (root.CinderSea = {});
  const RAD = Math.PI / 180, RE = 6371e3, DAY = 86400, ZONE = 2;
  const DT = 60, REC = 600, ROADS = 5000, HARB = 6000, CALL = 20000, MARGIN = 10;
  const NEAR = 1500, DTN = 5;                // inside 1.5 km of a stop, the master is stepped every 5 s (a minute would carry her past it)
  const OUT = 2000, SPOT = 800;              // the roads 2 km outside the fairway buoy; anchor spots 800 m apart, a ship's swinging room (EST)
  const UKC = 1.5, DREDGE = 9.5;             // under-keel allowance; the ports' dredged channels and berths (m, EST)
  const VHARB = 6 * 1852 / 3600;            // the harbour's speed with the pilot aboard, 6 kn (EST)
  const VCHAN = 10 * 1852 / 3600;           // a dredged channel's, 10 kn (EST)
  const BERTH = 45 * 60, UNBERTH = 40 * 60, HEAVE = 30 * 60;   // lines and tugs alongside; letting go; heaving up the anchor (EST)
  const SPIN = 6;                            // days the sea runs before the world's first trains, so that its ships are about their trades
  const KEEP = 96;                           // hours of the railhead's issue the depot at Ust-Vir keeps in hand (EST)
  /* the quays' rates (EST): the oil jetty's shore pumps, a tanker's own pumps, a ro-ro's vehicles driven aboard and lashed
     (and unlashed and driven off), crates by the quays' cranes */
  const RATE                         = { oilLoad: 700, oilDis: 550, roroLoad: 280, roroDis: 420, cargoLoad: 220, cargoDis: 180 };
  /* a vehicle's lane metres on a ro-ro's deck, lashing gaps and all (EST) */
  const LANE_M                         = { basilisk: 11, kestrel: 7.5, merlin: 6.5, mule: 5, jackal: 5.5 };
  const A = () => root.CinderAtlas, AT = () => root.CinderAtlasTime, SH = () => root.CinderShips, FR = () => root.CinderFreight;
  const dayStart = (d        ) => d * DAY - ZONE * 3600;
  const dayOf = (t        ) => Math.floor((t + ZONE * 3600) / DAY);

  /* ---- the sphere ---------------------------------------------------------------------------------------------- */
  function hav(lo1        , la1        , lo2        , la2        )         {
    const a = Math.sin((la2 - la1) * RAD / 2), b = Math.sin((lo2 - lo1) * RAD / 2);
    return 2 * RE * Math.asin(Math.min(1, Math.sqrt(a * a + Math.cos(la1 * RAD) * Math.cos(la2 * RAD) * b * b)));
  }
  function bearing(lo1        , la1        , lo2        , la2        )         {
    const p1 = la1 * RAD, p2 = la2 * RAD, dl = (lo2 - lo1) * RAD;
    return (Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)) / RAD + 360) % 360;
  }
  /* the point a share f of the way along the great circle from one point to another */
  function slerp(lo1        , la1        , lo2        , la2        , f        )           {
    const v = (lo        , la        ) => [Math.cos(la * RAD) * Math.cos(lo * RAD), Math.cos(la * RAD) * Math.sin(lo * RAD), Math.sin(la * RAD)];
    const a = v(lo1, la1), b = v(lo2, la2), d = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
    if (d < 1e-9) return [lo1, la1];
    const s = Math.sin(d), wa = Math.sin((1 - f) * d) / s, wb = Math.sin(f * d) / s;
    const x = wa * a[0] + wb * b[0], y = wa * a[1] + wb * b[1], z = wa * a[2] + wb * b[2];
    return [Math.atan2(y, x) / RAD, Math.atan2(z, Math.hypot(x, y)) / RAD];
  }
  function dest(lo        , la        , brg        , d        )           {
    const p = la * RAD, th = brg * RAD, dl = d / RE;
    const p2 = Math.asin(Math.sin(p) * Math.cos(dl) + Math.cos(p) * Math.sin(dl) * Math.cos(th));
    return [lo + Math.atan2(Math.sin(th) * Math.sin(dl) * Math.cos(p), Math.cos(dl) - Math.sin(p) * Math.sin(p2)) / RAD, p2 / RAD];
  }
  SEA.hav = hav; SEA.bearing = bearing;

  /* ---- the sea grid ------------------------------------------------------------------------------------------- */
  const GB = { lon0: -10, lon1: 31, dLon: 0.1, lat0: 49, lat1: 64, dLat: 0.05 };
  let GRID      = null;
  /* the planet's height at a point, bilinear between its cells' middles */
  function planetElev(lon        , lat        )         {
    const P = A().planet(), r = P.res, Wd = P.W, H = P.H, e = P.elevGrid;
    const fx = (lon + 180) / r - 0.5, fy = (90 - lat) / r - 0.5, c = Math.floor(fx), rr = Math.max(0, Math.min(H - 2, Math.floor(fy)));
    const u = fx - c, w = Math.max(0, Math.min(1, fy - rr)), c0 = ((c % Wd) + Wd) % Wd, c1 = (c0 + 1) % Wd;
    return (e[rr * Wd + c0] * (1 - u) + e[rr * Wd + c1] * u) * (1 - w) + (e[(rr + 1) * Wd + c0] * (1 - u) + e[(rr + 1) * Wd + c1] * u) * w;
  }
  /* the land the planet's map draws: inside any of its coasts (filled as land by atlas-map.ts), or on one of its islands'
     dots. The coasts' edges are kept by bands of latitude, so a point is tested against the few edges at its latitude,
     each polygon by the even-odd rule (a ray east along the parallel) */
  let COAST      = null;
  const BAND = 0.05;
  function coastIndex()      {
    if (COAST) return COAST;
    const P = A().planet(), E           = [], bands             = [];
    P.coasts.forEach((C     , pi        ) => {
      const pts = C.pts;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const e = E.length / 5; E.push(pts[j][0], pts[j][1], pts[i][0], pts[i][1], pi);
        const b0 = Math.floor((Math.min(pts[i][1], pts[j][1]) + 90) / BAND), b1 = Math.floor((Math.max(pts[i][1], pts[j][1]) + 90) / BAND);
        for (let b = b0; b <= b1; b++) (bands[b] || (bands[b] = [])).push(e);
      }
    });
    /* the islands' dots, as atlas-map.ts places them (a dot of radius r degrees at each) */
    const dots           = [];
    for (const I of P.islands || []) for (let n = 0; n < I.n; n++) {
      const a = (((n * 2654435761) >>> 0) % 1000) / 1000 * Math.PI * 2, d = I.spread * Math.sqrt((((n * 40503 + 7) >>> 0) % 1000) / 1000);
      dots.push(I.at[0] + Math.cos(a) * d, I.at[1] + Math.sin(a) * d * 0.6, I.r);
    }
    COAST = { E, bands, dots };
    return COAST;
  }
  function drawnLand(lon        , lat        )          {
    const K = coastIndex(), b = K.bands[Math.floor((lat + 90) / BAND)], E = K.E;
    if (b) {
      let odd = 0;
      for (const e of b) {
        const k = e * 5, x1 = E[k], y1 = E[k + 1], x2 = E[k + 2], y2 = E[k + 3];
        if ((y1 > lat) !== (y2 > lat) && lon < x1 + (lat - y1) * (x2 - x1) / (y2 - y1)) odd ^= 1 << E[k + 4];
      }
      if (odd) return true;
    }
    const D = K.dots; for (let i = 0; i < D.length; i += 3) if (Math.abs(lon - D[i]) < D[i + 2] && Math.hypot(lon - D[i], lat - D[i + 1]) < D[i + 2]) return true;
    return false;
  }
  /* where the Vir sheet covers a point, its point in the sheet's km; else null */
  function onSheet(lon        , lat        )      {
    const At = A(), sh = At.sheet('vir'); if (!sh) return null;
    const p = At.fromLatLon('vir', lat, lon), g = sh.grid;
    return p && p.x > g.x0 + 2 && p.x < g.x1 - 2 && p.y > g.y0 + 2 && p.y < g.y1 - 2 ? p : null;
  }
  /* sea at a point: the Vir sheet's map where it covers the point, else the planet's heights below zero and no land drawn */
  function isSeaPt(lon        , lat        )          {
    const p = onSheet(lon, lat);
    if (p) return A().coverAt('vir', p.x, p.y) === 'sea';
    return planetElev(lon, lat) < 0 && !drawnLand(lon, lat);
  }
  /* the water's depth at a point (m): the same heights, the sheet's soundings where it covers */
  function depthAt(lon        , lat        )         {
    const p = onSheet(lon, lat);
    return p ? -A().elevAt('vir', p.x, p.y) : -planetElev(lon, lat);
  }
  /* the depth a lane keeps to: the deepest draught of the ships laden to their marks, and the allowance under her keel */
  let NEED = 0;
  function need()         {
    if (NEED) return NEED;
    let T = 0;
    for (const k in SH().CLASSES) { const C = SH().CLASSES[k]; T = Math.max(T, SH().hull(k, Math.max(C.cap.t || 0, 0.94 * C.dwt)).T); }
    NEED = T + UKC;
    return NEED;
  }
  function grid()      {
    if (GRID) return GRID;
    const W = Math.round((GB.lon1 - GB.lon0) / GB.dLon), H = Math.round((GB.lat1 - GB.lat0) / GB.dLat), N = W * H, D = need();
    const sea = new Uint8Array(N), nav = new Uint8Array(N), depth = new Float32Array(N), dist = new Float32Array(N), comp = new Int32Array(N).fill(-1);
    const lon = (i        ) => GB.lon0 + (i + 0.5) * GB.dLon, lat = (j        ) => GB.lat0 + (j + 0.5) * GB.dLat;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const k = j * W + i; sea[k] = isSeaPt(lon(i), lat(j)) ? 1 : 0;
      if (sea[k]) { depth[k] = depthAt(lon(i), lat(j)); nav[k] = depth[k] >= D ? 1 : 0; }
    }
    /* each deep cell's distance to the nearest land cell's edge (km), up to the margin: the margin is a shore's (shoal
       water is barred outright, and a passage may skirt it) */
    const dy = GB.dLat * 111.2;
    for (let j = 0; j < H; j++) {
      const dx = GB.dLon * 111.32 * Math.cos(lat(j) * RAD), ri = Math.ceil(MARGIN / dx) + 1, rj = Math.ceil(MARGIN / dy) + 1;
      for (let i = 0; i < W; i++) {
        const k = j * W + i; if (!nav[k]) { dist[k] = 0; continue; }
        let best = MARGIN;
        for (let b = -rj; b <= rj; b++) { const jj = j + b; if (jj < 0 || jj >= H) continue; for (let a = -ri; a <= ri; a++) { const ii = i + a; if (ii < 0 || ii >= W || sea[jj * W + ii]) continue; const d = Math.max(0, Math.hypot(a * dx, b * dy) - 0.5 * Math.min(dx, dy)); if (d < best) best = d; } }
        dist[k] = best;
      }
    }
    /* the deep water's connected bodies (a deep hole in the shallows reaches nowhere): the largest is the sea's */
    let main = -1, mainN = 0, nc = 0;
    for (let k0 = 0; k0 < N; k0++) {
      if (!nav[k0] || comp[k0] >= 0) continue;
      const st = [k0]; comp[k0] = nc; let n = 0;
      while (st.length) {
        const c = st.pop() , i = c % W, j = (c - i) / W; n++;
        for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const ii = i + a, jj = j + b; if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue; const k = jj * W + ii; if (nav[k] && comp[k] < 0) { comp[k] = nc; st.push(k); } }
      }
      if (n > mainN) { mainN = n; main = nc; }
      nc++;
    }
    GRID = { W, H, sea, nav, depth, dist, comp, main, lon, lat };
    return GRID;
  }
  function cellOf(lon        , lat        )         {
    const G = grid(), i = Math.floor((lon - GB.lon0) / GB.dLon), j = Math.floor((lat - GB.lat0) / GB.dLat);
    return i < 0 || j < 0 || i >= G.W || j >= G.H ? -1 : j * G.W + i;
  }
  /* sea at a point, from the grid inside it and the planet beyond */
  function seaAt(lon        , lat        )          { const c = cellOf(lon, lat); return c < 0 ? planetElev(lon, lat) < 0 : !!grid().sea[c]; }
  SEA.seaAt = seaAt; SEA.isSeaPt = isSeaPt; SEA.depthAt = depthAt; SEA.need = need; SEA.drawnLand = drawnLand;
  SEA.clearance = (lon        , lat        ) => { const c = cellOf(lon, lat); return c < 0 ? null : grid().dist[c]; };
  function nearestSea(lon        , lat        )      {
    const G = grid(); let best = -1, bd = Infinity;
    for (let k = 0; k < G.W * G.H; k++) { if (!G.sea[k]) continue; const i = k % G.W, j = (k - i) / G.W, d = hav(lon, lat, G.lon(i), G.lat(j)); if (d < bd) { bd = d; best = k; } }
    const i = best % G.W, j = (best - i) / G.W;
    return { cell: best, lon: G.lon(i), lat: G.lat(j), d: bd };
  }

  /* ---- the ports --------------------------------------------------------------------------------------------- */
  let PORTS      = null;
  SEA.ports = function ()      {
    if (PORTS) return PORTS;
    const At = A(), P = At && At.planet ? At.planet() : null; if (!P || !P.compact) return null;
    const uv = At.place('Ust-Vir'); if (!uv) return null;
    const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
    const list        = [{ key: 'ustvir', name: 'Ust-Vir', lon: uv.lon, lat: uv.lat, mark: [uv.lon, uv.lat], off: 0, cell: nearestSea(uv.lon, uv.lat).cell,
      quays: { oil: 'the oil jetty', roro: 'the ro-ro berth', cargo: 'the deep-water quay' }, note: 'the port at the Vir\'s mouth: the railhead for the fuel, where the Compact lands' }];
    P.compact.forEach((c     , i        ) => {
      const q = nearestSea(c.at[0], c.at[1]);
      list.push({ key: c.key, name: c.name, nu: true, coast: c.name, nth: ORD[i] + ' coast', lon: q.lon, lat: q.lat, mark: c.at, off: q.d, cell: q.cell,
        quays: { oil: 'the oil berth', roro: 'the quay', cargo: 'the quay' } });
    });
    /* each port's dredged channel, its fairway buoy, and its roads */
    for (const p of list) {
      p.fair = fairway(p.lon, p.lat);
      p.chan = { depth: DREDGE, len: p.fair.len, est: true };
      p.roads = Math.max(ROADS, p.fair.len + OUT);
    }
    PORTS = { list, by: Object.fromEntries(list.map((p     ) => [p.key, p])) };
    return PORTS;
  };
  /* the nearest water deep enough for a laden ship, in the sea's own body of deep water, that a straight channel from the
     quay reaches without crossing land (proved every 200 m): the fairway buoy, at that cell's middle */
  function fairway(lon        , lat        )      {
    const G = grid(), c           = [];
    for (let k = 0; k < G.W * G.H; k++) if (G.comp[k] === G.main) c.push(k);
    const pt = (k        ) => { const i = k % G.W, j = (k - i) / G.W; return [G.lon(i), G.lat(j)]; };
    const d = new Map                (); for (const k of c) { const q = pt(k); d.set(k, hav(lon, lat, q[0], q[1])); }
    c.sort((a, b) => d.get(a)  - d.get(b)  || a - b);
    for (let n = 0; n < Math.min(c.length, 600); n++) {
      const q = pt(c[n]); if (atSea([lon, lat], q, 200)) return { lon: q[0], lat: q[1], cell: c[n], len: d.get(c[n])  };
    }
    const q = pt(c[0]); return { lon: q[0], lat: q[1], cell: c[0], len: d.get(c[0]) , blocked: true };
  }
  /* the great circle from a to b at sea all the way (sampled every `step` metres) */
  function atSea(a          , b          , step        )          {
    const n = Math.max(1, Math.ceil(hav(a[0], a[1], b[0], b[1]) / step));
    for (let q = 1; q < n; q++) { const p = slerp(a[0], a[1], b[0], b[1], q / n); if (!isSeaPt(p[0], p[1])) return false; }
    return true;
  }

  /* ---- A* over the grid --------------------------------------------------------------------------------------- */
  function astar(s        , g        )                  {
    const G = grid(), W = G.W, N = W * G.H, gs = new Float64Array(N).fill(Infinity), came = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
    /* near-shore water costs up to seven times open water, so a lane takes the middle of a strait and comes inshore only
       for its quays (EST: the weight is ours) */
    const pen = (k        ) => { const d = G.dist[k]; if (d >= MARGIN) return 1; const f = 1 - d / MARGIN; return 1 + 6 * f * f; };
    const gi = g % W, gj = (g - gi) / W, glon = G.lon(gi), glat = G.lat(gj), dy = GB.dLat * 111.2;
    const hf = (k        ) => { const i = k % W, j = (k - i) / W, la = G.lat(j); return Math.hypot((G.lon(i) - glon) * 111.32 * Math.cos((la + glat) / 2 * RAD), (la - glat) * 111.2); };
    /* a binary heap of (f, cell) */
    const hk           = [], hc           = [];
    const push = (f        , c        ) => { hk.push(f); hc.push(c); let i = hk.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (hk[p] <= hk[i]) break; [hk[p], hk[i]] = [hk[i], hk[p]]; [hc[p], hc[i]] = [hc[i], hc[p]]; i = p; } };
    const pop = ()         => { const c = hc[0], lk = hk.pop() , lc = hc.pop() ; if (hk.length) { hk[0] = lk; hc[0] = lc; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < hk.length && hk[l] < hk[m]) m = l; if (r < hk.length && hk[r] < hk[m]) m = r; if (m === i) break; [hk[m], hk[i]] = [hk[i], hk[m]]; [hc[m], hc[i]] = [hc[i], hc[m]]; i = m; } } return c; };
    gs[s] = 0; push(hf(s), s);
    while (hk.length) {
      const c = pop(); if (closed[c]) continue; closed[c] = 1;
      if (c === g) break;
      const i = c % W, j = (c - i) / W, dx = GB.dLon * 111.32 * Math.cos(G.lat(j) * RAD);
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
        if (!a && !b) continue;
        const ii = i + a, jj = j + b; if (ii < 0 || jj < 0 || ii >= W || jj >= G.H) continue;
        const k = jj * W + ii; if (!G.nav[k] || closed[k]) continue;
        /* a diagonal step only where both cells beside it are deep too: it passes through their shared corner */
        if (a && b && (!G.nav[j * W + ii] || !G.nav[jj * W + i])) continue;
        const ng = gs[c] + Math.hypot(a * dx, b * dy) * (pen(c) + pen(k)) / 2;
        if (ng < gs[k]) { gs[k] = ng; came[k] = c; push(ng + hf(k), k); }
      }
    }
    if (!isFinite(gs[g])) return null;
    const path           = []; for (let k = g; k >= 0; k = came[k]) { path.unshift(k); if (k === s) break; }
    return path;
  }
  /* is the great circle from a to b at sea, deep enough, and never nearer land than `room` km? Sampled every
     `step` metres; each sample's own point is tested, not only its cell (a cell is deep at its middle, and the coast or
     the shoal can run through its edge, and the sheet's cells are 2 km: 7.37's first lanes, tested every 2 km, cut the
     corners of a town and a kilometre of dunes at the Vir's mouth) */
  function clear(a          , b          , room        , step        )          {
    const G = grid(), D = need(), d = hav(a[0], a[1], b[0], b[1]), n = Math.max(1, Math.ceil(d / step));
    for (let q = 1; q < n; q++) {
      const p = slerp(a[0], a[1], b[0], b[1], q / n), c = cellOf(p[0], p[1]);
      if (c >= 0 && (!G.nav[c] || G.dist[c] < room)) return false;
      if (!isSeaPt(p[0], p[1]) || depthAt(p[0], p[1]) < D) return false;
    }
    return true;
  }

  /* ---- a lane ------------------------------------------------------------------------------------------------ */
  const LANES = new Map             ();
  const LSTEP = 5000;                        // metres between a lane's samples
  SEA.lane = function (a        , b        )      {
    const key = a + '>' + b; if (LANES.has(key)) return LANES.get(key);
    /* found one way only (the ports' keys in order), the other its reverse: the same lane whichever is asked first */
    if (a > b) { const r = reverse(SEA.lane(b, a)); LANES.set(key, r); return r; }
    const PT = SEA.ports(); if (!PT) return null;
    const pa = PT.by[a], pb = PT.by[b]; if (!pa || !pb) return null;
    /* from fairway buoy to fairway buoy over the deep water (the first cell's middle is the buoy itself, so the lane
       leaves the channel's end and does not double back to a cell's middle) */
    const cells = astar(pa.fair.cell, pb.fair.cell); if (!cells) return null;
    const G = grid(), cp = (k        ) => { const i = k % G.W, j = (k - i) / G.W; return [G.lon(i), G.lat(j)]; };
    /* pulled tight: from each waypoint, the furthest cell the great circle reaches clear, keeping the cells' own clearance.
       Every cell is tried at 2 km, and the furthest that passes is proved at 100 m (or the next furthest, and so on) */
    const way             = [[pa.lon, pa.lat], cp(cells[0])];
    let i = 0;
    const rough               = [];
    while (i < cells.length - 1) {
      const cand             = []; let miss = 0, room = G.dist[cells[i]];
      for (let j = i + 1; j < cells.length; j++) {
        room = Math.min(room, G.dist[cells[j]]);
        const r = Math.min(MARGIN, room) - 1;
        if (clear(cp(cells[i]), cp(cells[j]), r, 2000)) { cand.push([j, r]); miss = 0; } else if (++miss > 60) break;
      }
      let best = -1;
      for (let c = cand.length - 1; c >= 0 && best < 0; c--) if (clear(cp(cells[i]), cp(cells[cand[c][0]]), cand[c][1], 100)) best = cand[c][0];
      /* none keeps the margin all the way at 100 m: the next cell, the margin let go (it is a preference, the water is not);
         a chord that is not even at sea and deep enough is kept and listed, so a test can see it never happens */
      if (best < 0) { best = i + 1; if (!clear(cp(cells[i]), cp(cells[best]), 0, 100)) rough.push([cp(cells[i]), cp(cells[best])]); }
      way.push(cp(cells[best])); i = best;
    }
    way.push([pb.lon, pb.lat]);
    /* the legs as great circles, a sample every 5 km */
    const lo           = [], la           = [], s           = [];
    let acc = 0;
    for (let k = 0; k < way.length - 1; k++) {
      const p = way[k], q = way[k + 1], d = hav(p[0], p[1], q[0], q[1]); if (d < 1) continue;
      const m = Math.max(1, Math.ceil(d / LSTEP));
      for (let u = lo.length ? 1 : 0; u <= m; u++) { const r = slerp(p[0], p[1], q[0], q[1], u / m); if (lo.length) acc += hav(lo[lo.length - 1], la[la.length - 1], r[0], r[1]); lo.push(r[0]); la.push(r[1]); s.push(acc); }
    }
    /* the channels' lengths along the lane: the first leg is the one out, the last the one in */
    const L = make(a, b, lo, la, s, way, hav(way[0][0], way[0][1], way[1][0], way[1][1]), hav(way[way.length - 2][0], way[way.length - 2][1], pb.lon, pb.lat));
    L.rough = rough;
    LANES.set(key, L);
    return L;
  };
  function make(a        , b        , lo          , la          , s          , way            , chanA        , chanB        )      {
    const n = lo.length, hd = new Float64Array(n);
    for (let i = 0; i < n; i++) { const j = Math.min(n - 1, i + 1), k = j === i ? i - 1 : i; hd[i] = bearing(lo[k], la[k], lo[j], la[j]); }
    return { from: a, to: b, n, len: s[n - 1], lon: Float64Array.from(lo), lat: Float64Array.from(la), s: Float64Array.from(s), hdg: hd, way, chanA, chanB };
  }
  function reverse(L     )      {
    const lo = Array.from(L.lon                ).reverse(), la = Array.from(L.lat                ).reverse(), s = Array.from(L.s                ).reverse().map((v        ) => L.len - v);
    const R = make(L.to, L.from, lo, la, s, L.way.slice().reverse(), L.chanB, L.chanA); R.rough = L.rough;
    return R;
  }
  /* where a lane is s metres along: {lon, lat, hdg (degrees from north, the way of travel)} */
  SEA.laneAt = function (L     , s        )      {
    const S = L.s; if (s <= 0) return { lon: L.lon[0], lat: L.lat[0], hdg: L.hdg[0] };
    if (s >= L.len) return { lon: L.lon[L.n - 1], lat: L.lat[L.n - 1], hdg: L.hdg[L.n - 1] };
    let lo = 0, hi = L.n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] <= s) lo = m; else hi = m; }
    const f = S[hi] > S[lo] ? (s - S[lo]) / (S[hi] - S[lo]) : 0;
    return { lon: L.lon[lo] + (L.lon[hi] - L.lon[lo]) * f, lat: L.lat[lo] + (L.lat[hi] - L.lat[lo]) * f, hdg: L.hdg[lo] };
  };

  /* ---- the weather at sea ------------------------------------------------------------------------------------- */
  /* how far the wind has blown over open water to reach a point: the great circle upwind until land, 5 km a step, up to
     600 km (a westerly in the Grey Sea's east has the sea's length behind it; an easterly at Ust-Vir has the shore) */
  SEA.fetchKm = function (lon        , lat        , fromDeg        )         {
    for (let d = 5000; d <= 600000; d += 5000) { const p = dest(lon, lat, fromDeg, d); if (!seaAt(p[0], p[1])) return d / 1000; }
    return 600;
  };
  /* the weather there: the wind over the sea from the atlas's pressure systems at this place and minute (seaWind, its
     direction where it blows from), and the day's kind and visibility from its 1 degree region's day (kept so) */
  const WX = new Map             ();
  function wxAt(lon        , lat        , t        )      {
    const zone = Math.round(lon / 15), key = Math.floor(lon) + ':' + Math.floor(lat) + ':' + Math.floor((t + zone * 3600) / DAY);
    let w = WX.get(key);
    if (!w) { const x = AT().weather({ lat: Math.floor(lat) + 0.5, lon: Math.floor(lon) + 0.5, elev: 0, sea: 0, zone }, t); w = { kind: x.kind, visKm: x.visKm }; WX.set(key, w); }
    const s = AT().seaWind(lat, lon, t);
    return { windMs: s.windMs, windDir: s.windDir, hPa: s.hPa, kind: w.kind, visKm: w.visKm };
  }

  /* ---- the sailing list (a DRAFT from the lore) ------------------------------------------------------------------ */
  /* every: hours between booked sailings; first: hours after the sea's first day begins; kinds: what of the railhead's
     needs it brings (by the loads' works on that coast); tankers sail when full */
  const SAILINGS        = [
    { key: 'C-roro', side: 'coalition', cls: 'roro', ships: ['Holmness', 'Saltcote'], from: 'english', to: 'ustvir', every: 60, first: 12, works: 'arsenal',
      why: 'armour for the west bank\'s line, from the Compact\'s arsenal on the second coast' },
    { key: 'C-ammo', side: 'coalition', cls: 'freighter', ships: ['Wadloper', 'Skylge'], from: 'frisian', to: 'ustvir', every: 48, first: 8, works: 'coastfill',
      why: 'ammunition for the west bank\'s line, from the filling works on the fourth coast' },
    { key: 'C-stores', side: 'coalition', cls: 'freighter', ships: ['Zeeweert'], from: 'dutch', to: 'ustvir', every: 120, first: 10, works: 'victual',
      why: 'stores for the west bank\'s line, from the victualling yards on the third coast' },
    { key: 'Corridor-oil', side: 'meridian', cls: 'tanker', ships: ['Buran', 'Purga', 'Sukhovei', 'Moryana', 'Afganets', 'Karaburan', 'Shurgan', 'Viyuga'],
      from: 'ustvir', to: null, works: null, why: 'the Corridor Guarantee: the six coasts\' winter fuel' }
  ];
  SEA.SAILINGS = SAILINGS; SEA.RATE = RATE; SEA.LANE_M = LANE_M;
  const TANKER_TURN = ['scots', 'english', 'dutch', 'frisian', 'danish', 'norwegian'];

  /* the world's stream (freight.ts's hash), with the sea's own salt */
  function stream(str        )               { let s = FR().hash('sea:' + str) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const WHY = ['alongside', 'at anchor', 'service', 'eased', 'power', 'harbour', 'approach', 'stopped', 'shifting'];
  const WHYI                         = Object.fromEntries(WHY.map((w, i) => [w, i]));

  /* ---- a sea for a freight world --------------------------------------------------------------------------------- */
  SEA.attach = function (W     )      {
    const PT = SEA.ports(), F = FR(); if (!PT || !SH() || !AT() || !F) return null;
    const Z      = { W, seed: W.seed, ships: []         , voyages: []         , quays: new Map             (), depot: new Map               (),
      farm: []         , farmHead: 0, firstParcel: Infinity, dayFirst: W.first - SPIN, dayDone: W.first - SPIN - 1, lanes: []         , laneIx: new Map                (),
      book: {}                          , tankerTurn: 0, nVoy: 0, opening: 0, byId: new Map             (), days: new Map               (),
      anch: new Map               (), arrivals: []         , faults: []          };
    Z.t0 = dayStart(Z.dayFirst); Z.t = Z.t0;
    const laneIx = (a        , b        ) => { const k = a + '>' + b; let i = Z.laneIx.get(k); if (i == null) { i = Z.lanes.length; Z.lanes.push(SEA.lane(a, b)); Z.laneIx.set(k, i); } return i; };
    Z.laneIdx = laneIx;
    /* the railhead's needs, a day, of what each coast's works make (the Compact's loaded trains: freight.ts SERVICES) */
    const need                         = {};
    for (const S of F.SERVICES) if (S.side === 'coalition' && !S.empty) for (const [k, n] of S.make) { const L = F.LOADS[k]; if (!L.coastWorks) continue; need[k] = (need[k] || 0) + S.n * n * (L.per || 1); }
    Z.need = need;
    let ix = 0;
    for (const svc of SAILINGS) {
      /* what each sailing brings, in the steady way of things: the railhead's issue between sailings (the manifest is
         called forward as she loads, below; this is what her loading time is reckoned on) */
      if (svc.works) { svc.kinds = Object.keys(need).filter(k => F.LOADS[k].coastWorks === svc.works); svc.nominal = svc.kinds.reduce((m        , k        ) => m + need[k] * svc.every / 24 * F.LOADS[k].mass, 0); }
      Z.book[svc.key] = 0;
      svc.ships.forEach((name        , k        ) => {
        const C = SH().CLASSES[svc.cls];
        const ship      = { key: name, name, nu: true, cls: svc.cls, C, side: svc.side, svc, home: svc.from, ix: ix++, st: { v: 0, P: 0, astern: false, why: 'at anchor' },
          h: SH().hull(svc.cls, 0), phase: 'roads', voy: null, voys: []         , track: []            , since: Z.t0 + k, wx: null, wxAt: -1e18 };
        Z.ships.push(ship);
      });
    }
    /* each ship begins at anchor off her home port, back from her last trade in ballast, and asks for her berth */
    for (const s of Z.ships) beginAtRoads(Z, s, Z.t0);
    Z.runTo = (d        ) => runTo(Z, d);
    Z.issue = (key        , works     , tMade        , tLatest        ) => issue(Z, key, works, tMade, tLatest);
    Z.trainIn = (tr     ) => trainIn(Z, tr);
    Z.at = (t        ) => { W.ensure(t + 8 * 3600); return Z.ships.map((s     ) => ({ ship: s, ...posAt(Z, s, t) })); };
    /* a ship's card, or a voyage's (given the voyage) */
    Z.card = (sv     , t        ) => { W.ensure(t + 8 * 3600); return sv.ship ? card(Z, sv.ship, t, sv) : card(Z, sv, t); };
    Z.find = (key        ) => Z.ships.find((s     ) => s.key === key) || Z.byId.get(key) || null;
    Z.parcelLines = (ld     , t        ) => parcelLines(Z, ld, t);
    Z.quayOf = (port        , cls        ) => quay(Z, port, cls);
    /* (The sky wave 7.41) the ships' radio watch, their position reports to their owners' coast stations (coast-radio.ts):
       worked only when a card or the map asks, and nothing here waits on it */
    Z.radio = root.CinderCoastRadio && root.CinderCoastRadio.watch ? root.CinderCoastRadio.watch(Z) : null;
    return Z;
  };

  /* ---- quays ----------------------------------------------------------------------------------------------- */
  function quay(Z     , port        , cls        )      {
    const P = SEA.ports().by[port], name = P.quays[cls === 'tanker' ? 'oil' : cls === 'roro' ? 'roro' : 'cargo'], k = port + ':' + name;
    let q = Z.quays.get(k); if (!q) { q = { key: k, port, name, busy: null, queue: []         , log: []          }; Z.quays.set(k, q); }
    return q;
  }
  /* a ship asks for her berth from tWant on: given at once if the quay is free and nobody is waiting for it */
  function ask(Z     , s     , q     , t        , tWant        )       {
    s.quay = q; s.granted = false; s.asked = t;
    q.queue.push({ s, t, want: tWant });
    grantFree(q, t);
  }
  /* the harbour master: a free quay goes to the first who asked of those whose time has come */
  function grantFree(q     , t        )       {
    if (q.busy) return;
    let best      = null;
    for (const e of q.queue) { if (e.want > t) continue; const k = Math.max(e.t, e.want); if (!best || k < Math.max(best.t, best.want) || (k === Math.max(best.t, best.want) && e.s.ix < best.s.ix)) best = e; }
    if (!best) return;
    q.queue.splice(q.queue.indexOf(best), 1);
    q.busy = best.s; best.s.granted = true; best.s.tGrant = t;
    q.log.push({ ship: best.s.key, a: t, b: Infinity, asked: best.t, want: best.want });
  }
  function release(q     , t        )       { const e = q.log[q.log.length - 1]; if (e) e.b = t; q.busy = null; grantFree(q, t); }

  /* ---- the roads ---------------------------------------------------------------------------------------------- */
  /* a port's anchorage: spots along the approach from the roads outward, SPOT apart; a ship takes the first free one when
     she knows she must wait, and gives it up when she is given her berth */
  function takeSpot(Z     , port        , s     )         {
    let a = Z.anch.get(port); if (!a) Z.anch.set(port, a = []);
    let k = a.indexOf(null); if (k < 0) { k = a.length; a.push(null); }
    a[k] = s; s.spot = k; s.spotAt = port;
    return k;
  }
  function freeSpot(Z     , s     )       {
    if (s.spot == null) return;
    const a = Z.anch.get(s.spotAt); if (a && a[s.spot] === s) a[s.spot] = null;
    s.spot = null; s.spotAt = null;
  }
  /* where on her lane a spot is (metres from the lane's start) */
  const spotU = (L     , port        , k        ) => L.len - SEA.ports().by[port].roads - k * SPOT;
  /* the harbour's speeds ahead of a ship u metres along her lane: the dock's within HARB of either quay, the channel's to
     either fairway buoy (each 0 inside, else the metres to where it begins) */
  function limits(L     , u        )        {
    return [{ d: u < HARB ? 0 : Math.max(0, L.len - HARB - u), v: VHARB }, { d: u < L.chanA ? 0 : Math.max(0, L.len - L.chanB - u), v: VCHAN }];
  }
  /* the sea's first day: a ship lies at anchor off her home port, at the end of a ballast leg from the other end of her
     trade (a tanker, from the coast she last served), and asks for her berth for her loading time */
  function beginAtRoads(Z     , s     , t        )       {
    const home = s.home, other = s.C.key === 'tanker' ? TANKER_TURN[s.ix % 6] : s.svc.to;
    const v = newVoyage(Z, s, other, home, false, t); v.before = true;
    const L = Z.lanes[v.lane], k = takeSpot(Z, home, s);
    s.u = spotU(L, home, k); s.st.v = 0; s.tRoadsAt = t; v.tRoads = t;
    const want = s.C.key === 'tanker' ? t : Math.max(t, booking(Z, s)), q = quay(Z, home, s.cls);
    v.events.push({ t, what: 'anchored in the roads off ' + v.toName, where: null, why: 'lying there in ballast when the sea\'s record begins' });
    rec(Z, s, t, s.u, v.lane, 'at anchor');
    ask(Z, s, q, t, want);
  }

  /* ---- voyages ----------------------------------------------------------------------------------------------- */
  function newVoyage(Z     , s     , from        , to        , laden         , t        )      {
    const P = SEA.ports().by;
    const v      = { id: s.key + '/' + (s.voys.length + 1), no: ++Z.nVoy, ship: s, from, to, fromName: P[from].name, toName: P[to].name, laden, svc: s.svc, tStart: t,
      lane: Z.laneIdx(from, to), cargo: { units: []         , parcels: []         , opening: 0, m3: 0, t: 0 }, events: []         , tSail: null, tRoads: null, tGrant: null, tAlong: null, tWork1: null };
    Z.voyages.push(v); Z.byId.set(v.id, v); s.voys.push(v); s.voy = v;
    return v;
  }
  /* a ship at her loading port makes ready her next laden voyage: an inbound ship takes the next booked sailing of her
     service; a tanker the next coast on the list (when she berths) */
  function beginLaden(Z     , s     , t        )       {
    const svc = s.svc;
    if (s.C.key === 'tanker') {
      newVoyage(Z, s, 'ustvir', TANKER_TURN[Z.tankerTurn % 6], true, t); Z.tankerTurn++;
      s.tWant = t;
    } else {
      const tWant = booking(Z, s), b = s.nextBook; s.nextBook = null;
      const man = manifest(Z, s);
      const v = newVoyage(Z, s, svc.from, svc.to, true, t);
      v.booked = b.tb; v.sailingNo = b.k + 1;
      for (const [key, n] of man) v.cargo.units.push(...Array.from({ length: n }, (_, i) => ({ key, i, voy: v, mass: FR().LOADS[key].mass, tAboard: null, tLanded: null, load: false, ld: null })));
      v.cargo.t = v.cargo.units.reduce((m        , u     ) => m + u.mass, 0);
      s.tWant = tWant;
    }
  }
  /* what the depot calls forward for a sailing: up to the issue until the next sailing and four days in hand, less what is
     in store and afloat for it, and never less than half a sailing's issue (a booked sailing is not sailed empty; above
     the mark the stock still falls by half a sailing's issue a sailing); scaled down together if it would pass her
     deadweight or her lane metres */
  function manifest(Z     , s     )        {
    const svc = s.svc, F = FR(), out        = [];
    for (const k of svc.kinds) {
      let pipe = 0;
      for (const v of Z.voyages) if (v.laden && v.svc === svc) for (const u of v.cargo.units) if (u.key === k && !u.load) pipe++;
      out.push([k, Math.max(Math.ceil(0.5 * Z.need[k] * svc.every / 24), Math.ceil(Z.need[k] * (svc.every + KEEP) / 24 - pipe))]);
    }
    const C = s.C, t = out.reduce((m, e) => m + e[1] * F.LOADS[e[0]].mass, 0), lane = out.reduce((m, e) => m + e[1] * (LANE_M[e[0]] || 0), 0);
    const f = Math.min(1, C.cap.t ? C.cap.t / Math.max(1, t) : 1, C.cap.lane ? C.cap.lane / Math.max(1, lane) : 1);
    return f < 1 ? out.map(e => [e[0], Math.floor(e[1] * f)]) : out;
  }
  /* an inbound ship's next booked sailing (reserved when she first asks for the quay to load for it), and the time she
     must be at the quay to have its manifest aboard by then: its loading at the quay's rate, the lines, and an hour */
  function booking(Z     , s     )         {
    const svc = s.svc;
    if (!s.nextBook) {
      const k = Z.book[svc.key]++, tb = Z.t0 + (svc.first + k * svc.every) * 3600;
      s.nextBook = { k, tb, mass: svc.nominal };
    }
    const hrs = s.nextBook.mass / RATE[s.C.key === 'roro' ? 'roroLoad' : 'cargoLoad'];
    return s.nextBook.tb - hrs * 3600 - BERTH - 3600;
  }

  /* ---- the run: every ship a minute at a time ------------------------------------------------------------------ */
  function runTo(Z     , d        )       {
    if (d <= Z.dayDone) return;
    const tEnd = dayStart(d + 1);
    while (Z.t < tEnd) {
      const t = Z.t;
      /* in sailing order: the ship whose voyage began first goes first */
      const order = Z.ships.slice().sort((a     , b     ) => (a.voy ? a.voy.tStart : 0) - (b.voy ? b.voy.tStart : 0) || a.ix - b.ix);
      for (const s of order) stepShip(Z, s, t);
      for (const q of Z.quays.values()) grantFree(q, t + DT);
      Z.t = t + DT;
    }
    Z.dayDone = d;
  }
  function rec(Z     , s     , t        , u        , laneI        , why         )       {
    const w = s.wx || { windMs: 0, windDir: 0, Hs: 0 };
    s.track.push(t, laneI, u, s.st.v, w.windMs, w.windDir, w.Hs, WHYI[why || s.st.why] ?? 2);
  }
  function stepShip(Z     , s     , t        )       {
    const v = s.voy, L = Z.lanes[v.lane];
    switch (s.phase) {
      case 'roads':
        if (s.granted) {
          freeSpot(Z, s);
          v.events.push({ t, what: 'given the berth', where: s.quay.name + ' at ' + v.toName, waited: t - s.tRoadsAt });
          v.tGrant = t; s.phase = 'heave'; s.until = t + HEAVE; rec(Z, s, t, s.u, v.lane, 'shifting');
        }
        return;
      case 'heave':
        if (t >= s.until) { s.phase = 'sea'; s.target = L.len; rec(Z, s, t, s.u, v.lane, 'harbour'); }
        return;
      case 'berth':
        if (t >= s.until) startWork(Z, s, t, v.to === s.home && !v.laden ? 'load' : 'discharge');
        return;
      case 'work': work(Z, s, t); return;
      case 'unberth':
        if (t >= s.until) {
          release(s.quay, t);
          s.phase = 'sea'; s.u = 0; s.st.v = 0; s.granted = false; s.asked = 0; s.target = spotU(Z.lanes[s.voy.lane], s.voy.to, 0); s.wxAt = -1e18;
          s.voy.tSail = t; s.voy.events.push({ t, what: 'sailed for ' + s.voy.toName, where: s.voy.fromName, late: s.voy.booked != null && t - s.voy.booked > 1800 ? t - s.voy.booked : null });
          /* kept by the day she sailed, as the trains are by the day they left */
          const dd = dayOf(t); let a = Z.days.get(dd); if (!a) Z.days.set(dd, a = []); a.push(s.voy);
          rec(Z, s, t, 0, s.voy.lane, 'harbour');
        }
        return;
      case 'sea': sail(Z, s, t, L); return;
    }
  }
  /* a minute at sea */
  function sail(Z     , s     , t        , L     )       {
    const v = s.voy, SHp = SH();
    if (t >= s.wxAt) {
      const p = SEA.laneAt(L, s.u), w = wxAt(p.lon, p.lat, t), f = SEA.fetchKm(p.lon, p.lat, w.windDir), ss = SHp.seaState(w.windMs, f);
      s.wx = { windMs: w.windMs, windDir: w.windDir, Hs: ss.Hs, Tp: ss.Tp, fetch: f, kind: w.kind }; s.wxAt = t + 1800;
    }
    const hd = SEA.laneAt(L, s.u).hdg, rel = ((((s.wx.windDir - hd) % 360) + 540) % 360 - 180) * RAD;
    const sea = { windMs: s.wx.windMs, windRel: rel, Hs: s.wx.Hs, Tp: s.wx.Tp, waveRel: rel };
    /* the harbour master, an hour or so out; told to wait, she makes for the first free spot in the roads */
    if (!s.asked && s.u >= spotU(L, v.to, 0) - CALL) {
      /* home in ballast, an inbound ship wants the quay for her next sailing's loading time; anyone else, now */
      const want = v.to === s.home && !v.laden && s.C.key !== 'tanker' ? Math.max(t, booking(Z, s)) : t;
      ask(Z, s, quay(Z, v.to, s.cls), t, want);
      if (!s.granted) s.target = spotU(L, v.to, takeSpot(Z, v.to, s));
    }
    if (s.granted) { s.target = L.len; freeSpot(Z, s); }
    /* a minute's way, in 5 s steps inside 1.5 km of where she must stop (a minute's step there would carry her past it).
       Her place is never held back at the mark: within 25 m of it at half a metre a second or less, the lines and the
       tugs (or the anchor) take the last of her way; past her spot in the roads she anchors where she stops; and a ship
       that came on at the quay faster than that would strike it, which is logged as the fault it is (none does) */
    let left = DT, arrived = false;
    const was = s.st.why;
    while (left > 1e-6 && !arrived) {
      const dt = s.target - s.u < NEAR ? Math.min(DTN, left) : left;
      SHp.master(s.st, s.h, { d: s.target - s.u, lim: limits(L, s.u) }, sea, dt);
      SHp.step(s.st, s.h, sea, dt);
      s.u += s.st.v * dt; left -= dt;
      if (s.u >= L.len && s.st.v > 0.5) {
        Z.faults.push({ ship: s.name, voyage: v.id, v: s.st.v, t: t + DT - left });
        v.events.push({ t: t + DT - left, what: 'struck the quay at ' + (s.st.v / SHp.KN).toFixed(1) + ' kn', where: s.quay.name + ' at ' + v.toName });
        s.u = L.len; arrived = true;
      } else arrived = s.target - s.u < 25 && s.st.v <= 0.5;
    }
    /* what the master did and why, in the log when it changes to or from weather (not every turn of the harbour's curve);
       on her service power, the speed it settles at in that sea, not hers of the moment (she may be working up still) */
    if (s.st.why !== was && (s.st.why === 'eased' || s.st.why === 'power' || ((was === 'eased' || was === 'power') && s.st.why === 'service')) && t - (s.lastWx || -1e9) > 3 * 3600) {
      s.lastWx = t;
      const kn = (x        ) => (x / SHp.KN).toFixed(1);
      v.events.push({ t, what: s.st.why === 'eased' ? 'eased to ' + kn(s.st.want) + ' kn for the sea' : s.st.why === 'power' ? 'making ' + kn(SHp.settle(s.h, s.h.econ, sea)) + ' kn on her service power' : 'back to her service speed',
        where: null, wx: { windMs: s.wx.windMs, windDir: s.wx.windDir, Hs: Math.round(s.wx.Hs * 10) / 10, fetch: s.wx.fetch, off: Math.round(Math.abs(rel) / RAD) } });
    }
    if (arrived) {
      const ta = t + DT - left;
      Z.arrivals.push({ ship: s.name, voyage: v.id, v: s.st.v, berth: s.target >= L.len - 1, t: ta });
      s.st.v = 0;
      if (s.target >= L.len - 1) {
        /* alongside: the lines have warped her the last few metres */
        s.u = L.len; v.tAlong = ta;
        v.events.push({ t: ta, what: 'alongside', where: s.quay.name + ' at ' + v.toName });
        s.phase = 'berth'; s.until = ta + BERTH; rec(Z, s, ta, s.u, v.lane, 'alongside');
      } else {
        /* at anchor in the roads where she stopped, waiting her turn */
        s.phase = 'roads'; s.tRoadsAt = ta; v.tRoads = ta;
        const q = s.quay, by = q.busy ? q.busy.name : null;
        v.events.push({ t: ta, what: 'anchored in the roads off ' + v.toName, where: null, why: by ? q.name + ' taken by the ' + by : 'awaiting her loading time' });
        rec(Z, s, ta, s.u, v.lane, 'at anchor');
      }
      return;
    }
    if (t - (s.lastRec || -1e9) >= REC) { s.lastRec = t; rec(Z, s, t + DT, s.u, v.lane); }
  }
  /* cargo work at the quay */
  function startWork(Z     , s     , t        , kind        )       {
    let v = s.voy;
    if (kind === 'load' && !v.laden) {
      /* home in ballast, alongside: the ballast voyage ends; the laden one begins */
      v.tWork1 = t; beginLaden(Z, s, t); v = s.voy;
      v.tAtQuay = t;
    }
    const r = stream(Z.seed + ':' + v.id), jit = 0.9 + 0.2 * r();
    s.phase = 'work'; s.workKind = kind;
    if (kind === 'load') {
      v.tLoad0 = t;
      v.events.push({ t, what: s.C.key === 'tanker' ? 'loading for ' + v.toName : 'loading', where: s.quay.name + ' at ' + v.fromName });
      if (s.C.key === 'tanker') { s.pump = t; s.idleSince = t; s.aboard = 0; }
      else {
        /* the manifest aboard in order, each unit at its time (a ro-ro's last aboard is first off) */
        const rate = RATE[s.C.key === 'roro' ? 'roroLoad' : 'cargoLoad'] / 3600 / jit;
        let tt = t; for (const u of v.cargo.units) { tt += u.mass / rate; u.tAboard = tt; }
        s.until = tt;
      }
    } else {
      v.tDis0 = t;
      v.events.push({ t, what: 'discharging', where: s.quay.name + ' at ' + v.toName });
      if (s.C.key === 'tanker') {
        const rate = RATE.oilDis / 3600 / jit; let tt = t;
        for (const p of v.cargo.parcels) { tt += p.m3 / rate; p.tOut = tt; }
        tt += v.cargo.opening / rate; s.until = tt;
      } else if (v.laden) {
        const rate = RATE[s.C.key === 'roro' ? 'roroDis' : 'cargoDis'] / 3600 / jit;
        const order = s.C.key === 'roro' ? v.cargo.units.slice().reverse() : v.cargo.units;
        let tt = t; for (const u of order) { tt += u.mass / rate; u.tLanded = tt; landed(Z, u); }
        s.until = tt;
      } else s.until = t;
    }
  }
  function work(Z     , s     , t        )       {
    const v = s.voy;
    if (s.workKind === 'load' && s.C.key === 'tanker') { if (!pumpOil(Z, s, t)) return; }
    else if (t < s.until) return;
    /* done */
    if (s.workKind === 'load') {
      v.tLoad1 = s.C.key === 'tanker' ? Math.max(t, s.pump) : Math.max(t, s.until);
      const what = s.C.key === 'tanker' ? 'loaded ' + Math.round(v.cargo.m3).toLocaleString('en-GB') + ' m3' : 'loaded ' + summary(v, v.tLoad1);
      v.events.push({ t: v.tLoad1, what, where: s.quay.name + ' at ' + v.fromName });
      s.h = SH().hull(s.cls, v.cargo.t);
    } else {
      v.tWork1 = Math.max(t, s.until || t);
      v.events.push({ t: v.tWork1, what: v.laden ? 'discharged' : 'cleared', where: s.quay.name + ' at ' + v.toName });
      /* the next voyage, in ballast, home */
      newVoyage(Z, s, v.to, s.home, false, v.tWork1);
      s.h = SH().hull(s.cls, 0);
    }
    s.phase = 'unberth'; s.until = t + UNBERTH;
  }
  /* a tanker at the oil jetty: the farm's parcels aboard first in first out, at the pumps' rate, as they come; she sails
     when the next will not go in, or when nothing has come for a day and she has something aboard (EST) */
  function pumpOil(Z     , s     , t        )          {
    const v = s.voy, cap = s.C.cap.m3 * 0.98, rate = RATE.oilLoad / 3600, tEnd = t + DT;
    let tp = Math.max(s.pump, t);
    while (tp < tEnd) {
      if (t < Z.firstParcel && Z.farmHead >= Z.farm.length) {
        /* until the world's first train is in, the farm's tanks hold what came before it */
        const m = Math.min(rate * (tEnd - tp), cap - v.cargo.m3); v.cargo.opening += m; v.cargo.m3 += m; Z.opening += m; tp = tEnd;
        if (cap - v.cargo.m3 < 1) { s.pump = tp; v.cargo.t = v.cargo.m3 * 0.86; return true; }
        continue;
      }
      const p = Z.farm[Z.farmHead];
      if (!p || p.tFarm > tEnd) { tp = tEnd; break; }
      if (v.cargo.m3 + p.m3 > cap) { s.pump = tp; v.cargo.t = mass(v); return tp <= tEnd; }
      const a = Math.max(tp, p.tFarm), b = a + p.m3 / rate;
      p.voy = v; p.tAboard = b; p.ld.sea.voyage = v.id; p.ld.sea.ship = s.name; p.ld.sea.tAboard = b;
      v.cargo.parcels.push(p); v.cargo.m3 += p.m3; Z.farmHead++; tp = b; s.idleSince = b;
    }
    s.pump = tp;
    if (v.cargo.m3 > 0 && t - s.idleSince > DAY) { v.cargo.t = mass(v); v.events.push({ t, what: 'sailing part-laden: nothing came to the farm for a day', where: null }); return true; }
    return false;
  }
  const mass = (v     ) => v.cargo.parcels.reduce((m        , p     ) => m + p.t, 0) + v.cargo.opening * 0.86;
  /* a unit landed at Ust-Vir: into the depot's book, by its kind, in the order it landed */
  function landed(Z     , u     )       {
    let a = Z.depot.get(u.key); if (!a) { a = []; a.head = 0; Z.depot.set(u.key, a); }
    let i = a.length; while (i > 0 && a[i - 1].tLanded > u.tLanded) i--;
    a.splice(i, 0, u);
  }
  /* (freight.ts) a load of the Compact's for a train: the oldest in the depot that came from its works' coast, was taken
     aboard at least a day after it was made, and landed by tLatest */
  function issue(Z     , key        , works     , tMade        , tLatest        )      {
    const a = Z.depot.get(key); if (!a) return null;
    while (a.head < a.length && a[a.head].load) a.head++;
    for (let i = a.head; i < a.length; i++) {
      const u = a[i]; if (u.tLanded > tLatest) break;
      if (u.load || u.voy.from !== works.coast || u.tAboard < tMade + DAY) continue;
      u.load = true;
      const v = u.voy;
      return { unit: u, voyage: v.id, ship: v.ship.name, cls: v.ship.C.name, from: v.fromName, quayFrom: quay(Z, v.from, v.ship.cls).name, quayTo: quay(Z, v.to, v.ship.cls).name,
        tAboard: u.tAboard, tSail: v.tSail, tArr: v.tRoads != null ? v.tRoads : v.tAlong, tLanded: u.tLanded };
    }
    return null;
  }
  /* (freight.ts) a Corridor train in at Ust-Vir: its tank wagons discharged to the farm, a wagon every five minutes from
     three quarters of an hour after it stops (EST: a rack's work), each its own parcel */
  function trainIn(Z     , tr     )       {
    if (tr.S.key !== 'Corridor' || !tr.run || !tr.run.arrived || tr.to !== 'Ust-Vir') return;
    let n = 0;
    for (const ld of tr.loads) {
      if (ld.key !== 'diesel' && ld.key !== 'fueloil') continue;
      const tFarm = tr.run.tEnd + 45 * 60 + (n++) * 300;
      ld.sea = { farm: tFarm };
      const p = { ld, m3: ld.qty, t: ld.mass, grade: ld.key, tFarm, tAboard: null, voy: null, tOut: null };
      let i = Z.farm.length; while (i > Z.farmHead && Z.farm[i - 1].tFarm > tFarm) i--;
      Z.farm.splice(i, 0, p);
      if (tFarm < Z.firstParcel) Z.firstParcel = tFarm;
    }
  }

  /* ---- where a ship is ---------------------------------------------------------------------------------------- */
  function posAt(Z     , s     , t        )      {
    const a = s.track, n = a.length / 8; if (!n) return null;
    let lo = 0, hi = n - 1;
    if (t <= a[0]) hi = 0; else if (t >= a[(n - 1) * 8]) lo = hi = n - 1;
    else while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a[m * 8] <= t) lo = m; else hi = m; }
    const i = lo * 8, j = hi * 8, f = a[j] > a[i] && a[j + 1] === a[i + 1] ? (t - a[i]) / (a[j] - a[i]) : 0;
    const L = Z.lanes[a[i + 1]], u = a[i + 2] + (a[j + 2] - a[i + 2]) * f, v = a[i + 3] + (a[j + 3] - a[i + 3]) * f;
    const p = SEA.laneAt(L, u), why = WHY[a[i + 7]] || 'service';
    const At = A(), xy = At && At.fromLatLon ? At.fromLatLon('vir', p.lat, p.lon) : null;
    const voy = voyAt(s, t), by = SEA.ports().by, near = by[u < L.len / 2 ? L.from : L.to].name;
    const state = why === 'at anchor' ? 'at anchor off ' + near : why === 'alongside' || ((u <= 1 || u >= L.len - 1) && v < 0.05) ? 'alongside at ' + near
      : why === 'shifting' ? 'shifting to her berth at ' + near : 'at sea';
    return { lon: p.lon, lat: p.lat, x: xy ? xy.x : null, y: xy ? xy.y : null, hdg: p.hdg, v, u, lane: L, why, state, voyage: voy,
      windMs: a[i + 4], windDir: a[i + 5], Hs: a[i + 6] };
  }
  function voyAt(s     , t        )      { let v = s.voys[0]; for (const w of s.voys) { if (w.tStart <= t) v = w; else break; } return v; }
  SEA.posAt = posAt;

  /* ---- what a ship's card says ------------------------------------------------------------------------------------- */
  /* what a voyage had aboard by t (a cargo still loading counts what is in her so far) */
  function summary(v     , t        )         {
    if (v.ship.C.key === 'tanker') {
      const g                         = {}; for (const p of v.cargo.parcels) if (p.tAboard <= t) g[p.grade] = (g[p.grade] || 0) + p.m3;
      const parts = Object.keys(g).map(k => Math.round(g[k]).toLocaleString('en-GB') + ' m3 of ' + FR().LOADS[k].label);
      if (v.cargo.opening > 1 && v.tLoad0 != null && v.tLoad0 <= t) parts.push(Math.round(v.cargo.opening).toLocaleString('en-GB') + ' m3 from the farm\'s stock before the first train');
      return parts.join(', ') || 'nothing yet';
    }
    const c                         = {}; for (const u of v.cargo.units) if (u.tAboard != null && u.tAboard <= t) c[u.key] = (c[u.key] || 0) + 1;
    return Object.keys(c).map(k => { const L = FR().LOADS[k]; return c[k] + ' ' + (L.prefix ? L.label + (c[k] > 1 ? 's' : '') : 'lots of ' + L.label); }).join(', ') || 'nothing yet';
  }
  /* a voyage's cargo at t: the loads it carried that have papers by then (a tanker's parcels aboard; an inbound ship's
     loads railed from the depot since), and for an inbound ship each kind's count aboard, in store and railed */
  function cargoOf(Z     , v     , t        )      {
    const F = FR(), loads        = [], lines        = [];
    if (v.ship.C.key === 'tanker') { for (const q of v.cargo.parcels) if (q.tAboard != null && q.tAboard <= t) loads.push(q.ld); }
    else {
      const c                      = {};
      for (const u of v.cargo.units) {
        const e = c[u.key] || (c[u.key] = { key: u.key, label: F.LOADS[u.key].label, n: 0, railed: 0, store: 0, aboard: 0 });
        e.n++;
        if (u.ld && u.ld.before[u.ld.before.length - 1].t <= t) { e.railed++; loads.push(u.ld); }
        else if (u.tLanded != null && u.tLanded <= t) e.store++; else if (u.tAboard != null && u.tAboard <= t) e.aboard++;
      }
      for (const k in c) lines.push(c[k]);
    }
    return { carrying: v.laden ? summary(v, t) : 'in ballast', loads, lines };
  }
  /* a ship's card at t (her voyage then, or the voyage asked for); in ballast, her last cargo as well, whose loads go on
     being railed from the depot after she has sailed */
  function card(Z     , s     , t        , vAsk      )      {
    const p = posAt(Z, s, t), v = vAsk || voyAt(s, t), F = FR(), SHp = SH(), hh = SHp.hull(s.cls, v.laden ? v.cargo.t : 0);
    const cg = cargoOf(Z, v, t), prev = s.voys[s.voys.indexOf(v) - 1];
    const last = !v.laden && prev && prev.laden ? { voyage: prev.id, from: prev.fromName, to: prev.toName, sailed: prev.tSail != null ? F.when(prev.tSail) : null, ...cargoOf(Z, prev, t) } : null;
    const kn = p ? p.v / SHp.KN : 0;
    const head = p ? Math.round(((p.windDir - p.hdg) % 360 + 540) % 360 - 180) : 0;
    const why = !p ? '' : p.why === 'service' ? 'holding her service speed of ' + s.C.service + ' kn'
      : p.why === 'eased' ? 'eased by her master for a ' + p.Hs.toFixed(1) + ' m sea ' + Math.abs(head) + ' degrees off the bow (wind ' + p.windMs.toFixed(0) + ' m/s)'
      : p.why === 'power' ? 'all her service power gives against a ' + p.Hs.toFixed(1) + ' m sea and a ' + p.windMs.toFixed(0) + ' m/s wind ' + Math.abs(head) + ' degrees off the bow'
      : p.why === 'harbour' ? 'at the harbour\'s speed, the pilot aboard' : p.why === 'approach' ? 'coming down for the roads or the berth'
      : p.why === 'at anchor' ? 'at anchor, waiting her turn' : p.why === 'alongside' ? 'alongside' : p.why === 'shifting' ? 'shifting berth' : '';
    const waited = v.events.filter((e     ) => e.t <= t && e.waited).map((e     ) => ({ where: e.where, min: Math.round(e.waited / 60) }));
    return {
      name: s.name, nu: s.nu, cls: s.C.name, side: F.SIDES[s.side], owner: F.SIDES[s.side].name, from: v.fromName, to: v.toName, laden: v.laden,
      carrying: cg.carrying, why: v.laden ? v.svc.why : 'in ballast, back for her next cargo', loads: cg.loads, lines: cg.lines, last,
      state: p ? p.state : '', v: p ? p.v : 0, kn, speedWhy: why, wx: p ? { windMs: p.windMs, windDir: p.windDir, Hs: p.Hs } : null,
      kmDone: p && v.tSail != null && t >= v.tSail ? (p.u / 1000) : 0, kmAll: Z.lanes[v.lane].len / 1000,
      sailed: v.tSail != null && v.tSail <= t ? FR().when(v.tSail) : null, booked: v.booked != null ? FR().when(v.booked) : null,
      mass: hh.mass, draught: hh.T, power: s.C.mcr, waited, events: v.events.filter((e     ) => e.t <= t), voyage: v.id,
      /* (7.41) her radio: when her station last heard her, on what, how well, and the sky then */
      radio: Z.radio ? Z.radio.card(s, t) : null
    };
  }
  /* (freight.ts papers) a Corridor wagon's fuel after its train: the farm, the tanker, the voyage, the coast */
  function parcelLines(Z     , ld     , t        )        {
    const out        = [], when = FR().when, S = ld.sea; if (!S) return out;
    const add = (tt               , what        , where               , ship         ) => { if (tt != null && tt <= t) out.push({ when: when(tt), what, where, ship: ship || null, t: tt }); };
    add(S.farm, 'discharged to the tank farm', 'Ust-Vir');
    const v = S.voyage ? Z.byId.get(S.voyage) : null;
    if (v) {
      const q = quay(Z, 'ustvir', 'tanker').name;
      add(S.tAboard, 'loaded aboard the tanker ' + v.ship.name, q + ' at Ust-Vir', v.ship.name);
      add(v.tSail, 'sailed for ' + v.toName + ' aboard the ' + v.ship.name, 'Ust-Vir', v.ship.name);
      add(v.tRoads != null ? v.tRoads : v.tAlong, 'arrived off ' + v.toName, null, v.ship.name);
      const p = v.cargo.parcels.find((x     ) => x.ld === ld);
      add(p ? p.tOut : null, 'discharged into the tanks at ' + v.toName, quay(Z, v.to, 'tanker').name + ' at ' + v.toName, v.ship.name);
    }
    return out;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* GENERATED from src/power-grid.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* power-grid.ts (The grid 7.303, piece A): the power network laid the way one is built.

   Senses 2.7 (power.ts) strung a line of poles down one side of every street and road, a lamp on most of them and a
   transformer can on every third or fourth, and joined the lines into trees fed from the map's edge. A 1000 m
   country window round a city held 680 poles and 227 transformers (one for every four houses), poles and lamps ran down
   the farm tracks between the fields, and a fault on any pole tripped the whole feeder. A network is built otherwise,
   and this lays it as it is built:

     WHERE LINES RUN  along the window's streets and roads, never its field tracks: nobody is supplied along them. A pole
                      site every D.pole metres down one side of each road, following its bends. On ground laid from a
                      world a site is in a built-up street when the middles of GRID.builtMin buildings are within
                      GRID.builtReach of it (one farm by a road is not a street); a district is a piece of a town, and
                      every street of it is the town's, built up. Out of the built-up streets a
                      line crosses open country on poles GRID.ruralSpan apart (EST, a wood-pole primary at 10 to 20 kV:
                      60 to 100 m). Where two roads' poles come within GRID.join of each other the lines can meet; a
                      street whose poles meet no other is joined to the nearest by a cable in the ground.
     THE LOAD         each building with rooms draws what its floor draws at the evening peak, after diversity (the
                      figure a street's transformer is sized by): GRID.wm2 watts a square metre by its kind (EST: a
                      house of 100 m2 about 1.8 kW), through its own service drop from the nearest pole of a built-up
                      street, no longer than GRID.dropReach.
     TRANSFORMERS     placed and rated by that load. The pole with the most load not yet served within GRID.lvReach of it
                      along the lines (EST: a low-voltage circuit is kept short enough to lose no more than about 5% of
                      its voltage) takes a transformer, which takes the load round it up to its largest rating; again,
                      until every load is served. Each house is then on the transformer nearest it along the lines,
                      and each transformer is rated the standard size above its load (GRID.sizes, 25 to 400 kVA): up
                      to GRID.pole1 kVA hung on its pole, above that on a platform between two poles.
     TWO CIRCUITS     the primary (medium voltage) runs from the feed to every transformer by the shortest way along the
                      lines; the secondary (low voltage, 400 V) from each transformer to its houses and down every
                      built-up street nearer it than any other, for the lamps. A pole carries either or both: the
                      primary on its cross-arm at the top (GRID.mvZ), the
                      secondary below it (GRID.lvZ). Street lamps hang on the secondary, in built-up streets.
     THE FEED         the primary comes in along the widest road that leaves the map, the one nearest the load; another
                      feeder for every GRID.feederMVA of load (EST, an overhead feeder at 10 to 20 kV), each on its own
                      breaker and recloser at the substation off the map.
     PROTECTION       those breakers on the trunk of each feeder; a fuse at the head of every branch of the primary off
                      the trunk, and off those branches; a fuse on each transformer's primary (its cutouts); a fuse on
                      each low-voltage circuit where it leaves its transformer; a fuse in each house. A fault is
                      cleared by the nearest of them above it (power.ts powerFault), so a cut street goes dark on its
                      own and the rest of the town only sees its lights blink.

   The records are power.ts's own (one network, power.ts's nodes and spans), with what the old layout did not have:
   a pole's two circuits (up and lvUp, mv and lv, cut and lvCut), the transformers (Pw.tx), the fused branches
   (Pw.spurs) and low-voltage circuits (Pw.circuits), and the orders the current is worked out in (Pw.mvOrder,
   Pw.lvOrder). S.gridModel.on = false lays the old network. Everything is drawn on the network's own stream (power.ts
   buildPower's rnd); nothing here touches the battle's dice. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim; if (!SIM) return;
  const S = SIM.Simulation, P = S.prototype;
  const GRID      = S.gridModel || (S.gridModel = {
    on: true,
    builtReach: 40, builtMin: 2, dropReach: 45, ruralSpan: 70, lvReach: 300, join: 24,
    sizes: [25, 50, 100, 160, 250, 400], pole1: 100, feederMVA: 4, pf: 0.95,
    mvZ: 9.6, lvZ: 7.5, mostFeeders: 3, feedApart: 200,
    wm2: { house: 18, apartment: 15, office: 30, school: 20, shop: 40, factory: 40, warehouse: 10, station: 30, church: 8, courtyard: 15 },
    wm2Else: 18
  });

  /* ---- small kit ------------------------------------------------------------------------------------------------- */

  function hash3(a        , b        , c        )         {
    let h = Math.imul((a | 0) ^ 0x7feb352d, 0x846ca68b) ^ Math.imul((b | 0) + 0x9e3779b9, 0x85ebca6b) ^ Math.imul((c | 0) + 0x165667b1, 0xc2b2ae35);
    h ^= h >>> 16; h = Math.imul(h, 0x21f0aaad); h ^= h >>> 15; h = Math.imul(h, 0x735a2d97); h ^= h >>> 15; return (h >>> 0) / 4294967296;
  }
  /* Points in square buckets, asked for those near a point. */
  function bucketsOf(cell        ) {
    const m = new Map                  (), key = (i        , j        ) => i * 100003 + j;
    return {
      add(x        , y        , v        ) { const k = key(Math.floor(x / cell), Math.floor(y / cell)); let a = m.get(k); if (!a) m.set(k, a = []); a.push(v); },
      near(x        , y        , r        , fn                     ) {
        const i0 = Math.floor((x - r) / cell), i1 = Math.floor((x + r) / cell), j0 = Math.floor((y - r) / cell), j1 = Math.floor((y + r) / cell);
        for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const a = m.get(key(i, j)); if (a) for (const v of a) fn(v); }
      }
    };
  }
  /* A binary heap of indices by a key, for the shortest ways along the lines. */
  function heapOf() {
    const id           = [], k           = [];
    return {
      get size() { return id.length; },
      push(i        , d        ) {
        id.push(i); k.push(d); let c = id.length - 1;
        while (c > 0) { const p = (c - 1) >> 1; if (k[p] <= k[c]) break; [id[p], id[c]] = [id[c], id[p]]; [k[p], k[c]] = [k[c], k[p]]; c = p; }
      },
      pop()         {
        const top = id[0], li = id.pop() , lk = k.pop() ;
        if (id.length) {
          id[0] = li; k[0] = lk; let c = 0;
          for (;;) { const l = 2 * c + 1, r = l + 1; let m = c; if (l < id.length && k[l] < k[m]) m = l; if (r < id.length && k[r] < k[m]) m = r; if (m === c) break; [id[m], id[c]] = [id[c], id[m]]; [k[m], k[c]] = [k[c], k[m]]; c = m; }
        }
        return top;
      }
    };
  }
  /* The shortest ways along the lines from every source at once: each site's distance, the source it is nearest, the
     site before it on the way (and whether that span is in the ground), out to `reach`. */
  function ways(adj       , sources          , reach        ) {
    const n = adj.length, dist = new Float64Array(n).fill(Infinity), from = new Int32Array(n).fill(-1), owner = new Int32Array(n).fill(-1), ug = new Uint8Array(n);
    const H = heapOf();
    for (const s of sources) { dist[s] = 0; owner[s] = s; H.push(s, 0); }
    while (H.size) {
      const i = H.pop();
      for (const e of adj[i]) {
        const d = dist[i] + e.w;
        if (d < dist[e.j] && d <= reach) { dist[e.j] = d; from[e.j] = i; owner[e.j] = owner[i]; ug[e.j] = e.ug ? 1 : 0; H.push(e.j, d); }
      }
    }
    return { dist, from, owner, ug };
  }

  /* ---- the load -------------------------------------------------------------------------------------------------- */

  /* A building's evening peak after diversity, kW: its rooms' floor at its kind's watts a square metre. A ruined or
     roofless building draws nothing. */
  function loadOf(b     )         {
    if (b.ruined || b.roofless || !b.rooms) return 0;
    let a = 0;
    for (const r of b.rooms) { if (r.kind === 'stairs') continue; a += Math.max(0, (r.x1 - r.x0) * (r.y1 - r.y0)); }
    return a * (GRID.wm2[b.kind] ?? GRID.wm2Else) / 1000;
  }
  S.gridLoadOf = loadOf;
  /* The standard rating above a load, kVA (the largest if it is past them all). */
  function ratingOf(kw        )         { const kva = kw / GRID.pf; for (const s of GRID.sizes) if (s >= kva) return s; return GRID.sizes[GRID.sizes.length - 1]; }

  /* ---- the layout ------------------------------------------------------------------------------------------------ */

  /* Lays the network into Pw (power.ts buildPower's record), with its node and light makers. Returns null when there
     is nothing to lay (no road that carries a line, no load), and power.ts makes an empty network. */
  P.layGrid = function (           Pw     , D     , rnd              , mk     )      {
    if (!GRID.on) return null;
    const sim = this, W = this.map.w, H = this.map.h, seed = this.operationSeed | 0;
    const RB = S.roadBeds, dOn = !!(RB && RB.drainsOn && RB.drainOf && RB.drainsOn(this));
    const roads = (this.roads || []).filter((r     ) => !r.circuit && r.cls !== 'motorway' && !r.slip && r.deck == null && !r.track && r.points && r.points.length >= 2);
    if (!roads.length) return null;
    const inMap = (x        , y        ) => x > 1 && y > 1 && x < W - 1 && y < H - 1;

    /* The buildings that draw, and where every building stands (a street is built up by its buildings, lived in or not). */
    const blds = (this.buildings || []).filter((b     ) => b.rooms && b.rooms.length), all = this.buildings || [];
    const bB = bucketsOf(32);
    all.forEach((b     , i        ) => bB.add(b.x, b.y, i));

    /* A district, or any map that is not a window of a world, is a piece of a town: every street of it is the town's,
       built up and lit, whoever lives along the part of it on the map. Ground laid from a world (country-scale.ts, the
       war's battles) is the whole country, and its open roads are open. */
    const wholeTown = !(this.countryWorld || this.compactLayout === 'war');
    /* Pole sites down each road, one side of it, following its bends. */
    const site        = [];
    roads.forEach((r     , ri        ) => {
      const pts = r.points, side = hash3(ri, 7, seed) < 0.5 ? -1 : 1;
      const verge = dOn && RB.drainOf(this, r) ? RB.drainOf(this, r)[1] : 0, off = (r.width || 4.5) / 2 + (verge > 0 ? Math.min(1.3, verge * 0.6) : 1.3);
      const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const len = cum[cum.length - 1]; if (len < 20) return;
      const n = Math.max(2, Math.round(len / D.pole)), step = len / n;
      let seg = 0, last = -Infinity;
      const mine        = [];
      for (let t = step * (0.25 + rnd() * 0.5); t < len - 2; t += step * (0.88 + rnd() * 0.24)) {
        while (seg < pts.length - 2 && cum[seg + 1] < t) seg++;
        const a = pts[seg], b = pts[seg + 1], sl = (cum[seg + 1] - cum[seg]) || 1, u = (t - cum[seg]) / sl;
        const ux = (b[0] - a[0]) / sl, uy = (b[1] - a[1]) / sl, nx = -uy * side, ny = ux * side;
        const x = a[0] + (b[0] - a[0]) * u + nx * off, y = a[1] + (b[1] - a[1]) * u + ny * off;
        if (!inMap(x, y)) continue;
        if (this.blocked && this.blocked(Math.round(x), Math.round(y), 0.2)) continue;
        if (this.motorway && this.onMotorwayLand && this.onMotorwayLand(x, y, 2)) continue;
        let near = 0;
        bB.near(x, y, GRID.builtReach, i => { if (Math.hypot(all[i].x - x, all[i].y - y) < GRID.builtReach) near++; });
        const built = wholeTown || near >= GRID.builtMin;
        mine.push({ x, y, road: ri, t, nx, ny, dir: Math.atan2(uy, ux), built });
      }
      /* Open country: a pole every GRID.ruralSpan, not every D.pole. */
      mine.forEach((s, k) => {
        if (s.built || k === mine.length - 1 || s.t - last >= GRID.ruralSpan - D.pole / 2) { s.i = site.length; site.push(s); last = s.t; }
      });
    });
    if (!site.length) return null;

    /* The lines that could be strung: along each road from site to site, and across where two roads' sites meet. */
    const adj        = site.map(() => []);
    const link = (i        , j        , ug         ) => { const w = Math.hypot(site[i].x - site[j].x, site[i].y - site[j].y); adj[i].push({ j, w, ug }); adj[j].push({ j: i, w, ug }); };
    for (let i = 1; i < site.length; i++) if (site[i].road === site[i - 1].road) link(i - 1, i, false);
    const sB = bucketsOf(GRID.join);
    site.forEach((s, i) => sB.add(s.x, s.y, i));
    site.forEach((s, i) => sB.near(s.x, s.y, GRID.join, j => {
      if (j <= i || site[j].road === s.road) return;
      if (Math.hypot(site[j].x - s.x, site[j].y - s.y) <= GRID.join) link(i, j, false);
    }));
    /* A street whose poles meet nobody's is joined to the nearest by a cable in the ground, island by island. */
    const comp = new Int32Array(site.length).fill(-1);
    let nComp = 0;
    for (let i = 0; i < site.length; i++) {
      if (comp[i] >= 0) continue;
      const st = [i]; comp[i] = nComp;
      while (st.length) { const a = st.pop() ; for (const e of adj[a]) if (comp[e.j] < 0) { comp[e.j] = nComp; st.push(e.j); } }
      nComp++;
    }

    /* The load at each site: each building on the nearest site of a built-up street within reach of a drop. */
    const load = new Float64Array(site.length), served        = site.map(() => []);
    const sBig = bucketsOf(GRID.dropReach);
    site.forEach((s, i) => { if (s.built) sBig.add(s.x, s.y, i); });
    let unserved = 0;
    for (const b of blds) {
      let best = -1, bd = GRID.dropReach;
      sBig.near(b.x, b.y, GRID.dropReach, j => { const d = Math.hypot(site[j].x - b.x, site[j].y - b.y); if (d < bd || d === bd && j < best) { bd = d; best = j; } });
      if (best < 0) { unserved++; continue; }
      const kw = loadOf(b);
      load[best] += kw; served[best].push(b);
    }
    let total = 0; for (let i = 0; i < site.length; i++) total += load[i];
    if (!(total > 0)) return null;

    /* The main island is the one with the most load; every other island with load is joined to it underground. */
    const compLoad = new Float64Array(nComp), compBuilt = new Uint8Array(nComp);
    for (let i = 0; i < site.length; i++) { compLoad[comp[i]] += load[i]; if (site[i].built) compBuilt[comp[i]] = 1; }
    let main = 0; for (let c = 1; c < nComp; c++) if (compLoad[c] > compLoad[main]) main = c;
    const joined = new Uint8Array(nComp); joined[main] = 1;
    const order = [...Array(nComp).keys()].filter(c => c !== main && (compLoad[c] > 0 || compBuilt[c])).sort((a, b) => compLoad[b] - compLoad[a] || a - b);
    for (const c of order) {
      let bi = -1, bj = -1, bd = Infinity;
      for (let i = 0; i < site.length; i++) {
        if (comp[i] !== c) continue;
        for (let j = 0; j < site.length; j++) {
          if (!joined[comp[j]]) continue;
          const d = Math.hypot(site[i].x - site[j].x, site[i].y - site[j].y);
          if (d < bd) { bd = d; bi = i; bj = j; }
        }
      }
      if (bi >= 0) { link(bi, bj, true); joined[c] = 1; }
    }

    /* Transformers: the site with the most unserved load within reach along the lines takes one, and that load up to
       the largest rating, nearest first; again until all is served. */
    const capKW = GRID.sizes[GRID.sizes.length - 1] * GRID.pf;
    const cand = []; for (let i = 0; i < site.length; i++) if (load[i] > 0) cand.push(i);
    const hood        = [];
    for (const c of cand) {
      const w = ways(adj, [c], GRID.lvReach), list = [];
      for (const j of cand) if (w.dist[j] <= GRID.lvReach) list.push([j, w.dist[j]]);
      list.sort((a     , b     ) => a[1] - b[1] || a[0] - b[0]);
      hood[c] = list;
    }
    const left = Float64Array.from(load), txSite           = [];
    const takes = new Float64Array(site.length), moment = new Float64Array(site.length);
    for (let guard = 0; guard < cand.length; guard++) {
      /* the most load it can take; of the sites that take as much, the one at the load's centre (the least kilowatt-
         metres to its houses, so the least voltage lost on the way and its circuits even), as a network is designed */
      let most = 0;
      for (const c of cand) {
        let s = 0, m = 0;
        for (const [j, d] of hood[c]) { if (left[j] <= 0) continue; const a = Math.min(left[j], capKW - s); s += a; m += a * d; if (s >= capKW) break; }
        takes[c] = s; moment[c] = m; if (s > most) most = s;
      }
      if (!(most > 1e-9)) break;
      let best = -1;
      for (const c of cand) if (takes[c] >= most * 0.999 && (best < 0 || moment[c] < moment[best])) best = c;
      txSite.push(best);
      let took = 0;
      for (const [j] of hood[best]) { if (left[j] <= 0) continue; if (took > 0 && took + left[j] > capKW) continue; took += left[j]; left[j] = 0; }
    }
    /* Each house on the transformer nearest it along the lines: the low-voltage circuits are the ways from it, out to
       every house and down every built-up street (its lamps are on them). */
    const lvW = ways(adj, txSite, Infinity);
    const lv = new Uint8Array(site.length), lvFrom = new Int32Array(site.length).fill(-1), lvUg = new Uint8Array(site.length);
    for (let i = 0; i < site.length; i++) {
      if (!(load[i] > 0) && !served[i].length && !site[i].built || !(lvW.dist[i] < Infinity)) continue;
      let j = i, guard = 0;
      while (j >= 0 && !lv[j] && guard++ < 4000) { lv[j] = 1; lvFrom[j] = lvW.from[j]; lvUg[j] = lvW.ug[j]; j = lvW.from[j]; }
    }
    for (const t of txSite) { lv[t] = 1; lvFrom[t] = -1; }

    /* The feed: where the primary comes in, along the widest road that leaves the map, nearest the load. */
    let cx = 0, cy = 0; for (let i = 0; i < site.length; i++) { cx += site[i].x * load[i]; cy += site[i].y * load[i]; }
    cx /= total; cy /= total;
    const edgeOf = (s     ) => Math.min(s.x, s.y, W - s.x, H - s.y);
    const leaves = (r     ) => r.points.some((p     ) => p[0] < 3 || p[1] < 3 || p[0] > W - 3 || p[1] > H - 3);
    const mainSites = site.filter((s, i) => joined[comp[i]]);
    let entries = mainSites.filter(s => leaves(roads[s.road]) && edgeOf(s) < D.pole * 1.5);
    if (!entries.length) entries = mainSites.slice();
    entries.sort((a, b) => (roads[b.road].width || 4) - (roads[a.road].width || 4) || Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy) || a.i - b.i);
    const want = Math.max(1, Math.min(GRID.mostFeeders, Math.ceil(total / GRID.pf / 1000 / GRID.feederMVA)));
    const feeds        = [];
    for (const e of entries) {
      if (feeds.length >= want) break;
      if (feeds.some(f => Math.hypot(f.s.x - e.x, f.s.y - e.y) < GRID.feedApart || f.s.road === e.road)) continue;
      feeds.push({ s: e });
    }
    /* The primary: the shortest way from a feed to each transformer. */
    const mvW = ways(adj, feeds.map(f => f.s.i), Infinity);
    const mv = new Uint8Array(site.length), mvFrom = new Int32Array(site.length).fill(-1), mvUg = new Uint8Array(site.length);
    for (const t of txSite) {
      let j = t, guard = 0;
      while (j >= 0 && !mv[j] && guard++ < 4000) { mv[j] = 1; mvFrom[j] = mvW.from[j]; mvUg[j] = mvW.ug[j]; j = mvW.from[j]; }
    }

    /* The nodes: the feeds, then the primary out from each feed, then the low-voltage sites the primary does not
       reach, out from their transformers; each parent made before its children, circuit by circuit. */
    const nodeOf = new Int32Array(site.length).fill(-1), siteOf = new Map                ();
    const siteOfNode = (id        ) => siteOf.get(id) ;
    const kids = (from            , on            ) => { const k             = site.map(() => []); for (let i = 0; i < site.length; i++) if (on[i] && from[i] >= 0) k[from[i]].push(i); return k; };
    const mvKids = kids(mvFrom, mv), lvKids = kids(lvFrom, lv);
    const mkPole = (i        ) => {
      const s = site[i];
      const n = mk.node('pole', s.x, s.y, mv[i] ? GRID.mvZ : GRID.lvZ, -1, { lvUp: -1, mv: !!mv[i], lv: !!lv[i], line: s.road, dir: s.dir, nx: s.nx, ny: s.ny, built: s.built,
        tx: null, spur: null, circuit: null, lvCut: false, lvFuse: false, mvLive: false, lvLive: false });
      nodeOf[i] = n.id; siteOf.set(n.id, i); return n;
    };
    const mvOrder           = [], lvOrder           = [];
    /* a feed stands on the map's edge nearest its first pole */
    for (const f of feeds) {
      if (!mv[f.s.i]) continue;
      const e = f.s, dl = e.x, dr = W - e.x, dt = e.y, db = H - e.y, m = Math.min(dl, dr, dt, db);
      const ex = m === dl ? 0 : m === dr ? W : e.x, ey = m === dt ? 0 : m === db ? H : e.y;
      f.node = mk.node('feed', ex, ey, 8, -1, { mvLive: false });
      Pw.feeds.push(f.node.id);
    }
    for (const f of feeds) {
      if (!f.node) continue;
      const q = [f.s.i];
      while (q.length) {
        const i = q.shift() ;
        const n = mkPole(i); n.up = mvFrom[i] >= 0 ? nodeOf[mvFrom[i]] : f.node.id; n.mvUg = !!mvUg[i]; mvOrder.push(n.id);
        Pw.spans.push({ a: n.up, b: n.id, c: 'mv', underground: !!mvUg[i] });
        for (const k of mvKids[i]) q.push(k);
      }
    }
    for (const t of txSite) {
      const q = [t];
      while (q.length) {
        const i = q.shift() ;
        if (nodeOf[i] < 0) mkPole(i);
        lvOrder.push(nodeOf[i]);
        for (const k of lvKids[i]) q.push(k);
      }
    }
    for (let i = 0; i < site.length; i++) {
      if (!lv[i] || lvFrom[i] < 0 || nodeOf[i] < 0) continue;
      const n = Pw.nodes[nodeOf[i]]; n.lvUp = nodeOf[lvFrom[i]]; n.lvUg = !!lvUg[i];
      Pw.spans.push({ a: n.lvUp, b: n.id, c: 'lv', underground: !!lvUg[i] });
    }

    /* The transformers, rated by what they carry. */
    const txLoad = new Map                ();
    for (let i = 0; i < site.length; i++) if (load[i] > 0 && lvW.owner[i] >= 0) txLoad.set(lvW.owner[i], (txLoad.get(lvW.owner[i]) || 0) + load[i]);
    Pw.tx = txSite.map((t, k) => {
      const p = Pw.nodes[nodeOf[t]], kw = txLoad.get(t) || 0, kva = ratingOf(kw);
      p.tx = k; p.xfmr = true;
      const platform = kva > GRID.pole1;
      /* the tank under the cross-arm on its pole; on a platform between two poles, lower down */
      p.xz = platform ? 4.6 : GRID.mvZ - 2.2;
      return { id: k, pole: p.id, kw: +kw.toFixed(1), kva, mount: platform ? 'platform' : 'pole', live: false, fuse: false, over: kw / GRID.pf > kva };
    });

    /* The fused branches of the primary: at each pole where it divides, every way out but the one carrying the most
       load is a branch with its own fuse; the trunk is what is left, guarded by the breaker. */
    const below = new Float64Array(site.length);
    for (let k = mvOrder.length - 1; k >= 0; k--) {
      const n = Pw.nodes[mvOrder[k]], i = siteOfNode(n.id);
      if (n.tx != null) below[i] += Pw.tx[n.tx].kw + 1e-6;
      if (mvFrom[i] >= 0) below[mvFrom[i]] += below[i];
    }
    Pw.spurs = [];
    for (const id of mvOrder) {
      const n = Pw.nodes[id], i = siteOfNode(id), ks = mvKids[i];
      if (ks.length < 2) continue;
      let main = ks[0]; for (const k of ks) if (below[k] > below[main] || below[k] === below[main] && k < main) main = k;
      for (const k of ks) if (k !== main) { const h = Pw.nodes[nodeOf[k]]; h.spur = Pw.spurs.length; Pw.spurs.push({ id: Pw.spurs.length, head: h.id, kw: +below[k].toFixed(1) }); }
    }
    /* The low-voltage circuits: each way out of a transformer, fused where it leaves it. */
    Pw.circuits = [];
    for (const t of txSite) for (const k of lvKids[t]) {
      const h = Pw.nodes[nodeOf[k]]; h.circuit = Pw.circuits.length;
      Pw.circuits.push({ id: Pw.circuits.length, head: h.id, tx: Pw.nodes[nodeOf[t]].tx });
    }
    Pw.mvOrder = mvOrder; Pw.lvOrder = lvOrder;

    /* Street lamps, on the secondary of built-up streets: on every pole, or every other, as the density says. */
    let lampN = 0;
    for (const id of lvOrder) {
      const p = Pw.nodes[id];
      if (!p.built) continue;
      if (lampN++ % D.lamp === 0 || hash3(p.id, 3, 11) < 0.12) {
        /* the lamp on its bracket, a metre and a half out over the road */
        /* (Town lights 7.332) of its street's build (power.ts POWER.lantern), its head out over the road */
        mk.light('street', p.x - p.nx * 1.5, p.y - p.ny * 1.5, mk.lampZ(p), p.id, { pole: p.id, lan: mk.lantern ? mk.lantern(p.line) : null, ox: -p.nx || 0, oy: -p.ny || 0 });
      }
    }
    /* Each building on its own service, from its pole. */
    let svc = 0;
    for (let i = 0; i < site.length; i++) for (const b of served[i]) {
      if (nodeOf[i] < 0) continue;
      const n = mk.node('service', b.x, b.y, 3, nodeOf[i], { building: b.id, kw: +loadOf(b).toFixed(2) });
      b.service = n.id; svc++;
      if (b.ruined || b.roofless) n.dead = true;
    }
    Pw.poles = mvOrder.length + lvOrder.filter(id => !Pw.nodes[id].mv).length;
    dressGrid(this, Pw);
    Pw.layout = { sites: site.length, poles: Pw.poles, mvPoles: mvOrder.length, lvPoles: lvOrder.length, feeders: feeds.length, tx: Pw.tx.length,
      kw: +total.toFixed(1), services: svc, unserved, spurs: Pw.spurs.length, circuits: Pw.circuits.length, islands: nComp };
    return Pw.layout;
  };
  /* ---- the hardware (piece B) ------------------------------------------------------------------------------------ */

  /* What stands on each pole and hangs between them, as a network is built (EST throughout, the usual wood-pole practice
     at 10 to 20 kV and 400 V):
       the primary's three phases in a triangle: two on pin insulators at the ends of a cross-arm square to the line, the
         third on a pin on the pole's top; where the line ends or turns hard the pole is a strain pole, each conductor
         held by a strain insulator pulling along the span, and the pole is stayed against the pull: a stay wire down to
         an anchor in the ground behind it, or, where that ground is a road or a wall, a strut leaning on it from the side
         it is pulled to;
       the secondary as one aerial bundled conductor (four cores twisted together) on a clamp at the road side of the pole;
       a transformer of up to GRID.pole1 kVA hung on its pole on the side away from the road, its three drop-out fuses
         on a short arm under the cross-arm (a blown one hangs open, which is how a lineman finds it) and the secondary
         leaving below it; a larger one on a deck between two poles HW.twin apart;
       each house's own service cable from its pole to its nearest wall, under the eaves.
     A conductor hangs as a parabola between its two ends: over a span L under a tension T, with w its weight a metre,
     its middle sags d = w L^2 / 8 T = L^2 / 8C, C = T/w its catenary constant (as strung, EST: 700 m for the primary's
     bare aluminium, 350 m for the heavier bundle, 180 m for a service). In wind it swings about the line between its
     ends until the wind's push on it and its weight balance: tan phi = q Cd D / (m g), q = rho v^2 / 2 with v the wind
     square to the span, D its diameter, m its mass a metre. */
  const HW      = S.gridHardware || (S.gridHardware = {
    armHalf: 0.9, pinUp: 0.45, insH: 0.18, strain: 0.45,
    stayK: 0.6, stayMin: 3, strut: 2.2, angleStay: 0.35, pull: 0.3,
    twin: 2.6, platformZ: 3.6, lvOut: 0.2, cutDown: 0.8, tankGap: 1.6,
    wire: { mv: { D: 0.0144, m: 0.39, C: 700 }, lv: { D: 0.045, m: 1.25, C: 350 }, svc: { D: 0.016, m: 0.25, C: 180 } },
    Cd: 1.0, rho: 1.225, g: 9.81,
    /* a tank by its rating: across its face, its depth, its height (m), and round (1) or a box with fins (0) */
    tank: { 25: [0.46, 0.46, 0.8, 1], 50: [0.56, 0.56, 0.95, 1], 100: [0.85, 0.55, 1.05, 0], 160: [1.05, 0.7, 1.2, 0], 250: [1.2, 0.8, 1.3, 0], 400: [1.4, 0.9, 1.45, 0] }
  });

  function dressGrid(sim     , Pw     ) {
    const N = Pw.nodes;
    const free = (x        , y        ) => x > 1 && y > 1 && x < sim.map.w - 1 && y < sim.map.h - 1 &&
      !(sim.blocked && sim.blocked(Math.round(x), Math.round(y), 0.2)) && !(sim.onRoad && sim.onRoad(x, y));
    /* each pole's overhead neighbours on each circuit */
    const nb = new Map             ();
    const at = (id        ) => { let e = nb.get(id); if (!e) nb.set(id, e = { mv: [], lv: [], ug: false }); return e; };
    for (const s of Pw.spans) {
      const a = N[s.a], b = N[s.b]; if (!a || !b) continue;
      if (s.underground) { at(a.id).ug = true; at(b.id).ug = true; continue; }
      const c = s.c === 'lv' ? 'lv' : 'mv'; at(a.id)[c].push(b.id); at(b.id)[c].push(a.id);
    }
    const unit = (p     , q     ) => { const dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
    for (const p of N) {
      if (p.kind !== 'pole') continue;
      const e = at(p.id), main = p.mv ? e.mv : e.lv, dirs = main.map((id        ) => unit(p, N[id]));
      let ux = Math.cos(p.dir || 0), uy = Math.sin(p.dir || 0), role = 'line';
      if (dirs.length === 1) { role = 'end'; ux = dirs[0][0]; uy = dirs[0][1]; }
      else if (dirs.length >= 2) {
        let bi = 0, bj = 1, bd = Infinity;
        for (let i = 0; i < dirs.length; i++) for (let j = i + 1; j < dirs.length; j++) { const d = dirs[i][0] * dirs[j][0] + dirs[i][1] * dirs[j][1]; if (d < bd) { bd = d; bi = i; bj = j; } }
        const vx = dirs[bj][0] - dirs[bi][0], vy = dirs[bj][1] - dirs[bi][1], l = Math.hypot(vx, vy);
        if (l > 1e-6) { ux = vx / l; uy = vy / l; } else { ux = dirs[bi][0]; uy = dirs[bi][1]; }
        role = dirs.length > 2 ? 'tee' : Math.PI - Math.acos(Math.max(-1, Math.min(1, bd))) > HW.angleStay ? 'angle' : 'line';
      } else if (e.ug) role = 'riser';
      p.role = role; p.ux = ux; p.uy = uy; p.armX = -uy; p.armY = ux; p.riser = !!e.ug;
      p.top = p.mv ? GRID.mvZ + HW.pinUp : GRID.lvZ + 0.45;
      p.d0 = (p.mv ? 0.29 : 0.25) + (hash3(p.id, 5, 1) - 0.5) * 0.04; p.d1 = p.mv ? 0.19 : 0.17;
      p.lvZ = GRID.lvZ;
      /* the pull of every conductor on it, the primary's three and the bundle's one counted as they weigh on it */
      let fx = 0, fy = 0;
      for (const id of e.mv) { const u = unit(p, N[id]); fx += u[0]; fy += u[1]; }
      for (const id of e.lv) { const u = unit(p, N[id]); fx += u[0] * 0.7; fy += u[1] * 0.7; }
      const fl = Math.hypot(fx, fy), zHold = p.mv ? GRID.mvZ : GRID.lvZ;
      p.stays = [];
      if (fl > HW.pull) {
        const gx = fx / fl, gy = fy / fl, r = Math.max(HW.stayMin, HW.stayK * zHold), ax = p.x - gx * r, ay = p.y - gy * r;
        if (free(ax, ay)) p.stays.push({ kind: 'stay', x: ax, y: ay, z: zHold - 0.3 });
        else { const sx = p.x + gx * HW.strut, sy = p.y + gy * HW.strut; if (free(sx, sy)) p.stays.push({ kind: 'strut', x: sx, y: sy, z: zHold * 0.62 }); }
      }
      p.strain = role === 'end' || role === 'angle';
    }
    /* the transformers: hung on the pole, or on a deck between two */
    for (const t of Pw.tx || []) {
      const p = N[t.pole], dim = HW.tank[t.kva] || HW.tank[400], w = dim[0], d = dim[1], h = dim[2];
      const nx = p.nx || 0, ny = p.ny || 0;
      let x = p.x, y = p.y, z        , yaw = Math.atan2(ny, nx) + Math.PI / 2;
      if (t.mount === 'platform') {
        const tries = [[nx, ny], [p.ux, p.uy], [-p.ux, -p.uy]];
        let tw      = null;
        for (const [ux, uy] of tries) { const qx = p.x + ux * HW.twin, qy = p.y + uy * HW.twin; if (free(qx, qy)) { tw = [qx, qy]; break; } }
        if (!tw) tw = [p.x + nx * HW.twin, p.y + ny * HW.twin];
        p.twin = tw; x = (p.x + tw[0]) / 2; y = (p.y + tw[1]) / 2; z = HW.platformZ + 0.15 + h / 2;
        yaw = Math.atan2(tw[1] - p.y, tw[0] - p.x);
      } else {
        x = p.x + nx * (0.15 + d / 2); y = p.y + ny * (0.15 + d / 2); z = GRID.mvZ - HW.tankGap - h / 2;
        p.lvZ = Math.min(GRID.lvZ, z - h / 2 - 0.4);
      }
      p.tank = { x, y, z, w, d, h, yaw, round: !!dim[3] };
      p.xz = z;
      t.x = x; t.y = y; t.z = z;
    }
    /* each house's service from its pole to the wall nearest it, under the eaves */
    for (const n of N) {
      if (n.kind !== 'service' || n.up < 0) continue;
      const b = (sim.buildings || [])[n.building], p = N[n.up]; if (!b || !p) continue;
      const hx = Math.max(b.x - b.w / 2, Math.min(b.x + b.w / 2, p.x)), hy = Math.max(b.y - b.d / 2, Math.min(b.y + b.d / 2, p.y));
      n.wx = hx; n.wy = hy; n.wz = Math.min(5.5, Math.max(2.6, (typeof b.top === 'number' ? b.top : 3.2) - 0.4));
    }
    for (const s of Pw.spans) s.w = undefined;
  }

  /* A span's conductors where they hang: each one's ends (world x, y, z, on its insulators or its clamp) and its sag at
     the middle, d = L^2 / 8C. The primary's phases keep their side of the line from end to end. Made once a span. */
  P.gridWires = function (           s     )      {
    if (s.w) return s.w;
    const Pw = this.power, N = Pw.nodes, a = N[s.a], b = N[s.b];
    if (!a || !b || s.underground) return (s.w = null);
    const hAt = (x        , y        ) => (this.heightAt ? this.heightAt(x, y) || 0 : 0);
    const c = s.c === 'lv' ? 'lv' : 'mv', K = HW.wire[c];
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, vx = dx / L, vy = dy / L, lx = -vy, ly = vx;
    const ends           = [];
    const end = (p     , ox        , oy        , k        , out          ) => {
      if (p.kind !== 'pole') { const g = hAt(p.x, p.y); out.push(p.x + lx * (k - 1) * HW.armHalf, p.y + ly * (k - 1) * HW.armHalf, g + GRID.mvZ); return; }
      const g = hAt(p.x, p.y);
      if (c === 'lv') { out.push(p.x - (p.nx || 0) * HW.lvOut, p.y - (p.ny || 0) * HW.lvOut, g + (p.lvZ ?? GRID.lvZ)); return; }
      const sg = (p.armX * lx + p.armY * ly) < 0 ? -1 : 1, ax = p.armX * sg, ay = p.armY * sg;
      let x = p.x, y = p.y, z = g + GRID.mvZ + HW.insH;
      if (k === 0) { x -= ax * HW.armHalf; y -= ay * HW.armHalf; }
      else if (k === 1) { x += ax * HW.armHalf; y += ay * HW.armHalf; }
      else z = g + GRID.mvZ + HW.pinUp + HW.insH;
      if (p.strain) { x += ox * HW.strain; y += oy * HW.strain; z -= HW.insH; }
      out.push(x, y, z);
    };
    const n = c === 'lv' ? 1 : 3, A           = [], B           = [];
    for (let k = 0; k < n; k++) { A.length = 0; B.length = 0; end(a, vx, vy, k, A); end(b, -vx, -vy, k, B); ends.push(A[0], A[1], A[2], B[0], B[1], B[2]); }
    return (s.w = { c, n, ends, L, sag: L * L / (8 * K.C), K, lx, ly });
  };
  /* How far the wind swings a span's conductors (rad, to the left of the way from its first end to its second): the wind
     square to it pushing q Cd D a metre against its weight m g. The wind is the battle's (sim.wind, or its field where
     there is one), gusting about its mean. */
  P.gridSwing = function (           s     , W     )         {
    const w = s.w || this.gridWires(s); if (!w) return 0;
    const wind = W || this.wind; if (!wind) return 0;
    const v = (wind.x || 0) * w.lx + (wind.y || 0) * w.ly, q = 0.5 * HW.rho * v * Math.abs(v);
    return Math.atan2(q * HW.Cd * w.K.D, w.K.m * HW.g);
  };
  /* A point on conductor k of a span, t of the way from its first end, sagged and swung (phi): into out [x, y, z]. */
  P.gridWireAt = function (           s     , k        , t        , out          , phi         )           {
    const w = s.w || this.gridWires(s); if (!w) return out;
    const o = Math.min(k, w.n - 1) * 6, E = w.ends, f = 4 * w.sag * t * (1 - t), ph = phi || 0;
    out[0] = E[o] + (E[o + 3] - E[o]) * t + w.lx * f * Math.sin(ph);
    out[1] = E[o + 1] + (E[o + 4] - E[o + 1]) * t + w.ly * f * Math.sin(ph);
    out[2] = E[o + 2] + (E[o + 5] - E[o + 2]) * t - f * Math.cos(ph);
    return out;
  };
  /* The lowest a span's conductors come over the ground under them (m), for what must pass beneath. */
  P.gridWireLow = function (           s     )         {
    const w = s.w || this.gridWires(s); if (!w) return Infinity;
    const hAt = (x        , y        ) => (this.heightAt ? this.heightAt(x, y) || 0 : 0);
    let low = Infinity; const pt = [0, 0, 0];
    for (let k = 0; k < w.n; k++) for (let i = 0; i <= 8; i++) { this.gridWireAt(s, k, i / 8, pt); low = Math.min(low, pt[2] - hAt(pt[0], pt[1])); }
    return low;
  };

  /* ---- a line on the ground (piece C) ---------------------------------------------------------------------------- */

  /* A span of the primary brought down (a burst under it, a pole knocked over, a grid laid broken) puts its conductors on
     the ground: each piece still held swings down from its insulator and lies along the line's way. What happens then
     is a high-impedance fault. The piece touches the earth through whatever it lies on, and that contact, not the
     line, sets the current: staged faults at 12.5 kV drew nothing on dry asphalt, concrete or sand, 15 A on wet sand,
     20 on dry sod, 25 on dry grass, 40 on wet sod, 50 on wet grass and 75 on reinforced concrete (Aucoin and Russell's
     tests, Texas A&M). The protection above sees only what flows: a branch's fuse a fault of twice its link, the
     feeder's earth-fault element one of DN.ef amperes. Under both, nothing opens and the piece lies there live, arcing
     where it touches. Its current spreads into the ground and raises the surface round it: a line of current I along
     its length l on earth of resistivity rho stands at
       V = rho I / (2 pi l) [asinh((l - x) / d) + asinh(x / d)]
     at d from the line and x along it (a point source's rho I / 2 pi r summed along the line). A man touching the ground
     at two places has the difference across him (current.ts mainsDose). The same records are drawn (grid-fx.ts). */
  const DN      = S.gridDown || (S.gridDown = {
    vPh: 6350,                // V, the primary phase to earth (11 kV / sqrt 3)
    vTest: 7200,              // V, the staged faults' (12.5 kV / sqrt 3)
    /* A at vTest, [dry, wet], by what the conductor lies on (footing.ts footingAt's ground). Asphalt, sand, sod, grass and
       water are the staged tests'; setts, gravel and rubble as sand, ploughland and forest floor as sod, snow and a
       wet road EST. */
    hif: { hard: [0, 5], setts: [0, 15], boards: [0, 0], ice: [0, 0], gravel: [0, 15], ballast: [0, 15], pebbles: [0, 15],
      rubble: [0, 15], sand: [0, 15], soil: [20, 40], plough: [20, 40], mud: [40, 40], marsh: [50, 50], grass: [25, 50],
      meadow: [25, 50], reeds: [50, 50], forest: [20, 40], snow: [0, 10], water: [75, 75] },
    len: 5,                   // m of conductor on the ground the staged currents are taken for (EST)
    frozen: 0.1,              // the share of it frozen ground passes (EST)
    reachOut: 0.16,           // a span's length out from its pole that a piece hanging down meets the ground (as drawn)
    d0: 0.05,                 // m, the closest to a lying conductor the formula is read (its contacts' own spread, EST)
    fuse: 40, fuseK: 2,       // A, a branch's fuse link, and the multiple of it that melts it (K links)
    ef: 20,                   // A, the feeder's earth-fault element (EST: 10 to 40 A is usual on 11 kV)
    hold: 0.15,               // m: a contact this close to a live conductor is on it
    reach: 25,                // m round a live piece the men are looked at
    arc: [0.4, 4],            // s between a live contact's arcs, the most current the most often
    burst: [0.05, 0.5],       // s an arc burns before its current next passes zero and it goes out: a few cycles to half a second
    see: [60, 12],            // m: an arc is seen this far, a wire lying still this near
    /* (Live wires 7.305) a man against a live conductor's bare length (current.ts mainsTouch): gap, the air a conductor
       at these voltages bridges to a body (a few millimetres at 6 kV) with the wire's own swing and the man's (EST);
       near, how far round a hanging conductor the men are looked at; reach, the height a man's hand reaches, under which
       a hanging wire is a thing to keep off */
    touch: { gap: 0.02, near: 1.8, reach: 2.4 },
    /* (Live wires 7.305) an arc at a conductor on the ground, by Ayrton's arc, V = a + b l + (c + d l) / I (her carbon
       arcs' constants in volts, volts a metre, watts and watts a metre; EST for metal on earth): the arc runs len over
       the ground (EST, a hand's breadth), and its voltage falls as its current rises */
    ayrton: { a: 38.9, b: 2080, c: 11.7, d: 10500, len: 0.15 },
    /* (Live wires 7.305) the secondary (400 V, one bundle of four insulated cores) brought down. vPh, its phase to earth;
       uk, a distribution transformer's impedance voltage (IEC 60076-5: 4% up to 630 kVA); zLoop, ohm a metre of a
       3 x 70 + 54.6 mm2 bundle's phase and neutral together (0.443 + 0.630 ohm/km at 20 C, EST); vArc, the volts an arc
       between cut cores holds (EST: an arcing fault at 400 V draws about half its bolted current); tArc, how long it
       burns before the cores have burnt back too far for it (EST); the circuit's fuse a gG link, the standard size over
       `over` times its houses' evening peak, melting in 5 s at k5 times its rating and in 0.1 s at k01 times (EST, read
       off gG curves), t = 5 (k5 In / I)^n between. A cut end's own leak to the earth is a few square millimetres of
       bare core: milliamperes, which nothing sees and no field to speak of. */
    lv: { vPh: 230, uk: 0.04, zLoop: 1.073e-3, vArc: 100, tArc: 0.5, sizes: [63, 80, 100, 125, 160, 200, 250, 315, 400], over: 1.25, k5: 5, k01: 12, len: 0.12 },
  });
  const hh = (a        , b        )         => { let h = Math.imul(a ^ 0x9e3779b9, 2654435761) ^ Math.imul((b | 0) + 0x7f4a7c15, 1597334677); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return ((h >>> 0) % 100003) / 100003; };
  /* the current a piece lying from (x0, y0) to (x1, y1) draws, by what it lies on and how wet */
  function faultAmps(sim     , x0        , y0        , x1        , y1        , lie        )      {
    const at = (x        , y        ) => (sim.footingAt ? sim.footingAt(x, y) : { ground: 'soil', wet: 0.3 });
    /* on lying snow it touches the snow, not the soil; frozen ground is ice in its pores and conducts a tenth as well (EST:
       frozen soil's resistivity rises ten- to a hundredfold) */
    const one = (f     ) => {
      const key = f.water > 0.01 ? 'water' : f.indoor ? 'boards' : f.snow > 0.05 ? 'snow' : f.ground;
      const T = DN.hif[key] || DN.hif.soil, w = Math.max(0, Math.min(1, f.wet || 0));
      return (T[0] + (T[1] - T[0]) * w) * (f.frozen && key !== 'water' && key !== 'snow' ? DN.frozen : 1);
    };
    const f0 = at(x0, y0), f1 = lie > 0.5 ? at((x0 + x1) / 2, (y0 + y1) / 2) : f0;
    const A = (one(f0) + one(f1)) / 2;
    return { I: A * DN.vPh / DN.vTest * Math.max(0.2, Math.min(3, (lie + 0.5) / DN.len)), ground: f1.surface || f1.ground, wet: f1.wet || 0 };
  }
  /* The current a conductor lying from (x0, y0) to (x1, y1) would draw there now ({I, ground, wet}). */
  P.gridFaultAmps = function (           x0        , y0        , x1        , y1        )      {
    return faultAmps(this, x0, y0, x1, y1, Math.hypot(x1 - x0, y1 - y0));
  };
  /* One conductor's piece, held at one end of the span: it hangs to the ground DN.reachOut of the span out and lies on
     along the way the span ran; a piece shorter than its height dangles. */
  function pieceOf(sim     , s     , si        , W     , k        , from        , len        )      {
    const E = W.ends, o = k * 6, so = from === 'a' ? 0 : 3, oo = 3 - so;
    const sx = E[o + so], sy = E[o + so + 1], sz = E[o + so + 2], vx = E[o + oo] - sx, vy = E[o + oo + 1] - sy, vl = Math.hypot(vx, vy) || 1, ux = vx / vl, uy = vy / vl;
    const g = sim.heightAt ? sim.heightAt(sx, sy) || 0 : 0, h = Math.max(0.5, sz - g);
    /* (Live wires 7.305) c: the circuit; a bundle's cores are insulated, bare only at the cut (end), a bare conductor all
       along (all) */
    const r      = { span: si, from, k, c: W.c, bare: W.c === 'lv' ? 'end' : 'all', node: from === 'a' ? s.a : s.b, b: s.b, sx, sy, sz, ux, uy, len, live: false, I: 0, Ifault: 0, arcs: 0, next: null, seen: [0, 0], dangle: false, lie: 0 };
    /* (Live wires 7.305) a piece that does not reach the ground hangs from its insulator (one that just reaches it touches
       the ground at its tip, and lies nowhere); it hangs plumb until the wind swings it (gridDownStep) */
    if (len < h) { r.dangle = true; r.tx = r.fx = r.bx = sx; r.ty = r.fy = r.by = sy; r.ez = sz - len; return r; }
    const W2 = sim.map ? sim.map.w : 1e9, H2 = sim.map ? sim.map.h : 1e9, inX = (x        ) => Math.max(0.5, Math.min(W2 - 0.5, x)), inY = (y        ) => Math.max(0.5, Math.min(H2 - 0.5, y));
    const xh = Math.min(DN.reachOut * W.L, Math.sqrt(len * len - h * h)), lie = Math.max(0, len - Math.hypot(xh, h));
    r.tx = inX(sx + ux * xh); r.ty = inY(sy + uy * xh); r.fx = inX(r.tx + ux * lie); r.fy = inY(r.ty + uy * lie); r.lie = Math.hypot(r.fx - r.tx, r.fy - r.ty);
    const F = faultAmps(sim, r.tx, r.ty, r.fx, r.fy, r.lie);
    /* a bundle touches the earth only through its cut end's few square millimetres of core: nothing worth the name */
    r.Ifault = W.c === 'lv' ? 0 : F.I; r.ground = F.ground; r.wet = F.wet;
    return r;
  }
  /* A span of the primary brought down, cut t of the way from its first end (1: at its far pole, which fell; 0: at its
     first, which fell): its pieces, and the current the pieces still held from the fed side draw. */
  P.gridLineDown = function (           s     , t        , why        )      {
    const Pw = this.power;
    /* (Live wires 7.305) the secondary's bundle comes down as the primary's conductors do */
    if (!Pw || !Pw.mvOrder || !s || s.c !== 'mv' && s.c !== 'lv' || s.underground) return { I: 0, pieces: [] };
    const F = Pw.fallen || (Pw.fallen = []);
    if (s.down) return { I: s.downI || 0, pieces: s.down.map((i        ) => F[i]), again: true };
    const W = this.gridWires(s); if (!W) return { I: 0, pieces: [] };
    const N = Pw.nodes, si = Pw.spans.indexOf(s);
    let I = 0; s.down = [];
    for (const [from, len] of [['a', t * W.L], ['b', (1 - t) * W.L]]         ) {
      const hold = N[from === 'a' ? s.a : s.b];
      if (!hold || hold.fallen || len < 0.3) continue;            // a pole that is down holds nothing up
      for (let k = 0; k < W.n; k++) {
        const r = pieceOf(this, s, si, W, k, from, len);
        r.id = F.length; r.why = why; r.at = this.time; F.push(r); s.down.push(r.id);
        if (from === 'a') I += r.Ifault;                            // the fed side: the feeder's end of the span
      }
    }
    s.downI = I;
    s.downSeen = s.c === 'lv' ? '' : this.gridFaultSeen(N[s.b], I);
    /* the men who saw it come down know it is there */
    const mid = F[s.down[0]];
    if (mid) noticeDown(this, s.down.map((i        ) => F[i]), DN.see[0]);
    Pw.downEvents = (Pw.downEvents || 0) + 1;
    return { I, pieces: s.down.map((i        ) => F[i]) };
  };
  /* Who above a fault of I amperes on the primary at n sees it: the branch's fuse, the feeder's earth-fault element, or
     nobody ('' : it stays on the ground live). */
  P.gridFaultSeen = function (           n     , I        )         {
    if (this.gridSpurOf(n) && I >= DN.fuse * DN.fuseK) return 'fuse';
    if (I >= DN.ef) return 'feeder';
    return '';
  };
  /* (Live wires 7.305) The fuse at the head of a low-voltage circuit, A: the standard gG size over DN.lv.over times the
     evening peak of the houses on it, I = P / (sqrt 3 x 400 V x pf). Worked out once a circuit. */
  P.gridCircuitFuse = function (           head     )         {
    const Pw = this.power, K = DN.lv, c = Pw && head && head.circuit != null ? Pw.circuits[head.circuit] : null;
    if (!c) return K.sizes[K.sizes.length - 1];
    if (c.In) return c.In;
    const on = new Set(this.gridBelow(head, 'lv').map((n     ) => n.id));
    let kw = 0; for (const n of Pw.nodes) if (n.kind === 'service' && on.has(n.up)) kw += n.kw || 0;
    const I = kw * 1000 / (Math.sqrt(3) * 400 * GRID.pf);
    c.kw = +kw.toFixed(1); c.In = K.sizes.find((z        ) => z >= I * K.over) || K.sizes[K.sizes.length - 1];
    return c.In;
  };
  /* (Live wires 7.305) A span of the secondary cut t of the way out (a fragment through the bundle bridges its four cores
     and an arc follows it). Whether the circuit's fuse clears that arc: the current it draws is the phase's voltage, less
     the arc's own, over the loop it flows round, the transformer's impedance (uk U^2 / S) and the bundle's phase and
     neutral out to the cut and back,
       I = (U0 - Varc) / (uk U^2 / S + zLoop d),
     and the fuse melts in t = 5 (k5 In / I)^n; it clears the fault if that is before the arc has burnt the cores apart
     (DN.lv.tArc). Near its transformer a cut blows the fuse and the street beyond it is dark; far out along a long
     circuit the current is too small, the arc goes out by itself, and the cut ends lie live. The arc is the battle's
     (arcFlash): its light and its bang. */
  P.gridLvCut = function (           s     , t        , why        )      {
    const Pw = this.power, N = Pw && Pw.nodes, K = DN.lv, a = N && N[s.a], b = N && N[s.b];
    if (!a || !b || !a.lvLive) return { live: false, blows: false };
    const tx = this.gridTxOf(a); if (!tx || !tx.live) return { live: false, blows: false };
    let d = t * Math.hypot(b.x - a.x, b.y - a.y), n = a, guard = 0;
    while (n && n.tx == null && n.lvUp >= 0 && guard++ < 4000) { const up = N[n.lvUp]; d += Math.hypot(n.x - up.x, n.y - up.y); n = up; }
    const head = b.circuit != null ? b : this.gridCircuitOf(a), In = this.gridCircuitFuse(head);
    const Ztx = K.uk * 400 * 400 / (tx.kva * 1000), Z = Ztx + K.zLoop * d;
    const Ib = K.vPh / Z, Ia = Math.max(0, K.vPh - K.vArc) / Z;
    const n5 = Math.log(5 / 0.1) / Math.log(K.k01 / K.k5), tm = Ia > 0 ? 5 * Math.pow(K.k5 * In / Ia, n5) : Infinity;
    const blows = tm <= K.tArc, dur = Math.min(tm, K.tArc);
    const W = this.gridWires ? this.gridWires(s) : null, at = W ? [W.ends[0] + (W.ends[3] - W.ends[0]) * t, W.ends[1] + (W.ends[4] - W.ends[1]) * t, W.ends[2] + (W.ends[5] - W.ends[2]) * t - W.sag * 4 * t * (1 - t)] : [a.x, a.y, GRID.lvZ];
    const rec = this.arcFlash && Ia > 0 ? this.arcFlash({ x: at[0], y: at[1], z: at[2] }, why || 'a cable cut', { I: Ia, V: K.vArc, dur, len: K.len }) : null;
    if (rec) { this.effects?.push({ x: at[0], y: at[1], z: at[2], type: 'arc', life: Math.max(0.15, dur), max: Math.max(0.15, dur), E: rec.Ech, dur, root: false, col: [0.75, 0.85, 1] }); this.sound?.('arc', { x: at[0], y: at[1], volume: rec.volume }); }
    const out = { live: true, d: +d.toFixed(1), Ztx: +Ztx.toFixed(4), Z: +Z.toFixed(4), Ib: +Ib.toFixed(0), Ia: +Ia.toFixed(0), In, tm: +tm.toFixed(3), blows, dur, E: rec ? rec.E : 0 };
    (Pw.lvCuts || (Pw.lvCuts = [])).push({ t: this.time, span: Pw.spans.indexOf(s), ...out });
    return out;
  };
  /* The ground's potential at (x, y) from the live pieces, against the remote earth: a phasor (re, im, V its size), since
     the three conductors are the three phases, 120 degrees apart, and each piece's current is its own phase's. A point
     on a live conductor is the conductor's: its phase's voltage (two feet on two phases have the line's 11 kV across). */
  P.gridGroundV = function (           x        , y        , live        )      {
    const Pw = this.power, L = live || (Pw && Pw.fallen ? Pw.fallen.filter((r     ) => r.live) : []);
    const rho = this.earthAt ? this.earthAt(x, y).rho || 100 : 100;
    let re = 0, im = 0, on      = null, best = DN.hold;
    for (const r of L) {
      /* (Live wires 7.305) a bundle puts no field in the ground; a tip just touching it is a short contact, as a piece
         lying a few centimetres */
      if (r.dangle || r.c === 'lv') continue;
      const vx = r.fx - r.tx, vy = r.fy - r.ty, l = Math.max(0.3, Math.hypot(vx, vy)), ex = vx / l, ey = vy / l;
      const qx = x - r.tx, qy = y - r.ty, along = qx * ex + qy * ey, d = Math.abs(qx * ey - qy * ex);
      const c = Math.max(0, Math.min(l, along)), gap = Math.hypot(qx - ex * c, qy - ey * c);
      if (gap < best) { best = gap; on = r; }
      const dd = Math.max(DN.d0, d), v = rho * r.Ifault / (2 * Math.PI * l) * (Math.asinh((l - along) / dd) + Math.asinh(along / dd)), th = r.k * 2 * Math.PI / 3;
      re += v * Math.cos(th); im += v * Math.sin(th);
    }
    if (on) { const th = on.k * 2 * Math.PI / 3; return { re: DN.vPh * Math.cos(th), im: DN.vPh * Math.sin(th), V: DN.vPh, on: true, k: on.k, soil: Math.hypot(re, im) }; }
    return { re, im, V: Math.hypot(re, im), on: false, soil: Math.hypot(re, im) };
  };
  /* the men of each side who can see the pieces learn them as a danger to keep off (ground-sense.ts noteDanger: the
     side's ways price a route through it) */
  function noticeDown(sim     , pieces       , range        )       {
    if (!sim.noteDanger || !pieces.length) return;
    const p0 = pieces[0], mx = (p0.tx + p0.fx) / 2, my = (p0.ty + p0.fy) / 2;
    for (const team of [0, 1]) {
      let best      = null, bd = range;
      for (const u of sim.units) { if (!u.alive || u.team !== team) continue; const d = Math.hypot(u.x - mx, u.y - my); if (d < bd) { bd = d; best = u; } }
      if (!best || sim.clearLine && bd > 3 && !sim.clearLine({ x: best.x, y: best.y }, { x: mx, y: my })) continue;
      for (const r of pieces) {
        /* (Live wires 7.305) a wire hanging from its pole within a man's reach is kept off where it hangs, and where it
           swings to */
        if (r.dangle) {
          const g = sim.heightAt ? sim.heightAt(r.sx, r.sy) || 0 : 0;
          if (r.ez - g < DN.touch.reach) { sim.noteDanger(team, r.sx, r.sy, 1); sim.noteDanger(team, r.bx, r.by, 1); r.seen[team] = sim.time; }
          continue;
        }
        for (const f of [0, 0.5, 1]) sim.noteDanger(team, r.tx + (r.fx - r.tx) * f, r.ty + (r.fy - r.ty) * f, 1); r.seen[team] = sim.time;
      }
    }
  }
  /* (Live wires 7.305) A hanging conductor swings in the wind as a span does (gridSwing): its whole length leans from where
     it is held until the wind's push on it, q Cd D a metre with q = rho v^2 / 2, balances its weight m g, tan phi = q Cd D /
     m g; a hanging wire is square to every wind, so all of the wind's speed counts. Its tip: (bx, by, ez). */
  function hang(sim     , r     , W     )       {
    const K = HW.wire[r.c === 'lv' ? 'lv' : 'mv'], vx = W ? W.x || 0 : 0, vy = W ? W.y || 0 : 0, v = Math.hypot(vx, vy);
    const phi = v > 1e-6 ? Math.atan2(0.5 * HW.rho * v * v * HW.Cd * K.D, K.m * HW.g) : 0;
    const out = Math.sin(phi) * r.len;
    r.bx = r.sx + (v > 1e-6 ? vx / v * out : 0); r.by = r.sy + (v > 1e-6 ? vy / v * out : 0); r.ez = r.sz - Math.cos(phi) * r.len; r.phi = phi;
  }
  /* The bare length of a live piece a man can walk into, as points (x, y, z) along it: a hanging wire from its insulator
     to its tip; a piece lying, its fall from the insulator to the ground; a bundle, its cut end only. */
  function bareOf(sim     , r     )           {
    const hAt = (x        , y        ) => (sim.heightAt ? sim.heightAt(x, y) || 0 : 0);
    if (r.bare === 'end') return r.dangle ? [r.bx, r.by, r.ez] : [r.fx, r.fy, hAt(r.fx, r.fy) + 0.03];
    if (r.dangle) return [r.sx, r.sy, r.sz, r.bx, r.by, r.ez];
    /* as it is drawn (grid-fx.ts): z = g + (z0 - g)(1 - u)^2 from the insulator to where it meets the ground */
    const g = hAt(r.tx, r.ty) + 0.03, out           = [];
    for (let i = 0; i <= 5; i++) { const u = i / 5; out.push(r.sx + (r.tx - r.sx) * u, r.sy + (r.ty - r.sy) * u, g + (r.sz - g) * (1 - u) * (1 - u)); }
    return out;
  }
  /* Where a man meets a bare length, if he does (within DN.touch.gap of his body's boxes): every part it meets (its
     regions, current.ts mainsTouch takes them in parallel), and the point nearest any of them. */
  function touchOf(sim     , u     , pts          )      {
    const boxes = sim.bodyVolumes ? sim.bodyVolumes(u) : null; if (!boxes || !boxes.length) return null;
    let best      = null, bd = DN.touch.gap;
    const regions           = [];
    const at = (x        , y        , z        ) => {
      for (const b of boxes) {
        const c = b.yc == null ? 1 : b.yc, s = b.ys || 0, dx = x - b.x, dy = y - b.y, lx = dx * c + dy * s, ly = -dx * s + dy * c;
        const ex = Math.max(0, Math.abs(lx) - b.w / 2), ey = Math.max(0, Math.abs(ly) - b.d / 2), ez = Math.max(0, b.z - z, z - (b.z + b.h));
        const g = Math.sqrt(ex * ex + ey * ey + ez * ez);
        if (g < DN.touch.gap && !regions.includes(b.region)) regions.push(b.region);
        if (g < bd) { bd = g; best = { region: b.region, x, y, z, gap: g }; }
      }
    };
    if (pts.length === 3) at(pts[0], pts[1], pts[2]);
    else for (let i = 0; i + 5 < pts.length; i += 3) {
      const ax = pts[i], ay = pts[i + 1], az = pts[i + 2], bx = pts[i + 3], by = pts[i + 4], bz = pts[i + 5], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay, bz - az) / 0.04));
      for (let j = i ? 1 : 0; j <= n; j++) { const t = j / n; at(ax + (bx - ax) * t, ay + (by - ay) * t, az + (bz - az) * t); }
    }
    if (best) best.regions = regions;
    return best;
  }
  P.gridTouchOf = function (           u     , r     )      { return touchOf(this, u, bareOf(this, r)); };
  /* The step's work: which pieces are live, their arcs, and the men across their field. */
  P.gridDownStep = function (           dt        )       {
    const Pw = this.power; if (!Pw || !Pw.mvOrder) return;
    /* spans brought down some other way (the grid laid broken): their pieces, cut at a point of the span's own */
    if (Pw._downF !== Pw.faults) {
      Pw._downF = Pw.faults;
      for (const s of Pw.spans) {
        if (s.down || s.c !== 'mv' || s.underground) continue;
        const a = Pw.nodes[s.a], b = Pw.nodes[s.b];
        if (b && (b.cut || b.fallen) || a && a.fallen) this.gridLineDown(s, b && b.fallen ? 1 : a && a.fallen ? 0 : 0.2 + 0.6 * hh(s.a, s.b), 'down when the battle began');
      }
    }
    const F = Pw.fallen; if (!F || !F.length) return;
    const N = Pw.nodes, t = this.time, live        = [], bare        = [];
    for (const r of F) {
      /* only the side still fed, and not through a branch's fuse that has blown: a branch's fuse is at the head of its
         first span, between the trunk and the pieces. (Live wires 7.305) a bundle is live while its own circuit is. */
      const hold = N[r.node], tail = N[r.b];
      if (r.dangle) hang(this, r, this.wind);
      r.live = r.from === 'a' && !!hold && !hold.fallen && (r.c === 'lv' ? !!hold.lvLive : !!hold.mvLive && !(tail && tail.fuse));
      if (!r.live) { r.I = 0; continue; }
      r.I = r.Ifault;
      if (r.c !== 'lv' && !r.dangle) live.push(r);
      bare.push(r);
      /* a contact drawing current arcs, now and then, more often the more it draws; one drawing none lies still */
      if (r.Ifault > 0.5 && !r.dangle) {
        if (r.next == null) r.next = t + DN.arc[0] * hh(r.id, 7);
        if (t >= r.next) {
          const f = hh(r.id, r.arcs + 11), x = r.tx + (r.fx - r.tx) * f, y = r.ty + (r.fy - r.ty) * f, g = this.heightAt ? this.heightAt(x, y) || 0 : 0;
          /* where and how long it burns, for the eye that sees it drawn (grid-fx.ts) */
          r.arcAt = t; r.arcX = x; r.arcY = y; r.arcDur = DN.burst[0] + (DN.burst[1] - DN.burst[0]) * hh(r.id, r.arcs + 31);
          /* (Live wires 7.305) its light and its bang are the battle's (lightning.ts arcFlash, as a transformer's arc): an
             arc of Ayrton's voltage at its own current for as long as it burns. The battle's eyes see the ground by it
             (stroke.ts strokeLux), an eye adapted to the night near it is dazzled, the page lights the street with it. */
          const A = DN.ayrton, Va = A.a + A.b * A.len + (A.c + A.d * A.len) / r.Ifault;
          const rec = this.arcFlash ? this.arcFlash({ x, y, z: g + 0.05 }, 'a line on the ground arcing', { I: r.Ifault, V: Va, dur: r.arcDur, len: A.len }) : null;
          r.arcE = rec ? rec.E : Va * r.Ifault * r.arcDur;
          this.effects?.push({ x, y, z: g + 0.05, type: 'sparks', life: 0.35, max: 0.35, scale: 0.35 + Math.min(1, r.Ifault / 60) });
          if (rec) this.effects?.push({ x, y, z: g + 0.12, type: 'arc', life: r.arcDur, max: r.arcDur, E: rec.Ech, dur: r.arcDur, root: true, col: [1, 0.8, 0.6] });
          this.sound?.('arc', { x, y, volume: rec ? rec.volume : Math.min(0.7, 0.2 + r.Ifault / 100) });
          /* an arc's root on dry grass or litter can light it (fire.ts ignite: the fuel there decides) */
          if (this.ignite && (r.wet || 0) < 0.5) this.ignite(x, y, Math.min(0.6, r.Ifault / 80) * (1 - (r.wet || 0)), null);
          r.arcs++;
          const gap = DN.arc[1] - (DN.arc[1] - DN.arc[0]) * Math.min(1, r.Ifault / 40);
          r.next = t + gap * (0.4 + 1.2 * hh(r.id, r.arcs + 101));
          if (r.k === 0) noticeDown(this, [r], DN.see[0]);
        }
      }
      /* a wire lying still is seen only near */
      if (r.k === 0 && (r.lastLook == null || t - r.lastLook > 2)) { r.lastLook = t; noticeDown(this, [r], DN.see[1]); }
    }
    Pw.liveDown = live.length; Pw.liveBare = bare.length;
    if (!bare.length) return;
    /* the men across the field, and against a live conductor's bare length (current.ts: the body's own model) */
    const R = DN.reach, near2 = DN.touch.near * DN.touch.near;
    for (const u of this.units) {
      if (u.dead || u.vehicle || u.mounted || u.carriedBy != null) continue;
      let near = false, touch      = null;
      for (const r of live) { const dx = u.x - (r.tx + r.fx) / 2, dy = u.y - (r.ty + r.fy) / 2; if (dx * dx + dy * dy < (R + r.lie / 2) * (R + r.lie / 2)) { near = true; break; } }
      for (const r of bare) {
        /* the bare length's own reach on the ground: where it is held to its tip, or its cut end */
        const x0 = r.bare === 'end' && !r.dangle ? r.fx : r.sx, y0 = r.bare === 'end' && !r.dangle ? r.fy : r.sy, x1 = r.dangle ? r.bx : r.bare === 'end' ? r.fx : r.tx, y1 = r.dangle ? r.by : r.bare === 'end' ? r.fy : r.ty;
        const ex = x1 - x0, ey = y1 - y0, l2 = ex * ex + ey * ey, q = l2 > 1e-9 ? Math.max(0, Math.min(1, ((u.x - x0) * ex + (u.y - y0) * ey) / l2)) : 0;
        const dx = u.x - (x0 + ex * q), dy = u.y - (y0 + ey * q);
        if (dx * dx + dy * dy > near2) continue;
        const T = touchOf(this, u, bareOf(this, r));
        if (!T) continue;
        const L = this.mainsTouch ? this.mainsTouch(u, T.regions, r.c === 'lv' ? DN.lv.vPh : DN.vPh) : null;
        if (L && (!touch || L.I > touch.I)) { touch = L; touch.piece = r.id; touch.at = [T.x, T.y, T.z]; L.path = 'his ' + L.path + ', against a live ' + (r.c === 'lv' ? 'cable\'s cut end' : 'wire'); r.touched = (r.touched || 0) + 1; }
      }
      if (!near && !touch) { if (u._mains) u._mains = null; continue; }
      let L = near ? this.gridAcross(u, live) : null;
      if (touch && (!L || touch.I > L.I)) L = touch;
      if (this.mainsDose) this.mainsDose(u, L, dt);
    }
  };
  /* What a man standing, kneeling or lying in the field has across him: the two places he touches the ground (his feet
     by his stride, a knee and a foot, his chest and his feet lying), their potentials, the path between them (his own
     resistances, current.ts) and the current. A man with one foot down, or none, closes no circuit. */
  P.gridAcross = function (           u     , live       )      {
    const CU = S.currentModel, c = this.groundContacts ? this.groundContacts(u) : { feet: 2, lying: false, knee: false };
    if (!CU || !c.lying && !c.knee && c.feet < 2) return { I: 0, F: 0, path: 'one foot or none on the ground' };
    const rho = this.earthAt ? this.earthAt(u.x, u.y).rho || 100 : 100, fo = this.footingAt ? this.footingAt(u.x, u.y) : { wet: 0.3 };
    const H = CU.harness, wet = Math.max(0, Math.min(1, Math.max(fo.wet || 0, u.sweat || 0))), sole = H.soleDry * Math.pow(H.soleWet / H.soleDry, wet);
    const k = this.currentThresholds(u), K = k.R, G = CU.seg, ang = u.angle || 0, cx = Math.cos(ang), cy = Math.sin(ang);
    const foot = sole + rho / (4 * 0.08);                          // a boot on soil: its sole and the earth under a foot (IEEE 80: rho / 4b)
    let p1          , p2          , R1        , R2        , on1        , on2        , Rb        , Fh        , path        ;
    if (c.lying) {
      p1 = [u.x + cx * 0.45, u.y + cy * 0.45]; p2 = [u.x - cx * 0.8, u.y - cy * 0.8];
      R1 = CU.lying + rho / (4 * 0.15); R2 = CU.lying + rho / (4 * 0.1); on1 = CU.lying; on2 = CU.lying;
      Rb = (G.trunk * 0.5 + G.leg * 0.5) * K; Fh = 1; path = 'his chest to his feet, lying';
    } else if (c.knee) {
      p1 = [u.x + cx * 0.25, u.y + cy * 0.25]; p2 = [u.x - cx * 0.3, u.y - cy * 0.3];
      R1 = CU.lying + rho / (4 * 0.05); R2 = foot; on1 = CU.lying; on2 = sole;
      Rb = G.leg * K; Fh = CU.F.legs; path = 'his knee to his foot';
    } else {
      const v = Math.hypot(u._vx || 0, u._vy || 0), hz = u._strideHz || 0;
      let s        , ex        , ey        ;
      if (v > 0.3) { s = Math.max(0.3, Math.min(1.6, hz > 0 ? v / hz : 0.75)); ex = (u._vx || 0) / v; ey = (u._vy || 0) / v; }
      else { s = 0.3; ex = -cy; ey = cx; }
      p1 = [u.x + ex * s / 2, u.y + ey * s / 2]; p2 = [u.x - ex * s / 2, u.y - ey * s / 2];
      R1 = R2 = foot; on1 = on2 = sole; Rb = 2 * G.leg * K; Fh = CU.F.legs; path = 'foot to foot';
    }
    const A = this.gridGroundV(p1[0], p1[1], live), B = this.gridGroundV(p2[0], p2[1], live);
    const dV = Math.hypot(A.re - B.re, A.im - B.im);
    let R = (A.on ? on1 : R1) + (B.on ? on2 : R2) + Rb;
    /* (Live wires 7.305) a boot on the conductor itself holds only until the voltage across its sole flashes over its welt
       (current.ts CU.touch.hold); then the welt's arc is all there is between the wire and his foot */
    const T = CU.touch, boots = (A.on && on1 === sole ? 1 : 0) + (B.on && on2 === sole ? 1 : 0);
    if (T && boots && dV / R * sole >= T.hold[0] * Math.pow(T.hold[1] / T.hold[0], wet)) R += boots * (CU.boot - sole);
    return { I: dV / R, F: Fh, V: dV, R, path: (A.on || B.on ? 'on the line: ' : '') + path, legs: !c.lying, lying: !!c.lying, on: A.on || B.on, region: c.lying ? 'chest' : 'legs' };
  };
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'power.downed',
    reads: ['power.nodes', 'power.spans', 'units.x', 'units.y', 'units.angle', 'units.posture', 'units.sweat', 'weather.wind'],
    writes: ['power.fallen', 'units.rhythm', 'units.posture', 'effects', 'field.danger'],
    every: 0.1,
    when: () => GRID.on !== false,
    run(sim     , dt        ) { sim.gridDownStep(dt); },
  });

  /* ---- the state it is in ---------------------------------------------------------------------------------------- */

  /* A grid that has been knocked about has had its faults cleared as they came: each low-voltage circuit out (a share
     C.lvOut of them) has a span cut somewhere along it and its fuse at the transformer gone; each fused branch of the
     primary out (C.mvOut) the same, its fuse gone. The rest is on. */
  P.gridState = function (           C     , rnd              ) {
    const Pw = this.power; if (!Pw || !Pw.mvOrder) return;
    const cutIn = (head     , circuit        ) => {
      const below = this.gridBelow(head, circuit), n = below[Math.floor(rnd() * below.length)];
      if (n) { if (circuit === 'lv') n.lvCut = true; else n.cut = true; }
    };
    for (const c of Pw.circuits) if (rnd() < (C.lvOut || 0)) { const h = Pw.nodes[c.head]; cutIn(h, 'lv'); h.lvFuse = true; }
    for (const s of Pw.spurs) if (rnd() < (C.mvOut || 0)) { const h = Pw.nodes[s.head]; cutIn(h, 'mv'); h.fuse = true; }
  };

  /* ---- reading the network --------------------------------------------------------------------------------------- */

  /* The head of the low-voltage circuit a pole is on (its fuse at the transformer), or null on the transformer's own pole. */
  P.gridCircuitOf = function (           n     )      {
    const Pw = this.power; if (!Pw || !n) return null;
    let guard = 0;
    while (n && n.circuit == null && n.lvUp >= 0 && guard++ < 4000) n = Pw.nodes[n.lvUp];
    return n && n.circuit != null ? n : null;
  };
  /* The transformer a node is fed from (a pole of the secondary, a house by its pole, a lamp by its pole), or null for a
     pole of the primary alone. */
  P.gridTxOf = function (           n     )      {
    const Pw = this.power; if (!Pw || !Pw.tx || !n) return null;
    if (n.kind === 'service') n = Pw.nodes[n.up];
    let guard = 0;
    while (n && n.tx == null && n.lvUp >= 0 && guard++ < 4000) n = Pw.nodes[n.lvUp];
    return n && n.tx != null && n.lv ? Pw.tx[n.tx] : null;
  };
  /* The head of the fused branch of the primary a pole is on, or null on a trunk. */
  P.gridSpurOf = function (           n     )      {
    const Pw = this.power; if (!Pw || !n) return null;
    let guard = 0;
    while (n && n.kind === 'pole' && n.spur == null && n.up >= 0 && guard++ < 4000) n = Pw.nodes[n.up];
    return n && n.spur != null ? n : null;
  };
  /* Every node below a head on one circuit ('mv' by up, 'lv' by lvUp), the head first. */
  P.gridBelow = function (           head     , circuit        )        {
    const Pw = this.power; if (!Pw || !head) return [];
    const key = circuit === 'lv' ? 'lvUp' : 'up';
    /* each pole's children on each circuit, made once: the network's shape does not change after it is laid */
    const K = Pw._kids || (Pw._kids = {});
    if (!K[key]) { const m = new Map                  (); for (const n of Pw.nodes) if (n.kind === 'pole' && n[key] >= 0) { let a = m.get(n[key]); if (!a) m.set(n[key], a = []); a.push(n.id); } K[key] = m; }
    const out = [head];
    for (let k = 0; k < out.length; k++) for (const id of K[key].get(out[k].id) || []) out.push(Pw.nodes[id]);
    return out;
  };

  /* ---- the long lines in a magnetic storm (Stars 7.326) --------------------------------------------------------------- */
  /* The district's own lines are short and its primary is not earthed at both ends: a storm drives nothing through
     them. What feeds them is not so: the transmission system beyond the map runs hundreds of kilometres between
     transformers whose neutrals are earthed, and the electric field a storm lays along the ground (wmm.ts geoE) drives
     a steady current through each. Tens of amperes of it saturate a transformer's core on half of every cycle; it
     draws reactive power and throws harmonics, the protection takes the compensators off, and the voltage falls away
     across the whole system (Quebec, 13 March 1989: ninety seconds from the first trip to six million people dark,
     nine hours to restore). So the storm's mark on a battle is the feed gone at the map's edge, everywhere at once:
       GRID.gicTrip     the field (V/km) at which the system upstream goes (EST 1.5: Quebec's went near 2, on long lines
                        over old rock; a modern system is hardened to more, an old one to less);
       GRID.gicRestore  how long it takes to put together again (EST six hours).
     The state is the world's, not the battle's: a battle that opens in the hours after the field passed the mark opens
     dark (the past GRID.gicRestore is looked through once, by the two minutes). Only a feed this put out is put back. */
  if (GRID.gicTrip === undefined) GRID.gicTrip = 1.5;
  if (GRID.gicRestore === undefined) GRID.gicRestore = 6 * 3600;
  /* when the system upstream is out until (a world time), for a place: looked back once, then kept up by the system */
  function gicOutUntil(lat        , lon        , tw        )         {
    const MAG = root.CinderMagnetic;
    if (!MAG || !MAG.geoE) return 0;
    let until = 0;
    for (let t = tw - GRID.gicRestore; t <= tw; t += 120) {
      /* (nothing to find in a quiet quarter hour: a field of this size wants Kp 8 and more) */
      const g = MAG.geoE(lat, lon, t);
      if (g.e >= GRID.gicTrip) until = t + GRID.gicRestore;
      else if (g.kp < 6) t += 780;
    }
    return until;
  }
  /* (asked of other places too: the lamps of the atlas's towns go out by the same law, sky-glow.ts) */
  GRID.gicOutUntil = gicOutUntil;
  if (root.CinderEngine && root.CinderEngine.system) root.CinderEngine.system({
    name: 'grid.storm',
    reads: ['atlas.when', 'world.magnetic'], writes: ['power.feed'],
    phase: 'end', every: 10,
    when: (sim     ) => GRID.storm !== false && !!(sim.power && sim.power.feeds && sim.power.feeds.length && sim.atlas && sim.atlas.when && typeof sim.atlas.when.t === 'number'),
    run(sim     ) {
      const Pw = sim.power, MAG = root.CinderMagnetic;
      if (!MAG || !MAG.geoE || !MAG.placeOf) return;
      const pl = MAG.placeOf(sim); if (!pl.placed) return;
      const tw = sim.atlas.when.t + (sim.time || 0);
      if (Pw.gicUntil === undefined) Pw.gicUntil = gicOutUntil(pl.lat, pl.lon, tw);
      const g = MAG.geoE(pl.lat, pl.lon, tw);
      Pw.gicE = g.e;
      if (g.e >= GRID.gicTrip) Pw.gicUntil = tw + GRID.gicRestore;
      const out = tw < Pw.gicUntil;
      if (out && !Pw.feedDead) {
        Pw.feedDead = true; Pw.gic = true; Pw.dirty = true;
        Pw.events.push({ t: sim.time, kind: 'gic', e: Math.round(g.e * 100) / 100 });
        if (sim.time > 1) sim.log?.('POWER', 'Every light went out at once, here and to the horizon: the magnetic storm has put the grid out far beyond the district.');
      } else if (!out && Pw.gic) {
        Pw.feedDead = false; Pw.gic = false; Pw.dirty = true;
        sim.log?.('POWER', 'The mains are back: the grid has been put together again after the storm.');
      }
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);

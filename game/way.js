/* GENERATED from src/way.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The way 7.287 — how men find their way over a mountain: piece 3 of the mountain road (showcase/reading/mountain-road.md).

   The February pass (seed 61941968, the war map at -45, -427, coalition against federation, 180 s on autoplay): of 69
   searches for a section's way, 34 came back empty, every one a long climb (median 605 m, 95 m of rise), and the battle
   laid a straight line of waypoints over whatever was there, crags included. ALPHA was held 148 s of the 180 at the foot of
   a 50-degree band such a line went up. Three things were wrong, and each is mended in the battle's own route search
   (operations.ts pathTo, its cost layers, and ways.ts's long route), never in a second one:

     BY THE WAY IT GOES  a cell of steep ground had one price, the best of up, across and down it, so a crag whose ledges
                         let a man traverse it priced a climb up its face at the traverse. Now a step is priced by the way it
                         goes (steep.ts, the footing's own law): the time a metre of way in that direction takes him, straight
                         on or by legs either side of it (a boat beating to windward), over the walk the route already
                         prices. The search's layers may say so (operations.ts THE CONTRACT: `.edge`).
     THE LONG WAY        a long route is planned coarse and walked a leg at a time (ways.ts), but the plan was priced by what
                         the enemy can see and nothing else: it ran straight over the crags, its legs could not follow, and the
                         section fell back to the straight line. The plan now prices each of its steps by the man's own costs,
                         read along the step every 4 m by the same route layers his metre search reads (the slope by his gait,
                         the snow, his footing by the way the step goes), and guesses the rest of the way at the going rate of
                         the ground between, as a walker reckons a day by Naismith's rule. Where even the plan's legs cannot be
                         walked, a section follows the plan's turning points, not a line laid over everything.
     A MAN WHO CANNOT GO ON   a man held by his footing (steep.ts: where by his own reading even his hands would not hold)
                         waited, and nobody came for him. Now, held for a few seconds, he takes it that this is no way for him:
                         the place is marked as his and his section's (it prices as ground nobody of theirs would go on, the
                         way he was going), and he and his section find their way again.

   THE CONTRACT
     S.mountainWayModel        the switch and the figures (.edge, .plan, .held: each its own); off, the battle is 7.286's
     S.steepStepCost(sim, u, x, y, dx, dy)   what a step into (x, y) going (dx, dy) adds to his route (steep.ts)
     S.wayPolar(sim, u, x, y)  his paces at sixteen headings there and the time a metre of way takes along each lattice way
     S.wayGroundOf(sim, u)     the plan's prices for this man by his own route layers (this file): .step(ax, ay, bx, by,
                               dx, dy) what walking a straight step adds, .rate(ax, ay, bx, by) the going rate between
     S.wayNoGo(sim, u)         the places his section has found no way for its men, [{x, y, hx, hy, shut, t, id}]: shut
                               the ways (bits, E W N S NE SW SE NW) no step near it may go
     S.wayHeldWatch(sim)       the watch on held men the engine runs every half second (system 'way.held'; tests)
     S.mountainWayModel.stats  the counts */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim, S = SIM && SIM.Simulation;
  if (!S) return;
  const WM      = S.mountainWayModel = {
    on: true,
    edge: true,          // a step priced by the way it goes (steep.ts)
    plan: true,          // the long way's plan priced by the man's own costs (ways.ts)
    held: true,          // a man who cannot go on finds another way
    stats: { plans: 0, planSamples: 0, planMs: 0, planOver: 0, linesAvoided: 0, lines: 0, held: 0, noGo: 0, rerouted: 0 }
  };
  {const L = S.livingSwitches || (S.livingSwitches = []); if (!L.includes('mountainWayModel')) L.push('mountainWayModel');}
  const on = (k        )          => WM.on === true && WM[k] !== false;

  /* ---- THE LONG WAY: the plan's step priced by the man's own costs --------------------------------------------------- */
  /* ways.ts plans a long route over cells of 2 to 8 m and walks it a metre leg at a time. A step of its plan cost its length
     and what the holder's eyes see of it; the ground itself was free, so on the pass every plan ran over the crags and its
     first legs could not be walked (68 of 107). Now a step of the plan also costs what the metre search would charge to
     walk it straight: the route layers of the battle (routeCost's chain, operations.ts THE CONTRACT) read for this man at the
     middle of every piece of `every` metres along it, each the way the step goes (a layer's `.edge`), and the slope over each
     piece by his gait (the base's). The layer of ways.ts itself is left out: the plan prices what is seen its own way.
     All in metres of flat walking, the plan's own unit. Every 4 m: a band of crag narrower than that may slip between two
     readings of a step, and the metre legs walk round it; at 2 m the first plan of each section read some thirty thousand
     cold cells of the pass and held the battle half a second. */
  WM.planRead = { every: 4, rateN: 48, rateMin: 1.2, life: 20 };
  /* A man's priced steps are kept for `life` s (a section asks for its way again every 18 s, the same man priced; the snow
     is trodden and his kit changes slower than that), by the plan's grid: the step from cell k going way d. */
  const MEMO = new WeakMap          ();
  /* a place marked no way (below) prices the plan's steps again */
  const GEN = { n: 0 };
  function memoOf(sim     , m     , C        )                      {
    let M = MEMO.get(m);
    if (!M || M.sim !== sim || M.map !== sim.map || M.C !== C || M.gen !== GEN.n || sim.time - M.t0 > WM.planRead.life || sim.time < M.t0) { M = { sim, map: sim.map, C, gen: GEN.n, t0: sim.time, m: new Map() }; MEMO.set(m, M); }
    return M.m;
  }
  /* the chain prepared for this man, as a search prepares it (operations.ts prepCost): the base's slope, height and cell,
     then each layer's function of a cell, innermost first; null where the chain does not end in the base */
  function chainOf(sim     , u     )      {
    let f = sim.routeCost;
    const layers        = [];
    while (f && f.layer) { layers.push(f.layer); f = f.layer.inner; }
    if (!(f && f.base)) return null;
    const b = f.base.prepare.call(sim, u, false), lay        = [];
    for (let i = layers.length - 1; i >= 0; i--) {
      if (layers[i].ways) continue;
      const t = layers[i].prepare.call(sim, u, false);
      if (t) lay.push(t);
    }
    return { slope: b.slope || null, k: b.k, height: b.height, cell: b.cell || null, lay };
  }
  /* whether the asker is a man or a section's stand-in (a bare point has no gait, no kit, no footing) */
  const asker = (u     )          => !!u && (u.as !== undefined || (u.id != null && u.alive != null)) && (u.team === 0 || u.team === 1);
  S.wayGroundOf = function (sim     , u     )      {
    if (!on('plan') || !asker(u) || !sim.heightAt || !sim.routeCost) return null;
    const ch = chainOf(sim, u);
    if (!ch) return null;
    const H = ch.height, slope = ch.slope, k = ch.k, cell = ch.cell, lay = ch.lay, n = lay.length, R = WM.planRead;
    /* what a metre adds at (x, y) for a step going (dx, dy) on the lattice: the cell's numbers are a lattice step's, a
       diagonal one 1.41 m long */
    const at = (x        , y        , dx        , dy        )         => {
      const xi = Math.round(x), yi = Math.round(y);
      let c = cell ? +cell.call(sim, xi, yi) : 0;
      for (let i = 0; i < n; i++) { const f = lay[i]; if (f.edgeOnly) { c += +f.edge.call(sim, xi, yi, dx, dy); continue; } const v = +f.call(sim, xi, yi); c += v > 0 && f.edge ? +f.edge.call(sim, xi, yi, dx, dy) : v; }
      return dx && dy ? c / Math.SQRT2 : c;
    };
    /* a straight step from (ax, ay) to (bx, by), going (dx, dy): what walking it adds over its length */
    const step = (ax        , ay        , bx        , by        , dx        , dy        )         => {
      const len = Math.hypot(bx - ax, by - ay), ns = Math.max(1, Math.round(len / R.every)), Ls = len / ns;
      let e = 0, hp = +H.call(sim, ax, ay);
      for (let i = 1; i <= ns; i++) {
        const xe = ax + (bx - ax) * i / ns, ye = ay + (by - ay) * i / ns, he = +H.call(sim, xe, ye);
        const xm = ax + (bx - ax) * (i - 0.5) / ns, ym = ay + (by - ay) * (i - 0.5) / ns;
        e += (slope ? slope(he - hp, Ls) : Math.abs(he - hp) * k) + at(xm, ym, dx, dy) * Ls;
        hp = he;
      }
      WM.stats.planSamples += ns;
      return e;
    };
    /* THE GOING RATE: what a metre of the country between costs him, the median along the straight line (a crag on it is
       one sample of many; the way round is the country's rate), flat walking 1. The plan guesses the rest of its way at
       this rate, as a walker reckons his day by Naismith's rule (an hour for five kilometres, and one more for every 600 m
       of climb): its guess is the rest of the way as the crow flies at the rate the country goes. */
    const rate = (ax        , ay        , bx        , by        )         => {
      const len = Math.hypot(bx - ax, by - ay);
      if (!(len > 1)) return R.rateMin;
      const N = Math.max(4, Math.min(R.rateN, Math.round(len / 8))), Ls = len / N;
      const dx = Math.abs(bx - ax) * 2.414 < Math.abs(by - ay) ? 0 : Math.sign(bx - ax), dy = Math.abs(by - ay) * 2.414 < Math.abs(bx - ax) ? 0 : Math.sign(by - ay);
      const v           = [];
      let hp = +H.call(sim, ax, ay);
      for (let i = 1; i <= N; i++) {
        const xe = ax + (bx - ax) * i / N, ye = ay + (by - ay) * i / N, he = +H.call(sim, xe, ye);
        const xm = ax + (bx - ax) * (i - 0.5) / N, ym = ay + (by - ay) * (i - 0.5) / N;
        v.push(1 + ((slope ? slope(he - hp, Ls) : Math.abs(he - hp) * k) / Ls) + at(xm, ym, dx, dy));
        hp = he;
      }
      v.sort((p, q) => p - q);
      return Math.max(R.rateMin, v[(v.length - 1) >> 1]);
    };
    /* the plan's step from its cell k going way d (0-7), kept for the man: memo (cell size C) */
    const man = u.as || u, memo      = { C: -1, m: null };
    const edge = (kk        , d        , C        , ax        , ay        , bx        , by        , dx        , dy        )         => {
      if (memo.C !== C) { memo.C = C; memo.m = memoOf(sim, man, C); }
      const key = kk * 8 + d, c = memo.m.get(key);
      if (c !== undefined) return c;
      const e = step(ax, ay, bx, by, dx, dy);
      memo.m.set(key, e);
      return e;
    };
    return { step, rate, edge };
  };

  /* ---- A MAN WHO CANNOT GO ON ------------------------------------------------------------------------------------- */
  /* His footing holds him (steep.ts: going, his hands down, by his own reading of his slowest step he will not go on) where
     his route said there was a way: the route read the cell at two metres and let him zigzag, and he is at a point on it,
     going straight; or his section was following a plan's turning points over ground its legs could not walk. Until now he
     stood there: on the pass ALPHA's men were held 122 to 152 s of the 180, and nothing asked again.

     Held for `after` seconds (he looks for a hold, tries, and takes it there is none), he marks the place, and looks round
     him: which of the eight ways his feet will take him from where he stands, by his own reading of the ground there (the
     footing's paces at sixteen headings, steep.ts S.wayPolar), and the way he was going besides (within 60 degrees of it,
     cos 0.5). The mark is his section's: a step into ground within `r` of it, going one of the ways he found shut, prices
     as ground nobody of theirs would go on (the footing's route.beyond, 200 m of flat a metre); the ways open there are as
     they were. Then he asks his way again, and so does his section. On the pass ALPHA's second man stood on 50-degree snow
     whose route cell, read two metres off, let him go down it; his own feet took him north or south along it and no other
     way, and a mark of the one way he had tried sent him down instead, to be held again, eighty-eight times. Held again
     further on, he marks again, so the marks walk along a face until the way goes round it: what a party does that finds
     its line will not go. Kept `keep` s, at most `most` a section (the oldest go first). Every figure EST. */
  WM.heldRead = { after: 4, r: 3, cos: 0.5, keep: 600, most: 24, every: 0.5 };
  const NOGO = new WeakMap          ();       // sim -> { map, by: Map(team:squad -> marks) }
  const HELD = new WeakMap          ();       // man -> { since }
  const noGoStore = (sim     )      => {
    let N = NOGO.get(sim);
    if (!N || N.map !== sim.map) { N = { map: sim.map, by: new Map() }; NOGO.set(sim, N); }
    return N;
  };
  /* the eight ways of the search's lattice (operations.ts PATH_DIRS: E, W, N, S, NE, SW, SE, NW), from a step's sign */
  const LAT9 = [5, 3, 6, 1, -1, 0, 7, 2, 4];   // (dy + 1) * 3 + (dx + 1)
  const latOf = (dx        , dy        )         => { const i = LAT9[(Math.sign(dy) + 1) * 3 + Math.sign(dx) + 1]; return i < 0 ? 0 : i; };
  const LDX = [1, -1, 0, 0, 1, -1, 1, -1], LDY = [0, 0, 1, -1, 1, -1, -1, 1];
  /* the ways shut to him from where he stands: those his feet will not take (a pace of nought by his own reading), and those
     within 60 degrees of the way he was going */
  function shutWays(sim     , u     , hx        , hy        )         {
    const pol = S.wayPolar ? S.wayPolar(sim, u, u.x, u.y) : null, cs = WM.heldRead.cos;
    let m = 0;
    for (let d = 0; d < 8; d++) {
      const n = d < 4 ? 1 : Math.SQRT2;
      if ((LDX[d] * hx + LDY[d] * hy) / n >= cs || (pol && !(pol.feet[pol.lat[d]] > 0))) m |= 1 << d;
    }
    return m;
  }
  const sideKey = (u     )                => u && (u.team === 0 || u.team === 1) && u.squad != null ? u.team + ':' + u.squad : null;
  /* the marks that bind this man (a section's stand-in: its man's), the stale ones dropped */
  function marksOf(sim     , u     )               {
    const m = u && u.as || u, k = sideKey(m);
    if (!k) return null;
    const N = NOGO.get(sim);
    if (!N || N.map !== sim.map) return null;
    const L = N.by.get(k);
    if (!L || !L.length) return null;
    const keep = WM.heldRead.keep;
    while (L.length && sim.time - L[0].t > keep) L.shift();
    return L.length ? L : null;
  }
  /* the layer's function of a cell for this man: the most a step into it adds (beyond, near a mark), and `.edge` by the way
     the step goes (operations.ts THE CONTRACT) */
  function noGoOf(sim     , u     )      {
    if (!on('held')) return null;
    const L = marksOf(sim, u);
    if (!L) return null;
    const H = WM.heldRead, r2 = H.r * H.r, B = S.steepModel && S.steepModel.route ? S.steepModel.route.beyond : 200;
    const near = (x        , y        )          => {
      for (let i = 0; i < L.length; i++) { const p = L[i], dx = x - p.x, dy = y - p.y; if (dx * dx + dy * dy <= r2) return true; }
      return false;
    };
    const f      = (x        , y        )         => near(x + 0.5, y + 0.5) ? B : 0;
    f.edge = (x        , y        , dx        , dy        )         => {
      const cx = x + 0.5, cy = y + 0.5, bit = 1 << latOf(dx, dy);
      for (let i = 0; i < L.length; i++) {
        const p = L[i], ex = cx - p.x, ey = cy - p.y;
        if (ex * ex + ey * ey <= r2 && (p.shut & bit) !== 0) return B;
      }
      return 0;
    };
    return f;
  }
  {
    const P = S.prototype, innerRC = P.routeCost;
    if (innerRC) {
      const rc      = function (           u     , a     , b     , vehicle     ) {
        const c = innerRC.call(this, u, a, b, vehicle);
        if (vehicle) return c;
        const f = noGoOf(this, u);
        if (!f) return c;
        return f(b.x, b.y) > 0 ? c + f.edge(b.x, b.y, b.x - a.x, b.y - a.y) : c;
      };
      rc.layer = {
        noGo: true,
        inner: innerRC,
        prepare(           u     , vehicle     ) { return vehicle ? null : noGoOf(this, u); }
      };
      P.routeCost = rc;
    }
  }
  S.wayNoGo = (sim     , u     )        => (marksOf(sim, u) || []).map((p     ) => ({ x: p.x, y: p.y, hx: p.hx, hy: p.hy, shut: p.shut, t: p.t, id: p.id }));
  /* the watch: every half second, each man his footing holds; held long enough, the mark, and his way and his section's
     asked again */
  function heldWatch(sim     )       {
    const H = WM.heldRead, t = sim.time, SM = S.steepModel, ahead = SM && SM.ahead > 0 ? SM.ahead : 0.4;
    for (const u of sim.units) {
      if (!u.alive || u.vehicle || (u.team !== 0 && u.team !== 1)) continue;
      const F = u._foot;
      if (!(F && F.held && t - F.t < 1)) { if (HELD.has(u)) HELD.delete(u); continue; }
      let h = HELD.get(u);
      if (!h) { h = { since: t }; HELD.set(u, h); }
      if (t - h.since < H.after) continue;
      h.since = t;
      const k = sideKey(u);
      if (!k) continue;
      const N = noGoStore(sim);
      let L = N.by.get(k);
      if (!L) { L = []; N.by.set(k, L); }
      L.push({ x: u.x + F.hx * ahead, y: u.y + F.hy * ahead, hx: F.hx, hy: F.hy, shut: shutWays(sim, u, F.hx, F.hy), t, id: u.id });
      while (L.length > H.most) L.shift();
      GEN.n++;
      WM.stats.held++; WM.stats.noGo = L.length;
      /* his way asked again (his own mover asks as soon as his path is empty), and his section's */
      if (u.path) u.path.length = 0;
      if (u.slotPathAt != null) u.slotPathAt = t;
      u.intent = 'No way up here';
      const sec = sim.sectionAI && sim.sectionAI[u.squad];
      if (sec && sec.team === u.team) { sec.routeAt = -99; WM.stats.rerouted++; }
    }
  }
  S.wayHeldWatch = heldWatch;
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'way.held',
    reads: ['units.foot'], writes: ['units.path', 'sections.route', 'way.noGo'],
    phase: 'end', every: WM.heldRead.every,
    when: (sim     ) => on('held') && !!S.steepModel && S.steepModel.on !== false && !!sim.units,
    run(sim     ) { heldWatch(sim); },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);

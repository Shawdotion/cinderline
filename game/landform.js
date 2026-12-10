/* GENERATED from src/landform.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* landform.ts (High ground, piece 1): a placed battle's country, its heights from the atlas, shaped by its water.

   A battle placed in the Vir stood on ground the war made up for it (war-world.js: summed noise, 0 to about 130 m over
   the whole front, with rivers drawn straight across it from north to south), while the atlas held the Vir's own
   heights at the place (2 km cells, 3,663 m at the highest, a fifth of the land over 1,000 m) and gave the battle only
   their names. Now the world made round a placed battle takes its heights from the atlas, and the country between the
   atlas's points, which 2 km cells cannot hold, is shaped by what shapes real country, its water:

     THE BIG SHAPE   the atlas's heights, a smooth curve through its cells' centres (Catmull-Rom, both ways).
     THE WATER       the river and its streams where the atlas has them. The river is the level the country's water runs
                     down to, at the river's own height (its course, height and width are the atlas's); a stream is a
                     line the water is led along, carrying what it gathered upstream of the world (Hack's law: a stream
                     L km long drains (L / 1.27)^(1 / 0.6) km2). The sea, a lake and the world's own edges are levels too.
     THE FALL        each 50 m cell hands its water to the neighbour it drains to, found by a priority flood out from
                     every level (a hollow fills to its spill and drains on), and the water is summed downhill: each
                     cell's catchment, A, in square metres.
     THE SLOPE       a channel is gentler the more water it carries: S = q / sqrt(A), the stream power law at its steady
                     state, where the land rises as fast as its water wears it down (rivers measure A to a power between
                     0.35 and 0.6; 0.5 here). No hillside stands steeper than its rock lets it, 31 to 40 degrees, the
                     angles loose rock and soil come to rest at. The rock is not the same everywhere: how readily it
                     wears (q, +-45 %) changes over a few hundred metres to a few kilometres, so soft ground wears into
                     valleys and hard stands as ridges, which is what starts the water's ways branching as they do.
                     Each cell is its receiver's height and its slope times the step between them; the water takes the
                     steepest way down.
     THE MATCH       q is how hard the land is pushed up against how hard its water wears it down. It is set so that
                     the country, seen at the atlas's scale, is the atlas: where the made country stands lower than the
                     atlas on average over a kilometre and more, q is raised, where higher, lowered, smoothly, and the
                     fall is found again on the new heights (eight rounds). So a valley is cut where the water runs, and
                     as deep as there is height to cut it in, down to its river; a plain whose river runs barely below
                     it stays a plain; a mountain is a mountain.

   The whole is a pure function of the place and the world's size: the same heights in the page, the battle's worker and
   the headless proofs, and nothing drawn from any battle's dice. Two worlds made round places a few kilometres apart are
   made separately, and differ near their own edges where they overlap (a world made by squares is for later).

     W.landform(at, w, h)        the country round a sheet point {sheet:'vir', x, y} (km) for a world w x h metres whose
                                 middle is that point: {cell, gw, gh, ox, oy, z, A, hAt(wx, wy), rivers, stats}, made
                                 2 km beyond the world's edges (so the ground past a battle's edge is the world's too);
                                 null where the atlas or its sheet is not loaded
     W.landformModel             {on, made, ms}: off, a placed world is made as it was */
(function (root     ) {
  'use strict';
  const W = root.CinderWar || (root.CinderWar = {});
  const LF = W.landformModel || (W.landformModel = { on: true, made: 0, ms: 0 });
  const CELL = 50;          // metres a side of the country's own grid
  const PAD = 2000;         // metres made beyond each of the world's edges
  const QMIN = 0.3, QMAX = 2000, ROUNDS = 8;
  const SETTLED = new Set(['city', 'town', 'village', 'works', 'port', 'line', 'pit']);   // the atlas's kinds of place men live in
  const NOISE_SEED = 0x1a9df0;
  const cache = new Map             ();

  const DM = () => root.CinderDMath;
  const clamp = (v        , a        , b        ) => Math.max(a, Math.min(b, v));

  /* ---- the atlas -------------------------------------------------------------------------------------------- */
  /* a Catmull-Rom curve through four values at t in [0, 1] between the middle two */
  function cubic(p0        , p1        , p2        , p3        , t        )         {
    return p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
  }
  function cellOf(sh     , x        , y        )         {
    const g = sh.grid, c = clamp(Math.floor((x - g.x0) / g.cell), 0, g.W - 1), r = clamp(Math.floor((g.y1 - y) / g.cell), 0, g.H - 1);
    return r * g.W + c;
  }
  /* the atlas's height at a sheet point (km), by the curve through its cells' centres */
  function atlasHeight(sh     , x        , y        )         {
    const g = sh.grid, e = sh.elev, fx = (x - g.x0) / g.cell - 0.5, fy = (g.y1 - y) / g.cell - 0.5;
    const c = Math.floor(fx), r = Math.floor(fy), u = fx - c, v = fy - r;
    const at = (cc        , rr        ) => e[clamp(rr, 0, g.H - 1) * g.W + clamp(cc, 0, g.W - 1)];
    const row = (rr        ) => cubic(at(c - 1, rr), at(c, rr), at(c + 1, rr), at(c + 2, rr), u);
    return cubic(row(r - 1), row(r), row(r + 1), row(r + 2), v);
  }
  /* the spread of the atlas's heights in the nine cells round a point: how broken the country is at its scale */
  function atlasSpread(sh     , x        , y        )         {
    const g = sh.grid, e = sh.elev, c = clamp(Math.floor((x - g.x0) / g.cell), 0, g.W - 1), r = clamp(Math.floor((g.y1 - y) / g.cell), 0, g.H - 1);
    let lo = Infinity, hi = -Infinity;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      const v = e[clamp(r + dr, 0, g.H - 1) * g.W + clamp(c + dc, 0, g.W - 1)];
      if (v < lo) lo = v; if (v > hi) hi = v;
    }
    return hi - lo;
  }

  /* ---- noise (to start the water's ways off; the fall then shapes them) --------------------------------------- */
  function hash2(x        , y        , s        )         {
    let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ Math.imul(s | 0, 0x9e3779b9);
    h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  function noise(x        , y        , s        )         {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x        , y        , s        , oct        )         {
    let t = 0, amp = 1, norm = 0, f = 1;
    for (let i = 0; i < oct; i++) { t += noise(x * f, y * f, s + i * 101) * amp; norm += amp; amp *= 0.5; f *= 2.03; }
    return t / norm;
  }

  /* ---- a heap of cells by key, lowest first (ties by the lower index, so every engine pops the same order) ---- */
  function makeHeap(n        ) {
    const k = new Float64Array(n), id = new Int32Array(n);
    let size = 0;
    const less = (a        , b        ) => k[a] < k[b] || (k[a] === k[b] && id[a] < id[b]);
    const swap = (a        , b        ) => { const t = k[a]; k[a] = k[b]; k[b] = t; const u = id[a]; id[a] = id[b]; id[b] = u; };
    return {
      get size() { return size; },
      push(key        , i        ) {
        let c = size++; k[c] = key; id[c] = i;
        while (c > 0) { const p = (c - 1) >> 1; if (!less(c, p)) break; swap(c, p); c = p; }
      },
      pop()         {
        const top = id[0]; size--;
        if (size > 0) {
          k[0] = k[size]; id[0] = id[size];
          let c = 0;
          for (;;) { const l = 2 * c + 1, r = l + 1; let m = c; if (l < size && less(l, m)) m = l; if (r < size && less(r, m)) m = r; if (m === c) break; swap(c, m); c = m; }
        }
        return top;
      },
      key0()         { return k[0]; }
    };
  }

  /* a box blur of radius rad cells, both ways, twice (near enough a Gaussian of sigma ~ 0.8 rad) */
  function blur(src              , gw        , gh        , rad        )               {
    let a = Float64Array.from(src), b = new Float64Array(src.length);
    for (let pass = 0; pass < 2; pass++) {
      for (let y = 0; y < gh; y++) {
        let s = 0, n = 0; const row = y * gw;
        for (let x = 0; x < Math.min(gw, rad); x++) { s += a[row + x]; n++; }
        for (let x = 0; x < gw; x++) {
          const add = x + rad, sub = x - rad - 1;
          if (add < gw) { s += a[row + add]; n++; }
          if (sub >= 0) { s -= a[row + sub]; n--; }
          b[row + x] = s / n;
        }
      }
      for (let x = 0; x < gw; x++) {
        let s = 0, n = 0;
        for (let y = 0; y < Math.min(gh, rad); y++) { s += b[y * gw + x]; n++; }
        for (let y = 0; y < gh; y++) {
          const add = y + rad, sub = y - rad - 1;
          if (add < gh) { s += b[add * gw + x]; n++; }
          if (sub >= 0) { s -= b[sub * gw + x]; n--; }
          a[y * gw + x] = s / n;
        }
      }
    }
    return a;
  }

  /* ---- the country at a battle's own scale (Real mountains) -------------------------------------------------- */
  /* The landform's own law again, at 10 m, over a battle's window and a margin round it. The 50 m country is the atlas
     this one is matched to (seen at 200 m and more), and the window's edges and the river are its levels, at the 50 m
     country's height there, so the fine country meets the coarse one at its edges; a cell's water is its own catchment
     or the coarse country's there, whichever is the more (a valley that enters the window brings its water with it). The
     rock wears unevenly over a few hundred metres (its q, +-45 %) and stands no steeper than 31 to 40 degrees, as in the
     coarse country, so the gullies the 50 m cells could not hold are cut by the same water, the ridges between them
     sharpen, and the steepest ground stands at the angle its rock comes to rest at. A battle had stood on the coarse
     country sampled at 100 m and spread over 90 m bumps: hills melted round, with no gully and no crest.
       W.landformFine(LF, x0, y0, S)   the fine country over the window [x0, x0 + S] x [y0, y0 + S] of the world LF was
                                       made for (its metres): {cell, gw, gh, ox, oy, z, hAt(wx, wy), stats}; LF's heights */
  /* march (off): the heights the slopes make found by fast marching (the steady state, |grad z| = S, as an eikonal equation),
     not built along the fall's tree over its 8 ways (false: the tree, as it was first built). The tree's heights are
     distances measured over 8 ways, an octagon's metric, not a circle's: a hillside came out as flat facets, its fall
     only ever along a grid line or a diagonal, and the valleys cut by that fall ran straight along the grid for hundreds
     of metres. Off: marched, the hillsides come out exactly plane, every 10 m strip of one sends its water straight down
     beside the next, and each strip cuts a rill of its own, a comb of parallel gullies 10 m apart and blocks between them
     (design-work/hills v-quad.png); the tree's water gathers as water does.
     rough, roughL: the rock's small unevenness (EST: +-4 m over some 100 m), in the way the water takes and not in the
     heights: from a point where the window's edge is low the 8 ways had run a valley dead straight up the grid, nothing
     in an even rock turning it aside.
     start: the first round's water runs on the coarse country blurred over some 150 m (cells; 0: on the coarse country
     itself). The water keeps to a valley once it has one, round after round, so the first round's ways are the fine
     country's for good, and the coarse country's own 8 ways had run its valleys dead straight along its 50 m grid, a
     grain finer than its cells can hold truly; blurred past it, its hills and main valleys stay and the water finds
     its own ways through them.
     fail: what stands steeper than its rock rests at comes down (false: left standing). Where two of the fall's trees meet
     at a divide, each built up from its own side, one side can stand over the other by more than its rock holds: a pass
     from the lowest up, each cell no higher than any neighbour plus its rest angle's rise over the step between them.
     smooth: passes of creep (the soil let down its slope a little each pass), which round the crests and the floors of
     the gullies, as the soil creeping down them does, and keep gullies some 20 m across */
  const FINE = { cell: 10, margin: 300, rounds: 6, match: 20, smooth: 8, march: false, dinf: true, inflow: true, rough: 4, roughL: 0.1, start: 15, fail: true,
    crag: { on: true, period: 80, thick: 0.35, edge: 0.06, dip: 0.08, maskL: 0.9, mask: [0.47, 0.6], steep: [1.7, 2.8],
      cliff: { on: true, face: 0.2, ledge: 0.15, bend: 0.06, gate: [0.5, 0.9] } },
    ice: { on: true, cool: 6.5, summer: 2, head: [0.04, 0.5], mid: 0.15, share: 0.5, spacing: 600, below: 100, lee: [1, -1],
      trough: { area: 1.5, below: 900, half: [120, 450], grow: 0.35, pow: 2.2 } } };
  /* (The country's rock) ice: what the glaciers of the last cold time left on the high ground (EST throughout, as glaciated
     mountains stand; to be cited). The snowline is where the warmest month means `summer` C (a glacier's own line runs
     near there in a wet climate); with the world `cool` C colder it lay cool / 6.5 km lower, and that old line is read
     off the place's climate (rock.ts climateLook: the pass, its warmest month 7 C at 2311 m, has its snowline near
     3080 m now and had it near 2080 m then). Above the old line (less `below` m) the head of every valley held a
     glacier of its own, which cut it into a corrie: the hollow's own shape (a catchment of `head` km2, most likely near
     `mid`), the lower `share` of its reach a floor, nearly level, and from the floor's edge a wall as steep as the rock
     there will stand, running inside the hollow's divides; the hollows
     that face the lee of the weather and away from the sun (`lee`: north-east, x east and y south) hold the most snow
     and are cut first, no two within `spacing` m. Where two corries back onto one ridge, what is left between them is
     an arete, with nothing here told to make one. Below them the ice gathered into the valleys: one that carried more
     than `trough.area` km2 of it, down to `trough.below` m under the old line, is a trough, its cross-section the
     power curve glaciated valleys keep (height over the floor as (d / half)^pow, pow near 2: a U, where water cuts a V),
     its half-width growing with the ice it carried (`half`, as area^grow). The ice only takes rock away. It is cut
     each round before the rock's failure and the match, so its walls stand only as steep as their own rock lets them
     (sound rock a wall, weak rock a slope of scree) and the country still matches the atlas. Needs the rock (its
     climate); off: no ice, the valleys as their water left them. */
  /* (Answering hills) crag: the rock that stands. In bedded rock (limestone, sandstone: EST, the country's rock is not
     known) a strong bed `thick` of every `period` metres of height stands as a cliff where it comes out on a hillside, its
     rest angle 60 to 70 degrees (`steep`, rise over run) where the broken rock and soil round it rest at 31 to 40; the beds
     tilted `dip` (rise over run) one way across the country, so a band crosses the slopes rather than ringing every hill;
     and only where the strong rock comes to the surface (`mask`: the share of the country over `maskL` km where it does).
     Rock does not creep, so the creep passes leave it as it stands. off: no crags, as before. */
  /* (Rock bands) cliff: the strong bed as it stands. The fall gives a band's cells their 60 to 70 degrees, but a cell is
     10 m and the bicubic between cells spread each band's 28 m of rise over 15 to 25 m as one even ramp of 45 to 65
     degrees: a steep slope, where such a bed stands as a wall, the weak rock above it worn back to a ledge along its top
     (EST, as scars and tiers of limestone and sandstone do). So within a band's heights, where its rock is strong, the
     ground follows a profile P(t) over the band's run (t from 0 at its foot to 1 at its top, by height): the bottom `face`
     of the run stands up to rf = ledge + (1 - ledge) / face times as steep as the ramp (4.4: some 75 to 80 degrees), the
     rest is a ledge at `ledge` of it, the two joined over `bend` of the run (P' a smoothstep between them, so P is exact:
     P(t) = ledge t + (rf - ledge) (t - J(t)), J the smoothstep's integral). The band's foot and top contours stay where
     the fall put them. Only where the ground stands steeper than `gate` (rise over run, the steepest of a cell's 3 x 3): a
     band crossing a gentle floor stays a low step there. With the cliff the rock creeps as the soil does: it skipped
     the creep to keep its steepness, which the cliff now gives it, and each of its cells kept the height the fall gave it,
     a metre or three either way from its neighbours, so a cliff keyed to them ran round each one, a line beaded with
     knobs and pits 10 to 20 m across. Off: each band's even ramp, as in 7.275. */
  /* dinf: the water shared down its fall's own way (D-infinity), not all of it to one of the 8 neighbours (false): on a
     hillside whose fall is a little off a grid line, every cell sent its water to the same neighbour along it, and the
     valley that water cut ran straight along the grid. The faces round a cell, each (across or along, diagonal): */
  const FACE = [1, 0, 1, -1, 0, -1, 1, -1, 0, -1, -1, -1, -1, 0, -1, -1, -1, 0, -1, 1, 0, 1, -1, 1, 0, 1, 1, 1, 1, 0, 1, 1];
  W.landformFineModel = FINE;
  const fineCache = new Map             ();
  function cubicOf(z     , gw        , gh        , ox        , oy        , cell        , wx        , wy        )         {
    const fx = clamp((wx - ox) / cell - 0.5, 1, gw - 2.001), fy = clamp((wy - oy) / cell - 0.5, 1, gh - 2.001);
    const i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, row = (jj        ) => {
      const c = jj * gw + i; return cubic(z[c - 1], z[c], z[c + 1], z[c + 2], u);
    };
    return cubic(row(j - 1), row(j), row(j + 1), row(j + 2), v);
  }
  W.landformFine = function (LF     , x0        , y0        , S        )      {
    if (!LF || !LF.z) return null;
    const wW = LF.gw * CELL - 2 * PAD, hW = LF.gh * CELL - 2 * PAD;
    const kmX = (wx        ) => LF.at.x + (wx - wW / 2) / 1000, kmY = (wy        ) => LF.at.y - (wy - hW / 2) / 1000;
    /* (The country's rock) the rock this window stands in (rock.ts): the unit at its middle, its climate there, its
       column of beds under that climate, and its lie in the world's metres. One unit a window: a contact between two
       rocks is not yet drawn through a battle. Off (W.rockModel.on false, or a crag model without the rock): one rock
       everywhere, as 7.327 had it. */
    const RKM = W.rockModel, RKA = W.rock, RK      = FINE.crag.on && RKM && RKM.on && RKA ? (() => {
      const xk = kmX(x0 + S / 2), yk = kmY(y0 + S / 2), unit = RKA.at(LF.at.sheet || 'vir', xk, yk); if (!unit) return null;
      const elev = cubicOf(LF.z, LF.gw, LF.gh, LF.ox, LF.oy, CELL, x0 + S / 2, y0 + S / 2), CL = RKA.climateLook(RKA.climateAt(LF.at.sheet || 'vir', xk, yk, elev));
      return { unit, rock: unit.rock, CL, elev, col: RKA.column(unit, CL.cover), fr: RKA.frame(unit, 1000 * LF.at.x - wW / 2, 1000 * LF.at.y + hW / 2) };
    })() : null;
    const ckey = LF.at.sheet + ':' + LF.at.x + ':' + LF.at.y + ':' + LF.gw + ':' + LF.gh + ':' + x0 + ':' + y0 + ':' + S + (FINE.crag.on && FINE.crag.cliff && FINE.crag.cliff.on ? ':cliff' : '') + (RK ? ':' + RK.unit.key + ':' + RK.CL.cover.toFixed(3) + ':' + RK.CL.warm : '') + (FINE.ice && FINE.ice.on ? ':ice' : '');
    const hit = fineCache.get(ckey); if (hit) return hit;
    const t0 = Date.now(), CF = FINE.cell, M = FINE.margin;
    const ox = x0 - M, oy = y0 - M, gw = Math.ceil((S + 2 * M) / CF), gh = gw, N = gw * gh;
    const B = new Float64Array(N), fixedZ = new Float64Array(N).fill(NaN), Ac = new Float64Array(N);
    const kq = new Float64Array(N), sc = new Float64Array(N);
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const c = j * gw + i, wx = ox + (i + 0.5) * CF, wy = oy + (j + 0.5) * CF;
      B[c] = cubicOf(LF.z, LF.gw, LF.gh, LF.ox, LF.oy, CELL, wx, wy);
      const fx = clamp((wx - LF.ox) / CELL - 0.5, 0, LF.gw - 1.001), fy = clamp((wy - LF.oy) / CELL - 0.5, 0, LF.gh - 1.001);
      const ii = Math.floor(fx), jj = Math.floor(fy), u = fx - ii, v = fy - jj, cc = jj * LF.gw + ii, A = LF.A;
      Ac[c] = A[cc] * (1 - u) * (1 - v) + A[cc + 1] * u * (1 - v) + A[cc + LF.gw] * (1 - u) * v + A[cc + LF.gw + 1] * u * v;
      if (i === 0 || j === 0 || i === gw - 1 || j === gh - 1) fixedZ[c] = B[c];
      const x = kmX(wx), y = kmY(wy);
      kq[c] = 0.55 + 0.9 * clamp((fbm(x / 0.45, y / 0.45, NOISE_SEED + 31, 4) - 0.5) * 2.2 + 0.5, 0, 1);
      sc[c] = 0.6 + 0.24 * clamp((fbm(x / 0.3, y / 0.3, NOISE_SEED + 37, 3) - 0.5) * 2.2 + 0.5, 0, 1);
    }
    /* the river's course, a level at the country's height there */
    for (const r of LF.rivers || []) {
      if (r.atlas !== 'river' || !r.pts) continue;
      const rr = Math.max((r.width || 20) / 2, CF * 0.75);
      for (let k = 0; k + 1 < r.pts.length; k++) {
        const a = r.pts[k], b = r.pts[k + 1], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / (CF / 2)));
        for (let s = 0; s <= n; s++) {
          const x = a.x + (b.x - a.x) * s / n, y = a.y + (b.y - a.y) * s / n, ci = Math.floor((x - ox) / CF), cj = Math.floor((y - oy) / CF), R = Math.ceil(rr / CF);
          for (let dj = -R; dj <= R; dj++) for (let di = -R; di <= R; di++) {
            const ii = ci + di, jj = cj + dj; if (ii < 0 || jj < 0 || ii >= gw || jj >= gh) continue;
            if (Math.hypot(ox + (ii + 0.5) * CF - x, oy + (jj + 0.5) * CF - y) > rr) continue;
            const c = jj * gw + ii; if (isNaN(fixedZ[c]) || B[c] < fixedZ[c]) fixedZ[c] = B[c];
          }
        }
      }
    }
    /* the water that comes into the window from the country round it: where a 50 m cell outside drains (its steepest fall
       of 8) to one inside, all it carries is put in at the first fine cell inside on that way, once, and the fine
       country's own fall takes it on from there (inj). The coarse catchment had been every fine cell's least water, so each
       of its 8-way lines, straight along the 50 m grid, was cut into the fine country as a valley (inflow false: as then) */
    const inj = new Float64Array(N);
    if (FINE.inflow) {
      const X0 = ox + CF, X1 = ox + (gw - 1) * CF, Y0 = oy + CF, Y1 = oy + (gh - 1) * CF;
      const inside = (x        , y        ) => x > X0 && x < X1 && y > Y0 && y < Y1;
      const I0 = Math.max(1, Math.floor((X0 - LF.ox) / CELL) - 2), I1 = Math.min(LF.gw - 2, Math.ceil((X1 - LF.ox) / CELL) + 2);
      const J0 = Math.max(1, Math.floor((Y0 - LF.oy) / CELL) - 2), J1 = Math.min(LF.gh - 2, Math.ceil((Y1 - LF.oy) / CELL) + 2);
      const I8 = [-1, 0, 1, -1, 1, -1, 0, 1], J8 = [-1, -1, -1, 0, 0, 1, 1, 1];
      for (let J = J0; J <= J1; J++) for (let I = I0; I <= I1; I++) {
        const C = J * LF.gw + I, cx = LF.ox + (I + 0.5) * CELL, cy = LF.oy + (J + 0.5) * CELL;
        if (inside(cx, cy)) continue;
        let best = 0, R = -1;
        for (let d = 0; d < 8; d++) {
          const s = (LF.z[C] - LF.z[(J + J8[d]) * LF.gw + I + I8[d]]) / (CELL * (I8[d] && J8[d] ? Math.SQRT2 : 1));
          if (s > best) { best = s; R = d; }
        }
        if (R < 0 || !inside(cx + I8[R] * CELL, cy + J8[R] * CELL)) continue;
        for (let k = 1; k <= 20; k++) {
          const x = cx + I8[R] * CELL * k / 20, y = cy + J8[R] * CELL * k / 20;
          if (inside(x, y)) { inj[Math.floor((y - oy) / CF) * gw + Math.floor((x - ox) / CF)] += LF.A[C]; break; }
        }
      }
    }
    const z = FINE.start ? blur(B, gw, gh, FINE.start) : Float64Array.from(B), recv = new Int32Array(N), order = new Int32Array(N), Aw = new Float64Array(N), zroot = new Float64Array(N);
    const key = new Float64Array(N), seen = new Uint8Array(N), q = new Float64Array(N).fill(20), rank = new Int32Array(N);
    const DI = [-1, 0, 1, -1, 1, -1, 0, 1], DJ = [-1, -1, -1, 0, 0, 1, 1, 1], DD = [Math.SQRT2, 1, Math.SQRT2, 1, 1, Math.SQRT2, 1, Math.SQRT2];
    const heap = makeHeap(N + 8);
    /* the march's: each cell's slope, whether its height is known (2), tried (1) or not reached (0), and its own heap (a
       cell is tried again from each neighbour that comes to be known: up to four entries) */
    const sl = new Float64Array(N), st = new Uint8Array(N), mheap = FINE.march ? makeHeap(4 * N + 8) : null, rn = new Float64Array(N);
    const fh = FINE.fail ? makeHeap(9 * N + 8) : null;
    if (FINE.rough) for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) rn[j * gw + i] = FINE.rough * 2 * (fbm(kmX(ox + (i + 0.5) * CF) / FINE.roughL, kmY(oy + (j + 0.5) * CF) / FINE.roughL, NOISE_SEED + 41, 3) - 0.5);
    /* the crags' rock: where it comes out (cm), how steep it stands (cs), the beds' tilt, and each round's strong rock (rk) */
    const CR = FINE.crag, sc0 = Float64Array.from(sc), cm = new Float64Array(N), cs = new Float64Array(N), rk = new Float64Array(N);
    const dipA = (LF.at.x * 12.9898 + LF.at.y * 78.233) % (2 * Math.PI), dipX = CR.dip * Math.cos(dipA), dipY = CR.dip * Math.sin(dipA);
    /* (The country's rock) with the rock: where its sound rock comes out and how steep it stands are the unit's; each
       cell's place in the rock less its height (off: the layering's own height there, rock.ts frame); and its joints,
       along which it wears readily (a gully) and does not stand. kq0: how hard each cell is to wear before its beds */
    const RR = RK ? RK.rock : null, off = RK ? new Float64Array(N) : null, kq0 = RK ? new Float64Array(N) : null;
    const mL = RR ? RR.maskL : CR.maskL, mk = RR ? RR.mask : CR.mask, stp = RR ? RR.steep : CR.steep;
    if (CR.on) for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const c = j * gw + i, wx = ox + (i + 0.5) * CF, wy = oy + (j + 0.5) * CF, x = kmX(wx), y = kmY(wy), m = fbm(x / mL, y / mL, NOISE_SEED + 47, 3);
      cm[c] = clamp((m - mk[0]) / (mk[1] - mk[0]), 0, 1);
      cs[c] = stp[0] + (stp[1] - stp[0]) * fbm(x / 0.2, y / 0.2, NOISE_SEED + 53, 2);
      if (RK) {
        const jz = RKA.jointAt(RK.unit, RK.fr.X0 + wx, RK.fr.Y0 - wy);
        off [c] = RK.fr.off(wx, wy); cm[c] *= 1 - jz; kq0 [c] = kq[c] * (1 - 0.6 * jz);
      }
    }
    /* the bed a place in the rock falls in: bU metres over its foot, bT thick, standing out bS (0 to 1) */
    const col = RK ? RK.col : null, Pp = RK ? RK.unit.P : CR.period, edgeM = CR.edge * CR.period;
    let bU = 0, bT = 0, bS = 0;
    const bedOf = (h        ) => { const n = Math.floor(h / Pp), b = col [((n % 16) + 16) % 16]; bU = h - n * Pp - b.a; bT = b.T; bS = b.show; };
    const crags = () => {
      if (!CR.on) return;
      /* a rock with beds stands where a strong bed comes out; one without stands wherever it is sound. Its strong rock
         wears less readily too (resist), so a hard bed or rib is left standing proud of the soft rock beside it */
      if (RK) {
        for (let c = 0; c < N; c++) {
          let band = 1;
          if (col) { bedOf(z[c] + off [c]); band = bS > 0 && bU >= 0 && bU <= bT ? clamp(Math.min(bU, bT - bU) / Math.min(edgeM, bT / 4), 0, 1) * bS : 0; }
          rk[c] = cm[c] * band; sc[c] = sc0[c] + (cs[c] - sc0[c]) * rk[c]; kq[c] = kq0 [c] * (1 + RR.resist * rk[c]);
        }
        return;
      }
      for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
        const c = j * gw + i; if (!(cm[c] > 0)) { rk[c] = 0; continue; }
        const h = z[c] + dipX * (i * CF) + dipY * (j * CF), u = ((h / CR.period) % 1 + 1) % 1;
        const band = clamp(Math.min(u, CR.thick - u) / CR.edge, 0, 1);
        rk[c] = cm[c] * band; sc[c] = sc0[c] + (cs[c] - sc0[c]) * rk[c];
      }
    };
    /* (The country's rock) the ice's cut (FINE.ice): the old snowline from the place's climate; the corries, best hollow
       first; then the troughs. It only takes away, so the side a hollow's ground already falls away on is left open
       (the corrie's lip) */
    const IC = FINE.ice, iceOn = !!(IC && IC.on && RK), elaOld = iceOn ? RK.elev + (RK.CL.warm - IC.summer) / RK.CL.lapse - IC.cool / RK.CL.lapse : Infinity;
    const iceStats = { ela: iceOn ? Math.round(elaOld) : null, corries: 0, trough: 0 }, wallS = RR ? RR.steep[1] : 2;
    const ice = () => {
      if (!iceOn) return;
      const zb = blur(z, gw, gh, 4), lx = IC.lee[0] / Math.hypot(IC.lee[0], IC.lee[1]), ly = IC.lee[1] / Math.hypot(IC.lee[0], IC.lee[1]);
      const cand             = [], lm = Math.log(IC.mid * 1e6), edge = 8;
      for (let j = edge; j < gh - edge; j++) for (let i = edge; i < gw - edge; i++) {
        const c = j * gw + i, A = Aw[c]; if (A < IC.head[0] * 1e6 || A > IC.head[1] * 1e6 || z[c] < elaOld - IC.below || !isNaN(fixedZ[c])) continue;
        const gx = zb[c + 4] - zb[c - 4], gy = zb[c + 4 * gw] - zb[c - 4 * gw], g = Math.hypot(gx, gy); if (!(g > 0)) continue;
        const lee = 0.5 - 0.5 * (gx * lx + gy * ly) / g, la = Math.log(A) - lm;
        const sc1 = (0.25 + 0.75 * lee) * Math.exp(-la * la / 0.8); if (sc1 > 0.2) cand.push([sc1, c]);
      }
      cand.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
      /* each corrie is its own hollow: the cells whose water comes down through its lowest point (up the fall's tree),
         so its outline is the hollow's and its wall runs inside the divides round it. In each of 24 ways out from that
         point the hollow reaches so far (dmax, smoothed round); the lower `share` of that reach is the floor, rising 4
         in 100, and from the floor's edge (which wanders a fifth either way) the wall, joined to it over 60 m */
      const took           = [], mark = new Int16Array(N), dm = DM(), NS = 24, dmax = new Float64Array(NS); let n = 0;
      const sector = (di        , dj        ) => ((dm ? dm.atan2(dj, di) : Math.atan2(dj, di)) / (2 * Math.PI) + 1) % 1 * NS;
      for (const [, c] of cand) {
        const i = c % gw, j = (c - i) / gw; let ok = !mark[c];
        for (const t of took) { const ti = t % gw, tj = (t - ti) / gw; if (Math.hypot(ti - i, tj - j) * CF < IC.spacing) { ok = false; break; } }
        if (!ok) continue;
        const id = took.length + 1, list           = [c]; mark[c] = id;
        for (let m = rank[c] + 1; m < N && ok; m++) { const q = order[m], r = recv[q]; if (r >= 0 && mark[r] === id) { if (mark[q]) ok = false; else { mark[q] = id; list.push(q); } } }
        if (!ok) { for (const q of list) mark[q] = 0; continue; }
        took.push(c); n++;
        dmax.fill(0);
        for (const q of list) { const di = q % gw - i, dj = (q - q % gw) / gw - j, k = Math.floor(sector(di, dj)) % NS, d = Math.hypot(di, dj) * CF; if (d > dmax[k]) dmax[k] = d; }
        for (let pass = 0; pass < 2; pass++) { const p = Float64Array.from(dmax); for (let k = 0; k < NS; k++) dmax[k] = (p[(k + NS - 1) % NS] + 2 * p[k] + p[(k + 1) % NS]) / 4; }
        const zf = z[c];
        for (const q of list) {
          if (!isNaN(fixedZ[q])) continue;
          const qi = q % gw, qj = (q - qi) / gw, di = qi - i, dj = qj - j, d = Math.hypot(di, dj) * CF, sk = sector(di, dj), k0 = Math.floor(sk) % NS, u = sk - Math.floor(sk);
          const reach = dmax[k0] * (1 - u) + dmax[(k0 + 1) % NS] * u;
          const df = IC.share * reach * (0.8 + 0.4 * fbm(kmX(ox + qi * CF) / 0.12, kmY(oy + qj * CF) / 0.12, NOISE_SEED + 71, 2)), e = d - df;
          const b = zf + 0.04 * Math.min(d, df) + (e <= 0 ? 0 : e < 60 ? wallS * e * e / 120 : wallS * (e - 30));
          if (z[q] > b) z[q] = b;
        }
      }
      iceStats.corries = n;
      /* the troughs: every cell of a valley that carried the ice lowers the ground beside it to its own cross-section */
      const TR = IC.trough; let tn = 0;
      if (TR) for (let c = 0; c < N; c++) {
        if (Aw[c] < TR.area * 1e6 || z[c] < elaOld - TR.below || !isNaN(fixedZ[c])) continue;
        const i = c % gw, j = (c - i) / gw, hw = clamp(TR.half[0] * Math.pow(Aw[c] / (TR.area * 1e6), TR.grow), TR.half[0], TR.half[1]);
        const D = wallS * hw / TR.pow, reach = Math.ceil(1.5 * hw / CF), zt = z[c]; tn++;
        for (let dj = -reach; dj <= reach; dj++) for (let di = -reach; di <= reach; di++) {
          const ii = i + di, jj = j + dj; if (ii < 1 || jj < 1 || ii >= gw - 1 || jj >= gh - 1) continue;
          const q = jj * gw + ii; if (!isNaN(fixedZ[q])) continue;
          const d = Math.hypot(di, dj) * CF / hw, b = zt + (d <= 1 ? D * Math.pow(d, TR.pow) : D + wallS * hw * (d - 1));
          if (z[q] > b) z[q] = b;
        }
      }
      iceStats.trough = tn;
    };
    let fit = 0;
    for (let round = 0; round < FINE.rounds; round++) {
      crags();
      seen.fill(0);
      for (let c = 0; c < N; c++) { key[c] = isNaN(fixedZ[c]) ? z[c] + rn[c] : fixedZ[c]; if (!isNaN(fixedZ[c])) { heap.push(key[c], c); seen[c] = 1; recv[c] = -1; } }
      let k = 0;
      while (heap.size) {
        const c = heap.pop(), kc = key[c]; rank[c] = k; order[k++] = c;
        const i = c % gw, j = (c - i) / gw;
        for (let d = 0; d < 8; d++) {
          const ii = i + DI[d], jj = j + DJ[d]; if (ii < 0 || jj < 0 || ii >= gw || jj >= gh) continue;
          const n = jj * gw + ii; if (seen[n]) continue;
          seen[n] = 1; recv[n] = c; if (key[n] < kc) key[n] = kc; heap.push(key[n], n);
        }
      }
      for (let c = 0; c < N; c++) {
        if (recv[c] < 0) continue;
        const i = c % gw, j = (c - i) / gw, rc = rank[c];
        let best = recv[c], bs = (key[c] - key[best]) / ((best % gw !== i && (best - best % gw) / gw !== j) ? Math.SQRT2 : 1);
        for (let d = 0; d < 8; d++) {
          const ii = i + DI[d], jj = j + DJ[d]; if (ii < 0 || jj < 0 || ii >= gw || jj >= gh) continue;
          const n = jj * gw + ii; if (rank[n] >= rc) continue;
          const s = (key[c] - key[n]) / DD[d];
          if (s > bs || (s === bs && rank[n] < rank[best])) { bs = s; best = n; }
        }
        recv[c] = best;
      }
      for (let c = 0; c < N; c++) Aw[c] = CF * CF + inj[c];
      if (FINE.dinf) {
        /* the water down its fall's own way (D-infinity, Tarboton 1997): of the 8 faces round a cell, each a triangle of
           it, a neighbour across or along and the diagonal beside it, the steepest, and the water shared between those two
           by how near the fall's way is to each; where nothing falls (a filled hollow's level floor), to the flood's way */
        for (let m = N - 1; m >= 0; m--) {
          const c = order[m]; if (recv[c] < 0) continue;
          const i = c % gw, j = (c - i) / gw, rc = rank[c], e0 = key[c];
          let best = 0, n1 = -1, n2 = -1, p2 = 0;
          for (let f = 0; f < 8; f++) {
            const i1 = i + FACE[4 * f], j1 = j + FACE[4 * f + 1], i2 = i + FACE[4 * f + 2], j2 = j + FACE[4 * f + 3];
            if (i1 < 0 || j1 < 0 || i1 >= gw || j1 >= gh || i2 < 0 || j2 < 0 || i2 >= gw || j2 >= gh) continue;
            const c1 = j1 * gw + i1, c2 = j2 * gw + i2; if (rank[c1] >= rc || rank[c2] >= rc) continue;
            const s1 = (e0 - key[c1]) / CF, s2 = (key[c1] - key[c2]) / CF;
            let r = Math.atan2(s2, s1), s = Math.sqrt(s1 * s1 + s2 * s2);
            if (r < 0) { r = 0; s = s1; } else if (r > Math.PI / 4) { r = Math.PI / 4; s = (e0 - key[c2]) / (CF * Math.SQRT2); }
            if (s > best) { best = s; n1 = c1; n2 = c2; p2 = r / (Math.PI / 4); }
          }
          if (n1 < 0) { Aw[recv[c]] += Aw[c]; continue; }
          Aw[n1] += Aw[c] * (1 - p2); Aw[n2] += Aw[c] * p2;
        }
      } else for (let m = N - 1; m >= 0; m--) { const c = order[m], r = recv[c]; if (r >= 0) Aw[r] += Aw[c]; }
      if (mheap) {
        /* the heights the slopes make: fast marching out from the levels (Sethian 1996), lowest first. A cell's height
           from its known neighbours, a the lower across, b the lower along: the z with (z - a)^2 + (z - b)^2 = (S h)^2
           when both bear on it (|a - b| < S h), else the lower plus S h; it drains to the level its lower neighbour does */
        for (let c = 0; c < N; c++) sl[c] = Math.min(sc[c], q[c] * kq[c] / Math.sqrt(FINE.inflow ? Aw[c] : Math.max(Aw[c], Ac[c])));
        st.fill(0); z.fill(Infinity);
        for (let c = 0; c < N; c++) if (!isNaN(fixedZ[c])) { z[c] = fixedZ[c]; zroot[c] = fixedZ[c]; st[c] = 1; mheap.push(z[c], c); }
        while (mheap.size) {
          const c         = mheap.pop(); if (st[c] === 2) continue; st[c] = 2;
          const ci         = c % gw, cj         = (c - ci) / gw;
          for (let d = 0; d < 4; d++) {
            const i         = ci + (d === 0 ? -1 : d === 1 ? 1 : 0), j         = cj + (d === 2 ? -1 : d === 3 ? 1 : 0);
            if (i < 0 || j < 0 || i >= gw || j >= gh) continue;
            const n = j * gw + i; if (st[n] === 2 || !isNaN(fixedZ[n])) continue;
            const l = i > 0 && st[n - 1] === 2 ? z[n - 1] : Infinity, r = i < gw - 1 && st[n + 1] === 2 ? z[n + 1] : Infinity;
            const u = j > 0 && st[n - gw] === 2 ? z[n - gw] : Infinity, w = j < gh - 1 && st[n + gw] === 2 ? z[n + gw] : Infinity;
            const a = Math.min(l, r), b = Math.min(u, w), f = sl[n] * CF;
            const t = Math.abs(a - b) >= f ? Math.min(a, b) + f : (a + b + Math.sqrt(2 * f * f - (a - b) * (a - b))) / 2;
            if (t < z[n]) {
              z[n] = t; st[n] = 1; mheap.push(t, n);
              zroot[n] = a <= b ? zroot[l <= r ? n - 1 : n + 1] : zroot[u <= w ? n - gw : n + gw];
            }
          }
        }
      } else for (let m = 0; m < N; m++) {
        const c = order[m], r = recv[c];
        if (r < 0) { z[c] = fixedZ[c]; zroot[c] = fixedZ[c]; continue; }
        const ri = r % gw, ci = c % gw, diag = ri !== ci && (r - ri) !== (c - ci);
        const s = Math.min(sc[c], q[c] * kq[c] / Math.sqrt(FINE.inflow ? Aw[c] : Math.max(Aw[c], Ac[c])));
        z[c] = z[r] + s * CF * (diag ? Math.SQRT2 : 1);
        zroot[c] = zroot[r];
      }
      ice();
      if (fh) {
        /* the rock's failure, each round before the match, so the country matched is the country that stands: lowest
           first, each cell's neighbours brought down to no more than its height plus their rest angle's rise over the
           step between them (the levels stay) */
        st.fill(0);
        for (let c = 0; c < N; c++) fh.push(z[c], c);
        while (fh.size) {
          const c = fh.pop(); if (st[c]) continue; st[c] = 1;
          const i = c % gw, j = (c - i) / gw;
          for (let d = 0; d < 8; d++) {
            const ii = i + DI[d], jj = j + DJ[d]; if (ii < 0 || jj < 0 || ii >= gw || jj >= gh) continue;
            const n = jj * gw + ii; if (st[n] || !isNaN(fixedZ[n])) continue;
            const lim = z[c] + sc[n] * CF * DD[d]; if (z[n] > lim) { z[n] = lim; fh.push(lim, n); }
          }
        }
      }
      const want = new Float64Array(N), got = new Float64Array(N);
      for (let c = 0; c < N; c++) { want[c] = Math.max(0, B[c] - zroot[c]); got[c] = Math.max(0, z[c] - zroot[c]); }
      const bw = blur(want, gw, gh, FINE.match), bg = blur(got, gw, gh, FINE.match);
      let e2 = 0;
      for (let c = 0; c < N; c++) { const d = bg[c] - bw[c]; e2 += d * d; }
      fit = Math.sqrt(e2 / N);
      if (round === FINE.rounds - 1) break;
      const nq = new Float64Array(N);
      for (let c = 0; c < N; c++) nq[c] = q[c] * (bw[c] + 0.5) / (bg[c] + 0.5);
      const sq = blur(nq, gw, gh, FINE.match >> 1);
      for (let c = 0; c < N; c++) q[c] = clamp(sq[c], QMIN, QMAX);
    }
    const zf = new Float32Array(N), cliffOn = !!(CR.on && CR.cliff && CR.cliff.on);
    for (let c = 0; c < N; c++) zf[c] = z[c];
    for (let pass = 0; pass < FINE.smooth; pass++) {
      const prev = Float32Array.from(zf);
      for (let j = 1; j < gh - 1; j++) for (let i = 1; i < gw - 1; i++) {
        const c = j * gw + i; if (!isNaN(fixedZ[c])) continue;
        const cr = 0.4 * (1 - (cliffOn ? 0 : rk[c]));
        zf[c] = prev[c] * (1 - cr) + (prev[c - 1] + prev[c + 1] + prev[c - gw] + prev[c + gw]) * cr / 4;
      }
    }
    let lo = Infinity, hi = -Infinity, smax = 0;
    const sl3 = new Float32Array(N);
    for (let j = 1; j < gh - 1; j++) for (let i = 1; i < gw - 1; i++) {
      const c = j * gw + i, v = zf[c]; if (v < lo) lo = v; if (v > hi) hi = v;
      const s = Math.hypot(zf[c + 1] - zf[c - 1], zf[c + gw] - zf[c - gw]) / (2 * CF); if (s > smax) smax = s;
      sl3[c] = s;
    }
    /* (Rock bands) each cell's share of a cliff: its rock's strength (the mask) where the ground round it stands steeper
       than the gate; read between cells, so a face fades out where the strong rock does */
    const CL = CR.cliff, wcl = CR.on && CL && CL.on && (!RK || (RR.cliff && col)) ? new Float32Array(N) : null;
    let cells = 0;
    if (wcl) for (let j = 1; j < gh - 1; j++) for (let i = 1; i < gw - 1; i++) {
      const c = j * gw + i; if (!(cm[c] > 0)) continue;
      let m = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) m = Math.max(m, sl3[c + dj * gw + di]);
      const g = clamp((m - CL.gate[0]) / (CL.gate[1] - CL.gate[0]), 0, 1);
      wcl[c] = cm[c] * g * g * (3 - 2 * g); if (wcl[c] > 0) cells++;
    }
    /* the share read smooth between cells (its steps from cell to cell, read straight, drew each cell's edge as a crease) */
    const wsm = wcl ? blur(Float64Array.from(wcl), gw, gh, 1) : null;
    const T = CR.thick * CR.period, fF = CL ? CL.face : 0.2, rb = CL ? CL.ledge : 1, eB = CL ? CL.bend : 0.05, rf = rb + (1 - rb) / fF;
    const dx0 = ox + CF / 2, dy0 = oy + CF / 2;
    /* the band's profile: how far up the band (0 to 1) a point a share t across it stands */
    const Pt = (t        ) => {
      const a = fF - eB;
      let J = 0; if (t >= fF + eB) J = t - fF; else if (t > a) { const u = (t - a) / (2 * eB); J = 2 * eB * u * u * u * (1 - u / 2); }
      return rb * t + (rf - rb) * (t - J);
    };
    let bandMax = 0; if (col) for (const b of col) if (b.show > 0.5 && b.T > bandMax) bandMax = b.T;
    const cliffAt = (wx        , wy        , z        ) => {
      const w = clamp(cubicOf(wsm, gw, gh, ox, oy, CF, wx, wy), 0, 1);
      if (!(w > 1e-3)) return z;
      /* (The country's rock) each bed its own thickness: the same profile over its own run, as far as it stands out */
      if (RK) { bedOf(z + cubicOf(off, gw, gh, ox, oy, CF, wx, wy)); if (!(bS > 0) || bU < 0 || bU >= bT) return z; const t = bU / bT; return z + w * bS * bT * (Pt(t) - t); }
      const h = z + dipX * (wx - dx0) + dipY * (wy - dy0), b = ((h / CR.period) % 1 + 1) % 1;
      if (b >= CR.thick) return z;
      const t = b / CR.thick;
      return z + w * T * (Pt(t) - t);
    };
    const out = { cell: CF, gw, gh, ox, oy, z: zf,
      hAt: wcl ? (wx        , wy        ) => cliffAt(wx, wy, cubicOf(zf, gw, gh, ox, oy, CF, wx, wy)) : (wx        , wy        ) => cubicOf(zf, gw, gh, ox, oy, CF, wx, wy),
      /* (Rock bands) the beds as the battle's drawing keys its rock to them: a world point's place in its beds is
         h = z + dipX (wx - x0) + dipY (wy - y0), a band where h / period is within `thick` of a whole number. The
         ground drawn keeps that place (the band's foot and top stay where they were), so height tells the parts of a
         band apart: `band` its metres from foot to top, `brow` the height of its brow over its foot where it stands at
         full strength, the middle of the face's turn into the ledge (T P(face): 23.3 of 28 m, the face still 70
         degrees there, so a line drawn at that height lies on the steep and keeps still), the rest its ledge; no face
         with the cliff off */
      /* (The country's rock) and the rock itself: its unit, climate and column, and its lie from the world's corner
         (frame: hb = z + bx wx + by wy + c - the waves), for the battle to lay as its own (war-battle.ts) */
      beds: !CR.on ? null : RK ? { rock: RK.unit, climate: RK.CL, elev: RK.elev, col, X0: RK.fr.X0, Y0: RK.fr.Y0, period: Pp, thick: CR.thick, dipX: RK.fr.bx, dipY: RK.fr.by, x0: 0, y0: 0,
        c0: RK.fr.c, cliffCells: cells, ice: iceStats, band: bandMax, brow: wcl ? bandMax * Pt(fF) : 0, browFrac: wcl ? Pt(fF) : 0 }
        : { period: CR.period, thick: CR.thick, dipX, dipY, x0: dx0, y0: dy0, cliffCells: cells,
          band: T, brow: wcl ? T * Pt(fF) : 0 },
      coarseAt: (wx        , wy        ) => cubicOf(LF.z, LF.gw, LF.gh, LF.ox, LF.oy, CELL, wx, wy),
      stats: { lo, hi, fit: +fit.toFixed(2), steepest: +(Math.atan(smax) * 180 / Math.PI).toFixed(1), cliffCells: cells, ice: iceStats, ms: Date.now() - t0 } };
    fineCache.set(ckey, out); if (fineCache.size > 2) { const old = fineCache.keys().next().value; if (old !== undefined) fineCache.delete(old); }
    return out;
  };

  /* ---- the country ---------------------------------------------------------------------------------------- */
  W.landform = function (at     , w        , h        )      {
    if (!LF.on || !at || at.x == null || at.y == null) return null;
    const S = root.CinderSim && root.CinderSim.Simulation, A = S && S.atlas;
    const sh = A && A.sheet ? A.sheet(at.sheet || 'vir') : null;
    if (!sh) return null;
    const ckey = (at.sheet || 'vir') + ':' + at.x + ':' + at.y + ':' + w + ':' + h;
    const hit = cache.get(ckey); if (hit) return hit;
    const t0 = Date.now();
    const gw = Math.round((w + 2 * PAD) / CELL), gh = Math.round((h + 2 * PAD) / CELL), N = gw * gh;
    const ox = -PAD, oy = -PAD;
    /* a cell's centre, in the world's metres, and the sheet's km (the sheet's y runs north, the world's south) */
    const sx = (i        ) => at.x + (ox + (i + 0.5) * CELL - w / 2) / 1000;
    const sy = (j        ) => at.y - (oy + (j + 0.5) * CELL - h / 2) / 1000;
    const wOf = (x        , y        ) => [w / 2 + (x - at.x) * 1000, h / 2 - (y - at.y) * 1000];

    const B = new Float64Array(N), amp = new Float64Array(N), fixedZ = new Float64Array(N).fill(NaN);
    const isStream = new Uint8Array(N), inflow = new Float64Array(N), kind = new Uint8Array(N);   // kind: 0 land, 1 edge, 2 river, 3 sea or lake
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const c = j * gw + i, x = sx(i), y = sy(j);
      B[c] = atlasHeight(sh, x, y);
      amp[c] = 1 + 0.25 * atlasSpread(sh, x, y);
      const cv = sh.coverKeys[sh.cover[cellOf(sh, x, y)]];
      if (cv === 'sea' || cv === 'lagoon' || cv === 'lake') {
        const lvl = sh.elev[cellOf(sh, x, y)];
        fixedZ[c] = cv === 'lake' ? lvl : Math.max(0, lvl); kind[c] = 3;
      } else if (i === 0 || j === 0 || i === gw - 1 || j === gh - 1) { fixedZ[c] = B[c]; kind[c] = 1; }
    }
    /* the river: every cell within half its width of its course (and at least the cell under it) is the river, at the
       river's own height there */
    const river = sh.river, rivers        = [];
    if (river && river.pts) {
      const P = river.pts; let run        = [], wsum = 0, wn = 0;
      const flush = () => { if (run.length > 1) rivers.push({ name: river.name, atlas: 'river', pts: run, width: Math.round(wsum / Math.max(1, wn)) }); run = []; wsum = 0; wn = 0; };
      for (let k = 0; k + 1 < P.length; k++) {
        const a = P[k], b = P[k + 1];
        const [ax, ay] = wOf(a[0], a[1]), [bx, by] = wOf(b[0], b[1]);
        const margin = 200;
        const inBox = (x        , y        ) => x > ox - margin && y > oy - margin && x < ox + gw * CELL + margin && y < oy + gh * CELL + margin;
        if (!inBox(ax, ay) && !inBox(bx, by)) { flush(); continue; }
        const len = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(len / (CELL / 2)));
        for (let s = 0; s <= n; s++) {
          const t = s / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t, z = a[2] + (b[2] - a[2]) * t, wd = a[4] + (b[4] - a[4]) * t;
          const rr = Math.max(wd / 2, CELL * 0.75), ci = Math.floor((x - ox) / CELL), cj = Math.floor((y - oy) / CELL), R = Math.ceil(rr / CELL);
          for (let dj = -R; dj <= R; dj++) for (let di = -R; di <= R; di++) {
            const ii = ci + di, jj = cj + dj; if (ii < 0 || jj < 0 || ii >= gw || jj >= gh) continue;
            const cx = ox + (ii + 0.5) * CELL, cy = oy + (jj + 0.5) * CELL;
            if (Math.hypot(cx - x, cy - y) > rr) continue;
            const c = jj * gw + ii;
            if (kind[c] !== 2 || z < fixedZ[c]) { fixedZ[c] = z; kind[c] = 2; }
          }
          /* the course every 100 m or so, as the war's own rivers are (a bridge finds its river within 150 m of a point) */
          if (inBox(x, y)) { const l = run[run.length - 1]; if (!l || Math.hypot(x - l.x, y - l.y) >= 100) run.push({ x, y }); wsum += wd; wn++; }
        }
      }
      flush();
    }
    /* the streams: lines the water is led along; one that comes in over the world's edge brings what it gathered */
    const dm = DM(), hack = (L        ) => (dm ? dm.exp(dm.ln(Math.max(0.1, L) / 1.27) / 0.6) : Math.pow(Math.max(0.1, L) / 1.27, 1 / 0.6)) * 1e6;
    const streams        = [];
    for (const st of (sh.streams || [])) {
      const P = st.pts; let L = 0, entered = false, run        = [], cells           = [];
      for (let k = 0; k + 1 < P.length; k++) {
        const a = P[k], b = P[k + 1], seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const [ax, ay] = wOf(a[0], a[1]), [bx, by] = wOf(b[0], b[1]);
        const n = Math.max(1, Math.ceil(seg * 1000 / (CELL / 2)));
        for (let s = 0; s < n; s++) {
          const t = s / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
          const i = Math.floor((x - ox) / CELL), j = Math.floor((y - oy) / CELL);
          if (i < 1 || j < 1 || i >= gw - 1 || j >= gh - 1) { if (entered && run.length > 1) { streams.push({ run, cells }); run = []; cells = []; } entered = false; continue; }
          const c = j * gw + i;
          if (!entered) { entered = true; if (L + seg * t > 0.05) inflow[c] += hack(L + seg * t); }
          if (kind[c] === 2 || kind[c] === 3) { if (run.length > 1) streams.push({ run, cells }); run = []; cells = []; entered = true; continue; }
          isStream[c] = 1; cells.push(c);
          const l = run[run.length - 1]; if (!l || Math.hypot(x - l.x, y - l.y) >= 100) run.push({ x, y });
        }
        L += seg;
      }
      if (run.length > 1) streams.push({ run, cells });
    }

    /* the start: the atlas's curve, roughened (in the sheet's own km, so a place is the same whichever battle asks); and
       the rock, which is not the same everywhere: how readily it wears (soft rock wears into valleys, hard stands as
       ridges, +-45 % over a few hundred metres to a few kilometres) and the steepest it stands (31 to 40 degrees) */
    const z = new Float64Array(N), kq = new Float64Array(N), sc = new Float64Array(N);
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const c = j * gw + i, x = sx(i), y = sy(j);
      z[c] = isNaN(fixedZ[c]) ? B[c] + amp[c] * (fbm(x / 1.5, y / 1.5, NOISE_SEED, 4) - 0.5) * 2 : fixedZ[c];
      kq[c] = 0.55 + 0.9 * clamp((fbm(x / 2.5, y / 2.5, NOISE_SEED + 7, 5) - 0.5) * 2.2 + 0.5, 0, 1);
      sc[c] = 0.6 + 0.24 * clamp((fbm(x / 1.2, y / 1.2, NOISE_SEED + 13, 3) - 0.5) * 2.2 + 0.5, 0, 1);
    }

    const recv = new Int32Array(N), order = new Int32Array(N), Aw = new Float64Array(N), zroot = new Float64Array(N);
    const key = new Float64Array(N), seen = new Uint8Array(N), q = new Float64Array(N).fill(20), rank = new Int32Array(N);
    const DI = [-1, 0, 1, -1, 1, -1, 0, 1], DJ = [-1, -1, -1, 0, 0, 1, 1, 1], DD = [Math.SQRT2, 1, Math.SQRT2, 1, 1, Math.SQRT2, 1, Math.SQRT2];
    const heap = makeHeap(N + 8);
    let fit = 0;
    for (let round = 0; round < ROUNDS; round++) {
      /* THE FALL: a priority flood out from every level; a cell's receiver is the neighbour it was reached from */
      seen.fill(0);
      for (let c = 0; c < N; c++) {
        key[c] = isNaN(fixedZ[c]) ? z[c] - (isStream[c] ? 2 * amp[c] + 5 : 0) : fixedZ[c];
        if (!isNaN(fixedZ[c])) { heap.push(key[c], c); seen[c] = 1; recv[c] = -1; }
      }
      let k = 0;
      while (heap.size) {
        const c = heap.pop(), kc = key[c]; rank[c] = k; order[k++] = c;
        const i = c % gw, j = (c - i) / gw;
        for (let d = 0; d < 8; d++) {
          const ii = i + DI[d], jj = j + DJ[d]; if (ii < 0 || jj < 0 || ii >= gw || jj >= gh) continue;
          const n = jj * gw + ii; if (seen[n]) continue;
          seen[n] = 1; recv[n] = c; if (key[n] < kc) key[n] = kc; heap.push(key[n], n);
        }
      }
      /* the water goes the steepest way down the filled ground, among the neighbours reached before it (so the fall
         stays a tree out to the levels); the one it was reached from where nothing is steeper */
      for (let c = 0; c < N; c++) {
        if (recv[c] < 0) continue;
        const i = c % gw, j = (c - i) / gw, rc = rank[c];
        let best = recv[c], bs = (key[c] - key[best]) / ((best % gw !== i && (best - best % gw) / gw !== j) ? Math.SQRT2 : 1);
        for (let d = 0; d < 8; d++) {
          const ii = i + DI[d], jj = j + DJ[d]; if (ii < 0 || jj < 0 || ii >= gw || jj >= gh) continue;
          const n = jj * gw + ii; if (rank[n] >= rc) continue;
          const s = (key[c] - key[n]) / DD[d];
          if (s > bs || (s === bs && rank[n] < rank[best])) { bs = s; best = n; }
        }
        recv[c] = best;
      }
      /* the water summed downhill */
      for (let c = 0; c < N; c++) Aw[c] = CELL * CELL + inflow[c];
      for (let m = N - 1; m >= 0; m--) { const c = order[m], r = recv[c]; if (r >= 0) Aw[r] += Aw[c]; }
      /* THE SLOPE: each cell its receiver's height and its slope times the step */
      for (let m = 0; m < N; m++) {
        const c = order[m], r = recv[c];
        if (r < 0) { z[c] = fixedZ[c]; zroot[c] = fixedZ[c]; continue; }
        const ri = r % gw, ci = c % gw, diag = ri !== ci && (r - ri) !== (c - ci);
        const s = Math.min(sc[c], q[c] * kq[c] / Math.sqrt(Aw[c]));
        z[c] = z[r] + s * CELL * (diag ? Math.SQRT2 : 1);
        zroot[c] = zroot[r];
      }
      /* THE MATCH: q raised where the country stands lower than the atlas over a kilometre and more, lowered where higher */
      const want = new Float64Array(N), got = new Float64Array(N);
      for (let c = 0; c < N; c++) { want[c] = Math.max(0, B[c] - zroot[c]); got[c] = Math.max(0, z[c] - zroot[c]); }
      const bw = blur(want, gw, gh, 20), bg = blur(got, gw, gh, 20);
      let e2 = 0, en = 0;
      for (let c = 0; c < N; c++) { const d = bg[c] - bw[c]; e2 += d * d; en++; }
      fit = Math.sqrt(e2 / en);
      if (round === ROUNDS - 1) break;
      const nq = new Float64Array(N);
      for (let c = 0; c < N; c++) nq[c] = q[c] * (bw[c] + 0.5) / (bg[c] + 0.5);
      const sq = blur(nq, gw, gh, 10);
      for (let c = 0; c < N; c++) q[c] = clamp(sq[c], QMIN, QMAX);
    }

    /* the world's heights, lightly rounded (the fall's 8 ways leave a grain the country does not have), the levels kept */
    const zf = new Float32Array(N);
    for (let c = 0; c < N; c++) zf[c] = z[c];
    for (let pass = 0; pass < 2; pass++) {
      const prev = Float32Array.from(zf);
      for (let j = 1; j < gh - 1; j++) for (let i = 1; i < gw - 1; i++) {
        const c = j * gw + i; if (!isNaN(fixedZ[c])) continue;
        zf[c] = prev[c] * 0.6 + (prev[c - 1] + prev[c + 1] + prev[c - gw] + prev[c + gw]) * 0.1;
      }
    }
    const Af = new Float32Array(N); for (let c = 0; c < N; c++) Af[c] = Aw[c];
    const hAt = (wx        , wy        ) => {
      const fx = clamp((wx - ox) / CELL - 0.5, 0, gw - 1.001), fy = clamp((wy - oy) / CELL - 0.5, 0, gh - 1.001);
      const i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, c = j * gw + i;
      const a = zf[c], b = zf[c + 1], d = zf[c + gw], e = zf[c + gw + 1];
      return a + (b - a) * u + (d - a) * v + (a - b - d + e) * u * v;
    };
    /* the streams, each as wide as its catchment where it leaves the world (bankfull width ~ 2.5 sqrt(A km2) m) */
    for (const s of streams) {
      let amax = 0; for (const c of s.cells) if (Aw[c] > amax) amax = Aw[c];
      const akm = Math.max(0.01, amax / 1e6), wd = dm ? 2 * dm.exp(0.4 * dm.ln(akm)) : 2 * Math.pow(akm, 0.4);
      rivers.push({ name: null, atlas: 'stream', pts: s.run, width: Math.round(clamp(wd, 3, 60)) });
    }
    let lo = Infinity, hi = -Infinity;
    for (let j = PAD / CELL; j < gh - PAD / CELL; j++) for (let i = PAD / CELL; i < gw - PAD / CELL; i++) { const v = zf[j * gw + i]; if (v < lo) lo = v; if (v > hi) hi = v; }
    const ms = Date.now() - t0;
    /* the atlas's cover (its name) at a point of the world */
    const coverAt = (wx        , wy        ) => sh.coverKeys[sh.cover[cellOf(sh, at.x + (wx - w / 2) / 1000, at.y - (wy - h / 2) / 1000)]];
    /* the atlas's own settlements in the world, where it puts them (its towns, cities and the villages it names; about
       one in 17 km, so the world fills the country between with its own: war-world.js) */
    const places        = [];
    for (const p of sh.places) {
      if (!SETTLED.has(p.kind)) continue;
      const [px, py] = wOf(p.x, p.y);
      if (px >= 0 && py >= 0 && px <= w && py <= h) places.push({ name: p.name, kind: p.kind, pop: p.pop || 0, x: px, y: py });
    }
    const out = { cell: CELL, gw, gh, ox, oy, z: zf, A: Af, hAt, coverAt, rivers, places, at: { sheet: at.sheet || 'vir', x: at.x, y: at.y },
      stats: { lo, hi, fit: +fit.toFixed(2), ms, qmin: QMIN, qmax: QMAX } };
    LF.made++; LF.ms += ms;
    cache.set(ckey, out); if (cache.size > 3) { const old = cache.keys().next().value; if (old !== undefined) cache.delete(old); }
    return out;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

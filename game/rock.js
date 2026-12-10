/* GENERATED from src/rock.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* rock.ts (The country's rock): what the ground is made of under its soil, place by place, and how it lies.

   The crags of 7.275 and the cliffs of 7.304 stood in one rock for the whole world: a strong bed 28 m thick every 80 m of
   height, tilted 4.6 degrees, the same on every hillside from the plain to the glaciers, drawn in one buff stone whatever
   the weather round it. Tiers of cliff and bench are what one kind of country looks like (level beds of strong and weak
   rock, bare in a dry climate), not what height looks like. So the rock is now the atlas's, as the heights and the
   climate are, and everything that stands in rock or is drawn as rock asks here:

     WHAT ROCK       a mountain belt lifts its deepest rock highest: where the country has been raised most, most has
                     been worn off it, and what shows is what lay deepest. The country's height at the scale of a range
                     (the atlas's, smoothed over some 16 km) is taken as how far it has been raised; that level, wandered
                     by +-550 m over some 45 km (a sheet of limestone thrust high here, a granite reaching down a valley
                     there, so that rock is not height again by another name), gives the unit:
                       the core        granite (bodies some 20 km across) in gneiss: no beds; joints, slabs and gullies
                       its envelope    schist, slate where less cooked: a steep grain along the range; ribs along it
                       the foothills   limestone and sandstone, folded: beds dipping up to 30 or 40 degrees
                       the platform    the same beds lying nearly level under the plains
     HOW IT LIES     a point's place in its rock is hb = z - s(X, Y): its height less the height of the rock's own
                     layering there. s is a plane (the regional tilt) and three trains of waves (the folds), their crests
                     along the range. Level beds have s constant, and hb is height: the bands ring the hills. Tilted
                     beds cross the contours; a steep grain (schist: s falling 60 to 75 degrees across the range) comes
                     out as stripes along the range whatever the height.
     THE COLUMN      what lies at each hb: sixteen beds of uneven thickness and strength, repeated (16 periods are a
                     kilometre and more of rock, more than a hillside shows). Thin beds are many and thick ones few.
     THE CLIMATE     how much of it shows, and its colour. de Martonne's index I = P / (T + 10) (P the year's rain in mm,
                     T its mean temperature in C: under 5 a desert, 10 to 20 steppe, past 30 humid) says whether soil
                     and plants cover what is not too steep; Koeppen's rule (trees to where the warmest month means
                     10 C, and little grows where it means under 3) says where the cold strips it again. Under cover
                     only the strongest beds stand out as cliffs, their ledges green and their rock grey with lichen and
                     dark with water; bare, every strong bed stands, in the rock's own colour or a desert's varnish.

   Pure functions of the place: the same rock in the page, the battle's worker and the headless proofs.

     W.rock.at(sheet, x, y)       the unit at a sheet point (km): {key, rock, level, across, F, tx, ty, waves, P, joints}
     W.rock.ofLand(land)          the unit of a land that has no sheet (the County, the Old Coast, ...)
     W.rock.climateLook(C, elev)  {I, humid, warm, cover, wet, varnish} of a climate {tAnn, amp, rain}
     W.rock.column(unit, cover)   its sixteen beds: [{a, T, s, show}] (foot over its period's start, thickness, strength, and
                                  how far it stands out under that cover), null for a rock without beds
     W.rock.frame(unit, X0, Y0)   its lie in a local frame (x east, y south, the origin at sheet metres X0, Y0):
                                  {bx, by, c, waves, off(x, y)}; hb = z + off(x, y)
     W.rock.bedAt(col, P, hb)     the bed a place in the rock falls in: {i, u (m over the bed's foot), bed}
     W.rock.jointAt(unit, X, Y)   how broken the rock is there along its joints (0 to 1)
     W.rock.of(sim)               the battle's rock: {key, name, fabric, look, climate, beds}
     W.rockModel                  {on, as, climate}: off, one rock everywhere as 7.327 had it; as: a rock's key, every
                                  place taken as that rock; climate: {tAnn, amp, rain}, every place taken under that
                                  climate (the gallery's and the proofs' way to see one place in each rock and weather) */
(function (root     ) {
  'use strict';
  const W = root.CinderWar || (root.CinderWar = {});
  const RM = W.rockModel || (W.rockModel = { on: true, as: null, climate: null });
  /* (What grows) what the climate lets grow at a height (EST throughout, as mountain belts stand; to be cited). The
     warmest month's mean at a point is the battle's (warm0) less 6.5 C a km up. Trees end where it is 10 C (the line
     between the forest climates and the tundra's): none under `tree[0]`, all of them over `tree[1]`, thinning between;
     and for `stunt` C over that they stand short, down to `least` of their height at the line itself (the crooked wood
     of a treeline). Dwarf shrubs go further, to `shrub`. Turf closes the ground where it is over `turf[1]`, and under
     `turf[0]` nothing does; between them it stands in patches among stones. What turf there is grows shorter the
     colder its summer: `short` of its height at the turf's own limit, all of it where the trees stand tall. A dry
     climate thins the turf the same way (climateLook's turf: none under de Martonne's 3, closed over 15: the steppe
     is grass where the rock is already bare). Off (grow.on false): trees and grass as 7.328 had them. */
  if (!RM.grow) RM.grow = { on: true, tree: [9, 11], stunt: 2.5, least: 0.4, shrub: [6, 8], turf: [3, 7.5], short: 0.2 };
  const SEED = 0x2c0de5, NB = 16;
  const clamp = (v        , a        , b        ) => Math.max(a, Math.min(b, v));
  const sstep = (a        , b        , v        ) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const DM = () => root.CinderDMath;
  const sin = (x        ) => { const d = DM(); return d ? d.sin(x) : Math.sin(x); };
  const cos = (x        ) => { const d = DM(); return d ? d.cos(x) : Math.cos(x); };
  const atan2 = (y        , x        ) => { const d = DM(); return d ? d.atan2(y, x) : Math.atan2(y, x); };

  /* ---- the rocks ---------------------------------------------------------------------------------------------- */
  /* (EST throughout, as such rock stands; to be cited.) fabric: how it parts. period, thick: a strong bed (or, in a rock
     with a grain, a hard rib) of thick[0] to thick[1] metres in every `period` metres through the rock, in `frac` of the
     periods. steep: the rise over run its sound rock stands at. cliff: its strong beds stand as a face and a ledge
     (landform.ts FINE.crag.cliff's profile). resist: how much less readily its strong rock wears than the rest. mask: the
     share of the country where the strong rock is sound enough to stand (a noise over maskL km, between the two).
     joints: sets of master joints, each `turn` degrees off the range's trend, one every `every` metres or so, the rock
     `weak` along it (water finds it: a gully). look: for the drawing: the thickness of a set of beds on a face (m), how
     open its partings stand, the master joints' spacing on a face (m), its grain, and its colours fresh, weathered where
     it is wet, weathered where it is dry, and stained. */
  const ROCKS                      = {
    limestone: { name: 'limestone', fabric: 'bedded', period: 90, thick: [8, 40], frac: 0.8, steep: [1.9, 3.0], cliff: true, resist: 0.6,
      maskL: 0.9, mask: [0.42, 0.56], joints: [{ turn: 80, every: 420, weak: 0.35 }],
      look: { set: 3.2, plane: 1, joint: 6.5, grain: 0, fresh: [0.74, 0.72, 0.66], humid: [0.47, 0.48, 0.47], arid: [0.72, 0.64, 0.50], stain: [0.50, 0.40, 0.30] } },
    sandstone: { name: 'sandstone', fabric: 'bedded', period: 55, thick: [6, 28], frac: 0.7, steep: [1.6, 2.6], cliff: true, resist: 0.5,
      maskL: 0.7, mask: [0.44, 0.58], joints: [{ turn: 85, every: 500, weak: 0.3 }],
      look: { set: 1.6, plane: 0.8, joint: 5, grain: 0.25, fresh: [0.70, 0.56, 0.40], humid: [0.42, 0.39, 0.34], arid: [0.70, 0.42, 0.28], stain: [0.45, 0.25, 0.15] } },
    granite: { name: 'granite', fabric: 'massive', period: 0, thick: [0, 0], frac: 0, steep: [1.15, 2.2], cliff: false, resist: 0.5,
      maskL: 0.35, mask: [0.5, 0.62], joints: [{ turn: 20, every: 260, weak: 0.7 }, { turn: 95, every: 380, weak: 0.7 }],
      look: { set: 9, plane: 0.25, joint: 11, grain: 1, fresh: [0.72, 0.67, 0.63], humid: [0.50, 0.49, 0.48], arid: [0.68, 0.56, 0.45], stain: [0.40, 0.30, 0.22] } },
    gneiss: { name: 'gneiss', fabric: 'massive', grain: true, period: 0, thick: [0, 0], frac: 0, steep: [1.1, 2.0], cliff: false, resist: 0.5,
      maskL: 0.4, mask: [0.49, 0.62], joints: [{ turn: 10, every: 300, weak: 0.6 }, { turn: 85, every: 450, weak: 0.5 }],
      look: { set: 1.1, plane: 0.35, joint: 9, grain: 0.6, fresh: [0.60, 0.60, 0.61], humid: [0.42, 0.43, 0.44], arid: [0.58, 0.50, 0.42], stain: [0.38, 0.30, 0.24] } },
    schist: { name: 'schist', fabric: 'foliated', grain: true, period: 90, thick: [22, 50], frac: 0.7, steep: [1.0, 1.9], cliff: false, resist: 0.9,
      maskL: 0.6, mask: [0.35, 0.5], joints: [{ turn: 90, every: 600, weak: 0.3 }],
      look: { set: 0.3, plane: 0.8, joint: 5, grain: 0.3, fresh: [0.46, 0.47, 0.50], humid: [0.31, 0.32, 0.33], arid: [0.45, 0.38, 0.30], stain: [0.42, 0.30, 0.18] } },
    slate: { name: 'slate', fabric: 'foliated', grain: true, period: 70, thick: [14, 36], frac: 0.6, steep: [1.0, 2.1], cliff: false, resist: 0.8,
      maskL: 0.5, mask: [0.38, 0.52], joints: [{ turn: 90, every: 500, weak: 0.3 }],
      look: { set: 0.18, plane: 1, joint: 4, grain: 0, fresh: [0.34, 0.36, 0.41], humid: [0.25, 0.27, 0.30], arid: [0.36, 0.32, 0.30], stain: [0.36, 0.28, 0.20] } }
  };
  /* the lands that stand on no sheet, by the real places their climates are taken from (atlas-time.ts LANDS) */
  const LAND_ROCK                         = { county: 'gneiss', oldcoast: 'limestone', atolls: 'limestone', canal: 'sandstone', greenzone: 'sandstone' };

  /* ---- noise (the rock's own: no battle's dice, and not the landform's seeds) ------------------------------------- */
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
  /* the same, spread to -1..1 (three octaves of it keep mostly within 0.25 to 0.75) */
  const sfbm = (x        , y        , s        , oct        ) => clamp((fbm(x, y, s, oct) - 0.5) * 4, -1, 1);

  /* ---- the country at a range's scale ----------------------------------------------------------------------------- */
  /* the atlas's land heights smoothed over some 16 km (a box of 8 cells each way, twice), made once a sheet */
  const regional                               = {};
  function regionalOf(sh     )               {
    if (regional[sh.key]) return regional[sh.key];
    const g = sh.grid, gw = g.W, gh = g.H, rad = Math.max(1, Math.round(16 / g.cell));
    let a = new Float32Array(gw * gh), b = new Float32Array(gw * gh);
    for (let i = 0; i < a.length; i++) a[i] = Math.max(0, sh.elev[i]);
    for (let pass = 0; pass < 2; pass++) {
      for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
        let s = 0, n = 0; for (let d = -rad; d <= rad; d++) { const xx = x + d; if (xx >= 0 && xx < gw) { s += a[y * gw + xx]; n++; } }
        b[y * gw + x] = s / n;
      }
      for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
        let s = 0, n = 0; for (let d = -rad; d <= rad; d++) { const yy = y + d; if (yy >= 0 && yy < gh) { s += b[yy * gw + x]; n++; } }
        a[y * gw + x] = s / n;
      }
    }
    return regional[sh.key] = a;
  }
  function regAt(sh     , x        , y        )         {
    const g = sh.grid, R = regionalOf(sh), fx = clamp((x - g.x0) / g.cell - 0.5, 0, g.W - 1.001), fy = clamp((g.y1 - y) / g.cell - 0.5, 0, g.H - 1.001);
    const c = Math.floor(fx), r = Math.floor(fy), u = fx - c, v = fy - r, k = r * g.W + c;
    return (R[k] * (1 - u) + R[k + 1] * u) * (1 - v) + (R[k + g.W] * (1 - u) + R[k + g.W + 1] * u) * v;
  }

  /* ---- the unit at a place ------------------------------------------------------------------------------------- */
  /* its lie: tx, ty the layering's rise over run east and north (sheet metres), waves [kx, ky, A] its folds (A sin(kx X +
     ky Y)); P its column's period as hb counts it (a bed t metres thick, tilted, takes t sqrt(1 + tx^2 + ty^2) of height) */
  function unitOf(key        , level        , across        , x        , y        )      {
    const rock = ROCKS[key], TAU = 2 * Math.PI, waves             = [];
    let tx = 0, ty = 0, F = 0;
    const wave = (turn        , lambda        , slope        ) => { const k = TAU / lambda, a = across + turn; waves.push([k * cos(a), k * sin(a), slope / k]); };
    if (rock.fabric === 'bedded') {
      /* folds: tighter the higher the country was raised; three trains a little off each other's line, so the folds
         plunge and die out along their length as folds do; and a gentle tilt down towards the plain */
      F = clamp((level - 250) / 700, 0.05, 1);
      wave(0, 3400, 0.55 * F); wave(0.25, 1900, 0.28 * F); wave(-0.38, 5200, 0.25 * F);
      const t = 0.03 + 0.07 * F; tx = -t * cos(across); ty = -t * sin(across);
    } else if (rock.grain) {
      /* a grain standing 60 to 75 degrees, across the range, wandering some 50 m either way along its length */
      const D = 1.7 + 1.6 * fbm(x / 30, y / 30, SEED + 5, 2), sg = fbm(x / 60, y / 60, SEED + 6, 2) > 0.5 ? 1 : -1;
      tx = sg * D * cos(across); ty = sg * D * sin(across); F = 1;
      const al = across + Math.PI / 2, k1 = TAU / 1800, k2 = TAU / 700;
      waves.push([k1 * cos(al), k1 * sin(al), 50 * D], [k2 * cos(al + 0.3), k2 * sin(al + 0.3), 15 * D], [0, 0, 0]);
    } else waves.push([0, 0, 0], [0, 0, 0], [0, 0, 0]);
    const scale = Math.sqrt(1 + tx * tx + ty * ty);
    const joints = (rock.joints || []).map((j     , i        ) => { const a = across + Math.PI / 2 + j.turn * Math.PI / 180; return { c: cos(a), s: sin(a), every: j.every, weak: j.weak, seed: SEED + 60 + i * 17 }; });
    return { key, rock, name: rock.name, fabric: rock.fabric, level: Math.round(level), across, F, tx, ty, waves, scale, P: rock.period * scale, joints };
  }
  function at(sheetKey        , x        , y        )      {
    const A = root.CinderAtlas, sh = A && A.sheet ? A.sheet(sheetKey || 'vir') : null;
    if (!sh) return null;
    const reg = regAt(sh, x, y), level = reg + 550 * sfbm(x / 45, y / 45, SEED + 1, 3);
    let key = level >= 1850 ? (sfbm(x / 18, y / 18, SEED + 2, 3) > 0.15 ? 'granite' : 'gneiss')
      : level >= 1150 ? (sfbm(x / 25, y / 25, SEED + 3, 3) < -0.2 ? 'slate' : 'schist')
        : (sfbm(x / 30, y / 30, SEED + 4, 3) > 0 ? 'limestone' : 'sandstone');
    if (RM.as && ROCKS[RM.as]) key = RM.as;
    /* the range's trend: across it is the way the country rises (over 12 km); on a plain, any way (but always the same) */
    const gx = (regAt(sh, x + 6, y) - regAt(sh, x - 6, y)) / 12, gy = (regAt(sh, x, y + 6) - regAt(sh, x, y - 6)) / 12;
    const across = Math.hypot(gx, gy) > 3 ? atan2(gy, gx) : 2 * Math.PI * fbm(x / 80, y / 80, SEED + 7, 2);
    const u = unitOf(key, level, across, x, y); u.regional = Math.round(reg); u.sheet = sheetKey || 'vir'; u.x = x; u.y = y;
    return u;
  }
  function ofLand(land        )      {
    const key = RM.as && ROCKS[RM.as] ? RM.as : LAND_ROCK[land] || 'limestone';
    const u = unitOf(key, 300, 0.6, 0, 0); u.land = land || null;
    return u;
  }

  /* ---- the climate's part ---------------------------------------------------------------------------------------- */
  /* C {tAnn, amp, rain}: I de Martonne's index; humid 0 (desert) to 1; warm the warmest month's mean (C); cover how much
     of the ground that is not too steep lies under soil and plants (0 to 1); wet how much lichen, moss and running water
     mark the rock; varnish the dark skin a desert gives it */
  function climateLook(C     )      {
    const c = RM.climate || C || { tAnn: 8.3, amp: 11.8, rain: 560 };
    const I = c.rain / Math.max(1, c.tAnn + 10), humid = sstep(5, 30, I), warm = c.tAnn + c.amp;
    return { I: +I.toFixed(1), humid, warm: +warm.toFixed(1), cover: humid * sstep(3, 10, warm), turf: sstep(3, 15, I), wet: sstep(20, 60, I), varnish: 1 - sstep(3, 12, I), lapse: 0.0065 };
  }
  /* the climate of a sheet point at a height (atlas-time.ts climate; the distance to the sea as atlas-place.ts reckons it) */
  function climateAt(sheetKey        , x        , y        , elev        )      {
    const T = root.CinderAtlasTime, A = root.CinderAtlas;
    if (!T || !T.climate || !A) return null;
    const ll = A.toLatLon(sheetKey || 'vir', x, y);
    return T.climate({ lat: ll ? ll.lat : undefined, lon: ll ? ll.lon : undefined, elev, sea: Math.max(0, 430 - y) });
  }

  /* ---- the column ------------------------------------------------------------------------------------------------- */
  /* sixteen beds, each in its own period: foot a over the period's start, thickness T (thin beds many, thick few: the
     uneven draw cubed towards the thin), strength s (0 where the period holds no strong bed); show: how far it stands out
     under `cover` (bare, every strong bed; under soil and plants only those past 0.65) */
  function column(unit     , cover        )               {
    const r = unit.rock; if (!(r.period > 0)) return null;
    const thr = 0.2 + 0.45 * clamp(cover, 0, 1), seed = SEED + 200 + Object.keys(ROCKS).indexOf(unit.key) * 31, out        = [];
    for (let n = 0; n < NB; n++) {
      const has = hash2(n, 1, seed) < r.frac, q = hash2(n, 2, seed), T = (r.thick[0] + (r.thick[1] - r.thick[0]) * q * q * q) * unit.scale;
      const s = has ? 0.35 + 0.65 * hash2(n, 4, seed) : 0;
      out.push({ a: +((unit.P - T) * hash2(n, 3, seed)).toFixed(2), T: +T.toFixed(2), s: +s.toFixed(3), show: +sstep(thr - 0.08, thr + 0.08, s).toFixed(3) });
    }
    return out;
  }
  function bedAt(col       , P        , hb        )      {
    const n = Math.floor(hb / P), i = ((n % NB) + NB) % NB, bed = col[i];
    return { n, i, u: hb - n * P - bed.a, bed };
  }

  /* ---- its lie in a local frame ---------------------------------------------------------------------------------- */
  /* x east and y south from sheet metres (X0, Y0): hb = z + off(x, y), off = bx x + by y + c - sum A sin(kx x + ky y + ph).
     c and each ph are kept small (the column comes round every 16 P, a wave every turn), so the drawing's single floats
     hold them */
  function frame(unit     , X0        , Y0        )      {
    const TAU = 2 * Math.PI, bx = -unit.tx, by = unit.ty, span = unit.P > 0 ? NB * unit.P : 1e4;
    const c = ((-(unit.tx * X0 + unit.ty * Y0)) % span + span) % span;
    const waves = unit.waves.map((w          ) => [w[0], -w[1], ((w[0] * X0 + w[1] * Y0) % TAU + TAU) % TAU, w[2]]);
    const off = (x        , y        ) => { let h = bx * x + by * y + c; for (const w of waves) if (w[3]) h -= w[3] * sin(w[0] * x + w[1] * y + w[2]); return h; };
    return { bx, by, c, waves, off, X0, Y0 };
  }

  /* ---- its joints -------------------------------------------------------------------------------------------------- */
  /* how broken the rock is at sheet metres (X, Y): each set's lines lie `every` metres apart or so, wander, some missing
     and each running only part of its length; within 9 m of one the rock is at its weakest, sound again by 20 */
  function jointAt(unit     , X        , Y        )         {
    let w = 0;
    for (const j of unit.joints) {
      const p = X * j.c + Y * j.s, q = -X * j.s + Y * j.c;
      const v = p / j.every + 0.5 * (noise(q / 900, p / 4000, j.seed) - 0.5), n = Math.round(v);
      if (hash2(n, 7, j.seed) > 0.65 || noise(q / 700 + n * 7.3, n * 1.7, j.seed + 3) < 0.38) continue;
      w = Math.max(w, j.weak * (1 - sstep(9, 20, Math.abs(v - n) * j.every)));
    }
    return w;
  }

  /* ---- a battle's rock --------------------------------------------------------------------------------------------- */
  /* the unit and its climate as the drawing and the battle read them; beds as war-battle.ts lays them (null where the
     battle stands on no fine country: its rock then lies level and its bands are not cliffs) */
  function describe(unit     , CL     , beds     )      {
    const L = unit.rock.look, mix = (a          , b          , t        ) => a.map((v, i) => +(v + (b[i] - v) * t).toFixed(3));
    return { key: unit.key, name: unit.name, fabric: unit.fabric, level: unit.level ?? null,
      look: { set: +(L.set * unit.scale).toFixed(3), plane: L.plane, joint: L.joint, grain: L.grain, fresh: L.fresh, stain: L.stain, weathered: mix(L.arid, L.humid, CL.humid) },
      climate: CL, beds: beds || null };
  }
  function of(sim     )      {
    if (!sim) return null;
    if (sim.rock) return sim.rock;
    if (!RM.on) return null;
    const a = sim.atlas, where = a && a.where, C = a && a.weather && a.weather.climate;
    const unit = where && where.x != null && (!where.land || where.land === 'vir') ? at('vir', where.x, where.y) : ofLand(where && where.land);
    const CL = climateLook(C); CL.warm0 = CL.warm;
    return sim.rock = describe(unit || ofLand(''), CL, null);
  }

  /* what grows in a battle, by height (z, the battle's own): the warmest month there, and the shares (0 to 1) of the
     turf that closes the ground, the shrubs and the trees that stand, and a tree's height. Null where there is nothing
     to say (the model off). A battle whose rock was not laid with its ground (climate.byHeight unset) is taken at its
     place's own climate, whatever its heights. */
  function grows(sim     )      {
    const G = RM.grow; if (!RM.on || !G || G.on === false) return null;
    const R = of(sim), CL = R && R.climate; if (!CL) return null;
    const w0 = CL.warm0 != null ? CL.warm0 : CL.warm, lapse = CL.byHeight ? CL.lapse : 0, turf0 = CL.turf != null ? CL.turf : 1;
    const warm = (z        ) => w0 - lapse * z;
    return { lapse, warm, turf: (z        ) => turf0 * sstep(G.turf[0], G.turf[1], warm(z)), shrub: (z        ) => sstep(G.shrub[0], G.shrub[1], warm(z)),
      tree: (z        ) => sstep(G.tree[0], G.tree[1], warm(z)), size: (z        ) => G.least + (1 - G.least) * sstep(G.tree[0] + 1, G.tree[1] + G.stunt, warm(z)),
      tall: (z        ) => G.short + (1 - G.short) * sstep(G.turf[0], G.tree[1] + G.stunt, warm(z)) };
  }

  W.rock = { ROCKS, NB, at, ofLand, climateLook, climateAt, column, bedAt, frame, jointAt, describe, of, grows, regAt: (k        , x        , y        ) => { const A = root.CinderAtlas, sh = A && A.sheet(k); return sh ? regAt(sh, x, y) : null; } };
  root.CinderRock = W.rock;
})(typeof globalThis !== 'undefined' ? globalThis : this);

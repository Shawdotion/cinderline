/* GENERATED from src/snow.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Snow 7.75: the snow as it lies.

   The battle had the day's snow as one depth (chassis-ground.ts P.groundState: the atlas's snow on the ground, or the
   winter district's), and the drawing laid the ground white wherever the season was snow, the same everywhere: a flat
   sheet. Snow does not lie so. The wind lifts it off what stands in its path and drops it where the air slows behind
   anything: in the lee of a crest, a hedge, a wall, a house, a wood's edge; it is thinnest on the windward slopes and
   crests it scours, held in the crowns of the evergreens (and so thinner under them), gone from a ploughed road and piled
   at its edges, slides off what is too steep to hold it. So the battle now lays it:

     THE WIND THAT LAID IT  the winds since the snow began to lie (the atlas's own snow, a centimetre or more, at most
                    thirty days back), from the atlas's sky (sky.ts wind10) every six hours, each weighed by the snow it
                    moves, (U - Ut)^3 above a threshold Ut of 5 m/s at 10 m (the drift rate grows as the cube of the
                    wind's excess over what starts the grains moving: Pomeroy and Gray; Ut 4 to 11 m/s, fresh dry snow
                    the least, Li and Pomeroy 1997, EST at 5). Its direction is the drift's, the
                    weight's sum how far the snow has been worked: T = 1 - e^(-Q / Q0), Q0 a day of 10 m/s (EST). With
                    no place in the atlas, the battle's own wind at half strength (EST).
     SHELTER        Winstral's Sx (Winstral, Marks and Elder 2002): at each point the steepest a line climbs from it to
                    anything upwind within 100 m, what stands there counted at its top (a hedge's, a wall's, a house's
                    walls', a wood's at 0.6 of its height, the wind passing through it: EST),
                        Sx = max over d of atan((top(x - d w) - z(x)) / d),
                    w the way the wind goes. Sheltered ground has Sx above nought (it lies lower than something upwind:
                    the snow is dropped there), exposed ground below it (it stands over all upwind: the snow is lifted).
     THE DEPTH      D = Dm e^(k T (Sx - Sx0)), Sx0 the mean over the open ground, no more than `most` mean depths, then
                    scaled so the open ground holds what fell: the wind moves snow, it makes none (sublimation in the
                    blowing snow EST nought). A product of shelter, not a sum, so the depths over a country come out near
                    log-normal, as snow surveys find them (Shook and Gray; Pomeroy and Gray), and a windward slope keeps
                    a crust where a straight line ran it bare. k 2.5 a radian (EST: twenty degrees of shelter more than
                    the mean, worked fully, a little over twice the depth). Then what the ground and its cover do: under
                    an evergreen's crown 0.6 of it (the crown holds the rest: EST, 30 to 60 % of a fall held in
                    conifers), on slopes past 40 degrees thinning to none at 55 (snow slides: EST), none on open water,
                    none on a made carriageway (ploughed) or in a building's footprint.
     THE BANKS      a made road's ploughed snow piled along each edge, `bank` metres wide: the carriageway's half-width
                    of the mean depth, as a parabola's area, 1.5 Dm hw / bank high at its middle (a 6 m road under 14 cm
                    piles banks 31 cm high).
     ON THE GROUND  the depth is laid on the ground (battlefield.js groundLayer: a world's bake, or a bake of the snow
                    alone): everyone meets the snow's surface. A man stands and lies on it, a line of sight passes over
                    a drift or is stopped by it, a wheel rolls on it (and sinks into it by the chassis's own snow), the
                    drawing draws it. It is laid when the whole of setup is done (every structure seated, every drain
                    dug: the last wrap of P.setup), so a hedge or a wall is the height it was built, its foot in the
                    snow, not lifted by it, and the water drains the ground under the snow.

   P.snowAt(x, y) is the depth there (m), and sim.snow the field (the drawing reads it). The field's grid is 2 m. Off
   (S.snowModel.on false), nothing is laid and the ground is as before. */
(function (root     ) {
  'use strict';
  const S = root.CinderSim && root.CinderSim.Simulation;
  if (!S) return;
  const P = S.prototype, DM = root.CinderDMath;
  const SN      = S.snowModel = {
    on: true,
    cell: 2,            // m: the field's grid
    reach: 100,         // m: how far upwind shelter is looked for (Winstral et al. 2002)
    near: 30,           // m: the look upwind a cell at a time this far, then two
    k: 2.5,             // the depth's share per radian of shelter (EST)
    most: 4,            // the deepest the wind piles it, in mean depths (EST)
    ut: 5,              // m/s at 10 m: the wind that starts fresh dry snow drifting (EST; 4 to 11 as it ages)
    q0: 256,            // the drift a day of 10 m/s does, (10 - 6)^3 four times: T = 1 - 1/e (EST)
    days: 30,           // at most this many days back to when the snow began to lie: the winds since worked it
    own: 0.5,           // T for a battle with no place in the atlas: its own wind at half strength (EST)
    crown: 0.6,         // the share of the snow under an evergreen's crown (EST)
    porous: 0.6,        // a tree's height as shelter (EST)
    steep: [40, 55],    // degrees: snow thins past the first, lies on none past the second (EST)
    bank: 2,            // m: a plough's bank beside a made road
    min: 0.01,          // m: under this mean depth no field is laid
    stats: null       
  };
  const RAD = Math.PI / 180;

  /* the wind that worked the snow: the drift's way (a unit vector on the map, x east, y south) and how much (0 to 1) */
  function driftWind(sim     )                                                                  {
    const A = sim.atlas, K = root.CinderSky;
    if (A && A.where && A.where.lat != null && A.when && A.when.t != null && K && K.wind10) {
      /* the snow's age: back to the day it began to lie (the atlas's own snow, a centimetre or more), at most `days` */
      let age = SN.days;
      const TT = S.atlasTime, w0 = A.where;
      if (TT && TT.weather) {
        const place = { sheet: w0.sheet || null, x: w0.x, y: w0.y, lat: w0.lat, lon: w0.lon, elev: w0.elev, sea: w0.y != null ? Math.max(0, 430 - w0.y) : 400, land: w0.land, zone: A.when.zone };
        age = 0;
        for (let d = 1; d <= SN.days; d++) {
          let wd      = null; try { wd = TT.weather(place, A.when.t - d * 86400); } catch (e) { wd = null; }
          if (!wd || !(wd.snowCm >= 1)) break;
          age = d;
        }
      }
      let sx = 0, sy = 0, Q = 0;
      for (let h = 6; h <= Math.max(1, age) * 24; h += 6) {
        let w      = null;
        try { w = K.wind10(A.where.lat, A.where.lon, A.when.t - h * 3600); } catch (e) { w = null; }
        if (!w || !(w.ms > SN.ut)) continue;
        const q = (w.ms - SN.ut) * (w.ms - SN.ut) * (w.ms - SN.ut);
        /* the sky's u east, v north; the map's y runs south */
        sx += q * w.u / w.ms; sy -= q * w.v / w.ms; Q += q;
      }
      const l = Math.sqrt(sx * sx + sy * sy);
      if (!(Q > 0) || !(l > 0)) return { x: 1, y: 0, T: 0, from: 'atlas', days: age };
      /* how far it was worked, and how much of that one way: winds from every side shift it less than one wind (l / Q) */
      return { x: sx / l, y: sy / l, T: (1 - DM.exp(-Q / SN.q0)) * (l / Q), from: 'atlas', days: age };
    }
    const w = sim.wind || { x: 0, y: 0 }, l = Math.sqrt((w.x || 0) * (w.x || 0) + (w.y || 0) * (w.y || 0));
    return l > 0 ? { x: w.x / l, y: w.y / l, T: SN.own, from: 'battle', days: 0 } : { x: 1, y: 0, T: 0, from: 'battle', days: 0 };
  }

  P.snowLay = function (         ) {
    this.snow = null;
    if (!SN.on || this.duelGround || this.atSea || this.race) return null;
    const st = this.groundState ? this.groundState() : null, Dm = st ? st.snow : 0;
    if (!(Dm > SN.min)) return null;
    const t0 = Date.now(), W = this.map.w, H = this.map.h, c = SN.cell, M = SN.reach;
    /* the grid: the map and the reach beyond it (the shelter upwind of the map's edge), its origin at (-M, -M) */
    const nx = Math.ceil((W + 2 * M) / c) + 1, ny = Math.ceil((H + 2 * M) / c) + 1, N = nx * ny;
    const X = (i        ) => -M + i * c, Y = (j        ) => -M + j * c;
    const z = new Float64Array(N), top = new Float64Array(N);
    const G = this.worldGround || null;
    const cl = (v        , a        , b        ) => v < a ? a : v > b ? b : v;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = X(i), y = Y(j), inside = x >= 0 && y >= 0 && x <= W && y <= H, k = j * nx + i;
      z[k] = inside ? this.heightAt(x, y) : G ? G(x, y) : this.heightAt(cl(x, 0, W), cl(y, 0, H));
      top[k] = z[k];
    }
    const cellOf = (x        , y        ) => { const i = Math.round((x + M) / c), j = Math.round((y + M) / c); return i >= 0 && j >= 0 && i < nx && j < ny ? j * nx + i : -1; };
    const box = (x0        , y0        , x1        , y1        , f                     ) => {
      const i0 = Math.max(0, Math.floor((x0 + M) / c)), i1 = Math.min(nx - 1, Math.ceil((x1 + M) / c));
      const j0 = Math.max(0, Math.floor((y0 + M) / c)), j1 = Math.min(ny - 1, Math.ceil((y1 + M) / c));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) f(j * nx + i);
    };
    /* what stands on the ground, at its top: the structures as they are seated; the buildings' footprints and the made
       carriageways and the water hold none; the evergreens' crowns hold some */
    const none = new Uint8Array(N), held = new Uint8Array(N);
    for (const o of this.objects || []) {
      if (!o || !(o.hp > 0) || o.editorRemoved || o.thing || o.drawnBy || !(o.h > 0.3) || (o.z || 0) > 1.5) continue;
      const b = this.worldBox ? this.worldBox(o) : { z: this.heightAt(o.x, o.y), h: o.h };
      const tp = b.z + b.h, hx = o.yaw ? CinderSim.boxHalfX(o) : o.w / 2, hy = o.yaw ? CinderSim.boxHalfY(o) : o.d / 2;
      box(o.x - hx, o.y - hy, o.x + hx, o.y + hy, k => { if (tp > top[k]) top[k] = tp; });
    }
    for (const b of this.buildings || []) {
      if (!(b.w > 0 && b.d > 0)) continue;
      box(b.x - b.w / 2, b.y - b.d / 2, b.x + b.w / 2, b.y + b.d / 2, k => { none[k] = 1; });
    }
    const KIND = (t     ) => t.kind === 'conifer' || t.kind === 'scrub';
    for (const t of this.trees || []) {
      if (!t || t.felled || !(t.h > 0)) continue;
      const g = this.heightAt(t.x, t.y), tp = g + t.h * SN.porous, r = Math.max(t.crownR || 1, 0.5), ev = KIND(t);
      box(t.x - r, t.y - r, t.x + r, t.y + r, k => {
        const i = k % nx, j = (k - i) / nx, dx = X(i) - t.x, dy = Y(j) - t.y;
        if (dx * dx + dy * dy > r * r) return;
        if (tp > top[k]) top[k] = tp;
        if (ev) held[k] = 1;
      });
    }
    for (const r of this.roads || []) {
      if (!r || r.track || !r.points || r.points.length < 2) continue;
      const hw = (r.width || 4) / 2;
      for (let s = 0; s + 1 < r.points.length; s++) {
        const a = r.points[s], b = r.points[s + 1];
        box(Math.min(a[0], b[0]) - hw, Math.min(a[1], b[1]) - hw, Math.max(a[0], b[0]) + hw, Math.max(a[1], b[1]) + hw, k => {
          const i = k % nx, j = (k - i) / nx; if (runDist(a[0], a[1], b[0], b[1], X(i), Y(j)) <= hw) none[k] = 2;
        });
      }
    }
    if (this.waterDepth) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = X(i), y = Y(j); if (x < 0 || y < 0 || x > W || y > H) continue;
      if (this.waterDepth(x, y) > 0) none[j * nx + i] = 3;
    }
    /* the wind, and the look upwind a cell at a time to `near`, then two */
    const wd = driftWind(this), ds           = [];
    for (let d = c; d <= SN.near; d += c) ds.push(d);
    for (let d = SN.near + 2 * c; d <= SN.reach; d += 2 * c) ds.push(d);
    const n = ds.length, oi = new Int32Array(n), oj = new Int32Array(n), fu = new Float64Array(n), fv = new Float64Array(n);
    for (let q = 0; q < n; q++) {
      const ux = -wd.x * ds[q] / c, uy = -wd.y * ds[q] / c, fi = Math.floor(ux), fj = Math.floor(uy);
      oi[q] = fi; oj[q] = fj; fu[q] = ux - fi; fv[q] = uy - fj;
    }
    /* Sx where the map is (and a cell round it), as the most a line climbs, then its angle */
    const D = new Float32Array(N), sx = new Float64Array(N);
    const i0 = Math.floor(M / c) - 1, i1 = Math.min(nx - 2, Math.ceil((M + W) / c) + 1), j0 = Math.floor(M / c) - 1, j1 = Math.min(ny - 2, Math.ceil((M + H) / c) + 1);
    let sum = 0, cnt = 0;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * nx + i, zk = z[k];
      let best = -Infinity;
      for (let q = 0; q < n; q++) {
        const ii = i + oi[q], jj = j + oj[q];
        if (ii < 0 || jj < 0 || ii >= nx - 1 || jj >= ny - 1) break;
        const kk = jj * nx + ii, u = fu[q], v = fv[q];
        const t0q = top[kk] + (top[kk + 1] - top[kk]) * u, t1q = top[kk + nx] + (top[kk + nx + 1] - top[kk + nx]) * u;
        const r = (t0q + (t1q - t0q) * v - zk) / ds[q];
        if (r > best) best = r;
      }
      const a = best > -Infinity ? DM.atan(best) : 0;
      sx[k] = a;
      if (!none[k]) { sum += a; cnt++; }
    }
    const sx0 = cnt ? sum / cnt : 0;
    /* the depth by the wind, scaled so the open ground holds what fell */
    let dsum = 0;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * nx + i; if (none[k]) continue;
      let d = DM.exp(SN.k * wd.T * (sx[k] - sx0)); if (d > SN.most) d = SN.most;
      D[k] = d; dsum += d;
    }
    const scale = cnt && dsum > 0 ? Dm * cnt / dsum : Dm;
    let lostCrown = 0, lostSteep = 0;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * nx + i; if (none[k]) { D[k] = 0; continue; }
      let d = D[k] * scale;
      if (held[k]) { lostCrown += d * (1 - SN.crown); d *= SN.crown; }
      /* the slope from the ground's own grid (2 m either way) */
      const gx = (z[k + 1] - z[k - 1]) / (2 * c), gy = (z[k + nx] - z[k - nx]) / (2 * c), sl = DM.atan(Math.sqrt(gx * gx + gy * gy)) / RAD;
      if (sl > SN.steep[0]) { const f = sl >= SN.steep[1] ? 0 : 1 - (sl - SN.steep[0]) / (SN.steep[1] - SN.steep[0]); lostSteep += d * (1 - f); d *= f; }
      D[k] = d;
    }
    /* the banks beside the made roads: the ploughed snow, a parabola `bank` wide beside each edge, by the nearest
       carriageway's edge (once a cell, however many runs of road are near it: a bend's two runs, a junction's roads) */
    const edge = new Float32Array(N).fill(Infinity), bankH = new Float32Array(N);
    for (const r of this.roads || []) {
      if (!r || r.track || !r.points || r.points.length < 2) continue;
      const hw = (r.width || 4) / 2, Hb = 1.5 * Dm * hw / SN.bank, reach = hw + SN.bank;
      for (let s = 0; s + 1 < r.points.length; s++) {
        const a = r.points[s], b = r.points[s + 1];
        box(Math.min(a[0], b[0]) - reach, Math.min(a[1], b[1]) - reach, Math.max(a[0], b[0]) + reach, Math.max(a[1], b[1]) + reach, k => {
          const i = k % nx, j = (k - i) / nx, e = runDist(a[0], a[1], b[0], b[1], X(i), Y(j)) - hw;
          if (e < edge[k]) { edge[k] = e; bankH[k] = Hb; }
        });
      }
    }
    let banked = 0;
    for (let k = 0; k < N; k++) {
      const e = edge[k]; if (none[k] || !(e > 0 && e < SN.bank)) continue;
      const tt = e / SN.bank; D[k] += bankH[k] * 4 * tt * (1 - tt); banked++;
    }
    /* outside the map the mean depth, as the skirt carries it on */
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = X(i), y = Y(j); if (x >= 0 && y >= 0 && x <= W && y <= H) continue; D[j * nx + i] = Dm;
    }
    /* where the snow was cleared from what the drawing does not read as snow (a carriageway, a house), the cleared cells
       marked, so its picture of the depth carries the snow beside them in (gl-world.js snowBind): read smoothly between
       nodes, a cleared node pulled the depth down for two metres into the bank beside a road and the snow against a wall */
    const cleared = new Uint8Array(N); for (let k = 0; k < N; k++) if (none[k] === 1 || none[k] === 2) cleared[k] = 1;
    const field = { mean: Dm, c, nx, ny, x0: -M, y0: -M, D, cleared, wind: wd, sx0 };
    this.snow = field;
    /* laid on the ground: everyone meets its surface */
    const B = this.groundLayer ? this.groundLayer((x        , y        ) => snowAt(field, x, y)) : null;
    this._sightField = undefined; this._sightWorld = undefined;
    let open = 0, deep = 0, bare = 0, most = 0;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * nx + i; if (none[k]) continue; open++;
      const d = D[k]; if (d > 2 * Dm) deep++; if (d < 0.25 * Dm) bare++; if (d > most) most = d;
    }
    SN.stats = { mean: Dm, wind: wd, laid: !!B, open, banked, deep2: open ? deep / open : 0, thin: open ? bare / open : 0, most,
      lostCrown: lostCrown * c * c, lostSteep: lostSteep * c * c, ms: Date.now() - t0 };
    return SN.stats;
  };
  /* the depth at (x, y), m: bilinear on the field's grid; past it the mean */
  function snowAt(F     , x        , y        )         {
    const fx = (x - F.x0) / F.c, fy = (y - F.y0) / F.c;
    if (!(fx >= 0 && fy >= 0 && fx < F.nx - 1 && fy < F.ny - 1)) return F.mean;
    const i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, k = j * F.nx + i, D = F.D;
    const a = D[k] + (D[k + 1] - D[k]) * u, b = D[k + F.nx] + (D[k + F.nx + 1] - D[k + F.nx]) * u;
    return a + (b - a) * v;
  }
  P.snowAt = function (           x        , y        ) { return this.snow ? snowAt(this.snow, x, y) : 0; };
  /* Laid when the whole of setup is done: this file is loaded after the last that sets a battle up (index.html), so its
     wrap is the outermost and every structure is seated, every drain dug (the Lie of the land works after the seal), on
     the ground under the snow, and the snow lies on all of it. */
  /* (Set down 7.77.1) The ground the battle was set out on is not the ground under the snow: whoever was set down where he
     can stand asks it again of the snow (country-scale.ts standAgain), so a vehicle left on a drift's face or a plough's
     bank is moved to the nearest ground that holds it. */
  const baseSetup = P.setup;
  P.setup = function (           ...args       ) {
    const r = baseSetup.apply(this, args);
    const st = this.snowLay ? this.snowLay() : null;
    if (st && st.laid && this.standAgain) this.standAgain();
    /* (Verges 7.147.8) and on a map that is not the country's (standAgain is the country's), a hull put down square on
       the bare ground and now across a drift put where it stands square (lie.ts standStarts) */
    if (st && st.laid && this.compactLayout !== 'country' && S.lieStarts) S.lieStarts(this);
    return r;
  };
  S.snowFieldAt = snowAt;
  /* distance from (x, y) to the run from (ax, ay) to (bx, by) */
  function runDist(ax        , ay        , bx        , by        , x        , y        )         {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    let t = l2 > 0 ? ((x - ax) * dx + (y - ay) * dy) / l2 : 0; if (t < 0) t = 0; else if (t > 1) t = 1;
    const ex = ax + dx * t - x, ey = ay + dy * t - y; return Math.sqrt(ex * ex + ey * ey);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);

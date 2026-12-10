/* GENERATED from src/wmm.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* wmm.ts (The compass, 7.185): the Earth's magnetic field as one layer of the world, read anywhere a battle is, as the air
   is read (air.ts airOf).

     THE MODEL      the World Magnetic Model 2025 (NOAA NCEI and the British Geological Survey for the US NGA and the UK
                    DGC; released 2024-12-17, valid 2025.0 to 2030.0): the field's potential as spherical harmonics to
                    degree and order 12, V = a sum (a/r)^(n+1) (g cos m lon + h sin m lon) P(n,m)(cos theta), a = 6,371,200
                    m, P Schmidt semi-normalised, each Gauss coefficient g, h at the epoch 2025.0 with its secular variation
                    (nT a year) carried linearly to the date. The field is minus the potential's gradient: north X, east Y,
                    down Z in the sphere's own frame, turned into the ellipsoid's (WGS 84) at the place; then H, F, the dip I
                    and the declination D. Its coefficients are NOAA's file WMM.COF, kept here as it is (WMM below), and the
                    synthesis is checked against NOAA's own test values (WMM2025testvalues.pdf, twelve places and dates:
                    test-compass-7185.cjs) to their printed 0.1 nT and 0.01 deg. The WMM is U.S. Government material, not
                    subject to copyright (17 U.S.C. 403).
     A BATTLE'S PLACE  sim.atlas.where (the map's middle on the planet, its bearing if the map is turned) and its world time,
                    sim.atlas.when.t, with the battle's own clock on it. A point x, y on the map is so many metres north and east
                    of the middle; its height the battle's datum (sea level) and z. Heights are above mean sea level where the
                    model wants the ellipsoid's: the geoid's 30-odd metres change the field by some 0.002 % (left out). A battle
                    with no place on the planet reads the field at 45 N, 0 E in 2027.0 (EST, said so). A date outside the
                    model's five years is held to its edge (`valid` false): an older war wants an older model (IGRF, gufm1).
     ITS COST       some 5 microseconds a reading; kept per battle by the kilometre, the hundred metres up and the day, so a
                    hundred aircraft in one window read it from the cache.

   World code: reads a battle's atlas record and clock, draws no dice. */
(function (root     ) {
  'use strict';
  const DEG = Math.PI / 180;
  /* NOAA's WMM.COF for WMM2025, as published (degree, order, g, h nT; their secular variations nT a year) */
  const WMM = `    2025.0            WMM-2025     11/13/2024
  1  0  -29351.8       0.0       12.0        0.0
  1  1   -1410.8    4545.4        9.7      -21.5
  2  0   -2556.6       0.0      -11.6        0.0
  2  1    2951.1   -3133.6       -5.2      -27.7
  2  2    1649.3    -815.1       -8.0      -12.1
  3  0    1361.0       0.0       -1.3        0.0
  3  1   -2404.1     -56.6       -4.2        4.0
  3  2    1243.8     237.5        0.4       -0.3
  3  3     453.6    -549.5      -15.6       -4.1
  4  0     895.0       0.0       -1.6        0.0
  4  1     799.5     278.6       -2.4       -1.1
  4  2      55.7    -133.9       -6.0        4.1
  4  3    -281.1     212.0        5.6        1.6
  4  4      12.1    -375.6       -7.0       -4.4
  5  0    -233.2       0.0        0.6        0.0
  5  1     368.9      45.4        1.4       -0.5
  5  2     187.2     220.2        0.0        2.2
  5  3    -138.7    -122.9        0.6        0.4
  5  4    -142.0      43.0        2.2        1.7
  5  5      20.9     106.1        0.9        1.9
  6  0      64.4       0.0       -0.2        0.0
  6  1      63.8     -18.4       -0.4        0.3
  6  2      76.9      16.8        0.9       -1.6
  6  3    -115.7      48.8        1.2       -0.4
  6  4     -40.9     -59.8       -0.9        0.9
  6  5      14.9      10.9        0.3        0.7
  6  6     -60.7      72.7        0.9        0.9
  7  0      79.5       0.0       -0.0        0.0
  7  1     -77.0     -48.9       -0.1        0.6
  7  2      -8.8     -14.4       -0.1        0.5
  7  3      59.3      -1.0        0.5       -0.8
  7  4      15.8      23.4       -0.1        0.0
  7  5       2.5      -7.4       -0.8       -1.0
  7  6     -11.1     -25.1       -0.8        0.6
  7  7      14.2      -2.3        0.8       -0.2
  8  0      23.2       0.0       -0.1        0.0
  8  1      10.8       7.1        0.2       -0.2
  8  2     -17.5     -12.6        0.0        0.5
  8  3       2.0      11.4        0.5       -0.4
  8  4     -21.7      -9.7       -0.1        0.4
  8  5      16.9      12.7        0.3       -0.5
  8  6      15.0       0.7        0.2       -0.6
  8  7     -16.8      -5.2       -0.0        0.3
  8  8       0.9       3.9        0.2        0.2
  9  0       4.6       0.0       -0.0        0.0
  9  1       7.8     -24.8       -0.1       -0.3
  9  2       3.0      12.2        0.1        0.3
  9  3      -0.2       8.3        0.3       -0.3
  9  4      -2.5      -3.3       -0.3        0.3
  9  5     -13.1      -5.2        0.0        0.2
  9  6       2.4       7.2        0.3       -0.1
  9  7       8.6      -0.6       -0.1       -0.2
  9  8      -8.7       0.8        0.1        0.4
  9  9     -12.9      10.0       -0.1        0.1
 10  0      -1.3       0.0        0.1        0.0
 10  1      -6.4       3.3        0.0        0.0
 10  2       0.2       0.0        0.1       -0.0
 10  3       2.0       2.4        0.1       -0.2
 10  4      -1.0       5.3       -0.0        0.1
 10  5      -0.6      -9.1       -0.3       -0.1
 10  6      -0.9       0.4        0.0        0.1
 10  7       1.5      -4.2       -0.1        0.0
 10  8       0.9      -3.8       -0.1       -0.1
 10  9      -2.7       0.9       -0.0        0.2
 10 10      -3.9      -9.1       -0.0       -0.0
 11  0       2.9       0.0        0.0        0.0
 11  1      -1.5       0.0       -0.0       -0.0
 11  2      -2.5       2.9        0.0        0.1
 11  3       2.4      -0.6        0.0       -0.0
 11  4      -0.6       0.2        0.0        0.1
 11  5      -0.1       0.5       -0.1       -0.0
 11  6      -0.6      -0.3        0.0       -0.0
 11  7      -0.1      -1.2       -0.0        0.1
 11  8       1.1      -1.7       -0.1       -0.0
 11  9      -1.0      -2.9       -0.1        0.0
 11 10      -0.2      -1.8       -0.1        0.0
 11 11       2.6      -2.3       -0.1        0.0
 12  0      -2.0       0.0        0.0        0.0
 12  1      -0.2      -1.3        0.0       -0.0
 12  2       0.3       0.7       -0.0        0.0
 12  3       1.2       1.0       -0.0       -0.1
 12  4      -1.3      -1.4       -0.0        0.1
 12  5       0.6      -0.0       -0.0       -0.0
 12  6       0.6       0.6        0.1       -0.0
 12  7       0.5      -0.1       -0.0       -0.0
 12  8      -0.1       0.8        0.0        0.0
 12  9      -0.4       0.1        0.0       -0.0
 12 10      -0.2      -1.0       -0.1       -0.0
 12 11      -1.3       0.1       -0.0        0.0
 12 12      -0.7       0.2       -0.1       -0.1
999999999999999999999999999999999999999999999999
999999999999999999999999999999999999999999999999`;

  /* the file read once: its epoch and name, the coefficients by degree and order */
  const NMAX = 12, G = new Float64Array(169), Hc = new Float64Array(169), GD = new Float64Array(169), HD = new Float64Array(169);
  const k = (n        , m        ) => n * 13 + m;
  const lines = WMM.split('\n'), head = lines[0].trim().split(/\s+/);
  const EPOCH = parseFloat(head[0]), NAME = head[1], RELEASED = head[2];
  for (const line of lines.slice(1)) {
    const f = line.trim().split(/\s+/).map(Number);
    if (f.length < 6 || !(f[0] >= 1 && f[0] <= NMAX)) continue;
    const i = k(f[0], f[1]); G[i] = f[2]; Hc[i] = f[3]; GD[i] = f[4]; HD[i] = f[5];
  }
  const MAG = root.CinderMagnetic || (root.CinderMagnetic = {});
  const M = MAG.model || (MAG.model = {});
  if (M.on === undefined) M.on = true;
  Object.assign(M, { name: NAME, epoch: EPOCH, released: RELEASED, until: EPOCH + 5, nmax: NMAX, a: 6371200,
    /* a battle with no place on the planet (EST) */
    nowhere: { lat: 45, lon: 0, year: 2027.0 } });
  const WA = 6378137, WF = 1 / 298.257223563, E2 = WF * (2 - WF);
  const P = new Float64Array(169), D = new Float64Array(169), CM = new Float64Array(13), SM = new Float64Array(13);

  /* The field at a place (degrees, metres above the ellipsoid) on a date (decimal year): north X, east Y, down Z, H, F
     (nT); the dip I and the declination D (rad); their changes a year (nT, rad). */
  function at(latD        , lonD        , hm        , year        , out      )      {
    const o = out || {};
    const y = year < EPOCH ? EPOCH : year > EPOCH + 5 ? EPOCH + 5 : year;
    const lat = latD * DEG, lon = lonD * DEG, s = Math.sin(lat), c = Math.cos(lat);
    /* geodetic to geocentric, WGS 84 */
    const Rc = WA / Math.sqrt(1 - E2 * s * s), px = (Rc + hm) * c, pz = (Rc * (1 - E2) + hm) * s, r = Math.hypot(px, pz), latc = Math.asin(pz / r);
    const th = Math.PI / 2 - latc, ct = Math.cos(th), st = Math.max(1e-12, Math.sin(th)), dt = y - EPOCH;
    /* the Schmidt semi-normalised functions and their derivatives in colatitude, by the standard recursions */
    P[0] = 1; D[0] = 0;
    for (let n = 1; n <= NMAX; n++) for (let m = 0; m <= n; m++) {
      const i = k(n, m);
      if (n === m) {
        if (n === 1) { P[i] = st; D[i] = ct; }
        else { const q = Math.sqrt((2 * n - 1) / (2 * n)), j = k(n - 1, n - 1); P[i] = q * st * P[j]; D[i] = q * (st * D[j] + ct * P[j]); }
      } else {
        const a2 = n - 2 >= m ? Math.sqrt((n - 1) * (n - 1) - m * m) : 0, den = Math.sqrt(n * n - m * m), j1 = k(n - 1, m), j2 = n - 2 >= m ? k(n - 2, m) : -1;
        P[i] = ((2 * n - 1) * ct * P[j1] - (j2 >= 0 ? a2 * P[j2] : 0)) / den;
        D[i] = ((2 * n - 1) * (ct * D[j1] - st * P[j1]) - (j2 >= 0 ? a2 * D[j2] : 0)) / den;
      }
    }
    for (let m = 0; m <= NMAX; m++) { CM[m] = Math.cos(m * lon); SM[m] = Math.sin(m * lon); }
    let X = 0, Y = 0, Z = 0, Xd = 0, Yd = 0, Zd = 0;
    const ar0 = M.a / r;
    let ar = ar0 * ar0;
    for (let n = 1; n <= NMAX; n++) {
      ar *= ar0;
      for (let m = 0; m <= n; m++) {
        const i = k(n, m), g = G[i] + dt * GD[i], h = Hc[i] + dt * HD[i];
        const t1 = g * CM[m] + h * SM[m], t2 = g * SM[m] - h * CM[m], u1 = GD[i] * CM[m] + HD[i] * SM[m], u2 = GD[i] * SM[m] - HD[i] * CM[m];
        X += ar * t1 * D[i]; Y += ar * m * t2 * P[i] / st; Z -= (n + 1) * ar * t1 * P[i];
        Xd += ar * u1 * D[i]; Yd += ar * m * u2 * P[i] / st; Zd -= (n + 1) * ar * u1 * P[i];
      }
    }
    /* the sphere's frame turned into the ellipsoid's at the place */
    const ps = latc - lat, cp = Math.cos(ps), sp = Math.sin(ps);
    const X1 = X * cp - Z * sp, Z1 = X * sp + Z * cp, Xd1 = Xd * cp - Zd * sp, Zd1 = Xd * sp + Zd * cp;
    const H = Math.hypot(X1, Y), F = Math.hypot(H, Z1), Hd = (X1 * Xd1 + Y * Yd) / H, Fd = (X1 * Xd1 + Y * Yd + Z1 * Zd1) / F;
    o.X = X1; o.Y = Y; o.Z = Z1; o.H = H; o.F = F; o.I = Math.atan2(Z1, H); o.D = Math.atan2(Y, X1);
    o.Xd = Xd1; o.Yd = Yd; o.Zd = Zd1; o.Hd = Hd; o.Fd = Fd; o.Id = (H * Zd1 - Z1 * Hd) / (F * F); o.Dd = (X1 * Yd - Y * Xd1) / (H * H);
    o.year = y; o.valid = y === year;
    return o;
  }

  /* ---- a battle's place and date ---- */
  const SPT = { lat: 0, lon: 0, bearing: 0 };
  function placeOf(sim     , x         , y         , out      )      {
    const o = out || {};
    const A = sim && sim.atlas, w = A && A.where;
    if (!w || typeof w.lat !== 'number' || typeof w.lon !== 'number') { o.lat = M.nowhere.lat; o.lon = M.nowhere.lon; o.bearing = 0; o.placed = false; return o; }
    const cx = sim.map ? sim.map.w / 2 : 0, cy = sim.map ? sim.map.h / 2 : 0, b = (w.bearing || 0) * DEG;
    /* the map's up is true bearing b: a point's metres up and right of the middle, as north and east */
    const up = x == null ? 0 : cy - (y          ), right = x == null ? 0 : (x          ) - cx;
    const north = up * Math.cos(b) - right * Math.sin(b), east = up * Math.sin(b) + right * Math.cos(b);
    o.lat = w.lat + north / 111200; o.lon = w.lon + east / (111320 * Math.cos(w.lat * DEG)); o.bearing = b; o.placed = true;
    return o;
  }
  /* the decimal year at battle time t (its own clock by default) */
  function yearOf(sim     , t         )         {
    const A = sim && sim.atlas, when = A && A.when, S = root.CinderSim && root.CinderSim.Simulation, AT = S && S.atlasTime;
    if (!when || typeof when.t !== 'number' || !AT || !AT.date) return M.nowhere.year;
    const tt = when.t + (t === undefined ? (sim.time || 0) : t), d = AT.date(tt, 0), y0 = d.y;
    const len = AT.jdn ? AT.jdn(y0 + 1, 1, 1) - AT.jdn(y0, 1, 1) : 365.25;
    return y0 + (d.doy - 1 + (((tt % 86400) + 86400) % 86400) / 86400) / len;
  }
  /* The field at a battle point (x, y metres on its map; z over its datum) at battle time t: as `at`, with its north, east,
     down in the battle's own north-east-down (the map's up its north), kept per battle by the kilometre, the hundred metres
     and the day */
  const CACHE = new WeakMap                          ();
  function fieldOf(sim     , x        , y        , z        , t         )      {
    const pl = placeOf(sim, x, y, SPT), yr = yearOf(sim, t), h = ((root.CinderAir && root.CinderAir.datumOf) ? root.CinderAir.datumOf(sim) : 0) + z;
    const key = Math.round(pl.lat * 100) + '|' + Math.round(pl.lon * 100) + '|' + Math.round(h / 100) + '|' + Math.round(yr * 365);
    let C = sim ? CACHE.get(sim) : null;
    if (!C && sim) { C = new Map(); CACHE.set(sim, C); }
    let f = C ? C.get(key) : null;
    if (!f) {
      f = at(Math.round(pl.lat * 100) / 100, Math.round(pl.lon * 100) / 100, Math.round(h / 100) * 100, Math.round(yr * 365) / 365);
      /* in the battle's frame: the map's up is true bearing b */
      const b = pl.bearing, cb = Math.cos(b), sb = Math.sin(b);
      f.bn = f.X * cb + f.Y * sb; f.be = -f.X * sb + f.Y * cb; f.bd = f.Z; f.placed = pl.placed;
      if (C) { if (C.size > 4096) C.clear(); C.set(key, f); }
    }
    /* (Stars 7.326) and the storm's own field on it as it is this moment: never kept, it moves by the minute */
    if (M.storm !== false && pl.placed && sim) {
      const A = sim.atlas, tw = A && A.when && typeof A.when.t === 'number' ? A.when.t + (t === undefined ? (sim.time || 0) : t) : null;
      if (tw != null) {
        const sd = storm(pl.lat, pl.lon, tw, SD, f.D);
        if (sd.range > 0) {
          const o = LIVE; Object.assign(o, f);
          o.X = f.X + sd.dn; o.Y = f.Y + sd.de; o.Z = f.Z + sd.dd;
          o.H = Math.hypot(o.X, o.Y); o.F = Math.hypot(o.H, o.Z); o.I = Math.atan2(o.Z, o.H); o.D = Math.atan2(o.Y, o.X);
          const b = pl.bearing, cb = Math.cos(b), sb = Math.sin(b);
          o.bn = o.X * cb + o.Y * sb; o.be = -o.X * sb + o.Y * cb; o.bd = o.Z; o.stormRange = sd.range; o.dst = sd.dst;
          return o;
        }
      }
    }
    return f;
  }

  /* ---- a magnetic storm's own field (Stars 7.326) ------------------------------------------------------------------ */
  /* What the currents overhead add to the main field at a place and moment (nT: true north, east, down), from the space
     weather the ionosphere keeps (ionosphere.ts dAt: ap by the quarter hour, its filtered ap, the oval):
       THE RING CURRENT  ions drifting round the Earth some four radii out, their field southward along the dipole's
                       axis: Dst = -1.6 (the ap filtered over its eleven hours, less 4) nT (EST: a Kp 9 of six hours
                       some -270, the great storms' -300 to -400). Its north part Dst cos(mlat), down -Dst sin(mlat).
       THE ELECTROJETS   the currents the aurora's oval carries. ap is, by its definition, half the range in nanotesla
                       an observatory at some 50 degrees of magnetic latitude sees its horizontal field move through
                       in three hours; under the oval the range is some four times that, toward the equator six
                       tenths, in the polar cap not quite twice (the K scales' own lower limits for K 9: 500 nT at
                       Niemegk, 2000 and more at the auroral stations, 300 at low latitudes). The field wanders within
                       its range: bays of a quarter of an hour and pulsations of a few minutes, a smooth wander that is
                       the same for every reader (a function of the moment and the magnetic longitude: places forty
                       degrees apart have their own). The range is taken as four and a half of its spreads.
     A compass points along the horizontal field, so its swing is the east part over H: half a degree at Kp 7 in the
     middle latitudes, two or three in a great storm, ten under the oval where H is small.
     {dn, de, dd, dst, range, kp}. The slow part is kept by the tenth of a degree and the minute. */
  if (M.storm === undefined) M.storm = true;
  if (M.ground === undefined) M.ground = 1e-3;     /* S/m: the deep ground under the place (EST: old continental crust; a basin of sediments ten times that) */
  if (M.period === undefined) M.period = 300;      /* s: the wander's period that drives the ground's currents (EST) */
  const IO = ()      => root.CinderIono;
  const LIVE      = {}, SD      = {}, GA      = {}, GB      = {};
  function imix(a        , b        )         {
    let h = Math.imul(a | 0, 0x2c1b3c6d) ^ Math.imul(b | 0, 0x297a2d39) ^ 0x3c6ef372;
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d); h = Math.imul(h ^ (h >>> 15), 0x846ca68b); h ^= h >>> 16;
    return ((h >>> 0) + 0.5) / 4294967296;
  }
  const gdraw = (i        , k        )         => Math.sqrt(-2 * Math.log(imix(i, k))) * Math.cos(2 * Math.PI * imix(i, k + 7919));
  /* a unit normal wander along a line: smooth between the whole numbers' own draws, of the same spread everywhere */
  function wander(x        , k        )         {
    const i = Math.floor(x), u = x - i, w = u * u * (3 - 2 * u), j = i % 1000003;
    return (gdraw(j, k) * (1 - w) + gdraw(j + 1, k) * w) / Math.sqrt((1 - w) * (1 - w) + w * w);
  }
  const sm = (a        , b        , x        )         => { const q = Math.min(1, Math.max(0, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
  const SLOW = new Map             ();
  function storm(latD        , lonD        , t        , out      , decl = 0)      {
    const o = out || {}, I = IO();
    o.dn = 0; o.de = 0; o.dd = 0; o.dst = 0; o.range = 0; o.kp = 0;
    if (!I || !I.dAt || M.storm === false) return o;
    const key = Math.round(latD * 10) + '|' + Math.round(lonD * 10) + '|' + Math.floor(t / 60);
    let s = SLOW.get(key);
    if (!s) {
      const d = I.dAt(latD, lonD, t), am = Math.abs(d.mlat), oc = (d.oval.eq + d.oval.pole) / 2, q = (am - oc) / 5;
      const L = 0.6 + 0.4 * sm(20, 50, am) + 3 * Math.exp(-q * q) + 0.8 * sm(oc, oc + 8, am);
      s = { dst: -1.6 * Math.max(0, d.sp.apEff - 4), cl: Math.cos(d.mlat * DEG), sl: Math.sin(d.mlat * DEG), range: 2 * d.ap * L, kp: d.kp, ph: d.mlon / 40 };
      if (SLOW.size > 512) SLOW.clear();
      SLOW.set(key, s);
    }
    const sp = s.range / 4.5, xb = t / 900 + s.ph, xp = t / 150 + 3 * s.ph;
    const bn = s.dst * s.cl + sp * (0.85 * wander(xb, 11) + 0.5 * wander(xp, 12)), be = 0.7 * sp * (0.85 * wander(xb, 13) + 0.5 * wander(xp, 14));
    const cd = Math.cos(decl), sd = Math.sin(decl);
    o.dn = bn * cd - be * sd; o.de = bn * sd + be * cd; o.dd = -s.dst * s.sl + 0.6 * sp * (0.85 * wander(xb, 15) + 0.5 * wander(xp, 16));
    o.dst = s.dst; o.range = s.range; o.kp = s.kp;
    return o;
  }
  /* The electric field the changing field drives along the ground (V/km), which is what pushes current through a long
     grounded line: over a flat Earth of one conductivity sigma, a wave of period T has E = (dB/dt) / sqrt(2 pi mu0
     sigma / T). 500 nT a minute over old rock (1e-3 S/m) at five minutes is 1.6 V/km: the field that put Quebec's
     grid out in 90 seconds on 13 March 1989. {e (V/km), rate (the horizontal field's, nT a minute), range, kp} */
  function geoE(latD        , lonD        , t        , sigma         )      {
    const a = storm(latD, lonD, t - 30, GA), an = a.dn, ae = a.de, b = storm(latD, lonD, t + 30, GB);
    const rate = Math.hypot(b.dn - an, b.de - ae);
    return { e: rate * 1e-9 / 60 / Math.sqrt(2 * Math.PI / M.period * 4e-7 * Math.PI * (sigma ?? M.ground)) * 1000, rate, range: b.range, kp: b.kp };
  }
  Object.assign(MAG, { WMM, at, placeOf, yearOf, fieldOf, storm, geoE });
  if (typeof module !== 'undefined') module.exports = MAG;
})(typeof globalThis !== 'undefined' ? globalThis : this);

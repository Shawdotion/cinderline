/* GENERATED from src/orbits.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* orbits.ts (The constellation 7.160): THE motion of the world's satellites, for every system that flies one. One model: a
   navigation satellite 20,200 km up, a weather satellite in its sun-synchronous orbit, a constellation of thousands in low
   orbit, each is a body falling round the planet under its gravity, its flattening, and the Moon's and the Sun's pull, in
   the world's own time; and the planet turns under it. Pure and deterministic: transcendentals are the kit's (CinderDMath),
   so the page, the workers and the proofs read the same bits. Nothing here touches a battle unless something asks.

     TIME          The world's clock (atlas-time.ts: seconds from 1000-01-01 00:00 on the prime meridian, every day 86,400 s)
                   is the world's UTC. GPS time runs from 1980-01-06 00:00 UTC without the leap seconds UTC takes, so GPS
                   - UTC grows by one at each (the IERS's eighteen, 1981 to 2017, as recalled; none since and none announced
                   for the war's years). The GPS week and the time of week follow from it.
     THE FRAME     The satellites move in an inertial frame, the J2000 equator and equinox that the GPS Performance
                   Standard gives its slots in (SPS PS 2020, Table 3.2-1), and the Earth turns in it at 7.2921151467e-5
                   rad/s (WGS-84). The Standard's own epoch fixes where: at 2016-12-31 23:59:43 UTC (GPS week 1930, time
                   of week 0) the Greenwich meridian stood 100.765 degrees from the frame's x axis. The world's Earth keeps
                   its J2000 pole: its precession (0.15 degrees by 2028) is not modelled. The Sun and the Moon come from
                   atlas-time.ts (the same series that light the battle), turned from the ecliptic of date to J2000's by
                   the precession in longitude (50.29" a year).
     THE FIGURE    WGS-84: a = 6,378,137 m, 1/f = 298.257223563; a place's latitude, longitude and height above the
                   ellipsoid to the Earth-fixed frame and back (Bowring's iteration), and its local east, north and up.
     THE MOTION    Kepler's ellipse, turned by the planet's flattening and the Moon and the Sun. It is worked the way the
                   orbit people work long spans (a semi-analytic theory, after Brouwer 1959, Kozai 1959 and the
                   Draper theory's averaging): the slow, MEAN orbit is integrated, and the fast wobbles of each turn are
                   added in closed form. The mean orbit is two vectors, j (the angular momentum per unit sqrt(GM a): its
                   direction the orbit's pole, its length sqrt(1 - e^2)) and e (the eccentricity vector, towards perigee),
                   which have no trouble with circular or equatorial orbits. Their rates:
                     J2 (with J2 squared and J4), secular: the pole turns about the Earth's at the node rate
                       Odot = -1.5 J2 (R/p)^2 n cos i + ..., the perigee about the pole at
                       wdot = 0.75 J2 (R/p)^2 n (5 cos^2 i - 1) + ... (Brouwer's rates as SGP4 writes them, with their
                       second-order J2 and J4 terms);
                     the Moon and the Sun, averaged over one turn of the satellite with the body where it stands:
                       dj/dt = -1.5 (GM_b / (n r_b^3)) [ (j.r)(j x r) - 5 (e.r)(e x r) ]
                       de/dt = -1.5 (GM_b / (n r_b^3)) [ 2 (j x e) + (j.r)(e x r) - 5 (e.r)(j x r) ]
                       (the quadrupole tide in Milankovitch's vectors, Tremaine, Touma and Kazandjian 2009, worked
                       out here from the averaged potential; averaged again over the body's own orbit it gives the
                       classical nodal rate -0.75 (n_b^2 / n) cos i).
                   For GPS that is -0.0388 degrees a day of node from J2 and -0.0014 from the Moon and the Sun: the
                   Standard's nominal regression is -0.0402. The mean orbit is integrated (fourth-order Runge-Kutta) on
                   one grid of whole days from 2000-01-01, which every body shares, so the Moon and the Sun are worked once
                   a grid point, and the answer at any moment is the same whoever asks first.
                     The fast part: the first-order J2 short-period terms in the radius, the argument of latitude, the
                   node, the inclination and the two velocities (Brouwer's, in Lyddane's non-singular form, as SGP4 writes
                   them). At GPS's height they move the satellite some 280 m up and down twice a turn; they are why
                   the broadcast ephemeris carries six harmonic terms at twice the argument of latitude. Then the Moon's
                   and the Sun's tide twice a turn, from Hill's equations for a near-circular orbit (some 120 m up and
                   down and 170 m along the track for the Moon at GPS's height, and its rocking of the plane, some
                   50 m), and the tide's steady outward push. The mean argument of latitude is integrated with the
                   orbit, with the tide's slowing of a satellite at a given mean semi-major axis (Lagrange's equations:
                   some kilometres a day at GPS's height, which the operators of a kept satellite take out).
                     Measured against cowell() over a day (test-sky-7160.cjs): within some 40 m at six hours for a
                   circular orbit with every force. What is left out: the short-period terms of order e J2 (as SGP4
                   leaves them; they grow with the eccentricity, some 400 m a day along the track at e = 0.008 for an
                   orbit nobody keeps, metres for a kept one), the e^2 terms of the tide, the Moon's octupole, the
                   sun's radiation (some 1e-7 m/s^2) and the tesseral terms that resonate with a twelve-hour orbit (what
                   makes GPS manoeuvre). Each is named where it would go.
     KEPT ORBITS   A satellite whose operators keep it on station says so (keep): its mean argument of latitude follows
                   its slot's, and it makes up any drift of its plane by running ahead or behind, two degrees of
                   argument of latitude for each degree of node (a twelve-hour orbit crosses the equator twice for each
                   turn of the Earth, so a node a degree east is put back on its ground track by arriving 1/360 of a day
                   later, which is two degrees along the orbit). Its mean semi-major axis is what that rate needs. A
                   satellite nobody keeps runs on its own semi-major axis.
     LOOKING UP    From any place: the line of sight's elevation, azimuth, range and range rate; the moment a signal
                   received now left the satellite (light time), with the Earth's turning during the flight (Sagnac).
     A CHECK       cowell(): the same forces integrated directly (J2, J3, J4 and the Moon and the Sun as point masses,
                   fourth-order Runge-Kutta), to measure the theory against (test-sky-7160.cjs).

     CinderOrbits.gps(t) / worldOfGps(sec)     GPS time {sec, week, tow, leap} of a world time, and back
     CinderOrbits.era(t)                       the Earth's rotation angle (rad) in the J2000 frame
     CinderOrbits.site(lat, lon, h)            a place on the ellipsoid: its Earth-fixed position and local axes
     CinderOrbits.geodetic(x, y, z)            {lat, lon, h} of an Earth-fixed point
     CinderOrbits.body(spec)                   a satellite's orbit: {anchor: {t, a, j, e}, keep?: {t, u, udot, node, nodeDot}}
     CinderOrbits.state(body, t, out?)         where it is: r, v (J2000, m and m/s), re, ve (Earth-fixed), and its mean
                                               elements {a, e, i, node, argp, M, u}
     CinderOrbits.look(site, re, ve?)          {el, az (rad), range (m), rate (m/s)}
     CinderOrbits.transmit(body, site, tRx)    {tTx, range}: when the signal received at tRx left, and the path's length
     CinderOrbits.sunJ2000(t) / moonJ2000(t)   the bodies' places (m)
     CinderOrbits.cowell(r, v, t0, t1, opts)   the direct integration */
(function (root     ) {
  'use strict';
  const DM = root.CinderDMath;
  if (!DM) return;
  const AT = ()      => root.CinderAtlasTime;

  /* ---- constants ------------------------------------------------------------------------------------------------- */
  const PI = Math.PI, TWO_PI = 2 * PI, RAD = PI / 180, DAY = 86400, WEEK = 604800;
  const GM = 3.986004418e14;                 /* the Earth's GM (WGS-84 with its atmosphere), m^3/s^2 */
  const RE = 6378137;                        /* the equatorial radius (WGS-84), m: the zonal harmonics' unit */
  const FLAT = 1 / 298.257223563, E2 = FLAT * (2 - FLAT);
  const J2 = 1.082626683e-3, J3 = -2.53265649e-6, J4 = -1.61962159e-6;   /* EGM96's zonal harmonics, unnormalised (as recalled) */
  const OMEGA_E = 7.2921151467e-5;           /* the Earth's rotation in inertial space, rad/s (WGS-84) */
  const CLIGHT = 299792458;
  const GM_MOON = 4.9028e12, GM_SUN = 1.32712440018e20;
  const EPS_J2000 = 23.4392911 * RAD;        /* the obliquity of J2000's ecliptic */
  const PREC = 1.396971;                     /* the general precession in longitude, degrees a Julian century */
  /* The frame's anchor: the GPS SPS Performance Standard (2020), Table 3.2-1's notes: its epoch 23:59:43 UTC, 31 December
     2016 (week 1930, time of week 0), the Greenwich hour angle 100.765 degrees, in FK5/J2000 */
  const GHA0 = 100.765 * RAD;

  const sin = (x        )         => DM.sin(x), cos = (x        )         => DM.cos(x), atan2 = (y        , x        )         => DM.atan2(y, x);
  const mod2pi = (x        )         => { const r = x % TWO_PI; return r < 0 ? r + TWO_PI : r; };

  /* ---- time ------------------------------------------------------------------------------------------------------ */
  /* the UTC days GPS - UTC grew by one (1981-07-01 the first, 2017-01-01 the eighteenth) */
  const LEAPS             = [[1981, 7, 1], [1982, 7, 1], [1983, 7, 1], [1985, 7, 1], [1988, 1, 1], [1990, 1, 1], [1991, 1, 1], [1992, 7, 1], [1993, 7, 1],
    [1994, 7, 1], [1996, 1, 1], [1997, 7, 1], [1999, 1, 1], [2006, 1, 1], [2009, 1, 1], [2012, 7, 1], [2015, 7, 1], [2017, 1, 1]];
  let LEAP_T           = [], T_GPS0 = 0, T_EPOCH = 0, T_GRID0 = 0, timed = false;
  function timeInit()       {
    if (timed) return;
    const A = AT(); if (!A) throw new Error('orbits.ts needs atlas-time.ts');
    T_GPS0 = A.t(1980, 1, 6); LEAP_T = LEAPS.map((d) => A.t(d[0], d[1], d[2]));
    T_GRID0 = A.t(2000, 1, 1);
    timed = true;
    T_EPOCH = worldOfGps(1930 * WEEK);
  }
  function leap(t        )         { timeInit(); let n = 0; for (const x of LEAP_T) { if (t >= x) n++; else break; } return n; }
  function gpsSec(t        )         { timeInit(); return t - T_GPS0 + leap(t); }
  function gps(t        )                                                           { const s = gpsSec(t), week = Math.floor(s / WEEK); return { sec: s, week, tow: s - week * WEEK, leap: leap(t) }; }
  function worldOfGps(s        )         { timeInit(); let t = s + T_GPS0 - 18; for (let k = 0; k < 3; k++) t = s + T_GPS0 - leap(t); return t; }
  /* the Earth's rotation angle: Greenwich's angle from the frame's x axis, the Standard's at its epoch and the Earth's own
     rate since (the world's day is the planet's: its clock is UT) */
  function era(t        )         { timeInit(); return mod2pi(GHA0 + OMEGA_E * (t - T_EPOCH)); }

  /* ---- the Sun and the Moon in the frame -------------------------------------------------------------------------- */
                                                              
  function eclToJ2000(lonDeg        , latDeg        , r        , t        )      {
    const T = (AT().jd(t) - 2451545) / 36525, l = (lonDeg - PREC * T) * RAD, b = latDeg * RAD;
    const cb = cos(b), sb = sin(b), cl = cos(l), sl = sin(l), ce = cos(EPS_J2000), se = sin(EPS_J2000);
    return { x: r * cb * cl, y: r * (ce * cb * sl - se * sb), z: r * (se * cb * sl + ce * sb), r };
  }
  const BODIES = new Map               ();
  /* (worked once a moment and kept: every satellite's mean orbit asks at the same grid's moments) */
  function sunMoon(t        )        {
    let v = BODIES.get(t);
    if (v) return v;
    const A = AT(), s = A.sunEcl(t), m = A.moonEcl(t);
    v = [eclToJ2000(s.lon, s.lat, s.r, t), eclToJ2000(m.lon, m.lat, m.r, t)];
    if (BODIES.size > 60000) BODIES.clear();
    BODIES.set(t, v);
    return v;
  }
  function sunJ2000(t        )      { return sunMoon(t)[0]; }
  function moonJ2000(t        )      { return sunMoon(t)[1]; }

  /* ---- the figure ------------------------------------------------------------------------------------------------- */
                                                                                                                                
  function site(latDeg        , lonDeg        , h        )       {
    const p = latDeg * RAD, l = lonDeg * RAD, sp = sin(p), cp = cos(p), sl = sin(l), cl = cos(l);
    const N = RE / Math.sqrt(1 - E2 * sp * sp);
    return { lat: latDeg, lon: lonDeg, h, x: (N + h) * cp * cl, y: (N + h) * cp * sl, z: (N * (1 - E2) + h) * sp,
      e: [-sl, cl, 0], n: [-sp * cl, -sp * sl, cp], u: [cp * cl, cp * sl, sp] };
  }
  function geodetic(x        , y        , z        )                                          {
    const p = Math.sqrt(x * x + y * y), lon = atan2(y, x);
    let lat = atan2(z, p * (1 - E2)), h = 0;
    for (let k = 0; k < 6; k++) {
      const sp = sin(lat), N = RE / Math.sqrt(1 - E2 * sp * sp);
      h = Math.abs(lat) < 1.2 ? p / cos(lat) - N : z / sp - N * (1 - E2);
      lat = atan2(z, p * (1 - E2 * N / (N + h)));
    }
    return { lat: lat / RAD, lon: lon / RAD, h };
  }

  /* ---- the mean orbit --------------------------------------------------------------------------------------------- */
  /* Brouwer's secular rates (as SGP4 writes them, with the second-order J2 and the J4 terms): the mean anomaly's, the
     perigee's and the node's, for a mean semi-major axis a, eccentricity e and the cosine of the inclination c */
  function secular(a        , e2        , c        )                                                          {
    const c2 = c * c, c4 = c2 * c2, om = 1 - e2, rt = Math.sqrt(om);
    const n = Math.sqrt(GM / (a * a * a)), p = a * om, q = (RE / p) * (RE / p);
    const t1 = 1.5 * J2 * q * n, t2 = 0.5 * t1 * J2 * q, t3 = -0.46875 * J4 * q * q * n;
    const Mdot = n + 0.5 * t1 * rt * (3 * c2 - 1) + 0.0625 * t2 * rt * (13 - 78 * c2 + 137 * c4);
    const wdot = -0.5 * t1 * (1 - 5 * c2) + 0.0625 * t2 * (7 - 114 * c2 + 395 * c4) + t3 * (3 - 36 * c2 + 49 * c4);
    const Odot = -t1 * c + (0.5 * t2 * (4 - 19 * c2) + 2 * t3 * (3 - 7 * c2)) * c;
    return { n, Mdot, wdot, Odot };
  }
                                                                                                   
  /* The mean orbit's rates: j and e (each three numbers, in y[0..5]) and the mean argument of latitude (y[6]) at world
     time t, into d */
  function rates(a        , y                         , t        , d              , o      )       {
    const jx = y[0], jy = y[1], jz = y[2], ex = y[3], ey = y[4], ez = y[5];
    const jn = Math.sqrt(jx * jx + jy * jy + jz * jz), hx = jx / jn, hy = jy / jn, hz = jz / jn;
    const e2 = ex * ex + ey * ey + ez * ez;
    const s = secular(a, e2, hz);
    let Odot = s.Odot, wdot = s.wdot;
    let Mdot = s.Mdot;
    if (o.zonal2) { const c = hz, q = (RE / (a * (1 - e2))) ** 2; Odot = -1.5 * J2 * q * s.n * c; wdot = 0.75 * J2 * q * s.n * (5 * c * c - 1); Mdot = s.n * (1 + 0.75 * J2 * q * Math.sqrt(1 - e2) * (3 * c * c - 1)); }
    /* the flattening: the pole turns about the Earth's at the node rate; the perigee about the pole at its own */
    d[0] = -Odot * jy; d[1] = Odot * jx; d[2] = 0;
    d[3] = -Odot * ey + wdot * (hy * ez - hz * ey);
    d[4] = Odot * ex + wdot * (hz * ex - hx * ez);
    d[5] = wdot * (hx * ey - hy * ex);
    d[6] = Mdot + wdot;
    if (o.thirdBodies === false) return;
    const si2 = hx * hx + hy * hy;
    /* the Moon and the Sun where they stand: the quadrupole tide averaged over one turn of the satellite */
    const B = sunMoon(t), gms = [GM_SUN, GM_MOON];
    for (let b = 0; b < 2; b++) {
      const P = B[b], rr = P.r, rx = P.x / rr, ry = P.y / rr, rz = P.z / rr;
      const k = -1.5 * gms[b] / (s.n * rr * rr * rr);
      const jr = jx * rx + jy * ry + jz * rz, er = ex * rx + ey * ry + ez * rz;
      const jxr0 = jy * rz - jz * ry, jxr1 = jz * rx - jx * rz, jxr2 = jx * ry - jy * rx;
      const exr0 = ey * rz - ez * ry, exr1 = ez * rx - ex * rz, exr2 = ex * ry - ey * rx;
      const jxe0 = jy * ez - jz * ey, jxe1 = jz * ex - jx * ez, jxe2 = jx * ey - jy * ex;
      d[0] += k * (jr * jxr0 - 5 * er * exr0); d[1] += k * (jr * jxr1 - 5 * er * exr1); d[2] += k * (jr * jxr2 - 5 * er * exr2);
      d[3] += k * (2 * jxe0 + jr * exr0 - 5 * er * jxr0); d[4] += k * (2 * jxe1 + jr * exr1 - 5 * er * jxr1); d[5] += k * (2 * jxe2 + jr * exr2 - 5 * er * jxr2);
      /* and the mean argument of latitude's rate (Lagrange's equations for M + w with the averaged tide R = K [1 - 3 (h.r)^2],
         K = GM_b a^2 / (4 r_b^3), its e^2 terms left out): -4 R / (n a^2) - cot i / (n a^2) dR/di. The tide pulls outward on the
         average, so a satellite at a given mean semi-major axis runs slower: some kilometres a day for GPS. A kept
         satellite's operators take it out with the semi-major axis they give it; one nobody keeps drifts by it. */
      const kap = -k / 1.5, hr = jr / jn;
      d[6] += -kap * (1 - 3 * hr * hr);
      if (si2 > 1e-12) d[6] += 1.5 * kap * hr * hz * (hz * (hx * rx + hy * ry) / si2 - rz);
    }
  }
  /* one fourth-order Runge-Kutta step of the mean orbit, from y at t over h, into out */
  const NY = 7;
  const K1 = new Float64Array(NY), K2 = new Float64Array(NY), K3 = new Float64Array(NY), K4 = new Float64Array(NY), YT = new Float64Array(NY);
  function rk4(a        , y              , t        , h        , out              , o      )       {
    rates(a, y, t, K1, o);
    for (let i = 0; i < NY; i++) YT[i] = y[i] + 0.5 * h * K1[i];
    rates(a, YT, t + 0.5 * h, K2, o);
    for (let i = 0; i < NY; i++) YT[i] = y[i] + 0.5 * h * K2[i];
    rates(a, YT, t + 0.5 * h, K3, o);
    for (let i = 0; i < NY; i++) YT[i] = y[i] + h * K3[i];
    rates(a, YT, t + h, K4, o);
    for (let i = 0; i < NY; i++) out[i] = y[i] + h * (K1[i] + 2 * K2[i] + 2 * K3[i] + K4[i]) / 6;
  }

  /* ---- a body ----------------------------------------------------------------------------------------------------- */
                                                                                      
                  
                                                                                        
                                                                                                                       
   
  /* spec: {key, anchor: {t, a, i, node, e, argp, M?} (degrees, m), keep?: {t, u, udot, node, nodeDot} (rad, rad/s),
     opts?} */
  function body(spec     )       {
    timeInit();
    const A = spec.anchor, i = A.i * RAD, O = A.node * RAD, w = (A.argp || 0) * RAD, e = A.e || 0;
    const jn = Math.sqrt(1 - e * e);
    const h = [sin(i) * sin(O), -sin(i) * cos(O), cos(i)];
    const nn = [cos(O), sin(O), 0], m = [h[1] * nn[2] - h[2] * nn[1], h[2] * nn[0] - h[0] * nn[2], h[0] * nn[1] - h[1] * nn[0]];
    const y0 = new Float64Array([jn * h[0], jn * h[1], jn * h[2], e * (cos(w) * nn[0] + sin(w) * m[0]), e * (cos(w) * nn[1] + sin(w) * m[1]), e * (cos(w) * nn[2] + sin(w) * m[2]), (A.M || 0) * RAD + w]);
    return { key: spec.key, a: A.a, t0: A.t, y0, keep: spec.keep || null, opts: spec.opts || {}, fw: [], bw: [], g0: Math.ceil((A.t - T_GRID0) / DAY) };
  }
  /* the mean j and e at t: from the anchor to the grid, along the grid (kept), and the last part-step */
  const PART = new Float64Array(NY);
  function meanAt(b      , t        )               {
    const gFirst = T_GRID0 + b.g0 * DAY;                     /* the first grid point at or after the anchor */
    if (t >= gFirst) {
      if (!b.fw.length) { const y = new Float64Array(NY); rk4(b.a, b.y0, b.t0, gFirst - b.t0, y, b.opts); b.fw.push(y); }
      const k = Math.floor((t - gFirst) / DAY);
      while (b.fw.length <= k) { const y = new Float64Array(NY), n = b.fw.length - 1; rk4(b.a, b.fw[n], gFirst + n * DAY, DAY, y, b.opts); b.fw.push(y); }
      const tk = gFirst + k * DAY;
      if (t === tk) return b.fw[k];
      rk4(b.a, b.fw[k], tk, t - tk, PART, b.opts); return PART;
    }
    /* before the first grid point: back from the anchor if t is between, else back along the grid */
    const gLast = gFirst - DAY;
    if (t >= gLast && t <= b.t0) { rk4(b.a, b.y0, b.t0, t - b.t0, PART, b.opts); return PART; }
    if (t > b.t0) { rk4(b.a, b.y0, b.t0, t - b.t0, PART, b.opts); return PART; }
    if (!b.bw.length) { const y = new Float64Array(NY); rk4(b.a, b.y0, b.t0, gLast - b.t0, y, b.opts); b.bw.push(y); }
    const k = Math.floor((gLast - t) / DAY);
    while (b.bw.length <= k) { const y = new Float64Array(NY), n = b.bw.length - 1; rk4(b.a, b.bw[n], gLast - n * DAY, -DAY, y, b.opts); b.bw.push(y); }
    const tk = gLast - k * DAY;
    if (t === tk) return b.bw[k];
    rk4(b.a, b.bw[k], tk, t - tk, PART, b.opts); return PART;
  }
  /* the classical elements of a mean j and e: inclination, node, eccentricity, argument of perigee */
  function elementsOf(y                         )                                                       {
    const jn = Math.sqrt(y[0] * y[0] + y[1] * y[1] + y[2] * y[2]), hx = y[0] / jn, hy = y[1] / jn, hz = y[2] / jn;
    const i = atan2(Math.sqrt(hx * hx + hy * hy), hz), node = mod2pi(atan2(hx, -hy));
    const nx = cos(node), ny = sin(node), mx = -hz * ny, my = hz * nx, mz = hx * ny - hy * nx;
    const e = Math.sqrt(y[3] * y[3] + y[4] * y[4] + y[5] * y[5]);
    const argp = e > 1e-12 ? mod2pi(atan2(y[3] * mx + y[4] * my + y[5] * mz, y[3] * nx + y[4] * ny)) : 0;
    return { i, node, e, argp };
  }
  /* A kept satellite's mean argument of latitude, and the mean semi-major axis whose rates make the slot's: Brouwer's
     Mdot + wdot = udot, solved for n */
  function keptA(udot        , e2        , c        , a0        )         {
    let a = a0;
    for (let k = 0; k < 6; k++) { const s = secular(a, e2, c), want = s.n * udot / (s.Mdot + s.wdot); a = Math.cbrt(GM / (want * want)); }
    return a;
  }

  /* ---- the osculating orbit: the mean one and the flattening's short-period terms ---------------------------------- */
                                                                                                                                                                                
  function osculate(am        , em        , inc        , node        , argp        , mm        , o      , out       , t        , kept         )       {
    const ci = cos(inc), si = sin(inc), c2 = ci * ci;
    const con41 = 3 * c2 - 1, x1mth2 = 1 - c2, x7thm1 = 7 * c2 - 1;
    const nm = Math.sqrt(GM / (am * am * am));
    /* Kepler's equation in its non-singular form: E + w from the mean argument of latitude */
    const axnl = em * cos(argp), aynl = em * sin(argp), u0 = mod2pi(mm + argp);
    let eo1 = u0;
    for (let k = 0; k < 12; k++) {
      const s = sin(eo1), c = cos(eo1);
      let d = (u0 - aynl * c + axnl * s - eo1) / (1 - c * axnl - s * aynl);
      if (d > 0.95) d = 0.95; else if (d < -0.95) d = -0.95;
      eo1 += d;
      if (Math.abs(d) < 1e-13) break;
    }
    const se = sin(eo1), ce = cos(eo1);
    const ecose = axnl * ce + aynl * se, esine = axnl * se - aynl * ce, el2 = axnl * axnl + aynl * aynl;
    const pl = am * (1 - el2), rl = am * (1 - ecose);
    const rdotl = Math.sqrt(GM * am) * esine / rl, rvdotl = Math.sqrt(GM * pl) / rl, betal = Math.sqrt(1 - el2);
    const tq = esine / (1 + betal);
    const sinu = am / rl * (se - aynl - axnl * tq), cosu = am / rl * (ce - axnl + aynl * tq);
    let su = atan2(sinu, cosu);
    const sin2u = 2 * cosu * sinu, cos2u = 1 - 2 * sinu * sinu;
    /* the short-period terms (first order in J2): k1 = J2 R / (2 p), k2 = J2 (R / p)^2 / 2 */
    const k1 = o.shortPeriod === false ? 0 : 0.5 * J2 * RE / pl, k2 = o.shortPeriod === false ? 0 : 0.5 * J2 * (RE / pl) * (RE / pl);
    const mrt = rl * (1 - 1.5 * k2 * betal * con41) + 0.5 * k1 * x1mth2 * cos2u * RE;
    su = su - 0.25 * k2 * x7thm1 * sin2u;
    let xnode = node + 1.5 * k2 * ci * sin2u;
    let xinc = inc + 1.5 * k2 * ci * si * cos2u;
    let mrt2 = mrt, mvt = rdotl - nm * k1 * RE * x1mth2 * sin2u;
    let rvdot = rvdotl + nm * k1 * RE * (x1mth2 * cos2u + 1.5 * con41);
    /* The Moon's and the Sun's tide twice a turn: the quadrupole tide's in-plane part, f_r = A cos 2psi, f_t = -A sin 2psi
       (psi the satellite's angle from the body's direction in its plane, A = 1.5 (GM_b / r_b^3) a sigma^2, sigma^2 the share of
       the body's direction in the plane), answered by Hill's equations for a near-circular orbit: dr = -2A / (3 n^2) cos 2psi,
       ds = 11 A / (12 n^2) sin 2psi along the track (the forced answer; the once-a-turn answer is in the mean orbit, the
       eccentricity the tide drives). Some 100 m up and down and 150 m along for the Moon at GPS's height. Its steady part
       pushes outward; a kept orbit stands that much higher to keep its rate: -F0 / (3 n^2), F0 = (GM_b / r_b^3) a (1.5 sigma^2 - 1).
         Across the track the tide f_z = 3 (GM_b / r_b^3) a (s.radial) (s.h) is once a turn, in step with the orbit: its steady
       part turns the plane (the mean orbit's), its twice-a-turn part rocks it (Gauss's equations for di/dt and dnode/dt with
       r cos u and r sin u, integrated): di = 3 k sh (sp sin 2u - sq cos 2u) / (4 n^2), dnode = -3 k sh (sp cos 2u + sq sin 2u) /
       (4 n^2 sin i), and the argument of latitude takes -cos i dnode. Some 50 m. */
    if (o.thirdBodies !== false && o.tide !== false) {
      const B = sunMoon(t), gms = [GM_SUN, GM_MOON], sn0 = sin(node), cn0 = cos(node);
      const px = cn0, py = sn0, qx = -ci * sn0, qy = ci * cn0, qz = si, hx = si * sn0, hy = -si * cn0, hz = ci, n2 = nm * nm;
      let dx = 0, dy = 0, dvx = 0, dvy = 0, di = 0, dO = 0;
      for (let b = 0; b < 2; b++) {
        const P = B[b], rr = P.r, sp = (P.x * px + P.y * py) / rr, sq = (P.x * qx + P.y * qy + P.z * qz) / rr, sh = (P.x * hx + P.y * hy + P.z * hz) / rr;
        const kap = gms[b] / (rr * rr * rr);
        const Ac = 1.5 * kap * am * ((sp * sp - sq * sq) * cos2u + 2 * sp * sq * sin2u), As = 1.5 * kap * am * ((sp * sp - sq * sq) * sin2u - 2 * sp * sq * cos2u);
        dx += -2 * Ac / (3 * n2); dy += 11 * As / (12 * n2); dvx += 4 * As / (3 * nm); dvy += 11 * Ac / (6 * nm);
        /* (the steady outward part: a kept orbit stands -F0 / (3 n^2) higher at its slot's rate; one nobody keeps, whose mean
           semi-major axis stays, stands F0 / n^2 higher and runs slower by 2 F0 / (n a), the rate its mean orbit already has) */
        const F0 = kap * am * (1.5 * (sp * sp + sq * sq) - 1);
        if (kept) dx += -F0 / (3 * n2); else { dx += F0 / n2; dvy += -2 * F0 / nm; }
        di += 3 * kap * sh * (sp * sin2u - sq * cos2u) / (4 * n2);
        if (si > 1e-6) dO += -3 * kap * sh * (sp * cos2u + sq * sin2u) / (4 * n2 * si);
      }
      /* (the along-track part moves the argument of latitude, so the radial and transverse directions turn with it and the
         frame's own -n ds in the radial velocity comes with them) */
      mrt2 += dx; su += dy / am - ci * dO; mvt += dvx; rvdot += dvy + nm * dx; xinc += di; xnode += dO;
    }
    const ss = sin(su), cs = cos(su), sn = sin(xnode), cn = cos(xnode), sI = sin(xinc), cI = cos(xinc);
    const xmx = -sn * cI, xmy = cn * cI;
    const ux = xmx * ss + cn * cs, uy = xmy * ss + sn * cs, uz = sI * ss;
    const vx = xmx * cs - cn * ss, vy = xmy * cs - sn * ss, vz = sI * cs;
    out.r[0] = mrt2 * ux; out.r[1] = mrt2 * uy; out.r[2] = mrt2 * uz;
    out.v[0] = mvt * ux + rvdot * vx; out.v[1] = mvt * uy + rvdot * vy; out.v[2] = mvt * uz + rvdot * vz;
  }
  /* J2000 to the Earth-fixed frame at t */
  function toEarth(t        , r          , v          , re          , ve          )       {
    const th = era(t), c = cos(th), s = sin(th);
    re[0] = c * r[0] + s * r[1]; re[1] = -s * r[0] + c * r[1]; re[2] = r[2];
    ve[0] = c * v[0] + s * v[1] + OMEGA_E * re[1]; ve[1] = -s * v[0] + c * v[1] - OMEGA_E * re[0]; ve[2] = v[2];
  }
  function newState()        { return { r: [0, 0, 0], v: [0, 0, 0], re: [0, 0, 0], ve: [0, 0, 0], el: { a: 0, e: 0, i: 0, node: 0, argp: 0, M: 0, u: 0 }, t: 0 }; }
  function state(b      , t        , out        )        {
    const o = out || newState();
    const y = meanAt(b, t), E = elementsOf(y);
    let a = b.a, M        ;
    if (b.keep) {
      const K = b.keep, dt = t - K.t;
      /* the slot's mean argument of latitude, made up for the plane's drift from the slot's node (two for one) */
      const off = E.node - (K.node + K.nodeDot * dt), dO = atan2(sin(off), cos(off));
      const u = K.u + K.udot * dt - 2 * dO;
      a = keptA(K.udot, E.e * E.e, cos(E.i), b.a);
      M = mod2pi(u - E.argp);
    } else {
      /* (an unkept orbit's mean argument of latitude is integrated with its orbit) */
      M = mod2pi(y[6] - E.argp);
    }
    osculate(a, E.e, E.i, E.node, E.argp, M, b.opts, o, t, !!b.keep);
    toEarth(t, o.r, o.v, o.re, o.ve);
    o.el.a = a; o.el.e = E.e; o.el.i = E.i; o.el.node = E.node; o.el.argp = E.argp; o.el.M = M; o.el.u = mod2pi(M + E.argp); o.t = t;
    return o;
  }

  /* ---- looking up ------------------------------------------------------------------------------------------------- */
  function look(S      , re          , ve           )                                                                         {
    const dx = re[0] - S.x, dy = re[1] - S.y, dz = re[2] - S.z, rg = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const lx = dx / rg, ly = dy / rg, lz = dz / rg;
    const e = lx * S.e[0] + ly * S.e[1], n = lx * S.n[0] + ly * S.n[1] + lz * S.n[2], u = lx * S.u[0] + ly * S.u[1] + lz * S.u[2];
    const el = atan2(u, Math.sqrt(e * e + n * n)), az = mod2pi(atan2(e, n));
    const rate = ve ? ve[0] * lx + ve[1] * ly + ve[2] * lz : 0;
    return { el, az, range: rg, rate, los: [lx, ly, lz] };
  }
  /* When a signal received at tRx at a place left the satellite: light time, iterated, with the Earth turning under the
     signal in flight (the receiver's frame at tRx is the Earth-fixed frame at tTx turned by OMEGA_E tau: the Sagnac
     effect, some tens of metres) */
  const TS = newState();
  function transmit(b      , S      , tRx        )                                               {
    let tau = 0.07, rg = 0;
    const re = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      state(b, tRx - tau, TS);
      const w = OMEGA_E * tau, c = cos(w), s = sin(w);
      re[0] = c * TS.re[0] + s * TS.re[1]; re[1] = -s * TS.re[0] + c * TS.re[1]; re[2] = TS.re[2];
      const dx = re[0] - S.x, dy = re[1] - S.y, dz = re[2] - S.z;
      rg = Math.sqrt(dx * dx + dy * dy + dz * dz); tau = rg / CLIGHT;
    }
    return { tTx: tRx - tau, range: rg, re };
  }

  /* ---- a check: the forces integrated directly ------------------------------------------------------------------- */
  function accel(r          , t        , o     , out          )       {
    const x = r[0], y = r[1], z = r[2], r2 = x * x + y * y + z * z, rr = Math.sqrt(r2), r3 = r2 * rr;
    out[0] = -GM * x / r3; out[1] = -GM * y / r3; out[2] = -GM * z / r3;
    const zr2 = z * z / r2, f2 = -1.5 * J2 * GM * RE * RE / (r3 * r2);
    out[0] += f2 * x * (1 - 5 * zr2); out[1] += f2 * y * (1 - 5 * zr2); out[2] += f2 * z * (3 - 5 * zr2);
    if (o.j34) {
      const r7 = r3 * r2 * r2, f3 = -2.5 * J3 * GM * RE * RE * RE / r7;
      out[0] += f3 * x * (3 * z - 7 * z * z * z / r2); out[1] += f3 * y * (3 * z - 7 * z * z * z / r2); out[2] += f3 * (6 * z * z - 7 * z * z * z * z / r2 - 0.6 * r2);
      const f4 = 15 / 8 * J4 * GM * RE * RE * RE * RE / r7, w = 1 - 14 * zr2 + 21 * zr2 * zr2;
      out[0] += f4 * x * w; out[1] += f4 * y * w; out[2] += 5 / 8 * J4 * GM * RE * RE * RE * RE / r7 * z * (15 - 70 * zr2 + 63 * zr2 * zr2);
    }
    if (o.thirdBodies) {
      const B = sunMoon(Math.round(t * 1000) / 1000), gms = [GM_SUN, GM_MOON];
      for (let b = 0; b < 2; b++) {
        const P = B[b], dx = P.x - x, dy = P.y - y, dz = P.z - z, d2 = dx * dx + dy * dy + dz * dz, d3 = d2 * Math.sqrt(d2), p3 = P.r * P.r * P.r;
        out[0] += gms[b] * (dx / d3 - P.x / p3); out[1] += gms[b] * (dy / d3 - P.y / p3); out[2] += gms[b] * (dz / d3 - P.z / p3);
      }
    }
  }
  function cowell(r0          , v0          , t0        , t1        , o     )                               {
    const h0 = o.h || 30, n = Math.max(1, Math.ceil(Math.abs(t1 - t0) / h0)), h = (t1 - t0) / n;
    let r = r0.slice(), v = v0.slice();
    const a1 = [0, 0, 0], a2 = [0, 0, 0], a3 = [0, 0, 0], a4 = [0, 0, 0];
    for (let k = 0; k < n; k++) {
      const t = t0 + k * h;
      accel(r, t, o, a1);
      const r2 = [r[0] + 0.5 * h * v[0], r[1] + 0.5 * h * v[1], r[2] + 0.5 * h * v[2]], v2 = [v[0] + 0.5 * h * a1[0], v[1] + 0.5 * h * a1[1], v[2] + 0.5 * h * a1[2]];
      accel(r2, t + 0.5 * h, o, a2);
      const r3 = [r[0] + 0.5 * h * v2[0], r[1] + 0.5 * h * v2[1], r[2] + 0.5 * h * v2[2]], v3 = [v[0] + 0.5 * h * a2[0], v[1] + 0.5 * h * a2[1], v[2] + 0.5 * h * a2[2]];
      accel(r3, t + 0.5 * h, o, a3);
      const r4 = [r[0] + h * v3[0], r[1] + h * v3[1], r[2] + h * v3[2]], v4 = [v[0] + h * a3[0], v[1] + h * a3[1], v[2] + h * a3[2]];
      accel(r4, t + h, o, a4);
      r = [0, 1, 2].map((i) => r[i] + h * (v[i] + 2 * v2[i] + 2 * v3[i] + v4[i]) / 6);
      v = [0, 1, 2].map((i) => v[i] + h * (a1[i] + 2 * a2[i] + 2 * a3[i] + a4[i]) / 6);
    }
    return { r, v };
  }

  const api = {
    GM, RE, J2, J3, J4, OMEGA_E, CLIGHT, E2, GHA0, DAY, WEEK,
    gps, gpsSec, worldOfGps, leap, era, epoch: ()         => { timeInit(); return T_EPOCH; },
    site, geodetic, body, state, newState, meanAt, elementsOf, secular, keptA, look, transmit, sunJ2000, moonJ2000, cowell, toEarth, osculate
  };
  root.CinderOrbits = api;
  const Sim = root.CinderSim; if (Sim && Sim.Simulation) Sim.Simulation.orbits = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

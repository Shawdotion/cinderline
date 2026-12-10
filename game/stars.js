/* GENERATED from src/stars.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* stars.ts (Stars 7.326): THE sky beyond the air. The stars, the planets, the Milky Way, the dust between the planets
   and the Moon as a body, each as the place it is, and how each is seen from a place on the Earth at a world time. One
   sky: the picture draws it (stars-fx.ts and the sky's own pass), the sky card plots it, the night's light is its sum
   (skylight.ts takes the floor from here), the radio's galactic noise is the same Galaxy at another wavelength, and a
   man who steers by the Pole Star is given the star that is there. Pure: every number comes from the catalogue
   (stars-data.js), the world clock (atlas-time.ts), the place, and the formulae named below. Nothing here changes a
   battle unless something asks.

     THE STARS      42,307 of them from the Hipparcos Catalogue (ESA 1997): every star to V 8.0 and every one nearer than
                    25 parsecs, each with its place at J2000.0 (ICRS), its proper motion, its parallax (so its distance,
                    and so its place in space in light years: a star here is somewhere, not a dot on a dome), its V
                    magnitude and B-V colour; the 9,096 of the Bright Star Catalogue (Hoffleit and Warren 1991) carry their
                    names (Bayer's letters, Flamsteed's numbers), spectral types and radial velocities, 200 of them their
                    proper names (the IAU's list, as recalled), 58 the navigator's.
     WHERE          A star's direction at the battle's year (its motion carried in three dimensions where its distance and
                    radial velocity are known), then four turns: precession from J2000.0 to the equator of date (IAU
                    1976: Lieske et al. 1977, as Meeus 1998 ch. 21 gives it), the Earth's turning (Greenwich mean
                    sidereal time, Meeus 12.4, on the world clock as UT), the place's own axes (east, north, up), and the
                    air's lift near the horizon (atlas-time's refraction, the sun's own). Nutation (17 seconds of arc)
                    and aberration (20) are left out: an eye resolves 60.
     THEIR LIGHT    On the sun's own scale: the sun above the air is magnitude -26.74 and 133,100 lux here (skylight.ts),
                    so a star of magnitude m lays E = 133,100 x 10^(-0.4 (m + 26.74)) lux on a face square to it: 2.7e-6
                    lux at magnitude 0. Its colour from its B-V: a temperature (Ballesteros 2012), then Planck's curve at
                    the model's three wavelengths against the sun's. Through the air by the same three depths as the
                    sun's beam (skylight.ts depths: molecules, haze, ozone), so a setting star dims and reddens as the
                    setting sun does.
     THE EYE        A point of light is seen against a background of luminance B when its light at the eye passes
                    i = C (1 + sqrt(K B))^2: Hecht's (1947) law for Knoll, Tousey and Hulburt's (1946) measures, as
                    Schaefer (1990) uses it, with the rods' constants by night (C 10^-9.8 foot-candles, K 10^-1.9, B in
                    nanolamberts) and the cones' by day (10^-8.35, 10^-5.9), whichever is the less. On this model's dark
                    country sky (2.2e-4 cd/m2) that is 6.4e-9 lux, magnitude 6.5: the faintest star a rested eye finds.
                    A lamp's threshold in light-seen.ts is ICAO's (a pilot's practical figure, a hundred times this):
                    the two are different questions and are kept apart.
     THE PLANETS    Mercury to Neptune on Standish's Keplerian elements (JPL, "Approximate positions of the planets",
                    1800-2050; as recalled, checked against JPL Horizons, the measures), the Earth among them, light's
                    travel time allowed for. Good to a minute of arc for the inner planets and to some ten for Jupiter
                    and Saturn (their long mutual swing is not in a plain ellipse). Magnitudes by the Astronomical
                    Almanac's laws (as Meeus ch. 41), Saturn's with its rings' tilt.
     THE NIGHT'S    What is left when the sun and moon are down, by direction, in S10 units (tenth-magnitude stars a
     OWN LIGHT      square degree): the Galaxy's unresolved stars (a model of the Galaxy seen from the sun's place: thin
                    and thick discs, a bar, spiral arms and a thin patchy dust layer, integrated along each line of
                    sight; its band, its bright centre in Sagittarius and its dark lane fall where they are, its single
                    clouds are the model's own, EST); the zodiacal light (sunlight on the dust between the planets:
                    60 at the ecliptic's poles, 202 a quarter-turn from the sun, rising steeply toward it, the
                    gegenschein opposite; fitted to the shape of Levasseur-Regourd and Dumont's 1980 table, as
                    recalled); the airglow (a layer near 90 km, brighter toward the horizon by van Rhijn's law, and
                    brighter at solar maximum: its zenith 90 S10 plus 150 across the sun's cycle, EST after Walker
                    1988 and Krisciunas 1997, read from the ionosphere's own sun). Their mean over the sky at the
                    war's now is 250 S10, 2.2e-4 cd/m2: the night floor skylight.ts already had, now with its shape.
     THE MOON       As a body: its place is atlas-time's (one moon); here its distance from the eye, its size, its
                    phase, its axes (Cassini's laws: its equator 1.5424 degrees to the ecliptic, its node opposite its
                    orbit's, its prime meridian facing the mean Earth), so its face is turned and tilted as it is
                    (the librations and the turn through the night come out of the geometry), the Earth's shadow on it,
                    and how much of the sun it covers (eclipses of both kinds, from the two bodies' places alone).

     CinderStars.star(i) / find(name)   one star: {i, hip, hr, name, label, v, bv, teff, sp, plx, ly, abs, ra, dec, pm, rv}
     CinderStars.unit(year)             every star's direction at that year (J2000 axes), three floats each
     CinderStars.place(i, year)         a star's place in space, light years from the sun (J2000 axes), or null
     CinderStars.frame(lat, lon, t)     the turns for a place and time: {M (J2000 to east-north-up), Q (of date to
                                        east-north-up), P (precession), lst, obs}
     CinderStars.altaz(F, v) / seenAt   a direction's height and bearing there (true, and lifted by the air)
     CinderStars.lux(m), colour(bv), threshold(B), trans(air, h, el)
     CinderStars.planets(t)             [{key, name, dir (J2000), r, delta, mag, phase, elong, diam, bv}]
     CinderStars.moonAt(lat, lon, t, h) the Moon as a body from a place; eclipse(lat, lon, t, h) the sun's covering
     CinderStars.skyAt(place, t, opts)  what stands in the sky: stars to a magnitude, the planets, the sun, the moon
     CinderStars.floor                  the night's own light: galaxy map, zodiacal, airglow, mean
     CinderStars.radioSky(lat, lon, t)  the Galaxy's radio brightness over a place against the whole sky's mean

   Every figure is marked EST where it is ours; a figure from a source names it ("as recalled" where the source was not at
   hand to check). */
(function (root     ) {
  'use strict';
  const DM = root.CinderDMath;
  if (!DM) return;
  const Sim = root.CinderSim, S = Sim ? Sim.Simulation : null;
  const AT = ()      => root.CinderAtlasTime, SL = ()      => root.CinderSkylight, IO = ()      => root.CinderIono;

  const PI = Math.PI, RAD = PI / 180, AS = RAD / 3600, MAS = AS / 1000, DAY = 86400;
  const sin = DM.sin, cos = DM.cos, atan2 = DM.atan2, sqrt = Math.sqrt;
  const asin = (x        )         => atan2(x, sqrt(Math.max(0, 1 - x * x)));
  const clamp = (v        , a        , b        )         => v < a ? a : v > b ? b : v;
  const mod = (a        , b        )         => ((a % b) + b) % b;
  const wrap180 = (a        )         => mod(a + 180, 360) - 180;
  const sq = (x        )         => x * x;
  const LY = 3.261563777;                 /* light years in a parsec */
  const KMS_PCYR = 1.0227121651e-6;       /* a km/s in parsecs a year */
  const AU = 1.495978707e11, C_LIGHT = 299792458;
  const R_MOON = 1737400, R_SUN = 695700e3, R_EARTH = 6378140;
  const EPS0 = 23.4392911 * RAD;          /* the obliquity at J2000.0 */

  const model = {
    on: true,
    mSun: -26.74,                         /* the sun's V magnitude (Allen's Astrophysical Quantities) */
    tSun: 5772,                           /* its effective temperature, K (IAU 2015) */
    floorStd: 250,                        /* the night floor skylight.ts was set to, in S10 (2.2e-4 cd/m2) */
    scatter: 0.6,                         /* of the night's light the air takes from a line of sight, the share it sends
                                             on along nearly the same line (EST: haze scatters forward) */
    casual: 2.5,                          /* a man not told where to look needs this many times the threshold (EST: a
                                             magnitude) */
    totality: 3e-5,                       /* the daylight left under the moon's shadow, of the full sun's: the corona and
                                             the sky beyond the shadow's edge (EST: a few lux, a deep twilight) */
    corona: 1.3e-6,                       /* the corona's own light, of the sun's (Allen: half a full moon's) */
    earthshine: 1e-4,                     /* the full Earth's light on the moon against the sun's there (13 lux of 133,100) */
    umbra: [1.6e-4, 5e-5, 1.2e-5],        /* sunlight bent into the Earth's shadow by its air, red (EST: a copper moon,
                                             Danjon 2 to 3) */
  };

  /* ---- the catalogue ------------------------------------------------------------------------------------------------ */
                 
                                                                                                                     
                                                                                                     
                                                                                                                    
   
  let CAT             = null;
  function bytes(b64        )             {
    if (typeof root.atob === 'function') { const s = root.atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
    const b = root.Buffer.from(b64, 'base64'), u = new Uint8Array(b.length); u.set(b); return u;
  }
  const GREEK                         = { Alp: 'α', Bet: 'β', Gam: 'γ', Del: 'δ', Eps: 'ε', Zet: 'ζ', Eta: 'η', The: 'θ', Iot: 'ι', Kap: 'κ', Lam: 'λ', Mu: 'μ', Nu: 'ν', Xi: 'ξ', Omi: 'ο', Pi: 'π', Rho: 'ρ', Sig: 'σ', Tau: 'τ', Ups: 'υ', Phi: 'φ', Chi: 'χ', Psi: 'ψ', Ome: 'ω' };
  const SUPER = ['', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
  /* the Bright Star Catalogue's ten-letter name as it is written: "α¹ Cen", "61 Cyg" */
  function labelOf(nm        )         {
    const fl = nm.slice(0, 3).trim(), by = nm.slice(3, 6).trim(), su = nm.slice(6, 7).trim(), con = nm.slice(7, 10).trim();
    if (by && GREEK[by]) return GREEK[by] + (SUPER[+su] || '') + ' ' + con;
    if (by) return by + ' ' + con;
    return fl ? fl + ' ' + con : '';
  }
  function load()             {
    if (CAT) return CAT;
    const d = root.CinderStarsData;
    if (!d) return null;
    const buf = (k        )              => bytes(d[k]).buffer               ;
    const C      = {
      n: d.n, nHead: d.nHead, source: d.source,
      ra: new Float32Array(buf('ra')), dec: new Float32Array(buf('dec')), pm: new Int16Array(buf('pm')), plx: new Uint16Array(buf('plx')),
      snr: new Uint8Array(buf('snr')), v: new Int16Array(buf('v')), bv: new Int16Array(buf('bv')), hip: new Uint32Array(buf('hip')),
      sp: new Uint8Array(buf('sp')), hr: new Uint16Array(buf('hr')), rv: new Int16Array(buf('rv')),
      names: new Map(d.names), proper: new Map(d.proper), nav: d.nav.slice(), by: new Map(),
    };
    for (const [i, nm] of C.proper) C.by.set(nm.toLowerCase(), i);
    for (const [i, nm] of C.names) { const l = labelOf(nm); if (l && !C.by.has(l.toLowerCase())) C.by.set(l.toLowerCase(), i); }
    return CAT = C;
  }
  const SPC = 'OBAFGKMWCD', LUMC = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  /* B-V for a star the catalogue gives none, from its spectral class (the main sequence's, Allen; as recalled) */
  const BV_CLASS = [-0.30, -0.17, 0.08, 0.42, 0.68, 1.05, 1.50, -0.2, 1.8, 0.0];
  function bvOf(C     , i        )         {
    const b = C.bv[i];
    if (b !== -32768) return b / 1000;
    const c = C.sp[2 * i];
    return c === 255 ? 0.65 : BV_CLASS[Math.min(9, Math.floor(c / 10))];
  }
  /* a star's temperature from its colour (Ballesteros 2012: two black bodies through the B and V filters) */
  const teff = (bv        )         => 4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62));
  function star(i        )      {
    const C = load();
    if (!C || !(i >= 0 && i < C.n)) return null;
    const plx = C.plx[i] / 50, v = C.v[i] / 1000, bv = bvOf(C, i), c = C.sp[2 * i], hr = i < C.nHead ? C.hr[i] : 0;
    const rv = i < C.nHead && C.rv[i] !== -32768 ? C.rv[i] : null, nm = C.names.get(i), bay = nm ? labelOf(nm) : '';
    const proper = C.proper.get(i) || '';
    return {
      i, hip: C.hip[i], hr, name: proper, bayer: bay, label: proper || bay || (hr ? 'HR ' + hr : 'HIP ' + C.hip[i]),
      v, bv, teff: teff(bv), sp: c === 255 ? '' : SPC[Math.floor(c / 10)] + (c % 10) + (LUMC[C.sp[2 * i + 1]] ? ' ' + LUMC[C.sp[2 * i + 1]] : ''),
      plx, snr: C.snr[i], ly: plx > 0 ? 1000 / plx * LY : null, abs: plx > 0 ? v + 5 + 5 * DM.log10(plx / 1000) : null,
      ra: C.ra[i] / RAD, dec: C.dec[i] / RAD, pm: [C.pm[2 * i] / 2, C.pm[2 * i + 1] / 2], rv, nav: C.nav.indexOf(i) >= 0,
    };
  }
  function find(q                 )      {
    const C = load();
    if (!C) return null;
    if (typeof q === 'number') return star(q);
    const s = q.trim().toLowerCase(), m = /^(hip|hr)\s*(\d+)$/.exec(s);
    if (m) {
      const n = +m[2];
      if (m[1] === 'hip') { for (let i = 0; i < C.n; i++) if (C.hip[i] === n) return star(i); return null; }
      for (let i = 0; i < C.nHead; i++) if (C.hr[i] === n) return star(i);
      return null;
    }
    const i = C.by.get(s);
    return i === undefined ? null : star(i);
  }

  /* A star's place in space at a year: where it was at J2000.0 plus its motion since, in a straight line. With a
     distance and a radial velocity the motion is the star's own three-dimensional one (so a near star's drift across
     the sky quickens as it comes); without them it is the drift across the sky alone. Parsecs, J2000 axes. */
  const P3 = [0, 0, 0];
  function carry(C     , i        , dt        , o          )         {
    const a = C.ra[i], d = C.dec[i], ca = Math.cos(a), sa = Math.sin(a), cd = Math.cos(d), sd = Math.sin(d);
    const ma = C.pm[2 * i] * 0.5 * MAS * dt, md = C.pm[2 * i + 1] * 0.5 * MAS * dt;
    const plx = C.plx[i] / 50, rv = i < C.nHead && C.rv[i] !== -32768 ? C.rv[i] : 0;
    const k = plx > 0 ? 1 + rv * KMS_PCYR * dt * plx / 1000 : 1;       /* the distance's change, as a share of it */
    o[0] = cd * ca * k - sa * ma - sd * ca * md; o[1] = cd * sa * k + ca * ma - sd * sa * md; o[2] = sd * k + cd * md;
    const r = Math.sqrt(o[0] * o[0] + o[1] * o[1] + o[2] * o[2]);
    return plx > 0 ? r * 1000 / plx : 0;                               /* parsecs, 0 where the distance is not known */
  }
  const UNITS = new Map                      ();
  function unit(year        )                      {
    const C = load();
    if (!C) return null;
    const y = Math.round(year);
    let U = UNITS.get(y);
    if (U) return U;
    U = new Float32Array(C.n * 3);
    for (let i = 0; i < C.n; i++) {
      carry(C, i, y - 2000, P3);
      const r = Math.sqrt(P3[0] * P3[0] + P3[1] * P3[1] + P3[2] * P3[2]);
      U[3 * i] = P3[0] / r; U[3 * i + 1] = P3[1] / r; U[3 * i + 2] = P3[2] / r;
    }
    if (UNITS.size > 6) UNITS.clear();
    UNITS.set(y, U);
    return U;
  }
  function place(i        , year = 2000)                  {
    const C = load();
    if (!C || !(i >= 0 && i < C.n)) return null;
    const pc = carry(C, i, year - 2000, P3);
    if (!(pc > 0)) return null;
    const r = Math.sqrt(P3[0] * P3[0] + P3[1] * P3[1] + P3[2] * P3[2]), k = pc * LY / r;
    return [P3[0] * k, P3[1] * k, P3[2] * k];
  }

  /* ---- the clock's two times ---------------------------------------------------------------------------------------- */
  /* the planets keep TT, the Earth's turning UT (the world clock's): Delta T between them is the clock's (atlas-time) */
  const deltaT = (year        )         => AT().deltaT(year);
  const jdUT = (t        )         => AT().jd(t);
  const yearOf = (t        )         => 2000 + (jdUT(t) - 2451545) / 365.25;
  const jdTT = (t        )         => jdUT(t) + deltaT(yearOf(t)) / DAY;
  const centTT = (t        )         => (jdTT(t) - 2451545) / 36525;

  /* ---- the turns ---------------------------------------------------------------------------------------------------- */
  /* precession: the matrix that takes a direction on the equator and equinox of J2000.0 to those of date (T centuries
     from J2000.0), R3(-z) R2(theta) R3(-zeta) */
  function prec(T        , o                         )      {
    const ze = (2306.2181 + (0.30188 + 0.017998 * T) * T) * T * AS, z = (2306.2181 + (1.09468 + 0.018203 * T) * T) * T * AS, th = (2004.3109 - (0.42665 + 0.041833 * T) * T) * T * AS;
    const c1 = cos(ze), s1 = sin(ze), c2 = cos(z), s2 = sin(z), c3 = cos(th), s3 = sin(th);
    o[0] = c1 * c3 * c2 - s1 * s2; o[1] = -s1 * c3 * c2 - c1 * s2; o[2] = -s3 * c2;
    o[3] = c1 * c3 * s2 + s1 * c2; o[4] = -s1 * c3 * s2 + c1 * c2; o[5] = -s3 * s2;
    o[6] = c1 * s3; o[7] = -s1 * s3; o[8] = c3;
    return o;
  }
  /* Greenwich mean sidereal time, degrees: the angle the Earth has turned against the equinox of date */
  function gmst(t        )         {
    const d = jdUT(t) - 2451545, T = d / 36525, d0 = Math.floor(d), f = d - d0;
    return mod(280.46061837 + 0.98564736629 * d0 + 360.98564736629 * f + (0.000387933 - T / 38710000) * T * T, 360);
  }
  const mul3 = (a                   , b                   , o                         )      => {
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[3 * r + c] = a[3 * r] * b[c] + a[3 * r + 1] * b[3 + c] + a[3 * r + 2] * b[6 + c];
    return o;
  };
  const app3 = (m                   , v                   , o          )           => {
    const x = v[0], y = v[1], z = v[2];
    o[0] = m[0] * x + m[1] * y + m[2] * z; o[1] = m[3] * x + m[4] * y + m[5] * z; o[2] = m[6] * x + m[7] * y + m[8] * z;
    return o;
  };
                                                                                                                                        
  /* The turns for a place and a time. Q takes a direction on the equator of date to the place's east, north and up; M
     takes one on J2000's (a star's) there, precession first. obs is the place itself from the Earth's centre on the
     equator of date (m; the Earth an ellipsoid, Meeus ch. 11), for what is near enough to be seen from a different side
     (the moon). */
  function frame(lat        , lon        , t        , h = 0)        {
    const P = prec((jdUT(t) - 2451545) / 36525, new Float64Array(9)), lst = mod(gmst(t) + lon, 360);
    const L = lst * RAD, ph = lat * RAD, cL = cos(L), sL = sin(L), cp = cos(ph), sp = sin(ph);
    const Q = new Float64Array([-sL, cL, 0, -sp * cL, -sp * sL, cp, cp * cL, cp * sL, sp]);
    const u = atan2(0.99664719 * sp, cp), rs = 0.99664719 * sin(u) + h / R_EARTH * sp, rc = cos(u) + h / R_EARTH * cp;
    return { lat, lon, t, lst, P, Q, M: mul3(Q, P, new Float64Array(9)), obs: [R_EARTH * rc * cL, R_EARTH * rc * sL, R_EARTH * rs] };
  }
  /* the air's lift of what stands el degrees up, degrees (atlas-time's, the sun's own) */
  const refract = (el        )         => { const A = AT(); return A && A.refract ? A.refract(el) : el < -1 ? 0 : 1.02 / 60 / DM.tan((el + 10.3 / (el + 5.11)) * RAD); };
  const V3 = [0, 0, 0];
  /* a direction's height and bearing at a place: the true height (el0), the height as seen (el), the bearing from north
     through east (az), all degrees; m is F.M for a J2000 direction, F.Q for one of date */
  function altaz(m                   , v                   )                                          {
    app3(m, v, V3);
    const r = Math.hypot(V3[0], V3[1], V3[2]), el0 = asin(V3[2] / r) / RAD;
    return { el: el0 + refract(el0), el0, az: mod(atan2(V3[0], V3[1]) / RAD, 360) };
  }

  /* ---- light ---------------------------------------------------------------------------------------------------------- */
  const LUMW = [0.2126, 0.7152, 0.0722];
  const eSun = ()         => { const s = SL(); return s && s.E0 ? LUMW[0] * s.E0[0] + LUMW[1] * s.E0[1] + LUMW[2] * s.E0[2] : 133100; };
  /* the light of a star of magnitude m above the air, lux */
  const lux = (m        )         => eSun() * DM.pow(10, -0.4 * (m - model.mSun));
  const magOf = (E        )         => model.mSun - 2.5 * DM.log10(E / eSun());
  /* one S10 (a tenth-magnitude star in every square degree) as a luminance, cd/m2 */
  const s10 = ()         => lux(10) / (RAD * RAD);
  /* A star's colour from its B-V, as the split of its light over the model's three wavelengths (the sun's split is
     skylight's own, so a star of the sun's kind is the sun's colour), its luminance one. */
  const C2 = 14387.77;                    /* Planck's second constant, micron kelvin */
  function colour(bv        , out           )           {
    const o = out || [0, 0, 0], s = SL(), lam = s ? s.LAM : [0.611, 0.549, 0.464], e0 = s ? s.E0 : [1.097, 0.977, 0.944], T = teff(clamp(bv, -0.4, 2.2));
    let n = 0;
    for (let k = 0; k < 3; k++) { o[k] = DM.expm1(C2 / (lam[k] * model.tSun)) / DM.expm1(C2 / (lam[k] * T)) * e0[k]; n += LUMW[k] * o[k]; }
    for (let k = 0; k < 3; k++) o[k] /= n;
    return o;
  }
  /* the air's share of a star's light let through, by colour, for an eye h metres up looking el degrees up (as seen);
     false below the horizon */
  const D3 = [0, 0, 0];
  function trans(air     , h        , el        , out          )          {
    const s = SL();
    if (!s || !s.depths(Math.max(0, h), sin(el * RAD), D3)) { out[0] = out[1] = out[2] = 0; return false; }
    for (let k = 0; k < 3; k++) out[k] = DM.exp(-(air.kR[k] * D3[0] + air.kA[k] * D3[1] + air.kO[k] * D3[2]));
    return true;
  }
  /* the least light of a point the eye finds against a background of B cd/m2, lux at the eye (Hecht 1947, as Schaefer
     1990): the rods' law and the cones', whichever asks less */
  const NL = PI * 1e5, FC = 10.764;
  function threshold(B        )         {
    const b = Math.max(0, B) * NL, rn = 1 + sqrt(1.2589e-2 * b), rd = 1 + sqrt(1.2589e-6 * b);
    return Math.min(1.5849e-10 * rn * rn, 4.4668e-9 * rd * rd) * FC;
  }
  /* the faintest magnitude that shows against B, for light that has lost the share T on the way */
  const limit = (B        , T = 1)         => magOf(threshold(B) / Math.max(1e-9, T));

  /* ---- the planets ---------------------------------------------------------------------------------------------------- */
  /* Standish's elements at J2000.0 and their change a century (mean ecliptic and equinox of J2000.0): a (AU), e, I, the
     mean longitude L, the perihelion's longitude and the node's (degrees); then the radius (km), the magnitude at 1 AU
     from sun and Earth at full phase, and the colour. The Earth's row is the Earth-Moon pair's centre of mass (the
     Earth is within 4,700 km of it: six seconds of arc in the sun's place). */
  const PLAN        = [
    ['mercury', 'Mercury', 0.38709927, 0.00000037, 0.20563593, 0.00001906, 7.00497902, -0.00594749, 252.25032350, 149472.67411175, 77.45779628, 0.16047689, 48.33076593, -0.12534081, 2439.7, -0.42, 0.93],
    ['venus', 'Venus', 0.72333566, 0.00000390, 0.00677672, -0.00004107, 3.39467605, -0.00078890, 181.97909950, 58517.81538729, 131.60246718, 0.00268329, 76.67984255, -0.27769418, 6051.8, -4.384, 0.82],
    ['earth', 'Earth', 1.00000261, 0.00000562, 0.01671123, -0.00004392, -0.00001531, -0.01294668, 100.46457166, 35999.37244981, 102.93768193, 0.32327364, 0, 0, 6378.14, -3.86, 0.2],
    ['mars', 'Mars', 1.52371034, 0.00001847, 0.09339410, 0.00007882, 1.84969142, -0.00813131, -4.55343205, 19140.30268499, -23.94362959, 0.44441088, 49.55953891, -0.29257343, 3396.2, -1.52, 1.36],
    ['jupiter', 'Jupiter', 5.20288700, -0.00011607, 0.04838624, -0.00013253, 1.30439695, -0.00183714, 34.39644051, 3034.74612775, 14.72847983, 0.21252668, 100.47390909, 0.20469106, 71492, -9.40, 0.83],
    ['saturn', 'Saturn', 9.53667594, -0.00125060, 0.05386179, -0.00050991, 2.48599187, 0.00193609, 49.95424423, 1222.49362201, 92.59887831, -0.41897216, 113.66242448, -0.28867794, 60268, -8.88, 1.04],
    ['uranus', 'Uranus', 19.18916464, -0.00196176, 0.04725744, -0.00004397, 0.77263783, -0.00242939, 313.23810451, 428.48202785, 170.95427630, 0.40805281, 74.01692503, 0.04240589, 25559, -7.19, 0.56],
    ['neptune', 'Neptune', 30.06992276, 0.00026291, 0.00859048, 0.00005105, 1.77004347, 0.00035372, -55.12002969, 218.45945325, 44.96476227, -0.32241464, 131.78422574, -0.00508664, 24764, -6.87, 0.41],
  ];
  /* a planet's place from the sun on the ecliptic of J2000.0 (AU) at T centuries (TT) from J2000.0: Kepler's equation
     by Newton's steps, then the ellipse turned into its plane */
  function helio(k        , T        , o          )           {
    const p = PLAN[k], a = p[2] + p[3] * T, e = p[4] + p[5] * T, I = (p[6] + p[7] * T) * RAD, L = p[8] + p[9] * T, w = p[10] + p[11] * T, O = p[12] + p[13] * T;
    const Mr = wrap180(L - w) * RAD, om = (w - O) * RAD, Om = O * RAD;
    let E = Mr + e * sin(Mr) * (1 + e * cos(Mr));
    for (let i = 0; i < 6; i++) E -= (E - e * sin(E) - Mr) / (1 - e * cos(E));
    const xp = a * (cos(E) - e), yp = a * sqrt(1 - e * e) * sin(E);
    const co = cos(om), so = sin(om), cO = cos(Om), sO = sin(Om), cI = cos(I), sI = sin(I);
    o[0] = (co * cO - so * sO * cI) * xp + (-so * cO - co * sO * cI) * yp;
    o[1] = (co * sO + so * cO * cI) * xp + (-so * sO + co * cO * cI) * yp;
    o[2] = so * sI * xp + co * sI * yp;
    return o;
  }
  const CE = Math.cos(EPS0), SE = Math.sin(EPS0);
  /* ecliptic of J2000.0 to its equator, and back */
  const ecl2eq = (v          , o          )           => { const y = v[1], z = v[2]; o[0] = v[0]; o[1] = y * CE - z * SE; o[2] = y * SE + z * CE; return o; };
  const eq2ecl = (v                   , o          )           => { const y = v[1], z = v[2]; o[0] = v[0]; o[1] = y * CE + z * SE; o[2] = -y * SE + z * CE; return o; };
  let PCACHE      = null;
  /* The planets and the sun from the Earth's centre at a world time: each one's direction (J2000 equator, where the
     light now arriving left it), its distances from the sun (r) and from us (delta), AU, its phase angle and elongation
     from the sun (degrees), its magnitude, its width (seconds of arc) and colour. The sun is first. */
  function planets(t        )        {
    if (PCACHE && PCACHE.t === t) return PCACHE.rows;
    const T = centTT(t), E = helio(2, T, [0, 0, 0]), R = Math.hypot(E[0], E[1], E[2]), rows        = [];
    const sd = ecl2eq([-E[0], -E[1], -E[2]], [0, 0, 0]);
    rows.push({ key: 'sun', name: 'Sun', dir: [sd[0] / R, sd[1] / R, sd[2] / R], r: 0, delta: R, mag: model.mSun, phase: 0, elong: 0, diam: 2 * asin(R_SUN / (R * AU)) / AS, bv: 0.65, lonEcl: mod(atan2(-E[1], -E[0]) / RAD, 360) });
    const h = [0, 0, 0], g = [0, 0, 0];
    for (let k = 0; k < PLAN.length; k++) {
      if (k === 2) continue;
      const p = PLAN[k];
      let delta = 0, r = 0;
      for (let it = 0, tau = 0; it < 2; it++) {
        helio(k, T - tau / (36525 * DAY), h);
        g[0] = h[0] - E[0]; g[1] = h[1] - E[1]; g[2] = h[2] - E[2];
        delta = Math.hypot(g[0], g[1], g[2]); r = Math.hypot(h[0], h[1], h[2]); tau = delta * AU / C_LIGHT;
      }
      const i = DM.acos(clamp((r * r + delta * delta - R * R) / (2 * r * delta), -1, 1)) / RAD;
      const elong = DM.acos(clamp((R * R + delta * delta - r * r) / (2 * R * delta), -1, 1)) / RAD;
      let mag = p[15] + 5 * DM.log10(r * delta);
      if (k === 0) mag += 0.0380 * i - 0.000273 * i * i + 0.000002 * i * i * i;
      /* Venus by Mallama and Hilton (2018; as recalled, and within 0.01 of Horizons at the measures' three dates): the
         Almanac's older law is 0.2 too faint when it is a thin crescent */
      else if (k === 1) mag += i <= 163.7 ? i * (-1.044e-3 + i * (3.687e-4 + i * (-2.814e-6 + i * 8.938e-9))) : 240.44228 - 2.81914 * i + 8.39034e-3 * i * i;
      else if (k === 3) mag += 0.016 * i;
      else if (k === 4) mag += 0.005 * i;
      let ring = 0;
      if (k === 5) {
        /* Saturn's rings: tilted 28 degrees to its orbit, they open and close to us twice in its 29 years and carry up
           to a magnitude of its light (Meeus ch. 45: the rings' plane on the ecliptic of date) */
        const lam = atan2(g[1], g[0]) / RAD + 1.397 * T, bet = asin(g[2] / delta), ir = (28.075216 - 0.012998 * T) * RAD, Or = 169.508470 + 1.394681 * T;
        const sB = sin(ir) * cos(bet) * sin((lam - Or) * RAD) - cos(ir) * sin(bet);
        ring = asin(sB) / RAD; mag += -2.60 * Math.abs(sB) + 1.25 * sB * sB;
      }
      const d = ecl2eq(g, [0, 0, 0]);
      rows.push({ key: p[0], name: p[1], dir: [d[0] / delta, d[1] / delta, d[2] / delta], r, delta, mag, phase: i, elong, diam: 2 * asin(p[14] * 1000 / (delta * AU)) / AS, bv: p[16], ring });
    }
    PCACHE = { t, rows };
    return rows;
  }

  /* ---- the Galaxy ------------------------------------------------------------------------------------------------------ */
  /* J2000 equator to galactic axes (x to the centre, z to the north galactic pole; ESA 1997, the Hipparcos Catalogue,
     vol. 1) */
  const EQ2GAL = [-0.0548755604, -0.8734370902, -0.4838350155, 0.4941094279, -0.4448296300, 0.7469822445, -0.8676661490, -0.1980763734, 0.4559837762];
  /* The Galaxy as a place (kiloparsecs; EST throughout, set by the measures named): the sun 8.2 from the centre and 20 pc
     above the plane; a thin disc of stars 2.6 long and 0.3 thick and a thick one (a ninth of it, 3.6 and 0.9: Juric et
     al. 2008); the young stars, bright and few, in a layer 90 pc thick that follows the arms (most of the plane's light,
     little of the poles'); the bar (Dwek et al. 1995's shape, 1.58 x 0.62 x 0.43, its near end 27 degrees to our side); four
     spiral arms pitched 12.5 degrees with the sun between two of them; and the dust, a layer 90 pc thick that thickens
     inward and in the arms and is clumped (its patches make the lane's ragged edges), 0.8 magnitudes a kiloparsec here. */
  const GAL = { R0: 8.2, z0: 0.02, hR: 2.6, hz: 0.3, thick: 0.12, hRt: 3.6, hzt: 0.9, bar: 16, barX: 1.58, barY: 0.62, barZ: 0.43, barAng: 27,
    young: 0.6, hzy: 0.09, armYoung: 2.5, arms: 4, pitch: 12.5, armStar: 0.35, armDust: 1.5, sunPhase: 0.42, k0: 0.8, hRd: 4.0, hzd: 0.09, patch: 2.0, cell: 0.14,
    pole: 24 /* S10 at the galactic poles: the starlight too faint for the catalogue (after Pioneer 10's counts, as recalled) */ };
  function hash3(x        , y        , z        )         {
    let h = Math.imul(x | 0, 0x2c1b3c6d) ^ Math.imul(y | 0, 0x297a2d39) ^ Math.imul(z | 0, 0x1b56c4e9) ^ 0x51ed270b;
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d); h = Math.imul(h ^ (h >>> 15), 0x846ca68b); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  function noise3(x        , y        , z        )         {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), fx = x - xi, fy = y - yi, fz = z - zi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
    const l = (a        , b        , k        )         => a + (b - a) * k;
    return l(l(l(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), u), l(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), u), v),
      l(l(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), u), l(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), u), v), w);
  }
  const TANP = Math.tan(GAL.pitch * RAD), CBAR = Math.cos(GAL.barAng * RAD), SBAR = Math.sin(GAL.barAng * RAD);
  /* the starlight a unit of path gives, and the dust's dimming a unit of path (magnitudes), at a place in the Galaxy
     (x toward the sun's side being negative: the sun is at (-R0, 0, z0)) */
  const GD = [0, 0];
  function galaxyAt(X        , Y        , Z        )           {
    const R = Math.hypot(X, Y), az = Math.abs(Z);
    const ph = GAL.arms * (Math.log(Math.max(R, 0.1) / GAL.R0) / TANP - (Math.atan2(Y, X) - PI)) + 2 * PI * GAL.sunPhase;
    const armK = clamp((R - 2.5) / 1.5, 0, 1) * clamp((15 - R) / 3, 0, 1), c = 0.5 + 0.5 * Math.cos(ph), arm = armK * c * c * c;
    const xb = -X * CBAR + Y * SBAR, yb = X * SBAR + Y * CBAR;
    const rs = Math.sqrt(Math.sqrt(sq(sq(xb / GAL.barX) + sq(yb / GAL.barY)) + sq(sq(Z / GAL.barZ))));
    GD[0] = (Math.exp(-(R - GAL.R0) / GAL.hR - az / GAL.hz) + GAL.thick * Math.exp(-(R - GAL.R0) / GAL.hRt - az / GAL.hzt)) * (1 + GAL.armStar * arm) +
      GAL.young * Math.exp(-(R - GAL.R0) / GAL.hR - az / GAL.hzy) * (1 + GAL.armYoung * arm) + GAL.bar * Math.exp(-0.5 * rs * rs);
    let k = 0;
    if (az < 0.8) {
      k = GAL.k0 * Math.exp(-(R - GAL.R0) / GAL.hRd - az / GAL.hzd) * (1 + GAL.armDust * arm);
      if (k > 0.01) {
        const q = 1 / GAL.cell, f = noise3(X * q, Y * q, Z * q * 2.5) + 0.5 * noise3(X * q * 2.1 + 7, Y * q * 2.1 + 3, Z * q * 5.2) + 0.25 * noise3(X * q * 4.3 + 1, Y * q * 4.3 + 9, Z * q * 10.7);
        k *= Math.exp(GAL.patch * (f / 0.875 - 1) - 0.2);
      }
    }
    GD[1] = k;
    return GD;
  }
  /* the unresolved starlight along a line of sight from the sun (galactic axes), in the model's own units: each stretch
     of path adds its stars' light, dimmed by the dust between it and us */
  function galaxyLine(ux        , uy        , uz        )         {
    let I = 0, tau = 0, s = 0, ds = 0.015;
    for (let k = 0; k < 96; k++, ds *= 1.055) {
      const sm = s + ds / 2, X = -GAL.R0 + sm * ux, Y = sm * uy, Z = GAL.z0 + sm * uz;
      if (Math.abs(Z) > 5 || X * X + Y * Y > 480) break;
      const g = galaxyAt(X, Y, Z), half = 0.4605 * g[1] * ds;
      tau += half; I += g[0] * Math.exp(-tau) * ds; tau += half; s += ds;
    }
    return I;
  }
                                                                                          
  let GMAP                = null;
  /* The Galaxy's unresolved starlight over the whole sky, S10, as a map on J2000's equator (right ascension across,
     declination up from the south pole): made once, when a night first wants it. */
  function galaxyMap()         {
    if (GMAP) return GMAP;
    const W = 256, H = 128, data = new Float32Array(W * H);
    let pole = 0, nPole = 0;
    for (let j = 0; j < H; j++) {
      const de = ((j + 0.5) / H - 0.5) * PI, cd = Math.cos(de), sd = Math.sin(de);
      for (let i = 0; i < W; i++) {
        const ra = (i + 0.5) / W * 2 * PI, x = cd * Math.cos(ra), y = cd * Math.sin(ra);
        const gx = EQ2GAL[0] * x + EQ2GAL[1] * y + EQ2GAL[2] * sd, gy = EQ2GAL[3] * x + EQ2GAL[4] * y + EQ2GAL[5] * sd, gz = EQ2GAL[6] * x + EQ2GAL[7] * y + EQ2GAL[8] * sd;
        const v = galaxyLine(gx, gy, gz);
        data[j * W + i] = v;
        if (Math.abs(gz) > 0.985) { pole += v; nPole++; }
      }
    }
    const k = GAL.pole / (pole / nPole);
    let max = 0, mean = 0, wsum = 0;
    for (let j = 0; j < H; j++) {
      const w = Math.cos(((j + 0.5) / H - 0.5) * PI);
      for (let i = 0; i < W; i++) { const v = data[j * W + i] *= k; if (v > max) max = v; mean += v * w; wsum += w; }
    }
    return GMAP = { W, H, data, max, mean: mean / wsum };
  }
  /* the map read at a J2000 direction (between its points) */
  function galaxyDir(x        , y        , z        )         {
    const G = galaxyMap(), u = mod(Math.atan2(y, x) / (2 * PI), 1) * G.W - 0.5, v = clamp((Math.asin(clamp(z, -1, 1)) / PI + 0.5) * G.H - 0.5, 0, G.H - 1);
    const i0 = Math.floor(u), j0 = Math.min(G.H - 2, Math.floor(v)), fu = u - i0, fv = v - j0, a = mod(i0, G.W), b = mod(i0 + 1, G.W);
    return (G.data[j0 * G.W + a] * (1 - fu) + G.data[j0 * G.W + b] * fu) * (1 - fv) + (G.data[(j0 + 1) * G.W + a] * (1 - fu) + G.data[(j0 + 1) * G.W + b] * fu) * fv;
  }

  /* ---- the dust between the planets, and the air's own glow ---------------------------------------------------------- */
  /* The zodiacal light, S10, at dl degrees of ecliptic longitude from the sun and be degrees of ecliptic latitude. By
     how far the direction stands from the sun, e (its true angle, not its longitude alone: straight over the sun at
     60 degrees of latitude is 60 degrees from it): along the ecliptic q90 (90 / e)^slope inside 90 degrees, falling to
     its least near 135 and rising again to the gegenschein opposite the sun. Off the ecliptic it falls with latitude
     to a floor: the pole's 60 from 90 degrees outward, and inside that a growing share of the ecliptic's own light at
     that distance (0.3 at 90, 0.6 at 30), the dust near the sun being a thick cloud and not a sheet. (EST: the law is
     fitted by eye to Leinert et al.'s 1998 table as recalled.) */
  const ZOD = { pole: 60, q90: 202, slope: 2.3, min: 140, geg: 40, gegW: 20, w0: 12, w1: 0.18, rise: 0.3 };
  function zodiacal(dl        , be        )         {
    const b = Math.abs(be), e = Math.max(5, Math.acos(clamp(Math.cos(dl * RAD) * Math.cos(b * RAD), -1, 1)) / RAD);
    const z0 = e <= 90 ? ZOD.q90 * Math.pow(90 / e, ZOD.slope) : e <= 135 ? ZOD.min + (ZOD.q90 - ZOD.min) * sq((135 - e) / 45) : ZOD.min + ZOD.geg * Math.exp(-sq((180 - e) / ZOD.gegW));
    const fl = e >= 90 ? ZOD.pole : z0 * (ZOD.pole / ZOD.q90 + ZOD.rise * (90 - e) / 60);
    return fl + (z0 - fl) * Math.exp(-b / (ZOD.w0 + ZOD.w1 * e));
  }
  /* the airglow: its zenith brightness (S10) for the sun's 10.7 cm flux, and van Rhijn's gain for a thin layer hL up
     seen el degrees above the horizon (the line of sight runs through more of it lower down: 6 times at the horizon) */
  const AG = { quiet: 90, cycle: 150, f0: 70, span: 140, h: 90e3 };
  const airglow0 = (f107        )         => AG.quiet + AG.cycle * clamp((f107 - AG.f0) / AG.span, 0, 1.3);
  const vanRhijn = (el        )         => { const k = R_EARTH / (R_EARTH + AG.h), c = Math.cos(Math.max(0, el) * RAD); return 1 / Math.sqrt(1 - k * k * c * c); };
  const f107At = (t        )         => { const I = IO(); return I && I.sun ? I.sun(t).f107 : 110; };

  /* The night's own light at a place and time, taken together: what the picture's sky pass needs to draw it by
     direction (the sun's ecliptic longitude, the airglow's zenith, the map), and its mean over the sky as it is seen
     through the air (S10), which is what the night floor of the light model is. The mean is taken over 160 directions
     spread evenly over the sky's dome, each weighted as it lights level ground. */
  const FL = new Map             ();
  function floorAt(lat        , lon        , t        , air      , h = 0)      {
    const key = lat.toFixed(2) + '|' + lon.toFixed(2) + '|' + Math.floor(t / 600) + '|' + (air ? air.key : '') + '|' + Math.round(h / 50);
    let R = FL.get(key);
    if (R) return R;
    const F = frame(lat, lon, t, h), sunLon = planets(t)[0].lonEcl, ag = airglow0(f107At(t)), A = air || (SL() ? SL().air({ visKm: 30 }) : null);
    const Mt = F.M, v = [0, 0, 0], e = [0, 0, 0], T3 = [1, 1, 1], N = 160;
    let sum = 0, wsum = 0, raw = 0;
    for (let k = 0; k < N; k++) {
      const u = (k + 0.5) / N, el = asin(u) / RAD, az = k * 2.399963229728653, ce = sqrt(1 - u * u), E = ce * Math.sin(az), Nn = ce * Math.cos(az);
      /* east-north-up back to J2000: the turn's transpose */
      v[0] = Mt[0] * E + Mt[3] * Nn + Mt[6] * u; v[1] = Mt[1] * E + Mt[4] * Nn + Mt[7] * u; v[2] = Mt[2] * E + Mt[5] * Nn + Mt[8] * u;
      eq2ecl(v, e);
      const g = galaxyDir(v[0], v[1], v[2]), z = zodiacal(Math.atan2(e[1], e[0]) / RAD - sunLon, Math.asin(clamp(e[2], -1, 1)) / RAD), a = ag * vanRhijn(el);
      if (A) trans(A, h, el, T3);
      /* what the air takes from a line of sight it gives back in part, scattered on along nearly the same line */
      sum += (g + z + a) * (T3[1] + model.scatter * (1 - T3[1])) * u; wsum += u; raw += g + z + a;
    }
    R = { sunLon, airglow: ag, mean: sum / wsum, raw: raw / N, share: sum / wsum / model.floorStd, f107: f107At(t) };
    if (FL.size > 24) FL.clear();
    FL.set(key, R);
    return R;
  }

  /* ---- the Galaxy heard ------------------------------------------------------------------------------------------------ */
  /* The Galaxy's radio brightness by direction, as a temperature at 408 MHz (K; EST after the shape of Haslam et al.
     1982's survey, as recalled: 12 K at the poles, some 20 over the middle latitudes, 50 along the plane away from the
     centre, hundreds toward it), the electrons' synchrotron glow: a thicker disc than the stars' and no dust in its
     way. The whole sky's mean of this shape is what ITU-R P.372's galactic noise is the median of. */
  function radio408(l        , b        )         {
    const ab = Math.abs(b), ll = wrap180(l);
    return 12 + 22 * Math.exp(-ab / 22) + (20 + 230 * Math.exp(-sq(ll / 35))) * Math.exp(-ab / 4.5) + 420 * Math.exp(-(sq(ll / 2.5) + sq(b / 1.5)));
  }
  let R408_MEAN = 0;
  const RS = new Map             ();
  /* The Galaxy over a place: the mean radio brightness of the sky above the horizon against the whole sky's, as a ratio
     and in decibels. A receiver whose noise is the Galaxy's (a quiet site between 10 and 200 MHz) hears this rise and
     fall once a sidereal day, four minutes earlier each night: how Jansky found the Galaxy in 1932. Deterministic (the
     kit's functions), since a receiver's reading turns on it. */
  function radioSky(lat        , lon        , t        )                                                  {
    const key = lat.toFixed(1) + '|' + lon.toFixed(1) + '|' + Math.floor(t / 600);
    let R = RS.get(key);
    if (R) return R;
    const gal = (x        , y        , z        )         => {
      const gx = EQ2GAL[0] * x + EQ2GAL[1] * y + EQ2GAL[2] * z, gy = EQ2GAL[3] * x + EQ2GAL[4] * y + EQ2GAL[5] * z, gz = EQ2GAL[6] * x + EQ2GAL[7] * y + EQ2GAL[8] * z;
      return radio408(atan2(gy, gx) / RAD, asin(clamp(gz, -1, 1)) / RAD);
    };
    const N = 96;
    if (!R408_MEAN) { let s = 0; for (let k = 0; k < 400; k++) { const z = 1 - 2 * (k + 0.5) / 400, c = sqrt(1 - z * z), a = k * 2.399963229728653; s += gal(c * cos(a), c * sin(a), z); } R408_MEAN = s / 400; }
    const F = frame(lat, lon, Math.floor(t / 600) * 600), Mt = F.M;
    let s = 0;
    for (let k = 0; k < N; k++) {
      const u = (k + 0.5) / N, c = sqrt(1 - u * u), a = k * 2.399963229728653, E = c * sin(a), Nn = c * cos(a);
      s += gal(Mt[0] * E + Mt[3] * Nn + Mt[6] * u, Mt[1] * E + Mt[4] * Nn + Mt[7] * u, Mt[2] * E + Mt[5] * Nn + Mt[8] * u);
    }
    const ratio = s / N / R408_MEAN;
    R = { ratio, dB: 10 * DM.log10(ratio), centreEl: altaz(F.M, [EQ2GAL[0], EQ2GAL[1], EQ2GAL[2]]).el0 };
    if (RS.size > 64) RS.clear();
    RS.set(key, R);
    return R;
  }

  /* ---- the sun and the moon as bodies ---------------------------------------------------------------------------------- */
  /* a place on the ecliptic of date (longitude and latitude in degrees, distance in metres) as a vector on the equator
     of date */
  function eclVec(lon        , lat        , r        , eps        , o          )           {
    const cb = cos(lat * RAD), sb = sin(lat * RAD), cl = cos(lon * RAD), sl = sin(lon * RAD), ce = cos(eps * RAD), se = sin(eps * RAD);
    o[0] = r * cb * cl; o[1] = r * (cb * sl * ce - sb * se); o[2] = r * (cb * sl * se + sb * ce);
    return o;
  }
  /* the area two discs share, of radii a and b whose centres are d apart */
  function overlap(a        , b        , d        )         {
    if (d >= a + b) return 0;
    if (d <= Math.abs(a - b)) { const m = Math.min(a, b); return PI * m * m; }
    const x = clamp((d * d + a * a - b * b) / (2 * d * a), -1, 1), y = clamp((d * d + b * b - a * a) / (2 * d * b), -1, 1);
    return a * a * Math.acos(x) + b * b * Math.acos(y) - 0.5 * Math.sqrt(Math.max(0, (-d + a + b) * (d + a - b) * (d - a + b) * (d + a + b)));
  }
  const unit3 = (v          )           => { const r = Math.hypot(v[0], v[1], v[2]) || 1; v[0] /= r; v[1] /= r; v[2] /= r; return v; };
  const dot3 = (a                   , b                   )         => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  let MCACHE      = null;
  /* The Moon as a body, seen from a place (h metres above the sea): where it stands (its true height, its height as
     seen, its bearing), how far it is from the eye and so how wide (rad: its half-width in radians), its phase (alpha,
     the angle sun-moon-eye; illum, the lit share of its disc), the directions of the moon, the sun and the Earth's
     shadow as east-north-up unit vectors, its own axes there (x to the mean Earth, z its north pole: its face's
     picture is laid on these), the middle of its face as we see it (lib: the librations, degrees), the Earth's shadow
     on it (shade: the share of sunlight its disc still has, with what the Earth's air bends into the shadow; lit: the
     same without it, nought when the moon is whole in the umbra; the umbra's and penumbra's half-widths), and how
     much of the sun it covers (ecl). */
  function moonAt(lat        , lon        , t        , h = 0)      {
    if (MCACHE && MCACHE.t === t && MCACHE.lat === lat && MCACHE.lon === lon && MCACHE.h === h) return MCACHE;
    const A = AT(), F = frame(lat, lon, t, h), me = A.moonEcl(t), sg0 = A.sunEcl(t);
    /* the sun where it is seen: its light left it 8.3 minutes ago, in which the Earth has moved on 20.5 seconds of arc
       (the moon's series has its own 0.7 already) */
    const se = { lon: sg0.lon - 0.00569, lat: sg0.lat || 0, r: sg0.r, eps: sg0.eps };
    const mg = eclVec(me.lon, me.lat, me.r, me.eps, [0, 0, 0]), sg = eclVec(se.lon, se.lat, se.r, se.eps, [0, 0, 0]);
    const mt = [mg[0] - F.obs[0], mg[1] - F.obs[1], mg[2] - F.obs[2]], st = [sg[0] - F.obs[0], sg[1] - F.obs[1], sg[2] - F.obs[2]];
    const dist = Math.hypot(mt[0], mt[1], mt[2]), dSun = Math.hypot(st[0], st[1], st[2]), dGeo = Math.hypot(mg[0], mg[1], mg[2]);
    const am = altaz(F.Q, mt), as = altaz(F.Q, st), rad = asin(R_MOON / dist), radSun = asin(R_SUN / dSun);
    /* the phase: from the moon, the angle between the sun and the eye */
    const toSun = unit3([sg[0] - mg[0], sg[1] - mg[1], sg[2] - mg[2]]), toEye = unit3([-mt[0], -mt[1], -mt[2]]);
    const alpha = DM.acos(clamp(dot3(toSun, toEye), -1, 1)) / RAD;
    /* its axes (Cassini's laws), on the ecliptic of date and then the equator's */
    const core = A.moonCore ? A.moonCore(t) : null, Om = core && core.Om != null ? core.Om : 125.0445479 - 1934.1362891 * centTT(t), Fa = core ? core.F : 93.272 + 13.22935 * (jdUT(t) - 2451545);
    const I = 1.54242 * RAD, N = (Om + 180) * RAD, W = Fa * RAD, eps = me.eps;
    const pole = [-sin(I) * sin(Om * RAD), sin(I) * cos(Om * RAD), cos(I)], nd = [cos(N), sin(N), 0];
    const md = [pole[1] * nd[2] - pole[2] * nd[1], pole[2] * nd[0] - pole[0] * nd[2], pole[0] * nd[1] - pole[1] * nd[0]];
    const xe = [nd[0] * cos(W) + md[0] * sin(W), nd[1] * cos(W) + md[1] * sin(W), nd[2] * cos(W) + md[2] * sin(W)];
    const ye = [pole[1] * xe[2] - pole[2] * xe[1], pole[2] * xe[0] - pole[0] * xe[2], pole[0] * xe[1] - pole[1] * xe[0]];
    const ce = cos(eps * RAD), sE = sin(eps * RAD), toEq = (v          )           => [v[0], v[1] * ce - v[2] * sE, v[1] * sE + v[2] * ce];
    const X = toEq(xe), Y = toEq(ye), Z = toEq(pole);
    const lib = { lon: atan2(dot3(toEye, Y), dot3(toEye, X)) / RAD, lat: asin(clamp(dot3(toEye, Z), -1, 1)) / RAD };
    const subSun = { lon: atan2(dot3(toSun, Y), dot3(toSun, X)) / RAD, lat: asin(clamp(dot3(toSun, Z), -1, 1)) / RAD };
    const enu = (v          )           => unit3(app3(F.Q, v, [0, 0, 0]));
    /* the Earth's shadow where the moon is: its axis runs from the sun through the Earth's centre */
    const sHat = unit3([sg[0], sg[1], sg[2]]), ax = [-sHat[0] * dGeo - F.obs[0], -sHat[1] * dGeo - F.obs[1], -sHat[2] * dGeo - F.obs[2]];
    const pim = asin(R_EARTH / dGeo), ss = asin(R_SUN / se.r), re = 1.02 * (0.99834 * pim + 8.794 * AS);   /* the Earth's half-width from the moon, its air a fiftieth more */
    const sepShade = DM.acos(clamp(-dot3(unit3([mg[0], mg[1], mg[2]]), sHat), -1, 1)), rGeo = asin(R_MOON / dGeo);
    let shade = 1, lit = 1;
    if (sepShade < re + ss + rGeo) {
      /* the sunlight left over the moon's disc: at each of 48 points on it, the share of the sun the Earth leaves */
      let sum = 0;
      for (let k = 0; k < 48; k++) { const q = sqrt((k + 0.5) / 48) * rGeo, a = k * 2.399963229728653, x = sepShade + q * Math.cos(a), y = q * Math.sin(a); sum += 1 - overlap(ss, re, Math.hypot(x, y)) / (PI * ss * ss); }
      lit = sum / 48; shade = Math.max(lit, model.umbra[1] / 0.3);
    }
    /* the sun's covering */
    const sep = DM.acos(clamp(dot3(unit3(mt.slice()), unit3(st.slice())), -1, 1)), cov = overlap(radSun, rad, sep) / (PI * radSun * radSun);
    const kind = cov <= 0 ? 'none' : sep < Math.abs(rad - radSun) ? (rad >= radSun ? 'total' : 'annular') : 'partial';
    /* (light: the daylight's share left, the sky's from beyond the shadow in it; direct: what still comes from the
       sun's own place, the uncovered part of its disc and the corona) */
    const ecl = { sep: sep / RAD, cover: cov, mag: clamp((radSun + rad - sep) / (2 * radSun), 0, rad / radSun), kind, light: Math.max(1 - cov, model.totality), direct: Math.max(1 - cov, 0) + model.corona };
    return MCACHE = {
      t, lat, lon, h, el: am.el, el0: am.el0, az: am.az, dist, rad, alpha, illum: (1 + DM.cos(alpha * RAD)) / 2, gain: sq(384400e3 / dist),
      waxing: mod(me.lon - se.lon, 360) < 180, dir: enu(mt), sunDir: enu(st), toSun: enu(toSun), axes: { x: enu(X), y: enu(Y), z: enu(Z) }, lib, subSun,
      shade, lit, shadeDir: enu(ax), umbra: re - ss, penumbra: re + ss, sun: { el: as.el, el0: as.el0, az: as.az, rad: radSun, dist: dSun }, ecl,
    };
  }
  /* how much of the sun the moon covers at a place: {sep, cover, mag, kind, light} (light: the daylight's share left) */
  const eclipse = (lat        , lon        , t        , h = 0)      => moonAt(lat, lon, t, h).ecl;
  /* The share of the Sun's disc the Moon leaves uncovered at a place (1 at every ordinary hour): what the Sun's light
     drives through an eclipse, the ionosphere's layers first (ionosphere.ts). It is asked for every place and half
     hour the layers are worked at, so most asks are turned away at once: an eclipse is somewhere on the Earth only
     while the Moon, seen from the Earth's centre, stands within its own parallax and the two half-widths of the Sun
     (1.6 degrees at most; 1.75 here, for the ten minutes one answer is kept). Kept by the twentieth of a degree and
     the twenty seconds. */
  const ECA = new Map                 (), ECS = new Map                ();
  function eclipseAbout(t        )          {
    const k = Math.floor(t / 600);
    let v = ECA.get(k);
    if (v === undefined) {
      const A = AT(), tm = (k + 0.5) * 600, me = A.moonEcl(tm), se = A.sunEcl(tm);
      v = Math.hypot(wrap180(me.lon - se.lon) * cos(me.lat * RAD), me.lat - (se.lat || 0)) < 1.75;
      if (ECA.size > 6000) ECA.clear();
      ECA.set(k, v);
    }
    return v;
  }
  function sunShare(lat        , lon        , t        )         {
    if (!eclipseAbout(t)) return 1;
    const la = Math.round(lat * 20) / 20, lo = Math.round(lon * 20) / 20, tt = Math.round(t / 20) * 20, key = la + '|' + lo + '|' + tt;
    let v = ECS.get(key);
    if (v === undefined) {
      /* (the drawing's own Moon keeps its place in the one-entry cache) */
      const keep = MCACHE;
      v = 1 - moonAt(la, lo, tt).ecl.cover;
      MCACHE = keep;
      if (ECS.size > 4000) ECS.clear();
      ECS.set(key, v          );
    }
    return v          ;
  }

  /* ---- what stands in the sky ------------------------------------------------------------------------------------------ */
  /* The sky from a place (lat, lon, h) at a world time: the stars to opts.mag (4.5) above the horizon, each with its
     height as seen, bearing, magnitude and name, the planets, the sun and the moon; opts.air and opts.B (the sky's
     luminance, cd/m2: a dark sky if not given) say which of them an eye finds (seen); opts.glow(el, az), cd/m2, is
     added to that sky by direction (the lamps' glow: sky-glow.ts lumAt). limit is the faintest magnitude found
     overhead, and limitAt(el, az) anywhere else. */
  function skyAt(pl     , t        , opts      )      {
    const o = opts || {}, C = load(), F = frame(pl.lat, pl.lon, t, pl.h || 0), U = unit(yearOf(t)), lim = o.mag != null ? o.mag : 4.5;
    const air = o.air || (SL() ? SL().air({ visKm: 30 }) : null), B = o.B != null ? o.B : model.floorStd * s10(), need = threshold(B) * (o.casual ? model.casual : 1);
    const T3 = [1, 1, 1], v = [0, 0, 0], stars        = [];
    const glow = typeof o.glow === 'function' ? o.glow : null, cas = o.casual ? model.casual : 1;
    const see = (el        , mag        , az        )          => { if (el <= 0) return false; if (air) trans(air, pl.h || 0, el, T3); return lux(mag) * T3[1] >= (glow ? threshold(B + Math.max(0, +glow(el, az) || 0)) * cas : need); };
    /* the faintest magnitude that eye finds el degrees up on the bearing az, what the air takes on the way counted
       (bare: as it would be without the glow) */
    const limitAt = (el        , az        , bare          )         => {
      const T = air && trans(air, pl.h || 0, el, T3) ? T3[1] : 1;
      return limit(B + (glow && !bare ? Math.max(0, +glow(el, az) || 0) : 0), T / cas);
    };
    if (C && U) for (let i = 0; i < C.n && C.v[i] <= lim * 1000; i++) {
      v[0] = U[3 * i]; v[1] = U[3 * i + 1]; v[2] = U[3 * i + 2];
      const a = altaz(F.M, v);
      if (a.el <= 0) continue;
      const nm = C.proper.get(i), bn = C.names.get(i);
      stars.push({ i, el: a.el, az: a.az, mag: C.v[i] / 1000, bv: bvOf(C, i), name: nm || '', label: nm || (bn ? labelOf(bn) : ''), nav: C.nav.indexOf(i) >= 0, seen: see(a.el, C.v[i] / 1000, a.az) });
    }
    const pls = planets(t).map((p     ) => { const a = altaz(F.M, p.dir); return { key: p.key, name: p.name, el: a.el, az: a.az, mag: p.mag, phase: p.phase, elong: p.elong, diam: p.diam, bv: p.bv, seen: p.key !== 'sun' && see(a.el, p.mag, a.az) }; });
    const m = moonAt(pl.lat, pl.lon, t, pl.h || 0);
    return { t, place: pl, lst: F.lst, stars, planets: pls.slice(1), sun: pls[0], moon: { el: m.el, az: m.az, illum: m.illum, alpha: m.alpha, waxing: m.waxing, rad: m.rad / RAD, dist: m.dist, lib: m.lib, shade: m.shade, ecl: m.ecl }, limit: limitAt(90, 0), limitAt };
  }
  /* the Pole Star from a place: its height is the latitude to within its 0.7 degrees from the pole, its bearing north
     to within a degree or so at middle latitudes: what a man steering by it gets */
  function polaris(lat        , lon        , t        )      {
    const s = find('Polaris'), U = unit(yearOf(t));
    if (!s || !U) return null;
    return altaz(frame(lat, lon, t).M, [U[3 * s.i], U[3 * s.i + 1], U[3 * s.i + 2]]);
  }
  /* a battle's place and time, where it has them (on the atlas) */
  function placeOf(sim     )      {
    const A = sim && sim.atlas;
    if (!A || !A.where || !A.when) return null;
    return { lat: A.where.lat, lon: A.where.lon, bearing: A.where.bearing || 0, t: A.when.t + (sim.time || 0), h: A.where.elev || 0 };
  }

  const api = {
    model, load, star, find, unit, place, labelOf, teff, deltaT, jdTT, centTT, yearOf, prec, gmst, frame, altaz, refract, lux, magOf, s10, colour, trans, threshold, limit,
    planets, helio, EQ2GAL, GAL, galaxyAt, galaxyLine, galaxyMap, galaxyDir, zodiacal, ZOD, AG, airglow0, vanRhijn, floorAt, radio408, radioSky,
    moonAt, eclipse, eclipseAbout, sunShare, overlap, skyAt, polaris, placeOf, R_MOON, R_SUN, R_EARTH,
    get count()         { const C = load(); return C ? C.n : 0; },
  };
  root.CinderStars = api;
  if (S) S.stars = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

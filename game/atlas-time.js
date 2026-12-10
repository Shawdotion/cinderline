/* GENERATED from src/atlas-time.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* atlas-time.ts (The atlas, piece 2): the clock, the war's count, the sky, the climate and the weather.

   ONE CLOCK. World time is seconds from 1000-01-01 00:00 on the planet's prime meridian (One World §4.5), in a calendar
   of our months and weekdays (decided 2026-11-06: the sun, the moon, the year and the seasons are ours). The year
   itself is the world's hidden reckoning and is never shown on the Vir: a date there reads "Tue 14 Mar, the war's third
   year". Every army's papers count in their own way as well, so a battle's page can give the day as each side wrote it.

   THE SKY is ours, so it is worked out with the standard formulae (NOAA's solar calculator, after Meeus 1998): the sun's
   declination and the equation of time give its height and bearing at any place and minute, and with them sunrise,
   sunset and the three twilights; the moon (Meeus's low-precision series, good to about a degree) gives its phase, its
   light and whether it is up. Transcendentals are CinderDMath's, so the page and the headless battles agree to the bit.

   THE CLIMATE of a place is a few numbers: its mean temperature over the year, how far the months swing either side of it,
   its rain and its wet days. On the Vir they come from latitude, height and the sea (a continental plain like the real
   ones at 50 N; the coast milder; the valleys cooler by 6.5 degrees a kilometre); the other lands have theirs from real
   places of their kind (each marked EST until cited).

   THE WEATHER is drawn day by day, the standard way (a chain of wet and dry days, Richardson 1981's WGEN; temperatures
   that follow the season and their own yesterday), from numbers that depend only on the place's region and the day. So a
   place's day is always the same day, whichever battle asks first. Snow lies by the degree-days that fell and melted;
   still water ices as the root of the cold summed (Stefan's law, h = a sqrt(FDD)); leaves come with the spring's warmth
   and go with the autumn's cold.

     S.atlasTime.date(t)                 {y (hidden), m, d, hh, mm, weekday, doy}
     S.atlasTime.t(y, m, d, hh, mm, zoneH)  world seconds from a date and a time in a zone
     S.atlasTime.war(t)                  {day, year, label}: the river war's own count ("the war's third year")
     S.atlasTime.counts(t)               each army's own count of the year
     S.atlasTime.sun(lat, lon, t)        {elev, az} in degrees; .day(lat, lon, t) the day's sunrise, sunset, twilights
     S.atlasTime.moon(lat, lon, t, h)    {elev, az, illum, phase, dist}
     S.atlasTime.climate(place)          {tAnn, amp, rain, wetDays}
     S.atlasTime.weather(place, t)       the day's weather and the season's state at a place */
(function (root     ) {
  'use strict';
  const Sim = root.CinderSim, S = Sim ? Sim.Simulation : null;
  const DM = root.CinderDMath;
  const D = {
    sin: (x        ) => DM ? DM.sin(x) : Math.sin(x), cos: (x        ) => DM ? DM.cos(x) : Math.cos(x), tan: (x        ) => DM ? DM.tan(x) : Math.tan(x),
    atan2: (y        , x        ) => DM ? DM.atan2(y, x) : Math.atan2(y, x), acos: (x        ) => DM ? DM.acos(x) : Math.acos(x),
    asin: (x        ) => DM ? DM.atan2(x, Math.sqrt(Math.max(0, 1 - x * x))) : Math.asin(x), exp: (x        ) => DM ? DM.exp(x) : Math.exp(x), ln: (x        ) => DM ? DM.ln(x) : Math.log(x)
  };
  const RAD = Math.PI / 180, DAY = 86400;
  const sinD = (a        ) => D.sin(a * RAD), cosD = (a        ) => D.cos(a * RAD);
  const mod = (a        , b        ) => ((a % b) + b) % b;

  /* ---- the calendar --------------------------------------------------------------------------------------------- */
  /* the Julian day number of a Gregorian date (Fliegel and Van Flandern 1968), and back */
  function jdn(y        , m        , d        )         { const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3; return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045; }
  function fromJdn(J        )                                      { const a = J + 32044, b = Math.floor((4 * a + 3) / 146097), c = a - Math.floor(146097 * b / 4), d0 = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d0 / 4), m0 = Math.floor((5 * e + 2) / 153); return { d: e - Math.floor((153 * m0 + 2) / 5) + 1, m: m0 + 3 - 12 * Math.floor(m0 / 10), y: 100 * b + d0 - 4800 + Math.floor(m0 / 10) }; }
  const JDN0 = jdn(1000, 1, 1);                     // world time 0 is the start of this day
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  /* world seconds from a date and a clock time in a zone (hours east of the prime meridian) */
  function t(y        , m        , d        , hh = 0, mm = 0, zoneH = 0)         { return (jdn(y, m, d) - JDN0) * DAY + (hh - zoneH) * 3600 + mm * 60; }
  /* the date and the clock at world time t, in a zone */
  function date(tt        , zoneH = 0)      {
    const s = tt + zoneH * 3600, J = JDN0 + Math.floor(s / DAY), sec = mod(s, DAY), g = fromJdn(J);
    const doy = J - jdn(g.y, 1, 1) + 1;
    return { y: g.y, m: g.m, d: g.d, hh: Math.floor(sec / 3600), mm: Math.floor(sec / 60) % 60, weekday: WEEKDAYS[mod(J, 7)], doy };
  }
  const jd = (tt        ) => JDN0 - 0.5 + tt / DAY;   // the astronomers' Julian date (days from noon, 4713 BC)

  /* ---- the war's count, and each army's -------------------------------------------------------------------------- */
  /* The river war began on a Tuesday in early October (the world's hidden 2025: colours.js "two years ago"), and "now"
     is a Tuesday in mid-March of its third year (the example chosen, 2026-11-06, "Tue 14 Mar, the war's third
     year"). These are the draft's dates, to be corrected when they are settled. */
  const ZONE_VIR = 2;   // Line time, two hours east of the prime meridian: the Vir runs along 24 E, so the sun's noon is near 12:24
  const WAR = { began: t(2025, 10, 7, 4, 50, ZONE_VIR), now: t(2028, 3, 14, 23, 59, ZONE_VIR) };
  const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
  function war(tt        )      {
    const day = Math.floor((tt - WAR.began) / DAY) + 1;
    /* the war's year runs from its anniversary */
    const b = date(WAR.began, ZONE_VIR), n = date(tt, ZONE_VIR);
    let year = n.y - b.y + 1; if (n.m < b.m || (n.m === b.m && n.d < b.d)) year--;
    return { day, year, before: tt < WAR.began, label: tt < WAR.began ? 'before the war' : 'the war\'s ' + (ORD[year - 1] || year + 'th') + ' year' };
  }
  /* each army's papers: the year as it counts them (draft epochs, from the lore's "years ago" taken back from now) */
  const ERAS                                                                             = {
    coalition: { name: 'the Treaty', from: t(2009, 6, 21), fmt: n => 'the ' + n + nth(n) + ' year of the Treaty' },
    federation: { name: 'the Crossing', from: t(1728, 4, 23), fmt: n => n + ' from the Crossing' },
    legion: { name: 'the Unreturned', from: t(2005, 4, 2), fmt: n => 'the ' + n + nth(n) + ' year of the Unreturned' },
    militia: { name: 'the Hooter', from: t(2020, 11, 2), fmt: n => 'the ' + n + nth(n) + ' year since the Glubokaya' }
  };
  function nth(n        )         { const k = n % 100; return k >= 11 && k <= 13 ? 'th' : n % 10 === 1 ? 'st' : n % 10 === 2 ? 'nd' : n % 10 === 3 ? 'rd' : 'th'; }
  function counts(tt        )                         {
    const out                         = { war: war(tt).label };
    for (const k of Object.keys(ERAS)) { const E = ERAS[k], a = date(E.from), n = date(tt); let y = n.y - a.y + 1; if (n.m < a.m || (n.m === a.m && n.d < a.d)) y--; out[k] = E.fmt(y); }
    return out;
  }
  /* "Tue 14 Mar, the war's third year · 05:40" */
  function label(tt        , zoneH = ZONE_VIR)         { const d = date(tt, zoneH); return d.weekday.slice(0, 3) + ' ' + d.d + ' ' + MONTHS[d.m - 1].slice(0, 3) + ', ' + war(tt).label + ' · ' + String(d.hh).padStart(2, '0') + ':' + String(d.mm).padStart(2, '0'); }

  /* ---- the sun (NOAA's solar calculator, after Meeus 1998) ------------------------------------------------------- */
  /* the series itself, shared by the sun's height (solar) and its place in space (sunEcl): one sun */
  function sunCore(tt        )                                                                                       {
    const T = (jd(tt) - 2451545) / 36525;
    const L0 = mod(280.46646 + T * (36000.76983 + T * 0.0003032), 360), M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
    const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
    const C = sinD(M) * (1.914602 - T * (0.004817 + 0.000014 * T)) + sinD(2 * M) * (0.019993 - 0.000101 * T) + sinD(3 * M) * 0.000289;
    const om = 125.04 - 1934.136 * T, lam = L0 + C - 0.00569 - 0.00478 * sinD(om);
    const eps = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60 + 0.00256 * cosD(om);
    return { T, L0, M, e, C, lam, eps };
  }
  function solar(tt        )                                {
    const { L0, M, e, lam, eps } = sunCore(tt);
    const decl = D.asin(sinD(eps) * sinD(lam)) / RAD, y = D.tan(eps / 2 * RAD) ** 2;
    const eqt = 4 / RAD * (y * sinD(2 * L0) - 2 * e * sinD(M) + 4 * e * y * sinD(M) * cosD(2 * L0) - 0.5 * y * y * sinD(4 * L0) - 1.25 * e * e * sinD(2 * M));
    return { decl, eqt };
  }
  /* refraction near the horizon lifts the sun (Saemundsson's formula; none below -1 degree) */
  const refract = (h        ) => h < -1 ? 0 : 1.02 / 60 / D.tan((h + 10.3 / (h + 5.11)) * RAD);
  function sun(lat        , lon        , tt        )                               {
    const { decl, eqt } = solar(tt), utMin = mod(tt, DAY) / 60;
    const ha = (mod(utMin + eqt + 4 * lon, 1440)) / 4 - 180;
    const cz = sinD(lat) * sinD(decl) + cosD(lat) * cosD(decl) * cosD(ha), z = D.acos(Math.max(-1, Math.min(1, cz))) / RAD, h = 90 - z;
    const az = mod(D.atan2(sinD(ha), cosD(ha) * sinD(lat) - D.tan(decl * RAD) * cosD(lat)) / RAD + 180, 360);
    return { elev: h + refract(h), az };
  }
  /* the day's sunrise and sunset (the sun's top at -0.833 degrees, refraction and its half-width) and the twilights' starts
     and ends (-6 civil, -12 nautical, -18 astronomical), as world seconds; null where the sun never gets there that day */
  function sunDay(lat        , lon        , tt        , zoneH        )      {
    const ut0 = Math.floor((tt + zoneH * 3600) / DAY) * DAY;   // the start of the local date, on the prime meridian's clock
    /* the hour angle at which the sun stands at h0, found from the declination at about that time, twice over */
    const ev = (h0        , sign        )                => {
      let m = 720 - 4 * lon;
      for (let k = 0; k < 3; k++) {
        const s = solar(ut0 + m * 60), c = (sinD(h0) - sinD(lat) * sinD(s.decl)) / (cosD(lat) * cosD(s.decl));
        if (c > 1 || c < -1) return null;
        m = 720 - 4 * lon - s.eqt + sign * 4 * D.acos(c) / RAD;
      }
      return ut0 + m * 60;
    };
    const s = solar(ut0 + (720 - 4 * lon) * 60);
    return { noon: ut0 + (720 - 4 * lon - s.eqt) * 60, sunrise: ev(-0.833, -1), sunset: ev(-0.833, 1), civil: [ev(-6, -1), ev(-6, 1)],
      nautical: [ev(-12, -1), ev(-12, 1)], astro: [ev(-18, -1), ev(-18, 1)], decl: s.decl };
  }

  /* ---- the two times ---------------------------------------------------------------------------------------------- */
  /* The Earth's turning is not quite even, so the time the moon and the planets keep (TT) runs ahead of the time the
     Earth's turning keeps (UT, this clock's) by Delta T seconds: 64 in 2000, 69 since 2020 (the IERS's measured run, as
     recalled; held at 69.2 after, EST), and before 1900 or after 2100 Morrison and Stephenson's long parabola,
     -20 + 32 u^2 with u the centuries from 1820. The moon crosses its own width in an hour, so a minute matters to
     where an eclipse falls. */
  const DT_TAB = [1900, -2.8, 1920, 21.2, 1940, 24.3, 1950, 29.1, 1960, 33.1, 1970, 40.2, 1980, 50.5, 1990, 56.9, 2000, 63.8, 2010, 66.1, 2020, 69.4, 2030, 69.2, 2100, 69.2];
  function deltaT(year        )         {
    if (year < 1900 || year > 2100) { const u = (year - 1820) / 100; return -20 + 32 * u * u; }
    for (let k = 0; k < DT_TAB.length - 2; k += 2) if (year <= DT_TAB[k + 2]) return DT_TAB[k + 1] + (DT_TAB[k + 3] - DT_TAB[k + 1]) * (year - DT_TAB[k]) / (DT_TAB[k + 2] - DT_TAB[k]);
    return 69.2;
  }

  /* ---- the moon (Meeus 1998, ch. 47) -------------------------------------------------------------------------------- */
  /* The sixty largest terms of its longitude and distance and the sixty of its latitude (Meeus's tables 47.A and 47.B,
     after Chapront's ELP-2000/82; as recalled, and checked against Meeus's worked example and JPL Horizons, the
     measures): ten seconds of arc in longitude and four in latitude, where the six terms before 7.324 gave a degree.
     Each row of the first table: the multiples of D, M, M' and F in the term's angle, the longitude's coefficient (a
     sine's, millionths of a degree) and the distance's (a cosine's, metres); of the second: the multiples and the
     latitude's coefficient. A term with the sun's anomaly M in it is scaled by E (the Earth's orbit is slowly growing
     rounder), once for each M. */
  const MOON_LR = [
    0, 0, 1, 0, 6288774, -20905355, 2, 0, -1, 0, 1274027, -3699111, 2, 0, 0, 0, 658314, -2955968, 0, 0, 2, 0, 213618, -569925,
    0, 1, 0, 0, -185116, 48888, 0, 0, 0, 2, -114332, -3149, 2, 0, -2, 0, 58793, 246158, 2, -1, -1, 0, 57066, -152138,
    2, 0, 1, 0, 53322, -170733, 2, -1, 0, 0, 45758, -204586, 0, 1, -1, 0, -40923, -129620, 1, 0, 0, 0, -34720, 108743,
    0, 1, 1, 0, -30383, 104755, 2, 0, 0, -2, 15327, 10321, 0, 0, 1, 2, -12528, 0, 0, 0, 1, -2, 10980, 79661,
    4, 0, -1, 0, 10675, -34782, 0, 0, 3, 0, 10034, -23210, 4, 0, -2, 0, 8548, -21636, 2, 1, -1, 0, -7888, 24208,
    2, 1, 0, 0, -6766, 30824, 1, 0, -1, 0, -5163, -8379, 1, 1, 0, 0, 4987, -16675, 2, -1, 1, 0, 4036, -12831,
    2, 0, 2, 0, 3994, -10445, 4, 0, 0, 0, 3861, -11650, 2, 0, -3, 0, 3665, 14403, 0, 1, -2, 0, -2689, -7003,
    2, 0, -1, 2, -2602, 0, 2, -1, -2, 0, 2390, 10056, 1, 0, 1, 0, -2348, 6322, 2, -2, 0, 0, 2236, -9884,
    0, 1, 2, 0, -2120, 5751, 0, 2, 0, 0, -2069, 0, 2, -2, -1, 0, 2048, -4950, 2, 0, 1, -2, -1773, 4130,
    2, 0, 0, 2, -1595, 0, 4, -1, -1, 0, 1215, -3958, 0, 0, 2, 2, -1110, 0, 3, 0, -1, 0, -892, 3258,
    2, 1, 1, 0, -810, 2616, 4, -1, -2, 0, 759, -1897, 0, 2, -1, 0, -713, -2117, 2, 2, -1, 0, -700, 2354,
    2, 1, -2, 0, 691, 0, 2, -1, 0, -2, 596, 0, 4, 0, 1, 0, 549, -1423, 0, 0, 4, 0, 537, -1117,
    4, -1, 0, 0, 520, -1571, 1, 0, -2, 0, -487, -1739, 2, 1, 0, -2, -399, 0, 0, 0, 2, -2, -381, -4421,
    1, 1, 1, 0, 351, 0, 3, 0, -2, 0, -340, 0, 4, 0, -3, 0, 330, 0, 2, -1, 2, 0, 327, 0,
    0, 2, 1, 0, -323, 1165, 1, 1, -1, 0, 299, 0, 2, 0, 3, 0, 294, 0, 2, 0, -1, -2, 0, 8752];
  const MOON_B = [
    0, 0, 0, 1, 5128122, 0, 0, 1, 1, 280602, 0, 0, 1, -1, 277693, 2, 0, 0, -1, 173237, 2, 0, -1, 1, 55413, 2, 0, -1, -1, 46271,
    2, 0, 0, 1, 32573, 0, 0, 2, 1, 17198, 2, 0, 1, -1, 9266, 0, 0, 2, -1, 8822, 2, -1, 0, -1, 8216, 2, 0, -2, -1, 4324,
    2, 0, 1, 1, 4200, 2, 1, 0, -1, -3359, 2, -1, -1, 1, 2463, 2, -1, 0, 1, 2211, 2, -1, -1, -1, 2065, 0, 1, -1, -1, -1870,
    4, 0, -1, -1, 1828, 0, 1, 0, 1, -1794, 0, 0, 0, 3, -1749, 0, 1, -1, 1, -1565, 1, 0, 0, 1, -1491, 0, 1, 1, 1, -1475,
    0, 1, 1, -1, -1410, 0, 1, 0, -1, -1344, 1, 0, 0, -1, -1335, 0, 0, 3, 1, 1107, 4, 0, 0, -1, 1021, 4, 0, -1, 1, 833,
    0, 0, 1, -3, 777, 4, 0, -2, 1, 671, 2, 0, 0, -3, 607, 2, 0, 2, -1, 596, 2, -1, 1, -1, 491, 2, 0, -2, 1, -451,
    0, 0, 3, -1, 439, 2, 0, 2, 1, 422, 2, 0, -3, -1, 421, 2, 1, -1, 1, -366, 2, 1, 0, 1, -351, 4, 0, 0, 1, 331,
    2, -1, 1, 1, 315, 2, -2, 0, -1, 302, 0, 0, 1, 3, -283, 2, 1, 1, -1, -229, 1, 1, 0, -1, 223, 1, 1, 0, 1, 223,
    0, 1, -2, -1, -220, 2, 1, -1, -1, -220, 1, 0, 1, 1, -185, 2, -1, -2, -1, 181, 0, 1, 2, 1, -177, 4, 0, -2, -1, 176,
    4, -1, -1, -1, 166, 1, 0, 1, -1, -164, 4, 0, 1, -1, 132, 1, 0, -1, -1, -119, 4, -1, 0, -1, 115, 2, -2, 0, 1, 107];
  /* the series itself, shared by the moon in the sky (moon) and in space (moonEcl, and the body in stars.ts): one moon.
     Its longitude and latitude on the ecliptic of date (degrees), its distance from the Earth's centre (m), and the
     angles the rest is built on: the moon's mean longitude Lp, its elongation De, the sun's anomaly Ms, its own Mm, its
     distance from its node F, and the node Om. */
  let MC      = null;
  function moonCore(tt        )                                                                                                                                                                {
    if (MC && MC.tt === tt) return MC;
    const d = jd(tt) - 2451545, T = (d + deltaT(2000 + d / 365.25) / DAY) / 36525;
    const Lp = mod(218.3164477 + T * (481267.88123421 + T * (-0.0015786 + T * (1 / 538841 - T / 65194000))), 360);
    const De = mod(297.8501921 + T * (445267.1114034 + T * (-0.0018819 + T * (1 / 545868 - T / 113065000))), 360);
    const Ms = mod(357.5291092 + T * (35999.0502909 + T * (-0.0001536 + T / 24490000)), 360);
    const Mm = mod(134.9633964 + T * (477198.8675055 + T * (0.0087414 + T * (1 / 69699 - T / 14712000))), 360);
    const F = mod(93.2720950 + T * (483202.0175233 + T * (-0.0036539 + T * (-1 / 3526000 + T / 863310000))), 360);
    const Om = mod(125.0445479 + T * (-1934.1362891 + T * (0.0020754 + T * (1 / 467441 - T / 60616000))), 360);
    const A1 = 119.75 + 131.849 * T, A2 = 53.09 + 479264.290 * T, A3 = 313.45 + 481266.484 * T, E = 1 - T * (0.002516 + 0.0000074 * T);
    let sl = 0, sr = 0, sb = 0;
    for (let k = 0; k < MOON_LR.length; k += 6) {
      const m = MOON_LR[k + 1], a = (MOON_LR[k] * De + m * Ms + MOON_LR[k + 2] * Mm + MOON_LR[k + 3] * F) * RAD, e = m === 0 ? 1 : m === 1 || m === -1 ? E : E * E;
      sl += MOON_LR[k + 4] * e * D.sin(a); sr += MOON_LR[k + 5] * e * D.cos(a);
    }
    for (let k = 0; k < MOON_B.length; k += 5) {
      const m = MOON_B[k + 1], a = (MOON_B[k] * De + m * Ms + MOON_B[k + 2] * Mm + MOON_B[k + 3] * F) * RAD, e = m === 0 ? 1 : m === 1 || m === -1 ? E : E * E;
      sb += MOON_B[k + 4] * e * D.sin(a);
    }
    /* Venus's pull, Jupiter's, and the Earth's flattening */
    sl += 3958 * sinD(A1) + 1962 * sinD(Lp - F) + 318 * sinD(A2);
    sb += -2235 * sinD(Lp) + 382 * sinD(A3) + 175 * sinD(A1 - F) + 175 * sinD(A1 + F) + 127 * sinD(Lp - Mm) - 115 * sinD(Lp + Mm);
    return MC = { tt, d, T, Lp, Mm, Ms, De, F, Om, lam: Lp + sl / 1e6, bet: sb / 1e6, r: 385000560 + sr, eps: 23.4392911 - 0.0130042 * T };
  }
  /* The Sun and the Moon as places in space (The constellation 7.160): their ecliptic longitude and latitude of date
     (degrees), the obliquity (degrees) and their distance from the Earth's centre (m), for what feels their pull (a
     satellite's orbit, orbits.ts) and for the bodies in the sky (stars.ts). The sun's distance is the series' own,
     a (1 - e^2) / (1 + e cos v) with a = 1.000001018 AU; the moon's is the series' above. */
  const AU = 1.495978707e11;
  function sunEcl(tt        )                                                       {
    const s = sunCore(tt), v = s.M + s.C;
    return { lon: s.L0 + s.C, lat: 0, r: AU * 1.000001018 * (1 - s.e * s.e) / (1 + s.e * cosD(v)), eps: s.eps };
  }
  function moonEcl(tt        )                                                       {
    const m = moonCore(tt);
    return { lon: m.lam, lat: m.bet, r: m.r, eps: m.eps };
  }
  /* The moon from a place (hM metres above the sea): its height as seen and its bearing (degrees), the lit share of its
     disc, its phase (0 new, 0.25 first quarter, 0.5 full, 0.75 last quarter) and its distance (m). It is near enough
     that where the place is on the Earth moves it against the stars by up to a degree (its parallax): the place's own
     distance from the Earth's axis and equator (the Earth an ellipsoid) is taken from the moon's (Meeus ch. 40). */
  function moon(lat        , lon        , tt        , hM = 0)                                                                                          {
    const { d, lam, bet, eps, r } = moonCore(tt);
    const ra = D.atan2(sinD(lam) * cosD(eps) - D.tan(bet * RAD) * sinD(eps), cosD(lam)) / RAD, dec = D.asin(sinD(bet) * cosD(eps) + cosD(bet) * sinD(eps) * sinD(lam)) / RAD;
    const gmst = mod(280.46061837 + 360.98564736629 * d, 360), ha = mod(gmst + lon - ra, 360);
    const u = D.atan2(0.99664719 * sinD(lat), cosD(lat)), rs = 0.99664719 * D.sin(u) + hM / 6378140 * sinD(lat), rc = D.cos(u) + hM / 6378140 * cosD(lat), sp = 6378140 / r;
    const den = cosD(dec) - rc * sp * cosD(ha), dA = D.atan2(-rc * sp * sinD(ha), den);
    const decT = D.atan2((sinD(dec) - rs * sp) * D.cos(dA), den) / RAD, haT = ha - dA / RAD;
    const h = D.asin(sinD(lat) * sinD(decT) + cosD(lat) * cosD(decT) * cosD(haT)) / RAD;
    const az = mod(D.atan2(sinD(haT), cosD(haT) * sinD(lat) - D.tan(decT * RAD) * cosD(lat)) / RAD + 180, 360);
    /* the phase: the moon's elongation from the sun, and from it the angle sun-moon-Earth */
    const s = sunCore(tt), sl = s.L0 + s.C, rSun = AU * 1.000001018 * (1 - s.e * s.e) / (1 + s.e * cosD(s.M + s.C));
    const psi = D.acos(Math.max(-1, Math.min(1, cosD(bet) * cosD(lam - sl)))), i = D.atan2(rSun * D.sin(psi), r - rSun * D.cos(psi));
    const illum = (1 + D.cos(i)) / 2, phase = mod(lam - sl, 360) / 360;
    return { elev: h + refract(h), elev0: h, illum, phase, az, dist: r };
  }

  /* ---- the climate ------------------------------------------------------------------------------------------------- */
  /* A place: {lat, lon, elev, sea (km to the open sea), land (its land's key)}. Other lands take their numbers from real
     places of their kind (EST, as recalled; to be cited): the County as a Piedmont town at 37 N, the Old Coast as the
     Bessin, the atolls as a coral atoll on the equator, the canal coast as a canal town at 31 N, the green zone as an
     irrigated valley in the desert at 28 N. */
  const LANDS                      = {
    county: { tAnn: 13.8, amp: 11.2, rain: 1080, wet: [10, 9, 11, 10, 11, 10, 11, 10, 8, 8, 9, 10] },
    oldcoast: { tAnn: 11.2, amp: 6.4, rain: 780, wet: [17, 14, 15, 13, 13, 11, 10, 10, 12, 15, 17, 17] },
    atolls: { tAnn: 27.6, amp: 0.4, rain: 2000, wet: [14, 12, 13, 14, 15, 14, 14, 13, 12, 13, 14, 15] },
    canal: { tAnn: 21.4, amp: 7.2, rain: 60, wet: [3, 2, 2, 1, 0.5, 0.1, 0, 0, 0.1, 0.5, 1.5, 3] },
    greenzone: { tAnn: 23.4, amp: 10.5, rain: 12, wet: [0.4, 0.3, 0.3, 0.2, 0.2, 0.1, 0, 0, 0, 0.1, 0.2, 0.4] }
  };
  function climate(p     )      {
    if (p.land && LANDS[p.land]) return { ...LANDS[p.land] };
    /* the Vir: a continental plain at 50 N (like the real ones: a mean of 8 C, January -4, July 20), milder and more even
       towards the sea, cooler by 6.5 C a km up, and wetter with height */
    const lat = p.lat ?? 50.5, z = Math.max(0, p.elev ?? 150), sea = p.sea ?? 400;
    const mar = D.exp(-sea / 120);
    const tAnn = 8.3 - 0.55 * (lat - 50.5) - 6.5 * (z - 150) / 1000 + 0.6 * mar;
    const amp = 11.8 - 3.2 * mar - 1.2 * Math.min(1, z / 1500);
    const rain = 560 + 0.55 * Math.max(0, z - 300) + 120 * mar;
    const wet = [12, 11, 11, 10, 11, 12, 11, 10, 9, 10, 12, 13].map(n => Math.min(22, n * (1 + Math.max(0, z - 300) / 2500)));
    return { tAnn, amp, rain, wet };
  }
  /* the mean temperature of a day of the year: coldest in mid-January, warmest in mid-July (lagged a month behind the sun) */
  const meanT = (C     , doy        ) => C.tAnn - C.amp * D.cos(2 * Math.PI * (doy - 16) / 365.25);

  /* ---- the weather ------------------------------------------------------------------------------------------------- */
  /* A number for a region and a day and a purpose: the same whoever asks, in whatever order. Regions are 100 km squares of
     the sheet (or 1 degree of the planet), so two battles 20 km apart share their front and their rain. */
  function u01(a        , b        , c        )         { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1274126177) ^ 0x5bd1e995; h = Math.imul(h ^ (h >>> 13), 1103515245); h ^= h >>> 16; h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return ((h >>> 0) + 0.5) / 4294967296; }
  function gauss(a        , b        , c        )         { const u = u01(a, b, c), v = u01(a, b, c + 7777); return Math.sqrt(-2 * D.ln(u)) * D.cos(2 * Math.PI * v); }
  function regionOf(p     )         { if (p.sheet && p.x != null) return (Math.floor(p.x / 100) + 50) * 1000 + Math.floor(p.y / 100) + 50; return (Math.floor(p.lon + 360)) * 1000 + Math.floor(p.lat + 90); }
  /* the season's days, walked from the end of summer to the day asked: wet or dry, how warm, how much fell, what lies */
  function weather(p     , tt        )      {
    const C = climate(p), zone = p.zone ?? ZONE_VIR, dt = date(tt, zone), dayN = Math.floor((tt + zone * 3600) / DAY), reg = regionOf(p);
    /* the walk starts on the last 1 September (or a year before, for a day before it) */
    const y0 = dt.m >= 9 ? dt.y : dt.y - 1, start = jdn(y0, 9, 1) - JDN0;
    let wet = false, anom = 0, swe = 0, fdd = 0, ice = 0, gdd = 0, cool = 99, leaf = 1, lastP = 0, lastT = 0, lastWet = false, frostNights = 0;
    for (let n = start; n <= dayN; n++) {
      const g = fromJdn(JDN0 + n), m = g.m, doy = JDN0 + n - jdn(g.y, 1, 1) + 1;
      const fWet = Math.min(0.92, C.wet[m - 1] / 30.4), pww = 0.62, pwd = Math.max(0.001, fWet * (1 - pww) / Math.max(0.05, 1 - fWet));
      wet = u01(reg, n, 1) < (wet ? pww : pwd);
      const sd = m <= 2 || m === 12 ? 4.1 : m >= 6 && m <= 8 ? 2.7 : 3.3;
      anom = 0.72 * anom + sd * 0.694 * gauss(reg, n, 2);
      const T = meanT(C, doy) + anom + (wet ? (m >= 5 && m <= 8 ? -1.6 : 0.9) : 0);
      const P = wet ? -D.ln(u01(reg, n, 3)) * C.rain / Math.max(1, C.wet.reduce((a        , b        ) => a + b, 0)) : 0;
      /* snow: water falls as snow below half a degree; melts at 3.5 mm a degree-day above freezing */
      if (wet && T < 0.5) swe += P; else if (wet) swe = Math.max(0, swe - P * 0.2);
      if (T > 0) swe = Math.max(0, swe - 3.5 * T);
      /* ice on still water: the cold summed from the first freezing day; melts at half a centimetre a warm degree-day */
      if (T < 0) { fdd += -T; ice = Math.max(ice, 2.4 * Math.sqrt(fdd)); } else { ice = Math.max(0, ice - 0.5 * T); if (ice === 0) fdd = 0; }
      /* leaves: the spring's warmth summed above 5 degrees from the new year; the autumn's cold ends them */
      if (m === 1 && g.d === 1) { gdd = 0; }
      gdd += Math.max(0, T - 5);
      cool = m >= 8 ? Math.min(cool, T) : 99;
      if (m >= 3 && m <= 7) leaf = gdd < 90 ? 0 : gdd < 330 ? (gdd - 90) / 240 : 1;
      else if (m >= 9 && m <= 11) { if (T < 9) leaf = Math.max(0, leaf - 0.05); } else if (m === 12 || m <= 2) leaf = 0;
      frostNights = T - 4.5 < 0 ? frostNights + 1 : 0;
      lastP = P; lastT = T; lastWet = wet;
    }
    const snowCm = Math.round(swe * 0.32 * 10) / 10, cloud = lastWet ? 0.85 + 0.15 * u01(reg, dayN, 4) : 0.15 + 0.5 * u01(reg, dayN, 5);
    /* wind (m/s): windier in winter and on the coast */
    const sea = p.sea ?? 400, wind = Math.max(0.3, (3.2 + (dt.m <= 3 || dt.m >= 11 ? 1.3 : 0) + 1.5 * D.exp(-sea / 80)) * (0.45 + 1.1 * u01(reg, dayN, 6)) + (lastWet ? 1.2 : 0));
    /* fog: a still, damp, cooling morning in the cold half of the year, in a valley or by the water */
    const fogDay = !lastWet && wind < 2.6 && (dt.m >= 9 || dt.m <= 3) && u01(reg, dayN, 7) < 0.22;
    const kind = lastWet ? (lastT < 0.5 ? 'SNOWFALL' : 'RAIN') : 'CLEAR';
    const range = lastWet ? 5 : 9.5;
    const doyNow = dt.doy;
    const grass = snowCm >= 2 ? 'under snow' : lastT < 5 && (dt.m <= 3 || dt.m >= 11) ? 'dormant' : dt.m === 4 || (dt.m === 5 && leaf < 1) ? 'new' : dt.m >= 5 && dt.m <= 6 ? 'tall' : dt.m === 7 ? 'seeding' : dt.m >= 8 && dt.m <= 9 ? 'dry' : 'brown';
    const out      = {
      kind, fog: fogDay, tempC: Math.round(lastT * 10) / 10, tMin: Math.round((lastT - range / 2) * 10) / 10, tMax: Math.round((lastT + range / 2) * 10) / 10,
      precipMm: Math.round(lastP * 10) / 10, cloud: Math.round(cloud * 100) / 100, windMs: Math.round(wind * 10) / 10, windDir: Math.round(u01(reg, dayN, 8) * 360),
      visKm: fogDay ? 0.4 : lastWet ? (lastT < 0.5 ? 2 : 6) : 25, snowCm, riverIce: Math.round(Math.max(0, ice - 8) * 10) / 10, stillIce: Math.round(ice * 10) / 10,
      leaf: Math.round(leaf * 100) / 100, grass, frost: lastT - range / 2 < 0, doy: doyNow, climate: C
    };
    /* The cloud is the sky's (The air aloft 7.38, round two): the share of the sky its clouds cover at the place and the
       moment asked (sky.ts clouds: the lows' fronts, the stratocumulus under the low air's stability, the day's
       cumulus, its fog, and this day's own rain and fog, which the sky takes from here), not a die of the region's day.
       It is worked out only when read, so a train asking for the rail's grip or a ship for her visibility pays nothing
       for it; the die above stays as the answer where the sky is not loaded (a page or test with atlas-time alone). */
    const K = root.CinderSky;
    if (K && K.cover && p.lat != null && p.lon != null) {
      Object.defineProperty(out, 'cloud', { enumerable: true, configurable: true,
        get() { const v = Math.round(K.cover(p.lat, p.lon, tt) * 100) / 100; Object.defineProperty(out, 'cloud', { value: v, enumerable: true, writable: true, configurable: true }); return v; } });
    }
    return out;
  }
  /* the hour's temperature: the day's mean swung by the sun, coolest at dawn, warmest mid-afternoon */
  function hourTemp(w     , hh        )         { return Math.round((w.tempC + (w.tMax - w.tMin) / 2 * D.cos(2 * Math.PI * (hh - 15) / 24)) * 10) / 10; }

  /* ---- the wind over the sea (Sea lanes 7.37; The air aloft 7.38) ------------------------------------------- */
  /* weather() gives a place its day's wind as a number of its region, which is what a battle on a day needs. A ship
     sails through the weather, and the weather moves, so over the sea the wind comes from what makes it. Since 7.38 that
     is the sky (sky.ts): its pressure belts, the land's summer lows and winter highs, and the lows and highs of every
     ocean's storm track (the Grey Sea's of 7.37 among them, the same lows on the same stream), balanced against the
     Earth's turning and the sea's friction, with the sea and land breezes off a coast. One wind: this is the sky's 10 m
     wind over open water, {windMs, windDir (degrees it blows from), hPa}. Without the sky loaded the sea is calm. */
  function seaWind(lat        , lon        , tt        )      {
    const K = root.CinderSky;
    return K && K.seaWind ? K.seaWind(lat, lon, tt) : { windMs: 0, windDir: 0, hPa: 1013.3 };
  }

  const api = { t, date, jd, war, counts, label, ERAS, WAR, ZONE_VIR, MONTHS, WEEKDAYS, sun, sunDay, solar, moon, sunEcl, moonEcl, moonCore, deltaT, refract, climate, weather, hourTemp, seaWind, u01, jdn, fromJdn, JDN0 };
  root.CinderAtlasTime = api;
  if (S) S.atlasTime = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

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
     S.atlasTime.moon(lat, lon, t)       {elev, illum, phase}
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

  /* ---- the moon (Meeus 1998, ch. 47, its largest terms: about a degree) ------------------------------------------ */
  /* the series itself, shared by the moon in the sky (moon) and in space (moonEcl): one moon */
  function moonCore(tt        )                                                                                                      {
    const d = jd(tt) - 2451545;
    const L = 218.316 + 13.176396 * d, Mm = 134.963 + 13.064993 * d, F = 93.272 + 13.22935 * d, Ms = 357.529 + 0.98560028 * d, De = 297.85 + 12.190749 * d;
    const lam = L + 6.289 * sinD(Mm) - 1.274 * sinD(Mm - 2 * De) + 0.658 * sinD(2 * De) - 0.186 * sinD(Ms) - 0.059 * sinD(2 * Mm - 2 * De) - 0.057 * sinD(Mm - 2 * De + Ms);
    const bet = 5.128 * sinD(F) + 0.28 * sinD(Mm + F) - 0.28 * sinD(F - Mm) - 0.173 * sinD(F - 2 * De);
    const eps = 23.439 - 0.0000004 * d;
    return { d, Mm, Ms, De, F, lam, bet, eps };
  }
  /* The Sun and the Moon as places in space (The constellation 7.160): their ecliptic longitude and latitude of date
     (degrees), the obliquity (degrees) and their distance from the Earth's centre (m), for what feels their pull (a
     satellite's orbit, orbits.ts). The sun's distance is the series' own, a (1 - e^2) / (1 + e cos v) with a = 1.000001018
     AU; the moon's is Meeus's (ch. 47) twelve largest distance terms, good to some 0.1 % (as recalled). */
  const AU = 1.495978707e11;
  function sunEcl(tt        )                                                       {
    const s = sunCore(tt), v = s.M + s.C;
    return { lon: s.L0 + s.C, lat: 0, r: AU * 1.000001018 * (1 - s.e * s.e) / (1 + s.e * cosD(v)), eps: s.eps };
  }
  function moonEcl(tt        )                                                       {
    const m = moonCore(tt), Mm = m.Mm, Ms = m.Ms, De = m.De, F = m.F;
    const km = 385000.56 - 20905.355 * cosD(Mm) - 3699.111 * cosD(2 * De - Mm) - 2955.968 * cosD(2 * De) - 569.925 * cosD(2 * Mm) + 48.888 * cosD(Ms) -
      3.149 * cosD(2 * F) + 246.158 * cosD(2 * De - 2 * Mm) - 152.138 * cosD(2 * De - Ms - Mm) - 170.733 * cosD(2 * De + Mm) - 204.586 * cosD(2 * De - Ms) -
      129.620 * cosD(Mm - Ms) + 108.743 * cosD(De) + 104.755 * cosD(Mm + Ms);
    return { lon: m.lam, lat: m.bet, r: km * 1000, eps: m.eps };
  }
  function moon(lat        , lon        , tt        )                                                             {
    const { d, lam, bet, eps } = moonCore(tt);
    const ra = D.atan2(sinD(lam) * cosD(eps) - D.tan(bet * RAD) * sinD(eps), cosD(lam)) / RAD, dec = D.asin(sinD(bet) * cosD(eps) + cosD(bet) * sinD(eps) * sinD(lam)) / RAD;
    const gmst = mod(280.46061837 + 360.98564736629 * d, 360), ha = mod(gmst + lon - ra, 360);
    const h = D.asin(sinD(lat) * sinD(dec) + cosD(lat) * cosD(dec) * cosD(ha)) / RAD;
    const az = mod(D.atan2(sinD(ha), cosD(ha) * sinD(lat) - D.tan(dec * RAD) * cosD(lat)) / RAD + 180, 360);
    /* the phase: the moon's elongation from the sun */
    const sl = (() => { const T = d / 36525, M = 357.52911 + 35999.05029 * T, L0 = 280.46646 + 36000.76983 * T; return L0 + 1.9146 * sinD(M) + 0.02 * sinD(2 * M); })();
    const el = D.acos(cosD(bet) * cosD(lam - sl)) / RAD, illum = (1 - cosD(el)) / 2;
    const phase = mod(lam - sl, 360) / 360;   // 0 new, 0.25 first quarter, 0.5 full, 0.75 last quarter
    /* the moon's parallax lowers it by up to a degree near the horizon (cos h times 0.95 degrees) */
    return { elev: h - 0.95 * cosD(h) + refract(h), illum, phase, az };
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

  const api = { t, date, jd, war, counts, label, ERAS, WAR, ZONE_VIR, MONTHS, WEEKDAYS, sun, sunDay, solar, moon, sunEcl, moonEcl, climate, weather, hourTemp, seaWind, u01, jdn, fromJdn, JDN0 };
  root.CinderAtlasTime = api;
  if (S) S.atlasTime = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

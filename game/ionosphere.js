/* GENERATED from src/ionosphere.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* ionosphere.ts (The sky wave 7.41, part 1): THE upper atmosphere as radio meets it, everywhere on the globe at any world
   time. One ionosphere: the radio model (radio.ts) reads its layers for every sky-wave path and its D layer for every pass
   through it, the world's ships report by it, and the map draws it. Pure and deterministic: every number comes from the
   sun's place (atlas-time.ts solar), the sun's own run of cycles and outbursts drawn from hash streams of its own (salts
   3901-3905), and the formulae named below; transcendentals are the kit's (CinderDMath), so the page, the workers and the
   proofs read the same bits. Nothing here changes a battle unless radio.ts asks.

     THE SUN'S CYCLE  A smoothed sunspot number R12 on the old Zurich scale (version 1: the scale the CCIR's formulae were
                      fitted to; the new scale is about R12 / 0.6). Each cycle has the shape Hathaway, Wilson and
                      Reichmann (1994) fitted to the observed cycles, R = a x^3 / (exp(x^2 / b^2) - c), x months from its
                      start, c = 0.71, and b = 27.12 + 25.15 / (1000 a)^(1/4) (Hathaway 2015, Living Rev. Solar Phys. 12:
                      4; as recalled): a large cycle rises faster than a small one (Waldmeier's effect). Its length (11 years
                      on average, 14 months either way) and its maximum (108 on the old scale, lognormal, a third either
                      way: the mean and spread of cycles 1-24 as recalled) are drawn from a hash stream, a short cycle
                      followed by a larger one (the amplitude-period effect, Hathaway 2015). The shape's decline is drawn
                      out by a sixth (EST: five years past their maxima cycles 19-23 stood at a fifth of them, the bare
                      shape at a ninth). Neighbouring cycles overlap, so a minimum is the old cycle's tail and the new
                      one's start. PLACED (a proposal, his to change): the war's cycle has its maximum where our cycle 25
                      had its, October 2024, because the sun is ours (decided 2026-11-06); so the war (October 2025 to
                      its now in March 2028) is fought on a sun falling from its maximum, R12 135 at its start and 63 at
                      its now (the stream drew this cycle's maximum as 146). That is the phase of the great storms of the
                      decline (the Halloween storms of 2003 came 3.5 years after cycle 23's maximum) and of recurrent
                      storms from coronal holes, with the F2 layer still strong by day.
     THE FIELD        A tilted dipole: its north pole at 80.65 N, 72.68 W and its field at the equator 29,800 nT (IGRF-13
                      for 2020, its first-degree terms, as recalled). A proposal: this Earth's dynamo is ours, so its
                      Vir (50.5 N, 24 E) lies at 48.6 degrees magnetic, where the plains east of the Carpathians lie on ours:
                      the auroral oval overhead only in the greatest storms. Magnetic latitude, longitude and local time,
                      the dip (tan I = 2 tan Lambda), and the electron gyrofrequency fH = 2.8e-5 MHz per nT of the field.
     THE E LAYER      foE = 0.9 [(180 + 1.44 R12) cos chi]^(1/4) MHz by day (CCIR; Davies 1990, Ionospheric Radio), cos chi
                      taken as 1 / Ch, Chapman's grazing-incidence function at 110 km (Smith and Smith 1972), so the layer
                      fades through sunset as the sun's ray at 110 km runs through more air, not at a step; at night
                      foE^4 = 0.004 (1 + 0.021 F10.7)^2 (ITU-R P.1239, as recalled). In the auroral oval at night the
                      falling electrons make an E layer of their own, 1 + 0.45 Kp MHz (EST).
     THE F1 LAYER     foF1 = fs cos^n chi with fs = 4.35 + 0.0058 L - 0.00012 L^2 + 0.01 R12 and n = 0.093 + 0.00461 L -
                      0.000054 L^2 + 0.0003 R12, L the magnetic latitude (Ducharme, Petrie and Eyfrig 1973, the CCIR's;
                      as recalled), by day where the sun is higher than 60 degrees from the zenith, less in winter at high
                      sunspot numbers, when the F2 layer swallows it (EST).
     THE F2 LAYER     The peak's electron density N from its continuity equation, dN/dt = (N_eq - N) / tau, marched over the
                      past day in half-hour steps along the place's own hours (so the layer at any minute is what the sun has
                      built and the night has taken away, not a table): by day it relaxes to the equilibrium N_eq with tau
                      from 1.2 h in the morning to 3.4 h in the evening (the loss time near 300 km, Rishbeth and Garriott
                      1969, lengthened as the day's poleward wind turns and lifts the layer; EST), so the maximum comes
                      after noon and a summer evening keeps its layer; after the sun leaves 300 km it decays to the
                      night's floor with tau 4 h, 6.4 h in high summer and longer at low latitudes (EST: the night's
                      layer stands higher there and the plasmasphere above is fuller). N_eq is
                         N_ref (1 + 0.018 R') Ch^-0.35 W SA E
                      with R' = min(R12, 160) (the CCIR's saturation), Ch Chapman's function at 300 km for atomic oxygen's
                      50 km scale height, and the known shapes as factors: W the winter anomaly (the winter thermosphere's
                      richer oxygen, exp(+-a) with a = 0.12 + 0.003 R', strongest at middle latitudes and solar maximum,
                      lagging the sun's season by 20 days); SA the semiannual anomaly, 10% higher at the equinoxes; E the
                      sun's distance, 1/r^2 (3.3% either way). The equatorial anomaly reshapes the layer the march has made
                      (the fountain of the E x B drift moves plasma, it does not make it): from over the magnetic equator
                      (down 20 s) to crests 12-17 degrees either side (up 70 s), from 08 local time to some hours after
                      sunset (later at solar maximum: the pre-reversal enhancement), s = 0.5 + 0.005 R'. N_ref is set so the
                      middle latitudes' noon at the equinoxes comes out as the ionosondes' medians (the measures). The
                      night's floor is the plasmasphere's flux, 2.0 + 0.008 R' MHz (35% more in summer), with the polar
                      cap's tongue of ionisation from the day side and the oval's own production by night (EST). Storms: a
                      negative phase at high and middle latitudes as the storm's
                      heated, nitrogen-rich air spreads equatorward, N (1 - 0.75 tanh(...)) on ap filtered over the past 33
                      h (after STORM, Araujo-Pradere et al. 2002, in shape), and a short positive phase on the day side at
                      lower latitudes; at night a trough just equatorward of the oval. foF2 = sqrt(N / 1.24e10) MHz.
     ITS HEIGHT       M(3000)F2 from the day and the night (3.32 - 0.0026 R' by day, 2.95 - 0.002 R' by night, 0.2 lower in summer
                      and over the magnetic equator after sunset, where the fountain lifts the layer; EST, fitted to the
                      usual medians), and hmF2 = 1490 / (M + dM) - 176 km, dM = 0.18 / (x - 1.4) + 0.096 (R12 - 25) / 150,
                      x = foF2 / foE (Bradley and Dudeney 1973).
     SPORADIC E       Patches drawn from a hash stream on cells of 4 degrees of latitude: each cell's hour has its births in
                      proportion to how often the middle latitudes see sporadic E above 5 MHz (a belt near 35 degrees
                      magnetic; summer, most of all a month after the solstice; by day with a second hump in the evening:
                      a fifth of summer daytime hours in the belt, EST after the mid-latitude climatology); each patch has
                      its place, size (120 km, lognormal), life (0.6-3 h), peak (5 MHz and up, exponential in log) and
                      drift with the wind (15-60 m/s). foEs where they stand.
     THE D LAYER      Quiet absorption by the index I = (1 + 0.0037 R12)(cos 0.881 chi)^1.3, 0.02 at night (George 1971, as
                      Davies 1990 gives it; the floor as ITU-R P.533's), a hop losing 677.2 I sec i / ((f + fL)^1.98 + 10.2)
                      dB through its two passes. A flare adds ((HAF / f)^1.5) dB a vertical pass, HAF = 10 log10(flux) + 65
                      MHz times cos^0.75 chi on the sunlit side (NOAA SWPC's D-RAP; Sauer and Wilkinson 2008); polar cap
                      absorption 0.115 sqrt(pfu) dB at 30 MHz by day, a fifth at night, poleward of the protons' cutoff
                      (63.5 - 1.1 Kp degrees magnetic; EST), scaled as f^-1.5; auroral absorption in the oval, most in the
                      morning sector (EST), as f^-2.
     DISTURBANCES     From causes, in sequence, all rarer at solar minimum. Eruptions on the whole sun at R12 / 80 a day
                      (half of them on the side we see: R12 / 160 flares of M1 and above a day, as cycle 23's counts), each
                      with its place on the sun, a flare whose peak X-ray flux follows the observed power law (dN/dF ~ F^-2:
                      Veronig et al. 2002; the greatest fewer, EST) and its rise and fall; a coronal mass ejection more
                      often the larger the flare
                      (Yashiro et al. 2006, in shape), its speed, and the share of its cloud's field pointing south. A CME
                      launched near the sun's centre meridian reaches the Earth after 1 AU at the mean of its speed and
                      the wind's (a day to four), and its storm's strength follows v Bs (the dawn-dusk electric field:
                      Gonzalez and Tsurutani 1987's 5 mV/m for three hours makes an intense storm, Kp near 7), a Kp
                      series of three-hour slots: a sudden commencement, a main phase, a recovery of nine hours. A fast
                      CME from the western half of the sun, magnetically joined to the Earth along the Parker spiral,
                      sends protons for days (solar proton events, their peak as the CME's speed to the tenth power and
                      broad: scaled so a cycle has some 50, 20, 7, 3 and 0.6 above 10, 100, 1000, 10^4 and 10^5 pfu,
                      against NOAA's S-scale's 50, 25, 10, 3 and under one). Coronal holes, commonest in the declining
                      phase, send fast streams every rotation (27.3 days) while they live: Kp 3-5 for two or three days.
                      The counts a cycle against NOAA's R- and G-scales are in the measures. Under all of it the quiet Kp of the solar
                      wind's own weather, higher at the equinoxes (Russell and McPherron 1973) and at solar maximum. Kp
                      places the auroral oval (its equatorward edge at 66.5 - 2 Kp degrees magnetic at midnight, 76 - Kp
                      at noon; after Feldstein's ovals and Starkov 1994, as recalled).

     CinderIono.at(lat, lon, t, opts?)  one place: {chi, lt, mlat, mlon, mlt, dip, fH, fL, foE, foF1, foF2, foEs, hmE, hmF1,
                                        hmF2, M3000, muf3000, r12, kp, ap, absI, flare, pca, aurora, haf, hafBg, pcaA30,
                                        aaA30, why (opts.why)}
     CinderIono.dAt(lat, lon, t)        the D layer alone (cheap): {chi, absI, fL, haf, hafBg, pcaA30, aaA30, mlat, mlt, kp}
     CinderIono.absorb(p, fMHz, secI)   dB lost in one pass through the D layer at p: {q, flare, pca, aa, total}
     CinderIono.hop(dKm, hKm)           a hop's geometry: {elev, secH, sec100, d100, pathKm}
     CinderIono.mufE / mufF1 / mufEs / mufF2(p, dKm), dmaxF2(p)   the basic MUF of one hop off each layer (ITU-R P.1240's
                                        F2(D)MUF, the secant law for the others)
     CinderIono.path(a, b, t)           a path's modes, their control points (ITU-R P.533's rules), MUFs and D-layer passes
     CinderIono.sun(t)                  {r12, ssn2, f107, cycle}
     CinderIono.space(t)                {kp, ap, g, xray, flare, r, pfu, s, storm, why}
     CinderIono.events(t0, t1)          flares, CMEs, storms, proton events and fast streams in a window
     CinderIono.mag(lat, lon)           {mlat, mlon, dip, B, fH300, fL100}

   Every figure is marked EST where it is ours; a figure from a source names it ("as recalled" where the source was not at
   hand to check). */
(function (root     ) {
  'use strict';
  const DM = root.CinderDMath;
  if (!DM) return;
  const Sim = root.CinderSim, SIM = Sim ? Sim.Simulation : null;
  const AT = ()      => root.CinderAtlasTime;

  /* ---- constants ------------------------------------------------------------------------------------------------- */
  const PI = Math.PI, RAD = PI / 180, DAY = 86400, HOUR = 3600, MIN = 60;
  const YEAR = 365.25 * DAY, MONTH = YEAR / 12;
  const RE = 6371;                      /* the planet's radius (km), the atlas's */
  const NF = 1.24e10;                   /* electrons a cubic metre for a plasma frequency of 1 MHz: N = 1.24e10 fo^2 */
  const SIN_OBL = DM.sin(23.44 * RAD);  /* the sun's declination at the solstices */
  const ELEV_MIN = 3;                   /* ITU-R P.533's lowest take-off angle (degrees; as recalled): not applied here, the
                                           antennas' patterns price the low rays (path()) */
  const ELEV_GRAZE = 0.5;               /* the take-off angle a hop at the layer's last reach is given (degrees; EST) */
  const S_CYC = 3901, S_ERU = 3902, S_HSS = 3903, S_KP = 3904, S_ES = 3905;   /* the hash streams' salts */

  const clamp = (v        , a        , b        )         => v < a ? a : v > b ? b : v;
  const smooth = (a        , b        , x        )         => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  const mod = (a        , b        )         => ((a % b) + b) % b;
  const pw = (x        , y        )         => x > 0 ? DM.exp(y * DM.ln(x)) : 0;
  const gss = (x        , w        )         => DM.exp(-(x / w) * (x / w));   /* a bell, exp(-(x/w)^2) */
  const wrap180 = (l        )         => { const x = mod(l + 180, 360); return x - 180; };
  const wrap12 = (h        )         => { const x = mod(h + 12, 24); return x - 12; };   /* hours either side of a time of day */

  /* ---- hash streams ------------------------------------------------------------------------------------------------ */
  function h3(a        , b        , c        )         {
    let h = Math.imul(a | 0, 0x2c1b3c6d) ^ Math.imul(b | 0, 0x297a2d39) ^ Math.imul(c | 0, 0x1b56c4e9) ^ 0x3c6ef372;
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d); h = Math.imul(h ^ (h >>> 15), 0x846ca68b); h ^= h >>> 16;
    return ((h >>> 0) + 0.5) / 4294967296;
  }
  function gauss(a        , b        , c        )         { const u = h3(a, b, c), v = h3(a, b, c + 7919); return Math.sqrt(-2 * DM.ln(u)) * DM.cos(2 * PI * v); }
  function poisson(mu        , u        )         { let k = 0, p = DM.exp(-mu), s = p; while (u > s && k < 60) { k++; p *= mu / k; s += p; } return k; }

  /* ---- the field: a tilted dipole --------------------------------------------------------------------------------- */
  const POLE = { lat: 80.65, lon: -72.68 };   /* the dipole's north pole (IGRF-13, 2020; as recalled); a proposal for this Earth */
  const B0 = 29800;                           /* nT at the equator on the ground (IGRF-13's first-degree terms) */
  const GYRO = 2.8e-5;                        /* MHz per nT: fH = e B / (2 pi m_e) */
  const sPL = DM.sin(POLE.lat * RAD), cPL = DM.cos(POLE.lat * RAD);
  const K300 = pw(RE / (RE + 300), 3), K100 = pw(RE / (RE + 100), 3);   /* the dipole's fall with height, (r0 / r)^3 */
                                                                                                    
  function mag(lat        , lon        )      {
    const dl = (lon - POLE.lon) * RAD, sl = DM.sin(lat * RAD), cl = DM.cos(lat * RAD), cd = DM.cos(dl), sd = DM.sin(dl);
    const sm = clamp(sl * sPL + cl * cPL * cd, -1, 1), cm = Math.sqrt(1 - sm * sm), f = Math.sqrt(1 + 3 * sm * sm);
    return { mlat: DM.atan2(sm, cm) / RAD, mlon: DM.atan2(cl * sd, cl * cd * sPL - sl * cPL) / RAD, dip: DM.atan2(2 * sm, cm) / RAD,
      B: B0 * f, fH300: GYRO * B0 * K300 * f, fL100: GYRO * B0 * K100 * 2 * Math.abs(sm) };
  }

  /* ---- Chapman's grazing-incidence function ------------------------------------------------------------------------ */
  /* The sun's ray to a height h at zenith angle chi passes Ch(x, chi) times the air a vertical ray would, x = (R + h) / H
     (Smith and Smith 1972). It is sec chi for a high sun and stays finite through sunset: the layer fades as the ray grazes. */
  const SQPI = Math.sqrt(PI);
  function eerfc(y        )         {   /* exp(y^2) erfc(y), y >= 0: Abramowitz and Stegun 7.1.26, then Laplace's continued fraction */
    if (y < 2) { const t = 1 / (1 + 0.3275911 * y); return t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))); }
    let f = y; for (let k = 12; k >= 1; k--) f = y + (k / 2) / f;
    return 1 / (SQPI * f);
  }
  function chapman(x        , cosChi        )         {
    const c = clamp(cosChi, -1, 1), s = Math.sqrt(1 - c * c), y = Math.sqrt(x / 2) * Math.abs(c);
    if (c >= 0) return Math.sqrt(PI * x / 2) * eerfc(y);
    return Math.sqrt(2 * PI * x) * (Math.sqrt(s) * DM.exp(x * (1 - s)) - 0.5 * eerfc(y));
  }
  const X_F = (RE + 300) / 50, X_E = (RE + 110) / 8;   /* atomic oxygen's scale height near 300 km, molecular oxygen's near 110 km (EST) */
  const F_EXP = 0.35;                                  /* N_eq ~ Ch^-0.35 (EST: with the winter anomaly, the seasons' noon ratio) */
  const TAB_N = 1600, TAB_C0 = -0.6, TAB_DC = 1.6 / TAB_N;
  let tabF                      = null, tabE                      = null;
  function tables()       {
    tabF = new Float64Array(TAB_N + 1); tabE = new Float64Array(TAB_N + 1);
    for (let i = 0; i <= TAB_N; i++) { const c = TAB_C0 + i * TAB_DC; tabF[i] = pw(1 / chapman(X_F, c), F_EXP); tabE[i] = 1 / chapman(X_E, c); }
  }
  function look(tab              , c        )         {
    if (c <= TAB_C0) return 0;
    const u = (c - TAB_C0) / TAB_DC, i = Math.floor(u);
    if (i >= TAB_N) return tab[TAB_N];
    return tab[i] + (tab[i + 1] - tab[i]) * (u - i);
  }

  /* ---- the sun's place --------------------------------------------------------------------------------------------- */
                                                                                                                                             
  let solC             = null;
  const dayMemo = new Map                                      ();
  /* the day's facts (its day of the year, the lagged season's declination), kept by the day */
  function dayInfo(t        )                               {
    const dn = Math.floor(t / DAY);
    let dm = dayMemo.get(dn);
    if (!dm) {
      if (dayMemo.size > 4000) dayMemo.clear();
      /* the thermosphere's season lags the sun's by some three weeks (EST: the winter anomaly's greatest in late December
         and January, Rishbeth 1998) */
      const A = AT();
      dm = { lag: A.solar(dn * DAY - 20 * DAY).decl, doy: A.date(t).doy };
      dayMemo.set(dn, dm);
    }
    return dm;
  }
  /* the equation of time by the hour, for the sporadic E cells' local times (so they never turn over the place's own sun) */
  const hourMemo = new Map                ();
  function eqtHour(hr        )         {
    let e = hourMemo.get(hr);
    if (e === undefined) { if (hourMemo.size > 4000) hourMemo.clear(); e = AT().solar(hr * HOUR + HOUR / 2).eqt          ; hourMemo.set(hr, e); }
    return e;
  }
  function solarAt(t        )      {
    if (solC && solC.t === t) return solC;
    const A = AT(), s = A.solar(t), utMin = mod(t, DAY) / 60;
    const dm = dayInfo(t);
    const sunLon = wrap180(180 - (utMin + s.eqt) / 4);   /* where the hour angle is nought */
    solC = { t, decl: s.decl, eqt: s.eqt, sd: DM.sin(s.decl * RAD), cd: DM.cos(s.decl * RAD), utMin, mlonSun: mag(s.decl, sunLon).mlon,
      season: DM.sin(dm.lag * RAD) / SIN_OBL, doy: dm.doy };
    return solC;
  }

  /* ---- the sun's cycle --------------------------------------------------------------------------------------------- */
                                                                                                       
  const CYC_C = 0.71;
  const N_BACK = 100, N_FWD = 40;
  let US = 1.08, KPK = 0.5, T_ANCHOR = 0;
  let CYC        = [];
  const lenOf = (n        )         => clamp(132 + 14 * gauss(n, 1, S_CYC), 108, 168);   /* months */
  const ampOf = (n        )         => clamp(108 * DM.exp(0.30 * gauss(n, 2, S_CYC)) - 0.9 * (lenOf(n - 1) - 132), 35, 230);
  function buildCycles()       {
    /* the shape's peak: d/du [u^3 / (e^(u^2) - c)] = 0, or e^(u^2) (3 - 2 u^2) = 3 c */
    let lo = 0.5, hi = Math.sqrt(1.5);
    for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (DM.exp(m * m) * (3 - 2 * m * m) - 3 * CYC_C > 0) lo = m; else hi = m; }
    US = (lo + hi) / 2; KPK = US * US * US / (DM.exp(US * US) - CYC_C);
    const ab = (amp        )           => { let b = 45, a = 0; for (let k = 0; k < 16; k++) { a = amp / (KPK * b * b * b); b = 27.12 + 25.15 / pw(a * 1000, 0.25); } return [a, b]; };
    /* PLACED: the war's cycle (ours numbered 25) has its maximum where ours had it, October 2024 (as recalled: NASA and
       NOAA's announcement of the smoothed maximum), so the war's now in March 2028 stands three and a half years down the
       declining side, as our sun will. Its start is the shape's rise before that maximum, which the drawn size sets. */
    const b0 = ab(ampOf(0))[1];
    T_ANCHOR = AT().t(2024, 10, 1) - US * b0 * MONTH;
    const out        = [];
    const t0s           = []; t0s[N_BACK] = T_ANCHOR;
    for (let n = 1; n <= N_FWD; n++) t0s[N_BACK + n] = t0s[N_BACK + n - 1] + lenOf(n - 1) * MONTH;
    for (let n = -1; n >= -N_BACK; n--) t0s[N_BACK + n] = t0s[N_BACK + n + 1] - lenOf(n) * MONTH;
    for (let n = -N_BACK; n <= N_FWD; n++) {
      const amp = ampOf(n), [a, b] = ab(amp), t0 = t0s[N_BACK + n];
      out.push({ n, t0, len: lenOf(n), amp, a, b, tMax: t0 + US * b * MONTH });
    }
    CYC = out;
  }
  let ready = false;
  function ensure()       { if (ready) return; tables(); buildCycles(); ready = true; }
  function cycIndex(t        )         {
    let i = clamp(N_BACK + Math.floor((t - T_ANCHOR) / (132 * MONTH)), 0, CYC.length - 1);
    while (i > 0 && CYC[i].t0 > t) i--;
    while (i < CYC.length - 1 && CYC[i + 1].t0 <= t) i++;
    return i;
  }
  /* Hathaway's shape falls from its maximum faster than the cycles did: five years past their maxima, cycles 19 to 23
     stood at 15-33% of them (a fifth on the mean, as recalled), the shape at a ninth. So its decline is drawn out by a
     sixth (x past the maximum counted at 0.85; EST), which puts it at a fifth and the minimum between cycles at 3-12. */
  const DECL = 0.85;
  function shapeAt(c     , t        )         {
    let x = (t - c.t0) / MONTH; if (x <= 0) return 0;
    const xm = US * c.b; if (x > xm) x = xm + (x - xm) * DECL;
    const q = x * x / (c.b * c.b); if (q > 60) return 0;
    return c.a * x * x * x / (DM.exp(q) - CYC_C);
  }
  function r12(t        )         { const i = cycIndex(t); return shapeAt(CYC[i], t) + (i > 0 ? shapeAt(CYC[i - 1], t) : 0); }
  /* the 12-month mean 10.7 cm flux from R12 (ITU-R P.1239 / P.371, as recalled) */
  const f107 = (R        )         => 63.7 + 0.728 * R + 0.00089 * R * R;
  /* years since the last maximum (the declining phase's coronal holes hang on it) */
  function sinceMax(t        )         { const i = cycIndex(t); const c = CYC[i]; return (t >= c.tMax ? t - c.tMax : t - (i > 0 ? CYC[i - 1].tMax : c.tMax - 11 * YEAR)) / YEAR; }

  /* ---- Kp and ap ---------------------------------------------------------------------------------------------------- */
  /* ap for Kp 0o, 0+, 1-, 1o ... 9o (Bartels' table), so Kp = index / 3 */
  const AP_TAB = [0, 2, 3, 4, 5, 6, 7, 9, 12, 15, 18, 22, 27, 32, 39, 48, 56, 67, 80, 94, 111, 132, 154, 179, 207, 236, 300, 400];
  function apOfKp(kp        )         { const x = clamp(kp, 0, 9) * 3, i = Math.min(26, Math.floor(x)); return AP_TAB[i] + (AP_TAB[i + 1] - AP_TAB[i]) * (x - i); }
  function kpOfAp(ap        )         {
    if (ap <= 0) return 0; if (ap >= 400) return 9;
    let i = 0; while (AP_TAB[i + 1] < ap) i++;
    return (i + (ap - AP_TAB[i]) / (AP_TAB[i + 1] - AP_TAB[i])) / 3;
  }
  const gScale = (kp        )         => kp >= 8.67 ? 'G5' : kp >= 7.67 ? 'G4' : kp >= 6.67 ? 'G3' : kp >= 5.67 ? 'G2' : kp >= 4.67 ? 'G1' : 'G0';
  /* Kp as written: 5-, 5o, 5+ */
  const kpText = (kp        )         => { const x = Math.round(kp * 3), w = Math.floor((x + 1) / 3), r = x - 3 * w; return w + (r < 0 ? '-' : r > 0 ? '+' : 'o'); };

  /* ---- eruptions: flares, CMEs and their storms, proton events ------------------------------------------------------ */
                                                                                                     
                                                                                
                                                                                                                                               
  const BIN = 6 * HOUR;
  const AU = 1.496e8;   /* km */
  const eruMemo = new Map               ();
  function eruptions(k        )        {
    let L = eruMemo.get(k);
    if (L) return L;
    if (eruMemo.size > 8000) eruMemo.clear();
    L = [];
    const t0 = k * BIN, R = r12(t0 + BIN / 2);
    /* the whole sun's eruptions: R12 / 80 a day, half on the side we see (R12 / 160 flares of M1 and above a day: cycle
       23's some 1,600 M and X flares over a cycle whose mean R12 was near 60, as recalled from the GOES lists; EST) */
    const n = poisson(2 * (R / 160) * (BIN / DAY), h3(k, 0, S_ERU));
    for (let i = 0; i < n; i++) {
      const u = (j        )         => h3(k, 1 + i * 16 + j, S_ERU);
      const t = t0 + u(1) * BIN;
      const cmd = -180 + 360 * u(2);                  /* the source's distance from the sun's central meridian, degrees (west +) */
      /* peak flux (W/m2, 0.1-0.8 nm): dN/dF ~ F^-2 above M1 (Veronig et al. 2002), the greatest fewer than the law gives
         (above X5 the flux grows as the root of the law's; EST, so a cycle has some eight of X10 and one or two of X20, as
         NOAA's R-scale counts them), and none past X40 */
      const f0 = 1e-5 / u(3), flux = Math.min(4e-3, f0 > 5e-4 ? 5e-4 * Math.sqrt(f0 / 5e-4) : f0);
      const big = clamp(DM.log10(flux / 1e-5), 0, 1);
      const cme = u(4) < 0.4 + 0.5 * big;             /* the larger the flare the likelier its CME (Yashiro et al. 2006, in shape; EST) */
      const v = 500 * pw(flux / 1e-5, 0.25) * DM.exp(0.35 * gauss(k, 1 + i * 16 + 5, S_ERU));   /* km/s (EST) */
      const tr = 300 * pw(flux / 1e-5, 0.15), td = 540 * pw(flux / 1e-5, 0.25) * (cme ? 1.8 : 1);   /* the flare's rise and e-fold fall (s; EST: long-duration events go with CMEs) */
      let storm               = null, sep             = null;
      if (cme) {
        /* a CME launched near the centre meridian meets the Earth; one from the limb passes it by (EST: the cloud's width) */
        const hit = DM.exp(-(cmd / 40) * (cmd / 40));
        if (hit > 0.1) {
          const vTr = Math.max(350, (v + 450) / 2), vArr = Math.max(350, 400 + 0.5 * (v - 400));   /* the cloud slows toward the wind's speed (EST) */
          const fs = Math.max(0, DM.cos(PI * u(6)));         /* the share of its field pointing south: half of them none */
          const B = 5 + 0.012 * vArr;                         /* nT in the cloud (EST) */
          const vbs = vArr * B * fs * Math.sqrt(hit) * 1e-3;  /* the dawn-dusk electric field, mV/m */
          if (vbs > 0.5) {
            const kp = Math.min(9, 2.8 + 2.2 * DM.ln(1 + vbs));   /* EST: 5 mV/m gives Kp 6.7, an intense storm (Gonzalez and Tsurutani 1987); Kp 9 needs 16 */
            storm = { arrive: t + AU / vTr, kp, ap: apOfKp(kp), main: (6 + 6 * Math.min(3, vbs / 10)) * HOUR, vArr, vbs };
          }
        }
        /* protons from a fast CME's shock, if its source is joined to the Earth along the Parker spiral (near W55; EST) */
        if (v > 600) {
          const conn = DM.exp(-((cmd - 55) / 40) * ((cmd - 55) / 40));
          const pk = 0.6 * pw(v / 1000, 10) * conn * DM.exp(1.8 * gauss(k, 1 + i * 16 + 7, S_ERU));   /* pfu above 10 MeV (EST) */
          if (pk > 0.3) {
            const sTr = 3 * HOUR * (1 + 2 * (1 - conn)), sTd = 24 * HOUR;
            const tp = sTr * DM.ln(1 + sTd / sTr), norm = (1 - DM.exp(-tp / sTr)) * DM.exp(-tp / sTd);
            sep = { on: t + (1 + 2 * (1 - conn)) * HOUR, pk, tr: sTr, td: sTd, norm };
          }
        }
      }
      L.push({ t, cmd, flux, tr, td, cme, v, storm, sep });
    }
    eruMemo.set(k, L);
    return L;
  }
  const visible = (e     )          => e.cmd >= -90 && e.cmd <= 90;
  function flareFlux(e     , t        )         {
    const dt = t - e.t; if (dt < 0) return 0;
    if (dt < e.tr) { const q = dt / e.tr; return e.flux * q * q; }
    const z = (dt - e.tr) / e.td; return z > 40 ? 0 : e.flux * DM.exp(-z);
  }
  function stormAp(s       , t        )         {
    const dt = t - s.arrive; if (dt < 0 || dt > 4 * DAY) return 0;
    if (dt < 3 * HOUR) return s.ap * (0.35 + 0.65 * dt / (3 * HOUR));   /* the sudden commencement and the sheath */
    if (dt < 3 * HOUR + s.main) return s.ap;                             /* the main phase while the field points south */
    return s.ap * DM.exp(-(dt - 3 * HOUR - s.main) / (9 * HOUR));        /* the recovery (EST) */
  }
  function sepFlux(s     , t        )         {
    const dt = t - s.on; if (dt <= 0 || dt > 14 * DAY) return 0;
    return s.pk * (1 - DM.exp(-dt / s.tr)) * DM.exp(-dt / s.td) / s.norm;
  }
  /* the sun's X-ray background between flares (EST: about A2 at the deepest minimum, C1 at a maximum of 150) */
  const xBg = (R        )         => 2e-8 * pw(1 + R / 10, 1.5);
  const haf0 = (flux        )         => Math.max(0, 10 * DM.log10(flux) + 65);   /* D-RAP: 1 dB at the subsolar point, one vertical pass */
  function cls(flux        )         {
    const [L, s] = flux >= 1e-4 ? ['X', 1e-4] : flux >= 1e-5 ? ['M', 1e-5] : flux >= 1e-6 ? ['C', 1e-6] : flux >= 1e-7 ? ['B', 1e-7] : ['A', 1e-8];
    return L + (flux / (s          )).toFixed(1);
  }
  const rScale = (f        )         => f >= 2e-3 ? 'R5' : f >= 1e-3 ? 'R4' : f >= 1e-4 ? 'R3' : f >= 5e-5 ? 'R2' : f >= 1e-5 ? 'R1' : 'R0';
  const sScale = (p        )         => p >= 1e5 ? 'S5' : p >= 1e4 ? 'S4' : p >= 1e3 ? 'S3' : p >= 100 ? 'S2' : p >= 10 ? 'S1' : 'S0';
                                                                             
  /* (the flares of the last three bins and this one: the slowest, an X40's of some 1.2 h e-folding, falls to under a tenth
     of the quietest sun's background in 18 h, so none is cut off while it still counts) */
  function xray(t        , R        )     {
    const k = Math.floor(t / BIN), bg = xBg(R);
    let f = 0, top             = null, topFlux = 0;
    for (let kk = k - 3; kk <= k; kk++) for (const e of eruptions(kk)) {
      if (!visible(e)) continue;
      const x = flareFlux(e, t); f += x; if (x > topFlux) { topFlux = x; top = e; }
    }
    return { flux: f + bg, top, topFlux, bg };
  }

  /* ---- coronal holes and their fast streams --------------------------------------------------------------------------- */
  const TSYN = 27.2753 * DAY;   /* the sun's synodic rotation (Carrington's) */
                                                          
  const holeMemo = new Map                ();
  function holesBorn(r        )         {
    let L = holeMemo.get(r);
    if (L) return L;
    if (holeMemo.size > 4000) holeMemo.clear();
    L = [];
    const tm = T_ANCHOR + (r + 0.5) * TSYN;
    /* holes reaching low latitudes are commonest some three years after a maximum (2003, 2016 on ours; EST) */
    const mu = 0.15 + 0.5 * gss(sinceMax(tm) - 3.2, 2.5);
    const n = poisson(mu, h3(r, 0, S_HSS));
    for (let i = 0; i < n; i++) L.push({ lon: h3(r, 1 + i * 8, S_HSS), life: 2 + Math.floor(5 * h3(r, 2 + i * 8, S_HSS)), ap: 18 + 45 * h3(r, 3 + i * 8, S_HSS) });
    holeMemo.set(r, L);
    return L;
  }
  /* a fast stream's ap at the Earth: its interaction region arrives 2.5 days after the hole faces us, rises for half a day,
     holds half a day, and falls away over a day and more (EST) */
  function hssShape(ap        , dt        )         {
    if (dt < 0 || dt > 5 * DAY) return 0;
    if (dt < 12 * HOUR) return ap * dt / (12 * HOUR);
    if (dt < 24 * HOUR) return ap;
    return ap * DM.exp(-(dt - 24 * HOUR) / (30 * HOUR));
  }
  function hssAp(t        )         {
    const r = Math.floor((t - T_ANCHOR) / TSYN);
    let ap = 0;
    for (let rb = r - 7; rb <= r; rb++) for (const h of holesBorn(rb)) {
      for (let j = Math.max(rb, r - 1); j <= Math.min(r, rb + h.life - 1); j++) ap += hssShape(h.ap, t - (T_ANCHOR + (j + h.lon) * TSYN + 2.5 * DAY));
    }
    return ap;
  }

  /* ---- the planetary index, now and by Kp's three-hour slots ----------------------------------------------------------- */
  const SLOT = 3 * HOUR;
  /* ap at a moment: the solar wind's own weather under everything (a smooth lognormal stream, higher at the equinoxes,
     Russell and McPherron 1973, and at solar maximum; EST: annual mean ap near 7 at minimum, 10 at maximum before the
     storms), the coronal holes' fast streams, and the storms the CMEs bring. */
  function apAt(t        )         {
    const R = r12(t), doy = dayInfo(t).doy;
    const x = t / SLOT - 0.5, kn = Math.floor(x / 4), fr = (x - kn * 4) / 4, w = fr * fr * (3 - 2 * fr);
    const g = gauss(kn, 0, S_KP) * (1 - w) + gauss(kn + 1, 0, S_KP) * w;
    let ap = (3.5 + 0.03 * R) * (1 + 0.25 * DM.cos(4 * PI * (doy - 80) / 365.25)) * DM.exp(0.5 * g - 0.12);
    ap += hssAp(t);
    const k = Math.floor(t / BIN);
    for (let kk = k - 32; kk <= k; kk++) for (const e of eruptions(kk)) if (e.storm) ap += stormAp(e.storm, t);
    return Math.min(400, ap);
  }
  /* Kp's slot as the observatories publish it, read at the slot's middle: what a card and the space-weather scales say. The
     sky's own response (the oval, the aurora's absorption, the storm's grip on F2) follows ap by the quarter hour
     (spaceAt), so nothing waits for a slot's edge to answer a storm that struck inside it. */
  const slotMemo = new Map                ();
  function apSlot(s        )         {
    const m = slotMemo.get(s);
    if (m !== undefined) return m;
    if (slotMemo.size > 20000) slotMemo.clear();
    const ap = apAt((s + 0.5) * SLOT);
    slotMemo.set(s, ap);
    return ap;
  }
  /* the proton flux above 10 MeV, by quarter hours */
  const TICK = 15 * MIN;
  const pfuMemo = new Map                ();
  function pfuAt(t        )         {
    const i = Math.floor(t / TICK);
    const m = pfuMemo.get(i);
    if (m !== undefined) return m;
    if (pfuMemo.size > 20000) pfuMemo.clear();
    const tt = i * TICK, k = Math.floor(tt / BIN);
    let p = 0.1;
    for (let kk = k - 56; kk <= k; kk++) for (const e of eruptions(kk)) if (e.sep) p += sepFlux(e.sep, tt);
    pfuMemo.set(i, p);
    return p;
  }
  /* the storm filter's weights over 33 hours of quarter hours, summing to one */
  const AP_W = (()               => { const w = new Float64Array(132); let s = 0; for (let m = 0; m < 132; m++) { w[m] = DM.exp(-m * 0.25 / 11); s += w[m]; } for (let m = 0; m < 132; m++) w[m] /= s; return w; })();
  /* ap by the quarter hour (at each quarter's start) */
  const tickMemo = new Map                ();
  function apTick(i        )         {
    const m = tickMemo.get(i);
    if (m !== undefined) return m;
    if (tickMemo.size > 40000) tickMemo.clear();
    const ap = apAt(i * TICK);
    tickMemo.set(i, ap);
    return ap;
  }
  /* kp, ap: the slot's (for words and the scales); kpNow, apNow: the quarter hour's (for the sky's physics) */
                                                                                                                      
  const spMemo = new Map               ();
  function spaceAt(t        )        {
    const i = Math.floor(t / TICK);
    const m = spMemo.get(i);
    if (m) return m;
    if (spMemo.size > 20000) spMemo.clear();
    const s = Math.floor(t / SLOT), ap = apSlot(s), apNow = apTick(i);
    /* the storm's grip on the F2 layer: ap filtered over the past 33 hours with an e-folding of 11 (the disturbed air
       takes hours to spread and a day to clear; STORM's filter in shape, EST), every quarter hour of them, so it moves as
       the storm does and a storm's first quarter hour does not come back as a step three hours later */
    let a = 0;
    for (let m = 0; m < AP_W.length; m++) a += AP_W[m] * apTick(i - m);
    const apEff = a;
    const sp = { kp: kpOfAp(ap), ap, kpNow: kpOfAp(apNow), apNow, apEff, apRise: Math.max(0, apNow - apEff), pfu: pfuAt(t) };
    spMemo.set(i, sp);
    return sp;
  }

  /* ---- the auroral oval ------------------------------------------------------------------------------------------------ */
  /* its edges in magnetic latitude at a magnetic local time: nearest the equator at midnight, at 66.5 - 2 Kp degrees, and
     at 76 - Kp at noon; wider by night (after Feldstein's ovals and Starkov 1994's Kp relation, as recalled; EST) */
  function oval(kp        , mlt        )                               {
    const nw = (1 + DM.cos(2 * PI * mlt / 24)) / 2;
    const eq = (76 - kp) * (1 - nw) + (66.5 - 2 * kp) * nw;
    return { eq, pole: eq + 3 + (3 + 0.5 * kp) * nw };
  }

  /* ---- sporadic E ------------------------------------------------------------------------------------------------------ */
                                                                                                                       
  const ES_DLAT = 4, ES_PMAX = 0.5;
  const ES_B = 3.5;   /* births a cell-hour for an occurrence of one: set so the patches cover the occurrence asked (the measures) */
  const esCells = (j        )         => Math.max(1, Math.floor(90 * DM.cos((-90 + ES_DLAT * (j + 0.5)) * RAD)));
  /* how often foEs passes 5 MHz: a belt in the middle magnetic latitudes, summer (most a month after the solstice), by day
     with an evening hump (EST, after the mid-latitude climatology: Whitehead 1989's review; Smith 1957's maps) */
  function esOcc(mlat        , lat        , doy        , lt        )         {
    const belt = gss(Math.abs(mlat) - 35, 15);
    const dd = wrap12((doy - (lat >= 0 ? 196 : 13)) / 365.25 * 24) * 365.25 / 24;
    const season = 0.05 + 0.95 * gss(dd, 60);
    const day = 0.15 + 0.85 * Math.max(gss(wrap12(lt - 11), 4), 0.8 * gss(wrap12(lt - 19), 2.5));
    return ES_PMAX * belt * season * day;
  }
  /* the cells' fixed facts, worked once: where each row starts in a flat list, and each cell's magnetic latitude */
  const ES_NROW = Math.floor(180 / ES_DLAT);
  let ES_ROW0                    = null, ES_MLAT                      = null;
  function esCellsInit()       {
    if (ES_ROW0) return;
    const r0 = new Int32Array(ES_NROW + 1);
    let k = 0; for (let j = 0; j < ES_NROW; j++) { r0[j] = k; k += esCells(j); } r0[ES_NROW] = k;
    const ml = new Float64Array(k);
    for (let j = 0; j < ES_NROW; j++) { const nc = esCells(j), w = 360 / nc, latc = -90 + ES_DLAT * (j + 0.5); for (let i = 0; i < nc; i++) ml[r0[j] + i] = mag(latc, -180 + w * (i + 0.5)).mlat; }
    ES_ROW0 = r0; ES_MLAT = ml;
  }
  const NO_PATCH          = [];
  /* (the hour's day of the year and its equation of time, read once for the hour's cells) */
  let esHr = NaN, esDoy = 0, esLt0 = 0;
  /* each cell's patches, kept by the hour in a flat list of the cells, so the bins that share a cell work it once */
  const esHour = new Map                                 ();
  function esPatches(j        , i        , hr        )          {
    esCellsInit();
    let H = esHour.get(hr);
    if (!H) { if (esHour.size > 64) esHour.clear(); H = new Array((ES_ROW0              )[ES_NROW]); esHour.set(hr, H); }
    const k = (ES_ROW0              )[j] + i, kept = H[k];
    if (kept) return kept;
    return (H[k] = esBorn(j, i, hr));
  }
  function esBorn(j        , i        , hr        )          {
    const nc = esCells(j), w = 360 / nc, lat0 = -90 + ES_DLAT * j, latc = lat0 + ES_DLAT / 2, lonc = -180 + w * (i + 0.5);
    const tb0 = hr * HOUR, tm = tb0 + HOUR / 2;
    if (hr !== esHr) { esHr = hr; esDoy = dayInfo(tm).doy; esLt0 = (mod(tm, DAY) / 60 + eqtHour(hr)) / 60; }
    const lt = mod(esLt0 + lonc / 15, 24);   /* the cell's local solar time in the hour's middle */
    const occ = esOcc((ES_MLAT                )[(ES_ROW0              )[j] + i], latc, esDoy, lt);
    const salt = S_ES + 17 * j;
    const n = occ > 0.002 ? poisson(ES_B * occ, h3(hr, i, salt)) : 0;
    if (!n) return NO_PATCH;
    const L          = [];
    for (let q = 0; q < n; q++) {
      const u = (z        )         => h3(hr * 8 + q, i * 16 + z, salt);
      const dir = 2 * PI * u(6), sp = 15 + 45 * u(7);
      L.push({ lat: lat0 + ES_DLAT * u(1), lon: lonc + w * (u(2) - 0.5), tb: tb0 + HOUR * u(3), life: (0.6 + 2.4 * pw(u(4), 1.5)) * HOUR,
        r: clamp(120 * DM.exp(0.45 * gauss(hr * 8 + q, i * 16 + 5, salt)), 40, 400), fp: Math.min(20, 5 * DM.exp(-0.35 * DM.ln(u(8)))),
        vx: sp * DM.cos(dir) / 1000, vy: sp * DM.sin(dir) / 1000 });
    }
    return L;
  }
  /* The patches born in an hour that can reach a bin of 4 degrees of latitude by 8 of longitude: a patch reaches its
     Gaussian's cut at 3 r and drifts over its life, up to some 1,850 km from where it was born (3 r at r's cap of 400 km,
     60 m/s for 3 h), four of the birth cells. So the birth cells within that of the bin are worked, and each patch kept
     whose own reach meets the bin; a place asks its bin and sees every patch that can reach it, wherever it was born.
     (Searching only the birth cells next to the place cut patches off at the cells' edges: foEs from nothing to 6 MHz
     across a few metres.) Kept by the hour and bin. */
  const ES_BLA = 4, ES_BLO = 8, ES_NLO = 45, ES_REACH = 3 * 400 + 0.06 * 3 * HOUR;
  const esBin = new Map                 ();
  /* a patch's reach in latitude (its band, degrees) and longitude (half its width about its birth, degrees; 360 for all) */
  function esReach(p       , o          )       {
    const vy = Math.abs(p.vy) * p.life, vx = Math.abs(p.vx) * p.life, r3 = 3 * p.r;
    o[0] = Math.max(-90, p.lat - (r3 + vy) / 111.2); o[1] = Math.min(90, p.lat + (r3 + vy) / 111.2);
    /* (the drift as foEsAt moves it, by the cosine it floors at 0.2; the Gaussian's cut by the place's own cosine) */
    const cmin = DM.cos(Math.max(Math.abs(o[0]), Math.abs(o[1])) * RAD);
    o[2] = cmin < 0.02 ? 360 : vx / (111.2 * Math.max(0.2, cmin)) + r3 / (111.2 * cmin);
  }
  const ESR = [0, 0, 0];
  function esCandidates(hr        , b        , c        )          {
    const key = (hr * 64 + b) * 64 + c;
    let L = esBin.get(key);
    if (L) return L;
    if (esBin.size > 60000) esBin.clear();
    L = [];
    const bLa0 = -90 + ES_BLA * b, bLa1 = bLa0 + ES_BLA, bLoC = -180 + ES_BLO * (c + 0.5), dLa = ES_REACH / 111.2;
    const j0 = clamp(Math.floor((bLa0 - dLa + 90) / ES_DLAT), 0, ES_NROW - 1), j1 = clamp(Math.floor((bLa1 + dLa + 90) / ES_DLAT), 0, ES_NROW - 1);
    for (let j = j0; j <= j1; j++) {
      const nc = esCells(j), w = 360 / nc, rl0 = -90 + ES_DLAT * j;
      /* (the birth cells in this row whose patches could reach the bin's longitudes, by the same bounds as esReach) */
      const cmin = DM.cos(Math.min(90, Math.max(Math.abs(rl0 - dLa), Math.abs(rl0 + ES_DLAT + dLa))) * RAD);
      const win = cmin < 0.02 ? 360 : 648 / (111.2 * Math.max(0.2, cmin)) + 1200 / (111.2 * cmin) + ES_BLO / 2 + w;
      for (let i = 0; i < nc; i++) {
        if (win < 180 && Math.abs(wrap180(-180 + w * (i + 0.5) - bLoC)) > win) continue;
        for (const p of esPatches(j, i, hr)) {
          esReach(p, ESR);
          if (ESR[1] < bLa0 || ESR[0] > bLa1) continue;
          if (ESR[2] < 180 && Math.abs(wrap180(bLoC - p.lon)) > ESR[2] + ES_BLO / 2) continue;
          L.push(p);
        }
      }
    }
    esBin.set(key, L);
    return L;
  }
  function foEsAt(lat        , lon        , t        )         {
    const hr0 = Math.floor(t / HOUR), b = clamp(Math.floor((lat + 90) / ES_BLA), 0, 44), c = mod(Math.floor((lon + 180) / ES_BLO), ES_NLO);
    let best = 0;
    for (let hr = hr0 - 3; hr <= hr0; hr++) {
      const L = esCandidates(hr, b, c);
      for (const p of L) {
        const age = t - p.tb; if (age < 0 || age > p.life) continue;
        const tau = age / p.life, env = tau < 0.25 ? tau / 0.25 : (1 - tau) / 0.75;
        const cy = p.lat + p.vy * age / 111.2, cx = p.lon + p.vx * age / (111.2 * Math.max(0.2, DM.cos(cy * RAD)));
        const dy = (lat - cy) * 111.2, dx = wrap180(lon - cx) * 111.2 * DM.cos(lat * RAD), d2 = dx * dx + dy * dy;
        if (d2 > 9 * p.r * p.r) continue;
        const f = p.fp * Math.sqrt(env) * DM.exp(-d2 / (4 * p.r * p.r));   /* N falls as a Gaussian from the patch's middle */
        if (f > best) best = f;
      }
    }
    return best >= 1.5 ? best : 0;
  }
  /* (for a probe: the brute-force answer over every patch born in the hours, wherever) */
  function esAllAt(lat        , lon        , t        )         {
    const hr0 = Math.floor(t / HOUR);
    let best = 0;
    for (let hr = hr0 - 3; hr <= hr0; hr++) for (let j = 0; j < ES_NROW; j++) for (let i = 0; i < esCells(j); i++) for (const p of esPatches(j, i, hr)) {
      const age = t - p.tb; if (age < 0 || age > p.life) continue;
      const tau = age / p.life, env = tau < 0.25 ? tau / 0.25 : (1 - tau) / 0.75;
      const cy = p.lat + p.vy * age / 111.2, cx = p.lon + p.vx * age / (111.2 * Math.max(0.2, DM.cos(cy * RAD)));
      const dy = (lat - cy) * 111.2, dx = wrap180(lon - cx) * 111.2 * DM.cos(lat * RAD), d2 = dx * dx + dy * dy;
      if (d2 > 9 * p.r * p.r) continue;
      const f = p.fp * Math.sqrt(env) * DM.exp(-d2 / (4 * p.r * p.r));
      if (f > best) best = f;
    }
    return best >= 1.5 ? best : 0;
  }

  /* ---- an eclipse (Stars 7.326) ----------------------------------------------------------------------------------------- */
  /* The Moon over the Sun takes its share of the light that makes the layers (stars.ts sunShare: the disc's share left
     uncovered at the place, by area). The light is not all the disc's: of the E and F layers' soft X-rays and far
     ultraviolet some eighth is the corona's, which stands beyond the Moon's edge (ECL.e, EST: the E layer's electrons
     fall to a third at totality, as the eclipse ionosondes found); of the D layer's Lyman alpha, the chromosphere's, a
     twenty-fifth (ECL.d, EST). The D and E layers follow the light by their recombination, some three minutes behind
     (ECL.lag, EST); the F2 layer by its own slow loss, in the day's march. A flare's X-rays come from one place on the
     disc, covered or not: left as they are. */
  const ECL = { e: 0.12, d: 0.04, lag: 180 };
  const eclMemo = new Map                 ();
  /* whether the Moon comes over the Sun anywhere on the Earth in the day before a moment (found once for each six hours) */
  function eclNear(t        )          {
    const K = root.CinderStars; if (!K || !K.eclipseAbout) return false;
    const k = Math.floor(t / (6 * HOUR));
    let v = eclMemo.get(k);
    if (v === undefined) {
      v = false;
      for (let tt = k * 6 * HOUR - DAY; tt <= (k + 1) * 6 * HOUR && !v; tt += 600) v = !!K.eclipseAbout(tt);
      if (eclMemo.size > 4000) eclMemo.clear();
      eclMemo.set(k, v);
    }
    return v;
  }
  const sunShareAt = (lat        , lon        , t        )         => { const K = root.CinderStars; return K && K.sunShare ? K.sunShare(lat, lon, t) : 1; };
  /* the ionising light's share left at a place and moment */
  const shareE = (lat        , lon        , t        )         => { const s = sunShareAt(lat, lon, t); return s + (1 - s) * ECL.e; };

  /* ---- the D layer at a place ------------------------------------------------------------------------------------------- */
                                                                                                                                                                  
                                                                                                                                                                                     
                                                      
  function dAt(lat        , lon        , t        )      {
    ensure();
    const sol = solarAt(t), mg = mag(lat, lon), R = r12(t), sp = spaceAt(t), xr = xray(t, R);
    const ha = mod(sol.utMin + sol.eqt + 4 * lon, 1440) / 4 - 180;
    const cosChi = clamp(DM.sin(lat * RAD) * sol.sd + DM.cos(lat * RAD) * sol.cd * DM.cos(ha * RAD), -1, 1);
    const chi = DM.acos(cosChi) / RAD, lt = mod(ha / 15 + 12, 24);
    const mlt = mod(12 + (mg.mlon - sol.mlonSun) / 15, 24);
    /* (Stars 7.326) the Sun's share left by an eclipse: the D layer's electrons go as the root of what makes them (they
       are lost in pairs), so its absorption does */
    const sunLeft = cosChi > -0.2 && eclNear(t) ? sunShareAt(lat, lon, t - ECL.lag) : 1;
    const sunE = sunLeft + (1 - sunLeft) * ECL.e, sunDl = sunLeft + (1 - sunLeft) * ECL.d;
    /* the quiet D layer (George 1971): nothing past chi 102 but the night's floor */
    const g = 0.881 * chi < 90 ? pw(DM.cos(0.881 * chi * RAD), 1.3) * Math.sqrt(sunDl) : 0;
    const absI = (1 + 0.0037 * R) * (g + 0.02);
    const sunD = cosChi > 0 ? pw(cosChi, 0.75) : 0;
    const haf = haf0(xr.bg * sunE + (xr.flux - xr.bg)) * sunD, hafBg = haf0(xr.bg * sunE) * sunD;
    /* (the sky answers ap as it is this quarter hour, not the slot's index: kp here is the quarter hour's) */
    const kp = sp.kpNow, am = Math.abs(mg.mlat), ov = oval(kp, mlt);
    const inOval = smooth(ov.eq - 1.5, ov.eq + 0.5, am) * (1 - smooth(ov.pole - 0.5, ov.pole + 1.5, am));
    /* polar cap absorption poleward of the protons' cutoff, a fifth of it in the dark (the electrons cling to oxygen) */
    let pcaA30 = 0;
    if (sp.pfu > 1) { const cut = 63.5 - 1.1 * kp; pcaA30 = 0.115 * Math.sqrt(sp.pfu) * smooth(cut - 2, cut + 2, am) * (0.2 + 0.8 * (1 - smooth(90, 100, chi))); }
    /* auroral absorption: the oval's falling electrons, most in the morning sector (EST) */
    const aaA30 = inOval > 0 && kp > 1 ? 0.35 * pw(kp - 1, 1.2) * (0.4 + 0.6 * gss(wrap12(mlt - 5), 3.5)) * inOval : 0;
    return { lat, lon, chi, cosChi, lt, mlat: mg.mlat, mlon: mg.mlon, mlt, dip: mg.dip, fL: mg.fL100, fH: mg.fH300, r12: R, kp, kpSlot: sp.kp, ap: sp.apNow, absI, haf, hafBg, pcaA30, aaA30, inOval, oval: ov, xr, sp, sunLeft, sunE };
  }

  /* ---- the layers at a place ------------------------------------------------------------------------------------------- */
  const TAU_M = 1.0 * HOUR, STEP = 0.5 * HOUR, NSTEP = 48;
  const EM = DM.exp(-STEP / TAU_M);
  const DHA = 360 * STEP / DAY, CST = DM.cos(DHA * RAD), SST = DM.sin(DHA * RAD);
  /* The sunlit layer's loss time through the day: 1.2 h in the morning, when the day's poleward wind pushes the layer
     down to where the molecules are, to 3.4 h in the evening as the wind turns equatorward and lifts it (EST; the wind's
     part in Rishbeth 1998, J. Atmos. Sol.-Terr. Phys. 60, 1385, in shape). So the noon maximum comes after noon and the
     summer's evening keeps its layer, as the ionosondes show. A table of the step's decay by quarter hours of local time. */
  const ED_LT = new Float64Array(96);
  for (let i = 0; i < 96; i++) { const lt = i / 4, x = lt < 4 ? lt + 24 : lt; ED_LT[i] = DM.exp(-STEP / ((1.2 + 2.2 * smooth(11, 19, x) * (1 - smooth(22, 26, x))) * HOUR)); }
  const N_REF = 4.4e11;   /* m^-3: set so the middle latitudes' equinox noon matches the ionosondes' medians (the measures) */
  /* the equatorial fountain through the day: from 08 local time, full by 13, gone some hours after sunset (later at solar
     maximum: the pre-reversal enhancement keeps it into the night; EST) */
  function eaGate(lt        , Rp        )         {
    const x = lt < 6 ? lt + 24 : lt, end = 21 + 0.012 * Rp;
    return smooth(8, 13, x) * (1 - smooth(end - 2, end + 2, x));
  }
                            
                                                                                                                                   
                                                                                                                       
                                                                                                                 
                                                                                                                                              
   
  function at(lat        , lon        , t        , opts      )     {
    const d = dAt(lat, lon, t);
    const sol = solarAt(t), R = d.r12, Rp = Math.min(R, 160), PHI = f107(R), kp = d.kp, am = Math.abs(d.mlat), al = Math.abs(lat);
    const sl = DM.sin(lat * RAD), cl = DM.cos(lat * RAD), A = sl * sol.sd, B = cl * sol.cd;
    /* the season at this latitude: +1 at the height of summer, -1 at the depth of winter, lagged as the thermosphere is */
    const midW = smooth(10, 35, al) * (1 - 0.8 * smooth(50, 75, al));
    const season = clamp(sol.season * (lat >= 0 ? 1 : -1), -1, 1);
    const summer = Math.max(0, season) * midW;
    const winterF = DM.exp(-(0.12 + 0.003 * Rp) * season * midW);   /* the winter anomaly */
    const semi = 1 + 0.10 * DM.cos(4 * PI * (sol.doy - 97) / 365.25);
    const dist = 1 + 0.0334 * DM.cos(2 * PI * (sol.doy - 3) / 365.25);
    const N0 = N_REF * (1 + 0.018 * Rp) * winterF * semi * dist;
    /* the floor the night decays to: the plasmasphere's flux, the polar cap's tongue, the oval's own (EST) */
    const fb = (2.0 + 0.008 * Rp) * (1 + 0.35 * summer), fpol = (0.6 + 0.15 * kp) * smooth(60, 75, am), fov = (0.5 + 0.25 * kp) * d.inOval;
    const nFloor = NF * (fb * fb + fpol * fpol + fov * fov);
    /* the low latitudes' layer, lifted by the evening's fountain, decays more slowly after sunset (EST) */
    const s = 0.5 + 0.005 * Rp;
    const tauN = 4 * HOUR * (1 + 0.6 * summer) * (1 + 0.5 * s * gss(d.mlat, 20));
    const EN = DM.exp(-STEP / tauN);
    /* the march: the past day in half hours along this place's hours, N relaxing to what the sun then asked */
    let ha = mod(sol.utMin + sol.eqt + 4 * lon, 1440) / 4 - 180 - NSTEP * DHA;
    let c = DM.cos(ha * RAD), sn = DM.sin(ha * RAD);
    let N = 0, m = 0, nEq = 0;
    /* (Stars 7.326) an eclipse in the past day took its share of the light at each of its half hours */
    const ecl = eclNear(t);
    for (let k = 0; k <= NSTEP; k++) {
      const cosChi = A + B * c;
      const S = look(tabF                , cosChi), sw = smooth(0.11, 0.25, S);
      const nd = N0 * S * (ecl && cosChi > -0.2 ? shareE(lat, lon, t - (NSTEP - k) * STEP) : 1);
      const target = sw * Math.max(nd, nFloor) + (1 - sw) * nFloor;
      const dec = EN + (ED_LT[Math.floor(mod(ha / 15 + 12, 24) * 4) % 96] - EN) * sw;
      if (k === 0) { N = target; m = sw; } else { N = target + (N - target) * dec; m = sw + (m - sw) * EM; }
      if (k === NSTEP) nEq = nd;
      ha += DHA; const c2 = c * CST - sn * SST; sn = sn * CST + c * SST; c = c2;
    }
    /* the equatorial anomaly: the fountain does not make plasma, it moves it, from over the magnetic equator to crests some
       12-17 degrees either side, so it reshapes the layer the march has made, by the hour now (EST: crest over trough 1.6 in
       foF2 at solar maximum, 1.2 at minimum, as recalled from the Asian chain's medians) */
    let ea = 1;
    if (am < 45) {
      const g = eaGate(d.lt, Rp);
      if (g > 0) { const lc = 12 + 4 * g + 0.01 * Rp; ea = (1 - 0.2 * g * s * gss(d.mlat, 7)) * (1 + 0.7 * g * s * gss(am - lc, 7)); }
    }
    N *= ea;
    const eaNow = ea;
    /* storms: the negative phase at high and middle latitudes, deeper in summer; a short positive phase by day lower down (EST) */
    const L = smooth(30, 62, am);
    const neg = 0.75 * DM.tanh(Math.max(0, d.sp.apEff - 18) / 120 * L * (1 + 0.6 * summer));
    const pos = 0.3 * DM.tanh(d.sp.apRise / 60) * (1 - L) * m;
    /* the main trough by night, a few degrees equatorward of the oval (EST) */
    const trough = 0.45 * gss(am - (66.5 - 2 * kp - 4), 3) * (1 - m);
    N *= (1 - neg) * (1 + pos) * (1 - trough);
    const foF2 = Math.sqrt(Math.max(N, 1e9) / NF);

    /* E: the CCIR's day formula through Chapman's function at 110 km, the night's floor, the oval's own by night */
    const invChE = look(tabE                , d.cosChi);
    const foEday = invChE > 0 ? 0.9 * pw((180 + 1.44 * R) * invChE * d.sunE, 0.25) : 0;   /* (an eclipse's share of the light under the same quarter power) */
    const foEnight = 0.2515 * Math.sqrt(1 + 0.021 * PHI);   /* (0.004 (1 + 0.021 F10.7)^2)^(1/4) */
    const aurE = (1 + 0.45 * kp) * d.inOval * smooth(90, 100, d.chi);   /* only where the sun's own E layer has gone */
    const foE = Math.max(foEday, foEnight, aurE);
    /* F1: by day, where the F2 layer does not swallow it */
    let foF1 = 0;
    if (d.cosChi > 0.5 + 0.3 * Math.max(0, -season) * midW * Rp / 150) {
      const fs = 4.35 + 0.0058 * am - 0.00012 * am * am + 0.01 * R, n = 0.093 + 0.00461 * am - 0.000054 * am * am + 0.0003 * R;
      foF1 = fs * pw(d.cosChi, n) * pw(d.sunE, 0.25);
      if (foF1 > 0.92 * foF2) foF1 = 0;
    }
    /* the peak's height: M(3000)F2 by day and night, lower over the magnetic equator after sunset (EST), then Bradley and Dudeney */
    const md = 3.32 - 0.0026 * Rp - 0.2 * summer, mn = 2.95 - 0.002 * Rp;
    const eve = gss(wrap12(d.lt - 20), 2.5) * (1 - m);
    const M3000 = clamp(mn + (md - mn) * m - 0.35 * s * gss(d.mlat, 10) * eve, 2.2, 3.8);
    const x = Math.max(1.7, foF2 / foE);
    const hmF2 = 1490 / (M3000 + 0.18 / (x - 1.4) + 0.096 * (R - 25) / 150) - 176;
    const foEs = foEsAt(lat, lon, t);
    const top = d.xr.top;
    const flare = top && d.xr.topFlux > 1e-5 ? { flux: d.xr.topFlux, cls: cls(d.xr.topFlux), haf: d.haf, peakAt: top.t + top.tr } : null;
    const pt = d      ;
    pt.t = t; pt.sunlit = m; pt.foE = foE; pt.foF1 = foF1; pt.foF2 = foF2; pt.foEs = foEs; pt.hmE = 110; pt.hmF1 = 200; pt.hmF2 = hmF2;
    pt.M3000 = M3000; pt.muf3000 = foF2 * M3000; pt.flare = flare; pt.pca = d.pcaA30 > 0.05 ? { pfu: d.sp.pfu, a30: d.pcaA30 } : null;
    pt.aurora = { eq: d.oval.eq, pole: d.oval.pole, inOval: d.inOval, a30: d.aaA30 };
    pt.parts = { nEq, nFloor, neg, pos, trough, winter: winterF, ea: eaNow, night: 1 - m, aurE };
    if (opts && opts.why) pt.why = why(pt);
    return pt;
  }

  /* ---- what it is doing, in words ---------------------------------------------------------------------------------------- */
  function why(p    )           {
    const out           = [];
    const hh = Math.floor(p.lt), mm = Math.floor((p.lt - hh) * 60);
    out.push('local time ' + String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0') + ', the sun ' + (p.chi < 90 ? Math.round(90 - p.chi) + ' degrees up' : Math.round(p.chi - 90) + ' degrees below the horizon') + '; sunspot number ' + Math.round(p.r12) + ' (smoothed)');
    out.push('F2 ' + p.foF2.toFixed(1) + ' MHz at ' + Math.round(p.hmF2) + ' km: ' + (p.sunlit > 0.6 ? 'built by the sun' : p.sunlit > 0.15 ? 'the sun leaving it or returning' : 'night: decaying since the sun left it, held up by the plasmasphere above'));
    if (p.sunLeft < 0.99) out.push('an eclipse: the Moon covers ' + Math.round((1 - p.sunLeft) * 100) + '% of the Sun here; the E layer and the D layer\'s absorption fall with the light, the F2 layer behind them');
    if (p.parts.winter > 1.08) out.push('winter: the oxygen-rich winter air lifts the day\'s F2 (the winter anomaly)');
    else if (p.parts.winter < 0.93) out.push('summer: the nitrogen-rich summer air keeps the day\'s F2 down');
    if (p.parts.ea > 1.08) out.push('on a crest of the equatorial anomaly (magnetic latitude ' + Math.round(p.mlat) + ')');
    else if (p.parts.ea < 0.95) out.push('in the trough over the magnetic equator, where the fountain lifts the plasma away');
    /* (in words the slot's Kp, as the observatories give it) */
    if (p.parts.neg > 0.05) out.push('a storm: Kp ' + kpText(p.kpSlot) + ' (' + gScale(p.kpSlot) + '), the F2 layer depleted ' + Math.round(p.parts.neg * 100) + '%');
    else if (p.kpSlot >= 4.67) out.push('Kp ' + kpText(p.kpSlot) + ' (' + gScale(p.kpSlot) + ')');
    if (p.parts.pos > 0.05) out.push('the storm\'s first hours raise the F2 layer here by ' + Math.round(p.parts.pos * 100) + '%');
    if (p.parts.trough > 0.1) out.push('the main trough, equatorward of the oval');
    if (p.inOval > 0.3) out.push('under the auroral oval (its edge at ' + Math.round(p.oval.eq) + ' degrees magnetic)' + (p.aaA30 > 0.3 ? ', auroral absorption ' + p.aaA30.toFixed(1) + ' dB at 30 MHz' : ''));
    if (p.foF1 > 0) out.push('an F1 layer, ' + p.foF1.toFixed(1) + ' MHz');
    if (p.foEs > 0) out.push('sporadic E overhead: ' + p.foEs.toFixed(1) + ' MHz');
    if (p.flare) out.push('a flare, ' + p.flare.cls + (p.chi < 90 ? ': the D layer absorbs, HF fading below some ' + Math.round(p.haf) + ' MHz' : ', on the far side of the Earth from here'));
    if (p.pca) out.push('polar cap absorption: protons ' + Math.round(p.pca.pfu) + ' pfu, ' + p.pca.a30.toFixed(1) + ' dB at 30 MHz');
    return out;
  }

  /* ---- absorption in one pass ------------------------------------------------------------------------------------------- */
  function absorb(p     , f        , secI = 1)                                                                       {
    const q = 338.6 * p.absI * secI / (pw(f + p.fL, 1.98) + 10.2);
    const fl = p.haf > 0 ? Math.max(0, pw(p.haf / f, 1.5) - pw(p.hafBg / f, 1.5)) * secI : 0;
    const pca = p.pcaA30 > 0 ? p.pcaA30 * pw(30 / f, 1.5) * secI : 0;
    const aa = p.aaA30 > 0 ? p.aaA30 * (30 / f) * (30 / f) * secI : 0;
    return { q, flare: fl, pca, aa, total: q + fl + pca + aa };
  }

  /* ---- a hop's geometry and the basic MUF -------------------------------------------------------------------------------- */
  /* curved Earth, mirror reflection at h: the take-off angle, the incidence at h and at 100 km, the ground distance from the
     hop's end to where it crosses 100 km, and the slant path */
  function hop(dKm        , h        )                                                                               {
    const th = dKm / (2 * RE), ct = DM.cos(th), st = DM.sin(th);
    const be = DM.atan2(ct - RE / (RE + h), st), cb = DM.cos(be);
    const si = RE * cb / (RE + h), s100 = RE * cb / (RE + 100);
    const i100 = DM.atan2(s100, Math.sqrt(Math.max(1e-12, 1 - s100 * s100)));
    const L = Math.sqrt(RE * RE + (RE + h) * (RE + h) - 2 * RE * (RE + h) * ct);
    return { elev: be / RAD, secH: 1 / Math.sqrt(Math.max(1e-6, 1 - si * si)), sec100: 1 / Math.sqrt(Math.max(1e-6, 1 - s100 * s100)),
      d100: h > 100 ? RE * Math.max(0, PI / 2 - be - i100) : dKm / 2, pathKm: 2 * L };
  }
  const mufE = (p     , dKm        )         => p.foE * hop(dKm, 110).secH;
  const mufEs = (p     , dKm        )         => p.foEs > 0 ? p.foEs * hop(dKm, 110).secH : 0;
  const mufF1 = (p     , dKm        )         => p.foF1 > 0 ? p.foF1 * hop(dKm, p.hmF1 || 200).secH : 0;
  /* ITU-R P.1240's F2(D)MUF (as recalled): the M-factor's B, the hop's greatest length dmax and the distance factor Cd */
  function f2Consts(p     )                                          {
    const x = Math.max(2, p.foF2 / p.foE), M = p.M3000;
    const B = M - 0.124 + (M * M - 4) * (0.0215 + 0.005 * DM.sin(7.854 / x - 1.9635));
    const x2 = x * x, dmax = Math.min(4000, 4780 + (12610 + 2140 / x2 - 49720 / (x2 * x2) + 688900 / (x2 * x2 * x2)) * (1 / B - 0.303));
    return { B, dmax, c3: cdOf(1 - 6000 / dmax) };
  }
  const cdOf = (Z        )         => 0.74 - 0.591 * Z - 0.424 * Z * Z - 0.090 * Z * Z * Z + 0.088 * Z * Z * Z * Z + 0.181 * Z * Z * Z * Z * Z + 0.096 * Z * Z * Z * Z * Z * Z;
  const dmaxF2 = (p     )         => f2Consts(p).dmax;
  function mufF2(p     , dKm        )         {
    const k = f2Consts(p);
    if (dKm > k.dmax * 1.0001) return 0;
    return (1 + cdOf(1 - 2 * dKm / k.dmax) / k.c3 * (k.B - 1)) * p.foF2 + p.fH / 2 * (1 - dKm / k.dmax);
  }

  /* ---- a path ----------------------------------------------------------------------------------------------------------- */
  const llOf = (q     )                               => Array.isArray(q) ? { lat: q[0], lon: q[1] } : { lat: q.lat, lon: q.lon };
  const unit = (lat        , lon        )           => { const cl = DM.cos(lat * RAD); return [cl * DM.cos(lon * RAD), cl * DM.sin(lon * RAD), DM.sin(lat * RAD)]; };
  function path(a     , b     , t        )      {
    ensure();
    const pa = llOf(a), pb = llOf(b), U = unit(pa.lat, pa.lon), V = unit(pb.lat, pb.lon);
    const dot = clamp(U[0] * V[0] + U[1] * V[1] + U[2] * V[2], -1, 1), ang = DM.acos(dot), d = RE * ang, sa = DM.sin(ang);
    const dl = (pb.lon - pa.lon) * RAD;
    const az = mod(DM.atan2(DM.sin(dl) * DM.cos(pb.lat * RAD), DM.cos(pa.lat * RAD) * DM.sin(pb.lat * RAD) - DM.sin(pa.lat * RAD) * DM.cos(pb.lat * RAD) * DM.cos(dl)) / RAD, 360);
    const ptLL = (sKm        )                               => {
      if (sa < 1e-9) return { lat: pa.lat, lon: pa.lon };
      const f = clamp(sKm / d, 0, 1), wa = DM.sin((1 - f) * ang) / sa, wb = DM.sin(f * ang) / sa;
      const x = wa * U[0] + wb * V[0], y = wa * U[1] + wb * V[1], z = wa * U[2] + wb * V[2];
      return { lat: DM.atan2(z, Math.sqrt(x * x + y * y)) / RAD, lon: DM.atan2(y, x) / RAD };
    };
    const cache = new Map            ();
    const cp = (sKm        )     => { const key = Math.round(sKm); let p = cache.get(key); if (!p) { const q = ptLL(sKm); p = at(q.lat, q.lon, t); (p       ).s = sKm; cache.set(key, p); } return p; };
    const passes = (n        , hopKm        , g     )        => {
      const out        = [];
      for (let k = 0; k < n; k++) for (const sK of [k * hopKm + g.d100, (k + 1) * hopKm - g.d100]) {
        const q = ptLL(sK), D = dAt(q.lat, q.lon, t);
        out.push({ s: sK, lat: q.lat, lon: q.lon, sec100: g.sec100, chi: D.chi, absI: D.absI, fL: D.fL, haf: D.haf, hafBg: D.hafBg, pcaA30: D.pcaA30, aaA30: D.aaA30 });
      }
      return out;
    };
    /* (a mode's take-off angle is its hop's, held at half a degree where a hop at the layer's last reach grazes the
       ground's bulge: the grazing ray the antennas' patterns then price) */
    const mode = (layer        , n        , h        , cps      , muf        )      => {
      const hopKm = d / n, g = hop(hopKm, h), ps = passes(n, hopKm, g);
      return { layer, hops: n, hopKm, elev: Math.max(ELEV_GRAZE, g.elev), h, pathKm: g.pathKm * n, muf, cps, passes: ps,
        absorb: (f        )         => { let s = 0; for (const p of ps) s += absorb(p, f, p.sec100).total; return s; } };
    };
    const mid = cp(d / 2), modes        = [];
    /* Every mode down to the ray that leaves along the ground counts toward the path's MUF: P.533 takes the path's basic
       MUF from its lowest-order mode (as recalled), and a ray under its 3 degrees exists; it is the antennas' patterns that
       say how much of it a set sends and hears (radio.ts gainAt), not a rule that the mode is not there. Leaving the low
       modes out took the MUF down by a quarter where one hop's angle passed 3 degrees.
       F2: from the fewest hops the layer allows to two more; within one hop's reach its MUF from mid-path; beyond it,
       the lowest-order mode's from P.533's F2(dmax)MUF at control points half its hop in from each end (as recalled: a long
       path is held by its longest hops, which leave at the horizon), the higher orders by their own hops. */
    const dmx = dmaxF2(mid), n0 = Math.max(1, Math.ceil(d / dmx - 1e-9));
    for (let n = n0; n <= Math.min(n0 + 2, 16); n++) {
      const hopKm = d / n;
      const cps = d <= dmx ? [mid] : [cp(hopKm / 2), cp(d - hopKm / 2)];
      let muf = 1e9; for (const p of cps) { const dp = dmaxF2(p); muf = Math.min(muf, mufF2(p, d > dmx && n === n0 ? dp : Math.min(hopKm, dp))); }
      modes.push(mode('F2', n, mid.hmF2, cps, muf));
    }
    /* E (and sporadic E, and F1 by day): hops of up to 2000 km (where an E ray leaves along the ground); mid-path, or 1000
       km in from each end (P.533) */
    if (d <= 4000) {
      const cpsE = d <= 2000 ? [mid] : [cp(1000), cp(d - 1000)];
      for (let n = Math.max(1, Math.ceil(d / 2000)); n <= Math.max(1, Math.ceil(d / 2000)) + 1; n++) {
        const hopKm = d / n;
        let muf = 1e9; for (const p of cpsE) muf = Math.min(muf, mufE(p, hopKm));
        modes.push(mode('E', n, 110, cpsE, muf));
      }
      const nEs = Math.max(1, Math.ceil(d / 2000)), hopEs = d / nEs;
      let mEs = 1e9; for (const p of cpsE) mEs = Math.min(mEs, mufEs(p, hopEs));
      if (mEs > 0 && mEs < 1e9) modes.push(mode('Es', nEs, 110, cpsE, mEs));
      if (mid.foF1 > 0) {
        const nF1 = Math.max(1, Math.ceil(d / 3000)), hopF1 = d / nF1;
        let m1 = 1e9; for (const p of cpsE) m1 = Math.min(m1, mufF1(p, hopF1)); if (m1 > 0) modes.push(mode('F1', nF1, 200, cpsE, m1));
      }
    }
    let bmuf = 0; for (const m of modes) if (m.muf > bmuf) bmuf = m.muf;
    const w           = ['great circle ' + Math.round(d) + ' km, bearing ' + Math.round(az) + ' degrees; mid-path foF2 ' + mid.foF2.toFixed(1) + ' MHz, foE ' + mid.foE.toFixed(1)];
    for (const m of modes) w.push(m.hops + m.layer + ': hops of ' + Math.round(m.hopKm) + ' km at ' + m.elev.toFixed(1) + ' degrees, MUF ' + m.muf.toFixed(1) + ' MHz, D-layer loss at 10 MHz ' + m.absorb(10).toFixed(1) + ' dB');
    return { dKm: d, az, a: pa, b: pb, t, mid, modes, bmuf, fot: 0.85 * bmuf, why: w };
  }

  /* ---- the sun and space weather, for a card --------------------------------------------------------------------------- */
  function sun(t        )      {
    ensure();
    const R = r12(t), i = cycIndex(t), c = CYC[i];
    return { r12: R, ssn2: R / 0.6, f107: f107(R), cycle: { n: 25 + c.n, start: c.t0, maxAt: c.tMax, max: c.amp, years: (t - c.t0) / YEAR, phase: (t - c.t0) / (c.len * MONTH), sinceMax: sinceMax(t) } };
  }
  function space(t        )      {
    ensure();
    const R = r12(t), sp = spaceAt(t), xr = xray(t, R);
    let storm      = null;
    const k = Math.floor(t / BIN);
    for (let kk = k - 32; kk <= k; kk++) for (const e of eruptions(kk)) if (e.storm && t >= e.storm.arrive && t - e.storm.arrive < 3 * DAY && (!storm || e.storm.kp > storm.peakKp)) storm = { arrived: e.storm.arrive, peakKp: e.storm.kp, launched: e.t, v: e.v };
    const flare = xr.top && xr.topFlux > 1e-6 ? { cls: cls(xr.topFlux), flux: xr.topFlux, peakAt: xr.top.t + xr.top.tr } : null;
    const w           = ['sunspot number ' + Math.round(R) + ' (smoothed), F10.7 ' + Math.round(f107(R)) + '; X-rays ' + cls(xr.flux) + '; Kp ' + kpText(sp.kp) + (sp.kp >= 4.67 ? ' (' + gScale(sp.kp) + ')' : '')];
    if (flare && xr.topFlux >= 1e-5) w.push('a flare (' + flare.cls + '): HF fading on the sunlit side');
    if (storm) w.push('a geomagnetic storm: a CME at ' + Math.round(storm.v) + ' km/s struck ' + ((t - storm.arrived) / HOUR).toFixed(0) + ' h ago');
    if (sp.pfu >= 10) w.push('a solar proton event, ' + Math.round(sp.pfu) + ' pfu (' + sScale(sp.pfu) + '): HF blacked out over the polar caps');
    return { r12: R, kp: sp.kp, kpText: kpText(sp.kp), ap: sp.ap, g: gScale(sp.kp), xray: xr.flux, xcls: cls(xr.flux), flare, r: rScale(xr.flux), pfu: sp.pfu, s: sScale(sp.pfu), storm, why: w };
  }
  function events(t0        , t1        )        {
    ensure();
    const out        = [];
    for (let k = Math.floor((t0 - 8 * DAY) / BIN); k <= Math.floor(t1 / BIN); k++) for (const e of eruptions(k)) {
      const pk = e.t + e.tr;
      if (visible(e) && pk >= t0 && pk < t1) out.push({ kind: 'flare', t: pk, cls: cls(e.flux), flux: e.flux, cmd: e.cmd, r: rScale(e.flux) });
      if (e.cme && e.t >= t0 && e.t < t1) out.push({ kind: 'cme', t: e.t, v: e.v, cmd: e.cmd, earthward: !!e.storm });
      if (e.storm && e.storm.arrive >= t0 && e.storm.arrive < t1) out.push({ kind: 'storm', t: e.storm.arrive, kp: e.storm.kp, g: gScale(e.storm.kp), v: e.storm.vArr, launched: e.t });
      if (e.sep && e.sep.on >= t0 && e.sep.on < t1) out.push({ kind: 'sep', t: e.sep.on, pfu: e.sep.pk, s: sScale(e.sep.pk), launched: e.t });
    }
    const r0 = Math.floor((t0 - T_ANCHOR) / TSYN) - 1, r1 = Math.floor((t1 - T_ANCHOR) / TSYN);
    for (let rb = r0 - 7; rb <= r1; rb++) for (const h of holesBorn(rb)) for (let j = rb; j < rb + h.life; j++) {
      const tp = T_ANCHOR + (j + h.lon) * TSYN + 2.5 * DAY;
      if (tp >= t0 && tp < t1) out.push({ kind: 'hss', t: tp, kp: kpOfAp(h.ap) });
    }
    out.sort((x, y) => x.t - y.t);
    return out;
  }

  /* ---- the electrons along a line (The constellation 7.160) ------------------------------------------------------------ */
  /* A satellite's signal crosses the whole ionosphere, and what it meets is the number of electrons along its line, the
     total electron content (TEC, in TECU of 1e16 a square metre): its group is delayed and its carrier advanced by
     40.3 TEC / f^2 metres. The layers' peaks are this ionosphere's own (at(): foE, foF1, foF2 and their heights); between
     and above them the profile is NeQuick's shape (Nava, Coisson and Radicella 2008, as recalled): Epstein layers, each
     4 Nm e^z / (1 + e^z)^2 with z = (h - hm) / B; the F2 layer's bottom thickness from its density's steepest gradient,
     B2bot = 0.385 NmF2 / (dN/dh)max, (dN/dh)max = exp(-3.467 + 0.857 ln foF2^2 + 2.02 ln M3000) (1e9 per m^3 per km);
     the topside thickness growing with height, H = H0 [1 + r g dh / (r H0 + g dh)], g = 0.125, r = 100, so the topside
     runs on, thinning, into the plasmasphere to the satellite's own height; H0 = 3 B2bot (EST: a day's topside scale of
     60 to 100 km over the middle latitudes). The E and F1 layers are added as their own Epstein layers (EST: their
     overlap with the F2 layer's bottom is not taken out, a tenth of a TECU or so). A place's layers are kept per degree of
     latitude and longitude and per five minutes, read at the cell's middle and the five minutes' start, so the answer is
     the same whoever asks first. */
  const LAYERS = new Map                      ();
  function layersAt(lat        , lon        , t        )               {
    const la = Math.max(-89.5, Math.min(89.5, Math.floor(lat) + 0.5)), lo = ((Math.floor(lon) + 180) % 360 + 360) % 360 - 180 + 0.5, tq = Math.floor(t / 300) * 300;
    const key = la + ':' + lo + ':' + tq;
    let L = LAYERS.get(key);
    if (L) return L;
    const p = at(la, lo, tq);
    const nm2 = NF * p.foF2 * p.foF2, ln = (x        )         => DM.ln(x);
    const dndh = DM.exp(-3.467 + 0.857 * ln(p.foF2 * p.foF2) + 2.02 * ln(p.M3000)) * 1e9;
    const b2 = clamp(0.385 * nm2 / dndh, 10, 120);
    L = new Float64Array([nm2, p.hmF2, b2, 3 * b2, NF * p.foF1 * p.foF1, p.hmF1, NF * p.foE * p.foE, p.hmE]);
    if (LAYERS.size > 20000) LAYERS.clear();
    LAYERS.set(key, L);
    return L;
  }
  const epstein = (nm        , hm        , b        , h        )         => { const z = (h - hm) / b; if (z > 40 || z < -40) return 0; const e = DM.exp(z); return 4 * nm * e / ((1 + e) * (1 + e)); };
  /* electrons a cubic metre at a height (km) above a place */
  function ne(lat        , lon        , hKm        , t        )         {
    const L = layersAt(lat, lon, t), nm2 = L[0], hm2 = L[1], b2 = L[2], h0 = L[3];
    let n        ;
    if (hKm <= hm2) n = epstein(nm2, hm2, b2, hKm);
    else { const dh = hKm - hm2, H = h0 * (1 + 100 * 0.125 * dh / (100 * h0 + 0.125 * dh)); n = epstein(nm2, hm2, H, hKm); }
    if (L[4] > 0) n += epstein(L[4], L[5], hKm < L[5] ? 0.5 * (L[5] - L[7]) : 0.3 * Math.max(10, hm2 - L[5]), hKm);
    n += epstein(L[6], L[7], hKm < L[7] ? 5 : 7, hKm);
    return n;
  }
  /* The heights the line is sampled at (km): close through the layers, wider in the plasmasphere */
  const TEC_H           = [];
  for (let h = 60; h < 600; h += 10) TEC_H.push(h);
  for (let h = 600; h < 1000; h += 25) TEC_H.push(h);
  for (let h = 1000; h < 3000; h += 100) TEC_H.push(h);
  for (let h = 3000; h <= 26000; h += 500) TEC_H.push(h);
  /* The TEC along the straight line from a receiver (spherical lat, lon in degrees, height in km) up at elevation el and
     azimuth az (radians) to a height (km): {tec, vtec (straight up from the receiver), pierce (where the line crosses 350
     km), ipp (the vertical TEC there)} in TECU. The line is straight (at 1.5 GHz the ionosphere bends it by less than a
     hundredth of a degree); each sample's electrons are those of the place under it. */
  function slantTec(lat        , lon        , h0        , el        , az        , hTop        , t        )      {
    ensure();
    const R0 = RE + h0, ce = DM.cos(el), se = DM.sin(el), rho = R0 * ce;
    const la = lat * RAD, lo = lon * RAD, cla = DM.cos(la), sla = DM.sin(la), clo = DM.cos(lo), slo = DM.sin(lo);
    /* the receiver and the line's direction in the Earth-centred frame (spherical) */
    const ex = -slo, ey = clo, nx = -sla * clo, ny = -sla * slo, nz = cla, ux = cla * clo, uy = cla * slo, uz = sla;
    const ca = DM.cos(az), sa = DM.sin(az);
    const dx = se * ux + ce * (sa * ex + ca * nx), dy = se * uy + ce * (sa * ey + ca * ny), dz = se * uz + ce * ca * nz;
    const px = R0 * ux, py = R0 * uy, pz = R0 * uz;
    const sOf = (h        )         => Math.sqrt(Math.max(0, (RE + h) * (RE + h) - rho * rho)) - R0 * se;
    let tec = 0, vt = 0, prevS = -1, prevN = 0, prevV = 0, prevH = 0, pierce      = null;
    for (const h of TEC_H) {
      if (h <= h0) continue;
      const hh = Math.min(h, hTop), s = sOf(hh);
      const x = px + s * dx, y = py + s * dy, z = pz + s * dz;
      const plat = DM.atan2(z, Math.sqrt(x * x + y * y)) / RAD, plon = DM.atan2(y, x) / RAD;
      const n = ne(plat, plon, hh, t), nv = ne(lat, lon, hh, t);
      if (prevS >= 0) { tec += 0.5 * (n + prevN) * (s - prevS) * 1000; vt += 0.5 * (nv + prevV) * (hh - prevH) * 1000; }
      if (!pierce && hh >= 350) pierce = { lat: plat, lon: plon };
      prevS = s; prevN = n; prevV = nv; prevH = hh;
      if (hh >= hTop) break;
    }
    let ipp                = null;
    if (pierce) {
      let v = 0, ph = 0, pn = 0, first = true;
      for (const h of TEC_H) { if (h > hTop) break; const n = ne(pierce.lat, pierce.lon, h, t); if (!first) v += 0.5 * (n + pn) * (h - ph) * 1000; first = false; ph = h; pn = n; }
      ipp = v / 1e16;
    }
    return { tec: tec / 1e16, vtec: vt / 1e16, pierce, ipp };
  }
  /* the group delay (m) of a TEC (TECU) at a frequency (MHz): 40.3 TEC / f^2 (the first-order term; the carrier is
     advanced by as much) */
  const ionoDelay = (tecu        , fMHz        )         => 40.3 * tecu * 1e16 / (fMHz * 1e6 * fMHz * 1e6);

  /* ---- the Sun on the radio (Stars 7.326) ------------------------------------------------------------------------------ */
  /* The Sun's radio flux at the Earth at f MHz, in solar flux units (1e-22 W/m2/Hz), from this Sun's own state:
       THE QUIET SUN   the corona's million degrees at metre waves, the chromosphere's ten thousand at centimetres (QS_S:
                       its flux by frequency, as recalled from the standard curve: 0.6 sfu at 50 MHz, 68 at 2800 MHz).
       ITS SPOTS       the slowly varying part over the active regions, strongest from 3 to 10 cm. F10.7 is this Sun's
                       reading at 2800 MHz (f107); its excess over the quiet Sun is spread by frequency (SV_S, EST).
       ITS BURSTS      each flare on the side we see (eruptions). At centimetres the flare's fast electrons spiralling
                       in its loops (gyrosynchrotron): a hump near 8 GHz while the X-rays rise (Neupert: the radio
                       follows the X-rays' rate of rise), some 700 sfu for an X1, scattered threefold either way (EST).
                       At metres, plasma emission: the electron beams of the flare's start (type III); then with a CME
                       its shock's slow sweep down through the frequencies (type II: a band at the plasma frequency
                       where the shock has reached, and at twice it, leaving 150 MHz as the X-rays peak and falling by
                       e every 300 s for a cloud of 1000 km/s, half the first beams' strength) and an hour of continuum a
                       thirtieth of it (type IV); some 2000 sfu at
                       100 MHz for an X1, scattered fivefold (EST: the great ones pass 1e5). And rarely at decimetres
                       a storm of spikes very much greater (the maser's: 6 December 2006's million sfu at 1.4 GHz,
                       which took GPS receivers across the sunlit side down together): a long tail (EST).
     {sfu, quiet, burst, cls: the class of the flare whose burst is the greatest now} */
  const QS_F = [20, 30, 50, 100, 200, 400, 1000, 1500, 2800, 5000, 10000, 30000];
  const QS_S = [0.07, 0.2, 0.6, 1.6, 5, 16, 40, 50, 68, 110, 270, 1800], SV_S = [0, 0, 0.005, 0.02, 0.05, 0.15, 0.5, 0.75, 1, 1.1, 0.9, 0.5];
  function byLogF(V          , f        , logV         )         {
    const n = QS_F.length;
    if (f <= QS_F[0]) return logV ? V[0] * pw(f / QS_F[0], 2.6) : V[0];
    if (f >= QS_F[n - 1]) return V[n - 1];
    let i = 0; while (f > QS_F[i + 1]) i++;
    const u = DM.ln(f / QS_F[i]) / DM.ln(QS_F[i + 1] / QS_F[i]);
    return logV ? V[i] * pw(V[i + 1] / V[i], u) : V[i] + (V[i + 1] - V[i]) * u;
  }
  const S_RAD = 0x52ad1, S_SCI = 0x5c193;
  function sunBurst(e     , f        , t        )         {
    const dt = t - e.t;
    if (dt < 0 || dt > e.tr + 12 * e.td) return 0;
    const key = Math.floor(e.t), big = e.flux / 1e-4;
    /* the impulsive phase: up with the X-rays' rate of rise to their peak, gone in a third of the rise after it */
    const imp = dt < e.tr ? dt / e.tr : DM.exp(-(dt - e.tr) / (0.3 * e.tr));
    const sMu = 700 * pw(big, 0.9) * DM.exp(1.1 * gauss(key, 1, S_RAD)), x = f / (8000 * pw(big, 0.15));
    let s = sMu * imp * (x < 1 ? pw(x, 2.5) : pw(x, -2.5));
    let m = imp;
    if (e.cme && dt > e.tr) {
      const fII = 150 * DM.exp(-(dt - e.tr) * Math.max(e.v, 300) / 3e5), lf = DM.ln(f / fII);
      if (fII > 12) m += 0.5 * (gss(lf, 0.2) + 0.6 * gss(lf - Math.LN2, 0.2));
      m += 0.03 * DM.exp(-(dt - e.tr) / (1.5 * e.td));
    }
    s += 2000 * pw(big, 0.7) * DM.exp(1.6 * gauss(key, 2, S_RAD)) * pw(Math.max(f, 20) / 100, -1.5) * (f > 500 ? pw(f / 500, -1.5) : 1) * m;
    s += 0.3 * sMu * DM.exp(2.0 * gauss(key, 3, S_RAD)) * imp * gss(DM.ln(f / 1400), 0.6);
    return s;
  }
  function sunRadio(f        , t        )                                                             {
    ensure();
    const quiet = byLogF(QS_S, f, true) + Math.max(0, f107(r12(t)) - 68) * byLogF(SV_S, f, false);
    const k = Math.floor(t / BIN);
    let burst = 0, topS = 0, topC = '';
    for (let kk = k - 3; kk <= k; kk++) for (const e of eruptions(kk)) {
      if (!visible(e)) continue;
      const s = sunBurst(e, f, t); burst += s; if (s > topS) { topS = s; topC = cls(e.flux); }
    }
    return { sfu: quiet + burst, quiet, burst, cls: topC };
  }

  /* ---- scintillation (Stars 7.326) ------------------------------------------------------------------------------------- */
  /* What the F layer's irregularities do to a line up through them at L band: S4 (the signal's power wandering: its
     standard deviation over its mean), the phase's wander (rad) and the fade this second (dB), where the line pierces
     the layer 350 km up.
       THE EQUATOR'S PLUMES  after sunset the layer over the magnetic equator, lifted by the evening's field, overturns
                       (Rayleigh-Taylor) and bubbles of thin plasma rise through it, drawn out along the field to the
                       anomaly's crests. From 19:30 local time to past midnight, most at the crests (15 degrees of
                       magnetic latitude), at the equinoxes and at solar maximum, on some evenings and not others
                       (the evening's own draw for each 15 degrees of longitude), in plumes some 250 km apart
                       drifting east at 100 m/s, each a cluster of channels some 40 km apart, so a line through one
                       has minutes of deep fading and minutes of little. S4 to 1 at a crest at solar maximum, a few
                       tenths at minimum (EST, after WBMOD and ITU-R P.531 in shape).
       THE OVAL        the aurora's own irregularities and the polar cap's patches: the phase wanders (tenths of a
                       radian, a radian in a great storm), the power little at L band (EST).
     The fade is the diffraction pattern's own and the same for every receiver under it: a pattern of the Fresnel scale
     (sqrt(2 lambda z): 365 m at L1) frozen in the drifting plasma, so a receiver a kilometre east has the same fade ten
     seconds on. Its power is Rician: a steady part and a scattered part of S4's making, their mean one. */
  function noise1(x        , seed        )         { const i = Math.floor(x), u = x - i, w = u * u * (3 - 2 * u); return h3(i % 1000003, seed, S_SCI) * (1 - w) + h3((i + 1) % 1000003, seed, S_SCI) * w; }
  /* a unit normal field over a plane, smooth between its lattice's draws and of the same spread everywhere */
  function gfield(x        , y        , seed        )         {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
    const w00 = (1 - a) * (1 - b), w10 = a * (1 - b), w01 = (1 - a) * b, w11 = a * b, ii = i % 1000003, jj = (j % 1000003) * 131 + seed;
    const g = w00 * gauss(ii, jj, S_SCI) + w10 * gauss(ii + 1, jj, S_SCI) + w01 * gauss(ii, jj + 131, S_SCI) + w11 * gauss(ii + 1, jj + 131, S_SCI);
    return g / Math.sqrt(w00 * w00 + w10 * w10 + w01 * w01 + w11 * w11);
  }
                                                                           
  const NO_SCINT        = { s4: 0, sigPhi: 0, fade: 0, why: '' };
  function scint(lat        , lon        , t        , el        , az        , sat = 0)        {
    ensure();
    if (!(el > 0)) return NO_SCINT;
    const ce = RE * DM.cos(el) / (RE + 350), se = Math.sqrt(1 - ce * ce), secz = 1 / se, psi = PI / 2 - el - DM.atan2(ce, se);
    const la = lat * RAD, sp = clamp(DM.sin(la) * DM.cos(psi) + DM.cos(la) * DM.sin(psi) * DM.cos(az), -1, 1), cp = Math.sqrt(1 - sp * sp);
    const sdl = clamp(DM.sin(psi) * DM.sin(az) / Math.max(cp, 1e-6), -1, 1);
    const plat = DM.atan2(sp, cp) / RAD, plon = lon + DM.atan2(sdl, Math.sqrt(1 - sdl * sdl)) / RAD;
    const mg = mag(plat, plon), am = Math.abs(mg.mlat), kp = spaceAt(t).kpNow;
    if (am >= 35 && (am <= 45 || kp <= 2)) return NO_SCINT;
    let s4 = 0, sig = 0, why = '';
    if (am < 35) {
      const sol = solarAt(t), ha = mod(sol.utMin + sol.eqt + 4 * plon, 1440) / 4 - 180, lt = mod(ha / 15 + 12, 24), x = lt < 12 ? lt + 24 : lt;
      const night = smooth(19, 20.5, x) * (1 - smooth(24.5, 28, x));
      if (night > 0) {
        const solF = 0.25 + 0.75 * clamp(r12(t) / 150, 0, 1), c2 = DM.cos(2 * PI * (sol.doy - 80) / 365.25), seas = 0.55 + 0.45 * c2 * c2;
        /* this evening's own draw for these 15 degrees of longitude */
        const eve = Math.floor((t + plon * 240 - 12 * HOUR) / DAY), sec = Math.floor(mod(plon, 360) / 15);
        if (h3(eve, sec, S_SCI) < (0.15 + 0.75 * solF) * seas) {
          const amp = 0.4 + 0.6 * h3(eve, sec + 97, S_SCI);
          const xk = mg.mlon * 111.2 * DM.cos(mg.mlat * RAD) - 0.1 * (t - eve * DAY);
          const plume = smooth(0.42, 0.7, noise1(xk / 250, eve * 31 + sec));
          /* a plume is not one thing: its bubbles rise as channels some 40 km apart, the irregularities thick in a
             channel and thin in the whole plasma between two, so the line meets them in spells of minutes */
          const chan = 0.3 + 0.7 * smooth(0.25, 0.75, noise1(xk / 40, eve * 31 + sec + 5003));
          s4 = Math.min(1.1, night * (0.5 * gss(mg.mlat, 6) + gss(am - 15, 6)) * (0.3 + 0.7 * solF) * amp * plume * chan * pw(secz, 0.9));
          sig = 0.6 * s4;
          if (s4 > 0.1) why = 'the evening\'s plumes over the magnetic equator';
        }
      }
    }
    if (am > 45 && kp > 2) {
      const d = dAt(plat, plon, t), cap = smooth(d.oval.pole - 1, d.oval.pole + 3, am), act = Math.max(d.inOval, 0.4 * cap);
      const s2 = (0.06 + 0.11 * (kp - 2)) * act * Math.sqrt(secz);
      if (s2 > sig) { sig = s2; if (s2 > 0.15) why = d.inOval >= 0.4 * cap ? 'the aurora\'s oval on the line' : 'the polar cap\'s patches on the line'; }
      s4 = Math.max(s4, Math.min(0.5, 0.04 * Math.max(0, kp - 3) * d.inOval * pw(secz, 0.9)));
    }
    let fade = 0;
    if (s4 > 0.02) {
      const s = Math.min(s4, 0.999), a2 = Math.sqrt(1 - s * s), sg = Math.sqrt((1 - a2) / 2), LF = 0.365 * Math.sqrt(secz);
      const u = (lon * 111.2 * DM.cos(lat * RAD) - 0.1 * t) / LF, v = lat * 111.2 / LF, sd = Math.abs(sat | 0) % 60;
      const re = Math.sqrt(a2) + sg * gfield(u, v, 2 * sd + 1), im = sg * gfield(u, v, 2 * sd + 2);
      fade = 10 * DM.log10(Math.max(re * re + im * im, 1e-4));
    }
    return { s4, sigPhi: sig, fade, why };
  }

  const api = { at, dAt, absorb, hop, sunRadio, scint, ECL, mufE, mufEs, mufF1, mufF2, dmaxF2, path, sun, space, events, mag, why, r12: (t        )         => { ensure(); return r12(t); },
    ne, slantTec, ionoDelay, layersAt,
    kp: (t        )         => { ensure(); return spaceAt(t).kp; }, oval, apOfKp, kpOfAp, kpText, gScale, cls, chapman, f107,
    cycles: ()        => { ensure(); return CYC; }, POLE, B0, ELEV_MIN, NF,
    foEs: (lat        , lon        , t        )         => { ensure(); return foEsAt(lat, lon, t); }, foEsBrute: (lat        , lon        , t        )         => { ensure(); return esAllAt(lat, lon, t); } };
  root.CinderIono = api;
  if (SIM) SIM.ionosphere = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

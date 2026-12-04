/* GENERATED from src/navaids.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* navaids.ts (On the beam): the radio beacons a pilot navigates by, as the world's own transmitters on the battle's radio
   (radio.ts), and the receivers aboard the battle's aeroplanes that read them. Nothing here is a picture of a needle: each
   needle is where its receiver puts it from the signal it hears, and the signal is radio.ts's link between the station's
   antenna at its place on the planet and the aeroplane's antenna where it flies, over the planet's own ground and through
   its own noise.

     THE STATIONS    the beacons round Clermont County (I69), at their published places (AirNav, 26 November 2026; the FAA's
                     ILS or LOC RWY 21 chart for Lunken): Falmouth VOR/DME (FLM, 117.00 MHz, high altitude), Midwest
                     VOR/DME (MXQ, 112.90 MHz, terminal), Sporty's NDB at the field (PWF, 245 kHz, 25 W), Lunken's
                     localizer and glide slope for runway 21 (I-LUK, 110.90 MHz and its pair 330.80 MHz, course 205
                     magnetic, path 3.00 deg, 39 ft over the threshold, a DME on channel 46X). Each VOR's radials are
                     counted from magnetic north as it was when the station was last set: 4 deg west (1990), as its page
                     gives it, not the field's variation today. A station stands on the planet's ground at its place.
     THE VOR         The station sends two 30 Hz signals: one the same in every direction (on a 9,960 Hz subcarrier), one
                     whose phase turns with the azimuth (the pattern rotating 30 times a second). The receiver's phase
                     meter reads their difference, which is the bearing of the aeroplane from the station: the radial it
                     is on. The course deviation indicator compares that radial with the course set on the OBS: within 90
                     deg of it the set reads FROM and the needle shows the course's line from the aeroplane, a full scale
                     10 deg either side; beyond, TO, against the course's reciprocal; abeam, neither. So a needle depends on
                     where the aeroplane is and the course set, never on its heading (reverse sensing comes out of it). The
                     signal from the loops falls toward the zenith (EST cos^2 of the elevation, floored 20 dB down), and
                     the turning part's depth with it (EST 30 % by cos^2): over the station, past 45 deg, the flag (the
                     cone of confusion). Each receiver's phase meter has its own small error, fixed when it was made (EST
                     within 1 deg either way; the check a pilot flies against a VOT is for it).
     THE LOCALIZER   Two signals, 90 Hz and 150 Hz, from an array across the far end of the runway: the carrier with both
                     (CSB) and the sidebands only (SBO), whose pattern changes sign across the runway's line. Their
                     difference in depth (DDM) grows to either side, 90 Hz on the left of an aeroplane on the approach. The
                     array is taken as its two-element equal (EST: CSB cos(pi a sin phi), SBO sin(pi a sin phi), a half
                     wave apart; a real localizer's course and clearance arrays of a dozen elements make the same shape
                     inside the course and the same sense outside it): DDM = 0.4 k tan(pi a sin phi), k set so that 0.155,
                     full scale, falls 350 ft either side of the centreline at the threshold (the course width the FAA
                     tailors, at most 6 deg). Behind the array its elements' back lobes (EST 20 dB down) carry the same
                     sides: the back course reads backwards for a pilot who flies it, as it does.
     THE GLIDE SLOPE The null-reference kind: the carrier from a dipole h1 up the mast, the sidebands from one at 2 h1, each
                     with its image in the ground in front of it. With the ground's reflection R, the lower's field goes
                     as |1 + R e^(-2 j x)| and the upper's as |1 + R e^(-4 j x)|, x = 2 pi h1 sin(e) / lambda. Over a good
                     ground R is near -1, the upper's field is nought where 4 x = 2 pi, and h1 = lambda / (4 sin theta)
                     puts that null on the path's angle theta: 4.3 m for 3 deg at 330.8 MHz. The DDM goes as the upper's
                     over the lower's, cos(x) for R = -1, so it also crosses nought at three times the angle (9 deg): a
                     false path, its sense reversed; and the carrier fails at twice it (6 deg). The ratio of the two powers
                     sets the path's width: DDM 0.0875 at 0.12 theta above and below (the FAA's Cat I figure, as recalled),
                     0.175 full scale. The ground's own R from radio.ts (the planet's ground at the mast).
     THE NDB AND THE ADF  The beacon's ground wave arrives level with its magnetic field level and square to its way. The
                     ADF's crossed loops lie in the aeroplane's own floor: each reads that field along its axis, and the
                     goniometer turns their ratio into the bearing from the nose (the sense wire tells which end of the
                     loop's line). Level, that is the bearing to the beacon less the heading; banked, the loops tilt and the
                     needle swings toward the low wing (dip error), from the airframe's own attitude. Its needle is a
                     servo, slewing (EST 90 deg/s) and settling (EST 0.6 s); with nothing to hear it parks at 90 deg.
     THE DME         A ground transponder replying 50 us after it hears an interrogation, 63 MHz off it. The aeroplane's set
                     times the pair's round trip, takes off the 50 us, and halves it: the slant range. Both legs must be
                     heard (radio.ts's links each way). Only a set that carries a DME reads it (the 172's stack has none).
     IDENTS          Each station keys its letters in Morse at 1020 Hz, some seven words a minute, every few seconds (EST 10 s
                     a VOR or localizer, 8 s the NDB, each on its own clock). The receiver can hear the tone while the signal
                     is above its flag; a set that decodes idents (the GNS 430) shows the letters once it has heard one whole.

     CinderNavaids.stations                        the world's beacons (only those round I69 so far)
     CinderNavaids.runways                         the world's runways (I69's and Lunken's so far): their ends and length
     CinderNavaids.read(sim, rec)                  one step of a plane's receivers (the system planes.navs does it)
     CinderNavaids.vor(stn, at) / loc / gs / adf   the pure laws, for the tests and the map
     CinderNavaids.model                            the switch (S.navModel) and its figures */
(function (root     ) {
  'use strict';
  const DM = root.CinderDMath;
  if (!DM) return;
  const Sim = root.CinderSim, S = Sim ? Sim.Simulation : null;
  const RD = ()      => (S && S.radio) || root.CinderRadio;
  const PI = Math.PI, RAD = PI / 180, FT = 0.3048, NM = 1852, C0 = 299792458, RE = 6371000;
  const model      = S ? (S.navModel || (S.navModel = {})) : {};
  if (model.on === undefined) model.on = true;
  Object.assign(model, Object.assign({ linkEvery: 0.5, tau: 0.35, adfSlew: 90, adfTau: 0.6, chan: 0.02, vorFull: 10, locFull: 0.155, gsFull: 0.175,
    gsWidth: 0.12, abeam: 2.5, cone: 0.15, bias: 1.0, wpm: 7, mast: 1.5, back: 0.1, adfPark: 90 }, model));
  const clamp = (v        , a        , b        )         => v < a ? a : v > b ? b : v;
  const wrap180 = (a        )         => { a = a % 360; if (a > 180) a -= 360; if (a <= -180) a += 360; return a; };
  const wrap360 = (a        )         => { a = a % 360; return a < 0 ? a + 360 : a; };
  const lg = (x        )         => DM.log10(x);
  const hash = (s        , k        )         => { let h = 2166136261 ^ k; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return ((h >>> 0) + 0.5) / 4294967296; };

  /* ---- the sphere's own geometry (the atlas's planet: a sphere of 6,371 km) ---- */
  /* the initial great-circle bearing (deg true) and the distance (m) from one place to another */
  function bearing(la1        , lo1        , la2        , lo2        )         {
    const p1 = la1 * RAD, p2 = la2 * RAD, dl = (lo2 - lo1) * RAD;
    return wrap360(DM.atan2(DM.sin(dl) * DM.cos(p2), DM.cos(p1) * DM.sin(p2) - DM.sin(p1) * DM.cos(p2) * DM.cos(dl)) / RAD);
  }
  function distance(la1        , lo1        , la2        , lo2        )         {
    const p1 = la1 * RAD, p2 = la2 * RAD, dp = p2 - p1, dl = (lo2 - lo1) * RAD;
    const a = DM.sin(dp / 2) * DM.sin(dp / 2) + DM.cos(p1) * DM.cos(p2) * DM.sin(dl / 2) * DM.sin(dl / 2);
    return 2 * RE * DM.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  }
  /* the place d metres from another along a true bearing */
  function along(la        , lo        , brg        , d        )           {
    const p1 = la * RAD, l1 = lo * RAD, th = brg * RAD, dr = d / RE;
    const sp2 = DM.sin(p1) * DM.cos(dr) + DM.cos(p1) * DM.sin(dr) * DM.cos(th), p2 = DM.atan2(sp2, Math.sqrt(Math.max(0, 1 - sp2 * sp2)));
    const l2 = l1 + DM.atan2(DM.sin(th) * DM.sin(dr) * DM.cos(p1), DM.cos(dr) - DM.sin(p1) * sp2);
    return [p2 / RAD, l2 / RAD];
  }
  /* the height of a point above a station's horizon plane, seen from the station: the elevation angle (rad) over a sphere */
  function elevation(d        , hFrom        , hTo        )         {
    const th = d / RE, r1 = RE + hFrom, r2 = RE + hTo;
    return DM.atan2(r2 * DM.cos(th) - r1, r2 * DM.sin(th));
  }

  /* ---- the stations ---- */
  const MORSE                         = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--',
    N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..' };
  /* a station's key over one ident: its marks as [start, end] in units (a dot one, a dash three, one between marks, three
     between letters) and the ident's length */
  function keying(id        )                                     {
    const marks             = []; let u = 0;
    for (const ch of id.replace(/[^A-Z]/g, '')) {
      const code = MORSE[ch]; if (!code) continue;
      for (let i = 0; i < code.length; i++) { const L = code[i] === '-' ? 3 : 1; marks.push([u, u + L]); u += L + (i < code.length - 1 ? 1 : 0); }
      u += 3;
    }
    return { marks, len: u };
  }
                                                                                                                                                                                    
                                                                                                                   
  const STATIONS            = [];
  function station(s     )          { s.key = keying(s.id); STATIONS.push(s); return s; }
  /* (Towers 7.190) The world's runways, for whatever must know where one lies whichever battle asks (towers.ts: their
     surfaces hold the masts near them down and light those that rise through them): {id, name, at, a, b: {lat, lon, elev
     m}, len m}. Clermont County's 4/22 about the airport's reference point (the FAA's, atlas-place.ts's I69) on the field's
     bearing and length (airstrip.ts AS.field: 037 deg, 3,567 ft), its 04 end the higher by the 9 m it falls to the
     north-east (EST: the ends' own points not read); Lunken's 3/21 from its published ends (below, with its ILS). */
  const RUNWAYS        = [];
  {
    const ref = { lat: 39.0783961, lon: -84.2102078, elev: 257.1 }, brg = 37, len = 3567 * FT;
    const a = along(ref.lat, ref.lon, wrap360(brg + 180), len / 2), b = along(ref.lat, ref.lon, brg, len / 2);
    RUNWAYS.push({ id: 'I69 4/22', name: '4/22', at: 'Clermont County', a: { lat: a[0], lon: a[1], elev: ref.elev }, b: { lat: b[0], lon: b[1], elev: ref.elev - 9 }, len });
  }
  station({ id: 'FLM', name: 'Falmouth VOR/DME', kind: 'vor', cls: 'H', f: 117.00, W: 200, dme: 117, lat: 38.6494414, lon: -84.3106017, elev: 808.5 * FT, decl: -4, epoch: 1990, every: 10,
    src: 'AirNav FLM (H-VORW/DME, 117.00, TACAN 117X, 38-38-57.989N 084-18-38.166W, 808.5 ft, var 04W 1990); power EST' });
  station({ id: 'MXQ', name: 'Midwest VOR/DME', kind: 'vor', cls: 'T', f: 112.90, W: 50, dme: 76, lat: 39.4296953, lon: -83.8012394, elev: 1052.0 * FT, decl: -4, epoch: 1990, every: 10,
    unusable: 'VOR UNUSBL 360-022 BLW 6000 FT', src: 'AirNav MXQ (T-VORW/DME, 112.90, TACAN 76X, 39-25-46.903N 083-48-04.462W, 1052.0 ft, var 04W 1990); power EST' });
  station({ id: 'PWF', name: 'Sporty\'s NDB', kind: 'ndb', cls: 'MHW', f: 0.245, W: 25, lat: 39.0767092, lon: -84.2154025, elev: 849.6 * FT, decl: -4, epoch: 1990, every: 8,
    unusable: 'NDB UNUSBL BYD 15 NM', src: 'AirNav PWF (MHW, 245 kHz, 25 W, 39-04-36.153N 084-12-55.449W, 849.6 ft)' });
  /* Lunken's runway 21: its localizer beyond the far end (runway 3's threshold), its glide slope's mast abeam the point the
     path meets the runway, both from the runway's own ends (AirNav KLUK) and the chart's figures */
  {
    const T21 = { lat: 39.1083577, lon: -84.4117870, elev: 475.1 * FT }, T3 = { lat: 39.0927205, lon: -84.4194940, elev: 481.1 * FT };
    const crsTrue = bearing(T21.lat, T21.lon, T3.lat, T3.lon), rwyLen = distance(T21.lat, T21.lon, T3.lat, T3.lon);
    RUNWAYS.push({ id: 'KLUK 3/21', name: '3/21', at: 'Lunken', a: T3, b: T21, len: rwyLen });
    /* (EST: a localizer stands some 1,000 ft beyond the stop end, on the centreline) */
    const setback = 1000 * FT, at = along(T3.lat, T3.lon, crsTrue, setback);
    /* (the FAA's tailored course: full scale 350 ft either side at the threshold, no wider than 6 deg in all) */
    const toThr = rwyLen + setback, width = Math.min(3, DM.atan2(350 * FT, toThr) / RAD);
    /* (the glide path meets the runway TCH / tan(theta) past the threshold; the mast EST 400 ft to the right of the approach) */
    const theta = 3.00, tch = 39 * FT, gpi = tch / DM.tan(theta * RAD), on = along(T21.lat, T21.lon, crsTrue, gpi), mast = along(on[0], on[1], wrap360(crsTrue + 90), 400 * FT);
    const lam = C0 / 330.80e6, h1 = lam / (4 * DM.sin(theta * RAD));
    station({ id: 'I-LUK', name: 'Lunken ILS runway 21', kind: 'loc', f: 110.90, W: 15, dme: 46, lat: at[0], lon: at[1], elev: T3.elev, decl: -4, epoch: 1990, every: 10,
      course: crsTrue, width, rwy: { T21, T3, len: rwyLen, crsMag: 205 },
      gs: { f: 330.80, W: 5, lat: mast[0], lon: mast[1], theta, h1, tch, gpi, elev: T21.elev },
      src: 'FAA ILS or LOC RWY 21 (Lunken): LOC/DME I-LUK 110.9, course 205, GS 3.00, TCH 39, chan 46; ends from AirNav KLUK; GS 330.80 by the ILS pairing (as recalled)' });
  }
  const byFreq = (f        , kinds          )            => STATIONS.filter((s) => kinds.indexOf(s.kind) >= 0 && Math.abs(s.f - f) < (s.kind === 'ndb' ? 0.0015 : model.chan));
  /* the station's key down at world time t (its own clock: a phase of its own) */
  function keyed(s         , t        )          {
    const u = 1.2 / model.wpm, ph = (t + hash(s.id, 7) * s.every) % s.every, k = ph / u;
    if (k > s.key.len) return false;
    for (const m of s.key.marks) if (k >= m[0] && k < m[1]) return true;
    return false;
  }

  /* ---- the laws ---- */
  /* the VOR: the radial the aeroplane is on (deg magnetic, as the station counts), and what the indicator makes of it with
     its course set: the needle (-1 full left .. +1 full right) and TO (+1), FROM (-1) or neither (0) */
  function cdiVor(radial        , obs        )                                                  {
    const d = wrap180(radial - obs), from = Math.abs(d) < 90;
    const dev = from ? -d : wrap180(radial + 180 - obs);
    const tofrom = Math.abs(Math.abs(d) - 90) < model.abeam ? 0 : from ? -1 : 1;
    return { needle: clamp(dev / model.vorFull, -1, 1), tofrom, dev };
  }
  /* the localizer's DDM at azimuth phi (rad, clockwise from the array's boresight, which looks out along the approach),
     its half course width w (rad): positive is 90 Hz, the left of the course for a pilot on the approach */
  function locDdm(phi        , w        )                               {
    const a = 0.5, x = PI * a * DM.sin(phi), xw = PI * a * DM.sin(w), k = model.locFull / (0.4 * DM.sin(xw) / DM.cos(xw));
    const c = DM.cos(x), s = DM.sin(x);
    /* (the elements' own pattern: forward a cardioid's, behind EST 20 dB down) */
    const el = Math.max(model.back, (1 + DM.cos(phi)) / 2);
    return { ddm: 0.4 * k * s / (Math.abs(c) > 1e-6 ? c : 1e-6), csb: Math.abs(c) * el };
  }
  /* the glide slope's DDM at elevation e (rad) over a ground whose reflection is R (complex [re, im]), its masts h1 and 2 h1
     (m) at lambda (m): positive is fly up (150 Hz, below the path). The two fields' ratio, by the power ratio r that sets
     the path's width. */
  function gsField(e        , h1        , lam        , R          , n        )           {
    /* the dipole at n h1 and its image: e^(j p) + R e^(-j p), p = k n h1 sin e (the phase each keeps matters: the two
       dipoles' fields are compared, not their sizes) */
    const p = (2 * PI / lam) * n * h1 * DM.sin(e), c = DM.cos(p), s = DM.sin(p);
    return [c + R[0] * c + R[1] * s, s + R[1] * c - R[0] * s];
  }
  function gsDdm(e        , h1        , lam        , R          , r        )                               {
    const L = gsField(e, h1, lam, R, 1), U = gsField(e, h1, lam, R, 2);
    const LL = L[0] * L[0] + L[1] * L[1], re = (U[0] * L[0] + U[1] * L[1]) / Math.max(LL, 1e-12);
    /* (the SBO is fed in quadrature to the CSB's own image-free phase: its in-phase share with the carrier is what the
       detector's DDM reads; at the path the upper's field is nought) */
    return { ddm: r * re, csb: Math.sqrt(LL) / 2 };
  }
  /* the ratio r that puts DDM 0.0875 at theta (1 - width) below the path (rad), over a ground R */
  function gsRatio(theta        , h1        , lam        , R          )         {
    const g = gsDdm(theta * (1 - model.gsWidth), h1, lam, R, 1);
    return g.ddm !== 0 ? (model.gsFull / 2) / g.ddm : 1;
  }
  /* the ADF's crossed loops: the bearing they read (deg from the nose, clockwise) for a wave arriving from true bearing
     brg (the way to the beacon) at an aeroplane whose body-to-NED rotation is C (wings.ts dcm) */
  function loops(brg        , C                         )         {
    /* the wave's magnetic field: level and square to its way, H = down x u (u toward the beacon) */
    const b = brg * RAD, hx = -DM.sin(b), hy = DM.cos(b);
    const a = hx * C[0] + hy * C[3], c = hx * C[1] + hy * C[4];
    return wrap360(DM.atan2(-a, c) / RAD);
  }

  /* ---- aboard: one step of a plane's receivers ---- */
  const CM = new Float64Array(9);
  const rowOf = (key        , W        , h         )      => { const R = RD(); const s = R && R.sets[key]; return s ? Object.assign({}, s, { W, ant: h != null ? Object.assign({}, s.ant, { h }) : s.ant }) : key; };
  /* where the aeroplane is on the planet: its antenna's place and height over the sea (the battle's map laid flat at its
     place, as radio.ts and the GPS read it), its height over the planet's ground there */
  function placeOf(sim     , rec     )      {
    const A = sim.atlas, K = root.CinderSky;
    if (!(A && A.where && A.when && typeof A.when.t === 'number')) return null;
    const lat0 = A.where.lat, lon0 = A.where.lon, cx = sim.map ? sim.map.w / 2 : 0, cy = sim.map ? sim.map.h / 2 : 0;
    const p = rec.p, lat = lat0 - (p.y - cy) / 111200, lon = lon0 + (p.x - cx) / (111320 * DM.cos(lat0 * RAD));
    const g0 = sim.heightAt ? sim.heightAt(cx, cy) : 0, e0 = K ? K.site(lat0, lon0).elev : 0;
    const hAsl = e0 + ((p.z || 0) - g0) + model.mast, gz = K ? K.site(lat, lon).elev : 0;
    return { lat, lon, hAsl, alt: Math.max(1, hAsl - gz), t: A.when.t + (sim.time || 0) };
  }
  /* a link's signal and noise from a station's antenna to the aeroplane's set (dBm), with any other station on the same
     frequency counted as interference */
  function hear(stns           , kindSet        , rxSet        , at     , h               , id        , f        , gsOf          )      {
    const R = RD(); if (!R || !R.link) return null;
    let best      = null, others = -Infinity;
    for (const s of stns) {
      const lat = gsOf ? s.gs.lat : s.lat, lon = gsOf ? s.gs.lon : s.lon, W = gsOf ? s.gs.W : s.W;
      const L = R.link({ lat, lon, set: rowOf(kindSet, W, h == null ? undefined : h), id: s.id + (gsOf ? ':gs' : '') }, { lat: at.lat, lon: at.lon, alt: at.alt, set: rxSet, id }, { t: at.t, f, cache: false });
      const o = { s, sig: L.signal, noise: L.noise, d: L.d, kind: L.paths[0] ? L.paths[0].kind : null };
      if (!best || o.sig > best.sig) { if (best) others = psum(others, best.sig); best = o; } else others = psum(others, o.sig);
    }
    if (best) best.noise = psum(best.noise, others);
    return best;
  }
  const psum = (a        , b        )         => a === -Infinity ? b : b === -Infinity ? a : a > b ? a + 10 * lg(1 + DM.exp((b - a) * 0.2302585092994046)) : b + 10 * lg(1 + DM.exp((a - b) * 0.2302585092994046));
  /* a meter movement's first-order settling toward its target */
  const settle = (v        , to        , dt        , tau        )         => v + (to - v) * (1 - DM.exp(-dt / Math.max(tau, 1e-3)));

  function navStep(rec     , i        , at     , dt        , t        , fresh         )       {
    const N = rec.radio.nav[i], req = (RD() && RD().sets.airNav.req) || 18;
    if (N.obs == null) N.obs = 0;
    if (N.bias == null) N.bias = (hash(String(rec.id), i + 1) * 2 - 1) * model.bias;
    const stns = at ? byFreq(N.act, ['vor', 'loc']) : [];
    let target = 0, gsT = 0, flag = true, gsFlag = true, tofrom = 0;
    if (!stns.length) { N.st = null; N.snr = null; N.radial = null; N.ddm = null; N.gsDdm = null; N.kind = null; }
    else {
      if (fresh || !N.st || N.st.f !== N.act) {
        const H = hear(stns, stns[0].kind === 'loc' ? 'loc' : 'vor', 'airNav', at, null, rec.id + ':nav' + i, N.act);
        N.st = H ? { id: H.s.id, f: N.act, sig: H.sig, noise: H.noise, d: H.d, path: H.kind } : null;
        const s0 = H && H.s;
        if (s0 && s0.kind === 'loc' && s0.gs) {
          const G = hear([s0], 'gs', 'airGs', at, s0.gs.h1, rec.id + ':gs' + i, s0.gs.f, true);
          N.gsSt = G ? { sig: G.sig, noise: G.noise } : null;
        } else N.gsSt = null;
      }
      const s = STATIONS.find((q) => N.st && q.id === N.st.id) || stns[0];
      N.kind = s.kind;
      const brg = bearing(s.lat, s.lon, at.lat, at.lon), d = distance(s.lat, s.lon, at.lat, at.lon), Ks = root.CinderSky;
      /* (the station stands on the planet's ground at its place, as its link does) */
      const el = elevation(d, (Ks ? Ks.site(s.lat, s.lon).elev : s.elev) + 4.6, at.hAsl);
      if (s.kind === 'vor') {
        /* the station's loops: the signal and the turning part's depth both fall toward the zenith */
        const ce = Math.max(0, DM.cos(el)), pat = 20 * lg(Math.max(0.1, ce)), depth = 0.3 * ce * ce;
        N.snr = N.st ? N.st.sig + pat - N.st.noise : -99;
        N.radial = wrap360(brg - s.decl + N.bias);
        const c = cdiVor(N.radial, N.obs);
        flag = N.snr < req || depth < model.cone;
        if (!flag) { target = c.needle; tofrom = c.tofrom; }
        N.ddm = null; N.gsDdm = null;
      } else {
        /* the localizer: the azimuth from its array, clockwise from its boresight (out along the approach) */
        const bore = wrap360((s.course          ) + 180), phi = wrap180(brg - bore) * RAD;
        const L = locDdm(phi, (s.width          ) * RAD);
        N.snr = N.st ? N.st.sig + 20 * lg(Math.max(1e-4, L.csb)) - N.st.noise : -99;
        N.radial = null; N.ddm = L.ddm;
        flag = N.snr < req;
        if (!flag) target = clamp(L.ddm / model.locFull, -1, 1);
        /* its glide slope, when the localizer is tuned: the elevation over the mast's ground plane */
        const g = s.gs, Rr = RD();
        if (g && N.gsSt && Rr) {
          const dg = distance(g.lat, g.lon, at.lat, at.lon), K = root.CinderSky, gz = K ? K.site(g.lat, g.lon).elev : g.elev;
          const e = elevation(dg, gz, at.hAsl), lam = C0 / (g.f * 1e6);
          const Rx = Rr.refl(Math.max(1e-4, Math.abs(e)), Rr.GROUND && K ? groundAt(g.lat, g.lon) : { eps: 15, sigma: 1e-3 }, g.f, false);
          const r = gsRatio(g.theta * RAD, g.h1, lam, Rx), G = gsDdm(e, g.h1, lam, Rx, r);
          /* (its corner reflectors look along the approach: EST cos^2 of the azimuth off it, 25 dB down behind) */
          const az = wrap180(bearing(g.lat, g.lon, at.lat, at.lon) - bore) * RAD, ca = DM.cos(az), apat = ca > 0 ? Math.max(0.056, ca * ca) : 0.056;
          N.gsDdm = G.ddm;
          N.gsSnr = N.gsSt.sig + 20 * lg(Math.max(1e-4, G.csb * apat)) - N.gsSt.noise;
          gsFlag = N.gsSnr < req;
          if (!gsFlag) gsT = clamp(G.ddm / model.gsFull, -1, 1);
          N.gsEl = e / RAD;
        } else { N.gsDdm = null; N.gsSnr = null; }
      }
      N.d = d; N.el = el / RAD;
    }
    N.flag = flag; N.gsFlag = gsFlag; N.tofrom = tofrom;
    N.cdi = settle(N.cdi || 0, target, dt, model.tau);
    N.gs = settle(N.gs || 0, gsT, dt, model.tau);
    /* the ident: heard while the signal holds; decoded once one whole has come through */
    const s = N.st ? STATIONS.find((q) => q.id === N.st.id) : null;
    if (s && !flag) { N.heard = (N.heard || 0) + dt; N.tone = keyed(s, t); N.ident = N.heard >= s.every ? s.id : null; }
    else { N.heard = 0; N.tone = false; N.ident = null; }
  }

  function adfStep(rec     , at     , dt        , t        , fresh         )       {
    const A = rec.radio.adf; if (!A) return;
    const req = (RD() && RD().sets.airAdf.req) || 6;
    const stns = at ? byFreq(A.act / 1000, ['ndb']) : [];
    let target                = null;
    if (stns.length) {
      if (fresh || !A.st || A.st.f !== A.act) {
        const H = hear(stns, 'ndb', 'airAdf', at, null, rec.id + ':adf', A.act / 1000);
        A.st = H ? { id: H.s.id, f: A.act, sig: H.sig, noise: H.noise, d: H.d } : null;
      }
      const s = STATIONS.find((q) => A.st && q.id === A.st.id) || stns[0];
      A.snr = A.st ? A.st.sig - A.st.noise : -99;
      const W = root.CinderWings;
      if (A.snr >= req && W && rec.b) {
        W.dcm(rec.b, CM);
        const brg = bearing(at.lat, at.lon, s.lat, s.lon);
        /* (the bearing's noise in the needle's own time: 1 / sqrt(2 SNR B tau) rad, drawn each half second as the noise's own) */
        const snr = DM.exp(A.snr * 0.2302585092994046), sd = 1 / Math.sqrt(2 * snr * 2500 * model.adfTau) / RAD;
        const k = Math.floor(t * 2), g = Math.sqrt(-2 * DM.ln(hash(String(rec.id), k))) * DM.cos(2 * PI * hash(String(rec.id), k + 7919));
        target = wrap360(loops(brg, CM) + sd * g);
        A.brg = brg; A.d = distance(at.lat, at.lon, s.lat, s.lon);
      }
      if (A.snr >= req) { A.heard = (A.heard || 0) + dt; A.ident = A.heard >= s.every ? s.id : null; A.tone = keyed(s, t); }
      else { A.heard = 0; A.ident = null; A.tone = false; }
    } else { A.st = null; A.snr = null; A.ident = null; A.tone = false; A.heard = 0; }
    /* the servo: slews toward its bearing, settling; with nothing to hear it parks */
    const to = target == null ? model.adfPark : target, now = A.needle == null ? model.adfPark : A.needle;
    const dlt = wrap180(to - now), want = dlt * (1 - DM.exp(-dt / model.adfTau)), lim = model.adfSlew * dt;
    A.needle = wrap360(now + clamp(want, -lim, lim));
    A.ok = target != null;
  }
  const GCACHE = new Map             ();
  function groundAt(lat        , lon        )      {
    const k = lat.toFixed(2) + ':' + lon.toFixed(2); let g = GCACHE.get(k); if (g) return g;
    const R = RD(), K = root.CinderSky, site = K ? K.site(lat, lon) : null;
    g = R && R.GROUND ? (site && site.water ? R.GROUND.sea : R.GROUND[CLIM[site ? site.clim : ''] || 'land'] || R.GROUND.land) : { eps: 15, sigma: 1e-3 };
    GCACHE.set(k, g); return g;
  }
  /* (radio.ts's climates read as ground, for the glide slope's image) */
  const CLIM                         = { ocean: 'sea', ice: 'ice', tundra: 'dry', boreal: 'land', temperate: 'wet', vir: 'wet', steppe: 'medium', desert: 'vdry', mediterranean: 'medium',
    subtropical: 'land', savanna: 'medium', rainforest: 'wet', mountain: 'dry', cloudforest: 'wet', paramo: 'land', puna: 'dry', salt: 'land', lake: 'fresh', floodforest: 'wet', marsh: 'wet' };

  /* the DME's slant range from its round trip, where both legs are heard: {nm, ok} */
  function dmeOf(s         , at     , id        )      {
    const R = RD(); if (!R || !R.link || s.dme == null) return null;
    const n = s.dme, fi = 1024 + n, fr = n <= 63 ? fi - 63 : fi + 63;
    const up = R.link({ lat: at.lat, lon: at.lon, alt: at.alt, set: 'airDme', id }, { lat: s.lat, lon: s.lon, set: 'dme', id: s.id + ':dme' }, { t: at.t, f: fi, cache: false });
    const dn = R.link({ lat: s.lat, lon: s.lon, set: 'dme', id: s.id + ':dme' }, { lat: at.lat, lon: at.lon, alt: at.alt, set: 'airDme', id }, { t: at.t, f: fr, cache: false });
    const ok = up.margin >= 0 && dn.margin >= 0;
    const K = root.CinderSky, th = distance(s.lat, s.lon, at.lat, at.lon) / RE, r1 = RE + (K ? K.site(s.lat, s.lon).elev : s.elev) + 6, r2 = RE + at.hAsl;
    /* (the chord between the two antennas over the sphere) */
    const slant = Math.sqrt(Math.max(0, r1 * r1 + r2 * r2 - 2 * r1 * r2 * DM.cos(th)));
    /* (the round trip: there and back at c, the 50 us reply delay the set takes off again) */
    const trip = 2 * slant / C0 + 50e-6;
    return { ok, nm: ok ? (trip - 50e-6) * C0 / 2 / NM : null, up: up.margin, down: dn.margin, fi, fr };
  }

  function read(sim     , rec     )       {
    const R = rec.radio; if (!R || !rec.p) return;
    if (!R.adf) R.adf = { act: 245, sby: 245 };
    if (!R.ident) R.ident = [0, 0, 0];
    const t = sim.time || 0, dt = R.navT == null ? 0 : Math.max(0, t - R.navT); R.navT = t;
    const at = R.on ? placeOf(sim, rec) : null;
    const fresh = R.navLink == null || t - R.navLink >= model.linkEvery - 1e-9;
    if (fresh) R.navLink = t;
    const tw = at ? at.t : t;
    for (let i = 0; i < R.nav.length; i++) navStep(rec, i, at, dt, tw, fresh);
    adfStep(rec, at, dt, tw, fresh);
    if (R.dme && at) {
      const s = STATIONS.find((q) => q.dme != null && Math.abs(q.f - R.nav[R.dme.nav || 0].act) < model.chan);
      R.dme.read = s && fresh ? dmeOf(s, at, rec.id + ':dme') : (s ? R.dme.read : null);
    }
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'planes.navs', reads: ['planes', 'planes.radio', 'atlas'], writes: ['planes.radio.nav'], phase: 'end', after: ['planes.radios'],
    when: (sim     ) => model.on === true && !!(sim.planes && sim.planes.length),
    run(sim     ) { for (const rec of sim.planes) read(sim, rec); },
  });

  const api = { stations: STATIONS, runways: RUNWAYS, byFreq, read, keyed, keying, bearing, distance, along, elevation, cdiVor, locDdm, gsDdm, gsRatio, gsField, loops, dmeOf, placeOf, model };
  root.CinderNavaids = api;
  if (S) S.navaids = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

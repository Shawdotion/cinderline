/* GENERATED from src/sound-air.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* sound-air.ts (The air aloft 7.38, round two): aircraft heard through the air.

   An aircraft is a sound the air carries a long way, and on the way the air does three things to it, each by what the air
   is at the place and the hour: the battle's own temperature and pressure (CinderAir.airOf: the standard day at its datum,
   or a placed battle's sky from the ground up), and the sky's humidity and wind (sky.ts humid and at). Until 7.38 every
   sound in the battle lost a flat 5 dB a kilometre to the air (sound-level.js, sound-field.js: ISO 9613-1 read at 1 kHz,
   20 C, 70 %), and the page's voices lost their top by a curve of distance alone (gunaudio.js propagation: 20 kHz e^(-d/130)).

     WHAT IT TAKES    The air's absorption by frequency, ISO 9613-1:1993 (eq. 3 to 5): the classical loss (viscosity and
                      heat conduction) and the molecular relaxation of the oxygen and the nitrogen, whose relaxation
                      frequencies rise with the water in the air:
                        alpha = 8.686 f^2 [1.84e-11 (pr/p) (T/T0)^(1/2)
                                 + (T/T0)^(-5/2) (0.01275 e^(-2239.1/T) / (frO + f^2/frO) + 0.1068 e^(-3352/T) / (frN + f^2/frN))]
                                                                                                         dB a metre
                        frO = (p/pr) (24 + 4.04e4 h (0.02 + h) / (0.391 + h))                            Hz
                        frN = (p/pr) (T/T0)^(-1/2) (9 + 280 h e^(-4.170 ((T/T0)^(-1/3) - 1)))            Hz
                        h   = RH (psat/pr) / (p/pr),  psat/pr = 10^(-6.8346 (T01/T)^1.261 + 4.6151)      % (molar)
                      f the frequency (Hz), T the air's temperature (K), p its pressure (Pa), RH its relative humidity
                      (%), T0 293.15 K, T01 273.16 K, pr 101,325 Pa. Read at the exact middle of each octave band
                      (ISO 9613-2 does the same) and summed along the ray through the air it passes, its temperature,
                      pressure and humidity at each height. A fan's whine at 4 kHz loses some 30 dB a kilometre in
                      cool air; the roar below 500 Hz loses one or two: a jet low overhead screams, the same jet eight
                      kilometres off is a rumble.
     WHERE IT BENDS   Refraction by the air's own profile, by a few rays. The effective speed of sound along the path,
                        c(z) = sqrt(gamma R T(z)) + w(z) . e
                      (gamma 1.4, R 287.053 J/(kg K), w the wind, e the horizontal direction from the aircraft to the
                      hearer), is laid in layers, straight between the heights it is read at (0 m to 18 km over the
                      ground); a ray keeps cos(theta) / c fixed (Snell's law, theta from the horizontal), so through a
                      layer of gradient g it runs dx = (sqrt(1 - xi^2 c1^2) - sqrt(1 - xi^2 c2^2)) / (g xi) and takes
                      dt = ln[(c2 / (1 + sqrt(1 - xi^2 c2^2))) / (c1 / (1 + sqrt(1 - xi^2 c1^2)))] / g, xi = cos(theta)/c.
                      The ray that reaches the hearer is found by bisection on the angle it leaves at: the direct ray,
                      or, where the air above both is faster (a night inversion, downwind), one that turns above them and
                      comes down. Its loudness is its ray tube's (Pierce 1981, Acoustics, ch. 8):
                        I = (W / 4 pi) cos(theta0) / (r |dr/dtheta0| sin(thetaR))
                      so downwind and under an inversion the rays crowd together and the sound carries; upwind and on a
                      hot afternoon they spread and lift. Beyond the furthest ray that reaches the hearer's height, where
                      the air bends sound up (the sound speed falling with height over the ray's lowest stretch: upwind,
                      a hot afternoon), there is no ray at all: the shadow, into which the sound creeps as the first mode
                      of a linear profile,
                        alpha_sh = 0.8823 (k / 2 Rc^2)^(1/3) nepers a metre,   Rc = c / |dc/dz|
                      (the first zero of Ai', 1.0188, times sin 60: Pierce 1981, ch. 9; Berry and Daigle 1988), at most
                      25 dB (EST, after the 20 to 30 dB Wiener and Keast 1959 measured upwind: the turbulence scatters
                      sound into a shadow), starting from the level at the shadow's edge: ray theory fails within a
                      wavelength or so of grazing, where the last rays' tubes spread without limit, so the lit side's
                      loss beyond spherical is held to 6 dB and run to it over the last tenth of the lit range (EST, the
                      half amplitude at a shadow's edge, as at a diffracting edge's), and the shadow begins from there:
                      the level never steps where the rays end. Where the air bends sound down (downwind, under a night
                      inversion) the rays that come down beyond the furthest turned ray's reach come off the ground and
                      turn again: a duct, along which the sound spreads over a cylinder, not a sphere (10 log10 r past
                      the furthest reach, a decibel lost at each ground reflection after the first, EST), never a shadow;
                      and its rays crowd, never spread, so their tubes give no loss beyond spherical (the tube's spreading
                      in the wind's log layer under a couple of metres is below a wavelength at 250 Hz, where ray theory
                      does not hold). Taken by the one ray alone, wind toward the hearer made an aircraft 3 to 9 dB
                      quieter than still air at 1 to 3 km, and a night inversion 8 to 20 dB quieter than a hot afternoon
                      past 4 km (the fixer's measure, round two). Caustics (where rays cross) are held to 6 dB of
                      focusing (EST: a finite frequency and the turbulence smear them).
     THE GROUND       ISO 9613-2 eq. 10 and 11, porous ground, for the aircraft's path: A_gr = 4.8 - (2 hm / d)(17 + 300 / d),
                      never below nothing (hm the path's mean height, d its length), less the ground's reflection,
                      D_Omega = 10 lg{1 + [dp^2 + (hs - hr)^2] / [dp^2 + (hs + hr)^2]} (dp the horizontal distance, hs and
                      hr the source's and the hearer's heights over the ground), the standard's own pairing: a helicopter
                      low at 2 km loses 4.5 dB to the ground and gains 3 back from it, a jet overhead gains its 3 (the
                      sources' levels at a metre are free field, EST). (The battle's level function keeps its own 3 dB.)
     WHEN AND WHENCE  A sound is heard when it arrives, from where it was made: the battle keeps where each aircraft has
                      been, every half second for 100 s (soundair.track), and a man hears the aircraft as it was a travel
                      time ago: tau solved outright for its present velocity v, |D + v tau| = c tau (D from it to him),
                      then two passes through the places it was really at. A jet eight kilometres off is heard some
                      24 s late, from a point behind where it is; one closing at Mach 0.73 is heard as it was d / (c - v)
                      ago. The page's voices have had the retarded time and the Doppler since Engines 7.0.18
                      (vehicle-voice.js, the Tap's factor); they keep them (an aircraft's now solved the same way, and
                      heard from its kept places), and the jets of the support passes now go through them too, so the
                      Doppler is applied once.
   THE SOURCES, by what makes them (octave bands 63 Hz to 8 kHz, sound power, then a level at 1 m by the angle from the
   nose; table SRC below, every figure EST unless named):
     A JET            Lighthill's eighth-power law (Lighthill 1952): the acoustic power of the jet's mixing is
                      W = eta 1/2 mdot Uj^2 with eta = K Mj^5 (K 1e-4: the U^8 law written as an efficiency, Lilley
                      1958's order), held at 1 % once the jet is well supersonic (EST: Mach-wave radiation saturates);
                      its spectrum a hump at f = St Uj / D, St 0.15 (EST, between the 90-degree and the aft peaks of Tam
                      1996's similarity spectra), rising 6 dB an octave and falling 4; aft (peak 145 degrees from the
                      nose). The fan: its power scaled as Heidmann 1975 has it, mdot dT^2, so as N1^5 (dT goes as N^2,
                      mdot as N), broadband about its blade-passing frequency B N1 / 60 with that tone and its second
                      harmonic on top, and with the fan's tips supersonic (relative tip Mach over 1, at take-off power)
                      the buzz-saw: tones at the shaft's own orders, N1 / 60 times 2 to 16, louder the more supersonic;
                      the compressor's whine at its first stage's passing frequency; all of it forward (peak 50 degrees),
                      a little aft from the bypass duct. So at idle a jet whines and at full power it roars.
     A PROPELLER      Its blade-passing frequency B n / 60 and harmonics falling some 4 dB each (Gutin's tones at a
                      helical tip Mach of 0.75 to 0.85), loudest in the plane of the disc; a turboprop's compressor
                      whine above them; a radial's exhaust at its firing rate (cylinders n / 120) below. Scaled to the
                      voices' own level at a metre (vehicle-voice.js: 132 dB a turboprop transport, 130 a 1944 twin).
     A HELICOPTER     The main rotor's blade passes (B Omega; 17.2 Hz for four blades at 258 rpm) and their harmonics
                      falling as 1/m^2, its broadband swish about 500 Hz, the tail rotor's passes (79 Hz) and harmonics,
                      the turboshafts' whine; descending at a moderate speed or in a descending turn the blades meet
                      their own tip vortices and slap (blade-vortex interaction), +8 dB in harmonics 6 to 60. From
                      rotors.ts's own types (blades, rpm, the tail's), scaled to the battle's own level at a metre
                      (rotors.ts RM.sound: an H-60 128 dB, A-weighted, working harder in the hover, idling on the ground).
   WHO HEARS          The battle's men hear an aircraft by the A-weighted level that reaches them (IEC 61672-1's weights
                      at the octaves) against the place's background (sound-level.js soundBackground) and a margin of
                      10 dB to notice it (EST, the foot of Life's noticing ramp, town-contact.js): the launcher gunner
                      who picks his tube up (manpads.ts), the guard who gives the river's alarm (mode-river.js), Pristan's
                      men and houses (life.js), each in place of a radius of 2.6 km or a flat air. The player hears each
                      aircraft's voice through a gain and a low pass from its own path, a few times a second: the gain
                      the loss at 250 Hz (where these voices' energy lies), the low pass where the air has taken 3 dB
                      more than that (vehicle-voice.js, support-audio.js).
   S.soundAirModel.on is the switch (S.livingSwitches): off, every hearer has its radius and its flat air back, and the
   voices their curve. Deterministic: the battle's maths kit for every exp, log and power; a man's hearing reads only the
   battle and the sky, never the page. */
(function (root     ) {
  'use strict';
  const DM = root.CinderDMath;
  if (!DM) return;
  const CS = root.CinderSim, SIMC = CS && CS.Simulation;

  const SA      = SIMC ? (SIMC.soundAirModel || (SIMC.soundAirModel = { on: true })) : { on: true };
  if (SIMC) { const L = SIMC.livingSwitches || (SIMC.livingSwitches = []); if (!L.includes('soundAirModel')) L.push('soundAirModel'); }
  Object.assign(SA, {
    notice: 10,          /* dB over the background a man notices an aircraft by (EST: Life's noticing ramp's foot) */
    ear: 1.5,            /* m: a man's ears over the ground */
    keep: 100,           /* s of where each aircraft has been */
    every: 0.5,          /* s between its places kept */
    shadowCap: 25,       /* dB: the most a shadow takes (EST, after Wiener and Keast 1959) */
    focusCap: 6,         /* dB: the most a caustic gives (EST) */
    edgeLoss: 6,         /* dB beyond spherical at a shadow's edge, where its creeping loss starts (EST) */
    hopLoss: 1,          /* dB lost at each ground reflection of a duct after the first (EST) */
    refBand: 2,          /* the band a voice's gain is read at (250 Hz) */
    stats: { paths: 0, rays: 0, shadows: 0, turned: 0, columns: 0, ms: 0, cached: 0, asked: 0 },
  });
  const on = ()          => SA.on !== false;
  const now = ()         => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());

  /* ---- the bands --------------------------------------------------------------------------------------------------- */
  const BANDS = [63, 125, 250, 500, 1000, 2000, 4000, 8000];
  /* their exact middles (ISO 266: 1000 x 10^(3k/10)), where the absorption is read */
  const FM = [63.096, 125.89, 251.19, 501.19, 1000, 1995.3, 3981.1, 7943.3];
  const NB = 8;
  /* IEC 61672-1's A-weighting at the octaves (dB) */
  const AW = [-26.2, -16.1, -8.6, -3.2, 0, 1.2, 1.0, -1.1];
  const GAMMA = 1.4, R_AIR = 287.053, C0 = 340.29;
  const bandOf = (f        )         => { if (!(f > 44.5 && f < 11220)) return -1; const k = Math.round(DM.ln(f / 63.096) / DM.ln(2)); return k < 0 ? 0 : k > 7 ? 7 : k; };
  const dB = (w        )         => (w > 0 ? 10 * DM.log10(w) : -Infinity);
  const smooth01 = (x        )         => { const k = x < 0 ? 0 : x > 1 ? 1 : x; return k * k * (3 - 2 * k); };
  /* the A-weighted sum of band levels (dB) */
  function levelA(L                   )         { let e = 0; for (let b = 0; b < NB; b++) if (L[b] > -200) e += DM.pow(10, (L[b] + AW[b]) / 10); return dB(e); }
  function levelZ(L                   )         { let e = 0; for (let b = 0; b < NB; b++) if (L[b] > -200) e += DM.pow(10, L[b] / 10); return dB(e); }

  /* ---- ISO 9613-1 ----------------------------------------------------------------------------------------------------- */
  /* The air's absorption (dB a metre) at frequency f (Hz), temperature T (K), pressure p (Pa), relative humidity rh (0-1). */
  function alpha(f        , T        , p        , rh        )         {
    const pr = p / 101325, tr = T / 293.15;
    const psat = DM.pow(10, -6.8346 * DM.pow(273.16 / T, 1.261) + 4.6151);
    const h = Math.max(0, rh) * 100 * psat / pr;
    const frO = pr * (24 + 4.04e4 * h * (0.02 + h) / (0.391 + h));
    const frN = pr / Math.sqrt(tr) * (9 + 280 * h * DM.exp(-4.170 * (DM.pow(tr, -1 / 3) - 1)));
    const f2 = f * f;
    return 8.686 * f2 * (1.84e-11 / pr * Math.sqrt(tr) + DM.pow(tr, -2.5) * (0.01275 * DM.exp(-2239.1 / T) / (frO + f2 / frO) + 0.1068 * DM.exp(-3352 / T) / (frN + f2 / frN)));
  }
  function alphas(T        , p        , rh        , out               )               {
    const o = out || new Float64Array(NB);
    for (let b = 0; b < NB; b++) o[b] = alpha(FM[b], T, p, rh);
    return o;
  }

  /* ---- the air of a battle, a minute at a time ------------------------------------------------------------------- */
  /* The heights the column is read at (m over the ground), and the battle's humidity when the sky does not know it: the
     weather's, a fair day's 60 % (EST, a temperate afternoon's), more by night as the air cools at the same vapour
     (EST +20 %), near saturation in rain, snow and fog. */
  const HS = [0, 2, 5, 10, 20, 40, 80, 150, 300, 500, 800, 1200, 1800, 2500, 3500, 5000, 7000, 9000, 11000, 14000, 18000];
  const NZ = HS.length;
  const RH_WEATHER                         = { CLEAR: 0.6, OVERCAST: 0.75, CLOUDY: 0.75, RAIN: 0.95, STORM: 0.95, SNOWFALL: 0.9, SNOW: 0.9, FOG: 1, MIST: 0.98 };
  function rhOf(sim     )         {
    const base = RH_WEATHER[sim && sim.weather] ?? 0.65, tod = sim && sim.timeOfDay;
    return Math.min(1, base + (tod === 'night' ? 0.2 : tod === 'dusk' ? 0.1 : 0));
  }
                                                                                                                                                                                           
  const COLS = new WeakMap                       ();
  const AO      = { h: 0, H: 0, T: 0, p: 0, rho: 0, a: 0, sigma: 0 }, HO      = { T: 0, p: 0, e: 0, td: 0, rh: 0, q: 0 }, KO      = {};
  function placeOf(sim     )      {
    const A = root.CinderAir, st = A && A.skyOf ? A.skyOf(sim) : null;
    return st && root.CinderSky ? st : null;
  }
  /* The column at battle time t's minute: temperature and pressure (the battle's own air), humidity and wind (the sky's
     where the battle is placed; else the weather's humidity and the battle's own wind on its log profile, held above a
     kilometre as air.ts holds it), the adiabatic speed of sound, and the absorption by band. */
  function column(sim     , t        )      {
    const minute = Math.floor((t || 0) / 60), tm = minute * 60;
    let M = COLS.get(sim);
    if (!M) { M = new Map(); COLS.set(sim, M); }
    let c = M.get(minute);
    if (c) return c;
    const t0 = now();
    for (const k of M.keys()) if (k < minute - 1 || k > minute + 1) M.delete(k);
    const A = root.CinderAir, K = root.CinderSky, st = placeOf(sim);
    const zg = sim && sim.heightAt && sim.map ? sim.heightAt(sim.map.w / 2, sim.map.h / 2) || 0 : 0;
    c = { minute, zg, T: new Float64Array(NZ), p: new Float64Array(NZ), rh: new Float64Array(NZ), wx: new Float64Array(NZ), wy: new Float64Array(NZ), ca: new Float64Array(NZ), al: new Float64Array(NZ * NB), placed: !!st };
    const w = sim && sim.wind || {}, wx0 = +w.x || 0, wy0 = +w.y || 0, rh0 = rhOf(sim);
    const z0 = A && A.roughness ? A.roughness(sim) : 0.05, datum = A && A.datumOf ? A.datumOf(sim) : 0;
    for (let k = 0; k < NZ; k++) {
      const z = zg + HS[k];
      let T = 288.15 - 0.0065 * z, p = 101325 * DM.pow(T / 288.15, 5.2559);
      if (A && A.airOf) { A.airOf(sim, z, AO, tm); T = AO.T; p = AO.p; }
      else if (A && A.at) { A.at(datum + z, 0, AO); T = AO.T; p = AO.p; }
      let rh = rh0, wx = 0, wy = 0;
      if (st) {
        const tw = st.t0 + tm, hASL = datum + z;
        if (K.humid) rh = K.humid(st.lat, st.lon, hASL, tw, HO).rh;
        const a = K.at(st.lat, st.lon, Math.max(hASL, datum + zg + 2), Math.floor(tw / 60) * 60, KO);
        wx = a.u; wy = -a.v;
      } else {
        const hh = Math.min(1000, Math.max(2, HS[k])), s = A && A.share ? A.share(hh, z0) : Math.max(0.05, DM.ln(hh / z0) / DM.ln(10 / z0));
        wx = wx0 * s; wy = wy0 * s;
      }
      c.T[k] = T; c.p[k] = p; c.rh[k] = Math.max(0.01, Math.min(1, rh)); c.wx[k] = wx; c.wy[k] = wy;
      c.ca[k] = Math.sqrt(GAMMA * R_AIR * T);
      for (let b = 0; b < NB; b++) c.al[k * NB + b] = alpha(FM[b], T, p, c.rh[k]);
    }
    M.set(minute, c);
    SA.stats.columns++; SA.stats.ms += now() - t0;
    return c;
  }

  /* the adiabatic speed of sound (m/s) at z over the battle's ground in a column, straight between its heights */
  function caAt(col     , z        )         {
    if (z <= 0) return col.ca[0];
    let k = 0; while (k < NZ - 2 && HS[k + 1] <= z) k++;
    return col.ca[k] + (col.ca[k + 1] - col.ca[k]) * Math.min(1, (z - HS[k]) / (HS[k + 1] - HS[k]));
  }

  /* ---- rays ----------------------------------------------------------------------------------------------------------- */
  /* A profile along one bearing: heights over the hearer's ground and the effective speed of sound there. Kept on the
     column by the bearing to the nearest 2 degrees (a wind of 10 m/s moves c by 0.002 m/s across that). */
                                                               
  const HSA = Float64Array.from(HS), PROFS = new WeakMap                        ();
  function profile(col     , ex        , ey        )       {
    let M = PROFS.get(col);
    if (!M) { M = new Map(); PROFS.set(col, M); }
    const k = Math.round(DM.atan2(ey, ex) * 90 / Math.PI);
    let P = M.get(k);
    if (P) return P;
    const a = k * Math.PI / 90, cx = DM.cos(a), cy = DM.sin(a), c = new Float64Array(NZ);
    for (let i = 0; i < NZ; i++) c[i] = col.ca[i] + col.wx[i] * cx + col.wy[i] * cy;
    P = { h: HSA, c, col };
    M.set(k, P);
    return P;
  }
  function cAt(P      , z        )         {
    const h = P.h;
    if (z <= 0) return P.c[0];
    if (z >= h[NZ - 1]) return P.c[NZ - 1];
    let k = 0; while (k < NZ - 2 && h[k + 1] <= z) k++;
    return P.c[k] + (P.c[k + 1] - P.c[k]) * (z - h[k]) / (h[k + 1] - h[k]);
  }
  function cMax(P      , za        , zb        )         {
    let m = Math.max(cAt(P, za), cAt(P, zb));
    for (let k = 0; k < NZ; k++) if (P.h[k] > za && P.h[k] < zb && P.c[k] > m) m = P.c[k];
    return m;
  }
  /* One monotone stretch of a ray between heights za < zb with invariant xi: adds [dx, dt, ds] into o, and the
     absorption by band into ab (when given); false where the ray would turn inside it. Through a layer from c1 to c2
     dx = (s1 - s2) / (g xi), written as xi (c1 + c2) dz / (s1 + s2) (the same, since c2 - c1 = g dz), which needs no
     care as g goes to nothing and loses nothing to cancellation for steep rays; s = sqrt(1 - xi^2 c^2) = sin(theta). */
  const ALM = new Float64Array(NB);
  function seg(P      , za        , zb        , xi        , o          , ab                     )          {
    if (zb <= za) return true;
    const h = P.h, cc = P.c;
    let k = 0; while (k < NZ - 2 && h[k + 1] <= za) k++;
    let z1 = za, c1 = cAt(P, za);
    while (z1 < zb - 1e-9) {
      while (k < NZ - 2 && h[k + 1] <= z1 + 1e-9) k++;
      const top = h[k + 1] > z1 ? h[k + 1] : Infinity, z2 = top < zb ? top : zb;
      const c2 = z2 === top ? cc[k + 1] : cAt(P, z2), dz = z2 - z1;
      const q1 = 1 - xi * xi * c1 * c1, q2 = 1 - xi * xi * c2 * c2;
      if (q1 <= 0 || q2 <= 0) return false;
      const s1 = Math.sqrt(q1), s2 = Math.sqrt(q2), dx = xi * (c1 + c2) * dz / (s1 + s2);
      o[0] += dx;
      if (ab) {
        const g = (c2 - c1) / dz;
        const dt = Math.abs(g) * dz < 1e-7 * c1 ? dz / (c1 * s1) : DM.ln((c2 * (1 + s1)) / (c1 * (1 + s2))) / g;
        const ds = Math.sqrt(dx * dx + dz * dz);
        o[1] += dt; o[2] += ds;
        alAt(P.col, (z1 + z2) / 2, ALM);
        for (let b = 0; b < NB; b++) ab[b] += ALM[b] * ds;
      }
      z1 = z2; c1 = c2;
    }
    return true;
  }
  function alAt(col     , z        , o              )       {
    if (z <= 0) { for (let b = 0; b < NB; b++) o[b] = col.al[b]; return; }
    let k = 0; while (k < NZ - 2 && HS[k + 1] <= z) k++;
    const a = Math.min(1, (z - HS[k]) / (HS[k + 1] - HS[k]));
    for (let b = 0; b < NB; b++) o[b] = col.al[k * NB + b] + (col.al[(k + 1) * NB + b] - col.al[k * NB + b]) * a;
  }
  /* The stretch up from zb to where the ray turns (c = 1/xi), and how high that is; null if it never turns below the top. */
  function toTurn(P      , zb        , xi        , o          , ab                     )                {
    const ct = 1 / xi, h = P.h;
    let z1 = zb, c1 = cAt(P, zb);
    if (c1 >= ct) return null;
    while (z1 < h[NZ - 1]) {
      let k = 0; while (k < NZ - 2 && h[k + 1] <= z1 + 1e-9) k++;
      const z2 = h[k + 1] > z1 ? h[k + 1] : h[NZ - 1], c2 = cAt(P, z2);
      if (c2 >= ct) {
        const g = (c2 - c1) / (z2 - z1), zt = z1 + (ct - c1) / g, s1 = Math.sqrt(Math.max(0, 1 - xi * xi * c1 * c1)), dx = s1 / (g * xi);
        o[0] += dx;
        if (ab) {
          const dt = DM.ln(ct * (1 + s1) / c1) / g, dz = zt - z1, ds = Math.sqrt(dx * dx + dz * dz);
          o[1] += dt; o[2] += ds;
          alAt(P.col, (z1 + zt) / 2, ALM);
          for (let b = 0; b < NB; b++) ab[b] += ALM[b] * ds;
        }
        return zt;
      }
      if (!seg(P, z1, z2, xi, o, ab)) return null;
      z1 = z2; c1 = c2;
    }
    return null;
  }
  const O3 = [0, 0, 0];
  /* the horizontal reach of the direct ray leaving the source (height zs) at angle th from the horizontal toward zr */
  function rDirect(P      , zs        , zr        , th        )         {
    const xi = DM.cos(th) / cAt(P, zs);
    O3[0] = 0; O3[1] = 0; O3[2] = 0;
    return seg(P, Math.min(zs, zr), Math.max(zs, zr), xi, O3, null) ? O3[0] : NaN;
  }
  /* ...and of a ray leaving upward at th that turns above both ends and comes down to zr */
  function rTurned(P      , zs        , zr        , th        )         {
    const xi = DM.cos(th) / cAt(P, zs), lo = Math.min(zs, zr), hi = Math.max(zs, zr);
    O3[0] = 0; O3[1] = 0; O3[2] = 0;
    if (!seg(P, lo, hi, xi, O3, null)) return NaN;
    const a = O3[0];
    O3[0] = 0;
    if (toTurn(P, hi, xi, O3, null) == null) return NaN;
    return a + 2 * O3[0];
  }
  /* where f(th) = R between a and b (f(a) - R and f(b) - R of opposite signs), by bisection */
  function root2(f                        , a        , b        , R        , n        )         {
    let fa = f(a) - R;
    for (let i = 0; i < n; i++) {
      const m = (a + b) / 2, fm = f(m) - R;
      if (!Number.isFinite(fm)) { b = m; continue; }
      if ((fm < 0) === (fa < 0)) { a = m; fa = fm; } else b = m;
    }
    return (a + b) / 2;
  }

  /* The path from a source at (sx, sy, sz) to a hearer at (hx, hy, hz) (battle metres; z over the datum) at battle time t:
     {R the straight distance, r the horizontal, tau the travel time (s), kind 'direct' | 'turned' | 'shadow', div the
     ray tube's spreading (dB against a metre), refr (div less 20 log10 R: + is a loss), abs and shadow by band (dB),
     ground (dB), E by band (all the loss beyond spherical spreading, dB), theta0 and thetaR (rad from the horizontal)}. */
                                                                                                                                                                                                                    
  function path(sim     , sx        , sy        , sz        , hx        , hy        , hz        , t        )       {
    SA.stats.paths++;
    const col = column(sim, t);
    const zgr = sim && sim.heightAt && sim.map ? sim.heightAt(Math.max(0, Math.min(sim.map.w, hx)), Math.max(0, Math.min(sim.map.h, hy))) || 0 : 0;
    const dx = hx - sx, dy = hy - sy, r = Math.max(0.5, Math.sqrt(dx * dx + dy * dy)), ex = dx / r, ey = dy / r;
    let zr = Math.max(0.5, hz - zgr), zs = Math.max(0.5, sz - zgr);
    if (Math.abs(zs - zr) < 1) zs = zr + 1;
    const R = Math.sqrt(r * r + (zs - zr) * (zs - zr));
    const P = profile(col, ex, ey), cs = cAt(P, zs), cr = cAt(P, zr), lo = Math.min(zs, zr), hi = Math.max(zs, zr);
    const out       = { R, r, tau: R / ((cs + cr) / 2), kind: 'direct', div: 20 * DM.log10(R), refr: 0, abs: new Float64Array(NB), shadow: new Float64Array(NB), ground: 0, E: new Float64Array(NB), theta0: 0, thetaR: 0, s: R };
    const cm = cMax(P, lo, hi), sgn = zs > zr ? -1 : 1;
    let thMin = DM.acos(Math.min(1, cs / cm)) + 1e-7;
    const fD = (a        )         => rDirect(P, zs, zr, a);
    /* (the limiting direct ray: where the one grazing the fastest air between the ends cannot be followed, the first a
       little steeper that can) */
    let rLim = fD(thMin);
    for (let i = 0; i < 8 && !Number.isFinite(rLim); i++) { thMin += 1e-5 * DM.pow(4, i); rLim = fD(thMin); }
    /* which way the air bends sound over the lowest stretch above the lower end (EST: 200 m, or the ends' gap): down where
       the sound speed rises with height there */
    const zt = lo + Math.min(200, Math.max(20, hi - lo)), gLow = (cAt(P, zt) - cAt(P, lo)) / (zt - lo), down = gLow > 0;
    let cTop = cm; for (let k = 0; k < NZ; k++) if (P.h[k] > hi && P.c[k] > cTop) cTop = P.c[k];
    const turns = cTop > cm * (1 + 1e-6);
    let th = NaN, kind = '', from = thMin, edge = 0, rMax = 0, aMax = NaN;
    if (!(rLim < r)) { th = root2(fD, thMin, Math.PI / 2, r, 40); kind = 'direct'; if (!turns) edge = smooth01((r - 0.9 * rLim) / (0.1 * rLim)); }
    else {
      /* a ray that turns above both: launched upward, through the stretch between them and on until the air is fast
         enough to turn it; scanned from the lowest turning ray up, the first that reaches as far as the hearer, and the
         farthest any reaches */
      if (turns) {
        const fT = (a        )         => rTurned(P, zs, zr, a);
        const a0 = thMin, a1 = DM.acos(Math.min(1, cs / cTop)) - 1e-7, N = 16;
        let pa = a0, pr = fT(a0);
        if (Number.isFinite(pr)) { rMax = pr; aMax = a0; }
        for (let i = 1; i <= N && a1 > a0; i++) {
          const a = a0 + (a1 - a0) * i / N, ra = fT(a);
          if (Number.isFinite(ra) && ra > rMax) { rMax = ra; aMax = a; }
          if (!kind && Number.isFinite(pr) && Number.isFinite(ra) && (pr - r) * (ra - r) <= 0) { th = root2(fT, pa, a, r, 36); kind = 'turned'; from = pa; }
          pa = a; pr = ra;
        }
      }
      if (!kind && turns && rMax > 0 && r > rMax) {
        /* the duct: past the farthest turned ray, the sound carried on along the ground between it and the air above,
           over a cylinder from that ray's own level */
        kind = 'duct';
        const d = 1e-4, fT = (a        )         => rTurned(P, zs, zr, a), ra = fT(aMax - d), rb = fT(aMax + d);
        const dr = Number.isFinite(ra) && Number.isFinite(rb) ? Math.abs(rb - ra) / (2 * d) : Number.isFinite(ra) ? Math.abs(rMax - ra) / d : Number.isFinite(rb) ? Math.abs(rb - rMax) / d : NaN;
        const xi = DM.cos(aMax) / cs, sr = Math.sqrt(Math.max(0, 1 - xi * xi * cr * cr)), c0 = DM.cos(aMax), sph = 20 * DM.log10(Math.sqrt(rMax * rMax + (zs - zr) * (zs - zr)));
        let rf = dr > 0 && sr > 0 && c0 > 0 ? 10 * DM.log10(rMax * dr * sr / c0) - sph : -SA.focusCap;
        rf = Math.max(-SA.focusCap, Math.min(down ? 0 : SA.edgeLoss, Number.isFinite(rf) ? rf : 0));
        const n = r / rMax;
        out.refr = rf - 10 * DM.log10(n) + SA.hopLoss * (n - 1);
        SA.stats.ducts = (SA.stats.ducts || 0) + 1;
      }
      if (!kind) {
        kind = 'shadow';
        /* how deep into the shadow, from the lit side's level at its edge, and the curvature of the air that bends sound up
           over the stretch its last ray grazes: the lowest 200 m above the lower end where the sound speed falls with
           height there, else the stretch from the fastest air between the ends up to the higher (a source over a duct,
           whose rays cannot enter it), EST */
        let g = -gLow, cc = cAt(P, lo);
        if (!(g > 0)) { let zm = lo; for (let k = 0; k < NZ; k++) if (P.h[k] > lo && P.h[k] < hi && P.c[k] >= cm - 1e-9) zm = P.h[k]; cc = cAt(P, zm); g = hi > zm + 1 ? (cc - cAt(P, hi)) / (hi - zm) : 0; }
        const dsh = r - rLim, Rc = Math.max(500, cc / Math.max(1e-6, g));
        for (let b = 0; b < NB; b++) {
          const k = 2 * Math.PI * FM[b] / cc, a = 0.8823 * DM.cbrt(k / (2 * Rc * Rc));
          out.shadow[b] = Math.min(SA.shadowCap, 8.686 * a * dsh);
        }
        out.refr = SA.edgeLoss;
        SA.stats.shadows++;
      }
    }
    if (kind === 'direct' || kind === 'turned') {
      const fr = kind === 'direct' ? fD : (a        )         => rTurned(P, zs, zr, a);
      const xi = DM.cos(th) / cs;
      const o = [0, 0, 0], ab = out.abs;
      if (kind === 'direct') seg(P, lo, hi, xi, o, ab);
      else { seg(P, lo, hi, xi, o, ab); const o2 = [0, 0, 0], ab2 = new Float64Array(NB); toTurn(P, hi, xi, o2, ab2); o[1] += 2 * o2[1]; o[2] += 2 * o2[2]; for (let b = 0; b < NB; b++) ab[b] += 2 * ab2[b]; }
      out.tau = o[1]; out.s = o[2];
      /* the ray tube: r |dr/dtheta0| sin(thetaR) / cos(theta0), the derivative by a small step either side */
      const d = Math.min(1e-4, Math.max(1e-8, (th - from) / 3)), ra = fr(th - d), rb = fr(th + d);
      const drdt = Number.isFinite(ra) && Number.isFinite(rb) ? Math.abs(rb - ra) / (2 * d) : NaN;
      const sr = Math.sqrt(Math.max(0, 1 - xi * xi * cr * cr)), c0 = DM.cos(th);
      let div = drdt > 0 && sr > 0 && c0 > 0 ? 10 * DM.log10(r * drdt * sr / c0) : NaN;
      const sph = 20 * DM.log10(R);
      if (!Number.isFinite(div)) div = sph;
      div = Math.max(sph - SA.focusCap, Math.min(sph + (down ? 0 : SA.edgeLoss), div));
      /* (over the last tenth of the lit range before a shadow, run to the edge's loss, from which the shadow starts) */
      if (edge > 0) div += (sph + SA.edgeLoss - div) * edge;
      out.div = div; out.refr = div - sph;
      out.theta0 = th * (kind === 'direct' ? sgn : 1); out.thetaR = DM.atan2(Math.min(1, sr), Math.sqrt(Math.max(0, 1 - sr * sr)));
      if (kind === 'turned') SA.stats.turned++;
      SA.stats.rays++;
    } else {
      /* the straight line's air, at eight points along it (a duct's and a shadow's) */
      out.div = 20 * DM.log10(R) + out.refr;
      const ds = R / 8;
      for (let i = 0; i < 8; i++) { alAt(col, lo + (hi - lo) * (i + 0.5) / 8, ALM); for (let b = 0; b < NB; b++) out.abs[b] += ALM[b] * ds; }
      out.tau = R / ((cs + cr) / 2);
      out.theta0 = DM.atan2(zr - zs, r); out.thetaR = Math.abs(out.theta0);
    }
    out.kind = kind;
    /* the ground, ISO 9613-2 eq. 10, less its reflection, eq. 11 */
    const hm = (zs + zr) / 2, dd = Math.max(1, R);
    out.ground = Math.max(0, 4.8 - (2 * hm / dd) * (17 + 300 / dd)) - 10 * DM.log10(1 + (r * r + (zs - zr) * (zs - zr)) / (r * r + (zs + zr) * (zs + zr)));
    for (let b = 0; b < NB; b++) out.E[b] = out.abs[b] + out.refr + out.shadow[b] + out.ground;
    return out;
  }

  /* ---- the sources -------------------------------------------------------------------------------------------------- */
  /* Directivity, dB against the sphere's mean, by the angle psi from the nose (degrees): a jet's mixing aft, a fan's
     inlet forward with its bypass duct a little aft, a propeller's disc, and none (EST shapes, after the jet's and the
     fan's directivities in SAE ARP 876 and Heidmann 1975). Each is made to average to nothing over the sphere. */
  const DIRS                                        = {
    jet: (p) => -4 + 10 * DM.exp(-((p - 145) / 30) * ((p - 145) / 30)),
    fan: (p) => 10 * DM.log10(DM.pow(10, (-8 + 12 * DM.exp(-((p - 50) / 35) * ((p - 50) / 35))) / 10) + DM.pow(10, (-10 + 9 * DM.exp(-((p - 125) / 30) * ((p - 125) / 30))) / 10)),
    prop: (p) => -5 + 7 * DM.exp(-((p - 100) / 40) * ((p - 100) / 40)),
    omni: () => 0,
  };
  const DIRN                         = {};
  for (const k in DIRS) { let s = 0; const n = 180; for (let i = 0; i < n; i++) { const p = (i + 0.5) * 180 / n; s += DM.pow(10, DIRS[k](p) / 10) * DM.sin(p * Math.PI / 180) * Math.PI / n; } DIRN[k] = -10 * DM.log10(s / 2); }
  const DI = (k        , psi        )         => DIRS[k](psi) + DIRN[k];

  /* A hump of power spread over the bands: rising as (f/fp)^lo below its peak and falling as (f/fp)^-hi above, shared
     out so the whole spectrum (16 Hz to 32 kHz) holds W; the bands 63 Hz to 8 kHz keep their shares. */
  function hump(out              , W        , fp        , lo        , hi        )       {
    let tot = 0; const sh           = [];
    for (let k = -2; k <= 9; k++) { const x = 63.096 * DM.pow(2, k) / fp, s = 2 / (DM.pow(x, -lo) + DM.pow(x, hi)); sh.push(s); tot += s; }
    for (let b = 0; b < NB; b++) out[b] += W * sh[b + 2] / tot;
  }
  function tone(out              , W        , f        )       { const b = bandOf(f); if (b >= 0) out[b] += W; }
  /* Harmonics m = m0..m1 of f0, the m-th's power w(m), together holding W. */
  function tones(out              , W        , f0        , m0        , m1        , w                       )       {
    let tot = 0; for (let m = m0; m <= m1; m++) tot += w(m);
    for (let m = m0; m <= m1; m++) tone(out, W * w(m) / tot, f0 * m);
  }

  /* The sources' figures (EST unless named). A jet: a single-engined strike fighter's low-bypass turbofan with reheat
     (F100/F110 class): its nozzle (m), the jet's velocity (m/s) and mass flow (kg/s) at idle, military and full reheat;
     the fan's first stage (blades, N1 at military, tip radius), idle at 62 % N1; the HP compressor's first stage; the
     fan's power at military power against its jet's (dB). Propellers and rotors take their figures from their owners. */
  const SRC      = {
    jet: { D: 0.80, Dab: 1.0, U: [280, 650, 1050], mdot: [30, 115, 120], St: 0.15, K: 1e-4, etaMax: 0.01,
      fan: { B: 32, N1: 10400, r: 0.44, idle: 0.62, under: 18, Max: 0.5 }, hpc: { B: 40, N2: 13450, under: 6 } },
    paranow: { props: 4, B: 4, rpm: 1020, fall: 4, whine: 5800, whineDb: -14, bb: 250, bbDb: -6, dB: 132 },
    para44: { props: 2, B: 3, rpm: 1519, fall: 3.5, fire: 315, fireDb: -2, bb: 200, bbDb: -8, dB: 130 },
    heli: { B: 4, rpm: 258, tail: { B: 4, rpm: 1190 }, dB: 128 },
  };
  /* (Ears 7.161) A propeller's tones by Gutin's law (1936). Each blade carries its share of the thrust and of the
     torque round with it, and to a hearer that turning loading is a pressure that comes again at every blade's pass,
     so its tones are the harmonics of the blade passing, m B Omega:
       p_m = m B Omega / (2 sqrt2 pi c r) * | Q c / (Omega Re^2) - T cos(theta) | * J_mB(m B Omega Re sin(theta) / c)
     rms pascals at r m, theta from the propeller's axis ahead (the thrust's term takes from the torque's ahead of the
     disc and adds behind it), Re the radius the loading acts at (0.8 R, the usual), J the Bessel function of the first
     kind of order m B. In the disc's plane the torque alone counts; along the axis nothing does (J of nothing is
     nothing). The Bessel function is what makes slow tips quiet: its argument is m B times the tips' Mach number at Re,
     and J_n(x) is small for x well under n, so each harmonic falls away fast when the tips are slow and slowly as they
     near the speed of sound. Thickness noise (the blades' own volume pushed aside) is not in Gutin's law: (Low pass)
     thickness, below.
     o: B blades, R m, rpm, T N, Q N m (the propeller's own, the body's states), theta rad, r m, c m/s, M harmonics. */
  function besselJ(n        , x        )         {
    /* (1/pi) integral over 0..pi of cos(n t - x sin t), by Simpson's rule with enough steps for the wiggles */
    const N = 2 * Math.ceil((24 + 2 * (n + Math.abs(x))) / 2), h = Math.PI / N;
    let s = 0;
    for (let i = 0; i <= N; i++) { const t = i * h, v = DM.cos(n * t - x * DM.sin(t)); s += (i === 0 || i === N ? 1 : i % 2 ? 4 : 2) * v; }
    return s * h / 3 / Math.PI;
  }
  function gutin(o     )           {
    const c = o.c || C0, W = Math.max(1e-6, o.rpm * Math.PI / 30), Re = 0.8 * o.R, r = o.r || 1, th = o.theta == null ? Math.PI / 2 : o.theta, out           = [];
    const load = Math.abs(o.Q * c / (W * Re * Re) - o.T * DM.cos(th));
    for (let m = 1; m <= (o.M || 10); m++) {
      const k = m * o.B, x = k * W * Re * DM.sin(th) / c;
      out.push(k * W / (2 * Math.SQRT2 * Math.PI * c * r) * load * Math.abs(besselJ(k, x)));
    }
    return out;
  }
  /* each harmonic's power (W) all round: its intensity p^2 / (rho c) over the sphere at 1 m, theta from 0 to pi */
  function gutinPower(o     , rho         )           {
    const rc = (rho || 1.225) * (o.c || C0), M = o.M || 10, Wm = new Array(M).fill(0), N = 36;
    for (let i = 0; i < N; i++) {
      const th = (i + 0.5) * Math.PI / N, p = gutin(Object.assign({}, o, { theta: th, r: 1 })), dA = 2 * Math.PI * DM.sin(th) * Math.PI / N;
      for (let m = 0; m < M; m++) Wm[m] += p[m] * p[m] / rc * dA;
    }
    return Wm;
  }
  /* (Low pass) Thickness noise, the part Gutin's law leaves out: each blade's own volume pushed aside as it turns, a
     monopole at every section, its tones the same harmonics of the blade passing (Deming 1940; as Hanson 1980 has it for a
     compact chord, far off):
       p_m = rho0 (m B Omega)^2 B / (2 sqrt2 pi r) * | integral A(rho) J_mB(m B Omega rho sin(theta) / c) drho |   Pa rms
     A the area of the blade's section at radius rho (an aerofoil's, 0.68 of its chord times its thickness), from the hub
     to the tip. It grows as (m B Omega)^2 where the loading's grows as m B Omega, and its Bessel function, read out to the
     tip, holds up as the tips near the speed of sound: so a fast propeller's high harmonics are its thickness's, the rasp
     that turns to a scream (a Harvard's on its take-off roll, a Spitfire's in a fast pass). The 172 at full power: its
     first harmonic some 10 dB under the loading's, its fourth level with it, above that its own. The sections (EST, a
     propeller's usual): chord 0.15 R, thickness 20 % of the chord at 0.2 R thinning to 6 % at the tip, hub 0.25 R.
     o as gutin's (B, R, rpm, theta, r, c, M). */
  const BLADE = { chord: 0.15, tRoot: 0.2, tTip: 0.06, hub: 0.25, area: 0.68, n: 16, rho: 1.225 };
  function thickness(o     )           {
    const c = o.c || C0, W = Math.max(1e-6, o.rpm * Math.PI / 30), r = o.r || 1, th = o.theta == null ? Math.PI / 2 : o.theta, R = o.R, out           = [];
    const ch = BLADE.chord * R, n = BLADE.n, dr = (1 - BLADE.hub) * R / n, st = DM.sin(th);
    for (let m = 1; m <= (o.M || 10); m++) {
      const k = m * o.B; let s = 0;
      for (let i = 0; i < n; i++) {
        const x = BLADE.hub + (i + 0.5) * (1 - BLADE.hub) / n, f = Math.max(0, Math.min(1, (x - 0.2) / 0.8)), tc = BLADE.tRoot + (BLADE.tTip - BLADE.tRoot) * f;
        s += BLADE.area * ch * ch * tc * besselJ(k, k * W * x * R * st / c) * dr;
      }
      out.push((o.rho || BLADE.rho) * (k * W) * (k * W) * o.B * Math.abs(s) / (2 * Math.SQRT2 * Math.PI * r));
    }
    return out;
  }
  /* its harmonics' power all round, as gutinPower */
  function thicknessPower(o     , rho         )           {
    const rc = (rho || 1.225) * (o.c || C0), M = o.M || 10, Wm = new Array(M).fill(0), N = 36;
    for (let i = 0; i < N; i++) {
      const th = (i + 0.5) * Math.PI / N, p = thickness(Object.assign({}, o, { theta: th, r: 1 })), dA = 2 * Math.PI * DM.sin(th) * Math.PI / N;
      for (let m = 0; m < M; m++) Wm[m] += p[m] * p[m] / rc * dA;
    }
    return Wm;
  }
  /* A propeller's tones in the plane of its disc, where they are loudest (Pa rms at 1 m, harmonic by harmonic): the
     loading's (Gutin, the torque alone counting there) and the thickness's, their powers added (the two are not in step).
     For a voice's timbre (vehicle-voice.js renderPiston): o {B, R, rpm, Q, M}. */
  function propTones(o     )           {
    const a = Object.assign({ T: 0, theta: Math.PI / 2, r: 1 }, o), L = gutin(a), T = thickness(a);
    return L.map((p, i) => Math.sqrt(p * p + T[i] * T[i]));
  }

  /* A source's components [{dir, W: power by band (W)}]. kind 'jet' with power (0 idle to 1 military) and ab (0 to 1
     reheat); 'prop' with its table's key; 'rotor' with rotors.ts's type (blades, rpm, tail) and whether it slaps. Rotors
     and propellers are scaled so that their A-weighted level at 1 m, all round, is `L1A`. (Ears 7.161) 'gutin': a
     propeller from what it is and what it is doing (B, R, rpm, T, Q), its tones by Gutin's law, not scaled to any level,
     with its piston engine's exhaust (Pe its power, W; fire its firing frequency, Hz) under it at an acoustic
     efficiency of EXH.eta (EST). */
                                                 
  /* (Ears 7.161) a piston engine's exhaust under its propeller: the share of its power that leaves as sound (EST: a light
     aircraft's muffled flat engine, a few millionths), the share of that in its firing's tones, its broadband's hump */
  const EXH = { eta: 4e-6, tonal: 0.7, bb: 400 };
  const SPEC = new Map                ();
  function spectrum(kind        , o     )         {
    o = o || {};
    const key = kind + '|' + (o.key || '') + '|' + (o.power != null ? Math.round(o.power * 50) : '') + '|' + (o.ab ? Math.round(o.ab * 20) : 0) + '|' + (o.slap ? 1 : 0) + '|' + (o.L1A != null ? Math.round(o.L1A * 4) : '') +
      '|' + (o.type ? [o.type.blades, o.type.rpm, o.type.tail ? o.type.tail.blades + ':' + o.type.tail.rpm : 0, o.type.rotorZ ? o.type.rotorZ.length : 1].join(',') : '') +
      (kind === 'gutin' ? '|' + [o.B, o.R, Math.round(o.rpm / 10), Math.round(o.T / 25), Math.round(o.Q / 5), Math.round((o.Pe || 0) / 2000), Math.round(o.fire || 0)].join(',') : '');
    let C = SPEC.get(key);
    if (C) return C;
    C = [];
    if (kind === 'jet') {
      const J = SRC.jet, p = Math.max(0, Math.min(1, o.power ?? 0.9)), ab = Math.max(0, Math.min(1, o.ab || 0));
      const U = ab > 0 ? J.U[1] + (J.U[2] - J.U[1]) * ab : J.U[0] + (J.U[1] - J.U[0]) * p;
      const md = ab > 0 ? J.mdot[1] + (J.mdot[2] - J.mdot[1]) * ab : J.mdot[0] + (J.mdot[1] - J.mdot[0]) * p, D = J.D + (J.Dab - J.D) * ab;
      const M = U / C0, eta = Math.min(J.etaMax, J.K * DM.pow(M, 5)), Wj = eta * 0.5 * md * U * U;
      const jet = new Float64Array(NB); hump(jet, Wj, J.St * U / D, 2, 1.3); C.push({ dir: 'jet', W: jet });
      /* the fan: N1 from idle to military with the power; its power as N1^5 under the jet's at military */
      const F = J.fan, n = F.idle + (1 - F.idle) * p, N1 = F.N1 * n, fs = N1 / 60, bpf = F.B * fs;
      const Mil = 0.5 * J.mdot[1] * J.U[1] * J.U[1] * Math.min(J.etaMax, J.K * DM.pow(J.U[1] / C0, 5));
      const Wf = Mil * DM.pow(10, -F.under / 10) * DM.pow(n, 5);
      const fan = new Float64Array(NB);
      hump(fan, Wf * 0.5, bpf, 1.5, 2); tone(fan, Wf * 0.3, bpf); tone(fan, Wf * 0.2, 2 * bpf);
      /* the buzz-saw: the tips' relative Mach (their speed and the inflow's, EST Mach 0.5) over one */
      const Mt = 2 * Math.PI * F.r * fs / C0, Mrel = Math.sqrt(Mt * Mt + F.Max * F.Max);
      if (Mrel > 1) { const k = Math.min(1, (Mrel - 1) / 0.3), Wb = Wf * 1.6 * k; tones(fan, Wb, fs, 2, 16, (m) => 1 / m); }
      const H = J.hpc, f2 = H.B * H.N2 * (0.7 + 0.3 * p) / 60; tone(fan, Wf * DM.pow(10, -H.under / 10), f2);
      C.push({ dir: 'fan', W: fan });
    } else if (kind === 'gutin') {
      /* (Ears 7.161) the tones from the propeller's own loading; the exhaust's pulses at the firing frequency and its
         harmonics as 1/m^2, and the engine's broadband hump, from the power it makes */
      /* (Low pass) the loading's tones and the blades' thickness's, their powers added */
      const WL = gutinPower(o), WT = thicknessPower(o), Wm = WL.map((w, i) => w + WT[i]), bpf = o.B * o.rpm / 60, props = new Float64Array(NB), eng = new Float64Array(NB);
      for (let m = 0; m < Wm.length; m++) tone(props, Wm[m], bpf * (m + 1));
      const Wex = EXH.eta * Math.max(0, o.Pe || 0);
      if (Wex > 0 && o.fire > 0) { tones(eng, Wex * EXH.tonal, o.fire, 1, 10, (m) => 1 / (m * m)); hump(eng, Wex * (1 - EXH.tonal), EXH.bb, 2, 1.5); }
      C.push({ dir: 'prop', W: props }, { dir: 'omni', W: eng });
    } else if (kind === 'prop') {
      const T = SRC[o.key] || SRC.paranow, bpf = T.B * T.rpm / 60, props = new Float64Array(NB), eng = new Float64Array(NB);
      tones(props, 1, bpf, 1, 30, (m) => DM.pow(10, -T.fall * (m - 1) / 10));
      if (T.whine) tone(eng, DM.pow(10, T.whineDb / 10), T.whine);
      if (T.fire) tones(eng, DM.pow(10, T.fireDb / 10), T.fire, 1, 10, (m) => 1 / (m * m));
      hump(eng, DM.pow(10, T.bbDb / 10), T.bb, 2, 1.5);
      C.push({ dir: 'prop', W: props }, { dir: 'omni', W: eng });
      scaleTo(C, o.L1A ?? T.dB);
    } else {
      /* a helicopter: the main rotor's passes (a coaxial's two rotors interleave: twice the passes), their harmonics as
         1/m^2, the slap's harmonics 6 to 60 up 8 dB; the swish; the tail rotor's passes as 1/m^1.5; the turbines' whine */
      const Ty = o.type || { blades: SRC.heli.B, rpm: SRC.heli.rpm, tail: { blades: SRC.heli.tail.B, rpm: SRC.heli.tail.rpm }, rotorZ: [0] };
      const nR = Ty.rotorZ && Ty.rotorZ.length > 1 ? 2 : 1, fm = Ty.blades * Ty.rpm / 60 * nR, W = new Float64Array(NB);
      tones(W, 1, fm, 1, 60, (m) => 1 / (m * m));
      hump(W, 0.5, 500, 2, 1.5);
      if (Ty.tail) tones(W, 0.4, Ty.tail.blades * Ty.tail.rpm / 60, 1, 30, (m) => 1 / DM.pow(m, 1.5));
      tone(W, 0.006, 6300);
      C.push({ dir: 'omni', W });
      /* the battle's level is the rotor in level flight; the slap comes on top of it: each blade meeting the last one's
         tip vortex is a sharp pulse, so its harmonics fall slowly (as 1/m, harmonics 6 to 60, some 100 Hz to 1 kHz for an
         H-60), three times the power of the rotor's own passes (EST: blade-vortex interaction in a descent raises the
         A-weighted level by several decibels, as the measured descents of Schmitz and Yu 1986 show) */
      const k = scaleTo(C, o.L1A ?? SRC.heli.dB);
      if (o.slap) tones(W, 3 * k, fm, 6, 60, (m) => 1 / m);
    }
    SPEC.set(key, C);
    if (SPEC.size > 400) { const k0 = SPEC.keys().next().value; if (k0 !== undefined) SPEC.delete(k0); }
    return C;
  }
  /* scale components so that their all-round A-weighted level at 1 m is L1A; the factor they were scaled by */
  function scaleTo(C        , L1A        )         {
    const L = new Float64Array(NB); emitted(C, -1, L);
    const k = DM.pow(10, (L1A - levelA(L)) / 10);
    for (const c of C) for (let b = 0; b < NB; b++) c.W[b] *= k;
    return k;
  }
  /* The level at 1 m by band toward psi degrees from the nose (psi < 0: all round): 10 log10(sum W D / 4 pi / 1e-12). */
  function emitted(C        , psi        , out              )               {
    for (let b = 0; b < NB; b++) {
      let w = 0;
      for (const c of C) w += c.W[b] * (psi < 0 ? 1 : DM.pow(10, DI(c.dir, psi) / 10));
      out[b] = w > 0 ? 10 * DM.log10(w / (4 * Math.PI) / 1e-12) : -300;
    }
    return out;
  }

  /* ---- a source heard: the level that arrives ------------------------------------------------------------------------ */
  /* The level by band and A-weighted reaching (hx, hy, hz) from components C at (sx, sy, sz), flying along (vx, vy, vz),
     at battle time t: {L, LA, path, psi}. */
  function arrive(sim     , C        , sx        , sy        , sz        , vx        , vy        , vz        , hx        , hy        , hz        , t        )      {
    const P = path(sim, sx, sy, sz, hx, hy, hz, t), v = Math.sqrt(vx * vx + vy * vy + vz * vz);
    let psi = -1;
    if (v > 1) { const dx = hx - sx, dy = hy - sy, dz = hz - sz, d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1; psi = DM.acos(Math.max(-1, Math.min(1, (vx * dx + vy * dy + vz * dz) / (v * d)))) * 180 / Math.PI; }
    const L = emitted(C, psi, new Float64Array(NB)), sph = 20 * DM.log10(P.R);
    for (let b = 0; b < NB; b++) L[b] = L[b] - sph - P.E[b];
    return { L, LA: levelA(L), path: P, psi };
  }

  /* ---- the battle's aircraft as sources ----------------------------------------------------------------------------- */
  /* Every aircraft the battle flies, as {key, kind, comps, x, y, z, vx, vy, vz, team, ref}: the rotors (rotors.ts, at its
     own level by its work), the strike jets on their passes (passes.ts, fire-support.js), the airbase's jets with their
     engines running, the paratroop transports. Kept for the step. */
  const SRCS = new WeakMap          ();
  function rotorType(sim     , id     )      { const h = sim.rotorById ? sim.rotorById(id) : null; return h && h.type ? h.type : null; }
  function sources(sim     )        {
    const k = SRCS.get(sim);
    if (k && k.tick === sim.tick && k.time === sim.time) return k.list;
    const list        = [];
    if (sim.rotorSoundSources) for (const s of sim.rotorSoundSources()) {
      const h = sim.rotorById ? sim.rotorById(s.id) : null;
      const slap = !!h && (h.vz != null ? h.vz < -1.5 : false) && (s.speed ?? 0) > 12 && (s.speed ?? 0) < 45;
      list.push({ key: 'rotor:' + s.id, kind: 'rotor', id: s.id, team: s.team, x: s.x, y: s.y, z: s.z, L1A: s.L1, slap, type: rotorType(sim, s.id), ref: h });
    }
    for (const p of sim.aircraft || []) {
      if (!Number.isFinite(p.x) || !Number.isFinite(p.z)) continue;
      const F = p.fm || {};
      list.push({ key: 'jet:' + p.id, kind: 'jet', id: p.id, team: p.team, x: p.x, y: p.y, z: p.z, power: F.thr != null ? F.thr : 0.9, ab: F.ab || 0, ref: p, heading: p.angle, speed: p.speed });
    }
    const AB = sim.airbase;
    if (AB && AB.jets) for (const p of AB.jets) {
      const F = p.fm; if (!F || !F.eng || !p.base || p.base.phase === 'away' || p.base.phase === 'cold' || p.base.phase === 'turn') continue;
      list.push({ key: 'base:' + p.id, kind: 'jet', id: p.id, team: p.team, x: p.x, y: p.y, z: p.z, power: Math.max(0, Math.min(1, F.thr || 0)), ab: F.ab || 0, ref: p, heading: p.angle, speed: p.speed });
    }
    const AV = sim.airborne;
    if (AV && AV.aircraft) for (const a of AV.aircraft) if (Number.isFinite(a.x)) list.push({ key: 'para:' + a.id, kind: 'prop', id: a.id, team: a.team, x: a.x, y: a.y, z: a.z ?? 300, propKey: sim._doctrine && sim._doctrine.era === '1944' ? 'para44' : 'paranow', ref: a, heading: a.angle, speed: a.speed });
    SRCS.set(sim, { tick: sim.tick, time: sim.time, list });
    return list;
  }
  function compsOf(s     )         {
    if (s.kind === 'jet') return spectrum('jet', { power: s.power, ab: s.ab });
    if (s.kind === 'prop') return spectrum('prop', { key: s.propKey });
    return spectrum('rotor', { type: s.type, L1A: s.L1A, slap: s.slap });
  }

  /* ---- where they have been ------------------------------------------------------------------------------------------ */
                                                                                                                           
  const RN = Math.ceil(100 / 0.5) + 2;
  function track(sim     )       {
    const st = sim._soundAir || (sim._soundAir = { hist: new Map              (), cache: new Map             (), slot: -1 });
    const t = sim.time || 0;
    for (const s of sources(sim)) {
      let R                   = st.hist.get(s.key);
      if (!R) { R = { t: new Float64Array(RN), x: new Float64Array(RN), y: new Float64Array(RN), z: new Float64Array(RN), n: 0, i: 0, last: -Infinity }; st.hist.set(s.key, R); }
      if (t - R.last < SA.every - 1e-9) continue;
      R.t[R.i] = t; R.x[R.i] = s.x; R.y[R.i] = s.y; R.z[R.i] = s.z; R.i = (R.i + 1) % RN; if (R.n < RN) R.n++; R.last = t;
    }
    /* (an aircraft gone this long is forgotten) */
    if ((Math.floor(t) % 30) === 0) for (const [k, R] of st.hist) if (t - R.last > SA.keep) st.hist.delete(k);
  }
  /* where source s was at battle time tb, and its velocity then: from the kept places, else where it is now */
  function wasAt(sim     , s     , tb        , o          )       {
    const st = sim._soundAir, R                   = st && st.hist.get(s.key);
    o[0] = s.x; o[1] = s.y; o[2] = s.z; o[3] = 0; o[4] = 0; o[5] = 0;
    if (!R || R.n < 2) { if (s.speed && s.heading != null) { o[3] = DM.cos(s.heading) * s.speed; o[4] = DM.sin(s.heading) * s.speed; } return; }
    const at = (j        )         => (R.i - 1 - j + 2 * RN) % RN;      /* j samples back from the newest */
    let j = 0; while (j < R.n - 1 && R.t[at(j)] > tb) j++;
    const a = at(Math.min(j, R.n - 1)), b = at(Math.max(0, j - 1));
    const ta = R.t[a], tb2 = R.t[b], dt = tb2 - ta;
    if (dt > 1e-6 && b !== a) { o[3] = (R.x[b] - R.x[a]) / dt; o[4] = (R.y[b] - R.y[a]) / dt; o[5] = (R.z[b] - R.z[a]) / dt; }
    else if (s.speed && s.heading != null) { o[3] = DM.cos(s.heading) * s.speed; o[4] = DM.sin(s.heading) * s.speed; }
    if (tb >= R.t[at(0)]) { o[0] = s.x; o[1] = s.y; o[2] = s.z; }
    else if (tb < ta) {
      /* before the first place kept: it was flying in, at the velocity it came with */
      const k = ta - tb; o[0] = R.x[a] - o[3] * k; o[1] = R.y[a] - o[4] * k; o[2] = R.z[a] - o[5] * k;
    } else { const f = dt > 1e-6 ? (tb - ta) / dt : 0; o[0] = R.x[a] + (R.x[b] - R.x[a]) * f; o[1] = R.y[a] + (R.y[b] - R.y[a]) * f; o[2] = R.z[a] + (R.z[b] - R.z[a]) * f; }
  }
  /* What a hearer at (hx, hy, hz) hears of source s now: the level that arrives from where s was a travel time ago,
     {L by band, LA, tau, from {x, y, z}, path, psi}. The travel time is found on the straight line: first outright for
     the aircraft's present velocity v (|D + v tau| = c tau, D from it to the hearer: (c^2 - v^2) tau^2 - 2 (D.v) tau - D^2
     = 0, since passes of tau = r(t - tau) / c close only 1 - M of the error each for a source closing at Mach M), then
     two passes through the places it was actually at; the ray is then traced once from there (the ray's own time
     differs from the line's by well under a per cent). What the path takes beyond spreading (E by band), its travel time
     and where the aircraft was are kept for half a second by the bearing's 10 degrees, the range's 10 % (from 20 m) and
     the hearer's 5 m of height they were asked in, the first asker's own; each hearer then has his own spreading from
     that place and his own angle from its nose. So a town's houses round a helicopter share a hundred-odd paths, not one
     each (Pristan's guard and households asked some 1,900 a battle second), and a level is off by under half a decibel. */
  const W6 = [0, 0, 0, 0, 0, 0], LN11 = DM.ln(1.1), SECTOR = Math.PI / 18;
  function heard(sim     , s     , hx        , hy        , hz        )      {
    SA.stats.asked++;
    const st = sim._soundAir || (sim._soundAir = { hist: new Map(), cache: new Map(), slot: -1 });
    const t = sim.time || 0, slot = Math.floor(t / 0.5);
    if (slot !== st.slot) { st.cache.clear(); st.slot = slot; }
    const dx0 = hx - s.x, dy0 = hy - s.y, r0 = Math.sqrt(dx0 * dx0 + dy0 * dy0);
    const ck = Math.floor((DM.atan2(dy0, dx0) + Math.PI) / SECTOR) * 1e6 + (r0 > 20 ? Math.floor(DM.ln(r0 / 20) / LN11) + 1 : 0) * 1e3 + Math.floor(Math.max(0, hz) / 5);
    let M = st.cache.get(s.key);
    if (!M) { M = new Map(); st.cache.set(s.key, M); }
    let e = M.get(ck);
    if (e) SA.stats.cached++;
    else {
      e = pathFrom(sim, s, hx, hy, hz, t);
      /* the level toward the bin's first asker by band at 1 m, less what the path takes; and its A-weighted sum, so a
         hearer in the bin pays only for his own spreading */
      const C = s._C || (s._C = compsOf(s)), fx = e.from.x, fy = e.from.y, fz = e.from.z, dx = hx - fx, dy = hy - fy, dz = hz - fz, R = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
      const vx = e.v[0], vy = e.v[1], vz = e.v[2], v = Math.sqrt(vx * vx + vy * vy + vz * vz);
      e.psi = v > 1 ? DM.acos(Math.max(-1, Math.min(1, (vx * dx + vy * dy + vz * dz) / (v * R)))) * 180 / Math.PI : -1;
      const L0 = emitted(C, e.psi, new Float64Array(NB));
      let g = 0; for (let b = 0; b < NB; b++) { L0[b] -= e.P.E[b]; if (L0[b] > -200) g += DM.pow(10, (L0[b] + AW[b]) / 10); }
      e.L0 = L0; e.g = g;
      M.set(ck, e);
    }
    const dx = hx - e.from.x, dy = hy - e.from.y, dz = hz - e.from.z, sph = 10 * DM.log10(Math.max(1, dx * dx + dy * dy + dz * dz));
    return { LA: e.g > 0 ? 10 * DM.log10(e.g) - sph : -Infinity, get L() { const L = new Float64Array(NB); for (let b = 0; b < NB; b++) L[b] = e.L0[b] - sph; return L; }, path: e.P, psi: e.psi, tau: e.tau, from: e.from };
  }
  /* where source s was when what reaches (hx, hy, hz) now left it, and the path from there */
  function pathFrom(sim     , s     , hx        , hy        , hz        , t        )      {
    wasAt(sim, s, t, W6);
    /* the speed of sound along the line: the battle's own air at the mean of the two ends' heights over the ground (a
       constant 340.29 put a jet 8 km abeam on a -10 C day 1 km from where it was heard from, and one closing at 250 m/s
       from 8.7 km 5 km, the fixer's measure, round two) */
    const col = column(sim, t), C = caAt(col, Math.max(0, (W6[2] + hz) / 2 - col.zg));
    /* (its speed held under Mach 0.95, EST: past the speed of sound what is heard left it at two times) */
    const v2 = W6[3] * W6[3] + W6[4] * W6[4] + W6[5] * W6[5], kv = v2 > 0.9025 * C * C ? 0.95 * C / Math.sqrt(v2) : 1;
    const vx = W6[3] * kv, vy = W6[4] * kv, vz = W6[5] * kv, dx = hx - W6[0], dy = hy - W6[1], dz = hz - W6[2];
    const a = C * C - (vx * vx + vy * vy + vz * vz), Dv = dx * vx + dy * vy + dz * vz, D2 = dx * dx + dy * dy + dz * dz;
    let tau = (Dv + Math.sqrt(Math.max(0, Dv * Dv + a * D2))) / a;
    for (let k = 0; k < 2; k++) {
      wasAt(sim, s, t - tau, W6);
      tau = Math.sqrt((W6[0] - hx) * (W6[0] - hx) + (W6[1] - hy) * (W6[1] - hy) + (W6[2] - hz) * (W6[2] - hz)) / C;
    }
    const P = path(sim, W6[0], W6[1], W6[2], hx, hy, hz, t);
    return { P, tau: P.tau, from: { x: W6[0], y: W6[1], z: W6[2] }, v: [W6[3], W6[4], W6[5]] };
  }

  /* ---- the battle's ears --------------------------------------------------------------------------------------------- */
  if (SIMC) {
    const P = SIMC.prototype;
    P.soundAirSources = function (         )        { return on() ? sources(this) : []; };
    /* the level of aircraft source s reaching (x, y), a man's ears over the ground there (or z over the datum) */
    P.soundAirLevel = function (           s     , x        , y        , z         )      {
      if (!on() || !s) return null;
      const zz = z != null ? z : (this.heightAt ? this.heightAt(Math.max(0, Math.min(this.map.w, x)), Math.max(0, Math.min(this.map.h, y))) || 0 : 0) + SA.ear;
      return heard(this, s, x, y, zz);
    };
    const rotorSrc = (sim     , h     )      => { const id = h && h.id; for (const s of sources(sim)) if (s.kind === 'rotor' && s.id === id) return s; return null; };
    /* the A-weighted level of a rotor (rotors.ts's record) at (x, y): null with the switch off or when it is silent */
    P.rotorLevelAt = function (           h     , x        , y        )                {
      if (!on()) return null;
      const s = rotorSrc(this, h); if (!s) return null;
      return this.soundAirLevel(s, x, y).LA;
    };
    /* whether man u hears rotor h: its level over his place's background by the noticing margin; null with the switch
       off (the caller's radius stands) */
    P.rotorHeardBy = function (           u     , h     )                 {
      if (!on() || !u || !h) return null;
      const s = rotorSrc(this, h); if (!s) return false;
      const L = this.soundAirLevel(s, u.x, u.y).LA, bg = this.soundBackground ? this.soundBackground(u.x, u.y) : 40;
      return L >= bg + SA.notice;
    };
    if (root.CinderEngine && root.CinderEngine.system) root.CinderEngine.system({
      name: 'soundair.track', reads: ['rotors', 'aircraft'], writes: ['soundair'], phase: 'end',
      when: (sim     ) => on() && !!(sim.rotors && sim.rotors.length || sim.aircraft && sim.aircraft.length || sim.airborne && sim.airborne.aircraft || sim.airbase),
      run(sim     ) { track(sim); },
    });
  }

  /* ---- the page's voices ------------------------------------------------------------------------------------------- */
  /* A voice's gain and low pass from its own path, for the page (vehicle-voice.js, support-audio.js), never through the
     battle's kept answers (so the page asking changes nothing the battle hears): {gain (amplitude, the loss beyond
     spherical spreading at 250 Hz), cutoff (Hz: where the air has taken 3 dB more than at 250 Hz), E by band, path, LA
     (the A-weighted level arriving, given the voice's own level at 1 m and its kind), LZ (the same unweighted)}. */
  function voice(sim     , sx        , sy        , sz        , hx        , hy        , hz        , opt      )      {
    if (!on() || !sim) return null;
    opt = opt || {};
    const P = path(sim, sx, sy, sz, hx, hy, hz, sim.time || 0), ref = SA.refBand, E = P.E;
    let cut = 20000;
    for (let b = ref + 1; b < NB; b++) {
      const d1 = E[b] - E[ref];
      if (d1 >= 3) { const d0 = E[b - 1] - E[ref], f = d1 > d0 ? (3 - d0) / (d1 - d0) : 1; cut = FM[b - 1] * DM.pow(2, Math.max(0, Math.min(1, f))); break; }
    }
    /* (not 3 dB by 8 kHz: the air's loss there grows about as f^2, so the 3 dB lies at 8 kHz times sqrt(3 / its loss)) */
    if (cut === 20000 && E[NB - 1] - E[ref] > 0.3) cut = Math.min(20000, FM[NB - 1] * Math.sqrt(3 / (E[NB - 1] - E[ref])));
    let LA = NaN, LZ = NaN, LZ1 = NaN, dir = 0;
    if (opt.comps && opt.L1 != null) {
      const all = emitted(opt.comps, -1, new Float64Array(NB)), L = emitted(opt.comps, opt.psi ?? -1, new Float64Array(NB)), shift = opt.L1 - levelA(all), sph = 20 * DM.log10(P.R);
      /* (the directivity toward him at the voice's own band: a jet's roar aft of it, its whine ahead) */
      dir = L[ref] - all[ref];
      /* (Low pass) its unweighted level at a metre toward him, before the path: what its waveform steepens by on the way */
      let e1 = 0; for (let b = 0; b < NB; b++) if (L[b] > -200) e1 += DM.pow(10, (L[b] + shift) / 10); LZ1 = dB(e1);
      for (let b = 0; b < NB; b++) L[b] += shift - sph - E[b];
      LA = levelA(L);
      /* (Low pass) and unweighted, the pressure itself, for the player's bus (gunaudio.js earAmp) and a camera */
      LZ = levelZ(L);
    }
    return { gain: DM.pow(10, (dir - E[ref]) / 20), cutoff: cut, E, path: P, LA, LZ, LZ1, dir };
  }

  /* the speed of sound (m/s) at height z over the datum at battle time t, the battle's own air: for the page's voices'
     retarded time and Doppler */
  function cAir(sim     , z        , t         )         { const col = column(sim, t ?? (sim && sim.time) ?? 0); return caAt(col, Math.max(0, z - col.zg)); }
  root.CinderSoundAir = { thickness, thicknessPower, propTones, BANDS, FM, AW, NB, HS, SA, alpha, alphas, column, path, cAir, spectrum, emitted, levelA, levelZ, arrive, sources, heard, track, voice, DI, SRC, rhOf, wasAt, gutin, gutinPower, besselJ, EXH };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.CinderSoundAir;
})(typeof globalThis !== 'undefined' ? globalThis : this);

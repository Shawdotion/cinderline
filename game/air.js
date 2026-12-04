/* GENERATED from src/air.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* air.ts (Wings, piece W1): the air an aircraft flies through, from the ground to the edge of space, and the weight it
   flies with.

     THE AIR       The US Standard Atmosphere 1976: seven layers in geopotential height up to 86 km, each with a straight
                   lapse of temperature or none. Through each the pressure falls as the weight of the air above says
                   (dp/dH = -rho g0, with rho = p / R T): a power of the temperature in a layer with a lapse, an
                   exponential in one without. Density then comes from the gas law and the speed of sound from the
                   temperature. Above 86 km the layers' rule no longer holds (the air's own make-up changes), and the
                   standard gives a table instead; there the log of the density runs straight between the table's points
                   to 200 km, and on at the last slope, with the temperature held.
     A HOT DAY     The temperature is offset at the same pressure, so a hot day's air is thinner and a take-off run is
                   longer. The offset applies in full up to the tropopause (11 km) and fades out by 20 km: the
                   stratosphere does not feel the day's warmth, and the fade keeps the air continuous for anything flying
                   through the tropopause (EST).
     THE WEIGHT    Gravity falls with height, g(h) = g0 (R / (R + h))^2. On a flat map, an aircraft fast enough is also
                   held up by going round the Earth: g_eff = g(h) - V_h^2 / (R + h). At 200 km and 7,780 m/s that is
                   nothing, because an orbit is falling round the Earth.
     THE WIND      The air's own velocity at a point and a moment. Up to 100 m over the ground it is the battle's own field
                   (sward.js windAt, Living ground 7.13: the 10 m wind on its log profile with its frozen gusts, sized for
                   the lowest hundred metres). From 150 m it is a plain profile (EST): the log profile's mean carried up
                   to 1 km, turning 25 degrees clockwise on the way (the Ekman veer of the northern hemisphere), then held.
                   Between 100 and 150 m the two are mixed so that nothing jumps.
     THE SKY       (The air aloft 7.38) A battle placed on the atlas (sim.atlas: its place and world time) flies through the
                   world's own sky above that (sky.ts): the general circulation, the weather's lows and highs, the jets, the
                   local winds of its ground (sea breezes, slope and valley winds, the fohn, mountain waves) and their
                   turbulence. From 150 m the plain profile gives way to the sky's wind through the sky's boundary layer, so
                   at 150 m the air is exactly as it was and by the layer's top it is the sky's. The sky is read as columns a
                   kilometre apart, each worked out once a world minute, and interpolated in height, between the columns
                   and between the minutes; the turbulence the sky reckons (its EDR) becomes gusts the aircraft and the
                   shells feel from where the ground's field hands over (100 to 150 m), a frozen field carried along by
                   one wind like the ground's. Such a battle's wind near the ground, sim.wind, is the sky's 10 m wind at
                   its place and hour, so one wind runs from the grass to the jet. A battle with no atlas place, or with
                   S.skyAloftModel off, keeps its rolled wind (environment.js) and the plain profile, exactly as before.
     ONE AIR       (7.38) Everything that flies in a battle reads its temperature, pressure, density and speed of sound here
                   (airOf): the rounds and the shells (flight.ts, ballistics.js), the rotors and the jets (flight.ts), the
                   bombs and the rockets, the parachutes. A battle with no atlas place has the standard day at its datum
                   and offset; a placed one has the sky's own column at its middle, from the ground up, at its world
                   minute, so the ground's air is the place's air at that hour (a high, hot airfield's air thin) and there
                   is no seam anywhere in the column. Such a battle's datum and offset are set from the sky at its start,
                   for anything that reads them. Until 7.38 the rounds, shells and aircraft of flight.ts flew through an
                   air of their own, 1.225 kg/m^3 at the datum falling as exp(-z / 8,500 m) with sound at a flat 340 m/s,
                   and every other round was dragged as if at sea level on a standard day: S.oneAirModel off keeps that,
                   for measuring the two side by side.
     HEIGHTS       An aircraft's height above sea level is the battle datum's height above sea level plus its z. The datum's
                   height is sim.datumASL (m), defined here and 0 unless a battle sets it (a placed one: the sky's ground
                   under its middle); sim.isaDT (K) is the day's offset from the standard, also 0 unless set (a placed
                   one: the sky's at its ground as it begins).

   Every figure is the 1976 standard's unless marked EST. The air is read by the aircraft (wings.ts, flight.ts), the rounds
   and the shells (flight.ts, ballistics.js, shells.ts), the bombs and the parachutes. Deterministic: the battle's maths
   kit (CinderDMath) for every exp, log, sine and cosine; sqrt from Math. */
(function (root     ) {
  'use strict';

  const DM = root.CinderDMath;
  if (!DM) return;

  /* ---- the standard's constants -------------------------------------------------------------------------------------- */

  const G0 = 9.80665;            /* standard gravity (m/s^2) */
  const R_AIR = 287.053;         /* the gas constant of dry air (J/(kg K)): the standard's R* / M0 */
  const GAMMA = 1.4;             /* the ratio of its specific heats */
  const R_GEO = 6356766;         /* the radius the standard uses for geopotential height (m) */
  const R_E = 6371000;           /* the Earth's mean radius (m), for gravity's fall with height and the round Earth's lift */
  const RHO0 = 101325 / (R_AIR * 288.15);     /* sea-level density (kg/m^3): 1.2250 */
  /* the air's viscosity (Pa s) at a temperature (K), by Sutherland's law with the standard's constants (U.S. Standard
     Atmosphere 1976: 1.458e-6 kg/(m s K^0.5) and 110.4 K). A gas's viscosity rises with its temperature, its molecules
     carrying more momentum across the flow; a liquid's falls. */
  const mu = (T        )         => 1.458e-6 * T * Math.sqrt(T) / (T + 110.4);

  /* The layers, by geopotential height H = R h / (R + h): what a height is worth in work against a gravity held at g0,
     which is why the standard is written in it. Each row is [base H (m), base temperature (K), lapse (K/m), base
     pressure (Pa)]. */
  const LAYERS                                                           = [
    [0, 288.15, -0.0065, 101325],
    [11000, 216.65, 0, 22632.06],
    [20000, 216.65, 0.001, 5474.889],
    [32000, 228.65, 0.0028, 868.0187],
    [47000, 270.65, 0, 110.9063],
    [51000, 270.65, -0.0028, 66.93887],
    [71000, 214.65, -0.002, 3.956420],
  ];
  const TOP = 86000;             /* where the layers end (geometric m; 84,852 m geopotential) */

                                                                                                          

  /* The layers' temperature and pressure at a geometric height h (m above sea level). */
  function layers(h        , o          )       {
    const H = R_GEO * h / (R_GEO + h);
    let i = LAYERS.length - 1;
    while (i > 0 && H < LAYERS[i][0]) i--;
    const L = LAYERS[i], Hb = L[0], Tb = L[1], lapse = L[2], pb = L[3];
    const T = Tb + lapse * (H - Hb);
    o.H = H; o.T = T;
    /* with a lapse, p = pb (T / Tb)^(-g0 / (lapse R)), a power taken through the kit's exp and ln; without one, the
       exponential of an isothermal column */
    o.p = lapse === 0 ? pb * DM.exp(-G0 * (H - Hb) / (R_AIR * Tb)) : pb * DM.exp(-G0 / (lapse * R_AIR) * DM.ln(T / Tb));
  }

  /* Above the layers: the standard's table of density by geometric height (kg/m^3). The first point is the layers' own
     value at 86 km, worked out here, so the curve joins them without a step. Every point the table gives to 200 km: with
     only six, straight lines in ln rho were 24 % off at 130 km where the scale height changes fastest. */
  const TAIL_H = [86000, 90000, 95000, 100000, 110000, 115000, 120000, 130000, 140000, 150000, 160000, 170000, 180000, 190000, 200000];
  const TAIL_RHO = [NaN, 3.416e-6, 1.393e-6, 5.604e-7, 9.708e-8, 4.289e-8, 2.222e-8, 8.152e-9, 3.831e-9, 2.076e-9, 1.233e-9, 7.815e-10, 5.194e-10, 3.581e-10, 2.541e-10];
  const AT86           = { h: TOP, H: 0, T: 0, p: 0, rho: 0, a: 0, sigma: 0 };
  layers(TOP, AT86);
  AT86.rho = AT86.p / (R_AIR * AT86.T);
  TAIL_RHO[0] = AT86.rho;
  const TAIL_LN = TAIL_RHO.map((r) => DM.ln(r));
  /* The temperature is held at the layers' top (186.95 K). The standard's own temperature rises past 1,000 K by 200 km,
     but at those heights only the density matters: at 100 km and 1,700 m/s the dynamic pressure is 0.8 Pa. */
  const T_TOP = AT86.T;

  function tail(h        , o          )       {
    let i = 0;
    while (i < TAIL_H.length - 2 && h > TAIL_H[i + 1]) i++;
    /* (past 200 km f runs beyond 1, carrying on at the last slope) */
    const f = (h - TAIL_H[i]) / (TAIL_H[i + 1] - TAIL_H[i]);
    o.H = R_GEO * h / (R_GEO + h);
    o.T = T_TOP;
    o.rho = DM.exp(TAIL_LN[i] + f * (TAIL_LN[i + 1] - TAIL_LN[i]));
    o.p = o.rho * R_AIR * T_TOP;
  }

  /* A day dT (K) off the standard, its column of air worked up from sea level's standard pressure: below 11 km the
     standard's lapse from a sea level dT warmer, from 11 to 20 km the offset fading out (EST: a lapse of -dT / 9,000 over
     the standard's isothermal layer), and above 20 km the standard's own temperatures with its pressure scaled by the
     warm column's at 20 km. A warm column is taller, so aloft its pressure is higher than the standard's: at 10 km a day
     20 K warm is denser than standard (0.419 kg/m^3 against 0.414), where the standard's pressure kept at a warmer
     temperature had made it 8 % thinner. `o` holds the standard's T and p at o.H. */
  const P20 = LAYERS[2][3];
  function hot(o          , dT        )       {
    const T0 = 288.15 + dT, lap = -0.0065, H = o.H;
    const H1 = H < 11000 ? H : 11000, T1 = T0 + lap * H1, p1 = 101325 * DM.exp(-G0 / (lap * R_AIR) * DM.ln(T1 / T0));
    if (H <= 11000) { o.T = T1; o.p = p1; return; }
    const lap2 = -dT / 9000, H2 = H < 20000 ? H : 20000, T2 = T1 + lap2 * (H2 - 11000);
    const p2 = p1 * DM.exp(-G0 / (lap2 * R_AIR) * DM.ln(T2 / T1));
    if (H <= 20000) { o.T = T2; o.p = p2; return; }
    o.p *= p2 / P20;
  }

  /* The air at h (m above sea level) on a day dT (K) off the standard: temperature (K), pressure (Pa), density (kg/m^3),
     the speed of sound (m/s), and the density's ratio to sea level's. Written into `out` when given, so that an aircraft
     asking four times a battle step builds nothing. */
  function at(h        , dT         , out           )           {
    const o = out || { h: 0, H: 0, T: 0, p: 0, rho: 0, a: 0, sigma: 0 };
    /* (the standard begins 5 km below sea level) */
    const hh = h < -5000 ? -5000 : h;
    if (hh < TOP) {
      layers(hh, o);
      if (dT) hot(o, dT);
      o.rho = o.p / (R_AIR * o.T);
    } else tail(hh, o);
    o.h = h;
    o.a = Math.sqrt(GAMMA * R_AIR * o.T);
    o.sigma = o.rho / RHO0;
    return o;
  }

  /* ---- the weight ------------------------------------------------------------------------------------------------------ */

  /* Gravity at h (m above sea level), falling with the square of the distance from the Earth's centre (m/s^2). */
  function gravity(h        )         { const k = R_E / (R_E + h); return G0 * k * k; }
  /* The weight per kilogram on the battle's flat map: gravity less what going round the Earth at a horizontal speed vh
     (m/s) holds up. At 30 km and 1,800 m/s it is 9.715 - 0.506 = 9.21 m/s^2. */
  function gEff(h        , vh        )         { return gravity(h) - vh * vh / (R_E + h); }
  /* The horizontal speed at which g_eff is nothing: a circular orbit at h (m/s). */
  function orbital(h        )         { return Math.sqrt(gravity(h) * (R_E + h)); }
  /* The work against gravity to lift a kilogram from sea level to h (J/kg): g0 R h / (R + h), which at the heights
     aircraft fly is g0 h to within h / R. Speed's energy and this are what a pilot trades in a zoom or a dive. */
  function potential(h        )         { return G0 * R_E * h / (R_E + h); }

  /* ---- the battle's heights --------------------------------------------------------------------------------------------- */

  function datumOf(sim     )         { const d = sim && sim.datumASL; return typeof d === 'number' && Number.isFinite(d) ? d : 0; }
  function dTOf(sim     )         { const d = sim && sim.isaDT; return typeof d === 'number' && Number.isFinite(d) ? d : 0; }
  /* A battle point's height above sea level (z over the datum, m). */
  function heightASL(sim     , z        )         { return datumOf(sim) + z; }
  /* The ground under a battle point, kept on the map, as flight.ts has it: an aircraft outside the map flies over the
     ground at the map's edge. */
  function groundAt(sim     , x        , y        )         {
    if (!sim || !sim.heightAt || !sim.map) return 0;
    const cx = x < 0 ? 0 : x > sim.map.w ? sim.map.w : x, cy = y < 0 ? 0 : y > sim.map.h ? sim.map.h : y;
    /* (Big guns) over water the air's ground is the water's surface, its mean level: the ground and the water standing on it
       (waters.js waterDepth). It was the bottom: over the open sea, 60 m down, the wind at the surface blew as it does 60 m up. */
    const g = sim.heightAt(cx, cy);
    return sim.waterDepth ? g + sim.waterDepth(cx, cy) : g;
  }

  /* ---- the wind --------------------------------------------------------------------------------------------------------- */

  const FIELD_TOP = 100;         /* the battle's field up to here (m over the ground)... */
  const BLEND = 50;              /* ...mixed into the plain profile over the next 50 m (EST) */
  const BL_TOP = 1000;           /* the plain profile's boundary layer: the log profile's mean up to here, then held (EST) */
  const VEER = 25 * Math.PI / 180;           /* how far it turns clockwise by then (EST: the draft's 20 to 30 degrees) */
  const LN_BL = DM.ln(BL_TOP / FIELD_TOP);

  /* The log profile's share of the 10 m wind at height z over ground of roughness z0, the smoke field's own
     (smoke-field.ts windShare) when it is loaded. */
  function share(z        , z0        )         {
    const F = root.CinderSmokeField;
    if (F && F.windShare) return F.windShare(z, z0);
    return Math.max(0.05, DM.ln(z / z0) / DM.ln(10 / z0));
  }
  /* The ground's roughness (m), as the smoke field reads it from the battle's setting (smoke.ts airOf), once a battle:
     the setting does not change while it is fought. */
  const Z0 = new WeakMap                ();
  function roughness(sim     )         {
    const kept = Z0.get(sim);
    if (kept !== undefined) return kept;
    const S = root.CinderSmoke, a = S && S.airOf ? S.airOf(sim) : null;
    const z0         = a && a.z0 > 0 ? a.z0 : 0.1;
    Z0.set(sim, z0);
    return z0;
  }

                                                   

  /* ---- the sky aloft (The air aloft 7.38) ------------------------------------------------------------------------------ */
  const SIMC = root.CinderSim && root.CinderSim.Simulation;
  const SKY_M = SIMC ? (SIMC.skyAloftModel || (SIMC.skyAloftModel = { on: true })) : { on: true };
  if (SIMC) { const L = SIMC.livingSwitches || (SIMC.livingSwitches = []); if (!L.includes('skyAloftModel')) L.push('skyAloftModel'); }
  /* the heights a battle's sky column is read at (m above its ground): the battle never reads the sky's wind below 150 m;
     the levels under it are for the air's temperature and pressure (one air, below), whose night inversion is 150 m deep.
     (Rough air aloft) Every 500 m from 3 to 13 km, where aircraft fly: the sky's turbulence lies in layers some hundreds of
     metres to a kilometre deep (sky.ts shearUn), and read at levels a kilometre apart a layer at 7.15 or 8.15 km was
     spread over 7.6 km, an aircraft there gusted at 0.66 m/s where its own air's EDR of 0.015 called for 0.14 */
  const SKY_Z = [0, 10, 25, 50, 100, 150, 200, 300, 400, 500, 700, 1000, 1500, 2000, 2500, 3000, 3500, 4000, 4500, 5000, 5500, 6000, 6500, 7000,
    7500, 8000, 8500, 9000, 9500, 10000, 10500, 11000, 11500, 12000, 12500, 13000, 14000, 15000, 16000, 18000, 20000, 25000, 30000];
  const NZ = SKY_Z.length;
  const CELL = 1000;             /* m between the sky's columns over a battle: a lee wave or a sea breeze's front changes across a few */
  const MET_EVERY = 7200;        /* a met message every two hours, the guns firing on the last one issued (EST) */
  const L_GUST = 533;            /* the turbulence's length aloft (m): MIL-F-8785C's 1,750 ft above 2,000 ft */
  /* the gusts' noise has a standard deviation of 0.4134 (measured over 400,000 points), so this makes it one */
  const K_NOISE = 2.419;
  /* a column of the sky: its wind, vertical air and EDR, and its temperature (K) and the log of its pressure (ln Pa), at the
     levels SKY_Z over its own ground, elev (m ASL) */
                                                                                                                                                      
                                                                                                                                                                                                                      
  const SKYS = new WeakMap                  ();
  /* the battle's place in the sky: its atlas record, the map's middle standing at that place */
  /* whether the battle stands in the sky: the switch on, the sky loaded, and an atlas place and world time */
  function placed(sim     )          {
    if (SKY_M.on === false) return false;
    const K = root.CinderSky, A = sim && sim.atlas;
    return !!(K && A && A.where && A.when && typeof A.when.t === 'number' && typeof A.where.lat === 'number' && typeof A.where.lon === 'number');
  }
  function skyOf(sim     )                  {
    if (!placed(sim)) return null;
    const A = sim.atlas;
    let st = SKYS.get(sim);
    if (st && st.atlas === A) return st;
    const k = ((sim.operationSeed | 0) >>> 0) ^ 0x51c7a;
    st = { atlas: A, lat: A.where.lat, lon: A.where.lon, cos: DM.cos(A.where.lat * Math.PI / 180), t0: A.when.t, cx: sim.map ? sim.map.w / 2 : 0, cy: sim.map ? sim.map.h / 2 : 0,
      minutes: new Map(), met: new Map(), salts: [(k ^ 0x2545f491) >>> 0, (Math.imul(k, 0x9e3779b9) ^ 0x7f4a7c15) >>> 0, (Math.imul(k, 0x85ebca6b) ^ 0x165667b1) >>> 0] };
    SKYS.set(sim, st);
    return st;
  }
  /* One wind from the ground up. A battle placed on the atlas takes its wind near the ground (sim.wind, which the grass,
     the smoke, the fires and the rounds read) from the sky's 10 m wind at its place and hour, with the local winds of its
     ground, not from the dice: the dice's wind blew from anywhere (98 degrees from the sky's on average over 40 placed
     battles), and the battle's air then turned through 97 degrees between 150 m and a kilometre where the two were
     joined. The dice keep only a battle with no atlas place (environment.js), and the gusts' factor, which the sky does
     not give near the ground. The sky's tables are built here too, while the battle is being set up, so the first shell
     or aircraft above 150 m does not pay for them inside a step (some 100 to 130 ms in a fresh worker). */
  if (SIMC) {
    const P = SIMC.prototype, base = P.setup;
    P.setup = function (         ) {
      const r = base.apply(this, arguments       );
      /* (the place alone: the battle's sky state is made at its first read, when its map is settled) */
      const A = placed(this) ? this.atlas : null;
      if (A) {
        const w = root.CinderSky.wind10(A.where.lat, A.where.lon, A.when.t), x = w.u, y = -w.v, old = this.wind || {};
        /* (round three: the cloud's shape noise too, baked here and not by the first sight line that reads a cell's edge,
           which paid some 130 ms of it inside a step, the world review's measure; nothing in the battle depends on when) */
        if (root.CinderSky.shapeNoise) root.CinderSky.shapeNoise();
        this.wind = { dir: DM.atan2(y, x), speed: Math.sqrt(x * x + y * y), x, y, gust: old.gust || 1.3 };
        /* (one air) its datum: the sky's ground under its middle, so its z over the datum is a height above sea level the
           sky knows; and its offset: the sky's air at that ground as the battle begins against the standard's there */
        if (oneOn()) {
          const K = root.CinderSky, elev = K.site(A.where.lat, A.where.lon).elev;
          this.datumASL = elev - (this.heightAt && this.map ? this.heightAt(this.map.w / 2, this.map.h / 2) : 0);
          this.isaDT = K.at(A.where.lat, A.where.lon, elev, A.when.t).T - at(elev).T;
        }
      }
      return r;
    };
  }
  /* one column of the sky at a node of the battle's kilometre grid (i east, j south of the map's middle) at a world minute */
  function readNode(st          , i        , j        , tw        )          {
    const K = root.CinderSky, lat = st.lat - j * CELL / 111200, lon = st.lon + i * CELL / (111320 * st.cos);
    const c = K.build(lat, lon, tw, true), n          = { u: new Float64Array(NZ), v: new Float64Array(NZ), w: new Float64Array(NZ), e: new Float64Array(NZ),
      T: new Float64Array(NZ), L: new Float64Array(NZ), zi: c.zi, elev: c.site.elev };
    for (let k = 0; k < NZ; k++) {
      const a = K.read(c, c.site.elev + SKY_Z[k]);
      n.u[k] = a.u; n.v[k] = a.v; n.w[k] = a.w; n.e[k] = a.edr; n.T[k] = a.T; n.L[k] = DM.ln(a.p);
    }
    /* (Rough air aloft) and the turbulence of the cumulus cells near the column: read from the battle's own cloud (the
       sky's field at its place, the one its men see through and its drawing draws, clouds.ts), so the rough air is in the
       cloud that is there; added to the column's as EDR^3 (sky.ts turbCol) */
    const R = K.roughAir;
    if (R && R.on !== false && K.field) {
      const F = K.field(st.lat, st.lon, tw);
      if (F && F.turbCol) {
        for (let k = 0; k < NZ; k++) HSZ[k] = c.site.elev + SKY_Z[k];
        F.turbCol(lat, lon, HSZ, tw, TCZ);
        for (let k = 0; k < NZ; k++) if (TCZ[k] > 0) { const e = n.e[k]; n.e[k] = DM.cbrt(e * e * e + TCZ[k]); }
      }
    }
    return n;
  }
  const HSZ = new Float64Array(NZ), TCZ = new Float64Array(NZ);
  function nodeAt(st          , i        , j        , minute        )          {
    let M = st.minutes.get(minute);
    if (!M) {
      /* (a battle keeps the minutes it is between and the one before: older ones are let go) */
      for (const m of st.minutes.keys()) if (m < minute - 1) st.minutes.delete(m);
      M = new Map(); st.minutes.set(minute, M);
    }
    const key = (i + 2048) * 4096 + (j + 2048);
    let n = M.get(key);
    if (!n) { n = readNode(st, i, j, minute * 60); M.set(key, n); }
    return n;
  }
  /* the height's place in the column: its level k and the share of the way to the next */
  function level(agl        , o          )       {
    if (agl >= SKY_Z[NZ - 1]) { o[0] = NZ - 2; o[1] = 1; return; }
    let k = 1; while (k < NZ - 2 && SKY_Z[k + 1] <= agl) k++;
    if (agl < SKY_Z[k]) k = 0;
    o[0] = k; o[1] = (agl - SKY_Z[k]) / (SKY_Z[k + 1] - SKY_Z[k]);
  }
  const LV = [0, 0], SK = [0, 0, 0, 0, 0];
  /* the sky at a battle point (x, y), agl metres over the ground, world time tw: [u east, v north, w up, edr, zi] */
  function skyAt(st          , x        , y        , agl        , tw        , o          )       {
    level(agl, LV);
    const k = LV[0], a = LV[1];
    const fx = (x - st.cx) / CELL, fy = (y - st.cy) / CELL, i0 = Math.floor(fx), j0 = Math.floor(fy), bx = fx - i0, by = fy - j0;
    const fm = tw / 60, m0 = Math.floor(fm), bm = fm - m0;
    o[0] = 0; o[1] = 0; o[2] = 0; o[3] = 0; o[4] = 0;
    for (let dm = 0; dm < 2; dm++) for (let dj = 0; dj < 2; dj++) for (let di = 0; di < 2; di++) {
      const wgt = (dm ? bm : 1 - bm) * (dj ? by : 1 - by) * (di ? bx : 1 - bx);
      if (wgt === 0) continue;
      const n = nodeAt(st, i0 + di, j0 + dj, m0 + dm);
      o[0] += wgt * (n.u[k] + (n.u[k + 1] - n.u[k]) * a); o[1] += wgt * (n.v[k] + (n.v[k + 1] - n.v[k]) * a);
      o[2] += wgt * (n.w[k] + (n.w[k + 1] - n.w[k]) * a); o[3] += wgt * (n.e[k] + (n.e[k + 1] - n.e[k]) * a); o[4] += wgt * n.zi;
    }
  }
  /* The gusts aloft: a frozen field of turbulence (Taylor's hypothesis) carried along by the wind at its height, two
     octaves of value noise in three dimensions on cells L_GUST across, one salt of the operation seed for each component,
     so each battle has its own gusts and never its dice; sized by the sky's EDR: for the von Karman spectrum
     (MIL-F-8785C) with length L, matching its inertial range to Kolmogorov's, sigma = 1.12 EDR L^(1/3) (EST derivation:
     the transverse spectrum's -5/3 tail, 0.65 eps^(2/3) k^(-5/3), against the von Karman form's). */
  const WRAP = 4096;
  function gh3(i        , j        , k        , salt        )         {
    let h = (Math.imul(i & (WRAP - 1), 0x27d4eb2d) ^ Math.imul(j & (WRAP - 1), 0x165667b1) ^ Math.imul(k & (WRAP - 1), 0x1b873593) ^ salt) >>> 0;
    h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  function gn3(x        , y        , z        , salt        )         {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), fx = x - i, fy = y - j, fz = z - k;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy), uz = fz * fz * (3 - 2 * fz);
    const c00 = gh3(i, j, k, salt) + (gh3(i + 1, j, k, salt) - gh3(i, j, k, salt)) * ux, c10 = gh3(i, j + 1, k, salt) + (gh3(i + 1, j + 1, k, salt) - gh3(i, j + 1, k, salt)) * ux;
    const c01 = gh3(i, j, k + 1, salt) + (gh3(i + 1, j, k + 1, salt) - gh3(i, j, k + 1, salt)) * ux, c11 = gh3(i, j + 1, k + 1, salt) + (gh3(i + 1, j + 1, k + 1, salt) - gh3(i, j + 1, k + 1, salt)) * ux;
    const a = c00 + (c10 - c00) * uy, b = c01 + (c11 - c01) * uy;
    return 2 * (a + (b - a) * uz) - 1;
  }
  const gust = (qx        , qy        , qz        , salt        )         => K_NOISE * (gn3(qx, qy, qz, salt) + 0.5 * gn3(2.3 * qx + 7, 2.3 * qy + 7, 2.3 * qz + 7, salt));
  const smoothK = (a        , b        , x        )         => { const k = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a); return k * k * (3 - 2 * k); };

  /* The air's velocity (m/s, in the battle's frame: x east, y south, z up) at a battle point (x, y, z over the datum) and
     battle time t (s). Still air with no battle or no wind. */
  function wind(sim     , x        , y        , z        , t        , out      )      { return air(sim, x, y, z, t, out, false, NaN); }
  /* (Tankers aloft) the mean wind at the moment, without the gusts: what a towed cable's steady hang is worked out in */
  function windMean(sim     , x        , y        , z        , t        , out      )      { return air(sim, x, y, z, t, out, true, NaN); }
  /* The FDC's met message (shells.ts): the wind a battery's computer believes, layer by layer: the mean wind (no gusts,
     no vertical air), below 150 m the battle's own profile and above it the sky as it was at the met's hour, the last
     two-hourly message issued before world time t. Without an atlas place, the plain profile, as 7.29.1 had it. */
  function met(sim     , x        , y        , z        , t        , out      )      {
    const st = skyOf(sim), save = sim ? sim.windAt : undefined;
    if (sim) sim.windAt = undefined;
    try { return air(sim, x, y, z, t, out, true, st ? Math.floor((st.t0 + t) / MET_EVERY) * MET_EVERY : NaN); } finally { if (sim) sim.windAt = save; }
  }
  function air(sim     , x        , y        , z        , t        , out                 , mean         , tMet        )      {
    const o = out || { x: 0, y: 0, z: 0 };
    const w = sim && sim.wind;
    /* (The proving air 7.197) the gusts put into the air (air-events.ts): near the ground the field holds them (its windAt);
       above, the share of them the field has handed over */
    const EV = sim && sim.airEvents && sim.airEvents.length ? root.CinderAirEvents : null;
    if (!w || !(w.x || w.y)) {
      o.x = 0; o.y = 0; o.z = 0;
      /* (Downwash) still air but for what the battle's machines stir near the ground (downwash.ts) */
      const D = root.CinderDownwash;
      if (D && D.WASH.on === true && sim && sim.rotorWash && sim.rotorWash.list.length) D.washAt(sim, x, y, Math.max(0, z - groundAt(sim, x, y)), o, D.WASH.except);
      if (EV && !mean) EV.addAt(sim, x, y, z, t, o, 1);
      return o;
    }
    const agl = Math.max(0, z - groundAt(sim, x, y));
    const k = agl <= FIELD_TOP ? 0 : agl >= FIELD_TOP + BLEND ? 1 : (agl - FIELD_TOP) / BLEND;
    const field = typeof sim.windAt === 'function';
    let fx = 0, fy = 0, fz = 0;
    if (field && k < 1) {
      const f = sim.windAt(x, y, agl, t);
      if (k === 0) { o.x = f.x; o.y = f.y; o.z = f.z; return o; }
      fx = f.x; fy = f.y; fz = f.z;
    }
    /* the plain profile: the mean wind on the log profile, turning as it rises above the field (a battle without the
       field has the profile's mean all the way down, which is the field with its gusts off) */
    const zz = Math.min(BL_TOP, Math.max(0.05, agl)), sh = share(zz, roughness(sim));
    let px = (w.x || 0) * sh, py = (w.y || 0) * sh;
    if (zz > FIELD_TOP) {
      /* (a positive turn in the battle's frame, x east and y south, is clockwise seen from above) */
      const veer = VEER * DM.ln(zz / FIELD_TOP) / LN_BL, c = DM.cos(veer), s = DM.sin(veer);
      const ux = px; px = ux * c - py * s; py = ux * s + py * c;
    }
    let pz = 0, gx = 0, gy = 0, gz = 0, gusts = false;
    const st = agl > FIELD_TOP ? skyOf(sim) : null;
    if (st) {
      /* the sky: from the plain profile at 150 m to the sky's own by its boundary layer's top (at least 400 m), so the
         battle's own wind near the ground runs into the world's through the layer that joins them; the met's sky is one
         column, at the battle's middle. (Below 150 m only the sky's turbulence is read, at 150 m: the mean wind there is
         still the battle's own.) */
      const tw = st.t0 + t, ah = agl > FIELD_TOP + BLEND ? agl : FIELD_TOP + BLEND;
      if (tMet === tMet) {
        const n = metNode(st, tMet);
        level(ah, LV); const kk = LV[0], aa = LV[1];
        SK[0] = n.u[kk] + (n.u[kk + 1] - n.u[kk]) * aa; SK[1] = n.v[kk] + (n.v[kk + 1] - n.v[kk]) * aa; SK[2] = 0; SK[3] = 0; SK[4] = n.zi;
      } else skyAt(st, x, y, ah, tw, SK);
      const g = smoothK(FIELD_TOP + BLEND, Math.max(400, SK[4]), agl);
      if (g > 0) {
        /* (the sky's east and north are the battle's x and minus y) */
        const sx = SK[0], sy = -SK[1], sz = mean ? 0 : SK[2];
        px += (sx - px) * g; py += (sy - py) * g; pz = sz * g;
      }
      /* The gusts are the sky's turbulence at full size wherever the sward's field has handed over (from 100 to 150 m,
         by the same share k its own gusts fade by), not by the mean wind's blend: most of the sky's turbulence, the
         ground's friction and the day's convection, is in the boundary layer, and weighted by that blend the battle
         felt 0.03 m/s of vertical gust at 300 m where the sky's EDR called for 1.1. The field is carried rigidly by one
         wind, the sky's at a kilometre over the battle's middle as the battle began: carried by the wind at each
         height and place it was sheared more the longer a battle ran (its eddies at 300 m were 50 m deep at the start
         and 6 to 9 m two hours on). */
      if (!mean && SK[3] > 0.011) {
        const sig = 1.12 * SK[3] * DM.cbrt(Math.min(L_GUST, ah)), Q = 1 / L_GUST, adv = advOf(st);
        const qx = (x - adv[0] * t) * Q, qy = (y + adv[1] * t) * Q, qz = agl * Q;
        gx = sig * gust(qx, qy, qz, st.salts[0]); gy = sig * gust(qx, qy, qz, st.salts[1]); gz = sig * gust(qx, qy, qz, st.salts[2]);
        gusts = true;
      }
    }
    if (!field) { o.x = px; o.y = py; o.z = pz; }
    else { o.x = fx + (px - fx) * k; o.y = fy + (py - fy) * k; o.z = fz * (1 - k) + pz * k; }
    if (gusts) { o.x += gx * k; o.y += gy * k; o.z += gz * k; }
    if (EV && !mean) EV.addAt(sim, x, y, z, t, o, field ? k : 1);
    return o;
  }
  /* (Tankers aloft) The gusts finer than the field's cells, for a body smaller than them. The field above has its eddies
     on cells of 533 and 232 m: what an aircraft feels, its span and its own slowness averaging out anything much
     smaller. A refuelling hose and its basket (hose.ts) answer to eddies of a few metres to a couple of hundred, which in
     the sky's turbulence carry some tenth of its energy. They are the same turbulence: the same EDR at the same place
     and height, the same frozen field carried by the same wind, read here as the spectrum's inertial range finer than
     the field's cells, from 2 L / 2.3 (the field's finer octave's eddy, 463 m) down to a metre:
       E(k) = C eps^(2/3) k^(-5/3),  C = 1.5 (Kolmogorov's constant, Pope 2000 ch. 6),  eps^(1/3) = EDR
     laid out as FINE_N random Fourier modes (Kraichnan 1970: each a plane wave of wavenumber k on a direction of its own,
     its velocity square to it so the air neither gathers nor thins, amplitude 2 (E(k) dk)^(1/2) so that the modes'
     energy is the band's), on wavenumbers spaced evenly in their logarithm. Each mode's direction, its velocity's and its
     phase come from the battle's own gust salts, so a hose meets the same air in the page and the proofs. Read only by
     what asks (the hose): every aircraft and round reads `wind` as before. With the one air off, or no sky, none. */
  const FINE_N = 40, FINE_K0 = 2 * Math.PI / (2 * L_GUST / 2.3), FINE_K1 = 2 * Math.PI / 1.0;
  const FINES = new WeakMap                        ();
  function fineModes(st          )               {
    let M = FINES.get(st);
    if (M) return M;
    M = new Float64Array(FINE_N * 7);
    const dl = DM.ln(FINE_K1 / FINE_K0) / FINE_N, s = st.salts[0] ^ 0x6a09e667;
    for (let n = 0; n < FINE_N; n++) {
      const k = FINE_K0 * DM.exp((n + 0.5) * dl), dk = k * dl, E = 1.5 * DM.pow(k, -5 / 3);
      const ct = 2 * gh3(n, 1, 0, s) - 1, st2 = Math.sqrt(Math.max(0, 1 - ct * ct)), ph = 2 * Math.PI * gh3(n, 2, 0, s);
      const kx = st2 * DM.cos(ph), ky = st2 * DM.sin(ph), kz = ct;
      /* a velocity square to the wave: two axes across it, turned by a third draw */
      let ax = ky, ay = -kx, az = 0;
      if (ax * ax + ay * ay < 1e-6) { ax = 1; ay = 0; az = 0; }
      const al = Math.hypot(ax, ay, az); ax /= al; ay /= al; az /= al;
      const bx = ky * az - kz * ay, by = kz * ax - kx * az, bz = kx * ay - ky * ax, ps = 2 * Math.PI * gh3(n, 3, 0, s);
      const cp = DM.cos(ps), sp = DM.sin(ps), A = 2 * Math.sqrt(E * dk);
      M[n * 7] = k * kx; M[n * 7 + 1] = k * ky; M[n * 7 + 2] = k * kz;
      M[n * 7 + 3] = A * (cp * ax + sp * bx); M[n * 7 + 4] = A * (cp * ay + sp * by); M[n * 7 + 5] = A * (cp * az + sp * bz);
      M[n * 7 + 6] = 2 * Math.PI * gh3(n, 4, 0, s);
    }
    FINES.set(st, M);
    return M;
  }
  function fine(sim     , x        , y        , z        , t        , out      )      {
    const o = out || { x: 0, y: 0, z: 0 };
    o.x = 0; o.y = 0; o.z = 0;
    const w = sim && sim.wind;
    if (!oneOn() || !w || !(w.x || w.y)) return o;
    const agl = Math.max(0, z - groundAt(sim, x, y));
    const st = agl > FIELD_TOP ? skyOf(sim) : null;
    if (!st) return o;
    const ah = agl > FIELD_TOP + BLEND ? agl : FIELD_TOP + BLEND;
    skyAt(st, x, y, ah, st.t0 + t, SK);
    const edr = SK[3];
    if (!(edr > 0.011)) return o;
    const M = fineModes(st), adv = advOf(st), qx = x - adv[0] * t, qy = y + adv[1] * t, qz = agl;
    let gx = 0, gy = 0, gz = 0;
    for (let n = 0; n < FINE_N; n++) {
      const j = n * 7, c = DM.cos(M[j] * qx + M[j + 1] * qy + M[j + 2] * qz + M[j + 6]);
      gx += M[j + 3] * c; gy += M[j + 4] * c; gz += M[j + 5] * c;
    }
    /* (E goes as eps^(2/3) = EDR^2, so the amplitudes as EDR) */
    o.x = gx * edr; o.y = gy * edr; o.z = gz * edr;
    return o;
  }
  /* the gust field's one carrying wind (m/s east and north): the sky's at 1 km over the battle's middle at its first
     minute, kept */
  function advOf(st          )           {
    if (!st.adv) { const n = nodeAt(st, 0, 0, Math.floor(st.t0 / 60)); level(1000, LV); const k = LV[0], a = LV[1]; st.adv = [n.u[k] + (n.u[k + 1] - n.u[k]) * a, n.v[k] + (n.v[k + 1] - n.v[k]) * a]; }
    return st.adv;
  }
  /* the met's column at the battle's middle at the met's hour, kept */
  function metNode(st          , tMet        )          {
    let n = st.met.get(tMet);
    if (!n) { n = readNode(st, 0, 0, tMet); if (st.met.size > 4) st.met.clear(); st.met.set(tMet, n); }
    return n;
  }

  /* ---- one air (The air aloft 7.38) -------------------------------------------------------------------------------------- */
  /* The battle's air at a height: what every flying thing in it reads (the header's ONE AIR). With no atlas place, the
     standard day at the battle's datum and offset (at, above); placed, the sky's column over the battle's middle, read at
     the levels SKY_Z over its own ground: the temperature straight between two levels and the pressure's log straight
     between them (exact for a layer of even temperature; with the lapse of the standard, 0.04 % at the middle of a
     kilometre's gap), and the two world minutes either side of the moment mixed by the time between them, as the wind's
     columns are. One column, not the kilometre grid the wind is read on: across a battle the air's temperature changes
     by a kelvin or two at most (a sea breeze's front), a few parts in a thousand of its density, and every round in
     flight asks it every step. Above the column's top (30 km over its ground) the standard's own shape carries on from
     the column's last level. Below its ground (a hollow in the battle's map), the lowest gap's slope carries on. */
  const ONE = SIMC ? (SIMC.oneAirModel || (SIMC.oneAirModel = { on: true })) : { on: true };
  if (SIMC) { const L = SIMC.livingSwitches || (SIMC.livingSwitches = []); if (!L.includes('oneAirModel')) L.push('oneAirModel'); }
  const oneOn = ()          => ONE.on !== false;
  const newAir = ()           => ({ h: 0, H: 0, T: 0, p: 0, rho: 0, a: 0, sigma: 0 });
  const CA = [0, 0], CB = [0, 0], LT = [0, 0], SA = newAir(), SB = newAir(), SG = newAir();
  /* a node's temperature (K) and ln p at hASL (m) into o */
  function colAt(n         , hASL        , o          )       {
    const agl = hASL - n.elev, top = SKY_Z[NZ - 1];
    if (agl > top) {
      const hi = at(hASL, 0, SA), lo = at(n.elev + top, 0, SB);
      o[0] = n.T[NZ - 1] + hi.T - lo.T; o[1] = n.L[NZ - 1] + DM.ln(hi.p / lo.p);
      return;
    }
    level(agl, LT);
    const k = LT[0], a = LT[1];
    o[0] = n.T[k] + (n.T[k + 1] - n.T[k]) * a; o[1] = n.L[k] + (n.L[k + 1] - n.L[k]) * a;
  }
  /* the state from a temperature and a pressure: density by the gas law, the speed of sound by the temperature */
  function stateOf(o          , h        , T        , p        )           {
    o.h = h; o.H = R_GEO * h / (R_GEO + h); o.T = T; o.p = p; o.rho = p / (R_AIR * T); o.a = Math.sqrt(GAMMA * R_AIR * T); o.sigma = o.rho / RHO0;
    return o;
  }
  /* The air (T, p, rho, a, sigma) at height z over a battle's datum and battle time t (s; the battle's own by default).
     With S.oneAirModel off, the standard day at the datum and offset, as a battle placed or not had before 7.38. */
  function airOf(sim     , z        , out           , t         )           {
    const o = out || newAir(), h = datumOf(sim) + z, st = oneOn() ? skyOf(sim) : null;
    if (!st) return at(h, dTOf(sim), o);
    const tw = st.t0 + (t === undefined ? (sim.time || 0) : t), fm = tw / 60, m0 = Math.floor(fm), bm = fm - m0;
    colAt(nodeAt(st, 0, 0, m0), h, CA);
    let T = CA[0], L = CA[1];
    if (bm > 0) { colAt(nodeAt(st, 0, 0, m0 + 1), h, CB); T += (CB[0] - T) * bm; L += (CB[1] - L) * bm; }
    return stateOf(o, h, T, DM.exp(L));
  }
  /* (Carb ice 7.158) The air's water vapour at z over a battle's datum (Pa), what a carburettor's venturi can ice from: the
     sky's own at the battle's place, height and time (sky.ts humid, the vapour its moisture model gives); with no atlas
     place, the battle's weather's share of saturation at its own air's temperature (EST: rain, fog or a storm near
     saturation, 0.97; a clear day a temperate day's mean, 0.65; falling snow 0.9) */
  const VH      = {}, VA      = newAir();
  function vapourOf(sim     , z        , t         )         {
    const st = oneOn() ? skyOf(sim) : null, SK = root.CinderSky;
    if (st && SK && SK.humid) { const H = SK.humid(st.lat, st.lon, datumOf(sim) + z, st.t0 + (t === undefined ? (sim.time || 0) : t), VH); return H && H.e > 0 ? H.e : 0; }
    const w = sim && sim.weather, rh = w === 'RAIN' || w === 'FOG' || w === 'STORM' ? 0.97 : w === 'SNOWFALL' ? 0.9 : 0.65;
    const T = airOf(sim, z, VA, t).T - 273.15;
    return rh * 611.2 * DM.exp(17.67 * T / (T + 243.5));
  }
  /* The air a battery's met message gives (shells.ts): the sky's column at the battle's middle as it was at the met's hour,
     the last two-hourly message before battle time t; with no atlas place, the battle's air. */
  function metAir(sim     , z        , t        , out           )           {
    const o = out || newAir(), st = oneOn() ? skyOf(sim) : null;
    if (!st) return airOf(sim, z, o, t);
    const h = datumOf(sim) + z, n = metNode(st, Math.floor((st.t0 + t) / MET_EVERY) * MET_EVERY);
    colAt(n, h, CA);
    return stateOf(o, h, CA[0], DM.exp(CA[1]));
  }
  /* The share of the standard sea level's density the air has at z over a battle's datum: what a drag worked out for that
     density (k = rho0 Cd A / 2m) is scaled by where the body is. 1 with S.oneAirModel off: every body dragged at sea level
     on a standard day, as before 7.38. */
  function sigmaOf(sim     , z        , t         )         { return oneOn() ? airOf(sim, z, SG, t).sigma : 1; }
  /* The speed of sound (m/s) at z over a battle's datum, the battle's own air: for what the battle times by it (a shell's
     whistle ahead of it, whether a round leaves its muzzle faster than sound). null with S.oneAirModel off, so the callers
     keep the constants they had before 7.38. */
  function soundAt(sim     , z        , t         )                { return oneOn() ? airOf(sim, z, SG, t).a : null; }
  /* The air of a place on the atlas that is not a battle (IN THE AIR's fights over a place of their own: airfight.ts): the
     sky's column at lat, lon, from world time t0 (s), as a battle placed there reads it. read(hASL, t, out): the air at hASL
     (m) t seconds on. With the sky not loaded, or S.oneAirModel or S.skyAloftModel off, the standard day. */
  function placeAir(lat        , lon        , t0        )                                                                  {
    const st           = { atlas: null, lat, lon, cos: DM.cos(lat * Math.PI / 180), t0, cx: 0, cy: 0, minutes: new Map(), met: new Map(), salts: [0, 0, 0] };
    return {
      read(hASL        , t        , out           )           {
        const o = out || newAir();
        if (!oneOn() || SKY_M.on === false || !root.CinderSky) return at(hASL, 0, o);
        const tw = t0 + t, fm = tw / 60, m0 = Math.floor(fm), bm = fm - m0;
        colAt(nodeAt(st, 0, 0, m0), hASL, CA);
        let T = CA[0], L = CA[1];
        if (bm > 0) { colAt(nodeAt(st, 0, 0, m0 + 1), hASL, CB); T += (CB[0] - T) * bm; L += (CB[1] - L) * bm; }
        return stateOf(o, hASL, T, DM.exp(L));
      },
    };
  }

  root.CinderAir = { G0, R_AIR, GAMMA, R_GEO, R_E, RHO0, mu, LAYERS, TOP, TAIL_H, TAIL_RHO, T_TOP, FIELD_TOP, BLEND, BL_TOP, VEER,
    at, gravity, gEff, orbital, potential, datumOf, dTOf, heightASL, groundAt, share, roughness, wind, met, skyOf, skyAt, SKY_Z, CELL, MET_EVERY, L_GUST, vapourOf,
    ONE, airOf, metAir, sigmaOf, soundAt, placeAir, fine, FINE_N, windMean };
  if (typeof module !== 'undefined') module.exports = root.CinderAir;
})(typeof globalThis !== 'undefined' ? globalThis : this);

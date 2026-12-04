/* GENERATED from src/trains.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* trains.ts (The Vir line 7.34, piece 1): a train's motion along its line, the one model of it at every distance.

   A train is a mass on a line, so its motion has one degree of freedom: how far along it is. What moves it is a balance
   of forces, the standard one railways have used for a century:

     the locomotives' pull     what their driven wheels can grip at low speed (adhesion: mu times the weight on them), and
                               what their engines can give at speed (power over speed); the lower of the two
     the train's resistance    Davis's equation (1926): a part for every tonne (bearings and rolling), a part for every
                               axle, a part that grows with speed (flanges, sway), and the air, which grows as its square
     the hill                  m g times the grade: one per cent of grade is 98 newtons a tonne, more than all the rest of
                               a freight train's resistance below 60 km/h, which is why grades decide how heavy a train is
     the curves                Roeckl's rule, 650 / (R - 55) newtons a kilonewton of weight, for curves over 300 m
     the brakes                air brakes that take seconds to bite along a long train, and as long again to let go

   and the driver, who plans from what he can see and knows of the line ahead: the speed limits, the next stop, a signal
   at danger, the train in front. He brakes on a curve of speed against distance (the speed from which he can still slow
   to each limit at the deceleration he trusts the brakes for), and works the throttle to hold just under it.

   Grip is the weather's: dry rail with sand gives about 0.30, wet 0.22, frost or snow 0.16 (EST, the usual working
   figures), so a heavy train that climbs a grade in the dry can be held to a crawl on the same grade in sleet.

   Nothing here knows whether the train is a line on the atlas or wagons in a battle. The world steps it a second at a
   time (freight.ts); a battle window will step it at its own step. The model is the same; only the step differs.

     CinderTrains.LOCOS, WAGONS         the rolling stock, fictional, in the band real stock of its kind occupies
     CinderTrains.body(cars)             sums a consist: masses, axles, length, adhesive weight, power, brakes
     CinderTrains.resist(b, v)           Davis's resistance of the whole train at v (N)
     CinderTrains.pull(b, v, mu)         the most the locomotives can pull at v on rail of grip mu (N)
     CinderTrains.step(st, b, at, dt)    one step of the forces: st {v, thr, brk, brkOn}, at {grade, radius, mu} -> st.a, st.v
     CinderTrains.drive(st, b, look, d)  the driver's throttle and brake from what lies ahead (look: [{d, v}])
     CinderTrains.loadTable(loco, n, grade, mu)  the heaviest trailing load n locomotives can start on that grade */
(function (root     ) {
  'use strict';
  const G = 9.81;
  const T      = root.CinderTrains || (root.CinderTrains = {});

  /* ---- the rolling stock ----------------------------------------------------------------------------------------- */
  /* A locomotive: mass (t), axles (all driven), power at the rail (W: the diesel's output after the generator, the
     motors and the gears, about 80 % of the engine's), the grip it gets on dry sanded rail, its top speed (m/s), length
     over couplers (m), frontal area (m2) and the share of its mass that turns (wheels, gears, armatures: a heavy diesel-
     electric's is large). The Bison is a six-axle freight diesel of the kind that has worked every plain since the
     1960s: 138 t, 2,250 kW in the engine (EST, in the band of its kind). */
  const LOCOS                      = {
    bison: { key: 'bison', name: 'Bison', role: 'six-axle diesel-electric freight locomotive', mass: 138, axles: 6, power: 1850e3, mu: 0.30,
      vmax: 100 / 3.6, len: 18.2, area: 10.5, rot: 0.22, fuel: 6.4, note: 'the plains\' freight engine, two to a heavy train' },
    marten: { key: 'marten', name: 'Marten', role: 'four-axle diesel-electric for branch work', mass: 88, axles: 4, power: 960e3, mu: 0.29,
      vmax: 90 / 3.6, len: 15.4, area: 9.6, rot: 0.2, fuel: 3.4, note: 'the branches\' engine: light enough for their bridges' }
  };
  /* A wagon: tare and the most it may carry (t), axles, length over couplers (m), the area it shows the air (m2) and its
     turning share. Lengths and masses in the band of the standard four-axle stock of a 1,520 mm railway (EST). */
  const WAGONS                      = {
    flat: { key: 'flat', name: 'bogie flat', tare: 22, load: 70, axles: 4, len: 14.6, area: 8.5, rot: 0.05, note: 'armour and guns, chained down' },
    van: { key: 'van', name: 'covered van', tare: 24, load: 68, axles: 4, len: 15.4, area: 9.0, rot: 0.05, note: 'crates: ammunition, rations, stores' },
    tank: { key: 'tank', name: 'tank wagon', tare: 24.5, load: 61, axles: 4, len: 12.0, area: 8.0, rot: 0.05, note: '73 m3 of fuel' },
    hopper: { key: 'hopper', name: 'open hopper', tare: 23, load: 70, axles: 4, len: 13.9, area: 8.0, rot: 0.05, note: 'coal, coke, grain' },
    coach: { key: 'coach', name: 'coach', tare: 52, load: 6, axles: 4, len: 24.5, area: 10.0, rot: 0.06, note: 'men: an escort, a draft, a guard' }
  };
  T.LOCOS = LOCOS; T.WAGONS = WAGONS;

  /* ---- a consist, summed ------------------------------------------------------------------------------------------- */
  /* cars: [{loco: 'bison'} | {wagon: 'flat', load: t}], front first. The lead locomotive meets the air face on; Davis gave
     it its own, much larger, coefficient. */
  T.body = function (cars       )      {
    let m = 0, me = 0, n = 0, len = 0, adh = 0, P = 0, mu = 0.3, roll = 0, axl = 0, lin = 0, air = 0, nLoco = 0;
    cars.forEach((c     , i        ) => {
      const L = c.loco ? LOCOS[c.loco] : null, W = c.wagon ? WAGONS[c.wagon] : null, k = L || W;
      if (!k) return;
      const mass = L ? L.mass : W.tare + Math.min(W.load, c.load || 0);
      m += mass; me += mass * (1 + k.rot); n += k.axles; len += k.len;
      /* Davis (1926) in SI: 6.37 N a tonne, 129 N an axle, b' m v, c' A v2 (b' 0.494 for freight wagons and 0.329 for
         locomotives and coaches; c' 0.575 for the leading locomotive, 0.120 for freight wagons and trailing engines,
         0.082 for coaches), converted from his pounds a ton, miles an hour and square feet. */
      roll += 6.37 * mass; axl += 129 * k.axles;
      lin += (L || c.wagon === 'coach' ? 0.329 : 0.494) * mass;
      air += (L && nLoco === 0 && i === 0 ? 0.575 : c.wagon === 'coach' ? 0.082 : 0.120) * k.area;
      if (L) { adh += L.mass; P += L.power; mu = L.mu; nLoco++; }
    });
    /* Full service braking of a loaded freight train on the level: about 0.45 m/s2, less than a lorry's tenth (EST: the
       usual working figure for air-braked freight). The brakes reach the last wagon later the longer the train: the
       application runs down the pipe and fills the cylinders, a few seconds plus about a second for every 150 m. */
    return { cars, mass: m, massEff: me, axles: n, len, adhesive: adh, power: P, mu, nLoco, roll, axl, lin, air,
      brake: 0.45, brakeLag: 3 + len / 150 };
  };

  /* Davis's resistance at v (m/s), N */
  T.resist = function (b     , v        )         { return b.roll + b.axl + b.lin * v + b.air * v * v; };
  /* the most the locomotives can pull at v: grip below the speed where power takes over, power over speed above it */
  T.pull = function (b     , v        , mu        )         {
    if (!b.nLoco) return 0;
    return Math.min((mu == null ? b.mu : mu) * b.adhesive * 1000 * G, b.power / Math.max(v, 0.5));
  };
  /* Roeckl's curve resistance, N a kN of weight, for standard and broad gauge main lines */
  T.curveDrag = function (R        )         { if (!R || R > 20000) return 0; return R >= 300 ? 650 / (R - 55) : 500 / Math.max(R - 30, 40); };

  /* ---- one step of the forces --------------------------------------------------------------------------------------- */
  /* st: {v, thr (0-1), brk (0-1, the driver's command), brkOn (0-1, what the brakes along the train are doing)};
     at: {grade (rise over run), radius (m), mu}. Semi-implicit: the new speed from this step's forces. A train never runs
     backwards here: on a grade too steep to start, it stands on its brakes (st.stall counts the seconds). */
  T.step = function (st     , b     , at     , dt        )      {
    const lagOn = b.brakeLag, lagOff = b.brakeLag * 2;
    st.brkOn += (st.brk - st.brkOn) * Math.min(1, dt / (st.brk > st.brkOn ? lagOn : lagOff));
    const v = st.v, M = b.mass * 1000, Me = b.massEff * 1000;
    const Ft = (st.thr || 0) * T.pull(b, v, at.mu);
    const R = T.resist(b, v), Fg = M * G * (at.grade || 0), Fc = M * G * T.curveDrag(at.radius) / 1000;
    const Fb = st.brkOn * b.brake * M;
    let a = (Ft - Fg - Fc - (v > 0.01 ? R + Fb : 0)) / Me;
    /* standing: friction and the brakes hold it unless the net push beats them */
    if (v <= 0.01) { const hold = R + Fb; const push = Ft - Fg - Fc; a = Math.abs(push) > hold && push > 0 ? (push - hold) / Me : 0; }
    st.a = a; st.v = Math.max(0, v + a * dt);
    st.F = { Ft, R, Fg, Fc, Fb };
    st.stall = st.thr > 0.95 && st.v < 0.05 && Fg > 0 ? (st.stall || 0) + dt : 0;
    return st;
  };

  /* ---- the driver ------------------------------------------------------------------------------------------------- */
  /* look: what he knows lies ahead, as [{d: metres ahead, v: the speed he must be down to there}], the line's limits,
     the stop he is booked for, a signal at danger (v 0). d: the driver {plan: the deceleration he trusts the brakes for
     (m/s2), react (s), margin (m/s)}. The braking curve: from v_c at d_c away he can still come down to it if
     v <= sqrt(v_c^2 + 2 a (d_c - v t_react)); the lowest of these over everything ahead is the most he may run at now.
     He is easier on a falling grade (the brakes have the hill against them) and plans on the grade where he stands. */
  T.drive = function (st     , b     , look       , d     , grade        )      {
    const a = Math.max(0.08, d.plan - G * Math.max(0, -(grade || 0)));
    let allow = Infinity;
    for (const c of look) {
      const room = c.d - st.v * d.react - (c.v === 0 ? 8 : 0);
      const vv = room <= 0 ? c.v : Math.sqrt(c.v * c.v + 2 * a * room);
      if (vv < allow) allow = vv;
    }
    const set = allow - d.margin, v = st.v;
    /* within a train's length of a stop he is creeping in */
    if (allow < 0.6 && v < 0.6) { st.thr = 0; st.brk = 1; return st; }
    /* under: off the brakes, then power; about right: hold it on the throttle; a little over: ease off and let her
       coast; well over: the brakes (a heavy train is not braked for a few tenths: it is checked, and that takes time) */
    if (v < set - 0.6) { st.brk = Math.max(0, st.brk - 0.25); if (st.brk < 0.05) st.thr = Math.min(1, st.thr + 0.08); }
    else if (v <= set + 0.4) { st.brk = Math.max(0, st.brk - 0.1); st.thr = Math.max(0, Math.min(1, st.thr + (set - v) * 0.05)); }
    else if (v <= set + 1.5) { st.brk = Math.max(0, st.brk - 0.1); st.thr = Math.max(0, st.thr - 0.1); }
    else { st.thr = Math.max(0, st.thr - 0.25); if (st.thr < 0.05) st.brk = Math.min(1, Math.max(st.brk, (v - set) / 3)); }
    if (v > allow + 1.2) { st.thr = 0; st.brk = 1; }
    st.allow = allow;
    return st;
  };

  /* ---- the load table ------------------------------------------------------------------------------------------- */
  /* The heaviest trailing load (t) n locomotives can start from a stand on a grade, on rail of grip mu: the grip, less the
     engines' own hill and rolling, over each trailing tonne's hill and rolling at a crawl (Davis at 2 m/s for a loaded
     four-axle wagon of 90 t: about 13 N a tonne). Railways publish this per engine per section; the yards keep to it. */
  T.loadTable = function (loco        , n        , grade        , mu        )         {
    const L = LOCOS[loco]; if (!L) return 0;
    const grip = (mu == null ? L.mu : mu) * L.mass * n * 1000 * G;
    const own = L.mass * n * 1000 * G * grade + n * (6.37 * L.mass + 129 * L.axles);
    const perT = 1000 * G * grade + 13;
    return Math.max(0, Math.floor((grip - own) / perT));
  };
  /* grip by the weather: the atlas's day at the place (rain, snow lying, frost) to the rail's mu */
  T.railGrip = function (w     )                               {
    if (!w) return { mu: 0.30, rail: 'dry' };
    /* the atlas's day (atlas-time.ts weather): snow lying or falling, the night's frost, the day's rain */
    const frost = !!w.frost || (w.tMin != null && w.tMin < 0), wet = (w.precipMm || 0) > 0.5;
    const snow = (w.snowCm || 0) > 0.5 || /SNOW|SLEET/.test(w.kind || '');
    if (snow) return { mu: 0.16, rail: 'snow on the rail' };
    if (frost && wet) return { mu: 0.16, rail: 'ice on the rail' };
    if (wet) return { mu: 0.22, rail: 'wet' };
    if (frost) return { mu: 0.25, rail: 'dry, frost overnight' };
    return { mu: 0.30, rail: 'dry' };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* GENERATED from src/airlift.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* airlift.ts (Tankers aloft, pieces 2 and 3): THE WORLD's air cargo, and the planner who refuels in the air only when it
   pays.

   THE FIELDS (PROPOSALS, to be corrected). Ust-Vir's field on the polder west of the port; the airbase of 7.23
   (airbase.ts: the field beside the headquarters, its runway the War's 1,800 m) placed on the meadows west of Porechensk,
   the Compact's railhead; one field for each of the Compact's six coasts, at the coast's mark (or the land nearest it);
   Zarechye's field at Kurgansk and the Low Valley garrison's strip at Punt, 800 m up at the head of the valley. Each
   field's height is the sky's own ground (sky.ts site), so the air a crew finds there is the air the sky has. A runway
   is laid into the wind of the country (the mean of the sky's large-scale 10 m wind over the year's months), or, in a
   valley, along the valley (the bearing over which the ground changes least).

   THE FLIGHTS (a DRAFT from the lore, as the trains' timetable and the sailing list are): the Compact's air bridge from
   its coasts to Ust-Vir and the airbase (ammunition from the filling works on the fourth coast, stores from the
   victualling yards on the third, drafts of men from the first), the Line Army's daily flight up to the Low Valley's
   garrison, and the Compact's rescue helicopters ferried from their overhaul on the second coast to the Vir. Each
   aircraft comes back empty when it has been turned round.

   THE AIRCRAFT are the one model's (Wings, wings-lift.ts: the Stork C.1 transport and its tanker mark the Stork K.2, read
   through CinderWingsLift: figures, level, cruise, climb, breguet, takeoff); nothing about them is kept here. The
   helicopter's power is flight.ts's (powerFor, powerAvail on its rotor's figures); its fuel figures are read from the
   model where it carries them, and until it does no helicopter is planned.

   THE FUEL (the Breguet range equation, a leg at a time). For a propeller aircraft flying at true airspeed V with lift
   over drag L/D, propulsive efficiency eta and power-specific fuel consumption sfc (kg/J), the fuel flow is
   sfc P = sfc m g V / (eta L/D), so dm/dt = -m / tau with tau = eta L/D / (sfc g V), and over the AIR a distance s_air
   takes it from m0 to m1 = m0 exp(-s_air / k), k = eta L/D / (sfc g): the Breguet range R = k ln(m0 / m1). The wind
   enters through the time: over a segment of ground s with a wind along the track w and across it c, the ground speed is
   GS = sqrt(V^2 - c^2) + w, the time s / GS, and the air distance V s / GS: a headwind makes the same ground cost more
   air. Each leg is cut into segments of at most 100 km; each reads the sky's wind at its middle, at the level, at the
   hour it is passed (the plan reads them at the briefing's hour: the forecast is the sky as it was when the crew was
   briefed, and the sky moves on). k is the model's, at the leg's mean mass and the level's temperature (the Breguet
   assumption: L/D held over the leg). On top: the climb's height as fuel (its potential energy m g h at the propellers'
   efficiency, sfc m g h / eta), taxi and take-off, the approach. Reserves by ICAO Annex 6 Part I (4.3.6.3): contingency
   5 % of the trip, the fuel to the alternate, and the final reserve of 30 minutes' holding 450 m (1,500 ft) over it,
   at the speed of least fuel flow.

   THE PAYLOAD AGAINST THE RANGE. The planner loads what is waiting at the terminal, oldest first, and takes off a
   pallet at a time from the back of the queue until: the zero-fuel mass is within its limit, the fuel the plan needs
   fits the tanks, and the take-off mass is within the structure's limit and within what the runway allows on the day:
   the model's take-off distance to 15 m at the field's air (the sky's temperature and pressure there at the hour, so a
   hot afternoon at a high field lengthens the run through the wing and the engines both), factored by 1.15 as the civil
   rules factor an all-engines take-off (FAR 25.113). What is left waits at the terminal for the next flight, and its
   papers say why.

   THE WEATHER. A field is open while its ceiling (the lowest layer of five oktas or more, sky.ts clouds; a fog of half
   cover or more hides the sky) and its visibility (in fog by Koschmieder, 3.912 over the fog's extinction; in rain and
   snow by the rate, EST) are at or above its approach's minima: a category I instrument landing system's 60 m and
   550 m (ICAO), a non-precision approach's 120 m and 1,500 m, a visual approach up a valley's 300 m and 5 km (EST); and
   its crosswind is within the aircraft's limit. A flight goes only if its destination is forecast open at its arrival
   and an alternate is forecast above the alternate's planning minima (EST: 120 m and 1,600 m more, in the spirit of the
   standard alternate minima); the forecast is the sky at the opening hour of the three-hour period the arrival falls in
   (a terminal forecast's change groups), so weather that comes between is met on arrival: the crew holds while its fuel
   above the diversion's lasts, then diverts, and flies on when the destination opens. A flight that cannot go waits
   half an hour at a time, and after twelve hours is cancelled.

   THE PALLETS AND THEIR PAPERS, as the trains' and the ships' loads: what is on it (the battle's own natures), its lot
   and the works that made it and the day, built up and weighed at the air terminal, loaded at a position in the hold,
   flown, delivered to the depot at the destination; or left at the terminal, where and why, for the next flight.

   THE PLANNER WHO REFUELS IN THE AIR ONLY WHEN IT PAYS. A job that its aircraft cannot do on its own fuel (a ferry's sea
   crossing past its range; an air bridge leg past the range with the payload wanted) is weighed four ways: on its own
   fuel (less payload, if that is the trade), by fuel stops (the fields within reach, each a turn-round), by a tanker (the
   tanker's own fuel by the same sums: out to the rendezvous, its orbit, the offload, home with its reserves), or wait for
   a better sky. It takes a tanker only when that delivers more, sooner or at all: "sooner" by more than the tanker's own
   hours in the air (a tanker's hour is worth a ferry's, EST), "more" by a pallet at least. And only when refuelling is
   possible at all: the receiver has a probe; the two can fly together (the receiver's top level speed at the rendezvous,
   heavy with the fuel it has just taken, against the tanker's least safe speed with its flaps half out, 1.3 times its
   stall at its mass then, as low and slow as it can, which is why a helicopter is refuelled a few thousand feet up at
   some 105 to 120 knots); it is light (the sun above 6 degrees under the horizon, civil twilight) or both crews have the
   goggles, with a moon up and a fifth lit or a clear sky above for them to work with; the air at the track is smooth
   (the sky's EDR under 0.15, Sharman and Pearson's light turbulence for a medium aircraft); and there is clear air
   between the cloud layers: a block of 600 m between 600 m and 3,000 m over the ground, 150 m clear of any layer of two
   oktas or more (EST). Each choice goes on the flight's card with its reasons.

   Deterministic: the world's stream (freight.ts's hash, salted 'air:') for the terminal's work only, as the yards' work
   is the trains'; everything else is the sky and the model. Nothing here changes a train, a load, a ship or her papers.

     CinderAirlift.fields()                     the fields: {list, by}
     CinderAirlift.fieldWx(f, t)                a field's weather: ceiling, visibility, wind, temperature, density altitude
     CinderAirlift.legSums(mark, a, b, o)       a leg's fuel and time by Breguet through the sky's winds
     CinderAirlift.range(mark, o)               the Breguet range of a load and a fuel in a steady wind (the check's)
     CinderAirlift.attach(W)                    the air for a freight world (W.air): .at(t), .card(fl, t), .papers(p, t),
                                                .find(id), .flights, .month(t0, t1) (counts) */
(function (root     ) {
  'use strict';
  const AL      = root.CinderAirlift || (root.CinderAirlift = {});
  const RAD = Math.PI / 180, RE = 6371e3, DAY = 86400, HOUR = 3600, ZONE = 2, G0 = 9.80665;
  const A = ()      => root.CinderAtlas, AT = ()      => root.CinderAtlasTime, SKY = ()      => root.CinderSky, FR = ()      => root.CinderFreight;
  const WL = ()      => root.CinderWingsLift, FL = ()      => root.CinderFlight, AIR = ()      => root.CinderAir;
  const dayStart = (d        ) => d * DAY - ZONE * HOUR;
  const dayOf = (t        ) => Math.floor((t + ZONE * HOUR) / DAY);
  const clamp = (v        , a        , b        ) => v < a ? a : v > b ? b : v;
  const r100 = (m        ) => Math.round(m / 100) * 100;

  /* ---- the planner's rules (EST unless a source is named) --------------------------------------------------------------- */
  const SEG = 200e3;                         // a leg's segments, at most this long (m): the winds aloft change over some hundreds of kilometres
  const LEVELS = [4500, 6000, 7500];         // the transport's cruise levels the planner weighs (m): the class's band
  const ALT_LEVEL = 3000;                    // a diversion is flown low and short (m)
  const HOLD_H = 450, HOLD_T = 1800;         // the final reserve: 30 min at 450 m (1,500 ft) over the field (ICAO Annex 6)
  const CONT = 0.05;                         // contingency, 5 % of the trip (ICAO Annex 6 Part I 4.3.6.3)
  const TAXI_T = 600, TAXI_SHARE = 0.4;      // taxi and take-off: 10 min at 40 % of the cruise's flow
  const APP_T = 480;                         // the approach and landing: 8 min at the holding's flow
  const TO_FACTOR = 1.15;                    // the runway needed: the all-engines distance to 15 m, x1.15 (FAR 25.113)
  const FLAP_TO = 0.5;                       // the flap a heavy take-off is made with, half its travel
  const ROC_MIN = 1.5;                       // a level is usable while the aircraft still climbs 1.5 m/s there (300 ft/min, the cruise ceiling's)
  const WAIT = 1800, WAIT_MAX = 12 * HOUR;    // a flight that cannot go waits half an hour at a time, twelve hours at most
  const TURN = 90 * 60;                      // an aircraft turned round for its return: unloaded, fuelled, inspected
  const BRIEF = 90 * 60;                     // the crew briefed this long before the booked departure
  const TAF = 3 * HOUR;                      // the forecast's period: the sky at its opening hour
  const ALT_DH = 120, ALT_VIS = 1600;        // an alternate's planning minima over its approach's
  const TO_VIS = 400;                        // the least visibility to take off in (ICAO, a lit runway with its centre line)
  const CEIL_OKTAS = 0.625;                  // a ceiling is a layer of five oktas or more
  const XWIND = 15;                          // the squadron's crosswind limit (m/s, some 30 kt) while the model's limits part has none
  const PALLET_TARE = 160, PALLET_MAX = 4500; // a pallet of the 463L kind: its tare with its nets, and its most (kg)
  const MAN = 90;                            // a man with his kit (freight.ts LOADS.men: 0.09 t); his seat is the model's (wings-lift.ts seats)
  const STOP_TURN = 45 * 60;                 // a fuel stop's turn-round
  const RV_EARLY = 15 * 60;                  // the tanker on station this long before the receivers
  const RV_JOIN = 10 * 60;                   // the receivers' join and stabilise before the first contact
  const RV_BAND = 600, RV_LOW = 600, RV_HIGH = 3000, RV_CLEAR = 150, RV_OKTAS = 0.25;
  const EDR_SMOOTH = 0.15;                   // Sharman and Pearson 2017: light turbulence for a medium aircraft
  const V_MARGIN = 5;                        // the room a receiver needs under its own top speed to close and hold (m/s; the tanker's speed is its pod's, wings-lift.ts refuel)
  const TWILIGHT = -6, MOON_LIT = 0.2;
  /* a helicopter's fuel by ICAO Annex 6 Part III (instrument flight, as recalled): the trip, contingency (10 % of it, EST),
     an approach at the destination (5 minutes, EST), an alternate's where the destination's forecast is not well clear of
     its minima, and 30 minutes held at the speed of least power over where it lands at last */
  const HELO_RES = 30 * 60, HELO_CONT = 0.10, HELO_APP = 5 * 60;
  const HELO_LEVEL = 900;                    // the helicopters' ferry height over the ground or the sea (m)
  const HELO_SEG = 20e3;

  /* ---- the world's stream: freight.ts's hash, with the air's own salt ------------------------------------------------- */
  function stream(str        )               { let s = FR().hash('air:' + str) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

  /* ---- the sphere ------------------------------------------------------------------------------------------------- */
  function hav(lo1        , la1        , lo2        , la2        )         {
    const a = Math.sin((la2 - la1) * RAD / 2), b = Math.sin((lo2 - lo1) * RAD / 2);
    return 2 * RE * Math.asin(Math.min(1, Math.sqrt(a * a + Math.cos(la1 * RAD) * Math.cos(la2 * RAD) * b * b)));
  }
  function bearing(lo1        , la1        , lo2        , la2        )         {
    const p1 = la1 * RAD, p2 = la2 * RAD, dl = (lo2 - lo1) * RAD;
    return (Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)) / RAD + 360) % 360;
  }
  function slerp(lo1        , la1        , lo2        , la2        , f        )           {
    const v = (lo        , la        ) => [Math.cos(la * RAD) * Math.cos(lo * RAD), Math.cos(la * RAD) * Math.sin(lo * RAD), Math.sin(la * RAD)];
    const a = v(lo1, la1), b = v(lo2, la2), d = Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1));
    if (d < 1e-9) return [lo1, la1];
    const s = Math.sin(d), wa = Math.sin((1 - f) * d) / s, wb = Math.sin(f * d) / s;
    const x = wa * a[0] + wb * b[0], y = wa * a[1] + wb * b[1], z = wa * a[2] + wb * b[2];
    return [Math.atan2(y, x) / RAD, Math.atan2(z, Math.hypot(x, y)) / RAD];
  }
  AL.hav = hav; AL.bearing = bearing; AL.slerp = slerp;
  /* a great circle cut into segments of at most `step` metres: each one's length, middle and bearing there */
  const ROUTES = new Map             ();
  function route(a     , b     , step         )      {
    const st = step || SEG, key = a.lon + ',' + a.lat + '>' + b.lon + ',' + b.lat + ':' + st;
    let R = ROUTES.get(key); if (R) return R;
    const len = hav(a.lon, a.lat, b.lon, b.lat), n = Math.max(1, Math.ceil(len / st)), segs        = [];
    for (let i = 0; i < n; i++) {
      const p = slerp(a.lon, a.lat, b.lon, b.lat, (i + 0.5) / n), q = slerp(a.lon, a.lat, b.lon, b.lat, (i + 1) / n), o = slerp(a.lon, a.lat, b.lon, b.lat, i / n);
      segs.push({ s: len / n, lon: p[0], lat: p[1], brg: bearing(o[0], o[1], q[0], q[1]), end: q });
    }
    R = { len, segs, a, b }; ROUTES.set(key, R);
    return R;
  }

  /* ---- the craft: read from the one model ------------------------------------------------------------------------------- */
  /* The transport and its tanker mark are Wings types (wings-lift.ts); their figures and their performance are the model's
     own, asked for with rounded inputs (masses to 100 kg, temperatures to a whole kelvin) so that flights alike share the
     model's cache. */
  const FIG = new Map             ();
  function figures(mark        )      {
    if (FIG.has(mark)) return FIG.get(mark);
    const L = WL(), F = L && L.figures ? L.figures(mark) : null;
    FIG.set(mark, F || null);
    return F || null;
  }
  AL.figures = figures;
  const Q = (x        ) => Math.round(x);
  /* THE PLANNER'S CHARTS. Each reckoning of the model trims the airframe and works its engines' cycle (a cruise some
     8 ms, a take-off some 18), and a month of flights asks thousands. So the planner reads the model as a crew reads its
     aircraft's performance charts: the model's own answers at whole 5 t of mass and 10 K of the air's temperature over
     the standard, each asked the first time a flight needs it and kept, and read between them in a straight line (k
     changes by some 0.9 per cent a tonne and 2 per cent in 10 K, gently curved, so the reading between is good to some
     0.3 per cent). Nothing is asked up front. */
  /* (each chart's steps: mass (kg) and temperature (K), and whether it is read between temperatures or at the nearest:
     the cruise, which is the fuel, finely; the climb and the holding, which are the time to a level and the reserve,
     coarsely; the take-off at the next step up of each, as a crew reads a take-off chart on the safe side) */
  const CH = new Map             (), CH_STATS      = { asked: 0, ms: 0, by: {}                             };
  const STEPS                                            = { cruise: [5000, 10, true], climb: [10000, 10, false], hold: [10000, 10, false] };
  /* Every reckoning of the model the planner keeps goes through here. While the map works the flights a slice a frame
     (LAZY), a reading not yet in hand is not reckoned in the middle of a flight: the flight is stopped (NEED), put back
     as it was, the one reading is reckoned on its own, and the flight is planned again in the next slice. The model's
     answers are the same whenever they are asked (the craft note), so the flight comes out the same either way. */
  let LAZY = false;
  /* (a reading is asked for by what it asks, {f, mark, m, h, dT, ...}, so that it can be worked anywhere the model's own
     scripts are: here, or in a worker off the page's frame, air-worker.js) */
  function memo(kind        , k        , q     )      {
    let c = CH.get(k);
    if (c !== undefined) return c;
    if (LAZY) throw { need: k, kind, q };
    const t0 = Date.now();
    c = reading(q);
    kept(k, kind, c, Date.now() - t0);
    return c;
  }
  function kept(k        , kind        , c     , ms        )       {
    CH.set(k, c); CH_STATS.asked++; CH_STATS.ms += ms; const bk = CH_STATS.by[kind] || (CH_STATS.by[kind] = [0, 0]); bk[0]++; bk[1] += ms;
  }
  /* One reading of the model, by what it asks: the same sums wherever it is worked. The planner's charts (cruise, climb,
     hold), the take-off chart, a tanker's refuelling speed and its level flight on station. */
  function reading(q     )      {
    const L = WL(), mark = q.mark, m = q.m, h = q.h, dT = q.dT;
    if (q.f === 'cruise') { const b = L.breguet(mark, { m0: m, m1: m, h, dT }); return { k: b.k, V: b.V, eta: b.eta, LD: b.LD, sfc: b.sfc }; }
    if (q.f === 'climb') { const b = L.climb(mark, { mass: m, h, dT }); return { roc: b.roc, V: b.V }; }
    if (q.f === 'hold') {
      /* the fuel flow of holding: at the speed of least flow, some 0.76 of the speed of best specific range for a
         propeller aircraft (its least-power speed, 3^(-1/4) of its least-drag speed: Anderson, Aircraft Performance and
         Design, 5.13) */
      const cr = L.cruise(mark, { mass: m, h, dT }), l = L.level(mark, { mass: m, h, V: Math.round(0.76 * cr.best * 2) / 2, dT });
      return { ff: l && l.ok ? l.ff : cr.ff };
    }
    if (q.f === 'takeoff') { const r = L.takeoff(mark, { mass: m, h, dT, flap: FLAP_TO, wind: 0 }); return r.ok === false ? Infinity : r.dist * TO_FACTOR; }
    if (q.f === 'refuel') { const r = L.refuel(mark, { mass: m, h, dT }); return { V: r.V, eas: r.eas }; }
    if (q.f === 'station') { const r = L.level(mark, { mass: m, h, V: q.V, dT, flap: q.flap, gear: 0 }); return { ok: r.ok, ff: r.ff }; }
    throw new Error('airlift: no reading ' + q.f);
  }
  AL.reading = reading;
  /* a reading worked elsewhere (the page's worker), kept as if worked here */
  AL.received = (k        , kind        , v     , ms        ) => { if (v != null && !CH.has(k)) kept(k, kind, v, ms); };
  function chartAt(kind        , mark        , h        , m        , dT        )      {
    return memo(kind, kind + ':' + mark + ':' + h + ':' + m + ':' + dT, { f: kind, mark, m, h, dT });
  }
  function chart(kind        , mark        , h        , m        , dT        )      {
    /* (the chart's ends are the aircraft's own: the first whole tonne over its empty mass with some fuel aboard (with none
       its engines' flames are out, and the model says so), and its most at take-off) */
    const F = figures(mark), [SM, ST, lin] = STEPS[kind], lo = Math.ceil((F.empty + 200) / 1000) * 1000, mm = clamp(m, lo, F.mtow), step = Math.floor(mm / SM) * SM;
    const m0 = Math.max(lo, step), m1 = Math.min(F.mtow, step + SM), f = m1 > m0 ? (mm - m0) / (m1 - m0) : 0;
    const d0 = lin ? Math.floor(dT / ST) * ST : Math.round(dT / ST) * ST, g = lin ? (dT - d0) / ST : 0;
    const a = chartAt(kind, mark, h, m0, d0), b = f > 0 ? chartAt(kind, mark, h, m1, d0) : a;
    const c = g > 0 ? chartAt(kind, mark, h, m0, d0 + ST) : a, d = g > 0 ? (f > 0 ? chartAt(kind, mark, h, m1, d0 + ST) : c) : b;
    const out      = {};
    for (const key in a) out[key] = (a[key] * (1 - f) + b[key] * f) * (1 - g) + (c[key] * (1 - f) + d[key] * f) * g;
    return out;
  }
  AL.chart = chart; AL.forgetCharts = () => CH.clear(); AL.chartStats = () => ({ n: CH.size, asked: CH_STATS.asked, ms: CH_STATS.ms, by: CH_STATS.by });
  /* Breguet's figures at the leg's mean mass (the model's breguet, through the charts) */
  function breguet(mark        , m0        , m1        , h        , dT        )      { return chart('cruise', mark, h, (m0 + m1) / 2, dT); }
  function climbOf(mark        , m        , h        , dT        )      { return chart('climb', mark, Math.round(h / 1000) * 1000, m, dT); }
  /* the fuel flow of 30 minutes' holding at 450 m over a field (its height to the 500 m) */
  function holdFlow(mark        , m        , elev        , dT        )         { return chart('hold', mark, Math.max(500, Math.round((elev + HOLD_H) / 500) * 500), m, dT).ff; }
  /* (the helicopter: flight.ts's power on its rotor's figures (ROTOR[kind], the H-60's for its marks); its fuel, its mass
     and its probe from its type in rotors.ts; its turboshafts' sfc and continuous share where the model gives them, and
     until it does no helicopter is planned) */
  const HELO = new Map             ();
  function heloFigures(key        )      {
    if (HELO.has(key)) return HELO.get(key);
    const Fl = FL(), L = WL(), f = L && L.rotorFigures ? L.rotorFigures(key) : null;
    let out      = null;
    if (Fl && Fl.ROTOR && f && f.sfc && f.fuelCap) {
      /* (its tanks, internal and external, may hold more than its most mass lets it carry with its crew and kit: what it
         takes off with, and what it takes in the air, is the lesser) */
      const S = Fl.ROTOR[key] || Fl.ROTOR[f.kind] || Fl.ROTOR.h60, tanks = f.fuelCap + (f.ext || 0), max = f.max || f.empty + tanks;
      out = { key, S, tanks, fuelCap: Math.min(tanks, max - f.empty), empty: f.empty, max, sfc: f.sfc, mc: f.mcp != null ? f.mcp : 1, probe: !!f.probe, rate: f.probeRate || 0,
        vprobe: f.probeV > 0 ? f.probeV : Infinity, goggles: !!f.goggles, name: f.label || key };
    }
    HELO.set(key, out);
    return out;
  }
  AL.heloFigures = heloFigures;

  /* ---- the air -------------------------------------------------------------------------------------------------------- */
  /* the wind aloft (large-scale sky: what blows at a cruising level is the systems' and the jets', not the ground's local
     winds) and the air's temperature over the standard's at that height */
  const WA = { T: 0, p: 0, rho: 0, u: 0, v: 0, w: 0, edr: 0, agl: 0, ri: 0 };
  /* (kept by place, height and time: a plan reads the same segments at the briefing's hour for each level and each
     load it weighs) */
  const ALOFT = new Map             (), STD = new Map                ();
  function aloft(lat        , lon        , h        , t        )      {
    const k = lat.toFixed(4) + ',' + lon.toFixed(4) + ',' + h + ',' + t;
    let q = ALOFT.get(k);
    if (q) return q;
    const a = SKY().at(lat, lon, h, t, WA, { local: false });
    let sT = STD.get(h); if (sT == null) { sT = AIR().at(h, 0).T          ; STD.set(h, sT); }
    q = { u: a.u, v: a.v, T: a.T, rho: a.rho, dT: a.T - sT };
    ALOFT.set(k, q); if (ALOFT.size > 30000) ALOFT.clear();
    return q;
  }
  /* the wind's share along a track (tail +) and across it, and the ground speed it leaves at airspeed V */
  function triangle(V        , u        , v        , brg        )      {
    const s = Math.sin(brg * RAD), c = Math.cos(brg * RAD), along = u * s + v * c, across = u * c - v * s;
    return { along, across, gs: Math.sqrt(Math.max(0, V * V - across * across)) + along };
  }
  AL.triangle = triangle;
  /* density altitude: the height of the standard atmosphere's troposphere with this density (US Standard Atmosphere 1976) */
  const densAlt = (rho        ) => (1 - Math.pow(rho / 1.225, 1 / 4.2559)) / 2.25577e-5;

  /* ---- the fields ---------------------------------------------------------------------------------------------------- */
  const APPROACH                      = {
    ils: { name: 'an instrument landing system, category I', dh: 60, vis: 550 },
    npa: { name: 'a non-precision approach', dh: 120, vis: 1500 },
    valley: { name: 'a visual approach up the valley', dh: 300, vis: 5000 }
  };
  AL.APPROACH = APPROACH;
  /* (sheet: a point on the Vir's sheet, km; coast: the coast's mark on the planet) */
  const FIELD_DEF        = [
    { key: 'ustvir', name: 'Ust-Vir field', side: 'coalition', sheet: [6, 412], rwy: 2500, app: 'ils', note: 'on the polder west of the port at the Vir\'s mouth, where the Compact lands' },
    { key: 'airbase', name: 'the airbase at Porechensk', side: 'coalition', sheet: [16, 170], rwy: null, app: 'ils', note: 'the airbase of 7.23 (airbase.ts), the field beside the Compact\'s headquarters, placed on the meadows west of its railhead' },
    { key: 'kurgansk', name: 'Kurgansk field', side: 'federation', sheet: [262, 56], rwy: 2500, app: 'ils', note: 'the Line Army\'s field by its depots on the plain' },
    { key: 'punt', name: 'Punt strip', side: 'federation', sheet: [-2, -426], rwy: 1300, app: 'valley', valley: true, note: 'the Low Valley garrison\'s strip at the head of the valley, 800 m up' }
  ];
  let FIELDS      = null;
  AL.fields = function ()      {
    if (FIELDS) return FIELDS;
    const At = A(), Sk = SKY(); if (!At || !Sk || !At.planet) return null;
    const list        = [];
    const site = (lat        , lon        ) => Sk.site(lat, lon);
    /* (the airbase's runway is its own plan's, airbase.ts, the 1,800 m the War gives its field: read there, not copied;
       the figure after it only for a page that never loaded airbase.js, which the game and its tests always load first) */
    const SIMC = root.CinderSim && root.CinderSim.Simulation, AB = SIMC && SIMC.airbaseModel ? SIMC.airbaseModel.runway : null;
    for (const d of FIELD_DEF) {
      const ll = At.toLatLon('vir', d.sheet[0], d.sheet[1]), rwy = d.rwy != null ? d.rwy : AB ? AB.x1 - AB.x0 : 1800;
      list.push({ ...d, rwy, lat: ll.lat, lon: ll.lon, x: d.sheet[0], y: d.sheet[1], elev: Math.max(0, site(ll.lat, ll.lon).elev), nu: true });
    }
    const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
    At.planet().compact.forEach((c     , i        ) => {
      /* the coast's mark, or the land nearest it (a ring at a time, 0.05 degrees apart) */
      let lon = c.at[0], lat = c.at[1];
      if (site(lat, lon).water) {
        let best      = null;
        for (let r = 1; r <= 20 && !best; r++) for (let k = 0; k < 8 * r; k++) {
          const a = k / (8 * r) * 2 * Math.PI, la = c.at[1] + Math.sin(a) * r * 0.05, lo = c.at[0] + Math.cos(a) * r * 0.05 / Math.cos(c.at[1] * RAD);
          if (!site(la, lo).water) { const dd = hav(c.at[0], c.at[1], lo, la); if (!best || dd < best.d) best = { lo, la, d: dd }; }
        }
        if (best) { lon = best.lo; lat = best.la; }
      }
      const xy = At.fromLatLon ? At.fromLatLon('vir', lat, lon) : null;
      list.push({ key: c.key, name: c.name + ' field', coast: c.name, nth: ORD[i] + ' coast', side: 'coalition', lat, lon, x: xy ? xy.x : null, y: xy ? xy.y : null,
        elev: Math.max(0, site(lat, lon).elev), rwy: 2700, app: 'ils', nu: true, note: 'the ' + ORD[i] + ' coast\'s field, at the coast\'s mark' });
    });
    /* each runway's heading: along the valley in a valley; elsewhere into the wind of the country, as it was worked out
       once from the sky and kept as the field's own (RWY_HDG below; AL.windAxis works it again) */
    for (const f of list) f.hdg = f.valley ? valleyAxis(f) : RWY_HDG[f.key] != null ? RWY_HDG[f.key] : windAxis(f, 24);
    FIELDS = { list, by: Object.fromEntries(list.map((f     ) => [f.key, f])) };
    return FIELDS;
  };
  /* The wind of the country: the sky's large-scale 10 m wind every n-th part of a year from the war's present, summed as
     vectors weighted by their speed squared (a strong wind is the one a runway is laid for); the runway lies along it (a
     heading from 0 to 180, to 10 degrees). Worked once with n = 1,460 (every six hours) and kept here: a year of the
     sky's systems costs some seconds, and a field's runway does not move. */
  const RWY_HDG                         = { ustvir: 70, airbase: 70, kurgansk: 90, scots: 60, english: 40, dutch: 50, frisian: 60, danish: 70, norwegian: 100 };
  function windAxis(f     , n        )         {
    let sx = 0, sy = 0; const t0 = AT().WAR.now;
    for (let i = 0; i < n; i++) {
      const a = SKY().at(f.lat, f.lon, f.elev + 10, t0 + i * 365 * DAY / n, WA, { local: false }), ms2 = a.u * a.u + a.v * a.v;
      const dir = (Math.atan2(-a.u, -a.v) / RAD + 360) % 360;   /* where it blows from */
      /* (an axis, not a direction: doubled angles, so that a westerly and an easterly lie along the same runway) */
      sx += ms2 * Math.cos(2 * dir * RAD); sy += ms2 * Math.sin(2 * dir * RAD);
    }
    return Math.round(((Math.atan2(sy, sx) / RAD / 2 + 360) % 180) / 10) * 10 % 180;
  }
  AL.windAxis = (key        , n         ) => windAxis(AL.fields().by[key], n || 1460);
  /* a valley strip's heading: the bearing (every 10 degrees) over which the ground changes least, 700 m either side */
  function valleyAxis(f     )         {
    const At = A(); let best = 0, bd = Infinity;
    for (let h = 0; h < 180; h += 10) {
      const dx = Math.sin(h * RAD) * 0.7, dy = Math.cos(h * RAD) * 0.7, z0 = At.elevAt('vir', f.x, f.y);
      const d = Math.abs(At.elevAt('vir', f.x + dx, f.y + dy) - z0) + Math.abs(At.elevAt('vir', f.x - dx, f.y - dy) - z0);
      if (d < bd) { bd = d; best = h; }
    }
    return best;
  }

  /* ---- a field's weather ----------------------------------------------------------------------------------------------- */
  /* its cloud and visibility every 10 minutes (the sky's clouds at the field), its air and wind by the hour: the sky's
     column there with the day's heating of the ground and the systems' wind, but not its local winds (a sea breeze, a
     valley's): those cost a column of their own each (some 9 ms), and THE WORLD must open quickly (open) */
  const WXC = new Map             (), AIRC = new Map             ();
  function fieldAir(f     , t        )      {
    const hr = Math.floor(t / HOUR), k = f.key + ':' + hr;
    let a = AIRC.get(k);
    if (!a) {
      const o = { T: 0, p: 0, rho: 0, u: 0, v: 0, w: 0, edr: 0, agl: 0, ri: 0 };
      const g = SKY().at(f.lat, f.lon, f.elev + 2, hr * HOUR, o, { local: false }), T = g.T, p = g.p, rho = g.rho;
      const w = SKY().at(f.lat, f.lon, f.elev + 10, hr * HOUR, o, { local: false });
      a = { T, p, rho, u: w.u, v: w.v, da: densAlt(rho), dT: T - AIR().at(f.elev, 0).T };
      AIRC.set(k, a); if (AIRC.size > 4000) AIRC.delete(AIRC.keys().next().value          );
    }
    return a;
  }
  function fieldWx(f     , t        )      {
    const sl = Math.floor(t / 600), k = f.key + ':' + sl;
    let w = WXC.get(k);
    if (w) return w;
    const cl = SKY().clouds(f.lat, f.lon, sl * 600), ground = f.elev;
    let ceil = Infinity, vis = 10000, why = '';
    for (const l of cl.layers) {
      const KND = SKY().KINDS[l.kind], name = KND ? KND.name : l.kind;
      if (l.kind === 'fog' && l.cover >= 0.5) {
        /* Koschmieder: a black mark against the sky is lost at 2 % contrast, at 3.912 / beta */
        const v = 3.912 / Math.max(1e-6, l.beta); if (v < vis) { vis = v; why = 'fog'; }
        ceil = 0; continue;
      }
      if (l.cover >= CEIL_OKTAS) { const c = Math.max(0, l.base - ground); if (c < ceil) { ceil = c; if (!why || why === 'rain' || why === 'snow') why = name + ' based ' + Math.round(c) + ' m'; } }
    }
    const pr = cl.precip;
    if (pr && pr.mmh > 0.05) {
      /* in rain the extinction 0.25 R^0.63 per km (EST, in the band of the observed: some 4 km in 10 mm/h); in snow far
         more, some 1.3 km in a millimetre of water an hour (EST) */
      const v = pr.kind === 'snow' ? 1300 / Math.pow(pr.mmh, 0.65) : 3912 / (0.25 * Math.pow(pr.mmh, 0.63));
      if (v < vis) { vis = v; why = why && why !== 'fog' ? why + ', ' + pr.kind : pr.kind; }
    }
    const air = fieldAir(f, t), ms = Math.hypot(air.u, air.v), from = (Math.atan2(-air.u, -air.v) / RAD + 360) % 360;
    /* the runway's end into the wind, and the wind across it */
    const off = ((from - f.hdg) % 360 + 360) % 360, endA = off <= 90 || off >= 270, rwyHdg = endA ? f.hdg : (f.hdg + 180) % 360;
    const rel = (from - rwyHdg) * RAD, head = ms * Math.cos(rel), cross = Math.abs(ms * Math.sin(rel));
    w = { t: sl * 600, ceil, vis: Math.min(vis, 10000), why, ms, from, head, cross, rwy: Math.round(rwyHdg / 10) || 36, T: air.T, p: air.p, rho: air.rho, da: air.da, dT: air.dT, cover: cl.cover };
    WXC.set(k, w); if (WXC.size > 20000) WXC.delete(WXC.keys().next().value          );
    return w;
  }
  AL.fieldWx = (f     , t        ) => fieldWx(f, t);
  /* open to land (or as an alternate, with the planning margins), and why not */
  function openTo(f     , w     , kind        , xwind               )      {
    const M = APPROACH[f.app], dh = M.dh + (kind === 'alt' ? ALT_DH : 0), vm = M.vis + (kind === 'alt' ? ALT_VIS : 0);
    if (kind === 'takeoff') { if (w.vis < TO_VIS) return { ok: false, why: 'visibility ' + fmtVis(w.vis) + ' (' + w.why + ') under the ' + TO_VIS + ' m to take off in' }; }
    else {
      if (w.ceil < dh) return { ok: false, why: (w.ceil === 0 ? 'the sky hidden by fog' : 'the ceiling ' + Math.round(w.ceil) + ' m (' + w.why + ')') + ' under ' + (kind === 'alt' ? 'an alternate\'s ' : M.name + '\'s ') + dh + ' m' };
      if (w.vis < vm) return { ok: false, why: 'visibility ' + fmtVis(w.vis) + ' (' + w.why + ') under ' + (kind === 'alt' ? 'an alternate\'s ' : M.name + '\'s ') + fmtVis(vm) };
    }
    if (xwind != null && w.cross > xwind) return { ok: false, why: 'a crosswind of ' + w.cross.toFixed(0) + ' m/s on runway ' + String(w.rwy).padStart(2, '0') + ', over the ' + xwind + ' m/s limit' };
    return { ok: true, why: '' };
  }
  const fmtVis = (v        ) => v >= 9999 ? '10 km or more' : v >= 1000 ? (v / 1000).toFixed(1) + ' km' : Math.round(v) + ' m';

  /* ---- the sums: a leg's fuel and time ------------------------------------------------------------------------------- */
  /* A transport's leg from field a to field b at level h, leaving with mass m0 at t0: the sky's winds at each segment's
     middle (at tWx if given: the plan's briefing hour; else at the hour the segment is passed), Breguet's k at the leg's
     mean mass and the level's mean temperature, the climb's height as fuel, taxi and the approach. Returns the burn, the
     time, the masses, the level's figures and each segment's wind (for the card). */
  function legSums(mark        , a     , b     , o     )      {
    const h = o.h, m0 = o.m0, t0 = o.t0, R = route(a, b, o.seg || SEG);
    /* the sky along the way, read once: at the briefing's hour for a plan, or at the time each segment is reached (at the
       speed the charts give at the leaving mass, with the wind just read) */
    const wx        = [];
    let dTs = 0, tt = t0 + TAXI_T;
    const Vr = breguet(mark, m0, m0, h, 0).V;
    for (let i = 0; i < R.segs.length; i++) {
      const sg = R.segs[i], q = aloft(sg.lat, sg.lon, h, o.tWx != null ? o.tWx : Math.round(tt / 60) * 60);
      wx.push(q); dTs += q.dT;
      const tri = triangle(Vr, q.u, q.v, sg.brg); tt += sg.s / Math.max(1, tri.gs);
    }
    const dT = dTs / R.segs.length;
    /* Breguet's k at the leg's mean mass: two passes over the same readings, the second at the mass the first left */
    let m1 = m0 * 0.95, bq      = null, segs        = [];
    for (let pass = 0; pass < 2; pass++) {
      bq = breguet(mark, m0, m1, h, dT);
      let m = m0, t = t0 + TAXI_T; segs = [];
      for (let i = 0; i < R.segs.length; i++) {
        const sg = R.segs[i], w = wx[i], tri = triangle(bq.V, w.u, w.v, sg.brg);
        if (tri.gs <= 1) return null;
        const dt = sg.s / tri.gs, sAir = bq.V * dt, m2 = m * Math.exp(-sAir / bq.k);
        segs.push({ lat: sg.lat, lon: sg.lon, brg: sg.brg, s: sg.s, u: w.u, v: w.v, along: tri.along, across: tri.across, gs: tri.gs, dt, fuel: m - m2, t, m });
        m = m2; t += dt;
      }
      m1 = m;
    }
    /* the climb: its height as fuel at the propellers' efficiency, and the time its slower speed costs */
    const dh = Math.max(0, h - a.elev), cl = climbOf(mark, m0, (a.elev + h) / 2, dT);
    const roc = Math.max(0.5, cl.roc), tClimb = dh / roc, climbFuel = bq.sfc * m0 * G0 * dh / bq.eta, climbLost = tClimb * Math.max(0, 1 - cl.V / bq.V);
    const cruiseFlow = bq.sfc * m0 * G0 * bq.V / (bq.eta * bq.LD);
    const taxiFuel = TAXI_SHARE * cruiseFlow * TAXI_T;
    const cruise = m0 - m1, holdF = holdFlow(mark, m1, b.elev, dT), appFuel = holdF * APP_T;
    const burn = taxiFuel + climbFuel + cruise + appFuel;
    const time = TAXI_T + segs.reduce((s        , q     ) => s + q.dt, 0) + climbLost + APP_T;
    const sAll = segs.reduce((s        , q     ) => s + q.s, 0), sAirAll = segs.reduce((s        , q     ) => s + bq.V * q.dt, 0);
    return { mark, from: a, to: b, h, m0, m1: m0 - burn, burn, time, cruise, climbFuel, taxiFuel, appFuel, holdFlow: holdF, tClimb, roc, dT, bq, segs, len: R.len,
      wind: (sAll - sAirAll) / Math.max(1, time - TAXI_T - APP_T - climbLost), sAir: sAirAll };
  }
  AL.legSums = (mark        , a     , b     , o     ) => legSums(mark, a, b, o);
  /* the Breguet range (m) in a steady wind along the track: R = k ln(m0 / m1) in the air, (V + w) / V of it over the
     ground (the check's sum, and the card's) */
  AL.range = function (mark        , o     )         {
    const F = figures(mark); if (!F) return NaN;
    const m0 = F.empty + o.payload + o.fuel, m1 = m0 - o.fuel, b = breguet(mark, m0, m1, o.h || 6000, o.dT || 0);
    return b.k * Math.log(m0 / m1) * (b.V + (o.wind || 0)) / b.V;
  };

  /* a whole plan for a leg with its reserves, at take-off mass m0 (iterated by the caller): trip, contingency, the alternate
     (Breguet at the diversion's level, from the destination), the final reserve over the alternate */
  function reserves(mark        , trip     , alt     , tWx        )      {
    const cont = CONT * trip.burn;
    let altF = 0, altLeg      = null;
    if (alt) { altLeg = legSums(mark, trip.to, alt, { h: Math.max(ALT_LEVEL, alt.elev + 1500, trip.to.elev + 1500), m0: trip.m1 - cont, t0: trip.t0 + trip.time, tWx }); altF = altLeg ? altLeg.burn - altLeg.taxiFuel : Infinity; }
    const land = trip.m1 - cont - altF, finalR = holdFlow(mark, land, (alt || trip.to).elev, trip.dT) * HOLD_T;
    return { cont, alt: altF, altLeg, final: finalR, total: cont + altF + finalR };
  }

  /* the take-off: the model's distance to 15 m at the field's air and headwind, x1.15; and the most the runway lets off */
  /* (the take-off chart: the model's distance at the field's height, at whole 5 t and at the 5 K step above the day's
     temperature, read between masses in a straight line (the distance curves up with the mass, so the straight line
     lies a little long: the safe side), and no credit taken for a headwind, as planners take little) */
  function toAt(mark        , f     , m        , dT        )         {
    return memo('takeoff', 'takeoff:' + mark + ':' + f.key + ':' + m + ':' + dT, { f: 'takeoff', mark, m, h: Math.round(f.elev / 10) * 10, dT });
  }
  function toDist(mark        , f     , w     , m        )      {
    const F = figures(mark), low = Math.ceil((F.empty + 200) / 1000) * 1000, mm = clamp(m, low, F.mtow), step = Math.floor(mm / 5000) * 5000;
    const dT = Math.ceil(w.dT / 5) * 5, m0 = Math.max(low, step), m1 = Math.min(F.mtow, step + 5000), g = m1 > m0 ? (mm - m0) / (m1 - m0) : 0;
    const a = toAt(mark, f, m0, dT), b = g > 0 ? toAt(mark, f, m1, dT) : a;
    return { dist: a + (b - a) * g, ok: isFinite(a + b) };
  }
  function runwayLimit(mark        , f     , w     , mTry        )      {
    const F = figures(mark), d = toDist(mark, f, w, mTry);
    if (d.ok && d.dist <= f.rwy) return { m: mTry, dist: d.dist, limited: false };
    /* down the chart a step at a time to the step that fits, then between the two in a straight line (never under the
       chart's own low end, a tonne or so of fuel over the empty aircraft) */
    const dT = Math.ceil(w.dT / 5) * 5, low = Math.ceil((F.empty + 200) / 1000) * 1000;
    let hi = Math.min(F.mtow, Math.ceil(mTry / 5000) * 5000);
    while (hi - 5000 >= low && !(toAt(mark, f, hi - 5000, dT) <= f.rwy)) hi -= 5000;
    const lo = Math.max(low, hi - 5000);
    if (hi - 5000 < low && !(toAt(mark, f, low, dT) <= f.rwy)) return { m: low, dist: toAt(mark, f, low, dT), limited: true, none: true };
    const dl = toAt(mark, f, lo, dT), dh = toAt(mark, f, hi, dT), m = isFinite(dh) && dh > dl ? lo + (hi - lo) * (f.rwy - dl) / (dh - dl) : lo;
    return { m: Math.min(mTry, m), dist: f.rwy, limited: true };
  }
  AL.runwayLimit = (mark        , f     , w     , m        ) => runwayLimit(mark, f, w, m);

  /* ---- the transport's plan ------------------------------------------------------------------------------------------- */
  /* The alternate: the field nearest the destination (of the same side, not the departure's nor the destination's own)
     forecast above an alternate's planning minima at the time the aircraft would reach it */
  function alternateFor(Z     , b     , a     , tArr        , xw               )      {
    const FL2 = AL.fields().list.filter((f     ) => f.side === b.side && f !== b).sort((p     , q     ) => hav(b.lon, b.lat, p.lon, p.lat) - hav(b.lon, b.lat, q.lon, q.lat));
    for (const f of FL2) {
      const tA = tArr + hav(b.lon, b.lat, f.lon, f.lat) / 120 + 1800, w = fieldWx(f, Math.floor(tA / TAF) * TAF);
      if (openTo(f, w, 'alt', xw).ok) return f;
    }
    return null;
  }
  /* The plan of a transport's leg at briefing time tb for departure td: the level (least fuel of those it can climb to),
     the fuel, and what of the queue goes. `want` is the pallets in order, oldest first. */
  function planTransport(Z     , mark        , a     , b     , want       , tb        , td        )      {
    const F = figures(mark), xw = F.crosswind || XWIND, out      = { mark, from: a, to: b, tb, td, notes: []            , bumped: []          };
    const wDep = fieldWx(a, td);
    /* the take-off and the destination's forecast at the arrival, with an alternate */
    const go = openTo(a, wDep, 'takeoff', xw);
    if (!go.ok) { out.hold = 'at ' + a.name + ': ' + go.why; return out; }
    let load = want.slice(), pay = load.reduce((s        , p     ) => s + p.gross, 0);
    /* the level, chosen once at the full load's mass with the fuel a first guess makes */
    const guess = Math.min(F.fuelCap, 0.6 * F.fuelCap);
    let best      = null;
    for (const h of LEVELS) {
      const m0 = Math.min(F.mtow, F.empty + pay + guess);
      const cl = climbOf(mark, m0, h, aloft(a.lat, a.lon, h, tb).dT);
      if (cl.roc < ROC_MIN) { out.notes.push((h / 1000).toFixed(1) + ' km too high at ' + (m0 / 1000).toFixed(1) + ' t (climbing ' + cl.roc.toFixed(1) + ' m/s there)'); continue; }
      const L2 = legSums(mark, a, b, { h, m0, t0: td, tWx: tb, seg: 400e3 });
      if (L2 && (!best || L2.burn < best.burn)) best = L2;
    }
    if (!best) { out.hold = 'no level it can climb to at its weight'; return out; }
    const h = best.h;
    out.levels = LEVELS.map(hh => hh);
    let trip      = null, res      = null, alt      = null, rw      = null, tow = 0, fuel = 0, why = '';
    for (let guard = 0; guard < 40; guard++) {
      pay = load.reduce((s        , p     ) => s + p.gross, 0);
      const zfw = F.empty + pay;
      if (zfw > F.mzfw || pay > F.payloadMax) { why = zfw > F.mzfw ? 'the zero-fuel mass over its ' + fmtT(F.mzfw) + ' limit' : 'the hold\'s ' + fmtT(F.payloadMax) + ' limit'; out.bumped.unshift({ p: load.pop(), why }); continue; }
      /* every pallet at a position that bears it (the hold's floor, less what the draft's seats down the middle take) */
      if (stow(F, load).some((s     ) => s.over)) { why = 'no position left in the hold that bears it'; out.bumped.unshift({ p: load.pop(), why }); continue; }
      /* the fuel: trip, reserves, iterated on the take-off mass they make */
      fuel = 0.5 * F.fuelCap;
      for (let it = 0; it < 3; it++) {
        trip = legSums(mark, a, b, { h, m0: zfw + fuel, t0: td, tWx: tb }); if (!trip) break;
        alt = alternateFor(Z, b, a, td + trip.time, xw);
        res = reserves(mark, trip, alt, tb);
        fuel = trip.burn + res.total;
      }
      if (!trip) { out.hold = 'its ground speed at nothing against the wind'; return out; }
      if (fuel > F.fuelCap) { why = 'the fuel the leg needs with its reserves (' + fmtT(fuel) + ') over its tanks\' ' + fmtT(F.fuelCap); if (!load.length) break; out.bumped.unshift({ p: load.pop(), why, range: true }); continue; }
      tow = zfw + fuel;
      if (tow > F.mtow) { why = 'the take-off mass over its ' + fmtT(F.mtow) + ' limit'; if (!load.length) break; out.bumped.unshift({ p: load.pop(), why, range: true }); continue; }
      if (F.mlw && tow - trip.burn > F.mlw) { why = 'its landing mass at ' + b.name + ' (' + fmtT(tow - trip.burn) + ') over its ' + fmtT(F.mlw) + ' limit'; if (!load.length) break; out.bumped.unshift({ p: load.pop(), why }); continue; }
      rw = runwayLimit(mark, a, wDep, tow);
      if (rw.limited) {
        why = 'the runway at ' + a.name + ' (' + fmtN(a.rwy) + ' m) at ' + (wDep.T - 273.15).toFixed(0) + ' °C and a density altitude of ' + fmtN(wDep.da) + ' m lets ' + fmtT(rw.m) + ' off';
        if (!load.length) break; out.bumped.unshift({ p: load.pop(), why, runway: true }); continue;
      }
      break;
    }
    out.past = fuel > F.fuelCap || tow > F.mtow || (rw && rw.limited);
    Object.assign(out, { h, trip, res, alt, fuel, tow, pay: load.reduce((s        , p     ) => s + p.gross, 0), load, rw, wDep, xw, why });
    if (!alt) { out.hold = 'no alternate forecast above its minima near ' + b.name; return out; }
    /* the destination forecast at the arrival */
    const tArr = td + trip.time, fc = fieldWx(b, Math.floor(tArr / TAF) * TAF), op = openTo(b, fc, 'land', xw);
    out.fc = fc; out.tArr = tArr;
    if (!op.ok) out.hold = b.name + ' forecast closed for the arrival: ' + op.why;
    return out;
  }

  /* ---- the helicopter's sums ----------------------------------------------------------------------------------------- */
  /* A helicopter's power in level flight at airspeed V and mass m in air of density r: flight.ts's powerFor, the rotor
     tilted forward until its thrust's share along the path is the airframe's drag (flat-plate area f, and `Sx` more:
     a drogue on its probe) */
  function heloPower(H     , m        , V        , r        , Sx         )         {
    const S = H.S, W = m * G0, D = 0.5 * r * V * V * (S.f + (Sx || 0)), T = Math.hypot(W, D);
    return FL().powerFor(S, T, [D / T, 0, W / T], [V, 0, 0], r);
  }
  /* its top level speed (true): where the power needed meets what its engines may give continuously, no faster than its
     never-exceed speed */
  function heloVmax(H     , m        , r        , Sx         )         {
    const Pav = FL().powerAvail(H.S, { power: 1 }, r) * H.mc;
    let lo = 20, hi = H.S.vne;
    if (heloPower(H, m, hi, r, Sx) <= Pav) return hi;
    for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (heloPower(H, m, mid, r, Sx) <= Pav) lo = mid; else hi = mid; }
    return lo;
  }
  AL.heloVmax = (key        , m        , r        , Sx         ) => { const H = heloFigures(key); return H ? heloVmax(H, m, r, Sx) : NaN; };
  /* the speed it holds at for least power (and so least fuel an hour), to a metre a second (kept by mass and air) */
  const VMP = new Map                ();
  function heloVmp(H     , m        , r        )         {
    const k = H.key + ':' + Math.round(m / 100) + ':' + Math.round(r * 100);
    let v = VMP.get(k);
    if (v == null) { let best = Infinity; v = 20; for (let V = 15; V <= H.S.vne; V += 1) { const P = heloPower(H, m, V, r); if (P < best) { best = P; v = V; } } VMP.set(k, v); }
    return v;
  }
  /* a helicopter's leg: 20 km at a time at the ferry height, at the airspeed that makes most ground for its fuel in the
     leg's mean wind (most GS / P), its fuel burnt at the turboshafts' sfc times the power at the mass it has there.
     `fill`: segments at whose start it is filled in the air (index to the mass it has after), for a leg flown with a
     tanker: its mass after a contact is what it then weighs, not what it would have without. */
  function heloSums(H     , a     , b     , o     )      {
    const R = route(a, b, o.seg || HELO_SEG), m0 = o.m0, fill                             = o.fill || null;
    let mu = 0, mv = 0;
    const wx = R.segs.map((sg     ) => { const gnd = Math.max(0, SKY().site(sg.lat, sg.lon).elev), q = aloft(sg.lat, sg.lon, gnd + HELO_LEVEL, o.tWx != null ? o.tWx : o.t0); mu += q.u; mv += q.v; return { ...q, h: gnd + HELO_LEVEL }; });
    mu /= R.segs.length; mv /= R.segs.length;
    const rho0 = wx.reduce((s        , q     ) => s + q.rho, 0) / wx.length, brg0 = bearing(a.lon, a.lat, b.lon, b.lat);
    const vmax = heloVmax(H, m0, rho0);
    let V = 0, bestSR = -1;
    for (let v = 30; v <= vmax; v += 1) { const tri = triangle(v, mu, mv, brg0); if (tri.gs <= 1) continue; const sr = tri.gs / heloPower(H, m0, v, rho0); if (sr > bestSR) { bestSR = sr; V = v; } }
    if (!V) return null;
    let m = m0, t = o.t0, burn = 0, taken = 0;
    const segs        = [];
    for (let i = 0; i < R.segs.length; i++) {
      if (fill && fill.has(i)) { const mf = fill.get(i) ; taken += mf - m; m = mf; }
      const sg = R.segs[i], w = o.tWx == null && i ? aloft(sg.lat, sg.lon, wx[i].h, t) : wx[i], tri = triangle(V, w.u, w.v, sg.brg);
      if (tri.gs <= 1) return null;
      const dt = sg.s / tri.gs, P = heloPower(H, m, V, w.rho), f = H.sfc * P * dt;
      segs.push({ lat: sg.lat, lon: sg.lon, brg: sg.brg, s: sg.s, u: w.u, v: w.v, rho: w.rho, along: tri.along, gs: tri.gs, dt, fuel: f, t, m, P });
      m -= f; t += dt; burn += f;
    }
    return { from: a, to: b, V, m0, m1: m, burn, taken, t0: o.t0, time: t - o.t0, segs, len: R.len, vmax, rho: rho0, wind: segs.reduce((s        , q     ) => s + q.along * q.dt, 0) / Math.max(1, t - o.t0) };
  }
  AL.heloSums = (key        , a     , b     , o     ) => { const H = heloFigures(key); return H ? heloSums(H, a, b, o) : null; };
  /* The reserves a helicopter's leg keeps on top of its trip (ICAO Annex 6 Part III, instrument flight, as recalled):
     contingency on the trip; the approach at the field; the alternate's fuel where the field's forecast at the arrival is
     not clear of its minima by an alternate's margins (the standard alternate rule's spirit: a field forecast well open
     needs none), to the nearest field forecast above an alternate's minima; and 30 minutes held at the speed of least
     power over where it lands at last. A divert (`divert`) is itself to an alternate, so it keeps none. Not ok when the
     field needs an alternate and none is open. */
  function heloRes(H     , leg     , tb        , divert          )      {
    const b = leg.to, tArr = leg.t0 + leg.time, cont = HELO_CONT * leg.burn;
    let altF = 0, alt      = null;
    if (!divert && b.app) {
      const fc = fieldWx(b, Math.floor(tArr / TAF) * TAF);
      if (!openTo(b, fc, 'alt', null).ok) {
        alt = alternateFor(null, b, null, tArr, null);
        if (!alt) return { ok: false, why: b.name + ' forecast near its minima and no alternate forecast open near it', total: Infinity };
        const al = heloSums(H, b, alt, { m0: leg.m1 - cont, t0: tArr, tWx: tb });
        altF = al ? al.burn : Infinity;
      }
    }
    const mL = Math.max(H.empty, leg.m1 - cont - altF), rho = leg.segs.length ? leg.segs[leg.segs.length - 1].rho : 1.12, Vmp = heloVmp(H, mL, rho), Pmp = heloPower(H, mL, Vmp, rho);
    const app = H.sfc * Pmp * HELO_APP, fin = H.sfc * Pmp * HELO_RES;
    return { ok: true, cont, alt: altF, altField: alt, app, final: fin, Vmp, total: cont + altF + app + fin };
  }
  /* a leg with its reserves: the trip and what it keeps on top, and all of it against what it carries */
  function heloPlan(H     , a     , b     , o     , divert          )      {
    const leg = heloSums(H, a, b, o); if (!leg) return null;
    const res = heloRes(H, leg, o.tWx != null ? o.tWx : o.t0, divert);
    leg.res = res; leg.need = leg.burn + res.total;
    return leg;
  }

  /* ---- the planner's choice for a job past its own fuel ----------------------------------------------------------------- */
  /* Fuel stops: the quickest chain of fields (Dijkstra by arrival time) whose every leg the aircraft makes on its own
     fuel with its reserves (heloRes), each stop a turn-round */
  function stopsFor(H     , a     , b     , tb        , td        , m0        , fuelCap        , closed          )      {
    const L = AL.fields().list.filter((f     ) => f.side === a.side);
    const best = new Map                (), prev = new Map             (), done = new Set        ();
    best.set(a.key, td);
    for (;;) {
      let u      = null, ut = Infinity;
      for (const f of L) if (!done.has(f.key) && best.has(f.key) && best.get(f.key)  < ut) { ut = best.get(f.key) ; u = f; }
      if (!u || u === b) break;
      done.add(u.key);
      for (const v of L) {
        if (done.has(v.key) || v === u || hav(u.lon, u.lat, v.lon, v.lat) > 1.6 * hav(a.lon, a.lat, b.lon, b.lat) + 1) continue;
        const leg = heloPlan(H, u, v, { m0, t0: ut, tWx: tb }); if (!leg || leg.need > fuelCap) continue;
        /* a stop (or the end) only where it is forecast open when they would get there */
        const op = openTo(v, fieldWx(v, Math.floor((ut + leg.time) / TAF) * TAF), 'land', null);
        if (!op.ok) { if (!closed.some((c        ) => c.startsWith(v.name))) closed.push(v.name + ': ' + op.why); continue; }
        const ta = ut + leg.time + (v === b ? 0 : STOP_TURN);
        if (!best.has(v.key) || ta < best.get(v.key) ) { best.set(v.key, ta); prev.set(v.key, { from: u, leg }); }
      }
    }
    if (!best.has(b.key) || b === a) return null;
    const legs        = []; for (let k = b.key; k !== a.key;) { const p = prev.get(k); legs.unshift(p.leg); k = p.from.key; }
    return { legs, tArr: best.get(b.key) , stops: legs.slice(0, -1).map((l     ) => l.to) };
  }
  /* A divert from a point on the track at time t with mass m: to the nearest field of the side forecast open when they
     would reach it (a closed field is no refuge), with a divert's reserves (heloRes) */
  function divertFrom(H     , fields       , pt     , t        , m        , tb        )      {
    const near = fields.map((f     ) => ({ f, d: hav(pt.lon, pt.lat, f.lon, f.lat) })).sort((p     , q     ) => p.d - q.d);
    for (const { f, d } of near.slice(0, 4)) {
      if (!openTo(f, fieldWx(f, Math.floor((t + d / 60) / TAF) * TAF), 'land', null).ok) continue;
      return heloPlan(H, pt, f, { m0: m, t0: t, tWx: tb, seg: 100e3 }, true);
    }
    return null;
  }
  /* The tanker: the receivers fly the great circle; each rendezvous is put at the last point (every 20 km) from which,
     should the contact fail, they still reach a field forecast open on what they have with their reserves; after it they
     are full, and the rest of the leg is summed at the mass they then have. Each rendezvous must pass every condition;
     the tanker's sortie (out from its field, on station before them, the contacts at its refuelling speed, home, its own
     field's weather and alternate) must carry its own fuel and the offload by the same sums. */
  function tankerFor(Z     , H     , a     , b     , tb        , td        , m0        , n        )      {
    const TK = Z.tankers, mark = TK.mark, TF = figures(mark);
    if (!TF) return { ok: false, why: ['no tanker in the model'] };
    if (!H.probe) return { ok: false, why: ['the ' + H.name + ' has no probe to take fuel'] };
    const R = route(a, b, HELO_SEG), fields = AL.fields().list.filter((f     ) => f.side === a.side);
    const full = H.empty + H.fuelCap;
    /* the track at the leg's speed; each stretch's fuel summed at the mass the receivers have on it */
    const leg = heloSums(H, a, b, { m0, t0: td, tWx: tb }); if (!leg) return { ok: false, why: ['no ground speed against the wind'] };
    const segF = (i        , m        )         => H.sfc * heloPower(H, m, leg.V, leg.segs[i].rho) * leg.segs[i].dt;
    /* the destination's reserves (an alternate's, if its forecast wants one), worked once on the leg */
    const dres = heloRes(H, leg, tb);
    if (!dres.ok) return { ok: false, why: [dres.why] };
    let m = m0, t = td;
    const rvs        = [], fill = new Map                ();
    for (let i = 0; i < leg.segs.length; i++) {
      const sg = leg.segs[i], f = segF(i, m), after = m - f - H.empty;
      /* home on what it has from the end of this stretch: the rest at the masses it will have, and its reserves */
      let mr = m - f, rest = 0;
      for (let k = i + 1; k < leg.segs.length; k++) { const fk = segF(k, mr); rest += fk; mr -= fk; }
      if (rest + HELO_CONT * rest + dres.alt + dres.app + dres.final <= after) { m -= f; t += sg.dt; continue; }
      /* or a divert from there */
      const e = R.segs[i].end, div = divertFrom(H, fields, { lon: e[0], lat: e[1], elev: 0 }, t + sg.dt, m - f, tb);
      if (div && div.need <= after) { m -= f; t += sg.dt; continue; }
      /* not: the contact is at this stretch's start, the last point from which they could still go home or divert */
      if (i === 0) return { ok: false, why: ['the receivers cannot reach a rendezvous with their reserves kept'] };
      if (rvs.length && rvs[rvs.length - 1].i === i - 1) return { ok: false, why: ['full from one contact, they cannot reach the next nor a field open'] };
      const s0 = R.segs[i - 1].end;
      rvs.push({ lon: s0[0], lat: s0[1], t, fuel: m - H.empty, i });
      fill.set(i, full); m = full;
      m -= segF(i, m); t += sg.dt;
      if (rvs.length > 3) return { ok: false, why: ['more than three contacts'] };
    }
    if (!rvs.length) return { ok: false, why: ['not needed: the leg is within its own fuel'] };
    /* the leg as it would be flown, filled at each contact */
    const legF = heloSums(H, a, b, { m0, t0: td, tWx: tb, fill });
    legF.res = dres; legF.need = legF.burn + dres.total;
    /* each rendezvous's conditions */
    for (const rv of rvs) {
      const c = rvConditions(Z, H, rv, n);
      rv.c = c;
      if (!c.ok) return { ok: false, why: c.why, rvs };
    }
    /* the tanker's sortie: from its field to the first rendezvous at its transit level, on station RV_EARLY before them,
       the contacts flown with them at their speed, then home from the last */
    const base = AL.fields().by[TK.base];
    const offload = rvs.reduce((s        , rv     ) => s + n * (H.fuelCap - rv.fuel), 0);
    const tOn = rvs[0].t - RV_EARLY;
    const lastRv = rvs[rvs.length - 1];
    const tk = tankerSortie(Z, mark, TF, base, rvs, offload, tb, n, H, legF);
    if (!tk.ok) return { ok: false, why: tk.why, rvs, tanker: tk };
    /* free? (a tanker is one aircraft; the flight's two are booked first come first served) */
    const tail = TK.free(tk.tDep, tk.tArr + TURN);
    if (!tail) return { ok: false, why: ['both tankers already tasked then'], rvs };
    return { ok: true, rvs, offload, tanker: tk, tail, tArr: td + legF.time, leg: legF, fill, onStation: tOn, last: lastRv };
  }
  /* the conditions for refuelling at a rendezvous */
  function rvConditions(Z     , H     , rv     , n        )      {
    const why           = [], c      = { ok: true };
    const gnd = Math.max(0, SKY().site(rv.lat, rv.lon).elev);
    /* clear air between the cloud layers: a block RV_BAND deep between RV_LOW and RV_HIGH over the ground, RV_CLEAR clear
       of any layer of two oktas or more; the lowest such block (lower is denser air: slower for the tanker, faster for
       the helicopter) */
    const cl = SKY().clouds(rv.lat, rv.lon, rv.t), lays = cl.layers.filter((l     ) => l.cover >= RV_OKTAS);
    let band                = null;
    for (let z = gnd + RV_LOW; z + RV_BAND <= gnd + RV_HIGH; z += 100) {
      if (lays.every((l     ) => z + RV_BAND + RV_CLEAR <= l.base || z - RV_CLEAR >= l.top)) { band = z; break; }
    }
    c.layers = lays.map((l     ) => ({ kind: l.kind, base: l.base, top: l.top, cover: l.cover }));
    if (band == null) { c.ok = false; why.push('no clear air between the cloud layers from ' + RV_LOW + ' to ' + fmtN(RV_HIGH) + ' m (' + lays.map((l     ) => (SKY().KINDS[l.kind] || { name: l.kind }).name + ' ' + fmtN(l.base - gnd) + '-' + fmtN(l.top - gnd) + ' m').join(', ') + ')'); c.why = why; return c; }
    const h = band + RV_BAND / 2; c.h = h; c.agl = h - gnd;
    /* smooth air */
    const a = SKY().at(rv.lat, rv.lon, h, rv.t);
    c.edr = a.edr; c.rho = a.rho;
    if (a.edr >= EDR_SMOOTH) { c.ok = false; why.push('turbulence at the track: EDR ' + a.edr.toFixed(2) + ' (light from ' + EDR_SMOOTH + ')'); }
    /* light, or goggles and enough night light for them */
    const sun = AT().sun(rv.lat, rv.lon, rv.t), moon = AT().moon(rv.lat, rv.lon, rv.t);
    c.sun = sun.elev; c.moon = { elev: moon.elev, illum: moon.illum };
    if (sun.elev < TWILIGHT) {
      const above = lays.filter((l     ) => l.base > h).reduce((s        , l     ) => 1 - (1 - s) * (1 - l.cover), 0);
      const tk = Z.tankers.goggles;
      if (!H.goggles || !tk) { c.ok = false; why.push('night (the sun ' + Math.round(-sun.elev) + ' degrees down) and ' + (!H.goggles ? 'the ' + H.name + '\'s crews have' : 'the tanker crews have') + ' no goggles'); }
      else if (!(moon.elev > 0 && moon.illum >= MOON_LIT) && above >= 0.5) { c.ok = false; why.push('night on goggles with no moon and the sky overcast above: nothing for them to work with'); }
      else c.night = true;
    }
    c.why = why;
    return c;
  }
  /* the tanker's own sums: out at its transit level to the first rendezvous, down to the block, the contacts at its
     refuelling speed (its pod's configuration at its mass then, wings-lift.ts refuel, which must be within what the
     receivers can fly full with the drogue on their probes and what their probes take fuel at: indicated against
     indicated), then home at its transit level from the last; its fuel at take-off is what all that burns, the offload
     and its reserves as a transport's (contingency, the alternate for its return, the final reserve), which must fit its
     tanks and its take-off mass; and its own field forecast open for it to leave and to come back to */
  function tankerSortie(Z     , mark        , TF     , base     , rvs       , offload        , tb        , n        , H     , hleg     )      {
    const first = rvs[0], last = rvs[rvs.length - 1], why           = [], P = (TF.hdu || [])[0] || null;
    const pt = (rv     ) => ({ lon: rv.lon, lat: rv.lat, elev: 0, name: 'the rendezvous' });
    const transit = LEVELS[0], xw = TF.crosswind || XWIND;
    let fuel = 0.6 * TF.fuelCap, out      = null, home      = null, contact = 0, tkm = 0, vmin = 0, vminE = 0, vrec = 0, vrecE = 0, stationFuel = 0;
    let res      = null, alt      = null, tDep = 0, tArr = 0;
    for (let it = 0; it < 4; it++) {
      const m0 = TF.empty + fuel;
      out = legSums(mark, base, pt(first), { h: transit, m0, t0: 0, tWx: tb });
      if (!out) return { ok: false, why: ['the tanker cannot make way against the wind'] };
      /* on station: the contacts and the flight between them at its refuelling speed, at the block's height */
      const h = first.c.h, air = { T: 0, p: 0, rho: 0, u: 0, v: 0, w: 0, edr: 0, agl: 0, ri: 0 }, sa = SKY().at(first.lat, first.lon, h, first.t, air, { local: false });
      tkm = out.m1;
      const dTr = Q(sa.T - AIR().at(h, 0).T), hs = Math.round(h / 10) * 10, ms = r100(tkm);
      const rf = memo('refuel', 'refuel:' + mark + ':' + ms + ':' + hs + ':' + dTr, { f: 'refuel', mark, m: ms, h: hs, dT: dTr });
      vmin = rf.V; vminE = rf.eas;
      /* the receivers', full, the drogue's drag on their probes, less the room to close; no faster than their probes take
         fuel at; both indicated (equivalent airspeed, the dials both crews fly by) */
      const sig = first.c.rho / AIR().at(0, 0).rho;
      vrec = heloVmax(H, H.empty + H.fuelCap, first.c.rho, P ? P.Sd : 0);
      vrecE = Math.min((vrec - V_MARGIN) * Math.sqrt(sig), H.vprobe);
      /* the time on station: early, the join, the contacts, and the way between the first contact and the last at the
         receivers' ground speed. Each receiver on a pod of its own, the fuel going at the pod's rate or what the
         receiver's line takes, whichever is less (a helicopter's line is the narrower) */
      const pods = (TF.hdu || []).length || 1, rate = Math.min((TF.hdu || [])[0] ? TF.hdu[0].rate : 0, H.rate || Infinity);
      contact = offload / Math.max(1e-6, rate * Math.min(n, pods)) * Math.ceil(n / pods);
      const between = last.t - first.t;
      const tStation = RV_EARLY + RV_JOIN + contact + between;
      const hl = Math.round(h / 50) * 50, Vl = 0.25 * Math.round(4 * vmin), fl = P ? P.rvFlap : 0.5;
      const lv = memo('station', 'station:' + mark + ':' + ms + ':' + hl + ':' + Vl + ':' + dTr + ':' + fl, { f: 'station', mark, m: ms, h: hl, V: Vl, dT: dTr, flap: fl });
      stationFuel = (lv && lv.ok ? lv.ff : out.holdFlow * 1.3) * tStation;
      home = legSums(mark, pt(last), base, { h: transit, m0: tkm - stationFuel - offload, t0: 0, tWx: tb });
      if (!home) return { ok: false, why: ['the tanker cannot make its way home against the wind'] };
      tDep = first.t - RV_EARLY - out.time; tArr = last.t + contact / Math.max(1, rvs.length) + home.time;
      /* its reserves as a transport's: contingency on all it flies, the fuel to the alternate for its return (the nearest
         field forecast above an alternate's minima then) and the final reserve held over that */
      alt = alternateFor(null, base, null, tArr, xw);
      const trip = Object.assign({}, home, { t0: tArr - home.time, burn: out.burn + stationFuel + home.burn });
      res = alt ? reserves(mark, trip, alt, tb) : { cont: CONT * trip.burn, alt: 0, final: home.holdFlow * HOLD_T, total: CONT * trip.burn + home.holdFlow * HOLD_T };
      fuel = out.burn + stationFuel + offload + home.burn + res.total;
    }
    const k = P ? P.rvK : 1.3, fs = P ? Math.round(P.rvFlap * 100) + ' %' : 'half';
    if (vminE > vrecE) why.push('the tanker\'s refuelling speed, ' + k + ' times its stall with ' + fs + ' flap, ' + kt(vminE) + ' kt indicated at ' + fmtT(tkm) + ', is over the ' + kt(vrecE) + ' kt the receivers can take fuel at (their probes\' ' + kt(H.vprobe) + ' kt, their top full with the drogue on ' + kt(vrec * Math.sqrt(first.c.rho / AIR().at(0, 0).rho)) + ' kt): they cannot fly together');
    if (fuel > TF.fuelCap) why.push('the tanker needs ' + fmtT(fuel) + ' for its own sortie and the offload, over its tanks\' ' + fmtT(TF.fuelCap));
    if (TF.empty + fuel > TF.mtow) why.push('the tanker would take off at ' + fmtT(TF.empty + fuel) + ', over its ' + fmtT(TF.mtow));
    /* its own field: open to leave at its take-off, forecast open for its return, an alternate forecast open near it */
    const go = openTo(base, fieldWx(base, tDep), 'takeoff', xw);
    if (!go.ok) why.push('the tanker cannot leave ' + base.name + ': ' + go.why);
    const back = openTo(base, fieldWx(base, Math.floor(tArr / TAF) * TAF), 'land', xw);
    if (!back.ok) why.push(base.name + ' forecast closed for the tanker\'s return: ' + back.why);
    if (!alt) why.push('no alternate forecast open near ' + base.name + ' for the tanker\'s return');
    if (why.length) return { ok: false, why, vmin, vminE, vrec, vrecE, mass: tkm };
    return { ok: true, fuel, out, home, stationFuel, contact, vmin, vminE, vrec, vrecE, mass: tkm, tDep, tArr, transit, res, alt, flap: P ? P.rvFlap : 0.5, k };
  }

  /* ---- formatting ------------------------------------------------------------------------------------------------------ */
  const fmtN = (x        ) => Math.round(x).toLocaleString('en-GB');
  const fmtT = (kg        ) => (kg / 1000).toFixed(1) + ' t';
  const kt = (ms        ) => Math.round(ms / 0.514444);
  AL.fmt = { fmtN, fmtT, kt, fmtVis };

  /* ---- the services (a DRAFT from the lore) ----------------------------------------------------------------------------- */
  /* make: [what, pallets] (men: [men, how many]); every: hours between flights; first: the hour of the first (Line time) */
  const SERVICES        = [
    { key: 'C-T', side: 'coalition', call: 'Brant', no: 411, mark: 'stork', from: 'frisian', to: 'ustvir', every: 12, first: 5,
      make: [['r556', 2], ['link762', 1], ['mort81', 1]], works: 'coastfill', dest: 'the Compact\'s depot at Ust-Vir', why: 'small-arms and mortar ammunition for the west bank, a day sooner than the freighters' },
    { key: 'C-T2', side: 'coalition', call: 'Brant', no: 421, mark: 'stork', from: 'frisian', to: 'airbase', every: 24, first: 9,
      make: [['tank120', 3], ['cannon30', 1]], works: 'coastfill', dest: 'the Compact\'s depot at the airbase', why: 'tank and cannon rounds for the armour on the west bank, flown to the headquarters\' field' },
    { key: 'C-N', side: 'coalition', call: 'Brant', no: 431, mark: 'stork', from: 'dutch', to: 'airbase', every: 24, first: 7,
      make: [['rations', 4]], works: 'victual', dest: 'the Compact\'s depot at the airbase', why: 'rations for the headquarters and the line, from the victualling yards on the third coast' },
    { key: 'C-A', side: 'coalition', call: 'Brant', no: 441, mark: 'stork', from: 'scots', to: 'airbase', every: 48, first: 6,
      make: [['men', 64], ['rations', 1]], works: 'victual', dest: 'the Compact\'s depot at the airbase', why: 'a draft of men from the first coast for the west bank\'s line, with their rations' },
    { key: 'Z-P', side: 'federation', call: 'Grach', no: 451, mark: 'stork', from: 'kurgansk', to: 'punt', every: 24, first: 10,
      make: [['rations', 2], ['mort81', 1], ['link762', 1], ['diesel', 1]], works: null, dest: 'the Low Valley garrison at Punt', why: 'the garrison\'s daily flight, over the gorge the trains climb in half a day' },
    { key: 'C-H', side: 'coalition', call: 'Kittiwake', no: 481, helo: 'hh60', pair: 2, from: 'english', to: 'airbase', every: 120, first: 8,
      make: [], dest: 'the rescue flight at the airbase', why: 'two rescue helicopters back from their overhaul at the arsenal on the second coast, ferried to the Vir' }
  ];
  AL.SERVICES = SERVICES;
  /* the Compact's two tankers at Ust-Vir field (PROPOSALS: call sign Pelican, the Stork K.2) */
  const TANKERS = { mark: 'stork-k2', base: 'ustvir', call: 'Pelican', tails: ['Pelican 61', 'Pelican 62'], goggles: true };
  /* a pallet's net load of each kind (EST: dense loads to the pallet's limit less its tare; rations to their bulk) */
  const NET                         = { rations: 2400, diesel: 3200 };
  const netOf = (k        ) => NET[k] || PALLET_MAX - PALLET_TARE - 300;

  /* ---- the air for a freight world --------------------------------------------------------------------------------------- */
  AL.attach = function (W     )      {
    if (!AT() || !SKY() || !A() || !FR() || !AL.fields()) return null;
    /* (the air's record begins with the flights of the day before the world's present day: its terminals' queues empty,
       its tankers free) */
    const first = dayOf(W.t0) + 1;
    const Z      = { W, seed: W.seed, flights: []         , byId: new Map             (), queue: new Map               (), sorties: []         , dayDone: first - 1,
      first, want: first - 1, list: null, li: 0, listDay: null, nPallet: 0, faults: []          };
    const book        = [];
    Z.tankers = { ...TANKERS, book, free: (a        , b        ) => { for (const tl of TANKERS.tails) if (!book.some((e     ) => e.tail === tl && e.a < b && e.b > a)) return tl; return null; } };
    Z.ready = !!figures('stork');
    Z.runTo = (d        ) => runTo(Z, d);
    Z.at = (t        ) => { runTo(Z, dayOf(t)); return airborne(Z, t); };
    /* (the map's way: a slice of the work each frame, a flight at a time, and what is in hand drawn. A reading of the model
       takes 8 to 50 ms, more than a frame has; given `post` (Z.useWorker), the slice sends it to a worker and the flight
       waits, so a slice is a flight's planning on readings in hand; a reading the worker could not work is worked here) */
    Z.post = null; Z.asked = new Set        (); Z.failed = new Set        ();
    Z.useWorker = (post     ) => { Z.post = post || null; };
    Z.received = (k        , kind        , v     , ms        ) => { if (v == null) Z.failed.add(k); else AL.received(k, kind, v, ms); };
    Z.work = (t        , ms        ) => { Z.want = Math.max(Z.want, dayOf(t)); const t0 = now(); while (now() - t0 < ms && stepOne(Z, true)); return Z.dayDone >= dayOf(t); };
    Z.done = (t        ) => Z.dayDone >= dayOf(t);
    Z.airborne = (t        ) => airborne(Z, t);
    Z.card = (fl     , t        ) => card(Z, fl, t);
    Z.papers = (p     , t        ) => papersOf(Z, p, t);
    Z.find = (id        ) => Z.byId.get(id) || null;
    Z.month = (t0        , t1        ) => { runTo(Z, dayOf(t1) + 1); return month(Z, t0, t1); };
    Z.fields = () => AL.fields(); Z.dayOf = dayOf;
    return Z;
  };
  const now = ()         => root.performance && root.performance.now ? root.performance.now() : Date.now();
  function airborne(Z     , t        )        { return Z.sorties.filter((s     ) => s.tDep <= t && s.tArr >= t).map((s     ) => ({ s, fl: s.fl, ...posOf(s, t) })); }

  /* every flight booked on days up to d, in the order of their booked departures (and each return after its outbound),
     one at a time, so that the map can work them a slice a frame */
  function runTo(Z     , d        )       { Z.want = Math.max(Z.want, d); while (stepOne(Z, false)); }
  /* One flight (an outbound and its return, a ferry and its tanker), or, sliced, one reading of the model that flight
     still needs: the flight is planned on the readings in hand, and if one is missing it is put back as it was (the
     flights, sorties, pallets and queues it touched, the tankers' book), the reading is reckoned, and the flight is
     tried again in the next step. */
  function stepOne(Z     , sliced         )          {
    if (!Z.ready) { Z.dayDone = Math.max(Z.dayDone, Z.want); return false; }
    if (!Z.list) {
      if (Z.dayDone >= Z.want) return false;
      Z.listDay = Z.dayDone + 1; Z.list = dayList(Z, Z.listDay); Z.li = 0;
    }
    if (Z.li < Z.list.length) {
      const it = Z.list[Z.li], snap = sliced ? snapshot(Z) : null;
      try { LAZY = sliced; runItem(Z, it); LAZY = false; Z.li++; }
      catch (e     ) {
        LAZY = false;
        if (!e || !e.need) throw e;
        restore(Z, snap);
        /* the reading: to the page's worker if it has one (and nothing more this frame: the flight waits for it), else
           worked here, in this slice */
        if (Z.post && !Z.failed.has(e.need)) { if (!Z.asked.has(e.need)) { Z.asked.add(e.need); Z.post(e.need, e.kind, e.q); } return false; }
        memo(e.kind, e.need, e.q);
        return true;
      }
    }
    if (Z.li >= Z.list.length) { Z.dayDone = Z.listDay; Z.list = null; Z.listDay = null; }
    return true;
  }
  function runItem(Z     , it     )       { const fl = it.S.helo ? ferry(Z, it) : outbound(Z, it); if (fl && fl.ret) flyReturn(Z, fl); }
  function snapshot(Z     )      {
    const queues        = [];
    for (const [k, q] of Z.queue) queues.push([k, q.slice(), q.map((p     ) => [p.lines.length, p.delivered])]);
    return { nf: Z.flights.length, ns: Z.sorties.length, np: Z.nPallet, nb: Z.tankers.book.length, nfa: Z.faults.length, queues };
  }
  function restore(Z     , s     )       {
    for (const f of Z.flights.slice(s.nf)) Z.byId.delete(f.id);
    Z.flights.length = s.nf; Z.sorties.length = s.ns; Z.nPallet = s.np; Z.tankers.book.length = s.nb; Z.faults.length = s.nfa;
    Z.queue = new Map();
    for (const [k, q, ls] of s.queues) { q.forEach((p     , i        ) => { p.lines.length = ls[i][0]; if (ls[i][1] === undefined) delete p.delivered; else p.delivered = ls[i][1]; }); Z.queue.set(k, q); }
  }
  function dayList(Z     , dd        )        {
    const list        = [];
    for (const S of SERVICES) {
      if (S.helo && !heloFigures(S.helo)) continue;
      const per = S.every / 24;
      /* (a service flown every few days keeps to its own days, counted from the world's day 0) */
      for (let k = 0; k < Math.max(1, Math.round(1 / per)); k++) {
        if (per > 1 && ((dd % Math.round(per)) + Math.round(per)) % Math.round(per) !== 0) continue;
        const r = stream(Z.seed + ':' + S.key + ':' + dd + ':' + k);
        /* the terminal's work: building up, weighing, loading; +-20 minutes around the booked time */
        const h = S.first + k * Math.min(24, S.every) + (r() - 0.5) * 40 / 60;
        list.push({ S, k, d: dd, tSched: dayStart(dd) + h * HOUR, r });
      }
    }
    list.sort((a, b) => a.tSched - b.tSched || a.S.no - b.S.no);
    return list;
  }

  /* ---- pallets ------------------------------------------------------------------------------------------------------- */
  function buildPallets(Z     , fl     , it     )        {
    const S = it.S, F = FR(), out        = [], f = AL.fields().by[S.from];
    let q = 0;
    for (const [key, n] of S.make) {
      const L = F.LOADS[key];
      if (key === 'men') {
        /* a draft: its men in the cabin's seats (the model's, wings-lift.ts seats), along the walls first, which leave
           the floor to the pallets, then down the middle, which take the floor of as many positions as their share of
           the middle's seats over the hold's positions */
        const r = stream(Z.seed + ':' + fl.id + ':men'), Fm = figures(S.mark), side = Fm.sideSeats || 0, nPos = Fm.positions.length;
        const pos = n <= side ? 0 : Math.ceil((n - side) / Math.max(1e-9, (Fm.seats - side) / nPos));
        out.push({ id: 'draft ' + fl.no + '/' + it.d, key, label: 'a draft', qty: n, unit: 'men', net: n * MAN, gross: n * MAN, pos, men: true,
          made: null, lines: [{ t: fl.tSched - 3 * HOUR - Math.floor(r() * 60) * 60, what: 'mustered and weighed with their kit, ' + fmtN(n * MAN) + ' kg', where: 'the air terminal at ' + f.name }], fl0: fl.id, dest: S.dest, why: S.why });
        continue;
      }
      for (let i = 0; i < n; i++) {
        const r = stream(Z.seed + ':' + fl.id + ':' + key + ':' + i);
        const works = S.works ? F.WORKS[L.coastWorks && S.side === 'coalition' ? L.coastWorks : L.works] : F.WORKS[L.works];
        const ageD = L.lot === 'DSL' ? 2 + Math.floor(r() * 8) : 8 + Math.floor(r() * 40);
        const tMade = it.tSched - ageD * DAY - Math.floor(r() * 16) * 3600 - Math.floor(r() * 60) * 60;
        const wd = AT().war(tMade).day, net = Math.min(netOf(key), Math.floor(netOf(key) / (L.each * 1000)) * L.each * 1000);
        const qty = Math.round(net / (L.each * 1000)), gross = Math.round(net + PALLET_TARE);
        const id = 'PLT ' + (L.lot || key.toUpperCase()) + '-' + (wd > 0 ? wd : 0) + '-' + String(++Z.nPallet).padStart(4, '0');
        const tBuilt = it.tSched - (3 + Math.floor(r() * 4)) * HOUR - Math.floor(r() * 60) * 60;
        const lines        = [];
        if (works) lines.push({ t: tMade, what: key === 'diesel' ? 'refined' : 'made', where: works.name });
        lines.push({ t: Math.max(tMade + 6 * HOUR, tBuilt - (1 + Math.floor(r() * 3)) * DAY), what: 'taken into store', where: S.side === 'coalition' ? 'the depot beside ' + f.name : 'the Line Army\'s depots at Kurgansk' });
        lines.push({ t: tBuilt, what: 'built up on a pallet and weighed, ' + fmtN(gross) + ' kg', where: 'the air terminal at ' + f.name });
        out.push({ id, key, label: L.label, qty, unit: L.unit, net, gross, pos: 1, lot: (L.lot || key) + '-' + (wd > 0 ? wd : 0), made: works ? { by: works.name, t: tMade, warDay: wd } : null,
          lines, battle: L.battle || null, fl0: fl.id, dest: S.dest, why: S.why });
        q++;
      }
    }
    return out;
  }
  /* the hold: each pallet at a position, in order from the front (the model's positions and their limits when it has
     them; a pallet heavier than a position takes the next that holds it) */
  /* (a position's name as a loadmaster says it: the model's pallet1 is position 1, its ramp the ramp) */
  const posName = (k     ) => { const m = /^pallet(\d+)$/.exec(String(k)); return m ? 'position ' + m[1] : k === 'ramp' ? 'the ramp' : 'position ' + k; };
  function stow(F     , load       )        {
    const P = F.positions || null, used = new Set        (), out        = [];
    let next = 0;
    for (const p of load) {
      /* (men all in the side seats take no floor) */
      if (p.men && !p.pos) { out.push({ p, i: -1, k: 'the side seats' }); continue; }
      if (P) {
        /* the first run of free positions, as many as it takes, each able to bear its share */
        let k = -1;
        for (let i = 0; i + p.pos <= P.length && k < 0; i++) { let fit = true; for (let j = 0; j < p.pos; j++) if (used.has(i + j) || P[i + j].max < p.gross / p.pos) fit = false; if (fit) k = i; }
        if (k >= 0) {
          for (let j = 0; j < p.pos; j++) used.add(k + j);
          const a = posName(P[k].k != null ? P[k].k : k + 1), b = posName(P[k + p.pos - 1].k != null ? P[k + p.pos - 1].k : k + p.pos);
          out.push({ p, i: k, k: p.pos > 1 ? (/^position /.test(b) ? 'positions ' + a.slice(9) + ' to ' + b.slice(9) : a + ' to ' + b) : a }); continue;
        }
      }
      /* (no run of positions free for it: past the hold's floor, which the plan does not load: planTransport) */
      out.push({ p, i: next, k: posName(next + 1), over: !!P }); next += p.pos;
    }
    return out;
  }

  /* ---- an outbound transport flight ------------------------------------------------------------------------------- */
  function outbound(Z     , it     )      {
    const S = it.S, FS = AL.fields(), a = FS.by[S.from], b = FS.by[S.to], mark = S.mark, F = figures(mark);
    if (!a || !b || !F) return null;
    const fl      = { id: S.call + ' ' + (S.no + it.k) + '/' + it.d, no: S.no + it.k, call: S.call + ' ' + (S.no + it.k), S, side: S.side, from: a, to: b, mark, d: it.d, k: it.k,
      tSched: it.tSched, sorties: []         , events: []         , pallets: []         , waited: 0, state: 'booked', kind: 'cargo' };
    Z.flights.push(fl); Z.byId.set(fl.id, fl);
    const qk = S.key; let q = Z.queue.get(qk); if (!q) Z.queue.set(qk, q = []);
    const fresh = buildPallets(Z, fl, it);
    for (const p of fresh) q.push(p);
    /* the briefing, and if the flight cannot go, half an hour on, again */
    let td = it.tSched, plan      = null, holds           = [];
    for (;;) {
      plan = planTransport(Z, mark, a, b, q.slice(), td - BRIEF, td);
      if (!plan.hold) break;
      if (!holds.length || holds[holds.length - 1] !== plan.hold) { holds.push(plan.hold); fl.events.push({ t: td, what: 'held on the ground', where: a.name, why: plan.hold }); }
      if (td - it.tSched >= WAIT_MAX) { fl.state = 'cancelled'; fl.cancelled = { t: td, why: plan.hold }; fl.events.push({ t: td, what: 'cancelled after ' + dur(td - it.tSched) + ' waiting', where: a.name, why: plan.hold }); fl.plan = plan; return fl; }
      td += WAIT;
    }
    fl.waited = td - it.tSched; fl.plan = plan;
    /* the load: what the plan took, off the queue; the rest waits, its papers saying why */
    for (const p of plan.load) q.splice(q.indexOf(p), 1);
    for (const bp of plan.bumped) bp.p.lines.push({ t: td - BRIEF, what: 'left at the terminal for the next flight: ' + bp.why, where: a.name, fl: fl.id });
    fl.pallets = stow(F, plan.load);
    for (const s of fl.pallets) s.p.lines.push({ t: td - 1800, what: 'loaded at ' + s.k + ' of ' + fl.call, where: a.name, fl: fl.id });
    /* fly it */
    flyCargo(Z, fl, a, b, plan, td);
    return fl;
  }
  /* the return: the same aircraft, empty, when it has been turned round at the end of its outbound */
  function flyReturn(Z     , ob     )       {
    const S = ob.S, mark = ob.mark, a = ob.at, b = ob.from, F = figures(mark);
    const fl      = { id: ob.id + '-back', no: ob.no + 500, call: S.call + ' ' + (ob.no + 500), S, side: S.side, from: a, to: b, mark, d: ob.d, k: ob.k, tSched: ob.tLanded + TURN,
      sorties: []         , events: []         , pallets: []         , waited: 0, state: 'booked', kind: 'return', of: ob.id };
    Z.flights.push(fl); Z.byId.set(fl.id, fl); ob.ret = null;
    let td = fl.tSched, plan      = null, holds           = [];
    for (;;) {
      plan = planTransport(Z, mark, a, b, [], td - BRIEF, td);
      if (!plan.hold) break;
      if (!holds.length || holds[holds.length - 1] !== plan.hold) { holds.push(plan.hold); fl.events.push({ t: td, what: 'held on the ground', where: a.name, why: plan.hold }); }
      if (td - fl.tSched >= 2 * WAIT_MAX) { fl.state = 'cancelled'; fl.cancelled = { t: td, why: plan.hold }; fl.plan = plan; return; }
      td += WAIT;
    }
    fl.waited = td - fl.tSched; fl.plan = plan;
    flyCargo(Z, fl, a, b, plan, td);
  }

  /* ---- flying a transport: the sky as it is when each segment is passed ------------------------------------------------- */
  function flyCargo(Z     , fl     , a     , b     , plan     , td        )       {
    const mark = fl.mark, F = figures(mark), xw = plan.xw;
    let m0 = F.empty + plan.pay + plan.fuel;
    let leg = legSums(mark, a, b, { h: plan.h, m0, t0: td });
    if (!leg) { fl.state = 'cancelled'; return; }
    fl.events.push({ t: td, what: 'took off', where: a.name + (plan.rw ? ', needing ' + fmtN(plan.rw.dist) + ' m of its ' + fmtN(a.rwy) + ' m' : '') });
    let s = sortie(Z, fl, a, b, leg, td, plan.h);
    let fuelLeft = plan.fuel - leg.burn, t = td + leg.time;
    /* at the destination: the weather as it is */
    let w = fieldWx(b, t), op = openTo(b, w, 'land', xw);
    const altRes = plan.res ? plan.res.alt + plan.res.final : 0;
    let held = 0;
    while (!op.ok && fuelLeft - leg.holdFlow * 300 > altRes) {
      fuelLeft -= leg.holdFlow * 300; t += 300; held += 300;
      w = fieldWx(b, t); op = openTo(b, w, 'land', xw);
    }
    if (held) { fl.events.push({ t: t - held, what: 'held over ' + b.name, why: 'the field under its minima on arrival', where: null }); s.tArr = t; s.hold = held; }
    if (op.ok) { landAt(Z, fl, b, t, w, fuelLeft); return; }
    /* divert: to the alternate the plan named, on the fuel kept for it */
    const alt = plan.alt;
    fl.events.push({ t, what: 'diverted to ' + alt.name, why: b.name + ': ' + op.why, where: null });
    fl.diverted = { t, to: alt.key, why: op.why };
    const dl = legSums(mark, b, alt, { h: Math.max(ALT_LEVEL, alt.elev + 1500), m0: F.empty + plan.pay + fuelLeft, t0: t });
    if (dl) { sortie(Z, fl, b, alt, dl, t, Math.max(ALT_LEVEL, alt.elev + 1500), true); t += dl.time - TAXI_T; fuelLeft -= dl.burn - dl.taxiFuel; }
    const wa = fieldWx(alt, t), oa = openTo(alt, wa, 'land', xw);
    if (!oa.ok) { Z.faults.push({ fl: fl.id, t, why: 'landed at the alternate under its minima: ' + oa.why }); fl.events.push({ t, what: 'landed at ' + alt.name + ' under its minima', why: oa.why, where: null }); }
    fl.events.push({ t, what: 'landed', where: alt.name + ' (diverted)' });
    for (const st of fl.pallets) st.p.lines.push({ t, what: 'landed at ' + alt.name + ', diverted from ' + b.name + ' (' + op.why + ')', where: alt.name, fl: fl.id });
    /* on from the alternate when the destination opens: turned round, refuelled, briefed again */
    let td2 = t + STOP_TURN, p2      = null;
    for (;;) {
      p2 = planTransport(Z, mark, alt, b, fl.pallets.map((x     ) => x.p), td2 - BRIEF, td2);
      if (!p2.hold && p2.load.length === fl.pallets.length) break;
      if (td2 - t > 2 * WAIT_MAX) { fl.state = 'stranded'; fl.events.push({ t: td2, what: 'stranded at ' + alt.name, why: p2.hold || 'its load too heavy from there', where: null }); fl.at = alt; return; }
      td2 += WAIT;
    }
    const l2 = legSums(mark, alt, b, { h: p2.h, m0: F.empty + p2.pay + p2.fuel, t0: td2 });
    fl.events.push({ t: td2, what: 'took off again for ' + b.name, where: alt.name });
    sortie(Z, fl, alt, b, l2, td2, p2.h);
    t = td2 + l2.time;
    for (const st of fl.pallets) st.p.lines.push({ t: td2, what: 'flown on to ' + b.name, where: alt.name, fl: fl.id });
    landAt(Z, fl, b, t, fieldWx(b, t), p2.fuel - l2.burn);
  }
  function landAt(Z     , fl     , b     , t        , w     , fuelLeft        )       {
    fl.events.push({ t, what: 'landed', where: b.name + ', runway ' + String(w.rwy).padStart(2, '0') + (w.cross > 1 ? ', ' + w.cross.toFixed(0) + ' m/s across it' : '') });
    fl.tLanded = t; fl.at = b; fl.fuelLeft = fuelLeft;
    fl.state = fl.diverted ? 'delivered after a diversion' : fl.waited >= 1800 ? 'delivered late' : 'delivered';
    for (const st of fl.pallets) {
      st.p.lines.push({ t: t + 20 * 60 + st.i * 4 * 60, what: 'unloaded and delivered to ' + fl.S.dest, where: b.name, fl: fl.id });
      st.p.delivered = t + 20 * 60 + st.i * 4 * 60;
    }
    if (fl.kind === 'cargo') fl.ret = true;
  }
  /* a sortie's record: (t, lon, lat, h, mass) at each segment's ends, the climb and the descent drawn in */
  function sortie(Z     , fl     , a     , b     , leg     , td        , h        , divert          )      {
    const tr           = [];
    const t0 = td + TAXI_T;
    tr.push(td, a.lon, a.lat, a.elev, leg.m0);
    let tc = t0;
    for (const sg of leg.segs) {
      const f = (sg.t - t0) < leg.tClimb ? (sg.t - t0) / Math.max(1, leg.tClimb) : 1;
      tr.push(sg.t, NaN, NaN, a.elev + (h - a.elev) * Math.min(1, f), sg.m);
      tc = sg.t + sg.dt;
    }
    tr.push(tc, b.lon, b.lat, h, leg.m1 + leg.appFuel);
    tr.push(td + leg.time, b.lon, b.lat, b.elev, leg.m1);
    /* the segments' ends on the great circle (the record keeps the times; the points are the route's) */
    const R = route(a, b, leg.segs.length > 1 ? leg.segs[0].s * 1.0000001 : undefined);
    const s      = { fl, from: a, to: b, tDep: td, tArr: td + leg.time, track: tr, leg, h, R, divert: !!divert };
    for (let i = 0, k = 1; i < leg.segs.length; i++, k++) {
      const p = slerp(a.lon, a.lat, b.lon, b.lat, i / leg.segs.length);
      tr[k * 5 + 1] = p[0]; tr[k * 5 + 2] = p[1];
    }
    fl.sorties.push(s); Z.sorties.push(s);
    return s;
  }
  function posOf(s     , t        )      {
    const a = s.track, n = a.length / 5;
    let lo = 0, hi = n - 1;
    if (t <= a[0]) hi = 0; else if (t >= a[(n - 1) * 5]) lo = hi = n - 1;
    else while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a[m * 5] <= t) lo = m; else hi = m; }
    const f = hi > lo && a[hi * 5] > a[lo * 5] ? (t - a[lo * 5]) / (a[hi * 5] - a[lo * 5]) : 0;
    const lon = a[lo * 5 + 1] + (a[hi * 5 + 1] - a[lo * 5 + 1]) * f, lat = a[lo * 5 + 2] + (a[hi * 5 + 2] - a[lo * 5 + 2]) * f;
    const h = a[lo * 5 + 3] + (a[hi * 5 + 3] - a[lo * 5 + 3]) * f, m = a[lo * 5 + 4] + (a[hi * 5 + 4] - a[lo * 5 + 4]) * f;
    const hdg = bearing(a[lo * 5 + 1], a[lo * 5 + 2], a[Math.min(n - 1, lo + 1) * 5 + 1], a[Math.min(n - 1, lo + 1) * 5 + 2]);
    const At = A(), xy = At && At.fromLatLon ? At.fromLatLon('vir', lat, lon) : null;
    return { lon, lat, h, m, hdg, x: xy ? xy.x : null, y: xy ? xy.y : null };
  }
  AL.posOf = posOf;

  /* ---- a helicopter ferry: on its own fuel by fuel stops, by a tanker, or waiting for a better sky -------------------- */
  function ferry(Z     , it     )      {
    const S = it.S, FS = AL.fields(), a = FS.by[S.from], b = FS.by[S.to], H = heloFigures(S.helo);
    if (!H) return null;
    const fl      = { id: S.call + ' ' + (S.no + it.k) + '/' + it.d, no: S.no + it.k, call: S.call + ' ' + (S.no + it.k), S, side: S.side, from: a, to: b, helo: H, d: it.d, k: it.k, n: S.pair || 1,
      tSched: it.tSched, sorties: []         , events: []         , pallets: []         , waited: 0, state: 'booked', kind: 'ferry', options: []          };
    Z.flights.push(fl); Z.byId.set(fl.id, fl);
    const m0 = H.empty + H.fuelCap;
    let td = it.tSched;
    for (;;) {
      const ch = ferryChoice(Z, H, a, b, td, fl.n, null);
      fl.options.push(ch);
      if (ch.picked) { fl.choice = ch; flyFerry(Z, fl, a, b, ch.picked, td, m0); break; }
      fl.events.push({ t: td, what: 'held on the ground', where: a.name, why: ch.reason });
      if (td - it.tSched >= 4 * WAIT_MAX) { fl.state = 'cancelled'; fl.cancelled = { t: td, why: 'no way across for two days' }; return fl; }
      td += 6 * WAIT;
    }
    fl.waited = td - it.tSched;
    return fl;
  }
  /* The planner's weighing of a ferry leaving at td: its own fuel, fuel stops, a tanker; and the choice with its reason.
     (`bed`: a test bed's switches, never set by the world: closeStops shuts every field between, as a fog over the coasts
     would) */
  function ferryChoice(Z     , H     , a     , b     , td        , n        , bed     )      {
    const m0 = H.empty + H.fuelCap, tb = td - BRIEF, opts        = [], closed           = [];
    /* 1. on its own fuel, straight there (and the destination forecast open when it would arrive) */
    const direct = heloPlan(H, a, b, { m0, t0: td, tWx: tb });
    const reach = direct && direct.need <= H.fuelCap;
    const opB = direct ? openTo(b, fieldWx(b, Math.floor((td + direct.time) / TAF) * TAF), 'land', null) : { ok: false, why: '' };
    const own = reach && opB.ok;
    opts.push({ kind: 'own', ok: !!own, tArr: own ? td + direct.time : null, leg: direct,
      why: own ? 'within its own fuel' : !direct ? 'no way against the wind' : !direct.res.ok ? direct.res.why : !reach ? 'needs ' + fmtT(direct.need) + ' with its reserves, over the ' + fmtT(H.fuelCap) + ' it can carry' : b.name + ' forecast closed: ' + opB.why });
    /* 2. by fuel stops */
    const st = own || (bed && bed.closeStops) ? null : stopsFor(H, a, b, tb, td, m0, H.fuelCap, closed);
    if (bed && bed.closeStops) closed.push('every field between, by the test bed');
    opts.push({ kind: 'stops', ok: !!st, tArr: st ? st.tArr : null, st, why: st ? 'by ' + st.stops.map((f     ) => f.name).join(', ') : own ? 'not needed' : 'no chain of fields within its reach' + (closed.length ? ' and open (' + closed.join('; ') + ')' : '') });
    /* 3. by a tanker (to a destination forecast open) */
    const tk = own ? null : !opB.ok && direct ? { ok: false, why: [b.name + ' forecast closed: ' + opB.why] } : tankerFor(Z, H, a, b, tb, td, m0, n);
    opts.push({ kind: 'tanker', ok: !!(tk && tk.ok), tArr: tk && tk.ok ? tk.tArr : null, tk, why: tk ? (tk.ok ? tk.rvs.length + ' contact' + (tk.rvs.length > 1 ? 's' : '') + ' with ' + tk.tail : tk.why.join('; ')) : 'not needed' });
    /* the choice: on its own if it can; a tanker only when it is the only way, or sooner by more than its own hours */
    let pick      = null, reason = '';
    if (own) { pick = opts[0]; reason = 'within its own fuel: no tanker'; }
    else if (st && tk && tk.ok) {
      const saved = st.tArr - tk.tArr, hrs = tk.tanker.tArr - tk.tanker.tDep;
      if (saved > hrs) { pick = opts[2]; reason = 'the tanker: ' + dur(saved) + ' sooner than by ' + st.stops.map((f     ) => f.name).join(' and ') + ', more than its own ' + dur(hrs) + ' in the air'; }
      else { pick = opts[1]; reason = 'fuel stops at ' + st.stops.map((f     ) => f.name).join(' and ') + ': the tanker would save ' + dur(Math.max(0, saved)) + ', less than its own ' + dur(hrs) + ' in the air'; }
    } else if (st) { pick = opts[1]; reason = 'fuel stops at ' + st.stops.map((f     ) => f.name).join(' and ') + (tk ? ' (no tanker: ' + tk.why.join('; ') + ')' : ''); }
    else if (tk && tk.ok) { pick = opts[2]; reason = 'the tanker: the only way, no chain of fields within its reach' + (closed.length ? ' and open' : '') + ' today'; }
    return { t: tb, opts, pick: pick ? pick.kind : 'wait', picked: pick, reason: reason || 'wait: ' + opts.filter((o     ) => o.kind !== 'own').map((o     ) => o.kind + ': ' + o.why).join('; ') };
  }
  /* (for the checks: a ferry's weighing in a world of its own (its tankers free), and a transport's plan, without flying) */
  AL.ferryChoice = (W     , key        , from        , to        , td        , n        , bed      ) => {
    const H = heloFigures(key), FS = AL.fields(), Z = W && W.air ? W.air : AL.attach(W); if (!H || !Z) return null;
    return ferryChoice(Z, H, FS.by[from], FS.by[to], td, n || 1, bed || null);
  };
  AL.planLeg = (mark        , from        , to        , pallets       , tb        , td        ) => {
    const FS = AL.fields(); return planTransport(null, mark, FS.by[from], FS.by[to], pallets, tb, td);
  }
  function flyFerry(Z     , fl     , a     , b     , pick     , td        , m0        )       {
    const H = fl.helo;
    const heloSortie = (p     , q     , leg     , t0        ) => {
      const tr           = []; let t = t0;
      tr.push(t, p.lon, p.lat, p.elev, leg.m0);
      for (const sg of leg.segs) { t = sg.t + sg.dt; tr.push(t, NaN, NaN, HELO_LEVEL, sg.m - sg.fuel); }
      leg.segs.forEach((sg     , i        ) => { const e = slerp(p.lon, p.lat, q.lon, q.lat, (i + 1) / leg.segs.length); tr[(i + 1) * 5 + 1] = e[0]; tr[(i + 1) * 5 + 2] = e[1]; });
      tr[tr.length - 2] = q.elev;
      const s = { fl, from: p, to: q, tDep: t0, tArr: t, track: tr, leg, h: HELO_LEVEL, helo: true };
      fl.sorties.push(s); Z.sorties.push(s); return s;
    };
    if (pick.kind === 'own') { const L2 = heloSums(H, a, b, { m0, t0: td }); heloSortie(a, b, L2, td); fl.events.push({ t: td, what: 'took off', where: a.name }); fl.tLanded = td + L2.time; }
    else if (pick.kind === 'stops') {
      let t = td, p = a;
      fl.events.push({ t, what: 'took off', where: a.name });
      for (const lg of pick.st.legs) {
        const L2 = heloSums(H, p, lg.to, { m0, t0: t });
        heloSortie(p, lg.to, L2, t); t += L2.time;
        fl.events.push({ t, what: lg.to === b ? 'landed' : 'landed to refuel', where: lg.to.name });
        if (lg.to !== b) { t += STOP_TURN; fl.events.push({ t, what: 'took off again', where: lg.to.name }); }
        p = lg.to;
      }
      fl.tLanded = t;
    } else {
      /* the tanker's sortie and the receivers' track, flown as planned (the contacts themselves are the hose's: piece 4) */
      const tk = pick.tk, T = tk.tanker, base = AL.fields().by[Z.tankers.base];
      Z.tankers.book.push({ tail: tk.tail, a: T.tDep, b: T.tArr + TURN, fl: fl.id });
      /* (filled at each contact: their mass after it is what they weigh full) */
      const L2 = heloSums(H, a, b, { m0, t0: td, fill: tk.fill });
      const s = heloSortie(a, b, L2, td);
      fl.events.push({ t: td, what: 'took off', where: a.name });
      for (const rv of tk.rvs) fl.events.push({ t: rv.t, what: 'met ' + tk.tail + ' and took fuel', where: rv.lat.toFixed(2) + ' N ' + rv.lon.toFixed(2) + ' E, ' + fmtN(rv.c.agl) + ' m up', why: fmtT(H.fuelCap - rv.fuel) + ' each' });
      fl.tLanded = td + L2.time;
      const tf      = { id: tk.tail + '/' + fl.id, no: 0, call: tk.tail, S: { key: 'tanker', dest: '', why: 'fuel for ' + fl.call + ' over the sea' }, side: fl.side, from: base, to: base, mark: Z.tankers.mark, d: fl.d,
        tSched: T.tDep, sorties: []         , events: []         , pallets: []         , waited: 0, state: 'flown', kind: 'tanker', for: fl.id, tk };
      Z.flights.push(tf); Z.byId.set(tf.id, tf); fl.tanker = tf.id;
      const rv0 = { lon: tk.rvs[0].lon, lat: tk.rvs[0].lat, elev: tk.rvs[0].c.h, name: 'the rendezvous' }, rv1 = { lon: tk.last.lon, lat: tk.last.lat, elev: tk.last.c.h, name: 'the last contact' };
      sortie(Z, tf, base, rv0, T.out, T.tDep, T.transit);
      const s2      = { fl: tf, from: rv0, to: rv1, tDep: T.tDep + T.out.time, tArr: tk.last.t + T.contact / tk.rvs.length, track: [T.tDep + T.out.time, rv0.lon, rv0.lat, rv0.elev, T.mass, tk.last.t + T.contact / tk.rvs.length, rv1.lon, rv1.lat, rv1.elev, T.mass - T.stationFuel - tk.offload], h: rv0.elev, station: true };
      tf.sorties.push(s2); Z.sorties.push(s2);
      sortie(Z, tf, rv1, base, T.home, s2.tArr, T.transit);
      tf.events.push({ t: T.tDep, what: 'took off with ' + fmtT(T.fuel), where: base.name }, { t: s2.tDep, what: 'on station', where: null }, { t: tk.rvs[0].t, what: 'gave ' + fmtT(tk.offload) + ' to ' + fl.call, where: null }, { t: s2.tArr + T.home.time, what: 'landed', where: base.name });
      tf.tLanded = s2.tArr + T.home.time;
      void s;
    }
    fl.events.push({ t: fl.tLanded, what: 'landed', where: b.name });
    fl.state = fl.waited >= 1800 ? 'delivered late' : 'delivered'; fl.at = b;
  }

  /* ---- what a flight's card says ----------------------------------------------------------------------------------------- */
  function card(Z     , fl     , t        )      {
    const live = Z.sorties.find((s     ) => s.fl === fl && s.tDep <= t && s.tArr >= t) || null, p = live ? posOf(live, t) : null;
    const P = fl.plan, F = fl.mark ? figures(fl.mark) : null;
    const ev = fl.events.filter((e     ) => e.t <= t);
    const state = p ? 'in the air' : fl.tLanded && fl.tLanded <= t ? 'landed' : fl.cancelled && fl.cancelled.t <= t ? 'cancelled' : 'on the ground';
    /* (an empty return carries nothing: its own errand, not its outbound's load) */
    const why = fl.kind === 'return' ? 'back empty to ' + fl.to.name + ' for its next load' : fl.S.why, dest = fl.kind === 'return' ? null : fl.S.dest;
    const out      = { id: fl.id, call: fl.call, kind: fl.kind, side: FR().SIDES[fl.side], from: fl.from.name, to: fl.to.name, why, dest, state, p, events: ev,
      sched: fl.tSched, waited: fl.waited, outcome: fl.state, diverted: fl.diverted || null, cancelled: fl.cancelled || null };
    if (P && P.trip) {
      const tr = P.trip, bq = tr.bq;
      out.plan = {
        level: P.h, levels: LEVELS, V: bq.V, gsMean: tr.len / Math.max(1, tr.time - TAXI_T - APP_T - tr.tClimb * Math.max(0, 1 - 1)), wind: tr.wind, time: tr.time, len: tr.len,
        sfc: bq.sfc, eta: bq.eta, LD: bq.LD, k: bq.k, dT: tr.dT, trip: tr.burn, cruise: tr.cruise, climb: tr.climbFuel, taxi: tr.taxiFuel, app: tr.appFuel,
        cont: P.res.cont, alt: P.res.alt, altName: P.alt ? P.alt.name : null, final: P.res.final, fuel: P.fuel, cap: F ? F.fuelCap : null, tow: P.tow, mtow: F ? F.mtow : null, pay: P.pay, empty: F ? F.empty : null,
        /* (the runway's rule as the planner keeps it: the all-engines distance to 15 m, x1.15; no engine failed at its
           decision speed, going on or stopping, is counted) */
        rwy: P.rw ? { need: P.rw.dist, have: fl.from.rwy, limited: P.rw.limited, T: P.wDep.T, da: P.wDep.da, rule: 'all engines to 15 m, ×' + TO_FACTOR + ', no engine-out case counted' } : null,
        segs: tr.segs.map((s     ) => ({ lat: s.lat, lon: s.lon, along: s.along, across: s.across, gs: s.gs, u: s.u, v: s.v })),
        bumped: P.bumped.map((b     ) => ({ id: b.p.id, why: b.why })), notes: P.notes, fc: P.fc ? { ceil: P.fc.ceil, vis: P.fc.vis, why: P.fc.why } : null
      };
      /* the refuelling choice for a transport: it went on its own fuel (and why a tanker was not wanted) */
      const range = P.bumped.some((b     ) => b.range), nm = 'the ' + (F && F.name ? F.name : 'Stork C.1'), probe = F && F.probe;
      out.refuel = range ? 'the leg past its range with the load wanted: ' + (probe ? 'a tanker would be weighed' : nm + ' has no probe, so it flew with less')
        : 'on its own fuel: the leg needs ' + fmtT(P.fuel) + ' with its reserves of the ' + fmtT(F.fuelCap) + ' its tanks hold, so no tanker' + (probe ? '' : ' (and ' + nm + ' has no probe to take a tanker\'s fuel)');
    }
    if (fl.kind === 'ferry' && fl.choice) {
      out.choice = fl.choice;
      /* each leg of the way it went, as planned: its level, its wind, its fuel and the reserves on top */
      const pk = fl.choice.picked, legs = !pk ? [] : pk.kind === 'own' ? [pk.leg] : pk.kind === 'stops' ? pk.st.legs : [pk.tk.leg];
      out.legs = legs.filter(Boolean).map((l     ) => ({ from: l.from.name || 'the rendezvous', to: l.to.name, len: l.len, V: l.V, level: HELO_LEVEL, wind: l.wind, time: l.time, burn: l.burn, taken: l.taken || 0,
        res: l.res ? { cont: l.res.cont, alt: l.res.alt, altName: l.res.altField ? l.res.altField.name : null, app: l.res.app, final: l.res.final, Vmp: l.res.Vmp } : null, need: l.need, cap: fl.helo.fuelCap,
        segs: l.segs.map((s     ) => ({ lat: s.lat, lon: s.lon, along: s.along, gs: s.gs, u: s.u, v: s.v })) }));
    }
    if (fl.kind === 'tanker') out.tk = fl.tk;
    if (fl.helo) out.helo = { name: fl.helo.name, n: fl.n, fuelCap: fl.helo.fuelCap, probe: fl.helo.probe };
    out.pallets = fl.pallets.map((s     ) => ({ k: s.k, id: s.p.id, label: s.p.label, qty: s.p.qty, unit: s.p.unit, gross: s.p.gross, p: s.p }));
    return out;
  }
  function papersOf(Z     , p     , t        )      {
    return { id: p.id, label: p.label, qty: p.qty, unit: p.unit, gross: p.gross, made: p.made ? { by: p.made.by, when: FR().when(p.made.t), warDay: p.made.warDay } : null,
      lines: p.lines.filter((l     ) => l.t <= t).map((l     ) => ({ when: FR().when(l.t), what: l.what, where: l.where, fl: l.fl || null })), dest: p.dest, why: p.why };
  }
  const dur = (sec        ) => { const m = Math.round(sec / 60); return m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min'; };

  /* ---- a month's counts ---------------------------------------------------------------------------------------------- */
  function month(Z     , t0        , t1        )      {
    const fl = Z.flights.filter((f     ) => f.tSched >= t0 && f.tSched < t1);
    const c      = { flights: fl.length, cargo: 0, returns: 0, ferries: 0, tankers: 0, delivered: 0, late: 0, diverted: 0, cancelled: 0, stranded: 0, waitedH: 0, holds: {}                          ,
      pallets: 0, bumped: 0, bumpedWhy: {}                          , refuelled: 0, stops: 0, own: 0, waitsFerry: 0, refuelWhy: {}                          , noTankerWhy: {}                          , faults: Z.faults.length };
    const key = (s        ) => s.replace(/[0-9.,]+ ?(m\/s|m|km|t|kt|%|°C)?/g, '#').slice(0, 90);
    for (const f of fl) {
      if (f.kind === 'cargo') c.cargo++; else if (f.kind === 'return') c.returns++; else if (f.kind === 'ferry') c.ferries++; else if (f.kind === 'tanker') { c.tankers++; continue; }
      if (f.state === 'cancelled') c.cancelled++;
      else if (f.state === 'stranded') c.stranded++;
      else if (f.diverted) c.diverted++;
      else if (f.state === 'delivered late') c.late++;
      else if (f.state === 'delivered') c.delivered++;
      c.waitedH += f.waited / HOUR;
      for (const e of f.events) if (e.what === 'held on the ground' && e.why) { const k = key(e.why); c.holds[k] = (c.holds[k] || 0) + 1; }
      if (f.kind === 'cargo') { c.pallets += f.pallets.length; if (f.plan && f.plan.bumped) for (const b of f.plan.bumped) { c.bumped++; const k = key(b.why); c.bumpedWhy[k] = (c.bumpedWhy[k] || 0) + 1; } }
      if (f.kind === 'ferry') {
        for (const o of f.options) if (o.pick === 'wait') c.waitsFerry++;
        if (f.choice) { if (f.choice.pick === 'tanker') { c.refuelled++; const k = key(f.choice.reason); c.refuelWhy[k] = (c.refuelWhy[k] || 0) + 1; } else if (f.choice.pick === 'stops') c.stops++; else c.own++;
          const tko = f.choice.opts.find((o     ) => o.kind === 'tanker'); if (tko && !tko.ok && tko.tk) for (const w of tko.tk.why) { const k = key(w); c.noTankerWhy[k] = (c.noTankerWhy[k] || 0) + 1; } }
      }
    }
    return c;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);

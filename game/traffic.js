/* GENERATED from src/traffic.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* traffic.ts (The open road, piece 3: traffic) — the motorway's traffic: cars and vans about their own business, each a
   body on the chassis driven by a civilian at its wheel, from an empty road to a jam.

     WHO            Each vehicle is the battle's own (makeVehicle: a body on its wheels, its engine and its gearbox), driven
                    by the battle's own driver (reinforcements.js chassisDrive, driver.ts: its pedals and its wheel, his
                    reaction, how much of the grip he dares) along its lane, his skill his own (driver.ts driverOf). He is
                    a civilian: v.civilian, and his crew too; no side aims at a civilian car.
     ITS LANE       The carriageways keep to the right: the one to the right of the motorway's line runs along it, the
                    other back; each has three lanes, the slow one outermost. A car is given its lane's line as its
                    route, a few seconds ahead of it, laid along the carriageway's own design (the motorway's line,
                    offset by the lane's middle).
     FOLLOWING      How hard he accelerates or brakes is the intelligent driver model (Treiber, Hennecke, Helbing 2000),
                    a = a0 [1 - (v / v0)^4 - (s* / s)^2],  s* = s0 + v T + v dv / (2 sqrt(a0 b)):
                    v0 the speed he wants, T the time gap he keeps, s0 the gap at a stand, a0 how hard he pulls away, b
                    how hard he likes to brake, s the gap to what is ahead of him in his lane and dv how fast he closes
                    on it. What is ahead is whatever is on the carriageway across his lane: another car, a convoy, a
                    bike, a wreck. His driver takes it as the speed he wants a second on (the pedals close most of an
                    error in a second), so he accelerates as the law asks, through his own engine and brakes.
     CHANGING LANE  MOBIL (Kesting, Treiber, Helbing 2007): he moves over when it gains him more than it costs the others,
                    a_c' - a_c + p (a_n' - a_n + a_o' - a_o) > a_thr, and only if the man he moves in front of need brake
                    no harder than b_safe; to the right more readily than to the left (the rule of the road: keep right
                    but to overtake). p his politeness. A change takes him lc seconds, his route sliding across.
     COMING, GOING  Each lane of each carriageway is fed at the window's edge by arrivals at the setup's flow (TRAFFIC:
                    none to jammed, vehicles an hour a lane), each when the one before has left room for him; and each
                    car leaves the battle at the far edge.
   Figures EST in the band of the published ones. Arrivals are a stream of the battle's own seed (no dice of the battle's
   own drawn). S.trafficModel.on false, or no motorway, or TRAFFIC none: nothing here runs. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath;
  const clamp = (x        , a        , b        ) => (x < a ? a : x > b ? b : x);
  const TR      = S.trafficModel = S.trafficModel || {
    on: true,
    /* vehicles an hour a lane coming into the window, by the setup's TRAFFIC */
    flow: { none: 0, light: 300, moderate: 900, heavy: 1500, jammed: 2200 },
    /* vehicles an hour a lane the road beyond the window's far edge lets through: jammed, a bottleneck there (roadworks, a
       lane shut, a crash: EST), the queue it holds backing up the carriageway into the window as stop-and-go */
    exit: { jammed: 1100 },
    /* what comes: its share */
    mix: [['saloon', 0.86], ['van', 0.14]],
    /* the following, untrained to elite driver (a + (b - a) skill): his time gap (s), gap at a stand (m), how hard he pulls
       away and how hard he likes to brake (m/s^2); the exponent */
    idm: { T: [1.9, 1.1], s0: [3, 2], a: [0.9, 1.6], b: [1.6, 2.6], delta: 4 },
    /* (The ride 7.86) a rider's own: a motorcycle pulls away as few cars can, and its rider uses it (EST) */
    idmBy: { sportbike: { a: [1.6, 3.2] }, trailbike: { a: [1.2, 2.2] } },
    /* the speed he wants (km/h) by kind, spread by his temper (a hash of his name) */
    want: { saloon: [105, 155], van: [95, 130], sportbike: [115, 175], trailbike: [100, 135] },
    /* (The ride 7.86) how far short of the window's edge the ridden machine's rider stops (m): it does not leave the battle */
    rideEnd: 30,
    /* (The ring 7.89) the bubble round a rider on a loop: how far ahead and behind him along it the stream is kept (m: as
       far as a rider makes out a car on the road, EST), and the slack past it before a car is let go (m); and in a queue no
       further than its first `deep` vehicles of each lane, beyond which the queue hides the road (EST: 157 m in a jam, where
       800 m held 732 cars and ran at a quarter of real time) */
    bubble: { on: true, half: 800, margin: 60, deep: 12 },
    /* MOBIL: his politeness, untrained to elite; the least gain to change (m/s^2); the hardest the man behind may have to
       brake (m/s^2); the bias to the right (m/s^2); how often he weighs it (s), and how long after a change before he
       weighs another (s) */
    mobil: { p: [0.5, 0.2], thr: 0.2, bSafe: 4, keep: 0.3, every: 1, after: 4 },
    /* a crash: the car stopped or knocked sideways harder than brakes and tyres can do it, its step's change of velocity
       across the ground past this (m/s^2: 2 g; a bump in the road jolts it upwards, not along); he stops where he is, his
       hazards on (EST) */
    crash: 20,
    /* a lane change's time (s); his route's points apart (m), how far ahead it reaches (s of road, at least m) */
    lc: 4, path: { step: 8, ahead: 6, least: 60 },
    /* (The ride 7.86) THE LAMPS: under `below` lux of the sky's own light a civilian's dipped beams are on (lighting-up time,
       EST); a car's pair `car` candela on their line and a motorcycle's one lamp `bike`, by the battle's beam law (power.js
       torchLux: all of it on the line, none 20 degrees off it), out to `reach` m (EST: dipped beams, 15,000 to 30,000 cd
       at their hot spot). The battle's light at a point (luxAt), so every eye that reads it sees by them. */
    lamps: { on: true, below: 400, car: 30000, bike: 15000, reach: 90, z: 0.68, zBike: 0.75, dip: 0.01, edge: 0.12, kink: 0.268, step: 1.146,
      share: 0.7, wide: 6, fall: 2.2, flood: 26, sink: 8, stray: 0.02, strayFall: 10, strayWide: 15,
      zRear: 0.85, pedal: 0.04, warm: 0.1, road: 10, hide: 30 },
    /* (Borrowed light 7.425) THE LAMPS BEHIND (beams.ts 'tail' and 'stop'), `zRear` m over the road. The red pair is lit with the
       dipped pair. The stop lamps are lit by the brake pedal, past `pedal` of its travel, whatever the lamp switch says: a
       civil machine's are wired to the pedal alone, so one that drives dark flashes red each time it slows. An army's machine
       has a blackout switch, and a patrol car on a quiet run has its own: nothing of theirs shows. A trailer's are at the
       trailer's tail, and the ones it hides are put out.
       WHO PUTS THEM OUT. A patrol car on a quiet run, from where another would kill its siren; a civilian who is fired on, and
       for `hide` s after; the player, by his switch. And who lights them though his army drives dark: a man getting away in a car
       (evacuate.ts) with no goggles, once the enemy has found him: they give away nothing more then, and a dark road holds him to
       half his pace. With his lamps out, and under `road` lux on his way, a driver goes no faster than he can stop in what he
       sees (seesWay; driver.ts). */
    /* (Town lights 7.332; By their own light 7.422) THE DIPPED BEAM (beamCd), as a European lamp throws it for a road driven on
       the right. It is cut off above: its top edge leaves the lamp (`z` m over the road, a motorcycle's `zBike`) falling
       `dip` (1 in 100, the usual aim), so it meets the road z / dip = 68 m ahead and lights no road past that; the edge
       is `edge` degrees soft. Under it there are two lights in one. The hot spot, `share` of the whole: to 1/e at `wide`
       degrees either side and every `fall` degrees down; from the middle its edge climbs toward the kerb, 15 degrees steep
       (`kink`, its tangent), by `step` degrees at most, so the verge and whoever walks on it are lit far past the road. And
       the flood, which shows the road before the wheels and both its sides: to 1/e at `flood` either side and every `sink`
       down. Over the edge only `stray` of the hot spot's candela leaves the lamp, to 1/e every `strayFall` degrees up and
       at `strayWide` either side: what an oncoming driver has in his eyes, and what goes to the sky.
       The figures are chosen so that each lamp of the pair passes the approval every car's lamp in Europe has to pass (its
       points as recalled; tests/test-bytheirownlight-7422): 10,100 cd or more on the kerb 75 m off, 350 or less in the eyes of a
       driver 50 m off, 1,700 or more 9 degrees to either side. The pair's light comes to 1,187 lm, in the band of a real
       pair's on the road. Before, the beam was a fan of 20 degrees either side, its sides as straight as a slot's.
       The lamps turn with the hull they are on: nose down as it brakes, up as it climbs, over with a motorcycle in a bend. */
    /* (The ride 7.86) THE ROAD AS IT IS: on a wet road, a snowy one, an icy one, a driver wants less speed (of what he wants
       on a dry road), leaves a longer gap (of his time gap) and brakes more gently (of how hard he likes to; EST, in the
       band of the published falls in free speed and rises in headway); and in any weather no faster than he can stop
       within what he can see of the road, v = sqrt(2 b D), D the battle's sight (600 m by the weather's visibility: in
       fog, two fifths of it) */
    caution: { wet: { v0: 0.85, T: 1.3, b: 0.8 }, snow: { v0: 0.65, T: 1.8, b: 0.6 }, ice: { v0: 0.5, T: 2.2, b: 0.45 }, sight: 600 },
    stats: { made: 0, gone: 0, changes: 0, held: 0, steps: 0 },
  };
  const band = (ab          , s        ) => ab[0] + (ab[1] - ab[0]) * s;

  /* ---- a civilian car and a van ------------------------------------------------------------------------------------ */

  /* A family saloon: 1.4 t, 85 kW, six speeds (EST); a panel van: 2.8 t loaded, 100 kW diesel (EST). Running gear and
     engine in the chassis's own terms (chassis.ts RUN, ENG: a class's own `running` and `engine`). */
  const CLASSES = S.vehicleClasses;
  const SALOON_RUN = {
    axles: [{ x: 1.35, steer: 0.6, front: true }, { x: -1.35 }], half: 0.78, r: 0.32, wm: 20, ride: 1.25, zeta: 0.35,
    travel: 0.18, clear: 0.15, arb: [0.5, 0.3], tyre: { mu: 0.95, Cs: 16, Ck: 20, sig: 0.45, rr: 0.011 }, steerRate: 1.1, cgz: 0.55,
    CdA: 0.66, abs: true,
  };
  const SALOON_ENG = { P: 85e3, rpmP: 6000, T: 160, rpmT: 4000, idle: 750, max: 6500, I: 0.15, tr: 1, gears: [3.6, 2.1, 1.4, 1.1, 0.9, 0.75],
    rev: 3.5, final: 3.9, eff: 0.92, Itb: 0.06, shift: 0.35, box: 'manual', clutch: 0.6, drive: [1, 0], diff: 'open', centre: 'open', abs: true, kick: true };
  const VAN_RUN = {
    axles: [{ x: 1.7, steer: 0.55, front: true }, { x: -1.6 }], half: 0.85, r: 0.35, wm: 30, ride: 1.4, zeta: 0.35,
    travel: 0.2, clear: 0.18, arb: [0.4, 0.25], tyre: { mu: 0.9, Cs: 14, Ck: 18, sig: 0.5, rr: 0.012 }, steerRate: 0.9, cgz: 0.85,
    CdA: 2.1, abs: true,
  };
  const VAN_ENG = { P: 100e3, rpmP: 3600, T: 340, rpmT: 1800, idle: 800, max: 4200, I: 0.25, tr: 1, gears: [4.2, 2.3, 1.5, 1.0, 0.78, 0.64],
    rev: 3.8, final: 3.6, eff: 0.92, Itb: 0.08, shift: 0.4, box: 'manual', clutch: 0.7, drive: [1, 0], diff: 'open', centre: 'open', abs: true, kick: true };
  if (CLASSES) {
    const base = { wheeled: true, guns: [], mounts: [], stations: ['Driver'], seats: 0, noTurret: true, civilCar: true, lorry: true, traverse: 0, barrel: 0,
      barrelWidth: 0, muzzleZ: 1.2, turretZ: 1.3, turretW: 0.1, turretD: 0.1, turretH: 0.1, offRoad: 0.5, speed: 6,
      armor: { front: 0.04, side: 0.0015, rear: 0.0015, top: 0.001, turret: 0.001, running: 0.002, exposed: 0.001 }, trackColor: '#151515' };
    /* (Mount up 7.150) its driver where its seat is, behind its front door's hinge (he had sat 1.15 m forward, in its dash) */
    /* (To scale 7.153) Each one's cabin measured once, for its seats (aboard.ts), its doors (doors.ts) and its look
       (gl-world.ts glCarCabin), as vehicles.ts measures the Mule's (MULE_CAB: the fields): a saloon's seats low over its
       floor and its roof's top at the class's 1.45 m, a seated man of 1.78 m in his helmet 3 cm under it (a tall man bows:
       the seats are upright here, as the men in them are drawn); a van's cab high over its wheels, its box roof 2.24 m up */
    if (!CLASSES.saloon) CLASSES.saloon = { ...base, key: 'saloon', name: 'Saloon', role: 'A family car', w: 4.6, d: 1.8, h: 1.45, mass: 1.4, seats: 4, seatsEmpty: true, crewAt: { Driver: [0.35, -0.4] },
      cab: { floor: 0.26, hip: 0.5, roof: 1.4, skin: 0.05, belt: 0.9, sill: 0.4, top: 1.38, leaf: [0.36, 1.42], x: [-1.25, 1.1], recline: 0.36, reclineFront: 0.2, stow: 'lap' },
      navRadius: 1.1, running: SALOON_RUN, engine: SALOON_ENG, hullColor: '#8a9096', turretColor: '#1b1e22', label: '▭ CAR' };
    /* (Real sides 7.239) A car and a van of a country whose traffic keeps to the right are driven from the left (boarding.js
       driveSide): the saloon's driver and the van's on their left, the van's bench beside him and its sliding door on its
       right, the kerb's side. They had been built as a country's that keeps to the left, in traffic that keeps to the right.
       (Room aboard) THE VAN, ROUND ITS MEN (EST, to a medium-wheelbase panel van's: a Transit's or a Sprinter's). Its cab: the
       floor 0.62 m up, the driver on its left and a bench for two beside him (seats 0 and 1, by the right cab door), seats
       0.48 m over the floor, their backs reclined 0.28 rad. A bulkhead behind the cab (box.x[1], 0.25 m forward of the middle)
       and the load space behind it: its floor 0.6 m up, 1.92 m across between its walls, the roof's underside 2.18 m up, a
       crew van's bench down each side over the wheel arches, two men on the right behind the sliding door and four on the
       left, facing in across it (seats 2 to 7), in by the sliding door on the right or the back doors. The van had been solid boxes: its six in the
       back sat on the floor where the cab's back wall was, the last two behind its back doors, and men walked in through
       the cab. Every seat's place here is what its doors, its drawing and its men's ways read. */
    /* the cab's two behind the front wheel's arch (its door's opening 0.4 to 1.3 m forward of the middle); in the back two on
       the right bench behind the sliding door's opening and four on the left, 0.6 m apart, their hips 0.68 m out from the
       middle so that a man sat back has his back on the wall's pad, not in it */
    const VAN_SEATS        = [[0.8, 0.6, 1.1, 0, 0.62, 0.28, 'lap'], [0.8, 0.14, 1.1, 0, 0.62, 0.28, 'lap']];
    /* (Room aboard) its load benches face across a floor 1.12 m between their fronts: a man sat on one keeps his feet under
       his knees, 0.3 m before his seat (its legroom, the 8th: at the 0.45 of an open seat the boots of the men on the two
       benches met in the middle, and a man walking in to the back trod through them) */
    for (const [x, s] of [[-1.35, 1], [-0.2, -1], [-2.05, 1], [-0.8, -1], [-1.4, -1], [-2.0, -1]]) VAN_SEATS.push([x, s * 0.68, 1.13, -s * Math.PI / 2, 0.6, 0.1, 'lap', 0.3]);
    if (!CLASSES.van) CLASSES.van = { ...base, key: 'van', name: 'Van', role: 'A panel van', w: 5.4, d: 2.0, h: 2.3, mass: 2.8, seats: 8, seatsEmpty: true,
      crewAt: { Driver: [0.8, -0.45] }, seatAt: VAN_SEATS, benches: [{ seats: [0, 1], y: [-0.06, 0.95] }],
      cab: { floor: 0.62, hip: 1.1, roof: 2.18, skin: 0.06, belt: 1.05, sill: 0.5, top: 1.9, leaf: [0.4, 1.95], x: [-2.7, 2.7], recline: 0.28, reclineFront: 0.28, stow: 'lap',
        /* its load space behind the bulkhead: from its back doors to the bulkhead, its floor, its walls' inside faces, its
           benches' cushion tops and depth, its back wheels' arches inside it */
        box: { x: [-2.64, 0.25], floor: 0.6, wall: 0.96, bench: 0.99, depth: 0.4, arch: [-1.6, 0.9, 0.25, 0.3] } },
      navRadius: 1.3, running: VAN_RUN, engine: VAN_ENG, hullColor: '#e6e6e2', turretColor: '#1b1e22', van: true, label: '▭ VAN' };
  }
  /* (The evacuation 7.87) their seats (above: a saloon's four beside and behind its driver; a van's two in its cab and six on
     the floor of its back, EST) and the doors a man gets in by, in the battle's boarding terms (boarding.js: x forward and y
     to the right as fractions of the half length and half width; seconds a man through one). (Which side 7.238) A van's
     are its cab's passengers' door and its sliding door, where doors.ts hangs them: (Real sides 7.239) on its right, the
     side away from its driver (boarding.js driveSide). */
  if (S.boardingModel && S.boardingModel.kinds) {
    const K = S.boardingModel.kinds;
    if (!K.saloon) K.saloon = { label: 'the doors', doors: [{ x: 0.12, y: 1 }, { x: 0.12, y: -1 }, { x: -0.32, y: 1 }, { x: -0.32, y: -1 }], in: [1.1, 1.8], out: [0.8, 1.3] };
    const kerb = -(S.boardingModel.driveSide ? S.boardingModel.driveSide(CLASSES.van) : -1);
    if (!K.van) K.van = { label: 'the side door', doors: [{ x: 0.62, y: kerb }, { x: -0.1, y: kerb }, { x: -1, y: 0.3 }, { x: -1, y: -0.3 }], in: [1.3, 2.1], out: [0.9, 1.4] };
  }

  /* ---- the carriageways ---------------------------------------------------------------------------------------------- */

  /* A motorway's stretch as traffic reads it: its line, stations, and each point's way along it. dir +1 runs along the
     line (the carriageway to its right: offset -), dir -1 back along it (offset +). The lane's middle: its offset from the
     line (lane 0 the slow one, outermost). */
  function laneOff(M     , dir        , lane        )         {
    const sec = M.section, n = M.lanes || 3, w = (sec.outer - sec.inner) / n;
    return -dir * (sec.outer - (lane + 0.5) * w);
  }
  function laneW(M     )         { const sec = M.section; return (sec.outer - sec.inner) / (M.lanes || 3); }
  /* the point at station q, offset off (the motorway's own sense: + to the line's left as nearest() reads it), and the way */
  const PT = { x: 0, y: 0, ux: 1, uy: 0 };
  /* (The ring 7.89) a loop's stations go round: q taken back into its length, and the way from station a to b the short
     way round (on an open stretch, b - a as it was) */
  function wrapQ(st     , q        )         { const Lp = st.loop, s0 = st.ss[0]; return s0 + (((q - s0) % Lp) + Lp) % Lp; }
  function along(st     , a        , b        )         {
    const Lp = st.loop;
    if (!Lp) return b - a;
    let d = ((b - a) % Lp + Lp) % Lp;
    if (d > Lp / 2) d -= Lp;
    return d;
  }
  function at(st     , q        , off        )            {
    const ss = st.ss, L = st.points, n = ss.length;
    if (st.loop) q = wrapQ(st, q);
    let lo = 0, hi = n - 1;
    if (q <= ss[0]) hi = 1; else if (q >= ss[n - 1]) lo = n - 2;
    else while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ss[m] <= q) lo = m; else hi = m; }
    const a = L[lo], b = L[hi], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, f = (q - ss[lo]) / ((ss[hi] - ss[lo]) || 1);
    const ux = dx / l, uy = dy / l;
    PT.ux = ux; PT.uy = uy;
    PT.x = a[0] + dx * f + off * uy; PT.y = a[1] + dy * f - off * ux;
    return PT;
  }
  /* (The ring 7.89) the segment of a stretch at station q: a new car's first hint (a hint left at the first segment found a
     car laid within 30 m of a loop's seam at the seam, its first route and its first lane change worked from there) */
  function segAt(st     , q        )         {
    const ss = st.ss, n = ss.length;
    if (st.loop) q = wrapQ(st, q);
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ss[m] <= q) lo = m; else hi = m; }
    return Math.min(lo, n - 2);
  }
  /* where (x, y) is on the stretch: its station and offset, searched from a hint segment (the last answer) outwards */
  const PJ = { s: 0, off: 0, i: 0, d: 0, ux: 1, uy: 0 };
  function project(st     , x        , y        , hint        )            {
    const L = st.points, ss = st.ss, n = L.length;
    let best = Infinity, bi = 0, bt = 0;
    const tryI = (i        ) => {
      const a = L[i], b = L[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1;
      const t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / l2, 0, 1), px = a[0] + dx * t - x, py = a[1] + dy * t - y, d = px * px + py * py;
      if (d < best) { best = d; bi = i; bt = t; }
    };
    const h = clamp(hint | 0, 0, n - 2);
    /* (a loop's hint looks round the seam: its last segment and its first are neighbours) */
    if (st.loop) for (let k = -3; k <= 3; k++) tryI((((h + k) % (n - 1)) + (n - 1)) % (n - 1));
    else for (let i = Math.max(0, h - 3); i <= Math.min(n - 2, h + 3); i++) tryI(i);
    if (best > 900) for (let i = 0; i + 1 < n; i++) tryI(i);
    const a = L[bi], b = L[bi + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
    const px = a[0] + dx * bt, py = a[1] + dy * bt;
    PJ.i = bi; PJ.s = ss[bi] + (ss[bi + 1] - ss[bi]) * bt; PJ.off = (x - px) * uy - (y - py) * ux; PJ.d = Math.sqrt(best); PJ.ux = ux; PJ.uy = uy;
    return PJ;
  }

  /* ---- the following ---------------------------------------------------------------------------------------------------- */

  /* The acceleration the law gives a driver of figures c at speed v, a gap s behind something going at vl (s Infinity:
     nothing ahead). */
  function idm(c     , v        , s        , vl        )         {
    const free = 1 - Math.pow(Math.max(0, v) / c.v0, TR.idm.delta);
    if (!(s < 1e6)) return c.a * free;
    const ss = c.s0 + Math.max(0, v * c.T + v * (v - vl) / (2 * Math.sqrt(c.a * c.b)));
    return c.a * (free - (ss / Math.max(0.1, s)) * (ss / Math.max(0.1, s)));
  }

  /* ---- each battle's traffic --------------------------------------------------------------------------------------------- */

  /* A small stream of the battle's own seed for each lane's arrivals (xorshift32): not the battle's dice. */
  function stream(seed        )               {
    let x = (seed | 0) || 0x9e3779b9;
    return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) + 0.5) / 4294967296; };
  }
  function hash(text        )         { let h = 2166136261; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
  function levelOf(sim     )         { const s = S.settings || {}; return s.traffic || sim.trafficLevel || 'none'; }
  function stateOf(sim     )      {
    if (sim._traffic !== undefined) return sim._traffic;
    const M = sim.motorway, q = TR.flow[levelOf(sim)] || 0;
    /* (The ride 7.86: a ridden machine is driven by the traffic's law with no traffic about it) */
    if (!TR.on || !M || !M.stretches || !M.stretches.length || !(q > 0 || sim.ride)) return (sim._traffic = null);
    const seed = (sim.seed != null ? sim.seed : 1) * 2654435761;
    const lanes        = [], W = sim.map ? sim.map.w : 2000, H = sim.map ? sim.map.h : 2000, pad = 6;
    /* (The ring 7.89) a ride on a ring: its traffic is the ring's, round its rider (the bubble, below); the window's open
       stretches carry none while he rides it (their own bubble is to come) */
    const onRing = !!(sim.ride && sim.ride.ring);
    M.stretches.forEach((st     , k        ) => {
      for (const dir of [1, -1]) {
        /* (The ring 7.89) a loop has no edge to come in at or leave by: its lanes' cars are laid round it (loopLay), and
           with a ride on it they come and go at the bubble's edges (bubbleStep) */
        if (st.loop) {
          for (let lane = 0; lane < (M.lanes || 3); lane++) {
            const r = stream(seed ^ ((k * 16 + (dir > 0 ? 0 : 8) + lane + 1) * 0x45d9f3b));
            lanes.push({ st, k, dir, lane, r, sIn: NaN, sOut: NaN, next: Infinity, held: 0, out: 0, loop: st.loop, acc: [0, 0], thr: [-Math.log(r()), -Math.log(r())] });
          }
          continue;
        }
        if (onRing) continue;
        /* where the carriageway is in the window: the longest run of stations every lane of which is inside it (the
           motorway's line can run along the window's edge, and out of it, before it comes in) */
        const ss = st.ss, a = ss[0], b = ss[ss.length - 1];
        let run0 = NaN, best0 = NaN, best1 = NaN;
        for (let q = a; q <= b + 1e-6; q += 2) {
          let inside = true;
          for (let lane = 0; lane < (M.lanes || 3) && inside; lane++) { const p = at(st, q, laneOff(M, dir, lane)); inside = p.x > pad && p.y > pad && p.x < W - pad && p.y < H - pad; }
          if (inside) { if (run0 !== run0) run0 = q; if (!(best1 - best0 >= q - run0)) { best0 = run0; best1 = q; } }
          else run0 = NaN;
        }
        if (!(best1 - best0 > 200)) continue;
        const sIn = dir > 0 ? best0 : best1, sOut = dir > 0 ? best1 : best0;
        for (let lane = 0; lane < (M.lanes || 3); lane++) {
          const r = stream(seed ^ ((k * 16 + (dir > 0 ? 0 : 8) + lane + 1) * 0x45d9f3b));
          lanes.push({ st, k, dir, lane, r, sIn, sOut, next: q > 0 ? -Math.log(r()) * 3600 / q : Infinity, held: 0, out: 0 });
        }
      }
    });
    const qx = TR.exit[levelOf(sim)];
    /* (The ring 7.89) the stream a loop holds: the setup's flow on the law's fast branch, or a jam's (what its exit lets
       through, on the slow branch) */
    const flow = q > 0 ? (qx > 0 ? steady(qx, true) : steady(q, false)) : null;
    return (sim._traffic = { q, lanes, cars: [], n: 0, gate: qx > 0 ? 3600 / qx : 0, uh: new Map(), box: null, steady: flow, laid: false });
  }

  const MID = { v0: 36, T: 1.5, s0: 2.5, a: 1.25, b: 2.1 };
  /* (The ring 7.89) THE STEADY STREAM of a flow q (vehicles an hour a lane): the speed v at which the law's typical driver
     (MID, in a saloon of l = 4.6 m) keeps the gap that gives that flow, and the density k = Q / v (vehicles a metre). In a
     steady stream every car keeps the gap the law asks of it at its speed with nobody closing,
       s_e(v) = (s0 + v T) / sqrt(1 - (v / v0)^4),   Q(v) = v / (s_e(v) + l):
     Q rises from nought at a stand to the road's capacity (about 1,860 an hour at 18 m/s for these figures) and falls to
     nought at the speed he wants; a flow under capacity is found on its fast branch (free traffic) or its slow one (a
     jam's), by halving. A loop has no edge to feed it at: it holds the stream's density, and the law does the rest. */
  function steady(q        , slow         )      {
    const l = 4.6, Q = (v        ) => v / ((MID.s0 + v * MID.T) / Math.sqrt(Math.max(1e-9, 1 - Math.pow(v / MID.v0, TR.idm.delta))) + l);
    let vc = 0, qc = 0;
    for (let v = 0.25; v < MID.v0; v += 0.25) { const f = Q(v); if (f > qc) { qc = f; vc = v; } }
    const want = q / 3600;
    if (want >= qc) return { v: vc, k: qc / vc, q: qc * 3600, cap: qc * 3600 };
    let lo = slow ? 0.01 : vc, hi = slow ? vc : MID.v0 - 1e-6;
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, f = Q(m); if (slow ? f > want : f < want) hi = m; else lo = m; }
    const v = (lo + hi) / 2;
    return { v, k: want / v, q, cap: qc * 3600 };
  }
  /* (The ring 7.89) a car of the stream put in lane L at station q going at v, if there is room for it there (nothing of
     its lane within its length and the gap at a stand); its kind from the lane's own stream, as an arrival's */
  function place(sim     , T     , L     , q        , v        , edge          )      {
    const st = L.st, M = sim.motorway, off = laneOff(M, L.dir, L.lane);
    const kind = (() => { const u = L.r(); let acc = 0; for (const [k, w] of TR.mix) { acc += w; if (u < acc) return k; } return TR.mix[0][0]; })();
    const cls = S.vehicleClasses[kind], len = cls ? cls.w : 4.6;
    if (st.loop) q = wrapQ(st, q);
    for (const c of T.cars) {
      if (c.st !== st || c.dir !== L.dir || (c.lane !== L.lane && c.from !== L.lane)) continue;
      if (Math.abs(along(st, q, c.s)) < (len + c.len) / 2 + MID.s0) return null;
    }
    /* at the bubble's edge, as at the window's (arrive): he comes in at the fastest speed the law would not have him brake
       hard at for what is ahead of him, and not at all if the man behind him would have to brake harder than a lane change
       may ask of anybody (a car brought in at the stream's speed 8 m behind a slower one struck it) */
    if (edge) {
      const A = ahead(st, L.dir, q, len, L.lane, null);
      if (A.gap < MID.s0) return null;
      while (v > 0 && idm(MID, v, A.gap, A.vl) < -1) v -= 1;
      v = Math.max(0, v);
      const B = behind(st, L.dir, q, len, L.lane, null);
      if (B.o && (B.gap < MID.s0 || idm(MID, B.v, B.gap, v) < -TR.mobil.bSafe)) return null;
    }
    const p = at(st, q, off), a = DM.atan2(p.uy * L.dir, p.ux * L.dir);
    const veh = sim.makeVehicle(0, kind, { x: p.x, y: p.y, angle: a }, 'car ' + (++T.n));
    if (!veh) return null;
    const c = adopt(sim, T, veh, L, q, v, kind);
    c.loop = true;
    TR.stats.made++;
    return c;
  }
  /* how far the bubble reaches either way: TR.bubble.half, or a queue's first TR.bubble.deep vehicles of a lane */
  function reach(F     )         { return Math.min(TR.bubble.half, TR.bubble.deep / Math.max(1e-6, F.k)); }
  /* where the bubble is: the ridden machine on a loop, its station there and how fast that runs (+ with the stations) */
  function bubbleOf(sim     )      {
    const v = sim.ride && sim.ride.v, c = v && v.traffic;
    if (!TR.bubble.on || !c || !c.st || !c.st.loop) return null;
    return { st: c.st, s: c.s, rate: c.vNow * c.dir, c };
  }
  /* (The race 7.91) the bubble's centres: the ridden machine, and every racer on the same loop (race.ts): the stream is
     kept round each of them, so a racer far ahead of the rider meets traffic as he does */
  function centresOf(sim     , T     )        {
    const R = bubbleOf(sim);
    if (!R) return [];
    const out = [R];
    for (const k of T.cars) if (k.racer && k !== R.c && k.st === R.st) out.push({ st: k.st, s: k.s, rate: k.vNow * k.dir, c: k });
    return out;
  }
  /* the loops' cars laid as the stream has them: round the whole loop, or, with a ride on it, the bubble round its rider */
  function loopLay(sim     , T     )       {
    T.laid = true;
    const F = T.steady;
    if (!F || !(F.k > 0)) return;
    const R = bubbleOf(sim), gap = 1 / F.k;
    for (const L of T.lanes) {
      if (!L.loop) continue;
      let from = L.st.ss[0], span = L.loop;
      if (R && R.st === L.st) { const B = reach(F); from = R.s - B; span = 2 * B; }
      /* each car at the stream's spacing, shifted by up to three tenths of the room it has beyond a stand's gap and its own
         length (in a jam that room is small: shifted by a tenth of the whole gap, cars laid nose to tail braked hard
         and were taken for crashed, and one stood in the rider's lane for the rest of his ride) */
      const N = Math.floor(span / gap), free = Math.max(0, gap - MID.s0 - 4.6);
      for (let i = 0; i < N; i++) place(sim, T, L, from + (i + 0.5) * gap + 0.6 * (L.r() - 0.5) * free, F.v);
    }
    /* the ridden machine comes in as the traffic does: at the fastest speed the law would not have its rider brake hard at
       for what is ahead of him (set rolling at 90 km/h into a jam crawling at 15, he struck the car 8 m ahead and came
       off in 0.4 s) */
    for (const c of T.cars) {
      if (!c.ride || !c.st.loop || c.start == null) continue;
      let gap = Infinity, vl = 0;
      for (const o of T.cars) {
        if (o === c || o.st !== c.st || o.dir !== c.dir || o.lane !== c.lane) continue;
        const d = along(c.st, c.s, o.s) * c.dir - (o.len + c.len) / 2;
        if (d > -c.len / 2 && d < gap) { gap = Math.max(0.1, d); vl = o.start != null ? o.start : o.vNow; }
      }
      let v = c.start;
      while (v > 0 && idm(MID, v, gap, vl) < -1) v -= 1;
      c.start = c.vNow = Math.max(0, v);
    }
  }
  /* THE BUBBLE (The ring 7.89): with a ride on a loop the stream is kept only within TR.bubble.half of its rider along it,
     as far as a rider makes out a car on the road ahead and behind him (EST); beyond, the battle is done with a car, and
     the stream comes in at the bubble's two edges as it would cross them. An edge moves with the rider; a lane's stream
     moves at its steady speed (w, + with the stations). Through the edge ahead of him (in the stations' sense) comes what
     moves slower than the edge does, k (u - w) a second, the stream's density times how fast the edge sweeps it up; through
     the edge behind, what moves faster, k (w - u). Each lane's arrivals a stream of its own seed (the time to the next its
     share of a draw -ln r of the integral of that rate: a Poisson stream at a rate that changes as he does). */
  function bubbleStep(sim     , T     , dt        )       {
    const Cs = centresOf(sim, T), R = Cs[0], F = T.steady;
    if (!R || !F || !(F.k > 0)) return;
    const B = reach(F), within = (q        , lim        , not      ) => Cs.some((C     ) => C !== not && Math.abs(along(R.st, C.s, q)) <= lim);
    let dropped = false;
    for (let i = T.cars.length - 1; i >= 0; i--) {
      const c = T.cars[i];
      if (!c.loop || c.ride || c.racer || c.st !== R.st || within(c.s, B + TR.bubble.margin)) continue;
      gone(sim, T, i); dropped = true;
    }
    /* (off the road as the others see it this step too) */
    if (dropped) for (let i = ON.length - 1; i >= 0; i--) { const o = ON[i]; if (o.car && o.car.v.traffic !== o.car) ON.splice(i, 1); }
    for (const L of T.lanes) {
      if (!L.loop || L.st !== R.st) continue;
      for (const C of Cs) {
        /* each centre's own arrivals (the rider's on the lane itself, a racer's kept by the lane for him); an edge inside
           another centre's reach is no edge of the bubble, and nothing comes in there */
        let K      = L;
        if (C !== R) { const m = L.accs || (L.accs = new Map()); K = m.get(C.c); if (!K) { K = { acc: [0, 0], thr: [-Math.log(L.r()), -Math.log(L.r())] }; m.set(C.c, K); } }
        const w = L.dir * F.v, u = C.rate, rate = [F.k * Math.max(0, u - w), F.k * Math.max(0, w - u)], edge = [C.s + B, C.s - B];
        for (let e = 0; e < 2; e++) {
          if (Cs.length > 1 && within(edge[e], B, C)) { K.acc[e] = 0; continue; }
          K.acc[e] += rate[e] * dt;
          if (K.acc[e] < K.thr[e]) continue;
          const c = place(sim, T, L, edge[e], F.v, true);
          if (!c) { K.acc[e] = K.thr[e]; continue; }
          K.acc[e] = 0; K.thr[e] = -Math.log(L.r()); TR.stats.bubbleIn = (TR.stats.bubbleIn || 0) + 1;
          /* on the road as the others see it from now: in its lane, at its station, at its speed */
          ON.push({ st: L.st, dir: L.dir, s: c.s, along: c.vNow, len: c.len, lo: L.lane, hi: L.lane + 1, who: c.v, car: c, man: false });
        }
      }
    }
  }
  /* a car the battle is done with */
  function gone(sim     , T     , i        )       {
    const c = T.cars[i], v = c.v;
    v.traffic = null; T.cars.splice(i, 1);
    v.departed = true; v.editorRemoved = true; CIV.delete(v.id);
    const k = sim.vehicles.indexOf(v); if (k >= 0) sim.vehicles.splice(k, 1);
    TR.stats.gone++;
  }
  /* A car comes in at its lane's entry, going at what the road ahead of it allows. */
  function arrive(sim     , T     , L     , v0        )      {
    const st = L.st, ss = st.ss, M = sim.motorway, off = laneOff(M, L.dir, L.lane);
    const q = L.sIn;
    /* what is nearest ahead of the entry in this lane, whatever it is (a car changing into it too): its gap and speed */
    const A = ahead(st, L.dir, q, 4.6, L.lane, null), room = A.gap, vl = A.vl;
    const kind = (() => { const u = L.r(); let acc = 0; for (const [k, w] of TR.mix) { acc += w; if (u < acc) return k; } return TR.mix[0][0]; })();
    const cls = S.vehicleClasses[kind], len = cls ? cls.w : 4.6;
    /* he comes in at the fastest speed the law would not have him brake hard at, from what is there (a typical driver's
       figures); not at all with less than a stand's gap and his own length before it */
    if (room < 3 + len) return null;
    let vIn = v0;
    while (vIn > 0 && idm(MID, vIn, room, vl) < -1) vIn -= 1;
    vIn = Math.max(0, vIn);
    const p = at(st, q, off), a = DM.atan2(p.uy * L.dir, p.ux * L.dir);
    const v = sim.makeVehicle(0, kind, { x: p.x, y: p.y, angle: a, civilian: true }, 'car ' + (++T.n));
    if (!v) return null;
    const c = adopt(sim, T, v, L, q, vIn, kind);
    TR.stats.made++;
    return c;
  }
  /* A vehicle in a lane (L) at station q taken into the traffic: its driver a civilian with his own figures, rolling at vIn
     once it has its body. */
  function adopt(sim     , T     , v     , L     , q        , vIn        , kind        )      {
    const M = sim.motorway, off = laneOff(M, L.dir, L.lane), cls = S.vehicleClasses[kind], len = cls ? cls.w : 4.6;
    v.path = []; v.civilian = true; v.placeHeld = true;
    for (const c of v.crew || []) c.civilian = true;
    const D = root.CinderDriver, sk = D && D.driverOf ? D.driverOf(sim, v).s : 0.5, name = (v.crew && v.crew[0] && v.crew[0].name) || v.id + '';
    const W = TR.want[kind] || TR.want.saloon, temper = hash(name + ':temper');
    const c      = {
      sOut: L.sOut, born: sim.time, crashed: 0, v, st: L.st, dir: L.dir, lane: L.lane, from: L.lane, lcT: -1, s: q, off, len, kind, hint: segAt(L.st, q), vNow: vIn, top: vIn,
      v0: (W[0] + (W[1] - W[0]) * temper) / 3.6, T: band(TR.idm.T, sk), s0: band(TR.idm.s0, sk), a: band(((TR.idmBy || {})[kind] || TR.idm).a || TR.idm.a, sk), b: band(TR.idm.b, sk),
      p: band(TR.mobil.p, sk), weigh: sim.time + TR.mobil.every * hash(name + ':weigh'), path: [], pathT: -1, acc: 0,
    };
    /* (The ride 7.86) the road as it is */
    const K = cautionOf(sim);
    if (K) { c.v0 = Math.min(c.v0 * K.v0, Math.sqrt(2 * c.b * K.b * K.D)); c.T *= K.T; c.b *= K.b; }
    v.traffic = c; CIV.add(v.id);
    /* rolling as it comes in: given its speed once the chassis has made its body (the next step) */
    c.start = vIn;
    T.cars.push(c);
    return c;
  }
  /* (The ride 7.86) how a driver takes the road as it is today: the factors of the worst of its wet, snow and ice, and the
     distance he can see (null: dry and clear, as before) */
  function cautionOf(sim     )      {
    const C = TR.caution;
    if (!C) return null;
    /* (the weather's part of the day's visibility, not the dark's: at night a driver drives by his lamps, the lines and the
       lamps of the cars ahead, and real night traffic on a motorway is hardly slower than by day; read with the dark in
       it, the rule held the night's traffic to 82 km/h) */
    const EO = S.environmentOptions, wf = EO && EO.weather && EO.weather[sim.weather];
    const g = sim.groundState ? sim.groundState() : null, vis = wf != null ? wf : 1, D = C.sight * vis;
    const f = g && g.ice ? C.ice : g && g.snow > 0.1 ? C.snow : g && g.roadWet ? C.wet : null;
    if (!f && vis >= 1) return null;
    return { v0: f ? f.v0 : 1, T: f ? f.T : 1, b: f ? f.b : 1, D };
  }
  /* (The ride 7.86) A machine the player's hands have let go of, taken on by its own rider from where it is: in a lane of a
     carriageway and facing its way (within 60 degrees), that lane his, slid into from where he is over a lane change's
     length (taken straight to its middle, a rider let go of 3.8 m out on the hard shoulder at 138 km/h was asked for a
     25 degree swerve, braked in it, and went down); else he stops where he is. */
  function retake(sim     , T     , c     )          {
    const M = sim.motorway, sec = M.section, lw = laneW(M), v = c.v, n = M.lanes || 3;
    const hx = DM.cos(v.angle || 0), hy = DM.sin(v.angle || 0);
    for (const st of M.stretches) {
      const pj = project(st, v.x, v.y, st === c.st ? c.hint : 0);
      if (pj.d > sec.paved) continue;
      const dir = pj.off < 0 ? 1 : -1, a = Math.abs(pj.off);
      if (a < sec.inner - 1 || a > sec.outer + 2) return false;
      if ((hx * pj.ux + hy * pj.uy) * dir < 0.5) return false;
      const lane = clamp(Math.floor((sec.outer - a) / lw), 0, n - 1);
      let L      = null;
      for (const l of T.lanes) if (l.st === st && l.dir === dir && l.lane === lane) L = l;
      if (!L) return false;
      c.st = st; c.dir = dir; c.lane = c.from = lane; c.sOut = L.sOut;
      c.hint = pj.i; c.s = pj.s; c.off = pj.off; c.path.length = 0; c.pathT = -1; c.weigh = sim.time + TR.mobil.after;
      c.lcT = sim.time; c.lcS = pj.s; c.fromOff = pj.off;
      return true;
    }
    return false;
  }

  /* Its route: its lane's line from where it is, a few seconds of road ahead; across a lane change, sliding from the old
     lane's middle to the new one's over the change's length. */
  function routeOf(sim     , c     )       {
    const M = sim.motorway, st = c.st, ss = st.ss, n = ss.length;
    const span = Math.max(TR.path.least, c.vNow * TR.path.ahead), step = TR.path.step;
    const P0 = c.path; P0.length = 0;
    /* (The ride 7.86: taken back from the player's hands, he slides into his lane from where he was, c.fromOff) */
    const o1 = laneOff(M, c.dir, c.lane), o0 = c.fromOff != null ? c.fromOff : laneOff(M, c.dir, c.from);
    const lcLen = Math.max(25, c.vNow * TR.lc);
    for (let d = step; d <= span; d += step) {
      const q = c.s + c.dir * d;
      let off = o1;
      if (c.lcT >= 0) { const done = (c.lcS != null ? along(st, c.lcS, q) * c.dir : 0) / lcLen, k = clamp(done, 0, 1), sm = k * k * (3 - 2 * k); off = o0 + (o1 - o0) * sm; }
      const p = at(st, q, off);
      P0.push({ x: p.x, y: p.y });
    }
  }

  /* the lane a car leaves the window by (its exit's gate) */
  function gateOf(T     , c     )      { for (const L of T.lanes) if (L.st === c.st && L.dir === c.dir && L.lane === c.lane) return L; return null; }
  /* who is on each carriageway, where, how fast along it: every body near the stretch (the traffic's own and the battle's) */
  const ON        = [];
  function occupancy(sim     , T     )       {
    ON.length = 0;
    const M = sim.motorway, lw = laneW(M), sec = M.section;
    const add = (x        , y        , vx        , vy        , len        , wid        , who     , car     , man         ) => {
      for (const st of M.stretches) {
        const h = car && car.st === st ? car.hint : man ? T.uh.get(who.id) || 0 : who._tHint || 0;
        const pj = project(st, x, y, h);
        if (pj.d > sec.paved + 4) continue;
        if (car) car.hint = pj.i; else if (man) T.uh.set(who.id, pj.i); else who._tHint = pj.i;
        const dir = pj.off < 0 ? 1 : -1, a = Math.abs(pj.off);
        if (a < sec.reserve - 0.2 || a > sec.paved + 1) continue;
        /* the lanes its width covers (0 slow, outermost) */
        let lo = (sec.outer - (a + wid / 2)) / lw, hi = (sec.outer - (a - wid / 2)) / lw;
        /* (a car changing lanes is in both: the man in the lane it is moving into sees it coming) */
        if (car && car.lcT >= 0 && car.from !== car.lane) { lo = Math.min(lo, Math.min(car.from, car.lane)); hi = Math.max(hi, Math.max(car.from, car.lane) + 1); }
        ON.push({ st, dir, s: pj.s, along: (vx * pj.ux + vy * pj.uy) * dir, len, lo, hi, who, car, man });
        return;
      }
    };
    for (const v of sim.vehicles || []) {
      if (v.editorRemoved || v.departed) continue;
      const b = v._ch, c = v.traffic;
      const vx = b ? b.vx : 0, vy = b ? b.vy : 0;
      const cls = sim.vehicleClass ? sim.vehicleClass(v) : null, len = (cls && cls.w) || v.w || 4.6, wid = (cls && cls.d) || v.d || 2;
      add(v.x, v.y, vx, vy, len, wid, v, c, false);
    }
    for (const v of sim.transports || []) { if (v.departed || v.editorRemoved || v.aircraft || v.boat) continue; const b = v._ch; add(v.x, v.y, b ? b.vx : 0, b ? b.vy : 0, v.w || 7, v.d || 2.5, v, null, false); }
    /* (The ride 7.86) a man on the carriageway, standing, walking or lying there, living or dead: in the way of a driver
       who has made him out (seeMen) */
    const U = sim.units;
    if (U && U.length) {
      const BX = T.box || (T.box = boxOf(M));
      for (const u of U) {
        if (u.editorRemoved || u.departed || u.mounted || u.aboardHost) continue;
        if (u.x < BX[0] || u.x > BX[2] || u.y < BX[1] || u.y > BX[3]) continue;
        const lying = !u.alive || u.posture === 'prone' || !!u.thrown;
        add(u.x, u.y, 0, 0, lying ? 1.8 : 0.5, lying ? 0.6 : 0.5, u, null, true);
      }
    }
  }
  /* the window round the motorway's stretches, its paving and a margin (a man outside it is on no carriageway) */
  function boxOf(M     )           {
    const B = [Infinity, Infinity, -Infinity, -Infinity], pad = M.section.paved + 6;
    for (const st of M.stretches) for (const p of st.points) { B[0] = Math.min(B[0], p[0] - pad); B[1] = Math.min(B[1], p[1] - pad); B[2] = Math.max(B[2], p[0] + pad); B[3] = Math.max(B[3], p[1] + pad); }
    return B;
  }
  /* (The ride 7.86) A driver makes out a man in his lane ahead as any man in the battle makes out another (weapons.js): in
     range, 600 m by the day's visibility for a man in a vehicle, less for a lying man's low profile (0.55, and less again
     in the dark), more where something lights him; his certainty growing 1 / (0.45 + d / 150) a second, by how
     conspicuous the man is and, in the dark, by how fast a shape is made out there (darkRate: as little as an eighth by
     starlight); made out at 0.9. What he has made out he keeps. A rider who came off and lay in his lane in the dark was
     driven over twice before (the first ride in the page). */
  function seeMen(sim     , c     , dt        )       {
    const dark = !!(sim.darkRate && sim.ambientLight && sim.ambientLight() < 0.9);
    const lit = !!(sim.lightFactor && (sim.hasLocalLight ? sim.hasLocalLight() : sim.flares && sim.flares.length)), vis = sim.visibility != null ? sim.visibility : 1;
    for (const o of ON) {
      if (!o.man || o.st !== c.st || o.dir !== c.dir) continue;
      const lanes = c.lcT >= 0 ? [c.from, c.lane] : [c.lane];
      if (!lanes.some((l        ) => o.lo < l + 1 && o.hi > l)) continue;
      const d = along(c.st, c.s, o.s) * c.dir;
      if (d < 0) continue;
      const u = o.who, k = c.mk || (c.mk = new Map());
      if ((k.get(u.id) || 0) >= 0.9) continue;
      const prof = o.len > 1 ? 0.55 : 1, low = dark && prof < 1 ? Math.pow(prof, 2 - sim.darkRate(u)) : prof;
      const range = 600 * vis * low * (lit ? sim.lightFactor(u) : 1);
      if (d > range) continue;
      const rate = 1 / (0.45 + d / 150) * (sim.conspicuity ? sim.conspicuity(u) : 1) * (dark ? sim.darkRate(u) : 1);
      const was = k.get(u.id) || 0, now = Math.min(1, was + rate * dt);
      k.set(u.id, now);
      if (was < 0.9 && now >= 0.9) TR.stats.menSeen = (TR.stats.menSeen || 0) + 1;
    }
  }
  /* whose eyes the lane is read through (a car: the men he has made out; null, every man there, as for a car coming in) */
  let EYE      = null;
  /* the nearest ahead of station s on carriageway dir of stretch st, across lane `lane` (not `self`): its gap (m, bumper to
     bumper) and speed along */
  const LD = { gap: Infinity, vl: 0, o: null        };
  function ahead(st     , dir        , s        , len        , lane        , self     )            {
    LD.gap = Infinity; LD.vl = 0; LD.o = null;
    for (const o of ON) {
      if (o.st !== st || o.dir !== dir || o.who === self) continue;
      if (!(o.lo < lane + 1 && o.hi > lane)) continue;
      if (o.man && EYE && !(EYE.mk && (EYE.mk.get(o.who.id) || 0) >= 0.9)) continue;
      const d = along(st, s, o.s) * dir - (o.len + len) / 2;
      if (d < -len / 2) continue;
      if (d < LD.gap) { LD.gap = Math.max(0.1, d); LD.vl = o.along; LD.o = o; }
    }
    return LD;
  }
  /* (The race 7.91) Moving across, is he held by the one ahead in the lane he is leaving? Only while he is in its way and
     would reach it before he is out of it: his side and its side across the lanes as occupancy() reads them, his slide's
     own distance to where they part (on its curve 3k^2 - 2k^3 from the old lane's middle to the new one's) at his speed,
     against the time to close on it, his time gap the margin. Held by it the whole change, as if he were staying behind
     it, a racer at 270 km/h pulling out to pass a car at 110 three hundred metres on braked for it down to 54 km/h, and,
     braking leaned over in the ring's bend, ran 6 m wide (design-work/race/race-lean.cjs). */
  function heldBy(sim     , c     , B     )          {
    const o = B.o, close = c.vNow - B.vl;
    if (!o || close <= 0.5) return true;
    const M = sim.motorway, lw = laneW(M), sec = M.section, cls = sim.vehicleClass ? sim.vehicleClass(c.v) : null;
    const hw = ((cls && cls.d) || c.v.d || 2) / (2 * lw), p0 = c.from + 0.5, p1 = c.lane + 0.5, up = p1 > p0;
    /* (clear of it now, where he is) */
    const pn = (sec.outer - Math.abs(c.off)) / lw;
    if (up ? pn - hw >= o.hi : pn + hw <= o.lo) return false;
    const y = (up ? o.hi + hw - p0 : p0 - (o.lo - hw)) / Math.abs(p1 - p0);
    if (y >= 1) return true;
    let k = 0;
    if (y > 0) { const z = clamp(1 - 2 * y, -1, 1); k = 0.5 - DM.sin(DM.atan2(z, DM.sqrt(1 - z * z)) / 3); }
    const lcLen = Math.max(25, c.vNow * TR.lc), slid = c.lcS != null ? along(c.st, c.lcS, c.s) * c.dir : 0;
    return B.gap / close <= Math.max(0, k * lcLen - slid) / Math.max(1, c.vNow) + c.T;
  }
  const BH = { gap: Infinity, v: 0, o: null        };
  function behind(st     , dir        , s        , len        , lane        , self     )            {
    BH.gap = Infinity; BH.v = 0; BH.o = null;
    for (const o of ON) {
      if (o.st !== st || o.dir !== dir || o.who === self || o.man) continue;
      if (!(o.lo < lane + 1 && o.hi > lane)) continue;
      const d = along(st, o.s, s) * dir - (o.len + len) / 2;
      if (d < -len / 2) continue;
      if (d < BH.gap) { BH.gap = Math.max(0.1, d); BH.v = o.along; BH.o = o; }
    }
    return BH;
  }

  /* whether anything in that lane is alongside him (its length and his overlapping, 2 m to spare): a change into it then
     is into its side, whatever the law says of what is ahead and behind */
  function alongside(st     , dir        , s        , len        , lane        , self     )          {
    for (const o of ON) {
      if (o.st !== st || o.dir !== dir || o.who === self || !(o.lo < lane + 1 && o.hi > lane)) continue;
      if (Math.abs(along(st, s, o.s) * dir) < (o.len + len) / 2 + 2) return true;
    }
    return false;
  }
  /* MOBIL: the lane he would gain most by, if it is safe for the man he would move in front of */
  function weigh(sim     , c     )         {
    const M = sim.motorway, n = M.lanes || 3, h0 = ahead(c.st, c.dir, c.s, c.len, c.lane, c.v), hGap = h0.gap, hV = h0.vl;
    const aNow = idm(c, c.vNow, hGap, hV);
    /* the man behind me now, and what he would have if I left: my leader (the shared answers copied before the next ask) */
    const b0 = behind(c.st, c.dir, c.s, c.len, c.lane, c.v), oCar = b0.o && b0.o.car, oGap = b0.gap, oV = b0.v;
    const aO = oCar ? idm(oCar, oV, oGap, c.vNow) : 0, aO2 = oCar ? idm(oCar, oV, oGap + c.len + hGap, hV) : 0;
    let best = c.lane, gain = -Infinity;
    for (const to of [c.lane - 1, c.lane + 1]) {
      if (to < 0 || to >= n || alongside(c.st, c.dir, c.s, c.len, to, c.v)) continue;
      const a1 = ahead(c.st, c.dir, c.s, c.len, to, c.v), nGap = a1.gap, nV = a1.vl, aNew = idm(c, c.vNow, nGap, nV);
      const b1 = behind(c.st, c.dir, c.s, c.len, to, c.v), nCar = b1.o && b1.o.car, nbGap = b1.gap, nbV = b1.v, nbAny = !!b1.o;
      /* the man I would move in front of: his acceleration now and with me ahead of him */
      const aN = nCar ? idm(nCar, nbV, nbGap + c.len + nGap, nV) : 0, aN2 = nCar ? idm(nCar, nbV, nbGap, c.vNow) : 0;
      if (nbAny && (nbGap < 1.5 || aN2 < -(c.mob || TR.mobil).bSafe)) continue;
      if (nGap < 1.5) continue;
      const MB = c.mob || TR.mobil, bias = to < c.lane ? MB.keep : -MB.keep;
      const g = aNew - aNow + c.p * ((aN2 - aN) + (aO2 - aO)) + bias;
      if (g > MB.thr && g > gain) { gain = g; best = to; }
    }
    return best;
  }

  P.trafficStep = function (           dt        )       {
    const T = stateOf(this);
    if (!T || !(dt > 0)) return;
    TR.stats.steps++;
    /* the lamps: on as the light goes, on every car of the traffic's (a crashed one's too: its hazards are the look's) */
    lampsStep(this, T);
    const M = this.motorway;
    /* (The ring 7.89) a loop's stream laid round it at the start */
    if (!T.laid) loopLay(this, T);
    /* each car's place and speed along its lane */
    for (const c of T.cars) {
      const v = c.v, b = v._ch, pj = project(c.st, v.x, v.y, c.hint);
      c.hint = pj.i; c.s = pj.s; c.off = pj.off;
      /* its speed as it came in, once it has a body to give it to */
      if (c.start != null && b) {
        const ux = pj.ux * c.dir, uy = pj.uy * c.dir;
        b.vx = c.start * ux; b.vy = c.start * uy; for (const W of b.wheels) W.w = c.start / W.r;
        b.asleep = false; b.still = 0; c.start = null;
      }
      c.vNow = b ? (b.vx * pj.ux + b.vy * pj.uy) * c.dir : 0;
    }
    occupancy(this, T);
    /* (The ring 7.89) the bubble round a rider on a loop, before anybody decides anything: those beyond it gone, the stream
       in at its edges and on the road as the others see it this step (brought in after the decisions, a car could be
       steered into by a lane change decided before it was there, and never looked for again: ten such pairs in 420 s) */
    bubbleStep(this, T, dt);
    const BB = bubbleOf(this), CSB = BB ? centresOf(this, T) : [], F = T.steady, reachB = BB && F ? reach(F) : 0, gapV = F ? Math.max(MID.s0, 1 / Math.max(1e-6, F.k) - 4.6) : 0;
    for (const c of T.cars) {
      /* crashed: he has stopped where he is, and is in the way */
      if (c.crashed) continue;
      const b = c.v._ch;
      if (b && b.feltT === this.time && Math.hypot(b.ax, b.ay) > TR.crash && this.time - c.born > 0.5) { c.crashed = this.time; c.v.crashed = true; TR.stats.crashes = (TR.stats.crashes || 0) + 1; continue; }
      /* (The ride 7.86) the player's hands on it: he rides it where he will, and is in the way of the others where he is;
         given back, its rider takes it on from where it is, or stops there */
      if (c.v.handDriven) { c.hand = true; continue; }
      if (c.hand) { c.hand = false; c.lost = !retake(this, T, c); }
      if (c.lost) { c.top = 0; continue; }
      seeMen(this, c, dt);
      EYE = c;
      /* a lane change done once he is across: in his new lane, its slide run out (by where he is, not by the clock: crawling
         in a queue a change takes him far longer than at speed, and a change ended on the clock swung him across at once
         into whatever was beside him) */
      if (c.lcT >= 0) {
        const lcLen = Math.max(25, c.vNow * TR.lc), slid = c.lcS != null ? along(c.st, c.lcS, c.s) * c.dir : 0;
        if (slid >= lcLen && Math.abs(c.off - laneOff(M, c.dir, c.lane)) < 0.6) { c.lcT = -1; c.from = c.lane; c.lcS = null; c.fromOff = null; }
      }
      /* weighing a change, now and then */
      if (c.lcT < 0 && this.time >= c.weigh) {
        c.weigh = this.time + TR.mobil.every;
        const to = weigh(this, c);
        if (to !== c.lane) { c.from = c.lane; c.lane = to; c.lcT = this.time; c.lcS = c.s; TR.stats.changes++; c.pathT = -1; c.weigh = this.time + TR.lc + TR.mobil.after; }
      }
      /* the law: what is ahead in his lane (and in the one he is moving into) */
      const A = ahead(c.st, c.dir, c.s, c.len, c.lane, c.v);
      let acc = idm(c, c.vNow, A.gap, A.vl);
      if (c.lcT >= 0 && c.from !== c.lane) { const B = ahead(c.st, c.dir, c.s, c.len, c.from, c.v); if (B.gap < 1e6 && heldBy(this, c, B)) acc = Math.min(acc, idm(c, c.vNow, B.gap, B.vl)); }
      /* (The ring 7.89) THE STREAM BEYOND THE BUBBLE: a car of a loop with nobody ahead of it within the bubble follows the
         stream there, its leader no nearer than the stream's own gap and the bubble's edge, going at the stream's speed (the
         window's edge holds its jam the same way, the gate). Without it the head of a jam had empty road ahead, drove off
         into it, and the rider rode a kilometre at 99 km/h through a jam of 76 cars a kilometre. Not the rider himself: his
         queue is the stream's cars brought in ahead of him. */
      if (BB && c.loop && !c.ride && !c.racer && c.st === BB.st && !(A.gap < 1e6)) {
        /* (the edge ahead of him: the furthest of the centres' whose reach he is in) */
        let toEdge = -Infinity;
        for (const C of CSB) if (Math.abs(along(c.st, C.s, c.s)) <= reachB) toEdge = Math.max(toEdge, along(c.st, c.s, C.s + c.dir * reachB) * c.dir - c.len / 2);
        acc = Math.min(acc, idm(c, c.vNow, Math.max(gapV, toEdge), F.v));
      }
      c.acc = acc;
      /* jammed beyond the edge: the queue's head is there until it lets the next one through */
      const G = T.gate && !c.st.loop ? gateOf(T, c) : null;
      if (G && this.time < G.out) acc = Math.min(acc, idm(c, c.vNow, Math.max(0.1, (c.sOut - c.s) * c.dir - c.len / 2), 0));
      /* (The ride 7.86) the ridden machine stays in the battle: its rider stops short of the window's edge */
      if (c.ride && !c.st.loop) acc = Math.min(acc, idm(c, c.vNow, Math.max(0.1, (c.sOut - c.s) * c.dir - c.len / 2 - TR.rideEnd), 0));
      c.acc = acc;
      /* to his driver: the speed it gives a second on */
      c.top = clamp(c.vNow + acc * 1.0, 0, c.v0);
      if (this.time - c.pathT > 0.5 || c.path.length < 3) { routeOf(this, c); c.pathT = this.time; }
    }
    EYE = null;
    /* arrivals */
    for (const L of T.lanes) {
      while (this.time >= L.next) {
        const want = (TR.want.saloon[0] + TR.want.saloon[1]) / 2 / 3.6;
        const c = arrive(this, T, L, want);
        if (!c) { TR.stats.held++; L.next = this.time + 0.5; break; }
        L.next += Math.max(1, -Math.log(L.r()) * 3600 / T.q);
      }
    }
    /* departures: at the far edge, the battle is done with it */
    for (let i = T.cars.length - 1; i >= 0; i--) {
      const c = T.cars[i], end = c.sOut - 4 * c.dir;
      const v = c.v, wreck = v.hp <= 0 || v.knockedOut || v.destroyed || !this.stationCrew || !this.crewAble(this.stationCrew(v, 'Driver'));
      const out = !c.ride && ((c.s - end) * c.dir >= 0 || v.editorRemoved || v.departed);
      if (!out) { if (wreck && !c.crashed) { c.crashed = this.time; v.crashed = true; } continue; }
      /* through the gate, if it is open; else he waits at its head */
      if (T.gate && !wreck) { const G = gateOf(T, c); if (G) { if (this.time < G.out) continue; G.out = this.time + T.gate; } }
      /* one at the edge leaves the battle (a wreck, or one whose driver can no longer drive it, stays where it is: it is
         in the way, parked, and nobody's orders move it) */
      v.traffic = null; T.cars.splice(i, 1);
      v.departed = true; v.editorRemoved = true; CIV.delete(v.id);
      const k = this.vehicles.indexOf(v); if (k >= 0) this.vehicles.splice(k, 1);
      TR.stats.gone++;
    }
    void M;
  };
  /* Civilians are nobody's enemy. The battle has two sides, and a civilian car carries the plates of one of them (team 0:
     its arrays are two long), but whoever perceives (a man, a vehicle's crew) does not count a civilian among the enemy he
     has seen, so no side aims at one: a red carrier laid its gun on seven cars in two minutes of moderate traffic. Seen
     they still are (the road, a man's eyes); only not as the enemy. */
  const CIV = new Set        ();
  const perceiveBefore = P.perceive;
  if (perceiveBefore) P.perceive = function (           u     )      {
    const r = perceiveBefore.apply(this, arguments);
    const L = u && u.seen;
    if (CIV.size && L && L.length && !u.civilian) { let k = 0; for (let i = 0; i < L.length; i++) if (!CIV.has(L[i])) L[k++] = L[i]; L.length = k; }
    if (CIV.size && u && u.gunTarget != null && CIV.has(u.gunTarget)) u.gunTarget = null;
    return r;
  };
  /* the battle's vehicle orders are not for it, nor for any civilian */
  const ordersBefore = P.vehicleOrders;
  P.vehicleOrders = function (           v     )      { if (v && (v.traffic || v.civilian)) return; return ordersBefore ? ordersBefore.apply(this, arguments) : undefined; };
  /* its driver drives it along its lane at the speed the law gives (chassisDrive: his pedals and his wheel) */
  const driveBefore = P.driveVehicle;
  P.driveVehicle = function (           v     , dt        )      {
    const c = v && v.traffic;
    if (c && !v.handDriven && this.chassisBody && this.chassisBody(v) && this.chassisDrive) {
      v._driven = true;
      if (c.crashed || c.lost) { this.driverPedals(v, { speed: 0, stop: true, park: true }, dt); return; }
      if (!c.path.length) routeOf(this, c);
      this.chassisDrive(v, c.path, { top: c.top, lead: true, lane: true, own: true }, dt);
      return;
    }
    return driveBefore ? driveBefore.call(this, v, dt) : undefined;
  };
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'traffic',
    reads: ['vehicles', 'vehicles.pose'], writes: ['vehicles', 'vehicles.controls'],
    phase: 'end', after: ['chassis'],
    when: (sim     ) => TR.on && !!sim.motorway && stateOf(sim) !== null,
    run(sim     , dt        ) { sim.trafficStep(dt); },
  });
  /* ---- the lamps (The ride 7.86) -------------------------------------------------------------------------------------- */
  /* (Town lights 7.332) WHO DRIVES ON HIS LAMPS: one rule for every machine of the battle, not the stream's cars only.
     Under `below` lux of the sky's own light a civilian's machine with someone in it does (lighting-up time; a crashed
     one too: its hazards are the look's); a patrol car does while it is driven (parked at a scene it stands on its
     lightbar, police-cars.ts). An army's machine does not: in a battle its drivers keep light discipline (convoy
     markers and night sights, which are not lamps to see by), so the armour and the lorries of both sides drive
     dark. A wreck's lamps are out. */
  function lampsOn(v     )          {
    if (v.destroyed || v.hp <= 0) return false;
    if (v.civilian) return !!((v.crew && v.crew.length) || (v.occupants && v.occupants.length));
    if (v.police && typeof v.police === 'object') return !v.police.parked && !!(v.occupants && v.occupants.length);
    return false;
  }
  /* (Borrowed light 7.425) one who drives on his lamps has put them out, not to be seen */
  function hides(sim     , v     )          {
    const C = v.police;
    if (C && typeof C === 'object') return !!(C.dark && C.scene && Math.hypot(C.scene.x - v.x, C.scene.y - v.y) < C.kill);
    if (v.suppression > 0.1) v.lampTill = sim.time + TR.lamps.hide;
    return v.lampTill > sim.time;
  }
  /* one whose army drives dark lights them to get away, once he is found (and for a while after: he does not flick them) */
  function flees(sim     , v     )          {
    if (v.evac !== 'going') return false;
    if ((v.suppression > 0.1 || v.seen && v.seen.length) && !tubeOf(sim, v)) v.lampTill = sim.time + TR.lamps.hide / 3;
    return v.lampTill > sim.time;
  }
  /* what he has beside his eyes: a fighting vehicle's driver has an image tube in his block, a soldier his own goggles, a driver
     who is no man of the battle's what his side gives most of its men (EST); null for bare eyes */
  function tubeOf(sim     , v     )                {
    const c = sim.vehicleClass ? sim.vehicleClass(v) : null; if (c && c.night) return 'gen3';
    const d = sim.vehicleDriver ? sim.vehicleDriver(v) : null, u = d && d.unitId != null && sim.unitById ? sim.unitById(d.unitId) : null;
    if (u) return sim.gogglesOn && sim.gogglesOn(u) ? u.tubeKind || 'gen3' : null;
    if (v.civilian || v.police || !sim.factionOf) return null;
    const K = sim.factionOf(v.team).kit; return K && K.nvg >= 0.5 ? K.tube || 'gen3' : null;
  }
  /* his stop lamps answer the pedal */
  function wired(sim     , v     )          {
    if (v.lamps) return true;
    const C = v.police; if (C && typeof C === 'object') return !C.dark;
    const c = sim.vehicleClass ? sim.vehicleClass(v) : null; return !!(v.civilian || c && (c.civilCar || c.bike));
  }
  function lampsStep(sim     , T      )       {
    const L = TR.lamps, lit = L && L.on && sim.ambientLux ? sim.ambientLux() : Infinity, dark = lit < L.below;
    const list = sim._lamps || (sim._lamps = []), rear = sim._rears || (sim._rears = []);
    list.length = 0; rear.length = 0; sim._darkWay = lit < L.road;
    for (const v of sim.vehicles || []) {
      const whole = v.hp > 0 && !v.destroyed;
      /* (By their own light 7.422) the player aboard says for himself (lamp-mounts.ts) */
      v.lamps = v.lampSet ? !!v.lampSet.head && whole : dark && (lampsOn(v) ? !hides(sim, v) : whole && flees(sim, v));
      if (v.lamps) list.push(v);
      if (v.hitchedTo) continue;
      const t = v.trailer && v.trailer.hitchedTo === v ? v.trailer : v;
      if (t !== v) v.rear = 0;
      /* the stop lamps are the foot's: parked on the handbrake (driver.ts) his foot is off it, though the driver's sums hold it */
      const down = !!v.ctl && v.ctl.brake > L.pedal && !v.ctl.handbrake && whole && wired(sim, v);
      /* and a filament takes a tenth of a second to be seen lit or out, so the driver's sums hunting to and fro at a held speed light nothing */
      if (down === (t.rear === 2)) v.pedalAt = sim.time;
      t.rear = (sim.time - v.pedalAt < L.warm ? t.rear === 2 : down) ? 2 : v.lamps ? 1 : 0;
      if (t.rear && (dark || v.lamps)) rear.push(t);
    }
  }
  /* where its tail is, and the way it looks: back along the way it came, down as its nose comes up. A motorcycle has one of the pair */
  function rearOf(v     )      {
    const a = v.angle || 0, half = (v.w || 4) / 2;
    return { x: v.x - DM.cos(a) * half, y: v.y - DM.sin(a) * half, z: TR.lamps.zRear, a: a + Math.PI, e: -(v.pitch || 0), k: v._ch && v._ch.bike ? 0.5 : 1 };
  }
  /* HOW FAR HE SEES HIS WAY with his lamps out (m), asked at the end of what he saw last: as far as a man standing in the road shows
     there (eyesight.ts) by the light that falls there, whoever's it is: the sky's, a searchlight's off the cloud, a street lamp's,
     the tail lamps' ahead */
  const WAY = { x: 0, y: 0 };
  P.seesWay = function (           v     , x        , y        )         {
    const EY = root.CinderEyesight, k = tubeOf(this, v); WAY.x = x; WAY.y = y;
    const E = this.showLux ? this.showLux(WAY, this.luxAt(WAY)) : this.luxAt(WAY);
    return EY.both(k ? EY.tubeReach(E, k) : EY.reach(E));
  };
  if (Array.isArray(S.battleShape)) for (const k of ['_rears', '_darkWay']) if (!S.battleShape.includes(k)) S.battleShape.push(k);
  /* where there is no stream to do it (trafficStep), the same rule on its own */
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'vehicle lamps',
    reads: ['vehicles', 'light'], writes: ['vehicles'],
    phase: 'end', after: ['chassis'],
    when: (sim     ) => TR.on && !(sim.motorway && stateOf(sim) !== null) && !!(sim.vehicles && sim.vehicles.length),
    run(sim     ) { lampsStep(sim); },
  });
  const DEG = 180 / Math.PI;
  /* where the flood's edge stands h degrees to the right of the beam's line (degrees over the level), its hull's nose up by
     tp and its right side by tr (rad), and how much higher the hot spot's stands there */
  const edgeOf = (h        , tp        , tr        )         => -DM.atan(TR.lamps.dip) * DEG + (tp * DM.cos(h / DEG) + tr * DM.sin(h / DEG)) * DEG;
  const climb = (h        )         => Math.max(0, Math.min(TR.lamps.step, h * TR.lamps.kink));
  /* how much of a light d degrees under its edge is past it: none over it, all of it under it, `edge` degrees soft */
  function under(d        )         { const s = 0.5 + d / (2 * TR.lamps.edge); return s <= 0 ? 0 : s >= 1 ? 1 : s * s * (3 - 2 * s); }
  /* what a dipped pair of I0 candela, heading (ca, sa), sends along a unit vector (candela), by TR.lamps */
  function beamCd(I0        , ca        , sa        , ux        , uy        , uz        , tp = 0, tr = 0)         {
    const L = TR.lamps, f = ux * ca + uy * sa;
    if (f < 1e-6) return 0;
    const h = DM.atan2(uy * ca - ux * sa, f) * DEG, q = h * h;
    const d = edgeOf(h, tp, tr) - DM.atan2(uz, Math.sqrt(ux * ux + uy * uy)) * DEG, dh = d + climb(h), s = under(d), sh = under(dh);
    let I = 0;
    if (sh < 1) I += L.stray * DM.exp((dh < 0 ? dh : 0) / L.strayFall - q / (L.strayWide * L.strayWide)) * (1 - sh);
    if (sh > 0) I += L.share * DM.exp((dh > 0 ? -dh : 0) / L.fall - q / (L.wide * L.wide)) * sh;
    if (s > 0) I += (1 - L.share) * DM.exp((d > 0 ? -d : 0) / L.sink - q / (L.flood * L.flood)) * s;
    return I0 * I;
  }
  /* how it rises over its run on the bearing (dx, dy) where it is brightest: a quarter of a degree under the edge */
  function beamRise(ca        , sa        , dx        , dy        , tp        , tr        )         {
    const h = DM.atan2(dy * ca - dx * sa, dx * ca + dy * sa) * DEG;
    return DM.tan((edgeOf(h, tp, tr) + (Math.abs(h) < 2 * TR.lamps.wide ? climb(h) : 0) - 0.25) / DEG);
  }
  /* a lit machine's pair as one lamp: at its nose, so high over the road, its hot spot's candela, its heading, its hull's tilt */
  function lampOf(v     )      {
    const L = TR.lamps, a = v.angle || 0, ca = DM.cos(a), sa = DM.sin(a), half = (v.w || 4) / 2, bike = !!(v._ch && v._ch.bike);
    return { x: v.x + ca * half, y: v.y + sa * half, z: bike ? L.zBike : L.z, I: bike ? L.bike : L.car, ca, sa, tp: v.pitch || 0, tr: v.roll || 0 };
  }
  /* the light of the lamps at p: each lamp at its machine's nose, along its heading, by the beam's law at the road's
     level there (Town lights 7.332: flat, the cut-off and all; before, the cone alone, as far as `reach`) */
  function lampLux(sim     , p     )         {
    const L = TR.lamps, R2 = L.reach * L.reach;
    let E = 0;
    for (const v of sim._lamps) {
      const a = v.angle || 0, ca = DM.cos(a), sa = DM.sin(a), half = (v.w || 4) / 2;
      const dx = p.x - (v.x + ca * half), dy = p.y - (v.y + sa * half), d2 = dx * dx + dy * dy;
      if (d2 > R2 || d2 < 0.04) continue;
      if (dx * ca + dy * sa <= 0) continue;
      const bike = !!(v._ch && v._ch.bike), I0 = bike ? L.bike : L.car;
      const z = bike ? L.zBike : L.z, r = Math.sqrt(d2 + z * z); E += beamCd(I0, ca, sa, dx / r, dy / r, -z / r) / (d2 + 1);
    }
    return E;
  }
  const luxBefore = P.luxAt;
  if (luxBefore) P.luxAt = function (           p     )         {
    const E = luxBefore.apply(this, arguments);
    /* (By their own light 7.422) with every other lamp in beams.ts, where a wall stops it */
    return this._lamps && this._lamps.length && !(S.beamModel && S.beamModel.on) ? E + lampLux(this, p) : E;
  };
  const localBefore = P.hasLocalLight;
  if (localBefore) P.hasLocalLight = function (         )          { return localBefore.apply(this, arguments) || !!(this._lamps && this._lamps.length) || !!(this._rears && this._rears.length); };
  /* (The race 7.91) a loop's stream laid now, not at the first step (race.ts lays its grid into it, and clears the grid's room) */
  const layLoop = (sim     )      => { const T = stateOf(sim); if (T && !T.laid) loopLay(sim, T); return T; };
  S.traffic = { model: TR, idm, laneOff, at, project, stateOf, adopt, lampLux, lampsOn, lampOf, lampsStep, rearOf, beamCd, beamRise, steady, along, wrapQ, gone, layLoop };
})(typeof globalThis !== 'undefined' ? globalThis : this);

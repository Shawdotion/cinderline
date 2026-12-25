/* GENERATED from src/driver.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The driver (the chassis, piece 5) — one controller for every driver of a ground vehicle, the battle's and the player's.

   A vehicle on the chassis is a body on its wheels or tracks (chassis.ts), and the only things a driver can touch are
   its pedals and its wheel: v.ctl = { throttle, brake, steer, dir, handbrake }. Everything a driver wants (a speed, a
   bend, to stop, to turn on the spot) has to be got out of those, through an engine that answers late, a gearbox that
   chooses its own gear, tyres that slip and a hull that rolls. This file is how: two layers, the one under the other.

     THE PEDALS     A speed along the nose, signed. The pedal is worked out from the acceleration the speed's error
                    asks for (a PI: a second to close most of an error, the integral for what the guess misses), plus
                    what holds the vehicle back here (its own rolling losses and the ground's, the grade under it, the
                    air), plus the deceleration a plan has asked for. Pushing: the throttle as that force's share of what
                    the engine can give at this speed (its torque through the converter and first gear at a crawl, its
                    power above). Holding back: the brake pedal as the deceleration's share of what the brakes give at a
                    full pedal if the tyres held (the brakes give 0.39 g at a pedal of 0.3 on the patrol car), never more
                    than the grip he dares less what the bend is using of it (the friction ellipse); without anti-lock
                    brakes a wheel he feels lock gets the pedal eased (cadence braking). Reverse is only engaged near a
                    stand, so a driver who wants to go the other way stops first. An automatic in gear creeps at idle:
                    standing still is a foot on the brake, and parked is the handbrake.
     THE WHEEL      Wheeled: the bend wanted, through the vehicle's own geometry, delta = atan(L kappa) (L from the
                    steered axle to the turning centre's line, b.xr), as a share of the lock. Every vehicle here
                    understeers (2.3 to 3.3 degrees a g): the driver does not know that figure, he feels the yaw the
                    car makes against the turn he asked for and winds on more (a gain on the yaw rate's error and a
                    slower integral of it). He puts on no more lock than the grip can use at his speed (past the front
                    tyres' peak the car only pushes wider), and catches a slide by steering into it once the body's slip
                    passes 3 degrees. Tracked: the steering unit makes a yaw rate (chassis.ts steerTracks: 0.6 rad/s at
                    a stand, falling as 3.5 / v with speed), so the wheel is the rate wanted over that, and an integral
                    makes up for the tracks' slip; a tracked vehicle stopped with a big turn to make pivots in neutral,
                    revving the engine for the steering unit's pump, its rate brought down to stop on the heading.
     WHAT HE KNOWS  The body's speed and yaw (the seat and the speedometer), the grip under his wheels (W.g: he feels
                    the ground), the route the battle gave him. Not the forces. He acts on what he saw a reaction time
                    ago, carried forward by what he knows of how the vehicle goes; the yaw and the slide he feels a tenth
                    of a second late whoever he is (the balance organs are quick; skill is knowing what to do with it).
     HIS SKILL      The vehicle's own Driver (its crew record, crew.js stationCrew): racing's figure where a race has
                    set one (crew.driving), else his training (people.js: 0.3 to 0.9 with his months of service) as a
                    share from untrained (0) to elite (1). Each figure below is a + (b - a) skill (EST): his reaction,
                    how much of the grip he dares in a bend and on the brakes, how abruptly his feet and hands move, how
                    far his line strays (two slow waves along the way he has driven, their phases a hash of his name:
                    the same man drives the same line every time). Wounded, he is slower; frightened, slower again.
     THE ROUTE      The waypoints the battle planned (v.path: ways.js, vehicle-drive.js). Pure pursuit: steered for a
                    point along the route a look-ahead away (growing with speed), from the rear axle on wheels (the
                    turning centre's line) or the middle on tracks: kappa = 2 l_y / l^2. The point is never past one
                    whose straight line from the hull is not clear for its width (the battle's chordClear), so it
                    cuts no corner through a wall. The speed planned along it: in each bend no faster than the grip he
                    dares, v = sqrt(dare mu g / kappa) (and on tracks what the steering unit can turn), the bends'
                    curvature read across 2.5 m either side so the route's one-metre steps are not taken for bends;
                    braked for in time, v^2 + 2 a d, and to a stop at the route's end.

   Figures: the speed loop's gains, the pedal and hand rates and every skill band are EST, set by the probes in
   design-work/chassis/core. Deterministic: no dice (a driver's errors are hashes of his name), trigonometry through
   CinderDMath. S.chassisModel.on false: nothing here is called, and every vehicle moves as it did. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  /* (The evacuation 7.87) a rider's walk with his feet down for a bend he will not ride, or ground that pitches him
     (bikes.ts BK.paddle); Infinity for anything else */
  const paddle = ()      => { const B = S.bikeModel; return B && B.on && B.paddle ? B.paddle : null; };
  const paddleBend = (car     , k        )         => { const Q = paddle(); return Q && car.bike && k > Q.lock * car.kmax ? Q.v : Infinity; };
  const paddleRough = (car     , c        )         => { const Q = paddle(); return Q && car.bike && c > Q.rough ? Q.v : Infinity; };
  const DM = root.CinderDMath;
  const sqrt = Math.sqrt, abs = Math.abs;
  const clamp = (x        , a        , b        ) => (x < a ? a : x > b ? b : x);
  const DEG = Math.PI / 180, G = 9.81;
  const TIP = { roll: 0.8 };
  /* (the hill round) a slick surface, by the grip he judges under him: packed snow 0.24, ice less; wet gravel 0.55 and
     wet asphalt are not (EST) */
  const SLICK = 0.35;
  const wrap = (a        ) => DM.atan2(DM.sin(a), DM.cos(a));

  const DRV      = {
    /* the driver's own switch, for probes; the model's is S.chassisModel.on */
    on: true,
    /* the speed loop: acceleration (m/s^2) for each m/s of error, and the integral's rate (per s) and its bound (m/s^2);
       the breakaway push's most (iHeld, m/s^2); and the integral's rate on the push he lacks while well short of his
       speed (kLag, per s, EST: a second to feel it and press on) */
    kp: 1.0, ki: 0.35, iMax: 1.5, iHeld: 5, kLag: 1,
    /* Where the pedal bites: with the engine held at its idle by its governor (in gear at a crawl, the converter loading
       it) the throttle at which it leaves its idle (EST from core/thrmap.cjs: below 0.18 the Mule only creeps); with the
       engine turned above its idle by the wheels, where the travel has met its own friction and pumping (thRun, EST 0.08:
       an engine's motoring loss is a tenth or so of its torque). Before, the idle's edge was taken at every speed:
       backing at 2.5 m/s a patrol car's engine is turned well above its idle, 0.18 already gave it 0.6 m/s^2, and it
       held its speed by going between that and nothing. */
    th0: 0.18, thRun: 0.08,
    /* the foot's least, eased for spinning wheels while he means to move (a share of the travel past where the pedal
       bites): at a crawl 0.18 + 0.82 x 0.05 = 0.22, so that eased right back he still pushes past the creep */
    footMin: 0.05,
    /* Breaking away on firm ground: held at a stand past half a second, he puts his foot down (awayFoot, of the travel a
       second, EST: the pedal to the floor in half a second) whatever the drive's slip says, until the hull is moving off
       (awayTo, m/s). Soft ground is where the soil's own drag is a tenth of the weight or more (softRr; crossSquare's and
       trackPush's own test): there a spinning drive digs in, and he keeps easing. Not by how far it has sunk: a 62 t
       Basilisk stands 17 cm down in its own ruts on urban loam, its soil's drag nothing (the ground already pressed). */
    awayFoot: 2, awayTo: 0.6, softRr: 0.08,
    /* the integral coming up to the speed: eased off as it comes, down to this share of what it was (EST: what holding a
       speed takes of what was given to gain it; the Basilisk holds 3 m/s on 0.43 m/s^2 of the 1.3 it had, a Mule 2.2 m/s
       on none of its 0.45) */
    iKeep: 0.3,
    /* the yaw and the slide are felt this late (s) */
    feel: 0.1,
    /* pedals held at a stand (of full), the handbrake after so long stood (s) */
    hold: 0.45, park: 1.5,
    /* a pivot: the engine revved for the steering unit's pump, the rate's slowing (rad/s^2) to stop on the heading */
    pivotThrottle: 0.55, pivotDecel: 0.5,
    /* the ground ahead read into the speed plan (groundAhead: hollows, humps, walls that need momentum), and squaring up
       to a wall met at an angle (crossSquare) */
    ground: true, square: true,
    /* (Bogged 7.353) the route's first point, however far it lies, steered for at the look-ahead on the line to it (the
       aim, route below); false: steered for where it lies, as before */
    aimFirst: true,
    /* a wall taken at carry x the speed of a fall from its depth, if that is under carryMax (m/s); a wheeled hull squares
       up to within squareTo (rad) of square */
    carry: 1.15, carryMax: 7, squareTo: 8 * DEG,
    /* (The race 7.91) a hump or a hollow whose middle stands no further than this off the line between the readings either
       side of it (m) is one his tyres and springs swallow, not one to slow for (EST: a tyre's own give and a little of its
       spring's travel) */
    humpTol: 0.02,
    /* (The ride 7.86) a rider in a marked lane: how quickly he comes back to his line (rad/s), how damped (of critical),
       the stretch of the lane ahead whose bend he leans for (s from where he is: his lean takes some half a second to
       come), at least so long (m), its chords' half length (m) */
    /* (Two wheels round 7.374) wn 0.6 (was 0.4): his spring as quick as his lean lets it be (wt over his lean's time,
       bikeLane), which for every rider whose lean comes in more than half a second is under 0.6. At 0.4 an elite rider's
       spring was softer than his lean allows, and on a circuit his line kept less than a metre from the grass at the
       apex while his spring let him stray 2 m from it (bikerace/probes/fall.cjs). */
    bikeLane: { wn: 0.6, zeta: 1.0, ff: [0.2, 1.2], least: 20, chord: 6, any: true, wt: 0.3, ti: 8, kfLean: 0.05, kfMost: 0.3, kfSteady: 0.3 },
    /* (Borrowed light 7.425) driving dark: s to notice a thing in the road that he is not looking for (Green 2000: 1.25 for a common
       one), and the walk he keeps up when he can see nothing (m/s, EST) */
    notice: 1.25, creep: 1.5,
    /* untrained (0) to elite (1): each figure a + (b - a) skill (EST) */
    band: {
      react: [0.42, 0.15],      // s, how old what he acts on is
      ant: [0.4, 0.85],         // how much of that age he carries forward from what he knows of the vehicle
      dare: [0.45, 0.8],        // the share of the grip across he uses in a bend
      dareBrake: [0.3, 0.6],    // ...and of the grip along on the brakes, planning a stop (a real stop for a hull is harder)
      foot: [6, 3],             // pedal travel a second: the untrained stab, the elite squeeze
      hand: [2.4, 1.6],         // the wheel's travel a second (of the lock): the untrained snatch it
      wobble: [0.9, 0.12],      // m, how far his line strays
      look0: [3.2, 2.8],        // m, look-ahead at a crawl
      look1: [0.75, 0.55],      // s, and with speed
      yawK: [0.05, 0.1],        // rad of steer for each rad/s of yaw short of the bend he asked for
      yawI: [0.08, 0.25],       // its integral's rate (per s)
      slipK: [0.3, 0.9],        // rad of countersteer for each rad of body slip past 3 degrees
      spin: [0.3, 0.12],        // the driven wheels' slip at which he feels them go (of the grip he takes it to be)
    },
    stats: { pedals: 0, routes: 0 },
  };
  S.driverModel = DRV;
  const band = (k        , s        ) => { const r = DRV.band[k]; return r[0] + (r[1] - r[0]) * clamp(s, 0, 1); };

  /* FNV-1a, for a driver's own line (as racing.ts's) */
  function hash(text        )         {
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
    return h >>> 0;
  }
  const unit = (text        ) => (hash(text) / 4294967296) * 2 - 1;

  /* ---- who is driving ---------------------------------------------------------------------------------------------- */

  /* The vehicle's driver and his skill, 0 untrained to 1 elite. */
  function driverOf(sim     , v     )      {
    const crew = sim.vehicleDriver ? sim.vehicleDriver(v) : null;
    let s = 0.5;
    if (crew && typeof crew.driving === 'number') s = clamp(crew.driving, 0, 1);
    else if (crew && typeof crew.training === 'number') s = clamp((crew.training - 0.3) / 0.6, 0, 1);
    const wounded = !!(crew && crew.condition === 'Wounded'), stress = crew && typeof crew.stress === 'number' ? clamp(crew.stress, 0, 1) : 0;
    return { crew, s, name: crew && crew.name ? String(crew.name) : 'driver ' + String(v.id), wounded, stress };
  }

  /* ---- the vehicle as its driver knows it ---------------------------------------------------------------------- */

  /* Worked out once a body: its geometry, its brakes, what its engine can give. */
  function carOf(b     )      {
    if (b._drvCar) return b._drvCar;
    /* (articulated) what he draws, a trailer on his fifth wheel (chassis.ts hitchTrailer, b.towing): its weight is his to
       stop and to move (m below is the whole), its brakes come on with his (bf), its nose presses his driven wheels
       (dshare), and its own centre over its own track is a tipping limit of its own (tip) */
    const tw = b.towing || null, mT = tw ? tw.m : 0;
    /* (Heave) and what rides in its bed as things (stow.ts: a load pressing on the bed, not in the body's mass) is his to
       stop and to move as much as the lorry itself: he knows what he is carrying */
    const tracked = !!b.tracks, E = b.eng, E0 = E ? E.P : null, m = b.m + mT + (b.rideKg || 0);
    let L = 3, lock = 0.5, xr = 0, r = 0.45, bf = 0, rr = 0.015, Cs = 12, mu = 0.85, lat = 1, half = 1;
    if (tracked) {
      const T0 = b.tracks[0];
      r = T0.r; rr = T0.rr; mu = T0.mu; lat = T0.lat; half = T0.half;
      for (const Tk of b.tracks) bf += Tk.brake / Tk.r;
    } else if (b.wheels && b.wheels.length) {
      let ref      = null;
      for (const W of b.wheels) if (W.steer && (!ref || W.x > ref.x)) ref = W;
      if (ref) { L = Math.max(0.5, ref.x - b.xr); lock = ref.steer; Cs = ref.Cs; }
      xr = b.xr; r = b.wheels[0].r; rr = b.wheels[0].rr; mu = b.wheels[0].mu;
      for (const W of b.wheels) bf += W.brake / W.r;
      if (tw && tw.wheels) for (const W of tw.wheels) bf += W.brake / W.r;
    }
    /* the most push at a crawl: the most torque through the converter's stall ratio and first gear; above, its power */
    const Ftq = E0 ? E0.T * E0.tr * E0.gears[0] * E0.final * E0.eff / r : 0.5 * m * G;
    const Pw = E0 ? E0.P * E0.eff : 15 * m;
    /* the share of the weight on the driven wheels (a tracked vehicle: all of it) */
    let dshare = 1;
    if (!tracked && E && E.driven && E.driven.length) { let nd = 0, nt = 0; b.wheels.forEach((W     , i        ) => { nt += W.N0; if (E.driven.indexOf(i) >= 0) nd += W.N0; }); dshare = nt > 0 ? nd / nt : 1; }
    /* (articulated) the trailer's nose on the fifth wheel, ahead of the bogie, is weight on his driven wheels: the
       tractor's own share of its support driven, now of its weight and that nose's, over the whole he moves (the nose's
       share of the trailer by its centre between its axles and its kingpin, standing level) */
    if (tw && tw.wheels && tw.kingX != null) {
      let xa = 0; for (const W of tw.wheels) xa += W.x; xa /= tw.wheels.length;
      const kp = mT * Math.max(0, Math.min(1, (tw.cgx - xa) / (tw.kingX - xa)));
      dshare = dshare * (b.m + kp) / m;
    }
    /* an automatic's creep with his foot off: the engine at idle through the converter at its stall ratio, in first and
       in reverse, as a push at a stand (m/s^2) and the speed at which the turbine catches the engine and it is spent
       (the Mule: 1.1 m/s^2 and 2.0 m/s forward, 0.9 and 2.3 in reverse) */
    const creep = [0, 1, 0, 1];
    if (E0 && E && E.K > 0 && E.wIdle > 0) {
      const x = E.wIdle / E.K, Tt = E0.tr * x * x;
      [E0.gears[0] * E0.final, E0.rev * E0.final].forEach((g        , k        ) => { creep[2 * k] = Tt * g * E0.eff / r / m; creep[2 * k + 1] = E.wIdle * r / g; });
    }
    /* what the ground ahead is read against: the half track (the wheels' or tracks' centres), the wheelbase (the track's
       length on the ground), the belly's clearance (its lowest hull point) */
    /* (and the step he mounts at a crawl, pushing: a wheel about its hub, nine tenths of its radius; a track its road
       wheels' hubs, its inclined run not yet modelled; chassis-3, requests/core.md: a Mule's wheel mounts 0.45 m, a
       lorry's 0.4 m at full throttle, a Basilisk stops at 0.5 m) */
    let halfT = half, wb = 3, clear = 0.4, xF = 1.5, stepT = 0.9 * r;
    if (b.wheels && b.wheels.length) {
      let x0 = Infinity, x1 = -Infinity, y1 = 0;
      if (tracked) stepT = 0;
      for (const W of b.wheels) {
        /* (a track's sprocket and idler, its ends standing high) */
        if (W.axle === -1 && W.N0 > 0 && W.k > 0 && W.travel < 0.1) continue;
        if (tracked && W.r > stepT) stepT = W.r;
        x0 = Math.min(x0, W.x); x1 = Math.max(x1, W.x); y1 = Math.max(y1, abs(W.y));
      }
      if (x1 > x0) { wb = x1 - x0; xF = x1; }
      if (y1 > 0) halfT = y1;
    }
    /* the nose: the hull's lowest front point, how far it stands past the front wheels and how high (what meets the far
       wall of a ditch his front wheels have dropped into) */
    let noseO = 0.8, noseZ = clear;
    if (b.pts && b.pts.length) {
      let z = Infinity; for (const p of b.pts) if (!p.turret && p.bz < z) z = p.bz;
      if (z > 0.05 && z < 2) clear = z;
      let xn = -Infinity, zn = clear; for (const p of b.pts) if (!p.turret && p.bz < clear + 0.3 && p.bx > xn) { xn = p.bx; zn = p.bz; }
      if (xn > -Infinity) { noseO = Math.max(0.2, xn - xF); noseZ = zn; }
    }
    /* A tracked hull steered by a controlled differential (the 1944 classes, chassis.ts steer 'diff') does not turn on
       the spot: it turns moving, on Rmin with the lever hard over, and needs a three-point turn where there is no room,
       as a wheeled one does. The rest have hydrostatic steering and pivot. */
    const diff = tracked && !!E0 && E0.steer === 'diff', Rmin = diff ? E0.Rmin || 9 : 0;
    /* his brakes take a moment to bite: a heavy wheeled vehicle's air brakes half a second, the rest's hydraulics a
       sixth (chassis.ts linePressure's figures) */
    const tb = !tracked && m >= 9000 ? 0.5 : 0.15;
    /* the most it can do on a made road: its governor in top gear, or what its power holds against its rolling losses and
       the air, whichever is less (the run at a wall may want more than the pace it was given, never more than this) */
    let vMax = 8;
    if (E0 && E && E.wMax > 0) {
      const vg = E.wMax * r / (E0.gears[E0.gears.length - 1] * E0.final), CdA = b.CdA || 4;
      let lo = 0, hi = vg;
      for (let it = 0; it < 24; it++) { const mid = 0.5 * (lo + hi); if (Pw > (rr * m * G + 0.6 * CdA * mid * mid) * mid) lo = mid; else hi = mid; }
      vMax = Math.max(2, lo);
    }
    /* (Built to carry, the proving ground) what keeps it on its wheels: a bend's pull across its centre of mass, cgz up,
       turns it about its outer wheels, halfT out, at a_y = g halfT / cgz (the static stability factor, in g); the body's
       own centre (chassis.ts, from the lorry's parts and load where it has a sheet) */
    /* (the bike) a single-track vehicle does not tip over its wheels: it leans, as far as its grip lets it */
    let tip = b.bike ? 10 : halfT / Math.max(0.3, b.cgz || 1);
    if (tw && tw.wheels && tw.wheels.length) {
      let y1 = 0; for (const W of tw.wheels) y1 = Math.max(y1, abs(W.y));
      tip = Math.min(tip, y1 / Math.max(0.3, tw.cgz || 1));
    }
    /* (Two wheels round 7.374) the share more than the bend's own lean (tan(phi) = u^2 k / g) his machine needs, from its
       own make: a leaned tyre stands on its crown's side, rc sin(phi) in from under the rim, so the line from where it
       touches to the centre of mass, cgz up, leans less than the machine, tan(phi') = (h - rc) sin(phi) / (rc + (h - rc)
       cos(phi)), and the bend is ridden on phi'. At 30 degrees a sportbike's (h 0.62, rc 0.07) is 26.7, a share of 0.15;
       a trail bike's (0.74, 0.06) 0.10; much the same at 45. What a rider knows of it is what his lane law learns
       (bikeLane kf), and he starts from it as far as he knows his machine (his skill). */
    let crown = 0, rcH = 0;
    if (b.bike && b.wheels && b.wheels.length) {
      let rc = 0; for (const W of b.wheels) rc += W.rc || 0; rc /= b.wheels.length;
      const h = Math.max(rc + 0.1, b.cgz || 0.6), ph = 30 * DEG, s0 = DM.sin(ph), c0 = DM.cos(ph);
      crown = DM.tan(ph) / ((h - rc) * s0 / (rc + (h - rc) * c0)) - 1;
      /* (and the other way about: the frame's lean for a line leaned phi', phi = phi' + asin(rc sin(phi') / (h - rc))) */
      rcH = rc / (h - rc);
    }
    return (b._drvCar = { bike: !!b.bike, crown, rcH, tip, tracked, pivots: tracked && !diff, diff, Rmin, m, L, lock, kmax: diff ? 1 / Rmin : DM.tan(lock) / L, xr, r, bf: Math.max(1, bf / m), rr, Cs, mu, lat, half, Ftq, Pw, abs: !!b.abs, CdA: b.CdA || 4, dshare, creep, tr: E0 ? E0.tr : 2, halfT, wb, clear, tb, noseO, noseZ, stepT, vMax, lockable: !!(E0 && E0.difflock) });
  }
  /* The creep's push at speed u (>= 0) the way it is going (sig), as the converter gives it: the stall ratio falling to 1
     at 0.85 of the engine's speed, and to nothing as the two meet. */
  function creepAt(car     , sig        , u        )         {
    const k = sig < 0 ? 2 : 0, SR = Math.max(0, u) / car.creep[k + 1];
    if (SR >= 1) return 0;
    const f = SR <= 0.85 ? (car.tr - (car.tr - 1) * SR / 0.85) / car.tr : (1 - SR) / 0.15 / car.tr;
    return car.creep[k] * f;
  }
  /* The grip under it now (of its weight, along and across) and the ground's own rolling resistance: what he feels. */
  const GR = { mu: 1, lat: 1, rr: 0 };
  function gripOf(b     , car     )            {
    let mu = 0, rr = 0, n = 0;
    const firm = (S.chassisModel && S.chassisModel.api && S.chassisModel.api.FIRM) ? S.chassisModel.api.FIRM.tmu : 0.8;
    for (const W of b.wheels || []) {
      if (!W.g) continue;
      if (car.tracked) { if (W.steer || W.axle !== -1) continue; mu += car.mu * W.g.tmu / firm; }
      else mu += W.mu * W.g.mu;
      rr += W.g.rr || 0; n++;
    }
    GR.mu = n ? mu / n : car.mu; GR.rr = n ? rr / n : 0;
    GR.lat = car.tracked ? car.lat * GR.mu : GR.mu;
    return GR;
  }
  /* The sideways acceleration he dares (m/s^2): his share of what the grip leaves across once the drive has had its share
     of it to push through the ground's own resistance (on the thaw's deep mud a fifth of the weight, most of a tyre's
     grip there: a bend taken at the grip's whole sideways share is a car ploughing straight on; the friction ellipse). */
  function latLeft(car     , gr           , dare        )         {
    const along = (car.rr + gr.rr) * G, latG = gr.lat * G;
    return dare * sqrt(Math.max(0.04 * latG * latG, latG * latG - along * along));
  }
  /* The acceleration the engine can give at speed u (m/s^2), with what the armour has left of it. */
  function driveMax(b     , car     , u        )         {
    const pow = b.pow == null ? 1 : b.pow;
    return Math.max(0.05, Math.min(car.Ftq, car.Pw / Math.max(abs(u), 1)) / car.m * pow);
  }
  /* Where the pedal bites (of its travel), as he knows it from his speed and the gear he is in: the idle's edge while
     the gearbox's side of the converter turns slower than the engine's idle (at a crawl the engine is held at its idle
     and only creeps), falling to the engine's own losses once the wheels turn it faster (between 0.9 and 1.2 times the
     idle, blended). Read from the road speed, not the engine's note, which the pedal itself moves. */
  function biteOf(b     , car     , u        )         {
    const E = b.eng, P = E && E.P;
    if (!P || !(E.wIdle > 0)) return DRV.th0;
    const g = E.gear >= 1 ? P.gears[E.gear - 1] : E.gear < 0 ? P.rev : P.gears[0];
    const x = clamp((g * P.final * abs(u) / car.r / E.wIdle - 0.9) / 0.3, 0, 1);
    return DRV.th0 + (DRV.thRun - DRV.th0) * x;
  }

  /* ---- his memory: what he saw, and when -------------------------------------------------------------------------- */

  const HN = 32, HW = 8;   // x, y, heading, forward speed, speed to the right, yaw rate, forward acceleration, time
  function stateOf(sim     , v     , b     )      {
    let d = v._dv;
    const who = driverOf(sim, v);
    const key = who.name + '|' + who.s + '|' + who.wounded + '|' + Math.round(who.stress * 10);
    if (!d || d.b !== b) d = v._dv = { b, key: '', hist: new Float64Array(HN * HW), hn: 0, I: 0, H: 0, yI: 0, kf: 0, kfT: -1, thr: 0, brk: 0, steer: 0, foot: 1, odo: 0, stood: 0, lastT: -1, lk: 1 };
    if (d.key !== key) {
      const s = who.s, slow = (who.wounded ? 1.3 : 1) + 0.6 * who.stress;
      d.key = key; d.s = s; d.name = who.name;
      d.react = band('react', s) * slow; d.ant = band('ant', s); d.dare = band('dare', s); d.dareBrake = band('dareBrake', s);
      d.foot0 = band('foot', s); d.hand = band('hand', s); d.wobble = band('wobble', s); d.look0 = band('look0', s); d.look1 = band('look1', s);
      d.yawK = band('yawK', s); d.yawI = band('yawI', s); d.slipK = band('slipK', s); d.spinAt = band('spin', s);
      d.ph = [unit(who.name + ':line1') * Math.PI, unit(who.name + ':line2') * Math.PI];
    }
    return d;
  }
  /* What he sees this step goes into his memory; what he acts on comes out of it a reaction time later, carried forward. */
  function look(sim     , v     , b     , d     , dt        )      {
    const R = b.R, now = sim.time;
    const u = b.vx * R[0] + b.vy * R[3] + b.vz * R[6], w = b.vx * R[1] + b.vy * R[4] + b.vz * R[7];
    const h = d.hist;
    if (now !== d.lastT) {
      const o = (d.hn % HN) * HW, p = ((d.hn + HN - 1) % HN) * HW;
      const acc = d.hn ? (u - h[p + 3]) / Math.max(1e-3, now - h[p + 7]) : 0;
      h[o] = v.x; h[o + 1] = v.y; h[o + 2] = v.angle || 0; h[o + 3] = u; h[o + 4] = w; h[o + 5] = b.wz; h[o + 6] = acc; h[o + 7] = now;
      if (d.hn) d.odo += abs(u) * Math.max(0, now - h[p + 7]);
      d.hn++; d.lastT = now; d.dt = dt;
    }
    const at = (back        ) => ((d.hn - 1 - clamp(Math.round(back / Math.max(dt, 1e-3)), 0, Math.min(HN - 1, d.hn - 1))) % HN + HN) % HN * HW;
    const o = at(d.react), tau = d.react * d.ant;
    const a0 = h[o + 2], u0 = h[o + 3], w0 = h[o + 4];
    const ca = DM.cos(a0), sa = DM.sin(a0);
    d.aP = a0 + h[o + 5] * tau;
    d.uP = u0 + clamp(h[o + 6], -12, 12) * tau;
    d.xP = h[o] + (u0 * ca - w0 * sa) * tau; d.yP = h[o + 1] + (u0 * sa + w0 * ca) * tau;
    const f = at(DRV.feel);
    /* the slide: the rear axle's way against the nose (at the centre a car turning slowly on full lock 'slips' 15 degrees
       by its geometry alone, the rear axle not at all; a tracked vehicle's middle) */
    const xr = b._drvCar ? b._drvCar.xr : 0;
    d.uF = h[f + 3]; d.rF = h[f + 5]; d.betaF = abs(h[f + 3]) > 2 ? DM.atan2(h[f + 4] + h[f + 5] * xr, abs(h[f + 3])) : 0;
    /* the push he feels in his back: the speed gained over the third of a second before that (one step's difference
       jumps with every bump) */
    const g = at(DRV.feel + 0.33);
    d.aF = (h[f + 3] - h[g + 3]) / Math.max(1e-3, h[f + 7] - h[g + 7]);
    d.u = u; d.w = w;
    return d;
  }

  /* ---- the pedals and the wheel --------------------------------------------------------------------------------- */

  function ctlOf(v     )      { return v.ctl || (v.ctl = { throttle: 0, brake: 0, steer: 0, dir: 1, handbrake: false }); }
  /* a pedal or the wheel moved towards where he wants it, no faster than his foot or hand moves */
  const toward = (x        , want        , rate        , dt        ) => x + clamp(want - x, -rate * dt, rate * dt);

  /* want: { speed (m/s along the nose, signed), kappa (the bend, 1/m, + right, per metre along the nose), yaw (rad/s,
     instead of a bend), pivot (tracked: on the spot), stop, park, acc (a planned acceleration, m/s^2, along the way
     wanted), urgent (a stop for something in the way: all the brakes he has) } */
  /* (Two wheels round 7.374) A bike's front tyre as its rider feels it through the bars: of the grip it bears now (its
     load and the ground's), the share its braking takes (x) and its bend (y). A braked bike stands on its front: the
     brake throws the weight forward (a trail bike braking at 0.55 g carries 81 per cent of it there) and the front does
     nearly all of the stopping, so the front reaches its grip long before the bike as a whole seems to (at 0.55 g of
     braking and 0.45 g across, 0.79 of the grip for the bike, 0.94 for its front). */
  const FU = { x: 0, y: 0 };
  function frontFeel(b     )            {
    let x = 0, y = 0, n = 0;
    for (const W of b.wheels || []) {
      if (!(W.x > 0) || !(W.N > 0)) continue;
      const lim = Math.max(1, (W.mu || 1) * (W.g ? W.g.mu : 1) * W.N);
      x += abs(W.fx || 0) / lim; y += abs(W.fy || 0) / lim; n++;
    }
    FU.x = n ? x / n : 0; FU.y = n ? y / n : 0;
    return FU;
  }
  function pedals(sim     , v     , b     , want     , dt        )       {
    const d = look(sim, v, b, stateOf(sim, v, b), dt), car = carOf(b), gr = gripOf(b, car), C = ctlOf(v);
    DRV.stats.pedals++;
    const u = d.uP, uNow = d.u;
    C.wake = false;
    /* (his foot eased this step for the spin he feels: below; vehicle-drive.ts trackPush reads it) */
    d.spinning = false;
    /* ---- the wheel ---- */
    let steer = 0;
    if (want.pivot) {
      /* on the spot, in neutral: the rate wanted over what the steering unit gives at a stand, and its integral for
         the tracks' slip */
      /* (the integral leaks, and is let go of as the heading comes up: wound up on a slow start it carried the hull past
         its heading and back, a tank swinging to and fro on the spot) */
      const yw = want.yaw || 0, er = yw - d.rF;
      if (!d.piv) d.yI = 0;
      d.yI = abs(yw) < 0.08 ? d.yI * (1 - Math.min(1, 4 * dt)) : clamp(d.yI * (1 - Math.min(1, dt)) + 0.8 * er * dt, -0.3, 0.3);
      steer = yw / 0.6 + d.yI + 0.4 * er;
    } else if (car.tracked) {
      /* (a controlled differential's turn with the lever hard over is the speed over its radius: nothing at a stand) */
      const yw = want.yaw != null ? want.yaw : u * (want.kappa || 0), au = Math.max(abs(u), 0.1);
      const gain = car.diff ? Math.max(0.02, Math.min(au / car.Rmin, 3.5 / au)) : Math.min(0.6, 3.5 / au);
      const er = yw - d.rF;
      if (abs(u) > 0.3) d.yI = clamp(d.yI + 0.5 * er * dt, -0.5, 0.5); else d.yI *= 1 - Math.min(1, dt);
      /* (backing, a controlled differential's lever turns him the other way, as a wheel does; a hydrostatic unit's does not) */
      steer = (yw + d.yI + 0.3 * er) / gain * (car.diff && u < 0 ? -1 : 1);
    } else {
      const k = clamp(want.kappa || 0, -car.kmax, car.kmax);
      let delta = DM.atan(car.L * k);
      if (abs(u) > 1) {
        /* the yaw he feels against the bend he asked for, wound on (in reverse the wheel turns the car the other way) */
        const er = u * k - d.rF, sg = u > 0 ? 1 : -1;
        d.yI = clamp(d.yI + d.yawI * er * dt * sg, -0.12, 0.12);
        delta += sg * d.yawK * er + d.yI;
        /* no more lock than the grip can use at this speed: the bend the car can hold, and the front tyres' slip at their
           peak (atan(1.75 mu / C_s), as racing.ts); the untrained wind on further */
        const aPk = DM.atan(1.75 * gr.mu / car.Cs);
        const dMax = DM.atan(car.L * latLeft(car, gr, d.dare) / Math.max(1, u * u)) + aPk * (1 + 2 * (1 - d.s));
        delta = clamp(delta, -dMax, dMax);
        /* the slide caught: into it once the body slips past 3 degrees */
        if (u > 2 && abs(d.betaF) > 3 * DEG) delta += d.slipK * (d.betaF - (d.betaF > 0 ? 3 : -3) * DEG);
      } else d.yI *= 1 - Math.min(1, dt);
      steer = delta / car.lock;
      /* (the bike) a rider leans for the bend: tan(phi) = u^2 k / g, the lean his balance steers him to (bikes.ts); at a
         walk his feet are down and the wheel is steered as a car's */
      if (car.bike) {
        /* (his lean wanted moves at a rider's pace, not in jumps: some 70 degrees a second at most, EST) */
        /* (Two wheels round 7.374) and no further than he dares of the grip under him (his dare, or what the caller says
           he dares, want.dareLat), less what his brakes take of it as he goes (the friction circle), as the frame's lean:
           the line from his tyres to the centre of mass leans phi' = atan(a / g), and the frame past it on the tyres'
           crown, phi = phi' + asin(rc sin(phi') / (h - rc)). Asked for more he runs wide, as a rider does, and the bend's
           speed comes down (racing.ts); leaned past his grip he goes down. Before, he leaned as far as 63 degrees for
           any bend that asked it; a sportbike holds 0.95 g round a 60 m circle at 50 degrees and goes down past it, a trail
           bike 0.82 g at 43 (bikerace/probes/lean.cjs). The brakes' share is the front's own (frontFeel), against what he
           dares of the front on the brakes (want.dareBrake, or his dare across): the two dares make an ellipse, as a
           racer's plan does (racing.ts). */
        const dl = want.dareLat != null ? want.dareLat : d.dare, dB = want.dareBrake != null ? want.dareBrake : dl;
        const bq = clamp(frontFeel(b).x / Math.max(0.05, dB), 0, 0.95);
        const pe = DM.atan(dl * gr.mu * sqrt(1 - bq * bq)), sr = clamp((car.rcH || 0) * DM.sin(pe), -1, 1), lmax = Math.min(1.1, pe + DM.atan2(sr, sqrt(1 - sr * sr)));
        /* (Two wheels round 7.374) the lean for the speed he will have when it has come, as he reads the bend: his lean's
           time on (leanTime), at the pace he means to go at (want.acc: a racer's plan) or else the pace he feels in his
           back, never past the speed he is making for. Leaned for the speed he had, he ran wide all through a bend he was
           gathering speed in, his lean behind by its own lag on a want that rose 6 degrees a second: 4 m wide of his line
           at its end, at 130 km/h, and onto the grass in the sweepers. Leaned for his braking's pace kept up past where
           his plan eased it, he wanted 6 degrees less than the hairpin's apex asked, stood the bike up on a front braked
           to its grip, and washed it out. */
        const uN = abs(u), LA = leanTime(uN, d.s != null ? d.s : 0.5), tA = LA.late + LA.tl;
        const gain = clamp(want.acc != null ? want.acc : (d.aF || 0), -G, G) * tA, tgt = want.acc == null && want.speed != null ? abs(want.speed) : null;
        const uA = Math.max(0, uN + (tgt == null ? gain : clamp(gain, Math.min(0, tgt - uN), Math.max(0, tgt - uN))));
        const lw = clamp(DM.atan(uA * uA * Math.sign(u) * k / G), -lmax, lmax), l0 = C.lean != null ? C.lean : 0, mx = 1.2 * dt;
        C.lean = clamp(lw, l0 - mx, l0 + mx);
      }
    }
    d.piv = !!want.pivot;
    steer = clamp(steer, -1, 1);
    /* (a controlled differential's real circle, as he feels it with the lever hard over: its tracks slip, and on summer
       grass a Saker at a walk turns on some 17 m, not the 9.4 its lever gives on a hard floor; the turns he plans and his
       three-point turns read it, car.kmax) */
    if (car.diff && abs(d.steer) > 0.9 && abs(uNow) > 0.4 && abs(d.rF) > 0.005) {
      const R = clamp(abs(uNow / d.rF), car.Rmin, 4 * car.Rmin);
      car.Rfelt = car.Rfelt ? car.Rfelt + (R - car.Rfelt) * Math.min(1, dt / 2) : R;
      car.kmax = 1 / car.Rfelt;
    }
    d.steer = toward(d.steer, steer, car.tracked ? 2 * d.hand : d.hand, dt);
    C.steer = d.steer;
    /* ---- the pedals ---- */
    let thr = 0, brk = 0, dir = C.dir == null ? 1 : C.dir, hb = false;
    const sig = want.pivot || want.stop || want.park ? 0 : want.speed > 0.02 ? 1 : want.speed < -0.02 ? -1 : 0;
    const pitch = v.pitch || 0;
    /* what holds it back along the way it is moving (m/s^2): the tyres' or tracks' losses and the ground's, the air */
    const roll = (car.rr + gr.rr) * G, air = 0.6 * car.CdA * u * u / car.m;
    if (!want.pivot) d.pg = false;
    if (want.pivot) {
      d.I = 0; d.H = 0; d.away = 0;
      C.wake = true;
      /* In neutral the steering unit holds the tracks' difference and leaves their mean free: on a grade steeper than the
         tracks' own losses hold, the hull rolls down it as it turns (a Kestrel pivoting on 10 degrees went 7.3 m
         downhill in 30 s, a Basilisk on 15 ended 120 degrees off). Brakes do not hold it, the one track turning forward
         and the other back, each brake against its own. So on a grade he turns in the gear that pulls uphill along the
         nose, the throttle holding the hull where it is (its integral for what the guess misses), the steering unit
         turning the tracks against each other as before. Across the slope, or on the flat, in neutral, revved for the
         steering unit's pump. */
      const sp = DM.sin(pitch), pull = G * abs(sp);
      if (pull > roll + 0.15) {
        dir = sp > 0 ? 1 : -1;
        const up = dir * uNow, e = -up;
        if (!d.pg) d.pI = 0;
        d.pI = clamp((d.pI || 0) + 2 * e * dt, -1, 4);
        const need = pull - roll + 3 * e + d.pI, creep = creepAt(car, dir, Math.max(0, up));
        if (need > creep) thr = DRV.th0 + (1 - DRV.th0) * need / driveMax(b, car, 0);
        else brk = clamp((creep - need) / car.bf, 0, 0.3);
        d.pg = true;
      } else { dir = 0; thr = DRV.pivotThrottle; brk = 0; d.pg = false; }
    } else if (sig === 0 || sig * u < -0.4) {
      /* to a stand: braked as hard as he dares (all he has for something in the way), held once there (an automatic in
         gear creeps) */
      const mv = abs(uNow);
      /* (going the other way, he keeps the gear it is going in while he brakes, the gearbox taking the other only near a
         stand; but rolled back by the grade he keeps the gear that pulls against it: before, a Basilisk stalled on a 20
         degree grade put itself in reverse as it rolled back, and its idle pushed it on down) */
      const rolled = uNow * DM.sin(pitch) < 0 && abs(DM.sin(pitch)) > 0.03;
      if (sig !== 0 && mv > 0.4) dir = rolled ? sig : uNow > 0 ? 1 : -1;
      /* (and the grade's pull on top: a vehicle on a slope is held against it, or it rolls) */
      const hill = G * abs(DM.sin(pitch));
      /* (and an automatic in the gear it is moving in still pushes at its idle, the converter's creep: the brakes take
         that too. It is wheel against engine, and needs none of the tyres' grip, so on packed snow the stop is the grip's
         share plus the creep. Before, it was left out: a 3-tonner told to stop on grip 0.24 asked a pedal of 0.08, the creep
         nearly matched it, and it crawled 30 m and on without stopping; the escort's lorries rolled into each other,
         review-core-3/stopice.cjs) */
      const cr = dir !== 0 && dir * uNow > 0 ? creepAt(car, dir, mv) : 0;
      if (mv > 0.3) {
        const aw = (want.urgent ? (car.abs ? 1.2 : 0.95) : 0.8 * d.dareBrake) * gr.mu * G;
        brk = clamp((aw + hill + cr) / car.bf, 0.08, 1);
      } else brk = Math.min(1, Math.max(DRV.hold, (hill + cr + 0.5) / car.bf));
      if (mv < 0.1) { d.stood += dt; if (want.park && d.stood > DRV.park) hb = true; } else d.stood = 0;
      d.I = 0; d.H = 0; d.away = 0;
      if (sig !== 0 && mv < 0.4) dir = sig;
    } else {
      d.stood = 0;
      dir = sig;
      /* in the way it wants to go: its speed that way, what the plan wants, what the grade and the ground take */
      const uu = sig * u, vw = abs(want.speed), e = vw - uu;
      const grade = sig * G * DM.sin(pitch);
      /* an integral that pulls the wrong way once the error has turned is let go of quickly (a driver who has been
         pressing on does not keep pressing when he has to slow) */
      if (e * d.I < 0 && abs(e) > 0.15) d.I *= 1 - Math.min(1, 2 * dt);
      const a = (want.acc || 0) + DRV.kp * e;
      let need = a + roll + air + grade;
      const aMax = driveMax(b, car, uu);
      d.capped = false;
      /* no more push than the grip under the driven wheels or tracks carries, as he judges it before he has felt it (on
         the thaw's mud a third of the weight, most of it taken by the mud itself): asking for more only spins them */
      const tc = car.dshare * gr.mu * G;
      d.gripCap = need > tc;
      if (d.gripCap) need = tc;
      /* and the integral on top, outside that judgement: what his guess misses (the push is not linear in the pedal: at
         part throttle the engine revs lower and the converter gives less; the grip is more than he judged). While the
         judgement holds him back and he feels nothing spin, it goes on raising the pedal (before, it was held there: a
         Mule pulled away at 0.23 g on grass at 1.6 % slip against the tyres' 7.3 % peak; a Basilisk on a 20 degree grade
         asked for 3 m/s was held at 1.5 for 80 s); and what he gives to break out of a stand (H, below) */
      need += d.I + d.H;
      /* over the speed asked at a crawl, the idle's creep still pushing: his foot off and on the brake against it (before,
         the brakes waited for a quarter of a metre a second squared and the creep went unbraked: a Mule asked to back at
         1.72 m/s backed at 2.33) */
      const creep = creepAt(car, sig, uu), over = e < -0.05 && creep > 0.02;
      /* Held at a stand wanting to go (H, below, is what he gives it), and on firm ground: BREAKING AWAY. Past the half
         second an ordinary pull-away takes to show, his foot goes down to the floor and stays there until the hull is
         moving off, whatever the drive's slip: at a stand a track or a tyre turning ahead of the ground is what every
         push out of a hollow looks like, and easing for it was what held them there. Before, a 62 t Basilisk in a
         hollow (soak S6, econw/2) had its foot eased to 0.46-0.66 for its tracks running 0.2-0.4 m/s ahead of the hull,
         crept 0.3 m in 3 s, and was called stuck; held there with the throttle set by hand, 0.5 stands it, 0.66 takes it
         out 8 m in 6 s, full throttle 16 m (core-3/soakfix/thr.cjs). A Mule on its belly in a ditch the same (0.22-0.46
         eased, called stuck; at 0.5 out in 6 s, at full in 4). On soft ground a spinning drive digs itself in: he goes on
         easing (and trackPush rocks it out). */
      const held = e > 0.5 && abs(uNow) < 0.15;
      d.heldT = held ? (d.heldT || 0) + dt : 0;
      /* (the hill round) and not on a slick surface (grip under SLICK: packed snow, ice): there his foot to the floor only
         spins the wheels, the box goes up a gear on their speed, and the hull goes nowhere or back (a full bowser on the
         pass's packed snow, 7 per cent: slip 8-13 at full throttle, second gear, and then he was put into reverse;
         design-work/haul/stuckprobe.cjs). There he keeps easing his foot for the spin he feels, as on soft ground. */
      const soft = gr.rr > DRV.softRr || gr.mu < SLICK;
      if (held && d.heldT > 0.5 && !soft) d.away = sig;
      else if (d.away && (d.away !== sig || abs(uNow) > DRV.awayTo || e <= 0.5 || soft)) d.away = 0;
      if (need > 0 && !over) {
        /* where the pedal bites (biteOf: the idle's edge at a crawl, lower with the engine turning above its idle) */
        const th0 = biteOf(b, car, uu);
        thr = th0 + (1 - th0) * need / aMax;
        /* the driven wheels or tracks spinning: he feels it and eases his foot (the elite at less slip) */
        let spin = 0;
        /* (on tracks, the side carrying more of the weight: a track hanging over a hole spins free and says nothing of the
           ground; against the speed that side has in the turn, the outer track running faster by the yaw times the half
           gauge: before, a Basilisk turning 0.2 rad/s at 2.6 m/s up a 20 degree grade took its outer track for a spin,
           eased off and stalled) */
        if (car.tracked) {
          let best = -1;
          b.tracks.forEach((Tk     , k        ) => {
            let N = 0;
            for (const i of Tk.idx) N += b.wheels[i].N;
            if (N > best) { best = N; spin = (Tk.w * Tk.r - (uNow - (k ? 1 : -1) * b.wz * Tk.half)) * sig; }
          });
          spin /= Math.max(1, abs(uNow));
        }
        /* (on wheels, the most of any wheel that carries a quarter of its standing load or more: a wheel hanging nearly
           free spins and says nothing of the ground; before, a lorry with a wheel off a road's edge eased its foot for it) */
        else for (const W of b.wheels) if (W.on && W.N > 0.25 * W.N0 && W.slip * sig > spin) spin = W.slip * sig;
        d.spin = spin;
        /* (articulated) any driven wheel spinning while the hull hardly moves, a wheel in the air among them (he hears and
           sees it, whatever it carries): he holds the gear, and locks the differentials where he has locks */
        let any = 0;
        for (const W of b.wheels) if (W.slip * sig > any) any = W.slip * sig;
        if (any > 1 && abs(uNow) < 1.5) d.spunAt = sim.time;
        /* (Verges 7.147.8) nor on a run he has committed to on firm ground (want.run: out of a ditch he lies along,
           vehicle-drive.ts ditchOut): there the spin is the bank's, not a soft ground's that digs in, and easing for it
           was what left him at a crawl (backing out of a lane's ditch, his foot eased to 0.22 and he turned 1 degree in
           10 s; held at 0.5, he was on the road in 13) */
        const spinning = !d.away && !(want.run && !soft) && spin > d.spinAt * gr.mu + 0.05;
        d.spinning = spinning;
        /* (his foot eased back no further than a little past where the pedal bites: wanting to move, at a crawl he never
           sits on the idle's creep alone; before, its least was 0.15 of the travel, under the idle's edge, and a lorry with
           its wheels spinning stood on its creep) */
        d.foot = clamp(d.foot + (spinning ? -1.5 : d.away ? DRV.awayFoot : 0.8) * dt, DRV.footMin, 1);
        const fc = th0 + (1 - th0) * d.foot;
        if (thr > fc) { thr = fc; d.capped = true; } else if (thr >= 1) d.capped = true;
      } else {
        /* the brakes: by the deceleration needed, no harder than the grip he dares, less the share the bend he feels is
           using of it (the sideways acceleration in his seat, speed times yaw: the bend he asks for leads the car by his
           look-ahead and, run wide, asks more than the tyres give; capped by that, a racing driver over his speed into a
           corner had a pedal of 0.1 and went off. Felt, the brake goes on into the turn as the turn builds: trail
           braking). A caller who knows his brakes better says how much he means to ask of them (want.brakeA, m/s^2:
           racing.ts). */
        const ay = abs(uu * d.rF), q = ay / Math.max(0.5, gr.lat * G);
        const ell = q >= 1 ? 0.15 : Math.max(0.15, sqrt(1 - q * q));
        const capA = (want.brakeA != null ? want.brakeA : (want.urgent ? (car.abs ? 1.2 : 0.95) : d.dareBrake + 0.25) * gr.mu * G) * ell;
        brk = clamp((creep - need - (creep > 0.02 ? 0 : 0.25)) / car.bf, 0, Math.min(1, capA / car.bf));
        /* (Two wheels round 7.374) a rider brakes no harder than his front bears with its bend's share taken: the share
           its braking takes now, against the pedal that is taking it, scaled to what his dares leave beside the bend's
           share (the ellipse of his dare across, dl, and on the brakes, dB, as the lean's limit above: one tyre, one
           grip). Capped by the bike's grip as a whole, a trail bike's rider braked into the hairpin with his front at 0.8
           of its grip upright and 0.96 leaned, and it washed out under him; a sportbike's the same in the sweepers.
           (Easing it for the lean the bend ahead will want, before the front carries it, he could not slow, and came to
           the hairpin at 80 km/h.) A racer's dare on the brakes is his plan's (want.dareBrake): held to the battle's
           dare across, a trail bike's skilled rider braked at 0.43 g into the hairpin where his plan braked at 0.55, came
           to it 9 km/h over, ran 5 m wide upright on the brakes and fell leaning in for it at the end. */
        if (car.bike && (C.brake || 0) > 0.02) {
          const F = frontFeel(b), dl = want.dareLat != null ? want.dareLat : d.dare, dB = want.dareBrake != null ? want.dareBrake : dl;
          const qy = F.y / Math.max(0.05, dl);
          if (F.x > 0.02) brk = Math.min(brk, C.brake * dB * sqrt(Math.max(0, 1 - qy * qy)) / F.x);
        }
      }
      /* the integral, held while a pedal is at its stop: the throttle flat, or his foot eased for a spin he feels (no
         wind-up) */
      const sat = (need > 0 && d.capped && e > 0) || (need <= 0 && brk >= 0.99 && e < 0);
      /* Held at a stand by something it must climb or break out of (a crater's lip, a log, the start of a climb): past
         the half second an ordinary pull-away takes to show, he gives it more, quickly (H, up to iHeld), and once it is
         moving he lets that go again. Before, this was the integral itself, and it gathered in the first fraction of a
         second of every start and was still there at the speed. (held and heldT: above, with the breakaway.) */
      if (held && d.heldT > 0.5 && !sat) d.H = Math.min(DRV.iHeld, d.H + 2 * dt);
      else if (abs(uNow) > 0.3) d.H *= 1 - Math.min(1, 1.5 * dt);
      /* (its bound: while the grip he judged holds him back, as much as the engine has; otherwise the old bound, any
         excess let go of quickly as the speed comes up, so it does not carry him past it) */
      let top = d.gripCap && e > 0 ? Math.max(DRV.iMax, aMax) : Math.max(DRV.iMax, d.I - DRV.iMax * dt);
      /* (and it gathers only near the speed, or while the vehicle is not answering: gaining less than half the push he
         asks for, or not slowing as he asks; a car pulling away as asked does not need it, and what it gathered there
         carried it past the speed: a patrol car backing at 2.52 m/s overshot to 3.29) */
      const aS = sig * d.aF, lag = e > 0 ? aS < 0.5 * a : aS > 0.5 * a;
      /* Coming up to the speed, much of what he gathered while it would not answer is pedal given to gain speed, not what
         holding the speed takes: once he will be there within a second and a half at the rate it is gaining, he eases it
         off as the speed comes, in proportion, from what he held as that began down to a share of it (iKeep) at the speed. Before, all of
         it was still there at the speed: a tug capped at 2.2 m/s made 2.62, a patrol car backing at 2.52 made 3.03.
         Settled near the speed it gathers again, slowly, for what holding it does take. */
      const Ap = d.app;
      if (e > 0 && aS > 0.25 && e < 1.5 * aS) {
        if (!Ap || e > 1.2 * Ap.e) d.app = { e, I: d.I };
        else if (Ap.I > 0) top = Math.min(top, Ap.I * (DRV.iKeep + (1 - DRV.iKeep) * e / Ap.e));
      } else d.app = null;
      /* Well short of the speed and the vehicle not pulling as he asks, he presses on by what he feels it lacks (the push in
         his back against the push he wants, kLag a second, EST), as far as half what the engine has: the pedal's push is
         far from even in its travel (at part throttle the engine runs slower and the converter gives less), and the old
         rate, from the speed's error alone and no further than iMax, left a Mule asked for 5.2 m/s at 3.3 pulling 0.3 m/s^2
         on a quarter of its pedal, and coming to a ditch that wanted 5.3 at 3.5 (review-core-3 F8, F10). Coming up to the
         speed, the taper above takes it back off as before. */
      if (!sat && e > 0.5 && !d.app && !d.gripCap) {
        /* (held, not let go of, while he is still well short and not yet coming up to it) */
        const dI = aS < 0.8 * a ? DRV.kLag * (a - aS) * dt : 0;
        top = Math.max(top, Math.min(0.5 * aMax, Math.max(d.I, 0) + dI));
        d.I = clamp(d.I + dI, -DRV.iMax, top);
      } else if (!sat && (abs(e) < 1 || lag)) d.I = clamp(d.I + DRV.ki * e * dt, -DRV.iMax, top);
      if (d.I > top) d.I = top;
      C.wake = true;
    }
    thr = clamp(thr, 0, 1); brk = clamp(brk, 0, 1);
    /* no anti-lock: a wheel he feels lock gets the pedal eased (cadence braking), and pressed again once it turns */
    if (!car.abs && !car.tracked && brk > 0.05 && abs(uNow) > 1.5) {
      const sgn = uNow > 0 ? 1 : -1;
      let locked = false;
      /* (the hill round) a wheel carrying under a quarter of its standing load locks and says nothing of the ground, as it
         spins and says nothing (above): a wheel off a road's edge, or lifted by the body's pitch, locked at a fifth of the
         pedal and he eased the whole pedal to 0.3 for it, coming into a hairpin at 35 km/h for 20 (lowprobe.cjs) */
      for (const W of b.wheels) if (W.on && W.N > 0.25 * W.N0 && W.slip * sgn < -0.3) locked = true;
      d.lk = clamp(d.lk + (locked ? -3 : 1.5) * dt, 0.3, 1);
      brk *= d.lk;
    } else d.lk = 1;
    /* his feet move as fast as they move: the throttle off and the brake on are quicker than the other way */
    d.thr = toward(d.thr, thr, thr < d.thr ? 2.5 * d.foot0 : d.foot0, dt);
    d.brk = toward(d.brk, brk, brk < d.brk ? 3 * d.foot0 : d.foot0 * (want.urgent ? 2 : 1), dt);
    /* (the hill round) the other way, his foot comes off before the lever moves: the box takes reverse at once under
       1 m/s, and with his foot still at 0.98 from pushing forward a bowser on packed snow shot back down the grade at
       2.2 m/s (stuckprobe.cjs). From there the pedal comes up at his foot's own pace. */
    if (dir !== 0 && C.dir != null && C.dir !== 0 && dir !== C.dir) d.thr = 0;
    /* (articulated) the gear held and the locks in after a spin at a crawl, out again once he is moving (a driver takes the
       locks out above walking pace or so, 15 km/h at most: locked, an axle fights every bend) */
    const spun = d.spunAt != null && sim.time - d.spunAt < 6;
    C.low = spun && abs(uNow) < 3;
    C.difflock = !!car.lockable && spun && abs(uNow) < 4;
    C.throttle = d.thr; C.brake = d.brk; C.dir = dir; C.handbrake = hb;
  }

  /* ---- following a route ------------------------------------------------------------------------------------------- */

  /* Menger's curvature of three points (1/m, + to the right in the battle's frame: the heading growing). */
  function curv(ax        , ay        , bx        , by        , cx        , cy        )         {
    const cr = (bx - ax) * (cy - by) - (by - ay) * (cx - bx);
    const a = Math.hypot(bx - ax, by - ay), bb = Math.hypot(cx - bx, cy - by), c = Math.hypot(cx - ax, cy - ay);
    const den = a * bb * c;
    return den > 1e-9 ? 2 * cr / den : 0;
  }
  const XS = new Float64Array(160), YS = new Float64Array(160), DS = new Float64Array(160), KS = new Float64Array(160);
  /* (The ride 7.86) A rider in a marked lane steers for the lean the lane will want as he comes to it, and back to its line
     as a damped spring: his bend k = k_ahead - (wn^2 e + 2 zeta wn e') / u^2, e how far he is to the right of where he
     means to be on the lane's line (his own stray), e' how fast he moves across it, k_ahead the lane's own bend from
     ff[0] to ff[1] s on. Pure pursuit to a point two seconds on (80 m at 130 km/h) cut each bend by up to a metre and a
     half, and with the half second his lean takes to come it weaved him 0.6 to 1.0 m across his lane, leaning 4 to 5
     degrees each way (weave.cjs; a car on the same pursuit holds its lane within 0.1 m). Read on the route as route() has
     it (XS from where he will be): the lane's leg he is on (the first whose end he has not passed), its bends from the
     route's own points past it (KS[1] is read through where he is, and is not the lane's). */
  /* the route's point at distance s along it (from XS[0]) */
  function routeAt(n        , s        , out          )       {
    let i = 1;
    while (i < n - 1 && DS[i] < s) i++;
    const a = DS[i - 1], f = DS[i] > a ? clamp((s - a) / (DS[i] - a), 0, 1) : 0;
    out[0] = XS[i - 1] + (XS[i] - XS[i - 1]) * f; out[1] = YS[i - 1] + (YS[i] - YS[i - 1]) * f;
  }
  const RA = [0, 0], RB = [0, 0];
  /* (Two wheels round 7.374) How long a rider's lean takes to come where he wants it (s): how late he feels it (bikes.ts
     band.late) and his hands' tau after it (bikes.ts hands, untrained to elite; over vCap, tau u / vCap). */
  const LT = { late: 0, tl: 0 };
  function leanTime(u        , sk        )            {
    const BM = S.bikeModel, HB = BM && BM.hands, q = clamp(sk, 0, 1), lb = BM && BM.band && BM.band.late;
    LT.tl = HB ? (HB.tau[0] + (HB.tau[1] - HB.tau[0]) * q) * Math.max(1, u / HB.vCap) : 0;
    LT.late = lb ? lb[0] + (lb[1] - lb[0]) * q : 0;
    return LT;
  }
  function bikeLane(v     , b     , n        , u        , stray        , d     , dt        , now        , sk        , fine         )         {
    const B = DRV.bikeLane;
    let i = 1, tx = 1, ty = 0, rx = 0, ry = 0, L = 1;
    for (; i < n - 1; i++) {
      const dx = XS[i + 1] - XS[i], dy = YS[i + 1] - YS[i];
      L = Math.hypot(dx, dy) || 1; tx = dx / L; ty = dy / L; rx = v.x - XS[i]; ry = v.y - YS[i];
      if (rx * tx + ry * ty < L || i + 2 >= n) break;
    }
    /* to the right of it (+: the map's y is down, so the right of a way (tx, ty) is (-ty, tx)), and how fast he moves
       across it (his body's own way, not his heading: a bike yaws to and fro about its way as it is leaned) */
    /* (The race 7.91) read against the lane's line where he is, not against the leg's straight chord. The leg is often
       ahead of him (its start the route's first point past where he will be, up to a route step on: 8 m on the open
       road), and on a bend of k a chord x along from its start (x < 0 behind it) lies off the line through its ends by
       k x (x - L) / 2 and turned from it by k (x - L/2): read off the chord, a rider following his lane exactly seemed to
       drift across it at u k (x - L/2), and his spring held him a steady 2 zeta u k |x - L/2| / wn to the inside to
       answer it: 1.5 m at 108 km/h on the ring's 975 m bend, 2.4 m at 182, half a lane and more (race-lean.cjs). k the
       lane's own bend from the leg's start on (the turn of two chords of B.chord's double) */
    /* (Two wheels round 7.374) a lane drawn finely (fine: its points' spacing, m; a circuit's line every 2 m) is read on
       chords of its own grain, not a road's 8 m design points': read on 6 m chords and over 20 m at the least, a rider
       at 40 km/h leaned for a hairpin's apex 12 m ahead of him where his lean comes in 8, cut inside it onto the grass,
       and stood the bike up on a braked front. */
    const fn = fine && fine > 0 ? fine : 0, h = fn ? Math.max(2, 1.5 * fn) : B.chord, x = rx * tx + ry * ty, q0 = DS[i], q1 = Math.min(DS[n - 1], q0 + 4 * h);
    let kh = 0;
    if (q1 > q0 + 2 * h) {
      const qm = (q0 + q1) / 2;
      routeAt(n, q0, RA); routeAt(n, qm, RB);
      const a0 = DM.atan2(RB[1] - RA[1], RB[0] - RA[0]);
      routeAt(n, qm, RA); routeAt(n, q1, RB);
      const a1 = DM.atan2(RB[1] - RA[1], RB[0] - RA[0]);
      let da = a1 - a0; if (da > Math.PI) da -= 2 * Math.PI; else if (da < -Math.PI) da += 2 * Math.PI;
      kh = da / (qm - q0);
    }
    const e = -rx * ty + ry * tx - 0.5 * kh * x * (x - L) - stray, ed = -b.vx * ty + b.vy * tx - u * kh * (x - 0.5 * L);
    /* the lane's bend ahead: how far its chords turn between ff[0] and ff[1] s on, over that distance (a lane's line is a
       polyline of the road's design points, and the bend at its points comes and goes as they pass: read so, it put
       three degrees of lean to and fro into a rider on a straight road) */
    /* (Two wheels round 7.374) the stretch his lean will have come by: from as late as he feels it to that and twice his
       lean's time (the middle of it, his whole lag ahead: a lean that comes in tau after a want that ramps is that ramp
       tau behind), not a fixed 0.2 to 1.2 s for every rider: an elite rider's is much the same (0.08 to 1.18), an
       untrained one's runs to 1.9 s, his lean coming in 0.9 s and felt 0.14 late. */
    const LW = leanTime(u, sk), tl = LW.tl, f0 = tl > 0 ? LW.late : B.ff[0], f1 = tl > 0 ? LW.late + 2 * tl : B.ff[1];
    const sP = DS[i] + x, s0 = Math.max(sP + u * f0, DS[1] + h), s1 = Math.min(Math.max(sP + u * f1, s0 + (fn ? 4 * h : B.least)), DS[n - 1] - h);
    let kff = 0;
    if (s1 > s0 + h) {
      routeAt(n, s0 - h, RA); routeAt(n, s0 + h, RB);
      const a0 = DM.atan2(RB[1] - RA[1], RB[0] - RA[0]);
      routeAt(n, s1 - h, RA); routeAt(n, s1 + h, RB);
      const a1 = DM.atan2(RB[1] - RA[1], RB[0] - RA[0]);
      let da = a1 - a0; if (da > Math.PI) da -= 2 * Math.PI; else if (da < -Math.PI) da += 2 * Math.PI;
      kff = da / (s1 - s0);
    }
    /* (The race 7.91) his spring no quicker than his lean can follow: his lean comes in tau (bikes.ts, untrained to elite),
       and over vCap in tau u / vCap, his push held to vCap's while the front's spin stiffens with u; a spring of wn on a
       lean that comes in tau is damped as a spring should be while wn tau is under B.wt (with tau 1.9 s at 260 km/h, wn 0.4
       swung him 1.3 to 2.2 m across his lane and back, race-lean.cjs), so wn is B.wn or B.wt / tau, the less */
    const wn = tl > 0 ? Math.min(B.wn, B.wt / tl) : B.wn;
    /* (The race 7.91) and the share more of the bend's lean he has found his machine needs, kf. The lean the bend's pull
       asks, tan(phi) = u^2 k / g, is not all a bike needs: its tyres' round crown and its wheels' spin ask more the
       further it leans, a banked road less (on the ring's 975 m bend 0.3 degrees at 108 km/h and nearly 4 at 250), and
       the spring alone found it only by riding off his line until its pull gave it him (3.4 m wide at 250 km/h, into the
       central barrier). So what his spring is still adding to the bend's own, as a share of it, he takes into kf over
       B.ti s (a rider who finds himself running wide leans in more, and keeps the lean that held him), read only while
       the bend asks some lean (B.kfLean) and he is riding steadily along his line, not swinging across it (B.kfSteady,
       m/s: a lane change's slide or a weave is no bias of his machine's), and held to B.kfMost either way; a share, so
       that what he learnt at one speed is right at another, and nothing is learnt on a straight or carried along it. */
    /* (Two wheels round 7.374) begun again (a ride's start, a lane taken after a while off it) from what he knows of his
       machine: its crown's share (carOf) as far as his skill knows it. From nothing, the circuit's riders ran 2 to 4 m wide
       of their line through every long bend while the learner gathered a share at a hundredth a second, and went off the
       outside of the sweepers (bikerace/probes/fall.cjs) */
    if (!(now - d.kfT <= 1)) d.kf = clamp((carOf(b).crown || 0) * clamp(sk, 0, 1), -B.kfMost, B.kfMost);
    d.kfT = now;
    const pd = (wn * wn * e + 2 * B.zeta * wn * ed) / (u * u);
    if (Math.abs(kff) * u * u / G > B.kfLean && Math.abs(ed) < B.kfSteady) d.kf = clamp(d.kf - (pd / kff) * Math.min(1, dt / B.ti), -B.kfMost, B.kfMost);
    /* (what the law read, for the page and the probes) */
    const Lr = d.lane || (d.lane = { e: 0, ed: 0, kff: 0, pd: 0, wn: 0 });
    Lr.e = e; Lr.ed = ed; Lr.kff = kff; Lr.pd = pd; Lr.wn = wn;
    return kff * (1 + d.kf) - pd;
  }
  /* (Two wheels round 7.374) A rider on a line that is no route: a circuit's racing line (racing.ts), handed as its points
     (xs, ys, a closed loop of len of them) from `from` on, `count` of them, the first a little behind him. He rides it as
     he rides a lane (bikeLane): its own bend read ahead for his lean, back to it as a spring no quicker than his lean can
     follow, and where he means to be off it (his place across the road, a pass, his stray) is his stray. Under 3 m/s
     there is no lean to ride and the caller steers him as before (null). Pure pursuit asked a rider for the line's bend
     at once, a tenth of a second at a time: with his lean coming some 0.6 s behind it, an elite rider leaving the grid
     on the circuit swung -17, +25, -41 and +62 degrees and was down in 8 s (bikerace/probes/fall.cjs). */
  function rideLine(sim     , v     , b     , xs                   , ys                   , len        , from        , count        , stray        , dt        )                {
    const d = look(sim, v, b, stateOf(sim, v, b), dt), u = d.uP;
    if (!(u > 3) || !(len > 3)) return null;
    XS[0] = d.xP; YS[0] = d.yP; DS[0] = 0;
    let n = 1, s = 0;
    for (let k = 0; k < count && n < XS.length; k++) {
      const i = (((from + k) % len) + len) % len, l = Math.hypot(xs[i] - XS[n - 1], ys[i] - YS[n - 1]);
      if (l < 1e-6) continue;
      s += l; XS[n] = xs[i]; YS[n] = ys[i]; DS[n] = s; n++;
    }
    return n > 3 ? bikeLane(v, b, n, u, stray, d, dt, sim.time, d.s, (DS[n - 1] - DS[1]) / (n - 2)) : null;
  }
  /* The ground ahead, as a driver reads it over his bonnet: the battle's own heights (sim.heightAt) every 0.75 m along the
     route, and under his two wheel tracks where something is there to cross. One reading for every driver (the convoy's
     lorries read it through driverRoute too: it was reinforcements.js roughCap, whose figures these are).
       A HOLLOW OR A HUMP is taken no faster than sqrt(A / c): over a crest of curvature c (1/m) at speed v the body meets
       v^2 c downward, past g its wheels leave the ground; through a hollow as much upward, and the springs bottom and the
       crew are thrown about. c is the second difference of the heights 1.5 m either side (about a wheelbase, so what the
       springs swallow, a stone or a rut, is no hollow) over 1.5^2, and A his share of 0.6 g (0.27 g untrained to 0.48 g
       elite, EST); braked for in time, from where his front reaches it.
       A WALL HE CANNOT CRAWL OVER (the far side of a ditch his nose would dig into, a bank, a step): where the ground
       rises along the way steeper than his drive can climb from a stand (tan(theta_c) = his driven share of the grip less
       the rolling losses: a Mule on summer grass about 27 degrees; E, the height of it that the drive cannot give back,
       the sum of dh - tan(theta_c) dx, over 3 cm, a sharp rise read again finely and counted above the step he mounts at
       a crawl), or, on wheels, a hollow whose far wall his nose meets with his front wheels in its bottom (D its depth
       below the lower lip; a plain hill has no hollow, a valley's floor puts his nose up its far side), only momentum
       takes him over, and a driver who knows it does not crawl into it. He takes it at the speed of a fall from the
       height it asks, v = sqrt(2 g D) (his wheels must come back up what they fell), an eighth
       again for what the far wall's blow takes (carry 1.15, EST), and what the soil's own drag takes over the crossing,
       v^2 += 2 g rr (gap + wheelbase) (on the thaw's deep mud a fifth of the weight: a Mule that came to a 1 m ditch there
       at 4.7 m/s stuck in it, the old driver at 6.1 was through); through the ditch or onto the bank from where it
       begins (half a wheelbase either side) the hollow's own speed is raised to that: he lets it roll in, he does not
       brake to a crawl at its bottom. The chassis agrees (core-3/ditch.cjs, the old driver at fixed speeds): a Mule needs
       5 m/s for a ditch 1 m deep and 2.4 m across, 4 for 0.6 m (slower its nose digs into the far wall and it bounces
       back), a 3-tonner 3 for 1 m; the rule gives 5.1, 3.9 and 5.1. A hull whose tracks are longer on the ground than the
       gap by half again bridges it and needs none (a tank crosses a trench at a crawl). One that would need more than
       carryMax is no wall to rush but the route's business. The run at it may be faster than the pace he was given, up
       to what the vehicle can do (route()). Before (core/fix/ditch.cjs), a Mule that slowed for a 1 m ditch was stuck in
       it.
       SQUARE UP: a ditch or a step met at an angle drops one wheel of an axle before the other, and rolls the hull (a Mule
       put a rear wheel into a 1 m ditch at 2 m/s, 45 degrees off square, and was rolled to 37 degrees in sk360/2). Where
       the wall's foot is met by his two wheel tracks at places more than 12 degrees off square, and there is clear ground
       to do it, he crosses it square, a wheeled hull to within 8 degrees of square: turned off the route once onto a line
       at that heading, with a straight run-in to gather the speed, over, and back to the route where he can reach it
       (crossSquare, below), his way for the while (route()). (core-3/ditch.cjs, a Mule over 1 m at 45 degrees off square:
       crossed square to within 0, 8 and 15 degrees, stuck, through rolled 10.8, stuck; a 3-tonner the same.) A tracked
       hull turns onto its line on the spot. Only for a caller that asks (opts.square: vehicle-drive.js), whose other
       decisions know he has left his route's line.
       A FALL HE CANNOT TAKE (a blown bridge's gap, a terrace's face, the far bank of a cut, an anti-tank ditch too deep to
       carry): where the ground falls away along the way by more than his belly's clearance, steeper over a wheelbase
       than his approach angle (atan(noseZ / noseO), carOf: the front wheels at its foot and the rear ones a wheelbase
       back, his nose is into the ground: a Mule 27 degrees, a lorry 15, a Basilisk 21), and steeper than his drive can
       climb back by more than the step he mounts at a crawl (he would not come back out of it), and it is not the near
       side of a ditch he carries across or bridges (the walls, above): it is a stop. He comes to a stand with his front
       half a metre short of its lip (GH.cliff), and the caller asks for the route again (opts.cliff: vehicle-drive.js).
       Before (soak S3), a Mule given the road's line over the war's blown bridge 1 (17 m gone, 3.6 m deep) slowed only
       for its curvature, drove to the lip and put its nose over: 59 degrees, 8 g, stuck on the edge. */
  /* (afloat, the bed under his keel is no ground he meets: a swimmer reads it only where it rises above the floor of his
     hull, KEEL, which route() sets from the hull's own place while the water holds it up. Before, an LVT swimming in to an
     atoll read the reef's face, 5.4 m of it, as a wall, backed off for runs at it, asked for a way round and went along
     the reef, and never landed its men (test-shores-59: none of twelve out by 140 s); afloat, its tracks meet the reef's
     top 0.3 m above them, a step it climbs) */
  let KEEL = -Infinity;
  /* (The motorway) the ground as it is for him: a bridge's deck where he is up on it (decks.ts groundAtLevel), the road under
     it where he is down there; LEVEL is his body's height, set as his route is read (route) */
  let LEVEL = NaN;
  const ground = (sim     , x        , y        )         => sim.decks && LEVEL === LEVEL ? sim.groundAtLevel(x, y, LEVEL) : sim.heightAt(x, y);
  const hgt = (sim     , x        , y        )         => Math.max(ground(sim, x, y), KEEL);
  const GSTEP = 0.75, GK = 2, GN = 48, GSUB = 5;
  const GH = { v: Infinity, acc: 0, wall: null       , cliff: null       , m: 0, pad: false }, HC = new Float64Array(GN), HS = new Float64Array(GN), HX = new Float64Array(GN), HY = new Float64Array(GN), HTX = new Float64Array(GN), HTY = new Float64Array(GN), VC = new Float64Array(GN), OK = new Uint8Array(GN);
  function groundAhead(sim     , d     , car     , gr           , n        , far        , ab        , u        , front        , lift        , cliffStop         )            {
    GH.v = Infinity; GH.acc = 0; GH.wall = null; GH.cliff = null; GH.pad = false;
    OK.fill(0);
    let m = 0, i = 1;
    for (let s = 0; s <= far && m < GN; s += GSTEP) {
      while (i < n - 1 && DS[i] < s) i++;
      const l = Math.max(1e-6, DS[i] - DS[i - 1]), f = clamp((s - DS[i - 1]) / l, 0, 1);
      const x = XS[i - 1] + (XS[i] - XS[i - 1]) * f, y = YS[i - 1] + (YS[i] - YS[i - 1]) * f;
      HX[m] = x; HY[m] = y; HTX[m] = (XS[i] - XS[i - 1]) / l; HTY[m] = (YS[i] - YS[i - 1]) / l;
      HC[m] = hgt(sim, x, y); HS[m] = s; VC[m] = Infinity; m++;
    }
    GH.m = m;
    /* the hollows and humps (The race 7.91: not a crease his tyres and springs swallow, DRV.humpTol off the line between its
       neighbours: on a banked road the route's first leg, from where he is to his lane's line, crosses its fall, and where it
       met the lane the readings showed a 9 mm crease 4 m ahead; read as a hump of 142 m it held a sportbike to 90 km/h on a
       bend that allows 230) */
    const A = 0.6 * d.dare * G, h2 = (GK * GSTEP) * (GK * GSTEP);
    for (let j = GK; j + GK < m; j++) {
      const c = abs(HC[j - GK] - 2 * HC[j] + HC[j + GK]) / h2;
      if (c > 2e-3 && abs(HC[j] - 0.5 * (HC[j - GK] + HC[j + GK])) > DRV.humpTol) {
        VC[j] = Math.min(sqrt(A / c), paddleRough(car, c));
        /* (a rider at it, or about to be: he paddles till he is through, below) */
        if (VC[j] < Infinity && car.bike && paddleRough(car, c) < Infinity && HS[j] < car.wb + paddle().near) GH.pad = true;
      }
    }
    /* the walls: each rise along the way, and the height of it the drive cannot climb at a crawl */
    const tanC = Math.max(0.05, car.dshare * gr.mu - car.rr - gr.rr), wbS = Math.ceil(car.wb / 2 / GSTEP);
    /* (the ground s m along the reading; behind its start, back along its first leg: he may be in the hollow himself) */
    const hAt = (s        ) => {
      if (s < 0) return hgt(sim, HX[0] + HTX[0] * s, HY[0] + HTY[0] * s);
      const q = Math.min(m - 2, Math.floor(s / GSTEP));
      return q < 0 ? HC[0] : HC[q] + (HC[q + 1] - HC[q]) * clamp((s - HS[q]) / GSTEP, 0, 1);
    };
    /* (and read from the battle's heights there, on the reading's line, not between its samples) */
    const hLine = (s        ) => {
      if (s < 0) return hgt(sim, HX[0] + HTX[0] * s, HY[0] + HTY[0] * s);
      const q = Math.min(m - 2, Math.floor(s / GSTEP));
      if (q < 0) return HC[0];
      const f = (s - HS[q]) / GSTEP;
      return hgt(sim, HX[q] + (HX[q + 1] - HX[q]) * f, HY[q] + (HY[q + 1] - HY[q]) * f);
    };
    /* The height a sample's rise asks of momentum. A step narrower than a sample (a kerb, a bank's face, the far wall of a
       ditch) is lost between two readings 0.75 m apart: a 0.6 m step is a rise of 0.8 in 1 there, under what a 4x4's
       drive climbs, so it was no wall to the reading whatever its height (review-core-3 F6). So where a sample rises
       sharply (over 0.3 of his wheel's radius, and more than either neighbour by half again: not an even hill), it is
       read again every 0.15 m, and the height of it past what the drive climbs counts above the step he mounts at a crawl
       by pushing (carOf stepT: a wheel about its hub; a kerb under that is the breakaway's work, pedals' H). */
    const sub = GSTEP / GSUB, sharp = 0.3 * car.r;
    const over = (q        )         => {
      const dh = HC[q + 1] - HC[q];
      if (dh > sharp && (q === 0 || HC[q] - HC[q - 1] < 0.6 * dh || q + 2 >= m || HC[q + 2] - HC[q + 1] < 0.6 * dh)) {
        let e = 0, hp = HC[q];
        for (let p = 1; p <= GSUB; p++) {
          const h = p === GSUB ? HC[q + 1] : hgt(sim, HX[q] + (HX[q + 1] - HX[q]) * p / GSUB, HY[q] + (HY[q + 1] - HY[q]) * p / GSUB);
          e += Math.max(0, h - hp - tanC * sub); hp = h;
        }
        return Math.max(0, e - car.stepT);
      }
      return Math.max(0, dh - tanC * GSTEP);
    };
    for (let j = 0; j + 1 < m;) {
      if (!(HC[j + 1] > HC[j] + 1e-3)) { j++; continue; }
      let E = 0, k = j;
      while (k + 1 < m && HC[k + 1] > HC[k] + 1e-3) { E += over(k); k++; }
      /* The hollow before it, if there is one: back across its floor and down its near wall to its near lip (ground at
         least 5 cm above its bottom with level ground or a rise behind it). None (the rise begins from level ground or
         a slope): it begins where it rises. Read behind him when the reading starts in it. */
      /* (no further back than two wheelbases and two metres: a hollow wider than that is a valley he drives through) */
      let i0 = j;
      const iLim = Math.max(0, j - Math.ceil((2 * car.wb + 2) / GSTEP));
      while (i0 > iLim) { const dh = HC[i0 - 1] - HC[i0]; if (dh > 1e-3 || dh > -1e-3 && HC[i0] < HC[j] + 0.05) i0--; else break; }
      let near = HC[i0], back = 0;
      if (i0 === 0 && near < HC[j] + 0.05) { back = car.wb; near = Math.max(near, hAt(-car.wb), hAt(-car.wb - 1.5)); }
      const hollow = near > HC[j] + 0.05;
      if (!hollow) { i0 = j; back = 0; }
      /* A HOLLOW HIS NOSE MEETS (wheels): his front wheels at its bottom and his rear ones a wheelbase back, where his nose
         is (the hull's lowest front point, carOf) and the ground there; if the ground stands 10 cm (EST) into it, crawling
         in he would dig his nose into the far wall and stop: it wants the speed of a fall from its depth below the lower
         lip. Before, any rise taller than his belly's clearance anywhere in the 30 m read was such a wall, and a plain
         6 % slope met at an angle took a Mule 15 m off its route to square up to it (review-core-3/slope.cjs). A plain
         hill has no hollow, and a valley's gentle floor puts his nose up its far side, not into it. On tracks the front
         run of the track meets the far wall and climbs it if the drive can (E): no nose to dig in. */
      let D = 0;
      if (hollow && !car.tracked) {
        const depth = Math.min(near, HC[k]) - HC[j];
        /* (only a hollow deep enough to reach his nose at all: it drops by the depth over his wheelbase, the far wall rises
           at most the depth; the pose read from the battle's heights with his front wheels a quarter of a metre at a time
           across its floor, the 0.75 m samples being too coarse for where in a 2.4 m ditch his wheel lies) */
        if (depth > (car.noseZ + 0.1) / (1 + car.noseO / car.wb)) {
          for (let f = -2; f <= 2 && !D; f++) {
            const sf = HS[j] + 0.25 * f, zf = hLine(sf), zn = zf + (zf - hLine(sf - car.wb)) / car.wb * car.noseO + car.noseZ;
            if (hLine(sf + car.noseO) - zn > 0.1) D = depth;
          }
        }
      }
      if (E > 0.03 || D > 0) {
        /* (the height momentum must carry: the hollow's depth, or what the drive cannot give back of the rise) */
        const Dm = Math.max(D, E), gap = HS[k] - HS[i0] + back, bridged = car.tracked && car.wb > 1.5 * gap;
        const vn = sqrt(DRV.carry * DRV.carry * 2 * G * Dm + 2 * G * gr.rr * (gap + car.wb));
        if (!bridged && vn <= DRV.carryMax) {
          const vl = vn * lift;
          for (let q = Math.max(0, i0 - wbS); q <= Math.min(m - 1, k + wbS); q++) if (VC[q] < vl) VC[q] = vl;
          if (!GH.wall) GH.wall = { i0, j, k, s0: HS[i0], s1: HS[k], E, v: vn, D: Dm, hollow: D > 0 };
        }
        /* (a hollow he carries across or bridges: its near side is no fall to stop at, below) */
        if (bridged || vn <= DRV.carryMax) for (let q = i0; q <= k; q++) OK[q] = 1;
      }
      j = k;
    }
    /* The falls he cannot take (above): each run of falling ground, its depth, the most it falls over a wheelbase, and
       the height of it his drive could not climb back (as E for a rise, read the other way). */
    const tanA = car.noseZ / Math.max(0.2, car.noseO), wbN = Math.max(1, Math.round(car.wb / GSTEP));
    for (let j = 0; j + 1 < m && !GH.cliff;) {
      if (!(HC[j + 1] < HC[j] - 1e-3)) { j++; continue; }
      let k = j, Eb = 0, ok = OK[j];
      while (k + 1 < m && HC[k + 1] < HC[k] - 1e-3) { Eb += Math.max(0, HC[k] - HC[k + 1] - tanC * GSTEP); k++; if (OK[k]) ok = 1; }
      const F = HC[j] - HC[k];
      if (!ok && F > car.clear && Eb > car.stepT + 0.03) {
        let steep = 0;
        for (let q = j; q <= k; q++) steep = Math.max(steep, HC[q] - HC[Math.min(m - 1, q + wbN)]);
        if (steep > tanA * wbN * GSTEP) {
          GH.cliff = { s: HS[j], F, x: HX[j], y: HY[j], tx: HTX[j], ty: HTY[j] };
          /* (a stand with his front half a metre short of its lip, for a caller that will ask the way again) */
          if (cliffStop) VC[Math.min(m - 1, Math.floor(Math.max(0, HS[j] - 0.5) / GSTEP))] = 0;
        }
      }
      j = k;
    }
    for (let j = 0; j < m; j++) {
      const vc = VC[j];
      if (vc === Infinity) continue;
      const sd = Math.max(0, HS[j] - front), vl = sqrt(vc * vc + 2 * ab * sd);
      if (vl < GH.v) { GH.v = vl; GH.acc = vc < u ? (vc * vc - u * u) / (2 * Math.max(0.5, sd)) : 0; }
    }
    return GH;
  }
  /* Squaring up to the wall GH.wall found: where his two wheel tracks meet its foot (the first place along each where the
     ground has fallen or risen a third of its depth, or 0.1 m, from where the hollow begins), the ditch's line through
     those two points, its normal the way he should cross. A crossing planned (d.cross: the point before it, the point past
     it) or null. */
  function crossSquare(sim     , v     , d     , car     , gr           , path       , opts     )      {
    const W = GH.wall;
    if (!W || W.s0 - (v.w || 4.9) / 2 < 1) return null;
    const thr = Math.max(0.1, W.D / 3), h = car.halfT;
    const meet = (side        ) => {
      const i0 = Math.max(0, W.i0 - 2);
      const rx0 = -HTY[i0] * h * side, ry0 = HTX[i0] * h * side, h0 = hgt(sim, HX[i0] + rx0, HY[i0] + ry0);
      let was = 0;
      for (let q = i0 + 1; q <= W.k + 4 && q < GH.m; q++) {
        const rx = -HTY[q] * h * side, ry = HTX[q] * h * side, dh = abs(hgt(sim, HX[q] + rx, HY[q] + ry) - h0);
        /* (between the two samples where it passes, by proportion: at 0.75 m a step, 45 degrees read as 39 or 51) */
        if (dh > thr) return HS[q] - GSTEP * (dh - thr) / Math.max(1e-6, dh - was);
        was = dh;
      }
      return null;
    };
    const sR = meet(1), sL = meet(-1);
    if (sR == null || sL == null) return null;
    const phi = DM.atan2(sL - sR, 2 * h);
    if (abs(phi) < 12 * DEG || abs(phi) > 70 * DEG) return null;
    /* the middle of the crossing, the route's way there, and the way he crosses: the ditch's normal (t 2h + r (sL - sR),
       normalised), or for a wheeled hull as near it as within squareTo of it, turned from the route by phi less that (a
       full square up from 45 degrees off swings him a dozen metres out of his way); a tracked hull turns square on the
       spot */
    const ic = Math.min(GN - 1, Math.round((W.i0 + W.k) / 2)), tx = HTX[ic], ty = HTY[ic];
    const turn = car.tracked ? phi : (phi > 0 ? 1 : -1) * Math.max(0, abs(phi) - DRV.squareTo);
    const ct = DM.cos(turn), st = DM.sin(turn), nx = tx * ct - ty * st, ny = tx * st + ty * ct;
    const cx = HX[ic], cy = HY[ic], half = 0.5 * (W.s1 - W.s0) * DM.cos(phi);
    /* (on soft ground, the soil's own resistance a tenth of the weight or more, momentum comes first: on the thaw's mud
       the turn cost a Mule the speed and it stuck in the ditch at 1 m/s, where straight on had carried the old driver
       over) */
    if (!car.tracked && gr.rr > 0.08) return null;
    const hc = DM.cos(v.angle || 0), hs = DM.sin(v.angle || 0);
    let ax = 0, ay = 0, bx = 0, by = 0;
    if (car.tracked) {
      /* A tracked hull: to a point on the crossing's line before it (half its track's length and two metres), turned
         onto the line there on the spot, over to a point past it with its tail a metre and a half past the far lip. */
      const back = car.wb / 2 + 2, pastB = half + car.wb / 2 + 1.5;
      ax = cx - nx * (half + back); ay = cy - ny * (half + back); bx = cx + nx * pastB; by = cy + ny * pastB;
      if ((ax - v.x) * hc + (ay - v.y) * hs < 1) return null;
    } else {
      /* A wheeled hull: ONE TURN, NOT AN S. He leaves the route at a point V on it, turning on his full lock (radius
         Rt) onto a line at the crossing's heading, which meets the ditch a few metres along it from where the route does;
         a straight run-in after the turn, a wheelbase, two metres, his look-ahead at a crawl (to settle on the line) and
         what it takes to gather the speed that carries
         him over at a quarter of a g (EST, as the run at a wall) from what the grip lets him turn at; over it, to a
         point B with his rear wheels a metre and a half past its far lip; and back to the route beyond (route(): where
         he can reach it going on). Before, his line was the one through the route's own crossing, reached by an S from
         the route: out to a point beside the route before the ditch and back in, an 80 degree corner taken at a walk on
         the run-in, and a Mule came to a 1 m ditch at 3.5 m/s where it wanted 5.3 (review-core-3 F8); and the point B a
         length and a half past it left him 5 m beside the route with the route behind him: a three-point turn. Along the
         route the ditch is the route's (read as it is there); along his line it is read again from the battle's
         heights, and if it is not as deep there (it ends, or turns), he does not square up. */
      const Rt = 1 / car.kmax, cdt = Math.max(0.2, DM.cos(phi - turn)), cph = Math.max(0.2, DM.cos(phi)), halfN = half / cdt;
      const vT = Math.min(W.v, sqrt(latLeft(car, gr, d.dare) * Rt)), gather = Math.max(0, W.v * W.v - vT * vT) / (2 * 0.25 * G);
      const Dv = (car.wb + 2 + d.look0 + gather + Rt * DM.tan(abs(turn) / 2) + halfN) * cdt / cph;
      const sV = HS[ic] - Dv;
      if (sV < 0) return null;
      const q = Math.min(GH.m - 2, Math.floor(sV / GSTEP)), f = (sV - HS[q]) / GSTEP;
      ax = HX[q] + (HX[q + 1] - HX[q]) * f; ay = HY[q] + (HY[q + 1] - HY[q]) * f;
      const tC = Dv * cph / cdt, pastB = halfN + car.wb / 2 + 1.5;
      bx = ax + nx * (tC + pastB); by = ay + ny * (tC + pastB);
      /* (the ditch along his line: as deep there, to within a third) */
      let lo = Infinity, nearL = -Infinity, farL = -Infinity;
      for (let t = tC - halfN - 1; t <= tC + halfN + 1.01; t += 0.25) {
        const hh = hgt(sim, ax + nx * t, ay + ny * t);
        if (hh < lo) lo = hh;
        if (t < tC - halfN) nearL = Math.max(nearL, hh); else if (t > tC + halfN) farL = Math.max(farL, hh);
      }
      if (W.hollow ? Math.min(nearL, farL) - lo < 0.67 * W.D : farL - nearL < 0.67 * (HC[W.k] - HC[W.j])) return null;
      /* (V ahead of him, by the turn's own start: placed with no look at where he was, the point before it could lie
         beside or behind him, and coming round to it took a Mule round a full circle, review-core-3/slopetrace.cjs) */
      if ((ax - v.x) * hc + (ay - v.y) * hs < Rt * DM.tan(abs(turn) / 2) + 1) return null;
    }
    /* only with room to do it: clear from where he is to the point before it, and from there on past it */
    if (opts.clear && (!opts.clear({ x: v.x, y: v.y }, { x: ax, y: ay }) || !opts.clear({ x: ax, y: ay }, { x: bx, y: by }))) return null;
    if (sim.map && (bx < 3 || by < 3 || bx > sim.map.w - 3 || by > sim.map.h - 3 || ax < 3 || ay < 3 || ax > sim.map.w - 3 || ay > sim.map.h - 3)) return null;
    /* Where it rejoins the route: the first of its points past the ditch's far lip by half a length along the route, and
       on its far side (the ditch's own normal, nd). Before, every leading point behind B's line was dropped as he passed
       it, and a route running on along the ditch's far side lost all but its end (review-core-3/uroute.cjs: 70 points to
       1). Its end if none is. */
    const cp = DM.cos(phi), sp = DM.sin(phi), ndx = tx * cp - ty * sp, ndy = tx * sp + ty * cp;
    let join = path[path.length - 1], cum = Math.hypot(path[0].x - d.xP, path[0].y - d.yP);
    const sJoin = W.s1 + 0.5 * (v.w || 4.9);
    for (let i = 0; i < path.length; i++) {
      if (i) cum += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
      if (cum >= sJoin && (path[i].x - cx) * ndx + (path[i].y - cy) * ndy >= half + 0.5) { join = path[i]; break; }
    }
    /* and no other hull on the line he will drive: the hull look reads that line while he crosses (vehicle-drive.js), but
       one standing on it now is a reason not to leave the route for it (review-core-3/crosshull.cjs: a Mule squaring up ran
       into a Basilisk parked on its run-in at 3.5 m/s; the route's own look would have gone round it) */
    if (S.hullAhead && sim.hulls) {
      const L1 = Math.hypot(ax - v.x, ay - v.y) + Math.hypot(bx - ax, by - ay);
      if (S.hullAhead(sim, v, [{ x: ax, y: ay }, { x: bx, y: by }], false, L1, sim.hulls(), d.u)) { d.noCross = sim.time + 1; return null; }
    }
    return { ax, ay, bx, by, nx, ny, phase: 0, until: sim.time + 25, path, phi, v: W.v * (v._run && sim.time < v._run.until ? 1 + 0.25 * v._run.n : 1), join, cx, cy, ndx, ndy, half };
  }
  /* opts: { top (m/s), reverse, plan (the route's clearance radius), arrive (stop at the end: default true), aimMax
     (waypoints the aim may run to), clear (a function (a, b) -> the straight line from a to b is clear), cliff (stop short
     of a fall he cannot take: the caller will ask the way again), square (square up to a ditch met at an angle), run (a
     pace held through the turn, m/s: Verges 7.147.8) } */
  function route(sim     , v     , b     , path       , opts     , dt        )      {
    LEVEL = v.z != null && v.z === v.z ? v.z + 0.8 : NaN;
    const d = look(sim, v, b, stateOf(sim, v, b), dt), car = carOf(b), gr = gripOf(b, car);
    DRV.stats.routes++;
    const rev = !!opts.reverse, sg = rev ? -1 : 1, top = Math.max(0, opts.top || 0);
    const u = sg * d.uP;    // speed along the way it is going
    /* the route as he sees it: from where he will be, a reaction on */
    let n = 0, s = 0;
    XS[0] = d.xP; YS[0] = d.yP; DS[0] = 0; n = 1;
    /* (read far enough for the ground ahead too, 30 m: a ditch to be squared up to wants seeing 20 m and more before it,
       and the route read only as far as his stopping room showed it him 16 m off at 4.4 m/s, too late to turn for) */
    const ab = d.dareBrake * Math.min(gr.mu * G, car.bf), scan = Math.min(120, Math.max(DRV.ground ? 30 : 18, u * u / (2 * ab) + 10 + d.look0 + d.look1 * abs(u)));
    const put = (x        , y        ) => { const l = Math.hypot(x - XS[n - 1], y - YS[n - 1]); if (l < 1e-6 || n >= XS.length) return; s += l; XS[n] = x; YS[n] = y; DS[n] = s; n++; };
    /* squaring up to a ditch (crossSquare, below): his way is to the point before it, over it square to the point past
       it, and on along the route from beyond it; and once over, the route's points he left beside him are behind him */
    if (d.cross && (d.cross.path !== path || sim.time > d.cross.until || rev)) d.cross = null;
    let i0 = 0, iB = 0;
    const X = d.cross;
    if (X) {
      /* (at the point before it, or on his crossing's line past it: coming at it from the side he is past it along the
         crossing long before he is there) */
      const ex = v.x - X.ax, ey = v.y - X.ay;
      if (X.phase === 0 && (Math.hypot(ex, ey) < 2.5 || ex * X.nx + ey * X.ny > 0 && abs(ex * X.ny - ey * X.nx) < 1.5)) X.phase = 1;
      /* (the route's point where it rejoins: gone already if he has reached it) */
      let ij = path.indexOf(X.join);
      if ((v.x - X.bx) * X.nx + (v.y - X.by) * X.ny > -0.5) {
        d.cross = null;
        /* Once over, the route's points before where it rejoins are behind him, and only those; and he rejoins it where he
           can reach it going on: of its points from X.join on (40 m of it), on the ditch's far side, ahead of him, outside
           his turning circles (2 R sin of its bearing, and a metre) and with a clear line to it, the one that saves him
           most (its distance from him less the route's from X.join to it: on a straight route the first, where the route
           doubles back along the ditch's far side the point of it beside him, not its corner behind him and a U-turn there
           on the ditch's edge, review-core-3/uroute.cjs). None: X.join, and the three-point turn the ground leaves him. */
        if (ij >= 0) {
          const Rt = car.pivots ? 0 : 1 / car.kmax, hc = DM.cos(v.angle || 0), hs = DM.sin(v.angle || 0);
          let run = 0, best = Infinity, bi = ij;
          for (let i = ij; i < path.length && run < 40; i++) {
            if (i > ij) run += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
            const P = path[i], dx = P.x - v.x, dy = P.y - v.y, dd = Math.max(1e-6, Math.hypot(dx, dy)), sd = abs(-dx * hs + dy * hc) / dd;
            if (dx * hc + dy * hs > 0 && dd >= 2 * Rt * sd + 1 && dd - run < best - 0.5 && (P.x - X.cx) * X.ndx + (P.y - X.cy) * X.ndy >= X.half + 0.5 &&
              (!opts.clear || opts.clear({ x: v.x, y: v.y }, P))) { best = dd - run; bi = i; }
          }
          if (bi > 0) path.splice(0, bi);
        }
      } else {
        if (X.phase === 0) put(X.ax, X.ay);
        put(X.bx, X.by);
        iB = n - 1;
        i0 = ij > 0 ? ij : 0;
      }
    }
    let iLast = i0 - 1;
    for (let i = i0; i < path.length && n < XS.length; i++) {
      put(path[i].x, path[i].y); iLast = i;
      if (s > scan) break;
    }
    /* (the line he is driving while he crosses, for the hull look: vehicle-drive.js reads it instead of the route's) */
    let line               = null;
    if (iB) { line = []; for (let i = 1; i < n; i++) line.push({ x: XS[i], y: YS[i] }); }
    const whole = iLast >= path.length - 1 || s <= scan;   // the route's end is in what he has read
    /* the bends: each point's curvature across 2.5 m either side (the route's one-metre steps are not bends), read on
       the route's own points (where he is off it is the pursuit's business) */
    let j0 = 1, j1 = 1;
    KS[0] = 0;
    for (let i = 1; i < n; i++) {
      while (j0 < i - 1 && DS[i] - DS[j0 + 1] >= 2.5) j0++;
      if (j1 < i) j1 = i;
      while (j1 < n - 1 && DS[j1] - DS[i] < 2.5) j1++;
      KS[i] = j0 < i && j1 > i ? curv(XS[j0], YS[j0], XS[i], YS[i], XS[j1], YS[j1]) : 0;
    }
    /* ---- the ground ahead: hollows, humps and walls, and an oblique one squared up to ---- */
    /* (a run at a wall he could not carry across before, vehicle-drive.js: a quarter again each time, three times) */
    let G2      = null;
    const lift = v._run && sim.time < v._run.until ? 1 + 0.25 * v._run.n : 1;
    d.cliff = null;
    if (DRV.ground && sim.heightAt && n > 2) {
      KEEL = b && b.gnd && b.gnd.afloat ? (v.z || 0) : -Infinity;
      /* (far enough to see a ditch in time to turn square to it: a turning circle's arc and the line before it) */
      G2 = groundAhead(sim, d, car, gr, n, Math.min(30, DS[n - 1], Math.max(26, u * u / (2 * ab) + 12)), ab, u, (v.w || 4.9) / 2 + 0.5 * car.tb * abs(u), lift, !!opts.cliff && !rev);
      d.wall = G2.wall ? { s0: G2.wall.s0, v: G2.wall.v, D: G2.wall.D, hollow: G2.wall.hollow, at: sim.time } : null;
      /* (a fall he cannot take, for the caller: m from where he will be to its lip, its depth, where; v._dv.cliff) */
      d.cliff = G2.cliff ? { s: G2.cliff.s, F: G2.cliff.F, x: G2.cliff.x, y: G2.cliff.y, at: sim.time } : null;
      if (DRV.square && opts.square && !rev && G2.wall && !d.cross && !(d.noCross > sim.time)) d.cross = crossSquare(sim, v, d, car, gr, path, opts);
      KEEL = -Infinity;
    }
    /* ---- the wheel: pure pursuit to a point along the route, a look-ahead away, along a clear line ---- */
    /* a tracked vehicle's turn builds slowly (its tracks slide sideways to turn it, and a 60 t hull takes a second to
       come round): its driver looks further ahead to start the turn in time */
    /* (on his crossing's line he holds it closely, looking no further than at a crawl: on the usual look-ahead the turn onto
       it was cut and taken on some 20 m, not his lock's 6, and a Mule met the ditch 14 degrees off where it meant to
       cross, rolled to 27 degrees) */
    /* (backing, he looks a wheelbase and a half back along his line at the least, EST, as a driver over his shoulder
       watches the line a length behind, not his tail: at his crawl look-ahead, 2-3 m, the tenths of a metre a lorry sits
       off its line asked more than its full lock, and it swung lock to lock and stood 0.3 rad askew at the end of a
       straight 9 m leg back, movers-3's soak fix (requests/core.md) */
    /* (the bike) a rider looks further down the road than a driver: his bend is a lean he must set up first (bikes.ts) */
    let Ld = X && iB && X.phase === 1 ? d.look0 : d.look0 + d.look1 * abs(u) * (car.tracked ? 1.6 : car.bike ? 3.5 : 1);
    if (rev) Ld = Math.max(Ld, 1.5 * car.wb);
    let ax = XS[Math.min(1, n - 1)], ay = YS[Math.min(1, n - 1)];
    /* (the first point too, however far it lies: he steers for a point a look-ahead off on the line to it, the same
       bearing nearer, so he turns to face it and then goes straight, as a driver does. Steered for where it lay, the arc
       through it was the whole turn, 2 sin(bearing) / distance: a crash tender facing south with the reels 331 m east
       of it was asked for a 168 m arc and drove 70 m south across the taxiway into the loam, and a tug at a jet's nose
       70 degrees off its tow's first leg, 63 m long, drew her 23 m across the runway on a 33 m arc. The bend he steers
       is the one he slows for (below), so a brisker turn is taken at the speed it allows.) */
    for (let i = 1; i < n; i++) {
      let px = XS[i], py = YS[i];
      if (DS[i] > Ld && (i > 1 || DRV.aimFirst)) { const f = (Ld - DS[i - 1]) / Math.max(1e-6, DS[i] - DS[i - 1]); px = XS[i - 1] + (XS[i] - XS[i - 1]) * f; py = YS[i - 1] + (YS[i] - YS[i - 1]) * f; }
      /* (the bike) a rider's aim is as far as he looks, not the route's twelfth point (a metre or two apart: twelve metres
         ahead, where a rider at 15 m/s two metres off his line was asked to lean 32 degrees) */
      if (i > (opts.aimMax || (car.bike ? 400 : 12))) break;
      if (i > 1 && opts.clear && !opts.clear({ x: v.x, y: v.y }, { x: px, y: py })) break;
      ax = px; ay = py;
      if (DS[i] > Ld) break;
    }
    /* his line strays: two slow waves along the way he has driven, across the route (not where it would not be clear;
       not backing, where it is no stray of his line but a shift of where he looks, at arm's length) */
    let stray = 0;
    if (!d.cross && !rev && d.wobble > 0.02 && n > 1) {
      /* (the open road: opts.lane) in a marked lane the lines before him hold his line: a third of his stray (EST: a driver's
         place in a motorway lane wanders some 0.2 m either way) */
      const off = (opts.lane ? 0.3 : 1) * d.wobble * (0.6 * DM.sin(2 * Math.PI * d.odo / 90 + d.ph[0]) + 0.4 * DM.sin(2 * Math.PI * d.odo / 37 + d.ph[1]));
      stray = off;
      const i1 = Math.min(n - 1, 1), hx = XS[i1] - XS[0], hy = YS[i1] - YS[0], hl = Math.hypot(hx, hy) || 1;
      const ox = ax - hy / hl * off, oy = ay + hx / hl * off;
      if (!opts.clear || opts.clear({ x: v.x, y: v.y }, { x: ox, y: oy })) { ax = ox; ay = oy; }
    }
    const ca = DM.cos(d.aP), sa = DM.sin(d.aP);
    const ref = car.tracked ? 0 : car.xr;
    const rx = d.xP + ca * ref, ry = d.yP + sa * ref;
    const lx = (ax - rx) * ca + (ay - ry) * sa, ly = -(ax - rx) * sa + (ay - ry) * ca;
    let kappa = 2 * ly / Math.max(1, lx * lx + ly * ly);
    /* (the point he steers for behind him, going forward: pure pursuit asks almost no turn of a point dead astern, and a
       Terrapin sent back the way it came drove 110 m straight away from it; a driver puts the wheel hard over, to the
       side it lies, and comes round) */
    if (!rev && lx < 0 && !car.pivots) kappa = (ly >= 0 ? 1 : -1) * car.kmax;
    /* (The ride 7.86) a rider in a marked lane leans for the lane, not for a point far down it (bikeLane) */
    /* (The evacuation 7.87) and on any route, not only a lane: aiming at a point some way on, a rider pulling away along a
       plain road weaved, the lean he asked for swinging with the weave, and went over at 15 km/h (bed-crawl.cjs) */
    if (car.bike && (opts.lane || DRV.bikeLane.any) && DRV.bikeLane && !rev && !d.cross && n > 3 && u > 3 && b) kappa = bikeLane(v, b, n, u, stray, d, dt, sim.time, d.s);
    /* ---- the speed: the bends, braked for in time; the end ---- */
    let vt = top, acc = 0;
    /* (Borrowed light 7.425) in the dark with his lamps out, no faster than he can stop in what he sees of his way: v t + v^2 / 2a = D,
       D from traffic.ts seesWay, asked twice a second where his sight ended last; t what a driver takes to notice a thing he is not
       looking for, a what he plans to brake at */
    if (sim._darkWay && !v.lamps && !rev && n > 1 && sim.seesWay) {
      const W = d.way || (d.way = { at: -1, D: 30 });
      if (sim.time - W.at >= 0.5 || sim.time < W.at) { let i = 1; while (i < n - 1 && DS[i] < W.D) i++; W.D = sim.seesWay(v, XS[i], YS[i]); W.at = sim.time; }
      const t = DRV.notice, q = Math.max(DRV.creep, ab * (sqrt(t * t + 2 * Math.max(0, W.D - 1) / ab) - t)); if (q < vt) vt = q;
    }
    /* A wall ahead that only momentum takes him over: the run at it may be faster than the pace he was given, up to what
       the vehicle itself can do (carOf vMax). The class's pace is a tactical one, not the vehicle's: a Mule at its battle
       pace of 4.4 m/s cannot carry the 1 m ditch that wants 5.1, and before, it was held to that pace for every run at
       it, three runs that could not work and then half a minute waiting for a tow, again and again
       (review-core-3/ditchreal.sh). Not backing. */
    const xv = X && iB ? X.v : 0, wv = G2 && G2.wall ? G2.wall.v * lift : 0;
    /* (on his crossing's line, past the point before it and turned onto it to within 10 degrees, the last of the turn
       still winding on is no reason either: momentum first) */
    const xv1 = X && iB && X.phase === 1 && abs(wrap((v.angle || 0) - DM.atan2(X.ny, X.nx))) < 10 * DEG ? xv : 0;
    if (!rev && top > 0.3 && Math.max(xv, wv) > vt) vt = Math.min(Math.max(xv, wv), car.vMax);
    /* across, what the grip leaves once the drive has had its share of it: on mud the ground's own rolling resistance
       (a fifth of the weight in the thaw's deep mud) takes most of a tyre's grip to push through, and a bend taken at
       the grip's whole sideways share is a car ploughing straight on (the friction ellipse) */
    /* (the proving ground) and no more than he dares of what keeps it on its wheels: the body leans out on its springs
       and moves its weight with it (a fifth of the static figure, TIP.roll; EST from heavy vehicles' rollover thresholds,
       0.8 to 0.9 of the rigid one), and he keeps his own share of the rest as he does of the grip. A lorry laden high, its
       centre up, takes a bend slower than empty: the 3-tonner tips at 0.94 g empty and 0.76 g with three tonnes in its
       body; an elite driver dares 0.8 of 0.8 of that, 0.60 and 0.49 g, a trained one 0.45 and 0.36 g */
    const latA = Math.min(latLeft(car, gr, d.dare), TIP.roll * d.dare * car.tip * G);
    /* (braked for in time: less what passes while his brakes come on, half their time to bite at the speed he is going) */
    const lag = 0.5 * car.tb * abs(u);
    /* (the proving ground) the slope between him and what he slows for: downhill, gravity takes part of his brakes'
       deceleration (g times the fall over the distance: 1.2 m/s^2 on a 12 per cent descent), so he begins sooner; uphill
       it helps him stop. Before, the plan braked as on the flat, and a full bowser coming down a gravel pass at 40 km/h
       reached a 14 m hairpin at 30 where it meant 27, ploughed wide on full lock, left the road at its exit and rolled
       down the embankment. EST: the mean slope, not its shape; never less than a quarter of his braking (a slope he
       cannot stop on is another matter). */
    const zHere = sim.heightAt ? ground(sim, d.xP, d.yP) : 0;
    const abAt = (i        ) => {
      if (!sim.heightAt || DS[i] < 2) return ab;
      const fall = (ground(sim, XS[i], YS[i]) - zHere) / DS[i];
      return Math.max(0.25 * ab, ab + G * fall / Math.sqrt(1 + fall * fall));
    };
    let padNear = false;
    for (let i = 1; i < n; i++) {
      const k = abs(KS[i]);
      if (k < 1e-3) continue;
      let vc = Math.min(sqrt(latA / k), paddleBend(car, k));
      if (car.bike && vc <= paddle()?.v && DS[i] < car.wb + paddle().near) padNear = true;
      if (car.tracked) vc = Math.min(vc, sqrt(3.5 / k), car.diff ? Infinity : 0.6 / k);
      /* (squaring up, the turn back towards the route at the point past the ditch is no reason to come to it under the speed
         that carries him over: it was braked for in the ditch, and a Mule came to a 1 m ditch at 3.8 m/s where it wanted
         5.1, review-core-3 F8; past that point he slows for it) */
      if (i === iB && xv > vc) vc = xv;
      const dd = Math.max(0, DS[i] - 1 - lag);
      const vl = sqrt(vc * vc + 2 * abAt(i) * dd);
      if (vl < vt) { vt = vl; acc = vc < u ? (vc * vc - u * u) / (2 * Math.max(0.5, dd)) : 0; }
    }
    /* the bend he is asking for now, if it is tighter than the route's (cutting back onto it) */
    /* the car not turning as much as he asks (the fronts past their grip, ploughing): he slows to the speed at which the
       turn it is giving him would be the turn he wants */
    /* (a tracked hull's turn builds slowly and its tiller has room to give more: it is short only once the tiller is
       well over; before, a Basilisk climbing a straight 20 degree grade at 2.7 m/s, the line's wobble asking a 50 m bend
       its yaw had not yet answered, was slowed to 0.45 m/s every few seconds) */
    /* (not on a controlled differential: its turn is the speed over its radius, and slower is no tighter) */
    if (abs(u) > 2 && abs(kappa) > 0.02 && abs(d.rF) < 0.75 * abs(u * kappa) && (!car.tracked || abs(d.steer) > 0.5) && !car.diff) {
      /* (on tracks it is the turn's rate that runs short: the steering unit's power and the tracks' sideways resistance) */
      vt = Math.min(vt, Math.max(car.tracked ? 0.95 * abs(d.rF / kappa) : 0.95 * sqrt(abs(u * d.rF) / abs(kappa)), xv1));
    }
    const kNow = abs(kappa);
    if (kNow > 1e-3) { let vc = Math.max(Math.min(sqrt(latA / kNow), paddleBend(car, kNow)), xv1); if (car.tracked) vc = Math.min(vc, sqrt(3.5 / kNow)); if (vc < vt) { vt = vc; acc = 0; } }
    /* (Verges 7.147.8) a run he holds through the turn (opts.run, m/s, no more than `top`): out of a ditch he lies along
       (vehicle-drive.ts ditchOut) the bank holds his nose, and slowing until the turn he gets is the one he asks for
       (above, a front end ploughing on the flat) left him at a crawl, where the bank held it all the more: backing out
       of a lane's ditch on full lock at 0.22 throttle he turned 1 degree in 10 s, at 0.5 he was on the road in 13. The
       ground on the way (below) still has the last word. */
    if (opts.run > vt) { vt = Math.min(opts.run, top); acc = 0; }
    /* the ground on the way */
    if (G2 && G2.v < vt) { vt = G2.v; acc = G2.acc; }
    /* (The evacuation 7.87) a rider at a bend or ground he paddles, or just past it, holds his walk till he is through: what
       is under him and behind his front wheel is not in what he reads ahead */
    if (car.bike && paddle()) {
      const Q = paddle();
      if (padNear || (G2 && G2.pad)) d.padT = sim.time + Q.hold;
      if (sim.time < (d.padT || 0) && Q.v < vt) { vt = Q.v; acc = 0; }
    }
    const rem = DS[n - 1];
    if (whole && opts.arrive !== false) {
      const aa = 0.6 * abAt(n - 1), ve = sqrt(2 * aa * Math.max(0, rem - 0.4));
      if (ve < vt) { vt = ve; acc = u > ve ? -Math.min(ab, (u * u) / (2 * Math.max(0.4, rem - 0.2))) : 0; }
    }
    return { speed: sg * Math.max(0, vt), kappa, acc, aim: { x: ax, y: ay }, rem: whole ? rem : Infinity, ab, Ld, tb: car.tb, line, cliff: G2 && G2.cliff ? d.cliff : null };
  }

  /* ---- the battle's calls ------------------------------------------------------------------------------------------- */

  /* What the driver sees of his vehicle this step (a reaction ago, carried forward), and his figures. */
  P.driverSees = function (           v     , dt        )      {
    const b = this.chassisOf(v);
    return b ? look(this, v, b, stateOf(this, v, b), dt) : null;
  };
  P.driverPedals = function (           v     , want     , dt        )       {
    const b = this.chassisOf(v);
    if (b) pedals(this, v, b, want, dt);
  };
  P.driverRoute = function (           v     , path       , opts     , dt        )      {
    const b = this.chassisOf(v);
    return b && path && path.length ? route(this, v, b, path, opts || {}, dt) : null;
  };
  /* (Two wheels round 7.374) A rider's bend on a line handed as points (rideLine): null where he has no lean to ride. */
  P.driverRideLine = function (           v     , xs                   , ys                   , len        , from        , count        , stray        , dt        )                {
    const b = this.chassisOf(v);
    return b && b.bike ? rideLine(this, v, b, xs, ys, len, from, count, stray, dt) : null;
  };
  /* Brought to a stand and parked: the foot brake, then the handbrake. */
  P.driverPark = function (           v     , dt        )       { this.driverPedals(v, { speed: 0, park: true }, dt); };
  /* Turned on the spot (tracked) towards a heading error err (rad), at no more than yawMax (rad/s), slowing to stop on it. */
  P.driverPivot = function (           v     , err        , yawMax        , dt        )       {
    const yw = (err > 0 ? 1 : -1) * Math.min(yawMax, sqrt(2 * DRV.pivotDecel * abs(err)));
    this.driverPedals(v, { speed: 0, pivot: true, yaw: yw }, dt);
  };
  /* What a driver who wants to brake for something in the way can do: his planning deceleration (m/s^2). */
  P.driverBrakeA = function (           v     )         {
    const b = this.chassisOf(v);
    if (!b) return 3;
    const d = stateOf(this, v, b), car = carOf(b), gr = gripOf(b, car);
    return d.dareBrake * Math.min(gr.mu * G, car.bf);
  };

  /* ---- the player's hands (drive.js, drive-control.js: the keys) ------------------------------------------------- */

  /* A key is all or nothing where a foot and a hand are not. W: the throttle pressed in over a quarter of a second; S:
     the brake, pressed in over 0.3 s, asking at most nine tenths of the grip under the wheels less the share the bend is
     using (a stamp on the brakes of a car without anti-lock locks its fronts and it goes straight on); at a stand S is
     reverse (the gearbox takes it only under 1 m/s), and kept under 18 km/h (a driver looking over his shoulder; EST).
     Neither key: the foot off, and on the brake at 11 km/h and under (an automatic creeps). A and D turn the wheel at the rate a driver's hands do, and at speed reach no more
     lock than the grip can use, half as much again (a full lock at 80 km/h would be a spin); a tracked vehicle's tiller
     goes all the way (its steering unit gives less turn at speed of itself), and at a stand with no pedal it pivots.
     SPACE is the handbrake. These are the keyboard's mapping, a driver who knows the vehicle, not the vehicle. */
  const HAND = { press: 0.25, release: 0.1, brakePress: 0.3, share: 0.9, hold: 0.35, holdBelow: 3, reverse: 0.45, reverseTop: 5, wheel: 1.4, back: 2.4, tiller: 3 };
  DRV.hand = HAND;
  P.driverHands = function (           v     , dt        )      {
    const b = this.chassisOf(v), H = v.hand;
    if (!b || !H) return null;
    const d = look(this, v, b, stateOf(this, v, b), dt), car = carOf(b), gr = gripOf(b, car), C = ctlOf(v);
    const u = d.u, th = clamp(H.throttle || 0, -1, 1), st = clamp(H.steer || 0, -1, 1);
    let thr = 0, brk = 0, dir = C.dir == null ? 1 : C.dir;
    const brakeTop = clamp(HAND.share * gr.mu * G / car.bf, 0.05, 1);
    const ay = abs(u * b.wz), q = ay / Math.max(0.5, gr.lat * G), ell = q >= 1 ? 0.15 : Math.max(0.15, sqrt(1 - q * q));
    let pivot = false;
    if (th > 0) { if (u < -0.5) brk = brakeTop * ell; else { dir = 1; thr = th; } }
    else if (th < 0) { if (u > 0.5) brk = brakeTop * ell * -th; else { dir = -1; thr = u < -HAND.reverseTop ? 0 : HAND.reverse * -th; } }
    /* (a hull with hydrostatic steering pivots; one steered by a controlled differential, the 1944 classes, turns nothing
       at a stand with only the lever over, so it is held on the foot brake as a wheeled one is: before, a Saker revved in
       neutral and stood, review-core-3/hands.cjs) */
    else if (car.pivots && st !== 0 && abs(u) < 0.6) { pivot = true; dir = 0; thr = DRV.pivotThrottle; }
    else if (abs(u) < HAND.holdBelow) brk = HAND.hold;
    if (H.able === false) { thr = 0; brk = Math.max(brk, HAND.hold); }
    d.thr = toward(d.thr, thr, 1 / (thr < d.thr ? HAND.release : HAND.press), dt);
    d.brk = toward(d.brk, brk, 1 / (brk < d.brk ? HAND.release : HAND.brakePress), dt);
    /* the wheel */
    let reach = 1;
    if (!car.tracked) reach = clamp(1.5 * DM.atan(car.L * 0.9 * gr.lat * G / Math.max(1, u * u)) / car.lock, 0.08, 1);
    const want = st * reach;
    const rate = car.tracked ? HAND.tiller : (abs(want) < abs(d.steer) || want * d.steer < 0 ? HAND.back : HAND.wheel);
    d.steer = toward(d.steer, want, rate, dt);
    /* (the bike) on a motorcycle A and D are the lean he wants, up to what the grip holds, wound on and off at a hand's pace;
       his balance steers the bike to it (bikes.ts), countersteering as a rider does; at a walk they are the bars */
    if (car.bike) { const lmax = DM.atan(0.92 * gr.mu); d.lean = toward(d.lean || 0, st * lmax, 1.1, dt); C.lean = d.lean; }
    C.throttle = d.thr; C.brake = d.brk; C.steer = d.steer; C.dir = dir; C.handbrake = !!H.handbrake; C.low = false; C.difflock = false;
    C.wake = thr > 0 || pivot || abs(d.steer) > 0.01;
    return d;
  };

  root.CinderDriver = { model: DRV, carOf, gripOf, driverOf, route, pedals, hash, unit };
  if (typeof module !== 'undefined') module.exports = root.CinderDriver;
})(typeof globalThis !== 'undefined' ? globalThis : this);

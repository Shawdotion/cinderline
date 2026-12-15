/* GENERATED from src/bikes.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* bikes.ts (The open road, piece 2: the bike) — motorcycles as the battle's own vehicles, ridden by its own men.

   A motorcycle is a body on the chassis as every vehicle is (chassis.ts): its mass and its rider's, its two wheels on
   their springs, its engine and its gearbox, its tyres' grip. What makes it a motorcycle is that it stands on a line, not
   on a footprint: nothing holds it up but its rider, and it turns by leaning.

     ITS WHEELS      two discs one behind the other (RUN.single): each touches the ground at its own lowest point, the
                     round of its crown under the rim (chassis.ts contactOf), and a leaned tyre pushes towards its lean,
                     about 0.85 of its load a radian (camber thrust: chassis.ts wheelForce). Most of a motorcycle's grip
                     across in a bend is its lean; its tyres slip a degree or two.
     ITS LEAN        In a steady bend the push the tyres give across, F = m v^2 / R, and the weight, m g, meet at the
                     tyres' line through the centre of mass, so tan(phi) = v^2 / (g R): 30 degrees at 100 km/h on a bend of
                     135 m, 45 on one of 79. The driver (driver.ts) asks for the lean the bend wants at his speed (C.lean).
     ITS BALANCE     Nobody sets its steering. Its front turns on its own raked axis (chassis.ts steerFront): leaned, the
                     ground's push behind that axis turns the wheel into the lean, the spinning wheel precesses into it, and
                     the wheel runs under the falling mass and stands it up; so a bike rolling fast enough rights itself,
                     with nobody on it. The rider's hands put a torque on the bars (CH.bikeSteer, every substep): to lean
                     right he pushes the right bar forward, the front turns left a moment, the bike falls right and the
                     front follows it into the bend (the countersteer every rider learns, here not written anywhere: it is
                     what a push on that front does). He pushes in proportion to how far he is off the lean he wants, more
                     as the bike is faster and its front stiffer, and holds the push a bend needs; he acts on what he felt a
                     moment ago (the balance organs: 0.14 s untrained, 0.08 elite), carried forward by its rate.
     AT A WALK       Under BK.feet his feet are down: he steers as a car is steered, and his legs hold it up, a roll
                     stiffness some times its own toppling one (m g h a radian), damped, up to what legs can hold.
     PARKED          With nobody on it, it rests on its side stand, leaned to its left (BK.stand), as far as the stand
                     reaches: a bike lying on its side is not stood up again by it.
     COMING OFF      He is held on it by the seat under him and by his grip and his knees, which can give him at most
                     BK.off.hold of g along it and across it (EST: he holds a sportbike's hardest braking, a wall he does
                     not). The push he needs to go with it is the specific force where he sits (sim.chassisFelt: f = a - g
                     in its own axes). Past his hold the rest moves him from his place on it, d'' = -(f - H f^); under it his
                     arms and knees bring him back, a spring of BK.off.back Hz, critically damped. A moment's jolt moves him
                     millimetres; a wall moves him off in a step; a pull a little over his hold, held, takes him off in a
                     second. Off once he is BK.off.reach from his place, with his seat's velocity and his own on it; and a
                     bike down on its side (past BK.off.lean) is no seat at all. Off, he is the battle's
                     man in flight from where he sat (dismountCrew, then launchBody: the one law that flies, slides and
                     lands every thrown man, and meets what he slides into); the bike goes on without him, lighter by him.

   Two motorcycles: a sportbike (a 1,000 cc four, 150 kW at 13,000 rpm, six speeds, 306 km/h at its limiter: the
   figures of the class of bike in a superbike's video) and a dispatch rider's trail bike (a 650 cc single, 33 kW, five
   speeds, long-travel springs, dual-purpose tyres). Masses are the bike's and its rider's (78 kg); every figure EST in
   the band of its kind. S.bikeModel.on false: no motorcycles are offered, and the chassis is as it was. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, CH = S.chassisModel, DM = root.CinderDMath;
  if (!CH || !CH.api) return;
  const clamp = (x        , a        , b        ) => (x < a ? a : x > b ? b : x);
  const G = 9.81;
  const BK      = S.bikeModel = S.bikeModel || {
    on: true,
    /* the rider's balance, untrained (0) to elite (1): a + (b - a) skill; how late he feels it (s) */
    band: { late: [0.14, 0.08] },
    /* his hands on the bars: a push on them turns into a rate of leaning, about kt / v radians a second for each N m (the
       faster, the stiffer its front: bike-kt.cjs measured 0.27 / v from 6 to 40 m/s); so he pushes (v / kt tau) N m for each
       radian he is off the lean he wants, to come to it in tau seconds (untrained 0.9, elite 0.55), and over vCap no more
       than at vCap (at a motorway's speeds a push first rolls a bike the wrong way a moment, its front's spin answering
       before its lean, and a rider pushes gently); the push a lean needs held (a bike that rights itself must be held down
       into a bend): the error summed, ki / tau of the push a second; d, N m s a radian of its rate; at most (N m).
       (The race 7.91) vCap 70 m/s, was 25: held to 25 m/s's push, his lean came in tau u / 25, 1.9 s at 260 km/h, and his
       line's spring swung him 1.5 to 2.7 m across his lane at 250 km/h, four riders of six off; pushing as his speed asks
       to 70 m/s (250 km/h), his lean is as quick at 250 as at 90 and nobody weaved, 100 to 280 km/h, untrained to elite,
       a lane change every 20 s (design-work/race/bench-line.cjs). EST
       (Two wheels round 7.374) past: the lean past the one he wants that he feels as past it (rad: a degree, the least
       tilt a man feels, EST); felt still going, he lets go of the push he had learnt (in tau), see bikeSteer. */
    hands: { tau: [0.9, 0.55], kt: 0.27, d: [0, 0], most: 120, vCap: 70, ki: 0.5, past: 0.0175 },
    /* his grip at a walk, holding the bars where he means them (N m a radian, N m s a radian) */
    grip: { k: 150, c: 12 },
    /* m/s: under this his feet are down; (The evacuation 7.87) and once they are down, they stay down till he is over feetUp
       (EST): a rider paddling a bend or a ditch at a walk does not lift them and put them down again about 1.6 m/s (his feet
       came up in the bottom of a field drain at 1.9 m/s, his crawl's steering took it there, and it went over) */
    feet: 1.6, feetUp: 2.4,
    /* (The ride 7.86) at a crawl: under lo (m/s) he steers it under its fall, all of it; over hi his push as above; between,
       some of each. How quickly he brings it back (rad/s: wn / tau), how damped (of critical), how much of the lock he
       will use. Under some 5 m/s a bike's front no longer steadies it (its weave grows, and slower still it simply
       topples): a rider who only pushed on the bars and waited for the lean to answer fell at 2 to 4 m/s within 1 to
       3 s, and weaved 20 degrees each way at 6 (slow.cjs). (The evacuation 7.87) lead (s): he steers for where the lean will
       be when his bars have got where he wants them, a tenth of a second and more behind his push on a tarmac road's stiffer
       tyres; acting on the lean as he felt it, a sportbike pulling away on a plain road weaved and went over at 15 km/h in
       11 rides of 18 at 2 to 7 m/s, and leading by 0.15 s in none (bed-crawl.cjs: on grass, where 7.86 measured it, the
       front answers more softly and it held either way) */
    slow: { lo: 4, hi: 8, wn: 2.5, zeta: 0.8, lock: 0.9, ti: 2, lead: 0.15 },
    /* (The evacuation 7.87) what he will not ride with his feet up: a bend tighter than `lock` of his lock's, or ground that
       pitches him more than `rough` (1/m: how fast its slope changes along his way, a ditch's wall or a bank's lip), he takes
       at a walk with his feet down, `v` (m/s, under feet), as a rider leaving a car park or crossing a ditch does (EST).
       Ridden on the battle's driver's speeds alone (its bend speed by the tyres' grip, its hollow's by a car's pitch), a
       rider pulling out of a park took his turn onto the route at 2 to 3 m/s at near full lock and went over, and one
       crossing a 0.4 m field drain at 21 km/h was rolled 7 degrees in a fifth of a second and was down a second later */
    paddle: { v: 1.4, lock: 0.5, rough: 0.05, near: 3, hold: 1.5 },
    /* his legs: so many times its toppling stiffness, damped (of critical), at most (N m) */
    legs: { k: 3, zeta: 0.9, most: 650 },
    /* its side stand: the lean it rests at (rad, its left), its hold */
    stand: { lean: -0.16, k: 8, zeta: 0.9, most: 3000, reach: 0.35 },
    /* coming off: what his grip and knees can give him along and across it (of g), the lean past which it is down on its
       side (rad: a sportbike's pegs and fairing touch at about 55 degrees), his own mass (kg, in the body's while he is on),
       how far from his place he can be moved and still be on it (m), how fast his arms and knees bring him back (Hz,
       critically damped), his feet on the pegs under his seat (m) */
    off: { hold: 1.5, lean: 1.0, rider: 78, reach: 0.35, back: 1.5, feet: 0.55 },
    /* (The evacuation 7.87) a man on the pillion: his seat behind the rider's and above it (m, EST), his weight on the machine
       a rider's (above) */
    pillion: { back: 0.45, up: 0.06 },
    stats: { steers: 0, legs: 0, stands: 0, off: 0 },
  };
  const band = (ab          , s        ) => ab[0] + (ab[1] - ab[0]) * s;

  /* ---- the motorcycles ----------------------------------------------------------------------------------------------- */

  /* Running gear (chassis.ts RUN, a class's own `running`): two axles 1.4 m apart, one wheel each down the middle (single),
     the front steering 0.5 rad at full lock; the touch points of a body leaned over (points: x along, y across, z up from
     the wheels' foot) */
  const SPORT_RUN = {
    single: true, axles: [{ x: 0.7, steer: 0.5, front: true }, { x: -0.7 }], half: 0, r: 0.31, wm: 14, ride: 1.7, zeta: 0.42,
    travel: 0.12, clear: 0.13, arb: [0, 0], brakeG: 1.0,
    /* (edge: its tread's edge, rad of lean: a sport tyre's some 60 degrees, a trail tyre's knobs some 52) */
    tyre: { mu: 1.15, Cs: 12, Ck: 18, sig: 0.25, rr: 0.012, Cg: 0.85, rc: 0.07, edge: 1.05 },
    steerRate: 3.0, cgz: 0.62, CdA: 0.36, inertia: [22, 60, 42],
    /* the steering head: rake (rad), trail (m), the front's inertia about it (kg m^2) and its damping (N m s), from a stand
       to steerDampV (m/s) and over (a speed-sensitive steering damper: light to turn at a walk, firm against the front's
       shake at speed, a wobble at 50 m/s with the forks' own damping alone) */
    rake: 0.42, trail: 0.1, steerI: 0.5, steerDamp: [6, 28], steerDampV: 30,
    points: [[0.75, 0, 0.18], [0, 0, 0.13], [-0.75, 0, 0.2], [-0.15, 0.2, 0.3], [-0.15, -0.2, 0.3], [0.4, 0.27, 0.38], [0.4, -0.27, 0.38],
      [0.5, 0.36, 0.92], [0.5, -0.36, 0.92], [-0.45, 0.17, 0.82], [-0.45, -0.17, 0.82], [0.2, 0.12, 1.05], [0.2, -0.12, 1.05]],
  };
  const SPORT_ENG = {
    P: 150e3, rpmP: 13000, T: 113, rpmT: 11000, idle: 1200, max: 14000, I: 0.06, tr: 1, gears: [2.6, 2.05, 1.71, 1.47, 1.3, 1.2],
    rev: 2.6, final: 4.45, eff: 0.92, Itb: 0.04, shift: 0.08, box: 'manual', clutch: 1.6, drive: [0, 1], diff: 'open', centre: 'open', abs: true,
    kick: true,
  };
  const TRAIL_RUN = {
    single: true, axles: [{ x: 0.74, steer: 0.55, front: true }, { x: -0.74 }], half: 0, r: 0.34, wm: 13, ride: 1.4, zeta: 0.4,
    travel: 0.24, clear: 0.27, arb: [0, 0], brakeG: 0.85,
    tyre: { mu: 0.95, Cs: 10, Ck: 15, sig: 0.3, rr: 0.016, Cg: 0.75, rc: 0.06, edge: 0.9 },
    steerRate: 2.6, cgz: 0.74, CdA: 0.55, inertia: [24, 62, 44],
    rake: 0.47, trail: 0.115, steerI: 0.6, steerDamp: [6, 20], steerDampV: 30,
    points: [[0.8, 0, 0.32], [0, 0, 0.27], [-0.8, 0, 0.32], [-0.1, 0.22, 0.42], [-0.1, -0.22, 0.42], [0.55, 0.42, 1.05], [0.55, -0.42, 1.05],
      [-0.5, 0.16, 0.9], [-0.5, -0.16, 0.9], [0.2, 0.12, 1.12], [0.2, -0.12, 1.12]],
  };
  const TRAIL_ENG = {
    P: 33e3, rpmP: 6500, T: 55, rpmT: 5200, idle: 1300, max: 7500, I: 0.08, tr: 1, gears: [2.5, 1.7, 1.3, 1.05, 0.88],
    rev: 2.5, final: 5.6, eff: 0.9, Itb: 0.04, shift: 0.25, box: 'manual', clutch: 1.6, drive: [0, 1], diff: 'open', centre: 'open',
    kick: true,
  };
  const CLASSES = S.vehicleClasses;
  /* (its rider is its driver: the battle drives a vehicle by whoever is at its Driver's station) */
  const base = { wheeled: true, guns: [], mounts: [], stations: ['Driver'], seats: 0, noTurret: true, bike: true, traverse: 0, barrel: 0, barrelWidth: 0,
    armor: { front: .002, side: .001, rear: .001, top: .001, turret: .001, running: .001, exposed: .001 },
    turretW: .1, turretD: .1, turretH: .1, trackColor: '#151515', crewAt: { Driver: [-0.3, 0] } };
  if (CLASSES && BK.on) {
    if (!CLASSES.sportbike) CLASSES.sportbike = { ...base, key: 'sportbike', name: 'Sportbike', role: 'A 1,000 cc motorcycle', w: 2.07, d: 0.75, h: 1.15, mass: 0.28, seats: 1, seatsEmpty: true,
      navRadius: 0.8, speed: 9, offRoad: 0.3, muzzleZ: 1.2, turretZ: 1.2, hullColor: '#1f2f78', turretColor: '#14161a', label: '▭ BIKE',
      running: SPORT_RUN, engine: SPORT_ENG, cabFloor: 0.56 };
    if (!CLASSES.trailbike) CLASSES.trailbike = { ...base, key: 'trailbike', name: 'Trail bike', role: 'A dispatch rider\'s 650 cc motorcycle', w: 2.2, d: 0.85, h: 1.25, seats: 1, seatsEmpty: true,
      mass: 0.245, navRadius: 0.85, speed: 6, offRoad: 0.6, muzzleZ: 1.3, turretZ: 1.3, hullColor: '#5a5d3a', turretColor: '#2a2b22', label: '▭ D/R',
      running: TRAIL_RUN, engine: TRAIL_ENG, cabFloor: 0.66 };
  }
  /* getting on and off: a leg over the seat (EST, a second or two) */
  if (S.boardingModel && S.boardingModel.kinds) for (const k of ['sportbike', 'trailbike']) if (!S.boardingModel.kinds[k])
    S.boardingModel.kinds[k] = { label: 'the saddle', doors: [{ x: -0.1, y: 1 }, { x: -0.1, y: -1 }], in: [1.2, 2.0], out: [0.8, 1.4] };

  /* ---- the rider's balance -------------------------------------------------------------------------------------------- */

  /* its lean (+ to its right) and the body's speed along its nose */
  function leanOf(b     )         { const s = clamp(b.R[7], -1, 1); return -DM.atan2(s, Math.sqrt(1 - s * s)); }
  function noseSpeed(b     )         { const R = b.R; return b.vx * R[0] + b.vy * R[3] + b.vz * R[6]; }
  function frontOf(b     )      { let f      = null; for (const W of b.wheels) if (W.steer && (!f || W.x > f.x)) f = W; return f; }
  /* What the bike's lean is doing, felt every substep: the lean, its rate (over 20 ms: no ear feels the tyres' buzz), the
     way it is turning, and a ring of the lean and its rate so that what the rider acts on can be what he felt a moment
     ago. The front reads the rate as it is (its spin is a gyroscope, not a man). */
  const RING = 64;
  function feltOf(b     )      {
    if (b.bal) return b.bal;
    const phi = leanOf(b), R = b.R;
    return (b.bal = { phi0: phi, p: 0, ph: new Float64Array(RING).fill(phi), pr: new Float64Array(RING), k: 0, psi0: DM.atan2(R[3], R[0]), r: 0, I: 0, down: true });
  }
  /* his feet: down under feet, up over feetUp, as they were between */
  function feetDown(st     , au        )          {
    if (au < BK.feet) st.down = true; else if (au > (BK.feetUp || BK.feet)) st.down = false;
    return st.down !== false;
  }
  CH.bikeFeel = function (b     , h        )      {
    const st = feltOf(b), phi = leanOf(b);
    if (h > 0) { const pn = (phi - st.phi0) / h; st.p += (pn - st.p) * Math.min(1, h / 0.02); }
    st.phi0 = phi;
    const psi = DM.atan2(b.R[3], b.R[0]);
    if (h > 0) { let dp = psi - st.psi0; if (dp > Math.PI) dp -= 2 * Math.PI; else if (dp < -Math.PI) dp += 2 * Math.PI; st.r += (dp / h - st.r) * Math.min(1, h / 0.02); }
    st.psi0 = psi;
    st.k = (st.k + 1) % RING; st.ph[st.k] = phi; st.pr[st.k] = st.p;
    return st;
  };
  const skillOf = (sim     , v     )         => {
    const D = root.CinderDriver;
    if (v._bkSk != null && v._bkSkT === sim.time) return v._bkSk;
    const s = D && D.driverOf ? D.driverOf(sim, v).s : 0.5;
    v._bkSk = s; v._bkSkT = sim.time;
    return s;
  };
  /* His hands on the bars: a torque about the steering head (N m, + turning the front to the right).
     AT A WALK  his feet are down: he holds the bars where he means to steer (C.steer, of the lock), a firm grip.
     MOVING     he leans it by the bars: to lean further right he pushes the right bar forward (a torque to the left, the
                front turns left a moment, the bike falls right, the front follows it into the lean), to lean less the left;
                and he damps its rolling with them. T = k (phi - phi_w) + d phi', both growing with the speed (the faster,
                the more the front's own spin and lean hold it, and the more it takes to move it). He acts on what he
                felt `late` ago, carried forward by its rate.
     AT A CRAWL (The ride 7.86) the front no longer steadies it, and he steers it under its fall: the bars where its lean
                needs them, held there by his grip. A lean phi is righted by the turn under it, u^2 delta / L across at
                the height h against g phi; to bring it back as a damped spring of wn (zeta) he wants
                  delta_w = L k_w + (L / u^2) [ (g + h wn^2)(phi - phi_w) + 2 zeta wn h phi' ],
                k_w the bend his wanted lean rides (g tan phi_w / u^2), no more lean than his lock can turn under. */
  const rearOf = (b     )      => { let r      = null; for (const W of b.wheels) if (!r || W.x < r.x) r = W; return r; };
  CH.bikeSteer = function (sim     , v     , b     , C     , h        )         {
    const st = feltOf(b), u = noseSpeed(b), au = Math.abs(u), F = frontOf(b);
    if (!F) return 0;
    BK.stats.steers++;
    /* (a torque held by a hand that is not his balance: the lab's and the tests', C.hold, N m) */
    if (C.hold != null) return C.hold;
    const G0 = BK.grip;
    if (feetDown(st, au)) { st.I = 0; return G0.k * ((C.steer || 0) * F.steer - F.d) - G0.c * F.sr; }
    const s = skillOf(sim, v), late = band(BK.band.late, s), H = BK.hands;
    const lag = Math.max(0, Math.min(RING - 1, Math.round(late / Math.max(h, 1e-4))));
    const j = (st.k - lag + RING) % RING, phF = st.ph[j] + st.pr[j] * late, pF = st.pr[j];
    const want = C.lean != null ? C.lean : 0, tau = band(H.tau, s), k = Math.min(au, H.vCap) / (H.kt * tau);
    /* at a crawl, how much is his steering under it (1 under lo, none over hi) */
    const SL = BK.slow, w = SL ? clamp((SL.hi - au) / (SL.hi - SL.lo), 0, 1) : 0;
    let Tc = 0;
    if (w > 0) {
      const R0 = rearOf(b), L = Math.max(0.8, F.x - R0.x), hc = b.cgz, wn = SL.wn / tau, lock = F.steer * SL.lock, u2 = au * au;
      const most = DM.atan(u2 * DM.tan(lock) / (L * G)), pw = clamp(want, -most, most);
      /* (a lean he still has after a while, summed: the front pulls into a lean, his grip holds the bars a little short of
         his mark, and a bike he meant upright rode a slow bend, 7 m across in 55 m at 6 m/s) */
      const kb = (L / u2) * (G + hc * wn * wn);
      st.Il = clamp((st.Il || 0) + h * kb * (phF - pw) / SL.ti, -lock / 2, lock / 2);
      /* (where the lean will be when his bars have got where he wants them: his grip moves them in a tenth of a second or so,
         and he leads it, as he leads what he feels late) */
      const phC = phF + pF * (SL.lead || 0);
      const dw = clamp((L / u2) * (G * DM.tan(pw) + 2 * SL.zeta * wn * hc * pF) + kb * (phC - pw) + st.Il, -lock, lock);
      Tc = G0.k * (dw - F.d) - G0.c * F.sr;
      st.dw = dw;
      if (w >= 1) { st.I = 0; st.T = Tc; return Tc; }
    }
    /* the push he has learned this bend needs, summed from his error (held to what his arms can give) */
    /* (Two wheels round 7.374) summed against the lean he expects by now (st.ex: the lean he wants, come in tau as it
       comes on a machine that needs no holding), not against the lean he wants: rolling it in he is behind what he
       wants by the roll's own rate times tau, as he means to be, and that is no push his machine needs held. Summed
       against what he wanted, it learnt the push the roll took (rolled into the circuit's first corner at 25 degrees a
       second, some 40 N m), which was still on the bars when the roll should have stopped: the lean ran on 10 degrees
       past the 37 he wanted, at 88 km/h, and the tyres could not stand it up again. Summed only while the lean was
       still, it learnt too little in a long bend's slow roll, and he rode 3.7 m wide of his line in six seconds. */
    if (st.ex == null) st.ex = phF;
    st.ex += (want - st.ex) * Math.min(1, h / tau);
    st.I = clamp((st.I || 0) + (1 - w) * h * (H.ki / tau) * k * (phF - st.ex), -H.most, H.most);
    /* (Two wheels round 7.374) and he lets go of that push, in his own time (tau), when he feels the bike past the lean he
       wants and still going (H.past) while the push is the way it is going: what he learnt the roll needed is not what
       the lean needs held once it is there. The push a trail bike's roll into the hairpin took under the brakes, against
       its front's spin (7 to 10 N m, chassis.ts steerFront), was still on the bars when the roll and the brakes were
       done; unlearnt only as fast as its error (a degree is 1 N m a second at 30 km/h), it held the lean 5 degrees past
       what he wanted, he cut 1.4 m inside his line and the front went onto the loam. */
    const ov = phF - want;
    if (ov * pF > 0 && ov * st.I < 0 && Math.abs(ov) > (H.past || 0)) st.I *= Math.max(0, 1 - h / tau);
    const T = clamp(k * (phF - want) + st.I + band(H.d, s) * pF, -H.most, H.most);
    st.T = w > 0 ? w * Tc + (1 - w) * T : T;
    return st.T;
  };

  /* ---- his legs at a walk, and the stand ------------------------------------------------------------------------------ */

  const addAt = CH.api.addAt;
  CH.force('bike.legs', function (sim     , b     , v     , h        )       {
    if (!b.bike || !BK.on) return;
    const C = b.ctl, u = noseSpeed(b), au = Math.abs(u);
    const rider = !!C && !(v.hand && v.hand.off);
    /* (a bike its rider came off has its stand up: it lies where it falls) */
    if (!rider && v.riderOff) return;
    const L = rider ? BK.legs : BK.stand, held = rider ? feetDown(feltOf(b), au) : au < 0.3;
    if (!held) return;
    const phi = leanOf(b), st = feltOf(b);
    const rest = rider ? 0 : BK.stand.lean;
    /* (the stand's foot is under it only near the lean it rests at: one lying on its side lies there) */
    if (!rider && Math.abs(phi - rest) > BK.stand.reach) return;
    const Kt = b.m * G * b.cgz, K = L.k * Kt, Iroll = b.Ix + b.m * b.cgz * b.cgz, Cd = 2 * L.zeta * Math.sqrt(K * Iroll);
    let tau = -(K * (phi - rest) + Cd * st.p);
    tau = clamp(tau, -L.most, L.most);
    if (rider) BK.stats.legs++; else BK.stats.stands++;
    /* a push across at its centre of mass, and its reaction on the ground under it: a pure turn about the tyres' line */
    const R = b.R, rx = R[1], ry = R[4], rl = Math.hypot(rx, ry) || 1, ex = rx / rl, ey = ry / rl, f = tau / Math.max(0.2, b.cgz);
    addAt(b, b.px, b.py, b.pz, f * ex, f * ey, 0);
    addAt(b, b.px, b.py, b.pz - b.cgz * Math.cos(phi), -f * ex, -f * ey, 0);
  });

  /* Whether it stands on its wheels with nothing holding it up (and so may not be put to sleep: it falls): not lying on
     its side, nobody's feet down, not on its stand */
  CH.bikeFree = function (v     , b     )          {
    const phi = leanOf(b);
    if (Math.abs(phi) > BK.off.lean) return false;
    const C = b.ctl;
    if (C && !(v.hand && v.hand.off)) return false;
    return !!v.riderOff || Math.abs(phi - BK.stand.lean) > BK.stand.reach;
  };

  /* ---- the rider coming off ---------------------------------------------------------------------------------------- */

  /* his seat in the body's own axes from its datum (x forward, z up: where crewAt and cabFloor sit him, his hips) */
  const SEAT = { x: -0.3, y: 0, z: 0.9 };
  const FELT      = {};
  const riderOf = (v     )      => { for (const c of v.crew || []) if (c.station === 'Driver' && !c.dismounted && !c.passenger) return c; return null; };
  const pillionOf = (v     )      => { for (const c of v.crew || []) if (c.passenger && !c.dismounted && c.unitId != null) return c; return null; };
  /* (the men on it, as weight: the body was made with its rider's; a pillion's is added while he is on it) */
  const PIL = new WeakMap             ();
  /* He comes off v now (why), from his seat (felt there: f) with his own velocity on it, the rate of his slip from his place
     (its own axes: r.vx, r.vy), turned into the world's. */
  function comeOff(sim     , v     , c     , f     , r     , why        )      {
    const b = v._ch, R = b.R, hx = r.vx, hy = r.vy;
    const vx = f.vx + R[0] * hx + R[1] * hy, vy = f.vy + R[3] * hx + R[4] * hy, vz = f.vz + R[6] * hx + R[7] * hy;
    const kmh = Math.round(Math.hypot(f.vx, f.vy) * 3.6);
    const u = sim.dismountCrew ? sim.dismountCrew(v, c, why) : null;
    if (!u) return null;
    /* where he sat, facing its way, in flight from his seat's height over the ground or the deck he is on */
    /* (not lying, as a crewman who has bailed out is put: he leaves his seat sat up, his height his own) */
    u.x = f.x; u.y = f.y; u.angle = v.angle; u.path = []; u.posture = 'stand'; u._ph = 1;
    const g0 = sim.groundAtLevel ? sim.groundAtLevel(f.x, f.y, f.z) : sim.heightAt ? sim.heightAt(f.x, f.y) : 0;
    /* (the flight's height is a man's lowest point: a rider's feet, on the pegs under his seat) */
    const zf = f.z - BK.off.feet;
    if (sim.launchBody) sim.launchBody(u, vx, vy, vz, { why, z: zf, lift: Math.max(0.05, zf - (g0 || 0)) });
    if (u.thrown) u.thrown.fromV = v.id;
    /* (The evacuation 7.87) a man on the pillion comes off with him, from behind him, moving as the seat was */
    const p = pillionOf(v);
    if (p && sim.dismountCrew) {
      const q = sim.dismountCrew(v, p, why), a = v.angle || 0, P0 = BK.off.pillion || { back: 0.45, up: 0.06 };
      if (q) {
        q.x = f.x - DM.cos(a) * P0.back; q.y = f.y - DM.sin(a) * P0.back; q.angle = a; q.path = []; q.posture = 'stand'; q._ph = 1;
        if (sim.launchBody) sim.launchBody(q, vx, vy, vz, { why, z: zf + P0.up, lift: Math.max(0.05, zf + P0.up - (g0 || 0)) });
        if (q.thrown) q.thrown.fromV = v.id;
      }
    }
    /* the machine goes on without him, lighter by him; nobody's hand on it */
    const k = Math.max(0.2, (b.m - BK.off.rider) / b.m);
    b.m *= k; b.Ix *= k; b.Iy *= k; b.Iz *= k;
    if (v.handDriven && sim.leaveWheel) sim.leaveWheel(v);
    v.riderOff = { id: u.id, at: sim.time, kmh, why, moved: +Math.hypot(r.x, r.y).toFixed(2) };
    b.sit = null;
    BK.stats.off++;
    if (sim.log) sim.log('ROAD', (c.name || 'The rider') + ' came off at ' + kmh + ' km/h: ' + why + '.');
    return u;
  }
  CH.bikeRiderStep = function (sim     , dt        )       {
    if (!BK.on || !sim.chassisFelt || !(dt > 0)) return;
    for (const v of sim.vehicles || []) {
      if (!v._ch || !v._ch.bike || v.editorRemoved) continue;
      { const b0 = v._ch, had = PIL.get(b0) || 0, has = pillionOf(v) ? 1 : 0;
        if (had !== has) { const k = (b0.m + (has - had) * BK.off.rider) / b0.m; b0.m *= k; b0.Ix *= k; b0.Iy *= k; b0.Iz *= k; PIL.set(b0, has); } }
      const c = riderOf(v);
      if (!c || c.condition === 'Dead') continue;
      const f = sim.chassisFelt(v, SEAT.x, SEAT.y, SEAT.z, FELT);
      if (!f) continue;
      const b = v._ch, phi = leanOf(b), O = BK.off;
      /* his place on it: how far he is from it and how fast he is moving off it, in its own axes */
      const r = b.sit || (b.sit = { x: 0, y: 0, vx: 0, vy: 0 });
      /* a man knocked out holds nothing: what is not straight down into his seat moves him, and nothing brings him back */
      const out = c.condition === 'Unconscious', H = out ? 0 : O.hold * G, fxy = Math.hypot(f.fx, f.fy);
      let ax        , ay        ;
      if (fxy > H) { const e = (fxy - H) / fxy; ax = -f.fx * e; ay = -f.fy * e; }
      else if (out) { ax = 0; ay = 0; }
      else { const w = 2 * Math.PI * O.back; ax = -w * w * r.x - 2 * w * r.vx; ay = -w * w * r.y - 2 * w * r.vy; }
      r.vx += ax * dt; r.vy += ay * dt; r.x += r.vx * dt; r.y += r.vy * dt;
      if (Math.abs(phi) > O.lean) comeOff(sim, v, c, f, r, 'it went down under him');
      else if (Math.hypot(r.x, r.y) > O.reach) comeOff(sim, v, c, f, r, out ? 'he fell from it' : 'thrown from it');
    }
  };
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'bike.rider',
    reads: ['vehicles', 'vehicles.pose'], writes: ['vehicles.crew', 'units'],
    phase: 'end', after: ['chassis'],
    when: (sim     ) => BK.on && CH.on && !!(sim.vehicles && sim.vehicles.some((v     ) => v._ch && v._ch.bike)),
    run(sim     , dt        ) { CH.bikeRiderStep(sim, dt); },
  });

  S.bike = { leanOf, noseSpeed, model: BK };
  void DM;
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* GENERATED from src/chassis.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The chassis — a vehicle on the ground is a body, not a point that is moved.

   Until now a vehicle was a point with a heading: vehicle-drive.js turned it at a fixed rate and moved it at a fixed
   acceleration, drive.js did the same from the keys, and the renderer stood it level on the ground under its centre.
   Nothing had a mass that mattered, so a tank could not fall, tip, bounce, roll over, climb, slide or be pushed. Here
   every vehicle on the ground (sim.vehicles, and the convoys' lorries in sim.transports) becomes one rigid body,
   stepped by the laws of motion, and everything that touches it is a force at a point. The pieces, each with its own
   long comment below: the body and the hand (1), wheels on springs with tyres (2), the engine, gearbox, differentials
   and tracks (3); the ground's grip and what else a body meets are chassis-ground.ts (4); the drivers drive only
   through v.ctl, the pedals and the wheel (5); the circuit is racing.ts (6).

     THE BODY       Position and velocity of the centre of gravity in the battle's axes (x east, y south, z up); the
                    attitude as a unit quaternion, body to world; the rates of turn about the body's own axes (x forward,
                    y to the right, z up), so the inertia is three fixed numbers. Newton's law moves the centre,
                    m dv/dt = F; Euler's turns the body, I dw/dt = T - w x (I w). The battle's axes are left-handed (y
                    points south), and nothing here minds: every cross product is the same formula, so the torque, the
                    turn it makes and the velocity of a point all come out in the same hand and agree with each other.
     THE STEP       Substeps of at most 1/240 s inside each battle step (eight in the usual 1/30 s). Semi-implicit, as
                    Wings' bodies are: the forces once at the substep's start, then the velocities from them, then the
                    attitude turned by the exponential map at the new rate (exact for a rate held over the substep) and
                    the position moved by the new velocity. Contact is stiff, and a step must be small beside it: a
                    corner pressed into the ground rings at about 6 Hz with its share of the body on it, 38 rad/s, and
                    a substep of 1/240 s takes a sixth of a radian of that ring; the method is stable to two.
     THE HULL       The hull is a box (the class's length, breadth and height) and the turret a box on it. Their corners
                    and the belly's grid are points that may meet the ground. A point under the ground is pushed out
                    along the ground's normal by a spring and a damper, N = k d - c dd/dt, never pulling: steel on earth
                    hardly bounces, so the damping is 0.6 of critical and a corner dropped on the ground keeps a tenth of
                    its speed. Along the ground the point holds by Dahl's friction, a bristle that gives with the point's
                    slip and holds while it is still, so a hull at rest on a slope stays where it is, and slides at mu N
                    once it is pushed past its grip (mu 0.55, steel on earth).
     THE HAND       Anything may hold a point of a body and pull it towards a place: a spring of 1 Hz with the body's
                    whole mass on it, damped at 0.7 of critical, so a tank held by one corner hangs 25 cm below the hand
                    and swings and turns about the corner as a real one would on a crane's hook. Let go, it falls. It is
                    the page's invisible hand (chassis-ui.js), and the tests' way of picking a vehicle up and dropping
                    it; the battle's other forces will be the same kind of thing (a tow, a blast).
     THE BRIDGE     The battle reads a vehicle as v.x, v.y, v.angle: the body writes them every step (the footprint's
                    centre, at the ground under it when it stands; the heading of its forward axis), with v.z, v.pitch,
                    v.roll and its quaternion v.chq for whoever draws it or sights from it; v.chk ('wheels', 'tracks'),
                    v.chw (each wheel or road wheel: its hub in the body's axes, its steer, how far it has turned, its
                    radius), v.cht (each track's travel) for the renderer; v.chd (speed along the nose in km/h, gear,
                    engine rpm, throttle) for a driver's readout. Anything else that sets v.x, v.y or v.angle (a vehicle
                    placed, unloaded, parked by a generator) is obeyed: the body is seated there, on the ground, at rest.
     THE CONTROLS   A driver, the battle's or the player's, writes v.ctl = { throttle, brake, steer (+ right), handbrake,
                    dir (1 forward, -1 reverse, 0 neutral) } and nothing else; with no v.ctl nobody is at the controls:
                    the engine is off and the handbrake on.
     SLEEP          A body that has been still for 0.8 s, with nothing holding it and nobody at its controls, sleeps:
                    it is not stepped until something wakes it. A field of parked lorries costs nothing.

   Figures: masses and sizes are the classes' own. EST: the contact's 6 Hz, its damping and the hull's mu; the hand's
   1 Hz and 0.7. S.chassisModel.on false: nothing here runs, and every vehicle is the point it was. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const DM = root.CinderDMath;
  const sqrt = Math.sqrt, abs = Math.abs;

  const CH      = {
    on: true,
    hmax: 1 / 240,                         // s: the longest substep
    g: 9.81,                               // m/s^2
    rho: 1.2,                              // kg/m^3, the air
    /* a hull point on the ground: its ring with this share of the body on it, the damping's share of critical, steel on
       earth, and the bristle's stiffness against the spring's */
    hull: { f: 6, zeta: 0.6, share: 4, mu: 0.55 },
    /* the hand: its spring with the body's whole mass on it, and its damping */
    hand: { f: 1.0, zeta: 0.7 },
    /* asleep when slower than this (m/s, rad/s) for this long (s) */
    sleep: { v: 0.04, w: 0.03, after: 0.8 },
    /* the slope is read across this far (m) */
    dx: 0.25,
    /* m: a wheel's slope is read again once it has moved this far in a battle step (contactOf; its height, and the
       heights ahead and behind it, every substep) */
    reuse: 0.03,
    stats: { bodies: 0, awake: 0, substeps: 0, ground: 0, seats: 0, moved: 0, unfit: 0 },
    /* (piece 2) a tyre's tread: its own damping's share of critical with its wheel's share of the body on it, how far past
       its peak its give may go (in multiples of the peak), and what is left of its grip sliding (of the peak) */
    tread: { zeta: 0.5, over: 3, slide: 0.8 },
    /* the shape of a tyre's grip against its slip (Pacejka's sin(C atan(B x)), the stiffness at the start kept): C, along
       and across */
    shape: { Cx: 1.65, Cy: 1.6 },
    /* the bump stop: so many times the spring, past the travel */
    bump: 10,
    /* how much of its grip a tyre loses for each multiple of its static load it carries over that (load sensitivity) */
    load: 0.08,
    /* and how much of its cornering stiffness per newton: a tyre's stiffness grows less than its load and is most at
       about twice its rated load (Pacejka's c1 sin(2 atan(Fz / c2))), so a pair whose load is shifted across loses
       stiffness, the more the more is shifted, and the axle with the stiffer anti-roll bar gives first (EST) */
    corner: 0.3,
    /* the steering's give under the tyres' aligning torque: rad of steer at a front wheel for a sideways force equal to
       its standing load (EST: 1.5 to 2 degrees a g, steering column, rack and bushes; one of the things that make a
       car understeer) */
    comply: 0.03,
    /* the battle step the chassis last ran (s); the ground's soil and the other modules read it */
    dt: 1 / 30,
    /* m/s: how fast whatever a body was put down in (the ground, a thing, another hull) is let out of it (EST: gently, as
       a lorry eased down off a jack; chassis-ground.ts uses it for things and hulls) */
    seat: 0.5,
    /* (Into the hill) where a body may be put down: only where the ground under each wheel lies within that wheel's travel
       of the plane through them all, `give` times it (past the travel the bump stop and the tyre still take some: a car
       with a wheel in a ditch stands; a lorry put down across a step its springs cannot take is one no
       driver brought there, and the chassis would meet the step as a crash at the first substep: one put down across a
       90 m face was thrown at 654 m/s). Where it cannot stand it is set down at the nearest place within `reach` m, at
       its heading, every `step` m out in rings, that it can and that no wall or other hull holds; where there is none it
       is put down clear of the ground on its highest wheels and left to fall as it would. on false: put down wherever it
       was put. Figures EST. */
    setDown: { on: true, give: 2, reach: 40, step: 2 },
    /* (fix round) how much deeper than its own approach brings it a contact may go in a substep (m): a fixed 2 mm, and the
       ground's bending under a point moving along it, half the curvature times the square of the way it moves in the
       substep, at up to 2 per metre (the battle's sharpest small hollows). Deeper than that, it has met a wall the
       ground's height does not show as one (a step's face, a bank too steep for its slope's reading) and is met as the
       face it is (FACES at hullPoint, EDGES at contactOf), never as a spring wound up in an instant. */
    grow: { m: 0.002, k: 2 },
  };
  S.chassisModel = CH;
  /* Whether a class has a turret standing on its roof (makeBody's hull, below; As it stands 7.97: hull-plan.ts lays its
     turret on the same rule) */
  CH.turreted = (cls     )          => !cls.noTurret && !!cls.turretW && !!cls.turretH && !cls.tug;
  /* (The tracks 7.28) the band's inclined runs (bandOf): its own switch, read when a body is made (S.trackBandModel) */
  CH.band = S.trackBandModel = { on: true, rho: 0.15, step: 0.4, seat: 0.004 };

  /* ---- (piece 2) the running gear of each class ---------------------------------------------------------------------

     A wheeled class: its axles (x from the hull's centre, + forward; `steer`, the angle at full lock at the axle's middle,
     rad; `front`, the axle whose brakes are the stronger and whose wheels get the anti-roll bar's first share), the half
     track (m), the wheel's radius (m) and mass with its tyre (kg), the ride's frequency (Hz) and its damping (share of
     critical), the suspension's travel (m), the belly's clearance (m), the anti-roll bars against the springs (front,
     the rest), the tyre (its peak grip on a dry made road; its cornering stiffness per newton of load, 1/rad, and its
     driving stiffness per newton, both at the start of their curves; its relaxation length, m; its rolling resistance),
     the steering's rate at the wheels (rad/s), the centre of gravity's height (m) and the air's drag (m^2). Figures in the
     band of the vehicle each class is drawn from (the Mule: the HMMWV, 3.3 m wheelbase, 37-inch tyres, 41 cm under the
     belly; the Jackal: a long-travel 4x4; the 3-tonner: a 4x4 load carrier on leaf springs; the patrol car: a police
     interceptor utility on road tyres; the Otter: an 8x8 with its front two axles steering; the airfield's bowser, crash
     tender and tug: their kinds). EST where no published figure fixes one. Piece 3 adds each one's engine and gearbox. */
  const RUN                      = {
    utility: { axles: [{ x: 1.65, steer: 0.48, front: true }, { x: -1.65 }], half: 0.91, r: 0.47, wm: 85, ride: 1.6, zeta: 0.35,
      travel: 0.32, clear: 0.41, arb: [0.5, 0.25], tyre: { mu: 0.9, Cs: 12, Ck: 18, sig: 0.6, rr: 0.015 }, steerRate: 0.7, cgz: 0.95, CdA: 2.4 },
    guntruck: { axles: [{ x: 1.72, steer: 0.5, front: true }, { x: -1.72 }], half: 0.95, r: 0.48, wm: 90, ride: 1.4, zeta: 0.35,
      travel: 0.4, clear: 0.45, arb: [0.4, 0.2], tyre: { mu: 0.9, Cs: 12, Ck: 18, sig: 0.6, rr: 0.015 }, steerRate: 0.7, cgz: 0.95, CdA: 2.3 },
    lorry: { axles: [{ x: 2.1, steer: 0.55, front: true }, { x: -1.9 }], half: 1.0, r: 0.55, wm: 140, ride: 1.8, zeta: 0.3, brakeG: 0.5,
      travel: 0.25, clear: 0.4, arb: [0.3, 0.2], tyre: { mu: 0.8, Cs: 10, Ck: 16, sig: 0.7, rr: 0.012 }, steerRate: 0.55, cgz: 1.15, CdA: 5.2 },
    patrolcar: { axles: [{ x: 1.45, steer: 0.55, front: true }, { x: -1.58 }], half: 0.85, r: 0.38, wm: 28, ride: 1.4, zeta: 0.38,
      travel: 0.2, clear: 0.2, arb: [0.6, 0.35], tyre: { mu: 1.0, Cs: 18, Ck: 22, sig: 0.45, rr: 0.011 }, steerRate: 1.1, cgz: 0.7, CdA: 1.06, abs: true },
    otter: { axles: [{ x: 3.0, steer: 0.5, front: true }, { x: 1.6, steer: 0.32, front: true }, { x: -0.6 }, { x: -2.0 }], half: 1.3, r: 0.6, wm: 230, ride: 1.4,
      zeta: 0.35, travel: 0.45, clear: 0.5, arb: [0.4, 0.25], tyre: { mu: 0.85, Cs: 10, Ck: 16, sig: 0.7, rr: 0.014 }, steerRate: 0.5, cgz: 1.4, CdA: 7.2 },
    bowser: { axles: [{ x: 2.8, steer: 0.6, front: true }, { x: -1.4 }, { x: -2.75 }], half: 1.0, r: 0.55, wm: 140, ride: 1.8, zeta: 0.3, brakeG: 0.5,
      travel: 0.25, clear: 0.35, arb: [0.3, 0.2], tyre: { mu: 0.8, Cs: 10, Ck: 16, sig: 0.7, rr: 0.012 }, steerRate: 0.5, cgz: 1.5, CdA: 6.5 },
    tender: { axles: [{ x: 3.0, steer: 0.55, front: true }, { x: -1.5 }, { x: -2.9 }], half: 1.05, r: 0.62, wm: 180, ride: 1.6, zeta: 0.32, brakeG: 0.5,
      travel: 0.3, clear: 0.45, arb: [0.35, 0.25], tyre: { mu: 0.8, Cs: 10, Ck: 16, sig: 0.7, rr: 0.012 }, steerRate: 0.5, cgz: 1.6, CdA: 7.5 },
    tug: { axles: [{ x: 1.5, steer: 0.7, front: true }, { x: -1.5 }], half: 0.85, r: 0.5, wm: 160, ride: 2.0, zeta: 0.3,
      travel: 0.12, clear: 0.2, arb: [0.4, 0.3], tyre: { mu: 0.85, Cs: 10, Ck: 16, sig: 0.6, rr: 0.012 }, steerRate: 0.6, cgz: 0.6, CdA: 2.8 },
    /* the convoys' lorries (trucks.js): the field transport a 6x6 on its three axles, the low-loader its tractor and trailer
       taken as one rigid frame on four (an articulated one is a later piece). (Built to carry) The field transport's rear
       bogie stood its axles 0.88 m apart under tyres 1.1 m across, so its tyres ran through each other: now 1.3 m apart,
       which leaves 0.2 m between them, as a 6x6's bogie does. */
    truck: { axles: [{ x: 1.87, steer: 0.55, front: true }, { x: -0.7 }, { x: -2.0 }], half: 1.0, r: 0.55, wm: 140, ride: 1.8, zeta: 0.3, brakeG: 0.5,
      travel: 0.25, clear: 0.4, arb: [0.3, 0.2], tyre: { mu: 0.8, Cs: 10, Ck: 16, sig: 0.7, rr: 0.012 }, steerRate: 0.55, cgz: 1.2, CdA: 5.5, mass: 9 },
    lowloader: { axles: [{ x: 3.04, steer: 0.5, front: true }, { x: -0.16 }, { x: -1.6 }, { x: -2.88 }], half: 1.05, r: 0.55, wm: 140, ride: 1.8, zeta: 0.3, brakeG: 0.5,
      travel: 0.2, clear: 0.35, arb: [0.3, 0.2], tyre: { mu: 0.8, Cs: 10, Ck: 16, sig: 0.7, rr: 0.012 }, steerRate: 0.45, cgz: 1.1, CdA: 6.5, mass: 22 },
    /* (articulated) A 6x4 tractor unit, 6.8 m: its front axle 1.4 m behind the bumper, its bogie's middle 3.9 m behind that
       (1.37 m between the two driven axles), its fifth wheel 0.8 m ahead of the bogie's middle at 1.2 m, so that bumper to
       kingpin is the 4.5 m that keeps the whole within 16.5 m. The semi-trailers, 13.6 m, stand on three axles 1.31 m
       apart whose middle is 7.7 m behind the kingpin, the kingpin 1.6 m behind the trailer's front; nothing steers, no
       engine (`trailer`), and their weight is shared between the axles and the kingpin (`king`, a support the springs are
       made for as an axle's, wheelsOf). The low-bed carries its deck low on two axles, its gooseneck on the kingpin.
       Figures in the band of a European 40 t artic (EST where nothing published fixes one). */
    tractor: { axles: [{ x: 2.0, steer: 0.6, front: true }, { x: -1.215 }, { x: -2.585 }], half: 1.02, r: 0.52, wm: 130, ride: 1.7, zeta: 0.3, brakeG: 0.5,
      travel: 0.22, clear: 0.3, arb: [0.35, 0.3], tyre: { mu: 0.8, Cs: 10, Ck: 16, sig: 0.7, rr: 0.008 }, steerRate: 0.55, cgz: 1.0, CdA: 6.0,
      fifth: { x: -1.1, z: 1.2 } },
    semi: { axles: [{ x: -1.19 }, { x: -2.5 }, { x: -3.81 }], half: 1.02, r: 0.53, wm: 120, ride: 1.6, zeta: 0.3, brakeG: 0.5, trailer: true,
      travel: 0.2, clear: 0.3, arb: [0.4, 0.4], tyre: { mu: 0.8, Cs: 10, Ck: 16, sig: 0.7, rr: 0.008 }, steerRate: 0, cgz: 1.6, CdA: 2.0,
      king: { x: 5.2, z: 1.2 } },
    semilow: { axles: [{ x: -2.4 }, { x: -3.75 }], half: 1.0, r: 0.42, wm: 90, ride: 1.6, zeta: 0.3, brakeG: 0.5, trailer: true,
      travel: 0.18, clear: 0.2, arb: [0.4, 0.4], tyre: { mu: 0.8, Cs: 10, Ck: 16, sig: 0.7, rr: 0.009 }, steerRate: 0, cgz: 1.1, CdA: 2.0,
      king: { x: 5.6, z: 1.2 } },

    /* Tracked classes (piece 3): road wheels along each side on torsion bars (`n` of them over the track's ground
       contact `len`, m; their radius with the track's thickness `rw`), the track centres' half-width, the pads' width
       (m, the ground pressure's), the sprocket (x, its height, its radius) and the idler at the other end, the track's
       mass a side (kg), its grip on a made road and its shear's length K (m), its internal resistance (of the weight),
       and its resistance to sliding sideways against its grip along (`lat`: Wong's lateral resistance coefficient for
       tracks, 0.5 to 0.7 of the shear grip; with the two equal a tank as long on the ground as it is wide could hardly
       turn on the spot, and the first of these did not). The Basilisk: the
       Leopard 2 band (seven road wheels of 70 cm, 4.95 m of track on the ground a side 63.5 cm wide, so 97 kPa; a rear
       sprocket; 54 cm under the belly). The Kestrel and the Merlin: the M113 and CVR(T) bands (five road wheels, front
       sprockets, the M113's 2.67 m and 38 cm, 55 kPa). */
    tank: { tracks: { n: 7, len: 4.95, rw: 0.43, half: 1.4, pad: 0.635, sprocket: [-3.3, 0.62, 0.33], idler: [3.25, 0.56, 0.3], mass: 2000,
      mu: 0.8, lat: 0.6, K: 0.025, rr: 0.035 }, ride: 1.15, zeta: 0.3, travel: 0.35, clear: 0.5, cgz: 1.05, CdA: 7.9 },
    carrier: { tracks: { n: 5, len: 2.67, rw: 0.36, half: 1.08, pad: 0.38, sprocket: [2.15, 0.5, 0.27], idler: [-2.1, 0.42, 0.25], mass: 750,
      mu: 0.75, lat: 0.6, K: 0.02, rr: 0.04 }, ride: 1.4, zeta: 0.3, travel: 0.25, clear: 0.43, cgz: 0.95, CdA: 4.8 },
    recce: { tracks: { n: 5, len: 2.5, rw: 0.32, half: 1.0, pad: 0.43, sprocket: [1.95, 0.45, 0.25], idler: [-1.95, 0.36, 0.22], mass: 450,
      mu: 0.75, lat: 0.6, K: 0.02, rr: 0.04 }, ride: 1.5, zeta: 0.3, travel: 0.25, clear: 0.35, cgz: 0.85, CdA: 4.2 },
    /* (wave 3) the landing's tracked classes (amphibians.js). The Saker: the M4 Sherman's band (the swimming one is its
       DD conversion; after Hunnicutt, Sherman, 1978, as recalled): six road wheels of 20 inches a side on three volute-
       spring bogies, 3.73 m of track on the ground 16.56 inches wide (94 kPa at its 31 t), tread 2.11 m, a front sprocket
       of 13 teeth at a 6-inch pitch, 43 cm under the belly; the volute springs had little travel (some 11 cm, EST) and
       ride stiffly. The Terrapin and the Snapper: the LVT-4 and LVT(A)-4 band, eleven small road wheels a side on
       rubber torsion springs over 3.76 m of a 0.36 m track with paddling grousers (60 kPa laden), front sprockets, 46 cm
       under the belly, a tall box (the Snapper's turret higher still). The Caiman: the AAV7's band, six road wheels on
       torsion bars over 4.1 m of a 0.53 m track (57 kPa), tread 2.74 m, front sprockets, 41 cm under the belly. Track
       masses, sprocket and idler places, ride and damping EST. */
    saker: { tracks: { n: 6, len: 3.73, rw: 0.32, half: 1.055, pad: 0.42, sprocket: [2.45, 0.75, 0.32], idler: [-2.5, 0.55, 0.27], mass: 1300,
      mu: 0.8, lat: 0.6, K: 0.025, rr: 0.04 }, ride: 1.8, zeta: 0.25, travel: 0.12, clear: 0.43, cgz: 1.1, CdA: 6.5 },
    terrapin: { tracks: { n: 11, len: 3.76, rw: 0.25, half: 1.445, pad: 0.36, sprocket: [3.3, 0.8, 0.3], idler: [-3.3, 0.7, 0.28], mass: 1100,
      mu: 0.75, lat: 0.6, K: 0.025, rr: 0.045 }, ride: 1.6, zeta: 0.3, travel: 0.12, clear: 0.46, cgz: 1.2, CdA: 7.2 },
    snapper: { tracks: { n: 11, len: 3.76, rw: 0.25, half: 1.445, pad: 0.36, sprocket: [3.3, 0.8, 0.3], idler: [-3.3, 0.7, 0.28], mass: 1100,
      mu: 0.75, lat: 0.6, K: 0.025, rr: 0.045 }, ride: 1.6, zeta: 0.3, travel: 0.12, clear: 0.46, cgz: 1.35, CdA: 8.5 },
    caiman: { tracks: { n: 6, len: 4.12, rw: 0.36, half: 1.37, pad: 0.533, sprocket: [3.1, 0.75, 0.33], idler: [-3.0, 0.7, 0.3], mass: 1600,
      mu: 0.8, lat: 0.6, K: 0.025, rr: 0.04 }, ride: 1.4, zeta: 0.3, travel: 0.3, clear: 0.41, cgz: 1.3, CdA: 9.6 },
  };

  /* (piece 3) Each class's engine and gearbox. Engine: its rated power (W) and the speed it is made at (rpm), its most
     torque (N m) and that speed, idle, the governed most; its inertia with the flywheel (kg m^2). The torque converter:
     the engine's speed with the output held still at full throttle (its stall) and the torque it multiplies there. The
     gearbox: its forward ratios, reverse, the final drive (with any hub reduction), its efficiency, the turbine's and
     gearbox's inertia (kg m^2), the shift's time (s). Which axles drive (their shares) and the differentials ('open',
     'lsd', 'locked') across each axle and between them. Ratios set so the governed speed in top gear is the vehicle's
     road speed (the Mule 113 km/h, the patrol car 240, the Basilisk 68). Figures in the band of the engines and
     transmissions of the vehicles above (the HMMWV's 6.5 litre diesel and four-speed automatic; a 300 kW petrol V6
     interceptor; a 1,100 kW tank diesel through a four-speed with hydrostatic steering). EST beyond them. */
  const ENG                      = {
    utility: { P: 142e3, rpmP: 3000, T: 515, rpmT: 1800, idle: 700, max: 3400, I: 0.7, stall: 2000, tr: 2.0, gears: [2.48, 1.48, 1.0, 0.75], rev: 2.08, final: 7.08, eff: 0.85, Itb: 0.25, shift: 0.35, drive: [0.5, 0.5], diff: 'lsd', centre: 'lsd' },
    guntruck: { P: 138e3, rpmP: 2500, T: 600, rpmT: 1500, idle: 700, max: 2800, I: 0.8, stall: 1800, tr: 2.0, gears: [3.1, 1.81, 1.41, 1.0, 0.71], rev: 4.49, final: 5.75, eff: 0.85, Itb: 0.25, shift: 0.35, drive: [0.5, 0.5], diff: 'lsd', centre: 'lsd' },
    lorry: { P: 160e3, rpmP: 2400, T: 800, rpmT: 1400, idle: 650, max: 2600, I: 1.2, stall: 1700, tr: 2.2, gears: [3.49, 1.86, 1.41, 1.0, 0.75], rev: 5.03, final: 8.0, eff: 0.84, Itb: 0.35, shift: 0.5, drive: [0.4, 0.6], diff: 'open', centre: 'locked', difflock: true },
    patrolcar: { P: 298e3, rpmP: 5500, T: 563, rpmT: 3500, idle: 700, max: 6000, I: 0.25, stall: 2600, tr: 2.1, gears: [4.17, 2.34, 1.52, 1.14, 0.87, 0.69], rev: 3.4, final: 5.17, eff: 0.88, Itb: 0.12, shift: 0.2, drive: [0.4, 0.6], diff: 'lsd', centre: 'open', abs: true },
    otter: { P: 450e3, rpmP: 2200, T: 2400, rpmT: 1500, idle: 650, max: 2400, I: 2.5, stall: 1700, tr: 2.3, gears: [4.0, 2.7, 1.9, 1.4, 1.0, 0.8, 0.65], rev: 4.0, final: 8.3, eff: 0.83, Itb: 0.6, shift: 0.5, drive: [0.25, 0.25, 0.25, 0.25], diff: 'lsd', centre: 'locked' },
    bowser: { P: 210e3, rpmP: 2200, T: 1100, rpmT: 1300, idle: 600, max: 2400, I: 1.6, stall: 1600, tr: 2.2, gears: [3.49, 1.86, 1.41, 1.0, 0.75], rev: 5.03, final: 7.0, eff: 0.84, Itb: 0.4, shift: 0.5, drive: [0, 0.5, 0.5], diff: 'open', centre: 'locked', difflock: true },
    tender: { P: 350e3, rpmP: 2100, T: 1800, rpmT: 1300, idle: 600, max: 2300, I: 2.0, stall: 1650, tr: 2.3, gears: [3.49, 1.86, 1.41, 1.0, 0.75], rev: 5.03, final: 6.6, eff: 0.84, Itb: 0.5, shift: 0.45, drive: [0.34, 0.33, 0.33], diff: 'lsd', centre: 'locked' },
    truck: { P: 240e3, rpmP: 2200, T: 1300, rpmT: 1300, idle: 600, max: 2400, I: 1.6, stall: 1600, tr: 2.3, gears: [3.49, 1.86, 1.41, 1.0, 0.75], rev: 5.03, final: 7.4, eff: 0.84, Itb: 0.4, shift: 0.5, drive: [0.34, 0.33, 0.33], diff: 'lsd', centre: 'locked' },
    lowloader: { P: 370e3, rpmP: 1900, T: 2400, rpmT: 1200, idle: 600, max: 2100, I: 2.5, stall: 1500, tr: 2.3, gears: [4.7, 3.2, 2.2, 1.6, 1.2, 1.0, 0.8], rev: 4.7, final: 6.0, eff: 0.84, Itb: 0.5, shift: 0.5, drive: [0, 0.5, 0, 0.5], diff: 'lsd', centre: 'locked' },
    tug: { P: 130e3, rpmP: 2200, T: 700, rpmT: 1400, idle: 650, max: 2400, I: 1.0, stall: 1500, tr: 2.5, gears: [4.5, 2.5, 1.5, 1.0], rev: 4.5, final: 14.8, eff: 0.82, Itb: 0.3, shift: 0.5, drive: [0.5, 0.5], diff: 'locked', centre: 'locked' },
    /* (articulated) the tractor unit: a 13-litre six of 330 kW (450 hp), 2,300 N m from 1,000 rpm, through a twelve-speed
       box (its ratios a range-change box's, 14.9 to 1) to a 3.4 rear axle ratio: 90 km/h at 1,450 rpm in top (EST, the
       band of a European 40 t tractor) */
    tractor: { P: 330e3, rpmP: 1800, T: 2300, rpmT: 1100, idle: 600, max: 2100, I: 2.2, stall: 1400, tr: 1.9, gears: [14.9, 11.6, 9.0, 7.1, 5.5, 4.3, 3.4, 2.6, 2.1, 1.6, 1.28, 1.0], rev: 13.5, final: 3.4, eff: 0.86, Itb: 0.45, shift: 0.5, drive: [0, 0.5, 0.5], diff: 'open', centre: 'locked', difflock: true },
    tank: { P: 1100e3, rpmP: 2600, T: 4700, rpmT: 1700, idle: 650, max: 2600, I: 4.0, stall: 1900, tr: 2.5, gears: [4.0, 2.3, 1.45, 1.0], rev: 3.2, final: 4.72, eff: 0.8, Itb: 2.0, shift: 0.5, steerT: 90000 },
    carrier: { P: 205e3, rpmP: 2800, T: 900, rpmT: 1800, idle: 650, max: 2800, I: 1.0, stall: 1900, tr: 2.3, gears: [3.0, 1.5, 0.85], rev: 3.0, final: 5.1, eff: 0.8, Itb: 0.4, shift: 0.5, steerT: 16000 },
    recce: { P: 142e3, rpmP: 2800, T: 640, rpmT: 1600, idle: 650, max: 2800, I: 0.8, stall: 1900, tr: 2.2, gears: [3.5, 2.0, 1.3, 0.9], rev: 3.5, final: 3.7, eff: 0.8, Itb: 0.3, shift: 0.45, steerT: 11000 },
    /* (wave 3) The 1944 classes had dry clutches and synchromesh boxes worked by hand (box 'manual': THE CLUTCH below) and
       steered by a controlled differential (steer 'diff': STEERING). The Saker: a nine-cylinder radial of 400 hp at 2,400
       rpm, 940 lb ft at 1,800 (the R975-C4); the Sherman's five speeds, 7.56, 3.11, 1.78, 1.11 and 0.73, reverse 5.65,
       through the differential's bevel (3.53) and the final drives (2.84), so 40 km/h at the governor (Hunnicutt, as
       recalled); its controlled differential turns it on some 9.4 m. The Terrapin and the Snapper: a seven-cylinder
       radial of 250 hp at 2,400 rpm (the W-670), 585 lb ft at 1,800 (EST), five speeds on the steps vehicle-voice.js
       gives them (6, 10.5, 16.5, 24 and 32 km/h at the governor), a controlled differential (9 m, EST). The Caiman: a 525
       hp turbocharged V8 at 2,800 rpm (the AAV7A1's), 1,600 N m at 2,000 (EST), four speeds through a converter (the
       steps vehicle-voice.js gives: 18, 33, 50, 73 km/h) and hydrostatic steering, so it turns on the spot. A shift by
       hand takes its time (1.2 s, double-declutching, EST); clutch and box inertias EST. */
    saker: { P: 298e3, rpmP: 2400, T: 1275, rpmT: 1800, idle: 800, max: 2450, I: 2.0, tr: 1, gears: [7.56, 3.11, 1.78, 1.11, 0.73], rev: 5.65, final: 10.0, eff: 0.85, Itb: 0.3,
      shift: 1.2, box: 'manual', clutch: 1.5, steer: 'diff', Rmin: 9.4 },
    terrapin: { P: 186e3, rpmP: 2400, T: 793, rpmT: 1800, idle: 700, max: 2450, I: 1.5, tr: 1, gears: [3.95, 2.26, 1.44, 0.99, 0.74], rev: 4.74, final: 11.5, eff: 0.85, Itb: 0.25,
      shift: 1.2, box: 'manual', clutch: 1.5, steer: 'diff', Rmin: 9 },
    snapper: { P: 186e3, rpmP: 2400, T: 793, rpmT: 1800, idle: 700, max: 2450, I: 1.5, tr: 1, gears: [3.95, 2.26, 1.44, 0.99, 0.74], rev: 4.74, final: 11.5, eff: 0.85, Itb: 0.25,
      shift: 1.2, box: 'manual', clutch: 1.5, steer: 'diff', Rmin: 9 },
    caiman: { P: 391e3, rpmP: 2800, T: 1600, rpmT: 2000, idle: 650, max: 2800, I: 1.5, stall: 1900, tr: 2.3, gears: [4.06, 2.21, 1.46, 1.0], rev: 4.87, final: 4.77, eff: 0.8, Itb: 0.5,
      shift: 0.5, steerT: 20000 },
  };
  function engOf(cls     , run     , m        )      {
    if (cls.engine) return cls.engine;
    if (ENG[cls.key]) return ENG[cls.key];
    /* a class without one: 20 kW a tonne and a four-speed geared for its road speed (EST) */
    const P = Math.max(60e3, 20e3 * m / 1000), top = Math.max(8, (cls.speed || 3) * 2.8), r = run && run.r || 0.45;
    const max = 2600, final = (max * Math.PI / 30) / (0.75 * top / r);
    return { P, rpmP: 2300, T: P / (1500 * Math.PI / 30), rpmT: 1500, idle: 650, max, I: 1, stall: 1700, tr: 2.2, gears: [3.0, 1.8, 1.2, 0.75], rev: 3.0, final,
      eff: 0.84, Itb: 0.3, shift: 0.45, drive: run && run.axles ? run.axles.map(() => 1 / run.axles.length) : null, diff: 'open', centre: 'locked' };
  }
  /* A class with no row of its own, from its size and weight: two axles a third of its length either side of the middle,
     wheels growing with its weight, a ride of 1.7 Hz (EST throughout). */
  /* Classes whose rows are written but which wait for their running gear's last piece before they are bodies: the 1944
     amphibian tractors (LVT-4 and LVT(A)-4). An LVT came in to its reef afloat, its tracks 1.9 m down and the reef's top a
     0.32 m ledge above them; a real one climbs it on the inclined run of its track from the idler, which the chassis does
     not shape yet (the band, and a sloped bow: a hull is a box), so its bow met the ledge as a wall, its tracks grounded on
     one side slewed it along the reef and back to sea, and no tractor landed its men (test-shores-59, pacific atoll,
     design-work/chassis/main/lvt2.cjs). Until the band is built they are no bodies: the step passes them by and they move
     as before the chassis (other bodies meet them as hulls without one, by their mass and speed: chassis-ground.ts). A
     hull with no running gear slid as a box under the old movers and stood short of the reef. */
  const WAIT                          = { terrapin: true, snapper: true };
  const waits = (v     )          => !CH.band.on && !!v && WAIT[v.vehicleClass] === true;
  /* (Watch it pass 7.35) a rail car is held to its line and placed along it by the rail model (railwatch.ts), and what rides
     it is chained to it: neither is a body on the ground */
  const onRails = (v     )          => !!v && (v.rail === true || v.riding != null);
  function runOf(cls     )      {
    if (cls.running) return cls.running;
    /* (articulated) a class may name another's row (the three 13.6 m semi-trailers share theirs) */
    const r = RUN[cls.key] || (cls.runKey ? RUN[cls.runKey] : null);
    if (r) return r;
    if (!cls.wheeled) return null;
    const t = cls.mass || 5, L = cls.w || 5, B = cls.d || 2.2;
    return { axles: [{ x: 0.33 * L, steer: 0.5, front: true }, { x: -0.33 * L }], half: 0.4 * B, r: Math.min(0.65, 0.32 + 0.025 * t), wm: 20 + 12 * t,
      ride: 1.7, zeta: 0.32, travel: 0.25, clear: 0.35, arb: [0.4, 0.25], tyre: { mu: 0.85, Cs: 12, Ck: 18, sig: 0.55, rr: 0.014 }, steerRate: 0.6,
      cgz: 0.42 * (cls.h || 2), CdA: 0.85 * B * (cls.h || 2) };
  }

  /* What the ground under a contact is to it, from the ground module (chassis-ground.ts, CH.soilGrip) or, without one,
     a made road: `mu` multiplies a tyre's own peak grip (a made road 1); `rr` adds to its rolling resistance (the
     ground's own: compaction, ruts); `tmu` and `tK` are a track's shear grip (of the weight) and shear length (m) there;
     `sink` how far the contact sinks in (m); `name` for the overlays and the log. */
                                                                                                
  const FIRM       = { mu: 1, rr: 0, tmu: 0.8, tK: 0.025, sink: 0, name: 'made road' };
  /* (fix round) no step's edge found yet, ahead or behind (contactOf's EDGES) */
  function noEdge()               { const e = new Float64Array(6); e.fill(NaN); return e; }

  /* A wheel on its axle: its place, its spring, its tyre and what it keeps from step to step. */
                   
                                                                                                                                            
                                                                                                                                                  
                                                                                       
                                                                
                                                                                                                       
                                                                                                                          
                                                                                                                  
                                                                                                                       
                                                                                                                             
                                                                                                                          
                                                                                                                        
                                                                                                                                      
                                                                                                                                     
                                                                                                                          
                                                                                                                                                                                    
                                                                                                                                                     
                                                                                                                                              
                                                                                                                                                   
                                                                                                          
                                                                                                                             
                                                                                                                                     
                                                                                                                              
                                                                                                                                  
                                                                                                                                 
                                                                                                                                 
                                                                                                                                       
                                                                                                                                
   

  /* ---- a body ------------------------------------------------------------------------------------------------------ */

                    
                                                                                                                                   
                                                                                                                         
                                                                                                                             
                                                                                                                                
                                                                                                                  
   
                  
                                                  
                                                                                                                                   
                                                                                                            
                                                                                                                                 
                                                                                                               
                                                                                                               
                                                                     
                                                                                   
                                       
                                                                    
                                                                               
                                                                                                           
                  
                                                                                                         
                
                                   
                                                                                              
              
                                                                                                                     
                                                                                                       
                                                                                                                  
                                                                                                                                                             
                                                                                                                         
                                                                       
                                                                                                   
                                                                                       
                                                                                                                                
                                                                                                 
                                                                                                                                               
                                                                                                                                      
                                                                                                                                   
                                                                                                               
                                                                                                 
                                                                                                                    
                                                                                                                              
                                                                                                                           
                                                                                                                               
                                                                                           
                                                                                                               
                                                                                                                      
                                                                                                      
                                                                                                          
                                                                                                              
             
                                                                                                                      
                                                 
                                                                                                                           
                                                                           
                                            
                                                                                                                   
                                                                                                                      
                                               
                
   

  /* The class's box and mass, and where its weight is. A vehicle's weight is low in it (the floor, the engine, the
     armour's lower plates): the centre of gravity at 0.4 of the hull's height (EST; a laden lorry's is higher). */
  /* What a ground body is built from: a vehicle's class, or a convoy lorry's (trucks.js), with the mass its row gives. */
  function classOf(sim     , v     )      {
    if (v.transport) {
      const t = sim.truckClass ? sim.truckClass(v) : null;
      if (!t) return { key: 'truck', w: v.w || 5.5, d: v.d || 2.5, h: v.h || 2.6, mass: 9, wheeled: true, noTurret: true, lorry: true };
      return { ...t, mass: (RUN[t.key] && RUN[t.key].mass) || 9, wheeled: true, noTurret: true, lorry: true };
    }
    return (sim.vehicleClass && sim.vehicleClass(v)) || {};
  }
  /* A lorry is on the ground when it is not a boat, an aircraft or gone. */
  function groundTransport(t     )          { return !t.departed && !t.editorRemoved && !t.air && !t.landingCraft && !t.boat && !t.aircraft; }
  function makeBody(sim     , v     )       {
    const cls = classOf(sim, v);
    const L = v.w || cls.w || 4.6, B = v.d || cls.d || 2.6, H = v.h || cls.h || 2.05;
    /* (Built to carry) A load carrier with a build sheet (lorry.ts) weighs what its parts and what is aboard weigh, its
       centre of mass where they put it (a forward-control lorry's forward and low, over its cab and engine), and turns as
       their masses spread about it; its springs are made for it laden (LB.dm, below). Any other class as before. */
    const LB = S.lorryModel && S.lorryModel.bodyOf ? S.lorryModel.bodyOf(sim, v, cls) : null;
    /* (Mount up 7.150) and the passengers aboard (doorway.ts CH.aboardKg), so it is seated settled under them */
    const m = LB ? LB.m : (cls.mass || 10) * 1000 + (CH.aboardKg ? CH.aboardKg(sim, v) : 0);
    const run = runOf(cls);
    const cgz = LB ? LB.cz : run && run.cgz != null ? run.cgz : 0.4 * H;
    /* A solid box's inertia, 0.9 of it: a hull is a shell with its heavy things low and in the middle (EST). */
    const kI = 0.9;
    /* (the bike) a class may give its own (a motorcycle and its rider are no box: its mass is along its middle, its bars
       and its rider's arms all that stands out; a box as wide as its bars turned it twice as slowly as it turns) */
    const Ix = LB ? LB.Ix : run && run.inertia ? run.inertia[0] : kI * m * (B * B + H * H) / 12, Iy = LB ? LB.Iy : run && run.inertia ? run.inertia[1] : kI * m * (L * L + H * H) / 12, Iz = LB ? LB.Iz : run && run.inertia ? run.inertia[2] : kI * m * (L * L + B * B) / 12;
    const pts           = [];
    const add = (bx        , by        , bz        , turret         ) => pts.push({ bx, by, bz, zx: 0, zy: 0, zz: 0, clear: 0, at: -1, turret, a0: 0,
      d0: 0, face: false, ex: 0, ey: 0, ez: 0, nx: 0, ny: 0, nz: 1, fx0: 0, fy0: 0, lx: 0, ly: 0, lz: 0, lt: NaN });
    /* The hull as it is drawn (gl-world.js glTankParts): its floor hz up from the running gear's foot, its roof half a
       metre under the class's height where a turret stands on it (the turret makes up the rest), the class's height
       where none does (a lorry's cab and tilt); 0.94 of the length and 0.86 of the breadth, the running gear outside
       it. The hand takes hold of this box, and an overturned vehicle rests on it. */
    const turreted = CH.turreted(cls);
    const hz = cls.wheeled || cls.lorry ? 0.7 : 0.55, roof = turreted ? Math.max(hz + 0.4, H - 0.5) : H;
    const hl = 0.47 * L, hb = 0.43 * B;
    /* the belly's grid: corners, the middles of its edges, and its centre (a ridge under the middle of it); on wheels, at
       its clearance over the ground the tyres stand on */
    const belly = run ? run.clear : 0;
    if (CH.band.on && run && run.tracks) {
      /* (The tracks 7.28) a tracked hull's ends are its glacis and its tail plate, sloping up from the belly over the end
         road wheels to the nose and the tail, which stand a little above the top of the idler or sprocket at that end (EST
         0.15 m, as on the hulls these are drawn from: a Leopard 2's nose plate over its idler, an M113's over its sprocket),
         with a point half way up each slope. Before, the belly ran flat to the box's ends, so a wall a little over the belly
         met the hull's corner ahead of the track and a Basilisk was held at a 0.7 m wall it should climb (it climbs about 1 m:
         a Leopard 2's is 1.1). */
      const T = run.tracks, xb = T.len / 2;
      for (const fx of [-1, 0, 1]) for (const fy of [-0.5, 0, 0.5]) add(fx * xb, fy * B, belly, false);
      for (const sg of [1, -1]) {
        const e = T.sprocket[0] * sg > 0 ? T.sprocket : T.idler, zn = Math.max(belly + 0.1, e[1] + e[2] + 0.15);
        for (const fy of [-0.5, 0.5]) { add(sg * L / 2, fy * B, zn, false); add(sg * (xb + L / 2) / 2, fy * B, (belly + zn) / 2, false); }
      }
    } else if (run && run.points) {
      /* (the bike) a body whose own points are given (a motorcycle: its belly down its middle, its footpegs, its fairing's
         lower edge, its bars' ends and its seat: where it first touches the ground leaned over, some 52 to 56 degrees, not
         the corners of a box as wide as its bars) */
      for (const q of run.points) add(q[0], q[1], q[2], false);
    } else for (const fx of [-0.5, 0, 0.5]) for (const fy of [-0.5, 0, 0.5]) add(fx * L, fy * B, belly, false);
    /* the roof's corners */
    if (!(run && run.points)) for (const fx of [-1, 1]) for (const fy of [-1, 1]) add(fx * hl, fy * hb, roof, false);
    /* the turret's roof, where it has one (its corners turn with it: read at each step) */
    if (turreted) {
      const tz = (cls.turretZ || H * 0.8) + (cls.turretH || 0.4);
      for (const fx of [-0.5, 0.5]) for (const fy of [-0.5, 0.5]) add(fx * cls.turretW, fy * cls.turretD, tz, true);
    }
    /* where a hand may take hold: the roof's corners and the middles of its edges, and the hull's lower corners */
    const grips             = [];
    for (const fx of [-1, 1]) for (const fy of [-1, 1]) grips.push([fx * hl, fy * hb, roof], [fx * hl, fy * hb, hz]);
    grips.push([hl, 0, roof], [-hl, 0, roof], [0, hb, roof], [0, -hb, roof]);
    /* A hull point's spring: its share of the body ringing at f, so a box landing flat on four corners rings at f and
       one on a single corner faster, never past what the substep holds. */
    const w = 2 * Math.PI * CH.hull.f, share = m / CH.hull.share;
    const k = share * w * w, c = 2 * CH.hull.zeta * sqrt(k * share);
    const b       = {
      m, Ix, Iy, Iz, bike: !!(run && run.single), bal: null, sit: null, cgx: LB ? LB.cx : 0, cgy: LB ? LB.cy : 0, cgz, L, B, H,
      px: 0, py: 0, pz: 0, vx: 0, vy: 0, vz: 0, qw: 1, qx: 0, qy: 0, qz: 0, wx: 0, wy: 0, wz: 0,
      R: [1, 0, 0, 0, 1, 0, 0, 0, 1], pts, k, c, kt: k, ct: c, run: run || null,
      /* the air's drag: a blunt box, Cd about 0.9 on its front (EST) */
      CdA: (cls.CdA != null ? cls.CdA : 0.9 * B * H),
      asleep: false, still: 0, wx0: NaN, wy0: NaN, wa0: NaN, t: 0, pen: 0, grips, roof,
      wheels: [], xr: 0, steerRate: 0, share: m, drive: null, abs: !!(run && run.abs), tracks: null, eng: null, pow: 1, steerI: 0, pivot: false, meanI: 0, bp: 0, seatT: 0,
      cls, turnT: -1, ta0: NaN,
      ax: 0, ay: 0, az: 0, alx: 0, aly: 0, alz: 0, fpk: CH.g, feltT: -1,
      ctl: null, joints: [], lock: null, s0: new Float64Array(6),
      hold0: 0, push0: 0, lost: null, edgeT: -1e9, hmu: CH.hull.mu,
      /* (7.28) every body and every wheel made with the same fields, so the engine keeps one shape of each (a field
         added to some later made every wheel's and body's reads in the step slower: 82 to 111 us a body-step) */
      nDraw: -1, ma: null,
    };
    if (run && run.tracks) tracksOf(b, run);
    else if (run && LB) {
      /* the springs made for the laden lorry (each corner's share of its weight laden, at the ride's frequency), then
         the lorry as it is put on them: empty, it stands higher on them and rides stiffer, as an empty lorry does */
      b.m = LB.dm; b.cgx = LB.dcx; b.cgz = LB.dcz;
      wheelsOf(b, run);
      b.m = m; b.cgx = LB.cx; b.cgz = LB.cz; b.share = m / Math.max(1, b.wheels.length);
    } else if (run) wheelsOf(b, run);
    if (run && run.CdA != null) b.CdA = run.CdA;
    /* (articulated) a trailer has no engine: it is drawn */
    if (run && !run.trailer) { const P = engOf(cls, run, m); b.eng = makeEngine(b, P, run); if (P.abs) b.abs = true; }
    return b;
  }

  /* (piece 2) The wheels. Each carries the share of the weight its place gives it: equal springs under a rigid body share
     its weight as a straight line along it, F_i = a + b x_i, with sum F = m g and sum F x = m g x_cg. Its spring is the one
     that rings at the ride's frequency under that share, k = (F/g) (2 pi f)^2, so a heavier corner has a stiffer spring
     and every corner of a vehicle rides alike; at rest it is compressed F/k (9.7 cm at 1.6 Hz), and the hub stands the
     wheel's radius over the ground, which is where the datum is.
     The brakes are shared as a car's maker shares them: by the load each axle carries when the car stops hard (0.8 g,
     EST), not standing, because under braking the weight goes forward, m a h over the springs' spread, and a rear wheel
     braked for its standing load locks first and the car comes round. Each wheel can be braked to 1.3 times what locks
     it on a dry road at that load, the rear's 0.85 of that (the proportioning valve), so the fronts lock first. */
  function wheelsOf(b      , run     )       {
    const xs           = [];
    for (const ax of run.axles) xs.push(ax.x, ax.x);
    /* (articulated) a semi-trailer's kingpin is a support as its axles are: its weight is shared between them and the
       fifth wheel under its nose, and its springs and brakes are made for what its axles carry, not for all of it */
    if (run.king) xs.push(run.king.x, run.king.x);
    const n = xs.length;
    let sx = 0, sxx = 0;
    for (const x of xs) { sx += x; sxx += x * x; }
    const mg = b.m * CH.g, det = n * sxx - sx * sx;
    const A = det ? (mg * sxx - mg * b.cgx * sx) / det : mg / n, Bc = det ? (n * mg * b.cgx - sx * mg) / det : 0;
    /* the load a hard stop puts on each wheel: the pitch moment m a h shared by the springs' spread, as the weight is.
       (the hill round) A hard stop is the vehicle's own: run.brakeG, 0.8 g if it says nothing. A lorry's brakes are laid
       out for the half g a laden lorry stops at on a dry road (the front axle locking first only from there up, as the
       regulations' bands ask, EST); laid out for 0.8 g, the low-loader's four axles had 35, 17, 11 and 5 kNm a wheel on
       loads of 32 kN each, its front locked at a fifth of the pedal, the driver eased it all for the lock and it came
       into a hairpin at 35 km/h it meant to take at 20 (design-work/haul/lowprobe.cjs). */
    const xm = sx / n, spread = sxx - n * xm * xm, Mb = b.m * (run.brakeG != null ? run.brakeG : 0.8) * CH.g * b.cgz;
    const T = run.tyre, om = 2 * Math.PI * run.ride;
    let i = 0, steered = 0, xr = 0, nr = 0;
    run.axles.forEach((ax     , ai        ) => {
      if (ax.steer) steered++; else { xr += ax.x; nr++; }
      for (const side of [-1, 1]) {
        const N0 = Math.max(0.05 * mg / n, A + Bc * ax.x), mc = N0 / CH.g;
        const k = mc * om * om, c = 2 * run.zeta * sqrt(k * mc), s0 = N0 / k;
        const Nb = Math.max(0.15 * N0, N0 + (spread > 1e-9 ? Mb * (ax.x - xm) / spread : 0));
        b.wheels.push({
          x: ax.x, y: side * run.half, r: run.r, I: 0.6 * run.wm * run.r * run.r, Ie: 0.6 * run.wm * run.r * run.r,
          k, c, travel: Math.max(run.travel, s0 * 1.4), droop: run.r - s0, arb: (ax.front ? run.arb[0] : run.arb[1]) * k,
          steer: ax.steer || 0, brake: 1.3 * T.mu * Nb * run.r * (ax.front ? 1 : 0.85), axle: ai, side, pair: side < 0 ? i + 1 : i - 1, N0,
          mu: T.mu, Cs: T.Cs, Ck: T.Ck, sig: T.sig, rr: T.rr, disc: !!run.single, rc: run.single ? (T.rc || 0) : 0, Cg: T.Cg || 0, edge: run.single ? (T.edge || 0) : 0, sr: 0,
          w: 0, a: 0, u: 0, l: 0, s: s0, d: 0, N: N0, slip: 0, sa: 0, on: true, bw: Math.min(0.45, 0.22 + 0.25 * run.r), bl: 0.45 * run.r, g: FIRM,
          front: !!ax.front, ab: 1, zr: 0, dc: 0, fx: 0, fy: 0, sl0: 0, a0: 0, cl: 0, clT: 0, vx0: 0, vy0: 0,
          gT: NaN, gx: NaN, gy: NaN, gS: NaN, gzx: 0, gzy: 0, gz: 0, sk: 0, ce: noEdge(), wd: new Float64Array(2), lead: true, band: false, nb: null,
        });
        i++;
      }
    });
    /* the turning circle's centre is on the line of the axles that do not steer (their middle), or the last axle's */
    b.xr = nr ? xr / nr : run.axles[run.axles.length - 1].x;
    b.steerRate = run.steerRate || 0.6;
    b.share = b.m / n;
  }

  function matrix(b      )       {
    const w = b.qw, x = b.qx, y = b.qy, z = b.qz, R = b.R;
    R[0] = 1 - 2 * (y * y + z * z); R[1] = 2 * (x * y - w * z); R[2] = 2 * (x * z + w * y);
    R[3] = 2 * (x * y + w * z); R[4] = 1 - 2 * (x * x + z * z); R[5] = 2 * (y * z - w * x);
    R[6] = 2 * (x * z - w * y); R[7] = 2 * (y * z + w * x); R[8] = 1 - 2 * (x * x + y * y);
  }
  /* The quaternion of a rotation matrix (Shepperd's: from its largest diagonal term, so it never divides by a small one). */
  function fromMatrix(b      , R          )       {
    const t = R[0] + R[4] + R[8];
    let w, x, y, z;
    if (t > 0) { const s = sqrt(t + 1) * 2; w = 0.25 * s; x = (R[7] - R[5]) / s; y = (R[2] - R[6]) / s; z = (R[3] - R[1]) / s; }
    else if (R[0] > R[4] && R[0] > R[8]) { const s = sqrt(1 + R[0] - R[4] - R[8]) * 2; w = (R[7] - R[5]) / s; x = 0.25 * s; y = (R[1] + R[3]) / s; z = (R[2] + R[6]) / s; }
    else if (R[4] > R[8]) { const s = sqrt(1 + R[4] - R[0] - R[8]) * 2; w = (R[2] - R[6]) / s; x = (R[1] + R[3]) / s; y = 0.25 * s; z = (R[5] + R[7]) / s; }
    else { const s = sqrt(1 + R[8] - R[0] - R[4]) * 2; w = (R[3] - R[1]) / s; x = (R[2] + R[6]) / s; y = (R[5] + R[7]) / s; z = 0.25 * s; }
    const n = sqrt(w * w + x * x + y * y + z * z);
    b.qw = w / n; b.qx = x / n; b.qy = y / n; b.qz = z / n;
    matrix(b);
  }

  /* ---- the ground ------------------------------------------------------------------------------------------------- */

  /* The ground's height, and its normal from the slope read a quarter of a metre either way. */
  const G = { z: 0, nx: 0, ny: 0, nz: 1 };
  /* (The motorway) the height the asking body is at: its centre of gravity's, set as each body is stepped or seated. Where
     the battle has decks (decks.ts), a point under a deck whose body is up on it stands on the deck; a body down on the
     road under it, on the road. NaN: the ground. */
  let LVZ = NaN;
  function groundZ(sim     , x        , y        )         {
    CH.stats.ground++;
    const z = sim.heightAt ? sim.heightAt(x, y) : 0;
    if (sim.decks && LVZ === LVZ) { const d = sim.deckAt(x, y, LVZ); if (d === d && d > z) return d; }
    return z;
  }
  /* The ground's slope across a point, from the heights a little to either side. Where the ground bends down there (a
     ditch's lip, a crest, a bank's top) the gentler of the two sides, or level where they fall away from each other
     (the numerical analysts' minmod): the steeper side's plane, carried back over the point, would stand in the air
     over the ground the contact is really on, and a wheel or a corner on a lip would be thrown off a wall that is not
     there (a Basilisk at 2.7 m/s was kicked to 8 at a ditch's edge, its idler 33 cm into a phantom). Where it bends up
     (a hollow, a ditch's floor) the mean of the two, and the search for a step finds the wall rising beside. */
  function slope(zb        , z0        , zf        , d        )         {
    const gb = (z0 - zb) / d, gf = (zf - z0) / d;
    if (gf < gb) return gf * gb <= 0 ? 0 : abs(gf) < abs(gb) ? gf : gb;
    return 0.5 * (gf + gb);
  }
  function groundAt(sim     , x        , y        )           {
    const d = CH.dx, z = groundZ(sim, x, y);
    const zx = slope(groundZ(sim, x - d, y), z, groundZ(sim, x + d, y), d), zy = slope(groundZ(sim, x, y - d), z, groundZ(sim, x, y + d), d);
    const n = sqrt(zx * zx + zy * zy + 1);
    G.z = z; G.nx = -zx / n; G.ny = -zy / n; G.nz = 1 / n;
    return G;
  }

  /* ---- seating a body where the battle put the vehicle --------------------------------------------------------------- */

  /* (Into the hill) How far the ground under a body's running gear, put down at (x, y) on heading (ca, sa), stands off the
     plane through it, as a share of each wheel's travel: the most of them (<= CH.setDown.give: its springs take it).
     The plane is the unweighted least squares one through the ground under each wheel (a track's road wheels); a body
     with fewer than three is not judged (0). */
  const FIT = { e: []             };
  function misfit(sim     , b      , x        , y        , ca        , sa        )         {
    const ws          = [];
    if (b.tracks) { for (const Tk of b.tracks) for (let k = 0; k < Tk.idx.length - 2; k++) ws.push(b.wheels[Tk.idx[k]]); }
    else for (const W of b.wheels) ws.push(W);
    if (ws.length < 3) return 0;
    let n = 0, Sf = 0, Sr = 0, Sz = 0, Sff = 0, Srr = 0, Sfr = 0, Sfz = 0, Srz = 0;
    const zs = FIT.e; zs.length = 0;
    for (const W of ws) {
      const z = groundZ(sim, x + ca * W.x - sa * W.y, y + sa * W.x + ca * W.y); zs.push(z);
      n++; Sf += W.x; Sr += W.y; Sz += z; Sff += W.x * W.x; Srr += W.y * W.y; Sfr += W.x * W.y; Sfz += W.x * z; Srz += W.y * z;
    }
    const det = n * (Sff * Srr - Sfr * Sfr) - Sf * (Sf * Srr - Sfr * Sr) + Sr * (Sf * Sfr - Sff * Sr);
    let c0 = Sz / n, c1 = 0, c2 = 0;
    if (abs(det) > 1e-9 * n * n * n) {
      c0 = (Sz * (Sff * Srr - Sfr * Sfr) - Sf * (Sfz * Srr - Sfr * Srz) + Sr * (Sfz * Sfr - Sff * Srz)) / det;
      c1 = (n * (Sfz * Srr - Sfr * Srz) - Sz * (Sf * Srr - Sfr * Sr) + Sr * (Sf * Srz - Sfz * Sr)) / det;
      c2 = (n * (Sff * Srz - Sfz * Sfr) - Sf * (Sf * Srz - Sfz * Sr) + Sz * (Sf * Sfr - Sff * Sr)) / det;
    }
    let worst = 0;
    for (let i = 0; i < ws.length; i++) {
      const W = ws[i], e = abs(zs[i] - (c0 + c1 * W.x + c2 * W.y)) / Math.max(W.travel, 0.1);
      if (!(e <= worst)) worst = e;            // (a NaN ground is the worst of all)
    }
    return worst;
  }
  /* Whether a body put down at (x, y) on heading (ca, sa) stands clear of the battle's walls and of every other hull: its
     corners, the middles of its sides and its middle, and each other hull's the same against it. */
  function clearAt(sim     , v     , b      , x        , y        , ca        , sa        )          {
    const hl = b.L / 2, hb = b.B / 2, pts = [[0, 0], [hl, hb], [hl, -hb], [-hl, hb], [-hl, -hb], [hl, 0], [-hl, 0], [0, hb], [0, -hb]];
    if (sim.blocked) for (const [f, r] of pts) if (sim.blocked(x + ca * f - sa * r, y + sa * f + ca * r, 0.3)) return false;
    const inBox = (px        , py        , ox        , oy        , c        , s        , L        , B        ) => {
      const dx = px - ox, dy = py - oy; return abs(dx * c + dy * s) < L && abs(-dx * s + dy * c) < B; };
    for (const o of sim.vehicles || []) {
      if (!o || o === v || o.editorRemoved || o.departed || !Number.isFinite(o.x) || !Number.isFinite(o.y)) continue;
      const oL = (o._ch ? o._ch.L : o.w || 4) / 2, oB = (o._ch ? o._ch.B : o.d || 2) / 2;
      if (abs(o.x - x) > hl + hb + oL + oB || abs(o.y - y) > hl + hb + oL + oB) continue;
      const oc = DM.cos(o.angle || 0), os = DM.sin(o.angle || 0);
      for (const [f, r] of pts) if (inBox(x + ca * f - sa * r, y + sa * f + ca * r, o.x, o.y, oc, os, oL, oB)) return false;
      for (const [f, r] of [[0, 0], [oL, oB], [oL, -oB], [-oL, oB], [-oL, -oB]]) if (inBox(o.x + oc * f - os * r, o.y + os * f + oc * r, x, y, ca, sa, hl, hb)) return false;
    }
    return true;
  }
  /* Where it is put down (CH.setDown): where the battle put it if its springs take the ground there, else the nearest
     place out in rings that they do and that is clear; null where there is none within reach. */
  function setDownAt(sim     , v     , b      , ca        , sa        )                  {
    const SD = CH.setDown;
    if (misfit(sim, b, v.x, v.y, ca, sa) <= SD.give) return [v.x, v.y];
    const W = sim.map ? sim.map.w : Infinity, H = sim.map ? sim.map.h : Infinity, m = Math.max(b.L, b.B) / 2 + 1;
    for (let rr = SD.step; rr <= SD.reach + 1e-9; rr += SD.step) {
      const k = Math.max(8, Math.round(2 * Math.PI * rr / SD.step));
      for (let j = 0; j < k; j++) {
        const t = 2 * Math.PI * j / k, x = v.x + rr * Math.cos(t), y = v.y + rr * Math.sin(t);
        if (x < m || y < m || x > W - m || y > H - m) continue;
        if (misfit(sim, b, x, y, ca, sa) <= SD.give && clearAt(sim, v, b, x, y, ca, sa)) return [x, y];
      }
    }
    return null;
  }

  /* On the ground under it, along the slope there, at rest. The slope is the plane that fits best (least squares) the
     ground under its running gear (each wheel, each of a track's road wheels), so a lorry put down on uneven snow
     stands on its wheels as they would come to rest, not tilted by the ground under the box's sides; a body with no
     running gear by the box's four sides and its middle, and its datum then on the highest of the middle and their mean
     (a box on a hump sits on it, not in it). Whatever of it is still in the ground (a hull point under a hump, a wheel
     past its bump stop) is let out gently: that much of its depth is not pushed against, and the allowance shrinks at
     CH.seat m/s, so the body rises out of it at no more than that (before, a Mule put down on rough ground jumped at 1.3
     m/s, and the battle's lorries on snow rolled 12 degrees). */
  function seat(sim     , v     , b      )       {
    CH.stats.seats++;
    /* (The motorway) put down where it stands: on a deck if it was put there (v.z over the deck's level), else the ground */
    LVZ = v.z != null && v.z === v.z ? v.z + 0.5 : NaN;
    /* (Open water) a ship is put down afloat, at the draught her weight gives her (hull.ts), not on the sea's bottom */
    if (b.cls && b.cls.ship && CH.seatAfloat) { CH.seatAfloat(sim, v, b); return; }
    const a = v.angle || 0, ca = DM.cos(a), sa = DM.sin(a), hl = b.L / 2, hb = b.B / 2;
    /* (Into the hill) put down where its springs take the ground (CH.setDown), or nowhere it could stand: then clear of
       the ground on its highest wheels, below */
    let unfit = false;
    if (CH.setDown && CH.setDown.on && b.wheels.length >= 3) {
      const p = setDownAt(sim, v, b, ca, sa);
      if (!p) { unfit = true; CH.stats.unfit++; }
      else if (p[0] !== v.x || p[1] !== v.y) { v.x = p[0]; v.y = p[1]; CH.stats.moved++; }
    }
    /* (each wheel weighed by its spring: where the springs, each compressed by how far the ground under it stands from
       the plane, carry the weight with no moment left over, which is where the body would come to rest on them) */
    /* (and where the ground gives, at the depth each wheel's contact sinks to: on snow a lorry stands 17 cm down in it,
       and put down on top it fell that far at 1.2 m/s) */
    let nP = 0, Sw = 0, Sf = 0, Sr = 0, Sz = 0, Sff = 0, Srr = 0, Sfr = 0, Sfz = 0, Srz = 0, zMid = 0;
    for (const W of b.wheels) soilOf(sim, b, W, v.x + ca * W.x - sa * W.y, v.y + sa * W.x + ca * W.y);
    const at = (f        , r        , w        , W        )         => {
      const z = groundZ(sim, v.x + ca * f - sa * r, v.y + sa * f + ca * r) - (W ? W.g.sink : 0);
      nP++; Sw += w; Sf += w * f; Sr += w * r; Sz += w * z; Sff += w * f * f; Srr += w * r * r; Sfr += w * f * r; Sfz += w * f * z; Srz += w * r * z;
      return z;
    };
    if (b.tracks) { for (const Tk of b.tracks) for (let k = 0; k < Tk.idx.length - 2; k++) { const W = b.wheels[Tk.idx[k]]; at(W.x, W.y, W.k, W); } }
    else for (const W of b.wheels) at(W.x, W.y, W.k, W);
    const geared = nP >= 3;
    if (!geared) { nP = 0; Sw = Sf = Sr = Sz = Sff = Srr = Sfr = Sfz = Srz = 0; at(hl, 0, 1); at(-hl, 0, 1); at(0, hb, 1); at(0, -hb, 1); zMid = at(0, 0, 1); }
    /* z = c0 + c1 f + c2 r, by the normal equations */
    const m00 = Sw, m01 = Sf, m02 = Sr, m11 = Sff, m12 = Sfr, m22 = Srr;
    const det = m00 * (m11 * m22 - m12 * m12) - m01 * (m01 * m22 - m12 * m02) + m02 * (m01 * m12 - m11 * m02);
    let c0 = Sz / Sw, c1 = 0, c2 = 0;
    if (abs(det) > 1e-9 * Sw * Sw * Sw) {
      c0 = (Sz * (m11 * m22 - m12 * m12) - m01 * (Sfz * m22 - m12 * Srz) + m02 * (Sfz * m12 - m11 * Srz)) / det;
      c1 = (m00 * (Sfz * m22 - m12 * Srz) - Sz * (m01 * m22 - m12 * m02) + m02 * (m01 * Srz - Sfz * m02)) / det;
      c2 = (m00 * (m11 * Srz - Sfz * m12) - m01 * (m01 * Srz - Sfz * m02) + Sz * (m01 * m12 - m11 * m02)) / det;
    }
    /* forward along the slope, right across it, up their cross product; right made square to the two */
    const pose = (z0        , sf        , sr        )       => {
      let fx = ca, fy = sa, fz = sf;
      let n = sqrt(fx * fx + fy * fy + fz * fz); fx /= n; fy /= n; fz /= n;
      let rx = -sa, ry = ca, rz = sr;
      let ux = fy * rz - fz * ry, uy = fz * rx - fx * rz, uz = fx * ry - fy * rx;
      n = sqrt(ux * ux + uy * uy + uz * uz); ux /= n; uy /= n; uz /= n;
      rx = uy * fz - uz * fy; ry = uz * fx - ux * fz; rz = ux * fy - uy * fx;
      fromMatrix(b, [fx, rx, ux, fy, ry, uy, fz, rz, uz]);
      const Q = b.R;
      b.px = v.x + Q[0] * b.cgx + Q[1] * b.cgy + Q[2] * b.cgz;
      b.py = v.y + Q[3] * b.cgx + Q[4] * b.cgy + Q[5] * b.cgz;
      b.pz = z0 + Q[6] * b.cgx + Q[7] * b.cgy + Q[8] * b.cgz;
    };
    pose(geared ? c0 : Math.max(zMid, c0), c1, c2);
    /* (Into the hill) where it cannot stand, its plane raised until no wheel is under the ground: it rests on its highest,
       and what it does then is the chassis's own (it tips, it falls), not a body thrown out of the ground */
    if (unfit && geared) {
      let up = 0;
      for (const W of b.wheels) { const e = groundZ(sim, v.x + ca * W.x - sa * W.y, v.y + sa * W.x + ca * W.y) - (c0 + c1 * W.x + c2 * W.y); if (e > up) up = e; }
      c0 += up; pose(c0, c1, c2);
    }
    /* The tyre meets the ground as the contact finds it (its plane under the hub, a step just ahead or behind), not as the
       height under the hub says: so the wheels' own compressions are read, and the plane moved by the spring-weighed fit
       of how far each is from its static one, until they carry the weight with no moment left (twice or three times). */
    if (geared && !unfit) for (let it = 0; it < 3; it++) {
      let w0 = 0, wf = 0, wr = 0, e0 = 0, ef = 0, er = 0, ff = 0, rr = 0, fr = 0;
      for (const W of b.wheels) {
        if (b.tracks && W.travel <= 0.07) continue;
        W.s = W.N0 / W.k; W.on = true; W.cl = 0; W.gS = NaN; W.ce.fill(NaN); W.wd.fill(0);
        contactOf(sim, b, W, 0);
        const e = (W.on ? W.s : 0) - W.N0 / W.k, k = W.k;
        w0 += k; wf += k * W.x; wr += k * W.y; e0 += k * e; ef += k * W.x * e; er += k * W.y * e; ff += k * W.x * W.x; rr += k * W.y * W.y; fr += k * W.x * W.y;
      }
      const dt3 = w0 * (ff * rr - fr * fr) - wf * (wf * rr - fr * wr) + wr * (wf * fr - ff * wr);
      if (!(abs(dt3) > 1e-9 * w0 * w0 * w0)) break;
      const d0 = (e0 * (ff * rr - fr * fr) - wf * (ef * rr - fr * er) + wr * (ef * fr - ff * er)) / dt3;
      const d1 = (w0 * (ef * rr - fr * er) - e0 * (wf * rr - fr * wr) + wr * (wf * er - ef * wr)) / dt3;
      const d2 = (w0 * (ff * er - ef * fr) - wf * (wf * er - ef * wr) + e0 * (wf * fr - ff * wr)) / dt3;
      if (abs(d0) < 0.002 && abs(d1) < 0.001 && abs(d2) < 0.001) break;
      /* a wheel compressed more than its static stands the body higher there */
      c0 += d0; c1 += d1; c2 += d2;
      pose(c0, c1, c2);
    }
    const R = b.R;
    b.vx = b.vy = b.vz = 0; b.wx = b.wy = b.wz = 0;
    b.seatT = b.t;
    /* (the ground module's barrel keeps how far it stood over the ground: put down elsewhere, that is forgotten) */
    if (b.gnd && b.gnd.bcl) b.gnd.bcl.fill(0);
    /* what is still in the ground, let out gently */
    for (const p of b.pts) {
      p.zx = p.zy = p.zz = 0; p.at = -1; p.face = false; p.lt = NaN;
      const w = pointOf(b, p.bx, p.by, p.bz), dz = groundZ(sim, w.x, w.y) - w.z, dep = dz * R[8];
      p.a0 = dep > 0.005 ? dep : 0;
      /* (as deep as it was put down: no face is looked for where it was set into the ground) */
      p.d0 = dz > 0 ? dz : 0;
    }
    for (const W of b.wheels) {
      W.w = 0; W.u = 0; W.l = 0; W.d = 0; W.s = W.N0 / W.k; W.N = W.N0; W.on = true; W.a0 = 0; W.cl = 0; W.gS = NaN; W.ce.fill(NaN); W.wd.fill(0);
      /* each wheel at the compression the ground under it gives (the bump stop's share past its travel let out) */
      contactOf(sim, b, W, 0);
      if (W.s > W.travel) W.a0 = W.s - W.travel;
    }
    if (b.tracks) for (const Tk of b.tracks) Tk.w = 0;
    if (b.eng) { b.eng.gear = 0; b.eng.shift = 0; }
    b.asleep = false; b.still = 0;
    b.ax = b.ay = b.az = 0; b.alx = b.aly = b.alz = 0; b.fpk = CH.g;
    b.bp = v.ctl ? clamp(v.ctl.brake || 0, 0, 1) : 0;
    write(sim, v, b);
  }

  /* What the battle reads: the datum (the footprint's centre at the bottom of the box) and the heading of its nose. */
  function write(sim     , v     , b      )       {
    const R = b.R;
    const dx = b.px - (R[0] * b.cgx + R[1] * b.cgy + R[2] * b.cgz);
    const dy = b.py - (R[3] * b.cgx + R[4] * b.cgy + R[5] * b.cgz);
    const dz = b.pz - (R[6] * b.cgx + R[7] * b.cgy + R[8] * b.cgz);
    v.x = dx; v.y = dy; v.z = dz;
    v.angle = DM.atan2(R[3], R[0]);
    v.pitch = DM.atan2(R[6], sqrt(R[0] * R[0] + R[3] * R[3]));       // nose up +
    v.roll = DM.atan2(R[7], R[8]);                                     // right side up +
    v.chq = [b.qx, b.qy, b.qz, b.qw];                                  // for the renderer: x, y, z, w
    /* (a road wheel's slip angle, for whoever shows it, from its last substep: worked out here once, not every substep) */
    if (!b.tracks) for (const W of b.wheels) W.sa = W.on ? DM.atan2(W.vy0, Math.max(abs(W.vx0), 0.5)) : 0;
    /* (piece 2) each wheel for the renderer: its hub in the body's axes, its steer, how far it has turned, its radius */
    if (b.wheels.length) {
      const nw = b.nDraw  >= 0 ? b.nDraw  : b.wheels.length;
      const A = v.chw && v.chw.length === nw * 6 ? v.chw : (v.chw = new Array(nw * 6));
      for (let i = 0; i < nw; i++) { const W = b.wheels[i], o = i * 6; A[o] = W.x; A[o + 1] = W.y; A[o + 2] = W.droop + W.s; A[o + 3] = W.d; A[o + 4] = W.a % 6.283185307179586; A[o + 5] = W.r; }
    } else v.chw = null;
    v.chk = b.tracks ? 'tracks' : b.wheels.length ? 'wheels' : null;
    v.cht = b.tracks ? [b.tracks[0].travel, b.tracks[1].travel] : null;
    /* (piece 3) for a driver's readout: speed over the ground along its nose (km/h), the gear (R, N, 1...), the engine */
    if (b.eng) {
      /* (Engines heard 7.312) and its idle and governed revs, so that whoever hears it knows where in its range it runs */
      const E = b.eng, R = b.R, D = v.chd || (v.chd = { kmh: 0, gear: 'N', rpm: 0, throttle: 0, idle: E.P.idle, max: E.P.max });
      D.kmh = (b.vx * R[0] + b.vy * R[3] + b.vz * R[6]) * 3.6; D.gear = E.gear > 0 ? String(E.gear) : E.gear < 0 ? 'R' : 'N';
      D.rpm = E.w / RPM; D.throttle = E.th;
    }
    b.wx0 = v.x; b.wy0 = v.y; b.wa0 = v.angle;
  }

  /* ---- the forces ------------------------------------------------------------------------------------------------- */

  /* The sum of forces (world) and of moments (world, about the centre of gravity) for one substep. */
  const F = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0 };
  function addAt(b      , wx        , wy        , wz        , fx        , fy        , fz        )       {
    const rx = wx - b.px, ry = wy - b.py, rz = wz - b.pz;
    F.x += fx; F.y += fy; F.z += fz;
    F.tx += ry * fz - rz * fy; F.ty += rz * fx - rx * fz; F.tz += rx * fy - ry * fx;
  }
  /* A point of the body (its own axes, from the datum) in the world, and its velocity there. */
  const W = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
  function pointOf(b      , bx        , by        , bz        )           {
    const R = b.R, lx = bx - b.cgx, ly = by - b.cgy, lz = bz - b.cgz;
    const rx = R[0] * lx + R[1] * ly + R[2] * lz, ry = R[3] * lx + R[4] * ly + R[5] * lz, rz = R[6] * lx + R[7] * ly + R[8] * lz;
    const ox = R[0] * b.wx + R[1] * b.wy + R[2] * b.wz, oy = R[3] * b.wx + R[4] * b.wy + R[5] * b.wz, oz = R[6] * b.wx + R[7] * b.wy + R[8] * b.wz;
    W.x = b.px + rx; W.y = b.py + ry; W.z = b.pz + rz;
    W.vx = b.vx + oy * rz - oz * ry; W.vy = b.vy + oz * rx - ox * rz; W.vz = b.vz + ox * ry - oy * rx;
    return W;
  }

  /* A hull point against the ground. Its clearance is kept with the clock it was read at, and a point that cannot have
     reached the ground since (it was further off than twice its speed could carry it, the ground's own rise at a slope
     of one included) is not asked again: an upright vehicle's roof is never read.
     FACES (fix round). The ground's height says how deep a point is under the ground straight above it, and its slope,
     read a quarter of a metre either way, which way is out. Where the ground has a wall (a step's face, a cut, a bank too
     steep for the slope's reading, which takes the gentler side at a lip), a point carried over its edge is at once the
     wall's whole height deep and pushed straight up, its spring holding 1/2 k d^2 that nothing put there: a Merlin
     coasting at 4 m/s into a 0.5 m step was thrown onto its roof with its energy doubled, a Basilisk at 6 m/s into a
     1.2 m step 11 m into the air with 5 MJ more than it had. A point cannot go deeper in a substep than its own approach
     takes it, and the ground's bend under it (CH.grow); where it would, it came in through a face, and the face meets it:
     where it crossed into the ground on its way over the substep (found by halving the way), the face's normal from the
     ground's gradient across that place (a centimetre either way), its depth past the face's plane. It is met by the
     nearer of the face and the top (a point lifted over the edge stands on the top); the face is kept while the point is
     in the ground behind it, and found again along it every 0.3 m it slides. Whatever is left (a turn of the slope's
     reading under a point already in) is held to the depth its approach allows. */
  function faceFrom(sim     , p        , x        , y        , z        )       {
    const d = 0.01, gx = (groundZ(sim, x + d, y) - groundZ(sim, x - d, y)) / (2 * d), gy = (groundZ(sim, x, y + d) - groundZ(sim, x, y - d)) / (2 * d);
    const n = sqrt(gx * gx + gy * gy + 1);
    p.face = true; p.ex = x; p.ey = y; p.ez = z; p.nx = -gx / n; p.ny = -gy / n; p.nz = 1 / n; p.fx0 = x; p.fy0 = y;
  }
  /* where the point crossed into the ground on its way here from where it was last read (x0, y0, z0) */
  function faceAt(sim     , p        , x0        , y0        , z0        , x1        , y1        , z1        )       {
    const d0 = groundZ(sim, x0, y0) - z0, d1 = groundZ(sim, x1, y1) - z1;
    /* (only where the ground's height rose under it along the way: a turn of the slope's reading is no wall) */
    if (!(d1 - d0 > 2 * CH.grow.m)) return;
    const thr = 0.5 * (d0 + d1);
    let lo = 0, hi = 1;
    for (let i = 0; i < 8; i++) { const m = 0.5 * (lo + hi); if (groundZ(sim, x0 + m * (x1 - x0), y0 + m * (y1 - y0)) - (z0 + m * (z1 - z0)) > thr) hi = m; else lo = m; }
    const m = 0.5 * (lo + hi);
    faceFrom(sim, p, x0 + m * (x1 - x0), y0 + m * (y1 - y0), z0 + m * (z1 - z0));
  }
  /* sliding along a face: found again where the ground falls below the point, out along the face's normal */
  function faceAlong(sim     , p        , x        , y        , z        , df        )       {
    const nh = sqrt(p.nx * p.nx + p.ny * p.ny);
    if (!(nh > 0.2)) return;
    const ux = p.nx / nh, uy = p.ny / nh, S = 2 * df / nh + 0.05;
    p.fx0 = x; p.fy0 = y;
    if (groundZ(sim, x + S * ux, y + S * uy) >= z) return;
    let lo = 0, hi = S;
    for (let i = 0; i < 8; i++) { const m = 0.5 * (lo + hi); if (groundZ(sim, x + m * ux, y + m * uy) >= z) lo = m; else hi = m; }
    const m = 0.5 * (lo + hi);
    faceFrom(sim, p, x + m * ux, y + m * uy, z);
  }
  function hullPoint(sim     , b      , p        , turretA        , h        , mu        )       {
    let bx = p.bx, by = p.by;
    if (p.turret && turretA) { const c = TC.c, s = TC.s; bx = p.bx * c - p.by * s; by = p.bx * s + p.by * c; }
    const w = pointOf(b, bx, by, p.bz);
    const sp = sqrt(w.vx * w.vx + w.vy * w.vy + w.vz * w.vz);
    /* (fix round: one under a metre clear is read again at least every 10 cm it moves, so a wall is met no later than that) */
    if (p.at >= 0 && p.clear - 2 * sp * (b.t - p.at) > 0.02 && (p.clear > 1 || sp * (b.t - p.at) < 0.1)) return;
    const wx = w.x, wy = w.y, wz = w.z, wvx = w.vx, wvy = w.vy, wvz = w.vz;
    const lx = p.lx, ly = p.ly, lz = p.lz, lt = p.lt;
    p.lx = wx; p.ly = wy; p.lz = wz; p.lt = b.t;
    const gz = groundZ(sim, wx, wy);
    const above = wz - gz;
    p.clear = above; p.at = b.t;
    if (above >= 0) { p.zx = p.zy = p.zz = 0; p.d0 = 0; p.face = false; return; }
    const g = groundAt(sim, wx, wy);
    let nx = g.nx, ny = g.ny, nz = g.nz;
    let pen = -above * nz, vn = wvx * nx + wvy * ny + wvz * nz;
    const G0 = CH.grow, Mv = G0.m + 0.5 * G0.k * Math.max(0, sp * sp - vn * vn) * h * h;
    /* (FACES: from where it was last read, or a substep back along its way) */
    if (!p.face && pen > p.d0 - vn * h + Mv) {
      if (lt === lt) faceAt(sim, p, lx, ly, lz, wx, wy, wz); else faceAt(sim, p, wx - h * wvx, wy - h * wvy, wz - h * wvz, wx, wy, wz);
    }
    if (p.face) {
      let df = (p.ex - wx) * p.nx + (p.ey - wy) * p.ny + (p.ez - wz) * p.nz;
      if (df > 0 && (wx - p.fx0) * (wx - p.fx0) + (wy - p.fy0) * (wy - p.fy0) > 0.09) {
        faceAlong(sim, p, wx, wy, wz, df);
        df = (p.ex - wx) * p.nx + (p.ey - wy) * p.ny + (p.ez - wz) * p.nz;
      }
      if (!(df > 0)) p.face = false;
      else if (df < pen) { pen = df; nx = p.nx; ny = p.ny; nz = p.nz; vn = wvx * nx + wvy * ny + wvz * nz; }
    }
    /* no deeper than its approach takes it; the ground's bend under it besides while it is within a little of where the
       ground says it is (GROW, at contactOf) */
    const go = p.d0 - vn * h;
    if (pen > go + Mv) pen = pen - go < Mv + 0.013 ? go + Mv : Math.max(0, go);
    p.d0 = pen;
    /* (what it was put down with, let out at CH.seat m/s: see seat) */
    if (p.a0 > 0) {
      const al = p.a0 - CH.seat * (b.t - b.seatT);
      if (al > 0) { pen -= al; if (!(pen > 0)) { p.zx = p.zy = p.zz = 0; return; } } else p.a0 = 0;
    }
    if (pen > b.pen) b.pen = pen;
    let N = b.k * pen - b.c * vn;
    if (!(N > 0)) { p.zx = p.zy = p.zz = 0; return; }
    /* Along the ground: Dahl's bristle, kept square to the normal. It gives with the point's slip and relaxes towards
       its grip, dz/dt = v - (|v| / z_max) z, and that relaxation is very fast when the point slides (|v| / z_max is
       about 2,800 a second for a hull sliding at 5 m/s on a bristle of 2 mm): stepped forward, z overshot and turned
       about every substep, and the friction of the points half cancelled (a hull slid down 32 degrees as if mu were
       0.31). So it is solved at the substep's end, z1 = (z0 + h v) / (1 + h |v| / z_max), which cannot overshoot
       however stiff it is, and the force is read from it: the spring on z1 and the damper on its change. */
    const tx = wvx - vn * nx, ty = wvy - vn * ny, tz = wvz - vn * nz, vt = sqrt(tx * tx + ty * ty + tz * tz);
    const zn = p.zx * nx + p.zy * ny + p.zz * nz;
    const z0x = p.zx - zn * nx, z0y = p.zy - zn * ny, z0z = p.zz - zn * nz;
    const Fc = mu * N, zmax = Fc / b.kt;
    const den = 1 + (zmax > 0 ? h * vt / zmax : 0);
    let zx = (z0x + h * tx) / den, zy = (z0y + h * ty) / den, zz = (z0z + h * tz) / den;
    const zl = sqrt(zx * zx + zy * zy + zz * zz);
    if (zl > zmax) { const s = zmax / zl; zx *= s; zy *= s; zz *= s; }
    let fx = -(b.kt * zx + b.ct * (zx - z0x) / h), fy = -(b.kt * zy + b.ct * (zy - z0y) / h), fz = -(b.kt * zz + b.ct * (zz - z0z) / h);
    const fl = sqrt(fx * fx + fy * fy + fz * fz);
    if (fl > Fc) { const s = Fc / fl; fx *= s; fy *= s; fz *= s; }
    addAt(b, wx, wy, wz, N * nx + fx, N * ny + fy, N * nz + fz);
    if (CH.debug) { CH.debug.N += N; CH.debug.T += sqrt(fx * fx + fy * fy + fz * fz); CH.debug.n++; CH.debug.vt += vt; CH.debug.fx += fx; CH.debug.fz += fz; CH.debug.nx += N * nx; CH.debug.nz += N * nz; }
    p.zx = zx; p.zy = zy; p.zz = zz;
    p.at = -1;   // in contact: read every substep
  }

  /* the turret's bearing on the hull this substep, its cosine and sine (once for all its points) */
  const TC = { c: 1, s: 0 };
  /* The hand: a spring from a point of the body to where the hand is. */
  function handForce(b      , H     )       {
    const w = pointOf(b, H.bx, H.by, H.bz);
    const om = 2 * Math.PI * CH.hand.f, k = b.m * om * om, c = 2 * CH.hand.zeta * sqrt(k * b.m);
    addAt(b, w.x, w.y, w.z, k * (H.x - w.x) - c * w.vx, k * (H.y - w.y) - c * w.vy, k * (H.z - w.z) - c * w.vz);
    H.reach = sqrt((H.x - w.x) * (H.x - w.x) + (H.y - w.y) * (H.y - w.y) + (H.z - w.z) * (H.z - w.z));
  }

  /* ---- (piece 2) a wheel on the ground -------------------------------------------------------------------------------

     WHERE IT TOUCHES  The wheel's hub slides along the body's up between full droop and the bump stop. The ground under
                       the hub is read as a plane (its height and slope there), and the tyre's lowest point against that
                       plane is the radius along the plane's normal laid in the wheel's own plane; the compression that
                       just puts the tyre on the plane is how far the tyre would be into it at full droop, over the up's
                       share of the normal. A step the plane cannot see (a trench's wall, a bank) is looked for a little
                       ahead of the hub and behind it: where the ground there stands above the plane, the rim's point over
                       it is tried too, and the deeper contact wins, its push along the line from that rim point to the
                       hub, so a wheel driven at a step is pushed back by it as well as up.
                       EDGES (fix round): that place is 0.6 of the radius out, and a step's edge passing it was met at
                       once 20 cm deep (a Mule at a 0.3 m kerb; the stiff ends of a track, a spring wound up from nothing
                       that threw a Merlin onto its roof). Now the edge itself is found (by halving the way from the hub
                       to the place, and kept while it is there) and met as the corner it is by the tyre's circle, which
                       touches it first at nothing and goes in as the wheel comes on; on the side the wheel is moving
                       towards, the ground is looked at as far out as the tyre reaches (0.95 of the radius) for an edge
                       lower than the hub. And no contact goes deeper in a substep than its approach takes it (CH.grow).
     THE SPRING       k s, ten times stiffer past the travel (the bump stop); the anti-roll bar, the difference of the two
                       wheels of its axle times its rate; the damper on the compression's rate, 0.7 of it in bump and 1.3
                       in rebound as a real damper's valves have it. The ground's push is the spring's over the up's share
                       of the contact's normal (the suspension's arms carry the rest across).
     THE TYRE          It grips by slipping. Along: the tread's give u grows with the slip between the tread's speed and
                       the ground's, du/dt = (w r - v_x) - (|v_x| / sigma) u, and pushes F_x = (C_k N / sigma) u: rolling
                       at speed, u settles at sigma times the slip ratio and F_x at C_k N times the slip ratio; standing,
                       it is a spring, and a braked wheel on a slope holds. Across, the same with the patch's sideways
                       speed: F_y settles at C_s N tan(slip angle). The two together are held to the tyre's grip mu N by
                       Pacejka's curve, sin(C atan(x / C)) of their sum x over mu N, which leaves the start's stiffness as
                       it was, peaks where the tyre peaks (about 2.4 times the start's line, 5 to 11 degrees of slip
                       angle), then falls to 0.8 of the peak sliding; a wheel braked hard loses its sideways grip, which is
                       why a locked car goes straight on. The grip falls as the load rises past the static (8 per cent for
                       each multiple), which is what makes a heavily laden outside wheel give up first.
     THE SPIN          I dw/dt = T - r F_x - the brake and the rolling resistance, which only ever oppose the spin and can
                       hold it still. The tread and the spin are a stiff pair (a light wheel on a stiff tread rings at 160
                       rad/s), so they are solved together at the substep's end, as the hull's bristles were.
     ABS               A class with anti-lock brakes eases a wheel's brake when it slips back past 12 per cent.

     The forces act at the contact: the ground's push along its normal, and the tyre's along the ground. */
  const MF = (() => { const C = CH.shape.Cy, xp = C * DM.tan(Math.PI / (2 * C)); return { C, xp }; })();
  function gripShape(x        )         {
    if (x <= MF.xp) return DM.sin(MF.C * DM.atan(x / MF.C));
    return 1 - (1 - CH.tread.slide) * (1 - DM.exp(-(x - MF.xp) / MF.xp));
  }
  /* The ground's push on a wheel (or a track's road wheel) and where and how it meets the ground: CT is filled, and false
     is returned when it is off the ground (W.on, W.N and W.s are set either way). */
  const CT = { N: 0, s: 0, Cx: 0, Cy: 0, Cz: 0, cnx: 0, cny: 0, cnz: 1, tx: 1, ty: 0, tz: 0, lx: 0, ly: 1, lz: 0, vx: 0, vy: 0, gam: 0 };
  /* (fix round) EDGES: the contact found so far (its compression, normal, the up's share of it, the clearance), and a ray
     from the hub's foot along the ground ahead or behind with the plane it is measured from */
  const EG = { s: 0, cnx: 0, cny: 0, cnz: 1, un: 1, gap: 0 };
  const RY = { hx: 0, hy: 0, ex: 0, ey: 0, gz: 0, gzx: 0, gzy: 0, sk: 0, thr: 0, x: 0, y: 0, z: 0, rise: 0 };
  /* whether the ground t m along the ray stands above the hub's plane by the threshold (and where, in RY.x, y, z) */
  function rayHigh(sim     , t        )          {
    const x = RY.hx + RY.ex * t, y = RY.hy + RY.ey * t, z = groundZ(sim, x, y) - RY.sk;
    RY.x = x; RY.y = y; RY.z = z; RY.rise = z - (RY.gz + RY.gzx * (x - RY.hx) + RY.gzy * (y - RY.hy));
    return RY.rise >= RY.thr;
  }
  /* A corner C met by the tyre's circle (centre the hub at full droop, H0, plus s along the body's up u; radius r; in the
     plane of the wheel's forward f and u): it is on the circle where (u.(H0 - C) + s)^2 + (f.(H0 - C))^2 = r^2, so the
     compression that just clears it is s = sqrt(r^2 - fa^2) - ua, and the push is along the line from it to the hub,
     (fa f + sqrt(r^2 - fa^2) u) / r, of which the up's share is sqrt(r^2 - fa^2) / r. Kept where deeper than what was
     found. Only a corner under the hub as the wheel stands now (sN, its compression) is the suspension's to climb, and
     only where the up's share is over 0.3: one level with the hub or above it, or out at the circle's side, is a wall the
     wheel meets as a wheel (WALLS), as is whatever of a corner the springs have not yet risen over. */
  function edgeMeet(r        , sN        , hx        , hy        , hz        , fx        , fy        , fz        , ux        , uy        , uz        , Cx        , Cy        , Cz        )          {
    const dx = hx - Cx, dy = hy - Cy, dz = hz - Cz, fa = fx * dx + fy * dy + fz * dz, ua = ux * dx + uy * dy + uz * dz;
    if (!(ua + sN > 0) || !(abs(fa) < 0.954 * r)) return false;
    const root = sqrt(r * r - fa * fa), se = root - ua;
    if (-se < EG.gap) EG.gap = -se;
    if (se > EG.s) { EG.s = se; EG.cnx = (fa * fx + root * ux) / r; EG.cny = (fa * fy + root * uy) / r; EG.cnz = (fa * fz + root * uz) / r; EG.un = root / r; }
    return true;
  }
  /* WALLS (fix round). A step's edge level with the hub or above it (or a corner out at the circle's side) cannot be
     climbed by the springs: the tyre meets it as a wheel meets a kerb too high for it, and the arms carry the push; so
     too whatever of an edge the springs have not yet risen over. The depth is the circle's into the edge (or into the
     wall's face at the hub's height, where the wall stands higher), at the hub as it stands this substep; the push is a spring of the tyre's own radial stiffness, a tyre giving some 3 cm under its
     standing load, a track's ends and road wheels 1 cm (steel on rubber: EST), damped at half of critical with the wheel's
     share of the body, along the line from the edge to the hub, and it goes no deeper in a substep than the wheel comes
     on (CH.grow). Along the wheel's face the edge grips it as the ground grips its tread (the tyre's or the track's own
     grip there): the face of a wheel or a track turning forward runs down the edge in front of it, so the edge pushes it
     up, which is how a driven wheel mounts a kerb and a tank's track climbs a step up to about its idler's height; the
     grip is Coulomb's, eased within 0.1 m/s of slip, and turns the wheel's or the track's spin back as much (taken
     against the spin's response at the substep's end, so it cannot overshoot). So a wheel driven at a wall is stopped by
     it, or climbs it where the edge is under its hub and its grip and drive can lift it. */
  function wallMeet(b      , W       , k        , h        , r        , sN        , hx        , hy        , hz        , hvx        , hvy        , hvz        ,
    fx        , fy        , fz        , ux        , uy        , uz        , Cx        , Cy        , Cz        )       {
    const Hx = hx + sN * ux, Hy = hy + sN * uy, Hz = hz + sN * uz;
    const dx = Hx - Cx, dy = Hy - Cy, dz = Hz - Cz, fa = fx * dx + fy * dy + fz * dz, ua = Math.max(0, ux * dx + uy * dy + uz * dz);
    const dist = sqrt(fa * fa + ua * ua), wd = W.wd;
    /* (The tracks 7.28) THE BAND UNDER THE ROAD WHEELS. A road wheel inside a track never meets a wall's face: the band
       runs under it from the wheel before it, and once that wheel is up on a step the band runs down from the step's edge
       to this one, and the edge rolls under the band. So an edge above this road wheel's hub, on the side of a neighbour
       whose foot stands higher, is met by the band between their feet: pushed square to the band (up, into the track),
       by as far as the edge stands above the band's line, with no grip along it (the links roll over the edge; they do
       not slide on it). Without it a Basilisk got its front up a 0.7 m wall and stood with its fifth road wheel against
       the face for good. */
    const nb = (W       ).nb;
    if (nb && CH.band.on && !(ux * dx + uy * dy + uz * dz > 0)) {
      const j = nb[fa < 0 ? 0 : 1];
      if (j >= 0) {
        const Wn = b.wheels[j], P = pointOf(b, Wn.x, Wn.y, Wn.droop + Wn.s), rn = Wn.r;
        const ax = Hx - r * ux, ay = Hy - r * uy, az = Hz - r * uz;                     // this wheel's foot
        let ex = P.x - rn * ux - ax, ey = P.y - rn * uy - ay, ez = P.z - rn * uz - az;   // to the neighbour's foot
        const L = sqrt(ex * ex + ey * ey + ez * ez);
        if (L > 0.05) {
          ex /= L; ey /= L; ez /= L;
          const ue = ux * ex + uy * ey + uz * ez;
          let mx = ux - ue * ex, my = uy - ue * ey, mz = uz - ue * ez;
          const ml = sqrt(mx * mx + my * my + mz * mz) || 1; mx /= ml; my /= ml; mz /= ml;
          const along = (Cx - ax) * ex + (Cy - ay) * ey + (Cz - az) * ez;
          let db = (Cx - ax) * mx + (Cy - ay) * my + (Cz - az) * mz;
          if (along > -0.05 && along < L + 0.05) {
            /* (the band's line is new each time a neighbour gets up, so the edge is found well into it: the push is let
               build at CH.band.seat a substep, a tenth of a second or so to its load, not refused as a deep first touch) */
            const vn = hvx * mx + hvy * my + hvz * mz, go = Math.max(0, wd[k] - vn * h);
            if (db > go + CH.band.seat) db = go + CH.band.seat;
            wd[k] = Math.max(0, db);
            if (db > 0) {
              const kw = W.N0 / 0.01, F = kw * db - 2 * 0.7 * sqrt(kw * 0.5 * b.m) * vn;
              if (F > 0) addAt(b, Cx, Cy, Cz, F * mx, F * my, F * mz);
            }
            return;
          }
        }
      }
    }
    /* (an edge under the hub within the springs' reach is the springs' to climb: only what they have fallen more than a
       centimetre behind it is the wall's, so a kerb is met by the suspension as before and a step it cannot rise to fast
       enough by the tyre) */
    const below = ux * dx + uy * dy + uz * dz > 0 && abs(fa) < 0.954 * r;
    let d = r - dist - (below ? 0.01 : 0);
    if (!(d > 0) || !(dist > 1e-6)) { wd[k] = 0; return; }
    const nx = (fa * fx + ua * ux) / dist, ny = (fa * fy + ua * uy) / dist, nz = (fa * fz + ua * uz) / dist;
    const vn = hvx * nx + hvy * ny + hvz * nz, vt2 = Math.max(0, hvx * hvx + hvy * hvy + hvz * hvz - vn * vn);
    const go = wd[k] - vn * h, Mv = CH.grow.m + 0.5 * CH.grow.k * vt2 * h * h;
    if (d > go + Mv) d = d - go < Mv + 0.013 ? go + Mv : Math.max(0, go);
    wd[k] = d;
    if (!(d > 0)) return;
    /* (The tracks 7.28) the damper against the mass the blow stops: with one wheel's share (a tenth of a Kestrel) it was
       a damping of some 0.16 against the whole hull, and a 14.5 t carrier driven into a wall at 22 km/h came back off it
       at 60 per cent of its speed; against half the hull (EST: between the share and the whole) at 0.7, a blow into
       masonry is near enough dead, as a hull's is */
    const kw = W.N0 / (b.tracks ? 0.01 : 0.03), F = kw * d - 2 * (CH.band.on ? 0.7 * sqrt(kw * 0.5 * b.m) : 0.5 * sqrt(kw * b.share)) * vn;
    if (!(F > 0)) return;
    /* along the wheel's face, t (in its plane, square to n: the way its face runs at the edge when it turns forward) */
    const tx = (fa * ux - ua * fx) / dist, ty = (fa * uy - ua * fy) / dist, tz = (fa * uz - ua * fz) / dist;
    const Tk = b.tracks ? b.tracks[W.side < 0 ? 0 : 1] : null;
    const rs = Tk ? Tk.r : W.r, Ie = Tk ? Tk.Ie : W.Ie, ws = (Tk ? Tk.w : W.w) * rs;
    /* (The tracks 7.28) An edge level with the hub or above it (ua, the body's up from the edge to the hub, not over
       nought) is a wall's face against the wheel: its grip runs straight up the face, and a wheel or a track pressed
       against a face can be lifted by it only as far as what presses it there can be kept up, the wheel's own share of
       the weight (its standing load, N0), not the blow of a crash into it. Taken at the blow, a Kestrel at 22 km/h into
       a 1.3 m wall was carried up the face by its front sprocket's grip, standing 12 cm ahead of its nose, to 82 degrees
       nose up (the box's lower corner had met the wall first and hidden it, until the glacis took the corner back). An
       edge under the hub is climbed as before, by the push and the grip together. */
    const onFace = CH.band.on && !(ux * dx + uy * dy + uz * dz > 0);
    const mu = Tk ? Tk.mu * W.g.tmu / FIRM.tmu : W.mu * W.g.mu, lim = mu * (onFace ? Math.min(F, W.N0) : F), K = lim / 0.1;
    const st = (hvx * tx + hvy * ty + hvz * tz + ws) / (1 + h * K * rs * rs / Ie);
    const Ft = clamp(-K * st, -lim, lim);
    if (Tk) Tk.w += h * rs * Ft / Ie; else W.w += h * rs * Ft / Ie;
    addAt(b, Hx - r * nx, Hy - r * ny, Hz - r * nz, F * nx + Ft * tx, F * ny + Ft * ty, F * nz + Ft * tz);
  }
  function contactOf(sim     , b      , W       , h        )          {
    const R = b.R, ux = R[2], uy = R[5], uz = R[8], r = W.r;
    const P0 = pointOf(b, W.x, W.y, W.droop);
    const hx = P0.x, hy = P0.y, hz = P0.z, hvx = P0.vx, hvy = P0.vy, hvz = P0.vz;
    /* A wheel off the ground by more than it could close since it was last read (its hub's speed, and the ground's own
       rise at a slope of one, as the hull's points are held) cannot reach it yet: the ground is not read (the sprocket
       and idler of a track, standing high, are read a few times a second, not every substep) */
    if (W.cl > 0) {
      /* (fix round) a step's edge does not rise at a slope of one: so while it is not read, the ground as far ahead as the
         tyre reaches, the way it moves, is looked at against the plane it last read (one height a substep), and a wheel
         with anything standing up there is read */
      const sp = sqrt(hvx * hvx + hvy * hvy + hvz * hvz);
      /* (soak fix) how far it may have closed since it was read: its hub's speed (and the ground's rise at a slope of one
         under it) summed over each substep it was not read. Before, its speed now times the time since: a Basilisk that
         pitched into a pit and then stood had its idler 10 cm into the bank, taken for 6 cm clear and never read while
         it stood high-centred, its tracks spinning (econu/5) */
      W.clT += 2 * sp * h;
      if (W.cl - W.clT > 0.02) {
        const el = sqrt(R[0] * R[0] + R[3] * R[3]) || 1, ex0 = R[0] / el, ey0 = R[3] / el, va = hvx * ex0 + hvy * ey0;
        if (!(abs(va) > 0.05)) { W.on = false; W.N = 0; W.s = 0; return false; }
        const qx = hx + (va > 0 ? r : -r) * ex0, qy = hy + (va > 0 ? r : -r) * ey0;
        const rise = groundZ(sim, qx, qy) - (W.gz + W.gzx * (qx - W.gx) + W.gzy * (qy - W.gy));
        if (!(rise >= Math.max(0.005, 0.02 * r))) { W.on = false; W.N = 0; W.s = 0; return false; }
      }
      W.cl = 0;
      /* (soak fix) read again: the ground it may come down on (its soil is not read while it stands clear: ready) */
      if (h > 0 && W.gT !== sim.time) { const p = pointOf(b, W.x, W.y, 0); soilOf(sim, b, W, p.x, p.y); }
    }
    /* (unsteered, cos 0 and sin 0 are 1 and 0: not worked out) */
    const dw = W.d + W.dc, cd = dw === 0 ? 1 : DM.cos(dw), sd = dw === 0 ? 0 : DM.sin(dw);
    const fx = R[0] * cd + R[1] * sd, fy = R[3] * cd + R[4] * sd, fz = R[6] * cd + R[7] * sd;
    const ax = -R[0] * sd + R[1] * cd, ay = -R[3] * sd + R[4] * cd, az = -R[6] * sd + R[7] * cd;
    /* the ground under the hub, as a plane */
    /* (the ground is where the contact sinks to on soft ground: chassis-ground.ts says how far) */
    /* (the neighbours sink as far, so the slope is the ground's own: a sinking contact lowered alone would read a slope of
       sink/dd that is not there, and slide every soft-ground wheel towards -x and -y) */
    const dd = CH.dx, sk = W.g.sink, z0 = groundZ(sim, hx, hy), gz = z0 - sk;
    /* The slope there is read afresh only where the hub has moved more than CH.reuse (3 cm) since it was read in this
       battle step; the hub's own height, and the heights ahead and behind (a step's wall, below: met late it kicks), are
       read every substep. A slope read across half a metre is that slope 3 cm on (the ground bends by a millimetre in 3
       cm at the battle's sharpest small hollows). A wheel standing or turning slowly (a tank waiting, a pivot) reads
       three heights a substep, not seven: the ground's heights were 40 per cent of the chassis's cost in a battle (C5, a
       model change of well under a millimetre on the ground's slope). (fix round) And afresh wherever the hub's own height
       has left the kept plane by more than a centimetre: a kerb's edge passing under it is no smooth hollow (a Mule
       coasting at 6 m/s into a 0.3 m kerb peaked at 8.2 g on a kept slope against 4.1 read afresh). */
    let gzx        , gzy        ;
    const mx = hx - W.gx, my = hy - W.gy;
    const fresh = W.gS !== sim.time || mx * mx + my * my > CH.reuse * CH.reuse || abs(z0 - (W.gz + W.gzx * mx + W.gzy * my)) > 0.01;
    if (fresh) {
      gzx = slope(groundZ(sim, hx - dd, hy), z0, groundZ(sim, hx + dd, hy), dd); gzy = slope(groundZ(sim, hx, hy - dd), z0, groundZ(sim, hx, hy + dd), dd);
      W.gx = hx; W.gy = hy; W.gS = sim.time; W.gzx = gzx; W.gzy = gzy; W.gz = z0;
    } else { gzx = W.gzx; gzy = W.gzy; }
    const nl = sqrt(gzx * gzx + gzy * gzy + 1);
    let cnx = -gzx / nl, cny = -gzy / nl, cnz = 1 / nl;
    const na = cnx * ax + cny * ay + cnz * az, npl = sqrt(Math.max(0, 1 - na * na));
    let un = ux * cnx + uy * cny + uz * cnz;
    /* (the bike) a disc wheel reaches the ground by its rim less its crown, down its own plane, and the crown's round straight
       down: (r - rc) cos(lean) + rc */
    let s = un > 0.3 ? ((W.disc ? (r - W.rc) * npl + W.rc : r * npl) - (hz - gz) * cnz) / un : -1;
    /* EDGES: a step the plane does not see, ahead and behind (see WHERE IT TOUCHES) */
    const fh = sqrt(fx * fx + fy * fy) || 1, ex = fx / fh, ey = fy / fh;
    EG.s = s; EG.cnx = cnx; EG.cny = cny; EG.cnz = cnz; EG.un = un; EG.gap = -s;
    const sN = W.s;
    if (uz > 0.3) for (let k = 0; k < 2; k++) {
      const sg = k ? -1 : 1, t6 = 0.6 * r, E = W.ce, o = 3 * k;
      RY.hx = hx; RY.hy = hy; RY.ex = ex * sg; RY.ey = ey * sg; RY.gz = gz; RY.gzx = gzx; RY.gzy = gzy; RY.sk = sk; RY.thr = Math.max(0.006, 0.04 * r);
      let tE = 0;
      if (rayHigh(sim, t6)) { tE = t6; edgeMeet(r, sN, hx, hy, hz, fx, fy, fz, ux, uy, uz, RY.x, RY.y, RY.z); }
      else if ((W.lead || b.t - b.edgeT < 1) && ((hvx * ex + hvy * ey) * sg > 0.05 || E[o] === E[o]) && rayHigh(sim, r)) {
        /* (moving towards that side, or an edge already there: as far as the tyre reaches, for an edge too high for the
           rim's place to see in time; a track's inner road wheels only within a second of such an edge seen by any wheel of
           the hull, as they meet a step only after its ends have) */
        tE = r; edgeMeet(r, sN, hx, hy, hz, fx, fy, fz, ux, uy, uz, RY.x, RY.y, RY.z);
      }
      if (!(tE > 0)) { E[o] = NaN; W.wd[k] = 0; continue; }
      /* the edge itself, between the hub and the farthest place seen above the plane: where the ground first stands above
         it, found by halving, and kept while it is still a place on the ground standing above the plane between the hub and
         there (one height a substep: on a smooth rise it is a point of the ground the tyre must clear as well as any) */
      let tc = E[o] === E[o] ? (E[o] - hx) * RY.ex + (E[o + 1] - hy) * RY.ey : NaN;
      if (!(tc > 0.001 && tc <= tE && rayHigh(sim, tc))) {
        let lo = 0, hi = tE;
        for (let i = 0; i < 9; i++) { const m = 0.5 * (lo + hi); if (rayHigh(sim, m)) hi = m; else lo = m; }
        tc = hi; rayHigh(sim, tc);
      }
      E[o] = RY.x; E[o + 1] = RY.y; E[o + 2] = RY.z;
      if (RY.rise > 0.2 * r) b.edgeT = b.t;
      edgeMeet(r, sN, hx, hy, hz, fx, fy, fz, ux, uy, uz, RY.x, RY.y, RY.z);
    }
    s = EG.s; cnx = EG.cnx; cny = EG.cny; cnz = EG.cnz; un = EG.un;
    const gap = EG.gap;
    /* (fix round) No deeper in a substep than its approach takes it, the ground's bend under it, and what the ground's
       sinkage gave back (CH.grow): a contact that would jump deeper met a wall it did not see coming, and is met as it
       comes on, never wound up at once (seated, h is 0: the compression the ground gives) */
    if (h > 0 && s > W.s) {
      const vn = hvx * cnx + hvy * cny + hvz * cnz, vt2 = Math.max(0, hvx * hvx + hvy * hvy + hvz * hvz - vn * vn);
      const go = W.s - (vn / un) * h + Math.max(0, W.sk - sk), Mv = CH.grow.m + 0.5 * CH.grow.k * vt2 * h * h;
      if (s > go + Mv) s = s - go < Mv + 0.02 ? go + Mv : go;
    }
    W.sk = sk;
    /* WALLS: whatever of an edge is still inside the tyre's circle at the hub as it now stands (an edge level with the
       hub or above it, out at the circle's side, or one the springs are still coming up to) */
    if (h > 0 && uz > 0.3) for (let k = 0; k < 2; k++) {
      const E = W.ce, o = 3 * k;
      if (E[o] === E[o]) wallMeet(b, W, k, h, r, s > 0 ? s : 0, hx, hy, hz, hvx, hvy, hvz, fx, fy, fz, ux, uy, uz, E[o], E[o + 1], E[o + 2]);
      else W.wd[k] = 0;
    }
    let N = 0;
    if (s > 0) {
      const sdot = -(hvx * cnx + hvy * cny + hvz * cnz) / un;
      /* the bump stop past the travel (less what the wheel was put down with, let out at CH.seat m/s: see seat) */
      let ex = s - W.travel;
      if (W.a0 > 0) { const al = W.a0 - CH.seat * (b.t - b.seatT); if (al > 0) ex -= al; else W.a0 = 0; }
      let Fs = W.k * Math.min(s, W.travel) + (ex > 0 ? CH.bump * W.k * ex : 0) + W.c * sdot * (sdot > 0 ? 0.7 : 1.3);
      const P = b.wheels[W.pair];
      if (P && W.arb) Fs += W.arb * (s - (P.on ? P.s : 0));
      if (Fs > 0) N = Fs / un;
    }
    if (!(N > 0)) {
      W.on = false; W.N = 0; W.s = s > 0 ? Math.min(s, W.travel) : 0;
      /* clear of the ground by `gap` (along its up): kept, with the clock it was read at (above) */
      if (s <= 0 && un > 0.3 && gap > 0.02 && !(W.ce[0] === W.ce[0]) && !(W.ce[3] === W.ce[3])) { W.cl = gap * Math.min(1, uz); W.clT = 0; }
      return false;
    }
    /* the contact and its velocity */
    const hubx = hx + s * ux, huby = hy + s * uy, hubz = hz + s * uz;
    let Cx = hubx - r * cnx, Cy = huby - r * cny, Cz = hubz - r * cnz;
    /* (the bike) A leaned disc touches the ground at its own lowest point: down its plane (the ground's downward normal less
       its share along the axle) by the rim less the crown, and the crown's round straight down. The point under the hub
       is r sin(lean) to the outside of it: a car's wheel leans a few degrees and the difference is a centimetre or two;
       a motorcycle's leans 45, and with its force there it had to lean some 15 degrees more for every bend. CT.gam: its
       lean against the ground, + towards its right (the way its camber pushes). */
    CT.gam = 0;
    if (W.disc) {
      const nb = cnx * ax + cny * ay + cnz * az;
      const dx0 = -cnx + nb * ax, dy0 = -cny + nb * ay, dz0 = -cnz + nb * az, dl = sqrt(dx0 * dx0 + dy0 * dy0 + dz0 * dz0) || 1, rr0 = r - W.rc;
      Cx = hubx + rr0 * dx0 / dl - W.rc * cnx; Cy = huby + rr0 * dy0 / dl - W.rc * cny; Cz = hubz + rr0 * dz0 / dl - W.rc * cnz;
      CT.gam = DM.atan2(-nb, sqrt(Math.max(0, 1 - nb * nb)));
      /* past its tread's edge it is down on its side: the tread is off the road, and what touches is the bike's own
         body (its pegs, its fairing: the body's points), not a tyre that grips */
      if (W.edge > 0 && Math.abs(CT.gam) > W.edge) { W.on = false; W.N = 0; W.s = s > 0 ? Math.min(s, W.travel) : 0; return false; }
    }
    const ox = R[0] * b.wx + R[1] * b.wy + R[2] * b.wz, oy = R[3] * b.wx + R[4] * b.wy + R[5] * b.wz, oz = R[6] * b.wx + R[7] * b.wy + R[8] * b.wz;
    const rx = Cx - b.px, ry = Cy - b.py, rz = Cz - b.pz;
    const vcx = b.vx + oy * rz - oz * ry, vcy = b.vy + oz * rx - ox * rz, vcz = b.vz + ox * ry - oy * rx;
    /* the tyre's way along the ground and across it (to its right) */
    const fn = fx * cnx + fy * cny + fz * cnz;
    let tx = fx - fn * cnx, ty = fy - fn * cny, tz = fz - fn * cnz;
    const tl = sqrt(tx * tx + ty * ty + tz * tz) || 1; tx /= tl; ty /= tl; tz /= tl;
    const lx = cny * tz - cnz * ty, ly = cnz * tx - cnx * tz, lz = cnx * ty - cny * tx;
    CT.vx = vcx * tx + vcy * ty + vcz * tz; CT.vy = vcx * lx + vcy * ly + vcz * lz;
    CT.N = N; CT.s = s; CT.Cx = Cx; CT.Cy = Cy; CT.Cz = Cz; CT.cnx = cnx; CT.cny = cny; CT.cnz = cnz;
    CT.tx = tx; CT.ty = ty; CT.tz = tz; CT.lx = lx; CT.ly = ly; CT.lz = lz;
    W.on = true; W.N = N; W.s = s;
    return true;
  }

  function wheelForce(sim     , b      , W       , h        , T        , Tb        , abs         , muG        )       {
    const r = W.r;
    if (!contactOf(sim, b, W, h)) {
      /* off the ground: the tread lets go, the wheel spins free under its drive and its brake */
      W.u = 0; W.l = 0; W.zr = 0; W.fx = W.fy = 0; W.ab = 1;
      let w1 = W.w + h * T / W.Ie;
      const stop = h * Tb / W.Ie;
      w1 = w1 > stop ? w1 - stop : w1 < -stop ? w1 + stop : 0;
      W.w = w1; W.a += w1 * h;
      return;
    }
    const N = CT.N, vx = CT.vx, vy = CT.vy, Cx = CT.Cx, Cy = CT.Cy, Cz = CT.Cz, cnx = CT.cnx, cny = CT.cny, cnz = CT.cnz;
    const tx = CT.tx, ty = CT.ty, tz = CT.tz, lx = CT.lx, ly = CT.ly, lz = CT.lz;
    /* the grip here: the tyre's, the ground's share of it, less for a load over its static */
    const lf = clamp(1 - CH.load * (N / W.N0 - 1), 0.6, 1.15), mu = W.mu * muG * lf;
    const kx = W.Ck * N / W.sig, ky = W.Cs * N * clamp(1 - CH.corner * (N / W.N0 - 1), 0.35, 1.3) / W.sig;
    const cx = 2 * CH.tread.zeta * sqrt(kx * b.share), cy = 2 * CH.tread.zeta * sqrt(ky * b.share);
    const rel = abs1(vx) / W.sig;
    /* across: the tread's give at the substep's end */
    const l0 = W.l, l1 = (l0 + h * vy) / (1 + h * rel);
    let Fy = -(ky * l1 + cy * (l1 - l0) / h);
    /* (the bike) A leaned tyre pushes towards its lean: its tread, rolled round the curve of its crown, is laid on the ground
       bent towards the side it leans to (camber thrust), C_g N gamma (a motorcycle's tyre about 0.85 of its load a radian,
       a tenth of its cornering stiffness: in a bend most of a motorcycle's grip across is its lean, its slip a degree or
       two). Held to the grip with the rest. */
    if (W.Cg > 0) Fy += W.Cg * N * CT.gam;
    /* along, with the spin: brakes eased by the anti-lock where it has one. Its valves let the brake's pressure out fast
       while the wheel slows past the tyre's peak on this ground (a real unit sees that as the wheel's sudden
       deceleration: past the peak the ground gives less, so the wheel stops faster), hold it while the wheel is near
       the peak, and let it build again, slower, once the wheel has run back under it: so the wheel works round its
       peak, as a real one does at a few cycles a second. The peak's slip is the tyre's own: its stiffness reaches the
       grip it has here at x_p times the grip, kappa_p = x_p mu / C_k (11 per cent dry, 2.5 on packed snow). A rear
       wheel is held short of its peak (0.8 of it) and its pair with it, by the one slipping more (select-low), as real
       units do: a rear axle past its peak has nothing left across, and the car comes round. Rates EST (dump 12/s,
       build 4/s, of the pedal's pressure). Past the peak it lets pressure out only while the wheel is still running away
       from the ground's speed: once it turns back towards it (the pressure already let out is taking effect) it holds,
       as real units do on the wheel's own acceleration; dumping on until the slip itself came back let every wheel's
       pressure go to nothing at the first cycle (0.3 g for a quarter second of a wet stop). */
    let tb = Tb;
    if (abs && tb > 0) {
      const kp = MF.xp * mu / W.Ck, sl = (W.w * r - vx) / Math.max(abs1(vx), 1), at = W.front ? kp : 0.8 * kp;
      if (sl < -at) { if (sl <= W.sl0) W.ab = Math.max(0, W.ab - 12 * h); } else if (sl > -0.7 * at) W.ab = Math.min(1, W.ab + 4 * h);
      W.sl0 = sl;
      const Pr = W.front ? null : b.wheels[W.pair];
      tb *= Pr ? Math.min(W.ab, Pr.ab) : W.ab;
    } else W.ab = 1;
    /* the spin is held back by the brake and the tyre's own rolling losses (its rubber's hysteresis, a torque); the
       soil's compaction is a force on the wheel's hub, below */
    const tf = tb + W.rr * N * r;
    const u0 = W.u, w0 = W.w, I = W.Ie, K = kx + cx / h;
    const solve = (Tn        ) => {
      const u1 = (u0 + h * (r * w0 - vx) + (h * h * r / I) * (Tn + r * (cx / h) * u0)) / (1 + h * rel + h * h * r * r * K / I);
      const F = K * u1 - (cx / h) * u0;
      return { u1, F, w1: w0 + (h / I) * (Tn - r * F) };
    };
    let sol;
    const held = () => {
      const u1 = (u0 - h * vx) / (1 + h * rel), F = K * u1 - (cx / h) * u0, need = T - r * F - I * w0 / h;
      return abs1(need) <= tf ? { u1, F, w1: 0 } : solve(T - (need > 0 ? tf : -tf));
    };
    if (abs1(w0) > 1e-6) { sol = solve(T - (w0 > 0 ? tf : -tf)); if (sol.w1 * w0 < 0) sol = held(); }
    else sol = held();
    let u1 = sol.u1, Fx = sol.F, w1 = sol.w1;
    /* held to the tyre's grip, along and across together */
    const lim = mu * N, Fl = sqrt(Fx * Fx + Fy * Fy);
    if (lim > 0 && Fl > 1e-9) {
      const x = Fl / lim, sc = gripShape(x) / x;
      if (sc < 0.999) {
        /* Past the straight line the wheel, its tread and the grip's curve are solved together again, for the force:
           given F, the wheel turns by it (a brake still holding it from turning back), the tread gives by the slip that
           makes, and the curve says what force that give makes; the answer is the F that gives itself back. Clamping the
           straight-line answer instead leaves the tread where a wheel that met the straight-line force would have put
           it: it lagged the real wheel (at 9 per cent slip it pulled as at 5.5) and every tyre peaked far later than its
           own figures say. The force is bounded by the grip, |F| <= mu N, and the answer is found inside that by false
           position (Illinois's), a few tries. */
        const spin = (F        ) => {
          if (abs1(w0) > 1e-6) { const w = w0 + (h / I) * (T - (w0 > 0 ? tf : -tf) - r * F); if (w * w0 >= 0) return w; }
          const need = T - r * F - I * w0 / h;
          return abs1(need) <= tf ? 0 : w0 + (h / I) * (T - (need > 0 ? tf : -tf) - r * F);
        };
        let scl = sc;
        const back = (F        ) => {
          const w = spin(F), u = (u0 + h * (r * w - vx)) / (1 + h * rel), fl = K * u - (cx / h) * u0;
          const L = sqrt(fl * fl + Fy * Fy), xx = L / lim;
          scl = xx > 1e-9 ? gripShape(xx) / xx : 1;
          if (scl > 1) scl = 1;
          return fl * scl - F;
        };
        let lo = -lim, hi = lim, flo = back(lo), fhi = back(hi), side = 0, Fc = Fx * sc;
        for (let it = 0; it < 14; it++) {
          Fc = flo === fhi ? 0.5 * (lo + hi) : (lo * fhi - hi * flo) / (fhi - flo);
          const fc = back(Fc);
          if (abs1(fc) < 1e-4 * lim || hi - lo < 1e-4 * lim) break;
          if (fc * fhi > 0) { hi = Fc; fhi = fc; if (side === -1) flo *= 0.5; side = -1; }
          else { lo = Fc; flo = fc; if (side === 1) fhi *= 0.5; side = 1; }
        }
        back(Fc);
        Fx = Fc; Fy *= scl;
        w1 = spin(Fx);
        u1 = (u0 + h * (r * w1 - vx)) / (1 + h * rel);
        /* the tread's give held to a little past the peak */
        const cap = CH.tread.over * MF.xp * lim, gl = sqrt((kx * u1) * (kx * u1) + (ky * l1) * (ky * l1));
        if (gl > cap) { const k = cap / gl; u1 *= k; W.l = l1 * k; } else W.l = l1;
      } else W.l = l1;
    } else W.l = l1;
    W.u = u1; W.w = w1; W.a += w1 * h;
    W.slip = (w1 * r - vx) / Math.max(abs1(vx), 0.5); W.vx0 = vx; W.vy0 = vy;
    W.fx = Fx; W.fy = Fy;
    /* the aligning torque winds a steered wheel back towards where it is going, through the steering's give (a
       moment's lag, the column's own) */
    /* (the bike) a motorcycle's front is held by its rider's hands and its own trail, which are its balance (bikes.ts): no
       car's column give */
    if (W.steer && !W.disc) W.dc += (clamp(-CH.comply * Fy / W.N0, -0.06, 0.06) - W.dc) * Math.min(1, h / 0.03);
    addAt(b, Cx, Cy, Cz, N * cnx + Fx * tx + Fy * lx, N * cny + Fx * ty + Fy * ly, N * cnz + Fx * tz + Fy * lz);
    soilDrag(b, W, N, vx, h, Cx + r * cnx, Cy + r * cny, Cz + r * cnz, tx, ty, tz);
  }
  /* The soil's compaction: the ground pressed down ahead of a wheel or a track's road wheel is work done, R = rr N, and
     the pressure that does it is along the rim's radii, so it passes through the hub: a force on the hub against its
     way along the ground, not a torque on the spin. That is why a vehicle bogs: its wheels can shear the soil for
     traction H, but what is left to move it is H - R (Bekker's drawbar pull), and where R is more than the grip it
     stands with its wheels spinning. The hold at a stand is Dahl's, as the hull's points: a give z that grows with
     the way gone and saturates at z_m, F = -R z / z_m (2 cm, EST), solved implicitly; a damper on its pre-slide give. */
  const SOILZ = 0.02;
  function soilDrag(b      , W       , N        , vx        , h        , hx        , hy        , hz        , tx        , ty        , tz        )       {
    const R = W.g.rr * N;
    if (!(R > 0)) { W.zr = 0; return; }
    const z0 = W.zr, z1 = (z0 + h * vx) / (1 + h * abs1(vx) / SOILZ);
    const k = R / SOILZ, c = 2 * 0.5 * sqrt(k * b.share);
    const F = clamp(-(k * z1 + c * (z1 - z0) / h), -R, R);
    W.zr = z1;
    addAt(b, hx, hy, hz, F * tx, F * ty, F * tz);
  }
  const abs1 = abs;
  function clamp(v        , a        , b        )         { return v < a ? a : v > b ? b : v; }

  /* The wheel's turn towards where the driver has the steering: every steered wheel turned about one centre on the line of
     the axles that do not steer (Ackermann), the inside wheel more; each at the steering's rate. */
  /* (the bike) A motorcycle's front: the forks, the wheel and the bars turn together about the steering head, raked back
     (rake, rad) so that the wheel's contact patch trails behind where the head's axis meets the ground (trail, m). Nobody
     sets its angle. Turned by what acts about that axis, I_s delta'' = sum of torques:
       THE LEAN      the ground's push up at the patch, behind the axis: when the bike leans it turns the wheel into the lean,
                     N t cos(rake) sin(lean); and once turned, the same push turns it further (the wheel's flop), N t sin(rake)
                     cos(rake) delta;
       THE GRIP      the tyre's push across at the patch, behind the axis: it turns the wheel back straight, -F_y t cos(rake);
       THE SPIN      the wheel's spin, I_w omega: a bike rolling into a lean turns its spinning front into the lean (the
                     gyroscope's precession), I_w omega cos(rake) phi';
       ITS DAMPER    -c_s delta' (the forks' bearings, the bars' own friction and a steering damper);
       THE RIDER     his hands on the bars (bikes.ts CH.bikeSteer: a torque, N m).
     So a bike moving fast enough stands up by itself: leaned, its front turns into the lean, it runs under its own mass and
     rights itself; and a rider who pushes the right bar turns its front left for a moment, it leans right, and the front
     follows the lean into a right bend. Figures EST, in the band of a sportbike's (rake 24 degrees, trail 0.1 m, the front
     assembly 0.5 kg m^2 about its axis). */
  function steerFront(b      , W       , T        , h        , run     )       {
    const rk = run.rake, t = run.trail, cr = Math.cos(rk), sr = Math.sin(rk), R = b.R;
    const lean = -DM.atan2(R[7], sqrt(Math.max(0, 1 - R[7] * R[7])));
    const st = CH.bikeFeel ? CH.bikeFeel(b, h) : null;
    const p = st ? st.p : 0;
    /* both of the pair's patches (a motorcycle's front is one wheel drawn as two halves) */
    let N = 0, Fy = 0;
    for (const V of b.wheels) if (V.steer && V.disc) { N += V.N; Fy += V.fy; }
    const spin = W.I * 2 * W.w;
    const sd = run.steerDamp, ub = Math.abs(b.vx * R[0] + b.vy * R[3] + b.vz * R[6]);
    const cs = Array.isArray(sd) ? sd[0] + (sd[1] - sd[0]) * Math.min(1, ub / (run.steerDampV || 30)) : sd;
    const Tq = N * t * cr * Math.sin(lean) + N * t * sr * cr * W.d - Fy * t * cr + spin * cr * p - cs * W.sr + T;
    W.sr += h * Tq / run.steerI;
    let d = W.d + h * W.sr;
    const lim = W.steer;
    if (d > lim) { d = lim; if (W.sr > 0) W.sr = 0; } else if (d < -lim) { d = -lim; if (W.sr < 0) W.sr = 0; }
    for (const V of b.wheels) if (V.steer && V.disc) { V.d = d; V.sr = W.sr; }
  }
  function steerWheels(b      , steer        , h        )       {
    const W0 = b.wheels;
    let ref               = null;
    for (const W of W0) if (W.steer && (!ref || W.x > ref.x)) ref = W;
    if (!ref) return;
    const dc = steer * ref.steer, L = ref.x - b.xr;
    const Rt = abs(dc) > 1e-4 ? L / DM.tan(dc) : Infinity;
    const step = b.steerRate * h;
    for (const W of W0) {
      if (!W.steer) continue;
      const want = Rt === Infinity ? 0 : DM.atan((W.x - b.xr) / (Rt - W.y));
      W.d += clamp(want - W.d, -step, step);
    }
  }

  /* ---- (piece 3) the engine, the torque converter, the gearbox, the differentials -------------------------------------

     THE ENGINE      Its torque at full throttle against its speed, as the makers publish it: rising from idle to its
                     most torque, falling from there to its rated power and on to the governor, which cuts it 3 per cent
                     past its most. Shut, it brakes: its own friction and pumping, 4 per cent of its most torque plus 9
                     at the governed speed. An idle governor holds it at idle; damage to it (the armour's v.systems)
                     takes its share of the torque. I_e dw_e/dt = T_engine - T_pump - the steering's draw.
     THE CONVERTER   A fluid coupling between the engine and the gearbox, as every vehicle here has (military vehicles and
                     interceptors are automatics): the pump takes T_p = (w_e / K)^2, K set so that with the output held
                     still at full throttle the engine settles at its stall speed; the turbine gives T_p times a ratio
                     that is the stall's (2 to 2.5) with the output still, falling to 1 at 0.85 of the engine's speed,
                     where the coupling point is; past it the pump's grip fades to nothing as the two speeds meet. Driven
                     backwards by the wheels (coasting down a hill) it brakes the vehicle on the engine. So a vehicle in
                     gear creeps at idle, stalls nothing, and pulls away with twice the engine's torque.
     THE GEARBOX     Its ratios times the final drive. Up a gear when the turbine's speed passes a point that rises with
                     the throttle (half way up the engine's range lifting off, near its governor flat out); down when it
                     falls past a lower one, and then straight to the gear the throttle and the speed call for (the
                     highest that keeps the engine over that line), skipping between: so a car floored out of a corner
                     kicks down at once to the gear it needs, and one braking changes down as it slows, ready to pull.
                     A second's hold after each shift before the next one up, so it cannot hunt (down at once, flat out
                     or under the brakes); a shift takes its time with a third of the torque through (an automatic's) or
                     none (a manual's clutch is out). Reverse and forward only near a stand.
     DIFFERENTIALS   Torque goes to each driven axle by its share and to each wheel of it equally, as an open
                     differential gives it; a limited-slip one adds a torque between the two wheels against their
                     difference in speed, up to 0.43 of what the axle carries (a bias of 2.5, a Torsen's); a locked one
                     holds them together. Between axles the same. An open differential with one wheel in the air spins
                     that wheel, and the vehicle stops: so the military classes lock or limit theirs.
     ITS INERTIA     The turbine and gearbox turn with the wheels through the gears: their inertia times the ratio
                     squared is felt at the wheels, so a wheel in first gear is slow to spin up.

     A vehicle with no one at its controls has its engine off and its handbrake on. */
                    
                                                                            
                                                                                    
                                                                                                            
                                      
   
  const RPM = Math.PI / 30;
  function fullTorque(P     , w        )         {
    const wi = P.idle * RPM, wt = P.rpmT * RPM, wp = P.rpmP * RPM, wm = P.max * RPM, Tp = P.P / wp, Tm = 0.85 * P.P / wm;
    if (w <= 0) return 0.5 * P.T;
    if (w < wi) return 0.5 * P.T + (0.7 * P.T - 0.5 * P.T) * w / wi;
    if (w < wt) return 0.7 * P.T + 0.3 * P.T * (w - wi) / (wt - wi);
    if (w < wp) return P.T + (Tp - P.T) * (w - wt) / (wp - wt);
    if (w < wm) return Tp + (Tm - Tp) * (w - wp) / (wm - wp);
    return w < 1.03 * wm ? Tm * (1.03 * wm - w) / (0.03 * wm) : 0;
  }
  function makeEngine(b      , P     , run     )         {
    const ws = (P.stall || P.rpmT) * RPM, K = ws / sqrt(fullTorque(P, ws));
    const E         = { P, w: 0, gear: 0, shift: 0, hold: 0, K, wIdle: P.idle * RPM, wMax: P.max * RPM, out: 0, load: 0, th: 0, on: false, cl: false, post: false, driven: [], share: [] };
    if (b.wheels.length && !b.tracks) {
      const sh = P.drive || run.axles.map(() => 1 / run.axles.length);
      b.wheels.forEach((W, i) => { const s = sh[W.axle] || 0; if (s > 0) { E.driven.push(i); E.share.push(s / 2); } });
    }
    return E;
  }
  /* The gear a driver starts a manual box in: second where it pulls away with half as much again as the ground and the
     slope ask (its engine held by the slipping clutch at a third of its range: THE CLUTCH), first where it does not (a
     steep slope, deep mud). Tank drivers of the 1940s started in second; first was a crawler for grades. */
  function launchGear(b      , E        )         {
    const P = E.P;
    if (P.gears.length < 2) return 1;
    const r = b.tracks ? b.tracks[0].r : b.wheels.length ? b.wheels[0].r : 0.4;
    const need = resistance(b) + b.m * CH.g * 0.05;
    const wL = E.wIdle + 0.35 * (E.wMax - E.wIdle);
    const pull = Math.min(fullTorque(P, wL), (P.clutch || 1.5) * P.T) * P.gears[1] * P.final * P.eff / r;
    return pull >= 1.5 * need ? 2 : 1;
  }
  /* What a vehicle's weight and its ground ask of its drive to hold its speed: the slope's share and the rolling loss. */
  function resistance(b      )         {
    let rr = 0, n = 0;
    for (const W of b.wheels) if (W.on) { rr += W.g.rr + (b.tracks ? 0 : W.rr); n++; }
    rr = n ? rr / n : 0;
    if (b.tracks) rr += b.tracks[0].rr;
    return b.m * CH.g * (Math.max(0, b.R[6]) + rr);
  }
  /* Whether a driver changes up by hand: with the clutch out for the whole shift the vehicle slows by what the ground and
     the slope take, and he goes up only where the next gear will still pull it at the speed it will then have. On a
     steep grade he stays in the gear he is in. */
  function upByHand(b      , E        , wo        )          {
    const P = E.P, R = resistance(b), r = b.tracks ? b.tracks[0].r : b.wheels.length ? b.wheels[0].r : 0.4;
    const w1 = wo - P.shift * R / b.m / r;
    if (!(w1 > 0)) return false;
    const n = P.gears[E.gear] * P.final, we = n * w1;
    if (we < 1.15 * E.wIdle) return false;
    return fullTorque(P, we) * n * P.eff / r > 1.1 * R;
  }
  function gearRatio(E        )         {
    const P = E.P;
    return E.gear >= 1 ? P.gears[E.gear - 1] * P.final : E.gear < 0 ? -P.rev * P.final : 0;
  }
  /* The drivetrain for one substep: the engine and gearbox turned on, the torque each driven wheel or sprocket gets put in
     b.drive (and each one's inertia as the drivetrain makes it felt in .Ie). */
  function drivetrain(v     , b      , h        )       {
    const E = b.eng ;
    const P = E.P, C = b.ctl;
    const tracks = b.tracks;
    const D = b.drive || (b.drive = new Float64Array(tracks ? 2 : b.wheels.length));
    for (let i = 0; i < D.length; i++) D[i] = 0;
    for (const W of b.wheels) W.Ie = W.I;
    if (tracks) for (const Tk of tracks) Tk.Ie = Tk.I;
    E.load = 0;
    if (!C || !(b.pow > 0)) { E.on = false; E.w = 0; E.gear = 0; E.out = 0; E.th = 0; b.pivot = false; b.meanI = 0; return; }
    if (!E.on) { E.on = true; E.w = E.wIdle; E.gear = 0; }
    const th = clamp(C.throttle || 0, 0, 1), dir = C.dir == null ? 1 : C.dir;
    /* the output's speed: the driven wheels' as the differentials average them, or the two sprockets' */
    let wo = 0;
    if (tracks) wo = 0.5 * (tracks[0].w + tracks[1].w);
    else for (let k = 0; k < E.driven.length; k++) wo += E.share[k] * b.wheels[E.driven[k]].w;
    const R = b.R, vAlong = b.vx * R[0] + b.vy * R[3] + b.vz * R[6];
    /* forward or reverse, chosen only near a stand */
    /* (a gear put in at a stand takes the box's own time, or half a second by hand: no double-declutching for it, EST) */
    const sel = P.box === 'manual' ? Math.min(P.shift, 0.5) : P.shift;
    if (dir === 0) E.gear = 0;
    else if (dir > 0 && E.gear < 1) { if (vAlong > -1) { E.gear = P.box === 'manual' ? launchGear(b, E) : 1; E.shift = sel; E.hold = sel + 1; } else E.gear = 0; }
    else if (dir < 0 && E.gear !== -1) { if (vAlong < 1) { E.gear = -1; E.shift = sel; E.hold = sel + 1; } else E.gear = 0; }
    if (E.shift > 0) E.shift -= h;
    if (E.hold > 0) E.hold -= h;
    let ratio = gearRatio(E);
    /* the shifts (THE GEARBOX) */
    if (E.gear >= 1 && E.shift <= 0) {
      const span = E.wMax - E.wIdle, wt = ratio * wo, manual = P.box === 'manual';
      const up = E.wIdle + span * (0.5 + 0.45 * th);
      /* (fix round, racing-3's request) An automatic's line down from a gear lies under where the shift up into it lands
         (the line up times the step between the two ratios, less 15 per cent), or a shift up at full throttle lands under
         it and the box hunts: the patrol car's 1-2 step is 0.56 of the ratio, so up at 5,735 rpm landed at 3,218 under
         the line down at 3,350; with the wheels spinning in first it went 1>2>1 and sat on its governor in first for a
         second (0-60 km/h 3.65 s against 2.7). */
      const step = E.gear > 1 ? P.gears[E.gear - 1] / P.gears[E.gear - 2] : 1;
      const down = manual ? 1.15 * E.wIdle : Math.min(E.wIdle + span * (0.15 + 0.35 * th), 0.85 * step * up);
      const braking = !!C && C.brake > 0.05;
      let want = E.gear;
      /* (articulated) not while the driver holds it (C.low): a wheel spinning at a crawl drives the box's output and an
         automatic goes up on it, as a real one does; a driver who feels it holds the lever in a low gear. Before, a tractor
         straddling a hummock with two wheels in the air spun them into twelfth gear at a stand, throttle flat. */
      /* (the open road: an engine's kick) the driver of a modern engine changes down when he wants its power: his foot down
         and the engine under its torque's peak, one gear down if it keeps him under 0.85 of the governor (a car lugging up a
         cutting's side in fifth at 2,200 rpm, flat out at 75 km/h, a third of its power to hand) */
      const kick = manual && P.kick && E.gear > 1 && th > 0.85 && wt < P.rpmT * 0.10472 && P.gears[E.gear - 2] * P.final * wo < 0.85 * E.wMax;
      if (kick) want = E.gear - 1;
      else if (E.gear < P.gears.length && wt > up && !(C && C.low)) { if (!manual || upByHand(b, E, wo)) want = E.gear + 1; }
      else if (E.gear > 1 && wt < down) {
        if (manual) {
          /* by hand: slowed so far that the clutch must slip, the gear he would start in; labouring short of that (the
             engine dragged down near its idle, under 1.15 of it: EST), one gear down, never into one that would take it
             past its governor. A driver lets a big slow engine pull from low in its range, as the radials did */
          if (!E.cl) want = Math.min(E.gear, launchGear(b, E));
          else if (P.gears[E.gear - 2] * P.final * wo < 0.9 * E.wMax) want = E.gear - 1;
        } else {
          /* straight to the gear the throttle and the speed call for: the lowest that leaves the engine room to pull
             before its next shift up (under 0.9 of the point it would go up at) */
          for (let g = 1; g < E.gear; g++) if (P.gears[g - 1] * P.final * wo <= 0.9 * up) { want = g; break; }
        }
      }
      /* up only after the hold (so it cannot hunt), or at once with the engine on its governor (the hold is against
         hunting, not against the governor: a box goes up there whatever); down at once on a kick-down or under the brakes */
      if (want !== E.gear && (E.hold <= 0 || (want > E.gear && !manual && E.w >= E.wMax) || (want < E.gear && (th > 0.8 || braking)))) { E.gear = want; E.shift = P.shift; E.hold = P.shift + 1; }
      ratio = gearRatio(E);
    }
    /* the converter, or the clutch */
    let we = E.w;
    const wt = ratio * wo;
    let Tp = 0, Tt = 0, inGear = false;
    if (P.box === 'manual') {
      /* THE CLUTCH. A dry plate between the engine and the box, which holds up to its capacity (1.5 times the engine's
         most torque, EST: a clutch is made with that margin) and slips past it. The driver works it as a driver does:
         out at a stand and in every shift; let in as the engine is revved, so it bites as the engine comes up from
         idle to a third of its range and holds it there while the vehicle gathers way (the clutch's torque rising with
         the engine's speed is what keeps it from stalling); fully in once the two shafts turn together, and kept in
         until the box's input falls to the engine's idle, where he must slip it again or stall. After a shift he has
         matched the engine to the box (double-declutching) and lets it straight in. Slipping, it passes what its plates
         bear, drawn towards holding (stiffly, as the differentials hold: never more than closes the gap in a substep);
         once what it must pass to hold is within what it bears, it holds: it is in. In, the engine turns with the box
         as one shaft, its torque straight through and its inertia felt at the wheels through the gears. So a manual
         box does not creep, and pulls away on the engine's own torque, without a converter's doubling. */
      const wL = E.wIdle + 0.35 * (E.wMax - E.wIdle);
      /* (the box's input turning the wrong way, rolling back on a hill, is as low as can be: he slips it to stop it) */
      const low = wt < 1.05 * E.wIdle, cap = (P.clutch || 1.5) * P.T;
      if (ratio === 0 || E.shift > 0) { E.cl = false; E.post = ratio !== 0; }
      else if (E.post) { E.post = false; E.cl = !low; }
      else if (low) E.cl = false;
      if (E.cl) inGear = true;
      else {
        const e = ratio === 0 || E.shift > 0 ? 0 : clamp((we - E.wIdle) / (wL - E.wIdle), 0, 1);
        if (e > 0) {
          let Io = P.Itb;
          if (tracks) Io += (tracks[0].I + tracks[1].I) / (ratio * ratio);
          else for (let k = 0; k < E.driven.length; k++) Io += b.wheels[E.driven[k]].I / (ratio * ratio);
          const cL = 0.35 * Math.min(P.I, Io) / h, want = cL * (we - wt);
          Tp = clamp(want, -cap * e, cap * e); Tt = Tp;
          if (e >= 1 && !low && abs(want) < cap) E.cl = true;
        }
      }
    } else if (ratio !== 0) {
      if (wt <= we) {
        const SR = we > 1e-3 ? wt / we : 0, f = SR <= 0.85 ? 1 : (1 - SR) / 0.15, x = we / E.K;
        Tp = x * x * f;
        Tt = (SR <= 0 ? P.tr : SR < 0.85 ? P.tr - (P.tr - 1) * SR / 0.85 : 1) * Tp;
      } else { const x = (wt - we) / E.K; Tp = -0.8 * x * x; Tt = Tp; }
    } else { const x = we / E.K; Tp = 0.03 * x * x; }
    /* the engine: the throttle, its idle governor and its governor at the top */
    let te = th;
    if (we < E.wIdle) te = Math.max(te, clamp((E.wIdle - we) / (0.12 * E.wIdle), 0, 1) * 0.4);
    if (we > E.wMax) te *= clamp((1.03 * E.wMax - we) / (0.03 * E.wMax), 0, 1);
    if (inGear) {
      /* a clutch that is in: the engine turns with the box */
      we = wt;
      te = th;
      if (we < E.wIdle) te = Math.max(te, clamp((E.wIdle - we) / (0.12 * E.wIdle), 0, 1) * 0.4);
      if (we > E.wMax) te *= clamp((1.03 * E.wMax - we) / (0.03 * E.wMax), 0, 1);
    }
    const loss = P.T * (0.04 + 0.09 * we / E.wMax);
    const Te = te * (fullTorque(P, we) + loss) * b.pow - loss;
    if (inGear) { E.w = Math.max(0, we); Tt = Te - E.load; }
    else E.w = Math.max(0, we + h * (Te - Tp - E.load) / P.I);
    E.th = te;
    /* the output: what the turbine gives through the gears, a third of it in a shift (none, by hand: the clutch is out) */
    const Tout = Tt * ratio * P.eff * (E.shift > 0 && P.box !== 'manual' ? 0.35 : 1);
    E.out = Tout;
    const Ir = (P.Itb + (inGear ? P.I : 0)) * ratio * ratio;
    if (tracks) {
      D[0] = D[1] = 0.5 * Tout;
      for (const Tk of tracks) Tk.Ie = Tk.I + 0.5 * Ir;
      steerTracks(v, b, h, we);
      return;
    }
    for (let k = 0; k < E.driven.length; k++) { const i = E.driven[k], W = b.wheels[i]; D[i] = E.share[k] * Tout; W.Ie = W.I + E.share[k] * Ir; }
    /* the differentials: across each driven axle, then between the axles */
    const lock = (i        , j        , cap        ) => {
      const Wi = b.wheels[i], Wj = b.wheels[j], c = 0.35 * Math.min(Wi.Ie, Wj.Ie) / h;
      const t = clamp(-c * (Wi.w - Wj.w), -cap, cap);
      D[i] += t; D[j] -= t;
    };
    const capOf = (kind        , T        ) => kind === 'locked' ? 1e12 : kind === 'lsd' ? 0.43 * abs(T) + 0.01 * P.T : 0;
    const axles             = [];
    for (let k = 0; k < E.driven.length; k++) { const i = E.driven[k], a = b.wheels[i].axle; (axles[a] || (axles[a] = [])).push(i); }
    const means           = [], ais           = [];
    let mean = 0, nA = 0;
    axles.forEach((list, a) => {
      if (!list) return;
      /* (articulated) a cross-axle lock the driver has engaged (C.difflock, where the vehicle has one: P.difflock) drives
         both wheels together, so one in the air no longer takes all the drive */
      if (list.length === 2) { const cap = capOf(C && C.difflock && P.difflock ? 'locked' : P.diff, D[list[0]] + D[list[1]]); if (cap > 0) lock(list[0], list[1], cap); }
      const m = list.reduce((s, i) => s + b.wheels[i].w, 0) / list.length;
      means.push(m); ais.push(a); mean += m; nA++;
    });
    if (nA > 1 && P.centre !== 'open') {
      mean /= nA;
      for (let k = 0; k < nA; k++) {
        const list = axles[ais[k]], Ia = list.reduce((s, i) => s + b.wheels[i].Ie, 0);
        const c = 0.3 * Ia / h, cap = capOf(P.centre, Tout / nA), t = clamp(-c * (means[k] - mean), -cap, cap);
        for (const i of list) D[i] += t / list.length;
      }
    }
  }

  /* ---- (piece 3) tracks ---------------------------------------------------------------------------------------------

     A track is a band laid on the ground under its road wheels, driven by its sprocket. Each road wheel is on its own
     torsion bar (a Wheel, its spring and damper as a wheel's); the track under it is where the ground is sheared. The
     sprocket and the idler at the ends stand higher and meet only a bank or a step.
     THE SHEAR       The ground under a track is sheared by the track's slip, and holds by Janosi and Hanamoto:
                     tau = tau_max (1 - e^(-j / K)), j the shear's displacement and K the soil's shear length. Soil passes
                     under the track from its leading end, so the shear at a road wheel is the slip times its distance
                     from that end: each road wheel's patch is a tyre's tread whose relaxation length is that distance,
                     du/dt = (v_track - v_x) - (|v_x| / x_from_front) u, and the sum of the patches is the Janosi
                     integral, a road wheel at a time. Across, the same with the sideways sliding, and the two together
                     are one shear, along its own direction, held to mu N: so a track turning on the spot is resisted
                     by the ends sliding sideways, more on ground that grips.
     THE SPROCKET    One spin a side: I dw/dt = T_drive + T_steer - r (sum of the patches' push) - the brake and the
                     track's own losses (3.5 to 4 per cent of the weight on it, a heavy price on a made road), solved at
                     the substep's end with every patch of its side together, as the tyre and its wheel are.
     STEERING        The steering unit holds the two sprockets to a difference in speed: the turn the driver asks for, a
                     rate of turn that is 0.6 rad/s at a stand (a pivot) and falls with speed so that a turn at speed
                     asks no more than about 3.5 m/s^2 across, against what the unit can give (its torque); the power
                     it puts into one track and takes from the other is drawn from the engine. A broken track is not
                     driven and drags. */
                                                                                                                                                                                                                               
  function tracksOf(b      , run     )       {
    const T = run.tracks, n = T.n, mg = b.m * CH.g, om = 2 * Math.PI * run.ride;
    const N0 = mg / (2 * n), mc = N0 / CH.g, k = mc * om * om, c = 2 * run.zeta * sqrt(k * mc), s0 = N0 / k;
    b.tracks = [];
    for (const side of [-1, 1]) {
      const idx           = [];
      const add = (x        , r        , droop        , kk        , cc        , travel        , N        ) => {
        idx.push(b.wheels.length);
        b.wheels.push({ x, y: side * T.half, r, I: 1, Ie: 1, k: kk, c: cc, travel, droop, arb: 0, steer: 0, brake: 0, axle: -1, side, pair: -1, N0: N,
          mu: T.mu, Cs: 0, Ck: 0, sig: 1, rr: 0, disc: false, rc: 0, Cg: 0, edge: 0, sr: 0, w: 0, a: 0, u: 0, l: 0, s: Math.max(0, N / kk), d: 0, N, slip: 0, sa: 0, on: true,
          bw: T.pad, bl: T.len / n, g: FIRM, front: false, ab: 1, zr: 0, dc: 0, fx: 0, fy: 0, sl0: 0, a0: 0, cl: 0, clT: 0, vx0: 0, vy0: 0,
          gT: NaN, gx: NaN, gy: NaN, gS: NaN, gzx: 0, gzy: 0, gz: 0, sk: 0, ce: noEdge(), wd: new Float64Array(2), lead: false, band: false, nb: null });
      };
      for (let i = 0; i < n; i++) add(T.len / 2 - i * T.len / (n - 1), T.rw, T.rw - s0, k, c, Math.max(run.travel, 1.4 * s0), N0);
      b.wheels[idx[0]].lead = b.wheels[idx[n - 1]].lead = true;
      /* the sprocket and the idler: the track's ends, high and stiff, meeting only what stands up */
      for (const e of [T.sprocket, T.idler]) { add(e[0], e[2], e[1], 10 * k, 2 * c, 0.06, N0); b.wheels[idx[idx.length - 1]].lead = true; }
      const rs = T.sprocket[2];
      b.tracks.push({ w: 0, r: rs, I: 1.3 * T.mass * rs * rs, Ie: 1.3 * T.mass * rs * rs, brake: 0.35 * mg * rs, travel: 0, idx,
        front: T.len / 2 + 0.25, rear: -T.len / 2 - 0.25, mu: T.mu, lat: T.lat || 0.6, rr: T.rr, half: T.half, ok: true, buf: new Float64Array(idx.length * 17) });
    }
    b.share = b.m / (2 * n);
    if (CH.band.on) { b.nDraw = b.wheels.length; bandOf(b, run, k, c, N0); }
  }
  /* (The tracks 7.28) THE BAND'S INCLINED RUNS. Between the end road wheel and the wheel at that end of the track (the
     sprocket or the idler, standing higher) the track runs up at a slant: the line touching both wheels on their outer,
     lower side. Without it a step taller than the road wheels' hubs met nothing until the hull's box at belly height,
     and a tank stopped at a wall it should have climbed (a Basilisk at 0.9 m; a Basilisk in a compound pit of the
     battle's hollows held there 69 s: soak S5) and the 1944 tractors could not climb a reef's 0.32 m ledge on the way in.
     For two circles, centres C1 and C2 a distance d apart (D = C2 - C1 at an angle alpha), radii r1 and r2, the line
     touching both on one side has a normal n with n . D = r1 - r2, so n lies at alpha - acos((r1 - r2) / d) (the front
     run, D forward and up: n down and forward) or alpha + acos(...) (the rear run), and touches them at C + r n. Along
     it, every CH.band.step metres, a stiff disc of radius CH.band.rho stands just inside the line: a contact like the
     track's ends (stiff, a few centimetres of give), one of the track's patches, so the band grips what it meets with the
     track's own speed and the edge of a step is met against the band and climbed as a track climbs it. The discs are at the
     end of the wheels (b.nDraw: the drawing draws the band from its wheels as before) and touch nothing on level ground. */
  function bandOf(b      , run     , k        , c        , N0        )       {
    const T = run.tracks, rho = CH.band.rho;
    for (let side = 0; side < 2; side++) {
      const Tk = b.tracks [side], y = (side ? 1 : -1) * T.half;
      /* each road wheel's neighbours along the band, ahead and behind (wallMeet: the band under the road wheels) */
      /* (the end road wheels' neighbours are the wheels at the track's ends: the sprocket or the idler, front and back) */
      const eF = T.sprocket[0] > 0 ? Tk.idx[T.n] : Tk.idx[T.n + 1], eB = T.sprocket[0] > 0 ? Tk.idx[T.n + 1] : Tk.idx[T.n];
      for (let i = 0; i < T.n; i++) (b.wheels[Tk.idx[i]]       ).nb = [i > 0 ? Tk.idx[i - 1] : eF, i < T.n - 1 ? Tk.idx[i + 1] : eB];
      for (const front of [true, false]) {
        const e = T.sprocket[0] > 0 === front ? T.sprocket : T.idler;
        const x1 = front ? T.len / 2 : -T.len / 2, z1 = T.rw, r1 = T.rw, x2 = e[0], z2 = e[1], r2 = e[2];
        const Dx = x2 - x1, Dz = z2 - z1, d = sqrt(Dx * Dx + Dz * Dz);
        if (!(d > abs(r1 - r2) + 0.05)) continue;
        const al = DM.atan2(Dz, Dx), be = Math.acos(clamp((r1 - r2) / d, -1, 1)), ps = front ? al - be : al + be;
        const nx = DM.cos(ps), nz = DM.sin(ps);
        const p1x = x1 + r1 * nx, p1z = z1 + r1 * nz, p2x = x2 + r2 * nx, p2z = z2 + r2 * nz;
        const L = sqrt((p2x - p1x) * (p2x - p1x) + (p2z - p1z) * (p2z - p1z)), m = Math.max(1, Math.floor(L / CH.band.step));
        /* the run's chain from its road wheel to its end wheel: each disc's neighbours along the band, ahead (the way the
           hull goes forward) and behind, as the road wheels have theirs */
        const chain = [front ? Tk.idx[0] : Tk.idx[T.n - 1]];
        for (let j = 1; j <= m; j++) chain.push(b.wheels.length + j - 1);
        chain.push(front ? eF : eB);
        for (let j = 1; j <= m; j++) {
          const f = j / (m + 1), cx = p1x + f * (p2x - p1x) - rho * nx, cz = p1z + f * (p2z - p1z) - rho * nz;
          const nbj = front ? [chain[j + 1], chain[j - 1]] : [chain[j - 1], chain[j + 1]];
          Tk.idx.push(b.wheels.length);
          b.wheels.push({ x: cx, y, r: rho, I: 1, Ie: 1, k: 10 * k, c: 2 * c, travel: 0.04, droop: cz, arb: 0, steer: 0, brake: 0, axle: -1, side: side ? 1 : -1, pair: -1, N0,
            mu: T.mu, Cs: 0, Ck: 0, sig: 1, rr: 0, w: 0, a: 0, u: 0, l: 0, s: 0, d: 0, N: 0, slip: 0, sa: 0, on: false,
            bw: T.pad, bl: CH.band.step, g: FIRM, front: false, ab: 1, zr: 0, dc: 0, fx: 0, fy: 0, sl0: 0, a0: 0, cl: 0, clT: 0, vx0: 0, vy0: 0,
            gT: NaN, gx: NaN, gy: NaN, gS: NaN, gzx: 0, gzy: 0, gz: 0, sk: 0, ce: noEdge(), wd: new Float64Array(2), lead: true, band: true, nb: nbj }       );
        }
      }
      Tk.buf = new Float64Array(Tk.idx.length * 17);
    }
  }
  /* the steering unit: between the sprockets, drawing on the engine for what it puts in */
  function steerTracks(v     , b      , h        , we        )       {
    const C = b.ctl, Tk = b.tracks , E = b.eng , D = b.drive ;
    if (!Tk[0].ok || !Tk[1].ok) return;
    const st = C ? clamp(C.steer || 0, -1, 1) : 0, rs = Tk[0].r;
    const vm = 0.5 * (Tk[0].w + Tk[1].w) * rs;
    /* A controlled differential (the 1944 classes: steer 'diff') turns by braking one side's drum, which slows that
       track and speeds the other by the differential's own ratio: one radius (Rmin) with the lever hard over, a wider
       one slipping the drum, and no turn at all at a stand. A hydrostatic unit (the rest) asks the rate itself. */
    const diff = E.P.steer === 'diff';
    const yaw = diff ? st * Math.min(abs(vm) / (E.P.Rmin || 9), 3.5 / Math.max(abs(vm), 0.1)) * (vm < 0 ? -1 : 1) : st * Math.min(0.6, 3.5 / Math.max(abs(vm), 0.1));
    /* + steer, a turn to the right: the right track slower */
    const want = -yaw * 2 * Tk[0].half / rs, now = Tk[1].w - Tk[0].w;
    /* a hydrostatic drive is stiff: the unit pushes harder for as long as the difference is not met (its integral),
       up to the torque its pressure gives */
    const c = 0.35 * Math.min(Tk[0].Ie, Tk[1].Ie) / h, cap = E.P.steerT || 0.3 * E.P.T * E.P.gears[0] * E.P.final, err = want - now;
    b.steerI = clamp(b.steerI + clamp(err, -3, 3) * cap * h / 0.6, -cap, cap);
    const t = clamp(c * err + b.steerI, -cap, cap);
    D[1] += t; D[0] -= t;
    const pw = t * now;
    if (pw > 0 && we > 1) E.load = pw / we;
    /* A turn on the spot is made in neutral, and in it the gearbox holds its output still (a pivot-steering transmission
       engages two of its ranges at once, so the shaft that drives both tracks the same way cannot turn): the steering unit
       turns the tracks against each other about a hull that stands. Without the hold their mean was free, and a tank told
       to pivot across a slope of 8 degrees ran 15 m down it in ten seconds. Held as the difference is (stiff, with an
       integral), up to what the clutches bear: the engine's stall torque through first gear (EST, the torque that range
       is made to carry). Taken up only below a walking pace (no gearbox is shifted to a pivot at speed), and kept while
       the turn lasts. */
    const piv = !diff && C && C.dir === 0 && abs(st) > 0.02;
    if (piv && (b.pivot || abs(vm) < 1)) {
      b.pivot = true;
      const P = E.P, capM = P.T * P.tr * P.gears[0] * P.final, cm = 0.35 * (Tk[0].Ie + Tk[1].Ie) / h, wm = 0.5 * (Tk[0].w + Tk[1].w);
      b.meanI = clamp(b.meanI - clamp(wm, -3, 3) * capM * h / 0.6, -capM, capM);
      const tm = clamp(-cm * wm + b.meanI, -capM, capM);
      D[0] += 0.5 * tm; D[1] += 0.5 * tm;
    } else { b.pivot = false; b.meanI = 0; }
  }
  /* One side's track for a substep: its patches against the ground and its sprocket, solved together. */
  function trackSide(sim     , b      , Tk       , h        , T        , Tb        )       {
    const n = Tk.idx.length, B = Tk.buf, r = Tk.r, I = Tk.Ie;
    let A = 0, Bs = 0, Nside = 0, m = 0;
    /* (7.28) the band's discs are read only near an edge (a wheel of the hull kept one, or an end wheel's look ahead saw
       ground standing up, within 2 s): on open ground they stand clear of it, and read every substep they cost a tracked
       hull half as much again */
    const band = b.t - b.edgeT < 2;
    for (let k = 0; k < n; k++) {
      const W = b.wheels[Tk.idx[k]], o = k * 17;
      if ((!band && (W       ).band) || !contactOf(sim, b, W, h)) { W.u = 0; W.l = 0; W.zr = 0; W.fx = W.fy = 0; B[o] = 0; if (!band && (W       ).band) { W.on = false; W.N = 0; } continue; }
      const N = CT.N, vx = CT.vx, vy = CT.vy;
      const sig = Math.max(0.15, vx >= 0 ? Tk.front - W.x : W.x - Tk.rear);
      const mu = Tk.mu * W.g.tmu / FIRM.tmu, Ks = W.g.tK, kl = mu * N / Ks, cl = 2 * CH.tread.zeta * sqrt(kl * b.share);
      /* the shear relaxes as the soil passes under (|v_x| / x_from_front) and, once it has given way, as it slides
         (|slip| / 3K, Dahl's, as the hull's points): so a sliding patch's shear turns to the way it slides */
      const sx = Tk.w * r - vx, sl = sqrt(sx * sx + vy * vy);
      const a = abs(vx) / sig + sl / (3 * Ks), den = 1 + h * a;
      const al = (W.u - h * vx) / den, be = h * r / den, Kl = kl + cl / h;
      A += Kl * al - (cl / h) * W.u; Bs += Kl * be; Nside += N; m++;
      B[o] = N; B[o + 1] = al; B[o + 2] = be; B[o + 3] = (W.l + h * vy) / den; B[o + 4] = mu; B[o + 5] = Ks; B[o + 6] = cl;
      B[o + 7] = CT.Cx; B[o + 8] = CT.Cy; B[o + 9] = CT.Cz; B[o + 10] = CT.cnx; B[o + 11] = CT.cny; B[o + 12] = CT.cnz;
      B[o + 13] = CT.tx; B[o + 14] = CT.ty; B[o + 15] = CT.tz; B[o + 16] = vx;
      W.slip = vx; W.sa = vy;
      LX[k] = CT.lx; LY[k] = CT.ly; LZ[k] = CT.lz;
    }
    const tf = Tb + Tk.rr * Nside * r + (Tk.ok ? 0 : 0.5 * Nside * r);
    const w0 = Tk.w;
    const solve = (Tn        ) => (w0 + (h / I) * (Tn - r * A)) / (1 + h * r * Bs / I);
    let w1        ;
    if (abs(w0) > 1e-6) { w1 = solve(T - (w0 > 0 ? tf : -tf)); if (w1 * w0 < 0) w1 = 0; }
    else { const need = T - r * A; w1 = abs(need) <= tf ? 0 : solve(T - (need > 0 ? tf : -tf)); }
    /* each patch's shear at the substep's end, and the soil's hold on it */
    let Fsum = 0;
    for (let k = 0; k < n; k++) {
      const W = b.wheels[Tk.idx[k]], o = k * 17;
      if (!(B[o] > 0)) continue;
      const N = B[o], mu = B[o + 4], Ks = B[o + 5], cl = B[o + 6];
      let u1 = B[o + 1] + B[o + 2] * w1, l1 = B[o + 3];
      let j = sqrt(u1 * u1 + l1 * l1);
      if (j > 5 * Ks) { const s = 5 * Ks / j; u1 *= s; l1 *= s; j = 5 * Ks; }
      const fade = DM.exp(-j / Ks), hold = j > 1e-12 ? mu * N * (1 - fade) / j : mu * N / Ks;
      /* sideways the track holds less than along it (its lateral resistance coefficient): the shear's ellipse */
      let Fx = hold * u1 + fade * cl * (u1 - W.u) / h, Fy = -Tk.lat * (hold * l1 + fade * cl * (l1 - W.l) / h);
      const lim = mu * N, ex = Fx / lim, ey = Fy / (Tk.lat * lim), el = sqrt(ex * ex + ey * ey);
      if (el > 1) { Fx /= el; Fy /= el; }
      W.u = u1; W.l = l1; W.fx = Fx; W.fy = Fy;
      Fsum += Fx;
      addAt(b, B[o + 7], B[o + 8], B[o + 9], N * B[o + 10] + Fx * B[o + 13] + Fy * LX[k], N * B[o + 11] + Fx * B[o + 14] + Fy * LY[k], N * B[o + 12] + Fx * B[o + 15] + Fy * LZ[k]);
      /* the soil pressed down under the plate, as under a tyre: a force on the road wheel's hub against its way */
      soilDrag(b, W, N, B[o + 16], h, B[o + 7] + W.r * B[o + 10], B[o + 8] + W.r * B[o + 11], B[o + 9] + W.r * B[o + 12], B[o + 13], B[o + 14], B[o + 15]);
    }
    /* the sprocket turned by what the ground really gave (where the soil's hold fell short of the straight line) */
    if (m) {
      const lin = A + Bs * w1;
      if (abs(lin - Fsum) > 0.02 * (abs(lin) + 1)) {
        /* (a sprocket standing still stays so while its brake and losses hold what the ground puts on it) */
        let w2 = NaN;
        if (abs(w0) > 1e-6) { w2 = w0 + (h / I) * (T - (w0 > 0 ? tf : -tf) - r * Fsum); if (w2 * w0 < 0) w2 = NaN; }
        if (w2 !== w2) { const need = T - r * Fsum - I * w0 / h; w2 = abs(need) <= tf ? 0 : w0 + (h / I) * (T - (need > 0 ? tf : -tf) - r * Fsum); }
        w1 = w2;
        /* and each patch's shear follows the sprocket's real speed (as a tyre's tread follows its wheel) */
        for (let k = 0; k < n; k++) {
          const W = b.wheels[Tk.idx[k]], o = k * 17;
          if (!(B[o] > 0)) continue;
          let u1 = B[o + 1] + B[o + 2] * w1;
          const Ks = B[o + 5], j = sqrt(u1 * u1 + W.l * W.l);
          if (j > 5 * Ks) u1 *= 5 * Ks / j;
          W.u = u1;
        }
      }
    } else {
      const stop = h * tf / I;
      w1 = w0 + h * T / I; w1 = w1 > stop ? w1 - stop : w1 < -stop ? w1 + stop : 0;
    }
    Tk.w = w1; Tk.travel += w1 * r * h;
    for (const i of Tk.idx) { const W = b.wheels[i]; W.a = Tk.travel / W.r; }
  }
  const LX = new Float64Array(64), LY = new Float64Array(64), LZ = new Float64Array(64);

  /* ---- (wave 3) joints between bodies, and other forces ------------------------------------------------------------

     A rope or a bar from a point of one body to a point of another, or to a place in the world (a post, a tree, a winch
     on something that is not a body, whose place and velocity its owner keeps up to date), as the battle's recovery
     cables and towbars are. It is a spring and a damper along the line between its two ends, T = k (d - len) + c dd/dt:
     a rope only pulls, and pulls only when drawn out past its length; a bar pushes and pulls. Its stiffness is set when it
     is made, from the pair as they are then: each end's give along the line is its body's mass and the turn the pull
     gives it there, 1/m_e = 1/m + the moment arm's square over the inertia about it, the two in series, ringing at f (Hz:
     a steel cable with its shackles and the hulls' give about 2, a towbar about 4; EST, the caller's), damped at zeta of
     critical. It is kept: a rope's stiffness is the rope's, and one worked out afresh from how the bodies lie would
     change as they swing, and a spring whose stiffness the swing changes is pumped by it (two free bodies on a bar gained
     energy from 100 to 345 kJ in a minute that way). The force is
     equal and opposite at its two ends at every substep, worked out once at the substep's start from both bodies as they
     are then: two joined bodies are stepped together, a substep of each in turn (the group), not one after the other
     whole steps apart, so neither end ever stands where the other body is not. Past its breaking load `most` (N) a
     joint parts (j.broken), and is let go.
     The ringing is stable at the substep for f up to many tens of hertz (omega h < 2: 76 Hz at 1/240 s); the end's give
     is taken along the line as it lies, so a joint pulled across a hull's long axis is felt as stiff as it really is. */
                   
                                                                                                                                      
                                                                                                   
                                                                                                                   
                                                                                                                            
                                                                                                                        
                                                                                                                      
                                                                           
   
  /* Each end's give along the line: 1 / m_e. */
  function giveAlong(b      , rx        , ry        , rz        , nx        , ny        , nz        )         {
    const R = b.R, ux = ry * nz - rz * ny, uy = rz * nx - rx * nz, uz = rx * ny - ry * nx;
    const bx = R[0] * ux + R[3] * uy + R[6] * uz, by = R[1] * ux + R[4] * uy + R[7] * uz, bz = R[2] * ux + R[5] * uy + R[8] * uz;
    return 1 / b.m + bx * bx / b.Ix + by * by / b.Iy + bz * bz / b.Iz;
  }
  function jointForce(J       )       {
    J.fx = J.fy = J.fz = 0;
    const A       = J.a._ch, B              = J.b ? J.b._ch : null;
    if (!A || (J.b && !B)) return;
    const p = pointOf(A, J.pa[0], J.pa[1], J.pa[2]);
    const ax = p.x, ay = p.y, az = p.z, avx = p.vx, avy = p.vy, avz = p.vz;
    let bx = J.pb[0], by = J.pb[1], bz = J.pb[2], bvx = 0, bvy = 0, bvz = 0;
    if (B) { const q = pointOf(B, J.pb[0], J.pb[1], J.pb[2]); bx = q.x; by = q.y; bz = q.z; bvx = q.vx; bvy = q.vy; bvz = q.vz; }
    else if (J.pv) { bvx = J.pv[0]; bvy = J.pv[1]; bvz = J.pv[2]; }
    J.ax = ax; J.ay = ay; J.az = az; J.bx = bx; J.by = by; J.bz = bz;
    /* (articulated) A pin holds its two points together every way, as a kingpin in the fifth wheel's jaws: a spring and a
       damper on the gap between them as it lies, its stiffness from the two masses (1/m_e = 1/m_a + 1/m_b: the pin lies
       near both centres, and their turns add little), set once as a rope's is. A plate only pushes, along the first
       body's up, and lets the other slide across it (greased), as the fifth wheel's plate under the trailer's nose: one
       each side of the pin is what keeps a trailer from rolling off it. The trailer swings and rocks on the pin, as on a
       real fifth wheel, and rolls with the tractor. */
    if (J.kind === 'pin' || J.kind === 'plate') {
      if (!(J.k > 0)) {
        const me = 1 / (1 / A.m + (B ? 1 / B.m : 0)), om = 2 * Math.PI * J.f;
        J.k = me * om * om; J.c = 2 * J.zeta * sqrt(J.k * me);
      }
      const gx = bx - ax, gy = by - ay, gz = bz - az, dvx = bvx - avx, dvy = bvy - avy, dvz = bvz - avz;
      if (J.kind === 'pin') {
        const fx = J.k * gx + J.c * dvx, fy = J.k * gy + J.c * dvy, fz = J.k * gz + J.c * dvz;
        J.d = sqrt(gx * gx + gy * gy + gz * gz); J.T = sqrt(fx * fx + fy * fy + fz * fz);
        if (J.T > J.most) { J.broken = true; return; }
        J.fx = fx; J.fy = fy; J.fz = fz;
        return;
      }
      const R = A.R, ux = R[2], uy = R[5], uz = R[8], gap = gx * ux + gy * uy + gz * uz;
      J.d = gap; J.T = 0;
      if (!(gap < 0)) return;
      const N = Math.max(0, -J.k * gap - J.c * (dvx * ux + dvy * uy + dvz * uz));
      J.T = N; J.fx = -N * ux; J.fy = -N * uy; J.fz = -N * uz;
      return;
    }
    let nx = bx - ax, ny = by - ay, nz = bz - az;
    const d = sqrt(nx * nx + ny * ny + nz * nz);
    J.d = d; J.T = 0;
    if (!(d > 1e-6)) return;
    nx /= d; ny /= d; nz /= d;
    const st = d - J.len;
    if (J.kind === 'rope' && !(st > 0)) return;
    if (!(J.k > 0)) {
      const gA = giveAlong(A, ax - A.px, ay - A.py, az - A.pz, nx, ny, nz), gB = B ? giveAlong(B, bx - B.px, by - B.py, bz - B.pz, nx, ny, nz) : 0;
      const me = 1 / (gA + gB), om = 2 * Math.PI * J.f;
      J.k = me * om * om; J.c = 2 * J.zeta * sqrt(J.k * me);
    }
    let T = J.k * st + J.c * ((bvx - avx) * nx + (bvy - avy) * ny + (bvz - avz) * nz);
    if (J.kind === 'rope' && T < 0) T = 0;
    if (abs(T) > J.most) { J.broken = true; J.T = T; return; }
    J.T = T; J.fx = T * nx; J.fy = T * ny; J.fz = T * nz;
  }
  /* (fix round) A joint's length now, from where its two ends are (no force worked out). */
  function jointNow(J       )         {
    const A       = J.a._ch, B              = J.b ? J.b._ch : null;
    if (!A || (J.b && !B)) return J.d;
    const p = pointOf(A, J.pa[0], J.pa[1], J.pa[2]), ax = p.x, ay = p.y, az = p.z;
    let bx = J.pb[0], by = J.pb[1], bz = J.pb[2];
    if (B) { const q = pointOf(B, J.pb[0], J.pb[1], J.pb[2]); bx = q.x; by = q.y; bz = q.z; }
    return sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay) + (bz - az) * (bz - az));
  }
  /* Whether a sleeping group's joint has been stirred since it slept: a bar, or a rope taut then or now, whose length has
     changed by a millimetre (its other end moved: a winch wound, a world end carried off), or a world end that moves.
     A steady pull leaves a still group asleep (before, a Mule held on 15 degrees by a rope was stepped every step while it
     was reported asleep), and a world end carried away wakes it (before, the rope was drawn out to 7 m against its 2.2
     with no pull, the Mule asleep, because the pull last worked out was the slack rope's). */
  function jointStirs(J       )          {
    if (J.broken) return false;
    const d = jointNow(J);
    if (J.kind === 'rope' && !(d > J.len) && !(J.ds > J.len)) return false;
    if (!(abs(d - J.ds) <= 0.001)) return true;
    const pv = J.pv;
    return !J.b && !!pv && abs(pv[0]) + abs(pv[1]) + abs(pv[2]) > 1e-4;
  }
  /* A body's share of its joints this substep. */
  function jointShare(b      )       {
    const L = b.joints;
    for (let i = 0; i < L.length; i++) {
      const J = L[i];
      if (J.broken) continue;
      if (J.a._ch === b) addAt(b, J.ax, J.ay, J.az, J.fx, J.fy, J.fz);
      if (J.b && J.b._ch === b) addAt(b, J.bx, J.by, J.bz, -J.fx, -J.fy, -J.fz);
    }
  }
  /* Who is joined to whom this step: each body's joints, and the groups stepped together (in the list's order, so the
     same battle steps them the same way). Parted joints, and those to a body that has gone, are let go. */
  function groupJoints(sim     , list       )       {
    const JS          = sim._joints;
    /* (fix round: and one whose end is no longer a body this step takes: held by a body nothing steps, the other end hung
       as on a post) */
    const inStep = JS.length ? new Set(list) : null;
    for (let i = JS.length - 1; i >= 0; i--) {
      const J = JS[i];
      if (J.broken || !J.a || J.a.editorRemoved || J.a.departed || (J.b && (J.b.editorRemoved || J.b.departed)) || !inStep .has(J.a) || (J.b && !inStep .has(J.b))) { J.broken = true; JS.splice(i, 1); }
    }
    for (const v of list) { const b = v._ch; if (b) { b.joints.length = 0; b.lock = null; } }
    if (!JS.length) return;
    for (const J of JS) {
      const A = sim.chassisOf(J.a), B = J.b ? sim.chassisOf(J.b) : null;
      if (!A || (J.b && !B)) continue;
      A.joints.push(J); if (B) B.joints.push(J);
      /* the groups: one per set of bodies joined, merged as joints join them */
      let g = A.lock || (B && B.lock);
      if (!g) g = { t: NaN, members: []          };
      for (const X of B ? [A, B] : [A]) {
        if (X.lock && X.lock !== g) { const o = X.lock; for (const m of o.members) { m._ch.lock = g; g.members.push(m); } o.members.length = 0; }
        X.lock = g;
      }
    }
    for (const v of list) { const b = v._ch; if (b && b.lock && b.lock.members.indexOf(v) < 0) b.lock.members.push(v); }
  }
  /* Force callbacks other modules add to every substep of every body, after the ground's contacts: fn(sim, b, v, h), adding
     with api.addAt. Registered by name (a second registration replaces the first). */
  CH.forces = []         ;
  CH.force = function (name        , fn     )       {
    const i = CH.forces.findIndex((f     ) => f.name === name);
    if (i >= 0) CH.forces[i].fn = fn; else CH.forces.push({ name, fn });
  };

  /* ---- the step ---------------------------------------------------------------------------------------------------- */

  /* The brakes' line pressure, as a share of what the pedal floored gives. It does not follow the foot at once: a
     hydraulic system with its servo builds to full in some 0.15 s and lets go in 0.08 (the master cylinder's stroke, the
     pipes and the callipers' give; EST in the band of published brake response times, 0.1 to 0.2 s), and a heavy
     vehicle's air brakes, the air carried down the lines to each chamber, in some 0.5 s and 0.3 (0.4 to 0.6 s to full
     pressure at the furthest axle). Air on wheeled classes of 9 t and more (the field transport, the low-loader, the
     airfield's lorries, the Otter); hydraulic on the rest, the tracks' service brakes among them. A pedal stamped on is
     therefore felt a moment after it is pressed, and an anti-lock unit meets each wheel's peak in its own time, not all
     four at once. The handbrake is mechanical and holds as set. */
  function linePressure(b      , C     , h        )         {
    const want = C ? clamp(C.brake || 0, 0, 1) : 0;
    const air = !b.tracks && b.m >= 9000, up = air ? 0.5 : 0.15, down = air ? 0.3 : 0.08;
    b.bp = want > b.bp ? Math.min(want, b.bp + h / up) : Math.max(want, b.bp - h / down);
    return b.bp;
  }
  function substep(sim     , v     , b      , h        , hand     )       {
    F.x = F.y = F.z = F.tx = F.ty = F.tz = 0;
    LVZ = b.pz;
    matrix(b);
    /* the weight */
    F.z -= b.m * CH.g;
    /* the air */
    const sp = sqrt(b.vx * b.vx + b.vy * b.vy + b.vz * b.vz);
    if (sp > 0.5) { const d = 0.5 * CH.rho * b.CdA * sp; F.x -= d * b.vx; F.y -= d * b.vy; F.z -= d * b.vz; }
    /* the hull on the ground */
    const ta = (v.turretAngle != null ? v.turretAngle : v.angle || 0) - (v.angle || 0);
    if (ta) { TC.c = DM.cos(ta); TC.s = DM.sin(ta); }
    for (let i = 0; i < b.pts.length; i++) hullPoint(sim, b, b.pts[i], ta, h, b.hmu);
    /* (piece 2) the wheels: the driver's steering, brakes and drive; a vehicle nobody is driving stands on its handbrake */
    if (b.eng) drivetrain(v, b, h);
    if (b.tracks) {
      /* (piece 3) the tracks: their brakes, the handbrake, and nobody at the controls holds them */
      const C = b.ctl, brake = linePressure(b, C, h), hb = C ? (C.handbrake ? 1 : 0) : 1;
      for (let k = 0; k < 2; k++) { const Tk = b.tracks[k]; trackSide(sim, b, Tk, h, Tk.ok && b.drive ? b.drive[k] : 0, (brake + hb * 0.6) * Tk.brake); }
    } else if (b.wheels.length) {
      const C = b.ctl, brake = linePressure(b, C, h), hb = C ? (C.handbrake ? 1 : 0) : 1;
      /* (the bike) a motorcycle's front turns on its own axis, under its rider's hands (bikes.ts CH.bikeSteer: a torque) */
      if (b.bike && b.run && b.run.trail > 0) { const Wf = b.wheels.find((q       ) => q.steer); if (Wf) steerFront(b, Wf, C && CH.bikeSteer ? CH.bikeSteer(sim, v, b, C, h) : 0, h, b.run); }
      else steerWheels(b, C ? clamp(b.bike && CH.bikeSteer ? CH.bikeSteer(sim, v, b, C, h) : C.steer || 0, -1, 1) : 0, h);
      for (let i = 0; i < b.wheels.length; i++) {
        const W = b.wheels[i];
        wheelForce(sim, b, W, h, b.drive ? b.drive[i] : 0, brake * W.brake + hb * 0.6 * W.brake, b.abs, W.g.mu);
      }
    }
    /* whatever else touches it this substep: walls, other hulls, water (chassis-ground.ts) */
    if (CH.contacts) CH.contacts(sim, b, v, h);
    /* what others join to it: their force callbacks (CH.forces), and the joints (worked out for the substep's start) */
    const FS = CH.forces;
    for (let i = 0; i < FS.length; i++) FS[i].fn(sim, b, v, h);
    if (b.lock) jointShare(b);
    if (hand) handForce(b, hand);
    /* what the crew feel: the specific force at the centre is everything but the weight, over the mass */
    const im = 1 / b.m, fz0 = F.z + b.m * CH.g, fs = sqrt(F.x * F.x + F.y * F.y + fz0 * fz0) * im;
    if (fs > b.fpk) b.fpk = fs;
    /* Newton: the centre's velocity. (Open water) A hull carries water with it when it moves through the water (its added
       mass, b.ma, along each of its own axes: little ahead, much across and up and down), so along each of its axes it is
       quickened by its own mass and that water's together. */
    const MA = b.ma;
    if (MA) {
      const Q = b.R, fx = Q[0] * F.x + Q[3] * F.y + Q[6] * F.z, fy = Q[1] * F.x + Q[4] * F.y + Q[7] * F.z, fz = Q[2] * F.x + Q[5] * F.y + Q[8] * F.z;
      const ax = h * fx / (b.m + MA[0]), ay = h * fy / (b.m + MA[1]), az = h * fz / (b.m + MA[2]);
      b.vx += Q[0] * ax + Q[1] * ay + Q[2] * az; b.vy += Q[3] * ax + Q[4] * ay + Q[5] * az; b.vz += Q[6] * ax + Q[7] * ay + Q[8] * az;
    } else { b.vx += h * F.x * im; b.vy += h * F.y * im; b.vz += h * F.z * im; }
    /* Euler: the moments into the body's axes, then the rates, with the body's own spin coupling */
    const R = b.R;
    const Tx = R[0] * F.tx + R[3] * F.ty + R[6] * F.tz, Ty = R[1] * F.tx + R[4] * F.ty + R[7] * F.tz, Tz = R[2] * F.tx + R[5] * F.ty + R[8] * F.tz;
    const wx = b.wx, wy = b.wy, wz = b.wz;
    /* The body's own spin coupling, w x (I w), at the substep's middle (the rate half a substep on, a predictor): taken at
       its start, as it was, a free body's spin gained energy by itself, 3 per cent a minute for a tumbling tank, and two
       bodies swinging on a bar between them gained it many times faster (100 to 275 kJ in a minute). */
    let gx = (b.Iz - b.Iy) * wy * wz, gy = (b.Ix - b.Iz) * wz * wx, gz = (b.Iy - b.Ix) * wx * wy;
    const mx = wx + 0.5 * h * (Tx - gx) / b.Ix, my = wy + 0.5 * h * (Ty - gy) / b.Iy, mz = wz + 0.5 * h * (Tz - gz) / b.Iz;
    gx = (b.Iz - b.Iy) * my * mz; gy = (b.Ix - b.Iz) * mz * mx; gz = (b.Iy - b.Ix) * mx * my;
    b.wx += h * (Tx - gx) / b.Ix; b.wy += h * (Ty - gy) / b.Iy; b.wz += h * (Tz - gz) / b.Iz;
    /* the attitude turned by the new rate (the exponential map), and kept a unit */
    const om = sqrt(b.wx * b.wx + b.wy * b.wy + b.wz * b.wz);
    if (om > 1e-12) {
      const half = 0.5 * om * h, s = DM.sin(half) / om, c = DM.cos(half);
      const ex = b.wx * s, ey = b.wy * s, ez = b.wz * s;
      const qw = b.qw, qx = b.qx, qy = b.qy, qz = b.qz;
      b.qw = qw * c - qx * ex - qy * ey - qz * ez;
      b.qx = qw * ex + qx * c + qy * ez - qz * ey;
      b.qy = qw * ey - qx * ez + qy * c + qz * ex;
      b.qz = qw * ez + qx * ey - qy * ex + qz * c;
      const n = sqrt(b.qw * b.qw + b.qx * b.qx + b.qy * b.qy + b.qz * b.qz);
      b.qw /= n; b.qx /= n; b.qy /= n; b.qz /= n;
    }
    b.px += h * b.vx; b.py += h * b.vy; b.pz += h * b.vz;
    b.t += h;
    CH.stats.substeps++;
  }

  /* Every ground vehicle, every step. */
  const SG = { wheel: null                , track: false, lane: 0 };
  /* The ground under a wheel at (x, y) (chassis-ground.ts CH.soilGrip; a made road without it). Asked again at the same
     place in a step it answers the same and presses no new rut. */
  function soilOf(sim     , b      , W       , x        , y        )       {
    if (!CH.soilGrip) { W.g = FIRM; return; }
    const tk = W.axle === -1 && b.tracks ? b.tracks[0] : null;
    SG.wheel = W; SG.track = W.axle === -1; SG.lane = tk ? tk.front - tk.rear - 0.5 : 0;
    W.g = CH.soilGrip(sim, x, y, W.N > 0 ? W.N : W.N0, W.bw, W.bl, SG) || FIRM;
    W.gT = sim.time;
  }
  /* Who is at the controls of a vehicle the battle crews (v.crew): 2, somebody aboard who can work them (or no crew record:
     the driver's v.ctl is obeyed); 0, every man has got out (they left it parked: engine off, handbrake on); 1, men are
     aboard but none of them can work the controls (dead, senseless). (Fix round: before, 1 was taken for 0, and a Mule
     whose crew were killed at 15 m/s stopped in 18 m on a handbrake nobody pulled; with the feet off it rolls 314 m.) */
  function crewAt(v     )         {
    const cr = v.crew;
    if (!cr || !cr.length) return 2;
    let aboard = false;
    for (let i = 0; i < cr.length; i++) {
      const c = cr[i];
      if (!c || c.dismounted) continue;
      aboard = true;
      if (c.condition !== 'Dead' && c.condition !== 'Unconscious') return 2;
    }
    return aboard ? 1 : 0;
  }
  /* The controls as nobody left them: a crew that can no longer work them leaves them where they were, the feet off the
     pedals (throttle and brake nothing), the wheel, the gear lever and the handbrake as they had them, the engine running
     on. Where the battle's crew keep a record of it (crew.js's derelict), that record says the rest: it writes v.ctl. */
  const NOBODY = { parked: true };
  function controlsOf(v     , b      )      {
    /* (articulated) a trailer's brakes are worked down its tractor's air line, by the tractor's pedal and its parking
       brake (the line's own lag is the trailer's linePressure, air); with nobody at the tractor's controls, or off it, its
       spring brakes are on, as a trailer's are with no air */
    if (v.hitchedTo) {
      const tb = v.hitchedTo._ch, tc = tb && tb.ctl;
      if (!tc) return null;
      const o = (b       ).tctl || ((b       ).tctl = { throttle: 0, brake: 0, steer: 0, handbrake: false, dir: 0 });
      o.brake = tc.brake || 0; o.handbrake = !!tc.handbrake;
      return o;
    }
    const at = crewAt(v);
    if (at === 2 || (at === 1 && v.derelict)) { b.lost = null; return v.ctl || null; }
    if (at === 0) { b.lost = null; return null; }
    if (!b.lost) {
      const c = v.ctl;
      b.lost = c ? { throttle: 0, brake: 0, steer: clamp(c.steer || 0, -1, 1), handbrake: !!c.handbrake, dir: c.dir == null ? 1 : c.dir } : NOBODY;
    }
    return b.lost === NOBODY ? null : b.lost;
  }
  /* A sleeping body's turret has turned since it was last seen. Its turn wakes the hull only where it could move it: the
     traverse drive's reaction on the hull, its most torque (the turret's inertia brought to its slew rate in half a
     second, as chassis-ground.ts holds the barrel), against what the running gear holds the hull by about its middle
     standing (its grip across, less what the slope already takes of it, over a quarter of its length: a load spread
     evenly along a length L resists a turn about its middle with mu N L / 4). A Basilisk's drive gives 48 kN m and its
     tracks hold 360; no hull on its running gear is ever turned by its own turret, and one lying on its side holds by
     its steel on the ground. Or where the barrel, swinging, could meet something (the ground module's sweep: a wall,
     another hull, the ground rising): it is woken so that what it meets stops it. */
  function turretWakes(sim     , v     , b      , ta0        , ta1        )          {
    if (CH.sweep && CH.sweep(sim, b, v, ta0, ta1)) return true;
    const cls = b.cls || {}, tw = cls.turretW || 0, td = cls.turretD || 0, th = cls.turretH || 0;
    if (!(tw > 0 && th > 0)) return false;
    const mt = Math.min(0.3 * b.m, 2000 * tw * td * th), It = mt * (tw * tw + td * td) / 12;
    const w = sim.vehicleTraverse ? sim.vehicleTraverse(v) : cls.traverse || 0.5, Tq = It * Math.max(0.05, w || 0) / 0.5;
    const up = b.R[8], mu = up > 0.7 ? 0.6 * (b.tracks ? b.tracks[0].mu : 0.8) : CH.hull.mu;
    const lean = up > 0 ? sqrt(Math.max(0, 1 - up * up)) / Math.max(up, 0.05) : 1;
    const hold = Math.max(0, mu - lean) * b.m * CH.g * Math.max(0.2, abs(up)) * 0.25 * b.L;
    return Tq > hold;
  }
  /* An automatic in gear with its brakes off creeps on its converter at idle: it may not sleep. */
  function creeps(b      , C     )          {
    return !!b.eng && b.eng.P.box !== 'manual' && !!C.dir && !(C.brake > 0.05) && !C.handbrake;
  }
  /* (fix round) What holds a standing body where it is along its running gear, and what pushes it (N). Holding: its brakes
     at the pedal's pressure and the handbrake (each wheel's brake over its radius; each track's at its sprocket), with
     nobody at the controls the handbrake; and the rolling losses of its tyres or tracks and of the ground, which hold a
     wheel's spin still as a brake does. Pushing: the drive at this throttle in the gear it would be in (first, or
     reverse): the converter stalled at that throttle with its torque ratio at a stand (at idle the pump's own drag,
     (w_idle / K)^2: an automatic in gear creeps), or a manual's whole clutch once he revs it (at idle he has it out),
     through the gears, at the wheels' radius; and the slope's pull along its nose. A tracked hull in neutral with the
     steering over is turned by its steering unit: nothing holds that. Before, a body asleep in neutral was taken to be
     held whatever held it, and a Mule whose brakes came off on 12 degrees hung there asleep. */
  function holdOf(b      , C     )         {
    const pedal = C ? clamp(C.brake || 0, 0, 1) + (C.handbrake ? 0.6 : 0) : 0.6;
    let hold = 0, rr = 0, n = 0;
    if (b.tracks) { const Tk = b.tracks[0]; hold = 2 * pedal * Tk.brake / Tk.r; }
    else for (const W of b.wheels) hold += pedal * W.brake / W.r;
    for (const W of b.wheels) if (W.on) { rr += W.g.rr + (b.tracks ? 0 : W.rr); n++; }
    rr = (n ? rr / n : 0) + (b.tracks ? b.tracks[0].rr : 0);
    return hold + rr * b.m * CH.g * Math.max(0, b.R[8]);
  }
  function pushOf(b      , C     )         {
    const E = b.eng;
    if (!E || !C || !(b.pow > 0)) return 0;
    const dir = C.dir == null ? 1 : C.dir;
    if (!dir) return 0;
    const P = E.P, th = clamp(C.throttle || 0, 0, 1), n = (dir < 0 ? P.rev : P.gears[0]) * P.final;
    const Te = P.box === 'manual' ? (th > 0.01 ? (P.clutch || 1.5) * P.T : 0)
      : P.tr * Math.max(th * fullTorque(P, (P.stall || P.rpmT) * RPM), (E.wIdle / E.K) * (E.wIdle / E.K));
    const r = b.tracks ? b.tracks[0].r : b.wheels.length ? b.wheels[0].r : 0.4;
    return Te * n * P.eff / r * b.pow;
  }
  function pivots(b      , C     )          {
    return !!b.tracks && !!b.eng && b.eng.P.steer !== 'diff' && !!C && C.dir === 0 && abs(C.steer || 0) > 0.02 && b.pow > 0;
  }
  /* Whether it is held with half as much again in hand, what holds it against the slope's pull and what drives it. A body
     on its side or roof lies on its steel, which its controls cannot move. */
  function brakesHold(b      , C     )          {
    if (!(b.R[8] > 0.5)) return true;
    if (pivots(b, C)) return false;
    return holdOf(b, C) > 1.5 * (pushOf(b, C) + b.m * CH.g * abs(b.R[6]));
  }
  /* A sleeping body is woken by its controls where what held it when it fell asleep has been let go (the brakes or the
     handbrake eased, nobody at them any more), or what drives it has risen (the throttle, a gear put in), and it is no
     longer held with half again in hand; or by a turn on the spot. A brake eased on a body still well held, or a throttle
     run up against brakes that hold, leaves it asleep (C5: waiting costs nothing). */
  function letGo(b      , C     )          {
    if (!(b.R[8] > 0.5)) return false;
    if (pivots(b, C)) return true;
    const hold = holdOf(b, C), push = pushOf(b, C);
    if (!(hold < 0.98 * b.hold0 - 1 || push > 1.02 * b.push0 + 1)) return false;
    return !(hold > 1.5 * (push + b.m * CH.g * abs(b.R[6])));
  }
  /* A body's step begins: woken by its driver, a hand or its turret; what its engine has left; its controls. */
  function wake(sim     , v     , b      , held     )       {
    b.turnT = sim.time;
    if (held) b.asleep = false;
    /* (piece 3) what the armour has left of its engine, transmission and tracks; an engine that drew in water is
       stopped (chassis-ground.ts sets b.drowned and keeps it) */
    const sy = v.systems;
    b.pow = v.knockedOut || v.destroyed || b.drowned || !(v.hp > 0) ? 0 : sy ? clamp(sy.engine == null ? 1 : sy.engine, 0, 1) * clamp(sy.transmission == null ? 1 : sy.transmission, 0, 1) : 1;
    b.ctl = controlsOf(v, b);
    /* a driver on the throttle keeps it awake where its engine can answer and its brakes do not hold it; asleep, it is
       woken where what held it is let go (letGo), or where its driver asks (C.wake) and nothing holds it */
    const C = b.ctl;
    const driven = !!C && b.pow > 0 && (C.throttle > 0.01 || C.wake || creeps(b, C)) && !brakesHold(b, C);
    if (b.asleep) { if ((driven && C.wake) || letGo(b, C)) { b.asleep = false; b.still = 0; } }
    else if (driven) b.still = 0;
    const ta = v.turretAngle;
    /* (a body awake and coming to rest is not kept awake by its turret either, unless the same holds: asked only of one
       already still, so a body on the move never asks) */
    if (ta != null && ta !== b.ta0) {
      if (b.ta0 === b.ta0 && (b.asleep || b.still > 0) && turretWakes(sim, v, b, b.ta0, ta)) { b.asleep = false; b.still = 0; }
      b.ta0 = ta;
    }
  }
  /* ...and, awake, what it will be stepped with: its tracks, the ground under each wheel, its velocities at the start */
  function ready(sim     , v     , b      )       {
    const sy = v.systems;
    if (b.tracks && sy) { b.tracks[0].ok = !(sy.tracksLeft <= 0); b.tracks[1].ok = !(sy.tracksRight <= 0); }
    /* the ground under each wheel, read once a step; the wheel itself goes with it (the soil keeps its memory of it:
       its load over a moment, its rut) and a track's road wheels share their side's rut over the track's length */
    /* (soak fix) not a wheel standing clear of the ground (a track's sprocket and idler, high, most of the time): it presses
       no rut, and is read where it comes down (contactOf). Before, every hanging idler pressed the rut its static load
       would have made, and its soil was read every step for nothing (C5, S13). */
    for (const W of b.wheels) { if (W.cl > 0 && !W.on) continue; const p = pointOf(b, W.x, W.y, 0); soilOf(sim, b, W, p.x, p.y); }
    /* (soak fix) The hull's points meet the ground its running gear is on: a steel belly slides on it at steel's friction
       (CH.hull.mu, 0.55 on earth) or at the ground's own shear where that is less (snow 0.3 to 0.4, wet clay and mud 0.2 to
       0.3: the soil gives way before the steel slips; the soils' c / p + tan(phi), chassis-ground.ts), the mean of what its
       wheels stand on this step. Before, steel's 0.55 on any ground: a Basilisk whose tracks had sunk 17.5 cm into the
       snow of econu/5's pit stood high-centred on the bank's snow, its tracks spinning at the governor, held by a belly
       gripping the snow harder than the snow itself holds together. (The snow under a belly is not pressed down: it bears
       the hull at its top, as before; how far a belly packs it would want the belly's pressure, which the points do not
       carry. Open.) */
    let tm = 0;
    for (const W of b.wheels) tm += W.g.tmu > 0 ? W.g.tmu : CH.hull.mu;
    const nw = b.wheels.length;
    b.hmu = nw ? Math.min(CH.hull.mu, tm / nw) : CH.hull.mu;
    const s0 = b.s0;
    s0[0] = b.vx; s0[1] = b.vy; s0[2] = b.vz; s0[3] = b.wx; s0[4] = b.wy; s0[5] = b.wz;
    b.fpk = 0;
  }
  /* ...and its end: written for the battle, what it did for its crew, asleep after a while still with nothing holding it */
  function finish(sim     , v     , b      , dt        , held     )       {
    matrix(b);
    write(sim, v, b);
    /* the step's mean accelerations, for what the crew feel (read before sleep stills it, which is not a jolt) */
    const id = 1 / dt, s0 = b.s0;
    b.ax = (b.vx - s0[0]) * id; b.ay = (b.vy - s0[1]) * id; b.az = (b.vz - s0[2]) * id;
    b.alx = (b.wx - s0[3]) * id; b.aly = (b.wy - s0[4]) * id; b.alz = (b.wz - s0[5]) * id; b.feltT = sim.time;
    const C = b.ctl;
    const sp = sqrt(b.vx * b.vx + b.vy * b.vy + b.vz * b.vz), om = sqrt(b.wx * b.wx + b.wy * b.wy + b.wz * b.wz);
    /* (Open water) a ship never sleeps: the sea under her never stops */
    /* (the bike) nor a motorcycle stood on its wheels with nothing holding it up: it falls (bikes.ts CH.bikeFree) */
    if (!held && !(b.cls && b.cls.ship) && !(b.bike && CH.bikeFree && CH.bikeFree(v, b)) && !(C && b.pow > 0 && C.throttle > 0.01 && !brakesHold(b, C)) && sp < CH.sleep.v && om < CH.sleep.w) {
      b.still += dt;
      if (b.still >= CH.sleep.after) {
        b.asleep = true; b.vx = b.vy = b.vz = 0; b.wx = b.wy = b.wz = 0;
        /* what holds it and what drives it as it falls asleep (letGo) */
        b.hold0 = holdOf(b, C); b.push0 = pushOf(b, C);
      }
    } else b.still = 0;
  }
  /* A group of joined bodies, stepped together: a substep of each in the list's order, their joints worked out for both
     ends at each substep's start. Asleep only all together; then woken by any of them, or by a joint stirred (jointStirs),
     a steady pull leaving it asleep. Returns how many it stepped. */
  function stepGroup(sim     , g     , dt        , n        , h        , hand     )         {
    const M = g.members;
    let up = false;
    const JS          = [];
    for (const v of M) for (const J of v._ch.joints) if (JS.indexOf(J) < 0) JS.push(J);
    for (const v of M) {
      const b       = v._ch;
      if (v.x !== b.wx0 || v.y !== b.wy0 || v.angle !== b.wa0) seat(sim, v, b);
      wake(sim, v, b, hand && hand.v === v ? hand : null);
      if (!b.asleep) up = true;
    }
    if (!up) for (const J of JS) if (jointStirs(J)) { up = true; break; }
    if (!up) return 0;
    for (const v of M) { const b       = v._ch; b.asleep = false; ready(sim, v, b); }
    for (const J of JS) J.ds = NaN;
    for (let i = 0; i < n; i++) {
      for (const v of M) matrix(v._ch);
      for (const J of JS) if (!J.broken) jointForce(J);
      for (const v of M) substep(sim, v, v._ch, h, hand && hand.v === v ? hand : null);
    }
    let all = true;
    for (const v of M) { finish(sim, v, v._ch, dt, hand && hand.v === v ? hand : null); if (!v._ch.asleep) all = false; }
    /* asleep together: each joint's length as they lie (and its pull as last worked out, the steady pull it holds) */
    if (all) for (const J of JS) J.ds = jointNow(J);
    return M.length;
  }
  P.chassisStep = function (           dt        )       {
    if (!CH.on || !(dt > 0)) return;
    const hand = this._hand && this._hand.v && !this._hand.v.editorRemoved ? this._hand : null;
    let bodies = 0, awake = 0;
    CH.dt = dt;
    const T = this.transports;
    let list = T && T.length ? (this.vehicles || []).concat(T.filter(groundTransport)) : (this.vehicles || []);
    /* (Over the top 7.394) and the parked cars loaded so far, each on its own springs (parked.ts) */
    if (this._parked && this._parked.length) list = list.concat(this._parked);
    if (this._joints) groupJoints(this, list);
    /* (soak fix) a sleeping body that something moving could touch in this step is woken first (chassis-ground.ts) */
    if (CH.prewake) CH.prewake(this, list, dt);
    const n = Math.max(1, Math.ceil(dt / CH.hmax - 1e-9)), h = dt / n;
    for (const v of list) {
      if (v.editorRemoved || v.departed || waits(v) || onRails(v)) { if (v._ch) v._ch = null; continue; }
      let b       = v._ch;
      if (!b) { b = v._ch = makeBody(this, v); seat(this, v, b); }
      bodies++;
      /* joined to another: stepped with its group, when the first of them comes */
      if (b.lock) { if (b.lock.t !== this.time) { b.lock.t = this.time; awake += stepGroup(this, b.lock, dt, n, h, hand); } continue; }
      /* placed by somebody else since it last moved: seated there */
      if (v.x !== b.wx0 || v.y !== b.wy0 || v.angle !== b.wa0) seat(this, v, b);
      const held = hand && hand.v === v ? hand : null;
      wake(this, v, b, held);
      if (b.asleep) continue;
      awake++;
      ready(this, v, b);
      for (let i = 0; i < n; i++) substep(this, v, b, h, held);
      finish(this, v, b, dt, held);
    }
    CH.stats.bodies = bodies; CH.stats.awake = awake;
  };

  /* A joint (above) from a point of vehicle `a` (its own axes from the datum: x forward, y right, z up) to a point of
     vehicle `b`, or with b null to a place in the world (pb world x, y, z; its owner may move it and give its velocity in
     j.pv). o: { kind: 'rope' (pulls only, past its length) or 'bar' (pushes and pulls), len (m: the rope's length, the
     bar's own; default the distance now), f (Hz, default 2), zeta (default 0.4), most (N, its breaking load; default
     none), name }. Returns the joint: j.T its pull (N, + pulling the ends together), j.d its length now, j.broken once
     parted. Null with the chassis off. */
  P.chassisJoin = function (           a     , pa          , b     , pb          , o      )               {
    /* (fix round: both ends bodies this step takes, sim.vehicles or a convoy's lorry on the ground; for anything else, a
       jet on her tug's bar among them, a world end moved by its owner with its velocity in j.pv) */
    if (!CH.on || !a || !stepped(this, a) || !this.chassisOf(a) || (b && (!stepped(this, b) || !this.chassisOf(b)))) return null;
    o = o || {};
    const J        = { a, pa: pa.slice(0, 3), b: b || null, pb: pb.slice(0, 3), kind: o.kind === 'bar' || o.kind === 'pin' || o.kind === 'plate' ? o.kind : 'rope', len: 0, f: o.f > 0 ? o.f : 2,
      zeta: o.zeta >= 0 ? o.zeta : 0.4, most: o.most > 0 ? o.most : Infinity, name: o.name || '', pv: o.pv || null, k: 0, c: 0, T: 0, d: 0, broken: false, ds: NaN,
      fx: 0, fy: 0, fz: 0, ax: 0, ay: 0, az: 0, bx: 0, by: 0, bz: 0 };
    const A = a._ch; matrix(A);
    const p = pointOf(A, J.pa[0], J.pa[1], J.pa[2]), ax = p.x, ay = p.y, az = p.z;
    let q = { x: J.pb[0], y: J.pb[1], z: J.pb[2] };
    if (b) { matrix(b._ch); const w = pointOf(b._ch, J.pb[0], J.pb[1], J.pb[2]); q = { x: w.x, y: w.y, z: w.z }; }
    J.d = sqrt((q.x - ax) * (q.x - ax) + (q.y - ay) * (q.y - ay) + (q.z - az) * (q.z - az));
    J.len = o.len >= 0 ? o.len : J.d;
    (this._joints || (this._joints = [])).push(J);
    A.asleep = false; A.still = 0; if (b) { b._ch.asleep = false; b._ch.still = 0; }
    return J;
  };
  /* Let a joint go. */
  P.chassisUnjoin = function (           J       )       {
    if (!J) return;
    J.broken = true; J.T = 0;
    const L = this._joints, i = L ? L.indexOf(J) : -1;
    if (i >= 0) L.splice(i, 1);
  };
  /* (articulated) A trailer coupled to a tractor unit: set square behind it with its kingpin over the fifth wheel (the
     trailer's body made afresh where it then stands), and held there by the battle's own joints: a pin at the kingpin and
     a plate each side of it 0.45 m out. Both vehicles stay vehicles of the battle; the trailer's brakes come down the
     tractor's line (controlsOf), the tractor's driver knows what he draws (driver.ts carOf, through b.towing). */
  const HITCH = { f: 6, zeta: 0.5, plate: 0.45 };
  P.hitchTrailer = function (           tractor     , trailer     )          {
    if (!CH.on || !tractor || !trailer) return false;
    const ct = this.vehicleClass ? this.vehicleClass(tractor) : null, cl = this.vehicleClass ? this.vehicleClass(trailer) : null;
    const rt = ct && runOf(ct), rl = cl && runOf(cl);
    if (!rt || !rt.fifth || !rl || !rl.king) return false;
    const a = tractor.angle || 0, c = DM.cos(a), s = DM.sin(a);
    const fx = tractor.x + c * rt.fifth.x, fy = tractor.y + s * rt.fifth.x;
    trailer.angle = a; trailer.x = fx - c * rl.king.x; trailer.y = fy - s * rl.king.x;
    trailer._ch = null;
    const A = this.chassisOf(tractor), B = this.chassisOf(trailer);
    if (!A || !B) return false;
    const F = rt.fifth, K = rl.king, o = { f: HITCH.f, zeta: HITCH.zeta, name: 'fifth wheel' };
    const js = [this.chassisJoin(tractor, [F.x, 0, F.z], trailer, [K.x, 0, K.z], { ...o, kind: 'pin', len: 0 })];
    for (const y of [-HITCH.plate, HITCH.plate]) js.push(this.chassisJoin(tractor, [F.x, y, F.z], trailer, [K.x, y, K.z], { ...o, kind: 'plate', len: 0 }));
    if (js.some((J     ) => !J)) { for (const J of js) if (J) this.chassisUnjoin(J); return false; }
    trailer.hitchedTo = tractor; trailer._hitch = js; tractor.trailer = trailer;
    (A       ).towing = B; (B       ).kingX = K.x; (A       )._drvCar = null;
    return true;
  };
  P.unhitchTrailer = function (           trailer     )       {
    if (!trailer || !trailer.hitchedTo) return;
    const T = trailer.hitchedTo;
    for (const J of trailer._hitch || []) this.chassisUnjoin(J);
    trailer._hitch = null; trailer.hitchedTo = null;
    if (T.trailer === trailer) T.trailer = null;
    if (T._ch) { (T._ch       ).towing = null; T._ch._drvCar = null; }
  };

  /* ---- what others may ask ----------------------------------------------------------------------------------------- */

  /* (fix round) Whether the step takes v: a vehicle of sim.vehicles, or a convoy's lorry on the ground. */
  function stepped(sim     , v     )          {
    if (!v || v.editorRemoved || v.departed || waits(v) || onRails(v)) return false;
    if (sim.vehicles && sim.vehicles.indexOf(v) >= 0) return true;
    return !!(sim.transports && sim.transports.indexOf(v) >= 0 && groundTransport(v));
  }
  /* The body of a vehicle (made and seated if it has none yet: only for one the step takes, so an aircraft or a boat asked
     for is not made a box of steel that nothing moves). */
  P.chassisOf = function (           v     )              {
    if (!CH.on || !v || v.editorRemoved || v.departed) return null;
    if (!v._ch) { if (!stepped(this, v)) return null; v._ch = makeBody(this, v); seat(this, v, v._ch); }
    return v._ch;
  };
  /* (Already fought) The body of a vehicle in a battle taken up from a file. One that was here when the battle was set up has its own, and is put
     down where it has got to; of one that came later the file has only what a picture needs (ghost.ts), so it is made its body as the battle made it
     when it came. Put down, a body is at rest, and a lorry taken up on the road stopped dead: so it goes on along its nose as fast as it went, its
     wheels and its tracks turning with the ground. */
  P.chassisAgain = function (           v     )       {
    const was = v && v._ch;
    if (!CH.on || !was || v.editorRemoved || v.departed || !stepped(this, v)) return;
    const vx = was.vx || 0, vy = was.vy || 0;
    if (was.pts) seat(this, v, was); else v._ch = null;
    const b = this.chassisOf(v), go = b ? vx * b.R[0] + vy * b.R[3] : 0;
    if (!b || abs(go) < 0.1) return;
    b.vx = go * b.R[0]; b.vy = go * b.R[3]; b.vz = go * b.R[6];
    for (const W of b.wheels) W.w = go / W.r;
    if (b.tracks) for (const Tk of b.tracks) Tk.w = go / Tk.r;
  };
  /* A point of a vehicle (its own axes from the datum: x forward, y right, z up) in the world. */
  P.chassisPoint = function (           v     , bx        , by        , bz        )                                             {
    const b = this.chassisOf(v), q = v && v.chq;
    if (!b) return null;
    /* (Already fought) Where the battle is fought elsewhere (on another core, or in a file) no body is stepped here: its own place and turn are those it
       was set up with, or none at all, and a door of a lorry stayed where the lorry had stood at the start. What is told at every step is what the body
       wrote for whoever draws it (write, above), its datum and its quaternion; so a point is worked out from those wherever the body is not where it wrote. */
    if (q && !(b.wx0 === v.x && b.wy0 === v.y)) {
      const x = q[0], y = q[1], z = q[2], w = q[3];
      return { x: v.x + (1 - 2 * (y * y + z * z)) * bx + 2 * (x * y - w * z) * by + 2 * (x * z + w * y) * bz,
        y: v.y + 2 * (x * y + w * z) * bx + (1 - 2 * (x * x + z * z)) * by + 2 * (y * z - w * x) * bz,
        z: v.z + 2 * (x * z - w * y) * bx + 2 * (y * z + w * x) * by + (1 - 2 * (x * x + y * y)) * bz };
    }
    matrix(b);
    const w = pointOf(b, bx, by, bz);
    return { x: w.x, y: w.y, z: w.z };
  };
  /* The hand: hold a point of a vehicle, move the hand, let go. One hand to a battle. */
  P.handGrab = function (           v     , bx        , by        , bz        )          {
    const b = this.chassisOf(v);
    if (!b) return false;
    const w = this.chassisPoint(v, bx, by, bz);
    this._hand = { v, bx, by, bz, x: w.x, y: w.y, z: w.z, reach: 0 };
    b.asleep = false; b.still = 0;
    return true;
  };
  P.handTo = function (           x        , y        , z        )       {
    const H = this._hand;
    if (!H) return;
    H.x = x; H.y = y; H.z = z;
  };
  P.handLet = function (         )       { this._hand = null; };
  /* What a man at a point of the hull feels (its own axes from the datum: x forward, y right, z up, as chassisPoint
     takes them): the specific force there, which is what his inner ear and his legs feel, the hull's acceleration at that
     point less gravity's pull, f = a_p - g, in the hull's own axes (m/s^2: standing still on level ground 0, 0, +9.81;
     braking hard, fx strongly negative, and he is thrown forward; going over a crest, fz falls under 9.81), and the
     hull's attitude. The point's acceleration is the centre's and the turning's,
       a_p = a_cg + alpha x r + w x (w x r),   r = the point from the centre of gravity,
     each the mean over the last battle step (its change in velocity over the step's time): a jolt shorter than a step is
     in the mean by its impulse, which is what moves a man, and `peak` keeps the most specific force at the centre in any
     substep of it. `lean` is the angle between where he is pressed and the hull's floor's down, the lean a man standing
     on that floor must take to stay on his feet; `tilt` the hull's up from the vertical (pi, upside down); `up` the
     hull's up's height (below 0, it is over on its side or roof). A sleeping body feels gravity alone. Null with the
     chassis off, or for a vehicle the chassis has not made a body for yet (it stands level and still: the battle's own
     answer). `out`, if given, is filled and returned (no new object a call). */
  P.chassisFelt = function (           v     , bx        , by        , bz        , out      )      {
    if (!CH.on || !v || !v._ch) return null;
    const b       = v._ch, R = b.R, g = CH.g;
    matrix(b);
    const o = out || {};
    const live = !b.asleep && b.feltT >= 0;
    /* the centre's specific force, into the hull's axes */
    const ax = live ? b.ax : 0, ay = live ? b.ay : 0, az = (live ? b.az : 0) + g;
    let fx = R[0] * ax + R[3] * ay + R[6] * az, fy = R[1] * ax + R[4] * ay + R[7] * az, fz = R[2] * ax + R[5] * ay + R[8] * az;
    const wx = live ? b.wx : 0, wy = live ? b.wy : 0, wz = live ? b.wz : 0;
    if (live) {
      const rx = (bx || 0) - b.cgx, ry = (by || 0) - b.cgy, rz = (bz || 0) - b.cgz;
      const ex = b.alx, ey = b.aly, ez = b.alz;
      /* alpha x r */
      fx += ey * rz - ez * ry; fy += ez * rx - ex * rz; fz += ex * ry - ey * rx;
      /* w x (w x r) */
      const cx = wy * rz - wz * ry, cy = wz * rx - wx * rz, cz = wx * ry - wy * rx;
      fx += wy * cz - wz * cy; fy += wz * cx - wx * cz; fz += wx * cy - wy * cx;
    }
    const w = pointOf(b, bx || 0, by || 0, bz || 0);
    o.fx = fx; o.fy = fy; o.fz = fz;
    o.f = sqrt(fx * fx + fy * fy + fz * fz);
    o.g = o.f / g;
    o.lean = DM.atan2(sqrt(fx * fx + fy * fy), fz);
    o.peak = live ? b.fpk : g;
    o.wx = wx; o.wy = wy; o.wz = wz;
    o.x = w.x; o.y = w.y; o.z = w.z;
    o.vx = live ? w.vx : 0; o.vy = live ? w.vy : 0; o.vz = live ? w.vz : 0;
    o.heading = DM.atan2(R[3], R[0]);
    o.pitch = DM.atan2(R[6], sqrt(R[0] * R[0] + R[3] * R[3]));
    o.roll = DM.atan2(R[7], R[8]);
    o.tilt = DM.atan2(sqrt(R[2] * R[2] + R[5] * R[5]), R[8]);
    o.up = R[8];
    o.asleep = b.asleep;
    o.t = b.feltT;
    return o;
  };
  /* A body's energy (J): moving, turning and its weight's height. The tests' measure that a body left alone only loses. */
  P.chassisEnergy = function (           v     )         {
    const b = v && v._ch;
    if (!b) return 0;
    return 0.5 * b.m * (b.vx * b.vx + b.vy * b.vy + b.vz * b.vz) + 0.5 * (b.Ix * b.wx * b.wx + b.Iy * b.wy * b.wy + b.Iz * b.wz * b.wz) + b.m * CH.g * b.pz;
  };

  if (root.CinderEngine) root.CinderEngine.system({
    name: 'chassis',
    reads: ['vehicles', 'vehicles.controls', 'ground'], writes: ['vehicles.pose'],
    phase: 'end', before: ['towbar'],
    when: (sim     ) => CH.on && !!((sim.vehicles && sim.vehicles.length) || (sim.transports && sim.transports.length)),
    run(sim     , dt        ) { sim.chassisStep(dt); },
  });

  /* For the modules that add to a body's forces (chassis-ground.ts: walls, hulls, water) and for the tests: the body's own
     arithmetic, so there is one of each. A force added with addAt inside CH.contacts acts for that substep. */
  /* (fix round: fullTorque for the driver's pedal map, core-3's request: the engine's torque at full throttle at w rad/s) */
  CH.api = { pointOf, addAt, groundAt, groundZ, matrix, F, FIRM, runOf, engOf, RUN, ENG, classOf, fullTorque };
  root.CinderChassis = { model: CH };
  if (typeof module !== 'undefined') module.exports = root.CinderChassis;
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* GENERATED from src/doors.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Mount up 7.150 — doors (S.vehicleDoorModel): every door of a vehicle a body on its hinge.

   Till now a vehicle's door was a point beside its hull and a number of seconds (boarding.ts BOARD.kinds: a man was through
   the Mule's door in two to three seconds, drawn from a band), and nothing on the hull moved: the Mule's doors were seams
   painted on its sides, a carrier's ramp never came down, a lorry's tailgate was a plate the rounds went through. Here
   each door is a leaf of the battle's own, with its mass, its hinge and the stops that hold it, and it moves by what pushes
   it.

     THE LEAF     a plate turning about its hinge line (a car's door, a carrier's ramp, a lorry's tailgate), or running on
                  its rollers along a track (a helicopter's cabin door). About its hinge it turns with a plate's inertia
                  about its edge, I = m (w^2 + t^2) / 3. Turned by theta, each point of it goes round the hinge's axis a:
                  the way the leaf runs from its hinge is e(theta) = e0 cos theta + n0 sin theta, e0 that way shut and n0
                  its outward face shut, a = e0 x n0 (so that a x e0 = n0), and its face n(theta) = n0 cos theta - e0 sin
                  theta. One rule serves a door, a ramp and a hatch: only e0 and n0 differ.
     WHAT TURNS IT
       its weight and the hull's motion: what the hull feels at the hinge (aboard.ts feltAt: the specific force f, the
                  hull's acceleration less gravity, in its own axes; standing still on level ground straight up at 9.81)
                  pushes the leaf's middle with F = -m f. Its turning moment about the hinge is
                      Q = ((w/2) e(theta) x F) . a = (w/2) (cos theta (e0 . G) + sin theta (n0 . G)),   G = F x a
                  On level ground standing still F is along a vertical hinge and turns nothing; on a slope across the hull
                  the downhill door falls open and the uphill one swings shut; a hull that brakes swings its open doors on
                  toward the front, one that pulls away swings them back. A ramp or a tailgate, hinged along its bottom,
                  is turned by its weight however the hull stands, and falls once nothing holds it.
       a hand:    a man at its handle moves it toward where he wants it as an arm does, a pull that grows with how far it
                  has still to go and eases as it comes (his arm a spring and a damper, critically damped at the rate he
                  moves it, k), never more than his arm can give at the handle (F r_h, his force by his strength).
       the hinge: its friction (a few newton-metres, holding a door where it was left on a gentle slope) and the check
                  strap's detents, which hold it open on a steeper one (EST: a car's door holds at its detents to about
                  10 degrees of cross slope).
     THE STOPS    at the frame and at the open stop the leaf strikes and comes back a little (e, the strike's restitution:
                  rubber on a check strap's stop, a seal at the frame). What it brings to a strike is its energy,
                  E = I omega^2 / 2, and that is what is heard.
     THE LATCH    a door is held shut by its latch and comes open only when a hand at its handle draws it. Shut with
                  energy to spare it latches (the primary catch: E over E_latch, the work of driving the latch home
                  against the seal, EST 3 to 5 J for a car's door); with less it rests on its safety catch, ajar, open a
                  finger's breadth; with less again it bounces off the frame. A man who wants it shut without the bang
                  pushes it to the frame and leans on it until the seal gives and the latch catches (his push at the
                  latch past the seal's resistance, F_seal): the quiet close.
     A RAMP       a carrier's ramp is driven by its ram, at the ram's rate (the hydraulics are stronger than the ramp's
                  weight), down until its edge is on the ground under it and up until it is shut. A lorry's tailgate falls
                  on its hinge to its chains if it is let go, or is let down by hand.
     A SLIDING DOOR runs on its rollers along its track to the stop at either end; the same weight and hull's motion move
                  it along the track (F . e0), and at its open end it locks (the H-60's cabin door is pinned open).

   Every strike and every latch drawn or caught is an event: the battle's sound (sim.sound('vdoor'): its place, its
   material, the energy it came with) for the page to voice as the strike of that leaf's own material (impact-audio.ts),
   and kept in VD.log for the gallery and the tests. What men do with doors (open them, get through, shut them or leave
   them) is the man's way through (doorway.ts, piece 3), which works them only through the hand above.

   Deterministic: no dice; CinderDMath for every turning. A door at rest costs nothing: shut and latched, or still where
   it was left and nothing changing at its hinge, it sleeps until a hand or the hull wakes it. Off (S.vehicleDoorModel.on
   false) no door is made and nothing here runs: the battle as it was. */
(function (root     ) {
  'use strict';
  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const S = CS.Simulation, P = S.prototype, DM = root.CinderDMath;
  const clamp = (v        , a        , b        ) => v < a ? a : v > b ? b : v;
  const G0 = 9.81;

  const VD      = S.vehicleDoorModel = {
    on: true,
    /* s: a moving leaf's substep (the chassis's own, 1/240 s: a check strap's strike is a few hundredths of a second) */
    sub: 1 / 240,
    /* at rest: rad/s (m/s along a track) under which a leaf counts as still, and the s it must be so before it sleeps */
    still: 0.03, sleepAfter: 0.6,
    /* m/s^2: a change in what the hull feels at a sleeping free leaf's hinge past this wakes it (EST: a hull pulling away
       at a tenth of a g); a sleeping leaf is looked at again every `look` s */
    wake: 0.9, look: 0.25,
    /* rad a door on its safety catch stands open (EST: a finger's breadth at the latch of a metre's leaf) */
    ajar: 0.018,
    /* the hand: its rate (rad/s, the arm's critically damped move: EST, a deliberate pull 6, a hard swing 10) */
    hand: { k: 6 },
    /* the log of events kept for the gallery and the tests (a ring: the oldest go) */
    log: []         , logMax: 600,
    stats: { made: 0, events: 0, shut: 0, ajar: 0, tap: 0, stop: 0, latch: 0, click: 0, ground: 0, chain: 0, steps: 0, sub: 0 },
  };

  /* ---- the leaves of each vehicle -----------------------------------------------------------------------------------
     In the host's own axes from its datum (x forward, y to its right, z up: chassisPoint's, the seats' and the crew's),
     metres, kilograms, radians. A spec:
       kind     'hinge' (a door on its hinges), 'drop' (hinged along its bottom: a ramp, a tailgate), 'slide' (on rollers)
       p        the hinge line's foot (a slide: its leading edge's foot, shut)
       e0, n0   the way the leaf runs from the hinge shut, and its outward face (unit, square to each other)
       w, h, t  the leaf: from the hinge to its far edge, along the hinge, and its thickness
       m        its mass; mat the material it rings as (impact-audio.ts: 'car' a car's door, 'cab' a utility's or a lorry's
                cab, 'metal' bare sheet, 'armor' an armoured ramp)
       open     the open stop (rad; a slide's travel, m); hold its detents [angle, N m]; e the restitution at its stops
       Elatch   J that drives its latch home; Eajar J that only takes the safety catch; seal N at the latch to push it to
       fric     N m (N along a slide) of friction in its hinge or track; ram rad/s of a powered ramp; ground: it rests on
                the ground when it is down
       out, inn, pull   where a hand takes it: the outside handle, the inside lever and the inside pull, as [along the leaf
                from the hinge, up the leaf from its foot, off its face (+ outside)]
       way      the opening a man comes through: its sill, the floor inside, the frame's top (heights), along: its ends on
                the skin [x0, x1] (or across, a rear opening's [y0, y1]), grab: the handle he climbs by
       serves   who comes through it: stations (crewmen) and passenger sides or seats */
  const SPECS = new Map               ();
  const V3 = (x        , y        , z        ) => [x, y, z];
  function cross(a          , b          ) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function made(s     )      {
    s.a = cross(s.e0, s.n0);
    s.t = s.t || 0.06;
    s.I = s.kind === 'slide' ? s.m : s.m * (s.w * s.w + s.t * s.t) / 3;
    s.hold = s.hold || [];
    s.e = s.e != null ? s.e : 0.2;
    s.fric = s.fric != null ? s.fric : 3;
    /* (No clipping 7.155) its lever and its pull 0.12 m in from its skin, in front of its trim (drawn 0.045 to 0.08 in, gl-world.ts
       glCarCabin), as the Mule's: at 0.05 and 0.08 a hand on them was in the trim */
    s.out = s.out || [s.w * 0.85, 0.45, 0.04]; s.inn = s.inn || [s.w * 0.8, 0.4, -0.12]; s.pull = s.pull || [s.w * 0.55, 0.3, -0.12];
    s.rh = Math.max(0.2, s.out[0]);
    s.Elatch = s.Elatch != null ? s.Elatch : 4; s.Eajar = s.Eajar != null ? s.Eajar : s.Elatch * 0.35;
    s.seal = s.seal != null ? s.seal : 140;
    return s;
  }
  /* A door on a side of the hull (side +1 its right, -1 its left), hinged at x = hx on the skin at y = side * half, its leaf
     running aft from the hinge (a front-hinged door, `fwd` false) or forward (hinged at its back edge) */
  function sideDoor(o     )      {
    const dir = o.fwd ? 1 : -1, sd = o.side;
    const x0 = o.hx, x1 = o.hx + dir * o.w;
    return made({
      key: o.key, kind: 'hinge', side: sd, p: V3(o.hx, sd * o.half, o.z0), e0: V3(dir, 0, 0), n0: V3(0, sd, 0),
      w: o.w, h: o.z1 - o.z0, m: o.m, mat: o.mat, open: o.open, hold: o.hold, e: o.e, Elatch: o.Elatch, Eajar: o.Eajar,
      seal: o.seal, fric: o.fric, out: o.out, inn: o.inn, pull: o.pull,
      way: { sill: o.sill, floor: o.floor, top: o.top != null ? o.top : o.z1, along: [Math.min(x0, x1), Math.max(x0, x1)], y: sd * o.half,
        grab: o.grab || null, step: o.step || null },
      serves: o.serves || {},
    });
  }
  const both = (o     ) => [sideDoor({ ...o, key: o.key + 'R', side: 1, serves: o.R }), sideDoor({ ...o, key: o.key + 'L', side: -1, serves: o.L })];
  /* (Real sides 7.239) the driver's door on the side his class drives from (boarding.js driveSide: its left unless it is a
     British type), the other front door the other's: what a door spec's R and L serve */
  const driveOf = (cls     ) => (S.boardingModel && S.boardingModel.driveSide ? S.boardingModel.driveSide(cls) : -1);
  const sided = (cls     , driver     , other     ) => (driveOf(cls) > 0 ? { R: driver, L: other } : { R: other, L: driver });
  /* A leaf hinged along its bottom across the back of the hull (a ramp, a tailgate): its hinge's middle at (x, 0, z), the
     leaf w high shut and h across */
  function dropLeaf(o     )      {
    return made({
      key: o.key, kind: 'drop', side: 0, p: V3(o.x, o.y || 0, o.z), e0: V3(0, 0, 1), n0: V3(-1, 0, 0), w: o.w, h: o.h, t: o.t || 0.05,
      m: o.m, mat: o.mat, open: o.open, hold: o.hold, e: o.e != null ? o.e : 0.15, Elatch: o.Elatch, Eajar: o.Eajar, seal: o.seal, fric: o.fric,
      ram: o.ram || 0, ground: !!o.ground, chains: o.chains || 0, out: o.out || [o.w * 0.9, o.h / 2, 0.04], inn: o.inn, pull: o.pull,
      way: { sill: o.z + 0.05, floor: o.floor != null ? o.floor : o.z + 0.05, top: o.top != null ? o.top : o.z + o.w, across: [-(o.h / 2), o.h / 2],
        x: o.x, grab: o.grab || null, step: o.step || null },
      serves: o.serves || { all: true },
    });
  }
  /* A door that runs aft along its track on a side of the airframe (a helicopter's cabin door): shut over the opening from
     x1 back to x0, it runs back `travel` */
  function slideDoor(o     )      {
    return made({
      key: o.key, kind: 'slide', side: o.side, p: V3(o.x1, o.side * o.half, o.z0), e0: V3(-1, 0, 0), n0: V3(0, o.side, 0),
      w: o.x1 - o.x0, h: o.z1 - o.z0, m: o.m, mat: o.mat, open: o.travel, hold: [[o.travel, 400]], e: 0.1, Elatch: o.Elatch, Eajar: o.Eajar,
      seal: o.seal, fric: o.fric != null ? o.fric : 12, out: [0.15, (o.z1 - o.z0) * 0.45, 0.04], inn: [0.15, (o.z1 - o.z0) * 0.45, -0.05],
      pull: [0.12, (o.z1 - o.z0) * 0.5, -0.06], stand: o.stand || 0,
      way: { sill: o.z0, floor: o.floor, top: o.z1, along: [o.x0, o.x1], y: o.side * o.half, grab: o.grab || null, step: o.step || null },
      serves: o.serves || { all: true }, rotor: o.rotor || null,
    });
  }

  /* (To scale 7.153) a door's measures from its class's cab (vehicles.ts MULE_CAB: the fields): the leaf's foot and head, the
     doorway's sill and head, the floor inside; the numbers each class had here before when it has none */
  function cabDoor(cls     , z0        , z1        , sill        , floor        , top        )      {
    const C = cls.cab;
    return C ? { z0: C.leaf[0], z1: C.leaf[1], sill: C.sill, floor: C.floor, top: C.top } : { z0, z1, sill, floor, top };
  }
  /* THE MULE, the utility vehicle (its cab: vehicles.ts MULE_CAB, the beltline at 1.25 m and the roof at 1.82, its sides
     1.03 m out, the seams of its front doors at 0.9 m and -0.05 m, its rear pillar at -0.93): four doors, the front pair
     hinged at the windscreen's pillar, the rear pair at the middle pillar. A light utility's door, a steel skin with its
     window, 48 kg a square metre (EST: 4 mm steel over a metre square is 31 kg, the window and its frame the rest): 54 kg
     in front, 48 behind, from their sill to their head 1.18 m. They open to 80 degrees and hold there on the check strap
     (No clipping 7.155: at 69, a man getting out brushed the open leaf; such doors open to 80 or 90 on their straps).
     The driver sits on the left, as an HMMWV's (Real sides 7.239: vehicles.ts crewAt), the commander on the right; the two on the back seat go in by the
     rear door on their own side, the gunner by the left; the two on its deck (vehicles.ts seatAt) over its edge, by no
     door. (To scale 7.153: they were 0.88 m from foot to head, 40 and 36 kg, under a roof at 1.5 m.) */
  function mule(cls     )        {
    const CD = cabDoor(cls, 0.62, 1.5, 0.62, 0.45, 1.5), kgm2 = 48, hD = CD.z1 - CD.z0;
    const half = 1.03, O = { half, z0: CD.z0, z1: CD.z1, mat: 'cab', open: 1.4, hold: [[1.4, 18]], Elatch: 4.5, Eajar: 1.6, seal: 160,
      fric: 3, sill: CD.sill, floor: CD.floor, top: CD.top,
      out: null       , inn: null       , pull: null        };
    /* (No clipping 7.155: its handles stand off the skin outside (0.07) and in front of the trim inside (0.12), as a handle
       stands off what it is on; a hand on them had been in the trim) */
    const front = { ...O, key: 'front', hx: 0.9, w: 0.95, m: Math.round(kgm2 * 0.95 * hD), out: [0.78, 0.42, 0.07], inn: [0.72, 0.36, -0.12], pull: [0.48, 0.28, -0.12],
      grab: null, ...sided(cls, { st: ['Driver'] }, { st: ['Commander'] }) };
    const rear = { ...O, key: 'rear', hx: -0.06, w: 0.84, m: Math.round(kgm2 * 0.84 * hD), out: [0.7, 0.42, 0.07], inn: [0.64, 0.36, -0.12], pull: [0.42, 0.28, -0.12],
      grab: null, R: { seats: [1] }, L: { seats: [0], st: ['Gunner'] } };
    const L = [...both(front), ...both(rear)];
    /* the grab handle on the pillar, a quarter metre under the doorway's head */
    /* (No clipping 7.155: on the pillar's inside face, a hand's breadth in from it; it had been in the pillar) */
    for (const d of L) d.way.grab = V3(d.way.along[1] - 0.1, d.p[1] * 0.86, CD.top - 0.25);
    /* (No clipping 7.155) and one on the pillar at the doorway's other edge, its free edge's, the one a man holds going out:
       his arm from the near pillar's had crossed the open door to reach him outside */
    for (const d of L) d.way.grab2 = V3(d.way.along[0] + 0.3, d.p[1] * 0.86, CD.top - 0.25);
    return L;
  }
  /* A SALOON (traffic.ts; its cab, and gl-world.ts glCivilCar: its body to the waist at 0.9 m, its glass to the roof at
     1.4, sides 0.88 m out, pillars at -0.05 and -0.95): four doors, a car's (EST: 24 kg in front, 19 behind), opening to 66
     degrees with detents at 32 and 66. It drives on the left of its cab (Real sides 7.239; aboard.ts: its first passenger
     beside the driver on his right, the rest across the back). */
  function saloon(cls     )        {
    const CD = cabDoor(cls, 0.36, 1.42, 0.4, 0.26, 1.4);
    const half = (cls.d || 1.8) * 0.49, z0 = CD.z0, z1 = CD.z1, O = { half, z0, z1, mat: 'car', open: 1.15, hold: [[0.56, 10], [1.15, 14]],
      Elatch: 3, Eajar: 1.1, seal: 120, fric: 2, sill: CD.sill, floor: CD.floor, top: CD.top };
    const L = [...both({ ...O, key: 'front', hx: 1.05, w: 1.07, m: 24, ...sided(cls, { st: ['Driver'] }, { seats: [0] }) }),
      ...both({ ...O, key: 'rear', hx: -0.07, w: 0.84, m: 19, R: { seats: [3] }, L: { seats: [1, 2] } })];
    /* (Room aboard: a front door's 0.3 m back from its hinge pillar, behind the windscreen raked over it, 0.855 m along at
       1.28 m up; at 0.05 back a hand on it was in the glass) */
    for (const d of L) d.way.grab = V3(d.way.along[1] - (d.key.startsWith('front') ? 0.3 : 0.05), d.p[1] * 0.92, d.key.startsWith('front') ? 1.28 : 1.3);
    return L;
  }
  /* THE PATROL CAR (police-cars.ts, a police interceptor utility; its cab, and gl-world.ts glPatrolCar: the waist at 0.98 m,
     the roof at 1.62, pillars at -0.15 and -1.1): four doors, heavier than a saloon's (EST 30 and 24 kg, the front pair with
     the ballistic panels such cars carry); its two in front by the front doors, the cage's three by the rear. */
  function patrolcar(cls     )        {
    const CD = cabDoor(cls, 0.4, 1.66, 0.45, 0.3, 1.62);
    const half = (cls.d || 2) * 0.49, z0 = CD.z0, z1 = CD.z1, O = { half, z0, z1, mat: 'car', open: 1.15, hold: [[0.56, 12], [1.15, 16]],
      Elatch: 3.5, Eajar: 1.2, seal: 130, fric: 2.5, sill: CD.sill, floor: CD.floor, top: CD.top };
    const hw = (cls.w || 5) / 2;
    const L = [...both({ ...O, key: 'front', hx: Math.min(1.05, hw - 1.5), w: 1.12, m: 30, ...sided(cls, { st: ['Driver'] }, { st: ['Passenger'] }) }),
      ...both({ ...O, key: 'rear', hx: -0.17, w: 0.9, m: 24, R: { seats: [1, 2] }, L: { seats: [0] } })];
    for (const d of L) d.way.grab = V3(d.way.along[1] - 0.05, d.p[1] * 0.92, 1.45);
    return L;
  }
  /* A PANEL VAN (traffic.ts; glCivilCar's van: the waist at 1.05 m, its box to the roof at 2.24): its cab's two doors, the
     sliding door on its near side (the kerb's side, away from its driver: (Real sides 7.239) its right, as it drives on the
     left of its cab where the traffic keeps to the right) and its two rear doors on the back, each hinged at its outer
     edge, opening to 100 degrees on their stays. */
  function van(cls     )        {
    const W = cls.w || 5.4, half = (cls.d || 2) * 0.49, nose = W / 2, back = -W / 2, CD = cabDoor(cls, 0.4, 1.95, 0.5, 0.66, 1.9);
    const cab = both({ half, z0: CD.z0, z1: CD.z1, mat: 'car', open: 1.15, hold: [[1.15, 16]], Elatch: 3.5, Eajar: 1.2, seal: 130, fric: 2.5,
      sill: CD.sill, floor: CD.floor, top: CD.top, key: 'cab', hx: nose - 1.4, w: 0.9, m: 26, ...sided(cls, { st: ['Driver'] }, { seats: [0, 1] }) });
    /* (Room aboard) a grab handle on each cab doorway's front pillar, a hand's breadth in from its inside face and a quarter
       metre under its head (the Mule's); with none, a man's hand had gone out through the open door's glass */
    for (const d of cab) d.way.grab = V3(d.way.along[1] - 0.1, d.p[1] * 0.86, CD.top - 0.25);
    /* (Room aboard: the cab's doors behind the front wheel's arch, as a van's are, and the sliding door behind the pillar after
       them; the cab's had been over the wheel, and a man stepping down out of it put his boot in the tyre) */
    /* (Room aboard) its leaf stands 0.052 m off the side as it opens (its track's cam: out first, then back along the outside) */
    const side = slideDoor({ key: 'side', side: -driveOf(cls), half, x0: -0.95, x1: 0.22, z0: 0.42, z1: 2.0, m: 30, mat: 'car', travel: 1.12, stand: 0.052,
      Elatch: 4, Eajar: 1.4, seal: 150, fric: 10, floor: 0.6, serves: { seats: [2, 3, 4, 5, 6, 7] } });
    const rear = [-1, 1].map((sd) => made({
      key: 'back' + (sd > 0 ? 'R' : 'L'), kind: 'hinge', side: 0, p: V3(back, sd * half, 0.45), e0: V3(0, -sd, 0), n0: V3(-1, 0, 0),
      w: half * 0.98, h: 1.75, m: 22, mat: 'car', open: 1.75, hold: [[1.75, 20]], Elatch: 3, Eajar: 1.1, seal: 110, fric: 2,
      out: [half * 0.85, 0.6, 0.04], inn: [half * 0.8, 0.55, -0.05], pull: [half * 0.6, 0.5, -0.07],
      way: { sill: 0.55, floor: 0.6, top: 2.15, across: [-half, half], x: back, grab: null, step: null }, serves: { seats: [2, 3, 4, 5, 6, 7] },
    }));
    return [...cab, side, ...rear];
  }
  /* A LORRY (lorry.ts's sheet: the battle's own parts of it): its cab's doors where the sheet has them (c.door, from its
     back edge to its front, hinged at the front as a forward-control cab's are), climbed into by the step the sheet gives
     (c.step) to the cab's floor; and the cargo body's tailgate, the sheet's own part 'tail' (its 70 kg), hinged along the
     bed's back edge, falling on its hinge to hang on its chains level with the bed when it is let go. */
  function lorry(sim     , v     , cls     )        {
    const LM = S.lorryModel, sh = LM && LM.sheetOf ? LM.sheetOf(sim, v) : null;
    if (!sh || !sh.parts) return [];
    const out        = [], c = sh.cab || (sh.B && sh.B.cab) || null;
    let tail      = null, bed      = null;
    for (const p of sh.parts) { if (p.k === 'tail') tail = p; else if (p.k === 'bed') bed = p; }
    if (c && c.door) {
      const half = (c.w || sh.Bw || 2.4) / 2, floor = c.floor || 1.15, z1 = c.ws1 || c.roof - 0.2 || floor + 1.3;
      const stepZ = Math.max(0.35, floor * 0.48);
      out.push(...both({ half, z0: floor - 0.08, z1, mat: 'cab', open: 1.3, hold: [[1.3, 22]], Elatch: 5, Eajar: 1.8, seal: 170, fric: 3,
        sill: floor, floor, top: z1, key: 'cab', hx: c.door[1], w: c.door[1] - c.door[0], m: 34,
        step: c.step ? [c.step[0], c.step[1], stepZ] : null, ...sided(cls, { st: ['Driver'] }, { st: ['Commander'] }) }));
      for (const d of out) d.way.grab = V3(d.way.along[1] - 0.08, d.p[1] * 0.96, floor + 0.85);
    }
    if (tail && bed) {
      const x = tail.x != null ? tail.x - (tail.l || 0.04) / 2 : -(cls.w || 5.5) / 2, zb = tail.z != null ? tail.z - (tail.h || 0.5) / 2 : 1.2;
      const hgt = tail.h || 0.5, wid = tail.w || sh.Bw || 2.3;
      out.push(dropLeaf({ key: 'tail', x, z: zb, w: hgt, h: wid, m: tail.m || 70, mat: 'metal', open: Math.PI / 2, chains: Math.PI / 2,
        e: 0.05, Elatch: 6, Eajar: 2, seal: 200, fric: 6, floor: bed.z != null ? bed.z + (bed.h || 0.08) / 2 : zb,
        out: [hgt * 0.92, wid * 0.25, 0.03], step: [x - 0.3, x - 0.1, Math.max(0.4, zb * 0.45)], serves: { all: true } }));
    }
    return out;
  }
  /* A CARRIER'S RAMP (the amphibians, amphibians.ts: the Caiman's, the Otter's, the Terrapin's): across its back, hinged
     along its foot, driven by its ram, down until its edge is on the ground. An armoured ramp is heavy (EST: the Caiman's
     aluminium plate 300 kg, the Otter's steel 340); the ram lowers it in some five seconds (EST, the rate of a carrier's
     ramp), and the men come out down it two abreast. */
  function ramp(cls     , o     )        {
    const back = o.x != null ? o.x : -(cls.w || 8) / 2;
    /* (To scale 7.153) the floor it lets down from is its bay's (the class's cab: the one its men sit over), its hinge on it */
    /* (Room aboard) its hinge its own thickness under the floor, so that let down its inner face lies flush with the bay's
       floor and the men walk up its face onto it; hinged on the floor, its face had stood 7 cm over it as a lip, and their
       boots had followed a line under the plate. Its length the more by as much, to the opening's head shut. */
    const fl = cls.cab && cls.cab.floor != null ? cls.cab.floor : o.floor, T = 0.07;
    return [dropLeaf({ key: 'ramp', x: back, z: fl - T, w: o.L + T, h: o.W, t: T, m: o.m, mat: 'armor', open: o.open || 2.2, ram: o.ram, ground: true,
      e: 0.1, Elatch: 30, Eajar: 10, seal: 2000, fric: 40, floor: fl, top: o.top, serves: { all: true } })];
  }
  /* A HELICOPTER'S CABIN DOORS (rotors.ts: the H-60's two doors in its cabin's sides, its holes from 0.25 m to 1.95 m aft
     of the cabin's datum and from its floor at 0.5 m to 1.8 m, its walls 1.08 m out; the Mi-8's door on its right
     side): each a sliding door on its track, its own length back (EST 26 kg, the H-60's), pinned open at the end. */
  function rotorDoors(h     )        {
    const RT = S.rotorModel || {}, C = RT.cabins ? RT.cabins[h.kind] : null;
    if (!C || !C.holes) return [];
    const out        = [];
    for (const H of C.holes) {
      if (H.kind !== 'door') continue;
      const side = H.wall === 'port' ? -1 : 1, len = H.x[1] - H.x[0];
      out.push(slideDoor({ key: H.key, side, half: C.wall, x0: H.x[0], x1: H.x[1], z0: H.z[0], z1: H.z[1], m: 26, mat: 'metal', travel: len * 0.97,
        Elatch: 3, Eajar: 1.1, seal: 120, fric: 14, floor: C.floor, serves: { door: H.key }, rotor: H.key }));
    }
    return out;
  }

  /* Which leaves a vehicle has: by its class (the same class has the same doors, made once), a lorry's by its own sheet, a
     helicopter's by its cabin. None for a hull whose men go by hatches and over the side (piece 3 takes those as they are). */
  function specsOf(sim     , v     )        {
    if (v.type && v.type.rotorZ) {
      const k = 'rotor:' + v.kind;
      let L = SPECS.get(k);
      if (!L) { L = rotorDoors(v); SPECS.set(k, L); }
      return L;
    }
    const cls = sim.vehicleClass ? sim.vehicleClass(v) : null;
    if (!cls) return [];
    const key = cls.key;
    if (cls.lorry && !cls.civilCar && !cls.police && v.transport !== false) {
      /* a lorry's doors are its own sheet's, made for it */
      const LM = S.lorryModel;
      if (LM && LM.sheetOf && LM.sheetOf(sim, v)) return lorry(sim, v, cls);
    }
    let L = SPECS.get(key);
    if (L) return L;
    if (key === 'utility') L = mule(cls);
    else if (key === 'saloon') L = saloon(cls);
    else if (key === 'patrolcar') L = patrolcar(cls);
    else if (key === 'van') L = van(cls);
    /* (each where its look draws its stern's ramp: gl-vehicles.ts LOOK.caiman, otter, terrapin) */
    else if (key === 'caiman') L = ramp(cls, { x: -3.96, z: 0.9, L: 1.5, W: 1.84, m: 300, ram: 0.42, floor: 0.9, top: 2.4 });
    else if (key === 'otter') L = ramp(cls, { x: -4.51, z: 0.85, L: 1.35, W: 1.84, m: 340, ram: 0.42, floor: 0.85, top: 2.2 });
    /* (Room aboard) the Terrapin's from its hold's floor 1.15 m up: 1.6 m long and let down to 2.75 rad, so that its edge reaches
       the ground (at 1.2 m and 2.2 rad it had stopped with its edge a third of a metre in the air, and its men walked up
       nothing) */
    else if (key === 'terrapin') L = ramp(cls, { x: -3.95, z: 1.15, L: 1.6, W: 2.9, m: 420, ram: 0.3, floor: 1.15, top: 2.75, open: 2.75 });
    else L = [];
    SPECS.set(key, L);
    return L;
  }
  VD.specsOf = specsOf;

  /* ---- a host's doors ------------------------------------------------------------------------------------------------ */

  function newDoor(s     )      {
    VD.stats.made++;
    return { s, th: 0, w: 0, th0: 0, latch: s.kind === 'drop' && s.ram ? 'held' : 'shut', hand: null, ram: null, asleep: true,
      stillFor: 0, lookAt: 0, f: [0, 0, G0], ev: null, by: null, rest: false };
  }
  /* The host's doors, made the first time they are asked for (the page asks too, to draw them: making them changes
     nothing in the battle, they are shut and asleep). Null for a host with none. */
  P.doorsOf = function (           v     )               {
    if (!VD.on || !v) return null;
    if (v.doors !== undefined) return v.doors;
    const L = specsOf(this, v);
    v.doors = L.length ? L.map(newDoor) : null;
    return v.doors;
  };
  /* The doors as the drawing sees them, made or not: a host whose doors the battle has not made yet is drawn with its
     leaves shut (stand-ins kept here, not on the host: the drawing writes nothing to the battle). */
  const VIEW = new WeakMap          ();
  VD.view = function (sim     , v     )               {
    if (!VD.on || !v) return null;
    if (v.doors !== undefined) return v.doors;
    let L = VIEW.get(v);
    if (L === undefined) { const sp = specsOf(sim, v); L = sp.length ? sp.map((s     ) => ({ s, th: 0, w: 0, th0: 0, latch: 'shut', hand: null, ram: null, asleep: true })) : null; VIEW.set(v, L); }
    return L;
  };
  P.doorByKey = function (           v     , key        )      {
    const L = this.doorsOf(v);
    if (!L) return null;
    for (const d of L) if (d.s.key === key) return d;
    return null;
  };

  /* ---- where a door's points are ------------------------------------------------------------------------------------- */

  /* A point of the leaf (`q` = [along it from the hinge, up it from its foot, off its face]) at angle th (default the
     leaf's own), in the host's axes, into o. A slide carries its points along its track by th. */
  function leafAt(d     , q          , th        , o          )           {
    const s = d.s, e0 = s.e0, n0 = s.n0, a = s.a, p = s.p;
    if (s.kind === 'slide') {
      /* (Room aboard) a leaf that stands off its track (s.stand) comes out to it over its first 8 cm of travel */
      const u = q[0] + th, n = q[2] + (s.stand ? s.stand * Math.min(1, th / 0.08) : 0);
      o[0] = p[0] + e0[0] * u + n0[0] * n; o[1] = p[1] + e0[1] * u + n0[1] * n; o[2] = p[2] + q[1];
      return o;
    }
    const c = DM.cos(th), sn = DM.sin(th);
    /* along the hinge: a vertical hinge's height runs up it (a is down or up: its sign does not matter for z); a drop
       leaf's width runs across the hull along its axis, from its middle */
    const ex = e0[0] * c + n0[0] * sn, ey = e0[1] * c + n0[1] * sn, ez = e0[2] * c + n0[2] * sn;
    const nx = n0[0] * c - e0[0] * sn, ny = n0[1] * c - e0[1] * sn, nz = n0[2] * c - e0[2] * sn;
    if (s.kind === 'drop') {
      const ax = a[0], ay = a[1], az = a[2];
      o[0] = p[0] + ex * q[0] + nx * q[2] + ax * (q[1] - s.h / 2) * -1;
      o[1] = p[1] + ey * q[0] + ny * q[2] + ay * (q[1] - s.h / 2) * -1;
      o[2] = p[2] + ez * q[0] + nz * q[2] + az * (q[1] - s.h / 2) * -1;
      return o;
    }
    o[0] = p[0] + ex * q[0] + nx * q[2]; o[1] = p[1] + ey * q[0] + ny * q[2]; o[2] = p[2] + q[1] + ez * q[0] + nz * q[2];
    return o;
  }
  VD.leafAt = leafAt;
  /* A point of the host (its own axes) in the battle's: through its body where it has one (it pitches and rolls), a
     helicopter's airframe, else stood level where it is. */
  const HP = { x: 0, y: 0, z: 0 };
  function hostPoint(sim     , v     , x        , y        , z        , o      )      {
    o = o || HP;
    if (v._ch && sim.chassisPoint) { const w = sim.chassisPoint(v, x, y, z); if (w) { o.x = w.x; o.y = w.y; o.z = w.z; return o; } }
    if (v.type && v.type.rotorZ && sim.rotorToWorld) { const w = sim.rotorToWorld(v, [x, y, z]); o.x = w.x; o.y = w.y; o.z = w.z != null ? w.z : (sim.rotorBase(v) + z); return o; }
    const a = v.angle || 0, c = DM.cos(a), s = DM.sin(a);
    o.x = v.x + x * c - y * s; o.y = v.y + x * s + y * c;
    o.z = (sim.heightAt ? sim.heightAt(clamp(o.x, 0, sim.map.w), clamp(o.y, 0, sim.map.h)) || 0 : 0) + z;
    return o;
  }
  VD.hostPoint = hostPoint;
  P.doorPoint = function (           v     , d     , q          , out      , th         )      {
    const L = leafAt(d, q, th != null ? th : d.th, [0, 0, 0]);
    return hostPoint(this, v, L[0], L[1], L[2], out || {});
  };

  /* ---- what a hand does ---------------------------------------------------------------------------------------------- */

  function wakeDoor(sim     , v     , d     )       {
    d.asleep = false; d.stillFor = 0;
    (sim._doorsAwake || (sim._doorsAwake = new Set())).add(v);
  }
  /* The latch drawn by a hand at the handle (u: the man, or null for the crew's own switch): the door comes free to
     swing. True if it was latched. */
  P.doorUnlatch = function (           v     , d     , u      )          {
    if (!d || d.latch === 'free') return false;
    if (d.s.ram) return false;
    d.latch = 'free'; d.by = u ? u.id : null;
    wakeDoor(this, v, d);
    event(this, v, d, 'latch', d.s.kind === 'drop' ? 1.5 : 0.6);
    return true;
  };
  /* His hand on it: moving it toward `want` (rad; a slide's m) at his arm's rate k (rad/s), never with more than F newtons
     at the handle. `want` past the frame (below 0) is a push through to the frame and on into the seal. */
  P.doorHand = function (           v     , d     , u     , want        , F        , k         )       {
    if (!d) return;
    const H = d.hand || (d.hand = { id: null, want: 0, F: 0, k: 0 });
    H.id = u ? u.id : null; H.want = want; H.F = F; H.k = k || VD.hand.k;
    d.by = H.id;
    wakeDoor(this, v, d);
  };
  P.doorLet = function (           v     , d     , u      )       {
    if (!d || !d.hand) return;
    if (u && d.hand.id !== u.id) return;
    d.hand = null;
    wakeDoor(this, v, d);
  };
  /* A powered ramp's ram: down (true) or up (false); it runs at its rate till the ramp is shut or on the ground. */
  P.doorRam = function (           v     , d     , down         )       {
    if (!d || !d.s.ram) return;
    d.ram = down ? 1 : -1;
    if (down && d.latch !== 'free') { d.latch = 'free'; event(this, v, d, 'latch', 4); }
    wakeDoor(this, v, d);
  };
  /* How open a door is, 0 shut to 1 at its open stop (a ramp down on the ground near 1). */
  P.doorOpen = function (           d     )         { return d ? clamp(d.th / d.s.open, 0, 1) : 0; };

  /* ---- the events ---------------------------------------------------------------------------------------------------- */

  const EV = { x: 0, y: 0, z: 0 };
  /* An event at a door: its place (the leaf's middle at its far edge, where it strikes), its kind, the energy it came
     with (J). The battle's sound for the page; the log for the gallery and the tests. */
  function event(sim     , v     , d     , kind        , E        )       {
    const s = d.s, q = [s.w * 0.92, s.kind === 'drop' ? s.h / 2 : s.h * 0.45, 0];
    const L = leafAt(d, q, d.th, [0, 0, 0]);
    hostPoint(sim, v, L[0], L[1], L[2], EV);
    VD.stats.events++; if (VD.stats[kind] != null) VD.stats[kind]++;
    const e = { t: +sim.time.toFixed(4), v: v.id, door: s.key, kind, E: +E.toFixed(3), mat: s.mat, x: EV.x, y: EV.y, z: EV.z, by: d.by, th: +d.th.toFixed(4) };
    d.ev = e;
    const Lg = VD.log;
    Lg.push(e); if (Lg.length > VD.logMax * 2) Lg.splice(0, VD.logMax);
    if (sim.sound) sim.sound('vdoor', { x: EV.x, y: EV.y, z: EV.z, voice: 'vdoor|' + kind + '|' + s.mat, energy: E, material: s.mat, door: s.key, kind, mass: s.m });
    /* heard by the battle's men too (doorway.ts wayDoorNoise: the battle's own reach for its level) */
    if (sim.wayDoorNoise) sim.wayDoorNoise(e, v);
  }
  VD.event = event;

  /* ---- the step ------------------------------------------------------------------------------------------------------ */

  const FELT      = {};
  /* The generalised push on the leaf at angle th (N m; a slide's N): its weight and the hull's motion (G = F x a, worked
     out once a step since the hull's felt force is its mean over the step), and his hand. */
  function drive(d     , th        , w        , Gx        , Gy        , Gz        , Fs        )         {
    const s = d.s;
    let Q        ;
    if (s.kind === 'slide') Q = Fs;
    else {
      const c = DM.cos(th), sn = DM.sin(th), e0 = s.e0, n0 = s.n0;
      Q = 0.5 * s.w * (c * (e0[0] * Gx + e0[1] * Gy + e0[2] * Gz) + sn * (n0[0] * Gx + n0[1] * Gy + n0[2] * Gz));
    }
    const H = d.hand;
    if (H) {
      /* his arm: critically damped at his rate toward where he wants it, no more than his force at the handle */
      const k = H.k, K = s.I * k * k, C = 2 * s.I * k, most = H.F * (s.kind === 'slide' ? 1 : s.rh);
      Q += clamp(K * (H.want - th) - C * w, -most, most);
    }
    return Q;
  }
  function stepDoor(sim     , v     , d     , dt        )       {
    const s = d.s;
    d.th0 = d.th;
    /* latched shut with nobody at it, or a ramp held by its ram: nothing moves */
    if ((d.latch === 'shut' || d.latch === 'held') && !d.hand && !d.ram) { d.w = 0; d.th = 0; d.asleep = true; return; }
    /* what the hull feels at the hinge, and the leaf's weight with it */
    const f = sim.feltAt ? sim.feltAt(v, s.p[0], s.p[1], s.p[2], FELT) : null;
    const fx = f ? f.fx : 0, fy = f ? f.fy : 0, fz = f ? f.fz : G0;
    const Fx = -s.m * fx, Fy = -s.m * fy, Fz = -s.m * fz, a = s.a;
    const Gx = Fy * a[2] - Fz * a[1], Gy = Fz * a[0] - Fx * a[2], Gz = Fx * a[1] - Fy * a[0];
    const Fs = Fx * s.e0[0] + Fy * s.e0[1] + Fz * s.e0[2];
    /* asleep and free: looked at now and then, woken by a change in what it feels */
    if (d.asleep) {
      if (sim.time < d.lookAt) return;
      d.lookAt = sim.time + VD.look;
      const df = Math.hypot(fx - d.f[0], fy - d.f[1], fz - d.f[2]);
      if (df < VD.wake && !d.hand && !d.ram) return;
      d.asleep = false; d.stillFor = 0;
    }
    d.f[0] = fx; d.f[1] = fy; d.f[2] = fz;
    const n = Math.max(1, Math.ceil(dt / VD.sub - 1e-9)), h = dt / n, I = s.I;
    VD.stats.steps++;
    let th = d.th, w = d.w, Qd = 0;
    const atLatch = s.kind === 'slide' ? 1 : s.w;
    for (let k = 0; k < n; k++) {
      VD.stats.sub++;
      /* the ram drives a powered ramp: it holds the ramp's weight and moves it at its rate */
      if (d.ram) {
        /* up: the ram brings it home at its rate and its locks take it (one strike, at the ram's speed) */
        if (d.ram < 0 && th - s.ram * h <= 1e-6) { th = 0; w = 0; d.latch = 'held'; d.ram = null; event(sim, v, d, 'shut', 0.5 * I * s.ram * s.ram); break; }
        w = d.ram > 0 ? s.ram : -s.ram;
      } else {
        Qd = drive(d, th, w, Gx, Gy, Gz, Fs);
        /* friction: the hinge's, more at a detent; it holds a still leaf against less than itself and never turns it back */
        let hold = s.fric;
        const Hd = s.hold;
        for (let j = 0; j < Hd.length; j++) if (Math.abs(th - Hd[j][0]) < 0.04 && Hd[j][1] > hold) hold = Hd[j][1];
        if (Math.abs(w) < VD.still && Math.abs(Qd) <= hold) w = 0;
        else {
          const Qf = Math.abs(w) < VD.still ? -Math.sign(Qd) * s.fric : -Math.sign(w) * s.fric;
          const w1 = w + h * (Qd + Qf) / I;
          w = Math.abs(w) >= VD.still && Math.sign(w1) !== Math.sign(w) && Math.abs(Qd) <= s.fric ? 0 : w1;
        }
      }
      const was = th;
      th += h * w;
      /* the open stop: the check strap, the chains, the track's end; a ramp's edge on the ground. A leaf that comes to it
         strikes it; one pressed against it at rest (its weight on its chains, a ramp lying on the ground) lies on it. */
      let top = s.open;
      if (s.ground) { const g = groundStop(sim, v, d); if (g < top) top = g; }
      /* a ramp lying on the ground stays lying on it while the hull settles under men's weight: it strikes it again only
         once it has come up off it */
      const onGround = s.ground && top < s.open - 1e-3;
      if (d.rest && th < top - 0.03) d.rest = false;
      if (th >= top) {
        if (w > 0 && was < top - 1e-7 && !(onGround && d.rest)) {
          const E = 0.5 * I * w * w;
          if (E > 0.02) { event(sim, v, d, onGround ? 'ground' : s.chains ? 'chain' : 'stop', E); w = d.ram ? 0 : -s.e * w; }
          else w = 0;
          if (onGround) d.rest = true;
        } else if (w > 0) w = 0;
        th = top;
        if (d.ram && d.ram > 0) { d.ram = null; w = 0; }
      }
      /* on its safety catch a door opens no further than ajar, whoever pulls it: only drawing the latch frees it */
      if (d.latch === 'ajar' && th > VD.ajar) { th = VD.ajar; if (w > 0) w = 0; }
      /* the frame */
      if (th <= 0) {
        if (w < 0 && was <= 1e-7) w = 0;
        if (w < 0) {
          const E = 0.5 * I * w * w, v0 = -w * atLatch;
          if (d.latch !== 'shut' && E >= s.Elatch) { th = 0; w = 0; d.latch = 'shut'; event(sim, v, d, 'shut', E); d.ev.v0 = +v0.toFixed(3); break; }
          if (d.latch === 'free' && E >= s.Eajar) { th = VD.ajar; w = 0; d.latch = 'ajar'; event(sim, v, d, 'ajar', E); d.ev.v0 = +v0.toFixed(3); continue; }
          if (E > 0.02) { event(sim, v, d, 'tap', E); w = -s.e * w; }
          else w = 0;
        }
        th = Math.max(0, th);
        /* the quiet close: a hand leaning on it at the frame (a want past the frame: all his force into it) past the seal's
           resistance at the latch */
        const H = d.hand;
        if (H && H.want < 0 && d.latch !== 'shut' && !d.ram) {
          const push = H.F * (s.kind === 'slide' ? 1 : s.rh);
          if (push >= s.seal * atLatch * (d.latch === 'ajar' ? 0.6 : 1)) { th = 0; w = 0; d.latch = 'shut'; event(sim, v, d, 'click', 0.25); break; }
        }
      }
    }
    d.th = th; d.w = w;
    /* still long enough, and asleep */
    if (Math.abs(w) < VD.still && !d.ram && !(d.hand && Math.abs(d.hand.want - th) > 0.02)) {
      d.stillFor += dt;
      if (d.stillFor >= VD.sleepAfter && !d.hand) { d.asleep = true; d.w = 0; d.lookAt = sim.time + VD.look; }
    } else d.stillFor = 0;
  }
  /* The angle at which a ramp's edge meets the ground under it (its own ground, read where the edge would be): searched
     down from shut in steps, then halved, since the ground behind a hull is not flat. */
  const GS = { x: 0, y: 0, z: 0 }, GQ = [0, 0, 0];
  function groundStop(sim     , v     , d     )         {
    const s = d.s;
    if (!sim.heightAt) return s.open;
    const above = (th        ) => {
      leafAt(d, [s.w, s.h / 2, 0], th, GQ); hostPoint(sim, v, GQ[0], GQ[1], GQ[2], GS);
      return GS.z - (sim.heightAt(clamp(GS.x, 0, sim.map.w), clamp(GS.y, 0, sim.map.h)) || 0) - s.t / 2;
    };
    if (above(s.open) > 0) return s.open;
    let lo = 0, hi = s.open;
    for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; if (above(m) > 0) lo = m; else hi = m; }
    return lo;
  }

  P.stepDoors = function (           dt        )       {
    const A = this._doorsAwake;
    if (!A || !A.size) return;
    for (const v of [...A]) {
      const L = v.doors;
      if (!L || v.editorRemoved) { A.delete(v); continue; }
      let any = false;
      for (const d of L) {
        if (d.asleep && (d.latch === 'shut' || d.latch === 'held') && !d.hand && !d.ram) continue;
        stepDoor(this, v, d, dt);
        if (!d.asleep || d.latch === 'free' || d.latch === 'ajar') any = true;
      }
      /* a host with every door shut and latched leaves the list; a free one stays, looked at now and then */
      if (!any) A.delete(v);
    }
  };

  if (root.CinderEngine) root.CinderEngine.system({
    name: 'doors',
    reads: ['vehicles.pose', 'vehicles.doors'], writes: ['vehicles.doors'],
    phase: 'end', after: ['chassis'],
    when: (sim     ) => VD.on && !!(sim._doorsAwake && sim._doorsAwake.size),
    run(sim     , dt        ) { sim.stepDoors(dt); },
  });
})(typeof window !== 'undefined' ? window : globalThis);

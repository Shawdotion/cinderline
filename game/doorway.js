/* GENERATED from src/doorway.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Mount up 7.150 — the way through a door (S.doorWayModel): a man into a vehicle and out of it with his own body.

   Till now a man got into a vehicle by standing at a point beside it for a number of seconds drawn from a band (boarding.ts:
   the Mule's door two to three seconds, a lorry's tailgate three, an aircraft's under two) and was then in his seat; he got
   out by appearing at the door crouched, and was given another band of seconds (embark.ts EMBARK.debus) before he could
   do anything. Nothing of him went through the door. Here he does, one beat at a time, each beat timed by his own body
   and placed where the vehicle's own door, sill, seat and roof are (doors.ts, aboard.ts):

     IN BY A DOOR    he goes to stand clear of its swing, beside its handle; his support hand off his rifle to the handle
                     (a reach, hands.ts: its time by his arm, its misses by his fear and his skill); the latch drawn; the
                     door pulled open by his arm against its own weight and inertia (doors.ts: how long it takes is the
                     door's), let go to swing on to its check; his inside foot up onto the sill and in, his head down
                     under the roof's edge, his hand on the grab handle (traverse.ts: his leg, his load, his strength and
                     wind, whether he was taught); down onto the seat, half turned to the door; his outside leg in and
                     round to face the way the seat faces; out for the door's inside pull and the door pulled shut,
                     slammed or eased to and leaned on till it clicks; his rifle between his knees. Then he is aboard.
     OUT BY A DOOR   his hand to the inside lever and the latch drawn; the door pushed open (shoved, in a fight); turned
                     to it and his outside leg out, its foot to the ground; up out of the seat with his head down under
                     the roof, his hand on the frame; down off the sill; clear of the door, his rifle coming up.
     OFF A DECK      sat on a flat deck's edge with his legs over it: in, his back to the edge, his hands on it behind
                     him and up onto it; out, forward off it onto his feet.
     BY A RAMP       a carrier's ramp let down by its ram (doors.ts), the men up it stooping under the roof to their
                     benches; out, down it two abreast; the ram brings it up when the last man is in.

   A drilled man runs each beat into the next (flow: as hands.ts's acts); a frightened one fumbles at the handle (the
   reach's corrections); a heavy load, a hurt leg or a tired man is slower up and down (traverse.ts's factor). He is the
   battle's own soldier all the while: where he is, which way he faces, crouched while he folds through the door, his
   weight on the sill and then the seat pushing the hull down on its springs (chassis.ts CH.force), unable to fire with
   his hands on the door. The door is his only through doors.ts's hand: the battle's own leaf.

   What a man does at the door and after it, and how hard he shuts it, is his drill (piece 5: his army's and his training,
   doorway.ts WAY.drill); here the mechanism. Deterministic: no dice; every time from a body. Off (S.doorWayModel.on
   false) a door is the old point and band of seconds. */
(function (root     ) {
  'use strict';
  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const S = CS.Simulation, P = S.prototype, DM = root.CinderDMath;
  const VD = S.vehicleDoorModel;
  if (!VD) return;
  const clamp = (v        , a        , b        ) => v < a ? a : v > b ? b : v;
  const PI = Math.PI;
  const wrap = (a        ) => DM.atan2(DM.sin(a), DM.cos(a));

  const WAY      = S.doorWayModel = {
    on: true,
    /* his arm on a door, N at the handle for a man of the standard strength (EST: a one-arm pull 150; a shove with his
       shoulder behind it 320; leaning his weight on a door to push it home 260), and his rate (rad/s, critically damped:
       an untaught hand 4.5, a drilled one 8) */
    arm: { pull: 150, shove: 320, lean: 260, k: [4.5, 8] },
    /* his breadth with his kit, sideways through a door (EST 0.52 m): a door open less than lets that through is opened
       further before he goes */
    breadth: 0.52,
    /* his reach from his shoulder, of his stature (Drillis and Contini: the arm 0.44, the shoulder's breadth half 0.13) */
    reach: 0.5,
    /* the step up onto a sill and down off it (s, EST): a + b (height / leg) for the standard man, times his crossing
       factor (traverse.ts mult: his load, strength, fitness, tiredness, schooling and wounds) */
    stepUp: [0.45, 0.9], stepDown: [0.3, 0.35],
    /* a hop up onto a deck's edge to sit (s, EST, a + b rise / leg), and off it */
    hop: [0.55, 1.2], drop: [0.35, 0.3],
    /* turning on his seat, a leg in or out (s, EST); his rifle to his knees or up again */
    turn: 0.3, legs: 0.35, rifle: 0.3,
    /* (Room aboard) his pack off sat (out of its straps and onto his lap or under his bench) and on again (s, EST) */
    pack: [1.1, 1.4],
    /* down into a seat and up out of it: the kit's kneel and rise (hands.ts HM.kit), as heavy as his crossing factor */
    /* walking inside a hull, stooped, and up or down a ramp (m/s, EST) */
    stoopWalk: 0.8,
    /* a drilled man starts each beat before the last is done: this share of the shorter of the two, at full skill (EST) */
    flow: 0.35,
    /* m out from the skin a man stands clear of a doorway, and beside a door to open it */
    clear: 1.3, stand: 0.42,
    /* s: a door that will not open far enough is given up (jammed, or on a slope pushing it shut) */
    stuck: 3.5,
    /* m of head room he keeps under a roof's edge going through (EST) */
    duck: 0.06,
    /* rad: (No clipping 7.155) the bow he comes in through a low doorway at, crouched (EST) */
    bow: 1.0,
    /* dB over the place's background an alert man notices a sharp sound at (EST) */
    listen: 6,
    stats: { ins: 0, outs: 0, beats: 0, fumbles: 0, ajar: 0, reshut: 0, gaveUp: 0, aborted: 0, byKind: {}        },
  };

  /* ---- the man ----------------------------------------------------------------------------------------------------- */

  /* What his body brings to it: his leg and stature (physique.ts), his crossing factor (traverse.ts), his arm's force and
     rate, his handling skill and fear (hands.ts), his schooling. */
  function capsOf(sim     , u     )      {
    const b = sim.bodyOf ? sim.bodyOf(u) : null;
    const tc = S.traverseCaps ? S.traverseCaps(sim, u) : null;
    const HM = S.handlingModel, m = HM && HM.api && HM.api.manOf ? HM.api.manOf(sim, u) : null;
    const p = sim.ensurePerson ? sim.ensurePerson(u) : u.person;
    const train = p && p.training != null ? clamp(p.training, 0, 1) : u.civilian ? 0.1 : 0.5;
    const skill = m ? m.skill : train, fear = m ? m.fear : clamp(u.suppression || 0, 0, 1);
    const stature = b && b.stature ? b.stature : 1.78, leg = tc ? tc.leg : (b && b.seg ? b.seg.hipH : 0.93);
    const str = b && b.strength && b.strength.index ? b.strength.index : 1;
    const mass = sim.locoMass ? sim.locoMass(u) : 104;
    /* (Helmets 7.265) his own helmet's crown over the top of his head (helmets.ts S.helmetCrown): a steel pot's 4 cm, a
       low helmet's 2, a strobe on a high-cut's crown 5; aboard.ts AB.cab.helmet for one the record does not describe */
    const ABm = S.aboardModel, helm = S.helmetCrown ? S.helmetCrown(u, sim, ABm && ABm.cab ? ABm.cab.helmet : 0.035) : 0.035;
    return {
      leg, stature, mult: tc ? tc.mult : 1, str, skill, fear, train, mass, m, helm,
      F: WAY.arm.pull * str, shove: WAY.arm.shove * str, lean: WAY.arm.lean * Math.sqrt(str * mass / 104),
      k: WAY.arm.k[0] + (WAY.arm.k[1] - WAY.arm.k[0]) * skill,
      reach: WAY.reach * stature,
    };
  }
  /* A hand from where it is to a handle (hands.ts: the reach's time and its corrections, each a corrective movement), and
     the grasp on it. A miss is counted. */
  function reachT(c     , tol        )         {
    const HM = S.handlingModel;
    if (!HM || !HM.api || !c.m) return 0.45;
    const a = HM.api.motor(c.m, 'side', 'reachOut', tol);
    if (a.n > 0) WAY.stats.fumbles += a.n;
    return a.T + HM.grasp + a.n * HM.correct;
  }
  const latchT = () => (S.doorSwingModel && S.doorSwingModel.latch) || 0.25;
  const kitT = (k        ) => { const HM = S.handlingModel; return HM && HM.kit && HM.kit[k] != null ? HM.kit[k] : k === 'kneel' ? 0.8 : 0.6; };

  /* ---- the places --------------------------------------------------------------------------------------------------- */

  const SEAT      = {};
  /* Where his seat is (aboard.ts aboardSite: the battle's own, the drawing's): a passenger's by its index, a crewman's by
     his station. */
  /* (No clipping 7.155) with the man who will sit in it (u): his pack takes room from his seat's back (aboard.ts), and he
     was drawn into the seat without it until he had sat */
  /* (Room aboard) pk: 'on' his seat with his pack on his back, 'off' with it off where the seat has him put it (its stow),
     else as he is now; and the seat's recline, its stow and how its man keeps his rifle */
  function seatSite(sim     , v     , seat        , st               , u      , pk         )      {
    const c      = st ? { station: st, passenger: false } : { passenger: true, seat, side: seat % 2 ? 1 : -1, row: Math.floor(seat / 2) };
    if (u) c.unitId = u.id;
    if (pk === 'off') c.packOff = true; else if (pk === 'on') c.packOnSite = true;
    const o = sim.aboardSite ? sim.aboardSite(v, c, null, {}) : { x: 0, y: 0, z: 0.69, face: 0, feet: null };
    return { x: o.x, y: o.y, z: o.z, face: o.face || 0, feet: o.feet != null ? o.feet : o.z - 0.24, recline: o.recline || 0, stow: o.stow || null,
      gun: o.gun || null, pack: o.pack || 0, seat: st ? -1 : seat, legroom: o.legroom != null ? o.legroom : null };
  }
  /* The door that serves a seat or a station (doors.ts specs: serves), else the nearest to the seat. */
  function doorOf(sim     , v     , seat        , st               )         {
    const L = sim.doorsOf ? sim.doorsOf(v) : null;
    if (!L || !L.length) return -1;
    const site = seatSite(sim, v, seat, st), side = seat >= 0 ? (seat % 2 ? 1 : -1) : 0;
    let best = -1, bd = Infinity;
    for (let i = 0; i < L.length; i++) {
      const sv = L[i].s.serves || {};
      let ok = sv.all === true;
      if (st && sv.st && sv.st.indexOf(st) >= 0) ok = true;
      if (!st && sv.seats && sv.seats.indexOf(seat) >= 0) ok = true;
      if (!st && sv.side && sv.side === side && !(sv.seats)) ok = true;
      if (!ok) continue;
      const s = L[i].s, mx = s.way.along ? (s.way.along[0] + s.way.along[1]) / 2 : s.p[0], my = s.way.y != null ? s.way.y : 0;
      const d = Math.hypot(site.x - mx, site.y - my);
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }
  WAY.doorOf = doorOf;

  /* A keyframe of his body at the end of a beat, in the host's axes (x forward, y right, z up from its datum): his pelvis
     (x, y, z), the way his trunk faces (yaw, rad from the nose toward the right), its lean forward, his head's duck, his
     posture, where each hand is (a site: 'gun' on his weapon, 'handle', 'lever', 'pull' on the door, 'grab', 'edge',
     'knee') and where each foot stands (a point, or null: under him). */
  const K = (x        , y        , z        , yaw        , o      ) => ({ x, y, z, yaw, lean: 0, duck: 0, post: 'stand', rh: 'gun', lh: 'gun', rf: null       , lf: null       , gun: 'carry', ...o });

  /* THE WAY IN AND OUT BY A DOOR ON ITS HINGES (a car's, a utility's, a cab's). The door's side sd, its hinge hx on the
     skin at y = sd half, its leaf running dir from the hinge, w long; its free edge xF; the opening's middle xm. */
  function hingeGeom(sim     , v     , d     , c     , site     )      {
    const s = d.s, sd = s.side || (s.p[1] >= 0 ? 1 : -1), half = Math.abs(s.p[1]), dir = s.e0[0] || -1, w = s.w;
    const hx = s.p[0], xF = hx + dir * w, xm = hx + dir * w / 2, sill = s.way.sill, floor = s.way.floor, top = s.way.top;
    const hip = c.leg + 0.02, crouch = c.leg * 0.78;
    /* stood clear of the leaf's swing, beyond its free edge and out from the skin, facing its handle */
    /* (No clipping 7.155: 0.18 m beyond its free edge, its handle within his arm's reach as it swings open toward him; at 0.24
       his hand fell short of it, on the leaf) */
    const ax = xF + dir * 0.15, ay = sd * (half + WAY.stand), hX = hx + dir * s.out[0], face = DM.atan2(sd * half - ay, hX - ax);
    /* the opening the door must leave for him: its clear breadth w sin theta, past his breadth */
    const need = Math.asin(clamp(WAY.breadth / w, 0, 0.99)) + 0.08, want = s.open;
    /* in the doorway: his inside foot on the sill, his pelvis over it with his head under the roof's edge */
    const headRoom = top - WAY.duck - sill, bend = clamp(1 - headRoom / (c.stature - c.leg * 0.15), 0, 0.9);
    /* (No clipping 7.155) crouched in the doorway, his hips at sill + 0.85 of his crouch, he leans forward about them until
       his helmet's top (his crown over his hips: his stature less his legs, and the helmet's, aboard.ts AB.cab) is
       WAY.duck under the doorway's head: cos th = (top - duck - hips) / crown, the bow's own rule (aboard.ts bowUnder). The
       lean had been a share of a rule of thumb (0.55 + bend/2), which left his helmet in a 1.78 m roof. */
    /* (No clipping 7.155) and crouched no higher than lets his helmet come under the doorway's head at a bow of WAY.bow:
       a saloon's doorway is 1.38 m high over a 0.4 m sill, and crouched on its sill at 0.85 of his crouch his hips were
       1.01 m up, his helmet through its roof bent double. He lowers himself in toward its seat (hips 0.84), as a man gets
       into a low car; in a high cab (the Mule's, a van's) his crouch is the lower and stands. */
    const AB = S.aboardModel, crown = c.stature - c.leg + (c.helm != null ? c.helm : AB && AB.cab ? AB.cab.helmet : 0.035);
    const hipIn = Math.max(site.z + 0.1, Math.min(sill + crouch * 0.85, top - WAY.duck - crown * Math.cos(WAY.bow)));
    const leanIn = Math.max(0.55 + bend * 0.5, Math.acos(clamp((top - WAY.duck - hipIn) / crown, 0, 1)));
    return { s, sd, half, dir, w, hx, xF, xm, sill, floor, top, hip, crouch, ax, ay, face, need, want, bend, site, leanIn, hipIn };
  }
  /* (No clipping 7.155) another man coming in by the same door after him (he has picked it and is on his way to it): he
     leaves it open for him, as men getting into a car by one door do. Shut behind him, it had swung into the next man
     stepping in. */
  function nextBy(sim     , u     , v     , d     )          {
    const L = sim.doorsOf ? sim.doorsOf(v) : null, di = L ? L.indexOf(d) : -1;
    if (di < 0) return false;
    for (const w of sim.units || []) {
      if (w === u || !w.alive || w.dead || w.board) continue;
      const pk = w._wayPick;
      if (pk && pk.di === di && w.mountTarget === v.id) return true;
    }
    return false;
  }
  /* (No clipping 7.155) another man still to come out by the same door (waiting his turn in the hull's queue, or in his way) */
  function nextOut(sim     , u     , v     , d     )          {
    const L = sim.doorsOf ? sim.doorsOf(v) : null, di = L ? L.indexOf(d) : -1;
    if (di < 0) return false;
    for (const x of (v.egress && v.egress.queue) || []) if (x.seat != null && !(x.crew && !x.crew.passenger) && doorOf(sim, v, x.seat, null) === di) return true;
    for (const w of sim._wayMen || []) if (w !== u && w.board && w.board.vid === v.id && w.board.di === di && w.board.dir === 'out' && !w.board.free) return true;
    return false;
  }
  function planHinge(sim     , u     , v     , d     , dir        , c     , site     , drill     , site2      )        {
    const G = hingeGeom(sim, v, d, c, site), s = G.s, sd = G.sd, mult = c.mult;
    /* (Room aboard) under a roof his rifle goes muzzle down between his knees ('downK', its muzzle at the floor gunFl under
       his hips), on an open seat muzzle up between them ('knees'); and in a seat that has him put his pack where it stows
       (site2: the seat with it off) he takes it off once he is sat, and sits back against the seat after, reclined as it is */
    const sg = site.gun === 'down' ? 'downK' : 'knees', S2 = site2 || site, lap = !!(site2 && site2.stow === 'lap');
    /* the hand nearer the door: outside, facing along the hull to its handle, the hull is on his left on its right side; sat
       facing forward, a door on his right is at his right hand */
    /* (Room aboard) outside, stood beyond its free edge facing its handle, the leaf swings open on his side toward the hull's
       nose (his 'rh' side, the pose's +y of his facing, on a door on the hull's right): that hand works the handle and his rifle
       is up in the other, on his other side. The other way about (Mount up 7.150, when he stood facing along the hull) his
       rifle hand was in the leaf's swing, and his forearm 6.6 cm into it. */
    const toSeat = site.face, inFace = -sd * PI / 2, outHand = sd > 0 ? 'rh' : 'lh', inHand = sd > 0 ? 'rh' : 'lh', doorHand = inHand;
    const upAway = sd > 0 ? 'upF' : 'up';
    const B        = [];
    const down = (dir === 'in') === (sd > 0) ? 'downL' : 'down';
    /* (No clipping 7.155) his rifle hangs muzzle down while he works a door (held at the low ready its muzzle went into the hull) */
    /* (No clipping 7.155) outside at the door, working it, his rifle upright in his other hand (hung muzzle down, he stood
       facing the handle a stride from the hull and its muzzle was in the car's quarter behind the door) */
    const A = K(G.ax, G.ay, G.hip, G.face, { gun: upAway });
    const Ahand = K(G.ax, G.ay, G.hip - 0.03, G.face, { lean: 0.15, [outHand]: 'handle', look: 'handle', gun: upAway });
    /* (No clipping 7.155) his foot onto the sill in front of his seat's front edge (within the doorway), its toe not into the
       seat's side; it went onto the sill at the doorway's middle, beside the seat */
    const sx = clamp(site.x + 0.35, s.way.along[0] + 0.14, s.way.along[1] - 0.24);
    /* (No clipping 7.155) a foot on a floor or a sill stands its ankle 0.04 m over it (the sole on it, not in it); a foot on
       the sill on the sill's inboard part, its toe clear of the next door; the rifle carried down on the side away from the
       door's open leaf (his right is toward it going in by a door on the right, going out by one on the left) */
    /* (Room aboard) and on the threshold inside the doorway, on the higher of the sill and the floor in from it: a van's cab
       floor is 0.1 m over its sill, and a foot stood at the sill's height inside its doorway had its toe under the floor */
    const ank = 0.04, sillY = sd * (G.half - 0.12), sillZ = Math.max(G.sill, s.way.floor != null ? s.way.floor : G.sill);
    /* (No clipping 7.155) under a roof his rifle goes muzzle down ('down'), as a man carries one into a cab: held up, its
       muzzle went through the roof */
    /* (No clipping 7.155) his trailing foot on the ground outside if it reaches it (a low car's), else lifted off it */
    const trail = G.hipIn - c.leg * 0.92;
    /* (No clipping 7.155: turned toward his seat 0.25 rad, not 0.4: his boot on the sill points where he faces, and its toe
       went into the seat's front corner) */
    const inDoor = K((G.xm + sx) / 2, sd * (G.half - 0.02), G.hipIn, inFace + sd * 0.25 * G.dir, {
      lean: G.leanIn, duck: 0.35 + G.bend * 0.4, post: 'crouch', rh: 'grab', lh: 'gun', gun: down, look: 'seat',
      rf: [sx, sillY, sillZ + ank], lf: [G.xm + G.dir * 0.1, sd * (G.half + 0.3), trail > 0.05 ? Math.max(G.sill + 0.1, trail) : 0] });
    /* sat half turned to the door; (No clipping 7.155) his outside foot stepped in onto the floor ahead of his seat as he sits,
       as a man gets into a high cab (left on the sill, his shin went over the seat's end) */
    /* (No clipping 7.155) his inside foot forward clear of the seat's front edge before it comes in to its place (path 'x') */
    /* (No clipping 7.155) turned to the door less (0.85 rad, from 1.1): his knees had gone into the door forward of his */
    /* (No clipping 7.155) his trailing foot lifted over the sill (over) before it comes in across it; and from beside his seat
       (a car's back seat is beside most of its doorway) forward clear of its front edge first (path 'x'), not in across
       its side (path 'y': from before it, a cab's) */
    const lf0 = G.xm + G.dir * 0.1, besideSeat = lf0 > site.x - 0.3 && lf0 < site.x + 0.2;
    /* (Room aboard) sat on its front edge with his pack still on, his feet stay where they go with it off (S2), his knees
       the higher: they had gone forward with him, into the dash and the footwell's end */
    /* (Room aboard) ON A BENCH HE SITS DOWN AT ITS END BY THE DOOR and slides along it to his place with his legs (the 'legs'
       beat), as on a car's back seat: sat down at his place from the doorway, his trailing leg stayed out on the ground
       0.8 m off and lay along the sill (6 cm into it). And his trailing foot, coming in from outside, goes no further
       forward than 0.24 m short of the doorway's front edge (his toe in it) until it is in: carried forward first (path
       'x') it went into the pillar and the shut front door beside a back doorway */
    const ABi = S.aboardModel, clsI = sim.vehicleClass ? sim.vehicleClass(v) || {} : {};
    const BnI = site.seat >= 0 && ABi && ABi.benchesOf ? ABi.benchesOf(clsI).find((b     ) => b.seats.indexOf(site.seat) >= 0) : null;
    const endI = BnI ? (sd > 0 ? (BnI.y ? BnI.y[1] : BnI.half) : (BnI.y ? BnI.y[0] : -BnI.half)) - sd * 0.17 : null;
    const inY = endI != null && sd * (endI - site.y) > 0.05 ? endI : site.y, frontX = Math.max(s.way.along[0], s.way.along[1]) - 0.24;
    const seatTurned = K(site.x, inY, site.z, toSeat + sd * 1.0, { lean: 0.35, duck: 0.25, post: 'sit', rh: 'grab', lh: 'gun', gun: sg, gunFl: site.z - site.feet, look: 'ahead',
      rf: [S2.x + 0.35, S2.y + sd * 0.2, site.feet + ank], lf: [Math.min(S2.x + 0.35, frontX), sd * (G.half - 0.22), site.feet + ank], rfPath: 'x', lfPath: besideSeat ? 'x' : 'y', first: 'r', over: G.sill + 0.1 });
    /* (No clipping 7.155) the outside foot off the sill swung forward round the seat's front edge and then in (path 'x') */
    const seated = K(site.x, site.y, site.z, toSeat, { lean: 0.1, post: 'sit', rh: 'knee', lh: 'gun', gun: sg, gunFl: site.z - site.feet, look: 'ahead',
      rf: [S2.x + 0.45, S2.y + 0.13, site.feet + ank], lf: [S2.x + 0.45, S2.y - 0.13, site.feet + ank], lfPath: 'x', rfPath: 'x' });
    /* (Room aboard) sat as he rides: back against the seat at its recline (with his pack off, S2), his hands on the pack on his
       lap or on his rifle and knee */
    const seatedEnd = K(S2.x, S2.y, S2.z, toSeat, { lean: 0.05 - (S2.recline || 0), post: 'sit', rh: lap ? 'pack' : 'knee', lh: lap ? 'pack' : 'gun', gun: sg, gunFl: S2.z - S2.feet, look: 'ahead',
      rf: [S2.x + 0.45, S2.y + 0.13, S2.feet + ank], lf: [S2.x + 0.45, S2.y - 0.13, S2.feet + ank] });
    const toPull = K(S2.x, S2.y + sd * 0.08, S2.z, toSeat + sd * 0.35, { lean: 0.35, post: 'sit', [doorHand]: 'pull', [doorHand === 'lh' ? 'rh' : 'lh']: lap ? 'pack' : 'knee', gun: sg, gunFl: S2.z - S2.feet, look: 'pull',
      rf: seatedEnd.rf, lf: seatedEnd.lf, roll: sd * 0.25 });
    const stepUp = (WAY.stepUp[0] + WAY.stepUp[1] * Math.max(0, G.sill) / c.leg) * mult;
    const stepDown = (WAY.stepDown[0] + WAY.stepDown[1] * Math.max(0, G.sill) / c.leg) * mult;
    const sitT = kitT('kneel') * Math.sqrt(mult), riseT = kitT('rise') * mult;
    if (dir === 'in') {
      B.push({ k: 'reach', T: reachT(c, 0.03), pose: Ahand });
      B.push({ k: 'latch', T: latchT(), pose: Ahand, act: 'unlatch' });
      /* (keeping quiet, he eases it open and keeps his hand on it to its stop: let go, it would bang on its check strap) */
      /* (No clipping 7.155) open to its stop, his hand on it all the way (going out, on it but for a man who shoves it, which
         bangs it to its stop): just wide enough for him and let go, it had stopped short and its leaf stood in the way of his
         trailing knee and his arm */
      /* (Room aboard) HE STEPS BACK WITH THE DOOR as it swings open toward him, his hand on its handle: his stance turned about
         its hinge as far as the leaf has turned (gl-world.ts poseWay withDoor; to its stop here), so his arm and body keep
         where they were to it, outside its face, at a walk round the arc. Stood still while it swung to him, its face came in
         past his shoulder and his arm to its handle lay through it, his rifle hand in its way (6.6 cm). */
      const rs = s.e0[0] * s.n0[1] - s.e0[1] * s.n0[0] >= 0 ? 1 : -1, wa = G.want * rs, cw = DM.cos(wa), sw = DM.sin(wa);
      const ox = s.p[0] + (G.ax - s.p[0]) * cw - (G.ay - s.p[1]) * sw, oy = s.p[1] + (G.ax - s.p[0]) * sw + (G.ay - s.p[1]) * cw;
      const Aopen = { ...Ahand, x: ox, y: oy, yaw: G.face + wa }, arc = Math.hypot(G.ax - s.p[0], G.ay - s.p[1]) * G.want;
      B.push({ k: 'open', T: Math.max(0.35, arc / 1.3), pose: Aopen, act: 'pull', want: G.want, need: G.need, F: drill.quiet ? c.F * 0.6 : c.F, kr: drill.quiet ? c.k * 0.45 : c.k, hold: true, withDoor: G.want, rs });
      /* (No clipping 7.155) round the open door's edge to stand before the doorway, facing in, before he steps up into it: he
         had gone in diagonally from behind the door's edge, his shoulder and rifle through its far pillar */
      /* behind the open door, in the doorway's half toward its free edge: the leaf swings out over the half by its hinge */
      const before = K(G.xm + G.dir * 0.2, sd * (G.half + 0.42), G.hip, inFace, { lean: 0.1, rh: 'gun', lh: 'gun', gun: down, look: 'seat' });
      /* (Room aboard) round its free edge, 0.6 m beyond it where it stands open (his pack swings round behind him), to stand
         before the doorway */
      const eWx = s.e0[0] * DM.cos(G.want) + s.n0[0] * DM.sin(G.want), eWy = s.e0[1] * DM.cos(G.want) + s.n0[1] * DM.sin(G.want);
      const rx = s.p[0] + eWx * (G.w + 0.6), ry = s.p[1] + eWy * (G.w + 0.6);
      const round = K(rx, ry, G.hip, DM.atan2(before.y - ry, before.x - rx), { lean: 0.1, rh: 'gun', lh: 'gun', gun: down, look: 'seat' });
      B.push({ k: 'round', T: Math.hypot(rx - ox, ry - oy) / 1.2 + 0.1, pose: round });
      B.push({ k: 'before', T: Math.hypot(before.x - rx, before.y - ry) / 1.2 + 0.15, pose: before });
      B.push({ k: 'step', T: stepUp, pose: inDoor, load: 'sill' });
      B.push({ k: 'sit', T: sitT, pose: seatTurned, load: 'seat' });
      B.push({ k: 'legs', T: WAY.legs * Math.sqrt(mult) + WAY.turn, pose: seated, load: 'seat' });
      /* (Room aboard) his pack off, out of its straps and onto his lap (or under his bench) */
      if (site2) B.push({ k: 'pack', T: WAY.pack[0] * Math.sqrt(mult), pose: { ...seatedEnd, hipPath: 'late' }, load: 'seat', act: 'packOff', stow: site2.stow });
      if (!drill.leave && !nextBy(sim, u, v, d)) {
        B.push({ k: 'reachDoor', T: reachT(c, 0.04) + 0.1, pose: toPull, load: 'seat' });
        B.push({ k: 'shut', T: 0.3, pose: seatedEnd, load: 'seat', act: 'shut', quiet: drill.quiet, F: drill.quiet ? c.lean : c.F * (drill.slam ? 1.5 : 1.15), kr: drill.quiet ? c.k * 0.6 : c.k * (drill.slam ? 1.8 : 1.3), check: drill.check });
      }
      B.push({ k: 'settle', T: WAY.rifle, pose: seatedEnd, load: 'seat', act: 'aboard' });
    } else {
      /* (Room aboard) his pack on again first, sat forward off the seat's back to get his arms into its straps */
      if (site2 && u.packOff) B.push({ k: 'pack', T: WAY.pack[1] * Math.sqrt(mult), pose: { ...seated, lean: 0.15, hipPath: 'early' }, load: 'seat', act: 'packOn', stow: site2.stow });
      /* (No clipping 7.155) his arm to the lever, his trunk not leaned into the door's trim */
      const lever = K(site.x, site.y + sd * 0.02, site.z, toSeat + sd * 0.3, { lean: 0.15, post: 'sit', [doorHand]: 'lever', [doorHand === 'lh' ? 'rh' : 'lh']: 'gun', gun: sg, gunFl: site.z - site.feet, look: 'out', rf: seated.rf, lf: seated.lf });
      /* (No clipping 7.155) up facing out and a little toward the free edge (0.35 rad): squared to the door's hinge, his knee
         went into its open leaf */
      const outFace = -inFace - sd * G.dir * 0.35;
      /* (No clipping 7.155) out to the side of the doorway away from the door's hinge, clear of its open leaf */
      const out = K(G.xm + G.dir * 0.45, sd * (G.half + 0.55), G.hip, outFace, { lean: 0.2, post: 'stand', rh: 'gun', lh: 'gun', gun: drill.ready ? 'ready' : 'carry', look: 'out' });
      const clear = K(G.xm + G.dir * (drill.fwd ? -0.6 : 0.6), sd * (G.half + WAY.clear), G.hip, -inFace, { post: drill.low ? 'crouch' : 'stand', gun: drill.ready ? 'ready' : 'carry', look: 'scan' });
      /* turned to the door, his outside foot out onto the sill */
      /* (No clipping 7.155) his outside foot out across in front of the seat and then back along to the sill (path 'y') */
      /* (No clipping 7.155) turning to get out he slides back on the seat (0.12 m), his knees clear of the open door's hinge
         side; his rifle still between them */
      /* (Room aboard) OFF A BENCH BY ITS END AT THE DOOR (a van's cab bench, a car's back seat, the cage's): he slides along it
         first, his hips to 0.17 m in from its end, his seat still on it and his thighs out over its edge toward the sill, as men
         do. Turned to the door where he sat, his hips 0.3 m in from the end of a van's cab bench, his foot went down outside
         before them and his thigh through the cushion's edge (8.9 cm). */
      const ABm = S.aboardModel, cls0 = sim.vehicleClass ? sim.vehicleClass(v) || {} : {};
      const Bn = site.seat >= 0 && ABm && ABm.benchesOf ? ABm.benchesOf(cls0).find((b     ) => b.seats.indexOf(site.seat) >= 0) : null;
      const endY = Bn ? (sd > 0 ? (Bn.y ? Bn.y[1] : Bn.half) : (Bn.y ? Bn.y[0] : -Bn.half)) - sd * 0.17 : null;
      const outY = endY != null && sd * (endY - site.y) > 0.05 ? endY : site.y + sd * 0.05;
      const turned = K(site.x - 0.14, outY, site.z, toSeat + sd * 0.85, { lean: 0.3, duck: 0.2, post: 'sit', [doorHand]: 'grab', gun: sg, gunFl: site.z - site.feet, look: 'out',
        /* (No clipping 7.155: his feet 0.35 m before his hips, in front of the seat's front edge with his boot's heel; at 0.2 his
           foot was under its edge and his boot in it) */
        rf: [S2.x + 0.35, site.y + sd * 0.17, site.feet + ank], lf: [sx, sillY, sillZ + ank], lfPath: 'x' });
      /* (No clipping 7.155) up onto the sill on the side of the doorway away from the door's hinge: it had been at the
         doorway's middle, and his body went out along the open leaf's inside */
      const rising = K(G.xm + G.dir * 0.12, sd * (G.half - 0.02), G.hipIn, outFace, { lean: G.leanIn, duck: 0.35 + G.bend * 0.4, post: 'crouch', [doorHand]: 'grab', gun: down, look: 'ground',
        rf: [sx, sillY, sillZ + ank], lf: [G.xm + G.dir * 0.1, sd * (G.half + 0.32), Math.max(0, trail)], grab2: true, over: G.sill + 0.1, first: 'r' });
      B.push({ k: 'lever', T: reachT(c, 0.02) + latchT(), pose: lever, load: 'seat', act: 'unlatch' });
      B.push({ k: 'push', T: 0.3, pose: lever, load: 'seat', act: 'push', want: G.want, need: G.need, F: drill.shove ? c.shove : drill.quiet ? c.F * 0.6 : c.F, kr: drill.shove ? c.k * 1.6 : drill.quiet ? c.k * 0.45 : c.k, hold: !drill.shove });
      B.push({ k: 'legs', T: WAY.legs * Math.sqrt(mult) + WAY.turn, pose: turned, load: 'seat' });
      B.push({ k: 'rise', T: riseT, pose: rising, load: 'sill', act: 'out' });
      B.push({ k: 'down', T: stepDown, pose: out, load: null, act: 'free' });
      /* (No clipping 7.155) going forward, round the open door's free edge first: out beyond its length, then along */
      if (drill.fwd) { const away = K(out.x, sd * (G.half + G.w + 0.45), G.hip, -inFace, { post: out.post, gun: out.gun, look: 'scan' });
        B.push({ k: 'away', T: Math.hypot(away.x - out.x, away.y - out.y) / (drill.run ? 2.5 : 1.3) + 0.1, pose: away });
        B.push({ k: 'clear', T: Math.hypot(clear.x - away.x, clear.y - away.y) / (drill.run ? 2.5 : 1.3) + 0.15, pose: clear }); }
      else B.push({ k: 'clear', T: Math.hypot(clear.x - out.x, clear.y - out.y) / (drill.run ? 2.5 : 1.3) + 0.15, pose: clear });
      /* (No clipping 7.155: not while another man is still to come out by it; shut behind the first man, it swung into the
         second as he came out) */
      if (drill.shutAfter && !nextOut(sim, u, v, d)) {
        /* (No clipping 7.155) he shuts it from its outer face: stood off it where it stands open (at the angle he pushed it
           to), facing it, his hand on its handle; round its free edge to get there. He had stood in it. */
        const th = G.want, cT = DM.cos(th), sT = DM.sin(th), e0 = s.e0, n0 = s.n0;
        const ex = e0[0] * cT + n0[0] * sT, ey = e0[1] * cT + n0[1] * sT, nx = n0[0] * cT - e0[0] * sT, ny = n0[1] * cT - e0[1] * sT;
        const hx2 = s.p[0] + ex * s.out[0] + nx * 0.55, hy2 = s.p[1] + ey * s.out[0] + ny * 0.55;
        const hand = K(hx2, hy2, G.hip, DM.atan2(-ny, -nx), { lean: 0.2, [outHand]: 'handle' });
        const rnd = K(hx2 + nx * 0.25 + ex * 0.6, hy2 + ny * 0.25 + ey * 0.6, G.hip, DM.atan2(hy2 - clear.y, hx2 - clear.x), { post: 'stand', gun: clear.gun });
        B.push({ k: 'round', T: Math.hypot(rnd.x - clear.x, rnd.y - clear.y) / 1.3 + 0.1, pose: rnd });
        B.push({ k: 'toDoor', T: Math.hypot(hand.x - rnd.x, hand.y - rnd.y) / 1.3 + reachT(c, 0.04), pose: hand });
        B.push({ k: 'shutOut', T: 0.3, pose: hand, act: 'shut', quiet: drill.quiet, F: drill.quiet ? c.lean : c.F * (drill.slam ? 1.5 : 1.15), kr: drill.quiet ? c.k * 0.6 : c.k * (drill.slam ? 1.8 : 1.3), check: drill.check });
      }
    }
    return B;
  }
  /* OFF AND ONTO A DECK'S EDGE (the Mule's two on its deck): his back to the edge, his hands on it behind him, up onto it
     and his legs over; out, forward off it onto his feet. */
  function planDeck(sim     , u     , v     , dir        , c     , site     , drill     )        {
    const sd = site.face > 0 ? 1 : -1, cls = sim.vehicleClass ? sim.vehicleClass(v) : {}, half = (v.d || cls.d || 2.2) / 2;
    const hip = c.leg + 0.02, out = K(site.x, sd * (half + 0.32), hip, site.face, { rh: 'gun', lh: 'gun' });
    const back = K(site.x, sd * (half + 0.22), hip - 0.04, site.face, { lean: 0.1, rh: 'edge', lh: 'gun', gun: 'up' });
    const seated = K(site.x, site.y, site.z, site.face, { post: 'sit', rh: 'edge', lh: 'gun', gun: 'knees',
      rf: [site.x + 0.13, sd * (half + 0.25), site.feet], lf: [site.x - 0.13, sd * (half + 0.25), site.feet] });
    const rise = Math.max(0, site.z - hip);
    const B        = [];
    if (dir === 'in') {
      B.push({ k: 'back', T: WAY.turn + 0.25, pose: back });
      B.push({ k: 'hop', T: (WAY.hop[0] + WAY.hop[1] * rise / c.leg) * c.mult, pose: { ...seated, hipPath: 'up' }, load: 'seat' });
      B.push({ k: 'settle', T: WAY.rifle, pose: seated, load: 'seat', act: 'aboard' });
    } else {
      B.push({ k: 'edge', T: WAY.rifle, pose: { ...seated, gun: 'up' }, load: 'seat', act: 'out' });
      B.push({ k: 'drop', T: (WAY.drop[0] + WAY.drop[1] * Math.max(0, site.z - site.feet) / c.leg) * c.mult, pose: { ...out, post: drill.low ? 'crouch' : 'stand', gun: drill.ready ? 'ready' : 'carry', hipPath: 'out' }, act: 'free' });
      B.push({ k: 'clear', T: 0.9, pose: K(site.x, sd * (half + WAY.clear), hip, site.face, { post: drill.low ? 'crouch' : 'stand', gun: drill.ready ? 'ready' : 'carry' }) });
    }
    return B;
  }
  /* UP AND DOWN A RAMP (a carrier's): the ramp let down first by its ram (the beat waits for it), up it stooped under the
     roof to his bench and down onto it; out, up off the bench, down the ramp and off its foot. */
  function planRamp(sim     , u     , v     , d     , dir        , c     , site     , drill     , site2      )        {
    const s = d.s, hip = c.leg + 0.02, roof = s.way.top, floor = s.way.floor;
    const stoop = clamp(1 - (roof - floor - WAY.duck) / c.stature, 0, 0.6);
    /* (Room aboard) up the ramp on its own slope: its foot where its length reaches the ground from the floor (on level
       ground), stooped from it under the opening's head; in two files along the bay's middle (one each side of it, by his
       bench's side) to stand before his place, his back to it, and down onto it. His feet had followed a straight line
       from a metre behind the ramp to inside, 0.3 m over its foot and 0.1 m into it at the top. Under a roof his rifle
       goes muzzle down; up, it went into the bay's roof. */
    /* (his hips over his feet stooped as the drawing stands him: 0.74 of a 1.78 m man's, gl-world.ts poseWay) */
    const cG = site.gun === 'down' ? 'down' : 'up', file = (site.y >= 0 ? 1 : -1) * 0.3, crouchH = 0.74 * c.stature / 1.78;
    /* its foot: its outer face's edge on the ground, its inner face (that he walks) its thickness over it; its face's height
       along it, to the floor at its hinge */
    const tipX = s.p[0] - Math.sqrt(Math.max(0.05, s.w * s.w - s.p[2] * s.p[2])), tip = [tipX, 0, 0.03], faceZ = (x        ) => (s.t + 0.03) + (floor - s.t - 0.03) * clamp((x - tipX) / (s.p[0] - tipX), 0, 1);
    /* (his ankle 0.04 m over what he stands on, the sole on it, as everywhere: No clipping 7.155) */
    const foot = K(tip[0] - 1.0, file, hip, 0, { gun: cG }), onTip = K(tip[0] + 0.12, file, faceZ(tip[0] + 0.16) + 0.04 + crouchH, 0, { lean: stoop * 0.6, duck: stoop * 0.3, post: 'crouch', gun: cG });
    const hinge = K(s.p[0] + 0.05, file, floor + 0.04 + crouchH, 0, { lean: stoop, duck: stoop * 0.5, post: 'crouch', gun: cG });
    /* (Room aboard) INSIDE A ROOFED BAY HE GOES LOWER IN THE KNEES, NOT ONLY BOWED: his back bowed no more than 0.55 rad (32
       degrees), his hips as low as his helmet then needs under the bay's roof (to half his height-units, never higher than
       his stoop in the open), as a man goes along under a low roof. The crown over his hips bowed by l, in his height-units
       (k, his stature over 1.78 m): his trunk 0.47 cos l, his neck and head 0.22 bowed 0.8 as far, his helmet 0.14 (the
       drawing's own measures, gl-world.ts wayBow). With his hips at the open's 0.74 he had bowed 0.9 rad (52 degrees) under
       the Otter's 1.5 m, his head 0.55 m before his hips and into the front bulkhead at its front seats. And he goes along
       no further than keeps his bowed face (0.09 m before his head's middle) 0.08 m off that bulkhead. */
    const CBr = sim.vehicleClass ? ((sim.vehicleClass(v) || {}).cab || null) : null, kk = c.stature / 1.78;
    const crownAt = (l        ) => kk * (0.47 * Math.cos(l) + 0.22 * Math.cos(0.8 * l) + 0.14);
    let bowIn = stoop, hIn = crouchH, alongX = site.x;
    if (CBr && CBr.roof != null) {
      const room = CBr.roof - 0.02 - (floor + 0.04);
      while (bowIn < 0.55 && crouchH + crownAt(bowIn) > room) bowIn += 0.02;
      bowIn = Math.min(bowIn, Math.max(stoop, 0.55));
      hIn = clamp(room - crownAt(bowIn), 0.5 * kk, crouchH);
      if (CBr.x) alongX = Math.min(site.x, CBr.x[1] - (kk * (0.47 * Math.sin(bowIn) + 0.22 * Math.sin(0.8 * bowIn)) + 0.09) - 0.08);
    }
    const along = K(alongX, file, floor + 0.04 + hIn, site.x >= hinge.x ? 0 : PI, { lean: bowIn, duck: bowIn * 0.5, post: 'crouch', gun: cG, hh: hIn });
    const aisle = K(site.x + Math.cos(site.face) * 0.42, site.y + Math.sin(site.face) * 0.42, floor + 0.04 + hIn, site.face, { lean: bowIn, duck: bowIn * 0.5, post: 'crouch', gun: cG, hh: hIn });
    /* (Room aboard) sat on his bench, his rifle muzzle down between his knees under a roof (muzzle up in an open hold), and
       with his pack off (site2: under his bench) back against the hull's side */
    const sg = site.gun === 'down' ? 'downK' : 'knees', S2 = site2 || site;
    const sfx = Math.cos(site.face), sfy = Math.sin(site.face), ft = (k        ) => [S2.x + sfx * 0.45 - sfy * 0.13 * k, S2.y + sfy * 0.45 + sfx * 0.13 * k, S2.feet + 0.04];
    const seated = K(site.x, site.y, site.z, site.face, { post: 'sit', rh: 'knee', lh: 'gun', gun: sg, gunFl: site.z - site.feet, rf: ft(1), lf: ft(-1) });
    const seatedEnd = K(S2.x, S2.y, S2.z, S2.face, { post: 'sit', lean: 0.05 - (S2.recline || 0), rh: 'knee', lh: 'gun', gun: sg, gunFl: S2.z - S2.feet, rf: ft(1), lf: ft(-1) });
    const walk = (a     , b     , pace        ) => Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) / (pace * Math.max(0.4, 1 / Math.sqrt(c.mult)));
    const B        = [];
    if (dir === 'in') {
      B.push({ k: 'ramp', T: 0.2, pose: foot, act: 'ramp' });
      B.push({ k: 'foot', T: walk(foot, onTip, 1.1), pose: onTip });
      B.push({ k: 'up', T: walk(onTip, hinge, WAY.stoopWalk), pose: hinge, load: 'floor' });
      B.push({ k: 'along', T: walk(hinge, along, WAY.stoopWalk), pose: along, load: 'floor' });
      B.push({ k: 'aisle', T: walk(along, aisle, WAY.stoopWalk) + WAY.turn, pose: aisle, load: 'floor' });
      B.push({ k: 'sit', T: kitT('kneel') * Math.sqrt(c.mult), pose: seated, load: 'seat' });
      if (site2) B.push({ k: 'pack', T: WAY.pack[0] * Math.sqrt(c.mult), pose: { ...seatedEnd, hipPath: 'late' }, load: 'seat', act: 'packOff', stow: site2.stow });
      B.push({ k: 'settle', T: WAY.rifle, pose: seatedEnd, load: 'seat', act: 'aboard' });
    } else {
      B.push({ k: 'ramp', T: 0.2, pose: site2 && u.packOff ? seatedEnd : seated, load: 'seat', act: 'rampOut' });
      if (site2 && u.packOff) B.push({ k: 'pack', T: WAY.pack[1] * Math.sqrt(c.mult), pose: { ...seated, lean: 0.15, hipPath: 'early' }, load: 'seat', act: 'packOn', stow: site2.stow });
      B.push({ k: 'rise', T: kitT('rise') * c.mult, pose: { ...aisle, yaw: site.x >= hinge.x ? PI : 0 }, load: 'floor', act: 'out' });
      B.push({ k: 'aisle', T: walk(aisle, along, WAY.stoopWalk), pose: { ...along, yaw: PI }, load: 'floor' });
      B.push({ k: 'along', T: walk(along, hinge, WAY.stoopWalk), pose: { ...hinge, yaw: PI }, load: 'floor' });
      B.push({ k: 'down', T: walk(hinge, onTip, drill.run ? 1.6 : 1.0), pose: { ...onTip, yaw: PI }, load: 'floor', act: 'free' });
      B.push({ k: 'off', T: walk(onTip, foot, drill.run ? 1.8 : 1.1), pose: { ...foot, yaw: PI, post: drill.low ? 'crouch' : 'stand', gun: drill.ready ? 'ready' : 'carry' } });
      const sideOut = (site.y >= 0 ? 1 : -1) * (drill.fan ? 2.2 : 0.8);
      B.push({ k: 'clear', T: 1.0, pose: K(foot.x - 0.8, sideOut, hip, drill.fan ? (site.y >= 0 ? PI / 2 : -PI / 2) * 0.6 + PI : PI, { post: drill.low ? 'crouch' : 'stand', gun: drill.ready ? 'ready' : 'carry' }) });
    }
    return B;
  }

  /* (Room aboard) INTO A LOAD SPACE BY ITS SIDE OR BACK DOOR (a van's sliding door, its back doors): the door opened by hand
     (a sliding door run back along its track as he steps back with it, a back door pulled open to swing out on its
     hinges), up over the sill onto the floor, stooped under the roof along the middle of the floor to stand before his
     place on the bench, his back to it, and down onto it; out, up off the bench, stooped to the door, down off the sill and
     clear. The last man in by a sliding door runs it shut behind him from inside. These doors had no way of their own: the
     older boarding put men through them in a band of seconds, or the cab's door served the van's back seats and men walked
     in through the cab's back wall. */
  function bayDoor(d     )          {
    const s = d && d.s;
    return !!s && (s.kind === 'slide' && !s.rotor || s.kind === 'hinge' && !s.way.along && !!s.way.across);
  }
  WAY.bayDoor = bayDoor;
  /* a door's kind of way: by its hinges at a side ('hinge'), down a ramp ('ramp'), into a load space ('bay') */
  function doorKind(d     )                {
    if (!d) return null;
    return d.s.kind === 'hinge' && d.s.way.along ? 'hinge' : d.s.kind === 'drop' && d.s.ram ? 'ramp' : bayDoor(d) ? 'bay' : null;
  }
  WAY.doorKind = doorKind;
  /* the opening of a load space's door, in the host's axes: its middle (xm, ym), the way in (inFace), where he stands outside
     at its handle (doorAt) and before it (outAt), and where he stands inside it on the floor (inAt) */
  function bayGeom(d     )      {
    const s = d.s, sill = s.way.sill, floor = s.way.floor, top = s.way.top;
    if (s.kind === 'slide') {
      const sd = s.side, half = Math.abs(s.p[1]), x0 = s.way.along[0], x1 = s.way.along[1], xm = (x0 + x1) / 2;
      return { sd, half, sill, floor, top, slide: true, xm, ym: sd * half, inFace: -sd * PI / 2, travel: s.open,
        doorAt: [x1 - 0.12, sd * (half + 0.42)], outAt: [xm, sd * (half + 0.5)], inAt: [xm, sd * (half - 0.38)] };
    }
    /* a back door: its opening the part of the back its leaf covers, from its hinge at the side to the middle; he opens it
       from beyond the middle, clear of its free edge's sweep (its leaf's length from its hinge) */
    const bx = s.way.x, yh = s.p[1], ym = yh / 2;
    return { sd: 0, half: Math.abs(yh), sill, floor, top, slide: false, xm: bx, ym, inFace: 0, travel: 0,
      doorAt: [bx - 0.5, -yh * 0.3], outAt: [bx - 0.55, ym], inAt: [bx + 0.38, ym * 0.6] };
  }
  WAY.bayGeom = bayGeom;
  function planBay(sim     , u     , v     , d     , dir        , c     , site     , drill     , site2      )        {
    const G = bayGeom(d), s = d.s, hip = c.leg + 0.02, mult = c.mult, ank = 0.04;
    const AB = S.aboardModel, crown = c.stature - c.leg + (c.helm != null ? c.helm : AB && AB.cab ? AB.cab.helmet : 0.035);
    /* stooped under the roof inside: crouched to 0.82 of his legs, and leaned forward as far as keeps his helmet under it
       (aboard.ts's bow: cos th = (roof - duck - hips) / crown) */
    const cls = sim.vehicleClass ? sim.vehicleClass(v) : {}, roof = cls.cab && cls.cab.roof != null ? cls.cab.roof : G.top;
    const hIn = G.floor + c.leg * 0.82, stoop = Math.acos(clamp((roof - WAY.duck - hIn) / crown, 0, 1));
    const sg = site.gun === 'down' ? 'downK' : 'knees', S2 = site2 || site, lap = !!(site2 && site2.stow === 'lap');
    const outHand = G.sd > 0 ? 'lh' : 'rh';
    const Ahand = K(G.doorAt[0], G.doorAt[1], hip - 0.03, G.slide ? G.inFace : 0, { lean: 0.12, [outHand]: 'handle', look: 'handle', gun: 'up' });
    /* a sliding door: he steps back along the van with its handle as he runs it back */
    const Aback = G.slide ? K(G.doorAt[0] - G.travel * 0.9, G.doorAt[1], hip - 0.03, G.inFace, { lean: 0.12, [outHand]: 'handle', look: 'handle', gun: 'up' }) : Ahand;
    const before = K(G.outAt[0], G.outAt[1], hip, G.inFace, { lean: 0.1, gun: 'down', look: 'seat' });
    /* through the opening he bows under its head (a sliding door's is lower than the roof) */
    const stoopDoor = Math.max(stoop, Math.acos(clamp((G.top - WAY.duck - hIn) / crown, 0, 1)));
    const inDoor = K(G.inAt[0], G.inAt[1], hIn, G.inFace, { lean: stoopDoor, duck: 0.3, post: 'crouch', rh: 'grab', lh: 'gun', gun: 'down', look: 'seat',
      rf: [G.inAt[0], G.inAt[1], G.floor + ank], lf: [G.outAt[0] * 0.5 + G.inAt[0] * 0.5, G.ym, G.sill + ank], over: G.sill + 0.08 });
    /* along the middle of the floor to his place, and before it facing the way it faces, his back to it */
    const fx = Math.cos(site.face), fy = Math.sin(site.face);
    const mid = K(G.inAt[0], 0, hIn, site.x < G.inAt[0] ? PI : 0, { lean: stoop, duck: 0.3, post: 'crouch', gun: 'down', look: 'seat' });
    const along = K(site.x, 0, hIn, site.x < G.inAt[0] ? PI : 0, { lean: stoop, duck: 0.3, post: 'crouch', gun: 'down', look: 'seat' });
    const front = K(site.x + fx * 0.42, site.y + fy * 0.42, hIn, site.face, { lean: stoop, duck: 0.3, post: 'crouch', gun: 'down', look: 'seat' });
    /* (Room aboard: his feet his seat's legroom before it, 0.45 m where it gives none) */
    const lr = S2.legroom != null ? S2.legroom : 0.45;
    const seated = K(site.x, site.y, site.z, site.face, { lean: 0.1, post: 'sit', rh: 'knee', lh: 'gun', gun: sg, gunFl: site.z - site.feet, look: 'ahead',
      rf: [S2.x + fx * lr - fy * 0.13, S2.y + fy * lr + fx * 0.13, site.feet + ank], lf: [S2.x + fx * lr + fy * 0.13, S2.y + fy * lr - fx * 0.13, site.feet + ank] });
    const seatedEnd = K(S2.x, S2.y, S2.z, S2.face, { lean: 0.05 - (S2.recline || 0), post: 'sit', rh: lap ? 'pack' : 'knee', lh: lap ? 'pack' : 'gun', gun: sg, gunFl: S2.z - S2.feet, look: 'ahead',
      rf: seated.rf, lf: seated.lf });
    const walk = (a     , b     , pace        ) => Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) / (pace * Math.max(0.4, 1 / Math.sqrt(mult))) + 0.1;
    const stepUp = (WAY.stepUp[0] + WAY.stepUp[1] * Math.max(0, G.floor) / c.leg) * mult;
    const stepDown = (WAY.stepDown[0] + WAY.stepDown[1] * Math.max(0, G.floor) / c.leg) * mult;
    const B        = [];
    if (dir === 'in') {
      const open = d.th < (G.slide ? 0.6 : 1.0) || d.latch !== 'free';
      if (open) {
        B.push({ k: 'reach', T: reachT(c, 0.03), pose: Ahand });
        B.push({ k: 'latch', T: latchT(), pose: Ahand, act: 'unlatch' });
        B.push({ k: 'open', T: G.slide ? 0.9 : 0.4, pose: Aback, act: 'pull', want: s.open, need: G.slide ? 0.6 : 1.0, F: drill.quiet ? c.F * 0.6 : c.F, kr: drill.quiet ? c.k * 0.45 : c.k, hold: G.slide });
      }
      B.push({ k: 'before', T: Math.hypot(before.x - (open ? Aback.x : G.doorAt[0]), before.y - (open ? Aback.y : G.doorAt[1])) / 1.2 + 0.15, pose: before });
      B.push({ k: 'step', T: stepUp, pose: inDoor, load: 'sill' });
      /* the last man in runs a sliding door shut behind him */
      if (G.slide && !drill.leave && !nextBy(sim, u, v, d)) {
        const toPull = K(G.inAt[0] - 0.3, G.inAt[1], hIn, G.inFace + PI * 0.6, { lean: stoop, duck: 0.3, post: 'crouch', [G.sd > 0 ? 'rh' : 'lh']: 'pull', gun: 'down', look: 'pull' });
        B.push({ k: 'reachDoor', T: reachT(c, 0.04) + 0.15, pose: toPull, load: 'floor' });
        B.push({ k: 'shut', T: 0.5, pose: toPull, load: 'floor', act: 'shut', quiet: drill.quiet, F: drill.quiet ? c.lean : c.F * (drill.slam ? 1.6 : 1.25), kr: drill.quiet ? c.k * 0.6 : c.k * (drill.slam ? 1.8 : 1.3), check: drill.check });
      }
      B.push({ k: 'aisle', T: walk(inDoor, mid, WAY.stoopWalk), pose: mid, load: 'floor' });
      B.push({ k: 'walk', T: walk(mid, along, WAY.stoopWalk), pose: along, load: 'floor' });
      B.push({ k: 'front', T: walk(along, front, WAY.stoopWalk) + WAY.turn, pose: front, load: 'floor' });
      B.push({ k: 'sit', T: kitT('kneel') * Math.sqrt(mult), pose: seated, load: 'seat' });
      if (site2) B.push({ k: 'pack', T: WAY.pack[0] * Math.sqrt(mult), pose: { ...seatedEnd, hipPath: 'late' }, load: 'seat', act: 'packOff', stow: site2.stow });
      B.push({ k: 'settle', T: WAY.rifle, pose: seatedEnd, load: 'seat', act: 'aboard' });
    } else {
      if (site2 && u.packOff) B.push({ k: 'pack', T: WAY.pack[1] * Math.sqrt(mult), pose: { ...seated, lean: 0.15, hipPath: 'early' }, load: 'seat', act: 'packOn', stow: site2.stow });
      const frontO = { ...front, yaw: site.face + PI }, alongO = { ...along, yaw: site.x < G.inAt[0] ? 0 : PI }, midO = { ...mid, yaw: G.inFace + PI };
      B.push({ k: 'rise', T: kitT('rise') * mult, pose: frontO, load: 'floor', act: 'out' });
      B.push({ k: 'walk', T: walk(frontO, alongO, WAY.stoopWalk), pose: alongO, load: 'floor' });
      B.push({ k: 'aisle', T: walk(alongO, midO, WAY.stoopWalk), pose: midO, load: 'floor' });
      const atDoor = { ...inDoor, yaw: G.inFace + PI, look: 'out', rf: null, lf: null };
      B.push({ k: 'toDoor', T: walk(midO, atDoor, WAY.stoopWalk), pose: atDoor, load: 'floor' });
      /* a shut door opened from inside: its lever, and pushed (a sliding door run back) */
      if (d.th < (G.slide ? 0.6 : 1.0) || d.latch !== 'free') {
        const lever = { ...atDoor, [G.sd > 0 ? 'rh' : 'lh']: 'lever', look: 'lever' };
        B.push({ k: 'lever', T: reachT(c, 0.02) + latchT(), pose: lever, load: 'floor', act: 'unlatch' });
        B.push({ k: 'push', T: G.slide ? 0.8 : 0.35, pose: lever, load: 'floor', act: 'push', want: s.open, need: G.slide ? 0.6 : 1.0, F: drill.shove ? c.shove : c.F, kr: drill.shove ? c.k * 1.6 : c.k, hold: false });
      }
      const out = K(G.outAt[0], G.outAt[1], hip, G.inFace + PI, { lean: 0.15, post: drill.low ? 'crouch' : 'stand', gun: drill.ready ? 'ready' : 'carry', look: 'out', over: G.sill + 0.08 });
      B.push({ k: 'down', T: stepDown, pose: out, load: null, act: 'free' });
      const away = G.slide ? K(G.outAt[0], G.sd * (G.half + WAY.clear), hip, G.inFace + PI, { post: drill.low ? 'crouch' : 'stand', gun: out.gun, look: 'scan' })
        : K(G.xm - WAY.clear, G.ym * 1.6, hip, PI, { post: drill.low ? 'crouch' : 'stand', gun: out.gun, look: 'scan' });
      B.push({ k: 'clear', T: Math.hypot(away.x - out.x, away.y - out.y) / (drill.run ? 2.5 : 1.3) + 0.15, pose: away });
    }
    return B;
  }

  /* ---- his drill ----------------------------------------------------------------------------------------------------

     What a man does at a vehicle's door is what he was taught, and how well he does it is his own. Each army teaches its own
     drill for getting out of a vehicle (EST, each after the doctrine its army stands for, factions.ts):

       THE COMPACT     fives and twenties: out by his own door, weapon up, to his own sector of the ring round the vehicle
                       five metres out, down on a knee facing out, and his eyes over it: front seats the front quarters, back
                       the rear; doors left open in a fight (a shield to come back to) and shut on a quiet halt, by hand and
                       quietly at night (a slammed door carries hundreds of metres in the dark).
       ZARECHYE        out and on line: out, and into a line abreast across the vehicle's front, three metres apart, its
                       guns covering them; doors left as they are; no quiet kept.
       THE FIFTH       out and forward: out at a run to the vehicle's front quarters, low, ten metres on; doors left.
       THE WHISTLE     out and look about: out, a step or two from the door, stood up, looking for somebody to say what next;
                       doors swung open and slammed shut as they come.
       MERIDIAN        behind the doors: out, and down behind his own open door, its armour between him and the street,
                       facing out over its window; doors held open for the way back in.
       THE ESTABLISHMENT by the book: the Compact's ring at four metres.

     His own training says how much of it he does: the distance he goes (a raw man stays near the door), whether he gets
     down (a knee, or flat under fire), whether he looks about him, whether he checks a door he left on its catch, whether
     he keeps the quiet at night: each a fraction of the drill as he has it, by his training, varied man to man by his own
     id (no dice: the same man does the same). Under fire every man shoves his door open, goes low and runs. */
  const DRILLS      = {
    coalition: { name: 'fives and twenties', post: 'arc', dist: 5, low: 'knee', hold: 10, doors: 'halt', quiet: true, check: true, scan: true },
    baseline: { name: 'by the book', post: 'arc', dist: 4, low: 'knee', hold: 8, doors: 'halt', quiet: true, check: true, scan: true },
    federation: { name: 'out and on line', post: 'line', dist: 3, low: 'down', hold: 6, doors: 'leave', quiet: false, check: false, scan: false },
    legion: { name: 'out and forward', post: 'rush', dist: 10, low: 'knee', hold: 4, doors: 'leave', quiet: true, check: true, scan: true },
    militia: { name: 'out and look about', post: 'bunch', dist: 1.6, low: null, hold: 3, doors: 'slam', quiet: false, check: false, scan: false },
    meridian: { name: 'behind the doors', post: 'doors', dist: 0.7, low: 'knee', hold: 10, doors: 'cover', quiet: true, check: true, scan: true },
  };
  WAY.drills = DRILLS;
  /* a number in [0, 1) of his own, for the part of the drill he does (as senses.ts hashes its own) */
  const own = (id        , k        ) => { let h = Math.imul((id | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(k + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; return (h >>> 0) / 4294967296; };
  P.wayDrill = function (           u     , v     , dir        )      {
    const c = capsOf(this, u), fight = (u.suppression || 0) > 0.25 || !!(u.seen && u.seen.length && (u.suppression || 0) > 0.05);
    const night = this.timeOfDay === 'night';
    const fk = this.factionOf ? (this.factionOf(u.team) || {}).key : null, D = DRILLS[fk] || DRILLS.baseline;
    const tr = c.train, id = typeof u.id === 'number' ? u.id : 0;
    /* each part of the drill he does, as far as his training goes (a part he was taught well he does nearly always) */
    const does = (k        , want        ) => own(id, k) < clamp(want, 0, 1);
    return {
      name: D.name, post: D.post, dist: D.dist * (0.35 + 0.65 * tr), hold: D.hold,
      wide: does(1, 0.25 + tr), quiet: night && D.quiet && !fight && does(2, tr * 1.2), check: D.check && does(3, tr * 1.1),
      leave: false, shove: fight, low: fight || !!D.low && does(4, 0.3 + tr), down: fight && D.low === 'down' || fight && tr > 0.7,
      ready: fight || does(5, 0.2 + tr), run: fight, fwd: D.post === 'rush' || D.post === 'line', fan: D.post !== 'bunch' && D.post !== 'doors',
      scan: D.scan && does(6, tr), slam: D.doors === 'slam' || !does(7, 0.15 + tr),
      shutAfter: dir === 'out' && !fight && D.doors === 'halt' && does(8, tr), cover: D.post === 'doors',
    };
  };

  /* ---- after the door: his post ------------------------------------------------------------------------------------
     Out and clear of his door, he goes to where his drill puts him (DRILLS post: his sector of the ring, his place in the
     line, the front quarters, a step from the door, behind his door) and holds there facing out, down if he gets down,
     looking about if he looks, for the drill's time or until he sees the enemy or is given something else to do: then
     he is his section's again. */
  function postFor(sim     , u     , v     , W     )      {
    const dr = W.drill, cls = sim.vehicleClass ? sim.vehicleClass(v) : {}, hl = (v.w || cls.w || 4.6) / 2, hw = (v.d || cls.d || 2.2) / 2;
    const site = seatSite(sim, v, W.seat, W.st), sd = site.y >= 0 ? 1 : -1, front = site.x >= 0;
    let lx        , ly        , face        ;
    if (dr.post === 'arc') {
      const b = sd * (front ? 0.8 : 2.35) + (W.kind === 'deck' ? sd * 0.4 : 0);
      lx = Math.cos(b) * (hl + dr.dist); ly = Math.sin(b) * (hw + dr.dist); face = b;
    } else if (dr.post === 'line') {
      const n = cls.seats || 4, i = W.seat >= 0 ? W.seat : 0, span = 2.6;
      lx = hl + dr.dist; ly = (i - (n - 1) / 2) * span; face = 0;
    } else if (dr.post === 'rush') { lx = hl + dr.dist * 0.6; ly = sd * (hw + dr.dist * 0.5); face = sd * 0.5; }
    else if (dr.post === 'doors') {
      const L = sim.doorsOf ? sim.doorsOf(v) : null, d = L && W.di >= 0 ? L[W.di] : null;
      if (d && d.s.kind === 'hinge') { const q = VD.leafAt(d, [d.s.w * 0.55, 0.3, -0.5], d.th, [0, 0, 0]); lx = q[0]; ly = q[1]; }
      else { lx = site.x; ly = sd * (hw + 0.8); }
      face = sd * PI / 2;
    } else { lx = site.x - 0.6; ly = sd * (hw + dr.dist); face = sd * (PI / 2) + (own(u.id, 9) - 0.5) * 1.6; }
    const w = VD.hostPoint(sim, v, lx, ly, 0, {});
    return { x: clamp(w.x, 1, sim.map.w - 1), y: clamp(w.y, 1, sim.map.h - 1), face: wrap(face + hostYaw(v)), until: sim.time + dr.hold, hold: dr.hold,
      low: dr.low, down: dr.down, scan: dr.scan, name: dr.name, from: v.id };
  }
  WAY.postFor = postFor;
  function stepPost(sim     , u     )          {
    const Q = u.wayPost;
    if (!Q) return false;
    if (sim.time > Q.until || u.incapacitated || (u.seen && u.seen.length) || (u.suppression || 0) > 0.55) { u.wayPost = null; return false; }
    const d = Math.hypot(Q.x - u.x, Q.y - u.y);
    if (d > 0.6) {
      if (!u.path.length || sim.time >= (u.embarkRouteAt || 0)) { u.embarkRouteAt = sim.time + 1.5; const p = sim.pathTo ? sim.pathTo(u, Q) : []; u.path = p.length ? p : [{ x: Q.x, y: Q.y }]; }
      u.pace = Q.down ? 'run' : 'walk'; u.posture = Q.low ? 'crouch' : 'stand';
      u.intent = 'Debussing: ' + Q.name;
      return true;
    }
    u.path = [];
    u.posture = Q.down ? 'prone' : Q.low ? 'crouch' : 'stand';
    /* facing out over his sector; a man who looks about him sweeps it */
    const sweep = Q.scan ? 0.6 * DM.sin(sim.time * 0.9 + (u.id % 7)) : 0;
    u._turnTo = wrap(Q.face + sweep); u._turnUntil = sim.time + 0.4;
    u.intent = 'Covering his sector: ' + Q.name;
    return true;
  }
  WAY.stepPost = stepPost;

  /* ---- doors heard -------------------------------------------------------------------------------------------------
     A door's strike carries as any sound does: its level at a metre from the energy it came with (impact-audio.ts's law for
     the leaf's material: 10 dB a decade of energy under the material's figure at 1.7 kJ), heard out to where it falls to
     a man listening (sound-level.ts: the battle's one law, L(r) = L1 - 20 log r - 0.005 r - housing - 3, against the place's
     own background, lower at night and in open country), not by the 20 dB margin that law gives a sound to stand out
     clearly to the town and the infected (its knob), but by the few that an alert man needs for a sharp sound (EST 6 dB).
     A man of the other side within that reach may place it as he places footsteps (senses.ts hearMovement): likelier the
     louder it is to him, and placed with an error that grows with the distance. A slammed Mule door at 27 J is 98 dB at a
     metre and carries some 250 m on a quiet night; eased to with a click it is a latch's 72, a couple of dozen metres. */
  const MATL      = { car: 116, cab: 116, metal: 116, armor: 126, steel: 120 };
  P.wayDoorNoise = function (           e     , v     )       {
    if (!WAY.on || !e || !(e.E > 0.4 || e.kind === 'latch' || e.kind === 'click')) return;
    const L1 = e.kind === 'latch' || e.kind === 'click' ? 72 : (MATL[e.mat] || 116) + 10 * Math.log10(Math.max(1e-3, e.E) / 1700);
    const bg = this.soundBackground ? this.soundBackground(e.x, e.y) : (this.timeOfDay === 'night' ? 40 : 55);
    const reach = this.soundReach ? this.soundReach(L1, null, bg + WAY.listen) : 20 * Math.pow(10, (L1 - 64) / 20);
    const N = this._doorNoise || (this._doorNoise = []);
    N.push({ x: e.x, y: e.y, t: this.time, reach: Math.min(1500, reach), team: v ? v.team : -1, id: (N.length ? N[N.length - 1].id + 1 : 1), L1 });
    while (N.length && this.time - N[0].t > 1) N.shift();
  };
  const baseHear = P.hearMovement;
  if (baseHear) P.hearMovement = function (           u     ) {
    baseHear.call(this, u);
    const N = this._doorNoise;
    if (!N || !N.length || !u.alive || u.vehicle || u.zombie) return;
    const now = this.time;
    if (u.memory && u.memory.source === 'sight' && now - u.memory.time < 4) return;
    for (const n of N) {
      if (n.team === u.team || now - n.t > 0.8) continue;
      const d = Math.max(0.5, Math.hypot(n.x - u.x, n.y - u.y)), carry = this.soundCarry ? this.soundCarry(u) / (1 + (this.battleNoise ? this.battleNoise() : 0) * 0.35) : 1;
      /* (Muffs 7.267) and what is in or over his ears (ear-defence.ts) */
      const reach = n.reach * carry * (u.deafUntil && now < u.deafUntil ? 0.15 : 1) * (this.hearQuiet ? this.hearQuiet(u, 1000) : 1);
      if (d > reach) continue;
      const level = (reach / d) * (reach / d), p = 0.55 * (1 - 1 / Math.sqrt(Math.min(level, 9)));
      if (own(u.id * 31 + n.id, Math.floor(now * 2)) >= p) continue;
      const err = 1.5 + d * 0.22, a = own(u.id, n.id) * 2 * PI, r = own(n.id, u.id) * err;
      u.memory = { x: clamp(n.x + DM.cos(a) * r, 1, this.map.w - 1), y: clamp(n.y + DM.sin(a) * r, 1, this.map.h - 1), time: now, id: null, source: 'sound', heard: 'a vehicle door' };
      u._stim = { x: u.memory.x, y: u.memory.y, t: now, kind: 'door' };
      WAY.stats.heard = (WAY.stats.heard || 0) + 1;
      break;
    }
  };

  /* ---- starting a way ------------------------------------------------------------------------------------------------ */

  function hostOf(sim     , id     )      {
    if (id == null) return null;
    for (const v of sim.vehicles || []) if (v.id === id) return v;
    for (const h of sim.rotors || []) if (h.id === id) return h;
    return null;
  }
  WAY.hostOf = hostOf;
  /* His way into (dir 'in') or out of (dir 'out') v, by door index di (or -1: a deck's edge or a hull with no leaf), for
     passenger seat `seat` (or crewman's station st). Returns the way, or null if there is none to take (the old way then). */
  P.wayStart = function (           u     , v     , dir        , di        , seat        , st               )      {
    if (!WAY.on || !u || !v) return null;
    const L = this.doorsOf ? this.doorsOf(v) : null, d = L && di >= 0 ? L[di] : null;
    /* (Room aboard) his seat with his pack on (site) and, where the seat has him put it somewhere (its stow), with it off
       (site2): a man with a pack takes it off once sat and puts it on again before he gets up */
    const PKo = S.packOf ? S.packOf(u) : null, siteU = seatSite(this, v, seat, st, u, 'off'), stows = !!(PKo && siteU.stow);
    const site = stows ? seatSite(this, v, seat, st, u, 'on') : seatSite(this, v, seat, st, u), site2 = stows ? siteU : null;
    const c = capsOf(this, u), drill = this.wayDrill(u, v, dir);
    const cls = this.vehicleClass ? this.vehicleClass(v) : {};
    let kind        , beats       ;
    /* (No clipping 7.155: a side door's, one with a span along the hull's side; a van's back doors have none, and its side
       door's way had walked men in at its back round its flank) */
    if (d && d.s.kind === 'hinge' && d.s.way.along) { kind = 'hinge'; beats = planHinge(this, u, v, d, dir, c, site, drill, site2); }
    else if (d && d.s.kind === 'drop' && d.s.ram) { kind = 'ramp'; beats = planRamp(this, u, v, d, dir, c, site, drill, site2); }
    else if (d && bayDoor(d)) { kind = 'bay'; beats = planBay(this, u, v, d, dir, c, site, drill, site2); }
    else if (!d && cls.seatAt && cls.seatAt[seat] && Math.abs(Math.abs(site.face) - PI / 2) < 0.2 && site.feet < site.z - 0.3) { kind = 'deck'; beats = planDeck(this, u, v, dir, c, site, drill); }
    else return null;
    /* a drilled man runs one beat into the next */
    const flow = WAY.flow * clamp(c.skill, 0, 1);
    for (let i = 0; i + 1 < beats.length; i++) { const a = beats[i], b = beats[i + 1]; if (!a.act || a.act === 'free' || a.act === 'out') a.T = Math.max(0.08, a.T - flow * Math.min(a.T, b.T)); }
    const W = u.board = {
      vid: v.id, dir, kind, di, seat, st, beats, i: 0, t0: this.time, T0: this.time, from: null       ,
      mass: c.mass, side: d ? d.s.side : 0, drill, ended: false, tries: 0, held: false,
    };
    /* where he starts: as he stands (in), or his seat (out) */
    /* (Room aboard: out from his seat as he sits in it, back against it with his pack off where it is) */
    const S0 = dir === 'out' && site2 && u.packOff ? site2 : site;
    W.from = dir === 'in' ? { ...toHost(this, v, u.x, u.y), z: c.leg + 0.02, yaw: wrap((u.facing ?? u.angle ?? 0) - hostYaw(v)), post: 'stand' } : { ...beats[0].pose, x: S0.x, y: S0.y, z: S0.z, yaw: site.face, post: 'sit',
      lean: S0 === site2 ? 0.05 - (site2.recline || 0) : beats[0].pose.lean, rh: S0 === site2 && site2.stow === 'lap' ? 'pack' : beats[0].pose.rh, lh: S0 === site2 && site2.stow === 'lap' ? 'pack' : beats[0].pose.lh };
    WAY.stats[dir === 'in' ? 'ins' : 'outs']++;
    WAY.stats.byKind[kind] = (WAY.stats.byKind[kind] || 0) + 1;
    u.path = []; u.goal = null; u._vx = 0; u._vy = 0;
    u.intent = dir === 'in' ? 'Getting in' : 'Getting out';
    (this._wayMen || (this._wayMen = new Set())).add(u);
    return W;
  };
  function hostYaw(v     )         { return v.angle || 0; }
  /* a battle point into the host's axes (level: its heading and place) */
  function toHost(sim     , v     , x        , y        )      {
    const a = hostYaw(v), c = DM.cos(a), s = DM.sin(a), dx = x - v.x, dy = y - v.y;
    return { x: dx * c + dy * s, y: -dx * s + dy * c };
  }

  /* ---- stepping a way ------------------------------------------------------------------------------------------------- */

  const minJerk = (t        ) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * t * (10 - 15 * t + 6 * t * t);
  WAY.minJerk = minJerk;
  /* Where he is along his way at time t: his pelvis, yaw and posture (between the beat's start and its keyframe, on the
     minimum-jerk curve every reach and step of a body follows: s = 10 t^3 - 15 t^4 + 6 t^5, at rest at both ends), in the
     host's axes. */
  P.wayAt = function (           W     , t        , out      )      {
    const o = out || {};
    const i = Math.min(W.i, W.beats.length - 1), B = W.beats[i], A = i > 0 ? W.beats[i - 1].pose : W.from;
    const t0 = B.t0 != null ? B.t0 : t, s = minJerk(B.T > 0 ? (t - t0) / B.T : 1);
    o.x = A.x + (B.pose.x - A.x) * s; o.y = A.y + (B.pose.y - A.y) * s; o.z = A.z + (B.pose.z - A.z) * s;
    o.yaw = A.yaw + wrap(B.pose.yaw - A.yaw) * s; o.s = s; o.i = i; o.A = A; o.B = B.pose; o.k = B.k;
    return o;
  };
  const AT      = {};
  function act(sim     , u     , v     , W     , B     , phase        )       {
    const L = sim.doorsOf ? sim.doorsOf(v) : null, d = L && W.di >= 0 ? L[W.di] : null;
    if (phase === 'start') {
      if (B.act === 'pull' || B.act === 'push') { if (d) { if (d.latch !== 'free') sim.doorUnlatch(v, d, u); sim.doorHand(v, d, u, B.want, B.F, B.kr); } }
      else if (B.act === 'shut' && d) { sim.doorHand(v, d, u, B.quiet ? -0.06 : -0.3, B.F, B.kr); W.shutAt = sim.time; }
      /* (Room aboard: down unless it is down already, rising too: told out while it still came up after they got in, a
         ramp past half way kept rising and they walked out into it) */
      else if ((B.act === 'ramp' || B.act === 'rampOut') && d && d.s.ram) { if (d.ram !== 1 && !(d.rest && d.ram !== -1)) sim.doorRam(v, d, true); }
      return;
    }
    /* the end of a beat */
    if (B.act === 'unlatch' && d) sim.doorUnlatch(v, d, u);
    else if ((B.act === 'pull' || B.act === 'push') && d) sim.doorLet(v, d, u);
    else if (B.act === 'shut' && d) {
      sim.doorLet(v, d, u);
      if (d.latch === 'ajar') {
        WAY.stats.ajar++;
        /* a drilled man hears it and shuts it again, once, harder; another leaves it on its catch */
        if (B.check && !W.reshut) { W.reshut = true; WAY.stats.reshut++; W.beats.splice(W.i + 1, 0, { k: 'reshut', T: latchT() + 0.1, pose: B.pose, load: B.load, act: 'unlatch' },
          { k: 'shut', T: 0.3, pose: B.pose, load: B.load, act: 'shut', quiet: false, F: B.F * 1.3, kr: B.kr * 1.2, check: false }); }
      }
    }
    else if (B.act === 'aboard') finishIn(sim, u, v, W);
    else if (B.act === 'free') W.free = true;
    /* (Room aboard) his pack off where his seat has him put it, or on his back again */
    else if (B.act === 'packOff') u.packOff = { where: B.stow, vid: v.id };
    else if (B.act === 'packOn') u.packOff = null;
  }
  /* A beat that waits for its door: a pull or a push until the door stands open enough for him (or he gives it up), a
     shut until the latch has caught or the door has stopped, a ramp until it is down. */
  function waiting(sim     , u     , v     , W     , B     )          {
    const L = sim.doorsOf ? sim.doorsOf(v) : null, d = L && W.di >= 0 ? L[W.di] : null;
    const el = sim.time - B.t0;
    if (!d) return false;
    if (B.act === 'pull' || B.act === 'push') {
      /* held all the way (quiet): till it is at its stop and still */
      if (B.hold) { if (d.th >= B.want - 0.06 && Math.abs(d.w) < 0.3) return false; if (el > WAY.stuck + 2) { WAY.stats.gaveUp++; W.gaveUp = true; return false; } return true; }
      if (d.th >= B.need) return false;
      /* his hand runs out of reach as the handle swings away: he lets go and it swings on (a pull, not a push) */
      if (el > WAY.stuck) { WAY.stats.gaveUp++; W.gaveUp = true; return false; }
      return true;
    }
    if (B.act === 'shut') return d.latch === 'free' && el < 2.5 && !(Math.abs(d.w) < VD.still && el > 0.6 && d.th > 0.05 && d.th === d.th0);
    /* (Room aboard) a ramp down on the ground (its ram done, its edge lying on the ground), not half down: the men had walked
       up it while it still came down through them */
    if (B.act === 'ramp' || B.act === 'rampOut') return (d.ram === 1 || !d.rest && d.th < d.s.open * 0.9) && el < 10;
    return false;
  }
  function stepWay(sim     , u     , dt        )       {
    const W = u.board, v = hostOf(sim, W.vid);
    if (!v || v.editorRemoved || !u.alive || u.dead || u.incapacitated) { abort(sim, u, W, u.incapacitated || u.dead ? 'hit in the door' : 'gone'); return; }
    let guard = 0;
    while (W.i < W.beats.length && guard++ < 8) {
      const B = W.beats[W.i];
      if (B.t0 == null) { B.t0 = sim.time; WAY.stats.beats++; act(sim, u, v, W, B, 'start'); }
      if (sim.time - B.t0 < B.T - 1e-9 || waiting(sim, u, v, W, B)) break;
      act(sim, u, v, W, B, 'end');
      if (W.ended) return;
      if (W.gaveUp && W.dir === 'in') { abort(sim, u, W, 'the door would not open'); return; }
      W.i++;
      if (W.i < W.beats.length) W.beats[W.i].t0 = null;
    }
    if (W.i >= W.beats.length) { finishOut(sim, u, v, W); return; }
    /* a hull at rest sleeps (chassis.ts): his weight coming onto it or off it wakes it, so it settles under him */
    const Bn = W.beats[W.i];
    if (v._ch && (Bn.load || W.i > 0 && W.beats[W.i - 1].load)) { v._ch.asleep = false; v._ch.still = 0; }
    /* where he is: his pelvis's ground point, the way he faces, crouched while he folds through */
    const p = sim.wayAt(W, sim.time, AT), w = VD.hostPoint(sim, v, p.x, p.y, 0, {});
    u.x = w.x; u.y = w.y; u._lx = u.x; u._ly = u.y; u._vx = 0; u._vy = 0;
    const yaw = wrap(p.yaw + hostYaw(v));
    u.facing = yaw; u.angle = yaw; u._turnTo = yaw; u._turnUntil = sim.time + 0.3;
    const post = (p.s < 0.5 ? p.A.post : p.B.post);
    u.posture = post === 'sit' || post === 'crouch' ? 'crouch' : 'stand';
    if (sim.markPlaced) sim.markPlaced(u);
    if (sim.effortStep) { u._locoPower = W.dir === 'in' ? 300 : 150; sim.effortStep(u, dt, true); }
  }
  /* In: his seat taken (embark.ts takeSeat, the seat he came for), and the way ends. */
  function finishIn(sim     , u     , v     , W     )       {
    W.ended = true;
    if (sim._wayMen) sim._wayMen.delete(u);
    u.board = null;
    if (W.st) { u.intent = 'Aboard'; return; }
    const ok = sim.takeSeat ? sim.takeSeat(v, u, W.seat) : false;
    if (!ok) { u.intent = 'No seat left: staying on foot'; u.mountTarget = null; return; }
    /* (7.322.1) his section was ordered out while he climbed in (boarding.ts dismountOccupants): in his seat, he turns
       round and gets out by the door like the rest, one at a time behind them */
    if (W.outAgain && sim.dismountOccupants) { sim.dismountOccupants(v, W.outAgain); return; }
    rampUpIfDone(sim, v);
    if (sim.log) sim.log('EMBUS', (u.person && u.person.name || 'A rifleman') + ' aboard the ' + ((sim.vehicleClass ? sim.vehicleClass(v) : {}).name || 'vehicle') + '.');
  }
  /* A ramp comes up when nobody is still coming to it or on it (the crew's switch: the last man in, the ram runs). */
  function rampUpIfDone(sim     , v     )       {
    const L = sim.doorsOf ? sim.doorsOf(v) : null;
    if (!L) return;
    for (const d of L) {
      if (!d.s.ram || d.th <= 0 || d.ram === -1) continue;
      if (sim.wayBusy && sim.wayBusy(v)) return;
      for (const x of sim.units) if (x.alive && x.mountTarget === v.id && !x.board) return;
      if (v.egress && v.egress.queue && v.egress.queue.length) return;
      sim.doorRam(v, d, false);
    }
  }
  WAY.rampUpIfDone = rampUpIfDone;
  /* Out: clear of the door, his own man again (his drill's after-steps are his thinking's from here). */
  function finishOut(sim     , u     , v     , W     )       {
    W.ended = true;
    if (sim._wayMen) sim._wayMen.delete(u);
    u.board = null;
    u.reactionUntil = Math.min(u.reactionUntil || 0, sim.time);
    if (u.intent === 'Getting out') u.intent = 'Out of the vehicle';
    /* to his post by his drill (postFor), unless he is down or the vehicle is gone */
    if (v && u.alive && !u.incapacitated && W.drill && W.drill.post) u.wayPost = postFor(sim, u, v, W);
    if (v && !(v.egress && v.egress.queue && v.egress.queue.length)) rampUpIfDone(sim, v);
  }
  function abort(sim     , u     , W     , why        )       {
    WAY.stats.aborted++;
    W.ended = true;
    if (sim._wayMen) sim._wayMen.delete(u);
    u.board = null;
    const v = hostOf(sim, W.vid), L = v && sim.doorsOf ? sim.doorsOf(v) : null, d = L && W.di >= 0 ? L[W.di] : null;
    if (d && d.hand && d.hand.id === u.id) sim.doorLet(v, d, u);
    if (W.dir === 'in' && u.alive) { u.mountTarget = null; u.embusUntil = null; u.intent = 'Could not get in: ' + why; }
  }
  P.wayAbort = function (           u     , why        ) { if (u && u.board) abort(this, u, u.board, why || 'stopped'); };

  /* ---- the way to the door (embark.ts asks, for a man told to get in) ------------------------------------------------

     His seat is chosen once, when he comes: of the seats nobody has and nobody coming has claimed, the one whose door is
     nearest him (a section at a Mule's back splits to its two rear doors and its deck). He goes to stand where he opens
     that door, waits beside it while another man is in it, and starts his way in when it is his. */
  function seatTaken(sim     , v     , seat        , by     )          {
    for (const o of v.occupants || []) if (!o.dismounted && o.seat === seat) return true;
    const R = v._seatRes;
    if (R) { const id = R[seat]; if (id != null && id !== by.id) { const w = sim.unitById ? sim.unitById(id) : null; if (w && w.alive && !w.dead && (w.mountTarget === v.id || w.board && w.board.vid === v.id)) return true; } }
    return false;
  }
  /* the door's busy: a man in his way through it who has not got clear of it (out: his 'free' beat; in: not yet sat) */
  function doorBusy(sim     , v     , di        , kind        , by     )          {
    const M = sim._wayMen;
    if (!M || !M.size) return false;
    for (const w of M) {
      if (w === by) continue;
      const W = w.board;
      if (!W || W.vid !== v.id || W.di !== di || W.kind !== kind) continue;
      /* a ramp: nobody up it while men come down it; two files, a man in each file at a time a moment apart */
      if (kind === 'ramp') { if (W.dir !== (by.board ? by.board.dir : 'in')) return true; const mySide = by._wayPick ? (by._wayPick.seat % 2) : -1; if (mySide >= 0 && W.seat % 2 === mySide && sim.time - W.T0 < 1.1) return true; continue; }
      if (kind === 'deck') continue;
      const k = W.beats[Math.min(W.i, W.beats.length - 1)].k;
      /* (No clipping 7.155: and while he goes round its open leaf to stand before it, and sits down through it: the next man
         had come up behind him and stepped in through him) */
      /* (Room aboard) a load space's door: one man in its opening at a time; once he is in along the floor the next comes */
      if (kind === 'bay') { if (W.dir === 'out' ? (k === 'toDoor' || k === 'lever' || k === 'push' || k === 'down') : (k === 'reach' || k === 'latch' || k === 'open' || k === 'before' || k === 'step' || k === 'reachDoor' || k === 'shut')) return true; continue; }
      if (W.dir === 'out' ? !W.free : (k === 'reach' || k === 'latch' || k === 'open' || k === 'before' || k === 'step' || k === 'sit')) return true;
    }
    return false;
  }
  WAY.doorBusy = doorBusy;
  P.wayBusy = function (           v     )          {
    const M = this._wayMen;
    if (!M || !M.size) return false;
    for (const w of M) if (w.board && w.board.vid === v.id) return true;
    return false;
  };
  /* A man's seat and door for getting in, chosen once: {seat, di, kind}; null if this vehicle has none of the battle's ways
     (a hull with hatches, a lorry's benches: the old door point). */
  function planFor(sim     , u     , v     )      {
    const P0 = u._wayPick;
    if (P0 && P0.vid === v.id && !seatTaken(sim, v, P0.seat, u)) return P0;
    const cls = sim.vehicleClass ? sim.vehicleClass(v) : {}, n = cls.seats || 0, L = sim.doorsOf ? sim.doorsOf(v) : null;
    if (!n || (!L && !cls.seatAt)) return null;
    let best      = null, bd = Infinity;
    for (let seat = 0; seat < n; seat++) {
      if (seatTaken(sim, v, seat, u)) continue;
      /* (Room aboard) a seat with room for him beside the men on its bench (aboard.ts seatFits) */
      if (sim.seatFits && !sim.seatFits(v, seat, u)) continue;
      const di = doorOf(sim, v, seat, null);
      const site = seatSite(sim, v, seat, null);
      const d = di >= 0 ? L[di] : null;
      const kind = d ? doorKind(d) :
        cls.seatAt && cls.seatAt[seat] && Math.abs(Math.abs(site.face) - PI / 2) < 0.2 && site.feet < site.z - 0.3 ? 'deck' : null;
      if (!kind) continue;
      const at = approach(sim, u, v, d, kind, site);
      const dd = Math.hypot(at.x - u.x, at.y - u.y);
      if (dd < bd) { bd = dd; best = { vid: v.id, seat, di, kind }; }
    }
    if (best) { u._wayPick = best; (v._seatRes || (v._seatRes = {}))[best.seat] = u.id; }
    return best;
  }
  /* where he stands to begin his way in, in the battle's frame */
  function approach(sim     , u     , v     , d     , kind        , site     )      {
    let hx        , hy        ;
    if (kind === 'hinge') { const c = capsOf(sim, u), G = hingeGeom(sim, v, d, c, site); hx = G.ax; hy = G.ay; }
    else if (kind === 'ramp') { hx = d.s.p[0] - Math.sqrt(Math.max(0.05, d.s.w * d.s.w - d.s.p[2] * d.s.p[2])) - 1.0; hy = (site.y >= 0 ? 1 : -1) * 0.3; }
    else if (kind === 'bay') { const G = bayGeom(d), open = d.th >= (G.slide ? 0.6 : 1.0) && d.latch === 'free'; hx = open ? G.outAt[0] : G.doorAt[0]; hy = open ? G.outAt[1] : G.doorAt[1]; }
    else { const cls = sim.vehicleClass ? sim.vehicleClass(v) : {}, half = (v.d || cls.d || 2.2) / 2, sd = site.face > 0 ? 1 : -1; hx = site.x; hy = sd * (half + 0.45); }
    const w = VD.hostPoint(sim, v, hx, hy, 0, {});
    return { x: w.x, y: w.y };
  }
  /* Called each think for a man told to get in (embark.ts embarkThink): true while this file has him, null to leave him
     to the old way (a vehicle without the battle's doors). */
  /* (No clipping 7.155) in by a door, the man for the seat farthest from it goes first (the middle of a back seat before the
     seat by the door): the man for the near seat waits for him while he is on his way to it. The near man had gone in first
     and the middle man climbed in through him. */
  /* (Room aboard) how far in from a door a seat is: across the hull from a side door's hinge line (a car's back seat), or from
     the middle of a load space's opening (a van's benches, deepest first) */
  function farIn(sim     , v     , d     , seat        )         {
    const st = seatSite(sim, v, seat, null);
    if (bayDoor(d)) { const G = bayGeom(d); return Math.hypot(st.x - G.xm, st.y - G.ym); }
    return Math.abs(st.y - d.s.p[1]);
  }
  function innerIn(sim     , u     , v     , pk     )          {
    const L = sim.doorsOf ? sim.doorsOf(v) : null, d = L && pk.di >= 0 ? L[pk.di] : null;
    if (!d || pk.seat == null || pk.seat < 0) return false;
    const me = farIn(sim, v, d, pk.seat);
    for (const w of sim.units || []) {
      if (w === u || !w.alive || w.dead) continue;
      /* (Room aboard) and while that man is on his way in by it, till he is sat: the near man went in as soon as the deep one
         stepped in, sat by the door, and his boots lay across the floor the deep one had still to walk (a van's, 7 cm into
         his shin) */
      const onWay = !!w.board && w.board.vid === v.id && w.board.dir === 'in';
      if (!onWay && (w.board || w.mountTarget !== v.id)) continue;
      const q = onWay ? { di: w.board.di, seat: w.board.seat } : w._wayPick;
      if (!q || q.di !== pk.di || q.seat == null || q.seat < 0 || q.seat === pk.seat) continue;
      if (farIn(sim, v, d, q.seat) > me + 0.1) return true;
    }
    return false;
  }
  P.wayApproach = function (           u     , v     )      {
    if (!WAY.on) return null;
    if (u.board) return true;
    if (v.lift && v.lift.phase === 'pickup') return null;
    const pk = planFor(this, u, v);
    if (!pk) return null;
    const L = this.doorsOf ? this.doorsOf(v) : null, d = pk.di >= 0 && L ? L[pk.di] : null;
    const site = seatSite(this, v, pk.seat, null), at = approach(this, u, v, d, pk.kind, site);
    const gap = Math.hypot(at.x - u.x, at.y - u.y);
    if (gap > 0.45) {
      /* to his door: re-routed now and then, as embark.ts does */
      if (!u.path.length || this.time >= (u.embarkRouteAt || 0)) {
        u.embarkRouteAt = this.time + 1.2;
        const p = this.pathTo ? this.pathTo(u, at) : [];
        u.path = p.length ? p : [{ x: at.x, y: at.y }];
      }
      u.posture = (u.suppression || 0) > 0.35 ? 'crouch' : 'stand';
      u.pace = (u.suppression || 0) > 0.35 ? 'walk' : 'run';
      u.intent = 'Moving to embus';
      return true;
    }
    if (doorBusy(this, v, pk.di, pk.kind, u) || (pk.kind === 'hinge' || pk.kind === 'bay') && innerIn(this, u, v, pk)) { u.path = []; u.intent = 'Waiting his turn to get in'; return true; }
    const W = this.wayStart(u, v, 'in', pk.di, pk.seat, null);
    if (!W) return null;
    u._wayPick = null;
    return true;
  };
  /* (Word of command 7.380) A man nobody thinks for (the one in the player's hands) at a vehicle, asking to get in: the
     seat and door the battle would give him (planFor), and his way in through it begun from where he stands when he is
     at it. The player walks him there, so a hand's reach (WAY_HAND) from the mark wayApproach walks a man to is near
     enough: his first beat takes him the rest of the way. Returns {way, seat, di}, or {far, at} with where to stand, or
     {busy}; null where this vehicle has no way in (the door and its seconds then, embark.ts boardByHand). */
  const WAY_HAND = { reach: 1.4 };
  P.wayInByHand = function (           u     , v     )      {
    if (!WAY.on || !u || !v) return null;
    if (u.board) return { way: u.board, seat: u.board.seat, di: u.board.di };
    const pk = planFor(this, u, v);
    if (!pk) return null;
    const L = this.doorsOf ? this.doorsOf(v) : null, d = pk.di >= 0 && L ? L[pk.di] : null;
    const site = seatSite(this, v, pk.seat, null), at = approach(this, u, v, d, pk.kind, site);
    const gap = Math.hypot(at.x - u.x, at.y - u.y);
    if (gap > WAY_HAND.reach) return { far: gap, at };
    if (doorBusy(this, v, pk.di, pk.kind, u)) return { busy: true, at };
    const W = this.wayStart(u, v, 'in', pk.di, pk.seat, null);
    if (!W) return null;
    u._wayPick = null;
    return { way: W, seat: pk.seat, di: pk.di };
  };
  /* A man out of his seat by his way (boarding.ts asks, for each in its queue): the door for his seat or station, if it is
     free for him; returns the door index (or -1 for a deck's edge), or null for the old way, or false if he must wait. */
  P.wayOutDoor = function (           v     , seat        , st               )      {
    if (!WAY.on) return null;
    const L = this.doorsOf ? this.doorsOf(v) : null, cls = this.vehicleClass ? this.vehicleClass(v) : {};
    const di = L ? doorOf(this, v, seat, st) : -1, d = di >= 0 ? L [di] : null;
    let kind                = null;
    if (d) kind = doorKind(d);
    else if (!st && cls.seatAt && cls.seatAt[seat]) { const site = seatSite(this, v, seat, null); if (Math.abs(Math.abs(site.face) - PI / 2) < 0.2 && site.feet < site.z - 0.3) kind = 'deck'; }
    if (!kind) return null;
    if (doorBusy(this, v, di, kind, { board: { dir: 'out' }, _wayPick: { seat } })) return false;
    if ((kind === 'hinge' || kind === 'bay') && !st && nearerOut(this, v, di, seat)) return false;
    return di;
  };
  /* (No clipping 7.155) out by a door, the man sat nearest it goes first: a man in the middle of a back seat waits for the man
     by its door when he is getting out too (he had climbed out through him) */
  function nearerOut(sim     , v     , di        , seat        )          {
    const Q = v.egress && v.egress.queue, L = sim.doorsOf ? sim.doorsOf(v) : null, d = L && di >= 0 ? L[di] : null;
    if (!Q || !d || seat < 0) return false;
    const me = farIn(sim, v, d, seat);
    for (const x of Q) {
      if (x.seat == null || x.seat === seat || x.casualty || (x.crew && !x.crew.passenger)) continue;
      if (doorOf(sim, v, x.seat, null) !== di) continue;
      if (farIn(sim, v, d, x.seat) < me - 0.1) return true;
    }
    return false;
  }

  /* ---- what the battle asks of a man in a way ---------------------------------------------------------------------- */

  /* he is moved by his way, not his legs */
  const baseMove = P.moveMan;
  if (baseMove) P.moveMan = function (           u     , dt        ) {
    if (u && u.board && WAY.on) { stepWay(this, u, dt); return; }
    return baseMove.call(this, u, dt);
  };
  /* nor does he think about anything else while he is in the door */
  const baseThink = P.thinkUnit;
  P.thinkUnit = function (           u     ) {
    if (u && u.board && WAY.on && u.alive) return;
    /* out of the vehicle, to his drill's post and held there a while (stepPost) */
    if (u && u.wayPost && WAY.on && u.alive && stepPost(this, u)) return;
    return baseThink.call(this, u);
  };
  /* and no shot while his hands are on the door, the sill or the seat */
  const baseShoot = P.shoot;
  if (baseShoot) P.shoot = function (           u     , ...rest       ) {
    if (u && u.board && WAY.on) return false;
    return baseShoot.call(this, u, ...rest);
  };

  /* ---- the hull takes his weight ------------------------------------------------------------------------------------
     A man stepping up onto a sill puts his weight on the hull there; sat, on his seat; the passengers aboard sit on it.
     Each is a force at that point of the hull's body, his weight (his own and his kit's, locomotion.ts locoMass), so a
     light hull sinks on its springs and rolls a little as a man climbs into its side, and rides lower loaded. The chassis
     had carried its passengers as nothing. */
  const CH = S.chassisModel;
  const LD = [0, 0, 0];
  if (CH && CH.force) CH.force('doorway.men', function (sim     , b     , v     , h        )       {
    if (!WAY.on || !CH.api) return;
    /* men in a way on this hull */
    const M = sim._wayMen;
    if (M && M.size) for (const u of M) {
      const W = u.board;
      if (!W || W.vid !== v.id) continue;
      const B = W.beats[Math.min(W.i, W.beats.length - 1)];
      if (!B || !B.load) continue;
      const p = sim.wayAt(W, sim.time, AT), on = B.load === 'sill' ? 0.6 : 1;
      const w = CH.api.pointOf(b, p.x, p.y, Math.max(0, p.z - 0.3));
      CH.api.addAt(b, w.x, w.y, w.z, 0, 0, -W.mass * CH.g * on);
    }
    /* and the passengers aboard are in its mass (CH.aboardKg, counted when the body is made): as they come and go, so does
       their weight */
    const kg = aboardKg(sim, v);
    if (b._menKg === undefined) b._menKg = kg;
    else if (kg !== b._menKg) { b.m += kg - b._menKg; b._menKg = kg; b.asleep = false; b.still = 0; }
  });
  /* the weight of the passengers aboard a hull, their kit with them (each seat's soldier, locomotion.ts locoMass) */
  function aboardKg(sim     , v     )         {
    let M = 0;
    const O = v.occupants;
    if (O) for (let i = 0; i < O.length; i++) { const o = O[i]; if (!o.dismounted && o.passenger) M += o._kg || 104; }
    return M;
  }
  if (CH) CH.aboardKg = aboardKg;

  /* ---- a helicopter's doors and its men (rotors.ts) ----------------------------------------------------------------
     Its cabin doors run on their rails (doors.ts slide): its crew chief runs them back when it is on the ground for men
     to come and go, and shut once it is on its way at height; a man climbs up onto its floor or down off it in the time his
     body takes (the step up and down as at a vehicle's sill, his hand on the grab handle), not a band of seconds. */
  const ROTOR_OPEN      = { LANDED: 1, UNLOADING: 1, BOARDING: 1, WAITING: 1, PARKED: 1 };
  P.wayRotorDoors = function (           dt        )       {
    for (const h of this.rotors || []) {
      if (!h || h.state === 'GONE' || h.state === 'DOWN') continue;
      const L = this.doorsOf ? this.doorsOf(h) : null;
      if (!L) continue;
      /* run back on the approach and the hover (as a crew chief opens his doors on short final), on the ground; shut once on
         its way again above 15 m */
      const low = (h.h || 0) < 15, open = !!ROTOR_OPEN[h.state] || h.state === 'APPROACH' || h.state === 'HOVER' || low && (h.state === 'LIFTING' || h.state === 'ENROUTE') && d0open(L);
      for (const d of L) {
        if (d.s.kind !== 'slide') continue;
        if (open && d.th < d.s.open - 0.05 && !(d.hand && d.hand.want > 0)) { if (d.latch !== 'free') this.doorUnlatch(h, d, null); this.doorHand(h, d, null, d.s.open + 0.05, 160, 4); }
        else if (open && d.hand && d.th >= d.s.open - 0.02) this.doorLet(h, d, null);
        else if (!open && (d.th > 0.01 || d.latch !== 'shut') && !(d.hand && d.hand.want < 0)) this.doorHand(h, d, null, -0.04, 160, 4);
        else if (!open && d.hand && d.latch === 'shut') this.doorLet(h, d, null);
      }
    }
  };
  function d0open(L       )          { for (const d of L) if (d.th > 0.3) return true; return false; }
  /* is the door a man would use at this door's key open for him */
  P.wayRotorDoorOpen = function (           h     , key        )          {
    const L = this.doorsOf ? this.doorsOf(h) : null;
    if (!L || !WAY.on) return true;
    for (const d of L) if (d.s.rotor === key) return d.th >= d.s.open * 0.55;
    return true;
  };
  /* the time a man takes up onto an aircraft's floor (dir 'in', his hand to the grab first) or down off it ('out') */
  /* (from his lasting figures only: his leg, strength, fitness, load, schooling and wounds, by traverse.ts's own factor less
     its tiredness, so the cabin's drawing can read the order out ahead and find the battle's to the step) */
  P.wayClimbTime = function (           u     , h     , dir        )         {
    const RT = S.rotorModel || {}, C = RT.cabins && h ? RT.cabins[h.kind] : null, fl = C ? C.floor : 0.6, TV = S.traverseModel || {};
    const b = this.bodyOf ? this.bodyOf(u) : null, M = b && b.mass ? b.mass : 80, s = b && b.strength ? b.strength.index : 1, f = b && b.fitness ? b.fitness.index : 1;
    const leg = b && b.seg && b.seg.hipH ? b.seg.hipH : 0.93, load = this.locoLoad ? this.locoLoad(u) : 24, legs = u.vitals ? u.vitals.legs || 0 : 0;
    const mult = (1 + (TV.load || 0.02) * load * 80 / M) * Math.sqrt(1 / Math.max(0.2, s)) * Math.pow(1 / Math.max(0.2, f), 0.3) * (u.civilian ? (TV.untrained || 1.25) : 1) * (u.hp < 40 || legs > 0.5 ? (TV.hurt || 1.6) : 1);
    return dir === 'in' ? 0.45 + (WAY.stepUp[0] + WAY.stepUp[1] * fl / leg) * mult : (WAY.stepDown[0] + WAY.stepDown[1] * fl / leg) * mult;
  };
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'doors.rotor',
    reads: ['aircraft', 'vehicles.doors'], writes: ['vehicles.doors'],
    phase: 'end', before: ['doors'], every: 0.2,
    when: (sim     ) => WAY.on && VD.on && !!(sim.rotors && sim.rotors.length),
    run(sim     , dt        ) { sim.wayRotorDoors(dt); },
  });

  WAY.capsOf = capsOf; WAY.seatSite = seatSite; WAY.plans = { planHinge, planDeck, planRamp, planBay };
})(typeof window !== 'undefined' ? window : globalThis);

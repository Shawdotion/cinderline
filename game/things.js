/* GENERATED from src/things.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Heave (piece A) — every loose thing is a body.

   Until now a crate, a jerrycan or a rifle let fall was a box or a point where it was put: a dead man's rifle "landed
   beside him" in the instant he fell, a lorry's load was a number in its mass, and the crates of a warehouse were one
   block that a tank could slide along the ground and nothing else could move. Nothing loose could fall, tip, tumble,
   slide off a braking lorry or come to rest against another thing. Here each such thing is a rigid body, stepped by the
   same laws as the chassis's hulls (chassis.ts), and it meets what they meet:

     THE BODY      A kind (THING below): its box (a drum's cylinder), its mass and where it is (a chair's and a table's
                   weight high, in the seat and the top), its inertia, the points of it that may touch something (a box's
                   corners and the middles of its edges; a sandbag's pillow; a drum's two rims; a chair's feet, seat and
                   back; a rifle's butt, grip and muzzle), and what it is made of (wood, steel, a woven bag, card).
                   Position and velocity of the centre of mass in the battle's axes; attitude as a unit quaternion, body to
                   world; rates of turn about its own axes. Newton moves the centre, m dv/dt = F; Euler turns it,
                   I dw/dt = T - w x (I w); semi-implicit in substeps of at most 1/240 s, all awake things together, so
                   that two touching are pushed by the same force at the same moment.
     A CONTACT     A point inside something is pushed out along that thing's face by a spring and a damper, never pulled:
                   N = k d - c dd/dt. The spring is a quarter of the body ringing at the kind's f (9 to 14 Hz: a struck
                   corner turns the body about its centre and meets about a quarter of its mass, so the corner rings at
                   f; steel hardly bounces, a sandbag's sand flows and it lands dead), so a crate resting on its eight
                   lower points sinks g / (2 (2 pi f)^2), a millimetre or two. Stiffer, a box resting on a face rocked
                   itself awake: the bristles' damping on all its points together is more than an explicit substep of
                   1/240 s holds ((w h)^2 + 2 gamma h under 4). Along the face,
                   Dahl's bristle, as the chassis's hull points: it gives with the point's slip and holds while it is
                   still, so a crate on a sloping bed stays put, and it slides at mu N once pushed past its grip. A point
                   is pushed back out of the face it came in through, so a thin wall is never passed through.
     WHAT IT MEETS The ground (chassis.ts's one reading of it: the height and its minmod slope), by the kind of ground and
                   the day (a crate on asphalt, on loam, on snow, on ice); the battle's standing boxes (walls, banks, the
                   trunks of trees, buildings' pieces); a lorry by its build sheet's parts (lorry.ts: its bed, drop sides,
                   headboard and tailgate, from inside and out), any other hull by its chassis box and its turret; other
                   things (each one's points against the other's box or drum). What a thing pushes pushes back: another
                   thing at once, a hull through the chassis's force hook in the next step (a load shifting in a lorry is
                   felt by its springs).
     ASLEEP        A thing still for half a second with its weight on something sleeps and costs nothing. Asleep in a
                   hull's bed it rides the hull, held in the hull's frame, until the hull's own motion would move it: its
                   push along the bed past a share of mu g (a hard stop, a sharp turn, a bed tipped), or a jolt. Asleep
                   on the ground it is woken by anything awake that touches it, a hull, a blast, a hand, or the loss of
                   what it stood on.
     IN THE BATTLE A thing on the ground is one of the battle's objects (its box round it, its material, its hp), so a
                   man takes cover behind a crate, eyes and rounds meet it, and a round that breaks it breaks the thing.
                   Aboard a hull it is part of the hull; in a man's hands, part of him.

   S.thingsModel.on false: nothing here runs, and nothing loose is a body (the battle as before). EST unless a source is
   named. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const DM = root.CinderDMath;
  const sqrt = Math.sqrt, abs = Math.abs;
  const clamp = (v        , a        , b        ) => v < a ? a : v > b ? b : v;

  const TH      = {
    on: true,
    hmax: 1 / 240,                         // s: the longest substep (the chassis's)
    g: 9.81,
    rho: 1.2,                              // kg/m^3, the air
    /* the bristle along a face: its stiffness against the contact's spring, and its damping's share of critical */
    bristle: { k: 0.6, zeta: 0.5 },
    /* asleep when slower than this (m/s, rad/s) for this long (s), with something under it */
    sleep: { v: 0.05, w: 0.15, after: 0.5 },
    /* asleep in a hull, woken by the hull's own motion: its push along the bed past this share of mu g, or a jolt up or
       down past this share of g */
    wake: { slide: 0.6, jolt: 0.3 },
    /* a thing asleep is woken by a touch coming into it faster than this (m/s), or a push past its presser's weight and
       this share of its own */
    touch: { v: 0.15, f: 0.05 },
    /* a contact's spring bears on no more than this depth (m), and stops pushing a point leaving faster than this (m/s) */
    deep: 0.04, out: 2,
    /* (Small things in the hand) a ball gives by no more than about half of what it is thick, and then it is solid: past 0.4 of its radius its damper stiffens by this much
       for each further radius. On its soft spring alone one thrown at 33 m/s went 20 cm into a table, and out at the other side */
    full: 400,
    /* (The mayfly 7.348) window glass under a thing: what it bears steadily (Pa, annealed float), how much more for a
       blow, its stiffness (Pa) and Poisson's ratio, the plate's figure for a push at its middle, the patch's figure */
    pane: { sigma: 40e6, blow: 2, E: 70e9, nu: 0.22, plate: 0.0116, patch: 5 },
    /* no thing moves faster than this (m/s) or turns faster (rad/s); one gone past the battle's ground by this far (m), or
       to no number at all, is lost and taken out (counted: none should be) */
    vmax: 80, wmax: 80, lost: 2000,
    /* m: the battle is told where a thing on the ground is once it has moved this far, and when it comes to rest */
    tell: 0.1,
    /* s: how often a sleeper's footing is looked at (the ground dug out under it, what it stood on broken) */
    footing: 0.5,
    /* (Small things in the hand) m: a thing no further than this from its middle to its end is a slight one: a hand goes round it, it
       stands in nobody's way, and the ground under it is read every 0.4 of that, not every 25 cm (a ball in a dip was held up by the
       slope a stride off, and rocked there for good) */
    slight: 0.15,
    /* (Small things in the hand) the most two slight things may close by in a substep, as a share of how thick they are together
       through their thinnest, and the most substeps a step is cut into for it: at 30 m/s and 1/240 s they went 12 cm at a time,
       and a thrown bottle went through a thrown pistol */
    meet: { share: 0.6, most: 40 },
    /* (Small things in the hand) and how many substeps a second solids in a pile are given while they move */
    pile: 960,
    /* what holds a round thing back as it rolls, of its weight at its radius: on a road, a floor, a table; on earth and grass */
    rolls: { hard: 0.015, earth: 0.15 },
    stats: { things: 0, awake: 0, substeps: 0, contacts: 0, pairs: 0, slept: 0, woke: 0, told: 0, blasts: 0, rode: 0, capped: 0, lost: 0, struck: 0, hurt: 0, strikeE: 0, ko: 0, headAlpha: 0 },
  };
  S.thingsModel = TH;
  /* (Boxes that turn 7.65) A thing lying on a face shows the battle its own box, turned as it lies: on, and how near
     upright one of its own axes must be (the cosine: 0.99, within 8 degrees). Off, or leaning, the square round it. */
  const TB      = S.turnedBoxModel = { on: true, upright: 0.99 };
  /* forces other files add to every awake thing's substeps: fn(sim, t, h), adding to t.fx.. and t.tx.. (world) */
  TH.forces = []         ;
  /* (Small things in the hand) what else moves in the things' own substeps: fn(sim, h), once a substep after the forces and
     before anything touches (his empty hands, which push things and are stopped by them: fingers.ts) */
  TH.subs = []         ;

  /* ---- the kinds ------------------------------------------------------------------------------------------------------

     Each: its name, its shape, its size (l along its own x, w along y, h along z as it stands when made), its mass empty
     (kg) and what it holds (litres of what, by fill), what it is made of (for its grip and its spring), what the battle
     takes it for (materials.ts's row) and its points, how it is carried (piece B), and its spring (f Hz, zeta).
     Sizes and masses EST from the things each is drawn from: a wooden ammunition crate of 1,000-odd rifle rounds 0.74 x
     0.38 x 0.30 m and 30 kg; a steel ammunition box of a 200-round belt 0.30 x 0.155 x 0.19 m and 9 kg; the 20-litre
     jerrycan, 345 x 165 x 470 mm and 4.5 kg empty; a sandbag two thirds full of sand, laid flat and patted, 0.50 x 0.28 x
     0.11 m and 17 kg (the bag's own corners slack, so 0.8 of its box is sand at 1,500 kg/m^3); the 200-litre drum, 585 mm
     across and 880 mm high, 18 kg empty; a ration carton 0.40 x 0.30 x 0.25 m and 10 kg; a kitchen chair and table; a
     rifle by its own length and mass (weapons' profiles). */
  const THING                      = {
    /* (Tailgate 7.58) a crate of engineer stores, the unit a convoy brings its construction supplies in: pickets, wire and
       empty bags packed to what two hands carry (EST) */
    /* (Heavy things) a heavy crate, two men's to carry: a generator's, a mortar's bombs, a chest of tools (EST) */
    chest: { name: 'Heavy crate', shape: 'box', l: 1.00, w: 0.50, h: 0.45, m: 80, mat: 'wood', battle: 'wood', hp: 60, carry: 'pair', f: 12, zeta: 0.4 },
    stores: { name: 'Crate of engineer stores', shape: 'box', l: 0.60, w: 0.40, h: 0.32, m: 25, mat: 'wood', battle: 'wood', hp: 40, carry: 'arms', f: 12, zeta: 0.4 },
    crate: { name: 'Ammunition crate', shape: 'box', l: 0.74, w: 0.38, h: 0.30, m: 30, mat: 'wood', battle: 'wood', hp: 40, carry: 'arms', f: 12, zeta: 0.4 },
    ammo: { name: 'Ammunition box', shape: 'box', l: 0.30, w: 0.155, h: 0.19, m: 9, mat: 'steel', battle: 'steel', hp: 30, carry: 'hand', f: 14, zeta: 0.35 },
    jerrycan: { name: 'Jerrycan', shape: 'box', l: 0.345, w: 0.165, h: 0.47, m: 4.5, litres: 20, fluid: 'diesel', mat: 'steel', battle: 'steel', hp: 20, carry: 'hand', f: 14, zeta: 0.35 },
    sandbag: { name: 'Sandbag', shape: 'bag', l: 0.50, w: 0.28, h: 0.11, m: 17, mat: 'bag', battle: 'sand', hp: 12, carry: 'shoulder', f: 9, zeta: 0.8, share: 6 },
    drum: { name: '200-litre drum', shape: 'drum', l: 0.585, w: 0.585, h: 0.88, m: 18, litres: 200, fluid: 'diesel', mat: 'steel', battle: 'steel', hp: 60, carry: 'roll', f: 14, zeta: 0.3, share: 8 },
    carton: { name: 'Ration carton', shape: 'box', l: 0.40, w: 0.30, h: 0.25, m: 10, mat: 'card', battle: 'wood', hp: 8, carry: 'arms', f: 10, zeta: 0.6 },
    /* (Using it 7.233) an assault pack put down on the ground (kit-use.ts), stood on its foot as a man leaves it: as wide as his
       pack and as deep as it stands out from his back (kit.ts S.packOf: the maker passes his own), half a metre tall, its
       mass what is in it and on it (outfit.ts's record); a bag of soft things, landing dead */
    pack: { name: 'Assault pack', shape: 'box', l: 0.2, w: 0.25, h: 0.5, m: 9, mat: 'bag', battle: 'wood', hp: 15, carry: 'hand', f: 9, zeta: 0.8 },
    chair: { name: 'Chair', shape: 'chair', l: 0.45, w: 0.45, h: 0.86, m: 6, mat: 'wood', battle: 'wood', hp: 10, carry: 'arms', f: 12, zeta: 0.4, cgz: 0.42 },
    table: { name: 'Table', shape: 'table', l: 1.2, w: 0.75, h: 0.75, m: 28, mat: 'wood', battle: 'wood', hp: 25, carry: 'arms', f: 12, zeta: 0.4, cgz: 0.6 },
    gun: { name: 'Rifle', shape: 'gun', l: 1.0, w: 0.06, h: 0.2, m: 4, mat: 'steel', battle: 'steel', hp: 6, carry: 'gun', f: 14, zeta: 0.35, box: false },
    /* (The trial) a pistol: a gun's shape at a pistol's size, its mass its own gun's (S.gunKg: an M9 0.945 kg); held in one
       hand, so it is thrown overarm (handle.ts S.throwSpeed). A dropped one was the rifle's kind made small (gunSize); it is
       this kind now, the same body. */
    pistol: { name: 'Pistol', shape: 'gun', l: 0.2, w: 0.035, h: 0.14, m: 0.95, mat: 'steel', battle: 'steel', hp: 6, carry: 'hand', f: 14, zeta: 0.35, box: false },
    mag: { name: 'Magazine', shape: 'box', l: 0.19, w: 0.03, h: 0.1, m: 0.13, mat: 'steel', battle: 'steel', hp: 1, carry: 'hand', f: 14, zeta: 0.35, box: false },
    /* (Loading the line 7.220) an aircraft's missiles, round in the body, carried by two men to the rail they go on (handle.ts
       pairCarryTo): w is the body's diameter, h its fins' span. The AIM-9 Sidewinder 2.87 m, 127 mm, 85.3 kg, its tail
       fins 0.63 m across; the AGM-114 Hellfire 1.63 m, 178 mm, 45 kg, 0.33 m (the makers' published figures). */
    /* (How to carry anything 7.220) a thing of any shape, made of parts (o.parts): see shapeOf */
    hull: { name: 'Shape', shape: 'hull', l: 1, w: 1, h: 1, m: 10, mat: 'wood', battle: 'wood', hp: 40, carry: 'plan', f: 12, zeta: 0.45 },
    aim9: { name: 'Sidewinder', shape: 'missile', l: 2.87, w: 0.127, h: 0.63, m: 85.3, mat: 'steel', battle: 'steel', hp: 20, carry: 'pair', f: 14, zeta: 0.35 },
    hellfire: { name: 'Hellfire', shape: 'missile', l: 1.63, w: 0.178, h: 0.33, m: 45, mat: 'steel', battle: 'steel', hp: 15, carry: 'pair', f: 14, zeta: 0.35 },
  };
  TH.kinds = THING;
  /* kg a litre */
  const FLUID                         = { diesel: 0.84, petrol: 0.74, water: 1.0, jet: 0.8, oil: 0.88 };

  /* What a thing's material grips on each surface, dry (EST from the handbooks' bands: wood on wood 0.25 to 0.5, wood on
     metal 0.2 to 0.6, steel on steel 0.5 to 0.8 clean and dry and nearer 0.4 painted, woven polypropylene on itself 0.5
     to 0.6, an interface friction angle of 27 to 31 degrees). The day's snow and ice take it down (groundState). */
  const MU                                         = {
    wood: { earth: 0.55, road: 0.6, gravel: 0.55, sand: 0.5, mud: 0.4, stone: 0.6, wood: 0.4, steel: 0.4, bag: 0.5, card: 0.45, glass: 0.3, hide: 0.5 },
    steel: { earth: 0.5, road: 0.5, gravel: 0.5, sand: 0.45, mud: 0.35, stone: 0.45, wood: 0.4, steel: 0.45, bag: 0.45, card: 0.4, glass: 0.3, hide: 0.45 },
    bag: { earth: 0.65, road: 0.6, gravel: 0.6, sand: 0.6, mud: 0.45, stone: 0.6, wood: 0.5, steel: 0.4, bag: 0.6, card: 0.5, glass: 0.4, hide: 0.6 },
    card: { earth: 0.5, road: 0.55, gravel: 0.5, sand: 0.5, mud: 0.35, stone: 0.55, wood: 0.45, steel: 0.4, bag: 0.5, card: 0.5, glass: 0.35, hide: 0.5 },
    /* (Small things in the hand) a bottle's glass, dry and handled, and a stitched ball's hide (EST: glass on wood 0.2 to 0.4,
       leather on wood 0.3 to 0.6) */
    glass: { earth: 0.45, road: 0.45, gravel: 0.45, sand: 0.45, mud: 0.3, stone: 0.4, wood: 0.3, steel: 0.3, bag: 0.4, card: 0.35, glass: 0.4, hide: 0.45 },
    hide: { earth: 0.6, road: 0.6, gravel: 0.6, sand: 0.55, mud: 0.45, stone: 0.6, wood: 0.5, steel: 0.45, bag: 0.6, card: 0.5, glass: 0.45, hide: 0.6 },
  };
  TH.mu = MU;
  /* what a thing grips with: a thing of its own geometry by what it is itself made of (a steel cube is steel, a bottle
     glass), any other by its kind */
  const stuff = (t     )         => t.geo && MU[t.mat] ? t.mat : t.K.mat;
  const gripOf = (t     )                         => MU[stuff(t)] || MU.wood;
  TH.gripOf = gripOf;
  /* snow and ice, of the dry figure (EST: packed snow under a box about a third, ice a seventh) */
  const SNOW = 0.4, ICE = 0.15;
  /* the ground's kinds (chassis-ground.ts groundKindAt) as surfaces */
  const GROUND_SURF                         = { road: 'road', setts: 'road', gravel: 'gravel', track: 'gravel', rubble: 'gravel', 'gravel bed': 'gravel',
    sand: 'sand', beach: 'sand', mud: 'mud', marsh: 'mud', bed: 'mud', seabed: 'mud', loam: 'earth', plough: 'earth', forest: 'earth' };
  /* the battle's materials as surfaces */
  function surfOf(mat        )         {
    if (mat === 'wood' || mat === 'timber' || mat === 'plank' || mat === 'boards') return 'wood';
    if (mat === 'steel' || mat === 'metal' || mat === 'iron' || mat === 'armour' || mat === 'tin') return 'steel';
    if (mat === 'sand') return 'bag';
    if (mat === 'earth' || mat === 'soil' || mat === 'turf') return 'earth';
    return 'stone';
  }

  /* ---- a thing: its points, its box, its inertia ----------------------------------------------------------------------

     Points in its own axes from its centre of mass. A box's eight corners and the middles of its twelve edges (a box
     resting on another's edge, or across a bed's lip, meets it at an edge's middle). A sandbag's pillow: the bottom pressed
     flat, the top domed, the corners slack. A drum's two rims of sixteen points and the middles of its ends (it stands on
     a rim and rolls on both). A chair's four feet, the seat's corners and the top of its back; a table's feet and its top's
     corners. A rifle along its length: the butt's toe and heel, the grip, the magazine, the receiver, the handguard and
     the muzzle, with the receiver's sides so it lies on one side or the other. */
  function pointsOf(K     , l        , w        , h        , cz        )           {
    /* (The mayfly 7.348) a kind that brings its own points (a machine's feet, its rim, its top), by its size */
    if (K.points) return K.points(l, w, h, cz);
    const a = l / 2, b = w / 2, c = h / 2, P3           = [];
    const add = (x        , y        , z        ) => { P3.push(x, y, z); };
    if (K.shape === 'box') {
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) add(sx * a, sy * b, sz * c);
      for (const sy of [-1, 1]) for (const sz of [-1, 1]) add(0, sy * b, sz * c);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(sx * a, 0, sz * c);
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) add(sx * a, sy * b, 0);
      /* and the middles of its faces: a crate set down a little askew on another rests on its middle, not on corners that hang over */
      for (const s3 of [-1, 1]) { add(s3 * a, 0, 0); add(0, s3 * b, 0); add(0, 0, s3 * c); }
    } else if (K.shape === 'bag') {
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) { add(sx * 0.46 * l, sy * 0.42 * w, -c); add(sx * 0.4 * l, sy * 0.34 * w, 0.8 * c); }
      for (const sx of [-1, 1]) { add(sx * 0.46 * l, 0, -c); add(sx * 0.4 * l, 0, 0.9 * c); add(sx * a, 0, 0); }
      for (const sy of [-1, 1]) { add(0, sy * 0.42 * w, -c); add(0, sy * 0.34 * w, 0.9 * c); add(0, sy * b, 0); }
      add(0, 0, -c); add(0, 0, c);
    } else if (K.shape === 'drum') {
      const n = 16;
      for (const sz of [-1, 1]) for (let i = 0; i < n; i++) { const t = (i + 0.5) / n * 2 * Math.PI; add(a * DM.cos(t), a * DM.sin(t), sz * c); }
      add(0, 0, -c); add(0, 0, c);
    } else if (K.shape === 'chair') {
      const f = 0.42 * l, s = 0.46 - cz;
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) { add(sx * f, sy * f, -cz); add(sx * a, sy * b, s); }
      for (const sy of [-1, 1]) add(-0.95 * a, sy * 0.9 * b, h - cz);
    } else if (K.shape === 'table') {
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) { add(sx * (a - 0.06), sy * (b - 0.06), -cz); add(sx * a, sy * b, h - cz); add(sx * a, sy * b, h - 0.04 - cz); }
      for (const sx of [-1, 1]) add(sx * a, 0, h - cz);
      for (const sy of [-1, 1]) add(0, sy * b, h - cz);
    } else {
      if (K.shape === 'missile') {
        /* a missile: its nose and tail, its body round at three places, its four tail fins' tips */
        const r = w / 2, fz = h / 2;
        add(a, 0, 0); add(-a, 0, 0);
        for (const x of [-0.7 * a, 0, 0.7 * a]) { add(x, r, 0); add(x, -r, 0); add(x, 0, r); add(x, 0, -r); }
        add(-0.92 * a, fz, 0); add(-0.92 * a, -fz, 0); add(-0.92 * a, 0, fz); add(-0.92 * a, 0, -fz);
        return P3;
      }
      /* a long gun: butt toe and heel, grip, magazine, receiver top and sides, handguard, muzzle */
      add(-a, 0, 0.04); add(-a, 0, -0.07); add(-0.3 * a, 0, -0.09); add(0.05 * a, 0, -0.12); add(0, 0, 0.06);
      add(0, 0.03, 0); add(0, -0.03, 0); add(0.45 * a, 0, -0.02); add(a, 0, 0.01); add(0.45 * a, 0, 0.03);
    }
    return P3;
  }
  /* Its box for another's points (half sizes and the box's centre, in its own axes) */
  function boxOf(K     , l        , w        , h        , cz        )           {
    if (K.shape === 'chair' || K.shape === 'table' || K.points) return [l / 2, w / 2, h / 2, 0, 0, h / 2 - cz];
    if (K.shape === 'gun') return [l / 2, 0.03, 0.09, 0, 0, -0.02];
    if (K.shape === 'missile') return [l / 2, w / 2, w / 2, 0, 0, 0];
    return [l / 2, w / 2, h / 2, 0, 0, 0];
  }
  function massOf(K     , o     )         {
    if (o && o.m > 0) return o.m;
    const fill = o && o.fill != null ? clamp(o.fill, 0, 1) : K.litres ? 1 : 0;
    const fluid = (o && o.fluid) || K.fluid;
    return K.m + (K.litres ? K.litres * fill * (FLUID[fluid] || 1) : 0);
  }

  /* (How to carry anything 7.220) kg per cubic metre of each material, solid (EST: pine 500-600, oak 700, steel 7,850, a filled
     sandbag 1,500, concrete 2,300) */
  const DENSITY                         = { wood: 600, steel: 7850, bag: 1500, card: 250, concrete: 2300, stone: 2600 };
  TH.density = DENSITY;
  /* A thing of parts: each a box {c: [x, y, z], h: [half x, y, z]} or a cylinder {c, r, hz, axis: 'x'|'y'|'z'}, in the thing's
     own frame; solid (fill < 1: a shell's share of its volume, as a steel drum or a pipe is). Its mass, its middle, its turning
     weight about that middle (each part's own and the parallel axes'; the cross terms are left out: the parts lie along the
     thing's axes), its points (each part's corners and edges' middles, a cylinder's rims), the box round it, its size, its
     middle's height over its lowest point. The parts come back moved to its middle. */
  function shapeOf(parts       , dens        )      {
    let M = 0, cx = 0, cy = 0, cz0 = 0;
    const P2 = parts.map((q     ) => {
      const f = q.fill != null ? q.fill : 1;
      let V        ;
      if (q.r != null) V = Math.PI * q.r * q.r * 2 * q.hz; else V = 8 * q.h[0] * q.h[1] * q.h[2];
      const mm = V * f * (q.density || dens);
      M += mm; cx += mm * q.c[0]; cy += mm * q.c[1]; cz0 += mm * q.c[2];
      return Object.assign({}, q, { m: mm });
    });
    cx /= M; cy /= M; cz0 /= M;
    let Ixx = 0, Iyy = 0, Izz = 0;
    const pts           = [], lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    const add = (x        , y        , z        ) => { pts.push(x, y, z); if (x < lo[0]) lo[0] = x; if (y < lo[1]) lo[1] = y; if (z < lo[2]) lo[2] = z; if (x > hi[0]) hi[0] = x; if (y > hi[1]) hi[1] = y; if (z > hi[2]) hi[2] = z; };
    for (const q of P2) {
      q.c = [q.c[0] - cx, q.c[1] - cy, q.c[2] - cz0];
      const [x, y, z] = q.c, mm = q.m;
      if (q.r != null) {
        const r = q.r, L = 2 * q.hz, ax = q.axis || 'z', Ia = mm * r * r / 2, It = mm * (3 * r * r + L * L) / 12;
        Ixx += (ax === 'x' ? Ia : It) + mm * (y * y + z * z); Iyy += (ax === 'y' ? Ia : It) + mm * (x * x + z * z); Izz += (ax === 'z' ? Ia : It) + mm * (x * x + y * y);
        for (const sz of [-1, 1]) for (let k = 0; k < 8; k++) {
          const t = k / 8 * 2 * Math.PI, a = r * DM.cos(t), b = r * DM.sin(t), e = sz * q.hz;
          if (ax === 'x') add(x + e, y + a, z + b); else if (ax === 'y') add(x + a, y + e, z + b); else add(x + a, y + b, z + e);
        }
      } else {
        const [a, b, c] = q.h;
        Ixx += mm * (b * b + c * c) / 3 + mm * (y * y + z * z); Iyy += mm * (a * a + c * c) / 3 + mm * (x * x + z * z); Izz += mm * (a * a + b * b) / 3 + mm * (x * x + y * y);
        for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) add(x + sx * a, y + sy * b, z + sz * c);
        for (const sy of [-1, 1]) for (const sz of [-1, 1]) add(x, y + sy * b, z + sz * c);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(x + sx * a, y, z + sz * c);
        for (const sx of [-1, 1]) for (const sy of [-1, 1]) add(x + sx * a, y + sy * b, z);
        for (const s3 of [-1, 1]) { add(x + s3 * a, y, z); add(x, y + s3 * b, z); add(x, y, z + s3 * c); }
      }
    }
    const box = [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2, (hi[0] + lo[0]) / 2, (hi[1] + lo[1]) / 2, (hi[2] + lo[2]) / 2];
    return { m: M, I: [Ixx, Iyy, Izz], pts, box, ext: [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]], cz: -lo[2], parts: P2 };
  }
  TH.shapeOf = shapeOf;
  /* A shape made at random (seeded): a box or a crate, a beam, a pole, a panel, a drum, a log, a pipe, an L or a T, a rock, a
     box with a handle on it; wood or steel as such things are made (a log is wood; a steel beam, angle or tee a rolled
     section, a fifth to a quarter of its box steel; a steel panel a sheet; a drum and a pipe thin-walled shells: a 200-litre
     drum's 1.2 mm, a pipe's 6 mm; a crate its boards and what is packed in it, a fifth of its box), a rock of stacked stones
     that do not overlap (overlapping parts would count their shared stone twice). -> {parts, mat, kind, label} for
     thingAdd('hull', at, {parts, density: TH.density[mat], label}) */
  S.shapeRandom = function (seed        )      {
    let a = (seed >>> 0) || 1;
    const r = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const R = (lo        , hi        ) => lo + (hi - lo) * r();
    const kinds = ['box', 'beam', 'pole', 'panel', 'drum', 'log', 'pipe', 'L', 'T', 'rock', 'handled'];
    const k = kinds[Math.floor(r() * kinds.length)];
    const steel = r() < 0.3;
    let parts       ;
    switch (k) {
      case 'box': parts = [{ c: [0, 0, 0], h: [R(0.15, 0.45), R(0.12, 0.35), R(0.1, 0.35)] }]; break;
      case 'beam': parts = [{ c: [0, 0, 0], h: [R(0.9, 2.2), R(0.05, 0.1), R(0.05, 0.12)] }]; break;
      case 'pole': parts = [{ c: [0, 0, 0], r: R(0.02, 0.045), hz: R(0.8, 2.0), axis: 'x' }]; break;
      case 'panel': parts = [{ c: [0, 0, 0], h: [R(0.5, 1.2), R(0.4, 0.8), steel ? R(0.0015, 0.004) : R(0.01, 0.03)] }]; break;
      case 'drum': { const rr = R(0.2, 0.3); parts = [{ c: [0, 0, 0], r: rr, hz: R(0.3, 0.45), axis: 'z', fill: 0.0024 / rr * 1.5 }]; break; }
      case 'log': parts = [{ c: [0, 0, 0], r: R(0.08, 0.18), hz: R(0.6, 1.4), axis: 'x' }]; break;
      case 'pipe': { const rr = R(0.05, 0.15); parts = [{ c: [0, 0, 0], r: rr, hz: R(0.8, 2.5), axis: 'x', fill: Math.min(1, 2 * 0.006 / rr) }]; break; }
      case 'L': { const A = R(0.4, 0.9), B = R(0.3, 0.7), t = R(0.05, 0.1); parts = [{ c: [0, 0, 0], h: [A, t, t] }, { c: [A - t, B + t, 0], h: [t, B, t] }]; break; }
      case 'T': { const A = R(0.4, 0.9), B = R(0.3, 0.6), t = R(0.04, 0.08); parts = [{ c: [0, 0, 0], h: [A, t, t] }, { c: [0, B + t, 0], h: [t, B, t] }]; break; }
      case 'rock': {
        /* a stone, one on it, one beside it: none in another */
        const a0 = R(0.1, 0.17), b0 = R(0.09, 0.15), c0 = R(0.07, 0.12), a1 = R(0.05, a0 * 0.8), b1 = R(0.05, b0 * 0.8), c1 = R(0.04, 0.09), a2 = R(0.05, 0.1), b2 = R(0.05, b0 * 0.8), c2 = R(0.04, c0);
        parts = [{ c: [0, 0, 0], h: [a0, b0, c0] }, { c: [R(-0.3, 0.3) * (a0 - a1), R(-0.3, 0.3) * (b0 - b1), c0 + c1], h: [a1, b1, c1] }, { c: [a0 + a2, R(-0.3, 0.3) * (b0 - b2), -c0 + c2], h: [a2, b2, c2] }];
        break;
      }
      default: { const A = R(0.2, 0.35), B = R(0.15, 0.25), C = R(0.12, 0.25); parts = [{ c: [0, 0, 0], h: [A, B, C] }, { c: [0, 0, C + 0.082], h: [A * 0.5, 0.012, 0.012] }, { c: [-A * 0.5 + 0.012, 0, C + 0.035], h: [0.012, 0.012, 0.035] }, { c: [A * 0.5 - 0.012, 0, C + 0.035], h: [0.012, 0.012, 0.035] }]; }
    }
    const mat = k === 'rock' ? 'stone' : k === 'drum' || k === 'pipe' ? 'steel' : k === 'log' ? 'wood' : steel ? 'steel' : 'wood';
    if (mat === 'steel' && (k === 'box' || k === 'handled')) parts[0].fill = 0.08;   // a steel box is a shell
    if (mat === 'wood' && (k === 'box' || k === 'handled')) parts[0].fill = 0.2;     // a crate: its boards and what is packed in it
    if (mat === 'steel' && (k === 'beam' || k === 'L' || k === 'T')) for (const q of parts) q.fill = 0.22;   // a rolled section
    return { parts, mat, kind: k, label: (mat === 'stone' ? 'Rock' : mat === 'steel' ? 'Steel ' : 'Wooden ') + (k === 'rock' ? '' : k === 'L' ? 'angle' : k === 'T' ? 'tee' : k === 'handled' ? 'box with a handle' : k) };
  };
  /* (The mayfly 7.348) A thing's number is its battle's count (sim.thingSerial), not the page's: counted by the page, a
     thing made as a battle is set up had one name in the battle fought on a core of its own and another in the ghost
     the page draws (th1 there, th24 here after an earlier battle's things), the two set-ups differed, and the page
     let the worker go and fought the battle itself. */
  if (Array.isArray(S.battleShape)) S.battleShape.push('thingSerial');
  /* A thing of a kind, made at rest at its place (x, y, its foot on the ground under it unless z is given: the height of
     its centre of mass), yaw, pitch and roll (rad), moving at v and turning at w if given. */
  function make(sim     , kind        , at     , o     )      {
    const K = THING[kind];
    if (!K) return null;
    o = o || {};
    let l = o.l || K.l, w = o.w || K.w, h = o.h || K.h;
    let cz = K.cgz != null ? K.cgz * (h / K.h) : h / 2;
    let m = massOf(K, o);
    let Ix, Iy, Iz;
    /* (How to carry anything 7.220) a thing of any shape: its parts (boxes and cylinders), its mass, middle and turning weight
       summed from them (shapeOf) */
    const HU = K.shape === 'hull' && o.parts ? shapeOf(o.parts, o.density || DENSITY[K.mat] || 600) : null;
    if (HU) { m = HU.m; l = HU.ext[0]; w = HU.ext[1]; h = HU.ext[2]; cz = HU.cz; }
    /* (Each hand) a thing whose own geometry another file has worked out (solids.ts: a regular solid, a star, a stick): its
       mass, its turning weights about its own principal axes, its points and its box, in those axes from its middle */
    const GB = !HU && o.body ? o.body : null;
    if (GB) { m = GB.m; l = GB.ext[0]; w = GB.ext[1]; h = GB.ext[2]; cz = GB.cz; }
    if (K.shape === 'drum') { const r = l / 2; Ix = Iy = m * (3 * r * r + h * h) / 12; Iz = m * r * r / 2; }
    else if (K.shape === 'gun') { Ix = m * (w * w + h * h) / 12; Iy = Iz = 0.8 * m * (l * l + h * h) / 12; }
    else if (K.shape === 'missile') { const r = w / 2; Ix = m * r * r / 2; Iy = Iz = m * (3 * r * r + l * l) / 12; }   // a rod round its body
    else { const k = K.shape === 'chair' || K.shape === 'table' ? 0.8 : 1; Ix = k * m * (w * w + h * h) / 12; Iy = k * m * (l * l + h * h) / 12; Iz = k * m * (l * l + w * w) / 12; }
    if (HU) { Ix = HU.I[0]; Iy = HU.I[1]; Iz = HU.I[2]; }
    if (GB) { Ix = GB.I[0]; Iy = GB.I[1]; Iz = GB.I[2]; }
    const pts = HU ? HU.pts : GB ? GB.pts : pointsOf(K, l, w, h, cz), n = pts.length / 3;
    const box = HU ? HU.box : GB ? GB.box : boxOf(K, l, w, h, cz);
    let rad = 0;
    for (let i = 0; i < n; i++) rad = Math.max(rad, sqrt(pts[3 * i] ** 2 + pts[3 * i + 1] ** 2 + pts[3 * i + 2] ** 2));
    /* the box round its points (half sizes, then its centre, in its own axes): a rifle's magazine is below its box */
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < 3 * n; i++) { const a = i % 3; if (pts[i] < lo[a]) lo[a] = pts[i]; if (pts[i] > hi[a]) hi[a] = pts[i]; }
    const pb = [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2, (hi[0] + lo[0]) / 2, (hi[1] + lo[1]) / 2, (hi[2] + lo[2]) / 2];
    const th      = {
      id: o.id != null ? o.id : 'th' + (sim.thingSerial = (sim.thingSerial || 0) + 1), kind, K, l, w, h, cz, m, im: 1 / m, Ix, Iy, Iz,
      fill: o.fill != null ? o.fill : K.litres ? 1 : 0, fluid: o.fluid || K.fluid || null,
      px: 0, py: 0, pz: 0, vx: 0, vy: 0, vz: 0, qw: 1, qx: 0, qy: 0, qz: 0, wx: 0, wy: 0, wz: 0,
      R: [1, 0, 0, 0, 1, 0, 0, 0, 1], pts, n, box, rad, pb,
      /* each point's bristle anchor (world), what it is anchored to (0 none, 1 ground, 2 an object, 3 a hull, 4 a thing),
         that thing, and where the point was the substep before (world) */
      anc: new Float64Array(3 * n), ah: new Int8Array(n), ao: new Array(n).fill(null), last: new Float64Array(3 * n), tk: new Int32Array(n),
      /* the box each point is inside, which of that box's faces it came in through, and the substep it was last in it */
      fh: new Array(n).fill(null), fq: new Int16Array(n), ff: new Int8Array(n), fk: new Int32Array(n),
      nc: 0, nc0: 4,                     // points touching this substep and the one before
      asleep: false, still: 0, host: null, hl: null, sup: null, footT: 0, footZ: NaN,
      /* where it was and how it lay when it began to be still (inPlace) */
      restX: NaN, restY: 0, restZ: 0, rqw: 1, rqx: 0, rqy: 0, rqz: 0,
      obj: null, ox: NaN, oy: NaN, ohp: K.hp, broken: false,
      held: null, item: null, slot: null, born: sim.time || 0,
      cargo: null,                       // (Tailgate 7.58) stores a convoy brought: { team, key, share, truck, done }
      held2: null, pair: false,          // (Heavy things) the man at its other end, and a two-man carry under way
      fx: 0, fy: 0, fz: 0, tx: 0, ty: 0, tz: 0,
      gpx: NaN, gpy: NaN, gz: 0, gnx: 0, gny: 0, gnz: 1, gmu: 0.5, gsurf: 'earth',
      near: []         , hulls: []         ,
      dp: [0, 0, 0, 1, 0, 0, 0],         // its pose at the step's start, for the drawing's tween
      label: o.label || K.name,
      mat: o.mat || K.mat,               // (How to carry anything 7.220) what it is made of (a hull's own: wood, steel, stone)
      parts: HU ? HU.parts : null,       // (How to carry anything 7.220) a hull's parts, in its own frame from its middle
      geo: GB ? GB.geo : null,           // (Each hand) its own geometry, in its own axes from its middle: faces or lengths (solids.ts)
      ball: GB && GB.geo && GB.geo.kind === 'ball' ? GB.geo.r : 0,   // (Small things in the hand) a ball's radius, else 0: it touches by its nearest point (poles)
      bs: null       ,                   // a ball's bristles' stretch, by point (m)
      col: o.col || null, roll: 0,       // its own colour, if it has one; a ball's own drag as it rolls (a bean bag's), of its weight at its radius
      gripped: false, grips: null       ,   // (Each hand) the hands that hold it (grips.ts)
      hilt: null       , blade: null       ,   // (Small things in the hand) where a hand goes on it { a, b, r }, and its edge { a, b, e }, in its own axes (hand-props.ts)
      pr: null       ,                   // (Small things in the hand) the patches it shares with other flat-sided shapes (pairPatch)
      thrownBy: null       , thrownUntil: 0,   // who has just let it go, and until when it is on its way out of his hands
      plan: null       , team: null       , teamJob: null       , holds: null       ,   // (How to carry anything 7.220) grasp.ts
      leftBy: null       , leftUntil: 0,   // (How to carry anything 7.220) the hands just off it (handle.ts leftFor)
      /* (The mayfly 7.348) a thing that flies on thrusters (thrusters.ts): its jets, and whether it is in the air, where it
         is no box of the battle's (a box that moved every step would have the battle's grid made again every step) */
      jets: null       , aloft: false,
    };
    /* where it is */
    if (th.ball) { th.pts = pts.slice(); th.bs = new Float64Array(3 * n); th.roll = o.roll != null ? o.roll : K.roll || 0; }   // (its points are its own to move)
    const yaw = at.yaw || 0, pitch = at.pitch || 0, roll = at.roll || 0;
    fromEuler(th, yaw, pitch, roll);
    matrix(th);
    th.px = at.x; th.py = at.y;
    if (at.z != null) th.pz = at.z;
    else {
      /* its lowest point on the ground under it */
      let lo = Infinity;
      for (let i = 0; i < n; i++) { const R = th.R; lo = Math.min(lo, R[6] * pts[3 * i] + R[7] * pts[3 * i + 1] + R[8] * pts[3 * i + 2]); }
      th.pz = (sim.heightAt ? sim.heightAt(at.x, at.y) : 0) - lo + 0.0005;
    }
    th.vx = at.vx || 0; th.vy = at.vy || 0; th.vz = at.vz || 0;
    th.wx = at.wx || 0; th.wy = at.wy || 0; th.wz = at.wz || 0;
    for (let i = 0; i < n; i++) { const p = world(th, i); th.last[3 * i] = p[0]; th.last[3 * i + 1] = p[1]; th.last[3 * i + 2] = p[2]; th.ah[i] = 0; }
    keepPose(th);
    return th;
  }

  /* ---- the arithmetic ------------------------------------------------------------------------------------------------- */

  function matrix(t     )       {
    const w = t.qw, x = t.qx, y = t.qy, z = t.qz, R = t.R;
    R[0] = 1 - 2 * (y * y + z * z); R[1] = 2 * (x * y - w * z); R[2] = 2 * (x * z + w * y);
    R[3] = 2 * (x * y + w * z); R[4] = 1 - 2 * (x * x + z * z); R[5] = 2 * (y * z - w * x);
    R[6] = 2 * (x * z - w * y); R[7] = 2 * (y * z + w * x); R[8] = 1 - 2 * (x * x + y * y);
    if (t.ball > 0) poles(t);
  }
  /* (Small things in the hand) A ball touches with no corner of its own: its points are the ends of its middle's radii
     toward the ground's plane under it, straight down and up, and to the four sides, whatever way it has rolled (the way
     back into its own axes each time it turns). What it meets among other things is met at its true nearest point
     (solids.ts ballPair). */
  function poles(t     )       {
    const R = t.R, r = t.ball, P7 = t.pts;
    const put = (i        , x        , y        , z        ) => { P7[3 * i] = r * (R[0] * x + R[3] * y + R[6] * z); P7[3 * i + 1] = r * (R[1] * x + R[4] * y + R[7] * z); P7[3 * i + 2] = r * (R[2] * x + R[5] * y + R[8] * z); };
    put(0, -(t.gnx || 0), -(t.gny || 0), -(t.gnz != null ? t.gnz : 1)); put(1, 0, 0, -1); put(2, 0, 0, 1); put(3, 1, 0, 0); put(4, -1, 0, 0); put(5, 0, 1, 0); put(6, 0, -1, 0);
  }
  /* yaw about z, then pitch about the new y (nose down for pitch > 0, the battle's left-handed axes as the chassis's),
     then roll about the new x */
  function fromEuler(t     , yaw        , pitch        , roll        )       {
    const cy = DM.cos(yaw / 2), sy = DM.sin(yaw / 2), cp = DM.cos(pitch / 2), sp = DM.sin(pitch / 2), cr = DM.cos(roll / 2), sr = DM.sin(roll / 2);
    t.qw = cy * cp * cr + sy * sp * sr; t.qx = cy * cp * sr - sy * sp * cr; t.qy = cy * sp * cr + sy * cp * sr; t.qz = sy * cp * cr - cy * sp * sr;
  }
  const WP = [0, 0, 0];
  /* point i of t in the world */
  function world(t     , i        )           {
    const R = t.R, x = t.pts[3 * i], y = t.pts[3 * i + 1], z = t.pts[3 * i + 2];
    WP[0] = t.px + R[0] * x + R[1] * y + R[2] * z; WP[1] = t.py + R[3] * x + R[4] * y + R[5] * z; WP[2] = t.pz + R[6] * x + R[7] * y + R[8] * z;
    return WP;
  }
  /* the velocity of t at the world point (x, y, z) */
  const VP = [0, 0, 0];
  function velAt(t     , x        , y        , z        )           {
    const R = t.R, ox = R[0] * t.wx + R[1] * t.wy + R[2] * t.wz, oy = R[3] * t.wx + R[4] * t.wy + R[5] * t.wz, oz = R[6] * t.wx + R[7] * t.wy + R[8] * t.wz;
    const rx = x - t.px, ry = y - t.py, rz = z - t.pz;
    VP[0] = t.vx + oy * rz - oz * ry; VP[1] = t.vy + oz * rx - ox * rz; VP[2] = t.vz + ox * ry - oy * rx;
    return VP;
  }
  /* a force (world) at a world point, into t's sums */
  function addAt(t     , x        , y        , z        , fx        , fy        , fz        )       {
    const rx = x - t.px, ry = y - t.py, rz = z - t.pz;
    t.fx += fx; t.fy += fy; t.fz += fz;
    t.tx += ry * fz - rz * fy; t.ty += rz * fx - rx * fz; t.tz += rx * fy - ry * fx;
  }
  function keepPose(t     )       { const d = t.dp; d[0] = t.px; d[1] = t.py; d[2] = t.pz; d[3] = t.qw; d[4] = t.qx; d[5] = t.qy; d[6] = t.qz; }

  /* ---- what is near: the ground, the battle's boxes, the hulls, other things ------------------------------------------ */

  /* The ground under a thing as a plane, read at its middle once it has moved a quarter of a metre (chassis.ts groundAt:
     the height and its slope, the gentler side at a lip); its kind and the day's grip. A thing is smaller than the ground's
     bends, so one plane serves all its points. */
  function groundOf(sim     , t     , st     )       {
    const near = t.rad < TH.slight || t.geo ? 0.4 * t.rad : 0.25;
    if (abs(t.px - t.gpx) < near && abs(t.py - t.gpy) < near) return;
    t.gpx = t.px; t.gpy = t.py;
    const CH = S.chassisModel, G = CH && CH.api && CH.api.groundAt ? CH.api.groundAt(sim, t.px, t.py) : { z: sim.heightAt ? sim.heightAt(t.px, t.py) : 0, nx: 0, ny: 0, nz: 1 };
    t.gz = G.z; t.gnx = G.nx; t.gny = G.ny; t.gnz = G.nz;
    const kind = sim.groundKindAt ? sim.groundKindAt(t.px, t.py) : 'loam';
    const surf = GROUND_SURF[kind] || 'earth';
    let mu = gripOf(t)[surf] || 0.5;
    if (st) { if (st.snow > 0.02 && surf !== 'road') mu *= SNOW; else if (st.ice && surf === 'road') mu *= ICE; else if (st.snow > 0.02) mu *= SNOW; }
    t.gmu = mu; t.gsurf = surf;
  }

  /* The battle's standing boxes near a thing (its grid, operations.js), gathered once a step: its own and other things'
     boxes are not among them (things meet things as bodies), nor anything flat or broken. (The range) A sandbag course's
     boxes are left out too, its bags being bodies of their own (sandbags.ts); every other prop a file draws itself (a
     place's desk, a camp's, a radar's steel, a range's bench) is as solid as it stands: until now a gun laid on a range's
     bench fell through it to the ground. */
  function nearBoxes(sim     , t     , reach        )       {
    const L = t.near; L.length = 0;
    const C = sim.GRID_CELL || 6, pad = sim.GRID_PAD || 2, cells = sim.cells;
    if (!cells || !sim.gridW) return;
    const r = t.rad + reach;
    const gx0 = Math.max(0, Math.floor((t.px - r) / C) + pad), gx1 = Math.min(sim.gridW - 1, Math.floor((t.px + r) / C) + pad);
    const gy0 = Math.max(0, Math.floor((t.py - r) / C) + pad), gy1 = Math.min(sim.gridH - 1, Math.floor((t.py + r) / C) + pad);
    for (let gy = gy0; gy <= gy1; gy++) for (let gx = gx0; gx <= gx1; gx++) {
      const Lc = cells[gy * sim.gridW + gx];
      if (!Lc) continue;
      for (let i = 0; i < Lc.length; i++) {
        const o = Lc[i];
        if (!o || o.thing || o.drawnBy === 'bags' || !(o.hp > 0) || !(o.h > 0.04) || o.editorRemoved || o.vehicle) continue;
        if (o.yaw ? abs(o.x - t.px) > BHX(o) + r || abs(o.y - t.py) > BHY(o) + r : abs(o.x - t.px) > o.w / 2 + r || abs(o.y - t.py) > o.d / 2 + r) continue;   // (Boxes that turn) the square round a turned one
        if (L.indexOf(o) >= 0) continue;
        const b = sim.seatBox ? sim.seatBox(o) : { x: o.x, y: o.y, z: (o.z || 0) + (sim.heightAt ? sim.heightAt(o.x, o.y) : 0), w: o.w, d: o.d, h: o.h };
        if (t.pz - r > b.z + b.h || t.pz + r < b.z) continue;
        L.push(o, b);
      }
    }
  }

  /* A hull as the things meet it: its frame (the datum and the attitude: a chassis body's, else its place on the ground
     turned to its heading), where it was at the step's start (so a thing in its bed meets the bed where it is at each
     substep), its velocity, and its parts in its own frame: a lorry's build sheet (bed, drop sides, headboard, tailgate,
     cab, tanks...: everything but the canvas of its tilt), any other body's hull box (from its belly to its roof, the
     running gear outside it to the ground) and its turret. Kept for the step. */
  const HULLS = new WeakMap          ();
  function hullOf(sim     , v     , dt        )      {
    let H = HULLS.get(v);
    if (!H) { H = { v, parts: null, partsKey: '', p0: [0, 0, 0], q0: [1, 0, 0, 0], p1: [0, 0, 0], q1: [1, 0, 0, 0], t: NaN, R: [1, 0, 0, 0, 1, 0, 0, 0, 1], o: [0, 0, 0], vel: [0, 0, 0], om: [0, 0, 0], rad: 4, push: [], pushT: NaN, a: [0, 0, 0], v0: [0, 0, 0], m: 1e4 }; HULLS.set(v, H); }
    if (H.t === sim.time) return H;
    const b = v._ch;
    /* the datum and attitude now */
    let px, py, pz, qw, qx, qy, qz;
    if (b) {
      const w = b.qw, x = b.qx, y = b.qy, z = b.qz;
      const R0 = 1 - 2 * (y * y + z * z), R1 = 2 * (x * y - w * z), R2 = 2 * (x * z + w * y), R3 = 2 * (x * y + w * z), R4 = 1 - 2 * (x * x + z * z), R5 = 2 * (y * z - w * x),
        R6 = 2 * (x * z - w * y), R7 = 2 * (y * z + w * x), R8 = 1 - 2 * (x * x + y * y);
      px =b.px - (R0 * b.cgx + R1 * b.cgy + R2 * b.cgz); py = b.py - (R3 * b.cgx + R4 * b.cgy + R5 * b.cgz); pz = b.pz - (R6 * b.cgx + R7 * b.cgy + R8 * b.cgz);
      qw = w; qx = x; qy = y; qz = z;
      H.m = b.m;
    } else {
      const a = v.angle || 0;
      px = v.x; py = v.y; pz = (sim.heightAt ? sim.heightAt(v.x, v.y) : 0) + (v.z || 0);
      qw = DM.cos(a / 2); qx = 0; qy = 0; qz = DM.sin(a / 2);
      H.m = Infinity;
    }
    /* where it was at the step's start: its pose at the last step's end, if that was the step before */
    if (H.t === H.t && sim.time - H.t > 0 && sim.time - H.t <= dt * 1.5 + 1e-9) {
      H.p0[0] = H.p1[0]; H.p0[1] = H.p1[1]; H.p0[2] = H.p1[2]; H.q0[0] = H.q1[0]; H.q0[1] = H.q1[1]; H.q0[2] = H.q1[2]; H.q0[3] = H.q1[3];
      H.v0[0] = H.vel[0]; H.v0[1] = H.vel[1]; H.v0[2] = H.vel[2];
    } else {
      H.p0[0] = px; H.p0[1] = py; H.p0[2] = pz; H.q0[0] = qw; H.q0[1] = qx; H.q0[2] = qy; H.q0[3] = qz;
      H.v0[0] = b ? b.vx : 0; H.v0[1] = b ? b.vy : 0; H.v0[2] = b ? b.vz : 0;
    }
    H.p1[0] = px; H.p1[1] = py; H.p1[2] = pz; H.q1[0] = qw; H.q1[1] = qx; H.q1[2] = qy; H.q1[3] = qz;
    H.t = sim.time;
    /* its velocity over the step (the datum's) and its turn (world) */
    H.vel[0] = b ? b.vx : (px - H.p0[0]) / dt; H.vel[1] = b ? b.vy : (py - H.p0[1]) / dt; H.vel[2] = b ? b.vz : (pz - H.p0[2]) / dt;
    if (b) {
      const w = b.qw, x = b.qx, y = b.qy, z = b.qz;
      const R0 = 1 - 2 * (y * y + z * z), R1 = 2 * (x * y - w * z), R2 = 2 * (x * z + w * y), R3 = 2 * (x * y + w * z), R4 = 1 - 2 * (x * x + z * z), R5 = 2 * (y * z - w * x),
        R6 = 2 * (x * z - w * y), R7 = 2 * (y * z + w * x), R8 = 1 - 2 * (x * x + y * y);
      H.om[0] = R0 * b.wx + R1 * b.wy + R2 * b.wz; H.om[1] = R3 * b.wx + R4 * b.wy + R5 * b.wz; H.om[2] = R6 * b.wx + R7 * b.wy + R8 * b.wz;
    } else { H.om[0] = H.om[1] = 0; H.om[2] = 0; }
    /* what it felt this step: the datum's acceleration (world), for its sleepers */
    H.a[0] = (H.vel[0] - H.v0[0]) / dt; H.a[1] = (H.vel[1] - H.v0[1]) / dt; H.a[2] = (H.vel[2] - H.v0[2]) / dt;
    /* its parts */
    /* (Tailgate 7.58) made again when the tailgate goes down or up */
    const pk = v.tailDown ? 'tail down' : '';
    if (!H.parts || H.partsKey !== pk) { H.parts = partsOf(sim, v); H.partsKey = pk; H.bb = null; }
    return H;
  }
  /* A hull's parts as boxes in its own frame: [x0, x1, y0, y1, z0, z1, surface, kind] each. */
  function partsOf(sim     , v     )        {
    const out        = [];
    const LM = S.lorryModel, sh = LM && LM.sheetOf ? LM.sheetOf(sim, v) : null;
    if (sh && sh.parts && sh.parts.length) {
      for (const p of sh.parts) {
        if (p.kind === 'tilt' || p.kind === 'wheel' || p.kind === 'tyre' || p.kind === 'hub') continue;
        if (!(p.l > 0.015 && p.w > 0.015 && p.h > 0.015)) continue;
        const surf = p.kind === 'bed' || p.kind === 'bench' || p.kind === 'deck' ? 'wood' : 'steel';
        /* (Tailgate 7.58) a tailgate let down hangs below the floor on its hinges, out of the way of what comes off over the
           tail (drawn so, gl-lorries.js; not a box things meet) */
        if (p.kind === 'tailgate' && v.tailDown) continue;
        out.push([p.x - p.l / 2, p.x + p.l / 2, p.y - p.w / 2, p.y + p.w / 2, p.z - p.h / 2, p.z + p.h / 2, surf, p.kind]);
      }
      return out;
    }
    const b = v._ch, cls = b ? b.cls : (sim.vehicleClass ? sim.vehicleClass(v) : null) || {};
    const L = (b ? b.L : v.w || cls.w || 4.6), B = (b ? b.B : v.d || cls.d || 2.6), H = (b ? b.H : v.h || cls.h || 2);
    const roof = b && b.roof ? b.roof : H;
    /* (Room aboard) a hull whose class gives its shape (vehicles.ts thingBody: the Mule's cab, bonnet and deck) is met as
       that shape, so what rides on its deck rests on the deck; any other, by the box of it */
    /* (Armed by hand 7.254) or its own (a jet on her stand: airbase.ts jetBody) */
    const body = v.thingBody || cls.thingBody;
    if (body) for (const p of body) out.push(p.slice());
    else out.push([-0.5 * L, 0.5 * L, -0.5 * B, 0.5 * B, 0.08, roof, 'steel', 'hull']);
    if (!cls.noTurret && cls.turretW && cls.turretH && !cls.tug) {
      const tz = cls.turretZ || H * 0.8;
      out.push([-cls.turretW / 2, cls.turretW / 2, -cls.turretD / 2, cls.turretD / 2, roof, tz + cls.turretH, 'steel', 'turret']);
    }
    return out;
  }
  /* the bounds of a hull's parts in its own frame */
  function boundsOf(parts       )           {
    const b = [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity];
    for (const p of parts) { b[0] = Math.min(b[0], p[0]); b[1] = Math.max(b[1], p[1]); b[2] = Math.min(b[2], p[2]); b[3] = Math.max(b[3], p[3]); b[4] = Math.min(b[4], p[4]); b[5] = Math.max(b[5], p[5]); }
    return b;
  }
  /* The hull's frame at share f of the step (0 its start, 1 its end): the datum into H.o, the attitude into H.R. */
  function hullAt(H     , f        )       {
    const p0 = H.p0, p1 = H.p1, q0 = H.q0, q1 = H.q1;
    H.o[0] = p0[0] + (p1[0] - p0[0]) * f; H.o[1] = p0[1] + (p1[1] - p0[1]) * f; H.o[2] = p0[2] + (p1[2] - p0[2]) * f;
    const dot = q0[0] * q1[0] + q0[1] * q1[1] + q0[2] * q1[2] + q0[3] * q1[3], s = dot < 0 ? -1 : 1;
    let w = q0[0] + (s * q1[0] - q0[0]) * f, x = q0[1] + (s * q1[1] - q0[1]) * f, y = q0[2] + (s * q1[2] - q0[2]) * f, z = q0[3] + (s * q1[3] - q0[3]) * f;
    const n = 1 / sqrt(w * w + x * x + y * y + z * z); w *= n; x *= n; y *= n; z *= n;
    const R = H.R;
    R[0] = 1 - 2 * (y * y + z * z); R[1] = 2 * (x * y - w * z); R[2] = 2 * (x * z + w * y);
    R[3] = 2 * (x * y + w * z); R[4] = 1 - 2 * (x * x + z * z); R[5] = 2 * (y * z - w * x);
    R[6] = 2 * (x * z - w * y); R[7] = 2 * (y * z + w * x); R[8] = 1 - 2 * (x * x + y * y);
  }
  /* the hull's velocity at a world point (the datum's velocity and its turn about the datum) */
  const HV = [0, 0, 0];
  function hullVel(H     , x        , y        , z        )           {
    const rx = x - H.o[0], ry = y - H.o[1], rz = z - H.o[2], om = H.om;
    HV[0] = H.vel[0] + om[1] * rz - om[2] * ry; HV[1] = H.vel[1] + om[2] * rx - om[0] * rz; HV[2] = H.vel[2] + om[0] * ry - om[1] * rx;
    return HV;
  }

  /* ---- a contact ------------------------------------------------------------------------------------------------------

     Point i of t is depth d (m) into something whose face has the outward normal n, moving at u there. Its spring pushes
     at once, N = k d along n (never pulling), with a quarter of the body (fewer for a kind that stands on many points)
     ringing at the kind's f; along the face, the bristle anchored where the point first touched (on whatever it touched,
     which may be moving), held to mu N. Both go into t's sums and are returned, for whatever was pushed back. Their
     dampers are not forces here: each is an impulse worked out after the substep's velocities (damp, below), implicitly,
     so it takes out at most the speed there is however many points touch. Explicit, a crate under two others, held
     between the ground's springs and theirs, rocked itself awake at 0.44 rad/s (the dampers of all its points together
     overshot in a 1/240 s substep).
     `kind` and `host` say what it touched (the anchor follows that); `ms` the mass that rings (t's, or the pair's);
     `other` a thing pushed back (its damper shared), `H` a hull (its share kept for the chassis). */
  const CF = [0, 0, 0];
  /* the substep's contacts, for the dampers */
  const CT        = []; let NCT = 0;
  function contact(t     , i        , x        , y        , z        , nx        , ny        , nz        , d        ,
    ux        , uy        , uz        , mu        , ms        , kind        , host     , h        , first         ,
    other     , H     )           {
    const K = t.K, w = 2 * Math.PI * K.f, share = ms / (K.share || 4);
    /* PUT DOWN IN IT. The spring bears on no more than DEEP of the depth, and it stops pushing a point already leaving
       faster than OUT: a thing put down partly inside another (a load laid across a bench, a body made where a wall is)
       is let out of it, never fired out (a drum laid 8 cm into a lorry's bench was thrown off at tens of metres a second
       and the page stopped). A thing bouncing off a floor leaves it slower than OUT: its own landings are untouched. */
    const vq = velAt(t, x, y, z), vout = (vq[0] - ux) * nx + (vq[1] - uy) * ny + (vq[2] - uz) * nz;
    const k = share * w * w, N = k * Math.min(d, TH.deep) * (vout > TH.out ? Math.max(0, 1 - (vout - TH.out) / 0.5) : 1);
    if (!(N > 0)) { CF[0] = CF[1] = CF[2] = 0; if (first) t.ah[i] = 0; return CF; }
    const kt = TH.bristle.k * k, lim = mu * N;
    let fx = 0, fy = 0, fz = 0;
    if (first) {
      /* along the face: the bristle's spring, anchored on what the point first touched */
      const a = t.anc, j = 3 * i;
      if (t.ah[i] !== kind || t.ao[i] !== host) { a[j] = x; a[j + 1] = y; a[j + 2] = z; t.ah[i] = kind; t.ao[i] = host; }
      /* (Small things in the hand) a ball's touching point runs round it as it rolls: its bristle is stretched by the slip at the
         point, not by where the point has gone (or a ball could not roll) */
      else if (t.ball > 0) { const b = t.bs; a[j] = x - b[j] - (vq[0] - ux) * h; a[j + 1] = y - b[j + 1] - (vq[1] - uy) * h; a[j + 2] = z - b[j + 2] - (vq[2] - uz) * h; }
      if (kind === 4) t.tk[i] = SUB;
      let sx = x - a[j], sy = y - a[j + 1], sz = z - a[j + 2];
      const sn = sx * nx + sy * ny + sz * nz; sx -= sn * nx; sy -= sn * ny; sz -= sn * nz;
      fx = -kt * sx; fy = -kt * sy; fz = -kt * sz;
      const ft = sqrt(fx * fx + fy * fy + fz * fz);
      if (ft > lim) {
        /* sliding: the force held to mu N, and the bristle's stretch let out to what that holds */
        const sc = lim / ft; fx *= sc; fy *= sc; fz *= sc;
        const ss = sqrt(sx * sx + sy * sy + sz * sz), keep = ss > 0 ? Math.min(1, lim / (kt * ss)) : 1;
        a[j] = x - sx * keep; a[j + 1] = y - sy * keep; a[j + 2] = z - sz * keep;
      }
      if (t.ball > 0) { const b = t.bs; b[j] = x - a[j]; b[j + 1] = y - a[j + 1]; b[j + 2] = z - a[j + 2]; }
    } else {
      /* a second face the same point is against (a corner in the angle of a wall and the ground): it slides on it, its
         friction against the slip, eased in over the first 2 cm/s so it never turns the point back */
      const v = velAt(t, x, y, z), rvx = v[0] - ux, rvy = v[1] - uy, rvz = v[2] - uz, vn = rvx * nx + rvy * ny + rvz * nz;
      const tvx = rvx - vn * nx, tvy = rvy - vn * ny, tvz = rvz - vn * nz;
      const tv = sqrt(tvx * tvx + tvy * tvy + tvz * tvz), sc = tv > 0 ? -lim / Math.max(tv, 0.02) : 0;
      fx = tvx * sc; fy = tvy * sc; fz = tvz * sc;
    }
    CF[0] = N * nx + fx; CF[1] = N * ny + fy; CF[2] = N * nz + fz;
    addAt(t, x, y, z, CF[0], CF[1], CF[2]);
    /* kept for its dampers */
    let C = CT[NCT];
    if (!C) C = CT[NCT] = { t: null, o: null, H: null, u: null, rec: null, x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0, N: 0, ft: 0, mu: 0, cn: 0, ct: 0 };
    NCT++;
    C.t = t; C.o = other; C.H = H; C.u = null; C.rec = null; C.x = x; C.y = y; C.z = z; C.nx = nx; C.ny = ny; C.nz = nz; C.N = N;
    C.ft = sqrt(fx * fx + fy * fy + fz * fz); C.mu = mu;
    C.cn = 2 * K.zeta * share * w; if (t.ball > 0 && d > 0.4 * t.ball) C.cn *= 1 + TH.full * (d / t.ball - 0.4); C.ct = first ? 2 * TH.bristle.zeta * sqrt(kt * share) : 0;
    t.nc++;
    TH.stats.contacts++;
    return CF;
  }
  /* How easily t is moved along the unit (ex, ey, ez) at the world point (x, y, z): 1 / m + (r x e) I^-1 (r x e), in its
     own axes. */
  function invMass(t     , x        , y        , z        , ex        , ey        , ez        )         {
    const R = t.R, rx = x - t.px, ry = y - t.py, rz = z - t.pz;
    const bx = R[0] * rx + R[3] * ry + R[6] * rz, by = R[1] * rx + R[4] * ry + R[7] * rz, bz = R[2] * rx + R[5] * ry + R[8] * rz;
    const nx = R[0] * ex + R[3] * ey + R[6] * ez, ny = R[1] * ex + R[4] * ey + R[7] * ez, nz = R[2] * ex + R[5] * ey + R[8] * ez;
    const ax = by * nz - bz * ny, ay = bz * nx - bx * nz, az = bx * ny - by * nx;
    return t.im + ax * ax / t.Ix + ay * ay / t.Iy + az * az / t.Iz;
  }
  /* An impulse (N s, world) at a world point, into t's velocities at once. */
  function kick(t     , x        , y        , z        , jx        , jy        , jz        )       {
    t.vx += jx * t.im; t.vy += jy * t.im; t.vz += jz * t.im;
    const R = t.R, rx = x - t.px, ry = y - t.py, rz = z - t.pz;
    const tx = ry * jz - rz * jy, ty = rz * jx - rx * jz, tz = rx * jy - ry * jx;
    t.wx += (R[0] * tx + R[3] * ty + R[6] * tz) / t.Ix; t.wy += (R[1] * tx + R[4] * ty + R[7] * tz) / t.Iy; t.wz += (R[2] * tx + R[5] * ty + R[8] * tz) / t.Iz;
  }
  /* The relative velocity at a contact's point: the thing's, less the other thing's, the hull's, or nothing (the ground,
     a standing box, a sleeper). */
  const RV = [0, 0, 0];
  function relVel(C     , u     )           {
    const va = velAt(C.t, C.x, C.y, C.z);
    RV[0] = va[0]; RV[1] = va[1]; RV[2] = va[2];
    if (u) { const vb = velAt(u, C.x, C.y, C.z); RV[0] -= vb[0]; RV[1] -= vb[1]; RV[2] -= vb[2]; }
    else if (C.H) { const hv = hullVel(C.H, C.x, C.y, C.z); RV[0] -= hv[0]; RV[1] -= hv[1]; RV[2] -= hv[2]; }
    else if (C.u) { RV[0] -= C.u._vx || 0; RV[1] -= C.u._vy || 0; }
    return RV;
  }
  /* The dampers, after the substep's spring forces have moved the velocities: each contact in turn takes out a share of
     the speed at its point, along its face's normal and then along the face, by its damper's implicit step,
     j = -v h c / (1 + h c invM), never so much along the normal that the spring's push turns into a pull, never more along
     the face than its grip has left. A sleeper pressed is taken as fixed; a hull is given its share for its next step. */
  function damp(h        )       {
    for (let q = 0; q < NCT; q++) {
      const C = CT[q], t = C.t, u = C.o && !C.o.asleep ? C.o : null, x = C.x, y = C.y, z = C.z, nx = C.nx, ny = C.ny, nz = C.nz;
      let r = relVel(C, u);
      const vn = r[0] * nx + r[1] * ny + r[2] * nz;
      const iM = invMass(t, x, y, z, nx, ny, nz) + (u ? invMass(u, x, y, z, nx, ny, nz) : 0);
      let jn = -vn * h * C.cn / (1 + h * C.cn * iM);
      if (jn < -C.N * h) jn = -C.N * h;
      kick(t, x, y, z, jn * nx, jn * ny, jn * nz);
      if (u) kick(u, x, y, z, -jn * nx, -jn * ny, -jn * nz);
      if (C.H && C.H.m < Infinity) pushHull(C.H, x, y, z, -jn * nx / h, -jn * ny / h, -jn * nz / h, h);
      if (C.rec) { C.rec.jx -= jn * nx; C.rec.jy -= jn * ny; C.rec.jz -= jn * nz; }
      if (!(C.ct > 0)) continue;
      /* along the face: the slip left after that */
      r = relVel(C, u);
      const sn = r[0] * nx + r[1] * ny + r[2] * nz, sx = r[0] - sn * nx, sy = r[1] - sn * ny, sz = r[2] - sn * nz;
      const sp = sqrt(sx * sx + sy * sy + sz * sz);
      if (!(sp > 1e-9)) continue;
      const ex = sx / sp, ey = sy / sp, ez = sz / sp;
      const iT = invMass(t, x, y, z, ex, ey, ez) + (u ? invMass(u, x, y, z, ex, ey, ez) : 0);
      let jt = sp * h * C.ct / (1 + h * C.ct * iT);
      const room = C.mu * (C.N * h + jn) - C.ft * h;
      if (!(room > 0)) continue;
      if (jt > room) jt = room;
      kick(t, x, y, z, -jt * ex, -jt * ey, -jt * ez);
      if (u) kick(u, x, y, z, jt * ex, jt * ey, jt * ez);
      if (C.H && C.H.m < Infinity) pushHull(C.H, x, y, z, jt * ex / h, jt * ey / h, jt * ez / h, h);
      if (C.rec) { C.rec.jx += jt * ex; C.rec.jy += jt * ey; C.rec.jz += jt * ez; }
    }
    NCT = 0;
  }
  /* The anchor of a point touching something that moves is carried with it. */
  function carryAnchor(t     , i        , u          , h        )       {
    const j = 3 * i; t.anc[j] += u[0] * h; t.anc[j + 1] += u[1] * h; t.anc[j + 2] += u[2] * h;
  }

  /* Inside a box (centre (cx, cy, cz) in the frame whose axes are the columns of R, half sizes ha, hb, hc)? Which face it
     came in through: `pref` if it is still in the box it came into by that face (0 to 5: the axis twice, and the side),
     else the face the point was outside of the substep before (lx, ly, lz), the shallowest such; else the shallowest.
     Into IN: the depth along that face's normal, the outward normal (world) and the face. A point stays with the face it
     came in by however deep it goes: a crate meeting a lorry's 4 cm headboard at 3 m/s goes 3.6 cm into it, past its
     middle, and was pushed out of the far side by the nearer face (8 to 15 cm through the board). */
  const IN = { d: 0, nx: 0, ny: 0, nz: 0, f: -1 };
  function inBox(R          , cx        , cy        , cz        , ha        , hb        , hc        ,
    x        , y        , z        , lx        , ly        , lz        , pref         )          {
    const dx = x - cx, dy = y - cy, dz = z - cz;
    const a = R[0] * dx + R[3] * dy + R[6] * dz, b = R[1] * dx + R[4] * dy + R[7] * dz, c = R[2] * dx + R[5] * dy + R[8] * dz;
    const da = ha - abs(a), db = hb - abs(b), dc = hc - abs(c);
    if (!(da > 0 && db > 0 && dc > 0)) return false;
    if (pref != null && pref >= 0) {
      const ax = pref >> 1, sg = (pref & 1) ? -1 : 1, q = ax === 0 ? a : ax === 1 ? b : c, hh = ax === 0 ? ha : ax === 1 ? hb : hc;
      IN.d = hh - sg * q; IN.nx = R[ax] * sg; IN.ny = R[3 + ax] * sg; IN.nz = R[6 + ax] * sg; IN.f = pref;
      return IN.d > 0;
    }
    const ex = lx - cx, ey = ly - cy, ez = lz - cz;
    const a0 = R[0] * ex + R[3] * ey + R[6] * ez, b0 = R[1] * ex + R[4] * ey + R[7] * ez, c0 = R[2] * ex + R[5] * ey + R[8] * ez;
    /* (The mayfly 7.348) the face it was outside of is on the side it was outside ON, and its depth is from that face:
       taken by the side it is on now, a point that passed a thin box's middle in its first substep inside (a 6 mm pane at
       2 m/s, a 4 cm board at 5) was given the far face, and pushed on through with nothing broken. */
    let axis = -1, best = Infinity, s = 0;
    if (abs(a0) >= ha) { const g = a0 >= 0 ? 1 : -1, dd = ha - g * a; if (dd < best) { best = dd; axis = 0; s = g; } }
    if (abs(b0) >= hb) { const g = b0 >= 0 ? 1 : -1, dd = hb - g * b; if (dd < best) { best = dd; axis = 1; s = g; } }
    if (abs(c0) >= hc) { const g = c0 >= 0 ? 1 : -1, dd = hc - g * c; if (dd < best) { best = dd; axis = 2; s = g; } }
    if (axis < 0) {
      if (da <= db && da <= dc) { axis = 0; best = da; } else if (db <= dc) { axis = 1; best = db; } else { axis = 2; best = dc; }
      s = axis === 0 ? (a >= 0 ? 1 : -1) : axis === 1 ? (b >= 0 ? 1 : -1) : (c >= 0 ? 1 : -1);
    }
    IN.d = best; IN.nx = R[axis] * s; IN.ny = R[3 + axis] * s; IN.nz = R[6 + axis] * s; IN.f = axis * 2 + (s > 0 ? 0 : 1);
    return true;
  }
  /* (The mayfly 7.348) A pane is thinner than a quick point's substep: 6 mm of glass, and a point at 1.5 m/s goes 6 mm in
     a 240th of a second, so it was one side of the pane and is the other without ever having been in it. Met, then, if
     its path this substep crosses the pane's middle inside its rectangle, from the side it came (its depth: how far past
     that face it now is); and held, the substep after, while it is still past the face it came in by. */
  function paneHit(R          , cx        , cy        , cz        , ha        , hb        , hc        ,
    x        , y        , z        , lx        , ly        , lz        , pref        )          {
    const ax = ha <= hb ? 0 : 1, ot = 1 - ax, ht = ax === 0 ? ha : hb, ho = ax === 0 ? hb : ha;
    const dx = x - cx, dy = y - cy, dz = z - cz, ex = lx - cx, ey = ly - cy, ez = lz - cz;
    const q1 = R[ax] * dx + R[3 + ax] * dy + R[6 + ax] * dz, p1 = R[ot] * dx + R[3 + ot] * dy + R[6 + ot] * dz, r1 = R[2] * dx + R[5] * dy + R[8] * dz;
    let sg        ;
    if (pref >= 0 && (pref >> 1) === ax) {
      sg = (pref & 1) ? -1 : 1;
      if (abs(p1) > ho || abs(r1) > hc) return false;
    } else {
      const q0 = R[ax] * ex + R[3 + ax] * ey + R[6 + ax] * ez;
      if (!(q0 * q1 < 0)) return false;
      const p0 = R[ot] * ex + R[3 + ot] * ey + R[6 + ot] * ez, r0 = R[2] * ex + R[5] * ey + R[8] * ez, s = q0 / (q0 - q1);
      if (abs(p0 + (p1 - p0) * s) > ho || abs(r0 + (r1 - r0) * s) > hc) return false;
      sg = q0 > 0 ? 1 : -1;
    }
    IN.d = ht - sg * q1; IN.nx = R[ax] * sg; IN.ny = R[3 + ax] * sg; IN.nz = R[6 + ax] * sg; IN.f = ax * 2 + (sg > 0 ? 0 : 1);
    return IN.d > 0;
  }
  /* The face point i of t keeps for the box (host, part) it is in, if it was in that box the substep before; -1, none. */
  function prefOf(t     , i        , host     , part        )         {
    return t.fh[i] === host && t.fq[i] === part && t.fk[i] === SUB - 1 ? t.ff[i] : -1;
  }
  function keepFace(t     , i        , host     , part        )       { t.fh[i] = host; t.fq[i] = part; t.ff[i] = IN.f; t.fk[i] = SUB; }
  /* Inside a drum (its axis R's third column, centre (cx, cy, cz), radius r, half height hc)? The rim's side or an end,
     by the way it came in, as for a box. */
  function inDrum(R          , cx        , cy        , cz        , r        , hc        ,
    x        , y        , z        , lx        , ly        , lz        )          {
    const dx = x - cx, dy = y - cy, dz = z - cz;
    const a = R[0] * dx + R[3] * dy + R[6] * dz, b = R[1] * dx + R[4] * dy + R[7] * dz, c = R[2] * dx + R[5] * dy + R[8] * dz;
    const rr = sqrt(a * a + b * b), dr = r - rr, dc = hc - abs(c);
    if (!(dr > 0 && dc > 0)) return false;
    const ex = lx - cx, ey = ly - cy, ez = lz - cz, c0 = R[2] * ex + R[5] * ey + R[8] * ez;
    const end = abs(c0) >= hc && (dc < dr || !(sqrt((R[0] * ex + R[3] * ey + R[6] * ez) ** 2 + (R[1] * ex + R[4] * ey + R[7] * ez) ** 2) >= r)) ? true : dc < dr;
    if (end) { const s = c >= 0 ? 1 : -1; IN.d = dc; IN.nx = R[2] * s; IN.ny = R[5] * s; IN.nz = R[8] * s; }
    else { const ia = rr > 1e-9 ? a / rr : 1, ib = rr > 1e-9 ? b / rr : 0; IN.d = dr; IN.nx = R[0] * ia + R[1] * ib; IN.ny = R[3] * ia + R[4] * ib; IN.nz = R[6] * ia + R[7] * ib; }
    return true;
  }

  /* ---- one substep for one thing: the ground, the boxes, the hulls ----------------------------------------------------- */

  const AXES = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  /* (Boxes that turn 7.65) a turned box's own axes (its x, its y, up), for inBox */
  const TURN = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function axesOf(b     )           { if (!b.yaw) return AXES; const c = b.yc !== undefined ? b.yc : DM.cos(b.yaw), s = b.ys !== undefined ? b.ys : DM.sin(b.yaw); TURN[0] = c; TURN[1] = -s; TURN[3] = s; TURN[4] = c; return TURN; }
  const BHX = SIM.boxHalfX, BHY = SIM.boxHalfY;
  /* the substeps counted, for the anchors on things (a point's anchor on a thing lasts while it keeps touching it) */
  let SUB = 0;
  /* (The mayfly 7.348) the panes one thing is on this substep, and its push on each (N) */
  const PANES        = [], PANEN           = [];
  function touchWorld(sim     , t     , h        , f        )       {
    /* (The mayfly 7.348) a thing in flight with no box and no hull near it, and the ground's plane under it further below
       than it reaches (its own radius down the slope, and 0.3 m for what the plane does not know), touches nothing:
       its points are not asked. A hundred of them in the air cost their forces and little else. */
    if (t.aloft && !t.near.length && !t.hulls.length) {
      const zc = t.gz - ((t.px - t.gpx) * t.gnx + (t.py - t.gpy) * t.gny) / t.gnz;
      if (t.pz - t.rad - zc > 0.3 + t.rad * sqrt(Math.max(0, 1 - t.gnz * t.gnz)) / Math.max(0.2, t.gnz)) return;
    }
    const n = t.n, last = t.last;
    PANES.length = 0; PANEN.length = 0;
    for (let i = 0; i < n; i++) {
      const p = world(t, i), x = p[0], y = p[1], z = p[2], j = 3 * i;
      const lx = last[j], ly = last[j + 1], lz = last[j + 2];
      let touched = false;
      /* the ground: the plane under the thing (its height where it was read, carried along its slope to the point); a
         long thing (a rifle, a table) reads the height under each point, with the plane's slope: a metre of rifle across a
         crater's side lay 5 cm into it on one plane. (Small things in the hand) And so does a small one a hand long: a knife came to rest up to 5 cm in the
         ground of a bank, a hatchet out of sight in it */
      const zg = (t.rad > 0.3 || t.rad >= 0.1 && (t.geo || t.rad < TH.slight)) && sim.heightAt ? sim.heightAt(x, y) : t.gz - ((x - t.gpx) * t.gnx + (y - t.gpy) * t.gny) / t.gnz;
      const d = (zg - z) * t.gnz;
      if (d > 0) { contact(t, i, x, y, z, t.gnx, t.gny, t.gnz, d, 0, 0, 0, t.gmu, t.m, 1, null, h, true, null, null); touched = true; }
      /* the battle's standing boxes */
      const L = t.near;
      for (let k = 0; k < L.length; k += 2) {
        const o = L[k], b = L[k + 1];
        if (o.pane && !(o.hp > 0)) continue;     // (The mayfly 7.348) a pane this thing has just broken
        const pf = prefOf(t, i, o, -1);
        if (!inBox(axesOf(b), b.x, b.y, b.z + b.h / 2, b.w / 2, b.d / 2, b.h / 2, x, y, z, lx, ly, lz, pf) &&
          !(o.pane && paneHit(axesOf(b), b.x, b.y, b.z + b.h / 2, b.w / 2, b.d / 2, b.h / 2, x, y, z, lx, ly, lz, pf))) continue;
        keepFace(t, i, o, -1);
        const mu = gripOf(t)[surfOf(o.material)] || 0.5;
        const n0 = NCT;
        contact(t, i, x, y, z, IN.nx, IN.ny, IN.nz, IN.d, 0, 0, 0, mu, t.m, 2, o, h, !touched, null, null);
        /* (The mayfly 7.348) a pane struck. It breaks under a steady push (every point of the thing on it this substep
           together: two corners a hand apart load it as one) of more than the glass bears (paneLoad); or under a blow.
           A thing arriving at v on a plate of stiffness k is stopped by the plate's own spring, and the most that
           spring pushes back is F = v sqrt(k m), m the mass behind the point along the blow (the thing's own spring is a
           landing leg's, far softer than steel on glass, and would call every blow gentle). Glass bears about twice
           its steady load for the milliseconds of a blow. The thing goes on through what is left of the step. */
        if (o.pane && NCT > n0) {
          const C = CT[NCT - 1], vq = velAt(t, x, y, z), vin = -(vq[0] * C.nx + vq[1] * C.ny + vq[2] * C.nz);
          let q = PANES.indexOf(o);
          if (q < 0) { q = PANES.length; PANES.push(o); PANEN.push(0); }
          PANEN[q] += C.N;
          const bear = paneLoad(o), blow = vin > 0 ? vin * sqrt(paneStiff(o) / invMass(t, x, y, z, C.nx, C.ny, C.nz)) : 0;
          if (PANEN[q] > bear || blow > TH.pane.blow * bear) {
            o.hp = 0; TH.stats.panes = (TH.stats.panes || 0) + 1;
            if (sim.structureFell) sim.structureFell(o);
            continue;
          }
        }
        touched = true;
      }
      /* the hulls near: their parts near the thing, where the hull is at this moment of the step */
      const HL = t.hulls;
      for (let k = 0; k < HL.length; k++) {
        const H = HL[k], R = H.R, ox = H.o[0], oy = H.o[1], oz = H.o[2];
        const parts = t.hparts && t.hparts[k] ? t.hparts[k] : H.parts;
        for (let q = 0; q < parts.length; q++) {
          const pt = parts[q];
          /* where the point was the substep before, carried with the hull (a lorry moves 5 cm a substep at 43 km/h) */
          const uL = hullVel(H, lx, ly, lz), mx = lx + uL[0] * h, my = ly + uL[1] * h, mz = lz + uL[2] * h;
          const bx = (pt[0] + pt[1]) / 2, by = (pt[2] + pt[3]) / 2, bz = (pt[4] + pt[5]) / 2;
          const cx = ox + R[0] * bx + R[1] * by + R[2] * bz, cy = oy + R[3] * bx + R[4] * by + R[5] * bz, cz = oz + R[6] * bx + R[7] * by + R[8] * bz;
          if (!inBox(R, cx, cy, cz, (pt[1] - pt[0]) / 2, (pt[3] - pt[2]) / 2, (pt[5] - pt[4]) / 2, x, y, z, mx, my, mz, prefOf(t, i, H.v, q))) continue;
          keepFace(t, i, H.v, q);
          const u = hullVel(H, x, y, z), ux = u[0], uy = u[1], uz = u[2];
          const mu = gripOf(t)[pt[6]] || 0.45;
          if (!touched && t.ah[i] === 3 && t.ao[i] === H.v) carryAnchor(t, i, HV, h);
          const ms = H.m < Infinity ? t.m * H.m / (t.m + H.m) : t.m;
          const F = contact(t, i, x, y, z, IN.nx, IN.ny, IN.nz, IN.d, ux, uy, uz, mu, ms, 3, H.v, h, !touched, null, H);
          if (H.m < Infinity && (F[0] || F[1] || F[2])) {
            /* the hull is given the spring along the face as a spring (pushSpring), and what is along the face as the
               push it was */
            const C = CT[NCT - 1], N = C.N, d = IN.d;
            pushHull(H, x, y, z, -(F[0] - N * C.nx), -(F[1] - N * C.ny), -(F[2] - N * C.nz), h);
            pushSpring(H, x, y, z, C.nx, C.ny, C.nz, d, N / Math.min(d, TH.deep), h);
          }
          t.onHull = H;
          touched = true;
          break;
        }
      }
      /* a point touching nothing of the world keeps its anchor on a thing only if it touched it the substep before */
      if (!touched && !(t.ah[i] === 4 && t.tk[i] === SUB - 1)) t.ah[i] = 0;
    }
  }
  /* (The mayfly 7.348) What a pane bears from a thing pressed on it at a point (N): a plate held at its edges under a
     load on a small patch at its middle, sigma = 3 P / (2 pi t^2) ((1 + nu) ln(2 a / (pi r0)) + beta) (Timoshenko), so
     P = sigma 2 pi t^2 / (3 k) with k about 5 for a corner or a foot (r0 2 cm) on a pane a metre across: 6 mm of
     glass at 40 MPa bears some 600 N. A crate swung into a window goes through it; a rifle laid against it does not. */
  function paneLoad(o     )         {
    const G = TH.pane, t = Math.min(o.w, o.d);
    return G.sigma * 2 * Math.PI * t * t / (3 * G.patch);
  }
  /* How stiff a pane is to a push at its middle (N/m): a plate held at its edges, k = D / (c a^2), D = E t^3 / (12 (1 -
     nu^2)) its bending stiffness, a its shorter side, c 0.0116 for a square one (Timoshenko). 6 mm by 1.1 m: 1,390 N m
     and 99 kN/m, so 9 kg arriving at 1.3 m/s is the 1,200 N that breaks it, 72 kg at 0.45 m/s, a 0.4 kg grenade at 6. */
  function paneStiff(o     )         {
    const G = TH.pane, t = Math.min(o.w, o.d), a = Math.max(0.2, Math.min(Math.max(o.w, o.d), o.h));
    return G.E * t * t * t / (12 * (1 - G.nu * G.nu)) / (G.plate * a * a);
  }
  /* Where each point is now, kept for the next substep's "which face did it come in by" (after the pairs, which read the
     same). */
  function keepLast(t     )       {
    const last = t.last;
    for (let i = 0; i < t.n; i++) { const p = world(t, i), j = 3 * i; last[j] = p[0]; last[j + 1] = p[1]; last[j + 2] = p[2]; }
  }
  /* What a thing pushes on a hull, kept in the hull's own frame for the chassis's next step (the point from the datum,
     the force along its axes), as a share of the step: the push applied over the next step is the mean of this one's. */
  function pushHull(H     , x        , y        , z        , fx        , fy        , fz        , h        )       {
    const R = H.R, dx = x - H.o[0], dy = y - H.o[1], dz = z - H.o[2], w = h / (H.dt || h);
    const bx = R[0] * dx + R[3] * dy + R[6] * dz, by = R[1] * dx + R[4] * dy + R[7] * dz, bz = R[2] * dx + R[5] * dy + R[8] * dz;
    const gx = R[0] * fx + R[3] * fy + R[6] * fz, gy = R[1] * fx + R[4] * fy + R[7] * fz, gz = R[2] * fx + R[5] * fy + R[8] * fz;
    H.next.push(bx, by, bz, gx * w, gy * w, gz * w);
  }
  /* A thing's spring against a hull's face, kept for the chassis's next step as a spring and not as the push it gave: the
     point's place on the hull (its frame), where that was in the world, the face's normal (its frame), the depth and the
     spring's stiffness, as a share of the step. The chassis reads it from where the hull is at each of its own substeps
     (riders), so the hull feels at once how far it has pressed in. Kept as a push it was felt a step late, and a spring
     felt late pushes a body on the way it is already going (its force is the one for where the body was): a gun truck
     stopped against a sandbag wall rocked on it at 3 to 9 cm/s for good, 30 to 45 of the wall's bags were never still
     enough to sleep, and the battle ran 20 times slower (test-fieldkit-31's battle on Lie of the land 7.61, whose drains
     put the truck there). The thing's own place is still the one of its last step: for the hull the thing stands still
     while it moves, which takes speed out and never puts it in. */
  function pushSpring(H     , x        , y        , z        , nx        , ny        , nz        , d        , k        , h        )       {
    const R = H.R, dx = x - H.o[0], dy = y - H.o[1], dz = z - H.o[2], w = h / (H.dt || h);
    const bx = R[0] * dx + R[3] * dy + R[6] * dz, by = R[1] * dx + R[4] * dy + R[7] * dz, bz = R[2] * dx + R[5] * dy + R[8] * dz;
    const gx = R[0] * nx + R[3] * ny + R[6] * nz, gy = R[1] * nx + R[4] * ny + R[7] * nz, gz = R[2] * nx + R[5] * ny + R[8] * nz;
    const L = H.next, Sp = L.spr || (L.spr = []);
    Sp.push(bx, by, bz, x, y, z, gx, gy, gz, d, k * w);
  }

  /* (Small things in the hand) whether ball t, going as it goes, comes to u's box within dt: its way in the box's own axes between each pair of faces, the box as much larger as the ball is */
  function comesTo(u     , t     , dt        )          {
    const R = u.R, b = u.box, dx = t.px - u.px, dy = t.py - u.py, dz = t.pz - u.pz, wx = t.vx - u.vx, wy = t.vy - u.vy, wz = t.vz - u.vz; let a = 0, e = dt;
    for (let k = 0; k < 3; k++) {
      const p = R[k] * dx + R[3 + k] * dy + R[6 + k] * dz - b[3 + k], v = R[k] * wx + R[3 + k] * wy + R[6 + k] * wz, h = b[k === 1 && u.K.shape === 'drum' ? 0 : k] + t.ball + 0.02;
      if (abs(v) < 1e-9) { if (abs(p) > h) return false; continue; }
      const s = (-h - p) / v, q = (h - p) / v; a = Math.max(a, Math.min(s, q)); e = Math.min(e, Math.max(s, q)); if (a > e) return false;
    }
    return true;
  }

  /* ---- two things --------------------------------------------------------------------------------------------------- */

  /* t's points against u's box (or drum), u pushed back at the same point. */
  function touchPair(t     , u     , h        )         {
    /* (Small things in the hand) a ball and another thing meet at the ball's nearest point to it, once, from the ball's side */
    if (t.ball > 0) return S.ballPair && !(u.ball > 0 && t.id > u.id) ? S.ballPair(t, u, h, contact, addAt, velAt, gripOf(t)[stuff(u)] || 0.5) : 0;
    if (u.ball > 0) return 0;
    const R = u.R, bo = u.box, cx = u.px + R[0] * bo[3] + R[1] * bo[4] + R[2] * bo[5], cy = u.py + R[3] * bo[3] + R[4] * bo[4] + R[5] * bo[5],
      cz = u.pz + R[6] * bo[3] + R[7] * bo[4] + R[8] * bo[5];
    /* the pair rings on the lighter of the two (stiffer than their reduced mass, so a stack does not sink into itself; the
       dampers are implicit, and the lighter one's quarter at f is what its substep holds) */
    const ms = Math.min(t.m, u.m), drum = u.K.shape === 'drum';
    /* none of t's points is in u's box unless the box round t's points (pb) reaches u's box along each of u's axes: in a
       wall of sacks most of a sack's pairs are a course above or below it, or the next row, and are passed here without
       their points being walked (the answer is the same, to the bit) */
    const tb = t.pb, Rt = t.R;
    const qx = t.px + Rt[0] * tb[3] + Rt[1] * tb[4] + Rt[2] * tb[5] - cx, qy = t.py + Rt[3] * tb[3] + Rt[4] * tb[4] + Rt[5] * tb[5] - cy,
      qz = t.pz + Rt[6] * tb[3] + Rt[7] * tb[4] + Rt[8] * tb[5] - cz;
    for (let k = 0; k < 3; k++) {
      const ax = R[k], ay = R[3 + k], az = R[6 + k], hu = k === 2 ? bo[2] : k === 1 && !drum ? bo[1] : bo[0];
      const ht = tb[0] * abs(ax * Rt[0] + ay * Rt[3] + az * Rt[6]) + tb[1] * abs(ax * Rt[1] + ay * Rt[4] + az * Rt[7]) + tb[2] * abs(ax * Rt[2] + ay * Rt[5] + az * Rt[8]);
      if (abs(qx * ax + qy * ay + qz * az) > hu + ht) return 0;
    }
    const mu = gripOf(t)[stuff(u)] || 0.5;
    let hits = 0;
    for (let i = 0; i < t.n; i++) {
      const p = world(t, i), x = p[0], y = p[1], z = p[2], j = 3 * i;
      /* where the point was the substep before, carried with u */
      const uL = velAt(u, t.last[j], t.last[j + 1], t.last[j + 2]), lx = t.last[j] + uL[0] * h, ly = t.last[j + 1] + uL[1] * h, lz = t.last[j + 2] + uL[2] * h;
      /* (Each hand) a thing of its own geometry is met at its faces, not at the box round it (solids.ts) */
      const inside = u.geo && S.solidInside ? S.solidInside(u, x, y, z, lx, ly, lz, IN)
        : drum ? inDrum(R, cx, cy, cz, bo[0], bo[2], x, y, z, lx, ly, lz)
        : inBox(R, cx, cy, cz, bo[0], bo[1], bo[2], x, y, z, lx, ly, lz, prefOf(t, i, u, -2));
      if (!inside) continue;
      if (!drum && !u.geo) keepFace(t, i, u, -2);
      const uv = velAt(u, x, y, z), ux = uv[0], uy = uv[1], uz = uv[2];
      /* the bristle only where the point touches nothing else this substep (the world's faces came first) */
      const first = t.ah[i] === 0 || t.ah[i] === 4;
      if (first && t.ah[i] === 4 && t.ao[i] === u) { const j3 = 3 * i; t.anc[j3] += ux * h; t.anc[j3 + 1] += uy * h; t.anc[j3 + 2] += uz * h; }
      const F = contact(t, i, x, y, z, IN.nx, IN.ny, IN.nz, IN.d, ux, uy, uz, mu, ms, 4, u, h, first, u, null);
      if (F[0] || F[1] || F[2]) {
        addAt(u, x, y, z, -F[0], -F[1], -F[2]);
        if (u.asleep) {
          /* a sleeper struck (the point coming into it faster than a touch) or pressed harder than the presser's own weight
             and a share of the sleeper's is woken: a thing put down on it gently leaves it asleep */
          const Fn = abs(F[0] * IN.nx + F[1] * IN.ny + F[2] * IN.nz), pv = velAt(t, x, y, z);
          const into = -((pv[0] - ux) * IN.nx + (pv[1] - uy) * IN.ny + (pv[2] - uz) * IN.nz);
          /* a bag set in a wall is woken only by a blow (a bag laid beside it, coming down at the speed of a man's hands, is
             not one) */
          const laid = !!u.slot, vLim = laid ? 1.0 : TH.touch.v, fLim = laid ? 3 * (u.m + t.m) * TH.g : TH.touch.f * u.m * TH.g + t.m * TH.g;
          /* (a push is a thing moving into it: one that is itself all but still, slower at that point than a sleeper may
             be, is a load leaning on it, however hard, and pressed from above, by its top face, it is pressed onto what
             holds it up. In a heap the sack above passes down the weight of every sack over it, and a sack wedged
             between two carries more than its weight sideways: the sleepers were woken by the heap's own standing loads
             as each fell asleep, and 13 sacks of a wall a gun truck had knocked about slept and woke by turns to the end
             of the battle, Lie of the land 7.61) */
          const rv2 = (pv[0] - ux) ** 2 + (pv[1] - uy) ** 2 + (pv[2] - uz) ** 2;
          if (into > vLim || Fn > fLim && rv2 > TH.sleep.v * TH.sleep.v && !(IN.nz > 0.7)) u.wakeNow = true;
        }
      }
      hits++;
    }
    return hits;
  }

  /* (Small things in the hand) TWO FLAT-SIDED SHAPES, by the patch they press on each other over (solids.ts polyMeet: its
     places, how deep each is, the way across it). Its places come and go as the one turns on the other, so what keeps them
     from sliding is kept for the patch and not for each place: how far it is stretched along the face (z, m) and how far it
     is twisted about the way across it (a, rad), both let out when together they ask for more than its grip gives,
         (F / mu N)^2 + (T / (mu N r))^2 <= 1        F along the face (N), T the twist (N m), r how far from its middle it
     presses, on average (m): why a cube on a cube is easier turned while it is pushed. */
  const PV = Array.from({ length: 24 }, () => 0);
  function pairPatch(t     , u     , h        )         {
    let q      = null;
    if (t.pr) for (const e of t.pr) if (e.a === u || e.b === u) { q = e; break; }
    if (q && q.a === u) { const s = t; t = u; u = s; }        // (z is a's slip on b)
    const M = S.polyMeet(t, u, SUB, h, velAt, q && q.sub >= SUB - 1 ? q.key : -1);
    if (!M) return 0;
    if (!q) {
      q = { a: t, b: u, sub: -9, key: -1, z: [0, 0, 0], tw: 0 };
      for (const s of [t, u]) { if (!s.pr) s.pr = []; for (let i = s.pr.length - 1; i >= 0; i--) if (s.pr[i].sub < SUB - 1) s.pr.splice(i, 1); s.pr.push(q); }
    }
    if (q.sub < SUB - 1) { q.z[0] = q.z[1] = q.z[2] = 0; q.tw = 0; }
    q.sub = SUB; q.key = M.key;
    const K = t.K, w = 2 * Math.PI * Math.min(K.f, u.K.f), zeta = Math.min(K.zeta, u.K.zeta), ms = Math.min(t.m, u.m), mu = gripOf(t)[stuff(u)] || 0.5;
    /* as stiff over all its places as one of them standing on six of its own points */
    const c = M.c, share = 1.5 * ms / c, k = share * w * w, n = M.n, nx = n[0], ny = n[1], nz = n[2];
    let N = 0, X = 0, Y = 0, Z = 0, into = 0;
    for (let i = 0; i < c; i++) {
      const p = M.P[i], v = velAt(t, p[0], p[1], p[2]), a = v[0], b = v[1], d = v[2], o = velAt(u, p[0], p[1], p[2]), out = (a - o[0]) * nx + (b - o[1]) * ny + (d - o[2]) * nz;
      const f = k * Math.min(M.D[i], TH.deep) * (out > TH.out ? Math.max(0, 1 - (out - TH.out) / 0.5) : 1);
      PV[i] = f; N += f; X += f * p[0]; Y += f * p[1]; Z += f * p[2]; if (-out > into) into = -out;
    }
    if (!(N > 0)) return 0;
    X /= N; Y /= N; Z /= N;
    let r1 = 0, r2 = 0; for (let i = 0; i < c; i++) { const p = M.P[i], e = (p[0] - X) ** 2 + (p[1] - Y) ** 2 + (p[2] - Z) ** 2; r1 += PV[i] * sqrt(e); r2 += PV[i] * e; } r1 /= N; r2 /= N;
    /* its slip and its twist since the last substep */
    const v = velAt(t, X, Y, Z), v0 = v[0], v1 = v[1], v2 = v[2], o = velAt(u, X, Y, Z), sx = v0 - o[0], sy = v1 - o[1], sz = v2 - o[2], z = q.z;
    const W = (s     ) => { const R = s.R; return nx * (R[0] * s.wx + R[1] * s.wy + R[2] * s.wz) + ny * (R[3] * s.wx + R[4] * s.wy + R[5] * s.wz) + nz * (R[6] * s.wx + R[7] * s.wy + R[8] * s.wz); };
    z[0] += sx * h; z[1] += sy * h; z[2] += sz * h; const e = z[0] * nx + z[1] * ny + z[2] * nz; z[0] -= e * nx; z[1] -= e * ny; z[2] -= e * nz; q.tw += (W(t) - W(u)) * h;
    const kt = TH.bristle.k * k * c, lim = mu * N; let fx = -kt * z[0], fy = -kt * z[1], fz = -kt * z[2], T = r2 > 1e-10 ? -kt * r2 * q.tw : 0;
    const ask = sqrt((fx * fx + fy * fy + fz * fz) / (lim * lim) + (r1 > 1e-5 ? (T / (lim * r1)) ** 2 : 0));
    if (ask > 1) { const s = 1 / ask; fx *= s; fy *= s; fz *= s; T *= s; z[0] *= s; z[1] *= s; z[2] *= s; q.tw *= s; }
    for (let i = 0; i < c; i++) {
      const p = M.P[i], s = PV[i] / N, g = r2 > 1e-10 ? T / r2 * s : 0, x = p[0], y = p[1], zz = p[2], rx = x - X, ry = y - Y, rz = zz - Z;
      const ax = fx * s + g * (ny * rz - nz * ry), ay = fy * s + g * (nz * rx - nx * rz), az = fz * s + g * (nx * ry - ny * rx), f = PV[i];
      if (!(f > 0)) continue;
      addAt(t, x, y, zz, f * nx + ax, f * ny + ay, f * nz + az); addAt(u, x, y, zz, -f * nx - ax, -f * ny - ay, -f * nz - az);
      let C = CT[NCT]; if (!C) C = CT[NCT] = { t: null, o: null, H: null, u: null, rec: null, x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0, N: 0, ft: 0, mu: 0, cn: 0, ct: 0 }; NCT++;
      C.t = t; C.o = u; C.H = null; C.u = null; C.rec = null; C.x = x; C.y = y; C.z = zz; C.nx = nx; C.ny = ny; C.nz = nz; C.N = f; C.ft = sqrt(ax * ax + ay * ay + az * az); C.mu = mu;
      C.cn = 2 * zeta * share * w; C.ct = 2 * TH.bristle.zeta * sqrt(TH.bristle.k * k * share);
      t.nc++; u.nc++; TH.stats.contacts++;
    }
    /* a sleeper struck, or pushed harder than its presser's weight by one that is moving, wakes; one pressed from above does not (as touchPair) */
    const s = u.asleep ? u : t.asleep ? t : null;
    if (s) { const b = s === u ? t : u, up = s === u ? nz : -nz, rv = sx * sx + sy * sy + sz * sz; if (into > TH.touch.v || N > TH.touch.f * s.m * TH.g + b.m * TH.g && rv > TH.sleep.v * TH.sleep.v && !(up > 0.7)) s.wakeNow = true; }
    return c;
  }

  /* ---- (piece D) things that strike men ---------------------------------------------------------------------------------

     A man is a body too, to a moving thing: his trunk and legs as a rod with a man's thickness round it, upright from his
     feet to the top of his head when he stands, shorter crouched, and lying along his length when he is down. A point of
     a thing inside him is pushed out as from anything else, at the pair's mass (a crate's 30 kg against his 80 to 110 with
     his kit), and he takes the equal and opposite push: at the height it struck him, through his body's own answer to a
     blow (body.js bodyImpulse, the inverted pendulum about his ankles: a push at his knees moves his centre less than one
     at his chest), so his balance (men-balance.js) decides whether he staggers or goes down. A thing coming into him
     faster than a nudge also hurts him where it lands, by the energy it brings, E = 1/2 mu v^2 (mu the pair's mass, v the
     speed it closes at): a sliding crate at his shins, a rifle falling on his helmet, a thrown sandbag in his chest. The
     energy a region takes for a wound of severity one (the battle's serious blunt wound), EST from the blunt-impact
     literature's bands: the head under a helmet 150 J (a combat helmet keeps a 50 to 70 J blow to a knock; a bare skull fractures
     from about 40 J on a small area), the chest 300 J (ribs), the legs 200 J (a tibia from 100 to 200 J); under a quarter
     of that, a bruise the battle does not count. The man who holds a thing is never struck by it.
     (Off his feet 7.78) A blow to the head is a blow to the head whatever gave it: the melee's own 300 J for the head
     (melee-contact.js meleeWoundMan: what a padded helmet's lining keeps taken off first), not a second figure of 150 that
     put a man out of the fight from a rifle thrown at 6 m/s (68 J) where a fist of the same energy only hurts him. */
  const STRIKE = { r: 0.2, rProne: 0.18, refJ: { brain: 300, chest: 300, legs: 200 }                          , floor: 0.25, nudge: 1.2, mu: 0.4 };
  TH.strike = STRIKE;
  /* his rod: from A to B (world), and how thick */
  function capsuleOf(sim     , u     )      {
    const g = (sim.heightAt ? sim.heightAt(u.x, u.y) : 0) + (u.z || 0);
    const b = sim.bodyOf ? sim.bodyOf(u) : null, H = b && b.stature ? b.stature : 1.75;
    const ph = u._ph != null ? u._ph : u.posture === 'prone' ? 0.12 : u.posture === 'crouch' ? 0.55 : 1;
    if (ph < 0.3 || u.dead || u.incapacitated) {
      const a = u.angle || 0, c = DM.cos(a) * H * 0.45, s = DM.sin(a) * H * 0.45;
      return { ax: u.x - c, ay: u.y - s, az: g + 0.14, bx: u.x + c, by: u.y + s, bz: g + 0.14, r: STRIKE.rProne, g, H: 0.3, lying: true };
    }
    return { ax: u.x, ay: u.y, az: g + 0.12, bx: u.x, by: u.y, bz: g + H * Math.max(0.5, ph) * 0.95, r: STRIKE.r, g, H: H * Math.max(0.5, ph), lying: false };
  }
  /* the men a thing may meet this step */
  const MEN_OUT           = [];
  function menFor(sim     , t     , reach        , caps               )        {
    const out        = [];
    if (!sim.units || !sim.units.length) return out;
    const r = t.rad + reach + 1.0;
    const ids = sim.menNear ? sim.menNear(t.px, t.py, r, MEN_OUT) : null;
    const L = ids ? ids.map((i        ) => sim.units[i]) : sim.units;
    for (const u of L) {
      if (!u || !u.alive || u.vehicle || u.zombie || u.editorRemoved || u.mounted || u.boarded || u.aboard || u.carried || u.inVehicle) continue;
      if (t.held === u || abs(u.x - t.px) > r || abs(u.y - t.py) > r) continue;
      /* (How to carry anything 7.220) a team's men are its carriers, as the man who holds it is; and the hands that have just
         let it go are not where it strikes (handle.ts leftFor) */
      if (t.team && t.team.some((m     ) => m.u === u && (m.on || (t.teamJob && t.teamJob.phase === 'lifting')))) continue;
      if (t.leftBy && sim.time < t.leftUntil && t.leftBy.indexOf(u) >= 0) continue;
      /* (Take hold 7.43.2) what he has just thrown is on its way out of his hands, not into him */
      if (t.thrownBy === u && sim.time < t.thrownUntil) continue;
      let c = caps.get(u);
      if (!c) { c = capsuleOf(sim, u); caps.set(u, c); }
      if (t.pz - t.rad > Math.max(c.az, c.bz) + c.r + 0.5 || t.pz + t.rad < Math.min(c.az, c.bz) - c.r - 0.5) continue;
      out.push(u);
    }
    return out;
  }
  /* each point of t inside a man: pushed out of him, and he pushed back (kept for the step's end) */
  let TOUCH = 0;                         // (The trial) one count a call: the substep a strike first touched him in
  function touchMen(sim     , t     , h        , caps               )       {
    const M = t.men;
    if (!M || !M.length) return;
    TOUCH++;
    for (const u of M) {
      const c = caps.get(u);
      if (!c) continue;
      const vx = u._vx || 0, vy = u._vy || 0;
      const sx = c.bx - c.ax, sy = c.by - c.ay, sz = c.bz - c.az, ss = sx * sx + sy * sy + sz * sz;
      const Mu = sim.locoMass ? sim.locoMass(u) : 100, ms = t.m * Mu / (t.m + Mu);
      /* (The trial) a man who meets what is at his feet with his foot (contact.ts lowMeet: a man told to go through, the
         player's body, a man stepping sideways or back) is not also a rod pushing it along below his knee: run at, a crate he
         had tripped on was shoved before his shins for eleven metres at his running speed */
      const CMd = S.contactModel, feet = !c.lying && !!CMd && CMd.low > 0 && !!S.contactBlind && S.contactBlind(u) ? c.g + CMd.knee * c.H : -Infinity;
      for (let i = 0; i < t.n; i++) {
        const p = world(t, i), x = p[0], y = p[1], z = p[2];
        let k = ss > 0 ? ((x - c.ax) * sx + (y - c.ay) * sy + (z - c.az) * sz) / ss : 0;
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const qx = c.ax + sx * k, qy = c.ay + sy * k, qz = c.az + sz * k;
        let dx = x - qx, dy = y - qy, dz = z - qz;
        const d = sqrt(dx * dx + dy * dy + dz * dz);
        if (!(d < c.r)) continue;
        if (d > 1e-6) { dx /= d; dy /= d; dz /= d; } else { const a = u.angle || 0; dx = DM.cos(a); dy = DM.sin(a); dz = 0; }
        /* the speed it closes on him at, the first substep of a strike: what it brings */
        const pv = velAt(t, x, y, z), vn = (pv[0] - vx) * dx + (pv[1] - vy) * dy + pv[2] * dz;
        /* (Small things in the hand) ...where it is he that comes at it, and faster than it at him: what comes in low at a man who stands
           there strikes his shins (it went through them) */
        const S0 = t.struck || (t.struck = new Map());
        let rec = S0.get(u);
        if (z < feet) {
          const own = pv[0] * dx + pv[1] * dy; if (vx * dx + vy * dy > abs(own)) continue;
          /* ...and a slight thing that does not come in at him lies between his feet, not in the one column his body is here: he stepped back to take a cube
             he stood over, and it shot out from under him like a pip, 1.8 m ahead */
          if (t.rad < TH.slight && own > -STRIKE.nudge && !(rec && !rec.rest && sim.time - rec.t < 0.05)) continue;
        }
        /* (The trial) What a strike brings is the speed it closes on him at in the substep it first touches him (as said
           above): from then on its points are inside him and the contact is pushing them out, and the speed that gives it is
           his body's give, not the blow. A thing lying still when he comes into it (his body falling or rolling onto it)
           strikes nobody at all: he lands on it, the landing's law. A man who fell at the foot of a sandbag wall he had run
           through was booked "struck" in the chest at 633 J (a 17 kg bag at 9.5 m/s) by a bag tumbling off its top course
           at under 4 m/s, sped up by the contact inside him. */
        if (!rec || sim.time - rec.t > 0.5) { rec = { t: sim.time, E: 0, z: z - c.g, jx: 0, jy: 0, jz: 0, side: 0, v: 0, nx: 0, ny: 0, rest: t.asleep || Math.hypot(t.vx, t.vy, t.vz) < STRIKE.nudge, sub: TOUCH }; S0.set(u, rec); }
        /* (Off his feet 7.78) the hardest of it kept with its speed and the way it came, for a blow to the head */
        if (!rec.rest && rec.sub === TOUCH && -vn > STRIKE.nudge && 0.5 * ms * vn * vn > rec.E) { rec.E = 0.5 * ms * vn * vn; rec.v = -vn; rec.nx = dx; rec.ny = dy; }
        rec.z = z - c.g; rec.t = sim.time;
        rec.side = (x - u.x) * DM.sin(u.angle || 0) - (y - u.y) * DM.cos(u.angle || 0);
        const n0 = NCT;
        const F = contact(t, i, x, y, z, dx, dy, dz, c.r - d, vx, vy, 0, STRIKE.mu, ms, 5, u, h, t.ah[i] === 0 || t.ah[i] === 5, null, null);
        if (NCT > n0) { CT[NCT - 1].u = u; CT[NCT - 1].rec = rec; }
        rec.jx -= F[0] * h; rec.jy -= F[1] * h; rec.jz -= F[2] * h;
      }
    }
  }
  /* the step's end: each man struck takes the push at its height through his own body, and is hurt by what struck him */
  function strikeEnd(sim     , awake       )       {
    for (const t of awake) {
      const S0 = t.struck;
      if (!S0 || !S0.size) continue;
      for (const [u, rec] of S0) {
        if (rec.t !== sim.time) { if (sim.time - rec.t > 1) S0.delete(u); continue; }
        if (!u.alive) { S0.delete(u); continue; }
        const c = capsuleOf(sim, u), f = clamp(rec.z / Math.max(0.3, c.H), 0, 1);
        const J = sqrt(rec.jx * rec.jx + rec.jy * rec.jy);
        if (J > 0.5 && sim.bodyImpulse) {
          const leg = rec.side > 0 ? 'l' : 'r';
          const ch = c.lying ? 'chest' : f > 0.86 ? 'head' : f > 0.6 ? 'chest' : f > 0.4 ? 'pelvis' : f > 0.18 ? leg + 'Kn' : leg + 'An';
          sim.bodyImpulse(u, ch, { x: rec.jx, y: rec.jy, why: 'struck by a ' + t.label.toLowerCase() });
        } else if (J > 0.5 && sim.locoImpulse) sim.locoImpulse(u, rec.jx, rec.jy);
        rec.jx = rec.jy = rec.jz = 0;
        if (rec.E > 0 && !rec.hurt) {
          const region = c.lying ? (f > 0.5 ? 'chest' : 'legs') : f > 0.86 ? 'brain' : f > 0.45 ? 'chest' : 'legs';
          /* (Off his feet 7.78) on the head, what a padded helmet's lining keeps from it first (the melee's cover table) */
          const MC = S.meleeModel && S.meleeModel.contact;
          const cov = region === 'brain' && !u.mech && sim.coverAt ? sim.coverAt(u, 'face', null, 'brain') : null;
          const CB = MC && MC.coverBlunt && cov ? MC.coverBlunt[cov] : null;
          const E = rec.E * (CB && CB.absorb ? 1 - CB.absorb : 1);
          const sev = E / (STRIKE.refJ[region] || 120);
          TH.stats.struck++; TH.stats.strikeE = Math.max(TH.stats.strikeE || 0, rec.E);
          /* (Off his feet 7.78) struck on the head, he is out or not by how fast it turns his head: the melee's own law
             (melee-contact.js P.meleeKnockout: the blow's impulse on his head over the contact's time and his neck's
             lever, a padded helmet drawing it out as it does a fist), not injuries.js's dice on the energy. The thing's
             mass meets his head's 5 kg, or his head and trunk locked together if he braced: as a man braces for a fist
             he sees coming, if it came at him from where he was looking (the contact's own 0.6), by his strength.
             Judged before the wound's floor: a blow can put a man out and leave no wound worth counting. */
          const KO = S.meleeModel && S.meleeModel.knockout;
          let ctx      = null;
          if (region === 'brain' && !u.mech && KO && sim.meleeKnockout && rec.v > 0) {
            const a = u.angle || 0, see = rec.nx * DM.cos(a) + rec.ny * DM.sin(a), body = sim.bodyOf ? sim.bodyOf(u) : null;
            const b = see > 0.6 && !c.lying ? clamp(see * (0.5 + 0.5 * (body && body.strength ? body.strength.index : 1)), 0, 1) : 0;
            const mh = KO.head + (KO.braced - KO.head) * b;
            const k = sim.meleeKnockout(u, { mu: t.m * mh / (t.m + mh), v: rec.v, cosT: 1, tau: CB && CB.tau ? CB.tau : undefined }, b);
            ctx = { ko: k.ko, alpha: Math.round(k.alpha) };
            TH.stats.headAlpha = Math.max(TH.stats.headAlpha || 0, ctx.alpha);
            if (k.ko) TH.stats.ko = (TH.stats.ko || 0) + 1;
          }
          if ((sev >= STRIKE.floor || (ctx && ctx.ko)) && sim.addWound) {
            if (ctx && sim.woundWith) sim.woundWith(u, ctx, region, clamp(sev, 0.1, 2), 'blunt', E, null);
            else sim.addWound(u, region, clamp(sev, 0.1, 2), 'blunt', E, null);
            TH.stats.hurt = (TH.stats.hurt || 0) + 1;
            if (u.alive) u.intent = 'Hit by a ' + t.label.toLowerCase();
          }
          rec.hurt = true;
        }
      }
    }
  }

  /* ---- the step ----------------------------------------------------------------------------------------------------- */

  /* The things near each other, by metre cells, made afresh each step: few things move, and a wall of sandbags asleep is
     only looked into by what is awake beside it. */
  const CELL = 1;
  function cellKey(x        , y        )         { return (Math.floor(x / CELL) + 32768) * 65536 + (Math.floor(y / CELL) + 32768); }
  function hashOf(list       )                     {
    const M = new Map               ();
    for (const t of list) {
      const k = cellKey(t.px, t.py);
      let L = M.get(k); if (!L) { L = []; M.set(k, L); } L.push(t);
    }
    return M;
  }
  function neighbours(M                    , t     , r        , out       )       {
    out.length = 0;
    if (!(abs(t.px) < 1e6 && abs(t.py) < 1e6 && r < 50)) return;
    const x0 = Math.floor((t.px - r) / CELL), x1 = Math.floor((t.px + r) / CELL), y0 = Math.floor((t.py - r) / CELL), y1 = Math.floor((t.py + r) / CELL);
    for (let gx = x0; gx <= x1; gx++) for (let gy = y0; gy <= y1; gy++) {
      const L = M.get((gx + 32768) * 65536 + (gy + 32768));
      if (L) for (const u of L) if (u !== t) out.push(u);
    }
  }

  function wake(sim     , t     )       {
    /* a bag laid in a wall leaves its place in it (sandbags.ts) */
    if (t.slot && S.sandbagModel && S.sandbagModel.unlay) S.sandbagModel.unlay(sim, t);
    /* woken: whatever lashed it has given */
    t.lashed = false;
    if (!t.asleep) return;
    t.asleep = false; t.still = 0; t.host = null; t.hl = null; t.wakeNow = false; t.gpx = NaN; t.restX = NaN;
    TH.stats.woke++;
    /* what slept on it wakes with it */
    const L = sim.things;
    for (let i = 0; i < L.length; i++) { const u = L[i]; if (u.asleep && u.sup && u.sup.indexOf(t) >= 0) u.wakeNow = true; }
  }
  P.thingWake = function (           t     )       { if (t) wake(this, t); };

  /* A sleeper aboard a hull rides it; it wakes when the hull's motion would move it. */
  function ride(sim     , t     , H     )          {
    const hl = t.hl, R = H.R;
    hullAt(H, 1);
    /* the push along the bed the hull's acceleration gives a thing in it, and the bed's own tilt, against its grip */
    const ax = H.a[0], ay = H.a[1], az = H.a[2] + TH.g;
    const n0 = R[2], n1 = R[5], n2 = R[8];        // the bed's up
    const an = ax * n0 + ay * n1 + az * n2;
    const atx = ax - an * n0, aty = ay - an * n1, atz = az - an * n2, at = sqrt(atx * atx + aty * aty + atz * atz);
    const mu = t.rmu || 0.4, lash = t.lashed && S.stowModel ? S.stowModel.lash : 1;
    if (at > lash * TH.wake.slide * mu * Math.max(0.1, an) || abs(an - TH.g) > lash * TH.wake.jolt * TH.g) return false;
    /* carried: its pose in the hull's frame, put back in the world */
    const o = H.o;
    t.px = o[0] + R[0] * hl[0] + R[1] * hl[1] + R[2] * hl[2]; t.py = o[1] + R[3] * hl[0] + R[4] * hl[1] + R[5] * hl[2]; t.pz = o[2] + R[6] * hl[0] + R[7] * hl[1] + R[8] * hl[2];
    qmul(H.q1, hl, t);
    matrix(t);
    const u = hullVel(H, t.px, t.py, t.pz); t.vx = u[0]; t.vy = u[1]; t.vz = u[2];
    TH.stats.rode++;
    /* asleep, it still presses on the hull: its weight and its share of the hull's own acceleration, m (g - a), at its
       middle (pushHull keeps it for the chassis's next step) */
    if (H.m < Infinity) {
      if (!H.next || H.nextT !== sim.time) { H.next = []; H.nextT = sim.time; H.dt = 1; RIDE_PUSH.push(H); }
      pushHull(H, t.px, t.py, t.pz, -t.m * H.a[0], -t.m * H.a[1], -t.m * (H.a[2] + TH.g), H.dt);
    }
    return true;
  }
  /* the hulls a sleeper pressed on this step (their pushes kept with the awake things') */
  const RIDE_PUSH        = [];
  /* t's attitude = the hull's (q: w x y z) times the local one (hl[3..6]) */
  function qmul(q          , hl          , t     )       {
    const aw = q[0], ax = q[1], ay = q[2], az = q[3], bw = hl[3], bx = hl[4], by = hl[5], bz = hl[6];
    t.qw = aw * bw - ax * bx - ay * by - az * bz; t.qx = aw * bx + ax * bw + ay * bz - az * by;
    t.qy = aw * by - ax * bz + ay * bw + az * bx; t.qz = aw * bz + ax * by - ay * bx + az * bw;
  }
  /* its pose in the hull's frame, kept as it falls asleep there */
  function keepAboard(t     , H     )       {
    hullAt(H, 1);
    const R = H.R, o = H.o, dx = t.px - o[0], dy = t.py - o[1], dz = t.pz - o[2];
    const q = H.q1, iw = q[0], ix = -q[1], iy = -q[2], iz = -q[3];
    const lw = iw * t.qw - ix * t.qx - iy * t.qy - iz * t.qz, lx = iw * t.qx + ix * t.qw + iy * t.qz - iz * t.qy,
      ly = iw * t.qy - ix * t.qz + iy * t.qw + iz * t.qx, lz = iw * t.qz + ix * t.qy - iy * t.qx + iz * t.qw;
    t.hl = [R[0] * dx + R[3] * dy + R[6] * dz, R[1] * dx + R[4] * dy + R[7] * dz, R[2] * dx + R[5] * dy + R[8] * dz, lw, lx, ly, lz];
    t.host = H.v;
  }

  /* One substep for one thing: Newton and Euler on the velocities (integrateV), then, after the dampers, the attitude
     and the place (integrateP). */
  function integrateV(t     , h        )       {
    const im = t.im;
    t.vx += h * t.fx * im; t.vy += h * t.fy * im; t.vz += h * t.fz * im;
    const R = t.R;
    const Tx = R[0] * t.tx + R[3] * t.ty + R[6] * t.tz, Ty = R[1] * t.tx + R[4] * t.ty + R[7] * t.tz, Tz = R[2] * t.tx + R[5] * t.ty + R[8] * t.tz;
    /* the body's own spin coupling, I dw/dt = T - w x (I w), at the substep's middle (a predictor, as the chassis does:
       taken at the start, a tumbling body gains energy by itself) */
    const wx = t.wx, wy = t.wy, wz = t.wz;
    let gx = (t.Iz - t.Iy) * wy * wz, gy = (t.Ix - t.Iz) * wz * wx, gz = (t.Iy - t.Ix) * wx * wy;
    const mx = wx + 0.5 * h * (Tx - gx) / t.Ix, my = wy + 0.5 * h * (Ty - gy) / t.Iy, mz = wz + 0.5 * h * (Tz - gz) / t.Iz;
    gx = (t.Iz - t.Iy) * my * mz; gy = (t.Ix - t.Iz) * mz * mx; gz = (t.Iy - t.Ix) * mx * my;
    t.wx = wx + h * (Tx - gx) / t.Ix; t.wy = wy + h * (Ty - gy) / t.Iy; t.wz = wz + h * (Tz - gz) / t.Iz;
  }
  /* The guard: speeds held under vmax and wmax (counted when they bind). */
  function guard(t     )       {
    const v = sqrt(t.vx * t.vx + t.vy * t.vy + t.vz * t.vz);
    if (v > TH.vmax) { const k = TH.vmax / v; t.vx *= k; t.vy *= k; t.vz *= k; TH.stats.capped++; }
    const w = sqrt(t.wx * t.wx + t.wy * t.wy + t.wz * t.wz);
    if (w > TH.wmax) { const k = TH.wmax / w; t.wx *= k; t.wy *= k; t.wz *= k; TH.stats.capped++; }
  }
  /* lost: no number, or far off the battle's ground */
  function lostThing(sim     , t     )          {
    const W = (sim.map && sim.map.w) || 1000, H = (sim.map && sim.map.h) || 1000, L = TH.lost;
    return !(t.px > -L && t.px < W + L && t.py > -L && t.py < H + L && t.pz > -L && t.pz < L && t.qw === t.qw && t.vx === t.vx && t.wx === t.wx);
  }
  function integrateP(t     , h        )       {
    /* the attitude turned by the exponential map at the new rate (exact for a rate held over the substep) */
    const wx = t.wx, wy = t.wy, wz = t.wz, w = sqrt(wx * wx + wy * wy + wz * wz);
    if (w > 1e-12) {
      const half = 0.5 * w * h, s = DM.sin(half) / w, c = DM.cos(half);
      const dw = c, dx = wx * s, dy = wy * s, dz = wz * s;
      const aw = t.qw, ax = t.qx, ay = t.qy, az = t.qz;
      let nw = aw * dw - ax * dx - ay * dy - az * dz, nx = aw * dx + ax * dw + ay * dz - az * dy,
        ny = aw * dy - ax * dz + ay * dw + az * dx, nz = aw * dz + ax * dy - ay * dx + az * dw;
      const n = 1 / sqrt(nw * nw + nx * nx + ny * ny + nz * nz); nw *= n; nx *= n; ny *= n; nz *= n;
      t.qw = nw; t.qx = nx; t.qy = ny; t.qz = nz;
    }
    t.px += h * t.vx; t.py += h * t.vy; t.pz += h * t.vz;
    matrix(t);
  }

  /* The battle told where a thing on the ground is: its box round its body (the battle's boxes stand level), its
     material, what is left of it. Made the first time; while it is held or aboard it stands for nothing. */
  function tell(sim     , t     )       {
    /* a gun or a magazine lying is too small to stand in anyone's way or hide anything: it is no box of the battle's; (Small things in
       the hand) nor is a solid a hand goes round. One that was, taken up off a table, was a wall of the battle's gone: its wreck and
       its dust were drawn there, and every way round it worked out again */
    if (t.broken || t.K.box === false || t.geo && t.rad < TH.slight || t.slot || t.aloft) return;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (let i = 0; i < t.n; i++) {
      const p = world(t, i);
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; if (p[2] < z0) z0 = p[2]; if (p[2] > z1) z1 = p[2];
    }
    /* (Boxes that turn 7.65) Lying on a face (one of its own axes upright): its own box, the other two axes lying along
       the ground, its width and depth what its points reach along each, turned as the first lies. A crate at 45
       degrees stood in men's way and hid them over the square round it, 2.2 times its own floor. A drum standing is
       round seen from above: the square round it, as a leaning thing's. */
    let x = (x0 + x1) / 2, y = (y0 + y1) / 2, w = Math.max(0.02, x1 - x0), d = Math.max(0.02, y1 - y0), yaw = 0;
    if (TB.on) {
      const R = t.R; let k = -1;
      for (let q = 0; q < 3; q++) if (Math.abs(R[6 + q]) > TB.upright) k = q;
      if (k >= 0 && !(t.K.shape === 'drum' && k === 2)) {
        const ia = k === 0 ? 1 : 0, ul = Math.hypot(R[ia], R[3 + ia]) || 1, ux = R[ia] / ul, uy = R[3 + ia] / ul;
        let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
        for (let i = 0; i < t.n; i++) {
          const p = world(t, i), rx = p[0] - t.px, ry = p[1] - t.py, pa = rx * ux + ry * uy, pb = -rx * uy + ry * ux;
          if (pa < a0) a0 = pa; if (pa > a1) a1 = pa; if (pb < b0) b0 = pb; if (pb > b1) b1 = pb;
        }
        const am = (a0 + a1) / 2, bm = (b0 + b1) / 2;
        let ww = a1 - a0, dd = b1 - b0, yy = DM.atan2(uy, ux);
        /* the same box, its yaw brought within a quarter turn either way (a box turned half a turn is the same box) */
        if (yy >= Math.PI / 2) yy -= Math.PI; else if (yy < -Math.PI / 2) yy += Math.PI;
        if (yy > Math.PI / 4) { yy -= Math.PI / 2; const s = ww; ww = dd; dd = s; } else if (yy < -Math.PI / 4) { yy += Math.PI / 2; const s = ww; ww = dd; dd = s; }
        x = t.px + am * ux - bm * uy; y = t.py + am * uy + bm * ux;
        w = Math.max(0.02, ww); d = Math.max(0.02, dd);
        /* lying square to the map (as the work parties lay bags), it is square to the map: the old arithmetic */
        yaw = Math.abs(yy) < 1e-6 ? 0 : yy;
        if (yaw === 0) { x = (x0 + x1) / 2; y = (y0 + y1) / 2; w = Math.max(0.02, x1 - x0); d = Math.max(0.02, y1 - y0); }
      }
    }
    const g = sim.heightAt ? sim.heightAt(x, y) : 0;
    const zb = Math.max(0, z0 - g), hh = Math.max(0.02, z1 - Math.max(z0, g));
    let o = t.obj;
    if (!o) {
      o = sim.object(x, y, w, d, hh, t.K.battle, t.ohp, zb);
      o.thing = t; o.loose = true; o.label = t.label; o.yaw = yaw;
      t.obj = o;
    } else {
      if (o.away) { o.away = false; o.hp = Math.max(1e-3, t.ohp); }
      o.x = x; o.y = y; o.w = w; o.d = d; o.h = hh; o.z = zb; o.yaw = yaw;
    }
    t.ox = t.px; t.oy = t.py;
    TH.stats.told++;
    if (sim.requestGridRebuild) sim.requestGridRebuild(); else if (sim.rebuildSpatial) sim.rebuildSpatial();
  }
  /* ...and the battle's box set aside while it is held or aboard (what is left of it kept for when it is put down) */
  function setAside(sim     , t     )       {
    const o = t.obj;
    if (!o || o.away) return;
    if (o.hp > 0) t.ohp = o.hp;
    o.away = true; o.hp = 0;
    if (sim.requestGridRebuild) sim.requestGridRebuild(); else if (sim.rebuildSpatial) sim.rebuildSpatial();
  }
  TH.tell = tell; TH.setAside = setAside;

  P.thingsStep = function (           dt        )       {
    const sim = this;
    if (!TH.on || !(dt > 0)) return;
    /* (Each hand) and while any body has an item: the last one on the ground taken up leaves the list empty, and its body
       stayed where it was, a gun nobody had (found putting a rifle back in a kit from his own hands) */
    if ((sim.groundItems && sim.groundItems.length) || sim._itemBodies) syncItems(sim);
    const L        = sim.things;
    if (!L || !L.length) return;
    const st = sim.groundState ? sim.groundState() : null;
    const awake        = [];
    let cuts = 1;   // (Small things in the hand) how many substeps this step needs for what is about to meet in it
    /* a thing's battle box broken by the battle (rounds, a blast) breaks the thing */
    for (const t of L) {
      const o = t.obj;
      if (o && !o.away && !(o.hp > 0) && !t.broken) { t.broken = true; t.label = 'Broken ' + t.label.toLowerCase(); if (t.item) t.item.broken = true; }
    }
    /* the sleepers: those aboard ride or wake; those on the ground wake when touched or their footing goes */
    const hullList = sim.hulls ? sim.hulls() : (sim.vehicles || []);
    const footingDue = (sim.time || 0) >= (TH._footT || 0);
    if (footingDue) TH._footT = (sim.time || 0) + TH.footing;
    for (const t of L) {
      keepPose(t);
      /* a thing in a man's hands is stepped on his hands' spring (handle.ts), never asleep */
      if (t.held) { t.asleep = false; t.host = null; awake.push(t); continue; }
      if (t.asleep) {
        if (t.host) {
          const v = t.host;
          if (v.editorRemoved || v.departed || hullList.indexOf(v) < 0) { wake(sim, t); }
          else { const H = hullOf(sim, v, dt); if (!ride(sim, t, H)) wake(sim, t); }
        } else if (t.wakeNow) wake(sim, t);
        else if (footingDue && t.sup) {
          for (const s of t.sup) if (s && s.hp !== undefined && !s.thing && !(s.hp > 0)) { wake(sim, t); break; }
          if (t.asleep && sim.heightAt && t.footZ === t.footZ && !t.sup.some((s     ) => s && (s.thing || s.hp !== undefined))) {
            if (abs(sim.heightAt(t.px, t.py) - t.footZ) > 0.02) wake(sim, t);
          }
        }
      }
      if (!t.asleep) awake.push(t);
    }
    /* a hull moving among sleepers on the ground wakes those its box comes to */
    for (const v of hullList) {
      const b = v._ch;
      const sp = b ? sqrt(b.vx * b.vx + b.vy * b.vy) : 0;
      if (!(sp > 0.05)) continue;
      const r = Math.max(v.w || 4, v.d || 2.5) * 0.6 + sp * dt + 0.5;
      let H      = null;
      for (const t of L) {
        if (!t.asleep || t.host || t.held) continue;
        if (abs(t.px - v.x) > r + t.rad || abs(t.py - v.y) > r + t.rad) continue;
        /* only what its own box comes to: the thing's middle, in the hull's frame, within its parts' bounds and the thing's
           own size and the way the hull goes in the step (a wall of bags beside a lorry's track is left asleep) */
        if (!H) { H = hullOf(sim, v, dt); hullAt(H, 1); if (!H.bb) H.bb = boundsOf(H.parts); }
        const R = H.R, dx = t.px - H.o[0], dy = t.py - H.o[1], dz = t.pz - H.o[2], m = t.rad + sp * dt + 0.05, bb = H.bb;
        const lx = R[0] * dx + R[3] * dy + R[6] * dz, ly = R[1] * dx + R[4] * dy + R[7] * dz, lz = R[2] * dx + R[5] * dy + R[8] * dz;
        if (lx < bb[0] - m || lx > bb[1] + m || ly < bb[2] - m || ly > bb[3] + m || lz < bb[4] - m || lz > bb[5] + m) continue;
        wake(sim, t); awake.push(t);
      }
    }
    for (const t of L) if (t.wakeNow && !t.asleep) t.wakeNow = false;
    TH.stats.things = L.length; TH.stats.awake = awake.length;
    if (!awake.length) {
      /* only sleepers aboard pressed: their pushes kept for the hulls' next step */
      for (const H of RIDE_PUSH) { RIDERS.set(H.v, H.next); H.next = null; }
      RIDE_PUSH.length = 0;
      return;
    }
    /* what each awake thing may meet this step */
    const hash = hashOf(L), nb        = [], caps = new Map          ();
    const usedHulls        = [];
    for (const t of awake) {
      const reach = sqrt(t.vx * t.vx + t.vy * t.vy + t.vz * t.vz) * dt + 0.3;
      nearBoxes(sim, t, reach);
      groundOf(sim, t, st);
      t.hulls.length = 0; t.onHull = null;
      for (const v of hullList) {
        if (v === t.ignore) continue;
        const R0 = Math.max(v.w || 4.6, v.d || 2.6, v.h || 2) * 0.75 + 0.5;
        if (abs(v.x - t.px) > R0 + t.rad + reach || abs(v.y - t.py) > R0 + t.rad + reach) continue;
        const H = hullOf(sim, v, dt);
        if (!H.next || H.nextT !== sim.time) { H.next = []; H.nextT = sim.time; H.dt = dt; usedHulls.push(H); }
        else if (H.dt !== dt) { H.dt = dt; if (usedHulls.indexOf(H) < 0) usedHulls.push(H); }
        t.hulls.push(H);
      }
      t.men = menFor(sim, t, reach, caps);
      /* the parts of each hull near it (in the hull's frame at the step's end, its reach and size round them): a lorry's
         sheet has sixty parts, and a crate in its bed meets four or five */
      t.hparts = t.hulls.map((H     ) => {
        hullAt(H, 1);
        const R = H.R, dx = t.px - H.o[0], dy = t.py - H.o[1], dz = t.pz - H.o[2], m = t.rad + reach + 0.1;
        const lx = R[0] * dx + R[3] * dy + R[6] * dz, ly = R[1] * dx + R[4] * dy + R[7] * dz, lz = R[2] * dx + R[5] * dy + R[8] * dz;
        return H.parts.filter((p     ) => lx > p[0] - m && lx < p[1] + m && ly > p[2] - m && ly < p[3] + m && lz > p[4] - m && lz < p[5] + m);
      });
      neighbours(hash, t, t.rad + reach + 1.2, nb);
      /* (Small things in the hand) and two things in two hands meet as any two do: a cube set on a cube, a knock of one on the other */
      const slight = t.rad < TH.slight;
      t.pairs = nb.filter((u     ) => (!u.held || t.gripped && u.gripped && u !== t) && sqrt((u.px - t.px) ** 2 + (u.py - t.py) ** 2 + (u.pz - t.pz) ** 2) < t.rad + u.rad + reach + (slight && !u.asleep && u.rad < TH.slight ? sqrt(u.vx * u.vx + u.vy * u.vy + u.vz * u.vz) * dt : 0) &&
        /* (Fill and lay 7.43.6) a sack being laid into a wall squashes in beside that wall's laid sacks; as rigid boxes 2 cm
           of overlap pressed a laid one out of its place (over 1 kN) */
        !(t.layInto && u.slot && u.work === t.layInto));
      /* (Small things in the hand) a small thing asleep in the way of one coming at it is woken before it is struck. Woken by the
         blow itself it stood like a wall for that whole step: a ball at 2 m/s moved a cube of its own weight 8 mm. */
      for (const u of t.pairs) {
        if (!u.asleep || u.host || u.slot || !(u.geo || u.K.box === false)) continue;
        const dx = u.px - t.px, dy = u.py - t.py, dz = u.pz - t.pz, d = sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
        const near = (t.vx * dx + t.vy * dy + t.vz * dz) / d;
        if (near > 2 * TH.touch.v && d - t.rad - u.rad < near * dt + 0.02) { wake(sim, u); awake.push(u); }
      }
      /* (Small things in the hand) and how finely this step is cut, for two slight things that come at each other fast, or one at a thin wall */
      if (slight && !t.held) for (let k = 0; k < t.near.length; k += 2) {
        const b = t.near[k + 1], thick = Math.min(b.w, b.d, b.h) + Math.min(t.l, t.w, t.h) / 2, v = sqrt(t.vx * t.vx + t.vy * t.vy + t.vz * t.vz);
        if (v > 6) cuts = Math.max(cuts, v * dt / (TH.meet.share * thick));
      }
      if (slight) for (const u of t.pairs) {
        if (t.held && u.held) continue;
        /* a ball coming at something large (a table, a crate) has one point of its own there, the nearest: it goes in no deeper at a time than that can tell */
        if (u.rad >= TH.slight) {
          const v = t.ball > 0 && !t.held ? sqrt((t.vx - u.vx) ** 2 + (t.vy - u.vy) ** 2 + (t.vz - u.vz) ** 2) : 0;
          if (v > 6 && comesTo(u, t, dt)) cuts = Math.max(cuts, v * dt / (TH.meet.share * t.ball));
          continue;
        }
        const dx = u.px - t.px, dy = u.py - t.py, dz = u.pz - t.pz, d = sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, wx = t.vx - u.vx, wy = t.vy - u.vy, wz = t.vz - u.vz;
        const near = (wx * dx + wy * dy + wz * dz) / d;
        /* two solids one upon the other, both awake: six cubes in a tower gave each other a little more at every quarter of a hundredth than they took, and shook themselves down */
        if (near < 1 && !t.held && !u.held && !u.asleep && t.geo && u.geo && t.geo.hull && u.geo.hull && d < t.rad + u.rad) cuts = Math.max(cuts, dt * TH.pile);
        if (near < 6 || d - t.rad - u.rad > near * dt + 0.02) continue;
        const thick = (Math.min(t.l, t.w, t.h) + Math.min(u.l, u.w, u.h)) / 2; cuts = Math.max(cuts, near * dt / (TH.meet.share * Math.max(0.01, thick)));
      }
    }
    /* the substeps */
    const n = Math.max(1, Math.ceil(dt / TH.hmax - 1e-9), Math.min(TH.meet.most, Math.ceil(cuts))), h = dt / n;
    const pairsDone = new Set     ();
    for (let s = 0; s < n; s++) {
      const f = (s + 1) / n;
      SUB++;
      for (const H of usedHulls) hullAt(H, f);
      for (const t of awake) { t.fx = t.fy = t.fz = t.tx = t.ty = t.tz = 0; t.fz -= t.m * TH.g; t.nc = 0; }
      /* the air (a tumbling thing's drag, of its mean face; a ball's of its own round one, at Cd 0.47: 2.8 times less than a box about it) */
      for (const t of awake) {
        const sp = sqrt(t.vx * t.vx + t.vy * t.vy + t.vz * t.vz);
        if (sp > 2) { const A = t.geo && t.geo.kind === 'ball' ? Math.PI * t.geo.r * t.geo.r * 0.47 : 1.05 * Math.pow(t.l * t.w * t.h, 2 / 3), d = 0.5 * TH.rho * A * sp; t.fx -= d * t.vx; t.fy -= d * t.vy; t.fz -= d * t.vz; }
      }
      /* what else pushes it: a man's hands (handle.ts), and whatever else registers (TH.forces); (The throw 7.205) the
         substep's own time, for a hand that moves faster than a step (a throw's hand goes 0.6 m in a thirtieth) */
      TH.subT = (sim.time || 0) - dt + (s + 1) * h; TH.subStep = sim.tick;
      const FS = TH.forces;
      if (FS && FS.length) for (const t of awake) for (let k = 0; k < FS.length; k++) FS[k](sim, t, h);
      for (let k = 0; k < TH.subs.length; k++) TH.subs[k](sim, h);
      for (const t of awake) touchWorld(sim, t, h, f);
      for (const t of awake) touchMen(sim, t, h, caps);
      /* pairs: each awake thing's points into the others, and the others' (asleep ones too) into it, once a pair */
      pairsDone.clear();
      for (const t of awake) {
        for (const u of t.pairs) {
          if (!u.asleep) { const key = t.id < u.id ? t.id + '|' + u.id : u.id + '|' + t.id; if (pairsDone.has(key)) continue; pairsDone.add(key); }
          if (t.geo && u.geo && t.geo.hull && u.geo.hull) pairPatch(t, u, h);
          else { touchPair(t, u, h); touchPair(u, t, h); }
          TH.stats.pairs++;
        }
      }
      for (const t of awake) keepLast(t);
      for (const t of awake) integrateV(t, h);
      damp(h);
      /* a ball rolling is held back by what it presses into, and by its own give (a bean bag hardly rolls at all): a torque
         of its weight at a share of its radius against its turn, never more than stops it */
      for (const t of awake) if (t.ball > 0 && t.roll > 0 && t.nc > 0) {
        const w = sqrt(t.wx * t.wx + t.wy * t.wy + t.wz * t.wz);
        if (w > 1e-6) { const k = Math.max(0, 1 - h * t.roll * t.m * TH.g * t.ball / (t.Ix * w)); t.wx *= k; t.wy *= k; t.wz *= k; }
      }
      /* (Small things in the hand) and so is a bottle on its side, about its own length: by a hundredth or two of its weight at its radius on a road or a table, by a seventh on earth
         and grass (EST). With none it rolled 20 m down a field */
      for (const t of awake) if (t.nc > 0 && t.geo && t.geo.kind === 'round' && !t.held && abs(t.wx) > 1e-6) {
        let on = false; if (t.gsurf !== 'road') for (let i = 0; i < t.n && !on; i++) on = t.ah[i] === 1;
        t.wx *= Math.max(0, 1 - h * (on ? TH.rolls.earth : TH.rolls.hard) * t.m * TH.g * t.w * 0.5 / (t.Ix * abs(t.wx)));
      }
      for (const t of awake) guard(t);
      for (const t of awake) { integrateP(t, h); t.nc0 = Math.max(1, t.nc); }
      TH.stats.substeps++;
    }
    /* (piece D) the men struck, struck */
    strikeEnd(sim, awake);
    /* anything lost is taken out of the battle (never expected: counted) */
    for (let i = awake.length - 1; i >= 0; i--) {
      const t = awake[i];
      if (!lostThing(sim, t)) continue;
      TH.stats.lost++;
      awake.splice(i, 1);
      if (t.item) { const G = sim.groundItems, j = G ? G.indexOf(t.item) : -1; if (j >= 0) G.splice(j, 1); t.item.thing = null; t.item = null; }
      P.thingRemove.call(sim, t);
    }
    /* the pushes on the hulls, kept for their next step (the sleepers' with the awake things') */
    for (const H of RIDE_PUSH) if (usedHulls.indexOf(H) < 0) usedHulls.push(H);
    RIDE_PUSH.length = 0;
    for (const H of usedHulls) { const v = H.v; RIDERS.set(v, H.next); H.next = null; }
    /* rest, and the battle told */
    for (const t of awake) {
      const sp = sqrt(t.vx * t.vx + t.vy * t.vy + t.vz * t.vz), w = sqrt(t.wx * t.wx + t.wy * t.wy + t.wz * t.wz);
      /* (Small things in the hand) or it is truly still, whatever holds it: gravity would have it at 16 cm/s a step after nothing did. A pistol or a hatchet leaning in a heap, held up
         by its neighbours' points and one or none of its own, never slept */
      const touching = (t.nc0 >= 2 || t.ball > 0) && t.nc > 0 || sp < 0.2 * TH.sleep.v && w < 0.3 * TH.sleep.w, held = touching ? inPlace(t) : (t.restX = NaN, false);
      if (touching && (sp < TH.sleep.v && w < TH.sleep.w || held)) t.still += dt; else t.still = 0;
      if (t.still >= TH.sleep.after && !t.held) sleep(sim, t);
      else if (!t.onHull && t.obj && !t.held && (t.px - t.ox) ** 2 + (t.py - t.oy) ** 2 > TH.tell * TH.tell) tell(sim, t);
      if (t.item) itemFollow(t);
    }
    /* a sleeper woken by a touch this step is awake from the next */
    for (const t of L) if (t.wakeNow && t.asleep && !t.host) wake(sim, t);
  };

  /* Shaking where it is. A thing held in a pinch (a sack at the foot of a wall with a hull's side on it, its ground's
     springs pressed past DEEP) can shake there at 3 to 6 cm/s and half a radian a second for good, too fast for SLEEP,
     and go nowhere: two such sacks under a stopped gun truck were awake to the end of the battle and cost it twice its
     own time (test-fieldkit-31's battle on Lie of the land 7.61). Where it was and how it lay when it began to be still
     are kept; one that has gone no further than SLEEP's speed would take it in SLEEP's time, nor turned further, is
     still whatever it shakes. Gone further, it begins again from where it is. */
  function inPlace(t     )          {
    const L = TH.sleep.after;
    if (t.restX === t.restX) {
      const dx = t.px - t.restX, dy = t.py - t.restY, dz = t.pz - t.restZ;
      const c = abs(t.qw * t.rqw + t.qx * t.rqx + t.qy * t.rqy + t.qz * t.rqz);
      if (dx * dx + dy * dy + dz * dz <= (TH.sleep.v * L) ** 2 && 2 * Math.acos(Math.min(1, c)) <= TH.sleep.w * L) return true;
    }
    t.restX = t.px; t.restY = t.py; t.restZ = t.pz; t.rqw = t.qw; t.rqx = t.qx; t.rqy = t.qy; t.rqz = t.qz;
    return false;
  }

  /* Asleep: still, with its weight on something. Aboard a hull it keeps its pose in the hull's frame; on the ground the
     battle is told where it lies, and what it stood on kept (its footing). */
  function sleep(sim     , t     )       {
    t.asleep = true; t.still = 0;
    t.vx = t.vy = t.vz = 0; t.wx = t.wy = t.wz = 0;
    TH.stats.slept++;
    /* what it rests on: the things and boxes its points touch */
    const sup        = [];
    for (let i = 0; i < t.n; i++) { const k = t.ah[i]; if ((k === 2 || k === 4 || k === 3) && t.ao[i] && sup.indexOf(t.ao[i]) < 0) sup.push(t.ao[i]); }
    if (t.pr) for (const q of t.pr) if (q.sub >= SUB - 1) sup.push(q.a === t ? q.b : q.a);
    t.sup = sup;
    /* aboard: the hull it touches, or the hull a thing under it rides */
    let H = t.onHull;
    if (!H) for (const s of sup) if (s && s.host) { H = HULLS.get(s.host); break; }
    if (H && H.v && H.v._ch !== undefined) {
      keepAboard(t, H);
      t.rmu = gripOf(t).steel;
      setAside(sim, t);
    } else {
      t.host = null; t.footZ = sim.heightAt ? sim.heightAt(t.px, t.py) : 0;
      if (!t.held) tell(sim, t);
    }
    if (t.item) itemFollow(t);
  }

  /* A thing that is a ground item (kit.js: a gun let fall) keeps the item where it is. */
  function itemFollow(t     )       {
    const it = t.item, R = t.R;
    it.x = t.px; it.y = t.py; it.z = t.pz;
    it.angle = DM.atan2(R[3], R[0]);
    it.dir = [R[0], R[3], R[6]];
    it.up = [R[2], R[5], R[8]];
  }

  /* ---- what the hulls feel ------------------------------------------------------------------------------------------- */

  /* The pushes the things gave a hull in their last step, in its own frame, applied in each substep of its next step
     through the chassis's force hook (CH.force): a load shifting is felt by the hull's springs. */
  const RIDERS = new WeakMap               ();
  function riders(sim     , b     , v     , h        )       {
    const L      = RIDERS.get(v);
    if (!L || !(L.length || (L.spr && L.spr.length))) return;
    const CH = S.chassisModel, api = CH.api, R = b.R;
    for (let i = 0; i < L.length; i += 6) {
      const W = api.pointOf(b, L[i], L[i + 1], L[i + 2]);
      const fx = R[0] * L[i + 3] + R[1] * L[i + 4] + R[2] * L[i + 5], fy = R[3] * L[i + 3] + R[4] * L[i + 4] + R[5] * L[i + 5], fz = R[6] * L[i + 3] + R[7] * L[i + 4] + R[8] * L[i + 5];
      api.addAt(b, W.x, W.y, W.z, fx, fy, fz);
    }
    /* the springs (pushSpring), each from where its point on the hull is now: deeper by the way the hull has gone into
       the thing since, never pulling, bearing on no more than DEEP */
    const Sp = L.spr;
    if (Sp) for (let i = 0; i < Sp.length; i += 11) {
      const W = api.pointOf(b, Sp[i], Sp[i + 1], Sp[i + 2]);
      const nx = R[0] * Sp[i + 6] + R[1] * Sp[i + 7] + R[2] * Sp[i + 8], ny = R[3] * Sp[i + 6] + R[4] * Sp[i + 7] + R[5] * Sp[i + 8], nz = R[6] * Sp[i + 6] + R[7] * Sp[i + 7] + R[8] * Sp[i + 8];
      const d = Sp[i + 9] + nx * (W.x - Sp[i + 3]) + ny * (W.y - Sp[i + 4]) + nz * (W.z - Sp[i + 5]);
      const N = Sp[i + 10] * Math.min(Math.max(d, 0), TH.deep);
      if (N > 0) api.addAt(b, W.x, W.y, W.z, -N * nx, -N * ny, -N * nz);
    }
    void sim; void h;
  }
  if (S.chassisModel && S.chassisModel.force) S.chassisModel.force('things', riders);
  /* a hull's riders cleared when nothing pushed it this step (its sleepers ride it without pushing) */
  P.thingsRiders = function (           v     )                  { return RIDERS.get(v) || null; };

  /* ---- a blast --------------------------------------------------------------------------------------------------------

     The blast wind drags a thing as it drags a man (blast-throw.js): an impulse of Cd A i along the line from the burst,
     A the thing's face to it and i the share of the burst's impulse that is wind (Kinney and Graham's correlations, the
     battle's one reading of them), at the middle of that face, so a thing knocked from below or to one side is turned as
     well as moved. A light thing near a burst is thrown, a full drum is rocked. */
  const baseBlast = P.blast;
  if (baseBlast) P.blast = function (           p     ) {
    const r = baseBlast.apply(this, arguments);
    if (TH.on && this.things && this.things.length && p) blastThings(this, p);
    return r;
  };
  function blastThings(sim     , p     )       {
    const BT = S.blastThrowModel;
    if (!BT || !BT.overpressure || !BT.impulse) return;
    const k = clamp(p.blastScale || 1, 0.15, 6);
    const W = BT.charge ? BT.charge.coefficient * Math.pow(Math.max(0.1, k), BT.charge.exponent) : 1;
    const reach = 18 * Math.cbrt(W);
    const P0 = 101.325;
    /* (piece E) what stands loose near it and would be moved becomes a body first: a sandbag wall its bags, a prop (a
       crate, a table, a bed) itself, when the wind's push on it would set it moving faster than a nudge */
    const SBm = S.sandbagModel;
    if (SBm && SBm.on && sim.cells && sim.gridW) {
      const C = sim.GRID_CELL || 6, pad = sim.GRID_PAD || 2, r0 = Math.min(reach, 12);
      const gx0 = Math.max(0, Math.floor((p.x - r0) / C) + pad), gx1 = Math.min(sim.gridW - 1, Math.floor((p.x + r0) / C) + pad);
      const gy0 = Math.max(0, Math.floor((p.y - r0) / C) + pad), gy1 = Math.min(sim.gridH - 1, Math.floor((p.y + r0) / C) + pad);
      const seen = new Set     ();
      for (let gy = gy0; gy <= gy1; gy++) for (let gx = gx0; gx <= gx1; gx++) {
        const Lc = sim.cells[gy * sim.gridW + gx];
        if (Lc) for (const o of Lc) {
          if (!o || seen.has(o) || o.thing || o.drawnBy || !(o.hp > 0)) continue;
          seen.add(o);
          const sand = o.material === 'sand' && o.building == null && SBm.works[o.fixture];
          const prop = !sand && SBm.propKind && SBm.propKind(o);
          if (!sand && !prop) continue;
          const r = Math.max(0.3, Math.hypot(o.x - p.x, o.y - p.y));
          if (r > r0) continue;
          const Z = r / Math.cbrt(W), Ps = BT.overpressure(Z), ib = BT.impulse(Z, W), wind = Ps / (Ps + 2 * P0);
          /* a sandbag's 17 kg on its 0.06 m^2 end; a prop's own mass on its face */
          const dv = sand ? 1.05 * 0.055 * ib * wind / 17 : 1.05 * Math.max(o.w, o.d) * o.h * ib * wind / Math.max(5, o.w * o.d * o.h * 300);
          if (!(dv > 0.4)) continue;
          if (sand) { if (sim.wallToBags) sim.wallToBags(o); } else if (sim.thingFromObject) sim.thingFromObject(o);
        }
      }
    }
    for (const t of sim.things) {
      if (t.held) continue;
      const dx = t.px - p.x, dy = t.py - p.y, dz = t.pz - (p.z != null ? p.z : (sim.heightAt ? sim.heightAt(p.x, p.y) : 0) + 0.3);
      const r = Math.max(0.3, sqrt(dx * dx + dy * dy + dz * dz));
      if (r > reach) continue;
      const Z = r / Math.cbrt(W), Ps = BT.overpressure(Z), i = BT.impulse(Z, W), wind = Ps / (Ps + 2 * P0);
      const ex = dx / r, ey = dy / r, ez = dz / r, R = t.R;
      /* the face it shows the burst: its box seen along the line */
      const A = abs(R[0] * ex + R[3] * ey + R[6] * ez) * t.w * t.h + abs(R[1] * ex + R[4] * ey + R[7] * ez) * t.l * t.h + abs(R[2] * ex + R[5] * ey + R[8] * ez) * t.l * t.w;
      const J = 1.05 * A * i * wind;
      if (!(J > 0.05 * t.m)) continue;
      /* at the middle of that face, a third of the way out toward the burst */
      const ax = t.px - ex * t.rad * 0.3, ay = t.py - ey * t.rad * 0.3, az = t.pz - ez * t.rad * 0.3;
      thingImpulse(sim, t, ex * J, ey * J, ez * J, ax, ay, az);
      TH.stats.blasts++;
    }
  }
  /* An impulse (N s, world) at a world point: the thing woken, moved and turned at once. */
  function thingImpulse(sim     , t     , jx        , jy        , jz        , x        , y        , z        )       {
    if (t.asleep) wake(sim, t);
    t.vx += jx * t.im; t.vy += jy * t.im; t.vz += jz * t.im;
    const rx = x - t.px, ry = y - t.py, rz = z - t.pz;
    const tx = ry * jz - rz * jy, ty = rz * jx - rx * jz, tz = rx * jy - ry * jx, R = t.R;
    const bx = R[0] * tx + R[3] * ty + R[6] * tz, by = R[1] * tx + R[4] * ty + R[7] * tz, bz = R[2] * tx + R[5] * ty + R[8] * tz;
    t.wx += bx / t.Ix; t.wy += by / t.Iy; t.wz += bz / t.Iz;
    if (t.host) { t.host = null; t.hl = null; }
  }
  P.thingImpulse = function (           t     , J     , at     )       {
    if (!t || !J) return;
    const a = at || { x: t.px, y: t.py, z: t.pz };
    thingImpulse(this, t, +J.x || 0, +J.y || 0, +J.z || 0, a.x, a.y, a.z);
  };

  /* ---- dropped things: kit.js's ground items as bodies ------------------------------------------------------------------

     A gun let fall (kit.js: a dead man's long gun, the pistol in his hand), the empty magazine of an emergency change and a
     fumbled one leave his hands where his hands are (at his chest's height for his posture, a little in front of him),
     moving as he was moving, pointing as he pointed, and they fall: a rifle lands on its butt or its muzzle, tips over and
     lies where it comes to rest, on the ground, across a sandbag, against a wall. The ground item kit.js keeps for it
     follows its body (itemFollow), so the man who goes for it goes to where it is, and when it is taken up its body is
     gone. Anything else lying with no body (a gun put down, one a scenario laid out) is given one, at rest where it lies. */
  const GUNISH                          = { long: true, tube: true, pistol: true, mag: true };
  /* the length of a gun by its kind and its weight (EST: a 3.6 kg rifle 0.95 m, a 7.5 kg gun 1.2 m), and a magazine's */
  function gunSize(it     )      {
    const kg = it.kind === 'mag' ? (it.n > 0 ? 0.5 : 0.13) : S.gunKg ? S.gunKg(it.weaponId, it.kind === 'pistol' ? 'PISTOL' : it.kind === 'tube' ? 'AT' : 'RIFLE') : 3.6;
    if (it.kind === 'mag') return { kind: 'mag', l: 0.19, w: 0.03, h: 0.1, m: kg };
    if (it.kind === 'pistol') return { kind: 'pistol', l: 0.2, w: 0.035, h: 0.14, m: kg };
    if (it.kind === 'tube') return { kind: 'gun', l: 1.1, w: 0.1, h: 0.14, m: kg };
    return { kind: 'gun', l: clamp(0.75 + 0.06 * kg, 0.6, 1.25), w: 0.06, h: 0.2, m: kg };
  }
  /* his hands' height (m over the ground) for his posture, and how far in front of his chest */
  const HANDS                         = { stand: 1.15, crouch: 0.75, prone: 0.22 };
  function dropFrom(sim     , u     , it     , hz        , fwd        )       {
    if (it.thing || !TH.on) return;
    const g = gunSize(it), a = u.angle || 0, ca = DM.cos(a), sa = DM.sin(a);
    const x = u.x + ca * fwd, y = u.y + sa * fwd, z = (sim.heightAt ? sim.heightAt(x, y) : 0) + (u.z || 0) + hz;
    /* pointing as he pointed, its muzzle dropping as he goes down; a magazine falls from the well, its lips down */
    const t = sim.thingAdd(g.kind, { x, y, z, yaw: a, pitch: it.kind === 'mag' ? 1.2 : 0.25, roll: 0, vx: (u._vx || 0) * 0.8, vy: (u._vy || 0) * 0.8, vz: -0.4,
      wx: 0, wy: it.kind === 'mag' ? 0 : 1.6, wz: 0 }, { l: g.l, w: g.w, h: g.h, m: g.m, label: it.kind === 'mag' ? 'Magazine' : it.kind === 'pistol' ? 'Pistol' : 'Rifle' });
    if (!t) return;
    t.item = it; it.thing = t; it.len = g.l; sim._itemBodies = (sim._itemBodies || 0) + 1;
    itemFollow(t);
  }
  /* (The trial) The body of a gun item at a place, awake, for a gun that leaves a man's hand into his hands' other acts
     (handle.ts gunToHand: held, then thrown): the same body a gun let fall is given, its item following it. */
  P.thingOfItem = function (           it     , at     )      {
    if (!TH.on || !it || it.thing || !GUNISH[it.kind] || !at) return null;
    const g = gunSize(it);
    const t = this.thingAdd(g.kind, { x: at.x, y: at.y, z: at.z, yaw: at.yaw || 0, pitch: 0, roll: 0 },
      { l: g.l, w: g.w, h: g.h, m: g.m, awake: true, label: it.kind === 'mag' ? 'Magazine' : it.kind === 'pistol' ? 'Pistol' : 'Rifle' });
    if (!t) return null;
    t.item = it; it.thing = t; it.len = g.l; this._itemBodies = (this._itemBodies || 0) + 1;
    itemFollow(t);
    return t;
  };
  /* A body for each new ground item of his made by a call (kit.js keeps the next item's number in sim._giN). */
  function dropped(sim     , u     , n0        , hz        , fwd        )       {
    const G = sim.groundItems;
    if (!G || !TH.on) return;
    for (let i = 0; i < G.length; i++) { const it = G[i]; if (it.id > n0 && GUNISH[it.kind] && !it.thing && (u == null || it.from === u.id)) dropFrom(sim, u, it, hz, fwd); }
  }
  const baseIncap = P.incapacitate;
  if (baseIncap) P.incapacitate = function (           u     ) {
    const n0 = this._giN || 0;
    const r = baseIncap.apply(this, arguments);
    if (TH.on && u && (this._giN || 0) > n0) dropped(this, u, n0, HANDS[u.posture] != null ? HANDS[u.posture] : 1.0, 0.3);
    return r;
  };
  for (const name of ['kitDropMag', 'kitDropFumbled']) {
    const base = P[name];
    if (base) P[name] = function (           u     ) {
      const n0 = this._giN || 0;
      const r = base.apply(this, arguments);
      if (TH.on && u && (this._giN || 0) > n0) dropped(this, u, n0, (HANDS[u.posture] != null ? HANDS[u.posture] : 1.0) + 0.05, 0.25);
      return r;
    };
  }
  /* Once a step: an item lying with no body is given one where it lies, at rest; a body whose item has been taken up is
     gone (it is in a man's hands, his gun or his magazine). */
  function syncItems(sim     )       {
    const G = sim.groundItems, L = sim.things;
    if (G && G.length) for (let i = 0; i < G.length; i++) {
      const it = G[i];
      if (it.thing || !GUNISH[it.kind] || it.x == null) continue;
      const g = gunSize(it);
      const t = sim.thingAdd(g.kind, { x: it.x, y: it.y, yaw: it.angle || 0, roll: Math.PI / 2 }, { l: g.l, w: g.w, h: g.h, m: g.m, label: 'Rifle' });
      if (t) { t.item = it; it.thing = t; it.len = g.l; itemFollow(t); }
    }
    if (!L) return;
    let gone               = null, n = 0;
    for (let i = 0; i < L.length; i++) { const t = L[i]; if (!t.item) continue; n++; if (!G || G.indexOf(t.item) < 0) (gone || (gone = [])).push(t); }
    if (gone) for (const t of gone) { t.item.thing = null; t.item = null; P.thingRemove.call(sim, t); n--; }
    sim._itemBodies = n;
  }
  TH.syncItems = syncItems;

  /* ---- the battle's hand on them ------------------------------------------------------------------------------------- */

  /* A thing of a kind put into the battle: at rest where it is put (asleep, its foot on the ground and the battle told),
     or moving if given a velocity. at: { x, y, z?, yaw?, pitch?, roll?, vx?, vy?, vz?, wx?, wy?, wz? }; o: { fill?, fluid?,
     l?, w?, h?, m?, label?, awake? }. */
  P.thingAdd = function (           kind        , at     , o      )      {
    if (!TH.on || !at) return null;
    const t = make(this, kind, at, o);
    if (!t) return null;
    (this.things || (this.things = [])).push(t);
    const moving = (at.vx || at.vy || at.vz || at.wx || at.wy || at.wz || at.z != null) || (o && o.awake);
    if (!moving && seatFlush(this, t)) {
      /* put down at rest: asleep where it stands, the battle told */
      t.asleep = true; t.sup = []; t.footZ = this.heightAt ? this.heightAt(t.px, t.py) : 0;
      tell(this, t);
    }
    return t;
  };
  /* (Take hold 7.43.2) Put down at rest, it lies flush on the ground's own slope under it, its lowest point on that plane.
     Until 7.43.2 it was set level at the height under its middle: on a 12 degree slope a crate floated on the downhill
     side and stood buried on the uphill, asleep, and the first thing put on it woke it into a jump onto the slope (and
     threw what was put on it 0.2 m). Where the slope is steeper than its grip on earth holds, it is left awake, to slide
     as it would. True: it can rest there. On level ground nothing is changed. */
  function seatFlush(sim     , t     )          {
    if (!sim.heightAt) return true;
    const e = Math.max(0.1, t.rad * 0.7), x = t.px, y = t.py;
    const gx = (sim.heightAt(x + e, y) - sim.heightAt(x - e, y)) / (2 * e), gy = (sim.heightAt(x, y + e) - sim.heightAt(x, y - e)) / (2 * e);
    const s = sqrt(gx * gx + gy * gy);
    if (s < 1e-4) return true;
    const l = sqrt(s * s + 1), nx = -gx / l, ny = -gy / l, nz = 1 / l, sn = sqrt(nx * nx + ny * ny);
    /* the turn that takes its up to the ground's: about the level axis z x n, through the angle whose cosine is nz */
    const aw = sqrt((1 + nz) / 2), s2 = sqrt((1 - nz) / 2), ax = -ny / sn * s2, ay = nx / sn * s2;
    const bw = t.qw, bx = t.qx, by = t.qy, bz = t.qz;
    t.qw = aw * bw - ax * bx - ay * by; t.qx = aw * bx + ax * bw + ay * bz; t.qy = aw * by - ax * bz + ay * bw; t.qz = aw * bz + ax * by - ay * bx;
    matrix(t);
    /* its lowest point on the plane through the ground under its middle */
    const z0 = sim.heightAt(x, y);
    let lo = Infinity;
    for (let i = 0; i < t.n; i++) { const p = world(t, i), d = nx * (p[0] - x) + ny * (p[1] - y) + nz * (p[2] - z0); if (d < lo) lo = d; }
    const k = -lo + 0.0005;
    t.px += nx * k; t.py += ny * k; t.pz += nz * k;
    for (let i = 0; i < t.n; i++) { const p = world(t, i); t.last[3 * i] = p[0]; t.last[3 * i + 1] = p[1]; t.last[3 * i + 2] = p[2]; }
    return s <= (gripOf(t).earth || 0.5);
  }
  /* ...put aboard a hull at rest (x, y, z in the hull's own frame: the datum's, a lorry's sheet's), asleep there */
  P.thingAboard = function (           kind        , v     , at     , o      )      {
    if (!TH.on || !v || !at) return null;
    const H = hullOf(this, v, this._dt || 1 / 30);
    hullAt(H, 1);
    const R = H.R, d = H.o;
    const lx = at.x, ly = at.y, lz = at.z;
    const t = make(this, kind, { x: d[0] + R[0] * lx + R[1] * ly + R[2] * lz, y: d[1] + R[3] * lx + R[4] * ly + R[5] * lz, z: d[2] + R[6] * lx + R[7] * ly + R[8] * lz, yaw: 0 }, o);
    if (!t) return null;
    /* its attitude: the hull's, turned by its own yaw in the bed */
    const yaw = at.yaw || 0, cy = DM.cos(yaw / 2), sy = DM.sin(yaw / 2), q = H.q1;
    t.qw = q[0] * cy - q[3] * sy; t.qx = q[1] * cy + q[2] * sy; t.qy = q[2] * cy - q[1] * sy; t.qz = q[3] * cy + q[0] * sy;
    matrix(t);
    for (let i = 0; i < t.n; i++) { const p = world(t, i); t.last[3 * i] = p[0]; t.last[3 * i + 1] = p[1]; t.last[3 * i + 2] = p[2]; }
    (this.things || (this.things = [])).push(t);
    t.asleep = true; t.sup = [];
    keepAboard(t, H);
    t.rmu = gripOf(t).wood;
    keepPose(t);
    return t;
  };
  P.thingRemove = function (           t     )       {
    const L = this.things;
    if (!L || !t) return;
    const i = L.indexOf(t);
    if (i >= 0) L.splice(i, 1);
    setAside(this, t);
    if (t.obj) t.obj.gone = true;
    /* (Small things in the hand) and out of the arms of whoever had it: a bottle shot out of a hand drawn back to throw stayed in them, unseen, and they were full */
    const HB = S.handleModel;
    if (HB && HB.letGo) for (const u of [t.held, t.held2]) if (u && (u.carry && u.carry.t === t || u.carry2 && u.carry2.t === t)) HB.letGo(this, u, t, null);
    wake(this, t);
  };
  /* The things within r of (x, y). */
  P.thingsNear = function (           x        , y        , r        )        {
    const out        = [];
    for (const t of this.things || []) if ((t.px - x) ** 2 + (t.py - y) ** 2 <= r * r) out.push(t);
    return out;
  };
  P.thingOf = function (           o     )      { return o && o.thing ? o.thing : null; };
  /* Its energy (J): moving, turning and its weight's height. The tests' measure that a thing left alone only loses. */
  P.thingEnergy = function (           t     )         {
    return 0.5 * t.m * (t.vx * t.vx + t.vy * t.vy + t.vz * t.vz) + 0.5 * (t.Ix * t.wx * t.wx + t.Iy * t.wy * t.wy + t.Iz * t.wz * t.wz) + t.m * TH.g * t.pz;
  };
  /* Its lowest point above the ground under it, and how far it leans from the way it was made to stand (rad). */
  P.thingRest = function (           t     )      {
    let lo = Infinity;
    for (let i = 0; i < t.n; i++) { const p = world(t, i); const g = this.heightAt ? this.heightAt(p[0], p[1]) : 0; lo = Math.min(lo, p[2] - g); }
    return { clear: lo, tilt: Math.acos(clamp(t.R[8], -1, 1)), asleep: t.asleep, host: t.host };
  };
  TH.api = { make, matrix, world, velAt, addAt, wake, hullOf, hullAt, contact, inBox, inDrum, thingImpulse, keepAboard, sleep, tell, setAside, nearBoxes, axesOf, stuff };

  if (root.CinderEngine) root.CinderEngine.system({
    name: 'things',
    reads: ['vehicles.pose', 'ground', 'objects', 'things'], writes: ['things', 'objects', 'vehicles.riders'],
    phase: 'end', after: ['chassis', 'aboard'],
    when: (sim     ) => TH.on && !!((sim.things && sim.things.length) || (sim.groundItems && sim.groundItems.length)),
    run(sim     , dt        ) { sim.thingsStep(dt); },
  });
  root.CinderThings = { model: TH, kinds: THING };
  if (typeof module !== 'undefined') module.exports = root.CinderThings;
})(typeof globalThis !== 'undefined' ? globalThis : this);

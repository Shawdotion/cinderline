/* GENERATED from src/hull.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* hull.ts (Open water, piece 2): a ship is a body on the sea. One shape for her buoyancy, her stability, her motions and
   her drawing: her lines.

   THE LINES        A ship's hull is drawn by naval architects as sections, one at each station along her length: the
                    shape of a slice through her. Here each class's lines are made from her length, beam, draught and
                    depth and three numbers for her fullness: the block coefficient (how much of the box L B T she fills),
                    the midship coefficient (how square her middle section is) and the waterplane coefficient (how full
                    her waterline is). The waterline runs parallel through her middle body and narrows to the stem and the
                    stern as 1 - s^p, p from the waterplane coefficient; each section is 1 - (depth / draught)^q from
                    the waterline down, q from how full that section is (square amidships, a V at the ends), the ends'
                    fullness set so the whole hull fills the block it should; above the waterline the side flares out to
                    the deck, most at the bow, and the deck rises fore and aft by her sheer; the stem rakes forward over
                    the water and the stern overhangs it. Everything below reads these sections and nothing else: her
                    displacement and centre of buoyancy, her waterplane and its inertia, her metacentric height (how
                    stiff she is in roll) and the righting arm at any heel, and the drawn hull. Shape first: published
                    stability and seakeeping figures only referee what comes out.
   AFLOAT           Every substep, each section is cut by the sea's surface across it: the waves' height where it lies
                    (as felt at its own mean depth, the Smith effect: waves.ts under), tilted by the waves' slope, and
                    moved on through the step at its own rate. What of the section is under that line is pressed up,
                    rho g A dx, square to the wave's surface, at the middle of what is under (Froude and Krylov's force,
                    with the hydrostatic). So a ship heels where her immersed shape's centre swings out (her own
                    metacentric height), pitches over the long waves, heaves on them, rolls in a beam sea, and if her
                    weight is too high she capsizes by the same sums. The water she moves when she moves is carried with
                    her (each section's added mass, Lewis's forms: a33 = rho pi b^2 / 8 C, a22 = rho pi T^2 / 2) and the
                    waves she makes as she heaves take energy away (each section's damping, b33 = rho g^2 A^2 / w^3, A the
                    ratio of the wave a section makes to its own heave, 2 sin(k b / 2) exp(-k T_m), at her heave's own
                    frequency); a wave's own acceleration presses on the water she carries (the diffraction force,
                    a33 times the water's acceleration). Rolling, the eddies off her bilge keels take most of what she
                    loses (EST 6 % of critical: Ikeda's method is the road).
   WAY ON HER       Her resistance ahead is the world's (ships.ts: ITTC-57 friction with its form factor, Holtrop and
                    Mennen's wave-making, the air): one model of it at every distance. Her screw pushes as ships.ts pushes,
                    less as it comes out of the water when she pitches (racing). Across the water her hull is a wing of
                    very low aspect ratio: the force and moment of a drift and a turn by Clarke, Gedling and Hine's
                    (1983) linear terms from her proportions, and each section's cross-flow drag for a drift too steep
                    for them (Cd EST 1). Her rudder is a wing of aspect 1.6 (EST) behind the screw, in its race, its lift
                    2 pi A / (A + 2) per radian to its stall (EST 0.6 rad), its area 1.7 % of L T (EST).
   THE HELMSMAN     holds the course he is given: helm by the error and against the swing (EST gains), at the rudder's
                    rate (2.5 degrees a second) and to its stops (35 degrees). The engine room gives the power the
                    telegraph rings (ships.ts master's service rating ahead).
   WHAT IS LEFT     Her added resistance in waves as a mean force (the short waves reflected off her bow: ships.ts has
                    it for the world, not yet felt here); the wind's push on her side; her motions' memory of the waves
                    she has made (the radiation is at one frequency, her own); crews, decks, guns and damage (the road).

     S.hullModel.on               the switch
     S.shipClasses                her lines and weights, by class (this world's names)
     S.hullModel.lines(C)         her stations: each a closed section ring (y, z from the keel), its spacing, its fullness
     S.hullModel.hydro(H, T)      at an even keel and draught T: volume, LCB, KB, waterplane area, BM (transverse, long.)
     P.launchShip(cls, o)         a ship of the battle: {x, y, heading (rad), speed (m/s), cargoT, name, side}
     v.helm                       {course (rad), power (W), astern, rudder (rad), order (rad), why} */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath, E = root.CinderEngine;
  const CH = S.chassisModel, SHp = root.CinderShips, Wv = root.CinderWaves;
  if (!CH || !CH.api || !SHp || !Wv) return;
  const API = CH.api;
  const G = 9.81, RHO = 1025, KN = 1852 / 3600;
  const sqrt = Math.sqrt, abs = Math.abs;
  const clamp = (v        , a        , b        ) => v < a ? a : v > b ? b : v;
  const HU      = S.hullModel || (S.hullModel = { on: true });
  /* the stations along the waterline between the perpendiculars, and the ring's points a side */
  HU.N = 24; HU.SIDE = 10;
  HU.roll = 0.06;          // roll damping, of critical (EST: bilge keels, moderate amplitudes)
  HU.rudder = { area: 0.017, aspect: 1.6, stall: 0.6, rate: 2.5 * Math.PI / 180, max: 35 * Math.PI / 180, x: -0.5 };
  HU.screw = { x: -0.47, z: 0.4, dia: 0.65 };

  /* ---- the classes ---------------------------------------------------------------------------------------------- */
  /* The world's merchant ships (ships.ts CLASSES) with the rest of their form; two warships of this world (EST, in the band
     of real ships of their kind: a fast battleship of the 1940s, a fleet destroyer of the same years). D: depth to the
     main deck amidships; KG: the centre of gravity over the keel in her loading (EST: a fraction of D, as such ships
     are); kxx, kyy: her radii of gyration in roll (of B) and pitch (of L); flare: the side's spread from the waterline
     to the deck at the bow (of the half-beam); rake, over: the stem's and the stern's overhang at the deck (m); sheer:
     the deck's rise at the stern and at the bow (m); top: her superstructure, [x0, x1 (of L from midships), half width
     (of B), height over the deck (m), kind]. */
  SHp.CLASSES.battleship = SHp.CLASSES.battleship || { key: 'battleship', name: 'fast battleship', L: 250, B: 34, T: 10.6, cb: 0.59, cm: 0.985, cwp: 0.71, lcb: -1.0,
    light: 54500, dwt: 0, cap: {}, mcr: 157e6, service: 25, etaD: 0.68, At: 1400, Lbwl: 70, a11: 0.05, note: 'nine big guns in three turrets, armour belt and deck' };
  SHp.CLASSES.destroyer = SHp.CLASSES.destroyer || { key: 'destroyer', name: 'fleet destroyer', L: 110, B: 11.3, T: 3.8, cb: 0.48, cm: 0.80, cwp: 0.70, lcb: -2.0,
    light: 2330, dwt: 0, cap: {}, mcr: 44e6, service: 18, etaD: 0.65, At: 120, Lbwl: 45, a11: 0.04, note: 'four guns, torpedo tubes, depth charges' };
  /* (The fleet) a fleet carrier of the 1940s, her flight deck and hangar over a long fine hull; an attack transport, a
     cargo liner's hull with her landing craft in davits down both sides and her troops between decks (EST, in the band of
     real ships of their kinds) */
  SHp.CLASSES.carrier = SHp.CLASSES.carrier || { key: 'carrier', name: 'fleet carrier', L: 250, B: 28.3, T: 8.7, cb: 0.58, cm: 0.97, cwp: 0.74, lcb: -1.5,
    light: 36500, dwt: 0, cap: {}, mcr: 110e6, service: 20, etaD: 0.68, At: 1800, Lbwl: 60, a11: 0.05, note: 'a flight deck and a hangar, ninety aircraft' };
  SHp.CLASSES.transport = SHp.CLASSES.transport || { key: 'transport', name: 'attack transport', L: 143, B: 21.2, T: 7.6, cb: 0.62, cm: 0.97, cwp: 0.75, lcb: 0,
    light: 14700, dwt: 0, cap: {}, mcr: 6.6e6, service: 16, etaD: 0.66, At: 450, Lbwl: 30, a11: 0.06, note: 'a battalion between decks, its landing craft in davits' };
  /* (Boats away) the landing craft (seaborne.js's kinds): an assault boat, thirty-six men in her well and a ramp for her
     bow; an armoured assault boat, the same men behind armour on two small engines; a tank landing craft, four vehicles
     in her well and a ramp the width of her bow. Beamy, bluff and shallow, built to run up onto a beach and off it again
     (EST, in the band of real boats of their kinds: L and B on the waterline, light her own weight with her crew and
     fuel, her men or vehicles her cargo, cap.t what she was built to carry: her lines' draught T is hers laden with it).
     Their speed is what the world's resistance gives their power, not a figure:
     the assault boat 10.3 knots laden and 11.3 light by these sums on 168 kW, where such boats were rated 9 and 12. */
  SHp.CLASSES.lcvp = SHp.CLASSES.lcvp || { key: 'lcvp', name: 'assault boat', L: 10.4, B: 3.0, T: 0.7, cb: 0.52, cm: 0.75, cwp: 0.82, lcb: -2.0,
    light: 8.2, dwt: 0, cap: { t: 3.6, men: 36 }, mcr: 168e3, service: 9, etaD: 0.5, At: 6, Lbwl: 2, a11: 0.08, note: 'thirty-six men, a ramp for her bow' };
  SHp.CLASSES.lca = SHp.CLASSES.lca || { key: 'lca', name: 'armoured assault boat', L: 12.0, B: 2.9, T: 0.65, cb: 0.55, cm: 0.78, cwp: 0.83, lcb: -1.5,
    light: 9.1, dwt: 0, cap: { t: 3.6, men: 36 }, mcr: 97e3, service: 7, etaD: 0.5, At: 6.5, Lbwl: 2.2, a11: 0.08, note: 'thirty-six men behind armour, a ramp for her bow' };
  SHp.CLASSES.lct = SHp.CLASSES.lct || { key: 'lct', name: 'tank landing craft', L: 29, B: 8.6, T: 1.05, cb: 0.82, cm: 0.95, cwp: 0.9, lcb: -1.0,
    light: 100, dwt: 0, cap: { t: 120, vehicles: 4 }, mcr: 500e3, service: 8, etaD: 0.5, At: 45, Lbwl: 5, a11: 0.06, note: 'four tanks or lorries, a ramp the width of her bow' };
  const FORM                      = {
    freighter: { D: 9.8, KG: 0.64, kxx: 0.36, kyy: 0.25, flare: 0.12, rake: 4, over: 5, sheer: [0.8, 1.8], transom: false, colour: '#26292b', boot: '#7a2b24', house: '#e2dfd5',
      top: [[-0.46, -0.30, 0.42, 9.5, 'bridge'], [-0.40, -0.36, 0.08, 15, 'funnel'], [0.05, 0.08, 0.05, 11, 'mast'], [0.30, 0.33, 0.05, 11, 'mast']] },
    tanker: { D: 8.4, KG: 0.56, kxx: 0.36, kyy: 0.25, flare: 0.1, rake: 3.5, over: 4, sheer: [0.6, 1.5], transom: false, colour: '#2b2e2b', boot: '#7a2b24', house: '#e2dfd5',
      top: [[-0.47, -0.33, 0.44, 10, 'bridge'], [-0.43, -0.39, 0.08, 15, 'funnel']] },
    roro: { D: 15.5, KG: 0.62, kxx: 0.37, kyy: 0.25, flare: 0.08, rake: 5, over: 2, sheer: [0, 1.2], transom: true, colour: '#e6e6e0', boot: '#7a2b24', house: '#eceae2',
      top: [[-0.48, 0.42, 0.48, 6, 'deckhouse'], [0.30, 0.42, 0.44, 11, 'bridge'], [-0.10, -0.04, 0.10, 14, 'funnel']] },
    battleship: { D: 15.5, KG: 0.70, kxx: 0.38, kyy: 0.24, flare: 0.22, rake: 9, over: 6, sheer: [1.0, 4.5], transom: true, colour: '#6b7176', boot: '#3a3d40', house: '#7b8186',
      top: [[-0.10, 0.12, 0.30, 12, 'citadel'], [0.02, 0.08, 0.12, 30, 'tower'], [-0.08, -0.02, 0.09, 17, 'funnel'], [0.22, 0.28, 0.28, 3.5, 'turret'],
        [0.15, 0.21, 0.28, 6, 'turret'], [-0.27, -0.21, 0.28, 3.5, 'turret']] },
    destroyer: { D: 6.6, KG: 0.62, kxx: 0.38, kyy: 0.24, flare: 0.2, rake: 4, over: 2, sheer: [0.4, 2.6], transom: true, colour: '#7b8287', boot: '#3a3d40', house: '#868d92',
      top: [[0.12, 0.24, 0.32, 5, 'bridge'], [-0.04, 0.02, 0.10, 6.5, 'funnel'], [0.28, 0.32, 0.20, 2.5, 'turret'], [-0.36, -0.32, 0.20, 2.5, 'turret']] },
    /* (The fleet) the carrier: her hull to the hangar deck, the hangar and the flight deck over it (an open deck she
       carries high: EST KG 0.78 of her depth), her island to starboard on the flight deck; the transport: her boats in
       davits along both sides */
    carrier: { D: 14, KG: 0.78, kxx: 0.40, kyy: 0.25, flare: 0.12, rake: 8, over: 6, sheer: [0.5, 2.5], transom: true, colour: '#6f767b', boot: '#3a3d40', house: '#7d848a',
      top: [[-0.46, 0.46, 0.5, 10.5, 'hangar'], [-0.53, 0.53, 0.6, 11.3, 'flightdeck'], [0.02, 0.14, 0.07, 26, 'island', 0.56],
        /* (Recovery) her angled deck: a sponson out over her port side, level with her flight deck, which her landing area
           runs out onto at 9 degrees to port of her keel (deck.ts LAND), so a jet that misses every wire flies off its end
           clear of what is parked forward (EST, game level: 150 m long, 12 m out from her flight deck's edge) */
        [-0.42, 0.18, 0.212, 11.3, 'angled', -0.812]] },
    transport: { D: 12.5, KG: 0.60, kxx: 0.37, kyy: 0.25, flare: 0.1, rake: 5, over: 4, sheer: [0.6, 1.8], transom: false, colour: '#6d7378', boot: '#3a3d40', house: '#7c8388',
      top: [[-0.08, 0.10, 0.40, 9, 'bridge'], [-0.14, -0.09, 0.08, 15, 'funnel'], [0.22, 0.25, 0.05, 14, 'mast'], [-0.30, -0.27, 0.05, 12, 'mast'],
        [-0.36, 0.30, 0.5, 2.2, 'davits', 0, 6]] },
    /* (Boats away) the landing craft: open boats (well: the floor of the well her men stand on, over her keel; her "deck"
       is her gunwale), a bow as wide as her ramp (bow: the waterline's half-breadth at her stem, of her half-beam), her
       bottom rising into the ramp's foot from fore[0] of her half-length to fore[1] of her draught at the stem (such boats
       drew some seven tenths forward of what they drew aft: 0.66 and 0.91 m laden for an assault boat), a square
       transom; a small boat's rudder, larger for her length and put over fast (EST 4.5 % of L T at 25 degrees a second),
       and a diesel or petrol engine that answers its throttle in a couple of seconds (take: of her rating a second; a
       ship's steam takes 2 %) */
    lcvp: { D: 1.9, KG: 0.50, kxx: 0.38, kyy: 0.26, flare: 0.05, rake: 1.1, over: 0.15, sheer: [0.1, 0.35], transom: true, colour: '#5c6b69', boot: '#3a3d40', house: '#4a5654',
      bow: 0.72, fore: [0.5, 0.3], well: 0.45, open: true, N: 12, rudder: { area: 0.045, rate: 25 * Math.PI / 180 }, take: 0.5, astern: 1,
      top: [[-0.5, -0.36, 0.5, 0.9, 'cox'], [0.5, 0.53, 0.42, 0.1, 'ramp']] },
    lca: { D: 1.75, KG: 0.50, kxx: 0.38, kyy: 0.26, flare: 0.05, rake: 1.0, over: 0.15, sheer: [0.1, 0.3], transom: true, colour: '#59625e', boot: '#3a3d40', house: '#474f4c',
      bow: 0.7, fore: [0.5, 0.3], well: 0.4, open: true, N: 12, rudder: { area: 0.04, rate: 25 * Math.PI / 180 }, take: 0.5, astern: 1,
      top: [[-0.5, -0.38, 0.5, 0.8, 'cox'], [0.5, 0.53, 0.42, 0.1, 'ramp']] },
    lct: { D: 2.6, KG: 0.55, kxx: 0.36, kyy: 0.25, flare: 0.02, rake: 1.6, over: 0.3, sheer: [0.2, 0.4], transom: true, colour: '#5f6662', boot: '#3a3d40', house: '#6c736f',
      bow: 0.9, fore: [0.6, 0.26], well: 0.5, open: true, N: 16, rudder: { area: 0.03, rate: 10 * Math.PI / 180 }, take: 0.3, astern: 1,
      top: [[-0.5, -0.38, 0.5, 3.2, 'cox'], [0.5, 0.52, 0.45, 0.1, 'ramp']] }
  };
  /* (The fleet) each class's watch on deck: where each man of it stands */
  const BRIDGE = (x        , hgt        , wing        )        => [['Master', x, -wing, hgt, 0], ['Officer of the watch', x, wing, hgt, 0], ['Helmsman', x - 0.004, 0, hgt, 0]];
  FORM.freighter.crew = [...BRIDGE(-0.305, 7.2, 0.36), ['Lookout', 0.47, 0, 0, 0]];
  FORM.tanker.crew = [...BRIDGE(-0.335, 7.6, 0.38), ['Lookout', 0.47, 0, 0, 0]];
  FORM.roro.crew = [...BRIDGE(0.415, 8.6, 0.4), ['Lookout', 0.47, 0, 0.3, 0]];
  FORM.battleship.crew = [['Captain', 0.075, -0.07, 21, 0], ['Officer of the watch', 0.075, 0.07, 21, 0], ['Helmsman', 0.07, 0, 21, 0],
    ['Lookout', 0.11, -0.25, 9.5, -0.6], ['Lookout', 0.11, 0.25, 9.5, 0.6]];
  FORM.destroyer.crew = [['Captain', 0.235, -0.22, 3.6, 0], ['Officer of the watch', 0.235, 0.22, 3.6, 0], ['Helmsman', 0.23, 0, 3.6, 0], ['Lookout', 0.44, 0, 0, 0]];
  /* (On deck 7.48: her island and the men on it to starboard, her +y on the battle's map, where 7.43 had them to port) */
  FORM.carrier.crew = [['Captain', 0.11, 0.56, 30, 0], ['Officer of the watch', 0.13, 0.56, 30, 0], ['Helmsman', 0.12, 0.56, 30, 0],
    ['Flight deck', 0.3, 0.2, 11.3, 1.2], ['Flight deck', -0.2, 0.45, 11.3, 2.5], ['Flight deck', 0.05, 0.35, 11.3, -0.4],
    /* (Recovery) her landing signal officer, on her angled deck's edge abeam where her jets touch down, facing aft down
       the groove (deck.ts lsoStep) */
    ['Landing signal officer', -0.38, -0.954, 11.3, 3.14]];
  FORM.transport.crew = [...BRIDGE(0.095, 7.2, 0.36), ['Lookout', 0.46, 0, 0, 0], ['Boat crew', 0.0, 0.47, 0, 1.57], ['Boat crew', -0.15, -0.47, 0, -1.57]];
  /* (Boats away) a landing craft's crew: her coxswain at the wheel aft (stood up on his platform, his head over the
     armour round him), her motor mechanic by the engine, her gunners or her bowman who works the ramp; heights over her
     gunwale, so a man standing on the floor of her well is under it */
  FORM.lcvp.crew = [['Coxswain', -0.44, 0.2, -0.75, 0], ['Motor mechanic', -0.40, -0.2, -1.3, 0], ['Gunner', -0.42, 0.42, -0.8, 0], ['Gunner', -0.42, -0.42, -0.8, 0]];
  FORM.lca.crew = [['Coxswain', -0.45, 0.15, -0.7, 0], ['Stoker', -0.40, -0.2, -1.2, 0], ['Sternsheetsman', -0.47, -0.3, -0.7, 0], ['Bowman', 0.40, 0, -1.2, 0]];
  FORM.lct.crew = [['Skipper', -0.44, -0.12, 2.6, 0], ['Coxswain', -0.44, 0.12, 2.6, 0], ['Motor mechanic', -0.38, -0.25, -1.9, 0], ['Deckhand', 0.42, 0.35, -1.9, 0], ['Deckhand', 0.42, -0.35, -1.9, 0]];
  /* (Big guns) a warship's guns (gunnery.ts): each mount the turret of her `top` it stands in [that entry's index, the
     gun's kind (shells.ts NATURE), its guns]; her gunnery's men, each a soldier at his station: in each turret its
     officer, its layer and its trainer (inside it, under its roof), and at her director (her tower's top, a destroyer's
     bridge roof) the gunnery officer who spots, the rangetaker and the director layer. The men who load are the turret's
     loading time (gunnery.ts MOUNT.cycle), not men of their own (UPDATE-BIGGUNS, what is left). `director`: where its
     glass is in her (of L, of B, m over her deck) and the rangefinder's base (m). Her armour (game level, EST, no real
     ship's figures; metres of the battle's steel): the belt along her side [thickness, from and to along her (of L),
     from and to about her waterline (m)], the deck over the citadel [thickness, from, to], each turret's face, roof and
     sides, the director tower's walls. Elsewhere her plating (STEEL below). */
  const GUNNERS = (top       , tops          , x        , h        )        => [
    ...tops.flatMap((i        ) => { const xm = (top[i][0] + top[i][1]) / 2; return [['Turret officer', xm, 0, 0.4, 0], ['Layer', xm, -0.05, 0.4, 0], ['Trainer', xm, 0.05, 0.4, 0]]; }),
    ['Gunnery officer', x, 0, h, 0], ['Rangetaker', x, -0.04, h, 0], ['Director layer', x, 0.04, h, 0]];
  FORM.battleship.crew.push(...GUNNERS(FORM.battleship.top, [3, 4, 5], 0.05, 30));
  /* (Holed) her damage control men (holed.ts: they go below to her holes): a warship's party amidships, a merchant
     ship's carpenter and bosun */
  const DC = (n        )        => Array.from({ length: n }, (_, i) => ['Damage control', -0.02 - 0.02 * i, (i % 2 ? 1 : -1) * 0.18, 0, i % 2 ? 1.57 : -1.57]);
  FORM.battleship.crew.push(...DC(4)); FORM.carrier.crew.push(...DC(4)); FORM.destroyer.crew.push(...DC(2)); FORM.transport.crew.push(...DC(2));
  for (const k of ['freighter', 'tanker', 'roro']) FORM[k].crew.push(['Carpenter', 0.1, 0.15, 0, 1.57], ['Bosun', 0.12, -0.15, 0, -1.57]);
  FORM.battleship.guns = [[3, 'heavy', 3], [4, 'heavy', 3], [5, 'heavy', 3]];
  FORM.battleship.director = [0.05, 0, 31.6, 15];
  FORM.battleship.armour = { belt: [0.33, -0.27, 0.28, -1.5, 3.0], deck: [0.15, -0.27, 0.28], turret: [0.43, 0.18, 0.24], tower: 0.40 };
  FORM.destroyer.crew.push(...GUNNERS(FORM.destroyer.top, [2, 3], 0.18, 5));
  FORM.destroyer.guns = [[2, 'dp', 2], [3, 'dp', 2]];
  FORM.destroyer.director = [0.18, 0, 6.6, 4];
  FORM.destroyer.armour = { belt: null, deck: null, turret: [0.012, 0.008, 0.008], tower: 0.012 };
  HU.FORM = FORM;

  /* ---- the lines ------------------------------------------------------------------------------------------------- */
  /* the waterline's half-breadth along her (of B/2) at s in [-1, 1] (aft to fore): flat through the parallel middle body
     (half-length e), narrowing to the ends as 1 - ((|s| - e) / (1 - e))^p */
  const wl = (s        , e        , p        ) => { const a = abs(s); return a <= e ? 1 : 1 - Math.pow((a - e) / (1 - e), p); };
  HU.lines = function (C     , F     )      {
    const L = C.L, B = C.B, T = C.T, D = F.D, N = F.N || HU.N, NS = HU.SIDE;
    const Cp = C.cb / C.cm;
    /* the parallel middle body grows with fullness (EST: none below a prismatic of 0.6, half her length at 0.85) */
    const e = clamp((Cp - 0.6) / 0.25 * 0.5, 0, 0.5);
    const r = clamp((C.cwp - e) / (1 - e), 0.3, 0.97), p = r / (1 - r);
    /* (Boats away) a landing craft's bow is her ramp: her waterline narrows only to the ramp's width (bw of her half-beam),
       and her bottom rises into its foot over the fore part of her (from fs0 of her half-length, to fr of her draught at
       the stem). A ship's stem comes to a point and her forefoot rises over the last eighth. */
    const bw = F.bow || 0, fs0 = F.fore ? F.fore[0] : 0.88, fr = F.fore ? F.fore[1] : 0.85;
    const wlb = (s        , ee        , pp        ) => s > 0 && bw ? Math.max(bw, wl(s, ee, pp)) : wl(s, ee, pp);
    /* each section's fullness: the midship coefficient through the middle body, falling to the ends' value as the distance
       past it to the power 1.5; the ends' value set (by halving) so that the hull fills its block: Cb = 1/2 int wl beta ds */
    const beta = (s        , be        ) => { const a = abs(s); return a <= e ? C.cm : C.cm - (C.cm - be) * Math.pow((a - e) / (1 - e), 1.5); };
    /* the deck's plan, fuller than the waterline's at the ends (the flare and the overhangs) */
    const pd = Math.max(p * 0.55, 0.6);
    const sheerAt = (s        ) => s >= 0 ? F.sheer[1] * s * s : F.sheer[0] * s * s;
    /* stations between the perpendiculars, at the middles of equal slices, for the ends' fullness be */
    const stations = (be        ) => {
      const out        = [];
      for (let i = 0; i < N; i++) {
        const s = -1 + (i + 0.5) * 2 / N, x = s * L / 2;
        const yw = B / 2 * wlb(s, e, p), bt = beta(s, be);
        const q = clamp(bt / (1 - bt), 0.6, 60);
        /* the keel rises into the forefoot over the last eighth (EST), and into the run aft */
        const zk = s > fs0 ? T * fr * ((s - fs0) / (1 - fs0)) ** 2 : s < -0.9 ? T * 0.55 * ((-0.9 - s) / 0.1) ** 2 : 0;
        const zd = D + sheerAt(s), ydk = B / 2 * Math.max(wlb(s, e * 0.9, pd), 0.06) * (1 + F.flare * Math.max(0, s) * 0.5);
        out.push(ring(x, L / N, yw, ydk, q, zk, T, zd, NS, bt));
      }
      return out;
    };
    /* the ends' fullness, by halving, so that the hull as built (its rings, forefoot and all) fills its block to Cb */
    const cbOf = (be        ) => { let V = 0; for (const s of stations(be)) V += cut(s.poly, s.n, -T, 0, 1).A * s.dx; return V / (L * B * T); };
    let lo = 0.05, hi = 0.999;
    for (let i = 0; i < 36; i++) { const m = (lo + hi) / 2; if (cbOf(m) > C.cb) hi = m; else lo = m; }
    const be = (lo + hi) / 2;
    const st        = stations(be);
    /* the overhangs, above the water: two stations each, out to the stem's rake and the stern's overhang */
    for (const [sg, over] of [[1, F.rake], [-1, F.over]]              ) {
      for (let k = 0; k < 2; k++) {
        const f = (k + 0.5) / 2, x = sg * (L / 2 + f * over), s = sg;
        const zd = D + sheerAt(s), zb = T + (zd - T) * (sg > 0 ? f : (F.transom ? 0.15 : f * 0.8));
        /* (Boats away) a ramp is as wide at its top as at its foot: a flat face raked forward, not a stem */
        const ramp = sg > 0 && bw > 0;
        const ydk = ramp ? B / 2 * bw * 0.95 : B / 2 * Math.max(wl(s * 0.97, e * 0.9, pd), 0.06) * (sg > 0 ? (1 - f) * 0.9 : (F.transom ? 0.9 : 1 - f * 0.8));
        st.push(ring(x, over / 2, ramp ? ydk * 0.95 : 0.02, ydk, 1, zb, zb + 0.01, zd, NS, 0.5));
      }
    }
    st.sort((a     , b     ) => a.x - b.x);
    return { L, B, T, D, e, p, be, q0: C.cm / (1 - C.cm), st, F, C };
  };
  /* A section's ring: up the starboard side from the keel to the deck edge, across the deck, and down the port side,
     NS points a side, every point (y, z), y across her (the chassis's own axes: x forward, y, z up; on the battle's map, whose y runs
     south, her +y is her starboard side: On deck 7.48 found her island set to port by "y left") */
  function ring(x        , dx        , yw        , ydk        , q        , zk        , T        , zd        , NS        , bt        )      {
    const half             = [];
    const Tl = Math.max(0.01, T - zk), nb = NS - 3;
    for (let j = 0; j < nb; j++) {
      const f = j / (nb - 1), z = zk + Tl * (1 - Math.pow(1 - f, 1.6));
      const zeta = (T - z) / Tl;
      half.push([yw * (1 - Math.pow(clamp(zeta, 0, 1), q)), z]);
    }
    /* above the waterline, out to the deck edge */
    for (let j = 1; j <= 3; j++) { const f = j / 3, z = T + (zd - T) * f; half.push([yw + (ydk - yw) * f, z]); }
    const poly           = [];
    for (let j = 0; j < half.length; j++) poly.push(-half[j][0], half[j][1]);
    for (let j = half.length - 1; j >= 0; j--) poly.push(half[j][0], half[j][1]);
    return { x, dx, yw, ydk, zk, zd, q, bt, poly: new Float64Array(poly), n: half.length * 2, a33: 0, a22: 0, b33: 0, dm: 0, A0: 0 };
  }

  /* ---- a section cut by the water ------------------------------------------------------------------------------- */
  /* What of the ring lies where c0 + cy y + cz z < 0 (under the water's line across it): its area and centroid, by
     clipping the ring against the line (Sutherland and Hodgman) and the shoelace. Exact at any heel. */
  const CUT = new Float64Array(256);
  const AR = { A: 0, y: 0, z: 0 };
  function cut(poly              , n        , c0        , cy        , cz        )      {
    let m = 0;
    let py = poly[2 * n - 2], pz = poly[2 * n - 1], pd = c0 + cy * py + cz * pz;
    for (let i = 0; i < n; i++) {
      const y = poly[2 * i], z = poly[2 * i + 1], d = c0 + cy * y + cz * z;
      if (d < 0) {
        if (pd >= 0) { const t = pd / (pd - d); CUT[m++] = py + (y - py) * t; CUT[m++] = pz + (z - pz) * t; }
        CUT[m++] = y; CUT[m++] = z;
      } else if (pd < 0) { const t = pd / (pd - d); CUT[m++] = py + (y - py) * t; CUT[m++] = pz + (z - pz) * t; }
      py = y; pz = z; pd = d;
    }
    let A = 0, Cy = 0, Cz = 0;
    const k = m >> 1;
    for (let i = 0; i < k; i++) {
      const j = (i + 1) % k, y0 = CUT[2 * i], z0 = CUT[2 * i + 1], y1 = CUT[2 * j], z1 = CUT[2 * j + 1], c = y0 * z1 - y1 * z0;
      A += c; Cy += (y0 + y1) * c; Cz += (z0 + z1) * c;
    }
    A *= 0.5;
    if (abs(A) < 1e-9) { AR.A = 0; AR.y = 0; AR.z = 0; return AR; }
    AR.A = abs(A); AR.y = Cy / (6 * A); AR.z = Cz / (6 * A);
    return AR;
  }
  HU.cut = cut;

  /* ---- hydrostatics --------------------------------------------------------------------------------------------- */
  /* upright at draught T over the keel, trim even: her volume, centre of buoyancy (x, z), waterplane area and its centre,
     and the waterplane's inertias (transverse about her centreline, longitudinal about its centre) */
  HU.hydro = function (H     , T        )      {
    let V = 0, Mx = 0, Mz = 0, Aw = 0, Mw = 0, It = 0, Il = 0;
    for (const s of H.st) {
      const a = cut(s.poly, s.n, -T, 0, 1);
      if (!a.A) continue;
      const v = a.A * s.dx; V += v; Mx += v * s.x; Mz += v * a.z;
      const yw = halfAt(s, T), aw = 2 * yw * s.dx;
      Aw += aw; Mw += aw * s.x; It += 2 / 3 * yw * yw * yw * s.dx; Il += aw * s.x * s.x;
    }
    const LCF = Aw ? Mw / Aw : 0;
    Il -= Aw * LCF * LCF;
    return { V, LCB: V ? Mx / V : 0, KB: V ? Mz / V : 0, Aw, LCF, BMt: V ? It / V : 0, BMl: V ? Il / V : 0 };
  };
  /* a section's half-breadth at height z: where the starboard side crosses it */
  function halfAt(s     , z        )         {
    const P = s.poly, h = s.n >> 1;
    for (let j = 0; j < h - 1; j++) {
      const z0 = P[2 * j + 1], z1 = P[2 * j + 3];
      if ((z0 - z) * (z1 - z) <= 0 && z1 !== z0) { const t = (z - z0) / (z1 - z0); return -(P[2 * j] + (P[2 * j + 2] - P[2 * j]) * t); }
    }
    return 0;
  }
  /* the draught at which she displaces m (kg), upright */
  HU.draught = function (H     , m        )         {
    let lo = 0.05, hi = H.D * 1.6;
    for (let i = 0; i < 40; i++) { const t = (lo + hi) / 2; if (RHO * HU.hydro(H, t).V > m) hi = t; else lo = t; }
    return (lo + hi) / 2;
  };
  /* the righting arm GZ at a heel phi (rad), her weight's centre KG over the keel and her displacement m, found by sinking
     her at that heel until she displaces m: GZ = the centre of buoyancy's offset from the weight's, across her */
  HU.gz = function (H     , m        , KG        , phi        )         {
    const c = DM.cos(phi), s = DM.sin(phi);
    /* the water's line: z c - y s ... a plane through (0, h) tilted by phi in the section: d = (z - h) c + y s */
    const disp = (h        ) => { let V = 0, My = 0, Mz = 0; for (const st of H.st) { const a = cut(st.poly, st.n, -h * c, s, c); if (!a.A) continue; const v = a.A * st.dx; V += v; My += v * a.y; Mz += v * a.z; } return { V, y: V ? My / V : 0, z: V ? Mz / V : 0 }; };
    let lo = -H.D, hi = H.D * 2;
    for (let i = 0; i < 40; i++) { const h = (lo + hi) / 2; if (RHO * disp(h).V > m) hi = h; else lo = h; }
    const b = disp((lo + hi) / 2);
    /* the arm about G: the buoyancy's centre's offset across the heeled vertical from the weight's (G at (0, KG)) */
    return -b.y * c + (b.z - KG) * s;
  };

  /* ---- a ship's record ------------------------------------------------------------------------------------------- */
  const LINES = new Map             ();
  function linesOf(key        )      {
    let H = LINES.get(key);
    if (!H) { const C = SHp.CLASSES[key], F = FORM[key]; if (!C || !F) return null; H = HU.lines(C, F); LINES.set(key, H); }
    return H;
  }
  HU.linesOf = linesOf;
  /* The lines as the page draws them: each station's ring split at the design waterline into the bottom (the boot-topping
     and the antifouling under it) and the topsides to the deck, each ring a fixed count of points so the stations loft
     into one surface (gl-world.js glLoft), and the deck's height along her. The same sections that float her. */
  const RINGS = new Map             ();
  HU.drawRings = function (key        )      {
    let R = RINGS.get(key); if (R) return R;
    const H = linesOf(key); if (!H) return null;
    const T = H.T, low               = [], up               = [];
    for (const s of H.st) {
      const bot = Math.min(T, s.zk), Tl = Math.max(0.005, T - bot), yw = s.zk < T ? s.yw : 0.01;
      const lr             = [];
      for (let j = 0; j <= 6; j++) { const z = Math.pow(j / 6, 0.8); lr.push([s.x, yw * (1 - Math.pow(z, s.q)), T - z * Tl]); }
      for (let j = 5; j >= 0; j--) { const z = Math.pow(j / 6, 0.8); lr.push([s.x, -yw * (1 - Math.pow(z, s.q)), T - z * Tl]); }
      low.push(lr);
      const zb = Math.max(T, s.zk), ur             = [];
      const pts = [[yw, zb], [yw + (s.ydk - yw) / 3, zb + (s.zd - zb) / 3], [yw + 2 * (s.ydk - yw) / 3, zb + 2 * (s.zd - zb) / 3], [s.ydk, s.zd]];
      for (const p of pts) ur.push([s.x, -p[0], p[1]]);
      for (let j = pts.length - 1; j >= 0; j--) ur.push([s.x, pts[j][0], pts[j][1]]);
      up.push(ur);
    }
    const F = H.F;
    R = { low, up, L: H.L, B: H.B, T, D: H.D, deckAt: (x        ) => { const s = clamp(2 * x / H.L, -1.2, 1.2); return H.D + (s >= 0 ? F.sheer[1] : F.sheer[0]) * s * s; } };
    RINGS.set(key, R);
    return R;
  };
  /* Lewis's two-parameter sections (Lewis 1929; Lloyd's Seakeeping, 1989): the heave added mass coefficient of a section
     of half-beam to draught H0 and area coefficient sigma */
  function lewis33(H0        , sg        )         {
    const c1 = (3 + 4 * sg / Math.PI) + (1 - 4 * sg / Math.PI) * ((H0 - 1) / (H0 + 1)) ** 2;
    const a3 = (-c1 + 3 + sqrt(Math.max(0, 9 - 2 * c1))) / c1, a1 = (H0 - 1) / (H0 + 1) * (a3 + 1);
    return ((1 + a1) ** 2 + 3 * a3 * a3) / ((1 + a1 + a3) ** 2);
  }
  function makeShip(sim     , v     , b     )      {
    const key = v.shipClass, C = SHp.CLASSES[key], F = FORM[key], H = linesOf(key);
    if (!C || !F || !H) return null;
    const h = SHp.hull(key, v.cargoT || 0);
    const m = h.mass * 1000, T = HU.draught(H, m), hy = HU.hydro(H, T), KG = F.KG * H.D;
    /* each section's water: added mass in heave and sway, its mean depth, its heave damping at her heave's frequency */
    let A33 = 0, A22 = 0, A55 = 0, A66 = 0;
    for (const s of H.st) {
      const a = cut(s.poly, s.n, -T, 0, 1), bw = 2 * halfAt(s, T), Tl = Math.max(0.05, T - s.zk);
      s.A0 = a.A;
      if (!a.A || bw < 0.05) { s.a33 = s.a22 = s.b33 = 0; s.dm = 0; continue; }
      const sg = clamp(a.A / (bw * Tl), 0.3, 0.99), H0 = clamp(bw / (2 * Tl), 0.25, 6);
      s.a33 = RHO * Math.PI / 8 * bw * bw * lewis33(H0, sg);
      s.a22 = RHO * Math.PI / 2 * Tl * Tl;
      s.dm = a.A / bw;
      A33 += s.a33 * s.dx; A22 += s.a22 * s.dx; A55 += s.a33 * s.x * s.x * s.dx; A66 += s.a22 * s.x * s.x * s.dx;
    }
    const w3 = sqrt(RHO * G * hy.Aw / (m + A33)), k3 = w3 * w3 / G;
    for (const s of H.st) {
      if (!s.A0) continue;
      const bw = 2 * halfAt(s, T), Ab = 2 * Math.abs(DM.sin(k3 * bw / 2)) * DM.exp(-k3 * s.dm);
      s.b33 = RHO * G * G * Ab * Ab / (w3 * w3 * w3);
    }
    const GM = hy.KB + hy.BMt - KG;
    const Ixx = m * (F.kxx * H.B) ** 2, Iyy = m * (F.kyy * H.L) ** 2, Izz = m * (F.kyy * H.L) ** 2;
    /* roll's added inertia (EST a fifth of her own) and its damping at her roll's own frequency */
    const A44 = 0.2 * Ixx, w4 = GM > 0 ? sqrt(m * G * GM / (Ixx + A44)) : 0.2;
    const B44 = 2 * HU.roll * sqrt(Math.max(1, m * G * Math.max(GM, 0.05)) * (Ixx + A44));
    /* Clarke, Gedling and Hine's linear manoeuvring terms (1983), in her own proportions */
    const tl = (T / H.L) ** 2, Bl = H.B / H.L, BT = H.B / T;
    const Yv = -Math.PI * tl * (1 + 0.4 * C.cb * BT), Yr = -Math.PI * tl * (-0.5 + 2.2 * Bl - 0.08 * BT);
    const Nv = -Math.PI * tl * (0.5 + 2.4 * T / H.L), Nr = -Math.PI * tl * (0.25 + 0.039 * BT - 0.56 * Bl);
    /* (Boats away) a class's own rudder (a small boat's), else a ship's */
    const R = F.rudder ? Object.assign({}, HU.rudder, F.rudder) : HU.rudder, Ar = R.area * H.L * T, Dp = HU.screw.dia * T;
    const rec = {
      key, C, F, H, h, m, T, hy, KG, GM, Ixx, Iyy, Izz, A33, A22, A44, A55, A66, B44, w3, w4,
      Yv, Yr, Nv, Nr, Ar, Dp, rud: R, cgx: hy.LCB, time: NaN, t0: 0, n: H.st.length,
      /* per station, this step: where it was read (X, Y), the waves' height there, rate, acceleration and slope */
      sx: new Float64Array(H.st.length), sy: new Float64Array(H.st.length), sz: new Float64Array(H.st.length), svz: new Float64Array(H.st.length),
      saz: new Float64Array(H.st.length), sgx: new Float64Array(H.st.length), sgy: new Float64Array(H.st.length),
      /* (Surf) the water's own velocity across the ground at each station (waves.ts under: the waves' orbits there) */
      svx: new Float64Array(H.st.length), svy: new Float64Array(H.st.length),
      level: 0, kMax: 2 * Math.PI / (2 * Math.max(H.L / (F.N || HU.N), H.B / 2)), immersed: 1, drX: 0, drY: 0, AL: 0, ALx: 0, ALz: 0
    };
    /* (Afloat) what of her stands in the wind: her topsides over her waterline and her superstructure, and that area's middle */
    let AL = 0, ALx = 0, ALz = 0;
    for (const s of H.st) { const lo = Math.max(T, s.zk), hgt = Math.max(0, s.zd - lo), a = hgt * s.dx; AL += a; ALx += a * s.x; ALz += a * (lo + hgt / 2); }
    for (const tp of F.top || []) { const xm = (tp[0] + tp[1]) / 2 * H.L, len = (tp[1] - tp[0]) * H.L, hgt = tp[3], z0 = H.D + (xm >= 0 ? F.sheer[1] : F.sheer[0]) * (2 * xm / H.L) ** 2;
      /* (Recovery: an angled deck's sponson is a plate up at her flight deck, 0.9 m of it, not a wall from her deck) */
      const plate = tp[4] === 'angled', a = len * (plate ? 0.9 : hgt);
      AL += a; ALx += a * xm; ALz += a * (plate ? z0 + hgt - 0.45 : z0 + hgt / 2); }
    rec.AL = AL; rec.ALx = AL ? ALx / AL : 0; rec.ALz = AL ? ALz / AL : H.D;
    return rec;
  }
  HU.makeShip = makeShip;

  /* ---- put down afloat ---------------------------------------------------------------------------------------------- */
  /* Her mass, her centre of gravity over her centre of buoyancy (so she floats on an even keel) at KG, her inertias with the
     water she carries, and her keel at the draught her weight gives her under the water's level here. */
  CH.seatAfloat = function (sim     , v     , b     )       {
    let S0 = v.hull;
    if (!S0 || S0.key !== v.shipClass) S0 = v.hull = makeShip(sim, v, b);
    if (!S0) return;
    b.m = S0.m; b.cgx = S0.cgx; b.cgy = 0; b.cgz = S0.KG;
    b.Ix = S0.Ixx + S0.A44; b.Iy = S0.Iyy + S0.A55; b.Iz = S0.Izz + S0.A66;
    b.ma = b.ma || new Float64Array(3);
    b.ma[0] = S0.C.a11 * S0.m; b.ma[1] = S0.A22; b.ma[2] = S0.A33;
    b.CdA = 0;
    const a = v.angle || 0, c = DM.cos(a), s = DM.sin(a);
    const sb = sim.seaBodyAt ? sim.seaBodyAt(v.x, v.y) : null, level = sb ? sb.body.level : 0;
    b.qw = DM.cos(a / 2); b.qx = 0; b.qy = 0; b.qz = DM.sin(a / 2);
    b.R = [c, -s, 0, s, c, 0, 0, 0, 1];
    const keel = level - S0.T;
    b.px = v.x + c * b.cgx; b.py = v.y + s * b.cgx; b.pz = keel + b.cgz;
    if (!(b.vx || b.vy)) { const u = v.shipSpeed || 0; b.vx = c * u; b.vy = s * u; }
    b.vz = 0; b.wx = b.wy = b.wz = 0;
    b.wx0 = v.x; b.wy0 = v.y; b.wa0 = v.angle; b.asleep = false; b.still = 0;
  };

  /* ---- the sea's forces, every substep --------------------------------------------------------------------------- */
  const UO = { z: 0, vz: 0, az: 0, sx: 0, sy: 0 };
  /* the waves at each station, once a step: where its waterline's middle is now */
  function sample(sim     , b     , S0     )       {
    const R = b.R, st = S0.H.st, t = sim.time;
    const sb = sim.seaBodyAt ? sim.seaBodyAt(b.px, b.py) : null;
    S0.level = sb ? sb.body.level : 0;
    const sea = sb && sb.sea, hold = sb ? sb.hold : 0;
    for (let i = 0; i < S0.n; i++) {
      const s = st[i], lx = s.x - b.cgx, lz = S0.T - b.cgz;
      const X = b.px + R[0] * lx + R[2] * lz, Y = b.py + R[3] * lx + R[5] * lz;
      S0.sx[i] = X; S0.sy[i] = Y;
      if (sea && s.A0 >= 0) {
        const o = Wv.under(sea, X, Y, t, Math.max(0, s.dm), UO, hold, S0.kMax);
        S0.sz[i] = o.z; S0.svz[i] = o.vz; S0.saz[i] = o.az; S0.sgx[i] = o.sx; S0.sgy[i] = o.sy; S0.svx[i] = o.vx || 0; S0.svy[i] = o.vy || 0;
      } else { S0.sz[i] = 0; S0.svz[i] = 0; S0.saz[i] = 0; S0.sgx[i] = 0; S0.sgy[i] = 0; S0.svx[i] = 0; S0.svy[i] = 0; }
    }
    /* (Afloat) the short waves' mean push off her bow, each along its own way (seaForces applies it) */
    S0.drX = 0; S0.drY = 0;
    if (sea && SHp.reflectRes) {
      const hx = R[0], hy = R[3];
      for (let i = 0; i < sea.n; i++) {
        const ux = sea.UX[i], uy = sea.UY[i], c = -(ux * hx + uy * hy), sh = 0.15 + 0.85 * ((1 + c) / 2) * ((1 + c) / 2), a = sea.A[i] * hold;
        const f = a * a * SHp.reflectRes(S0.h, sea.K[i]) * sh;
        S0.drX += f * ux; S0.drY += f * uy;
      }
    }
    S0.time = sim.time; S0.t0 = b.t;
  }
  HU.sample = sample;
  const SEA_STATS = { substeps: 0, sections: 0 };
  HU.stats = SEA_STATS;
  function seaForces(sim     , b     , v     , h        )       {
    if (!HU.on || !v || !v.shipClass) return;
    const S0 = v.hull; if (!S0 || !b.ma) return;
    if (S0.time !== sim.time) sample(sim, b, S0);
    SEA_STATS.substeps++;
    const R = b.R, st = S0.H.st, el = b.t - S0.t0, g = G;
    /* her rates in the world, for the velocity of each of her points */
    const ox = R[0] * b.wx + R[1] * b.wy + R[2] * b.wz, oy = R[3] * b.wx + R[4] * b.wy + R[5] * b.wz, oz = R[6] * b.wx + R[7] * b.wy + R[8] * b.wz;
    let Vimm = 0, V0 = 0;
    for (let i = 0; i < S0.n; i++) {
      const s = st[i];
      const zeta = S0.sz[i] + el * S0.svz[i] + 0.5 * el * el * S0.saz[i], zdot = S0.svz[i] + el * S0.saz[i];
      const gx = S0.sgx[i], gy = S0.sgy[i], L0 = S0.level + zeta;
      /* the station's keel point in the world, and the water's line across the section in its own (y, z) */
      const lx = s.x - b.cgx;
      const Ax = b.px + R[0] * lx - R[1] * b.cgy - R[2] * b.cgz, Ay = b.py + R[3] * lx - R[4] * b.cgy - R[5] * b.cgz, Az = b.pz + R[6] * lx - R[7] * b.cgy - R[8] * b.cgz;
      const c0 = Az - L0 - gx * (Ax - S0.sx[i]) - gy * (Ay - S0.sy[i]);
      const cy = R[7] - gx * R[1] - gy * R[4], cz = R[8] - gx * R[2] - gy * R[5];
      const a = cut(s.poly, s.n, c0, cy, cz);
      V0 += s.A0 * s.dx;
      if (!a.A) continue;
      SEA_STATS.sections++;
      Vimm += a.A * s.dx;
      /* the point where it is pressed: the middle of what is under */
      const ry = a.y - b.cgy, rz = a.z - b.cgz;
      const px = b.px + R[0] * lx + R[1] * ry + R[2] * rz, py = b.py + R[3] * lx + R[4] * ry + R[5] * rz, pz = b.pz + R[6] * lx + R[7] * ry + R[8] * rz;
      /* Archimedes and Froude-Krylov: rho g A dx, square to the wave's surface */
      const Fb = RHO * g * a.A * s.dx;
      let Fx = -gx * Fb, Fy = -gy * Fb, Fz = Fb;
      /* her point's velocity through the water: up and down against the wave's own, and across her */
      const dx = px - b.px, dy = py - b.py, dz = pz - b.pz;
      const vx = b.vx + oy * dz - oz * dy, vy = b.vy + oz * dx - ox * dz, vz = b.vz + ox * dy - oy * dx;
      const share = s.A0 > 0 ? Math.min(1.5, a.A / s.A0) : 0;
      /* the waves she makes heaving, and the wave's own acceleration on the water she carries */
      Fz += (-s.b33 * (vz - zdot) + s.a33 * S0.saz[i]) * s.dx * share;
      /* across her: each section's cross-flow drag (Cd EST 1 on its draught) */
      /* (Surf) by her section's way across through the water, not over the ground: the water's own orbit there (a breaker's
         run under her quarter) pushes her section as her own sideways way does, so a sea running in under her stern turns it */
      const vl = R[1] * (vx - S0.svx[i]) + R[4] * (vy - S0.svy[i]) + R[7] * vz, Td = Math.max(0, S0.T - s.zk) * share;
      const Fl = -0.5 * RHO * 1.0 * Td * s.dx * abs(vl) * vl;
      Fx += R[1] * Fl; Fy += R[4] * Fl; Fz += R[7] * Fl;
      API.addAt(b, px, py, pz, Fx, Fy, Fz);
    }
    S0.immersed = V0 > 0 ? Vimm / V0 : 0;
    const imm = clamp(S0.immersed, 0, 1);
    /* the water she carries goes with how much of her is in it */
    b.ma[0] = S0.C.a11 * S0.m * imm; b.ma[1] = S0.A22 * imm; b.ma[2] = S0.A33 * imm;
    if (imm <= 0.01) return;
    /* her way through the water, in her own axes */
    const u = R[0] * b.vx + R[3] * b.vy + R[6] * b.vz, vv = R[1] * b.vx + R[4] * b.vy + R[7] * b.vz, r = b.wz;
    /* rolling: the bilge keels' eddies */
    torqueBody(b, -S0.B44 * b.wx * imm, 0, 0);
    /* ahead: the world's resistance, and the air's (ships.ts), opposed to her way */
    const U = abs(u), sea = shipSea(sim, b, S0);
    /* (Afloat) by her signed way, so the water holds her going astern too and the air pushes her lying stopped */
    const Rres = SHp.resist(S0.h, u, sea).R * imm;
    forceBody(b, -Rres, 0, 0, 0, 0, 0);
    /* across: the hull as a wing (Clarke's linear terms), at her speed */
    const Uq = Math.max(U, 0.3), qL = 0.5 * RHO * S0.H.L, L = S0.H.L;
    const Y = qL * L * Uq * (S0.Yv * vv) + qL * L * L * Uq * (S0.Yr * r);
    const Nz = qL * L * L * Uq * (S0.Nv * vv) + qL * L * L * L * Uq * (S0.Nr * r);
    /* (Afloat) on her immersed side, half her draught up, where the water takes it */
    forceBody(b, 0, Y * imm, 0, 0, 0, S0.T / 2 - b.cgz);
    torqueBody(b, 0, 0, Nz * imm);
    /* the screw and the rudder */
    const H0 = v.helm;
    if (H0) {
      const Hs = HU.screw, xs = Hs.x * L, zs = Hs.z * S0.T;
      /* how much of the screw's disc is in the water (her stern's section's waterline over the shaft) */
      const iS = 0, ss = st[iS], zw = S0.level + S0.sz[iS] + el * S0.svz[iS];
      const shaftZ = b.pz + R[6] * (xs - b.cgx) + R[8] * (zs - b.cgz);
      const wet = clamp((zw - (shaftZ - S0.Dp / 2)) / S0.Dp, 0, 1);
      void ss;
      /* (Holed) her engine rooms flooded take her power with them (holed.ts: the share of it she still has) */
      const pf = v.flood ? v.flood.power : 1;
      /* (Boats away: by how much of the screw is in the water, not how much of her: a boat aground with her bow up the
         sand has a fifth of her hull in the sea and all of her screw) */
      const T0 = H0.power > 0 ? SHp.push(S0.h, H0.astern ? u : Math.max(0.05, U), H0.power * pf, H0.astern) * wet : 0;
      forceBody(b, T0, 0, 0, xs - b.cgx, 0, zs - b.cgz);
      /* the rudder in the screw's race: the race's speed from the actuator disc, its angle less the water's own across it */
      const Rd = S0.rud || HU.rudder, xr = Rd.x * L, vr = vv + r * (xr - b.cgx);
      const Vr2 = u * u + Math.max(0, 2 * T0 / (RHO * Math.PI * S0.Dp * S0.Dp / 4));
      const de = H0.rudder + DM.atan2(vr, Math.max(0.3, abs(u))) * Math.sign(u || 1);
      const CLa = 2 * Math.PI * Rd.aspect / (Rd.aspect + 2), dd = clamp(de, -Rd.stall, Rd.stall);
      const CL = CLa * dd * (abs(de) > Rd.stall ? Math.max(0.4, 1 - (abs(de) - Rd.stall) * 1.5) : 1);
      const Lr = 0.5 * RHO * S0.Ar * Vr2 * CL * imm, Dr = 0.5 * RHO * S0.Ar * Vr2 * (0.012 + CL * CL / (Math.PI * Rd.aspect * 0.9)) * imm;
      forceBody(b, -Dr * Math.sign(u || 1), -Lr, 0, xr - b.cgx, 0, 0.45 * S0.T - b.cgz);
    }
    /* (Afloat) The wind on her side: the air's push across her, on all of her that stands out of the water (her topsides
       and her superstructure, S0.AL), at that area's own middle, by the wind as she feels it (the battle's wind less her
       own way). Blendermann's side-force coefficient for a ship beam on (EST 0.9). It sets her drifting to leeward,
       heels her by its height over the water's push back, and turns her as it acts ahead of or behind her middle. Her
       way into the wind is ships.ts's (the air in her resistance). */
    {
      const w = sim.wind || { x: 0, y: 0 }, rx = (w.x || 0) - b.vx, ry = (w.y || 0) - b.vy;
      const wy = R[1] * rx + R[4] * ry, Fy = 0.5 * 1.225 * 0.9 * S0.AL * wy * abs(wy);
      if (Fy) forceBody(b, 0, Fy, 0, S0.ALx - b.cgx, 0, S0.ALz - b.cgz);
    }
    /* (Afloat) The short waves her bow throws back: a mean push along each wave's way, ships.ts's own law of it (STAWAVE-1:
       1/2 rho g B sqrt(B / L_BWL) times the share of a wave of that length her draught turns back, times its height
       squared), by how square to her bow it comes (ships.ts's share by heading); summed once a step (sample) */
    if (S0.drX || S0.drY) API.addAt(b, b.px, b.py, b.pz, S0.drX * imm, S0.drY * imm, 0);
  }
  /* a force in her own axes at a point of her (from her centre of gravity, her axes) */
  function forceBody(b     , fx        , fy        , fz        , rx        , ry        , rz        )       {
    const R = b.R;
    const px = b.px + R[0] * rx + R[1] * ry + R[2] * rz, py = b.py + R[3] * rx + R[4] * ry + R[5] * rz, pz = b.pz + R[6] * rx + R[7] * ry + R[8] * rz;
    API.addAt(b, px, py, pz, R[0] * fx + R[1] * fy + R[2] * fz, R[3] * fx + R[4] * fy + R[5] * fz, R[6] * fx + R[7] * fy + R[8] * fz);
  }
  /* a pure moment about her own axes: two equal and opposite forces a metre either side of her centre */
  function torqueBody(b     , mx        , my        , mz        )       {
    /* M = r x F with r = +-0.5 along an axis square to the moment's: mx about x from forces along z at y = +-0.5 */
    if (mx) { forceBody(b, 0, 0, mx, 0, 0.5, 0); forceBody(b, 0, 0, -mx, 0, -0.5, 0); }
    if (my) { forceBody(b, 0, 0, -my, 0.5, 0, 0); forceBody(b, 0, 0, my, -0.5, 0, 0); }
    if (mz) { forceBody(b, 0, mz, 0, 0.5, 0, 0); forceBody(b, 0, -mz, 0, -0.5, 0, 0); }
  }
  HU.forceBody = forceBody; HU.torqueBody = torqueBody;
  /* the sea and the air as ships.ts takes them: the battle's wind along her (no added resistance in waves here: see WHAT
     IS LEFT) */
  const SEA = { windMs: 0, windRel: 0, Hs: 0, Tp: 0, waveRel: 0 };
  function shipSea(sim     , b     , S0     )      {
    const w = sim.wind || { x: 0, y: 0 }, R = b.R, U = Math.hypot(w.x || 0, w.y || 0);
    /* where the wind comes from, off her bow: the wind blows along (w.x, w.y), so it comes from the other way */
    const along = -(R[0] * (w.x || 0) + R[3] * (w.y || 0)), across = -(R[1] * (w.x || 0) + R[4] * (w.y || 0));
    SEA.windMs = U; SEA.windRel = U > 0 ? DM.atan2(across, along) : 0; SEA.Hs = 0; SEA.Tp = 0; SEA.waveRel = 0;
    void S0;
    return SEA;
  }
  CH.force('hull.sea', seaForces);

  /* ---- the helmsman and the engine room ------------------------------------------------------------------------------- */
  /* Course by the compass: helm by the error and against the swing (EST: a degree of helm a degree off, and her swing's
     time ahead of it), at the rudder's rate, to its stops. The engine: the telegraph's power (W). */
  /* (The fleet) Who has the wheel: the helmsman while he is able; with him down, after a moment (EST 15 s for the next man
     to see it and get there) the officer of the watch, then her master or captain, then anyone of her watch still able.
     While no one has it, the wheel stays where it was left and the rudder with it. */
  /* (Boats away) a landing craft's coxswain has her wheel, and her skipper after him */
  const WHEEL = ['Helmsman', 'Coxswain', 'Officer of the watch', 'Master', 'Captain', 'Skipper'];
  function wheelman(sim     , v     , H0     )      {
    const crew = v.crew; if (!crew || !crew.length || !sim.crewAble) return true;
    const cur = H0.wheelman != null ? crew.find((c     ) => c.id === H0.wheelman) : null;
    if (cur && sim.crewAble(cur)) return cur;
    if (H0.wheelLost == null) H0.wheelLost = sim.time;
    if (sim.time - H0.wheelLost < (cur || H0.wheelman != null ? 15 : 0)) return null;
    let next      = null;
    for (const st of WHEEL) { next = crew.find((c     ) => (c.station || c.role || c.name) === st && sim.crewAble(c)); if (next) break; }
    if (!next) next = crew.find((c     ) => sim.crewAble(c)) || null;
    if (next) { H0.wheelman = next.id; H0.wheelLost = null; }
    return next;
  }
  HU.wheelman = wheelman;
  function helmStep(sim     , v     , dt        )       {
    const H0 = v.helm, b = v._ch, S0 = v.hull;
    if (!H0 || !b || !S0) return;
    /* nobody at the wheel: the rudder stays where it was left */
    if (!wheelman(sim, v, H0) && H0.hand == null) { H0.why = 'nobody at the wheel'; return; }
    const R = b.R, yaw = DM.atan2(R[3], R[0]);
    let err = (H0.course != null ? H0.course : yaw) - yaw;
    err = DM.atan2(DM.sin(err), DM.cos(err));
    /* (Boats away: her swing's time ahead by her own length, a boat's under the four seconds a ship's never comes below) */
    const Rh = S0.rud || HU.rudder, u = Math.max(1, R[0] * b.vx + R[3] * b.vy), Tsw = clamp(S0.H.L / u, Math.min(4, S0.H.L / 4), 60);
    const want = H0.hand != null ? H0.hand : clamp(1.0 * err - 0.8 * Tsw * b.wz, -Rh.max, Rh.max);
    H0.order = want;
    const step = Rh.rate * dt;
    H0.rudder += clamp(want - H0.rudder, -step, step);
    /* (Afloat) The engine room answers the telegraph (H0.telegraph, -3 full astern to 4 flank): her power goes to what is
       rung at the rate her engine takes up load (EST 2 % of her rating a second), down through stop before it goes
       astern (EST: astern gives at most half her rating). Without a telegraph the power rung at her launch stands. */
    if (H0.telegraph != null) {
      /* (Boats away: a boat's reverse gear puts her engine's whole power astern, F.astern of it; a ship's turbines half) */
      const k = clamp(Math.round(H0.telegraph), -3, 4), want = HU.TELEGRAPH[k + 3] * S0.C.mcr * (k < 0 && S0.F.astern ? S0.F.astern / 0.5 : 1);
      const now = H0.astern ? -H0.power : H0.power, rate = (S0.F.take || 0.02) * S0.C.mcr * dt;
      const ps = now + clamp(want - now, -rate, rate);
      H0.power = Math.abs(ps); H0.astern = ps < 0;
    }
  }
  /* the telegraph's orders, of her maximum rating: full, half and slow astern, stop, slow, half and full ahead (full her
     service rating), flank (all of it) (EST) */
  HU.TELEGRAPH = [-0.5, -0.3, -0.12, 0, 0.12, 0.35, 0.85, 1.0];
  HU.TELEGRAPH_NAMES = ['FULL ASTERN', 'HALF ASTERN', 'SLOW ASTERN', 'STOP', 'SLOW AHEAD', 'HALF AHEAD', 'FULL AHEAD', 'FLANK'];
  /* (Afloat) What she is doing, said as her bridge would say it: the telegraph (or her power), and whose hand is on the wheel
     and what course she steers. A ship's orders are her helm's: the vehicles' orders (armor.js vehicleOrders, which reads a
     hull with no running gear as immobilised) are not hers. */
  function said(v     )         {
    const H0 = v.helm; if (!H0) return '';
    const tg = H0.telegraph != null ? HU.TELEGRAPH_NAMES[clamp(Math.round(H0.telegraph), -3, 4) + 3].toLowerCase() : H0.power > 0 ? (H0.astern ? 'astern' : 'under way') : 'stopped';
    const cse = Math.round(((((H0.course != null ? H0.course : v.angle || 0) * 180 / Math.PI + 90) % 360) + 360) % 360);
    return tg.charAt(0).toUpperCase() + tg.slice(1) + (H0.hand != null ? ', the helm in your hands' : ', steering ' + cse + '°');
  }
  /* nor is she the vehicles' AI's to plan (ai-vehicles.js planVehicle asks this first) */
  const underAI = P.vehicleUnderAI;
  P.vehicleUnderAI = function (           v     ) { if (v && v.ship && HU.on) return false; return underAI ? underAI.apply(this, arguments       ) : !(v.team === 1 || this.autoplay) ? false : true; };
  /* (The fleet) her watch, standing at their stations in her frame, for the drawing and the ride (boarding.js crewOutside's
     entries); a man knocked down or killed lies where he fell */
  const outside = P.crewOutside;
  if (outside) P.crewOutside = function (           v     , L     , at     ) {
    if (!(v && v.ship && v.crew && HU.on)) return outside.apply(this, arguments       );
    L = L || []; L.length = 0;
    const F = FORM[v.shipClass], R0 = HU.drawRings ? HU.drawRings(v.shipClass) : null; if (!F || !R0) return L;
    const used                         = {};
    for (const c of v.crew) {
      if (c.dismounted) continue;
      const st = c.station || c.role || c.name, k = used[st] || 0;
      const places = (F.crew || []).filter((p     ) => p[0] === st), p = places[k % Math.max(1, places.length)];
      used[st] = k + 1;
      if (!p) continue;
      const x = p[1] * R0.L, y = p[2] * R0.B, f = R0.deckAt(x) + p[3], limp = c.condition === 'Dead' || c.condition === 'Unconscious';
      L.push({ c, how: limp ? 'sit' : 'stand', kind: 'deck', x, y, f, hz: f + (limp ? 0.9 : 1.62), cz: f + (limp ? 0.6 : 1.3), down: 0, mount: null, limp, face: p[4] || 0 });
    }
    return L;
  };
  for (const k of ['vehicleOrders']) {
    const b0 = P[k];
    if (b0) P[k] = function (           v     ) {
      if (v && v.ship && v.helm && HU.on) { v.path = []; v.intent = said(v); return undefined; }
      return b0.apply(this, arguments       );
    };
  }
  if (E && E.system) E.system({
    name: 'ship.helm', reads: ['vehicles.ships', 'chassis.bodies'], writes: ['vehicles.helm'],
    when: (sim     ) => !!(HU.on && sim._ships && sim._ships.length),
    run(sim     , dt        ) { for (const v of sim._ships) if (!v.editorRemoved) helmStep(sim, v, dt); }
  });

  /* ---- a ship of the battle --------------------------------------------------------------------------------------- */
  const STEEL = { front: 0.012, side: 0.012, rear: 0.012, top: 0.008, turret: 0.012, running: 0.02, exposed: 0.008 };
  const vclass = (key        )      => {
    const C = SHp.CLASSES[key], F = FORM[key]; if (!C || !F) return null;
    return { key: 'ship_' + key, name: C.name, role: C.note || C.name, w: C.L, d: C.B, h: F.D, mass: C.light + 0.06 * C.dwt, navRadius: C.L / 2, speed: 0,
      guns: [], mounts: [], armor: STEEL, traverse: 0, muzzleZ: F.D, turretZ: F.D, turretW: 0.1, turretD: 0.1, turretH: 0.01, barrel: 0, barrelWidth: 0,
      unarmed: true, noTurret: true, ship: key, hullColor: F.colour, label: C.name.toUpperCase(),
      /* (The fleet) her watch's stations, each a soldier of the battle (crewmen.ts makes them, as for any crewed class) */
      stations: (F.crew || []).map((c     ) => c[0]) };
  };
  const CL = S.vehicleClasses;
  if (CL) for (const k of Object.keys(FORM)) { const c = vclass(k); if (c && !CL[c.key]) CL[c.key] = c; }
  /* A ship put on the water: a vehicle of the battle (her body the chassis's), crewless for now (no crew aboard yet: her
     own engine room and helm are this file's), on a course at a speed, the power for that speed rung. */
  P.launchShip = function (           key        , o     )      {
    o = o || {};
    const C = SHp.CLASSES[key]; if (!C || !FORM[key] || !this.makeVehicle) return null;
    const v = this.makeVehicle(o.team || 0, 'ship_' + key, { x: o.x || 0, y: o.y || 0, angle: o.heading || 0 }, o.id || ('ship-' + key + '-' + ((this._ships || []).length + 1)));
    if (!v) return null;
    v.ship = true; v.shipClass = key; v.cargoT = o.cargoT || 0; v.shipName = o.name || C.name;
    v.occupants = []; v.seatsEmptied = true; v.parked = true; v.path = [];
    const h = SHp.hull(key, v.cargoT);
    const kn = o.speed != null ? o.speed : C.service, P0 = SHp.power(h, kn * KN);
    v.shipSpeed = kn * KN;
    v.helm = { course: o.heading || 0, power: Math.min(C.mcr, P0), astern: false, rudder: 0, order: 0, hand: null, why: 'on her course', dodge: null };
    /* (Big guns) her guns and their gunnery (gunnery.ts makes it for a ship with guns; null, none yet). What a shell does
       to her is her own parts' (gunnery.ts: her plates, her turrets, her men, the holes it leaves), not a hull's points
       worn down by bursts near her middle (sim.ts blast's 500 for a vehicle, which one big shell would take): her
       points are put out of that rule's reach. */
    v.battery = null; v.holes = []; v.flood = null;
    /* (Flight deck) the jets she is to have on her deck, parked on her first step (deck.ts) */
    v.wantJets = o.jets || 0;
    /* (Recovery) her wires and their engines, made on the first jet that comes aboard (deck.ts wiresOf) */
    v._wires = null;
    /* (Recovery) her landing signal officer's book: when he last spoke, how often, how many he has waved off */
    v._lso = null;
    v.hp = v.maxHp = 1e9;
    (this._ships || (this._ships = [])).push(v);
    v._ch = null;
    return v;
  };
  /* (Boats away) Her load changed: men up her ramp or off it, a tank driven off. Her weight again (ships.ts hull: the
     draught and the wave-making of the new displacement), and her inertias with it, her weight's height kept at the
     same share of her depth (EST: the men stood in her well, the hull's own weight low in her). The water she carries
     stays her laden draught's (EST). */
  HU.reload = function (v     , cargoT        )       {
    const S0 = v && v.hull, b = v && v._ch; if (!S0 || !b) { if (v) v.cargoT = cargoT; return; }
    if (Math.abs((v.cargoT || 0) - cargoT) < 1e-6) return;
    v.cargoT = cargoT;
    const h = SHp.hull(v.shipClass, cargoT); if (!h) return;
    const m = h.mass * 1000, k = m / S0.m;
    S0.h = h; S0.m = m; S0.Ixx *= k; S0.Iyy *= k; S0.Izz *= k;
    b.m = m; b.Ix = S0.Ixx + S0.A44; b.Iy = S0.Iyy + S0.A55; b.Iz = S0.Izz + S0.A66;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

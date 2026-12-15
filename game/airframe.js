/* GENERATED from src/airframe.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* airframe.ts (Hot metal 7.37.8): an aircraft's body, made of what a round meets in it, and what each thing struck does.

   Until now a jet over the battle could not be lost. Rounds passed through the air it flew in; nothing it had could be
   holed, cut, set alight or killed; its pilot was a man nothing reached. Here a jet is the parts that matter, each a box
   in its own frame, and the battle's own rounds find them:

     THE PARTS      the pilot in his seat (his head, his chest, his belly, his legs, his arms), the armour round him
                    where the type has any (the A-10's titanium tub, 12.7 to 38 mm; the Su-25's welded titanium cockpit
                    and its thick windscreen), the canopy and the windscreen; each engine as its nacelle or bay, its fan
                    or compressor, its hot section, its nozzle, its fuel and oil lines; the fuel cells, each with what it
                    holds, how full it is now, and whether it has a self-sealing liner or reticulated foam; the hydraulic
                    systems as their runs and pumps; the control runs, axis by axis; the wing's spars and its skin, the
                    tailplane, the fins, the moving surfaces; the gun and its ammunition; the stores on their pylons; the
                    fuselage skin round all of it. Published dimensions where there are any, every box an estimate
                    otherwise (EST), each with a short note of what it stands for.
     THE STRIKE     a round's stretch is tested against the parts in the jet's own frame, with the jet where it was at
                    the moment the round was there (a jet at 180 m/s moves three metres in a step, which is the length of
                    its cockpit), and each part met is handed to the round loop as a mark, as rotors.ts does. A skin, a
                    case or a plate costs a round by its material and thickness along the round's path (materials.js),
                    the way a heavier calibre spends itself over a larger hole (de Marre's d^1.5); what is left goes on.
     WHAT A HIT DOES, by what it is, never a pool of points: a fuel cell holed leaks by its holes' area and its head
                    (Torricelli, under the load factor the pilot is pulling); a self-sealing liner closes a hole smaller
                    than it can; an incendiary in the cell's ullage lights the vapour when the fuel is warm enough for
                    its vapour to burn, unless the cell is filled with foam; a leak that runs into a hot bay catches. An
                    engine struck in its fan or core loses thrust by what was broken, and seizes when enough is; a cut
                    fuel line starves it and, by the hot section, burns. A hydraulic system holed loses its fluid at its
                    pump's rate and then its pressure; with every system gone, the type's backup or nothing (the A-10's
                    manual reversion; the fly-by-wire types have none). A control run cut loses that run. A spar or the
                    wing's skin holed loses its section, and the wing fails when the load the pilot pulls passes what is
                    left (a fire weakens aluminium past about 150 degrees and takes most of it by 370). The pilot is
                    wounded by the battle's own rule for a round in a man.
     INTO THE FLYING flight.ts reads one record (af.fly): the thrust left, the extra drag, the lift left, the roll an
                    unequal pair of wings makes and how much aileron he has to hold it, his authority in pitch and roll,
                    the g he dares pull, and whether anybody is flying it at all.
     THE LOSS       a jet that cannot be flown (no pitch, a roll it cannot hold, a wing gone, no thrust, a fire that
                    will not go out, a pilot dead or out cold) is lost: its pilot goes by his seat (ejection.ts) if he
                    can, and it flies on by its own physics until it meets the ground. Then its speed and the fuel left
                    in it make the crash: the fireball by the fuel's mass (CCPS: D = 5.8 m^(1/3), t = 0.45 m^(1/3)), the
                    fuel fire on the ground (fire.js), the blast (the battle's own, from a share of its energy), the dust.

   Written so that any aircraft could carry it (the helicopters move onto it later: rotors.ts's hit points are what this
   replaces), applied to the jets now. Every figure is an estimate (EST) unless a source is named. Its variation (how many
   of a burst's fragments find a part) comes from each jet's own stream (flight.ts seedOf/rand), never the battle's dice.
   S.airframeModel.on is the switch. */
(function (root     ) {
  'use strict';

  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation, P = Sim.prototype;
  const FL = root.CinderFlight, MAT = root.CinderMaterials, DM = root.CinderDMath;
  if (!FL || !MAT || !DM) return;
  const clamp                                              = CS.clamp;
  const G = 9.81;
                                     
                               

  const AF = Sim.airframeModel || (Sim.airframeModel = {});
  if (AF.on === undefined) AF.on = true;
  const on = () => AF.on === true;

  /* ---- the figures ----------------------------------------------------------------------------------------------- */

  Object.assign(AF, {
    /* The calibre the battle's per-metre resistances are set for (materials.js: "about 7 mm of mild steel stops a 7.62
       ball"): 7.62 mm. A round of another calibre pays (d / d0)^1.5 as much per metre (de Marre's form). A round with no
       calibre known is taken as a slug of its mass, a cylinder 4.5 calibres long of 10,000 kg/m3. */
    d0: .00762, bulletRho: 1e4,
    /* the fuel: kg per litre; the discharge coefficient of a ragged hole; the head below which a hole is dry */
    fuelRho: .8, Cd: .6,
    /* the vapour over the fuel burns between these temperatures (C, at sea level; EST from the FAA's flammability
       envelope for Jet A, 38 to 74 C; TS-1's flash point is 28 C); the envelope falls with the pressure height, its lower
       limit about 1 F in 808 ft (a degree C in 443 m) and its upper about 1 F in 512 ft (a degree C in 281 m: FAA AC
       25.981-2A); the fuel in the tanks is the day's temperature and this much more (the fuel carries the engine's and
       the hydraulics' heat away, EST) */
    vapour: { 'JP-8': [38, 74], 'TS-1': [28, 62] }                        , perM: [1 / 443, 1 / 281]        , fuelWarm: 10,
    /* a self-sealing liner closes a hole up to the type's sealMax (m; EST: the liners are made against 12.7 mm, so 13 mm)
       in this long (s) */
    sealS: 8,
    /* a hit by a round of this much energy or more through the wetted part of a cell tears its far wall with the pressure
       it drives through the fuel (hydrodynamic ram, EST; J) and the exit hole is this much larger */
    ramJ: 9000, ram: 4,
    /* the leak that lights in a hot bay (kg/s) */
    leakLights: .03,
    /* a fire: its flame's temperature (C), how far its heat reaches about its box (m), how far further aft it is carried
       by the air going past (m, EST); a fuel fire's own burn (kg/s); an engine fire bottle's seconds */
    flame: 1000, reach: .6, aftReach: 1.4, cellBurn: .4, bottle: 2,
    /* how fast each kind of thing heats in a fire (s, EST: its mass over the area the flame washes) */
    tau: { line: 15, hyd: 15, ctl: 25, spar: 60, wing: 30, skin: 12, cell: 45, surface: 25, tail: 30 }                          ,
    /* the temperature that ruins each: hydraulic lines and their seals, a steel cable, a light-alloy rod (C, EST) */
    ruin: { hyd: 250, ctl: 550, rod: 350, line: 300 }                          ,
    /* the energy that wrecks an engine's stage (J, EST: a 7.62 round takes about 1% of a fan, a 23 mm API a tenth) */
    wreck: { fan: 350e3, core: 160e3, hot: 160e3, nozzle: 900e3, case: 2e6, inlet: 4e6 }                          ,
    /* a hot section struck through its case by this much burns (J, EST); a fan this far gone throws off what is left of
       its row, and a core this far gone seizes */
    hotBurns: 2500, seize: .55,
    /* a control cable or a hydraulic line is cut by this much energy put into it (J, EST) */
    cableJ: 300, hydJ: 500, lineJ: 150,
    /* a hole in the wing spoils the flow over this many times its own area (EST) */
    spoil: 4,
    /* (P2) skin torn by a blast: its drag coefficient on its own area (EST, Hoerner's open cavities and gaps 0.1-0.3,
       the petals in it; a round's hole is a flat plate, 1.2) */
    tornCd: .2,
    /* a fire he cannot put out: after this long (s, EST) he does not wait for the structure */
    fireLimit: 25,
    /* the fuel the engines cannot reach (kg) */
    unusable: 40,
    /* a store struck by an incendiary with this much energy burns (J, EST: Tritonal and TNT do not go off from a bullet,
       but an incendiary into a split case lights them, and he puts it off the rack) */
    storeBurns: 5000,
    /* a cartridge in the drum goes off when an incendiary leaves this much in the drum, or any blow this much (J, EST: an
       HEI fuze or a primer wants a real blow; a spent fragment's touch does not set one off) */
    drumFires: 3000, drumBlow: 8000,
    /* a burst's fragments (explosions.js's casing: its count, its reach, its energies, 4 g pieces): a 4 g steel piece is
       about 8 mm across (a rough cube of 7,850 kg/m3); one striking light alloy faster than this flashes, which lights
       fuel vapour as an incendiary does (m/s, EST: the impact flash of steel on aluminium comes in near a kilometre a
       second); past this many fragments flown at one jet the rest are not flown (a burst that close has done its work) */
    fragMass: .004, fragCal: .008, fragFlash: 1000, fragCap: 2000,
    /* the blast tears what is inside this scaled distance (m/kg^(1/3)) of its TNT charge (blast-throw.js's charge,
       0.8 k^2.2 kg): 0.485, where the battle's own overpressure correlation gives about 4.2 MPa side-on; set so that k = 1
       (0.8 kg) tears to 0.45 m (EST) */
    tearZ: .4847,
    /* the crash: the share of its kinetic energy that goes into the air as a blast (EST), J per kg of TNT */
    crashShare: .1, tntJ: 4.184e6,
    stats: { jets: 0, groundRounds: 0, hits: 0, byPart: {}                          , byKind: {}                          , effects: {}                          ,
      lost: 0, ejected: 0, crashed: 0, home: 0, bursts: 0 },
  });
  const count = (o                        , k        , n         ) => { o[k] = (o[k] || 0) + (n ?? 1); };

  /* ---- the types ----------------------------------------------------------------------------------------------------

     A part: its box in the airframe's frame (x forward from the datum flight.ts flies, y to starboard, z up; the datum is
     where air-models.js draws each model from, about the middle of its length, a couple of metres over its wheels); what
     kind of thing it is; its wall (the skin or case a round crosses going in and coming out: material, mm) and what fills
     it (a material and the share of the path through it that is solid). Plates are boxes as thick as the plate, solid. */
                                                                                                                                                                            
                  
                                                                    
                                                     
                                   
                                                               
                                                                                       
                                                                            
                                 
                                                                    
                         
   
                                                                            
                  
                                                                   
                                                                                                     
                                                                                                                                      
                  
   
  const B = (x0        , x1        , y0        , y1        , z0        , z1        ) => ({ x: [x0, x1]        , y: [y0, y1]        , z: [z0, z1]         });
  const one = (key        , say        , kind      , b                               , more                )       => ({ key, say, kind, ...b, ...(more || {}) });
  /* A part on each side, from its starboard box: '#' in a key or a run or an engine is L or R, '%' in its words port or
     starboard. */
  function pair(key        , say        , kind      , b                               , more                )         {
    return [-1, 1].map((s) => {
      const k = s < 0 ? 'L' : 'R', w = s < 0 ? 'port' : 'starboard', m      = { ...(more || {}) };
      for (const f of ['eng', 'sys', 'run', 'surf']) if (typeof m[f] === 'string') m[f] = m[f].replace('#', k);
      if (m.cell && m.cell.into) m.cell = { ...m.cell, into: m.cell.into.replace('#', k) };
      const y       = s < 0 ? [-b.y[1], -b.y[0]] : [b.y[0], b.y[1]];
      return { key: key.replace('#', k), say: say.replace('%', w), kind, x: b.x, y, z: b.z, side: s, ...m };
    });
  }
  /* the pilot sitting: head, chest, belly, legs forward, arms either side; hx his head's x, hz the top of his head */
  function pilot(hx        , hz        )         {
    return [
      one('head', 'the pilot\'s head', 'pilot', B(hx - .15, hx + .15, -.13, .13, hz - .35, hz), { region: 'brain' }),
      one('chest', 'the pilot\'s chest', 'pilot', B(hx - .25, hx + .15, -.24, .24, hz - .75, hz - .35), { region: 'chest' }),
      one('belly', 'the pilot\'s belly', 'pilot', B(hx - .25, hx + .15, -.2, .2, hz - 1.1, hz - .75), { region: 'abdomen' }),
      one('legs', 'the pilot\'s legs', 'pilot', B(hx + .15, hx + 1.25, -.22, .22, hz - 1.4, hz - 1.0), { region: 'legs' }),
      ...pair('arm#', 'the pilot\'s % arm', 'pilot', B(hx - .1, hx + .4, .24, .34, hz - 1.0, hz - .45), { region: 'arms' }),
      one('seat', 'his seat', 'seat', B(hx - .5, hx - .25, -.3, .3, hz - 1.4, hz - .4), { fill: ['alloy', .06] }),
    ];
  }

  /* (Hot metal on Eyes out 7.37.11) Every jet is drawn now at its published size and shape (air-models.js: its fuselage
     lofted through its own sections, its wing and tail cut to their planforms), and its parts are laid where that drawing
     has each thing: the pilot under its canopy with his head where the drawn head is, the cockpit's armour round him, the
     engines in the drawn nacelles or the drawn fuselage, the cells inside the fuselage's sections, and on each wing and
     tail what air-models.js's surface() is given for it (the leading edge's station and the chord at root and tip, the
     span, the root's place out from the middle, its height, its dihedral, its thickness), in this frame. A panel's box
     runs between the trailing and leading edges at the panel's middle span, as deep as the wing and the rise its dihedral
     makes across it; a spar is its root section, across the first stretch of the span out from the fuselage, where the
     bending is greatest, at its share of the chord; a run along the wing (a hydraulic line, a control cable or rod) is cut
     into pieces short enough to stay inside the wing as it sweeps and rises. design-work/hotmetal/fit-proof.cjs measures
     each part against the drawing. */
                                                                                                                                   
  /* a surface as surface() lays it: the span along its dihedral, so its tip is span cos(dih) out and span sin(dih) up */
  const plan = (o                                                                                                                     )       => {
    const d = (o.dih || 0) * Math.PI / 180;
    return { ...o, dih: o.dih || 0, span: o.span * Math.cos(d) };
  };
  const planAt = (W      , y        ) => {
    const f = clamp((y - W.y0) / W.span, 0, 1), le = W.le0 + (W.le1 - W.le0) * f, c = W.c0 + (W.c1 - W.c0) * f;
    return { le, c, te: le - c, z: W.z0 + Math.max(0, y - W.y0) * Math.tan(W.dih * Math.PI / 180) };
  };
  /* a panel of the surface from ya to yb (its starboard box) */
  function panelB(W      , ya        , yb        , x       ) {
    const m = planAt(W, (ya + yb) / 2), a = planAt(W, ya), b = planAt(W, yb);
    return B(x ? x[0] : m.te, x ? x[1] : m.le, ya, yb, Math.min(a.z, b.z) - W.t / 2, Math.max(a.z, b.z) + W.t / 2);
  }
  /* a spar's root section at share f of the chord back from the leading edge, from ya to yb */
  function sparB(W      , f        , ya        , yb        ) {
    const m = planAt(W, (ya + yb) / 2), x = m.le - f * m.c;
    return B(x - .01, x + .01, ya, yb, m.z - W.t / 2 + .02, m.z + W.t / 2 - .02);
  }
  /* a thin run along the span at share f of the chord, dz over the wing's middle, in pieces of at most `piece` m */
  function runB(W      , f        , ya        , yb        , piece        , dz = 0) {
    const n = Math.max(1, Math.ceil((yb - ya) / piece - 1e-9)), out                                  = [];
    for (let i = 0; i < n; i++) {
      const y0 = ya + (yb - ya) * i / n, y1 = ya + (yb - ya) * (i + 1) / n, m = planAt(W, (y0 + y1) / 2), x = m.le - f * m.c, z = m.z + dz;
      out.push(B(x - .01, x + .01, y0, y1, z - .01, z + .01));
    }
    return out;
  }
  /* a run's pieces as parts, a pair of each: key#, key2#, ... */
  const runs = (key        , say        , kind      , L                                 , more                ) =>
    L.flatMap((b, i) => pair(key + (i ? String(i + 1) : '') + '#', say, kind, b, more));

  /* the A-10's surfaces, from air-models.js a10(): the centre wing to the gear pods, the outer panels at 7 degrees of
     dihedral, the tailplane, the fins on its ends */
  const HOG = {
    centre: plan({ y0: 0, span: 2.9, le0: 1.75, c0: 3.1, le1: 1.6, c1: 2.75, z0: -.25, t: .42 }),
    outer: plan({ y0: 2.9, span: 5.95, le0: 1.6, c0: 2.75, le1: 1.15, c1: 1.9, z0: -.25, dih: 7, t: .3 }),
    tail: plan({ y0: 0, span: 2.85, le0: -6.05, c0: 1.55, le1: -6.2, c1: 1.35, z0: .55, t: .14 }),
  };
  /* the Su-25's, from su25(): a shoulder wing swept 20 degrees at its leading edge with 2.5 degrees of anhedral, the
     tailplane with 5 of dihedral */
  const ROOK = {
    wing: plan({ y0: 1.0, span: 6.0, le0: 1.7, c0: 3.4, le1: 1.7 - Math.tan(20 * Math.PI / 180) * 6.0, c1: 1.25, z0: .55, dih: -2.5, t: .24 }),
    tail: plan({ y0: .25, span: 2.3, le0: -5.3, c0: 1.6, le1: -6.2, c1: .8, z0: .65, dih: 5, t: .1 }),
  };

  const TYPES                       = {
    /* A-10C (Fairchild Republic's figures, rounded): 16.26 m long, 17.53 m across, two TF34-GE-100As of 40.3 kN each on
       pylons high on the rear fuselage, clear of the wing's spray; 4,990 kg of fuel inside, the fuselage's two main cells
       self-sealing and all four cells filled with reticulated foam; the cockpit in a titanium tub of 540 kg, 12.7 to 38
       mm thick; two independent hydraulic systems, each pumped by its own engine, and a manual reversion that flies pitch
       and roll on cables when both are gone; the control runs duplicated and kept apart; the GAU-8 under the cockpit, its
       drum of 1,174 rounds of 30 mm behind the tub. Its wing is a three-spar box. TSFC 0.37 lb/lbf h. Laid on a10() of
       air-models.js: the nose at +8.0 (the barrels to +8.75), the tail cone at -8.1, the canopy from +4.15 to +6.55 over
       a head at +5.35, 1.38 m up; the nacelles from -1.15 to -4.95 round (-, 1.08 out, 1.42 up). The gun keeps the
       aircraft's own port side, where the drawing has had it since On the scope 7.43.1 turned the jets over (battle-air.js
       overSide; before it the drawing put the barrels a little to starboard). */
    hog: {
      label: 'A-10C', fuel: 'JP-8', fuelKg: 4990,
      engines: [{ key: 'L', say: 'the port engine', share: .5, tsfc: .0377 / 3600 }, { key: 'R', say: 'the starboard engine', share: .5, tsfc: .0377 / 3600 }],
      hyd: { sys: ['L', 'R'], fluid: 12, flow: .75, bar: 207, pump: { L: ['L'], R: ['R'] } },
      backup: { pitch: .6, roll: .5, yaw: .6 }, nUlt: 11, aileron: .12, sparShare: .65, sealMax: .013, dryFoam: true, fbw: false,
      parts: [
        ...pilot(5.35, 1.55),
        /* the tub: floor 38 mm, the lower sides 38, the upper 25, the panel's bulkhead and the back 25 to 38 (EST where the
           published 12.7-38 does not say which) and a 12.7 mm plate behind his head */
        one('tubFloor', 'the tub\'s floor', 'armour', B(4.8, 6.55, -.56, .56, .1, .138), { fill: ['titanium', 1] }),
        ...pair('tubLow#', 'the tub\'s % side', 'armour', B(4.8, 6.55, .52, .558, .138, .6), { fill: ['titanium', 1] }),
        ...pair('tubHigh#', 'the tub\'s % side', 'armour', B(4.8, 6.55, .52, .545, .6, 1.05), { fill: ['titanium', 1] }),
        one('tubFront', 'the tub\'s front', 'armour', B(6.55, 6.575, -.52, .52, .138, .95), { fill: ['titanium', 1] }),
        one('tubBack', 'the tub\'s back', 'armour', B(4.762, 4.8, -.52, .52, .138, 1.1), { fill: ['titanium', 1] }),
        one('headrest', 'the plate behind his head', 'armour', B(4.787, 4.8, -.18, .18, 1.1, 1.6), { fill: ['titanium', 1] }),
        /* the windscreen against small arms (EST 50 mm of laminate), where the drawn canopy comes down to its bow; the
           canopy acrylic */
        one('windscreen', 'the windscreen', 'glass', B(6.0, 6.05, -.38, .38, 1.08, 1.55), { fill: ['laminate', 1] }),
        one('canopy', 'the canopy', 'glass', B(4.15, 6.0, -.5, .5, 1.08, 1.82), { wall: ['glass', 10] }),
        one('fuselage', 'the fuselage', 'skin', B(-8.1, 8.0, -.8, .8, -.54, 1.2), { wall: ['alloy', 1.6] }),
        one('gun', 'the GAU-8', 'gun', B(2.7, 7.5, -.3, 0, -.25, .05), { fill: ['steel', .2] }),
        one('drum', 'the ammunition drum', 'drum', B(2.9, 4.75, -.44, .44, -.5, .3), { wall: ['alloy', 3], fill: ['steel', .3] }),
        one('fwdMain', 'the forward main cell', 'cell', B(.55, 2.1, -.62, .62, -.45, .75), { cell: { cap: 1450, seal: true, foam: true } }),
        one('aftMain', 'the aft main cell', 'cell', B(-1.1, .55, -.62, .62, -.45, .75), { cell: { cap: 1450, seal: true, foam: true } }),
        ...pair('wingCell#', 'the % wing cell', 'cell', B(-.9, 1.3, .85, 2.85, -.4, -.1), { cell: { cap: 1045, seal: false, foam: true } }),
        /* the engines (each about its drawn nacelle's axis, 1.08 out and 1.42 up): nacelle, fan (1.12 m), core, hot
           section, nozzle; fuel and oil lines along the core */
        ...pair('nacelle#', 'the % nacelle', 'engine', B(-4.95, -1.15, .48, 1.68, .82, 2.02), { eng: '#', stage: 'case', wall: ['alloy', 1.6] }),
        ...pair('fan#', 'the % engine\'s fan', 'engine', B(-1.65, -1.2, .52, 1.64, .86, 1.98), { eng: '#', stage: 'fan', fill: ['steel', .1] }),
        ...pair('core#', 'the % engine\'s core', 'engine', B(-3.4, -1.65, .78, 1.38, 1.12, 1.72), { eng: '#', stage: 'core', wall: ['titanium', 2.5], fill: ['steel', .15] }),
        ...pair('hot#', 'the % engine\'s hot section', 'engine', B(-4.3, -3.4, .78, 1.38, 1.12, 1.72), { eng: '#', stage: 'hot', wall: ['steel', 2.5], fill: ['steel', .12] }),
        ...pair('nozzle#', 'the % engine\'s nozzle', 'engine', B(-5.1, -4.3, .72, 1.44, 1.06, 1.78), { eng: '#', stage: 'nozzle', wall: ['steel', 1.5] }),
        ...pair('fuelLine#', 'the % engine\'s fuel line', 'line', B(-4.3, -2.0, 1.05, 1.11, 1.73, 1.79), { eng: '#', line: 'fuel', hot: true }),
        ...pair('oil#', 'the % engine\'s oil', 'line', B(-3.6, -2.8, .83, 1.08, 1.03, 1.13), { eng: '#', line: 'oil', hot: true }),
        /* the hydraulics: each system's run along its side of the fuselage and out along its wing, its pump on its engine */
        /* (the two systems' runs and the duplicated cables kept apart in height as well as side: a round across the fuselage
           does not find both, EST; inboard enough to stay inside the fuselage as it narrows to the tail) */
        one('hydRunL', 'the port hydraulic run', 'hyd', B(-5.0, 4.6, -.38, -.32, .55, .61), { sys: 'L', side: -1 }),
        one('hydRunR', 'the starboard hydraulic run', 'hyd', B(-5.0, 4.6, .32, .38, .12, .18), { sys: 'R', side: 1 }),
        ...runs('hydWing', 'the % wing\'s hydraulic line', 'hyd', [...runB(HOG.centre, .9, .85, 2.9, 2.1), ...runB(HOG.outer, .8, 2.9, 8.2, 1.8)], { sys: '#' }),
        ...pair('hydPump#', 'the % hydraulic pump', 'hyd', B(-3.4, -3.1, .93, 1.23, .86, 1.0), { sys: '#' }),
        /* the cables: pitch and yaw duplicated down each side to the tail, roll out along each wing's rear spar to its
           aileron */
        one('ctlPitchL', 'the port pitch cable', 'ctl', B(-6.8, 4.6, -.22, -.18, .7, .74), { axis: 'pitch', run: 'PL', side: -1 }),
        one('ctlPitchR', 'the starboard pitch cable', 'ctl', B(-6.8, 4.6, .18, .22, .32, .36), { axis: 'pitch', run: 'PR', side: 1 }),
        one('ctlYawL', 'the port rudder cable', 'ctl', B(-6.6, 4.6, -.17, -.13, .78, .82), { axis: 'yaw', run: 'YL', side: -1 }),
        one('ctlYawR', 'the starboard rudder cable', 'ctl', B(-6.6, 4.6, .13, .17, .4, .44), { axis: 'yaw', run: 'YR', side: 1 }),
        ...pair('ctlRoll#', 'the % aileron cable', 'ctl', B(-1.15, 4.6, .42, .46, -.05, -.01), { axis: 'roll', run: 'R#' }),
        ...runs('ctlRollW', 'the % aileron cable', 'ctl', [...runB(HOG.centre, .97, .46, 2.9, 2.5, .05), ...runB(HOG.outer, .72, 2.9, 7.4, 1.5)], { axis: 'roll', run: 'R#' }),
        /* the wing: three spars (front, middle, rear) through the centre wing, which takes the root's bending, its skin, the
           outer panel in three (it rises 0.73 m over its span), the ailerons */
        ...pair('sparF#', 'the % front spar', 'spar', sparB(HOG.centre, .15, .85, 2.9), { fill: ['alloy', .4] }),
        ...pair('sparM#', 'the % middle spar', 'spar', sparB(HOG.centre, .45, .85, 2.9), { fill: ['alloy', .4] }),
        ...pair('sparR#', 'the % rear spar', 'spar', sparB(HOG.centre, .8, .85, 2.9), { fill: ['alloy', .4] }),
        ...pair('wingIn#', 'the % inner wing', 'wing', panelB(HOG.centre, .85, 2.9), { wall: ['alloy', 2.5], lift: .55 }),
        ...pair('wingOut#', 'the % outer wing', 'wing', panelB(HOG.outer, 2.9, 4.9), { wall: ['alloy', 2], lift: .2 }),
        ...pair('wingMid#', 'the % outer wing', 'wing', panelB(HOG.outer, 4.9, 6.9), { wall: ['alloy', 2], lift: .15 }),
        ...pair('wingTip#', 'the % wing tip', 'wing', panelB(HOG.outer, 6.9, 8.8, [-.55, planAt(HOG.outer, 7.85).le]), { wall: ['alloy', 2], lift: .1 }),
        /* (the drawn ailerons hang from a hinge at -0.55, 2.6 m of span from 5.9 out, set to the wing's dihedral there) */
        ...pair('aileron#', 'the % aileron', 'surface', B(-1.15, -.55, 5.9, 8.48, .33, .71), { wall: ['alloy', 1.2], axis: 'roll', surf: 'aileron#' }),
        ...pair('stab#', 'the % tailplane', 'tail', panelB(HOG.tail, .5, 2.8, [-7.15, planAt(HOG.tail, 2.8).le]), { wall: ['alloy', 1.2] }),
        ...pair('elevator#', 'the % elevator', 'surface', B(-7.6, -7.15, .5, 2.8, .5, .6), { wall: ['alloy', 1], axis: 'pitch', surf: 'elevator#' }),
        /* the fins on the tailplane's ends, 2.85 out (root -5.85 to -7.6 at the foot, -6.4 to -7.6 at the top), the
           rudders on a hinge at -7.2 */
        ...pair('fin#', 'the % fin', 'tail', B(-7.2, -6.4, 2.79, 2.91, -.1, 2.25), { wall: ['alloy', 1.2] }),
        ...pair('rudder#', 'the % rudder', 'surface', B(-7.6, -7.2, 2.82, 2.88, .05, 1.95), { wall: ['alloy', 1], axis: 'yaw', surf: 'rudder#' }),
        /* four Mk 82 on the pylons the drawing hangs them from, 3.6 and 4.6 out (2.21 m long, 0.273 m across) */
        ...pair('storeA#', 'a bomb under the % wing', 'store', B(-.6, 1.5, 3.46, 3.74, -.88, -.62), { fill: ['steel', .35] }),
        ...pair('storeB#', 'a bomb under the % wing', 'store', B(-.6, 1.5, 4.46, 4.74, -.88, -.62), { fill: ['steel', .35] }),
      ],
    },
    /* Su-25 (Sukhoi's figures, rounded): 15.33 m with its probe, 14.36 m across; two R-195s of 44.2 kN in nacelles
       alongside the fuselage at the wing roots, each bay walled from the fuselage by 5 mm steel; about 3,000 kg of fuel,
       the fuselage cells foam-filled and self-sealing, the wing cells foam-filled; the cockpit a welded box of titanium,
       10 to 24 mm, with a 65 mm windscreen and a steel headrest; two hydraulic systems, one on each engine, the ailerons
       boosted with a manual reversion and the elevators and rudder on rods; the rods of large-bore titanium tube,
       duplicated, said to take a 12.7 mm hit. 595 kg of armour in all. The GSh-30-2's box under the cockpit. TSFC 0.86
       kg/kgf h (EST, a turbojet). Laid on su25(): the nose at +7.35, the tail at -7.5; the canopy from +3.7 to +5.15 over
       a head at +4.35, 1.05 up; the nacelles round (-, 0.95 out, -0.05 up) from +2.5 to -5.6, their pipes to -6.0. */
    rook: {
      label: 'Su-25', fuel: 'TS-1', fuelKg: 3000,
      engines: [{ key: 'L', say: 'the port engine', share: .5, tsfc: .0877 / 3600 }, { key: 'R', say: 'the starboard engine', share: .5, tsfc: .0877 / 3600 }],
      hyd: { sys: ['1', '2'], fluid: 10, flow: .6, bar: 207, pump: { '1': ['L'], '2': ['R'] } },
      backup: { pitch: .8, roll: .4, yaw: 1 }, nUlt: 9.75, aileron: .12, sparShare: .65, sealMax: .013, dryFoam: false, fbw: false,
      parts: [
        ...pilot(4.35, 1.22),
        one('tubFloor', 'the armoured floor', 'armour', B(3.75, 5.15, -.5, .5, -.22, -.196), { fill: ['titanium', 1] }),
        ...pair('tubLow#', 'the cockpit\'s % side', 'armour', B(3.75, 5.15, .48, .504, -.196, .3), { fill: ['titanium', 1] }),
        ...pair('tubHigh#', 'the cockpit\'s % side', 'armour', B(3.75, 5.15, .46, .477, .3, .8), { fill: ['titanium', 1] }),
        one('tubFront', 'the cockpit\'s front', 'armour', B(5.15, 5.167, -.46, .46, -.196, .7), { fill: ['titanium', 1] }),
        one('tubBack', 'the armoured back', 'armour', B(3.74, 3.75, -.46, .46, -.196, .9), { fill: ['titanium', 1] }),
        /* (the steel headrest over the seat's back, behind his head, where the drawn canopy is already up over him) */
        one('headrest', 'the steel headrest', 'armour', B(4.074, 4.08, -.18, .18, .9, 1.24), { fill: ['steel', 1] }),
        one('windscreen', 'the windscreen', 'glass', B(4.85, 4.915, -.34, .34, .86, 1.18), { fill: ['laminate', 1] }),
        one('canopy', 'the canopy', 'glass', B(3.7, 4.85, -.42, .42, .86, 1.3), { wall: ['glass', 10] }),
        one('fuselage', 'the fuselage', 'skin', B(-7.5, 7.35, -.62, .62, -.54, .94), { wall: ['alloy', 1.6] }),
        one('gun', 'the GSh-30-2', 'gun', B(2.4, 5.6, -.38, -.05, -.44, -.24), { fill: ['steel', .2] }),
        one('drum', 'the gun\'s ammunition box', 'drum', B(1.0, 2.4, -.4, .1, -.5, -.2), { wall: ['alloy', 2], fill: ['steel', .3] }),
        /* (the forward cell over the gun's box, not round it: a round finds one or the other at a place, EST) */
        one('fwdCell', 'the forward fuselage cell', 'cell', B(.3, 3.6, -.54, .54, -.15, .8), { cell: { cap: 1000, seal: true, foam: true } }),
        one('aftCell', 'the aft fuselage cell', 'cell', B(-2.6, .3, -.5, .5, -.35, .8), { cell: { cap: 1100, seal: true, foam: true, into: 'bays' } }),
        ...pair('wingCell#', 'the % wing cell', 'cell', B(-1.0, .7, 1.75, 3.4, .36, .6), { cell: { cap: 450, seal: false, foam: true } }),
        ...pair('bayWall#', 'the steel wall of the % engine bay', 'armour', B(-4.5, 1.8, .55, .555, -.4, .4), { fill: ['steel', 1] }),
        ...pair('nacelle#', 'the % engine bay', 'engine', B(-5.6, 2.5, .555, 1.41, -.6, .5), { eng: '#', stage: 'case', wall: ['alloy', 1.6] }),
        ...pair('fan#', 'the % engine\'s compressor', 'engine', B(-1.6, .4, .63, 1.27, -.37, .27), { eng: '#', stage: 'core', wall: ['titanium', 2], fill: ['steel', .15] }),
        ...pair('hot#', 'the % engine\'s hot section', 'engine', B(-2.8, -1.6, .63, 1.27, -.37, .27), { eng: '#', stage: 'hot', wall: ['steel', 2.5], fill: ['steel', .12] }),
        ...pair('nozzle#', 'the % jet pipe', 'engine', B(-5.9, -2.8, .65, 1.25, -.35, .25), { eng: '#', stage: 'nozzle', wall: ['steel', 1.5] }),
        ...pair('fuelLine#', 'the % engine\'s fuel line', 'line', B(-2.6, .4, .93, .98, .28, .33), { eng: '#', line: 'fuel', hot: true }),
        ...pair('oil#', 'the % engine\'s oil', 'line', B(-1.8, -1.0, 1.1, 1.25, -.47, -.37), { eng: '#', line: 'oil', hot: true }),
        ...pair('hydRun#', 'the % hydraulic run', 'hyd', B(-5.5, 3.5, .2, .26, .4, .46)),
        ...runs('hydWing', 'the % wing\'s hydraulic line', 'hyd', runB(ROOK.wing, .82, .75, 6.6, 3.0, -.04)),
        ...pair('hydPump#', 'the % hydraulic pump', 'hyd', B(-1.9, -1.6, .8, 1.1, -.55, -.42)),
        ...pair('ctlPitch#', 'the % elevator rod', 'ctl', B(-6.6, 3.5, .13, .17, .55, .59), { axis: 'pitch', run: 'P#', rod: true, cutJ: 12000 }),
        ...pair('ctlYaw#', 'the % rudder rod', 'ctl', B(-6.6, 3.5, .05, .09, .64, .68), { axis: 'yaw', run: 'Y#', rod: true, cutJ: 12000 }),
        ...pair('ctlRoll#', 'the % aileron rod', 'ctl', B(-1.3, 3.5, .36, .4, .45, .49), { axis: 'roll', run: 'R#', rod: true, cutJ: 12000 }),
        ...runs('ctlRollW', 'the % aileron rod', 'ctl', runB(ROOK.wing, .9, .4, 6.0, 3.0, .03), { axis: 'roll', run: 'R#', rod: true, cutJ: 12000 }),
        ...pair('sparF#', 'the % front spar', 'spar', sparB(ROOK.wing, .2, .75, 2.4), { fill: ['alloy', .4] }),
        ...pair('sparR#', 'the % rear spar', 'spar', sparB(ROOK.wing, .7, .75, 2.4), { fill: ['alloy', .4] }),
        ...pair('wingIn#', 'the % inner wing', 'wing', panelB(ROOK.wing, .75, 3.6), { wall: ['alloy', 2.5], lift: .58 }),
        ...pair('wingOut#', 'the % outer wing', 'wing', panelB(ROOK.wing, 3.6, 7.0), { wall: ['alloy', 2], lift: .42 }),
        /* (the drawn ailerons: a hinge at 1.7 - tan 20 x 3.7 - 2.15, 2.4 m of span from 3.7 out) */
        ...pair('aileron#', 'the % aileron', 'surface', B(-2.25, -1.8, 3.7, 6.1, .25, .42), { wall: ['alloy', 1.2], axis: 'roll', surf: 'aileron#' }),
        ...pair('stab#', 'the % tailplane', 'tail', panelB(ROOK.tail, .4, 2.5, [-6.85, planAt(ROOK.tail, 2.5).le]), { wall: ['alloy', 1.2] }),
        ...pair('elevator#', 'the % elevator', 'surface', B(-7.2, -6.85, .4, 2.4, .62, .85), { wall: ['alloy', 1], axis: 'pitch', surf: 'elevator#' }),
        /* the fin: root -3.5 to -7.2 at 0.75 up, -5.6 to -7.0 at its top 3.05 up; the rudder on a hinge at -7.05 */
        one('fin', 'the fin', 'tail', B(-7.05, -5.6, -.07, .07, .8, 3.0), { wall: ['alloy', 1.2] }),
        one('rudder', 'the rudder', 'surface', B(-7.55, -7.05, -.03, .03, .95, 3.15), { wall: ['alloy', 1], axis: 'yaw', surf: 'rudder' }),
        /* (four bombs on the stations the drawing hangs them from, 2.0 and 3.2 out) */
        ...pair('storeA#', 'a bomb under the % wing', 'store', B(-2.4, -.3, 1.86, 2.14, -.15, .11), { fill: ['steel', .35] }),
        ...pair('storeB#', 'a bomb under the % wing', 'store', B(-1.4, .7, 3.06, 3.34, -.15, .11), { fill: ['steel', .35] }),
      ],
    },
  };
  /* (the Su-25's hydraulic parts belong to systems 1 and 2, on the port and starboard sides) */
  for (const q of TYPES.rook.parts) if (q.kind === 'hyd') q.sys = q.side  < 0 ? '1' : '2';

  /* The fighters, built alike (EST throughout but where named): no armour; a bubble canopy of polycarbonate; the gun and
     its drum; fuselage cells and integral wing cells, neither foamed (the F/A-18's fuselage cells self-sealing, its dry
     bays foamed); fly-by-wire with two bundles routed apart, and nothing without hydraulic power.
       F-16C: 15.06 m, 9.96 m across; one F110-GE-129, 76.3 kN dry, under the spine; 3,250 kg of fuel; systems A and B
              both pumped off the one engine, A with the emergency power unit's hydrazine when it stops (the flight
              manual's description as recalled, EST).
       F/A-18C: 17.07 m, 12.31 m across; two F404s side by side in the tail; 4,930 kg.
       Su-27S: 21.94 m, 14.7 m across; two AL-31Fs in nacelles well apart under the body; up to 9,400 kg, about 5,000 on a
              strike.
     Each is laid on its drawing (air-models.js f16(), f18(), su27()): body, the fuselage's box where it is widest and
     deepest over the cells; head, his head's middle under the drawn canopy (x, up) and hz its top; canopy [x0, x1, half
     width, z0, z1]; the wing's planform as surface() has it; stab, fin, rudder and aileron boxes where the hinged parts and
     the surfaces are drawn (a pair when twin); run and fbw where the hydraulic runs and the wiring go down the fuselage
     inside its sections [x0, x1, y out, z]; store, a bomb where the drawing hangs one. */
                                                               
                                                                                                                                       
                                                                                                                
                                                                                                                                                      
                                                                                                                                                               
                                                                                   
                                                                                                                         
  function fighter(F         )       {
    const twin = F.eng.length > 1, keys = twin ? ['L', 'R'] : ['C'], bx = (b      ) => B(b[0], b[1], b[2], b[3], b[4], b[5]);
    const [hx] = F.head, C = F.canopy, W = F.wing, semi = W.y0 + W.span;
    const parts         = [
      ...pilot(hx, F.hz),
      one('canopy', 'the canopy', 'glass', B(C[0], C[1], -C[2], C[2], C[3], C[4]), { wall: ['glass', 12] }),
      one('fuselage', 'the fuselage', 'skin', B(F.body.x0, F.body.x1, -F.body.w, F.body.w, F.body.z0, F.body.z1), { wall: ['alloy', 1.6] }),
      /* (the gun against the port skin, outside the cells; the drum under the cockpit, ahead of the first cell: no part
         inside another of another kind, EST) */
      one('gun', 'the gun', 'gun', bx(F.gun), { fill: ['steel', .15] }),
      one('drum', 'the ammunition drum', 'drum', bx(F.drum), { wall: ['alloy', 2], fill: ['steel', .3] }),
    ];
    for (const [key, say, x0, x1, cap] of F.cells) parts.push(one(key, say, 'cell', B(x0, x1, -F.cellW, F.cellW, F.cellZ[0], F.cellZ[1]), { cell: { cap, seal: F.seal, foam: false, into: x1 < F.eng[0].x1 + 1 ? 'bays' : undefined, dry: true } }));
    const [wf0, wf1, wy0, wy1, wcap] = F.wingCell, wm = planAt(W, (wy0 + wy1) / 2);
    parts.push(...pair('wingCell#', 'the % wing cell', 'cell', B(wm.le - wf1 * wm.c, wm.le - wf0 * wm.c, wy0, wy1, W.z0 - W.t / 2 + .02, W.z0 + W.t / 2 - .02), { cell: { cap: wcap, seal: false, foam: false } }));
    F.eng.forEach((E, i) => {
      const k = keys[i], say = twin ? (k === 'L' ? 'the port engine' : 'the starboard engine') : 'the engine', L = E.x1 - E.x0;
      const yb       = [E.y - E.r, E.y + E.r], zb       = [E.z - E.r, E.z + E.r], yc       = [E.y - E.r * .55, E.y + E.r * .55], zc       = [E.z - E.r * .55, E.z + E.r * .55];
      parts.push(
        one('bay' + k, say + '\'s bay', 'engine', { x: [E.x0, E.x1 + .3], y: [yb[0] - .05, yb[1] + .05], z: [zb[0] - .05, zb[1] + .05] }, { eng: k, stage: 'case', wall: ['alloy', 1.6] }),
        one('fan' + k, say + '\'s fan', 'engine', { x: [E.x1 - .12 * L, E.x1], y: yb, z: zb }, { eng: k, stage: 'fan', fill: ['steel', .1] }),
        one('core' + k, say + '\'s core', 'engine', { x: [E.x1 - .45 * L, E.x1 - .12 * L], y: yc, z: zc }, { eng: k, stage: 'core', wall: ['titanium', 2.5], fill: ['steel', .15] }),
        one('hot' + k, say + '\'s hot section', 'engine', { x: [E.x1 - .62 * L, E.x1 - .45 * L], y: yc, z: zc }, { eng: k, stage: 'hot', wall: ['steel', 2.5], fill: ['steel', .12] }),
        one('nozzle' + k, say + '\'s afterburner and nozzle', 'engine', { x: [E.x0, E.x1 - .62 * L], y: yb, z: zb }, { eng: k, stage: 'nozzle', wall: ['steel', 1.5] }),
        one('fuelLine' + k, say + '\'s fuel line', 'line', { x: [E.x1 - .62 * L, E.x1 - .12 * L], y: [E.y - .03, E.y + .03], z: [zc[1] + .02, zc[1] + .07] }, { eng: k, line: 'fuel', hot: true }),
        one('oil' + k, say + '\'s oil', 'line', { x: [E.x1 - .4 * L, E.x1 - .2 * L], y: [E.y - .15, E.y + .15], z: [zc[0] - .12, zc[0] - .02] }, { eng: k, line: 'oil', hot: true }),
      );
    });
    const E0 = F.eng[0], [rx0, rx1, ry, rz] = F.run;
    F.hyd.sys.forEach((s, i) => {
      const side = i ? 1 : -1;
      parts.push(one('hydRun' + s, 'hydraulic system ' + s + '\'s run', 'hyd', B(rx0, rx1, side * ry - .03, side * ry + .03, rz, rz + .06), { sys: s }));
      /* (the pumps on the engine's gearbox under its front, either side) */
      parts.push(one('hydPump' + s, 'hydraulic system ' + s + '\'s pump', 'hyd', B(E0.x1 - .5, E0.x1 - .2, (twin ? E0.y + (F.eng[1].y - E0.y) * i : 0) + side * .2 - .12, (twin ? E0.y + (F.eng[1].y - E0.y) * i : 0) + side * .2 + .12, E0.z - E0.r - .1, E0.z - E0.r - .01), { sys: s }));
    });
    /* the fly-by-wire's two bundles, down each side (each carries every axis) */
    const [fx0, fx1, fy, fz] = F.fbw;
    parts.push(...pair('fbw#', 'the % flight control wiring', 'ctl', B(fx0, fx1, fy - .025, fy + .025, fz - .025, fz + .025), { axis: 'all', run: 'W#', cutJ: 200 }));
    const yr = Math.min(F.root, semi);
    parts.push(
      /* (a fighter's wing has many spars: three stand for them, at a quarter, a half and three quarters of its chord,
         their root sections across the first stretch out from the fuselage) */
      ...[.75, .5, .25].flatMap((f, i) => pair('spar' + 'RMF'[i] + '#', 'the % wing\'s ' + ['rear', 'middle', 'front'][i] + ' spar', 'spar', sparB(W, f, W.y0, W.y0 + .35 * (yr - W.y0)), { fill: ['alloy', .4] })),
      ...pair('wingIn#', 'the % inner wing', 'wing', panelB(W, W.y0, yr), { wall: ['alloy', 2.5], lift: .6 }),
      ...pair('wingOut#', 'the % outer wing', 'wing', panelB(W, yr, semi), { wall: ['alloy', 2], lift: .4 }),
      ...pair('aileron#', 'the % flaperon', 'surface', bx(F.aileron), { wall: ['alloy', 1.2], axis: 'roll', surf: 'aileron#' }),
      ...pair('stab#', 'the % stabilator', 'surface', bx(F.stab), { wall: ['alloy', 1.2], axis: 'pitch', surf: 'stab#' }),
      ...(F.twin ? pair('fin#', 'the % fin', 'tail', bx(F.fin), { wall: ['alloy', 1.2] }) : [one('fin', 'the fin', 'tail', bx(F.fin), { wall: ['alloy', 1.2] })]),
      ...(F.twin ? pair('rudder#', 'the % rudder', 'surface', bx(F.rudder), { wall: ['alloy', 1], axis: 'yaw', surf: 'rudder#' }) : [one('rudder', 'the rudder', 'surface', bx(F.rudder), { wall: ['alloy', 1], axis: 'yaw', surf: 'rudder' })]),
      ...pair('storeA#', 'a bomb under the % wing', 'store', bx(F.store), { fill: ['steel', .35] }),
    );
    return {
      label: F.label, fuel: F.fuel, fuelKg: F.fuelKg,
      engines: keys.map((k) => ({ key: k, say: twin ? (k === 'L' ? 'the port engine' : 'the starboard engine') : 'the engine', share: 1 / keys.length, tsfc: F.tsfc })),
      hyd: { sys: F.hyd.sys, fluid: 10, flow: .8, bar: 207, pump: F.hyd.pump }, backup: { pitch: 0, roll: 0, yaw: 0 }, nUlt: F.nUlt, aileron: .1,
      sparShare: .6, sealMax: .013, dryFoam: F.dryFoam, fbw: true, parts,
    };
  }
  const tan = (d        ) => Math.tan(d * Math.PI / 180);
  /* F-16C on f16(): nose +7.5, the nozzle to -7.7; the canopy +2.95 to +5.9 over a head at +4.15, 1.0 up; a cropped delta
     (40 degrees) from 0.8 out; the stabilators on a hinge at -5.2 with 10 degrees of anhedral; one fin; the F110 under the
     spine, its nozzle at -7.1 to -7.7 round 0.15 up */
  TYPES.viper = fighter({ label: 'F-16C', fuel: 'JP-8', fuelKg: 3250, body: { x0: -7.1, x1: 7.5, w: .72, z0: -.54, z1: .75 },
    head: [4.15, 1.0], hz: 1.17, canopy: [2.95, 5.4, .5, .58, 1.36], gun: [1.6, 3.6, -.62, -.42, .2, .45], drum: [1.9, 2.9, -.3, .3, -.4, .05],
    eng: [{ y: 0, z: .15, r: .47, x0: -7.1, x1: -1.5 }], cells: [['cellF1', 'the forward cell', 2.9, 3.6, 420], ['cellF2', 'the middle cell', .3, 1.9, 820], ['cellA1', 'the aft cell', -1.45, .3, 1080]],
    cellW: .55, cellZ: [-.4, .55],
    wing: plan({ y0: .8, span: 3.93, le0: 1.2, c0: 4.8, le1: 1.2 - tan(40) * 3.93, c1: 1.15, z0: -.02, t: .16 }), wingCell: [.25, .7, .9, 2.5, 465], root: 2.6,
    run: [-4.6, 3.0, .45, -.25], fbw: [-5.2, 3.6, .42, .45],
    stab: [-6.7, -5.2, .5, 3.21, -.46, .08], fin: [-6.4, -3.6, -.06, .06, .8, 3.1], rudder: [-6.95, -6.4, -.03, .03, .8, 3.0], aileron: [-3.6, -3.0, 1.0, 3.7, -.05, .01], twin: false,
    store: [-2.0, .1, 2.96, 3.24, -.75, -.49],
    seal: false, dryFoam: false, hyd: { sys: ['A', 'B'], pump: { A: ['C', 'EPU'], B: ['C'] } }, nUlt: 13.5, tsfc: .0675 / 3600 });
  /* F/A-18C on f18(): nose +8.4, the nozzles at -8.0 to -8.7 side by side 0.55 out; the canopy +3.35 to +6.05 over a head
     at +4.6, 1.05 up; the wing (26.7 degrees) from 1.2 out; the fins canted out 20 degrees ahead of the stabilators */
  TYPES.hornet = fighter({ label: 'F/A-18C', fuel: 'JP-8', fuelKg: 4930, body: { x0: -8.1, x1: 8.4, w: 1.0, z0: -.46, z1: .86 },
    head: [4.6, 1.05], hz: 1.22, canopy: [3.35, 5.5, .52, .66, 1.38], gun: [5.6, 7.4, -.08, .08, .3, .5], drum: [3.0, 4.1, -.4, .4, -.35, .2],
    eng: [{ y: -.5, z: .14, r: .4, x0: -8.0, x1: -3.8 }, { y: .5, z: .14, r: .4, x0: -8.0, x1: -3.8 }], cells: [['cell1', 'cell 1', 1.5, 2.9, 720], ['cell2', 'cell 2', -.2, 1.5, 1050], ['cell3', 'cell 3', -1.9, -.2, 1050], ['cell4', 'cell 4', -3.5, -1.9, 1050]],
    cellW: .75, cellZ: [-.35, .6],
    wing: plan({ y0: 1.2, span: 4.5, le0: .4, c0: 4.1, le1: .4 - tan(26.7) * 4.5, c1: 1.7, z0: .05, t: .18 }), wingCell: [.25, .7, 1.4, 3.2, 530], root: 3.4,
    run: [-6.5, 3.6, .7, -.25], fbw: [-6.5, 4.2, .65, .5],
    stab: [-7.9, -6.2, 1.0, 3.6, .02, .08], fin: [-5.6, -3.6, 1.1, 1.95, .6, 2.9], rudder: [-6.1, -5.6, 1.15, 1.89, .74, 2.64], aileron: [-3.6, -3.0, 3.5, 5.6, .02, .08], twin: true,
    store: [-2.3, -.2, 3.26, 3.54, -.68, -.42],
    seal: true, dryFoam: true, hyd: { sys: ['1', '2'], pump: { '1': ['L'], '2': ['R'] } }, nUlt: 11.25, tsfc: .0816 / 3600 });
  /* Su-27S on su27(): nose +11.0, the tail sting -10.9; the canopy +5.55 to +8.0 over a head at +6.6, 1.25 up; the wing (42
     degrees) from 2.1 out; the fins on booms 2.15 out; the AL-31Fs in nacelles round (-, 1.3 out, -0.62 up) from +2.7 to
     -8.2, their nozzles to -8.9 */
  TYPES.flanker = fighter({ label: 'Su-27S', fuel: 'TS-1', fuelKg: 5000, body: { x0: -10.9, x1: 11.0, w: 1.1, z0: -.46, z1: .98 },
    head: [6.6, 1.25], hz: 1.42, canopy: [5.55, 7.5, .52, .92, 1.62], gun: [2.4, 4.4, .7, .9, .1, .35], drum: [4.6, 5.5, -.4, .4, -.25, .3],
    eng: [{ y: -1.3, z: -.57, r: .5, x0: -8.4, x1: -2.0 }, { y: 1.3, z: -.57, r: .5, x0: -8.4, x1: -2.0 }], cells: [['cellF', 'the forward cell', .5, 3.8, 1900], ['cellC', 'the centre cell', -2.8, .5, 1700]],
    cellW: .65, cellZ: [-.2, .6],
    wing: plan({ y0: 2.1, span: 5.0, le0: 1.0, c0: 5.4, le1: 1.0 - tan(42) * 5.0, c1: 1.3, z0: .2, t: .2 }), wingCell: [.25, .7, 2.2, 3.8, 700], root: 4.4,
    run: [-6.0, 4.6, .55, .1], fbw: [-6.0, 5.4, .5, .55],
    stab: [-9.5, -7.1, 2.05, 4.45, -.01, .05], fin: [-7.4, -5.6, 2.09, 2.21, .5, 3.6], rudder: [-8.0, -7.4, 2.12, 2.18, .7, 3.2], aileron: [-4.6, -4.0, 4.8, 6.9, .17, .23], twin: true,
    store: [-2.4, -.3, 2.76, 3.04, -1.33, -1.07],
    seal: false, dryFoam: false, hyd: { sys: ['1', '2'], pump: { '1': ['L'], '2': ['R'] } }, nUlt: 13.5, tsfc: .0765 / 3600 });
  AF.types = TYPES;
  /* (The umbrella U1) Each type's radar echo (its radar cross-section, m^2), from ahead, abeam, behind, below and above,
     for radar.ts, which blends them by aspect as heat.ts does a nozzle's light. EST throughout, from the figures quoted
     in the open literature, every one of them disputed and none official: the F-16 "about a square metre and a bit" from
     ahead (1.2 is the figure most repeated); the F/A-18C about 3; the Su-27 10 to 15 (its size, its big intakes and
     their straight ducts); the Su-25 a few to 10; the A-10 the largest of them (a straight wing, open intakes and
     nacelles standing in the air: 10 to 25 from ahead in what is published). The beam is the slab of the fuselage and
     the fins side on, the belly and back the planform; the tail the nozzles and their cavities. Kept in a table of their
     own, beside the parts, so nothing that walks a type's fields meets it. */
  AF.echo = {
    hog: { nose: 20, beam: 60, tail: 25, below: 50, above: 50 },
    rook: { nose: 7, beam: 30, tail: 10, below: 25, above: 20 },
    viper: { nose: 1.2, beam: 10, tail: 4, below: 8, above: 8 },
    hornet: { nose: 3, beam: 15, tail: 6, below: 12, above: 10 },
    flanker: { nose: 12, beam: 40, tail: 15, below: 30, above: 25 },
  }                                                                                              ;
  /* The runs as thick as they are: a control cable 6 mm (steel, 7x19 strands: a quarter of its box solid, EST), a rod 40
     mm (a titanium tube, its wall a sixth of it), a fly-by-wire bundle 25 mm, a hydraulic line 20 mm (its wall and its
     fluid, EST), a fuel line 25 mm. The tables give where each runs; here each is made its own width across its run, so
     that a round finds one only as often as a line that thin is found. */
  function thin(q      , w        ) {
    const ext = [q.x, q.y, q.z].map((r, i) => ({ i, l: r[1] - r[0] })).sort((u, v) => u.l - v.l);
    for (const e of ext.slice(0, 2)) { const r = [q.x, q.y, q.z][e.i], m = (r[0] + r[1]) / 2; r[0] = m - w / 2; r[1] = m + w / 2; }
  }
  for (const T of Object.values(TYPES)) for (const q of T.parts) {
    if (q.kind === 'ctl') {
      if (q.rod) { thin(q, .04); q.fill = ['titanium', .17]; }
      else if (q.axis === 'all') { thin(q, .025); q.fill = ['steel', .2]; }
      else { thin(q, .006); q.fill = ['steel', .25]; }
    } else if (q.kind === 'hyd' && !/Pump/.test(q.key)) { thin(q, .02); q.fill = ['alloy', .3]; }
    else if (q.kind === 'hyd') q.fill = ['steel', .12];
    else if (q.kind === 'line' && q.line === 'fuel') { thin(q, .025); q.fill = ['alloy', .3]; }
    else if (q.kind === 'line') q.fill = ['alloy', .2];
  }
  /* each part's index and its box's middle, made once */
  for (const T of Object.values(TYPES)) T.parts.forEach((q     , i        ) => { q.i = i; q.mid = [(q.x[0] + q.x[1]) / 2, (q.y[0] + q.y[1]) / 2, (q.z[0] + q.z[1]) / 2]; });
  const reachOf = (T      ) => { let r = 0; for (const q of T.parts) for (const x of q.x) for (const y of q.y) for (const z of q.z) r = Math.max(r, Math.hypot(x, y, z)); return r; };
  const REACH                         = {};
  for (const k in TYPES) REACH[k] = reachOf(TYPES[k]);

  /* ---- an airframe's state ----------------------------------------------------------------------------------------- */

  /* The day's temperature at the ground (C): the atlas's where the battle has one; otherwise the biome's (EST). */
  function dayC(sim     )         {
    const g = sim.groundState ? sim.groundState() : null;
    if (g && Number.isFinite(g.tempC)) return g.tempC;
    const k = sim.biome && sim.biome.key;
    return ({ winter: -5, thaw: 5, woodland: 14, summer: 26, arid: 32, ashen: 12, tropical: 28 }                          )[k] ?? 15;
  }
  /* A jet the battle has: its airframe, made the first time it is asked for. The fuel it carries is what its airfield
     put in it (airbase.ts B.fuel), or six tenths of full for one sent over the battle (EST: an hour out from its base). */
  function ensure(sim     , p     )      {
    /* (an airfield's jet brought on again for its next sortie has a new flight state: it comes back from its crews whole
       and fuelled, which is the airfield's own business) */
    if (p.af && p.af.owner === p && (p.af.fm === p.fm || p.af.lost || p.af.crashed)) return p.af;
    const T = TYPES[p.model];
    if (!T || !p.fm) return null;
    const amb = dayC(sim), share = clamp(p.base && p.base.fuel != null ? p.base.fuel : p.fuelShare ?? .6, 0, 1);
    const cells                      = {}, sum = T.parts.filter((q) => q.kind === 'cell').reduce((s, q) => s + q.cell .cap, 0);
    for (const q of T.parts) if (q.kind === 'cell') cells[q.key] = { kg: q.cell .cap * share * T.fuelKg / sum, cap: q.cell .cap * T.fuelKg / sum, holes: [], burning: false, leak: 0 };
    const af      = p.af = {
      owner: p, fm: p.fm, type: p.model, parts: T.parts.map(() => ({ hits: 0, holes: 0, area: 0, dmg: 0, cut: false, T: amb, burning: false })),
      cells, eng: {}, hyd: {}, pilot: { vitals: { blood: 1, bleed: 0, shock: 0, brain: 0, chest: 0, abdomen: 0, arms: 0, legs: 0 }, wounds: [], out: false, dead: false, hurt: 0 },
      fires: [], log: [], lost: null, home: null, homeDown: null, crashed: null, rng: FL.seedOf(sim, 'airframe:' + p.id), amb, fuelC: amb + AF.fuelWarm,
      fuel0: 0, used: 0, massK0: p.massK ?? 1, prev: { x: p.x, y: p.y, z: p.z }, dt: sim.stepSeconds || 1 / 60, cross: { t: -1, at: []          },
      fly: { thrust: 1, dCD0: 0, lift: 1, roll: 0, rollAuth: 1, pitchAuth: 1, nCap: 99, hands: true }, knew: 1, gunOut: false,
    };
    for (const E of T.engines) af.eng[E.key] = { fan: 0, core: 0, hot: 0, run: !(p.fm.gnd && !(p.fm.eng ?? 1)), out: null, fire: false, shut: false, starve: false, oil: 1, seizeAt: null, fireAt: null };
    for (const s of T.hyd.sys) af.hyd[s] = { fluid: T.hyd.fluid, holes: 0, area: 0, press: true, pk: 1 };
    af.fuel0 = fuelOf(af);
    AF.stats.jets++;
    return af;
  }
  const fuelOf = (af     ) => { let s = 0; for (const k in af.cells) s += af.cells[k].kg; return s; };
  const partByKey = (T      , key        ) => T.parts.find((q) => q.key === key);
  function say(sim     , p     , text        ) {
    const af = p.af;
    /* (inside a burst its strikes are gathered and told as one: burstIn) */
    if (af && af.quiet) { af.quiet.push(text); return; }
    if (af) { af.log.push({ t: sim.time, text }); if (af.log.length > 40) af.log.shift(); }
    if (sim.log) sim.log('AIR', (p.callsign || p.id) + ': ' + text);
  }

  /* ---- the frame, and where the jet was when the round was there --------------------------------------------------- */

  /* The jet's position at a time tau into this step (s). A jet the battle has already moved this step moved from where it
     was at the end of the last (af.prev) to where it is now; one still to be moved is where it is and will go on at its
     velocity. Its attitude is taken as it is (it turns a degree or two in a step). */
  function posAt(p     , af     , tau        )     {
    const pv = af.prev, moved = pv.x !== p.x || pv.y !== p.y || pv.z !== p.z;
    if (moved) { const k = clamp(tau / (af.dt || 1 / 60), 0, 1); return [pv.x + (p.x - pv.x) * k, pv.y + (p.y - pv.y) * k, pv.z + (p.z - pv.z) * k]; }
    const F = p.fm || {};
    return [p.x + (F.vx || 0) * tau, p.y + (F.vy || 0) * tau, p.z + (F.vz || 0) * tau];
  }
  function axesOf(p     ) { return FL.axes(p.angle || 0, p.pitch || 0, p.roll || 0); }
  function toLocal(A     , o    , w                                     )     {
    const dx = w.x - o[0], dy = w.y - o[1], dz = w.z - o[2];
    return [dx * A.F[0] + dy * A.F[1] + dz * A.F[2], dx * A.R[0] + dy * A.R[1] + dz * A.R[2], dx * A.U[0] + dy * A.U[1] + dz * A.U[2]];
  }
  /* A segment a->b (in the frame) against a box: entry and exit fractions, and the axis each is on; null if it misses.
     It is met if it is entered within the segment; its exit is where the line leaves the box, wherever that is, since a
     round's stretch ends where the step ends and not where the part does (the rest of its way through the part is paid
     for here, with the part). */
  function slab(a    , b    , q      )                                                              {
    let lo = -Infinity, hi = Infinity, ax0 = -1, ax1 = -1;
    const R = [q.x, q.y, q.z];
    for (let i = 0; i < 3; i++) {
      const d = b[i] - a[i];
      if (Math.abs(d) < 1e-12) { if (a[i] < R[i][0] || a[i] > R[i][1]) return null; continue; }
      let t1 = (R[i][0] - a[i]) / d, t2 = (R[i][1] - a[i]) / d;
      if (t1 > t2) { const t = t1; t1 = t2; t2 = t; }
      if (t1 > lo) { lo = t1; ax0 = i; }
      if (t2 < hi) { hi = t2; ax1 = i; }
      if (lo > hi) return null;
    }
    if (hi < 0 || lo > 1) return null;
    return { t0: Math.max(0, lo), t1: hi, ax0: lo < 0 ? -1 : ax0, ax1 };
  }

  /* ---- what a part costs a round ----------------------------------------------------------------------------------- */

  const perM = (name        ) => MAT.perMetre(MAT.row(name));
  /* A round's calibre (m): the one it carries; else the one its name says ("23x152 API", "7.62x54R"); else the one its
     shooter's weapon is chambered for (weapons.js's caliber, "7.62×51 mm"), which is what a man's round is made from;
     only when none of those is there, the diameter of a slug of its mass (4.5 calibres long of a bullet's density),
     which runs 15 to 25% under the true calibre. Read once a round and kept on it. */
  const mmIn = (s     )                => { const m = /(\d+(?:\.\d+)?)\s*(?:x|×|mm)/i.exec(String(s || '')); return m ? +m[1] / 1000 : null; };
  function caliber(sim     , r     )         {
    if (r.cal != null) return r.cal;
    let d = mmIn(r.round);
    if (d == null && r.owner != null && sim && sim.unitById && sim.weaponSpec) {
      const u = sim.unitById(r.owner), spec = u && u.weapon ? sim.weaponSpec(u) : null;
      d = spec && spec.mass && Math.abs(spec.mass - (r.mass || 0)) < spec.mass * .25 ? mmIn(spec.caliber) : null;
    }
    if (d == null || !(d > .001 && d < .2)) d = Math.cbrt((r.mass || .0095) / (AF.bulletRho * 3.534));
    if (r.ignored instanceof Set) r.cal = d;
    return d;
  }
  /* The calibre's factor against the calibre the per-metre figures are set for (de Marre's d^1.5). A fragment brings
     its own. */
  function calK(sim     , r     )         {
    if (r.calK != null) return r.calK;
    return Math.pow(Math.max(.001, caliber(sim, r)) / AF.d0, 1.5);
  }
  /* A round's path through one part: its walls (in, and out if it leaves the part in this stretch) at the slant it meets
     each, and what fills it along the length it crosses. dir is the path's unit direction in the frame. */
  function costOf(q      , g     , k        )         {
    let c = 0;
    if (q.wall) {
      const R = perM(q.wall[0]) * q.wall[1] / 1000;
      if (g.ax0 >= 0 && !g.exitOnly) c += R / Math.max(.15, Math.abs(g.dir[g.ax0]));
      if (g.ax1 >= 0 && !g.split) c += R / Math.max(.15, Math.abs(g.dir[g.ax1]));
    }
    if (g.exitOnly) return c * k;
    if (q.fill) c += perM(q.fill[0]) * q.fill[1] * g.len;
    if (q.kind === 'cell') c += 4000 * g.wet;                   // fuel: a rifle round is spent in about a metre of it (EST)
    return c * k;
  }
  /* A part others lie inside (the canopy round his head, the fuselage's skin, an engine's case): its far wall is paid
     where the round leaves it, after what is inside, not at its near wall with the rest. */
  const holds = (q      ) => !!q.wall && (q.kind === 'skin' || q.kind === 'glass' || q.kind === 'engine' && q.stage === 'case');
  /* What lights fuel vapour: an incendiary, a tracer, a burst's flash; a fragment only while it is fast enough that its
     strike on the metal flashes (AF.fragFlash). */
  const incendiary = (r     ) => r.kind === 'fragment' ? Math.sqrt(2 * Math.max(0, r.energy || 0) / (r.mass || AF.fragMass)) >= AF.fragFlash
    : !!(r.tracer || r.incendiary || r.kind === 'rocket' || r.kind === 'shell' || /API|HEI|\bI\b|INC|tracer/i.test(String(r.round || '')));

  /* ---- the round loop's seam ------------------------------------------------------------------------------------------

     Each stretch a round flies is asked for what it meets; a jet near it is asked part by part in its own frame, at the
     moment the round is there, and each part the stretch crosses is handed back as a small mark at the point it is struck
     (named af:<jet>:<part>, so a round never strikes the same part twice). The time: a stretch that begins where an
     earlier one of this step ended in this jet (the round loop moves a round 5 mm on from what it went through) starts as
     far into the step as that one ended; any other begins with the step. A stretch runs to the end of the step. */
  /* Only a round's stretch is asked (inside the round loop): the battle's other lines (a man's sight, a vehicle's way, a
     hand reaching a nose wheel) were met by a parked jet's marks as by a wall, and a crash crew beside a jet in the cable
     waited for a pilot it could no longer see. Sight past an aircraft is the aircraft's own drawing's business later. */
  const baseRounds = P.updateProjectiles;
  if (baseRounds) P.updateProjectiles = function (         ) {
    this._afRounds = (this._afRounds || 0) + 1;
    try { return baseRounds.apply(this, arguments       ); } finally { this._afRounds--; }
  };
  const baseCandidates = P.collisionCandidates;
  P.collisionCandidates = function (a     , b     ) {
    const out = baseCandidates.call(this, a, b);
    const L = this.aircraft;
    if (!on() || !this._afRounds || !L || !L.length || a.z == null || b.z == null) return out;
    for (const p of L) {
      if (!p.af || p.af.crashed || p.gone || !TYPES[p.model]) continue;
      const af = p.af, T = TYPES[p.model], dt = af.dt || 1 / 60;
      /* nearest approach of the stretch to the jet's middle over the step, its own movement allowed for */
      const F = p.fm || {}, sp = Math.hypot(F.vx || 0, F.vy || 0, F.vz || 0) * dt, R = REACH[p.model] + sp + 1;
      const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l2 = dx * dx + dy * dy + dz * dz || 1;
      const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy + (p.z - a.z) * dz) / l2, 0, 1);
      const px = a.x + dx * t - p.x, py = a.y + dy * t - p.y, pz = a.z + dz * t - p.z;
      if (px * px + py * py + pz * pz > R * R) continue;
      /* when this stretch starts */
      if (af.cross.t !== this.time) { af.cross.t = this.time; af.cross.at = []; }
      let tau0 = 0;
      for (const c of af.cross.at) if (Math.hypot(c.x - a.x, c.y - a.y, c.z - a.z) < .2) { tau0 = c.tau; break; }
      const Ax = axesOf(p), A = toLocal(Ax, posAt(p, af, tau0), a), Bl = toLocal(Ax, posAt(p, af, dt), b);
      const d = [Bl[0] - A[0], Bl[1] - A[1], Bl[2] - A[2]], dl = Math.hypot(d[0], d[1], d[2]) || 1, dir = [d[0] / dl, d[1] / dl, d[2] / dl];
      for (const q of T.parts) {
        const s = slab(A, Bl, q);
        if (!s) continue;
        const pst = af.parts[q.i ];
        if (q.kind === 'pilot' && (af.pilot.gone)) continue;
        if (q.kind === 'store' && pst.gone) continue;
        const x = a.x + dx * s.t0, y = a.y + dy * s.t0, z = a.z + dz * s.t0;
        /* the wetted share of the path through a cell: under the fuel's level */
        let wet = 0;
        if (q.kind === 'cell') {
          const C = af.cells[q.key], lev = q.z[0] + (q.z[1] - q.z[0]) * clamp(C.kg / C.cap, 0, 1);
          const z0 = A[2] + d[2] * s.t0, z1 = A[2] + d[2] * s.t1, span = (s.t1 - s.t0) * dl;
          wet = Math.abs(z1 - z0) < 1e-6 ? (z0 < lev ? span : 0) : span * clamp((lev - Math.min(z0, z1)) / Math.abs(z1 - z0), 0, 1);
        }
        /* (a part that holds others is left by its far wall within this stretch: that wall is a mark of its own, there) */
        const split = holds(q) && s.ax1 >= 0 && s.t1 <= 1;
        const geo = { t0: s.t0, ax0: s.ax0, ax1: s.ax1, len: (s.t1 - s.t0) * dl, wet, dir, split, at: [A[0] + d[0] * s.t0, A[1] + d[1] * s.t0, A[2] + d[2] * s.t0], out: [A[0] + d[0] * s.t1, A[1] + d[1] * s.t1, A[2] + d[2] * s.t1] };
        /* (the mark's height is given over the ground the round loop adds back: battlefield.js worldBox reads heightAt at
           the mark's own place, on the map or off it) */
        const mark = (id        , mx        , my        , mz        , g     , tau        ) => {
          const ground = this.heightAt ? this.heightAt(mx, my) : 0;
          out.push({ id, x: mx, y: my, z: mz - ground - .06, wz: mz, tau, w: .12, d: .12, h: .12, material: 'alloy', hp: 1e9,
            rotorMark: true, jetMark: true, jet: p, part: q.key, geo: g });
        };
        mark('af:' + p.id + ':' + q.key, x, y, z, geo, tau0 + s.t0 * (dt - tau0));
        if (split) mark('af:' + p.id + ':' + q.key + ':out', a.x + dx * s.t1, a.y + dy * s.t1, a.z + dz * s.t1, { ...geo, exitOnly: true, split: false }, tau0 + s.t1 * (dt - tau0));
      }
    }
    return out;
  };
  /* Clear sight 7.37.21 (sim-fastpath.js plainCandidates): this layer adds marks only to a round's stretch inside the
     round loop, and only near a jet; for every other stretch, a man's line of sight among them, it hands back the list it
     was given and says so, so that line is walked the fast way. Without it every line of sight in every battle went the
     long way again, jets or none. The nearness test is the one above, the jet's own movement over the step allowed for. */
  (P.collisionCandidates       ).inner = baseCandidates;
  (P.collisionCandidates       ).quiet = function (           a     , b     )          {
    const L = this.aircraft;
    if (!on() || !this._afRounds || !L || !L.length || a.z == null || b.z == null) return true;
    for (const p of L) {
      if (!p.af || p.af.crashed || p.gone || !TYPES[p.model]) continue;
      const dt = p.af.dt || 1 / 60, F = p.fm || {}, R = REACH[p.model] + Math.hypot(F.vx || 0, F.vy || 0, F.vz || 0) * dt + 1;
      const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l2 = dx * dx + dy * dy + dz * dz || 1;
      const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy + (p.z - a.z) * dz) / l2, 0, 1);
      const px = a.x + dx * t - p.x, py = a.y + dy * t - p.y, pz = a.z + dz * t - p.z;
      if (px * px + py * py + pz * pz <= R * R) return false;
    }
    return true;
  };
  /* What the round pays for the part, and what it does there. A round that is only a question (a man asking whether a
     shot would carry: it has no set of what it has passed) is told the cost and does nothing (rotors.ts's rule). The loop
     divides what it is told by how squarely the round meets the mark's face; the part's own slant is already in the cost,
     so that division is undone here. */
  const baseResistance = P.materialResistance;
  P.materialResistance = function (o     , p     , hit     ) {
    if (o && o.jetMark) {
      const jet = o.jet;
      if (p.jet === jet.id || p.airRun === jet.id) return 0;
      const T = TYPES[jet.model], q = partByKey(T, o.part);
      if (!q) return 0;
      const sp = Math.hypot(p.vx, p.vy, p.vz) || 1, comp = Math.max(.15, Math.abs(p['v' + (hit && hit.axis || 'x')] || 0) / sp);
      if (!(p.ignored instanceof Set)) return costOf(q, o.geo, calK(this, p)) * comp;
      /* a real round struck here: the next stretch, which begins just past this mark, starts at this moment (a question
         leaves nothing behind) */
      const af = jet.af;
      if (af) { if (af.cross.t !== this.time) { af.cross.t = this.time; af.cross.at = []; } af.cross.at.push({ x: o.x, y: o.y, z: o.wz, tau: o.tau }); }
      /* the far wall of a part that holds others: a second hole in it, nothing more */
      if (o.geo.exitOnly) {
        const c = costOf(q, o.geo, calK(this, p));
        if (af && (q.kind === 'skin' || q.kind === 'engine') && c < (p.energy || 0)) { const st = af.parts[q.i ], d = caliber(this, p); st.holes++; st.area += .785 * d * d; }
        return c * comp;
      }
      return strike(this, jet, q, p, o.geo) * comp;
    }
    return baseResistance.call(this, o, p, hit);
  };

  /* ---- what a strike does -------------------------------------------------------------------------------------------- */

  /* The pilot's body. A man of the airfield's who is aboard is a soldier already, and is wounded as one (wounds.js
     applyProjectileHit, with every rule the battle hangs on it). A pass jet's pilot is a person (aircrew.ts) but not yet
     a soldier of the battle: he becomes one when he ejects (ejection.ts), and until then his body is kept here, a record
     of the battle's own shape (vitals, wounds, injury). A wound is put into it by wounds.js's own arithmetic (the share of
     the energy each region keeps, severity E/900, the bleed and the shock: the figures of its addWound, which cannot be
     called on a man who is not on the battle's ground without its fourteen wraps for soldiers) and then read by
     injuries.js's own rules (readWound: the bones, the chest, the blow to the head and how long it puts him out), with
     medical.js's bleeding (refreshBleeding). Whether he is awake is injuries.js's own test (unconsciousWhy), and whether
     he is dead its death rule: a man down but awake can still fly home or pull his handle; a man out cold cannot, and
     comes round when the battle's rule says he does. */
  const DEPOSIT                         = { brain: .72, chest: .6, abdomen: .55, arms: .24, legs: .3 };
  const BLEED                         = { brain: .002, chest: .008, abdomen: .007, arms: .003, legs: .005 };
  function aboardUnit(sim     , p     )      {
    const B0 = p.base, q = B0 && B0.crew && B0.crew[0];
    return q && q.state === 'aboard' && q.unit != null && sim.unitById ? sim.unitById(q.unit) : null;
  }
  /* (injuries.js's reading of a wound puts a man it knocks out down through incapacitate, which is for a man on the
     ground and tells his section, his net and the battle's record; the seat's body is not on the ground, so its being out
     is read from its injury record alone) */
  function readIn(sim     , Pl     , fn            ) {
    const was = Pl.incapacitated; Pl.incapacitated = true;
    try { fn(); } finally { Pl.incapacitated = was; }
  }
  function woundPilot(sim     , p     , region        , E        , r     , cause        ) {
    const af = p.af, Pl = af.pilot;
    if (Pl.dead || Pl.gone) return;
    const u = aboardUnit(sim, p);
    if (u && !u.dead) {
      if (r && sim.applyProjectileHit) { const was = r.hitRegion; r.hitRegion = region; sim.applyProjectileHit(u, r); r.hitRegion = was; }
      else if (sim.addWound) sim.addWound(u, region, clamp(E / 900, 0, 2), cause, E, null);
      Pl.hurt += clamp(E / 900, 0, 2);
      awake(sim, Pl, u);
      return;
    }
    const sev = clamp(E / 900, 0, 2), v = Pl.vitals, bleed = sev * BLEED[region];
    v[region] += sev; v.bleed += bleed; v.shock = clamp(v.shock + sev * (region === 'arms' ? .25 : .55), 0, 1.5);
    const w = { region, severity: sev, bleed, treated: false, cause, energy: Math.round(E), time: sim.time };
    Pl.wounds.push(w);
    Pl.hurt += sev;
    const I = sim.injuryOf ? sim.injuryOf(Pl) : null;
    readIn(sim, Pl, () => {
      if (I && sim.readWound) sim.readWound(Pl, I, w, region, sev, cause, E);
      if (sim.refreshBleeding) sim.refreshBleeding(Pl);
    });
    awake(sim, Pl, null);
  }
  /* Is he awake, and alive: the battle's own tests (injuries.js evaluateVitals' death rule and unconsciousWhy; for an
     airfield's man aboard, the battle's verdict on him) */
  function awake(sim     , Pl     , u     ) {
    if (u) { Pl.dead = !!u.dead; Pl.out = Pl.dead || (sim.conscious ? !sim.conscious(u) : !!u.incapacitated); return; }
    const v = Pl.vitals, I = Pl.injury, ch = I && I.chest;
    if (v.brain >= .85 || v.chest >= 1.45 || v.blood <= .38 || ch && ch.tension && !ch.decompressed && ch.killsAt != null && sim.time >= ch.killsAt) { Pl.dead = true; Pl.out = true; Pl.outWhy = 'dead'; return; }
    const why = sim.unconsciousWhy ? sim.unconsciousWhy(Pl) : (v.brain > .35 || v.chest > .7 || v.shock > .92 || v.blood < .64 ? 'out' : null);
    Pl.out = !!why; Pl.outWhy = why || null;
    if (I && sim.injuryPain) sim.injuryPain(Pl);
  }

  /* A round (or a fragment) through one part: returns what it costs it (J). r: the round (energy, velocity, mass, kind,
     round name, tracer); g: its path through the part in the frame. */
  function strike(sim     , p     , q      , r     , g     )         {
    const af = p.af, st = af.parts[q.i ], E = Math.max(0, r.energy || 0), k = calK(sim, r);
    let cost = costOf(q, g, k);
    if (q.kind === 'pilot') cost = E * DEPOSIT[q.region || 'chest'];
    const dep = Math.min(E, cost), inc = incendiary(r), hole = caliber(sim, r);
    st.hits++;
    AF.stats.hits++; count(AF.stats.byPart, p.model + ':' + q.key); count(AF.stats.byKind, q.kind);
    af.hitAt = sim.time; af.hits = (af.hits || 0) + 1;
    /* (on Eyes out 7.37.11: the jet's own count of hits, which his look reads: a moment after a hit he looks at his warning
       panel, pilot-look.ts) */
    p.hitsTaken = (p.hitsTaken || 0) + 1;
    const text = (what        ) => { const w = describe(r) + ' ' + (dep < E ? 'through ' : 'into ') + q.say + (what ? ': ' + what : '') + '.'; say(sim, p, w[0].toUpperCase() + w.slice(1)); count(AF.stats.effects, q.kind + (what ? ':' + what.split(',')[0] : '')); };
    switch (q.kind) {
      case 'pilot': {
        woundPilot(sim, p, q.region || 'chest', dep, r.ignored instanceof Set ? r : null, r.kind === 'fragment' ? 'fragment' : 'projectile');
        text(af.pilot.dead ? 'he is killed' : af.pilot.out ? 'he is out' : 'he is wounded');
        break;
      }
      case 'armour': case 'glass': case 'seat':
        if (dep >= E) text('stopped'); else if (q.kind === 'glass' && q.fill) text('through the glass');
        break;
      case 'skin': case 'tail': case 'gun':
        st.holes++; st.area += hole * hole * .785;
        if (q.kind === 'gun' && dep > 2000 && !af.gunOut) { af.gunOut = true; text('the gun is wrecked'); }
        break;
      case 'drum': {
        /* a cartridge struck in its drum: its HEI projectile's filler may go (an incendiary that leaves enough in it, or a
           heavy blow, EST), a small burst inside the drum that wrecks the feed and holes what is round it */
        st.holes++;
        if (!af.gunOut && (inc && dep > AF.drumFires || dep > AF.drumBlow)) { af.gunOut = true; text('a round in it goes off; the gun is out'); burstIn(sim, p, q.mid , .15, 'a cartridge in the drum'); }
        break;
      }
      case 'store': {
        st.holes++;
        if (inc && dep > AF.storeBurns && !st.burning) { st.burning = true; st.burnAt = sim.time; text('its filler burns; he jettisons it'); }
        break;
      }
      case 'cell': cellHit(sim, p, q, r, g, dep, inc, hole, text); break;
      case 'engine': engineHit(sim, p, q, dep, text); break;
      case 'line': {
        if (dep >= AF.lineJ && !st.cut) {
          st.cut = true;
          const e = af.eng[q.eng ];
          if (q.line === 'fuel') { e.starve = true; text('cut; the engine starves' + (q.hot ? ' and the fuel sprays over the hot section' : '')); if (q.hot) engineFire(sim, p, q.eng , 'its fuel line is cut'); }
          else { e.oil = 0; e.seizeAt = sim.time + 60; text('the oil is going'); if (q.hot && e.run) engineFire(sim, p, q.eng , 'its oil sprays over the hot section'); }
        }
        break;
      }
      case 'hyd': {
        const H = af.hyd[q.sys ];
        if (!H) break;
        if (dep >= AF.hydJ) { H.area += .785 * .012 * .012; text('the line is severed'); }     // a 12 mm line through (EST)
        else { H.area += .785 * hole * hole; text('holed'); }
        H.holes++;
        break;
      }
      case 'ctl': {
        const need = q.cutJ ?? AF.cableJ;
        if (dep >= need && !st.cut) { st.cut = true; text('cut'); }
        break;
      }
      case 'spar': {
        /* the section a hole takes: its width over the spar's depth (the web's and caps' share alike, EST) */
        const depth = q.z[1] - q.z[0];
        st.dmg = clamp(st.dmg + hole / depth * (q.fill ? 1 : .5), 0, 1);
        if (dep > 0) text(Math.round(st.dmg * 100) + '% of its section gone');
        break;
      }
      case 'wing': case 'surface': {
        st.holes++; st.area += .785 * hole * hole * (dep < E ? 2 : 1);
        break;
      }
    }
    return cost;
  }
  function describe(r     )         {
    if (r.kind === 'fragment') return 'a fragment';
    if (r.round) return 'a ' + r.round + ' round';
    const m = r.mass || 0;
    return m > .03 ? 'a heavy round' : m > .012 ? 'a 12.7 mm round' : m > .006 ? 'a rifle-calibre round' : 'a round';
  }
  /* A cell: the holes it is given (in, and out where it leaves through its wall), the far wall torn by a heavy round's ram
     through the fuel, the liner closing what it can, and fire where the vapour or a dry bay takes an incendiary. */
  function cellHit(sim     , p     , q      , r     , g     , dep        , inc         , hole        , text                     ) {
    const af = p.af, C = af.cells[q.key], T = TYPES[p.model], E = Math.max(0, r.energy || 0);
    const lev = q.z[0] + (q.z[1] - q.z[0]) * clamp(C.kg / C.cap, 0, 1);
    const seals = q.cell .seal;
    const add = (d        , z        ) => C.holes.push({ a: .785 * d * d, z, d, sealAt: seals && d <= T.sealMax ? sim.time + AF.sealS : null });
    /* the ram: a heavy round's energy spent in the fuel drives a pressure through it that petals the hole it came in by
       and tears the wall it leaves by, too large for any liner (EST) */
    const ram = g.wet > 0 && dep > AF.ramJ, through = dep < E && g.ax1 >= 0;
    add(ram ? hole * 2 : hole, g.at[2]);
    if (through) add(ram ? hole * AF.ram : hole * 1.5, g.out[2]);
    let what = through ? 'holed through' : 'holed';
    if (ram) what += through ? ', its far wall torn by the ram' : ', its wall petalled by the ram';
    /* fire: an incendiary in the ullage (the path above the fuel) lights vapour that is in its burning range, unless foam
       fills the cell; one through the fuel into a dry bay beside it lights the spray there, unless the bay is foamed */
    const ullage = Math.max(g.at[2], g.out[2]) > lev && (g.len - g.wet) > .05;
    if (inc && ullage && !q.cell .foam && flammable(sim, p)) { what += ', its vapour lights'; cellFire(sim, p, q.key); }
    else if (inc && ullage && q.cell .foam) what += ', the foam keeps its vapour from lighting';
    if (inc && through && g.wet > 0 && q.cell .dry && !T.dryFoam) { what += ', the spray lights in the bay beside it'; cellFire(sim, p, q.key); }
    text(what);
  }
  /* is the vapour over the fuel in its burning range: the fuel's temperature against the band, which falls with the
     pressure height (the battle's ground above the sea, where the atlas places it, and the jet's height over its datum),
     its two limits at their own rates */
  function siteElev(sim     )         {
    if (sim._afElev != null) return sim._afElev;
    let e = 0;
    const W = sim.atlas && sim.atlas.where, A = root.CinderAtlas;
    if (W && W.sheet && W.x != null && A && A.elevAt) { const v = A.elevAt(W.sheet, W.x, W.y); if (Number.isFinite(v)) e = Math.max(0, v); }
    return sim._afElev = e;
  }
  function flammable(sim     , p     )          {
    const T = TYPES[p.model], band = AF.vapour[T.fuel] || AF.vapour['JP-8'], h = Math.max(0, siteElev(sim) + p.z);
    const t = p.af.fuelC;
    return t >= band[0] - h * AF.perM[0] && t <= band[1] - h * AF.perM[1];
  }
  function cellFire(sim     , p     , key        ) {
    const C = p.af.cells[key];
    if (C.burning) return;
    C.burning = true; C.fireAt = sim.time;
    if (!p.af.fires.includes(key)) p.af.fires.push(key);
  }
  function engineFire(sim     , p     , k        , why        ) {
    const e = p.af.eng[k];
    if (e.fire) return;
    e.fire = true; e.fireAt = sim.time; e.fireWhy = why;
    if (!p.af.fires.includes('eng:' + k)) p.af.fires.push('eng:' + k);
  }
  /* An engine's stage struck: the share of it wrecked is the energy left in it over what wrecks it (EST); a hot section
     opened through its case burns. */
  function engineHit(sim     , p     , q      , dep        , text                     ) {
    const e = p.af.eng[q.eng ], st = q.stage ;
    if (!e) return;
    const w = AF.wreck[st] || 1e6, was = e[st] || 0;
    if (st === 'fan' || st === 'core' || st === 'hot') e[st] = clamp(was + dep / w, 0, 1);
    let what = '';
    if (st === 'fan' || st === 'core' || st === 'hot') what = Math.round(e[st] * 100) + '% of it broken';
    if (st === 'hot' && dep >= AF.hotBurns && e.run) { engineFire(sim, p, q.eng , 'its hot section is opened'); what += ', it burns'; }
    if ((e.core >= AF.seize || e.hot >= AF.seize || e.fan >= .9) && e.run) { e.run = false; e.out = 'it seizes'; what += ', it seizes'; }
    if (what || dep > 0) text(what);
  }

  /* ---- a burst on or near a jet ---------------------------------------------------------------------------------------

     A burst's blast tears open what is right against it, and its fragments go out every way. They are drawn as what they
     are, directions: the casing's count (explosions.js, 900 k^1.6) shares the sphere evenly, so the number flying into
     the cone the jet fills, seen from the burst, is that count times the cone's share of the sphere (a Poisson draw from
     the jet's own stream); each is given its own direction in the cone, flown through the jet (ray), and strikes the
     parts on its own line, nearest first, once each, until it is spent or out the far side. Most directions in the cone
     find nothing: the jet fills only part of the sphere round it. A fragment still dangerous when it arrives is one of
     those explosions.js lets through over its distance (exp(-d / reach)), and it arrives with the battle's energy for a
     fragment at that distance (devices.js burstFragmentEnergy: 600 to 3,200 J at the burst for k = 1, times k^(1/3),
     falling as exp(-2 x 0.032 d)), 4 g of steel about 8 mm across. */
  function poisson(F     , lam        )         {
    if (lam <= 0) return 0;
    if (lam > 30) return Math.max(0, Math.round(lam + Math.sqrt(lam) * (FL.rand(F) + FL.rand(F) + FL.rand(F) - 1.5) * 2));
    const L = DM.exp(-lam); let k = 0, pr = 1;
    do { k++; pr *= FL.rand(F) || 1e-9; } while (pr > L && k < 60);
    return k - 1;
  }
  /* the battle's TNT charge for a blastScale (blast-throw.js), and the radius its blast tears to */
  const chargeOf = (k        ) => { const C = Sim.blastThrowModel && Sim.blastThrowModel.charge; return C ? C.coefficient * Math.pow(Math.max(.1, k), C.exponent) : .8 * Math.pow(Math.max(.1, k), 2.2); };
  const tearOf = (k        ) => AF.tearZ * Math.cbrt(chargeOf(k));
  /* a burst at a point in the jet's frame, of blast scale kb. (The jet's stream is its own state, af.rng, used straight
     from it: a cartridge going off in the drum inside this burst draws on from where this one is.)
     (P2) `own`: a warhead that brings its own charge (W, kg of TNT) and its own fragments (heat.ts's missile: its belt by
     Gurney), flown here through the same parts one by one; without it the burst is the battle's casing, as below. */
  function burstIn(sim     , p     , at    , kb        , what        , own                                                                                                  ) {
    const af = p.af, T = TYPES[p.model], EX = Sim.explosionModel;
    AF.stats.bursts++; af.everHit = true;
    const W = own ? own.W : chargeOf(kb), rb = AF.tearZ * Math.cbrt(W), wk = W / chargeOf(1);
    const N = EX ? EX.fragments(kb) : 900 * Math.pow(Math.max(.15, kb), 1.6), Ls = EX ? EX.reach(kb) : 20 + 11 * Math.sqrt(Math.max(.15, kb));
    const hits0 = af.hits || 0, was = af.quiet;
    af.quiet = [];
    /* the blast: what is inside its reach is torn open as by a hole of the blast's size, two thirds of its reach across
       against it, less further off */
    for (const q of T.parts) {
      if (q.kind === 'skin' || q.kind === 'glass' && q.wall) continue;
      /* (a bomb already let go, or jettisoned, is not under the wing to be torn or lit) */
      if (q.kind === 'store' && af.parts[q.i ].gone) continue;
      const cx = clamp(at[0], q.x[0], q.x[1]), cy = clamp(at[1], q.y[0], q.y[1]), cz = clamp(at[2], q.z[0], q.z[1]);
      const d = Math.hypot(at[0] - cx, at[1] - cy, at[2] - cz);
      if (d < rb) blastPart(sim, p, q, (1 - d / rb) * rb * 2 / 3, wk);
    }
    /* (P2) the skin and the canopy: a panel tears where the blast reflected off it passes both what it holds against a
       slow push and what it holds against a blow (tearR), so the torn patch is the part of the box's own faces inside that
       distance of the burst. A second burst tears what the first left whole as often as what it tore already, so the torn
       share grows as t + a (1 - t / S) and never passes the box's surface S. */
    for (const q of T.parts) {
      if (!(q.kind === 'skin' || q.kind === 'glass' && q.wall)) continue;
      const R = tearR(q.kind, W);
      if (offSurface(at, q) >= R) continue;
      const S = faceArea(q, null, 0), a = faceArea(q, at, R);
      if (!(a > 1e-4)) continue;
      const st = af.parts[q.i ], t0 = st.torn || 0, t1 = t0 + a * (1 - t0 / S);
      st.holes++; st.area += t1 - t0; st.torn = t1;
      say(sim, p, 'The blast tears ' + q.say + ': ' + (t1 - t0).toFixed(2) + ' m2 of it' + (t0 > 0 ? ' (' + Math.round(t1 / S * 100) + '% of it now torn)' : '') + '.');
    }
    if (own) {
      /* a warhead's own fragments, each flown on its own line through the parts it meets */
      const flown0 = { n: 0 };
      const info = own.frags(af, (dir, mk) => {
        const line = along(p, at, dir);
        if (!line.length) return false;
        const r = mk(line[0].s.t0 * 40);
        if (!r) return false;
        flown0.n++;
        pay(sim, p, at, dir, line, r);
        return true;
      });
      af.lastBurst = { what, kb, W, rb, own: true, ...info, flown: flown0.n, strikes: (af.hits || 0) - hits0 };
      tell(sim, p, what, flown0.n, hits0, was);
      return;
    }
    /* the fragments: the cone the jet's reach fills from the burst (all of the sphere from inside it) */
    const D = Math.hypot(at[0], at[1], at[2]), R = REACH[p.model];
    const cosC = D > R ? Math.sqrt(1 - (R / D) * (R / D)) : -1, share = (1 - cosC) / 2;
    const n = Math.min(AF.fragCap, poisson(af, N * share));
    /* (the cone's axis, and two directions square to it) */
    const ax     = D > 1e-6 ? [-at[0] / D, -at[1] / D, -at[2] / D] : [0, 0, 1];
    const e1     = Math.abs(ax[2]) < .9 ? norm([ax[1], -ax[0], 0]) : norm([0, ax[2], -ax[1]]);
    const e2     = [ax[1] * e1[2] - ax[2] * e1[1], ax[2] * e1[0] - ax[0] * e1[2], ax[0] * e1[1] - ax[1] * e1[0]];
    const draw = () => FL.rand(af);
    let flown = 0;
    for (let i = 0; i < n; i++) {
      const c = 1 - FL.rand(af) * (1 - cosC), s = Math.sqrt(Math.max(0, 1 - c * c)), ph = 2 * Math.PI * FL.rand(af);
      const cp = DM.cos(ph), sp = DM.sin(ph);
      const dir = [ax[0] * c + (e1[0] * cp + e2[0] * sp) * s, ax[1] * c + (e1[1] * cp + e2[1] * sp) * s, ax[2] * c + (e1[2] * cp + e2[2] * sp) * s];
      const line = along(p, at, dir);
      if (!line.length) continue;
      /* still dangerous where it arrives (explosions.js's reach), and with what energy */
      const d3 = Math.max(.05, line[0].s.t0 * 40);
      if (FL.rand(af) > DM.exp(-d3 / Ls)) continue;
      const E = sim.burstFragmentEnergy ? sim.burstFragmentEnergy(draw, kb, d3, 0) : (600 + 2600 * draw()) * Math.cbrt(clamp(kb, .15, 6)) * DM.exp(-.064 * d3);
      flown++;
      pay(sim, p, at, dir, line, { energy: E, mass: AF.fragMass, kind: 'fragment', calK: Math.pow(AF.fragCal / AF.d0, 1.5), cal: AF.fragCal, ignored: new Set() });
    }
    af.lastBurst = { what, kb, W, rb, N, Ls, D, share, n, flown, strikes: (af.hits || 0) - hits0 };
    tell(sim, p, what, flown, hits0, was);
  }
  /* what a burst did, told once: each part struck and how often, and every effect beyond a hole */
  function tell(sim     , p     , what        , flown        , hits0        , was     ) {
    const af = p.af;
    const heard           = af.quiet; af.quiet = was;
    const parts                         = {}, fx = new Map                ();
    for (const t of heard) {
      const m = /^(?:A|An) [^]*? (?:through|into) (the [^:.]+?)(?:: ([^.]*))?\.$/.exec(t);
      if (m) { parts[m[1]] = (parts[m[1]] || 0) + 1; if (m[2] && !/^holed( through)?$/.test(m[2]) && !/foam keeps/.test(m[2])) fx.set(m[1], m[1] + ': ' + m[2]); }
      else fx.set(t, t.replace(/\.$/, ''));
    }
    say(sim, p, 'A burst (' + what + '): ' + flown + ' fragments into it, ' + ((af.hits || 0) - hits0) + ' strikes' + (Object.keys(parts).length ? ', in ' + Object.entries(parts).map(([k, n]) => k + (n > 1 ? ' x' + n : '')).join(', ') : ' (skin and structure)') + (fx.size ? '; ' + [...fx.values()].slice(0, 6).join('; ') : '') + '.');
  }
  const norm = (v    )     => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  /* (P2) How far from a burst of W kg of TNT a panel tears (m). A panel between its frames answers a blast by the time it
     takes to swing: a 1.6 mm alloy panel 0.5 m across has a period near 17 ms, and these small charges' positive phase
     lasts a few tenths of a millisecond, so close in the panel is given a blow (its impulse), not a push (its pressure).
     The rule is a pressure-impulse curve: it tears where (P_r / P_c - 1)(I_r / I_c - 1) >= 1, P_r and I_r the reflected
     pressure and impulse (the side-on figures of the battle's correlations, blast-throw.js, times the normal reflection
     factor 2 (7 P0 + 4 P_s) / (7 P0 + P_s), taken for the impulse as well: EST, a little high for the impulse at the lower
     pressures). Each wall's two asymptotes, EST:
       skin, 1.6 mm alloy (4.4 kg/m^2): I_c 400 Pa s, the blow that gives it the energy to tear at its frames (about 17
            kJ/m^2: its yield times a tenth's strain through its thickness, a third of it where it is strained); P_c 500
            kPa, what it holds pushed slowly before its rivets and frames go;
       canopy, 10 mm acrylic (11.9 kg/m^2): I_c 280 Pa s (about 3 kJ/m^2: brittle, little strain before it cracks);
            P_c 250 kPa.
     Worked: the old warhead (0.80 kg) tears skin to 1.17 m, the 30 mm's HE (0.065 kg) to 0.15 m (by side-on pressure alone
     it was 0.47 m: a small charge's blow is short). Found by halving, kept per kind and charge. */
  const TEAR                                   = { skin: [500, 400], glass: [250, 280] };
  const tearRs                         = {};
  function tearR(kind        , W        )         {
    const key = kind + ':' + W.toFixed(4);
    if (tearRs[key] != null) return tearRs[key];
    const BT = Sim.blastThrowModel, P0 = 101.325, w3 = Math.cbrt(W);
    const op = BT && BT.overpressure ? BT.overpressure : (Z        ) => P0 * 808 * (1 + (Z / 4.5) * (Z / 4.5)) / (Math.sqrt(1 + (Z / .048) * (Z / .048)) * Math.sqrt(1 + (Z / .32) * (Z / .32)) * Math.sqrt(1 + (Z / 1.35) * (Z / 1.35)));
    const imp = BT && BT.impulse ? BT.impulse : (Z        , w        ) => .067 * Math.sqrt(1 + Math.pow(Z / .23, 4)) / (Z * Z * Math.cbrt(1 + Math.pow(Z / 1.55, 3))) * Math.cbrt(w) * 100;
    const [Pc, Ic] = TEAR[kind] || TEAR.skin;
    const tears = (R        ) => {
      const Z = R / w3, Ps = op(Z), cr = 2 * (7 * P0 + 4 * Ps) / (7 * P0 + Ps), Pr = Ps * cr, Ir = imp(Z, W) * cr;
      return Pr > Pc && Ir > Ic && (Pr / Pc - 1) * (Ir / Ic - 1) >= 1;
    };
    let lo = .01, hi = 30;
    if (!(W > 0) || !tears(lo)) return tearRs[key] = 0;
    for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (tears(m)) lo = m; else hi = m; }
    return tearRs[key] = lo;
  }
  /* The area of a box's faces inside a sphere (at, R), or with no sphere all of it (m^2): on each face's plane the sphere
     is a disc, and the disc's share of the face's rectangle is summed across it in 32 strips. A canopy's floor is its
     sill, not glass, so its lowest face is left out. */
  function faceArea(q      , at           , R        )         {
    const B = [q.x, q.y, q.z];
    let sum = 0;
    for (let i = 0; i < 3; i++) for (let side = 0; side < 2; side++) {
      if (q.kind === 'glass' && i === 2 && side === 0) continue;
      const j = (i + 1) % 3, k = (i + 2) % 3, j0 = B[j][0], j1 = B[j][1], k0 = B[k][0], k1 = B[k][1];
      if (!at) { sum += (j1 - j0) * (k1 - k0); continue; }
      const h = at[i] - B[i][side];
      if (Math.abs(h) >= R) continue;
      const rho = Math.sqrt(R * R - h * h), cj = at[j], ck = at[k];
      const u0 = Math.max(j0, cj - rho), u1 = Math.min(j1, cj + rho);
      if (u1 <= u0) continue;
      const du = (u1 - u0) / 32;
      for (let n = 0; n < 32; n++) {
        const u = u0 + (n + .5) * du, w = Math.sqrt(Math.max(0, rho * rho - (u - cj) * (u - cj)));
        sum += Math.max(0, Math.min(k1, ck + w) - Math.max(k0, ck - w)) * du;
      }
    }
    return sum;
  }
  /* how far a point is off a box's surface (m): outside, to its nearest point; inside, to its nearest face */
  function offSurface(at    , q      )         {
    const R = [q.x, q.y, q.z];
    let inside = true, o = 0, m = Infinity;
    for (let i = 0; i < 3; i++) {
      const v = at[i];
      if (v < R[i][0]) { inside = false; o += (R[i][0] - v) * (R[i][0] - v); }
      else if (v > R[i][1]) { inside = false; o += (v - R[i][1]) * (v - R[i][1]); }
      else m = Math.min(m, v - R[i][0], R[i][1] - v);
    }
    return inside ? m : Math.sqrt(o);
  }
  /* the blast's hole in one part; wk is its charge against a k = 1 burst's (what the blast puts into what it tears scales
     with the charge) */
  function blastPart(sim     , p     , q      , d        , wk        ) {
    const af = p.af, st = af.parts[q.i ];
    st.holes++; st.area += .785 * d * d;
    const fake = { energy: 0, mass: 0, kind: 'shell', round: 'burst', cal: d, calK: 1 };
    const g = { t0: 0, ax0: 2, ax1: 2, len: .2, wet: 0, dir: [0, 0, 1], at: q.mid , out: q.mid  };
    switch (q.kind) {
      case 'cell': {
        const C = af.cells[q.key];
        C.holes.push({ a: .785 * d * d, z: q.z[0], d, sealAt: null });
        if (!q.cell .foam || wk > 1) cellFire(sim, p, q.key);
        break;
      }
      case 'hyd': if (af.hyd[q.sys ]) { af.hyd[q.sys ].area += .785 * .012 * .012; af.hyd[q.sys ].holes++; } break;
      case 'ctl': if (!q.rod || wk > .07) st.cut = true; break;
      case 'line': strike(sim, p, q, { ...fake, energy: 1e4 }, g); break;
      case 'spar': st.dmg = clamp(st.dmg + d / (q.z[1] - q.z[0]), 0, 1); break;
      case 'engine': engineHit(sim, p, q, 4e4 * wk, () => {}); break;
      case 'pilot': woundPilot(sim, p, q.region || 'chest', 900 * Math.min(2, wk), null, 'blast'); break;
      case 'surface': if (d > .25) st.gone = true; break;
      case 'store': if (wk > .07) { st.burning = true; st.burnAt = sim.time; } break;
    }
  }
  /* The parts a line from a point along a direction (in the frame) crosses, nearest first. */
  function along(p     , at    , dir          )                        {
    const T = TYPES[p.model], b     = [at[0] + dir[0] * 40, at[1] + dir[1] * 40, at[2] + dir[2] * 40];
    const hits                        = [];
    for (const q of T.parts) { const s = slab(at, b, q); if (s) hits.push({ q, s }); }
    return hits.sort((u, v) => u.s.t0 - v.s.t0);
  }
  /* A fragment (or anything else that flies on its own) through the jet along such a line: each part paid for in turn,
     until it is spent. */
  function pay(sim     , p     , at    , dir          , hits                       , r     ) {
    for (const { q, s } of hits) {
      if (r.energy <= 5) break;
      if (q.kind === 'pilot' && p.af.pilot.gone || q.kind === 'store' && p.af.parts[q.i ].gone) continue;
      let wet = 0;
      if (q.kind === 'cell') {
        const C = p.af.cells[q.key], lev = q.z[0] + (q.z[1] - q.z[0]) * clamp(C.kg / C.cap, 0, 1);
        const z0 = at[2] + dir[2] * 40 * s.t0, z1 = at[2] + dir[2] * 40 * s.t1, span = (s.t1 - s.t0) * 40;
        wet = Math.abs(z1 - z0) < 1e-6 ? (z0 < lev ? span : 0) : span * clamp((lev - Math.min(z0, z1)) / Math.abs(z1 - z0), 0, 1);
      }
      const g = { t0: s.t0, ax0: s.ax0, ax1: s.ax1, len: (s.t1 - s.t0) * 40, wet, dir, at: [at[0] + dir[0] * 40 * s.t0, at[1] + dir[1] * 40 * s.t0, at[2] + dir[2] * 40 * s.t0], out: [at[0] + dir[0] * 40 * s.t1, at[1] + dir[1] * 40 * s.t1, at[2] + dir[2] * 40 * s.t1] };
      const c = strike(sim, p, q, r, g);
      r.energy -= c;
    }
  }
  function ray(sim     , p     , at    , dir          , r     ) { pay(sim, p, at, dir, along(p, at, dir), r); }
  /* Every burst the battle makes: one high in the air beside a jet does to it what a burst does, and nothing to the
     ground below (as heat.ts's missile does); one near a jet low down is the ground's burst as well. A jet is reached by
     a burst's fragments out to three of their reach lengths past its outline (there a jet takes about a hundredth of a
     strike from a k = 1 burst); the blast itself only within its own few metres. */
  const baseBlast = P.blast;
  P.blast = function (p     ) {
    if (!on() || !p || p.x == null || p.crash || !this.aircraft || !this.aircraft.length) return baseBlast.apply(this, arguments);
    const k = p.blastScale || 1, EX = Sim.explosionModel, Ls = EX ? EX.reach(k) : 20 + 11 * Math.sqrt(Math.max(.15, k));
    const gap = (q     ) => Math.hypot(q.x - p.x, q.y - p.y, q.z - (p.z ?? 0)) - REACH[q.model];
    const near = this.aircraft.filter((q     ) => q.af && !q.af.crashed && !q.gone && !(q.base && q.base.phase === 'away') && TYPES[q.model] && gap(q) < 3 * Ls);
    if (!near.length) return baseBlast.apply(this, arguments);
    const g = FL.ground(this, p.x, p.y), high = (p.z ?? g) - g > 1.5 + 2.5 * k + 1;
    const close = near.some((q     ) => gap(q) < 1.5 + 2.5 * k);
    let r     ;
    if (high && close && p.missile == null) {
      const RZ = root.CinderRotors;
      if (RZ && RZ.burstOn) RZ.burstOn(this, p);
      const k = p.blastScale || 1, flash = .34 * Math.sqrt(k);
      this.effects.push({ x: p.x, y: p.y, z: p.z, type: 'airburst', life: flash * 2, max: flash * 2, scale: k });
      if (this.sound) this.sound('blast', p);
      if (this.stats) this.stats.blasts = (this.stats.blasts || 0) + 1;
    } else r = baseBlast.apply(this, arguments);
    /* (P2) a heat-seeking missile's warhead brings its own fragments to the jets near it (heat.ts warheadOn, inside the
       call above); the battle's casing is for everything else */
    if (!p.jetsDone) for (const q of near) burstOn(this, q, p);
    return r;
  };
  function burstOn(sim     , p     , b     ) {
    if (!p.af || p.af.crashed) return;
    const at = toLocal(axesOf(p), [p.x, p.y, p.z], { x: b.x, y: b.y, z: b.z ?? FL.ground(sim, b.x, b.y) });
    burstIn(sim, p, at, b.blastScale || 1, b.round || (b.missile != null ? 'a missile' : 'a burst'));
  }

  /* ---- what holds, step by step -------------------------------------------------------------------------------------- */

  /* Aluminium's strength left at a temperature (EST from the MMPDS curves for 2024-T3 after half an hour): all of it to
     150 C, half at 260, a quarter at 315, a tenth by 370. */
  function hotK(t        )         {
    if (t <= 150) return 1;
    if (t <= 260) return 1 - .5 * (t - 150) / 110;
    if (t <= 315) return .5 - .25 * (t - 260) / 55;
    if (t <= 370) return .25 - .15 * (t - 315) / 55;
    return .1;
  }
  /* the fires: what burns, and the heat it puts into what is near it (the air going past lays it aft) */
  function fireStep(sim     , p     , dt        ) {
    const af = p.af, T = TYPES[p.model], src         = [];
    for (const f of af.fires) {
      if (f.startsWith('eng:')) {
        const k = f.slice(4), e = af.eng[k];
        if (!e.fire) continue;
        src.push(...T.parts.filter((q) => q.eng === k && (q.stage === 'hot' || q.stage === 'core')));
      } else {
        const C = af.cells[f], q = partByKey(T, f);
        if (!C || !C.burning || !q) continue;
        src.push(q);
        const burn = Math.min(C.kg, AF.cellBurn * dt);
        C.kg -= burn; af.burnt = (af.burnt || 0) + burn;
        if (C.kg <= 0) { C.burning = false; say(sim, p, q.say[0].toUpperCase() + q.say.slice(1) + ' has burnt itself out.'); }
      }
    }
    for (const q of T.parts) if (q.kind === 'store' && af.parts[q.i ].burning && !af.parts[q.i ].gone) {
      /* a burning store goes off its rack when he has seen it (EST two seconds) */
      if (sim.time - af.parts[q.i ].burnAt > 2) { af.parts[q.i ].gone = true; af.parts[q.i ].burning = false; if (p.stores > 0) p.stores--; say(sim, p, q.say[0].toUpperCase() + q.say.slice(1) + ' is jettisoned.'); }
      else src.push(q);
    }
    af.burning = src.length > 0;
    for (const q of T.parts) {
      const st = af.parts[q.i ], tau = AF.tau[q.kind] || 30;
      let heat = 0;
      for (const s of src) {
        const dx = Math.max(s.x[0] - q.x[1], q.x[0] - s.x[1], 0), dy = Math.max(s.y[0] - q.y[1], q.y[0] - s.y[1], 0), dz = Math.max(s.z[0] - q.z[1], q.z[0] - s.z[1], 0);
        const aft = q.x[1] <= s.x[1] ? AF.aftReach : AF.reach;
        heat = Math.max(heat, DM.exp(-Math.hypot(dx, dy, dz) / aft));
      }
      const target = af.amb + (AF.flame - af.amb) * heat;
      st.T += (target - st.T) * Math.min(1, dt / (heat > .01 ? tau : tau * 3));
      if (q.kind === 'hyd' && st.T > AF.ruin.hyd && !st.cookedHyd) { st.cookedHyd = true; const H = af.hyd[q.sys ]; if (H) { H.area += .785 * .012 * .012; say(sim, p, q.say[0].toUpperCase() + q.say.slice(1) + ' fails in the fire.'); } }
      if (q.kind === 'ctl' && !st.cut && st.T > (q.rod ? AF.ruin.rod : AF.ruin.ctl)) { st.cut = true; say(sim, p, q.say[0].toUpperCase() + q.say.slice(1) + ' fails in the fire.'); }
      if (q.kind === 'line' && !st.cut && st.T > AF.ruin.line) { st.cut = true; const e = af.eng[q.eng ]; if (q.line === 'fuel') e.starve = true; else { e.oil = 0; e.seizeAt = e.seizeAt ?? sim.time + 60; } }
    }
  }
  /* the cells: each hole leaks by its area and the fuel's head over it under the load he is pulling; the liner closes
     what it can; a leak into a hot bay lights */
  function cellStep(sim     , p     , dt        ) {
    const af = p.af, T = TYPES[p.model], n = Math.max(.1, Math.abs(p.fm.n ?? 1)) || 1;
    let total = 0;
    for (const q of T.parts) {
      if (q.kind !== 'cell') continue;
      const C = af.cells[q.key];
      if (!C.holes.length || C.kg <= 0) { C.leak = 0; continue; }
      const lev = q.z[0] + (q.z[1] - q.z[0]) * clamp(C.kg / C.cap, 0, 1);
      let Q = 0;
      for (const h of C.holes) {
        if (h.sealAt != null && sim.time >= h.sealAt) continue;
        const head = lev - h.z;
        if (head <= 0) continue;
        Q += AF.Cd * h.a * Math.sqrt(2 * n * G * head);          // m3/s
      }
      const kgs = Q * 1000 * AF.fuelRho;
      C.leak = kgs; total += kgs;
      const lose = Math.min(C.kg, kgs * dt);
      C.kg -= lose; af.leaked = (af.leaked || 0) + lose;
      /* the leak into a hot bay: the Su-25's aft cell sits between its engine bays, a fighter's aft cells against its
         engines; it lights there while the engine runs */
      if (q.cell .into && kgs > AF.leakLights && !C.burning) {
        const hot = T.engines.some((E) => af.eng[E.key].run);
        if (hot && !(T.parts.some((w) => w.kind === 'armour' && w.key.startsWith('bayWall')) && kgs < .5)) { cellFire(sim, p, q.key); say(sim, p, 'Fuel from ' + q.say + ' runs into the engine bay and lights.'); }
      }
    }
    af.leak = total;
  }
  /* the engines: thrust by what is left of them; fuel to them, and burnt; starved, seized, or put out by the pilot's
     handle when one burns */
  function engineStep(sim     , p     , dt        ) {
    const af = p.af, T = TYPES[p.model], fuel = fuelOf(af);
    let thrust = 0;
    for (const E of T.engines) {
      const e = af.eng[E.key];
      /* a whole engine runs when its pilot has it running (an airfield's jet is started and stopped on its stand) */
      if (!e.out && !e.shut && !e.starve) e.run = (p.fm.eng ?? 1) > 0;
      if (e.run && fuel <= AF.unusable) { e.run = false; e.out = 'it has no fuel'; say(sim, p, E.say[0].toUpperCase() + E.say.slice(1) + ' flames out: no fuel left.'); }
      if (e.run && e.starve) { e.run = false; e.out = 'starved'; say(sim, p, E.say[0].toUpperCase() + E.say.slice(1) + ' flames out.'); }
      if (e.run && e.seizeAt != null && sim.time >= e.seizeAt) { e.run = false; e.out = 'seized for want of oil'; say(sim, p, E.say[0].toUpperCase() + E.say.slice(1) + ' seizes: its oil is gone.'); }
      /* the fire handle: he pulls it when the light comes on, after his own time to see it (EST 3 s), which shuts the
         engine down and fires the bottle; a fire fed from its own lines goes out */
      if (e.fire && !e.shut && sim.time - e.fireAt > 3 && !af.pilot.out) {
        e.shut = true; e.run = false; e.out = e.out || 'shut down on fire'; e.bottleAt = sim.time;
        say(sim, p, 'Fire light, ' + E.say + ': he pulls the handle and shuts it down.');
      }
      if (e.fire && e.shut && sim.time - e.bottleAt > AF.bottle) { e.fire = false; say(sim, p, 'The fire in ' + E.say + ' is out.'); }
      const share = e.run ? (1 - e.fan * .9) * (1 - e.core) * (1 - e.hot * .7) : 0;
      thrust += E.share * Math.max(0, share);
      /* fuel burnt: TSFC times the thrust it is making */
      if (e.run && p.fm && !p.fm.gnd) {
        const W = FL.WING[p.model] || FL.WING.hog, kg = E.tsfc * W.thrust * E.share * (p.fm.thr ?? .8) * Math.max(0, share) * dt;
        drawFuel(af, kg); af.used += kg;
      }
    }
    af.thrust = thrust;
  }
  function drawFuel(af     , kg        ) {
    const keys = Object.keys(af.cells), have = fuelOf(af);
    if (have <= 0) return;
    for (const k of keys) af.cells[k].kg = Math.max(0, af.cells[k].kg - kg * af.cells[k].kg / have);
  }
  /* the hydraulics: a holed system's pump pushes its flow out through the hole, and the pressure it can hold is what that
     flow makes across it (Torricelli turned about: P = rho/2 (Q / (Cd A))^2, never more than the system's own). A 7.62 mm
     hole at 207 bar would pass 6 L/s against a pump's 0.75, so the pump holds about 3 bar there and the system is gone at
     once; only a hole under about 3 mm leaves it most of its pressure. Fluid goes at the leak's own rate (the pump's flow
     when it cannot hold the pressure); with too little left the pump draws air and there is none. An actuator answers
     fully down to half its pressure (EST: a CAS pass asks little of it), less below. With no pump turning, nothing. */
  const HYD_RHO = 850;
  function hydStep(sim     , p     , dt        ) {
    const af = p.af, T = TYPES[p.model];
    for (const s of T.hyd.sys) {
      const H = af.hyd[s];
      const pumps = T.hyd.pump[s] || [];
      const turning = pumps.some((k) => k === 'EPU' ? !(af.epuAt != null && sim.time - af.epuAt > 600) : af.eng[k] && (af.eng[k].run || (p.speed || 0) > 120 && af.eng[k].core < AF.seize));
      if (pumps.includes('EPU') && !pumps.some((k) => k !== 'EPU' && af.eng[k] && af.eng[k].run) && af.epuAt == null) af.epuAt = sim.time;
      const Pmax = T.hyd.bar * 1e5, Qp = T.hyd.flow / 1000;                       // Pa, m3/s
      let P = turning && H.fluid > T.hyd.fluid * .2 ? Pmax : 0;
      if (H.area > 0) {
        const CA = AF.Cd * H.area;
        if (P > 0) P = Math.min(Pmax, HYD_RHO / 2 * (Qp / CA) * (Qp / CA));
        const leak = P > 0 ? Math.min(Qp, CA * Math.sqrt(2 * P / HYD_RHO)) : CA * Math.sqrt(2 * 2e5 / HYD_RHO) * .1;   // m3/s (no pump: what the reservoir's head lets go, EST)
        H.fluid = Math.max(0, H.fluid - leak * 1000 * dt);
      }
      H.pk = P / Pmax;
      const was = H.press;
      H.press = H.pk > .02;
      if (was && !H.press) say(sim, p, 'Hydraulic system ' + s + ' has lost its pressure' + (H.fluid <= T.hyd.fluid * .2 ? ': its fluid is gone.' : H.area > 0 ? ': it pumps out through the hole.' : '.'));
    }
  }
  /* the wing: what is left of each side's root, against the load he pulls; and the lift it gives. The root carries n
     times the weight the wing holds up; the type's ultimate load factor nUlt is for its design weight (taken as flight.ts's
     mass, EST), so the load the root takes is n m_now against nUlt m_design times what is left of it. */
  function wingStep(sim     , p     , af     , T      , L       )                                                             {
    const strength       = [1, 1], lift       = [1, 1];
    const mk = Math.max(.3, p.massK ?? 1);                                   // m_now / m_design
    let failed = 0;
    for (const side of [-1, 1]) {
      const i = side < 0 ? 0 : 1;
      const spars = L.spars[side], root = L.root[side];
      let sp = 0;
      for (const q of spars) { const st = af.parts[q.i ]; sp += (1 - st.dmg) * hotK(st.T); }
      sp = spars.length ? sp / spars.length : 1;
      let sk = 1;
      if (root) {
        const st = af.parts[root.i ], chord = root.x[1] - root.x[0];
        sk = clamp(1 - Math.sqrt(st.area / .785) / chord, 0, 1) * hotK(st.T);
      }
      strength[i] = T.sparShare * sp + (1 - T.sparShare) * sk;
      /* the lift: each panel's share, less what its holes spoil; a panel gone gives none */
      let Lw = 0;
      for (const q of L.wings[side]) {
        const st = af.parts[q.i ], A = (q.x[1] - q.x[0]) * (q.y[1] - q.y[0]);
        Lw += (q.lift || 0) * (st.gone ? 0 : clamp(1 - AF.spoil * st.area / A, 0, 1));
      }
      lift[i] = Lw;
      if (af.wingGone && af.wingGone[i]) { lift[i] = 0; strength[i] = 0; }
      if (!(af.wingGone && af.wingGone[i]) && Math.abs(p.fm.n || 1) * mk > T.nUlt * strength[i]) failed = side;
    }
    return { strength, lift, failed, mk };
  }
  /* Each type's lists the steps read, made once: its spars and root panel by side, its runs and surfaces by axis. */
                                                                                                                                                                                                                                          
  const LISTS                        = {};
  for (const k in TYPES) {
    const ps = TYPES[k].parts, by = (f                      ) => ps.filter(f);
    const L        = { spars: {}, root: {}, wings: {}, runs: {}, surf: {}, rollBySide: {}, stores: by((q) => q.kind === 'store') };
    for (const s of [-1, 1]) {
      L.spars[s] = by((q) => q.kind === 'spar' && q.side === s);
      L.root[s] = ps.find((q) => q.kind === 'wing' && q.side === s && !!q.lift && q.lift >= .5);
      L.wings[s] = by((q) => q.kind === 'wing' && q.side === s);
      L.rollBySide[s] = by((q) => q.kind === 'ctl' && q.axis === 'roll' && q.side === s);
    }
    for (const a of ['pitch', 'roll', 'yaw']) { L.runs[a] = by((q) => q.kind === 'ctl' && (q.axis === a || q.axis === 'all')); L.surf[a] = by((q) => q.kind === 'surface' && q.axis === a); }
    LISTS[k] = L;
  }
  /* control: each axis by its runs (any intact one does) and its surfaces (each its share), with hydraulic power (each
     system's pressure, the best of them) or the type's backup without it */
  function controls(af     , T      , L       )                         {
    let power = 0;
    for (const s of T.hyd.sys) power = Math.max(power, clamp((af.hyd[s].pk ?? (af.hyd[s].press ? 1 : 0)) / .5, 0, 1));
    const out                         = {};
    for (const axis of ['pitch', 'roll', 'yaw']) {
      const runs = new Map                 ();
      for (const q of L.runs[axis]) runs.set(q.run , (runs.get(q.run ) ?? true) && !af.parts[q.i ].cut);
      let anyRun = false;
      for (const v of runs.values()) if (v) anyRun = true;
      const surf = L.surf[axis];
      let share = 0;
      for (const q of surf) { const st = af.parts[q.i ], A = (q.x[1] - q.x[0]) * (q.y[1] - q.y[0]) || 1; share += (st.gone ? 0 : clamp(1 - 2 * st.area / A, 0, 1)) / surf.length; }
      /* (a roll run feeds its own wing's aileron: with one cut, half the roll) */
      if (axis === 'roll' && !T.fbw) {
        const whole = (s        ) => L.rollBySide[s].every((q) => !af.parts[q.i ].cut);
        share *= (Number(whole(-1)) + Number(whole(1))) / 2;
      }
      out[axis] = (anyRun ? 1 : 0) * share * Math.max(power, T.backup[axis] || 0);
    }
    return out;
  }

  /* (P2) The stores on their racks as the pass has them: p.stores is what is left to drop (passes.ts), so a bomb let go is
     off its rack here as well, and nothing (a fragment, a blast, a fuze's beam) finds it under the wing any more. The
     outer racks go first, a pair at a time. A type that carries more bombs than it has racks drawn keeps all its racks
     until fewer bombs are left than racks. */
  function storesTo(p     ) {
    const af = p.af, L = LISTS[p.model];
    if (!af || !L) return;
    const left = Math.max(0, p.stores ?? L.stores.length);
    let live = 0;
    for (const q of L.stores) if (!af.parts[q.i ].gone) live++;
    for (let i = L.stores.length - 1; i >= 0 && live > left; i--) {
      const st = af.parts[L.stores[i].i ];
      if (st.gone) continue;
      st.gone = true; st.released = true; st.burning = false; live--;
    }
  }
  /* One step of one jet's body: what burns, leaks, drains and fails; what the flying is left with; whether he goes home,
     whether it is lost. */
  function bodyStep(sim     , p     , dt        ) {
    const af = p.af, T = TYPES[p.model], W = FL.WING[p.model] || FL.WING.hog, L = LISTS[p.model];
    af.dt = dt;
    storesTo(p);
    const Pl = af.pilot;
    /* (On the scope) home: the time he is down and stopped on the ground after being sent home, which ends the emergency
       he declared (radar.ts emergencyOf reads it, for the transponder and the tower's strips; nothing else does). Marked
       before the untouched jet's early way out below, so that it is marked however he came to be sent home. */
    if (af.home && af.homeDown == null && p.fm.gnd && Math.abs(p.speed || 0) < 1) af.homeDown = sim.time;
    /* a jet on its wheels that nothing has touched (an airfield's, on its stand or taxiing) has nothing in its body to
       step: its record is a whole jet's, which changes nothing in flight.ts */
    if (p.fm.gnd && !af.hits && !af.fires.length && !af.lost && !Pl.wounds.length && !af.everHit) {
      const f = af.fly; f.thrust = 1; f.dCD0 = 0; f.lift = 1; f.roll = 0; f.rollAuth = 1; f.pitchAuth = 1; f.nCap = 99; f.hands = true;
      return;
    }
    /* his blood and his shock, as the battle's men's (wounds.js step), and whether he is awake (injuries.js) */
    if (!Pl.dead && !Pl.gone && Pl.wounds.length) { const v = Pl.vitals; v.blood = Math.max(0, v.blood - v.bleed * dt); v.shock = Math.max(0, v.shock - dt * .007); awake(sim, Pl, null); }
    const u = aboardUnit(sim, p);
    if (u) awake(sim, Pl, u);
    if (af.fires.length || L.stores.some((q) => af.parts[q.i ].burning)) fireStep(sim, p, dt);
    else af.burning = false;
    cellStep(sim, p, dt);
    engineStep(sim, p, dt);
    hydStep(sim, p, dt);
    const wing = wingStep(sim, p, af, T, L);
    if (wing.failed && !p.fm.gnd) {
      const i = wing.failed < 0 ? 0 : 1;
      af.wingGone = af.wingGone || [false, false];
      if (!af.wingGone[i]) { af.wingGone[i] = true; say(sim, p, 'The ' + (i ? 'starboard' : 'port') + ' wing folds at its root under ' + (p.fm.n || 1).toFixed(1) + ' g (' + Math.round(wing.strength[i] * 100) + '% of it was left).'); lose(sim, p, 'a wing has failed'); }
    }
    const ax = controls(af, T, L);
    /* mass: what it has burnt and leaked since the last step (whatever else sets its mass, an airfield's fuelling, is kept) */
    const gone = af.fuel0 - fuelOf(af);
    p.massK = Math.max(.4, (p.massK ?? 1) - (gone - (af.gone || 0)) / W.mass);
    af.gone = gone;
    /* the record flight.ts flies by */
    /* holes: a round's hole drags as a flat plate of its area (P1); skin a blast has torn is a ragged opening into the bay
       under it, the flow mostly skimming over it, its petals bent in or out (tornCd on its area), and never more than the
       part made a bluff body across its whole front (Cd 1 on its cross-section: a canopy gone is an open cockpit) */
    let holes = 0;
    for (let i = 0; i < af.parts.length; i++) {
      const st = af.parts[i], torn = st.torn || 0;
      holes += st.area - torn;
      if (torn > 0) { const q = T.parts[i]; holes += Math.min(AF.tornCd * torn, (q.y[1] - q.y[0]) * (q.z[1] - q.z[0])) / 1.2; }
    }
    const meanLift = (wing.lift[0] + wing.lift[1]) / 2, asym = wing.lift[1] - wing.lift[0];
    const strength = Math.min(wing.strength[0], wing.strength[1]);
    const hands = !Pl.out && !Pl.dead && !Pl.gone && !af.lost;
    const fly = af.fly;
    fly.thrust = af.thrust;
    fly.dCD0 = holes * 1.2 / W.S + T.engines.reduce((s, E) => s + (af.eng[E.key].run ? 0 : .004 * E.share), 0);
    fly.lift = clamp(meanLift, 0, 1);
    /* the roll an unequal pair of wings makes, in the airframe's own roll rate: full aileron answers `aileron` of one
       wing's lift; a wing short by that much needs all of it (rad/s, positive to starboard: the starboard wing short
       drops it) */
    fly.roll = -asym / Math.max(.02, T.aileron) * W.roll;
    fly.rollAuth = ax.roll; fly.pitchAuth = ax.pitch;
    /* the g he dares pull: what he knows of the wing (the thumps he felt, the lights): six tenths of what is left (EST),
       less as the jet is heavier than its design weight */
    fly.nCap = strength < .97 ? Math.max(1.5, .6 * T.nUlt * strength / wing.mk) : 99;
    fly.hands = hands;
    /* ---- home, or lost ---- */
    if (!af.lost && !p.fm.gnd) {
      const why = lostWhy(sim, p, af, T, ax, wing);
      if (why) lose(sim, p, why);
      else if (!af.home) {
        const hurt = homeWhy(af, T, ax, strength);
        if (hurt) { af.home = hurt; AF.stats.home++; say(sim, p, 'Hit: ' + hurt + '. He breaks off for home.'); }
      }
    }
  }
  /* what makes it unflyable */
  function lostWhy(sim     , p     , af     , T      , ax                        , wing     )                {
    const Pl = af.pilot;
    if (Pl.dead) return 'its pilot is dead';
    if (Pl.out) return 'its pilot is out';
    if (ax.pitch < .05) return 'it has no pitch control';
    if (Math.abs(af.fly.roll) > (FL.WING[p.model] || FL.WING.hog).roll * Math.max(.02, ax.roll) && Math.abs(p.roll || 0) > 1.6) return 'it rolls and he cannot hold it';
    if (af.thrust <= .001) return 'it has no thrust left';
    const fireS = Math.max(0, ...Object.keys(af.cells).map((k) => af.cells[k].burning ? sim.time - af.cells[k].fireAt : 0));
    if (fireS > AF.fireLimit) return 'a fire he cannot put out';
    if (wing.lift[0] <= .05 || wing.lift[1] <= .05) return 'a wing is gone';
    return null;
  }
  /* what sends him home: anything his lights and his hands tell him of, beyond holes in the skin */
  function homeWhy(af     , T      , ax                        , strength        )                {
    if (af.pilot.hurt > .05) return 'he is wounded';
    for (const E of T.engines) { const e = af.eng[E.key]; if (!e.run || e.fire || e.fan + e.core + e.hot > .08) return E.say.slice(4) + (e.run ? ' is damaged' : ' is out'); }
    if (af.leak > .02) return 'fuel is leaking';
    if (T.hyd.sys.some((s) => af.hyd[s].area > 0)) return 'a hydraulic system is holed';
    if (ax.pitch < .99 || ax.roll < .99) return 'his controls are hit';
    if (strength < .95) return 'the wing is hit';
    if (af.burning) return 'it is on fire';
    if (af.gunOut) return 'the gun is out';
    return null;
  }
  /* It cannot be flown: its pilot goes by his seat if he can (ejection.ts); it flies on, by itself. */
  function lose(sim     , p     , why        ) {
    const af = p.af;
    if (af.lost) return;
    af.lost = { why, t: sim.time, x: p.x, y: p.y, z: p.z, v: p.speed };
    af.fly.hands = false;
    AF.stats.lost++;
    say(sim, p, 'Lost: ' + why + '.');
    if (p.base && p.base.phase) p.base.phase = 'lost';
    const mission = sim.missionById && p.mission != null ? sim.missionById(p.mission) : null;
    if (mission && sim.airCall && !af.pilot.out && !af.pilot.dead) sim.airCall(mission, 'MAYDAY, MAYDAY, ' + (why === 'it has no thrust left' ? 'ENGINES OUT' : 'HIT') + ', EJECTING.', 'flash');
    if (!af.pilot.out && !af.pilot.dead && sim.ejectNow) { af.triedEject = sim.time; if (sim.ejectNow(p, 'Lost: ' + why)) AF.stats.ejected++; }
    /* its pass is over: nobody will fly its run now, wherever the jet goes (a jet whose dead pilot's trim holds it up can
       fly on for an hour), and the side's next pass is its fire support's to give (fire-support.js gives none while this
       one is open) */
    closeMission(sim, p);
  }
  function closeMission(sim     , p     ) {
    const mission = sim.missionById && p.mission != null ? sim.missionById(p.mission) : null;
    if (mission && mission.state !== 'COMPLETE') { mission.state = 'COMPLETE'; mission.nextAt = Infinity; }
  }

  /* ---- the lost jet, flown by nobody, and its end ------------------------------------------------------------------- */

  /* A lost jet flies on by its forces alone: flight.ts reads af.fly.hands and leaves its controls where they were. */
  function adrift(sim     , p     , dt        ) {
    const F = p.fm, V = Math.hypot(F.vx, F.vy, F.vz) || 1;
    FL.wingStep(sim, p, { dir: [F.vx / V, F.vy / V, F.vz / V], V }, dt);
  }
  /* Has it met the ground, or something standing on it? */
  function meets(sim     , p     )          {
    if (p.fm && p.fm.gnd) return false;
    const K = FL.GEAR[p.model] || FL.GEAR.hog, g = FL.ground(sim, p.x, p.y);
    const inMap = p.x >= 0 && p.y >= 0 && p.x <= sim.map.w && p.y <= sim.map.h;
    const top = inMap && sim.rotorTopNear ? sim.rotorTopNear(p.x, p.y, 4) : 0;
    return p.z - K.h * .5 <= g + top;
  }
  /* The crash: its kinetic energy and its fuel. The fuel that does not burn in the fireball (EST three tenths of it does,
     at once) lies burning on the ground; a share of its energy goes into the air as a blast; the dust it throws. Out over
     ground the battle does not have (beyond the map), it is a wreck on the record only. */
  function crash(sim     , p     ) {
    const af = p.af, W = FL.WING[p.model] || FL.WING.hog, m = W.mass * (p.massK ?? 1), v = Math.hypot(p.fm.vx, p.fm.vy, p.fm.vz);
    const fuel = fuelOf(af), KE = .5 * m * v * v, g = FL.ground(sim, p.x, p.y);
    const ball = .3 * fuel, D = 5.8 * Math.cbrt(Math.max(1, ball)), tb = .45 * Math.cbrt(Math.max(1, ball));
    const tnt = AF.crashShare * KE / AF.tntJ, k = clamp(Math.pow(Math.max(.01, tnt) / .8, 1 / 2.2), .15, 6);
    const edge = Math.max(-p.x, p.x - sim.map.w, -p.y, p.y - sim.map.h, 0);
    af.crashed = { t: sim.time, x: p.x, y: p.y, v, sink: -p.fm.vz, fuel, KE, D, tb, tnt, k, inBattle: edge <= 40 };
    AF.stats.crashed++;
    say(sim, p, 'It meets the ground at ' + Math.round(v) + ' m/s with ' + Math.round(fuel) + ' kg of fuel in it' + (edge > 40 ? ', ' + Math.round(edge) + ' m beyond the battle\'s ground.' : ': a fireball ' + D.toFixed(0) + ' m across for ' + tb.toFixed(1) + ' s.'));
    /* a pilot still in his seat goes in with it: out cold or dead when it was lost (no seat was pulled for him), or his
       seat not yet fired (ejection.ts marks that one 'lost' on its next step). A lost jet meets the ground far faster
       than a man in a seat lives through (the slowest a lost jet flies is its stall, 75 m/s or more), so this is not
       graded by the speed. */
    const Pl = af.pilot, E = p.eject, left = !!(E && E.men.some((q     ) => q.state !== 'waiting' && q.state !== 'firing' && q.state !== 'lost'));
    if (Pl && !p.empty && !Pl.gone && !left) {
      if (!E) say(sim, p, (Pl.dead ? 'Its dead pilot' : 'Its pilot, out in his seat,') + ' goes in with it.');
      Pl.dead = true; Pl.gone = true;
    }
    if (edge <= 40) {
      const x = clamp(p.x, .5, sim.map.w - .5), y = clamp(p.y, .5, sim.map.h - .5);
      sim.effects.push({ x, y, z: g + D / 3, type: 'fireball', life: tb, max: tb, scale: D / 2, r: D / 2 });
      if (sim.blast) sim.blast({ x, y, z: g + .5, blastScale: k, fragments: 2, owner: null, team: p.team, crash: p.id, round: 'the crash of ' + (p.callsign || p.id) });
      /* the fireball: men inside it are burnt (EST: a few seconds' engulfing is a severe burn of what is bare) */
      for (const u of sim.units || []) {
        if (!u.alive || u.dead || u.vehicle) continue;
        const d = Math.hypot(u.x - x, u.y - y);
        if (d < D / 2 && sim.addWound) { const s = 1.4 * (1 - d / (D / 2)) + .2; sim.addWound(u, 'chest', s * .6, 'burn', 0, null); sim.addWound(u, 'arms', s * .4, 'burn', 0, null); }
      }
      if (sim.startFire) {
        const f = sim.startFire(x, y, null, 'the fuel of ' + (p.callsign || 'a jet'));
        if (f) { f.fuel = Math.max(60, (fuel - ball) / 1.5); f.intensity = .7; f.smokeKind = 'fuelFire'; f.r = Math.max(3, Math.sqrt(Math.max(1, fuel - ball) / 40)); af.wreckFire = f.id; }
      }
      if (sim.smokeAdd) sim.smokeAdd('blastDust', x, y, { scale: Math.PI * D * D / 4, radius: D / 2, team: null });
    }
    offSky(sim, p);
    p.wreck = true;
  }
  /* Gone from the battle's sky, by the ground or by flying out of it: its mission is over (fire-support.js gives a side
     its next pass only when the last is complete), it leaves sim.aircraft for sim.airWrecks (ejection.ts steps both, for
     a man still on his way down from it). */
  function offSky(sim     , p     ) {
    closeMission(sim, p);
    sim.aircraft = (sim.aircraft || []).filter((q     ) => q !== p);
    (sim.airWrecks || (sim.airWrecks = [])).push(p);
    p.gone = true;
  }

  /* ---- the system ---------------------------------------------------------------------------------------------------- */

  function step(sim     , dt        ) {
    const L = sim.aircraft || [];
    for (const p of L.slice()) {
      if (!p.fm || !TYPES[p.model] || p.gone) continue;
      const af = ensure(sim, p);
      if (!af || af.crashed) continue;
      /* an airfield's jet away on its sortie is off the battle's sky */
      if (p.base && p.base.phase === 'away') { af.prev = { x: p.x, y: p.y, z: p.z }; continue; }
      bodyStep(sim, p, dt);
      if (af.lost) {
        /* a pilot out cold when it was lost who comes round in it (injuries.js's time out) goes then, if he still can */
        const Pl = af.pilot;
        if (!p.eject && !p.empty && !Pl.out && !Pl.dead && !Pl.gone && sim.ejectNow && !p.fm.gnd && sim.time - (af.triedEject ?? -1e9) > 1) {
          af.triedEject = sim.time;
          if (sim.ejectNow(p, 'Lost: ' + af.lost.why + '; he comes round')) { AF.stats.ejected++; say(sim, p, 'He comes round and goes.'); }
        }
        if (!p.fm.gnd) adrift(sim, p, dt);
        if (meets(sim, p)) { crash(sim, p); continue; }
        /* a lost jet that flies on with nobody at its controls (a pilot killed, its trim holding it up) is out of the
           battle's sky once it is this far off (EST 20 km): kept on the record, gone from the sky */
        if (Math.hypot(p.x - sim.map.w / 2, p.y - sim.map.h / 2) > 20000) {
          af.crashed = { t: sim.time, x: p.x, y: p.y, v: p.speed, sink: -p.fm.vz, fuel: fuelOf(af), KE: 0, D: 0, tb: 0, tnt: 0, k: 0, inBattle: false, away: true };
          say(sim, p, 'It flies on out of the battle with nobody at its controls.');
          offSky(sim, p);
          continue;
        }
      } else if (p.run && !p.fm.gnd && meets(sim, p)) {
        /* flown into the ground (a jet that could not hold its height) */
        lose(sim, p, 'it flies into the ground'); crash(sim, p); continue;
      }
      af.prev = { x: p.x, y: p.y, z: p.z };
    }
    /* men on the ground at a jet: rotors.ts's own routine, which has the jets in its list (when it has no helicopters to
       step, it is asked from here) */
    const RT = Sim.rotorModel;
    if (sim.rotorGroundFire && !(RT && RT.on === true && sim.rotors && sim.rotors.length)) sim.rotorGroundFire(dt);
  }

  /* How a man on the ground sees a jet to shoot at it (rotors.ts rotorGroundFire): its middle, its velocity, how high it
     is over the ground under it. None for one on its wheels, lost and falling past help, or away. */
  function sight(sim     , p     )      {
    if (!on() || !p || !p.fm || p.gone || p.fm.gnd || !TYPES[p.model]) return null;
    if (p.base && p.base.phase === 'away') return null;
    const F = p.fm, h = p.z - FL.ground(sim, p.x, p.y);
    return { c: p, id: p.id, team: p.team, jet: true, mid: { x: p.x, y: p.y, z: p.z }, v: [F.vx, F.vy, F.vz], speed: Math.hypot(F.vx, F.vy, F.vz), h, slow: false };
  }

  if (root.CinderEngine) root.CinderEngine.system({
    name: 'airframe.body',
    /* (it moves a lost jet and takes a wreck out of the sky; wounds the airfield's man aboard and men in a crash's
       fireball; lights the wreck's fire, puts its dust and its blast in the air; and asks the men on the ground to fire at
       the jets when no helicopter is stepping, which makes rounds) */
    reads: ['aircraft', 'air', 'ground'], writes: ['aircraft', 'aircraft.airframe', 'units.wounds', 'fires', 'smoke', 'effects', 'projectiles'],
    phase: 'end', after: ['rotors.fly', 'air.rounds', 'airbase.fly', 'airbase.tower', 'airbase.scope', 'range.conduct'], before: ['towbar', 'rotors.hands', 'manpads.act', 'rc.guns', 'rc.fire', 'rc.hull'],
    when: (sim     ) => on() && !!sim.aircraft && sim.aircraft.length > 0,
    run(sim     , dt        ) { step(sim, dt); },
  });

  P.airframeOf = function (p     ) { return on() && p ? ensure(this, p) : null; };
  root.CinderAirframe = { TYPES, LISTS, REACH, model: AF, ensure, bodyStep, strike, ray, along, burstIn, burstOn, sight, posAt, toLocal, axesOf, slab, costOf, calK, caliber, chargeOf, tearOf, tearR, faceArea, storesTo, offSurface, flammable, hotK,
    /* (Brought down 7.363) what lights fuel, the day's heat, the battle's ground above the sea, a count of rare things: shared
       with wings-struck.ts, which takes the same laws to an aircraft of Wings */
    incendiary, dayC, siteElev, poisson, controls, hydStep, lose, crash, offSky, fuelOf, on, stats: AF.stats };
  if (typeof module !== 'undefined') module.exports = root.CinderAirframe;
})(typeof globalThis !== 'undefined' ? globalThis : this);

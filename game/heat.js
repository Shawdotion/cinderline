/* GENERATED from src/heat.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* heat.ts (Heat 7.4.2): what a heat-seeking missile sees, how it flies, and the flares an aircraft throws out to fool it.

   A game's model, kept general on purpose: no real launcher's figures, two made-up kinds that differ in how wide their
   seeker sees, how fast it turns, how faint a thing it can hold and how hard the missile can pull. What is modelled is
   the mechanism every such weapon shares, and the rest comes out of it.

   - THE HOT THINGS. Each engine's exhaust is a point of light at the back of its engine: brightest seen from behind, a
     third as bright from the side, a twentieth from the front (the engine's own housing is in the way), brighter when the
     engines work hard (lifting, climbing, hovering with a load) and dimmer idling on the ground or coming down; a lost
     engine cools. A flare is thirty engines' worth, thrown out of the aircraft and falling away behind it, four seconds
     alight. A fire on the ground (the airliners burning on the apron, a bowser) is a hundred or more. A burning aircraft is
     a fire of its own.
   - THE SEEKER. A narrow cone. It adds up everything inside it that it has a clear line to, each thing by its light over
     the square of its distance and the air's toll by the weather, and turns toward the middle of that light, no faster
     than its head can turn. With an aircraft alone in the cone the middle is the aircraft. With a flare in it as well the
     middle is nearly the flare: the seeker follows it down, and the aircraft goes out of the cone. A fire behind the
     aircraft does the same. Below the faintest light it can hold, it has nothing.
   - THE MISSILE. A round like any other (ballistics.js): its motor burns for a few seconds and its fins grip as the square
     of its speed, so just out of the tube it cannot hold itself up and a man who fires it flat puts it in the ground. It
     steers on how fast the line to the middle of the light turns (proportional navigation, the textbook rule), and it
     strikes what its path meets: a part of an aircraft (rotors.ts's own parts and blades), a tree, a wall, the ground.
     Its warhead is rotors.ts's own blast. Inside its first 250 m it is not armed; after fifteen seconds it bursts where
     it is. A burst high in the air does what it does to aircraft and nothing to the ground under it (ground blasts light
     fuel, strip trees and frighten men by their distance on the map alone, at any height).
   - THE CREWS. Every aircraft carries flares. Its crew throws them in pairs while it is low and committed (the last of an
     approach, the lift and the first of the way out, a gunship's run), keeping a fifth for a warning, and never on the
     ground, where they would fall among their own men. A crew that sees a launch (the flash and the smoke of it, inside
     what each seat can see, sooner the better the crew) or a gunship's warner that sees a burning motor throws a salvo
     and breaks toward the missile, which turns the hot back of the engines away from it. On its approach close to its
     spot, or on the ground, it cannot break.

   Nothing decides a hit. Range, aspect, flares, a fire behind, a building in the way, the gunner's lead: all of it is in
   the flight. The gunner's own act (who carries the launcher, when he powers it up, what he waits for) is manpads.ts.

   (Hot metal 7.37.8) THE JETS. A jet carries flares and its pilot is briefed to expect missiles over any battle, so the
   battle's heat is made when a jet first flies in it.
   - A JET'S LIGHT. Each engine's nozzle is a source, its plume a second one that shows all round. The nozzle's light is
     the hot cavity's: its emissivity times sigma T^4 times the share of a black body's light that falls in the seeker's
     band, 3 to 5 microns (Planck's band fraction F(lambda T)), over its exit area, worked against the same for one Mi-8
     engine so that the battle's unit holds. T follows the throttle the pilot is flying (flight.ts), from idle to military
     power, and a flamed-out or shut-down engine (airframe.ts) cools. Each type shows its nozzles its own way: the A-10's
     fans sit over the rear fuselage between its fins and above its tailplane, which hide them from below and from most
     of the side (that is why they were put there); the Su-25's hot turbojets sit in nacelles open from below and the side;
     the fighters show theirs from behind and the side. A burning jet is a fire.
   - THEIR FLARES. Each type's dispensers where they are on it (the A-10's wingtip and gear pods, the Su-25's tail cone
     and the tops of its nacelles, the fighters' aft fuselage, the Su-27's tail boom), each kind of cartridge with its own
     light, burn and drag: thrown out at the jet's own speed and slowed by the air, a pellet of a few hundred grams falls
     behind a jet at 180 m/s within a second.
   - THE DOCTRINE. Pairs through the pull-off from the target, the jet's hot tail to the ground over the threat, keeping a
     reserve. A missile warner where the type has one sees a burning motor; otherwise the pilot sees the launch where his
     eyes are (pilot-look.ts: a man staring through his head-up display on the run in does not see the launch behind him),
     or a wingman calls it. Warned: a salvo, and the hardest turn the jet will give, toward the missile across its line,
     flown by flight.ts through his hands (passes.ts).
   - THE FUZE AND THE WARHEAD. Each kind has an active optical fuze, a thin cone of light tilted forward of square to the
     body that fires when something crosses it inside its range, and contact. The warhead's casing breaks into fragments
     thrown at Gurney's speed in a belt about the body's square, swept forward by the missile's own speed; the fuze's
     delay is set so that the belt falls on what the beam saw at the closing speed it was designed for. The fragments are
     counted, each with its own share of the belt, flown into the jet's parts and struck through airframe.ts; near the
     burst its blast tears the skin by the scaled distance. A helicopter is still struck by rotors.ts's burst.

   (Up at the transports) THE TRANSPORTS. A drop's transport (paratroopers.ts: the Stork, a body of Wings) is in the
   seeker's sky as a jet is. Its light is each running turboprop's tailpipe at the temperature of the gas its own cycle
   lets out of the turbine (wings-lift.ts), and the plume behind it; an engine shut down and feathered, or dry, gives
   none and cools. Its outline for the fuze is its own shapes (wings-struck.ts frameOf: its wings, tail, fuselage and
   nacelles), and a contact is its path through them. Its burst is the same warhead's: the charge's blast on its parts
   and the belt's fragments flown through its shapes and its men (wings-struck.ts burstNear with this file's belt). Its
   crew have no flares and no warning here: a transport's dispensers and its crew's drill are left out.

   Sim.heatModel.on is the switch (Sim.heatModel.transports the transports' part of it, Up at the transports); nothing
   runs in a battle without sim.heat (made by a mode that wants it, a gunner, or a jet in the battle's sky). */
(function (root     ) {
  'use strict';
  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation, P = Sim.prototype, DM = root.CinderDMath, RZ = root.CinderRotors;
  /* (flight.ts, airframe.ts, pilot-look.ts and aircrew.ts load after this file: asked for when they are wanted) */
  const FL = () => root.CinderFlight, AFm = () => root.CinderAirframe, PLk = () => root.CinderPilotLook, ACr = () => root.CinderAircrew;
  /* (Up at the transports: wings-struck.ts, the transports' bodies of Wings, and wings.ts load after this file too) */
  const WSt = () => root.CinderWingsStruck, WG = () => root.CinderWings;
  const DEG = Math.PI / 180;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const HM = Sim.heatModel || (Sim.heatModel = {});
  if (HM.on === undefined) HM.on = true;
  /* (Up at the transports) the drop's transports in the seekers' sky, their fuzes and their bursts; off, they are not */
  if (HM.transports === undefined) HM.transports = true;

                                                  
  /* A launcher's kind: its seeker (half the cone's width, rad; how fast its head turns, rad/s; how far off the missile's
     nose it can look, rad; the faintest light it holds, an engine's worth over a square metre), its motor (the push of
     the boost, m/s², for how long; of the sustainer, until when), the air's drag on it (1/m), its fins (the pull at a
     speed, m/s² at m/s, and the most), the navigation constant, the fuze's arming distance (m), its life (s), its
     warhead (blast scale), its mass (kg), how fast it leaves the tube (m/s) and when its motor lights (s); and the
     launcher's own: seconds from power to ready, seconds of power, and what its manual says it reaches.
     (Hot metal 7.37.8) The manual's reach against an aircraft going away shrinks as the missile must catch it: `chase` is
     the missile's mean speed over its flight (m/s, EST), so a jet going away at 180 m/s leaves an old missile 60% of its
     reach. The fuze: its range (m), its beam's angle off the nose (rad: EST 75 degrees, a little forward of square, near
     where the belt goes, so the delay that matches them is a fraction of a millisecond), and the miss and closing speed
     its delay was set for (m, m/s). The warhead: its charge of Composition B and its casing (kg), the fragments the casing breaks into, and
     the half-width of their belt either side of the body's square (rad). The charges are set from the kinds' blast scales,
     which came first (the battle's 0.8 k^2.2 kg of TNT, at 1.33 TNT a kilogram of Composition B): 0.60 and 1.07 kg, heavier
     than a real shoulder-fired missile's 0.4 kg (EST: the kinds are made up; each army's real ones are The umbrella's). */
                  
                                                                              
                                                                                                                
                                                                                                                     
                                                                      
                                                                                    
                                                                             
   
  const KINDS                       = {
    /* the old kind: a wide, slow seeker that wants the hot back of an engine; a missile that pulls little */
    old: {
      label: 'an old launcher', view: .035, gimbal: .21, limit: .66, sense: 3.2e-7,
      boost: [230, 1.8], sustain: [30, 6], drag: 1.6e-4, fins: [80, 430, 100], N: 4,
      arm: 250, life: 15, blast: 1, mass: 9.8, out: 28, lit: .3, ready: 4, battery: 40,
      manual: { range: [500, 3200], tail: true, chase: 450 },
      /* a short fuze (EST 3 m) and 300 fragments of 3 g */
      fuze: { range: 3, beam: 75 * DEG, design: [3, 450] },
      warhead: { charge: .60, casing: .90, frags: 300, belt: 10 * DEG },
    },
    /* the newer kind: a narrower, quicker, keener seeker that holds an aircraft from the side; a faster missile that pulls
       harder and carries more */
    new: {
      label: 'a newer launcher', view: .018, gimbal: .38, limit: .7, sense: 1e-7,
      boost: [300, 1.9], sustain: [40, 5], drag: 1.4e-4, fins: [130, 600, 160], N: 4,
      arm: 250, life: 15, blast: 1.3, mass: 10.6, out: 30, lit: .3, ready: 3.5, battery: 45,
      manual: { range: [500, 4500], tail: false, chase: 550 },
      /* a longer fuze (EST 5 m) and 520 pre-formed fragments of 2.5 g */
      fuze: { range: 5, beam: 75 * DEG, design: [4, 550] },
      warhead: { charge: 1.07, casing: 1.30, frags: 520, belt: 10 * DEG },
    },
  };
  /* Each type's flares: how many, and where they come out (its own frame: x forward, y to starboard, z up).
     (Hot metal 7.37.8) A jet's, in flight.ts's frame (x forward from the datum, y to starboard, z up), with its cartridge
     (FLARES) and how many go at a time (`per`, from its dispensers in turn; a helicopter's pair is one from each of its
     two). Flares a share of each type's cartridges, the rest chaff (EST): the A-10C's ALE-40/47 in its wingtips and its
     main gear pods, 480 cartridges; the Su-25's UV-26s in the tail cone and on its nacelles, 256 PPI-26; the F-16C's and
     the F/A-18C's ALE-47 under the aft fuselage; the Su-27S's APP-50 in its tail boom. Each on the skin of the jet as
     air-models.js draws it (Eyes out 7.37.11: the wingtips 7 degrees up on the A-10's outer panels, the gear pods' tails,
     the Su-25's tail cone and its nacelles' tops, the fighters' bellies and the Su-27's sting). */
                                                                                                       
  const DISPENSERS                            = {
    /* (The remodel 7.237) on the tail boom's sides, 1 m behind its root, where its hull now has the boom */
    mi8: { stock: 128, from: [[-5.7, -.42, 2.65], [-5.7, .42, 2.65]] },
    /* (The Ka-52, rebuilt 7.257) in the pods at its stub wings' tips, where its hull now has them (they were 0.2 m ahead of the
       mast and 0.65 m lower) */
    ka52: { stock: 128, from: [[-.9, -3.55, 1.95], [-.9, 3.55, 1.95]] },
    /* the H-60's dispensers on the tail boom's sides (Three trades 7.6, EST) */
    h60: { stock: 60, from: [[-3.6, -.6, 1.2], [-3.6, .6, 1.2]] },
    hog: { stock: 240, per: 2, flare: 'MJU-7', from: [[-.6, -8.6, .45], [-.6, 8.6, .45], [-1.0, -2.35, -.5], [-1.0, 2.35, -.5]] },
    rook: { stock: 256, per: 2, flare: 'PPI-26', from: [[-7.4, -.1, .46], [-7.4, .1, .46], [-2.5, -.95, .5], [-2.5, .95, .5]] },
    viper: { stock: 60, per: 2, flare: 'MJU-7', from: [[-5.6, -.45, -.36], [-5.6, .45, -.36]] },
    hornet: { stock: 60, per: 2, flare: 'MJU-7', from: [[-4.6, -.6, -.38], [-4.6, .6, -.38]] },
    flanker: { stock: 96, per: 2, flare: 'PPI-50', from: [[-10.5, -.15, .26], [-10.5, .15, .26]] },
  };
  /* (Hot metal 7.37.8) The jets' cartridges: the light (engines' worth, a Mi-8 engine 1), how long each burns (s), how fast
     the cartridge throws it out (m/s), and its drag k = rho Cd A / 2m (1/m), A the mean presented area of a tumbling block,
     a quarter of its surface (all EST): the MJU-7 (1 x 2 x 8 in, 0.4 kg: k 0.013, falling at most 28 m/s), the PPI-26
     (26 mm, 0.1 kg: 0.014), the PPI-50 (50 mm, 0.5 kg: 0.0084). A helicopter's flare stays decoy below (30, 4 s, 25 m/s,
     k = g / 20^2 = 0.0245). (Flares 7.43.5) And the smoke each burns to (kg, EST: most of the pellet's mass, as the
     magnesium leaves as solid fluoride and oxide), the helicopter's flare's in decoy.smoke. */
  const FLARES                                                                                          = {
    'MJU-7': { bright: 60, burn: 4.5, out: 30, k: .0129, smoke: .3 },
    'PPI-26': { bright: 25, burn: 4, out: 30, k: .0141, smoke: .08 },
    'PPI-50': { bright: 60, burn: 5, out: 30, k: .0084, smoke: .35 },
  };
  Object.assign(HM, {
    kinds: KINDS, dispensers: DISPENSERS,
    /* the air's toll on the light, per kilometre, by the weather */
    air: { CLEAR: .25, RAIN: .6, SNOW: 1.4, FOG: 3 }                          ,
    /* an exhaust's light by where it is seen from (its share): from behind, the side, the front; from steeply below, where
       the fuselage is between the eye and engines that sit on top of it */
    aspect: { rear: 1, side: .35, front: .05, below: .5 },
    /* how hard the engines work, against cruising: lifting or climbing, hovering, idling on the ground, coming down; what a
       man aboard adds; the lone engine left working; and how long a lost engine takes to cool (s) */
    work: { climb: 1.3, hover: 1.2, ground: .6, descend: .75, perMan: .008, lone: 1.3, cool: 20 },
    /* each type's exhaust, in engines' worth (one engine of a Mi-8 is 1) */
    /* the H-60's T700s exhaust through the hover infrared suppressors, which mix the gas with cold air before it leaves:
       about a third of a Mi-8's engine each (EST) */
    exhaust: { mi8: 1, ka52: 1.2, h60: .35 }                          ,
    /* a flare: its light in engines' worth, how fast it is thrown out (m/s), how fast it falls at most (m/s), how long it
       takes to light, how long it burns, how long it fades (s) */
    decoy: { bright: 30, out: 25, fall: 20, rise: .15, burn: 4, fade: .6, smoke: .1 },
    /* (Flares 7.43.5) a flare's flame: its temperature (K, EST: magnesium in its fluorocarbon burns at 2000-2400 K), from
       which what an eye sees of it and its colour come (decoyCandela, flameColour) */
    flame: { T: 2200 },
    /* a fire on the ground: its light per unit of the fire model's intensity; a burning aircraft's, per unit of its fire */
    fire: 150, burning: 20,
    /* how often a seeker asks again for its line to a thing it sees (s), and which things it asks for: those carrying at
       least this share of all the light in its cone (the rest are too faint to move the middle) */
    lineEvery: .1, lineShare: .1,
    /* a seeker below this share of the faintest light it holds, for this long (s), has lost what it had */
    lose: [.5, .3],
    /* the crews: a pair every so often (s) while committed, keeping this share of the stock; a salvo (pairs, s apart);
       what a crew can see a launch at (m), a warner a burning motor at (m), and how soon after it warns (s); how soon a
       crew calls what it sees (s, best and the spread to the worst), slower when busy; what counts as committed (m: the
       last of an approach, the first of the way out, a gunship's run); low enough to be flying the pass (m); and the break
       (s), not inside this of its spot (m) */
    crews: { pass: 1.5, keep: .2, salvo: [6, .3], see: 4000, trail: 1500, warner: 5000, warnAfter: .5, call: [.8, 1.7], busy: 1.5,
      approach: 450, out: 400, run: 800, low: 100, breakFor: 6, noBreak: 150 },
    /* what each seat can see, as bearings off the nose (rad, to starboard positive): (First seat 7.244) a pilot's by the side
       his seat is on (the left seat's out to port and a little across, the right's to starboard), not by his name: by name
       the Ka-52's pilot and the DAP's left-seat operator, both on the left, had looked out of the right; the engineer's at
       his gun */
    seats: { left: [-1.9, .35], right: [-.35, 1.9], engineer: [.6, 2.6] }                                    ,
    stats: { launched: 0, hits: 0, onDecoy: 0, ground: 0, burst: 0, lost: 0, decoys: 0, warned: 0, breaks: 0, salvoes: 0 },
    flares: FLARES,
    /* (Hot metal 7.37.8) A JET'S LIGHT. The seeker's band (microns); the battle's unit, one Mi-8 TV3-117 at its cruising
       work: its exhaust 820 K over 0.2 m^2 of duct, emissivity 0.9 (EST), which is 508 W/sr in the band on its axis; how
       fast a running engine's nozzle takes up a new temperature, up or down (s), how fast a dead one cools (s, the
       helicopters' 20), and how fast a dead engine's plume is gone (s: the gas blows away, EST).
       Each type: its nozzle's temperature at idle and at military power (K), its hot exit area (m^2) and the cavity's
       emissivity; its plume (the hot core's width (m), its length in widths, the gas's emissivity in the band); how much of
       the nozzle shows from behind, the side, ahead, from below and from above. All EST from the engines' published
       exhaust temperatures and sizes, rounded:
         hog (A-10C, TF34-GE-100A): a high-bypass fan: its core's gas leaves at about 790 K at military power inside the
              fan's cool stream; the nacelles sit above the tailplane between the fins, which hide them from below and
              from most of the side.
         rook (Su-25, R-195): a turbojet, about 920 K, its jet pipes out of nacelles beside the fuselage, open from below
              and the side.
         viper (F-16C, F110), hornet (F/A-18C, F404), flanker (Su-27S, AL-31F): low-bypass fans, mixed, about 780-800 K
              dry (a pass is not flown in reheat), seen from behind and the side, the Su-27's nacelles under its wing.
       Worked at military power: the A-10's nozzle 0.60 of a Mi-8 engine, the Su-25's 2.31. */
    jet: {
      band: [3, 5]                    , ref: { T: 820, A: .2, eps: .9 }, spool: 1.5, cool: 20, plumeGone: .2,
      types: {
        hog: { T: [560, 790], A: .15, eps: .85, plume: [.55, 3, .03], asp: { rear: 1, side: .12, front: .02, below: .12, above: 1 } },
        rook: { T: [650, 920], A: .28, eps: .9, plume: [.6, 5, .06], asp: { rear: 1, side: .45, front: .05, below: .8, above: .6 } },
        viper: { T: [560, 780], A: .45, eps: .9, plume: [.75, 4, .05], asp: { rear: 1, side: .3, front: .03, below: .6, above: .6 } },
        hornet: { T: [570, 800], A: .3, eps: .9, plume: [.62, 4, .05], asp: { rear: 1, side: .25, front: .03, below: .6, above: .5 } },
        flanker: { T: [570, 800], A: .55, eps: .9, plume: [.84, 4, .05], asp: { rear: 1, side: .35, front: .03, below: .75, above: .4 } },
      }                                                                                                                                 ,
    },
    /* (Up at the transports) A TRANSPORT'S LIGHT. A drop's transport (paratroopers.ts: a body of Wings, the Stork's four
       turboprops, wings-lift.ts) shows a seeker each running engine's tailpipe, the hot cavity at the back of its case
       where its vital ends, at the temperature of the gas its own cycle lets out of its turbine (wings-lift.ts T5, some
       870 K at full power, 500 K at flight idle), and the plume behind it: the same sums as a jet's nozzle (radiant),
       against the same Mi-8 engine. A turboprop's turbine takes nearly all the gas's work for the propeller, so its
       tailpipe is cooler than a turbojet's and its plume slow and short. An engine its crew has shut down and feathered
       (wings-struck.ts: on fire, seized, dry of oil), or one out of fuel, burns nothing: its gas is the air it swallows
       and its pipe cools as a jet's does. The tailpipe (EST, from the drawing's: stork-model.ts, 0.4 m across, so 0.126
       m^2) under the wing's trailing edge, the propeller, gearbox and nacelle ahead of it: hidden from ahead, half seen
       from the side, open from below, the wing over it from above (EST). The plume: the hot core 0.4 m wide, three widths
       long, its gas's emissivity in the band 0.04 (EST, a little under a jet's: slower, cooler gas). A burning tank or
       engine is a fire, as a burning jet's is. */
    turboprop: { A: .126, eps: .9, plume: [.4, 3, .04]                            , asp: { rear: 1, side: .35, front: .03, below: .9, above: .35 }                           },
    trStats: { bursts: 0, hits: 0, fragments: 0, strikes: 0, sources: 0 },
    /* (Hot metal 7.37.8) THE JETS' CREWS. A pair every so often (s) through the pull-off, keeping this share; within this
       distance of the target (m) and for this long into the climb away (s). Which types have a missile warner (the A-10C's
       AAR-47, the F/A-18C's; the F-16C's EST; none on the Su-25 or the Su-27 here). Where his eyes see a launch is the
       battle's one look (pilot-look.ts sees, fieldOf), not a cone of this table's. A wingman's call takes this long over
       the radio (s), from this far (m); it warns a helicopter's crew as it does a jet's. The break: for this long (s), at
       this share of the type's g (untrained to the best). With no look kept for him (the look switched off, or before its
       first step) his eyes have what his canopy gives, as a helicopter's seat has HM.seats: all round but this far either
       side of the nose (behind it his seat and spine), and below the horizon in the airframe only this far over the nose
       and this far over the side, between them by the bearing's cosine squared (rad; EST from the types' canopies: the
       A-10's and the F-16's bubbles, the Su-25's framed hood and its armoured headrest, the Flanker's long nose). */
    jetCrews: { every: 1, keep: .3, out: 4000, offS: 10, warner: { hog: true, hornet: true, viper: true }                           ,
      radio: 1.5, mate: 10000, breakFor: 6, pull: [.7, 1]                    ,
      canopy: { hog: [150 * DEG, 20 * DEG, 40 * DEG], rook: [120 * DEG, 13 * DEG, 30 * DEG], viper: [165 * DEG, 15 * DEG, 40 * DEG],
        hornet: [160 * DEG, 14 * DEG, 40 * DEG], flanker: [155 * DEG, 14 * DEG, 35 * DEG] }                                             },
    /* (Hot metal 7.37.8) THE WARHEAD. Composition B's Gurney constant sqrt(2E) (m/s, Cooper's 2.70 km/s) and its TNT
       equivalent (1.33, EST in the published 1.30-1.35); a tumbling fragment's drag coefficient (EST 1.2) and steel's
       density (kg/m^3); how far past a jet's outline the warhead is looked at for it (m). */
    gurney: 2700, tnt: 1.33, fragCd: 1.2, steel: 7850, warheadReach: 60,
    jetStats: { flares: 0, salvoes: 0, warned: { warner: 0, eyes: 0, wingman: 0 }                          , breaks: 0,
      fuzes: { proximity: 0, contact: 0, ground: 0, struck: 0, life: 0 }                          , bursts: 0, hits: 0, fragments: 0, strikes: 0 },
  });

  /* the ground where a thing is: the round loop's own (off the map the battle's heights give its datum), so a missile
     past the edge, its fuze and a flare fallen there all meet the ground the round loop has */
  const ground = (sim     , x        , y        ) => (sim.heightAt ? sim.heightAt(x, y) || 0 : 0);
  const live = (h     ) => h.state !== 'GONE' && h.state !== 'DOWN' && h.state !== 'WAITING';
  const onGround = (h     ) => h.state === 'LANDED' || h.state === 'UNLOADING' || h.state === 'BOARDING';

  /* ---- the battle's heat ------------------------------------------------------------------------------------------- */

  /* Made by a mode that wants it: which sides' crews were told to expect missiles (they fly the pass whatever the enemy
     turns out to have: nobody tells them), the hot things of this step, the flares, the missiles and their records. */
  P.heatOn = function (spec      ) {
    if (this.heat) return this.heat;
    this.heat = {
      briefed: (spec && spec.briefed) || {}, src: []         , sceneAt: -1, decoys: []         , missiles: []         , done: []         ,
      nextDecoy: 1, nextMissile: 1, gunners: []            , log: []         ,
    };
    return this.heat;
  };
  const note = (sim     , kind        , text        , at     ) => {
    const H = sim.heat;
    H.log.push({ t: Math.round(sim.time * 10) / 10, kind, text, x: at ? Math.round(at.x) : null, y: at ? Math.round(at.y) : null });
    if (H.log.length > 200) H.log.shift();
    if (sim.riverEvent && kind !== 'pass') sim.riverEvent('heat', text);
  };
  P.heatNote = function (kind        , text        , at     ) { if (this.heat) note(this, kind, text, at); };

  /* ---- the hot things -------------------------------------------------------------------------------------------- */

  /* How hard an aircraft's engines are working, against cruising. */
  function work(h     )         {
    const W = HM.work, men = (h.men ? h.men.length : 0) * W.perMan;
    if (onGround(h)) return W.ground + men * .5;
    let k = 1;
    if (h.state === 'LIFTING' || (h.vz || 0) > 1) k = W.climb;
    else if (h.speed < 10 && h.h > 1) k = W.hover;
    else if ((h.vz || 0) < -1) k = W.descend;
    return k + men;
  }
  /* A flare's light at a time: lighting, alight, fading, out. (A jet's cartridge brings its own light and burn.) */
  function decoyLight(d     , t        )         {
    const D = HM.decoy, age = t - d.born, burn = d.burn ?? D.burn, bright = d.bright ?? D.bright;
    if (age < 0 || age > burn) return 0;
    return bright * Math.min(1, age / D.rise) * (age > burn - D.fade ? (burn - age) / D.fade : 1);
  }

  /* ---- (Hot metal 7.37.8) a jet's light ---------------------------------------------------------------------------- */

  /* Planck's band fraction: the share of a black body's light below a wavelength lambda at a temperature T, a function of
     their product alone, by its series (x = c2 / (lambda T), c2 = 14,388 micron K):
       F(0 -> lambda T) = (15 / pi^4) sum over n of (e^(-n x) / n) (x^3 + 3 x^2 / n + 6 x / n^2 + 6 / n^3)
     twelve terms are plenty where a seeker looks (x above 1). The band's share is F at its long end less F at its short. */
  const PI4 = Math.PI * Math.PI * Math.PI * Math.PI, C2 = 14388, SIGMA = 5.670e-8;
  function below(lT        )         {
    const x = C2 / lT;
    let s = 0;
    for (let n = 1; n <= 12; n++) s += DM.exp(-n * x) / n * (x * x * x + 3 * x * x / n + 6 * x / (n * n) + 6 / (n * n * n));
    return 15 / PI4 * s;
  }
  const bandShare = (T        ) => below(HM.jet.band[1] * T) - below(HM.jet.band[0] * T);
  /* the light in the band from a hot surface seen square on (W/sr): eps sigma T^4 F A / pi */
  const radiant = (T        , A        , eps        ) => eps * SIGMA * T * T * T * T * bandShare(T) * A / Math.PI;
  let REF = 0;
  const refLight = () => REF || (REF = radiant(HM.jet.ref.T, HM.jet.ref.A, HM.jet.ref.eps));

  /* (Flares 7.43.5) WHAT A FLARE SHOWS AN EYE. A flare is one fire, and the light a seeker measures in its band and the
     light a man sees by are two slices of the same curve: Planck's, at the flame's temperature (HM.flame.T, EST 2200 K
     for magnesium burning in its fluorocarbon). So a flare's candela is not a second figure to be guessed but its band
     light (decoyLight, the battle's unit refLight) scaled up to all its light by the band's share, then down to what the
     eye takes of it by the luminous efficacy of that curve:
       I_v = I_band / F_band(T) x K(T),   K(T) = 683 lm/W x integral V(lambda) B(lambda, T) d lambda / (sigma T^4)
     V is the eye's daylight response (CIE 1924, as the usual single Gaussian 1.019 exp(-285.4 (lambda - 0.559)^2),
     lambda in microns), B Planck's spectral exitance. At 2200 K F is 0.149 and K 3.35 lm/W: an MJU-7 at its full 60
     engines' worth is 690,000 cd, some 31 lux on the ground 150 m under it. Its colour is the same curve through the
     eye's three colour responses (CIE 1931 by Wyman, Sloan and Shirley's fits), in the picture's linear red, green and
     blue, scaled so that its luminance is one (so a light pushed at I candela is I candela to the eye). Drawing only:
     nothing in the battle reads these. If the band light is ever corrected, the candela follows by itself. */
  const C1 = 3.7418e8;
  const planck = (l        , T        ) => C1 / (l * l * l * l * l * (DM.exp(C2 / (l * T)) - 1));
  const EFF                         = {}, COL                                           = {};
  function efficacy(T        )         {
    if (EFF[T] != null) return EFF[T];
    let s = 0;
    for (let l = .38; l < .78; l += .002) s += planck(l + .001, T) * 1.019 * DM.exp(-285.4 * (l + .001 - .559) * (l + .001 - .559)) * .002;
    return (EFF[T] = 683 * s / (SIGMA * T * T * T * T));
  }
  const lobe = (l        , m        , s1        , s2        ) => { const t = (l - m) * (l < m ? s1 : s2); return DM.exp(-.5 * t * t); };
  function flameColour(Tk         )                           {
    const T         = Tk || HM.flame.T;
    if (COL[T]) return COL[T];
    let X = 0, Y = 0, Z = 0;
    for (let n = 380; n <= 780; n += 2) {
      const B = planck(n / 1000, T);
      X += B * (1.056 * lobe(n, 599.8, .0264, .0323) + .362 * lobe(n, 442, .0624, .0374) - .065 * lobe(n, 501.1, .049, .0382));
      Y += B * (.821 * lobe(n, 568.8, .0213, .0247) + .286 * lobe(n, 530.9, .0613, .0322));
      Z += B * (1.217 * lobe(n, 437, .0845, .0278) + .681 * lobe(n, 459, .0385, .0725));
    }
    const r = Math.max(0, 3.2406 * X - 1.5372 * Y - .4986 * Z), g = Math.max(0, -.9689 * X + 1.8758 * Y + .0415 * Z), b = Math.max(0, .0557 * X - .204 * Y + 1.057 * Z);
    const lum = .2126 * r + .7152 * g + .0722 * b || 1;
    return (COL[T] = [r / lum, g / lum, b / lum]                            );
  }
  /* a flare's light to the eye now (cd) */
  const decoyCandela = (d     , t        ) => {
    const T = HM.flame.T, I = decoyLight(d, t);
    return I > 0 ? I * refLight() / bandShare(T) * efficacy(T) : 0;
  };
  /* Each jet's nozzles where its airframe has them (airframe.ts's parts: the back of each nozzle's box), by engine. */
  const NOZ                                                                = {};
  function nozzlesOf(model        ) {
    if (NOZ[model]) return NOZ[model];
    const A = AFm(), T = A && A.TYPES[model];
    if (!T) return [];
    return NOZ[model] = T.parts.filter((q     ) => q.kind === 'engine' && q.stage === 'nozzle')
      .map((q     ) => ({ k: q.eng, at: [q.x[0], (q.y[0] + q.y[1]) / 2, (q.z[0] + q.z[1]) / 2]                             }));
  }
  /* A nozzle's temperature, step by step: a running engine's follows what the throttle asks (from idle to military power),
     up or down, as fast as its gas changes (spool: the metal of a jet pipe in a stream of its own gas takes the gas's
     temperature in a second or two); a stopped one (airframe.ts: flamed out, seized, shut down on fire) cools toward the
     air's as hot steel in a cold stream does (cool). The plume is the gas itself: it is there only while the engine
     burns, at the gas's temperature, and a stopped engine's has blown away in a fraction of a second (plumeGone). */
  function jetHeat(sim     , p     , dt        ) {
    const J = HM.jet.types[p.model], F = p.fm;
    if (!J || !F) return;
    const hm = p.hm || (p.hm = { T: {}                          , G: {}                           }), af = p.af, G = FL().GEAR[p.model];
    if (!hm.G) hm.G = {};
    const amb = (af ? af.amb : 15) + 273.15, idle = G ? G.idle : .06;
    const thr = clamp(((F.thr ?? .8) - idle) / (1 - idle), 0, 1);
    for (const n of nozzlesOf(p.model)) {
      const e = af && af.eng ? af.eng[n.k] : null, runs = e ? e.run : (F.eng ?? 1) > 0;
      const want = runs ? J.T[0] + (J.T[1] - J.T[0]) * thr : amb, was = hm.T[n.k] ?? want, gas = hm.G[n.k] ?? want;
      hm.T[n.k] = want + (was - want) * DM.exp(-dt / (runs ? HM.jet.spool : HM.jet.cool));
      hm.G[n.k] = want + (gas - want) * DM.exp(-dt / (runs ? HM.jet.spool : HM.jet.plumeGone));
    }
  }
  /* where a jet's fire is: the part burning (a cell, or an engine's hot section) */
  function fireAt(model        , key        )           {
    const A = AFm(), T = A && A.TYPES[model];
    const q = T ? (key.startsWith('eng:') ? T.parts.find((x     ) => x.eng === key.slice(4) && x.stage === 'hot') : T.parts.find((x     ) => x.key === key)) : null;
    return q ? q.mid : [0, 0, 0];
  }
  /* the jets' sources, after the helicopters' */
  function jetScene(sim     , out       ) {
    for (const p of sim.aircraft || []) {
      if (!p.fm || p.gone || !p.hm || !Number.isFinite(p.x)) continue;
      const J = HM.jet.types[p.model];
      if (!J) continue;
      const A = FL().axes(p.angle || 0, p.pitch || 0, p.roll || 0), o = { x: p.x, y: p.y, z: p.z }, ref = refLight();
      for (const n of nozzlesOf(p.model)) {
        const T = p.hm.T[n.k];
        if (!(T > 0)) continue;
        const I = radiant(T, J.A, J.eps) / ref;
        if (I < 1e-4) continue;
        const w = FL().toWorld(o, A, n.at);
        out.push({ x: w[0], y: w[1], z: w[2], I, law: 2, F: A.F, U: A.U, asp: J.asp, cy: 1, sy: 0, key: p.id + ':noz' + n.k, kind: 0, owner: p.id });
        /* the plume: its hot core seen side on (its width times its length), all round */
        const Tg = p.hm.G ? p.hm.G[n.k] ?? T : T, [D, L, e] = J.plume, Ip = Tg > 0 ? radiant(Tg, D * D * L, e) / ref : 0, c = FL().toWorld(o, A, [n.at[0] - D * L / 2, n.at[1], n.at[2]]);
        if (Ip > 1e-4) out.push({ x: c[0], y: c[1], z: c[2], I: Ip, law: 0, cy: 1, sy: 0, key: p.id + ':plume' + n.k, kind: 0, owner: p.id });
      }
      /* a burning jet: each fire in it (a cell, an engine) as much as a burning helicopter's whole fire */
      const af = p.af;
      if (af && af.fires && af.fires.length && !af.crashed) {
        const w = FL().toWorld(o, A, fireAt(p.model, af.fires[0]));
        out.push({ x: w[0], y: w[1], z: w[2], I: HM.burning * af.fires.length, law: 0, cy: 1, sy: 0, key: p.id + ':fire', kind: 3, owner: p.id });
      }
    }
  }
  /* (Up at the transports) Each transport's tailpipes, step by step, as a jet's nozzles (jetHeat): the metal takes up the
     gas's temperature (its turbine's exit, wings-lift.ts) as fast as a jet pipe's does while the engine burns fuel, and
     cools toward the air's as a dead engine's does once it burns none; the plume is the gas, gone in a fraction of a
     second once it is the air's. Kept on the crew's record (ac.w, which nothing copies). */
  function transportHeat(sim     , dt        ) {
    const X = WSt(), L = sim.airborne && sim.airborne.aircraft;
    if (!X || !L || HM.transports !== true) return;
    const amb = (AFm() && AFm().dayC ? AFm().dayC(sim) : 15) + 273.15;
    for (const ac of L) {
      const w = ac.w, b = w && w.b;
      if (!b || w.crashed) continue;
      const hm = w.hm || (w.hm = { T: {}                          , G: {}                           });
      for (const e of X.enginesOf(b.af)) {
        const runs = b.s[e.off] > 0, gas = b.s[e.off + 10] > 0 ? b.s[e.off + 10] : amb, want = runs ? gas : amb;
        const was = hm.T[e.id] ?? want, g0 = hm.G[e.id] ?? want;
        hm.T[e.id] = want + (was - want) * DM.exp(-dt / (runs ? HM.jet.spool : HM.jet.cool));
        hm.G[e.id] = want + (g0 - want) * DM.exp(-dt / (runs ? HM.jet.spool : HM.jet.plumeGone));
      }
    }
  }
  /* the transports' sources, after the jets': each tailpipe (seen by HM.turboprop's table in the aircraft's own axes, its
     nose and its top: the body's x and the negative of its z, its reference axes being x forward, y to starboard, z down)
     and its plume, and a fire aboard */
  const MW = new Float64Array(9);
  function transportScene(sim     , out       ) {
    const X = WSt(), L = sim.airborne && sim.airborne.aircraft, Wg = WG();
    if (!X || !L || !Wg || HM.transports !== true) return;
    const Tp = HM.turboprop, ref = refLight(), [D, Lp, ep] = Tp.plume;
    for (const ac of L) {
      const w = ac.w, b = w && w.b;
      if (!b || w.crashed || !w.hm) continue;
      const M = Wg.dcm(b, MW);
      const F = [M[3], -M[0], -M[6]], U = [-M[5], M[2], M[8]];
      const toW = (l          ) => { const rx = l[0] - b.cgx, ry = l[1] - b.cgy, rz = l[2] - b.cgz; return [b.e + M[3] * rx + M[4] * ry + M[5] * rz, -(b.n + M[0] * rx + M[1] * ry + M[2] * rz), -(b.d + M[6] * rx + M[7] * ry + M[8] * rz)]; };
      for (const e of X.enginesOf(b.af)) {
        const T = w.hm.T[e.id];
        if (!(T > 0)) continue;
        const I = radiant(T, Tp.A, Tp.eps) / ref;
        if (I < 1e-4) continue;
        const p = toW(e.at);
        out.push({ x: p[0], y: p[1], z: p[2], I, law: 2, F, U, asp: Tp.asp, cy: 1, sy: 0, key: ac.id + ':noz' + e.id, kind: 0, owner: ac.id });
        HM.trStats.sources++;
        const Tg = w.hm.G[e.id] ?? T, Ip = Tg > 0 ? radiant(Tg, D * D * Lp, ep) / ref : 0, c = toW([e.at[0] - D * Lp / 2, e.at[1], e.at[2]]);
        if (Ip > 1e-4) out.push({ x: c[0], y: c[1], z: c[2], I: Ip, law: 0, cy: 1, sy: 0, key: ac.id + ':plume' + e.id, kind: 0, owner: ac.id });
      }
      /* a fire aboard: each burning tank or engine as much as a burning helicopter's whole fire, at the first one's part */
      const ids = w.fires ? Object.keys(w.fires) : [];
      if (ids.length) {
        const P0 = b.af.parts.find((q     ) => q.id === ids[0]), p = toW(P0 ? P0.at : [b.cgx, b.cgy, b.cgz]);
        out.push({ x: p[0], y: p[1], z: p[2], I: HM.burning * ids.length, law: 0, cy: 1, sy: 0, key: ac.id + ':fire', kind: 3, owner: ac.id });
      }
    }
  }
  /* Everything hot this step, once a step, in a fixed order (the aircraft, the flares, the fires), so every seeker adds
     them up the same way. Kinds: 0 an exhaust, 1 a flare, 2 a fire, 3 a burning aircraft. */
  function scene(sim     )        {
    const H = sim.heat;
    if (H.sceneAt === sim.time) return H.src;
    H.sceneAt = sim.time;
    const out = H.src;
    out.length = 0;
    for (const h of sim.rotors || []) {
      if (h.state === 'GONE' || h.state === 'WAITING') continue;
      const T = h.type, gz = sim.rotorBase(h);
      if (h.state !== 'DOWN') {
        const engines = T.parts.filter((p     ) => p.kind === 'engine'), lost = engines.filter((p     ) => h.parts[p.name].lost).length;
        const k = work(h) * (HM.exhaust[h.kind] ?? 1) * (lost && lost < engines.length ? HM.work.lone : 1);
        const cy = DM.cos(h.angle), sy = DM.sin(h.angle);
        for (const part of engines) {
          const st = h.parts[part.name], heat = st.lost ? Math.max(0, 1 - (sim.time - (st.lostAt ?? sim.time)) / HM.work.cool) : 1;
          if (heat <= 0) continue;
          const at = RZ.toWorld(h, gz, [part.x[0] - .3, (part.y[0] + part.y[1]) / 2, (part.z[0] + part.z[1]) / 2]);
          out.push({ x: at.x, y: at.y, z: at.z, I: k * heat, law: 1, cy, sy, key: h.id + ':' + part.name, kind: 0, owner: h.id });
        }
      }
      if (h.fire > 0) {
        const at = RZ.toWorld(h, gz, [1.2, 0, 1]);
        out.push({ x: at.x, y: at.y, z: at.z, I: HM.burning * h.fire, law: 0, cy: 1, sy: 0, key: h.id + ':fire', kind: 3, owner: h.id });
      }
    }
    jetScene(sim, out);
    transportScene(sim, out);
    for (const d of H.decoys) {
      const I = decoyLight(d, sim.time);
      if (I > 0) out.push({ x: d.x, y: d.y, z: d.z, I, law: 0, cy: 1, sy: 0, key: 'd' + d.id, kind: 1, owner: d.from });
    }
    for (const [i, f] of (sim.fires || []).entries()) {
      if (!(f.intensity > .05)) continue;
      out.push({ x: f.x, y: f.y, z: ground(sim, f.x, f.y) + 1.5 + 2.5 * f.intensity, I: HM.fire * f.intensity, law: 0, cy: 1, sy: 0,
        key: 'f' + (f.id ?? i), kind: 2, owner: null });
    }
    return out;
  }
  /* How much of a thing's light shows toward an eye along v (a unit vector from the thing toward the eye). */
  function shows(s     , vx        , vy        , vz        )         {
    if (s.law === 0) return 1;
    /* (Hot metal 7.37.8) a jet's nozzle: its own type's table, in its own frame (behind, the side, ahead; then below or
       above, eased in over the first 45 degrees or so off its wings' plane) */
    if (s.law === 2) {
      const T = s.asp, F = s.F, U = s.U, c = -(vx * F[0] + vy * F[1] + vz * F[2]), e = vx * U[0] + vy * U[1] + vz * U[2];
      const k = c >= 0 ? T.side + (T.rear - T.side) * c : T.side + (T.side - T.front) * c;
      return k * (e < 0 ? 1 + (T.below - 1) * Math.min(1, -e / .7) : 1 + (T.above - 1) * Math.min(1, e / .7));
    }
    const A = HM.aspect, c = -(vx * s.cy + vy * s.sy);
    let k = c >= 0 ? A.side + (A.rear - A.side) * c : A.side + (A.side - A.front) * c;
    if (vz < -.6) k *= A.below;
    return k;
  }
  /* A clear line from the eye to a thing, asked again only every so often for each thing an eye looks at. */
  function lineTo(sim     , eye    , s     , lines                  )          {
    const L = lines.get(s.key);
    if (L && sim.time - L.at < HM.lineEvery - 1e-9) return L.ok;
    if (lines.size > 48) lines.clear();
    const ok = sim.rotorLine(eye, { x: s.x, y: s.y, z: s.z });
    lines.set(s.key, { ok, at: sim.time });
    return ok;
  }
  const CAND        = [];
  /* What a seeker sees from an eye along its bore, inside its cone: the light it adds up (an engine's worth over a square
     metre), the middle of it (a unit vector), and the thing that carries most of it. The same for a seeker in a tube on a
     man's shoulder and in a missile's nose. */
  function look(sim     , eye    , bore    , half        , lines                  , out     )         {
    const src = scene(sim), cosH = DM.cos(half), air = HM.air[sim.weather] ?? HM.air.CLEAR;
    let n = 0, E = 0;
    for (const s of src) {
      const dx = s.x - eye.x, dy = s.y - eye.y, dz = s.z - eye.z, R = Math.hypot(dx, dy, dz);
      if (R < 2) continue;
      const ux = dx / R, uy = dy / R, uz = dz / R;
      if (ux * bore.x + uy * bore.y + uz * bore.z < cosH) continue;
      const e = s.I * shows(s, -ux, -uy, -uz) * DM.exp(-air * R / 1000) / (R * R);
      if (!(e > 0)) continue;
      const c = CAND[n] || (CAND[n] = {});
      c.s = s;c.e = e;c.ux = ux;c.uy = uy;c.uz = uz;
      n++;E += e;
    }
    let F = 0, x = 0, y = 0, z = 0, top      = null, topE = 0;
    for (let i = 0; i < n; i++) {
      const c = CAND[i];
      if (c.e >= HM.lineShare * E && !lineTo(sim, eye, c.s, lines)) continue;
      F += c.e;x += c.ux * c.e;y += c.uy * c.e;z += c.uz * c.e;
      if (c.e > topE) { topE = c.e;top = c.s; }
    }
    out.E = F;out.top = top;
    if (F > 0) { const l = Math.hypot(x, y, z);out.x = x / l;out.y = y / l;out.z = z / l; }
    return F;
  }
  /* (for manpads.ts and the measuring tools) */
  P.heatLook = function (eye    , bore    , half        , lines                  , out     ) { return this.heat ? look(this, eye, bore, half, lines, out) : 0; };

  /* ---- the missile ------------------------------------------------------------------------------------------------ */

  /* Away: a round in the battle's own list (ballistics.js flies it, strikes it and bursts it), and the record that steers
     it. `dir` is the tube's line (with whatever lead and lift the gunner laid off), `bore` where its seeker was looking at
     the moment it went. */
  P.heatLaunch = function (u     , kindName        , from    , dir    , bore    , target               ) {
    const H = this.heat, K = KINDS[kindName];
    if (!H || !K) return null;
    const v = K.out;
    const p      = {
      x: from.x, y: from.y, z: from.z, px: from.x, py: from.y, pz: from.z, vx: dir.x * v, vy: dir.y * v, vz: dir.z * v,
      team: u.team, owner: u.id, kind: 'rocket', energy: Math.max(300, .005 * K.mass * v * v), mass: K.mass, drag: 0,
      penetration: 0, round: 'missile', blastScale: K.blast, muzzle: v, life: K.life + 2, ignored: new Set(), bounces: 0,
      _ax: from.x, _ay: from.y, _armAt: K.arm,
      /* (Hot metal 7.37.8) laid up at an aircraft: it flies on past the map's edge, where a jet's pass so often is
         (ballistics.js), until its own life ends it */
      air: true,
    };
    const m      = {
      id: H.nextMissile++, p, kind: kindName, K, from: u.id, team: u.team, target, born: this.time, at: { x: from.x, y: from.y, z: from.z },
      bore: { ...bore }, last: null, held: K.sense, faint: 0, state: 'BOOST', on: target, onKind: 0, end: null, endAt: null,
      lines: new Map(), sight: new Map(), called: new Set(), track: []         , nextTrack: 0, lookOut: { E: 0, x: 0, y: 0, z: 0, top: null },
    };
    p.missile = m.id;
    this.projectiles.push(p);
    H.missiles.push(m);
    HM.stats.launched++;
    return m;
  };
  function finish(sim     , m     , end        ) {
    if (m.end) return;
    m.end = end;m.endAt = sim.time;m.state = 'DONE';
    if (!m.struck && m.onKind === 1) HM.stats.onDecoy++;
    const H = sim.heat;
    H.done.push(m);
    if (H.done.length > 40) H.done.shift();
  }
  /* ---- (Hot metal 7.37.8) the fuze ----------------------------------------------------------------------------------

     An active optical fuze: a ring of light thrown out from the body at the beam's angle off the nose, a thin cone, and
     a receiver that sees what crosses it inside its range. As the missile flies past an aircraft every point of it
     moves back across the cone; the first point to cross it inside the range fires the fuze, and the warhead goes off
     after its delay. The cone, for a point at r from the missile and the nose's direction b: it is ahead of the cone
     while r.b > |r| cos(beam), behind it after. Over the coming step each point's place relative to the missile moves
     in a straight line (both fly straight for a sixtieth of a second), so the crossing is found by walking the step in
     short pieces. The aircraft is its outline (the parts a beam can see: skins, wings, tails, cases, stores, canopies),
     sampled every 0.8 m over each box's surface. The ground in the cone fires it too, as it does a real one. A missile
     whose own path meets the aircraft before the cone does is left to strike it (contact, the round loop's). */
  const OUTLINE                             = {};
  function boxSurface(pts            , q     , s        ) {
    const n = [q.x, q.y, q.z].map((r          ) => Math.max(1, Math.ceil((r[1] - r[0]) / s)));
    for (let i = 0; i <= n[0]; i++) for (let j = 0; j <= n[1]; j++) for (let k = 0; k <= n[2]; k++) {
      if (!(i === 0 || i === n[0] || j === 0 || j === n[1] || k === 0 || k === n[2])) continue;
      pts.push([q.x[0] + (q.x[1] - q.x[0]) * i / n[0], q.y[0] + (q.y[1] - q.y[0]) * j / n[1], q.z[0] + (q.z[1] - q.z[0]) * k / n[2]]);
    }
  }
  const SEEN_BY_BEAM = new Set(['skin', 'wing', 'tail', 'surface', 'glass', 'store']);
  function outlineOf(key        , parts       , jet         )             {
    if (OUTLINE[key]) return OUTLINE[key];
    const pts             = [];
    for (const q of parts) if (!jet || SEEN_BY_BEAM.has(q.kind) || q.kind === 'engine' && q.stage === 'case') boxSurface(pts, q, .8);
    return OUTLINE[key] = pts;
  }
  /* the delay that puts the belt on what the beam saw, at the miss and closing speed it was set for: the belt leaves at
     theta_d = atan(v_g / V) off the nose in the target's frame; a point seen at r on the beam (theta_b) is on the belt's
     cone once the missile has closed d = r (cos theta_b - sin theta_b / tan theta_d), which takes d / V */
  function delayOf(K      )         {
    const Fz = K.fuze;
    if (Fz.delay != null) return Fz.delay;
    const [r, V] = Fz.design, vg = gurney(K), d = r * (DM.cos(Fz.beam) - DM.sin(Fz.beam) * V / vg);
    return Fz.delay = Math.max(0, d / V);
  }
  /* the fragments' speed by Gurney, for a cylinder: v = sqrt(2E) sqrt( (C/M) / (1 + C / 2M) ) */
  function gurney(K      )         { const r = K.warhead.charge / K.warhead.casing; return HM.gurney * Math.sqrt(r / (1 + r / 2)); }
  /* Each aircraft near enough to matter this step: its outline's points where they are now, its velocity, and its own
     frame (for the contact test). */
  function fuzeTargets(sim     , M0    , reach        , dt        )        {
    const out        = [], A = AFm();
    for (const p of sim.aircraft || []) {
      if (!p.fm || p.gone || !Number.isFinite(p.x) || !A || !A.TYPES[p.model] || p.base && p.base.phase === 'away') continue;
      const af = p.af, o0 = af ? A.posAt(p, af, 0) : [p.x, p.y, p.z], o1 = af ? A.posAt(p, af, dt) : [p.x + p.fm.vx * dt, p.y + p.fm.vy * dt, p.z + p.fm.vz * dt];
      const R = A.REACH[p.model];
      if (Math.hypot(o0[0] - M0.x, o0[1] - M0.y, o0[2] - M0.z) > R + reach) continue;
      const Ax = A.axesOf(p);
      /* what is still there: a bomb let go, a store jettisoned, a surface blown off is not in its outline (the outline is
         kept per type and per set of parts gone) */
      const all = A.TYPES[p.model].parts, gone = af ? all.filter((q     ) => af.parts[q.i] && af.parts[q.i].gone) : [];
      const left = gone.length ? all.filter((q     ) => !gone.includes(q)) : all;
      out.push({ c: p, id: p.id, callsign: p.callsign, R, o: o0, vel: [(o1[0] - o0[0]) / dt, (o1[1] - o0[1]) / dt, (o1[2] - o0[2]) / dt],
        pts: outlineOf('jet:' + p.model + (gone.length ? ':' + gone.map((q     ) => q.i).join(',') : ''), left, true), parts: left.filter((q     ) => SEEN_BY_BEAM.has(q.kind) || q.stage === 'case'),
        toW: (l          ) => [o0[0] + Ax.F[0] * l[0] + Ax.R[0] * l[1] + Ax.U[0] * l[2], o0[1] + Ax.F[1] * l[0] + Ax.R[1] * l[1] + Ax.U[1] * l[2], o0[2] + Ax.F[2] * l[0] + Ax.R[2] * l[1] + Ax.U[2] * l[2]],
        toL: (w          ) => { const d = [w[0] - o0[0], w[1] - o0[1], w[2] - o0[2]]; return [d[0] * Ax.F[0] + d[1] * Ax.F[1] + d[2] * Ax.F[2], d[0] * Ax.R[0] + d[1] * Ax.R[1] + d[2] * Ax.R[2], d[0] * Ax.U[0] + d[1] * Ax.U[1] + d[2] * Ax.U[2]]; } });
    }
    /* (Up at the transports) a drop's transport: its outline and its own shapes, from its body of Wings (wings-struck.ts
       frameOf); its contact is its path through those shapes */
    const X = WSt();
    if (X && X.frameOf && HM.transports === true) for (const ac of (sim.airborne && sim.airborne.aircraft) || []) {
      const w = ac.w, b = w && w.b;
      if (!b || w.crashed || Math.hypot(b.e - M0.x, -b.n - M0.y, -b.d - M0.z) > (b._reach || 30) + reach) continue;
      const f = X.frameOf(ac);
      if (!f || Math.hypot(f.o[0] - M0.x, f.o[1] - M0.y, f.o[2] - M0.z) > f.R + reach) continue;
      out.push({ c: ac, id: ac.id, callsign: ac.id, R: f.R, o: f.o, vel: f.vel, pts: f.pts, parts: [], toW: f.toW, toL: f.toL, touch: f.touch, wings: true });
    }
    for (const h of sim.rotors || []) {
      if (h.state === 'GONE' || h.state === 'WAITING' || h.state === 'DOWN') continue;
      const gz = sim.rotorBase(h), R = h.type.len / 2 + 2;
      if (Math.hypot(h.x - M0.x, h.y - M0.y, gz + 2 - M0.z) > R + reach) continue;
      const c = DM.cos(h.angle), s = DM.sin(h.angle);
      out.push({ c: h, id: h.id, callsign: h.callsign, R, o: [h.x, h.y, gz], vel: [c * h.speed, s * h.speed, h.vz || 0],
        pts: outlineOf('rotor:' + h.kind, h.type.parts, false), parts: h.type.parts,
        toW: (l          ) => { const w = RZ.toWorld(h, gz, l); return [w.x, w.y, w.z]; },
        toL: (w          ) => { const l = RZ.toLocal(h, gz, { x: w[0], y: w[1], z: w[2] }); return [l.x, l.y, l.z]; } });
    }
    return out;
  }
  /* The step to come: does the fuze fire, and where. It moves the round to the burst and bursts it. */
  function fuze(sim     , m     , p     , dt        )          {
    const K       = m.K, Fz = K.fuze;
    if (!Fz || p._ax == null || Math.hypot(p.x - p._ax, p.y - p._ay) < K.arm) return false;
    const V = Math.hypot(p.vx, p.vy, p.vz);
    if (V < 1) return false;
    const b = [p.vx / V, p.vy / V, p.vz / V], cb = DM.cos(Fz.beam), sb = DM.sin(Fz.beam), M0     = { x: p.x, y: p.y, z: p.z };
    let best = Infinity, by      = null, miss = 0;
    /* the ground: the beam's lowest ray, from the height the missile is at */
    const dzLow = b[2] * cb - sb * Math.hypot(b[0], b[1]), hz = p.z - ground(sim, p.x, p.y);
    if (dzLow < -1e-3 && hz > 0 && hz / -dzLow < Fz.range) { best = 0; by = { ground: true }; miss = hz / -dzLow; }
    for (const tg of fuzeTargets(sim, M0, Fz.range + V * dt + 30, dt)) {
      const w = [(tg.vel[0] - p.vx) * dt, (tg.vel[1] - p.vy) * dt, (tg.vel[2] - p.vz) * dt], wl = Math.hypot(w[0], w[1], w[2]);
      const n = clamp(Math.ceil(wl / .3), 2, 60);
      let first = Infinity, d1 = 0;
      for (const l of tg.pts) {
        const P0 = tg.toW(l), r0 = [P0[0] - M0.x, P0[1] - M0.y, P0[2] - M0.z];
        if (Math.hypot(r0[0], r0[1], r0[2]) > Fz.range + wl) continue;
        let prev = r0[0] * b[0] + r0[1] * b[1] + r0[2] * b[2] - Math.hypot(r0[0], r0[1], r0[2]) * cb;
        for (let s = 1; s <= n; s++) {
          const f = s / n, rx = r0[0] + w[0] * f, ry = r0[1] + w[1] * f, rz = r0[2] + w[2] * f, d = Math.hypot(rx, ry, rz);
          const c = rx * b[0] + ry * b[1] + rz * b[2] - d * cb;
          if (prev > 0 && c <= 0) {
            const fc = (s - 1 + prev / (prev - c)) / n;
            if (d < Fz.range && fc < first) { first = fc; d1 = d; }
            break;
          }
          prev = c;
        }
      }
      /* the missile's own path through the aircraft's parts this step: a strike, not a fuze, if it comes first; kept so
         that the burst the round loop makes of it is known for a contact on an aircraft */
      const a = tg.toL([M0.x, M0.y, M0.z]), e = tg.toL([M0.x - w[0], M0.y - w[1], M0.z - w[2]]);
      let touch = Infinity;
      if (tg.touch) touch = tg.touch(a, e);
      else for (const q of tg.parts) { const g = AFm() ? AFm().slab(a, e, q) : null; if (g && g.t0 < touch) touch = g.t0; }
      if (touch <= 1) m.touch = { id: tg.id, t: sim.time };
      if (!(first < best)) continue;
      if (touch < first) continue;
      best = first; by = tg; miss = d1;
    }
    if (by == null) return false;
    const tau = best * dt + delayOf(K);
    p.x += p.vx * tau; p.y += p.vy * tau; p.z += p.vz * tau;
    m.fuze = by.ground ? 'ground' : 'proximity'; m.miss = Math.round(miss * 100) / 100; m.sensed = by.ground ? 'the ground' : by.callsign;
    HM.jetStats.fuzes[m.fuze]++;
    sim.blast({ ...p, blastScale: K.blast, missile: m.id, fuze: m.fuze, burstTau: tau });
    p.life = 0;
    if (!m.end) finish(sim, m, by.ground ? 'its fuze saw the ground' : 'a burst by ' + by.callsign + ', nothing struck');
    return true;
  }

  /* ---- (Hot metal 7.37.8) the warhead on a jet ------------------------------------------------------------------------

     The charge drives the casing out at Gurney's speed, square to the body within the belt's half-width; each fragment
     leaves with the missile's own velocity added (so the belt is swept forward, more the faster the missile), and the
     jet's taken away (so it is the jet's own frame the fragment flies in). The casing's count is laid over the belt
     evenly (each fragment its own equal share of it: rings by the cosine of the angle off the nose, turned by the golden
     angle from one to the next, the whole pattern turned by a draw from the jet's own stream), and each is flown through
     the jet (airframe.ts along/strike). A fragment slows in the air by its drag: v = v0 e^(-s / L), L = 2m / (rho Cd A), A
     the mean presented area of a tumbling chunk of steel, a quarter of its surface (1.5 (m / rho_steel)^(2/3) for a cube),
     and arrives with what is left of its speed over the jet. The blast is airframe.ts's own, from the charge. */
  function warheadOn(sim     , q     , b     , m     ) {
    const A = AFm(), af = q.af, K       = m.K, Wh = K.warhead, dt = af.dt || sim.stepSeconds || 1 / 60;
    /* the moment: the fuze's own, or a contact's place along the missile's step */
    const tau = b.burstTau != null ? b.burstTau : m.at0 && m.run0 > 0 ? clamp(Math.hypot(b.x - m.at0.x, b.y - m.at0.y, b.z - m.at0.z) / m.run0, 0, 1) * dt : 0;
    const o0 = A.posAt(q, af, 0), o1 = A.posAt(q, af, dt), o = A.posAt(q, af, tau), Ax = A.axesOf(q);
    const at = A.toLocal(Ax, o, { x: b.x, y: b.y, z: b.z ?? FL().ground(sim, b.x, b.y) });
    const loc = (v          ) => [v[0] * Ax.F[0] + v[1] * Ax.F[1] + v[2] * Ax.F[2], v[0] * Ax.R[0] + v[1] * Ax.R[1] + v[2] * Ax.R[2], v[0] * Ax.U[0] + v[1] * Ax.U[1] + v[2] * Ax.U[2]];
    const vm = loc([b.vx || 0, b.vy || 0, b.vz || 0]), vj = loc([(o1[0] - o0[0]) / dt, (o1[1] - o0[1]) / dt, (o1[2] - o0[2]) / dt]);
    /* (the air the fragments fly through: the battle's own at the burst's height, 7.38's one air; its switch off, the old) */
    const rho = FL().rho(b.z || 0, sim);
    let into = 0, Esum = 0;
    A.burstIn(sim, q, at, K.blast, 'a missile\'s warhead, ' + (b.fuze || 'contact'), {
      W: Wh.charge * HM.tnt,
      frags: (af2     , fly                                                    ) => {
        const B = belt(K, vm, vj, rho, 2 * Math.PI * FL().rand(af2)), F      = {};
        for (let i = 0; i < B.n; i++) {
          B.frag(i, F);
          if (fly(F.dir, (d        ) => {
            const E = F.E(d);
            Esum += E;
            return { energy: E, mass: B.mf, kind: 'fragment', cal: B.cal, calK: B.calK, ignored: new Set(), round: 'fragment' };
          })) into++;
        }
        return { frags: B.n, vg: Math.round(B.vg), mf: B.mf, Lf: Math.round(B.Lf * 10) / 10, belt: B.angle(), into, Emean: 0, tau, at: at.map((x        ) => Math.round(x * 100) / 100) };
      },
    });
    if (af.lastBurst) af.lastBurst.Emean = into ? Math.round(Esum / into) : 0;
    HM.jetStats.fragments += into;
    return af.lastBurst;
  }
  /* (Up at the transports) The warhead's belt, as the aircraft it bursts beside sees it: the missile's velocity vm and the
     aircraft's vj in the aircraft's own axes (any right-handed axes will do: a jet's airframe.ts's, a transport's Wings
     reference axes), the air's density at the burst, and the turn of the whole pattern (phi0, a draw from the aircraft's
     own stream). frag(i, out) puts fragment i's line relative to the aircraft into out.dir and what it arrives with at a
     distance d along that line into out.E(d); n fragments of mass mf, calibre cal; angle() the belt's sweep off the nose
     (degrees). One law for every aircraft a missile meets (warheadOn's above, and wings-struck.ts burstNear). */
  function belt(K      , vm          , vj          , rho        , phi0        )      {
    const A = AFm(), Wh = K.warhead;
    const Vm = Math.hypot(vm[0], vm[1], vm[2]) || 1, ax = [vm[0] / Vm, vm[1] / Vm, vm[2] / Vm];
    const e1 = Math.abs(ax[2]) < .9 ? unit3([ax[1], -ax[0], 0]) : unit3([0, ax[2], -ax[1]]);
    const e2 = [ax[1] * e1[2] - ax[2] * e1[1], ax[2] * e1[0] - ax[0] * e1[2], ax[0] * e1[1] - ax[1] * e1[0]];
    const vg = gurney(K), mf = Wh.casing / Wh.frags, Af = 1.5 * Math.pow(mf / HM.steel, 2 / 3);
    const Lf = 2 * mf / (rho * HM.fragCd * Af), cal = Math.sqrt(4 * Af / Math.PI), calK = Math.pow(cal / A.model.d0, 1.5);
    const sw = DM.sin(Wh.belt), golden = Math.PI * (3 - Math.sqrt(5));
    return {
      n: Wh.frags, vg, mf, Lf, cal, calK,
      frag(i        , out     ) {
        const ct = -sw + 2 * sw * (i + .5) / Wh.frags, st = Math.sqrt(1 - ct * ct), ph = phi0 + i * golden, cp = DM.cos(ph), sp = DM.sin(ph);
        const n = [ax[0] * ct + (e1[0] * cp + e2[0] * sp) * st, ax[1] * ct + (e1[1] * cp + e2[1] * sp) * st, ax[2] * ct + (e1[2] * cp + e2[2] * sp) * st];
        const Wf = [vm[0] + vg * n[0], vm[1] + vg * n[1], vm[2] + vg * n[2]], u = [Wf[0] - vj[0], Wf[1] - vj[1], Wf[2] - vj[2]];
        const U = Math.hypot(u[0], u[1], u[2]) || 1, Wa = Math.hypot(Wf[0], Wf[1], Wf[2]);
        out.dir = [u[0] / U, u[1] / U, u[2] / U];
        out.E = (d        ) => {
          const k = DM.exp(-Wa * (d / U) / Lf), ua = [Wf[0] * k - vj[0], Wf[1] * k - vj[1], Wf[2] * k - vj[2]];
          return .5 * mf * (ua[0] * ua[0] + ua[1] * ua[1] + ua[2] * ua[2]);
        };
      },
      angle: () => Math.round(DM.atan2(vg, Math.max(1, ax[0] * vm[0] + ax[1] * vm[1] + ax[2] * vm[2] - (ax[0] * vj[0] + ax[1] * vj[1] + ax[2] * vj[2]))) / DEG),
    };
  }
  const unit3 = (v          ) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  /* every jet near a missile's burst: its warhead on each (the battle's casing is airframe.ts's for every other burst) */
  function warheadOnJets(sim     , b     , m     )        {
    const A = AFm();
    if (!A || !A.on()) return [];
    b.jetsDone = true;
    const out        = [];
    for (const q of (sim.aircraft || []).slice()) {
      if (!q.af || q.af.crashed || q.gone || !A.TYPES[q.model] || q.base && q.base.phase === 'away') continue;
      if (Math.hypot(q.x - b.x, q.y - b.y, q.z - (b.z ?? 0)) > A.REACH[q.model] + HM.warheadReach) continue;
      const af = q.af, h0 = af.hits || 0, hurt0 = af.pilot.hurt, torn0 = af.parts.reduce((s        , x     ) => s + (x.torn || 0), 0);
      const lb = warheadOn(sim, q, b, m);
      const torn = af.parts.reduce((s        , x     ) => s + (x.torn || 0), 0) - torn0;
      const struck = (af.hits || 0) > h0 || af.pilot.hurt > hurt0 || torn > 0;
      HM.jetStats.bursts++;
      if (struck) { HM.jetStats.hits++; HM.jetStats.strikes += (af.hits || 0) - h0; }
      out.push({ q, struck, strikes: (af.hits || 0) - h0, torn, burst: lb, d: Math.round(Math.hypot(q.x - b.x, q.y - b.y, q.z - (b.z ?? 0)) * 10) / 10 });
    }
    return out;
  }

  /* (Up at the transports) every transport near a missile's burst: its own warhead through it, the charge's blast on its
     parts and the belt's fragments flown through its shapes and its men (wings-struck.ts burstNear, with this file's
     belt), at the moment of the burst in the step (its fuze's; a contact's place along the missile's step). Whether it
     struck it is what the burst did to it, no more. */
  function warheadOnTransports(sim     , b     , m     )        {
    const X = WSt(), L = sim.airborne && sim.airborne.aircraft;
    if (!X || !X.burstNear || !X.model || X.model.on !== true || HM.transports !== true || !L || !L.length) return [];
    const K       = m.K, dt = sim.stepSeconds || 1 / 60, out        = [];
    const tau = b.burstTau != null ? b.burstTau : m.at0 && m.run0 > 0 ? clamp(Math.hypot(b.x - m.at0.x, b.y - m.at0.y, b.z - m.at0.z) / m.run0, 0, 1) * dt : 0;
    const z = b.z ?? ground(sim, b.x, b.y), rho = FL().rho(z || 0, sim);
    for (const ac of L.slice()) {
      const w = ac.w, bd = w && w.b;
      if (!bd || w.crashed) continue;
      const d = Math.hypot(bd.e - b.x, -bd.n - b.y, -bd.d - z), R = bd._reach || (bd._reach = WG().reachOf(bd));
      if (d > R + HM.warheadReach) continue;
      const r = X.burstNear(sim, ac, b, z, b.blastScale || K.blast, 0, { W: K.warhead.charge * HM.tnt, tau, n: K.warhead.frags,
        make: (vm          , vj          , phi0        ) => belt(K, vm, vj, rho, phi0) });
      HM.trStats.bursts++; HM.trStats.fragments += r.flown; HM.trStats.strikes += r.strikes;
      if (r.strikes > 0) HM.trStats.hits++;
      out.push({ ac, struck: r.strikes > 0, strikes: r.strikes, flown: r.flown, d: Math.round(d * 10) / 10 });
    }
    return out;
  }

  /* Once a step, before the rounds move: each missile's motor, drag, seeker and fins write its velocity, and the round
     loop moves it under gravity like any other round. */
  function guide(sim     , dt        ) {
    const H = sim.heat;
    const inFlight = new Set(sim.projectiles);
    let w = 0;
    for (const m of H.missiles) {
      const p = m.p;
      if (!inFlight.has(p)) {
        /* gone from the round loop since the last step: burst (the blast says where), or into something unarmed, or off the
           map, or into the ground */
        if (!m.end) {
          const g = ground(sim, p.x, p.y), off = p.x <= 0 || p.y <= 0 || p.x >= sim.map.w || p.y >= sim.map.h, low = !off && p.z <= g + .5;
          if (low) HM.stats.ground++;
          finish(sim, m, off ? 'off the map' : low ? 'the ground' : 'struck something, unarmed');
        }
        continue;
      }
      H.missiles[w++] = m;
      const K       = m.K, age = sim.time - m.born;
      /* fifteen seconds: it bursts where it is */
      if (age >= K.life) {
        sim.blast({ ...p, blastScale: K.blast, missile: m.id, selfDestruct: true });
        p.life = 0;finish(sim, m, 'burst in the air');HM.stats.burst++;
        continue;
      }
      let v = Math.hypot(p.vx, p.vy, p.vz);
      if (v < 1) continue;
      const bx = p.vx / v, by = p.vy / v, bz = p.vz / v;
      /* the motor, and the air */
      const push = age < K.lit ? 0 : age < K.lit + K.boost[1] ? K.boost[0] : age < K.sustain[1] ? K.sustain[0] : 0;
      const along = push - K.drag * v * v;
      /* the seeker: what it sees down its bore; its head turns toward the middle of the light no faster than it can, and no
         further off the nose than its stops */
      let ax = 0, ay = 0, az = 0;
      if (m.state !== 'LOST') {
        const o = m.lookOut;
        look(sim, { x: p.x, y: p.y, z: p.z }, m.bore, K.view, m.lines, o);
        if (o.E < m.held * HM.lose[0]) { m.faint += dt; if (m.faint > HM.lose[1]) { m.state = 'LOST';HM.stats.lost++;m.on = null; } }
        else {
          m.faint = 0;
          if (m.state === 'BOOST' && age > K.lit) m.state = 'GUIDED';
          /* what it holds now: what it locks on is what it measures against from here on, and a flare that outshines the
             aircraft raises it (so a dying flare is followed down to nothing) */
          m.held = Math.max(K.sense, Math.min(m.held * 1.02 + o.E * .02, o.E));
          if (o.top) { m.on = o.top.owner;m.onKind = o.top.kind; }
          const b = m.bore, c = clamp(b.x * o.x + b.y * o.y + b.z * o.z, -1, 1), ang = DM.acos(c), turn = Math.min(ang, K.gimbal * dt);
          if (ang > 1e-6) {
            const f = turn / ang;
            let nx = b.x + (o.x - b.x) * f, ny = b.y + (o.y - b.y) * f, nz = b.z + (o.z - b.z) * f;
            const l = Math.hypot(nx, ny, nz);nx /= l;ny /= l;nz /= l;
            b.x = nx;b.y = ny;b.z = nz;
          }
          if (DM.acos(clamp(b.x * bx + b.y * by + b.z * bz, -1, 1)) > K.limit) { m.state = 'LOST';HM.stats.lost++;m.on = null; }
        }
        /* proportional navigation: a pull across the body as the line turns, times N and the missile's own speed along its
           bore. A heat seeker measures no range, so it cannot know the closing speed; its gain is set on its own speed, and
           the navigation constant it truly flies is N V_m / V_c: against a jet at 180 m/s from a missile at 450, about 6.7
           in a tail chase (closing 270) and 2.9 head on (closing 630); against a helicopter near N itself */
        if (m.state === 'GUIDED' && m.last) {
          const vc = Math.max(50, p.vx * m.bore.x + p.vy * m.bore.y + p.vz * m.bore.z), k = K.N * vc / dt;
          ax = (m.bore.x - m.last.x) * k;ay = (m.bore.y - m.last.y) * k;az = (m.bore.z - m.last.z) * k;
        }
        m.last = { x: m.bore.x, y: m.bore.y, z: m.bore.z };
      }
      /* and what holds it up: the fins carry the part of its weight that lies across the body */
      az += 9.81;
      const dot = ax * bx + ay * by + az * bz;
      ax -= dot * bx;ay -= dot * by;az -= dot * bz;
      /* the fins grip as the square of the speed, up to the most they can take */
      const most = Math.min(K.fins[2], K.fins[0] * (v / K.fins[1]) * (v / K.fins[1])), a = Math.hypot(ax, ay, az);
      if (a > most) { const f = most / a;ax *= f;ay *= f;az *= f; }
      p.vx += (bx * along + ax) * dt;p.vy += (by * along + ay) * dt;p.vz += (bz * along + az) * dt;
      v = Math.hypot(p.vx, p.vy, p.vz);
      p.energy = Math.max(300, .005 * K.mass * v * v);
      /* (Hot metal 7.37.8) where this step's flight begins and how far it goes, for a burst on contact to be put at its
         moment in the step; and the proximity fuze, over the step to come */
      m.at0 = { x: p.x, y: p.y, z: p.z }; m.run0 = v * dt;
      if (fuze(sim, m, p, dt)) continue;
      /* the record the overlays and the measures read */
      if (sim.time >= m.nextTrack) {
        m.nextTrack = sim.time + .25;
        m.track.push({ t: Math.round(age * 100) / 100, x: p.x, y: p.y, z: p.z, v: Math.round(v), on: m.state === 'LOST' ? 'nothing' : ['engine', 'flare', 'fire', 'fire'][m.onKind] || 'engine',
          snr: Math.round(m.lookOut.E / K.sense * 10) / 10, state: m.state });
        if (m.track.length > 80) m.track.shift();
      }
    }
    H.missiles.length = w;
  }

  /* ---- a burst ------------------------------------------------------------------------------------------------------ */

  /* A missile's burst: what it did, and to what. High in the air it does to the aircraft what a burst does (rotors.ts)
     and nothing to the ground under it; low, it is a burst on the ground like any other. A hit is a burst that hurt an
     aircraft (a part, or a man of its crew), not one that went off near it. */
  const strength = (h     ) => Object.values(h.parts).reduce((s        , x     ) => s + Math.max(0, x.hp), 0) - h.crew.reduce((s        , c     ) => s + (c.hurt || 0), 0);
  const baseBlast = P.blast;
  P.blast = function (p     ) {
    const H = this.heat;
    if (!H || !p || p.missile == null) return baseBlast.apply(this, arguments);
    const m = H.missiles.find((x     ) => x.id === p.missile) || H.done.find((x     ) => x.id === p.missile);
    const g = ground(this, p.x, p.y), reach = 1.5 + 2.5 * (p.blastScale || 1);
    const near = (this.rotors || []).filter((h     ) => h.state !== 'GONE' && h.state !== 'WAITING' &&
      Math.hypot(h.x - p.x, h.y - p.y, this.rotorBase(h) + 2 - p.z) < h.type.len / 2 + reach + 2);
    const before = near.map(strength);
    let r     ;
    if (p.z - g > reach + 1) {
      if (RZ.burstOn) RZ.burstOn(this, p);
      const k = p.blastScale || 1, flash = .34 * Math.sqrt(k);
      this.effects.push({ x: p.x, y: p.y, z: p.z, type: 'airburst', life: flash * 2, max: flash * 2, scale: k });
      this.sound('blast', p);
      if (this.stats) this.stats.blasts++;
    } else r = baseBlast.apply(this, arguments);
    /* (Hot metal 7.37.8) the jets near it: its own warhead (its fragments counted into their parts, its blast on their
       skins); how it went off */
    /* how it went off, by what it met: its fuze's own word; at the end of its life; on an aircraft its path ran into this
       step (the fuze's contact test); the ground; or anything else the round loop stopped it on (a tree, a wall) */
    if (m && !p.fuze) {
      const how = p.selfDestruct ? 'life' : m.touch && this.time - m.touch.t < .1 ? 'contact' : p.z - g < 1 ? 'ground' : 'struck';
      HM.jetStats.fuzes[how]++; m.fuze = m.fuze || how;
    }
    const jets = m ? warheadOnJets(this, p, m) : [];
    const trs = m ? warheadOnTransports(this, p, m) : [];
    if (m && trs.length) m.transports = trs.map((t     ) => ({ id: t.ac.id, d: t.d, struck: t.struck, strikes: t.strikes, flown: t.flown }));
    if (m) m.jets = jets.map((j     ) => ({ id: j.q.id, callsign: j.q.callsign, d: j.d, struck: j.struck, strikes: j.strikes, torn: Math.round(j.torn * 100) / 100, flown: j.burst ? j.burst.flown : 0 }));
    const hit = near.find((h     , i        ) => strength(h) < before[i]);
    const jetHit = jets.find((j     ) => j.struck), trHit = trs.find((t     ) => t.struck);
    if (m && !m.end) {
      if (hit) { HM.stats.hits++;m.struck = hit.id;finish(this, m, 'struck ' + hit.callsign);note(this, 'hit', 'A missile bursts on ' + hit.callsign + '.', p); }
      else if (jetHit) {
        HM.stats.hits++;m.struck = jetHit.q.id;finish(this, m, 'struck ' + jetHit.q.callsign);
        note(this, 'hit', 'A missile bursts ' + jetHit.d + ' m from ' + jetHit.q.callsign + ' (' + m.fuze + '): ' + (jetHit.burst ? jetHit.burst.flown : 0) + ' fragments into it, ' + jetHit.strikes + ' strikes.', p);
      } else if (trHit) {
        HM.stats.hits++;m.struck = trHit.ac.id;finish(this, m, 'struck ' + trHit.ac.id);
        note(this, 'hit', 'A missile bursts ' + trHit.d + ' m from the transport ' + trHit.ac.id + ' (' + m.fuze + '): ' + trHit.flown + ' fragments into it, ' + trHit.strikes + ' strikes.', p);
      } else if (!p.selfDestruct) {
        /* (a fuze that saw the ground bursts a few metres over it: the missile has gone to the ground all the same) */
        if (p.z - g < 1 || p.fuze === 'ground') HM.stats.ground++;
        finish(this, m, near.length ? 'a near miss on ' + near[0].callsign : jets.length ? 'a near miss on ' + jets[0].q.callsign : trs.length ? 'a near miss on ' + trs[0].ac.id : p.fuze === 'ground' ? 'the ground, its fuze seeing it' : p.z - g < 1 ? 'the ground' : 'struck something');
      }
    }
    return r;
  };

  /* ---- the crews' flares, warnings and breaks -------------------------------------------------------------------- */

  /* A pair out of the dispensers: out to the side and down from each, on the aircraft's own way. */
  function release(sim     , h     ) {
    const H = sim.heat, spec = DISPENSERS[h.kind], cm = h.cm, D = HM.decoy;
    if (!spec || cm.left < spec.from.length) return false;
    const gz = sim.rotorBase(h), vx = DM.cos(h.angle) * h.speed, vy = DM.sin(h.angle) * h.speed, vz = h.vz || 0;
    for (const at of spec.from) {
      const side = at[1] < 0 ? -1 : 1, p = RZ.toWorld(h, gz, at), q = RZ.toWorld(h, gz, [at[0], at[1] + side * .7, at[2] - .7]);
      const ox = q.x - p.x, oy = q.y - p.y, oz = q.z - p.z, l = Math.hypot(ox, oy, oz) || 1;
      H.decoys.push({ id: H.nextDecoy++, x: p.x, y: p.y, z: p.z, vx: vx + ox / l * D.out, vy: vy + oy / l * D.out, vz: vz + oz / l * D.out,
        born: sim.time, from: h.id, team: h.team, down: false });
    }
    cm.left -= spec.from.length;HM.stats.decoys += spec.from.length;
    return true;
  }
  /* The flares in the air: drag to their falling speed, gravity, and on the ground they burn on where they land. The drag
     is the air's on the pellet, k v^2 against its way (k = rho Cd A / 2m, 1/m): a helicopter's flare k = g / 20^2, so that
     it falls at most 20 m/s; a jet's cartridge brings its own k. Thrown out at the speed of the aircraft it left, it
     loses it in the first second: from 180 m/s with k 0.013 it is at 54 m/s after one. */
  function stepDecoys(sim     , dt        ) {
    const H = sim.heat, D = HM.decoy, kd = 9.81 / (D.fall * D.fall);
    let w = 0;
    for (const d of H.decoys) {
      if (sim.time - d.born > (d.burn ?? D.burn)) continue;
      const x0 = d.x, y0 = d.y, z0 = d.z;
      if (!d.down) {
        /* the drag is the air's, so against the flare's way through the air: the battle's one wind where it is (sward.js
           windAt, the canopies' and the rounds' too); in still air its way over the ground */
        const g0 = ground(sim, d.x, d.y), W = sim.windAt ? sim.windAt(d.x, d.y, Math.max(.5, d.z - g0), sim.time) : null;
        const wx = W ? W.x || 0 : 0, wy = W ? W.y || 0 : 0, wz = W ? W.z || 0 : 0;
        const rx = d.vx - wx, ry = d.vy - wy, rz = d.vz - wz;
        const v = Math.hypot(rx, ry, rz), f = Math.max(0, 1 - (d.k ?? kd) * v * dt);
        d.vx = wx + rx * f;d.vy = wy + ry * f;d.vz = wz + rz * f - 9.81 * dt;
        d.x += d.vx * dt;d.y += d.vy * dt;d.z += d.vz * dt;
        const g = ground(sim, d.x, d.y);
        if (d.z <= g + .1) { d.z = g + .1;d.down = true;d.vx = 0;d.vy = 0;d.vz = 0; }
      }
      smokeOf(sim, d, x0, y0, z0, dt);
      H.decoys[w++] = d;
    }
    H.decoys.length = w;
  }

  /* (Flares 7.43.5) The smoke a flare leaves: what it burns to is mostly smoke, laid where its flame was this step (the
     battle's one smoke aloft, aloft.ts), as fast as it burns: its cartridge's smoke over its burn, by how hard it burns
     now (its light's share of its full). */
  function smokeOf(sim     , d     , x0        , y0        , z0        , dt        ) {
    const AL = root.CinderAloft, D = HM.decoy, C = d.kind ? FLARES[d.kind] : null, kg = C ? C.smoke : D.smoke;
    if (!AL) return;
    const s = decoyLight(d, sim.time) / (d.bright ?? D.bright);
    if (s > 0) AL.lay(sim, d, 'flare', x0, y0, z0, d.x, d.y, d.z, kg * 1000 / (d.burn ?? D.burn) * s * dt, dt);
  }
  /* Committed: the last of an approach, the lift and the first of the way out, a gunship's run in to its target and its
     break away. */
  function committed(sim     , h     )          {
    const C = HM.crews, cm = h.cm;
    if (h.state === 'APPROACH' && h.lz) return Math.hypot(h.lz.x - h.x, h.lz.y - h.y) < C.approach;
    if (h.state === 'LIFTING') return true;
    if (h.state === 'ATTACK') return !h.attack || Math.hypot(h.attack.x - h.x, h.attack.y - h.y) < C.run;
    if (h.breakUntil != null && sim.time < h.breakUntil) return true;
    if (cm.liftFrom && Math.hypot(cm.liftFrom.x - h.x, cm.liftFrom.y - h.y) < C.out) return true;
    return false;
  }
  /* Does this crew know of that missile now, and how. One rule for every aircraft, a helicopter's crew and a jet's pilot:
     - 'warner': a warner (a gunship's; the jets' that have one, HM.jetCrews.warner) sees its motor burning near, with a
       clear line;
     - 'wingman': an aircraft of his side near enough has called it, and says so on the net;
     - 'eyes': one of the crew sees it himself: the launch where it was (its flash and smoke, the first second and a half,
       out to C.see) or its trail where it is now (out to C.trail), inside the useful field round where he is looking
       (pilot-look.ts sees: the battle's one look, Eyes out), with nothing between. A man the battle keeps no look for (a
       helicopter's gunner or engineer, or every seat with the look switched off) sees by his seat's field (HM.seats); a
       jet's pilot with no look by his canopy's (HM.jetCrews.canopy).
     (Hot metal 7.37.8 on Eyes out 7.37.11: the jets' separate look and their cone are gone; this is the one seeing rule.) */
  function seen(sim     , o     , m     , rotor         )                {
    const C = HM.crews, J = HM.jetCrews, mp = m.p, age = sim.time - m.born;
    let eye                                     , warner         , A      = null;
    if (rotor) { eye = { x: o.x, y: o.y, z: sim.rotorBase(o) + 1.8 }; warner = o.type.role === 'gunship'; }
    else {
      const Pl = o.af && o.af.pilot;
      if (Pl && (Pl.out || Pl.dead)) return null;
      A = FL().axes(o.angle || 0, o.pitch || 0, o.roll || 0); const W = FL().WING[o.model] || FL().WING.hog;
      const e = FL().toWorld({ x: o.x, y: o.y, z: o.z }, A, W.eye);
      eye = { x: e[0], y: e[1], z: e[2] }; warner = !!J.warner[o.model];
    }
    if (warner && age < m.K.sustain[1] && Math.hypot(mp.x - eye.x, mp.y - eye.y, mp.z - eye.z) < C.warner) {
      if (sim.time >= (m.lineAt?.[o.id] ?? -1)) { (m.lineAt ||= {})[o.id] = sim.time + .2;(m.lineOk ||= {})[o.id] = sim.rotorLine(eye, { x: mp.x, y: mp.y, z: mp.z }); }
      if (m.lineOk[o.id]) return 'warner';
    }
    for (const id of m.called) {
      if (id === o.id) continue;
      const w = (sim.aircraft || []).find((x     ) => x.id === id) || (sim.rotorById ? sim.rotorById(id) : null);
      if (w && w.team === o.team && Math.hypot(w.x - o.x, w.y - o.y) < J.mate) return 'wingman';
    }
    /* the eyes: the launch where it was, or the missile where it is when it is near */
    const launch = age < 1.5, at = launch ? m.at : { x: mp.x, y: mp.y, z: mp.z };
    const d = Math.hypot(at.x - eye.x, at.y - eye.y, at.z - eye.z);
    if (d > (launch ? C.see : C.trail) || d < 1) return null;
    const PL = PLk(), pt = { x: at.x, y: at.y, z: at.z + 1 };
    let looking         ;
    if (rotor) {
      const brg = DM.atan2(at.y - o.y, at.x - o.x) - o.angle, off = DM.atan2(DM.sin(brg), DM.cos(brg));
      looking = o.crew.some((c     , i        ) => {
        if (c.out) return false;
        const by = PL && PL.sees ? PL.sees(sim, o, i, pt) : null;
        if (by != null) return by;
        const fld = c.role === 'commander' || c.role === 'pilot' || c.role === 'operator' ? HM.seats[c.seat && c.seat[1] > 0 ? 'right' : 'left'] : HM.seats[c.role];
        return !!fld && off >= fld[0] && off <= fld[1];
      });
    } else {
      const by = PL && PL.sees ? PL.sees(sim, o, 0, pt) : null;
      looking = by != null ? by : canopySees(o, A, eye, pt);
    }
    if (!looking) return null;
    return sim.rotorLine(eye, pt) ? 'eyes' : null;
  }
  /* A jet pilot's eyes with no look kept for him: inside his canopy's field (HM.jetCrews.canopy), the bearing and the
     angle below his horizon taken in the airframe's own axes (A: forward, starboard, up), so a bank shows him the ground
     on the low side. */
  function canopySees(o     , A     , eye                                     , pt                                     )          {
    const K = HM.jetCrews.canopy[o.model] || HM.jetCrews.canopy.hog, d = [pt.x - eye.x, pt.y - eye.y, pt.z - eye.z];
    const f = d[0] * A.F[0] + d[1] * A.F[1] + d[2] * A.F[2], r = d[0] * A.R[0] + d[1] * A.R[1] + d[2] * A.R[2], u = d[0] * A.U[0] + d[1] * A.U[1] + d[2] * A.U[2];
    const az = Math.abs(DM.atan2(r, f)), el = DM.atan2(u, Math.hypot(f, r));
    if (az > K[0]) return false;
    const c = Math.max(0, DM.cos(az));
    return el >= -(K[2] + (K[1] - K[2]) * c * c);
  }
  /* A warning: a salvo, a break where it can, and the word to the escorts onto where it came from. */
  function warn(sim     , h     , m     ) {
    const C = HM.crews, cm = h.cm, H = sim.heat;
    HM.stats.warned++;
    if (!onGround(h) && h.state !== 'FALLING' && h.state !== 'DOWN') { cm.salvo = C.salvo[0];cm.salvoNext = sim.time;HM.stats.salvoes++; }
    const close = h.state === 'APPROACH' && h.lz && Math.hypot(h.lz.x - h.x, h.lz.y - h.y) < C.noBreak;
    if (!onGround(h) && h.state !== 'LIFTING' && h.state !== 'FALLING' && !close) {
      h.evade = { until: sim.time + C.breakFor, at: { x: m.p.x, y: m.p.y } };HM.stats.breaks++;
    }
    if (sim.rotorSay) sim.rotorSay(h, h.type.role === 'gunship' ? 'Missile warning: flares, breaking.' : 'Missile launch: flares' + (h.evade ? ', breaking.' : '.'));
    note(sim, 'warn', h.callsign + ': missile launch' + (h.evade && h.evade.until > sim.time ? ', breaking toward it.' : '.'), m.at);
    /* the launch point to the gunships, once a missile */
    if (!m.toldEscorts && sim.rotorCall) {
      m.toldEscorts = true;
      for (const g of sim.rotors) {
        if (g.team !== h.team || g.type.role !== 'gunship' || !live(g) || g.state === 'FALLING') continue;
        sim.rotorCall(g, { x: m.at.x, y: m.at.y, label: 'the launch point', by: h.callsign });
      }
    }
    void H;
  }
  function crews(sim     ) {
    const H = sim.heat, C = HM.crews;
    for (const h of sim.rotors || []) {
      if (!live(h) || h.state === 'FALLING') continue;
      const spec = DISPENSERS[h.kind];
      if (!spec) continue;
      const cm = h.cm || (h.cm = { stock: spec.stock, left: spec.stock, next: 0, salvo: 0, salvoNext: 0, liftFrom: null });
      if (h.state === 'LIFTING' && !cm.liftFrom) cm.liftFrom = { x: h.x, y: h.y };
      if (h.state === 'APPROACH' || onGround(h)) cm.liftFrom = null;
      const low = !onGround(h) && h.h > 3;
      /* a salvo under way */
      if (cm.salvo > 0 && sim.time >= cm.salvoNext) { if (low) release(sim, h);cm.salvo--;cm.salvoNext = sim.time + C.salvo[1]; }
      /* the pass, while committed, low, with more than the reserve left */
      else if (H.briefed[h.team] && low && h.h < C.low && cm.left > cm.stock * C.keep && sim.time >= cm.next && committed(sim, h)) {
        if (release(sim, h)) { cm.next = sim.time + C.pass;if (!cm.passing) { cm.passing = true;note(sim, 'pass', h.callsign + ' starts its flares.', h); } }
      } else if (cm.passing && !committed(sim, h)) cm.passing = false;
      /* warnings: the missiles this crew sees, called after the crew takes to see and say it */
      for (const m of H.missiles) {
        if (m.team === h.team || m.called.has(h.id)) continue;
        /* (what a crew has once seen it knows, as a jet's pilot does: their eyes may move on while they call it) */
        if (!m.sight.has(h.id)) {
          const how = seen(sim, h, m, true);
          if (!how) continue;
          const busy = h.state === 'APPROACH' || h.state === 'LIFTING' || h.state === 'ATTACK' ? C.busy : 1;
          const after = how === 'warner' ? C.warnAfter : how === 'wingman' ? HM.jetCrews.radio : (C.call[0] + C.call[1] * (1 - (h.skill ?? .7))) * busy;
          m.sight.set(h.id, sim.time + after); (m.how ||= {})[h.id] = how; (m.knewAt ||= {})[h.id] = sim.time;
        }
        if (sim.time >= m.sight.get(h.id)) { m.called.add(h.id);warn(sim, h, m); }
      }
    }
  }

  /* ---- (Hot metal 7.37.8) the jets' crews ---------------------------------------------------------------------------- */

  /* Flares out of a jet's dispensers, `n` at a time from each in turn: thrown down and outward from where each sits, at
     the jet's own velocity and the cartridge's push. */
  function releaseJet(sim     , p     , n        )          {
    const H = sim.heat, spec = DISPENSERS[p.model], cm = p.cm, C = spec && FLARES[spec.flare || ''];
    if (!spec || !C || cm.left < n) return false;
    const A = FL().axes(p.angle || 0, p.pitch || 0, p.roll || 0), o = { x: p.x, y: p.y, z: p.z }, F = p.fm;
    for (let i = 0; i < n; i++) {
      const at = spec.from[(cm.k++) % spec.from.length], side = at[1] < 0 ? -1 : at[1] > 0 ? 1 : 0;
      const w = FL().toWorld(o, A, at), q = FL().toWorld(o, A, [at[0], at[1] + side * .7, at[2] - .7]);
      const ox = q[0] - w[0], oy = q[1] - w[1], oz = q[2] - w[2], l = Math.hypot(ox, oy, oz) || 1;
      H.decoys.push({ id: H.nextDecoy++, x: w[0], y: w[1], z: w[2], vx: F.vx + ox / l * C.out, vy: F.vy + oy / l * C.out, vz: F.vz + oz / l * C.out,
        born: sim.time, from: p.id, team: p.team, down: false, k: C.k, bright: C.bright, burn: C.burn, kind: spec.flare });
    }
    cm.left -= n; HM.stats.decoys += n; HM.jetStats.flares += n;
    return true;
  }
  /* The pull-off over the threat: the bombs gone and the jet's hot tail to the ground it attacked, until it is away (the
     low pass's run on over the target and its climbing break, the dive's pull-out and its climb). */
  function offTarget(sim     , p     )          {
    const R = p.run, T = p.aim, J = HM.jetCrews;
    if (!R || !T || Math.hypot(p.x - T.x, p.y - T.y) > J.out) return false;
    const ph = R.phase;
    return ph === 'RELEASE' || ph === 'OVER' || ph === 'PULL' || ph === 'OFF' && sim.time - R.at < J.offS;
  }
  /* the pilot's own training (aircrew.ts), or the jet's figure for him when he has not been made */
  function skillOf(sim     , p     )         {
    const AC = ACr(), per = AC ? AC.personOf(sim, p, 0) : null;
    return clamp(per && per.training != null ? per.training : p.skill ?? .7, 0, 1);
  }
  /* Warned: a salvo, and the break (passes.ts flies it): toward the missile's side, across its line, as hard as the type
     will turn and his training lets him pull; the call on the net. */
  function warnJet(sim     , p     , m     , how        ) {
    const C = HM.crews, J = HM.jetCrews, cm = p.cm, W = FL().WING[p.model] || FL().WING.hog, sk = skillOf(sim, p);
    HM.stats.warned++; HM.jetStats.warned[how] = (HM.jetStats.warned[how] || 0) + 1;
    cm.salvo = C.salvo[0]; cm.salvoNext = sim.time; HM.stats.salvoes++; HM.jetStats.salvoes++;
    const psi = DM.atan2(p.fm.vy, p.fm.vx), los = DM.atan2(m.p.y - p.y, m.p.x - p.x), side = FL().wrap(los - psi) >= 0 ? 1 : -1;
    if (!p.evade || sim.time > p.evade.until) {
      p.evade = { until: sim.time + J.breakFor, missile: m.id, at: { x: m.p.x, y: m.p.y, z: m.p.z }, side, n: W.nMax * (J.pull[0] + (J.pull[1] - J.pull[0]) * sk), V: p.speed, by: how, t: sim.time };
      HM.stats.breaks++; HM.jetStats.breaks++;
    }
    const mission = sim.missionById && p.mission != null ? sim.missionById(p.mission) : null;
    const words = (how === 'warner' ? 'MISSILE WARNING' : how === 'wingman' ? 'MISSILE, MISSILE, YOUR SIX' : 'MISSILE LAUNCH') + ', FLARES, BREAKING ' + (side > 0 ? 'RIGHT.' : 'LEFT.');
    if (mission && sim.airCall) sim.airCall(mission, words, 'flash');
    note(sim, 'warn', (p.callsign || p.id) + ': ' + (how === 'warner' ? 'his warner sees the missile' : how === 'wingman' ? 'his wingman calls the missile' : 'he sees the launch') + '; flares, breaking ' + (side > 0 ? 'right.' : 'left.'), m.at);
  }
  function jetCrews(sim     , dt        ) {
    const H = sim.heat, C = HM.crews, J = HM.jetCrews;
    for (const p of sim.aircraft || []) {
      if (!p.fm || p.gone) continue;
      jetHeat(sim, p, dt);
      const spec = DISPENSERS[p.model];
      if (!spec || !spec.flare) continue;
      const af = p.af, cm = p.cm || (p.cm = { stock: spec.stock, left: spec.stock, next: 0, salvo: 0, salvoNext: 0, k: 0, passing: false });
      /* nobody at the switches: on its wheels, lost, or its pilot gone or out */
      if (p.fm.gnd || p.eject || af && (af.lost || af.pilot.out || af.pilot.dead)) continue;
      if (cm.salvo > 0 && sim.time >= cm.salvoNext) { releaseJet(sim, p, spec.per || 2); cm.salvo--; cm.salvoNext = sim.time + C.salvo[1]; }
      else if (offTarget(sim, p) && cm.left > cm.stock * J.keep && sim.time >= cm.next) {
        if (releaseJet(sim, p, spec.per || 2)) { cm.next = sim.time + J.every; if (!cm.passing) { cm.passing = true; note(sim, 'pass', (p.callsign || p.id) + ' starts its flares off the target.', p); } }
      } else if (cm.passing && !offTarget(sim, p)) cm.passing = false;
      /* warnings: each missile this pilot comes to know of, after the time it takes him (a warner's half second; his own
         eyes' seeing and saying, slower when he is busy on his run; a wingman's call over the radio) */
      for (const m of H.missiles) {
        if (m.team === p.team || m.called.has(p.id)) continue;
        /* (what he has once seen he knows: his eyes may move on while he takes it in and keys the radio) */
        if (!m.sight.has(p.id)) {
          const how = seen(sim, p, m, false);
          if (!how) continue;
          const busy = p.run && /RUNIN|DIVE|RELEASE/.test(p.run.phase) ? C.busy : 1;
          const after = how === 'warner' ? C.warnAfter : how === 'wingman' ? J.radio : (C.call[0] + C.call[1] * (1 - skillOf(sim, p))) * busy;
          m.sight.set(p.id, sim.time + after); (m.how ||= {})[p.id] = how; (m.knewAt ||= {})[p.id] = sim.time;
        }
        if (sim.time >= m.sight.get(p.id)) { m.called.add(p.id); warnJet(sim, p, m, m.how[p.id]); }
      }
    }
  }

  /* ---- the engine's systems --------------------------------------------------------------------------------------- */

  if (root.CinderEngine) {
    /* (Hot metal 7.37.8: a jet flying in the battle's sky brings the heat with it, its flares, its light and its pilot's
       doctrine, so a battle with a jet in it has the heat from the step that jet first flies) */
    const jetFlying = (sim     ) => !!sim.aircraft && sim.aircraft.some((p     ) => p.fm && !p.fm.gnd && !p.gone && HM.jet.types[p.model]);
    root.CinderEngine.system({
      name: 'heat.crews',
      reads: ['rotors', 'aircraft', 'airborne', 'heat'], writes: ['heat', 'rotors', 'aircraft'],
      phase: 'start',
      /* (and while a flare still burns or a missile flies: a jet lost and gone from the sky leaves its last flares falling
         and alight, and a seeker in the air still sees them move) */
      when: (sim     ) => HM.on === true && (sim.heat ? !!sim.rotors && sim.rotors.length > 0 || !!sim.aircraft && sim.aircraft.length > 0 ||
        !!sim.airborne && !!sim.airborne.aircraft && sim.airborne.aircraft.length > 0 || sim.heat.decoys.length > 0 || sim.heat.missiles.length > 0 : jetFlying(sim)),
      run(sim     , dt        ) { if (!sim.heat) sim.heatOn(); crews(sim);jetCrews(sim, dt);transportHeat(sim, dt);stepDecoys(sim, dt); },
    });
    root.CinderEngine.system({
      name: 'heat.guide',
      reads: ['heat', 'rotors', 'aircraft', 'airborne', 'objects', 'trees', 'fires'], writes: ['projectiles', 'heat', 'aircraft', 'airborne'],
      phase: 'start', after: ['heat.crews'],
      when: (sim     ) => HM.on === true && !!sim.heat && sim.heat.missiles.length > 0,
      run(sim     , dt        ) { guide(sim, dt); },
    });
  }

  root.CinderHeat = { model: HM, KINDS, DISPENSERS, FLARES, scene, look, shows, decoyLight, work, bandShare, radiant, refLight, jetHeat, nozzlesOf,
    gurney, delayOf, fuze, warheadOn, warheadOnJets, warheadOnTransports, belt, transportHeat, outlineOf, releaseJet, seen, offTarget, skillOf, stepDecoys,
    efficacy, flameColour, decoyCandela };
  if (typeof module !== 'undefined') module.exports = root.CinderHeat;
})(typeof globalThis !== 'undefined' ? globalThis : this);

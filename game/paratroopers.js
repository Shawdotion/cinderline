/* GENERATED from src/paratroopers.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Putting men onto ground nobody is holding, by dropping them out of an aeroplane.

   Everything else in this simulation arrives by walking or by lorry, which means it arrives from a direction the other
   side is expecting. An airborne insertion is the one way a force can appear somewhere it has no business being (behind
   the position, on the flank, on the objective itself), and the reason it is not simply better than walking is
   everything that happens between the aircraft and the ground.

   (Green light 7.354) All of it is now flown. The first version moved a dot along a line and let men down at a set
   speed; this one has an aircraft, air, cloth and a landing, and what a drop costs comes out of those.

     THE RUN-IN    A transport of the battle's own (the Stork, wings-lift.ts) flown by its crew along a line over the
                   ground, at its dropping speed with half flap, as low as the ground under the run allows. Its
                   navigator has flown the jump beforehand through the wind his met message gives him (air.ts met), so
                   the green light comes on at the point from which the middle of the stick comes down on the mark.
                   The wind he was told and the wind there is are not the same wind, and that is the miss.
     THE DOOR      Men go from the two troop doors, a second apart from each door and the doors half a second apart,
                   each with the aircraft's own speed and a step out sideways. A stick of ten is strung along three
                   hundred metres of ground. They do not land together and they were never going to.
     THE OPENING   The static line pays out, the canopy streams, fills and takes his weight (canopies.ts): three to
                   five seconds and forty to sixty metres gone before he is under it, which is why a drop has a least
                   height. A free-faller falls to the height his altimeter is set for and pulls; if he cannot, his
                   automatic opener does it lower down.
     THE DESCENT   Under a round he goes where the air goes; he can slip a little, away from another canopy and into
                   the wind before he lands. Under a wing or a steerable round he flies to his mark: down the wind to
                   where his last run begins, turns to burn off height he does not need, into the wind, and the wing's
                   brakes down as the ground comes up. A man under a canopy cannot take cover and cannot shoot, and
                   everybody can see him.
     THE LANDING   He meets the ground at the speed his canopy and the wind have given him, and how much of that his
                   legs feel is how far they stop him over: a landing fall spreads it over most of a metre, a stiff
                   one over a hand's breadth. With the ground going by, his feet take what their grip on it can pass
                   of that speed as well, and the rest of it is a slide. The speed felt goes to the battle's one law
                   for a body meeting the ground (S.fallModel, rotors.ts). What shortens the fall is what shortens it
                   for a real jumper: what he was taught, what is strapped to him, the ground going by, going
                   backwards, not seeing it come. What he comes down on is the battle's own ground: a slope, water, a
                   tree's crown that keeps his canopy, a roof he comes off again, a wall.
     THE DRAG      A canopy still full of wind pulls. Where that is more than the ground holds him by, he is dragged
                   (the battle's own slide, blast-throw.ts) until he frees a riser or it spills.
     THE RALLY     Free of the canopy, out of the harness, weapon out of its case, pack on: each takes its seconds by
                   his hands. He can fight once the weapon is out and move once the pack is on, and then he goes to
                   his section.

   A man in the air is a battle soldier the whole way down: his hit boxes are where he is, which is up (u.perchZ, as
   any man up on something), so being shot under a canopy is the same event as being shot anywhere else. A man killed in
   the air comes down under his canopy all the same.

   Every figure that is not a rig's own is EST. The only seeded variation is in named things a man does differently
   each time: how hard he steps out, how closely he follows the man in front, how well he judges the ground. */
(function (root     ) {
  'use strict';
  const { Simulation: S, clamp } = CinderSim, P = S.prototype;
  const DM = root.CinderDMath, C = root.CinderCanopies;
  const baseSetup = P.setup, baseThink = P.thinkUnit, baseShoot = P.shoot, baseMovement = P.movementFactor;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const wrapPi = (a        )         => ((a + PI) % TAU + TAU) % TAU - PI;
  const lerp = (a        , b        , t        )         => a + (b - a) * t;
  /* a number from 0 to 1 that is the same for the same battle, thing and man: for what a man does his own way */
  const hash = (s        )         => {
    let n = 2166136261;
    for (let i = 0; i < s.length; i++) { n ^= s.charCodeAt(i); n = Math.imul(n, 16777619); }
    n ^= n >>> 15; n = Math.imul(n, 0x2c1b3c6d); n ^= n >>> 12; n = Math.imul(n, 0x297a2d39); n ^= n >>> 15;
    return n >>> 0;
  };
  const rnd = (sim     , tag        , id     )         => hash((sim.operationSeed || sim.seed || 1) + ':' + tag + ':' + id) / 4294967296;
  const AA = ()      => root.CinderAir;

  const AIR      = {
    on: true,
    /* ---- the run ------------------------------------------------------------------------------------------------ */
    altitude: 150,                // m over the drop zone for a static-line drop: 500 ft, a combat drop's height
    clearance: 120,               // m the run keeps over the highest ground under it
    /* (At a word) a height asked for by hand (requestDrop's o.height) is kept between these (m): no transport is flown
       along a run lower than a tall tree, and the highest is the high opening's own, where the oxygen's figures end */
    askedLow: 30, askedHigh: 7600,
    ias: 67,                      // m/s on the dial: 130 knots, a transport's speed for dropping men
    overStall: 1.2,               // and never less than this over its stall as it is loaded, with the flap set
    flap: .5,                     // the flap's share on the run
    fuel: 8000,                   // kg in its tanks over the battle
    runInFrom: 2400,              // m before the green light that the run begins: 36 s at that speed
    bank: 25 * DEG, L1: 600,      // the most its crew bank on the run, and how far ahead on the line they steer for (m)
    trail: 610,                   // m between aircraft in trail: 2,000 ft
    seats: 64,                    // jumpers one aircraft takes
    /* A jumper as the loadmaster counts him and as the navigator works his fall, before anybody is weighed (kg, with
       his rig): the battle's own men come to 121 kg with their fighting loads (101 for a light rifleman to 179 for
       the man with the gun and its belts, measured over sticks of thirty), and a rig is some 24 more. A standard man
       lighter than the men who jump has the release point too far up the wind: he would have hung in it longer. */
    manKg: 145,
    climbOut: 300, awayV: 1.5,    // after the last man: this much higher, at this over its clean stall
    away: 1500,                   // m past the map's edge before it is out of the battle
    fly: true,                    // flown by its forces (off: moved along its line, as the first version was)
    /* ---- the doors ------------------------------------------------------------------------------------------------
       where a man leaves, from the aircraft's middle (m back, out to the side, down), and his step out (m/s); the time
       between men: a second a door and the two doors half a second apart; a free-fall team goes off the ramp close on
       each other's heels, to be together in the air, each as the man in front drops clear of the ramp (Long way down:
       they had gone a third of a second apart, and every man met the one in front a second out, as men leaving at the
       aircraft's speed must: the man in front has had a third of a second to fall half a metre; in .85 s he has
       fallen 3.5 m, twice his height); a load is pushed off
       it a second after the last. (Brought down 7.363) An aircraft the forces fly has its doors and its ramp where its
       drawing has them (at: in its body's reference axes, x forward from the wing's quarter chord, y to starboard, z
       down, m; stork-model.ts draws the doors there and cuts the ramp out of the skin there): the paratroop doors' middle
       just ahead of the ramp's hinge, a man's middle as he goes, half a metre over the cabin floor's 1.37 m under the
       axis; a free-faller off the ramp's lip, let down level 3 m behind its hinge; a load's middle on the ramp's rollers.
       The old offsets from the aircraft's middle stay for an aircraft flown along its line. */
    door: { back: 5.5, side: 2.2, down: 1.1, out: 1.8, at: [-4.35, 2.2, 0.35] }, stickInterval: .5,
    ramp: { back: 10.5, down: 1.4, out: 1.2, at: [-8.25, 0, 0.4], load: [-8.4, 0, 0.75] }, rampInterval: .85, loadInterval: 1,
    /* how far up the wind of their mark a free-fall team's canopies are planned to open, as a share of what the wind
       will carry them coming down; the most of that which may lie toward the other side's base, as a share of the way
       there; the margin inside the battle's edge (m) */
    upwind: .5, toward: .25, inside: 200,
    follow: .12,                  // how unevenly men follow each other out, as a share of the interval
    section: 8,                   // men to a section made for a drop
    /* ---- free fall -------------------------------------------------------------------------------------------------
       the height over the drop zone they leave at (12,000 ft: the most without oxygen), the height they pull at
       (2,500 ft), the height the automatic opener fires at if a man has not, and his reach for the handle (s) */
    halo: { altitude: 3700, pull: 760, floor: 380, wait: .6, men: 8 },
    /* (Long way down) high opening: the height over the drop zone they leave at (m: 25,000 ft, on oxygen), the count
       before the pull (s), the share of the whole carry (the wind's and their wings' own) the release point uses (the
       rest is height in hand at the far end, whatever the wind turns out to be), the height over the drop zone below
       which a man leaves the stack whatever height he has (m), how far behind the man in front a man in the stack keeps
       (m) and over how far he closes on his line when off it (m), what their cold-weather dress lets through of the
       air's chill (a share of a uniform's, EST), and the steps the navigator works the descent in (m) */
    haho: { altitude: 7600, wait: 4, margin: .8, breakOff: 300, gap: 25, line: 80, suit: .5, band: 50, run: 300 },
    drogueFall: 3,                // s a drogue rig (the D-6) falls steadied before its main is let go
    /* ---- under the canopy ----------------------------------------------------------------------------------------- */
    lower: 60, lowerLine: 4.6,    // the height he lets his pack down at, and the line it hangs on (m)
    /* from the soles of his boots to where his risers leave his shoulders (m). The flight's point is his harness
       (canopies.ts: a rig's length is from the harness to the canopy), so his feet are this far under it: it is his
       feet that meet the ground, a roof, a tree. */
    hang: 1.4,
    faceWind: 40,                 // the height under a round at which he sets himself for the landing (m)
    apart: 18,                    // m from another canopy inside which he slips away from it
    /* ---- (Long way down) what goes wrong ---------------------------------------------------------------------------
       How square a man steps out of a door: the most turn he takes with him (rad/s) with no teaching, and with a
       free-fall rig at the pull; the share of it a man taught to leave takes off; how fast he kicks out of twists
       (rad/s, nobody taught to the best); and the twist past which his risers and toggles are locked (rad). */
    exit: { spin: 6, pull: 5, taught: .8, kick: [.5, 2.4], lock: PI / 2 },
    /* His reserve: the count he was taught to look up at (s; a man never taught takes as long again), how much faster
       than his canopy should bring him down he must be coming down (a share over it, more again for a man not taught)
       and for how long (s) before he throws it out, and the height below which he no longer does (m). */
    reserve: { count: 4, fast: .4, feel: 1.5, low: 12 },
    /* Men touching in the air: how near they must be to be looked at (m), how near two bodies are when they meet (m
       across), how fast a man on another's canopy runs off it (m/s, nobody taught to the best), how fast the cloth's
       slope takes him at its edge (m/s), and how long two men who have met are left apart before they can meet
       again (s). */
    touch: { near: 40, body: .7, run: [.2, 1.6], slide: 1.2, again: 2 },
    /* a wing, by his hands: the height his last run begins at, the height to spare above which he turns it off, the
       turns' reach across the wind, how near a point counts as reached, the flare's height and time, the most toggle
       he flies with, how he leads a turn (rad of error for full toggle, s of his turning counted against it), the
       most brake on the run in and the overshoot that asks for it (m), how long his sense of the wind takes (s), and
       how far out his judgement of the flare's height can be with no skill at all (m) */
    wing: { final: 60, low: 8, hold: 40, sweep: 60, near: 22, flare: 5.4, flareTime: 1.3, toggle: .7, lead: .6, damp: .5, brake: .6, spill: 40, feel: 4,
      spacing: 12, judge: 2.4 },
    /* ---- the landing -----------------------------------------------------------------------------------------------
       how far a man's body stops him over (m): the fall law's own man landing on his feet (ref), a stiff landing, a
       landing fall done well; the share of the landing his legs are left with in a fall done well, the rest handed on
       to his calf, his thigh, his seat and his back in turn (share); and how much of a landing fall a limp body makes
       (a share). His best landing fall: the least
       he does with no skill (base; what he was taught counts from there, most of it learnt early); less by his kit
       over his body's mass [from, over, at most] and by not seeing the ground (a share). How far off his best he is
       this time (spread: most landings near it, a few a long way off), wider with the ground going by [from m/s, over,
       by at most] and wider again going backwards (a share). Snow under him adds its depth's share to the distance,
       up to half a metre of it. What he comes down on that is not the ground takes its share of the fall. */
    fall: { ref: .35, stiff: .18, roll: .8, share: .5, limp: .3, base: .35, load: [.5, .8, .5], dark: .3, spread: .25, drift: [4, 8, .6], back: .5, snow: .6,
      onto: .4, roof: .4, branches: .5 },
    /* what goes down his lowering line: his pack, what is on his back, and a weapon heavier than this in its case (kg).
       A rifle stays strapped to his side. */
    weaponCase: 6,
    deep: 1.3,                    // m of water he lands in rather than on the ground under it
    /* Water he could not stand in within this far of the drop zone (m), and the stick jumps in life preservers, as the
       jumpmaster's check has it: a man who comes down in it in his kit otherwise has his kit to get out of first. */
    vests: 1000,
    /* a canopy on the ground in a wind: the share of its drag it still shows standing on its edge, the share of the
       wind's pressure that holds the cloth up, the angle his risers rise at to it (it pulls him along and a little
       up, off the ground that holds him), the ground speed past which he cannot run or roll a landing out, and the
       drag of its cloth sinking flat through still air */
    ground: { area: .5, lift: .15, rise: 20 * DEG, runOut: 2.5, sheet: 1.2 },
    /* a tree's crown keeps a canopy: how much of his lines are left hanging free (a share), how high his feet are over
       the ground under his harness (m), the share of his speed the branches leave him, from how high he lets go and
       drops (m, less his arms' reach), what getting set
       to climb down takes (s) and how fast he comes down his reserve (m/s) */
    tree: { look: 45, slack: .6, brake: .5, drop: 2.0, reach: .7, quick: 6, rig: 45, climb: .25 },
    /* (Long way down) a power line (power-grid.ts): how high over the ground a man is looked at against the grid's
       spans (m: the primary hangs at 9 to 11 m, a canopy's lines are 8 to 9 m long); how wide a man is against a wire
       as he comes down, and in the position taught for wires below him (feet and knees together, elbows in, hands in
       front of his face: m, EST); how far he makes out a line by day and by night (m, EST: a wire is a thin thing
       against the ground); how far beside where he will come down a line must be for him to leave it be (m); how much
       longer getting down off a line takes than out of a tree (he keeps clear of the wire); and a clash of two phases:
       its current, its arc's length and how long it burns before the recloser opens (A, m, s: EST for an 11 kV
       feeder, a few kiloamperes for a few cycles) */
    wire: { look: 30, body: .3, narrow: .18, see: [150, 25], clear: 6, slow: 1.5, clash: { I: 3000, len: .6, dur: .08 } },
    /* ---- once he is down --------------------------------------------------------------------------------------------
       what each thing takes his hands, best and worst (s): a riser freed so the canopy spills, out of the harness, the
       weapon out of its case, the pack off its line and on. They add to the 22 to 48 s the rally always was. */
    tasks: { free: [2, 5], harness: [9, 20], weapon: [5, 11], pack: [6, 12] },
    rally: [22, 48],
    rallyRadius: 40,
    /* (Long way down) a man who cannot free himself from a canopy the wind holds up: the furthest from him a man of his
       side runs to collapse it (m), and how near his risers, or the cloth's edge, a hand must get to do it (m; EST) */
    help: { reach: 200, at: 2.5 },
    /* ---- who jumps with what ------------------------------------------------------------------------------------------
       by army: the static-line rig, the free-fall rig and the cargo canopies (canopies.ts RIGS) */
    rigs: {
      coalition: { line: 't11', free: 'ram', cargo: 'g12', door: 'g14' },   // the Compact: rich and standardised
      federation: { line: 'd6', free: 'ram', cargo: 'g12', door: 'g14' },    // Zarechye: the state's own, with its drogue
      legion: { line: 't10', free: 'ram', cargo: 'g12', door: 'g14' },       // the Fifth: long service on the old canopy
      militia: { line: 't10', free: 'ram', cargo: 'g14', door: 'g14' },      // the Whistle: what the war left
      meridian: { line: 'mc6', free: 'ram', cargo: 'g12', door: 'g14' },     // contractors who buy what they want
      baseline: { line: 't11', free: 'ram', cargo: 'g12', door: 'g14' },
    },
    /* a man's parachuting (experience.ts, a craft): a trained jumper's and a free-faller's as their schools leave them,
       the spread about it, a man nobody taught, and aircrew (taught the landing fall off a platform, never jumped) */
    skill: { line: .7, free: .86, spread: .24, none: .12, seat: .45 },
    /* ---- loads ---------------------------------------------------------------------------------------------------------
       what goes out under a cargo canopy, by the canopy: the battle's own heavy crate (things.ts) at this size (m) and
       mass (kg), holding this many rounds. EST: a container's bundle off the ramp under a G-12, a door bundle under a
       G-14. A side with men to drop has this many loads rigged, unless the settings say (airborneLoads). */
    loads: { g12: { kind: 'chest', l: 1.3, w: 1.1, h: 1.0, kg: 820, rounds: 4800 }, g14: { kind: 'chest', l: 1.2, w: .6, h: .5, kg: 190, rounds: 1400 } },
    /* (Long way down) a door bundle made up of what came off men over their rating: its container and straps (kg), its
       size (m), how far in front of the man it goes out (m) and how hard it is pushed (a share of his own step) */
    doorBundle: { kind: 'chest', kg: 9, l: .8, w: .5, h: .45, ahead: .8, push: 1.5 },
    /* (Long way down) dragged: how rough each ground is to a body going over it, as the slope of its bumps (EST; snow
       and water none), their spacing (m), what the knocks put into his trunk before they bruise it (J) and what a
       whole wound's worth is (J), and the speed below which his head meets them unhurt, whoever he is (m/s) */
    drag: { rough: { soil: .15, mud: .05, marsh: .05, sand: .05, hard: .05, setts: .15, boards: .05, gravel: .3, ballast: .4, pebbles: .3, rubble: .6, rock: .5 },
      pitch: 1, dose: 300, full: 1800, head: 4 },
    rigged: 2,
    /* ---- (Long way down) a vehicle on a platform ---------------------------------------------------------------------
       What goes out on one (vehicles.ts classes), and the platform under it (EST, after the Type V: its mass by its
       length, that length past the vehicle's own, its honeycomb as a share of the vehicle's mass, the honeycomb's
       stroke (m) and the height it is rigged to stop (m/s, the canopies' own rated rate when not given)); the
       extraction parachute's drag area (m^2) and the length of floor it pulls the platform along (m); what de-rigging
       takes a man (s of work, best and worst: the crew share it); and by army, its canopies: a cluster of G-11s over
       honeycomb, or one round with rockets under it that fire at its probe's length over the ground and take off this
       much speed from the load they are made for (m/s at kg). The militia have nothing that can. */
    heavy: { classes: ['utility', 'guntruck', 'recce'], platform: { base: 400, perM: 180, longer: 1.2, honey: .1, stroke: .3, deck: .15, honeyH: .45 },
      extract: 31, rail: 9, derig: [240, 720], rockets: { probe: 2.5, dv: 10.8, kg: 7160 }, near: 5,
      by: { coalition: 'g11', federation: 'prs', legion: 'g11', meridian: 'g11', baseline: 'g11' } },   // (the Whistle and the contract group: none)
    /* ---- a commander's own call (the other side's, and ours while the battle plays itself) ---------------------------------
       how often he thinks about it (s) and not before (s); a drop zone is looked for this far round what he wants (m),
       no nearer the enemy he knows of than `clear`; what each thing on it costs a point (a building, a tree, water, a
       metre of the stick that will not fit on clear ground: `short`, a
       metre of ground too steep, a metre nearer the enemy than `clear`, a metre from what he wants); he reinforces
       what he holds when the enemy is this near it (m); a load follows his men down after `loadAfter` s on the ground */
    command: { every: 5, after: 40, reach: 360, clear: 260, cost: { building: 6, tree: 1, water: 12, steep: 40, enemy: .25, far: .02, short: .06, wire: 8 }, threat: 160, loadAfter: 60 },
    /* (Brought down 7.363) the doors and the ramp: open for the run in, and after the last man out the static lines
       hauled in with their bags (s) before the doors are shut and the ramp raised; a door slides up or down in `door`
       seconds, the ramp and the door over it go in `ramp` */
    loadmaster: { haul: 18, door: 3, ramp: 12 },
    /* (Open sky 7.364) FIRING UP AT MEN IN THE AIR. How steeply a man lying on his elbows can lay a rifle (rad over the
       level, EST: about 25 degrees; on a knee or his feet, any), and how long he keeps the knee he came up to for it (s). */
    fireUp: { prone: .44, hold: 4 },
    /* (Open sky 7.364) WHAT MEETS A MAN IN THE AIR. A suspension line's width (m: nylon cord of 375 to 550 lb is 3 to
       4 mm). A round is as wide as its mass makes it: a rifle bullet weighs what about two of its own calibres cubed of
       lead do (`lead`, kg/m^3 with that shape in it: 4 g gives 5.7 mm, 9.6 g 7.6 mm, 45 g 12.7 mm). The spring of the
       lab's hand on a man it holds under his canopy (rad/s, as the hand's on a thrown body: blast-throw.ts). */
    meet: { cord: .004, lead: 21700, hand: 12 },
    /* (Open sky 7.364) HIS BODY UNDER HIS RISERS. He hangs from his risers as a pendulum of this length (m: a man about
       his shoulders, his middle a metre under them: (k^2 + d^2) / d with k 0.5 and d 1.0), and loses this share of
       critical to the air and his harness (EST); with no line holding him it is the air alone that turns him, and he
       comes round to it without swinging past (`free`, EST). `reach`: s for his hands from his reserve to his risers,
       to within 2% (a reach of 0.8 m; EST); `head`: s for his head to go back or come level; `check`: s he looks his
       canopy over once it is open, the first point of his drill (EST). His pack on its lowering line: its drag area (m^2), and how far under
       his harness point the line is made fast (m). */
    body: { L: 1.25, damp: .15, free: .7, packA: .12, packAt: .45, reach: .5, head: .4, check: 3 },
    stats: { out: 0, opened: 0, down: 0, hurt: 0, hung: 0, roofs: 0, water: 0, dragged: 0, loads: 0, gPeak: 0,
      twisted: 0, reserves: 0, cutaways: 0, collapsed: 0, onCanopy: 0, tangled: 0, struck: 0, bundled: 0, bundledKg: 0, overweight: 0, over: 0, knocks: 0, platforms: 0, bottomed: 0, derigged: 0, wires: 0, onWire: 0, clashes: 0, shocked: 0, steered: 0, snagged: 0, runDown: 0,
      laidUp: 0 /* rounds laid up at men in the air */, tooSteep: 0 /* shots a man had first to come up off the ground for */,
      linesCut: 0, clothHoles: 0, blown: 0 /* pushes of a burst's wind into a flight */, held: 0 /* men the lab's hand took in the air */ },
  };
  S.airborneModel = AIR;

  /* ---- small things ------------------------------------------------------------------------------------------------- */
  const groundOf = (sim     , x        , y        )         => (sim.heightAt && sim.map ? sim.heightAt(clamp(x, 0, sim.map.w), clamp(y, 0, sim.map.h)) || 0 : 0);
  const wetOf = (sim     , x        , y        )         => (sim.waterDepth && sim.map ? sim.waterDepth(clamp(x, 0, sim.map.w), clamp(y, 0, sim.map.h)) || 0 : 0);
  const onMap = (sim     , x        , y        )          => x >= 2 && y >= 2 && x <= sim.map.w - 2 && y <= sim.map.h - 2;
  const ableOf = (sim     , u     )          => !!u && u.alive && !u.dead && !u.incapacitated && (!sim.conscious || sim.conscious(u) !== false);
  const nameOf = (sim     , u     )         => { const p = sim.ensurePerson ? sim.ensurePerson(u) : u.person; return (p && p.name) || 'A man'; };

  /* The air where a flight is: its density, gravity, and the wind at the load and at the canopy. `met` asks for the wind
     the navigator was given in place of the wind there is. */
  const ENV      = { rho: 1.225, g: 9.80665, wx: 0, wy: 0, wz: 0, cwx: 0, cwy: 0, cwz: 0 }, WV      = { x: 0, y: 0, z: 0 };
  function airAt(sim     , f     , met          , e      )      {
    const A = AA(), t = sim.time || 0, E = e || ENV;
    if (!A) {
      const w = sim.wind || WV; E.rho = 1.225; E.g = 9.80665; E.wx = E.cwx = w.x || 0; E.wy = E.cwy = w.y || 0; E.wz = E.cwz = 0;
      return E;
    }
    E.rho = A.airOf(sim, f.z, undefined, t).rho; E.g = A.gravity ? A.gravity(f.z > 0 ? f.z : 0) : 9.80665;
    const ask = met && A.met ? A.met : A.wind, w = ask(sim, f.x, f.y, f.z, t, WV);
    E.wx = w.x || 0; E.wy = w.y || 0; E.wz = w.z || 0;
    if (f.stage >= C.FILL) { const c = ask(sim, f.cx, f.cy, f.cz, t, WV); E.cwx = c.x || 0; E.cwy = c.y || 0; E.cwz = c.z || 0; }
    else { E.cwx = E.wx; E.cwy = E.wy; E.cwz = E.wz; }
    return E;
  }
  /* how well he sees the ground: 1 by day, nothing in the dark, a night sight's share with one on */
  function seenOf(sim     , u     )         {
    const lv = sim.lightLevelAt ? sim.lightLevelAt(u) : sim.ambientLight ? sim.ambientLight() : 1, s = clamp(((lv == null ? 1 : lv) - .3) / .4, 0, 1);
    return u.nightSight ? Math.max(s, .6) : s;
  }
  /* a point near (x, y) a man can be put: rings out to 8 m */
  function freeNear(sim     , x        , y        )                           {
    const cx = clamp(x, 2.5, sim.map.w - 2.5), cy = clamp(y, 2.5, sim.map.h - 2.5);
    if (!sim.blocked || !sim.blocked(cx, cy, .35)) return { x: cx, y: cy };
    for (let r = .8; r <= 8; r += .8) for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12, px = clamp(cx + DM.cos(a) * r, 2.5, sim.map.w - 2.5), py = clamp(cy + DM.sin(a) * r, 2.5, sim.map.h - 2.5);
      if (!sim.blocked(px, py, .35)) return { x: px, y: py };
    }
    return { x: cx, y: cy };
  }

  /* What stands on the ground round a point, counted for a landing: buildings, trees' crowns, water, steepness, and
     (Long way down) the power lines over it. `r` the reach (m). A man picking where to put his feet and a commander
     picking a drop zone look at the same things. */
  const SEEN = new Set     ();
  function clutter(sim     , x        , y        , r        , K     )         {
    let n = 0;
    /* a standing line through the reach: its poles and its conductors between them, the length of it within reach */
    if (sim.power && sim.power.spans) for (const B of spansOf(sim)) {
      if (B.s.down || B.x1 < x - r || B.x0 > x + r || B.y1 < y - r || B.y0 > y + r) continue;
      const E = B.w.ends, ax = E[0], ay = E[1], vx = E[3] - ax, vy = E[4] - ay, l2 = vx * vx + vy * vy || 1;
      const t = clamp(((x - ax) * vx + (y - ay) * vy) / l2, 0, 1), d = Math.hypot(ax + vx * t - x, ay + vy * t - y);
      if (d < r) n += K.wire * Math.sqrt(Math.max(0, r * r - d * d)) * 2 / Math.max(r, 1);
    }
    for (const b of sim.buildings || []) { const dx = Math.max(0, Math.abs(b.x - x) - b.w / 2), dy = Math.max(0, Math.abs(b.y - y) - b.d / 2); if (dx * dx + dy * dy < r * r) n += K.building; }
    /* (Long way down) the crowns through the battle's own grid of them (trees.ts: each crown in every cell it covers),
       not every tree on the map: a drop zone's choice looked at all of them some thousands of times, and was most of
       the pause the first order made */
    const grid = sim.foliageGrid, cell = sim.GRID_CELL || 6, pad = sim.GRID_PAD || 2;
    if (grid && sim.gridW) {
      SEEN.clear();
      const i0 = Math.max(0, Math.floor((x - r) / cell) + pad), i1 = Math.min(sim.gridW - 1, Math.floor((x + r) / cell) + pad);
      const j0 = Math.max(0, Math.floor((y - r) / cell) + pad), j1 = Math.min(sim.gridH - 1, Math.floor((y + r) / cell) + pad);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const list = grid[j * sim.gridW + i]; if (!list) continue;
        for (let q = 0; q < list.length; q++) { const c = list[q]; if (c.gone || c.bush || SEEN.has(c)) continue; SEEN.add(c); if (Math.hypot(c.x - x, c.y - y) - c.r < r) n += K.tree; }
      }
    } else for (const c of sim.foliage || []) { if (c.gone || c.bush) continue; const d = Math.hypot(c.x - x, c.y - y) - c.r; if (d < r) n += K.tree; }
    /* water over the whole reach, not under the one point: the pond beside the mark is where the next man comes down */
    { let wet = wetOf(sim, x, y) > .3 ? 2 : 0; if (r > 6) for (let k = 0; k < 6; k++) { const a = k * TAU / 6; if (wetOf(sim, x + DM.cos(a) * r * .7, y + DM.sin(a) * r * .7) > .3) wet++; } n += K.water * wet / 2; }
    if (sim.heightAt) { const e = Math.min(20, r), s = Math.hypot(sim.heightAt(clamp(x + e, 0, sim.map.w), y) - sim.heightAt(clamp(x - e, 0, sim.map.w), y), sim.heightAt(x, clamp(y + e, 0, sim.map.h)) - sim.heightAt(x, clamp(y - e, 0, sim.map.h))) / (2 * e); if (s > .25) n += K.steep * (s - .25); }
    return n;
  }
  /* the clear ground nearest a point for one man's landing: where a man who steers aims, having seen what is there */
  function clearNear(sim     , x        , y        )                           {
    const K = AIR.command.cost, ok = (px        , py        )          => onMap(sim, px, py) && clutter(sim, px, py, 5, K) === 0 && !(sim.blocked && sim.blocked(px, py, .6));
    if (ok(x, y)) return { x, y };
    for (let r = 8; r <= 48; r += 8) for (let k = 0; k < 10; k++) { const a = k * TAU / 10 + r, px = x + DM.cos(a) * r, py = y + DM.sin(a) * r; if (ok(px, py)) return { x: px, y: py }; }
    return { x, y };
  }
  /* How far a stick may be laid from a mark along a run (m, up to `max`) before the ground under it is foul: water, a
     building, a wood, the battle's edge. A drop zone's usable length is what sets how many go out on a pass: the time
     the aircraft is over it at its speed over the ground. */
  function clearRun(sim     , x        , y        , ux        , uy        , max        )         {
    const K = AIR.command.cost;
    for (let s = 0; s <= max; s += 15) { const px = x + ux * s, py = y + uy * s; if (!onMap(sim, px, py) || clutter(sim, px, py, 25, K) >= K.building) return Math.max(0, s - 15); }
    return max;
  }
  /* A drop zone near what a commander wants (`at`), for a side: the clearest ground within reach, away from the enemy he
     knows of, with room along the run for the stick (a stick is laid along a line, not on a point). */
  P.dropZoneNear = function (           team     , at     , o      ) {
    const sim = this, M = AIR.command, K = M.cost, reach = (o && o.reach) || M.reach, half = ((o && o.stick) || 150) / 2;
    const known = (sim.picture ? sim.picture(team) : []).filter((r     ) => r && Number.isFinite(r.x) && Number.isFinite(r.y));
    const base = sim.bases ? sim.bases[team] : 4, mg = Math.min(120, sim.map.w * .1);
    let best      = null;
    for (let r = 0; r <= reach; r += 60) for (let k = 0, n = r ? 12 : 1; k < n; k++) {
      const a = k * TAU / n, x = at.x + DM.cos(a) * r, y = at.y + DM.sin(a) * r;
      if (x < mg || y < mg || x > sim.map.w - mg || y > sim.map.h - mg) continue;
      const bx = x - base, by = y - sim.map.h / 2, bl = Math.hypot(bx, by) || 1, ux = bx / bl, uy = by / bl;
      /* what stands round the mark, and how much of the stick the clear ground through it will not take (each metre of
         that is men put out on a later pass) */
      let cost = r * K.far + clutter(sim, x, y, 45, K) + 2 * (half - Math.min(clearRun(sim, x, y, ux, uy, half), clearRun(sim, x, y, -ux, -uy, half))) * K.short;
      for (const e of known) { const d = Math.hypot(e.x - x, e.y - y); if (d < M.clear) cost += (M.clear - d) * K.enemy; }
      if (!best || cost < best.cost) best = { x, y, cost };
    }
    return best || { x: clamp(at.x, mg, sim.map.w - mg), y: clamp(at.y, mg, sim.map.h - mg), cost: Infinity };
  };

  /* ---- who jumps, and with what --------------------------------------------------------------------------------------- */
  function rigFor(sim     , team        , kind        )         {
    const key = sim.factionKey ? sim.factionKey(team) : null, R = (key && AIR.rigs[key]) || AIR.rigs.baseline;
    const id = (kind === 'halo' || kind === 'haho') ? R.free : kind === 'bundle' ? R.cargo : kind === 'door' ? R.door : R.line;
    return C.RIGS[id] ? id : 't10';
  }
  function skillOf(sim     , u     )         {
    const p = sim.ensurePerson ? sim.ensurePerson(u) : u.person, v = p && p.skills ? p.skills.parachuting : undefined;
    return v > 0 ? v : AIR.skill.none;
  }
  /* A man put out of an aircraft on purpose has been to a jump school: his parachuting as that school left him, his own
     way about it, a little of how well he takes any training. One who has it already keeps what he has. */
  function schooled(sim     , u     , free         )       {
    const p = sim.ensurePerson ? sim.ensurePerson(u) : u.person, K = AIR.skill;
    if (!p || !p.skills) return;
    const m = free ? K.free : K.line;
    if (p.skills.parachuting >= m - K.spread / 2) return;
    p.skills.parachuting = clamp(m + (rnd(sim, 'jump-school', p.id != null ? p.id : u.id) - .5) * K.spread + ((p.training || .5) - .5) * .2, .05, .95);
  }
  /* his build for the air: stature, breadth over the standard man's, and what he carries (kg) */
  function buildOf(sim     , u     )      {
    const b = sim.bodyOf ? sim.bodyOf(u) : null, M = sim.locoMass ? sim.locoMass(u) : 100, bm = b && b.mass > 0 ? b.mass : 80;
    const std = S.bodySizeModel && S.bodySizeModel.standard, br = b && b.box && std && std.box && std.box.w > 0 ? b.box.w / std.box.w : 1;
    return { M, body: bm, kit: Math.max(0, M - bm), stature: b && b.stature > 0 ? b.stature : 1.75, breadth: br };
  }
  /* what he lets down on his line before he lands (kg): his pack, what is on his back, a heavy weapon in its case */
  function loweredOf(sim     , u     )         {
    const pl = S.outfitOf ? S.outfitOf(u, sim).places : null;
    if (!pl) return 0;
    return (pl.pack || 0) + (pl.back || 0) + (pl.hands > AIR.weaponCase ? pl.hands : 0);
  }
  /* (Long way down) his spare magazines or belts taken off him until he is `need` kg lighter, those in his pack first
     and the last in his pouches next, the one on his gun and one more left with him: what came off (kg, rounds) */
  function spareOf(sim     , u     , need        )                                 {
    const L = u.magazines;
    if (!L || !L.length || !S.outfitKg) return { kg: 0, rounds: 0 };
    const kg0 = S.outfitKg(u, sim);
    let rounds = 0, kg = 0;
    while (L.length > 1 && kg < need) {
      let k = -1;
      for (let i = L.length - 1; i >= 0; i--) if (L[i] && L[i].inPack) { k = i; break; }
      if (k < 0) k = L.length - 1;
      const m = L.splice(k, 1)[0];
      rounds += m ? m.rounds | 0 : 0;
      kg = kg0 - S.outfitKg(u, sim);
    }
    return { kg, rounds };
  }
  /* the section a man made for a drop goes into, made as its first man is */
  function sectionOf(sim     , team        )         {
    const state = sim.airborne, made = state.made || (state.made = [0, 0]), k = Math.floor(made[team ? 1 : 0]++ / AIR.section);
    const key = (team ? 'RED' : 'BLUE') + ' AIRBORNE' + (k ? ' ' + (k + 1) : '');
    if (sim.squads) {
      let q = sim.squads.find((s     ) => s.key === key);
      if (!q) sim.squads.push(q = { key, team, type: 'ASSAULT', initial: 0, index: sim.squads.filter((s     ) => s.team === team).length, aggression: 1, flankSign: hash('flank:' + key) & 1 ? 1 : -1 });
      q.initial++;
    }
    return key;
  }

  /* ---- asking for a drop ------------------------------------------------------------------------------------------ */

  P.setup = function (         ) {
    baseSetup.call(this);
    this.airborne = { aircraft: [], dropped: 0, requested: 0, available: 0, availableB: 0, sticks: [], jumpers: [], loads: [], cloth: [], made: [0, 0], bundles: [0, 0] };
    const settings = S.settings || {};
    const spec = settings.airborne;
    if (spec && spec.count > 0) this.airborne.available = spec.count;
    /* A generated operation can hold a section back as well. The count came only from a campaign, which meant the whole
       capability was unreachable in the modes a player opens first: the button hid itself and there was no way to make
       it appear. The campaign's own setting wins when there is one, because there the men are specific men off the
       roster. The number comes in with the settings: launchOperation reads the setup form's AIRBORNE ELEMENT into
       airborneHeld. It used to be read off the page here, at setup, which a battle run anywhere but the page cannot do,
       and which gave the depot's exercises and the drills a held section whatever their own settings said (they ask for
       airborneHeld:0) whenever the form had one chosen (Engine 6.0). */
    else if (!spec) {
      const held = Number(settings.airborneHeld || 0);
      if (held > 0) this.airborne.available = held;
    }
    /* (Green light) the other side's own, where the setup gives it one; and with men to drop, loads to drop to them */
    const heldB = Number(settings.airborneHeldB || 0);
    if (heldB > 0) this.airborne.availableB = heldB;
    const loads = settings.airborneLoads != null ? Number(settings.airborneLoads) : AIR.rigged;
    this.airborne.bundles = [this.airborne.available > 0 ? loads : 0, this.airborne.availableB > 0 ? loads : 0];
    /* (Long way down) a vehicle rigged on a platform for a side with men to drop, unless the settings say */
    const vehicles = settings.airborneVehicles != null ? Number(settings.airborneVehicles) : 1;
    this.airborne.vehicles = [this.airborne.available > 0 ? vehicles : 0, this.airborne.availableB > 0 ? vehicles : 0];
    /* (Long way down) the transport trimmed for each height it drops from, while the battle loads: its propellers' chart
       is worked out where the flight first needs it (wings.ts propChart, by blade elements) and kept, and that first
       working was a fifth of a second the first order stopped the battle for */
    if (this.airborne.available > 0 || this.airborne.availableB > 0) {
      const g = this.heightAt ? this.heightAt(this.map.w / 2, this.map.h / 2) || 0 : 0, n = Math.max(this.airborne.available, this.airborne.availableB);
      for (const z of [AIR.altitude, AIR.halo.altitude, AIR.haho.altitude]) { trimOf(this, g + z, Math.min(n * AIR.manKg, 16000), AIR.flap); trimOf(this, g + z + AIR.climbOut, 0, 0, AIR.awayV); }
    }
  };

  /* Whether a drop can be asked for at all, and why not if it cannot. The campaign gates this on owning an airstrip; a
     sandbox gates it on the setting. */
  P.canDrop = function (           team     , kind      ) {
    const state = this.airborne;
    if (team !== 0 && team !== 1) return 'Only a side may call for a drop.';
    if (!state) return 'No airborne element is available.';
    if (kind === 'vehicle') { if (!(state.vehicles && state.vehicles[team] > 0)) return 'No vehicle is rigged for a drop.'; }
    else if (kind === 'bundle') { if (!(state.bundles && state.bundles[team] > 0)) return 'No loads are rigged for a drop.'; }
    else if (!((team ? state.availableB : state.available) > 0)) return 'No airborne element is available.';
    if (this.aftermath) return 'The operation is over.';
    return null;
  };

  /* The navigator's trial: the jump flown, before anybody jumps, through the wind his met message gives him. From a
     point at a height with the aircraft's speed over the ground, for a man of the standard load: where he is when his
     canopy is full, and (static line) where he comes down. */
  function trial(sim     , rigId        , kind        , x        , y        , z        , vx        , vy        , pullZ        , K      )      {
    const R = C.RIGS[rigId], cargo = !!R.cargo, M = K ? K.kg + R.kg : cargo ? loadOf(rigId).kg + R.kg : AIR.manKg, kit = cargo ? 0 : Math.max(0, AIR.manKg - 80);
    const area = K ? 1.05 * Math.pow(K.l * K.w * K.h, 2 / 3) : cargo ? 1.2 : C.bodyArea(kind === 'halo' ? 'arch' : 'tuck', 1.75, 1, kit), hang = K ? area : cargo ? 1.2 : C.bodyArea('hang', 1.75, 1, kit);
    const f = C.fresh(rigId, x, y, z, vx, vy, 0, M - R.canKg, area), e      = {}, dt = .05;
    if (kind === 'vehicle') C.pull(f, 0, AIR.heavy.extract);   // (a platform's extraction parachute draws its canopies out)
    else if (kind !== 'halo') { if (R.drogue > 0 && R.pc > 0) f.drogue = R.drogue; else C.hook(f, x, y, z, vx, vy, 0); }
    let open      = null, t = 0;
    for (let i = 0; i < 60000; i++) {
      airAt(sim, f, true, e);
      if (f.stage === C.FALL) {
        if (kind === 'halo') { if (f.z <= pullZ) C.pull(f, AIR.halo.wait); }
        else if (f.drogue > 0 && t >= AIR.drogueFall) C.pull(f, 0);
      }
      C.step(f, dt, e); t += dt;
      if (!open && f.stage === C.OPEN) { open = { x: f.x, y: f.y, z: f.z, t }; f.area = hang; if (kind === 'halo') break; }
      if (f.z - (cargo ? 0 : AIR.hang) <= groundOf(sim, f.x, f.y)) break;
    }
    return { dx: f.x - x, dy: f.y - y, t, open, sink: -f.vz, M };
  }
  /* The aircraft as it is loaded, trimmed for the run at a height (m over the datum): its stall with the flap set, its
     speed through the air (the dial's speed in that air, never too near the stall), the controls that balance it. */
  function trimOf(sim     , z        , payload        , flap        , V0         )      {
    const L = root.CinderWingsLift, A = AA();
    if (!L || !A || !root.CinderWings || !root.CinderAEW || AIR.fly === false) return null;
    const mark = L.MARKS.transport, F = L.figures(mark), fuel = Math.min(F.fuelCap, AIR.fuel), mass = F.empty + fuel + payload;
    const datum = typeof sim.datumASL === 'number' && Number.isFinite(sim.datumASL) ? sim.datumASL : 0, h = z + datum, t = sim.time || 0;
    const air = A.airOf(sim, z, undefined, t), dT = air.T - A.at(h, 0).T;
    const Vs = L.stall(mark, { mass, h, dT, flap }).Vs, V = V0 != null ? V0 * Vs : Math.max(AIR.ias / Math.sqrt(air.sigma || 1), AIR.overStall * Vs);
    const lv = L.level(mark, { mass, h, dT, V, flap });
    return { mark, fuel, mass, h, dT, Vs, V, lv };
  }

  /* The drop planned: the run's line and height, the speed, the point the green light comes on at. `at` is the drop
     zone: the point the middle of the stick is aimed at, not where everybody lands. */
  function planDrop(sim     , team        , at     , n        , o     )      {
    const A = AA(), kind = o.kind || 'line', rigId = o.rig && C.RIGS[o.rig] ? o.rig : rigFor(sim, team, kind), R = C.RIGS[rigId];
    /* The run-in. It comes in from our own side of the field, because an aircraft that crosses the whole position to
       reach the drop zone is an aircraft that gets shot at for the whole width of it. */
    const base = sim.bases ? sim.bases[team] : 4, bx = at.x - base, by = at.y - sim.map.h / 2;
    const axis = o.axis != null ? o.axis : Math.hypot(bx, by) > 1 ? DM.atan2(by, bx) : team ? PI : 0;
    const ax = DM.cos(axis), ay = DM.sin(axis), g = groundOf(sim, at.x, at.y), t = sim.time || 0;
    /* its height: the drop's own over the drop zone (or the lowest its rig is dropped from), or what clears the ground
       under the run if that is more */
    let z = g + (kind === 'haho' ? AIR.haho.altitude : kind === 'halo' ? AIR.halo.altitude : Math.max(AIR.altitude, R.low || 0, o.platform ? C.RIGS[o.platform.rig].low || 0 : 0));
    /* (At a word) a height somebody asked for, over the drop zone (m): the run is flown there, whatever the drop's
       own height or its rig's least. Lower than a canopy needs to fill is lower than it needs: nothing here saves
       the stick from the order. Over the highest ground under the run it keeps that height or the usual clearance,
       whichever is less. */
    const asked = o.height > 0 && Number.isFinite(+o.height) ? clamp(+o.height, AIR.askedLow, AIR.askedHigh) : 0;
    if (asked) z = g + asked;
    if (kind !== 'halo' && kind !== 'haho') {
      let top = g;
      for (let s = -AIR.runInFrom - 600; s <= 1800; s += 60) top = Math.max(top, groundOf(sim, at.x + ax * s, at.y + ay * s));
      z = Math.max(z, top + (asked ? Math.min(asked, AIR.clearance) : AIR.clearance));
    }
    const payload = kind === 'bundle' ? n * (loadOf(rigId).kg + R.kg) : n * AIR.manKg, tr = trimOf(sim, z, Math.min(payload, 16000), AIR.flap);
    const sigma = A ? A.airOf(sim, z, undefined, t).sigma || 1 : 1, V = tr ? tr.V : AIR.ias / Math.sqrt(sigma);
    /* over the ground along the line, its crew crabbing into the wind they were given to stay on it */
    const w = A ? (A.met || A.wind)(sim, at.x, at.y, z, t, { x: 0, y: 0, z: 0 }) : sim.wind || { x: 0, y: 0 };
    const wa = (w.x || 0) * ax + (w.y || 0) * ay, wc = -(w.x || 0) * ay + (w.y || 0) * ax, Vg = wa + Math.sqrt(Math.max(1, V * V - wc * wc));
    const interval = kind === 'line' ? AIR.stickInterval : (kind === 'halo' || kind === 'haho') ? AIR.rampInterval : AIR.loadInterval;
    if (kind === 'haho') return hahoPlan(sim, { kind, team, rigId, R, axis, ax, ay, z, g, V, Vg, interval, at, w, tr, t });
    if (kind === 'vehicle') {
      /* (Long way down) the platform comes down on the mark; its crew jump after it and walk to it */
      const P0 = o.platform, Tv = trial(sim, P0.rig, 'vehicle', at.x, at.y, z, Vg * ax - ax * P0.out, Vg * ay - ay * P0.out, 0, P0.K);
      return { kind, team, rigId: P0.rig, axis, ax, ay, z, g, V, Vg, interval: AIR.stickInterval, perPass: AIR.seats, at: { x: at.x, y: at.y },
        D: { x: Tv.dx, y: Tv.dy }, ox: 0, oy: 0, T: Tv, wind: { x: w.x || 0, y: w.y || 0 }, tr, vests: false, platform: P0, first: true };
    }
    const T = trial(sim, rigId, kind, at.x, at.y, z, Vg * ax, Vg * ay, g + AIR.halo.pull);
    /* where the canopy should be when it is full, for men who then fly it: up the wind from their mark by half of what
       the wind will carry them on the way down, so they have height in hand and the mark in reach */
    let ox = 0, oy = 0;
    if (kind === 'halo' && T.open && A) {
      const hz = Math.max(50, T.open.z - g), wm = (A.met || A.wind)(sim, at.x, at.y, g + hz / 2, t, { x: 0, y: 0, z: 0 });
      const st = C.steady(R, T.M, 1.225), tc = hz / Math.max(1, st.sink);
      ox = -(wm.x || 0) * tc * AIR.upwind; oy = -(wm.y || 0) * tc * AIR.upwind;
      /* (a wing flies faster than most winds blow, so the mark is in reach from less far up the wind: the point is not
         put over the other side's ground for the sake of height in hand, nor outside the battle) */
      if (sim.bases) {
        const ex = sim.bases[team ? 0 : 1] - at.x, ey = sim.map.h / 2 - at.y, ed = Math.hypot(ex, ey);
        if (ed > 1) { const over = (ox * ex + oy * ey) / ed - ed * AIR.toward; if (over > 0) { ox -= ex / ed * over; oy -= ey / ed * over; } }
      }
      const mg = Math.min(AIR.inside, sim.map.w * .15, sim.map.h * .15);
      ox = clamp(at.x + ox, mg, sim.map.w - mg) - at.x; oy = clamp(at.y + oy, mg, sim.map.h - mg) - at.y;
    }
    const D = kind === 'halo' && T.open ? { x: T.open.x - at.x, y: T.open.y - at.y } : { x: T.dx, y: T.dy };
    /* how long a stick the ground takes along the run through that point: men past the battle's edge come down on it */
    const m = 12, lim = (p        , d        , hi        , back         )         => (Math.abs(d) < 1e-6 ? Infinity : (back ? d < 0 : d > 0) ? (hi - m - p) / Math.abs(d) : (p - m) / Math.abs(d));
    const fore = Math.min(lim(at.x, ax, sim.map.w, false), lim(at.y, ay, sim.map.h, false)), aft = Math.min(lim(at.x, ax, sim.map.w, true), lim(at.y, ay, sim.map.h, true));
    /* ...and no further along it than the ground is clear: not over water, a building or a wood (clearRun) */
    const room = (AIR.seats - 1) * Vg * interval / 2, line = kind === 'line';
    const half = Math.max(0, Math.min(line ? clearRun(sim, at.x, at.y, ax, ay, Math.min(fore, room)) : fore, line ? clearRun(sim, at.x, at.y, -ax, -ay, Math.min(aft, room)) : aft));
    const perPass = line ? clamp(Math.floor(2 * half / (Vg * interval)) + 1, 2, AIR.seats) : AIR.seats;
    /* the jumpmaster's check: water a man cannot stand in near the drop zone, and they jump in life preservers */
    let vests = false;
    if (kind !== 'bundle') for (let r = 0; r <= AIR.vests && !vests; r += 100) for (let k = 0, m2 = r ? 16 : 1; k < m2; k++) { const a = k * TAU / m2; if (wetOf(sim, at.x + DM.cos(a) * r, at.y + DM.sin(a) * r) > AIR.deep) { vests = true; break; } }
    return { kind, team, rigId, axis, ax, ay, z, g, V, Vg, interval, perPass, at: { x: at.x, y: at.y }, D, ox, oy, T, wind: { x: w.x || 0, y: w.y || 0 }, tr, vests };
  }
  /* (Long way down) A high opening planned. The navigator works the team's descent through his met message's winds,
     a band of height at a time: in each, the wing's own glide in that air (canopies.ts steady: thinner air, faster
     down and faster along), the time the band takes, the ground it flies through the air and the ground the wind
     carries it. The release point is up the wind from the mark by a share of all of that, the wind's carrying and the
     air's reach along the way the wind goes (it carries them; flown into a wind faster than they are, nobody
     arrives); in still air along the run in from our side. What is not used is height in hand at the far end, and
     covers a wind weaker than forecast as well as the stack's own turns (it had been the air's reach alone, and in a
     strong wind aloft the first man arrived with a few hundred metres to spare). */
  function hahoReach(sim     , R     , M        , area        , z0        , g        , x        , y        , t        )      {
    const A = AA(), band = AIR.haho.band, w      = { x: 0, y: 0, z: 0 };
    let T = 0, air = 0, dx = 0, dy = 0;
    for (let z = z0; z > g + AIR.wing.final; z -= band) {
      const zm = z - band / 2, rho = A ? A.airOf(sim, zm, undefined, t).rho : 1.225, st = C.steady(R, M, rho, 0, undefined, area);
      const dt = band / Math.max(.5, st.sink), m = A ? (A.met || A.wind)(sim, x, y, zm, t, w) : sim.wind || w;
      T += dt; air += st.fwd * dt; dx += (m.x || 0) * dt; dy += (m.y || 0) * dt;
    }
    return { T, air, dx, dy };
  }
  /* What the wind takes from a man under a wing between his height and his final's, facing into it and flying all his
     wing will: by bands of the air (its density sets his speed through it), each band's wind less that speed, summed
     as ground (m). Negative along the wind, he can make ground against it, and nothing is held back for it. */
  function backOf(sim     , J     , f     , R     )      {
    const A = AA(), w      = { x: 0, y: 0, z: 0 }, top = f.z, low = J.zdz + AIR.wing.final, band = Math.max(50, (top - low) / 6);
    let x = 0, y = 0;
    for (let z = top; z > low; z -= band) {
      const zm = Math.max(low, z - band / 2), rho = A ? A.airOf(sim, zm, undefined, sim.time).rho : ENV.rho, st = C.steady(R, f.m + R.canKg, rho, 0, ENV.g, f.area);
      const m = A ? (A.met || A.wind)(sim, f.x, f.y, zm, sim.time, w) : sim.wind || w, ws = Math.hypot(m.x || 0, m.y || 0), dt = Math.min(band, z - low) / Math.max(.5, st.sink);
      if (ws > .1) { x += (m.x / ws) * (ws - st.fwd) * dt; y += (m.y / ws) * (ws - st.fwd) * dt; }
    }
    /* only the part of it along the wind he feels now counts against him */
    const wl = Math.hypot(J.wx || 0, J.wy || 0) || 1, along = (x * (J.wx || 0) + y * (J.wy || 0)) / wl;
    return along > 0 ? { x, y, n: Math.hypot(x, y) } : { x: 0, y: 0, n: 0 };
  }
  function hahoPlan(sim     , q     )      {
    const R = q.R, kit = Math.max(0, AIR.manKg - 80), M = AIR.manKg, area = C.bodyArea('hang', 1.75, 1, kit);
    const reach = hahoReach(sim, R, M, area, q.z, q.g, q.at.x, q.at.y, q.t), dl = Math.hypot(reach.dx, reach.dy);
    /* the way they fly: with the wind where there is one to speak of, else along the run in */
    const ux = dl > .2 * reach.air * (1 - AIR.haho.margin) ? reach.dx / dl : q.ax, uy = dl > .2 * reach.air * (1 - AIR.haho.margin) ? reach.dy / dl : q.ay;
    const m = AIR.haho.margin, rx = q.at.x - m * (reach.dx + ux * reach.air), ry = q.at.y - m * (reach.dy + uy * reach.air);
    /* the run passes over the release point the way they will fly; the aircraft is at its height there */
    const axis = DM.atan2(uy, ux), ax = DM.cos(axis), ay = DM.sin(axis);
    const wa = (q.w.x || 0) * ax + (q.w.y || 0) * ay, wc = -(q.w.x || 0) * ay + (q.w.y || 0) * ax, Vg = wa + Math.sqrt(Math.max(1, q.V * q.V - wc * wc));
    return { kind: 'haho', team: q.team, rigId: q.rigId, axis, ax, ay, z: q.z, g: q.g, V: q.V, Vg, interval: q.interval, perPass: AIR.seats,
      at: { x: q.at.x, y: q.at.y }, D: { x: q.at.x - rx, y: q.at.y - ry }, ox: 0, oy: 0, T: null, reach, standOff: Math.hypot(q.at.x - rx, q.at.y - ry),
      wind: { x: q.w.x || 0, y: q.w.y || 0 }, tr: q.tr, vests: false };
  }
  /* the point the green light comes on at for a stick of n: its middle man comes down on the mark */
  function greenOf(plan     , n        )                           {
    const lead = plan.first ? 0 : (n - 1) / 2 * plan.interval * plan.Vg;
    return { x: plan.at.x + plan.ox - plan.D.x - plan.ax * lead, y: plan.at.y + plan.oy - plan.D.y - plan.ay * lead };
  }

  /* One drop: aircraft, a run-in along an axis, and sticks of men who leave one at a time. o: { kind: 'line' (static
     line, the default) | 'halo' (free fall from height) | 'bundle' (loads), axis (the run's direction, rad), rig }. */
  P.requestDrop = function (           team     , at     , count     , opts      ) {
    const o = opts || {}, kind = o.kind || 'line';
    const refusal = this.canDrop(team, kind);
    if (refusal) return refusal;
    if (!at || !Number.isFinite(at.x) || !Number.isFinite(at.y)) return 'No drop zone was given.';
    if (!C) return 'No canopies are rigged.';
    const state = this.airborne;
    if (kind === 'vehicle') return vehicleDrop(this, team, at, o);
    const have = kind === 'bundle' ? state.bundles[team] : team ? state.availableB : state.available;
    const men = Math.min(count || ((kind === 'halo' || kind === 'haho') ? Math.min(have, AIR.halo.men) : have), have);
    if (men <= 0) return kind === 'bundle' ? 'No loads left to drop.' : 'Nobody left to drop.';
    const plan = planDrop(this, team, at, men, Object.assign({}, o, { kind }));
    /* More than the ground takes in one pass goes in aircraft in trail, each with a stick the drop zone holds: one long
       stick out of one door is not a drop zone, it is a line of men walking towards each other. */
    let sent = 0, k = 0;
    while (sent < men) {
      const lot = Math.min(plan.perPass, men - sent);
      const result = launch(this, plan, lot, k);
      if (typeof result === 'string') return sent ? null : result;
      sent += lot; k++;
    }
    /* The contract everywhere in this simulation: null when it happened, a sentence when it did not. */
    return null;
  };
  /* (At a word 7.373) A drop as it would be planned, with nothing sent and nothing asked of the side's element: the
     geometry alone, for whoever shows a drop before it is called (the line's ghost, spawn-line.ts). It is the plan
     requestDrop flies: the run's way and height, how many the ground takes in one pass and so how many aircraft, the
     point the green light comes on at, how long the stick is strung along the run, and how long until the first is out.
     -> { kind, axis, height, rig, perPass, aircraft, men, green, speed, interval, stick, standOff, eta, crew } | { error } | null */
  P.dropPlan = function (           team     , at     , count     , opts      ) {
    const o = opts || {}, kind = o.kind || 'line';
    if (!C || !this.airborne || !at || !Number.isFinite(at.x) || !Number.isFinite(at.y)) return null;
    let n = Math.max(1, Math.round(count || 1)), P0      = null;
    if (kind === 'vehicle') { P0 = platformOf(this, team, o.cls || 'utility'); if (!P0) return { error: 'This army does not drop vehicles.' }; n = 1 + P0.crew; }
    const plan = planDrop(this, team, at, n, Object.assign({}, o, { kind }, P0 ? { platform: P0 } : null));
    const lot = Math.min(plan.perPass, n), green = greenOf(plan, lot);
    return { kind, axis: plan.axis, height: plan.z - plan.g, rig: plan.rigId, perPass: plan.perPass, aircraft: Math.ceil(n / plan.perPass), men: n,
      green, speed: plan.Vg, interval: plan.interval, stick: Math.max(0, lot - 1) * plan.interval * plan.Vg, standOff: plan.standOff || 0,
      eta: AIR.runInFrom / Math.max(1, plan.Vg), crew: P0 ? P0.crew : 0 };
  };
  /* (Long way down) A vehicle on a platform, and its crew after it. Rigged: the platform's mass by its length, its
     honeycomb, and the canopies its army hangs over it, as many as carry it (canopies.ts clusterOf); extracted along
     the floor by a parachute at the aircraft's speed, which draws the canopies out behind it. */
  function platformOf(sim     , team        , cls        )      {
    const H = AIR.heavy, key = sim.factionKey ? sim.factionKey(team) : null, sys = H.by[key || 'baseline'] || (key ? null : H.by.baseline);
    const Vc = (S.vehicleClasses || {})[cls];
    if (!sys || !Vc || !H.classes.includes(cls)) return null;
    /* (a class's mass is in tonnes; its w is its length, its d its breadth) */
    const vKg = 1000 * (Vc.mass || 3), L = Math.max(Vc.w || 5, Vc.d || 2.3) + H.platform.longer, W = Math.max(2.4, Math.min(Vc.w || 5, Vc.d || 2.3));
    const kg = vKg + H.platform.base + H.platform.perM * L + H.platform.honey * vKg, base = C.RIGS[sys];
    let n = 1; while (n < 8 && kg > C.clusterOf(sys, n).max) n++;
    const rig = n > 1 ? C.clusterOf(sys, n).id : sys;
    /* the speed it leaves the floor at, back from the aircraft's: the extraction parachute's pull, full on at the
       aircraft's speed, along the length of floor it runs (work = force x distance) */
    const q = .5 * 1.225 * AIR.ias * AIR.ias, out = Math.sqrt(2 * q * H.extract / kg * H.rail);
    return { cls, rig, n, sys, rockets: sys === 'prs', vKg, K: { kind: 'platform', l: L, w: W, h: (Vc.h || 2) + AIR.heavy.platform.deck + AIR.heavy.platform.honeyH, kg }, out, crew: (Vc.stations || []).length, design: base.rated.sink };
  }
  function vehicleDrop(sim     , team        , at     , o     )      {
    const state = sim.airborne, have = state.vehicles ? state.vehicles[team] : 0;
    if (!(have > 0)) return 'No vehicle is rigged for a drop.';
    if (!at || !Number.isFinite(at.x) || !Number.isFinite(at.y)) return 'No drop zone was given.';
    const P0 = platformOf(sim, team, o.cls || 'utility');
    if (!P0) return 'This army does not drop vehicles.';
    const plan = planDrop(sim, team, at, 1 + P0.crew, Object.assign({}, o, { kind: 'vehicle', platform: P0 }));
    const ac = launch(sim, plan, 1 + P0.crew, 0);
    if (typeof ac === 'string') return ac;
    ac.platform = P0; state.vehicles[team]--;
    if (team) state.availableB += P0.crew; else state.available += P0.crew;   // (its crew are its own, not the section's)
    return null;
  }
  /* (kept for whoever asks for one aircraft: the drop as it was first written) */
  P.launchStick = function (           team     , at     , men     , delay     ) {
    const plan = planDrop(this, team, at, men, {});
    return launch(this, plan, men, delay ? Math.max(1, Math.round(delay * plan.Vg / AIR.trail)) : 0);
  };

  /* One aircraft with its stick: the k-th in trail. */
  function launch(sim     , plan     , men        , k        )      {
    const state = sim.airborne, team = plan.team, green = greenOf(plan, men), back = AIR.runInFrom + k * AIR.trail;
    const x0 = green.x - plan.ax * back, y0 = green.y - plan.ay * back;
    const ac      = {
      id: 'para-' + (++state.requested), team, x: x0, y: y0, z: plan.z, angle: plan.axis, speed: plan.Vg,
      vx: plan.Vg * plan.ax, vy: plan.Vg * plan.ay, vz: 0, pitch: 0, roll: 0,
      dz: { x: plan.at.x, y: plan.at.y }, remaining: men, nextAt: 0, state: 'RUN-IN',
      stickLength: Math.max(0, men - 1) * plan.interval * plan.Vg, stick: [],
      kind: plan.kind, rig: plan.rigId, axis: plan.axis, interval: plan.interval, green, men, height: plan.z - plan.g, vests: !!plan.vests,
      reach: plan.standOff || 0,
    };
    const w = plan.tr ? crewOf(sim, ac, plan, men) : null;
    /* (the aircraft's own model and its crew are not the battle's plain state: kept off the record's listed fields, so
       whatever copies or compares the battle does not walk an airframe) */
    Object.defineProperty(ac, 'w', { value: w, enumerable: false, writable: true });
    if (w) boardOf(sim, ac, plan, men, w);
    state.aircraft.push(ac);
    if (plan.kind === 'bundle') state.bundles[team] -= men;
    else if (plan.kind === 'vehicle') { if (team) state.availableB -= men - 1; else state.available -= men - 1; }
    else if (team) state.availableB -= men; else state.available -= men;
    if (k) return ac;
    const what = plan.kind === 'bundle' ? (men > 1 ? men + ' loads are' : 'A load is') : plan.kind === 'halo' ? 'A free-fall team of ' + men + ' is' : plan.kind === 'haho' ? 'A high-opening team of ' + men + ' is' : plan.kind === 'vehicle' ? 'A vehicle on its platform, and its crew, are' : 'A stick of ' + men + ' is';
    sim.log('AIRBORNE', what + ' running in on grid ' + (sim.gridOf ? sim.gridOf(plan.at) : Math.round(plan.at.x) + ',' + Math.round(plan.at.y)) + '.');
    sim.commandEvent?.(team, 'ORDER', plan.kind === 'bundle' ? 'RESUPPLY DROP RUNNING IN. MARK THE DROP ZONE, OUT' : 'AIRBORNE INSERTION RUNNING IN. MARK THE DROP ZONE, OUT');
    sim.sound?.('support-aircraft', { x: ac.x, y: ac.y, volume: 1, angle: plan.axis, speed: ac.speed });
    return ac;
  }

  /* the flaps' share of their travel as the channel's angle: the travel the aircraft's own controls give them (as
     wings-lift.ts reads it for its trims) */
  function flapAngle(b     , share        )         {
    const af = b.af;
    if (!share || !af) return 0;
    if (af.ctl && af.ctl.e && af.ctl.e.fig) return share * af.ctl.e.fig.fHi;
    for (const P of af.parts) for (const e of P.fx) if (e.def.name === 'surface' && e.fig.ch === 3) return share * e.fig.full;
    return 0;
  }
  /* The aircraft itself and its crew (aew.ts: the same crew's hands that fly the radar aircraft's racetrack). The run is
     the first leg of a track so long its turn is never reached: the crew close on the line and hold it over the ground,
     crabbing as the wind there asks. */
  function crewOf(sim     , ac     , plan     , men        )      {
    const L = root.CinderWingsLift, W = root.CinderWings, AEW = root.CinderAEW, A = AA(), tr = plan.tr, t = sim.time || 0;
    const payload = Math.min(16000, plan.kind === 'bundle' ? men * (loadOf(plan.rigId).kg + C.RIGS[plan.rigId].kg) : men * AIR.manKg);
    const lv = tr.lv, V = tr.V, w = A.wind(sim, ac.x, ac.y, ac.z, t, { x: 0, y: 0, z: 0 });
    /* its heading: the way through the air that, with the wind, goes along the line */
    const wa = (w.x || 0) * plan.ax + (w.y || 0) * plan.ay, cx = (w.x || 0) - wa * plan.ax, cy = (w.y || 0) - wa * plan.ay;
    const Vg = wa + Math.sqrt(Math.max(1, V * V - cx * cx - cy * cy)), hx = (Vg * plan.ax - (w.x || 0)) / V, hy = (Vg * plan.ay - (w.y || 0)) / V;
    const psi = ((DM.atan2(hx, -hy) % TAU) + TAU) % TAU;
    const b = L.body(tr.mark, { fuel: tr.fuel, payload, n: -ac.y, e: ac.x, d: -ac.z, psi, theta: lv.alpha || 0, phi: 0, vn: -Vg * plan.ay, ve: Vg * plan.ax, vd: 0 });
    const flap = flapAngle(b, AIR.flap), ctl = { throttle: lv.throttle || .4, elevator: lv.de || 0, aileron: 0, rudder: 0, flap, gear: 0 };
    b.ctl[W.CH.flap] = b.cmd[W.CH.flap] = flap; b.ctl[W.CH.elevator] = b.cmd[W.CH.elevator] = ctl.elevator; b.ctl[W.CH.throttle] = b.cmd[W.CH.throttle] = ctl.throttle;
    /* the line as a racetrack's outbound leg (aew.ts trackOf: the leg lies its turn's radius to the left of the middle) */
    const th = plan.axis + PI / 2, Lg = 2 * AIR.runInFrom + 2 * Math.hypot(sim.map.w, sim.map.h) + 8000;
    const r = 1.1 * Vg * Vg / (A.G0 * DM.tan(AIR.bank)), nx = DM.cos(th), ny = DM.sin(th);
    const T = AEW.trackOf(ac.x + plan.ax * Lg / 2 + nx * r, ac.y + plan.ay * Lg / 2 + ny * r, th, Lg, r);
    const rec      = { id: ac.id, mark: tr.mark, b, team: ac.team, V, z0: ac.z, th0: lv.alpha || 0, de0: lv.de || 0, thr0: lv.throttle || .4, ctl, ie: 0, iv: 0, ib: 0,
      T, bank: AIR.bank, L1: AIR.L1, state: 'station', made: t, p: {}, world: { sim, controls: ctl }, payload, Vs: tr.Vs,
      log: { maxBank: 0, hErr: 0, vErr: 0, xErr: 0, n: 0 } };
    /* The way home is worked out with the run, before it is flown: clean, empty, at the height it climbs to. The
       aircraft's model takes some sixty thousandths of a second over a trim it has not met (wings-lift.ts), and that
       pause belongs with the order, where the run's own already is, not on the step the last man leaves the door. */
    rec.away = trimOf(sim, ac.z + AIR.climbOut, 0, 0, AIR.awayV);
    W.write(b, rec.p);
    return rec;
  }
  /* (Brought down 7.363) WHO IS ABOARD. The crew and the stick are the battle's own men from the moment the aircraft is
     sent, each where he stands or sits in it (its reference axes: x forward from the wing's quarter chord, y to the
     right, z down; the hold's floor 1.37 m under the fuselage's axis and the flight deck's seats 0.45 m over it, as
     stork-model.ts draws them), kept off the field as the radar aircraft's crew are (aew-crew.ts), so that a round
     through the hold or the flight deck meets a man (wings-struck.ts), a man it puts down does not jump, and whoever is
     still aboard when it comes down comes down with it. The stick stands hooked up in a line down each side to its door
     (to the ramp for a free-fall team), the first man of each at it and the next 0.75 m behind him (EST: a man and his
     main and reserve), a second line inside the first when the first reaches the bulkhead. The flight deck: the pilot
     on the left, the co-pilot on the right, the flight engineer between them and behind, the navigator behind the
     co-pilot at his table; a loadmaster at each door. Sizes EST: seated, 0.95 m from the seat up and 0.5 across;
     standing, 1.75 m, and 0.6 deep rigged. A side whose soldiers are the Foundry's frames has no aircrew (as aew-crew.ts
     says), and its aircraft flies with nobody aboard to hit. */
  const HOLD = { floor: 1.37, deck: -0.45, gap: 0.75, bulkhead: 4.3, line: 0.95, inner: 0.35 };
  const CREW = [
    { role: 'pilot', at: [10.4, -0.55, -0.45], seated: true }, { role: 'co-pilot', at: [10.4, 0.55, -0.45], seated: true },
    { role: 'flight engineer', at: [9.6, 0, -0.45], seated: true }, { role: 'navigator', at: [8.6, 0.75, -0.45], seated: true, across: true },
    { role: 'loadmaster', at: [-4.95, -1.0, 1.37] }, { role: 'loadmaster', at: [-4.95, 1.0, 1.37] },
  ];
  function seatOf(role        , at          , seated         , across         )      {
    return { u: null, role, x: at[0], y: at[1], z: at[2], h: seated ? .95 : 1.75, hx: across ? .25 : seated ? .25 : .3, hy: across ? .25 : .25,
      reg: seated ? [.75, .45, .2] : [1.45, 1, .8], jumped: false, passed: false };
  }
  function boardOf(sim     , ac     , plan     , men        , w     )       {
    const team = ac.team, seats        = w.seats = [];
    const side0 = sim.factionOf ? sim.factionOf(team) : null;
    if (side0 && side0.key === 'machines') return;
    const ex = clamp(ac.x, 1, sim.map.w - 1), ey = clamp(ac.y, 1, sim.map.h - 1);
    const hold = (u     , why        ) => {
      u.airborneReserve = false; u.alive = false; u.editorRemoved = true; u.aboard = ac.id; u.path = []; u.goal = null; u.intent = why;
      u.x = ex; u.y = ey;
    };
    /* the stick, in its order out of the door */
    const jumpers = plan.kind === 'bundle' ? 0 : plan.kind === 'vehicle' ? men - 1 : men, ramp = plan.kind === 'halo' || plan.kind === 'haho';
    const x0 = (ramp ? AIR.ramp.at[0] + 1 : AIR.door.at[0]) + .4, per = Math.max(1, Math.floor((HOLD.bulkhead - x0) / HOLD.gap) + 1);
    for (let i = 0; i < jumpers; i++) {
      const index = plan.kind === 'vehicle' ? i + 1 : i, side = index % 2 ? 1 : -1, k = Math.floor(i / 2), row = Math.floor(k / per), along = k % per;
      const q = seatOf('jumper', [x0 + along * HOLD.gap, side * (row ? HOLD.inner : HOLD.line), HOLD.floor], false, false);
      let u = sim.units.find((v     ) => v.airborneReserve && v.team === team && !v.jump && !v.dead && v.aboard == null);
      if (!u) u = sim.newInfantry(team, index % 5 === 0 ? 'MG' : index % 4 === 0 ? 'MEDIC' : 'RIFLE', sectionOf(sim, team), { x: ex, y: ey });
      if (!u) continue;
      hold(u, 'Aboard ' + ac.id + ': number ' + (i + 1) + ' of the stick');
      q.u = u.id; q.i = index; seats.push(q);
    }
    /* the crew */
    if (!sim.newInfantry) return;
    const key = (team ? 'RED' : 'BLUE') + ' AIRLIFT ' + ac.id, AC = root.CinderAircrew;
    if (sim.squads && !sim.squads.some((s     ) => s.key === key))
      sim.squads.push({ key, team, type: 'ASSAULT', initial: CREW.length, index: sim.squads.filter((s     ) => s.team === team).length, aggression: 0, flankSign: 1, vehicleCrew: true, aircrewOf: ac.id, noMerge: true });
    for (let i = 0; i < CREW.length; i++) {
      const c      = CREW[i], u = sim.newInfantry(team, 'RIFLE', key, { x: ex, y: ey });
      if (!u) continue;
      const person = AC && AC.make ? AC.make(sim, team, ac.id + ':' + c.role + ':' + i) : null;
      if (person) u.person = person;
      hold(u, 'Crew of ' + ac.id + ': ' + c.role);
      /* (dressed as the radar aircraft's flight deck is: aew-crew.ts dressAircrew) */
      u.kitRole = 'aircrew'; u.crewDress = { coverall: team ? '#525d66' : '#5f6a52', camo: false, gloves: c.seated ? .7 : 0, headCol: '#2b2e30' };
      u.headgear = 'headset'; u.armour = null; u.nightSight = false;
      const q = seatOf(c.role, c.at, !!c.seated, !!c.across);
      q.u = u.id; seats.push(q);
    }
    if (CinderSim.menMoved) CinderSim.menMoved();
  }
  /* a man or a load gone: the aircraft is lighter by it */
  function lighten(ac     , kg        )       {
    const w = ac.w, L = root.CinderWingsLift;
    if (!w || !L) return;
    w.payload = Math.max(0, w.payload - kg);
    L.load(w.b, L.fuelOf(w.b), w.payload);
  }
  /* The last one out: flap in, the speed and the height of the way home, trimmed again for it. */
  function climbAway(sim     , ac     )       {
    const w = ac.w, L = root.CinderWingsLift;
    if (!w || !L) return;
    /* (the hold is empty now, whatever the loadmaster's count of his men's weights came to) */
    if (w.payload > 0) { w.payload = 0; L.load(w.b, L.fuelOf(w.b), 0); }
    const tr = w.away || trimOf(sim, ac.z + AIR.climbOut, 0, 0, AIR.awayV);
    if (!tr || !tr.lv || !tr.lv.ok) return;
    w.V = tr.V; w.z0 = ac.z + AIR.climbOut; w.th0 = tr.lv.alpha || 0; w.de0 = tr.lv.de || 0; w.thr0 = tr.lv.throttle || .6; w.ctl.flap = 0; w.ie = 0; w.iv = 0;
  }

  /* (Brought down 7.363) A place on the airframe in the battle's frame: `at` in its body's reference axes, as the body
     stands now, its attitude too (a door 4 m behind the middle of an aircraft flying 5 degrees nose up is 0.35 m lower
     than if it flew level: 4 sin 5 degrees). Null for an aircraft with no body, flown along its line. */
  const CMA = new Float64Array(9);
  function placeOn(ac     , at          )      {
    const W = root.CinderWings, b = ac && ac.w && ac.w.b;
    if (!W || !b || !at) return null;
    W.dcm(b, CMA);
    const rx = at[0] - b.cgx, ry = at[1] - b.cgy, rz = at[2] - b.cgz;
    return { x: b.e + CMA[3] * rx + CMA[4] * ry + CMA[5] * rz, y: -(b.n + CMA[0] * rx + CMA[1] * ry + CMA[2] * rz), z: -(b.d + CMA[6] * rx + CMA[7] * ry + CMA[8] * rz) };
  }
  /* (Brought down 7.363) WHAT THE PAGE DRAWS IT BY. The drawing (stork-model.ts, through battle-air.ts) is laid about the
     point the body's figures are reckoned from, so the battle writes that point on the record each step, with each moving
     surface's deflection, each propeller's speed and blade angle, the doors and the ramp as the loadmasters have them and
     the parts broken off: on the record's listed fields, so a battle run on a core of its own (ghost.ts sends the
     aircraft whole each step, and never the body) is drawn as one run here is. */
  const SURFS = ['wingL1', 'wingL2', 'wingL3', 'wingL4', 'wingL5', 'wingR1', 'wingR2', 'wingR3', 'wingR4', 'wingR5', 'tailL', 'tailR', 'fin'];
  const BREAKS = SURFS.concat(['eng1', 'eng2', 'eng3', 'eng4']);
  const PROP      = {};
  function lookOf(sim     , ac     , dt        )       {
    const W = root.CinderWings, b = ac.w.b, LM = AIR.loadmaster;
    const L = ac.look || (ac.look = { ox: 0, oy: 0, oz: 0, defl: {}, props: {}, open: { door: 0, ramp: 0, lines: 0 }, gone: [] });
    const o = placeOn(ac, [0, 0, 0]);
    L.ox = o.x; L.oy = o.y; L.oz = o.z;
    for (const id of SURFS) L.defl[id] = W.deflectionOf(b, id);
    for (let k = 0; k < 4; k++) {
      const pr = W.propellerOf(b, k, PROP), q = L.props['eng' + (k + 1)] || (L.props['eng' + (k + 1)] = { w: 0, rpm: 0, beta: 0, feathered: false });
      /* (feathered: the blades turned edge on to the air, past the 75 degrees of the governor's coarsest) */
      q.w = pr.w || 0; q.rpm = pr.rpm || 0; q.beta = pr.beta || 0; q.feathered = q.beta > 1.4;
    }
    L.gone.length = 0;
    if (b.gone) for (const id of BREAKS) if (W.isGone(b, id)) L.gone.push(id);
    /* the doors for a stick by the static line, the ramp for anything else, open from the run in until the lines are in */
    const ramp = ac.kind !== 'line', away = ac.state === 'AWAY', open = !away || sim.time - (ac.lastOut || 0) < LM.haul;
    const to = (v        , want        , T        ) => (want > v ? Math.min(want, v + dt / T) : Math.max(want, v - dt / T));
    L.open.door = to(L.open.door, !ramp && open ? 1 : 0, LM.door);
    L.open.ramp = to(L.open.ramp, ramp && open ? 1 : 0, LM.ramp);
    L.open.lines = !ramp && ac.stick.length > 0 && open ? 1 : 0;
  }

  function flyAircraft(sim     , state     , dt        )       {
    const W = root.CinderWings, AEW = root.CinderAEW, live        = [];
    for (const ac of state.aircraft) {
      const w = ac.w;
      if (w && W && AEW) {
        /* by its crew's hands and the forces on it (wings.ts), in the battle's air */
        AEW.crewFly(sim, w, dt);
        w.world.t = (sim.time || 0) - dt;
        W.step(w.b, w.world, dt);
        W.write(w.b, w.p);
        const p = w.p;
        ac.x = p.x; ac.y = p.y; ac.z = p.z; ac.vx = p.vx; ac.vy = p.vy; ac.vz = p.vz; ac.angle = p.angle; ac.pitch = p.pitch; ac.roll = p.roll; ac.speed = Math.hypot(p.vx, p.vy);
        lookOf(sim, ac, dt);
      } else {
        /* (an aircraft somebody else put on the list, or one with no model to fly: along its line, as it always was) */
        const c = DM.cos(ac.angle), s = DM.sin(ac.angle);
        ac.x += c * ac.speed * dt; ac.y += s * ac.speed * dt; ac.vx = c * ac.speed; ac.vy = s * ac.speed; ac.vz = 0;
      }
      const range = ac.dz ? Math.hypot(ac.x - ac.dz.x, ac.y - ac.dz.y) : 0;
      if (ac.state === 'RUN-IN') {
        /* Green light where the navigator put it. (An aircraft with no such point: half a stick-length short, so the
           stick straddles the drop zone rather than starting at it and running off the far edge of the map.) */
        const on = ac.green ? (ac.x - ac.green.x) * DM.cos(ac.axis) + (ac.y - ac.green.y) * DM.sin(ac.axis) >= 0 : range < ac.stickLength / 2 + ac.speed * .2;
        if (on) {
          ac.state = 'DROPPING';
          sim.log('AIRBORNE', ac.kind === 'bundle' ? 'Green light. The loads are going out.' : 'Green light. The stick is going out.');
        }
      }
      if (ac.state === 'DROPPING' && ac.remaining > 0 && sim.time >= ac.nextAt) {
        const i = ac.stick.length, gap = ac.interval || AIR.stickInterval;
        ac.nextAt = sim.time + gap * (1 + (rnd(sim, 'follow', ac.id + ':' + i) - .5) * 2 * AIR.follow);
        if (ac.kind === 'bundle') { const ld = sim.dropLoad ? sim.dropLoad(ac, i) : null; ac.stick.push(ld ? ld.id : -1); }
        else if (ac.kind === 'vehicle' && i === 0) {
          const P0 = ac.platform, ld = sim.dropLoad ? sim.dropLoad(ac, i, { rig: P0.rig, K: P0.K, platform: P0 }) : null; ac.stick.push(ld ? ld.id : -1);
          ac.nextAt = sim.time + AIR.loadInterval;
        }
        else { const u = sim.jumpOne(ac, i); if (u) { ac.stick.push(u.id); state.dropped++; if (ac.kind === 'vehicle' && u.jump) u.jump.crewFor = ac.stick[0]; } }
        ac.remaining--;
        if (!ac.remaining) { ac.state = 'AWAY'; ac.lastOut = sim.time; climbAway(sim, ac); }
      }
      if (sim.tick % 12 === 0) sim.sound?.('support-aircraft', { x: ac.x, y: ac.y, volume: .9, angle: ac.angle, speed: ac.speed });
      /* An aircraft is dropped from the list when it has finished and left, not when it is far from the map: one in
         trail starts kilometres out on purpose, and culling on distance alone deleted it before it ever arrived. */
      const done = ac.remaining <= 0, far = w ? AIR.away : 900;
      const off = done && (ac.x < -far || ac.x > sim.map.w + far || ac.y < -far || ac.y > sim.map.h + far);
      const lost = range > (ac.reach || 0) + 6000 + AIR.runInFrom + 8 * AIR.trail;
      /* (Brought down 7.363) one that has come down is a wreck on the ground (wings-struck.ts), no longer flown */
      if (!off && !lost && !(w && w.crashed)) live.push(ac);
    }
    state.aircraft = live;
  }

  /* ---- the men in the air ------------------------------------------------------------------------------------------- */

  /* A man who has just left the door. He is an ordinary soldier of the company (the campaign's own man if this is a
     campaign) put into the air rather than onto the start line: at the door he left by, with the aircraft's speed and
     his own step out, his canopy's static line hooked to it. */
  P.jumpOne = function (           aircraft     , index     ) {
    const sim = this, state = sim.airborne, team = aircraft.team, kind = aircraft.kind === 'halo' || aircraft.kind === 'haho' ? aircraft.kind : 'line';
    const rigId = aircraft.rig && C.RIGS[aircraft.rig] && !C.RIGS[aircraft.rig].cargo ? aircraft.rig : rigFor(sim, team, kind), R = C.RIGS[rigId];
    const hd = aircraft.angle || 0, fx = DM.cos(hd), fy = DM.sin(hd), rx = -fy, ry = fx, sp = aircraft.speed || 0;
    const avx = aircraft.vx != null ? aircraft.vx : fx * sp, avy = aircraft.vy != null ? aircraft.vy : fy * sp, avz = aircraft.vz || 0;
    let px        , py        , pz        , vx        , vy        ;
    if ((kind === 'halo' || kind === 'haho')) {
      /* off the ramp's lip: each man's step his own (a run, a dive, a step), a little to one side or the other */
      const D = AIR.ramp, out = D.out * (.6 + .8 * rnd(sim, 'ramp', aircraft.id + ':' + index)), aside = (rnd(sim, 'aside', aircraft.id + ':' + index) - .5) * .8;
      /* (At a word) `leave`: the point a man is let go from by hand, with no aircraft round him (sandbox.ts adminJump) */
      const at = aircraft.leave || placeOn(aircraft, D.at);
      px = at ? at.x : aircraft.x - fx * D.back; py = at ? at.y : aircraft.y - fy * D.back; pz = at ? at.z : aircraft.z - D.down; vx = avx - fx * out + rx * aside; vy = avy - fy * out + ry * aside;
    } else {
      const D = AIR.door, side = index % 2 ? 1 : -1, out = D.out * (.8 + .4 * rnd(sim, 'step', aircraft.id + ':' + index));
      /* (Brought down 7.363) out of the door his aircraft's drawing has, on his side of it */
      const at = aircraft.leave || placeOn(aircraft, [D.at[0], side * D.at[1], D.at[2]]);
      px = at ? at.x : aircraft.x - fx * D.back + rx * side * D.side; py = at ? at.y : aircraft.y - fy * D.back + ry * side * D.side; pz = at ? at.z : aircraft.z - D.down;
      vx = avx + rx * side * out; vy = avy + ry * side * out;
    }
    /* Take a man who is being held back for the drop if there is one, and otherwise make a new one. The campaign hands
       its airborne section over this way. (Brought down 7.363) An aircraft with its stick aboard sends the next of them
       in his order who can still go: a man a round through the hold has killed or put down is passed by where he lies,
       and when none is left who can, nobody goes (null). */
    let u      = null;
    const seats = aircraft.w && aircraft.w.seats;
    if (seats && seats.some((q     ) => q.role === 'jumper')) {
      for (const q of seats) {
        if (q.role !== 'jumper' || q.jumped || q.passed) continue;
        const v = q.u != null ? sim.unitById(q.u) : null;
        if (v && !v.dead && !v.incapacitated) { u = v; q.jumped = true; q.u = null; break; }
        q.passed = true;
      }
      if (!u) return null;
      u.aboard = null;
    }
    if (!u) u = sim.units.find((v     ) => v.airborneReserve && v.team === team && !v.jump && !v.dead && v.aboard == null);
    if (!u) u = sim.newInfantry(team, index % 5 === 0 ? 'MG' : index % 4 === 0 ? 'MEDIC' : 'RIFLE', sectionOf(sim, team), { x: clamp(px, 2, sim.map.w - 2), y: clamp(py, 2, sim.map.h - 2) });
    u.airborneReserve = false;
    u.editorRemoved = false;
    u.alive = true; u.dead = false;
    schooled(sim, u, (kind === 'halo' || kind === 'haho'));
    /* a life preserver under his harness where there is water by the drop zone (cold.ts reads u.lpu) */
    const vest = !!aircraft.vests && !u.lpu;
    if (vest) u.lpu = 'lpu';
    /* (Long way down) the jumpmaster's scales: a man and his rig over what his canopy is rated to carry go out of the
       door lighter, his spare rounds over that in a bundle pushed out of the door in front of him, to be picked up as
       an ammunition point where it comes down. What cannot come off him goes with him, over the rating. */
    const over = buildOf(sim, u).M + R.kg - R.max;
    if (over > 0 && kind === 'line') {
      const moved = spareOf(sim, u, over);
      if (moved.kg > 0) {
        const K = AIR.doorBundle, D = AIR.door, side = index % 2 ? 1 : -1;
        sim.dropLoad(aircraft, index, { rig: rigFor(sim, team, 'door'), K: { kind: K.kind, l: K.l, w: K.w, h: K.h, kg: moved.kg + K.kg, rounds: moved.rounds },
          at: { x: px + rx * side * K.ahead, y: py + ry * side * K.ahead, z: pz, vx: vx + rx * side * D.out * K.push, vy: vy + ry * side * D.out * K.push, vz: avz } });
        AIR.stats.bundled++; AIR.stats.bundledKg += moved.kg;
      }
      if (over - moved.kg > .5) AIR.stats.overweight++;
    }
    /* what hangs under the canopy: the man, what he carries, and the rig less the canopy that will fly above him */
    const B = buildOf(sim, u), f = C.fresh(rigId, px, py, pz + AIR.hang, vx, vy, avz, B.M + R.kg - R.canKg, C.bodyArea((kind === 'halo' || kind === 'haho') ? 'arch' : 'tuck', B.stature, B.breadth, B.kit + R.kg));
    f.heading = DM.atan2(avy, avx);
    if ((kind === 'halo' || kind === 'haho')) f.brake = R.kind === 'wing' ? .5 : 0;      // a wing opens with its brakes stowed at half
    else if (R.drogue > 0 && R.pc > 0) f.drogue = R.drogue;        // a drogue rig: steadied by it until its main is let go
    else C.hook(f, px, py, pz, avx, avy, avz);                     // a static line to the cable inside the door
    const pack = loweredOf(sim, u), n = aircraft.men || aircraft.stick.length + (aircraft.remaining || 1);
    const dz = aircraft.dz ? { x: aircraft.dz.x, y: aircraft.dz.y } : { x: px, y: py };
    const J      = {
      state: 'FREEFALL', vz: avz, opensAt: 0, from: aircraft.id, left: sim.time, kind, rig: rigId, i: index, sk: skillOf(sim, u),
      hang: C.bodyArea('hang', B.stature, B.breadth, B.kit + R.kg - R.canKg), pull: kind === 'halo' ? AIR.halo.pull : 0, pullT: kind === 'haho' ? AIR.haho.wait * (1 + (rnd(sim, 'count', u.id) - .5) * .5 * (1 - skillOf(sim, u))) : 0,
      dz, zdz: groundOf(sim, dz.x, dz.y), axis0: f.heading, face: f.heading,
      /* (a man who steers has a mark of his own, across the run from the next man's: nobody lands on anybody; and it
         is on clear ground, which he can see from up there) */
      aim: R.kind === 'wing' || R.turn > 0 ? clearNear(sim, dz.x + rx * (index - (n - 1) / 2) * AIR.wing.spacing, dz.y + ry * (index - (n - 1) / 2) * AIR.wing.spacing) : null,
      pack, lowered: false, packDown: false, vest, leg: 'HOME', ahead: index > 0 && aircraft.stick && aircraft.stick.length ? aircraft.stick[aircraft.stick.length - 1] : null, side: 1, flareAt: AIR.wing.flare, wx: null, wy: null, trim: null,
      cx: 0, cy: 0, cz: 0, fill: 0, hd: f.heading, br: 0, stage: 0, g: 0, can: null, land: null, up: null,
      work: 0, tFree: 0, tArm: 0, tUp: 0, free: false, armed: false,
      /* (Open sky 7.364) the way his body lies under his risers (a unit vector, from his middle up to his shoulders);
         the lines fire has cut (each its number and how far up it from the riser, 0 to 1) and the holes in his cloth;
         his pack on its line (from his feet, m; and whether the line is taut) */
      bx: 0, by: 0, bz: 1, cutL: null, holes: 0, holeA: 0, pk: null, arms: 0, look: 0, sl: 0, tn: 0, rw: null,
    };
    /* (the flight itself is the physics' own record, kept off his listed fields: what the page needs of it is on them) */
    Object.defineProperty(J, 'f', { value: f, enumerable: false, writable: true });
    /* (Long way down) the turn he takes out of the door with him: how square he stepped out, by how well he was taught
       to. A free-faller's comes at his pull (hands). */
    if (kind === 'line') f.spin = (rnd(sim, 'exit', u.id + ':' + sim.time) * 2 - 1) * AIR.exit.spin * (1 - AIR.exit.taught * J.sk);
    /* (Long way down) a high-opening man breathes from his own bottle from the ramp down, in dress for the cold up there */
    if (kind === 'haho') { u.oxygen = { left: S.thinAirModel ? S.thinAirModel.bottle : 1800 }; J.suit = AIR.haho.suit; }
    u.x = clamp(px, 1, sim.map.w - 1); u.y = clamp(py, 1, sim.map.h - 1);
    u.z = u.perchZ = Math.max(0, pz - groundOf(sim, px, py)); CinderSim.menMoved();
    u.inAir = true; u.jump = J; u.angle = f.heading;
    u.path = []; u.goal = null; u.posture = 'stand'; u.roe = 'hold'; u.manual = true;
    u.intent = (kind === 'halo' || kind === 'haho') ? 'In free fall' : 'Out of the door';
    (state.jumpers || (state.jumpers = [])).push(u.id);
    lighten(aircraft, B.M + R.kg);
    AIR.stats.out++;
    return u;
  };

  /* ---- his hands on the way down ---------------------------------------------------------------------------------- */

  /* A wing flown to a mark. He goes for the point his last run begins at, downwind of the mark by the ground that run
     covers; with more height than that takes he turns across the wind and back to spend it; at the run's height he
     turns into the wind for the mark, brakes on if he would fly past it; and as the ground comes up, both toggles down. */
  function flyWing(sim     , J     , f     , h        , dt        )       {
    const K = AIR.wing, R = C.RIGS[f.rig], k = Math.min(1, dt / K.feel);
    /* the wind as he feels it by his drift, a few seconds of it */
    J.wx = J.wx == null ? ENV.wx : J.wx + (ENV.wx - J.wx) * k; J.wy = J.wy == null ? ENV.wy : J.wy + (ENV.wy - J.wy) * k;
    const ws = Math.hypot(J.wx, J.wy), ux = ws > .5 ? -J.wx / ws : DM.cos(J.axis0), uy = ws > .5 ? -J.wy / ws : DM.sin(J.axis0);
    if (J.leg === 'FLARE') { f.turn = 0; f.brake = Math.min(1, f.brake + dt / K.flareTime); return; }
    if (h <= J.flareAt) { J.leg = 'FLARE'; f.turn = 0; return; }
    /* (his wing's glide as it is in the air he is in: from high up it goes down and along faster) */
    if (!J.trim || Math.abs(f.z - J.trimZ) > 300) { J.trim = C.steady(R, f.m + R.canKg, ENV.rho, 0, ENV.g, f.area); J.trimZ = f.z; }
    const st = J.trim, T = J.aim || J.dz;
    const hd = f.z - J.zdz, into = st.fwd - ws;
    /* where his final approach starts, and the height it takes to get there at the speed he makes over the ground */
    const Lf = K.final * into / st.sink, Fx = T.x - ux * Lf, Fy = T.y - uy * Lf, dx = Fx - f.x, dy = Fy - f.y, d = Math.hypot(dx, dy);
    /* (Long way down) the ground the wind takes from him between here and his final, facing into it with his wing
       flying all it will: band by band of the air below him, the wind there less his wing's speed through it. Where
       the wind aloft is stronger than his wing he cannot hold over his mark, only upwind of it by that much, and he
       comes down onto it going backwards (he had held over the mark, turning across a wind he could not beat, and
       was carried a kilometre past it) */
    if (J.back == null || Math.abs(f.z - J.backZ) > 150) { J.back = backOf(sim, J, f, R); J.backZ = f.z; }
    const strong = J.back.n > K.near;
    const gs = Math.max(2, st.fwd + (d > 1 ? (J.wx * dx + J.wy * dy) / d : 0)), need = strong ? K.final + K.low : K.final + d * st.sink / gs;
    /* (Long way down) a high-opening team flies as a stack behind its first man, who navigates: each flies the man in
       front's heading, closing on his line when off it, and keeps a little behind him with his brakes (a man who
       finds himself ahead brakes until he is passed). He leaves the stack and flies to his own mark once he has no
       more than the height it takes to get there with a little in hand: a heavier man sinks faster than the man he
       follows, and arrives lower. (He had steered at a point behind the man in front, which is behind him once he has
       caught up; he turned back for it, and a wing turning sinks fast.) */
    /* (In a wind stronger than his wing each man holds his own point upwind instead, below: a man higher than the one
       in front is carried further while he comes down, and the stack would have held him downwind of where he could
       still reach the mark from.) Behind him, and to his side, are along the heading he flies through the air, not
       his track over the ground: facing into a wind stronger than his wing, that track runs backwards, and a man who
       kept his distance by it braked when he should have flown, and was carried kilometres downwind. */
    if (J.ahead != null && J.kind === 'haho' && !strong && J.leg !== 'FINAL' && hd > Math.max(AIR.haho.breakOff, need + 2 * K.hold)) {
      const v = sim.unitById(J.ahead), Ka = v && v.jump, o = Ka && Ka.f;
      if (o && Ka.state === 'CANOPY' && o.stage === C.OPEN && Ka.with == null && Ka.on == null) {
        const ox = DM.cos(o.heading), oy = DM.sin(o.heading), rx = f.x - o.x, ry = f.y - o.y;
        const back = -(rx * ox + ry * oy), side = -rx * oy + ry * ox, G = AIR.haho.gap;
        const e = wrapPi(o.heading - clamp(side / AIR.haho.line, -.5, .5) - f.heading), lim = K.toggle * (.5 + .5 * J.sk);
        f.turn = clamp((e - K.damp * f.yaw) / K.lead, -lim, lim);
        f.brake += (clamp((G - back) / G, 0, K.brake) - f.brake) * Math.min(1, dt / .5);
        J.leg = 'STACK';
        return;
      }
    }
    let tx = 0, ty = 0, brake = 0;
    if (J.leg !== 'FINAL') {
      if (hd <= K.final + K.low || (d < K.near && hd <= K.final + K.hold)) J.leg = 'FINAL';
      else if (strong) {
        /* into the wind over the point upwind of his final by what the wind will take from him: brakes on to slide
           back to it when he is upwind of it, flying all he can when it has carried him past */
        const Hx = Fx - J.back.x, Hy = Fy - J.back.y, a = (f.x - Hx) * ux + (f.y - Hy) * uy;
        /* far upwind of it he runs down to it with the wind, flying all he can; there, he turns into the wind */
        if (a > AIR.haho.run * (J.holding ? 2 : 1)) { J.holding = false; tx = Hx - f.x; ty = Hy - f.y; brake = 0; J.leg = 'HOME'; }
        else { J.holding = true; tx = Hx - f.x + ux * 200; ty = Hy - f.y + uy * 200; brake = clamp(a / 150, 0, K.brake); J.leg = 'HOLD'; }
        const want = DM.atan2(ty, tx), e = wrapPi(want - f.heading), lim = K.toggle * (.5 + .5 * J.sk);
        f.turn = clamp((e - K.damp * f.yaw) / K.lead, -lim, lim);
        f.brake += (brake - f.brake) * Math.min(1, dt / .5);
        return;
      }
      else if (hd > need + K.hold) {
        const sx = Fx - uy * K.sweep * J.side, sy = Fy + ux * K.sweep * J.side;
        if (Math.hypot(sx - f.x, sy - f.y) < K.near) J.side = -J.side;
        tx = sx - f.x; ty = sy - f.y; J.leg = 'HOLD';
      } else { tx = dx; ty = dy; J.leg = 'HOME'; }
    }
    if (J.leg === 'FINAL') {
      const dx = T.x - f.x, dy = T.y - f.y, along = dx * ux + dy * uy, lead = Math.max(20, along), across = along > 0 ? clamp(-dx * uy + dy * ux, -lead, lead) : 0;
      tx = ux * lead - uy * across; ty = uy * lead + ux * across;
      brake = clamp((Math.max(0, hd) * into / st.sink - along) / K.spill, 0, K.brake);
    }
    const e = wrapPi(DM.atan2(ty, tx) - f.heading), lim = K.toggle * (.5 + .5 * J.sk);
    f.turn = clamp((e - K.damp * f.yaw) / K.lead, -lim, lim);
    f.brake += (brake - f.brake) * Math.min(1, dt / .5);
  }
  /* A steerable round: toward his mark while he is high, into the wind for the landing. */
  function steerRound(J     , f     , h        )       {
    const ws = Math.hypot(ENV.wx, ENV.wy), T = J.aim || J.dz, dx = T.x - f.x, dy = T.y - f.y;
    const want = h > AIR.faceWind && Math.hypot(dx, dy) > 15 ? DM.atan2(dy, dx) : ws > .5 ? DM.atan2(-ENV.wy, -ENV.wx) : f.heading;
    f.turn = clamp(wrapPi(want - f.heading) / .5, -1, 1) * (.4 + .6 * J.sk);
  }
  /* A plain round: a riser pulled down slips it a little that way. Away from a canopy too near; into the wind as the
     ground comes up, to take some of the wind's speed off the landing. */
  function slipRound(sim     , L          , at        , J     , f     , h        )       {
    let sx = 0, sy = 0;
    for (let j = Math.max(0, at - 3); j <= at + 3 && j < L.length; j++) {
      if (j === at) continue;
      const v = sim.unitById(L[j]), o = v && v.jump && v.jump.state !== 'DOWN' ? v.jump.f : null;
      if (!o) continue;
      const dx = f.x - o.x, dy = f.y - o.y, d = Math.hypot(dx, dy);
      if (d < AIR.apart && d > .01 && Math.abs(f.z - o.z) < 14) { sx += dx / d; sy += dy / d; }
    }
    if (sx || sy) { f.heading = DM.atan2(sy, sx); f.slip = J.sk; return; }
    if (h <= AIR.faceWind && Math.hypot(ENV.wx, ENV.wy) > 1) { f.heading = DM.atan2(-ENV.wy, -ENV.wx); f.slip = J.sk; return; }
    f.slip = 0;
  }
  /* What he does this step, if he can do anything: the handle, his pack let down, his canopy. What his kit does without
     him: a drogue rig lets its main go, an automatic opener fires. */
  function hands(sim     , u     , L          , at        , J     , f     , h        , dt        )       {
    const able = ableOf(sim, u);
    /* (Long way down) out of twists by kicking, and his reserve, before anything else he does */
    f.kick = able ? lerp(AIR.exit.kick[0], AIR.exit.kick[1], J.sk) : 0;
    if (able) { reserveCall(sim, u, J, f, h, dt); f = J.f; }
    const R = C.RIGS[f.rig];
    if (J.on != null || J.with != null) { f.turn = 0; f.slip = 0; return; }
    if (f.stage === C.FALL && !f.cut) {
      if (J.kind === 'halo' || J.kind === 'haho') {
        /* his altimeter is set to the drop zone's ground: he pulls at his height over that, or over the ground he can
           see is nearer; the opener fires lower whoever he is. (A high opening: he pulls at his count, clear of the
           aircraft, and has the whole height to fly.) */
        const over = Math.min(f.z - J.zdz, h);
        if (able ? (J.kind === 'haho' ? sim.time - J.left >= J.pullT : over <= J.pull) : over <= AIR.halo.floor) {
          C.pull(f, able ? AIR.halo.wait : 0); u.intent = 'Pulled'; J.pulledAt = sim.time;
          /* the turn his body has as the bag lifts off his back: how square he was, by how well he was taught */
          f.spin = (rnd(sim, 'pull', u.id + ':' + J.left) * 2 - 1) * AIR.exit.pull * (1 - AIR.exit.taught * J.sk);
        }
      } else if (f.drogue > 0 && sim.time - J.left >= AIR.drogueFall) { C.pull(f, 0); J.pulledAt = sim.time; }
      return;
    }
    if (f.stage !== C.OPEN) return;
    if (!able) { f.turn = 0; f.slip = 0; return; }
    if (Math.abs(f.twist) > AIR.exit.lock) {
      f.turn = 0; f.slip = 0;
      if (!J.twisted) { J.twisted = true; AIR.stats.twisted++; u.intent = 'Kicking out of twists'; }
      return;
    }
    if (J.twisted) { J.twisted = false; u.intent = 'Canopy open, coming down'; }
    if (!J.lowered && J.pack > 0 && h <= AIR.lower) J.lowered = true;
    /* (Long way down) a line below: a wing's mark moved off it, a round turned or slipped away from it */
    const away = wireWatch(sim, u, J, f, h);
    if (away === away) {
      if (R.kind === 'wing') { if (!J.aimWire) { const T = J.aim || J.dz, d = R.Dp / 2 + AIR.wire.clear + 10; J.aimWire = true; J.aim = { x: T.x + DM.cos(away) * d, y: T.y + DM.sin(away) * d }; } }
      else if (R.turn > 0) { f.turn = clamp(wrapPi(away - f.heading) / .5, -1, 1) * (.4 + .6 * J.sk); return; }
      else { f.heading = away; f.slip = J.sk; return; }
    }
    if (R.kind === 'wing') flyWing(sim, J, f, h, dt);
    else if (R.turn > 0) steerRound(J, f, h);
    else slipRound(sim, L, at, J, f, h);
  }

  /* ---- what he comes down on -------------------------------------------------------------------------------------- */

  /* ---- (Long way down) the power lines -----------------------------------------------------------------------------
     The battle's own grid (power-grid.ts): each span's conductors where they hang, sagged, and swung by the wind
     (gridWires, gridWireAt, gridSwing). A man low over a line meets it three ways. His canopy or its lines come down
     over a conductor: it catches, and he hangs under it as he would in a tree, at the height his lines leave him, or
     comes down onto his feet under it if that is the ground. A canopy across two of the primary's phases drags them
     together under his weight: they clash, and the arc is a fault on the line (power.ts powerFault: the recloser trips,
     and a fault still there blows its branch's fuse). His body against the primary's bare conductors: across two of
     them, the line's own voltage through him from one to the other (current.ts mainsAcross, mainsDose); against one
     only while he hangs in the air, nothing flows. The low-voltage bundle is insulated: it catches, and that is all. */
  function spansOf(sim     )        {
    const Pw = sim.power, st = sim.airborne;
    if (!Pw || !Pw.spans || !sim.gridWires || !st) return [];
    if (st.spanBox && st.spanBox.n === Pw.spans.length) return st.spanBox.list;
    const list        = [];
    for (const s0 of Pw.spans) {
      if (s0.underground) continue;
      const w = sim.gridWires(s0); if (!w) continue;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
      for (let i = 0; i < w.ends.length; i += 3) { x0 = Math.min(x0, w.ends[i]); x1 = Math.max(x1, w.ends[i]); y0 = Math.min(y0, w.ends[i + 1]); y1 = Math.max(y1, w.ends[i + 1]); z1 = Math.max(z1, w.ends[i + 2]); }
      list.push({ s: s0, w, x0, y0, x1, y1, z1 });
    }
    st.spanBox = { n: Pw.spans.length, list };
    return list;
  }
  const WP = [0, 0, 0];
  /* conductor k of a span where it passes nearest (px, py) over the ground: into WP */
  function wireNear(sim     , B     , k        , px        , py        , phi        )       {
    const E = B.w.ends, o = Math.min(k, B.w.n - 1) * 6, ax = E[o], ay = E[o + 1], dx = E[o + 3] - ax, dy = E[o + 4] - ay, l2 = dx * dx + dy * dy;
    sim.gridWireAt(B.s, k, l2 > 1e-6 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0, WP, phi);
  }
  /* a man under his canopy against the spans near him, a step: true if they have him (hung on one, or brought down under it) */
  function wires(sim     , u     , J     , f     , g        , dt        )          {
    const list = spansOf(sim); if (!list.length) return false;
    const W = AIR.wire, R = C.RIGS[f.rig], c = C.coefOf(R), wing = R.kind === 'wing', rad = wing ? R.Dp / 2 : R.Dp / 2 * Math.max(.3, f.fill);
    const feet = f.z - AIR.hang, Bd = buildOf(sim, u), head = feet + Bd.stature, wide = J.wired ? W.narrow : W.body;
    const mx = Math.min(f.x, f.cx) - rad - 1, Mx = Math.max(f.x, f.cx) + rad + 1, my = Math.min(f.y, f.cy) - rad - 1, My = Math.max(f.y, f.cy) + rad + 1;
    const ax = f.cx - f.x, ay = f.cy - f.y, az = f.cz - f.z, a2 = ax * ax + ay * ay + az * az || 1, top = 1 + .25 * R.Dp / Math.sqrt(a2);
    let bare               = null, caught      = null;
    for (const B of list) {
      if (B.s.down || B.x1 < mx || B.x0 > Mx || B.y1 < my || B.y0 > My || B.z1 < feet - 3) continue;
      const phi = sim.gridSwing ? sim.gridSwing(B.s, sim.wind) : 0, mv = B.s.c !== 'lv';
      for (let k = 0; k < B.w.n; k++) {
        /* his body: an upright post of his height and width */
        wireNear(sim, B, k, f.x, f.y, phi);
        if (Math.hypot(WP[0] - f.x, WP[1] - f.y) < wide && WP[2] > feet - .1 && WP[2] < head + .1) {
          const q = (WP[2] - feet) / Bd.stature;
          if (mv) (bare || (bare = [])).push({ B, k, region: q < .48 ? 'legs' : q < .6 ? 'abdomen' : q < .78 ? 'chest' : 'arms', x: WP[0], y: WP[1], z: WP[2] });
          if (J.wireHit == null) {
            /* the wire stops his way across it as a branch does, and he goes down past it or onto it */
            J.wireHit = sim.time; f.vx *= AIR.tree.brake; f.vy *= AIR.tree.brake; AIR.stats.wires++;
            sim.log('AIRBORNE', nameOf(sim, u) + ' came down into a power line.');
          }
        }
        /* his canopy and its lines: the cone from his harness to its skirt, and the cloth over its crown */
        wireNear(sim, B, k, (f.x + f.cx) / 2, (f.y + f.cy) / 2, phi);
        const px = WP[0] - f.x, py = WP[1] - f.y, pz = WP[2] - f.z, sAx = (px * ax + py * ay + pz * az) / a2;
        if (sAx > .15 && sAx < top) {
          const rx = px - ax * sAx, ry = py - ay * sAx, rz = pz - az * sAx;
          if (rx * rx + ry * ry + rz * rz < (rad * Math.min(1, sAx) + .2) * (rad * Math.min(1, sAx) + .2)) {
            if (!caught || sAx > caught.s) caught = { B, k, s: Math.min(1, sAx), x: WP[0], y: WP[1], z: WP[2], mv, phi };
          }
        }
      }
    }
    /* across two of the primary's conductors at once: the line's voltage from one to the other, through him */
    if (bare && bare.length) {
      let a      = null, b      = null;
      for (const x of bare) for (const y of bare) if (x !== y && x.B === y.B && x.k !== y.k) { a = x; b = y; }
      if (a && sim.mainsAcross && sim.mainsDose) {
        const DN = S.gridDown || {}, L = sim.mainsAcross(u, a.region, b.region, (DN.vPh || 6350) * Math.sqrt(3));
        L.path = 'his ' + L.path + ' of a power line';
        sim.mainsDose(u, L, dt);
        if (!J.shocked) { J.shocked = sim.time; AIR.stats.shocked++; sim.log('AIRBORNE', nameOf(sim, u) + ' came down across two wires of the line: ' + Math.round(L.I) + ' A through his ' + a.region + ' and his ' + b.region + '.'); }
        if (sim.arcFlash) sim.arcFlash({ x: a.x, y: a.y, z: a.z }, 'a man across a power line', { I: L.I, V: L.V, dur: dt, len: .02 });
      }
    }
    if (!caught) return false;
    /* caught: the cloth settles over every conductor under its spread there, and on the primary two of them under it
       clash (it had counted only those the canopy's edge first met, and a canopy wider than the line's cross-arm
       seldom met two at once) */
    const P0 = caught;
    if (P0.mv) {
      let n = 0;
      for (let k = 0; k < P0.B.w.n; k++) { wireNear(sim, P0.B, k, P0.x, P0.y, P0.phi); if (Math.hypot(WP[0] - P0.x, WP[1] - P0.y) < rad && Math.abs(WP[2] - P0.z) < 2) n++; }
      if (n >= 2) clash(sim, u, P0.B, P0);
    }
    /* he hangs under it at the height his lines leave him, as under a tree's crown; low enough, he is on his feet */
    const h = P0.z - P0.s * c.len * AIR.tree.slack - AIR.hang - g;
    J.can = { x: P0.x, y: P0.y, z: P0.z, up: false, tree: -1, wire: P0.B.s.a + ':' + P0.B.s.b, slack: 0 };
    AIR.stats.onWire++;
    if (h <= .3) {
      f.vx *= AIR.tree.brake; f.vy *= AIR.tree.brake; f.vz *= AIR.tree.brake; f.z = g + AIR.hang; J.onto = AIR.fall.branches;
      sim.log('AIRBORNE', nameOf(sim, u) + '\'s canopy caught on a power line; he came down under it.');
      return false;
    }
    const K = AIR.tree, quick = h <= K.drop, foot = freeNear(sim, P0.x + (f.x - P0.x) * .5 + .9, P0.y + (f.y - P0.y) * .5);
    u.x = clamp(f.x, 1, sim.map.w - 1); u.y = clamp(f.y, 1, sim.map.h - 1); u.z = u.perchZ = h; CinderSim.menMoved();
    J.state = 'HUNG'; J.vz = 0; J.landedAt = sim.time; J.work = 0;
    J.up = { kind: 'wire', h, t: (quick ? K.quick : K.rig + h / K.climb) * AIR.wire.slow, drop: quick ? Math.max(0, h - K.reach) : 0, ex: foot.x, ey: foot.y };
    tasksOf(sim, u, J, 1);
    u.intent = 'Hung up on a power line';
    AIR.stats.hung++;
    sim.log('AIRBORNE', nameOf(sim, u) + ' is hung up on a power line, ' + Math.round(h) + ' m off the ground.');
    return true;
  }
  /* Two of the primary's phases under one canopy: pulled together by the man's weight, they clash. The arc's flash and
     its bang are the battle's (lightning.ts arcFlash), and it is a fault on the line for as long as the canopy is across
     it (power.ts powerFault): the recloser trips, and closes again onto it, and the branch's fuse blows. */
  function clash(sim     , u     , B     , P0     )       {
    if (B.s.clashAt != null) return;
    B.s.clashAt = sim.time; AIR.stats.clashes++;
    const X = AIR.wire.clash, at = { x: P0.x, y: P0.y, z: P0.z }, DA = (S.gridDown || {}).ayrton;
    const V = DA ? DA.a + DA.b * X.len + (DA.c + DA.d * X.len) / X.I : 600;
    if (sim.arcFlash) sim.arcFlash(at, 'a parachute across a power line', { I: X.I, V, dur: X.dur, len: X.len });
    if (sim.effects) sim.effects.push({ x: at.x, y: at.y, z: at.z, type: 'sparks', life: .5, max: .5, scale: 1 });
    if (sim.sound) sim.sound('arc', { x: at.x, y: at.y, volume: .8 });
    if (sim.powerFault) sim.powerFault(B.s.b, 'a parachute across the line', true, 'mv');
    sim.log('AIRBORNE', nameOf(sim, u) + '\'s canopy came down across the line: its wires clashed, and it tripped.');
  }
  /* A man who makes out a line below him, near where he will come down if nothing changes (by day further than by
     night), takes the position taught for wires and works away from it with what his canopy gives him. The bearing
     away from it, or NaN. */
  function wireWatch(sim     , u     , J     , f     , h        )         {
    if (h > 60 || h < 1) { J.wired = false; return NaN; }
    const list = spansOf(sim); if (!list.length) return NaN;
    const R = C.RIGS[f.rig], rad = R.Dp / 2, see = sim.isDark && sim.isDark() ? AIR.wire.see[1] : AIR.wire.see[0];
    const tg = h / Math.max(1, -f.vz), px = f.x + f.vx * tg, py = f.y + f.vy * tg;
    let best = Infinity, bx = 0, by = 0;
    for (const B of list) {
      if (B.s.down || B.x1 < px - 40 || B.x0 > px + 40 || B.y1 < py - 40 || B.y0 > py + 40) continue;
      for (let k = 0; k < B.w.n; k++) {
        wireNear(sim, B, k, px, py, 0);
        const d = Math.hypot(WP[0] - px, WP[1] - py);
        if (d < best && Math.hypot(WP[0] - f.x, WP[1] - f.y) < see) { best = d; bx = WP[0]; by = WP[1]; }
      }
    }
    if (best > rad + AIR.wire.clear) { J.wired = false; return NaN; }
    if (!J.wired) { J.wired = true; u.intent = 'A power line below: feet and knees together'; if (!J.sawWire) { J.sawWire = true; AIR.stats.steered++; } }
    return best > .05 ? DM.atan2(py - by, px - bx) : f.heading + Math.PI / 2;
  }

  /* the tree whose crown is round the point (x, y) at a height over the datum, if there is one */
  function crownAt(sim     , x        , y        , z        )      {
    const grid = sim.foliageGrid;
    if (!grid || !onMap(sim, x, y)) return null;
    const cell = sim.GRID_CELL || 6, pad = sim.GRID_PAD || 2, gx = Math.floor(x / cell) + pad, gy = Math.floor(y / cell) + pad;
    if (gx < 0 || gy < 0 || gx >= sim.gridW || gy >= sim.gridH) return null;
    const list = grid[gy * sim.gridW + gx];
    if (!list) return null;
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      if (c.gone || c.bush || c.tree == null) continue;
      const dx = x - c.x, dy = y - c.y, d2 = dx * dx + dy * dy;
      if (d2 > c.r * c.r) continue;
      /* its top where he is: a cone comes to a point, a round crown is a dome */
      const g = c.g != null ? c.g : groundOf(sim, c.x, c.y), s = Math.sqrt(d2) / c.r, top = g + c.z0 + (c.z1 - c.z0) * (c.shape === 2 ? 1 - s : Math.sqrt(Math.max(0, 1 - s * s)));
      if (z <= top && z >= g + c.z0 * .5) return c;
    }
    return null;
  }
  /* Into a crown: the canopy lies over the tree and stays there. He goes on down through the branches until his lines
     hold him, and hangs; in a tree shorter than his lines he reaches the ground, the branches having had some of his
     speed. */
  function snag(sim     , u     , J     , f     , g        )          {
    const c = crownAt(sim, f.x, f.y, f.z - AIR.hang);
    if (!c) return false;
    const K = AIR.tree, len = C.coefOf(C.RIGS[f.rig]).len, cg = c.g != null ? c.g : groundOf(sim, c.x, c.y);
    const h = cg + c.z1 - len * K.slack - AIR.hang - g;
    J.can = { x: c.x, y: c.y, z: cg + c.z1, up: false, tree: c.tree, slack: 0 };
    if (h <= .3) { f.vx *= K.brake; f.vy *= K.brake; f.vz *= K.brake; f.z = g + AIR.hang; J.onto = AIR.fall.branches; return false; }
    u.x = clamp(f.x, 1, sim.map.w - 1); u.y = clamp(f.y, 1, sim.map.h - 1); u.z = u.perchZ = h; CinderSim.menMoved();
    const quick = h <= K.drop, foot = freeNear(sim, c.x + (f.x - c.x) * .5 + .9, c.y + (f.y - c.y) * .5);
    J.state = 'HUNG'; J.vz = 0; J.landedAt = sim.time; J.work = 0;
    J.up = { kind: 'tree', h, t: quick ? K.quick : K.rig + h / K.climb, drop: quick ? Math.max(0, h - K.reach) : 0, ex: foot.x, ey: foot.y };
    tasksOf(sim, u, J, 1);
    u.intent = 'Hung up in a tree';
    AIR.stats.hung++;
    if (ableOf(sim, u)) sim.log('AIRBORNE', nameOf(sim, u) + ' is hung up in a tree, ' + Math.round(h) + ' m off the ground.');
    return true;
  }

  /* The battle's one law for a body meeting the ground (rotors.ts S.fallModel), at the speed his legs feel: the part
     that meets it first takes (s - 4) / 6 past 5 m/s, a man's own strength set against it; past 10 m/s what follows him
     down is hurt too, the arms he puts out going forwards and his back going any other way; past 12 his head.
     The wound is named as a landing makes it (the injury model's seam, P.woundWith, as a turned ankle names its own:
     malfunctions.ts). Nothing is cut. It is where a landing puts it: the ankle of the leg that leads, most often; the
     knee and the shin as often going forwards. Whether the bone broke is the injury model's own rule, on the energy
     past what his body takes unharmed: a landing just too hard is a sprain, one a long way too hard a break. vx, vy:
     his way over the ground, which says the leg and the part. */
  function fallLaw(sim     , u     , felt        , forwards         , vx         , vy         , tag      )         {
    const F = S.fallModel || { safe: 5, first: [4, 6, 1.6], next: [10, 8, 1.4], head: [12, 9, 1.5] };
    if (!sim.addWound || u.dead) return 0;
    const b = sim.bodyOf ? sim.bodyOf(u) : null, k = Math.sqrt(Math.max(.3, b && b.strength ? b.strength.index : 1)), s = felt / k;
    if (s < F.safe) return 0;
    const sev = clamp((s - F.first[0]) / F.first[1], .1, F.first[2]), E = 22 * Math.max(0, felt * felt - F.safe * F.safe * k * k);
    const dx = vx || 0, dy = vy || 0, vh = Math.hypot(dx, dy), ca = DM.cos(u.angle || 0), sa = DM.sin(u.angle || 0);
    const along = vh > .5 ? (dx * ca + dy * sa) / vh : 0, right = vh > .5 ? (-dx * sa + dy * ca) / vh : 0;
    const r = rnd(sim, 'site', u.id + ':' + (tag != null ? tag : sim.time)), ankle = along > .5 ? .35 : along < -.5 ? .65 : .6, knee = along > .5 ? .35 : .15;
    const site = r < ankle ? 'ankle' : r < ankle + knee ? 'knee' : r < .95 ? 'shin' : 'thigh';
    const side = Math.abs(right) > .2 ? (right > 0 ? 'R' : 'L') : rnd(sim, 'leg', u.id + ':' + (tag != null ? tag : sim.time)) < .5 ? 'L' : 'R';
    const M = sim.locoMass ? sim.locoMass(u) : 100, ctx = { site, side, vessel: 'capillary', mech: 'landing', force: Math.round(M * felt * felt / (2 * AIR.fall.ref)) };
    if (sim.woundWith) sim.woundWith(u, ctx, 'legs', sev, 'blunt', E, null); else sim.addWound(u, 'legs', sev, 'blunt', E, null);
    if (s > F.next[0]) sim.addWound(u, forwards ? 'arms' : 'chest', clamp((s - F.next[0]) / F.next[1], .1, F.next[2]), 'blunt', felt * felt * 18, null);
    if (s > F.head[0]) sim.addWound(u, 'brain', clamp((s - F.head[0]) / F.head[1], .1, F.head[2]), 'blunt', felt * felt * 18, null);
    return sev;
  }
  /* How much of a landing fall he makes, 0 (stiff) to 1 (all of it). */
  function fallOf(sim     , u     , J     , vx        , vy        , onto        )         {
    const K = AIR.fall;
    if (!ableOf(sim, u)) return K.limp;
    const B = buildOf(sim, u), R = C.RIGS[J.rig], kit = Math.max(0, B.kit - (J.packDown ? J.pack : 0)) + R.kg - R.canKg, vh = Math.hypot(vx, vy);
    const un = 1 - J.sk;
    let q = K.base + (1 - K.base) * (1 - un * un);                                 // what he was taught, most of it learnt early
    q *= 1 - clamp((kit / B.body - K.load[0]) / K.load[1], 0, K.load[2]);          // what is strapped to him
    q *= 1 - K.dark * (1 - seenOf(sim, u));                                        // not seeing it come
    q *= onto;                                                                     // what he comes down on
    /* how far off his best he is this time: mostly a little, now and then a lot; by more with the ground going by,
       and by more again when it is going by behind him */
    let wide = K.spread + K.drift[2] * clamp((vh - K.drift[0]) / K.drift[1], 0, 1);
    if (vh > .5) { const c = (vx * DM.cos(u.angle) + vy * DM.sin(u.angle)) / vh; if (c < 0) wide *= 1 - K.back * c; }
    const m = rnd(sim, 'fall', u.id + ':' + J.left);
    return clamp(q * (1 - m * m * m * Math.min(1, wide)), 0, 1);
  }
  /* The seconds each thing takes his hands once he is down, by how good they are (his parachuting and his weapon
     handling), slower in the dark and off anything he landed on. `from` 0 for all of it, 1 with the canopy and harness
     already dealt with (a man who has climbed down out of them). */
  function tasksOf(sim     , u     , J     , from        , slow         )       {
    const T = AIR.tasks, hd = sim.skill ? sim.skill(u, 'handling') : .5;
    const x = clamp(1 - (.6 * J.sk + .4 * hd) + (rnd(sim, 'hands', u.id + ':' + J.left) - .5) * .3, 0, 1), k = (slow || 1) * (1 + .3 * (1 - seenOf(sim, u)));
    const free = from ? 0 : lerp(T.free[0], T.free[1], x) * k, harness = from ? 0 : lerp(T.harness[0], T.harness[1], x) * k;
    J.tFree = free; J.tArm = free + harness + lerp(T.weapon[0], T.weapon[1], x) * k; J.tUp = J.tArm + (J.pack > 0 || !from ? lerp(T.pack[0], T.pack[1], x) * k : 0);
    J.work = 0; J.free = !!from; J.armed = false;
    u.rallyUntil = sim.time + J.tUp;
  }

  /* Meeting the ground, or what stands on it. */
  function touchdown(sim     , u     , J     , f     )       {
    const K = AIR.fall, st = AIR.stats, x = clamp(f.x, 1, sim.map.w - 1), y = clamp(f.y, 1, sim.map.h - 1), g = groundOf(sim, x, y);
    const inside = onMap(sim, f.x, f.y), wet = wetOf(sim, x, y), b = inside && sim.buildingAt ? sim.buildingAt(x, y) : null, able = ableOf(sim, u);
    u.x = x; u.y = y; CinderSim.menMoved();
    /* the speed he meets it at is his speed into it, along its normal: on a slope, less or more than his fall's own */
    let gx = 0, gy = 0;
    if (!b && wet <= 0 && sim.heightAt && inside) { gx = sim.heightAt(x + .5, y) - sim.heightAt(x - .5, y); gy = sim.heightAt(x, y + .5) - sim.heightAt(x, y - .5); }
    const vn = Math.abs(f.vz - gx * f.vx - gy * f.vy) / Math.sqrt(1 + gx * gx + gy * gy), vh = Math.hypot(f.vx, f.vy);
    const deep = wet > AIR.deep, obstacle = !b && !deep && inside && !!sim.blocked && sim.blocked(x, y, .4);
    const forwards = vh < .5 || f.vx * DM.cos(u.angle) + f.vy * DM.sin(u.angle) >= 0;
    let felt        , q = 0, sev = 0;
    if (deep) {
      /* into water: the fall law's own rule for it, and the battle's water has him from here */
      const W = (S.fallModel && S.fallModel.water) || [15, .2];
      felt = Math.max(0, vn - W[0]) + Math.min(vn, W[0]) * W[1];
      sev = fallLaw(sim, u, felt, forwards, f.vx, f.vy, J.left);
      if (u.ditchedAt == null) u.ditchedAt = sim.time;
      st.water++;
    } else {
      /* how far his body stops him over, and so the speed his legs feel */
      q = fallOf(sim, u, J, f.vx, f.vy, (b ? K.roof : obstacle ? K.onto : 1) * (J.onto || 1));
      const snow = sim.snowAt ? Math.min(.5, sim.snowAt(x, y) || 0) * K.snow : 0, d = K.stiff + (K.roll - K.stiff) * q + (b ? 0 : snow);
      /* the ground going by under him: while his feet stop his fall they are held to it by their grip (the battle's
         own footing where he lands: steep.ts footHold), so they take his way over it as well, as much of it as that
         grip can pass while it carries the landing: mu times the speed of the fall (Coulomb's limit on the push
         along the ground while the ground pushes up). Past that his feet slide, and the rest is the slide's (below). */
      const mu = sim.footHold ? Math.max(0, sim.footHold(u, 0, 0, 0, false).mu || 0) : 9 / 9.81, across = Math.min(vh, mu * vn);
      /* the speed his legs feel: by how far his body stops him over, and by the share of the landing they are left
         with as the fall hands it on */
      felt = Math.hypot(vn, across) * Math.sqrt(K.ref / d * (1 - (1 - K.share) * q));
      sev = fallLaw(sim, u, felt, forwards, f.vx, f.vy, J.left);
      /* (Long way down) Going over. With more way on him than his legs can run out, his caught feet turn him over the
         way he was going, at the battle's own rate for a body whose feet are caught (blast-throw.ts: the share of what
         they held, over his centre's height), and he comes down from his own height on top of that turn: a rod
         turning on its foot, w^2 = w0^2 + 3g/L at the flat. A landing fall done well takes it round his calf, his
         thigh, his seat and his back; what it does not take is on whatever meets the ground first: his arms going
         forward, the back of his head going backward. */
      if (vh > AIR.ground.runOut && !b && !obstacle && sim.bodyMeets && !u.dead) {
        const FY = S.flightModel || { catch: .55, com: .56 }, H = buildOf(sim, u).stature, w0 = FY.catch * across / (FY.com * H);
        const wEnd = Math.sqrt(w0 * w0 + 3 * ENV.g / H), meet = wEnd * H * (1 - q);
        J.over = { w0, wEnd, meet, forwards };
        if (forwards) { const F = S.fallModel || { safe: 5, first: [4, 6, 1.6] }; if (meet >= F.safe && sim.addWound) sim.addWound(u, 'arms', clamp((meet - F.first[0]) / F.first[1], .1, F.first[2]), 'blunt', meet * meet * 18, null); }
        else sim.bodyMeets(u, meet, 'head');
        if (meet >= 5) AIR.stats.over++;
      }
    }
    J.land = { v: vn, vh, felt, q, sev, onto: b ? 'roof' : obstacle ? 'obstacle' : deep ? 'water' : J.onto ? 'tree' : null, t: sim.time };
    J.landedAt = sim.time; J.vz = 0; J.stage = 4;
    st.down++; if (sev > 0) st.hurt++;
    if (sim.practise && able) sim.practise(u, 'parachuting', 1);
    if (!J.can) {
      /* the canopy comes down beyond him, the way it was going; in a wind that holds the cloth up it stays full */
      const R = C.RIGS[J.rig], len = C.coefOf(R).len, cv = Math.hypot(f.cvx, f.cvy), ex = cv > .3 ? f.cvx / cv : DM.cos(u.angle), ey = cv > .3 ? f.cvy / cv : DM.sin(u.angle);
      J.can = { x: x + ex * len * .8, y: y + ey * len * .8, z: g, up: !deep && !b, tree: null, slack: 0 };
    }
    if (b) {
      /* On a roof. A pitched one he comes off again, down its slope and over the eave: the battle's own fall from that
         height (blast-throw.ts) has him. A flat one he stays on until he has got himself down. */
      st.roofs++;
      const roof = b.look && b.look.roof, flat = !b.tent && (!roof || roof.kind === 'flat' || !(roof.pitch > 8));
      const ex = Math.abs(x - b.x) / (b.w / 2), ey = Math.abs(y - b.y) / (b.d / 2), sx = x >= b.x ? 1 : -1, sy = y >= b.y ? 1 : -1;
      const foot = ex >= ey ? freeNear(sim, b.x + sx * (b.w / 2 + 1), y) : freeNear(sim, x, b.y + sy * (b.d / 2 + 1));
      const top = b.top || 3.6, rise = flat ? 0 : Math.min(top - (b.ceiling || 2.6), Math.min(b.w, b.d) / 2 * DM.tan((roof && roof.pitch > 0 ? roof.pitch : 30) * DEG));
      const eave = Math.max(b.tent ? 1.2 : b.ceiling || 2.6, top - Math.max(0, rise));
      if (flat) {
        const Kt = AIR.tree, quick = top <= Kt.drop;
        J.state = 'HUNG'; u.z = u.perchZ = top;
        J.up = { kind: 'roof', h: top, t: quick ? Kt.quick : Kt.rig + top / Kt.climb, drop: quick ? Math.max(0, top - Kt.reach) : 0, ex: foot.x, ey: foot.y };
        tasksOf(sim, u, J, 1);
        u.intent = 'Down on a roof';
        if (able) sim.log('AIRBORNE', nameOf(sim, u) + ' came down on a roof' + (sev > 0 ? ' and is hurt.' : '.'));
        return;
      }
      u.inAir = false; u.z = 0; u.perchZ = 0; J.state = 'DOWN'; J.can.up = false;
      u.x = foot.x; u.y = foot.y; CinderSim.menMoved();
      if (sim.launchBody) sim.launchBody(u, (foot.x - x) * .6, (foot.y - y) * .6, 0, { z: groundOf(sim, foot.x, foot.y) + eave, why: 'off a roof', spin: 0 });
      tasksOf(sim, u, J, 0, 1.5);
      if (able) { u.posture = 'prone'; u.roe = 'hold'; u.intent = 'Came off a roof'; sim.log('AIRBORNE', nameOf(sim, u) + ' came down on a roof and went off the edge of it.'); }
      return;
    }
    u.inAir = false; u.z = 0; u.perchZ = 0; J.state = 'DOWN';
    if (obstacle) { const p = freeNear(sim, x, y); u.x = p.x; u.y = p.y; CinderSim.menMoved(); J.can.up = false; }
    tasksOf(sim, u, J, 0, obstacle ? 1.5 : deep ? 1.5 : 1);
    if (deep && !u.dead && sim.coldEnter) {
      /* In water over his head the battle's water has him (cold.ts): what floats him against what he carries, what he
         gets out of, where he swims, whether he comes up. His harness is the first thing he gets out of there; his
         pack went to the bottom on its line and is not got back. */
      const Sw = sim.coldEnter(u, { fell: true });
      if (Sw && ableOf(sim, u)) Sw.shed = { item: 'harness', until: sim.time + J.tFree };
      J.pack = 0; J.tUp = J.tArm;
      if (able) sim.log('AIRBORNE', nameOf(sim, u) + ' came down in the water' + (u.lpu ? '.' : ' with no life preserver.'));
    }
    if (!u.dead) {
      u.posture = deep ? 'stand' : 'prone'; u.roe = 'hold';
      u.intent = sev > .8 ? 'Landed badly and cannot stand' : sev > 0 ? 'Landed badly' : deep ? 'Down in the water' : 'Down: out of the harness';
      if (sev > 0) sim.log('AIRBORNE', nameOf(sim, u) + ' came down ' + (obstacle ? 'on an obstacle' : felt > 7 ? 'hard' : 'awkwardly') + ' and is hurt.');
      if (!u.incapacitated) u.suppression = clamp((u.suppression || 0) + .2, 0, 1);
    }
    /* A man killed or put out in the air arrives as a body: he gets the fall he did not have up there (bodies.ts). */
    if ((u.dead || u.incapacitated) && !u.body && sim.startCollapse) sim.startCollapse(u, !!u.dead, 'landing');
    /* The way he still has over the ground, past what he can run or roll out, is the battle's own slide. */
    if (!deep && !obstacle && sim.launchBody && (vh > AIR.ground.runOut || !able)) sim.launchBody(u, f.vx, f.vy, 0, { why: 'landing', lying: true, spin: 0, lift: .02 });
  }

  /* ---- (Long way down) what goes wrong in the air ------------------------------------------------------------------ */

  /* His reserve, by what he can see and feel: no canopy over him by the count he was taught to look up at, or coming
     down much faster than his canopy should bring him down for long enough to be sure of it. A round reserve goes out
     on his chest under whatever is left of his main; a wing that will not fly is cut away first, and his reserve is a
     second wing, flown as the first. */
  function reserveCall(sim     , u     , J     , f     , h        , dt        )       {
    const R = C.RIGS[f.rig], K = AIR.reserve;
    if (!R.res || J.reserved != null || h < K.low || f.cut) return;
    if ((J.kind === 'halo' || J.kind === 'haho') && J.pulledAt == null) return;
    /* (a drogue rig: his count is from his main's release, the drogue's few seconds of steadying not his canopy's to
       fill; it had been from the door, and every D-6 man threw his reserve as his main came out) */
    if (f.stage === C.FALL && f.drogue > 0) return;
    const t = sim.time - (J.pulledAt != null ? J.pulledAt : J.left), un = 1 - J.sk;
    let why = '';
    if (f.stage <= C.FILL && f.fill < (R.kind === 'wing' ? .9 : .5) && t > K.count * (1 + un)) why = 'none';
    else if (R.kind !== 'wing' && f.openAt >= 0) {
      if (J.vs == null || Math.abs(f.z - J.vsZ) > 200) { J.vs = C.steady(R, f.m + R.canKg, ENV.rho, 0, ENV.g, J.hang).sink; J.vsZ = f.z; }
      J.fastT = -f.vz > (1 + K.fast * (1 + un)) * J.vs ? (J.fastT || 0) + dt : 0;
      if (J.fastT > K.feel * (1 + un)) why = 'fast';
    }
    if (!why) return;
    J.reserved = sim.time; J.reserveWhy = why; AIR.stats.reserves++;
    if (typeof R.res === 'string') {
      /* the main let go, and the reserve's own pilot chute, sprung, straight into the air */
      C.cutAway(f); AIR.stats.cutaways++;
      const g = C.fresh(R.res, f.x, f.y, f.z, f.vx, f.vy, f.vz, f.m, J.hang);
      g.heading = f.heading; g.brake = .5; g.res = 1; C.pull(g, 0);
      J.f = g; J.trim = null; J.cutL = null; J.holes = 0; J.holeA = 0;
    } else C.reserve(f);
    u.intent = 'Reserve out';
    sim.log('AIRBORNE', nameOf(sim, u) + (why === 'fast' ? ' was coming down too fast and threw out his reserve.' : typeof R.res === 'string' ? ' cut away a canopy that would not fly and pulled his reserve.' : ' had no canopy over him and threw out his reserve.'));
  }

  const ACT        = [];
  /* The air coming down behind the open rounds below his: what his canopy falls through is that much less air. */
  function wakesOn(sim     , u     , f     )         {
    let w = 0;
    for (let k = 0; k < ACT.length; k++) {
      const v = ACT[k]; if (v === u) continue;
      const o = v.jump.f;
      if (o.cz > f.cz + 2 || Math.abs(o.cx - f.cx) > AIR.touch.near || Math.abs(o.cy - f.cy) > AIR.touch.near) continue;
      w += C.wakeAt(o, f.cx, f.cy, f.cz);
    }
    return w;
  }
  /* Two bodies meeting in the air: the one coming down onto the other is hurt where the other's boots and kit meet
     him, by the speed they meet at. */
  function struck(sim     , u     , J     , v     , speed        , dz        )       {
    if (!sim.addWound || u.dead || speed < 3) return;
    const site = dz > 1.2 ? 'brain' : dz > .6 ? 'chest' : dz > -.6 ? 'arms' : 'legs', sev = clamp((speed - 3) / 7, .1, 1.3);
    sim.addWound(u, site, sev, 'blunt', speed * speed * 18, null);
    if (site === 'brain' && speed > 5 && sim.knockOut) sim.knockOut(u, 10 + 6 * speed, 'struck in the air', false);
  }
  /* What he meets of the others in the air after his step: a man (bodies meet), the top of an open round below him (he
     is stood on it), or a round's lines (he is caught in them). */
  function touches(sim     , u     , J     , f     )       {
    const T = AIR.touch, feet = f.z - AIR.hang;
    for (let k = 0; k < ACT.length; k++) {
      const v = ACT[k]; if (v === u) continue;
      const K = v.jump, o = K.f;
      if (!o || K.with != null || Math.abs(o.x - f.x) > T.near || Math.abs(o.y - f.y) > T.near) continue;
      /* body to body: two men as upright posts of a man's height */
      const dx = f.x - o.x, dy = f.y - o.y, dz = f.z - o.z;
      if (dx * dx + dy * dy < T.body * T.body && Math.abs(dz) < 1.8 && !(J.met === v.id && sim.time - J.metAt < T.again)) {
        const rx = f.vx - o.vx, ry = f.vy - o.vy, rz = f.vz - o.vz, speed = Math.sqrt(rx * rx + ry * ry + rz * rz);
        J.met = v.id; J.metAt = sim.time; K.met = u.id; K.metAt = sim.time;
        if (speed > 3) {
          AIR.stats.struck++;
          struck(sim, u, J, v, speed, -dz); struck(sim, v, K, u, speed, dz);
          sim.log('AIRBORNE', nameOf(sim, u) + ' and ' + nameOf(sim, v) + ' met in the air at ' + speed.toFixed(1) + ' m/s.');
        }
        /* they part along the line between them, their way along it shared */
        const d = Math.sqrt(dx * dx + dy * dy) || 1, nx = dx / d, ny = dy / d, along = rx * nx + ry * ny;
        if (along < 0) { const m = f.m + o.m; f.vx -= along * nx * o.m / m; f.vy -= along * ny * o.m / m; o.vx += along * nx * f.m / m; o.vy += along * ny * f.m / m; }
        continue;
      }
      const R = C.RIGS[o.rig];
      if (R.kind === 'wing' || o.stage < C.FILL || o.cut || o.fill < .5) continue;
      const rad = R.Dp / 2, top = o.cz + .25 * R.Dp, cx = f.x - o.cx, cy = f.y - o.cy, d = Math.sqrt(cx * cx + cy * cy);
      /* onto its top, coming down faster than it */
      if (d < rad && feet <= top + .3 && feet >= top - .8 && f.vz < o.cvz) {
        J.on = v.id; J.onR = d; J.onX = d > .05 ? cx / d : 1; J.onY = d > .05 ? cy / d : 0; AIR.stats.onCanopy++;
        u.intent = 'On another man\'s canopy';
        sim.log('AIRBORNE', nameOf(sim, u) + ' came down on top of ' + nameOf(sim, v) + '\'s canopy.');
        return;
      }
      /* into its lines: between its skirt and its man, inside the cone they make */
      const ax = o.cx - o.x, ay = o.cy - o.y, az = o.cz - o.z, len = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
      const s = ((f.x - o.x) * ax + (f.y - o.y) * ay + (f.z - o.z) * az) / (len * len);
      if (s > .1 && s < .85) {
        const px = f.x - o.x - ax * s, py = f.y - o.y - ay * s, pz = f.z - o.z - az * s;
        if (px * px + py * py + pz * pz < (rad * s + .3) * (rad * s + .3) && K.carry == null) {
          J.with = v.id; K.carry = u.id; o.m += f.m; AIR.stats.tangled++;
          f.fill = Math.min(f.fill, C.MODEL.collapse.least); f.stage = Math.min(f.stage, C.FILL); f.lull = 1;
          u.intent = 'Tangled in another man\'s lines'; v.intent = 'Another man in my lines';
          sim.log('AIRBORNE', nameOf(sim, u) + ' went into ' + nameOf(sim, v) + '\'s lines: they are coming down together.');
          return;
        }
      }
    }
  }
  /* Stood on another man's canopy: it carries him as it carries its own man (his weight on its cloth), while he runs
     off it the way he is from its top, as he was taught, and the cloth's own slope takes him at its edge. Over the
     edge he falls on his own canopy again, which has had no air on top of the other. */
  function onCanopy(sim     , u     , J     , f     , dt        )       {
    const v = sim.unitById(J.on), K = v && v.jump, o = K && K.f;
    const R = o ? C.RIGS[o.rig] : null, T = AIR.touch;
    if (!o || (K.state !== 'CANOPY' && K.state !== 'FREEFALL') || o.stage < C.FILL || o.fill < .3) { if (o) o.press = 0; J.on = null; return; }
    const rad = R.Dp / 2, sp = (ableOf(sim, u) ? lerp(T.run[0], T.run[1], J.sk) : 0) + T.slide * J.onR / rad;
    J.onR += sp * dt;
    if (J.onR >= rad) {
      o.press = 0; J.on = null;
      f.vx = o.cvx + J.onX * sp; f.vy = o.cvy + J.onY * sp;
      u.intent = 'Off the other canopy';
      return;
    }
    f.x = o.cx + J.onX * J.onR; f.y = o.cy + J.onY * J.onR; f.z = o.cz + .25 * R.Dp + AIR.hang;
    f.vx = o.cvx; f.vy = o.cvy; f.vz = o.cvz;
    o.press = Math.max(0, f.m * ENV.g - f.tension);
  }
  /* A man caught in this man's lines comes down with him, beside him, his own canopy round their lines: his weight is
     on this canopy, and his body's drag and his reserve's on this man's. */
  function carrying(sim     , u     , J     , f     , dt        )       {
    const v = sim.unitById(J.carry), K = v && v.jump, o = K && K.f;
    if (!o || K.with !== u.id) { J.carry = null; return; }
    C.reserveStep(o, dt, Math.hypot(f.vx, f.vy, f.vz));
    f.area = J.hang + K.hang + o.resA;
  }
  function hangWith(sim     , u     , J     , f     )       {
    const v = sim.unitById(J.carry), K = v && v.jump, o = K && K.f;
    if (!o) return;
    const s = (J.i - K.i) >= 0 ? 1 : -1, hx = -DM.sin(f.heading) * .7 * s, hy = DM.cos(f.heading) * .7 * s;
    o.x = f.x + hx; o.y = f.y + hy; o.z = f.z - .2; o.vx = f.vx; o.vy = f.vy; o.vz = f.vz;
    /* his canopy wrapped about their lines, half way up them */
    o.cx = (f.x + f.cx) / 2 + hx; o.cy = (f.y + f.cy) / 2 + hy; o.cz = (f.z + f.cz) / 2; o.cvx = f.cvx; o.cvy = f.cvy; o.cvz = f.cvz;
    const g = groundOf(sim, o.x, o.y), feet = o.z - AIR.hang;
    v.x = clamp(o.x, 1, sim.map.w - 1); v.y = clamp(o.y, 1, sim.map.h - 1); v.z = v.perchZ = Math.max(0, feet - g);
    K.vz = o.vz; K.cx = o.cx - o.x; K.cy = o.cy - o.y; K.cz = o.cz - feet; K.fill = o.fill; K.hd = o.heading; K.stage = o.stage; K.tw = o.twist; K.res = o.res;
  }
  /* This man is down (or caught): the one in his lines comes down with him there. */
  function letGo(sim     , u     , J     , f     )       {
    const v = sim.unitById(J.carry), K = v && v.jump, o = K && K.f;
    J.carry = null; f.area = J.hang;
    if (!o) return;
    f.m = Math.max(40, f.m - o.m); K.with = null;
    o.vx = f.vx; o.vy = f.vy; o.vz = f.vz;
    if (K.state === 'CANOPY' || K.state === 'FREEFALL') touchdown(sim, v, K, o);
  }

  /* Every man in the air, a step. */
  function flyMen(sim     , state     , dt        )       {
    const L           = state.jumpers;
    /* (Long way down) who is in the air this step: each man comes down among the others, in their air */
    ACT.length = 0;
    for (let i = 0; i < L.length; i++) { const v = sim.unitById(L[i]), K = v && v.jump; if (K && K.f && (K.state === 'FREEFALL' || K.state === 'CANOPY')) ACT.push(v); }
    /* (Open sky 7.364) and for the rounds that pass among them (roundMeets) */
    { let up = UP.get(sim); if (!up) UP.set(sim, up = []); up.length = 0; for (let i = 0; i < ACT.length; i++) up.push(ACT[i]); }
    for (let i = 0; i < L.length; i++) {
      const u = sim.unitById(L[i]), J = u && u.jump;
      let f = J && J.f;
      if (!f || (J.state !== 'FREEFALL' && J.state !== 'CANOPY')) continue;
      if (J.with != null) {
        /* caught in another man's lines: carried by him (hangWith), unless he is no longer in the air */
        const w = sim.unitById(J.with);
        if (w && w.jump && w.jump.carry === u.id && (w.jump.state === 'CANOPY' || w.jump.state === 'FREEFALL')) continue;
        J.with = null;
      }
      airAt(sim, f);
      if (f.stage >= C.FILL && ACT.length > 1) { const w = wakesOn(sim, u, f); ENV.cwz -= w; J.wake = w; }
      const g0 = groundOf(sim, f.x, f.y);
      hands(sim, u, L, i, J, f, f.z - AIR.hang - g0, dt);
      f = J.f;
      if (J.carry != null) carrying(sim, u, J, f, dt);
      const lull = f.lull;
      /* (Open sky 7.364) the lab's hand on him, then his flight; and from what the step did to his speed, how his body
         swings under his risers */
      const D = dynOf(J), v0x = f.vx, v0y = f.vy, v0z = f.vz;
      if (D.hand) handOn(D, f, dt);
      f.face = J.face;                       // (a round that cannot be turned: its cloth and lines over him as he faces)
      C.step(f, dt, ENV);
      swing(J, D, f, v0x, v0y, v0z, dt);
      limbs(u, J, D, f, sim.time, dt);
      if (f.lull > C.MODEL.collapse.t && !(lull > C.MODEL.collapse.t)) { AIR.stats.collapsed++; if (J.on == null && J.with == null) u.intent = 'Canopy collapsed'; }
      if (J.on != null) onCanopy(sim, u, J, f, dt);
      else if (ACT.length > 1) touches(sim, u, J, f);
      if (J.carry != null) hangWith(sim, u, J, f);
      if (f.gPeak > AIR.stats.gPeak) AIR.stats.gPeak = f.gPeak;
      if (J.state === 'FREEFALL' && f.stage === C.OPEN) {
        J.state = 'CANOPY'; J.openAt = sim.time; f.area = J.hang; AIR.stats.opened++;
        J.flareAt = Math.max(2, AIR.wing.flare + (rnd(sim, 'flare', u.id + ':' + J.left) - .5) * 2 * AIR.wing.judge * (1 - J.sk) * (2.5 - 1.5 * seenOf(sim, u)));
        u.intent = 'Canopy open, coming down';
      }
      const g = groundOf(sim, f.x, f.y), feet = f.z - AIR.hang, h = feet - g;
      /* his pack, let down on its line, is on the ground before he is: the canopy has that much less to carry */
      /* (Open sky 7.364: by where the pack is on its line, which swings under him; it had been his own height) */
      if (J.lowered && J.pack > 0 && packStep(sim, J, D, f, dt) && !J.packDown) { J.packDown = true; f.m = Math.max(40, f.m - J.pack); }
      if (h < AIR.tree.look && f.stage >= C.FILL && !J.can && snag(sim, u, J, f, g)) { if (J.carry != null) letGo(sim, u, J, f); if (J.on != null) J.on = null; continue; }
      if (h < AIR.wire.look && f.stage >= C.FILL && !J.can && wires(sim, u, J, f, g, dt)) { if (J.carry != null) letGo(sim, u, J, f); if (J.on != null) J.on = null; continue; }
      const b = h < 60 && onMap(sim, f.x, f.y) && sim.buildingAt ? sim.buildingAt(f.x, f.y) : null;
      if (feet <= g + (b ? b.top || 3.6 : Math.max(0, wetOf(sim, f.x, f.y)))) { touchdown(sim, u, J, f); if (J.carry != null) letGo(sim, u, J, f); continue; }
      /* where the battle has him: over the ground at his height (a man past the battle's edge is held at it, and
         drawn where he is: J.ox, J.oy) */
      u.x = clamp(f.x, 1, sim.map.w - 1); u.y = clamp(f.y, 1, sim.map.h - 1); u.z = u.perchZ = h > 0 ? h : 0; CinderSim.menMoved();
      J.ox = f.x - u.x; J.oy = f.y - u.y;
      /* (Long way down) high up: the air's thinness, from his bottle while it lasts (thin-air.ts), and its cold on him
         by the cold's own heat law (cold.ts), through his dress, in the wind he makes */
      if (f.z > 2500 || u.hypoxia > 0) {
        const A = AA(), datum = Number.isFinite(sim.datumASL) ? sim.datumASL : 0;
        if (sim.thinAir) sim.thinAir(u, f.z + datum, dt, false);
        if (A && sim.coldHeat && J.suit != null && !u.dead) {
          if (u.coreT === undefined) u.coreT = 37;
          if (sim.coldOf) sim.coldOf(u);
          const air = A.airOf(sim, f.z, undefined, sim.time || 0);
          sim.coldHeat(u, dt, 0, { a: air.T - 273.15, wind: Math.hypot(f.vx - ENV.wx, f.vy - ENV.wy, f.vz - ENV.wz), kit: J.suit });
        }
      }
      const R = C.RIGS[f.rig];
      if (R.kind === 'wing' || R.turn > 0) J.face = f.heading;
      /* (turned from his canopy by his twists until he has kicked out of them) */
      u.angle = J.face + f.twist;
      J.vz = f.vz; J.cx = f.cx - f.x; J.cy = f.cy - f.y; J.cz = f.cz - feet; J.fill = f.fill; J.hd = f.heading; J.br = f.brake; J.stage = f.stage; J.g = f.gNow;   // (the canopy over his feet)
      J.tw = f.twist; J.res = f.res; J.rig = f.rig;
      /* (Open sky 7.364) for the picture of him: the riser he has pulled down and the toggle he has down, and the
         air's way past his canopy (m/s), which is what a cut line streams in */
      J.sl = f.slip; J.tn = f.turn;
      { const w = J.rw || (J.rw = [0, 0, 0]); w[0] = ENV.cwx - f.cvx; w[1] = ENV.cwy - f.cvy; w[2] = ENV.cwz - f.cvz; }
    }
  }

  P.updateAirborne = function (           dt     ) {
    const state = this.airborne;
    if (!state || !C) return;
    if (!state.jumpers) state.jumpers = [];
    if (state.aircraft.length) flyAircraft(this, state, dt);
    if (state.jumpers.length) flyMen(this, state, dt);
    if (state.loads && state.loads.length && this.updateLoads) this.updateLoads(dt);
  };

  /* ---- loads -------------------------------------------------------------------------------------------------------- */

  const loadOf = (rigId        )      => AIR.loads[rigId] || AIR.loads.g14;
  /* A load pushed off the ramp on its rollers, its canopy's static line to the aircraft. Under its canopy it is flown by
     the same physics as a man's; where it comes down it is one of the battle's own crates (things.ts), put there at the
     speed it arrived with, to land, tip and come to rest as any crate does, on whatever is under it. */
  P.dropLoad = function (           aircraft     , index     , o      ) {
    const sim = this, state = sim.airborne, team = aircraft.team;
    const rigId = o && o.rig ? o.rig : aircraft.rig && C.RIGS[aircraft.rig] && C.RIGS[aircraft.rig].cargo ? aircraft.rig : rigFor(sim, team, 'bundle'), R = C.RIGS[rigId], K = o && o.K ? o.K : loadOf(rigId);
    const hd = aircraft.angle || 0, fx = DM.cos(hd), fy = DM.sin(hd), sp = aircraft.speed || 0, D = AIR.ramp;
    const avx = aircraft.vx != null ? aircraft.vx : fx * sp, avy = aircraft.vy != null ? aircraft.vy : fy * sp, avz = aircraft.vz || 0;
    /* off the ramp, or (a door bundle) where it is pushed out of a door */
    /* ((Brought down 7.363) off the ramp its aircraft's drawing has, as the body stands, where it has one) */
    const at = o && o.at, on = at ? null : placeOn(aircraft, D.load);
    const px = at ? at.x : on ? on.x : aircraft.x - fx * D.back, py = at ? at.y : on ? on.y : aircraft.y - fy * D.back, pz = at ? at.z : on ? on.z : aircraft.z - D.down;
    /* its drag as the battle counts a tumbling crate's (things.ts: its mean face) */
    const pl = o && o.platform, out = pl ? pl.out : D.out;
    const f = C.fresh(rigId, px, py, pz, at ? at.vx : avx - fx * out, at ? at.vy : avy - fy * out, at ? at.vz : avz, K.kg, 1.05 * Math.pow(K.l * K.w * K.h, 2 / 3));
    /* (a platform: the extraction parachute that pulled it out goes on to draw its canopies from their bags) */
    if (pl) C.pull(f, 0, AIR.heavy.extract); else C.hook(f, px, py, pz, avx, avy, avz);
    const r      = { id: 'load-' + (state.loadN = (state.loadN || 0) + 1), team, rig: rigId, kind: K.kind, l: K.l, w: K.w, h: K.h, kg: K.kg, rounds: K.rounds || 0, state: 'FALL',
      platform: pl ? { cls: pl.cls, n: pl.n, sys: pl.sys, rockets: pl.rockets, vKg: pl.vKg, design: pl.design } : null, vehicle: null,
      x: px, y: py, z: pz, vz: avz, cx: 0, cy: 0, cz: 0, fill: 0, hd, stage: 0, from: aircraft.id, left: sim.time, thing: null, downAt: 0, i: index };
    Object.defineProperty(r, 'f', { value: f, enumerable: false, writable: true });
    Object.defineProperty(r, 't', { value: null, enumerable: false, writable: true });
    (state.loads || (state.loads = [])).push(r);
    lighten(aircraft, K.kg + R.kg);
    /* (Long way down) a platform's vehicle is the battle's own from the moment it leaves the ramp: it hangs under its
       canopies standing on its honeycomb, where the battle can see it and shoot at it, empty and rigged */
    if (pl) airVehicle(sim, r, pl);
    return r;
  };
  function airVehicle(sim     , r     , P0     )      {
    if (!sim.makeVehicle) return null;
    const v = sim.makeVehicle(r.team, P0.cls, { x: clamp(r.x, 2, sim.map.w - 2), y: clamp(r.y, 2, sim.map.h - 2), angle: r.hd }, 'drop-' + r.id);
    if (!v) return null;
    r.vehicle = v.id;
    /* empty: no crew made for it (crewmen.ts makes one only for a seat still marked taken) */
    for (const c of v.crew || []) { c.dismounted = true; c.unitId = null; }
    v.parked = true;
    v.rigged = { load: r.id, work: 0, need: lerp(AIR.heavy.derig[0], AIR.heavy.derig[1], .5), at: null, platform: { l: r.l, w: r.w, sys: P0.sys, n: P0.n } };
    carryVehicle(sim, r, v);
    return v;
  }
  /* where the vehicle is on its platform: over the ground by the deck and the honeycomb under its wheels (the drawing
     stands a hull on floatZ over the ground, as it floats an amphibian's) */
  function carryVehicle(sim     , r     , v     )       {
    const H = AIR.heavy.platform, x = clamp(r.x, 2, sim.map.w - 2), y = clamp(r.y, 2, sim.map.h - 2);
    v.x = x; v.y = y; v.angle = r.hd;
    v.floatZ = Math.max(0, r.z - r.h / 2 + H.deck + H.honeyH - groundOf(sim, x, y));
  }
  function vehicleOf(sim     , id     )      {
    for (const v of sim.vehicles || []) if (v.id === id) return v;
    return null;
  }
  /* (Long way down) A platform down. Rockets first, if it has them: fired as the probe under it touches, they take
     their impulse off its fall. Then the honeycomb: it crushes at the one force that stops the platform's design speed
     in its stroke, so the deceleration is the same whatever the speed, and a faster platform uses more of the stroke;
     faster still and it runs out, and what is left of the fall is on the vehicle's frame (armor.ts: its structure).
     The vehicle is the battle's own from here (vehicles.ts), standing on its platform rigged, empty on purpose as a
     vehicle on a park is (armor.ts reads v.parked: not a crew that will not come round), until its crew have
     de-rigged it. */
  function landPlatform(sim     , r     , f     , x        , y        , top        )       {
    const H = AIR.heavy, P0 = r.platform, M = r.kg, g = ENV.g || 9.81;
    let vz = Math.max(0, -f.vz);
    if (P0.rockets) vz = Math.max(0, vz - P0.n * H.rockets.dv * H.rockets.kg / M);   // (a set on each canopy's risers)
    const vd = P0.rockets ? Math.max(4, P0.design - H.rockets.dv) : P0.design, s = H.platform.stroke, a = vd * vd / (2 * s);
    const used = vz * vz / (2 * a), rest = vz > vd ? Math.sqrt(vz * vz - vd * vd) : 0;
    r.land = { v: -f.vz, vz, vh: Math.hypot(f.vx, f.vy), g: a / g + 1, stroke: Math.min(s, used), rest };
    AIR.stats.platforms++; if (rest > 0) AIR.stats.bottomed++;
    const v = (r.vehicle != null && vehicleOf(sim, r.vehicle)) || airVehicle(sim, r, P0);
    if (!v || !v.rigged) return;
    v.x = clamp(x, 2, sim.map.w - 2); v.y = clamp(y, 2, sim.map.h - 2); v.angle = r.hd;
    /* standing on what the honeycomb has left under it */
    v.floatZ = H.platform.deck + Math.max(.05, H.platform.honeyH - r.land.stroke);
    v.rigged.at = sim.time;
    if (rest > 0) {
      /* what the honeycomb did not take: the energy of the rest of the fall, on the vehicle's frame */
      const E = .5 * M * rest * rest;
      /* (EST: a vehicle's frame written off by thirty joules a kilogram of it, as a fall of 7.7 m/s onto it would) */
      if (v.structure != null) v.structure = clamp(v.structure - E / (P0.vKg * 30), 0, 1);
    }
    sim.log('AIRBORNE', 'A ' + ((sim.vehicleClass && sim.vehicleClass(v).name) || 'vehicle') + ' is down on its platform' + (rest > 0 ? ', hard: its honeycomb ran out' : '') + '. Its crew are coming to de-rig it.');
  }
  function landLoad(sim     , r     , f     , x        , y        , top        )       {
    if (r.platform) {
      const state = sim.airborne, len = C.coefOf(C.RIGS[r.rig]).len;
      r.state = 'DOWN'; r.downAt = sim.time; r.x = x; r.y = y; r.z = top; r.vz = 0; r.stage = 4;
      (state.cloth || (state.cloth = [])).push({ id: r.id, rig: r.platform.sys, x: x + DM.cos(r.hd) * len * .6, y: y + DM.sin(r.hd) * len * .6, z: top, tree: -1, at: sim.time, n: r.platform.n });
      landPlatform(sim, r, f, x, y, top);
      return;
    }
    const state = sim.airborne, len = C.coefOf(C.RIGS[r.rig]).len, cv = Math.hypot(f.cvx, f.cvy), ex = cv > .3 ? f.cvx / cv : DM.cos(r.hd), ey = cv > .3 ? f.cvy / cv : DM.sin(r.hd);
    r.state = 'DOWN'; r.downAt = sim.time; r.x = x; r.y = y; r.z = top + r.h / 2; r.land = { v: -f.vz, vh: Math.hypot(f.vx, f.vy) }; r.vz = 0; r.stage = 4;
    (state.cloth || (state.cloth = [])).push({ id: r.id, rig: r.rig, x: x + ex * len * .8, y: y + ey * len * .8, z: top, tree: -1, at: sim.time });
    if (sim.thingAdd) { r.t = sim.thingAdd(r.kind, { x, y, z: top + r.h / 2 + .02, vx: f.vx, vy: f.vy, vz: f.vz, yaw: r.hd }, { l: r.l, w: r.w, h: r.h, m: r.kg, label: 'Dropped load' }); r.thing = r.t ? r.t.id : null; }
    AIR.stats.loads++;
    sim.log('AIRBORNE', 'A load is down at grid ' + (sim.gridOf ? sim.gridOf({ x, y }) : Math.round(x) + ',' + Math.round(y)) + '.');
  }
  P.updateLoads = function (           dt     ) {
    const sim = this, state = sim.airborne, L = state.loads;
    let n = 0;
    for (let i = 0; i < L.length; i++) {
      const r = L[i], f = r.f;
      let keep = true;
      if (r.state === 'FALL' || r.state === 'CANOPY') {
        if (!f) keep = false;
        else {
          airAt(sim, f); C.step(f, dt, ENV);
          if (r.state === 'FALL' && f.stage === C.OPEN) r.state = 'CANOPY';
          const x = clamp(f.x, 2, sim.map.w - 2), y = clamp(f.y, 2, sim.map.h - 2), g = groundOf(sim, x, y);
          const b = f.z - g < 60 && onMap(sim, f.x, f.y) && sim.buildingAt ? sim.buildingAt(x, y) : null, top = g + (b ? b.top || 3.6 : Math.max(0, wetOf(sim, x, y)));
          if (f.z - r.h / 2 <= top) landLoad(sim, r, f, x, y, top);
          else {
            r.x = f.x; r.y = f.y; r.z = f.z; r.vz = f.vz; r.cx = f.cx - f.x; r.cy = f.cy - f.y; r.cz = f.cz - f.z; r.fill = f.fill; r.hd = f.heading; r.stage = f.stage;
            if (r.vehicle != null) { const v = vehicleOf(sim, r.vehicle); if (v && v.rigged) carryVehicle(sim, r, v); }
          }
        }
      } else {
        if (r.platform) { keep = derig(sim, r, dt); if (keep) L[n++] = r; continue; }
        const t = r.t;
        if (t && !t.gone) { r.x = t.px; r.y = t.py; r.z = t.pz; }
        /* at rest where it lies: an ammunition point (ammunition.ts), the crate itself still the battle's crate */
        if (!t || t.asleep || t.gone || t.broken || sim.time - r.downAt > 10) {
          if (sim.dropCache && onMap(sim, r.x, r.y)) sim.dropCache(r.team, { x: r.x, y: r.y }, r.rounds);
          keep = false;
        }
      }
      if (keep) L[n++] = r;
    }
    L.length = n;
  };

  /* (Long way down) De-rigging: each of its crew within reach of it, on his feet and able, works at it; their work
     shared, it is done when it adds up to the job's. Then they take their stations, as its crew. */
  function derig(sim     , r     , dt        )          {
    const v = sim.vehicles && sim.vehicles.find((w     ) => w.id === r.vehicle), R0 = v && v.rigged;
    const men = sim.units.filter((u     ) => u.dropCrewFor === r.id && u.alive && !u.dead && !u.jump);
    if (!v || !R0 || v.destroyed || v.knockedOut) { for (const u of men) letCrewGo(u); return false; }
    let working = 0;
    const asked = r.asked || (r.asked = {});
    for (const u of men) {
      if (!ableOf(sim, u)) continue;
      if (Math.hypot(u.x - v.x, u.y - v.y) < AIR.heavy.near + Math.max(v.w, v.d) / 2) {
        working++; u.intent = 'De-rigging the vehicle'; u.path = []; u.goal = null;
      }
      /* one not there yet who has lost his way to it: on his way again */
      else if ((!u.path || !u.path.length || !u.manual) && sim.time - (asked[u.id] || -99) > 5) { asked[u.id] = sim.time; makeFor(sim, u, v); }
    }
    R0.work += working * dt;
    if (R0.work < R0.need) return true;
    v.rigged = null; v.parked = false; v.floatZ = 0;
      /* driven off: its platform stays where it came down, its honeycomb as the landing left it */
      (sim.airborne.decks || (sim.airborne.decks = [])).push({ x: r.x, y: r.y, hd: r.hd, l: r.l, w: r.w, crushed: r.land ? r.land.stroke : 0 }); AIR.stats.derigged++;
    let k = 0;
    for (const c of v.crew || []) {
      if (c.passenger || !men[k]) continue;
      crewBack(sim, v, c, men[k++]);
    }
    for (; k < men.length; k++) { letCrewGo(men[k]); if (sim.takeSeat) sim.takeSeat(v, men[k]); }
    sim.log('AIRBORNE', 'The dropped ' + ((sim.vehicleClass && sim.vehicleClass(v).name) || 'vehicle') + ' is de-rigged and crewed.');
    return false;
  }
  /* A crewman to his dropped vehicle, on an order of his own that his section leaves alone until it is done, as a man
     given one by name is (ai-orders.ts: his place in the section's drill let go, u.manual; ai-soldier.ts runs his drill
     place only for a man without one). It had been an order like any other, and the section's next drill took him. */
  function makeFor(sim     , u     , v     )       {
    u.manual = true; u.slot = null; u.errand = null; u.commitUntil = 0;
    sim.assignTactical(u, { x: v.x, y: v.y }, 'Making for the dropped vehicle');
  }
  /* the order done, or nothing left to do it for: his section's again */
  function letCrewGo(u     )       { u.manual = false; u.dropCrewFor = null; }
  /* A man into a station of a vehicle as its crewman: the seat holds who he is (as embark.ts takes a seat), and he is
     seated as crewmen.ts seats a station's soldier. */
  function crewBack(sim     , v     , c     , u     )       {
    const p = (sim.ensurePerson ? sim.ensurePerson(u) : u.person) || {};
    /* who he is, on the station's record, which keeps its own place (embark.ts takeSeat: the record a copy, his own
       person untouched and his again when he gets out) */
    const keep = { id: c.id, station: c.station, role: c.role, passenger: false, seat: c.seat };
    Object.assign(c, p, keep, { name: p.name || u.squad, personRef: p, condition: 'Able', injury: 0, stress: 0, cause: null, dismounted: false, unitId: u.id });
    u.alive = false; u.editorRemoved = true; u.mounted = v.id; u.crewOf = v.id; u.seat = null; u.path = []; u.goal = null; u.x = v.x; u.y = v.y;
    letCrewGo(u);
    u.intent = 'Crew of the ' + ((sim.vehicleClass && sim.vehicleClass(v).name) || 'vehicle') + ': ' + String(c.station).toLowerCase();
    CinderSim.menMoved();
  }
  /* (kept: the landing as something else may hand it over, a man put down where he is at a speed) */
  P.landOne = function (           u     , jump     , speed     ) {
    const J = jump || u.jump || (u.jump = {});
    if (!J.rig) J.rig = rigFor(this, u.team, 'line');
    if (J.sk == null) J.sk = skillOf(this, u);
    if (J.left == null) J.left = this.time;
    touchdown(this, u, J, { x: u.x, y: u.y, z: groundOf(this, u.x, u.y), vx: 0, vy: 0, vz: -Math.abs(speed || 0), cvx: 0, cvy: 0 });
    const L = this.airborne && (this.airborne.jumpers || (this.airborne.jumpers = []));
    if (L && !L.includes(u.id)) L.push(u.id);
  };

  /* ---- once he is down ---------------------------------------------------------------------------------------------- */

  /* His canopy on the ground in the wind. It stays full while the wind's pressure holds its cloth up; full, it pulls with
     its drag in that wind, and where that is more than the ground holds him by he goes with it (the battle's slide,
     towed: blast-throw.ts t.tow) until a riser is freed or the wind lets it fall. */
  const LIE      = { _gk: NaN, _gR: null };   // (the grip under a man lying still is asked afresh: nothing is kept on him)
  function dragged(sim     , u     , J     , dt        )       {
    const c = J.can, R = C.RIGS[J.rig], co = C.coefOf(R), A = AA(), K = AIR.ground, t = u.thrown;
    const w = A ? A.wind(sim, u.x, u.y, groundOf(sim, u.x, u.y) + 3, sim.time || 0, WV) : sim.wind || WV;
    const rx = (w.x || 0) - (t ? t.vx : 0), ry = (w.y || 0) - (t ? t.vy : 0), v = Math.hypot(rx, ry), q = .5 * 1.225 * v * v;
    const shown = co.wing ? co.S0 : Math.PI * R.Dp * R.Dp / 4;
    /* The cloth comes down when the wind no longer holds it up, and that takes as long as a sheet of its weight takes
       to sink its own height through the air (a T-11's 11 kg over 57 m^2 sinks at 1.6 m/s: 2.6 s from 4 m, with
       `sheet` the drag of a sheet met flat). So a lull, or a man still sliding with the wind as he lands, leaves it
       standing: slack, pulling nothing, and full again when the wind is back on it. */
    const held = q * K.lift * shown >= co.canKg * 9.81;
    c.slack = held ? 0 : (c.slack || 0) + dt;
    if (J.free || c.slack * Math.sqrt(2 * co.canKg * 9.81 / shown / (1.225 * K.sheet)) > Math.sqrt(shown / Math.PI)) { c.up = false; if (t && t.tow) t.tow = null; return; }
    if (!held) { if (t && t.tow) t.tow = null; return; }
    /* what the ground holds him by where he lies: the battle's own grip on a body there (steep.ts S.bodyGrip: snow, ice,
       rock, wet grass), the slide's own elsewhere, as the slide itself reads it (blast-throw.ts). On snow that is a
       third of what turf holds him by, and any wind that keeps the canopy up takes him with it. */
    LIE._gk = NaN;
    const G = S.bodyGrip ? S.bodyGrip(sim, u, t || LIE) : null;
    const M = sim.locoMass ? sim.locoMass(u) : 100, mu = G ? G.mu : (S.flightModel && S.flightModel.slide > 0 ? S.flightModel.slide : 9) / 9.81;
    /* its pull along the ground, with what its lift takes off the ground's hold on him counted as pull */
    const F = q * (co.wing ? co.S0 : co.cdS) * K.area * (DM.cos(K.rise) + mu * DM.sin(K.rise));
    const pulls = F > mu * M * 9.81;
    if (t) {
      const tow = t.tow || (t.tow = { x: 0, y: 0 }); tow.x = F * rx / v; tow.y = F * ry / v;
      const s = Math.hypot(t.vx, t.vy); J.drag = (J.drag || 0) + s * dt;
      /* (Long way down) The ground's own unevenness knocks at him as he goes over it: each bump meets him at his speed
         times its slope, and he meets one every bump's spacing. What they put into his trunk adds up (half a third of
         his mass at each bump's speed, so many a second) to a bruising; his head, going first by his shoulders, meets
         each at that speed, and past what a head takes (the battle's own law, blast-throw.ts) it is hurt. */
      if (t.landed && s > 1 && sim.footingAt && !u.dead) {
        const DR = AIR.drag, ft = sim.footingAt(u.x, u.y), k = ft.snow > .02 || ft.water > .3 ? 0 : ft.rock ? DR.rough.rock : DR.rough[ft.ground] != null ? DR.rough[ft.ground] : DR.rough.soil, vk = s * k;
        J.knock = (J.knock || 0) + .5 * (M / 3) * vk * vk * (s / DR.pitch) * dt;
        if (J.knock >= DR.dose && sim.addWound) { sim.addWound(u, 'chest', clamp(J.knock / DR.full, .05, .6), 'blunt', J.knock, null); J.knock = 0; AIR.stats.knocks++; }
        if (vk >= DR.head && sim.bodyMeets && sim.time - (J.headAt || -9) >= DR.pitch / s) { J.headAt = sim.time; sim.bodyMeets(u, vk, 'head'); AIR.stats.knocks++; }
      }
    }
    else if (pulls && sim.launchBody && sim.launchBody(u, 0, 0, 0, { why: 'dragged', lying: true, spin: 0, lift: .02 })) u.thrown.tow = { x: F * rx / v, y: F * ry / v };
    /* dragged: its pull is more than the ground holds him by, whether it caught him still sliding from his landing or lying still */
    if (pulls && u.thrown && !J.wasDragged) { J.wasDragged = true; AIR.stats.dragged++; if (ableOf(sim, u)) sim.log('AIRBORNE', nameOf(sim, u) + ' is being dragged by his canopy.'); }
    const len = co.len * .8;
    c.x = u.x + (v > .1 ? rx / v : 0) * len; c.y = u.y + (v > .1 ? ry / v : 0) * len;
    /* (Long way down) the cloth going over the ground meets what stands on it: a tree's lower branches or a wall hold
       it, and a canopy held pulls him no further. (Knocked out, a man was otherwise dragged as long as the wind held,
       across the battle.) */
    if (u.thrown && u.thrown.tow) {
      const gc = groundOf(sim, c.x, c.y), tree = crownAt(sim, c.x, c.y, gc + 2), wall = !tree && sim.buildingAt ? sim.buildingAt(c.x, c.y) : null;
      if (tree || wall) { c.up = false; u.thrown.tow = null; AIR.stats.snagged++; sim.log('AIRBORNE', nameOf(sim, u) + '\'s canopy has caught on ' + (tree ? 'a tree' : 'a wall') + ' and holds him.'); }
    }
  }
  /* (Long way down) A man who cannot free himself (out, or too badly hurt) is dragged until his canopy is held. The
     nearest man of his side who is out of his own harness, his own section first, runs him down: he hauls in a riser,
     or gets round to the cloth's far side as jumpers are taught, whichever he reaches first. He makes for the man, who
     lies where a man can stand (the cloth may be over water or a wall); the battle's man on his own legs, on an errand
     (ai-soldier.ts: kept to before his slot) set again each second for where the man has got to. A loaded man who has
     just landed does not always catch a canopy in a strong wind, and that is the wind's. */
  function helpWith(sim     , u     , J     )       {
    const c = J.can, H = AIR.help;
    let h = J.helper != null && sim.unitById ? sim.unitById(J.helper) : null;
    if (!h || !ableOf(sim, h) || h.jump || h.vehicle) {
      h = null; let best = Infinity;
      for (const v of sim.units) {
        if (v === u || v.team !== u.team || v.jump || v.inAir || v.vehicle || v.pw || !ableOf(sim, v)) continue;
        const d = Math.hypot(v.x - u.x, v.y - u.y);
        if (d > H.reach) continue;
        const cost = d + (v.squad === u.squad ? 0 : 100);
        if (cost < best) { best = cost; h = v; }
      }
      J.helper = h ? h.id : null;
      if (h) sim.log('AIRBORNE', nameOf(sim, h) + ' runs for ' + nameOf(sim, u) + '\'s canopy.');
    }
    if (!h) return;
    const R = C.RIGS[J.rig], co = R && C.coefOf(R), rc = co ? (co.wing ? Math.sqrt(co.S0) / 2 : R.Dp / 2) : 3;
    if (Math.hypot(h.x - u.x, h.y - u.y) <= H.at || Math.hypot(h.x - c.x, h.y - c.y) <= rc + H.at) {
      c.up = false; if (u.thrown && u.thrown.tow) u.thrown.tow = null; J.helper = null; AIR.stats.runDown++;
      if (h.errand && h.errand.why === RUN) { h.errand = null; h.slotMoved = true; }
      sim.log('AIRBORNE', nameOf(sim, h) + ' has run down ' + nameOf(sim, u) + '\'s canopy and collapsed it.');
      return;
    }
    if (sim.time >= (J.helpAt || 0) && sim.pathTo) {
      J.helpAt = sim.time + 1;
      const p = sim.standable ? sim.standable({ x: u.x, y: u.y }) : { x: u.x, y: u.y };
      h.path = sim.pathTo(h, p); h.goal = { x: p.x, y: p.y };
      h.errand = { until: sim.time + 3, at: p, why: RUN }; h.intent = RUN; h.slotPace = 'sprint'; h.posture = 'stand';
    }
  }
  const RUN = 'Running to collapse a dragging canopy';
  /* his canopy left where it lies, for the page to draw: the newest few hundred */
  function leaveCloth(sim     , u     , J     )       {
    const state = sim.airborne, c = J.can;
    if (!state || !c) return;
    const list = state.cloth || (state.cloth = []);
    list.push({ id: u.id, rig: J.rig, x: c.x, y: c.y, z: c.z || 0, tree: c.tree != null ? c.tree : -1, at: sim.time });
    if (list.length > 240) list.splice(0, list.length - 240);
  }
  /* Done. He is an ordinary soldier again, and goes to whoever else of his section is up; with nobody, to whoever of his
     side is near; with nobody, toward the mark the stick was dropped on. */
  function rallied(sim     , u     , J     )       {
    u.rallyUntil = 0;
    u.manual = false;
    u.roe = 'free';
    u.posture = 'crouch';
    u.jump = null;
    if (J.vest) u.lpu = null;                     // his life preserver stays with his harness
    leaveCloth(sim, u, J);
    let to      = null, best = Infinity;
    for (const v of sim.units) {
      if (v === u || !v.alive || v.team !== u.team || v.pw || v.inAir || v.rallyUntil || v.vehicle) continue;
      const d = Math.hypot(v.x - u.x, v.y - u.y), mine = v.squad === u.squad;
      if (!mine && d >= AIR.rallyRadius) continue;
      const cost = mine ? d : d + 1000;
      if (cost < best) { best = cost; to = v; }
    }
    /* (Long way down) a dropped vehicle's crew make for it */
    if (J.crewFor != null) {
      const ld = (sim.airborne.loads || []).find((r     ) => r.id === J.crewFor), v = ld && ld.vehicle && sim.vehicles.find((w     ) => w.id === ld.vehicle);
      u.dropCrewFor = J.crewFor;
      if (v && sim.assignTactical) { makeFor(sim, u, v); if (sim.planAt != null) sim.planAt = 0; return; }
    }
    /* (a man out of a seat has no drop zone to make for: where his canopy filled is only where his aircraft was) */
    if (!to && J.kind !== 'seat' && J.dz && Math.hypot(J.dz.x - u.x, J.dz.y - u.y) > 25) to = J.dz;
    if (to && sim.assignTactical) sim.assignTactical(u, { x: to.x, y: to.y }, to === J.dz ? 'Making for the drop zone' : 'Rallying on the nearest of ours');
    else u.intent = 'Rallied: no contact with anybody else';
    if (sim.planAt != null) sim.planAt = 0;
  }
  /* A man on the ground after a jump, a step: his canopy, then his hands, if he can use them. */
  function downStep(sim     , u     , J     , dt        )          {
    if (J.can && J.can.up) dragged(sim, u, J, dt);
    if (u.dead) { leaveCloth(sim, u, J); u.rallyUntil = 0; u.jump = null; return false; }
    if (!ableOf(sim, u)) {
      /* a casualty is the medics' from here: the drop has done with him once his canopy has */
      if (J.can && J.can.up) { u.rallyUntil = sim.time + 5; helpWith(sim, u, J); return true; }
      leaveCloth(sim, u, J); u.rallyUntil = 0; u.manual = false; u.jump = null;
      return false;
    }
    if (u.swimmer) {
      /* in the water he is the water's (cold.ts). The drop keeps his harness's account (off once the water's own
         record says he is out of it; begun again if a panic made him leave off) and waits for him on the bank. */
      if (u.cold && u.cold.shed && u.cold.shed.includes('harness')) J.free = true;
      else if (!u.swimmer.shed) u.swimmer.shed = { item: 'harness', until: sim.time + J.tFree };
      u.rallyUntil = sim.time + 5;
      return true;
    }
    const left = Math.max(.05, J.tUp - J.work);
    /* a hurt arm is slow at buckles */
    const rate = 1 - .6 * clamp(u.vitals ? u.vitals.arms || 0 : 0, 0, 1);
    /* Dragged, the drill is one canopy release, and he works at it on the move: at half his rate with the ground
       going by under him (EST). Freed, the cloth falls and the ground stops him. */
    if (u.thrown && u.thrown.tow && !J.free) {
      J.work += dt * .5 * rate;
      if (J.work >= J.tFree) J.free = true;
      u.rallyUntil = sim.time + left; u.intent = 'Dragged by his canopy: getting a riser free';
      return true;
    }
    if (u.thrown || (u.downUntil && sim.time < u.downUntil)) { u.rallyUntil = sim.time + left; return true; }
    J.work += dt * rate;
    if (!J.free && J.work >= J.tFree) J.free = true;
    if (!J.armed && J.work >= J.tArm) { J.armed = true; u.roe = 'free'; }
    if (J.work < J.tUp) {
      u.path = [];
      if (!J.armed) u.roe = 'hold';
      u.rallyUntil = sim.time + Math.max(.05, (J.tUp - J.work) / rate);
      u.intent = J.armed ? 'Weapon out: getting his pack on' : 'Out of the harness and rallying';
      return true;
    }
    rallied(sim, u, J);
    return false;
  }
  /* A man up on something after a jump (a tree that kept his canopy, a flat roof): getting himself down. Low enough, he
     lets go from his arms' length and drops, and the battle's fall has him; higher, he climbs down his reserve. */
  function hungStep(sim     , u     , J     , dt        )          {
    const U = J.up;
    u.z = u.perchZ = U.h; u.path = [];
    if (u.dead) return false;                       // he stays where he hangs
    if (!ableOf(sim, u)) { u.rallyUntil = sim.time + 5; return true; }
    J.work += dt * (1 - .6 * clamp(u.vitals ? u.vitals.arms || 0 : 0, 0, 1));
    u.rallyUntil = sim.time + Math.max(.05, U.t - J.work) + J.tUp;
    u.intent = U.kind === 'roof' ? 'On a roof: getting down' : U.kind === 'wire' ? 'Hung up on a power line: getting down clear of it' : 'Hung up in a tree: getting down';
    if (J.work < U.t) return true;
    u.x = U.ex; u.y = U.ey; CinderSim.menMoved();
    u.inAir = false; u.z = 0; u.perchZ = 0; J.state = 'DOWN'; J.up = null;
    tasksOf(sim, u, J, 1);
    u.posture = 'crouch'; u.roe = 'hold';
    if (U.drop > .2 && sim.launchBody) sim.launchBody(u, 0, 0, 0, { z: groundOf(sim, u.x, u.y) + U.drop, why: U.kind === 'roof' ? 'down off a roof' : U.kind === 'wire' ? 'down off a power line' : 'down out of a tree', spin: 0 });
    return true;
  }

  /* The rally. He frees himself, gets his weapon out, gets his pack on, and goes to whoever else of his is nearest, which
     is what turns a scattering of individuals back into something that can fight. */
  P.updateRally = function (           dt     ) {
    const state = this.airborne;
    if (!state) return;
    const L           = state.jumpers || (state.jumpers = []);
    let n = 0;
    for (let i = 0; i < L.length; i++) {
      const u = this.unitById(L[i]), J = u && u.jump;
      if (!J) continue;
      let keep = true;
      if (J.state === 'DOWN') keep = downStep(this, u, J, dt);
      else if (J.state === 'HUNG') keep = hungStep(this, u, J, dt);
      if (keep) L[n++] = L[i];
    }
    L.length = n;
  };
  /* A man somebody else has put down under a canopy (a seat's, ejection.ts) with his time in the harness set: the rally
     takes him from there. */
  P.airborneRally = function (           u     ) {
    const state = this.airborne;
    if (!state || !u) return false;
    const J = u.jump || (u.jump = {});
    J.state = 'DOWN';
    if (J.sk == null) J.sk = skillOf(this, u);
    if (J.left == null) J.left = this.time;
    if (!(J.tUp > 0)) { const left = Math.max(1, (u.rallyUntil || this.time) - this.time); J.tFree = left * .1; J.tArm = left * .75; J.tUp = left; J.work = 0; J.free = false; J.armed = false; }
    const L = state.jumpers || (state.jumpers = []);
    if (!L.includes(u.id)) L.push(u.id);
    return true;
  };
  /* A man somebody else has put under a full canopy in the air (a seat's): the battle flies him down and lands him as
     any jumper. o: { x, y, z (over the datum), vx, vy, vz, D (the canopy's diameter, m), cd (its drag coefficient),
     canKg, rig (one of the catalogue's, in place of those) }. */
  P.airborneAdopt = function (           u     , o     ) {
    const state = this.airborne;
    if (!state || !u || !C || !o) return false;
    const R = o.rig && C.RIGS[o.rig] ? C.RIGS[o.rig] : C.roundOf('seat:' + (o.D || 8.5) + ':' + (o.cd || .8), o.D || 8.5, o.cd || .8, o.canKg);
    const B = buildOf(this, u), f = C.fresh(R.id, o.x, o.y, o.z + AIR.hang, o.vx || 0, o.vy || 0, o.vz || 0, B.M, C.bodyArea('hang', B.stature, B.breadth, B.kit));
    C.open(f); f.heading = u.angle || 0;
    const J      = u.jump || (u.jump = {});
    Object.assign(J, { state: 'CANOPY', vz: f.vz, kind: 'seat', rig: R.id, i: 0, sk: Math.max(AIR.skill.seat, skillOf(this, u)), hang: f.area, pull: 0,
      dz: { x: u.x, y: u.y }, zdz: groundOf(this, u.x, u.y), axis0: f.heading, face: f.heading, aim: null, pack: 0, lowered: false, packDown: false,
      leg: 'HOME', side: 1, flareAt: 0, wx: null, wy: null, trim: null, cx: 0, cy: 0, cz: R.len + AIR.hang, fill: 1, hd: f.heading, br: 0, stage: C.OPEN, g: 1,
      can: null, land: null, up: null, work: 0, tFree: 0, tArm: 0, tUp: 0, free: false, armed: false, openAt: this.time });
    if (J.left == null) J.left = this.time;
    Object.defineProperty(J, 'f', { value: f, enumerable: false, writable: true, configurable: true });
    u.inAir = true;
    const L = state.jumpers || (state.jumpers = []);
    if (!L.includes(u.id)) L.push(u.id);
    return true;
  };

  /* ---- how the rest of the simulation sees him ---------------------------------------------------------------------- */

  /* His hit boxes and his eye are where he is, which is a hundred metres up: u.perchZ, the battle's way for any man up on
     something (observatory.ts). A round is laid there too (operations.ts aimPointFor), so a man under canopy is a target
     for ordinary rifle fire through the ordinary ballistics, with no chance to hit of his own.

     (Open sky 7.364) THE ROUND LAID UP AT HIM. At 7.361 the other side chose men under canopies as targets and fired: 175
     rounds at ten men 60 to 100 m up, every one laid on the ground under its man, not one leaving its muzzle rising.
     What a round up at him needs, each kept where the battle keeps that thing:
       his height     the aim point (operations.ts aimPointFor), a mounted gun's elevation (gunlay.ts), the range to him
                      (operations.ts rangeTo: a weapon's reach, the range a man trusts and how he fires were asked over
                      the ground, so a man 300 m overhead was a man at arm's length)
       where he goes  the shooter's hold (fall-of-shot.ts shotHold): he leads him as he leads a man running, by what the
                      man is doing, which is asked here (airVelocity), and as well as he judges any lead
       the slope      below (fire): the lay is a flat-fire lay, right over level ground and not up a steep line */
  const flightOf = (v     )      => { const J = v && v.inAir ? v.jump : null; return J && (J.state === 'FREEFALL' || J.state === 'CANOPY') ? J.f || null : null; };
  /* What a man in the air is doing: his velocity over the ground and down (m/s; vz is negative coming down), or null for
     a man who is not falling or flying. */
  P.airVelocity = function (           u     ) { return flightOf(u); };

  /* THE SLOPE. sim.ts lays a round with the muzzle's speed along the ground and the climb to the mark on top of it, held
     over for the drop in the time it takes to cross the ground between: v = (s, s dz/d + g t(d)/2). Over level ground
     that is the muzzle's speed and the right hold. Up at a man 97 m over a point 61 m off (58 degrees) it is 1.9 times
     the muzzle's speed, and at its true speed the hold is short: the round is in the air for the slant, not for the
     ground under it. The drop below the line a round leaves on, after a path s through the air, is the same whatever the
     line's slope (the drag is along the path, gravity straight down):  D(s) = g t(s) s / 2v  in the lay's own terms, with
     t(s) = (e^(ks) - 1) / kv. So the mark is raised by D(R) - D(d), R the slant and d the ground under it (nothing over
     level ground: 5 cm at that 97 m, half a metre at 300 m up and 200 m off), and the round keeps the line it is then
     laid on at the speed its weapon gives, as a round up at an aircraft does (rotors.ts). */
  const fire0 = root.CinderSim && root.CinderSim.fire;
  if (fire0) root.CinderSim.fire = function (           u     , target     ) {
    if (AIR.on === false || !u || !target || !target.inAir || !(target.perchZ > 0) || u._aimZ == null) return fire0.call(this, u, target);
    const m = this.muzzleAt(u), ax0 = u._aimX, ay0 = u._aimY;
    let tx = ax0 != null ? ax0 : target.x, ty = ax0 != null ? ay0 : target.y;
    /* straight overhead there is no ground between them to lay along: half a metre of it, the way he faces */
    if (Math.hypot(tx - m.x, ty - m.y) < .5) { const a = u.vehicle ? (u.turretAngle ?? u.angle ?? 0) : u.angle || 0; tx = m.x + DM.cos(a) * .5; ty = m.y + DM.sin(a) * .5; u._aimX = tx; u._aimY = ty; }
    const tz = u._aimZ, n0 = this.projectiles.length;
    let r     ;
    try { r = fire0.call(this, u, target); } finally { u._aimX = ax0; u._aimY = ay0; }
    for (let i = n0; i < this.projectiles.length; i++) {
      const p = this.projectiles[i];
      if (p.owner !== u.id) continue;
      const s = Math.hypot(p.vx, p.vy);
      if (!(s > 1)) continue;
      const d = Math.hypot(tx - m.x, ty - m.y), R = Math.hypot(d, tz - m.z), k = p.drag || 0;
      const t = (x        )         => k ? (DM.exp(k * x) - 1) / (k * s) : x / s;
      p.vz += .5 * 9.81 * (t(R) * R - t(d) * d) / d;
      const v = Math.hypot(s, p.vz), c = s / v;
      p.vx *= c; p.vy *= c; p.vz *= c;
      p.air = true;                                  // on past the map's edge, where a stick often is (ballistics.ts)
      AIR.stats.laidUp++;
    }
    return r;
  };

  /* (Open sky 7.364) WHAT ELSE MEETS HIM UP THERE.

     THE WIND OF A BURST   A burst's wind on a man in the air goes into his flight: he is pushed along the line from the
                           burst to him, and swings under his canopy for it. He is not laid on the ground by it, nor
                           made a thrown body (blast-throw.ts: that is a second flight, and he has one). His ears and
                           his head take the wave as any man's do.
     THE LAB'S HAND        takes him by his harness where he is and holds him there on its spring. His canopy, with
                           nothing coming down under it, loses its air and falls in; let go, he falls, and it fills
                           again if he has the height for it.
     A ROUND IN HIS RIG    Each stretch a round flies is tried against his suspension lines, each as wide as its cord,
                           and against the cloth over them. A line the round passes through is cut there; cloth it goes
                           through is holed. What that costs the canopy is the canopy's own (canopies.ts wear): a few
                           holes nothing, a line a little, a run of lines side by side a lobe of the skirt let go, air
                           spilt, and a canopy that slides away from it and comes down faster. */
  const launch0 = P.launchBody;
  if (launch0) P.launchBody = function (           u     , vx     , vy     , vz     , o     ) {
    const f = AIR.on !== false ? flightOf(u) : null;
    if (!f) return launch0.call(this, u, vx, vy, vz, o);
    if (o && o.held) return false;
    let dx = vx, dy = vy, dz = vz;
    if (o && o.why === 'blast' && o.from) {
      /* the speed the wind gives him, along the line from the burst to his harness */
      const p = o.from, sp = Math.hypot(vx, vy, vz), bz = p.z != null ? p.z : groundOf(this, p.x, p.y) + .3;
      const ex = f.x - p.x, ey = f.y - p.y, ez = f.z - bz, el = Math.hypot(ex, ey, ez) || 1;
      dx = ex / el * sp; dy = ey / el * sp; dz = ez / el * sp;
    }
    f.vx += dx; f.vy += dy; f.vz += dz;
    AIR.stats.blown++;
    return true;
  };
  const blastBody0 = P.applyBlastBody;
  if (blastBody0) P.applyBlastBody = function (           u     , p     , e     , wasDead     ) {
    const f = AIR.on !== false ? flightOf(u) : null;
    if (!f) return blastBody0.call(this, u, p, e, wasDead);
    /* his ears and his head by the one rule, given the burst without its wind (which neither lays him down nor throws
       him up here); then the wind, into his flight */
    const posture = u.posture, down = u.downUntil, intent = u.intent;
    blastBody0.call(this, u, p, { charge: e.charge, range: e.range, scaled: e.scaled, overpressure: e.overpressure, impulse: e.impulse, velocity: 0 }, wasDead);
    u.posture = posture; u.downUntil = down; u.intent = intent;
    if (e.velocity > 0) this.launchBody(u, e.velocity, 0, 0, { why: 'blast', from: p });
  };
  const hold0 = P.handHold, release0 = P.handRelease;
  if (hold0) P.handHold = function (           u     , x     , y     , z     ) {
    const f = AIR.on !== false ? flightOf(u) : null;
    if (!f) return hold0.call(this, u, x, y, z);
    const D = dynOf(u.jump);
    if (!D.hand) { D.hand = { x, y, z }; D.handUp = AIR.hang - .72 * buildOf(this, u).stature; AIR.stats.held++; u.intent = 'Held in the air'; }
    else { D.hand.x = x; D.hand.y = y; D.hand.z = z; }
    return true;
  };
  if (release0) P.handRelease = function (           u     , vx     , vy     , vz     ) {
    const J = u && u.jump, D = J && J.k, f = D && D.hand ? flightOf(u) : null;
    if (D && D.hand && !f) D.hand = null;                // (he came down in the hand: he is the ground's now)
    if (!f) return release0.call(this, u, vx, vy, vz);
    D.hand = null; f.vx = vx || 0; f.vy = vy || 0; f.vz = vz || 0;
    return true;
  };
  /* the hand's spring on his harness point, critically damped: it brings him where the hand is with no swing left over */
  function handOn(D     , f     , dt        )       {
    const w = AIR.meet.hand, H = D.hand;
    f.vx += (w * w * (H.x - f.x) - 2 * w * f.vx) * dt; f.vy += (w * w * (H.y - f.y) - 2 * w * f.vy) * dt; f.vz += (w * w * (H.z + D.handUp - f.z) - 2 * w * f.vz + ENV.g) * dt;
  }
  /* what the battle keeps of him in the air that nothing draws: the rate his body swings at, the hand that holds him,
     his pack's own flight */
  function dynOf(J     )      {
    let D = J.k;
    if (!D) { D = { wx: 0, wy: 0, wz: 0, hand: null, handUp: 0, pk: null, av: 0, lv: 0 }; Object.defineProperty(J, 'k', { value: D, enumerable: false, writable: true }); }
    return D;
  }
  /* HIS ARMS AND HIS HEAD. Out of the door he holds himself tight: his hands on his reserve, his chin down. With his
     canopy open over him he reaches up for his risers, and then puts his head back and looks it over. Each is a
     movement he makes, from rest to rest without swinging past: the law the battle raises a weapon by (raise.ts), a
     critically damped spring, which covers 1 - (1 + w t) e^(-w t) of its way and so is within 2% at w t = 5.83.
     `arms`: 0 his hands on his reserve, 1 on his risers (or his toggles); `look`: 0 his head level, 1 back to see his
     canopy. They come down again for his reserve's handle if his canopy is gone. A man out of it does neither: his
     body is the battle's falling body, held by his harness (canopy-fx.ts). */
  const K98 = 5.834, EZ = [0, 0];
  function ease(x        , v        , to        , w        , dt        )       {
    const e = x - to, a = v + w * e, k = DM.exp(-w * dt);
    EZ[0] = to + (e + a * dt) * k; EZ[1] = (v - w * a * dt) * k;
  }
  function limbs(u     , J     , D     , f     , now        , dt        )       {
    if (!u.alive || u.incapacitated) return;
    const B = AIR.body, up = f.stage >= C.OPEN && J.state === 'CANOPY' ? 1 : 0;
    ease(J.arms || 0, D.av, up, K98 / B.reach, dt); J.arms = EZ[0]; D.av = EZ[1];
    const see = up && J.arms > .6 && J.openAt != null && now - J.openAt < B.check ? 1 : 0;
    ease(J.look || 0, D.lv, see, K98 / B.head, dt); J.look = EZ[0]; D.lv = EZ[1];
  }
  /* HIS BODY UNDER HIS RISERS. What holds a man up in the air is his lines' pull and the air on him: together, for a
     kilogram of him, the change of his speed with gravity taken out of it (A, m/s^2: 9.8 straight up when he comes down
     steadily). His body hangs along that as a pendulum under his risers, b its unit vector up him:

         b'' = (A - (A.b) b) / L - 2 z w b',   w = sqrt(|A| / L)

     Under an open canopy it is a pendulum of 2.2 s inside the 5 s swing of the canopy over him. As the canopy fills, A
     is several g along his lines, and his legs swing through under it. In free fall A is the air's push on him alone,
     and he lies with his back to it. */
  function swing(J     , D     , f     , v0x        , v0y        , v0z        , dt        )       {
    if (!(dt > 0)) return;
    const Ax = (f.vx - v0x) / dt, Ay = (f.vy - v0y) / dt, Az = (f.vz - v0z) / dt + ENV.g, A = Math.hypot(Ax, Ay, Az);
    if (A < .5) return;                                  // nothing holds him yet (the first instant out): he lies as he did
    const B = AIR.body, w = Math.sqrt(A / B.L), n = Math.max(1, Math.ceil(w * dt / .15)), h = dt / n, c = 2 * (f.stage >= C.FILL && f.tension > 0 ? B.damp : B.free) * w;
    let bx = J.bx || 0, by = J.by || 0, bz = J.bz == null ? 1 : J.bz;
    for (let i = 0; i < n; i++) {
      const d = Ax * bx + Ay * by + Az * bz;
      D.wx += ((Ax - d * bx) / B.L - c * D.wx) * h; D.wy += ((Ay - d * by) / B.L - c * D.wy) * h; D.wz += ((Az - d * bz) / B.L - c * D.wz) * h;
      bx += D.wx * h; by += D.wy * h; bz += D.wz * h;
      const l = Math.hypot(bx, by, bz) || 1; bx /= l; by /= l; bz /= l;
      const r = D.wx * bx + D.wy * by + D.wz * bz; D.wx -= r * bx; D.wy -= r * by; D.wz -= r * bz;
    }
    J.bx = bx; J.by = by; J.bz = bz;
  }
  /* HIS PACK ON ITS LINE. Let go, it falls the line's length and is brought up by it; from then it hangs under him by
     its own weight in the air it comes down through, swings when he does, and is on the ground before he is. The line
     holds it no further from him than its length and takes from it what speed it has away from him; it does not push.
     True once the pack is on the ground. */
  function packStep(sim     , J     , D     , f     , dt        )          {
    const B = AIR.body, Lp = AIR.lowerLine, hx = f.x, hy = f.y, hz = f.z - B.packAt;
    let k = D.pk;
    if (!k) k = D.pk = { x: hx, y: hy, z: hz - .3, vx: f.vx, vy: f.vy, vz: f.vz, down: false };
    if (!k.down) {
      const ux = k.vx - ENV.wx, uy = k.vy - ENV.wy, uz = k.vz - ENV.wz, V = Math.hypot(ux, uy, uz), q = .5 * ENV.rho * B.packA * V / Math.max(1, J.pack), d = 1 / (1 + dt * q);
      k.vx = (k.vx + dt * q * ENV.wx) * d; k.vy = (k.vy + dt * q * ENV.wy) * d; k.vz = (k.vz + dt * (q * ENV.wz - ENV.g)) * d;
      k.x += k.vx * dt; k.y += k.vy * dt; k.z += k.vz * dt;
      const g = groundOf(sim, k.x, k.y);
      if (k.z - .24 <= g) { k.z = g + .24; k.vx = 0; k.vy = 0; k.vz = 0; k.down = true; }
    }
    let dx = k.x - hx, dy = k.y - hy, dz = k.z - hz; const dl = Math.hypot(dx, dy, dz);
    let taut = false;
    if (dl > Lp) {
      taut = true; dx /= dl; dy /= dl; dz /= dl;
      const up = hz - k.z;
      if (k.down && up < Lp) {
        /* on the ground and he has gone on: drawn over it after him */
        const r = Math.sqrt(Lp * Lp - up * up), hd = Math.hypot(k.x - hx, k.y - hy) || 1;
        k.x = hx + (k.x - hx) / hd * r; k.y = hy + (k.y - hy) / hd * r; k.z = groundOf(sim, k.x, k.y) + .24;
      } else {
        k.down = false; k.x = hx + dx * Lp; k.y = hy + dy * Lp; k.z = hz + dz * Lp;
        const rv = (k.vx - f.vx) * dx + (k.vy - f.vy) * dy + (k.vz - f.vz) * dz;
        if (rv > 0) { k.vx -= rv * dx; k.vy -= rv * dy; k.vz -= rv * dz; }
      }
    }
    const o = J.pk || (J.pk = [0, 0, 0, 0]);
    o[0] = k.x - f.x; o[1] = k.y - f.y; o[2] = k.z - (f.z - AIR.hang); o[3] = taut ? 1 : 0;
    return k.down;
  }
  /* The men in the air this step, by battle (flyMen), for the rounds that fly among them. */
  const UP = new WeakMap            ();
  const LB = new Float64Array(6 * 128), SS = { s: 0 };
  /* How near the stretch a-b comes to the stretch p-q (m), and how far along p-q that is (SS.s, 0 to 1). */
  function segSeg(ax        , ay        , az        , bx        , by        , bz        , px        , py        , pz        , qx        , qy        , qz        )         {
    const ux = bx - ax, uy = by - ay, uz = bz - az, vx = qx - px, vy = qy - py, vz = qz - pz, wx = ax - px, wy = ay - py, wz = az - pz;
    const a = ux * ux + uy * uy + uz * uz, b = ux * vx + uy * vy + uz * vz, c = vx * vx + vy * vy + vz * vz, d = ux * wx + uy * wy + uz * wz, e = vx * wx + vy * wy + vz * wz, D = a * c - b * b;
    let sN        , sD = D, tN        , tD = D;
    if (D < 1e-12) { sN = 0; sD = 1; tN = e; tD = c; }
    else { sN = b * e - c * d; tN = a * e - b * d; if (sN < 0) { sN = 0; tN = e; tD = c; } else if (sN > sD) { sN = sD; tN = e + b; tD = c; } }
    if (tN < 0) { tN = 0; if (-d < 0) sN = 0; else if (-d > a) sN = sD; else { sN = -d; sD = a; } }
    else if (tN > tD) { tN = tD; if (-d + b < 0) sN = 0; else if (-d + b > a) sN = sD; else { sN = -d + b; sD = a; } }
    const sc = Math.abs(sN) < 1e-12 || !(sD > 0) ? 0 : sN / sD, tc = Math.abs(tN) < 1e-12 || !(tD > 0) ? 0 : tN / tD;
    SS.s = tc;
    return Math.hypot(wx + sc * ux - tc * vx, wy + sc * uy - tc * vy, wz + sc * uz - tc * vz);
  }
  function roundMeets(sim     , p     , a     , b     )       {
    const L = UP.get(sim); if (!L || !L.length || (p.kind !== 'bullet' && p.kind !== 'fragment')) return;
    const M = AIR.meet, dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l2 = dx * dx + dy * dy + dz * dz;
    for (let q = 0; q < L.length; q++) {
      const u = L[q], J = u.jump, f = J && J.f;
      if (!f || f.stage < C.FILL || f.cut || (J.state !== 'CANOPY' && J.state !== 'FREEFALL')) continue;
      const R = C.RIGS[f.rig]; if (!R) continue;
      /* near his rig at all: the stretch against a ball round the whole of it */
      const mx = (f.x + f.cx) / 2, my = (f.y + f.cy) / 2, mz = (f.z + f.cz) / 2, rad = Math.hypot(f.cx - f.x, f.cy - f.y, f.cz - f.z) / 2 + R.Dp / 2 + 1;
      const t = l2 > 0 ? clamp(((mx - a.x) * dx + (my - a.y) * dy + (mz - a.z) * dz) / l2, 0, 1) : 0;
      if (Math.hypot(a.x + dx * t - mx, a.y + dy * t - my, a.z + dz * t - mz) > rad) continue;
      const rb = .5 * DM.cbrt((p.mass || .004) / M.lead), n = C.lines(f, LB);
      let hurt = false;
      for (let i = 0; i < n; i++) {
        const o = i * 6;
        if (segSeg(a.x, a.y, a.z, b.x, b.y, b.z, LB[o], LB[o + 1], LB[o + 2], LB[o + 3], LB[o + 4], LB[o + 5]) > rb + M.cord / 2) continue;
        const cut = J.cutL || (J.cutL = []);
        let had = false; for (let k = 0; k < cut.length; k += 2) if (cut[k] === i) { had = true; break; }
        if (had) continue;
        cut.push(i, Math.round(SS.s * 100) / 100); hurt = true; AIR.stats.linesCut++;
      }
      const holes = C.clothMet(f, a.x, a.y, a.z, b.x, b.y, b.z);
      if (holes) { J.holes = (J.holes || 0) + holes; J.holeA = (J.holeA || 0) + holes * Math.PI * rb * rb; AIR.stats.clothHoles += holes; hurt = true; }
      if (!hurt) continue;
      C.wear(f, J.cutL || null, J.cutL ? J.cutL.length : 0, 2, J.holeA || 0);
      if (J.cutL && !J.cutSaid) { J.cutSaid = true; sim.log('AIRBORNE', nameOf(sim, u) + ' had a suspension line cut by fire.'); }
    }
  }
  const crack0 = P.crackPass;
  if (crack0) P.crackPass = function (           p     , a     , end     , used     ) {
    crack0.call(this, p, a, end, used);
    if (AIR.on !== false && UP.has(this)) roundMeets(this, p, a, end);
  };

  /* He cannot move, take cover or think while he is in the air or in the harness, and cannot shoot until his weapon is
     out of its case. */
  const tied = (sim     , u     )          => !!(u.inAir || (u.rallyUntil && sim.time < u.rallyUntil));
  P.movementFactor = function (           u     ) {
    if (u && tied(this, u)) return 0;
    return baseMovement ? baseMovement.call(this, u) : 1;
  };
  P.shoot = function (           u     , target     ) {
    if (u && !u.vehicle && (u.inAir || (u.rallyUntil && this.time < u.rallyUntil && !(u.jump && u.jump.armed)))) return;
    if (u && !u.vehicle && !u.mount && !u.mountShooter && target && target.inAir && target.perchZ > 0 && AIR.on !== false) {
      /* (Open sky 7.364) a launcher's round is for a vehicle or a position: it is not spent on a man in the air */
      if (u.weapon === 'AT') return;
      /* A man lying fires up only as far as his elbows let him raise the muzzle. Steeper than that he comes up onto a
         knee, where he is seen and shoots as a man kneeling shoots. He comes up the way a man with a masked line does
         (fall-of-shot.ts maskedPosture), which he does not do while fire pins him or his section is keeping low. */
      if (u.posture === 'prone') {
        const U = AIR.fireUp, m = this.muzzleAt(u);
        const e = DM.atan2(groundOf(this, target.x, target.y) + target.perchZ + 1.2 - m.z, Math.hypot(target.x - m.x, target.y - m.y));
        if (e > U.prone) {
          u.maskedUntil = this.time + U.hold; u.maskedPosture = 'crouch';
          u.intent = 'Up on a knee to fire up at them';
          AIR.stats.tooSteep++;
          return;
        }
      }
    }
    return baseShoot.call(this, u, target);
  };
  P.thinkUnit = function (           u     ) {
    if (u && !u.dead && tied(this, u)) {
      /* with his weapon out he fights from where he lies, and goes nowhere yet */
      if (!u.inAir && u.jump && u.jump.armed) { const r = baseThink.call(this, u); u.path = []; return r; }
      this.perceive?.(u);
      u.path = [];
      return;
    }
    return baseThink.call(this, u);
  };

  /* The drop is a battle system (engine.ts): the aircraft, the men in the air, the men getting out of their harnesses. A
     battle with nothing in the air and nobody down runs none of it. */
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'airborne', reads: ['airborne', 'weather.wind', 'soldiers'], writes: ['airborne', 'soldiers'], phase: 'end',
    when: (sim     ) => AIR.on !== false && !sim.result && !!sim.airborne && (sim.airborne.aircraft.length > 0 || (sim.airborne.jumpers && sim.airborne.jumpers.length > 0) || (sim.airborne.loads && sim.airborne.loads.length > 0)),
    run(sim     , dt        ) { sim.updateAirborne(dt); sim.updateRally(dt); },
  });

  /* ---- a commander's own call ------------------------------------------------------------------------------------------

     The other side's commander, and ours while the battle plays itself, uses his airborne element as he uses his guns
     (ai-company.ts requestFire): when there is something it is for. Attacking, he puts it down beside an objective he
     does not hold, on his own side of it, on the clearest ground in reach and away from the enemy he knows of. Holding,
     he keeps it until something he holds is threatened, and puts it down behind that. With nothing to take or hold he
     keeps it. A small element in the dark goes in by free fall. Once his men are down and out of their harnesses a load
     follows them, if he has one rigged. Nothing here is hidden from the battle's own picture: he plans on what has
     reached him (ai-picture.ts), and a drop zone the enemy turns out to be on is a drop zone the enemy is on. */
  function wantDrop(sim     , team        , known       )      {
    const M = AIR.command, mission = sim.missionFor(team) || {}, objs = mission.objectives || [];
    if (mission.type === 'WITHDRAW') return null;
    const near = (p     , r        )         => { let n = 0; for (const e of known) if (Math.hypot(e.x - p.x, e.y - p.y) < r) n++; return n; };
    const mine = { x: sim.bases ? sim.bases[team] : 4, y: sim.map.h / 2 };
    const beside = (o     , by        )      => { const dx = mine.x - o.x, dy = mine.y - o.y, d = Math.hypot(dx, dy) || 1, off = Math.min(by, d * .4); return { x: o.x + dx / d * off, y: o.y + dy / d * off }; };
    if (mission.type === 'SEIZE') {
      /* an objective he does not hold: the one with the fewest of the enemy he knows of on it, then the nearest */
      let best      = null, bc = Infinity;
      for (const o of objs) { if (o.owner === team) continue; const c = near(o, 120) * 200 + Math.hypot(o.x - mine.x, o.y - mine.y); if (c < bc) { bc = c; best = o; } }
      if (best) return { at: beside(best, 180), why: 'AIRBORNE ELEMENT GOING IN BESIDE ' + String(best.name || 'THE OBJECTIVE').toUpperCase() };
    }
    for (const o of objs) if (o.owner === team && near(o, M.threat) >= 3) return { at: beside(o, 120), why: 'AIRBORNE ELEMENT COMMITTED TO HOLD ' + String(o.name || 'THE OBJECTIVE').toUpperCase() };
    return null;
  }
  function commandDrops(sim     )       {
    const state = sim.airborne, M = AIR.command;
    if (!state || sim.aftermath || sim.time < M.after || !sim.missionFor) return;
    for (const team of [0, 1]) {
      if (team === 0 && !sim.autoplay) continue;                           // the player calls his own
      if (sim.companyCommander && !sim.companyCommander(team)) continue;   // nobody to call it
      const have = team ? state.availableB : state.available, cmd = (state.cmd || (state.cmd = [{}, {}]))[team];
      if (have > 0) {
        const known = (sim.picture ? sim.picture(team) : []).filter((r     ) => r && Number.isFinite(r.x) && Number.isFinite(r.y)), want = wantDrop(sim, team, known);
        if (!want) continue;
        const kind = sim.isDark && sim.isDark() && have <= AIR.halo.men ? 'halo' : 'line';
        const dz = sim.dropZoneNear(team, want.at, { stick: kind === 'line' ? Math.min(have, 30) * AIR.stickInterval * AIR.ias : 60 });
        if (sim.requestDrop(team, dz, undefined, { kind }) === null) { cmd.at = sim.time; cmd.dz = { x: dz.x, y: dz.y }; cmd.why = want.why; cmd.kind = kind; sim.commandEvent?.(team, 'ORDER', want.why); }
      } else if (state.bundles && state.bundles[team] > 0 && cmd.dz && !cmd.load) {
        /* his men down and up: a load to where they are */
        let n = 0, x = 0, y = 0, busy = state.aircraft.some((a     ) => a.team === team && a.remaining > 0);
        if (!busy) for (const u of sim.units) {
          if (u.team !== team || !/AIRBORNE/.test(u.squad || '')) continue;
          if (u.inAir || (u.rallyUntil && sim.time < u.rallyUntil)) { busy = true; break; }
          if (u.alive) { n++; x += u.x; y += u.y; }
        }
        if (busy || !n) { cmd.upAt = 0; continue; }
        if (!cmd.upAt) cmd.upAt = sim.time;
        if (sim.time - cmd.upAt < M.loadAfter) continue;
        const dz = sim.dropZoneNear(team, { x: x / n, y: y / n }, { reach: 120, stick: 20 });
        if (sim.requestDrop(team, dz, 1, { kind: 'bundle' }) === null) cmd.load = sim.time;
      }
    }
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'airborne-command', reads: ['airborne', 'soldiers', 'reports'], writes: ['airborne'], phase: 'end', every: AIR.command.every, after: ['airborne'],
    when: (sim     ) => AIR.on !== false && AIR.command.on !== false && !sim.result && !!sim.airborne && (sim.airborne.available > 0 || sim.airborne.availableB > 0 || (!!sim.airborne.bundles && sim.airborne.dropped > 0 && (sim.airborne.bundles[0] > 0 || sim.airborne.bundles[1] > 0))),
    run(sim     ) { commandDrops(sim); },
  });

  /* What the interface wants to know. */
  P.airborneStatus = function (         ) {
    const state = this.airborne;
    if (!state) return null;
    let inAir = 0, rallying = 0, hung = 0;
    for (const u of this.units) {
      if (u.dead) continue;
      if (u.inAir) { inAir++; if (u.jump && u.jump.state === 'HUNG') hung++; }
      else if (u.rallyUntil && this.time < u.rallyUntil) rallying++;
    }
    return {
      available: state.available, availableB: state.availableB || 0, bundles: state.bundles ? state.bundles.slice() : [0, 0],
      dropped: state.dropped,
      inAir, rallying, hung, loads: state.loads ? state.loads.length : 0,
      aircraft: state.aircraft.map((a     ) => ({ id: a.id, team: a.team, x: a.x, y: a.y, z: a.z, angle: a.angle, pitch: a.pitch || 0, roll: a.roll || 0, speed: a.speed, state: a.state,
        remaining: a.remaining, kind: a.kind || 'line' })),
    };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = AIR;
})(typeof globalThis !== 'undefined' ? globalThis : this);

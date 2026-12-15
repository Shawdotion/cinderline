/* GENERATED from src/racing.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The circuit (the chassis, piece 6): a lap race on the battle's own ground, two cars and their drivers.

   A car that can only be driven from A to B is not yet shown to be a car: what shows it is a lap against another one,
   at the edge of its tyres, braking from 200 km/h into a hairpin and catching the rear when it steps out. Everything a
   race needs is a thing the battle already has, and nothing here moves a car: the body is chassis.ts's, the pedals and
   the wheel are its v.ctl, the road is sim.roads, the hills are sim.relief, the grip under a tyre is the ground
   module's. This file lays the circuit, works out the fastest way round it, puts a driver in each seat who works the
   same pedals and wheel as anybody, and keeps the race's book.

     THE CIRCUIT   A closed loop of made road 10 m wide, laid as straights and arcs (a main straight, a fast right, two
                   sweepers, a long back straight down a hill into a hairpin, a chicane, the last corner), 2.2 km a lap.
                   It is sim.roads, one entry to each straight run (so sim.onRoad, the ground painter and the ground
                   module all read it as road), and its rise and fall are smooth relief features beside it (sim.relief,
                   battlefield.js's own bumps). Beyond the edge its ground (THE GROUND, at layout): mown verges, and a
                   gravel trap outside each corner a car brakes hard for, laid on the battle as sim.grounds.
                   The scene is the sandbox's barren field (sandbox.js: no armies, no victory) with S.settings.circuit.
     THE LINE      The fastest way round is close to the line of least curvature: the tightest bend on it decides the
                   speed through a corner (v = sqrt(mu g / k)), and a line that uses the whole road makes every bend as
                   open as it can be. The line is the centreline moved across by alpha_i at each sample, alpha held
                   inside the road less half the car and a margin; it minimises the sum of the squared second
                   differences of the points, which for even samples is the sum of the squared curvatures. That is a
                   quadratic in alpha with bounds, solved by projected over-relaxed Gauss-Seidel, first on every eighth
                   sample (where a long sweep is a few points and settles at once), then on every fourth, second and
                   each, starting from the coarser answer (a smooth error is what Gauss-Seidel is slow to remove, and
                   the coarse levels have already removed it).
     THE PLAN      The speed each point allows: the corner's limit sqrt(a_y / |k|), capped by the top speed; a forward
                   pass from the slowest point, accelerating by what the engine gives (P / (m v)) or what the tyres can
                   carry of the grip left over from the corner, whichever is less (the friction ellipse limits the
                   tyres, not the engine: (a_x / a_x,max)^2 + (a_y / a_y,max)^2 <= 1, where a_y is what the bend asks
                   less what the road's fall across it gives towards its inside), less the air, the rolling and the
                   slope; a backward pass the same way with the brakes (their share of the ellipse, the air, the rolling
                   and an uphill helping). Twice round, so the plan is a loop. The limits are the car's own, measured on
                   the chassis (RACE.known) on a dry made road and on the grip of the road under the line as the ground
                   module gives it (soilGrip: wet, packed snow), times the share the driver dares. Its lap time with all
                   of them and the road as it is today is the theoretical lap.
     THE DRIVER    Two layers. The lower is the battle's driver, as for anybody at a wheel (driver.ts): what he makes of
                   his own car (as it was a reaction time ago, carried forward by what he has learnt of it; the yaw and
                   the slide felt a tenth of a second late) and what his feet and hands do about a speed, an
                   acceleration and a bend he wants (the speed loop and the throttle and brake from them, his foot easing
                   for wheelspin; the wheel through the car's geometry, the yaw he feels against it, no more lock than
                   the grip can use, the slide caught). The upper is his as a racing driver, here: he looks along the
                   line ahead of him (pure pursuit from the rear axle, the look-ahead growing with speed) for the bend,
                   and reads his plan a little ahead for the speed and the acceleration, the plan worked with the share
                   of the grip he dares. His skill, from untrained to elite, is the battle's figure for the lower layer
                   (crew.driving) and sets here the grip he dares (75 to 97 per cent), how true he holds the
                   line (a wobble about it, from a hash of his name, the same every time), where he brakes for each
                   corner (from his name, the lap and the corner) and how much one lap differs from the next. The road's
                   grip he sees (wet, white) and does not quite believe at first (the untrained credit three quarters of
                   what it has lost, the elite nearly all), and learns as he drives on it.
                   Racecraft: a faster car close behind goes for the side with room, never round the outside of a tight
                   bend; a car does not drive into the one ahead (inside its braking distance it brakes; in its wheel
                   tracks it drops back); a car alongside, or closing on his quarter, is left room; after a spin he
                   stops, turns, waits for traffic coming and rejoins. What he knows of the other cars is what he has
                   seen of them (through the screen and the mirrors, over his shoulder as he moves across, round him on
                   the grid; over the ground between: the battle's own sight line), as it was a reaction time ago, and
                   which way each was moving across the road. A player may take a car (drive-control.js F): the AI then leaves it alone, and his
                   keys work its pedals and wheel through the battle's own hands (drive.js handDrive, driver.ts).
     THE RACE      sim.race: the cars, laps, lap and sector times, positions, gaps (seconds behind the leader where the
                   leader passed this same point), overtakes, finish; a line in the battle's log for each lap. Race
                   distance is what a car drives round the circuit: a car that cuts across is owed what it skipped.

   Deterministic: no dice at all (a driver's errors are hashes of his name), trigonometry through CinderDMath, nothing
   iterated in an order that could differ. Figures: the car's are chassis.ts's (RUN, ENG); the drivers' are EST, a
   spread from untrained to elite, not a measurement. S.racingModel.on false, or the chassis's own switch
   (S.chassisModel.on) false: nothing here runs, and no circuit is laid. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const DM = root.CinderDMath;
  const sqrt = Math.sqrt, abs = Math.abs;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const DEG = Math.PI / 180, TAU = 2 * Math.PI;
  const wrap = (a        ) => DM.atan2(DM.sin(a), DM.cos(a));

  const RACE      = {
    on: true,
    g: 9.81,
    ds: 2,                 // m between the centreline's samples
    margin: 0.4,           // m kept from the road's edge beyond half the car's breadth
    /* (Two wheels round 7.374) m more a rider keeps from the edge: what he runs inside the line he means. His path is his
       lean's, and the lean lags his push: through the park's hairpin the riders ran 1.1 to 1.3 m inside their line, the
       front onto the grass at the apex (0.83 m of road beyond the line), and fell; the elite trail rider every time. With
       this, every rider from untrained to elite on both bikes did two laps alone without a fall (bikerace/probes/fall.cjs). */
    ride: 0.6,
    /* What a driver knows of his car, as he would learn it: measured on the chassis itself, not taken from the tyre's
       figures (the car is the judge of what it does). Measured again on the car as wave 3 left it (its brakes' line
       pressure building in 0.15 s, the anti-lock holding once a wheel turns back, the automatic kicking down straight to
       the gear it needs): design-work/chassis/racing-3/grip.cjs and kick.cjs (racing-2's, re-run), the chassis alone on a
       cleared field, the ground module's own roads (a summer day's dry made road; the same in the rain; a winter day's
       packed snow).
         latR    the most it holds round a steady circle of radius R (m), in g, dry: 0.805 at 13 m, 0.82 at 20, 0.862
                 at 35, 0.881 at 50 (0.882 at 100). A tight bend holds less: the fronts work at a big steer, so
                 part of their force is across the car's way and the rears must push against it, and the inside wheels
                 are near off the ground (2 of their 5.4 kN). The understeer gradient 2.3 to 2.4 degrees a g dry, 2.1
                 wet and on snow (the steer's slope over 0.1 to 0.5 of the most held).
         brake   full brakes, in g of the tyres' own (the air and the rolling are the plan's own terms): 0.91 from 160
                 km/h (0.952 g all told, 104.3 m) and 0.88 from 72 (0.898 g, 22.9 m: the line's first 0.15 s weighs
                 more in a short stop), straight, its heading unmoved: 0.9 taken. A pedal of 0.3 asks 0.37 g, 0.6 0.71 g.
         push    the most it pulls out of a corner at each speed (m/s), floored after braking down to it with the
                 throttle shut, in m/s^2 with the air and the rolling it overcomes added back, over the next 3 s
                 (racing-3/kick.cjs, kick.json). Its automatic now kicks down at once to the gear the speed calls for
                 (from 45 km/h 4th to 2nd) but at full throttle hunts after its first upshift (2>3 lands under the line
                 it kicks down at, and the hold keeps it on the governor: requests/chassis.md, racing-3), so the exit is
                 4.0 to 4.4 m/s^2 at 27 to 45 km/h, 3.2 to 3.4 at 63 to 81, 2.8 at 108, 2.35 at 126; from a stand at
                 full throttle 0-100 km/h in 6.6 s (6.07 with a foot that eases for wheelspin). A driver of the car
                 learns its box; at a crawl the standing figures (6.9 m/s^2: the converter's multiplication in first;
                 6.83 at 2.5 m/s, measured 6.72 net). Above the table its power.
         power   of the engine's rated power that reaches the road above the table: 200 to 240 kW of 298 between 80 and
                 225 km/h, 0.735 taken (the converter's slip, the shifts, the gearing's own efficiency, the engine's curve)
       A class not measured: the patrol car's shares (EST). Measured again whenever the chassis changes.
       On a road of less grip (soilGrip's mu: 1 dry, 0.706 wet, 0.235 packed snow):
         latMu    the skid pad's figure times min(1, latMu mu): wet 0.584 to 0.609 g (13 to 50 m), 0.69 to 0.73 of dry;
                  snow 0.183 to 0.204 g, 0.23 of dry: as mu, so 1 (racing-3/grip-wet.json, grip-snow.json)
         brakeMu  the tyres' braking is the less of brake and brakeMu mu: wet 0.64 to 0.653 g, snow 0.211 to 0.215 (the
                  anti-lock holds the peak on snow, a pedal of 0.3 as well as a full one): 0.9 of mu
         driveMu  the tyres' push, driveMu mu: wet 5.66 m/s^2 at 27 to 45 km/h at full throttle (8.0 of mu), snow 1.73
                  with a foot easing for spin (7.4 of mu; full throttle there spins the wheels and the car comes round):
                  7.5 of mu */
    known: {
      patrolcar: { latR: [[13, 0.805], [20, 0.82], [35, 0.862], [50, 0.881]], brake: 0.9, push: [[0, 6.9], [2.5, 6.83], [7.5, 4.03], [10, 4.43], [12.5, 4.24], [15, 3.89], [17.5, 3.22], [20, 3.43], [22.5, 3.22], [25, 3.0], [30, 2.81], [35, 2.35]],
        power: 0.735, latMu: 1, brakeMu: 0.9, driveMu: 7.5 },
      other: { lat: 0.6, brake: 0.65, drive: 4, power: 0.7, latMu: 1.4, brakeMu: 0.85, driveMu: 6 },
    }                       ,
    /* each car's colour by its number: the stripe along its doors (gl-world.js glPatrolCar paints the same four, blue,
       red, green, amber, by v.raceNo), so the board names a car by the colour the camera shows */
    stripes: ['#2a4fa3', '#b3302a', '#2f7d43', '#c98a1c', '#7a3fa0', '#1f8a8a', '#d0661f', '#5a5f66', '#c2407a', '#6f8f1f', '#2c2c7a', '#8a5a2b', '#3fa0d0', '#a08a1f', '#1fa060', '#a01f2c'],
    /* (The tracks 7.28) EVERYTHING THAT DRIVES: every ground vehicle the chassis carries on the one circuit, from a handicap
       start. The handicapper reads each one's speed plan round the line with its driver's dare (the plan's lap, which
       is what the vehicle can do by its own figures) and starts it late by what it is faster than the slowest over the
       race, so on paper they all cross the line together; the slowest is on pole, the grid a row of two every length
       and a car's gap behind. What happens on the road is the race. */
    every: { on: true, classes: ['tank', 'saker', 'caiman', 'terrapin', 'snapper', 'carrier', 'recce', 'otter', 'tender', 'bowser', 'lorry', 'tug', 'guntruck', 'utility', 'patrolcar'], gap: 4 },
    derived: {}                       ,
    mark: 10,              // m of race distance between the timing marks the gaps are read from
    countdown: 5,          // s from the grid to the lights going out (before Lights out; RACE.lights now)
    /* (Lights out) the start as a grid is started: five red lights, the first a second after the cars are on the grid,
       one more each second, then all out after a hold nobody on the grid can time, so a driver goes on what he sees and
       his own reaction (EST: 0.2 to 3 s, as circuits hold them). The hold is a hash of the race's own track and drivers'
       names, never the battle's dice: the same field on the same day is started the same. */
    lights: { n: 5, first: 1, every: 1, hold: [0.2, 3] },
    /* the getaway: the race distance a car has made from its slot when its start is timed (m) */
    getaway: 10,
    startVar: 0.2,        // of a driver's reaction to the lights, more or less by his name
    slack: 4,              // m a car's station may run ahead of its race distance before it is a cut (a tight bend's wobble)
    cutNote: 20,           // m owed before the log says a car has cut the circuit
    across: 0.12,          // (Two wheels round 7.374) g, the most a rider gathers or sheds his way across the road at (EST: seven
                           // degrees of lean; a line change at a racing rider's pace, two or three seconds across a track)
    near: 2,               // m, the most his aim across the road is from where the car is (racing-2/measure.cjs: 1 m and
                           // 1.5 m left the elite in a spin on one driver or the other, 3 m and none put him off the road)
    /* what a driver sees of the other cars: through the screen this far either side of his nose (rad), in the mirrors
       this far either side of straight back (the door mirrors' and the inside one's together; EST), his eye and theirs
       this high (m); a car he has stopped seeing he keeps in mind this long (s), where he last saw it, going on at its
       speed (the car alongside in the blind spot); a glance over his shoulder into the blind spot lasts this long (s: the
       head round and back, EST) */
    eye: { front: 100 * Math.PI / 180, mirror: 25 * Math.PI / 180, h: 1.2, keep: 3, glance: 0.4 },
    /* the drivers, untrained (0) to elite (1): each figure is a + (b - a) skill (EST) */
    drv: {
      dare: [0.75, 0.97],        // the share of the car's grip in a bend his plan uses
      dareBrake: [0.55, 0.94],   // ...of its brakes (the untrained brake gently and early, and are done before the bend;
                                 // the elite no harder than the battle's driver stands on a pedal, driver.ts: 0.85 of
                                 // a dry road's grip, 0.94 of this car's 0.9)
      dareDrive: [0.7, 1],       // ...of its pull out of a bend
      trail: [4, 1],             // how far into a bend he keeps braking: the ellipse's share to this power (1, all of it;
                                 // the untrained are done braking before they turn in)
      wobble: [1.3, 0.15],       // m, how far he strays from the line
      brakeErr: [9, 1.5],        // m, how far off his braking point is (a corner's, a lap's)
      brakeBias: [0.35, 0],      // early rather than late, the untrained (of brakeErr)
      lapVar: [0.025, 0.004],    // the spread of one lap's pace against another's (of the grip)
      look0: [7, 6],             // m, look-ahead at a stand
      look1: [0.42, 0.32],       // s, and with speed
      start: [0.45, 0.2],        // s, from the lights to his foot down
      glanceEvery: [3, 1],       // s between his glances over the shoulder while he works across the road (the untrained,
                                 // intent on the road ahead, look round seldom)
      lead: [0.35, 0.25],        // s, how far ahead of the car he reads the speed and acceleration he wants (the earlier,
                                 // the safer; the elite's is his foot's travel, driver.ts, and the anti-lock's first
                                 // dump on a hard pedal, 0.25 s at 0.6 g: racing-2/turnin.cjs)
      see: [0.75, 0.95],         // of the grip a wet or white road has lost, how much he credits before he has driven it
      learn: [40, 8],            // s of driving at speed for his guess of the grip to close most of the way on what it is
    },
    stats: { lines: 0, sweeps: 0 },
  };
  S.racingModel = RACE;
  /* the race runs only on the chassis: a car is its body, its pedals and its wheel, and without them it does not move */
  const live = () => !!(RACE.on && S.chassisModel && S.chassisModel.on);
  const sk =(k        , s        ) => { const r = RACE.drv[k]; return r[0] + (r[1] - r[0]) * clamp(s, 0, 1); };
  /* the battle's skill bands (hold.js): untrained, trained, skilled, elite */
  const LEVELS                         = { untrained: 0, trained: 0.4, skilled: 0.7, elite: 1 };
  const levelName = (s        ) => (s < 0.2 ? 'untrained' : s < 0.55 ? 'trained' : s < 0.85 ? 'skilled' : 'elite');

  /* FNV-1a, for a driver's own errors: his name, the lap, the corner always give the same */
  function hash(text        )         {
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
    return h >>> 0;
  }
  const unit = (text        ) => (hash(text) / 4294967296) * 2 - 1;   // in [-1, 1)

  /* ---- the circuit ------------------------------------------------------------------------------------------------

     Segments: ['S', length m] a straight, ['A', radius m, degrees] an arc (+ to the right; the battle's y is south, so a
     right turn is the heading growing). Two straights are left free and found so the loop closes; the arcs turn a whole
     360. `sf`: the start and finish line, m along the first straight. `relief`: hills and hollows, each at a station s of
     the centreline, `off` m to its right, radius r and height h (battlefield.js's bump, h (1 - q)^2, steepest at 1.54
     h / r). */
  const CIRCUITS                      = {
    park: {
      key: 'park', name: 'Cinder Park', width: 10, margin: 150,
      segs: [['S', 'A'], ['A', 65, 90], ['S', 90], ['A', 220, 50], ['S', 60], ['A', 170, -50], ['S', 110], ['A', 75, 90],
        ['S', 330], ['A', 16, 180], ['S', 100], ['A', 45, -90], ['S', 240], ['A', 26, 45], ['A', 26, -45], ['S', 'C'], ['A', 55, 90]],
      free: ['A', 'C'],
      names: ['the first corner', 'the sweepers', 'the sweepers', 'the bottom bend', 'the hairpin', 'the left-hander', 'the chicane', 'the chicane', 'the last corner'],
      straights: ['the main straight', 'the run to the sweepers', 'between the sweepers', 'the run to the bottom bend', 'the back straight',
        'out of the hairpin', 'the run to the chicane', 'the run to the last corner'],
      sf: 240,
      sectors: [940, 1560],      // the first ends past the sweepers, the second past the hairpin
      relief: [
        { s: 560, off: -40, r: 190, h: 9 },      // a crest through the sweepers
        { s: 1030, off: 70, r: 260, h: 13 },      // the back straight runs down its side into the hairpin
        { s: 375, off: 0, r: 110, h: -3.5 },      // a dip before the first corner
        { s: 1600, off: 50, r: 150, h: 6 },       // a rise to the chicane
      ],
      /* its ground (THE GROUND, below): mown grass this far out from the road's edge either side (m); a gravel trap on the
         outside of each corner a car brakes hard for (its arc, by number), reaching this far out (m) */
      verge: 40,
      traps: [{ arc: 0, out: 70 }, { arc: 3, out: 60 }, { arc: 4, out: 80 }, { arc: 5, out: 30 }, { arc: 6, out: 40 }, { arc: 7, out: 30 }, { arc: 8, out: 60 }],
    },
    /* (Two wheels round 7.374) A RALLY'S STAGE in the hills, closed for it: 4.9 km of loose roads, run one car at a time a
       minute apart (a club rally's interval) and timed from each one's own start. A valley road of gravel 7 m wide with a
       crest on it; the climb, gravel 6 m wide, up the south face of the fell in four hairpins of 13 m widened to 9 m (a
       mountain road's are, for what it carries: proving.ts), 84 m up at 6 to 15 per cent; the col, an earth track 5 m
       wide over the top at about 100 m, not graded (the country as it lies, its hummocks and hollows); the descent, a
       graded earth road 5.5 m wide down the west side in two more hairpins; and the run home. Nothing mown, no gravel
       traps, no fence: off the road is the hillside as the day has it. The road is the battle's own (THE GROUND above,
       chassis-ground.ts): its gravel 0.6 of a tyre's grip on a made road, 0.55 wet; the earth 0.68 dry, and in the rain a
       wet track (0.55, the wheel sinking 3 cm through mud, twice the rolling drag); in winter packed snow on all of it
       (0.2) and deep snow off it. The heights: the fell a broad rise of 250 m whose middle lies 1.46 km north of the col
       (so its south face, where the road climbs, is 6 to 19 per cent), and a crag of 170 m inside the loop that no road
       touches. Laid as the proving ground is (sections, relief by section). */
    fell: {
      key: 'fell', name: 'Cinder Fell', stage: true, interval: 60, margin: 220, free: ['A', 'B'], sf: 60,
      sections: {
        valley: { name: 'the valley road', w: 7, surf: 'gravel' },
        climb: { name: 'the climb', w: 6, surf: 'gravel' },
        col: { name: 'the col', w: 5, surf: 'dirt', track: true },
        descent: { name: 'the descent', w: 5.5, surf: 'dirt' },
        home: { name: 'the run home', w: 7, surf: 'gravel' },
      },
      parts: [
        { sec: 'valley', segs: [['S', 'A'], ['A', 250, 20], ['S', 160], ['A', 180, -35], ['S', 180], ['A', 110, 30], ['S', 120], ['A', 60, -105]] },
        { sec: 'climb', segs: [['S', 100], ['A', 40, 50], ['S', 190], ['A', 13, -100, { w: 9 }], ['S', 190], ['A', 13, 100, { w: 9 }], ['S', 190], ['A', 13, -100, { w: 9 }],
          ['S', 190], ['A', 13, 100, { w: 9 }], ['S', 190], ['A', 40, -50], ['S', 'B']] },
        { sec: 'col', segs: [['A', 70, -90], ['S', 400], ['A', 150, 25], ['S', 140], ['A', 150, -25], ['S', 160]] },
        { sec: 'descent', segs: [['A', 50, -60], ['S', 220], ['A', 30, 45], ['S', 170], ['A', 14, -110, { w: 8.5 }], ['S', 200], ['A', 14, 110, { w: 8.5 }], ['S', 170], ['A', 60, -70], ['S', 400]] },
        { sec: 'home', segs: [['A', 90, -95], ['S', 200]] },
      ],
      names: ['the first bend', 'the valley left', 'the kink', 'the turn for the hill', 'the foot of the climb', 'the first hairpin', 'the second hairpin',
        'the third hairpin', 'the fourth hairpin', 'the top of the climb', 'onto the col', 'the col right', 'the col left', 'over the edge', 'the descent right',
        'the fifth hairpin', 'the sixth hairpin', 'the long left down', 'the last bend'],
      relief: [
        { sec: 'col', at: 1, off: 1457, r: 2400, h: 250 },        // the fell, north of the col
        { sec: 'valley', u: 0.55, off: -550, r: 400, h: 170 },     // the crag inside the loop
        { sec: 'valley', u: 0.45, off: 0, r: 70, h: 3.5 },         // a crest on the valley road
        { sec: 'home', u: 0.6, off: 0, r: 60, h: 2.5 },            // and one on the run home
        { sec: 'descent', u: 0.85, off: 0, r: 30, h: -1.4 },       // a dip at the foot of the descent
        /* the col's hummocks and hollows: a hand's breadth over 3 to 6 m (a 0.35 m hump 2 m across, as on the proving
           ground's track, threw any car off the ground above 20 km/h, sqrt(g r^2 / 4h)) */
        { rough: 'col', every: 10, off: 1.2, r: [3, 6], h: [-0.12, 0.1] },
      ],
    },
  };
  S.circuits = CIRCUITS;

                   
                                                                               
                                                                                                                                
                                                                                             
                                                                                                                                                        
                  
                                                                                                                          
                                                                                                                           
                                                                                                       
                                                                                                                                                              
                                                                            
   

  /* where a run of segments ends, with the free straights at the lengths given */
  function walk(segs       , vals                        , each                                                                   ) {
    let x = 0, y = 0, a = 0, len = 0;
    for (const s of segs) {
      if (s[0] === 'S') {
        const L = typeof s[1] === 'string' ? vals[s[1]] : s[1];
        if (each) each(s, x, y, a, L);
        x += L * DM.cos(a); y += L * DM.sin(a); len += L;
      } else {
        const R = s[1], f = s[2] * DEG, sg = f > 0 ? 1 : -1;
        if (each) each(s, x, y, a, R * abs(f));
        x += sg * R * (DM.sin(a + f) - DM.sin(a)); y += sg * R * (DM.cos(a) - DM.cos(a + f));
        a += f; len += R * abs(f);
      }
    }
    return { x, y, a, len };
  }

  const tracks                        = {};
  /* (The proving ground) A course in sections: `parts`, each a run of segments on one kind of road (`sec`, a key of
     `sections`: its name, the carriageway's width, its surface, its speed limit in km/h, the side a driver keeps to,
     the mown verge either side), laid end to end as one loop. A circuit's own `segs` are one section of its own width. */
  function sectionsOf(C     )                                                {
    if (!C.parts) return { segs: C.segs, secOf: C.segs.map(() => 0), list: [{ key: 'circuit', name: C.name, w: C.width, surf: 'asphalt', lim: 0, keep: 0, verge: C.verge || 0 }] };
    const keys = Object.keys(C.sections), segs        = [], secOf           = [];
    for (const p of C.parts) { const i = keys.indexOf(p.sec); for (const s of p.segs) { segs.push(s); secOf.push(i); } }
    return { segs, secOf, list: keys.map((k) => ({ key: k, ...C.sections[k] })) };
  }
  /* (a course) a segment's own road, given last: ['A', 14, -110, { w: 9 }], a hairpin widened, as mountain roads are for
     the lorries whose rear wheels run inside their front ones round it (about L^2 / 2R a lane) */
  function segRoad(seg     )      { const o = seg[seg.length - 1]; return o && typeof o === 'object' ? o : null; }
  function layout(key        )        {
    if (tracks[key]) return tracks[key];
    const C = CIRCUITS[key], SC = sectionsOf(C), segs = SC.segs;
    /* the two free straights: the end point is linear in their lengths, so two trial walks give the 2 x 2 to solve */
    const fa = C.free[0], fb = C.free[1], z      = {}; z[fa] = 0; z[fb] = 0;
    const e0 = walk(segs, z);
    const oa      = { ...z }; oa[fa] = 1; const ea = walk(segs, oa);
    const ob      = { ...z }; ob[fb] = 1; const eb = walk(segs, ob);
    const ax = ea.x - e0.x, ay = ea.y - e0.y, bx = eb.x - e0.x, by = eb.y - e0.y, det = ax * by - ay * bx;
    const vals      = {}; vals[fa] = (-e0.x * by + e0.y * bx) / det; vals[fb] = (-ax * e0.y + ay * e0.x) / det;
    /* the segments laid end to end */
    const runs        = [];
    let s0 = 0, n0 = 0;
    walk(segs, vals, (seg, x, y, a, len) => { runs.push({ seg, x, y, a, len, s0, sec: SC.secOf[n0++] }); s0 += len; });
    const Ltot = s0, N = 8 * Math.max(8, Math.round(Ltot / (8 * RACE.ds))), ds = Ltot / N;
    const X = new Float64Array(N), Y = new Float64Array(N), A = new Float64Array(N), K = new Float64Array(N);
    const SEC = new Int16Array(N), W = new Float64Array(N), LIM = new Float64Array(N), LANE = new Float64Array(N);
    /* each section's own stretch of the loop, and its road: a lane is the middle of the half a driver keeps to (keep 'left'
       or 'right'), or of the nearer lane of a one-way road of two (`lanes: 2`); 0 the whole road */
    const sections = SC.list.map((q     ) => {
      const w = q.w || C.width || 8, laneW = w / 2, side = q.keep === 'left' ? -1 : q.keep === 'right' ? 1 : 0;
      return { key: q.key, name: q.name || q.key, s0: Infinity, s1: -Infinity, w, surf: q.surf || 'asphalt', lim: q.lim > 0 ? q.lim / 3.6 : Infinity,
        lane: side * laneW / 2, verge: q.verge != null ? q.verge : 0, track: !!q.track };
    });
    let r = 0;
    for (let i = 0; i < N; i++) {
      const s = i * ds;
      while (r + 1 < runs.length && runs[r + 1].s0 <= s) r++;
      const R = runs[r], u = s - R.s0;
      if (R.seg[0] === 'S') { X[i] = R.x + u * DM.cos(R.a); Y[i] = R.y + u * DM.sin(R.a); A[i] = R.a; K[i] = 0; }
      else {
        const rad = R.seg[1], sg = R.seg[2] > 0 ? 1 : -1, f = sg * u / rad;
        X[i] = R.x + sg * rad * (DM.sin(R.a + f) - DM.sin(R.a)); Y[i] = R.y + sg * rad * (DM.cos(R.a) - DM.cos(R.a + f));
        A[i] = R.a + f; K[i] = sg / rad;
      }
      const Q = sections[R.sec], own = segRoad(R.seg), w = own && own.w ? own.w : Q.w;
      SEC[i] = R.sec; W[i] = w; LIM[i] = Q.lim; LANE[i] = Q.lane === 0 ? 0 : (Q.lane > 0 ? 1 : -1) * w / 4;
      if (s < Q.s0) Q.s0 = s; if (s + ds > Q.s1) Q.s1 = s + ds;
    }
    /* the relief, from stations to places: at a station of the loop (s), or a share of the way along a section (sec, u),
       `off` m to its right; and `rough` beds along a section, a bump or a hollow every so often, each its own from a
       hash of the course and its place (a track worn over the country: its hummocks and hollows, from `h` and `r`) */
    const at = (s        ) => ((Math.round(s / ds) % N) + N) % N;
    /* (a section's `at`: the middle of its at-th segment, so a hill can stand by the col its road crosses) */
    const stn = (f     ) => {
      if (f.sec == null) return f.s;
      const qi = sections.findIndex((q     ) => q.key === f.sec), Q = sections[qi];
      if (!Q) return 0;
      if (f.at != null) { const rs = runs.filter((R     ) => R.sec === qi), R = rs[Math.max(0, Math.min(rs.length - 1, f.at))]; return R ? R.s0 + R.len / 2 : Q.s0; }
      return Q.s0 + (f.u || 0) * (Q.s1 - Q.s0);
    };
    const relief        = [];
    for (const f of C.relief || []) {
      if (f.rough) {
        const Q = sections.find((q     ) => q.key === f.rough);
        if (!Q) continue;
        for (let s = Q.s0 + f.every / 2, k = 0; s < Q.s1 - f.every / 2; s += f.every, k++) {
          const i = at(s), h1 = unit(C.key + ':rough:' + k), h2 = unit(C.key + ':rough:r:' + k), h3 = unit(C.key + ':rough:o:' + k);
          const off = h3 * f.off, rr = f.r[0] + (f.r[1] - f.r[0]) * (0.5 + 0.5 * h2), hh = h1 < 0 ? f.h[0] * -h1 : f.h[1] * h1;
          relief.push({ x: X[i] - DM.sin(A[i]) * off, y: Y[i] + DM.cos(A[i]) * off, r: rr, h: hh });
        }
        continue;
      }
      const i = at(stn(f));
      relief.push({ x: X[i] - DM.sin(A[i]) * f.off, y: Y[i] + DM.cos(A[i]) * f.off, r: f.r, h: f.h });
    }
    /* onto the map, the margin all round */
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = 0; i < N; i++) { x0 = Math.min(x0, X[i]); y0 = Math.min(y0, Y[i]); x1 = Math.max(x1, X[i]); y1 = Math.max(y1, Y[i]); }
    const ox = C.margin - x0, oy = C.margin - y0;
    for (let i = 0; i < N; i++) { X[i] += ox; Y[i] += oy; }
    for (const f of relief) { f.x += ox; f.y += oy; }
    /* the road: one entry to each straight run, an arc as chords of at most 6 degrees (0.14 per cent of its radius off the
       true arc, 30 cm on the 220 m sweeper); a chord's ends are its arc's own points, so the runs meet */
    const roads        = [];
    for (const R of runs) {
      const px = R.x + ox, py = R.y + oy, Q0 = sections[R.sec], own = segRoad(R.seg), Q = own && own.w ? { ...Q0, w: own.w } : Q0;
      if (R.seg[0] === 'S') { roads.push(road([[px, py], [px + R.len * DM.cos(R.a), py + R.len * DM.sin(R.a)]], Q.w, Q.surf, Q.track)); continue; }
      const rad = R.seg[1], f = R.seg[2] * DEG, sg = f > 0 ? 1 : -1, n = Math.max(1, Math.ceil(abs(f) / (6 * DEG)));
      let qx = px, qy = py;
      for (let k = 1; k <= n; k++) {
        const g = f * k / n, nx = px + sg * rad * (DM.sin(R.a + g) - DM.sin(R.a)), ny = py + sg * rad * (DM.cos(R.a) - DM.cos(R.a + g));
        roads.push(road([[qx, qy], [nx, ny]], Q.w, Q.surf, Q.track)); qx = nx; qy = ny;
      }
    }
    /* the corners by name (from 60 m before each), for the log; the three sectors are the circuit's own. (A course's
       bends and straights are named for their section: "a bend on the pass".) */
    const corners                                                  = [], straights                                                  = [];
    let ci = 0, si = 0;
    for (const R of runs) {
      const sn = C.parts ? sections[R.sec].name : null;
      if (R.seg[0] === 'A') corners.push({ s0: R.s0 - 60, s1: R.s0 + R.len, name: (C.names && C.names[ci++]) || (sn ? (abs(R.seg[2]) >= 150 ? 'a hairpin on ' : 'a bend on ') + sn : 'a bend') });
      else straights.push({ s0: R.s0, s1: R.s0 + R.len, name: (C.straights && C.straights[si++]) || (sn ? sn : 'a straight') });
    }
    const T        = {
      key, name: C.name, width: C.width || sections[0].w, N, ds, L: Ltot, x: X, y: Y, a: A, k: K, roads, relief, free: vals,
      map: { w: Math.ceil(x1 - x0 + 2 * C.margin), h: Math.ceil(y1 - y0 + 2 * C.margin) },
      sf: C.sf || 0, sectors: C.sectors ? C.sectors.slice() : [Ltot / 3, 2 * Ltot / 3], corners, straights, ground: [],
      sections, sec: SEC, W, lim: LIM, lane: LANE,
    };
    T.ground = groundOf(T, C);
    return (tracks[key] = T);
  }
  /* THE GROUND. A circuit's ground is kept, as a range's is: inside its fence the grass is mown short (a marshal sees a
     car off the road, and nothing tall hides one), and outside each corner a car brakes hard for there is a gravel trap,
     a bed of loose rounded gravel 0.3 m deep (FIA practice: at least 0.25 m of rounded gravel, so a car sinks and
     ploughs and is slowed whatever its tyres can do; EST for this circuit's depth), starting 2 m off the road's edge (a
     strip of grass, so a wheel dropped off the edge is not at once in it), from 50 m before the turn-in to 15 m past the
     bend's end, as far out as the corner's `out` (EST: a modern circuit's 50 to 100 m where the room allows; the bed
     brings a patrol car braked hard from 90 km/h to rest in 42 m, 0.77 g, where grass takes 51 m, and slows one coasting
     at about 0.2 g: racing-3/trap.cjs), never nearer than 8 m to another part of the circuit or 10 m to the map's edge.
     They are laid on the battle as `sim.grounds` (the
     ground laid over the open ground, by the battle's own kinds: a polygon or a line and width, a sward kind's name, and
     how deep a bed of loose stuff is), which the ground's painter, the chassis's soil and the men's going are to read
     (asked of their owners: design-work/chassis/reports/racing-3.md); then the drawing, the battle's grass and the wheels
     know one ground. */
  function groundOf(T       , C     )        {
    const out        = [], N = T.N, w = T.width / 2, step = Math.max(1, Math.round(4 / T.ds));
    const at = (s        ) => ((Math.round(s / T.ds) % N) + N) % N;
    /* the verges: one band along the closed centreline; (a course) a band along each section that is kept mown, its own
       width (the highway's and the town's; the pass and the track run through the country as it is) */
    if (C.parts) {
      for (const Q of T.sections) {
        if (!(Q.verge > 0)) continue;
        const line             = [];
        for (let i = Math.floor(Q.s0 / T.ds); i <= Math.min(N - 1, Math.ceil(Q.s1 / T.ds)); i += step) line.push([T.x[i], T.y[i]]);
        if (line.length > 1) out.push({ kind: 'grass', line, width: Q.w + 2 * Q.verge, name: 'the verges of ' + Q.name });
      }
    } else if (C.verge > 0) {
      const line             = [];
      for (let i = 0; i < N; i += step) line.push([T.x[i], T.y[i]]);
      line.push([T.x[0], T.y[0]]);
      out.push({ kind: 'grass', line, width: T.width + 2 * C.verge, name: 'the verges' });
    }
    /* the arcs in order (T.corners counts each from 60 m before it) */
    const arcs = T.corners.map((q) => ({ s0: q.s0 + 60, s1: q.s1, name: q.name }));
    /* how far out from a station a point stays clear of the rest of the circuit (8 m beyond its edge) */
    const clear = (i        , x        , y        ) => {
      if (x < 10 || y < 10 || x > T.map.w - 10 || y > T.map.h - 10) return false;
      for (let j = 0; j < N; j += 2) {
        const dd = abs(((j - i + N * 1.5) % N) - N / 2) * T.ds;
        if (dd > 150 && Math.hypot(x - T.x[j], y - T.y[j]) < w + 8) return false;
      }
      return true;
    };
    for (const tp of C.traps || []) {
      const A = arcs[tp.arc];
      if (!A) continue;
      const kMid = T.k[at(0.5 * (A.s0 + A.s1))], side = kMid > 0 ? -1 : 1, e = w + 2;
      const sa = A.s0 - 50, sb = A.s1 + 15, full = A.s0 + 0.3 * (A.s1 - A.s0);
      const inner             = [], outer             = [];
      for (let s = sa; s <= sb + 1e-9; s += 4) {
        const i = at(s), nx = -DM.sin(T.a[i]) * side, ny = DM.cos(T.a[i]) * side;
        /* out to its full reach by the bend's first third, rising from a third of it, and easing to half at its end */
        const up = clamp((s - sa) / (full - sa), 0, 1), down = clamp((s - A.s1) / (sb - A.s1), 0, 1);
        const reach = tp.out * (0.35 + 0.65 * up * up * (3 - 2 * up)) * (1 - 0.5 * down * down * (3 - 2 * down));
        let r = e;
        while (r + 1 <= e + reach && clear(i, T.x[i] + nx * (r + 1), T.y[i] + ny * (r + 1))) r += 1;
        inner.push([T.x[i] + nx * e, T.y[i] + ny * e]); outer.push([T.x[i] + nx * r, T.y[i] + ny * r]);
      }
      out.push({ kind: 'gravel', bed: 0.3, poly: inner.concat(outer.reverse()), name: 'the gravel at ' + A.name });
    }
    return out;
  }
  /* (a course's track is the country worn, not a formation laid: the road beds leave it as the ground lies, battlefield.js) */
  function road(points            , width        , surface         , track          )      {
    const r      = { points, width, surface: surface || 'asphalt', circuit: true, kerb: false, pave: 0, marks: false, manholes: false };
    if (track) r.track = true;
    return r;
  }

  /* ---- the line of least curvature -------------------------------------------------------------------------------- */

                  
                                                                     
                                                                                                                         
                                 
                                                                                                                   
   
  /* alpha: each sample's offset to the right of the centreline, within [-lim, lim]. The objective is
     sum_i |p(i-1) - 2 p(i) + p(i+1)|^2 with p(i) = c(i) + alpha(i) n(i); alpha(i) enters three of its terms, with
     coefficients 1, -2, 1, so the best alpha(i) with the others held is alpha(i) - (e(i-1) - 2 e(i) + e(i+1)) . n(i) / 6. */
  function leastCurvature(T       , lim              )                                          {
    const N = T.N, al = new Float64Array(N), nx = new Float64Array(N), ny = new Float64Array(N);
    for (let i = 0; i < N; i++) { nx[i] = -DM.sin(T.a[i]); ny[i] = DM.cos(T.a[i]); }
    const X = T.x, Y = T.y;
    let sweeps = 0;
    for (const f of [8, 4, 2, 1]) {
      const n = N / f;
      if (f < 8) for (let j = 1; j < n; j += 2) { const i = j * f, a = (j - 1) * f, b = ((j + 1) % n) * f; al[i] = clamp(0.5 * (al[a] + al[b]), -lim[i], lim[i]); }
      const ix = (j        ) => (((j % n) + n) % n) * f;
      const cap = f === 8 ? 6000 : f === 4 ? 3000 : 2000, om = 1.85;
      for (let it = 0; it < cap; it++) {
        let most = 0;
        for (let j = 0; j < n; j++) {
          const i = j * f, i2 = ix(j - 2), i1 = ix(j - 1), i3 = ix(j + 1), i4 = ix(j + 2);
          const x2 = X[i2] + al[i2] * nx[i2], x1 = X[i1] + al[i1] * nx[i1], x0 = X[i] + al[i] * nx[i], x3 = X[i3] + al[i3] * nx[i3], x4 = X[i4] + al[i4] * nx[i4];
          const y2 = Y[i2] + al[i2] * ny[i2], y1 = Y[i1] + al[i1] * ny[i1], y0 = Y[i] + al[i] * ny[i], y3 = Y[i3] + al[i3] * ny[i3], y4 = Y[i4] + al[i4] * ny[i4];
          const ea = (x2 - 2 * x1 + x0) * nx[i] + (y2 - 2 * y1 + y0) * ny[i];
          const eb = (x1 - 2 * x0 + x3) * nx[i] + (y1 - 2 * y0 + y3) * ny[i];
          const ec = (x0 - 2 * x3 + x4) * nx[i] + (y0 - 2 * y3 + y4) * ny[i];
          const nw = clamp(al[i] - om * (ea - 2 * eb + ec) / 6, -lim[i], lim[i]), ch = abs(nw - al[i]);
          if (ch > most) most = ch;
          al[i] = nw;
        }
        sweeps++;
        if (most < 1e-5) break;
      }
    }
    RACE.stats.sweeps += sweeps;
    return { alpha: al, sweeps };
  }

  const lines                       = {};
  /* The line for a car of breadth B on track T, its curvature (from each point and the ones two samples either way:
     Menger's, 2 sin(angle) / chord), its height on the battle's ground and its grade. */
  function racingLine(sim     , T       , B        )       {
    const half = T.W[0] / 2 - B / 2 - RACE.margin, id = T.key + ':' + half.toFixed(3) + (sim && sim.heightAt ? ':ground' : ':flat');
    if (lines[id]) return lines[id];
    /* (Two wheels round 7.374) how far from the middle the line may go at each point: half the road there, less half the
       car and the margin (a course's sections are each their own width, and its hairpins widened; a circuit is one width) */
    const room = new Float64Array(T.N);
    for (let i = 0; i < T.N; i++) room[i] = Math.max(0, T.W[i] / 2 - B / 2 - RACE.margin);
    const { alpha, sweeps } = leastCurvature(T, room);
    const N = T.N, x = new Float64Array(N), y = new Float64Array(N), s = new Float64Array(N), d = new Float64Array(N), k = new Float64Array(N);
    const z = new Float64Array(N), grade = new Float64Array(N);
    for (let i = 0; i < N; i++) { x[i] = T.x[i] - DM.sin(T.a[i]) * alpha[i]; y[i] = T.y[i] + DM.cos(T.a[i]) * alpha[i]; }
    let L = 0;
    for (let i = 0; i < N; i++) { const j = (i + 1) % N, dx = x[j] - x[i], dy = y[j] - y[i]; d[i] = sqrt(dx * dx + dy * dy); s[i] = L; L += d[i]; }
    for (let i = 0; i < N; i++) {
      const a = (i - 2 + N) % N, c = (i + 2) % N;
      const ux = x[i] - x[a], uy = y[i] - y[a], wx = x[c] - x[i], wy = y[c] - y[i], vx = x[c] - x[a], vy = y[c] - y[a];
      const cr = ux * wy - uy * wx, den = sqrt((ux * ux + uy * uy) * (wx * wx + wy * wy) * (vx * vx + vy * vy));
      k[i] = den > 1e-9 ? 2 * cr / den : 0;
    }
    for (let i = 0; i < N; i++) z[i] = sim && sim.heightAt ? sim.heightAt(x[i], y[i]) : 0;
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; grade[i] = (z[j] - z[i]) / Math.max(1e-6, d[i]); }
    /* (Two wheels round 7.374) the road's bend over its rise and fall (1/m; minus over a crest, plus in a hollow), from
       the heights about 4 m either way, a wheelbase (the springs take up what is shorter). Over a crest each kilogram is
       held down by g + v^2 kv, not g, and the tyres' grip goes with it: the trail bike came over the valley's crest on
       Cinder Fell at 120 km/h still leaned 17 degrees, its tyres from 900 N to 54 N, and fell. */
    const kv = new Float64Array(N), mS = Math.max(1, Math.round(4 / Math.max(0.1, L / N)));
    for (let i = 0; i < N; i++) {
      let dA = 0, dB = 0;
      for (let q = 1; q <= mS; q++) { dA += d[(i - q + N) % N]; dB += d[(i + q - 1) % N]; }
      const a = (i - mS + N) % N, c = (i + mS) % N;
      kv[i] = 2 * ((z[c] - z[i]) / Math.max(1e-6, dB) - (z[i] - z[a]) / Math.max(1e-6, dA)) / Math.max(1e-6, dA + dB);
    }
    /* the ground's fall across the line, as the pull of gravity to the right (m/s^2): g times the height 1.5 m to the
       left less 1.5 m to the right, over 3 m. A bend whose road falls to its inside is banked and holds more; one that
       falls to its outside (the bottom bend, on the side of the hill: 7 per cent, a third of packed snow's grip) less */
    const gR = new Float64Array(N);
    if (sim && sim.heightAt) for (let i = 0; i < N; i++) {
      const nx = -DM.sin(T.a[i]), ny = DM.cos(T.a[i]);
      gR[i] = RACE.g * (sim.heightAt(x[i] - 1.5 * nx, y[i] - 1.5 * ny) - sim.heightAt(x[i] + 1.5 * nx, y[i] + 1.5 * ny)) / 3;
    }
    RACE.stats.lines++;
    return (lines[id] = { N, alpha, x, y, s, d, k, z, grade, gR, L, half, sweeps, kv });
  }

  /* (Two wheels round 7.374) a vehicle's own line: a rider's keeps his room (RACE.ride) more from the edge */
  const lineOf = (sim     , T       , car     ) => racingLine(sim, T, car.B + (car.bike ? 2 * RACE.ride : 0));

  /* ---- the speed plan --------------------------------------------------------------------------------------------- */

  /* A car as the plan sees it: its mass, size, air and rolling from the battle's own figures (chassis.ts RUN and ENG,
     the class's mass), its grip, brakes and pull as its driver knows them (RACE.known). */
  function carOf(sim     , v     )      {
    const cls = sim && sim.vehicleClass ? sim.vehicleClass(v) : {};
    const CH = S.chassisModel, api = CH && CH.api;
    /* (Built to carry) the vehicle as its body is: a lorry weighs what its parts and its load weigh, its centre where they
       put it (lorry.ts); the class's figure only for a vehicle without a body yet */
    const B0 = v && v._ch, m = B0 && B0.m > 0 ? B0.m : (cls.mass || 2) * 1000;
    const run = api ? api.runOf(cls) : null, eng = api ? api.engOf(cls, run, m) : null;
    const K = RACE.known[cls.key] || (RACE.every.on ? derived(cls, run, B0) : RACE.known.other);
    const T = run && run.tracks, ax = run && run.axles;
    const r = T ? T.sprocket[2] : run ? run.r : 0.38;
    const top = eng ? (eng.max * Math.PI / 30) * r / (eng.gears[eng.gears.length - 1] * eng.final) : 40;
    return {
      m, r, B: v.d || cls.d || 2, Lb: v.w || cls.w || 4.6, tracked: !!T, bike: !!(cls.bike || (B0 && B0.bike)),
      P: (eng ? eng.P : 100e3) * K.power, lat: K.lat, latR: K.latR || null, brake: K.brake, drive: K.drive, push: K.push || null,
      latMu: K.latMu, brakeMu: K.brakeMu, driveMu: K.driveMu,
      CdA: run && run.CdA != null ? run.CdA : 2, rr: T ? T.rr || 0.04 : run && run.tyre ? run.tyre.rr : 0.015, top,
      wb: ax ? ax[0].x - ax[ax.length - 1].x : T ? T.len : 2.8, xr: ax ? ax[ax.length - 1].x : 0,
      lock: ax ? ax[0].steer : 0.5, rho: CH ? CH.rho : 1.2,
    };
  }
  /* (The tracks 7.28) A class nobody has measured on the skid pad, as its driver would know it from what it is (EST, from
     the battle's own figures for it, chassis.ts RUN):
       on tracks   across, what the steering unit gives at speed: it holds the tracks to a difference that asks no more
                   than about 3.5 m/s^2 across (chassis.ts STEERING), 0.36 g, of which he dares 0.95; braking half a g
                   (the track brakes on a made road); pulling, the engine's power, three quarters of it at the sprockets.
       on wheels   across, the less of the tyres (0.8 g, a heavy vehicle's tyres on a dry road) and what keeps it on its
                   wheels: a vehicle tips when the bend's pull across its centre of gravity, h up, turns it about its
                   outer wheels, half its track t out, at a_y = g t / (2 h) (the static stability factor); a driver who
                   means to finish keeps to 0.65 of that (the roll of the body on its springs takes the rest). A Mule
                   0.62 g, a 3-tonner 0.54, the crash tender, tall and full of water, 0.41. Braking 0.75 g, a heavy
                   vehicle on air brakes 0.6. */
  function derived(cls     , run     , b      )      {
    /* (its body's own centre and mass where it has one: a laden lorry's is its own, so it is not kept by class) */
    const cgz = b && b.cgz > 0 ? b.cgz : run && run.cgz, mass = b && b.m > 0 ? b.m / 1000 : cls.mass || 2, key = cls.key + ':' + (cgz || 0).toFixed(2) + ':' + mass.toFixed(1);
    const k = RACE.derived[key];
    if (k) return k;
    const o = RACE.known.other;
    let lat = o.lat, brake = o.brake, power = o.power;
    if (run && run.tracks) { lat = 0.95 * 3.5 / RACE.g; brake = 0.5; power = 0.75; }
    else if (run && run.half && cgz) { lat = Math.min(0.8, 0.65 * run.half / cgz); brake = mass >= 9 ? 0.6 : 0.75; }
    return (RACE.derived[key] = { ...o, lat, brake, power });
  }
  /* The car's limits on a road of grip mu (RACE.known): across in g on a bend of curvature k (its table read between
     the radii measured, as the logarithm of the radius: the grip held climbs steeply from the tightest bends and levels
     off; outside the table its ends), braking in g, pulling in m/s^2 at speed u (the engine's table, then its power,
     no more than the tyres carry on this road) */
  function latAt(car     , mu        , k        )         {
    let f = car.lat;
    const T = car.latR;
    if (T) {
      const R = abs(k) > 1e-6 ? 1 / abs(k) : 1e6;
      if (R <= T[0][0]) f = T[0][1];
      else if (R >= T[T.length - 1][0]) f = T[T.length - 1][1];
      else for (let i = 1; i < T.length; i++) if (R <= T[i][0]) { const q = DM.ln(R / T[i - 1][0]) / DM.ln(T[i][0] / T[i - 1][0]); f = T[i - 1][1] + (T[i][1] - T[i - 1][1]) * q; break; }
    }
    return f * Math.min(1, car.latMu * mu);
  }
  const brakeAt = (car     , mu        ) => Math.min(car.brake, car.brakeMu * mu);
  /* the engine's push at speed u, whatever the road (m/s^2, the air and the rolling not taken off) */
  function pushAt(car     , u        )         {
    const T = car.push, p = car.P / (car.m * Math.max(1, u));
    if (!T) return Math.min(car.drive, p);
    if (u >= T[T.length - 1][0]) return Math.min(T[T.length - 1][1], p);
    for (let i = 1; i < T.length; i++) if (u <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (u - T[i - 1][0]) / (T[i][0] - T[i - 1][0]);
    return T[0][1];
  }
  /* what the tyres carry of a push on this road (m/s^2) */
  const tractionAt = (car     , mu        ) => car.driveMu * mu;
  /* The grip of the ground under each point of the line, as the ground module gives it to a tyre there (soilGrip's mu:
     1 on a dry made road, 0.71 wet, 0.24 packed snow, 0.12 ice; the day's weather and season decide which); 1 all round
     without a ground module. Read for a wheel carrying a quarter of the car on a tyre's patch (a made road's grip does
     not depend on either; soft ground's does, a little). */
  function groundGrip(sim     , Ln      , car     )               {
    const N = Ln.N, mu = new Float64Array(N), CH = S.chassisModel, fn = CH && CH.soilGrip, Nw = car.m * RACE.g / 4;
    for (let i = 0; i < N; i++) {
      const g = fn && sim ? fn(sim, Ln.x[i], Ln.y[i], Nw, 0.2, 0.15) : null;
      mu[i] = g && g.mu != null ? Math.max(0.02, g.mu) : 1;
    }
    return mu;
  }
  /* the road at the line today, for the log and the board: its name and grip */
  function roadOf(sim     , T       )                               {
    const CH = S.chassisModel, i = Math.round(T.sf / T.ds) % T.N;
    const g = CH && CH.soilGrip ? CH.soilGrip(sim, T.x[i], T.y[i], 5000, 0.2, 0.15) : null;
    return { name: g && g.name ? g.name : 'made road', mu: g && g.mu != null ? g.mu : 1 };
  }
  /* the grip a driver takes the road to have, who credits `see` of what it has lost against a dry made road */
  function believed(mu              , see        )               {
    const out = new Float64Array(mu.length);
    for (let i = 0; i < mu.length; i++) out[i] = 1 - (1 - mu[i]) * see;
    return out;
  }
                                                                                
  /* v(s) for a driver who dares these shares of the car's grip in a bend, its brakes and its pull (one number: all
     three), round the line, each pass done twice round so the loop meets itself. The friction ellipse: along and across
     shared as (a_x / a_x,max)^2 + (a_y / a_y,max)^2 <= 1, so the grip left for braking or driving in a bend is its whole
     share times sqrt(1 - (v^2 k / a_y,max)^2). mu: the grip at each point of the line as he takes it to be (1, a dry made
     road), which scales all three of the tyres' limits there; the engine's power is the engine's, whatever the road. */
  function speedPlan(Ln      , car     , dareIn                   , trail         , mu                      )       {
    const dare = typeof dareIn === 'number' ? [dareIn, dareIn, dareIn] : dareIn, tp = trail || 1;
    const N = Ln.N, g = RACE.g, M = (i        ) => (mu ? mu[i] : 1);
    const aY = (i        ) => dare[0] * latAt(car, M(i), Ln.k[i]) * g, aB = (i        ) => dare[1] * brakeAt(car, M(i)) * g;
    /* (Two wheels round 7.374) the share of its weight the road holds the car down with at speed u: 1 + u^2 kv / g, less
       over a crest; every grip below is scaled by it. A hollow's more is not counted on: a tyre's grip grows less than its
       load, and the springs take a compression up (counted, it sent the trail bikes into the park's hairpin, at the foot of
       the hill, faster than they could take it, and all three fell there) */
    const KV = Ln.kv, nL = (i        , u        ) => (KV ? clamp(1 + u * u * KV[i] / g, 0, 1) : 1);
    const v = new Float64Array(N), a = new Float64Array(N);
    let i0 = 0;
    for (let i = 0; i < N; i++) {
      /* the tyres carry what the bend asks less what the ground's fall gives toward its inside: v^2 |k| - gR sgn k, with
         the grip the rise and fall leaves: v^2 |k| - gR sgn k <= aY (1 + v^2 kv / g), so v^2 <= hold / (|k| - aY kv / g).
         On a crest with no bend that is the speed the wheels would leave the road at, sqrt(g / |kv|). */
      const k = abs(Ln.k[i]), hold = aY(i) + (Ln.k[i] >= 0 ? Ln.gR[i] : -Ln.gR[i]), den = k - (KV && KV[i] < 0 ? aY(i) * KV[i] / g : 0);
      v[i] = den > 1e-7 ? Math.min(car.top, sqrt(Math.max(0.25 * aY(i), hold) / den)) : car.top;
      if (v[i] < v[i0]) i0 = i;
    }
    const drag = (u        ) => 0.5 * car.rho * car.CdA * u * u / car.m;
    const left = (u        , i        ) => { const n = nL(i, u); if (!(n > 0)) return 0; const q = abs(u * u * Ln.k[i] - Ln.gR[i]) / (aY(i) * n); return q >= 1 ? 0 : sqrt(1 - q * q); };
    for (let pass = 0; pass < 2; pass++) {
      for (let m = 0; m < N; m++) {
        const j = (i0 + m) % N, jn = (j + 1) % N, u = v[j];
        /* the engine's push, or what the tyres can carry of the grip the bend leaves, whichever is less; of it, what he
           dares (the untrained do not floor it out of a bend) */
        const push = dare[2] * Math.min(pushAt(car, u), tractionAt(car, M(j)) * nL(j, u) * left(u, j));
        const acc = push - drag(u) - car.rr * g - g * Ln.grade[j];
        const un = sqrt(Math.max(0, u * u + 2 * acc * Ln.d[j]));
        if (un < v[jn]) v[jn] = un;
      }
    }
    for (let pass = 0; pass < 2; pass++) {
      for (let m = 0; m < N; m++) {
        const j = ((i0 - 1 - m) % N + N) % N, jn = (j + 1) % N, u = v[jn];
        const dec = aB(jn) * nL(jn, u) * Math.pow(left(u, jn), tp) + drag(u) + car.rr * g + g * Ln.grade[j];
        const up = sqrt(Math.max(0, u * u + 2 * Math.max(0, dec) * Ln.d[j]));
        if (up < v[j]) v[j] = up;
      }
    }
    let t = 0;
    for (let j = 0; j < N; j++) { const jn = (j + 1) % N; t += 2 * Ln.d[j] / Math.max(0.1, v[j] + v[jn]); a[j] = (v[jn] * v[jn] - v[j] * v[j]) / (2 * Ln.d[j]); }
    return { v, a, t, dare };
  }

  /* ---- the scene -------------------------------------------------------------------------------------------------- */

  /* The circuit in a battle: its road and hills, the map round it, the cars on the grid. opts: { track, laps, cars:
     [{ cls, skill (0..1 or a band's name), player }] } */
  P.circuitSetup = function (           opts     ) {
    opts = opts || {};
    const T = layout(opts.track || 'park');
    this.map = { w: T.map.w, h: T.map.h };
    this.objects = []; this.buildings = []; this.zones = [];
    this.relief = T.relief.map((f     ) => ({ x: f.x, y: f.y, r: f.r, h: f.h, circuit: true })); this._reliefIdx = null; this._reliefMax = null;
    this.roads = T.roads.map((r     ) => ({ ...r, points: r.points.map((p          ) => [p[0], p[1]]) })); this._roadIx = null;
    /* its verges and gravel traps, the ground laid over the open ground (THE GROUND), and its grass and ground to be
       painted again from them */
    this.grounds = T.ground.map((g     ) => ({ ...g, poly: g.poly ? g.poly.map((p          ) => [p[0], p[1]]) : undefined, line: g.line ? g.line.map((p          ) => [p[0], p[1]]) : undefined }));
    this._sward = null;
    this.vehicles = [];
    const CC = CIRCUITS[T.key] || {};
    this.mapStyle = (CC.stage ? 'THE STAGE · ' : 'THE CIRCUIT · ') + T.name.toUpperCase();
    if (this.rebuildSpatial) this.rebuildSpatial();
    let list = opts.cars && opts.cars.length ? opts.cars : [{ skill: 'elite' }, { skill: 'untrained' }];
    const laps = Math.max(1, Math.round(opts.laps || 3));
    const cars        = [];
    /* (The tracks 7.28) a handicap: each vehicle's race by its own plan (the handicapper's estimate), slowest on pole */
    const hcp = !!(opts.handicap && RACE.every.on);
    /* (Two wheels round 7.374) a stage is run one car at a time, `interval` s apart (the stage's own: a club rally's
       minute), the fastest on paper first, as a rally seeds its best crews to run first; each is timed from his own start,
       so the order is his time on the stage, not who crosses the line first */
    const ivl = !hcp ? Math.max(0, opts.interval != null ? +opts.interval : CC.interval || 0) : 0;
    /* each vehicle's lap on paper: its own speed plan round the line with its driver's dare, what it would do alone on the
       road as it is today (the handicapper's estimate; Lights out's qualifying) */
    const paper = (c     ) => {
      const cls = (S.vehicleClasses || {})[c.cls || 'patrolcar'] || {}, car = carOf(this, { vehicleClass: cls.key, d: cls.d, w: cls.w });
      const skill = typeof c.skill === 'number' ? clamp(c.skill, 0, 1) : LEVELS[c.skill] != null ? LEVELS[c.skill] : 0.5;
      const Ln = lineOf(this, T, car), pl = speedPlan(Ln, car, sk('dare', skill), sk('trail', skill), groundGrip(this, Ln, car));
      return { c, lap: pl.t, race: pl.t * laps, L: car.Lb };
    };
    if (hcp) {
      const est = list.map(paper);
      const slow = Math.max(...est.map((e     ) => e.race));
      est.sort((a     , b     ) => b.race - a.race);
      list = est.map((e     ) => ({ ...e.c, hcp: slow - e.race, planLap: e.lap, len: e.L }));
    } else if (ivl) {
      const est = list.map(paper).map((e     , k        ) => ({ ...e, k }));
      est.sort((a     , b     ) => a.lap - b.lap || a.k - b.k);
      list = est.map((e     , k        ) => ({ ...e.c, hcp: k * ivl, planLap: e.lap, len: e.L }));
    } else if (opts.grid === 'qualifying' || opts.grid === 'reversed') {
      /* (Lights out) a scratch grid in qualifying order, every car away on the same lights: the fastest lap on paper on
         pole, or the order reversed so the fastest start at the back and must come through the field. Ties keep the
         order given (a stable sort), so a field of one class is gridded by its drivers' dare. */
      const est = list.map(paper).map((e     , k        ) => ({ ...e, k }));
      est.sort((a     , b     ) => (opts.grid === 'reversed' ? b.lap - a.lap : a.lap - b.lap) || a.k - b.k);
      list = est.map((e     ) => ({ ...e.c, planLap: e.lap, len: e.L }));
    }
    /* the grid: behind the line, pole on the right (the first corner is a right), a slot every 8 m on alternate sides;
       (7.28) or, for vehicles of every length, a row of two every length and a gap behind the longer of the row ahead;
       (Lights out) a scratch grid of every length keeps its 8 m stagger and leaves each vehicle the gap behind the one
       on its own side ahead of it (a car's length plus a tank's was put 16 m behind it, the tank's front 2 m off its bumper) */
    const backs           = [], lens           = [];
    { let row = 8, prevL = 0;
      list.forEach((c     , i        ) => {
        const cls = (S.vehicleClasses || {})[c.cls || 'patrolcar'] || {}, L = cls.w || 5;
        if (!hcp && !ivl) {
          let b = i ? backs[i - 1] + 8 : 8;
          if (i >= 2) b = Math.max(b, backs[i - 2] + (L + lens[i - 2]) / 2 + RACE.every.gap);
          backs.push(b); lens.push(L); return;
        }
        if (i % 2 === 0) { if (i) row += Math.max(prevL, L) / 2 + RACE.every.gap + Math.max(prevL, L) / 2; prevL = L; } else prevL = Math.max(prevL, L);
        backs.push(row);
      }); }
    list.forEach((c     , i        ) => {
      const back = backs[i], side = i % 2 ? -2.5 : 2.5;
      const si = Math.round((((T.sf - back) % T.L) + T.L) % T.L / T.ds) % T.N;
      const x = T.x[si] - DM.sin(T.a[si]) * side, y = T.y[si] + DM.cos(T.a[si]) * side;
      const v = this.makeVehicle(0, c.cls || 'patrolcar', { x, y, angle: T.a[si] }, 'race-' + (i + 1));
      v.path = []; v.raceNo = i + 1;
      v.ctl = { throttle: 0, brake: 1, steer: 0, dir: 1, handbrake: false };
      v.intent = 'On the grid';
      const skill = typeof c.skill === 'number' ? clamp(c.skill, 0, 1) : LEVELS[c.skill] != null ? LEVELS[c.skill] : 0.5;
      const crew = this.vehicleDriver ? this.vehicleDriver(v) : null;
      const name = (crew && crew.name) || 'Driver ' + (i + 1);
      if (crew) crew.driving = skill;
      cars.push({
        no: i + 1, vid: v.id, cls: v.vehicleClass, name, skill, level: levelName(skill), player: !!c.player, colour: RACE.stripes[i % RACE.stripes.length],
        laps: 0, lapTimes: []            , sectorTimes: []              , cur: []            , best: null                 , last: null                 ,
        s: 0, i: si, prog: -back, alpha: side, speed: 0, pos: i + 1, gap: 0, gapAhead: 0, marks: []            ,
        hcp: c.hcp || 0, planLap: c.planLap || null,
        /* (Lights out) where he started, and how long from the lights his car took to make RACE.getaway m */
        grid: i + 1, prog0: -back, getaway: null                 ,
        lapStart: null                 , secStart: null                 , sec: 0, finished: false, finishT: null                 ,
        retired: false, mode: 'grid', topSpeed: 0, spins: 0, drv: null       ,
        short: 0, cutM: 0, cutNoted: 0, hist: new Float64Array(48 * 6), hn: 0,
      });
    });
    /* (Lights out) the five lights, one a second, and the hold after the fifth: its share of RACE.lights.hold from a hash of
       the track and the drivers' names */
    const LT = RACE.lights, held = LT.hold[0] + (LT.hold[1] - LT.hold[0]) * (hash(T.key + ':lights:' + cars.map((c) => c.name).join('|')) / 4294967296);
    const lightsOn           = [];
    for (let k = 0; k < LT.n; k++) lightsOn.push(this.time + LT.first + k * LT.every);
    this.race = {
      track: T.key, name: T.name, L: T.L, laps, state: 'grid', go: lightsOn[lightsOn.length - 1] + held, t0: this.time, cars,
      lights: { on: lightsOn, hold: held }, startNoted: false, grid: opts.grid || 'given',
      overtakes: 0, passes: []         , order: cars.map((c) => c.no), lead: {}       , finishedAt: null                 , theory: null                 , events: []         , handicap: hcp, interval: ivl,
    };
    /* each car's progress, the driver in it, his line and plans */
    for (const c of cars) { const v = this.vehicles.find((u     ) => u.id === c.vid); locate(this, this.race, c, v, true); c.drv = makeDriver(this, T, c, v); }
    /* the theoretical lap: all the car's grip, the road's as it is today */
    const car0 = this.vehicles[0] ? carOf(this, this.vehicles[0]) : null;
    if (car0) { const L0 = lineOf(this, T, car0); this.race.theory = speedPlan(L0, car0, 1, 1, groundGrip(this, L0, car0)).t; }
    this.race.road = roadOf(this, T);
    note(this, this.race, T.name + ': ' + cars.length + ' cars, ' + laps + (laps === 1 ? ' lap' : ' laps') + ' of ' + (T.L / 1000).toFixed(2) + ' km' +
      ', the road ' + this.race.road.name + (this.race.theory ? '; the theoretical lap ' + clock(this.race.theory) : ''));
    return this.race;
  };
  /* the scene from the settings (racing-ui.js launches a sandbox battle with settings.circuit) */
  const baseSetup = P.setup;
  P.setup = function (         ) {
    const r = baseSetup.apply(this, arguments);
    const st = S.settings || {};
    this.race = null;
    if (live() && st.circuit) {
      this.raceScene = true;
      if (this.mode === 'sandbox') { this.autoplay = true; this.operationLimit = Infinity; }
      this.weather = st.weather && st.weather !== 'seeded' ? st.weather : 'CLEAR';
      this.circuitSetup(typeof st.circuit === 'object' ? st.circuit : {});
    }
    return r;
  };

  /* ---- where a car is on the circuit ------------------------------------------------------------------------------- */

  /* Where the car is: its station on the centreline (the nearest sample near the last, the whole loop when it has gone
     far from it) and its offset to the right. Its race distance (prog, from the line) is not where it has got to but
     what it has driven round the circuit: in a step it is credited at most what its speed carries a car round the
     inside edge of the road. (A car alpha to the inside of a bend of curvature k gains on the centreline 1 / (1 - k
     alpha) as fast as it goes; the inside edge is the shortest way round that is still the road.) A car that leaves
     the road and comes back on further round (across the infield, through the run-off inside the hairpin) has its
     station jump ahead of what it drove: the difference is owed (cutM), never credited, so the line is his only when
     he has driven its distance, which is the time he gained given back. Driving back the way he cut pays it off. A few
     metres (`slack`) are the station's own wobble in a tight bend (a point's foot jumps a little from one centreline
     sample to the next) and are paid back from the speed's spare. */
  function locate(sim     , R     , c     , v     , first         , dt         )       {
    const T = tracks[R.track];
    if (!T || !v) return;
    const N = T.N;
    let best = c.i, bd = Infinity;
    const near = (i0        , w        ) => {
      for (let o = -w; o <= w; o++) { const i = ((i0 + o) % N + N) % N, dx = v.x - T.x[i], dy = v.y - T.y[i], d = dx * dx + dy * dy; if (d < bd) { bd = d; best = i; } }
    };
    near(c.i, 40);
    if (bd > 30 * 30 || first) { bd = Infinity; near(0, N >> 1); }
    const i = best, ca = DM.cos(T.a[i]), sa = DM.sin(T.a[i]), dx = v.x - T.x[i], dy = v.y - T.y[i];
    const along = dx * ca + dy * sa, s = ((i * T.ds + along) % T.L + T.L) % T.L;
    c.i = i; c.alpha = -dx * sa + dy * ca;
    const rel = ((s - T.sf) % T.L + T.L) % T.L;
    if (first) { c.prog = rel > T.L / 2 ? rel - T.L : rel; c.s = s; c.short = 0; c.cutM = 0; return; }
    let d = s - c.s;
    if (d > T.L / 2) d -= T.L; else if (d < -T.L / 2) d += T.L;
    c.s = s;
    /* the most this step may credit, either way: its speed round the inside edge (no body: what the datum moved) */
    const b = v._ch, sp = b ? sqrt(b.vx * b.vx + b.vy * b.vy) : Math.hypot(v.x - (c.px ?? v.x), v.y - (c.py ?? v.y)) / Math.max(1e-6, dt || 1);
    c.px = v.x; c.py = v.y;
    const aE = clamp(c.alpha, -T.W[i] / 2, T.W[i] / 2), den = Math.max(0.25, 1 - T.k[i] * aE);
    const cap = sp * (dt || 0) / den * 1.03 + 0.02;
    let got = clamp(d, -cap, cap);
    const ex = d - got;
    if (ex > 0) {
      c.short += ex;
      if (c.short > RACE.slack) { c.cutM += c.short - RACE.slack; c.short = RACE.slack; }
    } else if (ex < 0) {
      /* back faster than it drove (back across what it cut): what is owed first, then the rest from its distance */
      let e = -ex;
      const a = Math.min(c.short, e); c.short -= a; e -= a;
      const o = Math.min(c.cutM, e); c.cutM -= o; e -= o;
      got -= e;
    }
    if (c.short > 0 && got >= 0 && got < cap) { const r = Math.min(c.short, cap - got); got += r; c.short -= r; }
    c.prog += got;
  }
  /* how far ahead q is of c along the loop, in (-L/2, L/2]: where the cars are, not their race distance (a car that
     has cut is owed metres, but it is where it is) */
  function aheadOf(T       , c     , q     )         { const ds = q.s - c.s; return ((ds % T.L) + T.L * 1.5) % T.L - T.L / 2; }

  /* ---- the driver -------------------------------------------------------------------------------------------------- */

  function makeDriver(sim     , T       , c     , v     )      {
    const car = carOf(sim, v), Ln = lineOf(sim, T, car), s0 = c.skill, nm = c.name;
    const dare = [sk('dare', s0), sk('dareBrake', s0), sk('dareDrive', s0)];
    /* the road's grip under his line, and what he takes it to be before he has driven it */
    const mu = groundGrip(sim, Ln, car), see = sk('see', s0), muB = believed(mu, see);
    let lost = 0;
    for (let i = 0; i < mu.length; i++) lost = Math.max(lost, abs(1 - mu[i]));
    return {
      car, line: Ln, mu, muB, see, seePlan: see, lost, learn: sk('learn', s0), seen: {}                       , known: []         ,
      plan: speedPlan(Ln, car, dare, sk('trail', s0), muB), dare, trail: sk('trail', s0),
      wobble: sk('wobble', s0), brakeErr: sk('brakeErr', s0), brakeBias: sk('brakeBias', s0),
      lapVar: sk('lapVar', s0), look0: sk('look0', s0), look1: sk('look1', s0),
      /* (Lights out) his reaction to the lights is his own: his level's, more or less by a share of it from his name (EST:
         a fifth either way; one level's drivers had all got away in the same hundredth of a second) */
      startT: sk('start', s0) * (1 + RACE.startVar * unit(nm + ':start')), lead: sk('lead', s0), react: 0.2, ant: 0.7,
      ph: [unit(nm + ':w1') * Math.PI, unit(nm + ':w2') * Math.PI],
      aT: c.alpha, mode: 'grid', modeT: 0, stuck: 0, lastProg: c.prog, lastProgT: sim.time,
      corner: -1, err: 0, lapF: 1, unSteer: 1, kS: 0, dev: 0, pass: null       ,
      glance: 0, glanceT0: 0, glanceEvery: sk('glanceEvery', s0),
    };
  }

  /* the wobble about the line: two slow waves along the track, their phases his, moved a little each lap */
  function wobbleAt(d     , s        , lap        )         {
    return d.wobble * (0.6 * DM.sin(TAU * s / 170 + d.ph[0] + 1.3 * lap) + 0.4 * DM.sin(TAU * s / 61 + d.ph[1] + 2.1 * lap));
  }
  /* a car he knows of coming up behind him within this many metres. A car that has stopped behind him (1.5 m/s or
     less) is not coming: it is waiting for him, and waiting for it left the two cars facing each other for 40 s after a
     spin at the first corner (racing-3/start.cjs, seed 4242: the spun car waited for traffic, the car behind it for the
     road to clear) */
  function traffic(d     , T       , c     , within        )          {
    for (const q of d.known) {
      if (q.retired || q.park || q.speed <= 1.5) continue;
      const ds = aheadOf(T, c, q);
      if (ds < 0 && ds > -within) return true;
    }
    return false;
  }
  /* What he knows of the other cars: each as it was a reaction time ago (its own record in the book, sim.race), where
     he could see it then: through the screen or in the mirrors, and over the ground and whatever stands between (the
     battle's own sight line, losBlocked, from his eye to the height of theirs; a crest hides a car). A car he has
     stopped seeing (gone into the blind spot alongside, over a crest) he keeps in mind a few seconds, going on at the
     speed he saw. All of it carried forward by what he knows of how cars go, as he carries his own.
     Two ways he sees into the blind spot the screen and the mirrors leave (from 100 to 155 degrees off his nose either
     side): on the grid he has looked round him through the countdown (`grid`: every car is seen, wherever it stands), and
     each car he saw standing there he takes to get away as he does, keeping its place by him, until he sees it again; and
     while he works across the road he glances over his shoulder to the side he is moving to (d.glance, the side; a glance
     of RACE.eye.glance s every d.glanceEvery s while he goes on moving across, the first at once), as anyone changing
     lanes does. Without either, the pole car went across to its line in front of the car starting behind it on the other
     side, which it had never seen (32 degrees off straight back at 8 m), and they touched (racing-3/start.cjs). */
  const EYE = { x: 0, y: 0, z: 0 }, AT = { x: 0, y: 0, z: 0 };
  function look(sim     , R     , T       , c     , v     , d     , dt        , uP        , grid          )       {
    const E = RACE.eye, back = Math.round(d.react / Math.max(dt, 1e-3)), now = sim.time;
    const ca = DM.cos(v.angle), sa = DM.sin(v.angle), hz = (x        , y        ) => (sim.heightAt ? sim.heightAt(x, y) : 0);
    EYE.x = v.x; EYE.y = v.y; EYE.z = hz(v.x, v.y) + E.h;
    const glance = d.glance !== 0 && (now - d.glanceT0) % d.glanceEvery < E.glance;
    d.known.length = 0;
    for (const q of R.cars) {
      if (q === c || !q.hn) continue;
      const o = ((q.hn - 1 - Math.min(back, 47, q.hn - 1)) % 48 + 48) % 48 * 6, h = q.hist;
      const dx = h[o + 3] - v.x, dy = h[o + 4] - v.y;
      if (dx * dx + dy * dy < 300 * 300) {
        const lat = -dx * sa + dy * ca, rel = abs(DM.atan2(lat, dx * ca + dy * sa));
        let seen = grid || rel < E.front || rel > Math.PI - E.mirror || (glance && (lat > 0 ? 1 : -1) === d.glance);
        if (seen && !grid && sim.losBlocked) {
          AT.x = h[o + 3]; AT.y = h[o + 4]; AT.z = hz(AT.x, AT.y) + E.h;
          if (sim.losBlocked(EYE, AT, v, sim.vehicles.find((u     ) => u.id === q.vid) || null)) seen = false;
        }
        if (seen) {
          /* and which way it is moving across the road: its place across now against a quarter of a second before */
          const o2 = ((q.hn - 1 - Math.min(back + 15, 47, q.hn - 1)) % 48 + 48) % 48 * 6, ta = h[o + 5] - h[o2 + 5];
          d.seen[q.no] = { s: h[o], alpha: h[o + 1], speed: h[o + 2], t: h[o + 5], dal: ta > 0.05 ? (h[o + 1] - h[o2 + 1]) / ta : 0,
            by: grid ? ((h[o] - c.s) % T.L + T.L * 1.5) % T.L - T.L / 2 : null };
        }
      }
      const m = d.seen[q.no];
      if (!m) continue;
      const age = now - m.t;
      if (age > E.keep + d.react) { delete d.seen[q.no]; continue; }
      /* (a car last seen on the grid keeps its place by him, at his speed) */
      const s = m.by != null ? c.s + m.by : m.s + m.speed * age * d.ant;
      /* across the road where he has it now, and where it is going: on across at the rate he saw for his reaction and
         half a second more, no further than the road's edge (a car moving across stops at the edge of the road) */
      const w = halfAt(T, s), an = clamp(m.alpha + m.dal * age * d.ant, -w - 2, w + 2);
      d.known.push({ no: q.no, s: (s % T.L + T.L) % T.L, alpha: an, aGo: clamp(an + m.dal * (d.react + 0.5), Math.min(an, -w), Math.max(an, w)),
        speed: m.by != null ? uP : m.speed, retired: q.retired, park: !!(q.drv && q.drv.mode === 'park') });
    }
  }


  /* One driver, one step. What he makes of his own car and what his feet and hands do about what he wants of it are the
     battle's driver's, as for anybody at a wheel (driver.ts): he acts on the car as it was a reaction time ago, carried
     forward by what he knows of it, and feels the yaw and the slide a tenth of a second late; he gets a speed and a bend
     out of the pedals and the wheel (the speed's error and the acceleration planned into a throttle or a brake, no more
     brake than he dares on the grip under the wheels less what the bend uses of it, his foot easing when the driven
     wheels spin; the bend through the car's own geometry, the yaw he feels against it, no more lock than the grip can
     use at his speed, the slide caught). What is his as a racing driver is here: the line and his wobble about it, his
     plan and where he brakes for each corner, the cars he knows of and the room he leaves them, a spin, the rejoin, the
     flag. */
  function drive(sim     , R     , c     , v     , dt        )       {
    const d = c.drv, T = tracks[R.track], Ln = d.line, N = Ln.N, car = d.car;
    const ds = sim.driverSees(v, dt);
    if (!ds) return;
    const go = (want     ) => sim.driverPedals(v, want, dt);
    /* how old what he sees is, and how much of that age he carries forward, are the battle driver's (his skill, his
       wounds, his fright): the other cars are seen as late as his own */
    d.react = ds.react; d.ant = ds.ant;
    const g = RACE.g;
    if (c.retired) { go({ speed: 0, park: true }); c.mode = 'retired'; return; }
    /* on the grid, his foot on the brake, until the lights go out and his foot goes down */
    /* (7.28: a car held by its handicap is not stuck while it waits for its start) */
    if (R.state === 'grid' || sim.time < R.go + d.startT + (c.hcp || 0)) { look(sim, R, T, c, v, d, dt, 0, true); go({ speed: 0, stop: true }); c.mode = d.mode = 'grid'; d.lastProg = c.prog; d.lastProgT = sim.time; return; }
    /* off the grid he starts from where his car stands across the road, and works over to his line (from pole on the
       right to a line on the left is six metres, and aimed at at once that is a wheel thrown over at walking pace) */
    if (d.mode === 'grid') { d.mode = 'race'; d.modeT = sim.time; d.dev = c.alpha - d.line.alpha[c.i]; }
    look(sim, R, T, c, v, d, dt, Math.max(0, ds.uP));
    const aP = ds.aP, uP = Math.max(0, ds.uP), xP = ds.xP, yP = ds.yP, beta = ds.betaF, moving = Math.hypot(ds.u, ds.w);
    /* his place on the line: the nearest of its points, about the car's own station */
    let j = c.i, bd = Infinity;
    for (let k = -25; k <= 25; k++) { const i = ((c.i + k) % N + N) % N, dx = xP - Ln.x[i], dy = yP - Ln.y[i], q = dx * dx + dy * dy; if (q < bd) { bd = q; j = i; } }
    const ca = DM.cos(aP), sa = DM.sin(aP);
    const hdgErr = wrap(T.a[j] - aP);
    const lap = Math.max(0, c.laps);
    d.lapF = 1 + d.lapVar * unit(c.name + ':lap:' + lap);
    const wH = T.W[c.i] / 2, lim = wH - car.B / 2 - 0.15;
    const onRoad = sim.onRoad ? sim.onRoad(v.x, v.y) : abs(c.alpha) < wH;
    /* the road's grip: what he takes it to be closes on what it is as he drives on it at speed (through the seat and the
       wheel); his plan is worked again each time his guess has moved by 2 per cent of what the road has lost */
    if (d.lost > 0.01 && d.see < 1 && uP > 8 && d.mode === 'race') {
      d.see += (1 - d.see) * Math.min(1, dt / d.learn);
      if (d.see - d.seePlan > 0.02 || (d.see > 0.995 && d.seePlan < 0.995)) {
        d.seePlan = d.see; d.muB = believed(d.mu, d.see); d.plan = speedPlan(Ln, car, d.dare, d.trail, d.muB);
      }
    }
    const muJ = d.muB[j], brkJ = brakeAt(car, muJ);
    /* ---- the state he is in ---- */
    if ((d.mode === 'race' || d.mode === 'rejoin') && uP > 4 && (abs(hdgErr) > 75 * DEG || abs(beta) > 40 * DEG)) {
      d.mode = 'spin'; d.modeT = sim.time; c.spins++; note(sim, R, c.name + ' spins at ' + cornerAt(T, c.s) + ' on lap ' + (lap + 1));
    }
    if (d.mode === 'spin') {
      /* both feet in, all the brake he has */
      go({ speed: 0, urgent: true });
      if (moving < 1.2) { d.mode = 'turn'; d.modeT = sim.time; }
      /* a slide that goes on and on (off the road in deep snow) is no progress either: out after the same while */
      c.mode = d.mode; stuckCheck(sim, R, c, d); return;
    }
    if (d.mode === 'turn') {
      /* round to face the way the race goes: forward on full lock at a walk, on the grass if need be; not across a car */
      if (abs(hdgErr) < 35 * DEG) { d.mode = 'rejoin'; d.modeT = sim.time; d.aT = clamp(c.alpha, -lim - 6, lim + 6); }
      else {
        if (abs(c.alpha) < wH + 2 && traffic(d, T, c, 160)) go({ speed: 0, stop: true });
        else go({ speed: 2.5, kappa: hdgErr > 0 ? 1 : -1 });
        c.mode = d.mode; stuckCheck(sim, R, c, d); return;
      }
    }
    if (d.mode === 'unstick') {
      /* backed off whatever holds it, the wheel the other way */
      go({ speed: -2, kappa: d.unSteer });
      if (sim.time - d.modeT > 3) { d.mode = 'turn'; d.modeT = sim.time; }
      c.mode = d.mode; return;
    }
    /* ---- where he steers for: the line and his wobble about it, unless something sets a place across the road ---- */
    let aLine = Ln.alpha[j] + wobbleAt(d, c.s, lap), absA = false;
    if (d.mode === 'rejoin') {
      /* back to the line a metre a second, and not across a car coming */
      const toward = Ln.alpha[j] - d.aT, stepA = 1.2 * dt;
      if (!traffic(d, T, c, 90)) d.aT += clamp(toward, -stepA, stepA);
      aLine = d.aT; absA = true;
      if (abs(d.aT - Ln.alpha[j]) < 0.8 && abs(hdgErr) < 10 * DEG && uP > 10) { d.mode = 'race'; d.modeT = sim.time; }
    }
    /* after the flag, a slow lap, then off the road on the side he is on, and stopped */
    if (c.finished && (c.prog - R.laps * T.L > 450 || d.mode === 'park')) { d.mode = 'park'; aLine = (c.alpha >= 0 ? 1 : -1) * (wH + 5); absA = true; }
    /* racecraft, with the cars he knows of: a slower car ahead, the room each side of him; a car alongside left its room */
    let vCap = Infinity, aCap = Infinity, passA                = null, aHi = Infinity, aLo = -Infinity;
    const len = car.Lb + 0.5;
    for (const q of d.known) {
      if (q.retired || (q.park && abs(q.alpha) > halfAt(T, q.s))) continue;
      /* (qa: where it is going across the road, qlo and qhi the span of it and where it is now: a car alongside is left
         its room from both, and a car ahead moving across into his path is in his lane. Not for the side he passes on:
         a car's wobble about its line moves it across at up to 2.5 m/s, and read ahead it shut both sides in turn, so
         the elite sat behind the untrained a whole lap in half the races) */
      const dq = aheadOf(T, c, q), da = q.alpha - c.alpha, qa = q.aGo, qlo = Math.min(q.alpha, qa), qhi = Math.max(q.alpha, qa);
      /* alongside: the two bodies overlap along the road by a metre or more (a car a length ahead that moves across is
         not alongside, and keeping clear of it put the car behind it on the snow beside the road: racing/fix/dbg.cjs),
         now or within his reaction and half a second more at the speeds he has them at: a car closing on his rear
         quarter is alongside before he could move back across (the pole car swept across in front of one 4.4 m back
         and closing at 1.3 m/s: racing-3/start.cjs) */
      const dqF = dq + (q.speed - uP) * (d.react + 0.5);
      if ((abs(dq) < car.Lb - 1 || abs(dqF) < car.Lb - 1 || dq * dqF < 0) && (abs(da) < car.B + 1.4 || abs(qa - c.alpha) < car.B + 1.4) && d.mode !== 'park') {
        const keep = car.B + 0.7;
        if (da > 0) aHi = Math.min(aHi, qlo - keep); else aLo = Math.max(aLo, qhi + keep);
      }
      if (dq > 0 && dq < 80) {
        const qv = q.speed, closing = uP - qv;
        const myPace = d.plan.v[(j + Math.round(20 / T.ds)) % N] * sqrt(d.lapF);
        if (dq < 40 && (closing > 0.5 || myPace > qv + 2) && !c.finished && d.mode === 'race') {
          /* the side with room, the inside of what comes next if both have it; once chosen, kept for this pass (a
             driver who goes for one side and then the other is in nobody's mirror and nowhere) */
          const roomL = q.alpha + lim, roomR = lim - q.alpha, need = car.B + 0.9;
          const kAhead = Ln.k[(j + Math.round(60 / T.ds)) % N];
          let side = d.pass && d.pass.no === q.no ? d.pass.side : 0;
          /* not round the outside of a bend tighter than 150 m, his own or the next, unless he is already alongside: the
             outside is the longer way at the same grip, and the car on the inside takes its line out to the edge at the
             exit (going for it, the elite was carried off the outside of the bottom bend, the hairpin, the left-hander
             and the last corner in one lap: racing-3/start.cjs seed 4) */
          const bend = abs(Ln.k[j]) > abs(kAhead) ? Ln.k[j] : kAhead;
          const outside = (sd        ) => abs(bend) > 1 / 150 && sd * bend < 0 && dq > car.Lb - 1;
          /* ...until the other shuts it: no room left on that side (less half a metre), he lifts and drops in behind */
          if (side && ((side < 0 ? roomL : roomR) < need - 0.5 || outside(side))) { side = 0; d.pass = { no: q.no, side: 0, shut: sim.time }; }
          else if (!side && d.pass && d.pass.no === q.no && sim.time - d.pass.shut < 2) side = 0;
          else if (!side) {
            if (roomL >= need && roomR >= need) side = kAhead > 0 ? 1 : kAhead < 0 ? -1 : roomR > roomL ? 1 : -1;
            else if (roomR >= need) side = 1; else if (roomL >= need) side = -1;
            if (side && outside(side)) side = 0;
            if (side) d.pass = { no: q.no, side };
          }
          if (side) passA = clamp(q.alpha + side * need, -lim, lim);
        }
        const mine = passA != null ? passA : c.alpha, inLane = abs(q.alpha - mine) < car.B + 0.5 || abs(da) < car.B + 0.5 || abs(qa - c.alpha) < car.B + 0.5;
        /* in his wheel tracks, no closer than 2 m and a third of a second: inside it, slower than him by enough to open
           the gap again in two seconds (held at his speed less 0.3 m/s, a car that had come up beside his rear quarter
           stayed there while the other crossed in front of it, and their corners touched: racing-3/start.cjs) */
        const follow = 2 + 0.3 * uP;
        if (inLane && dq - len < follow) vCap = Math.min(vCap, Math.max(0, qv - 0.3 - 0.5 * (follow - (dq - len))));
        if (inLane && closing > 0) {
          /* inside the distance it takes to come down to his speed (as he goes on at it: the closing speed's own
             braking distance), what closes while he reacts, and 3 m: brake to his speed, short of him */
          const gap = dq - len, brakeA = 0.8 * brkJ * g;
          const need = closing * closing / (2 * brakeA) + closing * d.react + 3;
          if (gap < need) {
            /* the deceleration that brings him to the other's speed 2 m short, and that speed his aim */
            aCap = Math.min(aCap, -closing * closing / (2 * Math.max(0.5, gap - 2)));
            vCap = Math.min(vCap, qv);
            if (gap < 4) vCap = Math.min(vCap, Math.max(0, qv - 0.5));
          }
        }
      }
    }
    if (passA != null && !absA) aLine = passA;
    /* the room a car alongside is left stands over where he would pass (the pass is a wish, the room is owed); between
       two, the middle */
    if (aLo > aHi) aLine = 0.5 * (aLo + aHi); else aLine = clamp(aLine, aLo, aHi);
    /* a pass done (he is by), or given up (dropped back): the side is free again */
    if (d.pass) { const q = d.known.find((x     ) => x.no === d.pass.no), dq = q ? aheadOf(T, c, q) : -99; if (dq < -len || dq > 60) d.pass = null; }
    const wide = d.mode === 'park' || d.mode === 'rejoin' ? 6 + wH - lim : 0;
    aLine = clamp(aLine, -lim - wide, lim + wide);
    d.aim = aLine;   // (where across the road he means to be, for the page and the probes)
    /* where he is across the road against his line, moved at most 3 m/s (a lane change at speed takes a second or two;
       a target that jumps across the road is a wheel thrown over), slower at a slow speed (a quarter of it, the car
       crabbing at 14 degrees) and on a slippery road (as the root of its grip: the sideways pull a lane change needs
       goes as the square of its rate) */
    const devWant = absA ? 0 : aLine - Ln.alpha[j], devRate = Math.min(3, 0.5 + 0.25 * uP) * sqrt(Math.min(1, muJ));
    let devStep = clamp(devWant - d.dev, -devRate * dt, devRate * dt);
    /* (Two wheels round 7.374) A rider's way across the road is leaned into and out of: his place across gathers its speed
       and sheds it no faster than RACE.across (of g), and sheds it in time to stop where he means to be (across); and only
       as far as his speed lets him lean (at a crawl his feet are near the ground and the bars steer it as a car's, his
       lean coming in from the crawl's top down to its foot, bikes.ts BK.slow). Moved at the car's rate, all of it at once
       and stopped dead, a trail bike working over from the grid crossed its line at 3.5 m/s, his lean came 0.6 s late to
       stop it, and he was 3 m past the road's left edge on the grass, leaned, at 50 km/h. */
    const SL = car.bike && S.bikeModel ? S.bikeModel.slow : null;
    const aM0 = RACE.across * g * sqrt(Math.min(1, muJ)) * (SL ? clamp((uP - SL.lo) / (SL.hi - SL.lo), 0, 1) : 1);
    /* ...and only with the grip the bend leaves him: a crossing is a bend of its own, and at a bend's limit there is none
       to spare (the ellipse of what he dares across, the bend's share u^2 k of it taken; at a bend's apex on his plan,
       none). Given the whole of it there, room made for a car alongside at the hairpin's apex put 7 degrees to and fro
       into the lean he wanted, his lean ran 5 past it at 28 km/h and the bike fell in under him. */
    const room = (i        , u        ) => { const q = u * u * abs(Ln.k[i]) / Math.max(0.1, d.dare[0] * latAt(car, d.muB[i], Ln.k[i]) * g); return q >= 1 ? 0 : sqrt(1 - q * q); };
    const aM = car.bike ? aM0 * room(j, uP) : aM0;
    if (car.bike) { const r = across(d.dev, d.devV || 0, devWant, devRate, aM, dt); devStep = r.p - d.dev; d.devV = r.v; }
    d.dev += devStep;
    /* and never further across than RACE.near from where the car is: a car that has run wide of its line (in too fast,
       the front tyres given up) is not hauled back across the road to it within a car's length (the bend that asks for
       is past anything the tyres hold, and the speed it then allows is a crawl: the elite into the first corner 3 m wide
       was slowed to 54 km/h on a line that takes 86); he takes the line again from where he is, at the rate he would
       change lanes. (Two wheels round 7.374) Not a rider's: his place across is a way he means to ride, gathered and shed
       as he leans (above), and his lane spring pulls him to it no harder than a few degrees of lean however far off it he
       is (driver.ts bikeLane: 5 m off, half a metre a second squared). Held near him, his place lost the way it meant to
       go each time the hold caught it, and gathered it again at once, and he leaned for a slide across that never came;
       held only while it ran ahead of him, it was dragged after him all the same whenever he strayed the other way, 3 m
       inside the bottom bend and onto the kerb, his spring's pull held to what 2 m asks. */
    if (!absA && !car.bike) {
      const here = c.alpha - Ln.alpha[j];
      d.dev = clamp(d.dev, here - RACE.near, here + RACE.near);
    }
    /* the bend he wants: pure pursuit from the rear axle to a point along the line, a look-ahead that grows with his speed */
    const Ld = d.look0 + d.look1 * uP;
    const jl = (j + Math.max(1, Math.round(Ld / T.ds))) % N;
    const at = clamp(absA ? aLine : Ln.alpha[jl] + d.dev, -lim - wide, lim + wide);
    /* working across the road (where he aims against where he is, by more than his wobble): he glances over that
       shoulder, at once and then every so often while he goes on across (look) */
    { const side = abs(at - c.alpha) > 0.6 ? (at > c.alpha ? 1 : -1) : 0; if (side !== d.glance) { d.glance = side; d.glanceT0 = sim.time; } }
    const tx =T.x[jl] - DM.sin(T.a[jl]) * at, ty = T.y[jl] + DM.cos(T.a[jl]) * at;
    const rx = xP + ca * car.xr, ry = yP + sa * car.xr;
    const lx = (tx - rx) * ca + (ty - ry) * sa, ly = -(tx - rx) * sa + (ty - ry) * ca, l2 = Math.max(1, lx * lx + ly * ly);
    let kappa = 2 * ly / l2;
    /* (Two wheels round 7.374) A rider does not steer for a point: he leans, and his lean comes some half a second after
       he asks for it (bikes.ts). He rides the way he means to go as he rides a lane on the road (driver.ts rideLine, the
       lane law): its bends read ahead, so his lean is there as each comes, and back onto it as a damped spring no quicker
       than his lean can follow. That way is the line, and his place across it as it will go on moving (across, run on
       point by point at his speed): working over the road to his line, out to pass, back. So his crossing's own bends,
       into it and out of it, are read ahead as a corner's are. Ridden as a stray from the line that he followed as it
       moved, its every start and stop reached his lean half a second late; from the grid's far side he was still
       crossing as the first corner came, a metre a second the wrong way, and went down leaned past 50 degrees. kRead:
       how far ahead his bend is read (the lane law's window and its chords). Under 3 m/s he steers as before. */
    let kRead = jl;
    if (car.bike && sim.driverRideLine) {
      const BL = S.driverModel && S.driverModel.bikeLane, far = BL ? uP * BL.ff[1] + BL.least + 4 * BL.chord : uP * 1.2 + 44;
      const nL = Math.min(RL.x.length, Math.ceil(far / T.ds) + 6), hk = T.ds / Math.max(3, uP);
      let p = d.dev, pv = d.devV || 0;
      for (let k = 0; k < nL; k++) {
        const i = ((j - 2 + k) % N + N) % N;
        if (k > 2 && !absA) { const r = across(p, pv, devWant, devRate, aM0 * room(i, Math.min(uP, d.plan.v[i])), hk); p = r.p; pv = r.v; }
        const al = clamp(absA ? aLine : Ln.alpha[i] + p, -lim - wide, lim + wide);
        RL.x[k] = T.x[i] - DM.sin(T.a[i]) * al; RL.y[k] = T.y[i] + DM.cos(T.a[i]) * al;
      }
      const kr = sim.driverRideLine(v, RL.x, RL.y, nL, 0, nL, 0, dt);
      if (kr != null) { kappa = kr; kRead = (j + Math.max(1, Math.round((BL ? uP * BL.ff[1] + BL.chord : uP * 1.2) / T.ds))) % N; }
    }
    /* ---- the speed he wants: his plan a little ahead (further where he brakes early), what is ahead of him ---- */
    const lead = uP * d.lead + cornerErr(d, c, T, j, lap);
    const jv = (j + Math.max(0, Math.round(lead / T.ds))) % N;
    let vt = d.plan.v[jv] * sqrt(d.lapF);
    /* wheels on the grass: no faster than he is (or a walking pace back to the road) */
    if (!onRoad) vt = Math.min(vt, Math.max(uP, 8));
    if (d.mode === 'rejoin') vt = Math.min(vt, 14 + 1.5 * (sim.time - d.modeT));
    if (c.finished) vt = Math.min(vt, d.mode === 'park' ? (abs(c.alpha) > wH + 3 ? 0 : 6) : 22);
    vt = Math.min(vt, vCap);
    /* off his line (a car alongside, a moment wide), the bend he is asking the car for may be tighter than the plan's:
       no faster than the grip he dares gives on it (the bend he asks for over the last 0.4 s, not each twitch of it) */
    d.kS += (kappa - d.kS) * Math.min(1, dt / 0.4);
    let kLine = 0;
    for (let i = j; i !== kRead; i = (i + 1) % N) if (abs(Ln.k[i]) > kLine) kLine = abs(Ln.k[i]);
    if (abs(d.kS) > 1.15 * kLine + 2e-3) vt = Math.min(vt, sqrt(Math.max(0.5, d.dare[0] * latAt(car, muJ, d.kS) * g + (d.kS > 0 ? Ln.gR[j] : -Ln.gR[j])) / abs(d.kS)));
    /* the acceleration his plan has where he reads its speed (his foot and the car answer late, and reading both a
       little ahead is what keeps him on it), less where a car ahead must be braked for */
    const acc = Math.min(d.plan.a[jv], aCap);
    c.mode = d.mode;
    if (d.mode === 'park' && uP < 0.5 && vt === 0) go({ speed: 0, park: true });
    /* brakeA: the most he means to ask of the brakes before the bend's share (m/s^2): with anti-lock brakes a racing
       driver presses on past the grip a pedal's share would give (in a bend the inside wheels are held by the anti-lock
       and the outside ones carry more; the measured best pedal asks 1.17 of the car's braking), where the battle's
       driver stops at (his dareBrake + 0.25) of the grip. Read by driver.ts once it takes it (asked of it: see
       design-work/chassis/reports/racing-2.md); until then the battle's own cap stands. dareBrake: the share of his
       front's grip a rider means to brake with, his plan's own (driver.ts). */
    else go({ speed: vt, kappa, acc, brakeA: 1.17 * d.dare[1] * brkJ * g, dareBrake: d.dare[1] });
    stuckCheck(sim, R, c, d);
  }
  /* (Two wheels round 7.374) One step h (s) of a rider's place across the road, p m off his line and moving v m/s, toward
     where he means to be (want): its way gathered and shed at no more than aM (m/s^2), no faster than rate, and shed in
     time to stop there. The same step moves his place as he rides and lays out where it will be ahead of him. */
  const AC = { p: 0, v: 0 };
  function across(p        , v        , want        , rate        , aM        , h        )            {
    const left = want - p, vW = (left >= 0 ? 1 : -1) * Math.min(rate, sqrt(2 * aM * abs(left)));
    v += clamp(vW - v, -aM * h, aM * h);
    if (abs(v * h) > abs(left) && v * left > 0) { AC.p = want; AC.v = 0; } else { AC.p = p + v * h; AC.v = v; }
    return AC;
  }
  /* the way a rider means to go, laid out ahead of him (points) */
  const RL = { x: new Float64Array(512), y: new Float64Array(512) };
  /* (Two wheels round 7.374) half the road's width at a station (m along the centreline) */
  const halfAt = (T       , s        ) => T.W[((Math.round(s / T.ds) % T.N) + T.N) % T.N] / 2;
  /* where he brakes for the corner he is coming to: his error for it, this lap */
  function cornerErr(d     , c     , T       , j        , lap        )         {
    const s = j * T.ds;
    let ci = -1;
    for (let k = 0; k < T.corners.length; k++) { const q = T.corners[k]; if (s >= q.s0 - 150 && s < q.s1) { ci = k; break; } }
    if (ci !== d.corner) { d.corner = ci; d.err = ci < 0 ? 0 : d.brakeErr * (unit(c.name + ':brake:' + lap + ':' + ci) + d.brakeBias); }
    return d.err;
  }
  function cornerAt(T       , s        )         {
    for (const q of T.corners) if (s >= q.s0 && s < q.s1) return q.name;
    for (const q of T.straights) if (s >= q.s0 && s < q.s1) return q.name;
    return 'the circuit';
  }
  /* no progress for a while: backed off; much longer: out of the race */
  function stuckCheck(sim     , R     , c     , d     )       {
    if (c.finished || R.state !== 'racing') { d.lastProg = c.prog; d.lastProgT = sim.time; return; }
    if (c.prog > d.lastProg + 3) { d.lastProg = c.prog; d.lastProgT = sim.time; d.stuck = 0; return; }
    const idle = sim.time - d.lastProgT;
    if (idle > 15 && d.mode !== 'unstick' && d.stuck < 4 && sim.time - d.modeT > 5) {
      const v = sim.vehicles.find((u     ) => u.id === c.vid);
      d.unSteer = v && v.ctl && v.ctl.steer > 0 ? -1 : 1;
      d.mode = 'unstick'; d.modeT = sim.time; d.stuck++;
    }
    if (idle > 90) { c.retired = true; c.mode = 'retired'; note(sim, R, c.name + ' is out of the race at ' + cornerAt(tracks[R.track], c.s)); }
  }

  /* ---- the race's book ---------------------------------------------------------------------------------------------- */

  function clock(t               )         {
    if (t == null || !isFinite(t)) return '-';
    const m = Math.floor(t / 60), s = t - 60 * m;
    return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2);
  }
  const nameOfCls = (k        )         => (((S.vehicleClasses || {})[k] || {}).name || k);
  function note(sim     , R     , text        )       {
    R.events.unshift({ t: sim.time, text });
    if (R.events.length > 40) R.events.length = 40;
    if (sim.log) sim.log('RACE', text);
  }
  /* the time a car passed race distance p, from its marks */
  function timeAt(c     , p        )                {
    const k = Math.floor(p / RACE.mark), f = p / RACE.mark - k;
    const a = c.marks[k], b = c.marks[k + 1];
    if (a == null) return null;
    return b == null ? a : a + (b - a) * f;
  }

  function book(sim     , R     , dt        )       {
    const T = tracks[R.track];
    if (!T) return;
    if (R.state === 'grid' && sim.time >= R.go) { R.state = 'racing'; for (const c of R.cars) { c.lapStart = R.go + (c.hcp || 0); c.secStart = R.go + (c.hcp || 0); c.marks = []; } note(sim, R, R.interval ? 'The first car is away; the rest follow ' + R.interval + ' s apart' : R.handicap ? 'Lights out: the ' + (R.cars[0] ? nameOfCls(R.cars[0].cls) : 'first') + ' goes, the rest by the handicap' : 'Lights out' + (R.lights ? ', ' + R.lights.hold.toFixed(1) + ' s after the fifth' : '')); }
    const bounds = [((T.sectors[0] - T.sf) % T.L + T.L) % T.L, ((T.sectors[1] - T.sf) % T.L + T.L) % T.L, T.L];
    for (const c of R.cars) {
      const v = sim.vehicles.find((u     ) => u.id === c.vid);
      if (!v) { c.retired = true; continue; }
      const p0 = c.prog, owed = c.cutM;
      locate(sim, R, c, v, false, dt);
      const b = v._ch, sp = b ? sqrt(b.vx * b.vx + b.vy * b.vy) : 0;
      c.speed = sp; if (sp > c.topSpeed) c.topSpeed = sp;
      /* the car as it is now, kept a little while: what the other drivers see of it, a reaction time late */
      { const o = (c.hn % 48) * 6, h = c.hist; h[o] = c.s; h[o + 1] = c.alpha; h[o + 2] = sp; h[o + 3] = v.x; h[o + 4] = v.y; h[o + 5] = sim.time; c.hn++; }
      /* a cut: said once it is owed and has stopped growing (a second), with the car back on the road */
      if (c.cutM < c.cutNoted) c.cutNoted = c.cutM;
      if (c.cutM > owed + 1e-9) c.cutT = sim.time;
      if (c.cutM > c.cutNoted + RACE.cutNote && sim.time - (c.cutT || 0) > 1 && (!sim.onRoad || sim.onRoad(v.x, v.y))) {
        c.cutNoted = c.cutM;
        note(sim, R, c.name + ' has cut the circuit to ' + cornerAt(T, c.s) + ': ' + Math.round(c.cutM) + ' m of it not counted until he has driven it');
      }
      /* what the vehicle's card says it is doing */
      const what = c.retired ? 'Out of the race' : c.finished ? 'Finished, P' + c.pos : R.state === 'grid' ? 'On the grid' : c.mode === 'player' ? 'Driven by the player' :
        c.mode === 'spin' || c.mode === 'turn' || c.mode === 'unstick' ? 'Spun off: getting going again' : c.mode === 'rejoin' ? 'Rejoining the race' : 'Racing: lap ' + Math.min(R.laps, c.laps + 1) + ', P' + c.pos;
      if (v.intent !== what) v.intent = what;
      if (R.state !== 'racing' && R.state !== 'finished') continue;
      const p1 = c.prog, t1 = sim.time, t0 = t1 - dt;
      const at = (p        ) => t0 + (p - p0) / Math.max(1e-9, p1 - p0) * dt;
      /* the marks the gaps are read from, the first time past each */
      if (p1 > p0 && p1 >= 0) {
        for (let k = Math.max(0, Math.ceil(p0 / RACE.mark)); k * RACE.mark <= p1; k++) if (c.marks[k] == null) c.marks[k] = Math.max(R.go, at(k * RACE.mark));
      }
      /* (Lights out) his getaway: from the lights (his own start, on a handicap) to RACE.getaway m from his slot */
      if (c.getaway == null && c.prog0 != null && p1 >= c.prog0 + RACE.getaway) c.getaway = Math.max(0, at(c.prog0 + RACE.getaway) - R.go - (c.hcp || 0));
      if (c.finished || c.retired) continue;
      /* sectors and laps, each the moment the car's distance passed it */
      while (c.sec < 3 && p1 >= c.laps * T.L + bounds[c.sec]) {
        /* (7.28.1) never before the car's own start: a lap timed from a handicap start not yet come was negative */
        const tc = Math.max(R.go + (c.hcp || 0), at(c.laps * T.L + bounds[c.sec]));
        c.cur[c.sec] = tc - (c.secStart          ); c.secStart = tc; c.sec++;
        if (c.sec < 3) continue;
        const lt = tc - (c.lapStart          );
        c.lapTimes.push(lt); c.sectorTimes.push(c.cur.slice(0, 3)); c.cur = []; c.sec = 0; c.lapStart = tc; c.laps++;
        c.last = lt; const pb = c.best == null || lt < c.best; if (pb) c.best = lt;
        const fastest = R.cars.every((q     ) => q === c || q.best == null || (c.best          ) <= q.best);
        if (c.laps >= R.laps) { c.finished = true; c.finishT = tc - R.go; }
        rank(sim, R);
        const first = c.finished && R.cars.filter((q     ) => q.finished).length === 1;
        note(sim, R, c.name + ' (' + c.level + '): lap ' + c.laps + ' ' + clock(lt) + (pb && c.laps > 1 ? (fastest ? ', the fastest lap' : ', his best') : '') + ', P' + c.pos +
          (c.pos > 1 ? ', ' + c.gap.toFixed(1) + ' s behind' : '') + (c.finished ? (first ? '. He wins in ' + clock(c.finishT) : '. Finished, ' + clock(c.finishT)) : ''));
        break;
      }
    }
    rank(sim, R);
    /* (Lights out) the start, once the leader is through the first sector of the first lap: the best getaway, and who
       had made the most places and who had lost the most from his slot on the grid by then (a scratch start only; when
       every car was through it, a tank's field was told of its start two and a half minutes on) */
    if (!R.startNoted && !R.handicap && !R.interval && R.state === 'racing' && R.cars.length > 2) {
      const run = R.cars.filter((c     ) => !c.retired);
      if (run.length && run.some((c     ) => c.laps > 0 || c.sec >= 1)) {
        R.startNoted = true;
        const quick = run.filter((c     ) => c.getaway != null).sort((a     , b     ) => a.getaway - b.getaway)[0];
        const moved = run.map((c     ) => ({ c, d: c.grid - c.pos })).sort((a     , b     ) => b.d - a.d || a.c.no - b.c.no);
        const up = moved[0], down = moved[moved.length - 1];
        R.start = { best: quick ? { no: quick.no, t: quick.getaway } : null, up: up && up.d > 0 ? { no: up.c.no, from: up.c.grid, to: up.c.pos } : null, down: down && down.d < 0 ? { no: down.c.no, from: down.c.grid, to: down.c.pos } : null };
        note(sim, R, 'The start: ' + (quick ? 'the best getaway ' + quick.name + "'s, " + quick.getaway.toFixed(2) + ' s to ' + RACE.getaway + ' m' : 'nobody away') +
          (up && up.d > 0 ? '; ' + up.c.name + ' up from P' + up.c.grid + ' to P' + up.c.pos : '') + (down && down.d < 0 ? '; ' + down.c.name + ' down from P' + down.c.grid + ' to P' + down.c.pos : ''));
      }
    }
    /* overtakes: the order between two cars changed by a car's length, both past the line */
    const live = R.cars.filter((c     ) => !c.retired);
    for (let a = 0; a < live.length; a++) for (let b2 = a + 1; b2 < live.length; b2++) {
      const A = live[a], B = live[b2], key = A.no + ':' + B.no;
      const lead = R.lead[key] || (R.lead[key] = A.prog >= B.prog ? A.no : B.no);
      const ahead = A.prog > B.prog + 5 ? A.no : B.prog > A.prog + 5 ? B.no : lead;
      if (ahead === lead) continue;
      R.lead[key] = ahead;
      if (R.state === 'racing' && Math.min(A.prog, B.prog) > 0 && !A.finished && !B.finished) {
        const w = ahead === A.no ? A : B, l = ahead === A.no ? B : A;
        const off = l.mode === 'spin' || l.mode === 'turn' || l.mode === 'rejoin' || l.mode === 'unstick';
        R.overtakes++; R.passes.push({ t: sim.time, by: w.no, on: l.no, lap: w.laps + 1, where: cornerAt(T, w.s), off });
        note(sim, R, w.name + ' passes ' + l.name + ' at ' + cornerAt(T, w.s) + ' on lap ' + (w.laps + 1) + (off ? ' (he was off)' : ''));
      }
    }
    if (R.state === 'racing' && R.cars.every((c     ) => c.finished || c.retired)) { R.state = 'finished'; R.finishedAt = sim.time; note(sim, R, 'The race is over'); }
  }
  /* positions: the finished by when they finished, then race distance; gaps from the leader's marks. (Two wheels round
     7.374) On a stage the finished by their own time (from each one's start), and a gap is in their own times too. */
  function rank(sim     , R     )       {
    const own = (c     ) => (c.finishT          ) - (R.interval ? c.hcp || 0 : 0);
    const order = R.cars.slice().sort((a     , b     ) =>
      (a.retired ? 1 : 0) - (b.retired ? 1 : 0) || (b.finished ? 1 : 0) - (a.finished ? 1 : 0) ||
      (a.finished && b.finished ? own(a) - own(b) : b.prog - a.prog) || a.no - b.no);
    order.forEach((c     , i        ) => {
      c.pos = i + 1;
      if (i === 0) { c.gap = 0; c.gapAhead = 0; return; }
      const L = order[0], A = order[i - 1];
      const p = c.finished ? R.laps * tracks[R.track].L : Math.max(0, c.prog);
      const tl = timeAt(L, p), ta = timeAt(A, p), now = c.finished ? R.go + (c.finishT          ) : sim.time;
      const oL = R.interval ? (c.hcp || 0) - (L.hcp || 0) : 0, oA = R.interval ? (c.hcp || 0) - (A.hcp || 0) : 0;
      c.gap = tl == null ? 0 : Math.max(0, now - tl - oL); c.gapAhead = ta == null ? 0 : Math.max(0, now - ta - oA);
    });
    R.order = order.map((c     ) => c.no);
  }

  /* ---- the systems --------------------------------------------------------------------------------------------- */

  P.raceDrive = function (           dt        )       {
    const R = this.race;
    if (!R || !live()) return;
    for (const c of R.cars) {
      const v = this.vehicles.find((u     ) => u.id === c.vid);
      if (!v || !c.drv) continue;
      /* a car the player has: his hands on it (drive-control.js), not the driver's */
      if (v.handDriven) { c.mode = 'player'; continue; }
      drive(this, R, c, v, dt);
    }
  };
  P.raceBook = function (           dt        )       { if (this.race && live()) book(this, this.race, dt); };
  /* A car in the race is its driver's: the battle's vehicle orders (a crew with no commander pulls back to its base,
     crew.js) and its route driver (vehicle-drive.js, which moves a vehicle along a path by setting x and y) leave it
     alone. */
  const raced = (sim     , v     ) => !!(v && v.raceNo && sim.race && live());
  const baseOrders = P.vehicleOrders, baseDrive = P.driveVehicle;
  if (baseOrders) P.vehicleOrders = function (           v     ) { if (raced(this, v)) { if (this.ensureVehicle) this.ensureVehicle(v); v.path = []; return; } return baseOrders.apply(this, arguments); };
  /* A player at a race car's wheel (drive-control.js F) works the same pedals and wheel as anybody at a wheel: the
     battle's hands (drive.js handDrive, driver.ts driverHands: W the throttle, S the brake squeezed to nine tenths of the
     grip less the bend's share and at a stand reverse, SPACE the handbrake, A and D the wheel at a hand's rate and to no
     more lock than the grip can use at speed). Held on the grid until the lights go out. */
  if (baseDrive) P.driveVehicle = function (           v     , dt        ) {
    if (!raced(this, v)) return baseDrive.apply(this, arguments);
    v._driven = true;
    if (v.handDriven && v.hand && this.handDrive) {
      this.handDrive(v, dt);
      /* (7.28.1) and until his handicap's start, as the driver of any other car is */
      const rc = this.race.cars.find((q     ) => q.vid === v.id);
      if ((this.race.state === 'grid' || (rc && this.time < this.race.go + (rc.hcp || 0))) && v.ctl) { v.ctl.throttle = 0; v.ctl.brake = 1; }
    }
  };
  /* A race is decided by the flag, not by the battle's rule that a side which has lost most of itself breaks off (a
     circuit has no men: reorganisation.js read that as a side lost entire and ended the race at 96 s), nor handed to
     the aftermath. As the stronghold's match does (mode-stronghold.js). */
  for (const k of ['checkBreakOff', 'checkCulmination', 'aftermathApplies']) {
    const b0 = P[k];
    if (b0) P[k] = function (         ) { if (this.raceScene && this.race && live()) return k === 'aftermathApplies' ? false : undefined; return b0.apply(this, arguments); };
  }

  if (root.CinderEngine) {
    /* The drivers go just before the chassis. The engine breaks ties by name among the systems free to go, so this one
       is named to sort between the systems that already run before 'chassis' (airbase.*, body.*) and 'chassis' itself:
       named 'race.*', it went after 'life.*' and 'post.orders', and the chassis, waiting on it, with it, in every battle
       (review-racing/order.cjs). Now the order with racing.js is the order without it, these two put in. */
    root.CinderEngine.system({
      name: 'car.racers', reads: ['race', 'vehicles.pose'], writes: ['vehicles.controls', 'race.drivers'],
      phase: 'end', before: ['chassis'],
      when: (sim     ) => !!sim.race && live(),
      run(sim     , dt        ) { sim.raceDrive(dt); },
    });
    root.CinderEngine.system({
      name: 'race.book', reads: ['race', 'vehicles.pose'], writes: ['race'],
      phase: 'end', after: ['chassis'],
      when: (sim     ) => !!sim.race && live(),
      run(sim     , dt        ) { sim.raceBook(dt); },
    });
  }

  /* for the page and the tests */
  S.circuit = { layout, racingLine, speedPlan, carOf, groundGrip, believed, roadOf, clock, levels: LEVELS, levelName, hash, unit, tracks, lines, cornerAt, rank, lineOf };
  root.CinderRacing = { model: RACE, circuit: S.circuit };
  if (typeof module !== 'undefined') module.exports = root.CinderRacing;
})(typeof globalThis !== 'undefined' ? globalThis : this);

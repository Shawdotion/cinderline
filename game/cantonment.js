/* GENERATED from src/cantonment.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The muster 7.25 — the cantonment: the ground a battalion lives on, draws its weapons from, shoots on, forms up on and
   leaves by, laid beside the headquarters' compound and its airfield and sited by rule.

   The base (places.js, src/airbase.ts) had a company's headquarters inside a wall and an airfield beside it. A battalion
   group of 368 garrisons it now (src/battalion.ts), and a battalion needs ground of its own: somewhere to sleep and
   eat, an armoury its weapons are really kept in, an ammunition point at a safe distance, a range to shoot on, a yard
   to marshal its transport, a pickup zone for its helicopters, and a wire it can stand to behind. This file lays that
   ground with the same hands that laid the compound and the field (S.placeKit: raise, area, prop, station, decor,
   road, desk), in the map's own metres (x east, y south), and adds nothing to the battle that is not the battle's: a
   building is a plan raised by the generator, a cot is a solid with a station beside it, a road is a road in
   sim.roads, a way on foot is a precinct of the place's route-finder.

   Nobody is put here by this file. The men, their day, the weapons in the racks, the practices on the range and the
   operation are the other pieces' (battalion.ts, armoury.ts, range.ts, muster.ts), and all of them read this ground
   through one record: PL.lines (THE CONTRACT, below).

   SITING. Each rule, with its arithmetic. The brief proposed figures; where a rule moved one, it says MOVED and why.
   Every figure is EST unless its source is named. The field's rules are airbase.ts's (S.airbaseModel). The probe that
   asserts each of them is design-work/muster/ground.cjs.

   1  THE STRIP, THE SLOPE, THE ROADS, THE CASUALTY PAD.
      Strip: nothing within 75 m of the runway's centre line (y 330). The nearest new thing is a tower of the north
      wire, the edge of its roof at y 806.2: 476 m off.
      Slope: beyond the strip nothing taller than (|y - 330| - 75) / 7 m. At that tower it is (476 - 75) / 7 = 57 m,
      and the tower is 8.35 m to its roof; the tallest new things are the range's flag poles (9 m, where the slope
      allows over a hundred), the towers, the stop butt (6.5 m) and the flood masts (6 m).
      Roads: no building, prop or station stands on a road a vehicle is routed along. (Hard standing is a road by the
      kit's own convention, as wide as it is deep, and is not one of those: it carries its vehicles, its paint and
      the men forming up beside them, as the compound's park does.)
      The casualty pad: the casualty helicopter flies in from the south-east by (1060, 1090) and out by (1040, 1090)
      at its type's low height, 18 m (airbase.ts heloWay; if that way is changed these figures must follow). A
      corridor 30 m either side of those ways is kept (a Mi-8's disc is 10.65 m in radius; the rest is margin for a
      man flying by eye): no building, tower, mast, hard standing, vehicle slot, landing point or station in it. Only
      the wire (2.3 m) and men on foot cross it.
        MOVED: the yard's east edge from x 1075 to x 1000 and its north edge from 1090 to 1080. At (1075, 1090) the
        yard's corner lay under the way out, 18 m up. At (1000, 1080) it is 31.0 m from it.
        MOVED: the pickup zone from due east of the yard to north-east of it (see 6): due east it lay across the
        casualty way's run to the map's corner.
   2  THE LINES, west of the compound and a walk from its gate. Four rows of brick huts, a company to a row: three
      platoon rooms and the company's office, the fourth row the support platoon, the MT platoon and the echelon
      (cooks and storemen) with the battalion's headquarters as its office. A platoon room is 40 by 11 m and holds 32
      cots: 16 along the north wall at 2.2 m (16 x 2.2 = 35.2 m) and 16 along the south, where a seventeenth place is
      the door; a door in each end as well, on the aisle (thirty-two men do not turn out through one door). An office
      holds four desks and, behind a door, four cots for the headquarters of four.
      12 rooms x 32 + 4 x 4 = 400 cots for 368 men (the fourth row has room to spare, which is where attached men go).
      The cookhouse's dining hall seats 128 at 32 tables of four: a third of 368 is 123 (three sittings).
      The battalion's square, 60 by 40 m, holds it in column of companies: a company in three ranks of 34 at 1.1 m is
      37.4 m across and 3 m deep, four of them 9 m apart are 30 m.
        MOVED: the lines stand in x 560..711, y 865..1004, not across the whole of x 430..735, y 840..1050: a row is
        3 x 40 + 16 + 3 x 5 = 151 m long, and the ground west of it bought nothing but a longer walk and a longer wire.
   3  THE ARMOURY: brick, 36 by 12 m, no windows, one door (in its west end). Four bays of 9 by 9 m, one a company
      (A, B, C, HQ), each with three racks of 6 m (34 weapons a rack: 102 for a company of 100); in front of them a
      counter strip 3 m deep whose south wall has the four issue hatches, one before each bay, under a verandah. A
      hatch is a window of the battle's own (sill and head as the generator cuts them, 1.3 m wide): a rifle passes
      through it and so does a round, and it is the only kind of opening the wall has. It is barred: the wall under
      its sill carries the battle's own o.noCross, so no man climbs through it (traverse.js). The storeman's work is
      his walk: rack, bay door, strip, hatch, 8.5 to 15.8 m each way as walked (the nearest rack to the furthest). An
      unloading bay (sand) stands by the door against the armoury's own blind west wall, and a man clearing his
      weapon faces the wall. It is inside the wire, 25 m north of the camp road between the lines' road and the gate
      road, which is the way from the lines to the yard; its own armed post, sandbagged, stands 13 m off its
      south-west corner where the door and all four hatches are in sight.
   4  THE AMMUNITION POINT: four bays between earth traverses 2.4 m high, open to the SOUTH, to the wire (the back
      traverse is on the north side, between the stacks and everybody: the armoury, the cookhouse and the lines all
      lie north of it): small-arms ammunition (hazard division 1.4S, no explosives distance), and three of division
      1.1 whose net explosive is counted:
        grenades      600 (two a rifleman, 300 riflemen) x 0.18 kg                         = 108 kg
        rockets       54 light anti-tank (two a section, 27 sections) x 1.0 kg
                      + 48 rounds for the support platoon's launchers x 1.3 kg               = 116 kg
        mortar bombs  9 light mortars (one a platoon) x 18 bombs x 0.35 kg                  =  57 kg
                                                                                     in all   281 kg
      The point is sited for Q = 300 kg, the whole of it as one store (the traverses are not counted on to keep one
      bay's burning from the next). Inhabited building distance 22.2 x 300^(1/3) = 22.2 x 6.694 = 148.6 m; a road in
      use and the yard two thirds of that, 99.1 m. Measured from the outside of the traverses (x 610.8..677.2,
      y 1178..1192.4): the armoury 161 m, the cookhouse 190 m, the movement control hut 170 m, the range hut 207 m;
      the camp road's edge 105 m, the gate road's 159 m, the yard 183 m. Its own track and apron are the store's,
      not a road in use. The track is a loop and one way, so no lorry has to turn round at the stacks: off the camp
      road at x 603, in by the west gate, east along the apron past the mouths of the bays (a lorry loads on the
      apron's middle line, 5.8 m clear of the mouths), out by the east gate and back to the camp road at x 685, its
      two corners bends of 10 m. It stands inside the wire, behind an inner wire of its own, its post inside the gate
      the lorries come in by and north of the back traverse.
        HOW IT IS DRIVEN: the battle's road net has no one-way. Sent straight to the loading place, a lorry from the
        yard takes the nearer (east) leg in, stands facing west, and is routed out by the same leg. So she is sent
        to ammo.gate, then ammo.load, then ammo.gateOut, then on (three placeDriveTo): by those she comes to the
        loading place facing as ammo.load.angle says and goes on ahead (driven: 24 s in from the gate, 21 s out to the
        other, stopping 0.7 m short of each).
        NOTED: three stand-to positions of the south wire are 48 to 56 m from it, and the bays now open toward
        them. They are fighting positions, manned when the base is attacked and not otherwise, and the rule is about
        buildings men live and work in.
        NOT SETTLED: the distance law. 22.2 x Q^(1/3) is the blast rule the field's dump was sited by. For small
        quantities of 1.1 in open stacks the governing hazard is said to be fragments, with a floor of about 270 m to
        an inhabited building and 180 m to a road whatever Q (EST, from memory of the same tables, not checked). By
        that floor the armoury, the cookhouse, movement control, the range hut and the two southern rows of the lines
        are too near, and nothing inside this wire is far enough: the point would have to go outside it. The lead
        decides; until then the point stands by the brief's rule.
   5  THE YARD, east of the gate road and south of the compound: x 860..1000, y 1080..1220, concrete (MOVED: see 1).
      Everything in it faces south, the way out, and nothing in it has to be backed.
        The entry road (y 1086) and the feeder (y 1124) both leave the gate road and run east across the yard. The MT
        park is one row of thirty between them (y 1110) at 4.5 m (a lorry is 2.45 m wide: 2.05 m between hulls, which
        is a man's way to his cab): 24 lorries, then 4 utility vehicles and 2 carriers at the east end. A vehicle
        comes home down the entry road, lines up on it 24 m behind its slot (the battle's driving will not swing a
        hull in between two neighbours: airbase.ts driveHome) and runs straight in; it leaves straight ahead onto
        the feeder, 14 m in front.
          MOVED: the proposal's two rows of fifteen. The north row had no ground behind it to line up on, and the
          south row's western slots were nearer the link road beside them than the feeder ahead of them, so a
          route by the roads began with a turn into the next bay. One row needs neither link.
        Five marshalling lanes hang south from the feeder at 18 m, six slots to a lane at 12 m (a lorry is 7.2 m:
        4.8 m between tailboard and bonnet), heads to the south, the head slot 14 m short of the exit road (y 1212),
        which meets the gate road at the start point (840, 1212), 68 m short of the outer gate. Beside each slot, on
        its east side, the forming-up ground of its load: two ranks of six at 1.2 m, twelve men, a lorry's seats.
        In the yard's east end the chalks for the helicopters assemble, six of twenty, before they are called
        forward to the pickup zone. The movement control hut stands at the start point.
   6  THE PICKUP ZONE, north-east of the yard (MOVED: see 1): six landing points in a row from (1150, 1100) to
      (1400, 1100) at 50 m centres (the brief asks 40 or more; 50 m is a size 3 point, a Mi-8 or an H-60, as
      recalled from the helicopter landing site rules, EST). The row is 54.0 m at its nearest from the casualty way:
      no nearer than one point is to the next. The nearest building or tower is 83 m off (the east wire's tower); the
      brief asks 60. A helicopter comes in from the SOUTH-EAST to its own point, on a bearing 40 degrees south of
      east, the row in echelon (the way in of one passes 50 x sin 40 = 32.1 m from the next point's centre: 10.8 m
      between two Mi-8 discs), and the east end's point can be come at from the east as well; she goes out the way
      she came. Over open ground and the wire only, never over the lines, the compound or a waiting chalk: inside 15
      degrees either side of those ways nothing stands above a slope of 1 in 8 from the point's edge (EST). Each
      point's chalk waits north of it in two files of ten, 25 m to 35.8 m from the point's centre: 14.3 m clear of
      a Mi-8's disc; its marshal stands north-west of it, ahead of her nose.
        MOVED: the way in from the south. The casualty helicopter's ways run south-east from the pad (to 1500,
        1500: its way in at 43.0 degrees south of east, its way out at 41.7), across the ground south of the row: a
        way in from the south to P1..P5 met them 74 to 266 m short of its point. A way in at 40 degrees runs beside
        the casualty ways and opens from them: 54 m from the nearer at P1's own edge, 70 m at 300 m out. (At 45
        degrees it closed on them, to 43 m. If airbase.ts heloWay is changed, this bearing must follow.)
   7  THE RANGE, in the south-west, outside the wire: a gallery range firing WEST. Twelve lanes at 3 m; targets at
      x 72.5 on frames 2.4 m up, over a markers' gallery behind a mantlet of earth 2 m high; a stop butt 6.5 m high
      and 52 m wide, 21 m behind the targets; firing points at 100, 200 and 300 m (x 172.5, 272.5, 372.5); a hut and
      the range road behind the 300 m point. From a prone man at 100 m (his muzzle 0.3 m up) the line to a target's
      foot is 2.4 - (2.4 - 0.3) x 5.5 / 100 = 2.28 m up at the mantlet's near edge, 5.5 m in front of the target:
      0.28 m over its crest; over the marker, 1.1 m in front of the target, it is 2.38 m up. The danger area is a fan
      from the 300 m firing point, 4 m outside the flank lanes, opening 200 mils (11.25 degrees, EST) either side, to
      the map's west edge and beyond it: at the edge it is 372.5 x tan 11.25 = 74 m wider each side, y 1082..1271.
      It holds no building, road or post: only the range's own butt, mantlet, targets and firing points.
   8  THE DEFENCE WORKS, sited now and fought later. An outer wire, a rectangle x 500..1460, y 805..1280 (2,870 m),
      round the lines, the compound, the armoury, the ammunition point, the yard and the pickup zone. A rectangle
      because an L with the same corners is the same length of wire and has a re-entrant to defend. Three gates: the
      outer gate on the gate road (840, 1280), the north gate on the road to the flight line (1013, 805), the range
      gate on the camp road (500, 1070); each a barrier and a sandbagged post. Thirteen watch towers (floor 6 m) at
      the corners and along the sides, at most 240 m apart, none within 60 m of a landing point or of the casualty
      way. Thirty-two stand-to positions, sandbagged, three men each: 28 along the sides (27 rifle sections) and one
      at each corner (the support platoon's guns), 40 m inside the wire, each with its arc: 60 degrees either side
      of the way it faces. The men kneel and the wall is 0.9 m, under a kneeling man's eye and muzzle whatever his
      height (1.1 m for the standard man, 0.96 m for one of 1.52 m). None is in the casualty corridor or within 35 m
      of a landing point. Groves within 50 m of the wire are cleared for its fire.
        WHO MANS WHAT. Three sectors, each an unbroken stretch of wire. A, the north-west (the west wire's two
        northern positions and the north wire as far as x 1140): A Company's rows are the northern ones. C, the
        south-west (the west wire's three southern positions and the south wire as far east as x 1065): C's are the
        southern. B, the east end (the north wire from x 1220, the east wire, the south wire to x 1150): ten rifle
        positions and the two eastern corners' guns. Walked by the place's paths from a company's own rooms to its
        rifle positions (ground.cjs foot): A 48 to 475 m (mean 195), C 136 to 517 m (mean 331), B 557 to 827 m
        (mean 715).
        LIMITS, for the edition that fights here. All three companies sleep in the west 150 m of an enclosure 960 m
        long, so no sharing-out brings the east end near: at a run it is four minutes from a bed, and it cannot be
        manned from one. It wants a duty company stood to at the yard's end, or the airfield's guard. The north
        wire's positions look across the flight line (the fuel farm's bund is 224 to 287 m out in the arcs of the
        four western ones), and the south wire has 20 m of map beyond it: a fight on either side is the airfield's
        or the map's edge's, not a clear field of fire.
        NOT YET AN OBSTACLE: the wire is drawn (decor, as the airfield's is) and its line, gates and gaps are in
        PL.lines.wire, ready for S.buildKit.wire. It is not laid as the battle's wire today for two costs, both
        measured: a man's going asks every wire zone on the map every step he moves (battlefield.js movementFactor:
        2,834 m of belt is 1,580 zones, 2.4 > 16.1 microseconds a call, which is +1.4 ms a step with a hundred men
        on their feet and +7.7 ms with 560); and the battle's route-finder asks every wire zone for every cell it
        opens (battlefield.js pathTo's cost), which is the heavier of the two. Stand to should index the zones by
        cell first. Until then the wire and the three barriers stop nobody: a way that leaves the wire's line
        other than by a gate goes unnoticed, and the probe looks for those itself.
        NOT YET RAISED: the towers. The battle has one storey here: a man's eye, his muzzle and his body are where
        heightAt puts them (operations.js sight, muzzleAt), and station.z only draws him higher. So a tower's sentry
        sees and is seen, fires and is hit, from the ground between its legs, 1.65 m up and not 7.65, and the boarded
        box six metres up shelters nobody. PL.lines.wire.towers[].raised is false until a tower's floor is laid as
        a raised top the battle knows (build-kit.js decks, the ground of duel-arenas.js: heightAt gives its height
        to a man on it) with a ladder to climb. The tops themselves are cheap: thirteen rectangles are 40 ns on a
        heightAt, of which the base makes 350 a step with 87 people (0.014 ms a step: design-work/muster
        fg-height.cjs). The work is the way up: a top with no ladder is a floor nobody can reach, or one that lifts
        whoever walks under it. The airfield's control cab is drawn the same way.
   9  ON FOOT AND BY ROAD. Two new precincts for the place's route-finder: `cantonment` (x 490..1470, y 795..1290,
      everything inside the wire: 1,961 by 991 cells) and `range`. The cantonment's rectangle lies over the
      compound's, and is listed after it, so a point inside the compound's precinct is still the compound's and its
      own grid and routes are exactly as they were; everywhere else inside the wire is one grid, searched as one, so
      a man goes round a lorry that has moved. placePath is not changed. It joins two precincts only by a way that
      runs from the one to the other, and takes the way whose near end is nearest the man as the crow flies, so:
        the compound joins the cantonment at two places only, south of the main gate and east of the casualty pad.
        (A way out of its west or north side would be the nearest to a man inside the wall, who would then walk out
        of the main gate and round the wall to reach it.)
        every pair that men go between has its own way, laid along the verges and through the gates: compound to
        range, cantonment to range, cantonment to flight line, range to flight line (inside the wire, by the range
        gate and the north gate), and from each of the three to the bomb dump by the north gate and the field
        road's verge. A way that goes out of the wire begins inside it and is walked through the gate's gap: the
        wire stops nobody yet, and a way begun outside would be reached by a straight line over it.
        the flight line's own precinct is carried 14 m south (y1 692 > 706) to take in its gate's post, which stood
        in no precinct: a man bound for a point in none is given the shortest way out of his own and then a straight
        line, and the cantonment's ways are short. (The same weakness waits for any goal laid in no precinct.)
      Every vehicle slot is on a road joined to the gate road (police-cars.js carRoadRoute over the roads a vehicle
      may use), and a route from a park slot begins straight ahead of it.
        THE JOIN AT THE MAIN GATE (roads.join): the gate road and the compound's spine overlapped by a metre and
        shared no node of the road net, so nothing was routed between the gate road and anything north of the main
        gate; a vehicle sent across was driven in a straight line. That had been the base's own lorry from the
        railhead to the dump, twice a day, and the ground lay across its line: over the wire twice, the yard's exit
        and P1's chalk. With a metre of road for the two to share, it goes by the outer gate, the gate road, the
        main gate, the compound's east gate, the north road and the north gate to the field road, and passes the
        wire only at gates; and a vehicle of the yard can be routed to the flight line.
          NOT CURED, and not the ground's: the airfield's hangar (airbase.ts, x 1212..1252, y 612..652) stands
          across the field road (y 642..648). A vehicle routed along it is held there and the battle's driving
          re-plans over the ground. Coming in, the lorry goes round the hangar and on to the dump. Going HOME from
          the dump it is re-planned straight for the compound's park, and passes the north wire at (1103, 805),
          82 m east of the north gate (ground.cjs run: the one check that fails). The hangar off the road cures it.
          OPEN: that way takes a lorry loaded with the field's bombs through the headquarters' compound, 20 m from
          its block. A road of its own outside the wire (the exit, east along the south wire, north past the east
          wire to the field road) is what a station would build; it is exactly as long as the way through the
          compound (both are 880 m east and 649 m north), so laying both leaves the choice to a tie. The lead's.
        COST, measured (ground.cjs time): a route on the cantonment's grid is about twice one on the flight line's
        (mean 1.9 ms against 0.9 on a quiet machine), and the worst is the walk right across it past the compound,
        whose two gates let the search in and not through (31 ms against 8). The grid is 33 MB.

   THE CONTRACT: PL.lines. Plain data (JSON): a station is given by its id (PL.stations[id]), a solid by its object's
   id (sim.objects[id]), a room by its key (PL.rooms[key]); angles in radians, y south. Version 2 is version 1 with
   these changes and no others: ammo.{open, gateOut} added, ammo.{bays[].y, apron, load, gate} and roads.ammo moved
   (the point is turned about its own box, ammo.store, which is where it was, and its track is a loop); roads.join added; pz.approach.from is ['se', 'e'] (was ['s', 'e']) with
   pz.approach.bearing and pz.points[].approach added; wire.{arc, wall} and wire.towers[].raised added;
   wire.standto[].arc is wrapped to -pi..pi and wire.standto[].sector is shared out anew. Stations and solids moved
   with what they belong to (the unloading bay, the marshals, the ammunition bays); every id, key and count of
   version 1 that another piece reads is as it was.

     version      2
     strength     {A, B, C, HQ, all}                              the men the ground is sized for
     first        {object, station, road, building}              the first of each that this file laid (ids from here on)
     count        {object, station, road, building}              how many of each it laid
     exit         {x, y}                                          where the gate road leaves the map
     gateRoad     {x, y0, y1, w}
     companies    [{key 'A'|'B'|'C'|'HQ', label, office, bunk, desks: [station x4], rooms: [room key x3]}]
     rooms        {[key]: {key, coy, n (platoon number, 0 an office's bunk room), for 'rifle'|'support'|'mt'|'echelon'|
                   'headquarters', x0, y0, x1, y1, door {x, y} (its main outside door), doors: [{x, y}],
                   cots: [station], mess: [station]}}             every room men sleep in
     cookhouse    {kitchen, dining, seats, sittings, doors: [{x, y}], ranges: [station], serve: [station],
                   hotplate: [station], dine: [station]}
     square       {room, x0, y0, x1, y1, flag {x, y}, taker: station,
                   parade: [{coy, ranks, files, stations: [station] (rank by rank from the right of the front rank)}]}
     armoury      {building, room 'armissue', front 'armfront', door {x, y}, verandah {x0, y0, x1, y1},
                   bays: [{k, coy, room, door {x, y}}],
                   hatches: [{k, coy, x, y, inside: station, outside: station, queue {x, y, dx, dy, n}}],
                   racks: [{id, coy, bay, k, x, y, w, d, prop, station, holds}],
                   unload: [station], post: station}
     ammo         {Q, ibd, roadD, store {x0, y0, x1, y1} (the outside of the traverses), open 's' (the side the bays
                   open to),
                   natures: [{key, label, hd, Q, note}],
                   bays: [{k, nature, hd, Q, x, y, issue: station, draw: [station], stack: station, crates: [prop]}],
                   apron {x0, y0, x1, y1}, load {x, y, angle} (where a lorry stands to load, and the way she faces),
                   gate {x, y} (in, with the post), gateOut {x, y}, post: station}
     roads        {camp, lines, range, ammo (the loop: camp road, in, along the apron, out, camp road), entry, feeder,
                   exit, lanes: [..], join (the metre at the main gate)}             each [[x, y], ...]
     yard         {x0, y0, x1, y1, startPoint {x, y},
                   park: [{i, x, y, angle, kind 'lorry'|'utility'|'carrier'}],
                   lanes: [{k, x, entry {x, y}, head {x, y}, slots: [{j (0 the head), x, y, angle, form: [station x12]}]}],
                   chalks: [{k, form: [station x20]}], movcon {room, desk: station, control: station}}
     pz           {size, pitch, disc, approach {slope, half, reach, from: ['se', 'e'], bearing {se, e}},
                   points: [{id 'P1'.., i, x, y, user: null, chalk: [station x20], marshal: station,
                             approach: [bearing, ...] (her ways in and out, each the bearing she comes FROM as seen
                             from the point: approach.bearing.se, 0.698, 40 degrees south of east; 0 the east)}],
                   sock {x, y, h}}
     range        {axis, lanes, pitch, targetX, lanesY: [y x12], muzzle,
                   firing: [{dist, x, room, stations: [station x12], wait: [station x12], coach: [station]}],
                   targets: [{lane, x, y, z, h, prop}], markers: [station x12],
                   mantlet {x, y, w, d, h, prop}, butt {x, y, w, d, h, prop}, hut, table: station,
                   danger: [[x, y] x4], flags: [{x, y, h, prop}]}
     wire         {x0, y0, x1, y1, h, inset, laid: false, arc (half an arc: pi/3), wall (a stand-to wall's height, m),
                   runs: [[[x, y], ...]] (the wire between its gates),
                   gates: [{key, label, side, x, y, w, post: station}],
                   towers: [{k, x, y, z, raised: false (z is drawn, not the battle's: NOT YET RAISED), face, room,
                             station}],
                   standto: [{k, x, y, face, arc: [from, to] (each in -pi..pi, swept from `from` through `face` to
                              `to`: from > to where it passes west; or test |bearing - face| <= wire.arc), side,
                              corner, sector 'A'|'B'|'C' (A north-west, C south-west, B the east end: see 8),
                              kind 'rifle'|'gun', room, stations: [station x3]}]}
     casualty     {half, low, legs: [[[x, y], [x, y]], ...]}         the corridor kept for the casualty helicopter
     precincts    ['cantonment', 'range']
     groves       [{x, y, r}]                                        the groves taken off the new ground

   KINDS. Everything is a kind places-fx.js already draws, but two, which it draws as the plain boxes they are until
   muster-fx.js brings something better through GL.placePropKinds: `watchtower` (o.part 'box' the floor and its
   boarded sides, or 'roof'; o.towerH the floor's height; its legs and roof posts are `post`s, drawn; a ladder is
   wanted) and `verandah` (a roof slab at o.z; its posts are `post`s). A range flag is a bare pole (`post`, 9 m): the
   red flag on it is flown only while the range fires, which is range.ts's to say and the page's to draw
   (PL.lines.range.flags). */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM) return;
  const { Simulation: S } = SIM;
  const N = -Math.PI / 2, SO = Math.PI / 2, E = 0, W = Math.PI, DEG = Math.PI / 180;

  /* The plan's figures (the map's own metres). What another piece or a probe needs to read is here, not buried in
     the laying. */
  const CT      = {
    on: true,
    /* the men the ground is sized for (the brief's force): a company is 4 + 3 x 32; the headquarters company is the
       support platoon (24), the MT platoon (30), six cooks, four storemen and a headquarters of four */
    strength: { A: 100, B: 100, C: 100, HQ: 68, all: 368 },
    /* 8: the outer wire, its gates, towers and stand-to positions */
    wire: { x0: 500, y0: 805, x1: 1460, y1: 1280, h: 2.3, clear: 50, inset: 40, arc: 60 * DEG, strip: 48, laid: false, wall: .9 },
    gates: [
      { key: 'outergate', label: 'The outer gate', side: 's', x: 840, y: 1280, w: 10 },
      { key: 'northgate', label: 'The north gate', side: 'n', x: 1013, y: 805, w: 16 },
      { key: 'rangegate', label: 'The range gate', side: 'w', x: 500, y: 1070, w: 10 },
    ],
    tower: { floor: 6, wall: 1.1, roof: 8.35, s: 3, in: 3 },
    towers: [[500, 805], [740, 805], [980, 805], [1220, 805], [1460, 805], [1460, 1040], [1460, 1280], [1360, 1280], [1120, 1280], [890, 1280], [740, 1280], [500, 1280], [500, 1040]],
    /* [x, y, side, sector], clockwise from the north-west corner; a corner is named by its two sides. Three sectors,
       each one unbroken stretch of the wire: A the north-west (A Company's rows are the northern ones), C the
       south-west (C's are the southern), B the east end, which is the far one (see 8, WHO MANS WHAT) */
    standto: [
      [540, 845, 'nw', 'A'], [620, 845, 'n', 'A'], [700, 845, 'n', 'A'], [780, 845, 'n', 'A'], [860, 845, 'n', 'A'], [940, 845, 'n', 'A'], [1060, 845, 'n', 'A'], [1140, 845, 'n', 'A'], [1220, 845, 'n', 'B'], [1300, 845, 'n', 'B'], [1360, 845, 'n', 'B'],
      [1420, 845, 'ne', 'B'], [1420, 920, 'e', 'B'], [1420, 985, 'e', 'B'], [1420, 1050, 'e', 'B'], [1420, 1160, 'e', 'B'],
      [1420, 1240, 'se', 'B'], [1340, 1240, 's', 'B'], [1275, 1240, 's', 'B'], [1150, 1240, 's', 'B'], [1065, 1240, 's', 'C'], [980, 1240, 's', 'C'], [890, 1240, 's', 'C'], [790, 1240, 's', 'C'], [705, 1240, 's', 'C'], [620, 1240, 's', 'C'],
      [540, 1240, 'sw', 'C'], [540, 1170, 'w', 'C'], [540, 1100, 'w', 'C'], [540, 1040, 'w', 'C'], [540, 985, 'w', 'A'], [540, 915, 'w', 'A'],
    ],
    /* 2: the lines */
    lines: {
      x0: 560, gap: 5, hut: { w: 40, d: 11, cots: 32 }, office: { w: 16, room: 9 },
      rows: [
        ['A', 865, 'A Company', ['1 Platoon', '2 Platoon', '3 Platoon'], [1, 2, 3]],
        ['B', 889, 'B Company', ['4 Platoon', '5 Platoon', '6 Platoon'], [4, 5, 6]],
        ['C', 913, 'C Company', ['7 Platoon', '8 Platoon', '9 Platoon'], [7, 8, 9]],
        ['HQ', 937, 'Headquarters Company', ['Support Platoon', 'MT Platoon', 'Echelon'], [10, 11, 12]],
      ],
      whom: { A: ['rifle', 'rifle', 'rifle'], B: ['rifle', 'rifle', 'rifle'], C: ['rifle', 'rifle', 'rifle'], HQ: ['support', 'mt', 'echelon'] },
      road: { x: 726, y0: 858 },
    },
    cookhouse: { x0: 600, y0: 966, kitchen: 12, dining: 30, d: 22, tables: [8, 4], seats: 128, sittings: 3 },
    square: { x0: 650, y0: 964, x1: 710, y1: 1004, file: 1.1, rank: 1.5, ranks: 3, first: 969, pitch: 9, files: { A: 34, B: 34, C: 34, HQ: 23 } },
    campRoad: { y: 1070, x0: 500, x1: 840 },
    /* 3: the armoury */
    armoury: { x0: 764, y0: 1030, bay: 9, d: 12, strip: 3, coys: ['A', 'B', 'C', 'HQ'], rackHolds: 34, queue: 22, post: { x: 753, y: 1049 } },
    /* 4: the ammunition point */
    ammo: {
      /* y is the middle of the side traverses; the back traverse is north of them and the bays open south. The
         track comes down from the camp road at `trackIn`, runs east along the apron past the mouths of the bays and
         goes back up to the camp road at `trackOut`; `wire` is the point's own wire, a gate on each leg */
      Q: 300, xs: [620, 636, 652, 668], y: 1186.4, pitch: 16, traverse: 2.4, trackIn: 603, trackOut: 685, apron: [8, 18], bend: 10,
      wire: { x0: 596, y0: 1162, x1: 692, y1: 1214 }, gateW: 8,
      natures: [
        { key: 'saa', label: 'Small-arms ammunition', hd: '1.4S', Q: 0, note: 'no explosives distance' },
        { key: 'grenades', label: 'Grenades', hd: '1.1', Q: 108, note: '600 x 0.18 kg' },
        { key: 'rockets', label: 'Anti-tank rockets', hd: '1.1', Q: 116, note: '54 x 1.0 kg + 48 x 1.3 kg' },
        { key: 'mortar', label: 'Mortar bombs', hd: '1.1', Q: 57, note: '162 x 0.35 kg' },
      ],
    },
    /* 5: the yard */
    yard: {
      x0: 860, y0: 1080, x1: 1000, y1: 1220,
      entryY: 1086, feederY: 1124, exitY: 1212, roadX1: 998,
      park: { x0: 865, pitch: 4.5, y: 1110, kinds: [['lorry', 24], ['utility', 4], ['carrier', 2]] },
      lanes: { x0: 872, pitch: 18, n: 5, head: 1198, slotPitch: 12, slots: 6 },
      form: { off: 2.6, rank: 1.3, file: 1.2, ranks: 2, files: 6 },
      chalks: { x0: 964, pitch: 5.5, n: 6, y0: 1140, file: 1.2, men: 20 },
      movcon: { x0: 847, y0: 1190, x1: 855, y1: 1198 },
    },
    /* 6: the pickup zone */
    /* (the ways in are given as the bearing a helicopter comes FROM, seen from her point: radians, y south, so the
       east is 0 and a bearing south of east is positive. `se` is 40 degrees south of east, three degrees inside the
       casualty helicopter's own way, which runs at 43: see 6) */
    pz: { x0: 1150, y: 1100, pitch: 50, n: 6, size: 26, disc: 10.65, chalk: { from: 25, file: 1.2, men: 20 }, building: 60, marshal: 22,
      approach: { slope: 8, half: 15 * DEG, reach: 300, from: ['se', 'e'], bearing: { se: 40 * DEG, e: 0 } } },
    /* 7: the range */
    range: {
      targetX: 72.5, y0: 1160, pitch: 3, lanes: 12, dists: [100, 200, 300], targetZ: 2.4, targetH: 1.7, muzzle: .3,
      mantlet: { x: 76.75, w: 2.5, h: 2 }, butt: { x: 46, w: 10, d: 52, h: 6.5 }, flank: 4, fan: 11.25 * DEG,
      hut: { x0: 396, y0: 1138, x1: 406, y1: 1146 }, road: { x: 430, y1: 1150 }, flag: 9,
    },
    /* 1: the casualty helicopter's ways (airbase.ts heloWay and AB.medPad), and the corridor kept either side */
    casualty: { half: 30, pad: [968, 950], in: [1060, 1090], out: [1040, 1090], far: [1500, 1500], low: 18 },
    precincts: [{ key: 'cantonment', x0: 490, y0: 795, x1: 1470, y1: 1290 }, { key: 'range', x0: 20, y0: 1040, x1: 490, y1: 1290 }],
    /* 9: the ways on foot between precincts. Each is walked as it is written, point to point, so each runs on a
       verge and through a gate's gap, clear of everything solid (the probe walks every one). */
    linksOnFoot: [
      /* the compound's own precinct to the ground outside it: beside the gate road south of the main gate, and east
         of the casualty pad (the way to the pickup zone from the east gate) */
      { a: 'compound', b: 'cantonment', points: [[846, 1016], [846, 1024]] },
      { a: 'compound', b: 'cantonment', points: [[1036, 940], [1044, 940]] },
      /* out of the north gate to the flight line, by the path the compound's own way takes */
      { a: 'cantonment', b: 'flightline', points: [[1017, 812], [1017, 688]] },
      /* out of the range gate, on the road's south verge. It begins six metres INSIDE the wire and is walked through
         the gate's gap: a way that began outside it left the cantonment's route-finder to reach that point by the
         straight line, which from the lines cuts the wire ten metres north of the gate (the wire stops nobody yet) */
      { a: 'cantonment', b: 'range', points: [[506, 1074], [486, 1074]] },
      /* from the compound to the range: down beside the gate road and along the camp road's south verge */
      { a: 'compound', b: 'range', points: [[846, 1016], [846, 1076], [510, 1076], [498, 1074], [486, 1074]] },
      /* from the range to the flight line, inside the wire: the camp road's verge, the lines road's, along behind
         the north wire's positions and out of the north gate */
      { a: 'range', b: 'flightline', points: [[486, 1074], [498, 1074], [510, 1076], [734, 1076], [734, 852], [1017, 852], [1017, 812], [1017, 688]] },
      /* to the bomb dump, which was joined to the flight line only: out by the north gate, up beside the north road
         and east along the field road's south verge (between the road and the airfield's own lines), round the south
         side of the hangar, which stands across that road, and on where the airfield's own way to the dump runs.
         Nobody is sent there on foot today; without a way, a man who was would be given a straight line over the
         wire's north-east corner. */
      { a: 'compound', b: 'dump', points: [[1017, 916]], then: 'dump' },
      { a: 'cantonment', b: 'dump', points: [[1017, 812]], then: 'dump' },
      { a: 'range', b: 'dump', points: [[486, 1074], [498, 1074], [510, 1076], [734, 1076], [734, 852], [1017, 852], [1017, 812]], then: 'dump' },
    ],
    /* the tail those three share */
    tails: { dump: [[1017, 651], [1208, 651], [1208, 656], [1256, 656], [1256, 651], [1684, 651]] },
  };
  /* The inhabited building distance for Q kg net explosive, and the distance to a road in use (m). */
  CT.inhabitedDistance = (Q        )         => 22.2 * Math.cbrt(Q);
  CT.roadDistance = (Q        )         => CT.inhabitedDistance(Q) * 2 / 3;
  /* How far a point is from the casualty helicopter's ways (m). */
  CT.casualtyLegs = ()               => { const C = CT.casualty; return [[C.pad, C.in], [C.pad, C.out], [C.in, C.far], [C.out, C.far]]; };
  CT.fromCasualtyWay = (x        , y        )         => {
    let best = Infinity;
    for (const [p, q] of CT.casualtyLegs()) {
      const dx = q[0] - p[0], dy = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy)));
      best = Math.min(best, Math.hypot(p[0] + dx * t - x, p[1] + dy * t - y));
    }
    return best;
  };
  S.cantonmentModel = CT;

  /* Lay the cantonment. Called from the base's own plan (places.js buildBase) after the field is laid, with the kit's
     origin at the map's corner. */
  S.cantonmentLay = function (sim     , PL     , a     , spec     ) {
    const K = S.placeKit, F = PL.field;
    if (!K || !CT.on || !F || !S.airbaseModel) return;
    void a;
    const { raise, area, prop, station, decor, road, desk } = K;
    const rnd = K.rng(K.hash('cantonment:' + ((spec && spec.seed) || 1)));
    if (!Array.isArray(sim.dressing)) sim.dressing = [];
    const D = (r     ) => { sim.dressing.push(r); return r; };
    const white = '#e2e1d8', yellow = '#c9a83a';
    const road0 = sim.roads.length;
    const lane = { surface: 'asphalt', kerb: false, marks: false, drains: false, manholes: false };
    /* hard standing is a road as wide as it is deep (as the compound's park and the field's apron are); `field` keeps
       it out of the roads a vehicle is routed along (airbase.ts routeTo), which are the lanes laid over it */
    const hard = (x0        , y0        , x1        , y1        ) => road(sim, x0, (y0 + y1) / 2, x1, (y0 + y1) / 2, Math.abs(y1 - y0), { surface: 'concrete', field: true, kerb: false, marks: false, drains: false, manholes: false });
    const way = (pts            , w        ) => { for (let i = 0; i + 1 < pts.length; i++) road(sim, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, lane); return pts.map((p) => [p[0], p[1]]); };
    const ids = (list       )           => list.map((s) => s.id);
    const sandbags = (x        , y        , w        , d        , h         ) => prop(sim, PL, 'sandbags', x, y, w, d, h || 1.1, {});
    /* a flood: the lamp the power model lights (places.js buildPower hangs it 5.5 m up) and the mast it is on */
    const flood = (x        , y        , yaw        ) => { PL.power.floods.push({ x, y, yaw }); prop(sim, PL, 'floodmast', x, y, .3, .3, 6, { material: 'steel', hp: 300 }); };

    const GX = (PL.origin ? PL.origin.x : 760) + 80;
    const L      = PL.lines = {
      version: 2, strength: { ...CT.strength },
      first: { object: sim.objects.length, station: PL.stations.length, road: road0, building: sim.buildings.length },
      count: null,
      exit: { x: GX, y: sim.map.h - 6 }, gateRoad: { x: GX, y0: (PL.origin ? PL.origin.y : 880) + 119, y1: sim.map.h, w: 7 },
      companies: [], rooms: {}, roads: {},
    };

    /* ==== 2: THE LINES ============================================================================================ */

    const Ln = CT.lines, HW = Ln.hut.w, HD = Ln.hut.d;
    /* A platoon room: sixteen cots along each long wall, heads to the wall, the main door where the south wall's
       seventeenth would stand and a door in each end on the aisle; two tables in the aisle between. */
    const hut = (key        , label        , x0        , y0        , coy        , n        , whom        ) => {
      const x1 = x0 + HW, y1 = y0 + HD, door = x0 + HW / 2, ym = y0 + HD / 2;
      raise(sim, PL, { key, label, x0, y0, x1, y1, kind: 'apartment', material: 'brick', rooms: [[key, label, x0, y0, x1, y1, 'hall']], doors: [['h', y1, door], ['v', x0, ym], ['v', x1, ym]] }, rnd);
      const cots        = [], mess        = [];
      for (let k = 0; k < 16; k++) {
        const x = x0 + 3.5 + k * 2.2;
        prop(sim, PL, 'cot', x, y0 + 2.4, .8, 1.9, .45, { room: key, face: SO }); cots.push(station(PL, key, 'cot', x, y0 + 2.4, N, 'lie', { at: { x, y: y0 + 2.4 } }));
      }
      for (let k = 0; k < 17; k++) {
        if (k === 8) continue;                                                  // the door
        const x = x0 + 2.4 + k * 2.2;
        prop(sim, PL, 'cot', x, y1 - 2.4, .8, 1.9, .45, { room: key, face: N }); cots.push(station(PL, key, 'cot', x, y1 - 2.4, SO, 'lie', { at: { x, y: y1 - 2.4 } }));
      }
      for (const tx of [x0 + 10.6, x0 + 29.4]) {
        prop(sim, PL, 'table', tx, ym, 2.4, .9, .75, { room: key });
        for (const dx of [-.6, .6]) for (const [dy, f] of [[-.85, SO], [.85, N]]) { decor(PL, 'stool', tx + dx, ym + dy, {}); mess.push(station(PL, key, 'mess', tx + dx, ym + dy, f, 'sit', { at: { x: tx + dx, y: ym } })); }
      }
      decor(PL, 'sign', door + 1.6, y1 + .25, { text: label.toUpperCase(), face: SO });
      L.rooms[key] = { key, coy, n, for: whom, x0, y0, x1, y1, door: { x: door, y: y1 }, doors: [{ x: door, y: y1 }, { x: x0, y: ym }, { x: x1, y: ym }], cots: ids(cots), mess: ids(mess) };
      return key;
    };
    /* A company's office: four desks, and behind a door the four cots of its headquarters. */
    const office = (key        , bunk        , label        , x0        , y0        , coy        ) => {
      const xm = x0 + Ln.office.room, x1 = x0 + Ln.office.w, y1 = y0 + HD;
      raise(sim, PL, { key, label, x0, y0, x1, y1, kind: 'office', material: 'brick', rooms: [[key, label, x0, y0, xm, y1], [bunk, label + ': sleeping', xm, y0, x1, y1]], doors: [['h', y1, x0 + 4.5], ['v', xm, y0 + 5.5]] }, rnd);
      const desks        = [];
      for (const x of [x0 + 1.6, x0 + 4.5, x0 + 7.4]) desks.push(desk(sim, PL, key, x, y0 + 1.15, N));
      desks.push(desk(sim, PL, key, x0 + .85, y0 + 7.5, W));
      prop(sim, PL, 'cabinet', xm - .6, y0 + 9.2, .6, 1, 1.4, { room: key });
      const cots        = [];
      for (const x of [xm + 1.7, xm + 4.6]) {
        prop(sim, PL, 'cot', x, y0 + 2.4, .8, 1.9, .45, { room: bunk, face: SO }); cots.push(station(PL, bunk, 'cot', x, y0 + 2.4, N, 'lie', { at: { x, y: y0 + 2.4 } }));
        prop(sim, PL, 'cot', x, y1 - 2.4, .8, 1.9, .45, { room: bunk, face: N }); cots.push(station(PL, bunk, 'cot', x, y1 - 2.4, SO, 'lie', { at: { x, y: y1 - 2.4 } }));
      }
      decor(PL, 'sign', x0 + 6.1, y1 + .25, { text: label.toUpperCase(), face: SO });
      L.rooms[bunk] = { key: bunk, coy, n: 0, for: 'headquarters', x0: xm, y0, x1, y1, door: { x: x0 + 4.5, y: y1 }, doors: [{ x: x0 + 4.5, y: y1 }], cots: ids(cots), mess: [] };
      return ids(desks);
    };
    for (const [coy, y0, name, plats, nums] of Ln.rows         ) {
      const lo = coy === 'HQ' ? 'h' : String(coy).toLowerCase();
      const rooms = [0, 1, 2].map((i) => hut('ln_' + lo + (i + 1), coy === 'HQ' ? plats[i] : name + ', ' + plats[i], Ln.x0 + i * (HW + Ln.gap), y0, coy, nums[i], Ln.whom[coy][i]));
      const ox = Ln.x0 + 3 * (HW + Ln.gap);
      const desks = office('ln_' + lo + 'off', 'ln_' + lo + 'bunk', coy === 'HQ' ? 'Battalion headquarters' : name + ' office', ox, y0, coy);
      L.companies.push({ key: coy, label: name, office: 'ln_' + lo + 'off', bunk: 'ln_' + lo + 'bunk', desks, rooms });
    }

    /* The battalion's cookhouse: the kitchen, and a dining hall of 32 tables of four, end to end in four long rows
       with the aisles between them. Between kitchen and hall the servery: an opening five metres wide with the
       hotplate across it, cooks on one side and the queue on the other. */
    {
      const Ck = CT.cookhouse, x0 = Ck.x0, y0 = Ck.y0, kx = x0 + Ck.kitchen, x1 = kx + Ck.dining, y1 = y0 + Ck.d, sy = y0 + Ck.d / 2;
      raise(sim, PL, {
        key: 'bncookhouse', label: 'Battalion cookhouse', x0, y0, x1, y1, kind: 'office', material: 'brick',
        rooms: [['bnkitchen', 'Battalion kitchen', x0, y0, kx, y1], ['bndining', 'Battalion dining hall', kx, y0, x1, y1, 'hall']],
        doors: [['h', y0, x0 + 6], ['h', y0, kx + 8, 1.6], ['h', y0, kx + 22, 1.6], ['h', y1, kx + 15, 1.6], ['v', kx, sy, 5]],
      }, rnd);
      const ranges        = [], serve        = [], hot        = [], dine        = [];
      for (let i = 0; i < 6; i++) { const y = y0 + 3 + i * 3; prop(sim, PL, 'range', x0 + 1.2, y, .8, 1.8, .92, { room: 'bnkitchen', face: W }); ranges.push(station(PL, 'bnkitchen', 'range', x0 + 2.25, y, W, 'work')); }
      for (const y of [y0 + 6, y0 + 16]) { prop(sim, PL, 'table', x0 + 6.5, y, 1, 2.4, .9, { room: 'bnkitchen' }); ranges.push(station(PL, 'bnkitchen', 'range', x0 + 5.4, y, E, 'work')); }
      prop(sim, PL, 'counter', kx, sy, .7, 4.6, 1.05, { room: 'bndining' });
      for (const dy of [-1.5, 0, 1.5]) {
        serve.push(station(PL, 'bnkitchen', 'serve', kx - 1, sy + dy, E, 'work', { at: { x: kx, y: sy + dy } }));
        hot.push(station(PL, 'bndining', 'hotplate', kx + 1, sy + dy, W, 'stand', { at: { x: kx, y: sy + dy } }));
      }
      for (let j = 0; j < Ck.tables[1]; j++) for (let i = 0; i < Ck.tables[0]; i++) {
        const x = kx + 5.5 + i * 3, y = y0 + 4.5 + j * 4.4;
        prop(sim, PL, 'table', x, y, 2.4, .9, .75, { room: 'bndining' });
        for (const dx of [-.6, .6]) for (const [dy, f] of [[-.85, SO], [.85, N]]) { decor(PL, 'stool', x + dx, y + dy, {}); dine.push(station(PL, 'bndining', 'dine', x + dx, y + dy, f, 'eat', { at: { x: x + dx, y } })); }
      }
      decor(PL, 'sign', kx + 9.6, y0 - .25, { text: 'COOKHOUSE', face: N });
      L.cookhouse = { kitchen: 'bnkitchen', dining: 'bndining', seats: dine.length, sittings: Ck.sittings, doors: [{ x: kx + 8, y: y0 }, { x: kx + 22, y: y0 }, { x: kx + 15, y: y1 }],
        ranges: ids(ranges), serve: ids(serve), hotplate: ids(hot), dine: ids(dine) };
    }
    /* The battalion's square, its flag, and where each company falls in: in column of companies facing the flag,
       three ranks, the right-hand man of the front rank first. */
    {
      const Sq = CT.square, xm = (Sq.x0 + Sq.x1) / 2;
      hard(Sq.x0, Sq.y0, Sq.x1, Sq.y1);
      area(PL, 'bnsquare', 'Battalion square', Sq.x0, Sq.y0, Sq.x1, Sq.y1, 'square');
      decor(PL, 'flag', xm, Sq.y0 - 2, { h: 9 });
      const taker = station(PL, 'bnsquare', 'instructor', xm, Sq.y0 + 2, SO, 'stand');
      const parade = Object.keys(Sq.files).map((coy        , c        ) => {
        const files = Sq.files[coy], st        = [], y = Sq.first + c * Sq.pitch;
        for (let r = 0; r < Sq.ranks; r++) for (let f = 0; f < files; f++) st.push(station(PL, 'bnsquare', 'rank', xm + (files - 1) * Sq.file / 2 - f * Sq.file, y + r * Sq.rank, N, 'attention', { coy, rank: r, file: f }));
        return { coy, ranks: Sq.ranks, files, stations: ids(st) };
      });
      L.square = { room: 'bnsquare', x0: Sq.x0, y0: Sq.y0, x1: Sq.x1, y1: Sq.y1, flag: { x: xm, y: Sq.y0 - 2 }, taker: taker.id, parade };
    }
    /* The camp road, from the gate road west to the range gate; the lines' road north off it; the range road on
       from the gate to behind the 300 m firing point. */
    const CR = CT.campRoad, Rg = CT.range;
    L.roads.camp = way([[CR.x1, CR.y], [CR.x0, CR.y]], 6);
    L.roads.lines = way([[Ln.road.x, CR.y], [Ln.road.x, Ln.road.y0]], 6);
    L.roads.range = way([[CR.x0, CR.y], [Rg.road.x, CR.y], [Rg.road.x, Rg.road.y1]], 5);
    flood(Ln.road.x - 5, 901, W); flood(Ln.road.x - 5, 950, W);

    /* ==== 3: THE ARMOURY ========================================================================================== */

    {
      const Ar = CT.armoury, x0 = Ar.x0, y0 = Ar.y0, x1 = x0 + Ar.bay * Ar.coys.length, y1 = y0 + Ar.d, ys = y1 - Ar.strip;
      const keys = Ar.coys.map((c        ) => 'arm' + (c === 'HQ' ? 'H' : c));
      /* The hatches are the generator's own windows. The kit puts a window every `windowEvery` metres from two metres
         in along each outside face of a room that is not blind: the bays are blind, the strip's ends are too short
         to take one, and along its south face nine metres apart is one before each bay. */
      const b = raise(sim, PL, {
        key: 'armoury', label: 'Armoury', x0, y0, x1, y1, kind: 'office', material: 'brick',
        rooms: [...keys.map((key        , k        ) => [key, 'Armoury: ' + Ar.coys[k] + (Ar.coys[k] === 'HQ' ? ' Company and support weapons' : ' Company') + ' racks', x0 + k * Ar.bay, y0, x0 + (k + 1) * Ar.bay, ys]),
          ['armissue', 'Armoury: the issue counter', x0, ys, x1, y1]],
        doors: [...keys.map((_        , k        ) => ['h', ys, x0 + k * Ar.bay + 6.5]), ['v', x0, ys + 1.5]],
        blind: keys, windowEvery: Ar.bay,
      }, rnd);
      /* (a man is reported in the first area that holds him, places.js placeReport: so the post's own ground and the
         unloading bay's are named before the wider ground in front of the hatches) */
      const Po = Ar.post;
      area(PL, 'armpost', 'The armoury post', Po.x - 5, Po.y - 4, Po.x + 5, Po.y + 5, 'gate');
      area(PL, 'armunload', 'Armoury: the unloading bay', x0 - 5, y0 + 2, x0, ys, 'outside');
      area(PL, 'armfront', 'Armoury: the hatches', x0 - 14, y1, x1 + 4, CR.y - 4, 'outside');
      const A      = L.armoury = { building: b.id, room: 'armissue', front: 'armfront', door: { x: x0, y: ys + 1.5 }, verandah: { x0, y0: y1, x1, y1: y1 + 3 }, bays: [], hatches: [], racks: [], unload: [], post: -1 };
      keys.forEach((key        , k        ) => {
        const bx = x0 + k * Ar.bay, coy = Ar.coys[k];
        A.bays.push({ k, coy, room: key, door: { x: bx + 6.5, y: ys } });
        [1.2, 3.6, 6].forEach((dy, i) => {
          const x = bx + 4, y = y0 + dy, o = prop(sim, PL, 'armsrack', x, y, 6, .6, 1.8, { room: key, material: 'steel' });
          const s = station(PL, key, 'rack', x, y + .95, N, 'work', { at: { x, y }, rack: coy + (i + 1) });
          A.racks.push({ id: coy + (i + 1), coy, bay: k, k: i, x, y, w: 6, d: .6, prop: o.id, station: s.id, holds: Ar.rackHolds });
        });
      });
      const hatches = (b.windows || []).filter((w     ) => w.axis === 'h' && Math.abs(w.y - y1) < .01).sort((p     , q     ) => p.x - q.x);
      hatches.forEach((w     , k        ) => {
        const coy = Ar.coys[k] || 'HQ';
        /* a hatch is barred: a rifle is passed through it and a man does not climb through it. The battle has the
           word for that already (o.noCross, which traverse.js will not make a crossing of: a roof's edge, a quay's
           coping), so the wall under each sill carries it; `barred` is for whoever draws the bars. */
        for (const o of sim.objects) if (o.building === b.id && !(o.z > 0) && o.h < 1.6 && Math.abs(o.y - y1) < .5 && Math.abs(o.x - w.x) < (w.w || 1.3) / 2 + .05) { o.noCross = true; o.barred = true; }
        const inside = station(PL, 'armissue', 'issue', w.x, y1 - .8, SO, 'stand', { hatch: k, at: { x: w.x, y: y1 } });
        const outside = station(PL, 'armfront', 'hatch', w.x, y1 + .9, N, 'stand', { hatch: k, at: { x: w.x, y: y1 } });
        A.hatches.push({ k, coy, x: w.x, y: y1, inside: inside.id, outside: outside.id, queue: { x: w.x, y: y1 + 1.8, dx: 0, dy: .9, n: Ar.queue } });
      });
      /* the verandah: a roof over the hatches on five posts, each between two queues. Its slab begins at the wall's
         outer face (the wall is half a metre of brick about its line), not inside the brick. */
      const ver = prop(sim, PL, 'verandah', (x0 + x1) / 2, y1 + 1.625, x1 - x0, 2.75, .15, { z: 2.6, material: 'wood', hp: 120 }); ver.part = 'roof';
      for (const x of [x0 + .5, ...keys.map((_        , k        ) => x0 + k * Ar.bay + 6.5)]) prop(sim, PL, 'post', x, y1 + 2.9, .15, .15, 2.6, {});
      decor(PL, 'sign', (x0 + x1) / 2 + 2.3, y1 + .25, { text: 'ARMOURY', face: SO });
      /* the unloading bay by the door: a man clears his weapon into sand before it goes over the counter. The sand is
         against the armoury's own blind west wall and he faces it, so a round let go there has 1.2 m of sand and then
         the brick in front of it; it does not face the camp road (25 m off) or the way to the compound's gate. */
      sandbags(x0 - .85, y0 + 5.2, 1.2, 3.2, .9);
      for (const dy of [-.8, .8]) A.unload.push(station(PL, 'armunload', 'unload', x0 - 2.5, y0 + 5.2 + dy, E, 'stand', { armed: true, at: { x: x0 - .85, y: y0 + 5.2 + dy } }).id);
      /* its armed post, where the door and all four hatches are in sight */
      sandbags(Po.x, Po.y + 1.7, 2.2, 1.4);
      A.post = station(PL, 'armpost', 'post', Po.x, Po.y, -Math.PI / 4, 'sentry', { armed: true }).id;
      flood(x1 + 2, y1 + 5, W);
    }

    /* ==== 4: THE AMMUNITION POINT ================================================================================= */

    {
      const Am = CT.ammo, y = Am.y, xa = Am.xs[0] - Am.pitch / 2, xb = Am.xs[Am.xs.length - 1] + Am.pitch / 2;
      const berm = (bx        , by        , w        , d        ) => { const o = prop(sim, PL, 'bund', bx, by, w, d, Am.traverse, { material: 'sand', hp: 3000 }); o.bund = true; return o; };
      /* the side traverses, and the back traverse on the NORTH side: the bays open south, to the wire, with earth
         between the stacks and everything anybody lives or works in */
      for (let k = 0; k <= Am.xs.length; k++) berm(xa + k * Am.pitch, y, 2.4, 12);
      berm((xa + xb) / 2, y - 7.2, xb - xa + 2.4, 2.4);
      const Wm = Am.wire, gx = Am.trackIn, ox = Am.trackOut, gy = Wm.y0, hg = Am.gateW / 2;
      const ay0 = y + Am.apron[0], ay1 = y + Am.apron[1], ly = (ay0 + ay1) / 2;
      hard(gx - 5, ay0, ox + 5, ay1);
      /* (the gate's ground is named before the point's, which holds it: see the armoury's post) */
      area(PL, 'ammogate', 'The ammunition point\'s gate', gx - 6, gy - 6, gx + 10, gy + 6, 'gate');
      area(PL, 'ammopoint', 'The ammunition point', Wm.x0, Wm.y0, Wm.x1, Wm.y1, 'dump');
      /* its track, one way: off the camp road, in by the west gate, east along the apron past the mouths of the bays
         (she loads there, on the apron's middle line), out by the east gate and back to the road. The two corners
         are bends of `bend` metres' radius in three chords, as a track is laid: a lorry turns in about five metres
         (vehicle-drive.js: 0.72 rad/s) and holds her speed round ten, which was 3 and 6 s off the two legs when
         driven (design-work/muster fg-drive.cjs). It does not spare her the battle's own second and a half of backing:
         that comes about every 4.5 rad of turning a route has added up (its three-point rule), wherever on the route
         that falls, at a square corner or a bend alike. */
      const rb = Am.bend, arc = (cx        , cy        , a0        , a1        ) => [1, 2].map((k) => { const a = (a0 + (a1 - a0) * k / 3) * DEG; return [+(cx + Math.cos(a) * rb).toFixed(2), +(cy + Math.sin(a) * rb).toFixed(2)]; });
      L.roads.ammo = way([[gx, CR.y], [gx, ly - rb], ...arc(gx + rb, ly - rb, 180, 90), [gx + rb, ly], [ox - rb, ly], ...arc(ox - rb, ly - rb, 90, 0), [ox, ly - rb], [ox, CR.y]], 5);
      const M      = L.ammo = { Q: Am.Q, ibd: CT.inhabitedDistance(Am.Q), roadD: CT.roadDistance(Am.Q), store: { x0: xa - 1.2, y0: y - 8.4, x1: xb + 1.2, y1: y + 6 },
        natures: Am.natures.map((n     ) => ({ ...n })), bays: [], open: 's',
        apron: { x0: gx - 5, y0: ay0, x1: ox + 5, y1: ay1 }, load: { x: (xa + xb) / 2, y: ly, angle: E }, gate: { x: gx, y: gy }, gateOut: { x: ox, y: gy }, post: -1 };
      Am.xs.forEach((x        , k        ) => {
        const nat = Am.natures[k];
        prop(sim, PL, 'table', x, y + 3.5, 2.4, .9, .9, { room: 'ammopoint' });
        const issue = station(PL, 'ammopoint', 'ammoissue', x, y + 2.4, SO, 'stand', { bay: k, at: { x, y: y + 3.5 } });
        const draw = [-.6, .6].map((dx) => station(PL, 'ammopoint', 'ammodraw', x + dx, y + 4.45, N, 'stand', { bay: k, at: { x: x + dx, y: y + 3.5 } }));
        const crates = [[-3.5, 3], [0, 3.6], [3.5, 3]].map(([dx, dy]) => { const o = prop(sim, PL, 'crate', x + dx, y - dy, 1.6, 1.2, 1.1, { room: 'ammopoint', tag: 'ammo:' + nat.key }); o.ammo = nat.key; o.hd = nat.hd; return o.id; });
        const stack = station(PL, 'ammopoint', 'stack', x, y - 2, N, 'work', { bay: k, at: { x, y: y - 3.6 } });
        M.bays.push({ k, nature: nat.key, hd: nat.hd, Q: nat.Q, x, y, issue: issue.id, draw: ids(draw), stack: stack.id, crates });
      });
      /* its own wire, a gap at each gate, and the post inside the gate a lorry comes in by: north of the back
         traverse, which is between the sentry and the stacks */
      decor(PL, 'wire', 0, 0, { path: [[gx + hg, gy], [ox - hg, gy]] });
      decor(PL, 'wire', 0, 0, { path: [[ox + hg, gy], [Wm.x1, gy], [Wm.x1, Wm.y1], [Wm.x0, Wm.y1], [Wm.x0, gy], [gx - hg, gy]] });
      sandbags(gx + 7, gy + 3, 1.4, 2.2);
      M.post = station(PL, 'ammogate', 'post', gx + 5.2, gy + 3, N, 'sentry', { armed: true }).id;
    }

    /* ==== 5: THE YARD ============================================================================================= */

    {
      const Y = CT.yard, Pk = Y.park, La = Y.lanes, Fm = Y.form;
      hard(Y.x0, Y.y0, Y.x1, Y.y1);
      const lastLane = La.x0 + (La.n - 1) * La.pitch;
      /* in from the gate road by the entry road, behind the park; out of the park onto the feeder, in front of it;
         a lane from the feeder to the exit road; out by the exit road to the start point */
      L.roads.entry = way([[GX, Y.entryY], [Y.roadX1, Y.entryY]], 6);
      L.roads.feeder = way([[GX, Y.feederY], [Y.roadX1, Y.feederY]], 6);
      L.roads.exit = way([[lastLane + 6, Y.exitY], [GX, Y.exitY]], 6);
      L.roads.lanes = [];
      const Yd      = L.yard = { x0: Y.x0, y0: Y.y0, x1: Y.x1, y1: Y.y1, startPoint: { x: GX, y: Y.exitY }, park: [], lanes: [], chalks: [], movcon: null };
      /* the MT park: one row, every vehicle facing south */
      const kinds           = []; for (const [kind, n] of Pk.kinds         ) for (let k = 0; k < n; k++) kinds.push(kind);
      kinds.forEach((kind, i) => {
        const x = Pk.x0 + i * Pk.pitch;
        Yd.park.push({ i, x, y: Pk.y, angle: SO, kind });
        if (i) D({ k: 'marking', x: x - Pk.pitch / 2, y: Pk.y - 4.5, x2: x - Pk.pitch / 2, y2: Pk.y + 4.5, wd: .15, c: white });
      });
      area(PL, 'mtpark', 'MT park', Pk.x0 - 3, Pk.y - 6, Pk.x0 + (kinds.length - 1) * Pk.pitch + 3, Pk.y + 6, 'park');
      /* the marshalling lanes, and beside each slot the forming-up ground of its load */
      area(PL, 'lanes', 'Marshalling lanes', La.x0 - 4, Y.feederY + 6, lastLane + 7, Y.exitY - 4, 'yard');
      for (let k = 0; k < La.n; k++) {
        const x = La.x0 + k * La.pitch;
        L.roads.lanes.push(way([[x, Y.feederY], [x, Y.exitY]], 4));
        for (const dx of [-2, 2]) D({ k: 'marking', x: x + dx, y: La.head - (La.slots - 1) * La.slotPitch - 5, x2: x + dx, y2: La.head + 5, wd: .15, c: yellow });
        const slots        = [];
        for (let j = 0; j < La.slots; j++) {
          const y = La.head - j * La.slotPitch, form        = [];
          for (let r = 0; r < Fm.ranks; r++) for (let f = 0; f < Fm.files; f++)
            form.push(station(PL, 'lanes', 'formup', x + Fm.off + r * Fm.rank, y - (Fm.files - 1) * Fm.file / 2 + f * Fm.file, W, 'stand', { lane: k, slot: j, rank: r, file: f, armed: true }));
          slots.push({ j, x, y, angle: SO, form: ids(form) });
        }
        Yd.lanes.push({ k, x, entry: { x, y: Y.feederY }, head: { x, y: Y.exitY }, slots });
      }
      /* where the chalks for the helicopters assemble before they are called forward: two files of ten a chalk,
         facing east, the way they will go */
      const Ch = Y.chalks;
      area(PL, 'pzform', 'Chalks assembling', Ch.x0 - 3, Ch.y0 - 3, Ch.x0 + (Ch.n - 1) * Ch.pitch + 3, Ch.y0 + (Ch.men / 2 - 1) * Ch.file + 3, 'yard');
      for (let k = 0; k < Ch.n; k++) {
        const form        = [];
        for (let m = 0; m < Ch.men; m++) form.push(station(PL, 'pzform', 'chalkform', Ch.x0 + k * Ch.pitch + (m % 2 ? .6 : -.6), Ch.y0 + Math.floor(m / 2) * Ch.file, E, 'stand', { chalk: k, n: m, armed: true }));
        Yd.chalks.push({ k, form: ids(form) });
      }
      /* movement control, at the start point: the man who checks each vehicle out stands where the exit road meets
         the gate road */
      const Mc = Y.movcon;
      raise(sim, PL, { key: 'movcon', label: 'Movement control', x0: Mc.x0, y0: Mc.y0, x1: Mc.x1, y1: Mc.y1, kind: 'house', material: 'wood', rooms: [['movcon', 'Movement control', Mc.x0, Mc.y0, Mc.x1, Mc.y1]], doors: [['h', Mc.y1, Mc.x0 + 4]] }, rnd);
      const mcDesk = desk(sim, PL, 'movcon', Mc.x0 + 4, Mc.y0 + 1.15, N);
      area(PL, 'startpoint', 'The start point', GX + 4, Y.exitY - 9, Y.x0, Y.exitY + 6, 'gate');
      const control = station(PL, 'startpoint', 'control', GX + 6.5, Y.exitY - 4.2, SO, 'stand');
      D({ k: 'marking', x: GX + 8, y: Y.exitY - 3, x2: GX + 8, y2: Y.exitY + 3, wd: .3, c: white });
      decor(PL, 'sign', Mc.x0 + 5.6, Mc.y1 + .25, { text: 'MOVEMENT CONTROL', face: SO });
      Yd.movcon = { room: 'movcon', desk: mcDesk.id, control: control.id };
      area(PL, 'stagingyard', 'The yard', Y.x0, Y.y0, Y.x1, Y.y1, 'yard');
      /* floods at three corners; none at the north-east, which is under the casualty helicopter's way out */
      flood(Y.x0 + 2, Y.y0 + 2, Math.PI / 4); flood(Y.x0 + 2, Y.y1 - 2, -Math.PI / 4); flood(Y.x1 - 2, Y.y1 - 2, -3 * Math.PI / 4);
    }

    /* ==== 6: THE PICKUP ZONE ====================================================================================== */

    {
      const Pz = CT.pz, half = Pz.size / 2, C = Pz.chalk;
      const Ap = Pz.approach, last = Pz.n - 1;
      const Z      = L.pz = { size: Pz.size, pitch: Pz.pitch, disc: Pz.disc, approach: { ...Ap, from: Ap.from.slice(), bearing: { ...Ap.bearing } }, points: [], sock: null };
      area(PL, 'pz', 'The pickup zone', Pz.x0 - 26, Pz.y - 44, Pz.x0 + (Pz.n - 1) * Pz.pitch + 26, Pz.y + 30, 'pads');
      for (let i = 0; i < Pz.n; i++) {
        const x = Pz.x0 + i * Pz.pitch, y = Pz.y;
        hard(x - half, y - half, x + half, y + half);
        decor(PL, 'padmark', x, y, { s: Pz.size });
        /* the chalk line: two files north of the point, clear of the disc, and its line on the grass */
        const chalk        = [];
        for (let m = 0; m < C.men; m++) chalk.push(station(PL, 'pz', 'chalk', x + (m % 2 ? .65 : -.65), y - C.from - Math.floor(m / 2) * C.file, SO, 'kneel', { point: i, n: m, armed: true }));
        D({ k: 'marking', x, y: y - C.from + 1, x2: x, y2: y - C.from - (C.men / 2 - 1) * C.file - 1, wd: .2, c: white });
        /* the marshal stands ahead of her nose as she comes in from the south-east, 22 m from the point's centre
           (11 m outside her disc) and 20 m from the head of the chalk, facing her. (He stood south-east of the
           point when the way in was from the south: on the new way in that is under her.) */
        const marshal = station(PL, 'pz', 'marshal', x - Math.cos(Ap.bearing.se) * Pz.marshal, y - Math.sin(Ap.bearing.se) * Pz.marshal, Ap.bearing.se, 'stand', { point: i });
        /* her ways in and out: from the south-east to her own point; the east end's point from the east as well */
        Z.points.push({ id: 'P' + (i + 1), i, x, y, user: null, chalk: ids(chalk), marshal: marshal.id, approach: i === last ? [Ap.bearing.se, Ap.bearing.e] : [Ap.bearing.se] });
      }
      Z.sock = { x: Pz.x0 - 28, y: Pz.y - 40, h: 5 };
      F.socks.push({ ...Z.sock }); decor(PL, 'sockmast', Z.sock.x, Z.sock.y, { h: Z.sock.h });
    }

    /* ==== 7: THE RANGE ============================================================================================ */

    {
      const tx = Rg.targetX, lanesY           = []; for (let k = 0; k < Rg.lanes; k++) lanesY.push(Rg.y0 + k * Rg.pitch);
      const yLo = lanesY[0], yHi = lanesY[lanesY.length - 1], ym = (yLo + yHi) / 2;
      const R      = L.range = { axis: W, lanes: Rg.lanes, pitch: Rg.pitch, targetX: tx, lanesY, muzzle: Rg.muzzle, firing: [], targets: [], markers: [], mantlet: null, butt: null, hut: 'rangehut', table: -1, danger: [], flags: [] };
      /* the stop butt, the mantlet, the targets on their frames over the markers' gallery */
      const butt = prop(sim, PL, 'butts', Rg.butt.x, ym, Rg.butt.w, Rg.butt.d, Rg.butt.h, { material: 'sand', hp: 6000 });
      R.butt = { x: Rg.butt.x, y: ym, w: Rg.butt.w, d: Rg.butt.d, h: Rg.butt.h, prop: butt.id };
      const mant = prop(sim, PL, 'bund', Rg.mantlet.x, ym, Rg.mantlet.w, yHi - yLo + 8, Rg.mantlet.h, { material: 'sand', hp: 4000 }); mant.bund = true;
      R.mantlet = { x: Rg.mantlet.x, y: ym, w: Rg.mantlet.w, d: yHi - yLo + 8, h: Rg.mantlet.h, prop: mant.id };
      area(PL, 'rg_gallery', 'The markers\' gallery', tx - 2.5, yLo - 6, Rg.mantlet.x - Rg.mantlet.w / 2, yHi + 6, 'range');
      lanesY.forEach((y, k) => {
        /* a frame's two legs stand in the gallery; the target is the board between their tops */
        for (const dy of [-.45, .45]) prop(sim, PL, 'post', tx, y + dy, .08, .08, Rg.targetZ, {});
        const o = prop(sim, PL, 'target', tx, y, .1, .8, Rg.targetH, { z: Rg.targetZ, tag: 'range:' + k }); o.rangeLane = k;
        R.targets.push({ lane: k, x: tx, y, z: Rg.targetZ, h: Rg.targetH, prop: o.id });
        R.markers.push(station(PL, 'rg_gallery', 'marker', tx + 1.1, y, E, 'stand', { lane: k }).id);
      });
      /* the firing points: a line across the lanes, twelve places prone, the next detail ten metres behind, three
         coaches */
      for (const dist of Rg.dists) {
        const x = tx + dist, key = 'rg_fp' + dist;
        area(PL, key, 'The ' + dist + ' m firing point', x - 3, yLo - 3, x + 13, yHi + 3, 'range');
        D({ k: 'marking', x: x - 1.2, y: yLo - 2, x2: x - 1.2, y2: yHi + 2, wd: .2, c: white });
        const st = lanesY.map((y, k) => station(PL, key, 'firing', x, y, W, 'prone', { armed: true, lane: k, dist }));
        const wait = lanesY.map((y, k) => station(PL, key, 'wait', x + 10, y, W, 'stand', { armed: true, lane: k, dist }));
        const coach = [1.5, 5.5, 9.5].map((k) => station(PL, key, 'instructor', x + 3, Rg.y0 + k * Rg.pitch, W, 'stand', { dist }));
        R.firing.push({ dist, x, room: key, stations: ids(st), wait: ids(wait), coach: ids(coach) });
      }
      /* the hut behind the 300 m point, and the table outside it where a detail draws its rounds */
      const H = Rg.hut;
      raise(sim, PL, { key: 'rangehut', label: 'Range hut', x0: H.x0, y0: H.y0, x1: H.x1, y1: H.y1, kind: 'house', material: 'wood', rooms: [['rangehut', 'Range hut', H.x0, H.y0, H.x1, H.y1]], doors: [['v', H.x1, H.y0 + 4]] }, rnd);
      desk(sim, PL, 'rangehut', H.x0 + 4, H.y0 + 1.15, N);
      prop(sim, PL, 'table', H.x1 + 6, H.y1 + 3, 2.4, .9, .9, {});
      area(PL, 'rg_range', 'The range', Rg.butt.x - Rg.butt.w / 2 - 4, yLo - 14, Rg.road.x + 6, yHi + 14, 'range');
      R.table = station(PL, 'rg_range', 'rangetable', H.x1 + 6, H.y1 + 4.1, N, 'stand', { at: { x: H.x1 + 6, y: H.y1 + 3 } }).id;
      /* the poles the red flags are flown from while it fires: one at each flank of the butt, one at the hut */
      for (const [x, y] of [[Rg.butt.x, ym - Rg.butt.d / 2 - 4], [Rg.butt.x, ym + Rg.butt.d / 2 + 4], [H.x1 + 12, H.y0 - 3]]) { const o = prop(sim, PL, 'post', x, y, .12, .12, Rg.flag, { tag: 'rangeflag' }); R.flags.push({ x, y, h: Rg.flag, prop: o.id }); }
      /* the danger area: from the 300 m firing point, outside the flank lanes, opening to the map's west edge */
      const fx = tx + Rg.dists[Rg.dists.length - 1], open = fx * Math.tan(Rg.fan);
      R.danger = [[fx, yLo - Rg.flank], [0, yLo - Rg.flank - open], [0, yHi + Rg.flank + open], [fx, yHi + Rg.flank]];
    }

    /* ==== 8: THE WIRE, ITS GATES, TOWERS AND STAND-TO POSITIONS =================================================== */

    {
      const Wr = CT.wire, x0 = Wr.x0, y0 = Wr.y0, x1 = Wr.x1, y1 = Wr.y1, sw = Wr.strip;
      const Wi      = L.wire = { x0, y0, x1, y1, h: Wr.h, inset: Wr.inset, laid: false, arc: Wr.arc, wall: Wr.wall, runs: [], gates: [], towers: [], standto: [] };
      const gate = (key        ) => CT.gates.find((g     ) => g.key === key);
      const gs = gate('outergate'), gn = gate('northgate'), gw = gate('rangegate');
      /* the wire between its gates, drawn (see NOT YET AN OBSTACLE in the header) */
      Wi.runs = [
        [[gs.x + gs.w / 2, y1], [x1, y1], [x1, y0], [gn.x + gn.w / 2, y0]],
        [[gn.x - gn.w / 2, y0], [x0, y0], [x0, gw.y - gw.w / 2]],
        [[x0, gw.y + gw.w / 2], [x0, y1], [gs.x - gs.w / 2, y1]],
      ];
      for (const path of Wi.runs) decor(PL, 'wire', 0, 0, { path: path.map((p          ) => [p[0], p[1]]) });
      /* each gate: a barrier across its road and a sandbagged post beside it, inside the wire */
      const post = (g     , bx        , by        , bw        , bd        , px        , py        , face        , barrier     ) => {
        area(PL, g.key, g.label, g.x - 12, g.y - 12, g.x + 12, g.y + 12, 'gate');
        decor(PL, 'barrier', barrier.x, barrier.y, { w: barrier.w, turn: !!barrier.turn });
        sandbags(bx, by, bw, bd);
        Wi.gates.push({ key: g.key, label: g.label, side: g.side, x: g.x, y: g.y, w: g.w, post: station(PL, g.key, 'post', px, py, face, 'sentry', { armed: true }).id });
      };
      post(gs, gs.x + 7.5, gs.y - 4, 1.4, 2.2, gs.x + 5.6, gs.y - 4, SO, { x: gs.x, y: gs.y - .8, w: 8.4 });
      post(gn, 1004, gn.y + 4, 1.4, 2.2, 1005.8, gn.y + 4, N, { x: 1010, y: gn.y + .8, w: 7.4 });
      post(gw, gw.x + 4, gw.y - 6.6, 2.2, 1.4, gw.x + 4, gw.y - 4.9, W, { x: gw.x + .8, y: gw.y, w: 7, turn: true });
      flood(gs.x - 8, gs.y - 6, SO);
      /* the ground just inside each side of the wire, which its towers and stand-to positions are posted by */
      const side      = { n: 'wire_n', s: 'wire_s', e: 'wire_e', w: 'wire_w' };
      area(PL, side.n, 'The north wire', x0, y0, x1, y0 + sw, 'outside'); area(PL, side.s, 'The south wire', x0, y1 - sw, x1, y1, 'outside');
      area(PL, side.w, 'The west wire', x0, y0 + sw, x0 + sw, y1 - sw, 'outside'); area(PL, side.e, 'The east wire', x1 - sw, y0 + sw, x1, y1 - sw, 'outside');
      /* the watch towers: a boarded floor six metres up on four legs, a roof over it, stood three metres inside the
         wire; the sentry is DRAWN on it as a controller is drawn in the cab (station.z, places.js placeFollow), and
         to the battle he stands on the ground between its legs: `raised: false` (see NOT YET RAISED in the header) */
      const T = CT.tower, leg = T.s / 2 - .1;
      CT.towers.forEach(([wx, wy]          , k        ) => {
        const ox = wx <= x0 ? 1 : wx >= x1 ? -1 : 0, oy = wy <= y0 ? 1 : wy >= y1 ? -1 : 0;
        const x = wx + ox * T.in, y = wy + oy * T.in, face = Math.atan2(-oy, -ox), room = side[oy > 0 ? 'n' : oy < 0 ? 's' : ox > 0 ? 'w' : 'e'];
        for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          prop(sim, PL, 'post', x + dx * leg, y + dy * leg, .2, .2, T.floor, {});
          prop(sim, PL, 'post', x + dx * leg, y + dy * leg, .1, .1, T.roof - .15 - T.floor - T.wall, { z: T.floor + T.wall });
        }
        const box = prop(sim, PL, 'watchtower', x, y, T.s, T.s, T.wall, { z: T.floor, material: 'wood', hp: 300, face }); box.part = 'box'; box.towerH = T.floor;
        const roof = prop(sim, PL, 'watchtower', x, y, T.s + .6, T.s + .6, .15, { z: T.roof - .15, material: 'wood', hp: 120, face }); roof.part = 'roof'; roof.towerH = T.floor;
        const s = station(PL, room, 'tower', x, y, face, 'sentry', { z: T.floor, tower: k, armed: true });
        Wi.towers.push({ k, x, y, z: T.floor, raised: false, face, room, station: s.id });
      });
      /* the stand-to positions: a sandbag wall to the front with a wing at each end, three men kneeling behind it;
         at a corner two walls, one to each side. The wall is 0.9 m: a kneeling man's eye and his muzzle are both
         1.1 m times his stature over the standard man's (operations.js sight, muzzleAt), which for a soldier of
         1.52 m is 0.96 m. (At 1.1 m, as first laid, every man of the standard height or less knelt behind his own
         wall seeing nothing and able to fire at nothing.) The arc is 60 degrees either side of the way the
         position faces; its two ends are given in -pi..pi, so a position facing west has from > to. */
      const OUT      = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }, wall = Wr.wall;
      const wrap = (a        ) => Math.atan2(Math.sin(a), Math.cos(a));
      CT.standto.forEach(([x, y, sd, sector]       , k        ) => {
        const st        = [], corner = sd.length === 2, room = side[sd[0]];
        let face        ;
        if (!corner) {
          const [nx, ny] = OUT[sd], tx = -ny, ty = nx, wide = !!ny;
          face = Math.atan2(ny, nx);
          sandbags(x + nx * .9, y + ny * .9, wide ? 3.2 : .6, wide ? .6 : 3.2, wall);
          for (const e of [-1.9, 1.9]) sandbags(x + tx * e + nx * .15, y + ty * e + ny * .15, wide ? .6 : 1.5, wide ? 1.5 : .6, wall);
          for (const e of [-1, 0, 1]) st.push(station(PL, room, 'standto', x + tx * e, y + ty * e, face, 'kneel', { pos: k, armed: true, at: { x: x + nx * .9, y: y + ny * .9 } }));
        } else {
          const sy = OUT[sd[0]][1], sx = OUT[sd[1]][0];
          face = Math.atan2(sy, sx);
          /* (the two walls meet at the corner and neither stands in the other) */
          sandbags(x - sx * .75, y + sy * .9, 2.7, .6, wall); sandbags(x + sx * .9, y - sy * .45, .6, 3.3, wall);
          st.push(station(PL, room, 'standto', x - sx, y, Math.atan2(sy, 0), 'kneel', { pos: k, armed: true }));
          st.push(station(PL, room, 'standto', x, y - sy, Math.atan2(0, sx), 'kneel', { pos: k, armed: true }));
          st.push(station(PL, room, 'standto', x - sx * .1, y - sy * .1, face, 'kneel', { pos: k, armed: true }));
        }
        Wi.standto.push({ k, x, y, face, arc: [wrap(face - Wr.arc), wrap(face + Wr.arc)], side: sd, corner, sector, kind: corner ? 'gun' : 'rifle', room, stations: ids(st) });
      });
      /* the way round inside the wire, for whoever walks it */
      PL.routes.outerwire = [[x0 + 8, y0 + 8], [gn.x - 14, y0 + 8], [x1 - 8, y0 + 8], [x1 - 8, y1 - 8], [gs.x + 14, y1 - 8], [x0 + 8, y1 - 8], [x0 + 8, gw.y + 12]].map(([x, y]) => ({ x, y }));
    }

    /* ==== 1: THE CASUALTY CORRIDOR, AND THE TREES ================================================================= */

    L.casualty = { half: CT.casualty.half, low: CT.casualty.low, legs: CT.casualtyLegs().map(([p, q]            ) => [[p[0], p[1]], [q[0], q[1]]]) };
    /* Groves off the new ground: inside the wire and for fifty metres outside it (its field of fire), and off the
       range's lanes, butt, hut and road. The compound's own trees, inside its wall, stay. (A grove elsewhere in the
       danger area stays too: a round does not mind a tree.) */
    {
      const Wr = CT.wire, Cp = PL.compound || { x0: 760, y0: 880, x1: 920, y1: 1000 };
      const hits = (z     , x0        , y0        , x1        , y1        , m        ) => z.x > x0 - m - z.r && z.x < x1 + m + z.r && z.y > y0 - m - z.r && z.y < y1 + m + z.r;
      L.groves = [];
      for (let i = sim.zones.length - 1; i >= 0; i--) {
        const z = sim.zones[i];
        if (z.type !== 'grove' || z.x > Cp.x0 && z.x < Cp.x1 && z.y > Cp.y0 && z.y < Cp.y1) continue;
        if (hits(z, Wr.x0, Wr.y0, Wr.x1, Wr.y1, Wr.clear) || hits(z, Rg.butt.x - Rg.butt.w / 2, Rg.y0, Rg.hut.x1 + 30, Rg.y0 + (Rg.lanes - 1) * Rg.pitch, 14) || hits(z, Rg.road.x, CT.campRoad.y, CT.wire.x0, Rg.road.y1, 8)) {
          L.groves.push({ x: z.x, y: z.y, r: z.r }); sim.zones.splice(i, 1);
        }
      }
    }

    /* ==== 9: BY ROAD, AND ON FOOT ================================================================================= */

    /* The gate road and the compound's own spine are one road through the main gate, and the battle's road net did
       not know it: the two are laid end over end with a metre of overlap, and the net joins roads where they cross
       or where one's end stops short at the other's kerb (police-cars.js roadGraph), not where one's end lies ON
       the other. So nothing could be routed between the gate road (the yard, the camp, the way out of the map) and
       everything north of the main gate (the compound's park, the east gate, the north road, the field road, the
       dump): the base's own lorry from the railhead, sent to the dump, was driven in a straight line across the
       yard, a landing point's chalk and the wire, and out to the gate past the start point's control. A metre of
       road from the one's end to the other's gives the net the node the two share. (It belongs with the roads
       themselves, places.js or airbase.ts; it is here because the ground is what made the straight line matter.) */
    {
      const gr = L.gateRoad;
      const spine = sim.roads.slice(0, road0).find((r     ) => !r.field && r.points.length === 2 && r.points.every((p          ) => Math.abs(p[0] - GX) < .01)
        && r.points.some((p          ) => p[1] > gr.y0 && p[1] - gr.y0 <= 3) && r.points.some((p          ) => p[1] < gr.y0));
      const end = spine && spine.points.find((p          ) => p[1] > gr.y0);
      L.roads.join = end ? way([[GX, end[1]], [GX, gr.y0]], gr.w) : [];
    }
    /* The flight line's gate post (airbase.ts, at y 700) stands eight metres south of the flight line's precinct and
       so in none; and a man bound for a point in no precinct is given the shortest way out of his own, whatever it
       leads to, and then a straight line (places.js placePath). Before this ground that was the path beside the north
       road; with the cantonment's short ways it was the way by the casualty pad and then 243 m across country and
       over the wire. The flight line's precinct is carried south far enough to take its own gate in (this raise's
       copy of it: the airfield's model is not touched), which makes the post a place the route-finder reaches like
       any other. (It belongs in airbase.ts, AB.precincts, y1 692 > 706; once it is there this does nothing.) */
    {
      const fl = (PL.precincts || []).find((p     ) => p.key === 'flightline'), gate = PL.rooms.fieldgate;
      if (fl && gate) for (const s of PL.stations) if (s.room === 'fieldgate' && s.x >= fl.x0 && s.x <= fl.x1 && s.y > fl.y1 && s.y - fl.y1 < 20) fl.y1 = Math.ceil(s.y) + 6;
    }

    /* every new hard surface as a record the page draws crisp (as airbase.ts does for those laid before it) */
    for (const rd of sim.roads.slice(road0)) if (rd.place) decor(PL, 'hardstand', rd.points[0][0], rd.points[0][1], { pts: rd.points.map((q          ) => [q[0], q[1]]), w: rd.width, surface: rd.surface || 'asphalt' });
    PL.precincts = (PL.precincts || []).concat(CT.precincts.map((p     ) => ({ ...p })));
    PL.links = (PL.links || []).concat(CT.linksOnFoot.map((l     ) => ({ a: l.a, b: l.b, points: l.points.concat(l.then ? CT.tails[l.then] : []).map(([x, y]          ) => ({ x, y })) })));
    L.precincts = CT.precincts.map((p     ) => p.key);
    L.count = { object: sim.objects.length - L.first.object, station: PL.stations.length - L.first.station, road: sim.roads.length - L.first.road, building: sim.buildings.length - L.first.building };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

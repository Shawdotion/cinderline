/* GENERATED from src/towers.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* towers.ts (Towers, 7.190): the masts that stand over a country (the lattice towers and monopoles that carry its
   telephones' aerials, the guyed masts, now and then a broadcast mast) as things of the world, each lit as the rules of
   the place it stands in say, each fed from that place's mains, and each solid to whatever meets it.

     THE KINDS      'lattice3', a self-supporting three-legged lattice tower (40 to 90 m, EST); 'lattice4', four legs (60 to
                    150 m); 'guyed', a slim triangular lattice mast held by guys at levels some 40 m apart in three
                    directions, each to an anchor 60 to 80 % of its height out (90 to 300 m); 'monopole', a tapered steel
                    tube (25 to 45 m); 'monopine', the same dressed as a pine (20 to 35 m); 'broadcast', a tall guyed mast
                    (300 to 500 m), rare (EST: one to 2,500 km2, so some 50 km from the next). Each has its face (a lattice's
                    width at the foot and the top, a tube's diameters: EST, a self-supporter's foot about a tenth of its
                    height), its platform or mounts, three sectors of panel aerials with their radio units behind them, a
                    dish or two for the backhaul aimed at the nearest other tower, a GPS puck, an equipment shelter or
                    cabinets and a fenced compound (12 to 20 m square, more for the big ones), all from its kind and its
                    own hash.
     WHERE          towers belong to the world, not to a battle. A jittered grid of 2 km cells (EST) with four places a
                    cell, keyed by the world's own frame: the place's latitude and longitude when sim.atlas places the
                    battle (rows 2 km of latitude deep, each cut into columns 2 km wide at its own latitude), the battle's
                    own metres and seed when nothing places it; out to 20 km from the battle's middle, so that the lights
                    stand to the horizon (and no further: a 172 flown cross-country past 20 km flies beyond the last mast).
                    A place keeps its tower by what the ground there is as the world knows it: placed, by the place's land
                    as the atlas has it, inside the window as well as out (the sheet's cover and its towns; a land with no
                    sheet by its kind, EST), never by the window's, so that every battle at one place has one world round
                    it; with no place, inside the window by its own houses (buildings a hectare within some 300 m) and
                    beyond it by the window's country carried on. The kinds follow the ground: a town's are mostly
                    monopoles and dressed or short masts, open country's lattice towers and guyed masts (EST shares).
                    Inside the window a tower never stands on a road, a house, water, a work, a tree, a man or a vehicle or
                    the field's runway and its approaches: it is moved up to 40 m to clear ground, or this window has no
                    room for it (a window built to its own plan has room for none). Near a runway its height is held under
                    the airport's surfaces, as the masts near a real airfield are (14 CFR 77.19's horizontal and conical,
                    and within 3 nautical miles of a field with a runway over 3,200 ft 200 ft, 77.17(a)(2)'s obstruction
                    height held as a limit, EST; Annex 14's inner horizontal and conical); and where the FAA's rules are the
                    place's, most of the towers that would stand 190 to 260 ft are built just under 200 ft, where lighting
                    begins (EST: two in three). Every draw is the tower's own hash: placing them never moves the battle's
                    dice, and two battles at one place have the same towers at the same world points. A window's own ground
                    decides only whether it has room.
     THE RUNWAYS    whose surfaces hold the tops down and light the towers that rise through them: placed, the world's
                    (navaids.ts runways: Lunken's from its published ends, the place's own field about its reference point
                    on its own bearing and length), whichever battle asks; the battle's laid field is then its room only
                    (no tower on its strip or its approaches). With no place, the battle's own field and airbase. A tower in
                    the window is measured from the window's ground against the runway's; one beyond it, where the world has
                    no ground finer than a degree's, is taken to stand level with the runway it is near (EST), so that the
                    same tower is lit and cut the same in every battle at a place.
     LIT            by the place's rules. The FAA's (AC 70/7460-1M, as recalled) for a battle placed in the United States
                    (I69): a structure more than 200 ft over its ground is lit (14 CFR 77.9(a)), and a shorter one that
                    rises through an airport's notice surface (77.9(b): 100:1 for 20,000 ft from the nearest point of a
                    runway over 3,200 ft long, 50:1 for 10,000 ft from a shorter one). Its system by height and hash: up to
                    150 ft two L-810 steady red at the top; above, red (L-864 flashing beacons at the top and at levels no
                    more than 350 ft apart, flashing L-810s half way between, in step with them, and orange and white
                    paint), dual (an L-865 white beside each beacon by day and twilight, the red by night) or medium white
                    (L-865 alone); over 700 ft, high-intensity white (L-856) instead of medium white. ICAO Annex 14 (as
                    recalled) everywhere else and in a battle with no place: an object 150 m or more over its ground is an
                    obstacle (4.3.2), as is one that rises through an aerodrome's inner horizontal surface (45 m within 4
                    km); under 45 m low-intensity type B (steady red), above it medium-intensity type B (flashing red, with
                    low-intensity type B at every other level), type A (flashing white) or both, levels at most 52 m apart; the
                    tallest high-intensity type A by hash, levels 105 m apart. The paint: bands of aviation orange (or
                    ICAO's red) and white, seven to a structure, more for the tallest so that none is over 100 ft (30 m).
                    Intensities (candela, as recalled): L-810 32.5; L-864 2,000; L-865 20,000 by day and twilight, 2,000 by
                    night; L-856 270,000, 20,000, 2,000; ICAO LB 32, MB and MC 2,000, MA 20,000, 20,000, 2,000, HA 200,000,
                    20,000, 2,000. The red flashes 20 to 40 times a minute (the make's rate, by hash, 30 most often), the
                    white 40. On for 0.4 of its period at most a second (a red LED's, EST); a white flash 0.1 s (EST: an
                    LED medium white's, longer than a xenon strobe's millisecond). Every flashing light on one structure
                    flashes together: one phase a tower, by its hash, so a light is on or off by battle time alone.
     THE BEAM       each type's vertical pattern (EST, after the specifications' three degrees or more to half intensity,
                    little light under the horizontal): a Gaussian about its axis, its own half widths above and below,
                    held to a floor far off it. So a man under a beacon (its beam 80 degrees below him: elev -80) sees it at
                    1 % (20 cd of an L-864) and a pilot level with it sees all of it.
     THE PHOTOCELL  each system's mode (day, twilight, night) from the light at the tower: the battle's one reading of its
                    sky (CinderAirMen.battleLight where the battle is placed: the sun's and the moon's light on level ground
                    by their height through the sky's own cloud at the place and minute, cloud taking up to three quarters
                    of it; the same reading the eye's threshold has, light-seen.ts), the battle's own ambientLux() where it
                    is not. The cell faces the pole: the light on an upright face is taken as 0.396 of level ground's
                    (skylight.ts's even sky, gathered). The FAA's switching (as recalled): red on and white to twilight
                    below 35 foot-candles (377 lux), back above 58 (624); to night below 2 fc (21.5 lux), back above 5
                    (53.8). ICAO's by the sky's luminance, 500 and 50 cd/m2 (as recalled), the hysteresis a quarter either
                    way (EST), as lux on the cell: pi L on level ground, 0.396 of it upright. Each cell reads 15 % high or
                    low by its hash (EST), so neighbours do not all switch on the same second; a dark overcast evening
                    switches early.
     ADLS           (FAA only) newer red and dual towers may keep their night lights dark until an aircraft is inside their
                    volume, 3 nautical miles out and up to 1,000 ft over the top (as recalled), and lit until it has gone
                    and 30 s more (EST). OFF (TM.adls.on false): every lit tower burns its lights all night, as most still
                    do. Behind the switch a TEST BED NO PLAYER SEES, marked: one in five red and dual towers by hash (EST),
                    woken by a volume test on where every flying thing the battle has truly is, which a real ADLS cannot
                    know. The road: radar.ts's primary radar with the battle's Wings aeroplanes (sim.planes, the 172)
                    among its targets, and an 'adls' set at each such tower (some 0.05 ms a step each, as radar.ts costs a
                    set).
     POWER          a tower inside the window takes its mains from the battle's own grid (power.ts: the nearest pole within
                    150 m, live as that pole is, so a fault upstream takes the site), any other from the place's mains, on
                    unless S.settings.grid is 'down' (or the battle's own network is). Each site has a battery of 3 to 8
                    hours (EST) and some a generator (EST: four in five broadcast sites, a third of the open country's
                    lattice and guyed sites, few in towns) that starts 15 s after the mains goes and runs 24 to 72 hours on
                    its tank (EST). With all of it gone the lights go dark.
     SOLID          inside the window, as the battle's own structures: each leg (or the pole, or the mast) a stack of steel
                    boxes 8 m high leaning in as the leg does (as radar.ts lays its tower), the piers and guy anchors
                    concrete, the shelter concrete, cabinets steel, all drawnBy 'towers'; the compound's fence the battle's
                    own chain-link (build-kit's 'chain': wire's slow going, as every chain fence in the battle). For
                    aircraft, CinderTowers.hit: the mast or legs a tapered column, the platform and its aerials a short
                    drum at the top, a monopine's branches a drum, each guy its own strand (EHS by the mast's height, as
                    recalled: 9.5 to 25 mm) hanging below its chord by w L^2 / 8 T0 at its middle (T0 a tenth of the
                    strand's breaking strength, TIA-222's ten per cent, as recalled), as eight straight pieces through its
                    curve, the same pieces the drawing draws; through a grid of 256 m cells. The 172 (planes.ts) sweeps its
                    span, its fuselage and its tail through each step against them and, struck, goes on by its own forces
                    with nobody's hands on it until it is down; a jet (sim.aircraft) is a sphere of its half span swept
                    along its path, lost when it meets one (airframe.ts lose: its pilot goes, and it flies on adrift to the
                    ground); a helicopter's disc a flat drum swept along its path: the blade that meets a mast or a wire is
                    gone (rotors.ts rotorFail) and it falls.
     SEEN, AVOIDED  a tower is charted and seen: the rotor's reading of what stands near it (rotors.ts rotorTopNear) has every
                    tower's top and its guys' height along their runs, in the window or beyond it, so a helicopter keeps
                    above them and puts down clear of them (CinderTowers.topNear); a jet's low pass reads their tops with
                    the ground ahead (passes.ts aheadGround: CinderTowers.topAt).
     ITS STATE      engine system 'towers.state' every half second: the photocell, the ADLS, the power. A light's flash is
                    CinderTowers.lightOn(tw, L, t), a function of battle time alone, which the battle and the drawing share.

   sim.towers = [{ id, kind, x, y (battle metres: x east, y south), z0 (the ground under its foot), h, face0, face1, legs,
     guys: [{ z, ax, ay, az, bx, by }], platform: {z, r} | null, antennas: [{ kind, z, az (bearing, clockwise from north), r,
     off, w, h, d, tilt }], shelter, fence, crown, paint, rules, system, adls, lights: [{ z, type, count, flash, fpm, on }],
     phase, fpm, mode, lit, powered, far, lat, lon, cls, why, ... }]

     CinderTowers.place(sim)            the battle's towers (once; the engine does it at the first step)
     CinderTowers.make(sim, spec)       one tower {kind, x, y, h?, id?, far?, az0?, system?}, lit by the place's rules
                                        (a system asked for is used where the rules light it at all; not yet added)
     CinderTowers.add(sim, tw)          a tower into the battle: its grid, its solids if it is inside the window
     CinderTowers.lightOn(tw, L, t)     whether light L of tower tw shows at battle time t
     CinderTowers.intensity(tw, L, t?)  its candela in the tower's mode (0 if it is not showing; with t, its flash too)
     CinderTowers.beamOf(type, elev)    0..1, its vertical beam at elev degrees over its horizontal
     CinderTowers.lightAt(tw, L, k)     where the k-th fixture of level L is, battle metres
     CinderTowers.hit(sim, x, y, z, r)  what of a tower a sphere at a point strikes, or null
     CinderTowers.guyAt(tw, g, s, out?) a point of guy g, s from its mast's end (0) to its anchor (1), in its sag
     CinderTowers.topNear(sim, x, y, r) the tallest part of a tower within r of a point, m over the ground there (0: none)
     CinderTowers.topAt(sim, x, y, r)   the same as a battle z (-Infinity: none)
     CinderTowers.near(sim, x, y, R)    the towers standing within R of a point
     CinderTowers.skyLux(sim)           the sky's light on level ground at the battle, lux (the photocells' reading)
     CinderTowers.state(sim, dt)        one run of the state system

   S.towerModel.on false, or S.settings.towers 0: no towers. Every figure EST unless it names its source. */
(function (root     ) {
  'use strict';

  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation, DM = root.CinderDMath;
  if (!DM) return;
  const DEG = Math.PI / 180, TAU = Math.PI * 2, FT = 0.3048, NM = 1852, SQ3 = Math.sqrt(3), SQ2 = Math.SQRT2;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);

  const TM      = Sim.towerModel || (Sim.towerModel = {});
  if (TM.on === undefined) TM.on = true;
  { const L = Sim.livingSwitches || (Sim.livingSwitches = []); if (!L.includes('towerModel')) L.push('towerModel'); }
  TM.stats = TM.stats || { placed: 0, inside: 0, noRoom: 0, cut: 0, strikes: 0, battles: 0 };
  /* the battle's own fields this file hangs on it, declared with the rest (soldier-shape.ts battleShape: sim.js lays each
     out as the battle is made, so that the battle keeps one layout to the engine) */
  { const L = Sim.battleShape; if (Array.isArray(L)) for (const k of ['towers', '_towersPlaced', '_towerGrid', '_towerFrame', '_towerBins', '_towerRunways', '_towerSky', '_towerLog']) if (!L.includes(k)) L.push(k); }

  /* ---- the figures ------------------------------------------------------------------------------------------------ */

  /* The world's grid: its cell, the places a cell, how far out, the first year anything here stands (EST: the first tall
     radio masts) */
  TM.grid = Object.assign({ cell: 2000, slots: 4, reach: 20000, from: 1925 }, TM.grid || {});
  /* Towers a 2 km cell by what the ground is (EST: the United States' 140,000-odd macro towers, as recalled, spread by
     where people live; a town's free-standing ones some 0.4 a km2, the open country's one to 18 km2) */
  TM.density = Object.assign({ urban: 1.6, suburban: 0.7, village: 0.4, rural: 0.22, forest: 0.1, mountain: 0.15, water: 0 }, TM.density || {});
  /* a placed land with no sheet of its own: its country by its kind (EST: the County's, where I69 stands, Clermont County's
     farms, woods and Cincinnati's outer towns, some 180 people a km2, as recalled) */
  TM.lands = Object.assign({ county: 'village', vir: 'rural', oldcoast: 'rural', atolls: 'village', canal: 'rural', greenzone: 'rural' }, TM.lands || {});
  /* the broadcast masts' own coarser grid: a 25 km cell holds one a quarter of the time (EST: one to 2,500 km2) */
  TM.broadcast = Object.assign({ cell: 25000, p: 0.25 }, TM.broadcast || {});
  /* the kinds' shares by the ground (EST) */
  TM.mix = TM.mix || {
    urban: { monopole: 0.45, monopine: 0.15, lattice3: 0.25, lattice4: 0.10, guyed: 0.05 },
    suburban: { monopole: 0.35, monopine: 0.15, lattice3: 0.30, lattice4: 0.12, guyed: 0.08 },
    village: { monopole: 0.20, monopine: 0.05, lattice3: 0.40, lattice4: 0.15, guyed: 0.20 },
    rural: { monopole: 0.10, monopine: 0.02, lattice3: 0.33, lattice4: 0.25, guyed: 0.30 },
    forest: { monopole: 0.10, monopine: 0.02, lattice3: 0.33, lattice4: 0.25, guyed: 0.30 },
    mountain: { monopole: 0.05, monopine: 0, lattice3: 0.40, lattice4: 0.35, guyed: 0.20 },
  };
  /* Each kind (EST): its legs (0 for a tube), its height range and the skew of the draw toward the low end, its face at
     the foot (a share of its height, or metres and metres a metre of height) and at the top, a monopine's crown radius,
     the compound's side, its guys (a level every so many metres, anchors this share of the height out), what houses its
     radios, and the first year one stands */
  TM.kinds = TM.kinds || {
    lattice3: { label: 'a three-legged lattice tower', legs: 3, h: [40, 90], skew: 1.3, foot: 0.09, top: 1.5, yard: [14, 18], house: 'shelter', since: 1955 },
    lattice4: { label: 'a four-legged lattice tower', legs: 4, h: [60, 150], skew: 1.5, foot: 0.10, top: 2.0, yard: [16, 22], house: 'shelter', since: 1950 },
    guyed: { label: 'a guyed mast', legs: 3, h: [90, 300], skew: 1.6, face: [0.6, 0.0025], yard: [12, 16], guyEvery: 40, anchor: [0.6, 0.8], house: 'shelter', since: 1925 },
    monopole: { label: 'a monopole', legs: 0, h: [25, 45], skew: 1, foot: [0.4, 0.03], top: 0.5, yard: [10, 14], house: 'cabinets', since: 1985 },
    monopine: { label: 'a monopine (a mast dressed as a pine)', legs: 0, h: [20, 35], skew: 1, foot: [0.5, 0.02], top: 0.45, crown: [2.5, 3.5], yard: [10, 13], house: 'cabinets', since: 1992 },
    broadcast: { label: 'a broadcast mast', legs: 3, h: [300, 500], skew: 1, face: [1.8, 3.0], yard: [30, 40], guyEvery: 55, anchor: [0.6, 0.8], house: 'building', since: 1950 },
  };
  /* The FAA's numbers (AC 70/7460-1M and 14 CFR 77, as recalled; the system shares and the builders' 200 ft habit EST) */
  TM.faa = Object.assign({
    lit: 200 * FT, low: 150 * FT, level: 350 * FT, top: 700 * FT, longRwy: 3200 * FT,
    notice: { long: [100, 20000 * FT], short: [50, 10000 * FT] },
    /* 77.19: the horizontal surface 150 ft over the airport within 5,000 ft (a utility or visual runway's), then the
       conical 20:1 for 4,000 ft more; measured from the runway's ends, 200 ft past its pavement */
    horizontal: [150 * FT, 5000 * FT], conical: [20, 4000 * FT], primary: 200 * FT, arp: 3 * NM,
    share: { mid: [0.7, 0.2, 0.1], tall: [0.5, 0.35, 0.15], top: [0.3, 0.4, 0.3] },
    fpm: [20, 24, 30, 30, 30, 30, 40], white: 40, adls: 0.2,
    under: { from: 190 * FT, to: 260 * FT, keep: 2 / 3, at: [190 * FT, 199 * FT] },
  }, TM.faa || {});
  /* ICAO's (Annex 14 Volume I, as recalled; the shares EST) */
  TM.icao = Object.assign({
    lit: 150, low: 45, medium: 52, high: 105, inner: [45, 4000], conical: [20, 55],
    share: { mid: [0.6, 0.25, 0.15], tall: [0.35, 0.25, 0.1, 0.3] }, fpm: [20, 30, 30, 40, 40, 60], white: 40,
  }, TM.icao || {});
  /* Each light's type: its colour, its intensity by day, twilight and night (cd, as recalled), and its vertical beam:
     the axis's elevation (deg), half widths to half intensity above and below it (deg), and the floors far above and
     below (shares, EST) */
  TM.types = TM.types || {
    'L-810': { c: 'red', I: [32.5, 32.5, 32.5], beam: [6, 12, 8, 0.25, 0.05] },
    'L-864': { c: 'red', I: [2000, 2000, 2000], beam: [0, 2.5, 1.8, 0.03, 0.01] },
    'L-865': { c: 'white', I: [20000, 20000, 2000], beam: [0, 2.5, 1.8, 0.03, 0.01] },
    'L-856': { c: 'white', I: [270000, 20000, 2000], beam: [0, 2.5, 1.5, 0.02, 0.004] },
    'icao-LA': { c: 'red', I: [10, 10, 10], beam: [6, 12, 8, 0.25, 0.05] },
    'icao-LB': { c: 'red', I: [32, 32, 32], beam: [6, 12, 8, 0.25, 0.05] },
    'icao-MA': { c: 'white', I: [20000, 20000, 2000], beam: [0, 2.5, 1.8, 0.03, 0.01] },
    'icao-MB': { c: 'red', I: [2000, 2000, 2000], beam: [0, 2.5, 1.8, 0.03, 0.01] },
    'icao-MC': { c: 'red', I: [2000, 2000, 2000], beam: [0, 2.5, 1.8, 0.03, 0.01] },
    'icao-HA': { c: 'white', I: [200000, 20000, 2000], beam: [0, 2.5, 1.5, 0.02, 0.004] },
  };
  /* the flash: a red light on for this share of its period, at most this long (s); a white one this long (s) (EST) */
  TM.flash = Object.assign({ red: 0.4, redMax: 1.0, white: 0.1 }, TM.flash || {});
  /* the photocell: an upright face's share of level ground's light, its spread, and the switching (lux on that face:
     day down, day up, night down, night up) */
  TM.photo = Object.assign({ up: 0.396, spread: 0.15, faa: [376.7, 624.3, 21.5, 53.8] }, TM.photo || {});
  /* (ICAO's by the sky's luminance, 500 and 50 cd/m2, a quarter under and over for the hysteresis: the light an even sky
     of that luminance puts on level ground, pi L, and the cell's upright share of it) */
  if (!TM.photo.icao) TM.photo.icao = [500 * 0.75, 500 * 1.25, 50 * 0.75, 50 * 1.25].map((L) => Math.PI * L * TM.photo.up);
  /* the ADLS: off (its stand-in is a test bed no player sees); its volume, its hold, its grid's cell */
  TM.adls = Object.assign({ on: false, R: 3 * NM, above: 1000 * FT, hold: 30, cell: 4000 }, TM.adls || {});
  TM.power = Object.assign({ reach: 150, battery: [3, 8], recharge: 0.25, start: 15, fuel: [24, 72],
    gen: { broadcast: 0.8, lattice4: 0.35, guyed: 0.35, lattice3: 0.25, monopole: 0.1, monopine: 0.05 }, town: 0.5 }, TM.power || {});
  /* the solids (EST): a stack's storey, a leg's section, the piers, the anchors, the houses (a 12 by 20 ft shelter, two
     cabinets, a transmitter building), the fence's height, the hit points, the nudges, the smallest window that has towers
     inside it */
  TM.solid = Object.assign({ seg: 8, leg: 0.35, pier: [0.9, 0.6], anchor: [1.4, 0.6], shelter: [3.7, 6.1, 3.0], cabinets: [1.6, 0.8, 1.8],
    building: [8, 12, 4], fence: 2.4, legHp: 600, pierHp: 4000, nudge: [8, 16, 24, 32, 40], minMap: 500 }, TM.solid || {});
  /* the hits: the grid's cell (m), the airframe's own thickness about its lines (m), a guy's straight pieces through its
     sag, the anchor rod's eye over the ground (m) (EST) */
  TM.strike = Object.assign({ grid: 256, thick: 0.15, body: { drop: 2.5, r: 1.6 }, disc: 0.6, guyPieces: 8, eye: 0.6 }, TM.strike || {});
  /* A guy's strand by the mast's height: EHS (ASTM A475, as recalled) diameter (m), mass a metre (kg) and breaking
     strength (N); its tension as it is set, a tenth of that (TIA-222's ten per cent, as recalled) */
  TM.strand = TM.strand || [[60, 0.0095, 0.406, 68500], [150, 0.0127, 0.769, 119700], [300, 0.019, 1.72, 259300], [Infinity, 0.0254, 3.0, 480000]];
  TM.tension = TM.tension || 0.1;
  const strandOf = (h        )           => { for (const s of TM.strand) if (h <= s[0]) return [s[1], s[2], s[3]]; const L = TM.strand[TM.strand.length - 1]; return [L[1], L[2], L[3]]; };
  TM.every = TM.every || 0.5;

  /* ---- the hash ------------------------------------------------------------------------------------------------------ */

  function mix(h        )         { h ^= h >>> 16; h = Math.imul(h, 0x21f0aaad); h ^= h >>> 15; h = Math.imul(h, 0x735a2d97); h ^= h >>> 15; return h >>> 0; }
  function key4(a        , b        , c        , d        )         {
    let h = mix((a | 0) ^ 0x9e3779b9);
    h = mix(h ^ Math.imul((b | 0) + 0x7feb352d, 0x846ca68b));
    h = mix(h ^ Math.imul((c | 0) + 0x165667b1, 0xc2b2ae35));
    return mix(h ^ Math.imul((d | 0) + 0x27d4eb2f, 0x85ebca6b));
  }
  function hashStr(s        )         { let n = 2166136261; for (let i = 0; i < s.length; i++) { n ^= s.charCodeAt(i); n = Math.imul(n, 16777619); } return n >>> 0; }
  function stream(seed        )               { let s = mix(seed >>> 0) || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  /* a share of a list by weights (u in [0, 1)) */
  function pick(u        , keys          , w          )         {
    let tot = 0; for (let i = 0; i < keys.length; i++) tot += w[i] || 0;
    if (!(tot > 0)) return keys[0];
    let x = u * tot;
    for (let i = 0; i < keys.length; i++) { x -= w[i] || 0; if (x < 0) return keys[i]; }
    return keys[keys.length - 1];
  }

  /* ---- the world's frame ------------------------------------------------------------------------------------------ */

  /* Where the battle is in the world: placed, its middle's latitude and longitude and its map's bearing (atlas-place.ts;
     the map laid flat at its place as wmm.ts and navaids.ts lay it), else its own metres and its own seed */
  function frameOf(sim     )      {
    const C0 = sim._towerFrame;
    if (C0 && C0.src === sim.atlas && C0.w === (sim.map ? sim.map.w : 0) && C0.h === (sim.map ? sim.map.h : 0)) return C0;
    const A = sim.atlas, w = A && A.where, cx = sim.map ? sim.map.w / 2 : 0, cy = sim.map ? sim.map.h / 2 : 0;
    const placed = !!(w && typeof w.lat === 'number' && typeof w.lon === 'number' && Number.isFinite(w.lat));
    const b = placed ? (w.bearing || 0) * DEG : 0;
    return (sim._towerFrame = {
      src: sim.atlas, w: sim.map ? sim.map.w : 0, h: sim.map ? sim.map.h : 0, placed, lat0: placed ? w.lat : 0, lon0: placed ? w.lon : 0, cos0: placed ? DM.cos(w.lat * DEG) : 1, cb: DM.cos(b), sb: DM.sin(b), cx, cy,
      salt: placed ? 0x51ab1e : mix(((sim.operationSeed ?? sim.seed ?? 1) >>> 0) ^ 0x70e75), land: placed ? w.land || null : null, sheet: placed ? w.sheet || null : null,
    });
  }
  /* a world point to the battle's metres, and back */
  function toBattle(F     , lat        , lon        , out     )      {
    const north = (lat - F.lat0) * 111200, east = (lon - F.lon0) * 111320 * F.cos0;
    const up = north * F.cb + east * F.sb, right = -north * F.sb + east * F.cb;
    out.x = F.cx + right; out.y = F.cy - up;
    return out;
  }
  function toWorld(F     , x        , y        , out     )      {
    const up = F.cy - y, right = x - F.cx, north = up * F.cb - right * F.sb, east = up * F.sb + right * F.cb;
    out.lat = F.lat0 + north / 111200; out.lon = F.lon0 + east / (111320 * F.cos0);
    return out;
  }
  function yearOf(sim     )         {
    const w = sim.atlas && sim.atlas.when;
    return w && typeof w.y === 'number' ? w.y : 2026;
  }
  /* the place's rules: the FAA's for a battle placed in the United States (the County's land, where I69 stands, or a
     point in the lower 48, Alaska or Hawaii: boxes, EST, and rough ones: the lower 48's takes in Toronto, Montreal,
     Vancouver and the north of Mexico, the FAA's there by mistake until a border is had), ICAO's anywhere else and for
     a battle with no place */
  function rulesOf(sim     )         {
    const F = frameOf(sim);
    if (!F.placed) return 'icao';
    if (F.land === 'county') return 'faa';
    const la = F.lat0, lo = F.lon0;
    if ((la > 24.4 && la < 49.5 && lo > -125 && lo < -66.9) || (la > 51 && la < 71.5 && lo > -170 && lo < -129) || (la > 18.8 && la < 22.4 && lo > -160.4 && lo < -154.7)) return 'faa';
    return 'icao';
  }
  /* the ground under a point: the battle's own, kept on the map as the air keeps it (air.ts groundAt: outside the window
     the map's edge), so an aircraft beyond the map meets a tower standing on the same ground it flies over */
  function groundZ(sim     , x        , y        )         {
    const AIR = root.CinderAir;
    if (AIR && AIR.groundAt) return AIR.groundAt(sim, x, y);
    return sim.heightAt && sim.map ? sim.heightAt(clamp(x, 0, sim.map.w), clamp(y, 0, sim.map.h)) : 0;
  }

  /* ---- what the ground is --------------------------------------------------------------------------------------- */

  /* the window's houses in 100 m bins */
  function binsOf(sim     )      {
    const C0 = sim._towerBins;
    if (C0 && C0.n === (sim.buildings || []).length && C0.w === sim.map.w) return C0;
    const B = 100, W = sim.map.w, H = sim.map.h, nx = Math.max(1, Math.ceil(W / B)), ny = Math.max(1, Math.ceil(H / B)), a = new Uint16Array(nx * ny);
    let n = 0;
    for (const b of sim.buildings || []) {
      if (!b || !Number.isFinite(b.x)) continue;
      const i = Math.floor(b.x / B), j = Math.floor(b.y / B);
      if (i < 0 || j < 0 || i >= nx || j >= ny) continue;
      if (a[j * nx + i] < 65535) a[j * nx + i]++;
      n++;
    }
    return (sim._towerBins = { B, nx, ny, a, n: (sim.buildings || []).length, w: W, mean: n / Math.max(1, W * H / 1e4) });
  }
  const byHouses = (perHa        ) => (perHa >= 6 ? 'urban' : perHa >= 1.5 ? 'suburban' : perHa >= 0.4 ? 'village' : 'rural');
  /* inside the window: its houses a hectare in the 7 by 7 bins round the point, or water */
  function mapClass(sim     , x        , y        )         {
    if (sim.waterDepth && sim.waterDepth(x, y) > 0) return 'water';
    const Q = binsOf(sim), i0 = Math.floor(x / Q.B), j0 = Math.floor(y / Q.B);
    let n = 0, cells = 0;
    for (let j = j0 - 3; j <= j0 + 3; j++) for (let i = i0 - 3; i <= i0 + 3; i++) {
      if (i < 0 || j < 0 || i >= Q.nx || j >= Q.ny) continue;
      n += Q.a[j * Q.nx + i]; cells++;
    }
    return byHouses(cells ? n / cells : 0);
  }
  /* a battle with no place: its own window's country carried on (EST: its houses a hectare over the whole window, read at
     half a town's bars, since a window is usually where the houses are) */
  function windowClass(sim     )         {
    const m = binsOf(sim).mean;
    return m >= 3 ? 'suburban' : m >= 0.8 ? 'village' : 'rural';
  }
  /* a sheet's places in 4 km bins, once a sheet */
  const PLACES = new Map             ();
  function placesOf(key        )      {
    let M = PLACES.get(key);
    if (M) return M;
    const A = root.CinderAtlas, sh = A && A.sheet ? A.sheet(key) : null;
    M = new Map();
    for (const p of (sh && sh.places) || []) {
      const k = Math.floor(p.x / 4) * 100003 + Math.floor(p.y / 4);
      let l = M.get(k); if (!l) M.set(k, l = []); l.push(p);
    }
    PLACES.set(key, M);
    return M;
  }
  function placeNear(key        , x        , y        , km        , test                     )          {
    const M = placesOf(key), i0 = Math.floor(x / 4), j0 = Math.floor(y / 4);
    for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) {
      const l = M.get(i * 100003 + j);
      if (l) for (const p of l) if (test(p) && (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y) <= km * km) return true;
    }
    return false;
  }
  /* a sheet's cover at a point (its km) as the ground's class */
  function coverClass(key        , cover        , x        , y        )         {
    if (cover === 'town') return placeNear(key, x, y, 4, (p     ) => p.pop >= 20000) ? 'urban' : 'suburban';
    if (cover === 'pits') return 'suburban';
    if (/sea|lake|river|lagoon/.test(cover)) return 'water';
    if (/glacier|rock|alpine/.test(cover)) return 'mountain';
    if (/conifer|mixed|broadleaf|marsh/.test(cover)) return 'forest';
    return placeNear(key, x, y, 1.5, (p     ) => p.pop > 0) ? 'village' : 'rural';
  }
  /* outside the window: the place's land as the atlas knows it (its sheet's cover and towns; a land with no sheet, its kind;
     the planet's sea is water), never the window's own, so that every battle at a place has the same world round it; a
     battle with no place has no world but its own window, carried on */
  function worldClass(sim     , F     , lat        , lon        )         {
    if (!F.placed) return windowClass(sim);
    const A = root.CinderAtlas, own = TM.lands[F.land || ''] || 'rural';
    if (F.sheet && A && A.sheet && A.sheet(F.sheet)) {
      const p = A.fromLatLon(F.sheet, lat, lon), at = p ? A.at(F.sheet, p.x, p.y) : null;
      if (!at) return own;
      if (at.water) return 'water';
      return coverClass(F.sheet, String(at.cover || ''), p.x, p.y);
    }
    if (A && A.planetAt) { const q = A.planetAt(lon, lat); if (q && q.elev < 0) return 'water'; }
    return own;
  }

  /* ---- the airport's surfaces ------------------------------------------------------------------------------------- */

  const inWindow = (sim     , x        , y        )          => !!sim.map && x >= 0 && y >= 0 && x <= sim.map.w && y <= sim.map.h;
  /* The place's runways, each its two ends (battle metres), their heights (battle z: the window's ground under an end in
     it; beyond it the world's elevation over the battle's datum, NaN where the battle has none), its length and its name.
     Placed, the world's (navaids.ts runways) within reach, whichever battle asks: a battle's laid field is then only its
     room (onField). With no place, the battle's own: the 172's field (airstrip.ts) and the airbase's (airbase.ts). */
  const RA = { x: 0, y: 0 }, RB = { x: 0, y: 0 };
  function runways(sim     )        {
    const C0 = sim._towerRunways, F = frameOf(sim);
    if (C0 && C0.src === sim.airstrip && C0.ab === sim.airbase && C0.F === F) return C0.list;
    const out        = [], Fd = sim.airstrip;
    if (F.placed) {
      const NV = root.CinderNavaids, d = sim.datumASL, datum = typeof d === 'number' && Number.isFinite(d) ? d : NaN, far = TM.grid.reach + 10000;
      for (const R of (NV && NV.runways) || []) {
        toBattle(F, R.a.lat, R.a.lon, RA); toBattle(F, R.b.lat, R.b.lon, RB);
        const mx = (RA.x + RB.x) / 2 - F.cx, my = (RA.y + RB.y) / 2 - F.cy;
        if (mx * mx + my * my > far * far) continue;
        const za = inWindow(sim, RA.x, RA.y) ? groundZ(sim, RA.x, RA.y) : R.a.elev - datum, zb = inWindow(sim, RB.x, RB.y) ? groundZ(sim, RB.x, RB.y) : R.b.elev - datum;
        out.push({ ax: RA.x, ay: RA.y, bx: RB.x, by: RB.y, za, zb, len: R.len, name: 'runway ' + R.name + ' at ' + R.at, world: true });
      }
    } else {
      if (Fd && Fd.at && Fd.zAt && Fd.half > 0) {
        const A = Fd.at(-Fd.half, 0), B = Fd.at(Fd.half, 0), AS = Sim.airstrip;
        const nm = AS && AS.nameOf ? AS.nameOf(-1) + '/' + AS.nameOf(1) : 'the field\'s';
        out.push({ ax: A.x, ay: A.y, bx: B.x, by: B.y, za: Fd.zAt(-Fd.half), zb: Fd.zAt(Fd.half), len: Fd.len || 2 * Fd.half, name: 'runway ' + nm });
      }
      const AB = Sim.airbaseModel;
      if (sim.airbase && AB && AB.runway && sim.heightAt) {
        const R = AB.runway;
        out.push({ ax: R.x0, ay: R.y, bx: R.x1, by: R.y, za: sim.heightAt(R.x0, R.y), zb: sim.heightAt(R.x1, R.y), len: R.x1 - R.x0, name: 'the airbase\'s runway' });
      }
    }
    sim._towerRunways = { src: sim.airstrip, ab: sim.airbase, F, list: out };
    return out;
  }
  /* the nearest point of a runway's line (its ends carried out by `ext` m) to a point: its distance and height */
  const NQ = { D: 0, z: 0 };
  function nearestOn(rw     , x        , y        , ext        )      {
    const dx = rw.bx - rw.ax, dy = rw.by - rw.ay, L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L;
    const s = clamp((x - rw.ax) * ux + (y - rw.ay) * uy, -ext, L + ext), px = rw.ax + ux * s, py = rw.ay + uy * s;
    NQ.D = Math.sqrt((x - px) * (x - px) + (y - py) * (y - py)); NQ.z = rw.za + (rw.zb - rw.za) * clamp(s / L, 0, 1);
    return NQ;
  }
  /* how far a tower's ground g (battle z; NaN for one beyond the window, taken as level with the runway: EST, the world
     has no ground finer than a degree's out there) stands over a runway's height z (NaN: unknown, level) */
  const over = (g        , z        )         => (g === g && z === z ? g - z : 0);
  /* the most a tower may stand over its own ground g (as `over` reads it) at a point, under the airport's surfaces: the
     FAA's horizontal and conical (77.19, from the runway's ends 200 ft past its pavement, over the airport's elevation,
     its highest end), and within 3 nautical miles of its reference point 200 ft over the airport or the tower's own
     ground, whichever is higher (77.17(a)(2)'s obstruction height, held as a limit: EST, what a study usually lets stand
     by a field of light aircraft); ICAO's inner horizontal and conical (over the aerodrome's); Infinity clear of them */
  function heightLimit(sim     , rules        , x        , y        , g        )         {
    let lim = Infinity;
    for (const rw of runways(sim)) {
      const dg = over(g, Math.max(rw.za, rw.zb));
      if (rules === 'faa') {
        const F = TM.faa, q = nearestOn(rw, x, y, F.primary), H = F.horizontal, C = F.conical;
        if (q.D <= H[1]) lim = Math.min(lim, H[0] - dg);
        else if (q.D <= H[1] + C[1]) lim = Math.min(lim, H[0] + (q.D - H[1]) / C[0] - dg);
        const mx = (rw.ax + rw.bx) / 2 - x, my = (rw.ay + rw.by) / 2 - y;
        if (rw.len > F.longRwy && mx * mx + my * my <= F.arp * F.arp) lim = Math.min(lim, Math.max(0, -dg) + F.lit);
      } else {
        const I = TM.icao, q = nearestOn(rw, x, y, 60), H = I.inner, C = I.conical;
        if (q.D <= H[1]) lim = Math.min(lim, H[0] - dg);
        else if (q.D <= H[1] + C[0] * C[1]) lim = Math.min(lim, H[0] + (q.D - H[1]) / C[0] - dg);
      }
    }
    return lim;
  }
  /* why a tower is lit, or null: the place's rules (its height over its ground; near a runway, its top over the runway's
     nearest point, a tower beyond the window level with it) */
  function obstruction(sim     , tw     )                {
    const h = tw.h, g = tw.far ? NaN : tw.z0;
    if (tw.rules === 'faa') {
      const F = TM.faa;
      if (h > F.lit) return 'it stands ' + Math.round(h / FT) + ' ft over its ground, more than 200 (14 CFR 77.9(a))';
      for (const rw of runways(sim)) {
        const N = rw.len > F.longRwy ? F.notice.long : F.notice.short, q = nearestOn(rw, tw.x, tw.y, 0), up = h + over(g, q.z);
        if (q.D <= N[1] && up > q.D / N[0]) return 'it rises ' + ((up - q.D / N[0]) / FT).toFixed(0) + ' ft through the ' + N[0] + ':1 notice surface of ' + rw.name + ', ' + Math.round(q.D) + ' m out (14 CFR 77.9(b))';
      }
      return null;
    }
    const I = TM.icao;
    if (h >= I.lit) return 'it stands ' + Math.round(h) + ' m over its ground, an obstacle at 150 m or more (Annex 14, 4.3.2)';
    for (const rw of runways(sim)) {
      const q = nearestOn(rw, tw.x, tw.y, 60);
      if (q.D <= I.inner[1] && h + over(g, q.z) > I.inner[0]) return 'it rises through the inner horizontal surface of ' + rw.name + ', ' + Math.round(q.D) + ' m out (Annex 14, 4.2)';
    }
    return null;
  }

  /* ---- the lights ------------------------------------------------------------------------------------------------ */

  const onOf = (type        , fpm        ) => (TM.types[type] && TM.types[type].c === 'white' ? TM.flash.white : Math.min(TM.flash.redMax, TM.flash.red * 60 / fpm));
  /* the bands of paint: seven, or for the tallest as many (odd) as keep each band to 100 ft (FAA) or 30 m (ICAO) */
  function paintOf(h        , rules        , u        )      {
    const most = rules === 'faa' ? 100 * FT : 30;
    let n = Math.max(7, Math.ceil(h / most)); if (n % 2 === 0) n++;
    return { bands: n, colours: rules === 'faa' || u < 0.5 ? ['#ff5a1f', '#f2f2ec'] : ['#d8282b', '#f2f2ec'] };
  }
  /* the system, its lights at their levels, its paint, its rate and its phase, by the place's rules and the tower's draws */
  function lightOf(sim     , tw     , d          )       {
    const h = tw.h, why = obstruction(sim, tw);
    tw.why = why; tw.lights = []; tw.paint = null; tw.adls = false; tw.system = 'none'; tw.fpm = 0; tw.phase = 0;
    if (!why) return;
    /* one beacon at the top of a slim structure, two on a wide one; two a level on the sides of a slim one, one a leg on a
       wide one (EST: one seen from every bearing) */
    const slim = tw.face1 < 3, topN = slim ? 1 : 2, sideN = slim ? 2 : Math.max(2, tw.legs || 2);
    const add = (z        , type        , count        , flash         , fpm        ) => tw.lights.push({ z, type, count, flash, fpm: flash ? fpm : 0, on: flash ? onOf(type, fpm) : 0 });
    let sys = 'none', red = 0, white = 0;
    if (tw.rules === 'faa') {
      const F = TM.faa;
      red = F.fpm[Math.min(F.fpm.length - 1, Math.floor(d[12] * F.fpm.length))]; white = F.white;
      if (tw.asked) sys = tw.asked;
      else if (h <= F.low) sys = 'low';
      else sys = h <= F.top ? pick(d[11], ['red', 'dual', 'white'], h <= F.level ? F.share.mid : F.share.tall) : pick(d[11], ['red', 'dual', 'high'], F.share.top);
      if (sys === 'low') add(h, 'L-810', 2, false, 0);
      else {
        const n = Math.max(sys === 'high' ? 3 : 1, Math.ceil(h / F.level));
        for (let k = n; k >= 1; k--) {
          const zk = h * k / n, cnt = k === n ? topN : sideN;
          if (sys === 'red' || sys === 'dual') add(zk, 'L-864', cnt, true, red);
          if (sys === 'dual' || sys === 'white') add(zk, 'L-865', cnt, true, white);
          if (sys === 'high') add(zk, 'L-856', cnt, true, white);
          /* (flashing, in step with the beacons: the AC's newer rule for anything over 150 ft) */
          if (sys === 'red' || sys === 'dual') add(h * (k - 0.5) / n, 'L-810', sideN, true, red);
        }
      }
      /* (painted with a red system, the L-810s' own of 150 ft and under among them: the AC marks every red-lit structure) */
      if (sys === 'red' || sys === 'low') tw.paint = paintOf(h, 'faa', d[19]);
      /* (the ADLS's test bed: only with its switch on) */
      tw.adls = TM.adls.on === true && (sys === 'red' || sys === 'dual') && d[14] < F.adls;
    } else {
      const I = TM.icao;
      red = I.fpm[Math.min(I.fpm.length - 1, Math.floor(d[12] * I.fpm.length))]; white = I.white;
      if (tw.asked) sys = tw.asked;
      else if (h < I.low) sys = 'low';
      else if (h < I.lit) sys = pick(d[11], ['red', 'dual', 'white'], I.share.mid);
      else sys = pick(d[11], ['red', 'dual', 'white', 'high'], I.share.tall);
      if (sys === 'low') add(h, 'icao-LB', 2, false, 0);
      else if (sys === 'high') {
        const n = Math.max(2, Math.ceil(h / I.high));
        for (let k = n; k >= 1; k--) add(h * k / n, 'icao-HA', k === n ? topN : sideN, true, white);
      } else {
        /* medium: levels 52 m apart at most; from the top down the night's lights type MB and type LB in turn */
        const n = Math.ceil(h / I.medium);
        for (let k = n, m = 0; k >= 1; k--, m++) {
          const zk = h * k / n, cnt = k === n ? topN : sideN, nt = m % 2 === 0 ? 'icao-MB' : 'icao-LB';
          if (sys !== 'white') add(zk, nt, cnt, nt === 'icao-MB', red);
          if (sys !== 'red') add(zk, 'icao-MA', cnt, true, white);
        }
      }
      if (sys === 'red' || sys === 'low') tw.paint = paintOf(h, 'icao', d[19]);
    }
    tw.system = sys;
    tw.fpm = sys === 'white' || sys === 'high' ? white : sys === 'low' ? 0 : red;
    tw.fpmWhite = sys === 'dual' ? white : 0;
    tw.phase = tw.fpm > 0 ? d[13] * 60 / tw.fpm : 0;
  }
  /* Whether a light is one the tower's mode works: a dual system's white by day and twilight and its red by night; a white
     system's white always; any red from the photocell's twilight */
  function activeOf(tw     , L     )          {
    const T = TM.types[L.type], white = !!T && T.c === 'white', m = tw.mode;
    if (tw.system === 'dual') return white ? m !== 'night' : m === 'night';
    if (white) return true;
    return m !== 'day';
  }
  /* Whether light L of tower tw shows at battle time t: lit, worked in this mode, and in its flash (all of a structure's
     flashing lights on one phase) */
  function lightOn(tw     , L     , t        )          {
    if (!tw || !L || !tw.lit || !activeOf(tw, L)) return false;
    if (!L.flash) return true;
    const P = 60 / (L.fpm || 30), ph = ((t + tw.phase) % P + P) % P;
    return ph < L.on;
  }
  /* its candela in the tower's mode; with t, nothing between its flashes */
  function intensity(tw     , L     , t         )         {
    if (!tw || !L || !tw.lit || !activeOf(tw, L)) return 0;
    if (t != null && !lightOn(tw, L, t)) return 0;
    const T = TM.types[L.type]; if (!T) return 0;
    return T.I[tw.mode === 'day' ? 0 : tw.mode === 'twilight' ? 1 : 2];
  }
  /* its vertical beam at elev degrees over its horizontal (0..1) */
  function beamOf(type        , elev        )         {
    const T = TM.types[type]; if (!T) return 0;
    const B = T.beam, dz = elev - B[0], hw = dz >= 0 ? B[1] : B[2], q = dz / hw;
    return Math.max(DM.exp(-0.6931471805599453 * q * q), dz >= 0 ? B[3] : B[4]);
  }
  /* where the k-th fixture of a level is (battle metres): round the structure's face at that height, a lone one on its axis */
  function lightAt(tw     , L     , k        , out      )      {
    const o = out || {}, n = L.count || 1;
    if (n <= 1) { o.x = tw.x; o.y = tw.y; o.z = tw.z0 + L.z + 0.3; return o; }
    const R = radiusAt(tw, L.z) + 0.2, a = tw.az0 + (k + 0.5) * TAU / n;
    o.x = tw.x + DM.sin(a) * R; o.y = tw.y - DM.cos(a) * R; o.z = tw.z0 + L.z;
    return o;
  }
  /* the structure's half width (its section's circumradius) at a height over its foot */
  function radiusAt(tw     , zr        )         {
    const f = tw.face0 + (tw.face1 - tw.face0) * clamp(zr / (tw.h || 1), 0, 1);
    return tw.legs === 3 ? f / SQ3 : tw.legs === 4 ? f / SQ2 : f / 2;
  }

  /* ---- a tower ------------------------------------------------------------------------------------------------- */

  /* One tower from a spec {kind, x, y, h?, id?, far?, lat?, lon?, cls?, az0?, system?, r? (its stream), draws?}: its shape,
     its parts, its lights by the place's rules, its power. Not yet in the battle (add). Its draws are a fixed list, so the
     same tower draws the same whichever of its branches it takes, and is made again from them (cut, moved) the same. */
  function make(sim     , s     )      {
    const K = TM.kinds[s.kind] || TM.kinds.lattice3, r = s.r || stream(hashStr(String(s.id || s.kind + ':' + s.x + ':' + s.y)));
    const d           = s.draws ? s.draws.slice() : []; while (d.length < 24) d.push(r());
    const rules = s.rules || rulesOf(sim), x = s.x, y = s.y, z0 = groundZ(sim, x, y);
    /* its height: the kind's, skewed low; under the FAA most that would stand 190 to 260 ft are built under 200 */
    let h = s.h != null ? s.h : K.h[0] + (K.h[1] - K.h[0]) * DM.pow(d[0], K.skew);
    const U = TM.faa.under;
    if (s.h == null && rules === 'faa' && h > U.from && h < U.to && d[1] < U.keep) h = U.at[0] + (U.at[1] - U.at[0]) * d[2];
    const az0 = s.az0 != null ? s.az0 : d[3] * TAU, legs = K.legs;
    let face0        , face1        ;
    if (K.face && s.kind === 'guyed') face0 = face1 = K.face[0] + K.face[1] * h;
    else if (K.face) face0 = face1 = K.face[0] + (K.face[1] - K.face[0]) * d[4];
    else if (legs === 0) { face0 = K.foot[0] + K.foot[1] * h; face1 = K.top; }
    else { face0 = K.foot * h; face1 = K.top; }
    const tw      = { id: s.id || 'T:' + s.kind + ':' + Math.round(x) + ':' + Math.round(y), kind: s.kind, label: K.label, x, y, z0, h, face0, face1, legs, az0,
      guys: [], guyR: 0, anchorR: 0, strand: null, platform: null, antennas: [], shelter: null, fence: null, crown: null, paint: null, rules, system: 'none', adls: false, lights: [],
      phase: 0, fpm: 0, fpmWhite: 0, mode: null, lit: false, powered: 'mains', far: s.far != null ? !!s.far : !inWindow(sim, x, y), lat: s.lat ?? null, lon: s.lon ?? null, cls: s.cls || null, why: null,
      reach: 0, gw: null       , bat: null       , gen: null       , _s: 0,
      feed: undefined, objects: [], zones: [], dress: [], adlsUntil: -1e9, asked: s.system || null, pc: 1 + (d[18] - 0.5) * 2 * TM.photo.spread, Ev: null, struck: null, draws: d };
    /* the guys: levels up the mast, three ways, each way to its one anchor, each of the strand the mast's height wants and
       hanging in its own sag (sagOf, worked again wherever the tower is laid) */
    if (K.guyEvery) {
      const n = Math.max(2, Math.ceil(h / K.guyEvery)), Ra = h * (K.anchor[0] + (K.anchor[1] - K.anchor[0]) * d[5]), rc = face0 / SQ3;
      for (let a = 0; a < 3; a++) {
        const az = az0 + a * TAU / 3, sx = DM.sin(az), sy = -DM.cos(az), ax = x + sx * Ra, ay = y + sy * Ra, ag = groundZ(sim, ax, ay);
        for (let k = 1; k <= n; k++) tw.guys.push({ z: 0.97 * h * k / n, ax, ay, az: ag, bx: x + sx * rc, by: y + sy * rc, way: a, level: k, sag: 0 });
      }
      tw.strand = strandOf(h);
      tw.guyR = tw.strand[0] / 2;
      tw.anchorR = Ra;
    }
    /* the platform (a self-supporter's and a monopole's), a monopine's crown */
    if (!K.guyEvery && s.kind !== 'monopine') tw.platform = { z: h - 1.0, r: (legs ? radiusAt(tw, h) : face1 / 2) + 1.2 };
    if (K.crown) tw.crown = { z0: 0.35 * h, z1: h + 0.5, r: K.crown[0] + (K.crown[1] - K.crown[0]) * d[20] };
    /* the aerials: one to three carriers (more in a town), each three sectors of two to four panels with a radio unit behind
       each, a level 3.5 m below the last; a dish or two for the backhaul; a GPS puck on the house; a broadcast mast's own
       array at its top and panels down its side */
    const town = s.cls === 'urban' || s.cls === 'suburban';
    const mountR = (zr        ) => (tw.platform ? tw.platform.r : radiusAt(tw, zr) + (K.guyEvery ? 1.0 : 0.5));
    if (s.kind !== 'broadcast') {
      const nC = s.kind === 'monopine' ? 1 : 1 + Math.floor(d[7] * (town ? 3 : 2)), per = 2 + Math.floor(d[8] * 3);
      for (let c = 0; c < nC; c++) {
        const zc = h - 1.5 - c * 3.5; if (zc < 0.5 * h) break;
        for (let sc = 0; sc < 3; sc++) {
          const az = az0 + sc * TAU / 3 + c * 0.12;
          for (let p = 0; p < per; p++) {
            const off = (p - (per - 1) / 2) * 0.45, ph = 1.8 + 0.6 * ((c + p) % 2);
            tw.antennas.push({ kind: 'panel', z: zc, az, r: mountR(zc), off, w: 0.3, h: ph, d: 0.15, tilt: (2 + (p % 3)) * DEG });
            tw.antennas.push({ kind: 'rru', z: zc - 0.4, az, r: mountR(zc) - 0.35, off, w: 0.35, h: 0.55, d: 0.2, tilt: 0 });
          }
        }
      }
      const nD = s.kind === 'monopine' ? 0 : Math.floor(d[9] * 2.6);
      for (let k = 0; k < nD; k++) {
        const zd = h * (0.62 + 0.18 * k), dia = 0.6 + 0.6 * ((d[10] * (k + 2)) % 1);
        tw.antennas.push({ kind: 'dish', z: zd, az: (d[10] + 0.37 * k) * TAU, r: radiusAt(tw, zd) + 0.5, off: 0, w: dia, h: dia, d: dia * 0.4, tilt: 0, aim: null });
      }
    } else {
      tw.antennas.push({ kind: 'whip', z: h - 18, az: 0, r: 0, off: 0, w: 0.6, h: 18, d: 0.6, tilt: 0 });
      for (let sc = 0; sc < 3; sc++) tw.antennas.push({ kind: 'panel', z: h - 30, az: az0 + sc * TAU / 3, r: radiusAt(tw, h - 30) + 0.6, off: 0, w: 0.6, h: 2.4, d: 0.3, tilt: 0 });
    }
    /* the house: a shelter beside the foot, two cabinets by a pole, a transmitter building beside a broadcast mast */
    const SO = TM.solid, reachFoot = radiusAt(tw, 0);
    if (K.house === 'shelter') { const [w, dd, hh] = SO.shelter; tw.shelter = { kind: 'shelter', x, y: y + reachFoot + dd / 2 + 1.5, w, d: dd, h: hh, yaw: 0 }; }
    else if (K.house === 'cabinets') { const [w, dd, hh] = SO.cabinets; tw.shelter = { kind: 'cabinets', x: x + reachFoot + 1.5 + w, y, w: 2 * w + 0.3, d: dd, h: hh, yaw: 0 }; }
    else { const [w, dd, hh] = SO.building; tw.shelter = { kind: 'building', x, y: y + reachFoot + dd / 2 + 4, w, d: dd, h: hh, yaw: 0 }; }
    const Sh = tw.shelter, ext = Math.max(reachFoot, Math.abs(Sh.x - x) + Sh.w / 2, Math.abs(Sh.y - y) + Sh.d / 2) + 1.5;
    const side = Math.min(45, Math.max(K.yard[0] + (K.yard[1] - K.yard[0]) * d[6], 2 * ext));
    tw.fence = { x, y, w: side, d: side, yaw: 0, drawn: 'dressing' };
    tw.antennas.push({ kind: 'gps', z: Sh.h + 0.3, az: DM.atan2(Sh.x - x, -(Sh.y - y)), r: Math.sqrt((Sh.x - x) * (Sh.x - x) + (Sh.y - y) * (Sh.y - y)), off: 0, w: 0.1, h: 0.08, d: 0.1, tilt: 0 });
    /* its lights, by the place's rules */
    lightOf(sim, tw, d);
    /* its power: a battery, perhaps a generator */
    const PW = TM.power, gs = (PW.gen[s.kind] || 0) * (town ? PW.town : 1);
    tw.bat = { cap: PW.battery[0] + (PW.battery[1] - PW.battery[0]) * d[15], left: 0 };
    tw.bat.left = tw.bat.cap;
    tw.gen = d[16] < gs ? { fuel: PW.fuel[0] + (PW.fuel[1] - PW.fuel[0]) * d[17], run: false, down: null } : null;
    return tw;
  }

  /* ---- placing them -------------------------------------------------------------------------------------------- */

  function scaleOf()         {
    const v = Sim.settings && Sim.settings.towers;
    if (v === 0 || v === '0' || v === 'none' || v === 'off' || v === false) return 0;
    const n = +v;
    return n === 1 ? 0.5 : n === 3 ? 2 : 1;
  }
  /* whether the window has towers inside it: a window of the world's own ground (a district, the country's and the war's
     windows, a grown town, the wheat), 500 m across or more; never a set piece built to its own plan (the shoot house, the
     range, the duel's yard, the trench line, a fixed mission's map: the rest of trees.ts treeScatterWanted's list) */
  const GROWN = new Set(['', 'country', 'war', 'grown', 'wheat']);
  function insideOK(sim     )          {
    if (!sim.map || Math.min(sim.map.w, sim.map.h) < TM.solid.minMap) return false;
    if (!GROWN.has(sim.compactLayout || '') || sim.drill) return false;
    if (['duel', 'house', 'drill', 'exercise'].includes(sim.scenario)) return false;
    if (['trench', 'lab', 'fortress', 'siege'].includes(sim.mode) || sim.siege) return false;
    return !(sim.mode === 'sandbox' && sim.sandboxEnvironment === 'barren');
  }
  /* the 172's field (airstrip.ts onField, padded: its strip to the ramp's back and its approaches widening beyond each
     end) and the airbase's runway with its aprons */
  function onField(sim     , x        , y        , pad        )          {
    const Fd = sim.airstrip, AS = Sim.airstrip;
    if (Fd && Fd.u && Fd.n && AS && AS.onField && AS.onField(Fd, x, y, pad)) return true;
    const AB = Sim.airbaseModel;
    if (sim.airbase && AB && AB.runway) { const R = AB.runway; if (x > R.x0 - 1000 && x < R.x1 + 1000 && Math.abs(y - R.y) < 400) return true; }
    return false;
  }
  /* room for a tower at (x, y) in the window: its compound (and a guyed mast's anchors and the ground under its low guys)
     on clear ground, as a tree's room is asked of the ground (trees.ts treeRoomWorld, through its index: no road, house,
     water, work or thing standing there), clear of the battle's men and vehicles (placing comes after they are deployed),
     of the field, of the window's edge and of the towers already laid */
  const ROOM_IX = new WeakMap          ();
  function roomIndex(sim     )      {
    const n = (sim.buildings || []).length, C = ROOM_IX.get(sim);
    if (C && C.n === n) return C.ix;
    const ix = typeof sim.treeRoomIndex === 'function' ? sim.treeRoomIndex() : null;
    ROOM_IX.set(sim, { n, ix });
    return ix;
  }
  function roomFor(sim     , tw     , x        , y        , laid       )          {
    const W = sim.map.w, H = sim.map.h, half = tw.fence.w / 2 + 1, n = Math.max(2, Math.ceil(2 * half / 4));
    const ix = roomIndex(sim);
    const ok = (px        , py        )          => {
      if (px < 6 || py < 6 || px > W - 6 || py > H - 6) return false;
      if (sim.waterDepth && sim.waterDepth(px, py) > 0) return false;
      if (onField(sim, px, py, 30)) return false;
      return typeof sim.treeRoomWorld === 'function' ? sim.treeRoomWorld(px + 1e-4, py + 1e-4, 0.5, ix) : !(sim.blocked && sim.blocked(px + 1e-4, py + 1e-4, 1.4));
    };
    for (const o of laid) if (Math.abs(o.x - x) < (o.fence.w + tw.fence.w) / 2 + 10 && Math.abs(o.y - y) < (o.fence.d + tw.fence.d) / 2 + 10) return false;
    /* (no man or vehicle within 4 m of the compound: EST, room for him to stand clear of its fence) */
    const clearOf = (L       )          => { for (const u of L || []) { if (!u || u.alive === false || !Number.isFinite(u.x)) continue; if (Math.abs(u.x - x) < half + 4 && Math.abs(u.y - y) < half + 4) return false; } return true; };
    if (!clearOf(sim.units) || !clearOf(sim.vehicles)) return false;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) if (!ok(x - half + 2 * half * i / n, y - half + 2 * half * j / n)) return false;
    if (tw.guys.length) {
      const dx = x - tw.x, dy = y - tw.y, low = tw.guys[0].z;
      for (let a = 0; a < 3; a++) {
        const g = tw.guys.find((q     ) => q.way === a), ax = g.ax + dx, ay = g.ay + dy;
        if (ax < 0 || ay < 0 || ax > W || ay > H) continue;
        /* (the anchor, and the ground under the low guy where it is under 12 m) */
        const run = Math.min(1, 12 / low), bx = g.bx + dx, by = g.by + dy;
        for (let k = 0; k <= 4; k++) {
          const t = run * k / 4, px = ax + (bx - ax) * t, py = ay + (by - ay) * t;
          if (px < 0 || py < 0 || px > W || py > H) continue;
          if (!ok(px, py)) return false;
        }
      }
    }
    return true;
  }
  /* a tower moved by (dx, dy): its parts with it, its ground and its lights again */
  function shift(sim     , tw     , dx        , dy        )       {
    if (!dx && !dy) return;
    tw.x += dx; tw.y += dy; tw.z0 = groundZ(sim, tw.x, tw.y);
    for (const g of tw.guys) { g.ax += dx; g.ay += dy; g.bx += dx; g.by += dy; g.az = groundZ(sim, g.ax, g.ay); }
    if (tw.shelter) { tw.shelter.x += dx; tw.shelter.y += dy; }
    if (tw.fence) { tw.fence.x += dx; tw.fence.y += dy; }
  }

  const XY = { x: 0, y: 0 }, WLL = { lat: 0, lon: 0 };
  /* The battle's towers: every place of the world's grid within reach, kept by its ground, made, room found for it in the
     window, laid. Once a battle (`again` lays them afresh, for a test bed). */
  function place(sim     , again          )        {
    if (sim.towers && sim._towersPlaced && !again) return sim.towers;
    let removed = false;
    if (again && sim.towers) for (const tw of sim.towers) if (unlay(sim, tw)) removed = true;
    sim._towersPlaced = true; sim.towers = [];
    sim._towerGrid = null; sim._towerFrame = null; sim._towerBins = null; sim._towerRunways = null; sim._towerSky = null; sim._towerLog = null;
    const k = scaleOf();
    if (TM.on !== true || !k || !sim.map) return sim.towers;
    const F = frameOf(sim), year = yearOf(sim), G = TM.grid;
    if (year < G.from) return sim.towers;
    const inside = insideOK(sim), W = sim.map.w, H = sim.map.h, rules = rulesOf(sim), laid        = [], made        = [];
    let noRoom = 0, cut = 0;
    /* one place of the world's grid: its point, its ground, kept or not, made, cut under the airport's surfaces, room found */
    const consider = (id        , r              , keep                         , kindOf                                           , lat        , lon        , x        , y        ) => {
      const dx = x - F.cx, dy = y - F.cy;
      if (dx * dx + dy * dy > G.reach * G.reach) return;
      /* (what the ground is, as the world knows it: placed, the atlas's everywhere; with no place, the window's own houses
         inside it and its country carried on beyond) */
      const inMap = x >= 0 && y >= 0 && x <= W && y <= H, cls = inMap && !F.placed ? mapClass(sim, x, y) : worldClass(sim, F, lat, lon);
      if (cls === 'water' || !(r() < keep(cls))) return;
      const kind = kindOf(cls, r());
      if (!kind) return;
      let tw = make(sim, { id, kind, x, y, lat: F.placed ? lat : null, lon: F.placed ? lon : null, cls, far: !inMap, rules, r });
      /* (its height under the airport's surfaces, or it is not built: made again, the same draws, at the height they
         allow) */
      const lim = heightLimit(sim, rules, x, y, inMap ? tw.z0 : NaN);
      if (tw.h > lim) {
        const K = TM.kinds[kind], hh = lim - 1;
        if (hh < K.h[0] * 0.6) return;
        tw = make(sim, { id, kind, x, y, lat: tw.lat, lon: tw.lon, cls, far: !inMap, rules, h: hh, draws: tw.draws });
        cut++;
      }
      if (inMap) {
        if (!inside) return;
        let ok = false;
        for (const rr of [0].concat(TM.solid.nudge)) {
          const n = rr ? 8 : 1;
          for (let q = 0; q < n && !ok; q++) {
            const a = q * TAU / 8, px = x + rr * DM.cos(a), py = y + rr * DM.sin(a);
            if (roomFor(sim, tw, px, py, laid)) { shift(sim, tw, px - tw.x, py - tw.y); ok = true; }
          }
          if (ok) break;
        }
        if (!ok) { noRoom++; return; }
        /* (moved, its world point with it, and its lights by its new place: the notice surface is a matter of metres near a
           runway) */
        if (F.placed && (tw.x !== x || tw.y !== y)) { toWorld(F, tw.x, tw.y, WLL); tw.lat = WLL.lat; tw.lon = WLL.lon; }
        lightOf(sim, tw, tw.draws);
        laid.push(tw);
      }
      made.push(tw);
    };
    const kindOf = (cls        , u        )                => {
      const M = TM.mix[cls] || TM.mix.rural, keys           = [], w           = [];
      for (const kk in M) { const K = TM.kinds[kk]; if (K && K.since <= year) { keys.push(kk); w.push(M[kk]); } }
      return keys.length ? pick(u, keys, w) : null;
    };
    const keepCell = (cls        ) => (TM.density[cls] || 0) * k / G.slots;
    /* the cells: rows of latitude and columns of longitude at the place, or the battle's own metres */
    const C = G.cell, R = G.reach + C;
    if (F.placed) {
      const m0 = F.lat0 * 111200, i0 = Math.floor((m0 - R) / C), i1 = Math.floor((m0 + R) / C);
      for (let i = i0; i <= i1; i++) {
        const cp = DM.cos((i + 0.5) * C / 111200 * DEG), dlon = C / (111320 * cp), half = R / (111320 * cp);
        const j0 = Math.floor((F.lon0 - half) / dlon), j1 = Math.floor((F.lon0 + half) / dlon);
        for (let j = j0; j <= j1; j++) for (let s = 0; s < G.slots; s++) {
          const r = stream(key4(i, j, s, F.salt)), u = r(), v = r(), lat = (i + v) * C / 111200, lon = (j + u) * dlon;
          toBattle(F, lat, lon, XY);
          consider('T' + i + '.' + j + '.' + s, r, keepCell, kindOf, lat, lon, XY.x, XY.y);
        }
      }
    } else {
      const i0 = Math.floor((F.cy - R) / C), i1 = Math.floor((F.cy + R) / C), j0 = Math.floor((F.cx - R) / C), j1 = Math.floor((F.cx + R) / C);
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (let s = 0; s < G.slots; s++) {
        const r = stream(key4(i, j, s, F.salt)), u = r(), v = r();
        consider('T' + i + '.' + j + '.' + s, r, keepCell, kindOf, 0, 0, (j + u) * C, (i + v) * C);
      }
    }
    /* the broadcast masts: their own coarse grid, out in the country */
    {
      const B = TM.broadcast, Cb = B.cell, Rb = G.reach + Cb;
      const keepB = (cls        ) => (cls === 'water' || cls === 'urban' ? 0 : B.p * Math.min(1, k));
      const kindB = () => (TM.kinds.broadcast.since <= year ? 'broadcast' : null);
      if (F.placed) {
        const m0 = F.lat0 * 111200, i0 = Math.floor((m0 - Rb) / Cb), i1 = Math.floor((m0 + Rb) / Cb);
        for (let i = i0; i <= i1; i++) {
          const cp = DM.cos((i + 0.5) * Cb / 111200 * DEG), dlon = Cb / (111320 * cp), half = Rb / (111320 * cp);
          const j0 = Math.floor((F.lon0 - half) / dlon), j1 = Math.floor((F.lon0 + half) / dlon);
          for (let j = j0; j <= j1; j++) {
            const r = stream(key4(i, j, 99, F.salt ^ 0xb0b)), u = r(), v = r(), lat = (i + v) * Cb / 111200, lon = (j + u) * dlon;
            toBattle(F, lat, lon, XY);
            consider('B' + i + '.' + j, r, keepB, kindB, lat, lon, XY.x, XY.y);
          }
        }
      } else {
        const i0 = Math.floor((F.cy - Rb) / Cb), i1 = Math.floor((F.cy + Rb) / Cb), j0 = Math.floor((F.cx - Rb) / Cb), j1 = Math.floor((F.cx + Rb) / Cb);
        for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
          const r = stream(key4(i, j, 99, F.salt ^ 0xb0b)), u = r(), v = r();
          consider('B' + i + '.' + j, r, keepB, kindB, 0, 0, (j + u) * Cb, (i + v) * Cb);
        }
      }
    }
    /* the backhaul's dishes aimed at the nearest other tower within 15 km (EST), else as drawn */
    aimDishes(made);
    for (const tw of made) add(sim, tw, true);
    if ((laid.length || removed) && (sim.requestGridRebuild || sim.rebuildSpatial)) { if (sim.requestGridRebuild) sim.requestGridRebuild(); else sim.rebuildSpatial(); }
    TM.stats.battles++; TM.stats.placed += made.length; TM.stats.inside += laid.length; TM.stats.noRoom += noRoom; TM.stats.cut += cut;
    /* the first look: the power, the photocell's mode, the lights */
    stateStep(sim, 0);
    if (sim.log && made.length) {
      const lit = made.filter((t     ) => t.system !== 'none').length, sky = made.filter((t     ) => t.h >= 150).length;
      sim.log('TOWERS', made.length + ' masts stand within ' + Math.round(G.reach / 1000) + ' km (' + laid.length + ' in the window' + (noRoom ? ', ' + noRoom + ' with no room in it' : '') + '); ' + lit + ' lit by ' + (rules === 'faa' ? 'the FAA\'s rules' : 'ICAO\'s') + (sky ? ', ' + sky + ' of 150 m or more' : '') + '.');
    }
    return sim.towers;
  }
  function aimDishes(list       )       {
    for (const tw of list) for (const A of tw.antennas) {
      if (A.kind !== 'dish') continue;
      let best      = null, bd = 15000 * 15000;
      for (const o of list) { if (o === tw) continue; const dx = o.x - tw.x, dy = o.y - tw.y, q = dx * dx + dy * dy; if (q < bd && q > 100) { bd = q; best = o; } }
      if (best) { A.az = DM.atan2(best.x - tw.x, -(best.y - tw.y)); A.aim = best.id; }
    }
  }

  /* ---- in the battle -------------------------------------------------------------------------------------------- */

  function gridOf(sim     )      { return sim._towerGrid || (sim._towerGrid = { G: TM.strike.grid, m: new Map(), adls: new Map(), adlsN: 0, stamp: 0 }); }
  const ck = (i        , j        ) => (i + 32768) * 65536 + (j + 32768);
  /* how far from its axis anything of it stands */
  function footprint(tw     )         {
    let r = Math.max(radiusAt(tw, 0), 3);
    if (tw.platform) r = Math.max(r, tw.platform.r + 1);
    if (tw.crown) r = Math.max(r, tw.crown.r + 1);
    if (tw.anchorR) r = Math.max(r, tw.anchorR + 2);
    return r + 1;
  }
  /* A guy's sag at its middle (m): w L^2 / 8 T0, L its chord from the mast to the anchor rod's eye, w its strand's weight
     a metre, T0 its tension as it is set (the parabola's: the catenary's own to a part in a thousand at these sags) */
  function sagOf(tw     , g     )         {
    const S = tw.strand || strandOf(tw.h), dx = g.ax - g.bx, dy = g.ay - g.by, dz = g.az + TM.strike.eye - (tw.z0 + g.z);
    return S[1] * 9.81 * (dx * dx + dy * dy + dz * dz) / (8 * TM.tension * S[2]);
  }
  /* a point of guy g, s from its mast's end (0) to its anchor rod's eye (1): along its chord, hung below it by its sag */
  function guyAt(tw     , g     , s        , out      )      {
    const o = out || {}, z1 = tw.z0 + g.z, z2 = g.az + TM.strike.eye, sag = g.sag > 0 ? g.sag : sagOf(tw, g);
    o.x = g.bx + (g.ax - g.bx) * s; o.y = g.by + (g.ay - g.by) * s; o.z = z1 + (z2 - z1) * s - 4 * sag * s * (1 - s);
    return o;
  }
  /* A tower into the battle: into sim.towers, the hit grid (and the ADLS's), and inside the window its solids. Its guys
     as the battle meets them: each its straight pieces through its sag (gw, six numbers a piece), the drawing's own. */
  const GP = { x: 0, y: 0, z: 0 };
  function add(sim     , tw     , quiet          )      {
    if (!sim.towers) sim.towers = [];
    if (!sim.towers.includes(tw)) sim.towers.push(tw);
    const g = gridOf(sim), G = g.G, NP = TM.strike.guyPieces;
    tw.reach = footprint(tw);
    tw.gw = new Float64Array(6 * NP * tw.guys.length);
    let o = 0;
    for (const q of tw.guys) {
      q.sag = sagOf(tw, q);
      guyAt(tw, q, 0, GP);
      for (let k = 1; k <= NP; k++) { tw.gw[o++] = GP.x; tw.gw[o++] = GP.y; tw.gw[o++] = GP.z; guyAt(tw, q, k / NP, GP); tw.gw[o++] = GP.x; tw.gw[o++] = GP.y; tw.gw[o++] = GP.z; }
    }
    for (let i = Math.floor((tw.x - tw.reach) / G); i <= Math.floor((tw.x + tw.reach) / G); i++)
      for (let j = Math.floor((tw.y - tw.reach) / G); j <= Math.floor((tw.y + tw.reach) / G); j++) { const k = ck(i, j); let l = g.m.get(k); if (!l) g.m.set(k, l = []); l.push(tw); }
    if (tw.adls) {
      const C = TM.adls.cell, R = TM.adls.R;
      for (let i = Math.floor((tw.x - R) / C); i <= Math.floor((tw.x + R) / C); i++)
        for (let j = Math.floor((tw.y - R) / C); j <= Math.floor((tw.y + R) / C); j++) { const k = ck(i, j); let l = g.adls.get(k); if (!l) g.adls.set(k, l = []); l.push(tw); }
      g.adlsN++;
    }
    const W = sim.map ? sim.map.w : 0, H = sim.map ? sim.map.h : 0;
    tw.far = !(tw.x >= 0 && tw.y >= 0 && tw.x <= W && tw.y <= H);
    if (!tw.far && typeof sim.object === 'function') { lay(sim, tw); if (!quiet && tw.objects.length) { if (sim.requestGridRebuild) sim.requestGridRebuild(); else if (sim.rebuildSpatial) sim.rebuildSpatial(); } }
    if (!quiet && !tw.mode) stateOne(sim, tw, sim.time || 0, skyLux(sim), 0, null);
    return tw;
  }
  /* its solids in the window, each the battle's own structure (drawnBy 'towers': towers-fx draws them as the tower) */
  function lay(sim     , tw     )       {
    const SO = TM.solid, W = sim.map.w, H = sim.map.h;
    const put = (x        , y        , w        , dd        , h        , z        , mat        , hp        , what        ) => {
      if (x < 0 || y < 0 || x > W || y > H) return null;
      const o = sim.object(x, y, w, dd, h, mat, hp, z); o.fixture = what; o.drawnBy = 'towers'; o.towerOf = tw.id; tw.objects.push(o.id); return o;
    };
    const n = Math.max(1, Math.ceil(tw.h / SO.seg)), sh = tw.h / n;
    if (tw.legs && !tw.guys.length) {
      /* a self-supporter's legs, each a stack leaning in as the leg does, on its pier */
      for (let k = 0; k < tw.legs; k++) {
        const a = tw.az0 + k * TAU / tw.legs, sx = DM.sin(a), sy = -DM.cos(a), R0 = radiusAt(tw, 0);
        put(tw.x + sx * R0, tw.y + sy * R0, SO.pier[0], SO.pier[0], SO.pier[1], 0, 'concrete', SO.pierHp, 'tower pier');
        for (let s = 0; s < n; s++) { const R = radiusAt(tw, (s + 0.5) * sh); put(tw.x + sx * R, tw.y + sy * R, SO.leg, SO.leg, sh, s * sh, 'steel', SO.legHp, 'tower leg'); }
      }
    } else {
      /* a pole or a mast: a stack of its own section, on its base */
      put(tw.x, tw.y, tw.face0 + 0.8, tw.face0 + 0.8, 0.5, 0, 'concrete', SO.pierHp, 'tower base');
      for (let s = 0; s < n; s++) { const f = Math.max(0.3, 2 * radiusAt(tw, (s + 0.5) * sh) * (tw.legs === 3 ? SQ3 / 2 : 1)); put(tw.x, tw.y, f, f, sh, s * sh, 'steel', SO.legHp, tw.legs ? 'mast' : 'pole'); }
      for (let a = 0; a < 3 && tw.guys.length; a++) { const g = tw.guys.find((q     ) => q.way === a); put(g.ax, g.ay, SO.anchor[0], SO.anchor[0], SO.anchor[1], 0, 'concrete', SO.pierHp, 'guy anchor'); }
    }
    const Sh = tw.shelter;
    if (Sh) { const o = put(Sh.x, Sh.y, Sh.w, Sh.d, Sh.h, 0, Sh.kind === 'cabinets' ? 'steel' : 'concrete', Sh.kind === 'cabinets' ? 120 : 900, Sh.kind === 'cabinets' ? 'equipment cabinets' : Sh.kind === 'building' ? 'transmitter building' : 'equipment shelter'); if (o) o.yaw = Sh.yaw || 0; }
    /* the compound's fence: the battle's own chain-link, shut (its gate locked); its wire's zones and its drawing kept on
       the tower, so a tower taken up takes its fence with it */
    const K = Sim.buildKit, f = tw.fence;
    if (K && K.fence && f) {
      const x0 = f.x - f.w / 2, x1 = f.x + f.w / 2, y0 = f.y - f.d / 2, y1 = f.y + f.d / 2, z0 = (sim.zones || []).length, d0 = (sim.dressing || []).length;
      K.fence(sim, [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], 'chain', SO.fence, {});
      tw.zones = (sim.zones || []).slice(z0); tw.dress = (sim.dressing || []).slice(d0);
    }
  }
  /* (a test bed's: laid afresh) its solids taken down, its fence's zones and drawing taken out */
  function unlay(sim     , tw     )          {
    let any = false;
    for (const id of tw.objects || []) { const o = sim.objects[id]; if (o && o.towerOf === tw.id) { o.hp = 0; o.editorRemoved = true; any = true; } }
    /* (out of the battle's own lists in place, as cantonment.ts takes zones out: whoever holds the list keeps it) */
    const out = (L       , gone       )       => { const Z = new Set(gone); for (let i = L.length - 1; i >= 0; i--) if (Z.has(L[i])) L.splice(i, 1); };
    if (tw.zones && tw.zones.length && sim.zones) { out(sim.zones, tw.zones); tw.zones = []; any = true; }
    if (tw.dress && tw.dress.length && sim.dressing) { out(sim.dressing, tw.dress); tw.dress = []; any = true; }
    return any;
  }

  /* ---- the light at the tower ------------------------------------------------------------------------------------- */

  /* The sky's light on level ground (lux): placed, the battle's one reading of its sky (CinderAirMen.battleLight: the
     sun's and the moon's by their height through the sky's cloud at the place and minute, which the eye's threshold for a
     light reads too, light-seen.ts); else the battle's own ambientLux(). Once a battle second. */
  function skyLux(sim     )         {
    const k = Math.floor(sim.time || 0), C = sim._towerSky;
    if (C && C.k === k) return C.E;
    const AM = root.CinderAirMen, L = AM && AM.battleLight ? AM.battleLight(sim) : null;
    const E = L ? L.lux : typeof sim.ambientLux === 'function' ? sim.ambientLux() : 2000;
    sim._towerSky = { k, E, sun: L ? L.sun : null, cover: L ? L.cloud : null };
    return E;
  }
  /* the photocell's mode from the light on its face (lux), with its hysteresis */
  function photocell(tw     , Ev        )         {
    const B = tw.rules === 'faa' ? TM.photo.faa : TM.photo.icao, m = tw.mode;
    if (!m) return Ev >= B[0] ? 'day' : Ev >= B[2] ? 'twilight' : 'night';
    if (m === 'day') return Ev < B[0] ? (Ev < B[2] ? 'night' : 'twilight') : 'day';
    if (m === 'twilight') return Ev > B[1] ? 'day' : Ev < B[2] ? 'night' : 'twilight';
    return Ev > B[1] ? 'day' : Ev > B[3] ? 'twilight' : 'night';
  }

  /* ---- the power and the state ---------------------------------------------------------------------------------- */

  /* the nearest pole of the battle's own grid within reach of a tower in the window, or null */
  function feedOf(sim     , tw     )                {
    const Pw = sim.power; if (!Pw || !Pw.nodes || tw.far) return null;
    let best                = null, bd = TM.power.reach * TM.power.reach;
    for (const n of Pw.nodes) { if (n.kind !== 'pole') continue; const dx = n.x - tw.x, dy = n.y - tw.y, q = dx * dx + dy * dy; if (q < bd) { bd = q; best = n.id; } }
    return best;
  }
  function mainsOf(sim     , tw     )          {
    const Pw = sim.power;
    if (tw.feed != null && Pw && Pw.nodes && Pw.nodes[tw.feed]) return !!Pw.nodes[tw.feed].live;
    if (Sim.settings && Sim.settings.grid === 'down') return false;
    if (Pw && Pw.condition === 'down') return false;
    return true;
  }
  /* One tower's half second: its power (the mains, else the generator once it has started, else the battery), its
     photocell, its ADLS, whether it is lit */
  function stateOne(sim     , tw     , t        , E        , dt        , N     )       {
    if (tw.feed === undefined && sim.power) tw.feed = feedOf(sim, tw);
    const hrs = dt / 3600, B = tw.bat, Gn = tw.gen, was = tw.powered;
    if (mainsOf(sim, tw)) {
      tw.powered = 'mains';
      if (Gn) { Gn.run = false; Gn.down = null; }
      B.left = Math.min(B.cap, B.left + hrs * TM.power.recharge);
    } else {
      if (Gn && Gn.fuel > 0) { if (Gn.down == null) Gn.down = t; if (t - Gn.down >= TM.power.start) Gn.run = true; }
      if (Gn && Gn.run && Gn.fuel > 0) { Gn.fuel = Math.max(0, Gn.fuel - hrs); tw.powered = 'generator'; B.left = Math.min(B.cap, B.left + hrs * TM.power.recharge); }
      else if (B.left > 0) { B.left = Math.max(0, B.left - hrs); tw.powered = B.left > 0 ? 'battery' : 'none'; }
      else tw.powered = 'none';
      if (Gn && Gn.fuel <= 0) Gn.run = false;
    }
    tw.Ev = E * TM.photo.up * tw.pc;
    tw.mode = photocell(tw, tw.Ev);
    /* the ADLS keeps the night's lights dark unless something is in its volume */
    const gated = tw.adls && (tw.system === 'dual' ? tw.mode === 'night' : tw.mode !== 'day');
    const awake = !gated || t < tw.adlsUntil;
    const lit = tw.system !== 'none' && tw.powered !== 'none' && awake;
    if (N) {
      if (was !== tw.powered) N.changed = true;
      if (tw.powered === 'generator') N.gen++; else if (tw.powered === 'battery') N.bat++; else if (tw.powered === 'none') N.dark++;
      if (lit !== tw.lit && tw.adls && gated) N.adls++;
    }
    tw.lit = lit;
  }
  /* Every flying thing the battle has, where it truly is: the Wings aeroplanes in the air, the helicopters flying, the
     jets and the old passes, the aircraft on station, the transports over a drop (a drone's echo is too small for an
     ADLS set, EST: left out) */
  function eachFlyer(sim     , fn                                           )       {
    for (const rec of sim.planes || []) { const p = rec && rec.p; if (!p || rec.gone || rec.crashed || p.onGround || !Number.isFinite(p.x)) continue; fn(p.x, p.y, p.z); }
    for (const h of sim.rotors || []) {
      if (!h || !Number.isFinite(h.x) || h.state === 'GONE' || h.state === 'WAITING' || h.state === 'DOWN' || h.state === 'PARKED' || !((h.h || 0) > 1)) continue;
      fn(h.x, h.y, (sim.rotorBase ? sim.rotorBase(h) : groundZ(sim, h.x, h.y) + h.h) + 2);
    }
    for (const p of sim.aircraft || []) {
      if (!p || p.gone || !Number.isFinite(p.x) || (p.fm && p.fm.gnd) || (p.base && p.base.phase === 'away')) continue;
      fn(p.x, p.y, Number.isFinite(p.z) ? p.z : groundZ(sim, p.x, p.y) + 120);
    }
    for (const w of sim.aew || []) { const p = w && w.p; if (!p || w.gone || !Number.isFinite(p.x)) continue; fn(p.x, p.y, p.z); }
    const A = sim.airborne;
    if (A && A.aircraft) for (const a of A.aircraft) { if (!a || a.state === 'GONE' || !Number.isFinite(a.x)) continue; fn(a.x, a.y, Number.isFinite(a.z) ? a.z : groundZ(sim, a.x, a.y) + 180); }
  }
  /* THE STAND-IN, A TEST BED NO PLAYER SEES (marked): the ADLS's volume test on the flyers' true places, which no real
     set knows, through the ADLS grid (a flyer reads only the towers whose volume can hold it). It runs only for a tower
     whose ADLS is on, and with TM.adls.on false (as it ships) no tower's is: the road is radar.ts's own set. */
  function adlsStep(sim     , t        )       {
    const g = sim._towerGrid; if (!g || !g.adlsN) return;
    const C = TM.adls.cell, R2 = TM.adls.R * TM.adls.R, up = TM.adls.above, hold = TM.adls.hold;
    eachFlyer(sim, (x, y, z) => {
      const l = g.adls.get(ck(Math.floor(x / C), Math.floor(y / C)));
      if (l) for (const tw of l) { const dx = x - tw.x, dy = y - tw.y; if (dx * dx + dy * dy <= R2 && z <= tw.z0 + tw.h + up) tw.adlsUntil = t + hold; }
    });
  }
  /* One run of the state: every tower's power, photocell, ADLS and lights; what changed told once in a while */
  function stateStep(sim     , dt        )       {
    const L = sim.towers; if (!L || !L.length) return;
    const t = sim.time || 0, E = skyLux(sim);
    adlsStep(sim, t);
    const N = { gen: 0, bat: 0, dark: 0, adls: 0, changed: false };
    for (const tw of L) stateOne(sim, tw, t, E, dt, N);
    const Lg = sim._towerLog || (sim._towerLog = { key: '0|0|0', at: -1e9 }), key = N.gen + '|' + N.bat + '|' + N.dark;
    if (dt > 0 && key !== Lg.key && t - Lg.at >= 30 && sim.log) {
      const off = N.gen + N.bat + N.dark;
      sim.log('TOWERS', off ? 'Mains lost at ' + off + ' tower site' + (off > 1 ? 's' : '') + ': ' + N.gen + ' on generators, ' + N.bat + ' on batteries' + (N.dark ? ', ' + N.dark + ' dark with everything gone' : '') + '.' : 'Every tower site is on its mains again.');
      Lg.key = key; Lg.at = t;
    }
  }

  /* ---- what meets a tower -------------------------------------------------------------------------------------------- */

  /* the closest points of two segments (Ericson, Real-Time Collision Detection 5.1.9): the squared distance, and each
     segment's parameter in SS.s and SS.t */
  const SS = { s: 0, t: 0 };
  function segSeg(px        , py        , pz        , qx        , qy        , qz        , ax        , ay        , az        , bx        , by        , bz        )         {
    const d1x = qx - px, d1y = qy - py, d1z = qz - pz, d2x = bx - ax, d2y = by - ay, d2z = bz - az, rx = px - ax, ry = py - ay, rz = pz - az;
    const a = d1x * d1x + d1y * d1y + d1z * d1z, e = d2x * d2x + d2y * d2y + d2z * d2z, f = d2x * rx + d2y * ry + d2z * rz;
    let s = 0, t = 0;
    if (a <= 1e-12 && e <= 1e-12) { s = 0; t = 0; }
    else if (a <= 1e-12) { s = 0; t = clamp(f / e, 0, 1); }
    else {
      const c = d1x * rx + d1y * ry + d1z * rz;
      if (e <= 1e-12) { t = 0; s = clamp(-c / a, 0, 1); }
      else {
        const b = d1x * d2x + d1y * d2y + d1z * d2z, den = a * e - b * b;
        s = den > 1e-12 ? clamp((b * f - c * e) / den, 0, 1) : 0;
        t = (b * s + f) / e;
        if (t < 0) { t = 0; s = clamp(-c / a, 0, 1); } else if (t > 1) { t = 1; s = clamp((b - c) / a, 0, 1); }
      }
    }
    SS.s = s; SS.t = t;
    const cx = px + d1x * s - (ax + d2x * t), cy = py + d1y * s - (ay + d2y * t), cz = pz + d1z * s - (az + d2z * t);
    return cx * cx + cy * cy + cz * cz;
  }
  /* does segment (p, q) pass through triangle (a, b, c) (Moller and Trumbore 1997) */
  function segTri(px        , py        , pz        , qx        , qy        , qz        , ax        , ay        , az        , bx        , by        , bz        , cx        , cy        , cz        )          {
    const dx = qx - px, dy = qy - py, dz = qz - pz, e1x = bx - ax, e1y = by - ay, e1z = bz - az, e2x = cx - ax, e2y = cy - ay, e2z = cz - az;
    const hx = dy * e2z - dz * e2y, hy = dz * e2x - dx * e2z, hz = dx * e2y - dy * e2x, det = e1x * hx + e1y * hy + e1z * hz;
    if (det > -1e-12 && det < 1e-12) return false;
    const inv = 1 / det, sx = px - ax, sy = py - ay, sz = pz - az, u = (sx * hx + sy * hy + sz * hz) * inv;
    if (u < 0 || u > 1) return false;
    const qx2 = sy * e1z - sz * e1y, qy2 = sz * e1x - sx * e1z, qz2 = sx * e1y - sy * e1x, v = (dx * qx2 + dy * qy2 + dz * qz2) * inv;
    if (v < 0 || u + v > 1) return false;
    const t = (e2x * qx2 + e2y * qy2 + e2z * qz2) * inv;
    return t >= 0 && t <= 1;
  }
  /* the towers whose footprint a box round a point meets, without making anything: into CAND, their number back */
  const CAND        = [];
  function gather(sim     , x        , y        , r        )         {
    const g = sim._towerGrid; if (!g) return 0;
    const G = g.G, st = ++g.stamp;
    let n = 0;
    for (let i = Math.floor((x - r) / G); i <= Math.floor((x + r) / G); i++) for (let j = Math.floor((y - r) / G); j <= Math.floor((y + r) / G); j++) {
      const l = g.m.get(ck(i, j)); if (!l) continue;
      for (let q = 0; q < l.length; q++) { const tw = l[q]; if (tw._s !== st) { tw._s = st; CAND[n++] = tw; } }
    }
    return n;
  }
  /* what of a tower each part is, in words */
  const mastWhat = (tw     ) => (tw.kind === 'monopole' || tw.kind === 'monopine' ? 'the tower\'s pole' : tw.guys.length ? 'the tower\'s mast' : 'the tower\'s steelwork');
  /* whether a guy's piece (six numbers at o) lies wholly more than r from a point by its box, so the exact test is not
     worth asking (a mast's guys are eight pieces each, and an aircraft near one meets one or two) */
  function offBox(G              , o        , x        , y        , z        , r        )          {
    const a = G[o], b = G[o + 3]; if ((a > b ? a : b) < x - r || (a < b ? a : b) > x + r) return true;
    const c = G[o + 1], d = G[o + 4]; if ((c > d ? c : d) < y - r || (c < d ? c : d) > y + r) return true;
    const e = G[o + 2], f = G[o + 5]; return (e > f ? e : f) < z - r || (e < f ? e : f) > z + r;
  }
  /* A capsule (the segment p0 to p1, radius r: a sphere swept along its path) against one tower: the part it meets, or
     null. The mast a column of its own half width at the height it is met, the drum of the platform and its aerials, a
     monopine's crown, each guy a wire of its own thickness. */
  function capsuleTower(tw     , x0        , y0        , z0        , x1        , y1        , z1        , r        )                {
    const zb = tw.z0, zt = tw.z0 + tw.h;
    if (Math.max(z0, z1) + r < zb - 1 || Math.min(z0, z1) - r > zt + 1) return null;
    let q = segSeg(x0, y0, z0, x1, y1, z1, tw.x, tw.y, zb, tw.x, tw.y, zt), R = radiusAt(tw, SS.t * tw.h) + r;
    if (q < R * R) return mastWhat(tw);
    const P = tw.platform;
    if (P) { q = segSeg(x0, y0, z0, x1, y1, z1, tw.x, tw.y, zb + P.z - 2, tw.x, tw.y, zb + P.z + 3); R = P.r + r; if (q < R * R) return 'the aerials on the tower'; }
    const Cr = tw.crown;
    if (Cr) { q = segSeg(x0, y0, z0, x1, y1, z1, tw.x, tw.y, zb + Cr.z0, tw.x, tw.y, zb + Cr.z1); R = Cr.r + r; if (q < R * R) return 'the tower\'s dressed branches'; }
    const g = tw.gw, R2 = (tw.guyR + r) * (tw.guyR + r), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2;
    const cr = r + tw.guyR + Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0) + (z1 - z0) * (z1 - z0)) / 2;
    for (let o = 0; o < g.length; o += 6) {
      if (offBox(g, o, cx, cy, cz, cr)) continue;
      if (segSeg(x0, y0, z0, x1, y1, z1, g[o], g[o + 1], g[o + 2], g[o + 3], g[o + 4], g[o + 5]) < R2) return 'the tower\'s guy wire';
    }
    return null;
  }
  /* what of a tower a sphere at a point strikes (null for nothing) */
  function hit(sim     , x        , y        , z        , r        )                { return sweep(sim, x, y, z, x, y, z, r); }
  function sweep(sim     , x0        , y0        , z0        , x1        , y1        , z1        , r        )                {
    const n = gather(sim, (x0 + x1) / 2, (y0 + y1) / 2, r + Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)) / 2);
    for (let i = 0; i < n; i++) { const w = capsuleTower(CAND[i], x0, y0, z0, x1, y1, z1, r); if (w) { CAND[i].struck = { t: sim.time || 0, part: w }; return w; } }
    return null;
  }
  /* a primitive (a segment with its own half width) against an airframe's line A-B swept through the step by m: through
     the swept quad (the two triangles A0 B0 B, A0 B A: the thin wire or the mast's axis that passed through it between
     steps), or within its half width at the step's end or its middle (a thick column met on its face) */
  function lineMeets(ax        , ay        , az        , bx        , by        , bz        , mx        , my        , mz        ,
    px        , py        , pz        , qx        , qy        , qz        , R        , Rof                                )          {
    if (mx * mx + my * my + mz * mz > 1e-6) {
      const a0x = ax - mx, a0y = ay - my, a0z = az - mz, b0x = bx - mx, b0y = by - my, b0z = bz - mz;
      if (segTri(px, py, pz, qx, qy, qz, a0x, a0y, a0z, b0x, b0y, b0z, bx, by, bz) || segTri(px, py, pz, qx, qy, qz, a0x, a0y, a0z, bx, by, bz, ax, ay, az)) return true;
    }
    for (let f = 0; f <= 0.5; f += 0.5) {
      const q = segSeg(ax - f * mx, ay - f * my, az - f * mz, bx - f * mx, by - f * my, bz - f * mz, px, py, pz, qx, qy, qz), RR = (Rof ? Rof(SS.t) : 0) + R;
      if (q < RR * RR) return true;
    }
    return false;
  }
  /* (the airframe's lines in its own axes, once an aeroplane: its span tip to tip, its fuselage nose to tail, its tailplane
     and its fin, end to end; and its propeller) */
  const LINES = new WeakMap          ();
  function linesOf(rec     )      {
    let L = LINES.get(rec);
    if (L) return L;
    const pts = (rec.hard && rec.hard.pts) || [], by = (nm        ) => pts.filter((q     ) => q.name === nm).map((q     ) => q.p);
    const lw = by('left wing tip')[0], rw = by('right wing tip')[0], nose = by('nose')[0], tail = by('tail')[0], tp = by('tailplane'), fin = by('fin'), out        = [];
    if (lw && rw) out.push({ a: lw, b: rw, kind: 'wing' });
    if (nose && tail) out.push({ a: nose, b: tail, kind: 'fuselage' });
    if (tp.length >= 2) out.push({ a: tp[0], b: tp[1], kind: 'tailplane' });
    if (fin.length >= 2) out.push({ a: fin[0], b: fin[1], kind: 'fin' });
    const pr = rec.hard && rec.hard.props && rec.hard.props[0];
    L = { lines: out, prop: pr || null, span: (rec.b && rec.b.af && rec.b.af.span) || 11 };
    LINES.set(rec, L);
    return L;
  }
  /* which part of the airframe met it, by the line and where along it */
  function partOf(kind        , s        , prop         )         {
    if (kind === 'wing') return s < 0.45 ? 'left wing' : s > 0.55 ? 'right wing' : 'wing';
    if (kind === 'fuselage') return s < 0.12 ? (prop ? 'propeller' : 'nose') : s < 0.7 ? 'fuselage' : 'tail';
    return kind;
  }
  /* (one primitive met by an airframe's line: what it is and where, into M; a mast's half width by the height it is met at
     when the tower is given) */
  const MET      = { what: null, px: 0, py: 0, pz: 0, qx: 0, qy: 0, qz: 0 };
  function meet(M     , ax        , ay        , az        , bx        , by        , bz        , mx        , my        , mz        ,
    x0        , y0        , z0        , x1        , y1        , z1        , R        , tw     , what        )       {
    if (M.what) return;
    const Rof = tw ? (t        ) => radiusAt(tw, t * tw.h) : null;
    if (lineMeets(ax, ay, az, bx, by, bz, mx, my, mz, x0, y0, z0, x1, y1, z1, R, Rof)) { M.what = what; M.px = x0; M.py = y0; M.pz = z0; M.qx = x1; M.qy = y1; M.qz = z1; }
  }
  const CMt = new Float64Array(9), PA = new Float64Array(3), PB = new Float64Array(3);
  /* A Wings aeroplane (planes.ts strike) against the towers: its lines swept through the step, or null. The body's place
     and velocity are its centre of gravity's (north, east, down); a point of it is turned into the battle's frame by its
     attitude (wings.ts dcm), as planes.ts turns its hard points. The step's turning is left out (EST: a 30 deg/s roll
     moves a 172's tip 9 cm in a thirtieth of a second). */
  function strikePlane(sim     , rec     , dt         )                {
    const g = sim._towerGrid, b = rec && rec.b;
    if (!g || !b || !(b.n === b.n)) return null;
    const x = b.e, y = -b.n, z = -b.d, st = dt && dt > 0 ? dt : 0, mx = b.ve * st, my = -b.vn * st, mz = -b.vd * st;
    const Lr = linesOf(rec), reach = Lr.span / 2 + 3 + Math.sqrt(mx * mx + my * my + mz * mz);
    const n = gather(sim, x, y, reach);
    if (!n) return null;
    let any = false;
    for (let i = 0; i < n; i++) { const tw = CAND[i]; if (z - reach <= tw.z0 + tw.h + 2 && z + reach >= tw.z0 - 1) { any = true; break; } }
    if (!any) return null;
    const W = root.CinderWings; if (!W || !W.dcm) return null;
    W.dcm(b, CMt);
    const at = (p          , o              ) => {
      const rx = p[0] - b.cgx, ry = p[1] - b.cgy, rz = p[2] - b.cgz;
      o[0] = b.e + CMt[3] * rx + CMt[4] * ry + CMt[5] * rz; o[1] = -(b.n + CMt[0] * rx + CMt[1] * ry + CMt[2] * rz); o[2] = -(b.d + CMt[6] * rx + CMt[7] * ry + CMt[8] * rz);
    };
    const th = TM.strike.thick;
    for (let i = 0; i < n; i++) {
      const tw = CAND[i], zb = tw.z0, zt = tw.z0 + tw.h;
      if (z - reach > zt + 2 || z + reach < zb - 1) continue;
      for (const Ln of Lr.lines) {
        at(Ln.a, PA); at(Ln.b, PB);
        const ax = PA[0], ay = PA[1], az = PA[2], bx = PB[0], by = PB[1], bz = PB[2];
        const M = MET; M.what = null;
        meet(M, ax, ay, az, bx, by, bz, mx, my, mz, tw.x, tw.y, zb, tw.x, tw.y, zt, th, tw, mastWhat(tw));
        if (tw.platform) meet(M, ax, ay, az, bx, by, bz, mx, my, mz, tw.x, tw.y, zb + tw.platform.z - 2, tw.x, tw.y, zb + tw.platform.z + 3, tw.platform.r + th, null, 'the aerials on the tower');
        if (tw.crown) meet(M, ax, ay, az, bx, by, bz, mx, my, mz, tw.x, tw.y, zb + tw.crown.z0, tw.x, tw.y, zb + tw.crown.z1, tw.crown.r + th, null, "the tower's dressed branches");
        const G = tw.gw, gr = reach + tw.guyR + th;
        for (let o = 0; o < G.length && !M.what; o += 6) if (!offBox(G, o, x, y, z, gr)) meet(M, ax, ay, az, bx, by, bz, mx, my, mz, G[o], G[o + 1], G[o + 2], G[o + 3], G[o + 4], G[o + 5], tw.guyR + th, null, "the tower's guy wire");
        const what = M.what                 ;
        if (what) {
          segSeg(ax, ay, az, bx, by, bz, M.px, M.py, M.pz, M.qx, M.qy, M.qz);
          const part = partOf(Ln.kind, SS.s, !!Lr.prop);
          tw.struck = { t: sim.time || 0, by: rec.id, part: what, with: part };
          TM.stats.strikes++;
          return 'the ' + part + ' struck ' + what;
        }
      }
      /* (the propeller's disc: a sphere of its radius at its hub) */
      if (Lr.prop) {
        at(Lr.prop.at, PA);
        const w = capsuleTower(tw, PA[0] - mx, PA[1] - my, PA[2] - mz, PA[0], PA[1], PA[2], Lr.prop.R);
        if (w) { tw.struck = { t: sim.time || 0, by: rec.id, part: w, with: 'propeller' }; TM.stats.strikes++; return 'the propeller struck ' + w; }
      }
    }
    return null;
  }
  /* A helicopter's disc, a flat drum of its rotor's radius and half thickness hz, swept from its hub's last place to its
     place now, against the towers: the part met, or null */
  function discHit(sim     , x0        , y0        , z0        , x1        , y1        , z1        , R        , hz        )                {
    const n = gather(sim, (x0 + x1) / 2, (y0 + y1) / 2, R + Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)) / 2);
    const zlo = Math.min(z0, z1) - hz, zhi = Math.max(z0, z1) + hz;
    for (let i = 0; i < n; i++) {
      const tw = CAND[i], zb = tw.z0, zt = tw.z0 + tw.h;
      if (zhi < zb || zlo > zt + 1) continue;
      /* the hub's path in plan against the mast at the disc's height, the drum and the crown at theirs */
      let q = segSeg(x0, y0, 0, x1, y1, 0, tw.x, tw.y, 0, tw.x, tw.y, 0), Rm = R + radiusAt(tw, clamp(z1 - zb, 0, tw.h));
      if (q < Rm * Rm) { tw.struck = { t: sim.time || 0, part: mastWhat(tw) }; return mastWhat(tw); }
      const P = tw.platform, Cr = tw.crown;
      if (P && zhi >= zb + P.z - 2 && zlo <= zb + P.z + 3 && q < (R + P.r) * (R + P.r)) { tw.struck = { t: sim.time || 0, part: 'aerials' }; return 'the aerials on the tower'; }
      if (Cr && zhi >= zb + Cr.z0 && zlo <= zb + Cr.z1 && q < (R + Cr.r) * (R + Cr.r)) { tw.struck = { t: sim.time || 0, part: 'branches' }; return 'the tower\'s dressed branches'; }
      /* each guy: its stretch inside the drum's heights, against the hub's path in plan */
      const g = tw.gw, hx = (x0 + x1) / 2, hy = (y0 + y1) / 2, hr = R + tw.guyR + Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)) / 2;
      for (let o = 0; o < g.length; o += 6) {
        const za = g[o + 2], zc = g[o + 5]; if (Math.max(za, zc) < zlo || Math.min(za, zc) > zhi) continue;
        if (offBox(g, o, hx, hy, (za + zc) / 2, hr)) continue;
        const dz = zc - za; let t0 = 0, t1 = 1;
        if (Math.abs(dz) > 1e-9) { const ta = (zlo - za) / dz, tb = (zhi - za) / dz; t0 = Math.max(0, Math.min(ta, tb)); t1 = Math.min(1, Math.max(ta, tb)); if (t0 > t1) continue; }
        const sx = g[o] + (g[o + 3] - g[o]) * t0, sy = g[o + 1] + (g[o + 4] - g[o + 1]) * t0, ex = g[o] + (g[o + 3] - g[o]) * t1, ey = g[o + 1] + (g[o + 4] - g[o + 1]) * t1;
        q = segSeg(x0, y0, 0, x1, y1, 0, sx, sy, 0, ex, ey, 0);
        if (q < (R + tw.guyR) * (R + tw.guyR)) { tw.struck = { t: sim.time || 0, part: 'guy wire' }; return 'the tower\'s guy wire'; }
      }
    }
    return null;
  }
  const FLYING = new Set(['ENROUTE', 'APPROACH', 'LIFTING', 'ORBIT', 'ATTACK', 'HOLDING', 'HOVER']);
  /* the helicopters and the jets against the towers, each step: a rotor that meets a mast or a wire has lost a blade and
     it falls (rotors.ts rotorFail, the battle's own path for a part gone); a jet that meets one is lost (airframe.ts lose:
     its pilot goes, and the airframe's own step flies it on adrift until it meets the ground and crashes there) */
  function strikeOthers(sim     , dt        )       {
    const AF = root.CinderAirframe, FL = root.CinderFlight;
    for (const p of sim.aircraft || []) {
      if (!p || p.gone || !p.fm || p.fm.gnd || !p.af || p.af.crashed || p.af.lost || !Number.isFinite(p.x)) continue;
      if (p.base && p.base.phase === 'away') continue;
      const span = FL && FL.GEAR && FL.GEAR[p.model] ? FL.GEAR[p.model].span : 12, vx = p.fm.vx || 0, vy = p.fm.vy || 0, vz = p.fm.vz || 0;
      const w = sweep(sim, p.x - vx * dt, p.y - vy * dt, p.z - vz * dt, p.x, p.y, p.z, span / 2);
      if (w && AF && AF.lose) { TM.stats.strikes++; AF.lose(sim, p, 'it struck ' + w); }
    }
    for (const h of sim.rotors || []) {
      if (!h || !FLYING.has(h.state) || !((h.h || 0) > 0.5) || !Number.isFinite(h.x)) continue;
      const T = h.type || {}, R = T.rotorR || 8, rz = T.rotorZ ? (Array.isArray(T.rotorZ) ? T.rotorZ[0] : T.rotorZ) : 3.4;
      const base = sim.rotorBase ? sim.rotorBase(h) : groundZ(sim, h.x, h.y) + h.h, hub = base + rz, sp = h.speed || 0;
      const vx = DM.cos(h.angle || 0) * sp, vy = DM.sin(h.angle || 0) * sp, vz = h.vz || 0, B = TM.strike.body;
      const w = discHit(sim, h.x - vx * dt, h.y - vy * dt, hub - vz * dt, h.x, h.y, hub, R, TM.strike.disc)
        || sweep(sim, h.x - vx * dt, h.y - vy * dt, hub - B.drop - vz * dt, h.x, h.y, hub - B.drop, B.r);
      if (w) {
        TM.stats.strikes++;
        if (sim.rotorFail) sim.rotorFail(h, 'blade', 'Its rotor struck ' + w + '.');
        else if (sim.rotorFall) sim.rotorFall(h, 'falls');
      }
    }
  }
  /* the towers standing within R of a point (by their feet) */
  function near(sim     , x        , y        , R        )        {
    const out        = [], L = sim.towers || [];
    const in2 = (tw     ) => (tw.x - x) * (tw.x - x) + (tw.y - y) * (tw.y - y) <= R * R;
    if (R <= 4 * TM.strike.grid && sim._towerGrid) { const n = gather(sim, x, y, R); for (let i = 0; i < n; i++) if (in2(CAND[i])) out.push(CAND[i]); return out; }
    for (const tw of L) if (in2(tw)) out.push(tw);
    return out;
  }
  /* The tallest part of the towers within r of a point in plan, as a battle z (-Infinity for none): a mast whose axis
     stands within r and its own reach at the top (its platform, its crown) at its top; each guy's highest point within r
     of it, its pieces as the battle has them (a straight piece's highest point inside a circle is at one end of the
     stretch inside it). What a pilot sees and keeps above: the rotor's reading of what stands near (rotors.ts
     rotorTopNear) and a jet's of the ground ahead (passes.ts aheadGround). */
  function topAt(sim     , x        , y        , r        )         {
    const n = gather(sim, x, y, r);
    let top = -Infinity;
    for (let i = 0; i < n; i++) {
      const tw = CAND[i], dx = tw.x - x, dy = tw.y - y, w = Math.max(radiusAt(tw, tw.h), tw.platform ? tw.platform.r : 0, tw.crown ? tw.crown.r : 0) + r;
      if (dx * dx + dy * dy <= w * w) { const t = tw.z0 + tw.h + (tw.crown ? 0.5 : 0); if (t > top) top = t; }
      const G = tw.gw;
      if (!G) continue;
      for (let o = 0; o < G.length; o += 6) {
        if ((G[o + 2] > G[o + 5] ? G[o + 2] : G[o + 5]) <= top) continue;
        const p0 = G[o], p1 = G[o + 3], q0 = G[o + 1], q1 = G[o + 4];
        if ((p0 > p1 ? p0 : p1) < x - r || (p0 < p1 ? p0 : p1) > x + r || (q0 > q1 ? q0 : q1) < y - r || (q0 < q1 ? q0 : q1) > y + r) continue;
        /* (the stretch of the piece in plan within r of the point: |P + t (Q - P) - X| <= r) */
        const ex = G[o + 3] - G[o], ey = G[o + 4] - G[o + 1], fx = G[o] - x, fy = G[o + 1] - y, a = ex * ex + ey * ey, b = 2 * (fx * ex + fy * ey), c = fx * fx + fy * fy - r * r;
        let t0        , t1        ;
        if (a < 1e-12) { if (c > 0) continue; t0 = 0; t1 = 1; }
        else {
          const D = b * b - 4 * a * c; if (D < 0) continue;
          const sq = Math.sqrt(D); t0 = (-b - sq) / (2 * a); t1 = (-b + sq) / (2 * a);
          if (t1 < 0 || t0 > 1) continue;
          if (t0 < 0) t0 = 0; if (t1 > 1) t1 = 1;
        }
        const za = G[o + 2] + (G[o + 5] - G[o + 2]) * t0, zb = G[o + 2] + (G[o + 5] - G[o + 2]) * t1, t = za > zb ? za : zb;
        if (t > top) top = t;
      }
    }
    return top;
  }
  /* the same as a height over the ground under the point (0 for nothing), as the rotor's grid gives what stands near */
  function topNear(sim     , x        , y        , r        )         {
    if (!sim._towerGrid) return 0;
    const t = topAt(sim, x, y, r);
    return t > -Infinity ? Math.max(0, t - groundZ(sim, x, y)) : 0;
  }

  /* ---- the engine ------------------------------------------------------------------------------------------------ */

  if (root.CinderEngine) {
    root.CinderEngine.system({
      name: 'towers.place', reads: ['ground', 'atlas', 'power', 'objects'], writes: ['towers', 'objects', 'zones', 'dressing'], phase: 'start',
      when: (sim     ) => TM.on === true && !sim._towersPlaced,
      run(sim     ) { place(sim); },
    });
    root.CinderEngine.system({
      name: 'towers.state', reads: ['towers', 'planes', 'rotors', 'aircraft', 'power', 'weather.sky'], writes: ['towers.state'], phase: 'end', every: TM.every,
      after: ['planes.fly', 'rotors.fly', 'airframe.body', 'towers.strike'],
      when: (sim     ) => !!(sim.towers && sim.towers.length),
      run(sim     , dt        ) { stateStep(sim, dt); },
    });
    /* (only `after`, never `before`, as towbar.ts warns: the engine orders every system by these edges whatever its `when`,
       and a `before` here moved 26 of the battle's own end-phase systems in every battle, towers or none) */
    root.CinderEngine.system({
      name: 'towers.strike', reads: ['towers', 'rotors', 'aircraft'], writes: ['rotors', 'aircraft'], phase: 'end',
      after: ['rotors.fly', 'airframe.body'],
      when: (sim     ) => !!(sim.towers && sim.towers.length && ((sim.rotors && sim.rotors.length) || (sim.aircraft && sim.aircraft.length))),
      run(sim     , dt        ) { strikeOthers(sim, dt); },
    });
  }

  root.CinderTowers = {
    model: TM, kinds: TM.kinds, place, make, add, lightOn, intensity, beamOf, lightAt, hit, sweep, near, skyLux, photocell, activeOf,
    state: stateStep, strikePlane, discHit, rulesOf, runways, heightLimit, obstruction, radiusAt, frameOf, toBattle, toWorld, mapClass, worldClass,
    roomFor, insideOK, onField, eachFlyer, guyAt, sagOf, strandOf, topAt, topNear,
  };
  if (typeof module !== 'undefined') module.exports = root.CinderTowers;
})(typeof globalThis !== 'undefined' ? globalThis : this);

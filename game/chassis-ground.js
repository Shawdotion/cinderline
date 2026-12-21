/* GENERATED from src/chassis-ground.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The chassis (piece 4): the ground a vehicle drives on, and what it meets.

   The body (chassis.ts) stands its wheels on the ground's height and asks two questions of this file through its hooks:
   what the ground under a wheel is to it (S.chassisModel.soilGrip, once a wheel a battle step), and what else touches the
   body (S.chassisModel.contacts, every substep). Everything here is read from what the battle already knows, and what it
   did not know (how wet the ground is, whether it is frozen, how deep the snow lies) is added to the battle as a function
   anyone may ask, men as well as wheels (P.groundState, P.groundKindAt).

     THE DAY'S GROUND  P.groundState(): how wet the top soil is (0 dry to 1 running with water), frozen or not, how much
                       snow lies (m), whether the roads are wet or icy. From the atlas's record where the battle has one
                       (its snow, its frost, its temperatures, and the rain of the ten days before, each day's counting
                       0.85 of the next's: an antecedent precipitation index, Kohler and Linsley 1951, 25 mm of it and
                       the top soil is saturated, EST); otherwise from the biome and the weather (the thaw is mud, the
                       summer steppe dry, the winter district snow over frozen ground; rain wets any of them).
     THE GROUND'S KIND P.groundKindAt(x, y): water over a river's bed or the sea's; the beach's sand by the water; then
                       the sward's grid (sward.js), the battle's one picture of its ground: a made road by its surface,
                       the groves' floor, the open ground's look (grass, meadow, earth, plough, forest floor, sand,
                       reeds). The sward paints a mud zone as earth and rubble as bare, so those two are asked of the
                       battle's zones. Where the sward's earth may be a dirt road, where its cell is coarser than a metre
                       (a big map paints a road's edge as what is beside it), and where a map paints its own look (the
                       sward leaves it blank), the battle's road index says what road it is on; the river map's runway,
                       taxiway and apron are its own rectangles; the rest is loam. The sward and the day are read once
                       a battle step.
     RUTS              P.rutAt(x, y): how deep the ground has been pressed there (m), kept by place for the battle, so
                       a wheel in another's rut (the rear tyre behind the front, a lorry in a tank's track) presses only
                       what the soil has sprung back and what its own load adds (Wong: the passes after the first do
                       little more work). A wheel reads the rut as it enters a place; its own pressing, while it stands
                       in it, is not a pass before it.
     SOFT GROUND       Bekker's pressure and sinkage, p = (kc / b + kphi) z^n: a contact b wide pressing p sinks z. The
                       work of pressing that rut, R = b kc' z^(n+1) / (n+1) a metre run (kc' = kc / b + kphi), is the
                       ground's rolling resistance, and over the load N = p b l it is the coefficient rr = z / ((n+1) l).
                       Grip is the soil's shear, Coulomb's: tau = c + p tan(phi) at most, so a contact's grip is
                       c / p + tan(phi) of its load (Micklethwaite); a track's shear builds over its length by
                       Janosi and Hanamoto, tau = tau_max (1 - exp(-j / K)), which the chassis works out from tK = K. A
                       tyre flattens on soft ground: it presses no harder than its inflation and carcass bear (200 kPa,
                       EST), and its patch lengthens instead. So a 62 t tank on 0.635 m pads presses 97 kPa, and for
                       each tonne it carries sinks less than a lorry's tyre pressing 200.
     THE SOILS         Wong, Theory of Ground Vehicles, Table 2.3 (Bekker's and Wong's measured terrains): dry sand (LLL),
                       LETE sand (firm, the wet sand by the water, EST to call it so), Grenville loam (firm field),
                       North Gower clayey loam (damp), Rubicon sandy loam (loose: a ploughed field), the Thai clayey soil
                       at 38 and 55 per cent moisture (wet clay; mud), the WES lean clay at 32 per cent (deep mud, where
                       a mud hole is running wet: past its bearing a lorry's tyre goes down to its axle), snow (U.S.,
                       Harrison). Their K: Wong's own
                       guidance as recalled, 1 cm for firm sandy ground, 2.5 cm for loose sand, 0.6 cm for clay at its
                       most compact; 1.5 to 2.5 cm here for loams and wet clay and 2.5 for snow (EST). A ground between
                       two of them by its wetness is worked out as both and weighed.
     HARD GROUND       A tyre's peak on a made road against its peak on dry asphalt (Wong Table 1.3, after Taborek:
                       asphalt dry 0.8 to 0.9, wet 0.5 to 0.7; gravel 0.6; earth road dry 0.68, wet 0.55; packed snow 0.2;
                       ice 0.1), and the rolling resistance a surface adds to a tyre's own on concrete (rolled gravel 0.02,
                       unpaved road 0.05, against 0.013: Taborek). Setts wet, rubble and frozen ground EST.
     WHAT IT MEETS     Every substep the hull's box (belly to roof), the turret's box, the wheels (or a track's end
                       rollers and lower run) and the gun's barrel are tried against what stands near: the battle's
                       objects (walls of buildings, trees' trunks, sandbags, logs, cars, containers: whatever is standing
                       and the vehicle cannot push through by the battle's own crush levels, trees.js), and other hulls.
                       Two boxes touch by the separating axes (Gottschalk's fifteen): the axis they overlap least along is
                       the contact's normal and the overlap its depth, so a hull is pushed back out of a thin wall the way
                       it came in, never through it, however deep it got. The force acts where the boxes' edges cross
                       each other (the middle of those crossings), as a spring and damper, k d - c dd/dt, pushing only,
                       with friction along it held to mu N and never more than would stop the slip in a substep. The
                       spring is the hitter's own front giving: half its mass ringing at 8 Hz, damped at 0.8 of critical
                       (EST), so a Mule into a wall at 8 m/s goes 10 to 11 cm in and comes back at 16 to 23 % of its
                       speed (23 % off a wall that does not give; 16 % off a 0.55 m brick wall it cracks: walls.cjs).
                       Against a light thing the spring is no stiffer than lets the thing ring at 20 Hz, damped on the
                       pair's own mass, so a crate struck by a tank is stable at the chassis's substep.
     WHAT GIVES        What it meets gives by what it is (its box, its material's row in materials.ts, its hp), never by
                       the hitter's mass. A thing standing loose on the ground (crates, a bale, sandbags, a car, a
                       container) is its own mass (the battle's rule for a piece: its box at its material's pieceKg,
                       holdout.js) and slides once pushed past its friction, mu m g (mu 0.6, EST); it is moved in the
                       battle and the grid told (living.js: a car pushed). A thing built in place (a wall, a bank, a tree,
                       anything of a building) is a piece of itself pushed out of line: the length of it that moves with
                       the push (the contact's width and its height either side, the load spreading at 45 degrees, EST)
                       weighs what that much of its material weighs, and holds until the push passes what bends it at
                       its root: a free-standing wall a cantilever, M = (f_t L t^2 / 6 + W t / 2) at the push's height; a
                       building's wall held at its floors, 8 M / h. f_t is masonry's flexural tension, 0.25 MPa (Eurocode
                       6 gives 0.1 to 0.4), concrete's a tenth of its strength, wood's and steel's their own; a fill
                       (sand, earth) is pushed by Rankine's passive pressure, 1/2 rho g h^2 Kp, Kp 3 (phi 30 degrees);
                       hedges, stud walls and canvas by EST shares a metre. Pushed its own thickness out of line it is
                       broken, as the battle breaks a thing (trees.js crushUnder: a breach the vehicle's width in a long
                       one, a tree felled, else crushed), its hp falling on the way. So a heavy hull drives through what
                       a light one is stopped by, by its momentum, not by a rule. A material the battle gives no strength
                       holds as before. A thing pushed into another stops (jammed) and is then crushed as a built one.
                       Anything a body was put down in (made, placed by a generator) is let be until the two are apart.
     OTHER BODIES      A box that moves. The body stepped first works the pair out for both: it pushes itself and gives
                       the other the equal and opposite force, recorded for the moment of the step it fell in when the
                       other is still to be stepped (and the other's answer run on in its prediction, so this body meets
                       the other where it will really be), or at once, as an impulse to the state it ended the step with,
                       when the other's turn is over (stepped already, or asleep and passed by): momentum is kept,
                       whichever is stepped first. A convoy lorry is a body; aircraft standing are fixed boxes. Whatever
                       the vehicle can push through by the battle's crush levels (a sapling, a hedge, a low garden wall
                       for a tank) the battle crushes as it always has (trees.js crushUnder), when the hull is over it
                       and moving.
     THE GUN           The barrel is a rod from the mantlet to the muzzle, turning with the turret: against the ground at
                       four points along it, each bearing what Bekker gives a plate the barrel's width (so it digs a long
                       way into soft ground before it holds the hull's nose; rigid on a road, frozen ground or a wall),
                       and against what stands and other hulls as a box the barrel's width. It is held to the turret by
                       the traverse drive, which bears no more than its torque about the ring (the turret's inertia
                       brought to its slew rate in half a second, EST), so the barrel never turns the hull: the drive
                       stalls (the battle's slew into what the barrel touches is undone) or slips round. A tank nosing
                       into a ditch digs its gun in (b.gnd.gunDug: how deep, m). Elevation is not modelled: the barrel
                       stands where the turret holds it.
     WATER             The hull's box (as drawn: 0.94 of its length, 0.86 of its breadth, from the belly to the roof) and
                       the turret's, in columns, against the water's level: each column's share below the level displaces
                       its volume, Archimedes, at the middle of what is under (a welded hull all of it, a soft-skin's
                       box only 0.3: its cab, tanks and tyres; EST); the water drags each column, 0.5 rho Cd A
                       v |v| along each of the body's axes, and a heave's waves take a tenth of critical. A hull that is
                       not sealed fills through its openings once the water is over its sill (half the hull's height,
                       EST), Q = 0.6 A sqrt(2 g h) through 0.03 m^2 (EST), and loses that buoyancy: a light lorry floats
                       a while and then goes down. An engine whose intake (0.7 of the hull's height) is under water is
                       drowned (b.drowned, latched; the engine should stop on it: a request to piece 3, which does not
                       read it yet). A class that swims (amphibians.js `swim`)
                       is sealed and pushes itself afloat: its water drive's thrust is the hull's drag at its swimming
                       speed, so on the throttle it swims at it.
                       (Open water) On a sea with waves (waves.ts), each column's level is the sea's surface where that
                       column stands: read once a step at the hull's middle and its four corners, as a plane, a twist and
                       a bowl in the hull's own axes, and moved on through the substeps at the surface's own rate. The
                       drag and the heave's damping are on the hull's way through the water, the water's own orbit
                       taken off: a hull lying in a sea is carried round with it, not dragged.

   S.chassisGround.on false: the hooks answer nothing and every wheel is on a made dry road, with no walls. EST unless a
   source is named. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const DM = root.CinderDMath;
  const sqrt = Math.sqrt, abs = Math.abs;
  const clamp = (v        , a        , b        ) => v < a ? a : v > b ? b : v;
  const RAD = Math.PI / 180;

  const GM      = {
    on: true,
    /* the peak a tyre's own figure means: its grip on dry asphalt (Wong Table 1.3, after Taborek: 0.8 to 0.9) */
    tyre: 0.85,
    /* kPa: the most a tyre presses on ground that gives (its inflation, 1.4 to 1.7 bar, and its carcass's share; EST) */
    pTyre: 200,
    /* m: no contact sinks deeper; past it the vehicle is on its belly (EST: about a big wheel's radius) */
    sinkMax: 0.5,
    /* of the snow's depth, the most a contact packs it down (fresh snow of 100 to 200 kg/m^3 packs to about 500; EST) */
    snowPack: 0.7,
    /* s: the time a wheel's load is taken over for its rut (EST) */
    rutT: 0.2,
    /* a contact with a wall, a trunk or another hull: the body's share (1 / share) ringing at f, its damping, its friction;
       (soak fix) the depth over which a contact's damping comes in on its way in (m, EST: the crush's area grows from a
       point over its first centimetre) */
    wall: { f: 8, zeta: 0.8, share: 2, mu: 0.5, ramp: 0.01 },
    /* m: the deepest a contact pushes from (EST) */
    deepest: 0.3,
    /* the gun's barrel: its width a unit of the class's barrelWidth (m; a 120 mm gun's barrel some 0.16 m), points along it */
    barrel: { d: 0.04, n: 4, mu: 0.5 },
    /* the turret and its traverse drive (EST): an armoured turret's box weighs some 2000 kg/m^3, never more than 0.3 of the
       vehicle (an MBT's turret is 0.25 to 0.33 of it); the drive brings it to its slew rate in `spin` s, and that torque
       is the most it bears about the ring */
    turret: { rho: 2000, share: 0.3, spin: 0.5 },
    /* what a vehicle meets gives (EST, see WHAT GIVES): a loose thing's friction on the ground; the fastest a light thing
       is let ring against a hull (Hz: 20, so it is stable at the chassis's 1/240 s substep); Rankine's passive
       coefficient for a fill; the shares a metre of the push's width of a hedge, a stud wall and a sheet (N/m); masonry's
       flexural tension (MPa) */
    obj: { mu: 0.6, cap: 20, Kp: 3, leafy: 20e3, stud: 30e3, sheet: 2e3, ftMasonry: 0.25 },
    /* ruts (EST): the map's cell (m), the share of a rut the soil springs back, the most cells a battle keeps */
    rut: { c: 0.25, rebound: 0.1, max: 400000 },
    /* water: fresh and sea (kg/m^3); a box's drag across its faces and up and down; a heave's own damping (of critical);
       the leak's area (m^2) and its coefficient; the share of a hull's box that is air inside; the intake's and the sill's
       heights (of the hull's) */
    water: { rho: 1000, sea: 1025, Cd: 1.0, Cdz: 1.2, heave: 0.1, leak: 0.03, Cq: 0.6, inside: 0.5, intake: 0.7, sill: 0.5, cols: [4, 3],
      soft: 0.3, softAir: 0.25, softLeak: 0.15 },
    /* (soak fix) kg: a landing craft as it runs in, laden (seaborne.js's kinds; the hull the bodies meet, with its mass):
       the LCVP 8.2 t light (US Navy, 18,000 lb) and some 3.7 t of men or cargo (8,100 lb); the LCA 9 t and her 36 men;
       the LCT Mk 5 286 t loaded; the LCAC 87 t light, 170 to 182 t at full load; a 9 m military RHIB and a 7.5 m
       uncrewed boat EST. A craft of another kind: its box to its draught, half full (EST). */
    craft: { lcvp: 12000, lca: 13500, lct: 286000, lcac: 170000, rhib: 5000, usv: 2500 }                          ,
    /* when true the last step's contacts are kept on each body (b.gnd.trace) for the overlays and the probes */
    trace: false,
    stats: { soil: 0, gathers: 0, pairs: 0, touching: 0, wheels: 0, water: 0, kicks: 0, broken: 0, shoved: 0, stalls: 0, found: 0, woken: 0 },
  };
  S.chassisGround = GM;

  /* ---- the day's ground ------------------------------------------------------------------------------------------- */

  const DAY = 86400;
  /* How wet each biome's open ground is with no rain falling (0 dry to 1 saturated; EST from the biomes' own notes:
     the thaw "has left mud", woodland is "wet temperate", the summer steppe "dry grass burnt pale"). */
  const WET                         = { winter: 0.3, thaw: 0.85, woodland: 0.5, summer: 0.15, arid: 0.05, ashen: 0.3, tropical: 0.4 };
  /* (Lie of the land) the same numbers for whoever digs for the country's water: a made road's ditch (battlefield.js
     S.roadBeds.drain) and the field drains (lie.ts) are sized by how wet the country lies */
  S.biomeWet = WET;
  const STATE = new WeakMap          ();
  /* what a battle step keeps for all its bodies (stepStart, below): its battle, its time and length, the sward, the day */
  const STEP = { sim: null       , time: NaN, T: 1 / 30, sward: null       , st: null        };
  /* the ruts each battle keeps (below) */
  const RUTS = new WeakMap                                                                        ();
  P.groundState = function (         )      {
    const A = this.atlas && this.atlas.when ? this.atlas : null;
    /* kept while the day is the same: asked by every wheel every step, so it is compared field by field, never built
       into a key */
    const K0 = STATE.get(this), at = A ? A.when.t : NaN, doy = this.season ? this.season.doy : NaN;
    if (K0 && K0.biome === this.biome && K0.weather === this.weather && K0.atlas === A && Object.is(K0.at, at) && Object.is(K0.doy, doy)) return K0.st;
    const bk = (this.biome && this.biome.key) || 'winter', wx = this.weather || 'CLEAR';
    const rain = wx === 'RAIN' || wx === 'STORM';
    let wet = 0, frozen = false, snow = 0, tempC = NaN, source = 'biome';
    if (A) {
      source = 'atlas';
      const se = A.season || {}, we = A.weather || {};
      snow = Math.max(0, (se.snowCm || 0) / 100);
      tempC = we.tempC != null ? we.tempC : NaN;
      const mean = we.dayMeanC != null ? we.dayMeanC : tempC;
      /* the top soil frozen hard: a day whose mean is two degrees under freezing (EST) */
      frozen = mean <= -2;
      /* the rain of the ten days before (today's if it is raining), each day's 0.85 of the next's: snow that fell does not
         count until it melts */
      let api = we.kind === 'RAIN' ? (we.precipMm || 0) : 0;
      const T = S.atlasTime;
      try {
        const w = A.where || {};
        const place = { sheet: w.sheet || null, x: w.x, y: w.y, lat: w.lat, lon: w.lon, elev: w.elev, sea: w.y != null ? Math.max(0, 430 - w.y) : 400, land: w.land, zone: A.when.zone };
        let f = 1;
        for (let k = 1; k < 10; k++) {
          f *= 0.85;
          const d = T.weather(place, A.when.t - k * DAY);
          if (d && d.kind === 'RAIN') api += f * (d.precipMm || 0);
        }
      } catch (e) { /* no atlas clock: today alone */ }
      wet = clamp(api / 25, 0, 1);
      /* lying snow melting, or gone in the last days: the ground under it is wet through */
      if (snow > 0 && mean > 0) wet = Math.max(wet, 0.8);
      if (we.kind === 'RAIN') wet = Math.max(wet, 0.5);
      /* the atlas's days are given to a tenth of a millimetre and a degree; this to a twentieth, so the last bit of a
         logarithm in the atlas's weather (Math's, not CinderDMath's) never moves a battle */
      wet = Math.round(wet * 20) / 20;
    } else {
      wet = (WET[bk] != null ? WET[bk] : 0.4) + (rain ? 0.35 : wx === 'FOG' ? 0.05 : 0);
      wet = clamp(wet, 0, 1);
      snow = this.biome && this.biome.snowCover ? 0.25 : wx === 'SNOWFALL' ? 0.05 : 0;
      frozen = bk === 'winter';
    }
    /* the roads: wet in the rain and while the ground is running with it; icy where it freezes on them */
    const roadWet = rain || wet >= 0.7;
    const ice = frozen && (rain || roadWet);
    const st = { wet, frozen, snow, rain, roadWet, ice, tempC, source };
    STATE.set(this, { st, biome: this.biome, weather: this.weather, atlas: A, at, doy });
    return st;
  };

  /* ---- the ground's kind at a point --------------------------------------------------------------------------------- */

  const KN = ['?', 'road', 'setts', 'gravel', 'track', 'rubble', 'mud', 'sand', 'beach', 'loam', 'plough', 'forest', 'marsh', 'bed', 'seabed', 'gravel bed'];
  const ROAD = 1, SETTS = 2, GRAVEL = 3, TRACK = 4, RUBBLE = 5, MUD = 6, SAND = 7, BEACH = 8, LOAM = 9, PLOUGH = 10, FOREST = 11, MARSH = 12, BED = 13, SEABED = 14, GBED = 15;
  /* a road's surface (sward.js SURFACE's words) as a kind */
  const BY_SURFACE                         = { asphalt: ROAD, concrete: ROAD, slabs: ROAD, airfield: ROAD, flags: ROAD, paving: ROAD, deck: ROAD, quay: ROAD,
    setts: SETTS, cobbles: SETTS, gravel: GRAVEL, ballast: GRAVEL, dirt: TRACK, earth: TRACK, mud: TRACK, sand: SAND, grass: LOAM };
  /* the sward's kinds (sward.js K: none 0, asphalt 1, slabs 2, airfield 3, setts 4, flags 5, gravel 6, grass 7, meadow 8,
     earth 9, plough 10, quay 11, ballast 12, sand 13, deck 14, forest 15, snow 16, reeds 17) as kinds */
  const BY_SWARD = [0, ROAD, ROAD, ROAD, SETTS, ROAD, GRAVEL, LOAM, LOAM, LOAM, PLOUGH, ROAD, GRAVEL, SAND, ROAD, FOREST, LOAM, MARSH];
  /* The road at a point, or null, from the battle's own index of its roads' segments (town-raise.js roadSegmentIndex,
     which drive.js onRoad asks the same way): the road itself, for its surface. */
  let hitRoad      = null, hx = 0, hy = 0;
  const A_ROAD = { surface: 'asphalt' };
  const onSeg = (s     ) => {
    const dx = s.bx - s.ax, dy = s.by - s.ay, l2 = dx * dx + dy * dy || 1;
    const t = clamp(((hx - s.ax) * dx + (hy - s.ay) * dy) / l2, 0, 1), px = s.ax + dx * t - hx, py = s.ay + dy * t - hy;
    if (px * px + py * py <= s.half * s.half) { hitRoad = s.road; return true; }
    return false;
  };
  function roadAt(sim     , x        , y        )      {
    const R = sim.roads;
    if (!R || !R.length) return null;
    if (!sim.roadSegmentIndex) return sim.onRoad && sim.onRoad(x, y) ? A_ROAD : null;
    const X = sim.roadSegmentIndex();
    hitRoad = null; hx = x; hy = y;
    if (X.I) X.I.any(X.segs, x - 0.5, y - 0.5, x + 0.5, y + 0.5, onSeg); else X.segs.some(onSeg);
    return hitRoad;
  }
  const roadKind = (r     ) => r.surface != null && BY_SURFACE[r.surface] ? BY_SURFACE[r.surface] : r.track ? TRACK : ROAD;
  /* the sward's made surfaces (its kinds 1 to 6, 11, 12, 14) */
  const MADE = [0, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 0, 1, 0, 0, 0];
  /* (Crags 7.276) a crag's bare rock under a wheel: hard, and it does not sink, as a made road (EST) */
  BY_SWARD[20] = ROAD; MADE[20] = 1;
  function kindAt(sim     , x        , y        )         {
    /* water first: it comes and goes with the tide */
    if (sim.waterDepth && (sim._chanIndex || sim.seaDepth)) {
      const d = sim.waterDepth(x, y);
      if (d > 0.05) return sim.seaDepth && sim.seaDepth(x, y) > 0.05 ? SEABED : BED;
    }
    if (sim.shoreAt) { const s = sim.shoreAt(x, y); if (s === 'surf' || s === 'deep') return BEACH; if (s === 'sand') return SAND; }
    /* (The arena 7.189) a floor laid over the ground (sim.floors: a hall's sealed floor, a yard's concrete pad): hard, a
       road's to a boot and to a wheel, whatever the ground under it was */
    const FL = sim.floors;
    if (FL) for (let i = 0; i < FL.length; i++) { const f = FL[i]; if (x >= f.x0 && x <= f.x1 && y >= f.y0 && y <= f.y1) return ROAD; }
    /* the sward's picture of the ground: a made road by its surface stands over anything under it */
    let sk = 0, coarse = false;
    if (sim.swardGrid) {
      const G = STEP.sim === sim && STEP.time === sim.time ? STEP.sward : sim.swardGrid();
      if (G && G.kind) { const i = Math.floor(x / G.c), j = Math.floor(y / G.c); if (i >= 0 && j >= 0 && i < G.w && j < G.h) sk = G.kind[j * G.w + i]; coarse = G.c > 1; }
    }
    /* a bed of loose gravel laid on the ground (sim.grounds: a circuit's trap), unless a made road other than a gravel one
       crosses it (the sward paints the bed's gravel as gravel, a made surface: it is not one) */
    if (sim.groundLaidAt && !(MADE[sk] && sk !== 6)) { const g = sim.groundLaidAt(x, y); if (g && g.bed > 0) return GBED; }
    if (MADE[sk]) return BY_SWARD[sk];
    /* the battle's mud and rubble (the sward paints mud as earth and rubble bare) */
    const Z = sim.zones;
    let grove = false;
    if (Z) for (let i = 0; i < Z.length; i++) {
      const z = Z[i];
      if (z.type !== 'mud' && z.type !== 'rubble' && z.type !== 'grove') continue;
      const dx = x - z.x, dy = y - z.y;
      if (dx * dx + dy * dy >= z.r * z.r) continue;
      if (z.type === 'grove') grove = true; else return z.type === 'mud' ? MUD : RUBBLE;
    }
    /* earth is a dirt road or bare ground to the sward; nothing painted is a map that paints its own look; and where its
       cell is coarser than a metre (a big map) a road's edge is painted as what is beside it: the road index says */
    if (sk === 0 || sk === 9 || coarse) { const r = roadAt(sim, x, y); if (r) return roadKind(r); }
    if (sk) return BY_SWARD[sk];
    const RP = sim.riverPlace && S.riverPlace;
    if (RP) {
      const Rw = RP.runway, Tw = RP.taxiway, Ap = RP.apron;
      if (Rw && x >= Rw.x0 && x <= Rw.x1 && abs(y - Rw.y) <= Rw.w / 2) return ROAD;
      if (Tw && x >= Tw.x0 && x <= Tw.x1 && abs(y - Tw.y) <= Tw.w / 2) return ROAD;
      if (Ap && x >= Ap.x0 && x <= Ap.x1 && y >= Ap.y0 && y <= Ap.y1) return ROAD;
    }
    return grove ? FOREST : LOAM;
  }
  /* For anyone: the ground's kind at a point, by name. */
  P.groundKindAt = function (           x        , y        )         { return KN[kindAt(this, x, y)]; };

  /* ---- the soils ----------------------------------------------------------------------------------------------------

     n; kc (kN/m^(n+1)); kphi (kN/m^(n+2)); c (kPa); phi (degrees); K (m). Wong, Theory of Ground Vehicles, Table 2.3. */
                                                                                                                    
  const bek = (n        , kc        , kphi        , c        , phi        , K        , name        )      => ({ n, kc, kphi, c, phi, K, name, tp: DM.tan(phi * RAD) });
  const SOIL = {
    drySand: bek(1.1, 0.99, 1528.43, 1.04, 28, 0.025, 'dry sand'),          // dry sand (Land Locomotion Laboratory)
    wetSand: bek(0.79, 102, 5301, 1.3, 31.1, 0.01, 'wet sand'),              // LETE sand (Wong): the firm wet sand by the water (EST to call it so)
    firm: bek(1.01, 0.06, 5880, 3.1, 29.8, 0.01, 'firm loam'),               // Grenville loam, 24 % moisture (Wong)
    damp: bek(0.73, 41.6, 2471, 6.1, 26.6, 0.015, 'damp loam'),              // North Gower clayey loam, 46 % (Wong)
    loose: bek(0.66, 6.9, 752, 3.7, 29.8, 0.015, 'ploughed loam'),           // Rubicon sandy loam, 43 % (Wong)
    clay: bek(0.5, 13.19, 692.15, 4.14, 13, 0.02, 'wet clay'),               // clayey soil (Thailand), 38 %
    mud: bek(0.7, 16.03, 1262.53, 2.07, 10, 0.02, 'mud'),                    // clayey soil (Thailand), 55 %
    deep: bek(0.15, 1.52, 119.61, 13.79, 11, 0.02, 'deep mud'),              // lean clay (WES), 32 %: past its bearing a heavy tyre goes down to its axles
    snow: bek(1.6, 4.37, 196.72, 1.03, 19.7, 0.025, 'snow'),                 // snow (U.S., Harrison)
    gravelBed: bek(1.1, 0.99, 1528.43, 1.04, 28, 0.025, 'loose gravel'),         // a gravel trap's bed: the dry sand's figures (EST: the nearest measured terrain)
  };
  S.chassisSoils = SOIL;
  /* The two soils a kind is between, and how far between, by the day's wetness. */
  const PAIR                                = { a: SOIL.firm, b: SOIL.firm, t: 0 };
  function soilsOf(kind        , wet        )                     {
    switch (kind) {
      case LOAM: case FOREST:
        if (wet <= 0.5) { PAIR.a = SOIL.firm; PAIR.b = SOIL.damp; PAIR.t = wet / 0.5; } else { PAIR.a = SOIL.damp; PAIR.b = SOIL.clay; PAIR.t = (wet - 0.5) / 0.5; }
        return PAIR;
      case PLOUGH: PAIR.a = SOIL.loose; PAIR.b = SOIL.clay; PAIR.t = wet; return PAIR;
      case MUD:
        if (wet <= 0.5) { PAIR.a = SOIL.clay; PAIR.b = SOIL.mud; PAIR.t = wet / 0.5; } else { PAIR.a = SOIL.mud; PAIR.b = SOIL.deep; PAIR.t = (wet - 0.5) / 0.5; }
        return PAIR;
      case MARSH: PAIR.a = SOIL.deep; PAIR.b = SOIL.deep; PAIR.t = 0; return PAIR;
      case BED: PAIR.a = SOIL.mud; PAIR.b = SOIL.mud; PAIR.t = 0; return PAIR;
      case SAND: PAIR.a = SOIL.drySand; PAIR.b = SOIL.wetSand; PAIR.t = wet; return PAIR;
      case BEACH: case SEABED: PAIR.a = SOIL.wetSand; PAIR.b = SOIL.wetSand; PAIR.t = 0; return PAIR;
      /* a bed of loose rounded gravel: cohesionless and free-draining, the nearest measured terrain the dry sand (Wong's
         LLL dry sand: n 1.1, phi 28 deg), whatever the day (rain runs through it; EST to take it so). A patrol car's tyre
         sinks 0.12 m in it, and the car coasting through it is slowed at about 0.2 g (racing-3/trap.cjs): AASHTO's
         arrester-bed rolling resistance is 0.15 of the load in sand and 0.25 in pea gravel */
      case GBED: PAIR.a = SOIL.gravelBed; PAIR.b = SOIL.gravelBed; PAIR.t = 0; return PAIR;
    }
    return null;
  }
  /* One soil under a contact carrying Wk (kN) on a patch b wide (m): a wheel of diameter D (m), or a track's plate lp long
     (D 0); the share of the rut's work it pays (a track's road wheel: its pitch over the track's length); sinking no more
     than zcap (m). Its sinkage, the rolling resistance of pressing it (of the load), its grip c / p + tan(phi), its K, its
     mean pressure.
       A track's plate: p = Wk / (b l) and p = (kc / b + kphi) z^n, so z = (Wk / (l (kc + b kphi)))^(1/n).
       A wheel sinks until the arc it touches bears it (Bekker's rigid wheel): its contact lengthens as it sinks, l about
       sqrt(D z), and Wk = (3 - n) (kc + b kphi) sqrt(D) z^((2n+1)/2) / 3, so z = (3 Wk / ((3 - n) (kc + b kphi) sqrt(D)))^(2/(2n+1)).
       That goes as the load to the power 2/(2n+1) (1.5 in deep mud), not 1/n as a plate's (6.7 there), which is why a
       wheel in deep mud settles where a plate of its patch would vanish.
       A tyre is not a rigid wheel: on firm ground it stands on its own flattened patch (lp, the chassis's), a plate,
       pressing no harder than its inflation and carcass bear (it lengthens past that). It touches the ground over the
       longer of its patch and the arc it would sink to, so it sinks the lesser of the two ways, and the change from one
       to the other is smooth.
     The rut's work a metre run, R = (kc + b kphi) z^(n+1) / (n+1) (the pressure integrated down the rut), over the load.
     In a rut already pressed to z0 the soil bears to that depth with little more work (it is compacted, and springs
     back only a little: Wong's repeated loading), so the contact sinks to the deeper of its own z and z0 and does the
     work from z0 down: R = (kc + b kphi) (z^(n+1) - z0^(n+1)) / (n+1). */
  const ONE = { z: 0, rr: 0, mu: 0, K: 0, p: 0 };
  function bekker(s     , Wk        , b        , D        , lp        , share        , zcap        , z0        )             {
    let l = lp;
    if (D > 0 && Wk / (b * l) > GM.pTyre) l = Wk / (GM.pTyre * b);
    /* a plate b wide and l long: Bekker's b is its smaller side */
    let kk = b * (s.kc / Math.min(b, l) + s.kphi);
    let z = DM.pow(Wk / (l * kk), 1 / s.n);
    if (D > 0) {
      const kw = s.kc + b * s.kphi, zr = DM.pow(3 * Wk / ((3 - s.n) * kw * sqrt(D)), 2 / (2 * s.n + 1));
      if (zr < z) { z = zr; l = sqrt(D * zr); kk = kw; }
    }
    if (z > zcap) z = zcap;
    const zr = z0 > 0 ? Math.min(z0, zcap) : 0;
    if (z < zr) z = zr;
    const p = Wk / (b * Math.max(l, 1e-3));
    const R = kk * (DM.pow(z, s.n + 1) - (zr > 0 ? DM.pow(zr, s.n + 1) : 0)) / (s.n + 1);
    ONE.z = z; ONE.rr = R * share / Wk; ONE.mu = s.c / p + s.tp; ONE.K = s.K; ONE.p = p;
    return ONE;
  }
  /* What a kind of ground is to a contact today. N (N) on a patch bw wide and bl long (m). o.track: a track's road wheel
     (a plate, never a tyre's flattening); o.lane: the length its rut is shared over (the track's ground length); o.wheel:
     the chassis's wheel (its radius, and whether it is a track's). Without o, a patch longer than it is wide is taken for
     a track's (piece 3's road wheels are, its tyres are not) and a tyre's radius is its patch's length over 0.45 (the
     chassis's own rule, chassis.ts wheelsOf): a stopgap until the chassis says. */
  function soilFor(kind        , st     , N        , bw        , bl        , o     , z0        )      {
    bw = Math.max(0.05, bw || 0.3); bl = Math.max(0.05, bl || 0.2);
    const Wh = o && o.wheel;
    const track = o && o.track != null ? !!o.track : Wh ? Wh.axle === -1 : bl > bw;
    /* a track's belt spreads its load along it: its plate presses the side's mean, the road wheel's own share at rest
       (Bekker's track, uniform pressure; EST against the peaks under each road wheel) */
    const Wk = Math.max(0.05, (track && Wh && Wh.N0 > 0 ? Wh.N0 : N) / 1000);
    const D = track ? 0 : 2 * (Wh ? Wh.r : bl / 0.45);
    const lane = o && o.lane > 0 ? o.lane : track ? 6 * bl : bl;
    const share = track ? bl / lane : 1;
    const b = bw;
    const wet = st.wet, tyre = GM.tyre;
    const firmSurface = kind === ROAD || kind === SETTS || kind === GRAVEL || kind === TRACK || kind === RUBBLE;
    const underWater = kind === BED || kind === SEABED;
    /* snow on a made surface is packed by the traffic: Taborek's packed snow (0.2 of a tyre's dry 0.85) */
    if (st.snow > 0.02 && firmSurface) return { mu: 0.2 / tyre, rr: 0.012, tmu: 0.3, tK: 0.02, sink: 0, name: 'packed snow' };
    if (firmSurface) {
      const ice = st.ice;
      switch (kind) {
        case ROAD: return ice ? { mu: 0.1 / tyre, rr: 0, tmu: 0.12, tK: 0.025, sink: 0, name: 'ice' }
          : st.roadWet ? { mu: 0.6 / tyre, rr: 0, tmu: 0.65, tK: 0.025, sink: 0, name: 'wet road' } : { mu: 1, rr: 0, tmu: 0.8, tK: 0.025, sink: 0, name: 'made road' };
        case SETTS: return ice ? { mu: 0.1 / tyre, rr: 0.005, tmu: 0.12, tK: 0.025, sink: 0, name: 'ice' }
          : st.roadWet ? { mu: 0.5 / tyre, rr: 0.005, tmu: 0.55, tK: 0.025, sink: 0, name: 'wet setts' } : { mu: 0.8 / tyre, rr: 0.005, tmu: 0.7, tK: 0.025, sink: 0, name: 'setts' };
        case GRAVEL: return ice ? { mu: 0.15 / tyre, rr: 0.007, tmu: 0.25, tK: 0.02, sink: 0, name: 'icy gravel' }
          : { mu: (st.roadWet ? 0.55 : 0.6) / tyre, rr: 0.007, tmu: 0.7, tK: 0.015, sink: 0.005, name: st.roadWet ? 'wet gravel' : 'gravel' };
        case TRACK: if (st.frozen) return { mu: (ice ? 0.15 : 0.68) / tyre, rr: 0.02, tmu: ice ? 0.2 : 0.6, tK: 0.015, sink: 0, name: ice ? 'icy track' : 'frozen track' };
          return st.roadWet ? { mu: 0.55 / tyre, rr: 0.05, tmu: 0.5, tK: 0.015, sink: 0.03, name: 'wet track' } : { mu: 0.68 / tyre, rr: 0.037, tmu: 0.65, tK: 0.012, sink: 0.01, name: 'earth track' };
        case RUBBLE: return { mu: 0.55 / tyre, rr: 0.05, tmu: 0.6, tK: 0.015, sink: 0.02, name: 'rubble' };
      }
    }
    /* frozen open ground with no snow on it: hard, as a dry earth road, glazed in freezing rain */
    if (st.frozen && !underWater && !(st.snow > 0.02) && kind !== BEACH && kind !== GBED)
      return st.ice ? { mu: 0.15 / tyre, rr: 0.02, tmu: 0.2, tK: 0.015, sink: 0, name: 'glazed frozen ground' } : { mu: 0.68 / tyre, rr: 0.02, tmu: 0.6, tK: 0.012, sink: 0, name: 'frozen ground' };
    /* soft ground: Bekker, under snow where snow lies */
    const zcap = GM.sinkMax;
    let sink = 0, rr = 0, mus = 0, K = 0.02, name = '';
    let base = 0;
    if (st.snow > 0.02 && !underWater && kind !== BEACH) {
      const pack = GM.snowPack * st.snow, S1 = bekker(SOIL.snow, Wk, b, D, bl, share, pack, z0);
      sink = S1.z; rr = S1.rr; mus = S1.mu; K = S1.K; name = 'snow';
      /* packed to the bottom: what is under it bears the rest, unless it is frozen (or a made surface) */
      if (S1.z >= pack - 1e-9 && !st.frozen && !firmSurface) base = 1;
      else return { mu: Math.min(1.1, mus / tyre), rr, tmu: Math.min(0.9, mus), tK: K, sink: Math.min(zcap, sink), name };
    }
    const pr = soilsOf(kind, wet) || soilsOf(LOAM, wet) ;
    /* the rut's depth in the soil under what snow it went through */
    const zs = z0 > sink ? z0 - sink : 0;
    const A = bekker(pr.a, Wk, b, D, bl, share, zcap - sink, zs), za = A.z, ra = A.rr, ma = A.mu, Ka = A.K;
    let z2 = za, r2 = ra, m2 = ma, K2 = Ka, nm = pr.a.name;
    if (pr.t > 0 && pr.b !== pr.a) {
      const Bv = bekker(pr.b, Wk, b, D, bl, share, zcap - sink, zs), t = pr.t;
      z2 = za + (Bv.z - za) * t; r2 = ra + (Bv.rr - ra) * t; m2 = ma + (Bv.mu - ma) * t; K2 = Ka + (Bv.K - Ka) * t;
      if (t > 0.5) nm = pr.b.name;
    }
    sink += z2; rr += r2;
    if (!base) { mus = m2; K = K2; name = nm; } else name = 'snow over ' + nm;
    /* a tyre on grass: the turf's own surface is slippery wet, whatever the soil under it bears (EST: 0.55 dry, 0.35 wet) */
    let mu = mus;
    if (kind === LOAM || kind === FOREST) mu = Math.min(mu, 0.55 - 0.2 * wet);
    return { mu: Math.min(1.1, mu / tyre), rr, tmu: Math.min(0.9, mus), tK: K, sink: Math.min(zcap, sink), name };
  }

  /* ---- the hooks ---------------------------------------------------------------------------------------------------- */

  const CH = S.chassisModel;
  /* (Boxes that turn 7.65) whether (x, y) is outside a turned box's footprint, in its own frame */
  function outTurned(o     , x        , y        )          {
    const c = DM.cos(o.yaw), s = DM.sin(o.yaw), dx = x - o.x, dy = y - o.y;
    return abs(dx * c + dy * s) > o.w / 2 || abs(-dx * s + dy * c) > o.d / 2;
  }
  const BHX = SIM.boxHalfX, BHY = SIM.boxHalfY;
  /* the battle's ground plus what stands on it, at a point: for a running gear that would climb what it meets */
  GM.topAt = function (sim     , x        , y        )         {
    let z = sim.heightAt ? sim.heightAt(x, y) : 0;
    const C = sim.GRID_CELL || 6, pad = sim.GRID_PAD || 2, i = sim.cells ? Math.floor(y / C + pad) * sim.gridW + Math.floor(x / C + pad) : -1;
    const L = i >= 0 && sim.cells ? sim.cells[i] : null;
    if (L) for (const o of L) {
      if (!(o.hp > 0) || (o.yaw ? outTurned(o, x, y) : abs(o.x - x) > o.w / 2 || abs(o.y - y) > o.d / 2)) continue;   // (Boxes that turn) in its own frame
      const top = (sim.heightAt ? sim.heightAt(o.x, o.y) : 0) + (o.z || 0) + (o.h || 0);
      if (top > z && (o.z || 0) < 0.3) z = top;
    }
    return z;
  };
  GM.kindName = (k        ) => KN[k];
  /* forget what was kept of a battle's ground (its kinds and its day), for a map changed under it */
  GM.forget = (sim     ) => { STATE.delete(sim); RUTS.delete(sim); };
  GM.soilFor = (sim     , x        , y        , N        , bw        , bl        , o      , z0         ) => soilFor(kindAt(sim, x, y), sim.groundState(), N, bw, bl, o, z0 || 0);
  if (!CH) return;

  /* ---- ruts, kept by place -----------------------------------------------------------------------------------------

     A cell GM.rut.c across keeps the deepest any contact has pressed it (m), for the whole battle and for anyone
     (P.rutAt). A wheel reads the cell as it comes into it and keeps that reading while it is in it, so its own pressing
     there is never taken for a pass before it; it writes what it pressed along its way since it last wrote, at its
     middle and either side of it across its patch. */
  function rutRec(sim     )                                                                    {
    let M = RUTS.get(sim);
    if (!M || M.map !== sim.map) { M = { map: sim.map, cells: new Map(), sq: new Map() }; RUTS.set(sim, M); }
    return M;
  }
  function rutsOf(sim     )                      { return rutRec(sim).cells; }
  /* (Breaking trail) For whoever draws the ruts: each 16 m square counts the cells written in it, so a square is read
     again only when something in it was pressed deeper (the drawing's window, gl-world.js trailBind). Nothing in the
     battle reads it. */
  const RSQ = 16;
  const sqKey = (x        , y        )         => (Math.floor(x / RSQ) + 4096) * 8192 + Math.floor(y / RSQ) + 4096;
  function rutPutXY(R                                                         , x        , y        , z        )       {
    if (rutPut(R.cells, rutKey(x, y), z)) { const q = sqKey(x, y); R.sq.set(q, (R.sq.get(q) || 0) + 1); }
  }
  P.rutStamp = function (           i        , j        )         {
    const M = RUTS.get(this);
    return M && M.map === this.map ? M.sq.get((i + 4096) * 8192 + j + 4096) || 0 : 0;
  };
  GM.rutSquare = RSQ;
  /* how many cells the battle keeps pressed (against GM.rut.max) */
  GM.rutCells = (sim     )         => { const M = RUTS.get(sim); return M && M.map === sim.map ? M.cells.size : 0; };
  /* (a cell's key: a small integer within 4 km of the origin, which the map hashes fastest; past that the wider key, kept
     clear of the small ones, so every cell has the one key it always had a cell of its own for) */
  const rutKey = (x        , y        )         => {
    const c = GM.rut.c, i = Math.floor(x / c), j = Math.floor(y / c);
    if (i >= -16384 && i < 16384 && j >= -16384 && j < 16384) return (i + 16384) * 32768 + (j + 16384);
    return i >= -32768 && i < 32768 && j >= -32768 && j < 32768 ? 2147483648 + (i + 32768) * 65536 + (j + 32768) : -1;
  };
  function rutPut(M                     , k        , z        )          {
    if (k < 0) return false;
    const z0 = M.get(k);
    if (z0 === undefined) { if (M.size < GM.rut.max) { M.set(k, z); return true; } } else if (z > z0) { M.set(k, z); return true; }
    return false;
  }
  P.rutAt = function (           x        , y        )         {
    const M = RUTS.get(this), k = rutKey(x, y);
    return M && M.map === this.map && k >= 0 ? M.cells.get(k) || 0 : 0;
  };
  /* The ruts of this battle's ground, and laid on another's (the page's ghost of a battle fought in a worker, ghost.ts):
     they live here by the battle, not on it, so the ghost's rutAt would otherwise answer the ground unmarked. A cell is
     only ever pressed deeper, never let go, so what crosses is the cells pressed since the last look and the counts of
     the squares they lie in (which the drawing reads to know what to read again). */
  P.rutCells = function (         )                                                                 {
    const M = RUTS.get(this);
    return M && M.map === this.map ? M : null;
  };
  P.rutLay = function (           cells                         , sq                         )       {
    const M = rutRec(this);
    for (const [k, z] of cells) M.cells.set(k, z);
    for (const [q, n] of sq) M.sq.set(q, n);
  };

  /* (Breaking trail) A foot in snow: a plate the sole's size (b wide, l long, along ux, uy) carrying Wk (kN), on the
     snow `depth` deep there, by the same law as a wheel's (Bekker's plate in Harrison's snow, packed at most snowPack of
     its depth). It reads the rut where it lands (another's print, a wheel's rut, its own trail: the snow there already
     packed to z0 bears it to that depth with little more work, Wong's repeated loading) and writes what it pressed under
     the sole, its middle and a third of its length either way. Returns the depth it went down to (z), what it pressed
     that was not pressed before (dz) and the rut it found (z0), m. (Over the snow 7.281) And the work of pressing it a
     metre along, over the load (rr, the rut's rolling resistance as a wheel's): what a ski pays as it slides on into
     the snow, which a boot's step, put down and lifted out, does not. */
  const FOOT = { z: 0, dz: 0, z0: 0, rr: 0 };
  GM.footIn = function (sim     , x        , y        , ux        , uy        , Wk        , b        , l        , depth        )              {
    const R = rutRec(sim), k = rutKey(x, y), zr = k >= 0 ? (R.cells.get(k) || 0) * (1 - GM.rut.rebound) : 0;
    const F = bekker(SOIL.snow, Wk, b, 0, l, 1, GM.snowPack * Math.max(0, depth), zr);
    const z = F.z, h = l / 3;
    if (z > 0.002) { rutPutXY(R, x, y, z); rutPutXY(R, x + ux * h, y + uy * h, z); rutPutXY(R, x - ux * h, y - uy * h, z); }
    FOOT.z = z; FOOT.dz = z > zr ? z - zr : 0; FOOT.z0 = zr; FOOT.rr = F.rr;
    return FOOT;
  };
  /* ...and what it would go down to and press there, writing nothing (a man reckoning his way) */
  GM.footSink = function (sim     , x        , y        , Wk        , b        , l        , depth        , z0         )              {
    const k = rutKey(x, y), M = RUTS.get(sim), zr = z0 != null ? z0 : k >= 0 && M && M.map === sim.map ? (M.cells.get(k) || 0) * (1 - GM.rut.rebound) : 0;
    const F = bekker(SOIL.snow, Wk, b, 0, l, 1, GM.snowPack * Math.max(0, depth), zr);
    FOOT.z = F.z; FOOT.dz = F.z > zr ? F.z - zr : 0; FOOT.z0 = zr; FOOT.rr = F.rr;
    return FOOT;
  };
  /* A track's road wheels on one side press the side's mean on the same plate: one answer does for them all. */
  const TM      = { kind: -1, st: null, sn: NaN, N: NaN, bw: NaN, bl: NaN, lane: NaN, g: null };
  /* (Breaking trail) the day with the snow where a contact is (above) */
  const LST      = {};
  CH.soilGrip = function (sim     , x        , y        , N        , bw        , bl        , o      )      {
    if (!GM.on) return null;
    GM.stats.soil++;
    stepStart(sim);
    /* With the wheel given, the soil has a memory of it: the load it presses is the wheel's own taken over a fifth of a
       second (the soil yields over time, and a bounce's moment is not a rut: EST), and a rut does not rise again while the
       wheel stands in it (soil is plastic). Off it by half its patch, it is on fresh ground, or in a rut another made. */
    const Wh = o && o.wheel, track = !!Wh && (o.track != null ? !!o.track : Wh.axle === -1);
    let Nn = N, z0 = 0, R      = null;
    if (Wh) {
      R = Wh._rut || (Wh._rut = { t: sim.time, N, x, y, z: 0, wx: x, wy: y, cell: -2, z0: 0 });
      const dtt = sim.time - R.t;
      R.N += (N - R.N) * clamp(dtt / GM.rutT, 0, 1); R.t = sim.time;
      Nn = R.N;
      /* the rut it is coming into (a track's road wheels share their side's one rut by `lane` instead) */
      if (!track) {
        const k = rutKey(x, y);
        if (k !== R.cell) { R.cell = k; R.z0 = k >= 0 ? rutsOf(sim).get(k) || 0 : 0; }
        z0 = R.z0 * (1 - GM.rut.rebound);
      }
    }
    const kind = kindAt(sim, x, y);
    let st = STEP.st, sn = NaN;
    /* (Breaking trail) on soft ground the snow where the wheel is, as it lies (snow.ts), not the day's mean: a drift is
       deep and a crust thin. A made surface keeps the day's (its snow packed by the traffic, as drawn). */
    if (S.trailModel && S.trailModel.on === true && sim.snow && st.snow > 0.02 && kind !== ROAD && kind !== SETTS && kind !== GRAVEL && kind !== TRACK && kind !== RUBBLE && S.snowFieldAt) {
      sn = S.snowFieldAt(sim.snow, x, y);
      st = Object.assign(LST, st); LST.snow = sn;
    }
    let g     ;
    const Nt = track && Wh.N0 > 0 ? Wh.N0 : Nn, lane = o && o.lane > 0 ? o.lane : 0;
    if (track && TM.kind === kind && TM.st === STEP.st && Object.is(TM.sn, sn) && TM.N === Nt && TM.bw === bw && TM.bl === bl && TM.lane === lane) g = { ...TM.g };
    else {
      g = soilFor(kind, st, Nn, bw, bl, o, z0);
      if (track) { TM.kind = kind; TM.st = STEP.st; TM.sn = sn; TM.N = Nt; TM.bw = bw; TM.bl = bl; TM.lane = lane; TM.g = { ...g }; }
    }
    if (R) {
      const dx = x - R.x, dy = y - R.y, lim = 0.5 * Math.max(0.1, bl);
      if (dx * dx + dy * dy < lim * lim) { if (R.z > g.sink) g.sink = R.z; } else { R.x = x; R.y = y; }
      R.z = g.sink;
      /* what it pressed, along its way since it last wrote (a wheel put down elsewhere leaves no rut between) */
      const ex = x - R.wx, ey = y - R.wy, el = sqrt(ex * ex + ey * ey), c = GM.rut.c;
      if (el >= 0.5 * c) {
        if (g.sink > 0.002 && el < 4) {
          const M = rutRec(sim), n = Math.ceil(el / (0.5 * c)), lx = -ey / el * 0.35 * bw, ly = ex / el * 0.35 * bw;
          for (let k = 1; k <= n; k++) {
            const f = k / n, px = R.wx + ex * f, py = R.wy + ey * f;
            rutPutXY(M, px, py, g.sink); rutPutXY(M, px + lx, py + ly, g.sink); rutPutXY(M, px - lx, py - ly, g.sink);
          }
        }
        R.wx = x; R.wy = y;
      }
    }
    if (GM.noSink) g.sink = 0;
    return g;
  };

  /* ---- boxes -------------------------------------------------------------------------------------------------------- */

  /* A box: its centre, its three axes (u[0..2], u[3..5], u[6..8], unit, world), its half sizes, the radius of a ball
     round it; and its velocity's source (a body, or still). */
                                                                                
  const mkBox = ()      => ({ c: new Float64Array(3), u: new Float64Array(9), e: new Float64Array(3), r: 0 });
  function setAxes(B     , ca        , sa        )       {
    const u = B.u; u[0] = ca; u[1] = sa; u[2] = 0; u[3] = -sa; u[4] = ca; u[5] = 0; u[6] = 0; u[7] = 0; u[8] = 1;
  }
  /* A box fixed to a body: centre (bx, by, bz) from the datum in the body's axes, turned ta about the body's up, half
     sizes hx, hy, hz. */
  function bodyBox(B     , b     , bx        , by        , bz        , ta        , hx        , hy        , hz        , dx        , dy        , dz        )       {
    const R = b.R, lx = bx - b.cgx, ly = by - b.cgy, lz = bz - b.cgz;
    B.c[0] = b.px + R[0] * lx + R[1] * ly + R[2] * lz + dx;
    B.c[1] = b.py + R[3] * lx + R[4] * ly + R[5] * lz + dy;
    B.c[2] = b.pz + R[6] * lx + R[7] * ly + R[8] * lz + dz;
    const c = ta ? DM.cos(ta) : 1, s = ta ? DM.sin(ta) : 0, u = B.u;
    /* body x turned by ta, body y turned by ta, body z */
    u[0] = R[0] * c + R[1] * s; u[1] = R[3] * c + R[4] * s; u[2] = R[6] * c + R[7] * s;
    u[3] = -R[0] * s + R[1] * c; u[4] = -R[3] * s + R[4] * c; u[5] = -R[6] * s + R[7] * c;
    u[6] = R[2]; u[7] = R[5]; u[8] = R[8];
    B.e[0] = hx; B.e[1] = hy; B.e[2] = hz; B.r = sqrt(hx * hx + hy * hy + hz * hz);
  }

  /* The separating axes (Gottschalk et al. 1996): the face normals of each box and the cross products of their edges.
     Overlapping on all fifteen, the least overlap and its axis, pointing from B to A (the way A is pushed out). */
  const SAT = { d: 0, nx: 0, ny: 0, nz: 0 };
  let satBest = 0, satX = 0, satY = 0, satZ = 0;
  function axis(lx        , ly        , lz        , tx        , ty        , tz        , A     , B     )          {
    const l2 = lx * lx + ly * ly + lz * lz;
    if (l2 < 1e-10) return true;
    const il = 1 / sqrt(l2); lx *= il; ly *= il; lz *= il;
    const ua = A.u, ub = B.u, ea = A.e, eb = B.e;
    const ra = ea[0] * abs(ua[0] * lx + ua[1] * ly + ua[2] * lz) + ea[1] * abs(ua[3] * lx + ua[4] * ly + ua[5] * lz) + ea[2] * abs(ua[6] * lx + ua[7] * ly + ua[8] * lz);
    const rb = eb[0] * abs(ub[0] * lx + ub[1] * ly + ub[2] * lz) + eb[1] * abs(ub[3] * lx + ub[4] * ly + ub[5] * lz) + eb[2] * abs(ub[6] * lx + ub[7] * ly + ub[8] * lz);
    const tl = tx * lx + ty * ly + tz * lz, o = ra + rb - abs(tl);
    if (o < 0) return false;
    if (o < satBest) { satBest = o; const s = tl > 0 ? -1 : 1; satX = s * lx; satY = s * ly; satZ = s * lz; }
    return true;
  }
  function sat(A     , B     )          {
    const tx = B.c[0] - A.c[0], ty = B.c[1] - A.c[1], tz = B.c[2] - A.c[2];
    if (tx * tx + ty * ty + tz * tz > (A.r + B.r) * (A.r + B.r)) return false;
    satBest = Infinity;
    const ua = A.u, ub = B.u;
    for (let i = 0; i < 3; i++) if (!axis(ua[3 * i], ua[3 * i + 1], ua[3 * i + 2], tx, ty, tz, A, B)) return false;
    for (let j = 0; j < 3; j++) if (!axis(ub[3 * j], ub[3 * j + 1], ub[3 * j + 2], tx, ty, tz, A, B)) return false;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const ax = ua[3 * i], ay = ua[3 * i + 1], az = ua[3 * i + 2], bx = ub[3 * j], by = ub[3 * j + 1], bz = ub[3 * j + 2];
      if (!axis(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx, tx, ty, tz, A, B)) return false;
    }
    SAT.d = satBest; SAT.nx = satX; SAT.ny = satY; SAT.nz = satZ;
    return true;
  }
  /* Where two touching boxes touch: the middle of the stretches of each one's edges that lie inside the other, weighed
     by their lengths (Liang and Barsky's clipping). */
  let cwx = 0, cwy = 0, cwz = 0, cw = 0;
  function clipSeg(x0        , y0        , z0        , x1        , y1        , z1        , Q     )       {
    let t0 = 0, t1 = 1;
    const qc = Q.c, qu = Q.u, qe = Q.e;
    for (let a = 0; a < 3; a++) {
      const ux = qu[3 * a], uy = qu[3 * a + 1], uz = qu[3 * a + 2];
      const p0 = (x0 - qc[0]) * ux + (y0 - qc[1]) * uy + (z0 - qc[2]) * uz, p1 = (x1 - qc[0]) * ux + (y1 - qc[1]) * uy + (z1 - qc[2]) * uz;
      const d = p1 - p0, e = qe[a];
      if (abs(d) < 1e-12) { if (p0 < -e || p0 > e) return; continue; }
      let ta = (-e - p0) / d, tb = (e - p0) / d;
      if (ta > tb) { const s = ta; ta = tb; tb = s; }
      if (ta > t0) t0 = ta;
      if (tb < t1) t1 = tb;
      if (t0 > t1) return;
    }
    const L = sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0) + (z1 - z0) * (z1 - z0));
    const w = (t1 - t0) * L + 1e-3, t = 0.5 * (t0 + t1);
    cwx += w * (x0 + (x1 - x0) * t); cwy += w * (y0 + (y1 - y0) * t); cwz += w * (z0 + (z1 - z0) * t); cw += w;
  }
  function clipEdges(Pb     , Q     )       {
    const c = Pb.c, u = Pb.u, e = Pb.e;
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3, k = (i + 2) % 3;
      const dx = e[i] * u[3 * i], dy = e[i] * u[3 * i + 1], dz = e[i] * u[3 * i + 2];
      for (let sj = -1; sj <= 1; sj += 2) for (let sk = -1; sk <= 1; sk += 2) {
        const mx = c[0] + sj * e[j] * u[3 * j] + sk * e[k] * u[3 * k], my = c[1] + sj * e[j] * u[3 * j + 1] + sk * e[k] * u[3 * k + 1], mz = c[2] + sj * e[j] * u[3 * j + 2] + sk * e[k] * u[3 * k + 2];
        clipSeg(mx - dx, my - dy, mz - dz, mx + dx, my + dy, mz + dz, Q);
      }
    }
  }

  /* ---- forces --------------------------------------------------------------------------------------------------------- */

  /* A push on body b at a world point along n (unit), `depth` deep, against something moving at (ovx, ovy, ovz) there:
     the spring and damper (never pulling) and the friction along it. The force is left in PF, not yet applied; returns
     its push along n (N). */
  const PF = { x: 0, y: 0, z: 0 };
  function force(b     , px        , py        , pz        , nx        , ny        , nz        , depth        , k        , c        , mu        , meff        , h        , ovx        , ovy        , ovz        )         {
    const R = b.R, rx = px - b.px, ry = py - b.py, rz = pz - b.pz;
    const ox = R[0] * b.wx + R[1] * b.wy + R[2] * b.wz, oy = R[3] * b.wx + R[4] * b.wy + R[5] * b.wz, oz = R[6] * b.wx + R[7] * b.wy + R[8] * b.wz;
    const vx = b.vx + oy * rz - oz * ry - ovx, vy = b.vy + oz * rx - ox * rz - ovy, vz = b.vz + ox * ry - oy * rx - ovz;
    const vn = vx * nx + vy * ny + vz * nz;
    /* never from deeper than a crash goes (a hull into a wall at 20 m/s, some 0.3 m): deeper, something put it there */
    /* (soak fix) The damping on the way in comes in over the first centimetre of the meeting (GM.wall.ramp), as the area
       that crushes grows from a point: a spring and damper side by side push at once with the whole c v the instant two
       things touch, which is no crash's (Hunt and Crossley's objection, 1975). A carrier's sprocket swung into a ruin's
       concrete wall at 2.4 m/s took 1.9 MN in its first 1/240 s, 13 g at a crawl. Going out it is damped whole. */
    const N = k * Math.min(depth, GM.deepest) - (vn < 0 ? Math.min(1, depth / GM.wall.ramp) : 1) * c * vn;
    PF.x = PF.y = PF.z = 0;
    if (!(N > 0)) return 0;
    const tx = vx - vn * nx, ty = vy - vn * ny, tz = vz - vn * nz, vt = sqrt(tx * tx + ty * ty + tz * tz);
    let fx = N * nx, fy = N * ny, fz = N * nz;
    if (vt > 1e-9 && mu > 0) {
      const Ft = Math.min(mu * N, 0.5 * meff * vt / h) / vt;
      fx -= Ft * tx; fy -= Ft * ty; fz -= Ft * tz;
    }
    PF.x = fx; PF.y = fy; PF.z = fz;
    return N;
  }
  function apply(b     , px        , py        , pz        , fx        , fy        , fz        )       {
    API.addAt(b, px, py, pz, fx, fy, fz);
    if (GM.trace && b.gnd) b.gnd.trace.push([px, py, pz, fx, fy, fz]);
  }
  function push(b     , px        , py        , pz        , nx        , ny        , nz        , depth        , k        , c        , mu        , meff        , h        , ovx        , ovy        , ovz        )         {
    const N = force(b, px, py, pz, nx, ny, nz, depth, k, c, mu, meff, h, ovx, ovy, ovz);
    if (N > 0) apply(b, px, py, pz, PF.x, PF.y, PF.z);
    return N;
  }
  /* A loose thing pushed by a hull is moved no faster than the hull's point moves it, and a fifth again (its bounce
     off steel, EST), and less fast than CH.seat besides where it is only being squeezed out from under: the push along
     the ground is held to what brings it to that speed in the substep, with what holds it sliding (its friction) on top,
     and the hull feels the same held push. A thing squeezed between a hull and the ground was otherwise shot out
     sideways by the hull's whole contact spring (a sandbag under a Basilisk's track at 360 m/s, 900 m; the movers' low-
     loader's sandbags 1.57 m in one step). What bears up (the thing carrying the hull's weight to the ground) is not held. */
  function pushLoose(b     , os       , px        , py        , pz        , nx        , ny        , nz        , depth        , k        , c        , mu        , meff        , h        , ovx        , ovy        , ovz        )         {
    const N = force(b, px, py, pz, nx, ny, nz, depth, k, c, mu, meff, h, ovx, ovy, ovz);
    if (!(N > 0)) return 0;
    if (os.free && !os.jam) {
      const fx = -PF.x, fy = -PF.y, Fh = sqrt(fx * fx + fy * fy);
      if (Fh > 0) {
        const ex = fx / Fh, ey = fy / Fh, vp = velAt(b, px, py, pz);
        const top = Math.max(0, 1.2 * (vp.x * ex + vp.y * ey)) + CH.seat, now = os.ux * ex + os.uy * ey;
        const Fmax = os.mo * Math.max(0, top - now) / h + (os.Fr < Infinity ? os.Fr : 0);
        if (Fh > Fmax) { const sc = Fmax / Fh; PF.x *= sc; PF.y *= sc; }
      }
    }
    apply(b, px, py, pz, PF.x, PF.y, PF.z);
    return N;
  }

  /* ---- another body: whose turn it is ------------------------------------------------------------------------------

     The chassis steps its bodies one after another (chassis.ts chassisStep: the vehicles, then the convoy's lorries), each
     its whole step. The body stepped first works a pair out for both. To the other, still to be stepped, it gives the
     equal and opposite force recorded at this substep's index (applied when the other is stepped, at the same moment of
     the step), and runs the other's answer on in its prediction (its velocity and displacement at each later substep), so
     it meets the other where it will really be. To another whose turn is over (stepped already, or asleep and passed by,
     which the chassis did not step at all) it gives the impulse at once, to the state that body ended the step with: its
     velocity and spin changed, its place and attitude run on by the change to the step's end. Momentum is kept either
     way, whichever comes first in the list. */
  function record(sim     , g2     , m2        , k        , h        , px        , py        , pz        , fx        , fy        , fz        )       {
    if (g2.predT !== sim.time) { g2.predT = sim.time; g2.pv.fill(0); g2.pd.fill(0); }
    if (g2.pendT !== sim.time) { g2.pendT = sim.time; g2.pend.length = 0; }
    g2.pend.push(k, px, py, pz, fx, fy, fz);
    const ax = fx * h / m2, ay = fy * h / m2, az = fz * h / m2, n = g2.pv.length / 3;
    for (let j = k + 1; j < n; j++) {
      const o = 3 * j, t = (j - k) * h;
      g2.pv[o] += ax; g2.pv[o + 1] += ay; g2.pv[o + 2] += az;
      g2.pd[o] += ax * t; g2.pd[o + 1] += ay * t; g2.pd[o + 2] += az * t;
    }
  }
  /* The impulse (Jx, Jy, Jz) (N s) at a world point (where it is in the state the body stands in, the step's end) on a
     body whose turn is over, given tk into the step. */
  function kick(b2     , px        , py        , pz        , Jx        , Jy        , Jz        , tk        , h        )       {
    const rest = Math.max(0, STEP.T - tk), im = 1 / b2.m, R = b2.R;
    const rx = px - b2.px, ry = py - b2.py, rz = pz - b2.pz;
    const dvx = Jx * im, dvy = Jy * im, dvz = Jz * im;
    b2.vx += dvx; b2.vy += dvy; b2.vz += dvz;
    b2.px += dvx * rest; b2.py += dvy * rest; b2.pz += dvz * rest;
    /* the impulse's moment into the body's axes, and the spin it gives */
    const Lx = ry * Jz - rz * Jy, Ly = rz * Jx - rx * Jz, Lz = rx * Jy - ry * Jx;
    const dwx = (R[0] * Lx + R[3] * Ly + R[6] * Lz) / b2.Ix, dwy = (R[1] * Lx + R[4] * Ly + R[7] * Lz) / b2.Iy, dwz = (R[2] * Lx + R[5] * Ly + R[8] * Lz) / b2.Iz;
    b2.wx += dwx; b2.wy += dwy; b2.wz += dwz;
    /* (soak fix) what its crew feel of it (chassis.ts chassisFelt): the step's mean accelerations take the change, and the
       most specific force at its centre in a substep takes this substep's impulses over the substep, on the ground's hold
       of its weight (a body whose turn is over stands on its ground). One not stepped at all this step (asleep, passed by)
       starts from standing. Before, a kicked sleeper felt 1.00 g whatever struck it. */
    const T = STEP.T, sim = STEP.sim;
    if (b2.feltT !== sim.time) { b2.ax = b2.ay = b2.az = 0; b2.alx = b2.aly = b2.alz = 0; b2.fpk = CH.g; b2.feltT = sim.time; }
    b2.ax += dvx / T; b2.ay += dvy / T; b2.az += dvz / T; b2.alx += dwx / T; b2.aly += dwy / T; b2.alz += dwz / T;
    const g2 = b2.gnd;
    if (g2) {
      if (g2.kT !== sim.time + tk) { g2.kT = sim.time + tk; g2.kx = g2.ky = g2.kz = 0; }
      g2.kx += dvx; g2.ky += dvy; g2.kz += dvz;
      const ih = 1 / Math.max(1e-4, h), fz = g2.kz * ih + CH.g * Math.max(0, b2.R[8]), fs = sqrt(g2.kx * g2.kx * ih * ih + g2.ky * g2.ky * ih * ih + fz * fz);
      if (fs > b2.fpk) b2.fpk = fs;
    }
    const om = sqrt(dwx * dwx + dwy * dwy + dwz * dwz);
    if (om * rest > 1e-12) {
      const half = 0.5 * om * rest, s = DM.sin(half) / om, c = DM.cos(half), ex = dwx * s, ey = dwy * s, ez = dwz * s;
      const qw = b2.qw, qx = b2.qx, qy = b2.qy, qz = b2.qz;
      b2.qw = qw * c - qx * ex - qy * ey - qz * ez; b2.qx = qw * ex + qx * c + qy * ez - qz * ey;
      b2.qy = qw * ey - qx * ez + qy * c + qz * ex; b2.qz = qw * ez + qx * ey - qy * ex + qz * c;
      const n = sqrt(b2.qw * b2.qw + b2.qx * b2.qx + b2.qy * b2.qy + b2.qz * b2.qz);
      b2.qw /= n; b2.qx /= n; b2.qy /= n; b2.qz /= n;
      API.matrix(b2);
    }
    b2.asleep = false; b2.still = 0;
    GM.stats.kicks++;
  }
  /* A body's place in the chassis's list (the vehicles, then the convoy's lorries: chassis.ts chassisStep). */
  function listIndex(sim     , v     )         {
    const V = sim.vehicles || [], i = V.indexOf(v);
    if (i >= 0) return i;
    const T = sim.transports || [], j = T.indexOf(v);
    return j >= 0 ? V.length + j : Infinity;
  }
  function turnOver(sim     , g2     , b2     , v     , v2     )          {
    /* two bodies joined (chassis.ts joints) are stepped together, a substep of each in turn: the other is where it is */
    if (CURB && CURB.lock && CURB.lock === b2.lock) return false;
    if (g2.time === sim.time || g2.passedT === sim.time) return true;
    /* asleep and before this one: passed by, and so for the rest of the step though the first impulse wakes it */
    if (b2.asleep && listIndex(sim, v2) < listIndex(sim, v)) { g2.passedT = sim.time; return true; }
    return false;
  }
  /* Another body's hull box where it is at this body's moment (elapsed into the step): a body whose turn is over stands
     at the step's end; one still to come at the step's start, run on by its velocity and what this step has done to it.
     Its displacement is left in SX. */
  const SX = { x: 0, y: 0, z: 0, pre: false };
  function otherBox(sim     , Bx     , b2     , g2     , over         , elapsed        , ks        )       {
    const now = !!(CURB && CURB.lock && CURB.lock === b2.lock);
    const e2 = over ? (g2.time === sim.time ? b2.t - g2.t0 : STEP.T) : 0, dt = now ? 0 : elapsed - e2, pre = !now && !over && g2.predT === sim.time, q3 = 3 * ks;
    SX.x = b2.vx * dt + (pre ? g2.pd[q3] : 0); SX.y = b2.vy * dt + (pre ? g2.pd[q3 + 1] : 0); SX.z = b2.vz * dt + (pre ? g2.pd[q3 + 2] : 0); SX.pre = pre;
    bodyBox(Bx, b2, 0, 0, 0.5 * (b2.roof + g2.belly), 0, 0.5 * b2.L, 0.5 * b2.B, Math.max(0.1, 0.5 * (b2.roof - g2.belly)), SX.x, SX.y, SX.z);
  }
  /* The velocity of a body's point (world), from its state. */
  const OV = { x: 0, y: 0, z: 0 };
  function velAt(b     , px        , py        , pz        )            {
    const R = b.R, rx = px - b.px, ry = py - b.py, rz = pz - b.pz;
    const ox = R[0] * b.wx + R[1] * b.wy + R[2] * b.wz, oy = R[3] * b.wx + R[4] * b.wy + R[5] * b.wz, oz = R[6] * b.wx + R[7] * b.wy + R[8] * b.wz;
    OV.x = b.vx + oy * rz - oz * ry; OV.y = b.vy + oz * rx - ox * rz; OV.z = b.vz + ox * ry - oy * rx;
    return OV;
  }
  /* ...and another body's, at this body's moment (as otherBox left it) */
  function otherVel(b2     , g2     , px        , py        , pz        , ks        )            {
    const o = velAt(b2, px - SX.x, py - SX.y, pz - SX.z), q3 = 3 * ks;
    if (SX.pre) { o.x += g2.pv[q3]; o.y += g2.pv[q3 + 1]; o.z += g2.pv[q3 + 2]; }
    return o;
  }
  /* The other's answer to the force (fx, fy, fz) this body took from it at a point: equal and opposite, by its turn. */
  function answer(sim     , b2     , g2     , over         , ks        , h        , elapsed        , px        , py        , pz        , fx        , fy        , fz        )       {
    /* Stepped together (a joint's group): the other feels it at its own substep of the same moment where it comes after
       this one in the group (as it does when this one works the pair out), or, where it has already taken this substep
       (the barrel of the later one meeting the earlier), at its next, the impulse the same; at the step's last substep,
       at once. No prediction is needed: it is where it is. */
    if (CURB && CURB.lock && CURB.lock === b2.lock) {
      const ahead = b2.t > CURB.t + 0.5 * h, k2 = ahead ? ks + 1 : ks, n = Math.round((CH.dt || STEP.T) / h);
      if (k2 >= n) kick(b2, px, py, pz, -fx * h, -fy * h, -fz * h, STEP.T, h);
      else if (g2.time === sim.time) g2.apply.push(k2, px, py, pz, -fx, -fy, -fz);
      else { if (g2.pendT !== sim.time) { g2.pendT = sim.time; g2.pend.length = 0; } g2.pend.push(k2, px, py, pz, -fx, -fy, -fz); }
      if (b2.asleep) { b2.asleep = false; b2.still = 0; }
      return;
    }
    if (over) kick(b2, px - SX.x, py - SX.y, pz - SX.z, -fx * h, -fy * h, -fz * h, elapsed, h);
    else record(sim, g2, b2.m, ks, h, px, py, pz, -fx, -fy, -fz);
    if (b2.asleep) { b2.asleep = false; b2.still = 0; }
  }

  /* ---- what gives: the battle's objects ------------------------------------------------------------------------------

     A thing standing loose slides; a thing built in place is pushed out of line until it breaks (WHAT GIVES, above).
     Each keeps what it is doing: its velocity (ux, uy), how far it has gone (dx, dy: a loose thing's since the battle was
     last told where it is, a built thing's for good), and the give it last showed (its resistance Fr, the mass mo that
     moves, how far it goes before it breaks db). Its clock is the battle's time and the step's elapsed share. */
                                                                                                                                                                                                      
  const OBJ = new WeakMap            (), MOVING = new WeakMap            ();
  /* what the battle builds in place (by its fixture), whatever it is made of */
  const BUILT                          = { wall: true, quay: true, platform: true, pole: true, gate: true, bollard: true, curb: true, well: true, bank: true,
    berm: true, bund: true, trench: true, parapet: true, parados: true, causeway: true, emplacement: true, bunker: true, tower: true, silo: true,
    crane: true, monument: true, 'dugout-roof': true, fieldwork: true, coastgun: true, uplink: true, stake: true, hedge: true, garage: true,
    kiosk: true, hq: true, tree: true, stump: true, traverse: true, ramp: true, cage: true };
  /* what lies loose though it is of a built material: a lump of it */
  const LOOSE                          = { boulder: true, rubble: true, debris: true, tetra: true, hedgehog: true };
  const AX = { x: { axis: 'x' }, y: { axis: 'y' } };
  function objSt(o     )        {
    let st = OBJ.get(o);
    if (st) return st;
    const M = root.CinderMaterials, row = M ? M.of(o) : null;
    /* a piece's weight, the battle's rule (holdout.js massOf): its box at its material's pieceKg */
    const pk = row && row.pieceKg != null ? row.pieceKg : M ? M.DEFAULT.pieceKg : 400;
    const built = o.building != null || (o.z || 0) > 0.3 || !!BUILT[o.fixture] || Math.max(o.w, o.d) > 6 ||
      (!LOOSE[o.fixture] && !!row && (row.masonry || row.build === 'skin' || row.build === 'stud' || row.build === 'leafy' || row.build === 'pane'));
    st = { m: Math.max(1, o.w * o.d * o.h * pk), free: !built, row, ux: 0, uy: 0, dx: 0, dy: 0, t: NaN, Fr: Infinity, mo: 0, db: Infinity, jam: false, listed: false, brokeT: NaN };
    OBJ.set(o, st);
    return st;
  }
  /* Its give to a push along (nx, ny) at height hc over its foot, wc wide. */
  function give(o     , st       , nx        , ny        , hc        , wc        )       {
    const Go = GM.obj, g0 = CH.g;
    if (st.free && !st.jam) { st.mo = st.m; st.Fr = Go.mu * st.m * g0; st.db = Infinity; return; }
    const row = st.row, M = root.CinderMaterials, ax = abs(nx) >= abs(ny) ? AX.x : AX.y;
    /* its thickness along the push (a sheet's, a plank's, a trunk's own: materials.ts through), its face across it */
    const t = Math.max(0.02, row && M ? M.through(o, row, ax) : ax === AX.x ? o.w : o.d);
    const face = ax === AX.x ? o.d : o.w, hw = Math.max(0.1, o.h), h1 = clamp(hc, 0.05, hw), w1 = Math.max(0.1, Math.min(face, wc));
    /* the length of it that moves with the push: the push's width and the thing's height either side (45 degrees) */
    const L = Math.max(0.1, Math.min(face, wc + 2 * hw)), rho = row ? row.density : 2000;
    st.mo = Math.max(1, rho * t * hw * L); st.db = t;
    let F = Infinity;
    if (row) {
      if (row.build === 'fill') F = 0.5 * rho * g0 * h1 * h1 * Go.Kp * w1;
      else if (row.build === 'leafy') F = Go.leafy * w1;
      else if (row.build === 'stud') F = Go.stud * w1;
      else if (row.strengthMPa > 0) {
        /* bent at its root: its flexural tension over the section, and its own weight standing it up; boards on rails
           part at their nails, a tenth of the wood (EST) */
        const ft = 1e6 * (row.masonry || row.build === 'skin' ? (row.name === 'concrete' ? 0.1 * row.strengthMPa : Go.ftMasonry)
          : row.build === 'plank' && !(M && M.isTimber(o)) ? 0.1 * row.strengthMPa : row.strengthMPa);
        const Mp = ft * L * t * t / 6 + st.mo * g0 * t / 2;
        F = o.building != null ? 8 * Mp / hw : Mp / h1;
      } else if (row.build === 'sheet') F = Go.sheet * w1;
    }
    st.Fr = F;
  }
  /* Run on to time t: sliding (or a built piece moving) slowed by what holds it. */
  function advance(st       , t        )       {
    if (!(st.t === st.t)) { st.t = t; return; }
    const tau = t - st.t;
    if (!(tau > 0)) return;
    st.t = t;
    const sp = sqrt(st.ux * st.ux + st.uy * st.uy);
    if (!(sp > 0)) return;
    const a = st.Fr / st.mo;
    if (!(a < Infinity)) { st.ux = st.uy = 0; return; }
    const ts = sp / a, tt = Math.min(tau, ts), d = sp * tt - 0.5 * a * tt * tt;
    st.dx += st.ux / sp * d; st.dy += st.uy / sp * d;
    if (tt >= ts) st.ux = st.uy = 0; else { const f = (sp - a * tt) / sp; st.ux *= f; st.uy *= f; }
  }
  /* The horizontal force (fx, fy) (N) it took for h s: it holds below what holds it, and moves past it. */
  function objHit(sim     , o     , st       , fx        , fy        , h        )       {
    if (!(st.Fr < Infinity) || !(st.mo > 0)) return;
    const sp = sqrt(st.ux * st.ux + st.uy * st.uy), F = sqrt(fx * fx + fy * fy);
    if (sp < 1e-9) {
      if (F <= st.Fr) return;
      const s = (F - st.Fr) / F;
      st.ux = fx * s * h / st.mo; st.uy = fy * s * h / st.mo;
    } else { st.ux += fx * h / st.mo; st.uy += fy * h / st.mo; }
    if (st.free && !st.listed) { st.listed = true; let L = MOVING.get(sim); if (!L) { L = []; MOVING.set(sim, L); } L.push(o); }
  }
  /* A built thing (or a loose one jammed): pushed out of line, its hp falls with how far; its own thickness, it is broken. */
  function strain(sim     , o     , st       , v     )          {
    if (st.free && !st.jam) return false;
    const d = sqrt(st.dx * st.dx + st.dy * st.dy);
    if (!(d > 0)) return false;
    if (d >= st.db) { breakObj(sim, o, st, v, DM.atan2(st.dy, st.dx)); return true; }
    if (o.maxHp > 0) { const hp = o.maxHp * (1 - d / st.db); if (hp < o.hp) o.hp = Math.max(1e-3, hp); }
    return false;
  }
  /* Broken as the battle breaks a thing a hull pushes through (trees.js crushUnder, the same steps): a tree felled, a long
     thing breached the vehicle's width, anything else crushed; and the grid told. */
  function breakObj(sim     , o     , st       , v     , heading        )       {
    st.brokeT = sim.time; st.ux = st.uy = 0; st.dx = st.dy = 0;
    GM.stats.broken++;
    const cls = sim.vehicleClass && v && v.vehicle ? sim.vehicleClass(v) : null;
    if (o.fixture === 'tree' && sim.treeOf && sim.fellTree) {
      const t = sim.treeOf(o);
      if (t && !t.felled) { t.pushed = { x: DM.cos(heading), y: DM.sin(heading) }; sim.fellTree(t, heading, 'a ' + (cls ? cls.name : 'vehicle')); }
      else { o.hp = 0; o.crushed = true; sim.structureFell?.(o); }
    } else if (Math.max(o.w, o.d) > 3.2 && sim.breachStrip) {
      sim.breachStrip(o, v);
      /* what is left of it is a new piece, its box changed: its old box is not met again this step */
      OBJ.delete(o); objSt(o).brokeT = sim.time;
    } else { o.hp = 0; o.crushed = true; sim.structureFell?.(o); }  /* (Clear air 7.174) the record of falls */
    if (sim.requestGridRebuild) sim.requestGridRebuild(); else if (sim.rebuildSpatial) sim.rebuildSpatial();
  }
  /* Whether a loose thing moved to where it is now stands in another it did not stand in before. */
  function jammed(sim     , o     , x0        , y0        )          {
    const C = sim.GRID_CELL || 6, pad = sim.GRID_PAD || 2, cells = sim.cells;
    if (!cells || !sim.gridW) return false;
    /* (Boxes that turn) a turned box by the square round it, here and in the one it might stand in: never less than it */
    const ohx = BHX(o), ohy = BHY(o), hw = ohx - 0.02, hd = ohy - 0.02;
    const gx0 = Math.max(0, Math.floor((Math.min(o.x, x0) - ohx) / C) + pad), gx1 = Math.min(sim.gridW - 1, Math.floor((Math.max(o.x, x0) + ohx) / C) + pad);
    const gy0 = Math.max(0, Math.floor((Math.min(o.y, y0) - ohy) / C) + pad), gy1 = Math.min(sim.gridH - 1, Math.floor((Math.max(o.y, y0) + ohy) / C) + pad);
    for (let gy = gy0; gy <= gy1; gy++) for (let gx = gx0; gx <= gx1; gx++) {
      const L = cells[gy * sim.gridW + gx];
      if (L) for (let i = 0; i < L.length; i++) {
        const q = L[i];
        if (q === o || !(q.hp > 0) || !(q.h > 0.05) || (q.z || 0) > (o.z || 0) + o.h || (o.z || 0) > (q.z || 0) + q.h) continue;
        const ex = BHX(q) + hw, ey = BHY(q) + hd;
        if (abs(q.x - o.x) < ex && abs(q.y - o.y) < ey && !(abs(q.x - x0) < ex && abs(q.y - y0) < ey)) return true;
      }
    }
    return false;
  }
  /* Once a step: every loose thing on the move run on to now, and the battle told where it is (living.js: change it,
     then requestGridRebuild). One pushed into another stops there, jammed, and is crushed if pushed on. */
  function flushObjects(sim     )       {
    const L = MOVING.get(sim);
    if (!L || !L.length) return;
    let moved = false, keep = 0;
    for (let i = 0; i < L.length; i++) {
      const o = L[i], st = OBJ.get(o);
      if (!st || !(o.hp > 0)) { if (st) st.listed = false; continue; }
      advance(st, sim.time);
      if (st.jam) { if (!st.ux && !st.uy) { st.jam = false; st.dx = st.dy = 0; } }
      else if (st.dx * st.dx + st.dy * st.dy > 1e-6) {
        const x0 = o.x, y0 = o.y;
        o.x += st.dx; o.y += st.dy;
        if (jammed(sim, o, x0, y0)) { o.x = x0; o.y = y0; st.ux = st.uy = 0; st.jam = true; } else moved = true;
        st.dx = st.dy = 0;
      }
      if (st.ux || st.uy || st.jam) L[keep++] = o; else st.listed = false;
    }
    L.length = keep;
    if (moved) { GM.stats.shoved++; if (sim.requestGridRebuild) sim.requestGridRebuild(); else if (sim.rebuildSpatial) sim.rebuildSpatial(); }
  }

  /* ---- what is near a body, gathered once a battle step -------------------------------------------------------------- */

  const API = CH.api;
  /* Once a battle step (the first body's first contact): the step's length (from the battle's clock; the battle's own
     1/30 s until two steps have been seen), the hulls, and the loose things on the move. */
  let hullsList        = [];
  function stepStart(sim     )       {
    if (STEP.sim === sim && STEP.time === sim.time) return;
    if (STEP.sim === sim) { const d = sim.time - STEP.time; if (d > 0 && d <= 0.1) STEP.T = d; }
    STEP.sim = sim; STEP.time = sim.time;
    /* what does not change within a step: the sward's picture, the day */
    STEP.sward = sim.swardGrid ? sim.swardGrid() : null; STEP.st = sim.groundState();
    hullsList = sim.hulls ? sim.hulls() : sim.vehicles || [];
    /* (soak fix) how each hull nothing of the chassis moves has moved since the last step (a landing craft running in,
       an aircraft towed): its velocity and turn, so the bodies meet it as a thing moving at its own speed, with its mass */
    for (let i = 0; i < hullsList.length; i++) { const o = hullsList[i]; if (!o._ch) hullMotion(sim, o); }
    /* the wrecks (armor.js wreckVehicle leaves a steel object where a hull is knocked out, for men and sight) whose
       hulls are bodies: a body meets such a hull as the hull it is. Met as a box of steel too, the wreck's own body
       stood inside it and was thrown out (a carrier from 134 kJ to 8.8 MJ, over twice, 13.8 m), and any other body met
       the same steel twice. */
    WRECKS.clear();
    for (let i = 0; i < hullsList.length; i++) { const hv = hullsList[i]; if (hv.wreckId !== undefined && hv._ch) WRECKS.add(hv.wreckId); }
    flushObjects(sim);
  }
  const WRECKS = new Set     ();
  /* (soak fix) A hull the chassis has no body for, as the bodies meet it: where it was at the last step and when, its
     velocity (m/s) and turn (rad/s) since, its mass (kg: a landing craft's laden, else Infinity, a thing nothing here
     moves), and the impulse (N s) the bodies gave it in this step. It moves as its owner moves it (seaborne.js runs a
     craft in at its speed), so the bodies meet it where it is at each moment of the step and at its own speed there, and
     the meeting's spring is the pair's (the craft's front gives too: its mass counts); what it is pushed by is kept for its
     owner (sim.chassisPushOn), who alone can slow it or stop it. Before, a landing craft was a box with no speed and no
     mass: one running in at 4.6 m/s was met as standing still, so the spring wound up as its box came on and shot a 30 t
     Saker ahead faster than the boat; and a body asleep when one came over it met it only on waking, metres deep. Moved
     within the step by its pushes as a free mass, it was reset by its owner every step and the reset pumped the body on
     (a parked Saker to 6.7 m/s ahead of a 4.6 m/s boat): its momentum is its owner's to keep, from the push. */
                                                                                                                                                                
  const HV = new WeakMap             ();
  function craftMass(o     )         {
    if (o.massKg > 0) return o.massKg;
    if (!o.landingCraft) return Infinity;
    const K = o.spec || {}, m = GM.craft[K.key || o.kind];
    return m > 0 ? m : 0.5 * GM.water.sea * (o.w || 10) * (o.d || 3) * Math.max(0.3, K.draft || 0.5);
  }
  function hullMotion(sim     , o     )         {
    let r = HV.get(o);
    if (!r) { r = { x: o.x, y: o.y, a: o.angle || 0, t: sim.time, vx: 0, vy: 0, wz: 0, m: craftMass(o), Jt: NaN, Jx: 0, Jy: 0, Jz: 0 }; HV.set(o, r); return r; }
    if (r.t === sim.time) return r;
    const d = sim.time - r.t, a = o.angle || 0;
    /* over a step or a few (a jump further, or a long gap, is a placement: no speed) */
    if (d > 0 && d <= 0.25 && (o.x - r.x) * (o.x - r.x) + (o.y - r.y) * (o.y - r.y) < 900 * d * d) {
      r.vx = (o.x - r.x) / d; r.vy = (o.y - r.y) / d; r.wz = DM.atan2(DM.sin(a - r.a), DM.cos(a - r.a)) / d;
    } else { r.vx = r.vy = r.wz = 0; }
    r.x = o.x; r.y = o.y; r.a = a; r.t = sim.time;
    return r;
  }
  /* The impulse (N s, world) the bodies gave a hull without a body in the battle's last step, or null: its owner may read
     it to slow it or stop it by its mass (seaborne.js's craft do not yet: requests/main). */
  P.chassisPushOn = function (           o     )      {
    const r = o ? HV.get(o) : null;
    return r && r.Jt === this.time ? { x: r.Jx, y: r.Jy, z: r.Jz, m: r.m } : null;
  };
  function hullPush(r        , t        , Jx        , Jy        , Jz        )       {
    if (r.Jt !== t) { r.Jt = t; r.Jx = r.Jy = r.Jz = 0; }
    r.Jx += Jx; r.Jy += Jy; r.Jz += Jz;
  }
  /* Its velocity at a point (world). */
  function hullVel(r        , cx        , cy        , px        , py        )            {
    OV.x = r.vx - r.wz * (py - cy); OV.y = r.vy + r.wz * (px - cx); OV.z = 0;
    return OV;
  }
  /* (soak fix) Before the step: a sleeping body that a moving body or a moving hull could touch in it is woken first, so
     that it is stepped in its turn and meets the other with its own spring, damper and ground, as an awake one does.
     Asleep and passed by, it took the other's pushes as impulses with nothing of its own answering: a parked Mule struck
     by a carrier at 1.7 m/s came off at 2.7 m/s (restitution 0.91; awake 0.13), and a landing craft ran over a sleeping
     Otter that only met it, 7 m deep, when it woke. Each one's extent along the world's axes: its box as it lies, its
     running gear past it and its barrel, and for what moves how far it can go in the step, with 0.15 m besides. */
  const MV           = [];
  CH.prewake = function (sim     , list       , dt        )       {
    if (!GM.on || !list.length) return;
    stepStart(sim);
    MV.length = 0;
    let sleepers = 0;
    /* each body's extent along the world's axes about its centre: its box turned as it lies, its running gear past it and
       its barrel, half a metre besides (its centre of gravity is not its box's) */
    const ext = (b     , g     , k        ) => (k ? abs(b.R[3]) : abs(b.R[0])) * 0.5 * b.L + (k ? abs(b.R[4]) : abs(b.R[1])) * 0.5 * b.B + (k ? abs(b.R[5]) : abs(b.R[2])) * b.H
      + g.ext + (g.barrel ? 0.35 * g.tw + g.barrel : 0) + 0.5;
    /* what moves this step (a body awake but standing cannot strike anything in it, and does not keep its neighbours up) */
    for (let i = 0; i < list.length; i++) {
      const v = list[i], b = v._ch;
      if (!b || v.editorRemoved || v.departed) continue;
      if (b.asleep) { sleepers++; continue; }
      const g = scratchOf(sim, b, v), sp = sqrt(b.vx * b.vx + b.vy * b.vy + b.vz * b.vz) + sqrt(b.wx * b.wx + b.wy * b.wy + b.wz * b.wz) * g.rad;
      if (!(sp > 0.02)) continue;
      const m = sp * dt + 0.15;
      MV.push(b.px, b.py, ext(b, g, 0) + m, ext(b, g, 1) + m, i);
    }
    if (!sleepers) return;
    for (let i = 0; i < hullsList.length; i++) {
      const o = hullsList[i];
      if (o._ch) continue;
      const r = HV.get(o);
      if (!r || !(abs(r.vx) + abs(r.vy) + abs(r.wz) > 0.02)) continue;
      const w = o.w || 7.2, d = o.d || 2.45, c = abs(DM.cos(o.angle || 0)), s = abs(DM.sin(o.angle || 0)), rr = 0.5 * sqrt(w * w + d * d);
      const m = (sqrt(r.vx * r.vx + r.vy * r.vy) + abs(r.wz) * rr) * dt + 0.15;
      MV.push(o.x, o.y, 0.5 * (w * c + d * s) + m, 0.5 * (w * s + d * c) + m, -1);
    }
    if (!MV.length) return;
    for (let i = 0; i < list.length; i++) {
      const v = list[i], b = v._ch;
      if (!b || !b.asleep || v.editorRemoved || v.departed) continue;
      const g = scratchOf(sim, b, v), ex = ext(b, g, 0), ey = ext(b, g, 1);
      for (let j = 0; j < MV.length; j += 5) {
        if (MV[j + 4] !== i && abs(b.px - MV[j]) < ex + MV[j + 2] && abs(b.py - MV[j + 1]) < ey + MV[j + 3]) { b.asleep = false; b.still = 0; GM.stats.woken++; break; }
      }
    }
  };
  /* The class the chassis built a body from (chassis.ts classOf): a convoy lorry's is trucks.js's, never a vehicle's. */
  function bodyClass(sim     , b     , v     )      {
    if (b.cls) return b.cls;
    if (API.classOf) return API.classOf(sim, v);
    if (v.transport) {
      const t = sim.truckClass ? sim.truckClass(v) : null;
      return { ...(t || { key: 'truck', w: v.w || 5.5, d: v.d || 2.5, h: v.h || 2.6 }), wheeled: true, noTurret: true, lorry: true };
    }
    return (sim.vehicleClass && sim.vehicleClass(v)) || {};
  }
  /* The ground module's own per body: its obstacles this step, the water's level, the hull's flooding, what it last met. */
  function scratchOf(sim     , b     , v     )      {
    let g = b.gnd;
    if (!g) {
      const cls = bodyClass(sim, b, v);
      const run = API.runOf ? API.runOf(cls) : null;
      const belly = run ? run.clear : 0;
      const turreted = !cls.noTurret && !!cls.turretW && !!cls.turretH && !cls.tug;
      const tr = run && run.tracks ? run.tracks : null;
      /* the turret's inertia about its ring, for its traverse drive's torque */
      const Tc = GM.turret, tw = cls.turretW || 0, td = cls.turretD || 0, mt = Math.min(Tc.share * b.m, Tc.rho * tw * td * (cls.turretH || 0));
      g = b.gnd = {
        time: NaN, t0: 0, obs: []         , crush: []         , wl: NaN, sea: false, wv: null       , wvRec: null       , flood: 0, gunDug: 0, hits: 0, trace: []         ,
        cls, belly, turreted, swim: cls.swim || 0, sealed: !!cls.swim, crushLevel: sim.crushLevelOf ? sim.crushLevelOf(v) : 0,
        tz: cls.turretZ || b.H * 0.8, tw, td, th: cls.turretH || 0, barrel: turreted ? (cls.barrel || 0) : 0, bd: GM.barrel.d * (cls.barrelWidth || 3),
        It: mt * (tw * tw + td * td) / 12, trav: 0, ta1: NaN, gunM: 0, gunSlip: 0, stalls: 0, tac: 1, tas: 0, st: null, slew: 1, bcl: null,
        tracks: tr, hull: mkBox(), tur: mkBox(), trk: [mkBox(), mkBox()], other: mkBox(), ob: mkBox(), gun: mkBox(),
        Vin: 0, buoy: 0, afloat: false, drowned: false,
        pend: []            , pendT: NaN, passedT: NaN, apply: []            , pv: new Float64Array(3 * 33), pd: new Float64Array(3 * 33), predT: NaN, handled: []         ,
        aabb: new Float64Array(6), gaabb: new Float64Array(6), pool: []         ,
      };
      /* Water: a hull welded tight (tracked armour) or built to swim displaces its whole box, and has air inside half of it
         (the rest is engine, armour, stores); a wheeled soft-skin displaces its cab, tanks and tyres only, 0.3 of its box,
         a quarter of it air (EST). Its leak once the water is over its sill: none for a swimmer (its pumps keep up), 0.03 m^2
         for armour (hatches, louvres, seals), 0.15 for a soft-skin (doors and floor; EST). */
      const Wt = GM.water, armour = !!cls.swim || !cls.wheeled;
      g.tight = armour ? 1 : Wt.soft;
      g.leak = cls.swim ? 0 : armour ? Wt.leak : Wt.softLeak;
      g.Vin = (armour ? Wt.inside : Wt.softAir) * 0.94 * b.L * 0.86 * b.B * Math.max(0.2, b.roof - belly);
      /* (soak fix) how far its running gear stands out past its hull's box (m: a carrier's sprockets 0.12 m ahead of it), so
         that what it meets is tried before a wheel is into it; and the most it reaches from its centre, barrel and all */
      let ext = 0;
      for (const Wh of b.wheels || []) ext = Math.max(ext, abs(Wh.x) + Wh.r - 0.5 * b.L, abs(Wh.y) + 0.5 * (Wh.bw || 0.3) - 0.5 * b.B);
      g.ext = ext > 0 ? ext + 0.02 : 0;
      g.rad = 0.5 * sqrt(b.L * b.L + b.B * b.B) + g.ext + (g.barrel ? 0.35 * g.tw + g.barrel : 0);
    }
    return g;
  }
  /* The records of what is near, kept from step to step and filled afresh (a body among hundreds of things would
     otherwise make hundreds of small arrays a step). */
  function obRecord(g     )      {
    const i = g.obs.length;
    let ob = g.pool[i];
    if (!ob) ob = g.pool[i] = { box: mkBox(), aabb: new Float64Array(6), src: null, body: null, v: null, obj: false, d0: 0, t0: 0, hv: null, metT: NaN, dprev: 0 };
    ob.src = null; ob.body = null; ob.v = null; ob.obj = false; ob.d0 = 0; ob.t0 = 0; ob.hv = null; ob.metT = NaN; ob.dprev = 0;
    g.obs.push(ob);
    return ob;
  }
  /* A static obstacle: an object's box (the battle's axis-aligned box) or a hull with nothing of a body (an aircraft
     standing), from its base to its top. */
  function staticBox(sim     , g     , x        , y        , a        , w        , d        , z0        , h        , src     , obj         )       {
    const ob = obRecord(g);
    ob.src = src; ob.obj = obj;
    const B = ob.box;
    B.c[0] = x; B.c[1] = y; B.c[2] = z0 + h / 2;
    if (a) setAxes(B, DM.cos(a), DM.sin(a)); else setAxes(B, 1, 0);
    B.e[0] = w / 2; B.e[1] = d / 2; B.e[2] = h / 2; B.r = sqrt(B.e[0] * B.e[0] + B.e[1] * B.e[1] + B.e[2] * B.e[2]);
    aabbOf(B, ob.aabb, 0);
  }
  /* A box's extent along the world's axes (x0, y0, z0, x1, y1, z1), its bottom lowered by `down`. */
  function aabbOf(B     , A              , down        )       {
    const u = B.u, e = B.e;
    for (let a = 0; a < 3; a++) {
      const r = e[0] * abs(u[a]) + e[1] * abs(u[3 + a]) + e[2] * abs(u[6 + a]);
      A[a] = B.c[a] - r; A[a + 3] = B.c[a] + r;
    }
    A[2] -= down;
  }
  const meets = (A              , B              ) => A[0] <= B[3] && B[0] <= A[3] && A[1] <= B[4] && B[1] <= A[4] && A[2] <= B[5] && B[2] <= A[5];
  const OBA = new Float64Array(6);
  /* An object's box where it is now (a loose thing moved this step, a built one pushed in), into g.ob; false if it is
     where the battle has it. */
  function objBox(g     , ob     , st       )      {
    if (!st.dx && !st.dy) return ob.box;
    const B = g.ob, A = ob.box;
    B.c[0] = A.c[0] + st.dx; B.c[1] = A.c[1] + st.dy; B.c[2] = A.c[2];
    for (let i = 0; i < 9; i++) B.u[i] = A.u[i];
    B.e[0] = A.e[0]; B.e[1] = A.e[1]; B.e[2] = A.e[2]; B.r = A.r;
    return B;
  }
  /* How deep a body's boxes or wheels are into a box now (m; 0, not at all): for what it was put down in. */
  function overlapNow(b     , g     , B     )         {
    let d = 0;
    if (sat(g.hull, B) && SAT.d > d) d = SAT.d;
    if (g.turreted && sat(g.tur, B) && SAT.d > d) d = SAT.d;
    if (g.tracks) for (let k = 0; k < 2; k++) if (sat(g.trk[k], B) && SAT.d > d) d = SAT.d;
    const R = b.R;
    for (const Wh of b.wheels || []) {
      const lx = Wh.x - b.cgx, ly = Wh.y - b.cgy, lz = Wh.droop + Wh.s - b.cgz;
      const cx = b.px + R[0] * lx + R[1] * ly + R[2] * lz, cy = b.py + R[3] * lx + R[4] * ly + R[5] * lz, cz = b.pz + R[6] * lx + R[7] * ly + R[8] * lz;
      if (discBox(cx, cy, cz, R[1], R[4], R[7], Wh.r, 0.5 * (Wh.bw || 0.3), B) && DISC.d > d) d = DISC.d;
    }
    return d > 0.02 ? d : 0;
  }
  /* What a body was put down in (made, placed, unloaded where something already stood) is not a crash: the pair are
     let push each other apart only as fast as the overlap is let shrink, CH.seat m/s (chassis.ts: gently), the depth they meet at counted from what is left of the overlap they were put down with.
     The pair's record is kept on both bodies' scratch, so whichever is stepped first (and works the pair out for both)
     uses it. Before, a body put down in something was let pass through it until the two were apart, and only by the
     body that was placed: the other met it at the full depth (a Basilisk set half into its low-loader threw the lorry
     6 m up and over, at 16.8 m/s). */
  function bornOf(g     , src     )      { const L = g.born; for (let i = 0; i < L.length; i++) if (L[i].src === src) return L[i]; return null; }
  function gather(sim     , b     , v     , g     , h        )       {
    GM.stats.gathers++;
    /* (soak fix) when it last met each thing it had near (for a meeting found deep: see CH.contacts) */
    const met                   = g.met || (g.met = new Map()), dpm                   = g.dpm || (g.dpm = new Map());
    met.clear(); dpm.clear();
    for (let i = 0; i < g.obs.length; i++) { const ob = g.obs[i]; if (ob.metT === ob.metT) { met.set(ob.src, ob.metT); dpm.set(ob.src, ob.dprev); } }
    g.time = sim.time; g.t0 = b.t; g.obs.length = 0; g.gunDug = 0; g.hits = 0; g.handled.length = 0; g.st = STEP.st;
    /* what others worked out for it this step, before its turn, to be felt now (none kept from an earlier step: such a
       one was given at once) */
    const ap = g.apply; ap.length = 0;
    if (g.pendT === sim.time) for (let i = 0; i < g.pend.length; i++) ap.push(g.pend[i]);
    g.pend.length = 0;
    if (GM.trace) g.trace.length = 0;
    const sp = sqrt(b.vx * b.vx + b.vy * b.vy + b.vz * b.vz);
    /* Put down here by something else since the last step (made, placed, unloaded): whatever it was put down in is not
       a crash. Such a pair is let be until the two are apart; a crash builds its overlap from nothing. */
    const tol = Math.max(sp, g.sp0 || 0) * 0.1 + 0.5;
    /* (a body's first gather is a placement: its last place is not a number yet) */
    const placed = !(g.px0 === g.px0) || g.px0 === undefined || (b.px - g.px0) * (b.px - g.px0) + (b.py - g.py0) * (b.py - g.py0) > tol * tol;
    g.px0 = b.px; g.py0 = b.py; g.sp0 = sp;
    const born        = g.born || (g.born = []);
    if (placed) for (let i = born.length - 1; i >= 0; i--) if (!born[i].pair) born.splice(i, 1);
    const reach = 0.5 * sqrt(b.L * b.L + b.B * b.B) + (g.barrel ? 0.35 * g.tw + g.barrel : 0) + sp * 0.05 + 0.6;
    const x0 = b.px - reach, x1 = b.px + reach, y0 = b.py - reach, y1 = b.py + reach;
    /* the battle's objects, from its grid */
    const C = sim.GRID_CELL || 6, pad = sim.GRID_PAD || 2, cells = sim.cells;
    let crushHere = false;
    if (cells && sim.gridW) {
      const gx0 = Math.max(0, Math.floor(x0 / C) + pad), gx1 = Math.min(sim.gridW - 1, Math.floor(x1 / C) + pad);
      const gy0 = Math.max(0, Math.floor(y0 / C) + pad), gy1 = Math.min(sim.gridH - 1, Math.floor(y1 / C) + pad);
      for (let gy = gy0; gy <= gy1; gy++) for (let gx = gx0; gx <= gx1; gx++) {
        const L = cells[gy * sim.gridW + gx];
        if (!L) continue;
        for (let i = 0; i < L.length; i++) {
          const o = L[i];
          /* (Heave) a loose thing that is a body (things.ts) meets a hull as a body, in its own step: its box here would be
             shoved again as a block */
          /* (The motorway) a bridge's slab is a deck, stood on (chassis.ts groundZ), never met as a wall */
          if (!(o.hp > 0) || !(o.h > 0.05) || o.thing || o.drawnBy || o.deckSlab !== undefined) continue;
          /* (Heave) a sandbag wall the battle holds as one box, or a prop, comes to a hull as what it is made of: the
             wall its bags, the prop a body (sandbags.ts); they meet the hull in the things' step from now on */
          { const SBm = S.sandbagModel;
            if (SBm && SBm.on && o.building == null) {
              if (o.material === 'sand' && SBm.works[o.fixture] && sim.wallToBags) { if (sim.wallToBags(o)) continue; }
              else if (SBm.propKind && SBm.propKind(o) && sim.thingFromObject) { if (sim.thingFromObject(o)) continue; }
            } }
          /* a wreck whose hull has a body is that hull (met among the hulls below), never a box of steel round it */
          if (o.wreck && WRECKS.has(o.id)) continue;
          /* an object in several cells is taken in the first of them inside the search (the grid's own rule for its cells) */
          const hx = clamp(Math.max(0, Math.floor((o.x - BHX(o)) / C) + pad), gx0, gx1), hy = clamp(Math.max(0, Math.floor((o.y - BHY(o)) / C) + pad), gy0, gy1);   // (Boxes that turn) as the grid puts it
          if (hx !== gx || hy !== gy) continue;
          if (o.x + BHX(o) < x0 || o.x - BHX(o) > x1 || o.y + BHY(o) < y0 || o.y - BHY(o) > y1) continue;
          /* what this vehicle pushes through, the battle crushes (below); everything else is in its way, and gives as it is */
          if (g.crushLevel && o.crush && o.crush <= g.crushLevel) { crushHere = true; continue; }
          const base = (sim.heightAt ? sim.heightAt(o.x, o.y) : 0) + (o.z || 0) - 0.05;
          staticBox(sim, g, o.x, o.y, o.yaw || 0, o.w, o.d, base, o.h + 0.05, o, true);   // (Boxes that turn) as it is turned
        }
      }
    }
    /* the battle crushes what is under a moving hull it can push through (trees.js, as the old driving did) */
    if (crushHere && sp > 0.3 && sim.crushUnder) sim.crushUnder(v, DM.atan2(b.vy, b.vx));
    /* other hulls (not a tractor unit and its own trailer: the trailer's nose stands over the tractor's chassis behind the
       cab, so their boxes overlap by design and pushed each other apart against the kingpin at 560 kN, the tractor's front
       wheels off the ground (design-work/haul/hitchbench.cjs); the fifth wheel joins them. A cab struck by its own trailer
       folding round, a jackknife, is not yet felt.) */
    const H = hullsList;
    for (let i = 0; i < H.length; i++) {
      const o = H[i];
      if (o === v || o.editorRemoved || o.departed || o === v.hitchedTo || o.hitchedTo === v) continue;
      const w = o.w || 7.2, d = o.d || 2.45;
      const rr = 0.5 * sqrt(w * w + d * d);
      if (o.x + rr < x0 || o.x - rr > x1 || o.y + rr < y0 || o.y - rr > y1) continue;
      const ob2 = o._ch;
      if (ob2) { const ob = obRecord(g); ob.src = o; ob.body = ob2; ob.v = o; continue; }
      /* an aircraft taxiing is boxed with the ground her drivers keep clear of, not her shape: left out (a standing one
         is boxed to her length and span) */
      if (o.aircraft && (o.speedNow || 0) > 0.5) continue;
      const base = (sim.heightAt ? sim.heightAt(o.x, o.y) : 0) + (o.z || 0);
      staticBox(sim, g, o.x, o.y, o.angle || 0, w, d, base, o.aircraft ? 2.5 : (o.h || 2.9), o, false);
      /* (soak fix) its motion and mass */
      g.obs[g.obs.length - 1].hv = hullMotion(sim, o);
    }
    for (let i = 0; i < g.obs.length; i++) { const ob = g.obs[i], t = met.get(ob.src); ob.metT = t === undefined ? NaN : t; ob.dprev = t === undefined ? 0 : dpm.get(ob.src) || 0; }
    /* what it was put down in */
    if (placed || born.length) for (const ob of g.obs) {
      let B = ob.box, g2      = null;
      if (ob.body) { g2 = scratchOf(sim, ob.body, ob.v); if (!g2.born) g2.born = []; B = g.other; bodyBox(B, ob.body, 0, 0, 0.5 * (ob.body.roof + g2.belly), 0, 0.5 * ob.body.L, 0.5 * ob.body.B, Math.max(0.1, 0.5 * (ob.body.roof - g2.belly)), 0, 0, 0); }
      let e = bornOf(g, ob.src);
      /* (soak fix: the other body's wheels in this hull count too, as CH.contacts meets them) */
      const over2 = ()         => Math.max(overlapNow(b, g, B), ob.body ? wheelsInto(ob.body, 0, 0, 0, g.hull) : 0);
      if (placed) {
        const d = over2();
        if (d > 0 && !e) {
          e = { src: ob.src, d0: d, t0: sim.time, pair: !!ob.body };
          born.push(e);
          /* the other body keeps the same record, of this one */
          if (g2) { const e2 = bornOf(g2, v); if (e2) { e2.d0 = d; e2.t0 = sim.time; } else g2.born.push({ src: v, d0: d, t0: sim.time, pair: true }); }
        }
      }
      if (e) {
        /* let go once apart, or once the overlap it was put down with is all taken back */
        if (e.d0 - CH.seat * (sim.time - e.t0) <= 0 || !over2()) {
          born.splice(born.indexOf(e), 1);
          if (g2) { const e2 = bornOf(g2, v); if (e2) g2.born.splice(g2.born.indexOf(e2), 1); }
        } else { ob.d0 = e.d0; ob.t0 = e.t0; }
      }
    }
    /* the water's level here, if any: the highest the water stands at the middle and the footprint's corners */
    g.wl = NaN; g.sea = false;
    if (sim.waterDepth && (sim._chanIndex || sim.seaDepth)) {
      const R = b.R, hl = 0.5 * b.L, hb = 0.5 * b.B;
      for (let k = 0; k < 5; k++) {
        const fx = k === 0 ? 0 : k < 3 ? hl : -hl, fy = k === 0 ? 0 : k % 2 ? hb : -hb;
        const x = b.px + R[0] * fx + R[1] * fy, y = b.py + R[3] * fx + R[4] * fy;
        const dep = sim.waterDepth(x, y);
        if (dep > 0) { const lv = (sim.heightAt ? sim.heightAt(x, y) : 0) + dep; if (!(lv <= g.wl)) g.wl = lv; if (sim.seaDepth && sim.seaDepth(x, y) > 0) g.sea = true; }
      }
    }
    /* (Open water) the sea's waves under the hull, as the hull's columns will read them through this step */
    g.wv = g.wl === g.wl && g.sea && sim.seaSurfaceAt && !(b.cls && b.cls.ship) ? waveFit(sim, b, g) : null;
  }
  /* The surface at the hull's middle and four corners (body axes x forward, y left, from the centre of gravity), fitted
     as level + plane + twist + bowl, and the same of its rate: z(lx, ly) = c + ax lx + ay ly + t lx ly +
     q ((lx / hl)^2 + (ly / hb)^2) / 2, which takes each of the five readings exactly. Its level is the water's mean's
     (g.wl) less; with the water's own velocity at the middle (its orbit), for the drag. */
  const WS = { z: 0, vz: 0, vx: 0, vy: 0, sx: 0, sy: 0, j: 1, x0: 0, y0: 0, depth: 0, body: null        };
  const WZ = new Float64Array(5), WR = new Float64Array(5);
  function waveFit(sim     , b     , g     )      {
    const R = b.R, hl = 0.5 * b.L, hb = 0.5 * b.B;
    let vx = 0, vy = 0, any = false;
    for (let k = 0; k < 5; k++) {
      const fx = k === 0 ? 0 : k < 3 ? hl : -hl, fy = k === 0 ? 0 : k % 2 ? hb : -hb;
      const x = b.px + R[0] * fx + R[1] * fy, y = b.py + R[3] * fx + R[4] * fy;
      const o = sim.seaSurfaceAt(x, y, WS);
      if (o) { WZ[k] = o.z - g.wl; WR[k] = o.vz; any = true; if (k === 0) { vx = o.vx; vy = o.vy; } }
      else { WZ[k] = 0; WR[k] = 0; }
    }
    if (!any) return null;
    const w = g.wvRec || (g.wvRec = { zc: 0, zx: 0, zy: 0, zt: 0, zq: 0, rc: 0, rx: 0, ry: 0, rt: 0, rq: 0, hl: 0, hb: 0, vx: 0, vy: 0, vz: 0 });
    w.zc = WZ[0]; w.zx = (WZ[1] + WZ[2] - WZ[3] - WZ[4]) / (4 * hl); w.zy = (WZ[1] + WZ[3] - WZ[2] - WZ[4]) / (4 * hb);
    w.zt = (WZ[1] + WZ[4] - WZ[2] - WZ[3]) / (4 * hl * hb); w.zq = (WZ[1] + WZ[2] + WZ[3] + WZ[4]) / 4 - WZ[0];
    w.rc = WR[0]; w.rx = (WR[1] + WR[2] - WR[3] - WR[4]) / (4 * hl); w.ry = (WR[1] + WR[3] - WR[2] - WR[4]) / (4 * hb);
    w.rt = (WR[1] + WR[4] - WR[2] - WR[3]) / (4 * hl * hb); w.rq = (WR[1] + WR[2] + WR[3] + WR[4]) / 4 - WR[0];
    w.hl = hl; w.hb = hb; w.vx = vx; w.vy = vy; w.vz = WR[0];
    return w;
  }
  /* the surface over a point of the hull (body axes, from the centre of gravity), dt seconds into the step */
  const waveAt = (w     , lx        , ly        , dt        )         => {
    const sx = lx / w.hl, sy = ly / w.hb, q = 0.5 * (sx * sx + sy * sy), xy = lx * ly;
    return w.zc + w.zx * lx + w.zy * ly + w.zt * xy + w.zq * q + dt * (w.rc + w.rx * lx + w.ry * ly + w.rt * xy + w.rq * q);
  };
  /* The traverse, once a step, held by what the barrel met in the last: the battle's slew (vehicles.js slewTurret) is
     undone while it would turn the barrel further into what it touches (the drive stalls), and what the drive could not
     hold has pushed the turret round (it slips). Its torque from the battle's slew rate, so a damaged drive is weaker. */
  function traverse(sim     , v     , g     )       {
    const w = sim.vehicleTraverse ? sim.vehicleTraverse(v) : g.cls.traverse || 0.5;
    g.trav = Math.max(100, g.It * Math.max(0.05, w || 0) / GM.turret.spin);
    if (v.turretAngle == null) { g.ta1 = NaN; return; }
    if (g.ta1 === g.ta1 && g.gunM) {
      const d = DM.atan2(DM.sin(v.turretAngle - g.ta1), DM.cos(v.turretAngle - g.ta1));
      if (d * g.gunM < 0) { v.turretAngle = g.ta1; g.stalls++; GM.stats.stalls++; }
    }
    if (g.gunSlip) v.turretAngle += g.gunSlip;
    /* (how fast the turret has been turning, rad/s: for how soon the barrel may reach the ground) */
    g.slew = g.ta1 === g.ta1 ? Math.max(abs(DM.atan2(DM.sin(v.turretAngle - g.ta1), DM.cos(v.turretAngle - g.ta1))) / Math.max(1e-3, STEP.T), w || 0) : (w || 0);
    g.ta1 = v.turretAngle; g.gunM = 0; g.gunSlip = 0;
  }

  /* ---- the contacts, every substep ---------------------------------------------------------------------------------- */

  const DISC = { x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0, d: 0 };
  /* A wheel (a disc of radius r and half-width hw about its axle a, its hub at c) against a box: the box's point nearest
     the hub, and the push from it, across the tread (the hub's way from that point) or along the axle, whichever is the
     shallower way out. */
  function discBox(cx        , cy        , cz        , ax        , ay        , az        , r        , hw        , B     )          {
    const u = B.u, e = B.e;
    const dx0 = cx - B.c[0], dy0 = cy - B.c[1], dz0 = cz - B.c[2];
    let qx = B.c[0], qy = B.c[1], qz = B.c[2];
    let inside = true, mi = 0, md = Infinity, ms = 1;
    for (let i = 0; i < 3; i++) {
      const p = dx0 * u[3 * i] + dy0 * u[3 * i + 1] + dz0 * u[3 * i + 2];
      const q = clamp(p, -e[i], e[i]);
      if (q !== p) inside = false;
      const m = e[i] - abs(p);
      if (m < md) { md = m; mi = i; ms = p >= 0 ? 1 : -1; }
      qx += q * u[3 * i]; qy += q * u[3 * i + 1]; qz += q * u[3 * i + 2];
    }
    if (inside) {
      /* the hub inside the box: out through its nearest face */
      DISC.nx = ms * u[3 * mi]; DISC.ny = ms * u[3 * mi + 1]; DISC.nz = ms * u[3 * mi + 2]; DISC.d = md + r * 0.5;
      DISC.x = cx - DISC.nx * r * 0.5; DISC.y = cy - DISC.ny * r * 0.5; DISC.z = cz - DISC.nz * r * 0.5;
      return true;
    }
    const dx = cx - qx, dy = cy - qy, dz = cz - qz, dist2 = dx * dx + dy * dy + dz * dz;
    if (dist2 >= r * r) return false;
    const a = dx * ax + dy * ay + dz * az;
    if (abs(a) >= hw) return false;
    const rx = dx - a * ax, ry = dy - a * ay, rz = dz - a * az, rho = sqrt(rx * rx + ry * ry + rz * rz);
    const dr = r - rho, da = hw - abs(a);
    if (dr <= da && rho > 1e-9) { DISC.nx = rx / rho; DISC.ny = ry / rho; DISC.nz = rz / rho; DISC.d = dr; }
    else { const s = a >= 0 ? 1 : -1; DISC.nx = s * ax; DISC.ny = s * ay; DISC.nz = s * az; DISC.d = da; }
    DISC.x = qx; DISC.y = qy; DISC.z = qz;
    return true;
  }

  /* A body's own boxes now: the hull from its belly to its roof, the turret turned with it, each track's lower run
     between its end rollers from a little over the ground to the belly. */
  function boxesOf(b     , g     , ta        )       {
    const roof = b.roof, belly = g.belly;
    bodyBox(g.hull, b, 0, 0, 0.5 * (roof + belly), 0, 0.5 * b.L, 0.5 * b.B, Math.max(0.1, 0.5 * (roof - belly)), 0, 0, 0);
    if (g.turreted) bodyBox(g.tur, b, 0, 0, g.tz + 0.5 * g.th, ta, 0.5 * g.tw, 0.5 * g.td, 0.5 * g.th, 0, 0, 0);
    const T = g.tracks;
    if (T) for (let s = 0; s < 2; s++) {
      const xs = T.sprocket[0], xi = T.idler[0], lo = 0.15, hi = Math.max(lo + 0.1, belly);
      bodyBox(g.trk[s], b, 0.5 * (xs + xi), (s ? 1 : -1) * T.half, 0.5 * (lo + hi), 0, 0.5 * abs(xi - xs), 0.5 * T.pad, 0.5 * (hi - lo), 0, 0, 0);
    }
  }

  /* (soak fix) The contacts with one thing in a substep, kept before any is applied (so that they share its stiffness):
     point, normal, depth, stiffness, damping, mass, the thing's velocity there, the thing's give (resistance, moving mass,
     how far it goes before it breaks), and whether it is a wheel's. */
  const NCT = 17, CT = new Float64Array(NCT * 96);
  let nct = 0;
  function keepCt(px        , py        , pz        , nx        , ny        , nz        , d        , k        , c        , meff        , ovx        , ovy        , ovz        , os              , disc        )       {
    if (nct >= 96) return;
    const o = NCT * nct++;
    CT[o] = px; CT[o + 1] = py; CT[o + 2] = pz; CT[o + 3] = nx; CT[o + 4] = ny; CT[o + 5] = nz; CT[o + 6] = d; CT[o + 7] = k; CT[o + 8] = c; CT[o + 9] = meff;
    CT[o + 10] = ovx; CT[o + 11] = ovy; CT[o + 12] = ovz;
    CT[o + 13] = os ? os.Fr : 0; CT[o + 14] = os ? os.mo : 0; CT[o + 15] = os ? os.db : 0; CT[o + 16] = disc;
  }
  /* How deep another body's wheels are into a box (m; 0 under 2 cm), the body displaced by (sx, sy, sz). */
  function wheelsInto(b2     , sx        , sy        , sz        , B     )         {
    let d = 0;
    const R = b2.R, W2 = b2.wheels;
    if (!W2) return 0;
    for (let q = 0; q < W2.length; q++) {
      const Wh = W2[q], lx = Wh.x - b2.cgx, ly = Wh.y - b2.cgy, lz = Wh.droop + Wh.s - b2.cgz;
      const cx = b2.px + R[0] * lx + R[1] * ly + R[2] * lz + sx, cy = b2.py + R[3] * lx + R[4] * ly + R[5] * lz + sy, cz = b2.pz + R[6] * lx + R[7] * ly + R[8] * lz + sz;
      const dx = cx - B.c[0], dy = cy - B.c[1], dz = cz - B.c[2], rr = B.r + Wh.r;
      if (dx * dx + dy * dy + dz * dz > rr * rr) continue;
      if (discBox(cx, cy, cz, R[1], R[4], R[7], Wh.r, 0.5 * (Wh.bw || 0.3), B) && DISC.d > d) d = DISC.d;
    }
    return d > 0.02 ? d : 0;
  }
  /* A meeting found deep (CH.contacts): kept as what a body is put down in, on both bodies of a pair, let out at CH.seat. */
  function foundDeep(v     , g     , ob     , g2     , dn        , t        )       {
    GM.stats.found++;
    ob.d0 = dn; ob.t0 = t;
    const born        = g.born || (g.born = []), e = bornOf(g, ob.src);
    if (e) { e.d0 = dn; e.t0 = t; } else born.push({ src: ob.src, d0: dn, t0: t, pair: !!ob.body });
    if (g2) { if (!g2.born) g2.born = []; const e2 = bornOf(g2, v); if (e2) { e2.d0 = dn; e2.t0 = t; } else g2.born.push({ src: v, d0: dn, t0: t, pair: true }); }
  }

  let CURB      = null;
  CH.contacts = function (sim     , b     , v     , h        )       {
    if (!GM.on) return;
    /* (Over the top 7.394) a parked car on its springs stands in its own boxes, and meets nothing else (parked.ts) */
    if (v.kerbside) return;
    CURB = b;
    const g = scratchOf(sim, b, v);
    const fresh = g.time !== sim.time;
    if (fresh) { stepStart(sim); if (g.barrel > 0) traverse(sim, v, g); }
    const W = GM.wall, om = 2 * Math.PI * W.f, oc = 2 * Math.PI * GM.obj.cap;
    const R = b.R;
    const ta = (v.turretAngle != null ? v.turretAngle : v.angle || 0) - (v.angle || 0);
    if (fresh) { g.tac = DM.cos(ta); g.tas = DM.sin(ta); }
    boxesOf(b, g, ta);
    if (fresh) gather(sim, b, v, g, h);
    const T = g.tracks;
    const elapsed = b.t - g.t0, ks = Math.round(elapsed / h), tNow = sim.time + elapsed;
    /* what another body worked out for this one, at this substep */
    const ap = g.apply;
    for (let i = 0; i < ap.length; i += 7) if (ap[i] === ks || (ap[i] > ks && ks >= 31)) API.addAt(b, ap[i + 1], ap[i + 2], ap[i + 3], ap[i + 4], ap[i + 5], ap[i + 6]);
    /* where the whole of it is now, the running gear down to its foot and out past its box (soak fix: a carrier's
       sprockets stand 0.12 m ahead of its hull, and were 0.15 m into what they met when its box first came near it) */
    const BA = g.aabb;
    aabbOf(g.hull, BA, Math.max(0, g.belly) + 0.3);
    if (g.turreted) { aabbOf(g.tur, OBA, 0); for (let a = 0; a < 3; a++) { if (OBA[a] < BA[a]) BA[a] = OBA[a]; if (OBA[a + 3] > BA[a + 3]) BA[a + 3] = OBA[a + 3]; } }
    if (g.ext > 0) { BA[0] -= g.ext; BA[1] -= g.ext; BA[3] += g.ext; BA[4] += g.ext; }
    const obs = g.obs, m1 = b.m / W.share;
    /* the fastest any point of it moves (m/s) */
    const spb = sqrt(b.vx * b.vx + b.vy * b.vy + b.vz * b.vz) + sqrt(b.wx * b.wx + b.wy * b.wy + b.wz * b.wz) * g.rad;
    const nW = b.wheels ? b.wheels.length : 0, nR = T && !b.tracks ? 4 : 0;
    for (let i = 0; i < obs.length; i++) {
      const ob = obs[i];
      let Bx      = ob.box, ovx = 0, ovy = 0, ovz = 0, meff = m1, b2      = null, g2      = null, over = false, os               = null, hv                = null, spo = 0;
      if (ob.body) {
        b2 = ob.body; g2 = scratchOf(sim, b2, ob.v);
        /* stepped already this step and it worked this pair out for both: its forces are in this body's own list */
        if (g2.time === sim.time && g2.handled.indexOf(b) >= 0) continue;
        over = turnOver(sim, g2, b2, v, ob.v);
        if (g.handled.indexOf(b2) < 0) g.handled.push(b2);
        Bx = g.other;
        otherBox(sim, Bx, b2, g2, over, elapsed, ks);
        aabbOf(Bx, OBA, 0);
        /* its running gear too (its wheels are tried against this hull below) */
        if (g2.ext > 0) { OBA[0] -= g2.ext; OBA[1] -= g2.ext; OBA[3] += g2.ext; OBA[4] += g2.ext; }
        OBA[2] -= Math.max(0, g2.belly) + 0.3;
        if (!meets(BA, OBA)) continue;
        meff = (b.m * b2.m / (b.m + b2.m)) / W.share;
        spo = sqrt(b2.vx * b2.vx + b2.vy * b2.vy + b2.vz * b2.vz) + sqrt(b2.wx * b2.wx + b2.wy * b2.wy + b2.wz * b2.wz) * g2.rad;
      } else if (ob.obj) {
        const o = ob.src;
        if (!(o.hp > 0)) continue;
        os = objSt(o);
        if (os.brokeT === sim.time) continue;
        advance(os, tNow);
        if (strain(sim, o, os, v)) continue;
        Bx = objBox(g, ob, os);
        if (Bx === ob.box) { if (!meets(BA, ob.aabb)) continue; } else { aabbOf(Bx, OBA, 0); if (!meets(BA, OBA)) continue; }
        ovx = os.ux; ovy = os.uy;
        spo = sqrt(os.ux * os.ux + os.uy * os.uy);
      } else {
        /* a hull with no body: where it is at this body's moment (it stands where its owner put it at the step's end) */
        hv = ob.hv;
        if (hv && (hv.vx || hv.vy || hv.wz)) {
          const A0 = ob.box, dt0 = elapsed - STEP.T;
          Bx = g.ob;
          Bx.c[0] = A0.c[0] + hv.vx * dt0; Bx.c[1] = A0.c[1] + hv.vy * dt0; Bx.c[2] = A0.c[2];
          for (let q = 0; q < 9; q++) Bx.u[q] = A0.u[q];
          Bx.e[0] = A0.e[0]; Bx.e[1] = A0.e[1]; Bx.e[2] = A0.e[2]; Bx.r = A0.r;
          aabbOf(Bx, OBA, 0);
          if (!meets(BA, OBA)) continue;
          spo = sqrt(hv.vx * hv.vx + hv.vy * hv.vy) + abs(hv.wz) * Bx.r;
        } else if (!meets(BA, ob.aabb)) continue;
        /* the spring is the pair's fronts in series (its mass counts); the damping is on what moves, this body's share,
           since its owner drives it on regardless (damped on the pair's mass, a parked Saker came off a boat at 0.4 of its
           speed again) */
        if (hv && hv.m < Infinity) meff = (b.m * hv.m / (b.m + hv.m)) / W.share;
      }
      /* (soak fix) A thing met for the first time since the last substep (newly near, or this body has just woken) and
         already deeper in it than both could have come in a substep was not run into: it was put there, or came round
         this body while it slept (a landing craft over a parked Otter, gathered 2 to 7 m deep and thrown out at 716 g).
         It is let out at CH.seat, as what a body is put down in is (bornOf), from both sides of a pair. */
      if (!(ob.metT >= tNow - 1.5 * h) && !(ob.d0 > 0)) {
        const dn = Math.max(overlapNow(b, g, Bx), b2 ? wheelsInto(b2, SX.x, SX.y, SX.z, g.hull) : 0);
        if (dn > 0.02 + 2 * (spb + spo) * h) foundDeep(v, g, ob, g2, dn, tNow);
      }
      ob.metT = tNow;
      /* what is left of an overlap it was put down with (see bornOf) */
      const al = ob.d0 > 0 ? Math.max(0, ob.d0 - CH.seat * (tNow - ob.t0)) : 0;
      let k = meff * om * om, c = 2 * W.zeta * sqrt(k * (hv ? m1 : meff));
      GM.stats.pairs++;
      nct = 0;
      /* the hull, the turret, the tracks' runs */
      for (let q = 0; q < 4; q++) {
        const A = q === 0 ? g.hull : q === 1 ? (g.turreted ? g.tur : null) : T ? g.trk[q - 2] : null;
        if (!A || !sat(A, Bx) || !(SAT.d > al)) continue;
        const d = SAT.d - al, nx = SAT.nx, ny = SAT.ny, nz = SAT.nz;
        cwx = cwy = cwz = cw = 0;
        clipEdges(A, Bx); clipEdges(Bx, A);
        const px = cw > 0 ? cwx / cw : 0.5 * (A.c[0] + Bx.c[0]), py = cw > 0 ? cwy / cw : 0.5 * (A.c[1] + Bx.c[1]), pz = cw > 0 ? cwz / cw : 0.5 * (A.c[2] + Bx.c[2]);
        if (b2) { const o = otherVel(b2, g2, px, py, pz, ks); ovx = o.x; ovy = o.y; ovz = o.z; }
        else if (os) {
          /* what this thing gives, met here: the hitter's front in series with nothing softer than a light thing may ring */
          give(ob.src, os, nx, ny, pz - (Bx.c[2] - Bx.e[2]), 2 * A.e[1]);
          meff = os.Fr < Infinity ? m1 * os.mo / (m1 + os.mo) : m1;
          k = Math.min(m1 * om * om, meff * oc * oc); c = 2 * W.zeta * sqrt(k * meff);
        } else if (hv) { const o = hullVel(hv, Bx.c[0], Bx.c[1], px, py); ovx = o.x; ovy = o.y; ovz = o.z; }
        keepCt(px, py, pz, nx, ny, nz, d, k, c, meff, ovx, ovy, ovz, os, 0);
      }
      /* the wheels (a track's road wheels, sprocket and idler among them, piece 3), or a track's end rollers where the
         body has no running gear of its own */
      for (let q = 0; q < nW + nR; q++) {
        let bx, by, bz, r, hw, steer = 0;
        if (q < nW) { const Wh = b.wheels[q]; bx = Wh.x; by = Wh.y; bz = Wh.droop + Wh.s; r = Wh.r; hw = 0.5 * (Wh.bw || 0.3); steer = Wh.d || 0; }
        else { const e = q - nW, Rl = e < 2 ? T.idler : T.sprocket; bx = Rl[0]; by = (e % 2 ? 1 : -1) * T.half; bz = Rl[1]; r = Rl[2] + 0.08; hw = 0.5 * T.pad; }
        const lx = bx - b.cgx, ly = by - b.cgy, lz = bz - b.cgz;
        const cx = b.px + R[0] * lx + R[1] * ly + R[2] * lz, cy = b.py + R[3] * lx + R[4] * ly + R[5] * lz, cz = b.pz + R[6] * lx + R[7] * ly + R[8] * lz;
        const dxb = cx - Bx.c[0], dyb = cy - Bx.c[1], dzb = cz - Bx.c[2], rr = Bx.r + r;
        if (dxb * dxb + dyb * dyb + dzb * dzb > rr * rr) continue;
        const sd = steer ? DM.sin(steer) : 0, cd = steer ? DM.cos(steer) : 1;
        const ax = -R[0] * sd + R[1] * cd, ay = -R[3] * sd + R[4] * cd, az = -R[6] * sd + R[7] * cd;
        if (!discBox(cx, cy, cz, ax, ay, az, r, hw, Bx) || !(DISC.d > al)) continue;
        DISC.d -= al;
        if (b2) { const o = otherVel(b2, g2, DISC.x, DISC.y, DISC.z, ks); ovx = o.x; ovy = o.y; ovz = o.z; }
        else if (os) {
          give(ob.src, os, DISC.nx, DISC.ny, DISC.z - (Bx.c[2] - Bx.e[2]), 2 * hw);
          meff = os.Fr < Infinity ? m1 * os.mo / (m1 + os.mo) : m1;
          k = Math.min(m1 * om * om, meff * oc * oc); c = 2 * W.zeta * sqrt(k * meff);
        } else if (hv) { const o = hullVel(hv, Bx.c[0], Bx.c[1], DISC.x, DISC.y); ovx = o.x; ovy = o.y; ovz = o.z; }
        GM.stats.wheels++;
        keepCt(DISC.x, DISC.y, DISC.z, DISC.nx, DISC.ny, DISC.nz, DISC.d, k, c, meff, ovx, ovy, ovz, os, 1);
      }
      /* (soak fix) the other body's wheels against this hull: whichever of the two is stepped first works the pair out for
         both, and before it tried only its own running gear against the other's hull, so a carrier's sprockets went
         unseen into a Mule's box when the Mule worked the pair, and met it when the carrier did */
      if (b2 && b2.wheels) {
        const R2 = b2.R, Hb = g.hull;
        for (let q = 0; q < b2.wheels.length; q++) {
          const Wh = b2.wheels[q], lx = Wh.x - b2.cgx, ly = Wh.y - b2.cgy, lz = Wh.droop + Wh.s - b2.cgz, r = Wh.r;
          const cx = b2.px + R2[0] * lx + R2[1] * ly + R2[2] * lz + SX.x, cy = b2.py + R2[3] * lx + R2[4] * ly + R2[5] * lz + SX.y, cz = b2.pz + R2[6] * lx + R2[7] * ly + R2[8] * lz + SX.z;
          const dxb = cx - Hb.c[0], dyb = cy - Hb.c[1], dzb = cz - Hb.c[2], rr = Hb.r + r;
          if (dxb * dxb + dyb * dyb + dzb * dzb > rr * rr) continue;
          const st = Wh.d || 0, sd = st ? DM.sin(st) : 0, cd = st ? DM.cos(st) : 1;
          const ax = -R2[0] * sd + R2[1] * cd, ay = -R2[3] * sd + R2[4] * cd, az = -R2[6] * sd + R2[7] * cd;
          if (!discBox(cx, cy, cz, ax, ay, az, r, 0.5 * (Wh.bw || 0.3), Hb) || !(DISC.d > al)) continue;
          const o = otherVel(b2, g2, DISC.x, DISC.y, DISC.z, ks);
          GM.stats.wheels++;
          /* this hull is pushed away from the other's wheel; the wheel's body takes the answer */
          keepCt(DISC.x, DISC.y, DISC.z, -DISC.nx, -DISC.ny, -DISC.nz, DISC.d - al, k, c, meff, o.x, o.y, o.z, null, 1);
        }
      }
      /* (soak fix) Nor does a meeting go on deeper in a substep than both sides' approach could take it (CH.grow's rule, for a
         thing as a whole): a deeper jump is the geometry's, not a crash's (a disc's test turning from its rim to its face at
         a wall's corner, a thing moved by something else, a box re-read), and it is let out at CH.seat as what a body is put
         down in. sk360/2: a carrier turning at 0.45 rad/s brought its sprocket 0.1 m into a ruin's concrete wall in one
         substep, 1.9 MN and 13 g at a crawl. A crash's depth grows at the approach and is met whole. */
      let dr = 0;
      for (let j = 0; j < nct; j++) if (CT[j * NCT + 6] > dr) dr = CT[j * NCT + 6];
      /* (the depths are past what is being let out already: an overlap put down is not counted twice) */
      const lim = ob.dprev + 0.02 + 2 * (spb + spo) * h;
      if (nct && dr > lim) {
        const ex = dr - lim;
        foundDeep(v, g, ob, g2, al + ex, tNow);
        let m = 0;
        for (let j = 0; j < nct; j++) { const d = CT[j * NCT + 6] - ex; if (!(d > 0)) continue; if (m !== j) for (let q = 0; q < NCT; q++) CT[m * NCT + q] = CT[j * NCT + q]; CT[m * NCT + 6] = d; m++; }
        nct = m;
        dr = lim;
      }
      ob.dprev = nct ? dr : 0;
      if (!nct) continue;
      /* (soak fix) The thing's stiffness is shared among the contacts that meet it in this substep, each by its depth's share
         of theirs (the spring is the hitter's own front: two road wheels and the hull meeting one block are one front, not
         three), and the damping with it, so the meeting stays at its share of critical however many points it touches by.
         Before, a carrier pivoting into a concrete block with its hull and two road wheels came off it at 22 g. Weighed by
         depth, a contact coming or going changes the whole smoothly. */
      let D = 0;
      for (let j = 0; j < nct; j++) D += Math.min(CT[j * NCT + 6], GM.deepest);
      for (let j = 0; j < nct; j++) {
        const o = j * NCT, d = CT[o + 6], w = nct > 1 && D > 0 ? Math.min(d, GM.deepest) / D : 1;
        const px = CT[o], py = CT[o + 1], pz = CT[o + 2];
        let N = 0;
        if (os) {
          os.Fr = CT[o + 13]; os.mo = CT[o + 14]; os.db = CT[o + 15];
          N = pushLoose(b, os, px, py, pz, CT[o + 3], CT[o + 4], CT[o + 5], d, CT[o + 7] * w, CT[o + 8] * w, W.mu, CT[o + 9] * w, h, CT[o + 10], CT[o + 11], CT[o + 12]);
        } else N = push(b, px, py, pz, CT[o + 3], CT[o + 4], CT[o + 5], d, CT[o + 7] * w, CT[o + 8] * w, W.mu, CT[o + 9] * w, h, CT[o + 10], CT[o + 11], CT[o + 12]);
        if (!(N > 0)) continue;
        g.hits++;
        if (!CT[o + 16]) GM.stats.touching++;
        if (b2) answer(sim, b2, g2, over, ks, h, elapsed, px, py, pz, PF.x, PF.y, PF.z);
        else if (os) objHit(sim, ob.src, os, -PF.x, -PF.y, h);
        else if (hv && hv.m < Infinity) hullPush(hv, sim.time, -PF.x * h, -PF.y * h, -PF.z * h);
      }
    }
    /* the gun's barrel: against the ground and against what stands */
    if (g.barrel > 0) barrel(sim, b, v, g, h, ta, tNow, elapsed, ks);
    /* the water */
    if (g.wl === g.wl && !(b.cls && b.cls.ship)) water(sim, b, v, g, h, ta);
    else if (b.drowned == null) b.drowned = false;
  };

  /* ---- the gun -------------------------------------------------------------------------------------------------------- */

  /* Each substep the barrel's contacts are found first and applied after, so that their moment about the turret's ring
     can be held to what the traverse drive bears: the ring is the drive's, and the drive's torque is the most the barrel
     can put into the hull about it. A push along the barrel (a gun driven into a wall) has no moment and passes whole. */
  const GB = new Float64Array(8 * 16), GW        = [];
  function barrel(sim     , b     , v     , g     , h        , ta        , tNow        , elapsed        , ks        )       {
    const Bc = GM.barrel, n = Bc.n, R = b.R, x0 = 0.35 * g.tw, zb = g.tz + 0.45 * g.th, len = g.barrel, dl = len / n, d = g.bd;
    const c = g.tac, s = g.tas, kr = b.k, cr = b.c, mg = b.m / 4, st = g.st, Wl = GM.wall, oc = 2 * Math.PI * GM.obj.cap;
    let nc = 0;
    GW.length = 0;
    /* the ring: through the hull's middle at the barrel's height, about the hull's up */
    const lz0 = zb - b.cgz, rcx = b.px - R[0] * b.cgx - R[1] * b.cgy + R[2] * lz0, rcy = b.py - R[3] * b.cgx - R[4] * b.cgy + R[5] * lz0, rcz = b.pz - R[6] * b.cgx - R[7] * b.cgy + R[8] * lz0;
    const ux = R[2], uy = R[5], uz = R[8];
    const keep = (px        , py        , pz        , who     , dep        ) => {
      if (nc >= 16) return;
      const o = 8 * nc++;
      GB[o] = px; GB[o + 1] = py; GB[o + 2] = pz; GB[o + 3] = PF.x; GB[o + 4] = PF.y; GB[o + 5] = PF.z; GB[o + 6] = dep; GB[o + 7] = 0;
      GW.push(who);
    };
    /* the ground, at points along it. A point further over the ground than it could have closed since it was last read
       (the hull's speed and the turret's slew at that radius, and the ground's own rise at a slope of one, as the hull's
       points are held: chassis.ts hullPoint) is not read again yet: a gun held level over the ground is read a few times
       a second, not every substep. */
    const cl = g.bcl || (g.bcl = new Float64Array(2 * n)), vb = sqrt(b.vx * b.vx + b.vy * b.vy + b.vz * b.vz) + sqrt(b.wx * b.wx + b.wy * b.wy + b.wz * b.wz) * (x0 + len + 2);
    for (let i = 1; i <= n; i++) {
      const xr = x0 + i * dl, bx = c * xr, by = s * xr, ci = 2 * (i - 1);
      if (cl[ci] > 0 && cl[ci] - 2 * (vb + g.slew * xr) * (b.t - cl[ci + 1]) > 0.02) continue;
      const lx = bx - b.cgx, ly = by - b.cgy, lz = zb - b.cgz;
      const px = b.px + R[0] * lx + R[1] * ly + R[2] * lz, py = b.py + R[3] * lx + R[4] * ly + R[5] * lz, pz = b.pz + R[6] * lx + R[7] * ly + R[8] * lz;
      const gz = API.groundZ(sim, px, py), below = gz - pz;
      if (!(below > 0)) { cl[ci] = -below; cl[ci + 1] = b.t; continue; }
      cl[ci] = 0;
      const G = API.groundAt(sim, px, py), nx = G.nx, ny = G.ny, nz = G.nz, dep = below * nz;
      if (dep > g.gunDug) g.gunDug = dep;
      /* what the ground bears on this stretch of barrel: Bekker's plate the barrel's width, or rigid */
      const kind = kindAt(sim, px, py);
      const pr = !st.frozen || st.snow > 0.02 ? soilsOf(kind, st.wet) : null;
      let F = kr * dep;
      if (pr) {
        const S1 = pr.t > 0.5 ? pr.b : pr.a, kk = S1.kc / d + S1.kphi;
        F = Math.min(F, 1000 * kk * DM.pow(dep, S1.n) * d * dl);
      }
      /* the damper in the same share as the spring is of its rigid self */
      const share = F / (kr * dep);
      if (force(b, px, py, pz, nx, ny, nz, F / kr, kr, cr * share, Bc.mu, mg, h, 0, 0, 0) > 0) keep(px, py, pz, null, dep);
    }
    /* what stands, and other hulls: the barrel as a box its width */
    const half = 0.5 * len, mid = x0 + half, Gb = g.gun, GA = g.gaabb;
    bodyBox(Gb, b, c * mid, s * mid, zb, ta, half, 0.5 * d, 0.5 * d, 0, 0, 0);
    aabbOf(Gb, GA, 0);
    for (let i = 0; i < g.obs.length && nc < 16; i++) {
      const ob = g.obs[i];
      if (ob.d0 > 0 && ob.d0 - CH.seat * (tNow - ob.t0) > 0) continue;
      let Bx      = ob.box, ovx = 0, ovy = 0, ovz = 0, k = kr, cc = cr, meff = mg, os               = null, who      = null;
      if (ob.body) {
        const b2 = ob.body, g2 = scratchOf(sim, b2, ob.v);
        const over = turnOver(sim, g2, b2, v, ob.v);
        Bx = g.other; otherBox(sim, Bx, b2, g2, over, elapsed, ks);
        aabbOf(Bx, OBA, 0);
        if (!meets(GA, OBA) || !sat(Gb, Bx)) continue;
        who = { b2, g2, over, sx: SX.x, sy: SX.y, sz: SX.z, pre: SX.pre };
      } else if (ob.obj) {
        const o = ob.src;
        if (!(o.hp > 0)) continue;
        os = objSt(o);
        if (os.brokeT === sim.time) continue;
        advance(os, tNow);
        Bx = objBox(g, ob, os);
        if (Bx === ob.box) { if (!meets(GA, ob.aabb)) continue; } else { aabbOf(Bx, OBA, 0); if (!meets(GA, OBA)) continue; }
        if (!sat(Gb, Bx)) continue;
        ovx = os.ux; ovy = os.uy; who = os;
      } else { if (!meets(GA, ob.aabb) || !sat(Gb, Bx)) continue; }
      const dep = SAT.d, nx = SAT.nx, ny = SAT.ny, nz = SAT.nz;
      cwx = cwy = cwz = cw = 0;
      clipEdges(Gb, Bx); clipEdges(Bx, Gb);
      const px = cw > 0 ? cwx / cw : Gb.c[0], py = cw > 0 ? cwy / cw : Gb.c[1], pz = cw > 0 ? cwz / cw : Gb.c[2];
      if (who && who.b2) {
        SX.x = who.sx; SX.y = who.sy; SX.z = who.sz; SX.pre = who.pre;
        const o = otherVel(who.b2, who.g2, px, py, pz, ks); ovx = o.x; ovy = o.y; ovz = o.z;
        meff = mg * who.b2.m / (mg + who.b2.m); k = Math.min(kr, meff * oc * oc); cc = 2 * Wl.zeta * sqrt(k * meff);
      } else if (os) {
        give(ob.src, os, nx, ny, pz - (Bx.c[2] - Bx.e[2]), d);
        meff = os.Fr < Infinity ? mg * os.mo / (mg + os.mo) : mg; k = Math.min(kr, meff * oc * oc); cc = 2 * Wl.zeta * sqrt(k * meff);
        who = { os, o: ob.src };
      }
      if (force(b, px, py, pz, nx, ny, nz, dep, k, cc, Bc.mu, meff, h, ovx, ovy, ovz) > 0) keep(px, py, pz, who, dep);
    }
    if (!nc) return;
    /* their moment about the ring, held to the drive's torque */
    let M = 0, deep = 0, arm = 1;
    for (let j = 0; j < nc; j++) {
      const o = 8 * j, rx = GB[o] - rcx, ry = GB[o + 1] - rcy, rz = GB[o + 2] - rcz;
      const m = ux * (ry * GB[o + 5] - rz * GB[o + 4]) + uy * (rz * GB[o + 3] - rx * GB[o + 5]) + uz * (rx * GB[o + 4] - ry * GB[o + 3]);
      GB[o + 7] = m; M += m;
      if (GB[o + 6] > deep) { deep = GB[o + 6]; arm = Math.max(1, sqrt(rx * rx + ry * ry + rz * rz)); }
    }
    const sc = abs(M) > g.trav ? g.trav / abs(M) : 1;
    g.gunM += M * sc;
    /* what the drive could not hold pushes the turret round, by what it was in, at no more than its own rate */
    if (sc < 1) { const w = Math.max(0.05, g.trav * GM.turret.spin / Math.max(1, g.It)); g.gunSlip = (M > 0 ? 1 : -1) * Math.min(deep / arm, w * STEP.T); }
    for (let j = 0; j < nc; j++) {
      const o = 8 * j, fx = GB[o + 3] * sc, fy = GB[o + 4] * sc, fz = GB[o + 5] * sc, px = GB[o], py = GB[o + 1], pz = GB[o + 2], who = GW[j];
      apply(b, px, py, pz, fx, fy, fz);
      if (!who) continue;
      if (who.b2) { SX.x = who.sx; SX.y = who.sy; SX.z = who.sz; SX.pre = who.pre; answer(sim, who.b2, who.g2, who.over, ks, h, elapsed, px, py, pz, fx, fy, fz); }
      else if (who.os) objHit(sim, who.o, who.os, -fx, -fy, h);
    }
  }

  /* A sleeping body's turret has turned from ta0 to ta1 (the battle's bearings): could its barrel, swinging, meet anything?
     The barrel's reach round the ring at its height, against what stands in it as tall (the battle's objects, other hulls)
     and against the ground at the muzzle and half way, on the old bearing, the new and between. If so the body is woken
     (chassis.ts), so that the drive stalls on what the barrel meets (THE GUN, above). Conservative: anything in reach
     wakes it; nothing in reach, and it sleeps on while its gun comes round. */
  CH.sweep = function (sim     , b     , v     , ta0        , ta1        )          {
    if (!GM.on) return false;
    const g = scratchOf(sim, b, v);
    if (!(g.barrel > 0)) return false;
    API.matrix(b);
    const R = b.R, x0 = 0.35 * g.tw, zb = g.tz + 0.45 * g.th, len = g.barrel, reach = x0 + len + 0.3, margin = 0.5 * g.bd + 0.2;
    const p = API.pointOf(b, 0, 0, zb), cx = p.x, cy = p.y, cz = p.z, tilt = sqrt(R[2] * R[2] + R[5] * R[5]);
    /* lowest the barrel comes in its reach, the hull's tilt taken as against it */
    const low = cz - tilt * reach - margin;
    /* the ground at the muzzle and half way, on the old bearing, the new and between */
    const ha = v.angle || 0;
    for (const t of [ta0, 0.5 * (ta0 + ta1), ta1]) {
      const rel = t - ha, c = DM.cos(rel), sn = DM.sin(rel);
      for (const f of [0.5, 1]) {
        const xr = x0 + f * len, q = API.pointOf(b, c * xr, sn * xr, zb);
        if (API.groundZ(sim, q.x, q.y) > q.z - margin) return true;
      }
    }
    /* the battle's objects as tall as the barrel's lowest, in reach */
    const C = sim.GRID_CELL || 6, pad = sim.GRID_PAD || 2, cells = sim.cells;
    if (cells && sim.gridW) {
      const gx0 = Math.max(0, Math.floor((cx - reach) / C) + pad), gx1 = Math.min(sim.gridW - 1, Math.floor((cx + reach) / C) + pad);
      const gy0 = Math.max(0, Math.floor((cy - reach) / C) + pad), gy1 = Math.min(sim.gridH - 1, Math.floor((cy + reach) / C) + pad);
      for (let gy = gy0; gy <= gy1; gy++) for (let gx = gx0; gx <= gx1; gx++) {
        const L = cells[gy * sim.gridW + gx];
        if (L) for (let i = 0; i < L.length; i++) {
          const o = L[i];
          if (!(o.hp > 0) || !(o.h > 0.05) || o.thing || o.drawnBy || (o.wreck && WRECKS.has(o.id))) continue;
          const dx = Math.max(0, abs(o.x - cx) - BHX(o)), dy = Math.max(0, abs(o.y - cy) - BHY(o));   // (Boxes that turn) the square round a turned one
          if (dx * dx + dy * dy > reach * reach) continue;
          if ((sim.heightAt ? sim.heightAt(o.x, o.y) : 0) + (o.z || 0) + o.h > low) return true;
        }
      }
    }
    /* other hulls, their roofs as tall */
    const H = sim.hulls ? sim.hulls() : sim.vehicles || [];
    for (let i = 0; i < H.length; i++) {
      const o = H[i];
      if (o === v || o.editorRemoved || o.departed) continue;
      const rr = reach + 0.5 * sqrt((o.w || 7) * (o.w || 7) + (o.d || 2.5) * (o.d || 2.5));
      if ((o.x - cx) * (o.x - cx) + (o.y - cy) * (o.y - cy) > rr * rr) continue;
      if ((o.z != null ? o.z : sim.heightAt ? sim.heightAt(o.x, o.y) : 0) + (o.h || 2.9) > low) return true;
    }
    return false;
  };

  /* ---- water ---------------------------------------------------------------------------------------------------------- */

  function water(sim     , b     , v     , g     , h        , ta        )       {
    GM.stats.water++;
    const Wt = GM.water, rho = g.sea ? Wt.sea : Wt.rho, gg = CH.g, R = b.R, wl0 = g.wl;
    const ox = R[0] * b.wx + R[1] * b.wy + R[2] * b.wz, oy = R[3] * b.wx + R[4] * b.wy + R[5] * b.wz, oz = R[6] * b.wx + R[7] * b.wy + R[8] * b.wz;
    let Vsub = 0, Awp = 0;
    /* (Open water) the sea's waves: each column's own level, and the water's orbit taken off the hull's way */
    const wv = g.wv, el = b.t - g.t0, wvx = wv ? wv.vx : 0, wvy = wv ? wv.vy : 0, wvz = wv ? wv.vz : 0;
    /* a column of a box (from z0 to z1 in its body's axes, at (bx, by), its plan dx by dy) in the water */
    /* (cx, cy: how many columns stand one behind another along the body's x and across its y, so the hull's front and
       side are met once, not once a column) */
    const column = (bx        , by        , z0        , z1        , dx        , dy        , cx        , cy        )       => {
      const lx = bx - b.cgx, ly = by - b.cgy;
      const ax = b.px + R[0] * lx + R[1] * ly + R[2] * (z0 - b.cgz), ay = b.py + R[3] * lx + R[4] * ly + R[5] * (z0 - b.cgz), az = b.pz + R[6] * lx + R[7] * ly + R[8] * (z0 - b.cgz);
      const tz = az + R[8] * (z1 - z0), tx = ax + R[2] * (z1 - z0), ty = ay + R[5] * (z1 - z0);
      const wl = wv ? wl0 + waveAt(wv, lx, ly, el) : wl0;
      /* the share of the column under the level, and the middle of that share */
      let f0 = 0, f1 = 0;
      if (az <= wl && tz <= wl) { f0 = 0; f1 = 1; }
      else if (az >= wl && tz >= wl) return;
      else if (az < wl) { f0 = 0; f1 = (wl - az) / (tz - az); } else { f0 = (wl - az) / (tz - az); f1 = 1; }
      const fr = f1 - f0, fm = 0.5 * (f0 + f1);
      if (fr < 1e-6) return;
      const len = z1 - z0, V = dx * dy * len * fr;
      const px = ax + (tx - ax) * fm, py = ay + (ty - ay) * fm, pz = az + (tz - az) * fm;
      Vsub += V * tight; if (fr < 1) Awp += dx * dy * tight;
      /* the water's drag on it, along the body's axes: its sides across x and y, its plan up and down */
      const rx = px - b.px, ry = py - b.py, rz = pz - b.pz;
      const vx = b.vx + oy * rz - oz * ry - wvx, vy = b.vy + oz * rx - ox * rz - wvy, vz = b.vz + ox * ry - oy * rx - wvz;
      const ux = R[0] * vx + R[3] * vy + R[6] * vz, uy = R[1] * vx + R[4] * vy + R[7] * vz, uz = R[2] * vx + R[5] * vy + R[8] * vz;
      const hs = len * fr, q = 0.5 * rho;
      const Fx = -q * Wt.Cd * dy * hs / cx * abs(ux) * ux, Fy = -q * Wt.Cd * dx * hs / cy * abs(uy) * uy, Fz = -q * Wt.Cdz * dx * dy * abs(uz) * uz;
      API.addAt(b, px, py, pz, R[0] * Fx + R[1] * Fy + R[2] * Fz, R[3] * Fx + R[4] * Fy + R[5] * Fz, rho * gg * V * tight + R[6] * Fx + R[7] * Fy + R[8] * Fz);
    };
    /* what of the box displaces water: a hull welded tight (armour, or one built to swim) all of it; a soft-skin only its
       cab, its tanks and its tyres (the rest is open frame and an open bed the water stands in) */
    let tight = g.tight;
    /* the hull as drawn, in columns; the turret over it */
    const nx = Wt.cols[0], ny = Wt.cols[1], Lh = 0.94 * b.L, Bh = 0.86 * b.B, dx = Lh / nx, dy = Bh / ny, belly = g.belly;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) column(-Lh / 2 + (i + 0.5) * dx, -Bh / 2 + (j + 0.5) * dy, belly, b.roof, dx, dy, nx, ny);
    if (g.turreted) {
      const c = DM.cos(ta), s = DM.sin(ta), tdx = g.tw / 2, tdy = g.td / 2;
      tight = 1;
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
        const lx = (i - 0.5) * tdx, ly = (j - 0.5) * tdy;
        column(c * lx - s * ly, s * lx + c * ly, g.tz, g.tz + g.th, tdx, tdy, 2, 2);
      }
    }
    /* the heave's own waves: a tenth of critical on the water plane's stiffness */
    if (Awp > 0 && Vsub > 0) {
      const kh = rho * gg * Awp, ch = 2 * Wt.heave * sqrt(kh * b.m);
      API.addAt(b, b.px, b.py, b.pz, 0, 0, -ch * (b.vz - wvz));
    }
    /* the water's level over the hull's middle (with the waves, where they are now) */
    const wl = wv ? wl0 + waveAt(wv, 0, 0, el) : wl0;
    /* the hull filling through its openings once the water is over its sill: the weight of what is in it */
    if (!g.sealed) {
      const sill = Wt.sill * b.roof, lz = sill - b.cgz, sz = b.pz + R[8] * lz;
      const head = wl - sz;
      if (head > 0 && g.flood < g.Vin) {
        g.flood = Math.min(g.Vin, g.flood + Wt.Cq * g.leak * sqrt(2 * gg * head) * h);
        /* still filling: not asleep (a hull settling as it fills would otherwise stop filling) */
        b.still = 0;
      }
      if (g.flood > 0) { const Vw = Math.min(g.flood, Vsub); API.addAt(b, b.px, b.py, b.pz, 0, 0, -rho * gg * Vw); }
    }
    g.buoy = rho * Vsub - (g.sealed ? 0 : Math.min(g.flood, Vsub) * rho);
    g.afloat = g.buoy > 0.5 * b.m;
    /* the engine's intake (0.7 of the hull's height, over the middle) under water: drowned, and it stays so */
    if (!g.swim && !b.drowned) {
      const iz = Wt.intake * b.roof - b.cgz, wz = b.pz + R[8] * iz - R[6] * b.cgx - R[7] * b.cgy;
      if (wz < wl) { b.drowned = true; b.drownedAt = sim.time; }
    } else if (b.drowned == null) b.drowned = false;
    /* a swimmer's own drive afloat: its thrust is the hull's drag at its swimming speed, steered by the same controls */
    if (g.swim && g.afloat && b.ctl) {
      const C = b.ctl, th = clamp(C.throttle || 0, 0, 1) * (C.dir === -1 ? -0.5 : C.dir === 0 ? 0 : 1);
      if (th) {
        const Afront = Bh * Math.max(0.2, Math.min(b.roof, wl - (b.pz - R[8] * b.cgz)) - belly);
        const Tmax = 0.5 * rho * Wt.Cd * Afront * g.swim * g.swim;
        /* the thrust at the stern, turned as a water jet's deflector turns it (EST: up to 0.35 rad); to turn right the
           stern is pushed left */
        const st = clamp(C.steer || 0, -1, 1), lx = -0.45 * b.L - b.cgx;
        const sa = -0.35 * st, ca = DM.cos(sa), sn = DM.sin(sa);
        const tx = R[0] * ca + R[1] * sn, ty = R[3] * ca + R[4] * sn;
        API.addAt(b, b.px + R[0] * lx, b.py + R[3] * lx, b.pz + R[6] * lx, tx * Tmax * th, ty * Tmax * th, 0);
      }
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);

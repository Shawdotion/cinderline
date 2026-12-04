/* GENERATED from src/steep.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Footing 7.282 — how a man keeps his feet on steep ground: by what is under his sole, what is on his feet, his hands,
   and what he can do.

   The alpine pass (seed 61941968, February: 2 m of snow, -1.7 °C, the crags bare rock past 50 degrees): a tenth of the
   men's time was spent on rock steeper than 50 degrees, and they walked up it at 0.2 m/s, as up a lane. Nothing asked
   whether a boot holds there. A foot holds on a slope by its grip against the slope, and steep ground is crossed by
   that, by the step the foot makes, by the hands, and by what the man has on his feet. So the battle now has it:

     THE GRIP       what his sole has against the ground under it, mu (the most shear it bears over the load on it).
                    Where the ground gives (snow, soil, mud, sand) it is the ground's own shear, Coulomb's as the wheels
                    have it, c / p + tan(phi), at the pressure his sole presses (chassis-ground.ts S.chassisSoils: Harrison's
                    snow, Wong's soils): a boot of 104 kg on the pass's snow 0.39, a snowshoe's wider plate 0.50. Where it
                    does not (rock, ice, a made surface), it is the rubber's friction on it (EST: a lugged sole on dry rock
                    0.75, wet 0.45, glazed 0.08; on ice 0.1, wet ice 0.05). Grass on top of soil is slippery wet whatever
                    the soil (0.6 dry, 0.3 wet: EST), and thin snow over rock slides on the rock (0.2: EST).
     THE STEP       a foot pressed into what gives makes a step: the print's floor is level where it is deeper than the
                    rise across the sole, so the slope the sole stands on is
                        tan(theta_s) = max(0, tan(theta) - z / L),
                    theta the ground's fall line, z the print's depth (the snow law, trail.ts: 28 cm for a laden boot in
                    deep snow), L the sole's length along the fall line (0.30 m straight up, 0.11 m across: a man
                    traversing kicks the edge of his boot in, and a shallow print gives him a level step). On rock the
                    step is a ledge: a crag's beds and joints give the boot an edge to stand on (EST 8 cm, broken rock),
                    and the same rule holds.
     WHAT IT NEEDS  standing still, tan(theta_s); walking, more by his speed (the heel coming down and the toe pushing
                    off: 0.18 at 1.5 m/s on the level, Redfern et al. 2001), going down 1.4 times as much (Redfern and
                    DiPasquale 1997):  need = tan(theta_s) + 0.12 v (1.4 going down).
     HIS HANDS      down on the ground they pull on its holds and bear a share h of his weight up the slope, which adds
                    h / cos(theta) to what his feet have (the steeper, the more of his weight hangs on them; on a wall it
                    would all be his hands). The holds' share (EST): a crag's beds and joints 0.4, snow pressed with a hand
                    0.08 or 0.3 with an axe's shaft plunged, grass in tufts 0.2, ice none or 0.35 on an axe's pick; his
                    own, by his craft, 0.6 to 1.2 of it (EST).
     WHAT HE READS  each step's grip varies about its mean (a loose stone, lichen, a patch of verglas under the snow, where
                    exactly his foot lands): sigma, by the ground (EST 0.04 on ice to 0.12 on scree), wider for a novice
                    and a tired man. He keeps three of it as his margin (so one step in some 700 would go if he read the
                    ground right), and goes no faster than that margin lets him; a novice reads the grip kinder than it
                    is, by up to one of his own sigmas (EST), and so goes faster than he should, and slips more.
     HIS PACE       on his feet: the speed whose need keeps his margin. Where his feet alone would not keep it at his
                    slowest step (0.12 m/s), his hands go down: SCRAMBLING, his rifle on his back (an act of his hands,
                    hands.ts), no fire, at the pace his power gives a climb on hands and feet (EST: a fifth of his walk's
                    power into the lift, against a walker's 0.28; his mountain craft in it as a technique, as the skier's)
                    and no faster than his margin with his hands down. Stopped where his feet hold him standing, he can
                    stand and shoot; where they do not, his hands stay down. Where by his own reading even his hands
                    would not hold his slowest step (under two of his sigmas), he will not go on.
     A SLIP         each step draws its own grip about the mean, of his own sigma, keyed to the battle's seed, the man
                    and the step (the same step is the same ground whatever else happens). Where it falls under what the
                    step needs, his feet go: he is down on the slope, his way on him and a metre a second down the fall
                    line, a body on the ground as a blast's is (blast-throw.ts), and the slope takes it from there.
     THE SLIDE      a body lying on a slope is pushed down it by its weight's share along it, g |grad h| / (1 + |grad h|^2)
                    a kilo, and held by what it lies on, mu g cos(theta): combat dress on snow 0.3, on rock 0.6, on ice
                    0.1 (EST). In snow the rut his body presses (the snow law's own Bekker plate, lying: 0.45 by 1.3 m)
                    adds its compaction to that, and its face is ploughed, 1/2 rho b z v^2. Where the push beats the hold
                    he goes on, along the ground; over a lip he is in the air again, and lands on the ground's normal.
     SELF-ARREST    awake, once he has reacted (0.4 s at a practised man, 1.2 s at none), he brakes: an axe's pick in snow
                    250 to 600 N by his craft, his hands and boots dug in 100 to 250 N, and none at all past the speed the
                    pick (6 to 8 m/s) or his hands (3 to 5 m/s) are torn out at (EST).
     HIS WAY        his route (battlefield.ts routeCost) prices a cell of steep ground by the time his footing takes over a
                    walk on the flat, the best of up, across and down it; ground he would not go on at all costs 200 m of
                    flat walking. Tobler's climb priced the rise alone: a crag's face crossed along its contour was free.
     WHERE HE STANDS  a drill's place (ai-section.ts standable) is ground a booted man of middling craft keeps his margin on
                    standing; a place on a crag's face goes to the nearest within 12 m that is.
     HIS TRACK      up or down a slope steeper than his footing holds at 0.18 m/s, he kicks a track across it, the skier's
                    skin track (oversnow.ts S.slopeTrack) at the steepest of ten ways off the fall line that keeps his margin.
     HIS KIT        crampons (1.0 kg) and an ice axe (0.55 kg), issued by squad where there is deep snow on a steep map, as
                    oversnow.ts issues skis (SM.kit.issue: an army's share of its squads, EST). His crampons are his sole on
                    his feet (more grip on snow, rock and ice, by its points); he puts them on by his own reckoning of his way
                    ahead (in boots throughout against the best plan with them, putting them on and taking them off counted
                    in, as the snow kit's), only where it is quiet: a minute and a half or more kneeling in the snow, twice
                    that for a man with no craft. On his feet a kilogram weighs as five on his back (oversnow.ts S.footKg).
                    His axe comes out where a slip would run on (the slope's push past what his body holds lying on it) or
                    where he scrambles on snow or ice, and goes back on his pack off steep ground; its shaft plunged gives his
                    hands their hold on snow, its pick on ice, and its pick brakes a slide. His rifle hangs on its sling
                    while the axe is in his hand (no fire); any other act of his hands lets the axe hang on its leash.
     ON THE WAY     a section's way is priced for its least able climber (S.sectionWalker), and a cell of steep ground by the
                    best way over it; his way's pieces for the kit's reckoning are priced by his footing (S.footTimeOf).

   His mountain craft is a craft (experience.ts): drawn from his army's people (S.craftsOfArmy), not round his soldiering.

   THE CONTRACT
     S.steepModel                       the figures and the switch (.route, .stand, .track: each its own)
     u._foot                            {mode: 'walk' | 'hands', t, v (m/s his footing lets him), m (his margin), dare (his
                                        slowest step's margin by his own reading, in sigmas), held (he will not go on), n
                                        (his steps), slips, K (his track's grades), ...}: his footing as last read;
                                        undefined until read, null off steep ground
     S.footHands(u)                     whether his hands are down on the ground (no fire; the drawing)
     P.footHold(u, hx, hy, v, hands)    his footing where he stands, going (hx, hy) at v m/s (a record kept and written
                                        over: read it at once)
     S.mountainCraftOf(sim, u)          his mountain craft (0 to 1)
     S.bodyGrip(sim, u, t)              what holds a body sliding where it lies: {mu, drag, rash, cls}, or null
     S.steepCellCost(sim, u, x, y)      what a cell adds to his route, in metres of flat walking
     S.canStandAt(sim, x, y)            whether a man stands there (country-scale.ts's deploy asks it too)
     u.climbKit                         {crampons, axe (carried), worn (crampons on his feet), axeOut, at, axeAt, steepAt}
                                        or null: his climbing kit (the outfit lists it; gl-world.ts draws it)
     S.footTimeOf(sim, u, W, j, sole)   the seconds his footing takes over a piece of his way ahead (oversnow.ts's
                                        reckonings take the slower of it and the walk); 0 where it is not steep
     S.sectionWalker(sim, key)          the man a section's way is priced for (oversnow.ts's, then the least able climber)
     S.climbKitReckon(sim, u)           his crampons' reckoning now (tests, gallery)
     S.footSlip(sim, u)                 his feet go now, as a step's slip has them (tests, gallery)
   S.steepModel.on false: none of it, and the battle is as it was. Every figure marked EST is estimated. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim, S = SIM && SIM.Simulation;
  if (!S) return;
  const P = S.prototype, DM = root.CinderDMath || Math;
  const clamp = (v        , a        , b        )         => v < a ? a : v > b ? b : v;
  const SM      = S.steepModel = {
    on: true,
    /* the soles, b wide and l long (m): a boot's (trail.ts TR.sole), a snowshoe's (oversnow.ts) */
    sole: { boot: [0.11, 0.3], shoe: [0.21, 0.65] },
    /* a lugged rubber sole on what does not give (EST): dry rock, wet rock, rock glazed with ice; ice, ice at the thaw;
       a made surface dry and wet; loose stones */
    rubber: { rock: 0.75, wetRock: 0.45, glaze: 0.08, ice: 0.1, wetIce: 0.05, hard: 0.8, wetHard: 0.6, scree: 0.5 },
    /* grass, litter and reeds over the soil, dry and wet (EST) */
    cover: { grass: [0.6, 0.3], forest: [0.5, 0.35], reeds: [0.45, 0.3] },
    snowRock: 0.2,    // thin snow over rock or frozen ground: it slides on what is under it (EST)
    thin: 0.1,        // m: snow shallower than this over rock or frozen ground is thin snow on it (EST)
    snowWet: 0.85,    // the snow's shear at the thaw, wet through, as a share of its own (EST)
    /* his hands on the ground: the share of his weight up the slope the holds bear (EST), and his own share of that by
       his craft, at none and the rest at all of it */
    hands: { rock: 0.4, snow: 0.08, axeSnow: 0.3, ice: 0, axeIce: 0.35, grass: 0.2, soil: 0.1, scree: 0.1, hard: 0.15, mud: 0.05 },
    handsBy: [0.6, 0.6],
    edge: 0.08,       // m: the edge a crag's broken rock gives a boot to stand on (EST)
    need: 0.12,       // what his gait needs of the grip a metre a second of his speed (0.18 at 1.5 m/s: Redfern et al. 2001)
    down: 1.4,        // ...going down (Redfern and DiPasquale 1997)
    /* a step's grip about its mean, sigma (EST), widened for a novice (sd: a practised man's share, and the rest at none)
       and as he tires */
    sigma: { rock: 0.08, scree: 0.12, grass: 0.1, soil: 0.08, mud: 0.1, snow: 0.06, ice: 0.04, hard: 0.04 },
    sd: [0.6, 0.8], tired: 0.6,
    trust: 1,         // a novice reads the grip this many of his own sigmas too kind, a practised man none (EST)
    keep: 3,          // his margin, in sigmas
    vMin: 0.12,       // m/s: his slowest step
    /* SCRAMBLING (EST): the share of his power into the lift (a walker's is 0.28: Pandolf); the moves' own cost, W per kg
       per (m/s)^2 along the ground; down-climbing's (facing in, feeling for the holds below); the fastest his hands and
       feet move along the ground (m/s) */
    scramble: { eff: 0.2, moves: 3, downMoves: 2.5, top: 0.5 },
    from: 0.36,       // tan of the fall line (20 degrees) under which nobody reads his footing (EST: a boot holds there)
    back: 1.5,        // his hands come up when his feet alone hold at this many slowest steps (EST)
    still: 1.5,       // s his hands stay up before they go down again, and down before they come up (EST)
    craft: { legion: 0.75, federation: 0.5, coalition: 0.45, meridian: 0.4, baseline: 0.35, militia: 0.3 },   // EST
    craftSpread: 0.35, craftNone: 0.3,
    dare: 2,          // in sigmas, by his own reading: the thinnest margin he takes a step on; below it he will not go on (EST)
    ahead: 0.4,       // m: where his next step goes, read with the ground under him (EST: a short step on steep ground)
    /* A SLIP: his feet go out from under him down the fall line at v m/s (EST), and a man slower than his stride is counted
       puts a foot down each pace m he goes (as the trail law's wading step) */
    slip: { v: 1, pace: 0.3 },
    /* A BODY ON THE GROUND: what holds a man sliding on it (EST): combat dress on snow, and on thin snow over rock or frozen
       ground; on ice and ice at the thaw; on rock, wet rock and glazed rock; on wet grass. Elsewhere the flight's own
       (blast-throw.ts FLY.slide). In snow he also presses a plate b wide and l long (lying: EST) and ploughs its rut's
       face, rho kg/m3 of snow at a drag coefficient of 1 (EST). */
    body: { snow: 0.3, thin: 0.2, ice: 0.1, wetIce: 0.05, rock: 0.6, wetRock: 0.45, glaze: 0.1, wetGrass: 0.35 },
    plate: [0.45, 1.3], rhoSnow: 300, plough: 1,
    /* SELF-ARREST (EST): he starts after react s, the first at a practised man and the rest at none; the force he brakes
       with (N) at no craft and at all of it, with the axe's pick in snow, his hands and boots dug in, the pick in ice;
       none past tear m/s (the first figure at no craft, the second added at all of it): the pick is torn out, the hands
       cannot hold */
    arrest: { react: [0.4, 0.8], axe: [250, 600], hand: [100, 250], axeIce: [200, 450], tear: [6, 2], tearHand: [3, 2], rockHand: [2, 2] },
    stats: { reads: 0, walk: 0, hands: 0, beyond: 0, slings: 0, steps: 0, slips: 0, slides: 0, arrests: 0, arrested: 0, tracked: 0 }
  };
  { const L = S.trailSwitches || (S.trailSwitches = []); if (!L.includes('steepModel')) L.push('steepModel'); }
  const on = ()          => SM.on === true;
  const hash = (s        )         => { let n = 2166136261; for (let i = 0; i < s.length; i++) { n ^= s.charCodeAt(i); n = Math.imul(n, 16777619); } return n >>> 0; };
  const rngOf = (seed        ) => { let s = (seed >>> 0) || 1; return ()         => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };

  /* ---- his mountain craft -------------------------------------------------------------------------------------------- */
  /* drawn by his army's people when he is made (factions.ts calls S.craftsOfArmy), as his skiing is */
  const baseCrafts = S.craftsOfArmy;
  S.craftsOfArmy = function (F     , p     )       {
    if (baseCrafts) baseCrafts(F, p);
    if (!p || !p.skills || !F) return;
    const m = SM.craft[F.key];
    if (m == null) return;
    const r = rngOf(hash('mountain:' + F.key + ':' + p.id));
    p.skills.mountaincraft = clamp(m + (r() - 0.5) * SM.craftSpread + ((p.training || 0.5) - 0.5) * 0.2, 0.05, 0.95);
  };
  function craftOf(sim     , u     )         {
    /* (a section's way is priced for a stand-in with no man behind it: it has the craft nobody has) */
    const p = u.person || (u.id != null && u.team != null && u.alive != null && sim.ensurePerson ? sim.ensurePerson(u) : null), v = p && p.skills ? p.skills.mountaincraft : undefined;
    return v > 0 ? v : SM.craftNone;
  }
  S.mountainCraftOf = craftOf;

  /* ---- the ground under his sole ------------------------------------------------------------------------------------- */
  const RAD = Math.PI / 180;
  /* the fall line at (x, y): the ground's gradient, a metre either side */
  const FALL = { gx: 0, gy: 0, f: 0 };
  function fallAt(sim     , x        , y        )              {
    const gx = (sim.heightAt(x + 1, y) - sim.heightAt(x - 1, y)) / 2, gy = (sim.heightAt(x, y + 1) - sim.heightAt(x, y - 1)) / 2;
    FALL.gx = gx; FALL.gy = gy; FALL.f = Math.sqrt(gx * gx + gy * gy);
    return FALL;
  }
  /* a soft ground's shear at a sole's pressure p (kPa): Coulomb's, c / p + tan(phi) */
  const coulomb = (s     , p        )         => s.c / Math.max(1, p) + s.tp;
  /* the soils a bare ground is, by its wetness (chassis-ground.ts's pairs) */
  function soilMu(kind        , wet        , p        )         {
    const SO = S.chassisSoils;
    if (!SO) return 0.55;
    const ab = (a     , b     , t        )         => coulomb(a, p) + (coulomb(b, p) - coulomb(a, p)) * clamp(t, 0, 1);
    switch (kind) {
      case 'mud': case 'marsh': return wet <= 0.5 ? ab(SO.clay, SO.mud, wet / 0.5) : ab(SO.mud, SO.deep, (wet - 0.5) / 0.5);
      case 'plough': return ab(SO.loose, SO.clay, wet);
      case 'sand': return ab(SO.drySand, SO.wetSand, wet);
      default: return wet <= 0.5 ? ab(SO.firm, SO.damp, wet / 0.5) : ab(SO.damp, SO.clay, (wet - 0.5) / 0.5);
    }
  }
  /* What his sole stands on at (x, y), for a man of Wk kN on a sole b by l: the ground's class (for its sigma and his hands),
     the grip a boot, a crampon and a snowshoe have on it, and the print's depth (m) a boot and a snowshoe press there.
     A record kept and written over. */
  const GR      = { cls: '', rock: false, snow: 0, wet: false, ice: false, boot: 0, cramp: 0, shoe: 0, zBoot: 0, zShoe: 0 };
  function groundUnder(sim     , x        , y        , Wk        )            {
    const f = sim.footingAt(x, y, Wk), R = SM.rubber, SO = S.chassisSoils, GM = S.chassisGround;
    const rock = !!f.rock, wet = f.wet >= 0.6, Bt = SM.sole.boot, Sh = SM.sole.shoe;
    const pBoot = Wk / (Bt[0] * Bt[1]), pShoe = Wk / (Sh[0] * Sh[1]);
    GR.rock = rock; GR.snow = f.snow || 0; GR.wet = wet; GR.ice = !!f.ice; GR.zBoot = 0; GR.zShoe = 0;
    if (f.snow > 0.02) {
      const D = f.snow, thinOver = D < SM.thin && (rock || f.frozen);
      GR.cls = 'snow';
      if (GM && GM.footSink) {
        GR.zBoot = GM.footSink(sim, x, y, Wk, Bt[0], Bt[1], D).z;
        GR.zShoe = GM.footSink(sim, x, y, Wk, Sh[0], Sh[1], D).z;
      }
      if (thinOver) {
        /* thin snow over rock or frozen ground: the snow slides on what is under it, and the crampon's points reach it */
        GR.boot = SM.snowRock; GR.shoe = SM.snowRock; GR.cramp = rock ? 0.5 : 0.75;
        GR.cls = rock ? 'rock' : 'snow';
        /* the ledge is under the dusting still */
        if (rock) GR.zBoot = Math.max(GR.zBoot, SM.edge);
        return GR;
      }
      const s = SO ? SO.snow : { c: 1.03, tp: Math.tan(19.7 * RAD) }, k = f.tempC >= -0.5 ? SM.snowWet : 1;
      GR.boot = coulomb(s, pBoot) * k; GR.shoe = coulomb(s, pShoe) * k + 0.1;
      /* a crampon's points go through the print's floor into the snow under it: the snow's shear and the points' own
         bite (EST: 0.25 more) */
      GR.cramp = GR.boot + 0.25;
      return GR;
    }
    if (rock) {
      const glaze = f.frozen && (f.wet >= 0.3 || f.ice);
      GR.cls = 'rock'; GR.boot = glaze ? R.glaze : wet ? R.wetRock : R.rock; GR.shoe = glaze ? 0.05 : 0.25;
      /* a ledge for the boot and the crampon (a snowshoe's frame finds none) */
      GR.zBoot = SM.edge;
      GR.cramp = glaze ? 0.8 : 0.35;
      return GR;
    }
    switch (f.ground) {
      case 'ice': GR.cls = 'ice'; GR.ice = true; GR.boot = f.tempC >= -0.5 ? R.wetIce : R.ice; GR.shoe = 0.25; GR.cramp = 0.9; return GR;
      case 'hard': case 'setts': case 'boards': GR.cls = 'hard'; GR.boot = wet ? R.wetHard : R.hard; GR.shoe = 0.3; GR.cramp = 0.4; return GR;
      case 'gravel': case 'ballast': case 'pebbles': case 'rubble': GR.cls = 'scree'; GR.boot = R.scree; GR.shoe = 0.35; GR.cramp = 0.5; return GR;
    }
    /* soft ground: the soil's own shear, frozen as frozen ground (chassis-ground.ts: 0.6), and what grows on it */
    const frozen = !!f.frozen && f.ground !== 'mud' && f.ground !== 'marsh';
    let mu = frozen ? 0.6 : soilMu(f.ground, f.wet, pBoot);
    const C = SM.cover[f.ground === 'meadow' ? 'grass' : f.ground];
    if (C && !frozen) mu = Math.min(mu, C[0] + (C[1] - C[0]) * clamp((f.wet - 0.3) / 0.5, 0, 1));
    GR.cls = f.ground === 'mud' || f.ground === 'marsh' ? 'mud' : C ? 'grass' : 'soil';
    GR.boot = mu; GR.shoe = Math.min(0.5, mu); GR.cramp = frozen ? 0.8 : C ? 0.75 : Math.max(mu, 0.6);
    GR.zBoot = f.sink || 0; GR.zShoe = (f.sink || 0) * 0.5;
    return GR;
  }

  /* ---- his footing --------------------------------------------------------------------------------------------------- */
  /* What is on his feet: 'boot', 'crampon' or 'shoe'; null on skis (oversnow.ts has his edges and his skins) */
  function soleOf(u     )                {
    const g = S.snowGait ? S.snowGait(u) : null;
    if (g === 'ski') return null;
    if (g === 'shoe') return 'shoe';
    const k = u.climbKit;
    return k && k.worn ? 'crampon' : 'boot';
  }
  /* His footing at (x, y), going (hx, hy) (a unit vector; nought standing) at v m/s, his hands down or not. Written into
     FH, kept and written over: mu, his feet's grip; muH, his hands'; tan, the fall line; tanS, the slope his sole stands on;
     need; sigma; m = mu + muH - need, his margin; vKeep, the speed that keeps the margin he means to (by his own reading of
     the grip); s, his mountain craft. */
  const FH      = { sole: '', cls: '', tan: 0, tanS: 0, mu: 0, muH: 0, need: 0, sigma: 0, m: 0, vKeep: 0, s: 0, grade: 0, snow: 0, z: 0 };
  function hold(sim     , u     , x        , y        , hx        , hy        , v        , hands         )            {
    SM.stats.reads++;
    const sole = soleOf(u) || 'boot', c = u._lcap, Wk = (c && c.mass > 0 ? c.mass : 104) * 9.81 / 1000;
    return keep(u, fallAt(sim, x, y), groundUnder(sim, x, y, Wk), craftOf(sim, u), sole, hx, hy, v, hands);
  }
  /* the same, on the fall line F and the ground G already read (his route reads a cell's ground once and asks it of
     every way across it) */
  function keep(u     , F             , G           , s        , sole        , hx        , hy        , v        , hands         , axeIn          )            {
    const pl = sole === 'shoe' ? SM.sole.shoe : SM.sole.boot, z = sole === 'shoe' ? G.zShoe : G.zBoot;
    /* the sole's length along the fall line: |l cos(phi)| + |b sin(phi)|, phi between his way and the fall line; standing,
       he stands across the slope */
    let L = pl[0];
    if (F.f > 1e-3 && (hx || hy)) { const c1 = Math.abs((hx * F.gx + hy * F.gy) / F.f); L = pl[1] * c1 + pl[0] * Math.sqrt(Math.max(0, 1 - c1 * c1)); }
    const tanS = Math.max(0, F.f - z / Math.max(0.05, L));
    const mu = sole === 'shoe' ? G.shoe : sole === 'crampon' ? G.cramp : G.boot;
    /* the axe in his hand (asked, for a way he would take it out for: else as he has it now) */
    const k = u.climbKit, axe = axeIn !== undefined ? axeIn : !!(k && k.axeOut);
    const HN = SM.hands;
    let muH = 0;
    if (hands) {
      const h = G.cls === 'snow' ? (axe ? HN.axeSnow : HN.snow) : G.cls === 'ice' ? (axe ? HN.axeIce : HN.ice) : HN[G.cls] != null ? HN[G.cls] : HN.soil;
      /* h of his weight up the slope, against his weight's push into it, W cos(theta) */
      muH = h * (SM.handsBy[0] + SM.handsBy[1] * s) * Math.sqrt(1 + F.f * F.f);
    }
    /* his way's grade, its rise a metre along it (below nought going down): for going down, and for his speed along the
       ground */
    const grade = hx || hy ? hx * F.gx + hy * F.gy : 0, dn = grade < 0 ? SM.down : 1, k3 = Math.sqrt(1 + grade * grade);
    const need = tanS + SM.need * v * k3 * dn;
    const sig = (SM.sigma[G.cls] || 0.08) * (SM.sd[0] + SM.sd[1] * (1 - s)) * (1 + SM.tired * clamp(u.fatigue || 0, 0, 1));
    const muRead = mu + SM.trust * (1 - s) * sig;
    FH.sole = sole; FH.cls = G.cls; FH.tan = F.f; FH.tanS = tanS; FH.mu = mu; FH.muH = muH; FH.need = need; FH.sigma = sig;
    FH.m = mu + muH - need; FH.s = s; FH.grade = grade; FH.snow = G.snow; FH.z = z;
    FH.vKeep = (muRead + muH - tanS - SM.keep * sig) / (SM.need * k3 * dn);
    return FH;
  }
  P.footHold = function (           u     , hx        , hy        , v        , hands         ) { return hold(this, u, u.x, u.y, hx || 0, hy || 0, v || 0, !!hands); };
  S.footHands = (u     )          => on() && !!u && !!u._foot && u._foot.mode === 'hands';

  /* ---- his pace scrambling --------------------------------------------------------------------------------------------- */
  /* At the power his walk costs him on firm level ground (Pandolf), on hands and feet: tau [(W+L) g v max(0, grade) / e +
     c (W+L) (1 + grade^2) v^2] over standing, tau his technique 1 + (1 - craft)^2 as the skier's, c the moves' cost (down
     facing in, dearer). The root in v (m/s over the ground), no faster than his hands and feet move (top, by his craft). */
  function scramblePace(sim     , u     , grade        , s        )         {
    const EM = S.effortModel, W = EM ? EM.std : 80, L = sim.locoLoad ? Math.max(0, sim.locoLoad(u) || 0) : 24, M = W + L, V0 = 1.7;
    const stand = 1.5 * W + 2 * M * (L / W) * (L / W), Pw = M * 1.5 * V0 * V0, tech = 1 + (1 - s) * (1 - s), C = SM.scramble;
    const a = (grade < 0 ? C.downMoves : C.moves) * (1 + grade * grade), b = grade > 0 ? 9.81 * grade / C.eff : 0, c = Pw / (tech * M);
    const v = (-b + Math.sqrt(b * b + 4 * a * c)) / (2 * a);
    void stand;
    return Math.min(v, C.top * (0.5 + 0.5 * s) / Math.sqrt(1 + grade * grade));
  }

  /* ---- reading it, as he goes ------------------------------------------------------------------------------------------ */
  /* who reads his footing: a man on his own two feet, on them (not lying, not carried, not flying) */
  function afoot(u     )          {
    return !!u && u.alive && !u.vehicle && !u.zombie && !u.isRow && !u.mech && !u.thrown && !u.inBed && !u.incapacitated &&
      !(u.mounted != null && u.mounted !== false) && !u.drillTarget && u._pr !== 'prone' && !u.possessed;
  }
  /* His footing now, where he is going and at what speed, with his hands as they are: his mode kept with its hysteresis
     (his hands go down where his feet alone would not keep his margin at his slowest step, and come up where they keep it
     at SM.back of it for SM.still seconds). Returns u._foot, or null off steep ground. */
  function readFoot(sim     , u     )      {
    const F0 = u._foot;
    if (!on() || !afoot(u) || !sim.heightAt || !sim.footingAt) { if (F0) end(sim, u); return null; }
    if (!steepMap(sim)) { if (F0) end(sim, u); return null; }
    const Fl = fallAt(sim, u.x, u.y), fl = Fl.f;
    if (fl < SM.from) { if (F0) end(sim, u); return null; }
    const sole = soleOf(u);
    if (!sole) { if (F0) end(sim, u); return null; }
    const p = u.path && u.path[0];
    let hx = 0, hy = 0;
    if (p) { const dx = p.x - u.x, dy = p.y - u.y, d = Math.sqrt(dx * dx + dy * dy); if (d > 0.05) { hx = dx / d; hy = dy / d; } }
    const F = u._foot || (u._foot = { mode: 'walk', t: -1, since: sim.time, v: 0, m: 0, vKeep: 0, vHands: 0, tan: 0, cls: '', sole: '', grade: 0, s: 0, n: 0, wade: 0, x: NaN, y: NaN, hx: 0, hy: 0 });
    /* read again when he has gone a fifth of a metre, turned, or a tenth of a second has passed (his legs ask each frame;
       the ground under him has not changed in a hand's breadth) */
    if (F.t >= 0 && sim.time >= F.t && sim.time - F.t < 0.1 && Math.abs(u.x - F.x) + Math.abs(u.y - F.y) < 0.2 && Math.abs(hx - F.hx) + Math.abs(hy - F.hy) < 0.1 && sole === F.sole) return F;
    F.x = u.x; F.y = u.y; F.hx = hx; F.hy = hy;
    const going = hx !== 0 || hy !== 0;
    /* on his feet alone at his slowest step (standing, at nought) */
    /* the ground read once, asked with his hands up and down */
    SM.stats.reads++;
    const c0 = u._lcap, Wk = (c0 && c0.mass > 0 ? c0.mass : 104) * 9.81 / 1000, G = groundUnder(sim, u.x, u.y, Wk), sc = craftOf(sim, u);
    const R = keep(u, Fl, G, sc, sole, hx, hy, going ? SM.vMin : 0, false);
    let vFeet = R.vKeep;
    const tan = R.tan, cls = R.cls, grade = R.grade, s = R.s;
    F.tan = tan; F.cls = cls; F.sole = R.sole; F.grade = grade; F.s = s; F.m = R.m;
    const RH = keep(u, Fl, G, sc, sole, hx, hy, going ? SM.vMin : 0, true);
    let vH = RH.vKeep, dare = dareOf(RH);
    /* going, and where his next step goes too (SM.ahead on): he sees the slab before he is on it */
    if (going && SM.ahead > 0) {
      const ax = u.x + hx * SM.ahead, ay = u.y + hy * SM.ahead, Fa = fallAt(sim, ax, ay);
      if (Fa.f >= SM.from) {
        const Ga = groundUnder(sim, ax, ay, Wk), A = keep(u, Fa, Ga, sc, sole, hx, hy, SM.vMin, false);
        if (A.vKeep < vFeet) vFeet = A.vKeep;
        const AH = keep(u, Fa, Ga, sc, sole, hx, hy, SM.vMin, true), da = dareOf(AH);
        if (AH.vKeep < vH) vH = AH.vKeep;
        if (da < dare) dare = da;
      }
    }
    F.vHands = Math.min(vH, scramblePace(sim, u, grade, s));
    /* going, his feet must keep his margin at his slowest step; standing, at none (vKeep at least nought) */
    const t = sim.time, first = F.t < 0;
    const down = going ? vFeet < SM.vMin : vFeet < 0, up = going ? vFeet >= SM.back * SM.vMin : vFeet >= 0.5 * SM.vMin;
    let mode = F.mode;
    /* (at once where his feet would not hold him even standing) */
    if (mode !== 'hands' && down) { if (first || vFeet < 0 || t - F.since >= SM.still) mode = 'hands'; }
    else if (mode === 'hands' && up) { if (t - F.since >= SM.still) mode = 'walk'; }
    if (mode !== F.mode) { F.mode = mode; F.since = t; if (mode === 'hands') handsDown(sim, u); if (u._lcap) u._lcap.kAt = -1; }
    else if (first) F.since = t;
    F.vKeep = vFeet;
    F.v = mode === 'hands' ? Math.max(SM.vMin, F.vHands) : Math.max(SM.vMin, vFeet);
    /* with his hands down, his own reading of his slowest step's margin (in sigmas): under SM.dare he will not go on */
    F.dare = dare;
    F.held = mode === 'hands' && going && F.dare < SM.dare;
    if (F.held) { F.v = 0; SM.stats.beyond++; }
    SM.stats[mode]++;
    F.t = t;
    return F;
  }
  /* his own reading of his slowest step's margin, his hands down, in sigmas (a novice's kinder: SM.trust) */
  function dareOf(H           )         {
    const k3 = Math.sqrt(1 + H.grade * H.grade), dn = H.grade < 0 ? SM.down : 1;
    return (H.mu + SM.trust * (1 - H.s) * H.sigma + H.muH - H.tanS - SM.need * SM.vMin * k3 * dn) / Math.max(1e-3, H.sigma);
  }
  function end(sim     , u     )       {
    const F = u._foot;
    u._foot = null;
    if (F && F.mode === 'hands' && u._lcap) u._lcap.kAt = -1;
  }
  /* his hands go down: his rifle onto his back first (hands.ts), if it is in his hands */
  function handsDown(sim     , u     )       {
    const H = u._handsHeld;
    if (!H || H.long !== 'hand' || u.activeSlot === 'secondary' || u.noFirearm || !sim.handsStart || u.hands) return;
    if (sim.handsStart(u, 'sling') > 0) SM.stats.slings++;
  }

  /* ---- the hooks ------------------------------------------------------------------------------------------------------- */
  /* His pace: no faster than his footing lets him (on his feet his margin; scrambling, that and his power), and standing
     still while his hands are busy getting his rifle onto his back */
  const baseMF = P.movementFactor;
  P.movementFactor = function (           u     ) {
    const f = baseMF.call(this, u);
    if (!on() || !u || u.vehicle || u.zombie || !(f > 0)) return f;
    const F = readFoot(this, u);
    if (!F) return f;
    if (F.mode === 'hands' && u.hands && u.hands.act === 'sling') return 0;
    return Math.min(f, F.v / 1.7);
  };
  /* scrambling, his rifle stays on his back: he cannot take it up to shoot until his feet hold him (hands.ts handsGate); nor
     while his ice axe is in his hand, until it is away */
  const baseGate = P.handsGate;
  if (baseGate) P.handsGate = function (           u     ) {
    if (S.footHands(u) || (on() && !!u && !!u.climbKit && u.climbKit.axeOut)) return true;
    return baseGate.call(this, u);
  };

  /* ---- a step, and a slip ---------------------------------------------------------------------------------------------- */
  /* Each step's grip is its ground's mean and a draw about it of his own spread (where exactly his foot lands, the stone that
     rolls, the verglas under the snow): normal, keyed to the battle's seed, the man and his step, so the same step is the
     same ground whatever else happens. */
  function gauss(seed        )         {
    const r = rngOf(seed), a = Math.max(1e-12, r()), b = r();
    return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * b);
  }
  function stepOn(sim     , u     )       {
    const F = u._foot;
    if (!F || !on()) return;
    F.n = (F.n | 0) + 1; SM.stats.steps++;
    const vx = u._vx || 0, vy = u._vy || 0, v = Math.sqrt(vx * vx + vy * vy);
    let hx = 0, hy = 0;
    if (v > 0.05) { hx = vx / v; hy = vy / v; }
    const R = hold(sim, u, u.x, u.y, hx, hy, v, F.mode === 'hands');
    const e = R.sigma * gauss((((sim.diceSeed >>> 0) ^ hash('step:' + u.id)) + Math.imul(F.n, 2654435761)) >>> 0);
    if (R.m + e < 0) slip(sim, u, v);
  }
  /* his feet go: he goes down onto the slope, his own way on him and his feet's down the fall line, a body on the ground
     as any other (blast-throw.ts): the slope and the ground's grip on him take it from there */
  function slip(sim     , u     , v        )       {
    if (!sim.launchBody) return;
    const fl = fallAt(sim, u.x, u.y), f = Math.max(1e-6, fl.f), dx = -fl.gx / f, dy = -fl.gy / f;
    SM.stats.slips++;
    u._foot.slips = (u._foot.slips | 0) + 1;
    sim.launchBody(u, (u._vx || 0) + dx * SM.slip.v, (u._vy || 0) + dy * SM.slip.v, 0, { why: 'slip', lying: true, spin: 0, lift: 0.02 });
    u.intent = v > 0.3 ? 'Slipped' : 'Lost his footing';
  }
  /* HIS TRACK: up (or down) his way steeper than his footing holds at track.v, he kicks his steps in a track across the
     slope about it, back the other way at its corners (he steps round): the skier's skin track (oversnow.ts S.slopeTrack),
     at the grade his own footing holds, the steepest of ten ways off the fall line (10 degrees apart) that keeps his margin
     at that pace, his hands as they are. Read again each metre he goes or each half second. */
  SM.track = { v: 0.18, ahead: 10 };
  function walkerK(sim     , u     )      {
    const F0 = u._foot;
    if (!F0) return null;
    const K = F0.K || (F0.K = { hold: 9, down: 9, f: 0, x: NaN, y: NaN, t: -9 });
    if (Math.abs(K.x - u.x) + Math.abs(K.y - u.y) < 1 && sim.time - K.t < 0.5 && sim.time >= K.t) return K;
    K.x = u.x; K.y = u.y; K.t = sim.time;
    const F = fallAt(sim, u.x, u.y), f = F.f;
    if (f < SM.from) { K.hold = 9; K.down = 9; K.f = f; return K; }
    const c0 = u._lcap, Wk = (c0 && c0.mass > 0 ? c0.mass : 104) * 9.81 / 1000;
    const G = groundUnder(sim, u.x, u.y, Wk), s = craftOf(sim, u), sole = soleOf(u) || 'boot', hands = F0.mode === 'hands', v = SM.track.v;
    const ux = -F.gx / f, uy = -F.gy / f;
    let hold = -1, down = -1;
    for (let i = 0; i <= 9 && (hold < 0 || down < 0); i++) {
      const a = i * Math.PI / 18, c = Math.cos(a), sn = Math.sin(a), hx = ux * c - uy * sn, hy = uy * c + ux * sn;
      /* (h the way down the fall line turned by a: up it is the other way) */
      if (hold < 0 && keep(u, F, G, s, sole, -hx, -hy, v, hands).vKeep >= v) hold = f * c;
      if (down < 0 && keep(u, F, G, s, sole, hx, hy, v, hands).vKeep >= v) down = f * c;
    }
    K.hold = hold < 0 ? 0 : hold; K.down = down < 0 ? 0 : down; K.f = f;
    return K;
  }
  /* a step: after his legs have moved him, each time his stride comes round, or each short pace when he goes slower than
     a stride is counted (locomotion.ts LOCO.stride.still) */
  const baseMove = P.moveMan;
  if (baseMove) P.moveMan = function (           u     , dt        ) {
    if (!on() || !u || !u._foot || u.vehicle || u.zombie) return baseMove.call(this, u, dt);
    const ph0 = u._stride, x0 = u.x, y0 = u.y;
    /* (where his footing holds the fall line itself, up and down, he goes straight: no track to lay) */
    const K = S.slopeTrack && afoot(u) && u.path && u.path.length ? walkerK(this, u) : null;
    const e = K && !(K.hold >= K.f && K.down >= K.f) ? S.slopeTrack(this, u, K, false) : null;
    if (K && !e && u._zig) u._zig = null;
    let r     ;
    if (e && u._zig) {
      /* his legs steer along his track: his way's next point stands aside for one along it while his step is taken */
      const path = u.path, p = path[0], A = u._zig.at;
      A.x = u.x + e[0] * SM.track.ahead; A.y = u.y + e[1] * SM.track.ahead;
      path[0] = A;
      try { r = baseMove.call(this, u, dt); } finally { if (u.path === path && path[0] === A) path[0] = p; }
      SM.stats.tracked++;
    } else r = baseMove.call(this, u, dt);
    if (!u._foot || !afoot(u)) return r;
    if (u._strideHz > 0) { if (u._stride < ph0) stepOn(this, u); }
    else {
      const d = Math.sqrt((u.x - x0) * (u.x - x0) + (u.y - y0) * (u.y - y0));
      if (d > 0) { const w = (u._footStep || 0) + d; if (w >= SM.slip.pace) { u._footStep = 0; stepOn(this, u); } else u._footStep = w; }
    }
    return r;
  };

  /* ---- a body on the ground -------------------------------------------------------------------------------------------- */
  /* What holds a body sliding where it lies (blast-throw.ts asks, each frame it is on the ground): {mu, drag (N per (m/s)^2),
     rash (it wears what he slides on)}, or null where the flight's own does. In snow: his dress on it and the snow law's
     own price of the rut his body presses (chassis-ground.ts footSink: Bekker's plate, rr the compaction over the load),
     and the face of that rut ploughed, 1/2 rho b z v^2. Kept for the half-metre square he is in. */
  S.bodyGrip = function (sim     , u     , t     )      {
    if (!on() || !sim.footingAt) return null;
    const k = Math.floor(u.x * 2) * 100003 + Math.floor(u.y * 2);
    if (t._gk === k && t._gR) return t._gR.none ? null : t._gR;
    const R = t._gR || (t._gR = { mu: 0, drag: 0, rash: false, none: false, cls: '' });
    t._gk = k; R.drag = 0; R.rash = false; R.none = false;
    const f = sim.footingAt(u.x, u.y), B = SM.body;
    if (f.snow > 0.02) {
      if (f.snow < SM.thin && (f.rock || f.frozen)) { R.mu = B.thin; R.cls = 'thin'; return R; }
      const M = sim.locoMass ? sim.locoMass(u) : 80, GM = S.chassisGround;
      let z = 0, rr = 0;
      if (GM && GM.footSink) { const G = GM.footSink(sim, u.x, u.y, M * 9.81 / 1000, SM.plate[0], SM.plate[1], f.snow); z = G.z; rr = G.rr; }
      R.mu = B.snow + rr; R.drag = 0.5 * SM.rhoSnow * SM.plough * SM.plate[0] * z; R.cls = 'snow';
      return R;
    }
    if (f.rock) {
      const glaze = f.frozen && (f.wet >= 0.3 || f.ice);
      R.mu = glaze ? B.glaze : f.wet >= 0.6 ? B.wetRock : B.rock; R.rash = !glaze; R.cls = 'rock';
      return R;
    }
    if (f.ground === 'ice') { R.mu = f.tempC >= -0.5 ? B.wetIce : B.ice; R.cls = 'ice'; return R; }
    if ((f.ground === 'grass' || f.ground === 'meadow') && f.wet >= 0.6 && !f.frozen) { R.mu = B.wetGrass; R.cls = 'grass'; return R; }
    R.none = true; R.cls = '';
    return null;
  };

  /* ---- self-arrest ----------------------------------------------------------------------------------------------------- */
  /* A man awake and sliding brakes once he has reacted: the axe's pick if it is in his hand, else his hands and boots dug
     in, by what he slides on and his craft, and nothing once he is going faster than it can hold (blast-throw.ts t.brake,
     against his way over the ground). Counted when it is his braking that stops him where the slope would have him go on. */
  function arrestOf(sim     , u     , t     )         {
    if (!t.landed || t.held || !u.alive || u.incapacitated || (u.stunUntil || 0) > sim.time) return 0;
    const s = craftOf(sim, u), A = SM.arrest;
    if (sim.time - (t.landedAt != null ? t.landedAt : t.at) < A.react[0] + A.react[1] * (1 - s)) return 0;
    const R = S.bodyGrip(sim, u, t), cls = R ? R.cls : '';
    const k = u.climbKit, axe = !!(k && k.axe && k.axeOut);
    const vs = Math.sqrt(t.vx * t.vx + t.vy * t.vy + t.vz * t.vz), lerp = (a          ) => a[0] + (a[1] - a[0]) * s;
    let F = 0, tear = 0;
    if (cls === 'snow') { F = axe ? lerp(A.axe) : lerp(A.hand); tear = axe ? A.tear[0] + A.tear[1] * s : A.tearHand[0] + A.tearHand[1] * s; }
    else if (cls === 'thin' || cls === 'ice') { F = axe ? lerp(A.axeIce) : 0; tear = A.tear[0] + A.tear[1] * s; }
    else if (cls === 'rock') { F = lerp(A.hand); tear = A.rockHand[0] + A.rockHand[1] * s; }
    else { F = lerp(A.hand) * 0.6; tear = A.tearHand[0] + A.tearHand[1] * s; }
    return vs > tear ? 0 : F;
  }
  const baseThrown = P.stepThrownBodies;
  if (baseThrown) P.stepThrownBodies = function (           dt        ) {
    const L = on() && this.thrown && this.thrown.length ? this.thrown.slice() : null, T = L ? L.map((u     ) => u.thrown) : null;
    if (L && T) for (let i = 0; i < L.length; i++) {
      const u = L[i], t = T[i];
      if (!t) continue;
      const b = arrestOf(this, u, t);
      if (b > 0 && !t.braked) { t.braked = true; SM.stats.arrests++; }
      t.brake = b;
      if (t.why === 'slip' && t.landed && !t.slideCounted && t.from && Math.hypot(t.from.x - u.x, t.from.y - u.y) > 1) { t.slideCounted = true; SM.stats.slides++; }
    }
    const r = baseThrown.call(this, dt);
    if (L && T) for (let i = 0; i < L.length; i++) {
      const u = L[i], t = T[i];
      if (!t || u.thrown === t || !(t.brake > 0)) continue;
      /* stopped this frame while braking, where the ground alone would not have held him: his arrest */
      const R = S.bodyGrip(this, u, t), mu = R ? R.mu : (S.flightModel ? S.flightModel.slide : 9) / 9.81;
      const W = this.map ? this.map.w : 0, Hm = this.map ? this.map.h : 0, edge = W > 4 && (u.x < 2.5 || u.y < 2.5 || u.x > W - 2.5 || u.y > Hm - 2.5);
      if (!edge && fallAt(this, u.x, u.y).f > mu) SM.stats.arrested++;
    }
    return r;
  };

  /* ---- his way: his route priced by his footing ------------------------------------------------------------------------ */
  /* A cell on steep ground costs his route (in metres of flat walking, as every cost there) the time his footing takes
     over his walk on the flat: the best of going up it, across it and down it (he picks his way), on his feet where they
     keep his margin, else at his scramble with his hands down where he would go on at all (SM.dare), else route.beyond:
     ground he would not cross, closed in all but name (a route that starts on it still finds its way off). Tobler's climb
     (battlefield.ts slopeTime) priced the rise and nothing else: a crag's face crossed along its contour was free, and so
     was the slope a snowshoe slides on. Kept per 2 m square, by his sole, his axe in hand and his craft to a tenth, for
     route.life s (the snow is trodden into steps as the battle goes). A map with no ground steeper than SM.from has none. */
  const RT      = SM.route = { on: true, vFlat: 1.5, beyond: 200, cell: 2, life: 60, groundLife: 300, cells: 0 };
  const RCACHE = new WeakMap          (), STEEPMAP = new WeakMap              ();
  const SOLES      = { boot: 0, crampon: 1, shoe: 2 };
  /* whether the battle's ground stands steeper than SM.from anywhere (its bake of heights, read once) */
  function steepMap(sim     )          {
    const B = sim._groundBake;
    if (!B || !B.h || !(B.s > 0)) return true;
    const c = STEEPMAP.get(B);
    if (c !== undefined) return c;
    const h = B.h, nx = B.nx, ny = B.ny, T = SM.from * 2 * B.s;
    let any = false;
    for (let j = 1; j < ny - 1 && !any; j++) for (let i = 1, k = j * nx + 1; i < nx - 1; i++, k++) {
      const gx = h[k + 1] - h[k - 1], gy = h[k + nx] - h[k - nx];
      if (gx * gx + gy * gy > T * T) { any = true; break; }
    }
    STEEPMAP.set(B, any);
    return any;
  }
  /* his pace (m/s) over a piece of steep ground, going (hx, hy): on his feet where they keep his margin at his slowest step,
     else at his scramble where he would go on at all (SM.dare), else nought */
  function paceOver(sim     , u     , F             , G           , s        , sole        , hx        , hy        , axe         )         {
    const v = keep(u, F, G, s, sole, hx, hy, SM.vMin, false, axe).vKeep;
    if (v >= SM.vMin) return v;
    const H = keep(u, F, G, s, sole, hx, hy, SM.vMin, true, axe);
    return dareOf(H) >= SM.dare ? Math.max(SM.vMin, Math.min(H.vKeep, scramblePace(sim, u, H.grade, s))) : 0;
  }
  function cellExtra(sim     , u     , x        , y        , sole        , axe        , s        , Wk        , C     )         {
    const key = ((Math.floor(x / RT.cell) * 65536 + Math.floor(y / RT.cell)) * 8 + SOLES[sole] * 2 + axe) * 16 + Math.floor(s * 10);
    const c = C.m.get(key);
    if (c !== undefined) return c;
    RT.cells++;
    const F = fallAt(sim, x, y);
    let e = 0;
    if (F.f >= SM.from) {
      const G = groundUnder(sim, x, y, Wk), f = F.f, gx = F.gx / f, gy = F.gy / f;
      let best = 0;
      for (let i = 0; i < 3; i++) {
        /* up the fall line, across it, down it */
        const hx = i === 0 ? -gx : i === 1 ? -gy : gx, hy = i === 0 ? -gy : i === 1 ? gx : gy;
        const v = paceOver(sim, u, F, G, s, sole, hx, hy, axe === 1);
        if (v > best) best = v;
      }
      e = best <= 0 ? RT.beyond : best >= RT.vFlat ? 0 : RT.vFlat / best - 1;
    }
    C.m.set(key, e);
    return e;
  }
  /* ---- his way, the way he goes over it (The way 7.287, S.mountainWayModel) -------------------------------------------- */
  /* One price a cell, the best of up, across and down, let a crag's ledges price a climb up its face at what traversing it
     costs: the route went up ground nobody could climb (ALPHA, held 148 s of 180 at the foot of a 50-degree band). A step
     is priced now by the way it goes, d. His pace going any heading h is v(h), the slower of his walk on its grade (Tobler,
     battlefield.ts S.slopeWalk) and his footing (paceOver: his feet, else his hands, else none). Where he cannot go d
     itself he can still make way along it as a boat beats to windward: legs on two headings either side of d, a metre of
     way being a h1 + b h2 = d (a, b >= 0: the legs' lengths), in a / v(h1) + b / v(h2) seconds; his track across the slope
     (SM.track) is that, his legs mirror images about the fall line. The time a metre of way d takes him is the least of
     that over every two of sixteen headings (one heading, d itself, is going straight on): the speed he makes good, the
     edge of his speed polar's hull. A step adds what that time is over the walk the route already prices for it (Tobler
     straight on, battlefield.ts routeCost), never below nought, times its length; none at all, route.beyond. Kept per 2 m
     square as the cell's price was: [the most it adds any way in, then the eight ways in operations.ts's PATH_DIRS order]. */
  const HEADS = 16, HX = new Float64Array(HEADS), HY = new Float64Array(HEADS);
  for (let k = 0; k < HEADS; k++) { HX[k] = Math.cos(k * 2 * Math.PI / HEADS); HY[k] = Math.sin(k * 2 * Math.PI / HEADS); }
  /* the lattice's eight ways (operations.ts PATH_DIRS: E, W, N, S, NE, SW, SE, NW) as headings of the sixteen */
  const LATK = [0, 8, 4, 12, 2, 10, 14, 6];
  const latIndex = (dx        , dy        )         => (dy === 0 ? (dx > 0 ? 0 : 1) : dx === 0 ? (dy > 0 ? 2 : 3) : dx > 0 ? (dy > 0 ? 4 : 6) : (dy > 0 ? 7 : 5));
  const VH = new Float64Array(HEADS);
  /* the seconds a metre of way along heading kd takes at the paces VH (Infinity where he makes none): straight on, or the best
     two legs that bracket it */
  function wayTime(kd        )         {
    const dx = HX[kd], dy = HY[kd];
    let best = VH[kd] > 0 ? 1 / VH[kd] : Infinity;
    for (let i = 0; i < HEADS; i++) {
      if (!(VH[i] > 0) || i === kd) continue;
      for (let j = i + 1; j < HEADS; j++) {
        if (!(VH[j] > 0) || j === kd) continue;
        const cr = HX[i] * HY[j] - HY[i] * HX[j];
        if (cr > -1e-9 && cr < 1e-9) continue;   // the same line: no way made across it
        /* d = a h_i + b h_j, by Cramer's rule */
        const a = (dx * HY[j] - dy * HX[j]) / cr, b = (HX[i] * dy - HY[i] * dx) / cr;
        if (a < 0 || b < 0) continue;
        const t = a / VH[i] + b / VH[j];
        if (t < best) best = t;
      }
    }
    return best;
  }
  /* (kept by his sole, axe and craft, a map each, and in it by the 2 m square: keys that are small whole numbers, which a Map
     finds far quicker than the large ones the cell's price is kept by) */
  function wayMap(C     , sole        , axe        , s        )                            {
    const pk = (SOLES[sole] * 2 + axe) * 16 + Math.floor(s * 10);
    let M = C.w.get(pk);
    if (!M) { M = new Map(); C.w.set(pk, M); }
    return M;
  }
  /* the ground under a cell, read once for every man of about his weight (a tenth of a kilonewton, ten kilograms with his
     kit): what is under the snow and how the snow bears him do not depend on his skill or what is on his feet, and reading
     it is most of what a cell costs (the footing's own reading, a sinking print for each sole: some 9 us). Each section's
     weakest man is his own price, and on the pass each section's first long plan read the same ground again. Kept
     `groundLife` s, longer than the prices (route.life): the snow's depth and what is under it change by the hour, and a
     print in it is the trail's (trail.ts); at a minute the pass's corridors were all read cold again at 60 s. */
  const GCACHE = new WeakMap          ();
  function groundKept(sim     , x        , y        , Wk        , key        )            {
    let C = GCACHE.get(sim);
    if (!C || C.map !== sim.map || C.snow !== sim.snow || sim.time - C.t0 > RT.groundLife || sim.time < C.t0) { C = { map: sim.map, snow: sim.snow, t0: sim.time, g: new Map() }; GCACHE.set(sim, C); }
    const k = key * 64 + (Math.round(Wk * 10) & 63);
    let g = C.g.get(k);
    if (g === undefined) { g = Object.assign({}, groundUnder(sim, x, y, Wk)); C.g.set(k, g); }
    return g;
  }
  function wayCell(sim     , u     , x        , y        , sole        , axe        , s        , Wk        , C     , M                            )               {
    if (!M) M = wayMap(C, sole, axe, s);
    const key = Math.floor(x / RT.cell) * 32768 + Math.floor(y / RT.cell);
    const c = M.get(key);
    if (c !== undefined) return c;
    RT.cells++;
    const E = new Float64Array(9), F = fallAt(sim, x, y);
    if (F.f >= SM.from) {
      const G = groundKept(sim, x, y, Wk, key), gx = F.gx, gy = F.gy, vF = RT.vFlat, walk = S.slopeWalk;
      for (let k = 0; k < HEADS; k++) {
        const vw = vF * walk(HX[k] * gx + HY[k] * gy), vf = paceOver(sim, u, F, G, s, sole, HX[k], HY[k], axe === 1);
        VH[k] = vf < vw ? vf : vw;
      }
      let most = 0;
      for (let d = 0; d < 8; d++) {
        const kd = LATK[d], t = wayTime(kd);
        const e = t < Infinity ? Math.max(0, vF * t - 1 / walk(HX[kd] * gx + HY[kd] * gy)) : RT.beyond;
        E[d + 1] = e;
        if (e > most) most = e;
      }
      E[0] = most;
    }
    M.set(key, E);
    return E;
  }
  /* a pure price of a cell for this man and this search, or null (a vehicle, skis, flat ground, the model off) */
  function cacheOf(sim     )      {
    let C = RCACHE.get(sim);
    if (!C || C.map !== sim.map || C.snow !== sim.snow || sim.time - C.t0 > RT.life || sim.time < C.t0) { C = { map: sim.map, snow: sim.snow, t0: sim.time, m: new Map(), p: new Map(), w: new Map() }; RCACHE.set(sim, C); }
    return C;
  }
  const wayOn = ()          => { const W = S.mountainWayModel; return !!W && W.on === true && W.edge !== false; };
  /* (his way is priced by what he could have on his feet, the cheaper: his crampons if he carries them, his boots if he has
     snowshoes on; their own reckonings put them on and take them off as his way comes. His axe he takes out where he needs it.)
     (The way 7.287) by the way he goes: the cell's own number is the most a step into it adds (nought: no way in costs more
     than his walk), and `.edge(x, y, dx, dy)` what a step into it going (dx, dy) adds (operations.ts THE CONTRACT) */
  function routeOf(sim     , m     )      {
    if (!on() || !RT.on || !m || m.vehicle || !sim.heightAt || !sim.footingAt || !steepMap(sim)) return null;
    const sole = soleOf(m);
    if (!sole) return null;
    const k = m.climbKit, alt = k && k.crampons && sole !== 'crampon' ? 'crampon' : sole === 'shoe' ? 'boot' : null;
    const C = cacheOf(sim), c = m._lcap, Wk = (c && c.mass > 0 ? c.mass : 104) * 9.81 / 1000, s = craftOf(sim, m), axe = k && (k.axe || k.axeOut) ? 1 : 0;
    if (wayOn()) {
      const M1 = wayMap(C, sole, axe, s), M2 = alt ? wayMap(C, alt, axe, s) : null;
      const f      = alt
        ? (x        , y        ) => Math.min(wayCell(sim, m, x, y, sole, axe, s, Wk, C, M1)[0], wayCell(sim, m, x, y, alt, axe, s, Wk, C, M2 )[0])
        : (x        , y        ) => wayCell(sim, m, x, y, sole, axe, s, Wk, C, M1)[0];
      f.edge = alt
        ? (x        , y        , dx        , dy        ) => { const i = latIndex(dx, dy) + 1, e = Math.min(wayCell(sim, m, x, y, sole, axe, s, Wk, C, M1)[i], wayCell(sim, m, x, y, alt, axe, s, Wk, C, M2 )[i]); return e >= RT.beyond ? e : dx && dy ? e * Math.SQRT2 : e; }
        : (x        , y        , dx        , dy        ) => { const e = wayCell(sim, m, x, y, sole, axe, s, Wk, C, M1)[latIndex(dx, dy) + 1]; return e >= RT.beyond ? e : dx && dy ? e * Math.SQRT2 : e; };
      /* (the cell's number and the step's at once, for a caller that prices a step without a search: way.ts's plan) */
      f.edgeOnly = true;
      return f;
    }
    return alt ? (x        , y        ) => Math.min(cellExtra(sim, m, x, y, sole, axe, s, Wk, C), cellExtra(sim, m, x, y, alt, axe, s, Wk, C))
      : (x        , y        ) => cellExtra(sim, m, x, y, sole, axe, s, Wk, C);
  }
  const innerRC = P.routeCost;
  if (innerRC) {
    const rc      = function (           u     , a     , b     , vehicle     ) {
      const c = innerRC.call(this, u, a, b, vehicle);
      if (vehicle) return c;
      const f = routeOf(this, u && u.as || u);   // a section's way, priced for its man (ai-section.ts sectionRoute)
      if (!f) return c;
      /* (The way 7.287) the step's own way, as the search prices it (operations.ts: .edge where the cell's number is above nought) */
      const v = f(b.x, b.y);
      return c + (f.edge && v > 0 ? f.edge(b.x, b.y, b.x - a.x, b.y - a.y) : v);
    };
    rc.layer = {
      steep: true,
      inner: innerRC,
      prepare(           u     , vehicle     ) { return vehicle ? null : routeOf(this, u && u.as || u); }
    };
    P.routeCost = rc;
  }
  S.steepCellCost = (sim     , u     , x        , y        )         => { const f = routeOf(sim, u); return f ? f(x, y) : 0; };
  /* (The way 7.287) what a step into (x, y) going (dx, dy) on the lattice adds to his route; the cell's own number where the
     model is off */
  S.steepStepCost = (sim     , u     , x        , y        , dx        , dy        )         => {
    const f = routeOf(sim, u);
    if (!f) return 0;
    const v = f(x, y);
    return f.edge && v > 0 ? f.edge(x, y, dx, dy) : v;
  };
  /* ...and his paces at the sixteen headings there (k: heading k * 22.5 degrees from east, anticlockwise), with the time a
     metre of way takes along each of the eight ways (whiteboard, tests) */
  S.wayPolar = (sim     , u     , x        , y        )      => {
    const sole = soleOf(u);
    if (!sole || !sim.heightAt) return null;
    const k = u.climbKit, c = u._lcap, Wk = (c && c.mass > 0 ? c.mass : 104) * 9.81 / 1000, s = craftOf(sim, u), axe = k && (k.axe || k.axeOut) ? 1 : 0;
    const F = fallAt(sim, x, y), G = groundUnder(sim, x, y, Wk), feet           = [], walk           = [], v           = [], t           = [];
    for (let h = 0; h < HEADS; h++) {
      const vw = RT.vFlat * S.slopeWalk(HX[h] * F.gx + HY[h] * F.gy), vf = paceOver(sim, u, F, G, s, sole, HX[h], HY[h], axe === 1);
      feet.push(vf); walk.push(vw); VH[h] = vf < vw ? vf : vw; v.push(VH[h]);
    }
    for (let d = 0; d < 8; d++) t.push(wayTime(LATK[d]));
    return { fall: { gx: F.gx, gy: F.gy, deg: Math.atan(F.f) * 180 / Math.PI }, cls: G.cls, snow: G.snow, sole, craft: s, feet, walk, v, t, lat: LATK.slice() };
  };

  /* ---- where a man can stand ------------------------------------------------------------------------------------------- */
  /* The battle's ground a man can stand on (ai-section.ts standable: every drill's places go through it) is also ground his
     feet hold him on, standing: a booted man of middling craft (stand.craft) keeps his margin there with his hands up. A
     place on a crag's face or a glazed slope goes to the nearest within stand.reach m that does (rings of 1 m), else stays
     where it was. Kept per metre square for route.life s. */
  SM.stand = { on: true, craft: 0.5, reach: 12 };
  const STAND_U      = { climbKit: null, fatigue: 0 };
  const SCACHE = new WeakMap          ();
  function canStand(sim     , x        , y        )          {
    let C = SCACHE.get(sim);
    if (!C || C.map !== sim.map || C.snow !== sim.snow || sim.time - C.t0 > RT.life || sim.time < C.t0) { C = { map: sim.map, snow: sim.snow, t0: sim.time, m: new Map() }; SCACHE.set(sim, C); }
    const key = Math.floor(x) * 65536 + Math.floor(y), c = C.m.get(key);
    if (c !== undefined) return c;
    const F = fallAt(sim, x, y);
    let ok = true;
    if (F.f >= SM.from) ok = keep(STAND_U, F, groundUnder(sim, x, y, 1.02), SM.stand.craft, 'boot', 0, 0, 0, false).vKeep >= 0;
    C.m.set(key, ok);
    return ok;
  }
  S.canStandAt = (sim     , x        , y        )          =>
    !on() || !SM.stand.on || !sim.heightAt || !sim.footingAt || !steepMap(sim) || canStand(sim, x, y);
  const baseStand = P.standable;
  if (baseStand) P.standable = function (           p     , r         ) {
    const q = baseStand.call(this, p, r);
    if (!on() || !SM.stand.on || !q || !this.heightAt || !this.footingAt || !steepMap(this) || canStand(this, q.x, q.y)) return q;
    const W = this.map ? this.map.w : 0, H = this.map ? this.map.h : 0, rr = r != null ? r : 0.32;
    for (let ring = 1; ring <= SM.stand.reach; ring++) {
      const n = 8 * ring;
      for (let a = 0; a < n; a++) {
        const t = a * 2 * Math.PI / n + ring * 0.3, x = Math.round(q.x + Math.cos(t) * ring), y = Math.round(q.y + Math.sin(t) * ring);
        if (x > 2 && y > 2 && x < W - 2 && y < H - 2 && canStand(this, x, y) && !this.blocked(x, y, rr)) return { x, y };
      }
    }
    return q;
  };

  /* ---- a section's way, priced for its least able climber ---------------------------------------------------------------- */
  /* A section's way (ai-section.ts sectionRoute) is priced for one man: oversnow.ts gives it its weakest skier, or its most
     laden man on snowshoes; where any of its men is on his feet, it was nobody's (a stand-in with no craft and no kit). On
     steep ground it is its least able climber's: the man without crampons before the man with them, and the least craft. */
  const baseWalker = S.sectionWalker;
  S.sectionWalker = function (sim     , key     )      {
    const w = baseWalker ? baseWalker(sim, key) : null;
    if (w || !on() || !RT.on || !sim.heightAt || !sim.footingAt || !steepMap(sim)) return w;
    const men = sim.sectionMembers ? sim.sectionMembers(key) : null;
    if (!men || !men.length) return null;
    let best      = null, bv = Infinity;
    for (const u of men) {
      if (!u.alive || u.vehicle) continue;
      const v = craftOf(sim, u) + (u.climbKit && u.climbKit.crampons ? 1 : 0);
      if (v < bv) { bv = v; best = u; }
    }
    return best;
  };

  /* ---- HIS KIT: crampons and an ice axe ---------------------------------------------------------------------------------- */
  /* Crampons (EST 1.0 kg a pair: twelve steel points strapped over his boots) and an ice axe (EST 0.55 kg, 65 cm), issued
     by his army to a share of the squads it sends where the battle's ground is steep and under snow, as the snow kit is
     (oversnow.ts: drawn for his squad, every man of it with what it was given). On his feet the crampons are his sole (the
     grip groundUnder gives them: their points through the snow, on ice and glaze, and skating on bare rock); the axe in
     his hand is his hands' hold in snow and ice (SM.hands) and his self-arrest (SM.arrest). Each costs him an act of his
     hands (hands.ts): the crampons knelt in the snow, a minute and a half for a practised man with his gloves on, twice that
     for a man who has never fitted them (EST); the axe off his pack in a few seconds, his rifle onto his back first. */
  SM.kit = {
    crampons: { kg: 1.0, name: 'crampons', on: { unstrap: 6, fit: 70, check: 8 }, off: { free: 25, strap: 8 } },
    axe: { kg: 0.55, name: 'ice axe', reach: 1.2, draw: 1, stow: 1.5 },
    /* the share of an army's squads issued them (EST: what it has, and what it teaches) */
    issue: { legion: 0.9, federation: 0.6, coalition: 0.5, meridian: 0.3, baseline: 0.3, militia: 0.1 },
    margin: 5,        // s: they must save him at least this much over his boots for him to stop for them (as his snow kit)
    settle: 15,       // s after a change before another; s off steep ground before his axe goes away (EST)
    calm: 10,         // s since he fired or was fired at before he stops for them (as his snow kit)
    read: 0.1,        // a novice reads a slide as stopping on ground this much steeper (tan) than it would (EST)
    run: 25,          // m: he does not stop for less of a way than this
    stats: { issued: 0, on: 0, off: 0, axeOut: 0, axeAway: 0, leash: 0 }
  };
  const KT = SM.kit;
  /* issued once the battle's snow is laid: a soldier of an army's kit (oversnow.ts S.kitSoldier) where the ground is steep
     and under snow; a run of its own for each squad, so no other draw moves */
  function issueKit(sim     )       {
    const SKM = S.snowKitModel, deep = !!S.snowOver && S.snowOver(sim) >= (SKM ? SKM.snowFrom : 0.08), steep = deep && steepMap(sim);
    const seed = sim.operationSeed || sim.seed || 1;
    for (const u of sim.units) {
      if (u.climbKit !== undefined || !u.alive || u.vehicle) continue;
      if (!steep || !(S.kitSoldier ? S.kitSoldier(u) : !!u.kitIssued)) { u.climbKit = null; continue; }
      const F = sim.kitFactionOf ? sim.kitFactionOf(u) : null, sh = F ? KT.issue[F.key] : undefined;
      const r = sh > 0 ? rngOf(hash(seed + ':climbkit:' + u.team + ':' + (u.squad != null ? u.squad : 'u' + u.id)))() : 1;
      u.climbKit = r < sh ? { crampons: true, axe: true, worn: false, axeOut: false, at: -99, axeAt: -99, steepAt: -99 } : null;
      if (u.climbKit) KT.stats.issued++;
    }
  }
  /* how long his hands take over them, by his craft (EST: a man who has never fitted crampons twice a practised man) */
  const slowK = (sim     , u     )         => 1 + (1 - craftOf(sim, u));
  const crampT = (sim     , u     , put         )         => {
    const C = KT.crampons;
    return (put ? C.on.unstrap + C.on.fit + C.on.check : C.off.free + C.off.strap) * slowK(sim, u) + 3;
  };
  /* A piece of his way (oversnow.ts S.wayAhead: pieces of S.wayPiece m), in seconds by his footing on sole: the length over
     his pace there (paceOver: his feet, his scramble, or ground he would not go on, priced as his route prices it); nought
     where the piece is not steep. Kept per 2 m square, way (of eight), sole, axe and craft, as his route's cells. */
  S.footTimeOf = function (sim     , u     , W     , j        , sole        )         {
    if (!on() || !sim.heightAt || !sim.footingAt || !(W.f[j] >= SM.from) || !steepMap(sim) || !sole || !(SOLES[sole] >= 0)) return 0;
    const n = W.n, a = j + 1 < n ? j : j - 1, seg = S.wayPiece || 4;
    let hx = 0, hy = 0;
    if (a >= 0 && a + 1 < n) { hx = W.x[a + 1] - W.x[a]; hy = W.y[a + 1] - W.y[a]; const L = Math.sqrt(hx * hx + hy * hy); if (L > 1e-6) { hx /= L; hy /= L; } else { hx = 0; hy = 0; } }
    const x = W.x[j] + hx * seg / 2, y = W.y[j] + hy * seg / 2, k = u.climbKit, axe = k && (k.axe || k.axeOut) ? 1 : 0, s = craftOf(sim, u);
    const C = cacheOf(sim), oct = (Math.round(Math.atan2(hy, hx) / (Math.PI / 4)) + 8) & 7;
    const key = ((((Math.floor(x / RT.cell) * 65536 + Math.floor(y / RT.cell)) * 8 + oct) * 4 + SOLES[sole]) * 2 + axe) * 16 + Math.floor(s * 10);
    let v = C.p.get(key);
    if (v === undefined) {
      const F = fallAt(sim, x, y), c = u._lcap, Wk = (c && c.mass > 0 ? c.mass : 104) * 9.81 / 1000;
      v = F.f < SM.from ? Infinity : paceOver(sim, u, F, groundUnder(sim, x, y, Wk), s, sole, hx, hy, axe === 1);
      C.p.set(key, v);
    }
    return v === Infinity ? 0 : v > 0 ? seg / v : seg * RT.beyond / RT.vFlat;
  };
  /* HIS CRAMPONS, AS HE RECKONS THEM: the seconds his way ahead (to 300 m) costs him in his boots and in his crampons, each
     piece walked (oversnow.ts S.walkPieceT: Tobler, the snow law, a kilogram on his feet as several on his back) and no
     quicker than his footing in them takes him over it; a plan, piece by piece, of where they are on and where off, each
     change costing its act (as his snow kit's: the cheapest plan that starts with them on, or off). CR.change: the plan's
     first move is to change, here and now; CR.boot: his way in his boots throughout. */
  const CR = { t: 0, boot: 0, change: false };
  function reckonFeet(sim     , u     , W     , j0        , on0         )            {
    const EM = S.effortModel, Wb = EM ? EM.std : 80, Lb = sim.locoLoad ? Math.max(0, sim.locoLoad(u) || 0) : 24;
    const foot = (Wb + Lb + ((S.snowKitModel ? S.snowKitModel.foot : 5) - 1) * KT.crampons.kg) / (Wb + Lb);
    const tOn = crampT(sim, u, true), tOff = crampT(sim, u, false);
    let on1 = on0 ? 0 : Infinity, off = on0 ? Infinity : 0, onFirst = false, offFirst = false, boot = 0;
    for (let j = j0; j < W.n; j++) {
      const tb = S.walkPieceT(sim, u, W, j, 1, 'boot'), tc = S.walkPieceT(sim, u, W, j, foot, 'crampon');
      boot += tb;
      const onStay = on1, onBy = off + tOn, offStay = off, offBy = on1 + tOff;
      const on2 = (onStay <= onBy ? onStay : onBy) + tc, off2 = (offStay <= offBy ? offStay : offBy) + tb;
      const of2          = j === j0 ? !on0 && onBy < onStay : onStay <= onBy ? onFirst : offFirst;
      const ff2          = j === j0 ? on0 && offBy < offStay : offStay <= offBy ? offFirst : onFirst;
      on1 = on2; off = off2; onFirst = of2; offFirst = ff2;
    }
    CR.t = on1 <= off ? on1 : off; CR.change = on1 <= off ? onFirst : offFirst; CR.boot = boot;
    return CR;
  }
  function startKit(sim     , u     , act        )          {
    const T = sim.handsStart ? sim.handsStart(u, act, {}) : 0;
    if (T > 0) { if (act === 'crampOn' || act === 'crampOff') u.climbKit.at = sim.time + T; else u.climbKit.axeAt = sim.time + T; }
    return T > 0;
  }
  const quietOf = (sim     , u     )          => S.kitCalm ? S.kitCalm(sim, u, KT.calm) : !u.aimTarget && !(u.lastShotAt > sim.time - KT.calm) && !(u.shotAtAt > sim.time - KT.calm);
  /* What he decides, each half second. HIS AXE: in his hand where a slip would run (the slope steeper than his body would
     stop on, by his own reading: S.bodyGrip, a novice's kinder) or his hands are down on snow or ice; on his pack again once
     he has been off steep ground a while, or at once when the fight comes to him. HIS CRAMPONS: on where his plan puts them
     on here and now and they save him more than a few seconds over his boots, and it is quiet; off where it takes them off
     (on skis or snowshoes his snow kit's own reckoning comes first: oversnow.ts). */
  function decideKit(sim     , u     )       {
    const k = u.climbKit, t = sim.time;
    if (!afoot(u) || (u.downUntil || 0) > t || u.hands || u.carry || u.dragging != null || u.carryingFor != null) return;
    const F = u._foot, quiet = quietOf(sim, u);
    if (F) k.steepAt = t;
    if (k.axe) {
      if (k.axeOut) {
        if ((!quiet || t - k.steepAt > KT.settle) && t >= k.axeAt && startKit(sim, u, 'axeAway')) return;
      } else if (F && quiet && t >= k.axeAt) {
        const R = S.bodyGrip(sim, u, k._g || (k._g = {})), cls = R ? R.cls : '';
        if (cls === 'snow' || cls === 'ice' || cls === 'thin') {
          const runs = F.tan > R.mu + KT.read * (1 - craftOf(sim, u));
          if ((runs || F.mode === 'hands') && startKit(sim, u, 'axeOut')) return;
        }
      }
    }
    if (!k.crampons || t < k.at + KT.settle || !S.wayAhead || !S.walkPieceT) return;
    const sole = soleOf(u);
    if (sole !== 'boot' && sole !== 'crampon') return;
    const H0 = S.wayAhead(sim, u);
    if (!H0) return;
    const W = H0.W, j0 = H0.j;
    if ((W.n - j0) * (S.wayPiece || 4) < KT.run) return;
    if (!k.worn) {
      if (u._pr === 'prone' || u.posture === 'prone' || !quiet) return;
      const plan = reckonFeet(sim, u, W, j0, false);
      if (plan.change && plan.boot - plan.t > KT.margin) startKit(sim, u, 'crampOn');
    } else if (reckonFeet(sim, u, W, j0, true).change) startKit(sim, u, 'crampOff');
  }
  /* the crampons on his feet weigh as a kilogram there does (oversnow.ts S.footKg: as several on his back) */
  const baseFootKg = S.footKg;
  S.footKg = (u     )         => (baseFootKg ? baseFootKg(u) : 0) +
    (on() && u && u.climbKit && u.climbKit.worn ? ((S.snowKitModel ? S.snowKitModel.foot : 5) - 1) * KT.crampons.kg : 0);

  /* ---- the acts (hands.ts): his crampons on and off, his axe out and away ---------------------------------------------- */
  const HM = S.handlingModel;
  if (HM && HM.registerAct) {
    const item = (what        ) => ({ kind: 'climb', what });
    /* his rifle let hang on its sling (crampons: he kneels to them, and takes it up again after) */
    function letHang(u     , api     , steps       )         {
      const H = api.held(u);
      if (H.long !== 'hand') return H.long;
      steps.push(api.kstep('let', HM.let, ['grip', 'grip'], ['grip', 'side'], ['hold', 'hang'], { held: { long: 'hang' } }));
      return 'hang';
    }
    /* his rifle onto his back (the axe is for his hand, and the other is for the slope) */
    function toBack(u     , m     , api     , steps       )         {
      const g = letHang(u, api, steps);
      if (g !== 'hang') return g;
      const lift = api.motor(m, 'hang', 'over', HM.tol.sling);
      steps.push(api.kstep('lift', lift.T + HM.grasp + lift.n * HM.correct, 'gun', 'gun', ['hang', 'over'], { n: lift.n, e: lift.e }));
      steps.push(api.kstep('swing', api.motor(m, 'over', 'back').T, 'gun', 'gun', ['over', 'back'], { held: { long: 'back' } }));
      return 'back';
    }
    /* his rifle back into his hands: off his back, or up from where it hangs */
    function takeUp(m     , api     , steps       , g        , from        )       {
      if (g === 'back') {
        const r = api.motor(m, 'side', 'back', HM.tol.sling);
        steps.push(api.kstep('reach', r.T + HM.grasp + r.n * HM.correct, [from, 'back'], [from, 'back'], ['back', 'back'], { n: r.n, e: r.e }));
        steps.push(api.kstep('over', api.motor(m, 'back', 'over').T, 'gun', 'gun', ['back', 'over'], { flow: true }));
        steps.push(api.kstep('swing', api.motor(m, 'over', 'hang').T, 'gun', 'gun', ['over', 'hang'], { held: { long: 'hang' }, flow: true }));
        steps.push(api.kstep('grip', api.motor(m, 'hang', 'grip').T + HM.grasp, 'gun', 'gun', ['hang', 'hold'], { held: { long: 'hand' } }));
      } else if (g === 'hang') api.mount(m, steps, from, 'hang');
    }
    function planCrampOn(sim     , u     , m     , arg     , api     )               {
      const k = u.climbKit;
      if (!k || !k.crampons || k.worn) return null;
      const C = KT.crampons, t = slowK(sim, u), steps        = [], g = letHang(u, api, steps), G = [g, g], it = item('crampons');
      steps.push(api.kstep('unstrap', C.on.unstrap * t, ['side', 'back'], ['side', 'back'], G, { item: it }));
      steps.push(api.kstep('down', api.bodyT(u, m, 'kneel'), ['back', 'ground'], ['back', 'ground'], G, { body: true, stoop0: 0, stoop: 1, item: it }));
      steps.push(api.kstep('fit', C.on.fit * t, ['ground', 'ground'], ['ground', 'ground'], G, { stoop0: 1, stoop: 1, look: true, item: it, fx: 'crampOn' }));
      steps.push(api.kstep('check', C.on.check * t, ['ground', 'ground'], ['ground', 'ground'], G, { stoop0: 1, stoop: 1, look: true }));
      steps.push(api.kstep('rise', api.bodyT(u, m, 'rise'), ['ground', 'side'], ['ground', 'side'], G, { body: true, stoop0: 1, stoop: 0 }));
      takeUp(m, api, steps, g, 'side');
      return steps;
    }
    function planCrampOff(sim     , u     , m     , arg     , api     )               {
      const k = u.climbKit;
      if (!k || !k.worn) return null;
      const C = KT.crampons, t = slowK(sim, u), steps        = [], g = letHang(u, api, steps), G = [g, g], it = item('crampons');
      steps.push(api.kstep('down', api.bodyT(u, m, 'kneel'), ['side', 'ground'], ['side', 'ground'], G, { body: true, stoop0: 0, stoop: 1 }));
      steps.push(api.kstep('free', C.off.free * t, ['ground', 'ground'], ['ground', 'ground'], G, { stoop0: 1, stoop: 1, look: true, fx: 'crampOff' }));
      steps.push(api.kstep('rise', api.bodyT(u, m, 'rise'), ['ground', 'side'], ['ground', 'side'], G, { body: true, stoop0: 1, stoop: 0, item: it }));
      steps.push(api.kstep('strap', C.off.strap * t, ['side', 'back'], ['side', 'back'], G, { item: it }));
      takeUp(m, api, steps, g, 'back');
      return steps;
    }
    /* the axe: his rifle onto his back, his hand over his shoulder to the axe on his pack, and down into his hand */
    function planAxeOut(sim     , u     , m     , arg     , api     )               {
      const k = u.climbKit;
      if (!k || !k.axe || k.axeOut) return null;
      const A = KT.axe, steps        = [], g = toBack(u, m, api, steps), G = [g, g], it = item('axe');
      steps.push(api.kstep('reach', A.reach, ['side', 'back'], ['side', 'side'], G));
      steps.push(api.kstep('draw', A.draw + HM.grasp, ['back', 'side'], ['side', 'side'], G, { item: it, fx: 'axeOut' }));
      return steps;
    }
    /* and back onto his pack, his rifle into his hands again (not while his hands are on the slope) */
    function planAxeAway(sim     , u     , m     , arg     , api     )               {
      const k = u.climbKit;
      if (!k || !k.axeOut) return null;
      const A = KT.axe, steps        = [], H = api.held(u), g = H.long === 'hand' ? 'hold' : H.long, G = [g, g], it = item('axe');
      steps.push(api.kstep('reach', A.reach, ['side', 'back'], ['side', 'side'], G, { item: it }));
      steps.push(api.kstep('stow', A.stow, ['back', 'back'], ['side', 'side'], G, { fx: 'axeAway' }));
      if (!S.footHands(u)) takeUp(m, api, steps, g, 'back');
      return steps;
    }
    HM.registerAct('crampOn', planCrampOn, 'Putting his crampons on', { still: true });
    HM.registerAct('crampOff', planCrampOff, 'Taking his crampons off', { still: true });
    HM.registerAct('axeOut', planAxeOut, 'Taking his ice axe out');
    HM.registerAct('axeAway', planAxeAway, 'Putting his ice axe away');
    const MINE      = { crampOn: 1, crampOff: 1, axeOut: 1, axeAway: 1 };
    /* any other act of his hands lets his axe hang on its leash from his wrist (EST: a leash, as mountain troops' axes have) */
    const baseStart = P.handsStart;
    P.handsStart = function (           u     , act     ) {
      const T = baseStart.apply(this, arguments);
      if (T > 0 && u && u.climbKit && u.climbKit.axeOut && !MINE[act] && act !== 'kickTurn') { u.climbKit.axeOut = false; KT.stats.leash++; }
      return T;
    };
    const baseStepEnd = P.kitStepEnd, baseDone = P.kitDone, baseAbort = P.kitAbort;
    /* what has changed on his feet or in his hand, at the step that changes it: his footing and his pace are read again */
    P.kitStepEnd = function (           u     , h     , s     ) {
      if (!MINE[h.act]) return baseStepEnd ? baseStepEnd.apply(this, arguments) : undefined;
      const k = u.climbKit;
      if (!k) return;
      if (s.fx === 'crampOn') { k.worn = true; KT.stats.on++; }
      else if (s.fx === 'crampOff') { k.worn = false; KT.stats.off++; }
      else if (s.fx === 'axeOut') { k.axeOut = true; KT.stats.axeOut++; }
      else if (s.fx === 'axeAway') { k.axeOut = false; KT.stats.axeAway++; }
      else return;
      if (u._foot) { u._foot.x = NaN; u._foot.K = null; }
      if (u._lcap) u._lcap.kAt = -1;
    };
    P.kitDone = function (           u     , h     ) {
      if (!MINE[h.act]) return baseDone ? baseDone.apply(this, arguments) : undefined;
      const k = u.climbKit;
      if (!k) return;
      if (h.act === 'crampOn' || h.act === 'crampOff') {
        k.at = this.time;
        /* his section's way is found again for what is on his feet now (sectionRoute) */
        const sec = u.squad != null && this.sectionAI ? this.sectionAI[u.squad] : null;
        if (sec) sec.routeAt = -99;
      } else k.axeAt = this.time;
    };
    P.kitAbort = function (           u     , h     ) {
      if (!MINE[h.act]) return baseAbort ? baseAbort.apply(this, arguments) : undefined;
      const k = u.climbKit;
      if (k) { if (h.act === 'crampOn' || h.act === 'crampOff') k.at = this.time; else k.axeAt = this.time; }
    };
  }

  /* ---- on the engine: each man's footing read each half second where he stands still; his kit issued and decided ------- */
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'steep',
    reads: ['units', 'units.path', 'snow'], writes: ['units._foot', 'units.hands', 'units.climbKit'],
    phase: 'end', every: 0.5,
    when: (sim     ) => on() && !!sim.units && !!sim.heightAt,
    run(sim     ) {
      if (sim.snow) issueKit(sim);
      for (const u of sim.units) {
        if (!u.alive || u.vehicle) continue;
        if (u._foot && !(u.path && u.path.length)) readFoot(sim, u);
        else if (u._foot && !afoot(u)) end(sim, u);
        if (u.climbKit) decideKit(sim, u);
      }
    }
  });
  /* for the tests and the gallery: his crampons' reckoning now, in seconds over his way ahead (m): in his boots throughout,
     by the best plan from here (with them on and with them off now), and the acts */
  S.climbKitReckon = function (sim     , u     ) {
    const k = u && u.climbKit, H0 = k && S.wayAhead ? S.wayAhead(sim, u) : null;
    if (!H0) return null;
    const W = H0.W, j = H0.j, a = reckonFeet(sim, u, W, j, true), tOn = a.t, chOn = a.change, b = reckonFeet(sim, u, W, j, false);
    return { way: (W.n - j) * (S.wayPiece || 4), boot: b.boot, planOn: tOn, planOff: b.t, change: k.worn ? chOn : b.change,
      on: crampT(sim, u, true), off: crampT(sim, u, false), sole: soleOf(u), quiet: quietOf(sim, u) };
  };
  /* for the tests and the gallery: his feet go now, as a step's slip has them (slip, above): what the slope and his brakes do
     with him after is the battle's */
  S.footSlip = (sim     , u     )       => { if (on() && u && u.alive && !u.thrown && u._foot) slip(sim, u, Math.hypot(u._vx || 0, u._vy || 0)); };
  S.steepRead = readFoot;
  S.steepGroundUnder = (sim     , x        , y        , Wk        ) => groundUnder(sim, x, y, Wk);
  S.steepScramblePace = scramblePace;
})(typeof globalThis !== 'undefined' ? globalThis : this);

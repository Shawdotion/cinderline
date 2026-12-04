/* GENERATED from src/wheat.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The wheat 7.30.2, piece 4 — A man in the wheat.

   A section has to go and look at a farm across a field of standing wheat. On the far side a sniper and the man who
   spots for him have been told to wound and wait: put the first man down with a round through the hips, leave him
   where he lies, and take whoever comes for him. The field is the whole of the mission. In July the corn is as high as
   a man's chest, and a man who goes down in it is gone from sight a few metres off: his mates find him by his voice or
   not at all, and the man behind the rifle hears the same voice and knows where they will come.

   Nothing here decides anything a man does. This file is the ground, the men put on it and the order each side was
   given; then everything is the battle's own: the corn (stands.js: stems that hide, drag and rustle; the round goes
   through them), the sniper's eye and rifle, the shot gate's low aim (operations.js aimFor 'low', piece 3), the cry and
   the ear (cry.js, piece 1), what a man knows of a mate down (cry.js, piece 2), the section's drills, casualty care and
   the medicine of the wounds.

     THE GROUND     400 by 240 m. A lane on the west behind a banked hedge, two gates in it. The field, banked and hedged
                    on three sides, 278 m across, the wheat sown to a metre and a half of the hedges (the headland). On
                    the fourth, the east, it runs up to the farm with nothing between but a few oaks: a 2.7 m hedge
                    there stands over a man's eye in the barn door even on the farm's rise, and a farm that cannot see
                    its own field is not where anybody would put a sniper (the first build had it, and his reading of
                    the ground saw none of the field from the barn). The farm stands on a rise (3.5 m at the yard): the
                    house to the north of the yard, the barn to the south with its great door to the field, the yard
                    wall, an orchard of apples and pears north of the house, a woodpile, an oak here and there in the
                    hedges.
     THE DAY        a day from 25 May to 31 July, from the operation's seed unless the setup asks (S.settings.wheat.date
                    {month, day}): the wheat's height is the date's (stands.js: 0.75 m in May, 1.1 in June, 1.35 in
                    July), so the same field is a different fight each month. The hour is the setup's. It is the
                    battle's one day: the atlas dates the battle by it (the header's clock), and the season, the grass
                    and the leaves are read from it.
     THE SECTION    one section of the player's army, the men the army makes, on the lane behind the west hedge, told
                    to go and look at the farm (a MOVE to the yard); once a round has come at them it is an attack on the
                    farm. Their skill can be set (S.settings.wheat.blue, a level as the drills dress men: I44, INF, ELITE).
     THE SNIPER     a sniper and his number two of the other army, told to wound and wait (aimFor 'low'; a man down is not
                    a target in this battle, so he is never finished). Where they lie is the sniper's own reading of the
                    ground: five places he could go, each judged by how much of the field a man standing in it can be
                    seen from there by the battle's own ray and leaves, and how hidden the place is; the better the
                    sniper, the likelier he takes the best (his fieldcraft, seeded; S.settings.wheat.red sets his level).
     THE END        the farm reached and nothing of theirs left fighting (VICTORY); the section with nobody left on its
                    feet, or out of time at fifteen minutes (DEFEAT: the farm not taken). A mission lost for real reasons
                    is a mission lost (realism above all).

   S.wheatModel.on is the switch. The test bed for the measures is the same mission, headless (tools and tests). */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM) return;
  const S = SIM.Simulation, P = S.prototype;
  const clamp = (v        , a        , b        ) => Math.max(a, Math.min(b, v));

  const WH = S.wheatModel = S.wheatModel || { on: true };
  Object.assign(WH, {
    W: 400, H: 240,
    field: { x0: 40, x1: 318, y0: 9, y1: 231 },                  // the corn (inside the hedges, less the headland)
    hedges: { west: 36.5, east: 321.5, north: 5, south: 235 },
    gates: { west: [70, 170], w: 4.5 },
    lane: 24,                                                    // x of the lane behind the west hedge
    rise: { x: 372, y: 120, r: 112, h: 3.5 },                    // the farm's rise (battlefield.js relief: h (1 - q)^2)
    yard: { x: 368, y: 120 },
    dates: { from: [5, 25], to: [7, 31] },
    limit: 900,                                                  // s
    /* The hides. Each is where the sniper lies or kneels, the way he looks, and how hidden the place is in itself
       (0..1, EST: deep in a barn's shadow is the best there is, a window is a frame a man watching it will look into,
       a hedge gate is a gap). His number two lies beside him. */
    hides: [
      { key: 'barn', label: 'in the shadow of the barn, back from the door', x: 364, y: 145, posture: 'crouch', hidden: .9, mate: { dx: .2, dy: 1.8 } },
      { key: 'window', label: 'back from a west window of the house', x: 365.5, y: 92, posture: 'crouch', hidden: .65, mate: { dx: 3, dy: 3 } },
      { key: 'hedge', label: 'in the end of the north hedge, at the corner of the field', x: 323, y: 7.6, posture: 'crouch', hidden: .5, mate: { dx: 2, dy: -1.4 } },
      { key: 'orchard', label: 'under the apples at the corner of the orchard', x: 332.5, y: 30, posture: 'crouch', hidden: .55, mate: { dx: 2, dy: -1.6 } },
      { key: 'woodpile', label: 'at the end of the woodpile south of the barn', x: 340, y: 197.6, posture: 'crouch', hidden: .5, mate: { dx: 3.5, dy: 1.8 } },
    ],
    /* How a hide is judged: the share of a 14 m grid over the field where a man standing shows, seen from it, plus
       its own hiding (weighted `hiddenW`). How surely the best is taken goes from a coin between the two best for an
       untrained man to the best nearly always for the best (his fieldcraft skill, EST). */
    judge: { step: 14, show: 1.45, hiddenW: .5 },
    /* The orchard (7.33): half-standard apples and pears, as a farm's orchard is planted, in rows 6 m apart running north
       and south and 8 m along the row, some trees gone and not replanted. The corner tree over the sniper's orchard hide
       is always there (the hide is under it). `miss` is the share of places with no tree (EST). */
    orchard: { x0: 334, x1: 382, y0: 22, y1: 66, row: 6, along: 8, miss: .15, jitter: .6 },
    /* Hedgerow trees (7.33): oaks grown up out of the hedge at no even spacing, a long stretch of hedge with none, one
       every 45 to 125 m (EST; a well-treed lowland hedge has one in 50 to 100 m, many have none). The hedge on the farm
       side has one only, at its north end, so that the house, the barn and the woodpile see the field over the hedge
       as they did, and the farm is not walled off from its own field. */
    hedgeTrees: { gap: [45, 125], eastNorth: [24, 66] },
    stats: { built: 0, hides: {}        },
  });
  const on = (sim     ) => WH.on === true && !!(sim && sim.wheat);

  function stream(seed        ) {
    let s = (seed >>> 0) || 1;
    return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  }
  const wanted = () => {
    const st = S.settings || {};
    return WH.on === true && (st.scenario === 'wheat' || st.compactLayout === 'wheat');
  };

  /* ---- the ground ------------------------------------------------------------------------------------------------ */

  P.wheatBuild = function (           a     )      {
    const sim = this, G = WH.hedges, F = WH.field, C = S.countryModel || { bank: { h: 1.05, t: 1.6 }, hedge: { h: 2.7, t: 1.1 } };
    /* a banked hedge, the country's (country.js HEDGEROWS): an earth bank that stops rounds and a hedge on it that
       hides men and stops little; cut into 6 m pieces, with gaps for gates */
    const banked = (ax        , ay        , bx        , by        , gaps          ) => {
      const along = Math.abs(bx - ax) >= Math.abs(by - ay), len = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(len / 6));
      for (let i = 0; i < n; i++) {
        const t0 = i * len / n, t1 = (i + 1) * len / n, m = (t0 + t1) / 2, at = along ? ax + m : ay + m;
        if (gaps.some((g) => Math.abs(g - at) < (t1 - t0) / 2 + WH.gates.w / 2)) continue;
        const x = along ? ax + m : ax, y = along ? ay : ay + m, L = t1 - t0;
        const b = along ? sim.object(x, y, L, C.bank.t, C.bank.h, 'sand', 600) : sim.object(x, y, C.bank.t, L, C.bank.h, 'sand', 600);
        b.fixture = 'bank';
        const h = along ? sim.object(x, y, L, C.hedge.t, C.hedge.h, 'hedge', 45) : sim.object(x, y, C.hedge.t, L, C.hedge.h, 'hedge', 45);
        h.fixture = 'hedge';
      }
    };
    banked(G.west, 2, G.west, WH.H - 2, WH.gates.west);
    banked(G.west + 1, G.north, G.east - 1, G.north, []);
    banked(G.west + 1, G.south, G.east - 1, G.south, []);

    /* the farm's rise, under the yard and falling away into the field */
    this.relief.push({ x: WH.rise.x, y: WH.rise.y, r: WH.rise.r, h: WH.rise.h });

    /* the house: stone, 16 by 11, windows on the west face (to the field) and the north, its door on the yard */
    const hx = 370, hy = 94, hw = 16, hd = 11;
    const house = a.building(hx, hy, hw, hd);
    const hw2 = (x1        , y1        , x2        , y2        , o      ) => a.wall(x1, y1, x2, y2, { building: house.id, material: 'brick', ...(o || {}) });
    a.window(hx - hw / 2, hy - hd / 2, hx - hw / 2, hy - 1, { building: house.id });
    hw2(hx - hw / 2, hy - 1, hx - hw / 2, hy + 1);
    a.window(hx - hw / 2, hy + 1, hx - hw / 2, hy + hd / 2, { building: house.id });
    a.window(hx - hw / 2, hy - hd / 2, hx + hw / 2, hy - hd / 2, { building: house.id });
    hw2(hx - hw / 2, hy + hd / 2, hx + hw / 2, hy + hd / 2, { gaps: [[hx + 2, 1.2]] });
    hw2(hx + hw / 2, hy - hd / 2, hx + hw / 2, hy + hd / 2, { gaps: [[hy, 1.1]] });
    a.wall(hx + 1, hy - hd / 2, hx + 1, hy + hd / 2, { building: house.id, material: 'wood', h: 2.6, hp: 70, gaps: [[hy - 2, 1.1]] });
    a.prop(hx - 4, hy + 3, 1.8, .9, .8);                       // the table back from the window
    /* the barn: brick, 24 by 14, its great door on the field side, a small door on the yard; bales inside */
    const bx = 370, by = 145, bw = 24, bd = 14;
    const barn = a.building(bx, by, bw, bd);
    const bw2 = (x1        , y1        , x2        , y2        , o      ) => a.wall(x1, y1, x2, y2, { building: barn.id, material: 'brick', h: 4.2, ...(o || {}) });
    bw2(bx - bw / 2, by - bd / 2, bx - bw / 2, by + bd / 2, { gaps: [[by, 4.6]] });
    bw2(bx - bw / 2, by - bd / 2, bx + bw / 2, by - bd / 2, { gaps: [[bx + 4, 1.4]] });
    bw2(bx - bw / 2, by + bd / 2, bx + bw / 2, by + bd / 2);
    bw2(bx + bw / 2, by - bd / 2, bx + bw / 2, by + bd / 2);
    for (const [px, py] of [[368, 140], [369, 150.5], [374, 141], [375, 151], [379, 146]]) a.prop(px, py, 2.2, 1.1, 1.1, 'wood', 160);
    /* the yard wall, with the track's gap; a woodpile; a trough */
    a.wall(352, 103, 352, 137, { material: 'brick', h: 1.2, t: .45, hp: 260, gaps: [[120, 3.5]] });
    a.prop(343, 200, 5, 1.8, 1.6, 'wood', 260).fixture = 'woodpile';
    a.prop(358, 124, 2.4, .7, .8, 'concrete', 300);
    /* the tracks: the lane, the farm's from its gate to the yard and on east */
    this.roads.push({ points: [[WH.lane, 0], [WH.lane, WH.H]], width: 3.2, track: true });
    this.roads.push({ points: [[F.x1, 120], [352, 120], [WH.W, 118]], width: 3.4, track: true });
    WH.stats.built++;
    return { sectors: [{ name: 'FARM', x: WH.yard.x, y: WH.yard.y }], bases: [WH.lane, WH.W - 12] };
  };

  if (S.compactLayouts) S.compactLayouts.wheat = {
    key: 'wheat', label: 'A man in the wheat', hidden: true, squads: 1, men: 8, vehicles: 0, w: WH.W, h: WH.H, biome: 'woodland',
    squadsFor: () => 1,
    note: 'A field of standing wheat between a section and a farm, and a sniper told to wound and wait.',
    build(sim     , a     ) { return sim.wheatBuild(a); },
  };

  /* The trees, once trees.js has grown none (an authored map has only what it is built with): an orchard of fruit trees
     north of the house, oaks here and there in the hedges, a copse behind the lane. The battle's own trees: trunks that
     stop rounds and routes, crowns that hide.
     7.33: the orchard was 72 full-grown oaks on a 7 m grid (8 to 16 m tall, crowns from 2.6 m up), and the hedges had an
     oak every forty-odd metres on both sides of the field and on the farm's; from the camera they stood between the
     player and his farm. An orchard is apple and pear trees half the height (trees.js 'fruit'), in rows with room to walk
     between; a hedge has its trees where they happened to grow up. */
  P.wheatTrees = function (           r              )       {
    if (!this.makeTree) return;
    const B = S.treeModel && S.treeModel.biomes ? (S.treeModel.biomes[(this.biome && this.biome.key) || 'woodland'] || S.treeModel.biomes.summer) : { inLeaf: true, mix: { broadleaf: 1 } };
    const G = WH.hedges, O = WH.orchard, HT = WH.hedgeTrees;
    const corner = WH.hides.find((h     ) => h.key === 'orchard');
    for (let x = O.x0; x <= O.x1; x += O.row) for (let y = O.y0; y <= O.y1; y += O.along) {
      const keep = corner && Math.abs(x - corner.x) < O.row / 2 + .1 && Math.abs(y - corner.y) < O.along / 2 + .1;
      if (r() < O.miss && !keep) continue;
      this.makeTree(x + (r() - .5) * O.jitter, y + (r() - .5) * O.jitter, 'fruit', r, B);
    }
    /* along a hedge from a to b: the first tree somewhere in the first gap, then a gap of 45 to 125 m to the next */
    const along = (a        , b        , at                                 , clear                        ) => {
      for (let s = a + r() * HT.gap[0]; s < b; s += HT.gap[0] + r() * (HT.gap[1] - HT.gap[0])) if (clear(s)) { const [x, y] = at(s); this.makeTree(x, y, 'broadleaf', r, B); }
    };
    along(10, WH.H - 10, (y) => [G.west - 1.6, y], (y) => !WH.gates.west.some((g        ) => Math.abs(g - y) < 8));
    along(G.west + 20, G.east - 20, (x) => [x, G.north - 2], () => true);
    along(G.west + 20, G.east - 20, (x) => [x, G.south + 2], () => true);
    this.makeTree(G.east + 1.6, HT.eastNorth[0] + r() * (HT.eastNorth[1] - HT.eastNorth[0]), 'broadleaf', r, B);
    for (let k = 0; k < 14; k++) this.makeTree(4 + r() * 14, 20 + r() * 40, 'broadleaf', r, B);
    this.rebuildSpatial();
    if (this.rebuildFoliage) this.rebuildFoliage();
  };

  /* The date and the corn: a day from the setup or the seed, and the wheat as tall as that day makes it.
     7.33: the battle's one day. The atlas dates every battle before its setup (atlas-place.ts fixedPlace), and it used
     to date this one by the war's history alone, so the header's clock said 8 February or 26 December, the season and the
     grass (season.js, sward.js) read that, and the leaves turned, over July corn. Now the day is a function of the
     operation seed alone, on a stream of its own, so the atlas asks it before the setup and the mission after, and both
     have the same day. */
  S.wheatDayOf = function (seed        )                                 {
    const want = S.settings && S.settings.wheat && S.settings.wheat.date;
    if (want && want.month) return { month: want.month, day: want.day || 15 };
    /* the seed mixed through (murmur3's finish): seeds next to each other give days spread over the months */
    let h = ((seed >>> 0) ^ 0x3e4a7d) >>> 0; h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); h = (h ^ (h >>> 16)) >>> 0;
    const r = stream(h || 1);
    const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    const doy = (m        , d        ) => DAYS.slice(0, m - 1).reduce((s, n) => s + n, 0) + d;
    const a = doy(WH.dates.from[0], WH.dates.from[1]), b = doy(WH.dates.to[0], WH.dates.to[1]);
    let n = a + Math.floor(r() * (b - a + 1)), m = 1;
    while (n > DAYS[m - 1]) { n -= DAYS[m - 1]; m++; }
    return { month: m, day: n };
  };
  P.wheatDay = function (         )                                 { return S.wheatDayOf((this.operationSeed || this.seed || 1) >>> 0); };

  /* ---- the sniper's reading of the ground -------------------------------------------------------------------------- */

  /* How much of the field a man standing in it shows to an eye at the hide, by the battle's ray and leaves. */
  P.wheatHideView = function (           h     )         {
    const F = WH.field, J = WH.judge, eye = { x: h.x, y: h.y, posture: h.posture, team: 1 };
    let n = 0, seen = 0;
    for (let x = F.x0 + J.step / 2; x < F.x1; x += J.step) for (let y = F.y0 + J.step / 2; y < F.y1; y += J.step) {
      n++;
      const g1 = this.heightAt(x, y);
      if (this.ray(this.eyeAt(h, { x: 0, y: 0, z: 0 }), { x, y, z: g1 + J.show })) continue;   // from his eye (operations.js eyeAt)
      const v = this.foliageSee ? this.foliageSee(eye, { x, y, posture: 'stand', team: 0 }) : 1;
      seen += v;
    }
    return n ? seen / n : 0;
  };
  P.wheatChooseHide = function (           sniper     , r              )      {
    const J = WH.judge;
    const rated = WH.hides.map((h     ) => { const view = this.wheatHideView(h); return { h, view, score: view + J.hiddenW * h.hidden }; });
    rated.sort((p     , q     ) => q.score - p.score);
    const p = this.ensurePerson ? this.ensurePerson(sniper) : sniper.person;
    const craft = clamp(p && p.skills ? (p.skills.fieldcraft ?? p.skills.observation ?? p.training ?? .5) : .5, 0, 1);
    /* the best, with a chance from a half (untrained) to nineteen in twenty (the best); otherwise the next, and so on */
    const sure = .5 + .45 * craft;
    let k = 0;
    while (k < rated.length - 1 && r() > sure) k++;
    for (const q of rated) WH.stats.hides[q.h.key] = +q.view.toFixed(3);
    return { hide: rated[k].h, rated: rated.map((q     ) => ({ key: q.h.key, view: +q.view.toFixed(3), score: +q.score.toFixed(3) })), rank: k, craft };
  };

  /* ---- the men and their orders ------------------------------------------------------------------------------------- */

  const baseSetup = P.setup;
  P.setup = function (         ) {
    const want = wanted();
    /* the mission's own ground and nothing over or behind either side: a section on foot and a sniper's pair */
    if (want && S.settings) Object.assign(S.settings, { scenario: 'wheat', compactLayout: 'wheat', mode: 'skirmish', drones: 0, armour: 'none', transport: 'none', fireSupport: 'none' });
    /* the woods in leaf, the grass green: a summer's farmland (biomes.js rolls the biome before the layout is known) */
    /* 7.33: and a biome whose look holds on the wheat's day (season.js ranges): a biome left over in the settings from a
       battle the atlas shaped (winter, say) would put snow round standing corn */
    if (want && S.settings) {
      const d0 = this.wheatDay(), b = S.settings.biome;
      const holds = S.seasonBiomeFor ? S.seasonBiomeFor(d0.month, d0.day) : ['woodland', 'summer'];
      if (!b || b === 'auto' || !(b === 'woodland' || b === 'summer') || !holds.includes(b)) S.settings.biome = 'woodland';
    }
    baseSetup.apply(this, arguments);
    if (!want || this.compactLayout !== 'wheat') return;
    const r = stream((Math.imul((this.seed | 0) + 1, 2654435761) ^ (this.operationSeed | 0) ^ 0x3e4a7) >>> 0);
    const day = this.wheatDay();
    const label = day.day + ' ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][day.month - 1];
    this.season = Object.assign({}, this.season || {}, { month: day.month, day: day.day, doy: S.seasonDoy ? S.seasonDoy(day.month, day.day) : undefined, label, name: day.month >= 6 ? 'summer' : 'spring', source: 'wheat', biome: this.biome && this.biome.key });
    this.wheatTrees(r);
    const crop = S.standCropAt ? S.standCropAt('wheat', day) : null;
    const F = WH.field;
    if (crop && this.standsOn) this.standsOn([{ id: 'wheat:field', kind: 'wheat', poly: [[F.x0, F.y0], [F.x1, F.y0], [F.x1, F.y1], [F.x0, F.y1]], height: crop.h, density: crop.stems, diameter: crop.d, leaf: crop.leaf, bend: true, seed: 7307 }]);
    if (this.rebuildFoliage) this.rebuildFoliage();
    this.rebuildSpatial();

    /* the sniper and his number two: the first two of their section, the rest sent away before they are ever seen */
    const red = this.units.filter((u     ) => u.team === 1), blue = this.units.filter((u     ) => u.team === 0);
    const keep = new Set(red.slice(0, 2));
    this.units = this.units.filter((u     ) => u.team !== 1 || keep.has(u));
    this.units.forEach((u     , i        ) => u.id = i);
    for (const q of this.squads || []) q.initial = this.units.filter((u     ) => u.squad === q.key).length;
    if (this.resetCommandNet) this.resetCommandNet();
    const [sniper, number2] = red;
    const dress = (u     , who     ) => { if (who && who !== 'auto' && this.cqbDress && !this.cqbDress.cqbStub) this.cqbDress(u, who); };
    const st = (S.settings && S.settings.wheat) || {};
    const levels = ['INF', 'ELITE'];
    const redWho = st.red && st.red !== 'auto' ? st.red : levels[Math.floor(r() * levels.length)];
    if (sniper) {
      sniper.weapon = 'SNIPER'; sniper.weaponId = null; if (this.ensureWeapon) this.ensureWeapon(sniper);
      sniper.aimFor = 'low'; sniper.wheatRole = 'sniper';
      dress(sniper, redWho);
    }
    if (number2) { number2.wheatRole = 'number two'; dress(number2, redWho); }
    for (const u of blue) dress(u, st.blue);
    const pick = sniper ? this.wheatChooseHide(sniper, r) : null;
    const hide = pick ? pick.hide : WH.hides[0];
    const place = (u     , x        , y        , posture        , face        ) => {
      u.x = x; u.y = y; u.path = []; u.goal = null; u.posture = posture; u.angle = face; u.facing = face;
    };
    /* his firing point is the battle's marksman's (marksmanship.js): he holds it while he is not found and it still
       sees, lying, kneeling or standing as it lets him see, and goes to another when it does not */
    if (sniper) { place(sniper, hide.x, hide.y, hide.posture, Math.PI); sniper.hide = { x: hide.x, y: hide.y }; sniper.hideSince = 0; }
    if (number2) place(number2, hide.x + hide.mate.dx, hide.y + hide.mate.dy, hide.posture, Math.PI);
    /* the section in file on the lane, by the south gate's side of the middle, facing the hedge */
    blue.forEach((u     , i        ) => place(u, WH.lane + (i % 2 ? 1.2 : -1.2), 104 + i * 3.2, 'stand', 0));
    this.rebuildSpatial();
    this.operationLimit = WH.limit;
    this.wheat = {
      day, label, cropH: crop ? crop.h : 0, hide: hide.key, hideLabel: hide.label,
      hideAt: { x: hide.x, y: hide.y }, mateAt: { x: hide.x + hide.mate.dx, y: hide.y + hide.mate.dy }, rated: pick ? pick.rated : [], rank: pick ? pick.rank : 0,
      craft: pick ? pick.craft : null, redWho, blueWho: st.blue || 'army', sniper: sniper ? sniper.id : null, number2: number2 ? number2.id : null,
      section: blue.length ? blue[0].squad : null, firstShotAt: null, firstHit: null, attackAt: null, reachedAt: null, cries: [],
    };
    if (this.log) this.log('A MAN IN THE WHEAT', label + ': the wheat stands ' + (crop ? crop.h.toFixed(2) : '0') + ' m. Their sniper lies ' + hide.label + '.');
  };

  /* A record of every cry and every "man down", for the measures and the drawing (cry.js asks for it). */
  const baseCryLog = P.cryLog;
  P.cryLog = function (           u     , c     ) {
    if (baseCryLog) baseCryLog.apply(this, arguments);
    if (!on(this)) return;
    const W = this.wheat;
    if (W.cries.length < 4000) W.cries.push({ t: +this.time.toFixed(2), id: u.id, team: u.team, kind: c.kind, L1: +(+c.L1).toFixed(1), x: +u.x.toFixed(1), y: +u.y.toFixed(1), about: c.about ?? null, down: !!u.incapacitated });
  };

  /* The orders: Blue goes to look at the farm, and once a round has come at them, takes it; the pair hold the hide,
     facing the field. One task object a side, handed back at every plan. */
  (S.missionHooks ??= []).push(function (           team        ) {
    if (!on(this)) return null;
    const W = this.wheat, yard = WH.yard;
    W.tasks = W.tasks || {};
    if (team === 1) {
      const at = W.hideAt || { x: yard.x, y: yard.y };
      return { type: 'CUSTOM', plan: (t     , free       , picture     , tasks     , why          ) => {
        void t; void picture;
        /* the hide itself, and the place beside it: the drill's own positions (ai-section.js lineSlots) */
        for (const q of free) tasks[q.key] = W.tasks[q.key] || (W.tasks[q.key] = S._newTask('DEFEND', at, { face: { x: 180, y: 120 }, positions: [W.hideAt, W.mateAt], reason: 'Wound and wait' }));
        why.push('Hold the hide; wound the first man and wait for the rest');
      } };
    }
    return { type: 'CUSTOM', plan: (t     , free       , picture     , tasks     , why          ) => {
      void t; void picture;
      const shot = W.firstShotAt != null;
      for (const q of free) {
        const kind = shot ? 'ATTACK' : 'MOVE', was = W.tasks[q.key];
        if (was && was.type === kind) { tasks[q.key] = was; continue; }
        tasks[q.key] = W.tasks[q.key] = S._newTask(kind, { x: yard.x, y: yard.y }, { reason: shot ? 'Take the farm: the shot came from there' : 'Go and look at the farm' });
      }
      why.push(shot ? 'Under fire: take the farm' : 'A look at the farm across the wheat');
    } };
  });

  /* The pair stay with the rifle: no aid tent, no errand off the hide (field-medicine.js finds a spare man to put one up
     among men holding with nothing in view, which is a sniper waiting). */
  for (const name of ['spareMan', 'atThePoint']) {
    const base = P[name];
    if (base) P[name] = function (           u     ) {
      if (on(this) && u && u.wheatRole) return false;
      return base.apply(this, arguments);
    };
  }


  /* The first round: the section knows it is being shot at once a round of theirs cracks or strikes one of them. */
  const baseHit = P.addWound;
  P.addWound = function (           u     , region        , severity        , cause     , energy     , owner     ) {
    const r = baseHit.apply(this, arguments);
    if (on(this) && u && u.team === 0 && this.wheat.firstHit == null) this.wheat.firstHit = { t: +this.time.toFixed(2), id: u.id, region, severity: +(+severity).toFixed(2), x: +u.x.toFixed(1), y: +u.y.toFixed(1) };
    return r;
  };
  const baseCrack = P.crackHeard;
  if (baseCrack) P.crackHeard = function (           v     , shooter     ) {
    const r = baseCrack.apply(this, arguments);
    if (on(this) && v && v.team === 0 && this.wheat.firstShotAt == null) { this.wheat.firstShotAt = +this.time.toFixed(2); if (this.replan) this.replan(0); }
    return r;
  };

  /* ---- the end ------------------------------------------------------------------------------------------------------ */

  const baseResolve = P.resolveObjectives;
  P.resolveObjectives = function (           dt        ) {
    if (!on(this) || this.aftermath) return baseResolve.apply(this, arguments);
    if (this.result) return;
    const W = this.wheat, yard = WH.yard;
    if (W.firstShotAt == null && W.firstHit) W.firstShotAt = W.firstHit.t;
    const blue = this.units.filter((u     ) => u.team === 0 && u.alive && !u.incapacitated);
    const red = this.units.filter((u     ) => u.team === 1 && u.alive && !u.incapacitated);
    const atFarm = blue.filter((u     ) => Math.hypot(u.x - yard.x, u.y - yard.y) < 30);
    if (atFarm.length && W.reachedAt == null) W.reachedAt = +this.time.toFixed(2);
    this.capture = clamp(Math.max(0, ...blue.map((u     ) => (u.x - WH.hedges.west) / (yard.x - WH.hedges.west))), 0, 1);
    if (!red.length && atFarm.length) { this.result = 'VICTORY'; this.endReason = 'The farm is taken and their sniper is down'; return; }
    if (!blue.length) { this.result = 'DEFEAT'; this.endReason = 'Nobody of the section is left on his feet'; return; }
    if (this.time >= (this.operationLimit || WH.limit)) {
      this.result = 'DEFEAT';
      this.endReason = red.length ? 'Out of time: the farm is not taken' + (atFarm.length ? ', their sniper still in it' : '') : 'Out of time: their sniper is down but the farm is not reached';
      return;
    }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

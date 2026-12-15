/* GENERATED from src/country-scale.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* country-scale.ts (The country at scale): a skirmish on ground kilometres wide, laid as a window of a world.

   A skirmish of a kilometre and more used to be the plan of a town district, 120 x 88 m (operations.js), stretched to
   the size asked and grown over block by block (district-gen.js): at 2.6 km a town of 1,843 houses in one corner and
   blocks 500 m a side running out across the fields. Ground that size is not a district. It is country, and the battle
   has country at that size already: The War's world (war-world.js), sixteen kilometres by eleven, with its hills, its
   rivers and their bridges, its woods and marsh, its farms, towns and villages joined by roads; and any square of it can
   be laid into a battle, as the war lays its own fights (war-battle.js localeFor and the war's layout's ground). So a
   skirmish at scale is a window of a world of its own:

     THE WORLD     made from the operation's seed as the war makes its own (W.mapOf), and nothing of a war on it: no
                   armies, no works, no damage, every bridge standing. The battle's own settings say the hour, the
                   weather and the season.
     THE WINDOW    the square of the skirmish's side holding the most of the world's places (a town or a city counts
                   three, a village two, a bridge one) in the field between the start lines, and clear of the world's
                   edge (W.skirmishWindow).
     THE GROUND    laid exactly as a fight of the war is laid on its own ground (LAYOUTS.war.ground): the world's heights,
                   its woods, its fields and hedges, its rivers with their bridges and fords, its roads and its houses.
     OBJECTIVES    the window's places: its towns and villages by name, at their centres, the biggest first; then its
                   bridges; then where its roads cross; then its high ground, by its height ("HILL 112"); three at least.
                   Two of one name are told apart by where they lie ("N. HILL 112", "S. HILL 112"; W. and E.).
     START LINES   the window's west and east sides (bases at CS.edge in from each); each side's squads spread along its
                   own line, its vehicles between them (deploy).
     ITS NAME      (The country's name 7.302) the battle's ground is called what it is, "THE COUNTRY ROUND PRÉERN" after
                   the window's chief place ("OPEN COUNTRY" with none), as the sea, the proving ground and the grown
                   town name theirs. The district's style operations.js drew for its 120 x 88 m plan is still drawn,
                   so the battle's random stream is as it was, and is then replaced, in the battle and in its first
                   log line. The places whose buildings stand in the window are kept with it (countryWorld.places),
                   so what serves them (the power grid, power.js) is laid for what is there.
     THE CLOCK     a fight across kilometres is not over in the nine minutes a district's is: CS.perKm seconds a kilometre
                   of its side (EST: a man walks a kilometre in twelve minutes, and does not walk straight into a town).

   Which battles: a skirmish of CS.from metres and more with no authored ground, scenario or campaign of its own
   (P.groundAtScale); the district generator stands aside for it (district-gen.js districtWanted), and the authored
   maps' installer lays it (compact-maps.js). S.countryScaleModel.on = false lays the stretched district as before.
   Determinism: the world, the window and the objectives draw nothing from the battle's random stream; the deploy's
   search draws from it as the authored maps' own deploy does. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim, W = root.CinderWar;
  if (!SIM || !W) return;
  const S = SIM.Simulation, P = S.prototype, LAYOUTS = S.compactLayouts;
  if (!LAYOUTS || !LAYOUTS.war || !LAYOUTS.war.ground) return;
  const clamp = (v        , a        , b        ) => Math.max(a, Math.min(b, v));
  /* from: the least side laid at scale (m); world: the size of world the window is cut from; edge: a base's distance in
     from its side; margin: the share of the side kept as each side's own ground, where no objective is; rim: metres kept
     clear of the north and south edges; apart: the least distance between two objectives; least/most: how many;
     weights: what each place counts for in choosing the window; perKm: the battle's length a kilometre of its side (s);
     lineRim: the share of a start line's ends left empty */
  const CS = S.countryScaleModel || (S.countryScaleModel = {
    on: true, from: 1000, world: 'small', edge: 14, margin: 0.12, rim: 60, rimShare: 0.1, apart: 160, least: 3, most: 6,
    weights: { city: 3, town: 3, village: 2 }, bridge: 1, perKm: 1200, lineRim: 0.08
  });

  /* Whether this battle's ground is laid at scale. */
  P.groundAtScale = function ()          {
    const set = S.settings || {};
    if (!CS.on || set.compactLayout || set.campaign || set.warBattle || set.district === 'classic') return false;
    if (set.scenario && set.scenario !== 'none') return false;
    if ((this.mode || set.mode || 'skirmish') !== 'skirmish') return false;
    /* (Into contact 7.342) an encounter (encounters.ts) is laid as country at its own size, from 600 m */
    if (S.encounterWanted && S.encounterWanted(set)) return true;
    return Number(set.mapSize) >= CS.from;
  };

  /* The world of a skirmish at scale: the world's map as the war makes it, from the operation's seed, with nothing of a
     war on it. What localeFor reads of a war, and no more. */
  W.skirmishWorld = function (seed        , at      )      {
    const war      = { seed: ((seed >>> 0) ^ 0x51c0de) >>> 0, size: CS.world, time: 12 * 60, weather: { kind: 'CLEAR' },
      units: [], structures: [], people: {} };
    /* (High ground) a placed battle's world is made round its place in the atlas, on the ground there (landform.ts) */
    if (at) war.at = at;
    const map = W.mapOf(war);
    war.towns = map.towns.map((t     ) => ({ id: t.id, damage: 0 }));
    war.bridges = map.bridges.map((b     ) => ({ id: b.id, hp: 100, maxHp: 100 }));
    return war;
  };

  /* (The road out 7.323) A city's edge, as a window of the world: the junction where a place's own road meets the
     motorway, and the square of side `size` laid so that the place is at one side of it and the junction well inside.
     The side is the map edge nearest the way from the junction to the place (the window is square to the world, so the
     place is north, south, east or west of the fight). Along that way the window starts CS.cityEdge.fringe metres inside
     the place's edge, so its last streets are in it; across it, the window is centred halfway between the junction and
     the place, so the road out runs down its middle. Chosen among the motorway's junctions: a city's before a town's or
     a works', one whose place and junction both fit in the window with CS.cityEdge.behind metres behind the junction
     before one that does not, then the nearest to the world's middle. A junction too far from its place to fit has the
     window laid from the junction instead (the place is then beyond the edge, and what comes from it comes in there).
     Everything returned is in the world's metres; LAYOUTS.country hands it on in the window's (sim.countryWorld.edge). */
  CS.cityEdge = CS.cityEdge || { fringe: 400, behind: 500 };
  W.cityEdgeOf = function (map     , size        )      {
    const M = W.motorwayOf ? W.motorwayOf(map) : null;
    if (!M || !M.junctions || !M.junctions.length) return null;
    const CE = CS.cityEdge, half = size / 2;
    let best      = null;
    for (const J of M.junctions) {
      const t = map.towns.find((q     ) => q.name === J.place);
      if (!t) continue;
      const dx = t.x - J.x, dy = t.y - J.y, ns = Math.abs(dy) >= Math.abs(dx);
      const side = ns ? (dy < 0 ? 'north' : 'south') : (dx < 0 ? 'west' : 'east');
      /* along the way: from the place's edge to the junction, measured square to the window's side */
      const gap = (ns ? Math.abs(dy) : Math.abs(dx)) - t.radius;
      const fits = gap > 0 && CE.fringe + gap + CE.behind <= size;
      const rank = (t.kind === 'city' ? 0 : 2) + (fits ? 0 : 1), off = Math.abs(J.x - map.w / 2);
      if (best && (rank > best.rank || rank === best.rank && off >= best.off)) continue;
      /* towards the place along the side's own axis: -1 north or west, +1 south or east */
      const sgn = side === 'north' || side === 'west' ? -1 : 1;
      /* the window's edge on the place's side, along the axis: inside the place by the fringe where it fits, else as far
         towards the place as leaves `behind` at the junction's back */
      const jAx = ns ? J.y : J.x, tAx = ns ? t.y : t.x;
      const edgeAx = fits ? tAx - sgn * (t.radius - CE.fringe) : jAx + sgn * (size - CE.behind);
      const cAx = edgeAx - sgn * half, cLat = ((ns ? J.x : J.y) + (ns ? t.x : t.y)) / 2;
      best = { rank, off, side, city: t.name, kind: t.kind, fits,
        x: clamp(ns ? cLat : cAx, half, map.w - half), y: clamp(ns ? cAx : cLat, half, map.h - half),
        junction: { x: J.x, y: J.y }, place: { x: t.x, y: t.y, r: t.radius } };
    }
    return best;
  };

  /* Where in that world the fight is: the square of side `size` with the most of the world's places in its field (a
     place counts if its centre is inside the square, CS.margin of the side in from its west and east edges and CS.rim
     from its north and south; the objectives keep CS.rimShare of the side from those, below). The squares tried are each place's own and the one halfway between every two places
     that can share one, each moved in to clear the world's edge; the first of the best wins, so a seed is one field.
     The field is the objectives' own (below), so the places that chose the window are the ones fought for. */
  W.skirmishWindow = function (war     , size        )      {
    const map = W.mapOf(war), half = size / 2, side = half - size * CS.margin, rim = half - Math.max(CS.rim, size * CS.rimShare);
    const places        = [];
    for (const t of map.towns) places.push({ x: t.x, y: t.y, w: CS.weights[t.kind] || 2, name: t.name });
    for (const b of map.bridges) places.push({ x: b.x, y: b.y, w: CS.bridge, name: null });
    /* (High ground) a placed battle is fought where the atlas puts it, the world's middle (landform.ts makes the world
       round it), whatever stands there: in the hills that may be no town at all. The places in its square are its
       objectives as before. */
    /* (The motorway) a skirmish asked for on the motorway (settings.groundPlace 'motorway') is fought at its junction
       nearest the world's middle (a placed battle's world is made round its place, which is that middle), a place to see
       it and drive it */
    const want = S.settings && S.settings.groundPlace;
    /* (and a place of the world given as its point, { x, y } in the world's metres: the window centred on it) */
    if (want && typeof want === 'object' && want.x === +want.x && want.y === +want.y)
      return { x: clamp(want.x, half, map.w - half), y: clamp(want.y, half, map.h - half), score: 0, name: want.name || null };
    /* (The ring 7.89) on the ring (settings.groundPlace 'ring'): the window round the city of the world's first ring (the
       westernmost), its middle the city's, so a window of 3 km and more holds the whole of it */
    if (want === 'ring' && W.ringsOf) {
      const Rg = W.ringsOf(map)[0];
      if (Rg) return { x: clamp(Rg.centre.x, half, map.w - half), y: clamp(Rg.centre.y, half, map.h - half), score: 0, name: Rg.city + ' ring' };
    }
    /* (The road out 7.323) at a city's edge (settings.groundPlace 'cityedge'): the window that holds the near fringe of a
       city, the country its road crosses on the way out, and the junction where that road meets the motorway */
    if (want === 'cityedge') {
      const E = W.cityEdgeOf(map, size);
      if (E) return { x: E.x, y: E.y, score: 0, name: E.city, edge: E };
    }
    if (want === 'motorway' && W.motorwayOf) {
      const M = W.motorwayOf(map);
      if (M) {
        const J = M.junctions.slice().sort((a     , b     ) => Math.abs(a.x - map.w / 2) - Math.abs(b.x - map.w / 2))[0];
        const p = J || { x: M.line[M.line.length >> 1][0], y: M.line[M.line.length >> 1][1], place: null };
        return { x: clamp(p.x, half, map.w - half), y: clamp(p.y, half, map.h - half), score: 0, name: p.place ? p.place + ' junction' : 'the motorway' };
      }
    }
    const tries        = war.at ? [{ x: map.w / 2, y: map.h / 2 }] : places.slice();
    if (!war.at) for (let i = 0; i < places.length; i++) for (let j = i + 1; j < places.length; j++) {
      const a = places[i], b = places[j];
      if (Math.abs(a.x - b.x) < 2 * side && Math.abs(a.y - b.y) < 2 * rim) tries.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    }
    let best      = null;
    for (const c of tries) {
      const x = clamp(c.x, half, map.w - half), y = clamp(c.y, half, map.h - half);
      let s = 0, name = null, top = 0;
      for (const p of places) if (Math.abs(p.x - x) < side && Math.abs(p.y - y) < rim) { s += p.w; if (p.name && p.w > top) { top = p.w; name = p.name; } }
      if (!best || s > best.score) best = { x, y, score: s, name };
    }
    return best || { x: map.w / 2, y: map.h / 2, score: 0, name: null };
  };

  /* The objectives: the places of the window in its field, as above, at least CS.apart from each other. */
  function objectives(sim     , L     , war     , size        )        {
    const map = W.mapOf(war), lo = size * CS.margin, hi = size - lo, rim = Math.max(CS.rim, size * CS.rimShare), out        = [];
    const inField = (x        , y        ) => x > lo && x < hi && y > rim && y < size - rim;
    const room = (x        , y        , apart        ) => out.every((o     ) => Math.hypot(o.x - x, o.y - y) >= apart);
    const add = (name        , x        , y        , kind        , apart         ) => {
      if (out.length < CS.most && inField(x, y) && room(x, y, apart || CS.apart)) out.push({ name: name.slice(0, 22), x: Math.round(x), y: Math.round(y), kind });
    };
    /* a town's objective is its square (W.townPlan: its main streets may stand on a road a little off its middle) */
    const squares = new Map((L.squares || []).map((q     ) => [q.id, q]));
    const towns = map.towns.map((t     ) => { const q      = squares.get(t.id); return { t, x: q ? q.x : t.x - L.x0, y: q ? q.y : t.y - L.y0 }; })
      .sort((a     , b     ) => b.t.radius - a.t.radius || a.t.id - b.t.id);
    for (const p of towns) add(p.t.name.toUpperCase(), p.x, p.y, p.t.kind);
    /* a river's bridges by its name, north first (two or more that are objectives are told apart at the end) */
    for (const rv of L.rivers || []) {
      const name = ((rv.name || 'the river').replace(/^the /, '') + ' bridge').toUpperCase();
      for (const b of (rv.bridges || []).filter((b     ) => inField(b.x, b.y)).sort((a     , b     ) => a.y - b.y)) add(name, b.x, b.y, 'bridge');
    }
    /* where its roads cross: a corner of the roads with three ways or more out of it (two roads that share a stretch
       share its corners, and a corner with two ways out is only a bend) */
    const ways = new Map();
    const key = (p     ) => Math.round(p.x) + ',' + Math.round(p.y);
    for (const rd of L.roads || []) rd.points.forEach((p     , i        ) => {
      let s = ways.get(key(p)); if (!s) ways.set(key(p), s = { p, out: new Set() });
      if (i > 0) s.out.add(key(rd.points[i - 1])); if (i + 1 < rd.points.length) s.out.add(key(rd.points[i + 1]));
    });
    for (const s of ways.values()) if (s.out.size >= 3) add('CROSSROADS', s.p.x, s.p.y, 'crossroads');
    /* the high ground: the highest of every 40 m in the middle half of the field (a hill by one side's start line is
       that side's already), then the next highest a quarter of the side from every other objective (one broad top is
       one hill) */
    if (out.length < CS.least) {
      const hills        = [];
      for (let y = rim; y <= size - rim; y += 40) for (let x = size * 0.25; x <= size * 0.75; x += 40) hills.push({ x, y, h: sim.heightAt(x, y) });
      hills.sort((a     , b     ) => b.h - a.h || a.y - b.y || a.x - b.x);
      for (const p of hills) { if (out.length >= CS.least) break; add('HILL ' + Math.round((L.datum || 0) + p.h), p.x, p.y, 'hill', Math.max(CS.apart, size / 4)); }
    }
    /* Every objective is called by its name (the mission card, the brief, the plan's reports, the radio), and two of one
       name are two places nobody can tell apart: two bridges on one river, two crossroads, two hills of one height (a
       hill takes its spot height, as on a map). They are told apart as the map's names would be, by where they lie
       from each other: north and south, or west and east, whichever way they are spread the more; a third between
       them is MID; four or more are numbered that way. */
    const named = new Map               ();
    for (const o of out) { const g = named.get(o.name); if (g) g.push(o); else named.set(o.name, [o]); }
    for (const [name, g] of named) {
      if (g.length < 2) continue;
      const spread = (f                    )         => Math.max(...g.map(f)) - Math.min(...g.map(f));
      const ns = spread((o) => o.y) >= spread((o) => o.x);   // y runs south
      g.sort((a     , b     ) => (ns ? a.y - b.y || a.x - b.x : a.x - b.x || a.y - b.y));
      const tell = g.length === 2 ? (ns ? ['N. ', 'S. '] : ['W. ', 'E. ']) : g.length === 3 ? (ns ? ['N. ', 'MID ', 'S. '] : ['W. ', 'MID ', 'E. ']) : null;
      g.forEach((o     , k        ) => { o.name = tell ? (tell[k] + name).slice(0, 22) : name.slice(0, 21 - String(k + 1).length) + ' ' + (k + 1); });
    }
    if (!out.length) out.push({ name: 'THE CENTRE', x: size / 2, y: size / 2, kind: 'centre' });
    return out;
  }

  /* Ground a man or a vehicle can stand on: nothing solid there and no water over his boots. */
  /* (High ground) a vehicle is set down where it can stand whichever way it faces: ground no steeper across its length
     than a side slope it can hold (EST: 30 %, about 17 degrees, the side slope military vehicles are rated for, where
     they climb 60 %). On the mountains a start line can lie across a 25 degree hillside. */
  const VEH_GRADE = 0.3;
  const gradeAt = (sim     , x        , y        , r        ) => {
    const gx = (sim.heightAt(x + r, y) - sim.heightAt(x - r, y)) / (2 * r), gy = (sim.heightAt(x, y + r) - sim.heightAt(x, y - r)) / (2 * r);
    return Math.sqrt(gx * gx + gy * gy);
  };
  /* (Footing 7.282) and a man where his feet hold him standing (steep.ts S.canStandAt): not on a crag's face or a glazed
     slope, so neither a start line nor an objective is laid there */
  const standable = (sim     , x        , y        , r        , vehicle          ) =>
    !sim.blocked(x, y, r, vehicle) && !(sim.waterDepth && sim.waterDepth(x, y) > 0.3) && !(vehicle && gradeAt(sim, x, y, r) > VEH_GRADE) &&
    !(!vehicle && S.canStandAt && !S.canStandAt(sim, x, y));
  /* The nearest standable place to (x, y), searched outward ring by ring (step m, out to reach m). */
  function nearestStand(sim     , x        , y        , r        , vehicle         , step        , reach        )      {
    const w = sim.map.w, h = sim.map.h, inside = (px        , py        ) => px > 3 && py > 3 && px < w - 3 && py < h - 3;
    if (inside(x, y) && standable(sim, x, y, r, vehicle)) return { x, y };
    for (let d = step; d <= reach; d += step) {
      const n = Math.max(8, Math.round(2 * Math.PI * d / step));
      for (let k = 0; k < n; k++) {
        const a = 2 * Math.PI * k / n, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
        if (inside(px, py) && standable(sim, px, py, r, vehicle)) return { x: px, y: py };
      }
    }
    return null;
  }

  /* Each side along its own start line: its squads spread from end to end (the line's ends, CS.lineRim of it, left
     empty), each squad two abreast; its vehicles between the squads, a little behind the line. Every man and vehicle
     where he can stand, the nearest such place to his own (after the trees are grown as well: below). */
  function deploy(sim     ) {
    /* (Into contact 7.342) an encounter places its own groups where its situation is (encounters.ts) */
    if (sim.encounter && S.encounterDeploy) { S.encounterDeploy(sim, nearestStand); return; }
    const size = sim.map.w, y0 = size * CS.lineRim, y1 = size - y0;
    for (const s of sim.sectors) { const p = nearestStand(sim, s.x, s.y, 1.2, false, 3, 60); if (p) { s.x = Math.round(p.x); s.y = Math.round(p.y); } }
    for (const team of [0, 1]) {
      const x0 = sim.bases[team], back = x0 < size / 2 ? -1 : 1;
      const vs = sim.vehicles.filter((v     ) => v.team === team);
      vs.forEach((v     , j        ) => {
        const y = y0 + (y1 - y0) * (j + 1) / (vs.length + 1);
        const p = nearestStand(sim, x0 + back * 4, y, Math.max(v.w || 5, v.d || 3) / 2 + 1, true, 4, 200) || { x: x0, y };
        v.x = p.x; v.y = p.y; v.path = []; v.angle = back < 0 ? 0 : Math.PI; v.turretAngle = v.angle;
      });
      const squads = sim.squads.filter((s     ) => s.team === team);
      squads.forEach((squad     , k        ) => {
        const y = y0 + (y1 - y0) * (k + 0.5) / squads.length;
        sim.units.filter((u     ) => u.squad === squad.key).forEach((u     , i        ) => {
          const p = nearestStand(sim, x0 - back * (i % 2) * 1.2, y + Math.floor(i / 2) * 1.4 - 2, 0.35, false, 1.5, 120) || { x: x0, y };
          u.x = p.x; u.y = p.y; u.path = []; u.goal = null; u.angle = back < 0 ? 0 : Math.PI;
        });
      });
    }
  }

  /* (The country's name 7.302) The places with buildings in the window: each town, village or city by its kind, with how
     many of its buildings stand in the window and how many of those are ruined (the window's lots, war-battle.js
     localeFor; a lot's town is its place's kind). A place whose buildings all lie outside the window is not here. */
  function placesOf(L     )        {
    const by = new Map             ();
    for (const lot of L.lots || []) {
      const kind = lot.town || 'village', p = by.get(kind) || { kind, size: kind === 'city' ? 3 : kind === 'town' ? 2 : 1, buildings: 0, ruined: 0 };
      p.buildings++; if (lot.ruined) p.ruined++; by.set(kind, p);
    }
    return [...by.values()].sort((a, b) => b.size - a.size);
  }
  /* (Live wires 7.305) the same for any of the war's windows: a fight of the war's on its own ground (power.ts) */
  S.placesOfLocale = (L     ) => (L && L.lots ? placesOf(L) : null);
  /* The battle's ground named, and its first log line with it (written by operations.js's setup before any layout). */
  function named(sim     , place               ) {
    const was = sim.mapStyle, now = place ? 'THE COUNTRY ROUND ' + String(place).toUpperCase() : 'OPEN COUNTRY';
    sim.mapStyle = now;
    const first = (sim.events || []).find((e     ) => e.title === 'NEW OPERATION');
    if (first && was && String(first.body).startsWith(was + ' · ')) first.body = now + first.body.slice(was.length);
  }

  LAYOUTS.country = {
    key: 'country', label: 'The country', hidden: true,
    get w() { return Math.round(Number(S.settings && S.settings.mapSize) || CS.from); },
    get h() { return Math.round(Number(S.settings && S.settings.mapSize) || CS.from); },
    squads: Infinity, men: Infinity, vehicles: Infinity,
    note: 'A skirmish on country kilometres across, a window of a world of its own.',
    limit(sim     ) { return Math.round(CS.perKm * sim.map.w / 1000); },
    deploy,
    build(sim     , a     ) {
      /* (High ground) the battle's place in the atlas, where it has one on a sheet (atlas-battle.ts hands it over before
         anything sets up): the world is made round it */
      const wh = sim.atlas && sim.atlas.where, at = wh && wh.sheet && wh.x != null && wh.y != null ? { sheet: wh.sheet, x: wh.x, y: wh.y } : null;
      const size = sim.map.w, war = W.skirmishWorld(sim.operationSeed || sim.seed || 1, at);
      /* (Into contact 7.342) an encounter's window is laid round its situation, found on this world (encounters.ts) */
      const plan = S.encounterPlan ? S.encounterPlan(sim, war, size) : null;
      const c = plan ? plan.window : W.skirmishWindow(war, size);
      const e = { id: 'skirmish', x: c.x, y: c.y, attacker: 0, kind: 'meeting', place: c.name || 'the country', sides: [{ units: [] }, { units: [] }] };
      /* (The motorway) the battle's year, so a battle dated before the motorway was built has none */
      const year = sim.atlas && sim.atlas.when && sim.atlas.when.y > 0 ? sim.atlas.when.y : null;
      const L = W.localeFor(war, e, { size, year });
      LAYOUTS.war.ground(sim, a, L);
      sim.countryWorld = { seed: war.seed, size: war.size, x0: L.x0, y0: L.y0, place: c.name, score: c.score, at: war.at || null, places: placesOf(L) };
      /* (The road out 7.323) a city's edge, in the window's own metres */
      if (c.edge) {
        const E = c.edge, w = (p     ) => ({ x: p.x - L.x0, y: p.y - L.y0 });
        sim.countryWorld.edge = { side: E.side, city: E.city, kind: E.kind, fits: E.fits, junction: w(E.junction), place: { ...w(E.place), r: E.place.r } };
      }
      named(sim, c.name);
      /* (Into contact 7.342) its objectives and each side's own edge; the window's places when it names none */
      if (plan) { const laid = S.encounterLaid(sim, plan, L, size); return { sectors: laid.sectors || objectives(sim, L, war, size), bases: laid.bases }; }
      return { sectors: objectives(sim, L, war, size), bases: [CS.edge, size - CS.edge] };
    }
  };

  /* After the trees are grown (trees.js plants a world's woods where the ground has room, and not round the men, who
     find their own room among the trees): anyone a trunk now stands on, and any objective, is moved to the nearest place
     he can stand. (Set down 7.77.1) Named, so that what lays the ground after setup can ask it again of the ground as it
     then is: the snow (snow.ts) lies in drifts and banks a vehicle cannot stand across. */
  P.standAgain = function (         ) {
    if (this.compactLayout !== 'country') return;
    for (const v of this.vehicles || []) {
      const p = nearestStand(this, v.x, v.y, Math.max(v.w || 5, v.d || 3) / 2 + 1, true, 4, 200);
      if (p && (p.x !== v.x || p.y !== v.y)) { v.x = p.x; v.y = p.y; }
    }
    for (const u of this.units) {
      if (!u.alive) continue;
      const p = nearestStand(this, u.x, u.y, 0.35, false, 1, 60);
      if (p && (p.x !== u.x || p.y !== u.y)) { u.x = p.x; u.y = p.y; u.path = []; }
    }
    for (const s of this.sectors) { const p = nearestStand(this, s.x, s.y, 1.2, false, 3, 60); if (p) { s.x = Math.round(p.x); s.y = Math.round(p.y); } }
    this.rebuildSpatial();
  };
  const baseSetup = P.setup;
  P.setup = function (...args       ) {
    const r = baseSetup.apply(this, args);
    this.standAgain();
    return r;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

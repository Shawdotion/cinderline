/* GENERATED from src/encounters.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* encounters.ts (Into contact 7.342): battles that open with the two sides already close, on the country's own ground.

   Every skirmish of the opening draw (random-start.ts) put its two sides on start lines along the west and east edges of
   its window (country-scale.ts deploy), one to three kilometres apart: on a 3 km night raid (seed 3) the nearest men of
   the two sides were 2,969 m apart, and a section bounding by halves covers a kilometre in a quarter of an hour. Fights
   are not only met that way. A patrol meets a patrol in a wood; a company comes over its ridge and finds the enemy
   coming over the one across the valley; an attack goes in with a wood on its flank; a village is held against men who
   are already at the hedge 300 m out. So an encounter is a situation found on the world's own ground, and the window
   laid round it:

     IN THE TREES      two patrols sent into one wood from opposite sides to search it, some 240-360 m apart among
                       the trees; neither knows the other is there
     TWO RIDGES        each side just behind its own crest, a valley 900-1,300 m wide between them; both crests and
                       the valley's low ground the objectives, each side's own crest its own already
     OVER THE CREST    one hill, and each side 280 m down its own slope of it, out of sight of the other until one of
                       them is on top
     THROUGH THE WOOD  a village or a rise held, open ground in front of it and a wood on its flank; the attacker has a
                       section out in front and the rest already in the wood, 150-320 m from the position
     THE HAMLET        a village held by two or three sections, the attackers formed up 300 m out
     THE CROSSING      a bridge or a crossroads both sides are sent to take, each 280-460 m from it along its road
     THE AMBUSH        a patrol walking a road past a wood where the other side lies in wait, 50-150 m off the road

   What it is made of is the battle's own: the world's 100 m squares (war-world.ts: cover, heights, towns, roads, bridges,
   rivers) and the wood's edge as the battle lays it (war-battle.ts W.woodAt); the country window (country-scale.ts),
   laid round the situation instead of round the most places; the battle's own sections, sized per side as any skirmish's
   (machines-era.ts squadsBlue/squadsRed); the company commander's missions (ai-company.ts: SEIZE, or DEFEND from named
   positions) and his own planning, which chooses the flank the enemy sees least of; and what a side found out before
   the battle, put on its picture as the landing's reconnaissance is (landing.ts revealDefence). Nothing here decides
   what happens after the first step: where the men are, what they are told and what they know, and the rest is theirs.

   How a place is found: every square of the world's within reach (near the world's middle for a battle the atlas has
   placed, EM.near; anywhere else) is tried with each way of facing across the window (west-east and up to 45 degrees
   off it, so each side's rear is its own edge, as the battle's bases are), and scored by what the situation needs
   (below, each finder). The best is taken, the first of equals: a seed is one place. A situation the world cannot give
   near enough is tried as the next kind, and failing all, the sides start 450 m apart in the middle of the window.

   Settings: `settings.encounter = { kind, A? }` (A: the side with the situation's active part, the attacker or the
   ambush; omitted, drawn from the seed). Any skirmish with no scenario, authored ground or campaign of its own takes
   it, at any size of 600 m and more. Determinism: the search reads the world and nothing else; the placing draws
   nothing from the battle's random stream. S.encounterModel.on = false: no encounter is laid. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim, W = root.CinderWar;
  if (!SIM || !W || !W.COVER) return;
  const S = SIM.Simulation, P = S.prototype, COVER = W.COVER;
  const clamp = (v        , a        , b        ) => Math.max(a, Math.min(b, v));
  const hyp = Math.hypot;

  /* near: how far from a placed world's middle a situation may be found (m); margin: a situation's points kept this far
     inside its window; least: the smallest window an encounter is laid on (m). Each kind's distances in metres. */
  const EM = S.encounterModel || (S.encounterModel = {
    on: true, near: 2500, margin: 70, least: 600,
    wood: { half: [120, 180], inside: 30, width: 60 },
    ridges: { apart: [900, 1000, 1100, 1200, 1300], rise: 8, back: 20 },
    crest: { out: 280, fall: 6 },
    flank: { fix: 350, wood: [150, 320], need: 4 },
    hamlet: { out: 300 },
    crossing: { out: [280, 460] },
    /* (the patrol's start to its objective, 340 + 220 m, fits an 800 m window inside its margins on a road running
       along either axis; 340 + 340 did only on a diagonal one, and the country round Fenwell had none) */
    ambush: { back: 340, beyond: 220, edge: [50, 150] },
    meeting: { apart: 450 }
  });
  const KINDS = ['wood', 'ridges', 'crest', 'flank', 'hamlet', 'crossing', 'ambush'];
  /* the kinds tried next when the world cannot give the one asked for, the most like it first */
  const LIKE      = { wood: ['ambush'], ridges: ['crest'], crest: ['ridges'], flank: ['hamlet'], hamlet: ['flank'], crossing: [], ambush: ['wood'] };
  /* What each is called, on the card, in the log and on the setup screen (random-start.ts reads these). */
  S.encounterKinds = S.encounterKinds || {
    wood: { title: 'Patrols meet in a wood', short: 'In the trees' },
    ridges: { title: 'Two ridges and the valley between', short: 'Two ridges' },
    crest: { title: 'Up either side of one hill', short: 'Over the crest' },
    flank: { title: 'A flank through the wood', short: 'Through the wood' },
    hamlet: { title: 'An attack on a hamlet', short: 'The hamlet' },
    crossing: { title: 'The race for the crossing', short: 'The crossing' },
    ambush: { title: 'An ambush on the road', short: 'The ambush' },
    meeting: { title: 'A meeting in the open', short: 'In the open' }
  };
  /* Each way of facing across the window, west to east: a side's rear is its own edge. */
  const AXES = [[1, 0], [0.924, 0.383], [0.924, -0.383], [0.707, 0.707], [0.707, -0.707]];

  /* ---- the world, as the battle will lay it ------------------------------------------------------------------- */
  function worldOf(war     )      {
    const map = W.mapOf(war), R = map.cell, seed = (war.seed ^ 0x3d00d) >>> 0;
    const ix = (x        ) => clamp(Math.floor(x / R), 0, map.gw - 1), iy = (y        ) => clamp(Math.floor(y / R), 0, map.gh - 1);
    const cover = (x        , y        ) => map.cover[map.idx(ix(x), iy(y))];
    const forestAt = (cx        , cy        ) => cx >= 0 && cy >= 0 && cx < map.gw && cy < map.gh && map.cover[map.idx(cx, cy)] === COVER.FOREST ? 1 : 0;
    const WM = W.woodModel;
    /* How far into a wood a place is, as the battle lays the wood's edge (W.woodAt: the blend of the four squares round
       it and the ground's noise, less a half; above nought is in the wood, a tenth some ten metres in). */
    const wood = (x        , y        ) => {
      const cx = Math.floor(x / R), cy = Math.floor(y / R);
      if (!(WM && WM.on && W.woodAt)) return forestAt(cx, cy) ? 0.2 : -1;
      const ind           = [];
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) ind.push(forestAt(cx + dx, cy + dy));
      if (!ind.some((v) => v)) return -1;
      return W.woodAt({ x0: 0, y0: 0, cx, cy, R, ind, seed }, x, y);
    };
    const wet = (x        , y        ) => {
      const c = cover(x, y);
      return c === COVER.WATER || c === COVER.MARSH || !!(map.river && map.river[map.idx(ix(x), iy(y))]);
    };
    const town = (x        , y        ) => cover(x, y) === COVER.TOWN;
    /* open: a field, farmland or rough ground, and not inside a wood's edge */
    const open = (x        , y        ) => { const c = cover(x, y); return (c === COVER.FIELD || c === COVER.FARM || c === COVER.ROUGH) && wood(x, y) <= 0; };
    const road = (x        , y        ) => !!(map.road && map.road[map.idx(ix(x), iy(y))]);
    const h = (x        , y        ) => map.hAt(x, y);
    /* the nearest of the world's places to a point */
    const nearest = (x        , y        ) => {
      let best      = null, bd = Infinity;
      for (const t of map.towns) { const d = hyp(t.x - x, t.y - y); if (d < bd) { bd = d; best = t; } }
      return best;
    };
    return { map, R, cover, wood, wet, town, open, road, h, nearest };
  }
  /* The squares tried: the world's within reach, at their centres. A placed world (the atlas made it round its place)
     is searched within EM.near of its middle, where its battle is; `wide`, the whole of it. */
  function area(G     , size        , wide          )      {
    const m = G.map, half = size / 2, out = { x0: half, x1: m.w - half, y0: half, y1: m.h - half };
    if (m.at && !wide) {
      out.x0 = Math.max(out.x0, m.w / 2 - EM.near); out.x1 = Math.min(out.x1, m.w / 2 + EM.near);
      out.y0 = Math.max(out.y0, m.h / 2 - EM.near); out.y1 = Math.min(out.y1, m.h / 2 + EM.near);
    }
    return out;
  }
  function eachSquare(G     , A     , f                                ) {
    const R = G.R;
    for (let y = Math.floor(A.y0 / R) * R + R / 2; y <= A.y1; y += R) for (let x = Math.floor(A.x0 / R) * R + R / 2; x <= A.x1; x += R) {
      if (x < A.x0 || y < A.y0) continue;
      f(x, y);
    }
  }
  /* How far from (x, y) one can go along (ux, uy) and stay where `ok` holds, in steps of `step`, to `most`. */
  const run = (ok                                   , x        , y        , ux        , uy        , step        , most        ) => {
    let d = 0;
    while (d < most && ok(x + ux * (d + step), y + uy * (d + step))) d += step;
    return d;
  };
  /* How many of n points on the line from a to b are wet: water across a meeting is no meeting on foot. */
  const wetOn = (G     , ax        , ay        , bx        , by        , n = 12) => {
    let k = 0;
    for (let i = 1; i < n; i++) { const t = i / n; if (G.wet(ax + (bx - ax) * t, ay + (by - ay) * t)) k++; }
    return k;
  };
  /* Whether every point fits in a window of `size` centred on their middle, EM.margin inside its edges. */
  function fits(pts            , size        )          {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    return Math.max(...xs) - Math.min(...xs) <= size - 2 * EM.margin && Math.max(...ys) - Math.min(...ys) <= size - 2 * EM.margin;
  }

  /* ---- the finders: each the best place of its kind, in the world's metres, or null ---------------------------- */

  /* IN THE TREES. A square well inside a wood, with wood running at least `half` + `inside` metres each way along the
     axis (the two patrols are 2 x half apart, each `inside` metres within the edge), and at least `width` across it (a
     wood, not a belt of trees). Score: the room along the axis, then across it. */
  function findWood(G     , A     , size        )      {
    const K = EM.wood, inWood = (x        , y        ) => G.wood(x, y) > 0;
    let best      = null;
    eachSquare(G, A, (x, y) => {
      if (G.wood(x, y) <= 0.1) return;
      for (const [ux, uy] of AXES) {
        const a = run(inWood, x, y, -ux, -uy, 10, K.half[1] + K.inside + 40), b = run(inWood, x, y, ux, uy, 10, K.half[1] + K.inside + 40);
        const half = Math.min(a, b) - K.inside;
        if (half < K.half[0]) continue;
        const c = run(inWood, x, y, -uy, ux, 10, 150), d = run(inWood, x, y, uy, -ux, 10, 150);
        if (Math.min(c, d) < K.width) continue;
        const hh = Math.min(half, K.half[1]);
        if (wetOn(G, x - ux * hh, y - uy * hh, x + ux * hh, y + uy * hh)) continue;
        if (!fits([[x - ux * hh, y - uy * hh], [x + ux * hh, y + uy * hh]], size)) continue;
        const score = hh + 0.4 * Math.min(c, d, 150);
        if (!best || score > best.score) best = { score, x, y, ux, uy, half: hh };
      }
    });
    if (!best) return null;
    const { x, y, ux, uy, half } = best, t = G.nearest(x, y);
    const name = ((t ? t.name : 'the') + ' wood').toUpperCase();
    return {
      kind: 'wood', score: best.score, name, place: t && t.name,
      groups: [
        { side: 'west', x: x - ux * half, y: y - uy * half, fx: x, fy: y, all: true, front: 60, role: 'patrol' },
        { side: 'east', x: x + ux * half, y: y + uy * half, fx: x, fy: y, all: true, front: 60, role: 'patrol' }],
      objectives: [{ name, x, y, kind: 'wood' }],
      line: 'two patrols ' + Math.round(2 * half) + ' m apart in ' + (t ? t.name + ' wood' : 'a wood')
    };
  }

  /* TWO RIDGES. Two crests `apart` metres apart along the axis with lower ground between: the rise is how far the lower
     crest stands above the lowest point of the ground between them (the middle 70 % of the line), at least `rise`; each
     is a crest, the ground beyond it no higher (so each side has a reverse slope at its back); no water between. Each
     side starts `back` metres behind its own crest. Score: the rise (to 40 m), the open share of the ground between,
     less half the difference of the two crests, less two for every 100 m past the nearest span (the nearer the sooner). The country's hills stand a kilometre or two apart (war-world.ts: its
     broad shape at 6.5 km, its ridges a wave some 2 km long): across 500 m no valley anywhere in a world is 4 m deep,
     and two crests 8 m over the ground between them are 1,000 to 1,300 m apart (seeds 2 and 7, measured). */
  function findRidges(G     , A     , size        )      {
    const K = EM.ridges;
    let best      = null;
    eachSquare(G, A, (ax, ay) => {
      if (G.wet(ax, ay) || G.town(ax, ay)) return;
      const ha = G.h(ax, ay);
      for (const [ux, uy] of AXES) {
        if (G.h(ax - ux * 80, ay - uy * 80) > ha + 2) continue;
        for (const k of K.apart) {
          if (k + 2 * K.back > size - 2 * EM.margin) continue;
          const bx = ax + ux * k, by = ay + uy * k;
          if (bx > A.x1 + 200 || by < A.y0 - 200 || by > A.y1 + 200) continue;
          if (G.wet(bx, by) || G.town(bx, by)) continue;
          const hb = G.h(bx, by);
          if (G.h(bx + ux * 80, by + uy * 80) > hb + 2) continue;
          let floor = Infinity, fx = 0, fy = 0, opens = 0, n = 0;
          for (let t = 0.15; t <= 0.851; t += 50 / k) {
            const px = ax + (bx - ax) * t, py = ay + (by - ay) * t, hp = G.h(px, py);
            if (hp < floor) { floor = hp; fx = px; fy = py; }
            if (G.open(px, py)) opens++;
            n++;
          }
          const rise = Math.min(ha, hb) - floor;
          if (rise < K.rise) continue;
          if (wetOn(G, ax, ay, bx, by, 16)) continue;
          if (!fits([[ax - ux * K.back, ay - uy * K.back], [bx + ux * K.back, by + uy * K.back]], size)) continue;
          const score = Math.min(rise, 40) + 10 * opens / Math.max(1, n) - 0.5 * Math.abs(ha - hb) - 2 * (k - K.apart[0]) / 100;
          if (!best || score > best.score) best = { score, ax, ay, bx, by, ux, uy, fx, fy, rise, k };
        }
      }
    });
    if (!best) return null;
    const { ax, ay, bx, by, ux, uy, fx, fy } = best, back = EM.ridges.back;
    const t = G.nearest(fx, fy), there = t && hyp(t.x - fx, t.y - fy) < (t.radius || 200) ? t.name.toUpperCase() : 'THE VALLEY';
    return {
      kind: 'ridges', score: best.score, place: t && t.name,
      groups: [
        { side: 'west', x: ax - ux * back, y: ay - uy * back, fx, fy, all: true, front: 140, role: 'company' },
        { side: 'east', x: bx + ux * back, y: by + uy * back, fx, fy, all: true, front: 140, role: 'company' }],
      objectives: [
        { name: 'HILL', hill: true, x: ax, y: ay, kind: 'hill', owner: 'west' },
        { name: there, x: fx, y: fy, kind: 'valley', weight: 1.3 },
        { name: 'HILL', hill: true, x: bx, y: by, kind: 'hill', owner: 'east' }],
      line: 'two crests ' + best.k + ' m apart, the valley between them ' + Math.round(best.rise) + ' m below the lower'
    };
  }

  /* OVER THE CREST. One ridge, and both sides climbing it from either side: a square whose ground falls away along the
     axis both ways, at least `fall` metres by `out` metres out and lower at every 100 m on the way down (a crest, not a
     shelf), and the two sides `out` metres down its two slopes, out of each other's sight until one of them is on top.
     Score: the lesser fall (to 30 m), the open ground on the top, the slopes' evenness. */
  function findCrest(G     , A     , size        )      {
    const K = EM.crest;
    let best      = null;
    eachSquare(G, A, (x, y) => {
      if (G.wet(x, y) || G.town(x, y)) return;
      const hc = G.h(x, y);
      for (const [ux, uy] of AXES) {
        let ok = true, fa = 0, fb = 0;
        for (const d of [100, 200, K.out]) {
          const ha = G.h(x - ux * d, y - uy * d), hb = G.h(x + ux * d, y + uy * d);
          if (ha >= hc - d / K.out * K.fall * 0.5 || hb >= hc - d / K.out * K.fall * 0.5) { ok = false; break; }
          fa = hc - ha; fb = hc - hb;
        }
        if (!ok || Math.min(fa, fb) < K.fall) continue;
        const ax = x - ux * K.out, ay = y - uy * K.out, bx = x + ux * K.out, by = y + uy * K.out;
        if (G.wet(ax, ay) || G.wet(bx, by) || wetOn(G, ax, ay, bx, by, 14)) continue;
        if (!fits([[ax, ay], [bx, by]], size)) continue;
        let top = 0;
        for (const s of [-60, 0, 60]) if (G.open(x - uy * s, y + ux * s)) top++;
        const score = Math.min(fa, fb, 30) + 2 * top - 0.3 * Math.abs(fa - fb);
        if (!best || score > best.score) best = { score, x, y, ux, uy, fa, fb, ax, ay, bx, by };
      }
    });
    if (!best) return null;
    const { x, y, ax, ay, bx, by } = best, t = G.nearest(x, y);
    return {
      kind: 'crest', score: best.score, place: t && t.name,
      groups: [
        { side: 'west', x: ax, y: ay, fx: x, fy: y, all: true, front: 110, role: 'company' },
        { side: 'east', x: bx, y: by, fx: x, fy: y, all: true, front: 110, role: 'company' }],
      objectives: [{ name: 'HILL', hill: true, x, y, kind: 'hill', weight: 1.3 }],
      line: 'both sides ' + EM.crest.out + ' m down either slope of one crest, ' + Math.round(Math.min(best.fa, best.fb)) + ' m below its top'
    };
  }

  /* THROUGH THE WOOD. A position (a village or a town of the world, or a rise: a square no square round it stands over,
     and most lower) with open ground in front of it along the axis and a wood on one flank. Wood is counted at 20 points
     on the flank (150-330 m out to the side, from 40 m behind the position to 200 m forward of it), at least `need` of
     them, and open ground at six points of the approach (150-400 m out). The flanking group starts at the deepest wood
     `wood` metres from the position; the fixing group out on the approach. Score: twice the wood points and twice the
     open, three more for a place. Woods in this country lie in patches a few hundred metres across (war-world.ts), so a
     wood that runs the whole flank is rare: seed 7's 74 open approaches had none with 5 of the first 12 points. */
  function findFlank(G     , A     , size        )      {
    const K = EM.flank, posts        = [];
    for (const t of G.map.towns) if (t.x > A.x0 && t.x < A.x1 && t.y > A.y0 && t.y < A.y1 && t.kind !== 'city') posts.push({ x: t.x, y: t.y, name: t.name.toUpperCase(), place: 3 });
    eachSquare(G, A, (x, y) => {
      if (G.wet(x, y) || G.town(x, y) || G.wood(x, y) > 0) return;
      const hh = G.h(x, y);
      let lower = 0;
      for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]]) {
        const hn = G.h(x + dx * 100, y + dy * 100);
        if (hn > hh) return;
        if (hn < hh - 1) lower++;
      }
      if (lower >= 6) posts.push({ x, y, name: 'HILL', hill: true, place: 0 });
    });
    let best      = null;
    for (const o of posts) for (const [ux0, uy0] of AXES) for (const dir of [1, -1]) {
      /* dir: the attacker comes from the west (1) or the east (-1); u points from him towards the position */
      const ux = ux0 * dir, uy = uy0 * dir;
      let openN = 0;
      for (let k = 150; k <= 400; k += 50) if (G.open(o.x - ux * k, o.y - uy * k)) openN++;
      if (openN < 3) continue;
      if (wetOn(G, o.x - ux * K.fix, o.y - uy * K.fix, o.x, o.y)) continue;
      for (const sg of [1, -1]) {
        const px = -uy * sg, py = ux * sg;
        let woodN = 0, deep      = null;
        for (const s of [150, 195, 240, 285, 330]) for (const t of [-40, 40, 120, 200]) {
          const qx = o.x + px * s - ux * t, qy = o.y + py * s - uy * t, w = G.wood(qx, qy);
          if (w > 0.05) woodN++;
          const r = hyp(qx - o.x, qy - o.y);
          /* the flanking group level with the position or forward of it, never already behind it */
          if (t > 0 && r >= K.wood[0] && r <= K.wood[1] && w > 0.1 && (!deep || w > deep.w)) deep = { x: qx, y: qy, w };
        }
        if (!deep || woodN < K.need) continue;
        if (wetOn(G, deep.x, deep.y, o.x, o.y)) continue;
        const fix = [o.x - ux * K.fix, o.y - uy * K.fix];
        if (!fits([[o.x, o.y], fix, [deep.x, deep.y]], size)) continue;
        const score = 2 * woodN + 2 * openN + o.place;
        if (!best || score > best.score) best = { score, o, ux, uy, px, py, deep, fix, dir };
      }
    }
    if (!best) return null;
    const { o, ux, uy, px, py, deep, fix, dir } = best, att = dir > 0 ? 'west' : 'east', def = dir > 0 ? 'east' : 'west';
    const ahead = { x: o.x - ux * 200, y: o.y - uy * 200 }, t = G.nearest(o.x, o.y);
    return {
      kind: 'flank', score: best.score, place: t && t.name, attacker: att,
      groups: [
        { side: att, x: fix[0], y: fix[1], fx: o.x, fy: o.y, n: 'fix', front: 70, role: 'fix', prefer: 'SUPPORT' },
        { side: att, x: deep.x, y: deep.y, fx: o.x, fy: o.y, n: 'rest', front: 80, role: 'flank' },
        { side: def, x: o.x, y: o.y, fx: ahead.x, fy: ahead.y, all: true, front: 60, role: 'hold' }],
      objectives: [{ name: o.name, hill: !!o.hill, x: o.x, y: o.y, kind: o.hill ? 'hill' : 'place', owner: def }],
      defend: { side: def, reason: 'Holding ' + (o.hill ? 'the rise' : o.name.charAt(0) + o.name.slice(1).toLowerCase()) + ': they will come over the open ground',
        positions: [
          { x: o.x, y: o.y, face: ahead, weight: 1.3, name: 'the front' },
          { x: o.x + px * 35, y: o.y + py * 35, face: ahead, weight: 1, name: 'the near flank' },
          { x: o.x - px * 35, y: o.y - py * 35, face: ahead, weight: 1, name: 'the far flank' },
          { x: o.x + ux * 45, y: o.y + uy * 45, face: ahead, weight: 0.6, name: 'the rear', allRound: true }] },
      know: [{ side: att, of: def, how: 'found by a patrol' }],
      line: 'a position with open ground in front and a wood ' + Math.round(hyp(deep.x - o.x, deep.y - o.y)) + ' m off its flank'
    };
  }

  /* THE HAMLET. A village (or a town) of the world, and the side to come at it from: the attackers' start `out` metres
     from it (or 120 m beyond its edge), on ground they can form up on, at a wood's edge if there is one. Score: the open
     ground between (eight points), four more for a wood edge at the start, five for a village. */
  function findHamlet(G     , A     , size        )      {
    const K = EM.hamlet;
    let best      = null;
    for (const t of G.map.towns) {
      if (t.kind === 'city' || t.x < A.x0 || t.x > A.x1 || t.y < A.y0 || t.y > A.y1) continue;
      const r = t.radius || 220, out = Math.max(K.out, r + 120);
      for (const [ux0, uy0] of AXES) for (const dir of [1, -1]) {
        const ux = ux0 * dir, uy = uy0 * dir, sx = t.x - ux * out, sy = t.y - uy * out;
        if (G.wet(sx, sy) || G.town(sx, sy)) continue;
        if (wetOn(G, sx, sy, t.x, t.y)) continue;
        /* the start and the whole of the place in the window */
        if (!fits([[sx, sy], [t.x + ux * r, t.y + uy * r], [t.x + uy * r, t.y - ux * r], [t.x - uy * r, t.y + ux * r]], size)) continue;
        let openN = 0;
        for (let k = 0; k < 8; k++) { const d = out - 30 - k * 30; if (d > r * 0.6 && G.open(t.x - ux * d, t.y - uy * d)) openN++; }
        const edge = G.wood(sx - ux * 40, sy - uy * 40) > 0 || G.wood(sx - uy * 60, sy + ux * 60) > 0 || G.wood(sx + uy * 60, sy - ux * 60) > 0 ? 4 : 0;
        const score = openN + edge + (t.kind === 'village' ? 5 : 0);
        if (!best || score > best.score) best = { score, t, ux, uy, sx, sy, dir, r };
      }
    }
    if (!best) return null;
    const { t, ux, uy, sx, sy, dir, r } = best, att = dir > 0 ? 'west' : 'east', def = dir > 0 ? 'east' : 'west';
    const px = -uy, py = ux, ahead = { x: t.x - ux * 200, y: t.y - uy * 200 }, edge = Math.min(r * 0.45, 90);
    return {
      kind: 'hamlet', score: best.score, place: t.name, attacker: att,
      groups: [
        { side: att, x: sx, y: sy, fx: t.x, fy: t.y, all: true, front: 150, role: 'attack' },
        { side: def, x: t.x, y: t.y, fx: ahead.x, fy: ahead.y, all: true, front: 50, role: 'hold' }],
      objectives: [{ name: t.name.toUpperCase(), x: t.x, y: t.y, kind: 'place', owner: def, town: t.id }],
      defend: { side: def, reason: 'Holding ' + t.name + ': they are out beyond the fields',
        positions: [
          { x: t.x - ux * edge, y: t.y - uy * edge, face: ahead, weight: 1.3, name: 'the near edge of ' + t.name },
          { x: t.x - ux * edge * 0.5 + px * edge, y: t.y - uy * edge * 0.5 + py * edge, face: ahead, weight: 1, name: 'the left of ' + t.name },
          { x: t.x - ux * edge * 0.5 - px * edge, y: t.y - uy * edge * 0.5 - py * edge, face: ahead, weight: 1, name: 'the right of ' + t.name },
          { x: t.x, y: t.y, face: ahead, weight: 0.7, name: 'the middle of ' + t.name, allRound: true }] },
      know: [{ side: att, of: def, how: 'seen going in' }],
      line: t.name + ' held, its attackers ' + Math.round(hyp(sx - t.x, sy - t.y)) + ' m out'
    };
  }

  /* THE CROSSING. A bridge of the world, or a crossroads in the open (a square of road with road in three or more of the
     eight squares round it), and a way to it along the roads from each side: the nearest square of road `out` metres
     from it to the west, and to the east, reached along the roads (a walk of the road squares from it). Score: six for a
     bridge, the open ground round it, less how unevenly far the two sides are. */
  function findCrossing(G     , A     , size        )      {
    const K = EM.crossing, m = G.map, R = G.R, cands        = [];
    const EIGHT = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
    for (const b of m.bridges || []) if (!b.rail && b.x > A.x0 && b.x < A.x1 && b.y > A.y0 && b.y < A.y1) cands.push({ x: b.x, y: b.y, bridge: b });
    eachSquare(G, A, (x, y) => {
      if (!G.road(x, y) || G.town(x, y) || G.wet(x, y)) return;
      let ways = 0;
      for (const [dx, dy] of EIGHT) if (G.road(x + dx * R, y + dy * R)) ways++;
      if (ways >= 3) cands.push({ x, y });
    });
    const key = (x        , y        ) => m.idx(clamp(Math.floor(x / R), 0, m.gw - 1), clamp(Math.floor(y / R), 0, m.gh - 1));
    let best      = null;
    for (const c of cands) {
      /* the road squares within reach of it, walked along the road, and how far along */
      const seen = new Set        (), q        = [];
      const cx = Math.floor(c.x / R) * R + R / 2, cy = Math.floor(c.y / R) * R + R / 2;
      seen.add(key(cx, cy)); q.push([cx, cy, 0]);
      let west      = null, east      = null;
      for (let qi = 0; qi < q.length; qi++) {
        const [x, y, d] = q[qi], dx = x - c.x;
        if (d >= K.out[0] && d <= K.out[1] && Math.abs(y - c.y) < Math.abs(dx)) {
          if (dx < -K.out[0] * 0.6 && (!west || d < west.d)) west = { x, y, d };
          if (dx > K.out[0] * 0.6 && (!east || d < east.d)) east = { x, y, d };
        }
        if (d > K.out[1]) continue;
        for (const [ox, oy] of EIGHT) {
          const nx = x + ox * R, ny = y + oy * R, k = key(nx, ny);
          if (!G.road(nx, ny) || seen.has(k)) continue;
          seen.add(k); q.push([nx, ny, d + R * hyp(ox, oy)]);
        }
      }
      if (!west || !east) continue;
      if (G.wet(west.x, west.y) || G.wet(east.x, east.y)) continue;
      if (!fits([[west.x, west.y], [east.x, east.y], [c.x, c.y]], size)) continue;
      let openN = 0;
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (G.open(c.x + ox * 120, c.y + oy * 120)) openN++;
      const score = (c.bridge ? 6 : 0) + openN - Math.abs(west.d - east.d) / 100;
      if (!best || score > best.score) best = { score, c, west, east };
    }
    if (!best) return null;
    const { c, west, east } = best;
    let name = 'CROSSROADS';
    if (c.bridge) {
      const rv = (m.rivers || []).find((r     ) => r.id === c.bridge.river);
      name = ((rv && rv.name ? String(rv.name).replace(/^the /i, '') : 'the') + ' bridge').toUpperCase();
    }
    const t = G.nearest(c.x, c.y);
    return {
      kind: 'crossing', score: best.score, place: t && t.name, bridge: !!c.bridge,
      groups: [
        { side: 'west', x: west.x, y: west.y, fx: c.x, fy: c.y, all: true, front: 50, role: 'race', column: true },
        { side: 'east', x: east.x, y: east.y, fx: c.x, fy: c.y, all: true, front: 50, role: 'race', column: true }],
      objectives: [{ name, x: c.x, y: c.y, kind: c.bridge ? 'bridge' : 'crossroads', weight: 1.3 }],
      line: (c.bridge ? 'a bridge' : 'a crossroads') + ', the west ' + Math.round(west.d) + ' m from it by road and the east ' + Math.round(east.d) + ' m'
    };
  }

  /* THE AMBUSH. A stretch of road running straight along the axis (road squares behind and ahead), not in a town, with a
     wood beside it: its edge `edge` metres off the road, and wood along the road's squares behind and ahead too. The
     patrol starts `back` metres up the road from the west, its objective `beyond` metres past the ambush; the ambush
     lies just inside the wood's edge. Score: the wood along the road, the open ground on the road's far side (where the
     patrol will have nowhere to go), the road's straightness. */
  function findAmbush(G     , A     , size        )      {
    const K = EM.ambush, R = G.R;
    let best      = null;
    eachSquare(G, A, (x, y) => {
      if (!G.road(x, y) || G.town(x, y) || G.wet(x, y)) return;
      for (const [ux, uy] of AXES) {
        if (!G.road(x - ux * R, y - uy * R) || !G.road(x + ux * R, y + uy * R)) continue;
        let straight = 0;
        for (const k of [2, 3]) { if (G.road(x - ux * R * k, y - uy * R * k)) straight++; if (G.road(x + ux * R * k, y + uy * R * k)) straight++; }
        for (const sg of [1, -1]) {
          const px = -uy * sg, py = ux * sg;
          let e = 0;
          for (let k = K.edge[0]; k <= K.edge[1]; k += 10) if (G.wood(x + px * k, y + py * k) > 0.05) { e = k; break; }
          if (!e) continue;
          let along = 0;
          for (const t of [-120, -60, 60, 120]) if (G.wood(x + ux * t + px * (e + 15), y + uy * t + py * (e + 15)) > 0) along++;
          if (along < 2) continue;
          let far = 0;
          for (const t of [-80, 0, 80]) if (G.open(x + ux * t - px * 60, y + uy * t - py * 60)) far++;
          const start = [x - ux * K.back, y - uy * K.back], goal = [x + ux * K.beyond, y + uy * K.beyond];
          if (G.wet(start[0], start[1]) || G.wet(goal[0], goal[1])) continue;
          if (!fits([start, goal, [x + px * (e + 20), y + py * (e + 20)]], size)) continue;
          const score = 2 * along + 2 * far + straight;
          if (!best || score > best.score) best = { score, x, y, ux, uy, px, py, e, start, goal };
        }
      }
    });
    if (!best) return null;
    /* the ambush at the treeline, 5 m past the first point found in the wood, where it can watch its killing ground (12 m
       past it, about 17 m into the trees, it could not see out) */
    const { x, y, ux, uy, px, py, e, start, goal } = best, edge = e + 5;
    /* where the road leads: the world's road through this square, and the end of it the patrol is walking towards */
    const m = G.map, here = m.idx(clamp(Math.floor(x / R), 0, m.gw - 1), clamp(Math.floor(y / R), 0, m.gh - 1));
    const rd = (m.roads || []).find((r     ) => r.cells && r.cells.includes(here));
    let to      = null;
    if (rd) { const ends = [m.towns[rd.a], m.towns[rd.b]].filter(Boolean); to = ends.sort((p     , q     ) => ((q.x - x) * ux + (q.y - y) * uy) - ((p.x - x) * ux + (p.y - y) * uy))[0] || null; }
    const name = to ? ('THE ROAD TO ' + to.name.toUpperCase()).slice(0, 22) : 'THE ROAD EAST';
    const up = { x: x - ux * 60, y: y - uy * 60 }, t = G.nearest(x, y);
    const pos = (s        ) => ({ x: x + px * edge + ux * s, y: y + py * edge + uy * s, face: { x: up.x + ux * s, y: up.y + uy * s } });
    return {
      kind: 'ambush', score: best.score, place: t && t.name, attacker: 'east',
      groups: [
        { side: 'west', x: start[0], y: start[1], fx: goal[0], fy: goal[1], all: true, front: 30, role: 'patrol', column: true },
        { side: 'east', x: x + px * edge, y: y + py * edge, fx: x, fy: y, all: true, front: 90, role: 'ambush' }],
      objectives: [{ name, x: goal[0], y: goal[1], kind: 'road' }],
      defend: { side: 'east', reason: 'In ambush by the road: let them come into it', reserve: false,
        positions: [{ ...pos(0), weight: 1.3, name: 'the ambush' }, { ...pos(-45), weight: 1, name: 'the ambush\'s near end' }, { ...pos(45), weight: 1, name: 'the ambush\'s far end' }] },
      know: [{ side: 'east', of: 'west', how: 'watched coming down the road' }],
      /* the killing ground: the road in front of the ambush's middle */
      spring: { side: 'east', of: 'west', x, y, near: 15 },
      line: 'a patrol ' + K.back + ' m up the road from a wood ' + e + ' m off it'
    };
  }

  /* Failing everything, the two sides 450 m apart in the window's middle, west and east; the window's own places are
     the objectives, as any country battle's. */
  function meeting(G     , A     )      {
    const x = (A.x0 + A.x1) / 2, y = (A.y0 + A.y1) / 2, h = EM.meeting.apart / 2, t = G.nearest(x, y);
    return { kind: 'meeting', score: 0, place: t && t.name,
      groups: [{ side: 'west', x: x - h, y, fx: x, fy: y, all: true, front: 160, role: 'company' }, { side: 'east', x: x + h, y, fx: x, fy: y, all: true, front: 160, role: 'company' }],
      objectives: null, line: 'two companies ' + EM.meeting.apart + ' m apart' };
  }
  const FINDERS      = { wood: findWood, ridges: findRidges, crest: findCrest, flank: findFlank, hamlet: findHamlet, crossing: findCrossing, ambush: findAmbush };
  S.encounterFinders = FINDERS;
  S.encounterWorld = worldOf;

  /* ---- the battle: which, where, and the window ---------------------------------------------------------------- */

  /* Whether a battle is laid as an encounter: asked for, and a skirmish the generator lays (no scenario, authored ground
     or campaign of its own). */
  S.encounterWanted = function (set     )          {
    if (EM.on === false || !set || !set.encounter || KINDS.indexOf(set.encounter.kind) < 0 && set.encounter.kind !== 'meeting') return false;
    if (set.compactLayout || set.campaign || set.warBattle || set.district === 'classic') return false;
    if (set.scenario && set.scenario !== 'none') return false;
    if ((set.mode || 'skirmish') !== 'skirmish') return false;
    return Number(set.mapSize) >= EM.least;
  };

  /* The situation for this battle on its world: the kind asked for, else the next that the world can give, else the
     meeting. Which side is which: the side the draw gave the active part (A) takes the attacker's or the ambush's
     part, the other the defender's or the patrol's; in an even situation A is the west. */
  S.encounterPlan = function (sim     , war     , size        )      {
    const set = S.settings || {};
    if (!S.encounterWanted(set)) return null;
    const G = worldOf(war), A = area(G, size), want = set.encounter.kind;
    let plan      = null;
    const order = [want, ...(LIKE[want] || []), ...KINDS.filter((k) => k !== want && !(LIKE[want] || []).includes(k))];
    /* A kind asked for by name (SET-UP on the setup screen, a hub card) and not drawn: when the country round the place
       has none, the whole country is searched for it before the next most like it is tried. A draw keeps to the
       country round its place, and its card says what was laid. (The page's ambush card laid patrols in a wood: the
       country within 2.5 km of Fenwell has no road with a wood beside it.) */
    const named = !(set.draw && set.draw.half === 'encounter');
    if (want !== 'meeting') for (const k of order) {
      plan = FINDERS[k](G, A, size);
      if (!plan && k === want && named && G.map.at) plan = FINDERS[k](G, area(G, size, true), size);
      if (plan) break;
    }
    if (!plan) plan = meeting(G, A);
    plan.asked = want;
    /* the side with the active part: the draw's, else the seed's own coin (a stream of its own, nothing of the battle's) */
    const coin = ((Math.imul(((sim.operationSeed || sim.seed || 1) >>> 0) ^ 0x6a09e667, 2654435761) >>> 0) % 1000) / 1000;
    const Aside = set.encounter.A === 0 || set.encounter.A === 1 ? set.encounter.A : coin < 0.5 ? 0 : 1;
    const active = plan.attacker || 'west';
    plan.teamOf = active === 'west' ? { west: Aside, east: 1 - Aside } : { east: Aside, west: 1 - Aside };
    /* the window: centred on the middle of what it holds, inside the world */
    const pts             = [];
    for (const g of plan.groups) pts.push([g.x, g.y]);
    for (const o of plan.objectives || []) pts.push([o.x, o.y]);
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), half = size / 2, M = G.map;
    const cx = clamp((Math.min(...xs) + Math.max(...xs)) / 2, half, M.w - half), cy = clamp((Math.min(...ys) + Math.max(...ys)) / 2, half, M.h - half);
    plan.window = { x: cx, y: cy, score: 0, name: plan.place || null };
    return plan;
  };

  /* After the ground is laid (the window's corner is L.x0, L.y0): the plan in the window's metres, the objectives and the
     bases. Each side's base is its own edge (country-scale.ts CS.edge in from it): where it rallies, where its guns are. */
  S.encounterLaid = function (sim     , plan     , L     , size        )      {
    const CS = S.countryScaleModel || { edge: 14 }, x0 = L.x0, y0 = L.y0, T = plan.teamOf;
    const at = (x        , y        ) => ({ x: x - x0, y: y - y0 });
    const team = (side        ) => (T[side] != null ? T[side] : side === 'west' ? 0 : 1);
    const groups = plan.groups.map((g     ) => ({ ...g, team: team(g.side), ...at(g.x, g.y), face: at(g.fx, g.fy) }));
    const def = plan.defend ? { team: team(plan.defend.side), reason: plan.defend.reason, reserve: plan.defend.reserve,
      positions: plan.defend.positions.map((p     ) => ({ ...p, ...at(p.x, p.y), face: at(p.face.x, p.face.y) })) } : null;
    /* a town's objective is its square, where the battle laid it (country-scale.ts does the same) */
    const squares = new Map((L.squares || []).map((q     ) => [q.id, q]));
    const objectives = plan.objectives ? plan.objectives.map((o     ) => {
      const q      = o.town != null ? squares.get(o.town) : null, p = q ? { x: q.x, y: q.y } : at(o.x, o.y);
      /* a hill by its height above the sea, as on a map */
      const name = o.hill ? ('HILL ' + Math.round((L.datum || 0) + (sim.heightAt ? sim.heightAt(p.x, p.y) : 0))).slice(0, 22) : String(o.name).slice(0, 22);
      return { name, x: Math.round(p.x), y: Math.round(p.y), kind: o.kind, weight: o.weight, owner: o.owner ? team(o.owner) : null };
    }) : null;
    /* two of one name are told apart as the country's are, west and east */
    if (objectives) {
      const seen = new Map               ();
      for (const o of objectives) { const g = seen.get(o.name); if (g) g.push(o); else seen.set(o.name, [o]); }
      for (const [, g] of seen) if (g.length === 2) { g.sort((a     , b     ) => a.x - b.x); g[0].name = ('W. ' + g[0].name).slice(0, 22); g[1].name = ('E. ' + g[1].name).slice(0, 22); }
    }
    const west = team('west'), bases = [0, 0];
    bases[west] = CS.edge; bases[1 - west] = size - CS.edge;
    sim.encounter = { kind: plan.kind, asked: plan.asked, title: (S.encounterKinds[plan.kind] || {}).title || plan.kind, line: plan.line,
      groups, defend: def, know: (plan.know || []).map((k     ) => ({ team: team(k.side), of: team(k.of), how: k.how })),
      spring: plan.spring ? { team: team(plan.spring.side), of: team(plan.spring.of), ...at(plan.spring.x, plan.spring.y), near: plan.spring.near, at: null, why: null,
        goal: objectives && objectives[0] ? { x: objectives[0].x, y: objectives[0].y, name: objectives[0].name } : null } : null,
      owners: objectives ? objectives.map((o     ) => o.owner) : [], told: false };
    if (!objectives) return { sectors: null, bases };
    return { sectors: objectives.map((o     ) => ({ name: o.name, x: o.x, y: o.y, kind: o.kind, ...(o.weight ? { weight: o.weight } : {}) })), bases };
  };

  /* ---- placing the men ------------------------------------------------------------------------------------------ */

  /* Each side's sections into its groups: a group with `all` takes every section left; `n: 'fix'` one section, two from
     five up (a support section first, then the most machine guns); `n: 'rest'` the rest. Each group's sections side by
     side across its front, square to the way it faces, each section two abreast behind its place; a group in `column`
     one section behind another along the way it faces. Every man where he can stand, the nearest such place
     (country-scale.ts nearestStand). A side's vehicles behind its first group, and its crews (drone crews among them)
     further back. */
  S.encounterDeploy = function (sim     , nearestStand     ) {
    const E = sim.encounter;
    if (!E) return;
    const crew = (q     ) => (sim.crewSquad ? sim.crewSquad(q) : !!(q.droneCrew || q.vehicleCrew));
    const aboard = (u     ) => !!(sim.embarked && sim.embarked(u));
    const mgOf = (q     ) => sim.units.filter((u     ) => u.squad === q.key && u.weapon === 'MG').length;
    for (const team of [0, 1]) {
      const groups = E.groups.filter((g     ) => g.team === team);
      if (!groups.length) continue;
      let left = sim.squads.filter((q     ) => q.team === team && !crew(q)).sort((a     , b     ) => (a.index || 0) - (b.index || 0));
      const take = (g     ) => {
        let n = g.all || g.n === 'rest' ? left.length : g.n === 'fix' ? (left.length >= 5 ? 2 : 1) : (g.n || 1);
        if (g.n === 'fix') n = Math.min(n, Math.max(0, left.length - 1)) || Math.min(1, left.length);
        const pool = g.prefer ? left.slice().sort((a     , b     ) => (b.type === g.prefer ? 1 : 0) - (a.type === g.prefer ? 1 : 0) || mgOf(b) - mgOf(a)) : left;
        const got = pool.slice(0, n);
        left = left.filter((q     ) => !got.includes(q));
        return got;
      };
      /* the fixing group first (it chooses its sections), then the others in their order */
      const given = new Map            ();
      for (const g of groups.slice().sort((a     , b     ) => (a.n === 'fix' ? -1 : 0) - (b.n === 'fix' ? -1 : 0))) given.set(g, take(g));
      for (const g of groups) {
        const squads = given.get(g) || [];
        g.squads = squads.map((q     ) => q.key);
        const fd = hyp(g.face.x - g.x, g.face.y - g.y) || 1, fx = (g.face.x - g.x) / fd, fy = (g.face.y - g.y) / fd, angle = Math.atan2(fy, fx);
        squads.forEach((q     , k        ) => {
          /* across the front, or one behind another */
          const along = g.column ? -k * 22 : 0, across = g.column ? 0 : (squads.length > 1 ? -g.front / 2 + g.front * k / (squads.length - 1) : 0);
          const qx = g.x + fx * along - fy * across, qy = g.y + fy * along + fx * across;
          sim.units.filter((u     ) => u.squad === q.key && !aboard(u)).forEach((u     , i        ) => {
            const side = (i % 2 ? 1 : -1) * 1.3, back = -Math.floor(i / 2) * 1.6;
            const p = nearestStand(sim, qx + fx * back - fy * side, qy + fy * back + fx * side, 0.35, false, 1.5, 120) || { x: qx, y: qy };
            u.x = p.x; u.y = p.y; u.path = []; u.goal = null; u.angle = angle;
          });
        });
      }
      /* vehicles behind the side's first group, crews behind them */
      const g0 = groups[0], fd = hyp(g0.face.x - g0.x, g0.face.y - g0.y) || 1, fx = (g0.face.x - g0.x) / fd, fy = (g0.face.y - g0.y) / fd;
      const vs = sim.vehicles.filter((v     ) => v.team === team);
      vs.forEach((v     , j        ) => {
        const across = (j - (vs.length - 1) / 2) * 9, bx = g0.x - fx * 30 - fy * across, by = g0.y - fy * 30 + fx * across;
        const p = nearestStand(sim, bx, by, Math.max(v.w || 5, v.d || 3) / 2 + 1, true, 4, 200) || { x: bx, y: by };
        v.x = p.x; v.y = p.y; v.path = []; v.angle = Math.atan2(fy, fx); v.turretAngle = v.angle;
      });
      const crews = sim.squads.filter((q     ) => q.team === team && crew(q));
      crews.forEach((q     , k        ) => {
        sim.units.filter((u     ) => u.squad === q.key && !aboard(u)).forEach((u     , i        ) => {
          const back = 55 + Math.floor(i / 2) * 1.6, across = (k - (crews.length - 1) / 2) * 12 + (i % 2 ? 1.3 : -1.3);
          const bx = g0.x - fx * back - fy * across, by = g0.y - fy * back + fx * across;
          const p = nearestStand(sim, bx, by, 0.35, false, 1.5, 120) || { x: bx, y: by };
          u.x = p.x; u.y = p.y; u.path = []; u.goal = null; u.angle = Math.atan2(fy, fx);
        });
      });
    }
    /* objectives where a man can stand on them, and those already held held by their side */
    (sim.sectors || []).forEach((s     , i        ) => {
      const p = nearestStand(sim, s.x, s.y, 1.2, false, 3, 60);
      if (p) { s.x = Math.round(p.x); s.y = Math.round(p.y); }
      const o = E.owners[i];
      if (o === 0 || o === 1) { s.owner = o; s.control = o ? -1 : 1; }
    });
    /* the defence's positions on ground a man can stand on */
    if (E.defend) for (const p of E.defend.positions) { const q = nearestStand(sim, p.x, p.y, 0.6, false, 2, 40); if (q) { p.x = q.x; p.y = q.y; } }
    /* an ambush lies up with its fire held, as the campaign's road ambush does (campaign-tasks.ts): every man of it, until
       it is sprung (below) */
    if (E.spring) {
      for (const u of sim.units) if (u.team === E.spring.team && u.alive && !u.vehicle && !aboard(u)) {
        /* No stance is ordered (the campaign's road ambush orders none either): each man takes the lowest posture from
           which he can see where he knows the patrol to be, and keeps his head down crouched while he cannot
           (ai-soldier.ts, viewPosture). Ordered flat, 17 m inside the wood, seed 8's ambush could see one man of the
           patrol in the killing ground and fired 11 s after it was sprung; choosing for themselves at the treeline, its
           men fired 0.8 s after the patrol saw one of them 43 m short of the killing ground. */
        u.roeOrder = 'hold'; u.roe = 'hold'; u.encounterHold = true;
        u.intent = 'Lying up by the road: nobody fires until it is sprung';
      }
      /* each section holds where it lies, facing the road as the position nearest it was to (a position laid beforehand
         drew sections up to 24 m across open ground in sight of the road, seed 5) */
      if (E.defend && E.defend.team === E.spring.team) {
        const laid = E.defend.positions;
        E.defend.positions = sim.squads.filter((q     ) => q.team === E.spring.team && !crew(q)).map((q     ) => {
          const m = sim.units.filter((u     ) => u.squad === q.key && u.alive && !aboard(u));
          if (!m.length) return null;
          const c = { x: m.reduce((a        , u     ) => a + u.x, 0) / m.length, y: m.reduce((a        , u     ) => a + u.y, 0) / m.length };
          const near = laid.slice().sort((a     , b     ) => hyp(a.x - c.x, a.y - c.y) - hyp(b.x - c.x, b.y - c.y))[0];
          return { x: c.x, y: c.y, face: near.face, weight: near.weight, name: near.name, radius: 6 };
        }).filter(Boolean);
      }
    }
    if (sim.log) sim.log('THE SET-UP', String(E.title).toUpperCase() + ' · ' + E.line + '.');
  };

  /* ---- what each side is told, and what it knows ----------------------------------------------------------------- */

  /* The defence holds its positions (ai-company.ts planDefence: the most important first, each to its nearest section,
     a lost one counter-attacked); everybody else seizes the battle's objectives, as any skirmish does. */
  (S.missionHooks = S.missionHooks || []).push(function (           team        )      {
    const E = this.encounter;
    if (!E || !E.defend || E.defend.team !== team || this.aftermath || this.decided || this.result) return null;
    return { type: 'DEFEND', reason: E.defend.reason, reserve: E.defend.reserve,
      positions: E.defend.positions.map((p     , i        ) => ({ id: 'encounter-' + i, x: p.x, y: p.y, face: p.face, radius: p.radius || 10, weight: p.weight || 1, name: p.name, allRound: !!p.allRound })) };
  });
  /* The patrol walks its road, as the campaign's resupply party does, until the ambush is sprung; then it fights for its
     objective as any side does. */
  S.missionHooks.push(function (           team        )      {
    const K = this.encounter && this.encounter.spring;
    if (!K || K.at != null || K.of !== team || !K.goal || this.aftermath || this.decided || this.result) return null;
    return { type: 'CUSTOM', plan(team2     , free     , picture     , tasks     , why     ) {
      for (const q of free) tasks[q.key] = S._newTask ? S._newTask('MOVE', { x: K.goal.x, y: K.goal.y }, { reason: 'Down the road' }) : { type: 'MOVE', at: { x: K.goal.x, y: K.goal.y } };
      why.push('Patrol moving down the road');
    } };
  });

  /* What a side found out before the battle is on its company's picture at the first step: every man of the other side
     that it saw, where he is, as the landing's reconnaissance puts the beach's defence on its map (landing.ts). It ages
     as any report does; nothing after the first step is told. */
  P.encounterTell = function (         ) {
    const E = this.encounter;
    if (!E || E.told) return;
    E.told = true;
    for (const k of E.know) {
      const co = this.companyNode ? this.companyNode(k.team) : null;
      if (!co || !co.reports || !this.mergeCommandReport) continue;
      for (const u of this.units) if (u.team === k.of && u.alive && !(this.embarked && this.embarked(u)))
        this.mergeCommandReport(co.reports, { x: u.x, y: u.y, time: this.time, id: u.id, kind: u.weapon, source: 'patrol', by: k.how });
    }
  };
  /* The ambush is sprung by the campaign ambush's own rule (campaign-tasks.ts springAmbush): the leading men in the killing
     ground, their seeing anybody of it, anybody of it firing, or their coming under fire. Then every man of it fires as
     he sees fit. Nothing else holds or frees a man's fire. */
  P.encounterSpring = function (           why        ) {
    const K = this.encounter && this.encounter.spring;
    if (!K || K.at != null) return;
    K.at = this.time; K.why = why;
    for (const u of this.units) if (u.encounterHold) {
      u.encounterHold = false; if (u.roeOrder === 'hold') u.roeOrder = null; u.roe = 'free';
    }
    if (this.log) this.log('THE AMBUSH', 'Sprung: ' + why + '. Everything opens on the road.');
  };
  /* A man lying up in the ambush does not get up to build or fill sandbags (battlefield.ts: a section that holds may set its
     engineer to work): the work is movement and noise where the ambush must be neither. Seed 5's patrol found the ambush
     by a man filling a sandbag 196 m off. */
  const allows = P.sectionAllowsWork;
  if (allows) P.sectionAllowsWork = function (           u     ) { return !(u && u.encounterHold) && allows.call(this, u); };
  /* Lying up, a man keeps flat: the battle's man with nothing in sight keeps his head down crouched (ai-soldier.ts),
     but lying up the head down is on the ground. He kneels only when that is the lowest he can see the patrol from,
     and never stands: one who could see it only on his feet stays flat and watches through his mates and his ears.
     In the page the hub's ambush card, seed 7600329, was seen with the patrol's lead 156 m short of the killing ground,
     one of its men on his feet to look; with standing refused, 143 m short, its men kneeling with nothing to see; flat,
     it lay unseen until the lead was in the killing ground. */
  const view = P.viewPosture;
  if (view) P.viewPosture = function (           u     , look     ) {
    const p = view.call(this, u, look);
    return u && u.encounterHold ? (p === 'crouch' ? 'crouch' : 'prone') : p;
  };
  P.encounterSpringCheck = function (         ) {
    const K = this.encounter && this.encounter.spring;
    if (!K || K.at != null) return;
    const them = this.units.filter((u     ) => u.team === K.of && u.alive && !u.vehicle);
    const lying = this.units.filter((u     ) => u.team === K.team && !u.vehicle);
    const ours = new Set(lying.map((u     ) => u.id));
    /* Lying up, nobody moves: a man's place in his section's line is where he lies until it is sprung. (A defence lays
       its line of fighting positions across the frontage, lays it again every ten seconds and turns it to face a
       contact; men crawling 30-40 m into it in the patrol's sight gave seed 5's ambush away at 267 m.) */
    for (const u of lying) {
      if (!u.encounterHold || !u.alive) continue;
      const L = this.sectionAI && this.sectionAI[u.squad] && this.sectionAI[u.squad].line;
      const s = L && L.slots && L.slots[u.id];
      if (s) { s.x = u.x; s.y = u.y; s.id = null; }
      if (u.slot) { u.slot.x = u.x; u.slot.y = u.y; }
      if (u.path && u.path.length) { u.path = []; u.goal = null; }
    }
    if (them.some((u     ) => hyp(u.x - K.x, u.y - K.y) < K.near)) this.encounterSpring('the leading men are in the killing ground');
    else if (them.some((u     ) => (u.seen || []).some((id     ) => ours.has(id)))) this.encounterSpring('they have seen somebody');
    else if (lying.some((u     ) => (u.shotAt ?? -99) > this.time - 1)) this.encounterSpring('somebody fired');
    else if (them.some((u     ) => (u.suppression || 0) > 0.3)) this.encounterSpring('they are under fire');
  };
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'encounter.spring',
    reads: ['units.pose', 'units.sight'], writes: ['units.roe'],
    phase: 'end',
    when: (sim     ) => !!(sim.encounter && sim.encounter.spring && sim.encounter.spring.at == null),
    run(sim     ) { sim.encounterSpringCheck(); },
  });
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'encounter.tell',
    reads: ['units.pose'], writes: ['command.reports'],
    phase: 'start',
    when: (sim     ) => !!(sim.encounter && !sim.encounter.told),
    run(sim     ) { sim.encounterTell(); },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* GENERATED from src/falling-covers.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* falling-covers.ts (Quarters 7.424): a cover that goes down through the floor while the battle is fought, and what a man
   who was behind it does about it.

   WHAT WAS THERE. A cover could be broken (a wall opened by a gun, a tree brought down) and never taken away. Nothing told
   a man that what he knelt behind was no longer there: he kept his place, on his knee, behind nothing, until his section
   next looked at where its men were.

   THE COVER. Whatever stands on a floor (a column, a wall, a run of sandbags, a tree) can be put down to go at a time of
   its own (P.coverFalls; the arena's Quarters gives half its columns and trees one, and a drawn map any item: "Goes down
   at"). It is let go down a shaft it nearly fills, so that it is a piston: gravity takes it down, and the air it has to
   push out past itself holds it back by the square of its speed. That is a body falling to a terminal speed vt:

       m dv/dt = m g (1 - v^2 / vt^2),   so   x(t) = (vt^2 / g) ln cosh(g t / vt)

   x metres down after t seconds. A column 3 m high at vt = 4 m/s is gone in 1.03 s. The battle lowers the thing's box by
   that law ten times a second, and builds its index again each time (operations.ts THE RULE), so a line of sight, a round,
   a route and a place to hide all meet it as it stands; the page draws it by the same law at the moment it draws
   (gl-world.ts drawSinking), so there is one answer to where it is. When its top is level with the floor it is gone: no
   rubble, and a flush plate where it stood.
   A tree has a crown wider than its hole, so an arena's tree shuts it first (arena-tree.ts): nine tenths of a second in
   which its stem still stands and its leaves draw in, and then 5.2 m of it in 1.6 s. That is a warning to a man who knows
   what it means, and he knows once he has noticed one go (below). A tree already brought down stays where it lies.

   WHO HAD IT. A man has a thing for his cover if he has stopped within 2.6 m of its face and it stands, or would if he took
   one step to the side, between him and most of the places his danger could be (a man who is shooting is at the edge of his
   cover and not behind it: of men settled in an arena six in ten are covered where they are, and nearly four in ten are that
   one step from it): where he knows it to be, and two and four metres to either side, which is about as far
   as a man gets in a second. A wall twenty metres off on the same line is another matter: it hides him from a man in one
   spot, and that man has only to step aside. (Asked first whether anything at all still hid him from that one spot, a floor
   this full of covers never uncovered anybody: none in nine rounds.) A man on his way to a place behind it had it for the
   cover he was about to have; and one who comes to his place and finds a plate in the floor knows then.

   WHO KNOWS. Nobody is told. A man FEELS one go that he is up against; he HEARS one if what reaches his ears of it stands
   out of the place's noise and of any shot in the last third of a second (a man firing hears nothing else), by the
   battle's own levels (sound-level.ts); he SEES one by the battle's own eye (senses.ts eyeWeight: where his head is
   turned, how far off the side it is, how dark, whether he is down his sights), as his certainty of a man builds. Then his
   eyes go to it, as to any sudden thing (senses.ts startle, attend), and what it hid is there to be seen. One who does
   none of the three goes on kneeling behind nothing. A man who has noticed one tree go knows a shutting crown for
   what it is, and acts as soon as he has noticed the next, while its stem still covers him.

   WHAT HE DOES (mark 'lostcover'). If it was his, it takes him a moment to take in: 0.3 s for the best, half a second more for a man who has never been trained, and for one whose
   heart is racing past what his composure can carry, up to a second and a half more, standing where he is: a man who
   freezes, by the same law as the man who does not. Then he does what he thinks least likely to get him hit, of what there
   is to do: stay as he is, run for the nearest thing that would cover him, go flat, or shoot it out. Each is weighed as a
   race between two clocks. Somebody hits him at a rate a second: the battle's own reading of how fast each man he knows of
   could (frame-of-mind.ts hurtRate, which counts what stands between), taken over the five places that man could be in. He
   hits them at a rate of his own. If both are as good as random, the chance he is hit first is

       P = a / (a + b),   and over a run of t seconds with nobody to shoot back at,   P = 1 - exp(-a t)

   So a man with a loaded rifle on somebody close stays and shoots, a man with an empty one runs, a man with a wall two
   steps away takes the two steps, and a man whom the next column covers as well as his own did stays where he is, which
   from outside looks like not having noticed. Nothing here is a die.

   Switch: S.fallingModel.on (false: nothing put down to go ever goes). All figures marked EST are estimates. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath, clamp = SIM.clamp;
  const FC      = S.fallingModel = S.fallingModel || {
    on: true,
    g: 9.81,
    vt: 4,                 // m/s: the most it goes down at (EST: a tonne in a shaft two hands wider than itself)
    every: .1,             // s between the battle's looks at one on its way
    fold: .9,              // s an arena's tree takes to shut its crown before it is let go
    motors: 66,            // dB a metre off: the crown's motors, a garage door's (EST)
    L1: 96,                // dB a metre off: a tonne of panel and steel running down its guides on to its buffers (EST)
    over: 6,               // dB over everything else at which a man turns to it (EST)
    shotFor: .35,          // s a shot covers any other noise
    noticed: 28,           // m: nobody further off is asked
    touch: .75,            // m from its face: he is against it, and feels it go
    use: 2.6,              // m from its face: near enough to be behind it
    afterwards: 2.5,       // s after it has gone in which a man may still find out
    /* taking it in, s: the best man's; more for one who was never trained; more for a heart past his composure (EST) */
    react: [.3, .5, 1.5],
    froze: .7,             // s of that last part from which he is said to have frozen
    reach: 14,             // m he looks for other cover in
    run: 4.6,              // m/s he counts on for a short run in kit
    moving: .5,            // of a standing man's danger, a running man's: he has to be led (EST)
    crawl: .45,            // m/s of one who cannot get up (EST)
    edge: [0, .7, -.7, 1.2, -1.2],   // m to the side: behind it, or a step from being
    step: 2,               // m to either side, once and again: where his danger could be by the time it matters
    empty: 7,              // m from his place at which he sees that there is nothing there
    ahead: 5,              // s he thinks ahead: about as long as a man stays where he settles (measured in the arena: 3.8 to 5.0 s)
    again: 8,              // s in which a man who went flat looks again for his moment to get up and go (EST)
    wise: .58,             // of the time it takes him to take in, once he has noticed one go before (drivers: 0.7 to 0.75 s to
                           // what they expect against 1.25 s to what they do not, Green 2000)
    most: 4,               // the most of theirs he weighs at once
    hold: { low: 2.5, fight: 1.5 },   // s he keeps to going flat, or to shooting it out, before his section has him again
    stats: { gone: 0, felt: 0, heard: 0, seen: 0, uncovered: 0, bound: 0, came: 0, early: 0, ran: 0, low: 0, fought: 0, froze: 0, still: 0, unaware: 0 },
    tally: null,           // the measures and tests: each man's part in it, as it is settled
  };
  if (S.soldierShape) S.soldierShape.fields.push('coverGone', 'fallWise');
  if (Array.isArray(S.battleShape)) S.battleShape.push('fallingCovers', 'sinking', 'fallen');
  if (S.mindMark) S.mindMark({ key: 'lostcover', label: 'Acts when his cover goes', edition: '7.424', date: '2026-12-22', model: FC,
    what: 'When what he is behind goes down through the floor he takes it in and picks what is least likely to get him hit: other cover, flat, his rifle, or staying where he is. Without it he keeps his place behind nothing until his section moves him.' });

  /* ---- when they go ------------------------------------------------------------------------------------------------ */
  S.fallModes = {
    waves: { key: 'waves', label: 'In waves', note: 'Five times in the round, a fifth of them together.' },
    steady: { key: 'steady', label: 'One by one', note: 'One every couple of seconds, no two men warned alike.' },
    once: { key: 'once', label: 'All at once', note: 'One moment, and half the wood is gone.' },
    off: { key: 'off', label: 'Never', note: 'The floor stays as it is laid.' },
  };
  /* n times, by the way they are to go, as parts of the round's limit; r the round's own dice. A round is over in about a
     fifth of its limit (40 to 55 s of 240 in the hall), so that is the time they go in: from a twentieth of it, when the
     sides are about to meet, to a fifth. A wave goes over half a second, not in one frame. */
  S.fallTimes = function (how     , n        , limit        , r              )           {
    if (FC.on !== true || how === 'off' || !(n > 0)) return [];
    const out           = [], T = Math.max(20, limit);
    if (how === 'once') { const t = T * (.08 + .06 * r()); for (let i = 0; i < n; i++) out.push(t + .5 * r()); }
    else if (how === 'steady') { const a = T * .05, b = T * .2; for (let i = 0; i < n; i++) out.push(a + (b - a) * (i + r()) / n); }
    else {
      const k = 5; let t = T * (.05 + .015 * r());
      for (let w = 0, i = 0; w < k; w++, t += T * (.025 + .015 * r())) for (const e = Math.round(n * (w + 1) / k); i < e; i++) out.push(t + .5 * r());
    }
    return out.map((t) => Math.round(t * 100) / 100);
  };

  /* ---- the law ----------------------------------------------------------------------------------------------------- */
  S.coverDrop = function (t        )         {
    if (!(t > 0)) return 0;
    const a = FC.g * t / FC.vt;
    return FC.vt * FC.vt / FC.g * DM.ln((DM.exp(a) + DM.exp(-a)) / 2);
  };
  S.coverDropTime = function (H        )         {
    const e = DM.exp(H * FC.g / (FC.vt * FC.vt));
    return FC.vt / FC.g * DM.ln(e + DM.sqrt(e * e - 1));
  };

  /* Put down to go at `at` seconds: structures of the battle's that go together, and the tree one of them is the stem of. */
  P.coverFalls = function (           made       , tree     , at        )       {
    if (!made || !made.length || !(at > 0)) return;
    const L = this.fallingCovers || (this.fallingCovers = []), n = made.length, AT = S.arenaTree, own = !!(tree && AT && AT.is(tree.kind));
    let H = own ? AT.crown(tree.kind, 1).z1 : tree ? tree.h : 0, x = 0, y = 0;
    for (const o of made) { if (!own) H = Math.max(H, (o.z || 0) + o.h); x += o.x / n; y += o.y / n; }
    L.push({ n: L.length, at, fold: own ? FC.fold : 0, x, y, H, ids: made.map((o) => o.id), h: made.map((o) => o.h), z: made.map((o) => o.z || 0), tree: tree ? tree.id : null, state: 0, men: null });
  };

  /* how far a man is from the face of a box, turned or not */
  function gap(o     , u     )         {
    const c = DM.cos(o.yaw || 0), s = DM.sin(o.yaw || 0), dx = u.x - o.x, dy = u.y - o.y;
    const a = Math.abs(dx * c + dy * s) - o.w / 2, b = Math.abs(dy * c - dx * s) - o.d / 2;
    return Math.hypot(Math.max(0, a), Math.max(0, b));
  }
  const able = (u     ) => !!u && u.alive && !u.dead && !u.zombie && !u.vehicle && !u.incapacitated && !u.editorRemoved && !u.civilian && !u.pw;
  /* what a man has his cover against: the enemy he knows of, or the way he was told to watch */
  function against(sim     , u     )      {
    const t = sim.soldierThreat ? sim.soldierThreat(u) : null;
    if (t) return { x: t.x, y: t.y };
    const f = u.slot && u.slot.face;
    return f ? { x: f.x, y: f.y } : null;
  }
  const near = (sim     , C     , p     )         => { let d = 1e9; for (const id of C.ids) d = Math.min(d, gap(sim.objects[id], p)); return d; };
  /* the places his danger could be: where he knows it to be, and so far to either side of that */
  const SIDES = [0, -1, 1, -2, 2], FROM      = { x: 0, y: 0, z: 0 }, TO      = { x: 0, y: 0, z: 0 };
  function aside(e     , x        , y        , k        , out     )       {
    const dx = e.x - x, dy = e.y - y, s = k * FC.step / Math.max(1, Math.hypot(dx, dy));
    out.x = e.x - dy * s; out.y = e.y + dx * s;
  }
  /* whether it would cover a man there, or a step to the side of there */
  function has(sim     , C     , T     , x        , y        , posture        )          {
    const dx = T.x - x, dy = T.y - y, d = Math.max(1, Math.hypot(dx, dy));
    for (const k of FC.edge) if (shields(sim, C, T, x - dy / d * k, y + dx / d * k, posture)) return true;
    return false;
  }
  /* whether it stands between a place and most of those, on the battle's own line for a man in cover (ai-section.ts
     protectedAt's heights) */
  function shields(sim     , C     , T     , x        , y        , posture        )          {
    const g = sim.heightAt ? (px        , py        ) => sim.heightAt(px, py) : () => 0;
    TO.x = x; TO.y = y; TO.z = g(x, y) + (posture === 'prone' ? .35 : posture === 'stand' ? 1.3 : .8);
    let n = 0;
    for (const k of SIDES) {
      aside(T, x, y, k, FROM); FROM.z = g(FROM.x, FROM.y) + 1.5;
      for (const id of C.ids) {
        const o = sim.objects[id];
        if (o && o.hp > 0 && SIM.segmentBox(FROM, TO, sim.worldBox ? sim.worldBox(o) : o)) { n++; break; }
      }
    }
    return n * 2 > SIDES.length;
  }

  /* ---- going ------------------------------------------------------------------------------------------------------- */
  /* false: nothing of it stands to go (blown down, or a tree brought down, which stays where it lies) */
  function begin(sim     , C     )          {
    const tree = C.tree != null ? sim.trees[C.tree] : null;
    if (tree && tree.felled || !C.ids.some((id        ) => { const o = sim.objects[id]; return o && o.hp > 0 && !o.editorRemoved; })) { C.state = 3; return false; }
    C.state = 1; C.men = [];
    for (const u of sim.units) {
      if (!able(u)) continue;
      const c = Math.hypot(u.x - C.x, u.y - C.y);
      if (c > FC.noticed) continue;
      const d = near(sim, C, u), s = u.slot, to = !!s && Math.hypot(s.x - u.x, s.y - u.y) > 1 && near(sim, C, s) < FC.use, T = d < FC.use || to ? against(sim, u) : null;
      const was = !!T && d < FC.use && !(u._speed > 1.2) && has(sim, C, T, u.x, u.y, u.posture);
      C.men.push({ id: u.id, c, d, T, was, bound: !was && !!T && to && has(sim, C, T, s.x, s.y, 'crouch'), lost: 0, know: 0, how: '', w: 0, told: false });
    }
    return true;
  }
  /* let go: what the men near it hear (the player's ears have it from the list the picture is drawn from: falling-audio.ts) */
  function letGo(sim     , C     )       {
    C.loose = true;
    if (sim.soundEvent && S.soundLevelModel && S.soundLevelModel.on) sim.soundEvent('machinery', C.x, C.y, { L1: FC.L1, by: null });
  }
  /* its boxes and its crown x metres down, the crown f shut */
  function lower(sim     , C     , x        , shut        )       {
    C.ids.forEach((id        , i        ) => {
      const o = sim.objects[id];
      if (!o || !(o.hp > 0)) return;
      const top = Math.max(0, C.z[i] + C.h[i] - x), foot = Math.max(0, C.z[i] - x);
      o.z = foot; o.h = top - foot;
    });
    const t = C.tree != null ? sim.trees[C.tree] : null, f = t && t.crown != null ? sim.foliage[t.crown] : null;
    if (f && !f.gone) {
      if (C.z0 == null) { C.z0 = f.z0; C.z1 = f.z1; C.r = f.r; }
      const q = C.fold > 0 ? S.arenaTree.crown(t.kind, shut) : null;
      if (q) f.r = Math.min(C.r, q.r);
      f.z0 = Math.max(0, (q ? q.z0 : C.z0) - x); f.z1 = Math.max(0, (q ? q.z1 : C.z1) - x);
      sim.foliageLook = (sim.foliageLook || 0) + 1;
    }
  }
  function gone(sim     , C     )       {
    C.state = 2; C.goneAt = sim.time;
    for (const id of C.ids) { const o = sim.objects[id]; if (o && o.hp > 0) { o.hp = 0; o.sunk = C.n + 1; if (sim.structureFell) sim.structureFell(o); } }
    const t = C.tree != null ? sim.trees[C.tree] : null;
    /* taken away, as one erased from the sandbox is, and not brought down: a stem with no strength left is felled
       (trees.ts), and would lie across its own plate */
    if (t) { t.felled = true; t.removed = true; const f = t.crown != null ? sim.foliage[t.crown] : null; if (f) f.gone = true; sim.foliageLook = (sim.foliageLook || 0) + 1; }
    /* whoever noticed it has seen one go: 1 any of them, 2 a tree, which shuts first */
    for (const q of C.men) if (q.know) { const u = sim.unitById ? sim.unitById(q.id) : sim.units[q.id]; if (u) u.fallWise = Math.max(u.fallWise || 0, t ? 2 : 1); }
    FC.stats.gone++;
    if (sim.fallen) sim.fallen.gone++;
  }

  /* ---- who knows --------------------------------------------------------------------------------------------------- */
  /* the loudest thing at his ears that is not the cover: the place itself, or any shot of the last third of a second */
  function din(sim     , u     )         {
    let L = sim.soundBackground ? sim.soundBackground(u.x, u.y) : 55;
    if (u.deafUntil > sim.time) return 200;
    for (const v of sim.units) {
      if (!(sim.time - (v.shotAt ?? -99) < FC.shotFor)) continue;
      L = Math.max(L, S.receivedLevel(v.suppressor ? 120 : 144, Math.hypot(v.x - u.x, v.y - u.y), 0));
    }
    return L;
  }
  const RUNS = [1], LOOK      = { x: 0, y: 0, path: RUNS, _speed: 3, posture: 'stand', shotAt: -99, vehicle: false };
  /* how fast he makes it out going, a second: the battle's own eye on a thing that moves, by the law his certainty of a man
     builds by (weapons.ts perceive), if there is a line from his eye to its near face */
  function sees(sim     , u     , C     , c        , top        )         {
    if (!sim.eyeWeight || top < .3) return 0;
    LOOK.x = C.x; LOOK.y = C.y; LOOK._llT = undefined;
    const e = sim.eyeWeight(u, LOOK, c);
    if (!(e.rate > 0)) return 0;
    const rate = e.rate, r = sim.objects[C.ids[0]], w = r ? Math.min(r.w, r.d) / 2 + .1 : .9, k = c > w ? w / c : 0;
    const g = sim.heightAt ? (x        , y        ) => sim.heightAt(x, y) : () => 0;
    const eye = u.posture === 'prone' ? .35 : u.posture === 'crouch' ? 1.1 : 1.6, bx = C.x + (u.x - C.x) * k, by = C.y + (u.y - C.y) * k;
    if (sim.losBlocked && sim.losBlocked({ x: u.x, y: u.y, z: g(u.x, u.y) + eye }, { x: bx, y: by, z: g(bx, by) + Math.min(1.7, top * .8) }, null, null)) return 0;
    return rate / (.45 + c / 150);
  }
  /* how long it takes him to take it in, s, and whether that is a man who has frozen */
  function taking(sim     , u     )                                {
    const p = u.person || (sim.ensurePerson ? sim.ensurePerson(u) : null);
    const k = clamp((((p && p.traits && p.traits.composure) ?? .5) + ((p && p.training) ?? .5)) / 2, 0, 1);
    const m = sim.mindOf ? sim.mindOf(u) : null, bpm = m && m.bpm || u.bpm || 80, A = clamp((bpm - 115) / 60, 0, 1);
    const over = FC.react[2] * Math.max(0, A - k);
    return { t: (FC.react[0] + FC.react[1] * (1 - k) * (1 - k)) * (u.fallWise > 0 ? FC.wise : 1) + over, froze: over >= FC.froze };
  }
  function settle(sim     , C     , u     , q     , did        )       {
    FC.stats[did]++;
    if (sim.fallen) sim.fallen[did] = (sim.fallen[did] || 0) + 1;
    if (FC.tally) FC.tally({ t: sim.time, sim, u, cover: C, how: q ? q.how : '', did });
  }
  function watch(sim     , C     )       {
    const now = sim.time, moving = C.state === 1, shutting = moving && now < C.at + C.fold, loud = shutting ? FC.motors : FC.L1;
    if (!moving && now - C.goneAt > FC.afterwards) {
      /* over: whoever it uncovered and never knew */
      for (const q of C.men) if (q.lost && q.was && !q.told) { const u = sim.unitById ? sim.unitById(q.id) : sim.units[q.id]; if (able(u)) settle(sim, C, u, q, 'unaware'); }
      C.men = null; C.state = 3;
      return;
    }
    const top = moving ? Math.max(0, C.H - S.coverDrop(now - C.at - C.fold)) : 0;
    for (const q of C.men) {
      if (q.told) continue;
      const u = sim.unitById ? sim.unitById(q.id) : sim.units[q.id];
      if (!able(u)) continue;
      if (moving) q.d = near(sim, C, u);
      /* he has gone from it, or been given another place, on his own account */
      if (!q.lost && (q.was && q.d > FC.use || q.bound && (!u.slot || near(sim, C, u.slot) > FC.use))) q.was = q.bound = false;
      if ((q.was || q.bound) && !q.lost && (q.was ? !has(sim, C, q.T, u.x, u.y, u.posture) : !has(sim, C, q.T, u.slot.x, u.slot.y, 'crouch'))) {
        q.lost = now;
        if (q.was) { FC.stats.uncovered++; if (sim.fallen) sim.fallen.uncovered++; } else FC.stats.bound++;
      }
      if (!q.know && moving) {
        let how = '';
        if (q.d < FC.touch && !shutting) how = 'felt';
        else if (S.receivedLevel && S.receivedLevel(loud, q.c, 0) > din(sim, u) + FC.over) how = 'heard';
        else if ((q.w += sees(sim, u, C, q.c, top) * FC.every) >= .9) how = 'seen';
        if (how) { q.know = now; q.how = how; FC.stats[how]++; if (sim.startle) sim.startle(u, { x: C.x, y: C.y }, 'cover'); }
      }
      let early = false;
      if (q.know && !q.lost && q.was && shutting && u.fallWise === 2) { q.lost = now; early = true; FC.stats.early++; }
      if (!q.know || !q.lost) continue;
      q.told = true;
      takesIn(sim, C, u, q.how, q.T, !q.was, early);
    }
  }
  function takesIn(sim     , C     , u     , how        , T     , bound         , early         )       {
    if (sim.mindHas && !sim.mindHas(u, 'lostcover')) { settle(sim, C, u, { how }, 'still'); return; }
    const k = taking(sim, u), now = sim.time;
    u.coverGone = { t: now, at: now + k.t, froze: k.froze && !bound, x: C.x, y: C.y, T, how, did: '', until: 0, n: C.n, bound, early };
  }
  /* a place that counted on it, and has nothing now: as it stood it would have been in the way of most of his danger's lines
     there, and nothing else is */
  function counted(sim     , C     , T     , p     )          {
    const g = sim.heightAt ? (px        , py        ) => sim.heightAt(px, py) : () => 0;
    TO.x = p.x; TO.y = p.y; TO.z = g(p.x, p.y) + .8;
    let a = 0, b = 0;
    for (const k of SIDES) {
      aside(T, p.x, p.y, k, FROM); FROM.z = g(FROM.x, FROM.y) + 1.5;
      if (C.ids.some((id        , i        ) => { const o = { ...sim.objects[id], z: C.z[i], h: C.h[i] }; return SIM.segmentBox(FROM, TO, sim.worldBox ? sim.worldBox(o) : o); })) a++;
      if (!sim.ray(FROM, TO)) b++;
    }
    return a * 2 > SIDES.length && b * 2 > SIDES.length;
  }
  /* the men whose places are behind what has gone, and who did not know: each finds out as he comes up to it, if he is
     looking that way, or at three metres if he is not */
  const MET = new WeakSet     ();                        // the places somebody has found bare already
  function finds(sim     )       {
    for (const u of sim.units) {
      const s = u.slot;
      if (!s || MET.has(s) || u.coverGone || !able(u) || Math.hypot(s.x - u.x, s.y - u.y) > FC.empty) continue;
      const C = sim.fallingCovers.find((q     ) => q.goneAt != null && near(sim, q, s) < FC.use);
      if (!C) continue;
      const c = Math.hypot(C.x - u.x, C.y - u.y), T = against(sim, u);
      if (!T || c > FC.empty || !counted(sim, C, T, s)) continue;
      if (c > 3 && sim.eyeWeight) { LOOK.x = C.x; LOOK.y = C.y; LOOK._llT = undefined; if (!(sim.eyeWeight(u, LOOK, c).rate > .3)) continue; }
      MET.add(s);
      FC.stats.came++;
      takesIn(sim, C, u, 'came', T, Math.hypot(s.x - u.x, s.y - u.y) > 1, false);
    }
  }

  /* ---- what he does ------------------------------------------------------------------------------------------------ */
  const PROBE      = { x: 0, y: 0, posture: 'stand', team: 0, id: -1 }, THERE      = { x: 0, y: 0, facing: 0, posture: 'stand', shotAt: -99, team: 0 };
  /* how fast the men he knows of could hit him at a place, in a posture, a second: each from the five places he could be in,
     as ready as he is now */
  function danger(sim     , u     , them       , x        , y        , posture        )         {
    PROBE.x = x; PROBE.y = y; PROBE.posture = posture; PROBE.team = u.team; PROBE.id = u.id;
    let l = 0;
    for (const e of them) {
      const off = DM.atan2(y - e.y, x - e.x) - (e.facing ?? e.angle ?? 0);
      THERE.posture = e.posture; THERE.shotAt = e.shotAt; THERE.team = e.team;
      for (const k of SIDES) {
        aside(e, x, y, k, THERE);
        THERE.facing = DM.atan2(y - THERE.y, x - THERE.x) - off;
        l += sim.hurtRate(PROBE, THERE, Math.max(1, Math.hypot(THERE.x - x, THERE.y - y))) / SIDES.length;
      }
    }
    return l;
  }
  /* the race: hit first, at rates a (him) and b (them), over the time he thinks ahead */
  const first = (a        , b        , T        ) => a + b > 1e-6 ? a / (a + b) * (1 - DM.exp(-(a + b) * T)) : 0;
  function choose(sim     , u     , G     )      {
    const them        = [], T = against(sim, u) || G.T;
    for (const id of u.seen || []) { const e = sim.entity ? sim.entity(id) : null; if (e && e.alive && e.team !== u.team && !e.vehicle && them.length < FC.most) them.push(e); }
    const sees = them.length > 0;
    /* one he only knows of: where he knows him to be, and turned this way, for all he knows */
    if (!sees && T) them.push({ x: T.x, y: T.y, facing: DM.atan2(u.y - T.y, u.x - T.x), posture: 'stand', shotAt: -99, team: 1 - u.team });
    if (!them.length || !sim.hurtRate) return { did: 'still' };
    const armed = (u.rounds || 0) > 0 && (!sim.canShoot || sim.canShoot(u)), aim = them[0];
    const mine = (posture        ) => {
      if (!armed || !sees) return 0;
      if (posture !== 'stand' && sim.viewFrom && !sim.viewFrom({ x: u.x, y: u.y }, aim, posture)) return 0;
      const f = { x: u.x, y: u.y, facing: u.facing, angle: u.angle, posture, shotAt: sim.time, team: u.team };
      return sim.hurtRate(aim, f, Math.max(1, Math.hypot(aim.x - u.x, aim.y - u.y)));
    };
    let best      = null;
    const offer = (did        , p        , o      ) => { if (!best || p < best.p) best = { did, p, ...(o || {}) }; };
    const here = (posture        ) => first(danger(sim, u, them, u.x, u.y, posture), mine(posture), FC.ahead);
    /* there and behind it: what the way costs him, then the place */
    const walks = !u.injury || !u.injury.mobility || u.injury.mobility === 'walk', pace = walks ? FC.run : FC.crawl;
    const going = (x        , y        , view         ) => {
      const t = Math.hypot(x - u.x, y - u.y) / pace, a = danger(sim, u, them, (u.x + x) / 2, (u.y + y) / 2, walks ? 'stand' : 'prone') * (walks ? FC.moving : 1), over = 1 - DM.exp(-a * t);
      return over + (1 - over) * first(danger(sim, u, them, x, y, walks ? 'crouch' : 'prone'), view && armed && sees ? mine('crouch') : 0, Math.max(0, FC.ahead - t));
    };
    /* as he is: where he kneels, or on to the place he was going to */
    offer('still', G.bound && u.slot ? going(u.slot.x, u.slot.y, false) : here(u.posture));
    if (sees && armed) { if (walks) { offer('fought', here('stand'), { posture: 'stand' }); offer('fought', here('crouch'), { posture: 'crouch' }); } }
    else if (walks && u.posture === 'stand') offer('low', here('crouch'), { posture: 'crouch' });
    offer('low', here('prone'), { posture: 'prone' });
    const taken        = [{ x: G.x, y: G.y }];   // not behind the one that is going
    for (const v of sim.units) if (v !== u && v.team === u.team && v.alive && v.slot && Math.hypot(v.slot.x - u.x, v.slot.y - u.y) < FC.reach) taken.push(v.slot);
    const c = sim.findCover ? sim.findCover(u, them[0], u, { radius: FC.reach, spacing: 1.4, taken, fire: armed }) : null;
    if (c) {
      const d = Math.hypot(c.x - u.x, c.y - u.y);
      if (d > .8) offer('ran', going(c.x, c.y, !!c.view), { to: c, d, pace, posture: walks ? 'stand' : 'prone' });
    }
    return best;
  }
  /* Asked on each of his thinks, after his reflexes and a man at arm's length (ai-soldier.ts aiThink), and before his errand
     and his place: true while what his cover did to him has the say. */
  P.coverLost = function (           u     )          {
    const G = u.coverGone, now = this.time;
    if (!G) return false;
    if (now < G.at) {
      if (!G.froze) return false;
      u.path = []; u.intent = 'Frozen: what he was behind is gone';
      return true;
    }
    /* flat, he looks again: a man waits on his belly for the moment to get up and go */
    if (G.did === 'low' && now >= G.until && now - G.t < FC.again) { G.did = ''; G.more = true; }
    if (!G.did) {
      const rec = this.fallingCovers && this.fallingCovers[G.n], q = { how: G.how };
      if (G.froze && !G.more) settle(this, rec, u, q, 'froze');
      const T = against(this, u) || G.T;
      if (!G.more && now - G.t > 6 || !T) { if (!G.more) settle(this, rec, u, q, 'still'); u.coverGone = null; return false; }
      const c = choose(this, u, G);
      G.did = c.did; G.p = c.p; G.posture = c.posture;
      if (!G.more || c.did === 'ran') settle(this, rec, u, q, c.did);
      const own = u.stanceOrder && u.stanceOrder !== 'auto';
      if (c.did === 'ran') {
        const at = { x: c.to.x, y: c.to.y };
        u.path = this.pathTo(u, at); u.goal = at; u.rush = null; u.slotPace = 'sprint'; if (!own) u.posture = c.posture;
        u.errand = { until: now + 2 + 2 * c.d / c.pace, at, why: 'What he was behind is gone: running for other cover' };
        u.intent = 'What he was behind is gone: running for other cover, ' + Math.round(c.d) + ' m';
        /* his place was behind it: his place is where he is going, until his section gives him another */
        if (u.slot && (G.bound || Math.hypot(u.slot.x - u.x, u.slot.y - u.y) < 3)) u.slot = { ...u.slot, x: at.x, y: at.y, id: c.to.id };
        u.coverGone = null;
        return true;
      }
      if (c.did === 'still') { u.coverGone = null; return false; }
      G.until = now + (c.did === 'low' ? FC.hold.low : FC.hold.fight);
    }
    if (now >= G.until) { u.coverGone = null; u.slotMoved = true; return false; }
    u.path = [];
    if (!u.stanceOrder || u.stanceOrder === 'auto') u.posture = G.posture;
    u.intent = G.did === 'low' ? 'What he was behind is gone: flat where he is' : 'What he was behind is gone: shooting it out';
    if (u.slot && this.firePlan) this.firePlan(u, u.slot, false);
    return true;
  };

  /* ---- the system -------------------------------------------------------------------------------------------------- */
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'covers.fall', reads: ['objects', 'units'], writes: ['objects', 'foliage', 'minds'], every: FC.every, phase: 'start',
    when: (sim     ) => FC.on === true && !!(sim.fallingCovers && sim.fallingCovers.length),
    run(sim     )       {
      const L = sim.fallingCovers, now = sim.time;
      if (!sim.fallen) sim.fallen = { of: L.length, gone: 0, uncovered: 0 };
      let moved = false, crowns = false, listed = false;
      for (const C of L) {
        if (C.state > 1 || now < C.at) continue;
        if (C.state === 0) { if (!begin(sim, C)) continue; listed = true; }
        const t = now - C.at, x = S.coverDrop(t - C.fold);
        if (t >= C.fold && !C.loose) letGo(sim, C);
        lower(sim, C, Math.min(C.H, x), C.fold > 0 ? S.arenaTree.fold(t, C.fold) : 0); moved = true; if (C.tree != null) crowns = true;
        if (x >= C.H) { gone(sim, C); listed = true; }
      }
      /* before the next line of sight is asked (operations.ts THE RULE) */
      if (moved) { sim.rebuildSpatial(); if (crowns && sim.rebuildFoliage) sim.rebuildFoliage(); }
      /* for the page: those on their way, and what each was before it went */
      if (listed) { const on = L.filter((C     ) => C.state === 1).map((C     ) => ({ n: C.n, at: C.at, fold: C.fold, H: C.H, ids: C.ids, h: C.h, z: C.z, tree: C.tree })); sim.sinking = on.length ? on : null; }
      for (const C of L) if (C.men && (C.state === 1 || C.state === 2)) watch(sim, C);
      if (sim.fallen.gone && Math.round(now / FC.every) % 4 === 0) finds(sim);
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);

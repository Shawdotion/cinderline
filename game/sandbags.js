/* GENERATED from src/sandbags.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Heave (piece E) — sandbag works laid a bag at a time, and props that become bodies when they are moved.

   A sandbag work used to appear whole: an engineer stood at it for its time (seven to twenty-four seconds), and a box of
   sand a metre high and three long was there. Here it is built as it is built: a wall of bags in courses, each bag
   filled, carried and laid by the man building it, and the battle's cover is the bags laid so far.

     THE PLAN      The work's box (its length, its thickness, its height, as engineering.js and the fixtures give it)
                   is laid out in bags, 0.50 m long, 0.28 m wide and 0.11 m high laid and patted (things.ts's sandbag):
                   stretchers along the wall, as many rows as the thickness takes, as many courses as its height, each
                   course shifted half a bag on the one under it so no joint runs through two courses (a running bond;
                   every field manual's sandbag wall). A hasty wall for a man lying behind it (2.2 x 0.6 x 0.85 m) is 4
                   bags by 2 rows by 8 courses, 60 bags; a firing position (3 x 0.7 x 1.05) 108; a sandbag wall 108.
     A BAG         Filled where he stands behind the work, from the ground there. Hand filling goes at about 20 bags an
                   hour a man (Dig in 7.56: a county flood guide's "20 per hour per person", Johnson County, Iowa; a UK
                   defence source's "approximately 20 bags per hour" for hand filling): 3 minutes a bag in sand, so 220 s
                   x the soil's factor to fill and 15 s to tie (7.40 had 40 s and 6 s, from the earth a man moves in an
                   hour, which leaves out the bag: holding it open, filling it full and even, tying it, and was four
                   times too fast); gravel, rubble and clay go in slower, frozen ground hardly at all, and a road gives
                   no soil (he finds soil within 15 m, or the work is given up). Filled, it is a sandbag of things.ts on the
                   ground; he takes it on his shoulder (handle.ts), carries it to its place, lays it there and pats it
                   down (1.5 s: it is set where it was meant to go, in its course). Where filled bags lie near the work
                   (a lorry's load of them), he carries those instead of filling his own.
     THE COVER     The battle knows the wall by its bags laid: for each course and row, one of the battle's boxes for
                   each run of bags lying in their places, carrying the work's own name (an emplacement is still an
                   emplacement to the gunner who braces in it), growing as he lays them. So the wall gives cover from its
                   first course, a hand's breadth at a time, as a real one does. A bag knocked out of its place (a blast,
                   a hull, a man) leaves its run, which closes over what is left.
     TIME          One man alone: a hasty wall of 60 bags about four hours. With his section at it (a work party: the
                   engineer and up to four men, while the section is quiet), about fifty minutes. Ten minutes of quiet
                   see eight or nine bags laid. That is the true cost of a sandbag wall; where the time is not there, the wall is
                   not there.
     A PARTY       (Dig in 7.56) The men of a builder's section near his work, once the section has been settled (not
                   travelling or bounding) and out of contact for 45 s, join it, up to four: the gunner stays on his gun and the commander on his watch. Every man of
                   the work goes by one rule: a filled bag lying ready, he carries it to the next place; none, he fills one
                   where he kneels behind the wall, each at his own place along it. Each takes the first place in the
                   plan's order that no other man is carrying to and that the bags under it can take. Contact, or the
                   section moving on, and they go back to their posts; what they laid stays laid. The player's own wall
                   is worked so by his section.

   S.sandbagModel.on false: works appear whole as before. EST unless a source is named. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const DM = root.CinderDMath;
  const TH = S.thingsModel;
  if (!TH) return;
  const abs = Math.abs;
  const clamp = (v        , a        , b        ) => v < a ? a : v > b ? b : v;
  const dist = (a     , b     ) => Math.hypot(a.x - b.x, a.y - b.y);

  const SB      = {
    on: true,
    /* the works laid in bags: those of sand */
    works: { sandbags: true, scrape: true, position: true, emplacement: true }                           ,
    /* s: a bag's fill in loam and its tie (about 20 bags an hour a man by hand: 180 s a bag in sand, see A BAG), and the
       pat that sets it */
    fill: 220, tie: 15, pat: 1.5,
    /* the ground's kinds (chassis-ground.ts) against loam, to fill a bag from (Infinity: no soil there) */
    soil: { sand: 0.75, beach: 0.75, loam: 1, plough: 0.9, forest: 1.2, mud: 1.4, marsh: 1.5, track: 1.4, gravel: 1.6, rubble: 1.8,
      road: Infinity, setts: Infinity, bed: Infinity, seabed: Infinity, 'gravel bed': Infinity }                          ,
    frozen: 4,                           // frozen ground: a pick, not a spade (EST)
    pairFar: 4,                          // (Heavy things) m from his soil to the place: further, he fills a pair and carries both
    soilSearch: 15,                      // m: how far he looks for soil when he stands on a road
    dump: 20,                            // m: filled bags lying this near the work are carried instead
    hpPerM3: 105,                        // the battle's hp for a cubic metre of sandbag wall (the sandbag fixture's 220 for 2.1 m^3)
    stats: { works: 0, bags: 0, filled: 0, laid: 0, done: 0, unlaid: 0, converted: 0, props: 0 },
  };
  S.sandbagModel = SB;
  const BAG = () => TH.kinds.sandbag;
  const HB = () => S.handleModel;

  /* ---- the plan ------------------------------------------------------------------------------------------------------ */

  /* A small hash for the hand-laid look: each bag a centimetre or so off and a degree or two turned, the same every time */
  function jit(k        , salt        )         { let h = Math.imul(k + 1, 0x9e3779b1) ^ Math.imul(salt + 7, 0x85ebca6b); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; return ((h >>> 0) / 4294967296) - 0.5; }
  /* The bags of a box (centre x, y; w along x, d along y; height h; its base on the ground): slots in laying order. */
  function planBags(sim     , x        , y        , w        , d        , h        )        {
    const B = BAG(), along = w >= d ? 0 : 1, L = Math.max(w, d), D = Math.min(w, d);
    const nl = Math.max(1, Math.round(L / B.l)), nr = Math.max(1, Math.round(D / B.w)), nc = Math.max(1, Math.round(h / B.h));
    const ax = along === 0 ? 1 : 0, ay = along === 0 ? 0 : 1, cx = -ay, cy = ax;      // along the wall, and across it
    const yaw = along === 0 ? 0 : Math.PI / 2, pitch = L / nl;
    const slots        = [];
    for (let c = 0; c < nc; c++) {
      const odd = c % 2 === 1 && nl > 1, n = odd ? nl - 1 : nl, a0 = -L / 2 + pitch / 2 + (odd ? pitch / 2 : 0);
      for (let r = 0; r < nr; r++) {
        const across = -D / 2 + (r + 0.5) * (D / nr);
        for (let i = 0; i < n; i++) {
          const k = slots.length, a = a0 + i * pitch + jit(k, 1) * 0.02, b = across + jit(k, 2) * 0.02;
          const sx = x + ax * a + cx * b, sy = y + ay * a + cy * b;
          const g = sim.heightAt ? sim.heightAt(sx, sy) : 0;
          slots.push({ k, c, r, i, x: sx, y: sy, z: g + c * B.h + B.h / 2, yaw: yaw + jit(k, 3) * 0.06, laid: false, t: null,
            a0: a - pitch / 2, a1: a + pitch / 2, along, across: b });
        }
      }
    }
    return slots;
  }

  /* ---- the cover: a box of the battle's for each run of laid bags in a course and row ---------------------------------- */

  function rebuildRuns(sim     , W     , c        , r        )       {
    const B = BAG(), key = c + '|' + r;
    const S0 = W.slots.filter((q     ) => q.c === c && q.r === r).sort((p     , q     ) => p.i - q.i);
    const runs        = [];
    let cur      = null;
    for (const q of S0) {
      if (!q.laid) { cur = null; continue; }
      if (!cur) { cur = { a0: q.a0, a1: q.a1, n: 0, z0: q.z - B.h / 2, across: q.across }; runs.push(cur); }
      cur.a1 = q.a1; cur.n++; cur.z0 = Math.min(cur.z0, q.z - B.h / 2);
    }
    const objs = W.runs.get(key) || [];
    const along = W.along, ax = along === 0 ? 1 : 0, ay = along === 0 ? 0 : 1, cx = -ay, cy = ax, rw = W.D / W.nr;
    for (let k = 0; k < Math.max(runs.length, objs.length); k++) {
      const R = runs[k];
      let o = objs[k];
      if (!R) { if (o && o.hp > 0) { o.hp = 0; o.away = true; } continue; }
      const len = R.a1 - R.a0, am = (R.a0 + R.a1) / 2;
      const ox = W.x + ax * am + cx * R.across, oy = W.y + ay * am + cy * R.across;
      const bw = along === 0 ? len : rw, bd = along === 0 ? rw : len;
      const g = sim.heightAt ? sim.heightAt(ox, oy) : 0, zb = Math.max(0, R.z0 - g);
      const hp = Math.max(1, SB.hpPerM3 * len * rw * B.h);
      if (!o) {
        o = sim.object(ox, oy, bw, bd, B.h, 'sand', hp, zb);
        o.fixture = W.type; o.team = W.team; if (W.why) o.why = W.why; o.drawnBy = 'bags'; o.bagWork = W.id;
        objs[k] = o;
      } else {
        o.x = ox; o.y = oy; o.w = bw; o.d = bd; o.h = B.h; o.z = zb; o.maxHp = hp; o.away = false;
        if (!(o.hp > 0)) o.hp = hp;
      }
    }
    W.runs.set(key, objs);
    if (sim.requestGridRebuild) sim.requestGridRebuild(); else if (sim.rebuildSpatial) sim.rebuildSpatial();
  }
  /* A bag set in its place: where it was meant to go, at rest, its run grown. */
  function lay(sim     , W     , q     , t     )       {
    t.px = q.x; t.py = q.y; t.pz = q.z;
    const c = DM.cos(q.yaw / 2), s = DM.sin(q.yaw / 2);
    t.qw = c; t.qx = 0; t.qy = 0; t.qz = s;
    TH.api.matrix(t);
    t.vx = t.vy = t.vz = 0; t.wx = t.wy = t.wz = 0;
    t.asleep = true; t.still = 0; t.host = null; t.hl = null;
    t.sup = W.slots.filter((p     ) => p.laid && p.t && p.c === q.c - 1 && abs(p.across - q.across) < 0.05 && p.a1 > q.a0 && p.a0 < q.a1).map((p     ) => p.t);
    t.footZ = sim.heightAt ? sim.heightAt(t.px, t.py) : 0;
    TH.setAside(sim, t);
    t.slot = q; t.work = W;
    q.laid = true; q.t = t;
    SB.stats.laid++;
    rebuildRuns(sim, W, q.c, q.r);
  }
  /* A laid bag moved out of its place leaves its run (things.ts calls this as it wakes). */
  function unlay(sim     , t     )       {
    const q = t.slot, W = t.work;
    if (!q || !W) return;
    q.laid = false; q.t = null; t.slot = null;
    SB.stats.unlaid++;
    rebuildRuns(sim, W, q.c, q.r);
  }
  SB.unlay = unlay;

  /* ---- a work in bags -------------------------------------------------------------------------------------------------- */

  let WID = 1;
  function workOf(sim     , box     , type        , team        , why        )      {
    const B = BAG(), L = Math.max(box.w, box.d), D = Math.min(box.w, box.d);
    const W      = { id: 'bw' + (WID++), type, team, why, x: box.x, y: box.y, w: box.w, d: box.d, h: box.h, along: box.w >= box.d ? 0 : 1,
      L, D, nr: Math.max(1, Math.round(D / B.w)), runs: new Map(), next: 0, fillT: 0, bag: null, fill: null, need: 0,
      /* (Dig in 7.56) its party: the section, the side behind it, the men at it, when it was last looked for men, since when
         the section has been settled, and whether it is the player's wall open to his section */
      section: null, rear: null, party: [], recruitAt: 0, settledAt: null, open: false,
      /* (Heavy things) the first of a pair of sacks, filled and waiting while he fills the second */
      pairT: null };
    W.slots = planBags(sim, box.x, box.y, box.w, box.d, box.h);
    SB.stats.works++; SB.stats.bags += W.slots.length;
    (sim.bagWorks || (sim.bagWorks = [])).push(W);
    return W;
  }
  /* Where he fills his bags: behind the work, on soil; and how long a bag takes there. */
  function spoilOf(sim     , s     , W     )      {
    const st = sim.groundState ? sim.groundState() : null;
    const tryAt = (x        , y        ) => {
      const k = sim.groundKindAt ? sim.groundKindAt(x, y) : 'loam';
      let f = SB.soil[k] != null ? SB.soil[k] : 1;
      if (st && st.frozen && f < Infinity) f *= SB.frozen;
      return f < Infinity ? { x, y, f, kind: k } : null;
    };
    const w0 = s.work || { x: W.x, y: W.y + W.D / 2 + 1.2 };
    let best = tryAt(w0.x, w0.y);
    if (!best) {
      for (let r = 2; r <= SB.soilSearch && !best; r += 2) for (let a = 0; a < 8 && !best; a++) {
        const ang = a * Math.PI / 4, x = w0.x + DM.cos(ang) * r, y = w0.y + DM.sin(ang) * r;
        best = tryAt(x, y);
      }
    }
    return best;
  }
  /* Filled bags lying near the work and not in a wall: he takes those first. */
  function bagNear(sim     , W     , u     )      {
    let best = null, bd = SB.dump;
    for (const t of sim.things || []) {
      if (t.kind !== 'sandbag' || t.slot || t.held || t.claimed != null || t.broken || t.host) continue;
      const d = Math.hypot(t.px - W.x, t.py - W.y);
      if (d < bd) { bd = d; best = t; }
    }
    return best;
  }

  /* The work's first bag: a site (battlefield.js startBuild) of sand is laid in bags. */
  const baseStart = P.startBuild;
  if (baseStart) P.startBuild = function (           u     , type        ) {
    const ok = baseStart.apply(this, arguments);
    if (ok && SB.on && TH.on && SB.works[type] && u && u.buildSite) {
      const s = u.buildSite, F = S.fixtures && S.fixtures[type];
      const box = { x: s.x, y: s.y, w: s.w || (F && F.w) || 3, d: s.d || (F && F.d) || 0.7, h: (F && F.h) || 1 };
      s.bags = workOf(this, box, type, s.team, s.why || '');
      s.bags.site = s;
    }
    return ok;
  };

  /* One engineer's work on a site in bags, every step: to the spoil, fill, carry, lay; under fire he stops and keeps
     his head down. Its laid bags stay where he leaves them. */
  function workStep(sim     , s     , dt        )       {
    const W = s.bags, u = sim.unitById ? sim.unitById(s.builder) : null;
    if (!u || !u.alive) { endSite(sim, s, null, false); return; }
    if (u.buildSite !== s) return;
    if (W.next >= W.slots.length && W.slots.every((q     ) => q.laid)) { endSite(sim, s, u, true); return; }
    if ((u.suppression || 0) > 0.35 || (u.seen || []).some((id     ) => { const e = sim.entity ? sim.entity(id) : null; return e && e.alive && dist(e, u) < 60; })) {
      s.status = 'UNDER FIRE';
      if (u.haul) sim.haulStop(u, 'Under fire: the bag is dropped');
      return;
    }
    /* (On the call 7.235) stepping aside for a load going by (grasp.ts make way): the work waits for him, and he takes it up
       again after (set back at it every step, a man filling bags stood in a log's way and was walked into) */
    if (u.makeWay) { s.status = 'MAKING WAY'; return; }
    /* (Dig in 7.56) his section, while it is quiet, comes to the work */
    if (PARTY.on) { if (!W.section) { W.section = u.squad; W.rear = rearOf(W, s.work); } recruit(sim, W, u); }
    /* his haul is this work's to drive: an engineer at a work does not think as other men do (battlefield.js thinkUnit) */
    if (u.haul) { s.status = u.haul.phase === 'putting' ? 'LAYING' : u.haul.phase === 'go' ? 'TO THE BAG' : 'CARRYING'; HB().haulStep(sim, u); return; }
    if (u.carry || u.hands) return;
    /* the next place: (Dig in 7.56) the first in order that is free, that no other man of the work is carrying to, and that
       the bags under it can take (a bag knocked out is laid again) */
    while (W.next < W.slots.length && W.slots[W.next].laid) W.next++;
    const q = nextPlace(W, u);
    if (!q) { if (W.slots.every((p     ) => p.laid)) endSite(sim, s, u, true); else s.status = 'WAITING'; return; }
    const then = (sm     , uu     , t     ) => { if (!q.laid) lay(sm, W, q, t); if (q.claimed === u.id) q.claimed = null; W.next = Math.max(W.next, q.k + 1); t.claimed = null; };
    /* (Fill and lay 7.43.6) over its place and down into it, not pressing the bags laid beside it (handle.ts, things.ts) */
    const to = { x: q.x, y: q.y, z: q.z, yaw: q.yaw, reach: 0.85, then, above: true, into: W };
    /* filled bags lying near: carried instead */
    const near = bagNear(sim, W, u);
    if (near) { q.claimed = u.id; if (sim.haulStart(u, near, to, 'Carrying a sandbag to the wall')) { s.status = 'CARRYING'; return; } q.claimed = null; }
    /* else filled here */
    if (!W.fill) { W.fill = spoilOf(sim, s, W); if (!W.fill) { s.status = 'NO SOIL'; endSite(sim, s, u, false); return; } W.need = SB.fill * W.fill.f + SB.tie; }
    const F = W.fill;
    if (Math.hypot(F.x - u.x, F.y - u.y) > 1.1) {
      s.status = 'TO THE SPOIL';
      if (!u.path.length || sim.time - (W.pathT || 0) > 3) { u.path = sim.pathTo ? sim.pathTo(u, F) : []; W.pathT = sim.time; }
      return;
    }
    u.path = []; u.posture = 'crouch'; s.status = 'FILLING';
    W.fillT += dt;
    u.intent = 'Filling sandbag ' + (q.k + 1) + ' of ' + W.slots.length;
    s.progress = W.next / W.slots.length;
    if (W.fillT < W.need) return;
    W.fillT = 0;
    const a = u.angle || 0;
    /* (Heavy things) soil far from his work: the first of a pair lies by him (his) while he fills the second, and he carries
       them a sack in each hand */
    const far = Math.hypot(F.x - q.x, F.y - q.y) >= SB.pairFar;
    const t = sim.thingAdd('sandbag', { x: F.x + DM.cos(a + (W.pairT ? 0.6 : 0)) * 0.45, y: F.y + DM.sin(a + (W.pairT ? 0.6 : 0)) * 0.45, yaw: a + Math.PI / 2 });
    if (!t) return;
    SB.stats.filled++;
    const q2 = far && !W.pairT ? W.slots.find((p     ) => p !== q && !p.laid && p.claimed == null && canLay(W, p)) : null;
    if (q2) { t.claimed = u.id; W.pairT = t; return; }
    const first = W.pairT && sim.things.indexOf(W.pairT) >= 0 && !W.pairT.held ? W.pairT : null;
    W.pairT = null;
    if (first) {
      const qa = W.slots.find((p     ) => !p.laid && (p.claimed == null || p.claimed === u.id) && canLay(W, p));
      const qb = qa ? W.slots.find((p     ) => p !== qa && !p.laid && p.claimed == null && canLay(W, p)) : null;
      if (qa && qb) {
        const toA = { x: qa.x, y: qa.y, z: qa.z, yaw: qa.yaw, reach: 0.85, above: true, into: W, then: (sm     , uu     , th     ) => { if (!qa.laid) lay(sm, W, qa, th); if (qa.claimed === u.id) qa.claimed = null; th.claimed = null; } };
        const toB = { x: qb.x, y: qb.y, z: qb.z, yaw: qb.yaw, reach: 0.85, above: true, into: W, then: (sm     , uu     , th     ) => { if (!qb.laid) lay(sm, W, qb, th); if (qb.claimed === u.id) qb.claimed = null; th.claimed = null; } };
        qa.claimed = u.id; qb.claimed = u.id; first.claimed = null;
        if (sim.haulStart(u, first, toA, 'Carrying two sandbags to the wall', { t, to: toB })) { s.status = 'CARRYING'; SB.stats.pairs = (SB.stats.pairs || 0) + 1; return; }
        qa.claimed = null; qb.claimed = null;
      }
      first.claimed = null;
    }
    q.claimed = u.id;
    if (sim.haulStart(u, t, to, 'Laying sandbag ' + (q.k + 1) + ' of ' + W.slots.length)) s.status = 'CARRYING'; else q.claimed = null;
  }

  /* ---- a work party (Dig in 7.56) --------------------------------------------------------------------------------------- */

  const PARTY      = {
    on: true,
    max: 4,          // men of the section at one work besides its builder (the gun and the commander keep watch)
    reach: 30,       // m: from the work, the men who come to it
    quiet: 45,       // s: the section this long out of contact (engineering.js's WORKS.quiet), and this long settled
    every: 2,        // s: between looks for men
    walk: 1.1,       // m: as near his place behind the wall as a filler kneels
  };
  SB.party = PARTY;
  S.workPartyModel = PARTY;                 // its own switch (the proof's SWITCHES_OFF=workPartyModel)
  /* The next place a man of the work lays in: the first in the plan's order that is free, not taken by another of the
     work, and that the bags under it can take (men laying side by side: the next in order may sit on a place another is
     still carrying to) */
  function nextPlace(W     , u     )      {
    for (const q of W.slots) if (!q.laid && (q.claimed == null || q.claimed === u.id) && canLay(W, q)) return q;
    return null;
  }
  /* which way is behind the wall: toward where its builder works it from */
  function rearOf(W     , p     )           {
    const dx = p ? p.x - W.x : 0, dy = p ? p.y - W.y : 1;
    return W.along === 0 ? [0, dy >= 0 ? 1 : -1] : [dx >= 0 ? 1 : -1, 0];
  }
  const secOf = (sim     , key     ) => sim.sectionAI ? sim.sectionAI[key] : null;
  const quiet = (sim     , key     ) => { const sec = secOf(sim, key); return !sec || sim.time - (sec.lastContactAt != null ? sec.lastContactAt : -1e9) >= PARTY.quiet; };
  /* his place in the section's layout stands (it is not moving off) and is near the work: a section on the move does not dig */
  const holding = (v     , W     ) => !!(v.slot && v.slot.posture !== 'move' && dist(v.slot, W) < PARTY.reach + 5);
  const enemyNear = (sim     , u     , r        ) => (u.seen || []).some((id     ) => { const e = sim.entity ? sim.entity(id) : null; return e && e.alive && dist(e, u) < r; });
  /* Men of the work's section near it, quiet, their hands free, not the gun, the commander or its builder */
  /* The party's two rules, for every job the men of a section are spared for (a work in bags; Tailgate 7.58: a lorry to
     unload): whether the section has been settled and quiet long enough, on the job's own clock (job.settledAt), and
     whether a man can be spared */
  function settledLong(sim     , key     , job     )          {
    /* settled: not travelling or bounding (its drill, ai-section.js), and so for as long as it has been quiet: a section
       that halts for a breath on its way forward does not down tools (battle360, seed 3: four men joined a scrape 16 s in
       and were gone with their section at 21 s) */
    const sec = secOf(sim, key), moving = !!(sec && (sec.drill === 'TRAVEL' || sec.drill === 'BOUND'));
    if (moving) job.settledAt = null; else if (job.settledAt == null) job.settledAt = sim.time;
    return !moving && sim.time - job.settledAt >= PARTY.quiet && quiet(sim, key);
  }
  function spare(sim     , v     , team        , node     , lead     )          {
    return !!(v && v.alive && !v.incapacitated && !v.vehicle && !v.possessed && v !== lead && v.team === team &&
      v.weapon !== 'MG' && v.weapon !== 'ENGINEER' && !(node && v.id === node.leader) && !v.workParty && !v.buildSite && !v.workAside &&
      !v.haul && !v.carry && !v.hands && !v.dragging && !v.carried && !v.mounted && !v.boarded && !((v.suppression || 0) > 0.2) &&
      !enemyNear(sim, v, 80));
  }
  PARTY.settledLong = settledLong; PARTY.spare = spare;
  PARTY.holdingNear = (v     , at     , r        ) => !!(v.slot && v.slot.posture !== 'move' && dist(v.slot, at) < r);
  function recruit(sim     , W     , lead     )       {
    if (sim.time < (W.recruitAt || 0)) return;
    W.recruitAt = sim.time + PARTY.every;
    W.party = (W.party || []).filter((id     ) => { const v = sim.unitById ? sim.unitById(id) : null; return v && v.alive && v.workParty === W; });
    if (!settledLong(sim, W.section, W)) return;
    if (W.party.length >= PARTY.max || W.slots.every((q     ) => q.laid)) return;
    const node = sim.commandNet && sim.commandNet.squads ? sim.commandNet.squads[W.section] : null;
    const men = sim.sectionMembers ? sim.sectionMembers(W.section) : sim.units.filter((v     ) => v.squad === W.section);
    const cand = men.filter((v     ) => spare(sim, v, W.team, node, lead) && dist(v, W) < PARTY.reach && holding(v, W)).sort((a     , b     ) => dist(a, W) - dist(b, W));
    for (const v of cand) {
      if (W.party.length >= PARTY.max) break;
      v.workParty = W; v.partyFill = null; v.path = []; v.goal = null;
      v.intent = 'Helping with the ' + (W.type === 'scrape' ? 'hasty cover' : W.type === 'emplacement' ? 'gun position' : 'sandbag wall');
      W.party.push(v.id);
      SB.stats.helpers = (SB.stats.helpers || 0) + 1;
    }
  }
  /* back to his post: the bag he carries let fall, the place he was carrying to free for another */
  function leave(sim     , W     , v     , why               )       {
    if (v.haul) sim.haulStop(v, null);
    for (const q of W.slots) if (q.claimed === v.id) q.claimed = null;
    v.workParty = null; v.partyFill = null;
    W.party = (W.party || []).filter((id     ) => id !== v.id);
    if (why) v.intent = why;
  }
  /* his place to fill at: behind the wall, along it by his place in the party (one either side of its middle, then
     further out), on soil (as spoilOf finds it) */
  function fillSpot(sim     , W     , v     )      {
    const i = W.party.indexOf(v.id), off = [-0.9, 0.9, -1.8, 1.8, 0][i < 0 ? 4 : Math.min(4, i)];
    const r = W.rear || [0, 1], back = W.D / 2 + 1.3, ax = W.along === 0 ? 1 : 0, ay = W.along === 0 ? 0 : 1;
    const x = W.x + r[0] * back + ax * off, y = W.y + r[1] * back + ay * off;
    return spoilOf(sim, { work: { x, y } }, W);
  }
  /* One man of the party, every step: the rule above */
  function partyStep(sim     , W     , v     , dt        )       {
    /* (On the call 7.235) a man of the party stepping aside for a load: his part waits */
    if (v && v.makeWay) return;
    if (!v || !v.alive || v.incapacitated || v.workParty !== W) { if (v) leave(sim, W, v, null); else W.party = W.party.filter((id     ) => sim.unitById && sim.unitById(id)); return; }
    if ((v.suppression || 0) > 0.35 || enemyNear(sim, v, 60) || !quiet(sim, W.section)) { leave(sim, W, v, 'Contact: back to his post'); return; }
    if (!holding(v, W)) { leave(sim, W, v, 'Moving on with the section'); return; }
    if (v.haul) { HB().haulStep(sim, v); return; }
    if (v.carry || v.hands) return;
    const q = nextPlace(W, v);
    if (!q) { leave(sim, W, v, W.slots.every((p     ) => p.laid) ? 'The wall is up' : null); return; }
    const near = bagNear(sim, W, v);
    if (near) {
      q.claimed = v.id;
      const then = (sm     , uu     , t     ) => { if (!q.laid) lay(sm, W, q, t); if (q.claimed === v.id) q.claimed = null; t.claimed = null; };
      if (sim.haulStart(v, near, { x: q.x, y: q.y, z: q.z, yaw: q.yaw, reach: 0.85, then, above: true, into: W }, 'Carrying a sandbag to the wall')) { v.partyFill = null; return; }
      q.claimed = null;
    }
    let F = v.partyFill;
    if (!F) {
      const sp = fillSpot(sim, W, v);
      if (!sp) { leave(sim, W, v, 'No soil to fill from'); return; }
      F = v.partyFill = { x: sp.x, y: sp.y, t: 0, need: SB.fill * sp.f + SB.tie, pathT: -1e9 };
    }
    if (Math.hypot(F.x - v.x, F.y - v.y) > PARTY.walk) {
      v.posture = 'stand';
      if (!v.path || !v.path.length || sim.time - F.pathT > 3) { v.path = sim.pathTo ? sim.pathTo(v, F) : []; F.pathT = sim.time; }
      return;
    }
    v.path = []; v.posture = 'crouch'; F.t += dt;
    v.intent = 'Filling a sandbag for the wall';
    if (F.t < F.need) return;
    const a = v.angle || 0;
    const t = sim.thingAdd('sandbag', { x: F.x + DM.cos(a) * 0.45, y: F.y + DM.sin(a) * 0.45, yaw: a + Math.PI / 2 });
    if (t) SB.stats.filled++;
    v.partyFill = null;
  }
  /* the works with a party, or the player's own wall open to his section */
  function partyWorks(sim     )        { return (sim.bagWorks || []).filter((W     ) => !W.done && ((W.party && W.party.length) || W.open)); }
  function partiesStep(sim     , dt        )       {
    for (const W of partyWorks(sim)) {
      if (W.open) {
        const lead = sim.unitById ? sim.unitById(W.player) : null;
        if (!lead || !lead.alive || W.slots.every((q     ) => q.laid)) { W.open = false; if (W.slots.every((q     ) => q.laid)) W.done = true; }
        else recruit(sim, W, lead);
      }
      for (const id of [...(W.party || [])]) partyStep(sim, W, sim.unitById ? sim.unitById(id) : null, dt);
    }
  }
  /* A man of a party does not think as other men do while he works: he looks about him (perception), and the work's step
     moves him (as an engineer at his work, battlefield.js thinkUnit) */
  const baseThinkParty = P.thinkUnit;
  if (baseThinkParty) P.thinkUnit = function (           u     ) {
    if (PARTY.on && u && u.alive && u.workParty && !u.possessed) { if (this.perceive) this.perceive(u); return; }
    return baseThinkParty.apply(this, arguments);
  };
  /* The work ended: done (every bag laid: the battle's books as a work finished), or left where it stands. */
  function endSite(sim     , s     , u     , done         )       {
    const W = s.bags;
    sim.sites = (sim.sites || []).filter((v     ) => v !== s);
    if (u && u.buildSite === s) { u.buildSite = null; u.commitUntil = 0; u.path = []; if (u.haul) sim.haulStop(u, null); }
    W.done = done; W.site = null;
    if (done) {
      SB.stats.done++;
      if (sim.engineering) sim.engineering.completed++;
      if (sim.log) sim.log('ENGINEERING', s.type + ' completed, ' + W.slots.length + ' sandbags laid');
    } else if (sim.engineering) sim.engineering.cancelled++;
  }

  /* ---- the player's own sandbag work (Fill and lay 7.43.6) ----------------------------------------------------------------

     The man under the player's hand builds as the engineers build: a work of bags of their size, paid from the same
     stores, filled from the same soil at the same rate, laid in the same places in the same courses. Only the choosing is
     the player's: where the wall goes (across his look, its near face where he looks), where he fills (where he kneels),
     and which free place a bag goes into (the one nearest his look that the bags under it can take). */
  const PW = {
    near: 25,       // m: a wall of his side's this near is the one he fills bags for
    reach: 1.25,    // m: from his feet to a place he lays a bag in (the haul's 0.75 past the bag, and his lean over a wall)
    far: 0.9,       // m: the nearest to his feet a wall is marked
    ground: 2.2,    // m: how far off the ground he looks at may be, for E on the ground
    move: 0.4,      // m: moved this far from where he kneels to fill, he has stopped filling
  };
  SB.player = PW;
  /* the places under q in the course below: the same row, overlapping its length */
  const under = (W     , q     ) => W.slots.filter((p     ) => p.c === q.c - 1 && abs(p.across - q.across) < 0.05 && p.a1 > q.a0 + 0.01 && p.a0 < q.a1 - 0.01);
  /* A place a bag can go now: free, and on the ground or on bags laid in every place under it (a bag bridging a gap
     sags into it) */
  function canLay(W     , q     )          {
    if (q.laid) return false;
    if (q.c === 0) return true;
    const U = under(W, q);
    return U.length > 0 && U.every((p     ) => p.laid);
  }
  SB.canLay = canLay;
  SB.lay = lay;
  /* The works of his side near a point, with places left */
  const worksNear = (sim     , u     , r        ) => (sim.bagWorks || []).filter((W     ) => !W.done && (W.team === u.team || W.team === -1) &&
    Math.hypot(W.x - u.x, W.y - u.y) < r + W.L / 2 && W.slots.some((q     ) => !q.laid));
  /* The place his bag would go: of the places he can lay now within his reach, the one nearest where he looks (a lower
     course first where two are as near) */
  function slotFor(sim     , u     , L     )      {
    const a = u.angle || 0, lx = L ? L.x : u.x + DM.cos(a) * 0.8, ly = L ? L.y : u.y + DM.sin(a) * 0.8;
    let best      = null, bd = Infinity, bw      = null;
    for (const W of worksNear(sim, u, PW.reach + 1)) {
      for (const q of W.slots) {
        if (q.laid || Math.hypot(q.x - u.x, q.y - u.y) > PW.reach || !canLay(W, q)) continue;
        const d = Math.hypot(q.x - lx, q.y - ly) + q.c * 0.01;
        if (d < bd) { bd = d; best = q; bw = W; }
      }
    }
    return best ? { W: bw, q: best } : null;
  }
  P.playerSlot = function (           u     , L     )      {
    if (!SB.on || !TH.on || !u || !u.carry || !u.carry.t || u.carry.t.kind !== 'sandbag') return null;
    return slotFor(this, u, L);
  };
  /* E with a sandbag in his hands, a place in reach: laid in it, as the engineer lays his (the put, and the bag set in its
     place at its end) */
  P.playerLayBag = function (           u     , L     )      {
    const s = this.playerSlot(u, L);
    if (!s) return { ok: false, words: '' };
    if (u.hands) return { ok: false, words: 'His hands are busy' };
    const { W, q } = s, t = u.carry.t;
    u.carry.to = { x: q.x, y: q.y, z: q.z, yaw: q.yaw, above: true, then: (sm     , uu     , tt     ) => {
      /* laid if the place is still free and the bag came to it (his hands put it there) */
      if (tt === t && !q.laid && Math.hypot(tt.px - q.x, tt.py - q.y) < 0.25) { lay(sm, W, q, tt); W.byPlayer = (W.byPlayer || 0) + 1; }
    } };
    if (!this.handsStart(u, 'put', { at: u.carry.to })) { u.carry.to = null; return { ok: false, words: 'His hands are busy' }; }
    t.layInto = W;
    return { ok: true, words: 'Laying it in the wall: course ' + (q.c + 1) + ', bag ' + (q.k + 1) + ' of ' + W.slots.length, W, q };
  };
  /* (Edge to edge 7.299) What his own hands can build, in the build menu's order (pov-control.ts): the works of the battle
     that are laid in bags, each at the size and the cost to the stores the engineers' own has (battlefield.js and
     engineering.js S.fixtures), by the name the engineers give it; and a bag to fill. A work's name is said with "a". */
  SB.playerKinds = [
    { type: 'sandbags', name: 'sandbag wall' },
    { type: 'scrape', name: 'hasty wall' },
    { type: 'position', name: 'fighting position' },
    { type: 'emplacement', name: 'gun position' },
    { type: 'fill', name: 'sandbag to fill' },
  ];
  const kindName = (type        ) => { const k = SB.playerKinds.find((q     ) => q.type === type); return k ? k.name : type; };
  /* what the build menu opens on: a bag to fill where a work of his side with places left is near him, else what he chose
     last, else the sandbag wall */
  P.playerBuildFirst = function (           u     , last         )         {
    if (u && worksNear(this, u, PW.near).length) return 'fill';
    return last && SB.playerKinds.some((q     ) => q.type === last && q.type !== 'fill') ? last : 'sandbags';
  };
  /* The work E on the ground would mark (the engineers' sandbag wall, or another of SB.playerKinds), across his look
     (along the map's axis nearest across it: the battle's boxes stand square to the map), its near face where he
     looks; or why not */
  P.playerCanWall = function (           u     , L     , type         )      {
    const kind = type || 'sandbags', F = S.fixtures && S.fixtures[kind], A = 'A ' + kindName(kind);
    if (!SB.on || !TH.on || !F || !SB.works[kind] || !u || !L || !L.ground) return { ok: false, words: '' };
    const d = Math.hypot(L.x - u.x, L.y - u.y);
    if (d < PW.far) return { ok: false, words: A + ': look a little further off' };
    const a = DM.atan2(L.y - u.y, L.x - u.x), alongX = abs(DM.sin(a)) >= abs(DM.cos(a));
    const w = alongX ? F.w : F.d, dd = alongX ? F.d : F.w;
    const x = L.x + (alongX ? 0 : Math.sign(DM.cos(a)) * F.d / 2), y = L.y + (alongX ? Math.sign(DM.sin(a)) * F.d / 2 : 0);
    const box = { x, y, w, d: dd, h: F.h };
    const n = planBags(this, x, y, w, dd, F.h).length;
    if (x < 4 || y < 4 || x > this.map.w - 4 || y > this.map.h - 4) return { ok: false, words: A + ': not this near the edge' };
    if ((this.solids ? this.solids() : []).some((o     ) => abs(x - o.x) < (o.w + w) / 2 + 0.2 && abs(y - o.y) < (o.d + dd) / 2 + 0.2)) return { ok: false, words: A + ': something is in the way there' };
    if (this.units.some((v     ) => v.alive && abs(v.x - x) < w / 2 + 0.4 && abs(v.y - y) < dd / 2 + 0.4)) return { ok: false, words: A + ': a man is standing there' };
    const have = this.supplies ? this.supplies[u.team] : Infinity;
    if (have < F.cost) return { ok: false, words: A + ': the stores have ' + Math.floor(have) + ' of the ' + F.cost + ' it takes' };
    return { ok: true, words: 'E mark a ' + kindName(kind) + ' here, across your look: ' + F.w + ' m, ' + n + ' bags, ' + F.cost + ' of the stores' + (have < Infinity ? ' (' + Math.floor(have) + ')' : ''), box, n, type: kind };
  };
  P.playerMarkWall = function (           u     , L     , type         )      {
    const c = this.playerCanWall(u, L, type);
    if (!c.ok || !u.possessed) return c;
    const F = S.fixtures[c.type];
    if (this.supplies) this.supplies[u.team] -= F.cost;
    const W = workOf(this, c.box, c.type, u.team, c.type === 'sandbags' ? 'his own wall' : 'his own ' + kindName(c.type));
    W.player = u.id;
    /* (Dig in 7.56) his section works it with him while it is quiet: behind it is the side he marked it from */
    W.section = u.squad; W.rear = rearOf(W, u); W.open = PARTY.on;
    SB.stats.playerWalls = (SB.stats.playerWalls || 0) + 1;
    return { ok: true, words: 'A ' + kindName(c.type) + ' marked: ' + W.slots.length + ' bags. Now fill them from the ground behind it', W };
  };
  /* Fill where he kneels: the soil there and how long a bag takes from it; or why not */
  P.playerCanFill = function (           u     )      {
    if (!SB.on || !TH.on || !u) return { ok: false, words: '' };
    if (u.carry) return { ok: false, words: 'His hands are full' };
    if (u.posture === 'prone') return { ok: false, words: 'He must kneel to fill a bag' };
    const st = this.groundState ? this.groundState() : null, k = this.groundKindAt ? this.groundKindAt(u.x, u.y) : 'loam';
    let f = SB.soil[k] != null ? SB.soil[k] : 1;
    if (st && st.frozen && f < Infinity) f *= SB.frozen;
    if (!(f < Infinity)) return { ok: false, words: 'No soil to fill a bag from here (' + k + ')' };
    const need = SB.fill * f + SB.tie;
    return { ok: true, words: 'E fill a sandbag here: about ' + Math.round(need) + ' s in ' + k + (st && st.frozen ? ', frozen' : ''), need, f, kind: k };
  };
  P.playerFill = function (           u     )      {
    if (!u || !u.possessed || !u.alive || u.incapacitated) return { ok: false, words: '' };
    const c = this.playerCanFill(u);
    if (!c.ok) return c;
    if (u.hands) return { ok: false, words: 'His hands are busy' };
    u.bagFill = { x: u.x, y: u.y, t: 0, need: c.need, f: c.f, kind: c.kind };
    if (u.posture !== 'crouch' && this.playerStance) this.playerStance(u, 'crouch');
    const L = this.bagFillers || (this.bagFillers = []);
    if (L.indexOf(u) < 0) L.push(u);
    return { ok: true, words: 'Filling a sandbag: about ' + Math.round(c.need) + ' s in ' + c.kind };
  };
  P.playerStopFill = function (           u     )       { if (u && u.bagFill) { u.bagFill = null; u.intent = 'Filling stopped'; } };
  /* E on the ground with his hands empty: (Edge to edge 7.299) only what he chose to build in the build menu (`want`: a
     type of SB.playerKinds), never offered unasked. It was a bag to fill if a wall of his side was near, else a wall to
     mark, whenever he looked at the ground within 2.2 m: so the offer stood over most of what he looked at while he
     walked, and an E pressed to lean round a corner marked a wall and spent the stores. */
  P.playerGroundAct = function (           u     , L     , want         )      {
    if (!SB.on || !TH.on || !u || u.carry || !want) return null;
    if (want === 'fill') return { act: 'fill', ...this.playerCanFill(u) };
    if (!L || !L.ground || Math.hypot(L.x - u.x, L.y - u.y) > PW.ground) return { act: 'wall', ok: false, words: 'A ' + kindName(want) + ': look at the ground a step or two ahead' };
    return { act: 'wall', ...this.playerCanWall(u, L, want) };
  };
  /* Each step: his fill goes on while he kneels where he began, hands free; done, a sandbag of the battle's lies at his
     knees, to take up (Take hold) and carry to its place */
  function fillStep(sim     , dt        )       {
    const L = sim.bagFillers;
    for (let i = L.length - 1; i >= 0; i--) {
      const u = L[i], F = u.bagFill;
      if (!F || !u.alive || u.incapacitated || !u.possessed || u.carry || u.hands || u.posture === 'prone' || Math.hypot(u.x - F.x, u.y - F.y) > PW.move) {
        if (F && u.alive) { u.bagFill = null; u.intent = 'Filling stopped'; }
        L.splice(i, 1);
        continue;
      }
      F.t += dt;
      u.intent = 'Filling a sandbag';
      if (F.t < F.need) continue;
      const a = u.angle || 0;
      const t = sim.thingAdd('sandbag', { x: u.x + DM.cos(a) * 0.45, y: u.y + DM.sin(a) * 0.45, yaw: a + Math.PI / 2 });
      if (t) SB.stats.filled++;
      u.bagFill = null; u.intent = 'A sandbag filled';
      L.splice(i, 1);
    }
  }

  /* ---- an old wall turned to bags when it is first moved (a blast, a hull) --------------------------------------------- */

  /* A sandbag wall the battle had as one box (a map's, the lab's, a work finished whole) becomes the bags it is made of,
     each laid in its place and asleep, the box set aside and its runs standing for it: so a blast or a hull meets the
     bags, not a block. Returns the work. */
  P.wallToBags = function (           o     )      {
    if (!SB.on || !TH.on || !o || o.drawnBy || o.thing || !(o.hp > 0) || o.material !== 'sand') return null;
    const g = this.heightAt ? this.heightAt(o.x, o.y) : 0;
    const W = workOf(this, { x: o.x, y: o.y, w: o.w, d: o.d, h: o.h }, o.fixture || 'sandbags', o.team != null ? o.team : -1, o.why || '');
    const share = o.maxHp > 0 ? o.hp / o.maxHp : 1;
    for (const q of W.slots) {
      const t = this.thingAdd('sandbag', { x: q.x, y: q.y, z: q.z, yaw: q.yaw });
      if (!t) continue;
      lay(this, W, q, t);
    }
    W.next = W.slots.length; W.done = true;
    /* what was left of it: its runs take its share */
    if (share < 1) for (const objs of W.runs.values()) for (const r of objs) if (r && r.hp > 0) r.hp = Math.max(1, r.hp * share);
    o.hp = 0; o.away = true; o.bagged = W.id;
    void g;
    SB.stats.converted++;
    if (this.requestGridRebuild) this.requestGridRebuild();
    return W;
  };

  /* ---- props: a battle object that becomes a body when something moves it --------------------------------------------- */

  /* Which of the battle's loose boxes are props, and as what: a crate, a chest of drawers, a bed, a table... their box and
     mass are the object's own (holdout.js's rule: its box at its material's piece weight), so they are moved and tipped as
     what they are. */
  const PROP_FIX                         = { crate: 'crate', crates: 'crate', aid: 'crate', ammo: 'crate', stall: 'table' };
  function propKind(o     )                {
    if (!o || o.thing || o.drawnBy || !(o.hp > 0) || o.building != null && !o.furniture) return null;
    if (o.furniture) return /bed|cot|bunk/.test(String(o.furniture)) ? 'table' : /chair|stool/.test(String(o.furniture)) ? 'chair' : 'table';
    return PROP_FIX[o.fixture] || null;
  }
  /* The object made a body of its kind, its own box and mass, at rest where it stood; the object is its box in the battle
     from now on (the same object: whatever named it still has it). */
  P.thingFromObject = function (           o     )      {
    const kind = propKind(o);
    if (!kind || !TH.on) return null;
    const M = root.CinderMaterials, row = M ? M.of(o) : null, pk = row && row.pieceKg != null ? row.pieceKg : 400;
    const along = o.w >= o.d ? 0 : Math.PI / 2, l = Math.max(o.w, o.d), w = Math.min(o.w, o.d);
    const m = clamp(o.w * o.d * o.h * pk, 5, 600);
    const g = this.heightAt ? this.heightAt(o.x, o.y) : 0, K = TH.kinds[kind];
    const cz = K.cgz != null ? K.cgz * (o.h / K.h) : o.h / 2;
    const t = this.thingAdd(kind, { x: o.x, y: o.y, z: g + (o.z || 0) + cz + 0.002, yaw: along }, { l, w, h: o.h, m, label: o.furniture ? String(o.furniture === true ? 'Furniture' : o.furniture) : K.name, awake: true });
    if (!t) return null;
    t.obj = o; o.thing = t; o.loose = true; t.ohp = o.hp;
    t.ox = t.px; t.oy = t.py;
    SB.stats.props++;
    if (this.requestGridRebuild) this.requestGridRebuild();
    return t;
  };
  SB.propKind = propKind;

  /* An engineer at a work in bags who is carrying one stands to carry it (battlefield.js's thinkUnit crouches a man at his
     work, each time he thinks) */
  const baseThink = P.thinkUnit;
  if (baseThink) P.thinkUnit = function (           u     ) {
    if (SB.on && u && u.alive && u.buildSite && u.buildSite.bags && (u.haul || u.carry) && !((u.suppression || 0) > 0.6)) {
      if (this.perceive) this.perceive(u);
      u.posture = 'stand';
      return;
    }
    return baseThink.apply(this, arguments);
  };

  if (root.CinderEngine) root.CinderEngine.system({
    name: 'sandbags',
    reads: ['units', 'things', 'ground'], writes: ['things', 'objects', 'units.work'],
    phase: 'end', before: ['things'],
    when: (sim     ) => SB.on && (!!(sim.sites && sim.sites.length && sim.sites.some((s     ) => s.bags)) || !!(sim.bagFillers && sim.bagFillers.length) ||
      !!(sim.bagWorks && sim.bagWorks.length && partyWorks(sim).length)),
    run(sim     , dt        ) {
      for (const s of [...sim.sites]) if (s.bags) workStep(sim, s, dt);
      /* (Fill and lay 7.43.6) the player's man filling where he kneels */
      if (sim.bagFillers && sim.bagFillers.length) fillStep(sim, dt);
      /* (Dig in 7.56) the work parties */
      if (PARTY.on && sim.bagWorks && sim.bagWorks.length) partiesStep(sim, dt);
    },
  });
  root.CinderSandbags = { model: SB, planBags, canLay, slotFor };
})(typeof globalThis !== 'undefined' ? globalThis : this);

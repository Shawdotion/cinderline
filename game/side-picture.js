/* GENERATED from src/side-picture.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* What the side knows 7.316 — the side's picture: a brief for every mission, the last patrol's word and the company net's,
   each turned into the beliefs (expectation.ts) of every man who has been told it, so a section dropped anywhere starts
   from what its side knows, not from nothing.

   What a man believed came from what he had seen or heard, what a mate called, his own section's contact and, in a few
   modes (an exercise's position, a drill's figures, a raid's posts), a brief. In a skirmish or a battle nobody had been
   told anything: on a 3 km skirmish the men walked for forty minutes believing the enemy was nowhere, and the company
   commander's picture (ai-picture.ts), which every section's reports reach, went no further than his own planning: a
   section 400 m from a fight learnt of it when the rounds came in.

   THE SIDE'S PICTURE is the company's log: what the side knows of the enemy, each word with where it puts him, how sure
   it is, when it was true and how long a thing of its kind stays put. Three kinds of word go in.

     HIGHER'S BRIEF   what the side was told before the battle: the enemy's positions as the last look from above found
                      them, an hour before the start (EST). The look is the battle's own: from 300 m up and 300 m back
                      toward our side (EST, a drone's oblique look), each enemy man shows as much as the battle's line of
                      sight lets him (sim.ray: walls, roofs, the lie of the ground) and the leaves let through (trees.ts
                      foliageAlong); a man indoors does not show. A group seen at E men's worth is reported with sureness
                      1 - e^-E, the chance the look found any of it; one below 0.2 is not in the brief. It is put where
                      its seen men were, off by the look's own error (40 m, EST), as wide as they were spread.
     THE LAST PATROL  a patrol went out three hours before the start (EST: a night patrol, back before first light) to the
                      enemy nearest our side and watched from 200 m short of it (EST) on the way in. What it saw is what
                      the battle's line of sight and leaves show, from a kneeling eye there, of the men within 250 m
                      (EST: what a night sight makes out): each man with more than half of him showing, grouped within
                      15 m, put where he was to a twentieth of the range (EST), machine guns, launchers and vehicles named.
     THE NET          every report that reaches the company commander and is news (nothing already passed within 50 m in
                      the last minute and a half, EST) is put on the company net to all stations: he says it (comms.ts
                      transmit: the net may be busy, and a word that would wait too long is not sent), and each section
                      leader whose set his reaches (ai-net.ts radioLink) has it once it has been said.

   How long a word holds depends on what it is about. A position the enemy means to hold is still held hours later (even
   odds after 6 h, EST); a force that means to move has likely gone within the hour (EST). The brief says which the enemy
   means, from his mission (DEFEND or HOLD, or anything else). A force that means to move waits where it was seen until
   it steps off, which the brief takes to be the battle's start (in a meeting both sides cross their start lines at the
   same hour): its clock of moving runs from then, its sureness from when it was seen. A word off the net is about men in
   a fight, and keeps the battle's own clock for those (expectation.ts EX.stay, EX.half).

   WHO KNOWS WHAT. Every man is briefed at his first moment on the field: at the start, the brief and the patrol's word; a
   section placed later, the whole picture as it stands then (its commander was briefed before it was sent in). A word off
   the net reaches the section leader; he passes it to the men within voice range (ai-net.ts NET.voice), and each man who
   has it to the mates of his section within voice range, a man to a man each second.

   THE MISSION BRIEF (P.missionBrief): the side's mission as its mode says it (ai-company.ts missionFor), the objectives,
   the enemy's intent as the brief has it, by when (the operation's limit) and how much it matters (EST by the mission's
   kind), with the brief's and the patrol's words: what the spoken brief and the sections' pace (pace.ts) read.

   Not yet: what the company commander plans on (ai-company.ts reads his 72 s picture, not the log); section leaders
   overhearing each other's reports on a shared net; the enemy's intent read from what the patrol saw him doing.
   Switch: S.sidePictureModel.on (false: nothing is built or passed and nobody is briefed: the battle is as before). */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath;
  const SP      = S.sidePictureModel = S.sidePictureModel || {};
  if (SP.on === undefined) SP.on = true;
  Object.assign(SP, {
    every: 1,                                          // s: words gathered, said, delivered and passed on
    /* higher's last look: how long before the start (s), from how high and how far back toward our side (m), its error
       (m), sections whose centres lie within join (m) are one position, a group seen below least is not in the brief */
    look: { age: 3600, up: 300, back: 300, err: 40, join: 120, least: 0.2 },
    /* the last patrol: how long before the start (s), how far short of the enemy it stopped (m), what its sight reached
       (m), its eye (m over the ground), the share of a man that must show, men within group (m) are one word, its error
       (a share of the range, and at least least m), how sure */
    patrol: { age: 10800, off: 200, reach: 250, eye: 0.9, show: 0.5, group: 15, err: 0.05, least: 5, sure: 0.9 },
    hold: { stay: 21600, half: 43200 },                // s: a position the enemy means to hold (EST)
    move: { stay: 3600, half: 21600 },                 // s: a force that means to move (EST)
    /* the net: at most one word a team every s (s), a word older than fresh (s) is not worth saying, nothing passed
       within near (m) in the last again (s) makes it news, most words a transmission, a word's error (m) for a sighting
       and for firing heard, and the least sureness each must carry to be passed on */
    net: { every: 20, fresh: 60, again: 90, near: 50, most: 3, sight: 10, sound: 30, sureSight: 0.8, sureSound: 0.35 },
    /* how much a mission matters, by its kind (EST): getting out alive, holding, taking; anything else; practice */
    matters: { WITHDRAW: 0.9, EVACUATE: 0.9, DEFEND: 0.8, HOLD: 0.8, SEIZE: 0.7, ATTACK: 0.7, ASSAULT: 0.7, other: 0.5, practice: 0.3 },
    /* the spoken brief: said or not, and how long its parts may wait for the net before the moment has gone (s) */
    spoken: { on: true, most: 60 },
    stats: { built: 0, briefed: 0, words: 0, said: 0, dropped: 0, heard: 0, passed: 0, spoken: 0 }
  });
  /* declared where each is made, so men and hulls keep one layout (soldier-shape.ts, vehicles.ts, the battle's) */
  if (S.soldierShape) S.soldierShape.fields.push('knows');
  if (S.vehicleShape && Array.isArray(S.vehicleShape.later)) S.vehicleShape.later.push('knows', 'expect');
  if (Array.isArray(S.battleShape)) S.battleShape.push('sideKnows');
  const on = () => SP.on === true;
  const able = (u     ) => !!u && u.alive && !u.dead && !u.zombie && !u.vehicle && !u.incapacitated && !u.editorRemoved && !u.civilian;
  /* a vehicle's crew is a record inside its hull (crew.ts), not a battle man: the hull holds what they know */
  const hull = (v     ) => !!v && v.vehicle && v.alive !== false && !v.dead && !v.editorRemoved && (v.team === 0 || v.team === 1);
  const h01 = (a        , b        ) => { let h = Math.imul((a | 0) ^ 0x85ebca6b, 2246822507) ^ Math.imul(b | 0, 3266489917); h ^= h >>> 15; h = Math.imul(h, 668265263); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
  /* Two independent standard normals keyed by (a, b): a named error (the look's, the patrol's), never the battle's dice. */
  function gauss(a        , b        ) {
    const r = Math.sqrt(-2 * DM.ln(Math.max(1e-9, h01(a, b)))), q = 2 * Math.PI * h01(a, b + 7919);
    return [r * DM.cos(q), r * DM.sin(q)];
  }
  const seedOf = (sim     ) => ((sim.operationSeed ?? sim.seed ?? 0) | 0);
  const gz = (sim     , x        , y        ) => (sim.heightAt ? sim.heightAt(x, y) : 0);
  const safe = (f           ) => { try { return f(); } catch (e) { return null; } };

  /* ---- what a look shows ------------------------------------------------------------------------------------------ */

  /* How much of m an eye at `eye` sees, 0 to 1: nothing past a wall, a roof or the ground (sim.ray), what the leaves let
     through (trees.ts, as foliageSee weighs it), the middle of him as he lies, kneels or stands, a vehicle's body. */
  function shows(sim     , eye     , m     , skip        ) {
    const veh = !!m.vehicle;
    const body = { x: m.x, y: m.y, z: (sim.zBase ? sim.zBase(m) : gz(sim, m.x, m.y)) + (m.z || 0) +
      (veh ? (m.h || 2) * 0.6 : m.posture === 'prone' ? 0.25 : m.posture === 'crouch' ? 0.65 : 1.05) };
    if (sim.ray && sim.ray(eye, body, veh ? m : null)) return 0;
    const T = S.treeModel, leaves = sim.foliageAlong ? sim.foliageAlong(eye, body, skip) : 0;
    return leaves > 0 && T ? DM.exp(-T.hide * leaves * (veh ? 0.45 : 1)) : 1;
  }
  /* The other side as a look finds it: its men (a man riding is his vehicle) by section, its vehicles, and sections
     whose centres lie within SP.look.join of each other taken as one position. */
  function groupsOf(sim     , foe        ) {
    const bySq = new Map            (), parts          = [];
    for (const u of sim.units) {
      if (!able(u) || u.team !== foe || u.mounted) continue;
      const k = u.squad != null ? u.squad : 'u' + u.id;
      let a = bySq.get(k); if (!a) bySq.set(k, a = []); a.push(u);
    }
    for (const a of bySq.values()) parts.push(a);
    for (const v of sim.vehicles || []) if (v.team === foe && v.alive !== false && !v.editorRemoved && !v.dead) parts.push([v]);
    const centre = (a       ) => ({ x: a.reduce((s, m) => s + m.x, 0) / a.length, y: a.reduce((s, m) => s + m.y, 0) / a.length });
    const gs = parts.map((men) => ({ men, c: centre(men) }));
    for (let joined = true; joined;) {
      joined = false;
      for (let i = 0; i < gs.length && !joined; i++) for (let j = i + 1; j < gs.length; j++) {
        if (Math.hypot(gs[i].c.x - gs[j].c.x, gs[i].c.y - gs[j].c.y) >= SP.look.join) continue;
        const men = gs[i].men.concat(gs[j].men);
        gs[i] = { men, c: centre(men) }; gs.splice(j, 1); joined = true; break;
      }
    }
    return gs;
  }
  /* Where our side stands: its men on the ground, or the middle of the map. */
  function ours(sim     , team        ) {
    let x = 0, y = 0, n = 0;
    for (const u of sim.units) if (able(u) && u.team === team && !u.mounted) { x += u.x; y += u.y; n++; }
    return n ? { x: x / n, y: y / n } : { x: (sim.map ? sim.map.w : 0) / 2, y: (sim.map ? sim.map.h : 0) / 2 };
  }
  const kindOf = (sim     , m     ) => (m.vehicle ? 'vehicle' : sim.contactKind ? sim.contactKind(m) : 'infantry');

  /* Higher's last look: each position as much of it as showed from above. */
  function lookFrom(sim     , team        , groups       , us     ) {
    const L = SP.look, out        = [], seed = seedOf(sim);
    groups.forEach((g     , gi        ) => {
      let E = 0, wx = 0, wy = 0, men = 0, veh = 0;
      const seen        = [];
      for (const m of g.men) {
        let dx = us.x - m.x, dy = us.y - m.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
        const eye = { x: m.x + dx * L.back, y: m.y + dy * L.back, z: gz(sim, m.x, m.y) + L.up };
        const s = !m.vehicle && sim.indoors && sim.indoors(m) ? 0 : shows(sim, eye, m, 0);
        if (!(s > 0)) continue;
        E += s; wx += s * m.x; wy += s * m.y; if (m.vehicle) veh += s; else men += s;
        seen.push(m);
      }
      const sure = 1 - DM.exp(-E);
      if (sure < L.least) return;
      const cx = wx / E, cy = wy / E, off = gauss(seed, 7000 + team * 1000 + gi);
      let spread = 0; for (const m of seen) spread = Math.max(spread, Math.hypot(m.x - cx, m.y - cy));
      out.push({ x: cx + off[0] * L.err, y: cy + off[1] * L.err, r0: L.err + spread, sure, n: Math.round(men), vehicles: Math.round(veh),
        vehicle: veh >= 0.5 && veh >= men / 8, what: veh >= 0.5 ? 'vehicle' : 'infantry', seen: Math.round(E * 10) / 10 });
    });
    return out;
  }
  /* The last patrol: to the position nearest our side, stopped short of it, and what it saw from there. */
  function patrolTo(sim     , team        , groups       , us     ) {
    if (!groups.length) return null;
    const Pa = SP.patrol, seed = seedOf(sim);
    let g      = null, best = Infinity;
    for (const q of groups) { const d = Math.hypot(q.c.x - us.x, q.c.y - us.y); if (d < best) { best = d; g = q; } }
    const k = best > Pa.off ? (best - Pa.off) / best : 0;
    let op      = { x: us.x + (g.c.x - us.x) * k, y: us.y + (g.c.y - us.y) * k };
    if (sim.standable) op = safe(() => sim.standable(op)) || op;
    const eye = { x: op.x, y: op.y, z: gz(sim, op.x, op.y) + Pa.eye };
    const seen        = [];
    const look = (m     ) => {
      const d = Math.hypot(m.x - op.x, m.y - op.y);
      if (d > Pa.reach) return;
      const s = shows(sim, eye, m, 0.8);
      if (s >= Pa.show) seen.push({ m, d, s });
    };
    for (const u of sim.units) if (able(u) && u.team !== team && !u.mounted) look(u);
    for (const v of sim.vehicles || []) if (v.team !== team && v.alive !== false && !v.editorRemoved && !v.dead) look(v);
    /* grouped within Pa.group m of a group's first man, in the order met */
    const words        = [];
    for (const s of seen) {
      const w = words.find((q) => Math.hypot(q.first.x - s.m.x, q.first.y - s.m.y) < Pa.group && q.vehicle === !!s.m.vehicle);
      if (w) w.all.push(s); else words.push({ first: s.m, vehicle: !!s.m.vehicle, all: [s] });
    }
    const items = words.map((w     , wi        ) => {
      const n = w.all.length, x = w.all.reduce((a        , s     ) => a + s.m.x, 0) / n, y = w.all.reduce((a        , s     ) => a + s.m.y, 0) / n;
      const d = w.all.reduce((a        , s     ) => a + s.d, 0) / n, err = Math.max(Pa.least, Pa.err * d), off = gauss(seed, 9000 + team * 1000 + wi);
      const kinds = w.all.map((s     ) => kindOf(sim, s.m));
      const what = w.vehicle ? 'vehicle' : kinds.includes('MG') ? 'MG' : kinds.includes('AT') ? 'AT' : kinds.includes('marksman') ? 'marksman' : 'infantry';
      return { x: x + off[0] * err, y: y + off[1] * err, r0: err, sure: Pa.sure, n, vehicle: w.vehicle, what, range: Math.round(d) };
    });
    return { op, at: { x: g.c.x, y: g.c.y }, items };
  }

  /* ---- the side's log ---------------------------------------------------------------------------------------------- */

  function sideOf(sim     , team        ) {
    const all = sim.sideKnows || (sim.sideKnows = {});
    return all[team] || (all[team] = { team, items: [], byId: {}, next: 1, brief: null, queue: [], pending: [], netAt: 0 });
  }
  function add(K     , it     ) { it.k = K.next++; K.items.push(it); K.byId[it.k] = it; SP.stats.words++; return it; }
  /* How sure the side still is of a word: its sureness, halved each half life since it was true. */
  const sureNow = (sim     , it     ) => it.sure * DM.pow(0.5, Math.max(0, sim.time - it.t) / (it.half || (S.expectModel && S.expectModel.half) || 300));
  const gone = () => (S.expectModel && S.expectModel.gone) || 0.02;
  /* Both sides on the field: a brief is made of what stands on it. */
  function ready(sim     ) {
    let a = false, b = false;
    for (const u of sim.units || []) if (able(u)) { if (u.team === 0) a = true; else if (u.team === 1) b = true; if (a && b) return true; }
    return false;
  }
  const missionOf = (sim     , team        ) => (sim.missionFor ? safe(() => sim.missionFor(team)) : null);
  /* The brief: made once, of the battle as it stands at its start. A mode that briefs its side itself (an exercise's
     position, a drill's figures, a raid's posts: sim.briefedEnemy) keeps its own: the look and the patrol are for the rest. */
  function build(sim     , team        ) {
    const K = sideOf(sim, team);
    if (K.brief) return K.brief;
    const mission = missionOf(sim, team) || {}, theirs = missionOf(sim, 1 - team) || {};
    const hold = /^(DEFEND|HOLD)$/.test(String(theirs.type || '')), keep = hold ? SP.hold : SP.move;
    const own = sim.briefedEnemy ? safe(() => sim.briefedEnemy(team)) : null, modeBriefs = !!(own && own.length);
    const us = ours(sim, team);
    let look        = [], patrol      = null;
    if (!modeBriefs) {
      const groups = groupsOf(sim, 1 - team);
      look = lookFrom(sim, team, groups, us);
      patrol = patrolTo(sim, team, groups, us);
      /* a force that means to move steps off at the start: until then it waits where it was seen */
      const still = hold ? undefined : sim.time;
      for (const it of look) add(K, { ...it, t: sim.time - SP.look.age, src: 'brief', stay: keep.stay, half: keep.half, still });
      if (patrol) for (const it of patrol.items) add(K, { ...it, t: sim.time - SP.patrol.age, src: 'patrol', stay: keep.stay, half: keep.half, still });
    }
    const type = String(mission.type || 'HOLD'), practice = !!(sim.drill || sim.exercise);
    const limit = sim.operationLimit;
    K.brief = {
      team, type, practice, at: sim.time,
      objectives: (mission.objectives || []).map((o     ) => ({ id: o.id ?? null, name: o.name || null, x: o.x, y: o.y, owner: o.owner ?? null })),
      intent: hold ? 'hold' : 'move', enemyType: theirs.type || null,
      /* by when (battle seconds), where the operation has a limit; how much it matters, 0 to 1 */
      by: Number.isFinite(limit) && limit > 0 ? limit : null,
      matters: practice ? SP.matters.practice : SP.matters[type] ?? SP.matters.other,
      look: { t: sim.time - SP.look.age, items: look }, patrol: patrol ? { t: sim.time - SP.patrol.age, ...patrol } : null,
      own: modeBriefs ? own.map((p     ) => ({ x: p.x, y: p.y })) : null,
      ours: us
    };
    SP.stats.built++;
    return K.brief;
  }
  /* A word to a man, once. */
  function give(u     , k        ) {
    const K = u.knows;
    if (!K || K.has[k]) return false;
    K.has[k] = 1; K.ids.push(k);
    return true;
  }
  /* His brief: every word of his side's that is still worth anything, as of now. */
  function brief(sim     , u     , K     ) {
    u.knows = { at: sim.time, ids: [], has: {}, g: 0 };
    for (const it of K.items) if (sureNow(sim, it) >= gone()) give(u, it.k);
    SP.stats.briefed++;
  }
  /* What reached the company since the last pass, as words: what is news goes on the log and to be said. */
  function fromCompany(sim     , team        , K     ) {
    const co = sim.companyNode ? sim.companyNode(team) : null, cdr = sim.companyCommander ? sim.companyCommander(team) : null;
    if (!co || !cdr || !co.reports) return;
    const N = SP.net;
    for (const r of co.reports) {
      /* each report the company holds is its own copy (ai-net.ts mergeCommandReport): read once */
      if (!r || r._sideRead) continue;
      r._sideRead = true;
      if (r.x == null || r.crowd != null || r.how === 'crack' || sim.time - r.time > N.fresh) continue;
      const sight = r.source === 'sight';
      if ((r.confidence ?? 0) < (sight ? N.sureSight : N.sureSound)) continue;
      if (r.id != null && sim.entity) { const e = sim.entity(r.id); if (e && (e.team === team || e.zombie || e.civilian)) continue; }
      /* news: no word off the net in the last N.again s within N.near m of it (of the same man, only if he has moved) */
      let news = true;
      for (let i = K.items.length - 1; i >= 0; i--) {
        const o = K.items[i];
        if (o.src !== 'net' || r.time - o.t > N.again) continue;
        if (Math.hypot(o.x - r.x, o.y - r.y) < N.near) { news = false; break; }
      }
      if (!news) continue;
      const it = add(K, { x: r.x, y: r.y, t: r.time, r0: sight ? N.sight : N.sound, sure: r.confidence, src: 'net', eid: r.id ?? null,
        vehicle: !!r.vehicle, what: r.vehicle ? 'vehicle' : r.kind || 'infantry', heard: !sight, by: r.by ?? null, n: 1 });
      if (cdr.knows) give(cdr, it.k);
      K.pending.push(it.k);
    }
  }
  /* "ENEMY INFANTRY, GRID ..." for each word, as the net says it */
  function wordsOf(sim     , cdr     , items       ) {
    const parts = items.map((it     ) => (it.vehicle ? 'ENEMY ARMOUR' : it.what === 'MG' ? 'MACHINE GUN' : it.what === 'AT' ? 'ANTI-TANK'
      : it.heard ? 'FIRING HEARD' : 'ENEMY INFANTRY') + ', GRID ' + (sim.digits && sim.gridOf ? sim.digits(sim.gridOf(it)) : Math.round(it.x) + ' ' + Math.round(it.y)) + '.');
    return 'ALL STATIONS ' + (sim.callsign ? sim.callsign(cdr) : 'SUNRAY') + ', ' + parts.join(' ') + ' OUT.';
  }
  /* The net the company commander talks to his sections on (comms.ts netOf: his platoon's command net), so his words wait
     for his own orders and theirs for his. */
  function netFor(sim     , team        , cdr     ) {
    const pl = sim.commandNet && sim.commandNet.platoons ? sim.commandNet.platoons.find((p     ) => p.leader === cdr.id) : null;
    return pl ? 'COMMAND:' + pl.id : 'COMPANY:' + team;
  }
  /* The company commander puts what is news on the net, as the net allows; each section leader his set reaches has it
     once it has been said. */
  function sayIt(sim     , team        , K     ) {
    if (!K.pending.length || sim.time < K.netAt) return;
    const cdr = sim.companyCommander ? sim.companyCommander(team) : null;
    if (!cdr) return;
    const before = K.pending.length;
    K.pending = K.pending.filter((k        ) => sim.time - K.byId[k].t < SP.net.fresh);
    SP.stats.dropped += before - K.pending.length;
    if (!K.pending.length) return;
    const now = K.pending.slice(0, SP.net.most), items = now.map((k        ) => K.byId[k]);
    const flash = items.some((it     ) => it.vehicle);
    const rec = sim.transmit ? sim.transmit({ from: cdr, net: netFor(sim, team, cdr), type: 'WORD', priority: flash ? 'flash' : 'priority', text: wordsOf(sim, cdr, items) })
      : { time: sim.time, seconds: 3 };
    if (!rec) { K.netAt = sim.time + 2; return; }   // the net is busy with something that matters more: again soon
    K.pending = K.pending.slice(now.length);
    K.netAt = sim.time + SP.net.every;
    SP.stats.said++;
    /* heard once it has been said: the record's own time, which his hands may set later (hands.ts: Infinity until the
       handset is up) or never (a call dropped or cut is not heard) */
    const net = sim.commandNet;
    for (const key in (net && net.squads) || {}) {
      const node = net.squads[key];
      if (!node || node.team !== team) continue;
      const L = sim.unitById ? sim.unitById(node.leader) : null;
      if (!L || L === cdr || !able(L) || !sim.radioLink || !sim.radioLink(cdr, L)) continue;
      K.queue.push({ who: L, rec, ks: now });
    }
    for (const v of sim.vehicles || []) if (hull(v) && v.team === team && v.knows && hullHears(sim, cdr, v)) K.queue.push({ who: v, rec, ks: now });
  }
  /* (Cut off 7.347) a line stopped as its man went down (comms.ts radioCutLine) was not said: half a brief is no brief */
  const unsaid = (rec     ) => !!(rec.dropped || rec.cut || rec.stop);
  const saidBy = (rec     , t        ) => Number.isFinite(rec.time) && !rec.stop && rec.time + rec.seconds <= t;
  /* A hull's set (every fighting vehicle carries one) hears the company net within the net's reach of his set by the
     battle's own rule for it (ai-net.ts: NET.radio, the weather, a share lost to each wall between). A stand-in: the
     radio model (radio-net.ts) has a set for a man riding in a hull but none yet for the crew's own. */
  function hullHears(sim     , cdr     , v     ) {
    const N = S.netModel || { radio: 600, weather: {}, throughWall: 0.45 };
    const walls = sim.wallsBetween ? sim.wallsBetween(cdr, v) : 0;
    return Math.hypot(v.x - cdr.x, v.y - cdr.y) < N.radio * ((N.weather && N.weather[sim.weather]) || 1) * Math.pow(N.throughWall ?? 0.45, walls);
  }
  function deliver(sim     , K     ) {
    if (!K.queue.length) return;
    const due = K.queue.filter((q     ) => saidBy(q.rec, sim.time));
    K.queue = K.queue.filter((q     ) => !saidBy(q.rec, sim.time) && !unsaid(q.rec));
    for (const q of due) {
      const L = q.who;
      if (!L || !(able(L) || hull(L)) || !L.knows) continue;
      for (const k of q.ks) if (give(L, k)) SP.stats.heard++;
    }
  }
  /* A man to a man within voice range, a hop a pass: what each held at the start of the pass. */
  function passOn(sim     , team        ) {
    const R = (S.netModel && S.netModel.voice) || 18, bySq = new Map            ();
    for (const u of sim.units) {
      if (!able(u) || u.team !== team || !u.knows || u.squad == null) continue;
      let a = bySq.get(u.squad); if (!a) bySq.set(u.squad, a = []); a.push(u);
    }
    for (const men of bySq.values()) {
      if (men.length < 2) continue;
      const held = men.map((u     ) => u.knows.ids.length);
      for (let i = 0; i < men.length; i++) {
        const a = men[i];
        if (!held[i]) continue;
        for (let j = 0; j < men.length; j++) {
          const b = men[j];
          if (i === j || b.knows.ids.length >= held[i]) continue;   // he has as many: he has them (near enough always)
          if (Math.hypot(a.x - b.x, a.y - b.y) > R) continue;
          for (let n = 0; n < held[i]; n++) if (give(b, a.knows.ids[n])) SP.stats.passed++;
        }
      }
    }
  }

  /* ---- the spoken brief --------------------------------------------------------------------------------------------- */

  /* THE SPOKEN BRIEF. At the start the company commander gives his sections his final word on the net, as a commander
     does once his orders have been given face to face: what the enemy is and where, how the side knows it and how old
     that is, what the enemy means to do, and our task and by when. A long message goes in parts (BREAK), so a station with
     something that matters more can get in between. Every word is the brief's own (above), in the net's English; each man
     hears it in his own net's language (voice-tongue.ts). The Foundry's command says nothing on a man's net: its tasking
     goes over the datalink as data (machines-mind.ts), in its own form. A practice has no such word. */
  const ONES = 'ZERO ONE TWO THREE FOUR FIVE SIX SEVEN EIGHT NINE TEN ELEVEN TWELVE THIRTEEN FOURTEEN FIFTEEN SIXTEEN SEVENTEEN EIGHTEEN NINETEEN'.split(' ');
  const TENS = '_ _ TWENTY THIRTY FORTY FIFTY SIXTY SEVENTY EIGHTY NINETY'.split(' ');
  /* a number as the net says one in a sentence (a grid is said digit by digit: comms.ts digits) */
  function said(n        )         {
    n = Math.max(0, Math.round(n));
    if (n < 20) return ONES[n];
    if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '');
    if (n < 1000) return ONES[Math.floor(n / 100)] + ' HUNDRED' + (n % 100 ? ' ' + said(n % 100) : '');
    return said(Math.floor(n / 1000)) + ' THOUSAND' + (n % 1000 ? ' ' + said(n % 1000) : '');
  }
  const POINTS = ['EAST', 'SOUTH-EAST', 'SOUTH', 'SOUTH-WEST', 'WEST', 'NORTH-WEST', 'NORTH', 'NORTH-EAST'];
  const pointOf = (dx        , dy        ) => POINTS[((Math.round(DM.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8];
  /* how far, to the nearest kilometre beyond two, to the hundred metres beyond half of one, else to fifty */
  function farSaid(d        ) {
    if (d >= 1950) { const k = Math.round(d / 1000); return said(k) + ' KILOMETRES'; }
    return said(Math.max(50, d >= 500 ? Math.round(d / 100) * 100 : Math.round(d / 50) * 50)) + ' METRES';
  }
  function agoSaid(s        ) {
    if (s >= 5400) return said(Math.round(s / 3600)) + ' HOURS';
    if (s >= 3000) return 'ONE HOUR';
    const m = Math.max(1, Math.round(s / 60));
    return said(m) + (m === 1 ? ' MINUTE' : ' MINUTES');
  }
  function bySaid(s        ) {
    const h = Math.round(s / 3600);
    if (h >= 1 && Math.abs(s - 3600 * h) < 300) return h === 1 ? 'WITHIN THE HOUR' : 'WITHIN ' + said(h) + ' HOURS';
    return 'WITHIN ' + said(Math.max(1, Math.round(s / 60))) + ' MINUTES';
  }
  /* how many men, as a commander puts it (EST: a section about eight, a platoon about thirty) */
  const STRENGTH                     = [[4, 'A TEAM'], [12, 'A SECTION'], [20, 'TWO SECTIONS'], [40, 'A PLATOON'], [80, 'TWO PLATOONS'], [Infinity, 'A COMPANY']];
  const strengthOf = (n        ) => STRENGTH.find((s) => n <= s[0]) [1];
  const thingSaid = (it     ) => (it.vehicle ? 'A VEHICLE' : it.what === 'MG' ? 'A MACHINE GUN' : it.what === 'AT' ? 'AN ANTI-TANK TEAM'
    : it.what === 'marksman' ? 'A MARKSMAN' : it.n === 1 ? 'ONE MAN' : said(it.n) + ' MEN');
  const notable = (it     ) => (it.vehicle ? 4 : it.what === 'AT' ? 3 : it.what === 'MG' ? 2 : it.what === 'marksman' ? 1 : 0) * 100 + (it.n || 0);
  /* an objective's name as said: N. ZORVILLE (brief.ts tells same-name ones apart) is NORTH ZORVILLE */
  const nameSaid = (o     ) => String(o.name || 'THE OBJECTIVE').toUpperCase().replace(/^([NSEW])\.\s*/, (_m        , c        ) =>
    ({ N: 'NORTH ', S: 'SOUTH ', E: 'EAST ', W: 'WEST ' }       )[c]).replace(/[.,]/g, ' ').replace(/\s+/g, ' ').trim();
  const listSaid = (a          ) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' AND ' + a[a.length - 1]);
  /* The brief as the net says it: parts of English, each a transmission. */
  function briefWords(sim     , team        , K     , cdr     ) {
    const B = K.brief, call = sim.callsign ? sim.callsign(cdr) : 'SUNRAY';
    const look = (B.look && B.look.items) || [], own = B.own || [];
    /* where the enemy is, all told: the middle of what is known, each word by how sure it is */
    let sx = 0, sy = 0, sw = 0, men = 0, veh = 0;
    for (const it of look) { sx += it.x * it.sure; sy += it.y * it.sure; sw += it.sure; men += it.n || 0; veh += it.vehicles || 0; }
    for (const p of own) { sx += p.x; sy += p.y; sw += 1; }
    const where = sw > 0 ? pointOf(sx / sw - B.ours.x, sy / sw - B.ours.y) + ', ' + farSaid(Math.hypot(sx / sw - B.ours.x, sy / sw - B.ours.y)) + '. ' : '';
    const age = agoSaid(sim.time - (B.look ? B.look.t : sim.time));
    if (cdr.mech) {
      /* the works' tasking, as data: its standing order, what it holds of the men's side, where it goes and by when */
      const to = B.objectives.map(nameSaid);
      return { parts: ['TASKING. LINE CLEAR. TRACKS ' + (look.length + own.length) + ': ' + Math.round(men) + ' FOOT, ' + Math.round(veh) + ' HULLS, AGE ' +
        Math.round(sim.time - (B.look ? B.look.t : sim.time)) + ' S. EXPECT ' + (B.intent === 'hold' ? 'HOLD' : 'ADVANCE') + '.' +
        (to.length ? ' SECTORS ' + to.join(' / ') + '.' : '') + (B.by ? ' LIMIT ' + Math.round(B.by - sim.time) + ' S.' : '') + ' EXECUTE.'], next: 0, at: sim.time, from: sim.time };
    }
    /* the enemy, where, how the side knows and what he means to do; then the patrol's word, our task and by when */
    let p1 = 'ALL STATIONS ' + call + ', ORDERS. ';
    if (own.length) p1 += 'ENEMY, ' + said(own.length) + ' POSITIONS, ' + where;
    else if (men + veh >= 0.5) {
      const force = men >= 0.5 ? 'ABOUT ' + strengthOf(men) + (veh >= 0.5 ? ' AND ' + (Math.round(veh) === 1 ? 'A VEHICLE' : said(veh) + ' VEHICLES') : '')
        : Math.round(veh) === 1 ? 'A VEHICLE' : said(veh) + ' VEHICLES';
      p1 += 'ENEMY, ' + force + ', ' + where + 'SEEN FROM THE AIR ' + age + ' AGO. ';
    } else p1 += 'NO ENEMY SEEN FROM THE AIR ' + age + ' AGO. ';
    p1 += (B.intent === 'hold' ? 'EXPECT HIM TO HOLD. ' : 'EXPECT HIM TO ADVANCE. ') + 'BREAK.';
    let p2 = '';
    if (B.patrol) {
      const seen = B.patrol.items.slice().sort((a     , b     ) => notable(b) - notable(a));
      p2 += seen.length ? 'PATROL REPORTS ' + listSaid(seen.slice(0, 2).map(thingSaid)) + ', GRID ' +
        (sim.digits && sim.gridOf ? sim.digits(sim.gridOf(seen[0])) : Math.round(seen[0].x) + ' ' + Math.round(seen[0].y)) + '. ' : 'PATROL REPORTS NOTHING SEEN. ';
    }
    const take = /^(SEIZE|ATTACK|ASSAULT|CLEAR)$/.test(B.type);
    const objs = B.objectives.filter((o     ) => !take || o.owner !== team).slice(0, 3).map(nameSaid);
    /* a task of the mission's own making (CUSTOM) was given face to face: the net says only that it stands */
    p2 += (B.type === 'CUSTOM' ? 'OUR TASK AS BRIEFED' : 'OUR TASK, ' + B.type + (objs.length ? ' ' + listSaid(objs) : '')) +
      (B.by ? ', ' + bySaid(B.by - sim.time) : '') + '.';
    /* the last part, each section's task, is put together when it is said (tasksSaid): the company's first orders are
       given in the same moment as the brief, and the commander's handset may have them to say after it or not at all */
    return { parts: [p1, p2, ''], next: 0, last: null, from: sim.time };
  }
  /* Each section's task as the company gave it (ai-net.ts orders): "GAT TWO, MOVE SECTOR HILL 54." */
  function tasksSaid(sim     , team        ) {
    const out           = [], net = sim.commandNet;
    for (const key in (net && net.squads) || {}) {
      const node = net.squads[key], o = node && node.order;
      if (!node || node.team !== team || !o || !o.intent) continue;
      const L = sim.unitById ? sim.unitById(node.leader) : null, sec = sim.sectors && o.objective != null ? sim.sectors[o.objective] : null;
      out.push((L && sim.callsign ? sim.callsign(L) : key) + ', ' + o.intent + (sec && sec.name && o.intent !== 'RESERVE' ? ' SECTOR ' + nameSaid(sec) : '') + '.');
    }
    return out.slice(0, 5).join(' ');
  }
  /* Part by part, each once the one before has been said (his hands key the set: hands.ts), so what matters more can get
     in between; given up when it can no longer be said near the start, or when a part was not said at all. */
  function speak(sim     , team        , K     ) {
    if (K.say === null || !K.brief) return;
    const cdr = sim.companyCommander ? sim.companyCommander(team) : null;
    if (!cdr || !cdr.alive || !sim.transmit) return;
    if (K.say === undefined) K.say = K.brief.practice ? null : briefWords(sim, team, K, cdr);
    const W = K.say;
    if (!W || W.next >= W.parts.length) return;
    if (W.last && (unsaid(W.last) || sim.time - W.from > SP.spoken.most)) { W.next = W.parts.length; return; }
    if (W.last && !saidBy(W.last, sim.time)) return;
    let text = W.parts[W.next];
    if (W.parts.length === 3 && W.next === 1) {
      /* the task, then the sections' tasks if the company has given them (else the brief ends here) */
      const tasks = tasksSaid(sim, team);
      W.parts[2] = tasks ? tasks + ' OUT.' : '';
      text += tasks ? ' BREAK.' : ' OUT.';
      if (!tasks) W.parts.length = 2;
    }
    const rec = sim.transmit({ from: cdr, net: netFor(sim, team, cdr), type: 'BRIEF', priority: 'priority', text });
    if (!rec) { if (sim.time - W.from > SP.spoken.most) W.next = W.parts.length; return; }
    W.next++; W.last = rec; SP.stats.spoken++;
  }

  /* ---- for the rest of the battle ----------------------------------------------------------------------------------- */

  /* The side's mission brief (above); null with the model off. Made once both sides stand on the field. */
  P.missionBrief = function (           team        ) {
    if (!on() || (team !== 0 && team !== 1)) return null;
    const K = this.sideKnows && this.sideKnows[team];
    if (K && K.brief) return K.brief;
    return ready(this) ? build(this, team) : null;
  };
  /* The side's words, each with how sure it still is: for the brief's column, a record, a test. */
  P.sideWords = function (           team        ) {
    const K = this.sideKnows && this.sideKnows[team];
    return K ? K.items.map((it     ) => ({ ...it, sureNow: sureNow(this, it), age: this.time - it.t })) : [];
  };
  /* A word by its key, for a man's beliefs (expectation.ts). */
  P.sideWord = function (           team        , k        ) {
    const K = this.sideKnows && this.sideKnows[team];
    return K ? K.byId[k] || null : null;
  };

  /* The spoken brief, every step until it has been said: its first words go out at the battle's first step, before the
     company's first orders take the commander's handset, as an O Group comes before the tasks. */
  const briefDone = (sim     ) => {
    const A = sim.sideKnows;
    return !!A && [0, 1].every((t) => A[t] && (A[t].say === null || (A[t].say && A[t].say.next >= A[t].say.parts.length)));
  };
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'side.brief',
    phase: 'start',
    reads: ['units', 'commandNet', 'mission', 'briefedEnemy', 'ground'],
    writes: ['sideKnows', 'radioLog', 'netBusy', 'units.hands'],
    when: () => on() && SP.spoken.on === true,
    run(sim     ) {
      if (!sim.units || briefDone(sim) || !ready(sim)) return;
      for (const team of [0, 1]) { const K = sideOf(sim, team); if (!K.brief) build(sim, team); speak(sim, team, K); }
    }
  });
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'side.picture',
    reads: ['units', 'squads', 'vehicles', 'commandNet', 'mission', 'briefedEnemy', 'ground'],
    writes: ['sideKnows', 'units.knows', 'vehicles.knows', 'radioLog'],
    every: SP.every,
    before: ['mind.expect'],
    when: () => on(),
    run(sim     ) {
      if (!sim.units || !ready(sim)) return;
      for (const team of [0, 1]) {
        const K = sideOf(sim, team);
        if (!K.brief) build(sim, team);
        for (const u of sim.units) if (able(u) && u.team === team && !u.knows) brief(sim, u, K);
        for (const v of sim.vehicles || []) if (hull(v) && v.team === team && !v.knows) brief(sim, v, K);
        fromCompany(sim, team, K);
        sayIt(sim, team, K);
        deliver(sim, K);
        passOn(sim, team);
      }
    }
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);

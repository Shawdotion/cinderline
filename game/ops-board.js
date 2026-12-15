/* GENERATED from src/ops-board.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* ops-board.ts (7.2 The ops room): what a headquarters' screens are shown of a battle, as one plain object that can
   cross from the battle's worker to the page.

   The rule is the headquarters' own: the screens show what the side knows, not what is true. The enemy is the company
   commander's picture (ai-net.js, ai-picture.js): reports that came up the net, each with its age, and nothing that did
   not. A section is where its last SITREP said it was, as strong as that SITREP said, and the age of the SITREP goes with
   it. The radio is what was heard on the nets, the other side's marked as intercepted (comms.js). The one exception is a
   camera: the drone's picture and a man's helmet are what they look at, which is why they are cameras and not reports.

   Read only. Nothing here is written to the battle, so watching never changes what happens; it runs when the page asks
   (twice a second), never in a step, so a headless run and every proof are untouched.

     sim.opsBoard({team, since, follow, ground})
       team     the side the headquarters belongs to (0)
       since    the last radio serial the page already has; only newer traffic comes back
       follow   a man's id for the helmet screen, or null for the board to choose one
       ground   true once, for the plate the map screens are drawn on (buildings, roads, trees) */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM) return;
  const P = SIM.Simulation.prototype;

  const BOARD = {
    radioLines: 40,        // traffic sent back at most per read; the page keeps its own scroll
    seenFor: 60,           // metres: what the helmet screen lists of a man's own observations
    trees: 6000,           // the ground plate's trees at most (a forest is drawn as its trees)
  };

  const round1 = (v        ) => Math.round(v * 10) / 10;

  function ground(sim     )      {
    const buildings = (sim.buildings || []).filter((b     ) => b && b.w > 0 && b.d > 0)
      .map((b     ) => [round1(b.x), round1(b.y), round1(b.w), round1(b.d)]);
    const roads = (sim.roads || []).filter((r     ) => r && r.points && r.points.length > 1)
      .map((r     ) => ({ w: r.width || 5, p: r.points.map((q     ) => [round1(q[0]), round1(q[1])]) }));
    const trees = (sim.trees || []).slice(0, BOARD.trees).map((t     ) => [round1(t.x), round1(t.y), round1(t.r || t.radius || 2)]);
    const water = (sim.waterBodies || sim.water || []).filter((w     ) => w && w.x0 != null)
      .map((w     ) => [w.x0, w.y0, w.x1, w.y1]);
    return { w: sim.map ? sim.map.w : 0, h: sim.map ? sim.map.h : 0, buildings, roads, trees, water };
  }

  /* A man for the helmet screen: who he is, how he is, and what his own eyes and ears have (his observations, which
     is all a helmet camera could add to; what is behind him he does not have). */
  function helmet(sim     , u     )      {
    if (!u) return null;
    const person = u.person || null;
    const w = sim.ensureWeapon ? sim.ensureWeapon(u) : null;
    const seen = (sim.observationsOf ? sim.observationsOf(u) : [])
      .filter((o     ) => o && Math.hypot(o.x - u.x, o.y - u.y) < BOARD.seenFor * 4)
      .slice(0, 12).map((o     ) => ({ x: round1(o.x), y: round1(o.y), kind: o.kind || 'unknown', source: o.source || 'sight', age: round1(sim.time - (o.time ?? sim.time)) }));
    return {
      id: u.id, name: person ? person.name : '#' + u.id, call: sim.callsign ? sim.callsign(u) : '', squad: u.squad || null,
      x: u.x, y: u.y, angle: u.angle, head: u.head ?? u.angle, alive: !!u.alive, down: !!u.incapacitated,
      hp: Math.round(u.hp || 0), rounds: u.rounds || 0, reserve: u.reserveRounds || 0, magazine: w ? w.magazine || 30 : 30,
      suppression: round1(u.suppression || 0), morale: round1(u.morale ?? 1), fatigue: round1(u.fatigue || 0),
      intent: u.intent || '', weapon: w ? w.name || u.weapon || '' : u.weapon || '', seen,
    };
  }

  /* The board chooses a helmet when the page has not: a section leader in the section under most pressure. */
  function choose(sim     , team        , co     )      {
    const net = sim.commandNet;
    if (!net) return sim.units.find((u     ) => u.team === team && u.alive) || null;
    let best      = null, most = -1;
    for (const node of Object.values(net.squads)         ) {
      if (node.team !== team) continue;
      const leader = sim.unitById(node.leader);
      if (!leader || !leader.alive) continue;
      const r = co && co.readiness ? co.readiness[node.key] : null;
      const p = r ? r.pressure : 0;
      if (p > most) { most = p; best = leader; }
    }
    return best || sim.units.find((u     ) => u.team === team && u.alive) || null;
  }

  P.opsBoard = function (           args      = {})      {
    const team = args.team ?? 0;
    const co = this.companyNode ? this.companyNode(team) : null;
    const now = this.time;

    const picture = (co && co.reports || []).map((r     ) => ({
      x: round1(r.x), y: round1(r.y), age: round1(now - r.time), kind: r.kind || 'unknown', source: r.source || 'sight',
      confidence: round1(r.confidence ?? .5), vehicle: !!r.vehicle,
    }));

    const sections        = [];
    const net = this.commandNet;
    if (net) for (const node of Object.values(net.squads)         ) {
      if (node.team !== team) continue;
      const r = co && co.readiness ? co.readiness[node.key] : null;
      sections.push({
        key: node.key, call: this.squadCallsign ? this.squadCallsign(node.key) : node.key, link: node.link || null, leader: node.leader ?? null,
        /* the SITREP as it came in, and how old it is */
        report: r ? { age: round1(now - r.time), men: r.men, wounded: r.wounded, ammo: round1(r.ammo), pressure: round1(r.pressure),
          fatigue: round1(r.fatigue), x: round1(r.x), y: round1(r.y), status: r.status || null } : null,
        task: node.task ? (node.task.type || node.task.kind || String(node.task)) : null,
        started: node.started || null,
      });
    }

    const since = typeof args.since === 'number' ? args.since : -1;
    const radio = (this.radioLog || []).filter((m     ) => m.id > since && m.time <= now).slice(-BOARD.radioLines)
      .map((m     ) => ({ id: m.id, time: round1(m.time), from: m.fromCall, to: m.toCall, type: m.type, priority: m.priority,
        /* (Cut off 7.347) a line stopped as its man went down, as far as he got */
        text: m.stop && SIM.Simulation.airSaid ? SIM.Simulation.airSaid(m) : m.text, cut: !!m.stop, net: m.net, ours: m.team === team, quality: round1(m.quality ?? 1), relay: !!m.relay }));

    const follow = args.follow != null ? this.unitById(args.follow) : null;
    const man = follow && follow.team === team ? follow : choose(this, team, co);

    return {
      time: now, result: this.result || null, team,
      commander: co ? co.commander : null,
      picture, sections, radio, helmet: helmet(this, man),
      ground: args.ground ? ground(this) : null,
      /* The command room 7.9.6: the post's own orders and where each has got to (post.ts), and whether the company is
         fighting its commander's plan or waiting on the post's */
      orders: this.postOrders ? this.postOrders(team) : [],
      own: !!this.autoplay,
      /* The keep 7.15: the side's own aircraft, as their own sensors have them (where each is and how it sits, where its
         pod is laid and how far its mission has got), and the bombs it has let go, still falling. A camera, like the
         drone's: a feed the aircraft sends down, not a report */
      air: air(this, team),
      bombs: bombs(this, team),
    };
  };

  const r3 = (v        ) => Math.round((v || 0) * 1000) / 1000;
  /* the side's bombs still falling: a flown jet's (passes.ts: each in the air under its own drag, with the impact point
     its sight worked out) where each is now; the older straight-in jet's (fire-support.js) where and when it lands */
  function bombs(sim     , team        )        {
    const out        = [];
    for (const i of sim.incoming || []) if (i.kind === 'air' && i.team === team) out.push({ k: 'i' + i.at, x: round1(i.x), y: round1(i.y), z: 0, ix: round1(i.x), iy: round1(i.y), at: Math.round(i.at * 100) / 100 });
    for (const b of sim.descending || []) if (b.team === team && b.airRun) out.push({ k: b.airRun + ':' + b.at, x: round1(b.x), y: round1(b.y), z: round1(b.z), vx: round1(b.vx), vy: round1(b.vy), vz: round1(b.vz),
      ix: round1(b.ccip ? b.ccip[0] : b.x), iy: round1(b.ccip ? b.ccip[1] : b.y), at: null });
    return out;
  }
  function air(sim     , team        )        {
    return (sim.aircraft || []).filter((a     ) => a && a.team === team && !a.gone).map((a     ) => {
      const m = a.mission != null && sim.missionById ? sim.missionById(a.mission) : null, t = a.aim || a.target;
      return { id: String(a.id), call: a.callsign || 'TALON', model: a.model || a.kind || '', x: round1(a.x), y: round1(a.y), z: round1(a.z || 0),
        angle: r3(a.angle), pitch: r3(a.pitch), roll: r3(a.roll), speed: round1(a.speed || 0),
        vx: round1(a.vx ?? Math.cos(a.angle || 0) * (a.speed || 0)), vy: round1(a.vy ?? Math.sin(a.angle || 0) * (a.speed || 0)), vz: round1(a.vz || 0),
        tx: t ? round1(t.x) : null, ty: t ? round1(t.y) : null, released: !!a.released, aborted: !!a.aborted, rounds: a.rounds || 0,
        state: m ? m.state : '', phase: a.run && a.run.phase ? String(a.run.phase) : '', grid: t && sim.gridOf ? sim.gridOf(t) : '' };
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);

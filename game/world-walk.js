/* GENERATED from src/world-walk.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* world-walk.ts (The world 7.20): you, on the war's ground, and the window that goes with you.

   A square of the war's ground raised for the battle is a window onto the world (war-battle.js localeFor: its ground on
   the world's lattice, its woods, fields and houses the world's own). This puts a man of your own in one and keeps the
   window round him as he walks:

     YOU          war.you is where you are in the world, in the world's metres (W.walkStart: at your side's headquarters,
                  or where you say). In the window you are one more man of your side (not a place's man: nobody's
                  routine drives him and no plan has him), taken in first person by the page (world-walk-ui.js).
     THE WINDOW   WALK.size metres square, centred on you when it is raised. With you in it are your side's units that
                  are really there, each where it really is and doing what the war has it doing (war-visit.js). When you
                  come within WALK.edge of its side the battle says so (sim.worldWalk.shift) and whoever runs the battle
                  raises the next window, centred on you again (W.walkShift gives its settings): the same ground, the
                  same trees, the same houses, by the world model, so that what was ahead of you is still ahead of you.
     THE CLOCK    the war does not stand still while you walk: every minute of the battle's clock is a minute of the
                  war's (W.step), so the hour, the weather and where the units are move on as you go.

   What does not come with you yet, and is said here so that nobody takes it for finished: the men in a window are placed
   again from the war's record each time the window moves (a man you were watching is put back where his unit is); the
   other side's units are not raised at all (a meeting is still the war's to settle); what you did to the ground stays
   behind; and of yourself only where you stand, the way you face and your posture are carried. Determinism: nothing
   here draws a number. */
(function (root     ) {
  'use strict';
  const W = root.CinderWar;
  if (!W) return;
  const clamp = W.clamp;
  /* the window's side (m), how near its edge you come before it moves, and how far round you your own units are raised
     (a share of the side); EST: a window you can see across by day, and room to walk a minute and a half before the
     next is wanted */
  const WALK = { size: 480, edge: 110, reach: 0.46, units: 6, fight: 170, left: 5, over: 8 };
  W.WALK = WALK;

  /* Put you in the world: at `at` ({x, y} in the world's metres) or beside your side's headquarters. */
  W.walkStart = function (war     , at      , team         )      {
    const map = W.mapOf(war), t = team != null ? team : war.player != null ? war.player : 0;
    let p = at && Number.isFinite(at.x) && Number.isFinite(at.y) ? at : null;
    if (!p) {
      const hq = (war.structures || []).find((s     ) => s.type === 'hq' && s.team === t && s.built >= 1);
      const u = hq || (war.units || []).find((v     ) => v.team === t && !v.gone);
      p = u ? { x: u.x + 12, y: u.y + 9 } : { x: map.w / 2, y: map.h / 2 };
    }
    war.you = { x: clamp(p.x, 4, map.w - 4), y: clamp(p.y, 4, map.h - 4), face: 0, team: t, carry: null, windows: 0 };
    return war.you;
  };

  /* Your side's units that are in a window centred on you: the nearest few of those within reach, not in a fight. */
  function nearUnits(war     )        {
    const Y = war.you, R = WALK.size * WALK.reach;
    return war.units.filter((v     ) => v.team === Y.team && !v.gone && !v.engaged && Math.abs(v.x - Y.x) < R && Math.abs(v.y - Y.y) < R && W.fit(war, v) > 0)
      .sort((a     , b     ) => W.distance(a, Y) - W.distance(b, Y)).slice(0, WALK.units);
  }

  /* What a man is, that goes with him from one window to the next (The world 7.22): his body and what is wrong with it,
     what he carries and how much of it is left, how he stands and what he was doing. (The muster 7.25) That is the
     battle's to say, not the walk's, since a man who leaves the base for a fight needs the same: the lists and the
     copying are carry.ts's (S.carryModel, S.carrySnap, S.carryPut), which loads before this, and W.WALK_KEEP is that
     model under the name it had here. The walk adds what is its own: where a man is in the world, the way he faces,
     and where his visit was sending him. The window's clock goes on from the last window's (setup, below), so the
     kit is told the clock is the same and moves no stamp. */
  const KIT = root.CinderSim ? root.CinderSim.Simulation : null;
  const KEEP = KIT && KIT.carryModel ? KIT.carryModel : { plain: []            , whole: []            , lost: {}                           };
  W.WALK_KEEP = KEEP;
  const SAME = { sameClock: true };
  function snap(K     , u     , sim     )      {
    const c      = KIT.carrySnap(u, { sim });
    c.wx = K.x0 + u.x; c.wy = K.y0 + u.y; c.face = u.facing; c.head = u.head;
    const world = (p     ) => (p && Number.isFinite(p.x) ? { x: K.x0 + p.x, y: K.y0 + p.y } : null);
    c.goal = world(u.visitGoal); c.workA = world(u.workA); c.workB = world(u.workB);
    return c;
  }
  /* put what was carried of a man onto the man the new window made for him; false if he is not in this window */
  function put(sim     , L     , u     , c     )          {
    let x = c.wx - L.x0, y = c.wy - L.y0;
    if (x < 3 || y < 3 || x > L.size - 3 || y > L.size - 3) return false;
    for (let ring = 1; ring <= 12 && sim.blocked(x, y, 0.35); ring++) for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4, px = clamp(c.wx - L.x0 + root.CinderDMath.cos(a) * ring * 0.6, 3, L.size - 3), py = clamp(c.wy - L.y0 + root.CinderDMath.sin(a) * ring * 0.6, 3, L.size - 3);
      if (!sim.blocked(px, py, 0.35)) { x = px; y = py; ring = 99; break; }
    }
    u.x = x; u.y = y;
    KIT.carryPut(sim, u, c, SAME);
    if (Number.isFinite(c.face)) u.angle = u.facing = c.face;
    if (Number.isFinite(c.head)) u.head = c.head;
    const local = (p     ) => (p ? { x: clamp(p.x - L.x0, 4, L.size - 4), y: clamp(p.y - L.y0, 4, L.size - 4) } : null);
    if (c.goal) { u.visitGoal = local(c.goal); u.path = [{ ...u.visitGoal }]; } else if (u.visitJob) { u.visitGoal = null; u.path = []; }
    if (c.workA) u.workA = local(c.workA);
    if (c.workB) u.workB = local(c.workB);
    return true;
  }

  /* A fight of the war's within WALK.fight metres of you that nobody is fighting on the ground (The world 7.22): one you
     have just walked out of is left to the war for WALK.left minutes. */
  function fightNear(war     )      {
    const Y = war.you;
    return (war.engagements || []).find((e     ) => !e.done && !(e.tactical && e.tactical.status === 'fighting') && Math.hypot(e.x - Y.x, e.y - Y.y) < WALK.fight &&
      !(Y.left && Y.left.id === e.id && war.time < Y.left.until)) || null;
  }
  W.walkFightNear = fightNear;
  /* The window on a fight you have walked into: the war's own battle of it (war-battle.js battleSettings: both sides, every
     man by name, under the battle's own commanders), on the ground where it is, with you in it where you stand. While
     it is fought here the war leaves it alone (its arithmetic does not also fight it) and goes on with everything else. */
  function fightSettings(war     , e     )      {
    const Y = war.you;
    Y.fight = e.id;
    if (!e.tactical || e.tactical.status !== 'fighting') e.tactical = { status: 'fighting', live: true, at: war.time };
    const st = W.battleSettings(war, e, { size: WALK.size }), L = st.warLocale;
    L.you = { x: Y.x - L.x0, y: Y.y - L.y0, face: Y.face, carry: Y.carry || null, name: Y.name || null, world: Y.world || null, fight: e.id };
    if (W.factionsOf) st.factions = W.factionsOf(war).slice();
    if (Y.atlas) st.atlas = Y.atlas;
    st.drones = 0;
    st.warWalk = { team: Y.team, seed: war.seed, fight: e.id };
    return st;
  }

  /* The settings of the window round you now. */
  W.walkSettings = function (war     )      {
    const Y = war.you, size = WALK.size;
    const going = Y.fight ? (war.engagements || []).find((e     ) => e.id === Y.fight && !e.done) : null, e0 = going || fightNear(war);
    if (e0) return fightSettings(war, e0);
    Y.fight = null;
    const near = nearUnits(war);
    const e      = { id: 'walk', x: Y.x, y: Y.y, attacker: 1 - Y.team, kind: 'visit', place: W.placeName(war, Y), minutes: 0, sides: [{ units: [] }, { units: [] }] };
    e.sides[Y.team].units = near.map((v     ) => v.id);
    const L = W.localeFor(war, e, { size });
    /* each unit where it really is, doing what it is doing */
    for (const s of L.sides[Y.team]) {
      const wu = W.unit(war, s.wid); if (!wu) continue;
      s.x = Math.round(clamp(wu.x - L.x0, 16, size - 16)); s.y = Math.round(clamp(wu.y - L.y0, 16, size - 16));
      const a = W.activityOf(war, wu);
      if (a.to) a.to = { x: a.to.x - L.x0, y: a.to.y - L.y0 };
      s.activity = a;
    }
    L.visit = { unit: null, team: Y.team, name: 'the country', text: 'on the ground at ' + e.place };
    L.sides[1 - Y.team] = [];
    L.you = { x: Y.x - L.x0, y: Y.y - L.y0, face: Y.face, carry: Y.carry || null, name: Y.name || null, world: Y.world || null };
    const sq = L.sides[Y.team].filter((s     ) => !s.vehicle).reduce((n        , s     ) => n + Math.ceil(s.men.length / 6), 0);
    const armour = L.armour[Y.team];
    /* What is the war's and not a window's: who the two sides are, and the place and the day in the atlas (kept from the
       first window: the battle draws a new place, a new day and so a new season for every seed it is not told them for,
       and each window has its own seed). */
    const fixed      = {};
    if (W.factionsOf) fixed.factions = W.factionsOf(war).slice();
    if (Y.atlas) fixed.atlas = Y.atlas;
    return { ...fixed, mode: 'skirmish', scenario: 'none', compactLayout: 'war', warLocale: L, mapSize: L.size, squads: Math.max(1, Math.min(12, sq)),
      timeOfDay: L.timeOfDay, weather: L.weather, lighting: 'natural', biome: L.biome, environment: 'barren',
      armour: armour === 'full' ? 'full' : armour === 'carriers' ? 'auto' : 'none', transport: 'none', fireSupport: 'none', obstacles: 'none', fires: 'off', trees: 'seeded', power: 'none', grid: 'none',
      /* (no drone crews of the battle's own making: a side's drones are the war's to have, and it has none here yet;
         with them a crew of the other side was fielded in a window where nobody is opposed, and shot you) */
      drones: 0, aftermath: false, warVisit: { unit: null, team: Y.team, seed: war.seed, walk: true } };
  };

  /* The next window, when the battle has said you are near the edge of this one: what is carried of you, and the
     settings of a window centred on where you are now. */
  W.walkShift = function (war     , sim     )      {
    const K = sim && sim.worldWalk, u = K ? sim.unitById(K.you) : null, Y = war.you;
    /* (The world 7.22: a fight that was fought in the window goes back to the war as it stands: who was killed and hurt,
       what was fired, who broke (war-battle.js readBattle). Left before it was decided, what was decided stands and the
       war's own arithmetic has the rest, as when a fight is left from the war's screen; and it is the war's for a while.) */
    if (K && K.fight) {
      const e = (war.engagements || []).find((x     ) => x.id === K.fight);
      if (e && W.readBattle) {
        const out = W.readBattle(war, e, sim);
        if (!sim.result && out && out.winner == null) {
          e.done = false; e.tactical = null; e.sides[0].broke = false; e.sides[1].broke = false; e.result = null; e.end = null;
          e.log.push({ t: war.time, text: 'Left before it was decided; the fight goes on.' });
        }
        Y.lastFight = { id: e.id, place: e.place, out, decided: !!(out && out.winner != null) };
      }
      Y.left = { id: K.fight, until: war.time + WALK.left };
      Y.fight = null;
    }
    if (u) {
      Y.x = K.x0 + u.x; Y.y = K.y0 + u.y; Y.face = u.facing;
      Y.carry = snap(K, u, sim);
      /* (The world 7.22: and every man of the war's who was in the window, by his own number in the war, so that the next
         window finds him where he was and as he was; and the battle's clock, which is the clock of the walk) */
      const men      = {};
      for (const l of sim.warLink || []) { const m = sim.unitById(l.unit); if (m && !m.editorRemoved) men[l.pid] = snap(K, m, sim); }
      Y.world = { time: sim.time, men };
    }
    Y.windows++;
    return W.walkSettings(war);
  };

  const SIM = root.CinderSim;
  if (!SIM) return;
  const S = SIM.Simulation, P = S.prototype;
  const baseSetup = P.setup, baseStep = P.step;

  P.setup = function (           ...args       ) {
    const r = baseSetup.apply(this, args);
    const V0 = S.settings && S.settings.warVisit, V = S.settings && S.settings.warWalk || (V0 && V0.walk ? V0 : null), L = this.warLocale;
    if (!V || !L || !L.you || !this.newInfantry) return r;
    const fight = L.you.fight || null;
    /* you: where you stand in the world, or the nearest free ground to it (a ring at a time, no dice) */
    let x = clamp(L.you.x, 3, L.size - 3), y = clamp(L.you.y, 3, L.size - 3);
    for (let ring = 1; ring <= 24 && this.blocked(x, y, 0.35); ring++) for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4, px = clamp(L.you.x + root.CinderDMath.cos(a) * ring * 0.8, 3, L.size - 3), py = clamp(L.you.y + root.CinderDMath.sin(a) * ring * 0.8, 3, L.size - 3);
      if (!this.blocked(px, py, 0.35)) { x = px; y = py; ring = 99; break; }
    }
    const mine = this.units.filter((v     ) => v.team === V.team && !v.editorRemoved);
    const u = this.newInfantry(V.team, 'RIFLE', mine.length ? mine[mine.length - 1].squad : null, { x, y });
    if (!u) return r;
    const rec = root.CinderYou && root.CinderYou.record ? root.CinderYou.record() : null;
    const per = this.ensurePerson ? this.ensurePerson(u) : null;
    /* (your name is yours through every window: the page's record of you, or the name the first window gave you) */
    if (per && L.you.name && !(rec && rec.name)) per.name = L.you.name;
    if (per && rec) { if (rec.name) per.name = rec.name; per.portraitKey = 'you:' + (rec.seed >>> 0); if (rec.rank) per.rank = rec.rank; if (u.physique !== undefined) u.physique = undefined; }
    const c = L.you.carry, f = Number.isFinite(L.you.face) ? L.you.face : 0;
    u.you = true; u.manual = true; u.roe = 'hold'; u.path = []; u.goal = null;
    u.posture = 'stand'; u.stanceOrder = 'stand'; u.pace = 'walk'; u.angle = u.facing = u.head = f;
    /* (what you were: your wounds, what is left in your magazines, how you stood) */
    if (c && c.f) { KIT.carryPut(this, u, c, SAME); if (Number.isFinite(c.head)) u.head = c.head; }
    u.intent = 'You';
    /* (and the men of the war's who were in the last window: each where he was and as he was, if that is in this one) */
    const Wd = L.you.world;
    let kept = 0, placed = 0;
    if (Wd && Wd.men) {
      if (Wd.time > 0) this.time = Wd.time;
      for (const l of this.warLink || []) {
        const m = this.unitById(l.unit), cm = Wd.men[l.pid];
        if (!m || m.editorRemoved) continue;
        /* (into a fight a man brings where he was and his body and kit; how he stands and what he does are the battle's now) */
        const was = fight ? { posture: m.posture, stanceOrder: m.stanceOrder, pace: m.pace, paceOrder: m.paceOrder, intent: m.intent } : null;
        if (cm && put(this, L, m, cm)) { kept++; if (was) { Object.assign(m, was); m.visitJob = undefined; m.visitGoal = null; m.keepFile = false; m.resting = false; m.path = []; } } else placed++;
      }
    }
    this.worldWalk = { fight, overAt: 0, clock: 0, kept, placed, units: L.sides[V.team].map((s     ) => s.wid), followAt: 0, why: '', name: per ? per.name : null, you: u.id, x0: L.x0, y0: L.y0, datum: L.datum || 0, size: L.size, shift: false, wx: L.x0 + x, wy: L.y0 + y };
    if (this.rebuildSpatial) this.rebuildSpatial();
    return r;
  };

  P.step = function (           dt        ) {
    baseStep.call(this, dt);
    const K = this.worldWalk;
    if (!K) return;
    const u = this.unitById(K.you);
    if (!u) return;
    K.wx = K.x0 + u.x; K.wy = K.y0 + u.y;
    const war = W.walking;
    if (!war || !war.you) return;
    war.you.x = K.wx; war.you.y = K.wy; war.you.face = u.facing;
    if (!war.you.name && K.name) war.you.name = K.name;
    if (!war.you.atlas && this.atlas && typeof this.atlas === 'object') war.you.atlas = this.atlas;
    /* the war's clock with the battle's: a minute for a minute */
    war.you.acc = (war.you.acc || 0) + dt;
    while (war.you.acc >= 60) { war.you.acc -= 60; W.step(war, 1); }
    /* near the edge of this window, and a window centred on you would be another (it is not, at the edge of the world) */
    const m = WALK.edge, map = W.mapOf(war);
    const nx = Math.round(clamp(K.wx - K.size / 2, 0, map.w - K.size)), ny = Math.round(clamp(K.wy - K.size / 2, 0, map.h - K.size));
    K.shift = (u.x < m || u.y < m || u.x > K.size - m || u.y > K.size - m) && (Math.abs(nx - K.x0) > m / 2 || Math.abs(ny - K.y0) > m / 2);
    if (K.shift) K.why = 'the edge';
    /* (by a clock of its own: the battle's stops when the battle is decided, and the walk does not) */
    K.clock += dt;
    if (K.clock < K.followAt) return;
    K.followAt = K.clock + 1;
    if (K.fight) {
      /* (The world 7.22) A fight in the window is over when the battle says so, or when one side has nobody left who can
         fight; WALK.over seconds after that the window goes back to the country, and the war has the result. */
      const able = (t        ) => this.units.some((v     ) => v.team === t && v.alive && !v.incapacitated && !v.editorRemoved && !v.surrendered && !v.you);
      const over = !!this.result || !able(0) || !able(1);
      if (over && !K.overAt) K.overAt = K.clock + WALK.over;
      if (K.overAt && K.clock >= K.overAt) { K.shift = true; K.why = 'the fight is over'; }
      return;
    }
    /* a fight of the war's has come within reach of you: the window becomes the fight */
    if (fightNear(war)) { K.shift = true; K.why = 'a fight'; return; }
    /* (The world 7.22) A unit on the march is moved by the war, a minute at a time; its men in the window walk to keep
       their places in it: the head of the file where the war has the unit, each man five metres behind the last. */
    const L = this.warLocale, team = war.you.team;
    for (const s of (L && L.sides[team]) || []) {
      const wu = W.unit(war, s.wid);
      if (!wu || wu.gone) continue;
      const a = W.activityOf(war, wu);
      if (a.kind !== 'march' || !a.to) continue;
      const ang = root.CinderDMath.atan2(a.to.y - wu.y, a.to.x - wu.x), fx = root.CinderDMath.cos(ang), fy = root.CinderDMath.sin(ang);
      /* (the war moves the unit once a minute; between its moves the unit is taken to be as far on from where the war has
         it as that share of the minute would bring it, at the pace of its last move, or 70 m a minute, a marching pace,
         EST, before it has been seen to move: men who walked to where the war last put it would get there, kneel, and get
         up again a minute later) */
      const T = (K.track = K.track || {}), was = T[s.wid];
      if (!was || was.x !== wu.x || was.y !== wu.y) T[s.wid] = { x: wu.x, y: wu.y, px: was ? was.x : null, py: was ? was.y : null };
      const tr = T[s.wid], lead = (tr.px != null ? Math.min(120, Math.hypot(tr.x - tr.px, tr.y - tr.py)) : 70) * clamp((war.you.acc || 0) / 60, 0, 1);
      const hx = wu.x - K.x0 + fx * lead, hy = wu.y - K.y0 + fy * lead;
      const men = (this.warLink || []).filter((l     ) => l.wid === s.wid).map((l     ) => this.unitById(l.unit)).filter((v     ) => v && v.alive && !v.editorRemoved);
      men.forEach((v     , i        ) => {
        const back = i * 5, side = (i % 2 ? 1 : -1) * 1.6, gx = clamp(hx - fx * back - fy * side, 4, K.size - 4), gy = clamp(hy - fy * back + fx * side, 4, K.size - 4);
        /* (a man who has dropped more than 15 m behind his place doubles until he is within 5 m of it, as a file closes up) */
        const lag = Math.hypot(v.x - gx, v.y - gy);
        if (lag > 15) v.pace = 'run'; else if (lag < 5 && v.pace === 'run') v.pace = 'walk';
        if (v.visitGoal && Math.hypot(v.visitGoal.x - gx, v.visitGoal.y - gy) < 2) return;
        v.visitJob = 'march'; v.keepFile = true; v.visitGoal = { x: gx, y: gy };
        if (lag > 1.5) { v.path = [{ x: gx, y: gy }]; if (v.pace !== 'run') v.pace = 'walk'; v.stanceOrder = 'stand'; v.posture = 'stand'; v.resting = false; v.intent = 'On the march' + (a.text ? ': ' + a.text.replace(/^on the march /, '') : ''); }
      });
    }
    /* A unit of yours has come within reach of you, or one that was here has gone well beyond it: the window is raised
       again with those that are here now (40 m of slack, so that a unit on the line is not raised and dropped by turns). */
    const sel = nearUnits(war).map((v     ) => v.id), R = WALK.size * WALK.reach + 40;
    const came = sel.some((id        ) => !K.units.includes(id));
    const went = K.units.some((id        ) => { if (sel.includes(id)) return false; const wu = W.unit(war, id); return !wu || wu.gone || wu.engaged || Math.abs(wu.x - K.wx) > R || Math.abs(wu.y - K.wy) > R; });
    if (came || went) { K.shift = true; K.why = came ? 'a unit has come' : 'a unit has gone'; }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

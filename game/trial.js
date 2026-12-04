/* GENERATED from src/trial.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* trial.ts (The trial) — men and frames of the Foundry on one course, each doing the same things through the battle's own
   systems, and the book of what each did.

   The bodies road (Iron, Contact, Off his feet, Blows) gave a frame its own body and a man his, and made bodies meet. Here
   they are set side by side: a man of the Meridian, a man of an army drawn by the battle's seed, and frames of series 3,
   5 and 7, one to a lane on a bare field, put through the same stations in the same order:

     THE PISTOL    each stands at a firing point 100 m from a Figure 11 (range.ts: its screen takes every round) with the
                   same service pistol and one magazine, and fires at it until the gun is dry and its slide held open
                   (actions.ts draws it so). His eye finds the figure, his hands lay the pistol and his recoil sets the
                   pace (the battle's shot, weapons.js); told the distance (u.longShot), he fires past the 50 m he would
                   choose to fight at.
     THE THROW     the empty pistol thrown as far as it will go (handle.ts gunThrow: out of his kit into his hand, the
                   throw act, the one throw law S.throwSpeed at the angle that carries furthest); measured where it first
                   lands and where it comes to rest (things.ts flies it through the air).
     THE SPRINT    100 m from a standing start (locomotion.js: his legs, his load): 30 m, 100 m, his top speed.
     THE CARRY     a sandbag on his shoulder, then an ammunition crate in his arms, each as far as he can in fifteen
                   seconds at his best pace (handle.ts haul: the lift, the load on his legs).
     THE RUN       told to go through (u.goThrough, contact.ts), he runs at a ration carton, an ammunition crate, a full
                   200-litre drum and a sandbag wall in a line: the one meeting law for every pair, his balance, his
                   wounds, what moved.
     THE CHARGE    the same charge (blastScale 6, some 41 kg of TNT) 6 m in front of each, a concrete wall 0.3 m behind him:
                   the blast's wind on his own body (blast-throw.js: his mass and his size), the flight, the wall.
   The bout, bare hands, frame against man both ways, is fought in the duel yard (duel-yard.js; the ring), with the
   course's own men carried there fresh (carry.ts: T.snaps, taken before the first station).

   Nothing is scored by a rule of this file: every number in the book is read off the battle as it happened. The course
   only says where each man stands and what he is told to do, as a marshal would; between stations he walks to his next
   mark. No dice: the man of another army is the battle's seed's choice.

   THE CONTRACT
     S.settings.trial = {}            the trial (a lab battle: mode 'sandbox'); S.trialSettings(seed) builds the settings
     sim.trial                         { stage, phase, men: [{unit, who, label, army}], book: {station: [row per man]},
                                         snaps, done, log }
     sim.trialReport() -> text         the book, as plain lines
     S.trialModel                      the course's figures; on false: no trial
   Headless: node trial-report.cjs [seed] runs the course and the ring and prints the book. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const hyp = Math.hypot;

  const TR      = {
    on: true,
    map: 300,                                  // m: the field, square
    lane: { y0: 40, dy: 16 },                   // m: lane i runs along x at y0 + i dy
    /* the men of the course, in lane order */
    who: [
      { key: 'meridian', label: 'Meridian rifleman' },
      { key: 'army', label: 'Rifleman of another army' },
      { key: 'S3', label: 'Foundry S3', series: 3 },
      { key: 'S5', label: 'Foundry S5', series: 5 },
      { key: 'S7', label: 'Foundry S7', series: 7 },
    ],
    /* the man of another army is of one of these, by the battle's seed */
    armies: ['coalition', 'federation', 'legion', 'militia', 'baseline'],
    /* the frame a screen stands on: 1.3 m across, 1.8 m high, 0.1 m of timber (EST), not to be shot away by a magazine */
    pistol: { gun: 'beretta92', point: 30, dist: 100, look: 0.4, limit: 90, frame: { thick: 0.1, w: 1.3, h: 1.8, hp: 5000 } },
    throw: { limit: 15 },
    sprint: { dist: 100, split: 30, runOut: 20, limit: 60 },
    carry: { at: 140, side: 2.5, secs: 15, kinds: ['sandbag', 'crate'], limit: 90 },
    /* the run: the run-up's start, the things in his line (x), and where he is told to run to; the wall chest-high, a
       sandbag wall of ten courses (0.11 m a bag) and a bag's length thick */
    run: { from: 35, at: [60, 72, 84, 96], kinds: ['carton', 'crate', 'drum', 'wall'], to: 125, off: 8, limit: 40,
      wall: { thick: 0.5, across: 1.6, h: 1.1 } },
    /* the charge: each man's own site, 40 m apart (the next charge is past what startles him), facing it */
    /* his back a short step from the wall (0.3 m): the wind's push is a metre or two a second at most where a man lives */
    blast: { x: 261, ys: [20, 60, 100, 140, 180], scale: 6, dist: 6, gap: 0.3, wall: { thick: 0.5, across: 4, h: 2.4, hp: 8000 }, settle: 8 },
    ready: 2,                                  // s still on his mark before the word
    walkLimit: 240,                            // s for a walk to a mark before the station starts without him
    stations: ['pistol', 'throw', 'sprint', 'sandbag', 'crate', 'run', 'charge'],
    stats: { courses: 0, stations: 0 },
  };
  S.trialModel = TR;
  const laneY = (i        ) => TR.lane.y0 + i * TR.lane.dy;
  const unitOf = (sim     , id     ) => (typeof id === 'number' ? sim.units[id] : null);
  const speedOf = (u     ) => hyp(u._vx || 0, u._vy || 0);
  const up = (u     ) => !!u && u.alive && !u.incapacitated && !u.dead;
  function hash(s        )         { let n = 2166136261; for (let i = 0; i < s.length; i++) { n ^= s.charCodeAt(i); n = Math.imul(n, 16777619); } return n >>> 0; }

  /* The settings for a trial (the lab's bare field, a summer's day). */
  S.trialSettings = function ()      {
    return {
      /* a proving ground's bare earth: on a summer's meadow the sward hid two of the five figures from a standing man */
      mode: 'sandbox', trial: {}, aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren',
      mapSize: TR.map, squads: 0, armour: 'none', transport: 'none', fireSupport: 'none', fires: 'off', drones: 0, trees: 'none',
      factions: ['meridian', 'coalition'], foundryYear: 'four',
    };
  };

  /* ---- the course laid, the men made ---------------------------------------------------------------------------------- */

  function lay(sim     , T     )       {
    const n = TR.who.length;
    /* the range: a lane's figure 100 m down from its firing point, on its frame: a board the screen is pasted to (the
       range's `prop`; the page draws a range's figure only as the base's own target, which a course has not got) */
    const frames = TR.who.map((w     , i        ) => {
      const F = TR.pistol.frame, o = sim.object(TR.pistol.point + TR.pistol.dist + F.thick / 2, laneY(i), F.thick, F.w, F.h, 'wood', F.hp);
      o.label = 'Target frame';
      return o;
    });
    sim.objects.forEach((o     , k        ) => { if (o.id == null) o.id = k; });
    if (sim.rangeOpen) sim.rangeOpen({ axis: 0, lanes: TR.who.map((w     , i        ) => ({ id: i, points: { [TR.pistol.dist]: { x: TR.pistol.point, y: laneY(i) } }, target: { x: TR.pistol.point + TR.pistol.dist, y: laneY(i) }, prop: frames[i].id })) });
    for (let i = 0; i < n; i++) {
      const y = laneY(i), m = T.men[i];
      /* the carry: a sandbag and a crate beside the end of his sprint */
      m.things = {
        sandbag: sim.thingAdd ? sim.thingAdd('sandbag', { x: TR.carry.at, y: y - TR.carry.side, yaw: 0 }) : null,
        crate: sim.thingAdd ? sim.thingAdd('crate', { x: TR.carry.at, y: y + TR.carry.side, yaw: 0 }) : null,
      };
      /* the run: a carton, a crate and a full drum, and a sandbag wall, in his line */
      const yr = y + TR.run.off;
      m.run = TR.run.kinds.map((k        , j        ) => {
        const x = TR.run.at[j];
        if (k === 'wall') {
          const W = TR.run.wall, o = sim.object(x, yr, W.thick, W.across, W.h, 'sand', 400);
          return { kind: k, x, y: yr, obj: o, t: null };
        }
        const t = sim.thingAdd ? sim.thingAdd(k, { x, y: yr, yaw: Math.PI / 2 }) : null;
        return { kind: k, x, y: yr, obj: null, t, m: t ? t.m : 0 };
      });
      const B = TR.blast, wx = B.x + B.gap + B.wall.thick / 2;
      /* a concrete blast wall: the first course had brick, and the charge blew it down before the man reached it */
      m.wall = sim.object(wx, B.ys[i], B.wall.thick, B.wall.across, B.wall.h, 'concrete', B.wall.hp);
    }
    sim.objects.forEach((o     , k        ) => { if (o.id == null) o.id = k; });
    if (sim.rebuildSpatial) sim.rebuildSpatial();
  }

  function makeMen(sim     , T     )       {
    const army = TR.armies[hash('trial:army:' + (sim.operationSeed != null ? sim.operationSeed : sim.seed)) % TR.armies.length];
    TR.who.forEach((w     , i        ) => {
      sim.sandboxApply({ kind: 'RIFLE', x: TR.pistol.point - 4, y: laneY(i), team: 0, rotation: 0, behavior: 'hold', stance: 'stand' }, false);
      const u = sim.units[sim.units.length - 1];
      if (!u) return;
      /* the man of another army: his army's kit, people and name (factions.js kitFactionOf, physique.js bodyPopOf) */
      if (w.key === 'army' && sim.spawnLineKit) { sim.spawnLineKit(u, army); u.person = undefined; u.physique = undefined; if (sim.ensurePerson) sim.ensurePerson(u); }
      if (w.series && S.makeFrame) S.makeFrame(sim, u, w.series);
      /* the course's pistol for every man and frame alike, one magazine in it and none spare */
      u.weapon = 'PISTOL'; u.sidearm = false; u.primaryWeapon = null; u.activeSlot = 'primary';
      if (sim.equipWeapon) sim.equipWeapon(u, TR.pistol.gun);
      if (sim.initAmmunition) { u.magazines = null; sim.initAmmunition(u); }
      u.magazines = []; u.spareMagazines = []; u.reserveRounds = 0;
      const W = S.weaponProfiles && S.weaponProfiles[u.weaponId];
      u.rounds = W && W.magazine ? W.magazine : 15;
      if (sim.syncReserve) sim.syncReserve(u);
      u.noGrenades = true; u.grenadeLoad = {}; u.grenades = 0; u.smokeCharges = 0;
      /* what he carries on the course is the same for all: a man in his fatigues and boots with the pistol (no plate, no
         helmet, no pack: 3 kg of clothes and the gun, locomotion.js loadCivilian's figure), a frame the pistol */
      const gunKg = S.gunKg ? S.gunKg(u.weaponId, 'PISTOL') : 1;
      if (u.mech) u.issuedLoadKg = gunKg;
      else { u.issuedLoadKg = (S.locomotionModel ? S.locomotionModel.loadCivilian : 3) + gunKg; u.armour = null; u.helmet = null; u.headgear = 'none'; }
      Object.assign(u, { manual: true, roe: 'hold', stanceOrder: 'stand', posture: 'stand', path: [], goal: null, angle: 0, facing: 0, radio: false, trialMan: i });
      const p = sim.ensurePerson ? sim.ensurePerson(u) : u.person;
      T.men.push({ unit: u.id, who: w.key, label: w.label, army: w.key === 'army' ? army : w.key === 'meridian' ? 'meridian' : 'foundry',
        name: u.mech ? w.label : p ? p.name : w.label });
    });
    /* the men as they come to the course, fresh, for the ring (carry.ts) */
    T.snaps = S.carrySnap ? T.men.map((m     ) => { const u = unitOf(sim, m.unit); return u && !u.mech ? S.carrySnap(u) : null; }) : [];
  }

  /* The trial laid out on a lab battle once its setup is done (the lab's bare field). */
  const baseSetup = P.setup;
  P.setup = function (         ) {
    const r = baseSetup.apply(this, arguments);
    const st = S.settings || {};
    if (TR.on && st.trial && this.mode === 'sandbox') {
      this.scenario = 'trial';
      const T = this.trial = { stage: 0, phase: 'walk', since: 0, men: []         , book: {}       , snaps: []         , done: false, log: []            , marks: null       , cur: null        };
      makeMen(this, T);
      lay(this, T);
      TR.stats.courses++;
      say(this, T, 'The trial: ' + T.men.map((m     ) => m.name + (m.who === 'army' ? ' (' + m.army + ')' : '')).join(', ') + '.');
      begin(this, T);
    }
    return r;
  };

  /* A course has no sides to break off (reorganisation.js): its figures, a range's units of the other side, are lowered
     after the pistol, and the battle took that for the other side's loss and ended. */
  const baseBreak = P.checkBreakOff;
  if (baseBreak) P.checkBreakOff = function (         ) { if (this.trial) return; return baseBreak.apply(this, arguments); };

  /* ---- the marshal: where each man goes, and the word ------------------------------------------------------------------ */

  function say(sim     , T     , text        )       {
    T.log.push(sim.time.toFixed(1) + ' ' + text);
    if (sim.log) sim.log('TRIAL', text);
  }
  /* straight to a point, a waypoint every 2 m, at a pace */
  function line(u     , to     , pace        )       {
    const d = hyp(to.x - u.x, to.y - u.y), n = Math.max(1, Math.ceil(d / 2)), path        = [];
    for (let k = 1; k <= n; k++) path.push({ x: u.x + (to.x - u.x) * k / n, y: u.y + (to.y - u.y) * k / n });
    u.path = path; u.goal = { x: to.x, y: to.y }; u.paceOrder = pace; u.pace = pace; u.slotPace = pace;
  }
  function walkTo(sim     , u     , to     )       {
    if (hyp(to.x - u.x, to.y - u.y) < 0.5) { u.path = []; return; }
    /* standing inside a box (a drum the run left rolled onto him): the walker lets a man out of one only toward clear
       ground, so the first step is to the nearest clear ground round him, the side toward his mark first */
    /* the walker takes a man along a straight line to his next point, and the route finder's metre cells can put that
       point just past a thing lying across the line (a drum the run left by him): where the line to the route's first
       point is not clear, the first step is to a point round him he can walk to in a straight line, toward his mark first */
    const clear = (a     , b     ) => { if (!sim.blocked) return true; for (let s = 0.15; s <= 1.001; s += 0.15) if (sim.blocked(a.x + (b.x - a.x) * s, a.y + (b.y - a.y) * s, 0.23)) return false; return true; };
    const path = sim.pathTo ? sim.pathTo(u, { x: to.x, y: to.y }) : [];
    let out      = null;
    const boxed = !!sim.blocked && sim.blocked(u.x, u.y, 0.23);
    if (boxed || (path.length && !clear(u, path[0]))) {
      const a0 = DM.atan2(to.y - u.y, to.x - u.x);
      for (let r = 0.5; r <= 2.5 && !out; r += 0.5) for (let k = 0; k < 16 && !out; k++) {
        const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 8, p = { x: u.x + DM.cos(a) * r, y: u.y + DM.sin(a) * r };
        if (!sim.blocked(p.x, p.y, 0.23) && (boxed || clear(u, p))) out = p;
      }
    }
    if (out) path.unshift(out);
    if (path.length) { path[path.length - 1] = { x: to.x, y: to.y }; u.path = path; u.goal = { x: to.x, y: to.y }; u.paceOrder = 'walk'; u.pace = 'walk'; u.slotPace = 'walk'; }
    else line(u, to, 'walk');
  }
  const STATION                      = {};
  function begin(sim     , T     )       {
    const key = TR.stations[T.stage];
    if (!key) { T.done = true; T.phase = 'done'; say(sim, T, 'The course is done.'); return; }
    const St = STATION[key];
    T.phase = 'walk'; T.since = sim.time; T.cur = { key, rows: T.men.map(() => ({})) };
    T.marks = T.men.map((m     , i        ) => St.mark ? St.mark(sim, T, i) : null);
    T.men.forEach((m     , i        ) => { const u = unitOf(sim, m.unit), k = T.marks[i]; if (u && up(u) && k) walkTo(sim, u, k); });
    say(sim, T, St.label + ': to your marks.');
  }
  function course(sim     , T     , dt        )       {
    if (T.done) return;
    const key = TR.stations[T.stage], St = STATION[key], now = sim.time;
    /* the course's men are the marshal's: in hand, not their sections' (the lab's own minds would have them take cover) */
    for (const m of T.men) { const u = unitOf(sim, m.unit); if (u) u.manual = true; }
    if (T.phase === 'walk') {
      let all = true;
      T.men.forEach((m     , i        ) => {
        const u = unitOf(sim, m.unit), k = T.marks[i];
        if (!u || !up(u) || !k) return;
        /* on his mark to a hand's breadth: the last metre walked straight onto it (the route ends near, not on, a point) */
        const d = hyp(k.x - u.x, k.y - u.y), there = d < 0.2;
        /* no nearer in 4 s (a drum the run left rolled across his route, and he stood inside its box with every step ahead in
           it, so the walker would not move him): routed afresh from where he stands */
        const W = m.walk && m.walk.k === k ? m.walk : (m.walk = { k, best: Infinity, at: now });
        if (d < W.best - 0.3) { W.best = d; W.at = now; }
        else if (now - W.at > 4 && !there) { W.at = now; W.best = d; walkTo(sim, u, k); }
        if (!there) { all = false; if (!u.path || !u.path.length) { if (d < 1.5) line(u, k, 'walk'); else walkTo(sim, u, k); } return; }
        u.path = []; u.angle = k.face; u.facing = k.face; u.posture = 'stand';
        if (speedOf(u) > 0.15) all = false;
      });
      if (all || now - T.since > TR.walkLimit) { T.phase = 'ready'; T.since = now; }
      return;
    }
    if (T.phase === 'ready') {
      T.men.forEach((m     , i        ) => { const u = unitOf(sim, m.unit), k = T.marks[i]; if (u && up(u) && k) { u.angle = k.face; u.facing = k.face; } });
      if (now - T.since >= TR.ready) {
        T.phase = 'go'; T.since = now;
        say(sim, T, St.label + ': go.');
        /* a man not on his mark when the word is given does not do this station: the book says so */
        T.men.forEach((m     , i        ) => {
          const u = unitOf(sim, m.unit), k = T.marks[i], row = T.cur.rows[i];
          if (!u) return;
          if (k && hyp(k.x - u.x, k.y - u.y) > 1) { row.done = true; row.skipped = true; row.why = up(u) ? 'not on his mark (' + r1(hyp(k.x - u.x, k.y - u.y)) + ' m off)' : 'down'; return; }
          St.go(sim, T, i, u, row);
        });
      }
      return;
    }
    if (T.phase === 'go') {
      let all = true;
      T.men.forEach((m     , i        ) => {
        const u = unitOf(sim, m.unit), row = T.cur.rows[i];
        if (row.done) return;
        if (!u || !up(u) && !St.anyState) { row.done = true; row.why = row.why || 'down'; return; }
        if (St.step(sim, T, i, u, row, dt)) row.done = true; else all = false;
      });
      if (all || now - T.since > St.limit) {
        T.men.forEach((m     , i        ) => { const u = unitOf(sim, m.unit), row = T.cur.rows[i]; if (!row.done) { row.done = true; row.why = row.why || 'out of time'; } if (u && St.end && !row.skipped) St.end(sim, T, i, u, row); });
        T.book[key] = T.men.map((m     , i        ) => Object.assign({ who: m.who, label: m.label, name: m.name }, T.cur.rows[i]));
        TR.stats.stations++;
        if (root.CinderEngine && root.CinderEngine.emit) root.CinderEngine.emit(sim, 'trial.station', { key });
        say(sim, T, St.label + ': done. ' + St.words(T.book[key]));
        T.stage++;
        begin(sim, T);
      }
    }
  }

  /* ---- the stations ---------------------------------------------------------------------------------------------------- */

  const r1 = (v     ) => (v == null ? null : Math.round(v * 10) / 10), r2 = (v     ) => (v == null ? null : Math.round(v * 100) / 100);
  const best = (rows       , k        , low         ) => {
    let b      = null;
    for (const r of rows) if (r[k] != null && (b == null || (low ? r[k] < b[k] : r[k] > b[k]))) b = r;
    return b;
  };

  /* THE PISTOL: his eye on his own figure, fire until dry */
  STATION.pistol = {
    label: 'The pistol', limit: TR.pistol.limit,
    mark: (sim     , T     , i        ) => ({ x: TR.pistol.point, y: laneY(i), face: 0 }),
    go(sim     , T     , i        , u     , row     ) {
      const fig = sim.rangeRaise ? sim.rangeRaise(i) : null;
      const p = sim.ensurePerson ? sim.ensurePerson(u) : null;
      row.fig = fig ? fig.id : null; row.fired0 = p ? p.roundsFired || 0 : 0; row.issued = u.rounds | 0; row.fired = 0;
      row.first = null; row.last = null; row.lookAt = 0; row.t0 = sim.time;
      u.longShot = TR.pistol.dist + 5; u.fireOrder = true; u.roe = 'hold';
    },
    step(sim     , T     , i        , u     , row     ) {
      const now = sim.time, p = sim.ensurePerson ? sim.ensurePerson(u) : null;
      if (now >= row.lookAt) {
        row.lookAt = now + TR.pistol.look;
        if (sim.perceive) sim.perceive(u);
        if (u.seen) u.seen = u.seen.filter((id     ) => id === row.fig);
        if (u.memory && u.memory.id === row.fig) u.memory = null;
      }
      const fired = p ? (p.roundsFired || 0) - row.fired0 : 0;
      if (fired > row.fired) { if (row.first == null) row.first = r2(now - row.t0); row.last = r2(now - row.t0); row.fired = fired; }
      const dry = (u.rounds | 0) <= 0 && !(u.magazines || []).some((m     ) => m.rounds > 0) && now >= (u.reloadUntil || 0);
      if (dry) { u.roe = 'hold'; row.dry = true; return true; }
      u.roe = u.seen && u.seen.length ? 'free' : 'hold';
      u.angle = 0;
      return false;
    },
    end(sim     , T     , i        , u     , row     ) {
      u.roe = 'hold'; u.longShot = 0; u.fireOrder = false; u.seen = []; u.aimTarget = null;
      const R = sim.range, L = R && R.lanes.find((l     ) => l.id === i);
      const holes = L ? L.holes.filter((h     ) => h.by === u.id) : [];
      row.screen = holes.length; row.hits = holes.filter((h     ) => h.on === 'figure').length;
      const g = holes.length >= 2 && S.rangeGroup ? S.rangeGroup(holes.map((h     ) => ({ x: h.x, y: h.y }))) : null;
      row.group = g && g.es != null ? Math.round(g.es) : null;                      // mm, extreme spread (range.ts group)
      row.holes = holes.map((h     ) => [r2(h.x), r2(h.y), h.on === 'figure' ? 1 : 0]);
      /* the slide held open on the last round (actions.ts draws a self-loader that holds open so when it is empty) */
      row.slide = row.dry ? 'held open' : 'not dry';
      row.secs = row.last != null && row.first != null ? r2(row.last - row.first) : null;
      if (sim.rangeLower) sim.rangeLower(i);
      delete row.lookAt; delete row.fired0; delete row.fig;
    },
    words(rows       ) { return rows.map((r     ) => r.label + ' ' + (r.hits | 0) + '/' + (r.fired | 0) + ' on the figure').join('; ') + '.'; },
  };

  /* THE THROW: the empty pistol as far as it will go */
  STATION.throw = {
    label: 'The throw', limit: TR.throw.limit,
    mark: (sim     , T     , i        ) => ({ x: TR.pistol.point, y: laneY(i), face: 0 }),
    go(sim     , T     , i        , u     , row     ) {
      row.x0 = u.x; row.y0 = u.y;
      const t = sim.gunThrow ? sim.gunThrow(u, { x: u.x + 100, y: u.y, far: true }, 'thrown for distance') : null;
      row.thrown = !!t; row.th = t; row.mass = t ? r2(t.m) : null;
      if (!t) row.why = 'no pistol to throw';
    },
    step(sim     , T     , i        , u     , row     ) {
      const t = row.th;
      if (!t) return true;
      const v = hyp(t.vx, t.vy, t.vz), g = sim.heightAt ? sim.heightAt(t.px, t.py) : 0;
      if (!t.held && row.v == null && v > 1) { row.v = r1(v); row.angle = Math.round(DM.atan2(t.vz, hyp(t.vx, t.vy)) * 180 / Math.PI); row.h = r2(t.pz - g); row.relT = sim.time; }
      if (row.v != null && row.land == null && sim.time - row.relT > 0.1 && t.pz - g < 0.12) row.land = r1(t.px - row.x0);
      if (row.v != null && (t.asleep || v < 0.05 && sim.time - row.relT > 0.5)) { row.rest = r1(t.px - row.x0); return true; }
      return false;
    },
    end(sim     , T     , i        , u     , row     ) { const t = row.th; if (t && row.rest == null) row.rest = r1(t.px - row.x0); delete row.th; delete row.relT; delete row.x0; delete row.y0; },
    words(rows       ) { const b = best(rows, 'land', false); return b ? 'Furthest: ' + b.label + ', ' + b.land + ' m' : 'nothing thrown'; },
  };

  /* THE SPRINT: 100 m from standing */
  STATION.sprint = {
    label: 'The sprint', limit: TR.sprint.limit,
    mark: (sim     , T     , i        ) => ({ x: TR.pistol.point, y: laneY(i), face: 0 }),
    go(sim     , T     , i        , u     , row     ) {
      row.x0 = u.x; row.t0 = sim.time; row.top = 0;
      line(u, { x: u.x + TR.sprint.dist + TR.sprint.runOut, y: u.y }, 'sprint');
    },
    step(sim     , T     , i        , u     , row     ) {
      const d = u.x - row.x0, v = speedOf(u), t = sim.time - row.t0;
      if (v > row.top) row.top = v;
      if (row.t30 == null && d >= TR.sprint.split) row.t30 = r2(t);
      if (row.t100 == null && d >= TR.sprint.dist) { row.t100 = r2(t); line(u, { x: row.x0 + TR.sprint.dist + 10, y: u.y }, 'walk'); }
      return row.t100 != null && v < 2;
    },
    end(sim     , T     , i        , u     , row     ) { row.top = r2(row.top); row.mean = row.t100 ? r2(TR.sprint.dist / row.t100) : null; u.path = []; delete row.x0; delete row.t0; },
    words(rows       ) { const b = best(rows, 't100', true); return b ? 'Fastest: ' + b.label + ', ' + b.t100 + ' s' : 'nobody finished'; },
  };

  /* THE CARRY: as far as he can in fifteen seconds with it, at his best pace */
  function carry(kind        , toward        )      {
    return {
      label: kind === 'sandbag' ? 'The sandbag' : 'The crate', limit: TR.carry.limit,
      mark: null,
      go(sim     , T     , i        , u     , row     ) {
        const t = T.men[i].things && T.men[i].things[kind];
        row.kg = t ? r1(t.m) : null; row.top = 0;
        const to = { x: toward > 0 ? TR.map - 6 : 6, y: t ? t.py : u.y, reach: 0.7 };
        if (!t || !sim.haulStart || !sim.haulStart(u, t, to, 'Carrying the ' + kind + ' as far as he can')) { row.why = 'he could not take it up'; row.fail = true; }
        row.th = t;
      },
      step(sim     , T     , i        , u     , row     ) {
        if (row.fail) return true;
        const t = row.th, H = u.haul;
        const lifted = u.carry && u.carry.t === t;
        if (!lifted) {
          if (row.from) { row.why = row.why || 'he let it fall'; return true; }
          if (!H) { row.why = row.why || 'he gave it up'; return true; }
          u.paceOrder = 'walk'; u.pace = 'walk'; u.slotPace = 'walk';
          return false;
        }
        if (!row.from) { row.from = { x: u.x, y: u.y }; row.t0 = sim.time; }
        u.paceOrder = 'sprint'; u.pace = 'sprint'; u.slotPace = 'sprint';
        const v = speedOf(u); if (v > row.top) row.top = v;
        if (sim.time - row.t0 >= TR.carry.secs) { if (sim.haulStop) sim.haulStop(u, 'Down with the ' + kind); return true; }
        return false;
      },
      end(sim     , T     , i        , u     , row     ) {
        if (u.haul && sim.haulStop) sim.haulStop(u, null);
        const t = row.th;
        if (row.from && t) { row.dist = r1(Math.abs(t.px - row.from.x)); row.secs = r1(Math.min(TR.carry.secs, sim.time - row.t0)); row.mean = row.secs ? r2(row.dist / row.secs) : null; }
        row.top = r2(row.top); u.paceOrder = 'walk'; u.pace = 'walk'; u.path = [];
        delete row.th; delete row.from; delete row.t0; delete row.fail;
      },
      words(rows       ) { const b = best(rows, 'dist', false); return b ? 'Furthest: ' + b.label + ', ' + b.dist + ' m' : 'nothing carried'; },
    };
  }
  STATION.sandbag = carry('sandbag', 1);
  STATION.crate = carry('crate', -1);

  /* THE RUN: through a carton, a crate, a full drum and a sandbag wall */
  STATION.run = {
    label: 'The run', limit: TR.run.limit, anyState: true,
    mark: (sim     , T     , i        ) => ({ x: TR.run.from, y: laneY(i) + TR.run.off, face: 0 }),
    go(sim     , T     , i        , u     , row     ) {
      u.goThrough = true;
      row.t0 = sim.time; row.trace = []; row.n0 = (u.wounds || []).length; row.bal = []; row.fell = 0;
      row.at = T.men[i].run.map((k     ) => ({ kind: k.kind, x0: k.t ? k.t.px : k.x, y0: k.t ? k.t.py : k.y, obj: k.obj, t: k.t }));
      line(u, { x: TR.run.to, y: u.y }, 'sprint');
    },
    step(sim     , T     , i        , u     , row     ) {
      const v = speedOf(u), mb = u.mbal ? u.mbal.mode : null;
      row.trace.push([r2(u.x), r2(v), mb]);
      if ((mb === 'falling' || mb === 'down') && row.trace.length > 1 && row.trace[row.trace.length - 2][2] !== mb && mb === 'falling') row.fell++;
      if (!up(u)) { row.why = 'down'; return sim.time - row.t0 > 6; }
      if (u.x >= TR.run.to - 3) return true;
      /* down or stopped, he is set going again once he is up: the run is the run he can make */
      /* (back down his own lane: a meeting that turned him aside does not send him round what is still in it) */
      if ((!u.path || !u.path.length) && (!mb || mb === 'steady')) line(u, { x: TR.run.to, y: laneY(i) + TR.run.off }, 'sprint');
      return false;
    },
    end(sim     , T     , i        , u     , row     ) {
      u.goThrough = false; u.path = []; u.paceOrder = 'walk'; u.pace = 'walk';
      /* at each thing: his speed coming at it (1.2 m short of its near face), and the least he had within 2 m past it */
      row.meet = row.at.map((k     , j        ) => {
        const x = TR.run.at[j], near = x - (k.kind === 'wall' ? TR.run.wall.thick / 2 : 0.4) - 1.2;
        let vin      = null, vout      = null;
        for (const [px, pv] of row.trace) { if (px <= near) vin = pv; if (px > near && px < x + 2) vout = vout == null ? pv : Math.min(vout, pv); }
        const moved = k.t ? r2(hyp(k.t.px - k.x0, k.t.py - k.y0)) : null;
        const bags = k.obj ? (k.obj.bagged != null ? 'knocked into its bags' : k.obj.hp > 0 ? 'stood' : 'down') : null;
        return { kind: k.kind, vin: r1(vin), vout: r1(vout), moved, wall: bags };
      });
      row.wounds = (u.wounds || []).slice(row.n0).map((w     ) => w.region + ' ' + r2(w.severity)).join(', ') || 'none';
      row.state = !u.alive ? 'out' : u.incapacitated ? 'down' : 'on his feet';
      row.time = r1(sim.time - row.t0);
      delete row.trace; delete row.at; delete row.n0; delete row.bal; delete row.t0;
    },
    words(rows       ) { return rows.map((r     ) => r.label + ': ' + (r.meet || []).map((m     ) => m.kind + ' ' + (m.vin != null ? m.vin : '-') + '>' + (m.vout != null ? m.vout : '-')).join(', ')).join('; ') + ' (m/s in > out).'; },
  };

  /* THE CHARGE: the same charge 6 m in front of each, a wall behind */
  STATION.charge = {
    label: 'The charge', limit: TR.blast.settle + 2, anyState: true,
    mark: (sim     , T     , i        ) => ({ x: TR.blast.x, y: TR.blast.ys[i], face: Math.PI }),
    go(sim     , T     , i        , u     , row     ) {
      const B = TR.blast, p = { x: B.x - B.dist, y: B.ys[i], z: 0.3, blastScale: B.scale, fragments: 0, kind: 'charge', owner: null, team: -1 };
      const e = sim.blastEffectOn ? sim.blastEffectOn(u, p, false) : null;
      row.kg = e ? r1(e.charge) : null; row.kPa = e ? Math.round(e.overpressure) : null; row.wind = e ? r2(e.velocity) : null;
      row.x0 = u.x; row.y0 = u.y; row.t0 = sim.time; row.n0 = (u.wounds || []).length; row.top = 0; row.far = 0;
      if (sim.blast) sim.blast(p);
    },
    step(sim     , T     , i        , u     , row     ) {
      /* his speed: the flight's own while he is in the air (blast-throw.js u.thrown), his legs' otherwise */
      const F = u.thrown, v = F ? hyp(F.vx || 0, F.vy || 0, F.vz || 0) : speedOf(u), d = hyp(u.x - row.x0, u.y - row.y0);
      if (v > row.top) row.top = v; if (d > row.far) row.far = d;
      if (F) row.flew = true;
      /* his own wall against his body (contact.ts's box test at his body's clearance and a little) */
      const hit = sim.contactBox ? sim.contactBox(u.x, u.y, 0.27) : null;
      if (hit && hit.o === T.men[i].wall && (F || v > 0.3)) row.met = true;      // moving, not standing with his back to it
      return sim.time - row.t0 >= TR.blast.settle;
    },
    end(sim     , T     , i        , u     , row     ) {
      row.top = r2(row.top); row.far = r2(row.far);
      row.wall = row.met ? 'met it' : 'did not reach it'; delete row.met;
      row.wounds = (u.wounds || []).slice(row.n0).map((w     ) => w.region + ' ' + r2(w.severity)).join(', ') || 'none';
      row.state = u.dead ? 'dead' : !u.alive ? 'out' : u.incapacitated ? 'down' : 'on his feet';
      row.flew = !!row.flew;
      delete row.x0; delete row.y0; delete row.t0; delete row.n0;
    },
    words(rows       ) { return rows.map((r     ) => r.label + ' ' + r.kPa + ' kPa, ' + r.top + ' m/s, ' + r.state).join('; ') + '.'; },
  };

  /* ---- the ring: the bout, in the duel yard ----------------------------------------------------------------------------------

     Bare hands, a man of the course against a frame, fought where the battle fights men hand to hand: the duel yard's
     contact engine (melee-contact.js: every blow timed and physical; Blows: a frame's arms driven as its legs are, its plate
     under a man's fist, the fist's own bones). The man is the course's own, carried fresh from before its first station
     (T.snaps); the frame is its series'. A ring of 10 by 10 m, no pillar: each sees the other from the word. Both are asked
     to box as trained men (the yard's 'trained' skill); the frame's mind is the Foundry's. */
  TR.ring = { w: 10, h: 10, skill: 'trained', nerve: 'steady', limit: 90 };
  S.trialBoutSettings = function (snap     , series        , frameFirst          )      {
    const man = { side: 'army', carried: snap || null, weapon: 'fist', skill: TR.ring.skill, nerve: TR.ring.nerve };
    const frame = { side: 'foundry' + series, weapon: 'fist', skill: TR.ring.skill, nerve: TR.ring.nerve };
    return {
      mode: 'skirmish', scenario: 'duel', duelArms: 'yard', timeOfDay: 'day', weather: 'CLEAR', environment: 'barren',
      duelYard: { a: frameFirst ? frame : man, b: frameFirst ? man : frame, yard: { w: TR.ring.w, h: TR.ring.h }, slow: 1 },
    };
  };
  /* What a bout did, from the melee log (melee-log.js): blows that landed each way and the hardest of them, how each ended,
     the man's hands, the frame's trunk. */
  P.trialBoutReport = function (         )      {
    const L = (this.meleeLog && this.meleeLog.events) || [], a = this.units[0], b = this.units[1];
    if (!a || !b) return null;
    const side = (u     , v     ) => {
      const ev = L.filter((e     ) => e.kind === 'contact' && e.a === u.id && e.b === v.id);
      /* melee-contact.js's outcomes: 'landed', 'glanced' and 'killed' reached him; 'parried' met his arm or what he held;
         'miss' met nothing */
      const land = ev.filter((e     ) => e.out === 'landed' || e.out === 'glanced' || e.out === 'killed');
      let F = 0, E = 0; for (const e of land) { if (e.F > F) F = e.F; if (e.E > E) E = e.E; }
      return { thrown: ev.length, landed: land.length, parried: ev.filter((e     ) => e.out === 'parried').length, killed: ev.some((e     ) => e.out === 'killed'), F: Math.round(F), E: Math.round(E) };
    };
    const st = (u     ) => (u.dead ? 'dead' : !u.alive || u.incapacitated ? 'down' : u.injury && u.injury.out ? 'out' : 'on his feet');
    const hand = (u     ) => (u.wounds || []).filter((w     ) => /hand|arm/.test(String(w.region))).map((w     ) => w.region + ' ' + r2(w.severity)).join(', ') || 'whole';
    const who = (u     ) => (u.mech ? 'Foundry S' + u.series : this.ensurePerson ? this.ensurePerson(u).name : 'a man');
    return { a: who(a), b: who(b), secs: r1(this.time), result: this.result || null, aBlows: side(a, b), bBlows: side(b, a), aAfter: st(a), bAfter: st(b),
      aHand: hand(a), bHand: hand(b), frameTrunk: [a, b].filter((u     ) => u.mb).map((u     ) => Math.round(u.mb.trunk)) };
  };

  /* ---- the book as lines ------------------------------------------------------------------------------------------------- */
  P.trialReport = function (         )         {
    const T = this.trial; if (!T) return '';
    const out           = ['THE TRIAL: ' + T.men.map((m     ) => m.name + ' (' + m.label + (m.who === 'army' ? ', ' + m.army : '') + ')').join('; ')];
    const B = T.book, row = (r     , s        ) => '  ' + (r.label + '                          ').slice(0, 26) + (r.skipped ? r.why : s);
    if (B.pistol) { out.push('THE PISTOL: one magazine at a Figure 11, 100 m'); for (const r of B.pistol) out.push(row(r, (r.hits | 0) + ' on the figure, ' + (r.screen | 0) + ' on the screen of ' + (r.fired | 0) + ' fired; group ' + (r.group != null ? r.group + ' mm' : '-') + '; first round ' + (r.first != null ? r.first + ' s' : '-') + ', then ' + (r.secs != null ? r.secs + ' s' : '-') + '; slide ' + r.slide)); }
    if (B.throw) { out.push('THE THROW: the empty pistol, as far as it will go'); for (const r of B.throw) out.push(row(r, r.thrown ? r.v + ' m/s at ' + r.angle + ' deg from ' + r.h + ' m; lands ' + r.land + ' m, rests ' + r.rest + ' m' : (r.why || '-'))); }
    if (B.sprint) { out.push('THE SPRINT: 100 m from standing'); for (const r of B.sprint) out.push(row(r, '30 m ' + (r.t30 != null ? r.t30 + ' s' : '-') + ', 100 m ' + (r.t100 != null ? r.t100 + ' s' : '-') + ', top ' + r.top + ' m/s')); }
    for (const k of ['sandbag', 'crate']) if (B[k]) { out.push('THE ' + k.toUpperCase() + ': as far as he can in ' + TR.carry.secs + ' s'); for (const r of B[k]) out.push(row(r, r.dist != null ? r.kg + ' kg ' + r.dist + ' m, ' + r.mean + ' m/s, top ' + r.top + ' m/s' : (r.why || '-'))); }
    if (B.run) { out.push('THE RUN: through a carton, a crate, a full drum and a sandbag wall (m/s coming at it > the least past it)'); for (const r of B.run) out.push(row(r, (r.meet || []).map((m     ) => m.kind + ' ' + m.vin + '>' + m.vout + (m.moved != null ? ' moved ' + m.moved + ' m' : m.wall ? ' ' + m.wall : '')).join('; ') + '; fell ' + r.fell + '; ' + r.state + '; wounds ' + r.wounds)); }
    if (B.charge) { out.push('THE CHARGE: ' + ((B.charge.find((r     ) => r.kg != null) || {}).kg || '-') + ' kg TNT at ' + TR.blast.dist + ' m, a concrete wall ' + TR.blast.gap + ' m behind'); for (const r of B.charge) out.push(row(r, r.kPa + ' kPa; wind ' + r.wind + ' m/s; top ' + r.top + ' m/s, moved ' + r.far + ' m' + (r.flew ? ', thrown' : '') + '; wall ' + r.wall + '; ' + r.state + '; wounds ' + r.wounds)); }
    return out.join('\n');
  };

  /* ---- into the step: one system of the engine ---------------------------------------------------------------------------- */
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'trial.course', reads: ['units', 'things', 'projectiles', 'range'], writes: ['units', 'trial'], phase: 'end',
    after: ['range.conduct', 'things'],
    when: (sim     ) => TR.on && !!sim.trial && !sim.trial.done,
    run(sim     , dt        ) { course(sim, sim.trial, dt); },
  });

  /* ---- the card (browser only): the book as it fills -------------------------------------------------------------------- */
  if (typeof document !== 'undefined' && document.addEventListener) {
    const COLS                        = {
      pistol: [['on figure', (r     ) => (r.hits | 0) + '/' + (r.fired | 0)], ['group', (r     ) => r.group != null ? r.group + ' mm' : '-'], ['first', (r     ) => r.first != null ? r.first + ' s' : '-'], ['slide', (r     ) => r.slide || '-']],
      throw: [['speed', (r     ) => r.v != null ? r.v + ' m/s' : '-'], ['angle', (r     ) => r.angle != null ? r.angle + '°' : '-'], ['lands', (r     ) => r.land != null ? r.land + ' m' : '-'], ['rests', (r     ) => r.rest != null ? r.rest + ' m' : '-']],
      sprint: [['30 m', (r     ) => r.t30 != null ? r.t30 + ' s' : '-'], ['100 m', (r     ) => r.t100 != null ? r.t100 + ' s' : '-'], ['top', (r     ) => r.top + ' m/s']],
      sandbag: [['far', (r     ) => r.dist != null ? r.dist + ' m' : r.why || '-'], ['mean', (r     ) => r.mean != null ? r.mean + ' m/s' : '-'], ['top', (r     ) => r.top + ' m/s']],
      crate: [['far', (r     ) => r.dist != null ? r.dist + ' m' : r.why || '-'], ['mean', (r     ) => r.mean != null ? r.mean + ' m/s' : '-'], ['top', (r     ) => r.top + ' m/s']],
      run: [['in > out (m/s)', (r     ) => (r.meet || []).map((m     ) => (m.vin != null ? m.vin : '-') + '>' + (m.vout != null ? m.vout : '-')).join(' · ')], ['fell', (r     ) => r.fell], ['after', (r     ) => r.state]],
      charge: [['kPa', (r     ) => r.kPa], ['top', (r     ) => r.top + ' m/s'], ['wall', (r     ) => r.wall], ['after', (r     ) => r.state]],
    };
    const NAMES                         = { pistol: 'THE PISTOL · a magazine at 100 m', throw: 'THE THROW · the empty pistol', sprint: 'THE SPRINT · 100 m', sandbag: 'THE SANDBAG · 15 s', crate: 'THE CRATE · 15 s', run: 'THE RUN · carton, crate, drum, wall', charge: 'THE CHARGE · 41 kg at 6 m' };
    let card      = null, open = true, sig = '';
    const esc = (s     ) => String(s == null ? '' : s).replace(/[&<>]/g, (c        ) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }       )[c]);
    function build()       {
      /* at the right, under the header: the lab's own panel stands at the left */
      card = document.createElement('div'); card.id = 'trialCard';
      card.style.cssText = 'position:fixed;right:8px;top:64px;z-index:40;max-width:min(560px,calc(100vw - 16px));max-height:calc(100vh - 140px);overflow:auto;background:rgba(12,14,16,.9);color:#d8dcd4;font:11px/1.35 monospace;border:1px solid #3a4038;padding:6px 8px;display:none';
      document.body.appendChild(card);
      card.addEventListener('click', (e     ) => {
        const d = e.target && e.target.dataset;
        if (!d) return;
        if (d.fold) { open = !open; sig = ''; }
        /* THE RING: the course's man, carried fresh, against the frame, in the duel yard (its own battle) */
        if (d.ring != null && root.launchOperation) {
          const sim = root.sim, T = sim && sim.trial, m = T && T.men[+d.ring];
          if (m) root.launchOperation(sim.seed != null ? sim.seed : undefined, true, S.trialBoutSettings(T.snaps[+d.ring], +d.series, false));
        }
      });
    }
    function draw(sim     )       {
      const T = sim && sim.trial;
      if (!T) { if (card) card.style.display = 'none'; return; }
      if (!card) build();
      card.style.display = 'block';
      const key = T.done ? 'done' : TR.stations[T.stage] + ':' + T.phase, s = key + ':' + Object.keys(T.book).length + ':' + open;
      if (s === sig) return; sig = s;
      let h = '<div style="display:flex;justify-content:space-between;gap:8px"><b>THE TRIAL</b><span>' + esc(T.done ? 'done' : (STATION[TR.stations[T.stage]] || {}).label + ' · ' + T.phase) + '</span><a data-fold="1" style="cursor:pointer;color:#9bb">' + (open ? 'fold' : 'open') + '</a></div>';
      if (open) {
        for (const k of TR.stations) {
          const rows = T.book[k]; if (!rows) continue;
          h += '<div style="margin-top:5px;color:#c9b77a">' + esc(NAMES[k]) + '</div><table style="border-collapse:collapse;width:100%">';
          h += '<tr><td></td>' + COLS[k].map((c     ) => '<td style="color:#8a9;padding:0 4px">' + esc(c[0]) + '</td>').join('') + '</tr>';
          for (const r of rows) h += '<tr><td style="padding-right:6px">' + esc(r.label) + '</td>' + (r.skipped ? '<td colspan="' + COLS[k].length + '" style="padding:0 4px;color:#b98">' + esc(r.why) + '</td>' : COLS[k].map((c     ) => '<td style="padding:0 4px">' + esc(c[1](r)) + '</td>').join('')) + '</tr>';
          h += '</table>';
        }
        /* the bout: each man of the course against each frame, a battle of its own in the ring */
        const men = T.men.map((m     , i        ) => ({ m, i })).filter((x     ) => x.m.who === 'meridian' || x.m.who === 'army');
        if (men.length) {
          h += '<div style="margin-top:5px;color:#c9b77a">THE RING · bare hands, fresh from the start</div>';
          for (const x of men) h += '<div>' + esc(x.m.label) + ' v ' + [3, 5, 7].map((s        ) => '<a data-ring="' + x.i + '" data-series="' + s + '" style="cursor:pointer;color:#9bb;margin-right:6px">S' + s + '</a>').join('') + '</div>';
        }
      }
      card.innerHTML = h;
    }
    const tick = () => { try { draw(root.sim); } catch (e) { /* the page's battle is being built */ } setTimeout(tick, 500); };
    /* the play screen's way in (play-hub.js: a way with `open` opens it), with the Foundry */
    const hub = () => {
      const ways = root.CinderPlayHub && root.CinderPlayHub.ways, g = ways && ways.find((x     ) => x.group === 'THE FOUNDRY');
      if (g && Array.isArray(g.items) && !g.items.some((w     ) => w.key === 'theTrial')) g.items.unshift({ key: 'theTrial', title: 'The trial', isNew: true,
        open: () => { if (root.launchOperation) root.launchOperation(undefined, true, S.trialSettings()); },
        line: 'A man of the Meridian, a man of another army and frames of series 3, 5 and 7 on one course: a pistol magazine at 100 m, the pistol thrown, 100 m sprinted, a sandbag and a crate carried, a run through a carton, a crate, a drum and a sandbag wall, and a charge; then the ring, bare hands.' });
    };
    const boot = () => { tick(); hub(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);

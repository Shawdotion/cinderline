/* GENERATED from src/tubes.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* tubes.ts (The mortar line 7.93): a side's tubes standing on the ground, worked by their own men.

   Until now a side's mortars were a battery off the map (fire-support.js: 900 m behind its own edge), their tubes laid by
   shells.ts where they would stand there, with nobody at them: a mission's rounds left whatever happened on the field.
   Here a battery can stand where it is dug in (a camp's mortar pit, camp.ts), and then:

     THE TUBES   each one where it stands, a thing on the ground (its object: a round or a blast that takes it, or a
                 thermite grenade on it, and it fires no more), its bombs beside it, counted (HE and illumination), spent
                 as they are fired; the report and the flash from the tube that fires.
     THE CREW    the men posted to a tube (u.onTube, its key). A man is at it within `reach` of it, alive, able and not
                 aboard anything. A round leaves a tube only with one of its crew at it, and no sooner than the crew there
                 can hang and drop the next: `rate[n]` s with n of them at it (one man alone lays again after each round).
     THE SHEAF   parallel, as shells.ts fires it: each tube laid on the aim moved by its own place across the line of fire,
                 that place read from where it stands (its offset from the battery's middle along the line square to the
                 line of fire), not from where an off-map battery would have been laid out.
     THE CALLS   the mission procedure is fire-support.js's, unchanged; a mission whose tubes have nobody at them waits for
                 one, and a mission whose bombs are gone ends. The missions a side has left are its bombs, a mission's worth
                 at a time. Illumination (flares.js) from the same tubes and their own stock.
     THE STORES  a tube's ready-use bombs stand by it (T.store, an object), the rest in the battery's dumps (B.dumps: objects
                 holding o.he and o.illum); a store or a dump taken by a blast or a round goes up with what is in it. Bombs
                 come from a dump to a tube in a man's arms (P.drawBombs, P.handBombs).

   S.tubesModel.on false: nothing stands; every battery is off the map as before. Figures EST unless a source is named. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath;

  const TB      = S.tubesModel = S.tubesModel || {
    on: true,
    /* a man of the crew within this of his tube is at it (m) */
    reach: 2.2,
    /* seconds between rounds from one tube by how many of its crew are at it (EST: an 81 mm's crew of three keeps up 15 a
       minute and can fire 30 for two minutes; two men, one laying and one hanging and dropping, about 15; one man alone
       lays again after every round, about 5) */
    rate: [Infinity, 12, 4, 2.5],
    /* the flash at the muzzle as a bomb leaves (the battle's muzzle effect, its scale and life) */
    flash: { scale: 2.4, life: 0.14 },
    /* a mission that cannot be fired for this long is given up (s, EST) */
    giveUp: 45,
    /* the store going up: a blast this big for a stack of n bombs, scale = a + b n, at most `most` (EST) */
    store: { a: 0.6, b: 0.06, most: 2.6 },
    stats: { stood: 0, fired: 0, held: 0, illum: 0, ended: 0, stores: 0 },
  };
  const on = () => TB.on === true;
  const keyOf = (team        , kind        , i        ) => 'tube:' + team + ':' + kind + ':' + i;
  const cap = (t        ) => t.charAt(0).toUpperCase() + t.slice(1);
  /* (awake: a man asleep beside a tube is not working it) */
  const able = (u     ) => !!(u && u.alive && !u.dead && !u.incapacitated && !u.mounted && !u.pw && !(u.lifeState && u.lifeState.sleep));

  /* the standing battery of a side's asset, if it stands */
  function standing(sim     , team        , kind        )      {
    const s = sim.support && sim.support[team], B = s && s.tubesOf && s.tubesOf[kind];
    return B && B.standing ? B : null;
  }
  /* a tube stands while its object does */
  function stands(sim     , T     )          { const o = T.o != null ? sim.objects[T.o] : null; return !o || o.hp > 0; }
  /* how many of a tube's crew are at it */
  function crewAt(sim     , T     )         {
    if (!stands(sim, T)) return 0;
    let n = 0;
    for (const id of T.crew) { const u = sim.unitById(id); if (able(u) && u.onTube === T.key && Math.hypot(u.x - T.x, u.y - T.y) < TB.reach) n++; }
    return n;
  }
  /* the tube that can fire a bomb of this kind now, the one longest ready first; and the soonest any manned one will be */
  function readyTube(sim     , B     , what        )      {
    let best      = null;
    for (const T of B.tubes) {
      if (!((T[what] || 0) > 0) || sim.time < T.readyAt || !crewAt(sim, T)) continue;
      if (!best || T.readyAt < best.readyAt) best = T;
    }
    return best;
  }
  function soonest(sim     , B     , what        )                {
    let t                = null;
    for (const T of B.tubes) if ((T[what] || 0) > 0 && crewAt(sim, T) && (t == null || T.readyAt < t)) t = T.readyAt;
    return t;
  }
  /* bombs at the tubes (that stand), and in the dumps (that stand) */
  const stock = (sim     , B     , what        ) => B.tubes.reduce((s        , T     ) => s + (stands(sim, T) ? T[what] || 0 : 0), 0);
  const dumped = (sim     , B     , what        ) => (B.dumps || []).reduce((s        , id        ) => { const o = sim.objects[id]; return s + (o && o.hp > 0 ? o[what] || 0 : 0); }, 0);
  /* the missions a standing battery has left are its bombs, at the tubes and in its dumps, a mission's worth at a time
     (fire-support.js reads them) */
  function sync(sim     , B     )       {
    const s = sim.support && sim.support[B.team], A = S.supportAssets && S.supportAssets[B.kind];
    if (!s || !A) return;
    const he = stock(sim, B, 'he') + dumped(sim, B, 'he');
    s.available[B.kind] = he > 0 ? Math.max(1, Math.ceil(he / A.effect)) : 0;
    if (B.kind === 'mortar' && sim.illum && sim.illum[B.team]) sim.illum[B.team].rounds = stock(sim, B, 'illum');
  }
  function flash(sim     , B     , T     , at     )       {
    const g = sim.heightAt ? sim.heightAt(T.x, T.y) || 0 : 0, a = DM.atan2(at.y - T.y, at.x - T.x);
    T.az = a;
    if (sim.effects) sim.effects.push({ x: T.x + DM.cos(a) * 0.3, y: T.y + DM.sin(a) * 0.3, z: g + 1.3, type: 'muzzle', life: TB.flash.life, max: TB.flash.life, team: B.team, scale: TB.flash.scale, owner: null, tube: T.key });
  }

  /* P.standBattery(team, kind, spec): stand the side's battery of `kind` on the ground. spec.tubes: [{x, y, o, store, he,
     illum, name}] (o the tube's object, store its bombs' object); spec.name. The side's own asset if it has one (its tubes
     brought in), else the asset given it. Returns the battery. */
  P.standBattery = function (           team        , kind        , spec     )      {
    const sim = this, s = sim.support && sim.support[team], SH = root.CinderShells, A = S.supportAssets && S.supportAssets[kind];
    if (!on() || !s || !SH || !SH.NATURE || !SH.NATURE[kind] || !A || !spec || !spec.tubes || !spec.tubes.length) return null;
    if (s.available[kind] === undefined) { s.available[kind] = A.missions; s.readyAt[kind] = 0; }
    /* its tubes as shells.ts makes them (each its own wear, from its own seeded stream), stood where they are dug in */
    if (s.tubesOf) delete s.tubesOf[kind];
    const B = SH.batteryOf(sim, team, kind, spec.aim || { x: sim.map.w / 2, y: sim.map.h / 2 });
    if (!B) return null;
    while (B.tubes.length < spec.tubes.length) {
      const T0 = B.tubes[B.tubes.length - 1];
      B.tubes.push({ ...T0, i: B.tubes.length, rng: (T0.rng + 7919 * B.tubes.length) >>> 0, fired: 0 });
    }
    B.tubes = B.tubes.slice(0, spec.tubes.length);
    let mx = 0, my = 0;
    B.tubes.forEach((T     , i        ) => {
      const t = spec.tubes[i];
      Object.assign(T, { x: t.x, y: t.y, off: 0, o: t.o != null ? t.o : null, store: t.store != null ? t.store : null, he: t.he || 0, illum: t.illum || 0,
        crew: [], key: keyOf(team, kind, i), readyAt: 0, shots: 0, az: t.az || 0, name: t.name || 'tube ' + (i + 1) });
      mx += t.x; my += t.y;
    });
    Object.assign(B, { standing: true, cx: mx / B.tubes.length, cy: my / B.tubes.length, name: spec.name || 'the mortar line' });
    s.battery = { x: B.cx, y: B.cy, standing: true };
    sim._tubesStanding = true;
    sync(sim, B);
    TB.stats.stood++;
    return B;
  };
  /* P.crewTube(B, i, u): post a man to a tube */
  P.crewTube = function (           B     , i        , u     )       {
    const T = B && B.tubes[i];
    if (!T || !u) return;
    if (!T.crew.includes(u.id)) T.crew.push(u.id);
    u.onTube = T.key;
  };
  P.tubeCrewAt = function (           T     )         { return crewAt(this, T); };
  P.standingBattery = function (           team        , kind        )      { return standing(this, team, kind); };
  /* P.addBombDump(B, o): an object holding bombs (o.he, o.illum) is one of the battery's dumps */
  P.addBombDump = function (           B     , o     )       { if (B && o) { (B.dumps = B.dumps || []).push(o.id); sync(this, B); } };
  /* P.drawBombs(B, u, o, he, illum): a man takes up to so many bombs from a dump into his arms; returns what he has */
  P.drawBombs = function (           B     , u     , o     , he        , illum        )      {
    if (!B || !u || !o || !(o.hp > 0)) return null;
    const h = Math.min(he, o.he || 0), i = Math.min(illum, o.illum || 0);
    o.he -= h; o.illum -= i;
    const c = u.bombs = u.bombs || { he: 0, illum: 0 };
    c.he += h; c.illum += i;
    sync(this, B);
    return c;
  };
  /* P.handBombs(B, T, u): what a man carries put down by the tube */
  P.handBombs = function (           B     , T     , u     )         {
    const c = u && u.bombs;
    if (!c || !T || !stands(this, T)) return 0;
    const n = c.he + c.illum;
    T.he += c.he; T.illum += c.illum; u.bombs = null;
    sync(this, B);
    return n;
  };

  /* ---- into the mission procedure --------------------------------------------------------------------------------- */

  /* the refusals that are true of a standing battery: no bombs, or nobody on it */
  const callBefore = P.callForFire;
  if (callBefore) P.callForFire = function (           team        , kind        ) {
    const B = on() ? standing(this, team, kind) : null;
    if (B) {
      sync(this, B);
      if (!(stock(this, B, 'he') + dumped(this, B, 'he') > 0)) return cap(B.name) + ' has no bombs left.';
      if (!(stock(this, B, 'he') > 0)) return cap(B.name) + ' is waiting for bombs.';
      if (!B.tubes.some((T     ) => T.he > 0 && crewAt(this, T))) return 'Nobody is on ' + B.name + '.';
    }
    return callBefore.apply(this, arguments);
  };
  /* available while a tube with bombs has a man at it (the directors ask before they call) */
  const availBefore = P.supportAvailable;
  if (availBefore) P.supportAvailable = function (           team        , kind        ) {
    const r = availBefore.apply(this, arguments);
    if (!r || !on()) return r;
    const B = standing(this, team, kind);
    return B ? B.tubes.some((T     ) => T.he > 0 && crewAt(this, T) > 0) : r;
  };
  /* a mission that would fire now waits for a tube that can: manned, ready, with bombs; with none left anywhere it ends */
  const updateBefore = P.updateFireSupport;
  if (updateBefore) P.updateFireSupport = function (         ) {
    if (on() && this.support && this._tubesStanding) for (const s of this.support) {
      for (const m of s.missions) {
        if (m.state === 'COMPLETE' || this.time < m.nextAt || m.kind === 'air') continue;
        const B = standing(this, s.team, m.kind);
        if (!B) continue;
        const A = S.supportAssets[m.kind];
        const fires = m.state === 'REQUESTED' ? !m.registered : m.state === 'EFFECT' ? m.rounds < (m.effectRounds || A.effect) : m.state === 'SHOT';
        if (!fires || readyTube(this, B, 'he')) { m.heldSince = null; continue; }
        if (!(stock(this, B, 'he') + dumped(this, B, 'he') > 0)) {
          m.state = 'COMPLETE'; TB.stats.ended++;
          if (this.transmitFireMission) this.transmitFireMission(m, 'end');
          this.log && this.log('FIRE MISSION', A.label + ': ' + B.name + ' has fired its last bomb.');
          continue;
        }
        /* (held longer than `giveUp` s without a round, the mission is given up: the FDC tells the observer the line cannot
           fire it, and the next call is a new one. Held for good, a mission whose tubes had nobody left at them kept the
           battery from taking another for the rest of the battle) */
        if (m.heldSince == null) m.heldSince = this.time;
        if (this.time - m.heldSince > TB.giveUp) {
          m.state = 'COMPLETE'; TB.stats.ended++;
          if (this.transmitFireMission) this.transmitFireMission(m, 'end');
          this.log && this.log('FIRE MISSION', A.label + ': ' + B.name + ' cannot fire it (' + (B.tubes.some((T     ) => crewAt(this, T)) ? 'no bombs at the tubes' : 'nobody on the tubes') + ').');
          continue;
        }
        const t = soonest(this, B, 'he');
        m.nextAt = t != null ? Math.max(t, this.time + 0.05) : this.time + 1;
        TB.stats.held++;
      }
    }
    return updateBefore.apply(this, arguments);
  };
  /* each round from the tube that fires it: its place across the line of fire, its bomb, its crew's next, its report */
  const scheduleBefore = P.scheduleShell;
  if (scheduleBefore) P.scheduleShell = function (           mission     , point     ) {
    const B = on() && mission && mission.kind ? standing(this, mission.team, mission.kind) : null;
    const T = B ? readyTube(this, B, 'he') || B.tubes.find((t     ) => t.he > 0 && crewAt(this, t)) : null;
    if (!T) return scheduleBefore.apply(this, arguments);
    const s = this.support[mission.team], all = B.tubes, was = s.battery;
    /* the line of fire from the battery's middle to the aim; the tube's place across it (n = (-sin f, cos f)) */
    const f = DM.atan2(point.y - B.cy, point.x - B.cx);
    B.fire = f; B.ax = -DM.sin(f); B.ay = DM.cos(f);
    T.off = (T.x - B.cx) * B.ax + (T.y - B.cy) * B.ay;
    B.tubes = [T]; s.battery = { x: T.x, y: T.y, standing: true };
    let r     ;
    try { r = scheduleBefore.apply(this, arguments); } finally { B.tubes = all; s.battery = was; }
    T.he--; T.shots++; T.readyAt = this.time + TB.rate[Math.min(3, crewAt(this, T))];
    TB.stats.fired++;
    sync(this, B);
    flash(this, B, T, point);
    return r;
  };
  /* illumination from the same tubes, from their own stock */
  const illumBefore = P.requestIllumination;
  if (illumBefore) P.requestIllumination = function (           team        , at     ) {
    const B = on() ? standing(this, team, 'mortar') : null;
    if (!B) return illumBefore.apply(this, arguments);
    const I = this.illum && this.illum[team], T = I ? readyTube(this, B, 'illum') : null;
    if (!T) return null;
    sync(this, B);
    const f = illumBefore.apply(this, arguments);
    if (f) {
      T.illum--; T.shots++; T.readyAt = this.time + TB.rate[Math.min(3, crewAt(this, T))];
      TB.stats.illum++;
      flash(this, B, T, at);
      this.sound && this.sound('support-launch', { x: T.x, y: T.y, size: 0.7, volume: 0.8 });
    }
    sync(this, B);
    return f;
  };

  /* ---- the stores ------------------------------------------------------------------------------------------------- */

  /* bombs taken by a blast or a round go up where they stand (a blast of the battle's own, as big as the stack): a tube's
     ready-use store, or a dump */
  function goUp(sim     , B     , o     , n        , what        )       {
    TB.stats.stores++;
    sim.blast({ x: o.x, y: o.y, blastScale: Math.min(TB.store.most, TB.store.a + TB.store.b * n), owner: -1, team: -1, cookOff: true });
    sim.log && sim.log('THE MORTARS', 'The bombs ' + what + ' go up: ' + n + ' of them.');
  }
  function stepStores(sim     )       {
    for (const s of sim.support || []) for (const kind in s.tubesOf || {}) {
      const B = s.tubesOf[kind];
      if (!B || !B.standing) continue;
      for (const T of B.tubes) {
        const o = T.store != null ? sim.objects[T.store] : null, n = (T.he || 0) + (T.illum || 0);
        if (!o || o.hp > 0 || !(n > 0)) continue;
        T.he = 0; T.illum = 0;
        goUp(sim, B, o, n, 'by ' + T.name + ' of ' + B.name);
        sync(sim, B);
      }
      for (const id of B.dumps || []) {
        const o = sim.objects[id], n = o ? (o.he || 0) + (o.illum || 0) : 0;
        if (!o || o.hp > 0 || !(n > 0)) continue;
        o.he = 0; o.illum = 0;
        goUp(sim, B, o, n, 'in a box of ' + B.name + "'s stock");
        sync(sim, B);
      }
    }
  }
  const ENG = root.CinderEngine;
  if (ENG && ENG.system) ENG.system({
    name: 'tubes.stores', reads: ['support', 'objects'], writes: ['support', 'blasts'], every: 0.25,
    when: (sim     ) => !!(sim._tubesStanding && on()),
    run(sim     ) { stepStores(sim); },
  });

  root.CinderTubes = { model: TB, standing, crewAt, readyTube, stock, sync };
})(typeof globalThis !== 'undefined' ? globalThis : this);

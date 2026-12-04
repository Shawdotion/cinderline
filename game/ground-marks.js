/* GENERATED from src/ground-marks.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Marks on the ground (One way 7.247): the blood a wounded man leaves and the scorch a burst leaves, the battle's.

   Until now both were the page's. casualty-fx.js laid a wounded man's blood where he bled and blast-fx.js the scorch of a
   burst, each from its own wraps of the battle's methods, so a battle fought headless left nothing on its ground while the
   same battle watched did; and blast-fx.js's list of scorches, there only when the page was, is what had tempted a
   mine's crater into the battle's dice (Engine 6.0). What lies on the ground is the ground's (one world): laid here, in
   every battle, headless or watched, from the battle's own streams (the blood's, bodies.js; a scorch's own place), and
   drawn by the page from sim.decals and sim.scorch as before. Nothing in the battle reads them yet; a man who follows a
   blood trail, or takes cover in a crater, would read them here.

   Blood (casualty-fx.js's rules, unchanged): a wound that bleeds outward leaves a share of its blood on the ground
   (groundFraction: none for three wounds in ten, which bleed into the clothes or inward; 8 % to 30 % for a chest or belly
   wound, 18 % to 40 % for any other), and a spatter where he was hit for 45 % of those. What he loses after that lands
   where he is: drops every 0.4 m as he walks, a pool under him as he lies, r = 0.015 + 0.65 sqrt(V) m for V litres, up to
   0.32 m, a streak behind him as he is dragged (medical.js), nothing while he is carried (it goes into the man carrying
   him), and a little seepage after death (3 % of what is left in him, at most 25 ml, over ten seconds). A battle keeps 700
   marks, the oldest drip going first.

   Scorch (blast-fx.js's rule, unchanged): a burst of blast scale k (about 0.35 a grenade, 1 a light mortar bomb, 2.5 a
   120 mm) leaves one 1.0 k^0.6 + 0.35 m across, merged into one already within half its size; a mine's crater is laid by
   mines.js from its own stream. A battle keeps 140. */
(function (root     ) {
  'use strict';
  const S = root.CinderSim && root.CinderSim.Simulation;
  if (!S) return;
  const P = S.prototype;
  /* a soldier's fields from this file, made with him (soldier-shape.ts): what he has bled on the ground, when he died */
  if (S.soldierShape && S.soldierShape.fields) S.soldierShape.fields.push('groundBlood', 'bloodDeathAt');
  const clamp = (v        , a        , b        )         => v < a ? a : v > b ? b : v;
  const GM      = S.groundMarksModel = {
    decals: 700, scorch: 140,
    stats: { decals: 0, scorch: 0, deposited: 0 },
  };
  const NONE        = [];
  /* The blood's own stream is bodies.js's (Engine 6.0: apart from the battle's dice and from the stream that decides how a
     man lands). A test that loads this file without bodies.js gets the same stream from here, number for number
     (test-oneway-7247.cjs holds the two to each other); in a battle bodies.js has set it and this does nothing. */
  const bloodStream = function (         )         {
    if (this._bloodSeed == null) this._bloodSeed = (this.operationSeed || this.seed || 1) ^ 0x5bd1e995;
    this._bloodSeed = (Math.imul(this._bloodSeed, 1664525) + 1013904223) >>> 0;
    return this._bloodSeed / 4294967296;
  };
  GM.bloodStream = bloodStream;
  if (typeof P.bloodRandom !== 'function') P.bloodRandom = bloodStream;

  /* ---- blood ------------------------------------------------------------------------------------------------------- */
  P.addDecal = function (           x        , y        , radius        , kind         )      {
    const decals = this.decals || (this.decals = []);
    if (decals.length >= GM.decals) {
      /* where a man was hit or fell is worth keeping, the trail between is not: the oldest drip goes first, and only
         when every mark is a mark does the oldest of them go */
      const victim = decals.findIndex((d     ) => d.kind === 'drip');
      decals.splice(victim < 0 ? 0 : victim, 1);
    }
    decals.push({ x, y, r: radius, kind: kind || 'spatter', born: this.time,
      seed: Math.floor(this.bloodRandom() * 65536), blobs: 2 + Math.floor(this.bloodRandom() * 3), angle: this.bloodRandom() * Math.PI * 2 });
    GM.stats.decals++;
    return decals[decals.length - 1];
  };
  /* A wound's share of the ground, drawn when it is made: clothing and bleeding inward leave none for some wounds,
     however serious (a third of them); a spatter where he was hit, for 45 % of those that leave any. */
  const baseWound = P.addWound;
  P.addWound = function (           u     , region     , severity     , cause     , energy     , owner     )      {
    const count = u && u.wounds ? u.wounds.length : 0;
    const r0 = baseWound.apply(this, arguments);
    if (!u || u.zombie || (u.wounds ? u.wounds.length : 0) === count) return r0;
    const wound = u.wounds[u.wounds.length - 1], r = this.bloodRandom();
    wound.groundFraction = r < .3 ? 0 : (region === 'chest' || region === 'abdomen' ? .08 : .18) + this.bloodRandom() * .22;
    if (wound.groundFraction > 0 && this.bloodRandom() < .45) {
      const radius = clamp(.015 + Math.sqrt(Math.max(0, severity)) * .035, .015, .075);
      this.addDecal(u.x + (this.bloodRandom() - .5) * .18, u.y + (this.bloodRandom() - .5) * .18, radius, 'spatter');
    }
    return r0;
  };
  /* the moment of death, from which the seepage after it is timed */
  const baseIncap = P.incapacitate;
  P.incapacitate = function (           u     , dead     , reason     )      {
    const wasDead = !!(u && u.dead);
    const r0 = baseIncap.apply(this, arguments);
    if (u && !u.zombie && dead && !wasDead) u.bloodDeathAt = this.time;
    return r0;
  };
  /* What he lost in a step, where he is: drops as he walks, a pool as he lies; nothing on the ground while he is carried. */
  P.depositBlood = function (           u     , amount        )       {
    if (!(amount > 0)) return;
    GM.stats.deposited += amount;
    const state = u.groundBlood || (u.groundBlood = { pending: 0, total: 0, lastX: u.x, lastY: u.y });
    state.total += amount; state.pending += amount;
    /* A man in somebody's hands is not lying in anything. Carried, he is off the ground and what he loses goes into the
       man carrying him; dragged, he leaves the smear medical.js lays. */
    if (u.carried || u.draggedBy != null) { state.pending = 0; state.pool = null; state.lastX = u.x; state.lastY = u.y; return; }
    const moved = Math.hypot(u.x - state.lastX, u.y - state.lastY);
    if (u.alive && u.path && u.path.length) {
      if (moved <= .4 || state.pending < .00015) return;
      this.addDecal(u.x + (this.bloodRandom() - .5) * .12, u.y + (this.bloodRandom() - .5) * .12, clamp(Math.sqrt(state.pending) * .55, .008, .045), 'drip');
      state.pending = 0; state.pool = null; state.lastX = u.x; state.lastY = u.y; return;
    }
    if (state.pending < .0002 && !state.pool) return;
    if (!state.pool || !this.decals || !this.decals.includes(state.pool) || Math.hypot(state.pool.x - u.x, state.pool.y - u.y) > .35) {
      state.pool = this.addDecal(u.x + (this.bloodRandom() - .5) * .16, u.y + (this.bloodRandom() - .5) * .16, .015, 'pool');
      state.pool.amount = 0; state.pool.shape = .8 + this.bloodRandom() * .5;
    }
    state.pool.amount += state.pending; state.pending = 0;
    state.pool.r = clamp(.015 + Math.sqrt(state.pool.amount) * .65 * state.pool.shape, .015, .32);
    state.lastX = u.x; state.lastY = u.y;
  };
  /* A man being dragged does not drip: he is on the ground the whole way, so what he leaves is a streak along it. */
  P.smearBlood = function (           u     , dt        )       {
    const state = u.smearState || (u.smearState = { x: u.x, y: u.y });
    if (Math.hypot(u.x - state.x, u.y - state.y) < .55) return;
    const angle = Math.atan2(u.y - state.y, u.x - state.x);
    const mark = this.addDecal(u.x, u.y, clamp(.05 + u.vitals.bleed * 14, .05, .16), 'smear');
    mark.angle = angle; mark.blobs = 1;
    state.x = u.x; state.y = u.y;
    void dt;
  };
  /* Each step: the blood each man lost in it, his wounds' outward share of it, onto the ground (two systems of the engine,
     one at the step's start to note what each man had, one at its end to lay what he lost). */
  const BEFORE = new WeakMap                                         ();
  if (root.CinderEngine) {
    root.CinderEngine.system({
      name: 'marks.bloodBefore', reads: ['units.vitals'], writes: [], phase: 'start',
      run(sim     ) {
        let b = BEFORE.get(sim);
        const n = sim.units.length;
        if (!b || b.blood.length < n) { b = { t: 0, blood: new Float64Array(Math.max(16, n * 2)) }; BEFORE.set(sim, b); }
        b.t = sim.time;
        for (let i = 0; i < n; i++) { const v = sim.units[i].vitals; b.blood[i] = v ? v.blood || 0 : 0; }
        b.blood.fill(NaN, n);
      },
    });
    root.CinderEngine.system({
      name: 'marks.blood', reads: ['units.vitals', 'units.wounds'], writes: ['decals', 'units.groundBlood'], phase: 'end',
      run(sim     ) {
        const b = BEFORE.get(sim);
        if (!b) return;
        const elapsed = sim.time - b.t;
        if (!(elapsed > 0)) return;
        const U = sim.units;
        for (let i = 0; i < U.length; i++) {
          const u = U[i];
          if (u.zombie || !u.vitals) continue;
          let sum = 0, ext = 0;
          for (const w of u.wounds || NONE) if (w.bleed > 0) { sum += w.bleed; ext += w.bleed * (w.groundFraction || 0); }
          const external = sum ? ext / sum : 0;
          const was = b.blood[i];
          let lost = Math.max(0, (was === was ? was : u.vitals.blood) - u.vitals.blood);
          /* a little seepage after death, falling away over ten seconds, not a pool the size of a death at once */
          if (u.dead && external > 0 && u.bloodDeathAt !== undefined) {
            if (u.postmortemSeep == null) u.postmortemSeep = Math.min(.025, u.vitals.blood * .03);
            const seep = Math.min(u.postmortemSeep, u.postmortemSeep * (1 - Math.exp(-elapsed / 10)));
            u.postmortemSeep -= seep; lost += seep;
          }
          if (lost > 0 && external > 0) sim.depositBlood(u, lost * external);
        }
      },
    });
  }

  /* ---- scorch -------------------------------------------------------------------------------------------------------- */
  function addScorch(sim     , x        , y        , r        )      {
    const list = sim.scorch || (sim.scorch = []);
    /* bursts land on each other: merging keeps a mortar stonk from becoming sixty marks */
    for (const s of list) if (Math.hypot(s.x - x, s.y - y) < r * .55) { s.r = Math.max(s.r, r) * 1.04; s.born = sim.time; return s; }
    if (list.length >= GM.scorch) list.shift();
    const s = { x, y, r, born: sim.time, seed: Math.floor(Math.abs(Math.sin(x * 12.9898 + y * 78.233)) * 65536) };
    list.push(s);
    GM.stats.scorch++;
    return s;
  }
  S.addScorch = addScorch;
  const baseSetup = P.setup;
  P.setup = function (         )      {
    const r = baseSetup.apply(this, arguments);
    this.scorch = [];
    return r;
  };
  const baseBlast = P.blast;
  P.blast = function (           p     )      {
    const r = baseBlast.apply(this, arguments);
    /* a burst with no place is a caller's mistake: no mark for it */
    if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) addScorch(this, p.x, p.y, 1.0 * Math.pow(clamp(p.blastScale || 1, .2, 5), .6) + .35);
    return r;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* GENERATED from src/fire-pace.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The quick plan (S.firePaceModel): how long a man takes to put a round on what he means to hit, from how big it is to
   him and how far his muzzle has to go to it. The battle's fire plan since 7.310 (the setup's FIRE PLAN, Quick); the
   classic plan is kept beside it to compare (settings.firePlan 'classic'), and on it nothing here changes anything.

   Measured on 7.45 (The Stronghold, 24 seeds of each match): from the first sight of an enemy within 10 m indoors to a
   man's first act, a median of 1.83 s for infantry against soldiers, 1.08 s for special forces against a cell and 0.95 s
   for SWAT against a gang, a tenth of them past 3.5 to 4.9 s, the most of it under "Acquiring sight picture". The aim clock
   (weapons.js) ran the weapon's own time, 0.65 s for a carbine, at any distance, and only once his trunk had come round
   onto the mark (senses.js shotGate): at four metres a man turned, and then aimed as long as at four hundred.

   THE FIRST ROUND. Fitts' law: the time to bring a point onto a mark grows with the bits of precision it asks,

       T = a + b log2(1 + A / W)

   A the angle the muzzle has to travel (from where his trunk points to the mark, and EYE more to bring the rifle to the
   eye), W the mark's angular width (its smaller side over its distance: a man's chest, 0.36 m; a head, 0.23 m, for a
   head shot at one of the infected; a man lying is 0.3 m high to one facing him), a the floor (the press itself). b is
   each weapon's own, set so that at 30% of its range and 0.1 rad off his trunk (the middle of the arc he lays without
   turning) the time is the weapon's aim time as it was: the carbine's 0.65 s at 150 m. Nearer it is quicker (0.19 s at
   4 m dead ahead), further slower (0.77 s at 400 m). His skill, fear and hands scale it as they scaled the old time
   (weapons.js, experience.js, kit.js, cqc.js), and a man coming up from the low ready still pays his mount.

   THE TURN. The swing is part of the aim. When the shot gate turns him onto a mark, the movement has begun: A is the
   whole angle, and what the turn took is taken off the aim (never below a). Turned and then aimed, a gunman at 4 m and
   90 degrees took a carbine 0.91 s before skill and fear; swung onto, 0.47.

   THE ROUNDS AFTER. A pull of the trigger fires as fire-modes.js chose it: a rifleman's quick pair two rounds 0.13 s
   apart, a burst at the gun's cyclic rate. (The classic plan laid every rifle round on the gun's full pause, so its
   "quick pairs" came a median 0.72 s apart in the Stronghold.) After the pull his sights come back onto the mark by the
   same law, A the throw of the pull's recoil (0.05 rad for a 5.56 mm round, by each round's momentum, and the square root
   of the rounds in it), b set so that at the weapon's reference distance the pause is its pause as it was; a bolt or a
   pump has its action's time as the least. A pistol's cadence stays pistols.js's own (its split and its look are a model
   of the gun already); a gun on a mount or a vehicle, a launcher, a grenade round and the player's own hands stay the
   classic plan's. So does fire at a place (a window, a door, where a man went down): that is laid fire, paced by the
   fire discipline of suppression, not an aim at a mark. Timed by Fitts it was so quick that a SWAT team with two
   hostages inside laid 576 rounds on places in six matches against the classic plan's 119, and a hostage died.

   THE OPENING. Every man was made with his trigger held for 2 s and 0.17 s more for each man made before him ("the
   first shots of a battle come in a ripple"), and his first thought put off by 0.035 s a man: a defender of the
   Stronghold with an assaulter 5 m off in plain sight could not fire for his first 3 s, and in a 360 m skirmish 4% of
   the men who met the enemy still had more than 5 s of it to wait (the longest 22.7 s; the 300th man made would wait
   53 s and think first after 10). On the quick plan a man fires once he has seen and aimed, which spreads the first
   shots by what each man sees and how fast he aims, and his first thought comes within half a second.

   THE GRENADE. A grenade was a choice against any man in a building, seen or not, so a defender with a machine gun and
   an assaulter 4.6 m off in his sight took 1.7 s to get one out. On the quick plan a man he can see, not covered from
   him, alone or with one other, is shot while his own weapon is ready; three or more together, and any he cannot see
   or reach, are still the grenade's.

   THE HANDSET. A man on the radio held his gun until the call was done (hands.js), and the calls of a skirmish ran to
   ten and fourteen seconds with the enemy in his sight. On the quick plan he puts it down at his next thought for an
   enemy he sees within 30 m (60 m with rounds coming at him), as he already did for a casualty, a magazine or his other
   gun: what he had not said is said again when his hands are free.

   THE NEAREST. His target is marksmanship.js's choice, which weighs range along the gun's whole reach: a man 4 m off
   scored 3 points over one at 40 m, and staying on the one he had was worth 16, so a man laying bursts on a window
   across the yard kept on it with an enemy in his room. On the quick plan an armed man inside 10 m is answered first,
   the nearest (and one with his weapon laid on him before any), unless the man he is on is that close too. Against the
   infected the plan's own order stands (fire-modes.js: the first that would reach him).

   THE PLAN AT HIS PACE. fire-modes.js made a man's plan against the infected (hold for the head shot, pairs, bursts, the
   magazine) every step he was ready to fire: about 21 plans a step, 5.8% of the step late in a 120-man evacuation. On
   the quick plan it is made at his think and held to the next, unless what it rests on moves first: another target,
   this one a metre closer or further, one more of them within his reach, or a wound.

   THE BATTLE'S OWN (7.310, decided 2026-12-06). Built in 7.47 as a choice, the quick plan was what a battle was
   fought on only when someone chose it, and the classic plan's flat aim and opening ripple are most of why men at close
   quarters seemed slow. In the arena (rifles, regulars, four seeds a problem), from a man making out an enemy to his
   first round, the median on the classic plan and on this: in a house (9 m) 1.50 s and 0.63 s, in the maze (9 m)
   1.96 s and 0.80 s, in the open (44 m) 4.73 s and 2.17 s. The classic plan stays, to compare; the choice is no longer
   kept from one visit to the next, so a page left on it does not stay on it unseen. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath;
  const FP      = S.firePaceModel = S.firePaceModel || {};
  if (FP.on === undefined) FP.on = true;
  Object.assign(FP, {
    a: 0.1,            // s: the least an aim takes, the press itself (EST)
    eye: 0.1,          // rad: bringing the rifle to the eye, on every swing (EST)
    share: 0.3,        // the reference distance, as a share of the weapon's range
    off: 0.1,          // rad: the reference swing, the middle of the arc he lays without turning (senses.js arc 0.2)
    recoil: 0.05,      // rad: how far a 5.56 mm round throws a carbine's muzzle (EST); others by their round's momentum
    p0: 0.004 * 880,   // N s: that round's momentum, mass times muzzle velocity
    chest: 0.36,       // m: a man's chest across (S.headModel bodyW)
    height: 0.87,      // m: his trunk, stood (S.headModel bodyH)
    lying: 0.35,       // of that, a man lying shows one facing him
    head: 0.23,        // m: a head across (S.headModel w)
    hull: 2,           // m: a vehicle's side, at the least
    area: 1,           // m: a place he fires on
    turnFor: 1.5,      // s: a turn this recent is the start of the aim that follows it
    talk: 0.25,        // s: (Press to talk 7.415) how much later he is onto a fresh mark while his own words are going out. (Drivers
                       // on a telephone answer what they see 0.25 s later on average, with the telephone in the hand or
                       // hands-free alike: Caird, Willness, Steel & Scialfa 2008. That it is the same for an aim is EST.)
    action: { kar98: 0.9, hunting308: 0.9, sniper338: 1.1, r870: 0.4, shotgun: 0.4 }       , // s: a bolt, a pump (EST)
    radio: { near: 30, fire: 60, under: 0.25 },  // m: an enemy seen this close puts the handset down; under fire, this far (EST)
    near: 10,          // m: inside this an armed man is the threat to answer first (EST)
    plan: { closer: 1 },   // m: the target this much closer or further and the plan against the infected is made again
    stats: { aims: 0, turns: 0, pulls: 0, pauses: 0, grenadesShot: 0, handsets: 0, nearest: 0, plansMade: 0, plansHeld: 0 }
  });
  const log2 = (x        ) => DM.log10(x) * 3.321928094887362;
  const wrap = (a        ) => DM.atan2(DM.sin(a), DM.cos(a));
  if (S.soldierShape) S.soldierShape.fields.push('_paceTurn');

  /* Whether this battle is fought on the quick plan: as its settings say (settings.firePlan, the setup's FIRE PLAN), or
     as the page chose (S.firePlanDefault), or, with neither, the switch (on); settled the first time it is asked (the
     battle's setup, as its first men are made), and after that changed only by the officer's panel. */
  P.firePaceOn = function (         )          {
    let f = this._firePace;
    if (f === undefined) {
      const st = S.settings || {}, pick = st.firePlan != null ? st.firePlan : S.firePlanDefault;
      f = this._firePace = pick == null ? FP.on === true : pick === 'quick';
    }
    return f === true;
  };
  /* A man's own small arm, fired by his own hands: what the quick plan times (the men the player orders too; not the one
     he plays himself, whose hands are his). */
  const own = (sim     , u     , w     ) => !!(u && w && !u.vehicle && !u.mountShooter && !u.possessed && !u.zombie &&
    (w.mass || 0) < 0.1 && sim.firePaceOn());
  /* Fire at a place (a window, a door, where a man went down) is laid fire: its pace is the fire discipline of
     suppression, the classic cadence, not an aim at a mark. Timed by Fitts, a window 8 m off was so quick a mark that a
     SWAT team with two hostages inside laid 576 rounds on places in six matches against 119, and a hostage died. */
  const place = (t     ) => !t || t.id == null || typeof t.id === 'string';

  /* Each weapon's two constants, from its own aim time and pause at its reference distance. */
  const cal = new Map          ();
  function calOf(w     , id        ) {
    let c = cal.get(w);
    if (c) return c;
    const Wref = FP.chest / Math.max(5, FP.share * (w.range || 300));
    const cyc = w.cyclic ? 60 / w.cyclic : 0.1, act = FP.action[id] || 0;
    const thr = FP.recoil * (w.mass || 0.004) * (w.speed || 880) / FP.p0;
    const n0 = Math.max(1, w.burst || 1);
    c = {
      bAim: Math.max(0, (w.aim || 0.6) - FP.a) / log2(1 + (FP.off + FP.eye) / Wref),
      bPause: Math.max(0, (w.pause || 0.65) - cyc - FP.a) / log2(1 + thr * Math.sqrt(n0) / Wref),
      cyc, act, thr
    };
    cal.set(w, c);
    return c;
  }
  /* The mark's angular width to him: the smaller side of what he means to hit, over its distance. */
  P.paceMark = function (           u     , target     , d        )         {
    let m        ;
    if (place(target)) m = FP.area;
    else if (target.vehicle) m = FP.hull;
    else if (target.zombie && u._zfp && u._zfp.id === target.id && u._zfp.plan && u._zfp.plan.aim === 'head') m = FP.head;
    else m = Math.min(FP.chest, FP.height * (target.posture === 'prone' ? FP.lying : 1));
    return m / Math.max(1, d);
  };
  /* The aim's time: Fitts' time from the swing he began (or the angle off his trunk now) and the mark. Asks nothing of the
     battle and changes nothing (cqb-door.js weighs a fresh aim with it). */
  P.aimTime = function (           u     , target     , w     , d        )         {
    if (place(target) || !own(this, u, w)) return w.aim;
    const C = calOf(w, u.weaponId), W = this.paceMark(u, target, d), key = target.id ?? 'area', T = u._paceTurn, now = this.time;
    let A        , spent = 0;
    if (T && T.id === key && now - T.t0 < FP.turnFor) { A = T.A; spent = now - T.t0; }
    else A = Math.abs(wrap(DM.atan2(target.y - u.y, target.x - u.x) - (u.facing ?? u.angle ?? 0)));
    return Math.max(FP.a, FP.a + C.bAim * log2(1 + (A + FP.eye) / W) - spent) + (u._talk && this.wordsOut && this.wordsOut(u) ? FP.talk : 0);
  };
  /* The aim, as weapons.js starts it: its time, and the turn that began it is spent. */
  P.aimSpan = function (           u     , target     , w     , d        )         {
    const T = this.aimTime(u, target, w, d);
    if (u && u._paceTurn != null) u._paceTurn = null;
    if (T !== w.aim) FP.stats.aims++;
    return T;
  };
  /* Rounds to this pull of the trigger: what fire-modes.js chose for it (a pistol's pair is pistols.js's to count). */
  P.pacePull = function (           u     , w     )         {
    const k = u && u.aimPoint ? u.aimPoint.id : null;    // what weapons.js laid this round on (a place's key is a string)
    if ((w.burst || 1) > 1 || w.pistol || k == null || typeof k === 'string' || !own(this, u, w)) return 1;
    const n = Math.max(1, u.fireBurst || 1);
    if (n > 1 && !(u.burstRemaining > 0)) FP.stats.pulls++;
    return n;
  };
  /* The look before the next pull: his sights back onto the mark after the pull's recoil, by the same law. */
  P.pacePause = function (           u     , target     , w     , d        , n        )         {
    if (place(target) || w.pistol || !own(this, u, w)) return w.pause;
    const C = calOf(w, u.weaponId), W = this.paceMark(u, target, d);
    FP.stats.pauses++;
    return Math.max(C.act, C.cyc + FP.a + C.bPause * log2(1 + C.thr * Math.sqrt(Math.max(1, n)) / W));
  };
  /* The opening: no held trigger for a man as he is made, and his first thought within half a second. */
  const baseSoldier = P.soldier;
  if (baseSoldier) P.soldier = function (         ) {
    const u = baseSoldier.apply(this, arguments);
    if (u && this.firePaceOn()) { u.cooldown = 0; u.think = u.think % 0.5; }
    return u;
  };
  /* Ready to fire now: rounds in the weapon in his hands, not reloading, nothing else in his hands. */
  const ready = (sim     , u     ) => u.rounds > 0 && sim.time >= (u.reloadUntil || 0) && !u.hands && u.weapon !== 'AT';
  /* The grenade: not for one or two men he can see and shoot from where he is. */
  const basePlanGrenade = P.planGrenade;
  if (basePlanGrenade) P.planGrenade = function (           u     ) {
    const plan = basePlanGrenade.call(this, u);
    if (!plan || !plan.at || !this.firePaceOn() || !ready(this, u)) return plan;
    let shootable = 0;
    for (const id of u.seen || []) {
      const e = this.entity ? this.entity(id) : null;
      if (!e || !e.alive || e.dead || e.zombie || e.vehicle || e.team === u.team || e.civilian || e.pw || e.incapacitated) continue;
      if (Math.abs(e.x - plan.at.x) > 3.5 || Math.abs(e.y - plan.at.y) > 3.5) continue;
      if (this.protectedAt && this.protectedAt(e, u)) continue;
      shootable++;
    }
    if (shootable < 1 || shootable >= 3) return plan;
    FP.stats.grenadesShot++;
    return null;
  };
  /* The handset: put down for an enemy close by, at his next thought (hands.js radioDown: what he had not said is said
     again when his hands are free). (Handset down 7.408) Only for a side without the mark 'handset': a man who has it
     weighs the danger himself, by more than its distance (hands.ts onHandset). */
  const closeEnemy = (sim     , u     , r        ) => {
    for (const id of u.seen || []) {
      const e = sim.entity ? sim.entity(id) : null;
      if (!e || !e.alive || e.dead || !(e.zombie || (e.team !== u.team && !e.civilian && !e.pw))) continue;
      if (Math.abs(e.x - u.x) < r && Math.abs(e.y - u.y) < r && Math.hypot(e.x - u.x, e.y - u.y) < r) return true;
    }
    return false;
  };
  const baseThink = P.thinkUnit;
  if (baseThink) P.thinkUnit = function (           u     ) {
    if (u && u.hands && u.hands.act === 'radio' && this.radioDown && this.firePaceOn() && !(this.handsetHas && this.handsetHas(u)) &&
      closeEnemy(this, u, (u.suppression || 0) > FP.radio.under ? FP.radio.fire : FP.radio.near) && this.radioDown(u)) FP.stats.handsets++;
    return baseThink.apply(this, arguments);
  };
  /* The nearest threat first: an armed man of theirs inside NEAR metres comes before any further one (one already laid
     on him before the rest), unless the man he is on is inside it too. marksmanship.js scores range along the gun's
     whole reach, so a man at 4 m stood 3 points over one at 40 m, and staying on the one he had was worth 16. */
  const armedMan = (v     , u     ) => v && v.alive && !v.dead && !v.zombie && !v.vehicle && !v.civilian && !v.pw &&
    !v.incapacitated && !v.surrendered && v.team !== u.team && !v.noFirearm;
  const baseSelect = P.selectTarget;
  if (baseSelect) P.selectTarget = function (           u     , visible       ) {
    const pick = baseSelect.call(this, u, visible);
    if (!pick || !u || u.vehicle || !visible || visible.length < 2 || !this.firePaceOn()) return pick;
    const near = FP.near, dp = Math.hypot(pick.x - u.x, pick.y - u.y);
    if (dp <= near) return pick;
    let best      = null, bd = Infinity;
    for (const v of visible) {
      if (!armedMan(v, u)) continue;
      const d = Math.hypot(v.x - u.x, v.y - u.y);
      if (d > near) continue;
      const k = d - (v.aimTarget === u.id ? near : 0);
      if (k < bd) { bd = k; best = v; }
    }
    if (!best) return pick;
    /* still one the rules let him shoot (a no-shoot figure, a man in the line of a hostage: the layers below say) */
    if (baseSelect.call(this, u, [best]) !== best) return pick;
    FP.stats.nearest++;
    return best;
  };
  /* The plan against the infected at the pace of his thought: made, it holds until his next think (sim.js: a third to a
     half of a second), and is made again at once when what it rests on moves: another target, this one closer or
     further by PLAN.closer, one more of them within his reach (ZF.onHim), or a wound (his hp). fire-modes.js made it every
     step for every man ready to fire, about 21 plans a step and 5.8% of the step late in a 120-man evacuation. */
  const ZF = S.zFireModel;
  const onHimNow = (sim     , u     ) => {
    if (!sim.forInfectedNear || !ZF) return 0;
    let n = 0;const R = ZF.onHim;
    sim.forInfectedNear(u.x, u.y, R, (v     ) => { if (v && v.alive && v.zombie && !v.dead && Math.hypot(v.x - u.x, v.y - u.y) < R) n++; });
    return n;
  };
  const baseZPlan = P.zFirePlan;
  if (baseZPlan) P.zFirePlan = function (           u     , target     ) {
    if (!u || !target || !this.firePaceOn()) return baseZPlan.call(this, u, target);
    const c = u._zfp, now = this.time;
    if (c && c.id === target.id) {
      if (c.t === now) return c.plan;
      if (c.until !== undefined && now < c.until && u.hp === c.hp &&
        Math.abs(Math.hypot(target.x - u.x, target.y - u.y) - c.d) < FP.plan.closer && onHimNow(this, u) <= c.on) { FP.stats.plansHeld++; return c.plan; }
    }
    const plan = baseZPlan.call(this, u, target);
    u._zfp = { t: now, id: target.id, plan, until: now + Math.max(0, u.think || 0), d: Math.hypot(target.x - u.x, target.y - u.y), hp: u.hp, on: onHimNow(this, u) };
    FP.stats.plansMade++;
    return plan;
  };
  /* The turn onto a mark begins the aim at it: noted when the shot gate turns him (a man on his feet, standing). */
  const baseGate = P.shotGate;
  if (baseGate) P.shotGate = function (           u     , target     ) {
    const ok = baseGate.call(this, u, target);
    if (!ok && u && target && !u.zombie && u._turnUntil > this.time && (!(u.path && u.path.length) || u.rakeFiring) && this.firePaceOn()) {
      const key = target.id ?? 'area', T = u._paceTurn;
      if (!T || T.id !== key || this.time - T.t0 >= FP.turnFor) {
        u._paceTurn = { id: key, t0: this.time, A: Math.abs(wrap(DM.atan2(target.y - u.y, target.x - u.x) - (u.facing ?? u.angle ?? 0))) };
        FP.stats.turns++;
      }
    }
    return ok;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* GENERATED from src/fuzes.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* fuzes.ts (Bursts): what sets a round off, and where it bursts.

   Until now every shell, mortar bomb and bomb burst 0.4 m over the ground where it fell: one fuze for everything, and
   that one a contact fuze bursting on the instant. A fire direction centre picks the fuze for the target (FM 6-40 and
   FM 6-30): the ranging rounds burst on the ground so the observer sees where they fell, and the fire for effect is set
   off where it does most to what is there:

     QUICK   point detonating, superquick: bursts as its nose touches. What every round did until now.
     DELAY   bursts 0.05 s after it strikes (a bomb's tail fuze 0.025 s): by then it is as deep in the ground as it got,
             and the ground holds most of its fragments and blast and throws up much more earth (craters.js digs by the
             depth). How deep: Young's penetration equation (Sandia, 1997), the depth a round of m kg over A m^2 striking
             at V m/s goes into earth before it stops,
                 D = 1.8e-5 S N (m/A)^0.7 (V - 30.5) m       (V over 61 m/s)
             S the earth's penetrability (some 5 to 10 for loam and clay, 2 to 4 dense, 1 to 2 frozen ground or rubble),
             N its nose's (0.9 an ogive). Slowing evenly over D, the delay's run is V t - a t^2 / 2, a = V^2 / 2D, and its
             depth that run times the sine of its fall. A round coming in flat (under 18 degrees) on firm ground skips
             off it and bursts in the air a few metres on and up: ricochet fire.
     VT      a proximity fuze (variable time): its radio's echo off the ground sets it off at some 7 m (M732: 7 m over
             average ground), higher over wet ground and water (they echo more), lower over dry sand and snow. Its
             fragments come down on men lying in the open and men in holes alike (burst.js draws its burst in the air).

   The FDC's choice, by what the observer sees round the target when the mission goes to effect (FM 6-40 2-10): men in
   a building DELAY (into the building before it bursts), men in the open or down in holes VT where the battery has it,
   nobody seen QUICK. A bomb's by the same look from the mission it was dropped on: men under cover DELAY, else QUICK.
   A round's mass and calibre are not the battle's yet, only its charge: its mass is the charge over its fill (a fifth
   of a shell, 0.43 of a general-purpose bomb, EST), its calibre from its mass at the 12 t/m^3 that shells and bombs from
   82 mm to 500 lb all come to (m / d^3). Every figure EST unless named. Switched off (S.fuzeModel.on false), every round
   bursts quick, as before. */
(function (root     ) {
  'use strict';
  const S = root.CinderSim && root.CinderSim.Simulation;
  if (!S) return;
  const P = S.prototype;
  const clamp = (v        , a        , b        )         => v < a ? a : v > b ? b : v;
  const FZ      = S.fuzeModel || (S.fuzeModel = {});
  Object.assign(FZ, {
    on: FZ.on === undefined ? true : FZ.on,
    vt: { on: true, hob: 7, kinds: ['gun', 'artillery', 'mortar', 'heavyMortar']            ,
      echo: { water: 1.35, marsh: 1.2, mud: 1.15, reeds: 1.1, sand: .85, gravel: .9, ballast: .9, pebbles: .9, ice: .9, hard: 1, setts: 1 }                          ,
      snow: .85, wet: .12 },
    delay: { shell: .05, bomb: .025 },
    young: { N: .9, S: { soil: 6, grass: 6, meadow: 6, forest: 5, plough: 8, reeds: 8, mud: 10, marsh: 12, sand: 5, gravel: 3, ballast: 3,
      pebbles: 3, rubble: 2.5, hard: 1.5, setts: 1.5, ice: 1.5 }                          , frozen: .4 },
    fill: { shell: .2, mortar: .15, bomb: .43 },
    density: 12000,               // kg/m^3: a round's m / d^3
    ricochet: { below: 18, firm: 4.5, on: 12, up: 3 },   // degrees; S at or under; m on; m up
    near: 35,                     // m round the target the observer looks for men
    stats: { quick: 0, delay: 0, vt: 0, ricochet: 0, buried: 0, chosen: { quick: 0, delay: 0, vt: 0 }                           },
  });
  const chargeOf = (k        ) => { const BT = S.blastThrowModel, C = BT && BT.charge ? BT.charge : { coefficient: .8, exponent: 2.2 }; return C.coefficient * Math.pow(Math.max(.1, k), C.exponent); };
  const scaleOf = (W        ) => { const BT = S.blastThrowModel, C = BT && BT.charge ? BT.charge : { coefficient: .8, exponent: 2.2 }; return Math.pow(Math.max(1e-6, W / C.coefficient), 1 / C.exponent); };

  /* in a building: inside one's walls */
  function indoors(sim     , u     )          {
    for (const b of sim.buildings || []) if (Math.abs(u.x - b.x) < b.w / 2 && Math.abs(u.y - b.y) < b.d / 2) return true;
    return false;
  }
  /* The FDC's fuze for a mission's fire for effect: what its observer sees within FZ.near of the target. */
  function choose(sim     , mission     )         {
    if (!mission) return 'quick';
    if (mission.fuze) return mission.fuze;
    const ob = sim.unitById ? sim.unitById(mission.observer) : null, t = mission.target || mission.aim;
    let open = 0, cover = 0;
    if (t) for (const u of sim.units || []) {
      if (!u.alive || u.team === mission.team || Math.hypot(u.x - t.x, u.y - t.y) > FZ.near) continue;
      if (ob && ob.alive && sim.sight && !sim.sight(ob, u)) continue;
      if (indoors(sim, u)) cover++; else open++;
    }
    const kind = mission.kind, vt = FZ.vt.on && FZ.vt.kinds.includes(kind);
    const f = cover > open ? 'delay' : open > 0 ? (vt ? 'vt' : 'quick') : 'quick';
    mission.fuze = f; FZ.stats.chosen[f]++;
    return f;
  }

  /* how far a round goes into the ground before its delay sets it off, and how deep that is (m) */
  function penetration(cls        , W        , V        , angle        , ground        , frozen         , delay        )      {
    const fill = FZ.fill[cls] || FZ.fill.shell, m = W / fill, d = Math.cbrt(m / FZ.density), A = Math.PI * d * d / 4;
    let s = FZ.young.S[ground] != null ? FZ.young.S[ground] : 5;
    if (frozen && ground !== 'hard' && ground !== 'setts' && ground !== 'ice') s *= FZ.young.frozen;
    const ma = Math.pow(m / A, .7);
    const D = V > 61 ? 1.8e-5 * s * FZ.young.N * ma * (V - 30.5) : 4.6e-6 * s * FZ.young.N * ma * Math.log(1 + 2.15e-4 * V * V);
    const a = V * V / (2 * Math.max(1e-3, D)), stop = V / a;
    const run = delay >= stop ? D : V * delay - a * delay * delay / 2;
    return { m, d, S: s, D, run, depth: run * Math.sin(angle) };
  }

  /* Where a round with this fuze bursts, from the burst a quick fuze would give (p: on the ground, 0.4 m up, its fall).
     cls: 'shell', 'mortar' or 'bomb'. A delayed round in the ground keeps exp(-depth / 0.25 m) of its fragments and of
     its charge's blast the share a charge that deep in earth sends into the air (EST: exp(-lambda / 0.25), lambda its
     depth over W^(1/3)); the crater and the earth thrown go by its whole charge and its depth (p.charge, p.dob). */
  function burstFor(sim     , fuze        , cls        , p     )      {
    if (FZ.on !== true || !fuze || fuze === 'quick') { FZ.stats.quick++; return p; }
    const g = sim.heightAt ? sim.heightAt(p.x, p.y) || 0 : 0, k = clamp(p.blastScale || 1, .1, 20), W = chargeOf(k), w3 = Math.cbrt(W);
    const f = sim.footingAt ? sim.footingAt(p.x, p.y) : { ground: 'soil', wet: .3, frozen: false, water: 0, indoor: false, snow: 0 };
    const fall = S.burstFall ? S.burstFall(p) : null, V = speedOf(p), angle = fall ? Math.asin(clamp(-fall.z, 0, 1)) : Math.PI / 3;
    if (fuze === 'vt') {
      /* its echo: the ground's (water and wet ground more, sand and snow less) */
      let e = f.water > .3 ? FZ.vt.echo.water : FZ.vt.echo[f.ground] != null ? FZ.vt.echo[f.ground] : 1;
      if ((f.snow || 0) > .05) e *= FZ.vt.snow;
      e *= 1 + FZ.vt.wet * clamp(f.wet || 0, 0, 1);
      const hob = FZ.vt.hob * e;
      /* set off on its way in, so that many metres short of where it would have struck, back along its fall */
      const back = fall && fall.z < -1e-3 ? hob / -fall.z : 0, x = p.x - (fall ? fall.x * back : 0), y = p.y - (fall ? fall.y * back : 0);
      const gx = sim.heightAt ? sim.heightAt(x, y) || 0 : g;
      FZ.stats.vt++;
      return Object.assign({}, p, { x: clamp(x, .5, sim.map.w - .5), y: clamp(y, .5, sim.map.h - .5), z: gx + hob, fuze: 'vt', hob });
    }
    if (fuze === 'delay') {
      if (f.water > .3 || f.indoor) { FZ.stats.quick++; return Object.assign({}, p, { fuze: 'delay' }); }
      const pen = penetration(cls, W, V, angle, f.ground, !!f.frozen, FZ.delay[cls === 'bomb' ? 'bomb' : 'shell']);
      const R = FZ.ricochet;
      if (angle < R.below * Math.PI / 180 && pen.S <= R.firm && fall) {
        /* skipped off firm ground: bursts in the air on its way */
        const hor = Math.hypot(fall.x, fall.y) || 1, x = clamp(p.x + fall.x / hor * R.on, .5, sim.map.w - .5), y = clamp(p.y + fall.y / hor * R.on, .5, sim.map.h - .5);
        FZ.stats.ricochet++;
        return Object.assign({}, p, { x, y, z: (sim.heightAt ? sim.heightAt(x, y) || 0 : g) + R.up, fuze: 'delay', ricochet: true });
      }
      const dob = Math.max(0, pen.depth), lam = dob / w3, keep = Math.exp(-lam / .25), frag = Math.exp(-dob / .25);
      FZ.stats.delay++; if (dob > .3) FZ.stats.buried++;
      /* the blast is still reckoned 0.4 m over the ground (the battle's), from the share of the charge that gets out */
      return Object.assign({}, p, { fuze: 'delay', dob, charge: W, run: pen.run, blastScale: scaleOf(W * keep),
        fragments: p.fragments != null ? p.fragments * frag : fragmentsOf(k) * frag });
    }
    return p;
  }
  function speedOf(p     )         {
    const f = p.fall;
    if (f && Number.isFinite(f.speed)) return f.speed;
    if (f && Number.isFinite(f.vx)) return Math.hypot(f.vx, f.vy || 0, f.vz || 0);
    return 250;
  }
  /* the fragments a burst of scale k throws when nothing says (ballistics.js: max(6, 28 sqrt k)) */
  function fragmentsOf(k        )         { return Math.max(6, Math.round(28 * Math.sqrt(k))); }

  /* the round takes its fuze when it is fired: ranging and adjusting rounds quick, the fire for effect the FDC's */
  const baseSchedule = P.scheduleShell;
  if (baseSchedule) P.scheduleShell = function (           mission     , point     , scale     )      {
    const r = baseSchedule.apply(this, arguments);
    const sh = this.incoming && this.incoming[this.incoming.length - 1];
    if (sh && mission && sh.mission === mission.id) sh.fuze = FZ.on === true && mission.state === 'EFFECT' ? choose(this, mission) : 'quick';
    return r;
  };

  S.fuzeBurst = function (sim     , round     , p     , cls        )      {
    let fuze = round && round.fuze;
    if (!fuze && cls === 'bomb' && round && round.mission != null && sim.missionById) {
      const m = sim.missionById(round.mission);
      if (m) { fuze = m.bombFuze || (m.bombFuze = choose(sim, Object.assign({}, m, { fuze: null })) === 'delay' ? 'delay' : 'quick'); round.fuze = fuze; }
    }
    return burstFor(sim, fuze || 'quick', cls, p);
  };
  S.fuzeChoose = choose; S.fuzePenetration = penetration;
  if (typeof module !== 'undefined' && module.exports) module.exports = FZ;
})(typeof globalThis !== 'undefined' ? globalThis : this);

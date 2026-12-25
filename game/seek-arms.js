/* GENERATED from src/seek-arms.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* seek-arms.ts (Quarters 7.424): a man with nothing to shoot with, and a floor with things lying on it (floor-arms.ts).

   Until this edition a man went for a gun on the ground only if his own had failed him, he went for the nearest, and he
   knew of it if no wall stood between it and his eye, whichever way he was looking. Where the floor is all there is, that is
   not enough: he has to look for it, remember it, think whether it is worth the way, and be wrong.

   HE SEES THEM. By the battle's own eye, as he sees a man: where his head is turned and how far off its middle the thing is
   (senses.ts eyeWeight), what stands between, the smoke, the dark, how good an observer he is, and his certainty building
   until it is enough (weapons.ts perceive). A thing on the floor is small, and how small is geometry: lying at d metres
   under an eye h metres up it shows its length times its thickness, and its width only edge on, by h / sqrt(h2 + d2). A
   thing that shows a tenth of what a man shows is found like a man sqrt(10) times as far off:

       A = L (t + w h / sqrt(h2 + d2)),        d' = d sqrt(A_man / A),        certainty grows as 1 / (0.45 + d'/150)

   So a rifle across the hall catches his eye in a second or two if he looks that way, and a magazine at the same range
   takes ten, or a man walking up to it. Whether a gun has a magazine in it he sees from eight metres, not before.

   HE REMEMBERS THEM where he saw them. If someone has had it since, he finds out when he looks there again, or gets there.
   He remembers the bare floor too: each two metres of it he has looked over well enough to have seen a magazine.

   WHAT HE WANTS. Everything he could do is put on one scale, the chance that he wins the next fight:

       U = S x ( e H(V then) + (1 - e) V now ),      S = e^(-danger on the way),      e = e^(-c T) x (nobody is on him first)

   T is the time until he could fire: the running, the stooping, the loading (hands.ts), and c the chance a second that the
   fight comes to him before that, with what he has now. The danger on the way is what each armed man he knows of could do to
   him as he goes (frame-of-mind.ts hurtRate, which counts what stands between). A man with empty hands who could be there
   before him does not kill him by it, but he has to be fought with what he has.

   H(v) is what a thing in his hands is worth to him, and a man who has taken the pistol at his feet can go on looking for a
   rifle: with e0 the odds that he finds something in time, H(v) = e0 max(v, V of a full rifle) + (1 - e0) v. Those odds fall as the
   floor he has not looked over runs out, so a man takes less and less, and in the end goes in with what he has.

   V is the chance that he wins with it: against a man
   as well armed as a rifle makes him it is a race between two clocks, f / (1 + f), where f is his gun's rate of putting men
   down over a rifle's (how far it spreads, how fast it fires, how hard it hits, all off its own table), against a man with
   empty hands nearly certain, and either way no better than the rounds he has: 1 - (1 - p)^n. So one law has a man with five
   rounds go two yards for a magazine and not twenty, a man with a pistol take the rifle at his feet and not the one across
   the hall, an empty gun worth nothing until he knows where its magazine lies, and a machete worth having while the others
   have nothing and hardly at all once they do. He knows the terms he came in on, so he knows it is a race: the longer it has
   been, the likelier it is that they have found something.

   IF HE KNOWS OF NOTHING worth it, he looks for it: he goes to the place near him that would show him the most floor he has not
   looked at, for the least running and danger, and not where he sees a mate going. A thing a mate is on his way to is his,
   unless this man is a metre nearer; one of theirs nearer to it may have it.

   WHAT HE DOES THERE is the battle's: his hands take it up in the time they need, his rounds go in as a reload does, a dead
   man's pouches are gone through (kit.ts), and with a blade or a bar he goes for them (ai-soldier.ts handToHand).

   Only where arms are scattered (sim.scatter). Switch: S.seekModel.on. All figures marked EST are estimates. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, W = S.weaponProfiles, E = root.CinderEngine, DM = root.CinderDMath, clamp = SIM.clamp;
  const FA = S.floorArmsModel;
  if (!FA || !E) return;
  const SK      = S.seekModel = S.seekModel || {
    on: true,
    eyes: .2,             // s between his eyes' goes at the floor
    think: .7,            // s between his weighings of it
    far: 45,              // m: nothing on a floor is looked for further off
    man: .87,             // m2 a man standing shows (half a metre by 1.75)
    reads: 8,             // m: near enough to see whether a gun has a magazine in it (EST)
    cell: 2,              // m of floor remembered as one
    floor: 12,            // m: floor further off is not looked over, only things on it noticed
    stale: 45,            // s after which floor he looked over may have something on it again (EST)
    run: 4.4, jog: 3.3,   // m/s going for a thing, and looking for one (EST)
    way: 1.2,             // a path among covers over the straight line (EST)
    c: .04,               // /s: the chance that the fight comes to him first, 25 s (EST)
    comes: .55,           // ...and that a man he sees, who has nothing, and could be on him first, comes for him (EST)
    arming: 25,           // s in which two in three of the others will have found something (EST)
    meet: 12,             // m: the range he expects to meet them at here, if he knows of nobody
    hit: .3,              // the share of rounds that go where a steady aim would put them, in a fight (EST)
    lets: 6,              // m he lets a man with empty hands come to before he fires (EST)
    mine: 1,              // m: how much nearer a mate has to be to have what this one is already on his way to
    /* J at which two hits in three put a man out of it. By this it takes 2.9 hits of a 9 mm pistol and 1.4 of a rifle;
       counted over nearly 1800 shootings it was 2.45 and 1.4 (G. Ellifritz, An Alternate Look at Handgun Stopping Power)
       (EST) */
    stop: 1200,
    enough: .3,           // with this much of a chance he leaves off looking for something better (EST)
    better: 1.06,         // what a new idea must be worth over leaving things as they are, to a man who is not looking for anything
    keep: 1.3,            // ...and over the one he is already on
    ahead: 10,            // s off, the fight he is getting ready for, when nobody is in sight (EST)
    /* s to find something that will fire, and the odds that he does, by the terms of the round: from nothing, and with a gun
       that only wants its magazine (EST) */
    find: { in: [9, .8, 9, .8], apart: [20, .7, 11, .75], few: [27, .5, 18, .5] },
    rays: 18,             // pieces of floor looked at in one go of his eyes
    hands: 1, butt: 1.6,  // how he does hand to hand: bare hands, a gun with nothing in it (EST; the blades below)
    blade: { knife: 2.4, spade: 2.6, bayonet: 3.4, butt: 1.8, baton: 2 },
    talk: { seen: 0, went: {}, gone: 0, searched: 0, took: 0 },
  };
  SK.stats = SK.talk;
  const EYE_AT      = { stand: 1.62, crouch: 1.1, prone: .3 };
  const on = (sim     ) => SK.on === true && !!sim.scatter;
  if (S.mindMark) S.mindMark({ key: 'seeks', label: 'He looks for a weapon', edition: '7.424', date: '2026-12-22', what: 'He finds what lies on a floor with his own eyes, remembers it, and goes for it when it is worth the way.', model: 'seekModel' });

  /* ---- what he knows, a man at a time ------------------------------------------------------------------------------- */
  const MEN = new WeakMap          ();
  function stateOf(sim     , u     )      {
    let s = MEN.get(u);
    if (!s || s.sim !== sim) {
      const A = sim.arena || {}, w = A.w || A.L || sim.map.w, h = A.h || A.L || sim.map.h, nx = Math.ceil(w / SK.cell), ny = Math.ceil(h / SK.cell);
      MEN.set(u, s = { sim, known: new Map(), sure: new Map(), looked: new Float32Array(nx * ny).fill(-1e9), part: new Float32Array(nx * ny), nx, ny, plan: null, at: 0, eyes: 0, from: 0, bodies: new Map(), hold: 0, path: -9 });
    }
    return s;
  }
  /* the pieces of floor that something stands on: nobody looks for anything there (one grid for all of them) */
  const HALL = new WeakMap          ();                  // beside the battle, not on it: nothing the page is sent, or a file keeps
  const hall = (sim     )      => { let q = HALL.get(sim); if (!q) HALL.set(sim, q = { grid: null, claims: new Map() }); return q; };
  function bare(sim     , s     )             {
    const Q = hall(sim);
    let G = Q.grid;
    if (!G || G.length !== s.nx * s.ny) {
      G = Q.grid = new Uint8Array(s.nx * s.ny);
      for (let j = 0; j < s.ny; j++) for (let i = 0; i < s.nx; i++) G[j * s.nx + i] = sim.blocked((i + .5) * SK.cell, (j + .5) * SK.cell, .15) ? 0 : 1;
    }
    return G;
  }

  /* ---- his eyes ------------------------------------------------------------------------------------------------------ */
  const SIZE      = {};                                  // [length, width, thickness] m, as it lies
  function sizeOf(kind        , id        , it     )           {
    const key = kind + ':' + id;
    if (SIZE[key]) return SIZE[key];
    if (kind === 'hand') { const o = S.meleeObjects && S.meleeObjects[id]; return SIZE[key] = [o ? o.phys.L : .5, .06, .02]; }
    if (kind === 'mag') { const n = W[id] ? W[id].magazine : 30; return SIZE[key] = n >= 60 ? [.2, .15, .1] : W[id] && W[id].pistol ? [.11, .04, .02] : [.17, .07, .025]; }
    return SIZE[key] = [it && it.len || (kind === 'pistol' ? .2 : .9), kind === 'pistol' ? .13 : .2, kind === 'pistol' ? .03 : .06];
  }
  const LOOK      = { x: 0, y: 0, z: 0, id: -7, vehicle: false, alive: true, posture: 'prone', _speed: 0, shotAt: -1e9, facing: 0, angle: 0, body: null, _llT: -1, _ll: 1 }, EYE = { x: 0, y: 0, z: 0 }, TO = { x: 0, y: 0, z: 0 };
  /* How fast he would become sure of a thing of that size there (1/s), or 0: not in his eye, or something in the way. */
  function sees(sim     , u     , x        , y        , z        , L        , w        , t        , obs        , dark         )         {
    const d = Math.max(.5, Math.hypot(x - u.x, y - u.y));
    LOOK.x = x; LOOK.y = y; LOOK._llT = -1;
    const e = sim.eyeWeight(u, LOOK, d);
    if (!(e.rate > .05)) return 0;
    const rate = e.rate, h = EYE_AT[u.posture] || 1.5, A = L * (t + w * h / Math.sqrt(h * h + d * d)), far = d * Math.sqrt(SK.man / A);
    sim.eyeAt(u, EYE); TO.x = x; TO.y = y; TO.z = z + .12;
    if (sim.ray(EYE, TO)) return 0;
    const smoke = sim.smokeSee ? sim.smokeSee(u, LOOK) : 1;
    return rate * obs * smoke * (dark && sim.darkRate ? sim.darkRate(LOOK) : 1) / (.45 + far / 150);
  }
  /* everything lying on the floor, as he could come to know it: the battle's two lists */
  function each(sim     , f                                                       )       {
    for (const it of sim.groundItems || []) if ((it.kind === 'long' || it.kind === 'pistol' || it.kind === 'mag') && it.state !== 'broken' && !it.held && W[it.weaponId]) f(it, it.kind, it.weaponId, it);
    for (const it of sim.meleeDropped ? sim.meleeDropped() : []) if (it.in == null && S.meleeObjects && S.meleeObjects[it.key]) f(it, 'hand', it.key, it);
  }
  function eyesOn(sim     , u     , s     , dt        )       {
    const obs = sim.observationFactor ? sim.observationFactor(u) || 1 : 1, dark = !!(sim.darkRate && sim.ambientLight && sim.ambientLight() < .9), t = sim.time;
    const there = new Set     ();
    each(sim, (key, kind, id, it) => {
      there.add(key);
      const k = s.known.get(key), d = Math.hypot(it.x - u.x, it.y - u.y);
      if (d > SK.far) return;
      if (k && k.x === it.x && k.y === it.y && (k.read || d > SK.reads)) { return; }
      const z = sizeOf(kind, id, it), r = d < 1.3 ? 9 : sees(sim, u, it.x, it.y, it.z || 0, z[0], z[1], z[2], obs, dark);
      if (!(r > 0)) return;
      const c = (s.sure.get(key) || 0) + r * dt;
      if (c < .9) { s.sure.set(key, c); return; }
      s.sure.delete(key);
      const read = d <= SK.reads, T = sim.scatter;
      /* what he makes of its load: seen, or taken from the terms he came in on, or, one a man has let fall, guessed at */
      const n = kind === 'hand' ? 0 : read || kind === 'mag' ? it.n | 0 : it.why === 'scatter' ? (T.mags === 'in' ? it.size : 0) : Math.round((it.size || 0) * .4);
      if (!k) SK.stats.seen++;
      s.known.set(key, { key, kind, id, x: it.x, y: it.y, n, read, t });
    });
    /* a thing he knew of and that is there no longer: he knows when he can see the place it lay */
    for (const [key, k] of s.known) if (!there.has(key)) {
      const d = Math.hypot(k.x - u.x, k.y - u.y);
      if (d < 1.3 || d < 25 && sees(sim, u, k.x, k.y, 0, .9, .2, .06, obs, dark) > .4) { s.known.delete(key); if (s.plan && s.plan.legs.some((l     ) => l.k === k)) { SK.stats.gone++; s.plan = null; s.at = 0; } }
    }
    /* the dead he has seen, whose pouches may have something in them */
    for (const v of sim.units) if (!v.alive && !v.vehicle && !v.zombie && !s.bodies.has(v.id)) {
      const d = Math.hypot(v.x - u.x, v.y - u.y);
      if (d < 2 || d < 30 && sees(sim, u, v.x, v.y, .1, 1.7, .45, .22, obs, dark) > .5) s.bodies.set(v.id, { searched: false });
    }
  }
  const VIEW = new Int32Array(400);
  /* the floor he has looked over well enough to have seen a magazine on it */
  function floorOn(sim     , u     , s     , dt        )       {
    const C = SK.cell, R = SK.floor, t = sim.time, G = bare(sim, s), obs = sim.observationFactor ? sim.observationFactor(u) || 1 : 1;
    const i0 = Math.max(0, Math.floor((u.x - R) / C)), i1 = Math.min(s.nx - 1, Math.floor((u.x + R) / C)), j0 = Math.max(0, Math.floor((u.y - R) / C)), j1 = Math.min(s.ny - 1, Math.floor((u.y + R) / C));
    let n = 0;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const q = j * s.nx + i;
      if (!G[q] || t - s.looked[q] < SK.stale * .5) continue;
      const x = (i + .5) * C, y = (j + .5) * C;
      if ((x - u.x) * (x - u.x) + (y - u.y) * (y - u.y) > R * R || (x - u.x) * u._hx + (y - u.y) * u._hy < 0) continue;
      VIEW[n++] = q;
    }
    /* from where he left off, each for as long as it has waited its turn */
    const m = Math.min(n, SK.rays), wait = n > m ? n / m : 1;
    for (let k = 0; k < m; k++) {
      const q = VIEW[(s.from + k) % n], x = (q % s.nx + .5) * C, y = (Math.floor(q / s.nx) + .5) * C;
      const r = sees(sim, u, x, y, -.07, .17, .07, .025, obs, false);
      if (r > 0 && (s.part[q] += r * dt * wait) >= .9) { s.part[q] = 0; s.looked[q] = t; }
    }
    s.from += m;
  }
  const mine = (u     ) => u && u.alive && !u.dead && !u.incapacitated && !u.prisoner && !u.zombie && !u.vehicle && !u.civilian;
  E.system({
    name: 'arms.seen', phase: 'end',
    reads: ['units', 'groundItems', 'objects', 'smokes'], writes: [],
    when: (sim     ) => on(sim) && !sim.result,
    run(sim     , dt        ) {
      /* a few men at each step, so that no step carries them all */
      const turns = Math.max(1, Math.round(SK.eyes / dt)), n = sim.tick | 0;
      for (const u of sim.units) {
        if ((n + u.id) % turns || !mine(u)) continue;
        const s = stateOf(sim, u);
        eyesOn(sim, u, s, turns * dt);
        s.eyes ^= 1;
        if (s.eyes && (!s.now || s.now.V < .55)) floorOn(sim, u, s, turns * dt * 2);
      }
    },
  });

  /* ---- what a weapon is worth in this floor's fights ------------------------------------------------------------------- */
  const share = (sp        , d        ) => { const k = Math.max(2 * .012 * sp / 1.1 * d, 1e-6); return Math.min(1, .36 / k) * Math.min(1, .87 / k); };
  const stopOf = (w     ) => 1 - DM.exp(-.5 * (w.mass || .004) * (w.speed || 800) * (w.speed || 800) * (w.pellets || 1) / SK.stop);
  const rateOf = (w     , d        ) => share(w.spread || 1.1, d) * stopOf(w) * (w.burst || 1) / ((w.pause || .7) + ((w.burst || 1) - 1) * (w.cyclic ? 60 / w.cyclic : 0));
  /* V: the chance that he wins the next fight with n rounds for that gun, at d metres, when pA is the chance that the man he
     meets has one that will fire. One who has not must come to him, and is let come close; and if the rounds do not stop
     him it is hand to hand, with the gun for a club. */
  SK.worth = function (id        , n        , d        , pA        )         {
    const w = W[id];
    if (!w || !(n > 0)) return 0;
    const f = rateOf(w, d) / rateOf(W.m4a1, d), a = SK.hit * stopOf(w), p = a * share(w.spread || 1.1, d), c = a * share(w.spread || 1.1, Math.min(d, SK.lets));
    const h = SK.bare(w.pistol ? SK.hands : SK.butt, 0, 0);
    return pA * (1 - Math.pow(1 - p, n)) * f / (1 + f) + (1 - pA) * (1 - (1 - .97 * (1 - Math.pow(1 - c, n))) * (1 - h));
  };
  /* ...and with nothing to fire: hand to hand with a man who has nothing either, or run on to a gun */
  SK.bare = function (q        , d        , pA        )         { return q / (q + SK.hands * 1.15) * ((1 - pA) + pA * DM.exp(-1.5 * d / 5)); };
  /* how well a thing in the hand does it: how it is used, as the melee's own mind has it (melee-mind.ts objs) */
  const armOf = (key        )         => { const M = S.meleeModel && S.meleeModel.mind, o = M && M.objs && M.objs[key]; return o && o.arm || 'spade'; };
  const bladeOf = (key        )         => SK.blade[armOf(key)] || SK.blade.knife;
  function byHand(u     )         {
    if (u.meleeObj && S.meleeObjects && S.meleeObjects[u.meleeObj]) return bladeOf(u.meleeObj);
    if (u.kit && u.kit.longDown == null && u.weaponId && !(W[u.weaponId] && W[u.weaponId].pistol)) return SK.butt;
    return u.kit && u.kit.blade ? SK.blade.knife : SK.hands;
  }
  const load = (g     ) => g ? (g.rounds || 0) + (g.magazines || []).reduce((n        , m     ) => n + m.rounds, 0) + (g.magazines ? 0 : g.reserveRounds || 0) : 0;
  /* the guns he has: his long gun if it is on him, and his pistol */
  function has(u     )        {
    const K = u.kit, sec = u.activeSlot === 'secondary', pri = sec ? u.primaryWeapon : u, side = sec ? u : u.sidearm, out        = [];
    if (pri && pri.weaponId && !u.primaryBroken && !(K && K.longDown != null)) out.push({ id: pri.weaponId, n: load(pri), g: pri });
    if (side && side.weaponId && !(K && K.pistolDown != null)) out.push({ id: side.weaponId, n: load(side), g: side, side: true });
    return out;
  }
  const armedNow = (sim     , e     )          => { if (e.vehicle) return true; const K = e.kit; return !(K && K.longDown != null) || !!(e.sidearm && e.sidearm.weaponId && !(K && K.pistolDown != null)); };
  /* how likely it is that a man he sees could shoot him: he sees whether he holds a gun, not whether it is loaded */
  function could(sim     , e     )         {
    if (e.shotAt >= 0 && sim.time - e.shotAt < 30) return 1;     // (a man who has not fired yet carries a time before the battle)
    return armedNow(sim, e) ? sim.scatter.mags === 'in' ? 1 : foundBy(sim) : 0;
  }
  const foundBy = (sim     , ahead         )         => 1 - DM.exp(-(sim.time + (ahead || 0)) / SK.arming);
  /* what he knows of the others: who he sees or has just lost, how near, and the odds that the one he meets is armed */
  function others(sim     , u     )      {
    const list        = [];
    let near = Infinity, who      = null;
    for (const id of u.seen || []) {
      const e = sim.entity(id);
      if (!e || !e.alive || e.team === u.team || e.civilian || e.prisoner) continue;
      const d = Math.hypot(e.x - u.x, e.y - u.y);
      list.push({ e, p: could(sim, e), d });
      if (d < near) { near = d; who = e; }
    }
    const m = u.memory;
    /* (one just out of his sight is where he last saw him: he goes on going at him) */
    if (!list.length && m && sim.time - m.time < 8) { const e = m.id != null ? sim.entity(m.id) : null; if (e && e.alive && e.team !== u.team) { const g = { x: m.x, y: m.y, posture: 'stand', facing: DM.atan2(u.y - m.y, u.x - m.x), shotAt: e.shotAt }, d = Math.hypot(m.x - u.x, m.y - u.y); list.push({ e: g, p: could(sim, e), d }); if (sim.time - m.time < 5) { near = d; who = g; } } }
    const base = sim.arena && sim.arena.arms !== 'none' && sim.scatter.mags === 'in' ? 1 : foundBy(sim, SK.ahead);
    let p = base, n = 1;
    for (const q of list) { p += q.p; n++; }
    return { list, near, who, pA: list.length ? p / n : base, d: clamp(list.length ? Math.min(...list.map((q     ) => q.d)) : SK.meet, 4, 25) };
  }

  /* ---- the way there ------------------------------------------------------------------------------------------------- */
  const ME      = { x: 0, y: 0, posture: 'stand', vehicle: false, team: 0, alive: true };
  /* The chance that he is not hit going from a to b in T seconds: what the armed men he knows of could do to him halfway and
     there. */
  function clear(sim     , u     , O     , ax        , ay        , bx        , by        , T        )         {
    let r = 0;
    for (let i = 0; i < O.list.length && i < 3; i++) {
      const q = O.list[i], e = q.e;
      if (q.p > .05 && sim.hurtRate) for (const f of [.5, 1]) { ME.x = ax + (bx - ax) * f; ME.y = ay + (by - ay) * f; ME.team = u.team; r += q.p * .5 * sim.hurtRate(ME, e, Math.max(1, Math.hypot(ME.x - e.x, ME.y - e.y))); }
    }
    return DM.exp(-r * T);
  }
  /* ...and the chance that no man with empty hands gets to him there before he is done, who is not killed by it, but has to
     fight with what he has now. */
  function first(O     , x        , y        , T        )         {
    let k = 1;
    for (const q of O.list) if (q.p < .95 && Math.max(0, Math.hypot(q.e.x - x, q.e.y - y) - 1) / 5 < T) k *= 1 - SK.comes * (1 - q.p);
    return k;
  }

  /* ---- what there is to do ------------------------------------------------------------------------------------------- */
  const times = (sim     , u     , s     )      => {
    if (s.T) return s.T;
    const h = sim.skill ? sim.skill(u, 'handling') : .5, k = 1.35 - .6 * h;
    return s.T = { gun: 1.7 * k, mag: 1.9 * k, body: 3.4 * k, hand: 1.0 * k, load: (id        ) => (W[id] ? W[id].reload : 3) * k, v: u.injury && u.injury.mobility !== 'walk' && u.injury.mobility != null ? .4 : 1 };
  };
  function weigh(sim     , u     , s     )      {
    const O = others(sim, u), T = times(sim, u, s), t = sim.time, own = has(u), pocket = (u.kit && u.kit.put) || [];
    const q = byHand(u);
    let V = SK.bare(q, O.d, O.pA), best      = null;
    for (const g of own) V = Math.max(V, SK.worth(g.id, g.n, O.d, O.pA));
    const now = { V, O };
    s.now = now;
    const run = SK.run * T.v, claim = (key     , d        )         => {
      let k = 1;
      const a = hall(sim).claims.get(key);
      if (a && a.by !== u.id && a.team === u.team && t - a.t < 2.5 && a.d < d + SK.mine) return 0;
      for (const o of O.list) if (Math.hypot(o.e.x - key.x, o.e.y - key.y) < d - 1.5) k = Math.min(k, .4);
      return k;
    };
    /* What looking about is worth to a man with v in his hands: the time it takes to find a gun and load it, and the odds that
       he does, which are less the more of the floor he has been over. A man who takes the shotgun at his feet may still look for a rifle, so
       what he takes is worth the better of using it and looking on with it. */
    let seen = 0; for (let k = 0; k < s.looked.length; k++) if (t - s.looked[k] < SK.stale) seen++;
    const left = .3 + .7 * (1 - seen / s.looked.length), Q = SK.find[sim.scatter.mags];
    const luck = (time        ) => DM.exp(-SK.c * time) * first(O, u.x, u.y, time);     // that the fight has not come to him by then
    const e0 = luck(Q[0] + (sim.scatter.mags === 'in' ? 0 : T.load('m4a1'))) * Q[1] * left;
    const best0 = SK.worth('m4a1', 30, O.d, O.pA), hope = (v        ) => e0 * Math.max(v, best0) + (1 - e0) * v;
    const still = hope(V);
    let kept      = null;
    const p = s.plan, was = p && p.what !== 'look' ? p.key : null;
    const offer = (what        , legs       , time        , id               , n        , hand         , worth         ) => {
      let x = u.x, y = u.y, S0 = 1, used = 0, e = 1;
      for (const l of legs) { const T1 = l.T; S0 *= clear(sim, u, O, x, y, l.x, l.y, T1); used += T1; x = l.x; y = l.y; if (S0 < .02) return; }
      used += time; e = DM.exp(-SK.c * used) * first(O, x, y, used);
      const U = S0 * (e * hope(worth != null ? worth : hand != null ? SK.bare(hand, O.d, O.pA) : SK.worth(id , n, O.d, O.pA)) + (1 - e) * V);
      if (!best || U > best.U) best = { what, legs, U, id, n, T: used };
      if (was != null && legs[0].k.key === was && (!kept || U > kept.U)) kept = { what, legs, U, id, n, T: used };
    };
    const leg = (k     , kind        , x        , y        , hands        ) => ({ k, kind, x: k.x, y: k.y, T: Math.hypot(k.x - x, k.y - y) * SK.way / run + hands });
    /* what feeds a gun: magazines lying, and the pouches of the dead he has seen who had one like it */
    const feeds        = [];
    for (const k of s.known.values()) if (k.kind === 'mag' && k.n > 0) feeds.push({ k, kind: 'mag', id: k.id, x: k.x, y: k.y, n: k.n, T: T.mag });
    for (const [id, b] of s.bodies) if (!b.searched) { const v = sim.unitById(id); if (v && v.magazines && v.weaponId) feeds.push({ k: { key: v, x: v.x, y: v.y, body: v }, kind: 'body', id: v.weaponId, x: v.x, y: v.y, n: v.shotAt != null || sim.scatter.mags === 'in' ? W[v.weaponId] ? W[v.weaponId].magazine : 30 : 4, T: T.body }); }
    const empty = !own.some((g     ) => g.n > 0);
    /* with an empty gun he looks for what feeds it; with that gun as good as in his hands, he will */
    const after = (id        ) => { const e = luck(Q[2] + T.load(id)) * Q[3] * left; return e * SK.worth(id, W[id].magazine, O.d, O.pA) + (1 - e) * V; };
    let L = 0;
    if (empty || V < SK.enough) { L = still; for (const g of own) L = Math.max(L, after(g.id)); L *= clear(sim, u, O, u.x, u.y, u.x, u.y, 1.5); }
    /* more for the gun he has */
    for (const g of own) for (const f of feeds) if (FA.fits(g.id, f.id)) {
      const c = claim(f.k.key, Math.hypot(f.x - u.x, f.y - u.y)); if (!c) continue;
      offer(f.kind, [leg(f.k, f.kind, u.x, u.y, f.T)], g.g.rounds > 0 ? 0 : T.load(g.id), g.id, g.n + f.n * c);
    }
    /* another gun, with what is in it, what he has for it, or what he knows lies somewhere for it */
    for (const k of s.known.values()) {
      if (k.kind !== 'long' && k.kind !== 'pistol') continue;
      if (k.kind === 'pistol' && own.some((g     ) => !g.side && !(W[g.id] && W[g.id].pistol) && g.n > 0)) continue;
      const d = Math.hypot(k.x - u.x, k.y - u.y), c = claim(k.key, d); if (!c) continue;
      if (own.some((g     ) => g.id === k.id && g.n > 0)) { if (k.n > 0 && k.kind === 'long') offer('mag', [leg(k, 'strip', u.x, u.y, T.mag)], 0, k.id, own.find((g     ) => g.id === k.id).n + k.n * c); continue; }
      let n = k.n;
      for (const p of pocket) if (FA.fits(p.weaponId, k.id)) for (const m of p.list) n += m.rounds;
      if (!own.length || own.every((g     ) => g.n <= 0)) for (const g of own) if (FA.fits(g.id, k.id)) n += g.n;
      if (n > 0) offer('gun', [leg(k, 'gun', u.x, u.y, T.gun)], k.n > 0 ? 0 : T.load(k.id), k.id, n * c);
      let f      = null, fd = Infinity, first = false;
      for (const e of feeds) if (FA.fits(e.id, k.id) && claim(e.k.key, Math.hypot(e.x - u.x, e.y - u.y))) {
        const a = Math.hypot(e.x - k.x, e.y - k.y), b = Math.hypot(e.x - u.x, e.y - u.y), m = Math.min(d, b) + a;
        if (m < fd) { fd = m; f = e; first = b < d && e.kind === 'mag'; }
      }
      if (!f && n <= 0 && empty && !own.some((g     ) => g.id === k.id)) offer('empty', [leg(k, 'gun', u.x, u.y, T.gun)], 0, k.id, 0, undefined, after(k.id));
      if (f) offer('both', first ? [leg(f.k, f.kind, u.x, u.y, f.T), leg(k, 'gun', f.x, f.y, T.gun)] : [leg(k, 'gun', u.x, u.y, T.gun), leg(f.k, f.kind, k.x, k.y, f.T)], T.load(k.id), k.id, n + f.n * c);
    }
    /* a magazine he passes, for a gun he may yet find */
    if (!own.length && pocket.length < 3) for (const k of s.known.values()) if (k.kind === 'mag' && k.n > 0 && !pocket.some((p     ) => FA.fits(p.weaponId, k.id))) {
      const d = Math.hypot(k.x - u.x, k.y - u.y); if (d < 5 && claim(k.key, d)) offer('spare', [leg(k, 'mag', u.x, u.y, T.mag)], 0, k.id, 0, undefined, V + .06 - .02 * pocket.length);
    }
    /* something to hit with */
    if (!own.some((g     ) => g.n > 0)) for (const k of s.known.values()) if (k.kind === 'hand') {
      const w = bladeOf(k.id); if (w <= q * 1.15) continue;
      if (claim(k.key, Math.hypot(k.x - u.x, k.y - u.y))) offer('hand', [leg(k, 'hand', u.x, u.y, T.hand)], 0, null, 0, w);
    }
    /* go for the one in front of him with what he has in his hands */
    let F = 0;
    if (O.who && !own.some((g     ) => g.n > 0)) { const e = O.list.find((o     ) => o.e === O.who); F = SK.bare(q, O.near, e ? e.p : O.pA) * DM.exp(-SK.c * O.near / 5) * (.75 + .5 * (sim.skill ? sim.skill(u, 'composure') : .5)); }
    now.V = V;
    return { best, kept, V: still, F, L, O, empty };
  }

  /* ---- where to look ------------------------------------------------------------------------------------------------- */
  const RING = [[4.5, 8], [8.5, 8], [13, 10]];
  function shown(sim     , s     , x        , y        , enough        )         {
    const C = SK.cell, R = 8, t = sim.time, G = bare(sim, s), h = (sim.heightAt ? sim.heightAt(x, y) || 0 : 0) + 1.5;
    let n = 0;
    const i0 = Math.max(0, Math.floor((x - R) / C)), i1 = Math.min(s.nx - 1, Math.floor((x + R) / C)), j0 = Math.max(0, Math.floor((y - R) / C)), j1 = Math.min(s.ny - 1, Math.floor((y + R) / C));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const q = j * s.nx + i;
      if ((i + j) & 1 || !G[q] || t - s.looked[q] < SK.stale) continue;
      const cx = (i + .5) * C, cy = (j + .5) * C;
      if ((cx - x) * (cx - x) + (cy - y) * (cy - y) > R * R) continue;
      EYE.x = x; EYE.y = y; EYE.z = h; TO.x = cx; TO.y = cy; TO.z = h - 1.42;
      if (!sim.ray(EYE, TO)) { n += t - s.looked[q] > 1e6 ? 1 : .5; if (n >= enough) return n; }
    }
    return n;
  }
  function whereTo(sim     , u     , s     , O     )      {
    let best      = null;
    const turn = ((u.id * 7919) % 97) / 97, mates = sim.units.filter((v     ) => v !== u && v.team === u.team && mine(v) && Math.hypot(v.x - u.x, v.y - u.y) < 20).map((v     ) => MEN.get(v)).filter((m     ) => m && m.plan && m.plan.what === 'look');
    for (const [r, n] of RING) for (let k = 0; k < n; k++) {
      const a = (k + turn) / n * Math.PI * 2, x = u.x + r * DM.cos(a), y = u.y + r * DM.sin(a);
      if (x < 1 || y < 1 || x > s.nx * SK.cell - 1 || y > s.ny * SK.cell - 1 || sim.blocked(x, y, .35)) continue;
      const T = r * SK.way / SK.jog;
      let g = shown(sim, s, x, y, 99) * DM.exp(-T / 6);
      if (best && g <= best.g) continue;
      for (const m of mates) if (Math.hypot(m.plan.legs[0].x - x, m.plan.legs[0].y - y) < 7) g *= .4;
      g *= clear(sim, u, O, u.x, u.y, x, y, T) * first(O, x, y, T);
      if (!best || g > best.g) best = { g, x, y, T };
    }
    return best && best.g > .8 ? best : null;
  }

  /* ---- the man -------------------------------------------------------------------------------------------------------- */
  const nameOf = (id        ) => (W[id] ? W[id].name.replace(/ (battle rifle|carbine|rifle|combat|submachine gun|service pistol|machine gun|marksman rifle|pump shotgun)\b.*$/i, '') : S.meleeObjects && S.meleeObjects[id] ? S.meleeObjects[id].name : 'weapon').replace(/\s*\(.*?\)/, '');
  const held = (u     ) => { const h = u.hands; return h && (h.act === 'pickup' || h.act === 'mags' || h.act === 'strip'); };
  /* true: his hands and feet are taken for this think (ai-soldier.ts aiThink asks before anything a man does by his orders) */
  P.seekArms = function (           u     )          {
    if (!on(this) || !mine(u) || u.manual || u.mounted || u.dragging != null || u.carried || u.treating != null) return false;
    const s = stateOf(this, u), t = this.time;
    if (held(u)) { u.armsLook = null; return true; }
    if (u.hands && u.hands.act !== 'radio') return false;      // (a man can look about him with a handset to his ear: his hands put it down when they are wanted)
    /* an empty gun and a magazine for it on him: in it goes, whatever else he is about (his hands put a handset down for it) */
    if (u.rounds <= 0 && (u.activeSlot === 'secondary' || !(u.kit && u.kit.longDown != null)) && u.magazines && u.magazines.some((m     ) => m.rounds > 0 && !m.inPack) && this.reloadWeapon) { this.reloadWeapon(u); return false; }
    if (s.hold > t) { u.path = []; u.posture = 'crouch'; return true; }
    if (t >= s.at) {
      s.at = t + SK.think;
      const w = weigh(this, u, s), p = s.plan, bare = w.empty, L = w.L;
      /* a man who has made up his mind to go in with what he has is not turned back by a hair (he was, every second or so) */
      const F = w.F * (s.goesIn ? SK.keep : 1);
      /* the one he is on, as it stands now, unless another is a good deal better */
      const b = w.kept && w.best && w.best !== w.kept && w.best.U < w.kept.U * SK.keep ? w.kept : w.best;
      let want      = b && b.U * (b === w.kept || w.kept && b.legs[0].k.key === p.key ? SK.keep : 1) > Math.max(L > 0 ? w.V : w.V * SK.better, F, L) ? b : null;
      s.goesIn = !want && w.F > 0 && L <= F;
      if (want && p && p.what !== 'look' && p.key === want.legs[0].k.key) { p.what = want.what; p.U = want.U; p.legs = want.legs; want = p; }
      if (want) {
        if (want !== p) { want.t = t; want.key = want.legs[0].k.key; SK.stats.went[want.what] = (SK.stats.went[want.what] || 0) + 1; s.path = -9; }
        s.plan = want;
      } else if (L > F) {
        if (!p || p.what !== 'look' || Math.hypot(p.legs[0].x - u.x, p.legs[0].y - u.y) < 1.6 || t - p.t > 7 || shown(this, s, p.legs[0].x, p.legs[0].y, 3) < 3) {
          const g = whereTo(this, u, s, w.O);
          s.plan = g ? { what: 'look', legs: [{ x: g.x, y: g.y, T: g.T }], U: L, t, bare } : null; s.path = -9;
          if (g) SK.stats.searched++;
        }
      } else s.plan = null;
    }
    const p = s.plan;
    if (!p) { u.armsLook = null; return false; }
    const l = p.legs[0], k = l.k;
    if (!k) {
      u.armsLook = LOOKS;
      u.intent = p.bare ? 'Nothing to shoot with: looking over the floor' : 'Nearly out: looking over the floor for more';
      go(this, u, s, l.x, l.y, 'run');
      return true;
    }
    const d = Math.hypot(k.x - u.x, k.y - u.y);
    const C = hall(this).claims, a = C.get(k.key);
    if (!a || a.by === u.id || a.team !== u.team || a.d > d + SK.mine || t - a.t > 2.5) C.set(k.key, { by: u.id, team: u.team, d, t });
    u.armsLook = { x: k.x, y: k.y };
    if (d > 1.15) {
      u.intent = l.kind === 'mag' || l.kind === 'strip' ? 'Going for a magazine: ' + nameOf(k.id) : l.kind === 'body' ? 'Going to a dead man for his magazines' : 'Going for the ' + nameOf(k.id);
      if (!go(this, u, s, k.x, k.y, 'sprint') && d < 1.9) return take(this, u, s, l);
      return true;
    }
    return take(this, u, s, l);
  };
  const LOOKS = { sweep: 1.15 };
  function go(sim     , u     , s     , x        , y        , pace        )          {
    u.posture = 'stand'; u.slotPace = pace; u.commitUntil = 0;
    if (!u.path.length || !u.goal || Math.hypot(u.goal.x - x, u.goal.y - y) > .6 || sim.time - s.path > 2.5) {
      s.path = sim.time;
      u.path = sim.pathTo(u, { x, y }); u.goal = { x, y };
      if (!u.path.length) { s.at = 0; if (s.plan) { const k = s.plan.legs[0].k; if (k && Math.hypot(x - u.x, y - u.y) > 1.9) s.known.delete(k.key); } s.plan = null; return false; }
    }
    return true;
  }
  /* at it: his hands */
  function take(sim     , u     , s     , l     )          {
    const k = l.k, it = k.key, K = sim.kitInit(u), sec = u.activeSlot === 'secondary' && u.primaryWeapon;
    u.path = []; u.goal = null; s.plan = null; s.at = 0;
    const low = !!(u.seen && u.seen.length) || (u.suppression || 0) > .3;
    if (l.kind === 'body') {
      const b = s.bodies.get(it.id); if (b) b.searched = true;
      if (sim.kitStripStart(u, it) > 0) { u.intent = 'Going through a dead man\'s pouches'; if (b) b.searched = false; SK.stats.took++; return true; }
      s.hold = sim.time + 1.3; u.intent = 'Going through a dead man\'s pouches: nothing'; return true;
    }
    if (k.kind === 'hand') {
      s.known.delete(it);
      if (!(sim.meleeDropped && sim.meleeDropped().includes(it))) { SK.stats.gone++; return true; }
      if (u.meleeObj && sim.meleeDrop) sim.meleeDrop({ key: u.meleeObj, x: u.x, y: u.y, owner: u.id, t: sim.time, angle: u.angle || 0 });
      if (sim.meleePickUp(u, it)) { u.meleeObj = it.key; u.meleeArm = armOf(it.key); SK.stats.took++; if (sim.log) sim.log('KIT', (sim.ensurePerson && sim.ensurePerson(u).name || 'A man') + ' picks up a ' + nameOf(it.key).toLowerCase() + '.'); }
      s.hold = sim.time + times(sim, u, s).hand; u.intent = 'Picking up the ' + nameOf(it.key).toLowerCase();
      return true;
    }
    if (!(sim.groundItems && sim.groundItems.includes(it))) { s.known.delete(it); SK.stats.gone++; u.intent = 'Somebody has had it'; return true; }
    const pouch = (sec ? sec.magazines : u.magazines) || [], know = sim.kitKnows ? sim.kitKnows(u, it.weaponId) : 1;
    let T = 0;
    if (l.kind === 'mag') { T = sim.handsStart(u, 'mags', { n: 1, item: it, own: pouch.length, rounds: it.n, weaponId: it.weaponId }); u.intent = 'Picking up a magazine'; }
    else if (l.kind === 'strip') { T = sim.handsStart(u, 'mags', { n: 1, item: it, fromGun: true, know, own: pouch.length, rounds: it.n, weaponId: it.weaponId }); k.n = 0; u.intent = 'Taking the magazine out of a gun on the floor'; }
    else { const inHand = K.longDown == null && u.activeSlot !== 'secondary' && !(W[u.weaponId] && W[u.weaponId].pistol); T = sim.handsStart(u, 'pickup', { item: it, discard: inHand, know, kneel: low, why: 'scatter' }); u.intent = 'Picking up the ' + nameOf(it.weaponId); }
    if (T > 0) { SK.stats.took++; if (l.kind !== 'strip') s.known.delete(it); return true; }
    s.known.delete(it);
    return true;
  }
  /* ---- a man under the player's hand --------------------------------------------------------------------------------- */
  /* The gun or the magazine lying where he looks, within his reach, in any battle: {it, kind, words}, or null. What is in a
     gun cannot be seen from above, so it is not said. at: where his look meets the floor; without one, just ahead of him. */
  P.armsAt = function (           u     , at     )      {
    if (!u || !u.alive || u.incapacitated || u.vehicle || u.carry || !this.groundItems || !this.handsStart || !this.kitInit) return null;
    const x = at ? at.x : u.x + DM.cos(u.angle || 0) * .7, y = at ? at.y : u.y + DM.sin(u.angle || 0) * .7;
    let it      = null, bd = .6;
    for (const q of this.groundItems) {
      if (q.kind !== 'long' && q.kind !== 'pistol' && q.kind !== 'mag' || q.state === 'broken' || q.held || !W[q.weaponId] || q.kind === 'mag' && !(q.n > 0)) continue;
      if (Math.hypot(q.x - u.x, q.y - u.y) > 1.2) continue;
      const d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; it = q; }
    }
    if (!it) return null;
    const own = has(u).some((g     ) => FA.fits(g.id, it.weaponId)), name = nameOf(it.weaponId);
    if (it.kind === 'mag') return own || this.scatter ? { it, kind: 'mag', words: 'pick up the magazine: ' + name + (own ? '' : ', for no gun of his') } : null;
    /* the same gun as his: its magazine is what he wants of it */
    if (own && it.kind === 'long') return it.n > 0 ? { it, kind: 'strip', words: 'take the magazine out of the ' + name } : null;
    return { it, kind: 'gun', words: 'pick up the ' + name };
  };
  P.playerArms = function (           u     , A     )      {
    if (!u || !u.possessed || !A) return { ok: false, words: '' };
    if (u.hands || this.time < (u.switchUntil || 0)) return { ok: false, words: 'His hands are busy' };
    take(this, u, this.scatter ? stateOf(this, u) : { known: new Map(), bodies: new Map() }, { kind: A.kind, k: { key: A.it, kind: A.it.kind, id: A.it.weaponId, n: A.it.n } });
    return u.hands ? { ok: true, words: u.intent } : { ok: false, words: 'His hands are busy' };
  };
  /* what he knows and is about, for a frame or a test: {known: [...], plan, V} */
  P.armsMind = function (           u     )      { const s = MEN.get(u); return s && s.sim === this ? { known: [...s.known.values()], plan: s.plan, V: s.now ? s.now.V : null, looked: s.looked, nx: s.nx, ny: s.ny } : null; };
  P.armsSay = function (           u     )         {
    if (!u) return '';
    const own = has(u), g = own.find((q     ) => q.n > 0 && !q.side) || own.find((q     ) => q.n > 0) || own[0], put = u.kit && u.kit.put || [];
    if (g) return nameOf(g.id) + ' ' + (g.n > 0 ? g.n : 'empty');
    return u.meleeObj ? nameOf(u.meleeObj) : put.length ? 'a magazine, no gun' : 'nothing';
  };
  /* What he has to fight with, as another man would see it: 'gun' one that will fire, 'empty', 'hand' a blade or a bar, or null.
     Who a man gives himself up to, and who is sent for him (prisoners.ts), where a round may be fought with bare hands. */
  P.armsOf = function (           u     )                {
    const own = has(u);
    return own.some((g     ) => g.n > 0) ? 'gun' : own.length ? 'empty' : u.meleeObj || u.kit && u.kit.blade ? 'hand' : null;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* GENERATED from src/startle.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* startle.ts (Weight and flinch 7.126, the startle): a man's body answering a burst or a round's crack before he decides
   anything about it.

   WHAT WAS THERE. A burst near a man did what its pressure did (blast-throw.js: his ears, a concussion, the wind putting
   him down) and, above 9 kPa, he threw himself flat. Below that, nothing: a shell landing thirty metres off, a round
   cracking a metre past his head, and he walked on, his eyes on whatever they were on, his aim clock running. Film of
   men under fire (cinder-vids R1: a man walking through a field as a shell lands thirty metres off spins away, ducks,
   and walks on; E2 and R3: men in a trench curling, arms over their heads, as a burst throws dirt over them; R4: a crew
   flat, faces down) shows every one of them flinch first, whatever he does next.

   WHAT IT IS NOW. The startle is the body's reflex, the same in everybody and quicker than thought: the eyes shut, the
   head ducks and turns from the noise, the shoulders come up, the hands come in (and, if the burst is close enough to
   throw dirt at him, an arm comes up across his face). It lasts a quarter to two thirds of a second and is gone. How
   strong it is comes from how loud it was at his ears and how used to it he is:

       a burst:  L = 20 log10(P / 20 uPa), P the open-field peak overpressure at him (blast-throw.js blastEffectOn:
                 Kinney & Graham, the battle's own), and s0 = (L - L0) / span, 0 below 135 dB, 1 at 165 (a grenade at 16 m
                 is about 2 kPa, 160 dB; a shell is 4 kPa, 166 dB, at 38 m, 1 kPa, 154 dB, at 150 m, and still 0.6 kPa,
                 149 dB, at 250 m; every man nearer than where a burst of its size falls to L0 is asked)
       a crack:  s0 = 1 - d / R, d the closest a supersonic round came to him (ballistics.js crackOn), R 4 m
       then:     s = s0 g (1 - vet * steady) (1 + fear * suppression)

   (2 Dec, used to it) H is how used to it he is, and it moves the threshold, not the flinch: a burst must reach
   L0 + 30 H dB to startle him (s0 = (L - L0 - 30 H) / span), a crack must come inside R (1 - .6 H). So a man used to the
   shelling stops flinching at the far bursts first and still flinches at the close ones, as habituation goes (it takes
   the weak stimuli first). H gathers three things, H = 1 - (1 - Hs)(1 - Ht)(1 - Hf), at most .9:
     Hs  the short memory: each startle adds .25 s, falling away over a minute
     Hf  the long memory of this fight: every burst he hears adds .04 of its loudness's share (a crack half of that,
         by how close), falling away over half an hour
     Ht  what his training taught him before he came: half his training (a recruit of .3, .15; a veteran of .9, .45),
         never forgotten: gunfire and bursts are noises a trained man has been made to expect
   g is his own: men differ widely in how strongly they startle, a lognormal about 1 drawn from his name (sd .45, from
   .3 to 2.2): most men at or under the middle, a long tail of jumpy ones (EST throughout). His steadiness (composure
   and discipline, as fire-modes.js reads them) takes up to a third off; fear adds up to a half. Below 0.12 it is not a
   startle. Until 2 Dec H scaled the flinch and lasted 30 s: every distant shell was flinched at alike, like a robot.

   WHAT IT DOES IN THE BATTLE. One world: what the drawing shows him doing, the battle has him doing. It begins when the
   noise reaches him, d / 343 s after the burst, and 0.05 s of the reflex's own latency after that.
     - his eyes are shut for 0.10 + 0.16 s s: he sees nothing new (senses.js eyeWeight and eyeAsksLight answer nothing);
       a burst close enough to throw dirt at him (2.5 kPa) brings his forearm across them while it comes down, 1 s
     - his head is turned from it, up to 0.55 rad, held for the startle and let go (an engine system, after the head's
       own turning: u.head, which the eye and the drawing both read)
     - his aim clock is pushed past the startle and 0.35 s s more: whatever he was laying on, he lays again (from 0.3;
       weaker, it is a blink and his sight picture holds)
     - his pace falters by up to 0.6 of itself while it lasts
   He then does whatever he decides: blast-throw.js still throws him flat above 9 kPa, a man braced for our own grenade
   (devices.js) still braces. Nothing here is a die. S.reflexModel.on false: none of it, and the battle is 7.123's (S.startleModel is Close Quarters
   2's own switch, for a startled man's finger on the trigger: cqb-contract.js).

   AND THEN HE LOOKS. senses.js already turns a man's eyes to a crack or a sound he has just heard (attend: the
   orienting look, 'startle' in its own words); the reflex comes first, and his head comes round to it from there. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath;
  const clamp = (v        , a        , b        ) => v < a ? a : v > b ? b : v;
  const ST      = S.reflexModel || (S.reflexModel = {
    on: true,
    db0: 135, dbSpan: 30,          // dB: where a fresh man's startle to a burst begins, and the span to its full (EST)
    crackR: 4,                     // m: a supersonic round's crack startles inside this (EST)
    least: .12,                    // weaker than this is not a startle
    dur: [.25, .4],                // s: how long it lasts, and more for a full one (EST)
    blink: [.1, .16],              // s: the eyes shut (EST)
    head: .55,                     // rad: the head turned from it at full strength (EST)
    stride: .6,                    // share of his pace lost at full strength (EST)
    reaim: .35,                    // s at full strength added to his aim clock after it (EST)
    aimS: .3,                      // weaker than this it is a blink: his cheek stays on the stock and his sight picture holds (EST)
    habit: { add: .25, tau: 60, most: .9, shift: 30, crack: .6 },   // the short memory; at most; dB the threshold rises
                                                                     // fully used to it; share of a crack's reach lost
    hard: { add: .04, crack: .5, tau: 1800, trained: .5 },          // the long memory: per burst heard (a crack's share of
                                                                     // that); s it falls away over; what training teaches
    sens: { sd: .45, lo: .3, hi: 2.2 },                             // his own sensitivity: lognormal spread, bounds
    refractory: 1,                 // s: a second startle this soon after one is inhibited unless stronger (paired-pulse, EST)
    vet: .35, fear: .5,            // what steadiness takes off, what fear adds
    shieldKpa: 2.5,                // kPa: a burst this close throws dirt at him: the arm comes up across his face (EST)
    shieldS: .3,                   // ...if it startles him this much: a steady man used to it keeps his hands on his gun (EST)
    shieldSure: 5,                 // kPa: this close the dirt is on him, and every man covers his face however used to it (EST)
    arm: [1, .3],                  // s: the arm held up while the dirt comes down, and lowered (EST)
    sound: 343, lag: .05,          // m/s: the noise's way to him; s: the reflex's own latency after it arrives (EST)
    stats: { blasts: 0, cracks: 0, startles: 0, shields: 0, blinked: 0 },
  });
  { const L = S.livingSwitches || (S.livingSwitches = []); if (!L.includes('reflexModel')) L.push('reflexModel'); }
  const on = () => ST.on === true;

  /* how used to it he is now: what is left of what earlier startles left */
  function habit(sim     , u     )         {
    const h = u._stH || 0;
    if (!h) return 0;
    return h * DM.exp(-(sim.time - (u._stHt || 0)) / ST.habit.tau);
  }
  /* every field this file hangs on a man, declared where men are made (soldier-shape.ts), so they keep one layout; the
     first startle of a battle split them until 7.315 (test-layout-7402) */
  if (S.soldierShape) S.soldierShape.fields.push('_stG', '_stB', '_stX', '_stXt', 'startle', '_blinkFrom', '_blinkUntil', '_stH', '_stHt', '_stSide');
  function fnv(s        )         { let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  const personOf = (sim     , u     ) => u.person || (sim.ensurePerson ? sim.ensurePerson(u) : null);
  /* (2 Dec) his own sensitivity: from his name, a lognormal about 1 (most men near or under it, a long tail of jumpy ones) */
  function sensOf(sim     , u     )         {
    if (u._stG != null) return u._stG;
    const p = personOf(sim, u), k = String(p && (p.nameKey ?? p.name) || u.name || u.id);
    const a = (fnv(k + ':startle') % 1000000 + .5) / 1000000, b = (fnv(k + ':startle:2') % 1000000 + .5) / 1000000;
    const z = DM.sqrt(-2 * DM.ln(a)) * DM.cos(2 * Math.PI * b);
    return u._stG = clamp(DM.exp(ST.sens.sd * z), ST.sens.lo, ST.sens.hi);
  }
  /* (2 Dec) what his training taught him before he came: never forgotten */
  function taughtOf(sim     , u     )         {
    if (u._stB != null) return u._stB;
    const p = personOf(sim, u), tr = p && p.training != null ? p.training : u.civilian || u.townPerson ? .05 : .5;
    return u._stB = ST.hard.trained * clamp(tr, 0, 1);
  }
  /* (2 Dec) the long memory of this fight: what is left of what the bursts and cracks he has heard taught him */
  function foughtOf(sim     , u     )         {
    const x = u._stX || 0;
    return x ? x * DM.exp(-(sim.time - (u._stXt || 0)) / ST.hard.tau) : 0;
  }
  function learn(sim     , u     , e        )       {
    if (!(e > 0)) return;
    u._stX = Math.min(1, foughtOf(sim, u) + ST.hard.add * e); u._stXt = sim.time;
  }
  /* (2 Dec) how used to it he is: the short memory, the long one and his training together */
  function used(sim     , u     )         {
    const a = Math.min(ST.habit.most, habit(sim, u));
    return Math.min(ST.habit.most, 1 - (1 - a) * (1 - taughtOf(sim, u)) * (1 - foughtOf(sim, u)));
  }
  /* the man's own share: his sensitivity, steady, frightened (how used to it he is has already moved s0) */
  function strength(sim     , u     , s0        )         {
    if (!(s0 > 0)) return 0;
    const steady = sim.skill ? clamp(((sim.ensurePerson && sim.ensurePerson(u) && sim.ensurePerson(u).traits && sim.ensurePerson(u).traits.composure) ?? .5) * .5 + sim.skill(u, 'discipline') * .5, 0, 1) : .5;
    return clamp(s0 * sensOf(sim, u) * (1 - ST.vet * steady) * (1 + ST.fear * clamp(u.suppression || 0, 0, 1)), 0, 1);
  }
  /* a man: nothing in a frame or a hound flinches (machines.js), nor one of the infected (zbody.js) */
  function able(u     )          {
    return !!u && u.alive !== false && !u.dead && !u.vehicle && !u.zombie && !u.mech && !u.incapacitated && !u.isRow && !u.pw;
  }
  /* How far off a burst of its size is still loud enough to startle a fresh man (L0): where its open-field overpressure
     falls to L0's, found by halving, once a size (a man stood in the open; the battle's own blastEffectOn) */
  const REACH = new Map                (), PROBE      = { x: 0, y: 0, z: 0, posture: 'stand' }, AT      = { x: 0, y: 0, z: .3, blastScale: 1 };
  function reachOf(sim     , k        )         {
    const key = Math.round(k * 1000);
    const known = REACH.get(key);
    if (known != null) return known;
    AT.blastScale = k;
    let lo = 1, hi = 5000;
    for (let i = 0; i < 32; i++) {
      const mid = (lo + hi) / 2; PROBE.x = mid;
      const kPa = sim.blastEffectOn(PROBE, AT, false).overpressure;
      if (kPa > 0 && 20 * DM.log10(kPa * 1000 / 2e-5) > ST.db0) lo = mid; else hi = mid;
    }
    REACH.set(key, hi);
    return hi;
  }
  /* The startle itself: what it is, where it came from, and its marks on him. It begins when the noise reaches him (d m
     off at the speed of sound) and the reflex's own latency after that: the flash of a shell thirty metres off is seen a
     tenth of a second before he flinches. A weaker one does not cut short a stronger one still running. Dirt thrown at
     him: his forearm across his face while it comes down (the drawing's, ragdoll.js reflexPose), and he sees nothing
     past it and fires nothing until it is down. */
  function startle(sim     , u     , s        , sx        , sy        , kind        , shield         , d        )       {
    if (s < ST.least) return;
    const t = sim.time + d / ST.sound + ST.lag, cur = u.startle;
    /* the reflex's own refractory time: within a second of one, a second answers only if it is the stronger (a man under
       a burst flinches at its first rounds, not at every round of it); after that a weaker one does not cut short a
       stronger one still running */
    if (cur && t < cur.t0 + ST.refractory && cur.s >= s) return;
    if (cur && t < cur.t0 + cur.T && cur.s * Math.min(1, 1 - (t - cur.t0) / cur.T) >= s) return;
    const T = ST.dur[0] + ST.dur[1] * s, arm = shield ? ST.arm : null;
    u.startle = { t0: t, T, s, sx, sy, kind, shield: !!shield, arm };
    u._blinkFrom = t;
    u._blinkUntil = t + (arm ? arm[0] : ST.blink[0] + ST.blink[1] * s);
    /* a real flinch breaks his sight picture and he lays again; a weaker one is a blink, as a man blinks at his own
       rifle's report every round without losing his aim; his arm across his face, he lays again when it is down */
    if (u.aimReady != null && (s >= ST.aimS || arm)) u.aimReady = Math.max(u.aimReady, t + (arm ? Math.max(T, arm[0] + arm[1]) : T) + ST.reaim * s);
    u._stH = Math.min(ST.habit.most, habit(sim, u) + ST.habit.add * s); u._stHt = t;
    /* which way the head turns: from the side the noise came from */
    const a = DM.atan2(sy - u.y, sx - u.x), f = u.facing ?? u.angle ?? 0;
    let rel = a - f; while (rel > Math.PI) rel -= 2 * Math.PI; while (rel < -Math.PI) rel += 2 * Math.PI;
    u._stSide = rel >= 0 ? -1 : 1;
    (sim._startled || (sim._startled = new Set())).add(u);
    ST.stats.startles++; if (shield) ST.stats.shields++;
  }
  /* how far into it he is: up in 15% of it, held to half, let go over the rest */
  function env(sim     , u     )         {
    const st = u.startle;
    if (!st) return 0;
    const x = (sim.time - st.t0) / st.T;
    return x < 0 || x >= 1 ? 0 : x < .15 ? x / .15 : x < .5 ? 1 : 1 - (x - .5) / .5;
  }
  P.startleEnv = function (u     ) { return on() ? env(this, u) : 0; };

  /* ---- a burst: who heard it how loud ---- */
  const baseBlast = P.blast;
  P.blast = function (p     ) {
    if (!on() || !p || p.cosmetic || !this.blastEffectOn) return baseBlast.call(this, p);
    const reach = reachOf(this, clamp(p.blastScale || 1, .15, 6));
    const heard        = [];
    for (const u of this.units) {
      if (!able(u) || u.editorRemoved) continue;
      const dx = u.x - p.x, dy = u.y - p.y;
      if (dx * dx + dy * dy > reach * reach) continue;
      const e = this.blastEffectOn(u, p, false), kPa = e.overpressure;
      if (!(kPa > 0)) continue;
      const L = 20 * DM.log10(kPa * 1000 / 2e-5);
      heard.push([u, L, kPa, e.range]);
    }
    const r = baseBlast.call(this, p);
    ST.stats.blasts++;
    for (const [u, L, kPa, d] of heard) {
      if (!able(u)) continue;
      /* how used to it he is moves the level it must reach; then this one teaches him too */
      const s0 = clamp((L - ST.db0 - ST.habit.shift * used(this, u)) / ST.dbSpan, 0, 1);
      learn(this, u, clamp((L - ST.db0) / ST.dbSpan, 0, 1));
      const s = strength(this, u, s0);
      /* the arm: the startle's own, past 2.5 kPa, for a man startled enough; past 5 kPa the dirt comes down on him and
         covering his face is no reflex but what every man does (cinder-vids E2, R3: men long under fire, arms up) */
      startle(this, u, s, p.x, p.y, 'blast', kPa >= ST.shieldKpa && (s >= ST.shieldS || kPa >= ST.shieldSure), d);
    }
    return r;
  };
  /* ---- a crack: ballistics.js crackOn, the first time a round's crack reaches him ---- */
  P.startleCrack = function (u     , p     , d        ) {
    if (!on() || !able(u)) return;
    ST.stats.cracks++;
    const s0 = clamp(1 - d / (ST.crackR * (1 - ST.habit.crack * used(this, u))), 0, 1);
    learn(this, u, ST.hard.crack * clamp(1 - d / (2 * ST.crackR), 0, 1));
    const sx = p.x - (p.vx || 0) * .05, sy = p.y - (p.vy || 0) * .05;   // from where it came past him
    startle(this, u, strength(this, u, s0), sx, sy, 'crack', false, d);
  };

  /* ---- his eyes shut (or his forearm across them) ---- */
  const ZERO = { rate: 0, range: 0 };
  const blind = (sim     , u     ) => on() && !!u && sim.time < (u._blinkUntil || 0) && sim.time >= (u._blinkFrom || 0);
  const baseEye = P.eyeWeight, baseAsks = P.eyeAsksLight;
  if (baseEye) P.eyeWeight = function (u     , v     , distance        ) {
    if (blind(this, u)) { ST.stats.blinked++; return ZERO; }
    return baseEye.call(this, u, v, distance);
  };
  if (baseAsks) P.eyeAsksLight = function (u     , v     , distance        ) {
    if (blind(this, u)) return false;
    return baseAsks.call(this, u, v, distance);
  };
  /* ---- his stride falters ---- */
  const baseMove = P.movementFactor;
  if (baseMove) P.movementFactor = function (u     ) {
    const f = baseMove.call(this, u);
    if (!on() || !u || !u.startle) return f;
    const e = env(this, u);
    return e > 0 ? f * (1 - ST.stride * u.startle.s * e) : f;
  };
  /* ---- his head turned from it, after the head's own turning in the step ---- */
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'startle.head',
    reads: ['units.startle', 'units.facing'], writes: ['units.head'],
    phase: 'end',
    when: (sim     ) => on() && !!(sim._startled && sim._startled.size),
    run(sim     ) {
      for (const u of sim._startled) {
        const st = u.startle;
        if (!st || sim.time >= st.t0 + st.T || !able(u)) { sim._startled.delete(u); continue; }
        const e = env(sim, u);
        if (!(e > 0)) continue;                     // the noise is still on its way to him
        const away = (u.facing ?? u.head ?? 0) + u._stSide * ST.head * u.startle.s * e;
        let dh = away - (u.head ?? away); while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI;
        u.head = (u.head ?? away) + dh * e;
        u._hx = DM.cos(u.head); u._hy = DM.sin(u.head);
      }
    },
  });
  root.CinderStartle = { model: ST, env: (sim     , u     ) => env(sim, u), strength, habit, used, sensOf, taughtOf, foughtOf };
})(typeof globalThis !== 'undefined' ? globalThis : this);

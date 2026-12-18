/* GENERATED from src/juggle.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Each hand (the juggler) — a man's own two hands (grips.ts) keeping three things going, or more: a cascade.

   Shannon's juggling theorem, (F + D) H = (V + D) N: F a thing's time in the air, D the time a hand holds it (its dwell),
   V the time a hand is empty, H his hands (2), N the things. Each hand's beat is D + V and it throws once a beat, the two
   hands half a beat apart. From how high the throws go over the hand (h: F = 2 sqrt(2 h / g), caught at the height it
   left) and the share of the beat a hand holds a thing (the dwell ratio r = D / (D + V)), the beat follows:
       D + V = F / (N / H - r)
   (three things thrown 32 cm, r 0.7: F 0.51 s, the beat 0.64 s, a throw every 0.32 s).

   His hands do it with what they are (grips.ts): each a mass on an arm, driven toward where he wants it by the arm's
   muscles (5 Hz, critically damped), the thing's weight and swing on it. Each hand is sent along a path: it meets a thing
   at the outside of the pattern going down as the thing goes, carries it in, down and up again, and opens at the inside
   moving as the throw must go (to the other hand's outside, F later); empty, it goes back out to meet the next. Each
   piece is a cubic in time, set by where the hand is and how fast at its two ends. The throws are his hands' own (let go,
   a thing goes as the hand left it) and so are the catches (an open hand takes what comes into its palm); a thing in a
   hand that is already full, or that comes nowhere near a hand, falls.

   HIS SKILL is in what he sends his hands to do. A hand sent after a place that moves reaches it late by the place's
   own acceleration over the muscles' stiffness (a / w^2, w = 2 pi 5 Hz: a place speeding up at 30 m/s^2 is followed
   3 cm behind), and late by more for the weight in it. A novice sends his hands where the thing is to be, as fast as it
   is to go; they are late at the throw and slow, and the thing goes short. A juggler sends them ahead by what his arm
   will lose on the way, the acceleration over w^2, and the weight in the hand on top:
       aim = x + ((1 + m/M) a + (m/M) g) / w^2      (m the thing, M his hand's share of his arm)
   which is exact (the hand's own law run backwards: F = M (w^2 (aim - x) + 2 z w (v - v)) = (M + m) a + m g). His
   hands ask it of the moment, each substep (grips.ts X.path), the throw's within the step. His skill k, 0 to 1, is how much
   of that he puts in, and how much of the miss he sees coming he goes to meet: a thing past the top of its flight (by
   JM.see: a man's time to answer what he sees) is going to come down where it will, and he moves his hand by k of the
   way to where it will be when his hand is to take it. Nothing is drawn by chance: a throw that goes wrong went wrong
   by what his hands did, and a drop is a thing that came down where no open hand was.

   S.juggleModel.on false: nobody juggles. EST unless a source is named. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const GM = S.gripsModel, TB = S.throwModel, TH = S.thingsModel;
  if (!GM || !TB || !TH) return;
  const sqrt = Math.sqrt, max = Math.max, min = Math.min;

  const JM      = S.juggleModel = {
    on: true,
    /* m: how far each hand dips under the pattern's line between a catch and its throw (EST: a forearm's swing from the
       elbow). Turning a thing's fall at v into its throw at v in the dwell D dips the hand v D / 4; a juggler keeps that
       and the beat follows from it, quicker and higher for more: T = sqrt(8 dip / (g r (N/2 - r))) (three: 0.66 s and
       34 cm, four 0.57 s and 90 cm, five 0.50 s and 1.2 m) */
    dip: 0.3,
    r: 0.7,        // the dwell ratio: the share of each hand's beat it holds a thing (EST: jugglers hold 2/3 to 3/4 of it)
    rMore: 0.5,    // and with four or more (EST: quicker hands, shorter holds)
    wide: 0.2,     // m: each hand meets a thing this far out from his middle
    wideF: 0.28,   // m: and in a fountain (each hand's to itself: up the inside, down the outside, clear of the next up)
    inner: 0.08,   // m: and throws from this far
    ahead: 0.36,   // m: the pattern before his eye, level
    below: 0.35,   // m: and under it (the dip's bottom in his reach)
    open: 0.55,    // the share of an empty hand's time before it opens for the next (the thing just thrown well clear)
    see: 0.15,     // s: past the top of its flight by this, a thing coming down is seen for where it will be (EST: a reaction)
    lost: 0.35,    // m: a thing this far under the hands' line, in neither hand, is down
    stats: { started: 0, throws: 0, catches: 0, drops: 0 },
  };

  /* ---- the plan: where each hand is to be, and how fast, and how that changes ----------------------------------------- */
  /* a cubic in time between two places and speeds: place, speed, acceleration and jerk at u (0 to 1) of a piece L long */
  function herm(u        , L        , p0        , v0        , p1        , v1        )           {
    const m0 = v0 * L, m1 = v1 * L, u2 = u * u, u3 = u2 * u;
    const p = (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * p1 + (u3 - u2) * m1;
    const d = (6 * u2 - 6 * u) * p0 + (3 * u2 - 4 * u + 1) * m0 + (-6 * u2 + 6 * u) * p1 + (3 * u2 - 2 * u) * m1;
    const dd = (12 * u - 6) * p0 + (6 * u - 4) * m0 + (-12 * u + 6) * p1 + (6 * u - 2) * m1;
    const ddd = 12 * p0 + 6 * m0 - 12 * p1 + 6 * m1;
    return [p, d / L, dd / (L * L), ddd / (L * L * L)];
  }
  /* Hand s (1 his right, -1 his left) at tau (s since the start): across him (x, his right) and up (z) from the pattern's
     line, its speed, acceleration and jerk, whether it is holding (its dwell), and when it last threw (tau) */
  function plan(J     , s        , tau        )      {
    const T = J.T, V = J.V, D = J.D, F = J.F, g = TH.g;
    const th = tau - (s > 0 ? 0 : T / 2), m = th - Math.floor(th / T) * T;
    /* an odd number crosses (the cascade: each throw to the other hand), an even one does not (the fountain: each hand's
       to itself, as two with half each) */
    const xt = s * J.inner, xc = s * J.wide, vxo = J.cross ? -s * (J.wide + J.inner) / F : s * (J.wide - J.inner) / F, vzo = g * F / 2;
    const vin = J.cross ? -vxo : vxo;
    let x          , z          , dwell         , u        ;
    if (m < V) { dwell = false; u = m / V; x = herm(u, V, xt, vxo, xc, vin); z = herm(u, V, 0, vzo, 0, -vzo); }
    else { dwell = true; u = (m - V) / D; x = herm(u, D, xc, vin, xt, vxo); z = herm(u, D, 0, -vzo, 0, vzo); }
    return { x: x[0], z: z[0], vx: x[1], vz: z[1], ax: x[2], az: z[2], jx: x[3], jz: z[3], dwell, u, m, threw: tau - m };
  }
  /* the pattern's place in the world: O its middle, lat his right, level */
  const world = (J     , x        , z        ) => [J.O[0] + J.lat[0] * x, J.O[1] + J.lat[1] * x, J.O[2] + z];
  /* Where hand s is to be at a moment, and how fast (grips.ts X.path): the plan, led by k of what his arm loses on the way
     (its acceleration and the weight in it), and moved toward a thing he sees coming somewhere else (J.off, each step) */
  function pathOf(J     , G     , X     , s        )                        {
    const w = 2 * Math.PI * TB.hold.f, w2 = w * w, g = TH.g;
    return (time        ) => {
      const pl = plan(J, s, time - J.t0), k = J.k, mu = X.t ? X.t.m / G.m : 0;
      const p = world(J, pl.x + k * (1 + mu) * pl.ax / w2, pl.z + k * ((1 + mu) * pl.az + mu * g) / w2);
      const off = J.off[s], fade = pl.dwell ? max(0, 1 - 3 * pl.u) : 1;
      return { p: [p[0] + off[0] * fade, p[1] + off[1] * fade, p[2] + off[2] * fade], v: [J.lat[0] * pl.vx, J.lat[1] * pl.vx, pl.vz] };
    };
  }

  /* ---- the start: as if it had always been going ---------------------------------------------------------------------- */
  /* His hands his own and the things in them and in the air where they would be: the throws k = 0, -1, ... -(N - 1) half a
     beat apart, his right throwing the even ones; a thing thrown less than F ago is in the air, the rest in the other
     hand, as far into its dwell as it is now. o: { h (m), r, skill (0 to 1: else his weapon handling, his hands' own
     training, the nearest the battle keeps) }. -> the juggle, or null */
  P.juggleStart = function (           u     , things       , o      )      {
    if (!JM.on || !GM.on || !u || !u.alive || !things || things.length < 2) return null;
    o = o || {};
    const N = things.length, r = o.r || (N > 3 ? JM.rMore : JM.r);
    if (N / 2 <= r) return null;
    const T0 = sqrt(8 * JM.dip / (TH.g * r * (N / 2 - r))), h = o.h || TH.g * (T0 * (N / 2 - r)) ** 2 / 8, F = 2 * sqrt(2 * h / TH.g);
    const T = F / (N / 2 - r), D = r * T, V = T - D;
    const G = GM.handsOf(this, u), per = this.ensurePerson ? this.ensurePerson(u) : u.person;
    const k = o.skill != null ? o.skill : per && per.skills && per.skills.handling != null ? per.skills.handling : 0.5;
    for (const X of [G.L, G.R]) { GM.letGo(this, X); X.letAt = null; }
    /* told how skilled he is (a trial): his hands as steady as that (grips.ts GM.shake) */
    if (o.skill != null) G.shake = GM.shake * (1 - 0.7 * max(0, min(1, o.skill)));
    /* before him: the way his body faces (his look wanders; his pattern stays where his hands are) */
    const V0 = GM.viewOf(this, u, G), own = !!(G.view && G.view.t != null && (this.time || 0) - G.view.t < 0.5);
    const yaw = own || typeof u.facing !== 'number' ? V0.yaw : u.facing, lf = [Math.cos(yaw), Math.sin(yaw), 0];
    const J      = {
      t0: this.time || 0, N, cross: N % 2 === 1, T, D, V, F, h, r, k: max(0, min(1, k)), wide: N % 2 === 1 ? JM.wide : JM.wideF, inner: JM.inner,
      O0: [V0.x + lf[0] * JM.ahead, V0.y + lf[1] * JM.ahead, V0.z - JM.below], x0: u.x, y0: u.y, O: null       ,
      lat: [-lf[1], lf[0], 0], things: things.slice(), off: { 1: [0, 0, 0], '-1': [0, 0, 0] }, throws: 0, catches: 0, down: null       , log: []         ,
    };
    J.O = J.O0.slice();
    G.jug = J;
    const g = TH.g;
    /* each hand where its plan has it, moving as it does */
    for (const s of [1, -1]) {
      const X = s > 0 ? G.R : G.L, pl = plan(J, s, 0);
      X.p = world(J, pl.x, pl.z); X.v = [J.lat[0] * pl.vx, J.lat[1] * pl.vx, pl.vz]; X.want = false; X.at3 = null; X.loc = null;
      X.path = pathOf(J, G, X, s);
    }
    for (let i = 0; i < N; i++) {
      const kk = -i, s = kk % 2 === 0 ? 1 : -1, since = -kk * T / 2, t = things[i];
      if (!t) continue;
      if (i === 0 || since < F) {
        /* in the air, from where hand s threw it */
        const xt = s * J.inner, vxo = J.cross ? -s * (J.wide + J.inner) / F : s * (J.wide - J.inner) / F, vzo = g * F / 2;
        const p = world(J, xt + vxo * since, vzo * since - g * since * since / 2);
        t.px = p[0]; t.py = p[1]; t.pz = p[2];
        t.vx = J.lat[0] * vxo; t.vy = J.lat[1] * vxo; t.vz = vzo - g * since; t.wx = t.wy = t.wz = 0;
        t.asleep = false; t.still = 0;
        /* the hand that threw it has only just let it go (it does not close on it again: grips.ts) */
        const Xs = s > 0 ? G.R : G.L;
        if (i === 0 || since < GM.close * 1.5) { Xs.lastLet = t; Xs.letT = (this.time || 0) - since; t.thrownBy = u; t.thrownUntil = (this.time || 0) + 0.4 - since; }
      } else {
        /* in the hand it came down to (the other, crossing; its own, not) */
        const X = (s > 0) === J.cross ? G.L : G.R;
        t.px = X.p[0]; t.py = X.p[1]; t.pz = X.p[2]; t.vx = X.v[0]; t.vy = X.v[1]; t.vz = X.v[2]; t.wx = t.wy = t.wz = 0;
        t.asleep = false; t.still = 0;
        if (TH.api && TH.api.wake) TH.api.wake(this, t);
        const H = GM.holdOn(t, X.p);
        if (H) { X.want = true; GM.take(this, u, X, t, H); }
      }
    }
    (this._jugglers || (this._jugglers = new Set())).add(u);
    JM.stats.started++;
    return J;
  };
  /* His hands put down what they juggle (let go: it falls) and are his own still, at rest */
  P.juggleStop = function (           u     )       {
    const G = u && u.ownHands;
    if (this._jugglers) this._jugglers.delete(u);
    if (!G || !G.jug) return;
    G.jug = null;
    for (const X of [G.L, G.R]) { X.letAt = null; X.want = false; X.at3 = null; X.path = null; X.loc = [0.35, 0.16 * X.side, -0.45]; }
  };
  P.juggleState = function (           u     )      {
    const J = u && u.ownHands && u.ownHands.jug;
    return J ? { N: J.N, T: J.T, D: J.D, V: J.V, F: J.F, k: J.k, throws: J.throws, catches: J.catches, down: J.down, t: (this.time || 0) - J.t0 } : null;
  };

  /* ---- each step, before his hands move: where each is to go, and whether it holds ---------------------------------------- */
  function juggleStep(sim     , dt        )       {
    if (!sim._jugglers || !sim._jugglers.size) return;
    const g = TH.g;
    for (const u of sim._jugglers) {
      const G = u.ownHands, J = G && G.jug;
      if (!J || !(u.alive || u.inBed)) { P.juggleStop.call(sim, u); continue; }
      J.O = [J.O0[0] + u.x - J.x0, J.O0[1] + u.y - J.y0, J.O0[2]];
      const tau = (sim.time || 0) - J.t0;
      /* a thing down: in neither hand, under the hands' line, or gone */
      let down      = null;
      for (const t of J.things) if (sim.things.indexOf(t) < 0 || !t.gripped && t.pz < J.O[2] - JM.lost) { down = t; break; }
      if (down) {
        J.down = { t: tau, throws: J.throws, catches: J.catches, what: down.label || down.kind };
        JM.stats.drops++;
        if (sim.log) sim.log('HANDS', (u.name || 'He') + ' drops one after ' + J.catches + ' catches (' + tau.toFixed(1) + ' s).');
        P.juggleStop.call(sim, u);
        G.lastJuggle = J;
        continue;
      }
      for (const s of [1, -1]) {
        const X = s > 0 ? G.R : G.L, pl = plan(J, s, tau), held = X.t && J.things.indexOf(X.t) >= 0;
        /* caught since the last step */
        if (held && X.jugHeld !== X.t) { J.catches++; JM.stats.catches++; }
        X.jugHeld = held ? X.t : null;
        /* a throw in this step: let go at its moment, within the step (grips.ts gripForce, at the substep) */
        const throwAt = J.t0 + pl.threw;
        if (!pl.dwell && pl.m < dt + 1e-9 && held) {
          X.letAt = throwAt; X.want = true;
          J.throws++; JM.stats.throws++;
          if (J.log.length < 400) J.log.push({ t: pl.threw, s, x: pl.x, z: pl.z });
        } else X.want = pl.dwell || pl.m > JM.open * J.V;
        /* where the thing coming to it will be when it is to take it, once he sees it coming down: k of the way there (pathOf) */
        const off = J.off[s];
        if (!pl.dwell) {
          /* the things are where they were at the step's start (they move after his hands are set: grips.ts, then
             things.ts); counted from there, or he reaches for where a thing will be a step after he is to take it */
          const tc = J.t0 + pl.threw + J.V, d = max(0, tc - ((sim.time || 0) - dt)), cw = world(J, s * J.wide, 0);
          let best                  = null, bd = Infinity;
          for (const t of J.things) {
            if (t.gripped) continue;
            if ((t.vx * J.lat[0] + t.vy * J.lat[1]) * s <= 0 || t.vz > -g * JM.see) continue;
            const q = [t.px + t.vx * d - cw[0], t.py + t.vy * d - cw[1], t.pz + t.vz * d - g * d * d / 2 - cw[2]], e = q[0] * q[0] + q[1] * q[1] + q[2] * q[2];
            if (e < bd) { bd = e; best = q; }
          }
          if (best) { const k = J.k; off[0] = k * best[0]; off[1] = k * best[1]; off[2] = k * best[2]; }
        } else if (pl.u > 1 / 3) { off[0] = off[1] = off[2] = 0; }
      }
    }
  }
  JM.step = juggleStep;
  JM.plan = plan;
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'juggle',
    reads: ['things', 'men'], writes: ['men'],
    phase: 'end', before: ['grips'],
    when: (sim     ) => JM.on && !!(sim._jugglers && sim._jugglers.size),
    run(sim     , dt        ) { juggleStep(sim, dt); },
  });
})(typeof window !== 'undefined' ? window : globalThis);

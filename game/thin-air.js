/* GENERATED from src/thin-air.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Thin air (Long way down 7.358): what the height does to a man breathing the air there.

   A man breathing the air at a height has as long as that air gives him before he is no longer any use to himself
   (his time of useful consciousness), and not much longer before he is out. Here that is a dose: each second at a
   height is that second's share of the time there, so a man who climbs into thinner air uses what is left of his time
   faster, and one who comes down out of it uses it slower. Past a whole dose he is out, as the cold puts a man out
   (cold.ts): incapacitated while it lasts, held out while it is still over the waking mark. Below the height where
   the air no longer runs short the dose clears with his breathing, over a minute or so. Oxygen from a mask stops the
   dose for as long as its bottle lasts.

   The times are the published table for a man at rest (the FAA's: 18,000 ft 20 to 30 minutes, 22,000 ft 10, 25,000 ft
   3 to 5, 28,000 ft 2.5 to 3, 30,000 ft 1 to 2, 35,000 ft half a minute to a minute, 40,000 ft 15 to 20 seconds), the
   middle of each, with the dose's rate taken between them on the logarithm of the time. A man working breathes harder
   and has less of it (work). Heights are above mean sea level: the battle's datum's height is added (sim.datumASL).
   The battle's men who go that high are its jumpers (paratroopers.ts); anything else that takes a man up there can
   call P.thinAir each step with his height. */
(function (root     ) {
  const S = root.CinderSim && root.CinderSim.Simulation, P = S && S.prototype;
  if (!P) return;
  const TA      = S.thinAirModel = {
    on: true,
    /* [m above mean sea level, s of useful consciousness]: none to speak of below the first */
    tuc: [[3048, 0], [5486, 1500], [6706, 600], [7620, 240], [8534, 165], [9144, 90], [10668, 45], [12192, 17.5]],
    out: 1.3,                  // the dose at which he is out (his useful time is a dose of one)
    wake: 1.0,                 // and the dose he comes round below
    clear: 3048,               // m: below this the dose clears...
    tau: 60,                   // ...by two thirds in this many seconds
    work: 1.5,                 // how much faster a man working uses his time
    bottle: 1800,              // s a jumper's bail-out bottle gives him (EST: half an hour at the flow it is set to)
    stats: { out: 0 },
  };
  /* his time of useful consciousness at a height (s; Infinity where the air does not run short) */
  function tucAt(h        )         {
    const T = TA.tuc;
    if (h <= T[0][0]) return Infinity;
    if (h <= T[1][0]) {
      /* from nothing at the first height to the table's first time: the rate grows from nought as the height does */
      const s = (h - T[0][0]) / (T[1][0] - T[0][0]);
      return T[1][1] / Math.max(1e-6, s);
    }
    for (let i = 1; i < T.length - 1; i++) {
      if (h <= T[i + 1][0]) {
        const s = (h - T[i][0]) / (T[i + 1][0] - T[i][0]);
        return Math.exp(Math.log(T[i][1]) + s * (Math.log(T[i + 1][1]) - Math.log(T[i][1])));
      }
    }
    return T[T.length - 1][1];
  }
  /* A man at a height above mean sea level (m) for dt (s), working or not: his dose, and him out or awake by it.
     Returns the dose. */
  P.thinAir = function (           u     , hASL        , dt        , working          )         {
    if (!TA.on || !u || u.dead) return 0;
    const O = u.oxygen, on = !!(O && O.left > 0);
    if (on) O.left = Math.max(0, O.left - dt);
    let d = u.hypoxia || 0;
    if (!on && hASL > TA.clear) d += dt / tucAt(hASL) * (working ? TA.work : 1);
    else if (d > 0) d *= Math.exp(-dt / TA.tau);
    if (d < 1e-5) d = 0;
    u.hypoxia = d;
    const I = this.injuryOf ? this.injuryOf(u) : u.injury, why = 'unconscious: hypoxia';
    if (I) {
      if (d >= TA.out) {
        if (!I.out || I.out.why !== why) { I.out = { until: this.time + 2, why, hard: .2, from: this.time }; TA.stats.out++; }
        else I.out.until = this.time + 2;
        if (!u.incapacitated && this.incapacitate) this.incapacitate(u, false, why);
      } else if (I.out && I.out.why === why && d > TA.wake) I.out.until = this.time + 2;
    }
    return d;
  };
  /* how long a man has at a height before he is no use (s), for whoever plans one there */
  P.thinAirTime = function (           hASL        )         { return tucAt(hASL); };
  S.thinAirAt = tucAt;
})(typeof globalThis !== 'undefined' ? globalThis : this);

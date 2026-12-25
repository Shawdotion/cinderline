/* GENERATED from src/throw-hands.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Small things in the hand: a throw from the right hand, the left or both, at a thing that may move.

   throwing.ts is the battle's one throw: a man's body as a chain of parts, moved by his muscles, and what leaves his hand is
   what that motion gave it. It was made for a right-handed man throwing at a place on the ground, from the stance the throw
   begins in. This file asks the same chain for four things more: his other hand, a small thing in both hands, a throw at
   something that will have moved by the time the thing arrives, and a throw made in a hurry from wherever his hand is.

     THE LEFT HAND    is the right hand's throw seen in a mirror: his other side to the target, every place and every speed
                      carried over. A turn is not carried over, for a mirror reverses it: it is read off how the two axes of
                      the hand, carried over, go round. It is not as good a throw. Eleven handball players threw at 21.5 m/s
                      with the arm they throw with and 16.1 with the other, 0.75 of it, and took 0.178 s over the drive against
                      0.145, 1.23 times as long (van den Tillaar and Ettema 2006, 2009). One figure gives both: every joint does
                      the same movement at f of the speed. The movement then takes 1/f of the time, and a movement made in 1/f
                      of the time needs f^2 of the torque: so f^2 of the strength and f of the quickness at every joint (B.part,
                      throwing.ts). f = 0.78 gives 0.75 to 0.80 of the speed over five things from a baseball to a crate's
                      handle, and 1.21 to 1.25 times the time. Its moment of letting go is less sure: the fingers of the arm he
                      throws with open inside 9.3 ms (nineteen throws in twenty), the other's inside 22.5 ms (Hore and others
                      1996), which is a spread of 2.4 and 5.7 ms, so 5.2 ms of the other hand's own.
                      The battle does not say which hand a man writes with: every man here throws with his right.
     BOTH HANDS       throwing.ts's two-handed throws from over his head and from his chest were made for sacks and boxes. A
                      pistol goes at 8.8 m/s at the most from the first, a second after the order, and at 4.6 from the second. A football's
                      throw-in leaves a standing man at some 13 to 14 m/s. The way here (over2) is the throw-in's: the elbows
                      bent behind his head, the trunk first, then the arms, then the elbows, then the wrists.
     IN A HURRY       (snap, snap2) no stride and no lay-back: his hand goes by the shortest way to beside his ear (or his
                      forehead, both) and throws from there, his feet where they are, or walking. Slower, and sooner.
     FROM WHERE HIS HAND IS   the thing goes on from where it is, as it is turned, at the speed it has. The chain's
                      own way for the hand, g, is joined to it over the wind-up T (x = t / T):
                          p = g + (p0 - g0) (1 - m) + v0 T k      m = 10x^3 - 15x^4 + 6x^5,   k = x - 6x^3 + 8x^4 - 3x^5
                      (the least-jerk ways out of a place and out of a speed: Flash and Hogan 1985), and its turn the same.
                      What he holds it by stays where he holds it: a pistol by its grip leaves a little faster than the hand
                      goes, its middle being further out: v = v_hand + w x r.
     WHEN HE LETS GO  as his hand comes nearest to going the way he means the thing to go, across as well as up, a little early or
                      late by his fingers' own spread. An overarm hand's way swings round by a degree every millisecond there, a
                      snap's by 1.3, and both hands' tips over as fast. That is most of what spreads his throws; the rest is his
                      aim, and his muscles giving a little more or less than he meant. A check on it: at 7 m a very practised man
                      (0.9) here is spread by 0.38 m across and 0.12 up and down with his right, by 0.60 and 0.15 with his left;
                      the handball players by about 0.28 and 0.28, and 0.50 and 0.50 (read off their figure): as much in all,
                      theirs rounder.
     WHERE TO THROW   He throws at where it will be. For a thing seen from his hand at D when it leaves him, gone on at V, he
                      wants the soonest moment t at which the speed that takes his own thing there is the speed his arm gives:
                          | (D + V t) / t . (e^kL - 1) / kL + g t / 2 |  =  v        L = | D + V t |
                      the first part the way there against the air's drag (k, a metre: things.ts's own law), the second what
                      it falls on the way. Then twice corrected by flying it through the battle's own air.
                      What he goes by is what he judges. His eye gives him which way it is, how that turns and how fast it grows;
                      how far off it is he judges (fall-of-shot.ts range), and the rest goes by that: a man who takes it for a
                      fifth nearer than it is takes it for a fifth slower too. On top of that he is out in its speed by his practice
                      at leading (fall-of-shot.ts lead), and in his own arm by his practice at throwing (throwing.ts belief).
                      Each is one error a throw, not a new one every moment. One that will be on him before his hand opens, or by
                      him before what he throws can meet it, he does not turn after: he throws it in the face.
                      `lead: false` throws at where it is now (the player leads with his own eye); 'loft' at where it is now, but
                      no higher than where they will meet asks for.
     FOLLOWING IT     He goes on turning to it and leaning to its height through the throw, until 0.12 s before his fingers open:
                      what he sees later than that comes too late for his hand (EST: a quick eye-to-hand correction
                      takes 0.1 to 0.16 s). His body turns about his feet and leans at the hips, the whole
                      throw with it, so its speed and its shape stay the chain's. The way he turns is the first turn laid out
                      over his wind-up by the same least-jerk way, and on top of it a follower with a place and a rate of its own, carried
                      from step to step. It goes with the aim at the rate the aim goes, no quicker than he can turn (6.5 rad/s), and what it is
                      off by dies away as a weight on a well damped spring comes to rest:
                          e'' + 2 w e' + w^2 e = 0       e how far it is from the aim, w = 2 pi 3 a second
                      so a drone that jinks, or a player's look flicked aside, bends his throw and never jerks it.
     HIS HANDS        handsAt gives both hands through the whole throw, the free one too: out toward the target, in to his chest
                      as the throw comes through, and back before him. A man whose hands are his own (grips.ts) has them moved
                      along these ways while the throw goes: they go faster than an arm pushing a hand about can follow (V0 12
                      m/s), so they are put there, and what he throws is what they carry.
     HELD BACK        (P.throwHold) his arm goes back and waits there, until he is told to throw: then only the drive is left, a quarter of a second from the word
                      to the thing leaving him and not three. The throw's clock stands still at the end of the wind-up, where nothing moves (the least-jerk way comes
                      to rest there and the chain starts from rest), and all that is told by it is moved on with the battle's; his turning and leaning after the mark
                      go on, each moment as if he were to throw now.
     FROM LOW DOWN    crouched, his hips are down on his heels: his legs carry him on with 0.4 of what they give a standing man, and
                      his hips turn 0.7 as well (EST: no figure was found for a crouched throw). Not from lying down.
     THE BATTLE'S MEN (men) a man with an FPV coming at him, warned of it, no cover by him, and nothing in his gun that he can get into it in time,
                      throws the gun at it and then jumps.

   Sources: R. van den Tillaar and G. Ettema, ISBS 2006, and Percept Mot Skills 109 (2009) 315; J. Hore and others, J Neurophysiol
   76 (1996) 3693; N. Linthorne and D. Everett, Sports Biomech 5 (2006) 243 (throw-ins). S.throwHandsModel.on false: P.throwFrom refuses,
   and every throw is throwing.ts's as it was. EST unless a source is named. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, TB = S.throwModel;
  if (!TB || !TB.api) return;
  const DM = root.CinderDMath, sin = DM.sin, cos = DM.cos, atan2 = DM.atan2, exp = DM.exp;
  const sqrt = Math.sqrt, abs = Math.abs, min = Math.min, max = Math.max, PI = Math.PI, H = Math.PI / 2;
  const clamp = (v        , a        , b        ) => v < a ? a : v > b ? b : v;
  const mj = TB.api.mj, N = TB.N, NAMES           = TB.NAMES, g9 = 9.81;
  const S_ = 0, YP = 2, YT = 3, FT = 4, RT = 5, AL = 6, BE = 7, GA = 8, KA = 9, WR = 10;

  const TF      = S.throwHandsModel = {
    on: true,
    share: 0.78,            // his other arm's part of every joint's speed (0.78 squared of its torque): 0.75 of the ball's speed (van den Tillaar and Ettema)
    late: 0.00523,          // s: the other hand's own spread in its moment of letting go, on top of the right's (Hore and others 1996)
    low: { s: 0.4, yp: 0.7, hip: 0.5 },           // crouched: how far his legs carry him on, how well his hips turn; his hips this high (m)
    wait: 0.12,             // s before his fingers open: the last he can do about what he sees
    rise: 0.5,              // s from bent over his front foot, his arm followed through, to upright again (EST: half a metre of his head's way, 1.9 m/s at most)
    lower: 0.4,             // s to stand as he stood again when he thinks better of it with his arm back (EST)
    slow: 0.15,             // s after they open: his arm, let go at 20 m/s, is down to 3 or 4 and can be sent anywhere else
    follow: 3,              // Hz: how quickly his body answers a mark that moves
    turn: 6.5,              // rad/s: the quickest he turns to it (a half turn in 0.9 s)
    lean: 0.5,              // rad: the most he leans the throw up or down
    walk: 1.2,              // m/s: the most he walks while he snaps one off
    least: 0.12,            // s: no wind-up is shorter than this
    first: 0.55,            // of a wind-up over his head, the part in which what he throws comes to where it goes up from
    out: 1.1,               // how far his elbows stand out to the sides in a throw from both hands, to how far they point ahead or up (1: 45 degrees)
    hurry: 0.85,            // s: with less than this before it is on him, as he takes it, he snaps the thing at it (a full throw leaves his right hand at 0.69 s, his left at 0.75)
    back: 0.3, backQuick: 0.2,                    // s: back to his stance after the follow-through
    twoMax: 8,              // kg: more than this is not thrown from over his head in a hurry (throwing.ts throws it as it did)
    near: 0.3,              // m: a thing no further from the hand than this is in reach of it
    stray: 0.2, force: 600, // m, N: further off its way than this it is knocked from his hands; the most his hold pulls it back with
    /* the battle's men with an FPV coming at them and nothing to shoot: more afraid than this and he does nothing but wait for it; this long to bring up a gun
       that he has just loaded (s, EST) */
    men: { on: true, fear: 1.1, raise: 0.4 },
    stats: { throws: 0, refused: 0, runs: 0, cached: 0, short: 0, men: 0, let: 0, knocked: 0 },
  };

  /* ---- the ways he throws a small thing ----------------------------------------------------------------------------------

     Written as throwing.ts's STYLES are (where his body begins, where the throw begins, which muscle when, his feet). The
     order and the moments were looked for on the chain itself, for the most speed with a way out that turns no
     faster at the release than the overarm throw's, from places a man's joints go to with ease. The standard man, a 0.95 kg
     pistol: over 17.2 m/s, snap 13.5, over2 11.0, snap2 8.7 (the drive 0.21, 0.16, 0.25 and 0.13 s). */
  const ST = TB.styles;
  const WAYS      = {
    /* one hand from beside his ear, his feet where they are: the trunk's turn, the arm across, the elbow, the wrist */
    snap: {
      hands: 1, pron: 0, rel: 'fall', el: 0.1, wind: 0.3, windKg: 0, follow: 0.25, slot: { at: 0.1, be: 0.35, rt: 0.6, ft: -0.6, fk: -0.9 },
      ready: { s: 0, e: -0.03, yp: 0, yt: 0, ft: 0.05, rt: 0, al: 1.4, be: 0.9, ga: 0, ka: 1.2, wr: 0 },
      set: { s: 0, e: -0.04, yp: -0.1, yt: -0.05, ft: 0.04, rt: 0.04, al: 0.25, be: 1.6, ga: 0.6, ka: 2.0, wr: -0.3 }, setV: { yp: 0.8 }, brace: 0,
      drive: [[YP, 1, 0, 1], [YT, 1, 0, 1], [FT, 1, 0.015, 0.6], [RT, -1, 0.015, 0.8], [AL, 1, 0.03, 1], [GA, -1, 0.06, 1], [KA, -1, 0.065, 1], [WR, 1, 0.115, 1]],
      end: { yp: 0.3, yt: 0.35, ft: 0.35, rt: -0.15, al: 1.7, be: 1.2, ga: -1.1, ka: 0.6, wr: 0.5 },
      feet: { back: [-0.08, -0.13], front0: [0.06, 0.12], front: [0.1, 0.12], stride: 0 }, lim: ST.over.lim,
    },
    /* both, from behind his head with a step: a footballer's throw-in */
    over2: {
      hands: 2, wrist: true, pron: -H, rel: 'fall', el: 0.2, wind: 0.46, windKg: 0.02, follow: 0.42,
      ready: { s: 0, e: -0.03, yp: 0, yt: 0, ft: 0.05, rt: 0, al: H, be: 0.7, ga: 0, ka: 1.9, wr: 0 },
      /* (behind the crown of his head and over the top of his pack, not down behind his neck: that far bent it went no faster, and his hands were in the pack) */
      set: { s: -0.1, e: -0.06, yp: 0, yt: 0, ft: -0.28, rt: 0, al: H, be: 3.05, ga: 0, ka: 1.8, wr: -0.45 }, setV: { s: 1.2 }, push: [0, 0.55], brace: 0.1,
      via: { ka: -0.6 },   // his elbows opened as his hands go by his face, so that they go up over his forehead (bent as they are at both ends, the shortest way back was through his head)
      drive: [[FT, 1, 0, 1], [BE, -1, 0.095, 1], [KA, -1, 0.12, 1], [WR, 1, 0.2, 0.6]],
      end: { s: 0.18, ft: 0.45, be: 0.9, ka: 0.3, wr: 0.4 },
      feet: { back: [-0.12, -0.14], front0: [-0.05, 0.13], front: [0.4, 0.13], stride: 0 }, lim: { ft: [-0.5, 1.1], be: [0, 3.3], ka: [0.02, 2.5], wr: [-0.5, 0.6] },
    },
    /* both, from over his forehead, his feet where they are */
    snap2: {
      hands: 2, wrist: true, pron: -H, rel: 'fall', el: 0.1, wind: 0.29, windKg: 0, least: 0.34, follow: 0.25,
      ready: { s: 0, e: -0.03, yp: 0, yt: 0, ft: 0.05, rt: 0, al: H, be: 0.9, ga: 0, ka: 1.3, wr: 0 },
      set: { s: 0, e: -0.04, yp: 0, yt: 0, ft: 0.05, rt: 0, al: H, be: 2.75, ga: 0, ka: 2.1, wr: -0.4 }, setV: {}, brace: 0, via: { ka: -0.4, be: -0.1 },
      drive: [[FT, 1, 0, 1], [BE, -1, 0, 1], [KA, -1, 0, 1], [WR, 1, 0.05, 0.6]],
      end: { ft: 0.35, be: 0.9, ka: 0.3, wr: 0.4 },
      feet: { back: [-0.12, -0.14], front0: [0.05, 0.13], front: [0.1, 0.13], stride: 0 }, lim: { ft: [-0.5, 1.1], be: [0, 3.3], ka: [0.02, 2.5], wr: [-0.5, 0.6] },
    },
  };
  for (const k in WAYS) { WAYS[k].name = k; ST[k] = WAYS[k]; }
  Object.assign(TB.words, { snap: 'snapped from beside his ear', over2: 'from behind his head in both hands', snap2: 'snapped from his forehead in both hands' });
  /* the angle to ask the chain for, to have the thing leave at th (rad): what each way gives against what it is asked, measured on
     the chain from -20 to 45 degrees; to the nearest tenth of a radian (each its own run of the chain), his lean the rest */
  const ASK      = { over: [0.1, 0.97, -0.3, 0.65], snap: [0.07, 0.93, -0.3, 0.8], over2: [0, 1, -0.3, 0.8], snap2: [0, 1, -0.3, 0.8] };
  /* over 0.3 rad half of what is more is his lean's: leaning back costs a throw no speed, and an arm thrown higher does (the overarm pistol 17.2 m/s
     at 0.3, 15.2 at 0.8) */
  const askFor = (way        , th        ) => { const a = ASK[way] || [0, 1, -0.3, 0.8], c = th > 0.3 ? 0.3 + (th - 0.3) / 2 : th; return Math.round(clamp((c + a[0]) / a[1], a[2], a[3]) * 10) / 10; };

  /* ---- small arithmetic: turns as quaternions (w, x, y, z), by the same formal rules as things.ts ------------------------- */
                     
  const qmul = (a          , b          ) => [
    a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
    a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
  const qconj = (a          ) => [a[0], -a[1], -a[2], -a[3]];
  const qnorm = (q          ) => { const n = sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]) || 1; return [q[0] / n, q[1] / n, q[2] / n, q[3] / n]; };
  const qrot = (q          , v    )     => {
    const w = q[0], x = q[1], y = q[2], z = q[3], tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
    return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx];
  };
  const cross = (a    , b    )     => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a    , b    ) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const len = (a    ) => sqrt(dot(a, a));
  const unit = (a    )     => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const wrap = (a        ) => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
  /* the turn whose first two axes are a and b (b made square to a), the third a x b */
  function qAxes(a    , b    )           {
    const X = unit(a), d = dot(X, b), Y = unit([b[0] - d * X[0], b[1] - d * X[1], b[2] - d * X[2]]), Z = cross(X, Y);
    const tr = X[0] + Y[1] + Z[2];
    if (tr > 0) { const s = sqrt(tr + 1) * 2; return qnorm([0.25 * s, (Y[2] - Z[1]) / s, (Z[0] - X[2]) / s, (X[1] - Y[0]) / s]); }
    if (X[0] > Y[1] && X[0] > Z[2]) { const s = sqrt(1 + X[0] - Y[1] - Z[2]) * 2; return qnorm([(Y[2] - Z[1]) / s, 0.25 * s, (Y[0] + X[1]) / s, (Z[0] + X[2]) / s]); }
    if (Y[1] > Z[2]) { const s = sqrt(1 + Y[1] - X[0] - Z[2]) * 2; return qnorm([(Z[0] - X[2]) / s, (Y[0] + X[1]) / s, 0.25 * s, (Z[1] + Y[2]) / s]); }
    const s = sqrt(1 + Z[2] - X[0] - Y[1]) * 2; return qnorm([(X[1] - Y[0]) / s, (Z[0] + X[2]) / s, (Z[1] + Y[2]) / s, 0.25 * s]);
  }
  /* part way from one turn to another, along the way their signs give (the caller settles the sign once, so it never flips on the way) */
  function slerp(a          , b          , k        )           {
    const d = clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], -1, 1);
    if (d > 0.9995) return qnorm([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k]);
    const th = DM.acos(d), sn = sin(th) || 1e-9, x = sin((1 - k) * th) / sn, y = sin(k * th) / sn;
    return qnorm([a[0] * x + b[0] * y, a[1] * x + b[1] * y, a[2] * x + b[2] * y, a[3] * x + b[3] * y]);
  }
  const near4 = (a          , b          ) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? [-a[0], -a[1], -a[2], -a[3]] : a;
  /* the least turn that brings unit a onto unit b */
  function qFrom(a    , b    )           {
    const d = dot(a, b);
    if (d < -0.9999) { const c = unit(cross(a, abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])); return [0, c[0], c[1], c[2]]; }
    const c = cross(a, b); return qnorm([1 + d, c[0], c[1], c[2]]);
  }

  /* ---- his body for it ------------------------------------------------------------------------------------------------------ */

  /* the same way from low down: his step is shorter (his legs still hold him up with all they have) */
  const LOWS      = {};
  const lowWay = (st     ) => LOWS[st.name] || (LOWS[st.name] = Object.assign({}, st, {
    set: Object.assign({}, st.set, { s: (st.set.s || 0) * TF.low.s }), setV: Object.assign({}, st.setV, { s: (st.setV && st.setV.s || 0) * TF.low.s }),
    push: st.push ? [st.push[0], st.push[1] * TF.low.s] : undefined,
  }));
  /* throwing.ts's body of him, with his other arm's share, and his hips' when he is low (each its own key: the chain is kept by it) */
  const BODIES = new Map             ();
  TF.bodyFor = function (sim     , u     , side        , two         , low         )      {
    const B = TB.chainBody(sim, u), off = !two && side < 0;
    if (!off && !low) return B;
    const key = B.key + (off ? '|other' : '') + (low ? '|low' : '');
    let C = BODIES.get(key);
    if (!C) {
      if (BODIES.size > 300) BODIES.clear();
      BODIES.set(key, C = Object.assign({}, B, { key, part: NAMES.map((n) => (off ? TF.share : 1) * (low && n === 'yp' ? TF.low.yp : 1)) }));
    }
    return C;
  };

  /* His hand for a set of his joints, in his own frame here: ahead, to his right, up; from the ground under his hips. The chain's own
     frame has his left for its y, and his other hand's throw is the mirror of it: so a place or a way (x, y, z) of the chain's is
     (x, -side y, z). A turn is not carried over at all (a mirror reverses it): it is read off how the hand's two axes, carried over, go
     round. -> into R at i: the hand 3 (what it holds by), its turn 4 (its fingers' way, its palm's, and square to both), his free shoulder 3, his chest 3 */
  const placed = (side        , v     ) => [v[0], -side * v[1], v[2]];
  const Q11 = new Float64Array(N), Q12 = new Float64Array(N), P59 = new Float64Array(60), KB      = {}, ROW = 13;
  function readAt(B     , st     , O     , q              , side        , R     , i        , near                 )           {
    TB.fk(B, st, O, q, P59, KB);
    const s = q[S_], g = placed(side, KB.obj), f = placed(side, st.hands === 2 ? KB.chest : KB.shL), c = placed(side, KB.chest);
    let Q = qAxes(placed(side, KB.handDir), placed(side, KB.palm)); if (near) Q = near4(Q, near);
    R[i] = g[0] - s; R[i + 1] = g[1]; R[i + 2] = g[2]; R[i + 3] = Q[0]; R[i + 4] = Q[1]; R[i + 5] = Q[2]; R[i + 6] = Q[3];
    R[i + 7] = f[0] - s; R[i + 8] = f[1]; R[i + 9] = f[2]; R[i + 10] = c[0] - s; R[i + 11] = c[1]; R[i + 12] = c[2];
    return Q;
  }
  /* The same, and how fast each of them goes, at the moment a run of the chain (r) lets go: from his joints there and their rates, a hair either side */
  function letsGo(r     , side        , near                 )      {
    const e = 1e-5, a = new Array(ROW), b = new Array(ROW), m = new Array(ROW), d = new Array(ROW), q = new Float64Array(N);
    q.set(r.qRel); const Q = readAt(r.B, r.style, r.O, q, side, m, 0, near);
    for (let j = 0; j < N; j++) q[j] = r.qRel[j] - e * r.qdRel[j]; readAt(r.B, r.style, r.O, q, side, a, 0, Q);
    for (let j = 0; j < N; j++) q[j] = r.qRel[j] + e * r.qdRel[j]; readAt(r.B, r.style, r.O, q, side, b, 0, Q);
    for (let i = 0; i < ROW; i++) d[i] = (b[i] - a[i]) / (2 * e);
    return { m, d };
  }
  /* What it gives him as he lets go: the hand's place p and speed v (against his hips), its turn S and how fast it turns w (w = 2 q' q*), his stride's place s and speed sd, and when */
  function atRelease(r     , side        )      {
    const { m, d } = letsGo(r, side, null), S = [m[3], m[4], m[5], m[6]], w = qmul([d[3], d[4], d[5], d[6]], qconj(S));
    return { p: [m[0], m[1], m[2]], v: [d[0], d[1], d[2]], w: [2 * w[1], 2 * w[2], 2 * w[3]], S, s: r.qRel[S_], sd: r.qdRel[S_], t: r.tRel, dir: [atan2(r.vRel[1], r.vRel[0]), r.elRel] };
  }
  /* his own throw as he knows it: the chain with no noise in it, kept */
  const KNOWN = new Map             ();
  function known(B     , st     , O     , el        , eps        , side        )      {
    const key = [st.name, B.key, O.m.toFixed(2), O.l.toFixed(2), O.w.toFixed(2), O.h.toFixed(2), Math.round(el * 20), eps.toFixed(2), side].join('|');
    let k = KNOWN.get(key);
    if (k) { TF.stats.cached++; return k; }
    if (KNOWN.size > 400) KNOWN.delete(KNOWN.keys().next().value          );
    TF.stats.runs++;
    KNOWN.set(key, k = atRelease(TB.run(B, st, O, { eps, el }), side));
    return k;
  }
  /* the thing's own middle as it goes, held at a0 (its own axes) and turned q in his hand (in his hand's frame): the hand's
     speed and what the hand's turn adds */
  function middleOf(k     , q          , a0    )      {
    const a = qrot(qmul(k.S, q), a0), r = [-a[0], -a[1], -a[2]], c = cross(k.w, r);
    return { p: [k.p[0] + r[0], k.p[1] + r[1], k.p[2] + r[2]], v: [k.v[0] + c[0], k.v[1] + c[1], k.v[2] + c[2]], w: k.w, s: k.s, sd: k.sd, t: k.t };
  }

  /* ---- where to throw it -------------------------------------------------------------------------------------------------------- */

  /* a metre's drag on a thing over 2 m/s, things.ts's law: half rho 1.05 A / m, A its mean face */
  const dragOf = (O     ) => 0.5 * 1.2 * 1.05 * DM.pow(O.l * O.w * O.h, 2 / 3) / max(0.05, O.m);
  /* the velocity that takes it D from here in t */
  function toGo(D    , t        , k        )     {
    const L = len(D), c = k * L, f = (c > 1e-5 ? (exp(min(20, c)) - 1) / c : 1) / t;
    return [D[0] * f, D[1] * f, D[2] * f + 0.5 * g9 * t];
  }
  /* where it is after t, thrown at V, by the battle's own steps */
  function flown(V    , t        , k        )     {
    const h = 1 / 240, p = [0, 0, 0], v = V.slice();
    for (let s = t; s > 1e-9; s -= h) {
      const d = min(h, s), sp = len(v), q = sp > 2 ? k * sp : 0;
      v[0] -= d * q * v[0]; v[1] -= d * q * v[1]; v[2] -= d * (q * v[2] + g9);
      p[0] += d * v[0]; p[1] += d * v[1]; p[2] += d * v[2];
    }
    return p;
  }
  /* The soonest meeting: D0 the mark from his hand as it opens, Vt its velocity, W his own (walking: what he throws has it already), v the speed
     his arm gives, k the drag. -> { V what his arm must give it, t, short } (short: no moment is soon enough, and this is the nearest to it) */
  function meet(D0    , Vt    , W    , v        , k        )      {
    const at = (t        ) => [D0[0] + Vt[0] * t, D0[1] + Vt[1] * t, D0[2] + Vt[2] * t];
    const off = (t        ) => { const V = toGo(at(t), t, k); return len([V[0] - W[0], V[1] - W[1], V[2] - W[2]]) - v; };
    let t0 = 0.004, f0 = off(t0), t = 0, best = t0, bf = f0;
    if (f0 <= 0) t = t0;
    else for (let i = 1; i <= 200; i++) {
      const t1 = 0.004 + i * 0.02, f1 = off(t1);
      if (f1 < bf) { bf = f1; best = t1; }
      if (f1 <= 0) { let a = t0, b = t1; for (let j = 0; j < 16; j++) { const m = (a + b) / 2; if (off(m) > 0) a = m; else b = m; } t = (a + b) / 2; break; }
      t0 = t1; f0 = f1;
    }
    const short = !(t > 0); if (short) t = best;
    let D = at(t);
    if (short) {
      /* one that comes at him and is past before anything of his can meet it: he does not turn to throw after it, but throws it in the face, where it is as his hand opens */
      const vv = dot(Vt, Vt), tp = vv > 1 ? -dot(D0, Vt) / vv : 0;
      if (tp > 0 && best > 0.9 * tp && len(at(tp)) < 2) { D = D0; t = len(D0) / (v + sqrt(vv)); }
    }
    let A = D.slice(), V = toGo(A, t, k);
    for (let i = 0; i < 2; i++) { const p = flown(V, t, k); A = [A[0] + D[0] - p[0], A[1] + D[1] - p[1], A[2] + D[2] - p[2]]; V = toGo(A, t, k); }
    return { V: [V[0] - W[0], V[1] - W[1], V[2] - W[2]], t, short };
  }
  TF.meet = meet;

  /* what his feet stand on (the ground, or a lorry's bed) */
  const footOf = (sim     , u     ) => { const f = S.handleModel && S.handleModel.footOf; return f ? f(sim, u) : sim.heightAt ? sim.heightAt(u.x, u.y) : 0; };
  /* leant back by d at the hips about the level line square to the way the thing goes (cb, sb: that way, ahead and right): what is above his hips */
  function leant(p    , d        , cb        , sb        , zh        )     {
    if (!d) return p;
    const q = p[2] - zh, b = p[0] * cb + p[1] * sb, r = -p[0] * sb + p[1] * cb, c = cos(d), s = sin(d), b1 = b * c - q * s;
    return [b1 * cb - r * sb, b1 * sb + r * cb, zh + q * c + b * s];
  }
  const qLean = (d        , cb        , sb        ) => { const s = sin(d / 2); return [cos(d / 2), sb * s, -cb * s, 0]; };
  /* what leaves him (the thing's middle: where from his feet, and how fast) with his body turned to yaw and leant by d */
  function leaves(o     , m     , yaw        , d        )      {
    const p = leant([m.p[0], m.p[1], m.p[2] - o.sag], d, o.cb, o.sb, o.zh), v = leant(m.v.slice(), d, o.cb, o.sb, 0), c = cos(yaw), s = sin(yaw);
    v[0] += m.sd;
    return { p: [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]], v: [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]] };
  }

  /* Where the mark is and how it goes: a place, a drone, a man (his chest), anything with x and y. Kept in the throw's record as what it is
     and its number, and looked up again each step. */
  function markOf(sim     , at     )      {
    if (!at) return null;
    if (at.kind !== undefined && at.id !== undefined && sim.drones && sim.drones.list && sim.drones.list.indexOf(at) >= 0) return { is: 'drone', id: at.id };
    if (at.id !== undefined && sim.unitById && sim.unitById(at.id) === at) return { is: 'man', id: at.id };
    if (!(at.x === at.x && at.y === at.y) || at.x == null || at.y == null) return null;
    return { is: 'at', o: at };
  }
  function whereIs(sim     , M     )      {
    let q = M.o;
    if (M.is === 'drone') { q = null; for (const d of (sim.drones && sim.drones.list) || []) if (d.id === M.id) { q = d; break; } }
    else if (M.is === 'man') q = sim.unitById(M.id);
    if (!q) return null;
    const G = sim.heightAt ? sim.heightAt(q.x, q.y) : 0;
    if (M.is === 'man') return { p: [q.x, q.y, G + 1.3 * max(0.25, q._ph != null ? q._ph : 1)], v: [q._vx || 0, q._vy || 0, 0] };
    return { p: [q.x, q.y, q.z != null ? q.z : G], v: [q.vx || 0, q.vy || 0, q.vz || 0] };
  }

  /* His aim, tr before his hand opens (sl: how much further his stride carries him by then): the way his body must be turned and
     how far leant for what he knows his arm gives to meet the mark as he judges it. -> { yaw, lean, th (the angle it leaves
     at), t (its flight), short, R (how far off it is) } */
  function aimOf(sim     , u     , o     , m     , tr        , sl        )      {
    const K = whereIs(sim, o.at) || o.seen; if (!K) return null;
    o.seen = K;
    const G = footOf(sim, u), e = [u.x, u.y, G + o.eye - o.sag], W = [u._vx || 0, u._vy || 0, 0];
    /* what his eye gives him is which way it is, how that turns, and how fast it grows: how far off it is he judges, and all the rest goes by
       that. So a man who takes it for a fifth nearer than it is takes it for a fifth slower too, and still looks for it in the right place */
    const d = [K.p[0] - e[0], K.p[1] - e[1], K.p[2] - e[2]], R = len(d), sc = 1 + o.er, sv = sc * (1 + o.ev), dm = [d[0] * sc, d[1] * sc, d[2] * sc];
    let V = [0, 0, 0];
    if (o.lead === true) V = [K.v[0] * sv, K.v[1] * sv, K.v[2] * sv];
    else if (o.lead === 'loft') { const l = unit(d), c = dot(K.v, l) * sv; V = [l[0] * c, l[1] * c, l[2] * c]; }
    /* one that (as he takes it) will be on him before his hand opens: he does not turn to throw after it, but throws it in the face, two metres off */
    let ta = tr; const vv = dot(V, V), dv = dot(dm, V), q = dv * dv - vv * (dot(dm, dm) - 4);
    if (dv < 0 && q > 0) ta = clamp((-dv - sqrt(q)) / vv, 0, tr);
    const Pm = [e[0] + dm[0] + V[0] * ta, e[1] + dm[1] + V[1] * ta, e[2] + dm[2] + V[2] * ta];
    const by = atan2(o.sb, o.cb);
    let yaw = atan2(d[1], d[0]) - by, lean = 0, M      = null, th = 0;
    for (let i = 0; i < 4; i++) {
      const L = leaves(o, m, yaw, lean), v = len(L.v) * o.bias;
      const A = [u.x + W[0] * tr + sl * cos(yaw) + L.p[0], u.y + W[1] * tr + sl * sin(yaw) + L.p[1], G + L.p[2]];
      M = meet([Pm[0] - A[0], Pm[1] - A[1], Pm[2] - A[2]], V, W, v, o.k);
      const f = M.V, fh = sqrt(f[0] * f[0] + f[1] * f[1]), lh = sqrt(L.v[0] * L.v[0] + L.v[1] * L.v[1]);
      th = atan2(f[2], fh);
      yaw += wrap(atan2(f[1], f[0]) - atan2(L.v[1], L.v[0])); lean = clamp(lean + th - atan2(L.v[2], lh), -TF.lean, TF.lean);
    }
    return { yaw: yaw + o.ea, lean, th, t: M.t, short: M.short, R, bearing: atan2(d[1], d[0]), up: atan2(d[2], sqrt(d[0] * d[0] + d[1] * d[1])) };
  }

  /* ---- a way that is followed (his turn, his lean) --------------------------------------------------------------------------------

     w = { y0, D, T, want, g, a, b }: the first of it from y0 by D over his wind-up T, and what the aim has moved since, followed. want is where the
     aim is now, from y0; g as much of what it has moved as he has taken up, for he goes after it no quicker than he can turn. a and b are the
     follower's last two steps: { t, d, g, gd, e, c }: from t for d seconds g goes on at gd a second; e and c are how far off it the follower was
     and how fast that was growing. -> [ where, how fast ] */
  function follower(f     , t        )           {
    const w = 2 * PI * TF.follow, x = max(0, t - f.t), b = f.c + w * f.e, E = exp(-w * x), q = (f.e + b * x) * E, on = x <= f.d + 1e-9;
    return [f.g + f.gd * min(x, f.d) + q, (on ? f.gd : 0) + b * E - w * q];
  }
  function wayAt(w     , t        )           {
    const x = clamp(t / w.T, 0, 1), f = follower(t >= w.b.t ? w.b : w.a, t);
    return [w.y0 + w.D * mj(x) + f[0], w.D * 30 * x * x * (1 - x) * (1 - x) / w.T + f[1]];
  }
  const newWay = (y0        , D        , T        ) => ({ y0, D, T, want: D, g: 0, a: { t: 0, d: 1, g: 0, gd: 0, e: 0, c: 0 }, b: { t: 0, d: 1, g: 0, gd: 0, e: 0, c: 0 } });
  /* from t0 to t1 he goes after the aim, which is at y now (all of the way, as y0 is; null: where he last saw it) */
  function goOn(w     , t0        , t1        , y               )       {
    if (y != null) w.want = y - w.y0;
    const d = max(1e-4, t1 - t0), f = follower(t0 >= w.b.t ? w.b : w.a, t0), gd = clamp((w.want - w.D - w.g) / d, -TF.turn, TF.turn);
    w.a = w.b; w.b = { t: t0, d, g: w.g, gd, e: f[0] - w.g, c: f[1] - gd }; w.g += gd * d;
  }

  /* ---- the throw laid on the battle -------------------------------------------------------------------------------------------------

     T.own (o below), all of it plain numbers (a battle in a worker sends them to the page): how his body stands and is turned, what he holds and
     where, and the chain's hand in his own frame (o.H: a row a sample, as readAt has it, and how fast each of them goes). The moment he lets go has a row of its
     own (o.kr): there the thing's weight leaves his hand and the hand springs on, so a line drawn smooth past it from the
     samples either side would be wrong on both. */
  function lay(T     )               {
    const W = T.W, o = T.own, x = W.tRel / W.dt, at = Math.round(x), on = abs(x - at) < 0.02, n = W.n + (on ? 0 : 1), A = new Float32Array(n * ROW * 2), q = new Float64Array(N);
    const kr = o.kr = on ? at : Math.ceil(x); o.kn = n;
    let last                  = null;
    for (let i = 0; i < n; i++) {
      if (i === kr) { const g = letsGo(W.run, T.side, last); A.set(g.m, i * ROW * 2); A.set(g.d, i * ROW * 2 + ROW); last = [g.m[3], g.m[4], g.m[5], g.m[6]]; continue; }
      const s = i > kr && !on ? i - 1 : i;
      for (let j = 0; j < N; j++) q[j] = W.q[s * N + j];
      last = readAt(W.B, W.st, W.O, q, T.side, A, i * ROW * 2, last);
    }
    /* how fast, at each of the rest: the slope of the parabola through it and its two neighbours */
    for (let i = 0; i < n; i++) {
      if (i === kr) continue;
      const a = max(0, i - 1), b = min(n - 1, i + 1), t0 = knot(T, a), t = knot(T, i), t1 = knot(T, b), h0 = t - t0, h1 = t1 - t;
      for (let k = 0; k < ROW; k++) {
        const p = A[i * ROW * 2 + k], s0 = h0 > 0 ? (p - A[a * ROW * 2 + k]) / h0 : 0, s1 = h1 > 0 ? (A[b * ROW * 2 + k] - p) / h1 : 0;
        A[i * ROW * 2 + ROW + k] = h0 > 0 && h1 > 0 ? (h1 * s0 + h0 * s1) / (h0 + h1) : h0 > 0 ? s0 : s1;
      }
    }
    return A;
  }
  /* when a row is */
  const knot = (T     , i        ) => { const o = T.own, d = T.W.dt; return i < o.kr ? i * d : i === o.kr ? T.W.tRel : (i - (o.kn - T.W.n)) * d; };
  /* a row at a moment, between two of them by their places and their speeds */
  function rowAt(T     , tau        , out          )           {
    const o = T.own, A = o.H, d = T.W.dt, t = clamp(tau, 0, T.W.tEnd);
    let i = Math.floor(t / d);
    if (t < T.W.tRel) i = min(i, o.kr - 1); else i = max(o.kr, i + (o.kn - T.W.n));
    i = clamp(i, 0, o.kn - 2);
    const t0 = knot(T, i), h = knot(T, i + 1) - t0, f = clamp((t - t0) / h, 0, 1), f2 = f * f, f3 = f2 * f, b = i * ROW * 2, c = b + ROW * 2;
    const h00 = 2 * f3 - 3 * f2 + 1, h10 = (f3 - 2 * f2 + f) * h, h01 = 3 * f2 - 2 * f3, h11 = (f3 - f2) * h;
    for (let k = 0; k < ROW; k++) out[k] = h00 * A[b + k] + h10 * A[b + ROW + k] + h01 * A[c + k] + h11 * A[c + ROW + k];
    return out;
  }
  /* how far into the throw a moment of the battle is: no further than its wind-up while he holds it back */
  const into = (T     , time        )         => { const o = T.own, t = time - T.t0; return o.off != null ? o.offT : o.wait && t > T.W.tWind ? T.W.tWind : t; };
  /* thought better of (throwDown), how much of it there still is in how he stands: 1 as it is called off, 0 when he is upright again */
  const left = (o     , time        )         => o.off == null ? 1 : 1 - mj((time - o.off) / TF.lower);
  TB.ownLeft = left; TB.ownRise = () => TF.rise;
  /* His arm is back and stays there until `now`: the throw's clock moved on, and with it what is told by that clock, the follower's steps and the act of his hands
     (its first step ends `more` from now, and all the rest after it) */
  function keep(u     , T     , now        , more        )       {
    const o = T.own, d = now - T.t0 - T.W.tWind, h = u.hands;
    if (d > 0 || !more) { T.t0 += d; for (const w of [o.wy, o.wl, o.wu]) { w.a.t -= d; w.b.t -= d; } }
    if (h && h.act === 'throw' && h.i === 0 && h.steps.length) {
      const e = now + more - h.steps[0].t1; if (more > 0 && e <= 0) return;
      h.steps[0].T += e; h.steps[0].t1 += e; for (let i = 1; i < h.steps.length; i++) { h.steps[i].t0 += e; h.steps[i].t1 += e; }
      h.T1 += e; if (u.switchUntil) u.switchUntil = max(u.switchUntil, h.T1);
    }
  }
  /* where he stands, how he is turned and leant, at a moment of the throw */
  const frame = () => ({ tau: 0, x: 0, y: 0, z: 0, yaw: 0, yd: 0, c: 1, s: 0, lean: 0, ld: 0, sh: 0 });
  function frameAt(T     , tau        , F     )      {
    const o = T.own, p = o.at4, t = T.t0 + tau, k = p[7] > p[3] ? clamp((t - p[3]) / (p[7] - p[3]), 0, 1) : 1, W = T.W;
    F.tau = tau; F.x = p[0] + (p[4] - p[0]) * k; F.y = p[1] + (p[5] - p[1]) * k; F.z = p[2] + (p[6] - p[2]) * k;
    const a = wayAt(o.wy, tau), l = wayAt(o.wl, tau);
    F.yaw = a[0]; F.yd = a[1]; F.lean = l[0]; F.ld = l[1];
    if (tau > W.tRel) {
      /* the thing gone: upright again, and square to where he threw */
      const d = max(0.05, W.tEnd - W.tRel), m = mj((tau - W.tRel) / d);
      F.yaw += wrap(o.back - F.yaw) * m; F.lean *= 1 - m; F.yd = 0; F.ld = 0;
    }
    F.c = cos(F.yaw); F.s = sin(F.yaw);
    F.sh = TB.qAt(W, tau, Q11)[S_];
    return F;
  }
  /* a place, or a way, of his own frame (upright; over his hips he leans) in the battle. arm: it is his hand, or what is in it, which hangs from his shoulder and leans with
     him wherever it is. (Told by its height as his knees are, it hopped by its distance off him times the sine of his lean, 13 cm in one step, as it went past his hips) */
  function out3(o     , F     , p    , arm          )     {
    const q = arm || p[2] > o.zh - 0.01 ? leant(p, F.lean, o.cb, o.sb, o.zh) : p; if (arm && q[2] < 0.03) q[2] = 0.03;
    return [F.x + q[0] * F.c - q[1] * F.s, F.y + q[0] * F.s + q[1] * F.c, F.z + q[2]];
  }
  const outQ = (o     , F     , q          ) => qmul([cos(F.yaw / 2), 0, 0, sin(F.yaw / 2)], F.lean ? qmul(qLean(F.lean, o.cb, o.sb), q) : q);
  /* down by his crouch: all of it above his hips, less below, none at his feet */
  const lower = (o     , z        , hip        ) => z - o.sag * clamp((z - 0.1) / max(0.1, hip - 0.1), 0, 1);

  /* The hand at a moment: { p what it holds it by, q its turn (its fingers' way, its palm's, and square to both) }, in his own frame: the chain's, joined
     to where it was and how it was turned when he began (the header). And the row it was read from. */
  const R0           = new Array(ROW).fill(0);
  const hnd = (x        ) => { const x3 = x * x * x; return x - 6 * x3 + 8 * x3 * x - 3 * x3 * x * x; };
  function handOf(T     , tau        )      {
    const o = T.own, r = rowAt(T, tau, R0), x = tau / T.W.tWind;
    let p = [r[0], r[1], r[2] - o.sag], q = qnorm([r[3], r[4], r[5], r[6]]);
    if (x < 1) {
      /* (over his head he has it before him first, and then up: by TF.first of the wind-up it is on the chain's way) */
      const h = T.W.st.via ? TF.first : 1, y = min(1, x / h), k = y > 0 ? hnd(y) * h * T.W.tWind : 0, l = 1 - mj(y);
      p = [p[0] + o.d0[0] * l + o.v0[0] * k, p[1] + o.d0[1] * l + o.v0[1] * k, p[2] + o.d0[2] * l + o.v0[2] * k];
      q = slerp(o.q0, q, mj(x));
    }
    return { p, q };
  }
  /* how the thing lies in his hand (a long gun is brought across over the wind-up) */
  const inHand = (T     , tau        ) => T.own.i1 ? slerp(T.own.i0, T.own.i1, mj(tau / (0.8 * T.W.tWind))) : T.own.i0;
  /* the thing's middle and its turn in the battle, at a moment he still has it */
  const F1 = frame(), F2 = frame();
  function thingAt(T     , tau        )      {
    const o = T.own, F = frameAt(T, tau, F1), h = handOf(T, tau), q = qmul(h.q, inHand(T, tau)), a = qrot(q, o.a0);
    return { p: out3(o, F, [h.p[0] - a[0], h.p[1] - a[1], h.p[2] - a[2]], true), q: qnorm(outQ(o, F, q)) };
  }

  /* ---- his hands through it --------------------------------------------------------------------------------------------------------- */

  /* where a hand rests when it is done: before him, as grips.ts and hand-play.ts keep them; or down by his side */
  function restOf(o     , k        , sh    )     {
    return o.hands ? [0.34, 0.2 * k, o.eye - o.sag - 0.5] : [sh[0] + 0.05, sh[1] + 0.06 * k, sh[2] - 0.55];
  }
  /* the free hand (k: 1 his right, -1 his left), in his own frame: from where it was, out toward the mark, in to his chest as the throw comes through, and back */
  function freeOf(T     , tau        , k        )     {
    const o = T.own, W = T.W, r = rowAt(T, tau, R0), sh = [r[7], r[8], r[9] - o.sag], ch = [r[10], r[11], r[12] - o.sag], f = o.free;
    const x = clamp(tau / W.tWind, 0, 1), rest = restOf(o, k, sh);
    let a    , b    ;
    if (f.full) { a = b = [0.36, 0.2 * k, o.eye - o.sag - 0.4]; }
    else {
      /* it points at the mark while his arm goes back, as a thrower's does: along the way the thing will go (o.cb, o.sb), on its own side of what he looks at and a
         little under it, so that he sees past his hand and lines the two up; then it comes in to his chest */
      const e = wayAt(o.wu, tau)[0] - wayAt(o.wl, tau)[0], c = cos(e), s = sin(e), r = o.quick ? 0.42 : 0.54, l = r * c + 0.15 * s, y = 0.1 * k;   // (e: how far up it is, less what he leans)
      a = [ch[0] + l * o.cb - y * o.sb, ch[1] + l * o.sb + y * o.cb, o.eye - o.sag + r * s - 0.15 * c]; b = [ch[0] + 0.2, ch[1] + 0.12 * k, ch[2] - 0.18];
    }
    const m1 = mj(x), m2 = mj((tau - W.tWind) / max(0.05, W.tRel - W.tWind)), m3 = mj((tau - W.tRel - 0.05) / max(0.15, W.tEnd - W.tRel - 0.05)), s = x < 1 ? hnd(x) * W.tWind : 0;
    const p = [0, 0, 0];
    for (let i = 0; i < 3; i++) { const q = f.p[i] * (1 - m1) + f.v[i] * s + a[i] * m1; p[i] = (q + (b[i] - q) * m2); p[i] += (rest[i] - p[i]) * m3; }
    return p;
  }
  /* A hand's palm and fingers where the chain does not say: his fingers the way his forearm goes, his palm in toward his middle */
  function lieOf(p    , sh    , k        )           {
    const e = [sh[0] - 0.03, sh[1] + 0.07 * k, sh[2] - 0.29], h = unit([p[0] - e[0], p[1] - e[1], p[2] - e[2]]);
    return qAxes(h, [0, -k, -0.15]);
  }
  /* how a hand lies, x of the way through his wind-up: as q, turned by what it was drawn otherwise as he began (o.qR, o.qL), which dies away. (Part of the way
     from the one to the other, it turned over in one picture where the two came to lie half a turn apart) */
  const ONE = [1, 0, 0, 0], lain = (o     , k        , q          , x        ) => { const a = k > 0 ? o.qR : o.qL; return a && x < 1 ? qmul(slerp(a, ONE, mj(x)), q) : q; };
  /* One hand (k 1 his right, -1 his left) at a moment: { p, q, has (it has the thing) }, in his own frame */
  function oneHand(T     , tau        , k        )      {
    const o = T.own, W = T.W, two = W.st.hands === 2;
    if (!two && k !== T.side) { const p = freeOf(T, tau, k); return { p, q: lain(o, k, lieOf(p, [R0[7], R0[8], R0[9] - o.sag], k), tau / W.tWind), has: false }; }
    const h = handOf(T, tau); let p = h.p, q = h.q, on = true;
    if (two) {
      const it = qmul(q, inHand(T, tau)), a = k > 0 ? o.aR : o.aL, b = qrot(q, [0, 0, 1]);
      /* on the thing where he has it; a hand that comes to it, to its own side of it, over the first of the wind-up */
      const c = a ? qrot(it, a) : [b[0] * k * o.half, b[1] * k * o.half, b[2] * k * o.half];
      p = [p[0] + c[0], p[1] + c[1], p[2] + c[2]];
      const s = k > 0 ? o.sR : o.sL;
      if (s) { const m = mj(tau / (0.7 * W.tWind)); on = m > 0.999; p = [s[0] + (p[0] - s[0]) * m, s[1] + (p[1] - s[1]) * m, s[2] + (p[2] - s[2]) * m]; }
      /* his palms on its two sides, a little behind it (EST); behind a long gun */
      if (!o.i1) { const n = qrot(q, [0, 1, 0]); q = qAxes(qrot(q, [1, 0, 0]), [n[0] * 0.5 - b[0] * k * 0.87, n[1] * 0.5 - b[1] * k * 0.87, n[2] * 0.5 - b[2] * k * 0.87]); }
      q = lain(o, k, q, tau / W.tWind);
      if (tau > W.tRel) { const w = min(0.12, (tau - W.tRel) * 0.8); p = [p[0] + b[0] * k * w, p[1] + b[1] * k * w, p[2] + b[2] * k * w]; }   // and they part when it has gone
    }
    if (tau > W.tFollow && o.hands) {
      /* back before him */
      const m = mj((tau - W.tFollow) / max(0.05, W.tEnd - W.tFollow)), r = restOf(o, k, [0, 0, 0]);
      p = [p[0] + (r[0] - p[0]) * m, p[1] + (r[1] - p[1]) * m, p[2] + (r[2] - p[2]) * m];
      q = slerp(near4(q, lieOf(r, [0, 0.2 * k, o.eye - o.sag - 0.2], k)), lieOf(r, [0, 0.2 * k, o.eye - o.sag - 0.2], k), m);
    }
    p[2] = max(p[2], 0.05);   // not through the ground at the end of a throw from low down
    return { p, q, has: on && tau < W.tRel };
  }
  const handPlace = (T     , tau        , k        , F     )     => out3(T.own, frameAt(T, tau, F), oneHand(T, tau, k).p, true);
  /* Both his hands at a moment of the battle, in the world: p what the hand holds by, v its velocity, f the way its fingers point, n the way its palm
     faces, has whether it has the thing; and while it has, t the thing and H the hold it had of it as he began (null: it had none). For a throw P.throwFrom
     made; null for any other, or none. */
  TF.handsAt = TB.handsAt = function (u     , time        )      {
    const T = u && u.throwing; if (!T || !T.own) return null;
    const tau = clamp(into(T, time), 0, T.W.tEnd), R      = {};
    for (const k of [1, -1]) {
      const h = oneHand(T, tau, k), F = frameAt(T, tau, F2), q = outQ(T.own, F, h.q), p = out3(T.own, F, h.p, true), d = 0.003, a = max(0, tau - d), b = min(T.W.tEnd, tau + d);
      const p0 = handPlace(T, a, k, F2), p1 = handPlace(T, b, k, F2), i = 1 / max(1e-6, b - a);
      R[k > 0 ? 'R' : 'L'] = { p, v: [(p1[0] - p0[0]) * i, (p1[1] - p0[1]) * i, (p1[2] - p0[2]) * i], f: qrot(q, [1, 0, 0]), n: qrot(q, [0, 1, 0]), has: h.has, t: h.has ? T.thing : null, H: h.has ? k > 0 ? T.own.HR : T.own.HL : null };
    }
    return R;
  };
  /* Where the throw has his eyes (p, world), and how much of the throw he is in by now (w: 0 as it begins, 1 through it, 0 as it ends): for the view the page
     draws from, if it is to go with his head */
  const P60 = new Float64Array(60), KH      = {};
  TF.eyeAt = TB.eyeAt = function (u     , time        )      {
    const T = u && u.throwing; if (!T || !T.own) return null;
    const o = T.own, W = T.W, tau = clamp(into(T, time), 0, W.tEnd), F = frameAt(T, tau, F2), q = TB.qAt(W, tau, Q12);
    TB.fk(W.B, W.st, W.O, q, P60, KH);
    const p = placed(T.side, KH.head);
    return { p: out3(o, F, [p[0] - q[S_], p[1], lower(o, p[2], W.B.hipH)]), w: min(mj(tau / 0.15), mj((W.tEnd - tau) / TF.rise)) * left(o, time) };
  };

  /* An arm of his in it, for what he sees of it himself (k: 1 his right, -1 his left; world): s the shoulder, where his trunk has turned and leant it; e the way its elbow hangs from the
     line to his wrist; own how far that is his hand's own way again (freeHands); w as his eye's (eyeAt), so that the two go together. (His arms were hung from under his eye as he stands,
     square to where he looks: his elbow came across before his face) */
  TF.armAt = TB.armAt = function (u     , time        , k        )      {
    const T = u && u.throwing; if (!T || !T.own || !T.own.E) return null;
    const o = T.own, W = T.W, tau = clamp(into(T, time), 0, W.tEnd), F = frameAt(T, tau, F2), q = TB.qAt(W, tau, Q12), n = o.E.length / 6;
    TB.fk(W.B, W.st, W.O, q, P60, KH);
    const a = placed(T.side, (W.st.hands === 2 ? k > 0 : k === T.side) ? KH.shR : KH.shL), x = clamp(tau / DE, 0, n - 1), i = min(n - 2, Math.floor(x)), b = i * 6 + (k > 0 ? 0 : 3);
    const e = leant([0, 1, 2].map((j) => o.E[b + j] + (o.E[b + 6 + j] - o.E[b + j]) * (x - i)), F.lean, o.cb, o.sb, 0);
    return { s: out3(o, F, [a[0] - q[S_], a[1], lower(o, a[2], W.B.hipH)]), e: [e[0] * F.c - e[1] * F.s, e[0] * F.s + e[1] * F.c, e[2]], own: o.freed == null ? 0 : mj((time - o.freed) / 0.15), w: min(mj(tau / 0.15), mj((W.tEnd - tau) / TF.rise)) * left(o, time) };
  };

  /* ---- what throwing.ts asks of a throw of this kind (its T.own) ----------------------------------------------------------------------- */
  const FD = frame(), FH = frame();
  const OT      = TB.ownThrow = {
    /* its record begun: his place, his hands lent to it */
    begin(sim     , u     , T     )       {
      const o = T.own, G = u.ownHands;
      o.H = lay(T);
      for (const s of ['qR', 'qL']) if (o[s]) { const a = o[s]; o[s] = null; o[s] = near4(qmul(a, qconj(oneHand(T, 0, s === 'qR' ? 1 : -1).q)), ONE); }
      o.E = elbows(T);
      o.at4 = [u.x, u.y, T.g0, sim.time, u.x, u.y, T.g0, sim.time];
      T.lastS = 0; T.yaw = o.wy.y0;
      (sim._throwers || (sim._throwers = new Set())).add(u);
      if (G) lend(u, G, T);
      TF.stats.throws++;
    },
    /* the drawing's frame, for the moment it draws; a place and a way of the chain's in it */
    at(T     , tau        )       { frameAt(T, tau, FD); },
    place(T     , p          , out          )           {
      const o = T.own, q = placed(T.side, p), r = out3(o, FD, [q[0] - FD.sh, q[1], lower(o, q[2], T.W.B.hipH)]);
      out[0] = r[0]; out[1] = r[1]; out[2] = r[2]; return out;
    },
    vec(T     , v          )           { const q = placed(T.side, v); return [q[0] * FD.c - q[1] * FD.s, q[0] * FD.s + q[1] * FD.c, q[2]]; },
    hold, pose,
  };

  /* The hold, a substep: the thing taken to where the throw has it at the substep's end, by a force on it and a turn. Off its way by more than his
     hand can put right, it is knocked from it. At the moment his fingers open it is let go, part of the way through the substep: it is
     put where a free flight from that moment has it at the substep's end. -> true: handled */
  function hold(sim     , u     , t     , T     , h        , letGo     , thrownBy     )          {
    const TH = S.thingsModel, W = T.W, tau = into(T, TH.subT != null && TH.subStep === sim.tick ? TH.subT : sim.time);
    if (tau >= W.tRel) { away(sim, u, t, T, h, min(h, tau - W.tRel), letGo, thrownBy); return true; }
    /* (held back, its way stands still: told to be coming back as well, it kept 2 m/s of the wind-up and gave that to the hand that took it over) */
    const A = thingAt(T, max(0, tau)), B = T.own.wait && tau >= W.tWind ? A : thingAt(T, max(0, tau - h)), i = 1 / h, m = t.m;
    const e = [B.p[0] - t.px, B.p[1] - t.py, B.p[2] - t.pz], off = len(e);
    if (off > TF.stray) { T.released = true; TF.stats.knocked++; letGo(sim, u, t, 'It is knocked from his hands'); return true; }
    if (off > (T.err || 0)) T.err = off;
    /* what brings it back to its way, no more than his hold has */
    const most = TF.force * h / m, k = off * i > most ? most / (off * i) : 1;
    t.fx = m * i * ((A.p[0] - B.p[0] + k * e[0]) * i - t.vx); t.fy = m * i * ((A.p[1] - B.p[1] + k * e[1]) * i - t.vy); t.fz = m * i * ((A.p[2] - B.p[2] + k * e[2]) * i - t.vz);
    /* its turn: the rate, about its own axes, that brings it to where it should be turned at the substep's end */
    let q = qmul([t.qw, -t.qx, -t.qy, -t.qz], A.q); if (q[0] < 0) q = [-q[0], -q[1], -q[2], -q[3]];
    const s = sqrt(q[1] * q[1] + q[2] * q[2] + q[3] * q[3]), a = s > 1e-9 ? 2 * atan2(s, q[0]) / s * i : 2 * i, w = [q[1] * a, q[2] * a, q[3] * a];
    const mx = (t.wx + w[0]) / 2, my = (t.wy + w[1]) / 2, mz = (t.wz + w[2]) / 2;
    const x = t.Ix * (w[0] - t.wx) * i + (t.Iz - t.Iy) * my * mz, y = t.Iy * (w[1] - t.wy) * i + (t.Ix - t.Iz) * mz * mx, z = t.Iz * (w[2] - t.wz) * i + (t.Iy - t.Ix) * mx * my, R = t.R;
    t.tx = R[0] * x + R[1] * y + R[2] * z; t.ty = R[3] * x + R[4] * y + R[5] * z; t.tz = R[6] * x + R[7] * y + R[8] * z;
    return true;
  }
  /* What leaves his hand in the battle, at the moment it does: the chain's speed and turn there, with his body's own turning and walking */
  function released(T     , u     )      {
    const o = T.own, W = T.W, F = frameAt(T, W.tRel, F1), A = thingAt(T, W.tRel), L = leaves(o, o.go, F.yaw, F.lean), hip = [F.x, F.y, F.z + o.zh];
    const k = [o.sb * F.c + o.cb * F.s, o.sb * F.s - o.cb * F.c, 0], wf = [k[0] * F.ld, k[1] * F.ld, F.yd], v = cross(wf, [A.p[0] - hip[0], A.p[1] - hip[1], A.p[2] - hip[2]]);
    const w = qrot(outQ(o, F, [1, 0, 0, 0]), o.go.w);
    return { p: A.p, q: A.q, v: [L.v[0] + v[0] + (u._vx || 0), L.v[1] + v[1] + (u._vy || 0), L.v[2] + v[2]], w: [w[0] + wf[0], w[1] + wf[1], w[2] + wf[2]], yaw: F.yaw, lean: F.lean };
  }
  function away(sim     , u     , t     , T     , h        , x        , letGo     , thrownBy     )       {
    const TH = S.thingsModel, o = T.own, R = released(T, u), V = R.v, sp = len(V), c = sp > 2 ? o.k * sp : 0, a = [-c * V[0], -c * V[1], -c * V[2] - g9];
    const v1 = [V[0] + a[0] * x, V[1] + a[1] * x, V[2] + a[2] * x];
    T.released = true; T.relAt = T.t0 + T.W.tRel;
    letGo(sim, u, t, null, [v1[0] - h * t.fx / t.m, v1[1] - h * t.fy / t.m, v1[2] - h * t.fz / t.m]);
    t.px = R.p[0] + V[0] * x + a[0] * x * x / 2 - h * v1[0]; t.py = R.p[1] + V[1] * x + a[1] * x * x / 2 - h * v1[1]; t.pz = R.p[2] + V[2] * x + a[2] * x * x / 2 - h * v1[2];
    /* its turn, in its own axes, and gone back by what the substep will turn it */
    const w = qrot(qconj(R.q), R.w), wn = len(w), y = (x - h) * wn / 2, s = wn > 1e-9 ? sin(y) / wn : 0, q = qnorm(qmul(R.q, [cos(y), w[0] * s, w[1] * s, w[2] * s]));
    t.wx = w[0]; t.wy = w[1]; t.wz = w[2]; t.qw = q[0]; t.qx = q[1]; t.qy = q[2]; t.qz = q[3];
    TH.api.matrix(t);
    thrownBy(sim, u, t);
    o.rel = { p: R.p, v: V, w: R.w };
    TF.stats.let++;
    TB.lastRelease = { by: u.id, t: T.relAt, v: sp, el: atan2(V[2], sqrt(V[0] * V[0] + V[1] * V[1])), style: T.W.st.name, eps: T.W.eps, x: R.p[0], y: R.p[1], z: R.p[2], hand: o.which, short: o.short };
  }

  /* the middle of a hand (the joint the drawing has for it) from what it holds by, in his own frame */
  function wristOf(T     , h     , k        )     {
    const o = T.own, b = 0.2 * T.W.B.hd, c = T.W.st.hands === 2 || k !== T.side ? 0.02 : o.out, f = qrot(h.q, [1, 0, 0]), n = qrot(h.q, [0, 1, 0]);
    return [h.p[0] - f[0] * b - n[0] * c, h.p[1] - f[1] * b - n[1] * c, h.p[2] - f[2] * b - n[2] * c];
  }
  /* Which way each elbow points through the whole throw, worked out once as it begins (o.E: his right's, his left's, square to the line from the
     shoulder to the hand, in his own frame, each DE seconds). The throwing arm's is the chain's while the chain has the hand; the other's hangs out and
     down. Taken straight from those an elbow turns over in one picture, where the arm points the very way its elbow hangs: so it goes along with the arm as the
     arm swings, and round the arm toward where it should be no quicker than a shoulder rolls (14 rad/s, EST). */
  const DE = 0.01, ROLL = 14;
  function elbows(T     )               {
    const o = T.own, W = T.W, B = W.B, two = W.st.hands === 2, n = Math.ceil(W.tEnd / DE) + 1, E = new Float32Array(n * 6), q = new Float64Array(N), was        = [null, null];
    for (let i = 0; i < n; i++) {
      const tau = min(W.tEnd, i * DE); TB.qAt(W, tau, q); TB.fk(B, W.st, W.O, q, P60, KH);
      const own = (p    )     => { const a = placed(T.side, p); return [a[0] - q[S_], a[1], lower(o, a[2], B.hipH)]; };
      for (const k of [1, -1]) {
        const j = k > 0 ? 0 : 1, mine = two || k === T.side, sh = own((two ? k > 0 : mine) ? KH.shR : KH.shL), w = wristOf(T, oneHand(T, tau, k), k);
        const L = [w[0] - sh[0], w[1] - sh[1], w[2] - sh[2]], u = unit(L);
        /* where it should be: how the chain bends the arm (both arms: bent as the one between them, and outward), or hanging */
        let g = [-0.1, 0.6 * k, -0.6];
        if (mine) {
          const a = own(two ? KH.root : KH.shR), e = own(KH.el), c = own(KH.wr), m = [e[0] - (a[0] + c[0]) / 2, e[1] - (a[1] + c[1]) / 2, e[2] - (a[2] + c[2]) / 2], x = 1 - mj((tau - W.tFollow) / 0.15), l = len(m) || 1;
          const r = two ? [m[0] / l, TF.out * k, m[2] / l] : [m[0] / l, m[1] / l, m[2] / l];
          g = [g[0] + (r[0] - g[0]) * x, g[1] + (r[1] - g[1]) * x, g[2] + (r[2] - g[2]) * x];
        }
        const d = dot(g, u), G = [g[0] - d * u[0], g[1] - d * u[1], g[2] - d * u[2]], gl = len(G);
        let e = was[j];
        if (!e) e = gl > 1e-4 ? unit(G) : unit(cross(u, [0, 1, 0]));
        else {
          /* carried along by the least turn from the arm's line then to its line now, then round it */
          e = qrot(qFrom(e.u, u), e.e);
          if (gl > 0.05) { const a = atan2(dot(cross(e, G), u), dot(e, G)), t = clamp(a, -ROLL * DE, ROLL * DE) * min(1, gl * 3), b = cross(u, e), c = cos(t), s = sin(t); e = unit([e[0] * c + b[0] * s, e[1] * c + b[1] * s, e[2] * c + b[2] * s]); }
        }
        was[j] = { e, u };
        E[i * 6 + j * 3] = e[0]; E[i * 6 + j * 3 + 1] = e[1]; E[i * 6 + j * 3 + 2] = e[2];
      }
    }
    return E;
  }

  /* The drawing: throwing.ts has put the chain's joints. His other hand's throw has his right and his left the other way about; when the throw does not step (he may be
     walking, or down on his heels) his feet stay as they were drawn, and his legs go from his hips to them; and each hand is where it is. */
  function pose(T     , out     , J     , K     , tau        , PS     )       {
    const o = T.own, B = T.W.B, at = (p     , j        ) => [p[j * 3], p[j * 3 + 1], p[j * 3 + 2]];
    if (T.side < 0) for (const k of ['Sh', 'El', 'Ha', 'Hi', 'Kn', 'Fo']) {
      const a = J['r' + k] * 3, b = J['l' + k] * 3;
      for (let i = 0; i < 3; i++) { const q = out[a + i]; out[a + i] = out[b + i]; out[b + i] = q; }
    }
    if (o.legs) for (const s of ['r', 'l']) {
      const h = at(PS, J[s + 'Hi']), k = at(PS, J[s + 'Kn']), f = at(PS, J[s + 'Fo']);
      const pole = [k[0] - (h[0] + f[0]) / 2 + FD.c * 0.05, k[1] - (h[1] + f[1]) / 2 + FD.s * 0.05, k[2] - (h[2] + f[2]) / 2];
      TB.twoBone(out, J[s + 'Hi'], J[s + 'Kn'], J[s + 'Fo'], f, B.H * 0.245, B.H * 0.246 + 0.03, pole);
    }
    const x = clamp(tau / DE, 0, o.E.length / 6 - 1), i = min(o.E.length / 6 - 2, Math.floor(x)), r = x - i;
    /* his hands his own again (freeHands): each arm from his shoulder, as the throw still has it, to where the drawing has put that hand, its elbow over from the one way
       of hanging to the other in a seventh of a second */
    const f = o.freed == null ? 0 : mj((T.t0 + tau - o.freed) / 0.15);
    for (const k of [1, -1]) {
      const s = k > 0 ? 'r' : 'l', w = o.freed == null ? out3(o, FD, wristOf(T, oneHand(T, tau, k), k), true) : at(PS, J[s + 'Ha']), b = i * 6 + (k > 0 ? 0 : 3);
      const e = leant([0, 1, 2].map((j) => o.E[b + j] + (o.E[b + 6 + j] - o.E[b + j]) * r), FD.lean, o.cb, o.sb, 0), pole = [e[0] * FD.c - e[1] * FD.s, e[0] * FD.s + e[1] * FD.c, e[2]];
      if (f > 0) { const a = at(PS, J[s + 'Sh']), c = at(PS, J[s + 'El']), d = unit([c[0] - (a[0] + w[0]) / 2, c[1] - (a[1] + w[1]) / 2, c[2] - (a[2] + w[2]) / 2]); for (let j = 0; j < 3; j++) pole[j] += (d[j] - pole[j]) * f; }
      TB.twoBone(out, J[s + 'Sh'], J[s + 'El'], J[s + 'Ha'], w, B.ua, B.fa + B.hd * 0.42, pole);
    }
  }

  /* ---- his own hands, lent to it (grips.ts u.ownHands) ------------------------------------------------------------------------------------- */

  /* His hands leave whatever they were sent to. grips.ts bends a man's trunk toward where his hand is wanted and pushes it there with an arm's force;
     a hand behind his head at 17 m/s is neither, so while a throw has them they are wanted nowhere (no path of its own for it to read) and
     put on their ways here. A free hand that holds something is the other way about: it goes on being pushed, along the free hand's way. */
  function lend(u     , G     , T     )       {
    G.lent = 'throw';
    for (const X of [G.L, G.R]) {
      X.goal = null; X.path = null; X.at3 = null; X.loc = null; X.letAt = null;
      if (X.t) { X.want = true; X.path = (time        ) => { const F = frame(), a = clamp(into(T, time), 0, T.W.tEnd), p = handPlace(T, a, X.side, F), q = handPlace(T, min(T.W.tEnd, a + 0.004), X.side, F); return { p, v: [(q[0] - p[0]) / 0.004, (q[1] - p[1]) / 0.004, (q[2] - p[2]) / 0.004] }; }; }
      else X.want = false;
    }
  }
  /* where the throw has his two shoulders, for his hands when he has thought better of it and his trunk is still turned with his arm back, or it has left him and his trunk is still bent after
     it (grips.ts shoulderAt): they reach from there */
  function shoulders(u     , T     , time        )       {
    const G = u.ownHands, o = T.own, W = T.W, tau = clamp(into(T, time), 0, W.tEnd), F = frameAt(T, tau, FS), q = TB.qAt(W, tau, Q12), two = W.st.hands === 2, Z      = { R: null, L: null, w: mj((W.tEnd - tau) / TF.rise) * left(o, time) };
    TB.fk(W.B, W.st, W.O, q, P60, KH);
    for (const k of [1, -1]) { const a = placed(T.side, (two ? k > 0 : k === T.side) ? KH.shR : KH.shL), p = out3(o, F, [a[0] - q[S_], a[1], lower(o, a[2], W.B.hipH)]); if (k > 0) Z.R = p; else Z.L = p; }
    G.sho = Z;
  }
  function giveBack(G     )       {
    if (!G || G.lent !== 'throw') return;
    G.lent = null;
    for (const X of [G.L, G.R]) { X.path = null; X.at3 = null; X.goal = null; X.want = !!X.t; X.loc = [0.35, 0.16 * X.side, -0.45]; }
    /* the player's own pointer takes them up from where they are (hand-play.ts) */
    if (G.play) { G.play.L.segs.length = 0; G.play.R.segs.length = 0; }
  }
  const FS = frame();
  function carryHands(u     , T     , time        , h        )       {
    const G = u.ownHands; if (!G || G.lent !== 'throw') return;
    const tau = clamp(into(T, time), 0, T.W.tEnd);
    for (const X of [G.L, G.R]) {
      if (X.t) continue;
      const p = handPlace(T, tau, X.side, FS), a = X.p;
      if (a && h > 0) X.v = [(p[0] - a[0]) / h, (p[1] - a[1]) / h, (p[2] - a[2]) / h];
      X.p = p; X.stepT = time; X.sub = false; X.load[0] = X.load[1] = X.load[2] = 0;
    }
  }

  /* ---- each step -------------------------------------------------------------------------------------------------------------------------------- */
  function stepOne(sim     , u     , T     )       {
    if (T.own.off != null) { T.t0 = sim.time - T.own.offT; return; }
    if (T.own.wait) keep(u, T, sim.time, 0.1);
    const o = T.own, W = T.W, tau = sim.time - T.t0, a = o.at4, t0 = a[7] - T.t0;
    /* his stride: his hips carried over it, unless something stands there */
    const s = TB.qAt(W, tau, Q12)[S_], ds = s - T.lastS; T.lastS = s;
    const y = wayAt(o.wy, min(t0, W.tRel))[0];
    if (abs(ds) > 1e-5) { const nx = u.x + ds * cos(y), ny = u.y + ds * sin(y); if (!sim.blocked || !sim.blocked(nx, ny, 0.25) || sim.blocked(u.x, u.y, 0.25)) { u.x = nx; u.y = ny; } }
    o.at4 = [a[4], a[5], a[6], a[7], u.x, u.y, footOf(sim, u), sim.time];
    /* his aim, as long as he can still do anything about it */
    if (!T.released) {
      let q      = null;
      if (t0 < W.tRel - TF.wait) q = aimOf(sim, u, o, o.mid, max(0, W.tRel - tau), o.mid.s - s);
      const gy = o.wy.y0 + o.wy.want;
      goOn(o.wy, t0, tau, q ? gy + wrap(q.yaw - gy) : null); goOn(o.wl, t0, tau, q ? q.lean : null); goOn(o.wu, t0, tau, q ? q.up : null);
      if (q) { o.back = T.plan.aim = q.bearing; o.short = q.short; o.fly = q.t; }
    }
    T.yaw = wayAt(o.wy, min(tau, W.tRel))[0];
    if (!u.possessed && !u.manual) u.angle = o.face + wrap(o.back - o.face) * mj(tau / W.tWind);
    /* his legs: still through a throw that steps; walking on through one that does not; his own again when it has left him */
    if (u.hands && u.hands.act === 'throw') u.hands.legV = T.released && (o.quick || tau > W.tFollow) ? null : o.quick ? TF.walk : 0;
    carryHands(u, T, sim.time, 0);
  }
  /* THE THING GONE AND HIS ARM SLOWED, a player's hands are his own again, for the next thing or for his gun, while his trunk and his legs go on with the throw until
     he stands upright (o.freed, when). Kept till then they were no use to him for nine tenths of a second after it had left him */
  function freeHands(sim     , u     , T     )       {
    /* (they reach from where the throw has his shoulders, until it has stood him up again. From where he stands they did not reach where the throw had left them, and hopped 30 cm) */
    const G = u.ownHands; T.own.freed = sim.time; shoulders(u, T, sim.time);
    for (const X of [G.L, G.R]) if (X.s) { const a = X.side > 0 ? G.sho.R : G.sho.L; X.s = X.s.map((v        , i        ) => v + (a[i] - v) * G.sho.w); }   // (grips.ts has been by already in this step)
    giveBack(G); if (sim.handsAbort) sim.handsAbort(u); u.throwing = T;
  }
  function step(sim     )       {
    const L = sim._throwers;
    if (L) for (const u of L) {
      const T = u.throwing, o = T && T.own, act = !!u.hands && u.hands.act === 'throw';
      if (o && o.freed == null && act && T.released && u.ownHands && u.ownHands.play && sim.time >= T.relAt + TF.slow) freeHands(sim, u, T);
      if (!o || !u.alive || (o.freed == null ? !act : sim.time - T.t0 > T.W.tEnd || o.off != null && sim.time - o.off > TF.lower || (u.downUntil || 0) > sim.time)) { L.delete(u); giveBack(u.ownHands); if (u.ownHands) u.ownHands.sho = null; if (o && o.freed != null) u.throwing = null; continue; }
      /* what he was about to throw is gone out of his hand (shot to pieces in it), or nobody is left to give him the word: his arm comes down */
      if (o.freed == null && !T.released && (!(u.carry && u.carry.t === T.thing) || o.wait && !u.possessed && !u.ownHands)) { giveBack(u.ownHands); if (sim.handsAbort) sim.handsAbort(u); L.delete(u); continue; }
      stepOne(sim, u, T); if ((o.off != null || o.freed != null) && u.ownHands) shoulders(u, T, sim.time);
    }
    if (TF.men.on && sim.drones && sim.drones.list && sim.drones.list.length) menStep(sim);
  }
  TF.step = step;

  const TH = S.thingsModel, HB = S.handleModel, GM = S.gripsModel;
  if (!TH || !HB) return;
  /* (a battle's own members are declared, soldier-shape.ts: _throwers, the men throwing so) */
  (TH.subs || (TH.subs = [])).push(function (sim     , h        )       {
    const L = sim._throwers; if (!L || !L.size) return;
    for (const u of L) if (u.throwing && u.throwing.own) carryHands(u, u.throwing, TH.subT, h);
  });
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'throwhands',
    reads: ['units', 'things', 'men'], writes: ['units', 'things'],
    phase: 'end', after: ['grips'], before: ['things'],
    when: (sim     ) => TF.on && !!(sim._throwers && sim._throwers.size || TF.men.on && sim.drones && sim.drones.list && sim.drones.list.length),
    run(sim     ) { step(sim); },
  });

  /* ---- what he throws ---------------------------------------------------------------------------------------------------------------------------- */

  /* the place he holds a thing by, in its own axes from its middle: a pistol by its grip, a rifle by its two; else null */
  function gripsOf(t     )              {
    const f = TB.grips[t.kind]; if (!f) return null;
    const c = t.cz != null ? t.cz - t.h / 2 : 0;
    return f(t).map((g    ) => [g[0], g[1], g[2] - c]);
  }
  const longGun = (t     ) => t.K && t.K.carry === 'gun';
  /* What he will throw with these hands: { t, X (his own hands that have it), item (out of his kit) } or { why } */
  function whatIn(sim     , u     , hands        , o     )      {
    const G = u.ownHands, L = G && G.L, R = G && G.R, both = hands === 'both', mine = both ? [R, L] : [hands === 'L' ? L : R];
    const having = (t     ) => [R, L].filter((X     ) => X && X.t === t);
    if (u.carry2 || u.carry && u.carry.t && (u.carry.t.team || u.carry.t.pair || u.carry.mode === 'rim')) return { why: 'His hands are full' };
    let t = o.thing;
    if (t) {
      if (!sim.things || sim.things.indexOf(t) < 0) return { why: 'It is not there' };
      if (t.held === u && t.gripped) return { t, X: having(t) };
      if (t.held === u && u.carry && u.carry.t === t) return { t, X: [], carried: true };
      if (t.held) return { why: 'It is in another man\'s hands' };
      if (u.carry) return { why: 'His hands are full' };
      const p = mine.map((X     , i        ) => X && X.p || handHome(sim, u, both ? (i ? -1 : 1) : hands === 'L' ? -1 : 1));
      if (mine.some((X     ) => X && X.t)) return { why: 'His hand is full' };
      if (!p.some((q    ) => sqrt((q[0] - t.px) ** 2 + (q[1] - t.py) ** 2 + (q[2] - t.pz) ** 2) < TF.near + t.rad)) return { why: 'It is out of his reach' };
      return { t, X: [] };
    }
    if (G) {
      if (both) { if (R.t && L.t && R.t !== L.t) return { why: 'He has a thing in each hand' }; t = R.t || L.t; }
      else { t = mine[0].t; }
      if (t) return { t, X: having(t) };
    }
    if (u.carry && u.carry.t) return { t: u.carry.t, X: [], carried: true };
    if (o.kit === false) return { why: 'Nothing in his hand to throw' };
    if (G && (L.t || R.t)) return { why: 'Nothing in that hand to throw' };
    return { t: null, X: [], kit: true };
  }
  /* where a hand of his is, if nothing says: before him at his chest */
  function handHome(sim     , u     , k        )     {
    const y = faceOf(u), G = footOf(sim, u), B = TB.chainBody(sim, u), z = (B.hipH + B.trunk) * clamp(u._ph != null ? u._ph : 1, 0.4, 1) - 0.12;
    return [u.x + cos(y) * 0.42 - sin(y) * 0.12 * k, u.y + sin(y) * 0.42 + cos(y) * 0.12 * k, G + z];
  }
  function faceOf(u     )         {
    const G = u.ownHands; if (G && G.V && u.possessed) return G.V.yaw;
    return typeof u.facing === 'number' ? u.facing : u.angle || 0;
  }
  /* The gun in his hands out of his kit (kit.ts, as handle.ts weaponThrow has it), where he holds it: before him, its barrel the way he faces, or at o.pose { p, F along it, R across, U up } as the page draws it */
  function outOfKit(sim     , u     , o     , eye        )      {
    if (!sim.thingOfItem) return null;
    const it = sim.kitLetGoGun && sim.kitLetGoGun(u, 'thrown') || sim.kitLetGoLong && sim.kitLetGoLong(u, 'thrown');
    if (!it) return null;
    const y = faceOf(u), G = footOf(sim, u), Q = o.pose, p = Q && Q.p || [u.x + cos(y) * 0.45, u.y + sin(y) * 0.45, G + eye - 0.25];
    const t = sim.thingOfItem(it, { x: p[0], y: p[1], z: p[2], yaw: Q && Q.F ? atan2(Q.F[1], Q.F[0]) : y });
    if (!t) { if (sim.kitTakeNow) sim.kitTakeNow(u, it); return null; }
    if (Q && Q.F && Q.R) { const q = qAxes(Q.F, Q.R); t.qw = q[0]; t.qx = q[1]; t.qy = q[2]; t.qz = q[3]; TH.api.matrix(t); }
    t.vx = u._vx || 0; t.vy = u._vy || 0; t.vz = 0; t.wx = t.wy = t.wz = 0;
    return { t, it };
  }

  /* how long his hand takes to a place d away with kg in it: a least-jerk reach, no faster than an arm goes and no harder than his shoulder gives (hands.ts's law) */
  function reachT(sim     , u     , d        , kg        , n        )         {
    const BMo = S.bodyMotor && S.bodyMotor.reach || { vmax: 4.5, amax: 45 }, api = S.handlingModel && S.handlingModel.api;
    let a = BMo.amax; if (S.handReachA && api && api.manOf) a = S.handReachA(api.manOf(sim, u), kg, n);
    return max(1.875 * d / BMo.vmax, sqrt(5.774 * d / max(1, a)));
  }

  /* which way he throws it with these hands, with what body, and the thing as the chain takes it (in both hands turned so that its longest lies across him) */
  const bigOf = (t     ) => longGun(t) || t.m > TB.oneHandMax || max(t.l, t.w, t.h) > 0.9;
  function wayFor(sim     , u     , t     , hands        , quick         , low         )      {
    const two = hands === 'both' || bigOf(t), side = !two && hands === 'L' ? -1 : 1, st0 = ST[two ? quick ? 'snap2' : 'over2' : quick ? 'snap' : 'over'];
    const O0 = TB.objOf(t), d = [O0.l, O0.w, O0.h].sort((x, y) => x - y);
    return { two, side, st: low ? lowWay(st0) : st0, B: TF.bodyFor(sim, u, side, two, low), O: two ? { m: O0.m, l: d[0], w: d[1], h: d[2], kind: O0.kind, id: O0.id } : O0 };
  }

  /* ---- the order ------------------------------------------------------------------------------------------------------------------------------------ */

  /* P.throwFrom(u, 'R' | 'L' | 'both', { at, lead, quick, thing, effort, pose, palm, kit, exact }): the man throws what he has at `at`.
       at      a place { x, y, z }, a drone, a man, or anything with x, y, z (and vx, vy, vz if it moves)
       wait    true: his arm goes back and he waits for the word (P.throwHold)
       lead    true, or left out: where it will be; false: where it is now; 'loft': where it is now, no higher than their meeting asks for
       quick   true: a snap throw, from where his hand is; false: a full one; left out: a full one if there is time for it before it is on him
       effort  the share of all his strength (1)
       pose    a gun out of his kit: where the page has it
       palm    { R: { f, n }, L: { f, n } }: how his hands are drawn as he begins (f the way the fingers point, n the way the palm faces, world), so that
               the thing goes on lying in his hand as it is seen to
       kit     false: only what is in his own hands or his arms
       exact   no error of his (for a test)
     -> the throw's record (u.throwing: it leaves his hand at record.t0 + record.W.tRel; record.thing; record.own.short: it cannot get there), or { why } */
  P.throwFrom = function (           u     , hands        , o      )      {
    const sim = this, no = (why        ) => { TF.stats.refused++; return { why }; };
    o = o || {};
    if (!TF.on || !TB.on || !TH.on || !HB.on) return no('He cannot throw it so');
    if (!u || !u.alive || u.incapacitated || u.zombie || (u.downUntil || 0) > sim.time) return no('He cannot');
    if (u.vehicle || u.mounted != null) return no('Not from in there');
    const ph = u._ph != null ? u._ph : u.posture === 'crouch' ? 0.55 : u.posture === 'prone' ? 0.12 : 1;
    if (u.posture === 'prone' || ph < 0.3) return no('Not from lying down');
    if (u.hands || u.throwing || u.ownHands && u.ownHands.jug) return no('His hands are busy');
    const at = markOf(sim, o.at); if (!at) return no('Nothing to throw at');
    let which = hands === 'L' || hands === 'both' ? hands : 'R';
    const I = u.injury && u.injury.limbs, dead = (k        ) => !!(I && (k === 'L' ? I.lArm : I.rArm) >= 0.9);
    if (which === 'both' ? dead('L') || dead('R') : dead(which)) return no(which === 'both' ? 'He has not both arms to throw with' : 'That arm is no use to him');
    const w = whatIn(sim, u, which, o); if (w.why) return no(w.why);
    const B0 = TB.chainBody(sim, u), b = sim.bodyOf ? sim.bodyOf(u) : null, eye0 = b && b.seg && b.seg.eye || B0.H * 0.93;
    const low = ph < 0.8, sag = clamp(eye0 * (1 - ph), 0, B0.hipH - TF.low.hip);
    let t = w.t, item      = null;
    if (!t) { const k = outOfKit(sim, u, o, eye0 - sag); if (!k) return no('Nothing in his hands to throw'); t = k.t; item = k.it; }
    /* back as it was, if he cannot */
    const holds = w.X.map((X     ) => ({ X, H: X.H, loc: X.loc, want: X.want }));
    const undo = (why        ) => {
      if (item) { if (u.carry && u.carry.t === t) HB.letGo(sim, u, t, null); if (sim.kitTakeNow) sim.kitTakeNow(u, item); }
      return no(why);
    };
    if (bigOf(t) && which !== 'both') { if (dead('L') || dead('R')) return undo('It wants both his arms'); which = 'both'; }
    if (t.m > TF.twoMax) return undo('It is too heavy to throw so');
    /* what he judges wrongly this once, his own (sim.handDraw: from him and the moment, not the battle's run of chances) */
    const FO = S.fallOfShotModel || {}, sk = TB.skillOf(sim, u), sv = (n        ) => sim.skill ? sim.skill(u, n) : 0.5, V = TB.vary, lerp = (a          , k        ) => a[0] + (a[1] - a[0]) * clamp(k, 0, 1);
    const rnd = TB.api.rngOf(Math.floor((sim.handDraw ? sim.handDraw(u, 0x7424) : 0.5) * 4294967296)), ga = () => o.exact ? 0 : TB.api.gauss(rnd);
    const fear = clamp(u.suppression || 0, 0, 1), tired = clamp(u.fatigue || 0, 0, 1);
    const er = clamp(lerp(FO.range || [0.22, 0.07], sv('observation')) * ga(), -0.6, 0.8), ev = clamp(lerp(FO.lead || [0.6, 0.18], sv('marksmanship')) * ga(), -1, 1.5), ea = lerp(V.aim, sk) * (1 + fear) * ga();
    /* how long he has, if it is coming at him: what its growing tells him, right but for his judgement of its speed */
    const K1 = whereIs(sim, at), d1 = K1 ? [K1.p[0] - u.x, K1.p[1] - u.y, K1.p[2] - footOf(sim, u) - eye0] : [1, 0, 0], in1 = K1 ? -dot(K1.v, unit(d1)) * (1 + ev) : 0;
    const quick = o.quick != null ? !!o.quick : in1 > 1 && len(d1) / in1 < TF.hurry, { two, side, st, B, O } = wayFor(sim, u, t, which, quick, low), thick = [O.l, O.w, O.h].sort((x, y) => x - y)[1];

    /* how he has it: by what (in its own axes), where that is and how it goes, in his own frame as he faces now */
    const face = faceOf(u), G = u.ownHands, G0 = footOf(sim, u), cf = cos(face), sf = sin(face), qt = [t.qw, t.qx, t.qy, t.qz], qf = [cos(face / 2), 0, 0, -sin(face / 2)];
    const mineP = (p    )     => { const x = p[0] - u.x, y = p[1] - u.y; return [x * cf + y * sf, -x * sf + y * cf, p[2] - G0]; };
    const mineV = (v    )     => { const x = v[0] - (u._vx || 0), y = v[1] - (u._vy || 0); return [x * cf + y * sf, -x * sf + y * cf, v[2]]; };
    const X0 = w.X[0], gr = gripsOf(t), hold0 = (p    ) => { const q = GM && GM.holdOn ? GM.holdOn(t, p) : null; return q && q.at ? q.at.slice() : [0, 0, 0]; };
    const a1 = X0 ? X0.at.slice() : gr ? gr[0] : hold0(G && (side < 0 ? G.L : G.R).p || handHome(sim, u, side)), a0 = two ? [0, 0, 0] : a1;
    const r0 = qrot(qt, a0), at0 = [t.px + r0[0], t.py + r0[1], t.pz + r0[2]], p0 = mineP(at0);
    const wt = qrot(qt, [t.wx, t.wy, t.wz]), vr = cross(wt, r0), v0 = w.X.length || w.carried ? mineV([t.vx + vr[0], t.vy + vr[1], t.vz + vr[2]]) : [0, 0, 0];
    const eye = eye0, shz = B.hipH + B.trunk - sag, sh0 = two ? [0, 0, shz] : [0, side * B.hw, shz];
    /* his hand on it as he begins (as the page has it drawn; or the way his forearm goes, his palm in), and so how it lies in his hand */
    const drawn = (k        ) => { const D = o.palm && (k > 0 ? o.palm.R : o.palm.L); return D && D.f && D.n ? qmul(qf, qAxes(D.f, D.n)) : null; };
    let q0 = !two && drawn(side) || lieOf(p0, sh0, side);
    if (two) { const h = qrot(q0, [1, 0, 0]); q0 = qAxes(h, cross([0, 1, 0], h)); }
    const i0 = qmul(qconj(q0), qmul(qf, qt));
    /* a long gun in both hands goes across him */
    let i1                  = null;
    if (two && max(t.l, t.w, t.h) > 0.45) { const x = qrot(i0, t.l >= t.h && t.l >= t.w ? [1, 0, 0] : t.h >= t.w ? [0, 0, 1] : [0, 1, 0]); i1 = near4(qmul(qFrom(x, [0, 0, x[2] < 0 ? -1 : 1]), i0), i0); }

    /* how he takes his own arm to be, and what his muscles and his fingers do this once */
    const bias = o.exact ? 1 : max(0.6, 1 + lerp(V.belief, sk) * TB.api.gauss(TB.api.rngOf(TB.api.seedOf(sim, u) ^ 0x7a11)));
    const sF = lerp(V.force, sk) * (1 + 0.8 * fear + 0.5 * tired), sR = lerp(V.release, sk), noise = new Float64Array(N);
    for (let j = 0; j < N; j++) noise[j] = 1 + sF * ga();
    const late = sqrt(sR * sR + (!two && side < 0 ? TF.late * TF.late : 0)) * (1 + fear) * ga(), eps = clamp(o.effort != null ? o.effort : 1, 0.1, 1);

    const own      = {
      which, quick, legs: quick || low || sqrt((u._vx || 0) ** 2 + (u._vy || 0) ** 2) > 0.3, lead: o.lead != null ? o.lead : true, at, seen: null,
      eye, sag, zh: B.hipH - sag, cb: 1, sb: 0, k: dragOf({ l: t.l, w: t.w, h: t.h, m: t.m }), er, ev, ea, bias, a0, i0, i1, q0, d0: [0, 0, 0], v0, mid: null, go: null, wy: null, wl: null, wu: null, back: 0, face,
      wait: !!o.wait, out: 0.012 + max(0, min(O.h, O.w) * 0.5 - len(a0)), half: max(0.035, thick / 2 + 0.01), HR: null, HL: null, qR: drawn(1), qL: drawn(-1), aR: null, aL: null, sR: null, sL: null, free: null, freed: null, off: null, offT: 0, had: null, gun: false, hands: !!G, at4: null, H: null, kr: 0, kn: 0, E: null, rel: null, short: false, fly: 0,
    };
    for (const h of holds) if (h.X.side > 0) own.HR = h.H; else own.HL = h.H;   // how each hand has it (grips.ts, fingers.ts), for the drawing of its fingers
    /* the angle he must throw at, the run of the chain that gives it, and how long he takes to wind up: each asks for the others, so three times round */
    const f3 = new Float64Array(60), kc      = {}, kr      = {}, qs = new Float64Array(N);
    const joints = (a     ) => { for (let j = 0; j < N; j++) qs[j] = a[NAMES[j]] || 0; return qs; };
    TB.fk(B, st, O, joints(st.ready), f3, kr); TB.fk(B, st, O, joints(st.set), f3, kc);
    const gs = placed(side, kc.obj), far = len([gs[0] - st.set.s - p0[0], gs[1] - p0[1], gs[2] - sag - p0[2]]), tr0 = reachT(sim, u, far, t.m, two ? 2 : 1);
    /* (and by way of over his forehead: to where it goes up from, in the first part of it) */
    const gr0 = placed(side, kr.obj), tr1 = st.via ? reachT(sim, u, len([gr0[0] - st.ready.s - p0[0], gr0[1] - p0[1], gr0[2] - sag - p0[2]]), t.m, 2) / TF.first : 0;
    let Tw = max(st.least || TF.least, tr0, tr1, quick ? 0 : st.wind + st.windKg * O.m), el = st.el, q      = null, dir      = null;
    for (let i = 0; i < 3; i++) {
      const k = known(B, st, O, el, eps, side), m = middleOf(k, i1 || i0, a0), l = sqrt(m.v[0] * m.v[0] + m.v[1] * m.v[1]) || 1;
      dir = k.dir; own.mid = m; own.cb = m.v[0] / l; own.sb = m.v[1] / l;
      q = aimOf(sim, u, own, m, Tw + k.t, k.s); if (!q) return undo('Nothing to throw at');
      Tw = max(Tw, 1.875 * abs(wrap(q.yaw - face)) / TF.turn);
      const e1 = askFor(st.name, q.th); if (e1 === el) break; if (i < 2) el = e1;
    }
    const Ws = Object.assign({}, st, { wind: Tw / (0.8 + 0.2 * eps), windKg: 0, back: quick ? TF.backQuick : TF.back });
    const W = TB.whole(B, Ws, O, { eps, el, late, noise, dir });
    own.go = middleOf(atRelease(W.run, side), i1 || i0, a0);
    /* from where it is to the chain's own first place, and the turns' signs settled */
    const g0 = placed(side, kr.obj), s0 = qAxes(placed(side, kr.handDir), placed(side, kr.palm)); own.d0 = [p0[0] - g0[0] + st.ready.s, p0[1] - g0[1], p0[2] - g0[2] + sag]; own.q0 = near4(q0, s0);
    if (own.q0 !== q0) { own.i0 = [-i0[0], -i0[1], -i0[2], -i0[3]]; if (i1) own.i1 = [-i1[0], -i1[1], -i1[2], -i1[3]]; }
    own.wy = newWay(face, wrap(q.yaw - face), W.tWind); own.wl = newWay(0, q.lean, W.tWind); own.wu = newWay(q.up, 0, W.tWind); own.back = q.bearing; own.short = q.short; own.fly = q.t;
    /* where each hand begins */
    const handP = (k        )     => mineP(G && (k < 0 ? G.L : G.R).p || handHome(sim, u, k));
    if (two) for (const k of [1, -1]) {
      const X = w.X.find((x     ) => x.side === k), a = X ? X.at.slice() : i1 && gr && gr.length > 1 ? gr[k > 0 === (qrot(i1, [1, 0, 0])[2] < 0) ? 0 : 1] : !w.X.length && gr && k > 0 ? gr[0] : null;
      if (k > 0) { own.aR = a; own.sR = a && !i1 ? null : handP(k); } else { own.aL = a; own.sL = a && !i1 ? null : handP(k); }
    } else {
      const X = G && (side > 0 ? G.L : G.R), k = -side;
      own.free = { p: handP(k), v: X && X.v ? mineV(X.v) : [0, 0, 0], full: !!(X && X.t && X.t !== t) };
    }
    const K0 = own.seen.p, plan      = { W, st: Ws, O, B, yaw: q.yaw, aim: q.bearing, eps, el, short: q.short, late, R: q.R, belief: null, style: st.name, most: 0, side, own };

    /* and he does it: out of his own hands (or off the ground by his hand) into the throw's */
    if (!w.carried) {
      for (const h of holds) if (GM) GM.letGo(sim, h.X);
      HB.takeUp(sim, u, t);
      u.carry.blend = HB.hold.blend;
    }
    if (!(sim.handsStart(u, 'throw', { toward: { x: K0[0], y: K0[1], z: K0[2] }, thing: t, plan, bare: !!G || !!item }) > 0) || !u.throwing) {
      if (item) return undo('His hands are busy');
      if (!w.carried) { HB.letGo(sim, u, t, null); for (const h of holds) if (GM) { GM.take(sim, u, h.X, t, h.H); h.X.loc = h.loc; h.X.want = h.want; } }
      return no('His hands are busy');
    }
    own.had = w.carried ? null : holds; own.gun = !!(G && G.gun === t);
    if (G && G.gun === t) G.gun = null;
    if (q.short) TF.stats.short++;
    return u.throwing;
  };
  /* The chain worked out beforehand for what he has in these hands, at the angles most throws want: one run of it a call (some 10 ms; the
     first of all several times that), so that the order itself costs one run and not three. For the page to call now and then while the player holds a thing.
     -> true while there is more to work out */
  P.throwReady = function (           u     , hands        , quick          , thing      )          {
    const G = u && u.ownHands, X = G && (hands === 'L' ? G.L : hands === 'both' ? G.R.t ? G.R : G.L : G.R), t = thing || X && X.t || u && u.carry && u.carry.t;
    if (!TF.on || !t || t.m > TF.twoMax || !u.alive) return false;
    const w = wayFor(this, u, t, hands, !!quick, (u._ph != null ? u._ph : 1) < 0.8), n = TF.stats.runs;
    for (const el of [0.1, 0.2, 0, 0.3, 0.4, -0.1]) { known(w.B, w.st, w.O, el, 1, w.side); if (TF.stats.runs > n) return true; }
    return false;
  };
  /* The place he throws at, while he winds up (the player's look, each frame): a place, a drone or a man, as P.throwFrom takes them. -> whether it can still
     change anything */
  P.throwAim = function (           u     , at     )          {
    const T = u && u.throwing; if (!T || !T.own || T.released) return false;
    const m = markOf(this, at); if (m) T.own.at = m;
    return this.time - T.t0 < T.W.tRel - TF.wait;
  };

  /* The throw held back: on, his arm goes back and waits; off, he throws, from that moment (at: the battle's time of it, between two steps). Told off before
     his arm is back, it goes straight through. -> whether he is waiting, or will */
  P.throwHold = function (           u     , on         , at         )          {
    const T = u && u.throwing, o = T && T.own; if (!o || T.released) return false;
    if (on) { if (o.wait || this.time - T.t0 < T.W.tWind) o.wait = true; return o.wait; }
    if (!o.wait) return false;
    const t = clamp(at != null ? at : this.time, this.time - 0.05, this.time + 0.05), back = this.time - T.t0 > T.W.tWind - 1e-6; if (back) keep(u, T, t, 0); o.wait = false;
    return false;
  };

  /* The throw thought better of, while it is held back (throwHold): what he has stays in his hands, and they are his own again, from where they are, while he
     comes back to how he stood. -> true; false: he is throwing it, or it has gone */
  P.throwDown = function (           u     )          {
    const T = u && u.throwing, o = T && T.own, G = u && u.ownHands, t = T && T.thing;
    if (!o || T.released || !G || !o.had || !o.wait) return false;
    o.offT = into(T, this.time); o.off = o.freed = this.time; giveBack(G); shoulders(u, T, this.time); HB.letGo(this, u, t, null);
    for (const h of o.had) { GM.take(this, u, h.X, t, h.H); h.X.loc = h.loc; h.X.want = true; h.X.v = [t.vx, t.vy, t.vz]; }   // (his arm waits: the hand is as still as what it holds, and not at the speed it came back with)
    if (o.gun) G.gun = t; if (u.hands && u.hands.act === 'throw' && this.handsAbort) this.handsAbort(u); u.throwing = T;
    return true;
  };

  /* ---- the battle's men ------------------------------------------------------------------------------------------------------------------------------------

     An FPV on its last run at a man who has been warned of it and has no cover by him (air-guard.ts droneWarn: u.dodgeFrom, he waits to throw
     himself aside). With rounds in his gun he shoots (droneFire), and a magazine that will be in before the thing is on him he goes on with. With none, or his
     gun jammed, he throws the gun at it, in time for it to have left his hand when he jumps: a pistol snapped from one hand, a rifle in both from behind
     his head. A man more afraid than that does nothing but wait. */
  const TRIED = new WeakSet     ();
  /* when his gun will fire again: now; when his hands are done with it (a magazine, a stoppage); or not at all */
  function loadedAt(sim     , u     )         {
    const q = u.stoppage, t = q && q.broken ? Infinity : max(u.reloadUntil || 0, q && q.until || 0);
    return t > sim.time ? t : u.rounds > 0 ? sim.time : Infinity;
  }
  function menStep(sim     )       {
    const M = TF.men;
    for (const d of sim.drones.list) {
      if (d.kind !== 'fpv' || d.state !== 'TERMINAL' || !d.target || d.target.vehicle || TRIED.has(d)) continue;
      const u = sim.unitById(d.target.id);
      if (!u || !u.alive || u.dodgeFrom !== d.id || u.manual || u.possessed) continue;
      if (u.hands && u.hands.act !== 'reload' || u.carry || u.posture === 'prone') continue;
      const G = sim.heightAt ? sim.heightAt(u.x, u.y) : 0, one = u.weapon === 'PISTOL' || u.activeSlot === 'secondary', dx = d.x - u.x, dy = d.y - u.y, dz = d.z - G - 1.2;
      const v = sqrt((d.vx || 0) ** 2 + (d.vy || 0) ** 2 + (d.vz || 0) ** 2) || 30, off = sqrt(dx * dx + dy * dy + dz * dz), leap = S.airGuardModel ? S.airGuardModel.dodgeAt : 24, need = one ? 0.5 : 0.78;
      /* so that it is out of his hand as he jumps; and not once it is too near for that */
      if (off > leap + v * need || off < v * need) continue;
      const ready = loadedAt(sim, u); if (ready <= sim.time || ready + M.raise < sim.time + off / v) continue;
      TRIED.add(d);
      if (sim.fearNow && sim.fearNow(u) > M.fear) continue;
      if (u.hands) sim.handsAbort(u);
      const T = sim.throwFrom(u, one ? 'R' : 'both', { at: d, lead: true, quick: one });
      if (T && !T.why) { TF.stats.men++; u.intent = 'FPV coming at him, nothing to shoot: throwing his gun at it'; }
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);

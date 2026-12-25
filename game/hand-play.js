/* GENERATED from src/hand-play.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Small things in the hand (piece 2) — his hands in the player's: a pointer and two buttons made into two hands.

   grips.ts moves a man's hands and holds what they hold; fingers.ts says where the fingers go. This file turns what the player
   does (the pointer's counts, two buttons or keys, each with its own moment) into where each hand goes and when it opens. It
   knows nothing of the page: the page hands it the counts and the presses, and so does the simulated player that tries it
   (tests/hand-player.cjs), through the same few doors.

     A CLICK       takes what he looks at (the corner, edge or handle marked) and keeps it: the hand comes back before him and goes
                   where he looks. Another puts it down where he looks, or, looking at another small thing, takes that as well.
     A PRESS       held, makes the pointer that hand: it moves across what he sees as far as his look would have gone, and he goes on
                   looking where he was. Let go slowly, the hand opens there. Let go in a flick, it throws.
     A TURN        (a key held) the pointer turns what the hand holds, or two hands hold.
     TWO HANDS     on one thing: with both buttons down it goes with the pointer; with one, that hand moves and the thing turns about the other,
                   as it does in anybody's hands. A thing one hand cannot lift is taken with both at one click, a palm to each side of it.

   THE THROW. A finger leaves a button some hundredths of a second early or late, and a pointer has no weight. So the speed of a flick
   is the quickest it was within 6 hundredths before the button came up and 5 after (his fingers open over those 5: the thing goes
   when they have), and a flick up is read as a man reads his own throw, by how high and how far to a side:
         up      v = v0 (s / v0) ^ b        s the flick's own speed, v0 = 4.2 m/s (90 cm high), b = 0.5: twice the flick is twice as high
         across  d = 40 cm for each 20 degrees the flick leans: straight up, it comes down where it went; leaned in, in his other hand
   The hand is then driven to that speed by his arm, with no more than his arm has (grips.ts), and what flies is what left it.
   HIS OWN PRACTICE. The rest is the man's, not the player's, and grows with his handling: he brings a throw meant for a hand some of
   the way to where that hand is (help.side), keeps the height of his last few throws (help.beat), and carries what he
   catches in from the side to where he throws from.
   THE OTHER HAND. There is one pointer. A free hand goes by itself to where a thing he threw will come down, as anybody's does,
   in what time and as far as his arm can; it closes on it only if the player holds that hand's button (early is as good as
   on time), and a hand that is late, or a throw past his reach, is a drop.
   A bottle or a knife is thrown with a whole turn (or two) of the wrist, so that its neck or handle comes back to a hand.
     HIS GUN       comes off his hands and back into them as the battle has it (hands.ts handsFree, handsGun): he lets go of his rifle and it hangs
                   on its sling, his left hand free as it leaves the fore-end and his right a tenth of a second after; and back, what he holds is let go
                   of, his right hand goes to the grip where it hangs and his left meets the fore-end as it comes up.

   S.handPlayModel.on false: the hands go with his look, as before. EST unless a source is named. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const TH = S.thingsModel, GM = S.gripsModel, FM = S.fingersModel, SO = S.solidsModel;
  if (!TH || !GM || !FM || !SO) return;
  const DM = root.CinderDMath;   // the battle's own maths: the same bits in every browser (dmath.ts)
  const sqrt = Math.sqrt, abs = Math.abs, min = Math.min, max = Math.max, sin = DM.sin, cos = DM.cos;
  const clamp = (x        , a        , b        ) => x < a ? a : x > b ? b : x;

  const PM      = S.handPlayModel = {
    on: true,
    gain: 0.0021,     // rad a count: his look's own (pov-control.ts), so the pointer feels the same whichever it moves
    servo: 11,        // Hz: how quickly his hand answers (its force, its speed and its reach are the arm's own, grips.ts)
    /* places before him: ahead, out to the hand's side, up from his eye as he stands (m). He throws from inside and catches outside, as every
       juggler is taught: two things thrown across each other pass, at the height they meet, by just how much further out he catches than
       he throws (catch - ready = 22 cm: two things of 5 cm and 6 cm to their corners, and 11 to spare; at 17 cm one run in five of a practised
       player's ended with two of them striking each other in the air) */
    limp: [0.03, 0.24, -0.86],   // an arm that is of no use to him: hanging at his side
    rest: [0.34, 0.2, -0.5], kept: [0.47, 0.11, -0.22], ready: [0.44, 0.08, -0.33], catch: [0.44, 0.3, -0.33],
    far0: 0.3, far1: 0.62,                    // m ahead of his eye: how near and how far the wheel can have what he keeps (his arm's reach)
    pair: [0.42, 0, -0.32],                   // the middle of a thing held in both hands
    out: 0.55,        // m: how far ahead an empty hand goes, pressed at nothing
    down: [0.35, 0.6],                        // rad of look below level: from where to where what he moves comes down over what he looks at
    box: { az: 0.4, up: 0.24, down: 0.46 },   // rad: how far from the middle of his look a hand goes before his look goes with it
    tap: 0.25, still: 30, begun: 8, dwell: 0.15, haste: 25, // s, counts: a press shorter and stiller than this is a click; stiller than that, no flick had begun in it; and a look that went further than this in so long has only just come
    /* a flick: read over this long (s), from this long before the button came up to this long after; no slower than this (m/s) */
    fit: 0.03, back: 0.06, follow: 0.05, least: 0.9,
    /* how hard his arm gets his hand going in a throw (m/s^2: 4 m/s in a tenth of a second, an overarm throw's hand being some three times that; EST), and
       the most it takes over it past the button (s) */
    push: 45, late: 0.11,
    easy: 30,          // m/s^2: how hard a long way with something in the hand is begun and ended at the most, so that it stays in the hand (EST)
    v0: 4.2, b: 0.5, lo: 1.5, hi: 7.5,        // m/s
    lean: 0.35, over: 0.4,                    // rad of lean for this many metres to a side
    side: 1.1,                                // rad: a flick leaning more than this is a shove, as it was, not a throw up
    splay: 0.5,       // rad: two handles in one hand, the one in its heel turned out from the other (EST: two clubs' heads side by side, 7 cm, over half their length)
    help: { side: 0.85, beat: 0.5 },          // the most a practised man does of it (a man of no handling 0.4 of this)
    see: 0.1,         // s: before he sees where a throw will come down
    carry: 0.24,      // s: bringing what he caught to where he throws from
    give: 0.3,        // the share of the thing's own speed his hand has as he takes it
    turn: 0.004,      // rad a count, turning what he holds
    spin: 0.85,       // s of flight for each whole turn of a bottle or a knife
    clear: 0.03, room: 0.22,                  // m: how clear of what stands on a table he lifts a thing before it goes across, and how far round it he looks for that
    most: 0.075,      // m: the biggest thing (its middle to its farthest) two of which go in one hand
    /* his gun held at the ready: his right hand on its grip and his left on its fore-end (as the places above); and how far through its coming up his left meets it */
    gun: { grip: [0.1, 0.08, -0.22], fore: [0.34, 0.08, -0.2], meet: 0.55 },
    /* m/s^2: how hard he steps off, turns and pulls up while something of his is on its way down to a hand. What is up goes on as it was thrown, so
       a man who changes his pace by a over the time F it has left is a F^2 / 2 from under it: at 0.7 m/s^2 and 0.8 s that is 22 cm, as far as a hand goes to
       meet it. (From standing to a walk in two seconds, with three things going round.) */
    calm: 0.7,
    far: 2.5,         // m from his eye: no further off than this is anything looked at (what he can get to, bending and going down on his heels, is asked of his body)
    paces: 1.1,       // m: a small thing he cannot reach where he stands he goes a step or two to
    pace: 0.25,       // m: and no less than this, which his legs take for where he is (locomotion.ts arrive, 0.18 m)
    chin: 0.35, eyes: 0.25, low: 1.0,   // (handPlayEye) m: nearer under his face than this he hardly turns to a thing; rad: how near under the middle of what he sees he keeps what he takes, looking lower than that
    bow: 0.18,        // m: how much further than his arm he goes for what is coming down, leaning (20 degrees of his trunk)
    stats: { presses: 0, throws: 0, caught: 0, dropped: 0, puts: 0 },
  };

  /* and whether there is any (locomotion.ts asks): the most his legs may do, or as much as they like */
  PM.steady = function (L     , now        )         { for (const a of L.air) if (a.to && now < a.t0 + a.F + 0.05) return PM.calm; return Infinity; };

                     
  const qmul = (a          , b          ) => [
    a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
    a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
  const qrot = (q          , v    )     => { const [w, x, y, z] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; };
  const qnorm = (q          ) => { const n = sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]) || 1; return [q[0] / n, q[1] / n, q[2] / n, q[3] / n]; };
  const qaxis = (a    , th        ) => { const s = sin(th / 2); return [cos(th / 2), a[0] * s, a[1] * s, a[2] * s]; };
  const dot = (a    , b    ) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a    , b    )     => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a    ) => sqrt(dot(a, a));
  const unit = (a    )     => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const scale = (a    , k        )     => [a[0] * k, a[1] * k, a[2] * k];
  const add = (a    , b    , k = 1)     => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
  /* the least turn that brings unit a onto unit b */
  const qfrom = (a    , b    ) => { const d = dot(a, b); if (d < -0.9999) return qaxis(unit(cross(a, abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), Math.PI); const c = cross(a, b); return qnorm([1 + d, c[0], c[1], c[2]]); };
  const slerp = (a          , b          , k        ) => {
    let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1; if (d < 0) { d = -d; s = -1; }
    if (d > 0.9995) return qnorm([a[0] + (s * b[0] - a[0]) * k, a[1] + (s * b[1] - a[1]) * k, a[2] + (s * b[2] - a[2]) * k, a[3] + (s * b[3] - a[3]) * k]);
    const th = DM.acos(d), sn = sin(th), x = sin((1 - k) * th) / sn, y = s * sin(k * th) / sn; return [a[0] * x + b[0] * y, a[1] * x + b[1] * y, a[2] * x + b[2] * y, a[3] * x + b[3] * y];
  };
  const ease = (x        ) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

  /* ---- what it keeps for a man in the player's hands ------------------------------------------------------------------------ */
  function playOf(sim     , u     )      {
    const G = GM.handsOf(sim, u);
    if (G.play) return G.play;
    const per = sim.ensurePerson && !u.zombie ? sim.ensurePerson(u) : null, hd = per && per.skills && per.skills.handling != null ? per.skills.handling : 0.5;
    const hand = (side        ) => {
      const X = side === 'L' ? G.L : G.R; X.f = PM.servo; X.fr = 1;
      return { side, sg: side === 'L' ? -1 : 1, X, mode: 'rest', down: null       , kept: false, was: false, click: null       , ride0: [0, 0, 0], ride1: [0, 0, 0], over: null       , lift: 0, clear: 0, segs: []         , on: false, had: null       , thr: null       , put: null       , coming: null       , free: 0, own: false, turned: false, stay: false, bends: false, put0: false, up0: 0, next: null       , late: null       , far: 0, farOf: null        };
    };
    return (G.play = {
      sim, u, G, L: hand('L'), R: hand('R'), drive: null       , on: null       , both: null       , pair: null       , turn: false, sens: 1, speed: 1, skill: hd,
      gaze: 0.95, near: 1, probe: null       , pts: [{ t: -1e9, x: 0, y: 0 }], x: 0, y: 0, ev: []         , air: []         , mark: null       , floor: null       ,
      E0: null       , E1: null       , vE: [0, 0, 0], wE: 0, t0: 0, t1: 0, pitch: 0, beat: { n: 0, v: 0, t: -9 }, quiet: -9, log: []         , away: false,
      eyes: { t: null       , b: 0, b0: 0 },   // how far down his look is drawn to what he is taking (eyesOn; rad), now and a step ago
      home: null       ,   // on the way back to his gun: { T1 (it is up), at (where his left is to meet it) }
      way: null       ,    // on his way to stand where he can take what a hand was sent for (wayTo): { x, y, H, mark, until, off }
    });
  }
  PM.of = playOf;

  /* ---- the pointer: where it was at any moment (counts), from its own samples ------------------------------------------------ */
  function ptr(L     , t        )           {
    const A = L.pts; let i = A.length - 1;
    if (t >= A[i].t) return [A[i].x, A[i].y];
    while (i > 0 && A[i - 1].t > t) i--;
    if (i === 0) return [A[0].x, A[0].y];
    const a = A[i - 1], b = A[i], k = (t - a.t) / max(1e-6, b.t - a.t);
    return [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k];
  }

  /* ---- his body's own frame: ahead, to his right, up, from his eye as he stands upright --------------------------------------- */
  function eyeAt(L     , t        )      {
    const a = L.E0, b = L.E1; if (!a || !(L.t1 > L.t0)) return b;
    const k = clamp((t - L.t0) / (L.t1 - L.t0), 0, 1); let dy = b.yaw - a.yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k, yaw: a.yaw + dy * k };
  }
  function toWorld(E     , q    )     { const c = cos(E.yaw), s = sin(E.yaw); return [E.x + c * q[0] - s * q[1], E.y + s * q[0] + c * q[1], E.z + q[2]]; }
  function toBody(E     , p    )     { const c = cos(E.yaw), s = sin(E.yaw), x = p[0] - E.x, y = p[1] - E.y; return [c * x + s * y, -s * x + c * y, p[2] - E.z]; }
  const wayWorld = (E     , v    )     => { const c = cos(E.yaw), s = sin(E.yaw); return [c * v[0] - s * v[1], s * v[0] + c * v[1], v[2]]; };
  const wayBody = (E     , v    )     => { const c = cos(E.yaw), s = sin(E.yaw); return [c * v[0] + s * v[1], -s * v[0] + c * v[1], v[2]]; };
  /* his body's own speed over the ground this step (m/s, world) */
  function walk(L     )     { const a = L.E0, b = L.E1, dt = L.t1 - L.t0; return a && dt > 0 ? [(b.x - a.x) / dt, (b.y - a.y) / dt, 0] : [0, 0, 0]; }

  /* ---- a hand's way: pieces, each from one place and speed to another, with the pointer's own way added where it has it ---------- */
  function segAt(H     , t        )      { const A = H.segs; let i = A.length - 1; while (i > 0 && A[i].t0 > t) i--; return A[i]; }
  /* a piece at a moment: its place, how it goes, and how that changes ([p, v, a], his frame; the pointer's own part has no a: what is
     coming of it nobody knows) */
  function along(L     , s     , t        )       {
    const D = s.t1 - s.t0, x = D > 0 ? clamp((t - s.t0) / D, 0, 1) : 1, x2 = x * x, x3 = x2 * x, p = [0, 0, 0], v = [0, 0, 0], w = [0, 0, 0], on = D > 0.004 && t <= s.t1 && t >= s.t0;
    const a = 2 * x3 - 3 * x2 + 1, b = (x3 - 2 * x2 + x) * D, c = 3 * x2 - 2 * x3, d = (x3 - x2) * D, past = min(0.1, max(0, t - s.t1));
    for (let k = 0; k < 3; k++) {
      const e = s.p0[k] - s.p1[k];
      p[k] = a * s.p0[k] + b * s.v0[k] + c * s.p1[k] + d * s.v1[k] + s.v1[k] * past;
      v[k] = on ? (6 * x2 - 6 * x) * e / D + (3 * x2 - 4 * x + 1) * s.v0[k] + (3 * x2 - 2 * x) * s.v1[k] : past < 0.1 ? s.v1[k] : 0;
      w[k] = on ? ((12 * x - 6) * e / D + (6 * x - 4) * s.v0[k] + (6 * x - 2) * s.v1[k]) / D : 0;
    }
    if (s.ptr) {
      /* the pointer's speed over its last hundredth of a second or so: what a mouse that speaks 125 times a second can tell of it. One that has stopped
         says no more: silent for longer than that, it stands still */
      const q = ptr(L, t), la = L.pts[L.pts.length - 1].t, z = min(t, la), o = ptr(L, z), r = ptr(L, z - 0.012), dx = (q[0] - s.ref[0]) * s.g, dy = -(q[1] - s.ref[1]) * s.g, still = clamp(2 - (t - la) / 0.012, 0, 1) * s.g / 0.012, ux = (o[0] - r[0]) * still, uy = -(o[1] - r[1]) * still;
      p[0] += dy * s.up[0]; p[1] += dx; p[2] += dy * s.up[2]; v[0] += uy * s.up[0]; v[1] += ux; v[2] += uy * s.up[2];
    }
    return [p, v, w];
  }
  /* A place over his head or out before his face that his arm is too short for comes in toward his eye along his look at it, so the hand stays
     where the pointer has it in what he sees and only comes nearer, as a hand raised does. (Lower and further out he bends to it: grips.ts.) */
  function within(L     , H     , q    )     {
    if (!H.sg) return q;   // (a thing in both hands)
    const G = L.G, sh = [-0.07, G.half * H.sg, -G.drop], e = add(q, sh, -1), l = len(e), up = ease((e[2] / max(l, 1e-6) - 0.1) / 0.35), r = G.arm * GM.reach - 0.03 + (1 - up) * 0.5;
    if (l <= r) return q;
    /* k with |k q - sh| = r, the greater */
    const A = dot(q, q), B = dot(q, sh), C = dot(sh, sh) - r * r, disc = B * B - A * C; if (!(disc > 0)) return add(sh, e, r / l);
    return [q[0], q[1], q[2]].map(c => c * clamp((B + sqrt(disc)) / A, 0.2, 1));
  }
  function stateB(L     , H     , t        )       {
    const M = L.pair; if (!M || H === M || H.X.t !== M.t) return stateOwn(L, H, t);
    /* one of two hands on one thing: where the thing is to be and how it is to lie put it there (pairStep) */
    const A = lies(M, t), o = qrot(A.q, H.X.at);
    if (M.still) { const e = add(o, qrot(A.q, heldAt(M, M.still)), -1); return H === M.still ? [M.pS.slice(), [0, 0, 0], [0, 0, 0]] : [add(M.pS, e), cross(A.w, e), [0, 0, 0]]; }
    const Z = stateOwn(L, M, t); return [add(Z[0], o), add(Z[1], cross(A.w, o)), Z[2]];
  }
  /* a hand's hold on the thing of a pair (its own axes): as it is, or, when it has let go inside this step, as it was */
  function heldAt(M     , H     )     { return H.X.t === M.t && H.X.at || M.at[H.side]; }
  /* how a thing in both hands is to lie at a moment (his body's frame), and how fast that turns */
  function lies(M     , t        )      {
    const T = M.slew; if (!T) return { q: M.q, w: [0, 0, 0] };
    const x = clamp((t - T.t) / T.T, 0, 1), k = T.ease ? ease(x) : x, r = x > 0 && x < 1 || !T.ease && x <= 1 ? (T.ease ? 6 * x * (1 - x) : 1) * T.th / T.T : 0;
    return { q: x >= 1 ? T.q1 : slerp(T.q0, T.q1, k), w: [T.ax[0] * r, T.ax[1] * r, T.ax[2] * r] };
  }
  function slewOf(q0          , q1          , t        , T        , eased         )      {
    const e = qmul(q1, [q0[0], -q0[1], -q0[2], -q0[3]]), s = e[0] < 0 ? -1 : 1, n = sqrt(e[1] * e[1] + e[2] * e[2] + e[3] * e[3]);
    return { q0, q1, t, T: max(1e-3, T), ease: eased, th: 2 * DM.atan2(n, abs(e[0])), ax: n > 1e-9 ? [s * e[1] / n, s * e[2] / n, s * e[3] / n] : [0, 0, 1] };
  }
  /* A piece of its way told in the world and not by his look (s.world: a hand busy among things on a table: it does not go round with him when he looks at the
     next one), as his body's frame has it at a moment */
  function told(L     , Z      , t        )       {
    const E = eyeAt(L, t), p = toBody(E, Z[0]), r = wayWorld(E, p), u = L.vE, v = Z[1];
    return [p, wayBody(E, [v[0] - u[0] + L.wE * r[1], v[1] - u[1] - L.wE * r[0], v[2] - u[2]]), wayBody(E, Z[2])];
  }
  function stateOwn(L     , H     , t        )       {
    const s = segAt(H, t), Z = along(L, s, t); if (s.world) return told(L, Z, t); if (s.with) { const Q = shoulder(L, H, t); return [add(Z[0], Q[0]), add(Z[1], Q[1]), Z[2]]; } if (!s.ptr) return Z;
    const p = within(L, H, Z[0]), e = 0.001, v = Z[1], a = within(L, H, add(Z[0], v, e)), b = within(L, H, add(Z[0], v, -e));
    /* and how far along his look it rides over what is under it (rideStep), from the step's start to its end */
    const A = H.ride0, B = H.ride1, D = L.t1 - L.t0, k = D > 0 ? clamp((t - L.t0) / D, 0, 1.2) : 1, q = D > 0 ? 1 / D : 0;
    return [[p[0] + A[0] + (B[0] - A[0]) * k, p[1] + A[1] + (B[1] - A[1]) * k, p[2] + A[2] + (B[2] - A[2]) * k],
      [(a[0] - b[0]) / (2 * e) + (B[0] - A[0]) * q, (a[1] - b[1]) / (2 * e) + (B[1] - A[1]) * q, (a[2] - b[2]) / (2 * e) + (B[2] - A[2]) * q], Z[2]];
  }
  const placeB = (L     , H     , t        )     => stateB(L, H, t)[0];
  const speedB = (L     , H     , t        )     => stateB(L, H, t)[1];
  /* where his hand really is at the start of this step, and how it goes, carried on to t (his frame) */
  function realAt(L     , H     , t        )       { const X = H.X, E = eyeAt(L, L.t0), v = wayBody(E, add(X.v, walk(L), -1)); return [add(toBody(E, X.p), v, max(0, t - L.t0)), v]; }
  /* a new piece from t on: to p1 (his frame; o.world: a place in the world; o.with: going with his shoulder as he bends) in T seconds, there at v1. from: where the hand really is, else where it was to be */
  function go(L     , H     , t        , p1    , T        , o      )      {
    let p0    , v0    ; const X = H.X;
    if (o && o.real || !H.segs.length) { const E = eyeAt(L, t); p0 = X.p ? toBody(E, X.p) : p1; v0 = X.p ? wayBody(E, add(X.v, walk(L), -1)) : [0, 0, 0]; }
    else { p0 = placeB(L, H, t); v0 = speedB(L, H, t); }
    if (o && o.with) { const Q = shoulder(L, H, t); p0 = add(p0, Q[0], -1); v0 = add(v0, Q[1], -1); }
    if (o && o.world) { const E = eyeAt(L, t), r = wayWorld(E, p0), w = wayWorld(E, v0), u = L.vE; v0 = [w[0] + u[0] - L.wE * r[1], w[1] + u[1] + L.wE * r[0], w[2] + u[2]]; p0 = toWorld(E, p0); }
    const s      = { t0: t, t1: t + max(1e-3, T), p0, v0, p1, v1: o && o.v1 || [0, 0, 0], ptr: false, ref: null, g: 0, up: null, world: !!(o && o.world), with: !!(o && o.with), end: null };
    if (o && o.ptr) hold(L, H, s, t);
    const A = H.segs; while (A.length && A[A.length - 1].t0 >= t - 1e-9) A.pop();
    A.push(s); return s;
  }
  /* the pointer on a piece: metres a count at the hand's own distance, and the plane it moves in: upright before him, tipping over
     toward the way he looks as he looks down at a table (up the picture is then away from him) */
  function hold(L     , H     , s     , t        )       {
    const d = clamp(len(add(s.p1, wayBody(L.E1, L.G.off), -1)), 0.4, 0.9), b = 0.9 * ease((-L.pitch - 0.45) / 0.6);   // from his eye as he is bent
    s.ptr = true; s.ref = ptr(L, t); s.g = PM.gain * L.sens * d; s.up = [sin(b), 0, cos(b)];
    H.ride0 = [0, 0, 0]; H.ride1 = [0, 0, 0]; H.over = null; H.lift = 0; H.level = null;
  }

  /* ---- over a table ---------------------------------------------------------------------------------------------------------------
     A pointer moves in two ways and a table has three. So a hand that drags a thing over something (looking down at it) carries it as
     anybody does: over what is under the pointer, not through it. Along the line of his look to the hand (s d, from his eye as he stands: from his
     eye as he is bent, the hand's place moved the line and the line the hand, and it swung to and fro), the first place s where what he
     holds would stand clear of what is under it:
         s = (z + b + c - eye_z) / d_z     z the top it is over, b from his hand down to the lowest point of what he holds, c how clear
     c is 5 cm while the hand moves and nothing when it stops: a thing moved slowly slides on the table, and one put
     on another is put there by pointing. The wheel lifts it (H.lift). It is still his arm that carries it, and what it meets it knocks.
     It goes down to a table only when he looks down at one (PM.down); looking ahead, what he holds stays up before him, and only never goes through. */
  function lowest(t     )         { const G = t.geo; if (G && G.kind === 'ball') return t.pz - G.r; const Q = t.pts || [], R = t.R; let z = 0; for (let i = 0; i + 2 < Q.length; i += 3) z = min(z, R[6] * Q[i] + R[7] * Q[i + 1] + R[8] * Q[i + 2]); return t.pz + z; }
  function highest(t     )         { const G = t.geo; if (G && G.kind === 'ball') return t.pz + G.r; const Q = t.pts || [], R = t.R; let z = 0; for (let i = 0; i + 2 < Q.length; i += 3) z = max(z, R[6] * Q[i] + R[7] * Q[i + 1] + R[8] * Q[i + 2]); return t.pz + z; }
  /* the tops near him: { z, on (is a place x, y over it, r about it) } */
  function topsNear(sim     , L     , held     , all          )        {
    const E = L.E1, out        = [];
    for (const t of sim.things || []) {
      /* (an empty hand goes over a table and against a small thing on it, not over that) */
      if (t === held || t.held || !held && !all && FM.canHold(L.u, t) || t === L.L.X.t || t === L.R.X.t || abs(t.px - E.x) > 1.7 + t.rad || abs(t.py - E.y) > 1.7 + t.rad || t.pz > E.z + 0.3) continue;
      const B = !t.geo && t.box, R = t.R;
      if (B) {
        /* a box: its own frame's sides, and the top of it as it stands */
        const c = [t.px + R[0] * B[3] + R[1] * B[4] + R[2] * B[5], t.py + R[3] * B[3] + R[4] * B[4] + R[5] * B[5], t.pz + R[6] * B[3] + R[7] * B[4] + R[8] * B[5]], ex = abs(R[0]) * B[0] + abs(R[1]) * B[1] + abs(R[2]) * B[2], ey = abs(R[3]) * B[0] + abs(R[4]) * B[1] + abs(R[5]) * B[2], ez = abs(R[6]) * B[0] + abs(R[7]) * B[1] + abs(R[8]) * B[2];
        if (R[8] > 0.95) { const h = sqrt(R[0] * R[0] + R[3] * R[3]) || 1, cx = R[0] / h, cy = R[3] / h; out.push({ z: c[2] + ez, t, on: (x        , y        , r        ) => abs(cx * (x - c[0]) + cy * (y - c[1])) < B[0] + r && abs(-cy * (x - c[0]) + cx * (y - c[1])) < B[1] + r }); }
        else out.push({ z: c[2] + ez, t, on: (x        , y        , r        ) => abs(x - c[0]) < ex + r && abs(y - c[1]) < ey + r });
      } else { const q = 0.75 * t.rad; out.push({ z: highest(t), t, on: (x        , y        , r        ) => (x - t.px) ** 2 + (y - t.py) ** 2 < (q + r) * (q + r) }); }
    }
    const pr      = L.probe || (L.probe = { near: [], rad: 1.4, px: 0, py: 0, pz: 0 }); pr.px = E.x; pr.py = E.y; pr.pz = E.z - 0.7;
    if (TH.api.nearBoxes) {
      TH.api.nearBoxes(sim, pr, 0);
      for (let i = 0; i + 1 < pr.near.length; i += 2) { const o = pr.near[i], b = pr.near[i + 1], c = cos(o.yaw || 0), s = sin(o.yaw || 0); if (b.z + b.h < E.z - 0.05) out.push({ z: b.z + b.h, t: null, on: (x        , y        , r        ) => abs(c * (x - b.x) + s * (y - b.y)) < b.w / 2 + r && abs(-s * (x - b.x) + c * (y - b.y)) < b.d / 2 + r }); }
    }
    return out;
  }
  /* UP FIRST. What stands on a table is not swept off it when he takes one thing from among the others, puts one down there, or his hand comes away: while the
     lowest of what it has (or the hand, empty) is under the top of something on its way, it stays over its place, whatever his look does meanwhile, and goes up;
     clear of that by PM.clear it goes where it was going. As anybody lifts a glass out from between others.
     k: where it is going (his frame), T: in what time */
  function away(sim     , L     , H     , t0        , k    , T        , along          )       {
    const X = H.X, t = X.t, s = segAt(H, t0); X.along = !!along && !s.world; if (!s.world && !s.ptr && s.with === !!along && len(add(s.end || s.p1, k, -1)) <= 0.004 && !(len(s.v1) > 0 && !s.end)) return;
    const E = L.E1, p = X.p, lo = t ? lowest(t) : p[2] - FM.r, b = p[2] - lo, sh = along ? shoulder(L, H, t0)[0] : [0, 0, 0], w = toWorld(E, add(k, sh)), cx = t ? t.px : p[0], cy = t ? t.py : p[1], r = t ? 0.6 * t.rad + 0.02 : FM.r + 0.005; let z = -1e9;
    if (lo < E.z - 0.35 && !L.air.length) for (const q of topsNear(sim, L, t, true)) {
      if (q.z <= z || q.z < lo - PM.clear) continue;
      if (q.on(cx, cy, r + PM.room)) { z = q.z; continue; }   // (its way is clear now, and across the next bottle in a moment, when he looks round)
      for (let i = 1; i <= 6; i++) { const f = i / 6; if (q.on(cx + (w[0] - p[0]) * f, cy + (w[1] - p[1]) * f, r)) { z = q.z; break; } }
    }
    const need = z + b + PM.clear;
    if (p[2] < need - 0.012 && need < E.z - 0.05 && !(H.up0 && t0 - H.up0 > 0.8)) {   // (or his arm does not go that high)
      if (!H.up0) H.up0 = t0; if (s.world && abs(s.p1[2] - need) < 0.004 && t0 < s.t1 + 0.1) return;
      const q = toWorld(eyeAt(L, t0), placeB(L, H, t0)); go(L, H, t0, [q[0], q[1], need], 0.08 + 0.55 * (need - p[2]), { world: true });
      if (H.sg && t && X.q && !H.stay) stay(L, H, t0); return;
    }
    H.up0 = 0; if (H.stay) { H.stay = false; X.turn = null; }
    if (w[2] < need) k = [k[0], k[1], min(need, E.z - 0.08) - E.z - sh[2]];
    const by = roundBy(L, H, toBody(L.E0, X.p), k);
    if (by) { const T1 = max(T, sqrt(5.774 * by.D / PM.easy)); go(L, H, t0, by.p, T1 * by.f, { v1: by.v(T1), with: !!along }).end = k; go(L, H, t0 + T1 * by.f, k, T1 * (1 - by.f), { with: !!along }); }
    else go(L, H, t0, k, T, { with: !!along }); X.along = !!along;
  }
  /* A HAND BEHIND HIM (his arm was back to throw, and he thought better of it) comes round by the outside of his shoulder, and both together over his head, where a straight
     way would take it through his face. p, where it is; k, where it is going (his frame) -> the place it goes by, how far the whole way is (D), how much of it is
     till there (f), and how it passes in a way of T seconds; null: it is not behind him */
  function roundBy(L     , H     , p    , k    )      {
    if (!(p[0] < -0.12) || k[0] < 0) return null; const G = L.G, q     = H.sg ? [0.02, H.sg * (G.half + 0.26), -G.drop + 0.04] : [0.02, 0, 0.24], a = len(add(q, p, -1)), b = len(add(k, q, -1)), D = a + b, d = unit(add(k, p, -1));
    return { p: q, D, f: clamp(a / D, 0.15, 0.85), v: (T        )     => scale(d, 1.5 * D / T) };
  }
  /* its turn kept as it is in the world too: a knife lifted off a table is not swung round over it by his look */
  function stay(L     , H     , t        )       {
    const X = H.X, q0 = X.q.slice(), y0 = eyeAt(L, t).yaw; H.stay = true;
    X.turn = (now        ) => ({ q: qmul(qaxis([0, 0, 1], y0 - L.E1.yaw), q0), w: [0, 0, -L.wE] });
  }
  function rideStep(sim     , L     , dt        )       {
    for (const H of [L.L, L.R, L.pair]) {
      if (!H) continue; H.ride0 = H.ride1; if (!H.on) continue;
      const X = H.X, t = X.t, s0 = segAt(H, L.t1); if (!s0.ptr) continue;
      /* The pointer moves the hand by as much as his look would have gone across what he sees, at the hand's own distance from his eye as it now is: what
         it has moved so far is made part of the way, and it goes on from there at the present gain (P0 before what it rides, Q where it is) */
      { const Q = placeB(L, H, L.t0), P0 = along(L, s0, L.t0)[0], c = ptr(L, L.t0), dx = (c[0] - s0.ref[0]) * s0.g, dy = -(c[1] - s0.ref[1]) * s0.g, m = [dy * s0.up[0], dx, dy * s0.up[2]];
        for (let k = 0; k < 3; k++) { s0.p0[k] += m[k]; s0.p1[k] += m[k]; } s0.ref = c; s0.g = PM.gain * L.sens * clamp(len(add(Q, wayBody(L.E1, L.G.off), -1)), 0.3, 1.1) * clamp(len(P0) / max(0.2, len(Q)), 0.4, 1.5); }
      if (L.pair && H !== L.pair) { H.ride1 = [0, 0, 0]; H.over = null; continue; }   // one hand turning it about the other
      /* how fast the pointer moves the hand: what it holds clear of the table when it does, down on it when it stops (an empty hand stays down, and
         pushes what it meets) */
      const V = along(L, s0, L.t1)[1], sp = len(V), want = t ? 0.05 * ease((sp - 0.04) / 0.3) : 0, cl = H.clear || 0; H.clear = cl + (want - cl) * (1 - DM.exp(-dt / (want > cl ? 0.05 : 0.14)));
      const E = L.E1, e = within(L, H, along(L, s0, L.t1)[0]), l = max(1e-3, len(e)), d = [e[0] / l, e[1] / l, e[2] / l]; let D = [0, 0, 0]; H.over = null;
      if (d[2] < -0.2 && !L.air.length) {
        const w0 = ease((-L.pitch - PM.down[0]) / (PM.down[1] - PM.down[0])), b = (t ? X.p[2] - lowest(t) : FM.r + 0.001) + H.clear + H.lift, cx = t ? t.px - X.p[0] : 0, cy = t ? t.py - X.p[1] : 0, r = t ? 0.6 * t.rad : 0.03; let best = 9, on      = null;
        const at = (z        ) => (z + b - E.z) / d[2], spot = (s        ) => toWorld(E, [d[0] * s, d[1] * s, d[2] * s]);
        /* (what it will be over in a tenth of a second as well as what it is: it is up before it gets there) */
        const W = wayWorld(E, V);
        for (const q of topsNear(sim, L, t)) { const s = at(q.z); if (!(s > 0.2 && s < best && s < 1.35)) continue; const w = spot(s), x = w[0] + cx, y = w[1] + cy, k = s / l; if (q.on(x, y, r) || q.on(x + 0.05 * k * W[0], y + 0.05 * k * W[1], r) || q.on(x + 0.1 * k * W[0], y + 0.1 * k * W[1], r)) { best = s; on = q; } }
        const g = sim.heightAt ? sim.heightAt(E.x + 0.5 * cos(E.yaw), E.y + 0.5 * sin(E.yaw)) : 0, sg = at(g); if (sg > 0.2 && sg < best && sg < 1.75) { best = sg; on = { z: g, t: null }; }
        /* past the edge of a table his hand stays at the height it has been working at: it does not drop to what lies a hand's length lower (a click there
           sends it down, or a new press) */
        if (H.level != null && (!on || on.z < H.level - 0.2)) { const s = at(H.level); if (s > 0.2 && s < 1.35) { best = s; on = { z: H.level, t: null, off: true }; } }
        if (on && (on.t || on.off || on.z > g + 0.05 || L.pitch < -0.7) && inReach(L, spot(best))) { const f = (best < l ? 1 : w0) * (best - l); D = [d[0] * f, d[1] * f, d[2] * f]; if (!on.off && (best < l || w0 > 0.5)) { H.over = { z: on.z, on: on.t, clear: H.clear + H.lift }; H.level = on.z; } }
      }
      /* (no faster than his hand follows) */
      const A = H.ride0, q = add(D, A, -1), k = min(1 - DM.exp(-dt / 0.045), 2.5 * dt / max(1e-6, len(q))); H.ride1 = add(A, q, k);
    }
  }

  /* ---- where the pointer goes: to one hand, to a thing in both, or to none ------------------------------------------------------------ */
  const other = (L     , H     ) => H === L.L ? L.R : L.L;
  function pairOf(L     )      { const a = L.L.X.t; return a && a === L.R.X.t ? a : null; }
  /* what goes with the pointer when it is this hand's: the hand; or, of a thing in both hands, the thing (taken with both, or both buttons down) */
  function moved(L     , H     )      { const M = L.pair; return M && (L.both === M.t || L.L.down && L.R.down) ? M : H; }
  function driveTo(L     , H     , t        )       {
    const W = H ? moved(L, H) : null, was = L.on, M = L.pair; if (L.drive === H && was === W) return;
    const p = W ? (W.segs.length || M ? placeB(L, W, t) : toBody(eyeAt(L, t), W.X.p)) : null, s = W && W.segs.length && !(M && W !== M) ? segAt(W, t) : null, pS = M && W && W !== M ? placeB(L, other(L, W), t) : null;
    if (was) {
      was.on = false;
      if (M && M.still) unturn(M, t);
      else if (was.mode === 'hold' && was.X.t) go(L, was, t, add(placeB(L, was, t), speedB(L, was, t), 0.05), 0.12);
    }
    L.drive = H; L.on = W; if (!W) return;
    if (M && W !== M) { M.still = other(L, W); M.pS = pS; W.segs = [rest(t, p )]; }
    if (W.stay) { W.stay = false; W.X.turn = null; }
    const far = s && s.t1 > t && !s.ptr; W.on = true; go(L, W, t, far ? s.world ? toBody(eyeAt(L, t), s.p1) : s.p1 : p , far ? s.t1 - t : 0.08, { ptr: true });
  }
  /* it was being turned about one hand: from here its middle has a way of its own again */
  function unturn(M     , t        )       { if (!M.still) return; const m = add(M.pS, qrot(lies(M, t).q, heldAt(M, M.still)), -1); M.still = null; M.segs = [rest(t, m)]; }
  /* a piece that stays where it is */
  const rest = (t        , p    )      => ({ t0: t, t1: t, p0: p.slice(), v0: [0, 0, 0], p1: p.slice(), v1: [0, 0, 0], ptr: false, ref: null, g: 0, up: null });
  /* which it should be now: the hand whose button is down and that holds something; of two, the one the next thing is coming down to, for that is the one
     that has to throw what it has (the rule every juggler is taught), or with nothing in the air the one pressed last; else a hand pressed at nothing,
     feeling about */
  function chooseDrive(L     , t        )       {
    const A = [L.L, L.R].filter(H => H.down && H.mode === 'hold' && H.X.t); let H = null;
    if (A.length) {
      H = A.length > 1 && A[1].down.t > A[0].down.t ? A[1] : A[0];
      if (A.length > 1) { let b = Infinity; for (const a of L.air) if (a.to && a.t0 + a.F > t && a.t0 + a.F < b) { b = a.t0 + a.F; H = L[a.to]; } }
    }
    else { const B = [L.L, L.R].filter(q => q.down && q.mode === 'feel'); if (B.length) H = B.indexOf(L.drive) >= 0 ? L.drive : B[0]; }
    driveTo(L, H, t);
  }

  /* The speed of the flick a button came up on (m/s at the hand: [to his right, up]), the quickest it was round that moment. from: when the button went down.
     What the pointer did before that was his look's, on its way to something, and no part of a throw */
  function flick(L     , H     , t        , known        , from         )      {
    const s = segAt(H, t), g = s && s.g || PM.gain * L.sens * 0.55, k = g * L.speed; let best = [0, 0], bs = -1;
    for (let a = t - PM.back; a <= min(t + PM.follow, known) + 1e-9; a += 0.005) {
      const p = ptr(L, a), q = ptr(L, from == null ? a - PM.fit : min(a, max(a - PM.fit, from))), v = [(p[0] - q[0]) * k / PM.fit, -(p[1] - q[1]) * k / PM.fit], sp = v[0] * v[0] + v[1] * v[1];
      if (sp > bs) { bs = sp; best = v; }
    }
    return { v: best, speed: sqrt(max(0, bs)) };
  }
  PM.flick = flick;

  /* How far his legs will have taken him in T seconds (world, m): on as he goes, coming round to the way and the pace he is told at no more than calm (which
     is all his legs do while something is up): v T, and of what he has still to change, d m/s, 1/2 a t1^2 + d (T - t1) of it, t1 = d / a the time it takes.
     A juggler who walks knows where he is going, and throws to there */
  function going(L     , T        )           {
    const u = L.u, v = walk(L), c = u.ctrl, p = u.path && u.path[0], x = v[0] * T, y = v[1] * T; if (!u.possessed || !c) return [x, y];
    let wx = 0, wy = 0; if (c.moving && p) { const a = p.x - u.x, b = p.y - u.y, l = Math.hypot(a, b); if (l > 0.05) { wx = a / l * (u._V || 0); wy = b / l * (u._V || 0); } }
    const dx = wx - v[0], dy = wy - v[1], d = Math.hypot(dx, dy); if (d < 0.05) return [x, y];
    const t1 = min(T, d / PM.calm), k = (PM.calm * t1 * t1 / 2 + d * (T - t1)) / d; return [x + dx * k, y + dy * k];
  }

  /* What throw that flick is (his frame): { v: the thing's own speed, spin (rad/s about his right), F (s of flight), to (the hand it is for) } */
  function throwOf(L     , H     , f     , p    )      {
    const t = H.X.t || H.thr && H.thr.t, sk = 0.4 + 0.6 * clamp(L.skill, 0, 1), g = TH.g, r = f.v[0], up = f.v[1], a = DM.atan2(r, up);
    if (!(up > 0) || abs(a) > PM.side) {
      /* a shove to a side, or down: as it was, a little away from him */
      return { v: [0.25 * f.speed, r, up], spin: 0, F: 0, to: null };
    }
    let vz = clamp(PM.v0 * Math.pow(max(up, 0.2) / PM.v0, PM.b), PM.lo, PM.hi);
    const B = L.beat; if (B.n && L.t1 - B.t < 2.5 && abs(vz - B.v) < 0.35 * B.v) vz += PM.help.beat * sk * (B.v - vz);
    const zc = PM.catch[2], F = (vz + sqrt(max(0, vz * vz + 2 * g * max(-0.3, p[2] - zc)))) / g;
    /* where it comes down by the flick alone; the hand it is for; and how far he brings it there himself */
    let y = p[1] + PM.over * a / PM.lean, to      = null, bd = 0.5;
    if (H.sg) for (const Q of [L.L, L.R]) { const d = abs(y - PM.catch[1] * Q.sg); if (d < bd) { bd = d; to = Q; } }
    if (to) y += PM.help.side * sk * ease((0.55 - bd) / 0.25) * (PM.catch[1] * to.sg - y);
    const n = t && t.hilt ? max(1, Math.round(F / PM.spin)) : 0;
    /* (and as much further on as he will be himself: it leaves with the way he has now) */
    const w = walk(L), G = going(L, F), o = wayBody(L.E1, [(G[0] - w[0] * F) * sk, (G[1] - w[1] * F) * sk, 0]);
    return { v: [(PM.catch[0] - p[0] + o[0]) / F, (y - p[1] + o[1]) / F, vz], spin: n ? -2 * Math.PI * n / F : 0, F, to: to ? to.side : null };
  }
  PM.throwOf = throwOf;

  /* ---- a throw: his hand goes on for the time his fingers take to open, and the thing goes ------------------------------------------ */
  function throwIt(L     , H     , t        , from        )       {
    const X = H.X; H.mode = 'throw'; H.on = false; if (L.on === H) { L.on = null; L.drive = null; }
    H.thr = { tr: t, tl: t + PM.follow, t: X.t, T: null, spun: null, from }; H.kept = false; planThrow(L, H, t);
  }
  /* its way, laid again each step while the flick is still being read */
  function planThrow(L     , H     , from        )       {
    const K = H.thr, X = H.X, t0 = max(K.tr, from); let D = K.tl - t0; if (D < 0.004) return;
    const f = flick(L, H, K.tr, max(L.t1, K.tr), K.from), [p, v] = realAt(L, H, t0);
    /* no flick (yet): the hand comes to rest where it is, and what it does with what it holds is settled when it would have opened (step) */
    if (!(f.speed > PM.least)) { go(L, H, t0, add(p, v, 0.03), 0.08, { real: true }); return; }
    const letAt = (a        ) => { for (const Q of H.sg ? [X] : [L.L.X, L.R.X]) Q.letAt = a; };   // (from both hands: both let go of it together)
    if (!K.gone) { K.gone = true; letAt(K.tl); PM.stats.throws++; L.quiet = max(L.quiet, K.tr + 0.35); }   // what is left of the flick is the flick's: his look does not go with it
    /* (from where his hand will be when it opens: it is still gathering speed) */
    let T = throwOf(L, H, f, add(p, v, D)); const th = K.t; for (let i = 0; i < 2; i++) T = throwOf(L, H, f, add(add(p, v, D / 2), T.v, D / 2)); K.T = T;
    let vh = T.v.slice();
    /* a hand that was not going yet (the other had the pointer, or his finger left the button before the flick) takes the time an arm takes to get there */
    { const D1 = min(len(add(vh, v, -1)) / PM.push, K.tr + PM.late - t0); if (D1 > D + 1e-6) { D = D1; K.tl = t0 + D; letAt(K.tl); T = K.T = throwOf(L, H, f, add(add(p, v, D / 2), T.v, D / 2)); vh = T.v.slice(); } }
    /* his arm ends before that: the hand is up to its speed, and opens, that much sooner */
    { const G = L.G, sh = [-0.07, G.half * H.sg, -G.drop], r = G.arm * GM.reach - (H.sg ? 0.02 : 0.05), out = (d        ) => len(add([p[0] + (v[0] + vh[0]) * d / 2, p[1] + (v[1] + vh[1]) * d / 2, p[2] + (v[2] + vh[2]) * d / 2], sh, -1)); if (out(D) > r) { let lo = 0.012, hi = D; for (let i = 0; i < 8; i++) { const m = (lo + hi) / 2; if (out(m) > r) hi = m; else lo = m; } D = min(D, lo); K.tl = t0 + D; letAt(K.tl); } }
    /* The thing turns about his hand, so his hand goes slower or faster than its middle by the way it turns: by the turn he gives it, and by what swing it has
       besides (w, as he feels it in his hand by now; a bottle a flick has jerked to one side went a third of a metre a second further that way than he meant) */
    const w0 = K.spun ? K.spun(t0) : 0;
    if (X.t && H.sg) {
      const E = eyeAt(L, t0), c = wayBody(E, [th.px - X.p[0], th.py - X.p[1], th.pz - X.p[2]]), W = wayBody(E, qrot([th.qw, th.qx, th.qy, th.qz], [th.wx, th.wy, th.wz]));
      if (len(c) > 0.01) vh = add(vh, cross([W[0], T.spin || W[1], W[2]], T.spin ? qrot(qaxis([0, 1, 0], D * (w0 + T.spin) / 2), c) : c), -1);
    }
    const A = H.segs; while (A.length > 1 && A[A.length - 1].t0 >= t0 - 1e-9) A.pop();
    const s = { t0, t1: K.tl, p0: p, v0: v, p1: [p[0] + (v[0] + vh[0]) * D / 2, p[1] + (v[1] + vh[1]) * D / 2, p[2] + (v[2] + vh[2]) * D / 2], v1: vh, ptr: false, ref: null, g: segAt(H, t0).g, up: null };
    A.push(s);
    /* and after it, a tenth of a second of the same way, stopping */
    A.push({ t0: K.tl, t1: K.tl + 0.13, p0: s.p1, v0: vh, p1: add(s.p1, vh, 0.045), v1: [0, 0, 0], ptr: false, ref: null, g: 0, up: null });
    H.free = K.tl + 0.1;
    if (T.spin && H.sg) {
      const q0 = X.q ? X.q.slice() : null, w = T.spin, D2 = D, t2 = t0; K.spun = (now        ) => w0 + (w - w0) * clamp((now - t2) / D2, 0, 1);
      if (q0) X.turn = (now        ) => { const x = clamp((now - t2) / D2, 0, 1), th2 = D2 * (w0 * x + (w - w0) * x * x / 2), ws = w0 + (w - w0) * x; return { q: qmul(qaxis([0, 1, 0], th2), q0), w: wayWorld(L.E1, [0, ws, 0]), a: x < 1 ? wayWorld(L.E1, [0, (w - w0) / D2, 0]) : null }; };
    }
  }

  /* ---- where a thing in the air will be ------------------------------------------------------------------------------------------------ */
  /* its way from now for up to T seconds (world): the battle's own flight (things.ts: gravity, the drag of its mean face, its free turn): rows
     { t, p (its middle, or its handle's), v } */
  function flight(sim     , t     , T        )        {
    const h = 1 / 120, out        = [], A = Math.pow(t.l * t.w * t.h, 2 / 3), kd = 0.5 * TH.rho * (t.geo && t.geo.kind === 'ball' ? 0.47 * Math.PI * t.geo.r * t.geo.r : 1.05 * A) / t.m; let p = [t.px, t.py, t.pz], v = [t.vx, t.vy, t.vz], now = sim.time || 0;
    const H = t.hilt, m = H ? [(H.a[0] + H.b[0]) / 2, (H.a[1] + H.b[1]) / 2, (H.a[2] + H.b[2]) / 2] : null;
    let q = [t.qw, t.qx, t.qy, t.qz], w = [t.wx, t.wy, t.wz];
    for (let i = 0; i <= T / h; i++) {
      if (m) { const r = qrot(q, m), W = qrot(q, w), c = cross(W, r); out.push({ t: now, p: add(p, r), v: add(v, c), d: unit([-r[0], -r[1], -r[2]]) }); }
      else out.push({ t: now, p: p.slice(), v: v.slice(), d: null });
      const sp = len(v), k = sp > 2 ? kd * sp : 0;
      v = [v[0] - h * k * v[0], v[1] - h * k * v[1], v[2] - h * (TH.g + k * v[2])]; p = add(p, v, h); now += h;
      if (m) {
        const I = [t.Ix, t.Iy, t.Iz]; w = [w[0] - h * (I[2] - I[1]) * w[1] * w[2] / I[0], w[1] - h * (I[0] - I[2]) * w[2] * w[0] / I[1], w[2] - h * (I[1] - I[0]) * w[0] * w[1] / I[2]];
        const a = len(w); if (a > 1e-6) q = qnorm(qmul(q, qaxis([w[0] / a, w[1] / a, w[2] / a], a * h)));
      }
    }
    return out;
  }
  PM.flight = flight;
  /* Where a hand would meet it: { t, p, v (his frame) }: of the places it comes down through within his arm's reach and in time for his hand, the
     one nearest where he likes to catch; a handle with what it holds above the hand, not under it */
  function meeting(sim     , L     , H     , t     )      {
    const now = sim.time || 0, E = L.E1, wv = walk(L), X = H.X, C = [PM.catch[0], PM.catch[1] * H.sg, PM.catch[2]], arm = L.G.arm * GM.reach - 0.02, sh = [-0.07, L.G.half * H.sg, -L.G.drop], p0 = toBody(E, X.p); let best      = null;
    for (const r of flight(sim, t, 1.7)) {
      const g = going(L, r.t - now), e = { x: E.x + g[0], y: E.y + g[1], z: E.z, yaw: E.yaw }, p = toBody(e, r.p), v = wayBody(e, add(r.v, wv, -1));
      if (v[2] > 0.5) continue;
      const D = r.t - now, d = len(add(p, C, -1)), far = len(add(p, sh, -1)) - arm, away = len(add(p, p0, -1));
      let c = d + 6 * max(0, far) + 0.5 * max(0, away - 0.05 - 3.5 * max(0, D));
      if (r.d) c += 0.12 * (1 - r.d[2]);
      if (!best || c < best.c) best = { c, t: r.t, p, v, far };
    }
    /* a little past his arm's length he leans to it: as far as his trunk will have gone by then (grips.ts leanStep's own way: critically damped) */
    if (!best) return null; const D = best.t - now, o = 2 * Math.PI * GM.leanF * D; return best.far < 0.06 + PM.bow * (1 - DM.exp(-o) * (1 + o)) ? best : null;
  }
  PM.meeting = meeting;

  /* ---- the presses ------------------------------------------------------------------------------------------------------------------------ */
  function press(sim     , L     , H     , t        , mark     )       {
    const X = H.X, q = ptr(L, t); PM.stats.presses++;
    if (GM.armGone && GM.armGone(L.u, H.side)) { H.down = null; return; }   // (that arm is no use to him)
    const w = ptr(L, t - PM.dwell); H.down = { t, x: q[0], y: q[1], held: !!X.t, kept: H.kept, mark, went: abs(q[0] - w[0]) + abs(q[1] - w[1]) };
    if (X.t) { if (H.mode === 'throw' || L.pair && L.pair.mode !== 'hold') return; H.mode = 'hold'; X.want = true; if (!L.drive || !L.drive.down || !L.air.length) driveTo(L, H, t); return; }
    /* one of his own coming down: this hand waits for it, open, and closes on it */
    if (L.air.some((a     ) => a.to === H.side) || L.air.length && !mark) { X.want = true; return; }
    if (X.goal) { X.want = true; H.next = mark && mark.t !== X.goal.t ? mark : null; return; }   // (on its way to something already: that one after it)
    if (mark && mark.t !== X.t) { mark = forHand(L, H, mark); if (mark.stand) { wayTo(L, H, mark, t, false); return; } }
    if (mark && mark.t !== X.t) {
      /* a thing one hand cannot lift, and the other hand free: both take it */
      const Q = other(L, H), one = FM.holdFor(sim, L.u, H.sg, mark, L.E1.yaw);
      if (one.good < 1 && !Q.X.t && !Q.X.goal && !Q.down && !L.air.length && !(GM.armGone && GM.armGone(L.u, Q.side))) {
        const B = FM.bothFor(sim, L.u, mark.t, L.E1.yaw);
        if (B && B[0].good >= 0.4 && sim.handTake(L.u, 'L', Object.assign({}, mark, { hold: B[0] })) && sim.handTake(L.u, 'R', Object.assign({}, mark, { hold: B[1] }))) { L.both = mark.t; for (const W of [L.L, L.R]) { W.mode = 'reach'; W.kept = false; W.segs.length = 0; } return; }
      }
      if (sim.handTake(L.u, H.side, mark)) { H.mode = 'reach'; H.segs.length = 0; return; }
    }
    /* at nothing: the empty hand goes out ahead, open, and the pointer is that hand: it pushes what it meets */
    H.mode = 'feel'; X.want = L.air.length > 0; H.kept = false;
    const cp = cos(L.pitch), sp = sin(L.pitch); go(L, H, t, [PM.out * cp, 0.07 * H.sg, PM.out * sp - 0.05], 0.25, { real: !H.segs.length });
    chooseDrive(L, t);
  }
  function release(sim     , L     , H     , t        , mark     , floor     )       {
    const X = H.X, D = H.down, q = ptr(L, t); if (!D) return;
    H.down = null; const click = t - D.t < PM.tap && abs(q[0] - D.x) + abs(q[1] - D.y) < PM.still;
    if (X.goal || L.both && !pairOf(L)) { for (const Q of L.both ? [L.L, L.R] : [H]) if (click) Q.kept = true; else { Q.X.goal = null; Q.X.want = false; free(L, Q, t); } return; }
    if (!X.t) { if (H.mode === 'feel') { if (L.drive === H) L.drive = null; free(L, H, t); } X.want = false; return; }
    if (H.mode === 'throw') return;
    /* let go: in a flick, a throw. A finger may leave the button before the flick has well begun (5 hundredths early is common), so what it
       was is settled only when the hand would have opened: a flick by then, or a click, or neither */
    const M = L.pair;
    if (M) {
      const all = L.both === M.t, two = !all && !!other(L, H).down;
      if (M.mode !== 'hold') return;
      if (click) {
        if (!D.held || t < L.quiet) { H.kept = true; chooseDrive(L, t); return; }
        L.L.on = L.R.on = M.on = false; L.on = L.drive = null; unturn(M, t);
        if (!(floor && putDown(sim, L, M, t, floor))) open(L, M, t);
        return;
      }
      /* both let go in a flick: a throw with both. One alone let go: that hand opens, and the other has it */
      const Q = other(L, H).down, d0 = Q ? min(D.t, Q.t) : D.t;
      if (all || two && flick(L, M, t, t, d0).speed > PM.least) { M.was = D.kept; M.click = null; throwIt(L, M, t, d0); return; }
      if (D.kept) H.kept = true; else open(L, H, t);
      chooseDrive(L, t); return;
    }
    /* what it is for: what was marked as he pressed. Beside it, with room there for what he has, that place; but only if his look had come to rest there: clicked in haste,
       a few centimetres off, he meant the thing */
    const m0 = D.mark && D.mark.t !== X.t && !D.mark.t.held ? D.mark : mark, m = m0 && floor && m0.miss > FM.snap.near && D.went < PM.haste ? null : m0;
    H.was = D.kept || click; H.click = click ? { held: D.held, mark: m, floor } : null;
    /* A CLICK ON ANOTHER SMALL THING IS FOR THAT. A quick player's look is still coming to it as he clicks, and is off to the next as his finger comes up, and that was read
       as a flick: asked for two things one after the other, his hand threw the first away two times in three. What is marked says what the click will do. And with his look
       down on a place to put it, only a flick that had begun by the time the button came up is a throw */
    if (click && D.held && !L.air.length && t >= L.quiet) {
      const well = m && m.t !== X.t && !X.tuck && (m.t.rad <= PM.most || m.t.hilt);
      if (well || floor && abs(q[0] - D.x) + abs(q[1] - D.y) < PM.begun) { H.on = false; if (L.on === H) L.on = L.drive = null; settle(sim, L, H, t); return; }
    }
    throwIt(L, H, t, D.t);
  }
  /* another small thing taken by a hand that has one: that goes into its heel, and the hand to the other */
  function asWell(sim     , L     , H     , mark     )          {
    const X = H.X; H.next = null;
    if (!mark || !X.t || mark.t === X.t || X.tuck || !(X.t.rad <= PM.most || X.t.hilt) || !(mark.t.rad <= PM.most || mark.t.hilt) || !FM.canHold(L.u, mark.t) || !GM.tuckAway(sim, X)) return false;
    /* (had: it is in his heel and he knows it. Taken for lost, the hand opened, went to rest and closed on nothing when it got there, one time in twenty) */
    if (sim.handTake(L.u, H.side, mark)) { H.mode = 'reach'; H.had = null; H.kept = true; H.on = H.turned = false; X.turn = null; H.segs.length = 0; H.stay = false; if (L.on === H) L.on = L.drive = null; if (L.drive === H) L.drive = null; return true; }
    GM.bringOn(sim, X); H.kept = true; return true;
  }
  /* no flick came of it: what a click is for, or a hand let go slowly */
  function settle(sim     , L     , H     , t        )       {
    const X = H.X, c = H.click; H.thr = null; H.click = null; H.mode = 'hold';
    if (c) {
      const mark = c.mark && c.mark.t !== X.t && !X.tuck ? forHand(L, H, c.mark) : c.mark, floor = c.floor;
      if (!c.held || L.air.length || t < L.quiet) { H.kept = true; chooseDrive(L, t); return; }
      /* it had it already: another small thing looked at is taken as well; or this one is put down where he looks; or let fall */
      if (mark && mark.stand) { if (mark.t !== X.t && !X.tuck && FM.canHold(L.u, mark.t)) { H.kept = true; wayTo(L, H, mark, t, true); chooseDrive(L, t); return; } }
      else if (asWell(sim, L, H, mark)) return;
      if (floor && putDown(sim, L, H, t, floor)) return;
      open(L, H, t); return;   // (one small thing on another: held over it and let go, or a click when it cannot be taken as well)
    }
    /* let go over something: set down on it */
    const o = H.over; H.over = null;
    if (o) { if (o.clear < 0.012 && !H.was) { open(L, H, t); return; } if (putDown(sim, L, H, t, { p: [X.t.px, X.t.py, o.z], n: [0, 0, 1], on: o.on })) return; }
    if (H.was) { H.kept = true; if (!H.sg) L.L.kept = L.R.kept = true; chooseDrive(L, t); } else open(L, H, t);
  }
  /* the hand opens at t, and goes back to his side */
  function open(L     , H     , t        )       {
    const M = L.pair; if (H === M) { open(L, L.L, t); open(L, L.R, t); return; }
    /* (of two: it leaves the thing by the way out of it there, or its own palm would push it) */
    const p = placeB(L, H, t), v = speedB(L, H, t); let w = v;
    if (M && H.X.H && H.X.H.con) { const n = H.X.H.kind === 'palm' ? H.X.H.con[0].n : null; if (n) w = add(v, qrot(lies(M, t).q, n), 0.5); }
    H.X.letAt = t; H.kept = false; H.mode = 'open'; H.on = false; H.free = t + 0.12; if (L.on === H || L.on === M) L.on = L.drive = null; if (M) { M.on = false; H.segs = [rest(t, p)]; H.segs[0].v1 = v; }
    if (!M && H.put0) { H.put0 = false; const s = segAt(H, t); go(L, H, t, s.world ? s.p1 : toWorld(eyeAt(L, t), p), 0.1, { world: true }); } else go(L, H, t, add(p, w, M ? 0.08 : 0.04), 0.1);
    chooseDrive(L, t);
  }
  function free(L     , H     , t        )       { H.mode = 'rest'; H.kept = false; H.next = null; H.on = false; H.free = t; if (L.on === H) L.on = null; if (L.drive === H) L.drive = null; }

  /* ---- putting a thing down where he looks ---------------------------------------------------------------------------------------------------- */
  /* it goes over the place as he holds it, laid flat (the face most nearly down brought down, if it is within 35 degrees), then down till it
     stands on it, and his hand opens */
  function putDown(sim     , L     , H     , t        , F     )          {
    const X = H.X, th = X.t; if (!(F.n[2] > 0.75) || H.sg && L.pair) return false;
    let q = [th.qw, th.qx, th.qy, th.qz]; const Z = FM.features(th);
    if (Z) { let b      = null, bz = -0.82; for (const f of Z.F) { const n = qrot(q, f.n); if (n[2] < bz) { bz = n[2]; b = n; } } if (b) q = qnorm(qmul(qfrom(b, [0, 0, -1]), q)); }
    /* a knife or an axe is laid down flat: its length level, the thin of it up. A bottle is stood up, unless he holds it as good as lying (swinging in his fingers it is 60 degrees over) */
    else if (th.hilt && !(th.geo && th.geo.kind === 'round' && th.geo.name !== 'neck')) {
      const a = qrot(q, [1, 0, 0]), h = sqrt(a[0] * a[0] + a[1] * a[1]), y = eyeAt(L, t).yaw, P = th.pts || []; let ey = 0, ez = 0; for (let i = 0; i + 2 < P.length; i += 3) { ey = max(ey, abs(P[i + 1])); ez = max(ez, abs(P[i + 2])); }
      q = qnorm(qmul(qfrom(a, h > 0.2 ? [a[0] / h, a[1] / h, 0] : [cos(y), sin(y), 0]), q)); const n = qrot(q, ey < ez ? [0, 1, 0] : [0, 0, 1]); q = qnorm(qmul(qfrom(n, [0, 0, n[2] < 0 ? -1 : 1]), q));
    } else if (th.geo && th.geo.kind === 'round') { const a = qrot(q, [1, 0, 0]), s = abs(a[2]) > 0.2 ? (th.hilt ? th.hilt.a[0] + th.hilt.b[0] : a[2]) > 0 ? 1 : -1 : 0; if (s) q = qnorm(qmul(qfrom(a, [0, 0, s]), q)); }   // (on its foot: by its neck he may have it upside down, as a juggler has a club)
    /* how far its lowest point is under the point he holds */
    let low = 0; const Q = th.pts || []; for (let i = 0; i + 2 < Q.length; i += 3) low = min(low, qrot(q, [Q[i], Q[i + 1], Q[i + 2]])[2]);
    if (th.geo && th.geo.kind === 'ball') low = -th.geo.r;
    const a = H.sg ? qrot(q, X.at) : [0, 0, 0], E = eyeAt(L, t), over = [F.p[0] + a[0], F.p[1] + a[1], F.p[2] - low + a[2] + 0.05], on = [over[0], over[1], over[2] - 0.048], q1 = qnorm(qmul(qaxis([0, 0, 1], -E.yaw), q));
    const d = len(add(toWorld(E, placeB(L, H, t)), over, -1)), T1 = 0.2 + 0.35 * d + 0.25 * max(0, E.z - over[2] - 0.55), T2 = 0.17;
    H.on = false; if (L.on === H) L.on = L.drive = null; H.mode = 'put'; H.kept = true;
    /* (over the place he looked at, whatever he looks at next) */
    go(L, H, t, over, T1, { v1: [0, 0, -0.1], world: true });
    H.segs.push({ t0: t + T1, t1: t + T1 + T2, p0: over, v0: [0, 0, -0.1], p1: on, v1: [0, 0, 0], ptr: false, ref: null, g: 0, up: null, world: true });
    if (H.sg) turnTo(L, H, t, q1, min(T1, 0.3), true); else H.slew = slewOf(lies(H, t).q, q1, t, min(T1, 0.4), true);
    H.put = { t: t + T1 + T2 + 0.03, th }; PM.stats.puts++;
    return true;
  }
  /* his wrist bringing what he holds to a turn (his body's frame) over T seconds */
  function turnTo(L     , H     , t        , q1          , T        , world          )       {
    const X = H.X, q0 = X.q, y0 = eyeAt(L, t).yaw; if (!q0) return; H.stay = false;
    const e = qmul(q1, [q0[0], -q0[1], -q0[2], -q0[3]]), s = e[0] < 0 ? -1 : 1, n = sqrt(e[1] * e[1] + e[2] * e[2] + e[3] * e[3]), th = 2 * DM.atan2(n, abs(e[0])), ax     = n > 1e-9 ? [s * e[1] / n, s * e[2] / n, s * e[3] / n] : [0, 0, 1];
    X.turn = (now        ) => {
      const x = clamp((now - t) / T, 0, 1), q = x >= 1 ? q1 : slerp(q0, q1, ease(x)), r = x < 1 && x > 0 ? th * 6 * x * (1 - x) / T : 0, y = world ? y0 - L.E1.yaw : 0, w = r ? wayWorld(world ? { yaw: y0 } : L.E1, [ax[0] * r, ax[1] * r, ax[2] * r]) : [0, 0, 0];
      if (world) w[2] -= L.wE; return { q: y ? qmul(qaxis([0, 0, 1], y), q) : q, w };
    };
  }
  /* how a bottle or a knife is held ready to throw: its weight before his hand and up, a knife's edge down */
  function readyTurn(t     )           {
    const H = t.hilt, m = unit([-(H.a[0] + H.b[0]) / 2, -(H.a[1] + H.b[1]) / 2, -(H.a[2] + H.b[2]) / 2]), a = 0.7, E     = [cos(a), 0, sin(a)], q = qfrom(m, E), B = t.blade;
    if (!B) return q;
    const e = qrot(q, B.e), want     = [sin(a), 0, -cos(a)], f = unit(add(e, E, -dot(e, E))), th = DM.atan2(dot(cross(f, want), E), dot(f, want));
    return qnorm(qmul(qaxis(E, th), q));
  }

  /* ---- two hands on one thing ------------------------------------------------------------------------------------------------------------------- */
  /* It is one body then, and his hands go where it puts them, not each its own way (each on its own, the least difference between the two pulled it out
     of one of them). The pair (M) is a hand like his others as far as the pointer and the pieces of its way go: its place is the thing's middle; and it has
     besides how the thing is to lie, q (his body's frame). A hand's own place is then m + q a (a its hold, in the thing's own axes).
     With one hand's button down that hand turns it about the other (still, at s): the line between the two holds, q d, goes to the line to
     where the pointer has the moved one, w, by the least turn that takes the one onto the other, and nothing else is asked of either wrist. */
  function pairStep(L     , t0        , now        )       {
    const t = pairOf(L), A = L.L, B = L.R; let M = L.pair;
    if (!t) {
      if (M) { L.pair = null; for (const H of [A, B]) if (H.X.t && H.mode === 'hold') { H.on = false; H.X.turn = null; go(L, H, t0, add(toBody(L.E0, H.X.p), wayBody(L.E0, H.X.v), 0.03), 0.1, { real: true }); if (L.both === H.X.t) { L.both = null; open(L, H, t0); } } if (L.on === M) L.on = L.drive = null; }
      /* one palm of the two never came to it */
      if (L.both && !A.X.goal && !B.X.goal) { for (const H of [A, B]) if (H.X.t === L.both) open(L, H, t0); L.both = null; }
      return;
    }
    const X = { t, p: [t.px, t.py, t.pz], v: [t.vx, t.vy, t.vz] };
    if (!M || M.t !== t) {
      const c = cos(-L.E0.yaw / 2), s = sin(-L.E0.yaw / 2);
      if (L.on) { L.on.on = false; L.on = L.drive = null; }
      M = L.pair = { side: 'B', sg: 0, t, X, q: qnorm(qmul([c, 0, 0, s], [t.qw, t.qx, t.qy, t.qz])), slew: null, ask: null, still: null, pS: null, at: { L: null, R: null }, segs: [], on: false, mode: 'hold', kept: true, was: false, click: null, thr: null, put: null, ride0: [0, 0, 0], ride1: [0, 0, 0], over: null, lift: 0, clear: 0, since: now, stay: false, put0: false, up0: 0, far: 0, farOf: null };
      go(L, M, t0, add(toBody(L.E0, X.p), wayBody(L.E0, X.v), 0.05), 0.12, { real: true });
      for (const H of [A, B]) { H.turned = true; H.mode = 'hold'; H.on = false; H.X.turn = (at        ) => { const Z = lies(M, at); return { q: Z.q, w: wayWorld(L.E1, Z.w) }; }; }
      chooseDrive(L, t0);
    }
    M.X = X; M.at.L = A.X.at; M.at.R = B.X.at; A.X.want = B.X.want = true;
    if (M.mode === 'put') return;
    const q0 = lies(M, t0).q; let q = M.ask || M.q; M.ask = null;
    if (M.still) { const D = other(L, M.still), w = add(stateOwn(L, D, now)[0], M.pS, -1), d = qrot(q, add(D.X.at, M.still.X.at, -1)); if (len(w) > 0.01 && len(d) > 0.01) q = qnorm(qmul(qfrom(unit(d), unit(w)), q)); }
    M.slew = slewOf(q0, q, t0, now - t0, false); M.q = q;
  }

  /* How far off, along his look as he stands, is what he looks at: the place his eye stays on as he bends to something (handPlayEye). Told by his hand's
     distance, as it was, the place slid 9 cm from under his eye while he put a bottle down */
  function lookLength(sim     , L     , V     )         {
    const cp = cos(V.pitch), d = [cos(V.yaw) * cp, sin(V.yaw) * cp, sin(V.pitch)], e = [V.x, V.y, V.z]; let s = 1.6;
    if (d[2] < -0.05) {
      if (sim.heightAt) { const q = (sim.heightAt(e[0] + d[0], e[1] + d[1]) - e[2]) / d[2]; if (q > 0 && q < s) s = q; }
      for (const T of topsNear(sim, L, null)) { const q = (T.z - e[2]) / d[2]; if (q > 0.3 && q < s && T.on(e[0] + d[0] * q, e[1] + d[1] * q, 0)) s = q; }
    }
    for (const t of sim.things || []) {
      if (t.held || t.rad > 0.3) continue; const x = t.px - e[0], y = t.py - e[1], z = t.pz - e[2], a = x * d[0] + y * d[1] + z * d[2];
      if (a < 0.3 || a - t.rad > s || x * x + y * y + z * z - a * a > t.rad * t.rad) continue; const N = FM.trace(t, e, d, s); if (N && N.miss === 0 && N.s < s) s = N.s;
    }
    return max(0.4, s);
  }

  /* ---- each step, before his hands are moved: the presses of this step, and where each hand goes ------------------------------------------------- */
  function step(sim     , L     , dt        )       {
    const G = L.G, now = sim.time || 0, V = GM.viewOf(sim, L.u, G), t0 = now - dt;
    L.E0 = L.E1 || { x: V.x, y: V.y, z: V.z, yaw: V.yaw }; L.E1 = { x: V.x, y: V.y, z: V.z, yaw: V.yaw }; L.t0 = t0; L.t1 = now; L.pitch = V.pitch;
    { const a = L.E0, b = L.E1; let dy = b.yaw - a.yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI; L.vE = dt > 0 ? [(b.x - a.x) / dt, (b.y - a.y) / dt, (b.z - a.z) / dt] : [0, 0, 0]; L.wE = dt > 0 ? dy / dt : 0; }
    /* how far off what he bends to is (his look stays on it: handPlayEye) */
    { const o = G.off, d = lookLength(sim, L, V); L.gaze += (d - L.gaze) * (abs(o[0]) + abs(o[1]) + abs(o[2]) < 0.01 ? 1 : 1 - DM.exp(-dt / 0.06)); }
    eyesOn(L, V, dt);
    const up = L.u.alive && !L.u.incapacitated;
    /* what has changed since: taken, caught, lost, thrown */
    for (const H of [L.L, L.R]) {
      const X = H.X; X.low = H.mode === 'put'; for (let i = 0; i < 3; i++) X.sh0[i] = X.sh1[i]; if (!X.path) X.path = (t        ) => pathOf(L, H, t);
      if (!X.p) continue;
      if (!H.segs.length) go(L, H, t0, place('rest', L, H), 0.3, { real: true });
      if (X.t !== H.had) {
        const was = H.had; H.had = X.t;
        if (X.t) {
          /* it has it: from the air, or off the table */
          const i = L.air.findIndex((a     ) => a.t === X.t), flew = i >= 0; if (flew) { L.air.splice(i, 1); PM.stats.caught++; L.quiet = now + 0.35; L.log.push({ t: now, what: 'caught', side: H.side, thing: X.t }); }
          H.mode = 'hold'; H.coming = null; H.turned = false; X.turn = null; H.own = flew || L.air.length > 0;
          H.stay = false; if (H.own) go(L, H, t0, [PM.ready[0], PM.ready[1] * H.sg, PM.ready[2]], PM.carry, { real: true }); else go(L, H, t0, add(X.p, X.v, 0.05), 0.1, { real: true, world: true });
          if (!H.down) H.kept = true;
          if (H.down && !flew && !L.air.length && L.drive && L.drive !== H) driveTo(L, null, t0);   // just taken with a press: the pointer is this hand now
          if (X.t.hilt && H.own) { turnTo(L, H, t0, readyTurn(X.t), 0.22); H.turned = true; }
        } else {
          X.turn = null; H.turned = false;
          const M = L.pair, Z = M && M.t === was && M.thr ? M : H.mode === 'throw' ? H : null, K = Z && Z.thr;
          if (K && !K.said) {
            K.said = true; const T = K.T; L.air.push({ t: was, from: Z.side, to: T && T.to, t0: K.tl, F: T ? T.F : 0 });
            if (T && T.F) { const B = L.beat; B.v = B.n && now - B.t < 2.5 ? 0.6 * B.v + 0.4 * T.v[2] : T.v[2]; B.n++; B.t = now; }
            L.log.push({ t: K.tl, what: 'thrown', side: Z.side, thing: was, T }); L.quiet = now + 0.35;
            if (was) { was.thrownBy = L.u; was.thrownUntil = now + 0.25; }
          }
          if (L.on === H || M && M.t === was && L.on === M) L.on = L.drive = null; if (L.drive === H) L.drive = null; H.on = false; H.mode = 'open'; H.kept = false; H.free = max(H.free, now + 0.02);
          if (M && M.t === was && (!H.segs.length || H.segs[0].t1 < t0)) go(L, H, t0, add(toBody(L.E0, X.p), wayBody(L.E0, X.v), 0.04), 0.1, { real: true });
          /* the second one, kept in its heel, comes forward */
          if (X.tuck && H.free <= now + 0.03) H.free = now + 0.03;
        }
      }
      if (H.mode === 'reach' && !X.goal && !X.t) free(L, H, t0);
      /* two handles in one hand: spread like a V, the one in its heel turned out, or they lie on each other and the one that leaves knocks the other */
      if (X.tuck && X.tuck.t && X.tuck.t.hilt && X.tuck.laid !== X.tuck.t) { X.tuck.laid = X.tuck.t; X.tuck.q = qnorm(qmul(qaxis([0, 0, 1], PM.splay * H.sg), readyTurn(X.tuck.t))); }
      if (X.tuck && !X.t && !X.goal && now > H.free) { GM.bringOn(sim, X); if (X.t) { H.had = X.t; H.mode = 'hold'; H.kept = true; H.own = L.air.length > 0; X.turn = null; H.turned = false; if (X.t.hilt && H.own) { turnTo(L, H, t0, readyTurn(X.t), 0.22); H.turned = true; } go(L, H, t0, H.own ? [PM.ready[0], PM.ready[1] * H.sg, PM.ready[2]] : place('kept', L, H), 0.25, { real: true }); } }
    }
    /* the thing he threw that nobody has: on the ground, or gone by */
    for (let i = L.air.length - 1; i >= 0; i--) { const a = L.air[i], t = a.t; if (t.held && !(L.L.X.t === t || L.R.X.t === t) || sim.things.indexOf(t) < 0 || t.asleep || t.nc > 0 && now - a.t0 > 0.1 && t.pz < L.E1.z - 0.65 || now - a.t0 > 3.5) { L.air.splice(i, 1); PM.stats.dropped++; L.log.push({ t: now, what: 'dropped', thing: t }); } }
    /* this step's presses, each at its own moment */
    while (L.ev.length && L.ev[0].t <= now + 1e-9) {
      const e = L.ev.shift(), H = e.side === 'L' ? L.L : L.R, t = max(t0 + 1e-6, e.t); if (!up || L.home) continue;
      /* (a hand still on his gun does it when it is off it, and in the same time: a click is a click) */
      if (H.mode === 'gun' && t < H.free) { if (H.late == null) H.late = H.free + 1e-4 - t; e.t = t + H.late; L.ev.push(e); L.ev.sort((a     , b     ) => a.t - b.t); continue; }
      if (H.mode === 'gun') { H.mode = 'rest'; H.X.body = false; }
      if (e.down) { if (!H.down) press(sim, L, H, t, e.mark); } else release(sim, L, H, t, e.mark, e.floor);
    }
    if (L.way) wayStep(sim, L, now);
    chooseDrive(L, t0); pairStep(L, t0, now); rideStep(sim, L, dt); if (L.home) homeStep(L, t0, now);
    /* each hand's own way this step */
    for (const H of L.pair ? [L.pair] : [L.L, L.R]) {
      const X = H.X; if (!X.p) continue;
      if (H.sg) { X.along = false; if (H.mode !== 'rest' && H.mode !== 'hold' || H.on || X.goal) H.bends = true; }
      /* (a button down in the very step his hands came up: they were given their places after the first look round, above) */
      if (!H.segs.length && H.sg && H.mode !== 'reach') go(L, H, t0, place('rest', L, H), 0.3, { real: true });
      if (H.mode === 'home') continue;
      if (H.mode === 'gun') { if (now < H.free) continue; H.mode = 'rest'; X.body = false; }
      if (H.mode === 'throw') {
        const K = H.thr;
        if (X.t && K.tl > t0) planThrow(L, H, t0);
        if (X.t && now >= K.tl && !K.gone) settle(sim, L, H, now);
        continue;
      }
      if (H.mode === 'put') { const Q = H.put; if (!X.t) { H.put = null; free(L, H, t0); } else if (now >= Q.t) { H.put = null; H.put0 = true; open(L, H, now); } continue; }
      if (!H.sg) {
        /* a thing in both: with the pointer, or turning about one hand, or kept before him */
        if (H.on) wound(L, H, now);
        /* (the hand that turns it goes round the other: the pointer is brought back to that way) */
        else if (H.still) { const D = other(L, H.still), s = segAt(D, now), e = add(stateOwn(L, D, now)[0], placeB(L, D, now), -1); for (let k = 0; k < 3; k++) { s.p0[k] -= e[k]; s.p1[k] -= e[k]; } }
        else if (!L.air.length) away(sim, L, H, t0, pairPlace(L, H), now - H.since < 0.6 ? 0.34 : 0.24);
        continue;
      }
      if (H.mode === 'open') {
        /* one of his own soon down to this hand: it turns back for it at once */
        if (!X.t && L.air.some((a     ) => a.to === H.side && a.t0 + a.F - now < 0.45 && now - a.t0 > PM.see)) H.free = min(H.free, now);
        if (now >= H.free && !X.t) { H.mode = 'rest'; X.want = !!H.down; } else continue;
      }
      if (H.mode === 'reach') continue;
      if (H.mode === 'hold') {
        X.want = true;
        if (X.t.hilt && !H.turned && !H.on && L.pitch > -0.35 && now - X.since > 0.25) { turnTo(L, H, t0, readyTurn(X.t), 0.3); H.turned = true; }
        if (H.on) { wound(L, H, now); continue; }
        if (L.both === X.t) continue;                               // the other hand is on its way to it
        if (!L.air.length && H.kept) { if (H.own) H.own = false; away(sim, L, H, t0, place('kept', L, H), now - X.since < 0.6 ? 0.34 : 0.22, carried(L, H)); if (H.next && !segAt(H, t0).world && now - X.since > 0.12) asWell(sim, L, H, H.next); }
        continue;
      }
      if (H.mode === 'feel') { X.want = L.air.length > 0; if (H.on) wound(L, H, now); continue; }
      /* nothing in it: to what is coming down to it, else at rest */
      X.want = !!H.down || H.kept && !!X.goal;
      let a      = null, M      = null;
      for (const q of L.air) {
        if (now - q.t0 < PM.see || q.to && q.to !== H.side) continue;
        if (!q.to) { const y = toBody(L.E1, [q.t.px + q.t.vx * 0.25, q.t.py + q.t.vy * 0.25, 0])[1]; if (y * H.sg < 0 && other(L, H).mode === 'rest') continue; }
        const m = meeting(sim, L, H, q.t); if (m && (!M || m.t < M.t)) { M = m; a = q; }
      }
      H.coming = a;
      if (M) { const T = max(0.012, M.t - t0); go(L, H, t0, M.p, T, { v1: [M.v[0] * PM.give, M.v[1] * PM.give, M.v[2] * PM.give] }); H.away = 0; }
      else {
        const busy = L.air.length || now < L.quiet, r = busy ? [PM.catch[0], PM.catch[1] * H.sg, PM.catch[2]] : place('rest', L, H), s = segAt(H, t0);
        if (!busy) away(sim, L, H, t0, r, 0.4, carried(L, H)); else if (s.world || len(add(s.p1, r, -1)) > 0.004 || s.ptr || len(s.v1) > 0) go(L, H, t0, r, L.air.length ? 0.28 : 0.4);
      }
    }
    /* old pieces and old samples let go */
    for (const H of [L.L, L.R, L.pair]) if (H) while (H.segs.length > 1 && H.segs[1].t0 <= t0) H.segs.shift();
    while (L.pts.length > 3 && L.pts[1].t < t0 - 0.4) L.pts.shift();
    if (L.log.length > 400) L.log.splice(0, 200);
  }
  PM.step = step;

  /* ---- his gun, off his hands and back in them ------------------------------------------------------------------------------------------------- */
  /* A place on his body that hands.ts names (where his rifle hangs, his holster), from his eye as he stands: it goes with his trunk as he bends, and with
     the way his body faces, not his look. That table is a man of 1.64 m to the eye */
  function siteAt(L     , name        )            {
    const s = S.handsSites && S.handsSites[name], G = L.G, up = G.drop + G.trunk, k = (up + G.hip) / 1.637; if (!s) return null;
    const q = GM.bent(G, [(s[0] - 0.06) * k, -s[1] * k, s[2] * k - G.hip], G.lean);
    let a = (L.u.facing != null ? L.u.facing : L.E1.yaw) - L.E1.yaw; while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI;
    const c = cos(a), n = sin(a); return [c * q[0] - n * q[1], n * q[0] + c * q[1], q[2] - up];
  }
  PM.siteAt = siteAt;
  /* m from where his right hand is to a place of hands.ts's: how far it has to go for his gun (handsPlan); null: it is not about anything of its own */
  PM.farTo = function (sim     , u     , name        )                {
    const G = u && u.ownHands, L = G && G.play, q = L && L.E1 && G.R.p && siteAt(L, name); if (!q) return null;
    const p = toBody(L.E1, G.R.p), by = roundBy(L, L.R, p, q); return by ? by.D : len(add(p, q, -1));
  };
  /* His hands off his gun (hands.ts handsFree has begun it, T s until the right is off it: 0, there was none in them). at: { L, R }, where each was on it (world) */
  P.handPlayFree = function (           u     , at     , T        )      {
    const L = playOf(this, u), G = L.G, V = GM.viewOf(this, u, G), now = this.time || 0, h = u.hands; L.home = L.way = null; L.ev.length = L.air.length = 0;
    L.E0 = L.E1 = { x: V.x, y: V.y, z: V.z, yaw: V.yaw }; L.t0 = L.t1 = now; L.pitch = V.pitch;
    G.yaw = V.yaw; G.qy = [DM.cos(V.yaw / 2), 0, 0, DM.sin(V.yaw / 2)];   // (which way he faces, before their first step: a picture drawn before it turned them as if he faced east)
    for (const H of [L.L, L.R]) {
      const X = H.X, p = at && at[H.side]; H.down = null; H.late = null; H.mode = 'rest'; H.segs.length = 0; X.body = false;
      if (!p) { if (!X.p) { X.p = toWorld(L.E1, place('rest', L, H)); X.p0 = X.p.slice(); } continue; }   // (drawn before their first step at a place of the page's own, 5 cm off, they set off with a speed they never had)
      if (X.t) continue;
      /* (no further off than his arm is long: the battle's table of where a hand hangs is a few cm longer than some men's arms, and in his first step it hopped up by that) */
      { const b = toBody(L.E1, p), s0 = [-0.07, G.half * H.sg, -G.drop], e = add(b, s0, -1), l = len(e), r = G.arm * GM.reach - 0.002; X.p = l > r ? toWorld(L.E1, add(s0      , e, r / l)) : p.slice(); }
      X.p0 = X.p.slice(); X.v = [0, 0, 0]; X.path = null; if (!(T > 0) || H === L.L) continue;
      /* with the grip: down on his rifle's sling as it begins to fall, or all the way to his holster */
      H.mode = 'gun'; H.free = now + T; X.body = true; const s = h && h.steps[h.steps.length - 1], back = !!(s && h.act === 'let' && s.gun && s.gun[1] === 'back'), to = s && siteAt(L, back ? 'tubeBack' : Array.isArray(s.R) && h.act !== 'let' ? s.R[1] : 'hang'), p0 = toBody(L.E1, p);
      if (h && h.act === 'let' && to && !back) go(L, H, now, add(p0, add(to, p0, -1), S.letFall(T)), T, { v1: [0, 0, -0.5] }); else if (to) go(L, H, now, to, max(0.1, h.steps[0].T)); else go(L, H, now, p0, T);
    }
    return L;
  };
  /* And he thinks better of it, with neither gun in his hands yet (hands.ts handsLeave has left the act off): they are his own again from where they are, and at the speed they have.
     (Given a fresh pair instead, both hopped a quarter of a metre.) -> whether they were on their way */
  P.handPlayStay = function (           u     )          {
    const L = u && u.ownHands && u.ownHands.play; if (!L || !L.home) return false;
    L.home = null; for (const H of [L.L, L.R]) if (H.mode === 'home') { H.mode = 'rest'; H.segs.length = 0; H.X.path = null; H.X.body = false; H.free = this.time || 0; }
    return true;
  };
  /* Back to his gun: slot, which ('primary', 'secondary'; null: the one he has out). D: his own hands had it, that far from where he holds it (hands.ts handsBring);
     from: { d, left, right }: which way it pointed ([ahead, right, up] of him), and which hands had it, for who sees him do it.
     -> s until it is up, 0 when it was, -1 when it cannot be now (and what he holds stays) */
  P.handPlayHome = function (           u     , slot                , D         , from      )         {
    const L = playOf(this, u), now = this.time || 0; if (L.home) return L.home.T1 - now;
    if (L.G.lent === 'gun' || L.G.lent === 'page' || !L.E1) {
      this.handPlayLend(u, null); L.away = false; back(this, L);
      const V = GM.viewOf(this, u, L.G); L.E0 = L.E1 = { x: V.x, y: V.y, z: V.z, yaw: V.yaw }; L.t0 = L.t1 = now; L.pitch = V.pitch;
    }
    const his = u.activeSlot === 'secondary' ? 'secondary' : 'primary', T = slot && slot !== his ? (this.switchWeapon(u, slot) && u.hands ? u.hands.T1 - now : -1) : D != null ? this.handsBring(u, D, from) : this.handsGun(u);
    if (!(T > 0)) return T;
    L.home = { T1: now + T, at: null, atR: null, h: u.hands }; L.way = null; L.ev.length = 0; L.turn = false; L.both = L.drive = L.on = null; if (L.pair) L.pair.on = false;
    for (const H of [L.L, L.R]) { const X = H.X; H.on = false; H.down = null; H.next = null; X.goal = null; X.want = false; if (!(H.mode === 'throw' && X.t && H.thr.gone)) { homeward(this, L, H, now); } }
    return T;
  };
  /* what a hand holds let go of, and it is the gun's */
  function homeward(sim     , L     , H     , t        )       {
    const X = H.X; H.mode = 'home'; X.body = true; H.kept = false; H.stay = false; H.thr = H.put = H.coming = H.click = H.over = null; X.turn = null; X.want = false; X.goal = null;
    if (X.t) X.letAt = t; if (X.tuck) GM.letGo(sim, X.tuck);
    if (L.E1 && X.p) go(L, H, t, toBody(L.E1, X.p), 0.05, { real: true });
  }
  /* where his left is to meet the fore-end (or his right the grip, when the gun comes from his left): p (world), when (the battle's time), and how that goes there (m/s,
     world). The page tells it each picture, from the gun as it draws it */
  P.handPlayTo = function (           u     , p    , t        , v            , right          )       { const L = u && u.ownHands && u.ownHands.play; if (L && L.home) L.home[right ? 'atR' : 'at'] = { p: p.slice(), t, v: v ? v.slice() : [0, 0, 0] }; };
  /* Each hand's way there, laid again each step from where it is: the right by the act's own steps to where it takes hold and up with the gun; the left to the fore-end */
  function homeStep(L     , t0        , now        )       {
    const K = L.home, h = L.u.hands, G = PM.gun, sim = L.sim; L.air.length = 0;
    for (const H of [L.L, L.R]) if (H.mode !== 'home' && !(H.mode === 'throw' && H.X.t)) homeward(sim, L, H, t0);
    if (!h || h !== K.h) return;
    const R = L.R, last = h.steps[h.steps.length - 1], M = PM.meets(h);
    if (R.mode === 'home') {
      const s = h.steps[min(h.i, h.steps.length - 1)], to = Array.isArray(s.R) && s.R[1] !== 'eye' && s.R[1] !== 'compress' && s.R[1] !== 'side' ? siteAt(L, s.R[1]) : null, end = s.t0 + (s.pre || 0) + (s.mv != null ? s.mv : s.T);
      const by = to && R.X.p ? roundBy(L, R, toBody(L.E0, R.X.p), to) : null, D = max(0.02, end - t0), q = K.atR;
      if (q && q.t > t0 + 0.004) go(L, R, t0, toBody(eyeAt(L, q.t), q.p), q.t - t0, { v1: wayBody(L.E1, q.v) }); else if (by) go(L, R, t0, by.p, D * by.f, { v1: by.v(D) }); else if (to) go(L, R, t0, to, D); else go(L, R, t0, G.grip, max(0.02, (M ? M.up : h.T1) - t0));
    }
    if (L.L.mode === 'home') {
      const tm = M ? M.L : last.t0 + G.meet * (h.T1 - last.t0), q = K.at;
      if (q && q.t > t0 + 0.004) go(L, L.L, t0, toBody(eyeAt(L, q.t), q.p), q.t - t0, { v1: wayBody(L.E1, q.v) });
      else if (!q && tm > t0 + 0.004) { const a = siteAt(L, 'hang') || G.fore; go(L, L.L, t0, [G.fore[0] + 0.2 * (a[0] - G.fore[0]), G.fore[1] + 0.2 * (a[1] - G.fore[1]), G.fore[2] + 0.2 * (a[2] - G.fore[2])], tm - t0); }
      else go(L, L.L, t0, G.fore, max(0.02, h.T1 - t0));
    }
  }
  /* the moment his left meets it, and the one his right has it (the battle's time): the page draws each hand on the gun from then. up: when it is up */
  PM.meets = function (h     )      {
    const S = h ? h.steps : [], up = S.findIndex((s     ) => s.R === 'gun' || s.held && (s.held.pistol === 'hand' || s.held.long === 'hand')); if (up < 0) return null;
    const m = S[up], from = m.R === 'gun' ? m.t0 : m.t1, j = S.findIndex((s     ) => s.rl); let end = h.T1;
    /* an empty one is loaded as part of it (hands.ts loadSteps): it is up before that, or comes up through the load's first step, and his left is on it by the
       end of that, for its part in the load begins there. (By the whole act it was to meet it in the middle of the load, and hopped 30 cm when that was drawn) */
    if (j > 0) { if (S[j - 1].t1 > from + 1e-6) end = S[j - 1].t1; else return { R: from, L: S[j].t1, up: S[j].t1 }; }
    return { R: from, L: from + (h.meet || PM.gun.meet) * (end - from), up: end };   // (h.meet: the page's own choice, by where his hand is as the gun starts up: pov-control.ts meetOf)
  };
  /* A hand driven where it cannot go (a table's side, a wall, the end of his arm) does not wind up: once it is 6 cm behind, what the pointer moves it further
     that way is not counted, so the pointer's way back is a way back at once */
  function wound(L     , H     , now        )       {
    const s = segAt(H, now), X = H.X, a = ptr(L, L.t0), b = ptr(L, now), dx = (b[0] - a[0]) * (s.g || 0), dy = -(b[1] - a[1]) * (s.g || 0); if (!s.ptr || !dx && !dy) return;
    const e = add(placeB(L, H, L.t0), toBody(L.E0, X.p), -1), d = len(e); if (d < 0.06) return;
    const m = [dy * s.up[0], dx, dy * s.up[2]], k = dot(m, e) / d; if (!(k > 0)) return;
    for (let i = 0; i < 3; i++) { s.p0[i] -= k * e[i] / d; s.p1[i] -= k * e[i] / d; }
  }
  /* where a thing in both hands is kept: its middle before him, further out the bigger it is */
  function pairPlace(L     , M     )     { const a = 0.5 * L.pitch, c = cos(a), s = sin(a), m = PM.pair, x = keptAt(M) + (M.farOf === M.t ? M.far : 0); return [x * c - m[2] * s, m[1], m[2] * c + x * s]; }
  /* HIS OTHER HAND, AS HE BENDS for something with this one: at rest, or keeping what it has, it goes with his shoulder. (It stayed where it was, an arm's length up
     over his back.) Not a hand he bends for, till he is up again */
  function carried(L     , H     )          {
    const l = L.G.lean; if (abs(l[0]) + abs(l[1]) + abs(l[2]) < 0.03) H.bends = false; else if (!H.bends) return true; return false;
  }
  /* how far its shoulder has gone from where it is as he stands (his frame), at a moment of this step, and how fast: a piece of its way that goes with it
     (s.with) has that on top. (Sent after its shoulder instead, it came late, and was pulled along by its arm at the end of it, 4 cm in a step) */
  function shoulder(L     , H     , t        )       { const X = H.X, D = L.t1 - L.t0, x = D > 0 ? clamp((t - L.t0) / D, 0, 1.2) : 1; return [add(X.sh0, add(X.sh1, X.sh0, -1), x), X.shV]; }
  function place(what        , L     , H     )     {
    const q = GM.armGone && GM.armGone(L.u, H.side) ? PM.limp : PM[what]; if (what !== 'kept' || q === PM.limp) return [q[0], q[1] * H.sg, q[2]];
    /* a kept thing goes half the way his look goes up and down: beside what he looks at, not over it */
    const a = 0.5 * L.pitch, c = cos(a), s = sin(a), x = keptAt(H) + (H.farOf && H.farOf === H.X.t ? H.far : 0); return [x * c - q[2] * s, (q[1] + (H.X.t ? min(0.06, 0.5 * H.X.t.rad) : 0)) * H.sg, q[2] * c + x * s];
  }
  /* how far ahead of his eye a thing is kept, till the wheel has it nearer or further (H.far): in one hand, and its middle in both */
  function keptAt(H     )         { return H.sg ? PM.kept[0] : PM.pair[0] + 0.4 * H.t.rad; }
  /* a hand's place and speed at a moment, in the world (grips.ts asks it each substep) */
  function pathOf(L     , H     , t        )      {
    /* no way laid yet (it has only now closed on what it was sent to, or is not made): it stays */
    if (!H.segs.length) return { p: H.X.p ? H.X.p.slice() : toWorld(L.E1, place('rest', L, H)), v: [0, 0, 0] };
    const E = eyeAt(L, t), [p, v, a] = stateB(L, H, t), w = wayWorld(E, v), u = L.vE, r = wayWorld(E, p);
    return { p: toWorld(E, p), v: [w[0] + u[0] - L.wE * r[1], w[1] + u[1] + L.wE * r[0], w[2] + u[2]], a: wayWorld(E, a) };
  }

  /* ---- the doors --------------------------------------------------------------------------------------------------------------------------------- */
  /* His hands the player's (made, or as they are). Its fields: sens (the player's own), speed (the battle's: a flick is as quick as the
     player made it, however slow the battle is run), turn (the turning key down), mark and floor (what his eye is on). */
  P.handPlay = function (           u     )      { return PM.on && u ? playOf(this, u) : null; };
  /* Where his eye is and which way it looks as he bends to something, V his eye and look as he stands (the player's own): his head goes with his trunk,
     and he goes on looking at the same place, as eyes do. k: how far through the step (the picture's). -> { x, y, z, yaw, pitch } */
  P.handPlayEye = function (           u     , V     , k         )      {
    const G = u && u.ownHands, L = G && G.play; if (!L) return V;
    const o = G.off, o0 = G.off0, q = k == null ? 1 : k, x = o0[0] + (o[0] - o0[0]) * q, y = o0[1] + (o[1] - o0[1]) * q, z = o0[2] + (o[2] - o0[2]) * q; L.near = 1; if (abs(x) + abs(y) + abs(z) < 1e-5 && !L.eyes.b) return V;
    const D = L.gaze, c = cos(V.pitch), fx = V.x + cos(V.yaw) * c * D, fy = V.y + sin(V.yaw) * c * D, fz = V.z + sin(V.pitch) * D, ex = V.x + x, ey = V.y + y, ez = V.z + z, dx = fx - ex, dy = fy - ey, dz = fz - ez, h = sqrt(dx * dx + dy * dy);
    L.near = clamp(sqrt(h * h + dz * dz) / D, 0.4, 1);   // nearer to it, his look goes that much less for the same turn: the same sweep across what he sees
    const w = lookTo(V, [ex, ey, ez], [fx, fy, fz]), Y = L.eyes;
    return { x: ex, y: ey, z: ez, yaw: V.yaw + w[0], pitch: max(-2.3, w[1] + Y.b0 + (Y.b - Y.b0) * q) };
  };
  /* The way from an eye at e to a place, told off the way he faces: [the turn to it, how far up]. What is nearly under his face he hardly turns to, and what is behind that he
     sees past straight down, as a man does who is folded over his own feet. (By the bearing alone his whole view swung round 87 degrees as his eye went over a cube at his feet) */
  function lookTo(V     , e    , p    )           {
    const c = cos(V.yaw), s = sin(V.yaw), dx = p[0] - e[0], dy = p[1] - e[1], x = c * dx + s * dy, y = -s * dx + c * dy, a = DM.atan2(y, max(x, PM.chin));
    return [a, DM.atan2(p[2] - e[2], x * cos(a) + y * sin(a))];
  }
  /* HIS EYES ON WHAT HE TAKES. He cannot look lower than his chest lets him as he stands, and what lies at his feet went out under the picture just as he reached it: so for a
     man who looks down as far as he can, what a hand is on its way to, or has and is still coming up with, is kept within PM.eyes under the middle of what he sees, the more the
     further he is bent. (Then, and downward, and no more: what he can look at himself he looks at himself. Drawn to a thing on a table as well, his look was held back from the
     next one, and he missed five knives in twelve) */
  function eyesOn(L     , V     , dt        )       {
    const Y = L.eyes, g = L.R.X.goal || L.L.X.goal, t = g ? g.t : Y.t && (L.L.X.t === Y.t || L.R.X.t === Y.t) ? Y.t : null, o = L.G.off, k = t ? ease(len(o) / 0.4) * ease((-V.pitch - PM.low) / 0.15) : 0; Y.t = t; Y.b0 = Y.b;
    let b = 0;
    if (k > 0) {
      const c = cos(V.pitch) * L.gaze, e     = [V.x + o[0], V.y + o[1], V.z + o[2]], w = lookTo(V, e, [V.x + cos(V.yaw) * c, V.y + sin(V.yaw) * c, V.z + sin(V.pitch) * L.gaze]), q = lookTo(V, e, [t.px, t.py, t.pz]);
      b = k * min(0, q[1] - w[1] + PM.eyes);
    }
    Y.b += (b - Y.b) * (1 - DM.exp(-dt / 0.07)); if (!t && abs(Y.b) < 1e-4) Y.b = 0;
  }
  /* what his eye is on: { mark (fingers.ts pick), hold (how it would be held), floor {p, n} (a place to put a thing down) }. yaw, pitch: his look */
  P.handPlayLook = function (           u     , eye    , yaw        , pitch        )      {
    const L = playOf(this, u), cp = cos(pitch), d = [cos(yaw) * cp, sin(yaw) * cp, sin(pitch)], far = PM.far;
    const held = L.L.X.t || L.R.X.t, more = (X     ) => !X.t || !X.tuck && (X.t.rad <= PM.most || X.t.hilt), near = more(L.L.X) || more(L.R.X) ? FM.snap.wide : 0;
    const k = FM.pick(this, u, eye, d, { far, near, skip: L.L.X.t && L.R.X.t ? [L.L.X.t, L.R.X.t] : null });   // (what one hand holds, the other may take as well)
    L.mark = null; L.floor = null; if (k) { if (inReach(L, k.p)) L.mark = k; else { k.stand = standFor(L, k); if (k.stand) L.mark = k; } }
    if (held) {
      let s = far; const g = this.heightAt ? this.heightAt(eye[0] + d[0] * 0.6, eye[1] + d[1] * 0.6) : 0;
      if (d[2] < -0.05) { const q = (g - eye[2]) / d[2]; if (q > 0 && q < 1.9) { s = q; L.floor = { p: [eye[0] + d[0] * q, eye[1] + d[1] * q, g], n: [0, 0, 1], on: null }; } }
      for (const t of this.things || []) {
        if (t.held || t === held) continue; const e = [t.px - eye[0], t.py - eye[1], t.pz - eye[2]], a = dot(e, d); if (a < -t.rad || a - t.rad > s || dot(e, e) - a * a > t.rad * t.rad) continue;
        const N = FM.trace(t, eye, d, s); if (N && N.miss === 0 && N.s < s) { s = N.s; L.floor = { p: N.N.p, n: N.N.n, on: t }; }
      }
      if (L.floor && !(L.floor.n[2] > 0.75 && inReach(L, add(L.floor.p, [0, 0, 0.08])))) L.floor = null;
    }
    return L;
  };
  /* a place his hands can get to, bending to it */
  function inReach(L     , p    , dx         , dy         , only         )          {
    const G = L.G, V0 = G.V || GM.viewOf(L.sim, L.u, G), V = dx || dy ? { x: V0.x + dx , y: V0.y + dy , z: V0.z, yaw: V0.yaw } : V0, F = GM.frameOf({ yaw: V.yaw, pitch: 0 });
    for (const sg of [1, -1]) { if (only && sg !== only) continue; const q = GM.bendFor(L.sim, G, V, F, sg, p), th = sqrt(q[0] * q[0] + q[1] * q[1]); if (GM.shortOf(G, V, F, sg, p, q) < (only ? 0.01 : 0.03) && th < 1.36) return true; }
    return false;
  }
  /* Where he would stand to take a small thing he cannot reach from here: straight towards it, no further than he must, or, under him or at his heels, back from it;
     [x, y], or null if it is no small thing, is more than a step or two off, or there is no standing there */
  function standFor(L     , k     , only         )                  {
    const u = L.u, sim = L.sim, x = k.p[0] - u.x, y = k.p[1] - u.y, d = Math.hypot(x, y); if (!(k.t.rad <= 0.3) || u.posture === 'prone' || u.vehicle || !u.possessed) return null;
    if (d >= 0.3) for (let s = 0.1; s <= PM.paces + 1e-9; s += 0.1) {
      const q = min(s, d - 0.25), a = x / d * q, b = y / d * q; if (sim.blocked(u.x + a, u.y + b, 0.25)) break;
      if (inReach(L, k.p, a, b, only)) {
        const e = min(max(q + 0.2, 0.35), max(q, d - 0.3)), c = !sim.blocked(u.x + x / d * e, u.y + y / d * e, 0.25) ? e : q;   // (a little further than he must: his legs stop a hand's breadth short)
        /* so near that his legs take it for where he is already (locomotion.ts arrive, 0.18 m): he never moved, for a thing 0.4 m behind him. He steps back from it instead, below */
        if (c < PM.pace) break;
        return [u.x + x / d * c, u.y + y / d * c];
      }
      if (q < s) break;
    }
    const y1 = L.E1 ? L.E1.yaw : u.facing || 0, c = cos(y1), n = sin(y1); if (d > 0.6 || x * c + y * n > 0.35) return null;
    for (let s = 0.1; s <= 0.7 + 1e-9; s += 0.1) { if (sim.blocked(u.x - c * s, u.y - n * s, 0.25)) return null; if (inReach(L, k.p, -c * s, -n * s, only)) { const e = max(s + 0.2, 0.35), q = !sim.blocked(u.x - c * e, u.y - n * e, 0.25) ? e : s + 0.1; return [u.x - c * q, u.y - n * q]; } }
    return null;
  }
  /* What he looks at, for the hand that is sent for it: his eye's mark is what either hand can get to, and this one, at the place it takes hold, may be a few
     centimetres short of it at his full bend (a right hand for what lies by his left foot). Then he shifts his feet for it */
  function forHand(L     , H     , k     )      {
    if (k.walked) return k;
    const one = FM.holdFor(L.sim, L.u, H.sg, k, L.E1.yaw), p = FM.placeOf(k.t, one.at);
    if (inReach(L, p, 0, 0, H.sg)) return k.stand ? Object.assign({}, k, { stand: null }) : k;
    const s = standFor(L, { t: k.t, p }, H.sg); return s ? Object.assign({}, k, { stand: s, by: one.at }) : k;
  }
  /* A hand sent for something he has to go to: his legs take him (possess.ts playerMove, while the player asks nothing else of them), and as soon as he can
     reach it the hand goes for it. A step the player takes himself, and it is off. well: that hand has something already, and is to take this as well */
  function wayTo(L     , H     , mark     , now        , well         )       { L.way = { x: mark.stand[0], y: mark.stand[1], H, mark, until: now + 1.5 + 3 * Math.hypot(mark.stand[0] - L.u.x, mark.stand[1] - L.u.y), off: false, well }; }
  function wayStep(sim     , L     , now        )       {
    const W = L.way, H = W.H, t = W.mark.t; if (W.off || now > W.until || t.held || sim.things.indexOf(t) < 0 || H.X.goal || !!H.X.t !== W.well) { L.way = null; return; }
    if (!inReach(L, FM.placeOf(t, W.mark.by || W.mark.at), 0, 0, W.mark.by ? H.sg : 0)) return;
    L.way = null; const m = Object.assign({}, W.mark, { p: FM.placeOf(t, W.mark.at), stand: null, walked: true }), d = H.down;
    if (W.well) { asWell(sim, L, H, m); return; }
    H.down = null; press(sim, L, H, now, m); if (!d) release(sim, L, H, now, null, null);   // (it was a click)
  }

  /* a button or a key of a hand, at the battle's moment t */
  P.handPlayPress = function (           u     , side        , down         , t        )       {
    const L = playOf(this, u); L.ev.push({ side, down, t, mark: L.mark, floor: L.floor }); L.ev.sort((a     , b     ) => a.t - b.t);
  };
  /* the pointer moved by dx, dy counts, at the battle's moment t. -> [dx, dy]: what of it is left for his look */
  P.handPlayMove = function (           u     , dx        , dy        , t        )           {
    const L = playOf(this, u), A = L.pts, last = A[A.length - 1]; t = max(t, last.t + 1e-6);
    /* it moved over the time since it last did, or a sixtieth of a second */
    if (t - last.t > 0.017) A.push({ t: t - 0.0165, x: L.x, y: L.y });
    const H = L.drive, now = this.time || 0;
    if (L.turn && (L.L.X.t || L.R.X.t)) { turnBy(L, dx, dy, t); return [0, 0]; }
    if (!H) {
      const busy = L.air.length > 0 || now < L.quiet; L.x += dx; L.y += dy; A.push({ t, x: L.x, y: L.y });
      return busy ? [0, 0] : [dx * L.near, dy * L.near];
    }
    L.x += dx; L.y += dy; A.push({ t, x: L.x, y: L.y });
    if (L.air.length || now < L.quiet) return [0, 0];
    /* past the edge of what he looks at, his look goes with the hand */
    const W = L.on || H, s = segAt(W, t); if (!s || !s.ptr) return [0, 0];   // on its own way for the moment (down to a table, back from a throw)
    const p = placeB(L, W, t), k = PM.gain * L.sens, az = DM.atan2(p[1], max(0.1, p[0])), el = DM.atan2(p[2], sqrt(p[0] * p[0] + p[1] * p[1])) - L.pitch; let lx = 0, ly = 0;
    if (abs(az) > PM.box.az && az * dx > 0) { const e = (abs(az) - PM.box.az) / k, m = min(abs(dx), e); lx = dx > 0 ? m : -m; s.ref[0] += lx; }
    if (el > PM.box.up && dy < 0) ly = max(dy, -(el - PM.box.up) / k); else if (el < -PM.box.down && dy > 0) ly = min(dy, (-PM.box.down - el) / k);
    return [lx, ly];
  };
  /* what he holds turned by the pointer: about the upright by its way across, about his right by its way up and down (roll: about ahead) */
  function turnBy(L     , dx        , dy        , t        , roll         )       {
    const M = L.pair, A = [L.drive && L.drive.X.t ? L.drive : L.R.X.t ? L.R : L.L], k = PM.turn * L.sens;
    let q = qmul(qaxis([0, 0, 1], dx * k), qaxis([0, 1, 0], -dy * k)); if (roll) q = qmul(qaxis([1, 0, 0], roll), q);
    if (M) { if (M.mode === 'hold' && !M.still) M.ask = qnorm(qmul(q, M.ask || M.q)); return; }
    for (const H of A) { const X = H.X; if (!X.t || !X.q) continue; X.turn = null; H.turned = true; X.q = qnorm(qmul(q, X.q)); }
  }
  /* the wheel: what he holds nearer or further (notches of 100, away first), or rolled with the turning key down */
  P.handPlayWheel = function (           u     , d        )       {
    const L = playOf(this, u), t = L.t1; if (L.turn) { turnBy(L, 0, 0, t, -d * 0.0018); return; }
    for (const H of [L.pair || L.drive || (L.R.X.t ? L.R : L.L)]) {
      const own = H.sg ? H.X.t : H.t; if (!own && !H.on) continue;
      /* kept by a click, it is kept there, as far off as he has put it, for as long as he has it (it had sprung back) */
      if (own && !H.on && H.kept) { if (H.farOf !== own) { H.farOf = own; H.far = 0; } H.far = clamp(H.far - d * 0.0005, PM.far0 - keptAt(H), PM.far1 - keptAt(H)); continue; }
      if (!H.segs.length || H.still) continue; if (H.on && H.over) { H.lift = clamp(H.lift + d * 0.0003, 0, 0.5); continue; } const s = segAt(H, t), e = -d * 0.0005; if (s.world) continue; s.p0[0] += e; s.p1[0] = clamp(s.p1[0] + e, 0.2, 0.9);
    }
  };
  /* His hands lent to something else for a while (who: a throw, throw-hands.ts; a gun out of his kit, pov-control.ts), and had back (null): what they
     hold by then they hold, they start from where they are, and no press, flick or throw of before is left */
  P.handPlayLend = function (           u     , who               )       {
    const G = u && u.ownHands; if (!G) return; G.lent = who || null; if (!who) return;
    const V = GM.viewOf(this, u, G);
    for (const X of [G.L, G.R]) { X.path = null; X.goal = null; X.turn = null; X.letAt = null; X.f = 0; wristIn(X, 0, V); }
  };
  /* the frame his wrist's turn is told in (0 his eye's, 1 his body's, level), what it holds staying as it is */
  function wristIn(X     , fr        , V     )       {
    if (X.fr === fr) return; X.fr = fr; if (!X.t || !X.q) return;
    const y = V.yaw / 2, p = fr ? 0 : V.pitch / 2, c = [cos(y) * cos(p), -sin(y) * sin(p), cos(y) * sin(p), -sin(y) * cos(p)];   // (his eye's turn undone)
    X.q = qnorm(qmul(c, [X.t.qw, X.t.qx, X.t.qy, X.t.qz]));
  }
  function back(sim     , L     )       {
    const V = GM.viewOf(sim, L.u, L.G), now = sim.time || 0;
    for (const H of [L.L, L.R]) {
      const X = H.X; X.path = (t        ) => pathOf(L, H, t); X.body = false; X.f = PM.servo; wristIn(X, 1, V); X.at3 = X.letAt = X.turn = null; X.want = !!X.t;
      H.segs.length = 0; H.on = false; H.thr = H.put = H.coming = H.click = H.over = H.down = null; H.lift = 0; H.ride0 = [0, 0, 0]; H.ride1 = [0, 0, 0]; H.had = X.t; H.mode = X.t ? 'hold' : 'rest'; H.kept = !!X.t; H.own = H.turned = false; H.free = now;
    }
    L.pair = L.both = L.drive = L.on = L.way = null; L.ev.length = L.air.length = 0; L.E1 = null;
  }
  /* every button let go at once and nothing meant by it (the window left, the mouse given back): what he holds he keeps */
  P.handPlayLift = function (           u     )       {
    const G = u && u.ownHands, L = G && G.play; if (!L) return; L.ev.length = 0; L.way = null; L.turn = false; if (!L.E1) return;
    for (const H of [L.L, L.R]) { if (!H.down) continue; H.down = null; if (H.X.t) H.kept = true; else { H.X.goal = null; H.X.want = false; if (H.mode !== 'throw') free(L, H, L.t1); } }
    if (L.L.mode !== 'throw' && L.R.mode !== 'throw') driveTo(L, null, L.t1);
  };
  /* a man no longer in the player's hands: his own are given back with his hands (grips.ts handsOwn) */
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'handplay',
    reads: ['men', 'things'], writes: ['men'],
    phase: 'end', before: ['grips'], after: ['chassis', 'aboard'],
    when: (sim     ) => PM.on && !!(sim._grippers && sim._grippers.size),
    run(sim     , dt        ) { for (const u of sim._grippers) { const G = u.ownHands, L = G && G.play; if (!L) continue; if (G.jug || G.lent) { L.away = true; continue; }
      /* the battle has them for something big (hands.ts S.handsTaken): they are at rest meanwhile, and what is asked of them by the pointer is not heard; and there they are again after it */
      const T = !!(S.handsTaken && S.handsTaken(u)); if (L.away || T && !L.taken) { L.away = false; back(sim, L); } L.taken = T; step(sim, L, dt); } },
  });
})(typeof window !== 'undefined' ? window : globalThis);

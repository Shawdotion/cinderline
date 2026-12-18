/* GENERATED from src/grasp.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* How to carry anything 7.220 — a man looks a thing over and works out how it can be carried, and by how many.

   Any thing the battle has (things.ts: a crate, a drum, a beam, a shape of parts made at random) is looked at as the parts
   it is made of and the places on them a hand can take:

     WHERE A HAND TAKES IT   WRAP: a part a hand closes round (a bar, a handle, a pole: under 9 cm across), a power grip,
                             440 N. PINCH: a board's edge or a drum's chime, the fingers under and the thumb over, 260 N.
                             EDGE: the bottom edge of a box, the fingers hooked under it, 250 N. UNDER: a hand flat under a
                             round thing's belly, 400 N. HUG: an arm round a round thing's middle, held by the squeeze,
                             200 N. (EST from grip dynamometry: a man's power grip 400 to 500 N, his fingers alone about
                             half of it.) A place inside another of its parts, or with another part where the hand goes,
                             is no hold.
     A MAN'S PLACE           his two hands on it 0.12 to 0.66 m apart (one hand where it has only one hold there), on the
                             side he stands on, within his arm's reach of where he stands.
     THE SHARES              the men at their places, the thing level between them: what each bears is what adds up to its
                             weight and turns it about its middle not at all (two men: the lever's law; more: the
                             nearest-equal shares that do, by least squares); none of them pulling down. Men all on one
                             line hold the turn across that line in their hands, as a couple: a hold that closes round
                             pushes and pulls, fingers under an edge only push.
     WHAT EACH CAN           his share within what his hands hold (his two holds together) and what he lifts (50 kg the
                             standard man, by his strength; 0.9 of it lifting with others; in his arms, less the further
                             its middle is out from his chest: the lever on his back).
     THE CHOICE              the fewest men who can; among those the widest margin (the least spare of any hand and any
                             man, as a share of its weight).

   One man: in one hand at his side (a handle over its middle), in his arms (his hands on two sides of it across his chest,
   its near face against him), or on his shoulder (a long slim thing, balanced). Two to eight men: one at each end, one to
   each face, along its two sides in pairs or staggered. Too heavy for eight, or no room round it for the men it wants as it
   lies (another load beside it: it waits), or no hold on it: said so.

   The plan is the thing's (t.plan). The drawing puts each man's hands on his own holds (S.thingGripAt); one man's hold is
   handle.ts's spring, at the plan's grips; a team's is the team hold below, each man's hands a spring at his own place
   bearing his own share, so the thing's attitude is what all their hands make it. S.graspModel.on false: no plan is
   made and nothing is carried by one. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const DM = root.CinderDMath;
  const TH = S.thingsModel, HB = S.handleModel, HM = S.handlingModel;
  if (!TH || !HB || !HM || !HM.registerAct) return;
  const abs = Math.abs, G = 9.81;
  const clamp = (v        , a        , b        ) => v < a ? a : v > b ? b : v;

  const GP      = {
    on: true,
    /* what one hand holds by each kind of hold (N, EST above). (Alone 7.254) This, how hard a load is, the lift's speed,
       what he bears up and the hold's endurance are handle.ts's figures now (HB): one law for a man alone or in a team. */
    hold: HB.grip,
    /* half as thick as this or less: a hand closes round it (m) */
    thin: 0.045,
    /* a man's two hands on his place: how far apart (m) */
    span: [0.12, 0.66],
    /* he stands this far out from the side his hands are on (m: arms down and a little forward) */
    stand: 0.4,
    /* two men stand no nearer than this (m: shoulder to shoulder) */
    room: 0.55,
    /* in his arms: his chest's front from his middle (m, with his carrier), the furthest out his hands go from his middle
       (m), the lever at which he lifts all he can (m: the 50 kg is lifted close in), the deepest and widest he holds (m) */
    arms: { chest: 0.22, out: 0.58, close: 0.4, deep: 0.85, wide: 0.75 },
    /* one hand at his side: the room under his hand before the ground (m), the most it stands out from his leg (m) */
    hand: { room: 0.62, wide: 0.2 },
    /* on his shoulder: kg by his strength (EST: a 40 kg beam), the thickest it may be (m), the shortest he shoulders (m) */
    shoulder: { kg: 40, thick: 0.3, long: 1.2 },
    /* the most men to one thing (a 4 m steel beam takes six to eight); the spare a way must leave (a share of its weight: no
       man takes on what is all he has) */
    most: 8, spare: 0.05,
    /* (Struggle 7.236) HOW HARD A LOAD IS for a man: the share of his best it asks, his share over what he lifts (HB.lift by
       his strength, 0.9 of it lifting with others). To `easy` he takes it on without straining, where there are hands
       enough for that; past it, it is a struggle (EST: lifters brace and hold their breath from about three quarters of
       their best); past his best it will not come up off the ground, and men try loads to `tryTo` of it (EST: a man
       judges a load's weight by its look, to a sixth or so, and finds out by trying) */
    easy: HB.easy, tryTo: 1.15,
    /* THE LIFT'S SPEED BY ITS LOAD: the speed of a lift falls in a straight line with the share of his best it asks, to
       `atBest` of its unloaded speed at his best (the load-velocity line of strength training, Gonzalez-Badillo and
       Sanchez-Medina 2010 [verify]); to `from` of his best he lifts at his own pace (liftT) */
    speed: HB.speed,
    /* up and carried, he bears this much more than he lifts off the ground (EST: legs straight and back upright, the lever
       from the floor gone) */
    bear: HB.bear,
    /* THE HOLD'S ENDURANCE: a hold kept up at a share f of its best lasts T(f) minutes, -1.5 + 2.1/f - 0.6/f^2 + 0.1/f^3
       (Rohmert 1960's curve, for f over `from`; under it a hold is kept up for good); what it has left falls as it is
       spent, to the very share it bears when it is all spent. It comes back with the hands free, `back` seconds to a
       third (EST: the forearm's quick recovery). A man calls them down when what his hold can give is no more than
       `margin` times what he bears (EST: he feels it going, with a stride's jolt still in hand), and they take it up again
       with every man under `rested` of it spent, or after `most` seconds (EST) */
    endure: HB.endure,
    /* his hands' height over his feet for the standard man (m): carrying with others (arms down, a little bent), in his arms */
    lowAt: 0.78, armsAt: 0.9,
    /* the team's pace (m/s: careful, together), how far the slowest may be from his place before the rest wait (m), how
       fast they turn it lengthwise to the way (rad/s), the lift on the call (s) */
    pace: 0.6, lag: 0.25, turn: 0.35, liftT: 1.1, lowerT: 1.3,
    /* how far it may be behind their frame before they feel it caught (m: their arms' slack) */
    snag: 0.35,
    stats: { plans: 0, solo: 0, teams: 0, refused: 0, carried: 0, dropped: 0, torn: 0 },
  };
  S.graspModel = GP;
  /* a soldier's fields from this file, made with him (soldier-shape.ts): the team he is in, the way he is making */
  if (S.soldierShape && S.soldierShape.fields) S.soldierShape.fields.push('teamJob', 'makeWay', 'holdSpent', 'holdAt', 'strainNow');

  /* ---- looking it over ---------------------------------------------------------------------------------------------- */

  /* The parts a thing is made of, in its own frame from its middle (its centre of mass): a hull's own; any other thing one
     box of its own size, its middle where its weight is. */
  function partsOf(t     )        {
    if (t.parts && t.parts.length) return t.parts;
    const cz = t.cz != null ? t.cz : t.h / 2;
    /* (Make way 7.227) a drum a round shell standing (its chimes a hand closes on), a missile a round body along its length */
    if (t.K && t.K.shape === 'drum') return [{ c: [0, 0, t.h / 2 - cz], r: t.l / 2, hz: t.h / 2, axis: 'z', fill: 0.5 }];
    if (t.K && t.K.shape === 'missile') return [{ c: [0, 0, 0], r: t.w / 2, hz: t.l / 2, axis: 'x' }];
    return [{ c: [0, 0, t.h / 2 - cz], h: [t.l / 2, t.w / 2, t.h / 2] }];
  }
  /* point p (its own frame) inside part q, less a margin m */
  function inside(q     , p          , m        )          {
    const dx = p[0] - q.c[0], dy = p[1] - q.c[1], dz = p[2] - q.c[2];
    if (q.r != null) {
      const ax = q.axis || 'z', a = ax === 'x' ? dx : ax === 'y' ? dy : dz;
      const r2 = ax === 'x' ? dy * dy + dz * dz : ax === 'y' ? dx * dx + dz * dz : dx * dx + dy * dy;
      return abs(a) < q.hz - m && r2 < (q.r - m) * (q.r - m);
    }
    return abs(dx) < q.h[0] - m && abs(dy) < q.h[1] - m && abs(dz) < q.h[2] - m;
  }
  /* Every place a hand can take it: {p (its own frame), n (the level way the hand comes to it, or null: any way), kind,
     cap (N)}. Kept on the thing (its parts do not change). */
  function holdsOf(t     )        {
    if (t.holds) return t.holds;
    const PT = partsOf(t), H        = [], HD = GP.hold, thin = GP.thin;
    /* places along a length 2 L (half L) every 12 cm or so (at least five, at most 41), as a hand may take it anywhere */
    const spots = (L        , f        ) => { const n = Math.max(2, Math.min(20, Math.round(L * f / 0.12))), o           = []; for (let k = -n; k <= n; k++) o.push(k / n * L * f); return o; };
    /* a: where the hold's force acts. A hand under a round thing's belly, or an arm round it, pushes along the round's normal,
       which passes through its axis: so it acts there, and turns it about its own length not at all (acting at the skin, just
       under and beside the axis, a pipe lifted that way was balanced like a stick on a finger and rolled over). */
    const add = (p          , n                 , kind        , q     , a           ) => {
      /* the hand's own room: 3 cm out the way it comes, and 3 cm below an edge or a belly for the fingers */
      const low = kind === 'edge' || kind === 'under' ? 0.03 : 0;
      const out = n ? [p[0] + n[0] * 0.03, p[1] + n[1] * 0.03, p[2] - low] : p;
      for (const o of PT) if (o !== q && (inside(o, out, 0) || inside(o, p, 0.005))) return;
      H.push({ p, n, kind, cap: HD[kind], a: a || p });
    };
    for (const q of PT) {
      const c = q.c;
      if (q.r != null) {
        const ax = q.axis || 'z', r = q.r, L = q.hz, shell = q.fill != null && q.fill < 1;
        const along = (e        ) => ax === 'x' ? [c[0] + e, c[1], c[2]] : ax === 'y' ? [c[0], c[1] + e, c[2]] : [c[0], c[1], c[2] + e];
        if (r <= thin) { for (const e of spots(L, 0.9)) add(along(e), null, 'wrap', q); continue; }
        if (ax !== 'z') {
          /* lying: the hands under its belly, from either side */
          const sx = ax === 'x' ? [0, 1] : [1, 0];
          for (const e of spots(L, 0.9)) for (const s of [-1, 1]) {
            const b = along(e);
            add([b[0] + sx[0] * s * r * 0.6, b[1] + sx[1] * s * r * 0.6, b[2] - r * 0.8], [sx[0] * s, sx[1] * s, 0], 'under', q, b);
          }
          continue;
        }
        /* standing: its rims (a drum's chimes, the fingers round them; a solid one's foot, the fingers under it), and its
           middle, if an arm goes round it */
        for (let k = 0; k < 8; k++) {
          const a = k / 8 * 2 * Math.PI, ca = DM.cos(a), sa = DM.sin(a), n = [ca, sa, 0];
          if (shell) { add([c[0] + r * ca, c[1] + r * sa, c[2] + L], n, 'pinch', q); add([c[0] + r * ca, c[1] + r * sa, c[2] - L], n, 'pinch', q); }
          else add([c[0] + r * ca, c[1] + r * sa, c[2] - L], n, 'edge', q);
          if (r <= 0.32) add([c[0] + r * ca, c[1] + r * sa, c[2]], n, 'hug', q, [c[0], c[1], c[2]]);
        }
        continue;
      }
      const a = q.h[0], b = q.h[1], h = q.h[2], tx = a <= thin, ty = b <= thin, tz = h <= thin;
      if ((ty && tz) || (tx && tz) || (tx && ty)) {
        /* a bar: a hand round it anywhere along it */
        const k0 = ty && tz ? 0 : tx && tz ? 1 : 2, Lb = q.h[k0];
        for (const e of spots(Lb, 0.9)) { const p = c.slice(); p[k0] += e; add(p, null, 'wrap', q); }
        continue;
      }
      /* a box: the fingers hooked under its bottom edges; a board lying flat: its edges, pinched */
      const kind = tz ? 'pinch' : 'edge', z = tz ? c[2] : c[2] - h;
      for (const ex of spots(a, 0.85)) for (const s of [-1, 1]) add([c[0] + ex, c[1] + s * b, z], [0, s, 0], kind, q);
      for (const ey of spots(b, 0.85)) for (const s of [-1, 1]) add([c[0] + s * a, c[1] + ey, z], [s, 0, 0], kind, q);
      /* a board stood on its edge: its top edge too */
      if (tx || ty) for (const e of spots(tx ? b : a, 0.85)) add(tx ? [c[0], c[1] + e, c[2] + h] : [c[0] + e, c[1], c[2] + h], null, 'pinch', q);
    }
    /* the kind's own handles (a crate's rope beckets, a can's handle: throwing.ts grips), a hand round each */
    const TB = S.throwModel, gf = TB && TB.grips && t.kind !== 'hull' ? TB.grips[t.kind] : null;
    if (gf) {
      const cz = t.cz != null ? t.cz - t.h / 2 : 0;
      for (const g of gf(t)) { const p = [g[0], g[1], g[2] - cz], l = Math.hypot(p[0], p[1]); H.push({ p, n: l > 1e-6 ? [p[0] / l, p[1] / l, 0] : null, kind: 'wrap', cap: HD.wrap, a: p }); }
    }
    t.holds = H;
    return H;
  }
  GP.holdsOf = holdsOf;
  /* how far it reaches out along level direction o (its own frame) from its middle: near x0 along axis ax (within 0.35 m),
     or anywhere */
  function reachOut(t     , o          , ax           , x0         )         {
    const p = t.pts, n = p.length / 3;
    let best = -Infinity, any = -Infinity;
    for (let i = 0; i < n; i++) {
      const x = p[3 * i], y = p[3 * i + 1], d = x * o[0] + y * o[1];
      if (d > any) any = d;
      if (ax && x0 != null && abs(x * ax[0] + y * ax[1] - x0) <= 0.35 && d > best) best = d;
    }
    return best > -Infinity ? best : any;
  }
  const meanOf = (g            ) => { const m = [0, 0, 0]; for (const p of g) { m[0] += p[0]; m[1] += p[1]; m[2] += p[2]; } return [m[0] / g.length, m[1] / g.length, m[2] / g.length]; };
  GP.meanOf = meanOf;
  /* One man's place on it, standing out along o (level, its own frame) at x0 along its axis ax: the best two holds his
     hands take there (one, where it has only one), each on his side of it (or one a hand closes round from anywhere),
     within his reach. -> {grips, cap, kinds, at, o, stand: [x, y] its own frame} or null */
  function placeAt(t     , H       , o          , ax          , x0        )      {
    const ao = ax[0] * o[0] + ax[1] * o[1], bx = (ax[0] - ao * o[0]) * x0, by = (ax[1] - ao * o[1]) * x0;
    const out = reachOut(t, o, ax, x0) + GP.stand, st = [bx + o[0] * out, by + o[1] * out];
    const near        = [];
    for (const h of H) {
      const along = h.p[0] * ax[0] + h.p[1] * ax[1];
      if (abs(along - x0) > 0.4) continue;
      if (h.n && h.n[0] * o[0] + h.n[1] * o[1] < -0.25) continue;               // the far side of it from him
      if (Math.hypot(h.p[0] - st[0], h.p[1] - st[1]) > 0.85) continue;            // beyond his reach
      near.push(h);
    }
    let best      = null;
    for (let i = 0; i < near.length; i++) for (let j = i + 1; j < near.length; j++) {
      const A = near[i], B = near[j], d = Math.hypot(A.p[0] - B.p[0], A.p[1] - B.p[1], A.p[2] - B.p[2]);
      if (d < GP.span[0] || d > GP.span[1] || abs(A.p[2] - B.p[2]) > 0.3) continue;
      const mid = ((A.p[0] + B.p[0]) * ax[0] + (A.p[1] + B.p[1]) * ax[1]) / 2;
      const score = A.cap + B.cap - 400 * abs(mid - x0) - 80 * abs(d - 0.4);
      if (!best || score > best.score) best = { grips: [A.p, B.p], acts: [A.a, B.a], cap: A.cap + B.cap, kinds: [A.kind, B.kind], at: mid, score };
    }
    /* (Make way 7.227) a handle a hand closes round (a crate's rope becket, a can's handle) takes both his hands, side by side
       across him: 1.6 of one hand's hold (EST); his place on its line (paired with an edge beside it, a man at a heavy crate's
       end held it off its middle, and the crate's turn across the two men was more than their hands could hold) */
    for (const A of near) {
      if (A.kind !== 'wrap') continue;
      const mid = A.p[0] * ax[0] + A.p[1] * ax[1], score = 1.6 * A.cap - 400 * abs(mid - x0) - 20;
      if (best && score <= best.score) continue;
      const qx = -o[1] * 0.05, qy = o[0] * 0.05;
      best = { grips: [[A.p[0] + qx, A.p[1] + qy, A.p[2]], [A.p[0] - qx, A.p[1] - qy, A.p[2]]], acts: [A.a, A.a], cap: 1.6 * A.cap, kinds: ['wrap', 'wrap'], at: mid, score };
    }
    if (!best) for (const A of near) {
      const mid = A.p[0] * ax[0] + A.p[1] * ax[1], score = A.cap - 400 * abs(mid - x0);
      if (!best || score > best.score) best = { grips: [A.p], acts: [A.a], cap: A.cap, kinds: [A.kind], at: mid, score };
    }
    if (best) {
      /* he stands his hands' reach out from where his hands are (0.45 m, arms down and a little forward), and no nearer the
         thing than a hand's breadth clear of its side: out from its face alone, a man at a pipe's end held its grips 0.7 m
         off, past his reach, and his arms pulled against his mate's until one was torn away */
      const gm = meanOf(best.grips), face = out - GP.stand;
      const along2 = gm[0] * o[0] + gm[1] * o[1], d = Math.max(along2 + 0.45, face + 0.3);
      best.o = o; best.stand = [gm[0] - along2 * o[0] + o[0] * d, gm[1] - along2 * o[1] + o[1] * d];
    }
    return best;
  }
  /* The weights men at level points q (from its middle) bear for it to hang level, W in all: the nearest-equal ones whose
     sum is W and whose turn about its middle is nothing. With p = m + s u + r v (m their mean, u and v their principal
     axes), F = W/n + a s + b r: the sums of F s and F r give a = -W (m.u) / sum s^2, b = -W (m.v) / sum r^2. Men all but
     on one line (their spread across it under 15 cm): b = 0, and `off` is how far its middle lies off their line, the turn
     their hands must hold. -> {F, off} */
  function sharesOf(q            , W        )      {
    const n = q.length;
    if (n === 1) return { F: [W], off: Math.hypot(q[0][0], q[0][1]), line: true, ux: 1, uy: 0 };
    let mx = 0, my = 0;
    for (const p of q) { mx += p[0] / n; my += p[1] / n; }
    let xx = 0, xy = 0, yy = 0;
    for (const p of q) { const dx = p[0] - mx, dy = p[1] - my; xx += dx * dx; xy += dx * dy; yy += dy * dy; }
    const th = 0.5 * Math.atan2(2 * xy, xx - yy), ux = Math.cos(th), uy = Math.sin(th);
    const s = q.map(p => (p[0] - mx) * ux + (p[1] - my) * uy), r = q.map(p => -(p[0] - mx) * uy + (p[1] - my) * ux);
    const ss = s.reduce((a0, v) => a0 + v * v, 0), rr = r.reduce((a0, v) => a0 + v * v, 0);
    const mu = mx * ux + my * uy, mv = -mx * uy + my * ux, line = rr / n < 0.15 * 0.15;
    const a = ss > 1e-9 ? -W * mu / ss : 0, b = !line && rr > 1e-9 ? -W * mv / rr : 0;
    return { F: s.map((si, i) => W / n + a * si + b * r[i]), off: line ? abs(mv) : 0, line, ux, uy };
  }
  GP.sharesOf = sharesOf;
  function strOf(sim     , u     )         { const b = u && sim && sim.bodyOf ? sim.bodyOf(u) : null; return b && b.strength && b.strength.index || 1; }
  /* a station's place as the thing lies now: free for a man's body there or a little further out (freeOut) */
  function standable(sim     , t     , x     )          {
    const R = t.R, sx = x.stand[0], sy = x.stand[1], wx = t.px + R[0] * sx + R[1] * sy, wy = t.py + R[3] * sx + R[4] * sy;
    const ox = R[0] * x.o[0] + R[1] * x.o[1], oy = R[3] * x.o[0] + R[4] * x.o[1];
    const f = freeOut(sim, wx, wy, ox, oy);
    return !sim.blocked(f[0], f[1], 0.25);
  }

  /* ---- the plan ------------------------------------------------------------------------------------------------------ */

  /* -> {n, mode ('hand', 'arms', 'shoulder', 'ends', 'pairs', 'staggered'), stations: [{grips (its own frame), cap (N),
     kinds, share (kg), o (the level way out to him, its own frame), stand ([x, y]: where he stands, its own frame)}],
     margin, words, plans} or {n: 0, need, words, plans}. men: the men who would carry it (their strengths); none, the
     standard man up to eight. from: where the one man comes to it from (his place on his side of it). */
  S.carryPlan = function (sim     , t     , men        , from      )      {
    GP.stats.plans++;
    const W = t.m * G, H = holdsOf(t), pts = t.pts, nP = pts.length / 3;
    const crew           = (men && men.length ? men.map((u     ) => strOf(sim, u)) : [1, 1, 1, 1, 1, 1, 1, 1]).sort((a        , b        ) => b - a);
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < nP; i++) for (let k = 0; k < 3; k++) { const v = pts[3 * i + k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; }
    const ex = hi[0] - lo[0], ey = hi[1] - lo[1];
    const AX = ex >= ey ? [1, 0] : [0, 1], PX = ex >= ey ? [0, 1] : [1, 0], L = Math.max(ex, ey), Wd = Math.min(ex, ey);
    /* the way he comes to it, in its own frame */
    let fo                  = null, fl                  = null;
    if (from) { const dx = from.x - t.px, dy = from.y - t.py, R = t.R, lx = R[0] * dx + R[3] * dy, ly = R[1] * dx + R[4] * dy, l = Math.hypot(lx, ly); fl = [lx, ly]; if (l > 1e-6) fo = [lx / l, ly / l]; }
    const plans        = [];
    /* ONE HAND, AT HIS SIDE: a hold over its middle a hand closes round, the thing hanging under it clear of the ground,
       close by his leg (its long way along his walk) */
    if (t.m <= HB.oneHand * crew[0] && Wd / 2 <= GP.hand.wide) {
      let best      = null;
      for (const h of H) {
        if (h.kind !== 'wrap' && h.kind !== 'pinch') continue;
        const off = Math.hypot(h.p[0], h.p[1]);
        if (off > 0.08 || h.p[2] < 0 || h.p[2] - lo[2] > GP.hand.room) continue;
        if (!best || h.cap - 500 * off > best.cap - 500 * best.off) best = { h, off, cap: h.cap };
      }
      if (best) plans.push({ n: 1, mode: 'hand', stations: [{ grips: [best.h.p], acts: [best.h.a], cap: best.h.cap, kinds: [best.h.kind], share: t.m, o: [0, 0], stand: [0, 0] }], margin: Math.min(best.h.cap - W, HB.oneHand * crew[0] * G - W) / W });
    }
    /* IN HIS ARMS: his hands on two sides of it across his chest, its middle between them, its near face against him and
       his hands no further out than he holds; the further out its middle, the less he lifts (the lever on his back); a
       thing standing higher than his eyes over his hands he carries blind (a cost, not a bar) */
    for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const q = [-o[1], o[0]];
      let wq0 = Infinity, wq1 = -Infinity, wo0 = Infinity, wo1 = -Infinity;
      for (let i = 0; i < nP; i++) { const x = pts[3 * i], y = pts[3 * i + 1], dq = x * q[0] + y * q[1], dd = x * o[0] + y * o[1]; if (dq < wq0) wq0 = dq; if (dq > wq1) wq1 = dq; if (dd < wo0) wo0 = dd; if (dd > wo1) wo1 = dd; }
      if (wq1 - wq0 > GP.arms.wide || wo1 - wo0 > GP.arms.deep) continue;
      const near = wo1, lever = GP.arms.chest + near, hf = Math.min(1, GP.arms.close / lever);
      const liftN = HB.lift * crew[0] * hf * G;
      let best      = null;
      for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++) {
        const A = H[i], B = H[j];
        if ((A.n && abs(A.n[0] * o[0] + A.n[1] * o[1]) > 0.4) || (B.n && abs(B.n[0] * o[0] + B.n[1] * o[1]) > 0.4)) continue;
        if (A.n && B.n && A.n[0] * B.n[0] + A.n[1] * B.n[1] > -0.5) continue;      // not on two sides of it
        const dA = A.p[0] * q[0] + A.p[1] * q[1], dB = B.p[0] * q[0] + B.p[1] * q[1];
        if (dA * dB >= 0) continue;
        const span = Math.hypot(A.p[0] - B.p[0], A.p[1] - B.p[1], A.p[2] - B.p[2]), k0 = -Math.min(dA, dB) / abs(dA - dB);
        if (span < 0.2 || span > GP.arms.wide || k0 < 0.15 || k0 > 0.85 || abs(A.p[2] - B.p[2]) > 0.08) continue;
        const m = meanOf([A.p, B.p]), e = m[0] * o[0] + m[1] * o[1];
        if (e < -0.03 || GP.arms.chest + near - e > GP.arms.out) continue;          // beyond its middle, or out of his hold
        if (m[2] - lo[2] > GP.armsAt - 0.05) continue;                               // it would drag on the ground
        const blind = hi[2] - m[2] > 0.72 ? 0.2 : 0, cap = A.cap + B.cap;
        const margin = Math.min(cap - W, liftN - W) / W - blind;
        const pick = margin + (fo ? 0.05 * (o[0] * fo[0] + o[1] * fo[1]) : 0) - 0.3 * abs(e);
        if (best && pick <= best.pick) continue;
        if (sim && sim.blocked && !standable(sim, t, { stand: [o[0] * (near + GP.stand), o[1] * (near + GP.stand)], o })) continue;
        if (!best || pick > best.pick) best = { pick, margin, st: { grips: [A.p, B.p], acts: [A.a, B.a], cap, kinds: [A.kind, B.kind], share: t.m, o, stand: [o[0] * (near + GP.stand), o[1] * (near + GP.stand)] }, blind };
      }
      if (best) plans.push({ n: 1, mode: 'arms', stations: [best.st], margin: best.margin, pick: best.pick, blind: !!best.blind });
    }
    /* ON HIS SHOULDER: a long slim thing balanced on its middle, a hand on it before him */
    if (L >= GP.shoulder.long && Wd <= GP.shoulder.thick && hi[2] - lo[2] <= GP.shoulder.thick && t.m <= GP.shoulder.kg * crew[0]) {
      plans.push({ n: 1, mode: 'shoulder', stations: [{ grips: [[AX[0] * 0.3, AX[1] * 0.3, hi[2]]], acts: [[0, 0, 0]], cap: GP.shoulder.kg * crew[0] * G, kinds: ['rest'], share: t.m, o: [0, 0], stand: [0, 0] }], margin: (GP.shoulder.kg * crew[0] * G - W) / W });
    }
    /* TWO TO EIGHT MEN: at its two ends; one to each face; along its two sides, facing pairs or staggered (a log's carry), as
       many as find room */
    /* (along its axis from its middle: its two ends where they are, its middle not always halfway between them) */
    const aLo = AX[0] ? lo[0] : lo[1], aHi = AX[0] ? hi[0] : hi[1], mid = (aLo + aHi) / 2, sp = Math.max(0, (aHi - aLo) / 2 - 0.15);
    const tries        = [];
    let hemmed = false;
    tries.push({ mode: 'ends', at: [[AX, aHi - 0.1], [[-AX[0], -AX[1]], aLo + 0.1]] });
    /* four men round it, one to a face (a heavy box: two to a side of a short one would stand inside each other's shoulders) */
    tries.push({ mode: 'round', at: [[AX, aHi - 0.1], [[-AX[0], -AX[1]], aLo + 0.1], [PX, mid], [[-PX[0], -PX[1]], mid]] });
    /* (Make way 7.227) three: one at each end and one at the side of its middle (a stretcher's three) */
    tries.push({ mode: 'ends', at: [[AX, aHi - 0.1], [[-AX[0], -AX[1]], aLo + 0.1], [PX, mid]] });
    for (let n = 2; n <= Math.min(GP.most, crew.length); n++) {
      if (n % 2 === 0) {
        const k = n / 2, at        = [];
        for (let i = 0; i < k; i++) { const x0 = k === 1 ? 0 : mid - sp + i * 2 * sp / (k - 1); at.push([PX, x0]); at.push([[-PX[0], -PX[1]], x0]); }
        tries.push({ mode: 'pairs', at });
      }
      const at2        = [];
      for (let i = 0; i < n; i++) { const x0 = mid - sp + i * 2 * sp / (n - 1); at2.push([i % 2 ? [-PX[0], -PX[1]] : PX, x0]); }
      tries.push({ mode: 'staggered', at: at2 });
    }
    for (const tr of tries) {
      const n = tr.at.length;
      if (n > crew.length) continue;
      const st = tr.at.map((a     ) => placeAt(t, H, a[0], AX, a[1]));
      /* (why a way is not taken: kept for the words, and GP.why, when set, has them all) */
      const no = (why        ) => { if (why === 'a place not standable') hemmed = true; if (GP.why) GP.why.push(tr.mode + ' ' + n + ': ' + why); };
      if (st.some((x     ) => !x)) { no('no hold at a place'); continue; }
      let room = true;
      for (let i = 0; i < n && room; i++) for (let j = i + 1; j < n; j++) if (Math.hypot(st[i].stand[0] - st[j].stand[0], st[i].stand[1] - st[j].stand[1]) < GP.room) { room = false; break; }
      /* and each man's place is somewhere a man can stand, where it lies (a wall beside it: not that way) */
      if (!room) { no('men too close'); continue; }
      if (sim && sim.blocked) for (const x of st) if (!standable(sim, t, x)) { room = false; break; }
      if (!room) { no('a place not standable'); continue; }
      const sh = sharesOf(st.map((x     ) => meanOf(x.acts)), W);
      if (sh.F.some((f        ) => f < 0.02 * W)) { no('a share pulls down: ' + sh.F.map((f        ) => (f / G).toFixed(0)).join(',')); continue; }
      /* men all on one line: the turn of its weight about their line (W times its middle's distance off it) is their hands'
         to hold, each man's two hands a couple across the line: a hold that closes round (a bar, a board's edge, a chime, an
         arm round it) pushes and pulls, so his spare force works both ways; fingers hooked under an edge or a hand under a
         belly only push up, so the most he turns it by is his whole share moved onto one hand */
      if (sh.off > 0) {
        let cap = 0;
        for (let i = 0; i < n; i++) {
          const x = st[i];
          if (x.grips.length < 2) continue;
          const ux0 = sh.ux, uy0 = sh.uy, rA = -x.acts[0][0] * uy0 + x.acts[0][1] * ux0, rB = -x.acts[1][0] * uy0 + x.acts[1][1] * ux0, lev = abs(rA - rB) / 2;
          const both = x.kinds.every((k        ) => k === 'wrap' || k === 'pinch' || k === 'hug');
          cap += both ? (sh.F[i] + Math.max(0, x.cap - sh.F[i]) / 2) * lev : Math.min(sh.F[i], x.cap / 2) * lev;
        }
        if (W * sh.off > cap) { no('the turn across their line ' + (W * sh.off).toFixed(0) + ' > ' + cap.toFixed(0) + ' N m'); continue; }
      }
      /* the strongest to the heaviest share */
      const order = sh.F.map((f        , i        ) => i).sort((i        , j        ) => sh.F[j] - sh.F[i]);
      let margin = Infinity, strain = 0, grip = 0;
      order.forEach((i        , k        ) => { const f = sh.F[i], liftN = HB.lift * HB.pair.share * crew[k] * G; margin = Math.min(margin, (st[i].cap - f) / W, (liftN - f) / W); strain = Math.max(strain, f / liftN); grip = Math.max(grip, f / st[i].cap); st[i].rank = k; });
      plans.push({ n, mode: tr.mode, stations: st.map((x     , i        ) => ({ grips: x.grips, acts: x.acts, cap: x.cap, kinds: x.kinds, share: sh.F[i] / G, o: x.o, stand: x.stand, rank: x.rank })), margin, strain, grip, line: sh.line ? [sh.ux, sh.uy] : null });
    }
    /* a man keeps a hand free where he has strength to spare (his rifle hand): once a way has half its weight again in hand,
       more spare counts for nothing, and one hand or the shoulder is the better way (EST) */
    const FREE      = { hand: 0.6, shoulder: 0.4 };
    /* (Struggle 7.236) one man's way: how hard, by what binds it (his margin is what he can give over its weight, less one) */
    for (const q of plans) if (q.strain == null) q.strain = q.margin > -0.99 ? 1 / (1 + q.margin) : 99;
    for (const q of plans) q.pick = Math.min(q.margin, 1.5) + (FREE[q.mode] || 0) + (q.pick != null ? q.pick - q.margin : 0);
    /* (Make way 7.227) a man already at it (from.lead: the player's man) would rather a way with a place where he stands */
    if (fl && from.lead) for (const q of plans) if (q.n > 1) {
      let d = Infinity;
      for (const st of q.stations) d = Math.min(d, Math.hypot(st.stand[0] - fl[0], st.stand[1] - fl[1]));
      q.pick += d <= 0.8 ? 0.3 : -0.2 * d;
    }
    const can = plans.filter(q => q.margin >= GP.spare).sort((a, b) => a.n - b.n || b.pick - a.pick);
    /* (Struggle 7.236) the fewest men who each bear no more than they carry without straining, where there are hands enough
       (two men took a 90 kg log at nine tenths of their best while two more stood by); else every hand to it, the least
       strain of the ways they can; else they try what might just go, the least strain first, every hold within its grip
       (four men will try a 153 kg log; a man too weak for his end of it finds out as they lift). The player's own choice
       is his: alone, if he can, as before; with others, the easy way too. */
    let best = can.filter(q => q.strain <= GP.easy || (fl && from.lead && q.n === 1))[0] || can.slice().sort((a, b) => a.strain - b.strain || a.n - b.n)[0];
    const label = String(t.label || 'it').toLowerCase();
    if (!best) best = plans.filter(q => q.n > 1 && q.strain <= GP.tryTo && q.grip <= 1).sort((a, b) => a.strain - b.strain || a.n - b.n)[0];
    if (best && best.n > 1 && best.strain > GP.easy) best.struggle = true;
    if (!best) {
      GP.stats.refused++;
      const need = Math.ceil(t.m / (HB.lift * HB.pair.share * (crew.reduce((a        , b        ) => a + b, 0) / crew.length)));
      /* hemmed in: a way there was, but a man's place in it is in something lying beside it (another load not yet taken
         away): not now, as it lies */
      const hem = hemmed && need <= crew.length;
      /* a way round it there is, but not strong enough between them: each would bear more than he lifts */
      const weak = !hem && plans.length && need <= crew.length;
      return { n: 0, need, plans, hemmed: hem, words: label + ', ' + Math.round(t.m) + ' kg: ' + (need > GP.most ? 'more than ' + GP.most + ' men can lift (it wants ' + need + ' men\'s strength)' : need > crew.length ? 'it wants ' + need + ' men' : hem ? 'no room round it for the men it wants, as it lies' : weak ? 'too heavy for the men who can take hold of it' : 'no hold on it for the men it wants') };
    }
    const how      = { hand: 'in one hand at his side', arms: 'in his arms' + (best.blind ? ', blind over it' : ''), shoulder: 'on his shoulder', ends: best.n === 2 ? 'two men, one at each end' : 'one at each end and one at its side', round: 'four men, one to each face', pairs: best.n + ' men facing across it', staggered: best.n + ' men along it, either side' };
    best.words = label + ', ' + (t.m < 0.995 ? Math.round(t.m * 1000) + ' g' : (t.m < 9.95 ? t.m.toFixed(1) : Math.round(t.m)) + ' kg') + ': ' + how[best.mode] + (best.n > 1 ? ' (' + best.stations.map((q     ) => Math.round(q.share) + ' kg').join(', ') + ')' : '') + (best.struggle ? ', a struggle' : '');
    best.plans = plans;
    best.at = t.id;
    if (best.n === 1) GP.stats.solo++;
    return best;
  };

  /* ---- one man: handle.ts's lift, carry and put, at the plan's holds --------------------------------------------------- */

  /* how a thing with a plan is carried (handle.ts modeOf): one hand, the shoulder, his arms, a team's place */
  HB.planMode = function (t     )      {
    const pl = t.plan;
    if (!pl || !pl.n) return null;
    if (pl.n > 1) return { key: 'team', R: 'ground', L: 'ground', two: true };
    if (pl.mode === 'hand') return { key: 'hand', R: 'hangT', L: 'side', two: false };
    if (pl.mode === 'shoulder') return { key: 'shoulder', R: 'shoulderT', L: 'side', two: false };
    return { key: 'arms', R: 'ground', L: 'ground', two: true };
  };
  /* can he alone carry it (handle.ts canLift): his own plan for it, made from where he is */
  HB.planSolo = function (sim     , u     , t     )          {
    if (!GP.on || t.team) return false;
    /* his last look at it holds while neither he nor it has moved half a metre */
    const q = t.plan;
    if (q && q.by === u.id && Math.hypot(u.x - q.fx, u.y - q.fy) < 0.5 && Math.hypot(t.px - q.tx, t.py - q.ty) < 0.05) return q.n === 1;
    const pl = S.carryPlan(sim, t, [u], { x: u.x, y: u.y });
    pl.by = u.id; pl.fx = u.x; pl.fy = u.y; pl.tx = t.px; pl.ty = t.py;
    t.plan = pl;
    return pl.n === 1;
  };
  /* where he stands to take it up (handle.ts haulStep): his plan's place, in the world; one hand or the shoulder: beside
     its middle on his side. -> {x, y, f (his facing)} */
  HB.planStand = function (sim     , u     , t     )      {
    if (!t.plan || t.plan.by !== u.id || t.plan.n !== 1) { if (!HB.planSolo(sim, u, t)) return null; }
    const st = t.plan.stations[0], R = t.R;
    let sx = st.stand[0], sy = st.stand[1];
    if (!st.o[0] && !st.o[1]) {
      const dx = u.x - t.px, dy = u.y - t.py, lx = R[0] * dx + R[3] * dy, ly = R[1] * dx + R[4] * dy, l = Math.hypot(lx, ly) || 1;
      const o = [lx / l, ly / l], d = reachOut(t, o) + 0.35;
      sx = o[0] * d; sy = o[1] * d;
    }
    const l0 = Math.hypot(sx, sy) || 1, w = freeOut(sim, t.px + R[0] * sx + R[1] * sy, t.py + R[3] * sx + R[4] * sy, (R[0] * sx + R[1] * sy) / l0, (R[3] * sx + R[4] * sy) / l0);
    return { x: w[0], y: w[1], f: DM.atan2(t.py - w[1], t.px - w[0]) };
  };
  /* a place a man can stand: from (x, y) out along (ox, oy) by tenths of a metre, and a little either way, until nothing is
     in the way of his body (the thing itself lies in the battle's boxes until it is taken up, a box a little larger than
     it); a metre out at most, then as it was */
  function freeOut(sim     , x        , y        , ox        , oy        )           {
    if (!sim || !sim.blocked) return [x, y];
    for (let d = 0; d <= 1.0001; d += 0.1) for (const a of [0, 0.35, -0.35]) {
      const c = DM.cos(a), s = DM.sin(a), dx = ox * c - oy * s, dy = ox * s + oy * c, px = x + dx * d, py = y + dy * d;
      if (!sim.blocked(px, py, 0.25)) return [px, py];
      if (d === 0) break;
    }
    return [x, y];
  }
  GP.freeOut = freeOut;
  /* where his hands hold it as he carries it alone, and its turn (handle.ts carryAt): the plan's grips brought to where
     his hands are, its middle wherever that puts it. In his arms, the side his plan holds it from turned to him, its near
     face at his chest; one hand, its long way along his walk and clear of his leg; the shoulder, its middle on his right
     shoulder. */
  HB.planAt = function (sim     , u     , t     , mode        , T     )      {
    const pl = t.plan;
    if (!pl || pl.n !== 1 || pl.by !== u.id) return null;
    const st = pl.stations[0], a = u.angle || 0, ca = DM.cos(a), sa = DM.sin(a), rx = -sa, ry = ca;
    const b = sim.bodyOf ? sim.bodyOf(u) : null, k = b && b.stature ? b.stature / 1.75 : 1, ph = u._ph != null ? clamp(u._ph, 0.4, 1) : 1;
    const g = HB.footOf(sim, u), gm = meanOf(st.grips);
    const yaw0 = DM.atan2(t.R[3], t.R[0]);
    let yaw        , hx        , hy        , hz        ;
    if (pl.mode === 'arms') {
      yaw = a + Math.PI - DM.atan2(st.o[1], st.o[0]);
      const near = reachOut(t, st.o), e = gm[0] * st.o[0] + gm[1] * st.o[1], D = GP.arms.chest + near - e;
      hx = u.x + ca * D; hy = u.y + sa * D; hz = g + GP.armsAt * k * ph;
    } else {
      /* its long way along his walk, the nearer way round */
      let lx = 0, ly = 0;
      const pts = t.pts, n = pts.length / 3;
      let ex0 = Infinity, ex1 = -Infinity, ey0 = Infinity, ey1 = -Infinity, ez0 = Infinity;
      for (let i = 0; i < n; i++) { const x = pts[3 * i], y = pts[3 * i + 1], z = pts[3 * i + 2]; if (x < ex0) ex0 = x; if (x > ex1) ex1 = x; if (y < ey0) ey0 = y; if (y > ey1) ey1 = y; if (z < ez0) ez0 = z; }
      const alongX = ex1 - ex0 >= ey1 - ey0;
      yaw = alongX ? a : a - Math.PI / 2;
      let dd = yaw - yaw0; while (dd > Math.PI) dd -= 2 * Math.PI; while (dd < -Math.PI) dd += 2 * Math.PI;
      if (abs(dd) > Math.PI / 2) yaw += Math.PI;
      if (pl.mode === 'hand') {
        const half = alongX ? Math.max(abs(ey0), abs(ey1)) : Math.max(abs(ex0), abs(ex1)), side = Math.max(0.27, 0.13 + half + 0.03);
        hx = u.x + ca * 0.04 + rx * side; hy = u.y + sa * 0.04 + ry * side; hz = g + 0.7 * k * ph;
      } else {
        /* the shoulder: its underside on his right shoulder; the hand's grip is where his hand rests on it */
        const sx = u.x + ca * 0.02 + rx * 0.17, sy = u.y + sa * 0.02 + ry * 0.17;
        T.x = sx; T.y = sy; T.z = g + 1.47 * k * ph - ez0; T.yaw = yaw; T.level = true; T.n = null;
        return T;
      }
      lx = 0; ly = 0;
    }
    const cy = DM.cos(yaw), sy2 = DM.sin(yaw);
    T.x = hx - (cy * gm[0] - sy2 * gm[1]); T.y = hy - (sy2 * gm[0] + cy * gm[1]); T.z = hz - gm[2];
    T.yaw = yaw; T.level = true; T.n = null;
    return T;
  };

  /* ---- where his hands are on it (the drawing: gl-world.ts groundAt, through S.thingGripAt) ------------------------------ */

  /* the battle's point of p (its own frame, from its middle) on t, now or at a drawn pose {p, R} */
  function worldOf(t     , p          , pose      )           {
    const R = pose ? pose.R : t.R, c = pose ? pose.p : [t.px, t.py, t.pz];
    return [c[0] + R[0] * p[0] + R[1] * p[1] + R[2] * p[2], c[1] + R[3] * p[0] + R[4] * p[1] + R[5] * p[2], c[2] + R[6] * p[0] + R[7] * p[1] + R[8] * p[2]];
  }
  GP.worldOf = worldOf;
  /* the station of the man at (ux, uy): a team's man nearest there, else the one man's */
  function stationFor(t     , ux        , uy        )      {
    const pl = t.plan;
    if (!pl || !pl.n) return null;
    if (t.team) {
      let best      = null, bd = Infinity;
      for (const m of t.team) { const d = (m.u.x - ux) ** 2 + (m.u.y - uy) ** 2; if (d < bd) { bd = d; best = m; } }
      return best ? pl.stations[best.st] : null;
    }
    return pl.stations[0];
  }
  const baseGrip = S.thingGripAt;
  S.thingGripAt = function (t     , side        , ux        , uy        , facing        , pose      )      {
    if (!t || !t.plan || !(t.kind === 'hull' || t.K.carry === 'plan')) return baseGrip ? baseGrip.apply(this, arguments) : null;
    const st = stationFor(t, ux, uy);
    if (!st) return null;
    if (st.grips.length === 1) { if (side === 'L') return null; const w = worldOf(t, st.grips[0], pose); return { x: w[0], y: w[1], z: w[2] }; }
    const a = worldOf(t, st.grips[0], pose), b = worldOf(t, st.grips[1], pose);
    const rx = -DM.sin(facing), ry = DM.cos(facing), da = (a[0] - ux) * rx + (a[1] - uy) * ry, db = (b[0] - ux) * rx + (b[1] - uy) * ry;
    const w = side === 'L' ? (da >= db ? b : a) : (da >= db ? a : b);
    return { x: w[0], y: w[1], z: w[2] };
  };
  /* gl-world.ts asks the throw's grips whether a kind has its own (throwing.ts TB.grips): a hull has, by its plan */
  /* (its grips there are from the middle of its box, which a hull's middle is not: given back as throwing.ts reads them) */
  if (S.throwModel && S.throwModel.grips) S.throwModel.grips.hull = (t     ) => (t.plan && t.plan.n ? t.plan.stations[0].grips.map((g          ) => [g[0], g[1], g[2] + (t.cz - t.h / 2)]) : []);

  /* ---- a team to it ----------------------------------------------------------------------------------------------------- */

  const JOBS = new WeakMap();
  const jobsOf = (sim     )        => { let L = JOBS.get(sim); if (!L) { L = []; JOBS.set(sim, L); } return L; };
  GP.jobsOf = jobsOf;
  /* the place of man m in the frame F {x, y, yaw} (the battle's) */
  function standIn(J     , m     , F     )           {
    const s = J.plan.stations[m.st].stand, c = DM.cos(F.yaw), sn = DM.sin(F.yaw);
    return [F.x + c * s[0] - sn * s[1], F.y + sn * s[0] + c * s[1]];
  }
  const yawOf = (t     ) => DM.atan2(t.R[3], t.R[0]);
  const MEN           = [];
  /* is the team's thing clear at frame (x, y, yaw): each of its level points free of the battle's boxes, and each man's
     place free for his body */
  GP.standIn = standIn;
  function clearAt(sim     , J     , x        , y        , yaw        )          {
    if (!sim.blocked) return true;
    const t = J.t, p = t.pts, n = p.length / 3, c = DM.cos(yaw), s = DM.sin(yaw), R = t.R;
    /* the other things lying near (a thing not yet settled is not in the battle's boxes, and one that is may be low enough
       to carry it over: each of its points is tried against their boxes at the height it is carried) */
    const near        = [];
    for (const o of sim.things || []) if (o !== t && !o.held && !o.team && Math.hypot(o.px - x, o.py - y) < o.rad + t.rad + 0.2) near.push(o);
    /* and the men in its way who are not carrying it: it is not walked into a man standing there (they go round him, or
       wait while he moves) */
    const others        = [];
    if (sim.menNear) { const ids = sim.menNear(x, y, t.rad + 0.6, MEN); for (const i of ids) { const w = sim.units[i]; if (w && w.alive && !w.editorRemoved && !w.vehicle && !J.men.some((m     ) => m.u === w)) others.push(w); } }
    /* (Armed by hand 7.254) the battle's boxes are flat, and a thing lying at rest is one of them: a point over one that lies
       lower than the load is carried is not stopped by it (its own box is tried at the height it is carried, below). A
       Sidewinder lifted off the trolley stood over its twin lying beside it, and could not be carried away from it. */
    const overLow = (wx        , wy        , wz        ) => {
      for (const o of near) {
        const B = o.box, Q = o.R, dx = wx - o.px, dy = wy - o.py, dz = wz - o.pz;
        const lx = Q[0] * dx + Q[3] * dy + Q[6] * dz - B[3], ly = Q[1] * dx + Q[4] * dy + Q[7] * dz - B[4], lz = Q[2] * dx + Q[5] * dy + Q[8] * dz - B[5];
        if (abs(lx) < B[0] + 0.05 && abs(ly) < B[1] + 0.05 && lz >= B[2] + 0.05) return true;
      }
      return false;
    };
    for (let i = 0; i < n; i++) {
      const px = p[3 * i], py = p[3 * i + 1], pz = p[3 * i + 2], wx = x + c * px - s * py, wy = y + s * px + c * py;
      if (sim.blocked(wx, wy, 0.05) && !(near.length && overLow(wx, wy, t.pz + R[6] * px + R[7] * py + R[8] * pz))) return false;
      for (const w of others) if ((wx - w.x) * (wx - w.x) + (wy - w.y) * (wy - w.y) < 0.4 * 0.4) return false;
      if (near.length) {
        const wz = t.pz + R[6] * px + R[7] * py + R[8] * pz;
        for (const o of near) {
          const B = o.box, Q = o.R, dx = wx - o.px, dy = wy - o.py, dz = wz - o.pz;
          const lx = Q[0] * dx + Q[3] * dy + Q[6] * dz - B[3], ly = Q[1] * dx + Q[4] * dy + Q[7] * dz - B[4], lz = Q[2] * dx + Q[5] * dy + Q[8] * dz - B[5];
          if (abs(lx) < B[0] + 0.05 && abs(ly) < B[1] + 0.05 && abs(lz) < B[2] + 0.05) return false;
        }
      }
    }
    for (const m of J.men) { const st = J.plan.stations[m.st].stand; if (sim.blocked(x + c * st[0] - s * st[1], y + s * st[0] + c * st[1], 0.25)) return false; }
    return true;
  }
  /* Men carry t to a place (to: {x, y, z?: its middle's height there, yaw?, within?, why?, then?(sim, t, J)}), each at
     his place by the plan (made for these men if none is given): to their places, hands on together, up on the call, the
     carry at a careful pace that waits for the slowest, turned lengthwise to the way, down together at the place. -> the
     job, or null */
  P.teamCarryTo = function (           men       , t     , to     , pl      , lead      )      {
    if (!GP.on || !HB.on || !TH.on || !t || t.held || t.team || !to || !men || men.length < 2) return null;
    for (const u of men) if (!u || !u.alive || u.carry || u.pairJob || u.teamJob || u.haul || u.hands) return null;
    const P0 = pl || S.carryPlan(this, t, men);
    if (!P0 || !(P0.n >= 2) || P0.n > men.length) return null;
    /* the strongest to the heaviest share (the plan's ranks); among near-equal shares, the nearer man */
    const byStr = men.map((u     ) => ({ u, s: strOf(this, u) })).sort((a     , b     ) => b.s - a.s);
    const crew        = P0.stations.map((s     , i        ) => ({ u: byStr[s.rank != null ? s.rank : i].u, st: i, on: false, from: null, lx: 0, ly: 0, lt: -1, vx: 0, vy: 0, over: 0, sp: null, spAt: 0, pathAt: -1e9, psp: null        }));
    const F0 = { x: t.px, y: t.py, yaw: yawOf(t) };
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < crew.length; i++) for (let j = i + 1; j < crew.length; j++) {
      const A = crew[i], B = crew[j];
      if (abs(P0.stations[A.st].share - P0.stations[B.st].share) > 0.1 * t.m / P0.n) continue;
      const a = standIn({ plan: P0 }, A, F0), b = standIn({ plan: P0 }, B, F0);
      const now = Math.hypot(A.u.x - a[0], A.u.y - a[1]) + Math.hypot(B.u.x - b[0], B.u.y - b[1]);
      const swap = Math.hypot(B.u.x - a[0], B.u.y - a[1]) + Math.hypot(A.u.x - b[0], A.u.y - b[1]);
      if (swap < now - 0.2) { const u0 = A.u; A.u = B.u; B.u = u0; }
    }
    /* (Make way 7.227) the player's man, if he is one of them: the place nearest him is his, whoever had it */
    if (lead) {
      const F1 = { x: t.px, y: t.py, yaw: yawOf(t) }, mine = crew.find((m     ) => m.u === lead);
      let k = -1, bd = Infinity;
      crew.forEach((m     , i        ) => { const a = standIn({ plan: P0 }, m, F1), d = Math.hypot(a[0] - lead.x, a[1] - lead.y); if (d < bd) { bd = d; k = i; } });
      if (k >= 0 && crew[k] !== mine) { if (mine) { const u0 = crew[k].u; crew[k].u = lead; mine.u = u0; } else crew[k].u = lead; }
    }
    /* (Struggle 7.236) how hard it is for them, and their lift the slower for it (the load-velocity line) */
    const strain0 = P0.strain || 0, LS = GP.speed, vOf = (f        ) => 1 - (1 - LS.atBest) * Math.min(f, 0.98);
    const J      = { t, plan: P0, men: crew, phase: 'gather', since: this.time, to, ref: null, best: Infinity, bestAt: this.time, liftAt: 0, lastOn: 0, why: null, player: lead || null,
      strain: strain0, liftT: GP.liftT * Math.max(1, vOf(LS.from) / vOf(strain0)), rests: 0 };
    t.plan = P0; t.team = crew; t.teamJob = J; t.claimed = crew[0].u.id;
    const label = String(t.label || 'it').toLowerCase();
    for (const m of crew) { m.u.teamJob = J; m.u.path = []; m.u.goal = null; m.u.intent = 'To his place at the ' + label; }
    jobsOf(this).push(J);
    GP.stats.teams++;
    return J;
  };
  function endTeam(sim     , J     , why               )       {
    const L = jobsOf(sim), i = L.indexOf(J);
    if (i >= 0) L.splice(i, 1);
    const t = J.t;
    for (const m of J.men) {
      const u = m.u;
      if (u.teamJob === J) u.teamJob = null;
      if (m.on) teamLetGo(sim, u, t, why);
    }
    t.team = null; t.teamJob = null; t.held = null;
    if (t.claimed === J.men[0].u.id) t.claimed = null;
    t.still = 0; t.asleep = false;
  }
  /* one man's hands off it: the rest have it still, or it is down */
  function teamLetGo(sim     , u     , t     , why               , v           )       {
    const J = t.teamJob, m = J ? J.men.find((q     ) => q.u === u) : null;
    if (m) m.on = false;
    /* (Struggle 7.236) his hold torn from him, he cries out; a load he strained under set down, he lets his breath go */
    if (m && u && sim.effortVoice) { if (why && /torn/.test(why)) sim.effortVoice(u, 'yelp', 0.8); else if (m.hard && !why) sim.effortVoice(u, 'breath', 0.7); }
    /* (things.ts menFor) his hands leave it where his body is: not driven out through him as he steps back */
    if (u) { if (!t.leftBy || sim.time > t.leftUntil) t.leftBy = []; if (t.leftBy.indexOf(u) < 0) t.leftBy.push(u); t.leftUntil = sim.time + HB.leftFor; }
    if (u && u.carry && u.carry.t === t) { u.carry = null; u.carryKg = 0; u.strainNow = 0; }
    if (why && u) u.intent = why;
    if (!J || !J.men.some((q     ) => q.on)) { t.held = null; t.still = 0; t.asleep = false; if (t.holdT) t.holdT.t = -1; if (v) { t.vx = v[0]; t.vy = v[1]; t.vz = v[2]; } }
    else if (t.held === u) t.held = J.men.find((q     ) => q.on).u;
  }
  HB.teamLetGo = teamLetGo;
  /* his own pace from where he has been (handle.ts paceOf: what moved him moved his hands) */
  function paceOf(sim     , m     )           {
    const u = m.u;
    if (m.lt !== sim.time) {
      const dv = m.lt >= 0 ? sim.time - m.lt : 0;
      if (dv > 1e-4) { m.vx = (u.x - m.lx) / dv; m.vy = (u.y - m.ly) / dv; if (m.vx * m.vx + m.vy * m.vy > 64) { m.vx = 0; m.vy = 0; } }
      m.lx = u.x; m.ly = u.y; m.lt = sim.time;
    }
    return [m.vx, m.vy];
  }
  const minJerk = (k        ) => { const c = clamp(k, 0, 1); return c * c * c * (10 - 15 * c + 6 * c * c); };
  /* (On the call 7.235) A TEAM LIFTS AND SETS DOWN ON A CALL, each man as he hears it. The one who leads calls UP when every
     man has hold, and DOWN at the place (the drill's way of saying it: sim.cqbCall, heard or not by its level where each man
     stands); each man moves when he hears it, after his own reaction (0.2 to 0.5 s: a man's own, EST, the same for him
     every time); one who does not hear it goes when he feels it go (the load tilting as the others lift or lower it), or a
     moment on by his own judgement. So they are together, near enough, as men are; and a man who missed the call can still
     be a beat behind, and a heavy box let go out of step can still tip over (the four men who set down a 110 kg steel box
     each on his own time toppled it onto a fifth: that can happen still, but now as men make it happen). */
  function reactOf(u     )         {
    let h = 7;
    const id = String(u.id);
    for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
    /* mixed well (men numbered one after another hashed a thousandth apart, and every man reacted as one) */
    h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h ^= h >>> 16;
    return 0.2 + 0.3 * (((h >>> 0) % 1000) / 1000);
  }
  /* the one who calls: the player's man, or the first of them who still has hold */
  function callerOf(J     )      {
    if (J.player && J.men.some((m     ) => m.u === J.player && m.on)) return J.player;
    const m = J.men.find((q     ) => q.on && q.u.alive && !q.u.incapacitated);
    return m ? m.u : J.men[0].u;
  }
  /* DOWN: called, and each man to lower as he hears it (teamStep 'putting') */
  function callDown(sim     , J     , why         )       {
    J.phase = 'putting'; J.since = sim.time; J.downCall = sim.time; J.caller = callerOf(J);
    if (why) J.why = why;
    for (const m of J.men) { m.u.path = []; m.downAt = null; m.downDone = false; m.zDown = null; }
    if (sim.cqbCall) sim.cqbCall(J.caller, 'DOWN', { effort: 'loud' });
  }
  /* when he moves on a call made at t0: heard (and his reaction), or felt (it tilting), or a moment on by himself */
  function onCall(sim     , J     , m     , word        , t0        )                {
    if (m.u === J.caller) return t0 + 0.3;
    const h = sim.cqbHeard ? sim.cqbHeard(m.u, [word], t0 - 0.05) : null;
    if (h) return Math.max(sim.time, h.t) + reactOf(m.u);
    const tilt = Math.acos(clamp(J.t.R[8], -1, 1));
    if (tilt > 0.1 || sim.time > t0 + 1.5) return sim.time + reactOf(m.u);
    return null;
  }
  GP.reactOf = reactOf;
  /* (Struggle 7.236) THE WORK'S VOICE: an effort past his own line (cry.ts P.effortLine) is heard. His lift: his share over
     his best lift now, a grunt as it goes, or a groan held through it if their lift grinds (half again as long as an easy
     one). Under it: breath blown hard at each breath he takes (his breaths a minute by the body's own law, body.ts
     S.breathRate) while he strains past his line or breathes as hard as heavy work makes a man (26 a minute: EST); a groan
     when his hold is going (within a quarter of the margin he calls a rest at). Resting, the breath while it is hard. */
  /* (Alone 7.254) the rule is handle.ts's (HB.voiceLift, HB.voiceWork), one for a man alone or in a team */
  function liftOf(u     )         { return HB.liftNow(u, HB.pair.share, u.carry && u.carry.str || 1); }
  function voiceLift(sim     , J     , m     )       {
    HB.voiceLift(sim, m.u, J.plan.stations[m.st].share * G / Math.max(1, liftOf(m.u)), J.liftT / GP.liftT, m);
  }
  function voiceWork(sim     , J     , m     )       { HB.voiceWork(sim, m.u, m, J.phase === 'carry'); }
  function stepShare(h     , ph        , now        )         {
    const s = h && h.steps ? h.steps.find((x     ) => x.ph === ph) : null;
    if (!s || !(s.t1 > s.t0)) return -1;
    return minJerk((now - s.t0) / (s.t1 - s.t0));
  }
  /* (Struggle 7.236) A HOLD KEPT UP SPENDS ITSELF (Rohmert): (Alone 7.254) handle.ts's law now, one for a man's hold alone or
     in a team; it comes back with the hands free in handle.ts's system 'holds' */
  const holdTire = HB.holdTire;
  GP.holdTire = holdTire; GP.holdsBack = (sim     , dt        ) => HB.holdsBack(sim, dt);
  /* THE TEAM HOLD, every substep of the things' step: each man's hands a spring and a damper at his own place on it (the
     middle of his two holds) toward where his hands are (out from him toward it, within his reach, at the height the team
     carries it), stiff by his own share of its weight and bearing that share; past what his arms bear, torn from his hands.
     Up on the call: from where it lay to the carry over the lift, from the moment the last man has hold. Down together over
     the lowering. Its turn held level by their hands together, and its heading to their frame's. */
  function teamHold(sim     , t     , h        )       {
    const J = t.teamJob;
    if (!J) return;
    const H0 = HB.hold, w = 2 * Math.PI * H0.f, pl = J.plan, R = t.R;
    let gzm = 0;
    for (const m of J.men) gzm += meanOf(pl.stations[m.st].acts || pl.stations[m.st].grips)[2] / J.men.length;
    const allOn = J.men.every((m     ) => m.on);
    /* (On the call 7.235) each man's own lift, from when he heard UP (and his own reaction), or felt it go up */
    const upOf = (m     ) => (allOn && m.upAt != null ? minJerk((sim.time - m.upAt) / (J.liftT || GP.liftT)) : 0);
    for (const m of J.men) {
      if (!m.on) continue;
      const u = m.u, C = u.carry;
      if (!(u.alive || u.inBed) || !C || C.t !== t) { teamLetGo(sim, u, t, null); continue; }
      const st = pl.stations[m.st], g = meanOf(st.acts || st.grips), s = Math.max(1, st.share);
      const gp = worldOf(t, g);
      const k = s * w * w, c = 2 * H0.zeta * s * w;
      const b = sim.bodyOf ? sim.bodyOf(u) : null, kk = b && b.stature ? b.stature / 1.75 : 1;
      const ddx = gp[0] - u.x, ddy = gp[1] - u.y, dd = Math.hypot(ddx, ddy) || 1, rr = clamp(dd, 0.25, 0.62);
      const foot = HB.footOf(sim, u);
      let Tx = u.x + ddx / dd * rr, Ty = u.y + ddy / dd * rr, Tz = foot + GP.lowAt * kk + (g[2] - gzm);
      const hh = u.hands, f0 = C.from;
      const up = upOf(m);
      if ((J.phase === 'gather' || J.phase === 'lifting') && up <= 0) {
        /* holding, not yet lifting: his end goes where the others take it (on the ground, or up with them if they lift
           first), his hands with it, and his own lift will start from there (pinned where he took hold, his hands held his
           end to the ground while the man who heard the call first lifted his own, and that man's grip was torn away) */
        C.from = gp.slice();
        const gv0 = TH.api.velAt(t, gp[0], gp[1], gp[2]);
        TH.api.addAt(t, gp[0], gp[1], gp[2], -c * 0.3 * gv0[0], -c * 0.3 * gv0[1], 0);
        m.over = 0;
        continue;
      }
      if (J.phase === 'gather' || J.phase === 'lifting') {
        /* up as he heard it, from where his end was when he began */
        if (f0) { Tx = f0[0] + (Tx - f0[0]) * up; Ty = f0[1] + (Ty - f0[1]) * up; Tz = f0[2] + (Tz - f0[2]) * up; }
      } else if (J.phase === 'putting' && !(hh && hh.act === 'putTeam')) {
        /* (Struggle 7.236) DOWN called, his own lowering not yet begun: he holds his end where it was at the call, never up to
           the carry's height first (a lift given up was hauled 0.63 m up to be set down) */
        if (m.zDown == null) m.zDown = gp[2];
        Tz = Math.min(Tz, m.zDown);
      } else if (hh && hh.act === 'putTeam') {
        if (m.zDown == null) m.zDown = gp[2];
        Tz = Math.min(Tz, m.zDown);
        const to = J.to, zc = to.z != null ? to.z : (sim.heightAt ? sim.heightAt(t.px, t.py) : 0) + (t.cz != null ? t.cz : t.h / 2);
        const s1 = stepShare(hh, 'lower', sim.time), gz = zc + g[2] + 0.01;
        if (s1 >= 0) Tz = Tz + (gz - Tz) * s1;
        if (hh.steps.find((x     ) => x.ph === 'set' && sim.time >= x.t0)) Tz = gz;
      }
      let dx = Tx - gp[0], dy = Ty - gp[1], dz = Tz - gp[2];
      const gd = Math.hypot(dx, dy, dz);
      if (gd > H0.gap) { const q = H0.gap / gd; dx *= q; dy *= q; dz *= q; }
      const gv = TH.api.velAt(t, gp[0], gp[1], gp[2]), pv = paceOf(sim, m);
      /* his share's weight taken up on the call, over the first third of the lift, not the moment his hands close: the first
         of five men to take hold of a steel angle heaved his 26 kg at once, the angle kicked up at his corner and swung into
         the next man's ankle */
      const bear = J.phase === 'gather' || J.phase === 'lifting' ? clamp(up * 3, 0, 1) : 1;
      let fx = k * dx + c * (pv[0] - gv[0]), fy = k * dy + c * (pv[1] - gv[1]), fz = k * dz - c * gv[2] + s * TH.g * bear;
      /* (Struggle 7.236) what he can give: getting it up, his best lift (less as the whole of him tires, effort.ts's fatigue:
         EST a third off at its end); bearing it, his hold (its caps by his strength), less as the hold is spent */
      const str0 = C.str || 1, liftMost = HB.liftNow(u, HB.pair.share, str0);
      const holdMost = holdTire(sim, u, s * TH.g, (st.cap || H0.most) * str0, h);
      /* and what his hands give against a jolt (their most, as before) falls as the hold is spent, to his share when it is all
         spent: a hold kept to the end gives way under its own load */
      const up0 = J.phase === 'gather' || J.phase === 'lifting', peak = H0.most * str0;
      const peakNow = peak * (1 - (1 - Math.min(1, s * TH.g / peak)) * Math.min(1, u.holdSpent || 0));
      const F = Math.hypot(fx, fy, fz), most = up0 ? Math.min(peakNow, liftMost) : peakNow;
      u.strainNow = s * TH.g / Math.max(1, Math.min(up0 ? liftMost : liftMost * GP.bear, holdMost));
      m.left = holdMost / Math.max(1, s * TH.g);
      /* (On the call 7.235) lifting or setting it down, more than he can exert he strains: his hands give no more than his most,
         and his end comes up (or goes down) the slower; the grip is torn only when it is pulled from him in the carry (the man
         who heard UP first lifted his end of a 125 kg log alone for half a second, and his grip was torn away) */
      const lifting = J.phase === 'gather' || J.phase === 'lifting' || J.phase === 'putting';
      if (F > most && lifting) { const q = most / F; fx *= q; fy *= q; fz *= q; m.over = 0; }
      C.fhx = fx; C.fhy = fy;
      if (!lifting && F > most && !(hh && hh.act === 'putTeam')) { m.over += h; if (m.over > H0.tear) { GP.stats.torn++; HB.stats.drops++; teamLetGo(sim, u, t, 'His hold is torn from him'); continue; } } else if (!lifting) m.over = 0;
      TH.api.addAt(t, gp[0], gp[1], gp[2], fx, fy, fz);
      /* (Braced 7.254) his lean: the moment about his feet of what his hands hold up at his place on it (handle.ts leanStep;
         his hands give within their reach, so his place stays where the load is and his body leans from it) */
      if (fz > 0) {
        const fa = u.angle || 0, ca = DM.cos(fa), sa = DM.sin(fa), dx = gp[0] - u.x, dy = gp[1] - u.y;
        u._lf = fz * (dx * ca + dy * sa); u._ls = fz * (dx * sa - dy * ca); u._lmT = sim.time;
        if (HB.leaningOf) HB.leaningOf(sim).add(u);
      }
    }
    if (!J.men.some((m     ) => m.on)) return;
    /* LEVEL ACROSS THEM, AND HEADED THEIR WAY. Men all on one line hold it from turning about that line with their hands'
       couples: a turn spring about the line, back to level across it. Along the line its tilt is what their hands' heights
       make it (two men carrying a pipe up a slope carry it sloped; held level along it too, the spring fought the men and
       moved the load onto the man uphill until it was torn from him). Men round it hold every turn with their places, and
       none is added. Its heading is turned to their frame's. All on its own weight about each of its own axes (2 Hz, 0.8
       of critical, half of it): not one mean, for a thin pipe's roll about its length is a thousandth of its turn end over
       end, and a damper set by the mean threw it round at 80 turns a second within a step of its lift. */
    const wn = 2 * Math.PI * H0.fr, zr = H0.zr, I3 = [t.Ix, t.Iy, t.Iz];
    let ez = 0;
    if (J.ref) { let e = J.ref.yaw - yawOf(t); while (e > Math.PI) e -= 2 * Math.PI; while (e < -Math.PI) e += 2 * Math.PI; ez = 0.3 * e; }
    let ex = 0, ey = 0;
    if (pl.line) {
      let lx = R[0] * pl.line[0] + R[1] * pl.line[1], ly = R[3] * pl.line[0] + R[4] * pl.line[1];
      const ll = Math.hypot(lx, ly) || 1; lx /= ll; ly /= ll;
      const d = R[5] * lx - R[2] * ly; ex = d * lx; ey = d * ly;
    }
    const tb = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      /* (its turn rate is kept in its own axes, things.ts: the error is the world's, brought to its own) */
      const ek = R[k] * ex + R[3 + k] * ey + R[6 + k] * ez, wk = k === 0 ? t.wx : k === 1 ? t.wy : t.wz;
      tb[k] = I3[k] * (wn * wn * ek - 2 * zr * wn * wk) * 0.5;
    }
    t.tx += R[0] * tb[0] + R[1] * tb[1] + R[2] * tb[2]; t.ty += R[3] * tb[0] + R[4] * tb[1] + R[5] * tb[2]; t.tz += R[6] * tb[0] + R[7] * tb[1] + R[8] * tb[2];
  }
  HB.teamHold = teamHold;
  /* his hands to his place on it: the bend or the kneel by how low it is, both hands to his holds, the grip, and his hands
     held there until the call (arg.at: the moment the team lifts; the lift itself over GP.liftT) */
  function planLiftTeam(sim     , u     , m     , arg     , A     )               {
    const t = arg.thing, J = t && t.teamJob;
    if (!t || !J || u.carry) return null;
    const st = J.plan.stations[arg.st], steps        = [], [r, l, gun] = A.lead(u, m, steps);
    let low0 = Infinity;
    for (const g of st.grips) low0 = Math.min(low0, worldOf(t, g)[2]);
    const rise = low0 - HB.footOf(sim, u), low = rise < 0.35 ? 1 : rise < 0.85 ? 0.5 : 0;
    if (low > 0) steps.push(A.kstep('stoop', A.bodyT(u, m, low >= 1 ? 'kneel' : 'bend'), [r, r], [l, l], [gun, gun], { body: true, stoop0: 0, stoop: low }));
    const item = { kind: 'thing', id: t.id, kg: st.share, n: 1, two: st.grips.length > 1 };
    const L2 = st.grips.length > 1 ? 'ground' : l;
    const g = A.motor2(m, r, 'ground', A.T().ground);
    steps.push(A.kstep('reach', g.T, [r, 'ground'], [l, L2], [gun, gun], { look: true, stoop0: low, stoop: low }));
    steps.push(A.kstep('grip', HM.grasp + g.n * HM.correct, ['ground', 'ground'], [L2, L2], [gun, gun], { look: true, n: g.n, e: g.e, item, stoop0: low, stoop: low, fx: 'teamGrip' }));
    let T0 = 0;
    for (const s of steps) T0 += s.T != null ? s.T : 0;
    steps.push(A.kstep('hold', Math.max(0.05, (arg.at || 0) - sim.time - T0), ['ground', 'ground'], [L2, L2], [gun, gun], { item, stoop0: low, stoop: low }));
    steps.push(A.kstep('lift', GP.liftT + (low > 0 ? 0.25 : 0), ['ground', 'ground'], [L2, L2], [gun, gun], { item, stoop0: low, stoop: 0 }));
    return steps;
  }
  /* down together: lowered over GP.lowerT (the same for every man, so it goes down level), let go, up again */
  function planPutTeam(sim     , u     , m     , arg     , A     )               {
    const C = u.carry;
    if (!C || C.mode !== 'team') return null;
    const t = C.t, J = t.teamJob, st = J ? J.plan.stations[C.st] : null;
    if (!st) return null;
    const steps        = [], gun = A.held(u).long === 'hand' ? 'hold' : A.held(u).long, item = { kind: 'thing', id: t.id, kg: st.share, n: 1, two: st.grips.length > 1 };
    const L2 = st.grips.length > 1 ? 'ground' : 'side';
    const zc = J.to && J.to.z != null ? J.to.z : (sim.heightAt ? sim.heightAt(t.px, t.py) : 0) + (t.cz != null ? t.cz : t.h / 2);
    const rise = zc + meanOf(st.acts || st.grips)[2] - HB.footOf(sim, u), low = rise < 0.35 ? 1 : rise < 0.85 ? 0.5 : 0;
    steps.push(A.kstep('lower', GP.lowerT, ['ground', 'ground'], [L2, L2], [gun, gun], { item, stoop0: 0, stoop: low, look: true }));
    steps.push(A.kstep('set', HM.grasp + 0.25, ['ground', 'ground'], [L2, L2], [gun, gun], { item, stoop0: low, stoop: low, look: true, fx: 'teamSet' }));
    steps.push(A.kstep('up', low > 0 ? A.K().rise : 0.15, ['ground', 'side'], [L2, 'side'], [gun, gun], { body: low > 0, stoop0: low, stoop: 0 }));
    A.mount(m, steps, 'side', gun);
    return steps;
  }
  HM.registerAct('liftTeam', planLiftTeam, 'Taking hold of his place');
  HM.registerAct('putTeam', planPutTeam, 'Putting it down together');
  if (HB.mine) { HB.mine.liftTeam = true; HB.mine.putTeam = true; }
  const baseStepEnd = P.kitStepEnd, baseDone = P.kitDone, baseAbort = P.kitAbort;
  P.kitStepEnd = function (           u     , h     , s     ) {
    if (h.act !== 'liftTeam' && h.act !== 'putTeam') return baseStepEnd ? baseStepEnd.apply(this, arguments) : undefined;
    const t = h.arg && h.arg.thing ? h.arg.thing : u.carry && u.carry.t, J = t && t.teamJob;
    if (!t || !J) return;
    if (s.fx === 'teamGrip') {
      const m = J.men.find((q     ) => q.u === u);
      if (!m || m.on || !this.things || this.things.indexOf(t) < 0) return;
      const b = this.bodyOf ? this.bodyOf(u) : null;
      TH.api.wake(this, t);
      if (!t.held) { t.held = u; TH.setAside(this, t); if (this.requestGridRebuild) this.requestGridRebuild(); }
      t.host = null; t.hl = null;
      m.on = true; J.lastOn = this.time;
      const gp = worldOf(t, meanOf(J.plan.stations[m.st].acts || J.plan.stations[m.st].grips));
      u.carry = { t, mode: 'team', st: m.st, from: gp, to: null, since: this.time, str: b && b.strength && b.strength.index || 1, legV: GP.pace * 1.6 };
      u.carryKg = J.plan.stations[m.st].share;
      HB.stats.lifts++;
    } else if (s.fx === 'teamSet') {
      teamLetGo(this, u, t, null);
      HB.stats.puts++;
    }
  };
  P.kitDone = function (           u     , h     ) { if (h.act === 'liftTeam' || h.act === 'putTeam') return; return baseDone ? baseDone.apply(this, arguments) : undefined; };
  P.kitAbort = function (           u     , h     ) {
    if (h.act !== 'liftTeam' && h.act !== 'putTeam') return baseAbort ? baseAbort.apply(this, arguments) : undefined;
    if (u.carry && u.carry.t && u.carry.mode === 'team') { HB.stats.drops++; teamLetGo(this, u, u.carry.t, null); }
  };
  /* the job, once a step: to their places, the call, the carry, down together */
  function teamStep(sim     , J     , dt        )       {
    const t = J.t, label = String(t.label || 'it').toLowerCase(), to = J.to;
    const able = (w     ) => w && w.alive && !w.incapacitated;
    if (J.men.some((m     ) => !able(m.u)) || sim.things.indexOf(t) < 0 || t.broken) { GP.stats.dropped++; endTeam(sim, J, 'It is let fall'); return; }
    const rt = (w     , q     ) => { const r = HB.routeTo(sim, w, q); return r.length ? r : [{ x: q.x, y: q.y }]; };
    if (J.phase === 'gather') {
      const F = { x: t.px, y: t.py, yaw: yawOf(t) };
      let all = true, sum = 0;
      for (const m of J.men) {
        const u = m.u;
        /* his place, out from the thing where nothing is in his way (kept a while: it lies still) */
        if (!m.sp || sim.time - m.spAt > 2) {
          const s0 = standIn(J, m, F), o = J.plan.stations[m.st].o, c = DM.cos(F.yaw), sn = DM.sin(F.yaw);
          m.sp = freeOut(sim, s0[0], s0[1], c * o[0] - sn * o[1], sn * o[0] + c * o[1]); m.spAt = sim.time;
        }
        const sp = m.sp, d = Math.hypot(sp[0] - u.x, sp[1] - u.y);
        sum += d;
        /* (Make way) stepping aside for another load: his way is that for now */
        if (u.makeWay) { all = false; continue; }
        /* the player's man goes to his place himself (within 0.6 m of it, his arms take up the rest) */
        if (u === J.player) { if (d > 0.6) { all = false; u.intent = 'Stand at your place at the ' + label; } continue; }
        if (d > 0.35) {
          all = false; u.posture = 'stand';
          if (!u.path || !u.path.length || sim.time - (m.pathAt || -1e9) > 2) { u.path = rt(u, { x: sp[0], y: sp[1] }); m.pathAt = sim.time; }
        } else {
          u.path = [];
          const gp = worldOf(t, meanOf(J.plan.stations[m.st].grips));
          u.angle = DM.atan2(gp[1] - u.y, gp[0] - u.x);
          u.intent = 'At his place at the ' + label;
        }
      }
      if (sum < J.best - 0.3) { J.best = sum; J.bestAt = sim.time; }
      if (sim.time - J.bestAt > 30) { endTeam(sim, J, 'They cannot all get to it'); return; }
      if (!all) return;
      /* all at their places: hands on, and up on the call */
      J.liftAt = sim.time + 2.4;
      for (const m of J.men) if (!sim.handsStart(m.u, 'liftTeam', { thing: t, st: m.st, at: J.liftAt })) { endTeam(sim, J, 'He cannot take hold of it'); return; }
      J.phase = 'lifting'; J.since = sim.time;
      return;
    }
    if (J.phase === 'lifting') {
      /* UP, when every man has hold and the moment comes; each man's lift from when he hears it */
      if (J.men.every((m     ) => m.on)) {
        if (J.upCall == null && sim.time >= J.liftAt - 0.5) { J.upCall = sim.time; J.z0 = t.pz; J.caller = callerOf(J); for (const m of J.men) m.upAt = null; if (sim.cqbCall) sim.cqbCall(J.caller, 'UP', { effort: 'loud' }); }
        if (J.upCall != null) for (const m of J.men) if (m.upAt == null) m.upAt = onCall(sim, J, m, 'UP', J.upCall);
        /* (Struggle 7.236) each man's lift as it goes, voiced past his line */
        if (sim.effortVoice) for (const m of J.men) if (m.upAt != null && !m.vUp && sim.time >= m.upAt) { m.vUp = true; voiceLift(sim, J, m); }
      }
      if (J.men.some((m     ) => m.u.hands)) return;
      if (J.men.some((m     ) => !m.on)) { endTeam(sim, J, 'They could not lift it together'); return; }
      /* (Struggle 7.236) more than they can get up: not a hand's breadth off the ground two seconds past what their lift takes
         (EST: a man strains at what will not come about that long before he gives it up) */
      const grind = J.z0 != null && t.pz - J.z0 < 0.12;
      if (J.men.some((m     ) => m.upAt == null || sim.time < m.upAt + J.liftT) || grind) {
        const last = Math.max(...J.men.map((m     ) => (m.upAt != null ? m.upAt : sim.time)));
        if (grind && sim.time > last + J.liftT + 2) { J.failed = true; callDown(sim, J, 'they cannot get it up'); }
        return;
      }
      J.phase = 'carry'; J.since = sim.time; J.ref = { x: t.px, y: t.py, yaw: yawOf(t) };
      return;
    }
    if (J.phase === 'carry') {
      /* a man's hold gone: the rest put it down */
      if (J.men.some((m     ) => !m.on)) {
        callDown(sim, J, 'a man lost his hold');
        return;
      }
      /* (Struggle 7.236) a man's hold going: down here on the call, their hands rested, and up again (the place it goes is
         kept); not within a couple of metres of it, where they push on */
      if (sim.effortVoice) for (const m of J.men) if (m.on) voiceWork(sim, J, m);
      if (J.men.some((m     ) => m.on && (m.left || 9) < GP.endure.margin) && Math.hypot(t.px - to.x, t.py - to.y) > 2) {
        J.resting = true; J.to0 = J.to; J.to = { x: t.px, y: t.py };
        callDown(sim, J, null       );
        for (const m of J.men) m.u.intent = 'Down for a rest: his hold is going';
        return;
      }
      if (J.player) {
        /* LED BY THE PLAYER: it goes where his hands take it as he walks; their frame is where it is, and each of his mates keeps
           step with his place in it (the old two men's carry: a mate following only what he felt through his arms) */
        const F0 = J.ref, x0 = F0.x, y0 = F0.y;
        J.ref = { x: t.px, y: t.py, yaw: yawOf(t) };
        J.vel = dt > 0 ? [(t.px - x0) / dt, (t.py - y0) / dt] : [0, 0];
        for (const m of J.men) {
          const u = m.u;
          if (u === J.player) continue;
          const sp = standIn(J, m, J.ref), vsx = m.psp ? (sp[0] - m.psp[0]) / dt : 0, vsy = m.psp ? (sp[1] - m.psp[1]) / dt : 0;
          m.psp = sp;
          const dvx = vsx + 1.5 * (sp[0] - u.x), dvy = vsy + 1.5 * (sp[1] - u.y), dv = Math.hypot(dvx, dvy);
          u.posture = 'stand';
          if (dv < 0.04) u.path = []; else { u.path = [{ x: u.x + dvx / dv * 1.5, y: u.y + dvy / dv * 1.5 }]; if (u.carry) u.carry.legV = Math.min(1.2, dv); }
          const gp = worldOf(t, meanOf(J.plan.stations[m.st].grips));
          u.angle = Math.hypot(J.vel[0], J.vel[1]) > 0.2 ? DM.atan2(J.vel[1], J.vel[0]) : DM.atan2(gp[1] - u.y, gp[0] - u.x);
          u.intent = 'Carrying the ' + label + ' with you';
        }
        return;
      }
      const F = J.ref, gx = to.x - F.x, gy = to.y - F.y, gd = Math.hypot(gx, gy);
      /* each man's place in their frame; where something stands on it (a load set down there), the nearest clear ground
         beside it, as when they gathered (left on it, a man could not get to his place and the rest waited for him for good) */
      const spOf = (m     ) => {
        const sp = standIn(J, m, F);
        if (!sim.blocked || !sim.blocked(sp[0], sp[1], 0.25)) return sp;
        const o = J.plan.stations[m.st].o, c = DM.cos(F.yaw), sn = DM.sin(F.yaw);
        return freeOut(sim, sp[0], sp[1], c * o[0] - sn * o[1], sn * o[0] + c * o[1]);
      };
      let lag = 0;
      for (const m of J.men) { const sp = spOf(m); lag = Math.max(lag, Math.hypot(sp[0] - m.u.x, sp[1] - m.u.y)); }
      if (gd < 0.03 && Math.hypot(t.px - to.x, t.py - to.y) < (to.within || 0.3) && lag < GP.lag) {
        callDown(sim, J);
        return;
      }
      /* the frame on toward the place at their pace, slowing for the slowest from a tenth of a metre behind his place, and
         waiting at a quarter (his arms' slack between where he holds it and the end of his reach: further behind, his
         hands pull against the others', and a man slowed to 0.3 m/s on a slope under 42 kg had his end torn from him) */
      /* (Struggle 7.236) their pace by how hard it is for the hardest pressed of them now (his share over what he can give,
         lifting or holding): from half his best, slower, to 0.7 of their pace at his best (EST, shorter steps under a load) */
      let now = 0;
      for (const m of J.men) now = Math.max(now, m.u.strainNow || 0);
      let v = GP.pace * clamp(1.3 - 0.6 * now, 0.5, 1) * clamp((GP.lag - lag) / (GP.lag - 0.1), 0, 1);
      /* SNAGGED: it behind their frame by more than their arms give (it has caught on something they walked past either
         side of: a post between two men), they feel it and stop; held there two seconds, they come back to where it is,
         and the way round is looked for again (walking on, they left a 94 kg angle iron 10 m behind on a post and stood at
         its place holding nothing) */
      const behind = Math.hypot(t.px - F.x, t.py - F.y);
      if (behind > GP.snag) { v = 0; J.snagT = (J.snagT || 0) + dt; if (J.snagT > 2) { F.x = t.px; F.y = t.py; J.snagT = 0; J.head = null; J.snags = (J.snags || 0) + 1; } }
      else J.snagT = 0;
      /* THE WAY ROUND: toward the place, turned aside as little as will do (to a right angle either side) where its outline,
         and each man's place, a stride on would be in what stands in the battle (a wall, a tree, a post, a thing set down
         before it: the battle's own boxes); once turned one way round something, kept to that side until the way ahead is
         clear (turning back and forth, they stood before a crate set down in the row ahead of theirs); none clear: they
         wait */
      if (gd > 0.05 && (!J.head || sim.time - J.headAt > 0.2)) {
        const hx0 = gx / gd, hy0 = gy / gd, look = Math.min(gd, 0.6), sd = J.side || 1;
        J.head = null;
        for (const da of [0, 0.4 * sd, 0.8 * sd, 1.2 * sd, 1.57 * sd, -0.4 * sd, -0.8 * sd, -1.2 * sd, -1.57 * sd]) {
          const c = DM.cos(da), sn = DM.sin(da), dx = hx0 * c - hy0 * sn, dy = hx0 * sn + hy0 * c;
          if (clearAt(sim, J, F.x + dx * look, F.y + dy * look, F.yaw)) { J.head = [dx, dy]; J.side = da === 0 ? J.side : da > 0 ? 1 : -1; if (da === 0) J.side = 0; break; }
        }
        /* (Armed by hand 7.254) the time it has been blocked, as long as it was: looked again every step while there is no way (not
           every 0.2 s), it had counted 0.2 s a step, and gave up 'no way through' after 2.5 s for its 15 */
        const since = J.headAt != null ? Math.min(0.2, sim.time - J.headAt) : 0.2;
        J.headAt = sim.time;
        if (!J.head) J.blockedT = (J.blockedT || 0) + since; else J.blockedT = 0;
      }
      const step = Math.min(gd, v * dt);
      if (gd > 1e-6 && J.head) { F.x += J.head[0] * step; F.y += J.head[1] * step; }
      /* (Make way) its velocity, for the men in its way */
      J.vel = gd > 1e-6 && J.head && dt > 0 ? [J.head[0] * step / dt, J.head[1] * step / dt] : [0, 0];
      if ((J.blockedT || 0) > 15) {
        callDown(sim, J, 'no way through for it');
        return;
      }
      /* turned: lengthwise to the way while far (a long thing, the nearer way round), to the place's own heading near it */
      const ex = Math.max(t.l, t.w), long = ex > 1.4 * Math.min(t.l, t.w);
      let want                = null;
      if (to.yaw != null && gd < 1.5) want = to.yaw;
      else if (long && gd > 1.0) {
        const along = t.l >= t.w ? 0 : Math.PI / 2;
        want = DM.atan2(gy, gx) - along;
        let d0 = want - F.yaw; while (d0 > Math.PI) d0 -= 2 * Math.PI; while (d0 < -Math.PI) d0 += 2 * Math.PI;
        if (abs(d0) > Math.PI / 2) want += Math.PI;
      }
      if (want != null && lag < GP.lag) {
        let d1 = want - F.yaw; while (d1 > Math.PI) d1 -= 2 * Math.PI; while (d1 < -Math.PI) d1 += 2 * Math.PI;
        F.yaw += clamp(d1, -GP.turn * dt, GP.turn * dt);
      }
      const moving = v > 0.05 && gd > 0.05;
      /* each man keeps step with his place: its own speed (a turn takes the outer man faster), and back toward it at 1.5 a
         second of how far he is off it, walked as a way 1.5 m long so that his legs do not brake for its end (sent to his
         place itself, a third of a metre ahead, he braked for it at every step and the team went at his 0.2 m/s) */
      for (const m of J.men) {
        const u = m.u, sp = spOf(m);
        const vsx = m.psp ? (sp[0] - m.psp[0]) / dt : 0, vsy = m.psp ? (sp[1] - m.psp[1]) / dt : 0;
        m.psp = sp;
        const dvx = vsx + 1.5 * (sp[0] - u.x), dvy = vsy + 1.5 * (sp[1] - u.y), dv = Math.hypot(dvx, dvy);
        u.posture = 'stand';
        if (dv < 0.04) u.path = [];
        else {
          /* (Armed by hand 7.254) where that way runs into something standing, to his place itself: the battle's mover would not
             walk him toward a point past a missile lying a metre beyond his place, and the team waited on him for good */
          let wx = u.x + dvx / dv * 1.5, wy = u.y + dvy / dv * 1.5;
          if (sim.blocked && (sim.blocked(wx, wy, 0.25) || sim.blocked((u.x + wx) / 2, (u.y + wy) / 2, 0.25))) { wx = sp[0]; wy = sp[1]; }
          u.path = [{ x: wx, y: wy }]; if (u.carry) u.carry.legV = Math.min(1.0, dv);
        }
        if (moving) u.angle = DM.atan2(gy, gx);
        else { const gp = worldOf(t, meanOf(J.plan.stations[m.st].grips)); u.angle = DM.atan2(gp[1] - u.y, gp[0] - u.x); }
        u.intent = ((u.strainNow || 0) > GP.easy ? 'Straining under the ' : 'Carrying the ') + label + (to.why ? ' ' + to.why : '');
      }
      if (sim.time - J.since > 240) callDown(sim, J, 'too long');
      return;
    }
    if (J.phase === 'rest') {
      if (sim.effortVoice) for (const m of J.men) voiceWork(sim, J, m);
      if (J.men.every((m     ) => (m.u.holdSpent || 0) < GP.endure.rested) || sim.time - J.since > GP.endure.most) {
        J.phase = 'gather'; J.since = sim.time; J.best = Infinity; J.bestAt = sim.time; J.upCall = null; J.downCall = null; J.why = null; J.ref = null; J.z0 = null;
        for (const m of J.men) { m.sp = null; m.upAt = null; m.downAt = null; m.downDone = false; m.psp = null; m.vUp = false; m.u.intent = 'Up again: the ' + label; }
      }
      return;
    }
    if (J.phase === 'putting') {
      /* each man lowers his place as he hears DOWN (or feels it go, or judges it time) */
      if (J.downCall != null) for (const m of J.men) {
        if (!m.on || m.downDone || m.u.hands) continue;
        if (m.downAt == null) m.downAt = onCall(sim, J, m, 'DOWN', J.downCall);
        if (m.downAt != null && sim.time >= m.downAt) { m.downDone = true; sim.handsStart(m.u, 'putTeam', {}); }
      }
      if (J.men.some((m     ) => m.on && !m.downDone)) return;
      if (J.men.some((m     ) => m.u.hands)) return;
      if (J.men.some((m     ) => m.on)) { if (sim.time - J.since > 10) endTeam(sim, J, null); return; }
      /* (Struggle 7.236) down for a rest: they get their breath, then take it up again for where it goes */
      if (J.resting) {
        J.resting = false; J.rests++; J.to = J.to0; J.phase = 'rest'; J.since = sim.time;
        for (const m of J.men) { m.u.path = []; m.u.intent = 'Resting his hands'; }
        return;
      }
      if (J.failed) { for (const m of J.men) m.u.intent = 'They could not get the ' + label + ' up'; endTeam(sim, J, 'They could not get it up'); GP.stats.failed = (GP.stats.failed || 0) + 1; return; }
      const there = Math.hypot(t.px - to.x, t.py - to.y) < (to.within || 0.3) + 0.2;
      if (there && !J.why) GP.stats.carried++;
      endTeam(sim, J, null);
      if (there && to.then) to.then(sim, t, J);
    }
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'teams',
    reads: ['units', 'things'], writes: ['units', 'things'],
    phase: 'end', after: ['things'],
    when: (sim     ) => GP.on && jobsOf(sim).length > 0,
    run(sim     , dt        ) { for (const J of [...jobsOf(sim)]) teamStep(sim, J, dt); },
  });
  /* a man at his place in a team: the job moves him; he looks about him (and his temper's ways with cover, experience.ts,
     which empty a man's path while he waits on covering fire, are not for a man with his hands on a load) */
  const baseThink = P.aiThink;
  if (baseThink) P.aiThink = function (           u     ) {
    if (GP.on && u && u.alive && u.teamJob && !u.possessed) { if (this.perceive) this.perceive(u); return; }
    return baseThink.apply(this, arguments);
  };
  const baseUnit = P.thinkUnit;
  if (baseUnit) P.thinkUnit = function (           u     ) {
    if (GP.on && u && u.alive && u.teamJob && !u.possessed) { if (this.perceive) this.perceive(u); return; }
    return baseUnit.apply(this, arguments);
  };
  /* (a man killed or put down lets go of his place: handle.ts's letGo, through teamLetGo) */

  /* ---- the player's man at a load for more than one (Make way 7.227) ---------------------------------------------------
     E on a thing too heavy for him alone: the nearest free men of his side within 20 m are called to it, as many as its plan
     wants with him among them; each goes to his place, he to the place nearest him; all there, up together on the call; it
     goes where he walks; E again: down together where it is. The two men's carry of before (a heavy crate, a part-full
     drum, a missile) is this with two. */
  function matesFor(sim     , u     , t     )        {
    return sim.units.filter((w     ) => w !== u && w.alive && !w.incapacitated && w.team === u.team && !w.possessed && !w.carry && !w.teamJob && !w.haul && !w.hands && !w.pairJob
      && !w.vehicle && !w.mounted && !w.aboard && !w.inVehicle && !w.editorRemoved && !w.mech && Math.hypot(w.x - t.px, w.y - t.py) < 20)
      .sort((a     , b     ) => Math.hypot(a.x - t.px, a.y - t.py) - Math.hypot(b.x - t.px, b.y - t.py));
  }
  /* the plan with him and the fewest of the nearest who will do: -> {ok, n, words, crew, plan}, or null (his alone) */
  HB.teamFor = function (sim     , u     , t     )      {
    if (!GP.on || !t || t.K.carry === 'gun') return null;
    const mates = matesFor(sim, u, t), tail = (w        ) => w.replace(/^[^:]*: /, '');
    /* (Struggle 7.236) a struggle is the last way: more hands first while there are more near, and of the struggles, the one
       with the most of them */
    let hard      = null;
    for (let k = 1; k <= Math.min(mates.length, GP.most - 1); k++) {
      const crew = [u].concat(mates.slice(0, k)), p = S.carryPlan(sim, t, crew, { x: u.x, y: u.y, lead: true });
      if (p.n >= 2 && p.n <= crew.length) {
        const T = { ok: true, n: p.n, words: tail(p.words), crew: crew.slice(0, p.n), plan: p };
        if (!p.struggle) return T;
        hard = T;
      }
    }
    if (hard) return hard;
    const p = S.carryPlan(sim, t, [u].concat(mates.slice(0, GP.most - 1)));
    if (p.n === 1) return null;
    return { ok: false, n: p.n, words: p.n ? tail(p.words) + '; not enough men near' : tail(p.words) + (mates.length ? '' : '; nobody near to help') };
  };
  P.playerTeamCall = function (           u     , t     )      {
    const T = HB.teamFor(this, u, t);
    if (!T || !T.ok) return { ok: false, words: T ? T.words : '' };
    const J = this.teamCarryTo(T.crew, t, { x: t.px, y: t.py }, T.plan, u);
    if (!J) return { ok: false, words: 'They cannot come to it' };
    return { ok: true, words: (T.n - 1) + (T.n === 2 ? ' man comes' : ' men come') + ' to it: ' + T.words + '. Stand at your place', J };
  };
  P.playerTeamPut = function (           u     )      {
    const J = u && u.teamJob;
    if (!J || J.phase !== 'carry') return { ok: false, words: '' };
    J.to = { x: J.t.px, y: J.t.py };
    callDown(this, J);
    return { ok: true, words: 'Down: on your call' };
  };
  /* (the two men's carry to a place of before, handle.ts pairCarryTo: now a team of the two) */
  P.pairCarryTo = function (           u     , v     , t     , to     )      {
    const p = S.carryPlan(this, t, [u, v]);
    if (!p.n) return null;
    return this.teamCarryTo([u, v], t, to, p);
  };

  /* ---- make way (Make way 7.227) ----------------------------------------------------------------------------------------

     A load on the move (a team's in its carry; a man's in his haul's) sweeps a corridor ahead of it: as wide as the load and
     its carriers and a man's body more, as long as it goes in four seconds. A man standing or walking in that corridor who
     sees it coming (it within 100 degrees of where he faces, his own eye's sweep, and nothing between them: the battle's own
     ray) steps out of it to the nearer side and waits there, facing it, until it has gone by; one who does not see it (his
     back to it) hears the carriers call COMING THROUGH (the drill's own call, cqb-calls.ts: heard or not by its level where he
     stands, over what masks it) and does the same. The carriers call when a man is in their way and has not moved. Without
     it a man walking briskly into a log on another man's shoulder took it in the head, and teams waited on men standing in
     their way. Men carrying, in a team, the player's man, and men under fire do not make way. */
  const WAY      = GP.way = { on: true, ahead: 4, body: 0.45, clear: 0.3, sweep: 100 * Math.PI / 180, see: 25, call: 3, wait: 12, every: 0.25, calls: 0, made: 0, stopped: 0 };
  /* the loads on the move: their middle, velocity, carriers and the points that sweep (its own and its carriers') */
  function loadsOf(sim     )        {
    const L        = [];
    for (const J of jobsOf(sim)) if (J.phase === 'carry' && J.ref && J.vel) L.push({ t: J.t, vx: J.vel[0], vy: J.vel[1], men: J.men.map((m     ) => m.u), lead: J.men[0].u, src: J });
    for (const u of sim.units) if (u.alive && u.haul && u.haul.phase === 'carry' && u.carry && u.carry.t === u.haul.t && !u.teamJob) L.push({ t: u.carry.t, vx: u._vx || 0, vy: u._vy || 0, men: [u], lead: u, src: u.haul });
    return L;
  }
  /* is w in the way of load L, and where would he stand clear of it: -> {spot, along} or null */
  function inWay(sim     , L     , w     , behindOnly          )      {
    const t = L.t, sp = Math.hypot(L.vx, L.vy);
    if (sp < 0.15) return behindOnly ? { behind: false, still: true } : null;
    const dx = L.vx / sp, dy = L.vy / sp, nx = -dy, ny = dx, cx = t.px, cy = t.py;
    /* its sweep: the thing's level points and its carriers, along its way (a) and across it (b) */
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    const take = (x        , y        ) => { const a = (x - cx) * dx + (y - cy) * dy, b = (x - cx) * nx + (y - cy) * ny; if (a < a0) a0 = a; if (a > a1) a1 = a; if (b < b0) b0 = b; if (b > b1) b1 = b; };
    const p = t.pts, R = t.R;
    for (let i = 0; i < p.length / 3; i++) take(cx + R[0] * p[3 * i] + R[1] * p[3 * i + 1] + R[2] * p[3 * i + 2], cy + R[3] * p[3 * i] + R[4] * p[3 * i + 1] + R[5] * p[3 * i + 2]);
    for (const m of L.men) take(m.x, m.y);
    const a = (w.x - cx) * dx + (w.y - cy) * dy, b = (w.x - cx) * nx + (w.y - cy) * ny;
    if (behindOnly) return { behind: a < a0 - WAY.body };
    if (a < a0 - WAY.body || a > a1 + sp * WAY.ahead || b < b0 - WAY.body || b > b1 + WAY.body) return null;
    /* out to the nearer side, a body and a little clear of its sweep; the other side if that is blocked */
    const side = b > (b0 + b1) / 2 ? 1 : -1;
    for (const sd of [side, -side]) {
      const want = sd > 0 ? b1 + WAY.body + WAY.clear : b0 - WAY.body - WAY.clear, x = w.x + nx * (want - b), y = w.y + ny * (want - b);
      if (!sim.blocked || !sim.blocked(x, y, 0.25)) return { spot: { x, y }, along: a, a0 };
    }
    return null;
  }
  /* does w see the load coming: within his eye's sweep, near enough, and nothing between his eye and it */
  function seesLoad(sim     , w     , t     )          {
    const d = Math.hypot(t.px - w.x, t.py - w.y);
    if (d > WAY.see) return false;
    let e = DM.atan2(t.py - w.y, t.px - w.x) - (w.angle || 0);
    while (e > Math.PI) e -= 2 * Math.PI; while (e < -Math.PI) e += 2 * Math.PI;
    if (abs(e) > WAY.sweep) return false;
    const g = sim.heightAt ? sim.heightAt(w.x, w.y) : 0, z = g + (w.posture === 'prone' ? 0.3 : w.posture === 'crouch' ? 1.0 : 1.6);
    return !(sim.ray && sim.ray({ x: w.x, y: w.y, z }, { x: t.px, y: t.py, z: t.pz }));
  }
  function wayStep(sim     )       {
    if (sim.time - (sim._wayAt || -1) < WAY.every) return;
    sim._wayAt = sim.time;
    const loads = loadsOf(sim);
    /* men making way: done when the load has gone by (it is past him, or no longer on the move near him), or after a while */
    for (const u of sim.units) {
      const M = u.makeWay;
      if (!M) continue;
      /* gone by: its rear end past him along its way (a long load's middle is far from him while its front is still
         coming: ended on that, a man stepped back into a beam's way), or no longer on the move */
      const L = loads.find(q => q.t === M.t), r = L ? inWay(sim, L, u, true) : null;
      if (r && r.still) M.still = (M.still || 0) + WAY.every; else if (r) M.still = 0;
      const past = !L || r.behind || (M.still || 0) > 2;
      if (!u.alive || u.incapacitated || past || sim.time > M.until) {
        u.makeWay = null;
        if (u.alive && !u.incapacitated) { u.path = M.back || []; u.goal = M.goal || null; if (u.intent && u.intent.indexOf('Making way') === 0) u.intent = M.intent || ''; }
        continue;
      }
      if (Math.hypot(M.spot.x - u.x, M.spot.y - u.y) < 0.25) { u.path = []; u.angle = DM.atan2(M.t.py - u.y, M.t.px - u.x); }
    }
    if (!WAY.on) return;
    for (const L of loads) {
      const t = L.t, sp = Math.hypot(L.vx, L.vy);
      if (sp < 0.15) continue;
      const near = sim.menNear ? sim.menNear(t.px, t.py, t.rad + sp * WAY.ahead + 2, MEN).map((i        ) => sim.units[i]) : sim.units;
      let needCall = false;
      for (const w of near) {
        if (!w || !w.alive || w.incapacitated || w.possessed || w.makeWay || L.men.indexOf(w) >= 0) continue;
        /* (a man on his way to his own place at a load, or to a load of his own, makes way like anyone; one with his hands on
           a load does not: his load's way is his team's) */
        /* (On the call 7.235) a man at work (digging, filling a bag, at his kit: an act of his hands that is not a load in them)
           makes way too: he stops, steps aside, and takes it up again after (left at it, a man filling sandbags stood in a log's
           way and was walked into) */
        const atLoad = w.hands && HB.mine && HB.mine[w.hands.act];
        if (w.carry || atLoad || (w.teamJob && w.teamJob.phase !== 'gather') || w.vehicle || w.mounted || w.aboard || w.inVehicle || w.editorRemoved || (w.suppression || 0) > 0.3) continue;
        const r = inWay(sim, L, w);
        if (!r) continue;
        const heard = sim.cqbHeard ? sim.cqbHeard(w, ['COMING THROUGH'], sim.time - WAY.call) : null;
        if (seesLoad(sim, w, t) || (heard && L.men.some((m     ) => m.id === heard.by))) {
          if (w.hands && sim.handsAbort) { sim.handsAbort(w); WAY.stopped++; }
          w.makeWay = { t, spot: r.spot, until: sim.time + WAY.wait, back: w.path ? w.path.slice() : [], goal: w.goal, intent: w.intent };
          w.path = [{ x: r.spot.x, y: r.spot.y }]; w.goal = null; w.posture = 'stand';
          w.intent = 'Making way for the ' + String(t.label || 'load').toLowerCase();
          WAY.made++;
        } else needCall = true;
      }
      /* someone in the way who has not seen it: the carriers call (no oftener than every three seconds) */
      if (needCall && sim.cqbCall && sim.time - (L.src.callAt || -1e9) > WAY.call) {
        L.src.callAt = sim.time;
        if (sim.cqbCall(L.lead, 'COMING THROUGH', { effort: 'loud' })) WAY.calls++;
      }
    }
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'makeway',
    reads: ['units', 'things'], writes: ['units'],
    phase: 'end', after: ['teams'],
    when: (sim     ) => GP.on,
    run(sim     ) { wayStep(sim); },
  });
  /* (On the call 7.235) a man making way starts no work of his hands until the load has gone by (his job would set him at it
     again where he stands in its way) */
  const baseStartW = P.handsStart;
  if (baseStartW) P.handsStart = function (           u     , act        ) {
    if (u && u.makeWay && !(HB.mine && HB.mine[act])) return 0;
    return baseStartW.apply(this, arguments);
  };
  /* a man making way: the way he steps is his for now; he looks about him */
  const baseThinkW = P.aiThink;
  if (baseThinkW) P.aiThink = function (           u     ) {
    if (u && u.alive && u.makeWay && !u.possessed) { if (this.perceive) this.perceive(u); return; }
    return baseThinkW.apply(this, arguments);
  };
  const baseUnitW = P.thinkUnit;
  if (baseUnitW) P.thinkUnit = function (           u     ) {
    if (u && u.alive && u.makeWay && !u.possessed) { if (this.perceive) this.perceive(u); return; }
    return baseUnitW.apply(this, arguments);
  };

  /* ---- the carry yard (the sandbox's: a trial of it the player can watch) ------------------------------------------------

     The blue infantry within 25 m of the yard's mark take its shapes (things with parts, within 25 m) to places 12 m on the
     way the mark faces, one shape at a time as hands come free: each looked over by the men free then (S.carryPlan), and
     given to the nearest of them its plan wants (one man: the haul; more: the team); a shape that wants more men than are
     free waits for them; one too heavy for all of them is left where it lies, and said so. A man done with his load goes
     back to where he stood, out of the way of the loads to come (left standing in the row of places he was walked into).
     sim.yard: {mark, men, jobs: [{t, to, state ('wait', 'going', 'there', 'left', 'none'), by, words}], done} */
  P.yardStart = function (           o     )      {
    const a = ((o && o.rotation != null ? o.rotation : 90) * Math.PI) / 180, dx = DM.cos(a), dy = DM.sin(a), x = o.x, y = o.y;
    const men = this.units.filter((u     ) => u.alive && !u.editorRemoved && u.team === 0 && !u.vehicle && !u.mech && Math.hypot(u.x - x, u.y - y) < 25);
    const things = (this.things || []).filter((t     ) => t.parts && !t.held && !t.team && Math.hypot(t.px - x, t.py - y) < 25);
    if (!men.length || !things.length) return null;
    this.yard = {
      mark: { x, y, a }, at: -1, done: false,
      men: men.map((u     ) => ({ u, home: { x: u.x, y: u.y } })),
      jobs: things.map((t     ) => ({ t, to: { x: t.px + dx * 12, y: t.py + dy * 12 }, state: 'wait', by: []         , words: '' })),
    };
    return this.yard;
  };
  function yardStep(sim     )       {
    const Y = sim.yard;
    if (Y.done || sim.time - Y.at < 0.5) return;
    Y.at = sim.time;
    const busy = (u     ) => !!(u.haul || u.teamJob || u.carry || u.hands);
    const all = Y.men.map((m     ) => m.u).filter((u     ) => u.alive && !u.incapacitated);
    /* the far places first, so that nothing set down is in the way of what comes after it */
    const order = Y.jobs.slice().sort((p     , r     ) => Math.hypot(r.to.x - Y.mark.x, r.to.y - Y.mark.y) - Math.hypot(p.to.x - Y.mark.x, p.to.y - Y.mark.y));
    for (const q of order) {
      if (q.state !== 'wait') continue;
      if (sim.things.indexOf(q.t) < 0) { q.state = 'left'; continue; }
      const free = all.filter((u     ) => !busy(u));
      if (!free.length) break;
      const P0 = S.carryPlan(sim, q.t, free);
      /* too heavy, or nowhere to hold it, for all of them: left, and said so; hemmed in by what lies round it: it waits for
         that to be taken away */
      if (!P0.n) { const P1 = S.carryPlan(sim, q.t, all); if (!P1.n) { q.words = P1.words; if (!P1.hemmed) q.state = 'none'; } continue; }
      /* (Struggle 7.236) a struggle for the men free now, and not for all of them: it waits for more hands */
      if (P0.struggle) { const P1 = S.carryPlan(sim, q.t, all); if (P1.n && !P1.struggle) continue; }
      const near = free.slice().sort((p     , r     ) => Math.hypot(p.x - q.t.px, p.y - q.t.py) - Math.hypot(r.x - q.t.px, r.y - q.t.py));
      if (P0.n === 1) {
        const u = near.find((w     ) => HB.planSolo(sim, w, q.t));
        if (!u || !sim.haulStart(u, q.t, q.to, 'Carrying the ' + String(q.t.label).toLowerCase())) continue;
        q.state = 'going'; q.by = [u]; q.words = q.t.plan.words;
      } else {
        /* the nearest men its plan wants, and more of the next nearest while those are not strong enough between them (the
           two nearest could not take a 71 kg rock's heavy end, and it waited for them for ever); the plan puts the
           strongest of them at its heaviest places */
        let J      = null, crew        = [];
        for (let k = Math.max(P0.n, 2); k <= near.length && !J; k++) {
          crew = near.slice(0, k);
          const P2 = S.carryPlan(sim, q.t, crew);
          if (P2.n && P2.n <= k) { J = sim.teamCarryTo(crew, q.t, q.to, P2); if (J) q.words = P2.words; }
        }
        if (!J) continue;
        q.state = 'going'; q.by = J.men.map((m     ) => m.u);
      }
    }
    let open = false;
    for (const q of Y.jobs) {
      if (q.state === 'wait') open = true;
      if (q.state !== 'going') continue;
      open = true;
      /* done when nobody is about it any more (its own: a man given the next load meanwhile is about that one) */
      const t = q.t, about = (u     ) => u.alive && ((u.haul && u.haul.t === t) || (u.teamJob && u.teamJob.t === t) || (u.carry && u.carry.t === t) || (u.hands && u.hands.arg && u.hands.arg.thing === t));
      if (t.held || t.team || q.by.some(about)) continue;
      q.state = Math.hypot(q.t.px - q.to.x, q.t.py - q.to.y) < 1 ? 'there' : 'left';
      for (const u of q.by) { const m = Y.men.find((mm     ) => mm.u === u); if (m && u.alive) { u.path = HB.routeTo(sim, u, m.home); u.goal = null; } }
    }
    if (!open) Y.done = true;
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'yard',
    reads: ['units', 'things'], writes: ['units'],
    phase: 'end', after: ['teams'],
    when: (sim     ) => GP.on && !!sim.yard && !sim.yard.done,
    run(sim     ) { yardStep(sim); },
  });
  root.CinderGrasp = GP;
})(typeof window !== 'undefined' ? window : globalThis);

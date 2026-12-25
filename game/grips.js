/* GENERATED from src/grips.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Each hand (piece 3) — each hand its own: it takes hold of a thing at any point of it, swings it, and lets it go.

   A man's two hands, each the battle's own hand: a mass at the end of his arm (the arm's share of a motion, handle.ts's
   1.2 kg by his mass), driven toward where he wants it by his arm's muscles (held as throwing.ts holds a joint: 5 Hz,
   critically damped), with no more force than his arm gives, and less the faster his hand already goes its way (Hill's
   law, throwing.ts's, to nothing at his hand's top speed), and no further from his shoulder than his arm reaches.

     TAKING HOLD   a hand closed on a thing takes it where its palm is: a stick or a bar round its girth (WRAP, under 9 cm
                   across); a corner between the fingers and thumb (PINCH); an edge (EDGE); a solid small enough for the
                   hand in the hand, round it (WRAP); a big thing's flat face, flat-handed (by friction alone, weak). Each
                   hold's most is the one grasp.ts gives it (HB.grip), by his strength.
     HOLDING       the point he holds is pulled to his palm by his hand's flesh (GM.flesh: 25 Hz on the two bodies' shared
                   mass, the thing's as the point held moves, the least of its three ways); his wrist turns it as his hand turns (the most a wrist turns, TB.musc.wr, or what the hold
                   grips by, at its lever, whichever is less). What it weighs and how it swings come back on his hand. A
                   long branch held by one end droops: its weight's lever is more than his wrist.
     SLIPPING      pulled out of the hand beyond what the hold has: the hold's most, no more, and the point held drawn
                   further from the palm than that most stretches the flesh, and GM.slip more, has slid out of it.
     LETTING GO    the hand opens and the thing goes on as it was going: its middle at its own speed, turning as it was. A
                   thing swung and let go is thrown by the swing; nothing is added.
     CATCHING      a hand that wants to hold and has nothing closes on whatever comes into its palm: the hold comes up from
                   nothing as the fingers close (GM.close), so a thing that comes too fast for it goes on through.

   (Small things in the hand 7.427) WHERE THE FINGERS GO and how hard each hold is, and which way, are fingers.ts's: a hold is the sum of
   its fingertips' pushes and drags, so a tetrahedron pinched by a corner can be pushed hard and pulled only so hard, and a cube's
   corner less. The hand's flesh is stiff (GM.flesh: 55 Hz) and taken to the substep's end (an implicit step: no stiffness makes it
   ring), so what he holds is where his hand is. A hand can be SENT to a place on a thing (X.goal, P.handTake): it goes there as a man
   reaches, minimum jerk, and closes where it was sent. Each hand's WRIST has a turn of its own (X.q, P.handHoldTurn). A hand can keep a
   second small thing TUCKED under its last two fingers while the thumb and the first two take another (X.tuck). An empty hand
   touches what it meets, in the things' own substeps.
   And HE BENDS TO IT: a thing on a table is 80 cm from a standing man's shoulder and his arm is 67. His trunk leans at the hips, his knees
   give with it, as little as brings his shoulder near enough (body.ts's own stoop, BM.stoop: up to 60 degrees), and his eye goes with it
   (G.off: how far, for the page's picture).

   The hands are each his own only while something gives them him (u.ownHands): the page, for the man in the player's hands
   (pov-control.ts: the mouse's buttons), or an act (the juggler). S.gripsModel.on false: nothing here does anything.
   EST unless a source is named. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const TH = S.thingsModel, HB = S.handleModel, TB = S.throwModel, SO = S.solidsModel;
  if (!TH || !TH.api || !HB || !TB) return;
  const DM = root.CinderDMath;   // the battle's own maths: the same bits in every browser (dmath.ts)
  const sqrt = Math.sqrt, abs = Math.abs, min = Math.min, max = Math.max;

  const GM      = S.gripsModel = {
    on: true,
    palm: 0.05,      // m: what comes this near the middle of an open palm is in the hand
    close: 0.1,      // s: the fingers closing on it: the hold comes up from nothing over this (EST: a grasp's closing)
    slip: 0.03,      // m: the point held drawn this much further than the hold's most stretches its flesh has slid out of the hand
    /* the hand's flesh round what it holds: Hz on the two bodies' shared mass, and its damping (EST: a fingertip pressed at 10 N gives
       about a millimetre). Taken at the substep's end (gripForce), so it cannot ring. (It was 25 Hz, what an explicit substep
       bears: a thing jerked away stood 7 cm off the fingers before they lost it.) */
    flesh: { f: 55, zeta: 0.9 },
    /* his wrist's own quickness, turning what it holds after the way he wants it (Hz) (EST; the arm's 5 for a hand a plan drives) */
    wrist: 8,
    /* how much of the swing of what he holds he meets before it comes, knowing its weight and which way he is about to move it: people load their grip
       and their wrist with the push, not after it (Flanagan and Wing 1997); the rest he makes up as it goes (EST) */
    knows: 0.9, own: 0.005,     // (own: how old his knowledge of his own push is, s)
    /* He does not pull harder than he holds: his arm's push is eased so that what it asks of his fingers stays within this share of
       what they bear, coming back over the time given (s) (Johansson and Westling 1984: grip and pull rise together, a tenth to a third to spare) */
    spare: 0.85, easeT: 0.04,
    /* s: what a closing hand has met comes to where it is held over this, not at once */
    draw: 0.09,
    /* a reach: this long, this much longer for each metre, and for each radian he must bend to it (EST: a quick reach of 35 cm takes a
       quarter of a second, one to a table half a second) */
    go: [0.15, 0.3, 0.35], goMin: 0.14,
    /* his trunk's own quickness, bending to a reach and coming up again (Hz) (EST: 0.4 s to a table) */
    leanF: 2.4,
    /* going right down for what lies on the ground: his hips no lower than this of their height gone (on his heels, a knee by the ground), and no quicker than
       this (m/s: a man's hips fall 45 cm in about 0.45 s so, and his legs lift him as quickly, EST) */
    squat: 0.62, kneeV: 1.4, fold: 1.3,
    leanA: 30, kneeA: 12,   // rad/s^2, m/s^2: how hard he folds at the hips and comes up off his heels, in haste (EST)
    /* his balance as he bends (bent): his hips behind his eye as he stands (m); how far they go back, of his trunk's length, by its lean's sine; what his feet
       bear before they must, ahead of his ankles and to a side of him with his feet apart (m); and how much further back for each metre his hips go down */
    hips: 0.1, back: 0.49, foot: 0.1, stand: 0.12, heel: 0.08, turn: 0.6, turnBy: 0.35,
    aside: 0.15,            // m: what lies no further to a side of his shoulder than this he does not lean to that side for (EST)
    /* where a tucked thing sits from the middle of the grip: behind it, toward his little finger, a little under (m, in his body's
       frame: ahead, outward, up) */
    tuck: [-0.045, 0.05, -0.012],
    /* and while its fingers go down to take another thing, or to lay one down: his hand tilts, its heel up over them, and what is in it is clear of the table and of what
       stands there (level with his fingers it met the second thing first, and one in ten was knocked away from under his hand). tilt: how quickly (s) */
    tuckUp: [-0.05, 0.03, 0.05], tilt: 0.08, tilted: 0.3,
    corner: 0.03,    // m: this near a corner, it is held by the corner, between the fingers and thumb
    edge: 0.02,      // m: this near an edge, by the edge
    small: 0.1,      // m: a solid no further than this from its middle to its farthest point goes into the hand whole
    /* m: a thing no further than this from its middle to its farthest point sits in his palm, the fingers round it, held
       about its middle wherever the palm met it (a cricket ball's 3.6 cm, a juggler's 3.4; EST: a palm's hollow) */
    whole: 0.045,
    flat: 60,        // N: a flat hand on a big thing's face, by friction alone (EST)
    /* the lever each hold turns a thing by: its most torque is its force at this (m) */
    lever: { wrap: 0.04, pinch: 0.015, edge: 0.02, under: 0.03, hug: 0.08, flat: 0.03 }                          ,
    /* the most a man's arm pushes his hand (N), the standard man held still: TB.musc be 80 to 90 N m and al 120 over a
       0.6 m arm, the elbow's 50 over 0.35 (EST) */
    F0: 220,
    /* his hand's top speed by his arm, nothing in it (m/s): be 17 rad/s over 0.6 m, the elbow and wrist adding (EST) */
    V0: 12,
    reach: 0.97,     // the share of his arm's whole length his hand goes out to
    /* his hand's own unsteadiness: what his arm pushes wavers by this share of the push (signal-dependent noise: Harris
       and Wolpert 1998, the spread of a force grows with the force), for a man of no handling at all; practice takes up to
       0.7 of it off (EST: a novice's 6%, a master's under 2%), an unusually steady man a sixth more (experience.ts
       'steady', as his shots); it wanders with the muscles' own time (EST: s, a tremor's band and below) */
    shake: 0.06, shakeT: 0.05,
    round: 0.03, shut: 60,      // a closed hand has an edge in it that is this near its middle (m), and closes on it with this much (N) (EST)
    stats: { holds: 0, lets: 0, slipped: 0, catches: 0, steps: 0, cuts: 0 },
  };

  /* ---- small arithmetic: quaternions (w, x, y, z) ---------------------------------------------------------------------- */
  const qmul = (a          , b          ) => [
    a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
    a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
  const qconj = (a          ) => [a[0], -a[1], -a[2], -a[3]];

  /* ---- his hands, his eye, his shoulders ------------------------------------------------------------------------------- */
  function handsOf(sim     , u     )      {
    if (u.ownHands) return u.ownHands;
    const b = sim.bodyOf ? sim.bodyOf(u) : null, M = b && b.mass > 0 ? b.mass : 80, sg = b && b.seg || null;
    const CB = TB.chainBody ? TB.chainBody(sim, u) : null;
    const hand = (side        ) => ({
      side, u, p: null       , v: [0, 0, 0], T: null       , vT: [0, 0, 0], loc: null       , want: false,
      t: null       , at: null       , kind: '', cap: 0, since: 0, k: 0, c: 0, q: null       , tried: null       ,
      letAt: null       , path: null       , nz: [0, 0, 0], lastLet: null       , letT: 0, jugHeld: null       , most: 0, caughtAt: 0, at3: null       , s: null       ,
      /* (Small things in the hand) the hold it has (fingers.ts); where it is being sent; a second small thing kept in its heel; what
         is near it, and what that pushes on it; its own quickness (Hz; 0 his arm's); whose frame its wrist's turn is in (0 his eye's,
         1 his body's, level); how fast that turn is changing (rad/s, world); the gap still closing; the weight of what is tucked;
         the substep it was last moved in; whether the things' substeps move it this step */
      H: null       , goal: null       , tuck: null       , near: []         , push: [0, 0, 0], met: null       , f: 0, fr: 0, wq: [0, 0, 0],
      turn: null       , aT: null       , mt: 0, gap: [0, 0, 0], load: [0, 0, 0], acc: [0, 0, 0], soft: 1, floor: null       , stepT: -1, sub: false, doneT: null       , pose: null       , tookT: 0, openT: 0,
      p0: null       ,   // where it was as the step began: the picture draws it between the two
      low: false, tk: 0, // its fingers are laying something down; how far its heel is up out of their way, 0 to 1
      body: false,       // it is going to a place on his own body (his holster, the gun on its sling), which bends as he does: he does not bend to that
      along: false,      // it goes with his shoulder as he bends for his other hand (hand-play.ts carried): nor to that
      sh0: [0, 0, 0], sh1: [0, 0, 0], shV: [0, 0, 0],   // how far its shoulder has gone as he bends (ahead, right, up; m): at the step's start and its end, and how fast
      sw0: [0, 0, 0], sw: [0, 0, 0], swT: 0, swD: 0,    // the same in the world (m), at the start of the step that ended at swT, swD long, and at its end
    });
    const G = u.ownHands = {
      L: hand(-1), R: hand(1),
      m: HB.throw.ma * M / 80,                           // kg: the arm's share of a motion, at the hand (handle.ts)
      str: b && b.strength && b.strength.index || 1,
      quick: CB && CB.quick || 1,
      arm: ((sg && sg.upperArm) || 0.326) + ((sg && sg.forearm) || 0.256) + 0.5 * ((sg && sg.hand) || 0.19),
      drop: sg && sg.eye && sg.shoulderH ? max(0.12, sg.eye - sg.shoulderH) : 0.207,
      half: max(0.15, ((sg && sg.shoulderW) || 0.453) / 2 - 0.03),
      /* (Small things in the hand) from his hips to his shoulders, and his hips from the ground (m); how far he is bent, ahead and to his right
         (rad), his knees let down (m), and how fast; where that puts his eye from where it is upright (world, m), now and a step ago */
      trunk: (sg && sg.trunk) || 0.5, hip: (sg && sg.hipH) || 0.93,
      sho: null,        // { R, L (world), w }: where a throw that is not quite over has his shoulders, and how much of it there still is (throw-hands.ts)
      lean: [0, 0, 0, 0], lean0: [0, 0, 0, 0], leanV: [0, 0, 0, 0], off: [0, 0, 0], off0: [0, 0, 0], offT: -1,
      /* what the player's own pointer and buttons make of them (hand-play.ts); a throw has them (throw-hands.ts) */
      play: null       , lent: null       ,
      view: null       , view0: null       , qh: [1, 0, 0, 0], wh: [0, 0, 0], qy: [1, 0, 0, 0], wy: 0, yaw: 0, since: sim.time || 0,
      V: null       , F: null       , gun: null       , jug: null       , lastJuggle: null       ,
      shake: 0, rs: 0,
    };
    /* his hands' own unsteadiness, from his handling and whether he is unusually steady; its wander his own (seeded by him:
       the same battle shakes the same) */
    const per = sim.ensurePerson && !u.zombie ? sim.ensurePerson(u) : null, hd = per && per.skills && per.skills.handling != null ? per.skills.handling : 0.5;
    G.shake = GM.shake * (1 - 0.7 * max(0, min(1, hd))) * (1 - (sim.quirk ? sim.quirk(u, 'steady') : 0) * 0.16);
    let hsh = 2166136261; for (const ch of String(u.name || u.id || 'hands')) hsh = Math.imul(hsh ^ ch.charCodeAt(0), 16777619);
    G.rs = hsh >>> 0;
    (sim._grippers || (sim._grippers = new Set())).add(u);
    return G;
  }
  GM.handsOf = handsOf;
  /* where he looks from and which way: the page's eye for the man in the player's hands (G.view, set each frame), else his
     own eye height over his feet, the way he faces, level */
  function viewOf(sim     , u     , G     )      {
    if (G.view && G.view.t != null && (sim.time || 0) - G.view.t < 0.5) return G.view;
    const b = sim.bodyOf ? sim.bodyOf(u) : null, eye = b && b.seg && b.seg.eye || 1.62;
    const g = sim.heightAt ? sim.heightAt(u.x, u.y) : 0, ph = u._ph != null ? u._ph : 1;
    return { x: u.x, y: u.y, z: g + eye * max(0.35, ph), yaw: u.head != null ? u.head : (u.facing || 0), pitch: 0, t: sim.time || 0 };
  }
  GM.viewOf = viewOf;
  /* his eye's frame: ahead, his right (the battle's right of a man facing +x is +y), his up */
  function frameOf(V     )      {
    const cy = DM.cos(V.yaw), sy = DM.sin(V.yaw), cp = DM.cos(V.pitch), sp = DM.sin(V.pitch);
    return { f: [cy * cp, sy * cp, sp], r: [-sy, cy, 0], u: [-cy * sp, -sy * sp, cp], lf: [cy, sy, 0] };
  }
  /* his eye's turn as a quaternion: the yaw about the up, then the pitch (the ahead raised toward the up) */
  function quatOf(V     )           {
    const cy = DM.cos(V.yaw / 2), sy = DM.sin(V.yaw / 2), cp = DM.cos(V.pitch / 2), sp = DM.sin(V.pitch / 2);
    return [cy * cp, sy * sp, -cy * sp, sy * cp];
  }
  /* a point of his upper body (ahead and right of his eye as he stands, up from his hips) as he is bent by L = [a ahead, b to his right (rad), his
     knees down k (m), his shoulders turned on his hips w (rad: his right one ahead)]: the same three. He turns about his hips, and they go back as he does,
     or he would fall on his face: head, arms and trunk are 0.68 of him, their middle 0.63 of the trunk over the hips (Winter 2009), and the whole of him is to
     stay over his feet:
         0.87 h = 0.68 * 0.63 trunk sin th - what his feet bear,    so    h = q - foot (1 - e^(-q / foot)),   q = GM.back trunk sin th
     (nothing at first, his weight going to the front of his feet; then all of it but what they can bear, 9 cm, up on the balls of them). On his heels they are
     further back still. With the shoulder of the hand he reaches with turned ahead as well, that has a hand 30 cm further out than he has it upright, at the height
     of his shoulder. Duncan and others (1990) measured 42 cm in men of twenty to forty, whose shoulder blades slide forward on their ribs as well: that is not in it */
  function bent(G     , p          , L          )           {
    const a = L[0], b = L[1], k = L[2], t = L[3] ? L[3] * max(0, min(1, p[2] / G.trunk)) : 0, ct = DM.cos(t), st = DM.sin(t), px = p[0] * ct + p[1] * st, py = p[1] * ct - p[0] * st;
    const th = sqrt(a * a + b * b); if (th < 1e-6) return [px - GM.heel * k, py, p[2] - k];
    const c = a / th, s = b / th, co = DM.cos(th), si = DM.sin(th), x0 = px + GM.hips, x = x0 * c + py * s, y = -x0 * s + py * c, q = GM.back * G.trunk * si, f = GM.foot + (GM.stand - GM.foot) * s * s;
    const x1 = x * co + p[2] * si - q + f * (1 - DM.exp(-q / f));
    return [x1 * c - y * s - GM.hips - GM.heel * k, x1 * s + y * c, -x * si + p[2] * co - k];
  }
  GM.bent = bent;
  /* how far his hips have gone as he is bent so: ahead, right, up (m) */
  GM.hipsOf = function (G     , L          )           { const q = bent(G, [-GM.hips, 0, 0], L); return [q[0] + GM.hips, q[1], q[2]]; };
  function shoulderAt(G     , V     , F     , side        , as           )           {
    const q = bent(G, [-0.07, side * G.half, G.trunk], as || G.lean);
    const p = [V.x + F.lf[0] * q[0] + F.r[0] * q[1], V.y + F.lf[1] * q[0] + F.r[1] * q[1], V.z - G.drop - G.trunk + q[2]], Z = as ? null : G.sho;
    if (Z) { const a = side > 0 ? Z.R : Z.L; for (let i = 0; i < 3; i++) p[i] += (a[i] - p[i]) * Z.w; }
    return p;
  }
  /* (Small things in the hand) the least bend that brings the shoulder of a side within his reach of a place in the world (body.ts stoopTo, for
     a reach any way round him: less to a side, none behind): [ahead, right (rad), knees (m), his shoulders' turn (rad)]. both: his other hand is going out as well, and he turns to neither */
  function bendFor(sim     , G     , V     , F     , side        , T          , both          )           {
    const BM = S.bodyModel, B = BM && BM.stoop || { max: 1.05, knee: 0.25, squat: 0.45, margin: 0.04 };
    const hz = V.z - G.drop - G.trunk, dx = T[0] - V.x, dy = T[1] - V.y, tx = dx * F.lf[0] + dy * F.lf[1], ty = dx * F.r[0] + dy * F.r[1], tz = T[2] - hz;
    /* ahead, and to a side only for what lies further that way of his shoulder than GM.aside: a trunk folds 80 degrees ahead and 30 to a side. (Leaned the way the
       thing lay from his eye, he went down sideways to a cube 12 cm to his right, past it, and reached back for it) */
    const S0 = [-0.07, side * G.half, G.trunk], aw = ty - S0[1], y = aw > GM.aside ? aw - GM.aside : aw < -GM.aside ? aw + GM.aside : 0, x = max(0.2, tx - S0[0]), hd = sqrt(x * x + y * y), c = x / hd, s = y / hd;
    const lim = G.arm * GM.reach - B.margin, g0 = sim.heightAt ? sim.heightAt(V.x, V.y) : 0, room = max(0, hz - g0 - 0.35), k1 = min(room, GM.squat * G.hip);
    /* his trunk's bend for a table, his knees giving a little, and not at all for what stands as high as his chest; the lower it lies, the more of it is his knees, down on his heels
       for the ground */
    const up = T[2] - g0, low = max(0, min(1, (0.75 - up) / 0.45)), give = B.knee * max(0, min(1, (1.15 - up) / 0.35)), knee = (th        ) => min(room, (give * G.hip * (1 - low) + k1 * low) * th / B.max);
    const tw = both ? 0 : side * GM.turn * max(0, min(1, c - 0.5 * side * s)), turn = (th        ) => tw * (1 - DM.exp(-th / GM.turnBy));   // (across him all of it, to its own side little)
    const far = (th        , k        ) => { const q = bent(G, S0, [th * c, th * s, k, turn(th)]); return sqrt((q[0] - tx) ** 2 + (q[1] - ty) ** 2 + (q[2] - tz) ** 2); };
    if (far(0, 0) <= lim) return [0, 0, 0, 0];
    const most = B.max * max(0, min(1, 0.35 + 0.75 * c));
    let th = most, k = knee(most);
    if (far(most, k) <= lim) { let lo = 0, hi = most; for (let i = 0; i < 10; i++) { const m = (lo + hi) / 2; if (far(m, knee(m)) > lim) lo = m; else hi = m; } th = hi; k = knee(hi); }
    else {
      /* short of it however he bends: bent as far as brings it nearest (not at all for what is over his head: his hand gone up after a throw had him
         bow 56 degrees), then down on his heels too, as far as that does */
      let best = far(0, 0); th = 0; k = 0;
      for (let i = 1; i <= 12; i++) { const m = most * i / 12, q = knee(m), d = far(m, q); if (d < best - 1e-4) { best = d; th = m; k = q; } }
      const k0 = k; for (let i = 1; i <= 8; i++) { const q = k0 + (k1 - k0) * i / 8, d = far(th, q); if (d < best - 1e-4) { best = d; k = q; if (d <= lim) break; } }
      /* and on his heels he folds over his knees as well, for what lies on the ground */
      if (best > lim && k > 0.5 * k1 && c > 0.4) for (let i = 1, a = th; i <= 6; i++) { const m = a + (GM.fold - a) * i / 6, d = far(m, k); if (d < best - 1e-4) { best = d; th = m; if (d <= lim) break; } }
    }
    return [th * c, th * s, k, turn(th)];
  }
  GM.bendFor = bendFor;
  /* how far short of a place his arm still is, bent so (m; nothing: he reaches it) */
  GM.shortOf = function (G     , V     , F     , side        , T          , q          )         {
    const S0 = bent(G, [-0.07, side * G.half, G.trunk], q), dx = T[0] - V.x, dy = T[1] - V.y, tx = dx * F.lf[0] + dy * F.lf[1], ty = dx * F.r[0] + dy * F.r[1], tz = T[2] - (V.z - G.drop - G.trunk);
    return max(0, sqrt((S0[0] - tx) ** 2 + (S0[1] - ty) ** 2 + (S0[2] - tz) ** 2) - G.arm * GM.reach);
  };
  /* his trunk going to that, in its own time (critically damped, the exact step), and his eye with it */
  function leanStep(sim     , u     , G     , V     , F     , dt        )       {
    let w = [0, 0, 0, 0], most = 0, out = 0;
    if (u.posture !== 'prone' && !u.vehicle) for (const both of [false, true]) {
      if (both && out < 2) break; if (both) { w = [0, 0, 0, 0]; most = 0; }
      for (const X of [G.L, G.R]) {
        const T = X.goal ? goalAt(X, sim.time || 0).q : X.T; if (!T || X.body || X.along) continue;
        const q = bendFor(sim, G, V, F, X.side, T, both), n = q[0] * q[0] + q[1] * q[1] + q[2] * q[2]; if (n > 0) out++; if (n > most) { most = n; w = q; }
      }
    }
    /* a'' = om^2 (w - a) - 2 om a', no more of it than his back can give (GM.leanA), and his hips go down no faster than they fall. (Unlimited it started him down at
       thirteen times his weight, and what his other hand held slipped out of it) */
    const om = 2 * Math.PI * GM.leanF, L = G.lean, vL = G.leanV, n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; for (let i = 0; i < 4; i++) G.lean0[i] = L[i];
    for (let j = 0; j < n; j++) {
      let a = om * om * (w[0] - L[0]) - 2 * om * vL[0], b = om * om * (w[1] - L[1]) - 2 * om * vL[1]; const l = sqrt(a * a + b * b), k = l > GM.leanA ? GM.leanA / l : 1; a *= k; b *= k;
      const c = max(-GM.kneeA, min(TH.g, om * om * (w[2] - L[2]) - 2 * om * vL[2])), e = max(-GM.leanA, min(GM.leanA, om * om * (w[3] - L[3]) - 2 * om * vL[3]));
      vL[0] += a * h; vL[1] += b * h; vL[2] = max(-GM.kneeV, min(GM.kneeV, vL[2] + c * h)); vL[3] += e * h; for (let i = 0; i < 4; i++) L[i] += vL[i] * h;
    }
    for (let i = 0; i < 4; i++) if (abs(L[i]) < 1e-5 && abs(vL[i]) < 1e-4 && !w[i]) L[i] = vL[i] = 0;
    for (const X of [G.L, G.R]) {
      const s = X.side * G.half, q = bent(G, [-0.07, s, G.trunk], L), a = X.sh0, b = X.sh1, W = X.sw, W0 = X.sw0; b[0] = q[0] + 0.07; b[1] = q[1] - s; b[2] = q[2] - G.trunk;
      for (let i = 0; i < 3; i++) { X.shV[i] = dt > 0 ? (b[i] - a[i]) / dt : 0; W0[i] = W[i]; }
      W[0] = F.lf[0] * b[0] + F.r[0] * b[1]; W[1] = F.lf[1] * b[0] + F.r[1] * b[1]; W[2] = b[2]; X.swT = sim.time || 0; X.swD = dt;
    }
    const E = bent(G, [0, 0, G.trunk + G.drop], L), o = G.off, o0 = G.off0;
    o0[0] = o[0]; o0[1] = o[1]; o0[2] = o[2]; G.offT = sim.tick;
    o[0] = F.lf[0] * E[0] + F.r[0] * E[1]; o[1] = F.lf[1] * E[0] + F.r[1] * E[1]; o[2] = E[2] - G.trunk - G.drop;
  }
  GM.frameOf = frameOf;

  /* Where a hand wants to be: its place in his eye's frame (X.loc: ahead, right, up from his eye), carried with his eye as
     he turns and looks, or a place in the world (X.at3). Called each step for the step's end; the substeps go along the
     line from the last step's (X.vT). */
  function aim(sim     , u     , G     , dt        )       {
    const V = viewOf(sim, u, G), F = frameOf(V), q = quatOf(V);
    /* his hand's turn rate: his eye's, as it turned this step */
    if (G.view0 && dt > 0) {
      let dy = V.yaw - G.view0.yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
      const dp = (V.pitch - G.view0.pitch) / dt;
      G.wh = [-F.r[0] * dp, -F.r[1] * dp, dy / dt - F.r[2] * dp]; G.wy = dy / dt;
    } else { G.wh = [0, 0, 0]; G.wy = 0; }
    G.yaw = V.yaw; G.qy = [DM.cos(V.yaw / 2), 0, 0, DM.sin(V.yaw / 2)];
    G.view0 = { yaw: V.yaw, pitch: V.pitch }; G.qh = q; G.V = V; G.F = F;
    /* (Each hand) his shoulders turn with his body, not his head: a man glancing aside had his arm's reach swing round
       with his look and his hand pulled back out of a throw. The page's eye is the player's own body's way. */
    const own = !!(G.view && G.view.t != null && (sim.time || 0) - G.view.t < 0.5);
    const Fb = own || typeof u.facing !== 'number' ? F : frameOf({ yaw: u.facing, pitch: 0 });
    const PVs        = [null, null], T0 = [G.L.T, G.R.T]; let i = -1;
    for (const X of [G.L, G.R]) {
      i++;
      let T                  = null, PV      = null;
      if (X.goal) { PV = goalAt(X, sim.time || 0); T = PV.p; }
      else if (X.path) { PV = X.path(sim.time || 0); T = PV.p.slice(); }
      else if (X.at3) T = X.at3.slice();
      else if (X.loc) {
        const l = X.loc;
        T = [V.x + F.f[0] * l[0] + F.r[0] * l[1] + F.u[0] * l[2], V.y + F.f[1] * l[0] + F.r[1] * l[1] + F.u[1] * l[2], V.z + F.f[2] * l[0] + F.r[2] * l[1] + F.u[2] * l[2]];
      }
      X.T = T; PVs[i] = PV;
    }
    /* (Small things in the hand) he bends to what is out of his arm's reach, as he stands */
    leanStep(sim, u, G, V, Fb, dt);
    i = -1;
    for (const X of [G.L, G.R]) {
      i++;
      let T                  = X.T; const PV = PVs[i], Tw = T0[i];
      /* no further than his arm reaches */
      const s = shoulderAt(G, V, Fb, X.side);
      if (T) {
        const ex = T[0] - s[0], ey = T[1] - s[1], ez = T[2] - s[2], e = sqrt(ex * ex + ey * ey + ez * ez), L = G.arm * GM.reach;
        if (e > L) { const k = L / e; T = [s[0] + ex * k, s[1] + ey * k, s[2] + ez * k]; }
      }
      if (!X.p) X.p = T ? T.slice() : [s[0] + F.lf[0] * 0.2, s[1] + F.lf[1] * 0.2, s[2] - 0.35];
      if (PV) X.vT = PV.v.slice();
      else if (T && Tw && dt > 0) {
        const vx = (T[0] - Tw[0]) / dt, vy = (T[1] - Tw[1]) / dt, vz = (T[2] - Tw[2]) / dt, sp = sqrt(vx * vx + vy * vy + vz * vz);
        /* a place that jumps (a new hold's place, his eye put somewhere else) is gone to, not chased at its jump's speed */
        const k = sp > 25 ? 25 / sp : 1;
        X.vT = [vx * k, vy * k, vz * k];
      } else X.vT = [0, 0, 0];
      X.T = T; X.s = s;
    }
  }
  /* where a hand wants to be at the substep (its place at the step's end, gone back along its speed); (Each hand) a hand
     on a path (X.path: the moment -> {p, v}, the juggler's) asks it for the substep's own: a step's ends drawn straight
     cut across a throw, and his hand turned back before it let go */
  function targetNow(sim     , G     , X     )                  {
    if (!X.T) return null;
    if (X.path || X.goal) {
      const now = TH.subT != null ? TH.subT : sim.time || 0, PV = X.goal ? goalAt(X, now) : X.path(now), T = PV.p, s = X.s;
      X.vT = PV.v; X.aT = PV.a || null;
      if (s) {
        const ex = T[0] - s[0], ey = T[1] - s[1], ez = T[2] - s[2], e = sqrt(ex * ex + ey * ey + ez * ez), L = G.arm * GM.reach;
        if (e > L) { const k = L / e; return [s[0] + ex * k, s[1] + ey * k, s[2] + ez * k]; }
      }
      return T;
    }
    X.aT = null;
    const back = (sim.time || 0) - (TH.subT != null ? TH.subT : sim.time || 0);
    return back > 0 ? [X.T[0] - X.vT[0] * back, X.T[1] - X.vT[1] * back, X.T[2] - X.vT[2] * back] : X.T;
  }

  /* (Small things in the hand) Where a hand sent to a place on a thing is to be at a moment: from where it was and how it was
     going to where that place is now, and how it is going, by minimum jerk (Flash and Hogan 1985: a man's reach), swung out
     from the thing a little on the way so the fingers come at the corner from outside it. x = (now - t0) / T:
         p = (p0 + b) (1 - m) + v0 T h + g m + vg T k + c w 4 x (1 - x),   m = 10x^3 - 15x^4 + 6x^5,  h = x - 6x^3 + 8x^4 - 3x^5,  k = -4x^3 + 7x^4 - 3x^5
     b: how far his shoulder has gone since, as he bends to it: his arm hangs from it all the way down. (Told in the world alone, his hand was late and his
     trunk was not: half a second into a reach for the ground his arm stuck straight up over his back) */
  function goalAt(X     , now        )      {
    const g = X.goal, t = g.t, R = t.R, a = g.H.at, rx = R[0] * a[0] + R[1] * a[1] + R[2] * a[2], ry = R[3] * a[0] + R[4] * a[1] + R[5] * a[2], rz = R[6] * a[0] + R[7] * a[1] + R[8] * a[2];
    const wx = R[0] * t.wx + R[1] * t.wy + R[2] * t.wz, wy = R[3] * t.wx + R[4] * t.wy + R[5] * t.wz, wz = R[6] * t.wx + R[7] * t.wy + R[8] * t.wz;
    const q = [t.px + rx, t.py + ry, t.pz + rz], vg = t.asleep ? [0, 0, 0] : [t.vx + wy * rz - wz * ry, t.vy + wz * rx - wx * rz, t.vz + wx * ry - wy * rx];
    const x = max(0, min(1, (now - g.t0) / g.T)), x2 = x * x, x3 = x2 * x, x4 = x3 * x, x5 = x4 * x, T = g.T;
    const m = 10 * x3 - 15 * x4 + 6 * x5, h = x - 6 * x3 + 8 * x4 - 3 * x5, k = -4 * x3 + 7 * x4 - 3 * x5;
    const dm = (30 * x2 - 60 * x3 + 30 * x4) / T, dh = (1 - 18 * x2 + 32 * x3 - 15 * x4) / T, dk = (-12 * x2 + 28 * x3 - 15 * x4) / T;
    const c = g.H.c, cw = c ? [R[0] * c[0] + R[1] * c[1] + R[2] * c[2], R[3] * c[0] + R[4] * c[1] + R[5] * c[2], R[6] * c[0] + R[7] * c[1] + R[8] * c[2]] : [0, 0, 1];
    const o = g.out * 4 * x * (1 - x), dob = x < 1 ? g.out * 4 * (1 - 2 * x) / T : 0, p = [0, 0, 0], v = [0, 0, 0], f = X.swD > 0 ? max(0, min(1.2, 1 + (now - X.swT) / X.swD)) : 1;
    for (let i = 0; i < 3; i++) {
      const d = X.sw[i] - X.sw0[i], p0 = g.p0[i] + X.sw0[i] + d * f - g.s0[i], vb = X.swD > 0 ? d / X.swD : 0;
      p[i] = p0 * (1 - m) + g.v0[i] * T * h + q[i] * m + vg[i] * T * k + cw[i] * o;
      v[i] = x < 1 ? (q[i] - p0) * dm + vb * (1 - m) + vg[i] * m + g.v0[i] * T * dh + vg[i] * T * dk + cw[i] * dob : vg[i];
    }
    return { p, v, x, q };
  }

  /* a normal draw from his hands' own seed (mulberry32, Box-Muller) */
  function gauss(G     )         {
    const next = () => { let t = (G.rs = (G.rs + 0x6D2B79F5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const u1 = max(1e-12, next()), u2 = next();
    return sqrt(-2 * DM.ln(u1)) * DM.cos(2 * Math.PI * u2);
  }
  /* One substep of a hand: its arm's push toward where it is wanted (the arm's most, less as the hand goes faster its way),
     with what it holds pulling back on it (fx, fy, fz), and no further than the arm reaches. */
  function stepHand(sim     , G     , X     , h        , fx        , fy        , fz        )       {
    const m = G.m, w = 2 * Math.PI * (X.f || TB.hold.f), z = X.f ? 1 : TB.hold.zeta, T = targetNow(sim, G, X), p = X.p, v = X.v, L0 = X.load;
    fx += L0[0]; fy += L0[1]; fz += L0[2]; L0[0] = L0[1] = L0[2] = 0;
    X.stepT = TH.subT != null ? TH.subT : sim.time || 0;
    let sx = 0, sy = 0, sz = 0;
    if (T) {
      /* (Small things in the hand) the place asked for is the substep's end's: a hand going 4 m/s is measured against it from where it will be then
         (from where it was, it ran 1.6 cm ahead of a throw's way and let go a tenth too fast) */
      const l = X.f ? h : 0;
      sx = m * (w * w * (T[0] - p[0] - l * v[0]) + 2 * z * w * (X.vT[0] - v[0]));
      sy = m * (w * w * (T[1] - p[1] - l * v[1]) + 2 * z * w * (X.vT[1] - v[1]));
      sz = m * (w * w * (T[2] - p[2] - l * v[2]) + 2 * z * w * (X.vT[2] - v[2]));
      /* (Small things in the hand) a way he knows beforehand (hand-play.ts: a throw, a reach to where a ball comes down) he pushes for as he
         goes, for his hand and what it holds, and does not only make up what he has fallen behind */
      const A = X.aT; if (A) { const mm = m + (X.t ? X.mt : 0); sx += mm * A[0]; sy += mm * A[1]; sz += mm * A[2]; }
      const F = sqrt(sx * sx + sy * sy + sz * sz);
      if (F > 1e-9) {
        const va = (v[0] * sx + v[1] * sy + v[2] * sz) / F, most = GM.F0 * G.str * TB.hill(va / (GM.V0 * G.quick));
        if (F > most) { const q = most / F; sx *= q; sy *= q; sz *= q; }
        if (X.t && X.soft < 1) { sx *= X.soft; sy *= X.soft; sz *= X.soft; }
        /* (Each hand) his push wavers with its size (GM.shake): a wander of the muscles' own time, from his own seed */
        const c = X.f ? 0 : G.shake * min(F, most);   // (Small things in the hand) a hand the player drives has the player's own arm's unsteadiness, and no more
        if (c > 0) {
          const a = DM.exp(-h / GM.shakeT), b = sqrt(1 - a * a), nz = X.nz;
          for (let k = 0; k < 3; k++) nz[k] = a * nz[k] + b * gauss(G);
          sx += c * nz[0]; sy += c * nz[1]; sz += c * nz[2];
        }
      }
    }
    const ax = (sx + fx) / m, ay = (sy + fy) / m, az = (sz + fz) / m;
    /* how his hand is being moved, as he knows it himself (his own push, a moment old): his wrist meets the swing of what he holds by it (wristTurn) */
    { const q = 1 - DM.exp(-h / GM.own), A = X.acc; A[0] += q * (ax - A[0]); A[1] += q * (ay - A[1]); A[2] += q * (az - A[2]); }
    v[0] += h * ax; v[1] += h * ay; v[2] += h * az;
    p[0] += h * v[0]; p[1] += h * v[1]; p[2] += h * v[2];
    /* the ground stops it */
    if (X.floor != null && p[2] < X.floor) { p[2] = X.floor; if (v[2] < 0) v[2] = 0; }
    const s = X.s;
    if (s) {
      const ex = p[0] - s[0], ey = p[1] - s[1], ez = p[2] - s[2], e = sqrt(ex * ex + ey * ey + ez * ez), L = G.arm * GM.reach;
      if (e > L) {
        const nx = ex / e, ny = ey / e, nz = ez / e;
        p[0] = s[0] + nx * L; p[1] = s[1] + ny * L; p[2] = s[2] + nz * L;
        const vn = v[0] * nx + v[1] * ny + v[2] * nz;
        if (vn > 0) { v[0] -= vn * nx; v[1] -= vn * ny; v[2] -= vn * nz; }
      }
    }
  }

  /* ---- where a hand takes a thing ----------------------------------------------------------------------------------------- */
  /* the point of a segment a..b nearest q (in the thing's own axes) */
  function onSeg(q          , a          , b          )           {
    const sx = b[0] - a[0], sy = b[1] - a[1], sz = b[2] - a[2], ss = sx * sx + sy * sy + sz * sz;
    let k = ss > 0 ? ((q[0] - a[0]) * sx + (q[1] - a[1]) * sy + (q[2] - a[2]) * sz) / ss : 0;
    k = k < 0 ? 0 : k > 1 ? 1 : k;
    return [a[0] + sx * k, a[1] + sy * k, a[2] + sz * k];
  }
  /* the point of a triangle nearest q (Ericson's regions) */
  function onTri(q          , a          , b          , c          )           {
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], ap = [q[0] - a[0], q[1] - a[1], q[2] - a[2]];
    const dot = (x          , y          ) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
    const d1 = dot(ab, ap), d2 = dot(ac, ap);
    if (d1 <= 0 && d2 <= 0) return a.slice();
    const bp = [q[0] - b[0], q[1] - b[1], q[2] - b[2]], d3 = dot(ab, bp), d4 = dot(ac, bp);
    if (d3 >= 0 && d4 <= d3) return b.slice();
    const vc = d1 * d4 - d3 * d2;
    if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); return [a[0] + ab[0] * v, a[1] + ab[1] * v, a[2] + ab[2] * v]; }
    const cp = [q[0] - c[0], q[1] - c[1], q[2] - c[2]], d5 = dot(ab, cp), d6 = dot(ac, cp);
    if (d6 >= 0 && d5 <= d6) return c.slice();
    const vb = d5 * d2 - d1 * d6;
    if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); return [a[0] + ac[0] * w, a[1] + ac[1] * w, a[2] + ac[2] * w]; }
    const va = d3 * d6 - d5 * d4;
    if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); return [b[0] + (c[0] - b[0]) * w, b[1] + (c[1] - b[1]) * w, b[2] + (c[2] - b[2]) * w]; }
    const den = 1 / (va + vb + vc), v = vb * den, w = vc * den;
    return [a[0] + ab[0] * v + ac[0] * w, a[1] + ab[1] * v + ac[1] * w, a[2] + ab[2] * v + ac[2] * w];
  }
  const dist = (a          , b          ) => sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
  /* A solid's corners and its edges (two faces that are not one plane meet there), worked out once */
  function featuresOf(g     )      {
    if (g._feat) return g._feat;
    const key = (p          ) => p.map(x => x.toFixed(5)).join(',');
    const verts = new Map                  (), edges = new Map             ();
    for (const t of g.tris) {
      const n = (() => { const u = [t[1][0] - t[0][0], t[1][1] - t[0][1], t[1][2] - t[0][2]], v = [t[2][0] - t[0][0], t[2][1] - t[0][1], t[2][2] - t[0][2]];
        const c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = sqrt(c[0] * c[0] + c[1] * c[1] + c[2] * c[2]) || 1; return [c[0] / l, c[1] / l, c[2] / l]; })();
      for (let i = 0; i < 3; i++) {
        const a = t[i], b = t[(i + 1) % 3], ka = key(a), kb = key(b);
        verts.set(ka, a);
        const k = ka < kb ? ka + '|' + kb : kb + '|' + ka, e = edges.get(k);
        if (e) e.n2 = n; else edges.set(k, { a, b, n1: n, n2: null });
      }
    }
    const E = [...edges.values()].filter(e => !e.n2 || e.n1[0] * e.n2[0] + e.n1[1] * e.n2[1] + e.n1[2] * e.n2[2] < 0.999);
    /* a corner: where its real edges meet (a face's fan of triangles meets at points that are no corner) */
    const ck = new Set        (); for (const e of E) { ck.add(key(e.a)); ck.add(key(e.b)); }
    return (g._feat = { corners: [...ck].map(k => verts.get(k) ), edges: E.map(e => [e.a, e.b]) });
  }
  /* Where on thing t a palm at world point p takes it: {at (its own axes, from its middle), kind, d (m from the palm to it,
     0 inside it)}, or null */
  function holdAt(t     , p          )      {
    const R = t.R, dx = p[0] - t.px, dy = p[1] - t.py, dz = p[2] - t.pz;
    const q = [R[0] * dx + R[3] * dy + R[6] * dz, R[1] * dx + R[4] * dy + R[7] * dz, R[2] * dx + R[5] * dy + R[8] * dz];
    const g = t.geo;
    if (g && g.kind === 'stick') {
      let best      = null;
      for (const pc of g.pieces) {
        const a = onSeg(q, pc.a, pc.b), d = max(0, dist(q, a) - pc.r);
        if (!best || d < best.d) best = { at: a, kind: pc.r * 2 <= 0.09 ? 'wrap' : 'hug', d };
      }
      return best;
    }
    if (g && g.kind === 'poly') {
      let sp                  = null, d = Infinity;
      for (const tr of g.tris) { const c = onTri(q, tr[0], tr[1], tr[2]), e = dist(q, c); if (e < d) { d = e; sp = c; } }
      if (!sp) return null;
      /* inside it (a palm pressed into it): no distance */
      const inside = g.pieces.some((pc            ) => pc.every(pl => pl[0] * q[0] + pl[1] * q[1] + pl[2] * q[2] < pl[3]));
      const dd = inside ? 0 : d, Fz = featuresOf(g);
      let cv                  = null, cd = Infinity;
      for (const v of Fz.corners) { const e = dist(q, v); if (e < cd) { cd = e; cv = v; } }
      if (cv && cd <= dd + GM.corner) return { at: cv.slice(), kind: 'pinch', d: dd };
      let ep                  = null, ed = Infinity;
      for (const e of Fz.edges) { const c = onSeg(q, e[0], e[1]), k = dist(q, c); if (k < ed) { ed = k; ep = c; } }
      if (ep && ed <= dd + GM.edge) return { at: ep, kind: 'edge', d: dd };
      return { at: sp, kind: g.R <= GM.small ? 'wrap' : 'flat', d: dd };
    }
    /* any other thing: its box (a gun, a bar, a crate) */
    const bo = t.box || [t.l / 2, t.w / 2, t.h / 2, 0, 0, 0], c = [0, 0, 0], h3 = [bo[0], bo[1], bo[2]], o3 = [bo[3], bo[4], bo[5]];
    let inside = true;
    for (let i = 0; i < 3; i++) { const lo = o3[i] - h3[i], hi = o3[i] + h3[i]; c[i] = q[i] < lo ? lo : q[i] > hi ? hi : q[i]; if (q[i] < lo || q[i] > hi) inside = false; }
    if (inside) {
      /* on the nearest face */
      let k = 0, best = Infinity, sg = 1;
      for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const e = abs(o3[i] + s * h3[i] - q[i]); if (e < best) { best = e; k = i; sg = s; } }
      c[k] = o3[k] + sg * h3[k];
    }
    const d = inside ? 0 : dist(q, c), thin = 2 * min(h3[0], h3[1], h3[2]) <= 0.09;
    let near = 0; for (let i = 0; i < 3; i++) if (abs(abs(c[i] - o3[i]) - h3[i]) <= GM.edge) near++;
    return { at: c, kind: thin ? 'wrap' : near >= 2 ? 'edge' : 'flat', d };
  }
  /* (Each hand) a thing small enough to sit in the palm is held about its middle: a 7 cm ball taken by a corner turned
     about it at the step's whole rate (80 rad/s) as the fingers' pull on a point off its middle spun it */
  function holdOn(t     , p          )      {
    const H = holdAt(t, p);
    if (H && t.rad != null && t.rad <= GM.whole) { H.at = [0, 0, 0]; H.kind = 'wrap'; }
    return H;
  }
  GM.holdOn = holdOn;

  /* The least a thing moves as at a point of it (its own axes): along each of its axes, 1/m + (r x e)^2 over its turning
     weights; the least of the three (the stiffness set by it holds along every way) */
  function massAt(t     , r          )         {
    const m = t.m, Ix = t.Ix, Iy = t.Iy, Iz = t.Iz;
    const k0 = 1 / m + r[2] * r[2] / Iy + r[1] * r[1] / Iz, k1 = 1 / m + r[2] * r[2] / Ix + r[0] * r[0] / Iz, k2 = 1 / m + r[1] * r[1] / Ix + r[0] * r[0] / Iy;
    return 1 / max(k0, k1, k2);
  }

  /* ---- taking hold and letting go ------------------------------------------------------------------------------------------ */
  /* (Small things in the hand) an arm that is of no use to him (injuries.ts) takes nothing and holds nothing */
  const gone = (u     , side                 )          => { const I = u.injury && u.injury.limbs; return !!I && (side === 'L' || side === -1 ? I.lArm : I.rArm) >= 0.9; };
  GM.armGone = gone;
  function canTake(u     , t     )          {
    if (!t || t.broken || t.aloft || t.onHull) return false;
    /* held another way (in a man's arms, a team's), or by another man's hands */
    if (t.held && (t.held !== u || !t.gripped)) return false;
    if (t.team || t.pair) return false;
    return true;
  }
  /* H: the hold (fingers.ts), or no more than a place and a kind. gap: from the palm to the point it takes, when they met, else as
     they are now. X may be the hand, or the second thing it keeps in its heel (tuckAway). */
  function takeHold(sim     , u     , X     , t     , H     , gap           )       {
    const G = u.ownHands, M = X.main || X;
    /* one thing to a hand: what it still had is let go first (left on the old thing's list, the hand was pulled by both, and the step failed) */
    if (X.t) letGoOf(sim, X);
    const R = t.R, a = H.at, rx = R[0] * a[0] + R[1] * a[1] + R[2] * a[2], ry = R[3] * a[0] + R[4] * a[1] + R[5] * a[2], rz = R[6] * a[0] + R[7] * a[1] + R[8] * a[2];
    const wx = R[0] * t.wx + R[1] * t.wy + R[2] * t.wz, wy = R[3] * t.wx + R[4] * t.wy + R[5] * t.wz, wz = R[6] * t.wx + R[7] * t.wy + R[8] * t.wz;
    const gv = [t.vx + wy * rz - wz * ry, t.vy + wz * rx - wx * rz, t.vz + wx * ry - wy * rx];
    const rel = sqrt((gv[0] - M.v[0]) ** 2 + (gv[1] - M.v[1]) ** 2 + (gv[2] - M.v[2]) ** 2), now = TH.subT != null ? TH.subT : sim.time || 0;
    X.t = t; X.at = a.slice(); X.kind = H.kind; X.since = now; X.tookT = now; X.most = 0; X.H = H; X.goal = null; M.soft = 1;
    X.cap = (H.N && !H.con ? H.N : H.kind === 'flat' ? GM.flat : (HB.grip[H.kind] || 250)) * G.str;
    /* the fingers closing bring the palm and the point it takes together, over GM.draw and not at once: a ball that met the edge of the
       palm is drawn into it as the hand goes on (put together in one substep, it was seen to jump 5 cm) */
    const gx = t.px + rx, gy = t.py + ry, gz = t.pz + rz;
    X.gap = gap ? gap.slice() : [gx - M.p[0], gy - M.p[1], gz - M.p[2]];
    /* the hand's flesh on the two bodies' shared mass: its stiffness and damping */
    const me = massAt(t, a), mu = me * G.m / (me + G.m), wg = 2 * Math.PI * GM.flesh.f;
    X.mt = me; X.mu = mu; X.k = mu * wg * wg; X.c = 2 * GM.flesh.zeta * mu * wg;
    /* the way it is held: its turn in his hand's frame */
    X.q = qmul(qconj(M.fr ? G.qy : G.qh), [t.qw, t.qx, t.qy, t.qz]); M.wq = [0, 0, 0];
    if (!t.grips) t.grips = [];
    t.grips.push(X);
    TH.api.wake(sim, t);
    t.held = u; t.gripped = true; t.host = null; t.hl = null;
    if (TH.setAside) TH.setAside(sim, t);
    GM.stats.holds++;
    if (rel > 1) GM.stats.catches++;
    X.caughtAt = rel;
    if (t.blade && sim.bladeCut) cutBy(sim, u, X, t, H, [M.v[0] - gv[0], M.v[1] - gv[1], M.v[2] - gv[2]]);
    if (sim.requestGridRebuild) sim.requestGridRebuild();
  }
  /* (Small things in the hand) A blade taken where it cuts (hand-props.ts bladeCut: how deep an edge goes by how it is pressed and how fast it came). Each
     fingertip by its own push, the way it presses; a closed hand by the edge that lies in it, if it closed round the blade and not the handle. By the flat,
     between thumb and fingers, nothing. v: his hand's speed against the blade */
  function cutBy(sim     , u     , X     , t     , H     , v          )       {
    const B = t.blade, R = t.R, own = [R[0] * v[0] + R[3] * v[1] + R[6] * v[2], R[1] * v[0] + R[4] * v[1] + R[7] * v[2], R[2] * v[0] + R[5] * v[1] + R[8] * v[2]]; let deep = 0;
    if (H.con) { for (const c of H.con) deep = max(deep, sim.bladeCut(t, c.p, own, c.N || 10, { n: [-c.n[0], -c.n[1], -c.n[2]] })); }
    else {
      let best = Infinity, at      = null; for (let i = 0; i + 1 < B.line.length; i++) { const a = B.line[i], b = B.line[i + 1], s = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], k = max(0, min(1, ((H.at[0] - a[0]) * s[0] + (H.at[1] - a[1]) * s[1] + (H.at[2] - a[2]) * s[2]) / (s[0] * s[0] + s[1] * s[1] + s[2] * s[2] || 1))), q = [a[0] + s[0] * k, a[1] + s[1] * k, a[2] + s[2] * k], d = sqrt((H.at[0] - q[0]) ** 2 + (H.at[1] - q[1]) ** 2 + (H.at[2] - q[2]) ** 2); if (d < best) { best = d; at = q; } }
      if (at && best < GM.round) deep = sim.bladeCut(t, at, own, GM.shut);
    }
    if (deep > 0) { GM.stats.cuts++; X.cut = deep; sim.handCut(u, X.side < 0 ? 'l' : 'r', t, deep); }
  }
  /* (Small things in the hand) What he holds put away in the heel of the same hand, under his last two fingers, and the thumb and the first
     two free to take another: as a man picks up three things with two hands. Small things, and what has a handle no thicker than a broom's (a juggler begins
     with two clubs in one hand). -> true if it went */
  function tuckAway(sim     , X     )          {
    const t = X.t, u = X.u;
    if (!t || X.tuck || t.rad > 0.075 && !(t.hilt && t.hilt.r < 0.02 && t.m < 1.5) || t.grips && t.grips.length > 1) return false;
    const Y      = { main: X, u, side: X.side, t: null, at: null, kind: '', cap: 0, since: 0, k: 0, c: 0, mu: 0, mt: 0, q: null, H: null, gap: [0, 0, 0], letAt: null, most: 0, caughtAt: 0, want: true, goal: null, tookT: 0 };
    const L = t.grips, i = L.indexOf(X), H = X.H; L.splice(i, 1); X.t = null; X.at = null; X.H = null;
    X.tuck = Y; const o = tuckAt(u.ownHands, X), w = X.p;
    takeHold(sim, u, Y, t, H && H.con ? { at: [0, 0, 0], kind: 'wrap', N: HB.grip.wrap * 0.5, r: t.rad * 0.7 } : H, undefined);
    /* from where it is held to where it is kept */
    const R = t.R, a = Y.at, g = [t.px + R[0] * a[0] + R[1] * a[1] + R[2] * a[2], t.py + R[3] * a[0] + R[4] * a[1] + R[5] * a[2], t.pz + R[6] * a[0] + R[7] * a[1] + R[8] * a[2]];
    Y.gap = [g[0] - w[0] - o[0], g[1] - w[1] - o[1], g[2] - w[2] - o[2]];
    X.want = true;
    return true;
  }
  GM.tuckAway = tuckAway;
  function tuckAt(G     , X     )           {
    const o = GM.tuck, b = GM.tuckUp, k = X.tk || 0, c = DM.cos(G.yaw), s = DM.sin(G.yaw), a = o[0] + (b[0] - o[0]) * k, r = (o[1] + (b[1] - o[1]) * k) * X.side;
    return [c * a - s * r, s * a + c * r, o[2] + (b[2] - o[2]) * k];
  }
  GM.tuckAt = tuckAt;
  /* and brought forward to his thumb and fingers again, the front one gone */
  function bringOn(sim     , X     )       {
    const Y = X.tuck, t = Y && Y.t; if (!t || X.t) return;
    const L = t.grips, i = L.indexOf(Y); if (i >= 0) L.splice(i, 1);
    X.tuck = null; X.goal = null;
    takeHold(sim, X.u, X, t, Y.H);
    X.want = true;
  }
  GM.bringOn = bringOn;
  function letGoOf(sim     , X     , slipped          )       {
    const t = X.t;
    if (!t) return;
    const L = t.grips, i = L ? L.indexOf(X) : -1;
    if (i >= 0) L.splice(i, 1);
    X.t = null; X.at = null; X.q = null; X.H = null;
    if (X.main) X.main.tuck = null;
    const M = X.main || X;
    M.lastLet = t; M.letT = M.openT = TH.subT != null ? TH.subT : sim.time || 0;
    if (!L || !L.length) {
      t.grips = null; t.gripped = false;
      if (t.held === X.u) t.held = null;
      t.still = 0; t.asleep = false;
      /* on its way out of his hand, not into him (handle.ts thrownBy) */
      t.thrownBy = X.u; t.thrownUntil = (sim.time || 0) + 0.4;
    }
    if (slipped) GM.stats.slipped++; else GM.stats.lets++;
  }
  GM.letGo = letGoOf; GM.take = takeHold;

  /* His wrist: it turns the thing as his hand turns, on its own weight about each of its own axes at the point held; taken to the
     substep's end, as his hand's pull is. has: the most the hold can turn it by (N m). */
  function wristTurn(sim     , t     , X     , M     , G     , R          , a          , has        , h        , now        )       {
    if (!X.q) return;
    let aq      = null; if (M.turn && !X.main) { const Z = M.turn(now); X.q = Z.q; M.wq = Z.w; aq = Z.a || null; }
    const qt = qmul(M.fr ? G.qy : G.qh, X.q), qn = [t.qw, -t.qx, -t.qy, -t.qz];
    let e = qmul(qt, qn);
    if (e[0] < 0) e = [-e[0], -e[1], -e[2], -e[3]];
    const ebx = R[0] * e[1] + R[3] * e[2] + R[6] * e[3], eby = R[1] * e[1] + R[4] * e[2] + R[7] * e[3], ebz = R[2] * e[1] + R[5] * e[2] + R[8] * e[3];
    const wq = M.wq, wh = M.fr ? [wq[0], wq[1], G.wy + wq[2]] : G.wh;
    const hbx = R[0] * wh[0] + R[3] * wh[1] + R[6] * wh[2], hby = R[1] * wh[0] + R[4] * wh[1] + R[7] * wh[2], hbz = R[2] * wh[0] + R[5] * wh[1] + R[8] * wh[2];
    const ww = 2 * Math.PI * (M.f ? GM.wrist : TB.hold.f), zz = TB.hold.zeta, r2 = a[0] * a[0] + a[1] * a[1] + a[2] * a[2];
    const Ib = [t.Ix, t.Iy, t.Iz], eb = [ebx, eby, ebz], rb = [t.wx - hbx, t.wy - hby, t.wz - hbz], tb = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      const Ig = Ib[k] + t.m * (r2 - a[k] * a[k]), dn = 1 + (2 * zz * ww * h + ww * ww * h * h) * Ig / Ib[k];
      tb[k] = Ig * (ww * ww * (2 * eb[k] - h * rb[k]) - 2 * zz * ww * rb[k]) / dn;
    }
    /* (Small things in the hand) and what he knows is coming: its middle is c from his hand, so moving his hand by A (and holding it up against g) swings it
       unless he turns against that, by c x m (A - g); and a turn he is winding up (aq) wants I aq of him */
    if (M.f && GM.knows) {
      if (aq) { const q = [R[0] * aq[0] + R[3] * aq[1] + R[6] * aq[2], R[1] * aq[0] + R[4] * aq[1] + R[7] * aq[2], R[2] * aq[0] + R[5] * aq[1] + R[8] * aq[2]]; for (let k = 0; k < 3; k++) tb[k] += (Ib[k] + t.m * (r2 - a[k] * a[k])) * q[k]; }
    }
    let tx = R[0] * tb[0] + R[1] * tb[1] + R[2] * tb[2], ty = R[3] * tb[0] + R[4] * tb[1] + R[5] * tb[2], tz = R[6] * tb[0] + R[7] * tb[1] + R[8] * tb[2];
    if (M.f && GM.knows) {
      const A = M.acc, k = GM.knows * t.m, cx = -(R[0] * a[0] + R[1] * a[1] + R[2] * a[2]), cy = -(R[3] * a[0] + R[4] * a[1] + R[5] * a[2]), cz = -(R[6] * a[0] + R[7] * a[1] + R[8] * a[2]), Az = A[2] + TH.g;
      tx += k * (cy * Az - cz * A[1]); ty += k * (cz * A[0] - cx * Az); tz += k * (cx * A[1] - cy * A[0]);
    }
    const most = max(0, min((TB.musc.wr.T[0] + TB.musc.wr.T[1]) / 2 * G.str, has)), T = sqrt(tx * tx + ty * ty + tz * tz);
    if (T > most) { const q = most / T; tx *= q; ty *= q; tz *= q; }
    t.tx += tx; t.ty += ty; t.tz += tz;
  }

  /* ---- the hook: each substep, each thing held by hands --------------------------------------------------------------------- */
  function gripForce(sim     , t     , h        )       {
    const L = t.grips;
    if (!L || !L.length || !GM.on) return;
    const R = t.R, FM = S.fingersModel;
    const wx = R[0] * t.wx + R[1] * t.wy + R[2] * t.wz, wy = R[3] * t.wx + R[4] * t.wy + R[5] * t.wz, wz = R[6] * t.wx + R[7] * t.wy + R[8] * t.wz;
    const now = TH.subT != null ? TH.subT : sim.time || 0;
    for (let i = L.length - 1; i >= 0; i--) {
      const X = L[i], u = X.u, G = u.ownHands, M = X.main || X;
      if (X.t !== t || !X.at) { L.splice(i, 1); if (!L.length) { t.grips = null; t.gripped = false; if (t.held === u) t.held = null; } continue; }   // (a hand on another thing by now)
      if (!G || !(u.alive || u.inBed)) { letGoOf(sim, X); continue; }
      /* taken part of the way through this step by a hand that has already gone that far */
      if (M.doneT != null) { if (now <= M.doneT + 1e-9) continue; M.doneT = null; }
      /* (Each hand) a release timed within the step (the juggler's throw): at its substep, and the hand goes on from there */
      if (X.letAt != null && now >= X.letAt - 1e-9) { X.letAt = null; X.want = false; letGoOf(sim, X); continue; }
      const a = X.at, rx = R[0] * a[0] + R[1] * a[1] + R[2] * a[2], ry = R[3] * a[0] + R[4] * a[1] + R[5] * a[2], rz = R[6] * a[0] + R[7] * a[1] + R[8] * a[2];
      const gx = t.px + rx, gy = t.py + ry, gz = t.pz + rz;
      const gvx = t.vx + wy * rz - wz * ry, gvy = t.vy + wz * rx - wx * rz, gvz = t.vz + wx * ry - wy * rx;
      /* where the hand has it: its palm's middle, and what is left of the gap it closed on (and, tucked, its place in the heel) */
      const age = max(0, now - X.since), xd = min(1, age / GM.draw), left = 1 - xd * xd * (3 - 2 * xd), dl = xd < 1 ? -6 * xd * (1 - xd) / GM.draw : 0;
      let hx = M.p[0] + X.gap[0] * left, hy = M.p[1] + X.gap[1] * left, hz = M.p[2] + X.gap[2] * left;
      if (X.main) { const o = tuckAt(G, M); hx += o[0]; hy += o[1]; hz += o[2]; }
      const dx = hx - gx, dy = hy - gy, dz = hz - gz, d2 = dx * dx + dy * dy + dz * dz;
      const rvx = M.v[0] + X.gap[0] * dl - gvx, rvy = M.v[1] + X.gap[1] * dl - gvy, rvz = M.v[2] + X.gap[2] * dl - gvz;
      /* the hand's flesh pulling the point held to the palm, as it will stand at the substep's end (backward Euler on the two bodies'
         shared mass mu: F = (k (d + h v) + c v) / (1 + (h c + h^2 k) / mu)), no more than the hold has that way (coming up as the
         fingers close); drawn out further than that stretches it, and the slide through the fingers, it is gone */
      const den = 1 + (h * X.c + h * h * X.k) / X.mu;
      let fx = (X.k * (dx + h * rvx) + X.c * rvx) / den, fy = (X.k * (dy + h * rvy) + X.c * rvy) / den, fz = (X.k * (dz + h * rvz) + X.c * rvz) / den;
      const F = sqrt(fx * fx + fy * fy + fz * fz), up = min(1, age / GM.close), H = X.H;
      let cap = X.cap;
      if (FM && FM.on && H && H.kind === 'palm') {
        /* (Small things in the hand) A FLAT HAND does not hold: it presses, and drags by no more than mu times what it presses. What it presses is the
           arm's own push into the face (P) and, with the other hand across from it, the squeeze between the two (S, fingers.ts squeeze):
               into the face -S <= P,   along it no more than mu (P + S)
           Asked for more than that it slides along the face, and off the end of it. */
        const c = H.con[0], n = c.n, nx = R[0] * n[0] + R[1] * n[1] + R[2] * n[2], ny = R[3] * n[0] + R[4] * n[1] + R[5] * n[2], nz = R[6] * n[0] + R[7] * n[1] + R[8] * n[2];
        const Sq = FM.squeeze(X, L) * G.str * (0.15 + 0.85 * up), pull = fx * nx + fy * ny + fz * nz, into = max(-pull, -Sq), lim = H.mu * (into + Sq);
        let tx = fx - pull * nx, ty = fy - pull * ny, tz = fz - pull * nz; const Tq = sqrt(tx * tx + ty * ty + tz * tz);
        if (Tq > lim) {
          const q = lim / Tq, s = (Tq - lim) / X.k / Tq, wx1 = s * tx, wy1 = s * ty, wz1 = s * tz, p = [a[0] + R[0] * wx1 + R[3] * wy1 + R[6] * wz1, a[1] + R[1] * wx1 + R[4] * wy1 + R[7] * wz1, a[2] + R[2] * wx1 + R[5] * wy1 + R[8] * wz1];
          tx *= q; ty *= q; tz *= q; if (!FM.onFace(t, H.i, p)) { letGoOf(sim, X, true); continue; }
          X.at = p; H.at = p; c.p = p;
        }
        if (dx * nx + dy * ny + dz * nz > GM.slip && pull >= Sq) { letGoOf(sim, X, true); continue; }
        M.soft = Sq > 0 && Tq > lim * GM.spare ? max(0.05, GM.spare * lim / Tq) : min(1, M.soft + h / GM.easeT);
        fx = tx - into * nx; fy = ty - into * ny; fz = tz - into * nz;
        t.fx += fx; t.fy += fy; t.fz += fz;
        t.tx += ry * fz - rz * fy; t.ty += rz * fx - rx * fz; t.tz += rx * fy - ry * fx;
        wristTurn(sim, t, X, M, G, R, a, H.twist * (into + Sq) / c.N, h, now);
        if (X.main) { const l = M.load; l[0] -= fx; l[1] -= fy; l[2] -= fz; continue; }
        FM.touch(sim, G, X, h);
        stepHand(sim, G, X, h, X.push[0] - fx, X.push[1] - fy, X.push[2] - fz);
        continue;
      }
      if (FM && FM.on && H && (H.con || H.axis) && F > 1e-9) {
        const e = [(R[0] * fx + R[3] * fy + R[6] * fz) / F, (R[1] * fx + R[4] * fy + R[7] * fz) / F, (R[2] * fx + R[5] * fy + R[8] * fz) / F];
        cap = FM.capAlong(H, e) * G.str;
      }
      cap *= 0.15 + 0.85 * up;
      const out = cap / X.k + GM.slip;
      if (d2 > out * out) { letGoOf(sim, X, true); continue; }
      if (d2 > (X.most || 0)) X.most = d2;
      { const q = GM.spare * cap / max(F, 1e-6); M.soft = q < M.soft ? max(0.05, q) : min(1, M.soft + h / GM.easeT); }
      if (F > cap) { const q = cap / F; fx *= q; fy *= q; fz *= q; }
      t.fx += fx; t.fy += fy; t.fz += fz;
      t.tx += ry * fz - rz * fy; t.ty += rz * fx - rx * fz; t.tz += rx * fy - ry * fx;
      wristTurn(sim, t, X, M, G, R, a, FM && FM.on && H && H.twist ? H.twist * (0.15 + 0.85 * up) * G.str : cap * (GM.lever[X.kind] || 0.03), h, now);
      /* what is tucked weighs on the hand that keeps it */
      if (X.main) { const l = M.load; l[0] -= fx; l[1] -= fy; l[2] -= fz; continue; }
      /* his hand: his arm's push, less what holding it takes, and what it presses against */
      if (FM) FM.touch(sim, G, X, h);
      stepHand(sim, G, X, h, X.push[0] - fx, X.push[1] - fy, X.push[2] - fz);
    }
  }
  (TH.forces || (TH.forces = [])).push(gripForce);

  /* ---- an empty hand, one substep: what it touches, what it closes on, where it goes ------------------------------------------- */
  function freeHand(sim     , u     , G     , X     , h        )       {
    const FM = S.fingersModel, now = TH.subT != null ? TH.subT : sim.time || 0;
    /* sent to a place on a thing: there, it closes on that place. Kept from it (something in the way, the thing gone), it gives it up. */
    const g = X.goal;
    if (g) {
      const q = goalAt(X, now), d = dist(X.p, q.q);
      if (!canTake(u, g.t) || gone(u, X.side) || sim.things.indexOf(g.t) < 0) X.goal = null;
      else if (q.x > 0.8 && d < 0.012 || q.x >= 1 && d < 0.03 && now - g.t0 > g.T + 0.05) { const H = g.H; X.goal = null; takeHold(sim, u, X, g.t, H); }
      else if (now - g.t0 > g.T + 0.6) X.goal = null;
    } else if (X.want && X.near.length && !gone(u, X.side)) {
      /* open, and wanting to hold: it closes on the nearest thing in its palm; one leaving it is let go by */
      let best      = null, bd = GM.palm;
      for (const t of X.near) {
        if (!canTake(u, t) || t === X.lastLet && now - X.letT < GM.close * 1.5 || t.m > 40 || X.tuck && X.tuck.t === t) continue;   // (what is in its own heel already it does not take again: it had a cube twice over)
        const N = S.solidsModel.nearest(t, X.p); if (N.d > bd) continue;
        const v = TH.api.velAt(t, N.p[0], N.p[1], N.p[2]), away = (v[0] - X.v[0]) * -N.n[0] + (v[1] - X.v[1]) * -N.n[1] + (v[2] - X.v[2]) * -N.n[2];
        /* (Small things in the hand) of a thing with a handle it waits for the handle, while that is still coming nearer: a knife met by its guard, or a
           bottle by its shoulder, was closed on 4 cm short of it and slid out of a flat palm */
        if (t.hilt && !t.asleep && FM && FM.on) { const w = FM.toHilt(t, X.p), q = TH.api.velAt(t, w.p[0], w.p[1], w.p[2]); if (w.d > GM.palm && (q[0] - X.v[0]) * (w.p[0] - X.p[0]) + (q[1] - X.v[1]) * (w.p[1] - X.p[1]) + (q[2] - X.v[2]) * (w.p[2] - X.p[2]) < 0) continue; }
        if (!t.asleep && away > 0.3 && N.d > 0.004) continue;
        bd = max(0, N.d); best = t; if (N.d <= 0) break;
      }
      if (best) takeHold(sim, u, X, best, FM && FM.on ? FM.closeOn(sim, u, X.side, best, X.p, G.yaw) : holdOn(best, X.p));
    }
    if (FM && FM.on) FM.touch(sim, G, X, h); else X.push[0] = X.push[1] = X.push[2] = 0;
    stepHand(sim, G, X, h, X.push[0], X.push[1], X.push[2]);
  }

  /* ---- each step: where his hands want to be; empty hands moved, with the things in their own substeps when any of them moves ----- */
  function gripsStep(sim     , dt        )       {
    if (!GM.on || !sim._grippers) return;
    const FM = S.fingersModel, live = !!(sim.things && sim.things.some((t     ) => !t.asleep || t.held || t.wakeNow));
    for (const u of sim._grippers) {
      const G = u.ownHands;
      if (!G) { sim._grippers.delete(u); continue; }
      if (!(u.alive || u.inBed)) { for (const X of [G.L, G.R]) { if (X.tuck) letGoOf(sim, X.tuck); letGoOf(sim, X); X.goal = null; } continue; }
      for (const X of [G.L, G.R]) if (X.p) { const q = X.p0 || (X.p0 = [0, 0, 0]); q[0] = X.p[0]; q[1] = X.p[1]; q[2] = X.p[2]; }
      aim(sim, u, G, dt);
      for (const X of [G.L, G.R]) {
        if (X.t && (!X.want && X.letAt == null || gone(u, X.side))) letGoOf(sim, X);
        if (X.t && sim.things.indexOf(X.t) < 0) letGoOf(sim, X);
        if (X.tuck && sim.things.indexOf(X.tuck.t) < 0) letGoOf(sim, X.tuck);
        if (!X.tuck) X.tk = 0; else { const up = X.goal || X.low || X.t && (sim.time || 0) - X.tookT < GM.tilted ? 1 : 0; if (X.tk !== up) { X.tk += (up - X.tk) * (1 - DM.exp(-dt / GM.tilt)); if (abs(up - X.tk) < 1e-3) X.tk = up; } }
        X.floor = sim.heightAt ? sim.heightAt(X.p[0], X.p[1]) + 0.02 : null;
        if (FM && FM.on) FM.nearHand(sim, X, dt, X.near); else X.near = sim.things || [];
        X.sub = live; X.doneT = null;
        if (X.t || live) continue;
        /* nothing else moves: his hand alone, in the same substeps (thingsStep will not run them) */
        const n = max(1, Math.ceil(dt / TH.hmax - 1e-9)), h = dt / n, t1 = sim.time || 0;
        for (let s = 0; s < n && !X.t; s++) {
          TH.subT = t1 - dt + (s + 1) * h; freeHand(sim, u, G, X, h);
          /* it has taken something: that is awake now, and its substeps go on from here (gripForce) */
          if (X.t) X.doneT = TH.subT;
        }
        TH.subT = t1;
      }
    }
    GM.stats.steps++;
  }
  /* the things' own substeps move his empty hands with them */
  (TH.subs || (TH.subs = [])).push(function (sim     , h        )       {
    if (!GM.on || !sim._grippers) return;
    for (const u of sim._grippers) {
      const G = u.ownHands; if (!G || !(u.alive || u.inBed)) continue;
      for (const X of [G.L, G.R]) if (X.sub && !X.t && X.stepT !== TH.subT) freeHand(sim, u, G, X, h);
    }
  });
  GM.step = gripsStep;
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'grips',
    reads: ['things', 'men'], writes: ['things'],
    phase: 'end', before: ['things'], after: ['chassis', 'aboard'],
    when: (sim     ) => GM.on && !!(sim._grippers && sim._grippers.size),
    run(sim     , dt        ) { gripsStep(sim, dt); },
  });

  /* ---- the battle's words for them ----------------------------------------------------------------------------------------- */
  /* His hands his own (or given back): u.ownHands made, both hands at rest before him */
  P.handsOwn = function (           u     , on          )      {
    if (!u) return null;
    if (on === false) {
      const G = u.ownHands, T = u.throwing;
      /* (Small things in the hand) with his arm back to throw he thinks better of it first: given back to his section with it held there, he stood so for good. And
         a gun of his own that is in them he keeps, as his own */
      if (G && T && T.own && T.own.wait && !T.released && !(this.throwDown && this.throwDown(u)) && this.handsAbort) this.handsAbort(u);
      if (G && G.gun && G.gun.item && (G.L.t === G.gun || G.R.t === G.gun) && this.kitTakeNow && this.kitTakeNow(u, G.gun.item)) { const t = G.gun; G.gun = null; for (const X of [G.L, G.R]) if (X.t === t) letGoOf(this, X); if (this.things.indexOf(t) >= 0) this.thingRemove(t); }
      if (G) { for (const X of [G.L, G.R]) { if (X.tuck) letGoOf(this, X.tuck); letGoOf(this, X); } }
      u.ownHands = null;
      if (this._grippers) this._grippers.delete(u);
      return null;
    }
    return handsOf(this, u);
  };
  /* One hand: where he wants it (loc: ahead, right, up from his eye, m; or at3: a place in the world) and whether it holds */
  /* (It was P.handTo until 7.427, the name chassis.ts has for the hand that lifts a vehicle by its corner: this one, loaded later,
     took that one's place, and the vehicles' hand stopped working.) */
  P.handWant = function (           u     , side        , o     )      {
    const G = handsOf(this, u), X = side === 'L' ? G.L : G.R;
    if (o.loc) { X.loc = o.loc.slice(); X.at3 = null; }
    if (o.at3 !== undefined) X.at3 = o.at3 ? o.at3.slice() : null;   // null: no place of its own, back to where it is held out
    if (o.want != null) X.want = !!o.want;
    return X;
  };
  /* (Small things in the hand) One hand sent to what his eye has found (fingers.ts FM.pick's), to take it there: -> the hold it will have, or null
     (nothing there a hand can take). It goes in its own time and closes when it is there. */
  P.handTake = function (           u     , side        , k     )      {
    const FM = S.fingersModel; if (!FM || !FM.on || !k || !k.t) return null;
    const G = handsOf(this, u), X = side === 'L' ? G.L : G.R, sg = side === 'L' ? -1 : 1;
    if (X.t || !canTake(u, k.t) || gone(u, side)) return null;
    const V = G.V || viewOf(this, u, G); G.yaw = V.yaw;
    if (!X.p) aim(this, u, G, 0);
    const H = k.hold || FM.holdFor(this, u, sg, k, V.yaw), g = FM.placeOf(k.t, H.at);   // (k.hold: one worked out already, as for two hands)
    /* as far as his arm has to go, from its shoulder as it is to its shoulder as he will be bent; and longer when he must bend to it: his trunk is slower than his arm */
    const F = frameOf({ yaw: V.yaw, pitch: 0 }), q = u.posture === 'prone' ? [0, 0, 0, 0] : bendFor(this, G, V, F, sg, g), a = shoulderAt(G, V, F, sg, G.lean), b = shoulderAt(G, V, F, sg, q);
    const d = sqrt((X.p[0] - a[0] - g[0] + b[0]) ** 2 + (X.p[1] - a[1] - g[1] + b[1]) ** 2 + (X.p[2] - a[2] - g[2] + b[2]) ** 2), more = max(0, sqrt(q[0] * q[0] + q[1] * q[1]) - sqrt(G.lean[0] ** 2 + G.lean[1] ** 2)) + 1.5 * max(0, q[2] - G.lean[2]);
    X.goal = { t: k.t, H, p0: X.p.slice(), s0: X.sw.slice(), v0: X.v.slice(), t0: this.time || 0, T: max(GM.goMin, GM.go[0] + GM.go[1] * d + GM.go[2] * more), out: H.c ? min(0.05, 0.25 * d) : 0 };
    X.want = true;
    return H;
  };
  /* his eye, from the page (the man in the player's hands): where it is and which way it looks */
  P.handsView = function (           u     , V     )       {
    const G = handsOf(this, u);
    G.view = { x: V.x, y: V.y, z: V.z, yaw: V.yaw, pitch: V.pitch, t: this.time || 0 };
  };
  /* A thing's turn from its three axes in the world (its length F, across R, up U: x, y, z in its own frame), as a
     quaternion (the trace's largest term first, for the root) */
  function quatCols(F          , R          , U          )           {
    const m00 = F[0], m01 = R[0], m02 = U[0], m10 = F[1], m11 = R[1], m12 = U[1], m20 = F[2], m21 = R[2], m22 = U[2], tr = m00 + m11 + m22;
    let q          ;
    if (tr > 0) { const s = sqrt(tr + 1) * 2; q = [0.25 * s, (m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s]; }
    else if (m00 > m11 && m00 > m22) { const s = sqrt(1 + m00 - m11 - m22) * 2; q = [(m21 - m12) / s, 0.25 * s, (m01 + m10) / s, (m02 + m20) / s]; }
    else if (m11 > m22) { const s = sqrt(1 + m11 - m00 - m22) * 2; q = [(m02 - m20) / s, (m01 + m10) / s, 0.25 * s, (m12 + m21) / s]; }
    else { const s = sqrt(1 + m22 - m00 - m11) * 2; q = [(m10 - m01) / s, (m02 + m20) / s, (m12 + m21) / s, 0.25 * s]; }
    const n = sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]) || 1;
    return [q[0] / n, q[1] / n, q[2] / n, q[3] / n];
  }
  /* Where a hand holds a thing of its kind (throwing.ts TB.grips: a rifle by its pistol grip, the right hand, and its
     handguard, the left; a pistol by its grip, the right; a crate by its rope handles), in the world now. -> [x, y, z] or
     null (no such grip: any point of it is a hold, holdOn) */
  P.thingGripPoint = function (           t     , side        )      {
    const f = TB.grips && t && TB.grips[t.kind];
    if (!f || !TB.gripWorld) return null;
    const G0 = f(t), g = side === 'L' ? G0[1] : G0[0];
    return g ? TB.gripWorld(t, g) : null;
  };
  /* (Each hand) The gun in his hands made a thing his hands hold (V and a mouse button, pov-control.ts): out of his kit
     as its own body (kit.ts kitLetGoLong for his long gun, kitLetGoGun for a pistol; things.ts thingOfItem, as a gun
     thrown is), where it is in his hands (pose {p: its middle, F along it, R across, U up}, as the page draws it; else
     before him at his hands' height), moving as he moves, and the hands that are asked (sides {L, R}) taken at once
     where a hand holds such a gun (pose.at { L, R }: where each is on it as it is drawn). Each hand keeps its place in his eye's frame, so the gun turns as his eye turns. From
     then it is held as any thing is held: let go, it falls, or flies with what his hands gave it; it is his weapon again
     only when it is taken up into his kit (kit.ts kitTakeNow). -> the thing, or null (no gun in his hands to take out) */
  P.handsTakeWeapon = function (           u     , pose     , sides     )      {
    if (!GM.on || !u || !u.alive || u.carry || u.vehicle || !this.thingOfItem) return null;
    const sec = u.activeSlot === 'secondary';
    const it = sec ? (this.kitLetGoGun ? this.kitLetGoGun(u, 'in his hands') : null) : (this.kitLetGoLong ? this.kitLetGoLong(u, 'in his hands') : null);
    if (!it) return null;
    const G = handsOf(this, u), V = viewOf(this, u, G), Fr = frameOf(V);
    const F = pose && pose.F || Fr.f, Rr = pose && pose.R || Fr.r, U = pose && pose.U || Fr.u;
    const p = pose && pose.p || [V.x + Fr.f[0] * 0.45 - Fr.u[0] * 0.25, V.y + Fr.f[1] * 0.45 - Fr.u[1] * 0.25, V.z + Fr.f[2] * 0.45 - Fr.u[2] * 0.25];
    const t = this.thingOfItem(it, { x: p[0], y: p[1], z: p[2], yaw: DM.atan2(F[1], F[0]) });
    if (!t) return null;
    const q = quatCols(F, Rr, U);
    t.qw = q[0]; t.qx = q[1]; t.qy = q[2]; t.qz = q[3]; TH.api.matrix(t);
    t.vx = u._vx || 0; t.vy = u._vy || 0; t.vz = 0; t.wx = 0; t.wy = 0; t.wz = 0;
    t.asleep = false; t.still = 0;
    /* a gun of one grip (a pistol) in the hand that asked (his right, if both did); of two, each hand on its own */
    const one = !(TB.grips[t.kind](t)[1]), want = (s        ) => !sides || !!sides[s];
    let held = 0;
    for (const side of ['R', 'L']) {
      if (!want(side) || one && side === 'L' && want('R')) continue;
      const w = pose && pose.at && pose.at[side] || (one ? TB.gripWorld(t, TB.grips[t.kind](t)[0]) : this.thingGripPoint(t, side));
      if (!w) continue;
      const X = side === 'L' ? G.L : G.R, d = [w[0] - V.x, w[1] - V.y, w[2] - V.z];
      X.p = w.slice(); X.v = [t.vx, t.vy, t.vz]; X.want = true; X.at3 = null;
      X.loc = [d[0] * Fr.f[0] + d[1] * Fr.f[1] + d[2] * Fr.f[2], d[0] * Fr.r[0] + d[1] * Fr.r[1] + d[2] * Fr.r[2], d[0] * Fr.u[0] + d[1] * Fr.u[1] + d[2] * Fr.u[2]];
      const H = holdOn(t, w);
      X.fr = 0;   // a gun out of his kit points where he looks, up and down too
      if (H) { takeHold(this, u, X, t, H); held++; }
    }
    /* a hand that did not take it goes from where it was on it */
    if (pose && pose.at) for (const side of ['R', 'L']) { const X = side === 'L' ? G.L : G.R; if (!X.t && pose.at[side]) { X.p = pose.at[side].slice(); X.v = [t.vx, t.vy, 0]; } }
    /* no hand on it: it never left him (back into his kit; its body goes with its item, things.ts syncItems) */
    if (!held) { if (this.kitTakeNow) this.kitTakeNow(u, it); return null; }
    G.gun = t;
    return t;
  };
  /* (Small things in the hand) A bottle broken in his hand: if he had it by the neck, the neck stays in it */
  if (S.propsModel && S.propsModel.onBreak) S.propsModel.onBreak.push(function (sim     , w     )       {
    const n = w.neck, FM = S.fingersModel; if (!n || !n.hilt || !w.held || !FM || !FM.closeOn) return;
    for (const X of w.held.slice()) {
      const M = X.main || X, G = X.u && X.u.ownHands; if (!G || M.t || n.held) continue;
      const H = FM.closeOn(sim, X.u, M.side, n, M.p, G.yaw); if (H && H.axis && H.d < 0.04) { takeHold(sim, X.u, M, n, H); M.want = true; }
    }
  });
  /* (Each hand) the turn his wrist holds what that hand holds at, in his hand's frame (his eye's: ahead, right, up), as a
     quaternion [w, x, y, z]: his wrist turns it there in its own time, no harder than a wrist can (gripForce) */
  P.handHoldTurn = function (           u     , side        , q          )       {
    const G = u && u.ownHands, X = G && (side === 'L' ? G.L : G.R);
    if (X && X.t && q && q.length === 4) X.q = q.slice();   // (in X.fr's frame: his eye's, or his body's, level)
  };
  /* what a hand holds, for the drawing and the page */
  P.handHolds = function (           u     , side        )      {
    const G = u && u.ownHands;
    if (!G) return null;
    const X = side === 'L' ? G.L : G.R;
    return { p: X.p, v: X.v, t: X.t, kind: X.kind, want: X.want, s: X.s, tuck: X.tuck ? X.tuck.t : null, H: X.H, goal: X.goal };
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* GENERATED from src/throwing.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The throw 7.205 — a throw is a body's, from his feet to his fingers.

   Until now a thrown thing left a man's hands at a speed worked from one number (handle.ts throwSpeed: the work his
   arms could put in, shared with the arm's own mass), while the figure moved two hands between three sites on a timer
   and the thing hung back on its hold's spring: no stride, no turn of the hips, no arm left behind and whipped through,
   so a sandbag and a grenade went the same robotic way. Here a throw is the man's body moving, by the laws a body moves
   by, and what leaves his hand is what that motion gave it.

     THE CHAIN     His body as a chain of parts, each with its own mass where his build puts it (de Leva 1996's shares of
                   his mass, at their own places along each part, two points to a limb so each turns as heavily as it
                   does): his legs and hips, his trunk, his head, his upper arm, his forearm, his hand, and the thing in his
                   hand (six points round its middle, so it turns as heavily as it does). Their joints are the ways a
                   thrower moves: the hips carried forward over the stride (s) and raised by the legs (e), the hips turned
                   (yp), the trunk turned on the hips (yt), bent forward (ft) and leaned sideways (rt), the upper arm swung
                   across (al) and raised (be), turned in on itself (ga), the elbow (ka) and the wrist (wr).
     ITS LAW       Lagrange's: M(q) q'' = tau - b(q, q'), M the mass every joint must move (each point's mass times how
                   far it goes for that joint, summed), b what the motion already under way and gravity ask of each joint
                   (the Coriolis and centripetal pull of the whip, worked here from each point's own acceleration with
                   the joints held: its second difference along the motion). Stepped at a millisecond.
     HIS MUSCLES   Each joint is turned by muscle: tau = a T h(w/W). T the most it gives held still (his strength), a how
                   much of it is called on (rising over 40 ms from when it is called: the effort), h Hill's law, a muscle
                   giving less the faster it shortens (none at W) and more while it is stretched (to 1.4). So a heavy
                   thing, which the same muscles cannot speed as fast, is thrown slower by every joint at once, and a
                   light one is thrown as fast as the joints can go: that is why a grenade goes at 20 m/s and a sandbag
                   at 4, out of one law and no table.
     THE WHIP      Called in order from the ground up (the hips, the trunk, the arm across, the arm turned in, the elbow,
                   the wrist: Putnam 1993's proximal-to-distal sequence, which every fast throw shows), each part is
                   thrown forward while the next is still behind it; the front foot's brace stops the hips, and what they
                   carried goes on up the chain. Nothing is written for the lay-back of the arm or the lag of the hand:
                   they come out of the chain.
     THE WAYS      How a thing is thrown is by its weight and its shape, and whether he has a hand free (STYLES): a ball, a
                   grenade, a stone or a pistol overarm from a stride; a bag tossed underarm (a cornhole bag); a heavy thing
                   swung up from between his knees in both hands; pushed from his chest; heaved from over his head; swung
                   round from his hip. Each is where his body starts (the cocked position at his front foot's landing), the
                   order and the share in which his muscles are called, and when he lets go.
     LETTING GO    He lets go when the thing is going the way he means it to go: rising through his launch angle
                   (underarm, swung, pushed) or falling through it (over the top). Late or early by his own timing (a
                   novice by a hundredth of a second, a thrower by two thousandths: Hore et al. 1996), and the angle
                   it leaves at is out by however far the hand has turned in that time. What it takes with it is the
                   hand's own speed and its turn.
     HOW HARD      The man picks his effort for where he wants it to land from what he believes his throw does (three
                   throws of his own body at a third, two thirds and all of his effort, the angle he means), and his
                   belief is out by a little for a trained man and more for a raw one. His muscles' own noise grows with
                   how hard he calls on them (Harris & Wolpert 1998: noise in proportion to force), so a throw at full
                   effort strays most.

   Everything is in the thrower's own frame (x toward the target, y to his left, z up, from the ground under him) and
   put into the battle's frame by where he stands and the way he throws. The battle steps nothing here per frame: a throw
   is worked out once, in full, when he begins it (some milliseconds), and the hands (handle.ts), the hold on the thing,
   its release and the drawing (gl-world.ts) all read the one record.

   S.throwModel.on false: handle.ts throws as it did (the work law and the three sites). EST unless a source is named. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const DM = root.CinderDMath;
  const sin = DM.sin, cos = DM.cos, sqrt = Math.sqrt, abs = Math.abs;
  const clamp = (v        , a        , b        ) => v < a ? a : v > b ? b : v;
  const G = 9.81;

  /* the joints, in the order of q */
  const S_ = 0, E_ = 1, YP = 2, YT = 3, FT = 4, RT = 5, AL = 6, BE = 7, GA = 8, KA = 9, WR = 10, N = 11;
  const NAMES = ['s', 'e', 'yp', 'yt', 'ft', 'rt', 'al', 'be', 'ga', 'ka', 'wr'];

  const TB      = {
    on: true,
    dt: 0.002,               // s: the chain's step (its holds and stops stepped implicitly: 1 ms gives the same throws within 2 %)
    sample: 0.005,           // s: the record kept for the hands and the drawing
    /* de Leva (1996), adult men: each part's share of the body's mass, its middle's place along it from the joint
       nearer the trunk, and its radius of gyration about that middle, as shares of its length */
    seg: {
      hand: { m: 0.0061, c: 0.362, r: 0.288 },        // c, r of the whole hand, wrist to fingertip
      forearm: { m: 0.0162, c: 0.4574, r: 0.276 },
      upperArm: { m: 0.0271, c: 0.5772, r: 0.285 },
      head: { m: 0.0694 },
      trunkUp: { m: 0.1596 }, trunkMid: { m: 0.1633 }, pelvis: { m: 0.1117 },
      leg: { m: 0.1416 + 0.0433 + 0.0137 },          // thigh, shank, foot
    },
    /* his muscles, the standard man's: at each joint the most it turns held still, each way (N m; N for the legs'
       carry and lift), and how fast it turns with nothing to turn (rad/s; m/s) (EST from the dynamometry bands: see
       UPDATE-THROW-7201.md for the sources and the checks against pitching and the medicine ball) */
    musc: {
      s: { T: [420, 1400], W: [3.2, 3.2] },        // forward over his stride, and the front leg's brace against it (N, m/s)
      e: { T: [1200, 600], W: [2.6, 2.6] },        // the legs straightening, over his weight held (N, m/s)
      yp: { T: [600, 600], W: [14, 14] },          // the hips turned by the legs against the ground (two feet's grip at his stance's width)
      yt: { T: [220, 220], W: [14, 14] },          // the trunk turned on the hips (the obliques: long levers, slow; 69 N m held in a dynamometer's chair, more thrown: set so the standard man throws a grenade the field manual's 35 m)
      ft: { T: [200, 400], W: [8, 8] },            // the trunk bent forward / straightened (abdomen; both hips' extensors, about 200 N m each: Anderson 2007)
      rt: { T: [220, 220], W: [7, 7] },
      al: { T: [120, 80], W: [18, 18] },           // the arm swung across the chest (the pectoral) / back
      be: { T: [80, 90], W: [17, 17] },            // raised / brought down (77 N m at 90 degrees; 15-17.6 rad/s unloaded)
      ga: { T: [40, 50], W: [40, 40] },            // turned out / in (internal rotation, the throw's own: 47 N m held; short levers, fast)
      ka: { T: [55, 50], W: [19, 27] },            // the elbow bent (50 N m, 18.6-19.9 rad/s) / straightened (43-52 N m, 25.6-27.9 rad/s)
      wr: { T: [16, 12], W: [30, 30] },            // the wrist bent forward / back
    },
    hillK: 0.6,              // Hill's a/F0 for a whole joint (a muscle's own is 0.25; a joint's many fibres and changing levers flatten it)
    ecc: 0.4,                // how much more a muscle gives while it is stretched (to 1.4 of held)
    rise: 0.04,              // s: a muscle's force coming up once it is called (EMG to force)
    hold: { f: 5, zeta: 1 }, // the muscles holding a joint where he wants it: Hz, share of critical
    limit: { f: 15, zeta: 0.7 },   // the end of a joint's range: the tissues' stop
    /* how much a man's own timing and muscles vary, a raw man (0) to a thrower (1) (EST: Hore et al. 1996 for the
       release, a hundredth of a second untrained against two to three thousandths; Harris & Wolpert 1998 for force
       noise; his belief of his own throw a tenth out untrained) */
    vary: { release: [0.007, 0.002], force: [0.07, 0.025], belief: [0.10, 0.03], aim: [0.05, 0.015] },
    /* the throws a man is told to make and how they choose (choose()) */
    oneHandMax: 2.5,         // kg: overarm, one hand, to this (a hand closes round it: a grenade, a pistol, a stone)
    stats: { runs: 0, throws: 0, cached: 0, ms: 0 },
  };
  S.throwModel = TB;

  /* ---- his body for the chain ---------------------------------------------------------------------------------------- */

  /* What the chain needs of a man: his parts' lengths and masses, his strength and speed. From the battle's record of his
     body (physique.ts S.bodyOf), the standard man when there is none. Kept on the record, made once. */
  function chainBody(sim     , u     )      {
    const b = sim && u && sim.bodyOf ? sim.bodyOf(u) : (S.bodySizeModel && S.bodySizeModel.standard) || null;
    if (b && b._chain) return b._chain;
    const H = b && b.stature || 1.75, M = b && b.mass || 80, sg = b && b.seg || null;
    const g0 = S.bodySizeModel ? S.bodySizeModel.seg : { shoulderH: 0.818, hipH: 0.53, upperArm: 0.186, forearm: 0.146, hand: 0.108, shoulderW: 0.259, hipW: 0.191 };
    const L = (k        ) => sg && sg[k] ? sg[k] : g0[k] * H;
    const hipH = L('hipH'), shH = L('shoulderH');
    /* his talent's speed: a quicker man's muscles shorten faster (EST: a fifth either way across the spread) */
    const tl = sim && u && sim.talentOf ? sim.talentOf(u) : null, spd = tl && tl.attr && tl.attr.speed != null ? tl.attr.speed : 0.5;
    const B = {
      H, M, hipH, trunk: shH - hipH, hw: L('shoulderW') / 2, hipW: L('hipW'),
      ua: L('upperArm'), fa: L('forearm'), hd: L('hand'),
      str: b && b.strength && b.strength.index || 1, quick: 0.82 + 0.36 * spd,
      key: '',
    };
    B.key = [H.toFixed(2), Math.round(M), B.str.toFixed(2), B.quick.toFixed(2)].join(',');
    if (b && !Object.isFrozen(b)) b._chain = B;
    return B;
  }
  TB.chainBody = chainBody;

  /* ---- the thing in his hand ------------------------------------------------------------------------------------------ */

  /* What the chain needs of a thing: its mass and size, and where it sits in his hand. A thing of things.ts, or a spec
     {m, l, w, h, kind} (a grenade, a ball: the drill's). */
  function objOf(t     )      {
    if (!t) return { m: 0, l: 0.05, w: 0.05, h: 0.05, kind: 'none' };
    return { m: t.m, l: t.l || 0.07, w: t.w || 0.07, h: t.h || 0.07, kind: t.kind || 'ball', id: t.id, hang: t.K ? t.K.shape === 'bag' : /bag/.test(t.kind || '') };
  }
  TB.objOf = objOf;

  /* ---- the ways of throwing --------------------------------------------------------------------------------------------

     Each: one or two hands; the forearm's turn (pron: the palm forward for an underarm swing); the joints his muscles
     move (drive: [joint, which way, when called (s from his front foot's landing), share]); those they hold where he
     wants them (the rest); where his body is before he begins (ready), where the throw starts (set: cocked, his front
     foot landing) and how fast he is coming into it (setV); his feet (the stance and the step); how he lets go (rel:
     'fall' over the top, 'rise' swung up, 'az' swung round); and the angle he means it to leave at by default. Angles
     in radians, lengths in metres in his frame, at full effort (a gentler throw winds up less). */
  const STYLES      = {
    /* Overarm, one hand, from a stride: a ball, a grenade, a stone, a pistol, a magazine. Cocked at the front foot's
       landing with the hips half open and the shoulders closed (the left side to the target), the arm out at shoulder
       height, the elbow bent, the forearm up, the wrist back; then hips, trunk, the arm across, the arm turned in, the
       elbow, the wrist. (Fleisig et al. 1996: the cocked position at foot contact.) */
    over: {
      hands: 1, pron: 0, rel: 'fall', el: 0.2, wind: 0.42, windKg: 0.05, follow: 0.42, slot: { at: 0.15, be: 0.35, rt: 0.6, ft: -0.6, fk: -0.9 },
      ready: { s: 0, e: -0.02, yp: 0, yt: 0, ft: 0.05, rt: 0, al: 1.4, be: 0.55, ga: 0, ka: 1.7, wr: 0 },
      set: { s: 0.12, e: -0.07, yp: -0.95, yt: -0.6, ft: -0.08, rt: 0.12, al: -0.35, be: 1.62, ga: 0.8, ka: 1.65, wr: -0.6 },
      setV: { s: 1.6, yp: 3 },
      brace: 0.0,              // s: the front foot is down: its brace from the start
      /* [joint, which way, lag (s), share, called when this joint is at its best (else at lag from the landing)] */
      /* the arm across, turned in, the elbow and the wrist called by how far round his chest has come (his trunk's turn,
         the hips' and the trunk's on them together): Fleisig's arm is laid back while the trunk turns, and goes only as
         the chest comes square to the target */
      drive: [[YP, 1, 0, 1], [YT, 1, 0.02, 1], [FT, 1, 0.03, 0.7], [RT, -1, 0.03, 1], [AL, 1, 0, 1, { yaw: -1.25 }], [GA, -1, 0, 1, { yaw: -0.6 }], [KA, -1, 0.02, 0.5, { yaw: -0.1 }], [WR, 1, 0.03, 1, { yaw: -0.1 }]],
      end: { yp: 0.35, yt: 0.4, ft: 0.7, rt: -0.3, al: 1.7, be: 1.3, ga: -1.2, ka: 0.6, wr: 0.6 },
      feet: { back: [-0.1, -0.12], front0: [-0.05, 0.1], front: [0.62, 0.06], stride: 0.42 },
      lim: { yp: [-1.9, 1.2], yt: [-1.0, 1.0], ft: [-0.45, 1.1], rt: [-0.6, 0.45], al: [-0.9, 2.2], be: [0.2, 2.6], ga: [-1.7, 1.75], ka: [0.05, 2.6], wr: [-1.2, 1.2] },
    },
    /* Underarm, one hand, the arm a pendulum from the shoulder with a step onto the other foot: a cornhole bag, a pistol
       or a magazine tossed to a mate, a lob. */
    under: {
      hands: 1, pron: Math.PI / 2, rel: 'rise', el: 0.62, wind: 0.5, windKg: 0.04, follow: 0.4, spin: 3.0,
      ready: { s: 0, e: -0.02, yp: 0, yt: 0, ft: 0.08, rt: 0, al: Math.PI / 2, be: 0.55, ga: 0, ka: 0.9, wr: 0 },
      set: { s: -0.06, e: -0.06, yp: -0.22, yt: -0.12, ft: 0.25, rt: 0.05, al: Math.PI / 2, be: -1.25, ga: 0, ka: 0.22, wr: -0.35 },
      setV: {},
      push: [0, 0.6], brace: 0.16,
      drive: [[BE, 1, 0, 1], [YP, 1, 0.02, 0.6], [YT, 1, 0.04, 0.5], [WR, 1, 0.22, 0.6]],   // (the wrist at its own time, near the bottom of the swing: called only once the shoulder peaked, the release waited past the angle he meant)
      end: { s: 0.14, yp: 0.12, yt: 0.08, ft: 0.18, be: 1.9, ka: 0.3, wr: 0.3 },
      feet: { back: [-0.05, -0.12], front0: [-0.02, 0.11], front: [0.42, 0.1], stride: 0 },
      lim: { yp: [-1.0, 1.0], yt: [-0.8, 0.8], ft: [-0.3, 1.0], rt: [-0.4, 0.4], al: [0.6, 2.4], be: [-1.3, 3.0], ga: [-1.2, 1.2], ka: [0.02, 2.4], wr: [-1.1, 1.1] },
    },
    /* Both hands, swung up from between his knees: a sandbag by its ears, a crate by its handles, anything too heavy for
       one hand thrown up and forward (onto a pile, a lorry's bed, over a parapet). His legs and his hips do it: the
       squat and the hinge undone together, the arms near straight, the swing a kettlebell's. */
    swing2: {
      hands: 2, pron: 0, rel: 'rise', el: 0.75, wind: 0.65, windKg: 0.012, follow: 0.5,
      ready: { s: 0, e: -0.03, yp: 0, yt: 0, ft: 0.12, rt: 0, al: Math.PI / 2, be: 0.3, ga: 0, ka: 0.55, wr: 0 },
      set: { s: -0.04, e: -0.22, yp: 0, yt: 0, ft: 0.95, rt: 0, al: Math.PI / 2, be: -0.3, ga: 0, ka: 0.15, wr: 0 },
      setV: {},
      push: [0.08, 0.25], brace: 0.3,
      drive: [[FT, -1, 0, 1], [E_, 1, 0.03, 1], [BE, 1, 0.07, 1]],
      end: { s: 0.05, e: -0.02, ft: -0.05, be: 2.0, ka: 0.3 },
      feet: { back: [0, -0.17], front0: [0, 0.17], front: [0.02, 0.17], stride: 0 },
      lim: { e: [-0.4, 0.05], ft: [-0.35, 1.3], be: [-0.8, 3.0], ka: [0.02, 2.4] },
    },
    /* Both hands, pushed from his chest with a step: a box, a carton, a ration crate shoved up onto a bed; the medicine
       ball's chest pass. */
    push2: {
      /* the shoulders lift the hands up and out first, the elbows then straighten them along: the way it goes sweeps
         from high to low through his angle, and he lets go as it passes (or at his arms' length) */
      hands: 2, pron: 0, rel: 'fall', el: 0.45, wind: 0.4, windKg: 0.01, follow: 0.38, ext: 0.25,
      /* the elbows forward and down, the hands at the top of his chest: straightening them drives the hands forward and
         a little up, the shoulders lift them */
      ready: { s: 0, e: -0.03, yp: 0, yt: 0, ft: 0.05, rt: 0, al: Math.PI / 2, be: 0.6, ga: 0, ka: 2.0, wr: 0 },
      set: { s: -0.1, e: -0.08, yp: 0, yt: 0, ft: -0.05, rt: 0, al: Math.PI / 2, be: 0.9, ga: 0, ka: 2.4, wr: 0 },
      setV: {},
      push: [0, 0.7], brace: 0.14,
      drive: [[BE, 1, 0, 0.6], [FT, 1, 0.02, 0.5], [KA, -1, 0.02, 1]],
      end: { s: 0.2, ft: 0.2, be: 1.45, ka: 0.15 },
      feet: { back: [-0.12, -0.14], front0: [-0.05, 0.13], front: [0.35, 0.13], stride: 0 },
      lim: { ft: [-0.3, 1.0], be: [-0.4, 2.8], ka: [0.02, 2.5] },
    },
    /* Both hands from over and behind his head, a step and the trunk brought over: the throw-in, a bag heaved over a
       wall. */
    overhead2: {
      hands: 2, pron: 0, rel: 'fall', el: 0.5, wind: 0.55, windKg: 0.012, follow: 0.45,
      ready: { s: 0, e: -0.03, yp: 0, yt: 0, ft: 0.05, rt: 0, al: Math.PI / 2, be: 0.4, ga: 0, ka: 1.2, wr: 0 },
      set: { s: -0.1, e: -0.06, yp: 0, yt: 0, ft: -0.3, rt: 0, al: Math.PI / 2, be: 2.9, ga: 0, ka: 1.45, wr: 0 },
      setV: {},
      push: [0, 0.55], brace: 0.12,
      drive: [[FT, 1, 0, 1], [BE, -1, 0, 1, FT], [KA, -1, 0, 1, BE]],
      end: { s: 0.18, ft: 0.45, be: 0.9, ka: 0.3 },
      feet: { back: [-0.12, -0.14], front0: [-0.05, 0.13], front: [0.4, 0.13], stride: 0 },
      lim: { ft: [-0.5, 1.1], be: [0.0, 3.1], ka: [0.02, 2.5] },
    },
    /* Both hands, swung round from his right hip: a bag or a box chucked to the side of a pile, a sack heaved over
       his own hip. The hips and the trunk turn it; the arms near straight. */
    side2: {
      hands: 2, pron: 0, rel: 'az', el: 0.55, wind: 0.6, windKg: 0.012, follow: 0.5,
      ready: { s: 0, e: -0.03, yp: 0, yt: 0, ft: 0.12, rt: 0, al: Math.PI / 2, be: 0.3, ga: 0, ka: 0.55, wr: 0 },
      set: { s: -0.02, e: -0.14, yp: -0.85, yt: -0.5, ft: 0.4, rt: 0.1, al: 1.1, be: 0.55, ga: 0, ka: 0.3, wr: 0 },
      setV: {},
      push: [0, 0.2], brace: 0.25,
      drive: [[YP, 1, 0, 1], [E_, 1, 0.02, 0.7], [YT, 1, 0, 1, YP], [FT, -1, 0.04, 0.6], [AL, 1, 0, 0.8, YT], [BE, 1, 0.02, 0.6, YT]],
      end: { yp: 0.5, yt: 0.5, ft: 0.1, al: 2.0, be: 1.3 },
      feet: { back: [-0.05, -0.2], front0: [0.05, 0.2], front: [0.12, 0.22], stride: 0 },
      lim: { e: [-0.35, 0.05], yp: [-1.6, 1.4], yt: [-1.0, 1.0], ft: [-0.3, 1.2], al: [0.2, 2.6], be: [-0.3, 2.6], ka: [0.02, 2.0] },
    },
  };
  TB.styles = STYLES;
  /* every joint's own range where a way does not say (rad; m) */
  const LIM0      = { s: [-0.8, 1.4], e: [-0.5, 0.05], yp: [-2.0, 1.4], yt: [-1.0, 1.0], ft: [-0.5, 1.3], rt: [-0.6, 0.6], al: [-1.0, 2.6], be: [-1.3, 3.1], ga: [-1.7, 1.75], ka: [0.02, 2.6], wr: [-1.2, 1.3] };

  /* ---- where his parts are for a set of joints (the forward kinematics) ------------------------------------------------

     The points of mass, into P3 (x, y, z in his frame), with their masses in MS; and if K is given, the joints and
     frames the hands and the drawing want. */
  /* points: the legs; the pelvis either side (its own turn's weight, which the hips turn and the trunk does not); the
     middle and upper trunk either side (their breadth: what turning the shoulders turns); the head; the other arm; the
     upper arm x2, forearm x2, hand; the thing x6 */
  const NP = 20, OB = 14;
  function fk(B     , st     , O     , q              , P3              , K      )       {
    const two = st.hands === 2;
    const yaw = q[YP] + q[YT], cy = cos(yaw), sy = sin(yaw), cf = cos(q[FT]), sf = sin(q[FT]), cr = cos(q[RT]), sr = sin(q[RT]);
    const cyp = cos(q[YP]), syp = sin(q[YP]);
    /* the trunk's frame, Rz(yaw) Ry(ft) Rx(rt): forward bends it over, positive rt leans it to his right */
    const r00 = cy * cf, r01 = cy * sf * sr - sy * cr, r02 = cy * sf * cr + sy * sr;
    const r10 = sy * cf, r11 = sy * sf * sr + cy * cr, r12 = sy * sf * cr - cy * sr;
    const r20 = -sf, r21 = cf * sr, r22 = cf * cr;
    const px = q[S_], py = 0, pz = B.hipH + q[E_];
    const Lt = B.trunk;
    const cx = px + r02 * Lt, cyy = py + r12 * Lt, cz = pz + r22 * Lt;
    /* the arm's root: his right shoulder; both hands, the middle of his shoulders (the two arms as one, each half) */
    const ox = two ? cx : cx - r01 * B.hw, oy = two ? cyy : cyy - r11 * B.hw, oz = two ? cz : cz - r21 * B.hw;
    /* the arm in the trunk's frame (see the header for the angles) */
    const sa = sin(q[AL]), ca = cos(q[AL]), sb = sin(q[BE]), cb = cos(q[BE]), sg = sin(q[GA]), cg = cos(q[GA]), sk = sin(q[KA]), ck = cos(q[KA]);
    const dx = sb * sa, dy = -sb * ca, dz = -cb;                 // the upper arm
    const ex = cb * sa, ey = -cb * ca, ez = sb;                  // up its plane of elevation
    const xx = -ca, xy = -sa;                                    // across that plane (z 0)
    const fx = cg * ex + sg * xx, fy = cg * ey + sg * xy, fz = cg * ez;   // the way the forearm bends
    const vx = ck * dx + sk * fx, vy = ck * dy + sk * fy, vz = ck * dz + sk * fz;   // the forearm
    let nx = sg * ex - cg * xx, ny = sg * ey - cg * xy, nz = sg * ez;      // the palm, before the forearm's turn
    if (st.pron) {
      /* turned about the forearm by pron: n cos p + (v x n) sin p */
      const cp = cos(st.pron), sp = sin(st.pron);
      const wx = vy * nz - vz * ny, wy = vz * nx - vx * nz, wz = vx * ny - vy * nx;
      nx = cp * nx + sp * wx; ny = cp * ny + sp * wy; nz = cp * nz + sp * wz;
    }
    const sw = sin(q[WR]), cw = cos(q[WR]);
    const hx = cw * vx + sw * nx, hy = cw * vy + sw * ny, hz = cw * vz + sw * nz;   // the hand
    const gx = -sw * vx + cw * nx, gy = -sw * vy + cw * ny, gz = -sw * vz + cw * nz; // the palm, with the wrist
    /* into his frame */
    const d0 = r00 * dx + r01 * dy + r02 * dz, d1 = r10 * dx + r11 * dy + r12 * dz, d2 = r20 * dx + r21 * dy + r22 * dz;
    const v0 = r00 * vx + r01 * vy + r02 * vz, v1 = r10 * vx + r11 * vy + r12 * vz, v2 = r20 * vx + r21 * vy + r22 * vz;
    const h0 = r00 * hx + r01 * hy + r02 * hz, h1 = r10 * hx + r11 * hy + r12 * hz, h2 = r20 * hx + r21 * hy + r22 * hz;
    const n0 = r00 * gx + r01 * gy + r02 * gz, n1 = r10 * gx + r11 * gy + r12 * gz, n2 = r20 * gx + r21 * gy + r22 * gz;
    const elx = ox + d0 * B.ua, ely = oy + d1 * B.ua, elz = oz + d2 * B.ua;
    const wrx = elx + v0 * B.fa, wry = ely + v1 * B.fa, wrz = elz + v2 * B.fa;
    /* the thing: its middle where the hand holds it (one hand: in the fingers, out from the palm; two: between the
       hands, its own half thickness below the line of the grips), turned with the hand */
    const ax = h1 * n2 - h2 * n1, ay = h2 * n0 - h0 * n2, az = h0 * n1 - h1 * n0;   // hand x palm
    let tx        , ty        , tz        ;
    /* the thing's own axes in his frame, a right-handed set: two hands, its length across between them (along the
       palms, which face each other on its ends), its breadth down along the hands, its thickness fore and aft; one hand,
       its length along the hand, its thickness out from the palm. A sack held by its ears hangs below the grips, a box
       by its end handles sits between them. */
    let X0        , X1        , X2        , Y0        , Y1        , Y2        , Z0        , Z1        , Z2        ;
    if (two) {
      const k = 0.55 * B.hd + (O.hang ? O.w * 0.3 : 0);
      tx = wrx + h0 * k; ty = wry + h1 * k; tz = wrz + h2 * k;
      X0 = n0; X1 = n1; X2 = n2; Y0 = h0; Y1 = h1; Y2 = h2; Z0 = -ax; Z1 = -ay; Z2 = -az;
    } else {
      const k = 0.62 * B.hd, out = Math.min(O.h, O.w) * 0.5 + 0.012;
      tx = wrx + h0 * k + n0 * out; ty = wry + h1 * k + n1 * out; tz = wrz + h2 * k + n2 * out;
      X0 = h0; X1 = h1; X2 = h2; Y0 = -ax; Y1 = -ay; Y2 = -az; Z0 = n0; Z1 = n1; Z2 = n2;
    }
    const SG = TB.seg, Lt45 = Lt * 0.45, Lt85 = Lt * 0.85, pw = 0.15, tw = 0.12, uw = 0.14;
    const P = P3;
    /* 0 the legs (half way up them, carried at half the hips' travel); 1-2 the pelvis either side, turned by the hips */
    P[0] = px * 0.5; P[1] = 0; P[2] = pz * 0.5;
    P[3] = px - syp * pw; P[4] = py + cyp * pw; P[5] = pz;
    P[6] = px + syp * pw; P[7] = py - cyp * pw; P[8] = pz;
    /* 3-4 the middle of the trunk, 5-6 its upper part, either side; 7 the head */
    P[9] = px + r02 * Lt45 + r01 * tw; P[10] = py + r12 * Lt45 + r11 * tw; P[11] = pz + r22 * Lt45 + r21 * tw;
    P[12] = px + r02 * Lt45 - r01 * tw; P[13] = py + r12 * Lt45 - r11 * tw; P[14] = pz + r22 * Lt45 - r21 * tw;
    P[15] = px + r02 * Lt85 + r01 * uw; P[16] = py + r12 * Lt85 + r11 * uw; P[17] = pz + r22 * Lt85 + r21 * uw;
    P[18] = px + r02 * Lt85 - r01 * uw; P[19] = py + r12 * Lt85 - r11 * uw; P[20] = pz + r22 * Lt85 - r21 * uw;
    P[21] = cx + r02 * 0.14 + r00 * 0.02; P[22] = cyy + r12 * 0.14 + r10 * 0.02; P[23] = cz + r22 * 0.14 + r20 * 0.02;
    /* 8 the other arm, at his left side, bent across his chest */
    const ow = B.hw * 0.7;
    P[24] = cx + r01 * ow + r00 * 0.12 - r02 * 0.22; P[25] = cyy + r11 * ow + r10 * 0.12 - r12 * 0.22; P[26] = cz + r21 * ow + r20 * 0.12 - r22 * 0.22;
    /* 9-10 the upper arm, 11-12 the forearm (two points each: its middle and its turning weight), 13 the hand */
    const ua1 = B.ua * (SG.upperArm.c - SG.upperArm.r), ua2 = B.ua * (SG.upperArm.c + SG.upperArm.r);
    const fa1 = B.fa * (SG.forearm.c - SG.forearm.r), fa2 = B.fa * (SG.forearm.c + SG.forearm.r), hc = B.hd * SG.hand.c;
    P[27] = ox + d0 * ua1; P[28] = oy + d1 * ua1; P[29] = oz + d2 * ua1;
    P[30] = ox + d0 * ua2; P[31] = oy + d1 * ua2; P[32] = oz + d2 * ua2;
    P[33] = elx + v0 * fa1; P[34] = ely + v1 * fa1; P[35] = elz + v2 * fa1;
    P[36] = elx + v0 * fa2; P[37] = ely + v1 * fa2; P[38] = elz + v2 * fa2;
    P[39] = wrx + h0 * hc; P[40] = wry + h1 * hc; P[41] = wrz + h2 * hc;
    /* 14-19 the thing: its six points at its half lengths along its own axes (so it turns as a box of its size) */
    const hl = O.l * 0.5, hw2 = O.w * 0.5, hz2 = O.h * 0.5;
    P[42] = tx + X0 * hl; P[43] = ty + X1 * hl; P[44] = tz + X2 * hl;
    P[45] = tx - X0 * hl; P[46] = ty - X1 * hl; P[47] = tz - X2 * hl;
    P[48] = tx + Y0 * hw2; P[49] = ty + Y1 * hw2; P[50] = tz + Y2 * hw2;
    P[51] = tx - Y0 * hw2; P[52] = ty - Y1 * hw2; P[53] = tz - Y2 * hw2;
    P[54] = tx + Z0 * hz2; P[55] = ty + Z1 * hz2; P[56] = tz + Z2 * hz2;
    P[57] = tx - Z0 * hz2; P[58] = ty - Z1 * hz2; P[59] = tz - Z2 * hz2;
    if (K) {
      K.pelvis = [px, py, pz]; K.chest = [cx, cyy, cz];
      K.head = [cx + r02 * 0.22 + r00 * 0.03, cyy + r12 * 0.22 + r10 * 0.03, cz + r22 * 0.22 + r20 * 0.03];
      K.shR = [cx - r01 * B.hw, cyy - r11 * B.hw, cz - r21 * B.hw]; K.shL = [cx + r01 * B.hw, cyy + r11 * B.hw, cz + r21 * B.hw];
      K.root = [ox, oy, oz]; K.el = [elx, ely, elz]; K.wr = [wrx, wry, wrz];
      K.hand = [wrx + h0 * B.hd * 0.42, wry + h1 * B.hd * 0.42, wrz + h2 * B.hd * 0.42];
      K.obj = [tx, ty, tz]; K.ax = [X0, X1, X2, Y0, Y1, Y2, Z0, Z1, Z2];
      K.trunk = [r00, r01, r02, r10, r11, r12, r20, r21, r22];
      K.palm = [n0, n1, n2]; K.handDir = [h0, h1, h2]; K.fore = [v0, v1, v2]; K.upper = [d0, d1, d2];
      K.yawP = q[YP];
    }
  }
  TB.fk = fk;

  /* the masses of the points, for a body, a way and a thing (two hands: both arms in the one) */
  function massesOf(B     , st     , O     , held         )               {
    const SG = TB.seg, M = B.M, MS = new Float64Array(NP), k = st.hands === 2 ? 2 : 1;
    MS[0] = SG.leg.m * 2 * M; MS[1] = MS[2] = SG.pelvis.m * M / 2;
    MS[3] = MS[4] = SG.trunkMid.m * M / 2; MS[5] = MS[6] = SG.trunkUp.m * M / 2; MS[7] = SG.head.m * M;
    MS[8] = k === 2 ? 0 : (SG.upperArm.m + SG.forearm.m + SG.hand.m) * M;
    MS[9] = MS[10] = SG.upperArm.m * M * k / 2; MS[11] = MS[12] = SG.forearm.m * M * k / 2; MS[13] = SG.hand.m * M * k;
    for (let i = OB; i < NP; i++) MS[i] = held ? O.m / 6 : 0;
    return MS;
  }

  /* ---- the chain stepped -------------------------------------------------------------------------------------------------- */

  /* Hill's law: what a muscle gives at v, its shortening speed over its fastest (negative: stretched) */
  function hill(v        )         {
    if (v >= 1) return 0;
    if (v >= 0) return (1 - v) / (1 + v / TB.hillK);
    const x = -v;
    return 1 + TB.ecc * x / (x + 0.1);
  }
  TB.hill = hill;
  /* solve A x = b in place (n small, A symmetric positive definite: Gaussian elimination with partial pivoting) */
  function solve(A              , b              , n        )       {
    for (let c = 0; c < n; c++) {
      let p = c, best = abs(A[c * n + c]);
      for (let r = c + 1; r < n; r++) { const v = abs(A[r * n + c]); if (v > best) { best = v; p = r; } }
      if (p !== c) { for (let k = 0; k < n; k++) { const t = A[c * n + k]; A[c * n + k] = A[p * n + k]; A[p * n + k] = t; } const t = b[c]; b[c] = b[p]; b[p] = t; }
      const d = A[c * n + c] || 1e-12;
      for (let r = c + 1; r < n; r++) {
        const f = A[r * n + c] / d;
        if (f === 0) continue;
        for (let k = c; k < n; k++) A[r * n + k] -= f * A[c * n + k];
        b[r] -= f * b[c];
      }
    }
    for (let r = n - 1; r >= 0; r--) {
      let s = b[r];
      for (let k = r + 1; k < n; k++) s -= A[r * n + k] * b[k];
      b[r] = s / (A[r * n + r] || 1e-12);
    }
  }

  const smooth = (x        ) => { const c = clamp(x, 0, 1); return c * c * (3 - 2 * c); };
  const mj = (x        ) => { const c = clamp(x, 0, 1); return c * c * c * (10 - 15 * c + 6 * c * c); };

  /* The throw worked out: from the cocked position at his front foot's landing, his muscles called as the way says
     at `eps` of his effort, until he lets go (the angle `el`, late by `late` s), then his follow-through as his muscles
     stop him. B his body, st the way, O the thing. -> the record (see the header). */
  function run(B     , st     , O     , opt     )      {
    const t0 = (typeof performance !== 'undefined' ? performance.now() : 0);
    opt = opt || {};
    const eps = clamp(opt.eps != null ? opt.eps : 1, 0.05, 1.15), el = opt.el != null ? opt.el : st.el, late = opt.late || 0;
    const amp = 0.45 + 0.55 * Math.min(1, eps);                       // a gentler throw winds up less
    const nz = opt.noise || null;                                      // his muscles' own variation, joint by joint (plan())
    const dt = TB.dt, MU = TB.musc;
    /* the joints his muscles move, and the rest they hold */
    let byLean = 0, byBend = 0;
    const drive        = st.drive.map((d     ) => ({ j: d[0], dir: d[1], lag: d[2], k: d[3], after: d[4] != null ? d[4] : -1, on: d[4] != null ? Infinity : d[2] }));
    const driven = new Int8Array(N), byJoint        = new Array(N).fill(null);
    let lastOn = 0;
    for (const d of drive) { driven[d.j] = 1; byJoint[d.j] = d; if (d.after < 0) lastOn = Math.max(lastOn, d.on); }
    const two = st.hands === 2;
    /* which joints move at all in this way: those driven, those whose set differs from ready, the hips' carry */
    const act           = [];
    for (let j = 0; j < N; j++) {
      const nm = NAMES[j];
      const moves = driven[j] || j === S_ || j === E_ || abs((st.set[nm] ?? 0) - (st.ready[nm] ?? 0)) > 1e-6 || st.end[nm] != null;
      if (moves && !(two && (j === GA || j === WR && !st.wrist || j === RT))) act.push(j);
    }
    const nA = act.length;
    /* where it starts: the ready position wound toward the set by amp */
    const q = new Float64Array(N), qd = new Float64Array(N), qset = new Float64Array(N), qready = new Float64Array(N), qend = new Float64Array(N);
    for (let j = 0; j < N; j++) {
      const nm = NAMES[j], r = st.ready[nm] ?? 0, s0 = st.set[nm] ?? r;
      qready[j] = r; qset[j] = r + (s0 - r) * amp; q[j] = qset[j];
      qend[j] = st.end[nm] != null ? st.end[nm] : qset[j];
    }
    /* (overarm) a higher arc is thrown with the arm raised higher and the trunk leaned further from it: the arm's slot
       and the lean by the angle he means, from the flat throw's (EST: a long throw's arm 20 degrees above a flat one's) */
    if (st.slot) {
      const k = clamp(el - st.slot.at, -0.4, 0.8);
      qset[BE] = q[BE] = qset[BE] + st.slot.be * k;
      qset[FT] = q[FT] = qset[FT] + (st.slot.ft || 0) * k;     // leaning back from it
      byLean = st.slot.rt * k; byBend = (st.slot.fk || 0) * k; // and bending over less
    }
    if (st.setV) for (const nm in st.setV) qd[NAMES.indexOf(nm)] = st.setV[nm] * Math.min(1, eps) * (B.part ? B.part[NAMES.indexOf(nm)] : 1);
    const lims             = [];
    for (let j = 0; j < N; j++) { const nm = NAMES[j]; lims[j] = (st.lim && st.lim[nm]) || LIM0[nm]; }
    /* his muscles at each joint: strength, speed (two hands: both arms) */
    const Tm             = [], Wm             = [];
    for (let j = 0; j < N; j++) {
      const m = MU[NAMES[j]], arm = j >= AL, k = (arm && two ? 2 : 1) * B.str;
      Tm[j] = [m.T[0] * k, m.T[1] * k]; Wm[j] = [m.W[0] * B.quick, m.W[1] * B.quick];
      /* (Small things in the hand) his other arm, or a man low on his knees: this joint does the same movement at f of the speed, so
         in 1/f of the time, which takes f^2 of the torque (throw-hands.ts) */
      if (B.part) { const f = B.part[j]; Tm[j][0] *= f * f; Tm[j][1] *= f * f; Wm[j][0] *= f; Wm[j][1] *= f; }
    }
    const MSheld = massesOf(B, st, O, true), MSfree = massesOf(B, st, O, false);
    let MS = MSheld;
    const P0 = new Float64Array(NP * 3), Pj = new Float64Array(NP * 3), Pp = new Float64Array(NP * 3), Pm = new Float64Array(NP * 3);
    const J = new Float64Array(NP * 3 * nA), A0 = new Float64Array(NP * 3);
    const M = new Float64Array(nA * nA), rhs = new Float64Array(nA), bias = new Float64Array(nA), Mdiag = new Float64Array(nA);
    const W = TB.hold, LM = TB.limit;
    /* the record */
    const every = Math.max(1, Math.round(TB.sample / dt)), out           = [], objs           = [];
    const K      = {};
    const rec      = { style: st, B, O, eps, el, dt: every * dt, q: null, obj: null, tRel: -1, vRel: null, wRel: null, pRel: null, aRel: null, peak: {}, vPeak: 0, held: true };
    const peak = new Float64Array(N), runTop = new Float64Array(N);
    let released = false, tRelease = -1, tStop = -1, vMax = 0, tPeak = -1;
    const Tmax = 0.9, tEndFollow = st.follow;
    /* every step of the drive held: t, n, its speed, the thing's velocity (3), place (3), axes (9), q (N), q' (N) */
    const HW = 16 + 2 * N, HCAP = Math.ceil(Tmax / dt) + 8, hist = new Float64Array(HCAP * HW);
    let nh = 0;
    let t = 0, n = 0;
    const objVel = [0, 0, 0];
    while (t < Tmax + tEndFollow + 0.5) {
      /* the points and how each moves for each joint */
      fk(B, st, O, q, P0, K);
      for (let a = 0; a < nA; a++) {
        const j = act[a], hstep = 1e-6;
        q[j] += hstep; fk(B, st, O, q, Pj); q[j] -= hstep;
        for (let i = 0; i < NP * 3; i++) J[i * nA + a] = (Pj[i] - P0[i]) / hstep;
      }
      /* each point's acceleration with the joints' own held still: the second difference along the motion */
      let qn = 0;
      for (let a = 0; a < nA; a++) qn = Math.max(qn, abs(qd[act[a]]));
      if (qn > 1e-9) {
        const e = 2e-4 / qn;
        for (let a = 0; a < nA; a++) q[act[a]] += e * qd[act[a]];
        fk(B, st, O, q, Pp);
        for (let a = 0; a < nA; a++) q[act[a]] -= 2 * e * qd[act[a]];
        fk(B, st, O, q, Pm);
        for (let a = 0; a < nA; a++) q[act[a]] += e * qd[act[a]];
        const e2 = 1 / (e * e);
        for (let i = 0; i < NP * 3; i++) A0[i] = (Pp[i] - 2 * P0[i] + Pm[i]) * e2;
      } else A0.fill(0);
      /* M and b */
      M.fill(0); bias.fill(0);
      for (let k = 0; k < NP; k++) {
        const m = MS[k];
        if (m <= 0) continue;
        for (let c = 0; c < 3; c++) {
          const row = (k * 3 + c) * nA, acc = A0[k * 3 + c] + (c === 2 ? G : 0);
          for (let a = 0; a < nA; a++) {
            const Ja = J[row + a];
            if (Ja === 0) continue;
            bias[a] += m * Ja * acc;
            for (let b = a; b < nA; b++) M[a * nA + b] += m * Ja * J[row + b];
          }
        }
      }
      for (let a = 0; a < nA; a++) { for (let b = 0; b < a; b++) M[a * nA + b] = M[b * nA + a]; Mdiag[a] = M[a * nA + a]; }
      /* the record, at this moment */
      if (n % every === 0) {
        for (let j = 0; j < N; j++) out.push(q[j]);
        if (!released) objs.push(K.obj[0], K.obj[1], K.obj[2], K.ax[0], K.ax[1], K.ax[2], K.ax[3], K.ax[4], K.ax[5], K.ax[6], K.ax[7], K.ax[8]);
        else objs.push(NaN, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
      }
      if (released && t >= tStop) break;
      /* the thing's velocity (its middle: the mean of its six points'); the drive held, every step kept, until it is
         well past its best: then the moment he lets go is chosen from the whole motion, and the chain goes back to it */
      if (!released) {
        objVel[0] = objVel[1] = objVel[2] = 0;
        for (let k = OB; k < NP; k++) for (let c = 0; c < 3; c++) { let v = 0; const row = (k * 3 + c) * nA; for (let a = 0; a < nA; a++) v += J[row + a] * qd[act[a]]; objVel[c] += v / 6; }
        const sp = Math.hypot(objVel[0], objVel[1], objVel[2]);
        const allOn = t > lastOn && drive.every((d     ) => d.on <= t);
        if (allOn && sp > vMax) { vMax = sp; tPeak = t; }
        if (nh < HCAP) {
          const o = nh * HW;
          hist[o] = t; hist[o + 1] = n; hist[o + 2] = sp; hist[o + 3] = objVel[0]; hist[o + 4] = objVel[1]; hist[o + 5] = objVel[2];
          hist[o + 6] = K.obj[0]; hist[o + 7] = K.obj[1]; hist[o + 8] = K.obj[2];
          for (let i = 0; i < 9; i++) hist[o + 9 + i] = K.ax[i];
          for (let j = 0; j < N; j++) { hist[o + 16 + j] = q[j]; hist[o + 16 + N + j] = qd[j]; }
          nh++;
        }
        if ((tPeak > 0 && t > tPeak + 0.05 && sp < 0.85 * vMax) || t >= Tmax || nh >= HCAP) {
          const iRel = pickRelease(hist, nh, HW, st, el, lastOn, late, tPeak, vMax, opt.dir);
          const o = iRel * HW, op = Math.max(0, iRel - 1) * HW;
          const ax = Array.from(hist.subarray(o + 9, o + 18)), axp = Array.from(hist.subarray(op + 9, op + 18));
          released = true; tRelease = hist[o];
          rec.tRel = hist[o]; rec.vRel = [hist[o + 3], hist[o + 4], hist[o + 5]]; rec.pRel = [hist[o + 6], hist[o + 7], hist[o + 8]]; rec.aRel = ax;
          rec.elRel = DM.atan2(hist[o + 5], Math.hypot(hist[o + 3], hist[o + 4])); rec.vPeak = vMax; rec.tPeak = tPeak;
          rec.wRel = iRel > 0 ? angVel(axp, ax, hist[o] - hist[op]) : [0, 0, 0];
          /* back to that moment: the body as it was, the thing out of his hand, the record cut there */
          for (let j = 0; j < N; j++) { q[j] = hist[o + 16 + j]; qd[j] = hist[o + 16 + N + j]; }
          rec.qRel = Array.from(q); rec.qdRel = Array.from(qd);      // (Small things in the hand) his joints and their rates as he lets go
          t = hist[o]; n = hist[o + 1];
          const keep = Math.ceil(n / every);
          out.length = Math.min(out.length, keep * N); objs.length = Math.min(objs.length, keep * 12);
          peak.fill(0);
          for (let i = 0; i <= iRel; i++) for (let j = 0; j < N; j++) { const v = hist[i * HW + 16 + N + j]; if (abs(v) > abs(peak[j])) peak[j] = v; }
          nh = 0;
          MS = MSfree;
          tStop = t + tEndFollow;
          continue;
        }
      }
      /* his muscles: each joint's torque, split into what is worked out now (tE) and the springs and dampers of his holds,
         the front leg's brace and the joints' stops (kP toward rf, kD), which are stepped implicitly: a stiff hold on a
         joint that, with the rest of the chain free, turns far more easily than its own row of M says, rang the explicit
         step to pieces (the sandbag swung round from the hip) */
      for (let a = 0; a < nA; a++) {
        const j = act[a], Ii = Math.max(1e-4, Mdiag[a]);
        let tE = 0, kP = 0, kD = 0, rf = q[j];
        const w = qd[j];
        const dv = byJoint[j];
        const after = released ? t - tRelease : -1;
        if (j === S_) {
          /* the hips carried: pushed on by the back leg (push [when, share]), then braced by the front leg, which stops
             them over a tenth of a second (a damper on the leg as strong as it can bear) */
          const br = st.brace != null ? st.brace : 0;
          if (t >= br) {
            const c = Ii / 0.09 * (w > 0 ? 1 : 0.4);
            if (abs(c * w) <= Tm[j][1]) kD = c; else tE = -Math.sign(w) * Tm[j][1];
          } else if (st.push) { const ap = eps * st.push[1] * smooth((t - st.push[0]) / TB.rise); tE = ap * Tm[j][0] * hill(w / Wm[j][0]); }
        } else if (dv && !(released && after > 0.06) && t >= dv.on) {
          /* called: rising over its rise time from when it is called, at the share of his effort the way gives it */
          const ac = eps * clamp(dv.k + (j === RT ? byLean : j === FT ? byBend : 0), 0.05, 1.5) * smooth((t - dv.on) / TB.rise) * (nz ? nz[j] : 1);
          const di = dv.dir > 0 ? 0 : 1, vs = dv.dir * w / Wm[j][di];
          tE = dv.dir * ac * Tm[j][di] * hill(vs);
          /* the legs hold his weight as they straighten */
          if (j === E_) tE += bias[a];
        } else {
          /* held: not called yet, loosely where it was set (a relaxed limb lags behind what carries it: the arm laid back
             as the trunk turns comes out of this, not out of any number); else where he wants it, the set position
             before he lets go and the follow-through's end after; as strong as his muscles are */
          const loose = dv && !released;
          let ref = qset[j];
          if (released) { const k = smooth(after / Math.max(0.1, tEndFollow * 0.8)); ref = qset[j] + (qend[j] - qset[j]) * k; if (dv) ref = q[j] + (qend[j] - q[j]) * Math.min(1, k); }
          const f = loose ? 2 : W.f * (released ? 0.7 : 1), z = loose ? 0.7 : W.zeta;
          const wn = 2 * Math.PI * f, kp = Ii * wn * wn, kd = 2 * z * Ii * wn;
          const ff = loose ? (j === E_ ? bias[a] : bias[a] * 0.5) : bias[a];
          const tq = -kp * (q[j] - ref) - kd * w + ff, Tc = loose && j !== E_ ? Tm[j][tq >= 0 ? 0 : 1] * 0.5 : Tm[j][tq >= 0 ? 0 : 1] * 1.2;
          if (abs(tq) <= Tc) { kP = kp; kD = kd; rf = ref; tE = ff; } else tE = Math.sign(tq) * Tc;
          if (released && dv && after < 0.25) {
            /* stopped: the muscles that threw it let go and their antagonists brake the joint (a share of their strength) */
            const c = Ii / 0.08;
            if (abs(c * w) <= Tm[j][1] * 0.8) kD += c; else tE += -Math.sign(w) * Tm[j][1] * 0.8;
          }
        }
        /* the end of the joint's range */
        const lo = lims[j][0], hi = lims[j][1], wl = 2 * Math.PI * LM.f, kl = Ii * wl * wl, cl = 2 * LM.zeta * Ii * wl;
        if (q[j] > hi) { tE += -kl * (q[j] - hi); kD += w > 0 ? cl : 0; }
        else if (q[j] < lo) { tE += -kl * (q[j] - lo); kD += w < 0 ? cl : 0; }
        /* (M + h D + h^2 K) q'' = tE - b - D q' - K (q - rf + h q') */
        rhs[a] = tE - bias[a] - kD * w - kP * (q[j] - rf + dt * w);
        M[a * nA + a] += dt * kD + dt * dt * kP;
      }
      solve(M, rhs, nA);
      /* (a body turns no faster than 150 rad/s anywhere, nor carries his hips past 10 m/s: a step that asks more is the
         arithmetic's, not his, and is held to it) */
      for (let a = 0; a < nA; a++) { const j = act[a], cap = j <= E_ ? 10 : 150; let v = qd[j] + rhs[a] * dt; if (!(v === v)) v = 0; qd[j] = clamp(v, -cap, cap); }
      for (let a = 0; a < nA; a++) { const j = act[a]; q[j] += qd[j] * dt; if (!released && abs(qd[j]) > abs(peak[j])) peak[j] = qd[j]; }
      t += dt; n++;
      /* the summation of speed: a part called when the one it rides on has reached its own best (it turns no faster:
         the next is thrown from its full speed) */
      for (const d of drive) {
        if (d.on !== Infinity || d.after == null || d.after === -1) continue;
        if (typeof d.after === 'object') {
          /* called when his chest has come round so far (his trunk's turn: the hips' and the trunk's on them) */
          if (d.after.yaw != null && q[YP] + q[YT] >= d.after.yaw) { d.on = t + d.lag; lastOn = Math.max(lastOn, d.on); }
        } else {
          const pj = d.after, pd = byJoint[pj], sp0 = qd[pj] * (pd ? pd.dir : 1), top = runTop[pj];
          if (sp0 > top) runTop[pj] = sp0;
          else if (top > 1.5 && sp0 < 0.97 * top) { d.on = t + d.lag; lastOn = Math.max(lastOn, d.on); }
        }
        if (t > 0.35 && d.on === Infinity) { d.on = t; lastOn = Math.max(lastOn, d.on); }
      }
    }
    rec.q = new Float32Array(out); rec.obj = new Float32Array(objs); rec.n = out.length / N; rec.tEnd = t;
    for (let j = 0; j < N; j++) rec.peak[NAMES[j]] = peak[j];
    rec.qready = Array.from(qready); rec.qset = Array.from(qset); rec.qend = Array.from(qend);
    TB.stats.runs++;
    TB.stats.ms += (typeof performance !== 'undefined' ? performance.now() : 0) - t0;
    return rec;
  }
  TB.run = run;
  /* When he lets go, from the whole motion held (hist: every step's state and the thing's velocity): within the part of
     the throw where it goes at three quarters of its best or more, after every muscle has been called, the moment its
     way is nearest the way he means (the launch angle; swung round, his line), the faster of two equally near; then
     late (or early) by his own timing, wherever that falls. */
  function pickRelease(H              , nh        , HW        , st     , el        , lastOn        , late        , tPeak        , vMax        , dir           )         {
    /* the way it goes against the way he means (rad), and a quarter of a radian for every share of its best speed it has
       not yet reached (a thrower lets go a little early for a higher arc, but not at half pace for it) */
    let best = -1, bd = Infinity;
    for (let i = 0; i < nh; i++) {
      const o = i * HW, t = H[o], sp = H[o + 2], vx = H[o + 3], vy = H[o + 4], vz = H[o + 5];
      if (t < lastOn || sp < 0.3 * vMax || vx <= 0) continue;
      const elv = DM.atan2(vz, Math.hypot(vx, vy)), azv = DM.atan2(vy, vx);
      if (abs(azv) > 1.4) continue;                                              // not more than 80 degrees off his line (his stance takes it up)
      /* (Small things in the hand: dir, the bearing and the angle his own throw leaves at) as his hand comes nearest to going the way he
         means it to, across as well as up: by its height alone, a throw a little stronger than he meant let go a hundredth of a second late and ten degrees wide */
      const off = dir ? DM.acos(clamp(cos(elv) * cos(dir[1]) * cos(azv - dir[0]) + sin(elv) * sin(dir[1]), -1, 1)) : abs(elv - el);
      const score = off + 0.25 * (1 - sp / Math.max(0.1, vMax));
      if (score < bd) { bd = score; best = i; }
    }
    if (best < 0) { for (let i = 0; i < nh; i++) if (H[i * HW] >= tPeak) { best = i; break; } }
    if (best < 0) best = nh - 1;
    const step = nh > 1 ? H[HW] - H[0] : TB.dt;
    return clamp(best + Math.round(late / step), 0, nh - 1);
  }
  /* the turn between two sets of axes dt apart (columns x, y, z of each, as fk's K.ax: Ax, Ay, Az): w from R' R^T */
  function angVel(a          , b          , dt        )           {
    /* R = [Ax Ay Az] (columns); dR = (Rb - Ra)/dt; W = dR Ra^T, w = (W32 - W23, W13 - W31, W21 - W12) / 2 */
    const Ra = (r        , c        ) => a[c * 3 + r], Rb = (r        , c        ) => b[c * 3 + r];
    const W = (r        , c        ) => { let s = 0; for (let k = 0; k < 3; k++) s += (Rb(r, k) - Ra(r, k)) / dt * Ra(c, k); return s; };
    return [(W(2, 1) - W(1, 2)) / 2, (W(0, 2) - W(2, 0)) / 2, (W(1, 0) - W(0, 1)) / 2];
  }
  TB.angVel = angVel;
  TB.NAMES = NAMES;
  TB.N = N;
  for (const k in STYLES) STYLES[k].name = k;

  /* ---- the whole throw as he makes it: winding up, the throw, the follow-through, and back -----------------------------

     The throw with his wind-up before it and his recovery after: his joints at every sample from the moment he begins to
     the moment he stands again, the thing's place and axes while it is in his hand, and the phases' times. The wind-up
     brings his body from how he held the thing (ready) to the cocked position (set) over its own time (a heavier thing
     slower), on the minimum-jerk path (Flash & Hogan 1985), ending at the speed the throw itself starts at (his stride's
     carry, his hips already turning): it is laid out, not stepped, as a body moves into a practised position. The
     recovery is the same back to his stance, his feet where the throw left them. */
  const H0 = (x        ) => 1 - x * x * x * (10 - 15 * x + 6 * x * x);
  const H1 = (x        ) => x * x * x * (10 - 15 * x + 6 * x * x);
  const G1 = (x        ) => x * x * x * (-4 + 7 * x - 3 * x * x);     // the end's speed, minimum jerk (zero acceleration at both ends)
  function whole(B     , st     , O     , opt     )      {
    const r = run(B, st, O, opt);
    const eps = r.eps, dt = r.dt;
    const Tw = (st.wind + st.windKg * O.m) * (0.8 + 0.2 * Math.min(1, eps));
    const nW = Math.max(2, Math.round(Tw / dt)), TR = st.back || 0.4, nR = Math.round(TR / dt);
    const qr = r.qready, n = r.n;
    const qs           = [], vs           = [], q1           = [], rest           = [];
    for (let j = 0; j < N; j++) { qs[j] = r.q[j]; vs[j] = n > 1 ? (r.q[N + j] - r.q[j]) / dt : 0; q1[j] = r.q[(n - 1) * N + j]; }
    /* his stance again: upright, square to where he threw, the arms down by his sides; his feet where they are */
    const R0      = { s: q1[S_], e: 0, yp: 0, yt: 0, ft: 0.03, rt: 0, al: Math.PI / 2, be: 0.12, ga: 0, ka: 0.3, wr: 0 };
    for (let j = 0; j < N; j++) rest[j] = R0[NAMES[j]];
    const total = nW + n + nR, Q = new Float32Array(total * N), OBJ = new Float32Array(total * 12).fill(NaN);
    const q = new Float64Array(N), P3 = new Float64Array(NP * 3), K      = {};
    for (let i = 0; i < nW; i++) {
      const x = i / nW;
      for (let j = 0; j < N; j++) q[j] = qr[j] * H0(x) + qs[j] * H1(x) + vs[j] * Tw * G1(x);
      /* (Small things in the hand) by way of somewhere, for a way of throwing that says so (via, by joint): out and back again over the wind-up, still at both its ends */
      if (st.via) { const b = 64 * (x * (1 - x)) ** 3; for (const nm in st.via) q[NAMES.indexOf(nm)] += st.via[nm] * b; }
      Q.set(q, i * N);
      fk(B, st, O, q, P3, K);
      OBJ[i * 12] = K.obj[0]; OBJ[i * 12 + 1] = K.obj[1]; OBJ[i * 12 + 2] = K.obj[2];
      for (let k = 0; k < 9; k++) OBJ[i * 12 + 3 + k] = K.ax[k];
    }
    Q.set(r.q, nW * N);
    OBJ.set(r.obj, nW * 12);
    for (let i = 0; i < nR; i++) {
      const x = mj((i + 1) / nR);
      for (let j = 0; j < N; j++) q[j] = q1[j] + (rest[j] - q1[j]) * x;
      Q.set(q, (nW + n + i) * N);
    }
    const W      = {
      run: r, st, B, O, dt, n: total, q: Q, obj: OBJ,
      tWind: nW * dt, tRel: nW * dt + r.tRel, tFollow: nW * dt + r.tEnd, tEnd: total * dt,
      vRel: r.vRel, wRel: r.wRel, pRel: r.pRel, aRel: r.aRel, elRel: r.elRel, eps,
    };
    return W;
  }
  TB.whole = whole;
  /* his joints at time t of the whole throw (linear between samples) */
  function qAt(W     , t        , out              )               {
    const x = clamp(t / W.dt, 0, W.n - 1), i = Math.floor(x), f = x - i, i2 = Math.min(W.n - 1, i + 1);
    for (let j = 0; j < N; j++) out[j] = W.q[i * N + j] * (1 - f) + W.q[i2 * N + j] * f;
    return out;
  }
  TB.qAt = qAt;
  /* the thing's middle and axes at time t (in his frame), smooth through the samples (Catmull-Rom), or null once it has
     left his hand */
  function objAt(W     , t        , out          )                  {
    const x = t / W.dt, i = Math.floor(x), f = x - i;
    const at = (k        ) => clamp(k, 0, W.n - 1) * 12;
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), O = W.obj;
    if (!(O[b] === O[b]) || !(O[c] === O[c])) return null;
    const a2 = O[a] === O[a] ? a : b, d2 = O[d] === O[d] ? d : c;
    const f2 = f * f, f3 = f2 * f;
    for (let k = 0; k < 12; k++) {
      const p0 = O[a2 + k], p1 = O[b + k], p2 = O[c + k], p3 = O[d2 + k];
      out[k] = 0.5 * (2 * p1 + (-p0 + p2) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f2 + (-p0 + 3 * p1 - 3 * p2 + p3) * f3);
    }
    return out;
  }
  TB.objAt = objAt;

  /* ---- what he believes his throw does, and how hard he throws ---------------------------------------------------------

     A man knows his own throw as practice has taught it to him: for a way of throwing, a thing of about this weight and
     the angle he means, how fast it leaves his hand at a third, two thirds and all of his effort, and from where. This is
     his own body's chain run at those efforts, kept (a man does not work it out again for every throw); his belief is
     off from it by a little for a trained man and more for a raw one (vary.belief, his own, from his name), so he throws
     a little long or short every time, the same way. */
  /* (five efforts: with three, the straight line between them missed where the chain's speed and angle bend, and every
     man throwing at about 85 % misjudged it the same way, a fifth of the trained men 1.5 to 2 m long at 10 m) */
  const BELIEF = new Map             (), BEPS = [0.3, 0.5, 0.7, 0.85, 1];
  function belief(B     , st     , O     , el        )      {
    const key = st.name + '|' + B.key + '|' + O.m.toFixed(2) + '|' + O.l.toFixed(2) + O.w.toFixed(2) + O.h.toFixed(2) + '|' + Math.round(el * 40);
    let b = BELIEF.get(key);
    if (b) { TB.stats.cached++; return b; }
    b = { v: [], el: [], x: [], z: [], az: [] };
    for (const e of BEPS) {
      const r = run(B, st, O, { eps: e, el });
      b.v.push(Math.hypot(r.vRel[0], r.vRel[1], r.vRel[2])); b.el.push(r.elRel); b.x.push(r.pRel[0]); b.z.push(r.pRel[2]);
      b.az.push(DM.atan2(r.vRel[1], r.vRel[0]));
    }
    if (BELIEF.size > 400) BELIEF.delete(BELIEF.keys().next().value          );
    BELIEF.set(key, b);
    return b;
  }
  TB.belief = belief;
  /* the belief at effort e: linear between his three */
  function at3(b     , k        , e        )         {
    const E = BEPS, A = b[k], n = E.length;
    let i = 0;
    while (i < n - 2 && e > E[i + 1]) i++;
    const f = (e - E[i]) / (E[i + 1] - E[i]);
    return A[i] + (A[i + 1] - A[i]) * f;
  }
  /* How far a thing goes from height h over where it lands, at v and angle el, through the battle's air (things.ts's
     drag: half rho 1.05 A v^2, A its mean face, over 2 m/s), stepped at a hundredth of a second: what a practised
     thrower has learnt of the air without knowing the arithmetic */
  function carry(O     , v        , el        , h        )         {
    const A = Math.pow(O.l * O.w * O.h, 2 / 3), kd = 0.5 * 1.2 * 1.05 * A / Math.max(0.05, O.m);
    let x = 0, z = h, vx = v * cos(el), vz = v * sin(el);
    const dt = 0.01;
    for (let i = 0; i < 1000; i++) {
      const sp = Math.hypot(vx, vz), d = sp > 2 ? kd * sp : 0;
      const ax = -d * vx, az = -G - d * vz;
      const nx = x + vx * dt, nz = z + vz * dt;
      if (nz < 0 && vz < 0) { const f = z / Math.max(1e-6, z - nz); return x + (nx - x) * f; }
      x = nx; z = nz; vx += ax * dt; vz += az * dt;
    }
    return x;
  }
  TB.carry = carry;

  /* ---- which way he throws it -------------------------------------------------------------------------------------------

     By the thing and the throw: light enough for one hand to close round it (a grenade, a pistol, a stone, a magazine:
     TB.oneHandMax), overarm for anything over a few metres or meant to go far, else tossed underarm; heavier, with both
     hands: swung up from between his knees, or (a short shove onto something at his chest's height) pushed from his
     chest, or (over a wall, more than a metre up) heaved from over his head while it is light enough to lift there. The
     caller may name the way (opt.style). */
  function choose(O     , R        , dz        , opt     )         {
    if (opt && opt.style && STYLES[opt.style]) return opt.style;
    const kind = O.kind || '';
    const oneHand = O.m <= TB.oneHandMax && Math.max(O.l, O.w, O.h) <= 0.32 && !/sandbag|bag/.test(kind) || kind === 'pistol' || kind === 'mag';
    /* (In both hands 7.206) tossed to land at a place, underarm as far as an underarm throw goes (about 10 m): the overarm
       throw cannot be lobbed at a gentle effort, and it skids on past the place */
    if (oneHand) return (opt && opt.far) || R > (opt && opt.land ? 10 : 7) ? 'over' : 'under';
    if (dz > 0.9 && O.m <= 20) return 'overhead2';
    if (R < 1.6 && dz > 0.3 && O.m <= 30) return 'push2';
    return 'swing2';
  }
  TB.choose = choose;

  /* ---- planning a throw: the way, the angle, how hard; then the throw itself --------------------------------------------

     sim, u (the thrower), t (the thing: things.ts's, or a spec), to: { x, y, z } where he means it to land, or far: as far
     as he can (the angle that carries furthest from his hand: handle.ts's farAngle, a little lower for his slower
     speed at a higher arm). -> { W (the whole throw), yaw (the way his body faces: the line to the target, less the way
     his throw leaves his hand), aim (the bearing he throws along), style, eps, short } */
  function seedOf(sim     , u     )         {
    const p = u && u.person, k = p && (p.nameKey || p.name) ? String(p.nameKey || p.name) : '#' + (u ? u.id : 0);
    let h = 2166136261;
    for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function gauss(r              )         { let s = 0; for (let i = 0; i < 6; i++) s += r(); return (s - 3) * 1.414; }
  function skillOf(sim     , u     )         {
    if (!sim || !u || !sim.skill) return 0.5;
    const a = sim.skill(u, 'handling'), b = sim.skill(u, 'marksmanship');
    return clamp(((a != null ? a : 0.5) + (b != null ? b : 0.5)) / 2, 0, 1);
  }
  TB.skillOf = skillOf;
  function plan(sim     , u     , t     , to     , opt      )      {
    opt = opt || {};
    const B = chainBody(sim, u), O = objOf(t);
    const gz = sim && sim.heightAt ? sim.heightAt(u.x, u.y) : 0;
    const dx = to.x - u.x, dy = to.y - u.y, R = Math.hypot(dx, dy) || 0.01;
    const zt = to.z != null ? to.z : (sim && sim.heightAt ? sim.heightAt(to.x, to.y) : gz);
    const half = t && t.cz != null ? t.cz : O.h / 2;
    const st = STYLES[choose(O, R, zt - gz, { style: opt.style || (to.style), far: to.far, land: to.land })];
    const sk = skillOf(sim, u), V = TB.vary, lerp = (a          ) => a[0] + (a[1] - a[0]) * sk;
    /* the angle he means, and his effort: from his belief of his own throw at a few angles (a practised thrower knows his
       flat throw, his long throw and his lob), the flattest that carries it there at what his arm gives (a flatter throw
       is the quicker and the surer), at the least effort that does (bisection on his three efforts); for distance, the
       angle that carries furthest; out of his reach at every angle, his furthest, and it falls short */
    const myBias = 1 + lerp(V.belief) * gauss(rngOf(seedOf(sim, u) ^ 0x7a11));
    const reachOf = (bel     , e        ) => {
      const v = at3(bel, 'v', e) * myBias, ee = at3(bel, 'el', e), x0 = at3(bel, 'x', e), h0 = at3(bel, 'z', e) + gz - zt - half;
      return x0 + carry(O, v, ee, Math.max(0, h0));
    };
    const ANG      = { over: [0.12, 0.3, 0.5, 0.65], under: [0.55, 0.75, 0.95], swing2: [0.6, 0.85], push2: [0.35, 0.6], overhead2: [0.35, 0.6], side2: [0.4, 0.65] };
    /* (In both hands 7.206) a throw meant to land at a place (G, a gun tossed to a mate) is lobbed: a flat throw skids on past
       the place it was meant for (a pistol thrown flat at 15 m/s slid 9 m on); the flat throw only when a lob will not reach */
    let angles = to.el != null ? [to.el] : (ANG[st.name] || [st.el]);
    if (to.land && to.el == null && st.name === 'over') angles = [0.45, 0.6, 0.3, 0.12];
    let el = angles[0], bel = belief(B, st, O, el), best = -Infinity, bestEl = el, bestBel = bel, found = false;
    for (const a of angles) {
      const b = belief(B, st, O, a), r1 = reachOf(b, 1);
      if (r1 > best) { best = r1; bestEl = a; bestBel = b; }
      if (!to.far && !found && r1 * 0.97 >= R) { el = a; bel = b; found = true; if (to.el == null) break; }
    }
    if (to.far || !found) { el = bestEl; bel = bestBel; }
    const reach = (e        ) => reachOf(bel, e);
    let eps = 1, short = false;
    if (to.far) eps = 1;
    else if (reach(1) < R) { eps = 1; short = true; }
    else {
      let lo = 0.12, hi = 1;
      for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (reach(m) < R) lo = m; else hi = m; }
      eps = (lo + hi) / 2;
    }
    /* his muscles' own noise, in proportion to how hard he calls on them, and his own timing */
    const rnd = sim && sim.random ? () => sim.random() : rngOf((Date.now() & 0xffff) ^ 0x51ed);
    const fear = clamp((u && u.suppression) || 0, 0, 1), tired = clamp((u && u.fatigue) || 0, 0, 1);
    const sF = lerp(V.force) * (1 + 0.8 * fear + 0.5 * tired), sR = lerp(V.release) * (1 + 1.0 * fear);
    const noise = new Float64Array(N);
    for (let j = 0; j < N; j++) noise[j] = 1 + sF * gauss(rnd);
    const late = opt.noNoise ? 0 : sR * gauss(rnd);
    const W = whole(B, st, O, { eps, el, late, noise: opt.noNoise ? null : noise });
    /* his body turned so that what leaves his hand goes along the line to the target: the line, less the way his
       throw leaves his hand in his own frame, and out by his aim's own spread */
    const aim = DM.atan2(dy, dx) + (opt.noNoise ? 0 : lerp(V.aim) * (1 + fear) * gauss(rnd));
    const azRel = DM.atan2(W.vRel[1], W.vRel[0]);
    /* the battle's axes are left-handed: his left (his frame's +y) is the battle's (sin a, -cos a), so an angle to his
       left in his frame is a smaller bearing in the battle's */
    const yaw = aim + azRel;
    return { W, st, O, B, yaw, aim, eps, el, short, late, R, belief: bel, style: st.name, most: reach(1) };
  }
  TB.plan = plan;
  /* how he throws it, for the words */
  TB.words = { over: 'overarm', under: 'underarm', swing2: 'swung up in both hands', push2: 'pushed from his chest', overhead2: 'heaved from over his head', side2: 'swung round from his hip' };
  /* a small generator of its own (mulberry32): a man's settled belief, from his name */
  function rngOf(seed        )               {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  TB.api = { seedOf, gauss, rngOf, mj };   // (Small things in the hand) for throw-hands.ts

  /* ---- the throw in the battle ------------------------------------------------------------------------------------------

     u.throwing: { W, yaw, x0, y0, g0, t0 (the battle's time the throw began), thing, from (where it was when he began),
     released }. His frame's point p is the battle's (x0 + p.x cos yaw + p.y sin yaw, y0 + p.x sin yaw - p.y cos yaw,
     g0 + p.z). */
  /* (Small things in the hand) a throw out of either of his own hands, or both, at a thing that may move (T.own: throw-hands.ts) is this same
     record, laid on the battle by its own frame (his left hand's is the other way round, and he goes on turning to his mark) */
  function toWorld(T     , p          , out          )           {
    if (T.own) return TB.ownThrow.place(T, p, out);
    const c = cos(T.yaw), s = sin(T.yaw);
    out[0] = T.x0 + p[0] * c + p[1] * s; out[1] = T.y0 + p[0] * s - p[1] * c; out[2] = T.g0 + p[2];
    return out;
  }
  const vecWorld = (T     , v          ) => { if (T.own) return TB.ownThrow.vec(T, v); const c = cos(T.yaw), s = sin(T.yaw); return [v[0] * c + v[1] * s, v[0] * s - v[1] * c, v[2]]; };
  TB.toWorld = toWorld;
  /* begin: the record laid on the battle at his place and the way he faces */
  P.throwBegin = function (           u     , t     , pl     )      {
    const g0 = this.heightAt ? this.heightAt(u.x, u.y) : 0;
    const T = { W: pl.W, plan: pl, yaw: pl.yaw, x0: u.x, y0: u.y, g0: (u.inBed && u.inBed.footZ != null ? u.inBed.footZ : g0), t0: this.time, thing: t,
      from: t ? { x: t.px, y: t.py, z: t.pz } : null, released: false, lastS: 0, side: pl.side || 1, own: pl.own || null };
    u.throwing = T;
    if (T.own) TB.ownThrow.begin(this, u, T); else u.angle = pl.aim;
    TB.stats.throws++;
    return T;
  };
  /* Let go: the chain's velocity at its release, and the hand's turn. */
  function releaseNow(sim     , u     , t     , letGo          , thrownBy          )       {
    const T = u.throwing, W = T.W;
    if (T.own) return;   // it goes at its own moment, inside the step (its hold)
    T.released = true;
    const v = vecWorld(T, W.vRel);
    const ww = vecWorld(T, W.wRel);
    /* a turn is a pseudo-vector: carried into the battle's left-handed axes it changes sign */
    const wx = -ww[0], wy = -ww[1], wz = -ww[2];
    letGo(sim, u, t, null, v);
    const R = t.R;
    t.wx = R[0] * wx + R[3] * wy + R[6] * wz; t.wy = R[1] * wx + R[4] * wy + R[7] * wz; t.wz = R[2] * wx + R[5] * wy + R[8] * wz;
    thrownBy(sim, u, t);
    if (W.st.spin && /bag/.test(t.kind || '')) {
      /* (underarm, a bag) the fingers roll off its edge and it goes spinning flat: about its own up, at the way's rate */
      t.wz += W.st.spin * 2 * Math.PI * Math.min(1, W.eps + 0.3);
    }
    T.relAt = sim.time;
    TB.lastRelease = { by: u.id, t: sim.time, v: Math.hypot(v[0], v[1], v[2]), el: W.elRel, style: W.st.name, eps: W.eps, x: t.px, y: t.py, z: t.pz };
  }
  TB.releaseNow = releaseNow;
  /* The hold while he throws: his hands carry it along the path the chain gives it (its middle and its turn at the
     substep's own time), a stiff spring and damper to that path with the path's own acceleration fed forward (his hands
     are on it: it goes where they go, and something in its way tears it from them as the hold's own tear does); at the
     chain's moment of release it leaves with the chain's velocity and the hand's turn. -> true while it handles the thing. */
  const OB12 = new Array(12).fill(0), OBm = new Array(12).fill(0), OBp = new Array(12).fill(0), PW = [0, 0, 0], PWm = [0, 0, 0], PWp = [0, 0, 0];
  TB.holdThrow = function (sim     , t     , h        , letGo          , thrownBy          )          {
    const u = t.held, T = u && u.throwing;
    if (!T || T.thing !== t || T.released || !u.hands || u.hands.act !== 'throw') return false;
    if (T.own) return TB.ownThrow.hold(sim, u, t, T, h, letGo, thrownBy);
    const TH = S.thingsModel, tau = (TH && TH.subT != null && TH.subStep === sim.tick ? TH.subT : sim.time) - T.t0, W = T.W;
    if (tau >= W.tRel) { releaseNow(sim, u, t, letGo, thrownBy); return true; }
    const dd = 0.004;
    const o = objAt(W, tau, OB12), om = objAt(W, Math.max(0, tau - dd), OBm), op = objAt(W, tau + dd, OBp);
    if (!o) return false;
    toWorld(T, o, PW);
    let vx = 0, vy = 0, vz = 0, ax = 0, ay = 0, az = 0;
    if (om && op) {
      toWorld(T, om, PWm); toWorld(T, op, PWp);
      vx = (PWp[0] - PWm[0]) / (2 * dd); vy = (PWp[1] - PWm[1]) / (2 * dd); vz = (PWp[2] - PWm[2]) / (2 * dd);
      ax = (PWp[0] - 2 * PW[0] + PWm[0]) / (dd * dd); ay = (PWp[1] - 2 * PW[1] + PWm[1]) / (dd * dd); az = (PWp[2] - 2 * PW[2] + PWm[2]) / (dd * dd);
    }
    /* from where it was when he began (on his shoulder, in his arms) onto the path, over most of his wind-up, the way a
       hand moves: minimum jerk, its own speed and acceleration fed forward too (a 17 kg sack brought down from the
       shoulder in a sixth of a second strayed 26 cm from his hands) */
    let bx = 0, by = 0, bz = 0;
    const Tb = Math.max(0.25, 0.8 * W.tWind);
    if (T.from && tau < Tb) {
      if (!T.p0) { const o0 = objAt(W, 0, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]); T.p0 = o0 ? toWorld(T, o0, [0, 0, 0]) : [T.from.x, T.from.y, T.from.z]; }
      const x = tau / Tb, k = 1 - mj(x), dk = -30 * x * x * (1 - x) * (1 - x) / Tb, d2k = -60 * x * (1 - x) * (1 - 2 * x) / (Tb * Tb);
      const ox = T.from.x - T.p0[0], oy = T.from.y - T.p0[1], oz = T.from.z - T.p0[2];
      bx = ox * k; by = oy * k; bz = oz * k;
      vx += ox * dk; vy += oy * dk; vz += oz * dk; ax += ox * d2k; ay += oy * d2k; az += oz * d2k;
    }
    /* his fingers move it with his hand: each substep the force that brings it to the path's own velocity and half way
       back to the path (a spring, however stiff, let a pistol fall 0.9 m behind an overarm hand that gains 1,500 m/s^2) */
    const m = t.m, hs = Math.max(1e-4, h);
    const ex = PW[0] + bx - t.px, ey = PW[1] + by - t.py, ez = PW[2] + bz - t.pz;
    const err = Math.hypot(ex, ey, ez);
    /* knocked off the path (something in its way, or his hold not equal to it): it goes from his hands */
    if (err > 0.2) { T.released = true; letGo(sim, u, t, 'It is knocked from his hands'); return true; }
    const kx = 0.5 / hs;
    const fx = m * ((vx + kx * ex) - t.vx) / hs, fy = m * ((vy + kx * ey) - t.vy) / hs, fz = m * ((vz + kx * ez) - t.vz) / hs + m * G;
    t.fx += fx; t.fy += fy; t.fz += fz;
    /* its turn: the axes the chain gives it, carried into the battle (one axis reversed: the battle's axes are
       left-handed, and its own must stay a right-handed set); turned at the path's own rate and half way back to it */
    const A = o, X = vecWorld(T, [A[3], A[4], A[5]]), Y = vecWorld(T, [A[6], A[7], A[8]]), Z = vecWorld(T, [A[9], A[10], A[11]]);
    Y[0] = -Y[0]; Y[1] = -Y[1]; Y[2] = -Y[2];
    const m00 = X[0], m10 = X[1], m20 = X[2], m01 = Y[0], m11 = Y[1], m21 = Y[2], m02 = Z[0], m12 = Z[1], m22 = Z[2];
    let qw        , qx        , qy        , qz        ;
    const tr = m00 + m11 + m22;
    if (tr > 0) { const S2 = sqrt(tr + 1) * 2; qw = 0.25 * S2; qx = (m21 - m12) / S2; qy = (m02 - m20) / S2; qz = (m10 - m01) / S2; }
    else if (m00 > m11 && m00 > m22) { const S2 = sqrt(1 + m00 - m11 - m22) * 2; qw = (m21 - m12) / S2; qx = 0.25 * S2; qy = (m01 + m10) / S2; qz = (m02 + m20) / S2; }
    else if (m11 > m22) { const S2 = sqrt(1 + m11 - m00 - m22) * 2; qw = (m02 - m20) / S2; qx = (m01 + m10) / S2; qy = 0.25 * S2; qz = (m12 + m21) / S2; }
    else { const S2 = sqrt(1 + m22 - m00 - m11) * 2; qw = (m10 - m01) / S2; qx = (m02 + m20) / S2; qy = (m12 + m21) / S2; qz = 0.25 * S2; }
    const bw = t.qw, bx2 = -t.qx, by2 = -t.qy, bz2 = -t.qz;
    let ew = qw * bw - qx * bx2 - qy * by2 - qz * bz2, exq = qw * bx2 + qx * bw + qy * bz2 - qz * by2;
    let eyq = qw * by2 - qx * bz2 + qy * bw + qz * bx2, ezq = qw * bz2 + qx * by2 - qy * bx2 + qz * bw;
    if (ew < 0) { ew = -ew; exq = -exq; eyq = -eyq; ezq = -ezq; }
    /* the path's own turn: from its axes either side, in his frame, carried over (a turn changes sign into the battle) */
    let owx = 0, owy = 0, owz = 0;
    if (om && op) {
      const wl = angVel([om[3], om[4], om[5], om[6], om[7], om[8], om[9], om[10], om[11]], [op[3], op[4], op[5], op[6], op[7], op[8], op[9], op[10], op[11]], 2 * dd);
      const ww = vecWorld(T, wl); owx = -ww[0]; owy = -ww[1]; owz = -ww[2];
    }
    const R = t.R, cwx = R[0] * t.wx + R[1] * t.wy + R[2] * t.wz, cwy = R[3] * t.wx + R[4] * t.wy + R[5] * t.wz, cwz = R[6] * t.wx + R[7] * t.wy + R[8] * t.wz;
    const kr = 0.5 / hs, Im = (t.Ix + t.Iy + t.Iz) / 3;
    t.tx += Im * ((owx + kr * 2 * exq) - cwx) / hs; t.ty += Im * ((owy + kr * 2 * eyq) - cwy) / hs; t.tz += Im * ((owz + kr * 2 * ezq) - cwz) / hs;
    T.err = Math.max(T.err || 0, err);
    return true;
  };
  /* his body carried through the stride (the hips' carry s), facing the way he throws, his legs standing in the throw */
  function throwsStep(sim     )       {
    for (const u of sim.units) {
      const T = u.throwing;
      if (!T) continue;
      if (!u.alive || (!u.hands || u.hands.act !== 'throw') && !(T.own && T.own.freed != null) || sim.time - T.t0 > T.W.tEnd + 0.1) { u.throwing = null; continue; }   // (freed: his hands his own again before his body is done, throw-hands.ts)
      if (T.own) continue;   // (throw-hands.ts moves him, before the things)
      const q = qAt(T.W, sim.time - T.t0, QTMP), s = q[S_], ds = s - T.lastS;
      if (abs(ds) > 1e-4) {
        const c = cos(T.yaw), sn = sin(T.yaw);
        u.x += ds * c; u.y += ds * sn; T.lastS = s;
      }
      u.angle = T.plan.aim;
    }
  }
  const QTMP = new Float64Array(N);
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'throws',
    reads: ['units', 'things'], writes: ['units'],
    phase: 'end', after: ['things'],
    when: (sim     ) => TB.on && sim.units && sim.units.some((u     ) => u.throwing),
    run(sim     ) { throwsStep(sim); },
  });

  /* ---- where his hands hold a thing (In both hands 7.206) ---------------------------------------------------------------

     Each kind's grips in its own frame (x along its length, y across, z up as it stands, from its centre of mass, m), as a
     hand takes them: a sack by its two ears, the corners where its ends are tied; a crate and the engineers' stores by the
     rope handles on their end faces, a little above the middle; an ammunition box and a jerrycan by the handle on top, the
     other hand under its far end; a carton, which has none, flat-palmed on its two ends; a rifle by its pistol grip and its
     handguard; a pistol by its grip; a magazine in the fingers. Two hands: one grip for each, the right hand to the one on
     his right; one hand: the first. The drawing puts his hands there (gl-world.ts's groundAt, and the throw's pose), so
     what he holds is held where it is held. EST from the things themselves (thing sizes: things.ts THING). */
  const GRIPS      = {
    sandbag: (t     ) => [[t.l * 0.46, 0, t.h * 0.35], [-t.l * 0.46, 0, t.h * 0.35]],
    crate: (t     ) => [[t.l * 0.5 + 0.02, 0, t.h * 0.12], [-t.l * 0.5 - 0.02, 0, t.h * 0.12]],
    stores: (t     ) => [[t.l * 0.5 + 0.02, 0, t.h * 0.12], [-t.l * 0.5 - 0.02, 0, t.h * 0.12]],
    chest: (t     ) => [[t.l * 0.5 + 0.02, 0, t.h * 0.15], [-t.l * 0.5 - 0.02, 0, t.h * 0.15]],
    carton: (t     ) => [[t.l * 0.5, 0, 0], [-t.l * 0.5, 0, 0]],
    ammo: (t     ) => [[0, 0, t.h * 0.5 + 0.035], [-t.l * 0.45, 0, -t.h * 0.5]],
    jerrycan: (t     ) => [[0, 0, t.h * 0.5 + 0.03], [t.l * 0.45, 0, -t.h * 0.3]],
    gun: (t     ) => [[-0.12 * t.l, 0, -0.06], [0.25 * t.l, 0, -0.01]],
    pistol: (t     ) => [[-0.25 * t.l, 0, -0.035]],
    mag: (t     ) => [[0, 0, 0]],
    chair: (t     ) => [[-t.l * 0.47, t.w * 0.35, t.h * 0.5], [-t.l * 0.47, -t.w * 0.35, t.h * 0.5]],
    table: (t     ) => [[t.l * 0.5, 0, t.h * 0.5], [-t.l * 0.5, 0, t.h * 0.5]],
  };
  TB.grips = GRIPS;
  /* The battle's point of grip i of thing t, from where it is (or from a pose {p, R} as it is drawn) */
  function gripWorld(t     , g          , pose      )           {
    const R = pose ? pose.R : t.R, c = pose ? pose.p : [t.px, t.py, t.pz], cz = t.cz != null ? t.cz - t.h / 2 : 0;
    const x = g[0], y = g[1], z = g[2] - cz;
    return [c[0] + R[0] * x + R[1] * y + R[2] * z, c[1] + R[3] * x + R[4] * y + R[5] * z, c[2] + R[6] * x + R[7] * y + R[8] * z];
  }
  /* Where his hand on `side` ('R' or 'L') holds t: two grips, the one on his right side to his right hand (his right is
     the battle's (-sin f, cos f) of his facing f); one grip, his right hand only. -> {x, y, z} or null (that hand free) */
  S.thingGripAt = function (t     , side        , ux        , uy        , facing        , pose      )      {
    const f = GRIPS[t && t.kind];
    if (!f) return null;
    const G0 = f(t);
    if (G0.length === 1) { if (side === 'L') return null; const w = gripWorld(t, G0[0], pose); return { x: w[0], y: w[1], z: w[2] }; }
    const a = gripWorld(t, G0[0], pose), b = gripWorld(t, G0[1], pose);
    const rx = -sin(facing), ry = cos(facing), da = (a[0] - ux) * rx + (a[1] - uy) * ry, db = (b[0] - ux) * rx + (b[1] - uy) * ry;
    const right = da >= db ? a : b, left = da >= db ? b : a, w = side === 'L' ? left : right;
    return { x: w[0], y: w[1], z: w[2] };
  };
  TB.gripWorld = gripWorld;

  /* ---- the drawing: his body posed from the throw ----------------------------------------------------------------------

     The same record: his joints at the time drawn, his parts placed by the chain (hips, chest, head, shoulders, the
     throwing arm), the thing's grips for both hands when two hands hold it, the other arm out toward the target and
     tucked in as the throw comes through (one hand), his feet where the way puts them (the front foot striding out over
     the wind-up), his legs from his hips to his feet with their own lengths. Blended in from the pose he was drawn in
     over its first 0.15 s and back out over the last 0.2 s. Drawing only: it reads the battle and writes nothing. */
  const PQ = new Float64Array(N), PP = new Float64Array(NP * 3), PK      = {}, TW = [0, 0, 0];
  function twoBone(out     , ai        , bi        , ci        , T          , a        , b        , pole          )       {
    const sx = out[ai * 3], sy = out[ai * 3 + 1], sz = out[ai * 3 + 2];
    let dx = T[0] - sx, dy = T[1] - sy, dz = T[2] - sz, d = Math.hypot(dx, dy, dz) || 1e-6;
    const most = a + b - 0.004;
    if (d > most) { const k = most / d; dx *= k; dy *= k; dz *= k; d = most; }
    const ux = dx / d, uy = dy / d, uz = dz / d, x = (a * a - b * b + d * d) / (2 * d), hh = sqrt(Math.max(0, a * a - x * x));
    const pd = pole[0] * ux + pole[1] * uy + pole[2] * uz;
    let px = pole[0] - ux * pd, py = pole[1] - uy * pd, pz = pole[2] - uz * pd;
    const pl = Math.hypot(px, py, pz) || 1; px /= pl; py /= pl; pz /= pl;
    out[bi * 3] = sx + ux * x + px * hh; out[bi * 3 + 1] = sy + uy * x + py * hh; out[bi * 3 + 2] = sz + uz * x + pz * hh;
    out[ci * 3] = sx + dx; out[ci * 3 + 1] = sy + dy; out[ci * 3 + 2] = sz + dz;
  }
  TB.twoBone = twoBone;
  /* a thing where it is drawn: between its pose at the step's start and its end, by the drawing's own alpha (gl-things.ts) */
  const DWN      = { p: [0, 0, 0], R: [1, 0, 0, 0, 1, 0, 0, 0, 1] };
  function drawnOf(t     )      {
    const TWn = root.CinderTween, a = TWn && TWn.valid ? TWn.alpha : 1, d = t.dp;
    if (!d || !(a < 1)) { DWN.p[0] = t.px; DWN.p[1] = t.py; DWN.p[2] = t.pz; for (let i = 0; i < 9; i++) DWN.R[i] = t.R[i]; return DWN; }
    DWN.p[0] = d[0] + (t.px - d[0]) * a; DWN.p[1] = d[1] + (t.py - d[1]) * a; DWN.p[2] = d[2] + (t.pz - d[2]) * a;
    let bw = t.qw, bx = t.qx, by = t.qy, bz = t.qz;
    if (d[3] * bw + d[4] * bx + d[5] * by + d[6] * bz < 0) { bw = -bw; bx = -bx; by = -by; bz = -bz; }
    let w = d[3] + (bw - d[3]) * a, x = d[4] + (bx - d[4]) * a, y = d[5] + (by - d[5]) * a, z = d[6] + (bz - d[6]) * a;
    const l = Math.hypot(w, x, y, z) || 1; w /= l; x /= l; y /= l; z /= l;
    const R = DWN.R;
    R[0] = 1 - 2 * (y * y + z * z); R[1] = 2 * (x * y - w * z); R[2] = 2 * (x * z + w * y); R[3] = 2 * (x * y + w * z); R[4] = 1 - 2 * (x * x + z * z); R[5] = 2 * (y * z - w * x); R[6] = 2 * (x * z - w * y); R[7] = 2 * (y * z + w * x); R[8] = 1 - 2 * (x * x + y * y);
    return DWN;
  }
  TB.drawnOf = drawnOf;
  const PS = new Float32Array(64 * 3);
  /* out: the drawn joints (ragdoll.ts J order, in the battle's frame) as the drawing made them; overwritten with the throw
     where it is under way. -> true if drawn so. */
  S.throwPoseAt = function (sim     , u     , now        , out     )          {
    const T = u && u.throwing, RD = root.CinderRagdoll;
    if (!T || !RD || !TB.on) return false;
    const J = RD.J, W = T.W, tau = now - T.t0;
    if (tau < 0 || tau > W.tEnd) return false;
    const B = W.B, st = W.st, two = st.hands === 2;
    const q = qAt(W, tau, PQ);
    fk(B, st, W.O, q, PP, PK);
    if (T.own) TB.ownThrow.at(T, tau);
    const K = PK, n = RD.JOINTS;
    if (PS.length < n * 3) return false;
    PS.set(out.subarray ? out.subarray(0, n * 3) : out.slice(0, n * 3));
    const put = (j        , p          ) => { toWorld(T, p, TW); out[j * 3] = TW[0]; out[j * 3 + 1] = TW[1]; out[j * 3 + 2] = TW[2]; };
    const tr = K.trunk, up = [tr[2], tr[5], tr[8]], fw = [tr[0], tr[3], tr[6]], lf = [tr[1], tr[4], tr[7]];
    put(J.pelvis, K.pelvis);
    put(J.chest, [K.chest[0] + up[0] * 0.03, K.chest[1] + up[1] * 0.03, K.chest[2] + up[2] * 0.03]);
    put(J.head, K.head);
    put(J.rSh, K.shR); put(J.lSh, K.shL);
    /* his hips turned with his pelvis */
    const yp = q[YP], cyp = cos(yp), syp = sin(yp), hw = B.hipW / 2;
    put(J.rHi, [K.pelvis[0] + syp * hw, K.pelvis[1] - cyp * hw, K.pelvis[2] - 0.03]);
    put(J.lHi, [K.pelvis[0] - syp * hw, K.pelvis[1] + cyp * hw, K.pelvis[2] - 0.03]);
    /* his feet: the back foot where it stands, the front foot striding out over the wind-up, lifted on its way */
    const F = st.feet, kW = clamp(tau / Math.max(0.05, W.tWind), 0, 1), lift = Math.sin(Math.PI * kW) * (F.stride > 0 ? 0.12 : 0.05);
    const fx = F.front0[0] + (F.front[0] - F.front0[0]) * mj(kW), fy = F.front0[1] + (F.front[1] - F.front0[1]) * mj(kW);
    /* after the throw his back foot comes up beside the front, as he steps through (the hips carried past it) */
    const kB = clamp((tau - W.tRel) / 0.35, 0, 1), sEnd = q[S_];
    const bx = F.back[0] + (Math.max(F.back[0], sEnd - 0.1) - F.back[0]) * mj(kB) * (F.stride > 0 ? 1 : 0);
    put(J.rFo, [bx, F.back[1], 0.06 + Math.sin(Math.PI * kB) * 0.06 * (F.stride > 0 ? 1 : 0)]);
    put(J.lFo, [fx, fy, 0.06 + lift]);
    const legA = B.H * 0.245, legB = B.H * 0.246 + 0.03;
    const pf = vecWorld(T, [cos(yp), sin(yp), 0]), pole = [pf[0], pf[1], 0.2];
    twoBone(out, J.rHi, J.rKn, J.rFo, [out[J.rFo * 3], out[J.rFo * 3 + 1], out[J.rFo * 3 + 2]], legA, legB, pole);
    twoBone(out, J.lHi, J.lKn, J.lFo, [out[J.lFo * 3], out[J.lFo * 3 + 1], out[J.lFo * 3 + 2]], legA, legB, pole);
    /* his arms */
    const objIn = tau < W.tRel;
    const aUp = B.ua, aLo = B.fa + B.hd * 0.42;
    const outward = (side        ) => { const L = vecWorld(T, lf); return [L[0] * side * 0.6 + 0 * up[0], L[1] * side * 0.6, -0.6]; };
    if (two) {
      /* each hand on its own end of the thing (its length across between them), the elbows out and down: on the thing as
         it is drawn while it is in his hands (between the battle's steps, as gl-things.ts draws it), else where the chain
         has it */
      const o = K.obj, ax = K.ax, hl = W.O.l * 0.42, th = T.thing, up = W.O.hang ? W.O.w * 0.3 : 0;
      let e1          , e2          ;
      const dw = objIn && th && th.held === u ? drawnOf(th) : null;
      const gf = th && GRIPS[th.kind] ? GRIPS[th.kind](th) : null;
      if (dw && gf && gf.length === 2) {
        /* (In both hands 7.206) on its own grips, as it is drawn */
        e1 = gripWorld(th, gf[0], dw); e2 = gripWorld(th, gf[1], dw);
      } else if (dw) {
        /* its own length's ends; a sack's ears, up toward his hands from its middle (its second axis in the battle is the
           hand's way reversed: the battle's axes are left-handed) */
        const R = dw.R, c = [dw.p[0] + R[1] * up, dw.p[1] + R[4] * up, dw.p[2] + R[7] * up];
        e1 = [c[0] + R[0] * hl, c[1] + R[3] * hl, c[2] + R[6] * hl]; e2 = [c[0] - R[0] * hl, c[1] - R[3] * hl, c[2] - R[6] * hl];
      } else {
        const c = [o[0] - ax[3] * up, o[1] - ax[4] * up, o[2] - ax[5] * up];
        e1 = toWorld(T, [c[0] + ax[0] * hl, c[1] + ax[1] * hl, c[2] + ax[2] * hl], [0, 0, 0]); e2 = toWorld(T, [c[0] - ax[0] * hl, c[1] - ax[1] * hl, c[2] - ax[2] * hl], [0, 0, 0]);
      }
      /* the end on his right to his right hand (his right in the battle: the trunk's left carried over, reversed) */
      const Lw = vecWorld(T, lf), cw = toWorld(T, K.chest, [0, 0, 0]);
      const r1 = (e1[0] - cw[0]) * Lw[0] + (e1[1] - cw[1]) * Lw[1];
      const tR = r1 < 0 ? e1 : e2, tL = r1 < 0 ? e2 : e1;
      if (!objIn) { const hR = toWorld(T, K.hand, [0, 0, 0]); tR[0] = hR[0]; tR[1] = hR[1]; tR[2] = hR[2]; tL[0] = hR[0] - vecWorld(T, lf)[0] * 0.3; tL[1] = hR[1] - vecWorld(T, lf)[1] * 0.3; tL[2] = hR[2]; }
      twoBone(out, J.rSh, J.rEl, J.rHa, tR, aUp, aLo, outward(-1));
      twoBone(out, J.lSh, J.lEl, J.lHa, tL, aUp, aLo, outward(1));
    } else {
      put(J.rEl, K.el); put(J.rHa, K.hand);
      /* the other arm: out toward the target as he winds up, tucked in to his chest as the throw comes through, then down */
      const kD = clamp((tau - W.tWind) / Math.max(0.05, W.tRel - W.tWind), 0, 1), kF = clamp((tau - W.tRel) / 0.3, 0, 1);
      const reachOut = st.name === 'over' ? [K.shL[0] + 0.45, K.shL[1] + 0.12, K.shL[2] + 0.05] : [K.shL[0] + 0.3, K.shL[1] + 0.15, K.shL[2] - 0.35];
      const tuck = [K.chest[0] + fw[0] * 0.2 + lf[0] * 0.12, K.chest[1] + fw[1] * 0.2 + lf[1] * 0.12, K.chest[2] - 0.18];
      const down = [K.shL[0] + 0.05, K.shL[1] + 0.06, K.shL[2] - 0.55];
      const a1 = mj(kW), a2 = mj(kD), a3 = mj(kF);
      const g = [0, 1, 2].map(i => { const p0 = reachOut[i], p1 = tuck[i], p2 = down[i]; return ((p0 * a1 + (1 - a1) * (down[i])) * (1 - a2) + p1 * a2) * (1 - a3) + p2 * a3; });
      twoBone(out, J.lSh, J.lEl, J.lHa, toWorld(T, g, [0, 0, 0]), aUp, aLo, outward(1));
    }
    if (T.own) TB.ownThrow.pose(T, out, J, K, tau, PS);
    /* the slung rifle with his chest: carried from where the drawing had it, as his chest has turned and moved */
    if (J.butt != null) {
      const c0 = [PS[J.chest * 3], PS[J.chest * 3 + 1], PS[J.chest * 3 + 2]], c1 = [out[J.chest * 3], out[J.chest * 3 + 1], out[J.chest * 3 + 2]];
      const yaw0 = Math.atan2(PS[J.lSh * 3 + 1] - PS[J.rSh * 3 + 1], PS[J.lSh * 3] - PS[J.rSh * 3]);
      const yaw1 = Math.atan2(out[J.lSh * 3 + 1] - out[J.rSh * 3 + 1], out[J.lSh * 3] - out[J.rSh * 3]);
      const dyaw = yaw1 - yaw0, cd = Math.cos(dyaw), sd = Math.sin(dyaw);
      for (const j of [J.butt, J.muzzle]) {
        const rx = PS[j * 3] - c0[0], ry = PS[j * 3 + 1] - c0[1], rz = PS[j * 3 + 2] - c0[2];
        out[j * 3] = c1[0] + rx * cd - ry * sd; out[j * 3 + 1] = c1[1] + rx * sd + ry * cd; out[j * 3 + 2] = c1[2] + rz;
      }
    }
    /* in from the drawing's own pose, and back out to it */
    const wIn = mj(tau / 0.15), wOut = mj((W.tEnd - tau) / (T.own && TB.ownRise ? TB.ownRise() : 0.2)), w = Math.min(wIn, wOut) * (T.own && TB.ownLeft ? TB.ownLeft(T.own, now) : 1);
    if (w < 1) for (let i = 0; i < n * 3; i++) out[i] = PS[i] + (out[i] - PS[i]) * w;
    return true;
  };

  root.CinderThrow = TB;
})(typeof window !== 'undefined' ? window : globalThis);

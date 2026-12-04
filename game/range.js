/* GENERATED from src/range.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* range.ts (The muster 7.25): the range. Men of the base lie at a firing point and fire their own weapons at targets, and
   the score is where their rounds really went.

   WHAT THE BATTLE ALREADY HAD, used here as it stands:
     the shot       P.shoot and every wrap of it (weapons.js the sight picture and the magazine, ammunition.js the
                    magazines as things, fire-modes.js one aimed round at a time beyond 25 m, experience.js the calm of
                    a deliberate shot and a man's fundamentals, fall-of-shot.js his hold and his reading of the strike,
                    line-of-fire.js no firing past one of his own, malfunctions.js the stoppage, operations.js the
                    line to the mark). A man fires because the step finds him ready and not held (sim.ts
                    fireWhenReady: `roe`), at what he sees (`seen`). Nothing here fires a weapon.
     the round      a thing with a place and a speed, flown a step at a time under gravity and drag and stopped by what
                    it meets (ballistics.js updateProjectiles). It is not a chance against a man. Each step it flies a
                    straight chord from (px, py, pz) to (x, y, z).
     a figure       drills.js makes a range's figure a unit of the other side that never thinks, moves or fires
                    (`drillTarget`), because the battle's deliberate shot is laid on a man in the firer's sight: its
                    calm (experience.js fireCalm) and its hold (fall-of-shot.js) ask for a unit he sees, and fire at a
                    place gets neither. The rest of the battle already knows the mark (body-armour.js, heart.js,
                    locomotion.js, malfunctions.js, experience.js `threatens`: a range figure frightens nobody).
     a thing aimed at where it is: `aimZ` (power.js: a lamp on its pole; sim.ts laySolution, operations.js aimPointFor).
     the place      a man of a place is walked to a point and laid down by his want (places.js placeWant, want.at), and
                    is held every step (`manual`, `roe: 'hold'`), which is why nobody on the base fires.
     ammunition     magazines as things, the change of one, its time by his hands (ammunition.js, handlingFactor).
     a man's record his person (people.js), which goes whole wherever he goes (carry.ts).
   drills.js has a range of its own, but as a battle of its own (`sim.drill`, a drill ground, its own wraps of step):
   it cannot be stood on the base, and it scores a figure by the battle's man-shaped body. What it found is kept: the
   figure as a unit, the pause between deliberate rounds (S.drillModel), the man told to engage (`fireOrder`).

   WHAT IS ADDED TO THE BATTLE HERE:
     A TARGET a round can strike. A Figure 11 (the charging man: a sheet 445 mm wide and 1,145 mm high, EST as recalled
     from the British small arms range pamphlets) pasted in the middle of a 1.22 m (4 ft) square screen on a frame. Its
     centre is 1.10 m over the ground unless the lane says how high its foot is. Every round in flight, whoever fired
     it, is tested against the screen where it flew: the chord of its step against the screen's plane. A strike is kept
     as an offset from the target's centre in metres (x to the firer's right, y up), with who fired it, when, and the
     round (its nature, its number in his practice, its speed and energy as it left that step). Nothing is drawn by
     dice: the offsets are the battle's own dispersion, drop and hold.
     THE FIGURE the battle's eye is laid on: one unit a lane, made the way drills.js makes one, standing where the
     screen stands. It has no body of its own (P.bodyVolumes gives it none), so a round goes through it as through
     paper and is slowed by nothing; the screen above is the one thing of the target a round can strike. It is looked
     at and aimed at where the screen's centre is (P.bodyK lifts the look, `aimZ` the lay). A unit of the other side in
     a man's sight is also "the enemy in sight" to the battle's books: what that wrongly credits him with (seconds of
     combat, composure learnt under fire) is put back when he comes off his aim (quiet, below); what it does to his
     heart (heart.js, some beats a minute, far short of what moves his aim) is left.
     THE PRACTICES and the range's discipline: a detail of men, one to a lane, taken through the conducting officer's
     words in order, each a state that lasts as long as the men take over it (their legs, their hands, the battle's
     own magazine change and sight picture) or, where there is no mechanism, a named figure in S.rangeModel.
     RANGE AMMUNITION: the man's own magazines are put aside and he is handed the practice's rounds in magazines of the
     battle's own kind; what he does not fire goes back into the range's stock; his own are given back when the detail
     is dismissed (when his hands are free of a magazine change, if he is in one). The time to fill a magazine is the
     ammunition point's own where there is one (armoury.ts S.armouryModel.round). NOT YET ONE WORLD: the rounds are
     on the range's own count (R.stock, kept across a close and an opening), not on the ammunition point's books:
     armoury.ts issues a man's first line by scale and has no issue for a practice to draw them through.
     THE SCORE on his person: `person.rangeCard`, plain data.

   NINE SEAMS OF THE BATTLE ARE WRAPPED, each for a range's figure only (`drillTarget.gallery`: the depot's range and
   the battle lane use `drillTarget.range` for a distance, and are not this file's), none of them `step`:
   bodyVolumes (no body), meleeAttack (no arms: it strikes nobody and is not struck), bodyK (where it is looked at),
   readShot (a strike read against the mark's own height), friendlyInLine (a range's firer laid on his own figure
   asks the battle's question with heights for a marker in his place in the gallery, and flat, as the battle asks
   it, for anybody else forward of him), updatePosture and stepCommanderStance (no commander weighs his strength
   against figures; in a place, and only while every living man of that side is a figure), rotorSees and
   vehicleTarget (no aircraft's crew and no vehicle's gunner takes a paper figure for a man: the first time the
   targets came up on the base the casualty helicopter's door gunner fired 84 rounds at them over the gallery).
   The last two are a stop-gap. A figure is a living man of the other side to every part of the battle that chooses
   or reports a target, and the battle already has the question that tells them apart (experience.js `threatens`):
   it should be asked in rotors.ts (doorGunOne, rotorGunshipTarget), vehicles.js (vehicleTarget) and ai-net.js (the
   report loop), each in its owner's file; then those two wraps go.

   SAFETY, as a range keeps it: nobody waits forward of a firing point; "load" is not given until the butt party is
   under cover and nobody else is forward; the party is not changed while rifles are loaded, nor stood down while a
   detail it marks is on the range; a marker who leaves the butts with rifles loaded, a round through a man, and a
   man down on the range, firer or marker, by whatever cause, are "stop, stop, stop": the rifles are unloaded and
   shown clear and the detail is dismissed with what it had fired unmarked. And THE WATCH: while rifles are loaded,
   any man forward of the firing point in use inside the danger area, whom the range itself sent there or whom the
   conducting officer or a firer can see (the battle's line of sight), stops the firing until he is out ("stop",
   then "carry on"; past RANGE.holdLimit the detail is unloaded and dismissed). Nobody is fired over: a firer's own
   line question is the battle's flat one for every man forward but a marker in his place under the mantlet.

   THE CONTRACT (the other pieces read this and nothing else of the file):
     sim.rangeOpen(spec) -> sim.range
        spec { axis                  radians, the way the range fires
               lanes: [{ id, points: { 100: {x, y}, 200: {x, y}, 300: {x, y} },   where a man lies, by distance
                         target: {x, y, z?}       where the frame stands; z the height of the screen's foot (m)
                         wait?: { 100: {x, y}, ... }, marker?: {x, y} }],
               hut?: {x, y, along?}  where a detail draws its rounds: a rank is formed on it, across the axis, or
                                     along the bearing `along` (radians) where a table stands in that line
               butts?: {x, y}        where a butt party waits, if the lanes name no marker's place
               danger?: [[x, y], ...]   the danger area, a polygon; with none, a fan worked out from the lanes
               stock?, screen?: {w, h} }
        Plain world metres. It may be called as soon as the map is laid: the figures are made when first wanted.
     sim.rangeBind(opts?) -> sim.range   at a base with PL.lines (cantonment.ts): the range opened from PL.lines.range
        in one call. Lanes 1..12 are its targets in order; a lane's points, waiting places and marker's place are
        the ground's stations; rounds are drawn at its table; its stop butt and mantlet are the works a round's end
        is named by (sim.range.works). opts { stock, screen }. null where no such ground is laid.
     sim.rangeDetail(men, practice, opts?) -> { ok, id, mark, men, refused: [{unit, why}], why? }
        men: units, unit numbers or rows of the place's people; practice: 'grouping', 'application' or a practice of
        the same shape; opts { lanes: [lane ids], mark: 'detail' | 'butts', officer }. One detail is on the range at
        a time; the next waits its turn behind the rearmost firing point, never forward of a rifle. `officer` (a man
        of the place) stands behind the line and walks it for the inspection; with none, nobody is moved for it.
     sim.rangeButts(men)             a butt party for the markers' gallery; sim.rangeButts([]) stands it down.
                                     -> { ok, men, why? }: refused while rifles are loaded, and a party is not stood
                                     down while a detail it marks is on the range or waiting (dismiss it first)
     sim.rangeDismiss(men?)          men (or everybody) off the range now, their own ammunition back on them: at
                                     once, or, for a man in the middle of a magazine change, when his hands have
                                     finished it (sim.range.pending holds him until then; he is not detailed again
                                     before it)
     sim.rangeClose()                the range shut (its figures are kept for the next opening, its tins as they are)
     sim.rangeReport()               what the screens and the tests read
     sim.range.red                   true while a detail is on the range or waiting for it, or a butt party is in
                                     the gallery: the red flags are flown
                                     (the ground's poles are PL.lines.range.flags; the page draws the flag)
     sim.range.detail.hold           null, or { t, unit }: firing is stopped for a man forward of the firing point
     sim.range.danger                the danger area, [[x, y], ...]; stats.checks the times firing was stopped for it
     sim.range.ends, stats.ends      where each round of a practice was stopped by the battle: `ends` the rounds that
                                     missed the screen [{by, serial, n, where, x, y, z}], `stats.ends` the count of
                                     all of them, { on: {where: n}, off: {where: n} } (on or off the screen); where:
                                     'butt', 'mantlet', 'frame', 'ground short', 'ground beyond', 'off the map',
                                     'spent', or 'thing' (some other solid). A man's entry carries `missed`, the
                                     same count for his own rounds (with 'another screen'), and `short`, rounds stopped inside the step they
                                     were fired in (the first 30 m: the ground in front of him, his own cover)
     S.placeWants                   the range's want is hung at the FRONT: a man on a detail is the range's until the
                                     detail is dismissed. A piece that must outrank it (an operation's table) hangs
                                     itself in front later, or calls sim.rangeDismiss first.
     S.rangeModel, S.rangeGroup(points)
     person.rangeCard { shoots: [{practice, dist, day, hour, weapon, issued, fired, on, hits, es, mr, mpi, strays,
                                  missed, short}],
                        best: { group, hits: {200: n, 300: n} } }      es, mr, mpi in mm
     u.drillTarget.gallery           on a figure (the lane's id): it is the range's. The page draws no man for it.
     sim.range.halted                null, or { t, detail, state, why }: the last time the range was stopped and
                                     the detail dismissed
     CinderEngine events             'range.word', 'range.strike', 'range.score', 'range.halt', 'range.hold'

   Determinism: nothing here draws from the battle's stream; a man's pause between rounds is a hash of who he is and
   which round it is. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath;

  function hash(s     )         { let n = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { n ^= s.charCodeAt(i); n = Math.imul(n, 16777619); } return n >>> 0; }
  const draw = (...parts       )         => (hash(parts.join(':')) % 100003) / 100003;

  const RANGE      = {
    on: true,
    /* ---- the target ---- */
    /* The Figure 11 and its screen, metres (EST as recalled; the 4 ft screen is 1.2192 m). A hit is a strike on the
       figure's sheet, as the butts count it. */
    figure: { name: 'Figure 11', w: .445, h: 1.145 },
    screen: { w: 1.22, h: 1.22 },
    /* The height of the centre over the ground when a lane gives no height for the screen's foot. It is the height
       the battle reads a standing man's strikes against (fall-of-shot.js readShot: 1.1 m), so the mark he aims at and
       the mark his eye corrects to are the same point. */
    centre: 1.1,
    /* The figure and its screen stand this far in front of the frame's point, toward the firing point (m): a solid
       frame at the point itself would stand between the eye and the figure. */
    standoff: .3,
    team: 1,                       // the figures' side: not the firers'
    /* The battle's own two heights for a standing man, read here and never set: where a strike on him is read
       against (fall-of-shot.js readShot) and where he is looked at (operations.js sight). */
    read: 1.1, eye: 1.4,
    /* A group is measured by the men at the target if its centre is no higher than a man can lay a rule on (m). */
    reach: 1.9,
    /* ---- the practices ---- each serial: the distance and the magazines filled for it (rounds in each) */
    practices: {
      grouping: { key: 'grouping', label: 'Grouping at 100 m', score: 'group', serials: [{ dist: 100, mags: [5] }] },
      application: { key: 'application', label: 'Application of fire at 200 and 300 m', score: 'hits', serials: [{ dist: 200, mags: [10, 10] }, { dist: 300, mags: [10, 10] }] },
    },
    /* ---- range ammunition ---- rounds in the range's tins at the start of a day (EST: a company through both
       practices is 100 x 45 = 4,500, and a reserve) */
    stock: 6000,
    /* ---- times, seconds, where the battle has no mechanism to give them (all EST) ---- */
    word: 2,                       // an order given and taken in before anybody moves on it
    fill: 1.2,                     // one round thumbed into a magazine, by his hands (x handlingFactor)
    ready: 3,                      // "ready": the working parts, the sights to the range, into the aim (x handling)
    unload: 4,                     // magazine off, working parts back, the round out, looked at (x handling)
    inspect: 2,                    // the officer at one breech
    pace: 1.3,                     // m/s, the officer along the line
    frame: 4,                      // a marker lowering a frame, or raising it
    count: 6,                      // a marker counting what is on a target and signalling it
    measure: 15,                   // a rule laid on a group, and the figure written down
    patch: 3,                      // one hole patched out (x the patcher's handling)
    look: .4,                      // between a firer's looks at his target (the battle's own thought is .35 to .5)
    readyLimit: 25,                // "ready" is not waited on longer than this for a man who cannot make out his target
    partyWait: 300,                // "butts, mark" with nobody in the gallery: how long a party is waited for
    perRound: 12, grace: 30,       // "stop" is given after this long a round issued, and this much more
    holdLimit: 120,                // firing stopped for a man forward who does not move: past this the rifles are unloaded and the detail dismissed
    /* ---- the watch, metres ---- */
    forward: 1.5,                  // a man this far in front of the firing point in use is forward of it
    place: 1.5,                    // a marker this near his place in the gallery is in it
    /* the danger area of a range opened with none given: from the rearmost firing point, this far outside the flank
       lanes, opening by `open` a metre (the ground's own fan opens 1 in 5), to `beyond` past the targets */
    flank: 4, open: .2, beyond: 150,
    /* ---- where men stand, metres ---- */
    rank: 1,                       // between men drawing rounds at the hut
    waitBack: 8,                   // behind his firing point, with no hut to draw at
    queueBack: 3,                  // between one waiting detail and the next behind it
    short: 1.2,                  // short of his target, when the detail goes forward
    officer: 4,                    // behind the middle of the line
    beside: .8, behind: .5,        // where he stands to look into one man's breech: to the man's right, and back
    keep: 12,                      // shoots kept on a man's card
  };
  S.rangeModel = RANGE;

  /* The pause between two deliberate rounds is the depot range's (drills.js), and the time past the sight picture at
     which a shot is deliberate is the calm model's (experience.js): read, so there is one of each. */
  const between = ()           => (S.drillModel && S.drillModel.range && S.drillModel.range.practices.grouping.between) || [2.6, 4.2];
  const settle = ()         => (S.fireCalmModel && S.fireCalmModel.settle) || .9;

  /* ---- a group, measured: the extreme spread (the two holes furthest apart), the mean point of impact, and the mean
     radius (how far the holes lie from it, on average). Points in metres, the answer in millimetres. ---- */
  function group(points       )      {
    const n = points.length;
    if (!n) return { n: 0, es: null, mr: null, mpi: null };
    let mx = 0, my = 0;
    for (const p of points) { mx += p.x; my += p.y; }
    mx /= n; my /= n;
    let es = 0, mr = 0;
    for (let i = 0; i < n; i++) {
      mr += Math.hypot(points[i].x - mx, points[i].y - my);
      for (let j = i + 1; j < n; j++) es = Math.max(es, Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y));
    }
    return { n, es: n > 1 ? Math.round(es * 1000) : null, mr: n > 1 ? Math.round(mr / n * 1000) : null, mpi: [Math.round(mx * 1000), Math.round(my * 1000)] };
  }
  S.rangeGroup = group;

  /* ==== THE TARGET ================================================================================================= */

  const unitOf = (sim     , id     ) => (id == null || id < 0 ? null : sim.unitById ? sim.unitById(id) : sim.units[id]);
  const ground = (sim     , x        , y        )         => (sim.heightAt ? sim.heightAt(x, y) || 0 : 0);
  /* A figure of this range. The mark is a key of its own: `drillTarget.range` is the depot's and the battle lane's
     (the distance to their figure), and a wrap keyed on it took the body off their figures too. */
  const isFig = (u     )          => !!(u && u.drillTarget && u.drillTarget.gallery != null);

  /* Each lane's heights, worked out when the ground can be asked (the range may be opened while the map is laid). */
  function lay(sim     , R     )       {
    for (const L of R.lanes) {
      if (L.cz != null) continue;
      L.ground = ground(sim, L.at.x, L.at.y);
      L.cz = L.ground + L.foot + R.screen.h / 2;
    }
  }

  /* The figure, the way drills.js makes one (makeDrillTarget): a unit of the other side that never thinks, moves or
     fires, in the targets' own section. Down, it is off the field. */
  function figure(sim     , R     , L     )      {
    let t = unitOf(sim, L.fig);
    if (t) return t;
    lay(sim, R);
    /* a figure of a range opened before on this battle is used again (rangeClose keeps them): a second opening
       makes no second set of men of the other side */
    const pool = sim._rangeFigs;
    while (!t && pool && pool.length) t = unitOf(sim, pool.shift());
    if (!t) {
      if (!sim.squads.some((q     ) => q.key === 'TARGETS')) sim.squads.push({ key: 'TARGETS', team: RANGE.team, type: 'ASSAULT', initial: 0, index: 0, aggression: 0, flankSign: 1, campaignName: 'Targets', staff: true });
      t = sim.newInfantry(RANGE.team, 'RIFLE', 'TARGETS', { x: L.at.x, y: L.at.y });
      const sq = sim.squads.find((q     ) => q.key === 'TARGETS'); if (sq) sq.initial = (sq.initial || 0) + 1;
    }
    t.x = L.at.x; t.y = L.at.y;
    t.drillTarget = { gallery: L.id, lane: L.i, kind: 'figure', posture: 'stand', up: false, hits: [], upAt: null, downAt: null, lift: (L.cz - L.ground) / RANGE.eye };
    t.manual = true; t.roe = 'hold'; t.posture = 'stand'; t.stanceOrder = 'stand'; t.angle = R.axis + Math.PI; t.path = []; t.goal = null;
    t.aimZ = L.cz;
    /* a figure carries nothing and thinks never (sim.ts: a man thinks when `think` runs out), and reports nothing:
       the battle lets every man of a section report what he remembers up its net (ai-net.js, when `reportAt` comes) */
    t.rounds = 0; t.magazines = []; t.spareMagazines = []; t.reserveRounds = 0; t.think = 1e9;
    t.seen = []; t.memory = null; t.reportAt = 1e12;
    t.alive = false; t.editorRemoved = true;
    L.fig = t.id; R.made++;
    return t;
  }
  function raise(sim     , R     , L     )       {
    const t = figure(sim, R, L), T = t.drillTarget;
    if (!L.up) R.up++;
    L.up = true;
    T.up = true; T.upAt = sim.time; T.downAt = null;
    t.alive = true; t.editorRemoved = false; t.unmanned = false; t.dead = false; t.incapacitated = false; t.hp = 100; t.path = [];
    t.x = L.at.x; t.y = L.at.y;
    if (SIM.menMoved) SIM.menMoved();
  }
  function lower(sim     , R     , L     )       {
    if (L.up) R.up = Math.max(0, R.up - 1);
    L.up = false;
    const t = unitOf(sim, L.fig); if (!t) return;
    const T = t.drillTarget;
    T.up = false; T.downAt = sim.time;
    t.alive = false; t.editorRemoved = true; t.path = [];
    /* nobody holds a sight picture on a figure that has gone down (drills.js lowerTarget) */
    for (const u of sim.units) {
      if (u.team === t.team || !u.seen) continue;
      if (u.seen.length && u.seen.includes(t.id)) u.seen = u.seen.filter((id     ) => id !== t.id);
      if (u.aimTarget === t.id) u.aimTarget = null;
      if (u.memory && u.memory.id === t.id) u.memory = null;
    }
  }
  /* A figure stays a figure whatever the battle makes of a unit of the other side standing in the open. */
  function figures(sim     , R     )       {
    for (const L of R.lanes) {
      const t = L.up ? unitOf(sim, L.fig) : null; if (!t) continue;
      t.think = 1e9; t.roe = 'hold'; t.manual = true; t.suppression = 0;
      /* what the battle's hearing gives it of the rifles (a place and a time) is nothing a sheet of paper keeps */
      if (t.memory) t.memory = null;
      if (t.path && t.path.length) t.path = [];
      if (t.x !== L.at.x || t.y !== L.at.y) { t.x = L.at.x; t.y = L.at.y; }
    }
  }

  /* No body of its own: a round goes through the figure as through paper. The screen (strikes, below) is what a round
     can strike. */
  const baseVol = P.bodyVolumes;
  if (baseVol) P.bodyVolumes = function (           u     ) {
    if (isFig(u)) return [];
    return baseVol.apply(this, arguments);
  };
  /* No arms either. The battle lets every living man strike the nearest of the other side within his reach (melee.js:
     the step asks nothing of his orders, and a man with an empty rifle uses the butt), and on a gallery range a
     marker stands under his target, inside it: the first time the targets came up over a butt party the figure in
     lane one put its rifle butt into the marker's head twice and laid him out. A figure strikes nobody and nobody
     strikes it. */
  const baseMelee = P.meleeAttack;
  if (baseMelee) P.meleeAttack = function (           a     , d     ) {
    if (isFig(a) || isFig(d)) return null;
    return baseMelee.apply(this, arguments);
  };
  /* Whether one of his own stands in the line. sim.ts asks it flat (friendlyInLine: a cone on the map, 40 mrad and a
     body wide, with no heights in it), so a marker in the gallery, under the target and two metres under the line,
     behind the mantlet, stops every shot in his own lane and in the lane either side of it: with three markers under
     twelve targets one firer in four could fire. The battle asks the same question with heights elsewhere
     (line-of-fire.js ownInLine: the muzzle and the mark where they are, and a man the line clears by LOF.over, 0.7 m
     over his head, is clear), and for a firer of the range laid on his own figure that is the one asked, of the
     markers in their places. Of nobody else: on a range nobody is fired over, and ownInLine alone let a lane fire
     eleven rounds a metre over a man standing ten metres short of its target. So every man the watch has forward
     of the firing point (R.fwd: not a marker in his place) is asked sim.ts's own flat question first, with its own
     figures, and holds the shot if he is in the cone. This belongs in sim.ts (friendlyInLine with the heights the
     battle already has); it is here, for the range's own shot only, until it is put there. */
  const baseInLine = P.friendlyInLine;
  if (baseInLine) P.friendlyInLine = function (           u     , laid         , d         ) {
    const R = this.range, D = R && R.detail, M = D && u && D.state === 'FIRE' ? D.byUnit[u.id] : null;
    if (M && !M.out && this.ownInLine) {
      const t = unitOf(this, R.lanes[M.lane].fig), shot = u._shotTarget;
      if (t && (shot ? shot === t : u.aimTarget === t.id)) {
        const way = typeof laid === 'number' ? laid : DM.atan2(t.y - u.y, t.x - u.x), far = typeof d === 'number' ? d : Math.hypot(t.x - u.x, t.y - u.y);
        for (const v of R.fwd) {
          const dv = Math.hypot(v.x - u.x, v.y - u.y);
          if (dv >= far || v === u) continue;
          const bearing = DM.atan2(v.y - u.y, v.x - u.x), off = Math.abs(DM.atan2(DM.sin(bearing - way), DM.cos(bearing - way)));
          if (off < DM.atan2(.45, dv) + .04) return true;
        }
        return !!this.ownInLine(u, t);
      }
    }
    return baseInLine.apply(this, arguments);
  };
  /* No aircraft's crew sees a man in a paper figure. Both of the battle's choosers for an aircraft's guns ask this
     seam of every living unit of the other side (rotors.ts doorGunOne, rotorGunshipTarget; the sight and the
     controller's hold ask it too), and a raised figure was exactly that. */
  const baseSees = P.rotorSees;
  if (baseSees) P.rotorSees = function (           h     , u     ) {
    if (isFig(u)) return false;
    return baseSees.apply(this, arguments);
  };
  /* Nor does a vehicle's gunner fire on one (operations.js fires at whatever vehicleTarget gives him). */
  const baseVehicleTarget = P.vehicleTarget;
  if (baseVehicleTarget) P.vehicleTarget = function (         ) {
    const t = baseVehicleTarget.apply(this, arguments);
    return isFig(t) ? null : t;
  };
  /* Looked at where the screen's centre is, which on a gallery range is well over a man's height (the battle lifts the
     point a man is looked at the same way for a man on a rope or a wall: rotors.ts, traverse.js). */
  const baseK = P.bodyK;
  P.bodyK = function (           u     ) {
    if (isFig(u) && u.drillTarget.lift) return u.drillTarget.lift;
    return baseK ? baseK.apply(this, arguments) : 1;
  };
  /* A strike is read against the figure's centre. fall-of-shot.js reads every strike against a man standing on the
     ground (1.1 m), though the same file lays the shot on `aimZ` where the mark has a height of its own; so for a
     target on a frame the strike is handed to it moved by the difference (in the proportion of the distance, for a
     round that struck beyond the mark). With the centre at 1.1 m nothing is moved. This belongs in fall-of-shot.js
     (readShot's tz: t.aimZ when it has one); it is here until it is put there. */
  const baseRead = P.readShot;
  if (baseRead) P.readShot = function (           p     , kind        , x        , y        , z        , s        ) {
    const F = p && p.fos, t = F && z != null && this.entity ? this.entity(F.t) : null;
    if (isFig(t) && t.aimZ != null) {
      const dz = t.aimZ - (ground(this, t.x, t.y) + RANGE.read);
      if (dz) z -= dz * (kind === 'struck' && F.d > 0 ? s / F.d : 1);
    }
    return baseRead.call(this, p, kind, x, y, z, s);
  };
  /* Nobody weighs his strength against a range's (drills.js says the same of its own): with figures standing on a
     base, the other side's commander is not a commander. */
  const basePosture = P.updatePosture, baseStance = P.stepCommanderStance;
  /* Only while every living man of the figures' side is a figure: the day the base is attacked, the other side has a
     commander again. Asked a few times a second at most, so the roll is read once a second and the answer kept. */
  const figuresOnly = (sim     )          => {
    const R = sim.range;
    if (!sim.place || !R || !(R.made > 0)) return false;
    if (R.onlyAt == null || sim.time - R.onlyAt >= 1 || sim.time < R.onlyAt) {
      R.onlyAt = sim.time;
      R.only = !sim.units.some((u     ) => u.team === RANGE.team && u.alive && !u.editorRemoved && !u.drillTarget);
    }
    return R.only;
  };
  if (basePosture) P.updatePosture = function (         ) { if (figuresOnly(this)) { this.forcePosture = ['NORMAL', 'NORMAL']; return; } return basePosture.apply(this, arguments); };
  if (baseStance) P.stepCommanderStance = function (         ) { if (figuresOnly(this)) return; return baseStance.apply(this, arguments); };
  /* Nor is a side of paper a side with an aid post or a company plan. field-medicine.js sites a casualty collection
     point for every side with a living man, and ai-company.js plans for every side with a section: the moment the
     first figure came up the log had "Red casualty collection point is at grid ...", and the figures' section, with
     no rounds, was ordered back "out of ammunition" over the net ("COMPANY / PLAN"). Both questions belong in their
     own files (`!u.drillTarget`, as experience.js `threatens` asks); here, for the same while as above. */
  const baseSite = P.aidSiteFor, basePlan = P.companyPlan;
  if (baseSite) P.aidSiteFor = function (           team        ) { if (team === RANGE.team && figuresOnly(this)) return null; return baseSite.apply(this, arguments); };
  if (basePlan) P.companyPlan = function (           team        ) { if (team === RANGE.team && figuresOnly(this)) return; return basePlan.apply(this, arguments); };

  /* ---- the strikes: every round's flight this step against every screen that is up ----------------------------------

     The battle flies a round along a straight chord each step, from where it was (px, py, pz) to where it is, or to
     where it stopped. The screen is a rectangle in the plane across the range's axis through the target's centre C.
     With n the unit vector the range fires along and s(P) = (P - C) . n, a chord from A to B crosses the plane where
     f = -s(A) / (s(B) - s(A)), at X = A + f (B - A); the offsets are (X - C) . r to the firer's right and X.z - C.z up.
     A round that was turned by something during the step did not fly one chord, and is left out (counted). */
  function watch(sim     , R     )       {
    const list = R.flying; list.length = 0;
    R.tick++;
    for (const p of sim.projectiles) { p._rt = R.tick; p._rb = p.bounces | 0; list.push(p); }
  }
  /* ---- where a round of a practice was stopped -------------------------------------------------------------------
     The battle stops a round in what it meets and leaves it where it stopped (ballistics.js): in a thing, on the
     ground, or past the map's edge, where it is let go. A round the step no longer holds is read where it lies:
     against the map's edge, then the range's own works (the stop butt and the mantlet, from the ground: rangeBind),
     then the ground, short of the targets or beyond them. Nothing is decided here; it is a reading. */
  const boxOf = (o     )      => (o && o.x != null ? { x0: o.x - o.w / 2, x1: o.x + o.w / 2, y0: o.y - o.d / 2, y1: o.y + o.d / 2, z0: o.z || 0, z1: (o.z || 0) + o.h } : null);
  const inBox = (b     , p     , m        )          => p.x >= b.x0 - m && p.x <= b.x1 + m && p.y >= b.y0 - m && p.y <= b.y1 + m && p.z >= b.z0 - m && p.z <= b.z1 + m;
  function ended(sim     , R     , p     )         {
    const map = sim.map;
    if (map && (p.x <= 0 || p.y <= 0 || p.x >= map.w || p.y >= map.h)) return 'off the map';
    const W = R.works;
    if (W) {
      if (W.butt && inBox(W.butt, p, .06)) return 'butt';
      if (W.mantlet && inBox(W.mantlet, p, .06)) return 'mantlet';
      for (const f of W.frames) if (inBox(f, p, .06)) return 'frame';
    }
    if (p.z <= ground(sim, p.x, p.y) + .03) {
      const L = R.lanes[0];
      return (p.x - L.at.x) * R.ax + (p.y - L.at.y) * R.ay < 0 ? 'ground short' : 'ground beyond';
    }
    if (!(p.life > 0) || p.energy < 5) return 'spent';
    return 'thing';
  }
  function strikes(sim     , R     )       {
    const list = R.flying, D = R.detail;
    /* the rounds fired in this step: flown already, from the muzzle */
    for (const p of sim.projectiles) {
      p._ra = R.tick;
      if (p._rt === R.tick) continue;
      p._rt = R.tick; p._rb = 0; list.push(p);
      const M = D && typeof p.owner === 'number' ? D.byUnit[p.owner] : null;
      if (M && D.state === 'FIRE') { p._rk = D.key; p._rn = M.fired; p._rm = M; M.tracked++; }
    }
    if (R.up) screens(sim, R, list);
    /* the rounds of a practice that the step no longer holds: where each was stopped */
    for (const p of list) {
      if (!p._rk || p._ra === R.tick) continue;
      const where = ended(sim, R, p), E = R.stats.ends, side = p._rh ? E.on : E.off;
      side[where] = (side[where] || 0) + 1;
      /* a round that went through a man on its way (the battle keeps whom: bodyIgnored) is the one thing a range
         must never have, and is counted whatever it did to him */
      if (p.bodyIgnored && p.bodyIgnored.size) { R.stats.men++; R.struck++; }
      const M = p._rm;
      /* (a round on another man's screen missed his own, and is that man's stray) */
      if (p._rh) { if (M && p._rh - 1 !== M.lane) M.missed['another screen'] = (M.missed['another screen'] || 0) + 1; continue; }
      if (M) M.missed[where] = (M.missed[where] || 0) + 1;
      R.ends.push({ by: p.owner, serial: p._rk, n: p._rn, where, x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2) });
      if (R.ends.length > 600) R.ends.splice(0, R.ends.length - 600);
    }
    list.length = 0;
  }
  function screens(sim     , R     , list       )       {
    for (const p of list) {
      if (p.px === undefined) continue;
      if ((p.bounces | 0) !== p._rb) { R.stats.turned++; continue; }
      for (const L of R.lanes) {
        if (!L.up) continue;
        const s0 = (p.px - L.at.x) * R.ax + (p.py - L.at.y) * R.ay, s1 = (p.x - L.at.x) * R.ax + (p.y - L.at.y) * R.ay;
        if (!(s0 < 0 && s1 >= 0)) continue;
        const f = -s0 / (s1 - s0);
        const X = p.px + (p.x - p.px) * f, Y = p.py + (p.y - p.py) * f, Z = p.pz + (p.z - p.pz) * f;
        const right = (X - L.at.x) * R.rx + (Y - L.at.y) * R.ry, up = Z - L.cz;
        if (Math.abs(right) > R.screen.w / 2 || Math.abs(up) > R.screen.h / 2) continue;
        const on = Math.abs(right) <= R.figure.w / 2 && Math.abs(up) <= R.figure.h / 2 ? 'figure' : 'screen';
        const firer = typeof p.owner === 'number' ? unitOf(sim, p.owner) : null, w = firer && S.weaponProfiles ? S.weaponProfiles[firer.weaponId] : null;
        const hole = {
          lane: L.id, t: +sim.time.toFixed(3), by: p.owner != null ? p.owner : null, x: +right.toFixed(4), y: +up.toFixed(4), on,
          serial: p._rk || null, n: p._rn || null,
          /* the round: what it is (a shell's nature, or the cartridge of the weapon it came from), the weapon, and its
             speed (m/s) and energy (J) as it left the step it struck in */
          round: { nature: p.round || (w && w.caliber) || null, kind: p.kind, weapon: firer ? firer.weaponId || firer.weapon || null : null, v: Math.round(Math.hypot(p.vx, p.vy, p.vz)), e: Math.round(p.energy || 0) },
        };
        L.holes.push(hole); p._rh = L.i + 1;
        R.fall.push(hole); if (R.fall.length > 4000) R.fall.splice(0, R.fall.length - 4000);
        R.stats.strikes++; if (on === 'figure') R.stats.hits++;
        const T = (unitOf(sim, L.fig) || {}).drillTarget; if (T) { T.hits.push({ by: hole.by, at: sim.time, x: X, y: Y, z: Z }); if (T.hits.length > 60) T.hits.shift(); }
        if (root.CinderEngine) root.CinderEngine.emit(sim, 'range.strike', hole);
      }
    }
  }

  /* ==== THE RANGE, OPENED ========================================================================================== */

  P.rangeOpen = function (           spec     ) {
    if (!spec || typeof spec.axis !== 'number' || !Array.isArray(spec.lanes) || !spec.lanes.length) return null;
    if (this.range) this.rangeClose();
    const ax = DM.cos(spec.axis), ay = DM.sin(spec.axis);
    const screen = { w: (spec.screen && spec.screen.w) || RANGE.screen.w, h: (spec.screen && spec.screen.h) || RANGE.screen.h };
    const R      = {
      axis: spec.axis, ax, ay,
      /* the firer's right: x east and y south, so a man facing east has south on his right */
      rx: -ay, ry: ax,
      screen, figure: { ...RANGE.figure },
      lanes: [], hut: null, butts: spec.butts ? { x: spec.butts.x, y: spec.butts.y } : null,
      /* the tins are as the last range on this battle left them (rangeClose): opening it again fills nothing */
      stock: spec.stock != null ? spec.stock : this._rangeStock != null ? this._rangeStock : RANGE.stock,
      detail: null, queue: [], party: [], history: [], words: [], fall: [], flying: [], ends: [],
      /* the works a round's end is named by (rangeBind), and whether the red flags fly */
      works: null, red: false, halted: null,
      /* the watch: the danger area, the men forward of the firing point this step, those the range itself sent
         forward (by unit), rounds through a man since the last look; and the men whose own ammunition waits for
         their hands */
      danger: null, fwd: [], known: {}, struck: 0, pending: [],
      up: 0, made: 0, tick: 0, serial: 0,
      stats: { strikes: 0, hits: 0, turned: 0, issued: 0, fired: 0, returned: 0, details: 0, men: 0, checks: 0, ends: { on: {}, off: {} } },
    };
    /* the rank a detail draws its rounds in: across the axis, or along the side of the table the rounds are on */
    if (spec.hut) {
      const along = typeof spec.hut.along === 'number';
      R.hut = { x: spec.hut.x, y: spec.hut.y, rx: along ? DM.cos(spec.hut.along) : -ay, ry: along ? DM.sin(spec.hut.along) : ax };
    }
    spec.lanes.forEach((l     , i        ) => {
      const t = l.target; if (!t) return;
      const points      = {};
      for (const d in l.points || {}) points[d] = { x: l.points[d].x, y: l.points[d].y };
      const wait      = l.wait ? {} : null;
      if (wait) for (const d in l.wait) wait[d] = { x: l.wait[d].x, y: l.wait[d].y };
      R.lanes.push({
        id: l.id != null ? l.id : i, i: R.lanes.length, points, wait, marker: l.marker ? { x: l.marker.x, y: l.marker.y } : null,
        target: { x: t.x, y: t.y }, at: { x: t.x - ax * RANGE.standoff, y: t.y - ay * RANGE.standoff },
        foot: t.z != null ? +t.z : RANGE.centre - screen.h / 2, ground: 0, cz: null,
        fig: -1, up: false, holes: [], patched: 0, man: null,
        /* the ground's own frame behind the screen, if it laid one (an object's id) */
        prop: l.prop != null ? l.prop : null,
      });
    });
    if (!R.lanes.length) return null;
    /* The danger area: the ground's, or a fan from the rearmost firing point, outside the flank lanes, opening to
       RANGE.beyond past the targets. s is metres along the axis, r to the firer's right. */
    if (Array.isArray(spec.danger) && spec.danger.length >= 3) R.danger = spec.danger.map((p     ) => [p[0], p[1]]);
    else {
      let sRear = Infinity, sTar = -Infinity, rLo = Infinity, rHi = -Infinity;
      for (const L of R.lanes) {
        for (const d in L.points) sRear = Math.min(sRear, L.points[d].x * ax + L.points[d].y * ay);
        sTar = Math.max(sTar, L.at.x * ax + L.at.y * ay);
        const r = L.at.x * R.rx + L.at.y * R.ry; rLo = Math.min(rLo, r); rHi = Math.max(rHi, r);
      }
      if (!isFinite(sRear)) sRear = sTar - 100;
      const sFar = sTar + RANGE.beyond, open = (sFar - sRear) * RANGE.open, at = (s        , r        ) => [s * ax + r * R.rx, s * ay + r * R.ry];
      R.danger = [at(sRear, rLo - RANGE.flank), at(sFar, rLo - RANGE.flank - open), at(sFar, rHi + RANGE.flank + open), at(sRear, rHi + RANGE.flank)];
    }
    this.range = R;
    return R;
  };
  P.rangeClose = function (         ) {
    const R = this.range; if (!R) return;
    this.rangeDismiss();
    this.rangeButts([]);
    /* nobody leaves a shut range with its rounds: a magazine change still in a man's hands is finished now (hands.js) */
    handsFree(this, R, true);
    const pool = this._rangeFigs || (this._rangeFigs = []);
    for (const L of R.lanes) { lower(this, R, L); if (L.fig >= 0) { pool.push(L.fig); L.fig = -1; } }
    this._rangeStock = R.stock;
    this.range = null;
  };

  /* ==== THE RANGE, BOUND TO THE GROUND ==============================================================================

     The cantonment (src/cantonment.ts) lays a gallery range and says where everything of it is in PL.lines.range:
     twelve targets on frames over the markers' gallery, a firing point at each distance with a place a lane and a
     waiting place behind it, a marker's place under each target, the table by the hut, the mantlet and the stop butt.
     This opens the range on that ground in one call, and reads nothing but that record and the stations it names.

     The screen is the range's own (a Figure 11 on a 1.22 m sheet), with its foot at the height the ground gives the
     frame (2.4 m), and stands RANGE.standoff in front of the ground's frame, which is a solid of the battle behind
     it: a round holes the screen, then meets the frame's board or passes it, then the butt. The rank that draws
     rounds is formed along the side of the table the detail is served from (the way its station faces is across
     the table), since a rank across the range's axis there would stand in the table. */
  P.rangeBind = function (           opts      ) {
    const PL = this.place, G = PL && PL.lines && PL.lines.range;
    if (!G || typeof G.axis !== 'number' || !Array.isArray(G.targets) || !G.targets.length || !Array.isArray(G.firing)) return null;
    opts = opts || {};
    const at = (id     )      => { const s = id != null && id >= 0 ? PL.stations[id] : null; return s ? { x: s.x, y: s.y } : null; };
    const lanes        = [];
    G.targets.forEach((t     , k        ) => {
      const points      = {}, wait      = {};
      for (const f of G.firing) {
        const p = at(f.stations && f.stations[k]), w = at(f.wait && f.wait[k]);
        if (p) points[f.dist] = p;
        if (w) wait[f.dist] = w;
      }
      lanes.push({ id: k + 1, target: { x: t.x, y: t.y, z: t.z }, points, wait, marker: at(G.markers && G.markers[k]), prop: t.prop });
    });
    const table = G.table != null && G.table >= 0 ? PL.stations[G.table] : null;
    const R = this.rangeOpen({
      axis: G.axis, lanes, stock: opts.stock, screen: opts.screen, danger: G.danger,
      hut: table ? { x: table.x, y: table.y, along: (table.face || 0) + Math.PI / 2 } : null,
    });
    if (!R) return null;
    /* the works a round's end is named by: each a solid of the battle, read where the ground says it is */
    const solid = (id     )      => {
      const o = id != null ? (this.objects[id] && this.objects[id].id === id ? this.objects[id] : this.objects.find((x     ) => x.id === id)) : null;
      return o ? (this.worldBox ? this.worldBox(o) : o) : null;
    };
    R.works = { butt: boxOf(solid(G.butt && G.butt.prop) || G.butt), mantlet: boxOf(solid(G.mantlet && G.mantlet.prop) || G.mantlet), frames: G.targets.map((t     ) => boxOf(solid(t.prop))).filter(Boolean) };
    return R;
  };

  /* ==== THE MEN ==================================================================================================== */

  /* A man of the place, from a unit, a unit's number or his row. */
  function rowOf(sim     , m     )      {
    const PL = sim.place; if (!PL || m == null) return null;
    if (typeof m === 'object' && m.pid != null && m.unit != null && !('x' in m)) return m;
    const id = typeof m === 'object' ? m.id : m;
    return PL.people.find((q     ) => q.unit === id) || null;
  }
  const hand = (sim     , u     )         => (sim.handlingFactor ? sim.handlingFactor(u) || 1 : 1);
  const prod = (q     ) => { q.nextThink = 0; };
  const keyOf = (A     )         => 'range:' + A.post + ':' + A.lane + ':' + (A.dist || 0) + (A.cover ? ':cover' : '');
  const there = (q     )          => !!q.range && q.state === 'there' && q.wantKey === keyOf(q.range);
  function post(q     , where        , dist         )       {
    const A = q.range; if (!A) return;
    if (A.post === where && (dist == null || A.dist === dist)) return;
    A.post = where; if (dist != null) A.dist = dist;
    prod(q);
  }

  /* Where a post is on the ground. With no hut to draw at, rounds are drawn on the waiting line. */
  function postAt(sim     , R     , A     )      {
    const L = R.lanes[A.lane] || R.lanes[0];
    const rank = (c     , k        , n        ) => { const rx = c.rx != null ? c.rx : R.rx, ry = c.ry != null ? c.ry : R.ry; return { x: c.x + rx * (k - (n - 1) / 2) * RANGE.rank, y: c.y + ry * (k - (n - 1) / 2) * RANGE.rank }; };
    const waitAt = (dist     )      => { const w = L.wait && L.wait[dist], p = L.points[dist]; return w || (p ? { x: p.x - R.ax * RANGE.waitBack, y: p.y - R.ay * RANGE.waitBack } : null); };
    const where = A.post === 'draw' && !R.hut ? 'wait' : A.post;
    switch (where) {
      case 'draw': return rank(R.hut, A.k || 0, A.n || 1);
      case 'wait': return waitAt(A.dist);
      /* A detail whose turn has not come waits behind the REARMOST firing point of its lane, whatever distance it
         will fire from first: the detail on the range may be firing from any of them. A second waiting detail
         stands behind the first. */
      case 'queue': {
        let far = -1; for (const d in L.points) far = Math.max(far, +d);
        const w = far >= 0 ? waitAt(far) : null, back = RANGE.queueBack * Math.max(0, (A.ahead || 1) - 1);
        return w ? { x: w.x - R.ax * back, y: w.y - R.ay * back } : null;
      }
      case 'point': return L.points[A.dist] || null;
      case 'target': return { x: L.at.x - R.ax * RANGE.short, y: L.at.y - R.ay * RANGE.short };
      case 'gallery': return L.marker || (R.butts ? rank(R.butts, A.k || 0, A.n || 1) : null);
      case 'officer': {
        const D = R.detail, men = D ? D.men.filter((M     ) => !M.out) : [];
        let x = 0, y = 0, n = 0;
        for (const M of men) { const p = R.lanes[M.lane].points[A.dist]; if (p) { x += p.x; y += p.y; n++; } }
        return n ? { x: x / n - R.ax * RANGE.officer, y: y / n - R.ay * RANGE.officer } : null;
      }
      /* at one man's breech: beside him on his right, a little behind the point his elbows are on */
      case 'inspect': { const p = L.points[A.dist]; return p ? { x: p.x + R.rx * RANGE.beside - R.ax * RANGE.behind, y: p.y + R.ry * RANGE.beside - R.ay * RANGE.behind } : null; }
    }
    return null;
  }
  const DOING                         = {
    draw: 'drawing his rounds for the range', wait: 'waiting for his detail on the range', queue: 'waiting for his detail on the range', point: 'on the firing point',
    target: 'at his target, with the rule', gallery: 'in the butts, marking', officer: 'conducting the range', inspect: 'inspecting the rifles on the point',
  };
  /* What a man of the range wants: the point his duty has him at, lying at the firing point with his rifle. Asked by
     places.js placeWant before a man's own day (S.placeWants). */
  function rangeWant(           q     )      {
    const R = this.range, A = q.range;
    if (!R || !A) return null;
    const at = postAt(this, R, A); if (!at) return null;
    const L = R.lanes[A.lane] || R.lanes[0];
    const lies = A.post === 'inspect' ? L.points[A.dist] : null;
    const face = A.post === 'gallery' ? DM.atan2(L.at.y - at.y, L.at.x - at.x) : lies ? DM.atan2(lies.y - at.y, lies.x - at.x) : R.axis;
    return {
      /* a marker is down under the mantlet's crest while rifles are loaded, and on his feet to work his frames */
      key: keyOf(A), at, face, pose: A.post === 'point' ? 'prone' : A.cover ? 'kneel' : 'stand', armed: A.duty === 'fire', plain: true,
      doing: (A.cover ? 'in the butts, under cover' : DOING[A.post]) + (A.duty === 'fire' && (A.post === 'point' || A.post === 'target') ? ', lane ' + (A.lane + 1) : ''),
    };
  }
  (S.placeWants = S.placeWants || []).unshift(rangeWant);

  /* ---- range ammunition ---- */

  /* His own is put aside, in the order it lay in his pouches, and he is handed the serial's magazines. */
  function issue(sim     , R     , D     , M     )       {
    const u = unitOf(sim, M.unit), size = sim.magazineSize ? sim.magazineSize(u) : 30;
    if (!M.kept) M.kept = { rounds: u.rounds, magazines: u.magazines || null, spare: u.spareMagazines || null, reportAt: u.ammoReportAt, reported: u.ammoReported };
    const mags        = [];
    let total = 0;
    for (const want of D.serial.mags) {
      const n = Math.max(0, Math.min(want, size, R.stock - total));
      if (n > 0) { mags.push({ rounds: n, size }); total += n; }
    }
    R.stock -= total; R.stats.issued += total;
    u.rounds = 0; u.magazines = mags; u.spareMagazines = [];
    M.issued = total;
    if (sim.syncReserve) sim.syncReserve(u);
    /* a man on a firing point with five rounds does not call his section commander for a resupply (ammunition.js) */
    u.ammoReported = u.ammoState; u.ammoReportAt = sim.time + 1e7;
  }
  /* One round thumbed into a magazine, seconds. On a base with an ammunition point the figure is the armoury's own
     for his calibre and how it comes (armoury.ts S.armouryModel.round: on chargers, loose), so one act has one time
     on one base; with none, the range's. */
  function fill(u     )         {
    const ARM = S.armouryModel, w = S.weaponProfiles && u ? S.weaponProfiles[u.weaponId] : null;
    if (ARM && ARM.round) { const t = ARM.round[(w && ARM.pack && ARM.pack[w.caliber]) || 'loose']; if (t > 0) return t; }
    return RANGE.fill;
  }
  /* What he did not fire goes back in the tin. */
  function handBack(sim     , R     , M     )         {
    const u = unitOf(sim, M.unit); if (!u || M.issued == null) return 0;
    let left = Math.max(0, u.rounds | 0);
    for (const m of u.magazines || []) left += Math.max(0, m.rounds | 0);
    u.rounds = 0; u.magazines = []; u.spareMagazines = [];
    R.stock += left; R.stats.returned += left;
    if (sim.syncReserve) sim.syncReserve(u);
    u.ammoReported = u.ammoState;
    return left;
  }
  /* A figure in a man's sight is "the enemy in sight" to two of the battle's books: his seconds of combat are counted
     (people.js) and he is taught composure as a man under fire is (experience.js, talent.js). Neither is true of a
     paper figure, so both are put back as they stood when the targets came up. What the firing itself teaches him
     (marksmanship and handling by the round, observation by each strike he reads) is the battle's and is kept. */
  function quiet(sim     , M     , begin         )       {
    const u = unitOf(sim, M.unit), per = u && sim.ensurePerson ? sim.ensurePerson(u) : null;
    if (!per) return;
    if (begin) {
      if (M.was) return;
      M.was = { combat: per.combatSeconds, composure: per.skills ? per.skills.composure : null, practice: per.practice ? per.practice.composure : null, growth: per.growth ? per.growth.composure : null, reportAt: u.reportAt };
      /* A third book: every man with a sighting in mind reports it up his section's net (ai-net.js, when his
         `reportAt` comes), and seven firers sent "contact, enemy infantry" 123 times in a minute to the base's
         company commander. A man on his aim at a paper figure has no report to make: his next is put off until he
         is off it, as his ammunition report is (issue, above). */
      u.reportAt = sim.time + 1e7;
      return;
    }
    const W = M.was; if (!W) return;
    M.was = null;
    u.reportAt = W.reportAt;
    if (W.combat != null) per.combatSeconds = W.combat;
    if (W.composure != null && per.skills) {
      per.skills.composure = W.composure;
      if (per.practice && W.practice != null) per.practice.composure = W.practice;
      if (per.growth && W.growth != null) per.growth.composure = W.growth;
      if (sim.skillAverage) per.training = sim.skillAverage(per);
    }
  }
  /* His own ammunition back on him as it was; what he has of the range's goes back in the tin first. */
  function giveBack(sim     , R     , M     )       {
    const u = unitOf(sim, M.unit), K = M.kept;
    M.kept = null;
    if (!u || !K) return;
    if (M.issued != null && !M.unloaded) M.left = handBack(sim, R, M);
    u.rounds = K.rounds; u.magazines = K.magazines; u.spareMagazines = K.spare;
    u.ammoReportAt = K.reportAt; u.ammoReported = K.reported;
    if (sim.syncReserve && u.magazines) sim.syncReserve(u);
  }
  /* The men whose hands were on a magazine change when they came off the range. hands.js makes the change an act:
     until it ends his rifle holds nothing and the magazine's rounds are in his hand (`u.hands.rounds`), and they go
     into the rifle when it ends. Given his own back in the middle of it, the act then ended on top of them: his
     rifle held the range's five rounds where it had held his own thirty, and the tin was five short. So his own
     wait for his hands, as "unload" does. `now`: the range is shut, and the act is finished at once (hands.js
     handsFinish), since nothing will ask again. A man whose hands never come free (RANGE.grace) the same. */
  function handsFree(sim     , R     , now          )       {
    for (let i = R.pending.length - 1; i >= 0; i--) {
      const M = R.pending[i], u = unitOf(sim, M.unit);
      if (u && u.hands && !now && sim.time < M.handsBy) continue;
      if (u && u.hands && sim.handsFinish) sim.handsFinish(u);
      giveBack(sim, R, M);
      R.pending.splice(i, 1);
    }
  }
  /* Off the range: his own ammunition back on him as it was, his orders his own again. */
  function release(sim     , R     , M     , why         )       {
    const u = unitOf(sim, M.unit), q = M.row;
    if (M.out) return;
    M.out = true; if (why) M.why = why;
    quiet(sim, M, false);
    if (u) {
      if (M.kept) {
        if (u.hands && M.issued != null && !M.unloaded) { M.handsBy = sim.time + RANGE.grace; R.pending.push(M); }
        else giveBack(sim, R, M);
      }
      u.fireOrder = M.hadOrder; u.roe = 'hold';
      if (u.seen && u.seen.length) u.seen = [];
      if (u.memory && u.memory.id != null && isFig(unitOf(sim, u.memory.id))) u.memory = null;
      /* nor does he go on knowing the figures as men he once made out (weapons.js `spotted`) */
      if (u.spotted) for (const L of R.lanes) if (L.fig >= 0 && u.spotted[L.fig] != null) delete u.spotted[L.fig];
      u.aimTarget = null;
      /* the range knows where it leaves its own men: one left forward of a firing point is watched out (the watch) */
      R.known[u.id] = true;
    }
    const L = R.lanes[M.lane]; if (L && L.man === M.unit) L.man = null;
    if (q && q.range === M.A) { q.range = null; q.look = null; prod(q); }
  }

  /* ==== THE CONDUCTING OFFICER ===================================================================================== */

  function say(sim     , R     , D     , state        , text        )       {
    const rec = { t: +sim.time.toFixed(2), hour: sim.placeHour ? sim.placeHour() : null, detail: D.id, serial: D.si, state, text };
    R.words.push(rec); if (R.words.length > 200) R.words.shift();
    if (sim.log) sim.log('RANGE', text);
    if (root.CinderEngine) root.CinderEngine.emit(sim, 'range.word', rec);
  }
  const live = (D     )        => D.men.filter((M     ) => !M.out);
  const count = (n        )         => (['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] || String(n));

  /* A butt party is in the gallery when every marker of it is at his place, and, told to take cover, is down: his
     body takes a moment to get there (locomotion.js), and "load" is not given on the order but on the knee. */
  function partyIn(sim     , R     )        {
    return R.party.filter((q     ) => { const u = unitOf(sim, q.unit); return u && u.alive && there(q) && (!q.range.cover || u.posture !== 'stand'); });
  }
  /* "Butt party, under cover": each marker down on one knee where he stands (a kneeling man is 1.25 m to the battle,
     a standing one 1.8 m, under a crest of 2 m), and up again to mark. */
  function cover(sim     , R     , on         )       {
    for (const q of R.party) { const A = q.range; if (A && A.duty === 'mark' && !!A.cover !== on) { A.cover = on; prod(q); } }
  }
  /* How long the party takes over the detail's targets: each marker lowers his frames, counts and signals what is on
     them, patches them out and raises them, one lane after another; the longest of them is the party's time. */
  function marking(sim     , R     , D     , party       )         {
    const lanes = live(D).map((M     ) => R.lanes[M.lane]);
    let longest = 0;
    party.forEach((q     , j        ) => {
      let t = 0;
      const k = hand(sim, unitOf(sim, q.unit));
      lanes.forEach((L     , i        ) => { if (i % party.length === j) t += 2 * RANGE.frame + RANGE.count + L.holes.length * RANGE.patch * k; });
      longest = Math.max(longest, t);
    });
    return longest;
  }
  const down = (sim     , q     )          => { const u = unitOf(sim, q.unit); return !u || !u.alive || u.dead || u.incapacitated; };

  /* A man is down on the range, by whatever cause. "Stop, stop, stop": nothing more is fired, rifles that are loaded
     are unloaded and shown clear (the states that do it run as they always do), and the detail is dismissed with
     what it fired unmarked. The details waiting are sent away: the range is not fired on past a casualty. Whoever
     runs the range reads sim.range.halted and decides what follows. */
  function halt(sim     , R     , D     , why        )       {
    if (D.halt || D.done) return;
    D.halt = why; D.hold = null;
    R.halted = { t: +sim.time.toFixed(2), detail: D.id, state: D.state, why };
    say(sim, R, D, 'HALT', 'Stop! Stop! Stop! ' + why);
    if (root.CinderEngine) root.CinderEngine.emit(sim, 'range.halt', R.halted);
    for (const Q of R.queue) {
      for (const M of Q.men) release(sim, R, M, 'the range is closed: ' + why);
      if (Q.officer && Q.officer.range && Q.officer.range.detail === Q.id) { Q.officer.range = null; prod(Q.officer); }
    }
    R.queue.length = 0;
    if (D.state === 'LOAD' || D.state === 'READY' || D.state === 'FIRE') go(sim, R, D, 'STOP');
    else if (!LOADED[D.state]) go(sim, R, D, 'DISMISS');
  }
  /* The butt party and the officer, each step: a marker called away is no longer of the party; a marker or the
     officer down stops the range, and so does a marker who leaves the butts, whatever took him, while rifles are
     loaded: he will stand up and walk out in front of them. A round through a man is the same word. */
  function safety(sim     , R     , D     )       {
    let hurt = false, left = false;
    for (let i = R.party.length - 1; i >= 0; i--) {
      const q = R.party[i], gone = down(sim, q), his = !!q.range && q.range.duty === 'mark';
      if (!gone && his && !q.air) continue;
      if (his) { q.range = null; prod(q); }
      R.party.splice(i, 1);
      if (gone) hurt = true; else { left = true; R.known[q.unit] = true; }
    }
    const struck = R.struck; R.struck = 0;
    if (!D || D.done) return;
    if (hurt) halt(sim, R, D, 'A man is down in the butts.');
    else if (left && LOADED[D.state]) halt(sim, R, D, 'A marker has left the butts.');
    if (struck) halt(sim, R, D, 'A round has struck a man.');
    if (!D.done && D.officer && down(sim, D.officer)) { officer(sim, D); halt(sim, R, D, 'The conducting officer is down.'); }
  }

  /* ---- THE WATCH: the ground in front of the rifles ------------------------------------------------------------------
     A range's first rule is that nobody is forward of a loaded rifle. Each step that a detail is going onto the point
     or has rifles loaded, every man of the battle is asked where he is: forward of the firing point in use (by
     RANGE.forward along the axis) and inside the danger area. The detail's own men are on the point; a marker in his
     place in the gallery is under the mantlet, where the range put him. Anybody else is forward (R.fwd).
     What the range does about him is by what it knows: a man it sent forward itself (a marker stood down or called
     away, a detail left at its targets: R.known, until he is out) or one the conducting officer or a firer has a
     line of sight to (sim.sight, the battle's own). Going onto the point, "load" waits for him. With rifles loaded,
     "stop": nobody is free to fire and the practice stands still until he is out, then "carry on" (the time he cost
     is not counted against the practice); past RANGE.holdLimit the rifles are unloaded and the detail dismissed.
     A man nobody knows of and nobody can see stops nothing here, as on a range; each firer's own line question
     still holds his own shot (friendlyInLine, above). By night the line of sight is asked as by day (not built). */
  function inside(poly       , x        , y        )          {
    let on = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i], b = poly[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) on = !on;
    }
    return on;
  }
  function watchman(sim     , R     , D     , now        )       {
    const list = R.fwd; list.length = 0;
    D.fouled = null;
    const st = D.state, M0 = live(D)[0], p0 = M0 && D.serial ? R.lanes[M0.lane].points[D.serial.dist] : null;
    if (!p0 || (st !== 'POINT' && !LOADED[st])) return;
    const s0 = p0.x * R.ax + p0.y * R.ay + RANGE.forward;
    for (const u of sim.units) {
      if (u.team === RANGE.team || u.drillTarget || u.vehicle || u.editorRemoved || (!u.alive && !u.incapacitated)) continue;
      if (u.x * R.ax + u.y * R.ay <= s0) continue;
      const M = D.byUnit[u.id];
      if ((M && !M.out) || !inside(R.danger, u.x, u.y)) continue;
      list.push(u);
    }
    if (list.length) {
      /* (a marker in his place: by where he is, since his want is re-read when he is told to take cover) */
      for (const q of R.party) {
        const i = list.findIndex((u     ) => u.id === q.unit); if (i < 0 || !q.range) continue;
        const at = postAt(sim, R, q.range);
        if (at && Math.hypot(list[i].x - at.x, list[i].y - at.y) <= RANGE.place) list.splice(i, 1);
      }
    }
    for (const id in R.known) if (!list.some((u     ) => u.id === +id)) delete R.known[id];
    let who      = null;
    if (list.length) {
      /* the officer and the firers look down the range a few times a second (every eighth step), and a man once
         seen forward is known to be there until he is out: he does not clear the range by stepping behind the
         mantlet */
      const look = R.tick % 8 === 0, o = look && D.officer ? unitOf(sim, D.officer.unit) : null;
      const eyes = look ? (o && o.alive ? [o] : []).concat(live(D).map((M     ) => unitOf(sim, M.unit))) : [];
      for (const u of list) {
        if (R.known[u.id] || eyes.some((e     ) => e && e.alive && sim.sight(e, u))) { R.known[u.id] = true; who = u; break; }
      }
    }
    /* A man who will not go: the same man within five metres of where he was for the whole of `limit`. One who is
       walking out is waited for as long as he takes (a butt party has 100 to 300 m to come back). */
    const stuck = (limit        )          => {
      const F = D.foul;
      if (!F || F.id !== who.id || Math.hypot(who.x - F.x, who.y - F.y) > 5) { D.foul = { id: who.id, x: who.x, y: who.y, t: now }; return false; }
      return now - F.t > limit;
    };
    if (st === 'POINT') {
      D.fouled = who ? who.id : null;
      /* (the detail is not kept lying on the point for ever) */
      if (!who) D.foul = null;
      else if (stuck(RANGE.partyWait)) halt(sim, R, D, 'The range is not clear.');
      return;
    }
    if (st !== 'LOAD' && st !== 'READY' && st !== 'FIRE') return;
    if (who && !D.hold) {
      D.hold = { t: now, unit: who.id }; D.foul = null; stuck(0);
      R.stats.checks++;
      /* (the firers have had this step's word already: nobody goes into the next one free to fire) */
      for (const M of live(D)) { const f = unitOf(sim, M.unit); if (f) f.roe = 'hold'; }
      say(sim, R, D, 'HOLD', 'Stop! Stop! Stop! A man is forward of the firing point.');
      if (root.CinderEngine) root.CinderEngine.emit(sim, 'range.hold', { t: +now.toFixed(2), detail: D.id, state: st, unit: who.id });
    } else if (D.hold && !who) {
      /* the time he cost is not the practice's */
      const cost = now - D.hold.t;
      D.since += cost; if (D.until != null) D.until += cost;
      for (const M of live(D)) { if (M.busy != null) M.busy += cost; }
      D.hold = null; D.foul = null;
      say(sim, R, D, 'HOLD', 'The range is clear. Carry on.');
    } else if (D.hold && stuck(RANGE.holdLimit)) halt(sim, R, D, 'The range is not clear.');
  }

  /* The conducting officer, if one is posted to this detail and is still its: not hurt, not taken in hand, not called
     away by something that outranks the range. */
  function officer(sim     , D     )      {
    const q = D.officer; if (!q) return null;
    const u = unitOf(sim, q.unit), his = !!q.range && q.range.detail === D.id && q.range.duty === 'officer';
    if (his && !q.air && u && u.alive && !u.dead && !u.incapacitated && !u.possessed) return q;
    if (his) { q.range = null; prod(q); }
    D.officer = null;
    return null;
  }
  /* The states in which rifles on the point are loaded. */
  const LOADED                          = { LOAD: true, READY: true, FIRE: true, STOP: true, UNLOAD: true };
  /* Each state: the word that opens it, what is set going, and when it is over. A state lasts as long as the men take. */
  const STATES                      = {
    /* "Detail, draw N rounds": to the hut, and each man fills his magazines, a round at a time. */
    DRAW: {
      word: (D     ) => 'Detail, ' + D.serial.dist + ' metres: draw ' + D.rounds + ' rounds.',
      enter(sim     , R     , D     ) {
        const men = live(D);
        men.forEach((M     , k        ) => {
          const u = unitOf(sim, M.unit), per = sim.ensurePerson ? sim.ensurePerson(u) : null;
          M.A.k = k; M.A.n = men.length;
          M.issued = null; M.drawn = false; M.busy = null; M.unloaded = false; M.seen = false; M.done = false; M.settleAt = null; M.nextAt = 0; M.left = 0; M.why = null;
          M.fired = 0; M.fired0 = per ? per.roundsFired || 0 : 0; M.lastFired = 0; M.tracked = 0; M.missed = {};
          post(M.row, 'draw', D.serial.dist);
        });
      },
      over(sim     , R     , D     , now        ) {
        let all = true;
        for (const M of live(D)) {
          if (M.drawn) continue;
          all = false;
          if (!there(M.row)) continue;
          const u = unitOf(sim, M.unit);
          if (M.busy == null) M.busy = now + D.rounds * fill(u) * hand(sim, u);
          else if (now >= M.busy) { issue(sim, R, D, M); M.drawn = true; M.busy = null; }
        }
        return all;
      },
      next: () => 'POINT',
    },
    /* "On the firing point": each man to his lane, and down. Down is read from his body (locomotion.js): a slow man
       is not hurried. */
    POINT: {
      word: (D     ) => 'Detail, on the ' + D.serial.dist + ' metre firing point. Lying position: down.',
      enter(sim     , R     , D     ) { for (const M of live(D)) { post(M.row, 'point', D.serial.dist); R.lanes[M.lane].man = M.unit; } if (D.officer) post(D.officer, 'officer', D.serial.dist); cover(sim, R, true); },
      over(sim     , R     , D     ) {
        /* nobody is told to load while the butt party is still walking down the range in front of the rifles */
        if (D.mark === 'butts' && partyIn(sim, R).length < R.party.length) { D.waiting = 'the butt party is not yet in the gallery'; return false; }
        /* nor while anybody else is forward of the firing point: a party stood down and walking out, the last detail
           coming back from its targets, a man seen in the danger area (the watch) */
        if (D.fouled != null) { D.waiting = 'a man is forward of the firing point'; return false; }
        D.waiting = null;
        return live(D).every((M     ) => there(M.row) && unitOf(sim, M.unit).posture === 'prone');
      },
      next: () => 'LOAD',
    },
    /* "Load": the battle's own magazine change, in the battle's own time (ammunition.js reloadWeapon). */
    LOAD: {
      word: (D     ) => 'With a magazine of ' + count(D.serial.mags[0]) + ' rounds: load.',
      enter(sim     , R     , D     ) { for (const M of live(D)) { const u = unitOf(sim, M.unit); if (M.issued) sim.reloadWeapon(u); } },
      over(sim     , R     , D     , now        ) { return live(D).every((M     ) => now >= (unitOf(sim, M.unit).reloadUntil || 0)); },
      next: () => 'READY',
    },
    /* "Ready": the targets come up, each man makes ready and finds his own with the battle's eye. With a butt party,
       not before it is under cover in the gallery. */
    READY: {
      word: (D     ) => 'Range, ' + D.serial.dist + '. Ready.',
      enter(sim     , R     , D     ) {
        const now = sim.time;
        for (const M of live(D)) {
          const u = unitOf(sim, M.unit);
          raise(sim, R, R.lanes[M.lane]);
          M.busy = now + RANGE.ready * hand(sim, u);
          M.lookAt = now + RANGE.look * draw(M.unit, 'look');
          /* a new target at a new distance: his hold on it is begun afresh (fall-of-shot.js holdFor). The range is
             CALLED here, and his sights set to it, which the battle's shot does not yet know: it still judges the
             range by eye for every target (holdFor, 7 to 22 % by his observation) and every round (sim.ts
             laySolution, 12 % of the time of flight). On a known-distance range both should be nil; a `range known`
             on the shot belongs in those two files and is not built. */
          u._hold = null;
          quiet(sim, M, true);
        }
      },
      over(sim     , R     , D     , now        ) {
        if (D.mark === 'butts' && partyIn(sim, R).length < R.party.length) { D.waiting = 'the butt party is not yet in the gallery'; return false; }
        D.waiting = null;
        if (now - D.since > RANGE.readyLimit) return true;
        return live(D).every((M     ) => now >= M.busy && M.seen);
      },
      next: () => 'FIRE',
    },
    /* "In your own time, go on": each man fires when he is ready (firers, below). "Stop" when the last has fired his
       last, or the time is up. */
    FIRE: {
      word: () => 'In your own time: go on.',
      enter(sim     , R     , D     ) {
        for (const M of live(D)) {
          const u = unitOf(sim, M.unit), w = sim.ensureWeapon ? sim.ensureWeapon(u) : null;
          M.nextAt = sim.time; M.settleAt = null; u.fireOrder = true;
          if (!M.seen) M.why = 'cannot make out his target';
          /* the battle does not fire a weapon past its range (weapons.js): he lies there, and hands his rounds back */
          if (w && w.range < D.serial.dist) { M.done = true; M.why = 'his ' + (w.name || 'weapon') + ' does not carry ' + D.serial.dist + ' m'; }
        }
      },
      over(sim     , R     , D     , now        ) { return live(D).every((M     ) => M.done) || now - D.since > D.rounds * RANGE.perRound + RANGE.grace; },
      next: () => 'STOP',
    },
    /* "Stop": and the last round is let land. */
    STOP: {
      word: (D     ) => (D.halt ? null : 'Stop.'),
      enter(sim     , R     , D     ) {
        for (const M of live(D)) {
          const u = unitOf(sim, M.unit);
          u.roe = 'hold'; u.fireOrder = M.hadOrder;
          /* he comes off his aim */
          if (u.seen && u.seen.length) u.seen = [];
          u.aimTarget = null; M.seen = false;
          quiet(sim, M, false);
        }
      },
      over(sim     , R     , D     ) { return !sim.projectiles.some((p     ) => typeof p.owner === 'number' && D.byUnit[p.owner]); },
      next: () => 'UNLOAD',
    },
    /* "Unload": the magazine off and the chamber emptied, by his hands; what he did not fire goes back. */
    UNLOAD: {
      word: () => 'Unload.',
      enter(sim     , R     , D     ) { for (const M of live(D)) M.busy = sim.time + RANGE.unload * hand(sim, unitOf(sim, M.unit)); },
      over(sim     , R     , D     , now        ) {
        let all = true;
        for (const M of live(D)) {
          if (M.unloaded) continue;
          /* (a magazine change he was in the middle of at "stop" is finished first: its rounds are counted back) */
          if (now < M.busy || now < (unitOf(sim, M.unit).reloadUntil || 0)) { all = false; continue; }
          M.left = handBack(sim, R, M); M.unloaded = true;
        }
        return all;
      },
      next: () => 'CLEAR',
    },
    /* "Show clear": the officer along the line, a look into each breech. With a conducting officer posted to the
       detail he walks it, man to man from the right of the line, on his own legs by the place's ways, and the state
       lasts as long as he takes. With none posted the detail's own senior man is taken to do it and nobody is moved:
       the time is worked out from the same two figures (RANGE.inspect a breech, RANGE.pace along the line). */
    CLEAR: {
      word: () => 'For inspection: show clear.',
      enter(sim     , R     , D     ) {
        const men = live(D).filter((M     ) => R.lanes[M.lane].points[D.serial.dist]).sort((a     , b     ) => a.lane - b.lane);
        const pts = men.map((M     ) => R.lanes[M.lane].points[D.serial.dist]);
        let line = 0;
        for (let i = 1; i < pts.length; i++) line += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
        const worked = pts.length * RANGE.inspect + line / RANGE.pace;
        D.until = sim.time + worked;
        D.inspect = null;
        const q = officer(sim, D);
        if (q && men.length) {
          /* the last moment he is waited for: a man who cannot get along the line does not hold the range for ever */
          D.inspect = { lanes: men.map((M     ) => M.lane), i: 0, at: null, limit: sim.time + worked * 3 + 60, walked: 0 };
          q.range.lane = D.inspect.lanes[0]; post(q, 'inspect', D.serial.dist); prod(q);
        }
      },
      over(sim     , R     , D     , now        ) {
        const I = D.inspect, q = I ? officer(sim, D) : null;
        if (!I) return now >= D.until;
        const back = () => { if (q) { q.range.lane = D.men[0].lane; post(q, 'officer', D.serial.dist); prod(q); } D.inspect = null; };
        /* called away or hurt part of the way along, or held up: the rest of the line is worked out */
        if (!q) { D.inspect = null; D.until = now + (I.lanes.length - I.i) * RANGE.inspect; return false; }
        if (now > I.limit) { back(); return true; }
        if (!there(q)) return false;
        if (I.at == null) { I.at = now + RANGE.inspect; return false; }
        if (now < I.at) return false;
        I.i++; I.at = null;
        if (I.i >= I.lanes.length) { back(); return true; }
        q.range.lane = I.lanes[I.i]; prod(q);
        return false;
      },
      next: (D     ) => (D.halt ? 'DISMISS' : D.mark === 'butts' ? 'MARK' : 'FORWARD'),
    },
    /* "Butts, mark": each marker lowers his frames, counts and signals what is on them, patches them out and raises
       them, one lane after another. */
    MARK: {
      word: () => 'Clear. Butts: mark.',
      enter(sim     , R     , D     ) {
        for (const M of live(D)) lower(sim, R, R.lanes[M.lane]);
        /* the markers get up to their frames; the marking is timed from when they are on their feet at them */
        cover(sim, R, false);
        D.until = null;
      },
      over(sim     , R     , D     , now        ) {
        if (D.until == null) {
          const party = partyIn(sim, R), late = now - D.since > RANGE.partyWait;
          if (party.length && (party.length === R.party.length || late)) { D.waiting = null; D.until = now + marking(sim, R, D, party); return false; }
          D.waiting = R.party.length ? 'the markers are getting up to their frames' : 'no butt party in the gallery';
          /* nobody came to mark: the detail is not kept lying there for ever, and what it fired goes unmarked */
          if (late) { D.unmarked = 'no butt party came to mark'; return true; }
          return false;
        }
        if (now < D.until) return false;
        score(sim, R, D);
        return true;
      },
      next: (D     ) => (!D.unmarked && D.si + 1 < D.practice.serials.length ? 'DRAW' : 'DISMISS'),
    },
    /* "Detail, to the targets": the men walk forward. */
    FORWARD: {
      word: () => 'Clear. Detail, to the targets.',
      enter(sim     , R     , D     ) { for (const M of live(D)) { lower(sim, R, R.lanes[M.lane]); post(M.row, 'target'); } },
      over(sim     , R     , D     ) { return live(D).every((M     ) => there(M.row)); },
      next: () => 'SCORE',
    },
    /* At the targets: the rule on each group, the figure written down, the holes patched out. */
    SCORE: {
      word: () => 'Measure, and patch out.',
      enter(sim     , R     , D     ) {
        let longest = 0;
        for (const M of live(D)) longest = Math.max(longest, RANGE.measure + R.lanes[M.lane].holes.length * RANGE.patch * hand(sim, unitOf(sim, M.unit)));
        D.until = sim.time + longest;
      },
      over(sim     , R     , D     , now        ) { if (now < D.until) return false; score(sim, R, D); return true; },
      next: (D     ) => (D.si + 1 < D.practice.serials.length ? 'DRAW' : 'DISMISS'),
    },
    DISMISS: { word: () => 'Detail, dismissed.' },
  };

  function go(sim     , R     , D     , state        )       {
    const now = sim.time, last = D.times[D.times.length - 1];
    if (last && last.t1 == null) { last.t1 = +now.toFixed(2); last.s = +(now - last.t0).toFixed(2); }
    if (state === 'DRAW') {
      if (D.state) D.si++;
      D.serial = D.practice.serials[D.si];
      D.rounds = D.serial.mags.reduce((a        , b        ) => a + b, 0);
      D.key = D.id + ':' + D.si;
    }
    D.state = state; D.since = now; D.until = null; D.waiting = null;
    if (D.officer) prod(D.officer);
    const St = STATES[state], text = St.word ? St.word(D) : null;
    D.times.push({ state, serial: D.si, dist: D.serial ? D.serial.dist : null, t0: +now.toFixed(2), t1: null, s: null });
    if (text) say(sim, R, D, state, text);
    if (state === 'DISMISS') { finish(sim, R, D); return; }
    if (St.enter) St.enter(sim, R, D);
  }

  /* What the firers do in a step: who is still his detail's, what each has fired, his looks at his target, and whether
     he may fire. The firing itself is the battle's (sim.ts fireWhenReady, on the next step, with `roe` as left here).
     A deliberate round is his own drill: he takes up his sight picture when he is ready for the next round, lets it
     settle (the calm model's own figure for a deliberate shot), fires, and takes his pause. */
  function firers(sim     , R     , D     , now        )       {
    const looking = D.state === 'READY' || D.state === 'FIRE', pause = between();
    for (const M of D.men) {
      if (M.out) continue;
      const u = unitOf(sim, M.unit), q = M.row;
      if (!u || !u.alive || u.dead || u.incapacitated) { release(sim, R, M, 'a casualty'); halt(sim, R, D, 'A man is down on the firing point.'); continue; }
      if (u.possessed) { release(sim, R, M, 'taken in hand by the player'); continue; }
      if (q.range !== M.A || q.air) { release(sim, R, M, 'called away'); continue; }
      const per = sim.ensurePerson ? sim.ensurePerson(u) : null, L = R.lanes[M.lane];
      M.fired = per ? (per.roundsFired || 0) - M.fired0 : M.fired;
      if (M.fired > M.lastFired) {
        R.stats.fired += M.fired - M.lastFired; M.lastFired = M.fired;
        M.nextAt = now + pause[0] + (pause[1] - pause[0]) * draw(per ? per.id : M.unit, D.key, M.fired);
      }
      let roe = 'hold';
      if (looking) {
        if (now >= (M.lookAt || 0)) {
          M.lookAt = now + RANGE.look;
          sim.perceive(u);
          /* his own lane's figure and no other (drills.js: he is told which is his) */
          if (u.seen && u.seen.length) u.seen = u.seen.filter((id     ) => id === L.fig);
          /* the look leaves him "an enemy seen, here, now" (`memory`), which is what a man reports and remembers: of
             a figure he keeps none. His shot asks only what is in his sight. */
          if (u.memory && u.memory.id != null && isFig(unitOf(sim, u.memory.id))) u.memory = null;
          M.seen = !!(u.seen && u.seen.length);
          if (M.seen && M.why === 'cannot make out his target') M.why = null;
        }
        q.look = { x: L.at.x, y: L.at.y }; M.looks = true;
      } else if (M.looks) { q.look = null; M.looks = false; }
      /* (with firing stopped for a man forward, nobody is free to fire: the watch) */
      if (D.state === 'FIRE' && !M.done && !D.hold) {
        /* a magazine in his hand on its way to the rifle is in neither count (hands.js makes the change an act: the
           rounds are his weapon's when it ends) */
        const changing = now < (u.reloadUntil || 0);
        const dry = !changing && (u.rounds | 0) <= 0 && !(u.magazines || []).some((m     ) => m.rounds > 0);
        if (M.fired >= M.issued || dry) M.done = true;
        else if (u.primaryBroken) { M.done = true; M.why = 'his rifle is broken'; }
        else if (u.routine && u.routine.unarmed) M.why = 'his rifle is not in his hands';
        else if (M.seen) {
          if (u.aimTarget !== L.fig) { M.settleAt = null; if (now >= M.nextAt) roe = 'free'; }
          else {
            if (M.settleAt == null) M.settleAt = Math.max(u.aimReady || now, now) + settle();
            if (now >= M.settleAt && now >= M.nextAt) roe = 'free';
          }
        }
      }
      u.roe = roe;
    }
  }

  /* The serial's score, from what is on each man's own target by his own rounds; and the targets patched out. */
  function score(sim     , R     , D     )       {
    const PL = sim.place, day = PL ? PL.day : null, hour = sim.placeHour ? +sim.placeHour().toFixed(2) : null;
    for (const M of live(D)) {
      const u = unitOf(sim, M.unit), L = R.lanes[M.lane];
      const mine = L.holes.filter((h     ) => h.by === M.unit && h.serial === D.key);
      const g = group(mine);
      const entry      = {
        practice: D.practice.key, dist: D.serial.dist, day, hour, weapon: u.weaponId || u.weapon || null,
        issued: M.issued || 0, fired: M.fired, on: mine.length, hits: mine.filter((h     ) => h.on === 'figure').length,
        es: g.es, mr: g.mr, mpi: g.mpi, strays: L.holes.length - mine.length,
        /* his rounds that missed the screen, by where the battle stopped each; and those stopped inside the step
           they were fired in, which the range never saw in flight */
        missed: { ...(M.missed || {}) }, short: Math.max(0, M.fired - (M.tracked || 0)),
      };
      if (M.why) entry.why = M.why;
      const per = sim.ensurePerson ? sim.ensurePerson(u) : null;
      if (per) {
        const card = per.rangeCard || (per.rangeCard = { shoots: [], best: { group: null, hits: {} } });
        card.shoots.push(entry); if (card.shoots.length > RANGE.keep) card.shoots.shift();
        /* a group is a group of every round he was given: one off the screen is no group to measure */
        if (D.practice.score === 'group' && g.es != null && mine.length >= M.issued && (card.best.group == null || g.es < card.best.group)) card.best.group = g.es;
        if (D.practice.score === 'hits' && !(card.best.hits[entry.dist] >= entry.hits)) card.best.hits[entry.dist] = entry.hits;
      }
      D.results.push({ unit: M.unit, pid: M.row.pid, name: per ? per.name : null, lane: L.id, left: M.left || 0, holes: mine.map((h     ) => [h.x, h.y]), ...entry });
      if (root.CinderEngine) root.CinderEngine.emit(sim, 'range.score', { unit: M.unit, lane: L.id, ...entry });
    }
    for (const M of live(D)) { const L = R.lanes[M.lane]; L.patched += L.holes.length; L.holes = []; }
  }

  function finish(sim     , R     , D     )       {
    for (const M of D.men) release(sim, R, M);
    if (D.officer && D.officer.range && D.officer.range.detail === D.id) { D.officer.range = null; prod(D.officer); }
    for (const L of R.lanes) if (L.up) lower(sim, R, L);
    cover(sim, R, false);
    const last = D.times[D.times.length - 1]; if (last && last.t1 == null) { last.t1 = +sim.time.toFixed(2); last.s = 0; }
    D.done = true; D.t1 = sim.time; D.hold = null; R.fwd.length = 0;
    R.history.push({ id: D.id, practice: D.practice.key, mark: D.mark, t0: D.t0, t1: D.t1, times: D.times, results: D.results, halt: D.halt || null, unmarked: D.unmarked || null, men: D.men.map((M     ) => ({ unit: M.unit, lane: M.lane, fired: M.fired || 0, why: M.why || null })) });
    if (R.history.length > 20) R.history.shift();
    R.stats.details++;
    R.detail = null;
    flags(R);
  }
  /* The red flags fly while anybody is on the range for it: a detail on it or waiting, or a party in the gallery. */
  function flags(R     )       { R.red = !!(R.detail || R.queue.length || R.party.length); }

  /* One step of the range: the detail's men, the strikes of this step's flight, then the conducting officer. */
  function conduct(sim     , R     )       {
    const now = sim.time;
    let D = R.detail;
    if (R.pending.length) handsFree(sim, R);
    if (D) firers(sim, R, D, now);
    strikes(sim, R);
    figures(sim, R);
    safety(sim, R, D);
    if (D && !D.done) watchman(sim, R, D, now); else R.fwd.length = 0;
    /* (a casualty may have dismissed it in this step) */
    if (D && D.done) return;
    if (!D) {
      D = R.queue.shift();
      if (!D) return;
      R.detail = D; D.t0 = now;
      go(sim, R, D, 'DRAW');
      return;
    }
    if (!live(D).length) { go(sim, R, D, 'DISMISS'); return; }
    /* firing stopped for a man forward: the practice stands where it is until he is out */
    if (D.hold) return;
    if (now - D.since < RANGE.word) return;
    const St = STATES[D.state];
    if (St.over && St.over(sim, R, D, now)) go(sim, R, D, St.next(D));
  }

  /* What is left of the ground's frame behind a lane's screen: its hp, 0 when it is shot away, null where the
     ground laid none. */
  function frame(sim     , L     )                {
    if (L.prop == null) return null;
    const o = sim.objects[L.prop] && sim.objects[L.prop].id === L.prop ? sim.objects[L.prop] : sim.objects.find((x     ) => x.id === L.prop);
    return o && o.hp > 0 ? o.hp : 0;
  }

  /* ---- a detail, put through a practice ---- */
  P.rangeDetail = function (           men       , practice     , opts      ) {
    const R = this.range, refused        = [];
    opts = opts || {};
    if (!R) return { ok: false, why: 'no range is open', refused };
    if (!this.place) return { ok: false, why: 'the range takes its details from the people of a place', refused };
    const PR = typeof practice === 'string' ? RANGE.practices[practice] : practice;
    if (!PR || !Array.isArray(PR.serials) || !PR.serials.length) return { ok: false, why: 'no such practice', refused };
    lay(this, R);
    let lanes = opts.lanes ? opts.lanes.map((id     ) => R.lanes.find((L     ) => L.id === id)).filter(Boolean) : R.lanes.slice();
    lanes = lanes.filter((L     ) => PR.serials.every((s     ) => L.points[s.dist]));
    if (!lanes.length) return { ok: false, why: 'no lane has a firing point at every distance of the practice', refused };
    /* the ground's frame is a solid of the battle and every round through its board takes a little of it
       (ballistics.js): shot away, there is nothing to hang a target on, and the lane is out until it is replaced
       (which is not built: no man mends a frame yet) */
    lanes = lanes.filter((L     ) => frame(this, L) !== 0);
    if (!lanes.length) return { ok: false, why: 'every frame is shot away: the targets cannot be put up', refused };
    /* how the targets are marked: from the butts if a party is posted there, else by the detail at the targets if
       they can be reached, else not at all */
    const reachable = lanes.every((L     ) => L.foot + R.screen.h / 2 <= RANGE.reach);
    const mark = opts.mark || (R.party.length ? 'butts' : 'detail');
    if (mark === 'butts' && !R.party.length) return { ok: false, why: 'no butt party is posted (sim.rangeButts)', refused };
    if (mark === 'detail' && !reachable) return { ok: false, why: 'the targets stand over a gallery: they are marked from the butts, and no butt party is posted', refused };
    const D      = { id: ++R.serial, practice: PR, mark, si: 0, serial: null, rounds: 0, key: '', state: null, since: 0, until: null, waiting: null, men: [], byUnit: {}, times: [], results: [], officer: null, t0: null, t1: null, done: false };
    for (const m of men || []) {
      const q = rowOf(this, m), u = q ? unitOf(this, q.unit) : null;
      const no = (why        ) => refused.push({ unit: u ? u.id : (m && m.id != null ? m.id : m), why });
      if (!q || !u) { no('not a man of the place'); continue; }
      if (!u.alive || u.dead || u.incapacitated) { no('not fit to fire'); continue; }
      if (u.team === RANGE.team) { no('of the figures\' side'); continue; }
      if (q.range) { no('on the range already'); continue; }
      /* (the range's rounds of his last detail are still in his hands: handsFree) */
      if (R.pending.some((M     ) => M.unit === u.id)) { no('still changing the magazine of his last detail'); continue; }
      const w = !u.noFirearm && this.ensureWeapon ? this.ensureWeapon(u) : null;
      if (!w) { no('has no firearm'); continue; }
      /* a rifle range: nothing that bursts where it lands is fired at a paper figure (sim.ts shoot: a launcher's
         round, or a nature that explodes, is a rocket to the battle) */
      if (u.weapon === 'AT' || w.explosive) { no('his ' + (w.name || 'weapon') + ' is not a small arm: no practice for it on this range'); continue; }
      if (D.men.length >= lanes.length) { no('no lane free: the next detail'); continue; }
      const L = lanes[D.men.length];
      /* until his detail is called he waits behind the rearmost firing point (postAt, 'queue'): `ahead` is how many
         details are before his, the one on the range among them */
      const A = { duty: 'fire', detail: D.id, lane: L.i, post: 'queue', dist: PR.serials[0].dist, k: D.men.length, n: 1, ahead: R.queue.length + (R.detail ? 1 : 0) };
      const M      = { unit: u.id, row: q, lane: L.i, A, hadOrder: u.fireOrder, out: false, kept: null, issued: null, fired: 0, fired0: 0, lastFired: 0, tracked: 0, missed: {}, why: null };
      q.range = A; prod(q);
      D.men.push(M); D.byUnit[u.id] = M;
    }
    if (!D.men.length) return { ok: false, why: 'nobody to fire', refused };
    /* (the officer waits with his detail, and takes his place behind its line when it goes onto the firing point) */
    if (opts.officer) { const q = rowOf(this, opts.officer); if (q && !q.range) { q.range = { duty: 'officer', detail: D.id, lane: D.men[0].lane, post: 'queue', dist: PR.serials[0].dist, ahead: D.men[0].A.ahead }; prod(q); D.officer = q; } }
    R.queue.push(D);
    R.red = true;
    /* (whoever asks for a detail after a halt has decided the range is fit to fire on again) */
    R.halted = null;
    return { ok: true, id: D.id, mark, men: D.men.map((M     ) => M.unit), refused };
  };
  /* A butt party: men under cover in the markers' gallery while a detail fires, who mark when told. */
  P.rangeButts = function (           men       ) {
    const R = this.range; if (!R) return { ok: false, why: 'no range is open' };
    /* nobody walks into the gallery or out of it with rifles loaded on the point: the party is changed between serials */
    if (R.detail && LOADED[R.detail.state]) return { ok: false, why: 'the range is firing: the butt party is changed when the rifles are clear' };
    /* nor is the party stood down under a detail it marks: stood down while the detail was on its way to the point,
       it walked up the range in front of twenty rounds. The detail is dismissed first (rangeDismiss). */
    /* (who can be posted: a man with no duty on the range, or a marker of the party as it stands, posted again) */
    const rows = (men || []).map((m     ) => rowOf(this, m)).filter((q     , i        , a       ) => q && a.indexOf(q) === i && (!q.range || R.party.includes(q)));
    if (!rows.length && R.party.length && (R.detail ? [R.detail] : []).concat(R.queue).some((D     ) => D.mark === 'butts' && !D.done))
      return { ok: false, why: 'a detail marked from the butts is on the range or waiting for it: the party stays until it is dismissed' };
    /* the men stood down are forward of every firing point, and the range knows it: no detail loads until they are
       out (the watch) */
    for (const q of R.party) { if (q.range && q.range.duty === 'mark') { q.range = null; prod(q); } R.known[q.unit] = true; }
    R.party = [];
    rows.forEach((q     , k        ) => {
      const lane = Math.min(R.lanes.length - 1, Math.floor(k * R.lanes.length / rows.length));
      const A = { duty: 'mark', lane, post: 'gallery', dist: 0, k, n: rows.length };
      if (!postAt(this, R, A)) return;
      q.range = A; prod(q); R.party.push(q);
    });
    flags(R);
    return { ok: true, men: R.party.map((q     ) => q.unit) };
  };
  /* Off the range, now: the men named, or the detail on it and every detail waiting. */
  P.rangeDismiss = function (           men        ) {
    const R = this.range; if (!R) return;
    const all = R.queue.concat(R.detail ? [R.detail] : []);
    if (men) {
      const ids = new Set(men.map((m     ) => { const q = rowOf(this, m); return q ? q.unit : -1; }));
      for (const D of all) for (const M of D.men) if (ids.has(M.unit)) release(this, R, M, 'dismissed');
      return;
    }
    R.queue.length = 0;
    for (const D of all) {
      for (const M of D.men) release(this, R, M, 'dismissed');
      if (D === R.detail) finish(this, R, D);
      else if (D.officer && D.officer.range && D.officer.range.detail === D.id) { D.officer.range = null; prod(D.officer); }
    }
    flags(R);
  };
  /* (The trial) A lane's figure up or down for firing that is not a detail's (the trial's course: its own men told to
     engage their own figure). The screens take every round as they always do, whoever fired it. -> the figure (up) */
  P.rangeRaise = function (           id     )      {
    const R = this.range, L = R && R.lanes.find((l     ) => l.id === id);
    if (!L) return null;
    raise(this, R, L);
    return unitOf(this, L.fig);
  };
  P.rangeLower = function (           id     )       {
    const R = this.range, L = R && R.lanes.find((l     ) => l.id === id);
    if (L) lower(this, R, L);
  };
  /* What the screens and the tests read. */
  P.rangeReport = function (         ) {
    const R = this.range; if (!R) return null;
    const D = R.detail;
    return {
      axis: R.axis, screen: R.screen, figure: R.figure, stock: R.stock, red: R.red, bound: !!R.works, halted: R.halted, pending: R.pending.length, forward: R.fwd.map((u     ) => u.id),
      stats: { ...R.stats, ends: { on: { ...R.stats.ends.on }, off: { ...R.stats.ends.off } } }, ends: R.ends.slice(-40),
      lanes: R.lanes.map((L     ) => ({ id: L.id, at: L.at, centre: L.cz, up: L.up, man: L.man, frame: frame(this, L), holes: L.holes.map((h     ) => [h.x, h.y, h.on === 'figure' ? 1 : 0]), patched: L.patched })),
      detail: D ? {
        id: D.id, practice: D.practice.key, mark: D.mark, serial: D.si, dist: D.serial ? D.serial.dist : null, state: D.state, since: D.since, waiting: D.waiting, hold: D.hold || null,
        men: D.men.map((M     ) => ({ unit: M.unit, lane: R.lanes[M.lane].id, issued: M.issued, fired: M.fired, done: !!M.done, out: !!M.out, why: M.why || null })),
      } : null,
      waiting: R.queue.length, party: R.party.map((q     ) => q.unit), words: R.words.slice(-12), last: R.history[R.history.length - 1] || null,
    };
  };

  /* ---- into the step: two systems of the engine (src/engine.ts), and no wrap of step ---- */
  const busy = (sim     )          => { const R = sim.range; return !!R && RANGE.on && !!(R.detail || R.queue.length || R.up > 0 || R.pending.length); };
  if (root.CinderEngine) {
    /* before anything moves: which rounds are in flight, to be asked after the step where each went */
    root.CinderEngine.system({
      name: 'range.watch', reads: ['projectiles'], writes: ['range.flying'], phase: 'start',
      when: busy, run(sim     ) { watch(sim, sim.range); },
    });
    /* after everything has moved: the strikes, and the conducting officer */
    root.CinderEngine.system({
      name: 'range.conduct', reads: ['projectiles', 'range.flying', 'units', 'place'], writes: ['range', 'units'], phase: 'end', after: ['airbase.fly', 'airbase.tower'],
      when: busy, run(sim     ) { conduct(sim, sim.range); },
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);

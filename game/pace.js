/* GENERATED from src/pace.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Pace 7.315: how a section moves and how fast, and a vehicle's speed, from the chance of meeting the enemy on the
   ground ahead as its leader believes it (What he expects 7.314), and from how long its task can wait.

   WHAT WAS THERE. A section bounded (one fire team down and covering while the other moved: 0.44 m/s) only within
   170 m (DRILL.boundAt) of an enemy seen in the last 30 s, and otherwise walked in a wedge (1.22 m/s), whatever it had
   been told and however much its task mattered; a base of fire the same, and a reserve walked. Nothing hurried a
   section and nothing slowed one told of an enemy 300 m ahead a minute before. A vehicle drove at its fighting pace
   (its class's speed) wherever it went. (The speeds are a 1 km woodland skirmish's, seed 1.)

   HOW HE CHOOSES. Doctrine chooses a way of moving by the likelihood of contact and the need for speed. At each
   decision (below) the section's leader reads the next stretch of his route, the ground a walking section covers in a
   minute (EST), against what he believes and what he can see (expectation.ts expectRateAt): lambda_i, the rate at
   which an enemy he believes in, or one in plain view, could hurt a man standing at each point of it. Each way of
   moving takes the stretch in its own time and exposes the section to it in its own measure e_k, so the harm he
   expects of it is
        H_k = e_k x sum(lambda_i dt_i)
   and what he weighs is
        J_k = H_k / bold + t_k x matters / tau + the breath his men spend.
   The ways: travelling, a wedge (e 1; 1.2 m/s measured); travelling overwatch, one fire team trailing 30 m to cover
   the other (e 0.85, 1.1 m/s, EST); bounding overwatch, one team always down and covering (e 0.3, EST; 0.44 m/s
   measured); and the first two at a walk or, where his men have the breath, at a run (1.6 times as fast, EST). bold
   is his section's aggression (a campaign officer's style and the section's cohesion: 0.35 to 2.1; 1 otherwise). A
   run spends his most tired man's store (effort.ts: a loaded run empties it in about four minutes), priced at one
   man's worth for a whole store and more the emptier it already is (EST); past 0.7 spent his men walk until they are
   back under 0.4. With nothing believed the wedge at a walk costs least, and the section strolls. Told of an enemy a
   few hundred metres ahead, with all the time in the world, it goes to overwatch and then to bounds; with mates under
   fire it runs in a wedge and bounds only when contact is seconds off.

   HOW LONG THE TASK CAN WAIT (tau, s): the least of the mission's clock (side-picture.ts missionBrief.by, less his
   walk there); a race for the place (the soonest an enemy he believes in could be there, at 1.4 m/s or a vehicle's
   6, less his own walk to it); mates under fire (a base of fire or an overwatch whose section is in contact: that
   section's men's own felt time, frame-of-mind.ts); and otherwise an hour (EST: the day does not last for ever).
   Nothing presses harder than a minute's worth (EST): with half a minute to spare in a race, a second cost as much as
   a man hit, and a section ran upright at an enemy in plain view 300 m off to be first to the place. matters: the
   mission's, or by the task: the main effort and a withdrawal 1, a base of fire 0.8, a move into a position 0.6, a
   reserve 0.4 (EST).

   NOT A CLOCK. A leader decides when something tells him to: a new order, the stretch he chose walked, what he
   believes changed (a new word, or its time to contact by half again either way), a contact, his men's breath; and
   otherwise not for 90 s (EST). He keeps a way of moving until another is better by a twentieth (EST: the ways differ
   by about a tenth in what they expose a section to a metre, and a margin of a fifth, tried first, kept every section
   in the way it chose first), and he is quick to answer worse news and slow to answer better: worse news since his
   last change (the danger ahead up a quarter, a fresh contact, the time the task can wait down a quarter, EST) is
   answered at once by a way that takes less of the danger or less of the time; any other change waits until he has
   been in his way a minute (EST). In contact he bounds until a minute has passed with no enemy within 170 m.
   Measured on a 1 km skirmish before these rules, sections went wedge, overwatch, wedge within 5 s, alternated bounds
   and overwatch every 20 s, and stood up out of bounds whenever their nearest contact moved past 170 m. His men take
   a change of pace from him by word and sign, a man at a time: 0.3 to 1.8 s, and a second more for every 25 m from
   him (EST). Leaders differ by their boldness and by what each believes, so no two sections change step together;
   and nothing here moves a section on to its next task when a time is up.

   VEHICLES. A crew chooses its speed by the same reading of its route ahead (the next 30 s at its fighting pace): a
   creep (half its fighting pace), its fighting pace, or as fast as the ground lets it (drive.ts handTopSpeed), each
   exposing the hull the more the faster it goes, louder and dustier and seeing less (e grows as speed^1.5, EST), and
   the fast pace wearing the crew and the machine (EST), against the time its job can wait: the mission's clock as a
   section's, a withdrawal half a minute, an overwatch whose section is in contact that section's felt time, otherwise
   an hour. Once it is under fire (hit in the last 20 s, or its crew suppressed) the danger is the time it stays where
   the enemy has it, so speed protects it and it drives as fast as the ground lets it. It holds a choice as a section
   leader does. What a crew believes is its own hull's (v.expect, gathered by side-picture.ts) or, for a hull not yet
   gathered, a stand-in: what the nearest section of its own believes, heard on the same net.

   Switch: S.paceModel.on (false: every drill and every vehicle as before). Every figure marked EST is estimated. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath || Math, clamp = SIM.clamp, dist = SIM.dist;
  const PC      = S.paceModel = S.paceModel || {};
  if (PC.on === undefined) PC.on = true;
  Object.assign(PC, {
    ahead: 60,                                   // s of walking: the stretch a leader reads ahead (EST)
    step: 20,                                    // m between the points he reads it at
    ways: {
      travel: { v: 1.2, e: 1, word: 'Travelling' },                          // 1.22 m/s measured
      overwatch: { v: 1.1, e: 0.85, gap: 30, word: 'Travelling overwatch' }, // EST
      bound: { v: 0.44, e: 0.3, word: 'Bounding' }                           // 0.44 m/s measured; e EST
    },
    run: 1.6,                                    // a run's speed over a walk's (EST)
    store: { full: 240, price: 1, stop: 0.7, again: 0.4 },
    own: 3600,                                   // s: a task nothing presses (EST)
    least: 60,                                   // s: the shortest tau, however pressed: a minute's worth (EST)
    matters: { main: 1, withdraw: 1, support: 0.8, position: 0.6, reserve: 0.4, other: 0.6 },
    enemy: { man: 1.4, vehicle: 6 },
    keep: 0.95, relax: 60, worse: 1.25, quiet: 90, changed: 1.5,
    pickup: { least: 0.3, spread: 1.5, perM: 1 / 25 },
    together: { slack: 10, least: 0.5, far: 60, held: 0.4, hold: 1.5 },   // m, of his pace, m, m/s, s (EST)
    vehicle: { every: 1, ahead: 30, step: 25, creep: 0.5, e: 1.5, wear: 1 / 600, hurry: 30, near: 400 },
    stats: { decisions: 0, changes: 0, vehicles: 0 }
  });
  const on = () => PC.on === true;
  /* a vehicle's own field, declared where vehicles are made so they keep one layout (vehicles.ts S.vehicleShape) */
  if (S.vehicleShape && Array.isArray(S.vehicleShape.later)) S.vehicleShape.later.push('pace');
  const h01 = (a        , b        ) => { let h = Math.imul((a | 0) ^ 0x9e3779b9, 2246822507) ^ Math.imul(b | 0, 3266489917); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  const centre = (men       ) => ({ x: men.reduce((s, u) => s + u.x, 0) / men.length, y: men.reduce((s, u) => s + u.y, 0) / men.length });
  const ratio = (a        , b        ) => {
    const fa = Number.isFinite(a), fb = Number.isFinite(b);
    if (!fa && !fb) return 1; if (!fa || !fb) return Infinity;
    return Math.max(a, b) / Math.max(1e-9, Math.min(a, b));
  };

  /* ---- the ground ahead ------------------------------------------------------------------------------------------ */
  /* Points every `step` m along the section's own route (sectionRoute), from where it is, for `metres`; a straight
     line to the place where it has no route to it. */
  function stretch(sec     , from     , to     , metres        , step        ) {
    const R = sec.route && sec.routeTo && dist(sec.routeTo, to) < 4 && sec.route.length > 1 ? sec.route : [from, to];
    let k = 0, bd = Infinity;
    for (let i = 0; i < R.length; i++) { const d = dist(R[i], from); if (d < bd) { bd = d; k = i; } }
    const out        = [];
    let left = metres, at = { x: from.x, y: from.y }, need = step;
    for (let i = k + 1; i < R.length && left > 0; i++) {
      const q = R[i], L = dist(at, q);
      if (L < 1e-6) continue;
      let used = 0;
      while (used + need <= L && left >= need) {
        used += need; left -= need;
        out.push({ x: at.x + (q.x - at.x) * used / L, y: at.y + (q.y - at.y) * used / L });
        need = step;
      }
      const rest = Math.min(L - used, left);
      need -= rest; left -= rest; at = { x: q.x, y: q.y };
    }
    if (!out.length) out.push({ x: to.x, y: to.y });
    return out;
  }
  /* The rate his beliefs give at each point, and the men he can see now at the places they stand: sum(lambda_i) times
     the metres each point stands for, so that over a speed v it is sum(lambda_i dt_i). Without the men in sight a
     section would think the ground safer the moment the enemy showed himself (his belief about a man he can see is that
     man, and the frame of mind counts him, not the beliefs). */
  function exposure(sim     , who     , pts       , metres        ) {
    if (!who || !sim.expectRateAt) return 0;
    let s = 0;
    for (const p of pts) { const l = sim.expectRateAt(who, p, 'stand', true); if (l > 0 && Number.isFinite(l)) s += l; }
    return s * metres / Math.max(1, pts.length);
  }
  const POINTS = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];
  const towards = (a     , b     ) => POINTS[((Math.round(DM.atan2(b.y - a.y, b.x - a.x) / (Math.PI / 4)) % 8) + 8) % 8];
  /* The nearest armed enemy he can see, said as a section leader would: "the enemy in sight, 230 m north". */
  function inSight(sim     , who     ) {
    let best      = null, bd = Infinity;
    for (const id of (who && who.seen) || []) {
      const e = sim.entity ? sim.entity(id) : null;
      if (!e || e.team === who.team || e.zombie || e.civilian || (e.vehicle && (e.knockedOut || e.destroyed)) || (sim.threatens && !sim.threatens(e))) continue;
      const d = dist(e, who); if (d < bd) { bd = d; best = e; }
    }
    return best ? (best.vehicle ? 'a vehicle' : 'the enemy') + ' in sight, ' + Math.round(bd / 10) * 10 + ' m ' + towards(who, best) : null;
  }
  /* Quick to answer worse news, slow to answer better. Worse news since his last change is answered at once, and only
     by what answers it: more danger (the danger ahead up by a quarter, a fresh contact, his hull hit) by a way that
     takes less of it, less time (the time the task can wait down by a quarter) by a quicker way. Any other change
     waits until he has been in his way a minute. Without this a leader weighing two near-equal ways changes his mind
     with every word he hears, and a fresh contact, being news, let a bounding section stand up and walk on. */
  function holdsOn(p     , cur     , pick     , X        , tau        , now        , danger         ) {
    if (!p || !cur || cur === pick) return false;
    if (pick.J > cur.J * PC.keep) return true;          // a way he is in is kept until another is better
    danger = danger || X > (p.atX || 0) * PC.worse + 1e-9;
    const hurry = tau < (p.atTau ?? Infinity) / PC.worse;
    if (danger && pick.H < cur.H || hurry && pick.tk < cur.tk) return false;
    return now - p.since < PC.relax;
  }

  /* ---- how long the task can wait -------------------------------------------------------------------------------- */
  function urgency(sim     , sec     , men       , t     , lead     , c     , toGo        ) {
    const brief = sim.missionBrief ? sim.missionBrief(sec.team) : null;
    const co = sim.companyNode ? sim.companyNode(sec.team) : null;
    const M = PC.matters;
    let matters = brief && brief.matters != null ? brief.matters
      : t.type === 'WITHDRAW' ? M.withdraw : t.type === 'SUPPORT' ? M.support : t.type === 'RESERVE' ? M.reserve
      : (t.type === 'ATTACK' || t.type === 'MOVE') && co && t.objectiveId != null && t.objectiveId === co.mainEffort ? M.main
      : t.type === 'DEFEND' ? M.position : M.other;
    matters = clamp(matters, 0.05, 1);
    const walk = toGo / PC.ways.travel.v;
    let tau = PC.own, why = 'in his own time';
    const take = (x        , w        ) => { x = Math.max(PC.least, x); if (x < tau) { tau = x; why = w; } };
    /* the mission's clock: a section late for it hurries, but no harder than a minute's worth, so the clock alone does
       not send it running into fire */
    if (brief && brief.by != null && Number.isFinite(brief.by)) take(brief.by - sim.time - walk, 'the mission is wanted by ' + clockOf(brief.by));
    /* a race for the place: ground nobody holds yet (a position to take up, an objective to move onto, not one to be
       attacked), against the soonest an enemy he believes in could be there. A race already lost (he would be there
       first) is no reason to hurry: then the place is where the enemy may be, and the danger is weighed below. */
    if (lead && sim.expectations && (t.type === 'DEFEND' || t.type === 'MOVE')) {
      for (const b of sim.expectations(lead) || []) {
        if (!(b.sure >= 0.3) || dist(b, t.at) < (b.r0 || 0) + PC.step) continue;
        const te = Math.max(0, dist(b, t.at) - (b.r || 0)) / (b.vehicle ? PC.enemy.vehicle : PC.enemy.man);
        if (te > walk) take(te - walk, 'to be there before the enemy');
      }
    }
    /* mates under fire: a base of fire or an overwatch whose section is in contact */
    if (t.type === 'SUPPORT' && t.objectiveId != null && sim.sectionAI) {
      for (const k in sim.sectionAI) {
        const o = sim.sectionAI[k];
        if (!o || o === sec || o.team !== sec.team || !o.task || o.task.objectiveId !== t.objectiveId) continue;
        if (!(o.pressure > 0.25 || o.status === 'CONTACT' || o.status === 'ASSAULTING')) continue;
        const theirs = (sim.sectionMembers ? sim.sectionMembers(k) : []).map((u     ) => u.mind && u.mind.T).filter((x     ) => Number.isFinite(x)).sort((a        , b        ) => a - b);
        take(theirs.length ? theirs[theirs.length >> 1] : 60, 'mates under fire');
      }
    }
    return { tau, matters, why };
  }
  function clockOf(t        ) {
    const day = (S.settings && S.settings.timeOfDay === 'night' ? 22 : 6) * 3600 + t;   // a time of day, roughly
    const h = Math.floor(day / 3600) % 24, m = Math.floor(day / 60) % 60;
    return String(h).padStart(2, '0') + String(m).padStart(2, '0');
  }

  /* ---- what he weighs -------------------------------------------------------------------------------------------- */
  function weigh(sim     , sec     , men       , t     , lead     , c     , bound         , held         ) {
    const toGo = dist(c, t.at), metres = Math.max(5, Math.min(toGo, PC.ahead * PC.ways.travel.v));
    const pts = stretch(sec, c, t.at, metres, PC.step);
    const X = exposure(sim, lead, pts, metres);                 // sum(lambda_i dx_i)
    const U = urgency(sim, sec, men, t, lead, c, toGo);
    const vt = U.matters / U.tau;
    const sq = (sim.squads || []).find((q     ) => q.key === sec.key);
    const bold = clamp(sq && sq.aggression > 0 ? sq.aggression : 1, 0.35, 2.1);
    let f0 = 0; for (const u of men) f0 = Math.max(f0, u.fatigue || 0);
    const was = sec.pace && sec.pace.task === t.id ? sec.pace : null;
    const breath = was && was.pace === 'run' ? f0 < PC.store.stop : f0 < PC.store.again;
    const opts        = [];
    for (const how of bound && held ? ['bound'] : bound ? ['travel', 'overwatch', 'bound'] : ['travel', 'overwatch']) {
      const W = PC.ways[how];
      for (const pace of how === 'bound' || !breath ? ['walk'] : ['walk', 'run']) {
        const v = W.v * (pace === 'run' ? PC.run : 1), tk = metres / v;
        const H = W.e * X / v;
        const spent = (pace === 'run' ? 1 : how === 'bound' ? 0.5 : 0) * tk / PC.store.full;   // a bound: half rushes
        const J = H / bold + tk * vt + PC.store.price * spent * (1 + 2 * f0);
        opts.push({ how, pace, J, H, tk });
      }
    }
    opts.sort((a, b) => a.J - b.J);
    return { opts, U, X, metres, f0, breath, bold };
  }

  /* ---- the leader's decision ------------------------------------------------------------------------------------- */
  /* For a section's drill (ai-section.ts): how it moves to t.at now, { how: 'travel' | 'overwatch' | 'bound', pace,
     gap, why }, deciding again only when something tells him to. `bound` false: a drill that does not bound (a
     reserve). `held`: the drill's own rule says the section is in contact (a contact inside DRILL.boundAt, 170 m):
     then it bounds, fire and movement, as it always did. A walking section under fire stops man by man to answer
     it: measured on a 1 km skirmish (seed 1), a base of fire left in travelling overwatch with the enemy in sight
     at 200 m made 0.1 to 0.4 m/s and stayed 40 m short of its position for the last three minutes. */
  P.paceHow = function (           sec     , men       , contact     , t     , bound = true, held = false) {
    if (!on() || !t || !t.at || !men || !men.length) return null;
    const c = centre(men);
    const lead = this.sectionLeader ? this.sectionLeader(sec.key) : null;
    const E = lead && lead.expect, n = E && E.list ? E.list.length : 0, T = n ? E.T : Infinity;
    const p = sec.pace && sec.pace.task === t.id ? sec.pace : null;
    const fresh = !!(contact && !contact.suspected && contact.time != null && this.time - contact.time < 3 &&
      (!p || p.contactAt == null || contact.time > p.contactAt + 3));
    let f0 = 0; for (const u of men) f0 = Math.max(f0, u.fatigue || 0);
    /* In contact until a minute has passed with no enemy inside the drill's reach (EST: the minute he waits before he
       eases any way). The nearest contact comes and goes either side of 170 m as one man and then another shows, and
       measured on a 1 km skirmish (seed 1) a section in contact stood up into overwatch each time it went past, and
       went down again within 3 to 10 s. A new task does not end it: the contact is the section's, not the order's. */
    const heldAt = bound && held ? this.time : sec.pace && sec.pace.heldAt != null ? sec.pace.heldAt : null;
    held = !!(bound && heldAt != null && this.time - heldAt < PC.relax);
    const news = !p || fresh || p.held !== held || p.n !== n || ratio(T, p.T) > PC.changed;
    const due = p && (dist(c, p.from) >= p.metres || this.time - p.at >= PC.quiet || p.pace === 'run' && f0 >= PC.store.stop);
    if (p && !news && !due) { p.heldAt = heldAt; return p; }
    const w = weigh(this, sec, men, t, lead, c, bound, held);
    let pick = w.opts[0];
    if (p) {
      const cur = w.opts.find((o     ) => o.how === p.how && o.pace === p.pace);
      if (holdsOn(p, cur, pick, w.X, w.U.tau, this.time, fresh)) pick = cur;
    }
    PC.stats.decisions++;
    const changed = !p || p.how !== pick.how || p.pace !== pick.pace;
    if (changed) PC.stats.changes++;
    /* why, as he would say it: the danger for a careful way, the clock for a hurry, else what weighed. A run in a
       wedge is said by what tipped it, the danger it shortens or the time it saves, against the same way at a walk:
       the battle's eye sees a running man no sooner than a walking one (weapons.ts SEEN.moving), so a run is also how
       a section with the breath for it gets across ground it fears. */
    const seen = lead ? inSight(this, lead) : null, danger = seen || (n && E.why ? 'expects ' + E.why : 'the ground ahead');
    const walk = pick.pace === 'run' ? w.opts.find((o     ) => o.how === pick.how && o.pace === 'walk') : null;
    const forDanger = !!walk && (walk.H - pick.H) / w.bold > (walk.tk - pick.tk) * w.U.matters / w.U.tau;
    const parts           = [];
    if (pick.how !== 'travel' || forDanger) parts.push(held ? 'in contact' + (seen ? ', ' + seen : '') : danger);
    if (w.U.tau < PC.own && (pick.pace === 'run' || pick.how === 'travel')) parts.push(w.U.why);
    if (!parts.length) parts.push(seen || (n && E.why ? 'expects ' + E.why : 'nothing expected'));
    sec.pace = {
      task: t.id, how: pick.how, pace: pick.pace, gap: pick.how === 'overwatch' ? PC.ways.overwatch.gap : 0,
      at: this.time, from: { x: c.x, y: c.y }, metres: w.metres, n, T, contactAt: contact && !contact.suspected ? contact.time : p ? p.contactAt : null,
      prev: !p ? pick.pace : changed ? p.pace : p.prev, since: changed || !p ? this.time : p.since, tau: w.U.tau, matters: w.U.matters,
      atX: changed ? w.X : p.atX, atTau: changed ? w.U.tau : p.atTau, held, heldAt,
      J: pick.J, X: w.X, why: PC.ways[pick.how].word + (pick.pace === 'run' ? ' at a run' : '') + ': ' + parts.join('; ')
    };
    return sec.pace;
  };

  /* His men take a change of pace from him a man at a time (publishPlan is the end of a section's update, after its
     drill has set every man's place and pace). */
  const basePublish = P.publishPlan;
  if (basePublish) P.publishPlan = function (           sec     , men       ) {
    const pc = on() && sec && sec.pace;
    if (pc && pc.prev !== pc.pace && this.time - pc.since < 8) {
      const lead = this.sectionLeader ? this.sectionLeader(sec.key) : null;
      for (const u of men || []) {
        const s = u.slot;
        if (!s || s.pace !== pc.pace || u === lead) continue;
        const lag = PC.pickup.least + PC.pickup.spread * h01(u.id, Math.floor(pc.since * 10)) + (lead ? dist(u, lead) * PC.pickup.perM : 0);
        if (this.time - pc.since < lag) s.pace = pc.prev;
      }
    }
    if (on() && sec && sec.drill === 'TRAVEL' && men && men.length > 1) closeUp(this, men);
    return basePublish.apply(this, arguments);
  };

  /* ---- together -------------------------------------------------------------------------------------------------- */
  /* A section on the move keeps to its slowest man. Its wedge is laid ahead of whoever leads it (ai-section.ts
     travelSlots: led from its head, so that a file does not stand still), so every man is short of his place and goes
     as fast as his legs let him, and nothing brought back a man who fell behind: measured on a 1 km woodland skirmish
     (seed 1, 100 to 250 s, this model off) sections walked 75 to 115 m from first man to last, and a section at a run
     140 m. Now a man further ahead of his place than the rear man is of his (along the way the section faces) by more
     than the slack goes no faster than the rear man's own pace, and the further ahead he is the slower, down to half
     of it: the section keeps a wedge's slack apart at its slowest man's pace and closes up when it has strung out. It
     is the battle's own cap on a man's legs (locomotion.ts u._vCap, a man following another through a door), here
     for one step at a time. It never stops him. Not waited for: a man fallen right back (lost, or on his own business),
     one treating a casualty, and one the ground holds to a crawl (under 0.4 m/s, EST: a ditch's bank, a climb, wire).
     In an armoured battle (seed 2) four of a section's seven men crawled their ways along ditch banks at 7 % of their
     pace for minutes (steep.ts; mended in 7.317), and a section waiting on them made 0.1 m/s. */
  const capOf = new WeakMap                                   ();
  function closeUp(sim     , men       ) {
    const G = PC.together;
    let fx = 0, fy = 0;
    for (const u of men) {
      const s = u.slot; if (!u.alive || !s || s.posture !== 'move' || !s.face) continue;
      const dx = s.face.x - s.x, dy = s.face.y - s.y, L = Math.hypot(dx, dy);
      if (L > 1e-6) { fx += dx / L; fy += dy / L; }
    }
    const F = Math.hypot(fx, fy); if (F < 1e-6) return;
    fx /= F; fy /= F;
    /* how far each man is short of his place, along the way: the rear man is the one furthest short of his */
    let rear      = null, rearLag = -Infinity;
    const lags                  = [];
    for (const u of men) {
      const s = u.slot; if (!u.alive || !s || s.posture !== 'move' || !s.face) continue;
      const lag = (s.x - u.x) * fx + (s.y - u.y) * fy;
      lags.push([u, lag]);
      if (lag > rearLag && lag < G.far && u.treating == null && !(u._V < G.held)) { rearLag = lag; rear = u; }
    }
    if (!rear) return;
    /* (Own pace 7.337) A man ahead eases off from his own pace, not to the rear man's: just past the slack he goes as he
       would, a slack further on at half (G.least) of the mean of his pace and the rear man's (their geometric mean, so
       it follows a rear man the ground has slowed, and still differs from man to man), and between the two a blend.
       Held to the rear man's pace exactly, every man ahead of him walked at one speed to the hundredth, the file a
       machine; this way a quick man settles a little further ahead, where his easing comes to the rear man's pace,
       and each man's own drift (locomotion.ts LOCO.own) still shows. */
    const v = rear._V > 0 ? rear._V : PC.ways.travel.v, until = sim.time + G.hold;
    for (const [u, lag] of lags) {
      const ahead = rearLag - lag - G.slack;
      if (u !== rear && ahead > 0) {
        const s = Math.min(1, ahead / G.slack), mine = u._V > 0 ? u._V : v;
        capOf.set(u, { v: mine * (1 - s) + Math.sqrt(mine * v) * G.least * s, until });
      } else capOf.delete(u);
    }
  }
  const baseMoveMan = P.moveMan;
  if (baseMoveMan) P.moveMan = function (           u     , dt        ) {
    const c = on() ? capOf.get(u) : null;
    if (!c || this.time > c.until) return baseMoveMan.apply(this, arguments);
    const c0 = u._vCap;
    if (c0 == null || c.v < c0) u._vCap = c.v;
    try { return baseMoveMan.apply(this, arguments); }
    finally { u._vCap = c0; }
  };

  /* ---- vehicles -------------------------------------------------------------------------------------------------- */
  /* Who a crew's picture is: its own hull's beliefs once they are gathered (side-picture.ts), and until then, a
     stand-in, the nearest section leader of its own side within 400 m, whom it hears on the same net. */
  function crewPicture(sim     , v     ) {
    if (v.expect && v.expect.list) return v;
    let best      = null, bd = PC.vehicle.near;
    for (const k in sim.sectionAI || {}) {
      const sec = sim.sectionAI[k];
      if (!sec || sec.team !== v.team) continue;
      const u = sim.sectionLeader ? sim.sectionLeader(k) : null;
      if (!u || !u.expect) continue;
      const d = dist(u, v); if (d < bd) { bd = d; best = u; }
    }
    return best;
  }
  function vehiclePace(sim     , v     ) {
    const path = v.path;
    if (!path || !path.length || v.handDriven || (sim.vehicleUnderAI && !sim.vehicleUnderAI(v))) { v.pace = null; return; }
    const cls = sim.vehicleClass ? sim.vehicleClass(v) : { speed: 2 }, tac = cls.speed || 2;
    const mob = Math.max(0.05, sim.vehicleMobility ? sim.vehicleMobility(v) : 1);
    const top = sim.handTopSpeed ? Math.max(tac, sim.handTopSpeed(v) / mob) : tac;
    const V = PC.vehicle, who = crewPicture(sim, v);
    let L = 0, all = 0, px = v.x, py = v.y; const pts        = []; let next = V.step;
    for (const q of path) {
      const d = Math.hypot(q.x - px, q.y - py); all += d; px = q.x; py = q.y;
      if (L < V.ahead * tac) { L = all; if (L >= next) { pts.push({ x: q.x, y: q.y }); next += V.step; } }
    }
    const metres = Math.max(5, Math.min(L, V.ahead * tac));
    if (!pts.length) pts.push({ x: px, y: py });
    const X = exposure(sim, who, pts, metres);
    /* how long its job can wait: the mission's clock, as a section's, less its drive there; a withdrawal and its cover
       half a minute; an overwatch or close support whose infantry is in contact, their felt time */
    const job = v.job || (v.task && v.task.type) || '';
    const brief = sim.missionBrief ? sim.missionBrief(v.team) : null;
    let tau = PC.own, matters = brief && brief.matters != null ? clamp(brief.matters, 0.05, 1) : PC.matters.other, why = 'in its own time';
    if (brief && brief.by != null && Number.isFinite(brief.by)) {
      const x = Math.max(PC.least, brief.by - sim.time - all / tac);
      if (x < tau) { tau = x; why = 'the mission is wanted by ' + clockOf(brief.by); }
    }
    if ((job === 'WITHDRAW' || job === 'COVER') && V.hurry < tau) { tau = V.hurry; matters = 1; why = job === 'WITHDRAW' ? 'getting out' : 'covering the withdrawal'; }
    if (job === 'OVERWATCH' || job === 'CLOSE') {
      for (const k in sim.sectionAI || {}) {
        const o = sim.sectionAI[k];
        if (!o || o.team !== v.team || !o.centre || !(o.pressure > 0.25) || dist(o.centre, v) > V.near) continue;
        const theirs = (sim.sectionMembers ? sim.sectionMembers(k) : []).map((u     ) => u.mind && u.mind.T).filter((x     ) => Number.isFinite(x)).sort((a        , b        ) => a - b);
        const T = Math.max(PC.least, theirs.length ? theirs[theirs.length >> 1] : 60);
        if (T < tau) { tau = T; matters = 1; why = 'its infantry under fire'; }
      }
    }
    /* Under fire (hit in the last 20 s, or its crew suppressed: ai-vehicles.ts mayBreakHold's own test) the danger is
       how long it stays where the enemy has it, no longer how much it shows: speed is its protection. */
    const hot = !!((v.lastHit && sim.time - v.lastHit.time < 20) || (v.suppression || 0) > 0.2);
    const vt = matters / tau, opts        = [];
    for (const [how, s] of [['creep', V.creep * tac], ['fighting', tac], ['fast', top]]                      ) {
      if (how === 'fast' && top < tac * 1.05) continue;
      const tk = metres / s, e = hot ? 1 : DM.pow(s / tac, V.e), H = e * X / s;
      const J = H + tk * vt + V.wear * Math.max(0, s / tac - 1) * tk;
      opts.push({ how, s, J, H, tk });
    }
    opts.sort((a, b) => a.J - b.J);
    let pick = opts[0];
    const p = v.pace;
    if (p && holdsOn(p, opts.find((o) => o.how === p.how), pick, X, tau, sim.time, hot && !p.hot)) pick = p && opts.find((o) => o.how === p.how);
    PC.stats.vehicles++;
    const changed = !p || p.how !== pick.how;
    const seen = inSight(sim, v), danger = seen || (who && who.expect && who.expect.why ? 'expects ' + who.expect.why : 'the ground ahead');
    const reason = hot ? 'under fire' : pick.how === 'creep' ? danger : tau < PC.own ? why : X > 0 ? danger : 'nothing expected';
    v.pace = { how: pick.how, speed: pick.s, at: sim.time, since: changed ? sim.time : p.since, atX: changed ? X : p.atX, atTau: changed ? tau : p.atTau, hot, tau,
      why: (pick.how === 'creep' ? 'Creeping' : pick.how === 'fast' ? 'Driving fast' : 'At its fighting pace') + ': ' + reason };
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'pace.vehicles',
    reads: ['vehicles.path', 'units.expect', 'vehicles.expect', 'sections.pressure'],
    writes: ['vehicles.pace'],
    every: PC.vehicle.every,
    when: () => on(),
    run(sim     ) { for (const v of sim.vehicles || []) if (v && !v.destroyed && !v.knockedOut) vehiclePace(sim, v); }
  });
  /* The crew's speed, carried out by the driver: a creep is a cap on its pace (as a tow's is, drive.ts), a fast pace
     the speed the ground lets it make (vehicle-drive.ts flatOut), for this step only. */
  const baseDrive = P.driveVehicle;
  if (baseDrive) P.driveVehicle = function (           v     , dt     ) {
    const pc = on() && v && v.pace && !v.handDriven ? v.pace : null;
    if (!pc || pc.how === 'fighting') return baseDrive.apply(this, arguments);
    const cap0 = v.speedCap, flat0 = v.flatOut;
    if (pc.how === 'creep') v.speedCap = cap0 > 0 ? Math.min(cap0, pc.speed) : pc.speed;
    else if (pc.how === 'fast' && !(cap0 > 0)) v.flatOut = Math.max(flat0 || 0, pc.speed);
    try { return baseDrive.apply(this, arguments); }
    finally { v.speedCap = cap0; v.flatOut = flat0; }
  };

  /* A crew's choice now, as the engine's system makes it each second (for a test, or a card that wants it fresh). */
  P.paceVehicle = function (           v     ) { if (!on() || !v) return null; vehiclePace(this, v); return v.pace; };
  /* For the interface and the gallery: how a section or a vehicle is moving and why. */
  P.paceReport = function (           x     ) {
    if (!on() || !x) return null;
    const p = x.pace;
    return p ? { how: p.how, pace: p.pace || null, why: p.why, tau: p.tau } : null;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

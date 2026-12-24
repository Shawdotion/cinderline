/* GENERATED from src/frame-of-mind.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Frame of mind 7.313 — the time a man feels he has, and what he does with it.

   Every man fired the instant his aim clock ran out (weapons.js aimReady), whoever he was and wherever the enemy was. The
   battle already knew that a held shot is a better shot: the calm model takes a share off a round snatched the moment the
   sights come on (experience.js: the hurry, gone 0.9 s later), and the swing that brought him round blurs a round fired on
   it (senses.js: tau 0.35 s). But nobody ever chose to wait for either. A marksman in a quiet hedge 400 m from the nearest
   rifle and a man with an enemy 5 m off pressed alike, the first as hurried as the second.

   A man's frame of mind here is one number with a reason: THE TIME HE FEELS HE HAS before what is in front of him can hurt
   him. It is read from what he knows, every quarter of a second (the engine system 'mind.frame'):

     ROUNDS COMING IN    his suppression: the plainest danger there is.
     EACH ARMED MAN      of the few nearest he knows of, how soon that man could put a round on him and how likely it would
                         be to hit: his aim by the quick plan's own law from where the man is facing (fire-pace.js, Fitts),
                         a fight's spread from a rifle against his own body as the shot's box (S.headModel), less if
                         something hides him from that man, less again if that man has not fired yet.
     THE INFECTED        each one coming at him, by when it reaches him.

   Added up, that is a rate (per second) at which waiting can cost him; its inverse is the time he has. Then HOW HE TAKES IT:
   a racing heart overstates it (heart.js's arousal past 115 bpm, up to three times at 175: the narrowing the bands are
   named for), so a frightened man feels hurried with nobody near. The words on his card are the time he feels: unhurried
   (8 s and more), steady, quick, hasty, frantic (under a third of a second).

   What it does, in this edition:

     THE PRESS. When his aim is done he may hold a moment longer. He holds while the picture is still improving faster than
     the time he feels he has runs out: he presses at the hold t that makes ln P(t) - lambda t greatest, where P(t) is the
     share of his rounds that would land on the man (the battle's own spread for this round, S.headModel's box, as
     zombies.js counts it) and lambda the rate above plus his own impatience, plus the chance that a man on the move is
     gone before the round is (by his pace: a walker 0.2/s, a sprinter 0.8/s, EST). A man who does not know that a held shot is
     better snatches it: his impatience is 1.5/s x (1 - k)^2, k his marksmanship and fire discipline together, so a raw
     recruit has about 0.8/s of it and a trained marksman almost none. Close in, the round lands on the man whatever he
     does, so there is nothing to wait for and he presses at once; at 400 m every tenth of a second of settle buys hits,
     and a man with time holds. Rounds cracking past him during a hold end it: he presses now.

     THE SHOT WORTH GIVING HIMSELF AWAY FOR. A man nobody has found yet (he has not fired, nothing has come at him, no mate
     beside him has fired), who feels he has time and has not been told to fire, does not open fire on a chance he does
     not rate: he wants a share of hits up to 0.3 for a wholly disciplined man (less as his fire discipline is less, more
     if he is the patient kind). Below it he keeps his sights on the man and waits for a better shot: the man standing,
     stopping, coming closer, or the fight starting round him. This takes the place of a die the patient quirk threw
     (experience.js "Waiting for a better presentation"), which waited on one think in four at random.

   All figures marked EST are estimates; the laws (Fitts, the calm model, the bands of arousal) are the battle's own.
   Switch: S.mindModel.on (false: every seam returns what it did, and the old battle is fought to the bit). */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath, clamp = SIM.clamp;
  const MIND      = S.mindModel = S.mindModel || {};
  if (MIND.on === undefined) MIND.on = true;
  Object.assign(MIND, {
    every: 0.25,        // s: how often he reads his situation
    nearest: 4,         // the most armed men he weighs at once, the nearest (his attention; EST)
    reach: 600,         // m: men further off than this count only by the rounds they send (EST)
    coverWithin: 150,   // m: inside this he asks whether something hides him from the man (a ray; further off it hardly matters)
    fitts: 0.086,       // s a bit: how fast an enemy lays a rifle on him, the quick plan's b for a carbine (fire-pace.js)
    theirSpread: 0.012, // rad each way: what a rifle in a fight throws (EST: the calm model's fight figure for a regular)
    covered: 0.15,      // share of that chance left with something between them that hides him (EST)
    quiet: 0.5,         // share for an armed man who has not fired in 3.5 s: he may not have seen him (EST)
    gun: { spread: 0.004, lay: 1.0 },   // a vehicle's gun: tighter, slower to lay (EST)
    fire: 2.0,          // /s at full suppression (EST)
    infected: { r: 30, least: 0.25, reach: 1.2, speed: 0.5 },  // m to look, s at the least, m its reach, m/s at the least
    remembered: { for: 8, off: 1.57 },   // s an enemy heard or lost from sight still counts, and how far off he is assumed to face
    amp: 2.0,           // a racing heart overstates it by up to (1 + amp) (EST)
    bpm: [115, 60],     // from, span: heart.js's "alert" to "tunnel vision"
    snatch: 1.5,        // /s: the impatience of a man who does not know a held shot is better (EST)
    going: { walk: 0.2, run: 0.5, sprint: 0.8 },   // /s: how soon a man on the move is out of sight, by his pace (EST)
    words: [[8, 'unhurried'], [2.5, 'steady'], [0.9, 'quick'], [0.35, 'hasty'], [0, 'frantic']],
    grid: 12,           // holds weighed between none and the most there is to gain
    worth: 0.3,         // hit share a wholly disciplined man wants before giving a hidden place away (EST)
    patient: 0.5,       // how much more the patient kind wants
    waitT: 2.5,         // s: he waits for a better shot only while he feels he has at least this
    hidden: { own: 20, at: 20, mates: 10, mateR: 25,    // s, s, s, m: how long fire marks a place as found (EST)
      faced: 0.35, facedR: 250 },                       // rad, m: an enemy whose face is turned this near him, this close (EST)
    recheck: 0.5,       // s: a man waiting for a better shot looks again this often
    stats: { reads: 0, plans: 0, holds: 0, held: 0, snapped: 0, waits: 0, opened: 0 }
  });
  if (S.soldierShape) S.soldierShape.fields.push('mind', '_press');
  const log2 = (x        ) => DM.log10(x) * 3.321928094887362;
  const wrap = (a        ) => DM.atan2(DM.sin(a), DM.cos(a));
  const band = (x        , from        , per        ) => clamp((x - from) / per, 0, 1);
  /* The share of rounds aimed at the middle of a box w wide and h high that land in it from d metres, the error spread
     evenly over ±s radians each way (zombies.js, as sim.js draws it). */
  const shareIn = (w        , h        , s        , d        ) => S.shareIn ? S.shareIn(w, h, s, d)
    : Math.min(1, w / Math.max(2 * s * d, 1e-6)) * Math.min(1, h / Math.max(2 * s * d, 1e-6));
  const HEAD = () => S.headModel || { bodyW: 0.36, bodyH: 0.87 };
  /* His body as a box to the man aiming at him: lying he shows about half his height, kneeling seven tenths (zombies.js's
     shares for a head shot's box). */
  const heightShare = (v     ) => v.posture === 'prone' ? 0.5 : v.posture === 'crouch' ? 0.7 : 1;
  const able = (u     ) => !!u && u.alive && !u.dead && !u.zombie && !u.vehicle && !u.incapacitated && !u.editorRemoved && !u.civilian;
  const on = () => MIND.on === true;

  /* ---- the time he feels he has ------------------------------------------------------------------------------------ */

  /* How fast one armed man could hurt him, per second, as he reads that man: the quick plan's aim from the man's facing,
     the man's chance with a round, what hides him, and whether the man is firing. */
  function hurtRate(sim     , u     , e     , d        ) {
    const FP = S.firePaceModel || { a: 0.1, eye: 0.1, chest: 0.36 }, H = HEAD();
    const firing = e.shotAt != null && sim.time - e.shotAt < 3.5;   // his flash and report (marksmanship.js isEngaging)
    let t        , s        ;
    if (e.vehicle) { t = MIND.gun.lay; s = MIND.gun.spread; }
    else {
      const off = Math.abs(wrap(DM.atan2(u.y - e.y, u.x - e.x) - (e.facing ?? e.angle ?? 0)));
      t = FP.a + MIND.fitts * log2(1 + (off + FP.eye) / (FP.chest / Math.max(1, d)));
      s = MIND.theirSpread * (e.posture === 'prone' ? 0.55 : e.posture === 'crouch' ? 0.75 : 1);
    }
    let p = shareIn(H.bodyW, H.bodyH * heightShare(u), s, d);
    if (d < MIND.coverWithin && sim.protectedAt && sim.protectedAt(u, e, u.posture)) p *= MIND.covered;
    return (firing ? 1 : MIND.quiet) * p / Math.max(0.1, t);
  }
  /* (Handset down 7.408) ...asked of one man by whoever needs it: a man on the radio weighs the men he can see by it
     (hands.ts look), and what one of them is to the mate beside him. */
  P.hurtRate = function (           u     , e     , d        ) { return hurtRate(this, u, e, d); };

  /* Read his situation: the rate at which waiting can cost him (lam, /s), its biggest part, and how he takes it. */
  P.mindRead = function (           u     ) {
    const now = this.time;
    let real = 0, top = 0, why = 'nobody he knows of can reach him';
    const sup = u.suppression || 0;
    if (sup > 0) { const l = MIND.fire * sup; real += l; if (l > top) { top = l; why = 'rounds coming in'; } }
    /* The armed men he can see: the nearest few. */
    const near        = [];
    for (const id of u.seen || []) {
      const e = this.entity ? this.entity(id) : null;
      if (!e || e.team === u.team || e.zombie || e.civilian || (this.threatens && !this.threatens(e))) continue;
      if (e.vehicle && (e.knockedOut || !e.alive)) continue;
      const d = Math.hypot(e.x - u.x, e.y - u.y);
      if (d > MIND.reach) continue;
      near.push([d, e]);
    }
    near.sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < near.length && i < MIND.nearest; i++) {
      const [d, e] = near[i], l = hurtRate(this, u, e, d);
      real += l;
      if (l > top) { top = l; why = (e.vehicle ? 'a vehicle' : 'a man') + ' at ' + Math.round(d) + ' m' + (e.shotAt != null && now - e.shotAt < 3.5 ? ', firing' : ''); }
    }
    /* One he has just lost sight of or heard, and knows is still out there: where he was, facing who knows where. With
       what he expects (expectation.ts) on, his memory is one of his beliefs, read below with the rest. */
    const m = u.memory, EXP = S.expectModel, expecting = !!(EXP && EXP.on === true && this.expectRate);
    if (!expecting && !near.length && m && now - (m.time ?? -99) < MIND.remembered.for) {
      const e = m.id != null && this.entity ? this.entity(m.id) : null;
      if (!e || (!e.zombie && e.team !== u.team && (!this.threatens || this.threatens(e)))) {
        const d = Math.max(1, Math.hypot(m.x - u.x, m.y - u.y)), FP = S.firePaceModel || { a: 0.1, eye: 0.1, chest: 0.36 }, H = HEAD();
        const t = FP.a + MIND.fitts * log2(1 + (MIND.remembered.off + FP.eye) / (FP.chest / d));
        const l = MIND.quiet * shareIn(H.bodyW, H.bodyH * heightShare(u), MIND.theirSpread, d) / t;
        real += l;
        if (l > top) { top = l; why = 'one he lost ' + Math.round(d) + ' m off'; }
      }
    }
    /* The infected coming at him, by when each reaches him. */
    if (this.forInfectedNear) {
      const R = MIND.infected.r, I = MIND.infected;
      let zl = 0, zn = 0, zd = Infinity;
      this.forInfectedNear(u.x, u.y, R, (v     ) => {
        if (!v || !v.alive || v.dead) return;
        const dx = u.x - v.x, dy = u.y - v.y, d = Math.hypot(dx, dy);
        if (d > R) return;
        const sp = Math.max(I.speed, v._speed || 0), a = v._travel != null ? v._travel : v.angle || 0;
        const coming = d < 6 || (DM.cos(a) * dx + DM.sin(a) * dy) / (d || 1) > 0.6;   // fire-modes.js closing()
        if (!coming) return;
        zl += 1 / Math.max(I.least, (d - I.reach) / sp); zn++; if (d < zd) zd = d;
      });
      if (zl > 0) { real += zl; if (zl > top) { top = zl; why = zn > 1 ? zn + ' of the infected coming, the nearest ' + Math.round(zd) + ' m' : 'one of the infected ' + Math.round(zd) + ' m off'; } }
    }
    /* (What he expects 7.314) the enemy out of sight he believes is there: his own last sightings and sounds, a mate's
       call, his section's contact, each spread and faded by its age (expectation.ts) */
    if (expecting) {
      const x = this.expectRate(u);
      if (x && x.rate > 0) { real += x.rate; if (x.top > top) { top = x.top; why = x.why; } }
    }
    /* How he takes it: his pulse overstates it; and how he presses: his impatience, from what he knows of a held shot. */
    const bpm = this.arousalBpm ? this.arousalBpm(u) : 0;
    const amp = 1 + MIND.amp * band(bpm, MIND.bpm[0], MIND.bpm[1]);
    const k = this.skill ? clamp((this.skill(u, 'marksmanship') + this.skill(u, 'discipline')) / 2, 0, 1) : 0.5;
    const own = MIND.snatch * (1 - k) * (1 - k);
    const felt = real * amp;
    if (felt - real > top && real > 0) why = 'his heart at ' + Math.round(bpm) + ' (' + why + ')';
    const T = felt > 1e-6 ? 1 / felt : Infinity;
    let word = 'unhurried';
    for (const [t, w] of MIND.words) if (T >= t) { word = w; break; }
    MIND.stats.reads++;
    const r = u.mind || (u.mind = {});
    r.at = now; r.real = real; r.amp = amp; r.felt = felt; r.own = own; r.T = T; r.word = word; r.why = why; r.bpm = bpm;
    return r;
  };
  /* His frame of mind now (read again if it is older than a reading's interval). */
  P.mindOf = function (           u     ) {
    const m = u && u.mind;
    if (m && this.time - m.at < MIND.every) return m;
    return this.mindRead(u);
  };

  if (root.CinderEngine) root.CinderEngine.system({
    name: 'mind.frame',
    reads: ['units.seen', 'units.memory', 'units.suppression', 'units.bpm', 'units.facing', 'units.shotAt', 'infected.position'],
    writes: ['units.mind'],
    every: MIND.every,
    when: () => on(),
    run(sim     ) {
      /* whether any infected are about at all: asked once a reading, so a battle without them asks nothing more */
      const infected = !!sim.infectedList && sim.infectedList().length > 0;
      for (const u of sim.units) {
        if (!able(u)) continue;
        /* nothing to read: a man with no enemy seen or remembered, no fire on him and no infected about keeps his last
           reading while it says nothing can reach him (he is read again when something happens) */
        const m = u.mind;
        if (m && m.real === 0 && !infected && !(u.seen && u.seen.length) && !(u.suppression > 0) &&
          !(u.memory && sim.time - (u.memory.time ?? -99) < MIND.remembered.for) && !(u.expect && u.expect.list.length)) { m.at = sim.time; continue; }
        sim.mindRead(u);
      }
    }
  });

  /* ---- the press ---------------------------------------------------------------------------------------------------- */

  /* Told to fire: a range's "go on", an order to suppress, fire laid on a position (experience.js's test, word for word). */
  const ordered = (u     , target     ) => !!(u.fireOrder || u.order === 'suppress' ||
    (u.fireAt && typeof u.fireAt.id === 'string' && u.fireAt.id.startsWith('area:') && Math.hypot(target.x - u.fireAt.x, target.y - u.fireAt.y) < 14));
  /* Nobody has found him yet, as far as he can tell: he has not fired, nothing has come his way, no mate beside him has
     fired, and no enemy he can see is looking straight at him with nothing between them to hide him (a man in the open
     with the other's face turned on him takes it that he is seen; in a hedge he may still not be). */
  function unfound(sim     , u     ) {
    const now = sim.time, Hd = MIND.hidden;
    if (u.shotAt != null && now - u.shotAt < Hd.own) return false;
    if (u.shotAtAt != null && now - u.shotAtAt < Hd.at) return false;
    for (const v of sim.units) {
      if (v === u || v.team !== u.team || !v.alive || v.vehicle || v.shotAt == null || now - v.shotAt >= Hd.mates) continue;
      if (Math.abs(v.x - u.x) < Hd.mateR && Math.abs(v.y - u.y) < Hd.mateR && Math.hypot(v.x - u.x, v.y - u.y) < Hd.mateR) return false;
    }
    for (const id of u.seen || []) {
      const e = sim.entity ? sim.entity(id) : null;
      if (!e || e.team === u.team || e.zombie || e.vehicle || !e.alive) continue;
      const d = Math.hypot(e.x - u.x, e.y - u.y);
      if (d > Hd.facedR) continue;
      const off = Math.abs(wrap(DM.atan2(u.y - e.y, u.x - e.x) - (e.head ?? e.facing ?? e.angle ?? 0)));
      if (off < Hd.faced && !(sim.protectedAt && sim.protectedAt(u, e, u.posture))) return false;
    }
    return true;
  }
  /* His plan for this round: how long to hold, and whether it is worth firing at all yet. */
  P.pressPlan = function (           u     , target     , d        ) {
    const C = S.fireCalmModel, SE = S.senseModel || { swing: 0.45, swingTau: 0.35 }, H = HEAD();
    if (!C || !this.fireCalm || !this.expectedSpread || !this.fundamentals) return null;
    const c0 = this.fireCalm(u, target);
    if (c0 == null) return null;            // not an aimed round at a man in his sights: nothing to be careful with
    const now = this.time, m = this.mindOf(u);
    MIND.stats.plans++;
    /* The spread his round would be drawn from now (zombies.js, fire-modes.js: the shot's own frame), and how it will
       narrow: the hurry going over the calm model's settle, the swing dying away. */
    const s0 = this.expectedSpread(u, target);
    const bw = H.bodyW, bh = H.bodyH * heightShare(target);
    const lnr = DM.ln(Math.max(1e-6, this.fundamentals(u)) / C.combat);   // < 0: the calmer the shot, the narrower
    const past = now - (u.aimReady ?? -99);
    const hurryAt = (t        ) => 1 - C.hurry * (1 - clamp(t / C.settle, 0, 1));
    const h0 = hurryAt(past), rest = c0 / Math.max(1e-6, h0);
    const sw = u._swing > 0.05 ? u._swing : 0, blur0 = 1 + SE.swing * sw;
    const sAt = (t        ) => s0 * DM.exp(lnr * (clamp(rest * hurryAt(past + t), 0, 1) - c0)) * (1 + SE.swing * sw * DM.exp(-t / SE.swingTau)) / blur0;
    const pAt = (t        ) => shareIn(bw, bh, sAt(t), d);
    /* ...and the man may not be there to shoot: one on the move is going somewhere, most often out of sight */
    const going = target.path && target.path.length ? (MIND.going[target.pace] ?? MIND.going.walk) : 0;
    const lam = m.felt + m.own + going;
    const tMax = Math.max(0, C.settle - past, sw > 0 ? 3 * SE.swingTau : 0);
    let hold = 0, best = DM.ln(Math.max(1e-9, pAt(0)));
    if (tMax > 0) for (let i = 1; i <= MIND.grid; i++) {
      const t = tMax * i / MIND.grid, v = DM.ln(Math.max(1e-9, pAt(t))) - lam * t;
      if (v > best + 1e-9) { best = v; hold = t; }
    }
    const p0 = pAt(0), p1 = pAt(hold), pBest = pAt(tMax);
    /* The shot worth giving himself away for. */
    let want = 0, wait = false;
    if (MIND.worth > 0 && m.T >= MIND.waitT && !ordered(u, target) && unfound(this, u)) {
      const disc = this.skill ? clamp(this.skill(u, 'discipline'), 0, 1) : 0.5;
      want = MIND.worth * disc * (1 + MIND.patient * (this.quirk ? this.quirk(u, 'patient') : 0));
      wait = pBest < want;
    }
    return { key: target.id, ready: u.aimReady, at: now, until: now + (wait ? MIND.recheck : hold), hold, p0, p1, pBest, want, wait,
      lam, T: m.T, word: m.word };
  };
  /* The seam weapons.js asks once the aim is done and the weapon is up: true holds this round back a step. */
  P.pressHold = function (           u     , target     , w     , d        ) {
    if (!on() || !u || !target || u.vehicle || u.mountShooter || u.possessed || u.zombie || target.zombie || target.vehicle) return false;
    if (u.burstRemaining > 0 || typeof target.id !== 'number' || !(u.seen || []).includes(target.id)) return false;
    if (!w || (w.mass || 0) >= 0.1) return false;      // his own small arm (fire-pace.js's test)
    const now = this.time;
    let pl = u._press;
    if (pl && pl.key === target.id && pl.ready === u.aimReady && !(u.shotAt != null && u.shotAt >= pl.at)) {
      if (now < pl.until) {
        /* A round past him, or a hit: he presses now. */
        if (!pl.wait && u.shotAtAt != null && u.shotAtAt > pl.at) { pl.until = now; MIND.stats.snapped++; return false; }
        u.intent = pl.wait ? 'Waiting for a better shot' : 'Settling his aim';
        return true;
      }
      if (!pl.wait) return false;               // the hold is done: the round goes
    }
    pl = u._press = this.pressPlan(u, target, d);
    if (!pl) return false;
    if (pl.wait) { MIND.stats.waits++; u.intent = 'Waiting for a better shot'; return true; }
    if (pl.hold > 0) { MIND.stats.holds++; MIND.stats.held += pl.hold; u.intent = 'Settling his aim'; return true; }
    return false;
  };

  /* ---- for the interface ---------------------------------------------------------------------------------------------- */
  P.mindReport = function (           u     ) {
    if (!on() || !able(u)) return null;
    /* the battle's own last reading of him (mind.frame, every quarter second), never one made for the panel: read
       afresh whenever his reading was older than that, a panel asking three times a second read men between the
       battle's own readings, and the battle went otherwise for being looked at */
    const m = u.mind, pl = u._press;
    if (!m) return null;
    const r      = { word: m.word, T: m.T, why: m.why, amp: m.amp, own: m.own, bpm: m.bpm };
    if (pl && this.time - pl.at < 6) r.press = { hold: pl.hold, p0: pl.p0, p1: pl.p1, pBest: pl.pBest, want: pl.want, wait: pl.wait, at: pl.at };
    if (this.expectReport) r.expect = this.expectReport(u);
    return r;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

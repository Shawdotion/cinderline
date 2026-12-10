/* GENERATED from src/ears.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* ears.ts (Crack and thump 7.134): where a man thinks a shot came from, by what reaches his ears.

   A round faster than sound drags a cone of shock behind it, and a man near its line hears the cone go over him as a
   crack from the place on the line where the part of the cone that reached him left it: C, r/sqrt(M^2 - 1) back from
   where he stands abeam (r his miss, M the round's speed over the speed of sound c; crack-field.js hears the same cone
   for the player's ears). So a crack heard alone points at C, a few metres from him on the round's line, not at the
   gun: by sixty degrees and more for a round from a few hundred metres that passes close. The muzzle's report, the
   thump, comes from the gun itself D/c after the shot, behind the crack by a gap that grows with the range (about a
   second at six hundred metres for a rifle).

   Until now a man under fire placed the shooter where he was, give or take 6 m and 18% of the range each way, at once,
   whoever he was (ai-picture.js crackHeard), and a report heard without a crack the same way (hearShot, 4 m and 13%).
   Now, with S.earModel on:
     THE CRACK     a man who goes by it places the shooter along the crack's own direction, give or take 15 degrees
                   (of a whole shot, its crack and its thump each heard alone, the crack is placed worst: Bevis,
                   Southampton, live SA80 recordings), at a range he guesses, 40 to 150 m (EST: a near crack sounds close).
     THE THUMP     a man who goes by the report waits for it (the gap) and places the shooter along its direction, give
                   or take 8 degrees ahead of him to 18 behind (EST: 10 to 14 for real sources, DTIC ADA431963; the
                   gunshot the best placed of three sounds and ahead better than behind, Fostick & Fink 2021), now and
                   then front for back (2%, ahead and behind, where both ears hear alike), at the range the gap gives
                   by the rule of thumb, 600 m a second (field guidance: a second's gap is past 600 m), give or take a
                   quarter. A gap under 10 ms is one bang (the echo threshold for clicks), placed between the two,
                   nearer the report, its range by loudness. Ears stunned by a blast (deafUntil) spread it 2.2 times and reverse front and back 16% (as
                   hearing protection did in Fostick & Fink: 23 to 50 degrees, 2 to 16%). A report he cannot hear
                   (beyond hearShot's range for that gun, less a suppressor's, in this weather) leaves him the crack.
     WHICH         the chance he waits for the report: 0.1 + 0.75 x training x (0.6 + 0.8 x his ears' talent, a half
                   where none is kept), 0.04 more for each crack heard this battle (at most 0.3), less half his
                   suppression where he is untrained (EST). A recruit turns to the crack about two times in three; a
                   veteran waits four times in five.
     A REPORT ALONE (hearShot, no crack) is placed by the same ear: its direction as the thump's, its range by
                   loudness, give or take 45% (EST). (Reports on time 7.136, S.reportTimeModel) it reaches him d/c after
                   the shot, from where the gun was when it fired, unless something tells him more on the way: he sees
                   the shooter, or it is the report of a round whose crack he heard, which the crack's logic answers
                   (its thump for a man who waited, nothing more for one who turned to the crack).
   Switched off, everything is as 7.128, the battles the same to the bit. */
(function (root     ) {
  'use strict';
  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const S = CS.Simulation, P = S.prototype, DM = root.CinderDMath;
  /* (Struggle 7.236, in passing) the two fields this file gives a man, declared so every man keeps one layout (test-layout-7402) */
  if (S.soldierShape && S.soldierShape.fields) S.soldierShape.fields.push('_cracks', '_earShot');
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const TAU = 2 * Math.PI, DEG = Math.PI / 180;
  const wrap = (a        ) => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
  const EAR = S.earModel = S.earModel || {
    on: true,
    c: 343,                                    // m/s: gunaudio.js SPEED_OF_SOUND, crack-field.js C
    crackDeg: 15, crackRange: [40, 150],
    thumpDeg: [8, 18], reverse: [.02, .16], stunned: 2.2,
    /* separate: crack and report closer than this are heard as one bang (EST: the echo threshold for clicks, the
       precedence effect, is 5 to 10 ms; a sharper pair parts sooner), within about six metres of the gun */
    loudErr: .45, gapRule: 600, gapErr: .25, separate: .01, fuse: .4, bangWiden: 1.3,
    /* how far a report is heard by a man listening for it after its crack (EST: a rifle's report about 160 dB at a
       metre is still 85-90 dB at 1.5 km by spherical spreading and the air's loss, above most of a battle's noise;
       hearShot's ranges are for noticing a shot at all), times a suppressor's share and the weather's, as hearShot */
    reportRange: { rifle: 1500, mg: 2000 },
    use: { base: .1, train: .75, talent: [.6, .8], per: .04, most: .3, stress: .5 },
    tally: null                               ,   // the measures and tests: each placement as it is made (and 7.136: each report that arrives with nothing to tell him, how 'unheard')
  };
  const on = () => EAR.on === true;
  /* Reports on time 7.136, a living switch of its own: off, a report heard without a crack is placed at the shot, as
     in 7.134. */
  const TIME = S.reportTimeModel = S.reportTimeModel || { on: true };
  function gauss(sim     ) { const a = Math.max(1e-12, sim.random()), b = sim.random(); return DM.sqrt(-2 * DM.ln(a)) * DM.cos(TAU * b); }
  const bearing = (from     , to     ) => DM.atan2(to.y - from.y, to.x - from.x);

  /* The chance he waits for the report rather than turning to the crack. */
  function waits(v     ) {
    const pp = v.person || {}, U = EAR.use;
    const tr = pp.training != null ? clamp(pp.training, 0, 1) : .5;
    const tal = pp.talents && pp.talents.ears != null ? clamp(pp.talents.ears / 100, 0, 1) : .5;
    return clamp(U.base + U.train * tr * (U.talent[0] + U.talent[1] * tal) + Math.min(U.most, (v._cracks || 0) * U.per)
      - U.stress * clamp(v.suppression || 0, 0, 1) * (1 - tr), 0, 1);
  }
  /* The direction he hears a report from: the true one, give or take what his ears allow ahead of him and behind (and
     more with them stunned, or in an echoing room: widen), now and then mirrored front to back about his ears' line. */
  function heardDir(sim     , v     , theta        , widen = 1, z = gauss(sim), flip = sim.random()) {
    const face = v.head ?? v.facing ?? 0, rel = wrap(theta - face), behind = (1 - DM.cos(rel)) / 2;
    const stunned = !!(v.deafUntil && sim.time < v.deafUntil);
    const sd = (EAR.thumpDeg[0] + (EAR.thumpDeg[1] - EAR.thumpDeg[0]) * behind) * DEG * (stunned ? EAR.stunned : 1) * widen;
    let th = theta + z * sd;
    if (flip < (stunned ? EAR.reverse[1] : EAR.reverse[0]) * Math.abs(DM.cos(rel))) th = 2 * face + Math.PI - th;
    return wrap(th);
  }
  /* (Heard twice 7.325) A place he judged past the edge of the battle's ground is brought back along the line he heard
     it on, to the edge: the way he heard it stays the way he heard it. Clamped east and north apart, a guess 160 m
     behind a man 11 m from the edge was put 12 m from him on a bearing he never heard, and every guess past a corner
     was put in the corner, where two men's wrong guesses agreed with each other. */
  function onGround(sim     , v     , th        , range        ) {
    const c = DM.cos(th), s = DM.sin(th), W = sim.map.w, H = sim.map.h;
    let r = range;
    if (c > 1e-9) r = Math.min(r, (W - 1 - v.x) / c); else if (c < -1e-9) r = Math.min(r, (1 - v.x) / c);
    if (s > 1e-9) r = Math.min(r, (H - 1 - v.y) / s); else if (s < -1e-9) r = Math.min(r, (1 - v.y) / s);
    r = Math.max(0, r);
    return { x: clamp(v.x + c * r, 1, W - 1), y: clamp(v.y + s * r, 1, H - 1) };
  }
  S.earOnGround = onGround;   // the tests
  function place(sim     , v     , th        , range        , how        , truth     ) {
    const twice = S.heardTwiceModel && S.heardTwiceModel.on === true;
    const at = twice ? onGround(sim, v, th, range) : { x: clamp(v.x + DM.cos(th) * range, 1, sim.map.w - 1), y: clamp(v.y + DM.sin(th) * range, 1, sim.map.h - 1) };
    const m      = { x: at.x, y: at.y, time: sim.time, id: null, source: 'sound', how };
    /* how much further off he judged it than the edge let it be put: "150 m behind us" is 150 m to whoever he tells,
       though the ground ends 12 m behind him (ai-picture.ts primaryContact reads it) */
    if (twice) { const beyond = range - DM.hypot(at.x - v.x, at.y - v.y); if (beyond > .5) m.beyond = beyond; }
    v.memory = m;
    if (EAR.tally) EAR.tally({ t: sim.time, v: v.id, how, x: m.x, y: m.y, tx: truth.x, ty: truth.y, vx: v.x, vy: v.y, training: v.person ? v.person.training : null });
    return m;
  }

  /* The crack of round p for a man at L: C, the point on its line it is heard from, and the gap before the report
     (null for a round no faster than sound). The round's mean speed from the muzzle (ballistics.ts roundOrigin) says
     when it was at C; the crack takes r M / (c sqrt(M^2 - 1)) from there to him, the report D/c from the muzzle. */
  function crackOf(sim     , p     , L     , shooter     ) {
    const vz = p.vz || 0, v = DM.sqrt(p.vx * p.vx + p.vy * p.vy + vz * vz), vh = DM.sqrt(p.vx * p.vx + p.vy * p.vy), M = v / EAR.c;
    if (!(M > 1.001) || !(vh > 0)) return null;
    const ux = p.vx / vh, uy = p.vy / vh, ax = p.px ?? p.x, ay = p.py ?? p.y, k = DM.sqrt(M * M - 1);
    const s = (L.x - ax) * ux + (L.y - ay) * uy, r = Math.abs((L.x - ax) * uy - (L.y - ay) * ux);
    const C = { x: ax + ux * (s - r / k), y: ay + uy * (s - r / k) };
    const o = S.roundOrigin ? S.roundOrigin(p) : null, from = o || shooter, t0 = o ? o.t : sim.time;
    const flown = DM.hypot(ax - from.x, ay - from.y), vbar = sim.time - t0 > 1e-3 && flown > 1 ? flown / (sim.time - t0) : v;
    const tc = t0 + DM.hypot(C.x - from.x, C.y - from.y) / vbar + r * M / (k * EAR.c);
    const tt = t0 + DM.hypot(L.x - from.x, L.y - from.y) / EAR.c;
    return { C, M, r, gap: tt - tc, from };
  }

  /* A round cracking past him (ai-picture.js crackHeard, after its own checks: he knows he is shot at). False for a
     round with no crack, and the caller's old rule stands. */
  P.earCrack = function (           v     , shooter     , p     ) {
    const k = crackOf(this, p, v, shooter);
    if (!k) return false;
    v._cracks = (v._cracks || 0) + 1;
    if (TIME.on === true) cracked(v, shooter, this.time + Math.max(0, k.gap) + .5);
    const truth = { x: k.from.x, y: k.from.y }, D = DM.hypot(v.x - truth.x, v.y - truth.y);
    /* can the report reach him at all: its range for that gun, a suppressor's share of it, the weather's */
    const spec = this.weaponSpec ? this.weaponSpec(shooter) : null;
    const R = (shooter.weapon === 'MG' ? EAR.reportRange.mg : EAR.reportRange.rifle) * (spec && spec.quiet ? spec.quiet : 1) * (this.soundCarry ? this.soundCarry() : 1);
    if (D < R && this.random() < waits(v)) {
      (this._earsDue || (this._earsDue = [])).push({ v, at: this.time + Math.max(0, k.gap), shooter, truth, D, gap: k.gap, C: k.C });
      return true;
    }
    place(this, v, bearing(v, k.C) + gauss(this) * EAR.crackDeg * DEG, EAR.crackRange[0] + this.random() * (EAR.crackRange[1] - EAR.crackRange[0]), 'crack', truth);
    return true;
  };
  /* (Reports on time 7.136) The report of a round whose crack he heard is the crack's to answer (its thump, or nothing
     for a man who went by the crack): it arrives within the gap and half a second more. */
  function cracked(v     , shooter     , until        ) { v._earShot = { by: shooter.id, until }; }

  /* The report reaching a man who waited for it. */
  function report(sim     , e     ) {
    const v = e.v;
    if (!v.alive || v.zombie) return;
    if (v.seen && v.seen.includes(e.shooter.id)) return;                       // he has seen him meanwhile
    if (v.memory && v.memory.source === 'sight' && sim.time - v.memory.time < 2) return;
    const theta = bearing(v, e.truth);
    if (e.gap < EAR.separate) {                                                // one bang
      place(sim, v, heardDir(sim, v, theta + EAR.fuse * wrap(bearing(v, e.C) - theta), EAR.bangWiden), e.D * DM.exp(gauss(sim) * EAR.loudErr), 'bang', e.truth);
      return;
    }
    place(sim, v, heardDir(sim, v, theta), Math.max(5, e.gap * EAR.gapRule * (1 + gauss(sim) * EAR.gapErr)), 'thump', e.truth);
  }
  /* (7.136) A report heard without a crack, reaching him: placed as before, unless something has told him more on the
     way (he has seen the shooter, or this is the report of a round whose crack he heard: the crack's to answer). */
  function arrives(sim     , e     ) {
    const v = e.v, s = v._earShot;
    const why = !v.alive || v.zombie ? 'down'
      : v.seen && v.seen.includes(e.shooter.id) ? 'seen'                                    // he has seen him meanwhile
      : v.memory && v.memory.source === 'sight' && sim.time - v.memory.time < 3 ? 'sight'   // hearShot's own rule
      : s && s.by === e.shooter.id && sim.time <= s.until ? 'crack' : null;                // the crack's to answer
    if (why) { if (EAR.tally) EAR.tally({ t: sim.time, v: v.id, how: 'unheard', why, d: e.d }); return; }
    place(sim, v, heardDir(sim, v, bearing(v, e.truth), e.echo, e.z, e.flip), e.d * DM.exp(e.zd * EAR.loudErr), 'report', e.truth);
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'ears.report',
    reads: ['units.position', 'units.facing', 'units.head'], writes: ['units.memory'],
    phase: 'end',
    when: (sim     ) => on() && !!(sim._earsDue && sim._earsDue.length),
    run(sim     ) {
      const q = sim._earsDue;
      let k = 0;
      for (let i = 0; i < q.length; i++) { const e = q[i]; if (sim.time >= e.at) { if (e.kind === 'report') arrives(sim, e); else report(sim, e); } else q[k++] = e; }
      q.length = k;
    },
  });

  /* A report heard without a crack (ai-picture.js hearShot, after its own chance): its direction as the thump's
     (an echoing room widening it as before, HEARING.indoors), its range by loudness. (7.136) It reaches him d / c after
     the shot, from where the gun was when it fired: 0.15 s at 50 m, 0.87 s at 300, 1.75 s at 600. */
  P.earReport = function (           v     , u     , d        , echo        ) {
    if (TIME.on === true) {
      /* his ear's errors drawn now, in 7.134's order, and used when the sound arrives: the battle's random numbers
         stay as they were, so only when the report lands (and whether it does) changes, not every later chance */
      const z = gauss(this), flip = this.random(), zd = gauss(this);
      (this._earsDue || (this._earsDue = [])).push({ kind: 'report', v, at: this.time + d / EAR.c, shooter: u, truth: { x: u.x, y: u.y }, d, echo, z, flip, zd });
      return null;
    }
    return place(this, v, heardDir(this, v, bearing(v, u), echo), d * DM.exp(gauss(this) * EAR.loudErr), 'report', u);
  };
  /* ---- (Engines heard 7.312) an engine ----------------------------------------------------------------------------------
     A man hears a running engine as he hears a sounder's tone (beeps.ts toneThreshold): its note, the firing rate its
     revs give (sound-level.ts engineNow), and three harmonics over it, each 4 dB under the last (vehicle-voice.ts's own
     rule for the note inside a hull), at the level the battle's one way carries it to him (eventLevelAt: the spreading,
     the air, the buildings, a shell between), against what he needs of a long tone of that pitch where he stands: the
     place's din and the wind at his ear in his ear's band at that pitch, the threshold of hearing there, what is in or
     over his ears, deafness. The note he hears best is the one it is heard by. Heard, it is placed as a report alone is:
     its direction by his ears, spread half as much again (EST: a steady low note has no onset to fix on), its range by its
     loudness, give or take 45%; a vehicle's sound in his memory (how 'engine'), which turns his eyes to it (senses.ts, a
     startle) and goes into his section's picture as a vehicle heard (ai-picture.ts observationsOf). He listens every half
     second; the loudest engine over its threshold is the one he places, and one he goes on hearing he places again every
     four seconds (EST). Never one of his own side's or a civilian's, one he sees, one nobody is running, nor over a
     sight of the enemy or a report heard in the last three seconds. Until now no engine was heard at all: a man facing
     away from a carrier 150 m off never turned to it (Their wits 7.310). Off (S.engineEarModel.on), as before. */
  const ENG = S.engineEarModel = S.engineEarModel || {
    on: true, listen: .5, every: 4, harmonics: 4, step: 4, widen: 1.5, fresh: 3,
    /* bounds that only save work, never decide: no man needs less than 10 dB of any engine's note (the quietest ear in
       the quietest country), and none needs less of a note than 20 dB under what he needs of one at 200 Hz (his band's
       din falls and the threshold of hearing drops by less than that up to the fourth harmonic of a governed tank) */
    floor: 10, slack: 20,
    stats: { passes: 0, pairs: 0, heard: 0, placed: 0 },
    tally: null                               ,   // the measures and tests: each engine placed
  };
  if (S.soldierShape && S.soldierShape.fields) S.soldierShape.fields.push('_engHeard');
  /* the engines running now, each {o, team, x, y, L1, f, R}: R the farthest any man could hear it (the floor) */
  function running(sim     ) {
    const out        = [];
    const take = (o     ) => {
      if (!o || o.civilian || o.team == null) return;
      const e = sim.engineNow(o);
      if (e) out.push({ o, team: o.team, x: o.x, y: o.y, L1: e.L1, f: e.f, R: S.soundReach ? S.soundReach(e.L1, 0, ENG.floor) : 5000 });
    };
    for (const o of sim.vehicles || []) take(o);
    for (const o of sim.transports || []) if (!o.air) take(o);
    return out;
  }
  function hearEngines(sim     ) {
    ENG.stats.passes++;
    const src = running(sim);
    if (!src.length) return;
    const now = sim.time;
    for (const v of sim.units) {
      if (!v.alive || v.zombie || v.pw || v.civilian || v.vehicle || v.isRow) continue;
      const m = v.memory;
      if (m && now - m.time < ENG.fresh && (m.source === 'sight' || m.source === 'sound' && m.how !== 'engine')) continue;
      let best      = null, bestBy = 0, bound = NaN, inside      = null;
      for (let i = 0; i < src.length; i++) {
        const s = src[i];
        if (s.team === v.team) continue;
        const dx = s.x - v.x, dy = s.y - v.y, r = Math.sqrt(dx * dx + dy * dy);
        if (r > s.R || v.seen && v.seen.includes(s.o.id)) continue;
        if (bound !== bound) bound = sim.toneThreshold(v, 200, 1) - ENG.slack;
        if (S.receivedLevel(s.L1, r, 0) < bound) continue;                     // with no buildings in the way, and still short
        ENG.stats.pairs++;
        if (inside === null) inside = !!(sim.indoors && sim.indoors(v));
        const L = sim.eventLevelAt({ L1: s.L1, x: s.x, y: s.y, indoor: false }, v.x, v.y, inside);
        let by = -Infinity;
        for (let k = 1; k <= ENG.harmonics; k++) { const d = L - ENG.step * (k - 1) - sim.toneThreshold(v, k * s.f, 1); if (d > by) by = d; }
        if (by >= 0 && (!best || by > bestBy)) { best = s; bestBy = by; }
      }
      if (!best) continue;
      ENG.stats.heard++;
      const h = v._engHeard;
      if (h && h.id === best.o.id && now - h.t < ENG.every) continue;
      v._engHeard = { id: best.o.id, t: now };
      const r = Math.sqrt((best.x - v.x) * (best.x - v.x) + (best.y - v.y) * (best.y - v.y));
      const mm      = place(sim, v, heardDir(sim, v, bearing(v, best), ENG.widen), r * DM.exp(gauss(sim) * EAR.loudErr), 'engine', best);
      mm.vehicle = true;
      ENG.stats.placed++;
      if (ENG.tally) ENG.tally({ t: now, v: v.id, o: best.o.id, cls: best.o.vehicleClass || best.o.truckClass || null, r, by: bestBy, L1: best.L1, f: best.f, x: mm.x, y: mm.y, tx: best.x, ty: best.y, vx: v.x, vy: v.y });
    }
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'ears.engines',
    reads: ['units.position', 'units.facing', 'units.head', 'vehicles.engine'], writes: ['units.memory'],
    phase: 'end', every: ENG.listen, after: ['ears.report'],
    when: (sim     ) => ENG.on === true && !!sim.toneThreshold && !!sim.engineNow && !!((sim.vehicles && sim.vehicles.length) || (sim.transports && sim.transports.length)),
    run(sim     ) { hearEngines(sim); },
  });
  S.earCrackOf = crackOf;   // for the tests: where a round's crack is heard from, and the gap to its report
  if (typeof module !== 'undefined') module.exports = EAR;
})(typeof globalThis !== 'undefined' ? globalThis : this);

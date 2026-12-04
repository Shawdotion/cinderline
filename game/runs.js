/* GENERATED from src/runs.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* runs.ts (In hot 7.12): an armed helicopter's attack run, flown.

   Until now a gunship ran in by flying straight at where its target truly was, fired whenever its nose was within a few
   degrees of it, and its rounds went to the target whatever way the nose pointed; then its heading swung 51 degrees in
   a tenth of a second and it went back to its orbit. Here the run is what a crew flies:

     THE TARGET     what its sight can make out (sights.ts), the men firing at it first, what it was briefed on, what
                    the ground has called for (rotorGunshipTarget, unchanged); then the sight is put on it and holds it
                    by its own track, and everything after aims at the track.
     THE HEADING    a run comes in along a heading chosen for it: the line of fire, before the target and 600 m beyond
                    it, kept clear of our own men by the weapon's danger distance (overs and shorts fall along that
                    line); not over the men who have fired at it; not along the last run's heading, which the enemy has
                    just watched; with a clear line to the target from where it will fire; and as little out of the
                    aircraft's way as those allow.
     THE RUN-IN     the aircraft flies (flight.ts) to the run's start, beyond the long end of the weapon's band, turns
                    onto the heading, comes down to the run's height and up to its speed.
     THE TRACK      from the long end of the band the fire control (firecontrol.ts) works out the line the rounds must
                    leave on, and the pilot puts the airframe's nose there (a gun fixed in its mount and a rocket pod are
                    laid by the airframe; the Ka-52's 2A42 lays itself in elevation, within its mount, and the pilot
                    gives it the heading). He fires when the cue has stayed on the target long enough, inside the band,
                    with none of ours too near the target or across the line.
     THE FIRE       the rounds go out along the weapon's real line at the weapon's rate, a salvo of rockets or a burst of
                    the gun, the pilot holding the cue on as he fires.
     THE BREAK      then a hard banked turn away, low, round more than a right angle from the run (the side away from
                    our men), the sight kept back on the target while the ball can turn to it; a few seconds looking at
                    what the run did; then the orbit again, and the next run from another heading.

   With S.airAttackModel off, rotorGunship and rotorBreak pass straight through to rotors.ts and every battle is fought
   as before. Every figure is an estimate (EST) unless named. */
(function (root     ) {
  'use strict';

  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation, P = Sim.prototype;
  const FL = root.CinderFlight, FC = root.CinderFireControl, SG = root.CinderSights, DM = root.CinderDMath;
  const RT = Sim.rotorModel;
  if (!FL || !FC || !SG || !RT) return;
  const clamp                                              = CS.clamp;
  const DEG = Math.PI / 180;
                                     
  const M = Sim.airAttackModel || (Sim.airAttackModel = { on: true });
  if (M.on === undefined) M.on = true;
  /* the edition's switch list: SWITCHES_OFF=@inHot turns the whole of it off in a proof */
  { const L = Sim.inHotSwitches || (Sim.inHotSwitches = []); if (!L.includes('airAttackModel')) L.push('airAttackModel'); }

  M.gunship = {
    /* the firing bands (m): the longest range the crew lays the weapon to, and the least it fires at before it must break
       (its own rockets' fragments, flying over what it fired on); never beyond the weapon's own reach (rotors.ts g.range) */
    band: { rocket: [800, 2800], cannon: [450, 1500] }                                    ,
    /* the run's height over the ground (m) and its speed (m/s: running fire at about 110 kn) */
    height: { rocket: 90, cannon: 60 }                          , speed: 55,
    /* the run-in starts this far beyond the long end of the band (m); a run begun this well placed needs no setting up */
    start: 600, placed: 25 * DEG,
    /* the cue on the target: within this (rad), for this long (s) */
    tol: { rocket: .006, cannon: .007 }                          , dwell: .15,
    /* the break: round this far from the run's heading (rad), at most this long (s); then looking back (s) */
    breakTurn: 110 * DEG, breakFor: 9, assess: 5,
    /* a run with no shot by this long after the track began is given up (s); headings looked at; a run's heading at
       least this far round from the last; the line of fire kept this clear of our men (m), from the long end of the band
       to this far beyond the target (m) */
    trackFor: 25, headings: 18, repeat: 45 * DEG, lane: { rocket: 150, cannon: 75 }                          , beyond: 600,
    /* the 2A42's own movement in its mount (rad: the Ka-50 family's +3.5 / -37 degrees in elevation, EST) */
    mount: { '2a42': [-37 * DEG, 3.5 * DEG] }                                    ,
    /* ours at the target: how long the crew waits for it to clear before breaking off (s), how long it then leaves that
       target alone (s) (EST) */
    held: [3, 45]                    ,
    /* a track lost in the run: how long the crew looks again where it was before giving the run up (s, EST) */
    reacquire: 5,
  };
  M.stats = M.stats || { runs: 0, fired: 0, dry: 0, rounds: 0, shots: 0 };

  const GS = () => RT.gunship || { look: 1.6, breakFor: 7, danger: { rocket: 70, cannon: 28 } };
  const say = (sim     , h     , t        ) => { if (sim.rotorSay) sim.rotorSay(h, t); };
  const wants = (h     ) => M.on === true && !!h && !!h.type && h.type.role === 'gunship' && !!SG.sightOf(h);

  /* the physics flies the gunships (flight.ts) wherever rotors.ts flies them, while the model is on: never a copy of
     one (rotorFlightTime's dry runs are flown kinematically, on their own state) */
  RT.physics = {
    wants: (sim     , h     ) => wants(h) && (!h.fm || h.fm.owner === h),
    fly: (sim     , h     , to     , want        , dt        , wantH         ) => FL.rotorFly(sim, h, to, want, dt, wantH),
  };

  /* How near our own men a crew fires this weapon (m): its type's own rule, or the gunships' where the caller accepted the
     risk (rotors.ts dangerOf, the same rule). */
  function dangerOf(h     , A     , weapon        )         {
    const own = h.type.danger, D = own && !(A && A.call && A.call.dangerClose) ? own : GS().danger;
    return weapon === 'rocket' ? D.rocket : D.cannon;
  }
  const ours = (sim     , h     ) => sim.units.filter((u     ) => u.alive && u.team === h.team && !u.editorRemoved && !u.aboardHost);
  /* a target's name for remembering it: the man, the lorry, or the place by its grid */
  const targetKey = (A     ) => A.unit != null ? 'u' + A.unit : A.transport != null ? 't' + A.transport : 'p' + Math.round(A.x / 10) + ':' + Math.round(A.y / 10);

  /* ---- the plan of a run ---------------------------------------------------------------------------------------------- */

  /* Each candidate heading's cost: the way to its start and the turn there; our men along its line of fire; the men who
     have fired at the aircraft under its run; the last run's heading; then, for the best few, the line to the target
     from where it will fire. */
  function plan(sim     , h     , A     ) {
    const G = M.gunship, T = h.type, weapon = A.weapon === 'rocket' ? 'rocket' : 'cannon', gi = weapon === 'rocket' ? 1 : 0, g = T.guns[gi];
    const band                   = [G.band[weapon][0], Math.min(G.band[weapon][1], g.range)];
    const tx = A.x, ty = A.y, me = ours(sim, h), lane = G.lane[weapon];
    const shooters = sim.units.filter((u     ) => u.alive && u.team !== h.team && u.rotorAim === h.id);
    const last = h.runLast ? h.runLast.psi : null;
    const mates = (sim.rotors || []).filter((w     ) => w !== h && w.team === h.team && w.type.role === 'gunship' && RT.physics.wants(sim, w) && w.state !== 'DOWN' && w.state !== 'GONE' && w.state !== 'WAITING');
    const cand        = [];
    /* A gunship works from its stand-off (its orbit, or where it is): it runs in from that side, toward the target, and
       breaks back toward it; it does not fly round the target to come at it from the enemy's side. So the headings are
       those whose run comes from within 75 degrees of the line from the target back to the stand-off. It joins its line
       far enough out to roll out on it, settle and track before the band's near end (about 900 m: a turn of 178 m radius
       at 55 m/s, then ten seconds steady), never beyond the band's far end. */
    const O = h.orbit ? { x: h.orbit.x, y: h.orbit.y } : { x: h.x, y: h.y };
    const home = DM.atan2(O.y - ty, O.x - tx), here = Math.hypot(tx - h.x, ty - h.y), pref = (band[0] + band[1]) / 2;
    const back = clamp(Math.max(here, band[0] + 900), band[0] + 500, band[1]);
    for (let k = 0; k < G.headings; k++) {
      const psi = -Math.PI + (k + .5) * 2 * Math.PI / G.headings, c = DM.cos(psi), s = DM.sin(psi);
      const off = Math.abs(FL.wrap(psi + Math.PI - home));
      if (off > 75 * DEG) continue;
      const sx = tx - c * back, sy = ty - s * back;
      let cost = Math.hypot(sx - h.x, sy - h.y) + off * 300;
      /* the turn onto the heading at the start, as the aircraft would come to it */
      const come = DM.atan2(sy - h.y, sx - h.x);
      cost += Math.abs(FL.wrap(psi - come)) * 160;
      /* not over the target on the way to the start */
      const lx = sx - h.x, ly = sy - h.y, l2 = lx * lx + ly * ly || 1, tt = clamp(((tx - h.x) * lx + (ty - h.y) * ly) / l2, 0, 1);
      if (Math.hypot(h.x + lx * tt - tx, h.y + ly * tt - ty) < back * .6) cost += 2500;
      /* our men by the line of fire, from the long end of the band to beyond the target */
      for (const u of me) {
        const along = (u.x - tx) * c + (u.y - ty) * s, across = Math.abs(-(u.x - tx) * s + (u.y - ty) * c);
        if (along > -band[1] && along < G.beyond && across < lane) { cost += 6000; break; }
      }
      for (const u of shooters) {
        const along = (u.x - tx) * c + (u.y - ty) * s, across = Math.abs(-(u.x - tx) * s + (u.y - ty) * c);
        /* (the stretch of the run from where it joins to the break, 300 m past the target) */
        if (along > -back && along < 300 && across < 500) cost += 400;
      }
      if (last != null && Math.abs(FL.wrap(psi - last)) < G.repeat) cost += 900;
      /* the wingman: not along his run's heading, and not with him in the line of fire */
      for (const w of mates) {
        if (w.run && Math.abs(FL.wrap(psi - w.run.psi)) < 40 * DEG) cost += 700;
        const along = (w.x - tx) * c + (w.y - ty) * s, across = Math.abs(-(w.x - tx) * s + (w.y - ty) * c);
        if (along > -back - 300 && along < G.beyond && across < 150) cost += 3000;
      }
      cand.push({ psi, c, s, sx, sy, cost });
    }
    cand.sort((a, b) => a.cost - b.cost);
    if (!cand.length) { const psi = home + Math.PI; cand.push({ psi, c: DM.cos(psi), s: DM.sin(psi), sx: tx - DM.cos(psi) * back, sy: ty - DM.sin(psi) * back, cost: 0 }); }
    /* the best few: a clear line from where it will fire (the band's near half, where it opens fire) to the target, at
       the run's height or, to see over what stands in front of it, 50 or 110 m higher (a steeper, longer dive) */
    const base = G.height[weapon], tz = A.unit != null || A.transport != null ? FL.ground(sim, tx, ty) + 1 : SG.placeZ(sim, tx, ty);
    let pick = cand[0], hRun = base, sees = false;
    const fireAt = clamp(back - 300, band[0] + 200, band[1]);
    look: for (const q of cand.slice(0, 5)) for (const hh of [base, base + 50, base + 110]) {
      const fx = tx - q.c * fireAt, fy = ty - q.s * fireAt, fz = FL.ground(sim, fx, fy) + hh;
      if (SG.lineTo(sim, { x: fx, y: fy, z: fz }, { x: tx, y: ty, z: tz })) { pick = q; hRun = hh; sees = true; break look; }
    }
    /* already well placed: coming at it near the heading it would have chosen, inside reach of the band */
    const d = Math.hypot(tx - h.x, ty - h.y), brg = DM.atan2(ty - h.y, tx - h.x), trk = h.speed > 8 ? DM.atan2(h.fm ? h.fm.vy : 0, h.fm ? h.fm.vx : 1) : h.angle;
    const placed = d > band[0] + 800 && d < band[1] + 400 && Math.abs(FL.wrap(brg - trk)) < G.placed && Math.abs(FL.wrap(brg + Math.PI - home)) < 75 * DEG;
    const psi = placed ? brg : pick.psi;
    /* the break: round toward the stand-off, the way home (of the two turns, the one whose heading lies nearer the line
       back to it) */
    const sideOf = (sg        ) => DM.cos(FL.wrap(psi + sg * G.breakTurn - home));
    const side = sideOf(1) >= sideOf(-1) ? 1 : -1;
    M.stats.runs++;
    return {
      phase: placed ? 'RUN' : 'SET', weapon, gi, band, pref, h: hRun, psi, side, sees, key: targetKey(A),
      start: placed ? null : { x: pick.sx, y: pick.sy }, since: sim.time, phaseAt: sim.time, trackAt: null,
      fired: 0, want: 0, nextShot: 0, onSince: null, sol: null, solAt: -1, lastShot: null, why: null,
      tof: []         ,
    };
  }

  /* ---- the solution: where the rounds must go, and where they would go now ---------------------------------------------- */

  function weaponLine(h     , R     , Ax     , solLine           )                             {
    const g = h.type.guns[R.gi], mount = M.gunship.mount[g.key];
    if (!mount || !solLine) return { line: Ax.F, laid: 0 };
    /* a gun that lays itself in elevation in its mount: to the solution's elevation off the nose, within its travel */
    const w = SG.bodyAngles(Ax, solLine), laid = clamp(w.el, mount[0], mount[1]);
    return { line: SG.fromAngles(Ax, 0, laid), laid };
  }
  function solution(sim     , h     , R     ) {
    const T = h.type, g = T.guns[R.gi], Gd = h.guns[R.gi];
    const Ax = FL.axes(h.angle, h.pitch || 0, h.roll || 0), base = sim.rotorBase(h);
    const side = g.pair ? (Gd.fired % 2 ? 1 : -1) : 1;
    const from = FL.toWorld({ x: h.x, y: h.y, z: base }, Ax, [g.at[0], g.at[1] * side, g.at[2]]);
    const Sg = h.sight, Tk = Sg && Sg.track;
    if (!Tk) return null;
    const vAir     = h.fm ? [h.fm.vx, h.fm.vy, h.fm.vz] : [DM.cos(h.angle) * h.speed, DM.sin(h.angle) * h.speed, 0];
    const B = FC.ballisticOf(g), aim     = [Tk.x, Tk.y, Tk.z];
    const s = FC.solve(sim, from, aim, vAir, B, Tk.kind === 'point' ? null : [Tk.vx || 0, Tk.vy || 0, 0]);
    const W = weaponLine(h, R, Ax, s.line);
    const err = FC.error(W.line, s.line, Ax);
    const ccip = FC.impact(sim, from, W.line, vAir, B, 14);
    return { from, aim, line: s.line, actual: W.line, laid: W.laid, err, tof: s.tof, ccip: [ccip.x, ccip.y, ccip.z]      , ccipT: ccip.t, vAir, B,
      range: Math.hypot(aim[0] - from[0], aim[1] - from[1], aim[2] - from[2]), t: sim.time };
  }

  /* ---- the run, a step at a time ---------------------------------------------------------------------------------------- */

  function endRun(sim     , h     , why        ) {
    const A = h.attack, R = h.run;
    if (A && A.call) A.call.passes++;
    if (A && A.plan && R && R.fired > 0) A.plan.struck = (A.plan.struck || 0) + 1;
    h.runLast = R ? { psi: R.psi, t: sim.time, fired: R.fired, why } : h.runLast;
    /* a target it never once saw through the sight from its run: no line to it from our side; set aside a while */
    if (R && R.fired === 0 && !R.sawIt && R.key) (h.noLine || (h.noLine = {}))[R.key] = sim.time + 90;
    h.state = 'ORBIT'; h.attack = null; h.run = null; h.breakUntil = Math.max(h.breakUntil || 0, sim.time + GS().breakFor);
  }
  function toBreak(sim     , h     , why        ) {
    const R = h.run;
    if (!R || R.phase === 'BREAK' || R.phase === 'ASSESS') return;
    if (R.fired === 0) M.stats.dry++;
    R.phase = 'BREAK'; R.phaseAt = sim.time; R.why = why;
    R.breakTo = R.psi + R.side * M.gunship.breakTurn;
    say(sim, h, R.fired ? 'Breaking ' + (R.side > 0 ? 'right' : 'left') + '.' : 'No shot (' + why + '): breaking off.');
  }

  function runStep(sim     , h     , dt        ) {
    const A = h.attack, T = h.type, G = M.gunship;
    if (!A) { h.state = 'ORBIT'; h.run = null; return; }
    let R = h.run;
    if (!R) R = h.run = plan(sim, h, A);
    /* a missile warning (heat.ts): the run is off, and for the break's few seconds the aircraft turns toward the missile
       and goes down to the least height it may fly at, as it does anywhere else (rotors.ts fly); flown here because a run
       lays the airframe itself, and a crew warned in the middle of one flew on into it */
    const E = h.evade;
    if (E && sim.time < E.until) {
      if (R.phase !== 'BREAK' && R.phase !== 'ASSESS') toBreak(sim, h, 'missile');
      FL.rotorFly(sim, h, E.at, Math.max(T.cruise, h.speed), dt, Math.max(T.low * .6, sim.rotorTopNear(h.x, h.y, 20) + RT.clear));
      return;
    }
    /* the target the crew has: where its sight's track says it is (a briefed post or a called grid stays where it is) */
    const Sg = SG.sightStep(sim, h, A, dt), Tk = Sg && Sg.track;
    if (Sg && Sg.seen) R.sawIt = true;
    if (Tk && Tk.kind !== 'point' && !Tk.lost && Tk.t >= 0) { A.x = Tk.x; A.y = Tk.y; }
    /* a man it was after, down: once the crew sees he is (or has lost him), there is nothing to run in on */
    if (A.unit != null && R.fired === 0 && R.phase !== 'BREAK' && R.phase !== 'ASSESS') {
      const u = sim.unitById(A.unit);
      if (!u || !u.alive && (Sg && Sg.seen || Tk && Tk.lost)) { toBreak(sim, h, 'target down'); }
    }
    /* lost: the crew looks again where it was (the sight laid on its last place) for a few seconds before giving the run
       up. Under the nose, the sight loses a man on the inside of a steep turn behind the airframe's own floor (the MX-15's
       stop 25 degrees above it, EST; a man on the ground 56 degrees above it in a 60 degree bank): a DAP over COLD WATER
       lost its man setting up every run and broke off as the run began, eleven runs and never a shot */
    if (Tk && Tk.lost && (R.phase === 'RUN' || R.phase === 'TRACK')) {
      R.lostAt = R.lostAt ?? sim.time;
      if (sim.time - R.lostAt > G.reacquire) toBreak(sim, h, 'lost it');
    } else R.lostAt = null;
    const d = Math.hypot(A.x - h.x, A.y - h.y), cruise = Math.min(T.cruise, FL.ROTOR[h.kind] ? FL.ROTOR[h.kind].vne : T.cruise);
    const hold = (wh        ) => clamp((Math.max(wh, sim.rotorTopNear(h.x, h.y, 40) + RT.clear) - h.h) * 1.1, -T.sink, T.climb);
    switch (R.phase) {
      case 'SET': {
        /* to the run's start, then onto the heading */
        const s = R.start;
        const ds = FL.rotorFly(sim, h, s, cruise, dt, R.h + 25);
        if (ds < 260 || sim.time - R.phaseAt > 60) { R.phase = 'RUN'; R.phaseAt = sim.time; }
        break;
      }
      case 'RUN': {
        /* in along the heading, toward the target, down to the run's height and at the run's speed */
        const c = DM.cos(R.psi), s = DM.sin(R.psi);
        /* steer to the heading's line through the target: aim at a point on it ahead of the aircraft */
        const along = (h.x - A.x) * c + (h.y - A.y) * s, ahead = Math.min(-200, along + 400);
        const px = A.x + c * ahead, py = A.y + s * ahead, dx = px - h.x, dy = py - h.y, l = Math.hypot(dx, dy) || 1;
        FL.rotorStep(sim, h, { vx: dx / l * G.speed, vy: dy / l * G.speed, vz: hold(R.h) }, dt);
        /* lined up: its track on the target and its nose with it, inside the range it would open fire at */
        const brg = DM.atan2(A.y - h.y, A.x - h.x), off = Math.abs(FL.wrap(brg - h.angle)), trackOff = Math.abs(FL.wrap(brg - DM.atan2(h.fm.vy, h.fm.vx)));
        if (d <= R.band[1] && trackOff < 8 * DEG && off < 10 * DEG) { R.phase = 'TRACK'; R.phaseAt = R.trackAt = sim.time; say(sim, h, 'Tracking ' + (A.label || 'the target') + ', ' + Math.round(d) + ' m.'); }
        else if (d < R.band[0] + 100) toBreak(sim, h, 'too close, not lined up');
        if (sim.time - R.since > 120) toBreak(sim, h, 'too long');
        break;
      }
      case 'TRACK': case 'FIRE': {
        /* the solution ten times a second; the pilot's nose on it */
        if (!R.sol || sim.time - R.solAt >= .1) { R.sol = solution(sim, h, R); R.solAt = sim.time; }
        const S = R.sol;
        if (!S) { toBreak(sim, h, 'no track'); break; }
        const fixed = !G.mount[T.guns[R.gi].key];
        let yaw = DM.atan2(S.line[1], S.line[0]), pitch = DM.atan2(S.line[2], Math.hypot(S.line[0], S.line[1]));
        /* the pilot leads a cue that is moving: as the range closes the nose must keep going down to stay on, and chasing
           it he would always be his own reaction time behind; so he puts the nose where the cue is going (its rate, from
           the last two solutions, times about the airframe's answer, 0.3 s) */
        const was = R.cue;
        R.cue = { yaw, pitch, t: S.t };
        if (was && S.t - was.t > .05) {
          const k = .45 / (S.t - was.t);
          yaw += FL.wrap(yaw - was.yaw) * k; pitch += (pitch - was.pitch) * k;
        }
        const dx = A.x - h.x, dy = A.y - h.y, l = Math.hypot(dx, dy) || 1;
        /* laying a fixed weapon with the airframe he dives with it: his path follows his nose down at most of its slope
           (diving fire: the steeper the rounds come in, the less a small error in the aim lengthens on the ground), never
           below what stands under him and 30 m more; the 2A42 lays itself, and he holds his height */
        const floor = sim.rotorTopNear(h.x, h.y, 40) + RT.clear + 30;
        const vzDive = fixed ? clamp(h.speed * DM.sin(Math.min(0, pitch)) * .7, -14, 2) : hold(Math.min(R.h, h.h)) * .6;
        const vz = h.h < floor ? Math.max(vzDive, (floor - h.h) * 1.2) : vzDive;
        FL.rotorStep(sim, h, { vx: dx / l * G.speed, vy: dy / l * G.speed, vz, yaw, pitch: fixed ? pitch : null, precise: true }, dt);
        R.aimErr = S.err.total;
        const inBand = S.range >= R.band[0] && S.range <= R.band[1];
        /* the sight must see it now, a man or a place: rounds at a post behind a hangar go into the hangar */
        const seenNow = !!Tk && Tk.t >= 0 && sim.time - Tk.t < .6;
        /* none of ours near the target, none of our aircraft in the burst or across the line (rotors.ts's own checks) */
        const keep = dangerOf(h, A, R.weapon);
        const near = ours(sim, h).some((u     ) => Math.hypot(u.x - A.x, u.y - A.y) < keep) ||
          (sim.rotorFriendsInFire && sim.rotorFriendsInFire(h, A, R.weapon === 'rocket' ? 170 : 70));
        if (R.phase === 'TRACK') {
          /* ours at the target (men inside the danger distance, or one of our aircraft in the burst or across the line) for
             longer than the crew takes to see that it will not clear: they call it and break off, and leave that target a
             while. Holding the cue on it to the near end of the band, a crew at the Lift ran in seven times on two posts our
             men were fighting in and never fired (EST: three seconds, forty-five) */
          R.heldSince = near ? (R.heldSince ?? sim.time) : null;
          if (R.heldSince != null && sim.time - R.heldSince > G.held[0]) {
            (h.noLine || (h.noLine = {}))[R.key] = sim.time + G.held[1];
            toBreak(sim, h, 'ours at the target');
            break;
          }
          const on = S.err.total < G.tol[R.weapon] && (fixed || S.laid === clamp(S.laid, G.mount[T.guns[R.gi].key][0] + 1e-6, G.mount[T.guns[R.gi].key][1] - 1e-6));
          R.onSince = on ? (R.onSince ?? sim.time) : null;
          const Gd = h.guns[R.gi], g = T.guns[R.gi];
          if (R.onSince != null && sim.time - R.onSince >= G.dwell && inBand && seenNow && !near && Gd.ammo > 0) {
            R.phase = 'FIRE'; R.phaseAt = sim.time;
            R.want = g.rocket ? Math.min(Gd.ammo, g.salvo || 2) : Math.min(Gd.ammo, Math.max(3, Math.round((g.burst[0] + ((sim.tick || 0) % 7) / 6 * (g.burst[1] - g.burst[0])) * g.rate)));
            R.nextShot = sim.time;
            say(sim, h, (g.rocket ? 'Rockets' : 'Guns') + ', ' + Math.round(S.range) + ' m.');
          }
          if (S.range < R.band[0]) toBreak(sim, h, 'inside the band');
          else if (sim.time - R.trackAt > G.trackFor) toBreak(sim, h, 'no solution');
          else if (Gd.ammo <= 0) toBreak(sim, h, 'out of ' + (g.rocket ? 'rockets' : 'rounds'));
          break;
        }
        /* FIRE: round after round along the weapon's line as it is now, the cue held */
        const g = T.guns[R.gi], Gd = h.guns[R.gi];
        if (near) { toBreak(sim, h, 'friendlies'); break; }
        while (R.fired < R.want && sim.time >= R.nextShot - 1e-9 && Gd.ammo > 0) {
          const S2 = solution(sim, h, R);
          if (!S2) break;
          /* the weapon's spread (EST: the types' figures as a standard deviation), a rocket's off a slow aircraft wider by
             the rotor's downwash (EST 20 mrad in the hover, gone by 50 m/s), a gun's opening as its burst goes on */
          const sigma = g.spread * .6 + (g.rocket ? .02 * DM.exp(-h.speed / 20) : g.spread * .05 * R.fired);
          FC.fire(sim, h, g, S2.from, S2.actual, S2.vAir, h.fm, sigma, S2.aim);
          Gd.ammo--; Gd.fired++; R.fired++; A.fired = (A.fired || 0) + 1;
          M.stats.rounds++;
          R.tof.push({ at: sim.time, land: sim.time + S2.ccipT, ccip: S2.ccip });
          R.nextShot += 1 / g.rate;
          if (sim.effects) sim.effects.push({ x: S2.from[0], y: S2.from[1], z: S2.from[2], type: 'muzzle', life: .07, max: .07, team: h.team, scale: g.rocket ? 2.4 : 1.6, owner: null });
          if (sim.sound) sim.sound(g.rocket ? 'rocket' : 'cannon', { x: S2.from[0], y: S2.from[1], team: h.team });
        }
        if (R.fired >= R.want || Gd.ammo <= 0) { M.stats.fired++; M.stats.shots++; toBreak(sim, h, 'fired'); }
        break;
      }
      case 'BREAK': {
        /* round hard and low, away from the run and our men; the sight still on the target */
        /* (at the speed it has: a crew breaking away keeps its energy) */
        const a = R.breakTo, keep = clamp(Math.max(cruise, h.speed), 20, FL.ROTOR[h.kind] ? FL.ROTOR[h.kind].vne : T.max);
        FL.rotorStep(sim, h, { vx: DM.cos(a) * keep, vy: DM.sin(a) * keep, vz: hold(Math.max(T.low * .8, 25)) }, dt);
        const turned = Math.abs(FL.wrap(DM.atan2(h.fm.vy, h.fm.vx) - a)) < 20 * DEG;
        if (sim.time - R.phaseAt > G.breakFor || turned && sim.time - R.phaseAt > 3) { R.phase = 'ASSESS'; R.phaseAt = sim.time; }
        break;
      }
      case 'ASSESS': {
        /* back toward the orbit, looking at what the run did */
        const O = h.orbit;
        if (O) { const ax = DM.atan2(h.y - O.y, h.x - O.x) + (O.dir || 1) * .35; FL.rotorFly(sim, h, { x: O.x + DM.cos(ax) * O.r, y: O.y + DM.sin(ax) * O.r }, O.speed || 40, dt, O.h); }
        else FL.rotorFly(sim, h, { x: h.x + DM.cos(R.breakTo) * 300, y: h.y + DM.sin(R.breakTo) * 300 }, 40, dt);
        if (sim.time - R.phaseAt > G.assess) endRun(sim, h, R.why || 'done');
        break;
      }
    }
  }

  /* ---- into rotors.ts ----------------------------------------------------------------------------------------------- */

  const baseGunship = P.rotorGunship, baseBreak = P.rotorBreak;
  P.rotorGunship = function (           h     , dt        ) {
    if (!wants(h)) return baseGunship.call(this, h, dt);
    if (h.crew[0].out && h.crew[1].out) return;
    if (h.state === 'ORBIT' && this.time >= (h.lookAt || 0) && this.time >= (h.breakUntil || 0)) {
      h.lookAt = this.time + GS().look;
      const pick = this.rotorGunshipTarget(h);
      /* one shooting, one looking: a target the wingman is already running in on is his; this one covers him and takes
         the next (two on one target came down the same line together and held each other's fire) */
      const mate = pick && (this.rotors || []).find((w     ) => w !== h && w.team === h.team && w.state === 'ATTACK' && w.attack && Math.hypot(w.attack.x - pick.x, w.attack.y - pick.y) < 60);
      if (mate) { if (h.covering !== mate.id) { h.covering = mate.id; say(this, h, 'Covering ' + mate.callsign + '.'); } h.lookAt = this.time + 3; }
      else if (pick) { h.covering = null; h.attack = pick; h.state = 'ATTACK'; h.run = plan(this, h, pick); say(this, h, 'Running in on ' + pick.label + (h.run.phase === 'SET' ? ', setting up from the ' + compass(h.run.psi + Math.PI) + '.' : '.')); }
    }
    if (h.state === 'ATTACK') runStep(this, h, dt);
  };
  /* a target set aside (no line to it from our side, endRun; ours at it, the run's TRACK) is not chosen again until its time
     is up; nor one with our own men inside the weapon's danger distance of it now (the crew knows where its own men are,
     from the ground's word: it does not start a run it could never fire) */
  P.rotorSkip = function (           h     , c     ) {
    if (!wants(h)) return false;
    const t = h.noLine && h.noLine[targetKey(c)];
    if (t != null && t > this.time) return true;
    const keep = dangerOf(h, c, c.weapon === 'rocket' ? 'rocket' : 'cannon');
    return ours(this, h).some((u     ) => Math.hypot(u.x - c.x, u.y - c.y) < keep);
  };
  /* a break asked for from outside the run (hits taken, the controller's abort) is flown, not swung */
  P.rotorBreak = function (           h     ) {
    if (!wants(h) || !h.run || h.state !== 'ATTACK') return baseBreak.apply(this, arguments);
    toBreak(this, h, 'ordered off');
  };
  const WORDS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
  /* a direction in the battle's frame (x east, y south) as a compass word: its bearing from north, clockwise */
  function compass(a        )         { let b = DM.atan2(DM.cos(a), -DM.sin(a)) * 180 / Math.PI; if (b < 0) b += 360; return WORDS[Math.round(b / 45) % 8]; }

  root.CinderRuns = { plan, solution, runStep, endRun, toBreak, wants, dangerOf, compass };
  if (typeof module !== 'undefined') module.exports = root.CinderRuns;
})(typeof globalThis !== 'undefined' ? globalThis : this);

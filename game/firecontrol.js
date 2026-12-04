/* GENERATED from src/firecontrol.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* firecontrol.ts (In hot 7.12): where a round fired now would go, where the weapon must point for it to go where the
   crew wants, and the rounds themselves, out of the weapon as it points.

   A fire-control computer knows nothing a man could not work out with a pencil and patience: the round leaves the
   weapon along its line at its muzzle speed, plus the aircraft's own velocity (a round fired from an aircraft doing
   60 m/s is doing 60 m/s more before it leaves); gravity pulls it down at 9.81 m/s^2 the whole way; the air slows it
   (dv/dt = -k v^2, the battle's own drag, ballistics.js); a rocket's motor pushes it up to its burnout speed over its
   burn first (ordnance.js's motor). So the computer flies the round forward in small steps (CinderFlight.flight) and
   sees where it ends. Two questions are asked of it:

     WHERE IT WOULD LAND  fly the round from the weapon as it points now until it meets the ground: the continuously
                          computed impact point (CCIP), the pipper on a jet's head-up display and the rocket's cue in a
                          gunship's sight. Where it lands is where the pilot must bring the target.
     WHERE TO POINT       aim at the target, fly the round, see by how much and which way it misses at the target's
                          range, turn the line by the miss over the range (a small angle), fly it again. Three or four
                          turns and the miss is under a centimetre: the solution, which is the gun's lay (a gun that
                          can move in its mount) or the attitude the pilot must give the airframe (a fixed gun, a pod).
                          A target that moves is led: aimed where it will be when the round gets there.

   The rounds then go out along the weapon's real line, never at the target: whatever the pilot's hands and the airframe
   are doing at the trigger, the round takes, with the weapon's own spread (each round's line a little off its
   neighbour's, by the weapon's dispersion, EST from the published mils) and, for a rocket leaving a helicopter at low
   speed, the rotor's downwash pushing its nose about while it is slow (EST: worst in the hover, gone by 50 m/s).

   A round out of an aircraft beyond the map's edge used to be lost at once (ballistics.js keeps only rounds over the
   map): a Ka-52 firing from its stand-off over the river fired its rockets into nothing. Here such a round is flown by
   the same rules until it comes over the map, then handed to the battle's own rounds (sim.airRounds, the engine's
   system 'air.rounds').

   Gated with runs.ts on S.airAttackModel: nothing here runs unless a run asks it. */
(function (root     ) {
  'use strict';

  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation;
  const FL = root.CinderFlight, DM = root.CinderDMath;
  if (!FL) return;
  const clamp                                              = CS.clamp;
                                     
  const DT = 1 / 30;
  const norm = (v    )     => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

  /* ---- a weapon as a round ---------------------------------------------------------------------------------------- */

  /* What leaves a weapon: its speed off the muzzle or the rail (m/s), the drag (k, per metre), and a rocket's motor: the
     speed it is taken up to over its burn (s). The rockets' speeds in the types (rotors.ts) are their burnout speeds;
     they leave the launcher at about 45 m/s (EST) and the motor does the rest: an S-8's in 0.7 s, a Hydra's Mk 66 in
     1.05 s (EST, published burn times rounded). */
                                                                                
  /* A rocket's drag from what it is: k = rho Cd A / 2m, its calibre's area, its mass after the burn and a drag coefficient
     of 0.35 for a fin-stabilised body at its speeds (EST). The types' own figure (0.0005, rotors.ts) is five times that
     for a 70 or 80 mm rocket: it decelerated a Hydra at 18 g after burnout and made the rockets fall short unless lobbed
     four degrees over the target. The guns' figures are their projectiles' already (the M230's 0.00055 against 0.00065
     worked the same way; the 2A42's 0.00028 against 0.00033). Each k is at the standard sea level's density (1.225
     kg/m^3); in flight it is scaled by the battle's own air where the round is (flight.ts, ballistics.js: one air), and
     the computer here flies its trials through that same air. */
  const CAL                         = { s8: .08, hydra: .07 };
  function rocketDrag(g     )         {
    const d = CAL[g.key] || .075, A = Math.PI * d * d / 4;
    return 1.225 * .35 * A / (2 * (g.mass || 10));
  }
  function ballisticOf(g     )            {
    if (g.rocket) return { launch: 45, drag: rocketDrag(g), burn: g.burn || (/hydra/i.test(g.key) ? 1.05 : .7), to: g.speed };
    return { launch: g.speed, drag: g.drag || 0, burn: 0, to: 0 };
  }
  /* The round's starting velocity along a line, with the aircraft's own; and its motor, if it has one. */
  function launchVel(line    , B           , vAir    )     {
    return [line[0] * B.launch + vAir[0], line[1] * B.launch + vAir[1], line[2] * B.launch + vAir[2]];
  }
  function motorOf(B           , v0    , t0        )      {
    if (!B.burn) return null;
    /* to its burnout speed through the air: the motor's own speed and the speed it left with */
    const sp = Math.hypot(v0[0], v0[1], v0[2]);
    return { to: sp + (B.to - B.launch), burn: B.burn, startAt: t0, spent: 0 };
  }

  /* ---- where it would land ------------------------------------------------------------------------------------------ */

  /* Fly a round from `from` along `line` (unit) with the aircraft's velocity until it meets the ground: the CCIP. */
  function impact(sim     , from    , line    , vAir    , B           , tMax         ) {
    const v0 = launchVel(line, B, vAir);
    return FL.flight(sim, from, v0, B.drag, motorOf(B, v0, 0), DT, tMax || 12);
  }

  /* ---- where to point ----------------------------------------------------------------------------------------------- */

  /* The line a round must leave on to pass through `aim` (a point; with `vel`, a point moving at that velocity, led):
     aim at it, fly the round to the target's range, turn the line by the miss over the range, again. Returns the line,
     the time of flight, the miss that is left (m) and the passes it took. */
  function solve(sim     , from    , aim    , vAir    , B           , vel            , trace           ) {
    let tof = 0, line = norm([aim[0] - from[0], aim[1] - from[1], aim[2] - from[2]]), miss = Infinity, i = 0;
    let tgt     = aim, gain = 1, last = Infinity;
    for (; i < 5; i++) {
      tgt = vel ? [aim[0] + vel[0] * tof, aim[1] + vel[1] * tof, aim[2] + vel[2] * tof] : aim;
      const rx = tgt[0] - from[0], ry = tgt[1] - from[1], rz = tgt[2] - from[2], range = Math.hypot(rx, ry, rz) || 1;
      const ux = rx / range, uy = ry / range, uz = rz / range;
      const v0 = launchVel(line, B, vAir);
      /* fly it, through the ground if it must, to the plane through the target square to the line of sight: the miss is
         measured in that plane, where a turn of the line moves the round across it (a miss measured along the ground, a
         round landing short, lies along the line and turns it hardly at all) */
      let prev = 0;
      const end = FL.flight(sim, from, v0, B.drag, motorOf(B, v0, 0), DT, 15, (o     ) => {
        const s = (o.x - from[0]) * ux + (o.y - from[1]) * uy + (o.z - from[2]) * uz;
        if (s >= range) { o.stopK = s - prev > 1e-9 ? 1 - (s - range) / (s - prev) : 1; return true; }
        prev = s; return false;
      }, true);
      tof = end.t;
      const mx = tgt[0] - end.x, my = tgt[1] - end.y, mz = tgt[2] - end.z;
      miss = Math.hypot(mx, my, mz);
      if (trace) trace.push(miss);
      if (miss < .01) break;
      /* how hard the miss answers the aim: a slow round's path bends more than its line turns, so a turn of miss over
         range leaves a share rho of the miss; then the turn that would have closed it is 1 / (1 - rho) times as big (a
         secant step, learnt from the last two passes, never less than the plain turn nor more than four times it) */
      if (last < Infinity) gain = miss < last ? clamp(gain / (1 - miss / last), 1, 4) : Math.max(1, gain * .6);
      last = miss;
      /* turn the line by the miss seen from the weapon: a small angle, miss over range */
      line = norm([line[0] + gain * mx / range, line[1] + gain * my / range, line[2] + gain * mz / range]);
    }
    return { line, tof, miss, passes: i + 1, at: tgt };
  }
  /* The angle (rad) between two lines, and its parts as the pilot sees them across his nose: left-right (yaw) and up-down
     (pitch), in the frame of the airframe's axes A. */
  function error(line    , want    , A                         ) {
    const c = clamp(line[0] * want[0] + line[1] * want[1] + line[2] * want[2], -1, 1);
    const az = DM.atan2(want[0] * A.R[0] + want[1] * A.R[1] + want[2] * A.R[2], want[0] * A.F[0] + want[1] * A.F[1] + want[2] * A.F[2]) -
      DM.atan2(line[0] * A.R[0] + line[1] * A.R[1] + line[2] * A.R[2], line[0] * A.F[0] + line[1] * A.F[1] + line[2] * A.F[2]);
    const elW = DM.atan2(want[0] * A.U[0] + want[1] * A.U[1] + want[2] * A.U[2], Math.hypot(want[0] * A.F[0] + want[1] * A.F[1] + want[2] * A.F[2], want[0] * A.R[0] + want[1] * A.R[1] + want[2] * A.R[2]));
    const elL = DM.atan2(line[0] * A.U[0] + line[1] * A.U[1] + line[2] * A.U[2], Math.hypot(line[0] * A.F[0] + line[1] * A.F[1] + line[2] * A.F[2], line[0] * A.R[0] + line[1] * A.R[1] + line[2] * A.R[2]));
    return { total: DM.acos(c), az, el: elW - elL };
  }

  /* ---- the rounds ----------------------------------------------------------------------------------------------------- */

  /* A line turned off by a small random angle in each of two directions square to it (a weapon's dispersion, sigma in
     rad), from the aircraft's own generator (flight.ts): the battle's dice are not drawn. */
  function scatter(F     , line    , sigma        )     {
    if (!(sigma > 0)) return line;
    const a     = Math.abs(line[2]) < .9 ? [0, 0, 1] : [1, 0, 0];
    let p     = [line[1] * a[2] - line[2] * a[1], line[2] * a[0] - line[0] * a[2], line[0] * a[1] - line[1] * a[0]];
    p = norm(p);
    const q     = [line[1] * p[2] - line[2] * p[1], line[2] * p[0] - line[0] * p[2], line[0] * p[1] - line[1] * p[0]];
    /* a near-normal spread: three uniforms summed (variance 1/4 each), scaled to sigma */
    const n1 = (FL.rand(F) + FL.rand(F) + FL.rand(F) - 1.5) * 2 * sigma, n2 = (FL.rand(F) + FL.rand(F) + FL.rand(F) - 1.5) * 2 * sigma;
    return norm([line[0] + p[0] * n1 + q[0] * n2, line[1] + p[1] * n1 + q[1] * n2, line[2] + p[2] * n1 + q[2] * n2]);
  }
  /* A round out of an aircraft's weapon `g`, from `from` along `line`, with the aircraft's velocity `vAir` and its own
     generator `F`: a battle round (the shape rotors.ts's own rounds have) with the motor a rocket needs. Over the map it
     joins the battle's rounds; beyond its edge it is flown here until it comes over it. */
  function fire(sim     , owner     , g     , from    , line    , vAir    , F     , sigma        , aim            ) {
    const B = ballisticOf(g), dir = scatter(F, line, sigma), v0 = launchVel(dir, B, vAir);
    const sp = Math.hypot(v0[0], v0[1], v0[2]), energy = .5 * g.mass * (g.rocket ? B.to * B.to : sp * sp);
    const RT = Sim.rotorModel || {};
    const ignored = new Set        (owner && owner.type && owner.type.parts && RT.ownMarks ? RT.ownMarks(owner) : []);
    const p      = { x: from[0], y: from[1], z: from[2], px: from[0], py: from[1], pz: from[2], vx: v0[0], vy: v0[1], vz: v0[2],
      team: owner.team, owner: null, rotor: owner.type && owner.type.parts ? owner.id : null, airRun: owner.id,
      kind: g.explosive ? 'rocket' : 'bullet', energy: g.explosive ? Math.max(300, energy * .01) : energy, mass: g.mass, drag: B.drag,
      penetration: 0, round: g.round || null, blastScale: g.blastScale || 1, muzzle: sp, life: 9, ignored, bounces: 0,
      aimAt: aim ? [aim[0], aim[1], aim[2]] : null, born: sim.tick || 0 };
    if (B.burn) p.motor = motorOf(B, v0, sim.time);
    if (p.x > 0 && p.y > 0 && p.x < sim.map.w && p.y < sim.map.h) sim.projectiles.push(p);
    else (sim.airRounds || (sim.airRounds = [])).push(p);
    if (RT.stats) RT.stats.airRounds = (RT.stats.airRounds || 0) + 1;
    return p;
  }

  /* The rounds beyond the map's edge, a step at a time: each flown by the rules above from the step after it was fired
     (as the battle's own are), handed to the battle once it is over the map, dropped when it meets the ground outside it
     or flies off for good. */
  function airRoundsStep(sim     , dt        ) {
    const L        = sim.airRounds, keep        = [];
    for (const p of L) {
      if ((p.born || 0) >= (sim.tick || 0)) { keep.push(p); continue; }
      p.life -= dt;
      if (p.life <= 0) continue;
      p.px = p.x; p.py = p.y; p.pz = p.z;
      const o = { x: p.x, y: p.y, z: p.z, vx: p.vx, vy: p.vy, vz: p.vz, drag: p.drag, t: sim.time, motor: p.motor || null };
      FL.stepRound(sim, o, dt);
      p.x = o.x; p.y = o.y; p.z = o.z; p.vx = o.vx; p.vy = o.vy; p.vz = o.vz;
      if (p.mass && !p.motor) p.energy = Math.min(p.energy, p.kind === 'rocket' ? p.energy : .5 * p.mass * (p.vx * p.vx + p.vy * p.vy + p.vz * p.vz));
      if (p.z <= FL.ground(sim, p.x, p.y)) continue;
      if (p.x > 0 && p.y > 0 && p.x < sim.map.w && p.y < sim.map.h) { sim.projectiles.push(p); continue; }
      if (p.x < -6000 || p.y < -6000 || p.x > sim.map.w + 6000 || p.y > sim.map.h + 6000) continue;
      keep.push(p);
    }
    sim.airRounds = keep;
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'air.rounds',
    reads: ['projectiles'], writes: ['projectiles'],
    phase: 'end', after: ['rotors.fly'],
    when: (sim     ) => !!sim.airRounds && sim.airRounds.length > 0,
    run(sim     , dt        ) { airRoundsStep(sim, dt); },
  });

  root.CinderFireControl = { ballisticOf, launchVel, motorOf, impact, solve, error, scatter, fire, airRoundsStep, DT };
  if (typeof module !== 'undefined') module.exports = root.CinderFireControl;
})(typeof globalThis !== 'undefined' ? globalThis : this);

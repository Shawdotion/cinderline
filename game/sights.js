/* GENERATED from src/sights.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* sights.ts (In hot 7.12): what an attack helicopter's crew can make out through its sight, and where the sight looks.

   A gunship's crew finds and holds its targets through a stabilised sight in a ball on the nose: a thermal camera and a
   television one, a laser to measure the range, a tracker that keeps the cross on what it was put on. Until now the crew
   saw any man it had a straight line to, at any range, by night and by day alike, and its run followed him where he
   truly was. A sight sees less than that, by a rule the sensor engineers have used since 1958:

     JOHNSON'S CRITERIA   a camera's picture is pixels; across a thing at a range there are so many of them. Johnson
                          counted them in pairs (a dark and a light line, one cycle) across the thing's critical
                          dimension (a standing man about 0.75 m), and found that with about one cycle across it a
                          thing is seen to be there (detection), with about four what it is is seen, a man with a weapon
                          (recognition), with about 6.4 who (identification). Cycles across a thing of size d at range R
                          through a sight whose pixels each span IFOV (its field over its pixels) are
                              N = d / (2 IFOV R).
                          The Ka-52's sight (EST 2 degrees over 640 pixels) recognises a standing man out to about 1,700 m;
                          the DAP's MX-15 (EST 1.1 degrees) to about 3,100.
     CONTRAST             a thermal camera sees warmth against what is behind it: best by night, when the ground has
                          cooled and a man has not; a little less by day, the sun warming the ground toward a man's
                          heat; worst at dawn and dusk, when ground and men pass through the same temperature (the
                          thermal crossover every FLIR operator knows); and the air takes its share on the way, more in
                          rain and snow, most of all in fog (e^-beta R). The cycles a man shows are scaled by both.
     THE PROBABILITY      seen or not is not a line: the US Army's ACQUIRE model, from the criteria's N50 (the cycles at
                          which half of observers succeed), P = (N/N50)^E / (1 + (N/N50)^E), E = 2.7 + 0.7 N/N50. The crew
                          runs in on a man when it is more likely than not that it can see him for what he is (P of
                          recognition over a half); a man firing has shown himself by his flash, and his act is his
                          identification (P of detection will do); a lorry is three times the size of a man; a post it
                          was briefed on is a place, found by its grid.
     THE SIGHT ITSELF     it turns in its ball at its own rate and within its own stops; it holds what it was put on
                          while it can see it (the track), then for three seconds where it was going (coasting), then
                          loses it; the laser gives the range each second while the track holds. The run aims at the
                          track, never at where the man truly is.

   Every figure is an estimate (EST) unless named. With S.airAttackModel off nothing here is asked: rotorSees passes
   straight through. */
(function (root     ) {
  'use strict';

  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation, P = Sim.prototype;
  const FL = root.CinderFlight, DM = root.CinderDMath;
  if (!FL) return;
  const clamp                                              = CS.clamp;
  const DEG = Math.PI / 180;
                                     
  const M = Sim.airAttackModel || (Sim.airAttackModel = { on: true });

  /* The sights: narrow and wide fields (rad), pixels across, the ball's place in the airframe (m: forward, right, up from
     its datum, EST), how fast it slews (rad/s, EST) and its stops (az either side of the nose, el down and up, rad, EST). */
  const SIGHTS                      = {
    /* the Ka-52's GOES-451 in its ball. (The Ka-52, rebuilt 7.257) Under the chin behind the radar's nose, where its hull now
       has it: it had been 1.5 m ahead of the nose's tip */
    ka52: { name: 'GOES-451', nfov: 2.0 * DEG, wfov: 25 * DEG, px: 640, at: [3.5, 0, .92]      , slew: 1.5, az: 110 * DEG, el: [-60 * DEG, 20 * DEG] },
    /* the DAP's MX-15 under the nose */
    dap: { name: 'MX-15', nfov: 1.1 * DEG, wfov: 28 * DEG, px: 640, at: [5.7, 0, .3]      , slew: 1.6, az: Math.PI, el: [-120 * DEG, 25 * DEG] },
  };
  Object.assign(M, {
    sights: SIGHTS,
    /* critical dimensions (m) and the criteria's N50 (cycles) */
    johnson: { stand: .75, crouch: .55, prone: .35, lorry: 2.5, detect: 1, recognise: 4, identify: 6.4 },
    /* the thermal contrast by the light, and the air's extinction in the thermal band by the weather (per km, EST) */
    contrast: { night: 1, day: .8, dawn: .5, dusk: .5 }                          ,
    extinction: { CLEAR: .1, RAIN: .45, SNOWFALL: .7, STORM: .8, FOG: 2.2 }                          ,
    /* the tracker: how long it coasts on a lost target (s), how often the crew looks again (s), the laser's period (s),
       and how long after last seeing him the crew takes him up again on his being there (s, EST: as long as a run takes
       to set up, 10 to 35 s, and a little more; a man who has fired at them is the target wherever he is about that place) */
    track: { coast: 3, look: .2, lase: 1, recall: 40 },
  });
  const sightOf = (h     ) => SIGHTS[h.kind] || null;

  /* ---- what the picture shows ---------------------------------------------------------------------------------------- */

  /* The cycles across a thing of size d at range R (m) through the narrow field, in this light and weather. */
  function cycles(sim     , h     , R        , d        )         {
    const S = sightOf(h);
    if (!S || !(R > 0)) return 99;
    const ifov = S.nfov / S.px, N = d / (2 * ifov * R);
    const tod = sim.timeOfDay || 'day', c = (M.contrast[tod] ?? M.contrast.day);
    const beta = M.extinction[sim.weather] ?? M.extinction.CLEAR;
    return N * c * DM.exp(-beta * R / 1000);
  }
  /* ACQUIRE's probability for N cycles against an N50 */
  function pOf(N        , N50        )         {
    const x = N / N50, E = 2.7 + .7 * x, xe = DM.exp(E * DM.ln(Math.max(1e-9, x)));
    return xe / (1 + xe);
  }
  /* Whether the crew can make this man out from here: for what he is, by his shape (recognition), before they have him;
     once the tracker holds him (`hold`), or while he is firing (his flash), only that he is there (detection: a hot spot
     the gate keeps, the crew already knowing what it is). The size he shows by how he stands; the leaves between (k,
     leaves()) take their share of the picture's contrast. (Holding a track only on recognition, a DAP over COLD WATER lost
     every gunner who stopped firing and lay down two kilometres off, eight runs of thirteen, and never fired.) */
  function makesOut(sim     , h     , u     , R        , k         , hold          )          {
    const J = M.johnson, d = u.posture === 'prone' ? J.prone : u.posture === 'crouch' ? J.crouch : J.stand;
    const firing = sim.time - (u.shotAt ?? -1e9) < 3;
    return pOf(cycles(sim, h, R, d) * (k ?? 1), firing || hold ? J.detect : J.recognise) >= .5;
  }
  /* The share of a picture the leaves let through from an eye to a point: the battle's own rule for a man's eyes
     (trees.js foliageSee: exp(-1.15 x the leaf path), the last 0.8 m at the far end not counted). The battle's line test
     (rotors.ts rotorLine) stops at buildings and the ground, not at crowns: through the pine tops round a launch point a
     crew laid its rockets on a target it could not have seen. */
  function leaves(sim     , eye                                     , p                                     )         {
    if (!sim.foliageAlong || !sim.foliage || !sim.foliage.length) return 1;
    const hide = (Sim.treeModel && Sim.treeModel.hide) || 1.15;
    return DM.exp(-hide * sim.foliageAlong(eye, p, .8));
  }
  /* The range at which a man standing is recognised, for the readouts and the tests. */
  function recogniseRange(sim     , h     , d         )         {
    let lo = 10, hi = 20000;
    for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (pOf(cycles(sim, h, mid, d || M.johnson.stand), M.johnson.recognise) >= .5) lo = mid; else hi = mid; }
    return lo;
  }

  /* ---- the crew's eye: rotors.ts's line test, and the sight's limits on top for a gunship ------------------------------ */

  const baseSees = P.rotorSees;
  P.rotorSees = function (           h     , u     , from      , hold          ) {
    const seen = baseSees.apply(this, arguments);
    if (!seen || M.on !== true || !h || !h.type || h.type.role !== 'gunship' || !sightOf(h)) return seen;
    const a = from || { x: h.x, y: h.y, z: this.rotorBase(h) + 1.6 };
    const g = this.heightAt ? this.heightAt(u.x, u.y) : 0;
    return makesOut(this, h, u, Math.hypot(u.x - a.x, u.y - a.y, g + 1 - a.z), leaves(this, a, { x: u.x, y: u.y, z: g + (u.posture === 'prone' ? .25 : .9) }), hold);
  };

  /* ---- the sight in its ball ------------------------------------------------------------------------------------------ */

  /* Where the sight's ball is in the battle, and the airframe's axes. */
  function ballOf(sim     , h     ) {
    const S = sightOf(h), base = sim.rotorBase(h), A = FL.axes(h.angle, h.pitch || 0, h.roll || 0);
    const p = FL.toWorld({ x: h.x, y: h.y, z: base }, A, S ? S.at : [5, 0, .5]);
    return { p, A };
  }
  /* A direction in the airframe's frame: across the nose (az, right positive) and up from it (el). */
  function bodyAngles(A     , d    ) {
    const f = d[0] * A.F[0] + d[1] * A.F[1] + d[2] * A.F[2], r = d[0] * A.R[0] + d[1] * A.R[1] + d[2] * A.R[2], u = d[0] * A.U[0] + d[1] * A.U[1] + d[2] * A.U[2];
    return { az: DM.atan2(r, f), el: DM.atan2(u, Math.hypot(f, r)) };
  }
  function fromAngles(A     , az        , el        )     {
    const ce = DM.cos(el), f = ce * DM.cos(az), r = ce * DM.sin(az), u = DM.sin(el);
    return [A.F[0] * f + A.R[0] * r + A.U[0] * u, A.F[1] * f + A.R[1] * r + A.U[1] * u, A.F[2] * f + A.R[2] * r + A.U[2] * u];
  }
  function sightState(h     ) {
    return h.sight || (h.sight = { az: 0, el: -.12, fov: 'W', track: null, range: null, lookAt: -1, seen: false, on: false, stop: false });
  }
  /* What the run wants the sight on: the run's target (a man, a lorry, a place), from the aircraft's attack (A). */
  function aimPoint(sim     , A     )      {
    if (A.unit != null) { const u = sim.unitById(A.unit); if (u) return { kind: 'unit', u, id: u.id }; }
    if (A.transport != null) { const t = (sim.transports || []).find((q     ) => q.id === A.transport); if (t) return { kind: 'lorry', u: t, id: t.id }; }
    /* a place is known by its grid: two runs on two places are two tracks (with one name for every place, a run on the
       launch point fired on the fuel post the run before had been laid on) */
    return { kind: 'point', u: null, id: 'p' + Math.round(A.x) + ':' + Math.round(A.y), x: A.x, y: A.y };
  }

  /* One step of the sight: turn the ball toward the track (or where the run says the target is), look along it, hold or
     coast or lose the track, lase. Called by the run each step while there is one. */
  function sightStep(sim     , h     , A     , dt        ) {
    const S = sightOf(h);
    if (!S || !A) return null;
    const Sg = sightState(h), { p, A: ax } = ballOf(sim, h), want = aimPoint(sim, A);
    /* where to look: the track while it holds (its own idea of where the target is), else where the run was told */
    let tx        , ty        , tz        ;
    if (Sg.track && Sg.track.id === want.id && Sg.track.kind === want.kind && !Sg.track.lost) { tx = Sg.track.x; ty = Sg.track.y; tz = Sg.track.z; }
    else {
      tx = want.kind === 'point' ? want.x : want.u.x; ty = want.kind === 'point' ? want.y : want.u.y;
      /* a target the crew was told of but has not got: where it was told it was, not where it is */
      if (want.kind !== 'point') { tx = A.x; ty = A.y; }
      /* a place is aimed at as it stands: a post in a building at the building's face, seven tenths of the way up what
         stands there (where its windows and its roof's edge are), a post in the open a metre off the ground */
      const top = want.kind === 'point' && sim.rotorTopNear ? sim.rotorTopNear(tx, ty, 3) : 0;
      tz = FL.ground(sim, tx, ty) + (want.kind === 'lorry' ? 1.4 : want.kind === 'unit' ? .9 : clamp(top * .7, 1, 12));
      if (!Sg.track || Sg.track.id !== want.id || Sg.track.kind !== want.kind) Sg.track = { kind: want.kind, id: want.id, x: tx, y: ty, z: tz, vx: 0, vy: 0, t: -1, lost: false, since: sim.time };
    }
    const dx = tx - p[0], dy = ty - p[1], dz = tz - p[2], R = Math.hypot(dx, dy, dz) || 1;
    const w = bodyAngles(ax, [dx / R, dy / R, dz / R]);
    /* the ball turns toward it at its rate, to its stops */
    const step = S.slew * dt, daz = FL.wrap(w.az - Sg.az), del = w.el - Sg.el;
    const big = Math.hypot(daz, del), k = big > step ? step / big : 1;
    Sg.az = clamp(Sg.az + daz * k, -S.az, S.az); Sg.el = clamp(Sg.el + del * k, S.el[0], S.el[1]);
    Sg.stop = Math.abs(w.az) > S.az || w.el < S.el[0] || w.el > S.el[1];
    const off = Math.hypot(FL.wrap(w.az - Sg.az), w.el - Sg.el);
    /* the narrow field once it is on (within half the narrow field), the wide one while it swings */
    Sg.fov = off < S.nfov * .5 ? 'N' : 'W';
    Sg.on = off < S.nfov * .5;
    /* look, a few times a second: a straight line from the ball, and the picture good enough to make it out */
    const T = Sg.track;
    if (sim.time >= (Sg.lookAt || 0)) {
      Sg.lookAt = sim.time + M.track.look;
      const eye = { x: p[0], y: p[1], z: p[2] };
      /* (the track the tracker holds on him, or held a few seconds ago: kept, or taken up again where he was, on his being
         there, not on making him out again; the crew know who he is) */
      const held = !!T && T.id === want.id && T.kind === want.kind && T.t >= 0 && (!T.lost || sim.time - T.t < M.track.recall);
      /* (taken up again where he was: only if he is still inside the wide field round that place, the field the crew
         searches it with) */
      const near = (u     , z        ) => { const vx = u.x - eye.x, vy = u.y - eye.y, vz = z - eye.z, l = Math.hypot(vx, vy, vz) || 1, dd = fromAngles(ax, Sg.az, Sg.el); return (vx * dd[0] + vy * dd[1] + vz * dd[2]) / l >= DM.cos(S.wfov / 2); };
      const lost = !!T && T.lost;
      if (want.kind === 'unit') Sg.seen = Sg.on && !!want.u.alive && (!lost || near(want.u, FL.ground(sim, want.u.x, want.u.y) + .9)) && sim.rotorSees(h, want.u, eye, held);
      else if (want.kind === 'lorry') {
        const tp = { x: want.u.x, y: want.u.y, z: FL.ground(sim, want.u.x, want.u.y) + 1.6 };
        Sg.seen = Sg.on && want.u.hp > 0 && (!sim.rotorLine || sim.rotorLine(eye, tp)) && (!sim.cloudClear || sim.cloudClear(eye, tp, 0.3)) && pOf(cycles(sim, h, Math.hypot(tp.x - eye.x, tp.y - eye.y, tp.z - eye.z), M.johnson.lorry) * leaves(sim, eye, tp), held ? M.johnson.detect : M.johnson.recognise) >= .5;
      }
      else Sg.seen = Sg.on && lineTo(sim, eye, T);
    }
    /* the track: held on what it sees (its velocity smoothed from the moves it sees), else coasting, else lost */
    if (Sg.seen && want.kind !== 'point') {
      const u = want.u, gz = FL.ground(sim, u.x, u.y) + (want.kind === 'lorry' ? 1.4 : u.posture === 'prone' ? .25 : .9);
      if (T.t >= 0) { const tdt = Math.max(1e-3, sim.time - T.t); T.vx += ((u.x - T.x) / tdt - T.vx) * Math.min(1, tdt / .6); T.vy += ((u.y - T.y) / tdt - T.vy) * Math.min(1, tdt / .6); }
      T.x = u.x; T.y = u.y; T.z = gz; T.t = sim.time; T.lost = false;
    } else if (want.kind !== 'point') {
      if (T.t >= 0 && sim.time - T.t > M.track.coast) T.lost = true;
      else if (!T.lost) { T.x += T.vx * dt; T.y += T.vy * dt; }
    } else if (Sg.seen) { T.t = sim.time; T.lost = false; }
    /* the laser: the range to what the cross is on, each second while it holds */
    if (Sg.seen && sim.time - (Sg.range ? Sg.range.t : -9) >= M.track.lase) Sg.range = { r: R, t: sim.time };
    if (Sg.range && sim.time - Sg.range.t > 4) Sg.range = null;
    /* the line of sight, for the page */
    Sg.ball = p; Sg.dir = fromAngles(ax, Sg.az, Sg.el); Sg.R = R;
    return Sg;
  }

  /* A place's aim point, and whether a line from an eye reaches it with nothing in front of it but itself: the sight's own
     rule, for the run's plan to ask before it flies anywhere. */
  function placeZ(sim     , x        , y        )         {
    const top = sim.rotorTopNear ? sim.rotorTopNear(x, y, 3) : 0;
    return FL.ground(sim, x, y) + clamp(top * .7, 1, 12);
  }
  /* (nothing in front of the place but the place itself: the line stops six metres short of it, as a line to a point on a
     building's face always meets the building; and no more than half the picture leaves, EST) */
  function lineTo(sim     , eye                                     , T                                     )          {
    const ex = T.x - eye.x, ey = T.y - eye.y, ez = T.z - eye.z, el = Math.hypot(ex, ey, ez) || 1, k = Math.max(0, 1 - 6 / el);
    const near = { x: eye.x + ex * k, y: eye.y + ey * k, z: eye.z + ez * k };
    /* (7.38: nor through cloud thick enough to lose the place against the ground round it: clouds.ts) */
    return (!sim.rotorLine || sim.rotorLine(eye, near)) && (!sim.cloudClear || sim.cloudClear(eye, near, 0.3)) && leaves(sim, eye, near) >= .5;
  }

  root.CinderSights = { SIGHTS, sightOf, cycles, pOf, makesOut, leaves, recogniseRange, ballOf, bodyAngles, fromAngles, sightState, sightStep, placeZ, lineTo };
  if (typeof module !== 'undefined') module.exports = root.CinderSights;
})(typeof globalThis !== 'undefined' ? globalThis : this);

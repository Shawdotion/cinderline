/* GENERATED from src/stick.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* stick.ts (In hot 7.12): a man's own hands on an armed helicopter.

   The gunships are flown by the forces on them (flight.ts), and their crews fly them through what they want: a way to go,
   a height to hold, a cue to lay the weapon on. Here the player takes the controls instead: the cyclic (the attitude the
   airframe is held to), the pedals (a rate of turn), the collective (the rotor's pull), and the sight and the guns. The
   airframe answers his hands as it answers its own crew's: the same power, the same rates and lags, the same ground.
   Nothing here moves the aircraft but the forces on it.

     TAKING IT     takeStick(h): the crew's run ends, the aircraft is FLOWN, and the collective is left where it is now
                   pulling (a hand taking over holds what the last hand held). leaveStick(h): back to the crew, to an order
                   that came while he flew, or to its orbit, or to a hold where it is.
     THE GROUND    it sits on its wheels when it comes down gently. It is wrecked when it meets the ground too fast, too fast
                   along it, or tipped over: down at more than 3 m/s is the battle's own line for a crash (rotors.ts
                   RT.impact), and the injuries aboard follow from the speed as for any crash.
     WHAT STANDS   a tree or a roof under the disc and above the rotor takes the blades; the fuselage flown into one goes in.
     THE SIGHT     the mouse lays the sight's ball, at its own slew rate and within its stops. The laser ranges what the
                   cross is on and holds the ball on that spot (a point track); a lock hands the ball to the tracker
                   (sights.ts sightStep, the crew's own), which holds a man or a lorry while it can see him.
     THE GUNS      the trigger fires the chosen weapon along its real line, at its rate, with the aircraft's velocity in the
                   rounds and the weapon's spread (firecontrol.ts fire). With a track the fire control solves where the line
                   must point (runs.ts solution) and the cue shows it; without one the pipper shows where rounds would land.

   Nothing here runs unless a player takes an aircraft: the proofs never do, and every battle is as it was. The page
   (cockpit.js) writes h.hands between steps; everything it shows is read from the aircraft. */
(function (root     ) {
  'use strict';

  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation, P = Sim.prototype;
  const FL = root.CinderFlight, FC = root.CinderFireControl, SG = root.CinderSights, RN = root.CinderRuns, DM = root.CinderDMath;
  const RT = Sim.rotorModel;
  if (!FL || !FC || !SG || !RN || !RT) return;
  const clamp                                              = CS.clamp;
  const DEG = Math.PI / 180;
                                     
  const M = Sim.airAttackModel || (Sim.airAttackModel = { on: true });

  M.stick = {
    /* touching down: more speed along the ground than this (m/s, EST: a running landing on rough ground) or more bank or
       pitch than this (rad, EST) and a wheel digs in and it rolls over; the sink it takes is the battle's crash line */
    run: 15, tilt: 14 * DEG,
    /* the blades meet what stands within this share of the disc's radius; the fuselage, what stands within this (m) */
    disc: .9, body: 2.5,
    /* the laser's reach (m, EST) and the tracker's gate: a thing within this angle of the cross (rad), or 3 m */
    lrf: 8000, gate: .004,
  };

  const say = (sim     , h     , t        ) => { if (sim.rotorSay) sim.rotorSay(h, t); };
  const live = (h     ) => !!h && h.state !== 'DOWN' && h.state !== 'GONE' && h.state !== 'FALLING' && h.state !== 'WAITING';
  /* (a number from the page, or what it was: a NaN written between steps must never reach the airframe) */
  const num = (v     , d        ) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  const lowRotor = (T     ) => (Array.isArray(T.rotorZ) ? Math.min(...T.rotorZ) : T.rotorZ || 3);

  /* ---- taking and giving back the controls -------------------------------------------------------------------------- */

  /* An armed helicopter with a sight, flown by the forces on it, and not down or gone. */
  P.stickable = function (           h     ) {
    return M.on === true && live(h) && !!h.type && h.type.role === 'gunship' && !!FL.ROTOR[h.kind] && !!SG.sightOf(h);
  };
  P.takeStick = function (           h     ) {
    if (h && h.hands) return true;
    if (!this.stickable(h)) return false;
    const F = FL.rotorState(this, h), m = FL.ROTOR[h.kind].mass;
    /* his collective where it holds the height once his stick, centred, brings the airframe level: the blades' pitch that
       holds the weight up, level, at the speed it has (all of the pull it had, taken in a 50 degree bank, zoomed it up at
       25 m/s; the pitch for the pull it had at the sink of a diving run sank it at 12) */
    const col = clamp(FL.collectiveFor(this, h, m * 9.81, { axis: true }), 0, 1);
    const S = SG.sightState(h);
    h.hands = {
      pitch: 0, roll: 0, pedal: 0, collective: col, fire: false, gun: 0, az: S.az, el: S.el, wide: S.fov === 'W',
      /* the page's presses, as counts: a press between two steps is never lost */
      lase: 0, lock: 0, unlock: 0, seen: { lase: 0, lock: 0, unlock: 0 },
      nextShot: 0, burst: 0, dry: false, A: null, sol: null, solAt: -1, ccip: null, order: null, at: this.time,
    };
    h.state = 'FLOWN'; h.run = null; h.attack = null; h.covering = null;
    M.stats.flown = (M.stats.flown || 0) + 1;
    say(this, h, 'You have control.');
    return true;
  };
  P.leaveStick = function (           h     ) {
    if (!h || !h.hands) return false;
    const order = h.hands.order;
    h.hands = null;
    if (h.state === 'FLOWN') {
      if (order) h.state = order;
      else if (h.orbit) h.state = 'ORBIT';
      else { h.hold = h.hold || { x: h.x, y: h.y, r: 220 }; h.state = 'HOLDING'; }
    }
    say(this, h, 'I have control.');
    return true;
  };

  /* While he flies it, the battle's orders wait for him: a route or a hover is taken as the crew's next job (flown when he
     gives it back), a break is called to him, a fire's "put it down" is his to do. */
  for (const name of ['rotorFly', 'rotorHover']) {
    const base = P[name];
    if (!base) continue;
    P[name] = function (           h     ) {
      if (!h || !h.hands) return base.apply(this, arguments);
      const ok = base.apply(this, arguments);
      if (ok && h.state !== 'FLOWN') { h.hands.order = h.state; h.state = 'FLOWN'; }
      return ok;
    };
  }
  const baseBreak = P.rotorBreak, baseDown = P.rotorForceDown;
  P.rotorBreak = function (           h     ) {
    if (!h || !h.hands) return baseBreak.apply(this, arguments);
    say(this, h, 'Break, break.');
  };
  P.rotorForceDown = function (           h     , why        ) {
    if (!h || !h.hands) return baseDown.apply(this, arguments);
    say(this, h, 'Put it down: ' + why + '.');
  };

  /* ---- the ground, and what stands on it ---------------------------------------------------------------------------- */

  /* The tallest thing (m over the ground) standing within r of a point: the coarse grid first (rotors.ts rotorTopNear),
     then each thing, only where the grid says something is taller than `need`. */
  function tallest(sim     , x        , y        , r        , need        )         {
    if (sim.rotorTopNear(x, y, r) <= need) return 0;
    let m = 0;
    for (const o of sim.objects) {
      if (o.hp <= 0 || o.editorRemoved) continue;
      const z = (o.z || 0) + (o.h || 0);
      if (z <= m) continue;
      const dx = Math.max(0, Math.abs(o.x - x) - o.w / 2), dy = Math.max(0, Math.abs(o.y - y) - o.d / 2);
      if (dx * dx + dy * dy < r * r) m = z;
    }
    for (const t of sim.trees || []) {
      if (t.felled) continue;
      const z = t.h || 10;
      if (z > m && Math.hypot(t.x - x, t.y - y) < r + (t.crownR || 1)) m = z;
    }
    return m;
  }
  /* Met the ground this step (flight.ts rotorDirect keeps how): gently, it sits; too fast, along or down, or tipped, it is
     wrecked, and those aboard take it as any crash's (rotors.ts rotorGround). */
  function touchdown(sim     , h     )          {
    const F = h.fm, t = F && F.touch;
    if (!t) return false;
    /* (Flown in) the one rule every crew's landing is judged by (rotor-pilot.ts): the wheels' routine and design sinks,
       a tyre dug in across the nose or along it, a tilt from the ground's slope */
    const RP = root.CinderRotorPilot;
    if (RP && RP.model && RP.model.on === true) {
      const r = RP.touchdown(sim, h, F);
      if (r === 'ok') say(sim, h, 'Wheels down.');
      return r === 'crash';
    }
    F.touch = null;
    const I = RT.impact, K = M.stick, tilt = Math.max(Math.abs(h.roll || 0), Math.abs(h.pitch || 0));
    if (t.vz <= I.safe && t.vh <= K.run && tilt <= K.tilt) { say(sim, h, 'Wheels down.'); return false; }
    /* the sink it met the ground at, and more for a wheel dug in at speed or a roll-over (EST) */
    h.impactV = t.vz + (tilt > K.tilt ? 2.5 : 0) + Math.max(0, t.vh - K.run) * .25;
    say(sim, h, tilt > K.tilt ? 'It rolls over.' : t.vh > K.run ? 'A wheel digs in.' : 'It meets the ground hard.');
    h.hands = null;
    sim.rotorGround(h);
    return true;
  }
  function strike(sim     , h     )          {
    const T = h.type, K = M.stick, hub = h.h + lowRotor(T);
    const disc = tallest(sim, h.x, h.y, (RT.sweepOf ? RT.sweepOf(T) : T.rotorR) * K.disc, hub - .2);
    if (disc > hub - .2) { say(sim, h, 'The blades hit.'); h.hands = null; sim.rotorFall(h, 'falls'); return true; }
    const body = tallest(sim, h.x, h.y, K.body, h.h + .5);
    if (body > h.h + .5 && h.speed > 3) { h.hands = null; sim.rotorFall(h, 'goes in'); return true; }
    return false;
  }

  /* ---- the sight ------------------------------------------------------------------------------------------------------ */

  /* Where a straight line from a point along a direction first meets the ground or anything standing, within `max` (m):
     the battle's ground line, then its line past everything standing (rotors.ts rotorLine), halved down to a few cm. */
  function rangeAlong(sim     , from    , d    , max        ) {
    const a = { x: from[0], y: from[1], z: from[2] }, b = { x: from[0] + d[0] * max, y: from[1] + d[1] * max, z: from[2] + d[2] * max };
    const at = (k        ) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k });
    const g = sim.groundHit ? sim.groundHit(a, b) : null;
    let k = g ? g.t : 1;
    if (sim.rotorLine && !sim.rotorLine(a, at(k))) {
      let lo = 0, hi = k;
      for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2; if (sim.rotorLine(a, at(mid))) lo = mid; else hi = mid; }
      k = hi;
    } else if (!g) return null;
    return { ...at(k), r: k * max };
  }
  /* The laser: the range to what the cross is on, and the ball held on that spot. */
  function lase(sim     , h     ) {
    const H = h.hands, Sg = SG.sightState(h), B = SG.ballOf(sim, h), d = SG.fromAngles(B.A, Sg.az, Sg.el);
    const hit = rangeAlong(sim, B.p, d, M.stick.lrf);
    if (!hit) { Sg.range = null; say(sim, h, 'No return.'); return; }
    Sg.range = { r: hit.r, t: sim.time, x: hit.x, y: hit.y, z: hit.z };
    /* the point's track made here, with its height as lased (the sight's own point would be a guess at what stands there) */
    const id = 'p' + Math.round(hit.x) + ':' + Math.round(hit.y);
    H.A = { x: hit.x, y: hit.y, label: 'the spot' };
    Sg.track = { kind: 'point', id, x: hit.x, y: hit.y, z: hit.z, vx: 0, vy: 0, t: sim.time, lost: false, since: sim.time };
  }
  /* The tracker: the man or the lorry nearest the cross, inside its gate, that the sight can make out at all (detection,
     ACQUIRE's N50 of one cycle) with nothing standing between; else it holds the spot the laser finds. */
  function lock(sim     , h     ) {
    const H = h.hands, Sg = SG.sightState(h), B = SG.ballOf(sim, h), p = B.p, d = SG.fromAngles(B.A, Sg.az, Sg.el);
    const J = M.johnson;
    let best      = null, bd = Infinity;
    const consider = (o     , kind        , z        , size        ) => {
      const vx = o.x - p[0], vy = o.y - p[1], vz = z - p[2], along = vx * d[0] + vy * d[1] + vz * d[2];
      if (along < 50 || along > M.stick.lrf) return;
      const off = Math.hypot(vx - d[0] * along, vy - d[1] * along, vz - d[2] * along);
      if (off > Math.max(3, along * M.stick.gate) || off / along >= bd) return;
      const eye = { x: p[0], y: p[1], z: p[2] }, at = { x: o.x, y: o.y, z };
      if (SG.pOf(SG.cycles(sim, h, along, size) * SG.leaves(sim, eye, at), J.detect) < .5) return;
      if (sim.rotorLine && !sim.rotorLine(eye, at)) return;
      best = { o, kind }; bd = off / along;
    };
    for (const u of sim.units) if (u.alive && !u.aboardHost && !u.editorRemoved) consider(u, 'unit', FL.ground(sim, u.x, u.y) + .9, u.posture === 'prone' ? J.prone : J.stand);
    for (const t of sim.transports || []) if (t.hp > 0) consider(t, 'lorry', FL.ground(sim, t.x, t.y) + 1.4, J.lorry);
    if (!best) { lase(sim, h); return; }
    H.A = best.kind === 'unit' ? { unit: best.o.id, x: best.o.x, y: best.o.y, label: 'the man' } : { transport: best.o.id, x: best.o.x, y: best.o.y, label: 'the lorry' };
    Sg.track = null;
    say(sim, h, 'Tracking.');
  }
  function sight(sim     , h     , dt        ) {
    const H = h.hands, S = SG.sightOf(h), Sg = SG.sightState(h);
    if (H.unlock !== H.seen.unlock) { H.seen.unlock = H.unlock; H.A = null; Sg.track = null; }
    if (H.lase !== H.seen.lase) { H.seen.lase = H.lase; lase(sim, h); }
    if (H.lock !== H.seen.lock) { H.seen.lock = H.lock; lock(sim, h); }
    if (H.A) {
      /* the tracker has the ball: it turns it at its rate and holds or loses what it was given */
      SG.sightStep(sim, h, H.A, dt);
      const Tk = Sg.track;
      if (!Tk || Tk.lost) { H.A = null; say(sim, h, 'Track lost.'); }
      /* (his hand follows the ball, so letting go leaves the sight where it was) */
      H.az = Sg.az; H.el = Sg.el;
    } else {
      const B = SG.ballOf(sim, h), step = S.slew * dt;
      const daz = FL.wrap(num(H.az, Sg.az) - Sg.az), del = num(H.el, Sg.el) - Sg.el, big = Math.hypot(daz, del), k = big > step ? step / big : 1;
      Sg.az = clamp(Sg.az + daz * k, -S.az, S.az); Sg.el = clamp(Sg.el + del * k, S.el[0], S.el[1]);
      Sg.on = false; Sg.ball = B.p; Sg.dir = SG.fromAngles(B.A, Sg.az, Sg.el); Sg.R = Sg.range ? Sg.range.r : null;
      if (Sg.range && sim.time - Sg.range.t > 4) Sg.range = null;
    }
    Sg.fov = H.wide ? 'W' : 'N';
  }

  /* ---- the guns ------------------------------------------------------------------------------------------------------- */

  /* The weapon's line as it is now: from where it is on the airframe, along the nose, or for a gun in a mount laid to the
     fire control's solution (runs.ts solution, with a track); and the aircraft's velocity, which the rounds take with them. */
  function line(sim     , h     , gi        ) {
    const H = h.hands, Sg = h.sight;
    if (H.A && Sg && Sg.track && !Sg.track.lost) {
      const S = RN.solution(sim, h, { gi });
      if (S) return { from: S.from      , line: S.actual      , vAir: S.vAir      , aim: S.aim      , sol: S };
    }
    const g = h.type.guns[gi], Gd = h.guns[gi], Ax = FL.axes(h.angle, h.pitch || 0, h.roll || 0), base = sim.rotorBase(h);
    const side = g.pair ? (Gd.fired % 2 ? 1 : -1) : 1;
    const from = FL.toWorld({ x: h.x, y: h.y, z: base }, Ax, [g.at[0], g.at[1] * side, g.at[2]]);
    return { from, line: Ax.F      , vAir: [h.fm.vx, h.fm.vy, h.fm.vz]      , aim: null, sol: null };
  }
  function guns(sim     , h     ) {
    const H = h.hands, T = h.type, gi = clamp(num(H.gun, 0) | 0, 0, T.guns.length - 1), g = T.guns[gi], Gd = h.guns[gi];
    H.gi = gi;
    /* the fire control ten times a second: with a track, where the line must point and where it would put them now; else
       where they would land, flown from the weapon as it points */
    if (sim.time - H.solAt >= .1) {
      H.solAt = sim.time;
      const L = line(sim, h, gi);
      H.sol = L.sol;
      if (L.sol) H.ccip = L.sol.ccip;
      else { const I = FC.impact(sim, L.from, L.line, L.vAir, FC.ballisticOf(g), 14); H.ccip = [I.x, I.y, I.z]; H.ccipT = I.t; }
    }
    if (!H.fire) { H.burst = 0; return; }
    if (Gd.ammo <= 0) { if (!H.dry) { H.dry = true; say(sim, h, g.rocket ? 'Rockets gone.' : 'Out of rounds.'); } return; }
    H.dry = false;
    if (H.burst === 0) H.nextShot = Math.max(H.nextShot, sim.time);
    while (sim.time >= H.nextShot - 1e-9 && Gd.ammo > 0) {
      const L = line(sim, h, gi);
      /* the spread as the crew's own (runs.ts): a rocket's off a slow aircraft wider in the rotor's wash, a gun's opening as
         its burst goes on */
      const sigma = g.spread * .6 + (g.rocket ? .02 * DM.exp(-h.speed / 20) : g.spread * .05 * H.burst);
      FC.fire(sim, h, g, L.from, L.line, L.vAir, h.fm, sigma, L.aim);
      Gd.ammo--; Gd.fired++; H.burst++; M.stats.rounds++;
      H.nextShot += 1 / g.rate;
      if (sim.effects) sim.effects.push({ x: L.from[0], y: L.from[1], z: L.from[2], type: 'muzzle', life: .07, max: .07, team: h.team, scale: g.rocket ? 2.4 : 1.6, owner: null });
      if (sim.sound) sim.sound(g.rocket ? 'rocket' : 'cannon', { x: L.from[0], y: L.from[1], team: h.team });
    }
  }

  /* ---- a step of it ----------------------------------------------------------------------------------------------------- */

  function handsStep(sim     , h     , dt        ) {
    const H = h.hands;
    /* down, falling or taken by something else: the hands come off */
    if (!live(h) || h.state !== 'FLOWN') { h.hands = null; return; }
    FL.rotorStep(sim, h, { vx: 0, vy: 0, vz: 0, direct: {
      pitch: clamp(num(H.pitch, 0), -1, 1), roll: clamp(num(H.roll, 0), -1, 1), pedal: clamp(num(H.pedal, 0), -1, 1),
      collective: clamp(num(H.collective, .5), 0, 1) } }, dt);
    if (touchdown(sim, h) || strike(sim, h)) return;
    sight(sim, h, dt);
    guns(sim, h);
  }

  if (root.CinderEngine) root.CinderEngine.system({
    name: 'rotors.hands',
    reads: ['rotors', 'units', 'objects', 'trees'], writes: ['rotors', 'projectiles', 'effects'],
    phase: 'end', after: ['rotors.fly'],
    when: (sim     ) => !!sim.rotors && sim.rotors.some((h     ) => h.hands),
    run(sim     , dt        ) { for (const h of sim.rotors) if (h.hands) handsStep(sim, h, dt); },
  });

  root.CinderStick = { handsStep, tallest, touchdown, strike, rangeAlong, lase, lock, sight, line, guns };
  if (typeof module !== 'undefined') module.exports = root.CinderStick;
})(typeof globalThis !== 'undefined' ? globalThis : this);

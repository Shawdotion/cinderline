/* GENERATED from src/passes.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* passes.ts (In hot 7.12): a ground-attack jet's passes, flown.

   Until now the fire-support jet (fire-support.js, ordnance.js) appeared 700 m from its target at 135 m, flew straight
   at it in a shallow slide down to 45 m, let its four bombs go 150 m short from 45 m up (where a real 500 lb bomb's
   fragments would have brought it down), and flew off the map: ten seconds from nothing to gone. Here the jet is flown
   by its forces (flight.ts) through the pass close air support is flown by:

     CHECKING IN    it comes from its holding point, 9 km out on its own side, at 3,000 m over the target, and calls in.
     THE WHEEL      it circles the target at that height, banked 30 degrees (V^2 / g tan 30: four and a half kilometres
                    out at 160 m/s), while the man who called it talks its pilot onto the target and the pilot finds it
                    through his pod: some seconds by what the target is and how good he is (EST). Then he chooses his
                    heading in (the bombs' errors fall long and short along it: never with our men under that line,
                    and, coming round again, at least 45 degrees off the last) and calls in.
     ROLL-IN        at the roll-in point, 2,700 m up, he rolls and pulls the nose down into a 30 degree dive.
     THE DIVE       the head-up display shows where a bomb let go now would land (the CCIP: firecontrol.ts, the bomb's
                    own fall with its drag, from the jet as it is). He holds it short of the target and lets it creep up
                    to it as he comes down, wings level, so that it reaches the target at the height he planned to let
                    go from (EST 1,350 m: high enough that the pull-out clears the bombs' fragments); he lets go as it
                    crosses the target, a pair of bombs a few hundredths of a second apart. Not cleared hot by then, or
                    not on it by the least height he may let go from (EST 1,000 m), he keeps them and pulls off.
     THE PULL-OUT   4.5 g, wings level, until his path is above the horizon (the radius V^2 / g (n - cos gamma)), then a
                    climbing turn away and back up to the wheel. The man on the ground watches where they fell and, if
                    he saw it, corrects the next pass from the hits. With bombs left, round again; none, home.

   With S.airAttackModel off, launchAircraft and updateAircraft pass straight through to ordnance.js. Every figure is an
   estimate (EST) unless named. */
(function (root     ) {
  'use strict';

  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation, P = Sim.prototype;
  const FL = root.CinderFlight, FC = root.CinderFireControl, DM = root.CinderDMath;
  if (!FL || !FC) return;
  const clamp                                              = CS.clamp;
  const DEG = Math.PI / 180;
                                     
  const M = Sim.airAttackModel || (Sim.airAttackModel = { on: true });
  if (M.on === undefined) M.on = true;

  M.jet = {
    /* the holding point (m out, on its own side) and the wheel's height over the target (m), its speed (m/s) and bank */
    hold: 9000, wheelH: 3000, wheelV: 160, wheelBank: 30 * DEG,
    /* the dive: its angle, the roll-in height, the planned and the least release height (m over the target), the speed
       the pilot holds in it (m/s, the speed brakes out if he must) */
    dive: 30 * DEG, rollInH: 2700, releaseH: 1350, minH: 1000, diveV: 200,
    /* the pull-out (g) and the climb it ends in (rad) */
    pull: 4.5, climbOut: 20 * DEG,
    /* the pod's talk-on: seconds to find it by kind (EST, scaled by 1.6 - skill), and the pipper's creep: metres short of
       the target for each metre over the planned release height */
    find: { vehicle: 8, open: 12, cover: 20 }                          , creep: .35,
    /* a pass's heading at least this far round from the last; our men kept this far off its line (m); the observer's
       correction taken at this share of what he saw (fire-support.js's 0.85) */
    repeat: 45 * DEG, lane: 60, correct: .85,
    /* a pair of bombs, this far apart in time (s); a Mk 82's drag (k = rho Cd A / 2m: 241 kg, 0.273 m, Cd 0.3, at the
       standard sea level's density; it falls through the battle's own air, which scales it: flight.ts stepRound) and the
       rack's push (m/s) */
    pair: 2, gap: .07, bombDrag: 1.225 * .3 * (Math.PI * .273 * .273 / 4) / (2 * 241), eject: 4,
  };
  M.stats = M.stats || {};
  Object.assign(M.stats, { passes: M.stats.passes || 0, bombs: M.stats.bombs || 0, dry: M.stats.dry || 0, low: M.stats.low || 0 });

  /* (Overhead 7.29) THE LOW PASS. The aircraft built for close support, the A-10 and the Su-25, are flown low across the
     target with retarded bombs (the Mk 82 with its Snakeye fins or the BSU-49 ballute; the OFAB-250ShN on the Su-25),
     the delivery they were built for: the pilot is talked on from the wheel, as before, then lets down away from the
     target to a point on his heading in (the IP, EST 6 km out), turns in, and runs in at about 150 m over the ground,
     following it, at 180 m/s. The pipper (the same CCIP, worked with the retarded bomb's drag) sits ahead of him on the
     ground; he steers it onto the line and lets go a pair when it crosses the target. The fins open, the bombs fall back
     behind him (a slick Mk 82 from 150 m lands 22 m behind the jet, under it in its own fragments; a retarded one 465 m
     behind: k = rho Cd A / 2m, EST Cd 0.9 on 0.6 m^2 of open fins, so its fall ends at about 85 m/s), and he flies on over
     the target wings level, a few seconds, then breaks away climbing, turns out and comes round on a new heading, low,
     for the next pair. The fighter-bombers still dive. With S.lowPassModel off every jet dives, as in 7.28. */
  const LOWM = Sim.lowPassModel || (Sim.lowPassModel = { on: true });
  if (LOWM.on === undefined) LOWM.on = true;
  { const L = Sim.overheadSwitches || (Sim.overheadSwitches = []); if (!L.includes('lowPassModel')) L.push('lowPassModel'); }
  M.low = {
    /* the run-in height over the ground (m), its speed (m/s), the IP's distance out (m), the least height he lets go from
       (m), how long he holds wings level over the target after the pair (s), the height he breaks away to (m), and how
       far ahead he reads the ground to follow it (m) */
    h: 150, V: 180, ip: 6000, minH: 60, over: 4, reH: 450, look: 2500,
    /* the retarded bomb's drag: 1.225 x 0.9 x 0.6 / (2 x 241) */
    bombDrag: 1.225 * .9 * .6 / (2 * 241),
    types: ['hog', 'rook']            ,
  };
  /* a jet's delivery: low for the close-support types, the dive for the rest */
  const lowOf = (p     ) => !!(LOWM.on && p && M.low.types.includes(p.model));

  const J = () => M.jet;
  const on = () => M.on === true;
  const ground = (sim     , x        , y        ) => FL.ground(sim, x, y);
  const dirTo = (p     , x        , y        , z        )     => { const dx = x - p.x, dy = y - p.y, dz = z - p.z, l = Math.hypot(dx, dy, dz) || 1; return [dx / l, dy / l, dz / l]; };
  const dirOf = (psi        , gamma        )     => [DM.cos(psi) * DM.cos(gamma), DM.sin(psi) * DM.cos(gamma), DM.sin(gamma)];
  const WORDS = ['NORTH', 'NORTH-EAST', 'EAST', 'SOUTH-EAST', 'SOUTH', 'SOUTH-WEST', 'WEST', 'NORTH-WEST'];
  const word = (a        ) => { let b = DM.atan2(DM.cos(a), -DM.sin(a)) * 180 / Math.PI; if (b < 0) b += 360; return WORDS[Math.round(b / 45) % 8]; };

  /* Each side's attack aircraft by its own name: ours the support asset's (TALON), theirs the war's name for their
     side's attack jets (war-air.js TYPES attack: ROOK); every jet had been TALON 1-1, the enemy's Su-25 too. */
  function callOf(team        )         {
    const W = root.CinderWar, T = W && W.AIR_TYPES && W.AIR_TYPES.attack, c = team ? T && T.calls && T.calls[1] && T.calls[1][0] : null;
    return c ? String(c).toUpperCase() : (S().supportAssets.air.call || 'TALON');
  }
  /* the observer to the aircraft, on its net (fire-support.js's airCall is the aircraft's side of it), by its name */
  function obsCall(sim     , mission     , text        , priority         ) {
    const o = sim.unitById(mission.observer);
    const p = (sim.aircraft || []).find((q     ) => q.mission === mission.id), call = p && p.callsign ? String(p.callsign).split(' ')[0] : 'TALON';
    if (!o || !o.alive || !o.radio || (o.radioBattery ?? 1) < .1 || !sim.transmit) return false;
    sim.transmit({ from: o, to: sim.supportStation(mission.team, 'air'), net: 'AIR:' + mission.team, channel: 'aviation', quality: .82,
      type: 'AIR SUPPORT', priority: priority || 'priority', text: call + ', THIS IS ' + sim.callsign(o) + ', ' + text + ' OVER.' });
    return true;
  }
  const linked = (sim     , mission     ) => { const o = mission && sim.unitById(mission.observer); return !!(o && o.alive && o.radio && (o.radioBattery ?? 1) >= .1); };

  /* ---- the bomb: where one let go now would land ------------------------------------------------------------------ */

  const dragOf = (p     ) => lowOf(p) ? M.low.bombDrag : J().bombDrag;
  /* (Incoming 7.264) A bomb bursts as the bomb it is. Its scale had been the support asset's (fire-support.js ASSETS.air
     1.7, the old pass's cannon shells and rockets): by the battle's one charge law (blast-throw.js, W = 0.8 k^2.2 kg)
     2.6 kg of TNT, a 105 mm shell's. A Mk 82 holds 87 kg of Tritonal (about 1.18 of TNT's work: 103 kg), the Su-25's
     OFAB-250 about the same: k = (103 / 0.8)^(1 / 2.2) = 9.1. So its blast, its fragments and the hole it digs are a
     500 lb bomb's (EST: the filler's weight is named, its TNT equivalence an order). */
  M.jet.bombTnt = 103;
  const bombScale = () => { if (!(M.jet.bombTnt > 0)) return S().supportAssets.air.blast; const BT = S().blastThrowModel, C = BT && BT.charge ? BT.charge : { coefficient: .8, exponent: 2.2 }; return Math.pow(M.jet.bombTnt / C.coefficient, 1 / C.exponent); };   /* (bombTnt 0: the asset's scale, as before) */
  const BOMB = (p      ) => ({ launch: J().eject, drag: p ? dragOf(p) : J().bombDrag, burn: 0, to: 0 });
  function bombFrom(p     )                                   {
    const A = FL.wingAxes(p);
    return { from: [p.x - A.U[0] * 1.2, p.y - A.U[1] * 1.2, p.z - A.U[2] * 1.2], down: [-A.U[0], -A.U[1], -A.U[2]], vAir: [p.fm.vx, p.fm.vy, p.fm.vz] };
  }
  /* (Overhead 7.29) THE BOMB IN THE AIR. With S.bombAirModel on, a bomb falls through the battle's wind (flight.ts
     stepRound `air`), and the pipper is what the jet's fire computer works out: the bomb's fall with the wind its air
     data measures where the jet is, taken to hold all the way down. The wind below is not that wind (slower near the
     ground on its log profile, turned, gusting), and the difference is the bomb's own miss: physics, not a die. */
  const AIRM = Sim.bombAirModel || (Sim.bombAirModel = { on: true });
  if (AIRM.on === undefined) AIRM.on = true;
  { const L = Sim.overheadSwitches || (Sim.overheadSwitches = []); if (!L.includes('bombAirModel')) L.push('bombAirModel'); }
  const airOn = () => AIRM.on === true;
  /* the wind the jet's air data reads where it is (m/s; none in a battle without a wind) */
  function windAtJet(sim     , p     ) {
    const A = root.CinderAir, w = A && A.wind ? A.wind(sim, p.x, p.y, p.z, sim.time) : null;
    return { x: w ? w.x : 0, y: w ? w.y : 0, z: 0 };
  }
  function ccip(sim     , p     ) {
    if (!airOn()) { const b = bombFrom(p), I = FC.impact(sim, b.from, b.down, b.vAir, BOMB(p), 40); return { x: I.x, y: I.y, z: I.z, t: I.t }; }
    const b = bombFrom(p), B = BOMB(p), v0 = FC.launchVel(b.down, B, b.vAir);
    const I = FL.flight(sim, b.from, v0, B.drag, null, FC.DT, 40, undefined, false, windAtJet(sim, p));
    return { x: I.x, y: I.y, z: I.z, t: I.t };
  }

  /* ---- the pass's plan: its heading in ------------------------------------------------------------------------------- */

  /* A heading in: the bombs' errors fall long and short along it (tens of metres; across it, ten or twenty), so none of ours
     in the strip along the line, 400 m short of the target to 400 m beyond and 60 m either side; anyone nearer the target
     than the danger distance is the danger-close rule's (fire-support.js). And, coming round again, not within 45 degrees
     of the last pass. (A lane 200 m either side and 2.5 km long had our men in it on every heading of a 240 m battle.) */
  function headingCost(sim     , p     , psi        )         {
    const T = p.aim, lastPsi = p.run && p.run.lastPsi, c = DM.cos(psi), s = DM.sin(psi);
    let cost = 0;
    for (const u of sim.units) {
      if (!u.alive || u.team !== p.team || u.editorRemoved || u.aboardHost) continue;
      const along = (u.x - T.x) * c + (u.y - T.y) * s, across = Math.abs(-(u.x - T.x) * s + (u.y - T.y) * c);
      if (along > -400 && along < 400 && across < J().lane) { cost += 8000; break; }
    }
    if (lastPsi != null && Math.abs(FL.wrap(psi - lastPsi)) < J().repeat) cost += 3000;
    return cost;
  }
  function heading(sim     , p     , mission     )         {
    let best = 0, bestC = Infinity;
    for (let k = 0; k < 24; k++) { const psi = -Math.PI + (k + .5) * 2 * Math.PI / 24, cst = headingCost(sim, p, psi); if (cst < bestC) { bestC = cst; best = psi; } }
    return best;
  }

  /* ---- asked for ----------------------------------------------------------------------------------------------------- */

  /* The asset's wait (fire-support.js `ready`, 70 to 120 s) was the launch and the transit as well as the tasking; now the
     transit is flown, from the holding point, so the wait is the tasking alone (EST 20 to 40 s). A side with its own
     figures (the war's aircraft already over the fight, war-battle.js) keeps them. */
  const baseCall = P.callForFire;
  P.callForFire = function (           team        , kind        , point     , observer     , opt     ) {
    const A = S().supportAssets && S().supportAssets.air, s = this.support && this.support[team];
    if (!on() || kind !== 'air' || !A || (s && s.ready && s.ready.air)) return baseCall.apply(this, arguments);
    const was = A.ready;
    A.ready = M.jet.tasking;
    try { return baseCall.apply(this, arguments); } finally { A.ready = was; }
  };
  M.jet.tasking = [20, 40];

  /* ---- launched ------------------------------------------------------------------------------------------------------ */

  const baseLaunch = P.launchAircraft, baseUpdate = P.updateAircraft;
  /* The war's own aircraft for the next pass of this side (war-battle.js: the battle flies each aircraft on station
     over the fight for as many passes as it has left, in order): looked at, not yet taken. */
  function warAircraft(sim     , team        ) {
    const list = sim.warAir && sim.warAir[team];
    if (!list || !list.length) return null;
    let k = (sim.warAirUsed || [0, 0])[team], a = null;
    for (const x of list) { if (k < x.passes) { a = x; break; } k -= x.passes; }
    return a || list[list.length - 1];
  }
  P.launchAircraft = function (           mission     ) {
    if (!on()) return baseLaunch.apply(this, arguments);
    /* A war battle's pass is the war's own aircraft: its type, its name, its stores. A helicopter on a gun run is 7.10's
       pass, flown as before (rotors.ts flies helicopters by their own physics, and this one is the war's figure of one);
       a jet is flown here, under its own name, with its own figures where flight.ts has them, and taken off the war's
       stores like any other (readBattle). (Flying every one as TALON 1-1 in an A-10, the war's passes were never taken
       off its stores, and a Hind's gun run came in as a jet from 3,000 m.) */
    const wa = warAircraft(this, mission.team);
    if (wa && wa.type === 'helo') {
      if (HELOM.on === true && this.rotorMake && this.rotorFly && this.rotorCall && heloLaunch(this, mission, wa)) return;
      return baseLaunch.apply(this, arguments);
    }
    const from = this.bases && this.bases[mission.team] < this.map.w / 2 ? -1 : 1;
    const gz = ground(this, mission.aim.x, mission.aim.y), z = gz + J().wheelH;
    const ax = mission.aim.x + from * J().hold, ay = mission.aim.y + (this.random() - .5) * 2000;
    const angle = DM.atan2(mission.aim.y - ay, mission.aim.x - ax);
    const plane      = {
      mission: mission.id, team: mission.team, kind: 'attack', model: mission.team ? 'rook' : 'hog', callsign: callOf(mission.team) + ' 1-1',
      id: 'attack:' + mission.id, x: ax, y: ay, z, angle, speed: J().wheelV, pitch: 0, roll: 0, dive: 0,
      released: false, rounds: 0, nextAt: 0, target: { x: mission.aim.x, y: mission.aim.y }, aim: { x: mission.aim.x, y: mission.aim.y },
      gone: false, stores: S().supportAssets.air.effect || 4, skill: .8, cleared: false,
      run: { phase: 'INBOUND', since: this.time, at: this.time, lastPsi: null, passes: 0, need: 0, look: 0, tally: false },
    };
    if (wa) {
      this.warAirUsed = this.warAirUsed || [0, 0]; this.warAirUsed[mission.team]++;
      plane.callsign = wa.name; plane.airType = wa.type; plane.warAircraft = wa.id;
      if (wa.model) plane.model = wa.model;
    }
    FL.wingState(this, plane);
    this.aircraft.push(plane);
    mission.state = 'INBOUND'; mission.rounds = 0; mission.nextAt = Infinity;
    this.transmitFireMission(mission, 'inbound');
    this.airCall(mission, 'CHECKING IN, ' + Math.round(J().hold / 1000) + ' KILOMETRES ' + word(DM.atan2(ay - mission.aim.y, ax - mission.aim.x)) + ', FOUR MK 82. INBOUND.');
    this.log('AIR SUPPORT', 'Attack aircraft checking in for grid ' + this.gridOf(mission.aim));
    M.stats.passes += 0;
  };
  const S = () => Sim;

  /* ---- (Overhead 7.29.1) the war's helicopter on a pass, flown ----------------------------------------------------------

     A war battle's helicopter pass had been 7.10's: a point sliding in at a height, dropping "stores" with a random
     sideways shove (ordnance.js). The battle has flown gunships for a long while (rotors.ts: momentum-theory rotor, the
     crew's sight, the cannon and the rockets, runs on what the crew sees or what it is called onto, never inside its own
     danger distance of its own men, and every man in reach firing back; side-gunships.js puts them over a skirmish). So
     the war's helicopter is now one of those: the flown type of its army (side-gunships.js's table: the armed H-60 for the
     Compact, the Ka-52 for Zarechye; the war's own name on it), flown in to a station behind its own line nearest the
     target, called onto the mission's target when it is on station, and home when it is empty, hurt, has made its
     passes on the call, or its time on station is up (EST 5 minutes). With S.warHeloModel off it is 7.10's pass. */
  const HELOM = Sim.warHeloModel || (Sim.warHeloModel = { on: true });
  if (HELOM.on === undefined) HELOM.on = true;
  { const L = Sim.overheadSwitches || (Sim.overheadSwitches = []); if (!L.includes('warHeloModel')) L.push('warHeloModel'); }
  M.helo = { standOff: 620, radius: 220, height: 55, from: 2600, onStation: 300 };
  function heloLaunch(sim     , mission     , wa     )          {
    const SG = Sim.sideGunshipModel, key = sim.factionKey ? sim.factionKey(mission.team) : 'baseline';
    const kind = SG && SG.type && SG.type[key] || (mission.team ? 'ka52' : 'dap'), H = M.helo;
    const left = sim.bases ? sim.bases[mission.team] < sim.map.w / 2 : mission.team === 0, sign = left ? -1 : 1;
    const O = { x: left ? -H.standOff : sim.map.w + H.standOff, y: clamp(mission.aim.y, sim.map.h * .2, sim.map.h * .8), r: H.radius, h: H.height, dir: 1, speed: 40, sign };
    const h = sim.rotorMake(kind, mission.team, { x: O.x + sign * H.from, y: O.y, angle: sign < 0 ? 0 : Math.PI, h: 40, speed: 0, state: 'WAITING', callsign: wa.name, skill: .8 });
    if (!h) return false;
    sim.warAirUsed = sim.warAirUsed || [0, 0]; sim.warAirUsed[mission.team]++;
    h.warPass = { mission: mission.id, since: sim.time, station: O, called: false, warAircraft: wa.id };
    h.h = 40; h.speed = h.type.cruise; h.attack = null;
    sim.rotorFly(h, [{ x: O.x + sign * H.radius * 1.5, y: O.y, h: 45 }], 'orbit', { orbit: { x: O.x, y: O.y, r: O.r, h: O.h, dir: O.dir, speed: O.speed } });
    (sim.warHelos || (sim.warHelos = [])).push(h.id);
    mission.state = 'INBOUND'; mission.rounds = 0; mission.nextAt = Infinity;
    sim.transmitFireMission(mission, 'inbound');
    sim.airCall(mission, 'CHECKING IN, ' + String(h.type.label || kind).toUpperCase() + ', INBOUND TO STATION.');
    sim.log('AIR SUPPORT', wa.name + ' (' + (h.type.label || kind) + ') inbound for grid ' + sim.gridOf(mission.aim));
    return true;
  }
  function heloTend(sim     ) {
    const keep        = [];
    for (const id of sim.warHelos || []) {
      const h = sim.rotorById(id), W = h && h.warPass;
      if (!W) continue;
      const mission = sim.missionById(W.mission);
      if (h.state === 'GONE' || h.state === 'DOWN') { if (mission && mission.state !== 'COMPLETE') { mission.state = 'COMPLETE'; mission.nextAt = Infinity; } continue; }
      keep.push(id);
      if (h.then === 'out' || h.state === 'FALLING') continue;
      /* on station: called onto the target (a call lives 90 s with the crew: made at check-in, it had lapsed on the way) */
      if (!W.called && h.state === 'ORBIT' && mission) {
        W.called = true; W.callAt = sim.time;
        sim.rotorCall(h, { x: mission.aim.x, y: mission.aim.y, label: 'grid ' + sim.gridOf(mission.aim), by: mission.observer, dangerClose: !!mission.dangerClose });
        if (mission.state === 'INBOUND') mission.state = 'ATTACK';
      }
      const call = (h.calls || []).find((c     ) => c.at === W.callAt);
      const done = W.called && (!call || call.passes >= 2 || sim.time - W.callAt > 90);
      const empty = h.guns.every((G     ) => G.ammo <= 0), hurt = h.damaged || Object.values(h.parts).some((q     ) => q && q.lost);
      if (empty || hurt || done || sim.time - W.since > M.helo.onStation) {
        h.attack = null;
        sim.rotorFly(h, [{ x: W.station.x + W.station.sign * M.helo.from, y: h.y }], 'out', { task: 'home' });
        if (mission) { mission.state = 'EGRESS'; sim.airCall(mission, (hurt ? 'HIT, ' : empty ? 'WINCHESTER, ' : '') + 'RETURNING TO BASE.'); }
      }
    }
    sim.warHelos = keep;
  }

  /* ---- a step of a pass ----------------------------------------------------------------------------------------------- */

  function passStep(sim     , p     , dt        ) {
    const R = p.run, mission = sim.missionById(p.mission), T = p.aim, gz = ground(sim, T.x, T.y), Jt = J();
    const h = p.z - gz;
    const phase = (to        ) => { R.phase = to; R.at = sim.time; };
    /* (Hot metal 7.37.8) hit, with the jet still flying (airframe.ts af.home): he breaks off whatever he was doing, keeps
       what he has not dropped, and turns for home */
    if (p.af && p.af.home && R.phase !== 'HOME') {
      R.why = 'hit: ' + p.af.home; R.pickleAt = null;
      phase('HOME');
      if (mission) { if (mission.state !== 'COMPLETE') mission.state = 'EGRESS'; sim.airCall(mission, 'HIT, ' + String(p.af.home).toUpperCase() + '. RETURNING TO BASE.', 'flash'); }
    }
    /* (Hot metal 7.37.8) warned of a missile (heat.ts p.evade): whatever he was doing, he breaks, and picks his pass up
       again where it has got to when he rolls out */
    if (p.evade && sim.time < p.evade.until) {
      /* the moment he begins it, the attack is off: a press of the pickle he had begun is let go (after the roll-out the
         pipper must come into its window again before a bomb goes), and a pair half gone stays half gone */
      if (!p.evade.begun) {
        p.evade.begun = true; R.pickleAt = null;
        if (R.phase === 'RELEASE') { phase(lowOf(p) ? 'OVER' : 'PULL'); R.dropped = sim.time; M.stats.passes++; if (lowOf(p)) M.stats.low++; }
      }
      breakTurn(sim, p, dt); return;
    }
    switch (R.phase) {
      case 'INBOUND': {
        /* to the wheel, at its height */
        const r = Jt.wheelV * Jt.wheelV / (9.81 * DM.tan(Jt.wheelBank));
        const d = Math.hypot(T.x - p.x, T.y - p.y);
        const g = clamp((gz + Jt.wheelH - p.z) / 2500, -.12, .12);
        FL.wingStep(sim, p, { dir: dirOf(DM.atan2(T.y - p.y, T.x - p.x), g), V: Jt.wheelV }, dt);
        if (d < r + 900) {
          phase('WHEEL');
          sim.airCall(mission, 'ON STATION OVERHEAD, READY FOR TALK-ON.');
          obsCall(sim, mission, 'TARGET ' + (mission.target && mission.target.vehicle ? 'VEHICLES' : 'TROOPS') + ', GRID ' + sim.gridOf(T) + ', FRIENDLIES ' + friendsWord(sim, p) + '. CALL CONTACT.');
          R.need = Jt.find[kindOf(sim, mission)] * (1.6 - p.skill); R.look = 0;
        }
        break;
      }
      case 'WHEEL': {
        const r = Jt.wheelV * Jt.wheelV / (9.81 * DM.tan(Jt.wheelBank));
        const a = DM.atan2(p.y - T.y, p.x - T.x) + .22, px = T.x + DM.cos(a) * r, py = T.y + DM.sin(a) * r;
        const g = clamp((gz + Jt.wheelH - p.z) / 2500, -.12, .12), d = dirTo(p, px, py, p.z);
        FL.wingStep(sim, p, { dir: [d[0] * DM.cos(g), d[1] * DM.cos(g), DM.sin(g)], V: Jt.wheelV }, dt);
        /* the talk-on: the pilot finding the target through his pod */
        if (!R.tally) {
          R.look += dt;
          if (R.look >= R.need) { R.tally = true; sim.airCall(mission, 'CONTACT TARGET.'); }
          break;
        }
        /* (Overhead 7.29) a close-support type, talked on, goes down for a low pass: its heading in chosen now (the same
           rule as the dive's), and away to the IP on it */
        if (lowOf(p)) { R.psi = heading(sim, p, mission); R.lastPsi = R.psi; phase('LETDOWN'); break; }
        /* the roll-in, from the wheel itself: at 3,000 m and four and a half kilometres out the target is already about 34
           degrees below the horizon, the dive's angle; he rolls in when it comes round to a bearing he may attack on (none
           of ours under the line, not the last pass's heading) and the target is off his wing, where a roll-in turns him
           onto it */
        const b = DM.atan2(T.y - p.y, T.x - p.x), off = Math.abs(FL.wrap(b - p.angle)), out = Math.hypot(T.x - p.x, T.y - p.y);
        /* (on the wheel: three and a half to six kilometres out, where the dive comes out near thirty degrees; rolling in
           from eight, the dive was a twelve-degree glide) */
        if (out > 3500 && out < 5800 && p.z - gz > Jt.wheelH - 450 && off > 55 * DEG && off < 125 * DEG && headingCost(sim, p, b) < 1000) {
          R.psi = b; p.cleared = false; R.started = false;
          sim.airCall(mission, 'IN FROM THE ' + word(b + Math.PI) + '.');
          R.clearAt = sim.time + 3.5; R.lastPsi = b;
          phase('DIVE');
        }
        break;
      }
      case 'DIVE': {
        /* the pipper: where a bomb let go now would land. He holds it short of the target and lets it creep up as he comes
           down, so that it is on the target at the height he planned to let go from */
        const I = ccip(sim, p); R.ccip = I;
        const c = DM.cos(R.psi), s = DM.sin(R.psi);
        const v = [p.fm.vx, p.fm.vy, p.fm.vz], V = Math.hypot(v[0], v[1], v[2]) || 1, gam = DM.atan2(v[2], Math.hypot(v[0], v[1]));
        let d    ;
        if (!R.started) {
          /* the roll-in: over onto the dive line toward the target */
          d = dirOf(DM.atan2(T.y - p.y, T.x - p.x), -Jt.dive);
          if (gam < -Jt.dive + 4 * DEG) R.started = true;
        } else {
          /* the two errors apart, as he flies them: across the line he turns the path (the pipper moves sideways with
             the heading); along it he steepens or shallows the dive (it moves back toward him as the dive steepens), to
             keep it the creep's distance short of the target */
          const creep = Math.max(0, h - Jt.releaseH) * Jt.creep, slant = Math.hypot(I.x - p.x, I.y - p.y, I.z - p.z) || 1;
          const eAlong = (I.x - (T.x - c * creep)) * c + (I.y - (T.y - s * creep)) * s, eCross = -(I.x - T.x) * s + (I.y - T.y) * c;
          /* (and on how fast the pipper is going sideways: steering on its place alone he swung it to and fro) */
          const rate = R.crossT != null && sim.time > R.crossT ? (eCross - R.cross0) / (sim.time - R.crossT) : 0;
          R.cross0 = eCross; R.crossT = sim.time;
          const psiP = DM.atan2(v[1], v[0]);
          d = dirOf(psiP - clamp((1.3 * eCross + 1.6 * rate) / slant, -.2, .2), clamp(gam - clamp(1.0 * eAlong / slant, -.2, .2), -45 * DEG, -12 * DEG));
        }
        FL.wingStep(sim, p, { dir: d, V: Jt.diveV, precise: R.started, idle: V > Jt.diveV + 5 }, dt);
        const miss = Math.hypot(T.x - I.x, T.y - I.y), along = (I.x - T.x) * c + (I.y - T.y) * s, cross = -(I.x - T.x) * s + (I.y - T.y) * c;
        const slant = Math.hypot(I.x - p.x, I.y - p.y, I.z - p.z) || 1;
        R.miss = miss; R.on = miss < 30; R.cross = cross; R.along = along;
        if (!p.cleared && mission && sim.time >= (R.clearAt || 0)) clearance(sim, p, mission);
        /* let go: the pipper reaching the target (and to its side by no more than he would call "on": 8 mrad of the slant
           and 6 m, EST), wings within fifteen degrees, high enough; his thumb a moment after his eye (EST 0.05 to 0.2 s, by
           skill) */
        if (R.pickleAt == null && R.started && along >= -2 && along < 12 + slant * .004 && Math.abs(cross) < 6 + slant * .008 && Math.abs(p.roll) < 15 * DEG && h >= Jt.minH)
          R.pickleAt = sim.time + .05 + (1 - p.skill) * .5 * FL.rand(p.fm);
        if (R.pickleAt != null && sim.time >= R.pickleAt) {
          R.pickleAt = null;
          if (p.cleared && !dangerNow(sim, p, mission)) { phase('RELEASE'); R.n = 0; R.nextAt = sim.time; }
          else { M.stats.dry++; sim.airCall(mission, p.cleared ? 'ABORT, FRIENDLIES IN THE TARGET AREA. OFF DRY.' : 'NO CLEARANCE. OFF DRY.', 'flash'); phase('PULL'); }
        } else if (h < Jt.minH || R.started && along > 40 + slant * .01) {
          /* below the least height, or the pipper gone well past the target: no drop this pass (a bomb let go late lands
             long, as far beyond as the pipper has gone) */
          R.pickleAt = null; M.stats.dry++; sim.airCall(mission, 'NO SOLUTION. OFF DRY.'); phase('PULL');
        }
        break;
      }
      case 'RELEASE': {
        /* the pair: each bomb from the rack with the jet's velocity and the rack's push, falling by its own drag */
        FL.wingStep(sim, p, { dir: [p.fm.vx, p.fm.vy, p.fm.vz].map(v => v / (Math.hypot(p.fm.vx, p.fm.vy, p.fm.vz) || 1))      , V: lowOf(p) ? M.low.V : Jt.diveV, level: true, precise: true }, dt);
        while (R.n < Jt.pair && p.stores > 0 && sim.time >= R.nextAt - 1e-9) {
          const b = bombFrom(p), v0 = FC.launchVel(b.down, BOMB(p), b.vAir);
          const I = ccip(sim, p);
          sim.descending.push({ x: b.from[0], y: b.from[1], z: b.from[2], vx: v0[0], vy: v0[1], vz: v0[2], drag: dragOf(p), retarded: lowOf(p), air: airOn(),
            scale: bombScale(), team: p.team, mission: p.mission, airRun: p.id, aimAt: [T.x, T.y, gz], ccip: [I.x, I.y, I.z], at: sim.time });
          p.stores--; R.n++; p.rounds++; M.stats.bombs++;
          /* (Hot metal 7.37.8) off its rack in the airframe too */
          if (root.CinderAirframe && p.af) root.CinderAirframe.storesTo(p);
          if (mission) mission.rounds = p.rounds;
          R.nextAt += Jt.gap;
          if (!p.released) { p.released = true; if (mission && mission.state === 'INBOUND') mission.state = 'ATTACK'; }
        }
        if (R.n >= Jt.pair || p.stores <= 0) { phase(lowOf(p) ? 'OVER' : 'PULL'); R.dropped = sim.time; M.stats.passes++; if (lowOf(p)) M.stats.low++; }
        break;
      }
      /* ---- (Overhead 7.29) the low pass ---- */
      case 'LETDOWN': {
        /* away to the IP, out on the heading's back line, coming down to the run-in height over the ground ahead */
        /* (still high at the IP, he runs on out along the back line and comes round further out: a run-in begun at 1,800 m
           let go its retarded pair from there, half a minute's fall) */
        const L = M.low, c = DM.cos(R.psi), s = DM.sin(R.psi), out = R.ipOut || (R.ipOut = L.ip), ix = T.x - c * out, iy = T.y - s * out;
        const d = Math.hypot(ix - p.x, iy - p.y);
        /* (down at up to 20 degrees, the throttles back and the brakes out to hold his speed: at 12 the let-down from the
           wheel took 13 km) */
        const want = aheadGround(sim, p, L.look) + L.h, g = clamp((want - p.z) / 1500, -20 * DEG, .12);
        FL.wingStep(sim, p, { dir: dirOf(DM.atan2(iy - p.y, ix - p.x), g), V: L.V + 10, idle: p.speed > L.V + 15 }, dt);
        if (d < 1500 && p.z - want > 150) R.ipOut = out + 2500;
        else if (d < 1500) {
          R.ipOut = 0;
          R.started = false; p.cleared = false; R.clearAt = sim.time + 3.5; R.pickleAt = null;
          sim.airCall(mission, 'IN FROM THE ' + word(R.psi + Math.PI) + ', LOW.');
          phase('RUNIN');
        }
        break;
      }
      case 'RUNIN': {
        /* along the line to the target, low, the ground followed: a point on the line 1,800 m ahead of him, until the
           pipper is near enough to steer on; then, as in the dive, its error across the line and how fast it moves */
        const L = M.low, c = DM.cos(R.psi), s = DM.sin(R.psi);
        const I = ccip(sim, p); R.ccip = I;
        const along0 = (p.x - T.x) * c + (p.y - T.y) * s, slant = Math.hypot(I.x - p.x, I.y - p.y, I.z - p.z) || 1;
        const want = aheadGround(sim, p, L.look) + L.h, g = clamp((want - p.z) / 900, -.12, .15);
        let psiCmd        ;
        const eCross = -(I.x - T.x) * s + (I.y - T.y) * c;
        if (along0 > -3500 && Number.isFinite(I.x)) {
          const rate = R.crossT != null && sim.time > R.crossT ? (eCross - R.cross0) / (sim.time - R.crossT) : 0;
          R.cross0 = eCross; R.crossT = sim.time; R.started = true;
          /* (over the dive's slant, 2,500 m, not his own: steering on 700 m he rocked his wings 18 degrees each way every
             0.6 s and the pipper swung past the target out of the release window) */
          psiCmd = DM.atan2(p.fm.vy, p.fm.vx) - clamp((1.3 * eCross + 1.6 * rate) / Math.max(slant, 2500), -.1, .1);
        } else {
          const q = along0 + 1800, qx = T.x + c * q, qy = T.y + s * q;
          psiCmd = DM.atan2(qy - p.y, qx - p.x);
        }
        FL.wingStep(sim, p, { dir: dirOf(psiCmd, g), V: L.V, precise: R.started }, dt);
        const h0 = p.z - ground(sim, p.x, p.y);
        const along = (I.x - T.x) * c + (I.y - T.y) * s, cross = eCross;
        /* (low, the pipper sweeps the ground at the jet's own speed, 180 m/s: his thumb's 0.05 to 0.15 s is 9 to 27 m. A
           pilot who has flown it knows his own delay and starts the press that much before the pipper reaches the
           target: he leads by his mean delay at the pipper's rate, and each press still varies about it) */
        const rateA = R.alongT != null && sim.time > R.alongT ? (along - R.along) / (sim.time - R.alongT) : 0;
        R.alongT = sim.time;
        const lead = Math.max(0, rateA) * (.05 + (1 - p.skill) * .25);
        R.miss = Math.hypot(T.x - I.x, T.y - I.y); R.on = R.miss < 30; R.cross = cross; R.along = along;
        if (!p.cleared && mission && sim.time >= (R.clearAt || 0)) clearance(sim, p, mission);
        if (R.pickleAt == null && R.started && along + lead >= -2 && along + lead < 12 + slant * .004 && Math.abs(cross) < 6 + slant * .008 && Math.abs(p.roll) < 15 * DEG && h0 >= L.minH && h0 <= 2.5 * L.h)
          R.pickleAt = sim.time + .05 + (1 - p.skill) * .5 * FL.rand(p.fm);
        if (R.pickleAt != null && sim.time >= R.pickleAt) {
          R.pickleAt = null;
          if (p.cleared && !dangerNow(sim, p, mission)) { phase('RELEASE'); R.n = 0; R.nextAt = sim.time; }
          else { M.stats.dry++; sim.airCall(mission, p.cleared ? 'ABORT, FRIENDLIES IN THE TARGET AREA. OFF DRY.' : 'NO CLEARANCE. OFF DRY.', 'flash'); phase('OVER'); }
        } else if (R.started && along > 40 + slant * .01) {
          R.pickleAt = null; M.stats.dry++; sim.airCall(mission, 'NO SOLUTION. OFF DRY.'); phase('OVER');
        }
        break;
      }
      case 'OVER': {
        /* on over the target, wings level, low, while the bombs fall behind him; then the break */
        const L = M.low, want = aheadGround(sim, p, L.look) + L.h, g = clamp((want - p.z) / 900, -.12, .15);
        FL.wingStep(sim, p, { dir: dirOf(R.psi, g), V: L.V, level: true }, dt);
        if (sim.time - R.at > L.over) {
          phase('OFF');
          if (R.dropped) { sim.airCall(mission, 'OFF, ' + (p.stores > 0 ? p.stores + ' REMAINING.' : 'WINCHESTER.')); R.dropAt = R.dropped; }
          if (mission && p.stores <= 0) { mission.state = 'EGRESS'; sim.airCall(mission, 'WEAPONS AWAY. OFF TARGET.'); }
        }
        break;
      }
      case 'PULL': {
        /* 4.5 g, wings level, until the path is above the horizon; then away, climbing */
        const hd = DM.atan2(p.fm.vy, p.fm.vx);
        FL.wingStep(sim, p, { dir: dirOf(hd, Jt.climbOut), V: Jt.wheelV, nCap: Jt.pull, level: true }, dt);
        if (p.fm.vz > 0 && DM.atan2(p.fm.vz, Math.hypot(p.fm.vx, p.fm.vy)) > 5 * DEG) {
          phase('OFF');
          if (R.dropped) { sim.airCall(mission, 'OFF, ' + (p.stores > 0 ? p.stores + ' REMAINING.' : 'WINCHESTER.')); R.dropAt = R.dropped; }
          if (mission && p.stores <= 0) { mission.state = 'EGRESS'; sim.airCall(mission, 'WEAPONS AWAY. OFF TARGET.'); }
        }
        break;
      }
      case 'OFF': {
        /* climbing away to the side, then back round to the wheel; the observer's word on where they fell */
        const out = R.psi + (p.id.charCodeAt(p.id.length - 1) % 2 ? 1 : -1) * 100 * DEG;
        /* (Overhead 7.29: off a low pass he climbs only to the break-away height over the ground, and comes round low) */
        const low = lowOf(p), offH = low ? aheadGround(sim, p, M.low.look) + M.low.reH : gz + Jt.wheelH;
        const g = clamp((offH - p.z) / 2000, -.1, .2);
        FL.wingStep(sim, p, { dir: dirOf(out, g), V: low ? M.low.V : Jt.wheelV }, dt);
        if (R.dropAt && sim.time - R.dropAt > 14) { correction(sim, p, mission); R.dropAt = null; }
        if (low && sim.time - R.at > 20) {
          R.started = false; R.on = false; R.dropped = null; R.ccip = null;
          if (p.stores > 0 && mission && mission.state !== 'ABORTED' && linked(sim, mission)) {
            R.psi = heading(sim, p, mission); R.lastPsi = R.psi; phase('LETDOWN');
          } else {
            R.why = p.stores <= 0 ? 'winchester' : !mission ? 'the mission is over' : mission.state === 'ABORTED' ? 'aborted' : 'no word from the observer';
            phase('HOME'); if (mission) sim.airCall(mission, 'RETURNING TO BASE.');
          }
          break;
        }
        if (!low && sim.time - R.at > 20 && p.z - gz > Jt.wheelH - 600) {
          R.psi = null; R.started = false; R.on = false; R.dropped = null;
          if (p.stores > 0 && mission && mission.state !== 'ABORTED' && linked(sim, mission)) phase('WHEEL');
          else {
            R.why = p.stores <= 0 ? 'winchester' : !mission ? 'the mission is over' : mission.state === 'ABORTED' ? 'aborted' : 'no word from the observer';
            phase('HOME'); if (mission) { sim.airCall(mission, 'RETURNING TO BASE.'); }
          }
        }
        break;
      }
      case 'HOME': {
        /* (Hot metal 7.37.8: a hurt jet climbs away gently, at the g he dares, and no faster than it will go) */
        const from = sim.bases && sim.bases[p.team] < sim.map.w / 2 ? -1 : 1;
        FL.wingStep(sim, p, { dir: dirOf(from > 0 ? 0 : Math.PI, .05), V: Jt.wheelV + 20, nCap: p.af && p.af.home ? 2.5 : undefined }, dt);
        break;
      }
    }
  }
  /* (Hot metal 7.37.8) THE BREAK. Against a heat-seeking missile a pilot turns as hard as his jet will go toward the
     missile's side, across its line: the line of sight from the missile to him then turns as fast as he can make it, which
     its fins must answer at their limit, and his hot tail turns away from it while his flares fall behind. He asks for a
     heading square to the one he is on, so flight.ts pulls him round at the g he dares (heat.ts: the type's limit by his
     training), his nose a little up when he is low; he holds the speed he had, the throttle up to keep it. A missile that
     has gone (burst, struck, lost) lets him roll out a second later. */
  function breakTurn(sim     , p     , dt        ) {
    const E = p.evade, H = sim.heat, m = H && H.missiles.find((x     ) => x.id === E.missile);
    if (m && m.p) E.at = { x: m.p.x, y: m.p.y, z: m.p.z };
    else if (!E.gone) { E.gone = true; E.until = Math.min(E.until, sim.time + 1); }
    const psi = DM.atan2(p.fm.vy, p.fm.vx), hg = p.z - ground(sim, p.x, p.y);
    const gam = hg < 300 ? 4 * DEG : 0;
    FL.wingStep(sim, p, { dir: dirOf(psi + E.side * Math.PI / 2, gam), V: Math.max(E.V || 0, M.low.V), nCap: E.n }, dt);
  }
  /* (Overhead 7.29) the highest ground under his path from here to `look` metres ahead (every 250 m, and either side of
     it by a turn's drift): what a pilot flying low reads ahead of him, so that he is over a rise before he reaches it;
     (Towers 7.190) and the tops of the masts on it, charted and seen (towers.ts topAt: within 150 m of each point, which
     the points' spacing leaves no gap between), so that he is over a mast as over a rise */
  function aheadGround(sim     , p     , look        )         {
    const V = Math.hypot(p.fm.vx, p.fm.vy) || 1, c = p.fm.vx / V, s = p.fm.vy / V, TW = root.CinderTowers;
    const masts = !!(TW && TW.topAt && sim.towers && sim.towers.length);
    let top = ground(sim, p.x, p.y);
    if (masts) top = Math.max(top, TW.topAt(sim, p.x, p.y, 150));
    for (let t = 250; t <= look; t += 250)
      for (const off of [-120, 0, 120]) {
        const x = p.x + c * t - s * off, y = p.y + s * t + c * off;
        top = Math.max(top, ground(sim, x, y));
        if (masts) top = Math.max(top, TW.topAt(sim, x, y, 150));
      }
    return top;
  }
  function kindOf(sim     , mission     )         {
    const T = mission.target || mission.aim;
    if (T && T.vehicle) return 'vehicle';
    const near = sim.units.filter((u     ) => u.alive && u.team !== mission.team && Math.hypot(u.x - T.x, u.y - T.y) < 30);
    return near.some((u     ) => sim.indoors && sim.indoors(u)) ? 'cover' : 'open';
  }
  function friendsWord(sim     , p     )         {
    const T = p.aim, me = sim.units.filter((u     ) => u.alive && u.team === p.team && !u.aboardHost);
    let best      = null, bd = Infinity;
    for (const u of me) { const d = Math.hypot(u.x - T.x, u.y - T.y); if (d < bd) { bd = d; best = u; } }
    return best ? word(DM.atan2(best.y - T.y, best.x - T.x)) + ' ' + (sim.digits ? sim.digits(Math.round(bd / 10) * 10) : Math.round(bd)) : 'NONE';
  }
  const dangerNow = (sim     , p     , mission     ) => !!(mission && !mission.dangerClose && sim.dangerClose && sim.dangerClose(p.team, p.aim, 'air'));
  /* the observer clears it hot when he can: his set working, none of ours inside the danger distance; he says whether he
     has the aircraft in sight (type 1) or not (type 2) */
  function clearance(sim     , p     , mission     ) {
    if (!mission || p.cleared) return;
    if (!linked(sim, mission)) { if (!p.noLink) { p.noLink = true; mission.abortReason = 'Observer radio lost'; } return; }
    if (dangerNow(sim, p, mission)) { obsCall(sim, mission, 'ABORT, ABORT, FRIENDLIES IN THE TARGET AREA.', 'flash'); p.cleared = false; p.run.clearAt = sim.time + 6; return; }
    const o = sim.unitById(mission.observer), eye = { x: o.x, y: o.y, z: ground(sim, o.x, o.y) + 1.6 };
    /* (7.38: a jet over a deck, or in it, is not in sight from under it: clouds.ts) */
    const sees = (!sim.rotorLine || sim.rotorLine(eye, { x: p.x, y: p.y, z: p.z })) && (!sim.cloudClear || sim.cloudClear(eye, { x: p.x, y: p.y, z: p.z }));
    if (obsCall(sim, mission, (sees ? 'TYPE 1, ' : 'TYPE 2, ') + 'CLEARED HOT.', 'flash')) { p.cleared = true; p.clearType = sees ? 1 : 2; mission.state = 'ATTACK'; }
  }
  /* after the pass: where the bombs fell, as the observer saw it, and the next pass moved by it */
  function correction(sim     , p     , mission     ) {
    if (!mission) return;
    const o = sim.unitById(mission.observer);
    const fell = (p.fell || []).filter((f     ) => f.at >= (p.run.dropped || 0) - 1);
    p.fell = [];
    if (!o || !o.alive || !fell.length) return;
    const seen = fell.filter((f     ) => !sim.sight || sim.sight(o, f));
    if (!seen.length) { obsCall(sim, mission, 'NO OBSERVATION.'); return; }
    const cx = seen.reduce((a        , f     ) => a + f.x, 0) / seen.length, cy = seen.reduce((a        , f     ) => a + f.y, 0) / seen.length;
    const tx = mission.target ? mission.target.x : p.aim.x, ty = mission.target ? mission.target.y : p.aim.y;
    const dx = tx - cx, dy = ty - cy, far = Math.hypot(dx, dy);
    if (far < 15) { obsCall(sim, mission, 'GOOD HITS. ' + (p.stores > 0 ? 'REPEAT.' : 'END OF MISSION.')); return; }
    p.aim = { x: clamp(p.aim.x + dx * J().correct, 1, sim.map.w - 1), y: clamp(p.aim.y + dy * J().correct, 1, sim.map.h - 1) };
    mission.aim = { x: p.aim.x, y: p.aim.y };
    obsCall(sim, mission, 'FROM YOUR HITS, ' + sim.digits(Math.round(far / 10) * 10) + ' METRES ' + word(DM.atan2(dy, dx)) + '. REPEAT.');
  }

  /* ---- the stores falling, and every jet a step -------------------------------------------------------------------------- */

  P.updateAircraft = function (           dt        ) {
    if (!on()) return baseUpdate.apply(this, arguments);
    /* (a pass flown as 7.10's, a war's helicopter, is stepped by 7.10's own update, alone with the stores it let go, after
       the flown ones below; its stores carry no airRun) */
    if (this.warHelos && this.warHelos.length) heloTend(this);
    const kin = (this.aircraft || []).filter((p     ) => !p.run);
    let kinStores        = [];
    if (kin.length) {
      this.aircraft = this.aircraft.filter((p     ) => p.run);
      kinStores = (this.descending || []).filter((b     ) => !b.airRun);
      this.descending = (this.descending || []).filter((b     ) => b.airRun);
    }
    const live        = [];
    for (const p of this.aircraft || []) {
      if (!p.run) { live.push(p); continue; }
      /* (Hot metal 7.37.8) a lost jet is nobody's to fly: it goes on by its own forces until it meets the ground
         (airframe.ts) */
      if (p.af && p.af.lost) { live.push(p); continue; }
      passStep(this, p, dt);
      if (this.tick % 10 === 0) this.sound('support-aircraft', { id: p.id, x: p.x, y: p.y, z: p.z, volume: 1, angle: p.angle, speed: p.speed, thr: p.fm ? p.fm.thr : undefined, ab: p.fm ? p.fm.ab : undefined });   /* (thr and ab for the page's voice: its engine's own power, 7.38) */
      const mission = this.missionById(p.mission);
      if (p.run.phase === 'HOME' && Math.hypot(p.x - this.map.w / 2, p.y - this.map.h / 2) > J().hold + 3000) {
        if (mission) { mission.state = 'COMPLETE'; mission.nextAt = Infinity; }
        continue;
      }
      live.push(p);
    }
    if (this.aircraft) this.aircraft = live;
    /* the bombs: gravity and their drag, by the same steps the pipper was worked out with; on the ground, the burst */
    const still        = [];
    for (const b of this.descending || []) {
      const o = { x: b.x, y: b.y, z: b.z, vx: b.vx, vy: b.vy, vz: b.vz, drag: b.drag || 0, t: 0, motor: null, air: b.air ? true : null };
      FL.stepRound(this, o, dt);
      b.x = o.x; b.y = o.y; b.z = o.z; b.vx = o.vx; b.vy = o.vy; b.vz = o.vz;
      const gz = ground(this, b.x, b.y);
      if (b.z <= gz) {
        /* (a bomb a few tens of metres beyond the map's edge still bursts on the men near the edge: at the edge, the
           battle's ground ending there) */
        const ex = Math.max(-b.x, b.x - this.map.w, -b.y, b.y - this.map.h, 0);
        if (ex <= 40) {
          const at = { x: clamp(b.x, .5, this.map.w - .5), y: clamp(b.y, .5, this.map.h - .5), z: gz + .4, blastScale: b.scale, owner: null, team: b.team, supportKind: 'air', airRun: b.airRun || null,
            fall: { vx: b.vx, vy: b.vy, vz: b.vz } };   /* (7.264) the way it came down, for the crater it digs (craters.js) */
          /* (Bursts) its fuze, set for what its mission was flown against (fuzes.js) */
          this.blast(Sim.fuzeBurst ? Sim.fuzeBurst(this, b, at, 'bomb') : at);
        }
        const p = (this.aircraft || []).find((q     ) => q.id === b.airRun);
        if (p) (p.fell || (p.fell = [])).push({ x: b.x, y: b.y, z: gz + .5, at: b.at || this.time, ccip: b.ccip || null });
        (M.fell || (M.fell = [])).push({ t: this.time, x: b.x, y: b.y, aim: b.aimAt || null, ccip: b.ccip || null, by: b.airRun || null });
        if (M.fell.length > 60) M.fell.shift();
        continue;
      }
      if (b.x < -9000 || b.x > this.map.w + 9000 || b.y < -9000 || b.y > this.map.h + 9000) continue;
      still.push(b);
    }
    this.descending = still;
    if (kin.length) {
      const flown = this.aircraft, falling = this.descending;
      this.aircraft = kin; this.descending = kinStores;
      baseUpdate.call(this, dt);
      this.aircraft = flown.concat(this.aircraft); this.descending = falling.concat(this.descending);
    }
  };

  root.CinderPasses = { passStep, ccip, heading, clearance, correction, aheadGround, lowOf };
  if (typeof module !== 'undefined') module.exports = root.CinderPasses;
})(typeof globalThis !== 'undefined' ? globalThis : this);

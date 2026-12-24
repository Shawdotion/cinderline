/* GENERATED from src/halter.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The halter 7.330: THE FOUNDRY'S DRONE THAT LANDS ON A MAN'S HEAD.

   WHAT IT IS. A halter is the headgear an animal is led by. The works' S8 is a small ducted quadcopter that finds a man,
   lands on his head and fixes itself there. What it does to him then is the fiction of this war, allowed its few minutes
   (decided 2026-12-09; what is and is not known of such a thing is in reports/Foundry meat CPU feasibility.md); everything
   round that is the battle's own: the drone is one of the battle's drones (drones.ts: launched, heard, called, shot at by
   the men's drill, air-guard.ts), flown by the forces on it (drone-flight.ts S.droneForceFly) through the battle's one
   wind; the man is a soldier of the battle, his helmet the thing it is (helmets.ts), his hands his own (hands.ts).

   THE AIRFRAME (FLY.halter.rotor, a row any drone could be given):
     1.35 kg all up: frame and ducts, four motors, a 4S 3 Ah battery (44.4 Wh), the clamp and the installer under it.
     Four ducted three-bladed rotors of 85 mm radius, the ducts between the blades and a man's face. 146 N/m^2 of disc,
     four times a camera quad's: it hovers on 209 W, for under eleven minutes, its rotors at 11,700 turns a minute and
     its note near 580 Hz. It is loud.
     NOTHING IN IT IS A PILOT'S. A man flying a quad through goggles sees a picture a twentieth of a second old and
     answers it a fifth of a second later; he keeps a margin of thrust and lean he can manage. The works' controller
     closes its loop on the airframe itself: thrust 4.5 weights on a full battery, lean to 69 degrees, the airframe
     round to a new lean in a twentieth of a second. That is 25 m/s^2 sideways against a sprinting man's 6. What holds
     it back is its battery: the cells give 1.8 kW (40 C) and no more, which is 37 m/s flat out where its lean alone
     would give 43, and a minute at that is a fifth of the battery gone.
   Figures chosen as a small racing-class airframe's would be (EST); what follows from them is worked out, not set.

   THE HUNT. It crosses the field at hedge height looking down and ahead through its own camera (drone-flight.ts: what is
   in the lens's field with no roof between). Of the men in its picture it takes the one it is likeliest to get onto:
   a man down before a man standing, a still man before a moving one, a man alone before a man among his mates, a bare
   head before a helmet; never a man under a roof or a tree's crown, which it cannot come down through. No dice: the
   same picture gives the same man.

   THE STOOP AND THE LANDING. It comes round behind him, a few metres back and above his head (out of his eyes and off
   his rifle), then down onto the top of his head (the battle's eye point for his posture, operations.ts eyeAt, and his
   helmet's crown over it, helmets.ts), going as his head goes and down a funnel onto it. It has him when its feet are on his
   head inside the clamp's reach and it is going nearly as he is (HL.grip); anything else is a miss: it falls past him,
   or strikes him and is thrown off, and it climbs and comes round again while it has the tries and the battery. A man who
   runs, jinks or ducks is missed by the flying, not by a chance: the airframe can only change its way as fast as it can
   lean.

   The pieces, as they are built: THE FLIGHT, THE HUNT AND THE LANDING (here). What his helmet and the rest of his head's
   kit do to it; the install and what comes of it; what the men round him do; its sounds and its drawing: each in its own
   part below as it comes. */
(function (root     ) {
  'use strict';
  const Sim = root.CinderSim; if (!Sim) return;
  const { Simulation: S, clamp } = Sim, P = S.prototype;
  const DR = S.droneModel, FM = S.droneFlightModel; if (!DR || !FM || !S.droneForceFly) return;
  const E = root.CinderEngine;

  const HL      = S.halterModel = {
    on: true,
    /* the height it crosses the field at, over the ground under it (m): higher than its rotors are heard from the
       ground at the hover (air-guard.ts droneHeard), with a lens that makes a man out from there */
    cruiseAgl: [330, 370],
    lookEvery: .5,                                 // seconds between looks for a man while it crosses
    /* what makes a man worth going for (added up; the highest goes) */
    pick: { down: 4, still: 2, prone: .5, alonePer: 8, aloneMost: 3, bare: 1 },
    /* the fall: from more than `from` over his head it does not fly down to him. It comes over him at its height,
       going as he goes, and within `over` of the point above him it all but stops its rotors (FLY.halter.rotor.floor) and
       falls, steering with what thrust is left, at up to `sink` (its own drag stops it near 27 m/s), and stops itself
       on his head with all it has. Heard from the last second on. */
    drop: { from: 60, over: 2.5, sink: 45, upright: 12 },
    atHeight: .85,                                 // the share of its crossing height it is at before it looks for a man, or minds its noise
    hush: .92,                                     // the share of the thrust that would be heard beneath it that it keeps under
    /* the stoop, from low or after a miss: behind him and over his head by so much (m), near enough to it and it comes down */
    stoop: { back: 5, over: 4, near: 1.6 },
    /* the landing: how fast it closes on his head over his own speed (m/s; it goes as his head goes and closes the gap
       on top of that), how long one try may take (s) */
    land: { close: 5, most: 9, funnel: 1.2 },
    /* the clamp: how far from the middle of his head its feet may come down and still close on it (m), and how fast it
       may be going against his head (m/s) */
    grip: { reach: .12, centre: .05, speed: 2.5 },
    /* a man gone under a roof or a tree: how long it holds over the place for him to come out (s) */
    wait: 25,
    manAcc: 8,                                     // the most a man's own legs change his velocity by (m/s^2)
    tries: 4,                                      // goes at one man before it gives him up
    reserve: .12,                                  // the share of its battery it will not start a try without
  };

  /* One of the battle's drones. own: its own file steps it (drones.ts stepDrone leaves it alone). It guides itself by
     its own camera, so there is no link for a jammer to take (jam 0). speed: what it crosses the field at, on the least
     battery a metre; chase: what it goes at a man with. */
  DR.kinds.halter = { label: 'Foundry halter', short: 'HALTER', own: true, speed: 16, chase: 40, alt: HL.cruiseAgl, stay: [300, 420], hear: 140, noise: 80,
    see: 500, spot: [.5, .25, .1], jam: 0, hit: { rifle: .006, mg: .012, shotgun: .1, marksman: .01 }, engage: .6, size: .42 };
  DR.shootRange.halter = 45;
  FM.FLY.halter = { acc: 25, yaw: 9, tilt: 1.2, cruise: .4, climb: 14,
    /* its camera: on the man it has, otherwise the ground some way ahead of it */
    cam: { fov: 1.9, gimbal: true, slew: 2.4, look: (sim     , d     ) => {
      const u = d.targetId != null ? sim.unitById ? sim.unitById(d.targetId) : sim.units[d.targetId] : null;
      return u ? { x: u.x, y: u.y } : { x: d.x + Math.cos(d.heading || 0) * 22, y: d.y + Math.sin(d.heading || 0) * 22 };
    } },
    rotor: { m: 1.35, n: 4, R: .085, blades: 3, ct: .011, fm: .62, eta: .82, cdA: .03, twr: 4.5, pmax: 1800, wh: 44.4, usable: .85, idle: 8,
      tauT: .035, tauA: .05, tilt: 1.2, kp: 4, kpz: 6, kv: 9, az: 20, floor: .05, side: .4, tauD: .12, sub: .005, foot: .04 } };
  const ROT = FM.FLY.halter.rotor;

  const head = { x: 0, y: 0, z: 0, bare: true }, tv = { x: 0, y: 0 }, ta = { x: 0, y: 0 };
  const ground = (sim     , x        , y        ) => sim.heightAt ? sim.heightAt(clamp(x, 0, sim.map.w), clamp(y, 0, sim.map.h)) : 0;
  const manOf = (sim     , id     ) => id == null ? null : sim.unitById ? sim.unitById(id) : sim.units[id];
  const moving = (u     ) => (u._speed || 0) > .3 || !!(u.path && u.path.length);

  /* ---- his head ---------------------------------------------------------------------------------------------------- */
  /* The top of his head as the battle has it: his eye point for his posture, lean and lie (operations.ts eyeAt), and
     over it his helmet's crown (helmets.ts) or the top of his own skull. {x, y, z, bare}. */
  const eye = { x: 0, y: 0, z: 0 };
  HL.lying = { helmet: .27, bare: .2 };              // m: the top of a head lying on its side, in a helmet and out of one (EST: the skull's own width, the shell's)
  S.halterHead = function (sim     , u     , out      ) {
    const o = out || { x: 0, y: 0, z: 0, bare: true };
    sim.eyeAt(u, eye);
    const H = S.helmetOf ? S.helmetOf(u, sim) : null, HS = S.headShape, k = S.headOf ? S.headOf(u, sim).scale : 1;
    o.x = eye.x; o.y = eye.y; o.bare = !H;
    o.z = eye.z + (H ? S.helmetTop(u, sim) : HS ? (HS.B0[2] + HS.RA[2]) * k : .1);
    /* A man flat on the ground and not holding himself up (knocked down, held, out) has his head on it: the battle's
       eye for a prone man is a rifleman's on his elbows (operations.ts eyeHeight.prone), which he is not. */
    if (u.posture === 'prone' && (!u.alive || u.incapacitated || sim.time < (u.downUntil || 0))) o.z = (sim.heightAt ? sim.heightAt(u.x, u.y) : 0) + (H ? HL.lying.helmet : HL.lying.bare) * k;
    return o;
  };

  /* ---- where on his head it can get to ------------------------------------------------------------------------- */
  /* THE PLACES. What it does to a man it does through his skull, at the places below (points on the battle's own head,
     helmets.ts headShape: x along his gaze, y to his left, z up, metres from its middle; each laid onto the skull along
     the ray from the middle). `worth` is how much of a link that place gives it when it is seated well there (the
     fiction's figure: the crown, over the strip that moves the body, is the place; the neck gives it his body to hold
     still and nothing of him to drive). What is open is not decided here: his helmet's shell is asked (helmets.ts
     covers: the same test a round is put to), and what is over his ears (ear-defence.ts). So the cut of an army's
     helmet is what the works get of its men: a high-cut shell leaves the temples and behind the ears, a round one only
     the nape, a full-cut one or the old steel pot nothing above the neck. */
  HL.sites = {
    crown: { ray: [0, 0, 1], worth: 1 },
    templeL: { ray: [.5, 1, .25], worth: .5 }, templeR: { ray: [.5, -1, .25], worth: .5 },
    mastoidL: { ray: [-.45, 1, -.35], worth: .35, ear: true }, mastoidR: { ray: [-.45, -1, -.35], worth: .35, ear: true },
    occiput: { ray: [-1, 0, .05], worth: .55 },
    nape: { ray: [-1, 0, -.8], worth: .25 },
    neck: { p: [-.06, 0, -.125], worth: .08 },
  };
  HL.arms = 3;                                     // the places it works at once
  for (const k of Object.keys(HL.sites)) {
    const s = HL.sites[k], HS = S.headShape;
    if (!s.p && HS) {
      const B = HS.B0, R = HS.RA, r = s.ray, q = 1 / Math.sqrt(r[0] * r[0] / (R[0] * R[0]) + r[1] * r[1] / (R[1] * R[1]) + r[2] * r[2] / (R[2] * R[2]));
      s.p = [B[0] + r[0] * q, B[1] + r[1] * q, B[2] + r[2] * q];
    }
  }
  /* The places open on this man now, best first, and what the best `arms` of them come to: the most link there is to
     be had from him as he is dressed (1 - the product of what each leaves). {open: [names], shut: {name: why}, most}. */
  S.halterSites = function (sim     , u     ) {
    const H = S.helmetOf ? S.helmetOf(u, sim) : null, HM = S.helmetModel, E0 = S.earsOf ? S.earsOf(u, sim) : null;
    const muffs = !!(E0 && E0.worn && /muff|electronic|cups/.test(String(E0.worn)));
    const open           = [], shut      = {};
    for (const k of Object.keys(HL.sites)) {
      const s = HL.sites[k];
      if (H && HM && HM.covers(H, s.p)) shut[k] = 'shell'; else if (s.ear && muffs) shut[k] = 'cups'; else open.push(k);
    }
    open.sort((a, b) => HL.sites[b].worth - HL.sites[a].worth || (a < b ? -1 : 1));
    let left = 1; for (const k of open.slice(0, HL.arms)) left *= 1 - HL.sites[k].worth;
    return { open, shut, most: 1 - left, helmet: H ? H.type : null, chin: H ? H.chin : null };
  };

  /* ---- the flight ------------------------------------------------------------------------------------------------ */
  /* One up, from `from` (x, y; the side's edge of the field without one), on the ground there with its rotors stopped. */
  P.halterLaunch = function (team        , from      ) {
    if (!this.drones) return null;
    const d = this.launchDrone(team, 'halter');
    if (from) { d.x = from.x; d.y = from.y; d.home = { x: from.x, y: from.y }; }
    d.z = ground(this, d.x, d.y) + .04; d.speed = 0; d.fiber = false; d.thermal = true;
    d.agl = d.alt; d.state = 'CRUISE'; d.watch = null; d.load = 0; this.drones.halters = (this.drones.halters || 0) + 1;
    d.tries = 0; d.on = null; d.quiet = false; d.lookAt = 0; d.landAt = 0; d.lead = null; d.hidAt = null; d.drop = false; d.loud = 0; d._sndAt = -9;
    return d;
  };
  /* Its way across the field: at its height over the ground under it, which on a hillside is not one height. */
  function fly(sim     , d     , to     , speed        , dt        , agl        , opt      ) {
    return S.droneForceFly(sim, d, to, speed, dt, ground(sim, d.x, d.y) + agl, opt);
  }
  /* The thrust it keeps under while it has not been heard: what its rotors would have to be doing to carry to the
     ground beneath it (the men's own hearing rule, air-guard.ts droneHeard, turned round). It knows its own noise. */
  const hush = { tv, ta, tmax: 0 };
  function unheard(sim     , d     ) {
    const agl = d.z - ground(sim, d.x, d.y), up = agl * .6;
    /* (on its way up to its height it climbs with all it has: it is over its own side's edge of the field then) */
    hush.tmax = agl < d.agl * HL.atHeight ? 0 : HL.hush * (HL.hushThrust ? HL.hushThrust(up) : up / DR.kinds.halter.hear) * (ROT.m + (d.load || 0)) * 9.81;   // (Its voice 7.333: by its level's own law, halter-sound.ts)
    return hush;
  }

  /* ---- the hunt ---------------------------------------------------------------------------------------------------- */
  /* Can it go for him at all: a living man of the other side, on his own feet or down, with open sky over him and
     nothing of the works' on him already. */
  function fair(sim     , d     , u     ) {
    if (!u || u.team === d.team || u.dead || u.zombie || u.mech || u.vehicle || u.mounted || u.editorRemoved || u.pw) return false;
    if (!u.alive && !u.incapacitated) return false;
    return !(u.halter != null || u.haltered && u.haltered.phase !== 'OFF');
  }
  const open = (sim     , u     ) => !(sim.droneCover(u) > 0);
  /* Under a roof or a crown he cannot be landed on, and it does not forget him: it holds over the place at its
     crossing height, where the branches are not, for as long as it will wait. True while it is waiting. */
  function shadow(sim     , d     , u     , dt        ) {
    if (open(sim, u)) { d.hidAt = null; return false; }
    if (d.hidAt == null) d.hidAt = sim.time;
    if (sim.time - d.hidAt > HL.wait) { d.state = 'CRUISE'; d.targetId = null; d.hidAt = null; return true; }
    S.halterHead(sim, u, head); track(d, dt);
    fly(sim, d, head, DR.kinds.halter.chase, dt, d.agl, { tv });
    d.state = 'STOOP';
    return true;
  }
  /* The man in its picture it is likeliest to get onto. */
  P.halterPick = function (d     ) {
    const K = DR.kinds.halter, W = HL.pick, dark = this.isDark ? this.isDark() : this.timeOfDay === 'night';
    const reach = K.see * (this.weather === 'FOG' ? .4 : 1) * (dark ? .7 : 1);
    let best = null, bs = -1e9;
    for (const u of this.units) {
      if (!fair(this, d, u) || !open(this, u)) continue;
      const h = Math.hypot(u.x - d.x, u.y - d.y); if (h > reach) continue;
      if (S.droneSees && !S.droneSees(this, d, u)) continue;
      if (this.drones.list.some((o     ) => o !== d && o.kind === 'halter' && o.targetId === u.id && o.state !== 'DOWN' && o.state !== 'GONE')) continue;
      /* how far his nearest mate on his feet is: the hands that would pull it off him */
      let mate = 1e9;
      for (const v of this.units) {
        if (v === u || v.team !== u.team || !v.alive || v.zombie || v.vehicle) continue;
        const dm = Math.abs(v.x - u.x) + Math.abs(v.y - u.y); if (dm < mate) mate = dm;
      }
      const s = (u.incapacitated ? W.down : 0) + (moving(u) ? 0 : W.still) + (u.posture === 'prone' ? W.prone : 0) +
        Math.min(W.aloneMost, mate / W.alonePer) + (S.helmetOf && S.helmetOf(u, this) ? 0 : W.bare) - h / reach;
      if (s > bs) { bs = s; best = u; }
    }
    return best;
  };

  /* It has him: its feet on his head, its rotors stopped. From here it is carried. */
  function latch(sim     , d     , u     , v        , miss        ) {
    d.state = 'ON'; d.on = u.id; d.quiet = true; d.onAt = sim.time; d.touch = { v, miss };
    d.vx = d.vy = d.vz = 0; d.thrust = 0; d.rpm = 0; d.speed = 0; d.pitch = d.roll = 0;
    u.halter = d.id;
    if (E) E.emit(sim, 'halter.latched', { drone: d.id, man: u.id, v, miss });
    const p = sim.ensurePerson ? sim.ensurePerson(u) : null;
    sim.log?.('FOUNDRY', 'A halter is on ' + (p && p.name || 'a man') + '\'s head.');
    /* the nearest mate who can see it says so, as he would any other thing that has just happened to a man beside him */
    let by      = null, bd = HL.hands.see * 2;
    for (const m of sim.units) { if (m === u || m.team !== u.team || !m.alive || m.incapacitated || m.vehicle || m.halter != null) continue; const dd = Math.hypot(m.x - u.x, m.y - u.y); if (dd < bd && (!sim.sight || sim.sight(m, u))) { bd = dd; by = m; } }
    if (by && sim.cqbCall) sim.cqbCall(by, 'Halter! On ' + surname(sim, u) + '!', { effort: 'shouted' });
  }
  /* Missed him, or thrown off him: up and round again, or away when it has had its tries or its battery. */
  function breakOff(sim     , d     , why        ) {
    d.tries++; d.lead = null; d.missed = why; d.drop = false;
    if (E) E.emit(sim, 'halter.missed', { drone: d.id, man: d.targetId, why, tries: d.tries });
    const full = ROT.wh * ROT.usable * 3600;
    if (d.tries >= HL.tries || d.charge < full * HL.reserve) { d.state = 'AWAY'; d.targetId = null; } else d.state = 'STOOP';
  }

  /* ---- the install -------------------------------------------------------------------------------------------------- */
  /* WHAT IT DOES ON HIS HEAD, in order, each taking its time (HL.install; the fiction's few minutes, decided 2026-12-09):
       GRIP    its legs close: round his skull, or under his helmet's rim.
       LIFT    a helmet whose chin strap will give to what it can pull (its thrust at this charge, less its own weight and
               the helmet's) is pulled off him and dropped, and it sits again on his bare head. A fastened four-point
               harness does not give; one strap under the chin gives to a full battery; a strap left hanging holds nothing.
       STILL   its first arm goes to his neck, which no helmet covers, as its legs shut: a second more. From there on his body is not his: he is down and
               stays down (the battle's own "knocked flat", blast-throw.ts downUntil, held for as long as it holds him).
       REACH   its arms go to the best places his head's kit has left open (S.halterSites).
       SEAT    it seats itself at each. A head that is being moved while it does (a man dragged, mates wrestling with
               it) is seated badly: HL.install.shake.
       TAKE    the link comes up, the longer the poorer it is.
     WHAT COMES OF IT is then read off, with no dice: the link is what the open places are worth, times how well it is
     seated, times how his head fits its clamp; what he needs to be driven is his own (talent.ts: nerve and drive, keyed
     by his name); what the install costs his body is set against his heart (heart.ts: age, fitness):
       it kills him, or leaves him seized   where the cost is past what his heart stands: a bad seat, a deep one, a frightened man
       he is the works'                     the link is what he needs: he gets up on the other side (P.changeSide), at once
       his mind goes                        a part link: nobody's, broken (breaking.ts), falling in fits, crying out
       nothing                              too little of a link to do anything with: it holds him where he lies, and the
                                            works want him: he is theirs to carry off (medical.ts: a casualty in their
                                            custody), and his own side's to get back.
     Spent, it stays on the man it has (it is the link, or the hold); off the one it has not, and home. */
  HL.install = {
    grip: 1.2, lift: 2.6, still: 1, reach: 4, seat: 22, seatMore: .3, take: [35, 80],
    chin: { hang: 0, '2pt': 30, '4pt': 500 }       ,            // N a strap holds against a pull upward (EST)
    shake: { calm: 1, tol: 8 },                                  // m/s^2 his head may be moved at for nothing; m/s of more than that it stands
    join: .62, part: .3, will: .3,                               // the link a man of middling nerve needs; a part link; how far his nerve moves both
    fitSd: 2,                                                    // how much a head a size off its clamp's costs the link
    cost: { base: .25, seat: 1.1, deep: .3, fear: .25 }, heart: { base: .6, fit: .45, ageFrom: 35, age: .012, dead: .25 },
    fits: { every: [9, 22], down: [1.5, 4] },
  };
  if (S.soldierShape && S.soldierShape.fields) S.soldierShape.fields.push('turned', 'wanted', 'helmetLost');
  const lerp = (a        , b        , k        ) => a + (b - a) * clamp(k, 0, 1);
  const stats = (sim     ) => sim.drones.halterStats || (sim.drones.halterStats = { latched: 0, helmets: 0, stilled: 0, joined: 0, mad: 0, dead: 0, seized: 0, dud: 0, tornOff: 0, struck: 0, shot: 0, collected: 0 });
  const surname = (sim     , u     ) => { const p = sim.ensurePerson ? sim.ensurePerson(u) : null; return p && (p.alias || String(p.name || '').trim().split(/\s+/).pop()) || 'mate'; };
  const nameOf = (sim     , u     ) => { const p = sim.ensurePerson ? sim.ensurePerson(u) : null; return p && p.name || 'A man'; };
  /* It lets go of him and is a drone again: up, and home. */
  function leave(sim     , d     , u     , why        ) {
    if (u && u.halter === d.id) u.halter = null;
    d.on = null; d.quiet = false; d.spent = true; d.state = 'AWAY'; d.targetId = null; d.left = why;
    d.thrust = (ROT.m + (d.load || 0)) * 9.81; d.vx = d.vy = 0; d.vz = 1;
    if (d.crippled) d.state = 'LOST';                // (Shot at 7.331) a rotor shot out of it while it sat: it lets go and falls
  }
  S.halterLeave = leave;
  function phase(sim     , d     , I     , to        ) { I.phase = to; I.t = 0; if (E) E.emit(sim, 'halter.phase', { drone: d.id, man: d.on, phase: to }); }
  function install(sim     , d     , u     , dt        ) {
    const N = HL.install;
    let I = d.inst;
    if (!I) {
      I = d.inst = { phase: 'GRIP', t: 0, since: sim.time, shake: 0, held: false, sites: null, most: 0, seat: 1, link: 0 };
      u.haltered = { by: d.team, at: sim.time, phase: 'GRIP', outcome: null, times: (u.haltered && u.haltered.times || 0) + 1 };
      stats(sim).latched++;
      if (sim.meleeScream) sim.meleeScream(u, .7, 'halter');
    }
    I.t += dt;
    /* held: down, and nothing of his own */
    if (I.held && u.alive) { u.downUntil = Math.max(u.downUntil || 0, sim.time + .6); u.path = []; u.intent = 'Held: a halter on his head'; }
    /* how his head is being moved under it while it works */
    const tr = track(d, dt);
    if (I.phase === 'SEAT') I.shake += Math.max(0, Math.hypot(tr.ax, tr.ay) - N.shake.calm) * dt;
    switch (I.phase) {
      case 'GRIP': {
        if (I.t < N.grip) break;
        const H = S.helmetOf ? S.helmetOf(u, sim) : null;
        if (H && !d.crippled) {                      // (7.331: with a rotor shot out it has nothing to pull with)
          const full = ROT.wh * ROT.usable * 3600, W = (ROT.m + (d.load || 0)) * 9.81;
          const pull = ROT.twr * W * (.7 + .3 * clamp(d.charge / full, 0, 1)) - W - (H.kg || 1.4) * 9.81, holds = N.chin[H.chin] != null ? N.chin[H.chin] : N.chin['4pt'];
          I.pull = pull; I.strap = holds;
          if (pull > holds) { phase(sim, d, I, 'LIFT'); d.quiet = false; d.loud = ROT.twr * .9; break; }
        }
        phase(sim, d, I, 'STILL');
        break;
      }
      case 'LIFT': {
        /* its rotors at all they have, his helmet coming up off him in its legs */
        d.power = ROT.pmax * .6; d.charge = Math.max(0, d.charge - d.power * dt); d.loud = ROT.twr * .9; d.rpm = 11690 * 2;
        if (I.t < N.lift) break;
        u.helmetLost = { x: u.x + Math.cos((u.angle || 0) + 2.2) * 1.6, y: u.y + Math.sin((u.angle || 0) + 2.2) * 1.6, at: sim.time, by: 'halter' };
        u.headgear = 'none'; u.helm = { off: true, t: sim.time, told: true }; u._helmetC = null;
        stats(sim).helmets++; d.quiet = true; d.loud = 0; d.rpm = 0;
        if (E) E.emit(sim, 'halter.helmet', { drone: d.id, man: u.id });
        sim.log?.('FOUNDRY', 'The halter has ' + nameOf(sim, u) + '\'s helmet off him.');
        phase(sim, d, I, 'STILL');
        break;
      }
      case 'STILL': {
        if (I.t < N.still) break;
        I.held = true; stats(sim).stilled++;
        const K = S.halterSites(sim, u); I.sites = K.open.slice(0, HL.arms); I.most = K.most; I.helmet = K.helmet;
        if (E) E.emit(sim, 'halter.stilled', { drone: d.id, man: u.id, sites: I.sites, most: I.most });
        phase(sim, d, I, 'REACH');
        break;
      }
      case 'REACH': if (I.t >= N.reach * Math.sqrt(Math.max(1, I.sites.length))) phase(sim, d, I, 'SEAT'); break;
      case 'SEAT': {
        if (I.t < N.seat * (1 + N.seatMore * (I.sites.length - 1))) break;
        const hd = S.headOf ? S.headOf(u, sim) : null, HS = S.headShape;
        I.seat = 1 / (1 + I.shake / N.shake.tol);
        I.fit = hd && HS ? clamp(1 - Math.abs(hd.girth - HS.girth) / HS.girth * N.fitSd, .5, 1) : 1;
        I.link = I.most * I.seat * I.fit;
        I.takes = lerp(N.take[0], N.take[1], 1 - I.link);
        phase(sim, d, I, 'TAKE');
        break;
      }
      case 'TAKE': if (I.t >= I.takes) outcome(sim, d, u, I); break;
    }
    if (u.haltered) u.haltered.phase = I.phase;
  }
  /* What comes of it (above). */
  function outcome(sim     , d     , u     , I     ) {
    const N = HL.install, T = sim.talentOf ? sim.talentOf(u) : null, A = T && T.attr || {}, Hh = sim.heartOf ? sim.heartOf(u) : null, p = sim.ensurePerson ? sim.ensurePerson(u) : null;
    const will = 1 + N.will * (((A.nerve != null ? A.nerve : .5) + (A.drive != null ? A.drive : .5)) / 2 - .5) * 2;
    const deep = !I.sites.some((k        ) => HL.sites[k].worth >= .3);
    I.need = N.join * will; I.part = N.part * will;
    I.cost = N.cost.base + (1 - I.seat) * N.cost.seat + (deep ? N.cost.deep : 0) + (p ? p.stress || 0 : 0) * N.cost.fear;
    I.stands = N.heart.base + (Hh ? Hh.fitness : .6) * N.heart.fit - Math.max(0, (Hh ? Hh.age : 25) - N.heart.ageFrom) * N.heart.age;
    const St = stats(sim), who = nameOf(sim, u);
    let o        ;
    if (I.cost > I.stands) o = I.cost > I.stands + N.heart.dead ? 'dead' : 'seized';
    else if (I.link >= I.need) o = 'joined';
    else if (I.link >= I.part) o = 'mad';
    else o = 'dud';
    I.outcome = o; I.phase = 'DONE'; u.haltered.outcome = o; u.haltered.link = I.link; u.haltered.doneAt = sim.time;
    St[o]++;
    if (E) E.emit(sim, 'halter.done', { drone: d.id, man: u.id, outcome: o, link: I.link, need: I.need, seat: I.seat, cost: I.cost, stands: I.stands, sites: I.sites });
    if (o === 'dead' || o === 'seized') {
      I.held = false; sim.incapacitate(u, o === 'dead', o === 'dead' ? 'killed under a halter' : 'seized under a halter');
      sim.log?.('FOUNDRY', who + (o === 'dead' ? ' is dead under the halter.' : ' is seized under the halter; it has let him go.'));
      leave(sim, d, u, o);
    } else if (o === 'joined') {
      I.held = false; u.downUntil = Math.min(u.downUntil || 0, sim.time + .4);
      const ok = sim.changeSide(u, d.team, 'halter');
      sim.log?.('FOUNDRY', who + ' gets up. He is the works\' now.');
      if (!ok) I.outcome = u.haltered.outcome = 'joined, with nobody to join';
    } else if (o === 'mad') {
      I.held = false;
      if (sim.breakMan) sim.breakMan(u, 'a halter');
      u.haltered.fitAt = sim.time + N.fits.every[0];
      sim.log?.('FOUNDRY', 'The halter has left ' + who + '. He is nobody\'s.');
      leave(sim, d, u, 'mad');
    } else {
      /* held where he lies, the works' to collect and his own side's to get back: a casualty both will come for */
      sim.incapacitate(u, false, 'held by a halter');
      u.wanted = d.team; u.custody = d.team;
      sim.log?.('FOUNDRY', 'The halter can do nothing with ' + who + '. It holds him for the works.');
    }
  }
  S.halterOutcome = outcome;

  /* A SOLDIER CHANGES SIDES (new to the battle with this edition; nothing in it could before). The man is the same man:
     his name, body, wounds, weapon and kit. What changes is whose he is: his side, and with it who his eye takes for an
     enemy (sim.ts perceive goes by u.team); his section, which is the nearest of his new side's (he has to be somebody's
     for orders to reach him); and what his old side's fight had him doing, which is dropped. What he knew of where his
     old section is he keeps: it is his new side's now. His helmet stays the one he had on (helmets.ts gives by army; the
     record is carried across). */
  P.changeSide = function (u     , team        , why         ) {
    if (!u || u.team === team || u.vehicle || u.mech || u.dead) return false;
    let near      = null, nd = 1e18;
    for (const v of this.units) {
      if (v === u || v.team !== team || !v.alive || v.vehicle || !v.squad || v.turned) continue;
      const q = (v.x - u.x) * (v.x - u.x) + (v.y - u.y) * (v.y - u.y); if (q < nd) { nd = q; near = v; }
    }
    if (!near) return false;
    const from = u.team, H = S.helmetOf ? S.helmetOf(u, this) : null;
    u.turned = { from, squad: u.squad, at: this.time, why: why || '', shownAt: null };
    u.manual = false; u.stanceOrder = 'auto'; u.paceOrder = 'auto';
    this.turnedMen = (this.turnedMen || 0) + 1;
    u.team = team; u.squad = near.squad;
    u.slot = null; u.formation = null; u.goal = null; u.tacticalGoal = null; u.path = []; u.seen = []; u.aimTarget = null; u.errand = null;
    if (u.memory) u.memory = null;
    u.broken = null; u.manual = false; u.prisoner = false; u.custody = null; u.wanted = null; u.suppression = 0;
    u.intent = 'Turned';
    if (H && S.helmetOf) { S.helmetOf(u, this); if (u._helmetC) u._helmetC.d = H; }
    if (this.refreshCommandStructure) this.refreshCommandStructure();
    if (E) E.emit(this, 'side.changed', { man: u.id, from, to: team, squad: u.squad, why: why || '' });
    return true;
  };

  /* The way his head is going and the way that is changing, from where it was a step ago and the step before, smoothed
     over a few steps: what the airframe goes with. A man's legs give him some 6 m/s^2 at the most; what the picture
     shows past that (HL.manAcc) is the picture's noise, not him. */
  function track(d     , dt        ) {
    const tr = d.lead || (d.lead = { x: head.x, y: head.y, z: head.z, vx: 0, vy: 0, vz: 0, ax: 0, ay: 0 }), k = Math.min(1, dt * 12), ka = Math.min(1, dt * 8);
    const vx = tr.vx, vy = tr.vy;
    tr.vx += ((head.x - tr.x) / dt - tr.vx) * k; tr.vy += ((head.y - tr.y) / dt - tr.vy) * k; tr.vz += ((head.z - tr.z) / dt - tr.vz) * k;
    tr.ax += ((tr.vx - vx) / dt - tr.ax) * ka; tr.ay += ((tr.vy - vy) / dt - tr.ay) * ka;
    const a = Math.hypot(tr.ax, tr.ay), m = a > HL.manAcc ? HL.manAcc / a : 1;
    tr.x = head.x; tr.y = head.y; tr.z = head.z; tv.x = tr.vx; tv.y = tr.vy; ta.x = tr.ax * m; ta.y = tr.ay * m;
    return tr;
  }
  P.halterStep = function (d     , dt        ) {
    const K = DR.kinds.halter, g = ground(this, d.x, d.y);
    /* shot (air-guard.ts droneFire leaves a quad it has hit 'LOST'), or its battery gone: it comes down where it is */
    if (d.state === 'LOST' || d.charge === 0 && d.state !== 'ON') {
      if (d.on != null) { const u = manOf(this, d.on); if (u && u.halter === d.id) u.halter = null; d.on = null; }
      d.charge = 0; S.droneForceFly(this, d, d, 0, dt, null); d.loud = .03;
      if (d.z <= g + .06) { d.state = 'DOWN'; d.quiet = true; if (d.hp !== 0) this.drones.stats[d.team].lost.crashed++; }
      return;
    }
    switch (d.state) {
      case 'CRUISE': {
        const to = d.watch || (d.watch = this.droneSearchPoint(d));
        tv.x = tv.y = ta.x = ta.y = 0;
        if (fly(this, d, to, K.speed, dt, d.agl, unheard(this, d)) < 6) d.watch = this.droneSearchPoint(d);
        if (this.time >= d.lookAt && d.z - g >= d.agl * HL.atHeight) {
          d.lookAt = this.time + HL.lookEvery;
          const u = d.spent ? null : this.halterPick(d);
          if (u) { d.targetId = u.id; d.tries = 0; d.state = 'STOOP'; }
        }
        if (this.time > d.until || d.spent) d.state = 'AWAY';
        break;
      }
      case 'STOOP': {
        const u = manOf(this, d.targetId);
        if (!fair(this, d, u)) { d.state = 'CRUISE'; d.targetId = null; break; }
        if (shadow(this, d, u, dt)) break;
        S.halterHead(this, u, head); const tr = track(d, dt);
        if (!d.tries && d.z - head.z > HL.drop.from) {
          /* over him at its height, going as he goes; there, it lets go */
          const left = fly(this, d, head, K.speed, dt, d.agl, unheard(this, d));
          if (left < HL.drop.over && Math.hypot(d.vx - tr.vx, d.vy - tr.vy) < 2) { d.state = 'LAND'; d.drop = true; d.landAt = this.time; if (E) E.emit(this, 'halter.dropped', { drone: d.id, man: u.id, from: d.z - head.z }); }
          break;
        }
        const a = u.angle || 0, p = { x: head.x - Math.cos(a) * HL.stoop.back, y: head.y - Math.sin(a) * HL.stoop.back }, z = head.z + HL.stoop.over;
        const left = S.droneForceFly(this, d, p, K.chase, dt, Math.max(z, ground(this, d.x, d.y) + 3), { tv, ta });
        if (left < HL.stoop.near && Math.abs(d.z - z) < 1.2) { d.state = 'LAND'; d.landAt = this.time; }
        break;
      }
      case 'LAND': {
        const u = manOf(this, d.targetId);
        if (!fair(this, d, u)) { d.state = 'CRUISE'; d.targetId = null; break; }
        if (shadow(this, d, u, dt)) break;
        S.halterHead(this, u, head);
        const tr = track(d, dt);
        /* how wide of his head it is: against where his head was when it was last where it is (he has moved a step
           since, and it has not yet) */
        const off = Math.hypot(d.x - (head.x - tr.vx * dt), d.y - (head.y - tr.vy * dt)), over = off < HL.grip.reach;
        /* down a funnel onto him: as high over his head as it is wide of it, so it is on his head as it comes over
           the middle of it, and pressing down once it is */
        const alt = off < HL.grip.centre ? head.z - .05 : head.z + ROT.foot + Math.min(.6, (off - HL.grip.centre) * HL.land.funnel);
        S.droneForceFly(this, d, head, HL.land.close, dt, alt, { surface: over ? head.z : undefined, face: a0(u), tv, ta, sink: d.drop ? HL.drop.sink : undefined,
          /* lying over to steer only while there is height to come upright in before it must stop itself */
          lie: d.drop && d.z - head.z > d.vz * d.vz / (2 * ROT.az) + HL.drop.upright });
        if (d.z - head.z > 6) d.landAt = this.time;
        const miss = Math.hypot(d.x - head.x, d.y - head.y), rel = Math.hypot(d.vx - tr.vx, d.vy - tr.vy, d.vz - tr.vz);
        if (d.z <= head.z + ROT.foot + .01 && miss <= HL.grip.reach) {
          if (rel <= HL.grip.speed) latch(this, d, u, rel, miss);
          else breakOff(this, d, 'struck him at ' + rel.toFixed(1) + ' m/s and was thrown off');
        } else if (d.z < head.z - .12 && miss < .4) breakOff(this, d, 'came down beside his head');
        else if (this.time - d.landAt > HL.land.most) breakOff(this, d, 'could not get over him');
        break;
      }
      case 'ON': {
        /* carried: where his head is, facing as he faces; the electronics and the clamp draw on what the flight left */
        const u = manOf(this, d.on);
        if (!u) { d.state = 'DOWN'; break; }
        S.halterHead(this, u, head); d.bare = !!head.bare;
        /* (for the drawing: flat, his crown is ahead of his eyes by his head's own half length, at half its lying height) */
        d.lie = u.posture === 'prone' && (!u.alive || u.incapacitated || this.time < (u.downUntil || 0)) ? { out: (S.headShape ? S.headShape.RA[0] : .1) + (head.bare ? 0 : .02), z: ground(this, u.x, u.y) + (head.bare ? HL.lying.bare : HL.lying.helmet) * .5 } : null;
        d.x = head.x; d.y = head.y; d.z = head.z + ROT.foot; d.heading = u.angle || 0;
        d.power = ROT.idle; d.charge = Math.max(0, d.charge - d.power * dt);
        if (u.dead) { leave(this, d, u, 'he is dead'); break; }
        install(this, d, u, dt);
        break;
      }
      case 'AWAY': {
        /* home, down, and off the field */
        const left = fly(this, d, d.home, K.speed, dt, d.agl);
        if (left < 8 || d.x < -40 || d.x > this.map.w + 40) d.state = 'GONE';
        break;
      }
      case 'HOLD': fly(this, d, d.watch || d, 3, dt, d.agl); break;
    }
    /* how hard its rotors are working, against the hover its hearing range is for: what the men's ears go by */
    d.loud = d.state === 'ON' ? 0 : clamp(d.thrust / ((ROT.m + (d.load || 0)) * 9.81), .03, 5);
  };
  const a0 = (u     ) => u.angle || 0;

  if (E) E.system({
    name: 'halter.fly', reads: ['drones', 'units', 'weather.wind', 'ground'], writes: ['drones', 'units.halter'],
    when: (sim     ) => HL.on === true && !!(sim.drones && sim.drones.list.length),
    run(sim     , dt        ) {
      for (const d of sim.drones.list) if (d.kind === 'halter' && d.state !== 'GONE' && d.state !== 'DOWN') sim.halterStep(d, dt);
    },
  });

  /* ---- the works send them ------------------------------------------------------------------------------------------ */
  /* WHO FLIES THEM. A side that is the Foundry (machines-era.ts: its faction is the machines) sends halters up from its
     own edge of the field, where its year has them (HL.field.years: not in year one; the setting `halters`, 0 to 3,
     sends them for any side 1 and sets how many, and 0 keeps them home). They go up together, a pack of as many as there are men to go for at one man in
     `perMan`, and so they come down together: every man in a section with a thing on his head inside the same second
     has nobody's hands to help him but men who have one on their own. Nothing times that; it is what leaving together
     and falling the same height comes to. Then the next pack, after `every`. */
  HL.field = { first: [40, 90], every: [110, 170], perMan: [0, 7, 5, 3], most: [0, 4, 6, 10], years: { one: 0, four: 2, nine: 3 }        };   // by the Foundry's year (machines-era.ts): none with the treaty frames, packs with its own, more with the Hounds
  function fieldLevel(sim     , team        ) {
    const st = Number(S.settings && S.settings.halters);
    if (st > 0 && team === 1) return clamp(Math.round(st), 0, 3);
    if (S.settings && S.settings.halters === 0) return 0;
    const era = S.foundryEra ? S.foundryEra(sim) : null, isF = sim.factionKey ? sim.factionKey(team) === 'machines' : false;
    if (!isF || !era) return 0;
    const y = HL.field.years[era.year]; return y != null ? y : 2;
  }
  if (E) E.system({
    name: 'halter.field', reads: ['units', 'drones'], writes: ['drones'], every: 5,
    when: (sim     ) => HL.on === true && !!sim.drones && !sim.result,
    run(sim     ) {
      const D = sim.drones, F = HL.field;
      if (!D.halterNext) { D.halterNext = [0, 1].map((t) => fieldLevel(sim, t) ? F.first[0] + D.rng() * (F.first[1] - F.first[0]) : 1e12); }
      for (const team of [0, 1]) {
        if (sim.time < D.halterNext[team]) continue;
        const L = fieldLevel(sim, team); if (!L) { D.halterNext[team] = 1e12; continue; }
        D.halterNext[team] = sim.time + F.every[0] + D.rng() * (F.every[1] - F.every[0]);
        let men = 0, sx = 0, sy = 0;
        for (const u of sim.units) if (u.team !== team && u.alive && !u.vehicle && !u.mech && !u.zombie && u.halter == null && !u.haltered) { men++; sx += u.x; sy += u.y; }
        const up = D.list.filter((d     ) => d.kind === 'halter' && d.team === team && d.state !== 'DOWN' && d.state !== 'GONE' && d.state !== 'ON').length;
        const n = Math.min(F.most[L] - up, Math.ceil(men / F.perMan[L])); if (n <= 0 || !men) continue;
        const edge = team ? sim.map.w - 20 : 20;
        for (let i = 0; i < n; i++) {
          const d = sim.halterLaunch(team, { x: edge, y: clamp(sy / men + (i - (n - 1) / 2) * 14, 20, sim.map.h - 20) });
          d.z = ground(sim, d.x, d.y) + .04; d.watch = { x: sx / men + (i - (n - 1) / 2) * 6, y: sy / men };
        }
        if (E) E.emit(sim, 'halter.pack', { team, n });
        sim.log?.('FOUNDRY', n + ' halter' + (n > 1 ? 's' : '') + ' up.');
      }
    },
  });

  /* ---- hands on it ---------------------------------------------------------------------------------------------- */
  /* WHAT A MAN CAN DO ABOUT IT is what his hands can do, in the time there is.
     HIS OWN. From the moment it is on him until its arm is at his neck (the grip and the stilling: 2.2 seconds) he is
     himself. He starts when he has taken in what has happened (quicker for a man of quick wits and steady nerve,
     talent.ts, and quicker again the second time), his hands are on it a reach and a grasp later, and then he heaves,
     again and again: both arms over his own head, which is the worst a man pulls from, against what its legs hold with.
     That hold is shut in a second and a bit: on a bare skull a grip, under a helmet's rim a hook, and neither is one a
     man breaks over his own head (the figures below). What a man in a helmet has is the helmet: when clawing at it has
     done nothing he goes for his chin strap, and helmet and halter come off him together with nothing holding them but
     whatever arms it has into him by then. A fastened strap takes longer to undo than there is; a strap left hanging
     takes no time, and a quick man with his strap hanging has his helmet and the halter off before its arm is in him.
     It also leaves him bare-headed under a machine that has not finished, and a bare head is the best head it can have.
     A MATE'S. A man near enough to see it happen, who is not being shot at, goes to him (the battle's errand) and
     heaves from above him with his legs under him, which is the best a man pulls from. Before it has begun seating,
     that frees him, dazed. Once it is seating, what comes out comes out of his head: how bad that is goes by how far in
     it had got, set against his heart like the install's own cost. The mate does not know which it will be.
     A mate with a helmet to deal with does the same: the strap first, then the heave.
     OFF, it is in a man's hands for as long as it takes it to let go and get its rotors up (letGo). A man who is on it
     quicker than that (his own reaction again) dashes it on the ground and it is finished; from anyone slower it is
     flying again, and if it had not begun seating it has everything it came with, and comes back. */
  HL.hands = {
    react: [.35, 1.0], again: .5,                  // s before he acts, quick wits and nerve to slow; the share of that the next time
    reach: .6, heave: .8,                          // s for hands from a rifle to his own head and a grasp; s a heave
    pull: [180, 420], own: .7, mate: 1.15,         // N two arms pull, weak man to strong (EST); the share of it over his own head; a mate's, standing over him
    hold: { closing: 50, bare: 300, rim: 520, arm: 70 }, // N its legs hold with: while they close, shut on a skull, hooked under a rim; each arm into him (EST)
    claw: 2, unbuckle: { own: 1.5, mate: 2.3 },    // heaves before he thinks of his strap; s to have a fastened strap undone, his own blind, a mate's on another man
    letGo: .6,                                     // s it is in a man's hands before it is out of them
    see: 20, calm: .5,                             // m a mate sees it from and goes; the suppression over which he does not
    torn: { base: .2, seated: .9 },                // what tearing it out costs him: at the least, and when it was fully in
    dazed: 8,                                      // s a freed man is good for nothing
  };
  /* An errand to a man: the battle's own (ai-soldier.ts errand), with the route to him. */
  function goTo(sim     , v     , to     , secs        , why        , mark     ) {
    const p = sim.standable ? sim.standable({ x: to.x, y: to.y }) : { x: to.x, y: to.y };
    v.path = sim.pathTo ? sim.pathTo(v, p) : []; v.goal = { x: p.x, y: p.y };
    v.errand = Object.assign({ until: sim.time + secs, at: { x: to.x, y: to.y }, why, routeAt: sim.time + 2 }, mark); v.intent = why;
  }
  const attr = (sim     , u     ) => { const T = sim.talentOf ? sim.talentOf(u) : null; return T && T.attr || {}; };
  const reactOf = (sim     , u     ) => { const A = attr(sim, u), q = ((A.wits != null ? A.wits : .5) + (A.nerve != null ? A.nerve : .5)) / 2; return lerp(HL.hands.react[1], HL.hands.react[0], q); };
  const pullOf = (sim     , u     ) => { const A = attr(sim, u); return lerp(HL.hands.pull[0], HL.hands.pull[1], A.strength != null ? A.strength : .5); };
  /* What holds it on him now: its legs (not, where his helmet is coming off with it), and each arm it has into him. */
  function holdOf(I     , helmetToo          ) {
    const Hd = HL.hands.hold, N = HL.install, full = I.underRim ? Hd.rim : Hd.bare, n = I.sites ? I.sites.length : 0;
    const legs = helmetToo ? 0 : I.phase === 'GRIP' ? lerp(Hd.closing, full, I.t / N.grip) : full;
    const arms = (I.held ? 1 : 0) + (I.phase === 'SEAT' ? n * clamp(I.t / (N.seat * (1 + N.seatMore * (n - 1))), 0, 1) : I.phase === 'TAKE' || I.phase === 'DONE' ? n : 0);
    return legs + arms * Hd.arm;
  }
  /* It comes off him in somebody's hands. */
  function tornOff(sim     , d     , u     , by     , force        , hold        , helmetToo          , shot          ) {
    const I = d.inst, N = HL.install, G = HL.hands, St = stats(sim), mine = by === u && !shot, seating = I.phase === 'SEAT' || I.phase === 'TAKE' || I.phase === 'DONE';
    if (shot) St.shot++; else St.tornOff++;
    let what = 'freed';
    if (seating && u.alive) {
      const Hh = sim.heartOf ? sim.heartOf(u) : null, deep = !(I.sites || []).some((k        ) => HL.sites[k].worth >= .3);
      const far = I.phase === 'SEAT' ? I.t / (N.seat * (1 + N.seatMore * (I.sites.length - 1))) : 1;
      const cost = G.torn.base + far * G.torn.seated + (deep ? N.cost.deep : 0), stands = N.heart.base + (Hh ? Hh.fitness : .6) * N.heart.fit - Math.max(0, (Hh ? Hh.age : 25) - N.heart.ageFrom) * N.heart.age;
      if (u.turned && u.turned.why === 'halter') { what = 'the link cut'; sim.incapacitate(u, cost > stands + N.heart.dead, 'the halter torn off him'); }
      else if (cost > stands) { what = cost > stands + N.heart.dead ? 'killed by it coming out' : 'hurt by it coming out'; I.held = false; sim.incapacitate(u, cost > stands + N.heart.dead, 'a halter torn out of him'); }
    }
    if (what === 'freed') { I.held = false; u.downUntil = Math.min(u.downUntil || 0, sim.time + .4); if (!mine) u.stunUntil = Math.max(u.stunUntil || 0, sim.time + G.dazed); }
    if (u.haltered) { u.haltered.outcome = mine ? 'tore it off' : what === 'freed' ? shot ? 'shot off him' : 'freed by a mate' : what; u.haltered.phase = 'OFF'; }
    if (u.halter === d.id) u.halter = null;
    /* (7.331) off him, he is not the works' to collect: his own side's casualty again, or his own man */
    if (u.wanted === d.team) { u.wanted = null; if (u.custody === d.team && !u.pw) u.custody = null; }
    if (helmetToo) { u.helmetLost = { x: u.x + Math.cos((by.angle || 0) + 1.2) * 1.5, y: u.y + Math.sin((by.angle || 0) + 1.2) * 1.5, at: sim.time, by: by.id }; u.headgear = 'none'; u.helm = { off: true, t: sim.time, told: true }; u._helmetC = null; St.helmets++; }
    d.on = null; d.quiet = false; d.inst = null; d.targetId = null;
    const smashed = !!shot || reactOf(sim, by) < G.letGo;
    if (E) E.emit(sim, 'halter.torn', { drone: d.id, man: u.id, by: by.id, what, smashed, force, hold });
    if (shot) sim.log?.('FOUNDRY', 'A round has killed the halter on ' + nameOf(sim, u) + '\'s head.' + (what !== 'freed' ? ' ' + nameOf(sim, u) + ': ' + what + '.' : ''));
    else sim.log?.('FOUNDRY', nameOf(sim, by) + (mine ? ' has torn the halter off his own head' : ' has the halter off ' + nameOf(sim, u)) + (helmetToo ? ', helmet and all,' : '') + (smashed ? ' and broken it.' : '; it is flying again.') + (what !== 'freed' ? ' ' + nameOf(sim, u) + ': ' + what + '.' : ''));
    if (smashed) { d.state = 'DOWN'; d.hp = 0; d.z = ground(sim, d.x, d.y) + .05; d.downAt = sim.time; sim.drones.stats[d.team].lost.smashed = (sim.drones.stats[d.team].lost.smashed || 0) + 1; return; }
    /* out of his hands: thrown a little way, its rotors up again */
    const a = (by.angle || 0) + 1.2;
    d.vx = Math.cos(a) * 3; d.vy = Math.sin(a) * 3; d.vz = 2; d.thrust = (ROT.m + (d.load || 0)) * 9.81; d.tries++; d.lead = null; d.drop = false; d.wary = (d.wary || 0) + 1;
    if (seating) { d.spent = true; d.state = 'AWAY'; d.left = 'torn off'; } else d.state = 'CRUISE';
    if (d.crippled) d.state = 'LOST';
  }
  if (E) E.system({
    name: 'halter.hands', reads: ['drones', 'units'], writes: ['drones', 'units'], every: .1,
    when: (sim     ) => HL.on === true && !!(sim.drones && sim.drones.halters),
    run(sim     ) { sim.halterHands(); },
  });
  P.halterHands = function () {
    {
      const sim = this, G = HL.hands;
      for (const d of sim.drones.list) {
        if (d.kind !== 'halter' || d.state !== 'ON' || !d.inst) continue;
        const I = d.inst, u = manOf(sim, d.on); if (!u || !u.alive && !I.held) continue;
        if (I.underRim == null) I.underRim = !!(S.helmetOf && S.helmetOf(u, sim));
        /* his own hands, while he is himself */
        if (!I.held && u.alive && I.phase !== 'DONE' && I.phase !== 'LIFT') {
          if (I.ownAt == null) { I.ownAt = I.since + reactOf(sim, u) * (u.haltered && u.haltered.times > 1 ? G.again : 1) + G.reach; I.heaves = 0; }
          if (sim.time >= I.ownAt) {
            if (I.unbuckling) I.unbuckled = true;
            u.reactionUntil = Math.max(u.reactionUntil || 0, sim.time + G.heave); u.path = []; u.intent = 'Tearing at the halter on his head';
            I.ownAt = sim.time + G.heave; I.heaves++;
            const F = pullOf(sim, u) * G.own, Hd = holdOf(I, I.unbuckled); I.ownForce = F; I.ownHold = Hd;
            if (F > Hd) { tornOff(sim, d, u, u, F, Hd, I.unbuckled); continue; }
            /* clawing has done nothing: his strap */
            if (I.underRim && !I.unbuckled && !I.unbuckling && I.heaves >= G.claw) {
              const H = S.helmetOf ? S.helmetOf(u, sim) : null, T0 = H && H.chin === 'hang' ? 0 : G.unbuckle.own;
              I.unbuckling = true; I.ownAt = sim.time + T0; u.reactionUntil = Math.max(u.reactionUntil || 0, I.ownAt); u.intent = 'Getting his helmet off, the halter on it';
            }
          }
        }
        /* a mate's */
        if (I.phase === 'DONE' && !(I.outcome === 'dud')) continue;
        let v = I.helper != null ? manOf(sim, I.helper) : null;
        if (v && (!v.alive || v.team !== (u.turned ? u.turned.from : u.team) || v.halter != null || (v.suppression || 0) > G.calm + .3)) { v = null; I.helper = null; }
        if (!v) {
          let bd = G.see;
          for (const m of sim.units) {
            if (m === u || !m.alive || m.team !== u.team || m.vehicle || m.mounted || m.mech || m.halter != null || m.broken || m.pw || (m.suppression || 0) > G.calm) continue;
            if (sim.time < (m.downUntil || 0)) continue;
            const h = Math.hypot(m.x - u.x, m.y - u.y); if (h >= bd || sim.sight && !sim.sight(m, u)) continue;
            bd = h; v = m;
          }
          if (!v) continue;
          I.helper = v.id; I.helpAt = sim.time + reactOf(sim, v);
        }
        if (sim.time < I.helpAt) continue;
        const h = Math.hypot(v.x - u.x, v.y - u.y);
        if (h > 1.3) {
          /* (7.331: with his route. The errand was given with none, and a man on an errand with no route stands where
             he is, ai-soldier.ts errand: no mate further off than arm's reach ever came.) */
          if (!v.errand || v.errand.halter !== d.id || !v.path.length && sim.time >= (v.errand.routeAt || 0)) goTo(sim, v, u, 25, 'Getting the halter off ' + nameOf(sim, u), { halter: d.id, air: true });
          continue;
        }
        if (I.mateAt == null) {
          const H = I.underRim && !I.unbuckled && S.helmetOf ? S.helmetOf(u, sim) : null;
          I.mateAt = sim.time + G.reach + (H ? H.chin === 'hang' ? 0 : G.unbuckle.mate : 0); I.mateStrap = !!H;
          v.reactionUntil = Math.max(v.reactionUntil || 0, I.mateAt); v.intent = H ? 'Getting ' + nameOf(sim, u) + '\'s helmet off, the halter on it' : 'Heaving the halter off ' + nameOf(sim, u);
        }
        if (sim.time < I.mateAt) continue;
        if (I.mateStrap) I.unbuckled = true;
        v.reactionUntil = Math.max(v.reactionUntil || 0, sim.time + G.heave); v.intent = 'Heaving the halter off ' + nameOf(sim, u);
        I.mateAt = sim.time + G.heave;
        const F = pullOf(sim, v) * G.mate, Hd = holdOf(I, I.unbuckled); I.mateForce = F; I.mateHold = Hd;
        if (F > Hd) { if (v.errand && v.errand.halter === d.id) v.errand = null; tornOff(sim, d, u, v, F, Hd, I.unbuckled); }
      }
    }
  };

  /* ---- a round meets it (Shot at 7.331) --------------------------------------------------------------------------- */
  /* ITS BODY, TO A ROUND. Until this edition nothing fired at a halter at all: the drill that fires at the other drones
     (air-guard.ts droneFire) had no rule for it, and what that drill does to the others is a chance by weapon, not a
     round. A halter is now a thing the battle's rounds meet, as they meet an aircraft's parts (airframe.ts) or a dog
     (life.ts): each stretch a round flies is asked for what it crosses, in the halter's own frame (its nose where it
     heads, its top along its thrust, so it is struck as it leans), at the place it will be when the round is there (the
     rounds are flown before it is in a step: it has its velocity times that share of the step still to go).
       a duct   a ring of 95 mm about each rotor, 60 mm deep. A round through one takes the rotor in it: in the air it
                cannot hold itself up on three and falls; sitting on a man's head with its rotors stopped it goes on
                with what it is doing, and falls when it lets go of him.
       the spine  the battery and the controller between the ducts. A round through it kills it, wherever it is. On a
                man's head that is the same as its being torn off him and broken (above): before it has begun seating
                he is free; after, what was in his head comes out of it.
       between them: air. Most of a level halter seen from the side is duct; seen from below, a third of its square is
                nothing. A round through that goes on.
     The round pays a little for what it went through (EST, on the battle's own scale of a round's energy) and flies on,
     into the head under it if that is where it was going. */
  HL.body = { duct: { at: [[.115, .115], [.115, -.115], [-.115, .115], [-.115, -.115]], R: .095, z: [0, .06], cost: 1 }, spine: { x: .09, y: .04, z: [-.035, .04], cost: 12 }, reach: .3 };
  const baseRounds = P.updateProjectiles;
  if (baseRounds) P.updateProjectiles = function (dt        ) {
    this._hlRounds = (this._hlRounds || 0) + 1; this._hlDt = dt;
    try { return baseRounds.apply(this, arguments       ); } finally { this._hlRounds--; }
  };
  const asked = (sim     , a     , b     ) => !!(sim._hlRounds && HL.on === true && sim.drones && sim.drones.halters && a.z != null && b.z != null);
  const body = (d     ) => d.kind === 'halter' && d.state !== 'GONE' && d.state !== 'DOWN';
  const at = { x: 0, y: 0, z: 0, t: 0 };
  /* Where it is when the round is nearest it on this stretch, or null when the stretch passes it by. */
  function passes(sim     , d     , a     , b     ) {
    const on = d.state === 'ON', vx = on ? 0 : d.vx || 0, vy = on ? 0 : d.vy || 0, vz = on ? 0 : d.vz || 0, dt = sim._hlDt || 0;
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l2 = dx * dx + dy * dy + dz * dz || 1;
    let t = 0; at.x = d.x; at.y = d.y; at.z = d.z;
    for (let i = 0; i < 2; i++) {
      t = clamp(((at.x - a.x) * dx + (at.y - a.y) * dy + (at.z - a.z) * dz) / l2, 0, 1);
      at.x = d.x + vx * t * dt; at.y = d.y + vy * t * dt; at.z = d.z + vz * t * dt;
    }
    const px = a.x + dx * t - at.x, py = a.y + dy * t - at.y, pz = a.z + dz * t - at.z;
    at.t = t;
    return px * px + py * py + pz * pz > HL.body.reach * HL.body.reach ? null : at;
  }
  /* The stretch in its frame, and the parts it crosses: [{part, t}], t the share of the stretch at which it is struck. */
  S.halterCrossed = function (d     , c     , a     , b     ) {
    const B = HL.body, on = d.state === 'ON';
    let nx = on ? 0 : d.nx || 0, ny = on ? 0 : d.ny || 0, nz = on ? 1 : d.nz != null ? d.nz : 1; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    const h = d.heading || 0, c0 = Math.cos(h), s0 = Math.sin(h), q = c0 * nx + s0 * ny;
    let fx = c0 - nx * q, fy = s0 - ny * q, fz = -nz * q; const fl = Math.hypot(fx, fy, fz) || 1; fx /= fl; fy /= fl; fz /= fl;
    const lx = ny * fz - nz * fy, ly = nz * fx - nx * fz, lz = nx * fy - ny * fx;
    const loc = (p     ) => { const x = p.x - c.x, y = p.y - c.y, z = p.z - c.z; return [x * fx + y * fy + z * fz, x * lx + y * ly + z * lz, x * nx + y * ny + z * nz]; };
    const A = loc(a), Bl = loc(b), D = [Bl[0] - A[0], Bl[1] - A[1], Bl[2] - A[2]], out        = [];
    /* between two faces along one axis: the stretch's share inside them, narrowed */
    const slab = (i        , lo        , hi        , r          ) => {
      if (Math.abs(D[i]) < 1e-12) return A[i] >= lo && A[i] <= hi;
      let t1 = (lo - A[i]) / D[i], t2 = (hi - A[i]) / D[i]; if (t1 > t2) { const w = t1; t1 = t2; t2 = w; }
      r[0] = Math.max(r[0], t1); r[1] = Math.min(r[1], t2); return r[0] <= r[1];
    };
    B.duct.at.forEach((p          , i        ) => {
      const r = [0, 1]; if (!slab(2, B.duct.z[0], B.duct.z[1], r)) return;
      /* inside the ring's depth from r[0] to r[1]: where in that it first comes within the ring's radius of its axis */
      const ox = A[0] - p[0], oy = A[1] - p[1], qa = D[0] * D[0] + D[1] * D[1], qb = 2 * (ox * D[0] + oy * D[1]), qc = ox * ox + oy * oy - B.duct.R * B.duct.R;
      let t = r[0];
      if (qa * t * t + qb * t + qc > 0) {
        const disc = qb * qb - 4 * qa * qc; if (qa < 1e-12 || disc < 0) return;
        t = (-qb - Math.sqrt(disc)) / (2 * qa); if (t < r[0] || t > r[1]) return;
      }
      out.push({ part: 'duct' + i, t });
    });
    const r = [0, 1];
    if (slab(0, -B.spine.x, B.spine.x, r) && slab(1, -B.spine.y, B.spine.y, r) && slab(2, B.spine.z[0], B.spine.z[1], r)) out.push({ part: 'spine', t: r[0] });
    return out;
  };
  const baseCands = P.collisionCandidates;
  if (baseCands) {
    P.collisionCandidates = function (a     , b     ) {
      const out = baseCands.call(this, a, b);
      if (!asked(this, a, b)) return out;
      for (const d of this.drones.list) {
        if (!body(d)) continue;
        const c = passes(this, d, a, b); if (!c) continue;
        for (const k of S.halterCrossed(d, c, a, b)) {
          /* a small mark where it is struck (its height over the ground there, which the round loop adds back) */
          const x = a.x + (b.x - a.x) * k.t, y = a.y + (b.y - a.y) * k.t, z = a.z + (b.z - a.z) * k.t;
          out.push({ id: 'hl:' + d.id + ':' + k.part, x, y, z: z - (this.heightAt ? this.heightAt(x, y) : 0) - .03, w: .06, d: .06, h: .06, material: 'alloy', hp: 1e9, rotorMark: true, halterMark: true, halter: d, part: k.part });
        }
      }
      return out;
    };
    (P.collisionCandidates       ).inner = baseCands;
    (P.collisionCandidates       ).quiet = function (           a     , b     )          {
      if (!asked(this, a, b)) return true;
      for (const d of this.drones.list) if (body(d) && passes(this, d, a, b)) return false;
      return true;
    };
  }
  /* What a round does to the part it has gone through. */
  function struck(sim     , d     , part        , p     ) {
    const St = stats(sim), by = typeof p.owner === 'number' && sim.unitById ? sim.unitById(p.owner) : null, u = d.on != null ? manOf(sim, d.on) : null;
    St.struck++; d.hits = (d.hits || 0) + 1;
    if (E) E.emit(sim, 'halter.struck', { drone: d.id, part, by: by ? by.id : null, on: d.on });
    if (d.hp === 0 || d.state === 'LOST') return;
    if (part !== 'spine') {
      d.crippled = true; d.rotorsOut = (d.rotorsOut || 0) + 1;
      if (d.state === 'ON') { sim.log?.('FOUNDRY', 'A round has taken a rotor off the halter on ' + nameOf(sim, u) + '. It will not fly again.'); return; }
    }
    if (by) { d.downBy = by.id; sim.drones.stats[by.team].shotDown++; }
    sim.drones.stats[d.team].lost.shot++;
    if (d.state === 'ON' && u) { tornOff(sim, d, u, by || u, 0, 0, false, true); return; }
    d.state = 'LOST'; d.hp = 0; St.shot++;
    sim.log?.('FOUNDRY', (by ? nameOf(sim, by) + ' has shot a halter' : 'A halter is shot') + ' out of the air' + (part === 'spine' ? '.' : ': a rotor gone.'));
  }
  const baseRes = P.materialResistance;
  if (baseRes) P.materialResistance = function (o     , p     ) {
    if (!(o && o.halterMark)) return baseRes.apply(this, arguments       );
    const cost = o.part === 'spine' ? HL.body.spine.cost : HL.body.duct.cost;
    /* (a round that is only a question, a man asking whether a shot would carry, is told the cost and does nothing) */
    if (p && p.ignored instanceof Set) struck(this, o.halter, o.part, p);
    return cost;
  };

  /* WHO FIRES AT IT, AND HOW. A man fires at a halter he knows is there: he has heard it (the drill's own hearing,
     air-guard.ts droneHeard: from its height it is silent until the last second) or it is in front of him and he has a
     line to it. He takes in what it is first (his reaction, as for the thing on his own head), and then he fires at it
     as he fires at anything in the air (rotors.ts: the battle's own shot, laid at where he judges it will be when the
     round is there; how wrong that judgement is goes by his marksmanship). The round is the battle's round. Nothing here
     says whether it hits: a thing 0.4 m across falling at 27 m/s, or jinking with a running man, is met by the round or
     it is not. In a fight of his own he fires only at one coming for him or for a man within `near` of him. He does not
     fire at one that is on a head (air-guard.ts), and the battle's own rule keeps his round off a mate in his line
     (line-of-fire.ts), which is most of the last metre of its fall. */
  HL.fire = { range: 45, low: 40, near: 15, view: 1.1, lead: [.6, .15], none: [.35, .02] };
  if (S.soldierShape && S.soldierShape.fields) S.soldierShape.fields.push('_hlKnow');
  const eyeF = { x: 0, y: 0, z: 0 };
  P.halterShootAt = function (u     , d     ) {
    const F = HL.fire, spec = this.weaponSpec ? this.weaponSpec(u) : null, speed = spec && spec.speed || 800;
    const ms = this.skill ? this.skill(u, 'marksmanship') : .5, ev = clamp((ms - .3) / .6, 0, 1);
    const far = Math.hypot(d.x - u.x, d.y - u.y, d.z - (this.heightAt ? this.heightAt(u.x, u.y) : 0) - 1.4), tof = far / speed;
    /* his lead: the share of the true one he lays off, judged again twice a second (rotors.ts's way) */
    const hash = ((u.id * 2654435761) ^ Math.floor(this.time * 2) ^ (d.id * 40503)) >>> 0;
    const leads = (hash % 1000) / 1000 >= lerp(F.none[0], F.none[1], ev), k = leads ? 1 + (((hash >>> 10) % 1000) / 1000 - .5) * 2 * lerp(F.lead[0], F.lead[1], ev) : 0;
    const aim      = { x: d.x + (d.vx || 0) * tof * k, y: d.y + (d.vy || 0) * tof * k, aimZ: d.z + (d.vz || 0) * tof * k, rotor: 'hl' + d.id, id: 'air:hl' + d.id };
    u.intent = 'Firing at the halter';
    /* He stops to do it and keeps his weapon on it, as on a jet's pass (rotors.ts jetUntil: his own fight's shots wait,
       and the section's air drill is not a marginal shot to be held, experience.ts): a man walking on with his trunk
       along his route never brought his rifle round to it at all. */
    if (!u.errand || u.errand.halterFire) u.errand = { until: this.time + 1.5, at: { x: u.x, y: u.y }, why: 'Firing at the halter', stay: true, air: true, halterFire: true };
    u.path = []; u.jetUntil = this.time + 1.2;
    const n0 = this.stats ? this.stats.shots : 0, was = u.fireOrder; u.fireOrder = 'air';
    try { this.shoot(u, aim); } finally { u.fireOrder = was; }
    if (this.stats && this.stats.shots > n0) { const St = stats(this); St.firedAt = (St.firedAt || 0) + this.stats.shots - n0; }
  };
  if (E) E.system({
    name: 'halter.shotAt', reads: ['drones', 'units'], writes: ['units', 'projectiles'], every: .1,
    when: (sim     ) => HL.on === true && !!(sim.drones && sim.drones.halters),
    run(sim     ) {
      const F = HL.fire;
      for (const d of sim.drones.list) {
        if (!body(d) || d.state === 'ON' || d.state === 'LOST' || d.z - ground(sim, d.x, d.y) > F.low) continue;
        const tm = manOf(sim, d.targetId);
        for (const u of sim.units) {
          if (!u.alive || u.team === d.team || u.dead || u.incapacitated || u.vehicle || u.mounted || u.mech || u.zombie || u.pw || u.editorRemoved || u.surrendered || u.broken || u.halter != null) continue;
          if (Math.abs(u.x - d.x) > F.range || Math.abs(u.y - d.y) > F.range) continue;
          if ((u.rounds || 0) <= 0 || u.cooldown > 0 || sim.time < (u.reactionUntil || 0) || sim.time < (u.downUntil || 0) || u.manual || u.roe === 'hold') continue;
          const g = ground(sim, u.x, u.y), far = Math.hypot(d.x - u.x, d.y - u.y, d.z - g - 1.4); if (far > F.range) continue;
          const w = sim.ensureWeapon ? sim.ensureWeapon(u) : null; if (w && w.range && far > w.range) continue;
          sim.eyeAt(u, eyeF);
          const line = !sim.rotorLine || sim.rotorLine(eyeF, d);
          let K = u._hlKnow; if (!K || K.id !== d.id) K = null;
          if (!K) {
            let off = Math.abs(Math.atan2(d.y - u.y, d.x - u.x) - (u.angle || 0)) % (2 * Math.PI); if (off > Math.PI) off = 2 * Math.PI - off;
            if (!(sim.droneHeard && sim.droneHeard(u, d)) && !(line && off < F.view)) continue;
            K = u._hlKnow = { id: d.id, at: sim.time, from: sim.time + reactOf(sim, u) };
          }
          if (sim.time < K.from || !line) continue;
          if (sim.inGroundFight && sim.inGroundFight(u) && !(tm && (tm === u || Math.hypot(tm.x - u.x, tm.y - u.y) < F.near))) continue;
          sim.halterShootAt(u, d);
        }
      }
    },
  });

  /* IS HE STILL OURS. A man who was of your side a moment ago is not an enemy to your eye because a record says so: he
     is a mate getting up. He is an enemy once he has shown it (he has fired since he turned), the sound of that has
     reached you, and you have got past what it is to see it: a moment that is longer for a man of less composure and of
     more feeling for his mates (people.ts traits), and longer again for the men of his own section. Until then your eye
     does not give him to your rifle (perceive's list, which is what a man fires from). He has no such moment. */
  /* WHAT THEY LEARN. The first time, nobody knows what the thing on his head means. A man who has seen one of his own
     fire on them with it on knows, and shouts it ("He's turned!"), and every man who hears that knows: after which a
     man with a halter on his head is known for what he is as soon as he is seen within `see` (a thing 0.4 m across on
     a head), fired or not. So the works' trick below works best once. Knowing costs: a man who has just seen a mate
     for an enemy carries it (people.ts stress), more the more feeling he has for his mates, more again for his own
     section's man. And a man the turned man has just called by his name takes `named` longer to see him for it. */
  HL.ours = { react: .4, composure: 1.2, empathy: 2.5, ownSection: 1.5, see: 60, named: 1.5, namedFor: 6, grief: .1 };
  S.turnedKnown = function (sim     , viewer     , v     ) {
    const T = v.turned; if (!T || T.from !== viewer.team) return true;
    const O = HL.ours, far = Math.hypot(viewer.x - v.x, viewer.y - v.y);
    let since = T.shownAt != null ? T.shownAt + far / 343 : null;
    if (viewer.knowsTurned != null && v.halter != null && far < O.see) { const k = Math.max(T.at, viewer.knowsTurned); since = since == null ? k : Math.min(since, k); }
    if (since == null) return false;
    const p = sim.ensurePerson ? sim.ensurePerson(viewer) : null, tr = p && p.traits || {};
    const wait = (O.react + (1 - (tr.composure != null ? tr.composure : .5)) * O.composure + (tr.empathy != null ? tr.empathy : .5) * O.empathy) * (T.squad === viewer.squad ? O.ownSection : 1) +
      (T.calledTo === viewer.id && sim.time - T.calledAt < O.namedFor ? O.named : 0);
    return sim.time >= since + wait;
  };
  if (Array.isArray(S.battleShape)) S.battleShape.push('turnedMen', 'turnedCalls', '_turnedNets', '_turnedRecs');
  if (S.soldierShape && S.soldierShape.fields) S.soldierShape.fields.push('knowsTurned', '_turnedCallAt', '_turnedHow', '_turnedNet');
  const basePerceive = P.perceive;
  P.perceive = function (u     ) {
    basePerceive.call(this, u);
    /* (Its voice 7.333) a man the viewer's own side has a halter on is not among what he sees to fire at (below) */
    if (u.seen && u.seen.length && this.drones && this.drones.halterStats && u.seen.some((id     ) => id !== 'tank' && S.halterOwn(this, u, this.unitById(id))))
      u.seen = u.seen.filter((id     ) => id === 'tank' || !S.halterOwn(this, u, this.unitById(id)));
    if (!this.turnedMen || !u.seen || !u.seen.length) return;
    let cut = false;
    for (const id of u.seen) {
      const v = typeof id === 'string' && id === 'tank' ? null : this.unitById(id); if (!v || !v.turned || v.turned.from !== u.team) continue;
      if (!S.turnedKnown(this, u, v)) { cut = true; continue; }
      const T = v.turned, K = T.knownBy || (T.knownBy = {}); if (K[u.id]) continue;
      /* the moment he knows */
      K[u.id] = this.time; if (u.knowsTurned == null) { u.knowsTurned = this.time; u._turnedHow = 'eye'; }
      const p = this.ensurePerson ? this.ensurePerson(u) : null;
      if (p) p.stress = clamp((p.stress || 0) + HL.ours.grief * (.5 + (p.traits && p.traits.empathy != null ? p.traits.empathy : .5)) * (T.squad === u.squad ? HL.ours.ownSection : 1), 0, 1);
      if (this.cqbCall && this.time - (u._turnedCallAt ?? -99) > 10) { u._turnedCallAt = this.time; if (this.cqbCall(u, 'He\'s turned!', { effort: 'shouted' }) && this.turnedCalls == null) this.turnedCalls = this.time; }
    }
    if (cut) u.seen = u.seen.filter((id     ) => { const v = id === 'tank' ? null : this.unitById(id); return !(v && v.turned && v.turned.from === u.team && !S.turnedKnown(this, u, v)); });
  };
  /* ON THE NET (Shot at 7.331). A shout reaches the men in earshot. What a section has learnt reaches the rest of the
     company only if somebody puts it on the radio, and only to the men whose sets take it in (radio-net.ts: the battle's
     own sets, ranges, ground and jamming; comms.ts transmit: the net's precedence and air time; hands.ts: the handset
     in a hand that is free for it). So:
       his section's net   the first man of a section who knows and carries a set on it says it there, once. The men
                           of that section whose sets are on it hear it: every man, in an army that issues each a
                           personal radio; its leader, his second and a scout in one that does not.
       the command net     a section leader who knows says it to all stations, once a net; the other leaders and the
                           platoon commander hear it, if their sets do.
       by mouth again      a man who has it from the radio tells the men round him, raised, not shouted: they have it
                           if they hear him (cqb-calls.ts).
     A flash on each net, as a threat inside the section is. Nothing reaches a man with no set whom nobody tells. */
  HL.net = { on: true, retry: 2, stats: { sent: 0, heard: 0, told: 0 } };
  function hearsNet(sim     , rec     , u     ) {
    const X = S.radioNetParts;
    if (sim.radioNetHears && sim.radioNetOn && sim.radioNetOn() && X) {
      for (const n of ['prr', 'vhf']) { const end = X.endOf(sim, u, n); if (!end) continue; const h = sim.radioNetHears(rec, end); if (h && h.heard) return true; }
      return false;
    }
    /* (the radio model off: a set on that net, the old rule) */
    if (u.radio !== true) return false;
    if (rec.net === 'SQUAD:' + u.squad) return true;
    const CN = sim.commandNet, pl = CN && CN.platoons.find((q     ) => 'COMMAND:' + q.id === rec.net);
    return !!pl && (pl.leader === u.id || pl.squads.some((k     ) => CN.squads[k] && CN.squads[k].leader === u.id));
  }
  /* Has he a set that speaks on a section's net (a personal radio, where his army issues them) or the command net? */
  function setOn(sim     , u     , command         ) {
    const X = S.radioNetParts;
    if (sim.radioNetOn && sim.radioNetOn() && X) return !!X.endOf(sim, u, command ? 'vhf' : 'prr') || !command && !!X.endOf(sim, u, 'vhf');
    return u.radio === true;
  }
  function netTurned(sim     ) {
    const N = HL.net, CN = sim.commandNet;
    if (N.on !== true || !sim.transmit || !Array.isArray(sim.radioLog) || !CN) return;
    const nets = sim._turnedNets || (sim._turnedNets = {}), recs = sim._turnedRecs || (sim._turnedRecs = []);
    for (const u of sim.units) {
      if (u.knowsTurned == null || !u.alive || u.incapacitated || u.vehicle || u.mounted || u.turned || u.halter != null || u.broken || u.pw) continue;
      const T = u._turnedNet || (u._turnedNet = { next: 0 }); if (sim.time < T.next) continue;
      const node = CN.squads[u.squad], pl = node ? CN.platoons.find((q     ) => q.id === node.platoon || q.leader === u.id) : null;
      const own = 'SQUAD:' + u.squad, up = pl && (node.leader === u.id || pl.leader === u.id) ? 'COMMAND:' + pl.id : null;
      const net = nets[own] == null && setOn(sim, u, false) ? own : up && nets[up] == null && setOn(sim, u, true) ? up : null; if (!net) continue;
      T.next = sim.time + N.retry;
      const rec = sim.transmit({ from: u, net, type: 'TURNED', priority: 'flash',
        text: 'ALL STATIONS, THIS IS ' + sim.callsign(u) + '. THE HALTERS TURN MEN. A MAN WITH ONE ON HIS HEAD IS THE ENEMY\'S. OUT.' });
      if (!rec) continue;
      nets[net] = sim.time; recs.push(rec); N.stats.sent++;
      if (E) E.emit(sim, 'side.turnedNet', { man: u.id, net });
    }
    for (let i = recs.length - 1; i >= 0; i--) {
      const rec = recs[i];
      /* (Hands full 7.410) never said, or half said as he went down: that net has not been told, and another man tells it */
      if (S.saidAt(rec) == null) { delete nets[rec.net]; recs.splice(i, 1); continue; }
      /* (cut off: the handset put down for something more pressing; it is said again when his hands are free, hands.ts) */
      if (!Number.isFinite(rec.time)) { if (sim.time - (rec._made || 0) > 30) { delete nets[rec.net]; recs.splice(i, 1); } continue; }
      if (sim.time < rec.time + rec.seconds) continue;
      recs.splice(i, 1);
      for (const u of sim.units) {
        if (u.team !== rec.team || !u.alive || u.incapacitated || u.vehicle || u.turned || u.id === rec.from || !hearsNet(sim, rec, u)) continue;
        N.stats.heard++;
        if (u.knowsTurned != null) continue;
        u.knowsTurned = sim.time; u._turnedHow = 'net';
        /* and he tells the men round him */
        if (sim.cqbCall && sim.cqbCall(u, 'Halters turn men!', { effort: 'raised' })) { N.stats.told++; if (sim.turnedCalls == null) sim.turnedCalls = sim.time; }
      }
    }
  }
  if (E) E.system({
    name: 'side.turned', reads: ['units'], writes: ['units.turned'], every: .1,
    when: (sim     ) => !!sim.turnedMen,
    run(sim     ) {
      for (const u of sim.units) {
        const T = u.turned; if (!T || T.shownAt != null || !(u.shotAt > T.at)) continue;
        T.shownAt = sim.time;
        if (E) E.emit(sim, 'side.shown', { man: u.id });
        sim.log?.('FOUNDRY', nameOf(sim, u) + ' has fired on his own section.');
      }
      /* heard it said */
      if (sim.turnedCalls != null && sim.cqbHeard && sim.time >= (sim._turnedEar || 0)) {
        sim._turnedEar = sim.time + .5;
        for (const u of sim.units) if (u.alive && u.knowsTurned == null && !u.vehicle && sim.cqbHeard(u, ['HE\'S TURNED', 'HALTERS TURN MEN'], sim.turnedCalls)) { u.knowsTurned = sim.time; u._turnedHow = 'voice'; }
      }
      netTurned(sim);
    },
  });

  /* ---- what the works does with him --------------------------------------------------------------------------------- */
  /* HIS VOICE, THEIR NAMES. A man it has taken is worth most to the works for the seconds in which his section still
     takes him for theirs, and it does not spend them firing from where he got up. It walks him back to them, upright,
     his rifle held as he would hold it, and has him call the nearest of them by name in his own voice (the battle's own
     talk: chatter.ts, so the man named hears his name from a throat he knows). It keeps his fire (the men's own rule of
     engagement, 'hold') until he is where it wants him: within `close` of one of them, or within `unseen` of one
     who is looking somewhere else (more than `away` off his line). Then he fires. It gives the walk up the moment it
     has failed: he has been hit, the man he is walking to knows him, or `most` seconds are gone. */
  /* Nothing in the works gives itself up, and a man it is working does not either (prisoners.ts asks; the wounded are
     another matter: a man down is taken as any man down is). */
  const baseTake = P.takePrisoner;
  if (baseTake) P.takePrisoner = function (u     , team     , how     ) {
    if (u && u.turned && u.halter != null && how === 'surrendered' && !u.incapacitated) return null;
    return baseTake.apply(this, arguments       );
  };
  HL.ruse = { on: true, close: 5, unseen: 15, away: 1.75, most: 75, hail: 40, first: 1.5, call: [5, 10] };
  if (Array.isArray(S.battleShape)) S.battleShape.push('_turnedEar');
  if (E) E.system({
    name: 'halter.ruse', reads: ['units'], writes: ['units'], every: .25,
    when: (sim     ) => HL.on === true && !!sim.turnedMen,
    run(sim     ) {
      const Z = HL.ruse;
      for (const u of sim.units) {
        const T = u.turned; if (!T || T.ruse === false || !u.alive || u.incapacitated || u.halter == null) continue;
        const R = T.ruse || (T.ruse = { until: sim.time + Z.most, callAt: sim.time + Z.first, roe: u.roeOrder || null, calls: 0 });
        let v      = null, far = 1e9;
        for (const m of sim.units) { if (m.team !== T.from || !m.alive || m.incapacitated || m.vehicle || m.mech) continue; const dd = Math.hypot(m.x - u.x, m.y - u.y); if (dd < far) { far = dd; v = m; } }
        let why = Z.on !== true ? 'off' : T.shownAt != null ? 'shown' : !v ? 'nobody' : sim.time > R.until ? 'time' : (u.lastHitAt ?? -99) > T.at ? 'hit' : S.turnedKnown(sim, v, u) ? 'known' : null;
        if (!why) {
          let off = Math.abs((v.angle || 0) - Math.atan2(u.y - v.y, u.x - v.x)) % (2 * Math.PI); if (off > Math.PI) off = 2 * Math.PI - off;
          if (far < Z.close) why = 'close'; else if (far < Z.unseen && off > Z.away) why = 'unseen';
        }
        if (why) {
          T.ruse = false; T.sprung = { why, at: sim.time, far, calls: R.calls };
          u.roeOrder = R.roe; u.roe = R.roe || 'free'; u.manual = false; u.stanceOrder = 'auto'; u.paceOrder = 'auto'; u.path = []; u.goal = null; u.slotMoved = true;
          if (E) E.emit(sim, 'halter.sprung', { man: u.id, why, far });
          if (why === 'close' || why === 'unseen') sim.log?.('FOUNDRY', nameOf(sim, u) + ' is ' + far.toFixed(0) + ' m from ' + nameOf(sim, v) + ' and his rifle comes up.');
          continue;
        }
        u.roeOrder = 'hold'; u.roe = 'hold'; u.fireAt = null; u.aimTarget = null;
        /* it walks him as an order walks a man (ai-orders.ts: his own section's task and his own reflexes are not asked) */
        u.manual = true; u.slot = null; u.errand = null; u.posture = 'stand'; u.stanceOrder = 'stand'; u.paceOrder = 'walk';
        if (!u.path.length || !R.to || Math.hypot(R.to.x - v.x, R.to.y - v.y) > 3 || sim.time >= R.routeAt) {
          R.to = { x: v.x, y: v.y }; R.routeAt = sim.time + 2;
          const p = sim.standable ? sim.standable(R.to) : R.to; u.path = sim.pathTo ? sim.pathTo(u, p) : []; u.goal = { x: p.x, y: p.y };
        }
        u.intent = 'Walking back to his section';
        if (sim.time >= R.callAt && far < Z.hail && sim.chatterSay) {
          const nm = surname(sim, v);
          sim.chatterSay(u, 'hail', nm + '! It\'s me!', { to: v.id, name: nm, effort: 'raised' });
          T.calledTo = v.id; T.calledAt = sim.time; R.calls++;
          R.callAt = sim.time + Z.call[0] + (Z.call[1] - Z.call[0]) * (((u.id * 7919 + R.calls * 104729) % 1000) / 1000);
          if (E) E.emit(sim, 'halter.hail', { man: u.id, to: v.id });
        }
      }
    },
  });

  /* THE WORKS COMES FOR HIM (Shot at 7.331). A man its halter can do nothing with it holds where he lies, and until this
     edition that was the end of it: he lay there wanted, and nobody came. Now the nearest of the works' own that is on
     its feet, not being shot at and not at something else (a frame, or a man it has already taken, once his walk back to
     his section is over) goes to him and takes him off the field, and it does that with the battle's own carry
     (medical.ts beginDrag: the method his weight and the carrier's strength give, the time to get him up, the pace of a
     man with another on him, set down under fire, taken up again), to the works' edge of the field, the way the battle
     already has for a casualty somebody has asked to have taken somewhere else (aidPostOverride). There he is gone, as a
     man carried off the field is gone (bring-in.ts). All of that way he can be got back: his carrier shot, the halter
     heaved off him or shot dead on his head (above), and he is his own side's casualty again. */
  HL.collect = { on: true, range: 220, reach: 1.6, calm: .5, edge: 8, gone: 9 };
  const edgeOf = (sim     , team        , y        ) => ({ x: team ? sim.map.w - HL.collect.edge : HL.collect.edge, y: clamp(y, 6, sim.map.h - 6) });
  if (E) E.system({
    name: 'halter.collect', reads: ['units', 'drones'], writes: ['units'], every: 1,
    when: (sim     ) => HL.on === true && HL.collect.on === true && !!(sim.drones && sim.drones.halterStats && sim.drones.halterStats.dud),
    run(sim     ) {
      const C = HL.collect;
      for (const u of sim.units) {
        const h = u.haltered; if (!h || h.outcome !== 'dud' || u.dead || u.extractedOff || u.halter == null || u.wanted == null) continue;
        const team = u.wanted, to = h.to || (h.to = edgeOf(sim, team, u.y));
        let c = h.collector != null ? manOf(sim, h.collector) : null;
        if (c && (!c.alive || c.incapacitated || c.team !== team)) { if (c.errand && c.errand.collect === u.id) c.errand = null; c = null; h.collector = null; }
        /* whoever of the works' has hold of him (the man sent, or one of its own who came to a casualty in its hands as
           the battle's men do, medical.ts) is the one bringing him */
        const dr = u.draggedBy != null ? manOf(sim, u.draggedBy) : null;
        if (dr && dr.team === team) { h.by = dr.id; dr.intent = 'Carrying ' + nameOf(sim, u) + ' off for the works'; if (c && c !== dr && c.errand && c.errand.collect === u.id) c.errand = null; c = dr; h.collector = dr.id; }
        /* there: off the field, the halter with him */
        if (h.by != null && Math.hypot(u.x - to.x, u.y - to.y) < C.gone && (!dr || Math.hypot(dr.x - to.x, dr.y - to.y) < 4)) {
          c = manOf(sim, h.by) || c;
          if (dr && dr.dragging === u.id && sim.dropCasualty) sim.dropCasualty(dr, 'Handed over to the works');
          const d = sim.drones.list.find((q     ) => q.id === u.halter); if (d) { d.on = null; d.state = 'GONE'; }
          u.extractedOff = true; u.editorRemoved = true; u.alive = false; u.draggedBy = null; h.outcome = 'collected'; h.collectedAt = sim.time; h.collector = null;
          stats(sim).collected++;
          if (E) E.emit(sim, 'halter.collected', { man: u.id, by: c ? c.id : null });
          sim.log?.('FOUNDRY', nameOf(sim, u) + ' has been carried off the field for the works.');
          continue;
        }
        if (u.draggedBy != null) continue;                        // on his way (or his own side has hold of him)
        if (!c) {
          let bd = C.range;
          for (const v of sim.units) {
            if (v.team !== team || !v.alive || v.incapacitated || v.vehicle || v.mounted || v.halter != null && v.turned && v.turned.ruse !== false || v.dragging != null || v.treating != null || v.escortDuty || (v.suppression || 0) > C.calm) continue;
            if (sim.time < (v.downUntil || 0)) continue;
            const far = Math.hypot(v.x - u.x, v.y - u.y); if (far < bd) { bd = far; c = v; }
          }
          if (!c) continue;
          h.collector = c.id;
          if (E) E.emit(sim, 'halter.collector', { man: u.id, by: c.id, far: bd });
        }
        if (Math.hypot(c.x - u.x, c.y - u.y) > C.reach) {
          if (!c.errand || c.errand.collect !== u.id || !c.path.length && sim.time >= (c.errand.routeAt || 0)) goTo(sim, c, u, 30 + Math.hypot(c.x - u.x, c.y - u.y) / 1.2, 'Going for ' + nameOf(sim, u) + ', held for the works', { collect: u.id });
          continue;
        }
        if (c.errand && c.errand.collect === u.id) c.errand = null;
        if (!sim.beginDrag || !sim.beginDrag(c, u)) h.collector = null;
      }
    },
  });
  /* Where a man of the works' takes him: its edge of the field, whoever of them has taken hold of him and however he
     came to (the battle's one question for where a casualty is carried to, medical.ts dragDestination). */
  const baseDest = P.dragDestination;
  if (baseDest) P.dragDestination = function (u     , patient     ) {
    const h = patient && patient.haltered;
    if (HL.collect.on === true && h && h.outcome === 'dud' && patient.halter != null && patient.wanted === u.team) {
      const to = h.to || (h.to = edgeOf(this, u.team, patient.y));
      return { x: to.x, y: to.y, rear: true, override: true };
    }
    return baseDest.apply(this, arguments       );
  };
  /* His body is not his while it holds him: a man down and conscious gets himself off the ground he was hit on
     (injuries.ts casualtyAgency), and a man held by a halter, who has no wound and all his wits, got up and walked. */
  const baseAgency = P.casualtyAgency;
  if (baseAgency) P.casualtyAgency = function (u     ) {
    if (u && u.halter != null && u.incapacitated && !u.turned && u.haltered && u.haltered.outcome === 'dud') { u.casualtyMove = null; return; }
    return baseAgency.apply(this, arguments       );
  };

  /* A man the halter left broken: he falls in fits and cries out, at times that are his own (his id sets them apart). */
  if (E) E.system({
    name: 'halter.fits', reads: ['units'], writes: ['units.downUntil'], every: .5,
    when: (sim     ) => HL.on === true && !!(sim.drones && sim.drones.halterStats && sim.drones.halterStats.mad),
    run(sim     ) {
      const F = HL.install.fits;
      for (const u of sim.units) {
        const h = u.haltered; if (!h || h.outcome !== 'mad' || !u.alive || sim.time < h.fitAt) continue;
        const k = ((u.id * 7919 + Math.floor(sim.time * 3)) % 101) / 100;
        u.downUntil = Math.max(u.downUntil || 0, sim.time + lerp(F.down[0], F.down[1], k)); u.path = [];
        h.fitAt = sim.time + lerp(F.every[0], F.every[1], 1 - k); h.fits = (h.fits || 0) + 1;
        if (sim.meleeScream) sim.meleeScream(u, .5 + k * .5, 'halter');
      }
    },
  });

  /* ---- the works knows its own (Its voice 7.333) --------------------------------------------------------------------- */
  /* A man a halter is on is the works' already. Its link says whose he is before he has stood up, and every machine
     and man of that side has it; what he wears has nothing to do with it, and he keeps his clothes (decided 2026-12-09).
     Until this edition that side went on firing at him while the halter worked: in one battle (seed 7 against the
     Foundry, 420 s) a machine put 870 rounds at men its own halters were on. So, to the side whose halter is on him,
     or holds him for the works to collect, he is not a target: he drops out of what its men and machines see to fire
     at (the perceive above) and out of what they choose from (selectTarget). His own side's view of him is unchanged. */
  S.halterOwn = function (sim     , viewer     , v     ) {
    if (!v || !viewer || v.team === viewer.team || v.dead) return false;
    if (v.halter != null) { const d = sim.drones && sim.drones.list ? sim.drones.list.find((q     ) => q.id === v.halter) : null; return !!d && d.team === viewer.team && d.state === 'ON'; }
    const h = v.haltered; return !!(h && h.outcome === 'dud' && h.by === viewer.team && !h.collectedAt);
  };
  const select0 = P.selectTarget;
  if (select0) P.selectTarget = function (u     , list     ) {
    if (list && list.length && this.drones && this.drones.halterStats) list = list.filter((v     ) => !(v && v.team != null && S.halterOwn(this, u, v)));
    /* (a machine chooses from what it remembers as well as what it is shown, machines-mind.ts: what it chose is asked too) */
    const t = select0.call(this, u, list);
    return t && t.team != null && this.drones && this.drones.halterStats && S.halterOwn(this, u, t) ? null : t;
  };

  if (typeof module !== 'undefined') module.exports = HL;
})(typeof globalThis !== 'undefined' ? globalThis : this);

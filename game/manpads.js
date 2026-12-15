/* GENERATED from src/manpads.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* manpads.ts (Heat 7.4.2): the man with a launcher on his shoulder, and what he knows about it.

   The missile is heat.ts's: it sees and flies by itself once it is away. Everything before that is the gunner's, and it
   is where the spread from the untrained to the elite lives, in what each knows and how well each does it:

   - SEEING IT. He watches the sky once the alarm is up or he hears the rotors; an aircraft he has a clear line to, inside
     what can be seen in the light and weather, takes him a second (the best eyes) to five to be sure of.
   - JUDGING IT. The untrained man goes for the first aircraft he sees, as soon as he sees it, at any range and from any
     side. A trained man goes by his launcher's manual: inside its reach, and for the old kind, from behind or the side,
     which is all its seeker can hold; he does not shoot into flares. The best go for the aircraft that is slow and low and
     working hard (landing, lifting, hovering with its load) and wait for the gap in a crew's flares.
   - POWER. The launcher's power lasts under a minute once it is on. The untrained man switches it on when he first sees
     the aircraft, often long before it is in reach, and can find it dead when it is; a trained man switches on when the
     aircraft is about to come into reach.
   - THE TONE. With the tube on his shoulder he holds the aircraft in the sight, and how steady he holds it (his target
     acquisition, and his composure under fire) is how steadily the seeker's narrow cone stays on it: a shaky man's tone
     comes and goes. He fires when the tone holds (a trained man waits most of a second for it to hold); the best listen
     to what the tone is on, and do not fire on a fire behind the aircraft.
   - THE LEAD AND THE LIFT. He lays off a lead and lifts the tube well above the line, as the drill says: out of the tube
     the missile cannot hold itself up (heat.ts), and a man who never learnt the drill, or forgets it under fire, puts it
     into the ground in front of him.
   - THE BACKBLAST. Behind the tube a cone of flame and gas kills a man close behind it and hurts one further back; a
     trained man fires from where his back is clear, an untrained one from wherever he stands.
   - AFTER. The launch is seen: the flash, the dust it raises, the smoke of the motor. The door gunners and the gunships go
     for a man who has fired at them (rotors.ts). The untrained man stands and watches it go; a trained man gets down;
     the best move before he loads the next.

   (Hot metal 7.37.8) JETS. One list of the aircraft he may see, the helicopters and the jets alike. A jet low over the
   battle is seen a few kilometres off and heard late: its sound reaches him from where it was, behind where it is. A pass
   crosses his reach in seconds, so the time he takes to be sure of it, power the seeker, settle the tube, hold a tone and
   lay off the lead decides whether he fires at all. The old kind wants the tail: he fires after it has passed, and his
   missile must then catch a jet going away at 180 m/s, which the flight decides; the trained man knows from his manual
   that a target going away shortens his reach, by what the missile must make up on it, and holds his fire beyond it.

   (Up at the transports) A drop's transport is on the same list, read as a jet (wings-struck.ts sight): its slant, its
   heading, heard as far as a jet, worth more to the best as a transport.

   Sim.manpadsModel.on is the switch; nothing runs without a gunner (a man with `u.aa`, given by a mode, in
   sim.heat.gunners). */
(function (root     ) {
  'use strict';
  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation, P = Sim.prototype, DM = root.CinderDMath, HT = root.CinderHeat;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const lerp = (a        , b        , t        ) => a + (b - a) * t;
  const MP = Sim.manpadsModel || (Sim.manpadsModel = {});
  if (MP.on === undefined) MP.on = true;
  Object.assign(MP, {
    /* seeing an aircraft: how far by day (m), the share left at dusk, at night, in rain or snow, in fog; hearing its rotors
       (m: only with S.soundAirModel off; on, he hears them by the level that reaches him through the air, sound-air.ts);
       how long he takes to be sure of what he sees (s: the best eyes, and the spread to the worst) */
    sight: { day: 6000, dusk: .5, night: .12, wet: .4, fog: .1, hear: 2600, sure: [1, 4],
      /* (Hot metal 7.37.8) hearing a jet (m: a jet at military power low over the ground, EST), and the speed of sound
         (m/s: only with S.oneAirModel off; on, the battle's own air at the height between him and it, air.ts soundAt) */
      hearJet: 4500, sound: 340 },
    /* settling the tube on it (s, best and spread), how long a tone must hold for a trained man (s), and laying off the
       lead and the lift (s, best and spread); the press, from the trigger to the missile away (s) */
    settle: [1, 2.5], trust: .8, aim: [.5, 1], press: .8,
    /* the tube's wobble on the line (rad), untrained to elite, and what fear adds (times the suppression he has not the
       composure for) */
    wobble: [.021, .0026], fear: 2,
    /* the lift a drilled man lays off over the line (rad), and how much of it a man lays off by his handling (none at the
       first of these, all of it at the second: the untrained lift the tube a little, by feel); this frightened and this
       short of composure, he lays off a third of what he would */
    lift: .21, liftDrill: [.05, .4], flustered: [.7, .3],
    /* when a trained man switches on: when the aircraft will come into reach in this share of the power's life */
    early: .4,
    /* flares near the aircraft that a trained man will not shoot into (m), and how long after the last he waits (s) */
    flares: 80, gap: 1.2,
    /* the backblast: the cone behind (rad, half its width), and its reach: killing, hurting, frightening (m); a wall this
       close behind sends it back at him (m) */
    back: { half: .8, kill: 3, hurt: 8, fright: 25, wall: 2 },
    /* after a shot: how long a trained man stays down (s); how far the best move (m); the reload (s, the worst handling to
       the best); a new battery (s) */
    down: 12, move: 35, reload: [40, 16], battery: 8,
    stats: { sighted: 0, powered: 0, tones: 0, fired: 0, flat: 0, batteries: 0, backblast: 0, held: 0 },
  });

  const ground = (sim     , x        , y        ) => (sim.heightAt ? sim.heightAt(clamp(x, 0, sim.map.w), clamp(y, 0, sim.map.h)) : 0);
  const live = (h     ) => h.state !== 'GONE' && h.state !== 'DOWN' && h.state !== 'WAITING' && h.state !== 'FALLING';
  const onGround = (h     ) => h.state === 'LANDED' || h.state === 'UNLOADING' || h.state === 'BOARDING';
  /* the gunner's eye: the battle's one (operations.js eyeAt; lying, at his head) */
  const eyeOf = (sim     , u     ) => sim.eyeAt(u, { x: 0, y: 0, z: 0 });
  const midOf = (sim     , h     ) => ({ x: h.x, y: h.y, z: h.z });

  /* ---- (Hot metal 7.37.8) the aircraft, helicopters and jets, as a gunner sees them -------------------------------------

     Where it is (its middle), which way it is heading and how fast over the ground, its climb, its name, whether it is
     flying, and what a gunner reads from it: on the ground or slow and working (landing, lifting, hovering), a transport. */
  function rotorView(sim     , h     )      {
    const og = onGround(h), base = sim.rotorBase(h);
    return { id: h.id, c: h, jet: false, team: h.team, x: h.x, y: h.y, z: base + 1.8, base, angle: h.angle, speed: h.speed,
      vx: DM.cos(h.angle) * h.speed, vy: DM.sin(h.angle) * h.speed, vz: h.vz || 0, callsign: h.callsign, live: live(h), ground: og,
      slow: og || h.state === 'LIFTING' || h.state === 'APPROACH' || h.speed < 15, transport: h.type.role === 'transport' };
  }
  function jetView(sim     , p     )      {
    const F = p.fm;
    if (!F || !Number.isFinite(p.x)) return null;
    const sp = Math.hypot(F.vx, F.vy);
    const flying = !p.gone && !F.gnd && !(p.af && p.af.lost) && !(p.base && p.base.phase === 'away');
    return { id: p.id, c: p, jet: true, team: p.team, x: p.x, y: p.y, z: p.z, base: p.z, angle: sp > 1 ? DM.atan2(F.vy, F.vx) : p.angle || 0, speed: sp,
      vx: F.vx, vy: F.vy, vz: F.vz, callsign: p.callsign, live: flying, ground: !!F.gnd, slow: !!F.gnd, transport: false };
  }
  /* (Up at the transports) A drop's transport, as the ground sees it to fire at (wings-struck.ts sight: where its body of
     Wings is, its velocity): to a gunner it is a jet in every way his rules read (its slant, its aspect from its heading,
     heard as far as a jet), a transport, and flying until its crew have lost it. */
  function transportView(sim     , ac     )      {
    const X = root.CinderWingsStruck, w = ac.w, b = w && w.b;
    if (!X || !b) return null;
    const S = X.sight(sim, ac), vx = b.ve, vy = -b.vn, vz = -b.vd, sp = Math.hypot(vx, vy);
    return { id: ac.id, c: ac, jet: true, team: ac.team, x: b.e, y: -b.n, z: -b.d, base: -b.d, angle: sp > 1 ? DM.atan2(vy, vx) : ac.angle || 0, speed: sp,
      vx, vy, vz, callsign: 'the transport ' + ac.id, live: !!S, ground: false, slow: false, transport: true };
  }
  function views(sim     )        {
    const out        = [];
    for (const h of sim.rotors || []) out.push(rotorView(sim, h));
    for (const p of sim.aircraft || []) { const v = p.fm ? jetView(sim, p) : null; if (v) out.push(v); }
    if (HT.model.transports === true) for (const ac of (sim.airborne && sim.airborne.aircraft) || []) { const v = transportView(sim, ac); if (v) out.push(v); }
    return out;
  }
  function viewById(sim     , id     )      {
    const h = sim.rotorById ? sim.rotorById(id) : null;
    if (h) return rotorView(sim, h);
    const p = (sim.aircraft || []).find((q     ) => q.id === id);
    if (p) return jetView(sim, p);
    const ac = HT.model.transports === true && sim.airborne && sim.airborne.aircraft ? sim.airborne.aircraft.find((q     ) => q.id === id) : null;
    return ac ? transportView(sim, ac) : null;
  }
  /* Does he hear a jet: the sound reaching him now left it a time tau ago, from where it was then (x - v tau); tau is the
     root of |r - v tau| = c tau, r from him to it now: (v.v - c^2) tau^2 - 2 (r.v) tau + r.r = 0. Its distance then, c tau,
     against how far a jet is heard. */
  function heardJet(sim     , u     , x     )          {
    const gz = ground(sim, u.x, u.y), A = root.CinderAir, cA = A && A.soundAt ? A.soundAt(sim, (x.z + gz) / 2) : null;
    const c = cA || MP.sight.sound, rx = x.x - u.x, ry = x.y - u.y, rz = x.z - gz;
    const a = x.vx * x.vx + x.vy * x.vy + x.vz * x.vz - c * c, b = rx * x.vx + ry * x.vy + rz * x.vz, r2 = rx * rx + ry * ry + rz * rz;
    if (a >= 0) return Math.sqrt(r2) < MP.sight.hearJet;
    const tau = (b - Math.sqrt(b * b - a * r2)) / a;
    return c * tau < MP.sight.hearJet;
  }
  /* how far it is from him: a helicopter over the ground (as it always was), a jet along the slant (its height counts) */
  const distTo = (sim     , u     , x     ) => x.jet ? Math.hypot(x.x - u.x, x.y - u.y, x.z - ground(sim, u.x, u.y)) : Math.hypot(x.x - u.x, x.y - u.y);
  /* how fast it is going away from him over the ground (m/s; negative coming) */
  const away = (u     , x     ) => { const dx = x.x - u.x, dy = x.y - u.y, l = Math.hypot(dx, dy) || 1; return (x.vx * dx + x.vy * dy) / l; };
  const unit = (x        , y        , z        ) => { const l = Math.hypot(x, y, z) || 1;return { x: x / l, y: y / l, z: z / l }; };
  /* a man's own, from his id: never the battle's dice */
  const own = (u     , k        ) => (((u.id + 1) * 2654435761 ^ k * 40503) >>> 0) / 4294967296;

  /* ---- a gunner -------------------------------------------------------------------------------------------------- */

  /* A man is given a launcher by a mode: its kind, how many rounds his team carries, and where the threat is believed to
     come from (what the defence knows, not where the raid will come). */
  P.manpadsArm = function (u     , kind        , tubes        , threat                           ) {
    const H = this.heat || this.heatOn();
    u.aa = { kind, tubes, spares: 1, state: 'CARRY', since: this.time, target: null, seen: {}, lines: new Map(), lookOut: { E: 0, x: 0, y: 0, z: 0, top: null },
      bore: null, powerUntil: 0, readyAt: 0, settleAt: 0, toneSince: null, aimUntil: 0, pressAt: 0, why: 'Carrying the launcher', busy: false, hold: false,
      threat: threat || null, spot: null, shots: []         , downUntil: 0, reloadUntil: 0, judged: 0 };
    if (!H.gunners.includes(u.id)) H.gunners.push(u.id);
    return u.aa;
  };
  const skill = (sim     , u     , name        ) => (sim.skill ? sim.skill(u, name) : .5);
  function set(sim     , u     , A     , state        , why        ) {
    A.state = state;A.since = sim.time;A.why = why;
    A.busy = state === 'JUDGE' || state === 'POWER' || state === 'TRACK' || state === 'LEAD' || state === 'FIRE';
    A.hold = state === 'POWER' || state === 'TRACK' || state === 'LEAD' || state === 'FIRE' || state === 'AFTER';
    u.intent = why;
  }
  /* How far he can see an aircraft, in this light and weather. */
  function sightRange(sim     )         {
    const S = MP.sight, t = sim.timeOfDay || (sim.environment && sim.environment.timeOfDay) || 'day', w = sim.weather || 'CLEAR';
    let r = S.day * (t === 'night' ? S.night : t === 'dusk' || t === 'dawn' ? S.dusk : 1);
    if (w === 'RAIN' || w === 'SNOW') r *= S.wet;
    if (w === 'FOG') r *= S.fog;
    return r;
  }
  /* From where he stands, does he see its tail (1), its side (0) or its nose (-1)? */
  function aspect(u     , h     )         {
    const dx = u.x - h.x, dy = u.y - h.y, l = Math.hypot(dx, dy) || 1;
    return -(dx / l * DM.cos(h.angle) + dy / l * DM.sin(h.angle));
  }
  /* The flares alight near an aircraft. */
  function flaresNear(sim     , h     )         {
    let n = 0;
    for (const d of sim.heat.decoys) if (HT.decoyLight(d, sim.time) > 0 && Math.hypot(d.x - h.x, d.y - h.y, d.z - h.base) < MP.flares) n++;
    return n;
  }
  /* Is an aircraft worth a missile now, as he understands his launcher: 0 not yet (or not at all), more the better. */
  function worth(sim     , u     , A     , h     , d        )         {
    const K = HT.KINDS[A.kind], disc = skill(sim, u, 'discipline'), wit = (disc + skill(sim, u, 'fieldcraft')) / 2;
    if (disc < .3) return d < K.manual.range[1] * 1.5 ? 1 / Math.max(1, d) * 1000 : 0;
    if (d > reachOf(K, u, h) || d < K.manual.range[0]) return 0;
    if (K.manual.tail && aspect(u, h) < -.2) return 0;
    if (flaresNear(sim, h) && disc >= .45) return 0;
    let s = 1 + (K.manual.range[1] - d) / K.manual.range[1];
    if (wit > .7) {
      if (h.slow) s += 2;
      if (h.transport) s += .5;
    }
    return s;
  }
  /* (Hot metal 7.37.8) His manual's reach against this aircraft: all of it against one coming or crossing; against one
     going away, what is left once the missile has made up its speed, R (1 - v_away / v_missile), v_missile the missile's
     mean speed over its flight (EST). */
  function reachOf(K     , u     , h     )         {
    const v = away(u, h);
    return v > 0 ? K.manual.range[1] * Math.max(.2, 1 - v / K.manual.chase) : K.manual.range[1];
  }
  /* When will it come into his reach (s), from how it is flying: 0 if it is in it. */
  function comingIn(sim     , u     , A     , h     , d        )         {
    const K = HT.KINDS[A.kind];
    if (d <= K.manual.range[1]) return 0;
    const dx = u.x - h.x, dy = u.y - h.y, l = Math.hypot(dx, dy) || 1;
    const closing = (DM.cos(h.angle) * dx / l + DM.sin(h.angle) * dy / l) * h.speed;
    return closing > 1 ? (d - K.manual.range[1]) / closing : Infinity;
  }
  /* The tube's line on the aircraft: the line to its middle and his wobble on it. */
  function pointing(sim     , u     , eye     , h     ) {
    const m = midOf(sim, h), dx = m.x - eye.x, dy = m.y - eye.y, dz = m.z - eye.z, R = Math.hypot(dx, dy, dz) || 1;
    const acq = skill(sim, u, 'acquisition'), comp = skill(sim, u, 'composure');
    const w = lerp(MP.wobble[0], MP.wobble[1], acq) * (1 + MP.fear * clamp(u.suppression || 0, 0, 1) * (1 - comp));
    const a = w * DM.sin(sim.time * 1.7 + own(u, 1) * 6.28), b = w * DM.sin(sim.time * 2.9 + own(u, 2) * 6.28);
    /* across the line, level, and up */
    const hx = -dy / Math.hypot(dx, dy || 1e-9), hy = dx / Math.hypot(dx, dy || 1e-9);
    return unit(dx / R + hx * a, dy / R + hy * a, dz / R + b);
  }

  /* ---- the act ----------------------------------------------------------------------------------------------------- */

  function stepGunner(sim     , u     , A     , dt        ) {
    /* A seat marks its rider inactive. Leave his kit with him through the door,
       interrupt any work on foot, and never issue fresh stores on getting out. */
    if (u.airParty && !u.dead && (u.mounted != null || u.board)) {
      if (A.holding) { A.holding = false;u.roe = A.roeWas;u.manual = false;u.manualUntil = 0; }
      if (A.state !== 'CARRY' && A.state !== 'SPENT') {
        A.target = null;A.spot = null;
        set(sim, u, A, A.tubes > 0 ? 'CARRY' : 'SPENT', 'Travelling with the section');
      }
      return;
    }
    const H = sim.heat, K = HT.KINDS[A.kind];
    if (!K) return;
    if (!u.alive || u.incapacitated || u.pw || u.surrendered || u.dead) {
      if (A.state !== 'OUT') set(sim, u, A, 'OUT', 'Down');
      return;
    }
    /* held to the act: still, no rifle, facing the aircraft */
    if (A.hold) {
      if (!A.holding) { A.holding = true;A.roeWas = u.roe; }
      u.path = [];u.goal = null;u.manual = true;u.manualUntil = sim.time + 1;u.roe = 'hold';
    } else if (A.holding) { A.holding = false;u.roe = A.roeWas;u.manual = false;u.manualUntil = 0; }
    const h = A.target ? viewById(sim, A.target) : null;
    switch (A.state) {
      case 'CARRY': {
        /* (7.38) heard when the rotors' level reaching him stands out of his place's background (sound-air.ts: the air's
           absorption, its refraction, the ground, from where the aircraft was a travel time ago); the radius with the
           air's switch off. A jet (Hot metal) by how far its sound has come, from where it was (heardJet) */
        const heard = (sim.rotors || []).some((x     ) => {
          if (x.team === u.team || !live(x)) return false;
          const H = sim.rotorHeardBy ? sim.rotorHeardBy(u, x) : null;
          return H == null ? Math.hypot(x.x - u.x, x.y - u.y) < MP.sight.hear : H;
        })
          || (sim.aircraft || []).some((p     ) => { const x = p.team !== u.team && p.fm ? jetView(sim, p) : null; return !!x && x.live && heardJet(sim, u, x); })
          || (HT.model.transports === true && sim.airborne && sim.airborne.aircraft || []).some((ac     ) => { const x = ac.team !== u.team ? transportView(sim, ac) : null; return !!x && x.live && heardJet(sim, u, x); });
        const alarm = sim.river && sim.river.alarm && sim.river.alarm.at != null;
        if (heard || alarm || sim.heat.alert) set(sim, u, A, 'WATCH', 'Watching the sky with the launcher');
        break;
      }
      case 'WATCH': {
        /* a trained man goes to where his back is clear and he has the sky toward the threat: out of the sandbags, a few
           metres toward where it will come from */
        if (!A.spot && A.threat && skill(sim, u, 'fieldcraft') >= .45) {
          const dx = A.threat.x - u.x, dy = A.threat.y - u.y, l = Math.hypot(dx, dy) || 1;
          const s = sim.standable ? sim.standable({ x: u.x + dx / l * 7, y: u.y + dy / l * 7 }) : { x: u.x + dx / l * 7, y: u.y + dy / l * 7 };
          A.spot = s;u.goal = s;u.path = sim.pathTo ? sim.pathTo(u, s) : [];u.paceOrder = 'run';u.commitUntil = sim.time + 4;
        }
        if (sim.time < (A.lookAt || 0)) break;
        A.lookAt = sim.time + .4;
        const eye = eyeOf(sim, u), range = sightRange(sim), sure = MP.sight.sure[0] + MP.sight.sure[1] * (1 - skill(sim, u, 'observation'));
        let best      = null, bs = 0;
        for (const x of views(sim)) {
          if (x.team === u.team || !x.live) continue;
          const d = distTo(sim, u, x);
          /* (and no cloud across the line, a helicopter's or a jet's: 7.38, clouds.ts) */
          if (d > range || !sim.rotorLine(eye, midOf(sim, x)) || sim.cloudClear && !sim.cloudClear(eye, midOf(sim, x))) { delete A.seen[x.id];continue; }
          if (A.seen[x.id] == null) A.seen[x.id] = sim.time;
          if (sim.time - A.seen[x.id] < sure) continue;
          const s = worth(sim, u, A, x, d), soon = comingIn(sim, u, A, x, d);
          /* not yet worth it, but coming: the power goes on when it will be in reach soon enough */
          const early = skill(sim, u, 'discipline') < .3 ? true : soon < MP.early * K.battery;
          if (s > bs && early) { bs = s;best = x; }
          else if (!s && soon < MP.early * K.battery && !best && skill(sim, u, 'discipline') >= .3 && !(K.manual.tail && aspect(u, x) < -.2)) { best = x;bs = .001; }
        }
        if (best) {
          A.target = best.id;MP.stats.sighted++;
          if (A.powerUntil > sim.time) set(sim, u, A, 'TRACK', 'The launcher on his shoulder: on ' + best.callsign);
          else { A.readyAt = sim.time + K.ready * (1.3 - .5 * skill(sim, u, 'handling'));A.powerUntil = sim.time + K.battery;MP.stats.powered++;
            set(sim, u, A, 'POWER', 'Power on: the seeker coming up'); }
          A.settleAt = sim.time + MP.settle[0] + MP.settle[1] * (1 - skill(sim, u, 'acquisition'));A.toneSince = null;A.bore = null;
        }
        break;
      }
      case 'POWER': case 'TRACK': case 'LEAD': case 'FIRE': {
        if (!h || !h.live) { A.target = null;set(sim, u, A, 'WATCH', 'It has gone: watching the sky');break; }
        /* the power runs out: a new battery, if there is one */
        if (sim.time > A.powerUntil) {
          MP.stats.batteries++;A.target = null;
          if (A.spares > 0) { A.spares--;A.powerUntil = 0;A.reloadUntil = sim.time + MP.battery * (1.5 - skill(sim, u, 'handling'));set(sim, u, A, 'RELOAD', 'The battery is dead: a new one'); }
          else { A.tubes = 0;set(sim, u, A, 'SPENT', 'No power left for the launcher'); }
          break;
        }
        const eye = eyeOf(sim, u), d = distTo(sim, u, h);
        /* on his feet, as the drill fires it: the tube over a parapet, and his back clear of the ground */
        u.angle = DM.atan2(h.y - u.y, h.x - u.x);u.posture = 'stand';
        /* lost to sight: back to looking */
        if (sim.time >= (A.lookAt || 0)) {
          A.lookAt = sim.time + .4;A.inSight = sim.rotorLine(eye, midOf(sim, h)) && (!sim.cloudClear || sim.cloudClear(eye, midOf(sim, h)));
          if (!A.inSight) A.lostAt ??= sim.time;else A.lostAt = null;
        }
        if (A.lostAt != null && sim.time - A.lostAt > 2) { A.target = null;A.lostAt = null;set(sim, u, A, 'WATCH', 'Lost it: watching the sky');break; }
        if (A.state === 'POWER') { if (sim.time >= A.readyAt) set(sim, u, A, 'TRACK', 'The launcher on his shoulder: on ' + h.callsign);break; }
        /* the tube on it, and the seeker's tone: caged to the tube while he tracks, its own once he has it */
        const tube = pointing(sim, u, eye, h);
        if (A.state === 'TRACK' || !A.bore) A.bore = tube;
        const o = A.lookOut;
        sim.heatLook(eye, A.bore, K.view, A.lines, o);
        const tone = o.E >= K.sense;
        if (tone && A.state !== 'TRACK') {
          /* uncaged: the seeker's head follows the middle of the light, within its stops off the tube */
          const b = A.bore, c = clamp(b.x * o.x + b.y * o.y + b.z * o.z, -1, 1), ang = DM.acos(c), f = ang > 1e-6 ? Math.min(1, K.gimbal * dt / ang) : 0;
          A.bore = unit(b.x + (o.x - b.x) * f, b.y + (o.y - b.y) * f, b.z + (o.z - b.z) * f);
        }
        if (tone) { if (A.toneSince == null) { A.toneSince = sim.time;MP.stats.tones++; } } else A.toneSince = null;
        const disc = skill(sim, u, 'discipline'), wit = (disc + skill(sim, u, 'fieldcraft')) / 2;
        /* what the tone is on: the best know a fire's tone from an aircraft's */
        const onIt = !o.top || o.top.owner === h.id;
        if (A.state === 'TRACK') {
          if (sim.time < A.settleAt || !tone) break;
          if (disc >= .3 && sim.time - A.toneSince < MP.trust) break;
          if (wit > .7 && !onIt) { A.why = 'The tone is on something else: waiting';break; }
          /* a trained man does not shoot into flares, and waits a moment after the last */
          if (disc >= .45) {
            if (flaresNear(sim, h)) { if (A.flaresAt == null || sim.time - A.flaresAt > 1) MP.stats.held++;A.flaresAt = sim.time;A.why = 'Flares: waiting for the gap';break; }
            if (A.flaresAt != null && sim.time - A.flaresAt < MP.gap) break;
          }
          if (disc >= .3 && worth(sim, u, A, h, d) <= 0) { A.why = 'Holding it: not yet';break; }
          A.aimUntil = sim.time + MP.aim[0] + MP.aim[1] * (1 - skill(sim, u, 'handling'));
          set(sim, u, A, 'LEAD', 'A tone: leading it');
          break;
        }
        if (A.state === 'LEAD') {
          if (!tone) { set(sim, u, A, 'TRACK', 'Lost the tone');A.toneSince = null;break; }
          if (sim.time < A.aimUntil) break;
          /* his back: a trained man will not fire with a man close behind him */
          if (skill(sim, u, 'fieldcraft') >= .45 && behind(sim, u, tube).some((x     ) => x.d < MP.back.hurt)) { A.why = 'A man behind him: waiting';break; }
          A.pressAt = sim.time + MP.press;
          set(sim, u, A, 'FIRE', 'Firing');
          break;
        }
        if (A.state === 'FIRE') {
          if (!tone) { set(sim, u, A, 'TRACK', 'Lost the tone at the press');A.toneSince = null;break; }
          if (sim.time < A.pressAt) break;
          launch(sim, u, A, h, eye, tube);
        }
        break;
      }
      case 'AFTER': {
        const m = A.shots.length ? H.missiles.find((x     ) => x.id === A.shots[A.shots.length - 1].id) : null;
        if (m && sim.time - A.since < 6) break;
        const wit = (skill(sim, u, 'discipline') + skill(sim, u, 'fieldcraft')) / 2;
        A.reloadUntil = sim.time + lerp(MP.reload[0], MP.reload[1], skill(sim, u, 'handling'));
        if (wit > .7) {
          /* the best move before the gunships come for the launch point */
          const a = own(u, 3 + A.shots.length) * Math.PI * 2, s = sim.standable ? sim.standable({ x: u.x + DM.cos(a) * MP.move, y: u.y + DM.sin(a) * MP.move }) : null;
          if (s) { u.goal = s;u.path = sim.pathTo ? sim.pathTo(u, s) : [];u.paceOrder = 'sprint';u.commitUntil = sim.time + 6; }
          set(sim, u, A, 'RELOAD', 'Moving before he loads again');
        } else if (wit >= .4) { u.posture = 'prone';A.downUntil = sim.time + MP.down;set(sim, u, A, 'RELOAD', 'Down, and loading again'); }
        else set(sim, u, A, 'RELOAD', 'Loading again where he stands');
        break;
      }
      case 'RELOAD': {
        if (sim.time < A.reloadUntil) break;
        if (A.tubes > 0) set(sim, u, A, 'WATCH', 'Watching the sky with the launcher');
        else set(sim, u, A, 'SPENT', 'Out of missiles');
        break;
      }
    }
  }
  /* The men behind the tube, inside the backblast's cone, with how far each is. */
  function behind(sim     , u     , dir     ) {
    const out        = [], bl = Math.hypot(dir.x, dir.y) || 1, bx = -dir.x / bl, by = -dir.y / bl, cosH = DM.cos(MP.back.half);
    for (const x of sim.units) {
      if (x === u || !x.alive && !x.incapacitated || x.aboardHost) continue;
      const dx = x.x - u.x, dy = x.y - u.y, d = Math.hypot(dx, dy);
      if (d > MP.back.fright || d < .2) continue;
      if ((dx * bx + dy * by) / d < cosH) continue;
      out.push({ u: x, d });
    }
    return out;
  }
  /* The press: the lead and the lift on the tube, the missile away, the backblast, and the launch seen. */
  function launch(sim     , u     , A     , h     , eye     , tube     ) {
    const K = HT.KINDS[A.kind], ms = skill(sim, u, 'marksmanship'), ev = clamp((ms - .3) / .6, 0, 1);
    const RT = Sim.rotorModel, d = Math.hypot(h.x - eye.x, h.y - eye.y), tof = d / 380;
    /* the lead, as any man leads an aircraft (rotors.ts's own rule, by marksmanship), off the sight's marks */
    const forget = RT.leadForget[0] + (RT.leadForget[1] - RT.leadForget[0]) * ev, err = RT.leadErr[0] + (RT.leadErr[1] - RT.leadErr[0]) * ev;
    const hash = ((u.id * 2654435761) ^ Math.floor(sim.time * 2)) >>> 0, leads = (hash % 1000) / 1000 >= forget;
    const k = leads ? 1 + (((hash >>> 10) % 1000) / 1000 - .5) * 2 * err : 0;
    const m0 = midOf(sim, h), aim = { x: m0.x + h.vx * tof * k, y: m0.y + h.vy * tof * k, z: m0.z + h.vz * tof * k };
    /* the lift: the drill, unless he never learnt it or has forgotten it in the fear of the moment */
    const flustered = (u.suppression || 0) > MP.flustered[0] && skill(sim, u, 'composure') < MP.flustered[1];
    const lift = MP.lift * clamp((skill(sim, u, 'handling') - MP.liftDrill[0]) / (MP.liftDrill[1] - MP.liftDrill[0]), 0, 1) * (flustered ? 1 / 3 : 1);
    if (lift < MP.lift * .5) MP.stats.flat++;
    const dx = aim.x - eye.x, dy = aim.y - eye.y, dz = aim.z - eye.z, el = DM.atan2(dz, Math.hypot(dx, dy)) + lift, az = DM.atan2(dy, dx);
    const dir = { x: DM.cos(el) * DM.cos(az), y: DM.cos(el) * DM.sin(az), z: DM.sin(el) };
    const from = { x: eye.x + dir.x * .6, y: eye.y + dir.y * .6, z: eye.z - .1 + dir.z * .6 };
    const m = sim.heatLaunch(u, A.kind, from, dir, A.bore || tube, h.id);
    if (!m) return;
    A.tubes--;A.powerUntil = 0;A.shots.push({ id: m.id, at: sim.time, target: h.id, d: Math.round(d), lift: Math.round(lift * 1000) / 1000, aspect: Math.round(aspect(u, h) * 100) / 100 });
    MP.stats.fired++;
    /* the backblast: on the men behind, and off a wall close behind back onto him */
    for (const b of behind(sim, u, dir)) {
      const x = b.u;
      if (b.d < MP.back.kill) { if (sim.addWound) sim.addWound(x, 'chest', 1.3, 'blast', 0, u.id);MP.stats.backblast++; }
      else if (b.d < MP.back.hurt) { if (sim.addWound) sim.addWound(x, 'legs', .45, 'blast', 0, u.id);MP.stats.backblast++; }
      x.suppression = Math.min(1, (x.suppression || 0) + .5 * (1 - b.d / MP.back.fright));
    }
    const back = { x: u.x - dir.x / Math.hypot(dir.x, dir.y) * MP.back.wall, y: u.y - dir.y / Math.hypot(dir.x, dir.y) * MP.back.wall, z: eye.z };
    if (!sim.rotorLine(eye, back) && sim.addWound) { sim.addWound(u, 'arms', .35, 'blast', 0, u.id);u.suppression = Math.min(1, (u.suppression || 0) + .6);MP.stats.backblast++; }
    /* seen: the flash and the dust; the men in the aircraft (and its gunners) know where it came from */
    u.shotAt = sim.time;u.shotAtAt = sim.time;u.rotorAim = h.id;
    if (sim.smokeAdd) sim.smokeAdd('plaster', u.x - dir.x * 2.5, u.y - dir.y * 2.5, { scale: .4, team: u.team });
    sim.heatNote('launch', (u.name || 'A man') + ' fires ' + K.label + ' at ' + h.callsign + ' from ' + Math.round(d) + ' m.', u);
    set(sim, u, A, 'AFTER', 'Watching it go');
  }

  /* While he has the tube on his shoulder he thinks of nothing else: what he sees, and the aircraft. */
  const baseThink = P.thinkUnit;
  P.thinkUnit = function (u     ) {
    if (u && u.aa && u.aa.hold && u.alive) { if (this.perceive) this.perceive(u);u.intent = u.aa.why;return; }
    return baseThink.apply(this, arguments);
  };

  if (root.CinderEngine) root.CinderEngine.system({
    name: 'manpads.act',
    reads: ['units', 'rotors', 'aircraft', 'airborne', 'heat'], writes: ['units', 'projectiles', 'heat'],
    phase: 'end', after: ['rotors.fly'],
    when: (sim     ) => MP.on === true && !!sim.heat && sim.heat.gunners.length > 0,
    run(sim     , dt        ) { for (const id of sim.heat.gunners) { const u = sim.units[id];if (u && u.aa) stepGunner(sim, u, u.aa, dt); } },
  });

  root.CinderManpads = { model: MP, sightRange, aspect, worth, views, viewById, heardJet, reachOf, transportView };
  if (typeof module !== 'undefined') module.exports = root.CinderManpads;
})(typeof globalThis !== 'undefined' ? globalThis : this);

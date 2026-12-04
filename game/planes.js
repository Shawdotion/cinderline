/* GENERATED from src/planes.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* planes.ts (The 172, 7.148, piece 3): the aeroplanes of Wings in a battle. Each is a body of parts (wings.ts) on the
   battle's own ground and in its own air, flown by whoever has its controls, with those controls alone.

     THE RECORD    sim.planes, one record for each aeroplane. It holds:
                    - its body (W.body of its mark, loaded as a loading sheet loads it);
                    - the battle's fields of it (W.write: where its centre of gravity is, its velocity, heading, pitch and
                      bank);
                    - its hands: the stick, bar, throttle, brakes, flaps, trim, gear lever and magnetos of whoever flies it;
                    - who sits in its seats (the battle's own men, by sim.units id), whose hands are on the controls, and
                      its book.
                   One world: the body is the battle's model of the aeroplane. Wherever it is, the battle's air (its wind,
                   its temperature) is the air it flies in, and the battle's ground is the ground its wheels roll on.
     THE GROUND    its wheels meet the battle's ground (heightAt, with a runway's graded bed in it) through wings.ts's own
                   wheel effect: each tyre on its oleo, its tread holding by Dahl's friction until it slips, the nose wheel
                   steered by the rudder bar, the brakes by their lever and shared by the bar. Anything else of it that
                   meets the ground ends its flight there, each point of it checked against the ground under that point:
                   a wing tip, the propeller's disc, the nose, the tail, the belly with the gear up (wings-fly.ts
                   hardPoints). So does its gear taking more than five times its weight.
     ITS ENGINE    on its magnetos. With them off, the throttle the engine sees is nothing: its own friction turns it
                   down to a stop. With them on, the lever's closed stop holds the throttle where the engine idles. The
                   engine law has no starter yet (piece 4): with the magnetos on it turns itself over from rest.
     ITS STEP      engine system 'planes.fly' at the step's end. First the hands: its pilot's (planes-pilot.ts), or the
                   player's (the page writes them). Then the forces over the step (W.step, its own substeps). Then its
                   fields, and its men carried where it is. A battle with no aeroplanes runs nothing here.

   Every figure EST unless it names its source. Nothing here draws the battle's dice. */
(function (root     ) {
  'use strict';

  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation, P = Sim.prototype;
  const W = root.CinderWings, AIR = root.CinderAir, DM = root.CinderDMath, WF = root.CinderWingsFly;
  if (!W || !AIR || !DM || !WF) return;
  const PI = Math.PI, DEG = PI / 180;

  const PM = Sim.planeModel || (Sim.planeModel = {});
  if (PM.on === undefined) PM.on = true;
  /* each mark: the model it is drawn with, the throttle its lever's closed stop holds (the 172's idle screw set so the
     O-360 idles near 650 rpm on the engine law, EST: 0.165 idled it at 832), its seats (m from the datum, the body's axes: forward, right, down;
     the handbook's arms), and the door each seat is reached by */
  PM.marks = Object.assign({
    c172rg: {
      model: 'c172', idle: 0.146, name: 'Cessna 172RG',
      seats: [{ at: [-37 * 0.0254, -0.26, 0.10], door: -1, role: 'pilot' }, { at: [-37 * 0.0254, 0.26, 0.10], door: 1, role: 'front' },
        { at: [-73 * 0.0254, -0.24, 0.12], door: -1, role: 'rear' }, { at: [-73 * 0.0254, 0.24, 0.12], door: 1, role: 'rear' }],
      /* the doors' sills on each side (m, the datum's axes): where a man stands to climb in */
      door: [-1.25, 0.70, 0.60],
    },
    /* (The race 7.152) the Spitfire IX stand-in (wings.ts), drawn by its range's model, whose origin is its centre of
       gravity; one seat, its pilot's */
    'spitfire-lf9-fly': {
      model: 'spitfireBattle', idle: 0.15, name: 'Spitfire IX', origin: 'cg',
      seats: [{ at: [-1.0, 0, -0.4], door: -1, role: 'pilot' }], door: [-1.0, 0.6, 0.0],
    },
  }, PM.marks || {});
  /* the most the legs may take, in the aeroplane's weights, before they give way (EST, as wings-fly.ts) */
  PM.gearLimit = PM.gearLimit || 5;

  const markOf = (rec     ) => PM.marks[rec.mark] || PM.marks.c172rg;
  const ground = (sim     , x        , y        ) => AIR.groundAt(sim, x, y);

  /* An aeroplane parked: o.x, o.y in the battle's metres, o.angle its heading (the battle's: 0 east, +pi/2 south),
     o.mark, o.team, o.id, o.load {front, rear, bagA, bagB} kg at their stations, o.gal of fuel. It is set on its wheels
     just clear of the ground, level, its brakes on, its magnetos off, its propeller still, and left to settle onto its
     legs under its own weight for a few seconds of its own step before the battle sees it. */
  P.planePark = function (           o     )      {
    const sim = this, mark = o.mark || 'c172rg', M = PM.marks[mark] || PM.marks.c172rg;
    const af = W.resolve(mark);
    /* the tyres' lowest points under the centre of gravity, the legs out to their length */
    let zc = 0;
    for (const Pt of af.parts) for (const e of Pt.fx) if (e.def.name === 'wheel') zc = Math.max(zc, Pt.at[2] + e.fig.L - af.cg[2]);
    const g = ground(sim, o.x, o.y);
    const b = W.body(mark, { x: o.x, y: o.y, z: g + zc + 0.01, angle: o.angle || 0, pitch: 0, roll: 0, speed: 0 });
    if (root.CinderC172 && mark.indexOf('c172') === 0) root.CinderC172.loadout(b, Object.assign({ gal: o.gal != null ? o.gal : 40 }, o.load || {}));
    /* the gear down and locked, the brakes on, the propeller at rest (not settled turning, as a body in flight starts) */
    b.ctl[W.CH.gear] = b.cmd[W.CH.gear] = 1;
    b.ctl[W.CH.wheelbrake] = b.cmd[W.CH.wheelbrake] = 1;
    for (const Pt of af.parts) for (const e of Pt.fx) if (e.def.name === 'propeller') { b.s[e.off] = 0; b.s[e.off + 1] = e.fig.fine; }
    const list = sim.planes || (sim.planes = []);
    const id = o.id || mark + '-' + (list.length + 1);
    /* (2c) and its master switch, off, and its cowl flaps, open, as the handbook has them before a start */
    /* (Operation 7.151) and the rest of what is under his hands: the key (0 OFF, 1 R, 2 L, 3 BOTH, 4 START), the mixture and
       propeller knobs full in, carb heat cold, the fuel selector on BOTH (3; 1 LEFT, 2 RIGHT, 0 OFF), the switches off */
    const hands = { pitch: 0, roll: 0, yaw: 0, throttle: 0, brake: 1, flap: 0, trim: 0, valve: 0, ballast: 0, gear: 1, fire: 0, mags: 0, master: 0, cowl: 1,
      key: 0, mix: 1, prop: 1, carb: 0, fuel: 3, avionics: 0, beacon: 0, nav: 0, land: 0, taxi: 0, strobe: 0, pitotHeat: 0, handPump: 0 };
    const rec      = {
      id, mark, model: M.model, team: o.team ?? 0, b, p: {}, hands, craft: { idle: M.idle, kind: 'plane' },
      world: { sim, controls: {} }, hard: WF.hardPoints(af), seats: M.seats.map(() => null), flier: null, player: false,
      state: 'parked', crashed: null, falling: false, made: sim.time || 0, peakN: 0, book: [],
      /* (2c) its instruments (planes-instruments.ts), made at its first step; (Operation) its engine's and systems' states */
      ins: null, eng: null,
      /* (The stack 7.156) its radio stack's tuning: each nav/com's active and standby COM and NAV frequencies (MHz), the
         transponder's code and mode, the audio panel's microphone (which COM keys) and the receivers it lets through; the
         sets themselves are radio.ts's (airCom) and radar.ts's. (On the beam) Its NAVs as their owner at I69 left them:
         NAV 1 on Falmouth (117.00, its OBS on 194, the course to it from the field) with Lunken's localizer (110.90) in
         standby, NAV 2 on Midwest (112.90, 046 to it); the ADF (kHz) on Sporty's beacon at the field; the volume knobs'
         idents pushed in (ident: NAV 1, NAV 2, ADF). navaids.ts reads them. */
      radio: { com: [{ act: 122.8, sby: 118.3 }, { act: 118.3, sby: 121.5 }], nav: [{ act: 117.0, sby: 110.9, obs: 194 }, { act: 112.9, sby: 117.0, obs: 46 }], xpdr: { code: 1200, mode: 'ALT' }, mic: 0, hear: [1, 1],
        adf: { act: 245, sby: 245 }, ident: [0, 0, 0] },
      /* (Toe brakes) what the parking brake's valve keeps of the toes' pressure, left and right */
      parkHeld: [0, 0],
    };
    /* settled on its legs: three seconds of its own step, the battle's clock not moved */
    const t0 = sim.time || 0;
    b.ctl[W.CH.valve] = b.cmd[W.CH.valve] = 1;
    for (let i = 0; i < 180; i++) { rec.world.t = t0; commandsOf(rec, sim, 1 / 60); W.step(b, rec.world, 1 / 60); }
    b.t = 0; rec.peakN = 0;
    W.write(b, rec.p); fieldsOf(sim, rec);
    list.push(rec);
    return rec;
  };

  /* the hands to the controls (wings-fly.ts's commands, the lever's travels the type's own) and the magnetos */
  function commandsOf(rec     , sim      , dt         )      {
    const c = WF.commands(rec);
    /* (Operation 7.151) its engine and systems between the hands and the body (planes-engine.ts); without them, 7.148's
       magnetos */
    if (PM.engine && sim) PM.engine(sim, rec, c, dt || 0);
    else if (!rec.hands.mags) c.throttle = 0;
    /* (Toe brakes) each main wheel's own brake from its toe (hands.brakeL, brakeR); the parking brake's valve (hands.park),
       pulled, shuts the lines so the pressure the toes put in stays, whether they pressed before it was pulled or after;
       pushed in, it lets go (the 172's handbook's way: the toes first, then the handle) */
    const b = rec.b, h = rec.hands, H = rec.parkHeld;
    if (b && b.toe && H) {
      const L = h.brakeL > 0 ? (h.brakeL < 1 ? h.brakeL : 1) : 0, R = h.brakeR > 0 ? (h.brakeR < 1 ? h.brakeR : 1) : 0;
      if (h.park) { if (L > H[0]) H[0] = L; if (R > H[1]) H[1] = R; } else { H[0] = 0; H[1] = 0; }
      b.toe[0] = L > H[0] ? L : H[0]; b.toe[1] = R > H[1] ? R : H[1];
    }
    return c;
  }
  /* the battle's fields of it beyond W.write's: its height over the ground under it, its indicated airspeed (m/s, the
     true speed by the root of the density's ratio, the pitot's own errors left to the instruments), whether its wheels
     bear, its engine's turning, its fuel */
  function fieldsOf(sim     , rec     )       {
    const b = rec.b, p = rec.p, pr = W.propellerOf(b, 0);
    p.agl = p.z - ground(sim, p.x, p.y); p.ias = b.tas * Math.sqrt((b.rho || 1.225) / 1.225); p.tas = b.tas;
    p.onGround = b.gN > 0; p.gN = b.gN; p.rpm = pr.rpm; p.beta = pr.beta; p.vs = p.vz;
    p.fuel = root.CinderWingsLift && root.CinderWingsLift.fuelOf ? root.CinderWingsLift.fuelOf(b) : 0;
    p.gear = b.ctl[W.CH.gear]; p.flap = b.ctl[W.CH.flap];
  }

  /* What of it has met the ground (null for nothing): each hard point and the propeller's disc against the ground under
     that point itself */
  const CM = new Float64Array(9);
  function strike(sim     , rec     )                {
    const b = rec.b;
    if (!(b.n === b.n && b.d === b.d && b.vn === b.vn)) return 'it came apart';
    W.dcm(b, CM);
    const at = (x        , y        , z        ) => {
      const rx = x - b.cgx, ry = y - b.cgy, rz = z - b.cgz;
      const n = b.n + CM[0] * rx + CM[1] * ry + CM[2] * rz, e = b.e + CM[3] * rx + CM[4] * ry + CM[5] * rz, d = b.d + CM[6] * rx + CM[7] * ry + CM[8] * rz;
      return -d - ground(sim, e, -n);
    };
    for (const h of rec.hard.pts) if (at(h.p[0], h.p[1], h.p[2]) < 0) return 'the ' + h.name + ' struck the ground';
    for (const pr of rec.hard.props) {
      /* (the disc's lowest point: its centre less its radius along the way the disc's plane reaches down) */
      const reach = pr.R * Math.sqrt(CM[7] * CM[7] + CM[8] * CM[8]);
      if (at(pr.at[0], pr.at[1], pr.at[2]) - reach < 0 && (W.propellerOf(b, 0).rpm > 30)) return 'the propeller struck the ground';
    }
    if (b.gN > PM.gearLimit * b.m * AIR.G0) return 'its legs gave way: down too hard';
    return null;
  }
  /* (Towers 7.190) What of it has met a tower standing in its way (null for nothing): its span, fuselage and tail swept
     through the step of dt seconds (towers.ts strikePlane: the mast or legs, a guy wire, the aerials at the top) */
  function strikeAloft(sim     , rec     , dt        )                {
    const TW = root.CinderTowers;
    return TW && sim.towers && sim.towers.length ? TW.strikePlane(sim, rec, dt) : null;
  }
  /* (Towers 7.190) One struck in the air is not stopped where it struck (it hung there, its men with it, the towers'
     review's measure: 44.4 m up five seconds on): its own body goes on by its forces with nobody's hands on it, the stick
     and the bar let go (wings.ts b.out), the throttle shut, the key and the magnetos off, until it is down: a hard point in
     the ground, or its wheels bearing and it all but stopped. What the strike broke of it (a wing cut by a guy, the
     propeller) is not yet the airframe's to carry, nor does the steel it struck stop it. */
  function fallOf(sim     , rec     , dt        )       {
    const h = rec.hands, b = rec.b;
    h.throttle = 0; h.key = 0; h.mags = 0;
    if (!b.out) b.out = 'struck';
    commandsOf(rec, sim, dt);
    rec.world.t = (sim.time || 0) - dt;
    W.step(b, rec.world, dt);
    W.write(b, rec.p);
    fieldsOf(sim, rec);
    const why = strike(sim, rec), v = Math.hypot(rec.p.vx, rec.p.vy, rec.p.vz);
    if (why || (rec.p.onGround && v < 0.5)) {
      rec.falling = false;
      rec.book.push({ t: sim.time, what: 'down', why: why || 'at rest on its wheels', v });
      if (sim.log) sim.log('THE ' + markOf(rec).name.toUpperCase(), rec.id + ': down, ' + (why || 'at rest on its wheels') + ', at ' + (v / 0.514444).toFixed(0) + ' kt.');
    }
  }

  /* One step of every aeroplane: the hands, the forces, the fields, its men where it is. */
  function fly(sim     , dt        )       {
    for (const rec of sim.planes) {
      if (rec.gone || !(dt > 0)) continue;
      if (rec.crashed) { if (rec.falling) fallOf(sim, rec, dt); carry(sim, rec); continue; }
      /* the hands: the player's as the page left them, else its pilot's (none in the seat: they stay where they were) */
      if (!rec.player && PM.pilot && rec.flier != null) PM.pilot(sim, rec, dt);
      commandsOf(rec, sim, dt);
      rec.world.t = (sim.time || 0) - dt;
      W.step(rec.b, rec.world, dt);
      W.write(rec.b, rec.p);
      fieldsOf(sim, rec);
      if (rec.b.gN > rec.peakN) rec.peakN = rec.b.gN;
      const grounded = strike(sim, rec), why = grounded || strikeAloft(sim, rec, dt);
      if (why) {
        rec.crashed = why; rec.state = 'crashed';
        /* (struck in the air, not by the ground: it falls on, fallOf) */
        if (!grounded && !rec.p.onGround) rec.falling = true;
        const v = Math.hypot(rec.p.vx, rec.p.vy, rec.p.vz);
        rec.book.push({ t: sim.time, what: 'crashed', why, v });
        if (sim.log) sim.log('THE ' + markOf(rec).name.toUpperCase(), rec.id + ': ' + why + ' at ' + (v / 0.514444).toFixed(0) + ' kt.');
      }
      carry(sim, rec);
    }
  }
  /* its men where it is: the battle reads a seated man at the aeroplane's place */
  function carry(sim     , rec     )       {
    for (const id of rec.seats) {
      if (id == null) continue;
      const u = sim.unitById ? sim.unitById(id) : null;
      if (u) { u.x = rec.p.x; u.y = rec.p.y; }
    }
  }

  /* ---- for the page: where its drawing's own origin is (the firewall on the propeller's axis, the model's datum) and
     its frame, as battle-air.ts frame() wants them (its roll turned round: frame() puts the port wing down for a positive
     roll, Wings the starboard) ---- */
  function poseOf(rec     , out      )      {
    const b = rec.b, o = out || {};
    W.dcm(b, CM);
    /* (The race) a model drawn about its centre of gravity has its origin there */
    const og = markOf(rec).origin === 'cg', rx = og ? 0 : -b.cgx, ry = og ? 0 : -b.cgy, rz = og ? 0 : -b.cgz;
    const n = b.n + CM[0] * rx + CM[1] * ry + CM[2] * rz, e = b.e + CM[3] * rx + CM[4] * ry + CM[5] * rz, d = b.d + CM[6] * rx + CM[7] * ry + CM[8] * rz;
    const E = W.eulerOf(b);
    o.x = e; o.y = -n; o.z = -d; o.angle = W.headingOf(E.psi); o.pitch = E.theta; o.roll = -E.phi; o.t = sim0time(rec);
    const pr = W.propellerOf(b, 0);
    o.w = pr.w; o.rpm = pr.rpm; o.gear = b.ctl[W.CH.gear];
    return o;
  }
  const sim0time = (rec     ) => (rec.world && rec.world.sim ? rec.world.sim.time || 0 : 0);

  if (root.CinderEngine) {
    root.CinderEngine.system({
      name: 'planes.fly', reads: ['planes', 'weather.wind', 'ground'], writes: ['planes', 'planes.crew'], phase: 'end',
      when: (sim     ) => PM.on === true && !!(sim.planes && sim.planes.length),
      run(sim     , dt        ) { fly(sim, dt); },
    });
  }

  root.CinderPlanes = { model: PM, fly, strike, poseOf, commandsOf, fieldsOf, markOf };
  if (typeof module !== 'undefined') module.exports = root.CinderPlanes;
})(typeof globalThis !== 'undefined' ? globalThis : this);

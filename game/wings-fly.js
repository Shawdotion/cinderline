/* GENERATED from src/wings-fly.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* wings-fly.ts (Wings W4a): a Wings aircraft in the player's hands.

   Nothing here moves an aircraft but the forces on it (wings.ts): this is the pilot's side of the cockpit. His hands are
   numbers from -1 to 1 (the stick, the rudder bar) and from 0 to 1 (the throttle or the regulators, the brake lever, the
   gas valves, the ballast's release), and the flaps and the trim; the controls part of the aircraft takes them to its
   surfaces through its own travel and lags, as cables would. The stick is direct: a full stick is the elevator's or the
   aileron's full travel, with no augmentation and no limits but the aircraft's own. A held trim moves the elevator's rest.

     THE CRAFT     the stand-in Spitfire on the runway, its engine idling and its brakes on; and the stand-in steam airship on
                   its bumper wheels on the field, weighed off 50 kg heavy as its ground crew would leave it before "up ship".
     THE GROUND    the scene's own height under the aircraft (a function the page gives, in the battle's frame), the wheels
                   on it (wings.ts's wheel effect). It ends in a crash where anything but a wheel meets the ground (a wing
                   tip, the propeller's disc, the nose, the tail, the hull, a fin), or the undercarriage takes more than five
                   times the aircraft's weight.
     THE GAUGES    what the cockpit shows, read from the body: the indicated airspeed (the true speed by the root of the
                   density's ratio to the sea's), the height over the datum and over the ground, the climb, the heading,
                   the attitude, the angle of attack, the load factor; each engine's rpm; for an airship the cells' fill,
                   its pressure height, its static lift (light or heavy), its ballast, and each boiler's pressure, water and
                   fuel.
     PRESSURE      The height at which the cells will be full: the gas fills V_g = m R T / p, so with its mass kept the
     HEIGHT        cells are full where T / p has grown by 1 / fill. Found on the day's atmosphere by halving.

   The step is fixed at 1/60 s of the aircraft's own time, whatever the frame's: a frame's time is spent in whole steps and
   the rest carried, so the same hands give the same flight. Presentation reads it; the battle never does. */
(function (root     ) {
  'use strict';

  const W = root.CinderWings, AIR = root.CinderAir, DM = root.CinderDMath;
  if (!W || !AIR || !DM) return;
  const PI = Math.PI, DEG = PI / 180, DT = 1 / 60;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);

                                                                                                                                                                                       
  /* idle: where the throttle lever's closed stop holds the throttle (the Merlin's at 15 %, 780 rpm standing: below about
     12 % the engine stops, and the piston effect has no starter; EST) */
                                                                                                                     
  const CRAFT                        = {
    spitfire: { key: 'spitfire', mark: 'spitfire-lf9-fly', kind: 'plane', name: 'Spitfire IX, a test stand-in', idle: 0.15,
      about: 'The W2 fighter at 7,450 lb with a Merlin 66 and a four-bladed propeller of NACA\'s blades: on its wheels, in its own slipstream.' },
    /* (C3) armed: the C wing's guns, and the ship's two Maxims (CinderAirFight flies them against each other) */
    spitfire9c: { key: 'spitfire9c', mark: 'spitfire-lf9-guns', kind: 'plane', name: 'Spitfire LF IX C, a test stand-in', idle: 0.15,
      about: 'The stand-in armed: two Hispano cannon and four Brownings on one button, harmonised at 250 yards.' },
    airshipArmed: { key: 'airshipArmed', mark: 'airship-steam-armed', kind: 'airship', name: 'An armed steam airship, a test stand-in', idle: 0,
      about: 'The steam ship with a Maxim in her control car\'s nose and another on her back, each laid by its gunner.' },
    airship: { key: 'airship', mark: 'airship-steam-test', kind: 'airship', name: 'A steam airship, a test stand-in', idle: 0,
      about: 'A 120 m rigid ship of 16,200 m3 of hydrogen, driven by two of Maxim\'s 1894 compound steam engines with condensers.' },
  };

  /* the points of the airframe that must never meet the ground (m, the airframe's reference axes), each with its name,
     and the propellers */
                                              
  function hardPoints(af     )                                                        {
    const pts         = [], props                                = [];
    let tip      = null, root      = null;
    for (const P of af.parts) {
      const names = P.fx.map((e     ) => e.def.name);
      if (names.indexOf('wheel') >= 0 && names.length === 1) continue;
      for (const e of P.fx) {
        const f = e.fig;
        if (e.def.name === 'propeller') props.push({ at: P.at, R: f.D / 2 });
        if (e.def.name === 'fuselage') {
          /* the nose, the widest section's lowest and outermost, the tail */
          const xm = P.at[0] - f.sm * f.L, xt = P.at[0] - f.L, hull = names.indexOf('hull') >= 0 ? 'hull' : 'fuselage';
          pts.push({ p: [P.at[0], P.at[1], P.at[2]], name: 'nose' }, { p: [xm, P.at[1], P.at[2] + f.H / 2], name: hull + '\'s belly' },
            { p: [xm, P.at[1] + f.W / 2, P.at[2]], name: hull + '\'s side' }, { p: [xm, P.at[1] - f.W / 2, P.at[2]], name: hull + '\'s side' },
            { p: [xt, P.at[1], P.at[2] + f.end * f.H / 2], name: 'tail' }, { p: [(xm + xt) / 2, P.at[1], P.at[2] + (1 + f.end) * f.H / 4], name: hull + '\'s belly' });
        }
        /* a tail surface: both ends of its span (its area over its chord, along its own plane's span) */
        if (e.def.name === 'panel' && (P.kind === 'tailplane' || P.kind === 'fin') && f.c > 0) {
          const half = f.S / f.c / 2, sy = DM.cos(f.phi || 0), sz = DM.sin(f.phi || 0), nm = P.kind === 'fin' ? 'fin' : 'tailplane';
          for (const k of [-1, 1]) pts.push({ p: [P.at[0], P.at[1] + k * half * sy, P.at[2] + k * half * sz], name: nm });
        }
      }
      if (P.kind === 'wing' && (!tip || Math.abs(P.at[1]) > Math.abs(tip.at[1]))) tip = P;
      if (P.kind === 'wing' && (!root || Math.abs(P.at[1]) < Math.abs(root.at[1]))) root = P;
      if (P.kind === 'gondola' || P.kind === 'engine') pts.push({ p: P.at.slice(), name: P.kind === 'gondola' ? 'car' : 'engine' });
    }
    /* (the wing tips: the outermost panel's point carried out to the span along the dihedral the panels lie on) */
    if (tip && root && tip !== root) {
      const s = af.span / 2, dy = Math.abs(tip.at[1]) - Math.abs(root.at[1]), slope = (tip.at[2] - root.at[2]) / dy;
      for (const sd of [-1, 1]) pts.push({ p: [tip.at[0], sd * s, tip.at[2] + slope * (s - Math.abs(tip.at[1]))], name: (sd < 0 ? 'left' : 'right') + ' wing tip' });
    }
    return { pts, props };
  }

  /* a flight: start(key, { e, n, psi, ground(e, n), datum, seed, air, placeAir }); (C3) with air: { h, V } it starts flying,
     h over the ground at V along its heading, its gear up, its throttle at air.throttle (an airship weighed off level
     there); with placeAir (hASL, t, out) the air of the place it flies over (air.ts placeAir), else the standard day */
  function start(key        , o     )      {
    const C = CRAFT[key];
    if (!C) throw new Error('wings-fly: no craft ' + key);
    const af = W.resolve(C.mark), g0 = o.ground(o.e, o.n), datum = o.datum || 0;
    const hands        = { pitch: 0, roll: 0, yaw: 0, throttle: 0, brake: 0, flap: 0, trim: 0, valve: 0, ballast: 0, gear: 1, fire: 0 };
    let b     ;
    if (o.air) {
      const V = o.air.V || 0, d = -(g0 + o.air.h);
      b = W.body(C.mark, { n: o.n, e: o.e, d, psi: o.psi, theta: C.kind === 'plane' ? 2 * DEG : 0, phi: 0, vn: V * DM.cos(o.psi), ve: V * DM.sin(o.psi), vd: 0, seed: o.seed || 0 });
      hands.throttle = o.air.throttle != null ? o.air.throttle : C.kind === 'plane' ? 0.8 : 0.5; hands.gear = 0;
      b.ctl[W.CH.gear] = 0; b.cmd[W.CH.gear] = 0; b.ctl[W.CH.throttle] = b.cmd[W.CH.throttle] = (C.idle || 0) + (1 - (C.idle || 0)) * hands.throttle;
      const F      = { craft: C, b, hands, t: 0, acc: 0, crashed: null, datum, ground: o.ground, world: { datum, ground: g0, controls: {}, air: o.placeAir }, hard: hardPoints(af), peakN: 0 };
      if (C.kind === 'airship') W.weighOff(b, F.world, 0);
      return F;
    }
    if (C.kind === 'plane') {
      b = W.body(C.mark, { n: o.n, e: o.e, d: -(g0 + 1.75), psi: o.psi, theta: 11.5 * DEG, phi: 0, vn: 0, ve: 0, vd: 0, seed: o.seed || 0 });
      hands.throttle = 0; hands.brake = 1;
    } else {
      /* (standing on its lowest wheels, the legs just touching) */
      let zc = 0;
      for (const P of af.parts) for (const e of P.fx) if (e.def.name === 'wheel') zc = Math.max(zc, P.at[2] + e.fig.L - af.cg[2]);
      b = W.body(C.mark, { n: o.n, e: o.e, d: -(g0 + zc), psi: o.psi, theta: 0, phi: 0, vn: 0, ve: 0, vd: 0, seed: o.seed || 0 });
    }
    /* (the gear down and locked, where it stands on the ground) */
    b.ctl[W.CH.gear] = 1; b.cmd[W.CH.gear] = 1;
    const F      = { craft: C, b, hands, t: 0, acc: 0, crashed: null, datum, ground: o.ground, world: { datum, ground: g0, controls: {}, air: o.placeAir }, hard: hardPoints(af), peakN: 0 };
    if (C.kind === 'airship') W.weighOff(b, F.world, 50);
    /* (the aircraft settles on its wheels before it is handed over) */
    for (let i = 0; i < 180; i++) stepOnce(F);
    F.t = 0; F.peakN = 0;
    return F;
  }

  function commands(F     )      {
    const b = F.b, h        = F.hands, ctl = b.af.ctl ? b.af.ctl.e.fig : null, c = F.world.controls;
    const tr = (v        , lo        , hi        ) => (v > 0 ? v * hi : v * lo);
    const eLo = ctl ? -ctl.eLo : 0.4, eHi = ctl ? ctl.eHi : 0.4, aLo = ctl ? -ctl.aLo : 0.3, aHi = ctl ? ctl.aHi : 0.3, rLo = ctl ? -ctl.rLo : 0.5, rHi = ctl ? ctl.rHi : 0.5;
    /* the stick back is the elevator up (nose up +), so the pitch hand is its own sign: + nose up */
    c.elevator = clamp(tr(clamp(h.pitch, -1, 1), eLo, eHi) + h.trim, -eLo, eHi);
    c.aileron = tr(clamp(h.roll, -1, 1), aLo, aHi);
    c.rudder = tr(clamp(h.yaw, -1, 1), rLo, rHi);
    c.flap = clamp(h.flap, 0, 1) * (ctl ? ctl.fHi : 0);
    const id = F.craft.idle || 0;
    c.throttle = id + (1 - id) * clamp(h.throttle, 0, 1); c.wheelbrake = clamp(h.brake, 0, 1);
    c.valve = clamp(h.valve, 0, 1); c.ballast = clamp(h.ballast, 0, 1); c.gear = clamp(h.gear, 0, 1);
    /* (C1) the gun button: every gun on the trigger's channel */
    c.trigger = h.fire > 0.5 ? 1 : 0;
    return c;
  }

  function stepOnce(F     )       {
    const b = F.b;
    commands(F);
    /* (the scene's ground is a height over the datum, as the world's is) */
    F.world.ground = F.ground(b.e, b.n);
    W.step(b, F.world, DT);
    F.t += DT;
    if (b.gN > F.peakN) F.peakN = b.gN;
    if (!F.crashed) F.crashed = contact(F);
  }
  /* What meets the ground: nothing (null), or why the flight ended. */
  function contact(F     )                {
    const b = F.b, af = b.af;
    if (!(b.n === b.n && b.d === b.d)) return 'the aircraft came apart';
    const C = W.dcm(b, new Float64Array(9)), g = F.world.ground, agl = -b.d - g;
    const down = (x        , y        , z        ) => C[6] * (x - b.cgx) + C[7] * (y - b.cgy) + C[8] * (z - b.cgz);
    for (const h of F.hard.pts) if (agl - down(h.p[0], h.p[1], h.p[2]) < 0) return 'the ' + h.name + ' struck the ground';
    for (const pr of F.hard.props) {
      const reach = pr.R * Math.sqrt(C[7] * C[7] + C[8] * C[8]);
      if (agl - down(pr.at[0], pr.at[1], pr.at[2]) - reach < 0) return 'the propeller struck the ground';
    }
    if (b.gN > 5 * b.m * AIR.G0) return 'the undercarriage gave way: down too hard';
    return null;
  }
  /* Spend a frame's time in whole steps (at most a tenth of a second of it). */
  function advance(F     , dt        )       {
    if (F.crashed) return;
    F.acc += Math.min(dt, 0.1);
    while (F.acc >= DT && !F.crashed) { stepOnce(F); F.acc -= DT; }
  }

  /* the height at which the cells will be full (m over the datum), Infinity with no gas */
  function pressureHeight(F     , full        )         {
    if (!(full > 0)) return Infinity;
    /* (in the air the flight flies in: its place's own, else the standard day) */
    const b = F.b, pa = F.world.air, t = F.world.t || F.t, airAt = (h        ) => (pa ? pa(h, t, {}) : AIR.at(h, 0));
    const a = airAt(b.hASL), want = (a.T / a.p) / full;
    if (full >= 1) return b.hASL;
    let lo = b.hASL, hi = b.hASL + 20000;
    for (let k = 0; k < 50; k++) { const m = (lo + hi) / 2, s = airAt(m); if (s.T / s.p < want) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  function gauges(F     )      {
    const b = F.b, E = W.eulerOf(b), af = b.af, out      = {};
    out.tas = b.tas; out.ias = b.tas * Math.sqrt(b.rho / 1.225); out.alt = -b.d; out.agl = -b.d - F.world.ground; out.vs = -b.vd;
    out.hdg = ((E.psi / DEG) % 360 + 360) % 360; out.pitch = E.theta / DEG; out.bank = E.phi / DEG; out.aoa = b.alpha / DEG; out.g = b.nz;
    out.gs = Math.hypot(b.vn, b.ve); out.onGround = b.gN > 0; out.t = F.t;
    out.throttle = F.hands.throttle; out.brake = F.hands.brake; out.flap = F.hands.flap; out.trim = F.hands.trim / DEG; out.gear = b.ctl[W.CH.gear];
    out.engines = []; out.boilers = [];
    for (const P of af.parts) for (const e of P.fx) {
      if (e.def.name === 'propeller') out.engines.push({ id: P.id, rpm: Math.max(0, b.s[e.off]) * 30 / PI, beta: b.s[e.off + 1] / DEG, thrust: b.s[e.off + 2] });
      if (e.def.name === 'steam') {
        const T = b.s[e.off], p = W.water.psat(T);
        out.boilers.push({ id: P.id, psi: (p - 101325) / 6894.757, water: b.s[e.off + 1] + b.s[e.off + 2], fuel: b.s[e.off + 3] });
      }
      if (e.def.name === 'ballast') out.ballast = b.s[e.off];
    }
    if (F.craft.kind === 'airship') {
      const st = W.staticLift(b, F.world);
      out.full = st.full; out.net = st.net; out.mass = st.mass; out.lift = st.lift;
      out.pressureHeight = pressureHeight(F, st.full);
    }
    return out;
  }

  root.CinderWingsFly = { CRAFT, DT, start, advance, stepOnce, commands, gauges, contact, pressureHeight, hardPoints };
  if (typeof module !== 'undefined') module.exports = root.CinderWingsFly;
})(typeof globalThis !== 'undefined' ? globalThis : this);
